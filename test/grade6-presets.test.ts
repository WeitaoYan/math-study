import { describe, expect, it } from "vitest";
import { ARITHMETIC_PRESETS } from "../shared/utils/arithmeticPresets";
import { getPresetConfig } from "../server/Math/LevelPresets";
import { generateProblems } from "../server/Math/ProblemGenerator";
import { configForWorksheetType, generateWorksheetByPages } from "../server/Math/PageWorksheetGenerator";
import { findWorksheetType } from "../shared/utils/worksheetTypes";
import { createDoc } from "../server/utils/PdfConfig";
import { renderWorksheetPlan } from "../server/renderer/PdfRenderer";
import { estimateWorksheetTextWidth, normalizeWorksheetText } from "../shared/utils/worksheetLayout";

function samples(level: string, count = 200) {
  const type = findWorksheetType(`oral:${level}`)!;
  const config = configForWorksheetType(type);
  config.per_page_count = count;
  return generateProblems(config);
}

/** 把分数编码与百分数转成可求值的 JS 表达式：1{1/2}→(1+1/2)，{3/4}→(3/4)，25%→(25/100) */
function toEvaluable(expr: string): string {
  return expr
    .replace(/(\d+)\{(\d+)\/(\d+)\}/g, "($1+$2/$3)")
    .replace(/\{(\d+)\/(\d+)\}/g, "($1/$2)")
    .replace(/([\d.]+)%/g, "($1/100)")
    .replace(/×/g, "*")
    .replace(/÷/g, "/");
}

function evaluate(expr: string): number {
  const js = toEvaluable(expr);
  if (!/^[\d.+\-*/() ]+$/.test(js)) throw new Error(`表达式含非法字符: ${expr}`);
  return Function(`"use strict"; return (${js})`)() as number;
}

function answerValue(answer: string): number {
  return evaluate(answer.replace(/%$/, "/100").replace(/^([\d.]+)\/100$/, "($1/100)"));
}

describe("第三批新增口算预设（六年级）", () => {
  it("分数四则答案正确且约分到最简", () => {
    for (const level of ["12-1", "12-2", "12-3", "12-4", "12-5", "12-6", "12-7", "12-8"]) {
      for (const [text, answer] of samples(level)) {
        const expr = text.replace(/ = ___$/, "");
        expect(evaluate(expr), text).toBeCloseTo(answerValue(answer), 9);
        const fraction = answer.match(/\{(\d+)\/(\d+)\}/);
        if (fraction) {
          const num = Number(fraction[1]);
          const den = Number(fraction[2]);
          const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
          expect(gcd(num, den), text).toBe(1);
          expect(num, text).toBeLessThan(den);
        }
      }
    }
  });

  it("分数化简与互化答案正确", () => {
    for (const [text, answer] of samples("12-9")) {
      const expr = text.replace(/ = ___$/, "");
      expect(evaluate(expr), text).toBeCloseTo(answerValue(answer), 9);
    }
  });

  it("百分数互化与百分之几答案正确", () => {
    for (const level of ["13-1", "13-2", "13-3", "13-4"]) {
      for (const [text, answer] of samples(level)) {
        if (text.endsWith("= ___%")) {
          const expr = text.replace(/ = ___%$/, "");
          expect(evaluate(expr), text).toBeCloseTo(Number(answer) / 100, 9);
        } else {
          const expr = text.replace(/ = ___$/, "");
          expect(evaluate(expr), text).toBeCloseTo(answerValue(answer), 9);
        }
      }
    }
  });

  it("化简比是最简整数比且与原比相等，求比值正确", () => {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    for (const [text, answer] of samples("14-1")) {
      const [left, right] = text.replace(/ = ___$/, "").split(" : ");
      const [answerLeft, answerRight] = answer.split(" : ").map(Number);
      expect(gcd(answerLeft!, answerRight!), text).toBe(1);
      expect(evaluate(left!) / evaluate(right!), text).toBeCloseTo(answerLeft! / answerRight!, 9);
    }
    for (const [text, answer] of samples("14-2")) {
      const [left, right] = text.replace(/ = ___$/, "").split(" : ").map(Number);
      expect(left! / right!, text).toBeCloseTo(answerValue(answer), 9);
    }
  });

  it("方程的解代回成立", () => {
    for (const level of ["14-3", "14-4", "14-5"]) {
      for (const [text, answer] of samples(level)) {
        const equation = text.replace(/，x = ___$/, "");
        const [left, right] = equation.split(" = ");
        const substituted = left!
          .replace(/(\d)x/g, "$1*(" + answer + ")")
          .replace(/x/g, "(" + answer + ")")
          .replace(/(\d)\(/g, "$1*(");
        expect(evaluate(substituted), text).toBeCloseTo(Number(right), 9);
      }
    }
  });

  it("六年级能筛到新题型，全部新预设可生成满页", () => {
    const grade6 = ARITHMETIC_PRESETS.filter((preset) => preset.grades.includes(6)).map((preset) => preset.level);
    for (const level of ["12-3", "12-8", "13-1", "13-4", "14-1", "14-5"]) expect(grade6).toContain(level);
    for (const preset of ARITHMETIC_PRESETS.filter((p) => ["12-", "13-", "14-"].some((prefix) => p.level.startsWith(prefix)))) {
      const config = getPresetConfig(preset.level);
      config.per_page_count = 100;
      expect(generateProblems(config), preset.level).toHaveLength(100);
    }
  });

  it("分数题按叠排宽度排版：一页 20 行、3 列不溢出", async () => {
    const doc = await createDoc();
    const type = findWorksheetType("oral:12-8")!;
    const plan = generateWorksheetByPages(doc, type, 1);
    expect(plan.pages).toHaveLength(1);
    expect(plan.columns).toBe(3);
    const questions = plan.pages[0]!.questions;
    expect(new Set(questions.map((question) => question.y)).size).toBe(20);
    for (const question of questions) {
      for (const line of question.expressionLines) {
        expect(estimateWorksheetTextWidth(normalizeWorksheetText(line), 12), line)
          .toBeLessThanOrEqual(question.workspace.width + 0.5);
      }
    }
    renderWorksheetPlan(doc, plan, { title: type.title });
    expect(doc.getNumberOfPages()).toBe(1);
  });

  it("打印字体包含百分数与六年级标题汉字", async () => {
    const doc = await createDoc();
    const metadata = doc.getFont().metadata as unknown as { characterToGlyph(code: number): number };
    for (const character of "%分数百比方程解化简最约通母子假带真倒互折") {
      expect(metadata.characterToGlyph(character.charCodeAt(0)), character).toBeGreaterThan(0);
    }
  });
});

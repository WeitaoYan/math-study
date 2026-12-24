import { describe, expect, it } from "vitest";
import { ARITHMETIC_PRESETS } from "../shared/utils/arithmeticPresets";
import { getPresetConfig } from "../server/Math/LevelPresets";
import { generateProblems } from "../server/Math/ProblemGenerator";
import { configForWorksheetType } from "../server/Math/PageWorksheetGenerator";
import { findWorksheetType } from "../shared/utils/worksheetTypes";
import { createDoc } from "../server/utils/PdfConfig";

function samples(level: string, count = 200) {
  const type = findWorksheetType(`oral:${level}`)!;
  const config = configForWorksheetType(type);
  config.per_page_count = count;
  return generateProblems(config);
}

/** 安全求值：只允许数字、括号与四则运算符 */
function evaluate(expr: string): number {
  const js = expr.replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[\d.+\-*/() ]+$/.test(js)) throw new Error(`表达式含非法字符: ${expr}`);
  return Function(`"use strict"; return (${js})`)() as number;
}

describe("第二批新增口算预设（四五年级）", () => {
  it("小数题答案精确，操作数小数位符合题型", () => {
    for (const level of ["8-1", "8-2", "8-3", "8-4", "8-5", "8-6", "8-7", "8-8"]) {
      for (const [text, answer] of samples(level)) {
        const expr = text.replace(/ = ___$/, "");
        expect(evaluate(expr), text).toBeCloseTo(Number(answer), 9);
        // 答案不带浮点尾巴
        expect(answer, text).toMatch(/^-?\d+(\.\d{1,4})?$/);
      }
    }
    for (const [text] of samples("8-1")) {
      const [a, b] = text.split(/ [+\-] /);
      expect(a, text).toMatch(/^\d+\.\d$/);
      expect(b!.replace(" = ___", ""), text).toMatch(/^\d+\.\d$/);
    }
    for (const [text] of samples("8-3")) {
      expect(text).toMatch(/ [×÷] (10|100|1000) = ___$/);
    }
    for (const [text] of samples("8-7")) {
      const divisor = text.split(" ÷ ")[1]!.replace(" = ___", "");
      expect(divisor, text).toMatch(/^\d+\.\d$/);
    }
  });

  it("简便计算答案正确且确实能凑整", () => {
    for (const level of ["9-1", "9-2", "9-3", "9-4", "9-5", "9-6", "9-7"]) {
      for (const [text, answer] of samples(level)) {
        const expr = text.replace(/ = ___$/, "");
        expect(evaluate(expr), text).toBeCloseTo(Number(answer), 9);
      }
    }
    // 加法凑整：首尾两数之和为整百/整千
    for (const [text] of samples("9-1")) {
      const nums = text.replace(" = ___", "").split(" + ").map(Number);
      expect([100, 1000]).toContain(nums[0]! + nums[2]!);
    }
    // 连减简便：两个减数之和为整百/整千
    for (const [text] of samples("9-2")) {
      const nums = text.replace(" = ___", "").split(" - ").map(Number);
      expect([100, 1000]).toContain(nums[1]! + nums[2]!);
    }
  });

  it("估算答案是整十整百量级且与真实值接近", () => {
    for (const level of ["10-1", "10-2", "10-3", "10-4"]) {
      for (const [text, answer] of samples(level)) {
        expect(text).toMatch(/ ≈ ___$/);
        const expr = text.replace(/ ≈ ___$/, "");
        const exact = evaluate(expr);
        const estimated = Number(answer);
        expect(estimated % 10, text).toBe(0);
        expect(Math.abs(estimated - exact) / exact, text).toBeLessThan(0.25);
      }
    }
  });

  it("单位换算答案与进率一致", () => {
    const factors: Record<string, number> = {
      "千米>米": 1000, "米>千米": 0.001, "米>分米": 10, "分米>米": 0.1,
      "分米>厘米": 10, "厘米>分米": 0.1, "厘米>毫米": 10, "毫米>厘米": 0.1,
      "米>厘米": 100, "厘米>米": 0.01,
      "吨>千克": 1000, "千克>吨": 0.001, "千克>克": 1000, "克>千克": 0.001,
      "时>分": 60, "分>时": 1 / 60, "分>秒": 60, "秒>分": 1 / 60,
      "日>时": 24, "时>日": 1 / 24, "年>月": 12, "月>年": 1 / 12,
      "元>角": 10, "角>元": 0.1, "角>分": 10, "分>角": 0.1, "元>分": 100, "分>元": 0.01,
      "平方米>平方分米": 100, "平方分米>平方米": 0.01,
      "平方分米>平方厘米": 100, "平方厘米>平方分米": 0.01,
      "公顷>平方米": 10000, "平方米>公顷": 0.0001,
      "平方千米>公顷": 100, "公顷>平方千米": 0.01,
      "立方米>立方分米": 1000, "立方分米>立方米": 0.001,
      "立方分米>立方厘米": 1000, "立方厘米>立方分米": 0.001,
      "升>毫升": 1000, "毫升>升": 0.001,
      "立方分米>升": 1, "升>立方分米": 1,
    };
    for (const level of ["11-1", "11-2", "11-3", "11-4", "11-5", "11-6", "11-7", "11-8"]) {
      for (const [text, answer] of samples(level)) {
        const compound = text.match(/^(\d+) (\S+) (\d+) (\S+) = ___ (\S+)$/);
        if (compound) {
          const [, bigValue, big, smallValue, small, to] = compound;
          expect(to).toBe(small);
          const factor = factors[`${big}>${small}`]!;
          expect(Number(bigValue) * factor + Number(smallValue), text).toBe(Number(answer));
          continue;
        }
        const match = text.match(/^([\d.]+) (\S+) = ___ (\S+)$/);
        expect(match, text).not.toBeNull();
        const [, value, from, to] = match!;
        const factor = factors[`${from}>${to}`];
        expect(factor, text).toBeDefined();
        expect(Number(value) * factor!, text).toBeCloseTo(Number(answer), 9);
      }
    }
  });

  it("四五年级能筛到新题型，全部预设可生成满页", () => {
    const grade5 = ARITHMETIC_PRESETS.filter((preset) => preset.grades.includes(5)).map((preset) => preset.level);
    for (const level of ["8-4", "8-5", "8-6", "8-7", "9-6", "11-6"]) expect(grade5).toContain(level);
    const grade4 = ARITHMETIC_PRESETS.filter((preset) => preset.grades.includes(4)).map((preset) => preset.level);
    for (const level of ["8-2", "8-3", "9-1", "10-1", "11-5", "11-7"]) expect(grade4).toContain(level);
    for (const preset of ARITHMETIC_PRESETS.filter((p) => ["8", "9"].includes(p.level[0]!) || p.level.startsWith("10-") || p.level.startsWith("11-"))) {
      const config = getPresetConfig(preset.level);
      config.per_page_count = 100;
      expect(generateProblems(config), preset.level).toHaveLength(100);
    }
  });

  it("打印字体包含单位名与估算符号", async () => {
    const doc = await createDoc();
    const metadata = doc.getFont().metadata as unknown as { characterToGlyph(code: number): number };
    for (const character of "厘米毫米千克吨时分秒元角平方米公顷立方升毫≈估简便律配面体积容长质币换移点") {
      expect(metadata.characterToGlyph(character.charCodeAt(0)), character).toBeGreaterThan(0);
    }
  });
});

import { describe, expect, it } from "vitest";
import { ARITHMETIC_PRESETS } from "../shared/utils/arithmeticPresets";
import { getPresetConfig } from "../server/Math/LevelPresets";
import { generateProblems } from "../server/Math/ProblemGenerator";
import { configForWorksheetType } from "../server/Math/PageWorksheetGenerator";
import { findWorksheetType } from "../shared/utils/worksheetTypes";

/** 生成一个预设的样本题，返回操作数元数据（连算题无元数据，返回文本） */
function samples(level: string, count = 200) {
  const type = findWorksheetType(`oral:${level}`)!;
  const config = configForWorksheetType(type);
  config.per_page_count = count;
  return generateProblems(config);
}

function operands(level: string) {
  return samples(level).map(([, , , metadata]) => {
    expect(metadata, level).toBeDefined();
    return metadata!;
  });
}

describe("第一批新增口算预设（三年级口算乘除等）", () => {
  it("口算乘法各形态的操作数形状正确", () => {
    for (const m of operands("5-1")) { expect(m.left % 10).toBe(0); expect(m.left).toBeGreaterThanOrEqual(20); expect(m.right).toBeLessThanOrEqual(9); }
    for (const m of operands("5-2")) { expect(m.left % 100).toBe(0); expect(m.right).toBeLessThanOrEqual(9); }
    for (const m of operands("5-3")) {
      expect(m.left).toBeGreaterThanOrEqual(11); expect(m.left % 10).not.toBe(0);
      expect((m.left % 10) * m.right).toBeLessThan(10);
      expect(Math.floor(m.left / 10) * m.right).toBeLessThan(10);
    }
    for (const m of operands("5-4")) {
      expect((m.left % 10) * m.right).toBeGreaterThanOrEqual(10);
      expect(m.result).toBeLessThanOrEqual(100);
    }
    for (const m of operands("5-5")) { expect(m.left % 10).toBe(0); expect(m.left % 100).not.toBe(0); expect(m.right).toBeLessThanOrEqual(9); }
    for (const m of operands("5-6")) { expect(m.left % 10).toBe(0); expect(m.right % 10).toBe(0); }
    for (const m of operands("5-7")) { expect(m.left % 10).not.toBe(0); expect(m.right % 10).toBe(0); }
    for (const m of operands("5-8")) expect(m.operator).toBe("×");
  });

  it("口算除法各形态的操作数形状正确", () => {
    for (const m of operands("6-1")) { expect(m.left % 10).toBe(0); expect(m.left).toBeLessThanOrEqual(90); expect(m.right).toBeLessThanOrEqual(9); expect(m.result % 10).toBe(0); }
    for (const m of operands("6-2")) { expect(m.left % 100).toBe(0); expect(m.right).toBeLessThanOrEqual(9); expect(m.result % 100).toBe(0); }
    for (const m of operands("6-3")) {
      expect(m.left % 10).toBe(0); expect(m.left % 100).not.toBe(0);
      expect(m.right).toBeLessThanOrEqual(9); expect(m.result % 10).toBe(0);
    }
    for (const m of operands("6-4")) {
      expect(m.left).toBeGreaterThanOrEqual(11); expect(m.left).toBeLessThanOrEqual(99); expect(m.left % 10).not.toBe(0);
      expect(m.result).toBeGreaterThanOrEqual(11);
    }
    for (const m of operands("6-5")) { expect(m.left % 10).toBe(0); expect(m.right % 10).toBe(0); expect(m.left).toBeLessThanOrEqual(90); }
    for (const m of operands("6-6")) { expect(m.left % 10).toBe(0); expect(m.left % 100).not.toBe(0); expect(m.right % 10).toBe(0); }
    for (const m of operands("6-7")) expect(m.operator).toBe("÷");
    const mixed = new Set(operands("6-8").map((m) => m.operator));
    expect(mixed).toEqual(new Set(["×", "÷"]));
    for (const level of ["6-1", "6-2", "6-3", "6-4", "6-5", "6-6", "6-7", "6-8"]) {
      for (const m of operands(level)) {
        if (m.operator === "÷") expect(m.left).toBe(m.right * m.result);
      }
    }
  });

  it("两位数加减一位数/整十数的进位退位口径正确", () => {
    for (const m of operands("7-1")) { expect(m.right).toBeLessThanOrEqual(9); expect((m.left % 10) + m.right).toBeLessThan(10); }
    for (const m of operands("7-2")) { expect((m.left % 10) + m.right).toBeGreaterThanOrEqual(10); expect(m.result).toBeLessThanOrEqual(100); }
    for (const m of operands("7-3")) { expect(m.left % 10).toBeGreaterThanOrEqual(m.right); }
    for (const m of operands("7-4")) { expect(m.left % 10).toBeLessThan(m.right); }
    for (const m of operands("7-5")) { expect(m.right % 10).toBe(0); expect(m.result).toBeLessThanOrEqual(100); }
    for (const m of operands("7-6")) { expect(m.right % 10).toBe(0); expect(m.result).toBeGreaterThanOrEqual(1); }
  });

  it("连加连减每一步中间结果不超上限，且不带脱式步骤", () => {
    const cases: [string, number][] = [["7-7", 10], ["7-8", 20], ["7-9", 100]];
    for (const [level, cap] of cases) {
      for (const [text, answer, steps] of samples(level)) {
        expect(steps, level).toBeUndefined();
        const match = text.match(/^(\d+) ([+-]) (\d+) ([+-]) (\d+) = ___$/);
        expect(match, text).not.toBeNull();
        const [, a, op1, b, op2, c] = match!;
        const mid = op1 === "+" ? Number(a) + Number(b) : Number(a) - Number(b);
        const final = op2 === "+" ? mid + Number(c) : mid - Number(c);
        expect(mid).toBeGreaterThanOrEqual(1);
        expect(mid).toBeLessThanOrEqual(cap);
        expect(final).toBe(Number(answer));
        expect(final).toBeLessThanOrEqual(cap);
      }
    }
  });

  it("逆运算填空只隐藏操作数，不隐藏结果", () => {
    for (const level of ["7-10", "7-11", "7-12"]) {
      const blanks = new Set(operands(level).map((m) => m.blank));
      expect(blanks.has("result"), level).toBe(false);
      expect(blanks).toEqual(new Set(["left", "right"]));
    }
  });

  it("每个预设都有年级标签，三年级能筛出口算乘除", () => {
    for (const preset of ARITHMETIC_PRESETS) expect(preset.grades.length, preset.level).toBeGreaterThan(0);
    const grade3 = ARITHMETIC_PRESETS.filter((preset) => preset.grades.includes(3)).map((preset) => preset.level);
    for (const level of ["5-1", "5-3", "5-7", "6-1", "6-4", "6-8"]) expect(grade3).toContain(level);
  });

  it("旧减法预设的借位口径已修正：18-5 不算借位", () => {
    for (const m of operands("1-8")) expect(m.left % 10).toBeLessThan(m.right % 10);
    for (const m of operands("1-7")) expect(m.left % 10).toBeGreaterThanOrEqual(m.right % 10);
  });

  it("新增预设配置均可生成满页题量", () => {
    for (const preset of ARITHMETIC_PRESETS.filter((p) => ["5", "6", "7"].includes(p.level[0]!))) {
      const config = getPresetConfig(preset.level);
      config.per_page_count = 100;
      config.fill_mode = preset.fillMode ?? "result";
      expect(generateProblems(config), preset.level).toHaveLength(100);
    }
  });
});

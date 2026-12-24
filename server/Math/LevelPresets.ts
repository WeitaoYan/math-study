/**
 * 快速生成模式预设配置
 * 将所有 Level 预设从 switch-case 抽取为声明式数据
 */
import type { Config } from "./Config";
import {
  empty_addition_config,
  empty_subtraction_config,
  empty_multiplication_config,
  empty_division_config,
  empty_division_with_remainder_config,
  empty_multi_step_config,
} from "./Config";

// -------------------- 通用默认值 --------------------
const COUNT = 5;
const COLUMNS = 5;
/** 紧凑布局阈值：最大数超过此值则取消符号两边的空格 */
const COMPACT_SPACING_THRESHOLD = 1000;
/** 4列布局阈值：最大数超过此值则用 4 列 */
const FOUR_COL_THRESHOLD = 10000;

/** 根据数值范围自动计算合适的列数 */
export function calcColumns(maxNumber: number): number {
  if (maxNumber >= FOUR_COL_THRESHOLD) return 4;
  return 5;
}

/** 根据数值范围判断是否需要紧凑模式（去掉符号两边空格） */
export function calcCompact(maxNumber: number): boolean {
  return maxNumber >= COMPACT_SPACING_THRESHOLD;
}

// -------------------- 快速配置工厂函数 --------------------
function quickConfig(overrides: Partial<Config>): Config {
  return {
    count: COUNT,
    start: 1,
    per_page_count: COLUMNS * 20,
    addition: empty_addition_config,
    subtraction: empty_subtraction_config,
    multiplication: empty_multiplication_config,
    division: empty_division_config,
    division_with_remainder: empty_division_with_remainder_config,
    multi_step: empty_multi_step_config,
    include_answers: false,
    columns: COLUMNS,
    compact: false,
    fill_mode: "random",
    ...overrides,
  };
}

/** 纯加法预设 */
function additionOnly(
  rangeMin: number,
  rangeMax: number,
  carry: boolean,
  roundTo = 0,
) {
  return quickConfig({
    addition: {
      ratio: 1,
      range_min: rangeMin,
      range_max: rangeMax,
      carry,
      round_to: roundTo,
    },
  });
}

/** 纯减法预设 */
function subtractionOnly(
  rangeMin: number,
  rangeMax: number,
  borrow: boolean,
  roundTo = 0,
) {
  return quickConfig({
    subtraction: {
      ratio: 1,
      range_min: rangeMin,
      range_max: rangeMax,
      borrow,
      round_to: roundTo,
    },
  });
}

/** 加减混合预设 */
function mixAddSub(
  rangeMin: number,
  rangeMax: number,
  carry: boolean,
  borrow: boolean,
  roundTo = 0,
) {
  return quickConfig({
    addition: {
      ratio: 0.5,
      range_min: rangeMin,
      range_max: rangeMax,
      carry,
      round_to: roundTo,
    },
    subtraction: {
      ratio: 0.5,
      range_min: rangeMin,
      range_max: rangeMax,
      borrow,
      round_to: roundTo,
    },
  });
}

/** 纯乘法预设 */
function multiplicationOnly(factorMin: number, factorMax: number) {
  return quickConfig({
    multiplication: { ratio: 1, factor_min: factorMin, factor_max: factorMax },
  });
}

/** 纯除法预设 */
function divisionOnly(factorMin: number, factorMax: number) {
  return quickConfig({
    division: { ratio: 1, factor_min: factorMin, factor_max: factorMax },
  });
}

/** 乘除混合预设 */
function mixMulDiv(factorMin: number, factorMax: number) {
  return quickConfig({
    multiplication: {
      ratio: 0.5,
      factor_min: factorMin,
      factor_max: factorMax,
    },
    division: { ratio: 0.5, factor_min: factorMin, factor_max: factorMax },
  });
}

/** 有余数除法预设 */
function divRemainder(divisorMin: number, divisorMax: number) {
  return quickConfig({
    division_with_remainder: {
      ratio: 1,
      divisor_min: divisorMin,
      divisor_max: divisorMax,
    },
  });
}


/** 口算乘法形态（左右因数各自定范围），供单项与综合预设共用 */
const MUL_VARIANTS = {
  roundTenByOne: { left: { min: 20, max: 90, step: 10 }, right: { min: 2, max: 9 } },
  roundHundredByOne: { left: { min: 100, max: 900, step: 100 }, right: { min: 2, max: 9 } },
  twoDigitByOneNoCarry: { left: { min: 11, max: 99, exclude_step: 10 }, right: { min: 2, max: 9 }, no_carry: true },
  twoDigitByOneCarry: { left: { min: 11, max: 99, exclude_step: 10 }, right: { min: 2, max: 9 }, carry: true, product_max: 100 },
  hundredsTensByOne: { left: { min: 110, max: 990, step: 10, exclude_step: 100 }, right: { min: 2, max: 9 } },
  roundTenByRoundTen: { left: { min: 20, max: 90, step: 10 }, right: { min: 20, max: 90, step: 10 } },
  twoDigitByRoundTen: { left: { min: 11, max: 99, exclude_step: 10 }, right: { min: 20, max: 90, step: 10 } },
};

/** 口算除法形态，供单项与综合预设共用 */
const DIV_VARIANTS = {
  roundTenByOne: { divisor: { min: 2, max: 9 }, quotient: { min: 20, max: 90, step: 10 }, dividend_max: 90 },
  roundHundredByOne: { divisor: { min: 2, max: 9 }, quotient: { min: 100, max: 900, step: 100 }, dividend_max: 900 },
  hundredsTensByOne: {
    dividend: { min: 110, max: 990, step: 10, exclude_step: 100 },
    divisor: { min: 2, max: 9 }, quotient_step: 10, quotient_min: 20, quotient_max: 90,
  },
  twoDigitByOne: {
    dividend: { min: 11, max: 99, exclude_step: 10 },
    divisor: { min: 2, max: 9 }, quotient_min: 11, quotient_max: 49,
  },
  roundTenByRoundTen: { divisor: { min: 20, max: 90, step: 10 }, quotient: { min: 2, max: 9 }, dividend_max: 90 },
  hundredsTensByRoundTen: {
    divisor: { min: 20, max: 90, step: 10 }, quotient: { min: 2, max: 9 },
    dividend_min: 110, dividend_exclude_step: 100,
  },
};

function mulVariant(variant: (typeof MUL_VARIANTS)[keyof typeof MUL_VARIANTS], ratio = 1) {
  return { ratio, factor_min: 2, factor_max: 9, variants: [variant] };
}

function divVariant(variant: (typeof DIV_VARIANTS)[keyof typeof DIV_VARIANTS], ratio = 1) {
  return { ratio, factor_min: 2, factor_max: 9, variants: [variant] };
}

/** 两位数加一位数/整十数 */
function twoDigitAdd(right: { min: number; max: number; step?: number }, carry: boolean) {
  return quickConfig({
    addition: {
      ratio: 1, range_min: 0, range_max: 100, carry, round_to: 0,
      left: { min: 11, max: 99, exclude_step: 10 }, right, result_max: 100,
    },
  });
}

/** 两位数减一位数/整十数 */
function twoDigitSubtract(right: { min: number; max: number; step?: number }, borrow: boolean) {
  return quickConfig({
    subtraction: {
      ratio: 1, range_min: 0, range_max: 100, borrow, round_to: 0,
      left: { min: 11, max: 99, exclude_step: 10 }, right,
    },
  });
}

/** 口算连加连减/加减混合（紧凑口算版式，每一步中间结果不超过上限） */
function oralChain(min: number, max: number) {
  return quickConfig({
    multi_step: {
      ratio: 1, range_min: min, range_max: max, terms: 3,
      use_mul_div: false, use_parentheses: false, factor_min: 2, factor_max: 9,
      oral_chain: true, intermediate_max: max,
    },
  });
}


/** 小数口算形态，供单项与综合预设共用 */
const DECIMAL_VARIANTS = {
  onePlaceAdd: { op: "+" as const, left: { min: 0.1, max: 9.9, places: 1 }, right: { min: 0.1, max: 9.9, places: 1 } },
  onePlaceSub: { op: "-" as const, left: { min: 0.1, max: 19.9, places: 1 }, right: { min: 0.1, max: 9.9, places: 1 } },
  twoPlaceAdd: { op: "+" as const, left: { min: 0.11, max: 19.99, places: 2 }, right: { min: 0.11, max: 19.99, places: 2 } },
  twoPlaceSub: { op: "-" as const, left: { min: 1.11, max: 49.99, places: 2 }, right: { min: 0.11, max: 19.99, places: 2 } },
  mixedPlaceSub: { op: "-" as const, left: { min: 1.1, max: 19.9, places: 1 }, right: { min: 0.11, max: 9.99, places: 2 } },
  shift: { op: "shift" as const, left: { min: 0.11, max: 99.99, places: 2 }, right: { min: 10, max: 1000, places: 0, choices: [10, 100, 1000] } },
  decimalByInt: { op: "×" as const, left: { min: 0.11, max: 9.99, places: 2 }, right: { min: 2, max: 9, places: 0 } },
  onePlaceByInt: { op: "×" as const, left: { min: 0.1, max: 9.9, places: 1 }, right: { min: 2, max: 9, places: 0 } },
  decimalByDecimal: { op: "×" as const, left: { min: 0.1, max: 9.9, places: 1 }, right: { min: 0.1, max: 9.9, places: 1 } },
  twoPlaceByOnePlace: { op: "×" as const, left: { min: 0.11, max: 4.99, places: 2 }, right: { min: 0.1, max: 9.9, places: 1 } },
  decimalDivInt: { op: "÷" as const, left: { min: 0, max: 0, places: 0 }, right: { min: 2, max: 9, places: 0 }, quotient: { min: 0.01, max: 4.99, places: 2 } },
  onePlaceDivInt: { op: "÷" as const, left: { min: 0, max: 0, places: 0 }, right: { min: 2, max: 9, places: 0 }, quotient: { min: 0.1, max: 9.9, places: 1 } },
  divByDecimal: { op: "÷" as const, left: { min: 0, max: 0, places: 0 }, right: { min: 0.2, max: 2.5, places: 1 }, quotient: { min: 1, max: 49, places: 0 } },
  divByDecimalQuotientDecimal: { op: "÷" as const, left: { min: 0, max: 0, places: 0 }, right: { min: 0.2, max: 0.9, places: 1 }, quotient: { min: 0.1, max: 9.9, places: 1 } },
};

function decimalPreset(variants: (typeof DECIMAL_VARIANTS)[keyof typeof DECIMAL_VARIANTS][]) {
  return quickConfig({ decimal: { ratio: 1, variants } });
}

// -------------------- 预设 Registry（原 37 个 + 第一批 28 个 + 第二批 27 个 + 第三批 18 个） --------------------
export const LEVEL_PRESETS: Record<string, Config> = {
  // ========== 20以内加减法 ==========
  "1-1": additionOnly(0, 5, false), // 5以内加法
  "1-2": additionOnly(0, 10, false), // 10以内加法
  "1-3": additionOnly(0, 20, false), // 20以内不进位加法
  "1-4": additionOnly(0, 20, true), // 20以内进位加法
  "1-5": subtractionOnly(0, 5, false), // 5以内减法
  "1-6": subtractionOnly(0, 10, false), // 10以内减法
  "1-7": subtractionOnly(0, 20, false), // 20以内不借位减法
  "1-8": subtractionOnly(0, 20, true), // 20以内借位减法

  // ========== 综合加减法 ==========
  "1-9": mixAddSub(0, 5, false, false), // 5以内加减法
  "1-10": mixAddSub(0, 10, false, false), // 10以内加减法
  "1-11": mixAddSub(0, 20, false, false), // 20以内加减法
  "1-12": mixAddSub(0, 20, true, true), // 20以内进位/借位加减法

  // ========== 100以内加减法 ==========
  "1-13": additionOnly(10, 100, false), // 100以内加法
  "1-14": additionOnly(10, 100, true), // 100以内进位加法
  "1-15": subtractionOnly(10, 100, false), // 100以内减法
  "1-16": subtractionOnly(10, 100, true), // 100以内借位减法
  "1-17": mixAddSub(10, 100, false, false), // 100以内加减法
  "1-18": mixAddSub(10, 100, true, true), // 100以内进位/借位加减法

  // ========== 乘除法 ==========
  "2-1": multiplicationOnly(1, 5), // 5以内乘法
  "2-2": multiplicationOnly(2, 7), // 7以内乘法
  "2-3": multiplicationOnly(2, 9), // 9以内乘法
  "2-4": divisionOnly(1, 5), // 5以内除法
  "2-5": divisionOnly(2, 7), // 7以内除法
  "2-6": divisionOnly(2, 9), // 9以内除法
  "2-7": mixMulDiv(1, 5), // 5以内乘除法
  "2-8": mixMulDiv(2, 7), // 7以内乘除法
  "2-9": mixMulDiv(2, 9), // 9以内乘除法

  // ========== 有余数除法 ==========
  "3-1": divRemainder(2, 5), // 10以内有余数除法
  "3-2": divRemainder(2, 6), // 20以内有余数除法
  "3-3": divRemainder(2, 8), // 50以内有余数除法
  "3-4": divRemainder(2, 9), // 100以内有余数除法

  // ========== 整十整百口算 ==========
  "4-1": additionOnly(10, 1000, true, 10), // 整十加法(100以内)
  "4-2": subtractionOnly(10, 1000, true, 10), // 整十减法(100以内)
  "4-3": mixAddSub(10, 1000, true, true, 10), // 整十加减混合
  "4-4": additionOnly(100, 10000, true, 100), // 整百加法(1000以内)
  "4-5": subtractionOnly(100, 10000, true, 100), // 整百减法(1000以内)
  "4-6": mixAddSub(100, 10000, true, true, 100), // 整百加减混合

  // ========== 口算乘法（三年级起） ==========
  "5-1": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.roundTenByOne) }), // 整十数乘一位数 20×3
  "5-2": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.roundHundredByOne) }), // 整百数乘一位数 300×4
  "5-3": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.twoDigitByOneNoCarry) }), // 两位数乘一位数不进位 12×3
  "5-4": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.twoDigitByOneCarry) }), // 两位数乘一位数进位（积100以内）18×4
  "5-5": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.hundredsTensByOne) }), // 几百几十乘一位数 120×3
  "5-6": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.roundTenByRoundTen) }), // 整十数乘整十数 30×20
  "5-7": quickConfig({ multiplication: mulVariant(MUL_VARIANTS.twoDigitByRoundTen) }), // 两位数乘整十数 14×20
  "5-8": quickConfig({ multiplication: { ratio: 1, factor_min: 2, factor_max: 9, variants: Object.values(MUL_VARIANTS) } }), // 口算乘法综合

  // ========== 口算除法（三年级起） ==========
  "6-1": quickConfig({ division: divVariant(DIV_VARIANTS.roundTenByOne) }), // 整十数除以一位数 60÷3
  "6-2": quickConfig({ division: divVariant(DIV_VARIANTS.roundHundredByOne) }), // 整百数除以一位数 600÷3
  "6-3": quickConfig({ division: divVariant(DIV_VARIANTS.hundredsTensByOne) }), // 几百几十除以一位数 120÷4
  "6-4": quickConfig({ division: divVariant(DIV_VARIANTS.twoDigitByOne) }), // 两位数除以一位数 66÷3
  "6-5": quickConfig({ division: divVariant(DIV_VARIANTS.roundTenByRoundTen) }), // 整十数除以整十数 80÷20
  "6-6": quickConfig({ division: divVariant(DIV_VARIANTS.hundredsTensByRoundTen) }), // 几百几十除以整十数 150÷50
  "6-7": quickConfig({ division: { ratio: 1, factor_min: 2, factor_max: 9, variants: Object.values(DIV_VARIANTS) } }), // 口算除法综合
  "6-8": quickConfig({ // 口算乘除法综合
    multiplication: { ratio: 0.5, factor_min: 2, factor_max: 9, variants: Object.values(MUL_VARIANTS) },
    division: { ratio: 0.5, factor_min: 2, factor_max: 9, variants: Object.values(DIV_VARIANTS) },
  }),

  // ========== 两位数加减、连算与逆运算填空 ==========
  "7-1": twoDigitAdd({ min: 2, max: 9 }, false), // 两位数加一位数不进位 32+5
  "7-2": twoDigitAdd({ min: 2, max: 9 }, true), // 两位数加一位数进位 36+7
  "7-3": twoDigitSubtract({ min: 2, max: 9 }, false), // 两位数减一位数不借位 58-3
  "7-4": twoDigitSubtract({ min: 2, max: 9 }, true), // 两位数减一位数借位 72-8
  "7-5": twoDigitAdd({ min: 10, max: 90, step: 10 }, false), // 两位数加整十数 45+30
  "7-6": twoDigitSubtract({ min: 10, max: 90, step: 10 }, false), // 两位数减整十数 72-30
  "7-7": oralChain(1, 10), // 10以内连加连减
  "7-8": oralChain(2, 20), // 20以内加减混合
  "7-9": oralChain(10, 100), // 100以内加减混合
  "7-10": { ...mixAddSub(10, 100, true, true), fill_mode: "operand" }, // 逆运算填空（加减法）□+27=63
  "7-11": { ...mixMulDiv(2, 9), fill_mode: "operand" }, // 逆运算填空（乘除法）8×□=56
  "7-12": quickConfig({ // 逆运算填空综合
    addition: { ratio: 0.25, range_min: 10, range_max: 100, carry: true, round_to: 0 },
    subtraction: { ratio: 0.25, range_min: 10, range_max: 100, borrow: true, round_to: 0 },
    multiplication: { ratio: 0.25, factor_min: 2, factor_max: 9 },
    division: { ratio: 0.25, factor_min: 2, factor_max: 9 },
    fill_mode: "operand",
  }),

  // ========== 小数口算（四五年级） ==========
  "8-1": decimalPreset([DECIMAL_VARIANTS.onePlaceAdd, DECIMAL_VARIANTS.onePlaceSub]), // 一位小数加减法
  "8-2": decimalPreset([DECIMAL_VARIANTS.twoPlaceAdd, DECIMAL_VARIANTS.twoPlaceSub, DECIMAL_VARIANTS.mixedPlaceSub]), // 两位小数加减法
  "8-3": decimalPreset([DECIMAL_VARIANTS.shift]), // 小数点移动
  "8-4": decimalPreset([DECIMAL_VARIANTS.decimalByInt, DECIMAL_VARIANTS.onePlaceByInt]), // 小数乘整数
  "8-5": decimalPreset([DECIMAL_VARIANTS.decimalByDecimal, DECIMAL_VARIANTS.twoPlaceByOnePlace]), // 小数乘小数
  "8-6": decimalPreset([DECIMAL_VARIANTS.decimalDivInt, DECIMAL_VARIANTS.onePlaceDivInt]), // 小数除以整数
  "8-7": decimalPreset([DECIMAL_VARIANTS.divByDecimal, DECIMAL_VARIANTS.divByDecimalQuotientDecimal]), // 一个数除以小数
  "8-8": decimalPreset(Object.values(DECIMAL_VARIANTS)), // 小数四则口算综合

  // ========== 简便计算（四五年级） ==========
  "9-1": quickConfig({ simplified: { ratio: 1, kinds: ["addRound"] } }),
  "9-2": quickConfig({ simplified: { ratio: 1, kinds: ["subRound"] } }),
  "9-3": quickConfig({ simplified: { ratio: 1, kinds: ["mulRound"] } }),
  "9-4": quickConfig({ simplified: { ratio: 1, kinds: ["distributive"] } }),
  "9-5": quickConfig({ simplified: { ratio: 1, kinds: ["divRound"] } }),
  "9-6": quickConfig({ simplified: { ratio: 1, kinds: ["decimalRound"] } }),
  "9-7": quickConfig({ simplified: { ratio: 1, kinds: ["addRound", "subRound", "mulRound", "distributive", "divRound", "decimalRound"] } }),

  // ========== 估算 ==========
  "10-1": quickConfig({ estimation: { ratio: 1, kinds: ["multiply"] } }),
  "10-2": quickConfig({ estimation: { ratio: 1, kinds: ["divide"] } }),
  "10-3": quickConfig({ estimation: { ratio: 1, kinds: ["addSubtract"] } }),
  "10-4": quickConfig({ estimation: { ratio: 1, kinds: ["multiply", "divide", "addSubtract"] } }),

  // ========== 单位换算 ==========
  "11-1": quickConfig({ unit_conversion: { ratio: 1, kinds: ["length"] } }),
  "11-2": quickConfig({ unit_conversion: { ratio: 1, kinds: ["mass"] } }),
  "11-3": quickConfig({ unit_conversion: { ratio: 1, kinds: ["time"] } }),
  "11-4": quickConfig({ unit_conversion: { ratio: 1, kinds: ["money"] } }),
  "11-5": quickConfig({ unit_conversion: { ratio: 1, kinds: ["area"] } }),
  "11-6": quickConfig({ unit_conversion: { ratio: 1, kinds: ["volume"] } }),
  "11-7": quickConfig({ unit_conversion: { ratio: 1, kinds: ["decimalUnits"] } }),
  "11-8": quickConfig({ unit_conversion: { ratio: 1, kinds: ["length", "mass", "time", "money", "area", "volume", "decimalUnits"] } }),

  // ========== 分数口算（五六年级） ==========
  "12-1": quickConfig({ grade6: { ratio: 1, kinds: ["sameDenominator"] } }),
  "12-2": quickConfig({ grade6: { ratio: 1, kinds: ["diffDenominator"] } }),
  "12-3": quickConfig({ grade6: { ratio: 1, kinds: ["fracByInt"] } }),
  "12-4": quickConfig({ grade6: { ratio: 1, kinds: ["fracByFrac"] } }),
  "12-5": quickConfig({ grade6: { ratio: 1, kinds: ["fracByDecimal"] } }),
  "12-6": quickConfig({ grade6: { ratio: 1, kinds: ["fracDivInt"] } }),
  "12-7": quickConfig({ grade6: { ratio: 1, kinds: ["divByFrac"] } }),
  "12-8": quickConfig({ grade6: { ratio: 1, kinds: ["sameDenominator", "diffDenominator", "fracByInt", "fracByFrac", "fracByDecimal", "fracDivInt", "divByFrac"] } }),
  "12-9": quickConfig({ grade6: { ratio: 1, kinds: ["simplifyConvert"] } }),

  // ========== 百分数（六年级） ==========
  "13-1": quickConfig({ grade6: { ratio: 1, kinds: ["percentDecimal"] } }),
  "13-2": quickConfig({ grade6: { ratio: 1, kinds: ["percentFraction"] } }),
  "13-3": quickConfig({ grade6: { ratio: 1, kinds: ["percentOf"] } }),
  "13-4": quickConfig({ grade6: { ratio: 1, kinds: ["percentDecimal", "percentFraction", "percentOf"] } }),

  // ========== 比与简易方程（五六年级） ==========
  "14-1": quickConfig({ grade6: { ratio: 1, kinds: ["simplifyRatio"] } }),
  "14-2": quickConfig({ grade6: { ratio: 1, kinds: ["ratioValue"] } }),
  "14-3": quickConfig({ grade6: { ratio: 1, kinds: ["equationAddSub"] } }),
  "14-4": quickConfig({ grade6: { ratio: 1, kinds: ["equationMulDiv"] } }),
  "14-5": quickConfig({ grade6: { ratio: 1, kinds: ["equationAddSub", "equationMulDiv", "equationMixed"] } }),
};

/** 默认综合混合配置（用于未知 Level 的兜底） */
const DEFAULT_CONFIG = quickConfig({
  addition: {
    ratio: 0.1,
    range_min: 20,
    range_max: 100,
    carry: true,
    round_to: 0,
  },
  subtraction: {
    ratio: 0.1,
    range_min: 20,
    range_max: 100,
    borrow: true,
    round_to: 0,
  },
  multiplication: {
    ratio: 0.4,
    factor_min: 2,
    factor_max: 9,
  },
  division: {
    ratio: 0.4,
    factor_min: 2,
    factor_max: 9,
  },
});

/**
 * 根据 Level 编号获取预设配置
 * @param level Level 编号，如 "1-1"
 * @returns 对应配置，Level 不存在时返回默认综合混合配置
 */
export function getPresetConfig(level: string): Config {
  const config = LEVEL_PRESETS[level] ?? DEFAULT_CONFIG;
  // 自动修正布局：范围超过100时用4列 + 每页80题，避免数字过挤
  const maxNumber = Math.max(
    config.addition.range_max,
    config.subtraction.range_max,
  );
  return {
    ...config,
    columns: calcColumns(maxNumber),
    per_page_count: calcColumns(maxNumber) * 20,
    compact: calcCompact(maxNumber),
  };
}

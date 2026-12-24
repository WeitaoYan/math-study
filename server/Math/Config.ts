// 使用类来模拟Python的dataclass
import type { WorksheetSettings } from "../../shared/utils/worksheetLayout";

/**
 * 单个操作数的取值范围。step 表示只取该步长的倍数（如整十数 step=10），
 * exclude_step 表示排除该步长的倍数（如几百几十数排除整百数）。
 */
export interface OperandRange {
  min: number;
  max: number;
  step?: number;
  exclude_step?: number;
}

export interface AdditionConfig {
  ratio: number;
  range_min: number;
  range_max: number;
  carry: boolean;
  round_to: number; // 0=无约束, 10=整十, 100=整百
  /** 左右操作数各自定范围（如两位数加一位数）；设置后不再用 range_min/range_max 取数 */
  left?: OperandRange;
  right?: OperandRange;
  result_max?: number;
}

export const empty_addition_config: AdditionConfig = {
  ratio: 0,
  range_min: 0,
  range_max: 0,
  carry: false,
  round_to: 0,
};

export interface SubtractionConfig {
  ratio: number;
  range_min: number;
  range_max: number;
  borrow: boolean;
  round_to: number; // 0=无约束, 10=整十, 100=整百
  /** 左右操作数各自定范围（如两位数减整十数）；设置后不再用 range_min/range_max 取数 */
  left?: OperandRange;
  right?: OperandRange;
  result_min?: number;
}

export const empty_subtraction_config: SubtractionConfig = {
  ratio: 0,
  range_min: 0,
  range_max: 0,
  borrow: false,
  round_to: 0,
};

/** 一种口算乘法形态：左右因数各自定范围，如整十数乘一位数 20×3。 */
export interface MultiplicationVariant {
  weight?: number;
  left: OperandRange;
  right: OperandRange;
  product_max?: number;
  /** 个位相乘须进位（如两位数乘一位数 18×4） */
  carry?: boolean;
  /** 每一位相乘都不进位（如两位数乘一位数不进位 12×3） */
  no_carry?: boolean;
}

export interface MultiplicationConfig {
  ratio: number;
  factor_min: number;
  factor_max: number;
  /** 单一形态；与 variants 二选一，设置后不再用 factor_min/factor_max 取数 */
  left?: OperandRange;
  right?: OperandRange;
  product_max?: number;
  carry?: boolean;
  no_carry?: boolean;
  /** 多种形态按权重混合（综合题型） */
  variants?: MultiplicationVariant[];
}

export const empty_multiplication_config: MultiplicationConfig = {
  ratio: 0,
  factor_min: 0,
  factor_max: 0,
};

/**
 * 一种口算除法形态。两种取数方式：
 * - 给 dividend 范围：抽被除数与除数，要求整除且商满足 quotient_* 约束；
 * - 给 quotient 范围：抽除数与商反推被除数，再用 dividend_min/max/exclude_step 过滤。
 */
export interface DivisionVariant {
  weight?: number;
  divisor: OperandRange;
  dividend?: OperandRange;
  quotient?: OperandRange;
  dividend_min?: number;
  dividend_max?: number;
  dividend_exclude_step?: number;
  quotient_min?: number;
  quotient_max?: number;
  quotient_step?: number;
}

export interface DivisionConfig {
  ratio: number;
  factor_min: number;
  factor_max: number;
  /** 单一形态；与 variants 二选一，设置后不再用 factor_min/factor_max 取数 */
  divisor?: OperandRange;
  dividend?: OperandRange;
  quotient?: OperandRange;
  dividend_min?: number;
  dividend_max?: number;
  dividend_exclude_step?: number;
  quotient_min?: number;
  quotient_max?: number;
  quotient_step?: number;
  /** 多种形态按权重混合（综合题型） */
  variants?: DivisionVariant[];
}

export const empty_division_config: DivisionConfig = {
  ratio: 0,
  factor_min: 0,
  factor_max: 0,
};

export interface DivisionWithRemainderConfig {
  ratio: number;
  divisor_min: number;
  divisor_max: number;
}

export const empty_division_with_remainder_config: DivisionWithRemainderConfig =
  {
    ratio: 0,
    divisor_min: 0,
    divisor_max: 0,
  };

export interface MultiStepConfig {
  ratio: number;
  range_min: number;
  range_max: number;
  /** 参与运算的数字个数：3 = 两步，4 = 三步 */
  terms: number;
  /** 是否允许乘除运算（false 时仅加减混合） */
  use_mul_div: boolean;
  /** 是否允许括号（需要同时开启乘除运算） */
  use_parentheses: boolean;
  /** 乘除运算的因数范围（默认表内 2..9） */
  factor_min: number;
  factor_max: number;
  /** 口算连加连减：按口算版式紧凑排列，不留脱式过程区 */
  oral_chain?: boolean;
  /** 中间结果上限（如 10 以内连加连减每一步都不超过 10） */
  intermediate_max?: number;
}

export const empty_multi_step_config: MultiStepConfig = {
  ratio: 0,
  range_min: 0,
  range_max: 0,
  terms: 3,
  use_mul_div: true,
  use_parentheses: false,
  factor_min: 2,
  factor_max: 9,
};

/** 小数操作数：min/max 为实际数值，places 为小数位数（0 表示整数） */
export interface DecimalOperand {
  min: number;
  max: number;
  places: number;
  /** 只从这些值中取（如小数点移动的 10/100/1000） */
  choices?: number[];
}

/**
 * 一种小数口算形态。除法用 divisor(right) 与 quotient 反推被除数保证整除到有限小数；
 * shift 为小数点移动（乘/除以 10、100、1000）。
 */
export interface DecimalVariant {
  weight?: number;
  op: "+" | "-" | "×" | "÷" | "shift";
  left: DecimalOperand;
  right?: DecimalOperand;
  quotient?: DecimalOperand;
}

export interface DecimalConfig {
  ratio: number;
  variants: DecimalVariant[];
}

export type SimplifiedKind = "addRound" | "subRound" | "mulRound" | "distributive" | "divRound" | "decimalRound";

/** 简便计算：按运算定律凑整生成，kinds 为包含的形态 */
export interface SimplifiedConfig {
  ratio: number;
  kinds: SimplifiedKind[];
}

export type EstimationKind = "multiply" | "divide" | "addSubtract";

/** 估算：操作数在整十整百附近，答案为估算值 */
export interface EstimationConfig {
  ratio: number;
  kinds: EstimationKind[];
}

export type UnitKind = "length" | "mass" | "time" | "money" | "area" | "volume" | "decimalUnits";

/** 单位换算：kinds 为包含的单位类别 */
export interface UnitConversionConfig {
  ratio: number;
  kinds: UnitKind[];
}

export type Grade6Kind =
  | "sameDenominator" | "diffDenominator" | "fracByInt" | "fracByFrac" | "fracByDecimal"
  | "fracDivInt" | "divByFrac" | "simplifyConvert"
  | "percentDecimal" | "percentFraction" | "percentOf"
  | "simplifyRatio" | "ratioValue"
  | "equationAddSub" | "equationMulDiv" | "equationMixed";

/** 六年级口算：分数、百分数、比与简易方程，kinds 为包含的形态 */
export interface Grade6Config {
  ratio: number;
  kinds: Grade6Kind[];
}

export interface Config {
  count: number;
  start: number;
  /** 每组生成题数；保留旧字段名兼容请求，实际页数由布局模型决定。 */
  per_page_count: number;
  /** 每页列数，可由用户覆盖，缺省按数值范围自动计算 */
  columns: number;
  addition: AdditionConfig;
  subtraction: SubtractionConfig;
  multiplication: MultiplicationConfig;
  division: DivisionConfig;
  division_with_remainder: DivisionWithRemainderConfig;
  /** 脱式计算（多步混合运算，每题下方留空行写计算过程） */
  multi_step: MultiStepConfig;
  /** 小数口算（四五年级） */
  decimal?: DecimalConfig;
  /** 简便计算（四五年级） */
  simplified?: SimplifiedConfig;
  /** 估算 */
  estimation?: EstimationConfig;
  /** 单位换算 */
  unit_conversion?: UnitConversionConfig;
  /** 六年级分数/百分数/比/方程 */
  grade6?: Grade6Config;
  include_answers: boolean;
  /** 紧凑模式：关闭符号两边的空格 */
  compact: boolean;
  /** 填空模式：'random' | 'result' | 'left' | 'right' | 'operand'（随机隐藏一个操作数） | 'none' */
  fill_mode: string;
  worksheet?: WorksheetSettings;
}

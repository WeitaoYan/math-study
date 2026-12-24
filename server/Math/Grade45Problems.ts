/**
 * 四五年级口算生成器：小数、简便计算、估算、单位换算。
 * 全部用整数缩放运算生成，保证答案精确（不出现浮点尾巴）。
 */
import type {
  DecimalOperand,
  DecimalVariant,
  SimplifiedKind,
  EstimationKind,
  UnitKind,
} from "./Config";
import { pickVariant } from "./ProblemTypes";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

/** 把缩放整数格式化为小数，places 为小数位数；trim 时去掉末尾的 0 */
export function fmtScaled(scaled: number, places: number, trim = true): string {
  const sign = scaled < 0 ? "-" : "";
  const digits = String(Math.abs(scaled)).padStart(places + 1, "0");
  if (places === 0) return sign + digits;
  const intPart = digits.slice(0, -places);
  let fracPart = digits.slice(-places);
  if (trim) fracPart = fracPart.replace(/0+$/, "");
  return fracPart ? `${sign}${intPart}.${fracPart}` : sign + intPart;
}

/** 在小数操作数范围内取一个缩放整数 */
function randDecimal(spec: DecimalOperand): number {
  if (spec.choices?.length) {
    const value = choice(spec.choices);
    return Math.round(value * 10 ** spec.places);
  }
  const scale = 10 ** spec.places;
  return randInt(Math.round(spec.min * scale), Math.round(spec.max * scale));
}

/** 小数口算：加减乘除与小数点移动，答案精确到有限小数 */
export class DecimalArithmetic {
  variants: DecimalVariant[];
  metadata?: { kind: "binary"; operator: string; left: number; right: number; result: number; blank: string };

  constructor(variants: DecimalVariant[]) {
    this.variants = variants;
  }

  generate(): [string, string] {
    const variant = pickVariant(this.variants);
    for (let attempt = 0; attempt < 200; attempt++) {
      const built = this.tryBuild(variant);
      if (built) return built;
    }
    throw new Error("配置无法生成小数题：操作数范围无可用组合");
  }

  private tryBuild(variant: DecimalVariant): [string, string] | null {
    const { op, left, right, quotient } = variant;
    if (op === "shift") {
      if (!right?.choices?.length) return null;
      const scaled = randDecimal(left);
      if (scaled === 0) return null;
      const factor = choice(right.choices);
      const multiply = Math.random() < 0.5;
      const places = left.places;
      const resultScaled = multiply ? scaled * factor : scaled;
      const resultPlaces = multiply ? places : places + String(factor).length - 1;
      if (resultPlaces > 4) return null; // 结果最多四位小数，避免 54.13÷1000 这类过长答案
      const leftText = fmtScaled(scaled, places, false);
      const answer = fmtScaled(resultScaled, resultPlaces);
      this.metadata = {
        kind: "binary", operator: multiply ? "×" : "÷",
        left: scaled / 10 ** places, right: factor,
        result: resultScaled / 10 ** resultPlaces, blank: "result",
      };
      return [`${leftText} ${multiply ? "×" : "÷"} ${factor} = ___`, answer];
    }
    if (!right) return null;
    if (op === "÷") {
      if (!quotient) return null;
      const divisorScaled = randDecimal(right);
      const quotientScaled = randDecimal(quotient);
      if (divisorScaled === 0 || quotientScaled === 0) return null;
      const dividendScaled = divisorScaled * quotientScaled;
      const dividendPlaces = right.places + quotient.places;
      const dividendText = fmtScaled(dividendScaled, dividendPlaces);
      const divisorText = fmtScaled(divisorScaled, right.places, false);
      const answer = fmtScaled(quotientScaled, quotient.places);
      this.metadata = {
        kind: "binary", operator: "÷",
        left: dividendScaled / 10 ** dividendPlaces,
        right: divisorScaled / 10 ** right.places,
        result: quotientScaled / 10 ** quotient.places, blank: "result",
      };
      return [`${dividendText} ÷ ${divisorText} = ___`, answer];
    }
    const aScaled = randDecimal(left);
    const bScaled = randDecimal(right);
    if (aScaled === 0 || bScaled === 0) return null;
    let resultScaled: number;
    let resultPlaces: number;
    if (op === "×") {
      resultScaled = aScaled * bScaled;
      resultPlaces = left.places + right.places;
    } else {
      resultPlaces = Math.max(left.places, right.places);
      const a = aScaled * 10 ** (resultPlaces - left.places);
      const b = bScaled * 10 ** (resultPlaces - right.places);
      if (op === "-" && a <= b) return null;
      resultScaled = op === "+" ? a + b : a - b;
    }
    const aText = fmtScaled(aScaled, left.places, false);
    const bText = fmtScaled(bScaled, right.places, false);
    const answer = fmtScaled(resultScaled, resultPlaces);
    this.metadata = {
      kind: "binary", operator: op,
      left: aScaled / 10 ** left.places, right: bScaled / 10 ** right.places,
      result: resultScaled / 10 ** resultPlaces, blank: "result",
    };
    return [`${aText} ${op} ${bText} = ___`, answer];
  }
}

/** 简便计算：按运算定律凑整生成，答案为精确值 */
export class SimplifiedCalc {
  kinds: SimplifiedKind[];

  constructor(kinds: SimplifiedKind[]) {
    this.kinds = kinds;
  }

  generate(): [string, string] {
    const kind = choice(this.kinds);
    const [expr, answer] = this.build(kind);
    return [`${expr} = ___`, fmtScaled(Math.round(answer * 1000), 3)];
  }

  private build(kind: SimplifiedKind): [string, number] {
    switch (kind) {
      case "addRound": {
        if (Math.random() < 0.5) {
          const a = randInt(17, 89);
          if (a % 10 === 0) return this.build(kind);
          const b = randInt(23, 98);
          return [`${a} + ${b} + ${100 - a}`, 100 + b];
        }
        const a = randInt(117, 889);
        if (a % 10 === 0) return this.build(kind);
        const b = randInt(67, 498);
        return [`${a} + ${b} + ${1000 - a}`, 1000 + b];
      }
      case "subRound": {
        if (Math.random() < 0.5) {
          const a = randInt(27, 89);
          if (a % 10 === 0) return this.build(kind);
          const total = randInt(256, 989);
          return [`${total} - ${a} - ${100 - a}`, total - 100];
        }
        const a = randInt(117, 889);
        if (a % 10 === 0) return this.build(kind);
        const total = randInt(1200, 2989);
        return [`${total} - ${a} - ${1000 - a}`, total - 1000];
      }
      case "mulRound": {
        const pattern = randInt(0, 3);
        if (pattern === 0) { const n = randInt(13, 97); return [`25 × ${n} × 4`, 100 * n]; }
        if (pattern === 1) { const n = randInt(13, 79); return [`125 × ${n} × 8`, 1000 * n]; }
        if (pattern === 2) { const n = choice([24, 28, 32, 36, 44, 48, 52, 56, 64, 68, 72, 76, 84, 88, 96]); return [`25 × ${n}`, 25 * n]; }
        const n = choice([16, 24, 32, 48, 56, 64, 72, 88, 96]);
        return [`125 × ${n}`, 125 * n];
      }
      case "distributive": {
        const pattern = randInt(0, 3);
        if (pattern === 0) { const n = randInt(23, 98); return [`99 × ${n}`, 99 * n]; }
        if (pattern === 1) { const n = randInt(23, 98); return [`101 × ${n}`, 101 * n]; }
        if (pattern === 2) { const n = randInt(23, 87); return [`${n} × 99 + ${n}`, n * 100]; }
        const a = choice([25, 125]);
        const b = a === 25 ? choice([40, 80]) : choice([80, 40]);
        const c = choice([4, 8]);
        return [`${a} × (${b} + ${c})`, a * (b + c)];
      }
      case "divRound": {
        const [a, b] = choice([[2, 5], [4, 5], [5, 6], [8, 5], [5, 8], [6, 5], [4, 25], [25, 4]] as const);
        const q = randInt(12, 96);
        const total = q * a * b;
        if (Math.random() < 0.5) return [`${total} ÷ ${a} ÷ ${b}`, q];
        return [`${total} ÷ (${a} × ${b})`, q];
      }
      case "decimalRound": {
        const pattern = randInt(0, 3);
        if (pattern === 0) { const n = choice([3.2, 4.8, 6.4, 7.6, 8.4, 9.6, 12.8, 16.4]); return [`2.5 × ${n}`, 2.5 * n]; }
        if (pattern === 1) { const n = choice([0.8, 1.6, 2.4, 3.2, 4.8, 6.4, 7.2, 9.6]); return [`1.25 × ${n}`, 1.25 * n]; }
        if (pattern === 2) {
          const a = randInt(17, 89) / 10;
          const b = randInt(23, 98) / 10;
          const c = (100 - Math.round(a * 10)) / 10;
          return [`${fmtScaled(Math.round(a * 10), 1, false)} + ${fmtScaled(Math.round(b * 10), 1, false)} + ${fmtScaled(Math.round(c * 10), 1, false)}`, 10 + b];
        }
        const n = randInt(13, 97);
        return [`2.5 × ${n} × 4`, 10 * n];
      }
    }
  }
}

/** 估算：操作数在整十整百附近，答案为按整十整百估算的值 */
export class Estimation {
  kinds: EstimationKind[];

  constructor(kinds: EstimationKind[]) {
    this.kinds = kinds;
  }

  generate(): [string, string] {
    const kind = choice(this.kinds);
    const [expr, answer] = this.build(kind);
    return [`${expr} ≈ ___`, `${answer}`];
  }

  private nearRound(base: number, spread: number): number {
    let value = base;
    while (value === base || value % 10 === 0) {
      value = base + randInt(-spread, spread);
    }
    return value;
  }

  private build(kind: EstimationKind): [string, number] {
    switch (kind) {
      case "multiply": {
        const pattern = randInt(0, 2);
        if (pattern === 0) {
          const aBase = randInt(3, 9) * 10;
          const bBase = randInt(3, 9) * 10;
          return [`${this.nearRound(aBase, 3)} × ${this.nearRound(bBase, 3)}`, aBase * bBase];
        }
        if (pattern === 1) {
          const aBase = randInt(2, 9) * 100;
          const b = randInt(3, 9);
          return [`${this.nearRound(aBase, 18)} × ${b}`, aBase * b];
        }
        const aBase = randInt(3, 9) * 10;
        const b = randInt(3, 9);
        return [`${this.nearRound(aBase, 3)} × ${b}`, aBase * b];
      }
      case "divide": {
        const divisor = randInt(3, 9);
        const quotient = Math.random() < 0.6 ? randInt(3, 9) * 10 : randInt(1, 3) * 100;
        const dividend = this.nearRound(divisor * quotient, divisor * 2);
        return [`${dividend} ÷ ${divisor}`, quotient];
      }
      case "addSubtract": {
        const aBase = randInt(2, 9) * 100;
        const bBase = randInt(1, 8) * 100;
        if (Math.random() < 0.5) {
          return [`${this.nearRound(aBase, 18)} + ${this.nearRound(bBase, 18)}`, aBase + bBase];
        }
        const small = randInt(1, 5) * 100;
        const big = small + randInt(3, 5) * 100;
        return [`${this.nearRound(big, 18)} - ${this.nearRound(small, 18)}`, big - small];
      }
    }
  }
}

interface UnitPair {
  big: string;
  small: string;
  factor: number;
  maxBig: number;
}

const UNIT_PAIRS: Record<Exclude<UnitKind, "decimalUnits">, UnitPair[]> = {
  length: [
    { big: "千米", small: "米", factor: 1000, maxBig: 9 },
    { big: "米", small: "分米", factor: 10, maxBig: 19 },
    { big: "分米", small: "厘米", factor: 10, maxBig: 19 },
    { big: "厘米", small: "毫米", factor: 10, maxBig: 19 },
    { big: "米", small: "厘米", factor: 100, maxBig: 19 },
  ],
  mass: [
    { big: "吨", small: "千克", factor: 1000, maxBig: 9 },
    { big: "千克", small: "克", factor: 1000, maxBig: 9 },
  ],
  time: [
    { big: "时", small: "分", factor: 60, maxBig: 12 },
    { big: "分", small: "秒", factor: 60, maxBig: 9 },
    { big: "日", small: "时", factor: 24, maxBig: 7 },
    { big: "年", small: "月", factor: 12, maxBig: 9 },
  ],
  money: [
    { big: "元", small: "角", factor: 10, maxBig: 98 },
    { big: "角", small: "分", factor: 10, maxBig: 98 },
    { big: "元", small: "分", factor: 100, maxBig: 19 },
  ],
  area: [
    { big: "平方米", small: "平方分米", factor: 100, maxBig: 19 },
    { big: "平方分米", small: "平方厘米", factor: 100, maxBig: 19 },
    { big: "公顷", small: "平方米", factor: 10000, maxBig: 9 },
    { big: "平方千米", small: "公顷", factor: 100, maxBig: 9 },
  ],
  volume: [
    { big: "立方米", small: "立方分米", factor: 1000, maxBig: 9 },
    { big: "立方分米", small: "立方厘米", factor: 1000, maxBig: 9 },
    { big: "升", small: "毫升", factor: 1000, maxBig: 9 },
    { big: "立方分米", small: "升", factor: 1, maxBig: 98 },
  ],
};

/** 复名数换算：2米5厘米 = ___ 厘米 */
const COMPOUND: Partial<Record<UnitKind, { big: string; small: string; factor: number; maxBig: number }[]>> = {
  length: [{ big: "米", small: "厘米", factor: 100, maxBig: 9 }],
  mass: [{ big: "千克", small: "克", factor: 1000, maxBig: 9 }],
  time: [{ big: "时", small: "分", factor: 60, maxBig: 9 }],
  money: [{ big: "元", small: "角", factor: 10, maxBig: 98 }],
};

/** 小数单位换算：带小数的进率换算（四五年级） */
const DECIMAL_UNITS: { from: string; to: string; factor: number; min: number; max: number; places: number }[] = [
  { from: "千米", to: "米", factor: 1000, min: 0.5, max: 9.9, places: 1 },
  { from: "米", to: "厘米", factor: 100, min: 0.5, max: 9.99, places: 2 },
  { from: "平方米", to: "平方分米", factor: 100, min: 0.5, max: 9.9, places: 1 },
  { from: "吨", to: "千克", factor: 1000, min: 0.5, max: 9.9, places: 1 },
  { from: "升", to: "毫升", factor: 1000, min: 0.5, max: 9.9, places: 1 },
  { from: "元", to: "角", factor: 10, min: 0.5, max: 99.9, places: 1 },
  { from: "克", to: "千克", factor: 0.001, min: 50, max: 990, places: 0 },
  { from: "厘米", to: "米", factor: 0.01, min: 15, max: 990, places: 0 },
  { from: "平方分米", to: "平方米", factor: 0.01, min: 15, max: 990, places: 0 },
  { from: "角", to: "元", factor: 0.1, min: 15, max: 990, places: 0 },
];

/** 单位换算打印题 */
export class UnitConversion {
  kinds: UnitKind[];

  constructor(kinds: UnitKind[]) {
    this.kinds = kinds;
  }

  generate(): [string, string] {
    const kind = choice(this.kinds);
    if (kind === "decimalUnits") return this.decimalUnit();
    const compound = COMPOUND[kind];
    if (compound && Math.random() < 0.25) {
      const spec = choice(compound);
      const bigValue = randInt(1, spec.maxBig);
      const smallValue = spec.factor >= 1000 ? randInt(1, 19) * 50 : randInt(1, Math.min(spec.factor - 1, 95));
      const answer = bigValue * spec.factor + smallValue;
      return [`${bigValue} ${spec.big} ${smallValue} ${spec.small} = ___ ${spec.small}`, `${answer}`];
    }
    const pair = choice(UNIT_PAIRS[kind]);
    if (Math.random() < 0.5) {
      const value = randInt(1, pair.maxBig);
      return [`${value} ${pair.big} = ___ ${pair.small}`, `${value * pair.factor}`];
    }
    const answer = randInt(1, pair.maxBig);
    return [`${answer * pair.factor} ${pair.small} = ___ ${pair.big}`, `${answer}`];
  }

  private decimalUnit(): [string, string] {
    const spec = choice(DECIMAL_UNITS);
    const scale = 10 ** spec.places;
    let scaled = randInt(Math.round(spec.min * scale), Math.round(spec.max * scale));
    if (scaled % scale === 0) scaled += 1;
    const valueText = fmtScaled(scaled, spec.places, false);
    // 答案用整数缩放算：value * factor，factor 为 10 的幂
    const factorPlaces = Math.round(Math.log10(spec.factor));
    const answerScaled = factorPlaces >= 0 ? scaled * 10 ** factorPlaces : scaled;
    const answerPlaces = factorPlaces >= 0 ? spec.places : spec.places - factorPlaces;
    const answer = fmtScaled(answerScaled, answerPlaces);
    return [`${valueText} ${spec.from} = ___ ${spec.to}`, answer];
  }
}

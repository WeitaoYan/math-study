/**
 * 六年级口算生成器：分数、百分数、比与简易方程。
 * 分数在题面文本里编码为 {分子/分母}（带分数 1{1/2}），PDF 渲染时上下叠排。
 * 全部用整数有理数运算生成，答案约分到最简。
 */
import type { Grade6Kind } from "./Config";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function choice<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

interface Fraction {
  num: number;
  den: number;
}

function reduce(frac: Fraction): Fraction {
  const divisor = gcd(Math.abs(frac.num), frac.den);
  return { num: frac.num / divisor, den: frac.den / divisor };
}

/** 分数编码：{3/4}；带分数 1{1/2}；整数直接写数字 */
export function fmtFraction(frac: Fraction, mixed = true): string {
  const { num, den } = reduce(frac);
  if (den === 1) return `${num}`;
  if (mixed && num > den) {
    const whole = Math.floor(num / den);
    const rest = num % den;
    return rest === 0 ? `${whole}` : `${whole}{${rest}/${den}}`;
  }
  return `{${num}/${den}}`;
}

function properFraction(maxDen = 12): Fraction {
  const den = randInt(2, maxDen);
  const num = randInt(1, den - 1);
  return reduce({ num, den });
}

function fmtDecimal(scaled: number, places: number): string {
  const digits = String(scaled).padStart(places + 1, "0");
  if (places === 0) return digits;
  const frac = digits.slice(-places).replace(/0+$/, "");
  return frac ? `${digits.slice(0, -places)}.${frac}` : digits.slice(0, -places);
}

export class Grade6Problems {
  kinds: Grade6Kind[];

  constructor(kinds: Grade6Kind[]) {
    this.kinds = kinds;
  }

  generate(): [string, string] {
    const kind = choice(this.kinds);
    for (let attempt = 0; attempt < 200; attempt++) {
      const built = this.build(kind);
      if (built) return built;
    }
    throw new Error("配置无法生成六年级题：无可用组合");
  }

  private build(kind: Grade6Kind): [string, string] | null {
    switch (kind) {
      case "sameDenominator": {
        const den = randInt(3, 15);
        if (Math.random() < 0.5) {
          const a = randInt(1, den - 2);
          const b = randInt(1, den - a - 1);
          if (gcd(a, den) !== 1 || gcd(b, den) !== 1) return null;
          return [`{${a}/${den}} + {${b}/${den}} = ___`, fmtFraction({ num: a + b, den })];
        }
        const a = randInt(2, den - 1);
        const b = randInt(1, a - 1);
        if (gcd(a, den) !== 1 || gcd(b, den) !== 1) return null;
        return [`{${a}/${den}} - {${b}/${den}} = ___`, fmtFraction({ num: a - b, den })];
      }
      case "diffDenominator": {
        const a = properFraction(12);
        const b = properFraction(12);
        if (a.den === b.den) return null;
        const add = Math.random() < 0.5;
        if (!add && a.num * b.den <= b.num * a.den) return null;
        const num = add ? a.num * b.den + b.num * a.den : a.num * b.den - b.num * a.den;
        return [`${fmtFraction(a, false)} ${add ? "+" : "-"} ${fmtFraction(b, false)} = ___`, fmtFraction({ num, den: a.den * b.den })];
      }
      case "fracByInt": {
        const frac = properFraction(15);
        const n = randInt(2, 9);
        const result = fmtFraction({ num: frac.num * n, den: frac.den });
        return Math.random() < 0.5
          ? [`${fmtFraction(frac, false)} × ${n} = ___`, result]
          : [`${n} × ${fmtFraction(frac, false)} = ___`, result];
      }
      case "fracByFrac": {
        const a = properFraction(12);
        const b = properFraction(12);
        return [`${fmtFraction(a, false)} × ${fmtFraction(b, false)} = ___`, fmtFraction({ num: a.num * b.num, den: a.den * b.den })];
      }
      case "fracByDecimal": {
        const frac = properFraction(12);
        const tenths = choice([4, 8, 12, 16, 18, 24, 36, 48, 6, 9, 15, 25, 75]);
        const decimal = fmtDecimal(tenths, 1);
        const result = fmtFraction({ num: tenths * frac.num, den: 10 * frac.den });
        return Math.random() < 0.5
          ? [`${decimal} × ${fmtFraction(frac, false)} = ___`, result]
          : [`${fmtFraction(frac, false)} × ${decimal} = ___`, result];
      }
      case "fracDivInt": {
        const frac = properFraction(15);
        const n = randInt(2, 9);
        return [`${fmtFraction(frac, false)} ÷ ${n} = ___`, fmtFraction({ num: frac.num, den: frac.den * n })];
      }
      case "divByFrac": {
        const divisor = properFraction(12);
        if (Math.random() < 0.4) {
          const n = randInt(2, 9);
          return [`${n} ÷ ${fmtFraction(divisor, false)} = ___`, fmtFraction({ num: n * divisor.den, den: divisor.num })];
        }
        const dividend = properFraction(12);
        return [`${fmtFraction(dividend, false)} ÷ ${fmtFraction(divisor, false)} = ___`,
          fmtFraction({ num: dividend.num * divisor.den, den: dividend.den * divisor.num })];
      }
      case "simplifyConvert": {
        const pattern = randInt(0, 3);
        if (pattern === 0) {
          // 约分
          const base = properFraction(12);
          const multiple = randInt(2, 6);
          return [`{${base.num * multiple}/${base.den * multiple}} = ___`, fmtFraction(base, false)];
        }
        if (pattern === 1) {
          // 假分数化带分数
          const den = randInt(2, 9);
          const whole = randInt(1, 4);
          const rest = randInt(1, den - 1);
          const frac = { num: whole * den + rest, den };
          if (gcd(frac.num, den) !== 1) return null;
          return [`{${frac.num}/${den}} = ___`, fmtFraction(frac)];
        }
        if (pattern === 2) {
          // 分数化小数（分母只含 2、5 因子）
          const den = choice([2, 4, 5, 8, 10, 20, 25, 50]);
          const num = randInt(1, den * 2 - 1);
          const frac = reduce({ num, den });
          const scaled = (frac.num * 1000) / frac.den;
          if (!Number.isInteger(scaled)) return null;
          return [`${fmtFraction(frac, false)} = ___`, fmtDecimal(scaled, 3)];
        }
        // 小数化分数
        const hundredths = choice([5, 8, 12, 15, 16, 20, 24, 25, 32, 35, 40, 45, 48, 56, 60, 64, 75, 80, 84, 96]);
        return [`${fmtDecimal(hundredths, 2)} = ___`, fmtFraction({ num: hundredths, den: 100 }, false)];
      }
      case "percentDecimal": {
        if (Math.random() < 0.5) {
          const hundredths = randInt(1, 150);
          return [`${fmtDecimal(hundredths, 2)} = ___%`, `${hundredths}`];
        }
        const percent = randInt(1, 150);
        return [`${percent}% = ___`, fmtDecimal(percent, 2)];
      }
      case "percentFraction": {
        if (Math.random() < 0.5) {
          const den = choice([2, 4, 5, 8, 10, 20, 25, 50]);
          const num = randInt(1, den - 1);
          const frac = reduce({ num, den });
          const percent = (frac.num * 100) / frac.den;
          const percentText = Number.isInteger(percent) ? `${percent}` : fmtDecimal(Math.round(percent * 10), 1);
          return [`${fmtFraction(frac, false)} = ___%`, percentText];
        }
        const percent = choice([5, 10, 12.5, 15, 20, 25, 30, 35, 37.5, 40, 45, 50, 60, 62.5, 75, 80, 87.5, 90, 95]);
        const scaled = Math.round(percent * 10);
        return [`${Number.isInteger(percent) ? percent : fmtDecimal(scaled, 1)}% = ___`, fmtFraction({ num: scaled, den: 1000 }, false)];
      }
      case "percentOf": {
        const base = randInt(2, 20) * 20;
        const percent = choice([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
        const result = (base * percent) / 100;
        if (!Number.isInteger(result)) return null;
        return [`${base} × ${percent}% = ___`, `${result}`];
      }
      case "simplifyRatio": {
        const pattern = randInt(0, 2);
        if (pattern === 0) {
          let a = randInt(1, 12);
          let b = randInt(1, 12);
          if (a === b) return null;
          const divisor = gcd(a, b);
          a /= divisor; b /= divisor;
          const multiple = randInt(2, 8);
          return [`${a * multiple} : ${b * multiple} = ___`, `${a} : ${b}`];
        }
        if (pattern === 1) {
          // 小数比
          let a = randInt(1, 9);
          let b = randInt(1, 9);
          if (a === b) return null;
          const divisor = gcd(a, b);
          const answer = `${a / divisor} : ${b / divisor}`;
          return [`${fmtDecimal(a, 1)} : ${fmtDecimal(b, 1)} = ___`, answer];
        }
        // 分数比
        const a = properFraction(9);
        const b = properFraction(9);
        const left = a.num * b.den;
        const right = b.num * a.den;
        const divisor = gcd(left, right);
        return [`${fmtFraction(a, false)} : ${fmtFraction(b, false)} = ___`, `${left / divisor} : ${right / divisor}`];
      }
      case "ratioValue": {
        const b = randInt(2, 12);
        const a = randInt(1, 24);
        if (a === b) return null;
        const value = fmtFraction({ num: a, den: b });
        return [`${a} : ${b} = ___`, value];
      }
      case "equationAddSub": {
        const pattern = randInt(0, 2);
        const useDecimal = Math.random() < 0.3;
        const x = useDecimal ? randInt(11, 199) / 10 : randInt(2, 60);
        const a = useDecimal ? randInt(11, 99) / 10 : randInt(2, 50);
        const fmt = (value: number) => fmtDecimal(Math.round(value * 10), 1);
        if (pattern === 0) return [`x + ${fmt(a)} = ${fmt(x + a)}，x = ___`, fmt(x)];
        if (pattern === 1) return [`x - ${fmt(a)} = ${fmt(x)}，x = ___`, fmt(x + a)];
        const total = x + a;
        return [`${fmt(total)} - x = ${fmt(a)}，x = ___`, fmt(x)];
      }
      case "equationMulDiv": {
        const pattern = randInt(0, 3);
        if (pattern === 0) {
          const coefficient = choice([2, 3, 4, 5, 6, 8, 9, 2.5, 1.5, 0.5]);
          const x = randInt(2, 30);
          const product = coefficient * x;
          return [`${fmtDecimal(Math.round(coefficient * 10), 1)}x = ${fmtDecimal(Math.round(product * 10), 1)}，x = ___`, `${x}`];
        }
        if (pattern === 1) {
          const divisor = randInt(2, 12);
          const x = divisor * randInt(2, 15);
          return [`x ÷ ${divisor} = ${x / divisor}，x = ___`, `${x}`];
        }
        if (pattern === 2) {
          const x = randInt(2, 12);
          const quotient = randInt(2, 15);
          return [`${x * quotient} ÷ x = ${quotient}，x = ___`, `${x}`];
        }
        const coefficient = randInt(2, 9);
        const x = randInt(2, 20);
        return [`x × ${coefficient} = ${x * coefficient}，x = ___`, `${x}`];
      }
      case "equationMixed": {
        const pattern = randInt(0, 3);
        const coefficient = randInt(2, 9);
        const x = randInt(2, 25);
        const a = randInt(2, 30);
        if (pattern === 0) return [`${coefficient}x + ${a} = ${coefficient * x + a}，x = ___`, `${x}`];
        if (pattern === 1) {
          if (coefficient * x <= a) return null;
          return [`${coefficient}x - ${a} = ${coefficient * x - a}，x = ___`, `${x}`];
        }
        if (pattern === 2) return [`${coefficient}(x + ${a}) = ${coefficient * (x + a)}，x = ___`, `${x}`];
        if (x <= a) return null;
        return [`${coefficient}(x - ${a}) = ${coefficient * (x - a)}，x = ___`, `${x}`];
      }
    }
  }
}

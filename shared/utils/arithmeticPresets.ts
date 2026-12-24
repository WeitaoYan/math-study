export interface ArithmeticPreset {
  level: string;
  title: string;
  desc: string;
  /** 适用年级（人教版进度），供按年级筛选 */
  grades: number[];
  /** 填空模式，缺省隐藏结果；逆运算填空为 operand（随机隐藏一个操作数） */
  fillMode?: string;
}

export interface ArithmeticPresetCategory {
  title: string;
  symbol: string;
  description: string;
  presets: ArithmeticPreset[];
}

/** 前后端共用的口算题型目录，原有 37 个 level ID 不变，2026-12 新增 28 个（5-x 口算乘法、6-x 口算除法、7-x 两位数加减/连算/逆运算）。 */
export const ARITHMETIC_PRESET_CATEGORIES: ArithmeticPresetCategory[] = [
  {
    title: "20以内加减法", symbol: "+", description: "从基础计算到进位、借位，循序渐进。",
    presets: [
      { level: "1-1", title: "5以内加法", desc: "基础加法练习", grades: [1] },
      { level: "1-2", title: "10以内加法", desc: "简单加法运算", grades: [1] },
      { level: "1-3", title: "20以内不进位加法", desc: "无进位加法练习", grades: [1] },
      { level: "1-4", title: "20以内进位加法", desc: "包含进位的加法", grades: [1] },
      { level: "1-5", title: "5以内减法", desc: "基础减法练习", grades: [1] },
      { level: "1-6", title: "10以内减法", desc: "简单减法运算", grades: [1] },
      { level: "1-7", title: "20以内不借位减法", desc: "无借位减法练习", grades: [1] },
      { level: "1-8", title: "20以内借位减法", desc: "包含借位的减法", grades: [1] },
    ],
  },
  {
    title: "综合加减法", symbol: "±", description: "将加法与减法组合，练习运算转换。",
    presets: [
      { level: "1-9", title: "5以内加减法", desc: "混合加减法练习", grades: [1] },
      { level: "1-10", title: "10以内加减法", desc: "简单混合运算", grades: [1] },
      { level: "1-11", title: "20以内加减法", desc: "标准混合运算", grades: [1] },
      { level: "1-12", title: "20以内进位/借位加减法", desc: "复杂混合运算", grades: [1] },
    ],
  },
  {
    title: "100以内加减法", symbol: "100", description: "两位数计算，巩固进位和借位。",
    presets: [
      { level: "1-13", title: "100以内加法", desc: "两位数加法练习", grades: [1, 2] },
      { level: "1-14", title: "100以内进位加法", desc: "包含进位的加法", grades: [1, 2] },
      { level: "1-15", title: "100以内减法", desc: "两位数减法练习", grades: [1, 2] },
      { level: "1-16", title: "100以内借位减法", desc: "包含借位的减法", grades: [1, 2] },
      { level: "1-17", title: "100以内加减法", desc: "标准混合运算", grades: [1, 2] },
      { level: "1-18", title: "100以内进位/借位加减法", desc: "复杂混合运算", grades: [1, 2] },
    ],
  },
  {
    title: "乘除法", symbol: "×", description: "从单项训练到乘除混合，熟练运用口诀。",
    presets: [
      { level: "2-1", title: "5以内乘法", desc: "基础乘法练习", grades: [2] },
      { level: "2-2", title: "7以内乘法", desc: "简单乘法运算", grades: [2] },
      { level: "2-3", title: "9以内乘法", desc: "标准乘法练习", grades: [2] },
      { level: "2-4", title: "5以内除法", desc: "基础除法练习", grades: [2] },
      { level: "2-5", title: "7以内除法", desc: "简单除法运算", grades: [2] },
      { level: "2-6", title: "9以内除法", desc: "标准除法练习", grades: [2] },
      { level: "2-7", title: "5以内乘除法", desc: "混合乘除法练习", grades: [2] },
      { level: "2-8", title: "7以内乘除法", desc: "简单混合运算", grades: [2] },
      { level: "2-9", title: "9以内乘除法", desc: "标准混合运算", grades: [2] },
    ],
  },
  {
    title: "有余数除法", symbol: "÷", description: "同时练习求商与余数，理解除法关系。",
    presets: [
      { level: "3-1", title: "10以内有余数除法", desc: "被除数≤10，除数2-5", grades: [2, 3] },
      { level: "3-2", title: "20以内有余数除法", desc: "被除数≤20，除数2-6", grades: [2, 3] },
      { level: "3-3", title: "50以内有余数除法", desc: "被除数≤50，除数2-8", grades: [2, 3] },
      { level: "3-4", title: "100以内有余数除法", desc: "被除数≤100，除数2-9", grades: [2, 3] },
    ],
  },
  {
    title: "整十整百口算", symbol: "10", description: "用整十、整百数练习，更清楚地理解数位。",
    presets: [
      { level: "4-1", title: "整十加法", desc: "1000以内，如 380+540=920", grades: [3] },
      { level: "4-2", title: "整十减法", desc: "1000以内，如 810-370=440", grades: [3] },
      { level: "4-3", title: "整十加减混合", desc: "1000以内整十数混合运算", grades: [3] },
      { level: "4-4", title: "整百加法", desc: "10000以内，如 3500+5900=9400", grades: [2, 3] },
      { level: "4-5", title: "整百减法", desc: "10000以内，如 8400-3800=4600", grades: [2, 3] },
      { level: "4-6", title: "整百加减混合", desc: "10000以内整百数混合运算", grades: [2, 3] },
    ],
  },
  {
    title: "口算乘法", symbol: "×10", description: "三年级起的口算乘法：整十整百、两位数乘一位数与整十数。",
    presets: [
      { level: "5-1", title: "整十数乘一位数", desc: "如 20×3、70×4", grades: [3] },
      { level: "5-2", title: "整百数乘一位数", desc: "如 300×4、600×7", grades: [3] },
      { level: "5-3", title: "两位数乘一位数不进位", desc: "如 12×3、23×2", grades: [3] },
      { level: "5-4", title: "两位数乘一位数（积100以内）", desc: "进位口算，如 18×4、27×3", grades: [4] },
      { level: "5-5", title: "几百几十乘一位数", desc: "如 120×3、240×4", grades: [4] },
      { level: "5-6", title: "整十数乘整十数", desc: "如 30×20、60×40", grades: [3] },
      { level: "5-7", title: "两位数乘整十数", desc: "如 14×20、36×30", grades: [3] },
      { level: "5-8", title: "口算乘法综合", desc: "以上口算乘法混合练习", grades: [3, 4] },
    ],
  },
  {
    title: "口算除法", symbol: "÷10", description: "三年级起的口算除法：整十整百、几百几十除以一位数与整十数。",
    presets: [
      { level: "6-1", title: "整十数除以一位数", desc: "如 60÷3、80÷4", grades: [3] },
      { level: "6-2", title: "整百数除以一位数", desc: "如 600÷3、800÷4", grades: [3] },
      { level: "6-3", title: "几百几十除以一位数", desc: "如 120÷4、240÷3", grades: [3] },
      { level: "6-4", title: "两位数除以一位数", desc: "如 66÷3、84÷4", grades: [3] },
      { level: "6-5", title: "整十数除以整十数", desc: "如 80÷20、90÷30", grades: [4] },
      { level: "6-6", title: "几百几十除以整十数", desc: "如 150÷50、240÷60", grades: [4] },
      { level: "6-7", title: "口算除法综合", desc: "以上口算除法混合练习", grades: [3, 4] },
      { level: "6-8", title: "口算乘除法综合", desc: "口算乘法与口算除法混合练习", grades: [3, 4] },
    ],
  },
  {
    title: "两位数加减、连算与填空", symbol: "□", description: "两位数加减一位数/整十数、连加连减与逆运算填空。",
    presets: [
      { level: "7-1", title: "两位数加一位数不进位", desc: "如 32+5、46+3", grades: [1] },
      { level: "7-2", title: "两位数加一位数进位", desc: "如 36+7、58+9", grades: [1] },
      { level: "7-3", title: "两位数减一位数不借位", desc: "如 58-3、76-4", grades: [1] },
      { level: "7-4", title: "两位数减一位数借位", desc: "如 72-8、53-6", grades: [1] },
      { level: "7-5", title: "两位数加整十数", desc: "如 45+30、27+50", grades: [1] },
      { level: "7-6", title: "两位数减整十数", desc: "如 72-30、85-40", grades: [1] },
      { level: "7-7", title: "10以内连加连减", desc: "如 5+3+2、9-4+3", grades: [1] },
      { level: "7-8", title: "20以内加减混合", desc: "如 13-4+7、8+6-5", grades: [1] },
      { level: "7-9", title: "100以内加减混合", desc: "连加连减口算，如 28+34+23", grades: [2] },
      { level: "7-10", title: "逆运算填空（加减法）", desc: "如 □+27=63、85-□=39", grades: [2], fillMode: "operand" },
      { level: "7-11", title: "逆运算填空（乘除法）", desc: "如 8×□=56、□÷7=6", grades: [2], fillMode: "operand" },
      { level: "7-12", title: "逆运算填空综合", desc: "加减乘除逆运算填空混合", grades: [2], fillMode: "operand" },
    ],
  },
];

export const ARITHMETIC_PRESETS = ARITHMETIC_PRESET_CATEGORIES.flatMap((category) => category.presets);

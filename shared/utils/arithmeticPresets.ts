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

/** 前后端共用的口算题型目录，原有 37 个 level ID 不变，2026-12 新增第一批 28 个（5-x 口算乘法、6-x 口算除法、7-x 两位数加减/连算/逆运算）、第二批 27 个（8-x 小数、9-x 简便计算、10-x 估算、11-x 单位换算）与第三批 18 个（12-x 分数、13-x 百分数、14-x 比与方程）。 */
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
  {
    title: "小数口算", symbol: "0.1", description: "四五年级小数加减乘除与小数点移动。",
    presets: [
      { level: "8-1", title: "一位小数加减法", desc: "如 0.7+0.9、3.5-1.8", grades: [3, 4] },
      { level: "8-2", title: "两位小数加减法", desc: "如 2.36+1.57、5.2-3.48", grades: [4] },
      { level: "8-3", title: "小数点移动", desc: "乘/除以10、100、1000，如 3.14×100", grades: [4] },
      { level: "8-4", title: "小数乘整数", desc: "如 2.5×4、0.36×5", grades: [5] },
      { level: "8-5", title: "小数乘小数", desc: "如 0.7×0.8、1.2×0.5", grades: [5] },
      { level: "8-6", title: "小数除以整数", desc: "如 0.36÷6、7.2÷8", grades: [5] },
      { level: "8-7", title: "一个数除以小数", desc: "如 4.5÷0.9、0.72÷0.8", grades: [5] },
      { level: "8-8", title: "小数四则口算综合", desc: "小数加减乘除混合练习", grades: [5] },
    ],
  },
  {
    title: "简便计算", symbol: "凑整", description: "用运算定律凑整：加法结合、连减、乘法结合与分配、连除。",
    presets: [
      { level: "9-1", title: "加法简便计算", desc: "凑整连加，如 36+58+64", grades: [4, 5] },
      { level: "9-2", title: "连减简便计算", desc: "如 256-58-42、1000-137-863", grades: [4, 5] },
      { level: "9-3", title: "乘法简便计算", desc: "25/125凑整，如 25×32、125×17×8", grades: [4, 5] },
      { level: "9-4", title: "乘法分配律简便计算", desc: "如 99×36、101×45、36×99+36", grades: [4, 5] },
      { level: "9-5", title: "连除简便计算", desc: "如 360÷8÷5、720÷(8×9)", grades: [4, 5] },
      { level: "9-6", title: "小数简便计算", desc: "如 2.5×3.2、1.25×0.8、3.6+5.8+6.4", grades: [5] },
      { level: "9-7", title: "简便计算综合", desc: "以上简便计算混合练习", grades: [4, 5] },
    ],
  },
  {
    title: "估算", symbol: "≈", description: "把数看成整十整百再算，练习估算意识。",
    presets: [
      { level: "10-1", title: "乘法估算", desc: "如 38×21≈、312×4≈", grades: [4, 5] },
      { level: "10-2", title: "除法估算", desc: "如 267÷3≈、478÷8≈", grades: [4, 5] },
      { level: "10-3", title: "加减法估算", desc: "如 196+287≈、503-298≈", grades: [3, 4, 5] },
      { level: "10-4", title: "估算综合", desc: "乘除加减估算混合练习", grades: [4, 5] },
    ],
  },
  {
    title: "单位换算", symbol: "换算", description: "长度、质量、时间、人民币、面积、体积容积与小数单位换算。",
    presets: [
      { level: "11-1", title: "长度单位换算", desc: "千米、米、分米、厘米、毫米", grades: [2, 3] },
      { level: "11-2", title: "质量单位换算", desc: "吨、千克、克", grades: [2, 3] },
      { level: "11-3", title: "时间单位换算", desc: "年、月、日、时、分、秒", grades: [2, 3] },
      { level: "11-4", title: "人民币单位换算", desc: "元、角、分", grades: [1, 2] },
      { level: "11-5", title: "面积单位换算", desc: "平方千米、公顷、平方米、平方分米、平方厘米", grades: [4, 5] },
      { level: "11-6", title: "体积容积单位换算", desc: "立方米、立方分米、升、毫升", grades: [5] },
      { level: "11-7", title: "小数单位换算", desc: "如 2.5平方米=___平方分米、450克=___千克", grades: [4, 5] },
      { level: "11-8", title: "单位换算综合", desc: "以上单位换算混合练习", grades: [3, 4, 5] },
    ],
  },
  {
    title: "分数口算", symbol: "分数", description: "五六年级分数加减乘除，分数上下叠排打印，结果约分到最简。",
    presets: [
      { level: "12-1", title: "同分母分数加减法", desc: "如 3/8+2/8、7/9-4/9", grades: [5] },
      { level: "12-2", title: "异分母分数加减法", desc: "如 1/2+1/3、5/6-1/4", grades: [5] },
      { level: "12-3", title: "分数乘整数", desc: "如 3/8×4、5×2/15", grades: [6] },
      { level: "12-4", title: "分数乘分数", desc: "如 2/3×3/4、5/6×3/10", grades: [6] },
      { level: "12-5", title: "分数乘小数", desc: "如 2.4×3/4、0.8×5/6", grades: [6] },
      { level: "12-6", title: "分数除以整数", desc: "如 4/5÷2、6/7÷3", grades: [6] },
      { level: "12-7", title: "一个数除以分数", desc: "如 4÷2/3、3/4÷3/8", grades: [6] },
      { level: "12-8", title: "分数四则口算综合", desc: "分数加减乘除混合练习", grades: [6] },
      { level: "12-9", title: "分数化简与互化", desc: "约分、假分数化带分数、分数与小数互化", grades: [5, 6] },
    ],
  },
  {
    title: "百分数", symbol: "%", description: "六年级百分数与小数、分数互化，及求一个数的百分之几。",
    presets: [
      { level: "13-1", title: "百分数与小数互化", desc: "如 0.35=___%、68%=___", grades: [6] },
      { level: "13-2", title: "百分数与分数互化", desc: "如 3/4=___%、25%=___", grades: [6] },
      { level: "13-3", title: "求一个数的百分之几", desc: "如 80×25%=___", grades: [6] },
      { level: "13-4", title: "百分数口算综合", desc: "互化与百分之几混合练习", grades: [6] },
    ],
  },
  {
    title: "比与简易方程", symbol: "x", description: "化简比、求比值与解简易方程。",
    presets: [
      { level: "14-1", title: "化简比", desc: "如 12:18=___，答案写最简整数比", grades: [6] },
      { level: "14-2", title: "求比值", desc: "如 12:18=___，答案写分数或整数", grades: [6] },
      { level: "14-3", title: "解简易方程（加减）", desc: "如 x+5=12、20-x=8", grades: [5, 6] },
      { level: "14-4", title: "解简易方程（乘除）", desc: "如 3x=18、x÷4=5、36÷x=9", grades: [5, 6] },
      { level: "14-5", title: "解方程综合", desc: "含 2x+3=11、3(x-2)=12", grades: [5, 6] },
    ],
  },
];

export const ARITHMETIC_PRESETS = ARITHMETIC_PRESET_CATEGORIES.flatMap((category) => category.presets);

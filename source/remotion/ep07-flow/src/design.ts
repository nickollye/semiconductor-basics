/**
 * EP07 设计规范
 *
 * 三条硬约束（用户 2026-12-05 明确）：
 *   ① 排版对齐  —— 3D 物体等间距、同基线、居中
 *   ② 视角      —— 流程类用正面，结构类用等轴测
 *   ③ 配色      —— 用公认色板（Material Design 500/600），不用自造色
 */

/* ============================================================
   ① 配色：Material Design 标准色
   全部取自 Material Palette，是被广泛使用、经过对比度验证的色板。
   规则：
     一个画面最多 2 个"主角色" + 中性色
     饱和色只给需要强调的结构（栅极 / 源漏）
     介质和衬底一律中性（灰阶）
   ============================================================ */

/* ============================================================
   ① 配色：照 HTML 文档《07-工艺流程》的色板（已确认好看）
   原则：低饱和、暖铜对冷灰蓝、靠明度区分而不是靠色相喊
   ============================================================ */

export const C = {
  /* --- 硅与器件层（冷灰蓝）--- */
  siLight: "#9aa5b8",
  siDark:  "#5a6478",
  siDeep:  "#3d4658",
  siEdge:  "#7a8797",

  /* --- 铜（暖，主角色）--- */
  cuLight: "#f0c080",
  cuMid:   "#d8a060",
  cuDark:  "#b8752c",
  cuDeep:  "#8f5a20",

  /* --- 介质（近白偏冷，低饱和）--- */
  ild:     "#c8d4e4",
  ildDark: "#aebdd2",

  /* --- 钨 / 接触 --- */
  w:       "#9aa5b8",
  wDark:   "#7a8797",

  /* --- 钝化（浅绿，只出现在最顶一层）--- */
  pass:    "#9fe1cb",
  passLine:"#0f766e",

  /* --- 掺杂区（低饱和，靠明度差区分 n/p）--- */
  nArea:   "#5f8f8a",   // n 型：青绿（对比够但不艳）
  pArea:   "#a07a72",   // p 型：暖褐红
  nWellC:  "#4f7a92",
  pWellC:  "#9a7370",

  /* --- 栅极（暖灰，不是艳橙）--- */
  gate:    "#c2a074",
  gateDark:"#9c7c52",

  /* --- 栅氧 / 侧墙（淡青，低饱和）--- */
  ox:      "#8fc4cc",
  oxLine:  "#5f9aa5",
  spacer:  "#a8bcc8",

  /* --- 高光/提示色（少量用）--- */
  hi:      "#f0c080",
  warn:    "#d08a4a",
  bad:     "#b5605a",
  ok:      "#7ba888",
  info:    "#7a9fc4",

  /* 兼容旧引用 */
  gray50:  "#f5f7fa", gray100: "#e9eef5", gray200: "#d8e0ea",
  gray300: "#c2ccd8", gray400: "#a5b1c0", gray500: "#8a94a3",
  gray600: "#6f7887", gray700: "#575f6b", gray800: "#3f4650",
  gray900: "#262a31",
  blueGray50:  "#eef2f7", blueGray100: "#dbe3ec", blueGray300: "#a5b1c0",
  blueGray400: "#8f9bab", blueGray500: "#7a8797", blueGray700: "#4a5262",
  blueGray900: "#2b303a",
  orange600: "#d8a060", orange700: "#b8752c",
  deepOrange600: "#b8752c", deepOrange700: "#8f5a20",
  green500: "#7ba888", green600: "#6b9a78", green700: "#557d60",
  teal300: "#8fc4cc", teal600: "#5f9aa5",
  blue300: "#8fb4d4", blue600: "#6b90b8",
  red400: "#c07870", red600: "#a85c55",
  amber400: "#f0c080", amber600: "#d8a060",
  purple600: "#8a7fa0",
  copper: "#d8a060",
};

/* 背景与文字 */
export const UI = {
  bg: "#1A1A1A",          // 深灰（不是纯黑，纯黑会和材质断层）
  bgSoft: "#242424",
  ink: "#FAFAFA",
  ink2: "#B0BEC5",
  ink3: "#78909C",
  ok: "#66BB6A",
  warn: "#FFA726",
  bad: "#EF5350",
};

/* ============================================================
   ② 材质：只用三档金属度
   哑光（0–0.2）：介质、衬底、封装
   半哑（0.3–0.5）：硅片、氧化层
   金属（0.7–0.9）：栅极、金属互连、钨塞
   —— 不要再出现中间那些说不清的数值
   ============================================================ */

export type MatDef = {
  color: string;
  metalness: number;
  roughness: number;
  transparent?: boolean;
  opacity?: number;
  emissive?: string;
  emissiveIntensity?: number;
};

export const M: Record<string, MatDef> = {
  /* 衬底与硅（冷灰蓝） */
  substrate: {color: C.siDeep, metalness: 0.08, roughness: 0.84},
  silicon:   {color: C.siDark, metalness: 0.28, roughness: 0.56,
              emissive: "#1c2230", emissiveIntensity: 0.30},
  siliconTop:{color: C.siLight, metalness: 0.36, roughness: 0.44,
              emissive: "#222a38", emissiveIntensity: 0.26},

  /* 氧化层（淡青玻璃，低饱和） */
  oxide:     {color: C.ox, metalness: 0.02, roughness: 0.30,
              transparent: true, opacity: 0.55,
              emissive: "#2a5a62", emissiveIntensity: 0.22},

  /* 栅极（暖灰，和铜一个色族但更哑） */
  gate:      {color: C.gate, metalness: 0.15, roughness: 0.55,
              emissive: "#3a2a14", emissiveIntensity: 0.22},
  gateDark:  {color: C.gateDark, metalness: 0.14, roughness: 0.58},

  /* 掺杂区（低饱和，靠明度区分） */
  nPlus:     {color: C.nArea, metalness: 0.26, roughness: 0.58,
              emissive: "#1c3540", emissiveIntensity: 0.24},
  pPlus:     {color: C.pArea, metalness: 0.26, roughness: 0.58,
              emissive: "#3a2624", emissiveIntensity: 0.22},
  nWell:     {color: C.nWellC, metalness: 0.16, roughness: 0.72},
  pWell:     {color: C.pWellC, metalness: 0.16, roughness: 0.72},

  /* 金属（暖铜，主角色） */
  copper:    {color: C.cuMid, metalness: 0.62, roughness: 0.34,
              emissive: "#4a2808", emissiveIntensity: 0.30},
  copperHi:  {color: C.cuLight, metalness: 0.58, roughness: 0.30,
              emissive: "#5a3208", emissiveIntensity: 0.34},
  aluminum:  {color: C.w, metalness: 0.70, roughness: 0.28},
  tungsten:  {color: C.w, metalness: 0.66, roughness: 0.32},
  barrier:   {color: "#8a7358", metalness: 0.40, roughness: 0.52},

  /* 介质（近白偏冷，半透） */
  ild:       {color: C.ild, metalness: 0.02, roughness: 0.88,
              transparent: true, opacity: 0.38},
  ildDark:   {color: C.ildDark, metalness: 0.02, roughness: 0.86,
              transparent: true, opacity: 0.48},

  /* 光刻胶（淡琥珀） */
  resist:    {color: "#e8c890", metalness: 0.0, roughness: 0.44,
              transparent: true, opacity: 0.85},

  /* 封装 */
  package:   {color: "#3f4650", metalness: 0.10, roughness: 0.80},
  packageTop:{color: "#575f6b", metalness: 0.14, roughness: 0.68},
  passivation:{color: C.pass, metalness: 0.04, roughness: 0.42,
              transparent: true, opacity: 0.85},

  /* 侧墙（冷灰，低饱和） */
  spacer:     {color: C.spacer, metalness: 0.10, roughness: 0.56,
              emissive: "#1e2a34", emissiveIntensity: 0.20},

  /* 兼容旧引用 */
  teal300:   {color: C.ox, metalness: 0.06, roughness: 0.50,
              emissive: "#123038", emissiveIntensity: 0.24},
  gray300:   {color: C.siLight, metalness: 0.30, roughness: 0.50},
  gray400:   {color: C.siLight, metalness: 0.22, roughness: 0.60},
  gray700:   {color: C.siDeep, metalness: 0.10, roughness: 0.74},
  green700:  {color: "#4a6b55", metalness: 0.14, roughness: 0.68},
};

/* ============================================================
   ③ 视角：四种，按内容类型固定选一种
   ============================================================ */

export type View = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  name: string;
  use: string;
};

export const VIEW: Record<string, View> = {
  /* 正面：流程类（工序步骤、温度轴、时间线）——
     视线水平，不要俯角，让观众像看剖面图 */
  front: {
    pos: [0, 0, 11], look: [0, 0, 0], fov: 30,
    name: "正面", use: "流程性内容：五步、工序序列、时间轴",
  },
  /* 微俯：讲单个结构时用，能看到顶部
     俯角约 12°，不要太陡 */
  slight: {
    pos: [0, 2.1, 10.4], look: [0, 0, 0], fov: 30,
    name: "微俯", use: "单个结构：栅极、侧墙、接触孔",
  },
  /* 等轴测：标准 45°/35° 俯视，看整体关系 */
  iso: {
    pos: [8.0, 6.4, 8.0], look: [0, 0.2, 0], fov: 28,
    name: "等轴测", use: "全景：四阶段、多层堆叠",
  },
  /* 顶视：看平面布局 */
  top: {
    pos: [0, 11, 0.01], look: [0, 0, 0], fov: 32,
    name: "顶视", use: "版图、平面排布",
  },
};

/* ============================================================
   ④ 排布：等间距、同基线
   所有"横向排列"的幕统一用这套常数，不要每幕自己算
   ============================================================ */

export const LAYOUT = {
  /** 一排最多放几个物体 */
  maxPerRow: 4,
  /** 物体之间的中心距 */
  gapX: 2.15,
  /** 基准 y（所有物体的底面贴这条线） */
  baseY: -0.9,
  /** 单物体最大宽 */
  maxW: 2.6,
};

/** 按序号算横向位置：n 个物体居中排开 */
export const rowX = (i: number, n: number) => {
  const total = (n - 1) * LAYOUT.gapX;
  return -total / 2 + i * LAYOUT.gapX;
};

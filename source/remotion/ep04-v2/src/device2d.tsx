import React from "react";

/* ============================================================
   BJT 剖面渲染器（2D，像素坐标，无投影）
   设计原则：
   1. 层次是"上下叠"，就用上下叠的画法 —— 不用等轴测，避免互相遮挡
   2. 所有坐标由 LAYOUT 推导，标注端点也从这里取，不手填
   3. 只在有信息价值时缩放（看基区多薄），不做无意义运镜
   ============================================================ */

export const CX = 960;

export const L = {
  w: 980,          // 集电区宽度
  wSub: 1080,      // 衬底略宽
  wBase: 540,      // 基区（比集电区窄）
  wEmit: 240,      // 发射区（比基区窄）

  yBot: 700,       // 衬底底边
  hSub: 66,
  hCol: 150,
  hBase: 26,       // 极薄
  hEmit: 100,
} as const;

/* 各层上下边界（从下往上算） */
export const Y = {
  subTop: L.yBot - L.hSub,                    // 集电区底
  colTop: L.yBot - L.hSub - L.hCol,           // 基区底
  baseTop: L.yBot - L.hSub - L.hCol - L.hBase, // 发射区底
  emitTop: L.yBot - L.hSub - L.hCol - L.hBase - L.hEmit,
} as const;

/* 各层左右边界 */
export const X = {
  subL: CX - L.wSub / 2, subR: CX + L.wSub / 2,
  colL: CX - L.w / 2, colR: CX + L.w / 2,
  baseL: CX - L.wBase / 2, baseR: CX + L.wBase / 2,
  emitL: CX - L.wEmit / 2, emitR: CX + L.wEmit / 2,
} as const;

export const C = {
  sub: "#4e4e58",
  col: "#1d6a8c",
  base: "#dc4257",
  emit: "#4fc3f7",
  metal: "#ffb340",
  e: "#9fe8ff",
};

/* ---------- 一层矩形 ---------- */
const Layer: React.FC<{
  x0: number; x1: number; y0: number; y1: number;
  color: string; op?: number; hatch?: boolean; label?: string;
}> = ({x0, x1, y0, y1, color, op = 1, hatch}) => (
  <g opacity={op}>
    <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={color} opacity={0.9}/>
    {/* 上下边缘加一条亮线，让层次分明 */}
    <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="#ffffff" strokeWidth={1.2} opacity={0.16}/>
    <line x1={x0} y1={y1} x2={x1} y2={y1} stroke="#000000" strokeWidth={1.2} opacity={0.28}/>
  </g>
);

/* ---------- 电极（小方块） ---------- */
const Metal: React.FC<{
  x: number; y: number; w: number; h: number; op?: number;
}> = ({x, y, w, h, op = 1}) => (
  <g opacity={op}>
    <rect x={x} y={y} width={w} height={h} rx={2} fill={C.metal}/>
    <rect x={x} y={y} width={w} height={3} fill="#ffffff" opacity={0.25}/>
  </g>
);

export const BJT2D: React.FC<{
  op?: {sub?: number; col?: number; base?: number; emit?: number; metal?: number};
  /** 高亮某层（其余压暗） */
  hot?: "col" | "base" | "emit" | "sub";
  /** 基区"掀起"演示厚度：0–1，向上平移 px */
  lift?: number;
  /** 电场箭头强度 */
  field?: number;
  /** 耗尽区显示：0–1 */
  depl?: number;
}> = ({op, hot, lift = 0, field = 0, depl = 0}) => {
  const o = {sub: 1, col: 1, base: 1, emit: 1, metal: 1, ...(op || {})};
  const dim = (k: string) => (hot && hot !== k ? 0.75 : 1);
  const dl = lift * 68;   // 基区上移量

  const yBaseTop = Y.baseTop - dl;
  const yEmitTop = Y.emitTop - dl;

  return (
    <g>
      {/* 衬底 */}
      <Layer x0={X.subL} x1={X.subR} y0={Y.subTop} y1={L.yBot} color={C.sub} op={o.sub * dim("sub")}/>
      {/* 集电区 */}
      <Layer x0={X.colL} x1={X.colR} y0={Y.colTop} y1={Y.subTop} color={C.col} op={o.col * dim("col")}/>

      {/* 集电结耗尽区（基区下方一条） */}
      {depl > 0 && (
        <rect x={X.baseL} y={Y.colTop} width={L.wBase} height={26 * depl}
          fill={C.metal} opacity={0.28}/>
      )}

      {/* 基区（薄片，可掀起） */}
      <Layer x0={X.baseL} x1={X.baseR} y0={yBaseTop} y1={Y.colTop - dl} color={C.base} op={o.base * dim("base")}/>

      {/* 发射区（嵌在基区上方，左右比基区窄） */}
      <Layer x0={X.emitL} x1={X.emitR} y0={yEmitTop} y1={yBaseTop} color={C.emit} op={o.emit * dim("emit")}/>

      {/* 电极：E 在发射区顶；B 两个在基区顶、发射区两侧；C 在衬底底 */}
      <Metal x={CX - 46} y={yEmitTop - 34} w={92} h={34} op={o.metal}/>
      <Metal x={X.baseL + 40} y={yBaseTop - 26} w={78} h={26} op={o.metal}/>
      <Metal x={X.baseR - 118} y={yBaseTop - 26} w={78} h={26} op={o.metal}/>
      <Metal x={CX - 60} y={L.yBot + 6} w={120} h={26} op={o.metal}/>

      {/* 电场：集电结处，垂直向上（指向基区） */}
      {field > 0 && [0, 1, 2, 3, 4].map((i) => {
        const x = CX - 160 + i * 80;
        return (
          <g key={i} opacity={0.55 * field}>
            <line x1={x} y1={Y.colTop + 44} x2={x} y2={Y.colTop + 8}
              stroke={C.metal} strokeWidth={2.2}/>
            <path d={`M${x - 5},${Y.colTop + 14} L${x},${Y.colTop + 5} L${x + 5},${Y.colTop + 14}`}
              fill="none" stroke={C.metal} strokeWidth={2.2}/>
          </g>
        );
      })}
    </g>
  );
};

/* ---------- 电子：沿中轴向下 ---------- */
export const ELECTRON_PATH = (k: number) => {
  /* 0 = 发射区顶部；0.42 = 进基区；0.55 = 出基区；1 = 集电区底部 */
  const top = Y.emitTop + 16 - 0;      // 起点
  const bot = Y.subTop - 40;           // 终点（集电区内）
  return top + (bot - top) * k;
};

export const E2: React.FC<{
  x: number; y: number; r?: number; op?: number; fast?: number;
}> = ({x, y, r = 7, op = 1, fast = 0}) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r * 2.3} fill={C.e} opacity={0.12}/>
    <circle cx={x} cy={y} r={r} fill={C.e} opacity={0.95}/>
    {fast > 0.3 && (
      <line x1={x} y1={y - r} x2={x} y2={y - r - 18 * fast}
        stroke={C.e} strokeWidth={3} opacity={0.45} strokeLinecap="round"/>
    )}
  </g>
);

/* ---------- 标注：短横线 + 文字，就近放置 ---------- */
export const Mark: React.FC<{
  from: [number, number]; to: [number, number];
  text: string; color: string; op?: number; align?: "start" | "end";
}> = ({from, to, text, color, op = 1, align = "start"}) => (
  <g opacity={op}>
    <circle cx={from[0]} cy={from[1]} r={3.5} fill={color}/>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}
      stroke={color} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.85}/>
    <text x={to[0] + (align === "start" ? 8 : -8)} y={to[1] + 7} fill={color}
      fontSize={21} fontFamily={'"JetBrains Mono","Consolas",monospace'}
      textAnchor={align} stroke="#060910" strokeWidth={5} paintOrder="stroke">{text}</text>
  </g>
);

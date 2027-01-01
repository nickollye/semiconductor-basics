import React from "react";

/* ============================================================
   MOSFET 剖面渲染器（2D 像素坐标，无投影）
   布局与 BJT 一集保持一致，方便观众对照
   ============================================================ */

export const CX = 960;

export const L = {
  wSub: 1080,        // 衬底宽
  wAct: 900,         // 有源区宽
  yBot: 700,         // 衬底底边
  hSub: 300,         // 衬底厚（MOS 没有外延，衬底就是 body）
  hSD: 96,           // 源/漏结深
  wSD: 190,          // 源/漏宽度
  hOx: 30,           // 栅氧厚度
  hGate: 62,         // 栅极金属厚度
  wGate: 300,        // 栅长（含两侧覆盖）
  gap: 300,          // 源漏之间的沟道长
} as const;

/* 各层上下边界 */
export const Y = {
  subTop: L.yBot - L.hSub,                 // 400：衬底顶面（硅表面）
  sdTop: L.yBot - L.hSub,                  // 源漏顶面与表面齐平
  sdBot: L.yBot - L.hSub + L.hSD,          // 496：源漏底
  oxTop: L.yBot - L.hSub - L.hOx,          // 378：氧化层顶
  gateTop: L.yBot - L.hSub - L.hOx - L.hGate, // 316：栅极顶
} as const;

/* 横向 */
export const X = {
  subL: CX - L.wSub / 2, subR: CX + L.wSub / 2,
  srcL: CX - L.gap / 2 - L.wSD, srcR: CX - L.gap / 2,
  drnL: CX + L.gap / 2, drnR: CX + L.gap / 2 + L.wSD,
  gateL: CX - L.wGate / 2, gateR: CX + L.wGate / 2,
} as const;

/* 沟道区（源漏之间，硅表面一薄层） */
export const CH = {
  x0: X.srcR, x1: X.drnL,
  yTop: Y.subTop + 4,     // 沟道电子所在的位置（硅表面之下）
  yBot: Y.subTop + 26,
};

export const C = {
  sub: "#4e4e58",       // p 衬底（灰紫）
  nplus: "#1d6a8c",     // n+ 源漏（深蓝）
  ox: "#7fb3c8",        // 二氧化硅（浅青灰）
  gate: "#ffb340",      // 栅极金属
  chan: "#9fe8ff",      // 反型层（亮青）
  e: "#9fe8ff",         // 电子
  h: "#e8455c",         // 空穴
  depl: "#ffd166",      // 耗尽区
};

/* ---------- 通用块 ---------- */
const Blk: React.FC<{
  x: number; y: number; w: number; h: number; fill: string; op?: number; rx?: number;
}> = ({x, y, w, h, fill, op = 1, rx = 0}) => (
  <g opacity={op}>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill}/>
    <line x1={x} y1={y} x2={x + w} y2={y} stroke="#fff" strokeWidth={1.2} opacity={0.14}/>
  </g>
);

export const MOS2D: React.FC<{
  op?: {sub?: number; sd?: number; ox?: number; gate?: number; chan?: number};
  /** 反型层高度系数 0–1（栅压越高越厚） */
  inv?: number;
  /** 耗尽区深度 0–1 */
  depl?: number;
  /** 夹断程度 0–1（漏端沟道变薄到消失） */
  pinch?: number;
  /** 高亮 */
  hot?: "sub" | "sd" | "ox" | "gate" | "chan";
}> = ({op, inv = 0, depl = 0, pinch = 0, hot}) => {
  const o = {sub: 1, sd: 1, ox: 1, gate: 1, chan: 1, ...(op || {})};
  const dim = (k: string) => (hot && hot !== k ? 0.55 : 1);

  /* 沟道在硅表面「之下」。夹断时只有靠近漏端的一小段收窄到零 */
  const chanPath = () => {
    const {x0, x1} = CH;
    const h = 26 * inv;
    const ys = Y.subTop;
    const w = x1 - x0;
    /* 夹断区占漏端 35%，其余保持全高 */
    const xk = x1 - w * 0.35 * pinch;
    const hk = h * (1 - pinch);
    return `M${x0} ${ys} L${xk} ${ys} L${x1} ${ys} L${x1} ${ys + hk} L${xk} ${ys + h} L${x0} ${ys + h} Z`;
  };

  return (
    <g>
      {/* 衬底（p 型） */}
      <Blk x={X.subL} y={Y.subTop} w={L.wSub} h={L.hSub} fill={C.sub} op={o.sub * dim("sub")}/>

      {/* 耗尽区（表面以下一层） */}
      {depl > 0 && (
        <rect x={X.subL + 10} y={Y.subTop} width={L.wSub - 20} height={70 * depl}
          fill={C.depl} opacity={0.14 * dim("sub")}/>
      )}

      {/* 源 / 漏（n+） */}
      <Blk x={X.srcL} y={Y.sdTop} w={L.wSD} h={L.hSD} fill={C.nplus} op={o.sd * dim("sd")}/>
      <Blk x={X.drnL} y={Y.sdTop} w={L.wSD} h={L.hSD} fill={C.nplus} op={o.sd * dim("sd")}/>

      {/* 反型层 / 沟道 */}
      {inv > 0.01 && (
        <path d={chanPath()} fill={C.chan} opacity={0.85 * o.chan * dim("chan")}/>
      )}

      {/* 栅氧 */}
      <Blk x={X.gateL - 30} y={Y.oxTop} w={L.wGate + 60} h={L.hOx} fill={C.ox} op={o.ox * dim("ox")}/>

      {/* 栅极金属 */}
      <Blk x={X.gateL} y={Y.gateTop} w={L.wGate} h={L.hGate} fill={C.gate} op={o.gate * dim("gate")} rx={4}/>
    </g>
  );
};

/* ---------- 电极引线 ---------- */
export const Lead: React.FC<{
  x: number; y: number; to: "up" | "down"; len?: number; color?: string; op?: number; label?: string;
}> = ({x, y, to, len = 90, color = C.gate, op = 1, label}) => {
  const y2 = to === "up" ? y - len : y + len;
  return (
    <g opacity={op}>
      <line x1={x} y1={y} x2={x} y2={y2} stroke={color} strokeWidth={5} strokeLinecap="round"/>
      <circle cx={x} cy={y2} r={4} fill={color}/>
      {label && (
        <text x={x} y={to === "up" ? y2 - 14 : y2 + 32} fill={color} fontSize={24}
          textAnchor="middle" fontWeight={700}
          fontFamily={'"JetBrains Mono","Consolas",monospace'}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">{label}</text>
      )}
    </g>
  );
};

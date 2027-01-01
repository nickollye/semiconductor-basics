import React from "react";

/* ============================================================
   MOSFET 剖面 · 精绘版
   和旧版的区别：
   - 每层都有渐变（不是纯色块）
   - 硅有晶格点阵纹理
   - 金属有斜向高光带
   - 层间有投影，边缘有亮线
   - 反型层和电场带发光
   ============================================================ */

export const CX = 960;

export const L = {
  wSub: 1080, wAct: 900, yBot: 700,
  hSub: 300, hSD: 96, wSD: 190,
  hOx: 30, hGate: 62, wGate: 360, gap: 300,
} as const;

export const Y = {
  subTop: L.yBot - L.hSub,
  sdTop: L.yBot - L.hSub,
  sdBot: L.yBot - L.hSub + L.hSD,
  oxTop: L.yBot - L.hSub - L.hOx,
  gateTop: L.yBot - L.hSub - L.hOx - L.hGate,
} as const;

export const X = {
  subL: CX - L.wSub / 2, subR: CX + L.wSub / 2,
  srcL: CX - L.gap / 2 - L.wSD, srcR: CX - L.gap / 2,
  drnL: CX + L.gap / 2, drnR: CX + L.gap / 2 + L.wSD,
  gateL: CX - L.wGate / 2, gateR: CX + L.wGate / 2,
} as const;

export const CH = {x0: X.srcR, x1: X.drnL, yTop: Y.subTop + 4, yBot: Y.subTop + 26};

export const C = {
  sub: "#4a4a58", subTop: "#606070",
  nplus: "#1d6a8c", nplusTop: "#31a3cd",
  ox: "#7fb3c8", gate: "#ffb340",
  chan: "#9fe8ff", e: "#9fe8ff", h: "#e8455c", depl: "#ffd166",
};

/* ---------- 全局 defs（渐变 / 纹理 / 滤镜） ---------- */
export const ProDefs: React.FC = () => (
  <defs>
    {/* 硅衬底：从表面往下变暗 */}
    <linearGradient id="gSub" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#63637a"/>
      <stop offset="18%" stopColor="#4e4e5e"/>
      <stop offset="100%" stopColor="#33333f"/>
    </linearGradient>

    {/* n+ 区：顶部亮、底部暗 */}
    <linearGradient id="gNp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3fb4dd"/>
      <stop offset="45%" stopColor="#1f7ba3"/>
      <stop offset="100%" stopColor="#12455f"/>
    </linearGradient>

    {/* 栅氧：玻璃感 */}
    <linearGradient id="gOx" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#d8f2fb" stopOpacity="0.82"/>
      <stop offset="50%" stopColor="#8fc6da" stopOpacity="0.62"/>
      <stop offset="100%" stopColor="#5f93a8" stopOpacity="0.7"/>
    </linearGradient>

    {/* 金属栅：斜向高光 */}
    <linearGradient id="gGate" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stopColor="#8a5a12"/>
      <stop offset="22%" stopColor="#ffd782"/>
      <stop offset="46%" stopColor="#ffb340"/>
      <stop offset="72%" stopColor="#d18b26"/>
      <stop offset="100%" stopColor="#8a5a12"/>
    </linearGradient>

    {/* 反型层：中间亮两端略暗 */}
    <linearGradient id="gChan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="#6fd2f0"/>
      <stop offset="50%" stopColor="#c4f4ff"/>
      <stop offset="100%" stopColor="#6fd2f0"/>
    </linearGradient>

    {/* 耗尽区 */}
    <linearGradient id="gDepl" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffd166" stopOpacity="0.30"/>
      <stop offset="100%" stopColor="#ffd166" stopOpacity="0"/>
    </linearGradient>



    {/* ===== 晶圆（开场用） ===== */}
    <radialGradient id="wBase" cx="34%" cy="30%" r="78%">
      <stop offset="0%" stopColor="#7e93aa"/>
      <stop offset="38%" stopColor="#4d6076"/>
      <stop offset="72%" stopColor="#2d3d50"/>
      <stop offset="100%" stopColor="#1a2532"/>
    </radialGradient>
    <radialGradient id="wRainA" cx="28%" cy="72%" r="86%">
      <stop offset="0%" stopColor="#7fe0d0" stopOpacity="0"/>
      <stop offset="42%" stopColor="#5fd0e8" stopOpacity="0.30"/>
      <stop offset="66%" stopColor="#9a8cf0" stopOpacity="0.26"/>
      <stop offset="88%" stopColor="#f0a0c8" stopOpacity="0.16"/>
      <stop offset="100%" stopColor="#f0a0c8" stopOpacity="0"/>
    </radialGradient>
    <radialGradient id="wRainB" cx="72%" cy="24%" r="82%">
      <stop offset="0%" stopColor="#ffe89a" stopOpacity="0"/>
      <stop offset="48%" stopColor="#ffd166" stopOpacity="0.22"/>
      <stop offset="74%" stopColor="#9ad8ff" stopOpacity="0.20"/>
      <stop offset="100%" stopColor="#9ad8ff" stopOpacity="0"/>
    </radialGradient>
    <radialGradient id="wSpec">
      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55"/>
      <stop offset="55%" stopColor="#ffffff" stopOpacity="0.14"/>
      <stop offset="100%" stopColor="#ffffff" stopOpacity="0"/>
    </radialGradient>
    <radialGradient id="wSpec2">
      <stop offset="0%" stopColor="#cfefff" stopOpacity="0.34"/>
      <stop offset="100%" stopColor="#cfefff" stopOpacity="0"/>
    </radialGradient>

    {/* n 型衬底（PMOS 用） */}
    <linearGradient id="gSubN" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#5d7f92"/>
      <stop offset="18%" stopColor="#456275"/>
      <stop offset="100%" stopColor="#2a3b4a"/>
    </linearGradient>

    {/* p+ 源漏（PMOS 用） */}
    <linearGradient id="gPp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ef8a9a"/>
      <stop offset="45%" stopColor="#b84a5c"/>
      <stop offset="100%" stopColor="#6d2430"/>
    </linearGradient>

    {/* 硅晶格点阵 */}
    <pattern id="lat" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="7" cy="7" r="1.5" fill="#ffffff" opacity="0.07"/>
      <circle cx="21" cy="21" r="1.5" fill="#ffffff" opacity="0.07"/>
    </pattern>

    {/* 反型层晶格（更密更亮） */}
    <pattern id="latN" width="14" height="14" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.6" fill="#ffffff" opacity="0.28"/>
      <circle cx="11" cy="11" r="1.6" fill="#ffffff" opacity="0.28"/>
    </pattern>

    {/* 发光 */}
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="7" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    {/* 柔光（弱） */}
    <filter id="glowS" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3.5" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    {/* 投影 */}
    <filter id="drop" x="-20%" y="-30%" width="140%" height="180%">
      <feDropShadow dx="0" dy="7" stdDeviation="9" floodColor="#000" floodOpacity="0.5"/>
    </filter>

    {/* 金属内阴影 */}
    <filter id="metalIn" x="-10%" y="-10%" width="120%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.45"/>
    </filter>
  </defs>
);

/* ---------- 电子：渐变小球 + 光晕 ---------- */
export const EPro: React.FC<{x: number; y: number; r?: number; op?: number; hot?: number}> = ({
  x, y, r = 6, op = 1, hot = 0,
}) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r * 2.6} fill="#8fe0ff" opacity={0.10 + 0.12 * hot} filter="url(#glowS)"/>
    <circle cx={x} cy={y} r={r} fill="#cdf3ff"/>
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.5} fill="#ffffff" opacity="0.85"/>
  </g>
);

/* ---------- 空穴 ---------- */
export const HPro: React.FC<{x: number; y: number; r?: number; op?: number}> = ({
  x, y, r = 5.5, op = 1,
}) => (
  <g opacity={op}>
    <circle cx={x} cy={y} r={r * 2.2} fill="#ff6b7f" opacity={0.12}/>
    <circle cx={x} cy={y} r={r} fill="#e8455c"/>
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.45} fill="#ffb3bd" opacity="0.8"/>
  </g>
);

/* ---------- 器件本体 ---------- */
export const MOSPro: React.FC<{
  inv?: number;
  pinch?: number;
  depl?: number;
  hot?: "sub" | "sd" | "ox" | "gate" | "chan";
  op?: {sub?: number; sd?: number; ox?: number; gate?: number};
}> = ({inv = 0, pinch = 0, depl = 0, hot, op}) => {
  const o = {sub: 1, sd: 1, ox: 1, gate: 1, ...(op || {})};
  const dim = (k: string) => (hot && hot !== k ? 0.6 : 1);

  const h = 26 * inv;
  const xk = CH.x1 - (CH.x1 - CH.x0) * 0.35 * pinch;
  const hk = h * (1 - pinch);
  const chanPath =
    `M${CH.x0} ${Y.subTop} L${xk} ${Y.subTop} L${CH.x1} ${Y.subTop} ` +
    `L${CH.x1} ${Y.subTop + hk} L${xk} ${Y.subTop + h} L${CH.x0} ${Y.subTop + h} Z`;

  return (
    <g filter="url(#drop)">
      {/* 衬底 */}
      <g opacity={o.sub * dim("sub")}>
        <rect x={X.subL} y={Y.subTop} width={L.wSub} height={L.hSub} fill="url(#gSub)" rx={3}/>
        <rect x={X.subL} y={Y.subTop} width={L.wSub} height={L.hSub} fill="url(#lat)"/>
        {/* 表面高光 */}
        <line x1={X.subL} y1={Y.subTop + 0.8} x2={X.subR} y2={Y.subTop + 0.8}
          stroke="#ffffff" strokeWidth={1.6} opacity={0.28}/>
      </g>

      {/* 耗尽区 */}
      {depl > 0 && (
        <g opacity={o.sub}>
          <rect x={X.subL + 8} y={Y.subTop} width={L.wSub - 16} height={80 * depl} fill="url(#gDepl)"/>
        </g>
      )}

      {/* 源 / 漏 */}
      {[X.srcL, X.drnL].map((sx, i) => (
        <g key={i} opacity={o.sd * dim("sd")}>
          <rect x={sx} y={Y.sdTop} width={L.wSD} height={L.hSD} fill="url(#gNp)" rx={2}/>
          <rect x={sx} y={Y.sdTop} width={L.wSD} height={L.hSD} fill="url(#latN)" opacity={0.5}/>
          <line x1={sx} y1={Y.sdTop + 1} x2={sx + L.wSD} y2={Y.sdTop + 1}
            stroke="#8fe0ff" strokeWidth={2} opacity={0.55}/>
          {/* 结的内侧亮边 */}
          <line x1={i === 0 ? sx + L.wSD - 1 : sx + 1} y1={Y.sdTop}
            x2={i === 0 ? sx + L.wSD - 1 : sx + 1} y2={Y.sdBot}
            stroke="#6fd2f0" strokeWidth={1.8} opacity={0.5}/>
        </g>
      ))}

      {/* 反型层 */}
      {inv > 0.01 && (
        <g opacity={o.sub} filter="url(#glowS)">
          <path d={chanPath} fill="url(#gChan)" opacity={0.95}/>
          <path d={chanPath} fill="url(#latN)" opacity={0.6}/>
        </g>
      )}

      {/* 栅氧 */}
      <g opacity={o.ox * dim("ox")}>
        <rect x={X.gateL - 26} y={Y.oxTop} width={L.wGate + 52} height={L.hOx}
          fill="url(#gOx)" rx={2}/>
        <line x1={X.gateL - 26} y1={Y.oxTop + 1.2} x2={X.gateR + 26} y2={Y.oxTop + 1.2}
          stroke="#ffffff" strokeWidth={1.6} opacity={0.6}/>
      </g>

      {/* 栅极金属 */}
      <g opacity={o.gate * dim("gate")} filter="url(#metalIn)">
        <rect x={X.gateL} y={Y.gateTop} width={L.wGate} height={L.hGate} fill="url(#gGate)" rx={5}/>
        <rect x={X.gateL + 6} y={Y.gateTop + 4} width={L.wGate - 12} height={6} rx={3}
          fill="#ffffff" opacity={0.35}/>
      </g>
    </g>
  );
};

/* ---------- 引线（带端点圆 + 标签） ---------- */
export const LeadPro: React.FC<{
  x: number; y: number; to: "up" | "down"; len?: number; color?: string; label?: string; op?: number;
}> = ({x, y, to, len = 88, color = C.gate, label, op = 1}) => {
  const y2 = to === "up" ? y - len : y + len;
  return (
    <g opacity={op}>
      <line x1={x} y1={y} x2={x} y2={y2} stroke="#0b0f16" strokeWidth={9} strokeLinecap="round" opacity={0.5}/>
      <line x1={x} y1={y} x2={x} y2={y2} stroke={color} strokeWidth={5.5} strokeLinecap="round"/>
      <circle cx={x} cy={y2} r={6} fill={color}/>
      <circle cx={x} cy={y2} r={11} fill={color} opacity={0.22}/>
      {label && (
        <text x={x} y={to === "up" ? y2 - 20 : y2 + 38} fill={color} fontSize={25}
          textAnchor="middle" fontWeight={700}
          fontFamily={'"JetBrains Mono","Consolas",monospace'}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">{label}</text>
      )}
    </g>
  );
};

/* ============================================================
   锚点系统：所有标注线端点都从这里取，杜绝手填坐标
   ============================================================ */
export const A = {
  /* 衬底 */
  subLeftTop: [X.subL + 60, Y.subTop + 3] as [number, number],
  subRightTop: [X.subR - 60, Y.subTop + 3] as [number, number],
  subMidDeep: [CX, Y.subTop + 70] as [number, number],
  subDeepLeft: [X.srcR + 110, Y.subTop + 58] as [number, number],
  subBot: [CX, L.yBot - 16] as [number, number],

  /* 源 / 漏 */
  srcTop: [X.srcR - L.wSD / 2, Y.sdTop + 34] as [number, number],
  srcBot: [X.srcR - L.wSD / 2, Y.sdBot - 8] as [number, number],
  srcInner: [X.srcR - 6, Y.sdTop + 40] as [number, number],
  drnTop: [X.drnL + L.wSD / 2, Y.sdTop + 34] as [number, number],
  drnBot: [X.drnL + L.wSD / 2, Y.sdBot - 8] as [number, number],
  drnInner: [X.drnL + 6, Y.sdTop + 40] as [number, number],

  /* 沟道 */
  chanL: [CH.x0 + 20, Y.subTop + 14] as [number, number],
  chanMid: [(CH.x0 + CH.x1) / 2, Y.subTop + 14] as [number, number],
  chanR: [CH.x1 - 40, Y.subTop + 14] as [number, number],
  chanPinch: [CH.x1 - (CH.x1 - CH.x0) * 0.35, Y.subTop + 14] as [number, number],

  /* 栅氧 */
  oxLeft: [X.gateL - 26 + 8, Y.oxTop + L.hOx / 2] as [number, number],
  oxRight: [X.gateR + 26 - 8, Y.oxTop + L.hOx / 2] as [number, number],
  oxMid: [CX, Y.oxTop + L.hOx / 2] as [number, number],

  /* 栅极 */
  gateTop: [CX, Y.gateTop + 16] as [number, number],
  gateLeft: [X.gateL, Y.gateTop + L.hGate / 2] as [number, number],
  gateRight: [X.gateR, Y.gateTop + L.hGate / 2] as [number, number],
} as const;

/* 引线：线走器件坐标系（准确指到结构），文字走屏幕坐标（不被放大、不出界） */
export const Callout: React.FC<{
  at: [number, number];
  /** 文字所在的屏幕坐标（1920×1080） */
  tx: number; ty: number;
  text: string; sub?: string;
  color: string;
  k?: number;
  anchor?: "start" | "end" | "middle";
  /** 必须与 Stage 的 z 一致 */
  z?: number;
}> = ({at, tx, ty, text, sub, color, k = 1, anchor = "start", z = 1.24}) => {
  if (k <= 0) return null;
  const [x, y] = at;
  const grow = Math.min(1, k);

  /* 屏幕坐标 → 器件局部坐标（用于画线的末端） */
  const lx = (tx - 960) / z + 960;
  const ly = (ty - 748) / z + 540;

  return (
    <g opacity={Math.min(1, k * 2.4)}>
      {/* 线 + 端点：跟随器件缩放，保证指得准 */}
      <g transform={`translate(960,748) scale(${z}) translate(-960,-540)`}>
        <line x1={x} y1={y} x2={lx} y2={ly} stroke={color} strokeWidth={2}
          strokeDasharray="6 5" opacity={0.85} strokeDashoffset={(1 - grow) * 200}/>
        <circle cx={x} cy={y} r={5.5} fill="#060910" stroke={color} strokeWidth={2.6}/>
        <circle cx={x} cy={y} r={12} fill={color} opacity={0.22}/>
      </g>

      {/* 文字：屏幕坐标，不缩放 */}
      <text x={tx + (anchor === "end" ? -12 : 12)} y={ty + 2} fill={color} fontSize={26}
        fontWeight={800} textAnchor={anchor}
        stroke="#060910" strokeWidth={6} paintOrder="stroke"
        fontFamily={'"JetBrains Mono","Consolas",monospace'}>{text}</text>
      {sub && (
        <text x={tx + (anchor === "end" ? -12 : 12)} y={ty + 32} fill="#a8b3c6" fontSize={18}
          textAnchor={anchor} stroke="#060910" strokeWidth={4} paintOrder="stroke">{sub}</text>
      )}
    </g>
  );
};

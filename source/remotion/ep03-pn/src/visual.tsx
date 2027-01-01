import React from "react";

/* ===== 统一视觉规范 ===== */
export const PAL = {
  bg: "#070a10",
  ink: "#e9f0f9",
  dim: "#7c8ba1",
  faint: "#39445a",
  p: "#ff5f6d",      // P 区 / 空穴
  n: "#5cc8e8",      // N 区 / 电子
  depl: "#ffd166",   // 耗尽区 / 强调
  ok: "#5ee6a8",     // 结论 / 正向
};

export const F = '"Source Han Sans SC","Microsoft YaHei",sans-serif';
export const MONO = '"JetBrains Mono",Consolas,monospace';

export const p = (f: number, at: number, dur = 14) =>
  Math.max(0, Math.min(1, (f - at) / dur));

/* ===== 发光点 ===== */
export const Dot: React.FC<{
  x: number; y: number; r?: number; c: string; o?: number;
}> = ({x, y, r = 6, c, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2.6} fill={c} opacity={0.14} />
    <circle cx={x} cy={y} r={r * 1.6} fill={c} opacity={0.24} />
    <circle cx={x} cy={y} r={r} fill={c} />
  </g>
);

/* ===== 贯穿全片的 PN 结带 =====
   x, y: 左上角；w, h: 尺寸；dep: 耗尽区宽度；role: 当前场景要强调什么
*/
export const PNStrip: React.FC<{
  x?: number; y?: number; w?: number; h?: number;
  dep?: number;
  op?: number;
  showIons?: number;     // 0–1 显示离子
  showCarriers?: number; // 0–1 显示载流子
  field?: number;        // 0–1 显示内建电场
  charge?: number;       // 0–1 显示电荷层
  f?: number;
  glow?: boolean;
}> = ({
  x = 160, y = 440, w = 1600, h = 200, dep = 60,
  op = 1, showIons = 0, showCarriers = 0, field = 0, charge = 0, f = 0, glow = true,
}) => {
  const midX = x + w / 2;
  const dL = midX - dep / 2;
  const dR = midX + dep / 2;

  return (
    <g opacity={op}>
      {/* 底座：一条极淡的整片 */}
      <rect x={x} y={y} width={w} height={h} fill="rgba(255,255,255,0.02)" stroke={PAL.faint} strokeWidth="1"/>

      {/* P 区 */}
      <rect x={x} y={y} width={dL - x} height={h} fill="rgba(255,95,109,0.07)"/>
      <line x1={x + 20} y1={y} x2={dL - 20} y2={y} stroke={PAL.p} strokeWidth="2" opacity="0.55"/>

      {/* N 区 */}
      <rect x={dR} y={y} width={x + w - dR} height={h} fill="rgba(92,200,232,0.07)"/>
      <line x1={dR + 20} y1={y} x2={x + w - 20} y2={y} stroke={PAL.n} strokeWidth="2" opacity="0.55"/>

      {/* 耗尽区 */}
      <rect x={dL} y={y} width={dep} height={h} fill="rgba(255,209,102,0.10)"/>
      <line x1={dL} y1={y} x2={dL} y2={y + h} stroke={PAL.depl} strokeWidth="1.5" opacity="0.5"/>
      <line x1={dR} y1={y} x2={dR} y2={y + h} stroke={PAL.depl} strokeWidth="1.5" opacity="0.5"/>
      {glow && (
        <rect x={dL} y={y} width={dep} height={h} fill="url(#deplGlow)" opacity="0.5"/>
      )}

      {/* 载流子 */}
      {showCarriers > 0 && (
        <g opacity={showCarriers}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Dot key={`p${i}`} x={x + 80 + i * ((dL - x - 120) / 5)} y={y + 55 + ((i * 37 + f * 0.4) % 90)} r={4} c={PAL.p} o={0.85}/>
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Dot key={`n${i}`} x={dR + 80 + i * ((x + w - dR - 120) / 5)} y={y + 55 + ((i * 41 + f * 0.4) % 90)} r={4} c={PAL.n} o={0.85}/>
          ))}
        </g>
      )}

      {/* 离子 */}
      {showIons > 0 && (
        <g opacity={showIons}>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={dL - 46 + i * 14} y={y + 60 + i * 44} width={9} height={9} fill={PAL.p} opacity="0.9"/>
              <rect x={dR + 30 + i * 14} y={y + 60 + i * 44} width={9} height={9} fill={PAL.n} opacity="0.9"/>
            </g>
          ))}
        </g>
      )}

      {/* 电荷层 */}
      {charge > 0 && (
        <g opacity={charge}>
          <rect x={dL - 80} y={y} width={80} height={h} fill="rgba(255,95,109,0.22)"/>
          <rect x={dR} y={y} width={160} height={h} fill="rgba(92,200,232,0.22)"/>
        </g>
      )}

      {/* 内建电场 */}
      {field > 0 && (
        <g opacity={field}>
          <line x1={dR + 10} y1={y + h + 34} x2={dL - 10} y2={y + h + 34} stroke={PAL.depl} strokeWidth="2.5"/>
          <path d={`M${dL - 10},${y + h + 34} l12,-6 l0,12 z`} fill={PAL.depl}/>
        </g>
      )}

      <defs>
        <radialGradient id="deplGlow" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={PAL.depl} stopOpacity="0.35"/>
          <stop offset="100%" stopColor={PAL.depl} stopOpacity="0"/>
        </radialGradient>
      </defs>
    </g>
  );
};

/* ===== 小标签：统一用等宽小字，宽字距 ===== */
export const Tag: React.FC<{
  x: number; y: number; text: string; c?: string; size?: number; anchor?: "start" | "middle" | "end";
  op?: number;
}> = ({x, y, text, c = PAL.dim, size = 20, anchor = "start", op = 1}) => (
  <text x={x} y={y} fill={c} fontSize={size} fontFamily={MONO} letterSpacing="2" textAnchor={anchor} opacity={op}>
    {text}
  </text>
);

/* ===== 主标题：大字 + 细线分隔 ===== */
export const Head: React.FC<{x: number; y: number; text: string; sub?: string; op?: number}> = ({x, y, text, sub, op = 1}) => (
  <g opacity={op}>
    <line x1={x} y1={y - 46} x2={x + 54} y2={y - 46} stroke={PAL.depl} strokeWidth="3"/>
    <text x={x} y={y} fill={PAL.ink} fontSize="38" fontWeight="700" fontFamily={F} letterSpacing="1">
      {text}
    </text>
    {sub && (
      <text x={x} y={y + 40} fill={PAL.dim} fontSize="22" fontFamily={F}>
        {sub}
      </text>
    )}
  </g>
);

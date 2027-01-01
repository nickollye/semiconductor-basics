import React from "react";

export const PAL = {
  bg: "#060910",
  ink: "#eaf1fa",
  dim: "#b0bfd2",
  faint: "#3d4a60",
  p: "#ff5f6d",      // P 型 / 空穴 / 受主
  n: "#5cc8e8",      // N 型 / 电子 / 施主
  depl: "#ffd166",   // 强调 / 耗尽区
  ok: "#5ee6a8",     // 结论
  bad: "#ff3b30",
};

export const F = '"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif';
export const MONO = '"JetBrains Mono","Consolas",monospace';

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (k: number) => 1 - Math.pow(1 - k, 3);

/** 在 start 帧后 dur 帧内从 0 到 1 */
export const p = (f: number, start: number, dur: number) =>
  clamp01((f - start) / dur);

/** 淡入淡出窗口：in 帧进场，out 帧离场 */
export const win = (f: number, a: number, b: number, fade = 12) => {
  const i = clamp01((f - a) / fade);
  const o = clamp01((b - f) / fade);
  return Math.min(i, o);
};

export const Title: React.FC<{
  op?: number; kicker?: string; main: string; sub?: string; x?: number; y?: number;
}> = ({op = 1, kicker, main, sub, x = 100, y = 96}) => (
  <g opacity={op} fontFamily={F}>
    {kicker && <text x={x} y={y} fill={PAL.depl} fontSize={22} fontFamily={MONO} letterSpacing={4}>{kicker}</text>}
    <text x={x} y={y + (kicker ? 62 : 46)} fill={PAL.ink} fontSize={46} fontWeight={800}>{main}</text>
    {sub && <text x={x} y={y + (kicker ? 106 : 90)} fill={PAL.dim} fontSize={24}>{sub}</text>}
  </g>
);

/** 压在图上的小卡片 */
export const Note: React.FC<{
  x: number; y: number; w?: number; op?: number; children: React.ReactNode;
  color?: string;
}> = ({x, y, w, op = 1, children, color = PAL.faint}) => (
  <g opacity={op}>
    <rect x={x} y={y} width={w || 0} height={0} fill="none"/>
    <foreignObject x={0} y={0} width={0} height={0}/>
    {children}
  </g>
);

export const Tag: React.FC<{
  x: number; y: number; text: string; color?: string; size?: number; op?: number; anchor?: "start" | "middle" | "end";
}> = ({x, y, text, color = PAL.dim, size = 22, op = 1, anchor = "start"}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontFamily={MONO} opacity={op} textAnchor={anchor}>{text}</text>
);

/** 带箭头的线 */
export const Arrow: React.FC<{
  x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; op?: number; dash?: string;
}> = ({x1, y1, x2, y2, color = PAL.depl, w = 3, op = 1, dash}) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const L = 14;
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeDasharray={dash}/>
      <path
        d={`M${x2},${y2} l${-L * Math.cos(a - 0.42)},${-L * Math.sin(a - 0.42)} l${L * 0.7 * Math.cos(a)},${L * 0.7 * Math.sin(a)} l${-L * Math.cos(a + 0.42)},${-L * Math.sin(a + 0.42)} z`}
        fill={color}/>
    </g>
  );
};

/** 电子 / 空穴 */
export const Dot: React.FC<{
  x: number; y: number; kind?: "e" | "h"; r?: number; op?: number;
}> = ({x, y, kind = "e", r = 9, op = 1}) => {
  const c = kind === "e" ? PAL.n : PAL.p;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r * 2.2} fill={c} opacity={0.12}/>
      <circle cx={x} cy={y} r={r} fill={kind === "e" ? c : "none"} stroke={c} strokeWidth={2.2}/>
      {kind === "e" && <text x={x} y={y + 3.4} fill={PAL.bg} fontSize={r * 1.1} textAnchor="middle" fontFamily={MONO} fontWeight="800">−</text>}
      {kind === "h" && <text x={x} y={y + 3.4} fill={c} fontSize={r * 1.1} textAnchor="middle" fontFamily={MONO} fontWeight="800">+</text>}
    </g>
  );
};


/* ============================================================
   下标文字：把 "V_DD" 渲染成 V 带真下标 DD
   SVG 用 baselineShift，不是下划线
   ============================================================ */
export const subText = (str: string, ratio = 0.66): React.ReactNode => {
  const parts = String(str).split("_");
  if (parts.length === 1) return str;
  const nodes: React.ReactNode[] = [parts[0]];
  for (let i = 1; i < parts.length; i++) {
    nodes.push(
      <tspan key={i} baselineShift="sub" fontSize={`${ratio}em`}>{parts[i]}</tspan>
    );
  }
  return <>{nodes}</>;
};

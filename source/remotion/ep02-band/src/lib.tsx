import React from "react";
import {Easing, interpolate} from "remotion";

export const W = 1920;
export const H = 1080;

export const C = {
  bg: "#05090f",
  panel: "rgba(13,26,44,0.72)",
  line: "#20344d",
  blue: "#4ea8ff",
  blueDim: "#1d4b7a",
  green: "#2ee6a8",
  red: "#ff5f6d",
  amber: "#ffb84d",
  text: "#eaf2ff",
  muted: "#8ea3bd",
  dim: "#2a3a52",
};

export const FONT = '"Microsoft YaHei","PingFang SC","Source Han Sans SC",sans-serif';

/** 0→1 的进场进度 */
export const p = (f: number, at: number, dur = 14) =>
  interpolate(f, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/** 在某段时间内 1，前后淡出 */
export const span = (f: number, a: number, b: number, pad = 12) =>
  interpolate(f, [a, a + pad, b - pad, b], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });

/** 呼吸脉冲 */
export const pulse = (f: number, period = 50, lo = 0.45) =>
  interpolate(f % period, [0, period / 2, period], [lo, 1, lo]);

export const Reveal: React.FC<{
  f: number;
  at: number;
  dur?: number;
  y?: number;
  x?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({f, at, dur = 14, y = 24, x = 0, style, children}) => {
  const k = p(f, at, dur);
  return (
    <div
      style={{
        opacity: k,
        transform: `translate(${(1 - k) * x}px, ${(1 - k) * y}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** 卡片 */
export const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  active?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, color = C.line, active = false, style, children}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 18,
      background: active ? "rgba(78,168,255,0.10)" : C.panel,
      border: `2px solid ${active ? color : color + "55"}`,
      boxShadow: active ? `0 0 44px ${color}33` : "none",
      ...style,
    }}
  >
    {children}
  </div>
);

/** 2D 点阵（HTML 绝对定位） */
export const Lattice2D: React.FC<{
  f: number;
  start: number;
  x: number;
  y: number;
  cols: number;
  rows: number;
  gap: number;
  r: number;
  color: string;
  stagger?: number;
  opacity?: number;
  jitter?: number;
  skip?: [number, number];
  highlight?: [number, number];
}> = ({f, start, x, y, cols, rows, gap, r, color, stagger = 0.7, opacity = 1, jitter = 0, skip, highlight}) => {
  const items = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if (skip && skip[0] === i && skip[1] === j) continue;
      const idx = j * cols + i;
      const k = p(f, start + idx * stagger, 10);
      const hi = highlight && highlight[0] === i && highlight[1] === j;
      const jx = jitter ? Math.sin(idx * 12.9898) * jitter * (1 - k) : 0;
      const jy = jitter ? Math.cos(idx * 78.233) * jitter * (1 - k) : 0;
      items.push(
        <div
          key={`${i}-${j}`}
          style={{
            position: "absolute",
            left: x + i * gap + jx,
            top: y + j * gap + jy,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: hi ? C.red : color,
            opacity: k * opacity,
            boxShadow: hi ? `0 0 24px ${C.red}aa` : "none",
          }}
        />,
      );
    }
  }
  return <>{items}</>;
};

/** 立方体线框（等轴投影） */
export const Cube: React.FC<{
  x: number;
  y: number;
  s: number;
  dx?: number;
  dy?: number;
  color?: string;
  opacity?: number;
  fill?: string;
}> = ({x, y, s, dx = 0.32, dy = -0.22, color = C.blueDim, opacity = 1, fill = "none"}) => {
  const ox = s * dx;
  const oy = s * dy;
  return (
    <g opacity={opacity} stroke={color} strokeWidth={2} fill={fill}>
      <path d={`M${x},${y + s} L${x + s},${y + s} L${x + s},${y} L${x},${y} Z`} />
      <path d={`M${x},${y} L${x + ox},${y + oy} L${x + s + ox},${y + oy} L${x + s},${y}`} />
      <path d={`M${x + s},${y} L${x + s + ox},${y + oy} L${x + s + ox},${y + s + oy} L${x + s},${y + s}`} />
      <path d={`M${x},${y + s} L${x + ox},${y + s + oy}`} strokeDasharray="6 5" opacity={0.7} />
      <path d={`M${x + ox},${y + s + oy} L${x + s + ox},${y + s + oy}`} strokeDasharray="6 5" opacity={0.7} />
      <path d={`M${x + ox},${y + oy} L${x + ox},${y + s + oy}`} strokeDasharray="6 5" opacity={0.7} />
    </g>
  );
};

/** 带引线的标注 */
export const Tag: React.FC<{
  x: number;
  y: number;
  to?: [number, number];
  text: string;
  color?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  bg?: boolean;
}> = ({x, y, to, text, color = C.muted, size = 24, anchor = "start"}) => (
  <g>
    {to && <line x1={x} y1={y - 6} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={1.4} opacity={0.6} />}
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={size}
      fontFamily={FONT}
      textAnchor={anchor}
      stroke="rgba(4,8,14,0.92)"
      strokeWidth={7}
      paintOrder="stroke"
    >
      {text}
    </text>
  </g>
);

/** 章节标题（左上） */
export const ChapterTag: React.FC<{text: string; index: string}> = ({text, index}) => (
  <div
    style={{
      position: "absolute",
      left: 96,
      top: 58,
      display: "flex",
      alignItems: "center",
      gap: 18,
      fontFamily: FONT,
    }}
  >
    <div style={{width: 6, height: 40, background: C.green, borderRadius: 3}} />
    <div style={{fontSize: 24, color: C.green, letterSpacing: 3, fontFamily: "Consolas, monospace"}}>{index}</div>
    <div style={{fontSize: 30, color: C.text, letterSpacing: 2}}>{text}</div>
  </div>
);

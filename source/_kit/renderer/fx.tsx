import React from "react";
import {PAL, F, MONO, clamp01, ease} from "./world";

/* ============================================================
   过渡 / 布局 / 粒子
   ============================================================ */

export const T = 0.55;

export const Fx: React.FC<{
  t: number; start: number; end: number; children: React.ReactNode;
}> = ({t, start, end, children}) => {
  const i = clamp01((t - start) / T);
  const o = clamp01((end - t) / T);
  const op = Math.min(1, i * 1.8, o * 1.8);
  if (op <= 0.002) return null;
  const sc = 0.96 + 0.04 * ease(i) - 0.05 * (1 - o);
  return (
    <g opacity={op} transform={`translate(960,540) scale(${sc}) translate(-960,-540)`}>
      {children}
    </g>
  );
};

/* ---------- 布局槽 ---------- */
export type SlotName = "center" | "left" | "right" | "small-left" | "small-right";

export const SLOT: Record<SlotName, {cx: number; k: number; cy?: number}> = {
  center: {cx: 960, k: 1.0},
  left: {cx: 430, k: 0.70},
  right: {cx: 1490, k: 0.70},
  "small-left": {cx: 380, k: 0.42, cy: 300},
  "small-right": {cx: 1540, k: 0.42, cy: 300},
};

export const Slot: React.FC<{
  slot: SlotName; from?: SlotName; blend?: number;
  children: React.ReactNode;
}> = ({slot, from, blend = 1, children}) => {
  const a = SLOT[from ?? slot], b = SLOT[slot];
  const k = a.k + (b.k - a.k) * blend;
  const cx = a.cx + (b.cx - a.cx) * blend;
  const cy = (a.cy ?? 540) + ((b.cy ?? 540) - (a.cy ?? 540)) * blend;
  return (
    <g transform={`translate(${cx},${cy}) scale(${k}) translate(-960,-540)`}>
      {children}
    </g>
  );
};

/* ============================================================
   粒子引擎：按进度积分算时间，速度连续，不跳
   ============================================================ */
const buildLUT = (accel: (k: number) => number, N = 64) => {
  const ts: number[] = [0];
  const dk = 1 / N;
  for (let i = 0; i < N; i++) {
    ts.push(ts[i] + dk / Math.max(0.05, accel(i * dk)));
  }
  return {ts, N, total: ts[N]};
};

const kAt = (lut: {ts: number[]; N: number; total: number}, t: number) => {
  if (t <= 0) return 0;
  if (t >= lut.total) return 1;
  let lo = 1, hi = lut.N;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (lut.ts[mid] < t) lo = mid + 1; else hi = mid;
  }
  const t0 = lut.ts[lo - 1], t1 = lut.ts[lo];
  const f = (t - t0) / Math.max(1e-6, t1 - t0);
  return (lo - 1 + f) / lut.N;
};

export type StreamProps = {
  t: number;
  n: number;
  path: (k: number) => {x: number; y: number};
  dur?: number;
  accel?: (k: number) => number;
  spread?: (k: number) => number;
  stagger?: number;
  r?: number;
  color?: string;
  delay?: number;
};

export const Stream: React.FC<StreamProps> = ({
  t, n, path, dur = 3.0, accel, spread, stagger = 0.16,
  r = 6.5, color = "#9fe8ff", delay = 0,
}) => {
  const lut = React.useMemo(() => buildLUT(accel ?? (() => 1)), [accel]);
  const out: React.ReactNode[] = [];

  for (let i = 0; i < n; i++) {
    const birth = delay + i * stagger;
    const ta = t - birth;
    if (ta < 0 || ta > dur) continue;

    const k = kAt(lut, ta);
    const pt = path(k);
    const dx = spread ? ((i * 0.618) % 2 - 1) * spread(k) : 0;
    const v = accel ? accel(Math.min(1, k)) : 1;
    const fast = clamp01((v - 1) / 2.2);

    out.push(
      <g key={i}>
        <circle cx={pt.x + dx} cy={pt.y} r={r * 2.1} fill={color} opacity={0.09}/>
        <circle cx={pt.x + dx} cy={pt.y} r={r} fill={color} opacity={0.95}/>
        {fast > 0.1 && (
          <line x1={pt.x + dx} y1={pt.y - r - 1} x2={pt.x + dx} y2={pt.y - r - 8 - 28 * fast}
            stroke={color} strokeWidth={3} opacity={0.42 * fast} strokeLinecap="round"/>
        )}
      </g>
    );
  }
  return <g>{out}</g>;
};

/* ---------- 说明面板 ---------- */
export const Panel: React.FC<{
  x: number; y?: number; w?: number; title?: string; op?: number;
  items: {k: string; v: string; c?: string}[];
}> = ({x, y = 300, w = 680, title, op = 1, items}) => (
  <g opacity={op} fontFamily={F}>
    {title && <text x={x} y={y - 40} fill={PAL.ink} fontSize={27} fontWeight="700">{title}</text>}
    {items.map((it, i) => {
      const yy = y + i * 96;
      return (
        <g key={i}>
          <text x={x} y={yy} fill={it.c || PAL.dim} fontSize={20} fontFamily={MONO}>{it.k}</text>
          <text x={x} y={yy + 30} fill={PAL.ink} fontSize={22} opacity={0.9}>{it.v}</text>
        </g>
      );
    })}
  </g>
);

export const Formula: React.FC<{
  x: number; y: number; w: number; h: number; lines: string[]; note?: string; op?: number;
}> = ({x, y, w, h, lines, note, op = 1}) => (
  <g opacity={op}>
    <rect x={x} y={y} width={w} height={h} rx={10}
      fill="rgba(255,255,255,0.045)" stroke="rgba(120,170,230,0.22)" strokeWidth={1}/>
    {lines.map((l, i) => (
      <text key={i} x={x + w / 2} y={y + 54 + i * 50} fill={i === 0 ? PAL.ok : PAL.ink}
        fontSize={i === 0 ? 32 : 26} textAnchor="middle"
        fontFamily={'"JetBrains Mono","Consolas",monospace'}>{l}</text>
    ))}
    {note && <text x={x + w / 2} y={y + h - 20} fill={PAL.dim} fontSize={17} textAnchor="middle">{note}</text>}
  </g>
);


/* ============================================================
   成排电子：横向一排，纵向多排，持续不断往下流
   —— 解决"动完一排就结束""稀稀拉拉几颗"
   ============================================================ */
export const Band: React.FC<{
  t: number;
  /** 横向颗数（默认按 20px 间距铺满 width）*/
  cols?: number;
  /** 纵向同时几排 */
  rows?: number;
  width?: number;
  path: (k: number) => {x: number; y: number};
  dur?: number;
  accel?: (k: number) => number;
  /** 横向宽度随进度变化（进基区扩散 / 进集电区收拢）*/
  taper?: (k: number) => number;
  r?: number;
  color?: string;
  delay?: number;
  /** 只画到某个进度就消失（用于"注入"只到基区）*/
  kmax?: number;
}> = ({
  t, cols = 12, rows = 9, width = 240, path, dur = 3.0, accel,
  taper, r = 5.5, color = "#9fe8ff", delay = 0, kmax = 1,
}) => {
  const lut = React.useMemo(() => buildLUT(accel ?? (() => 1)), [accel]);
  const gap = width / Math.max(1, cols - 1);
  const out: React.ReactNode[] = [];

  for (let rr = 0; rr < rows; rr++) {
    const base = delay + (rr / rows) * dur;
    const ta = t - base;
    if (ta < 0) continue;
    const cyc = ta % (dur * 1.0);
    const k = kAt(lut, cyc);
    if (k > kmax) continue;

    const pt = path(Math.min(1, k));
    const w = taper ? taper(k) : 1;
    const v = accel ? accel(Math.min(1, k)) : 1;
    const fast = clamp01((v - 1) / 2.2);

    /* 走到终点前淡出，避免堆在底部成一团 */
    const fade = k > 0.86 ? Math.max(0, 1 - (k - 0.86) / 0.14) : 1;
    if (fade <= 0.02) continue;

    for (let c = 0; c < cols; c++) {
      const jx = Math.sin((rr * 7 + c * 13) * 0.9) * 2.6;
      const jy = Math.cos((rr * 5 + c * 11) * 0.7) * 2.2;
      const dx = (c - (cols - 1) / 2) * gap * w + jx;
      out.push(
        <circle key={`${rr}-${c}`} cx={pt.x + dx} cy={pt.y + jy} r={r}
          fill={color} opacity={0.88 * fade}/>
      );
      if (fast > 0.25 && c === Math.floor(cols / 2)) {
        out.push(
          <line key={`s${rr}-${c}`} x1={pt.x + dx} y1={pt.y - r} x2={pt.x + dx}
            y2={pt.y - r - 26 * fast} stroke={color} strokeWidth={2.6}
            opacity={0.4 * fast} strokeLinecap="round"/>
        );
      }
    }
  }
  return <g>{out}</g>;
};

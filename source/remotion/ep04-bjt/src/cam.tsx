import React from "react";
import {makeProj, Proj} from "./iso";

/* ============================================================
   相机：按关键帧插值，驱动等轴测投影
   ============================================================ */
export type CamKey = {
  at: number;          // 秒
  s: number;           // 缩放
  rot?: number;        // 绕 z 旋转（弧度）
  el?: number;         // 仰角（度）
  ox?: number; oy?: number;
  flat?: number;       // 0 正视 / 1 立体
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

export const camAt = (keys: CamKey[], t: number): CamKey => {
  if (t <= keys[0].at) return keys[0];
  if (t >= keys[keys.length - 1].at) return keys[keys.length - 1];
  let i = 0;
  while (i < keys.length - 1 && t > keys[i + 1].at) i++;
  const a = keys[i], b = keys[i + 1];
  const k = ease((t - a.at) / Math.max(0.001, b.at - a.at));
  return {
    at: t,
    s: lerp(a.s, b.s, k),
    rot: lerp(a.rot ?? 0, b.rot ?? 0, k),
    el: lerp(a.el ?? 30, b.el ?? 30, k),
    ox: lerp(a.ox ?? 960, b.ox ?? 960, k),
    oy: lerp(a.oy ?? 640, b.oy ?? 640, k),
    flat: lerp(a.flat ?? 1, b.flat ?? 1, k),
  };
};

export const toProj = (c: CamKey): Proj =>
  makeProj({rot: c.rot, el: c.el, s: c.s, ox: c.ox, oy: c.oy, flat: c.flat});

export const Cam: React.FC<{
  keys: CamKey[];
  t: number;
  children: (proj: Proj) => React.ReactNode;
}> = ({keys, t, children}) => {
  const c = camAt(keys, t);
  return <g>{children(toProj(c))}</g>;
};

import React from "react";

/* ============================================================
   等轴测投影（可参数化：旋转 / 俯角 / 缩放 / 平移）
   世界坐标：x 向右、y 向里、z 向上
   ============================================================ */
export type Proj = (x: number, y: number, z: number) => [number, number];

export const makeProj = (o: {
  rot?: number;   // 绕 z 轴旋转（弧度）
  el?: number;    // 仰角（度），30 = 标准等轴测，越大越俯视
  s?: number;     // 缩放
  ox?: number;    // 屏幕平移
  oy?: number;
  flat?: number;  // 0 = 正视图（只看 x-z 截面），1 = 完整等轴测
}): Proj => {
  const rot = o.rot ?? 0;
  const el = ((o.el ?? 30) * Math.PI) / 180;
  const s = o.s ?? 1;
  const ox = o.ox ?? 0;
  const oy = o.oy ?? 0;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const ca = Math.cos(Math.PI / 6), sa = Math.sin(el);
  const flat = o.flat ?? 1;

  return (x, y, z) => {
    const X = x * cr - y * sr;
    const Y = x * sr + y * cr;
    /* 正视：x 直接水平铺开，深度 y 不产生位移；等轴测：标准投影 */
    const isoX = (X - Y) * ca;
    const isoY = (X + Y) * sa - z;
    const frontX = X - 0.5 * 0;      // 正视只取 x
    const frontY = -z;
    return [
      ox + (frontX * (1 - flat) + isoX * flat) * s,
      oy + (frontY * (1 - flat) + isoY * flat) * s,
    ];
  };
};

/* 面明暗：顶 1、左前 0.74、右前 0.54 —— 光源固定左上前方 */
export const SHADE = {top: 1, left: 0.74, right: 0.54};

/** 等轴测盒子 */
export const Box: React.FC<{
  proj: Proj;
  x: number; y: number; z: number; w: number; d: number; h: number;
  color: string;
  top?: number; left?: number; right?: number;   // 覆盖明暗
  op?: number;
  edge?: string;
}> = ({proj, x, y, z, w, d, h, color, top, left, right, op = 1, edge}) => {
  const P = (a: number, b: number, c: number) => proj(a, b, c).join(",");

  const topP = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)].join(" ");
  const leftP = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)].join(" ");
  const rightP = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)].join(" ");

  return (
    <g opacity={op}>
      <polygon points={leftP} fill={color} opacity={left ?? SHADE.left}
        stroke={edge || "none"} strokeWidth={edge ? 1.2 : 0}/>
      <polygon points={rightP} fill={color} opacity={right ?? SHADE.right}
        stroke={edge || "none"} strokeWidth={edge ? 1.2 : 0}/>
      <polygon points={topP} fill={color} opacity={top ?? SHADE.top}
        stroke={edge || "none"} strokeWidth={edge ? 1.2 : 0}/>
    </g>
  );
};

/** 贴在某面上的色块（用于把区域"画"在顶面上，不叠高度） */
export const Patch: React.FC<{
  proj: Proj;
  x: number; y: number; z: number; w: number; d: number;
  color: string; op?: number; stroke?: string;
}> = ({proj, x, y, z, w, d, color, op = 1, stroke}) => {
  const P = (a: number, b: number, c: number) => proj(a, b, c).join(",");
  return (
    <polygon
      points={[P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)].join(" ")}
      fill={color} opacity={op} stroke={stroke || "none"} strokeWidth={stroke ? 1.4 : 0}/>
  );
};

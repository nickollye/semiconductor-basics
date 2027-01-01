import React from "react";

/* ============================================================
   动效原语 —— 所有讲通用的时间曲线和入场函数
   用法：从本文件 import，不要在各讲里重新定义
   ============================================================ */

export const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** 减速：开头快、结尾缓，适合元素进场 */
export const eo = (k: number) => 1 - Math.pow(1 - k, 3);

/** 加速-减速：两头慢，适合粒子迁移 */
export const eio = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

/** 回弹入场：0 → 1.08 → 1，比单纯 easeOut 更有质感 */
export const pop = (k: number) => {
  if (k <= 0) return 0;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};

/**
 * 段内进度：从第 s 帧开始，用 d 帧走完
 * 注意 s 要用 beats[]*30 换算，beats 是「相对本幕」的帧号
 */
export const seg = (f: number, s: number, d = 20) => clamp((f - s) / d);

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ============================================================
   器件舞台：统一缩放，禁止幕内推近
   原因：Callout 要靠 z 反算屏幕坐标，z 一变引线就会缓慢漂移
   ============================================================ */
export const Z = 1.24;

export const Stage: React.FC<{
  z?: number;
  children: React.ReactNode;
}> = ({z = Z, children}) => (
  <g transform={`translate(960,748) scale(${z}) translate(-960,-540)`}>{children}</g>
);

/* ============================================================
   顶部数值表：电压/电流这类会滚动的量
   ============================================================ */
export const Meter: React.FC<{
  label: string;
  value: number;
  max: number;
  unit?: string;
  k: number;
  color?: string;
  x?: number;
}> = ({label, value, max, unit = "V", k, color = "#ffd166", x = 1720}) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)}
      fontFamily={'"JetBrains Mono","Consolas",monospace'}>
      <text x={x - 300} y={104} fill="#8b95a8" fontSize={20}>{label}</text>
      <text x={x - 216} y={112} fill={color} fontSize={56} fontWeight={800}>
        {value.toFixed(2)}<tspan fontSize={24} dx={6}>{unit}</tspan>
      </text>
      <rect x={x - 300} y={132} width={300} height={9} rx={4.5} fill="rgba(255,255,255,0.12)"/>
      <rect x={x - 300} y={132} width={300 * Math.min(1, value / max)} height={9} rx={4.5}
        fill={color} filter="url(#glowS)"/>
    </g>
  );
};

/* ============================================================
   常驻扫描光带：兜底动效
   只要画面里还有这条带子在走，就永远不会被判成「完全静止」
   ============================================================ */
export const ScanBand: React.FC<{frame: number}> = ({frame}) => (
  <>
    <defs>
      <linearGradient id="scanG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#7fdcff" stopOpacity="0"/>
        <stop offset="50%" stopColor="#7fdcff" stopOpacity="0.10"/>
        <stop offset="100%" stopColor="#7fdcff" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <rect x={((frame * 7) % 2200) - 160} y={170} width={160} height={790} fill="url(#scanG)"/>
  </>
);

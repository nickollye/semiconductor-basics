import React from "react";
import {useCurrentFrame} from "remotion";
import {clamp, eo, eio, seg} from "./motion";

/* ============================================================
   3D 动效原语
   约束（用户明确）：不要横向扫描光带。
   所以所有"动"都来自元素自身：生长、落体、脉冲、旋转、推近。
   ============================================================ */

/** 临时导出：把 3D 元素包一层，按 k 值控制 scale.y（从 0 长出来） */
export const Grow: React.FC<{
  k: number;
  children: React.ReactNode;
  y?: number;
  axis?: "y" | "xz" | "all";
}> = ({k, children, y = 0, axis = "y"}) => {
  const kk = clamp(k);
  if (kk <= 0.001) return null;
  const sc: [number, number, number] =
    axis === "y" ? [1, kk, 1] :
    axis === "xz" ? [kk, 1, kk] :
    [kk, kk, kk];
  return <group position={[0, y, 0]} scale={sc}>{children}</group>;
};

/** 一段时间内的"脉冲"：0→1→0 的正弦，用于发光、呼吸 */
export const pulse = (f: number, period = 40, phase = 0) =>
  0.5 + 0.5 * Math.sin(((f + phase) / period) * Math.PI * 2);

/** 一次性闪光：在 trigger 帧附近亮一下 */
export const flash = (f: number, trigger: number, dur = 14) =>
  f >= trigger && f <= trigger + dur
    ? Math.sin(((f - trigger) / dur) * Math.PI)
    : 0;

/** 衰减：从 1 快速降到 0（用于临时提示） */
export const decay = (f: number, start: number, dur = 30) =>
  f < start ? 0 : Math.max(0, 1 - (f - start) / dur);

/* ============================================================
   离子流：从上方垂直落下的一排小点
   用于掺杂注入、刻蚀轰击
   ============================================================ */
export const IonRain: React.FC<{
  f: number;
  from: number;    // 起始高度
  to: number;      // 落点高度
  count?: number;
  spanX?: number;
  spanZ?: number;
  color?: string;
  speed?: number;  // 帧/单位高
  on?: number;     // 总强度 0–1
}> = ({f, from, to, count = 26, spanX = 3, spanZ = 2, color = "#4DB6AC",
  speed = 0.06, on = 1}) => {
  if (on <= 0.01) return null;
  const h = from - to;
  return (
    <group>
      {Array.from({length: count}).map((_, i) => {
        // 伪随机分布（固定种子，保证每一帧一致）
        const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 - 0.5;
        const rz = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 - 0.5;
        const phase = ((Math.sin(i * 39.425) * 1) % 1 + 1) % 1;
        const t = ((f * speed + phase) % 1);
        const y = from - t * h;
        const op = on * Math.sin(t * Math.PI) * 0.9;
        return (
          <mesh key={i} position={[rx * spanX, y, rz * spanZ]}>
            <sphereGeometry args={[0.028, 8, 8]}/>
            <meshStandardMaterial color={color} emissive={color}
              emissiveIntensity={2.2} transparent opacity={op}/>
          </mesh>
        );
      })}
    </group>
  );
};

/* ============================================================
   粒子流：沿 x 轴（或任意方向）持续流动的小点
   用于电子、载流子、电流
   ============================================================ */
export const Flow: React.FC<{
  f: number;
  count?: number;
  fromX: number;
  toX: number;
  y: number;
  z?: number;
  color?: string;
  speed?: number;
  size?: number;
  on?: number;
  spreadY?: number;
}> = ({f, count = 14, fromX, toX, y, z = 0, color = "#FFCA28",
  speed = 0.018, size = 0.032, on = 1, spreadY = 0}) => {
  if (on <= 0.01) return null;
  const len = toX - fromX;
  return (
    <group>
      {Array.from({length: count}).map((_, i) => {
        const phase = i / count;
        const t = ((f * speed + phase) % 1);
        const x = fromX + t * len;
        const dy = spreadY
          ? (Math.sin(i * 3.7 + f * 0.04) * spreadY)
          : 0;
        const op = on * Math.sin(t * Math.PI) * 0.95;
        return (
          <mesh key={i} position={[x, y + dy, z]}>
            <sphereGeometry args={[size, 8, 8]}/>
            <meshStandardMaterial color={color} emissive={color}
              emissiveIntensity={2.4} transparent opacity={op}/>
          </mesh>
        );
      })}
    </group>
  );
};

/* ============================================================
   呼吸发光：让一个结构的 emissiveIntensity 随时间起伏
   ============================================================ */
export const breathe = (f: number, base: number, amp = 0.6, period = 46) =>
  base + amp * pulse(f, period);

/* ============================================================
   进场顺序器
   一句话一句话地让元素出现：给第 i 个元素算 k 值
   ============================================================ */
export const stagger = (f: number, start: number, i: number, each = 12, dur = 20) =>
  seg(f, start + i * each, dur);

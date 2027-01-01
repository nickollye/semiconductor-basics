import React from "react";
import {RBox} from "./three-scene";
import {M, C} from "./design";
import {clamp} from "./motion";
import {GEO} from "./device";

/* ============================================================
   后道塔式互连 —— 照 HTML《07-工艺流程》图 7 / 图 9 的结构
   不是"整块平台逐层变宽"，而是：
     钨塞（细柱） → M1（短横条） → 通孔 → M2（长横条） → …
   越往上横条越长，因为要接住下面更多的节点。
   ============================================================ */

export type LayerSpec = {
  /** 这一层的横条（x 中心 + 宽度） */
  bars: [number, number][];
  /** 这一层的高度 y */
  y: number;
  /** 厚度 */
  h: number;
  /** 从下一层引上来的通孔 x 位置 */
  vias?: number[];
  /** 这一层是不是顶层电源层 / 钝化 */
  kind?: "metal" | "power" | "pass";
};

/** 六层堆叠（对齐 HTML 图 7 的比例） */
export const STACK: LayerSpec[] = [
  // M1：六段短横条，压在钨塞上
  {bars: [[-2.6, 0.55], [-1.6, 0.55], [-0.55, 0.55], [0.55, 0.55], [1.6, 0.55], [2.6, 0.55]],
   y: 0.98, h: 0.10},
  // M2：三段长横条
  {bars: [[-1.85, 1.9], [-0.15, 2.3], [2.0, 1.6]],
   y: 1.26, h: 0.12, vias: [-2.6, -0.55, 1.6]},
  // M3：两段
  {bars: [[-1.3, 3.4], [1.9, 2.0]],
   y: 1.54, h: 0.14, vias: [-1.85, 0.2]},
  // M4：一条
  {bars: [[0.1, 5.2]],
   y: 1.82, h: 0.16, vias: [-1.3, 1.9]},
  // 顶层电源
  {bars: [[0, 6.0]],
   y: 2.16, h: 0.30, vias: [-1.5, 1.5], kind: "power"},
];

/** 钝化层 */
export const PASS_Y = 2.52;

export const InterconnectStack: React.FC<{
  f: number;
  /** 每层的生长进度（0–1），按顺序 */
  k: number[];
  /** 高亮某一层 */
  hi?: number;
  /** 整体位移 */
  pos?: [number, number, number];
  /** 每个"器件区"的中心 x（决定钨塞位置） */
  cellXs: number[];
  /** 层间是否画介质 */
  showILD?: boolean;
}> = ({f, k, hi = -1, pos = [0, 0, 0], cellXs, showILD = true}) => {
  const D = GEO.DEPTH * 0.80;

  return (
    <group position={pos}>
      {/* 介质块（整体一块，半透，包住所有层） */}
      {showILD && (
        <RBox w={6.62} h={2.1} d={D + 0.12} y={1.10} mat="ild" r={0.01} op={0.10}/>
      )}

      {/* 钨塞：从器件层引上来 */}
      {cellXs.map((cx, i) => {
        const kk = clamp(k[0] * 1.4);
        if (kk <= 0.01) return null;
        return (
          <RBox key={`w${i}`} w={0.09} h={0.34 * kk} d={0.09}
            x={cx} y={0.80 + 0.17 * kk} mat="tungsten" r={0.01} op={kk}/>
        );
      })}

      {/* 五层金属：逐层长出 */}
      {STACK.map((ly, li) => {
        const kk = clamp(k[li + 1] ?? 0);
        if (kk <= 0.01) return null;
        const isHi = hi === li;
        const mat = ly.kind === "power" ? "copperHi" : "copper";

        return (
          <group key={`m${li}`}>
            {/* 通孔：从下一层引上来 */}
            {ly.vias?.map((vx, vi) => {
              const yBelow = li === 0 ? 0.80 : STACK[li - 1].y;
              const yTop = ly.y - ly.h / 2;
              const gap = Math.max(0.02, yTop - yBelow);
              return (
                <RBox key={`v${vi}`} w={0.14} h={gap * kk} d={0.14}
                  x={vx * kk} y={yBelow + (gap * kk) / 2}
                  mat="copperHi" r={0.006} op={kk}
                  emissive={C.cuMid} emissiveIntensity={isHi ? 1.2 : 0.35}/>
              );
            })}
            {/* 这一层的横条 */}
            {ly.bars.map(([bx, bw], bi) => (
              <RBox key={`b${bi}`} w={bw * kk} h={ly.h * kk} d={D}
                x={bx * kk} y={ly.y}
                mat={mat} r={0.006} op={kk}
                emissive={ly.kind === "power" ? C.cuLight : C.cuMid}
                emissiveIntensity={isHi ? 1.4 : (ly.kind === "power" ? 0.5 : 0.32)}/>
            ))}
          </group>
        );
      })}

      {/* 钝化（最顶一层，浅绿） */}
      {clamp(k[6] ?? 0) > 0.01 && (
        <RBox w={6.4} h={0.10} d={D + 0.14} y={PASS_Y}
          mat="passivation" r={0.02} op={clamp(k[6])}/>
      )}
    </group>
  );
};

/* ============================================================
   单层大马士革的沟槽（给 12 幕"刻沟填铜"用）
   ============================================================ */
export const DamasceneTrench: React.FC<{
  /** 刻沟进度 */
  kTrench: number;
  /** 阻挡层 */
  kBarrier: number;
  /** 电镀进度 */
  kPlate: number;
  /** CMP 进度 */
  kCmp: number;
  y: number;
  w: number;
  h: number;
  x?: number;
}> = ({kTrench, kBarrier, kPlate, kCmp, y, w, h, x = 0}) => {
  const D = GEO.DEPTH * 0.82;
  const fill = clamp(kPlate);
  const flat = clamp(kCmp);

  return (
    <group position={[x, 0, 0]}>
      {/* 两侧介质（沟槽被"挖"出来的视觉效果：中间空） */}
      <RBox w={(6.6 - w) / 2} h={h} d={D + 0.06} x={-(w / 2 + (6.6 - w) / 4)}
        y={y + h / 2} mat="ild" r={0.01} op={0.40 * kTrench}/>
      <RBox w={(6.6 - w) / 2} h={h} d={D + 0.06} x={w / 2 + (6.6 - w) / 4}
        y={y + h / 2} mat="ild" r={0.01} op={0.40 * kTrench}/>

      {/* 沟壁的阻挡层 */}
      {kBarrier > 0.01 && (
        <>
          <RBox w={0.05} h={h * 0.94} d={D} x={-w / 2 + 0.03}
            y={y + h / 2} mat="barrier" r={0.005} op={kBarrier}/>
          <RBox w={0.05} h={h * 0.94} d={D} x={w / 2 - 0.03}
            y={y + h / 2} mat="barrier" r={0.005} op={kBarrier}/>
          <RBox w={w - 0.06} h={0.05} d={D} y={y + 0.03}
            mat="barrier" r={0.005} op={kBarrier}/>
        </>
      )}

      {/* 电镀铜：从沟底往上长 */}
      {fill > 0.01 && (
        <RBox w={w - 0.12} h={h * 0.94 * fill} d={D - 0.06}
          y={y + 0.04 + (h * 0.94 * fill) / 2}
          mat="copper" r={0.008}/>
      )}

      {/* 溢出层（CMP 磨掉） */}
      {fill > 0.94 && flat < 0.98 && (
        <RBox w={6.5} h={0.12 * (1 - flat)} d={D + 0.02}
          y={y + h + 0.06 * (1 - flat)}
          mat="copperHi" r={0.006}/>
      )}
    </group>
  );
};

/* ============================================================
   CMP 磨盘 —— 全片唯一实现（11/12/13 幕共用）
   语言：三条辐条 + 中心轴，转速统一，磨完带屑飞出画面
   ============================================================ */
export const CmpPad: React.FC<{
  f: number;
  /** 半径 */
  r?: number;
  /** 盘心 y */
  y: number;
  /** 磨平进度 0–1（1 时抬起飞出） */
  kDone?: number;
  /** 飞出方向（+1 右上 / -1 左上） */
  dir?: number;
  /** 整体透明度 */
  op?: number;
}> = ({f, r = 1.55, y, kDone = 0, dir = 1, op = 1}) => {
  const out = Math.max(0, Math.min(1, kDone));
  const fly = out > 0.78 ? (out - 0.78) / 0.22 : 0;
  const spin = f * 9;   // 统一转速 9°/帧

  return (
    <group position={[dir * 2.4 * fly, y + 1.5 * fly, 0]}
      rotation={[0, (spin * Math.PI) / 180, 0]}>
      {/* 盘体 */}
      <mesh castShadow>
        <cylinderGeometry args={[r, r, 0.14, 48]}/>
        <meshStandardMaterial color={C.siLight} metalness={0.28} roughness={0.56}
          transparent opacity={op}/>
      </mesh>
      {/* 三条辐条：放在顶面（相机俯视能看到旋转） */}
      {[0, 120, 240].map((a, i) => (
        <mesh key={i} rotation={[0, (a * Math.PI) / 180, 0]} position={[0, 0.078, 0]}>
          <boxGeometry args={[r * 1.72, 0.024, r * 0.26]}/>
          <meshBasicMaterial color={C.ox} toneMapped={false} transparent opacity={op}/>
        </mesh>
      ))}
      {/* 中心轴 */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[r * 0.14, r * 0.14, 0.24, 14]}/>
        <meshStandardMaterial color={C.siDeep} metalness={0.55} roughness={0.42}
          transparent opacity={op}/>
      </mesh>
      {/* 盘底粘的磨屑（磨完跟着离开，观众不会误以为是器件的一部分） */}
      {out > 0.3 && (
        <mesh position={[0, -0.08, 0]}>
          <cylinderGeometry args={[r * 0.96, r * 0.96, 0.05, 40]}/>
          <meshBasicMaterial color={C.cuMid} toneMapped={false}
            transparent opacity={0.9 * Math.min(1, (out - 0.3) / 0.4)}/>
        </mesh>
      )}
    </group>
  );
};

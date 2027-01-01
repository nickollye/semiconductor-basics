import React from "react";
import {RBox, Cyl} from "./three-scene";
import {M, C} from "./design";
import {clamp} from "./motion";

/* ============================================================
   主器件模型 —— 全片唯一的一套结构
   每幕只改变"它现在走到哪一步"，形状/尺寸/位置完全一致。
   这样观众才能看出"这是同一个器件在一步步变化"。

   坐标约定（单位：1 = 100nm 量级，视觉化）
     硅衬底：y ∈ [-0.9, 0]
     栅氧：  y ∈ [0, 0.05]
     栅极：  y ∈ [0.05, 0.65]
     侧墙：  y ∈ [0.05, 0.62]，贴在栅极两侧
     源漏：  y ∈ [0, 0.20]，在侧墙外侧
     ILD：   y ∈ [0, 0.75]（填满整个区域）
     金属：  y ∈ [0.75, ...]
   ============================================================ */

export type DeviceStage =
  | "sub"      // 硅衬底
  | "well"     // 阱
  | "sti"      // 浅槽隔离
  | "gateox"   // 栅氧
  | "gate"     // 栅极
  | "spacer"   // 侧墙
  | "sd"       // 源漏
  | "ild"      // 层间介质
  | "m1";      // 第一层金属

export type StageMap = Partial<Record<DeviceStage, number>>;

export const GEO = {
  SUB_W: 7.00,     // 衬底宽
  GATE_W: 1.05,    // 栅极宽
  GATE_H: 0.60,    // 栅极高
  SPACER_W: 0.12,  // 侧墙宽
  DEPTH: 1.90,     // 器件厚（z）
  SUB_H: 0.90,     // 衬底高
};

/** 单个器件区宽度（gates 个管子平分衬底） */
export const segOf = (gates: number) => (GEO.SUB_W / Math.max(gates, 1)) * 0.92;
/** 栅极中心 x 坐标表 */
export const gateXsOf = (gates: number) => {
  const gsp = GEO.SUB_W / Math.max(gates, 1);
  return gates <= 1 ? [0] : Array.from({length: gates}).map((_, i) => (i - (gates - 1) / 2) * gsp);
};
/** 源漏中心到栅极中心的距离 */
export const sdOffset = (gates: number) => {
  const gsp = GEO.SUB_W / Math.max(gates, 1);
  const seg = gsp * 0.92;
  const gW = gates <= 1 ? GEO.GATE_W : Math.min(GEO.GATE_W, gsp * 0.46);
  const sdW = Math.max(0.14, seg / 2 - gW / 2 - GEO.SPACER_W - 0.04);
  return gW / 2 + GEO.SPACER_W + sdW / 2;
};

const GATE_W = GEO.GATE_W;      // 栅极宽
const GATE_H = GEO.GATE_H;      // 栅极高
const SPACER_W = GEO.SPACER_W;    // 侧墙宽
const SUB_W = GEO.SUB_W;       // 衬底宽
const SUB_H = GEO.SUB_H;
const DEPTH = GEO.DEPTH;       // 器件厚度（z 方向）

export const Device: React.FC<{
  f: number;
  /** 每个阶段的进度 0–1 */
  k: StageMap;
  /** 高亮哪个部件（闪烁） */
  hi?: DeviceStage | null;
  /** 整体位移 */
  pos?: [number, number, number];
  /** 整体缩放 */
  scale?: number;
  /** 显示几个栅极（默认 1 个居中的完整器件） */
  gates?: number;
  /** 是否显示金属层（后道幕用） */
  metalLayers?: number;
  /** 衬底透明度（讲阱/STI 时调低，能看见内部） */
  subOp?: number;
  /** 剖面模式：切掉前半，直接看截面 */
  cutaway?: boolean;
  /** 栅氧显示加厚倍数（讲 1.5nm 时用，真实比例看不见） */
  oxBoost?: number;
}> = ({f, k, hi = null, pos = [0, 0, 0], scale = 1, gates = 1, metalLayers = 0,
  subOp = 0.55, cutaway = false, oxBoost = 1}) => {
  const OX_H = 0.05 * oxBoost;
  // 剖面模式下所有结构深度减半并后移
  const D = cutaway ? DEPTH * 0.52 : DEPTH;
  const DZ = cutaway ? -DEPTH * 0.24 : 0;
  const kk = (s: DeviceStage) => clamp(k[s] ?? 0);

  // 高亮闪烁：0.5–1.0 之间起伏
  const blink = hi
    ? 0.5 + 0.5 * Math.sin(f * 0.34)
    : 0;
  const emiss = (s: DeviceStage) => (hi === s ? 0.6 + 2.6 * blink : 0);

  const kSub = kk("sub");
  const kWell = kk("well");
  const kSti = kk("sti");
  const kOx = kk("gateox");
  const kGate = kk("gate");
  const kSpacer = kk("spacer");
  const kSD = kk("sd");
  const kILD = kk("ild");
  const kM1 = kk("m1");

  // 栅极位置（居中，或一排）
  // 每个器件区宽度（多栅时平分衬底）
  const gateSpacing = SUB_W / Math.max(gates, 1);
  // 栅极宽度不能超过器件区的一半（否则源漏宽度会算成负数）
  const gW = gates <= 1 ? GATE_W : Math.min(GATE_W, gateSpacing * 0.46);
  const gateXs = gates <= 1
    ? [0]
    : Array.from({length: gates}).map(
        (_, i) => (i - (gates - 1) / 2) * gateSpacing
      );

  return (
    <group position={pos} scale={scale}>
      {/* ===== 硅衬底 ===== */}
      {kSub > 0.01 && !cutaway && (
        <RBox w={SUB_W} h={SUB_H * kSub} d={D} z={DZ}
          y={-SUB_H * kSub / 2} mat="silicon" r={0.05}
          op={kSub * subOp}/>
      )}
      {kSub > 0.01 && cutaway && (
        <group>
          {/* 底 */}
          <RBox w={SUB_W} h={0.16} d={D} z={DZ}
            y={-SUB_H * kSub + 0.08} mat="silicon" r={0.02}/>
          {/* 后壁 */}
          <RBox w={SUB_W} h={SUB_H * kSub} d={0.12}
            z={DZ - D / 2 + 0.06} y={-SUB_H * kSub / 2} mat="silicon" r={0.02}/>
          {/* 左右壁 */}
          <RBox w={0.12} h={SUB_H * kSub} d={D}
            x={-SUB_W / 2 + 0.06} z={DZ} y={-SUB_H * kSub / 2}
            mat="silicon" r={0.02}/>
          <RBox w={0.12} h={SUB_H * kSub} d={D}
            x={SUB_W / 2 - 0.06} z={DZ} y={-SUB_H * kSub / 2}
            mat="silicon" r={0.02}/>
        </group>
      )}

      {/* ===== 阱（衬底上半部分染色） ===== */}
      {kWell > 0.01 && (
        <>
          <RBox w={SUB_W * 0.96} h={(cutaway ? 0.74 : 0.34) * kWell} d={D * 0.96} z={DZ}
            y={-(cutaway ? 0.37 : 0.17) * kWell} mat="pWell" r={0.04} op={0.95 * kWell}
            emissive={C.red600} emissiveIntensity={0.18 + emiss("well")}/>
          {/* 右半边 n 阱（多栅时是交替的，这里简化成左p右n） */}
          {gates > 1 && (
            <RBox w={SUB_W * 0.46} h={(cutaway ? 0.74 : 0.34) * kWell} d={D * 0.96} z={DZ}
              x={SUB_W * 0.24} y={-(cutaway ? 0.37 : 0.17) * kWell} mat="nWell" r={0.04}
              op={0.95 * kWell} emissive={C.blue600}
              emissiveIntensity={0.18 + emiss("well")}/>
          )}
        </>
      )}

      {/* ===== 浅槽隔离（真的凹槽） ===== */}
      {kSti > 0.01 && gates > 1 && gateXs.slice(0, -1).map((gx, i) => {
        const sx = gx + gateSpacing / 2;
        return (
          <group key={`sti${i}`}>
            {/* 槽体：从硅面往下沉 */}
            <RBox w={0.28} h={(cutaway ? 0.62 : 0.54) * kSti} d={D * 0.98} z={DZ}
              x={sx} y={-0.02 - (cutaway ? 0.31 : 0.27) * kSti} mat="teal300" r={0.02}
              op={0.92 * kSti} emissive={C.teal300}
              emissiveIntensity={0.35 + emiss("sti")}/>
            {/* 槽口暗边，强调"挖下去" */}
            <RBox w={0.34} h={0.02} d={D * 0.99} z={DZ}
              x={sx} y={0.02} mat="gray700" r={0.01} op={0.55 * kSti}/>
          </group>
        );
      })}

      {/* ===== 栅氧 + 栅极 + 侧墙 + 源漏（每个栅极一套） ===== */}
      {gateXs.map((gx, gi) => {
        const seg = gateSpacing * 0.92;   // 单个器件区宽度
        return (
          <group key={`g${gi}`} position={[gx, 0, 0]}>
            {/* 栅氧：一条薄板 */}
            {kOx > 0.01 && (
              <>
                <RBox w={seg} h={OX_H} d={D * 0.94} z={DZ} y={OX_H / 2}
                  mat="oxide" r={0.005} op={kOx}
                  emissive={C.teal300} emissiveIntensity={0.35 + emiss("gateox")}/>
                {/* 加厚时给一圈亮边，强调"这是一层膜" */}
                {oxBoost > 1.5 && (
                  <>
                    <RBox w={seg} h={0.008} d={D * 0.96} z={DZ} y={OX_H}
                      mat="teal300" r={0.002} op={0.95 * kOx}/>
                    <RBox w={seg} h={0.008} d={D * 0.96} z={DZ} y={0.004}
                      mat="teal300" r={0.002} op={0.95 * kOx}/>
                  </>
                )}
              </>
            )}

            {/* 栅极 */}
            {kGate > 0.01 && (
              <RBox w={gW} h={GATE_H * kGate} d={D * 0.86} z={DZ}
                y={OX_H + (GATE_H * kGate) / 2}
                mat="gate" r={0.03} op={kGate}
                emissive={C.orange600}
                emissiveIntensity={0.2 + emiss("gate")}/>
            )}

            {/* 侧墙：贴在栅极两侧的窄条 */}
            {kSpacer > 0.01 && (
              <group>
                {/* 高亮时的外发光壳（描边效果） */}
                {hi === "spacer" && blink > 0.25 && (
                  <>
                    <RBox w={SPACER_W + 0.09} h={(GATE_H + 0.05) * kSpacer + 0.06}
                      d={D * 0.94} z={DZ}
                      x={-(gW / 2 + SPACER_W / 2)}
                      y={OX_H + (GATE_H * kSpacer) / 2}
                      mat="teal300" r={0.03} op={0.22 * blink}/>
                    <RBox w={SPACER_W + 0.09} h={(GATE_H + 0.05) * kSpacer + 0.06}
                      d={D * 0.94} z={DZ}
                      x={(gW / 2 + SPACER_W / 2)}
                      y={OX_H + (GATE_H * kSpacer) / 2}
                      mat="teal300" r={0.03} op={0.22 * blink}/>
                  </>
                )}
                <RBox w={SPACER_W} h={(GATE_H + 0.05) * kSpacer} d={D * 0.90} z={DZ}
                  x={-(gW / 2 + SPACER_W / 2)}
                  y={OX_H + (GATE_H * kSpacer) / 2}
                  mat="teal300" r={0.02} op={kSpacer}
                  emissive={C.teal300}
                  emissiveIntensity={0.3 + emiss("spacer")}/>
                <RBox w={SPACER_W} h={(GATE_H + 0.05) * kSpacer} d={D * 0.90} z={DZ}
                  x={(gW / 2 + SPACER_W / 2)}
                  y={OX_H + (GATE_H * kSpacer) / 2}
                  mat="teal300" r={0.02} op={kSpacer}
                  emissive={C.teal300}
                  emissiveIntensity={0.3 + emiss("spacer")}/>
              </group>
            )}

            {/* 源漏：侧墙外侧的两块 */}
            {kSD > 0.01 && (
              <group>
                <RBox w={Math.max(0.14, seg / 2 - gW / 2 - SPACER_W - 0.04)}
                  h={0.20 * kSD} d={D * 0.88} z={DZ}
                  x={-(gW / 2 + SPACER_W + Math.max(0.14, seg / 2 - gW / 2 - SPACER_W - 0.04) / 2)}
                  y={OX_H * 0.6 + 0.10 * kSD}
                  mat="nPlus" r={0.02} op={kSD}
                  emissive={C.green600} emissiveIntensity={emiss("sd")}/>
                <RBox w={Math.max(0.14, seg / 2 - gW / 2 - SPACER_W - 0.04)}
                  h={0.20 * kSD} d={D * 0.88} z={DZ}
                  x={(gW / 2 + SPACER_W + Math.max(0.14, seg / 2 - gW / 2 - SPACER_W - 0.04) / 2)}
                  y={OX_H * 0.6 + 0.10 * kSD}
                  mat="nPlus" r={0.02} op={kSD}
                  emissive={C.green600} emissiveIntensity={emiss("sd")}/>
              </group>
            )}
          </group>
        );
      })}

      {/* ===== 层间介质 ILD：填满栅极之间 + 盖住顶部 ===== */}
      {kILD > 0.01 && (
        <group>
          {/* 左右两侧填充（栅极外侧到衬底边缘） */}
          <RBox w={SUB_W} h={0.72 * kILD} d={D} z={DZ}
            y={0.36 * kILD} mat="ild" r={0.02} op={0.26 * kILD}/>
          {/* 栅极顶部被介质盖住（露出栅极顶面一层） */}
          <RBox w={SUB_W} h={0.08 * kILD} d={D} z={DZ}
            y={0.76 * kILD + 0.04} mat="ildDark" r={0.01} op={0.34 * kILD}/>
        </group>
      )}

      {/* ===== 金属层：多层堆叠（每层 = 介质 + 铜线 + 通孔） ===== */}
      {metalLayers > 0 && Array.from({length: metalLayers}).map((_, li) => {
        const kLayer = clamp(kM1 * metalLayers - li);
        if (kLayer <= 0.01) return null;
        const ly = 0.84 + li * 0.26;
        const lw = SUB_W;   // 介质宽度恒定，变的是层内横条长度
        // 金属线：从白色介质里"露出"的铜色走线
        const lines = li === 0
          ? [-1.35, -0.45, 0.45, 1.35]     // M1 细线，对应每个源漏/栅极
          : [-1.1, 0, 1.1];                  // 上层粗线
        return (
          <group key={`m${li}`} position={[0, 0, 0]}>
            {/* 该层介质（半透，让铜线透出来） */}
            <RBox w={lw} h={0.26 * kLayer} d={D} z={DZ}
              y={ly + 0.13 * kLayer} mat="ild" r={0.01} op={0.42 * kLayer}/>
            {/* 该层铜线（铜色，不是白色） */}
            {lines.map((lx, li2) => (
              <RBox key={li2}
                w={li === 0 ? 0.40 : 0.62}
                h={0.15 * kLayer}
                d={D * 0.86} z={DZ}
                x={lx * (lw / SUB_W)}
                y={ly + 0.13 * kLayer}
                mat="copper" r={0.01} op={kLayer}
                emissive={C.copper}
                emissiveIntensity={0.22 + emiss("m1") * 0.6}/>
            ))}
            {/* 通孔：连到下一层 */}
            {li < metalLayers - 1 && [-0.9, 0.9].map((vx, vi) => (
              <RBox key={`v${vi}`} w={0.13} h={0.18 * kLayer} d={0.13}
                x={vx * (lw / SUB_W)} y={ly + 0.30 * kLayer}
                mat="copper" r={0.008} op={kLayer}/>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/* ============================================================
   幕内用的进度预设
   ============================================================ */
export const STAGE: Record<string, StageMap> = {
  /** 只有硅 */
  sub: {sub: 1},
  /** 硅 + 阱 */
  well: {sub: 1, well: 1},
  /** 硅 + 阱 + 隔离 */
  sti: {sub: 1, well: 1, sti: 1},
  /** + 栅氧 */
  ox: {sub: 1, well: 1, sti: 1, gateox: 1},
  /** + 栅极 */
  gate: {sub: 1, well: 1, sti: 1, gateox: 1, gate: 1},
  /** + 侧墙 */
  spacer: {sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1},
  /** + 源漏（前道完成） */
  feol: {sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1},
  /** + ILD */
  ild: {sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1, ild: 1},
  /** + 金属（后道） */
  metal: {sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1, ild: 1, m1: 1},
};

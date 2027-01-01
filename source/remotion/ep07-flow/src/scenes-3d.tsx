import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg} from "./motion";
import {C, UI} from "./design";
import {MAT, Lights, BG, Box, RBox, Cyl, GlowDot, CAM, lerpCam, Ground} from "./three-scene";
import {Device, GEO, gateXsOf, sdOffset} from "./device";
import {InterconnectStack} from "./beol";
import {rowX, LAYOUT, C, UI} from "./design";

/* ============================================================
   共用的 3D 结构：晶圆 / 器件层 / 互连堆叠
   ============================================================ */

/** 晶圆：扁圆柱 + 上下两面 + 缺口（notch） */
export const Wafer: React.FC<{
  x?: number; y?: number; z?: number;
  r?: number;
  rotY?: number;
  op?: number;
  glow?: number;
}> = ({x = 0, y = 0, z = 0, r = 2.6, rotY = 0, op = 1, glow = 0}) => (
  <group position={[x, y, z]} rotation={[0, rotY, 0]}>
    {/* 主体 */}
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[r, r, 0.08, 64]}/>
      <meshStandardMaterial color="#7a8496" metalness={0.25} roughness={0.42}
        transparent opacity={op}
        emissive="#5a6a80" emissiveIntensity={0.35 + glow * 0.5}/>
    </mesh>
    {/* 上表面高光层（抛光面） */}
    <mesh position={[0, 0.041, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[r, 64]}/>
      <meshStandardMaterial color="#9aa6b8" metalness={0.30} roughness={0.32}
        transparent opacity={op * 0.95}
        emissive="#7a8aa0" emissiveIntensity={0.5 + glow * 0.6}/>
    </mesh>
    {/* 缺口 */}
    <mesh position={[0, 0, r * 0.985]}>
      <boxGeometry args={[r * 0.16, 0.09, r * 0.09]}/>
      <meshStandardMaterial color="#080b12" metalness={0} roughness={1}/>
    </mesh>
  </group>
);

/** 器件层：一块硅 + 若干栅极小方块 + 源漏 */
export const FeolLayer: React.FC<{
  w?: number; d?: number;
  devices?: number;
  grow?: number;     // 0–1 从无到有
  hi?: number;       // 高亮强度
}> = ({w = 5.2, d = 3.4, devices = 8, grow = 1, hi = 0}) => {
  const gap = w / devices;
  return (
    <group>
      {/* 硅衬底 */}
      <RBox w={w} h={0.34 * grow} d={d} y={-0.17 * grow} mat="silicon" r={0.05}/>
      {/* 上表面 */}
      <RBox w={w * 0.98} h={0.03} d={d * 0.98} y={0.015} mat="siliconTop" r={0.02} op={grow}/>

      {Array.from({length: devices}).map((_, i) => {
        const px = -w / 2 + gap * (i + 0.5);
        const k = clamp(grow * devices - i);
        if (k <= 0) return null;
        return (
          <group key={i} position={[px, 0, 0]}>
            {/* 栅氧 */}
            <RBox w={gap * 0.34} h={0.035} d={d * 0.44} y={0.035 * k} mat="oxide" r={0.008}/>
            {/* 栅极（橙红，参考图顶部那种） */}
            <RBox w={gap * 0.30} h={0.22 * k} d={d * 0.42} y={0.15 * k} mat="gate" r={0.022}
              emissive="#e86040" emissiveIntensity={hi * 0.35}/>
            {/* 源漏（绿，参考图那种） */}
            <RBox w={gap * 0.18} h={0.08 * k} d={d * 0.42}
              x={-gap * 0.32} y={0.04 * k} mat="nPlus" r={0.018}/>
            <RBox w={gap * 0.18} h={0.08 * k} d={d * 0.42}
              x={gap * 0.32} y={0.04 * k} mat="nPlus" r={0.018}/>
          </group>
        );
      })}
    </group>
  );
};

/** 互连堆叠：N 层金属 + 通孔，逐层长出来 */
export const BeolStack: React.FC<{
  w?: number; d?: number;
  layers?: number;
  grow?: number;      // 0–1 总体进度
  baseY?: number;
  hiLayer?: number;   // 高亮哪一层
}> = ({w = 5.2, d = 3.4, layers = 8, grow = 1, baseY = 0.2, hiLayer = -1}) => {
  const perLayer = 0.18;
  return (
    <group>
      {Array.from({length: layers}).map((_, i) => {
        const k = clamp(grow * layers - i);
        if (k <= 0) return null;
        const y = baseY + i * perLayer;
        const lw = w * (1 - i * 0.012);         // 极小的收窄，保持整体方正
        const isHi = i === hiLayer;
        return (
          <group key={i}>
            {/* 介质层 */}
            <RBox w={lw} h={perLayer * 0.86 * k} d={d * (1 - i * 0.008)}
              y={y + perLayer * 0.43 * k} mat="ild" r={0.02} op={0.92 * k}/>
            {/* 金属线（几条） */}
            {[-0.34, -0.11, 0.12, 0.35].map((f, j) => (
              <RBox key={j}
                w={lw * 0.14} h={perLayer * 0.32 * k} d={d * 0.72 * (1 - i * 0.008)}
                x={lw * f} y={y + perLayer * 0.56 * k}
                mat="copper" r={0.012}
                emissive={isHi ? "#e08a50" : "#000000"}
                emissiveIntensity={isHi ? 0.5 : 0}
                op={0.95 * k}/>
            ))}
            {/* 通孔（下一层） */}
            {i < layers - 1 && [-0.34, 0.12].map((f, j) => (
              <RBox key={`v${j}`}
                w={lw * 0.05} h={perLayer * 0.55 * k} d={lw * 0.05}
                x={lw * f} y={y + perLayer * 1.1 * k}
                mat="copper" r={0.008} op={0.95 * k}/>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/* ============================================================
   幕 01：开场 —— 一个器件从硅片长成芯片
   ============================================================ */
export const S01: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  const k1 = seg(f, b(0, 4), 22);        // 硅片
  const kFeol = seg(f, b(1, 70), 40);    // 前道
  const kBeol = seg(f, b(1, 70) + 46, 60); // 后道
  const kDone = seg(f, b(2, 190), 26);   // 完成
  const rot = f * 0.22;

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, 3.4, 12.0], fov: 30, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.7, 0]}>
          {/* 晶圆（圆盘） */}
          <group rotation={[0, rot, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[4.30, 4.30, 0.12, 72]}/>
              <meshStandardMaterial color={C.blueGray500} metalness={0.45} roughness={0.40}
                transparent opacity={k1}/>
            </mesh>
            <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[4.30, 72]}/>
              <meshStandardMaterial color={C.blueGray300} metalness={0.55} roughness={0.28}
                transparent opacity={k1}/>
            </mesh>
            {/* 缺口 */}
            <mesh position={[0, 0, 4.22]}>
              <boxGeometry args={[0.40, 0.13, 0.22]}/>
              <meshStandardMaterial color="#1A1A1A"/>
            </mesh>
          </group>

          {/* 同一个器件：长在晶圆上 */}
          <group position={[0, 0.08, 0]} scale={0.78}>
            <Device f={f} gates={3}
              k={{
                sub: k1 * kFeol,
                well: k1 * kFeol,
                sti: k1 * kFeol,
                gateox: k1 * kFeol,
                gate: k1 * kFeol,
                spacer: k1 * kFeol,
                sd: k1 * kFeol,
                ild: kBeol,
              }}
              hi={kDone > 0.3 ? "gate" : null}/>

            {/* 塔式互连（与 10/12/15 幕同一形态） */}
            {kBeol > 0.01 && (
              <InterconnectStack
                f={f}
                k={Array.from({length: 7}).map((_, i) => Math.max(0, kBeol * 7 - i))}
                cellXs={gateXsOf(3).map((cx) => cx - sdOffset(3))}
                hi={-1}/>
            )}
          </group>

          {/* 完成：外圈光环 */}
          {kDone > 0.01 && (
            <group position={[0, 0.10, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <mesh>
                <ringGeometry args={[4.45, 4.62, 72]}/>
                <meshBasicMaterial color={C.teal300} transparent opacity={0.34 * kDone} side={2}/>
              </mesh>
              <mesh position={[0, 0, 0.001]}>
                <ringGeometry args={[4.70, 4.78, 72]}/>
                <meshBasicMaterial color={C.orange600} transparent opacity={0.5 * kDone} side={2}/>
              </mesh>
            </group>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 96, top: 70, fontFamily: F}}>
        <div style={{fontSize: 24, color: C.teal300, letterSpacing: 6, fontFamily: MONO,
          opacity: k1}}>半导体基础 · 07</div>
        <div style={{fontSize: 54, color: "#fff", fontWeight: 800, marginTop: 10,
          opacity: k1, textShadow: "0 4px 28px rgba(0,0,0,0.9)"}}>一颗芯片的诞生</div>
      </div>

      <div style={{position: "absolute", left: 0, right: 0, bottom: 180,
        display: "flex", justifyContent: "center", gap: 20, fontFamily: F}}>
        {[["① 硅片", k1], ["② 前道", kFeol], ["③ 后道", kBeol], ["④ 封装", kDone]].map(([t, k], i) => (
          <div key={i} style={{
            fontSize: 23, padding: "9px 22px", borderRadius: 10,
            color: (k as number) > 0.45 ? "#fff" : UI.ink3,
            background: (k as number) > 0.45 ? "rgba(0,137,123,0.20)" : "rgba(255,255,255,0.045)",
            border: `1px solid ${(k as number) > 0.45 ? C.teal600 : "rgba(255,255,255,0.09)"}`,
          }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* 相机跟随 */
import {useThree} from "@react-three/fiber";
import {useEffect} from "react";
const CameraRig: React.FC<{cam: typeof CAM.iso}> = ({cam}) => {
  const {camera} = useThree();
  useEffect(() => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.look);
    // @ts-ignore
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

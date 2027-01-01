import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg} from "./motion";
import {M, C, UI} from "./design";
import {RBox, Cyl, Lights, BG} from "./three-scene";
import {IonRain, Flow, pulse} from "./anim";
import {Device, STAGE, GEO, gateXsOf, sdOffset, segOf} from "./device";

/* ============================================================
   前道六幕：全部用同一个 Device，视角一致
   相机固定在正前方略俯，观众看到的是"同一个器件在变"
   ============================================================ */

const CAM = {position: [0, 2.6, 11.4] as [number, number, number], fov: 30};
const CAM_CUT = {position: [0, 2.5, 10.6] as [number, number, number], fov: 30};
const DEVSCALE = 0.74;

/** 每帧设相机（ThreeCanvas 的 camera prop 只在初始化时生效） */
import {useThree} from "@react-three/fiber";
import {useEffect} from "react";
const CameraRig: React.FC<{pos: [number, number, number]; fov: number}> = ({pos, fov}) => {
  const {camera} = useThree();
  useEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    // @ts-ignore
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.lookAt(0, 0.1, 0);
  });
  return null;
};

/** 统一的幕外壳 */
const Stage: React.FC<{
  children: React.ReactNode;
  cam?: {position: [number, number, number]; fov: number};
}> = ({children, cam = CAM}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: cam.position, fov: cam.fov, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>
        <CameraRig pos={cam.position} fov={cam.fov}/>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** 左侧大标题 */
const Title: React.FC<{a: string; b?: string; k: number; color?: string}> = ({
  a, b, k, color = C.orange600,
}) => (
  <div style={{position: "absolute", left: 108, top: 108, fontFamily: F, opacity: k}}>
    <div style={{fontSize: 23, color, letterSpacing: 4}}>{a}</div>
    {b && (
      <div style={{fontSize: 40, color: "#fff", fontWeight: 800, marginTop: 6}}>{b}</div>
    )}
  </div>
);

/** 右下角说明 */
const Note: React.FC<{a: string; b?: string; k: number; color?: string}> = ({
  a, b, k, color = C.teal300,
}) => (
  <div style={{position: "absolute", right: 108, top: 108, fontFamily: F,
    opacity: k, textAlign: "right"}}>
    <div style={{fontSize: 23, color, letterSpacing: 3}}>{a}</div>
    {b && <div style={{fontSize: 21, color: UI.ink2, marginTop: 8}}>{b}</div>}
  </div>
);

/** 底部步骤条 */
const Steps: React.FC<{items: [string, number][]; bottom?: number}> = ({
  items, bottom = 180,
}) => (
  <div style={{position: "absolute", left: 0, right: 0, bottom,
    display: "flex", justifyContent: "center", gap: 22, fontFamily: F}}>
    {items.map(([t, k], i) => (
      <div key={i} style={{
        fontSize: 22, padding: "9px 20px", borderRadius: 10,
        color: k > 0.45 ? "#fff" : UI.ink3,
        background: k > 0.45 ? "rgba(251,140,0,0.20)" : "rgba(255,255,255,0.045)",
        border: `1px solid ${k > 0.45 ? C.orange600 : "rgba(255,255,255,0.09)"}`,
        opacity: 0.45 + 0.55 * Math.min(1, k * 1.6),
      }}>{t}</div>
    ))}
  </div>
);

/* ============================================================
   03 前道五步：同一个器件，五个动作依次发生
   ============================================================ */
export const P03Feol: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  // 五个动作：从第 2 句起，均匀铺到幕末
  const start = b(1, 40);
  const span = Math.max(80, dur - start - 34);
  const step = (i: number) => seg(f, start + (span / 5) * i, 22);

  const k = [step(0), step(1), step(2), step(3), step(4)];

  return (
    <AbsoluteFill>
      <Stage>
        <group position={[0, -0.50, 0]} scale={DEVSCALE}>
          <Device
            f={f}
            gates={3}
            k={{
              sub: seg(f, b(0, 0), 18),
              well: k[0],
              sti: k[1],
              gateox: k[2],
              gate: k[2],
              sd: k[3],
            }}
            hi={k[4] > 0.4 ? "sd" : null}
          />
          {/* 退火：表面热斑（贴在器件顶面，不挡结构） */}
          {k[4] > 0.01 && (
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[GEO.SUB_W * 0.92, GEO.DEPTH * 0.90]}/>
              <meshBasicMaterial color="#FF8A50" toneMapped={false}
                transparent opacity={(0.10 + pulse(f, 26) * 0.18) * k[4]}/>
            </mesh>
          )}
        </group>
      </Stage>

      <Title a="前道 FEOL" b="五件事，顺序不能换" k={seg(f, b(0, 0), 18)}/>
      <Steps items={[
        ["① 做阱", k[0]], ["② 隔离", k[1]], ["③ 栅氧+栅极", k[2]],
        ["④ 源漏", k[3]], ["⑤ 退火", k[4]],
      ]}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   04 阱与隔离
   ============================================================ */
export const P04Well: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  const k1 = seg(f, b(0, 4), 20);
  const k2 = seg(f, b(1, 90), 20);
  const k3 = seg(f, b(2, 150), 20);

  return (
    <AbsoluteFill>
      <Stage>
        <group position={[0, -0.50, 0]} scale={DEVSCALE}>
          <Device f={f} gates={3}
            k={{sub: 1, well: k1, sti: k2}}
            cutaway
            hi={k2 > 0.5 ? "sti" : null}/>
          {/* 磷离子注入 */}
          <IonRain f={f} from={1.6} to={0.52} count={22} spanX={3.2} spanZ={1.5}
            color={C.blue300} on={k1 < 0.92 ? 1 - k1 * 0.35 : Math.max(0, 1 - (k1 - 0.92) * 10)}/>
        </group>
      </Stage>

      <Title a="注入磷 · 300 keV" b="n 阱" k={k1} color={C.blue300}/>
      <Note a="浅槽隔离 STI" b="深 100–200 nm，侧壁垂直" k={k2} color={C.teal300}/>
      <Steps items={[["① 分阱", k1], ["② 刻槽", k2], ["③ 填氧磨平", k3]]}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   05 栅氧 1.5 nm（相机推近到原子尺度）
   ============================================================ */
export const P05GateOxide: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const {width, height} = useVideoConfig();
  // 句内比例 → 绝对帧（句起点 + 比例×句长）
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 80};
    return L.start + Math.round(r * L.dur);
  };
  const span = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 80};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  // ---- 五句的动画（严格按设计稿的比例）----
  // gate11：占位框 + 相机下移 + 氧化层加厚
  const kGhost = seg(f, at(0, 0.20), 18);
  const camPush = seg(f, at(0, 0.40), span(0, 0.40, 0.88));
  const kOxUp = seg(f, at(0, 0.75), 16);
  // gate12：1.5nm 标注 + 逐排原子
  const kDim = seg(f, at(1, 0.16), 14);
  const kAtoms = seg(f, at(1, 0.58), span(1, 0.58, 0.69));
  // gate13：电子穿透
  const kThin = seg(f, at(2, 0.00), 12);
  const kTunnel = seg(f, at(2, 0.32), span(2, 0.32, 0.65));
  const kLabel = seg(f, at(2, 0.73), 16);
  // gate14：漏电（供电路径 + 电流入栅 + 穿氧化层 + 散进硅）
  const kLeak = seg(f, at(3, 0.37), span(3, 0.37, 0.63));
  const kCount = seg(f, at(3, 0.63), span(3, 0.63, 0.85));
  // gate15：换高 k
  const kHK = seg(f, at(4, 0.60), 24);

  // ---- 相机三段：中景 → 栅氧平视 → 漏电特写 ----
  const p1 = eio(camPush);
  const p2 = eio(kLeak);
  const camY = 2.20 - (2.20 - 0.25) * p1 - 0.20 * p2;
  const camZ = 10.4 - (10.4 - 5.00) * p1 - 0.90 * p2;
  const camFov = 30 - 2 * p1 - 2 * p2;
  const lookY = 0.00 - 0.22 * p1 - 0.08 * p2;

  // 氧化层显示厚度（1 → 3 → 压薄 → 高k 回弹）
  const oxT = 1 + 2 * kOxUp - 0.35 * kThin + 1.4 * eio(kHK);

  // 电子从栅极底穿膜入硅
  const elecOn = Math.max(kTunnel, kLeak);
  const elecCount = kLeak > 0.1 ? 24 : 8;

  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, camY, camZ], fov: camFov, near: 0.05, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>
        <CameraRig pos={[0, camY, camZ]} fov={camFov} look={[0, lookY, 0]}/>

        <group position={[0, -0.50, 0]} scale={0.74}>
          {/* 器件：栅极半透（否则挡住氧化层）*/}
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, gateox: kOxUp > 0.01 ? 1 : 0, gate: kGhost}}
            oxBoost={3}
            subOp={0.42}
            hi={kLabel > 0.3 ? "gateox" : null}/>

          {/* 氧化层：加强描边（双横线），并在"五个原子层"时逐排点亮 */}
          {kOxUp > 0.01 && (
            <group>
              {/* 上下两条亮线，夹出"一层膜" */}
              <mesh position={[0, 0.20, 0]}>
                <boxGeometry args={[7.0 * 0.94, 0.012, 1.66]}/>
                <meshBasicMaterial color={C.oxLine} toneMapped={false}
                  transparent opacity={0.9 * kOxUp}/>
              </mesh>
              <mesh position={[0, 0.012, 0]}>
                <boxGeometry args={[7.0 * 0.94, 0.012, 1.66]}/>
                <meshBasicMaterial color={C.oxLine} toneMapped={false}
                  transparent opacity={0.9 * kOxUp}/>
              </mesh>
              {/* 五个原子层：逐排亮起 */}
              {[0, 1, 2, 3, 4].map((row, ri) => {
                const kk = seg(f, at(1, 0.58) + ri * 4, 10);
                if (kk <= 0.01) return null;
                return (
                  <group key={ri}>
                    {Array.from({length: 26}).map((_, xi) => (
                      <mesh key={xi}
                        position={[-3.1 + xi * 0.25, 0.035 + row * 0.036, -0.7 + (xi % 6) * 0.28]}>
                        <sphereGeometry args={[0.032, 8, 8]}/>
                        <meshBasicMaterial color={C.ox} toneMapped={false}
                          transparent opacity={0.85 * kk}/>
                      </mesh>
                    ))}
                  </group>
                );
              })}
            </group>
          )}

          {/* 电子：从栅极正下方竖直穿膜进硅（量子隧穿） */}
          {elecOn > 0.01 && Array.from({length: elecCount}).map((_, i) => {
            const t = ((f * 0.022 + i / Math.max(1, elecCount)) % 1);
            const y = 0.34 - t * 0.50;      // 栅极底(0.34) → 穿透氧化层(0.20-0.01) → 硅(-0.16)
            // x 集中在栅极中心 ±0.42（栅宽 1.05），不横向散开
            const x = (i / Math.max(1, elecCount) - 0.5) * 0.84;
            const inOx = y < 0.22 && y > 0.0;   // 在氧化层里时更亮
            return (
              <mesh key={`e${i}`} position={[x, y, -0.30 + (i % 3) * 0.30]}>
                <sphereGeometry args={[0.048, 8, 8]}/>
                <meshBasicMaterial color={inOx ? "#FFF6C0" : "#E8D27A"} toneMapped={false}
                  transparent opacity={Math.max(0.4, Math.sin(t * Math.PI)) * elecOn}/>
              </mesh>
            );
          })}

          {/* 漏电：栅顶引线 + 电压源 + 电流路径（让观众看出"是栅极在漏"） */}
          {kLeak > 0.01 && (
            <group>
              {/* 栅顶引线（暗金） */}
              <mesh position={[0, 0.62 + 0.20, 0]}>
                <boxGeometry args={[0.05, 0.40, 0.05]}/>
                <meshBasicMaterial color="#C97B4A" toneMapped={false}
                  transparent opacity={0.9 * kLeak}/>
              </mesh>
              <mesh position={[0, 0.82, 0]}>
                <boxGeometry args={[1.3, 0.05, 0.05]}/>
                <meshBasicMaterial color="#C97B4A" toneMapped={false}
                  transparent opacity={0.9 * kLeak}/>
              </mesh>
              {/* 电压源符号 */}
              <mesh position={[-0.72, 0.82, 0]}>
                <torusGeometry args={[0.10, 0.022, 8, 20]}/>
                <meshBasicMaterial color="#E8D27A" toneMapped={false}
                  transparent opacity={0.9 * kLeak}/>
              </mesh>
              {/* 硅内的"漏电通道"：一片青雾横向散开 */}
              <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[5.4, 1.5]}/>
                <meshBasicMaterial color="#8fc4cc" toneMapped={false}
                  transparent opacity={0.16 * kLeak}/>
              </mesh>
            </group>
          )}
        </group>
      </ThreeCanvas>

      <Title a="栅氧 SiO₂" b={kHK > 0.4 ? "换成 HfO₂" : "1.5 nm"}
        k={kOxUp} color={kHK > 0.4 ? "#8E7CC3" : C.oxLine}/>
      <Note a="约 5 个原子层" b="1.5 nm" k={kAtoms} color="#E8D27A"/>

      {/* 漏电读数（角标，不挡画面） */}
      {kCount > 0.01 && (
        <div style={{position: "absolute", right: 110, top: 210, fontFamily: F,
          textAlign: "right"}}>
          <div style={{fontSize: 22, color: "#C97B4A", letterSpacing: 2}}>栅漏电</div>
          <div style={{fontSize: 46, color: "#fff", fontWeight: 800,
            fontVariantNumeric: "tabular-nums"}}>
            {Math.round(100 * eio(kCount))} <span style={{fontSize: 22}}>A/cm²</span>
          </div>
        </div>
      )}

      {/* 高k 提示 */}
      {kHK > 0.01 && (
        <div style={{position: "absolute", left: 108, bottom: 250, fontFamily: F,
          opacity: kHK, fontSize: 24, color: "#b9a8e0",
          background: "rgba(0,0,0,0.72)", padding: "10px 18px",
          borderRadius: 8, fontWeight: 600}}>
          高介电常数材料，同样的电容可以做得更厚
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================
   06 栅极刻蚀：多晶硅两侧真的被刻掉
   ============================================================ */
export const P06GateEtch: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return L.start + Math.round(r * L.dur);
  };
  const sp = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  // 第一句：盖多晶硅 → 涂胶 → 曝光 → 显影（四步，3 秒内演完）
  const kPoly = seg(f, at(0, 0.10), sp(0, 0.10, 0.34));
  const kCoat = seg(f, at(0, 0.12), sp(0, 0.12, 0.34));
  const kMask = seg(f, at(0, 0.40), sp(0, 0.40, 0.56));
  const kUV = seg(f, at(0, 0.62), sp(0, 0.62, 0.78));
  const kDev = seg(f, at(0, 0.84), sp(0, 0.84, 1.0));
  const kMaskUp = seg(f, at(0, 0.98), 12);

  // 第二句：刻蚀（两侧多晶硅真的往下退）
  const kEtch = seg(f, at(1, 0.20), sp(1, 0.20, 1.0));
  // 第三句：停在氧化层 / 多刻 5nm 的后果
  const kStop = seg(f, at(2, 0.21), 14);
  const kOver = seg(f, at(2, 0.39), 16);
  const kShort = seg(f, at(2, 0.60), 18);
  const kRollback = seg(f, at(2, 0.88), 16);
  // 第四句：选择比 + 终点检测
  const kSel = seg(f, at(3, 0.06), sp(3, 0.06, 0.28));
  const kEndPt = seg(f, at(3, 0.66), sp(3, 0.66, 0.85));

  const cut = 0.60 * eio(kEtch) * (1 - 0.12 * eio(kOver) * (1 - eio(kRollback)));
  const sideH = Math.max(0.002, 0.60 - cut);
  const SUBW = GEO.SUB_W, GW = GEO.GATE_W;
  const sideW = (SUBW - GW) / 2;

  return (
    <AbsoluteFill>
      <Stage cam={{position: [0, 2.6, 11.4], fov: 30}}>
        <group position={[0, -0.50, 0]} scale={0.74}>
          {/* 衬底 + 栅氧（早就在） */}
          <Device f={f} gates={3} k={{sub: 1, well: 1, sti: 1, gateox: 1}}/>

          {/* 整面多晶硅：两侧会被刻掉 */}
          {kPoly > 0.01 && kEtch < 0.99 && (
            <group>
              <RBox w={sideW} h={sideH * kPoly} d={GEO.DEPTH * 0.92}
                x={-(GW / 2 + sideW / 2)} y={0.05 + (sideH * kPoly) / 2}
                mat="gray400" r={0.015} op={kPoly}/>
              <RBox w={sideW} h={sideH * kPoly} d={GEO.DEPTH * 0.92}
                x={GW / 2 + sideW / 2} y={0.05 + (sideH * kPoly) / 2}
                mat="gray400" r={0.015} op={kPoly}/>
            </group>
          )}

          {/* 中间栅极（刻蚀后留下） */}
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, sti: 1, gateox: 1, gate: kPoly}}
            hi={kStop > 0.3 ? "gateox" : null}/>

          {/* ===== 光刻三步 ===== */}
          {/* ① 光刻胶：整面铺开（旋涂）→ 显影后只剩 3 条 */}
          {kCoat > 0.01 && kDev < 0.05 && (
            <RBox w={SUBW * 0.99 * eio(kCoat)} h={0.14} d={GEO.DEPTH * 0.94}
              y={0.72} mat="resist" r={0.01} op={0.88 * kCoat}/>
          )}

          {/* ② 掩模：从上方降下，中间一条缝（缝宽 = 栅极宽） */}
          {kMask > 0.01 && kMaskUp < 0.9 && (
            <group position={[0, 1.95 - 1.15 * eio(kMask) + 0.9 * eio(kMaskUp), 0]}>
              {/* 左挡板 */}
              <RBox w={SUBW / 2 - GW / 2} h={0.12} d={1.9}
                x={-(GW / 2 + (SUBW / 2 - GW / 2) / 2)} mat="aluminum" r={0.01}
                op={kMask * (1 - eio(kMaskUp))}/>
              {/* 右挡板 */}
              <RBox w={SUBW / 2 - GW / 2} h={0.12} d={1.9}
                x={GW / 2 + (SUBW / 2 - GW / 2) / 2} mat="aluminum" r={0.01}
                op={kMask * (1 - eio(kMaskUp))}/>
              {/* 缝的两条亮边：强调"这里开了一条缝" */}
              {[-1, 1].map((sgn, i2) => (
                <mesh key={i2} position={[sgn * GW / 2, 0.075, 0]}>
                  <boxGeometry args={[0.03, 0.13, 1.90]}/>
                  <meshBasicMaterial color={C.ox} toneMapped={false}
                    transparent opacity={0.9 * kMask * (1 - eio(kMaskUp))}/>
                </mesh>
              ))}
            </group>
          )}

          {/* ③ UV 曝光：光柱从缝里下来 */}
          {kUV > 0.01 && kUV < 0.99 && (
            <group>
              {/* UV 光柱：从缝里向下射出（宽 = 缝宽，高亮） */}
              <mesh position={[0, 1.15, 0]}>
                <boxGeometry args={[GW * 1.02, 1.5, 1.72]}/>
                <meshBasicMaterial color="#e8f4ff" toneMapped={false}
                  transparent opacity={0.55 * kUV}/>
              </mesh>
              <mesh position={[0, 1.15, 0]}>
                <boxGeometry args={[GW * 0.55, 1.5, 1.72]}/>
                <meshBasicMaterial color="#ffffff" toneMapped={false}
                  transparent opacity={0.75 * kUV}/>
              </mesh>
              {/* 曝光区变暗（胶变性） */}
              <mesh position={[0, 0.715, 0]}>
                <boxGeometry args={[GW, 0.012, GEO.DEPTH * 0.94]}/>
                <meshBasicMaterial color="#7E6A42" toneMapped={false}
                  transparent opacity={0.8 * kUV}/>
              </mesh>
            </group>
          )}

          {/* ④ 显影：只剩 3 条胶（每个栅极上方一条） */}
          {kDev > 0.01 && (
            <group>
              {gateXsOf(3).map((gx, i2) => (
                <RBox key={i2} w={GW} h={0.14} d={GEO.DEPTH * 0.94}
                  x={gx} y={0.72} mat="resist" r={0.008}
                  op={0.85 * (1 - eio(kDev) * 0.15)}/>
              ))}
            </group>
          )}

          {/* 刻蚀离子：全宽垂直落下 */}
          <IonRain f={f} from={2.1} to={0.68} count={52}
            spanX={SUBW * 0.96} spanZ={GEO.DEPTH * 0.85}
            color={C.warn} on={kEtch > 0.03 && kEtch < 0.97 ? 0.95 : 0}/>

          {/* 停在栅氧：细绿线贴住氧化层顶 */}
          {kStop > 0.01 && (
            <mesh position={[0, 0.012, 0]}>
              <boxGeometry args={[SUBW * 0.98, 0.010, GEO.DEPTH * 0.94]}/>
              <meshBasicMaterial color={C.ok} toneMapped={false}
                transparent opacity={0.9 * kStop}/>
            </mesh>
          )}

          {/* 多刻 5nm：红色假想穿透 + 短路 */}
          {kOver > 0.01 && kRollback < 0.9 && (
            <group>
              <mesh position={[0, -0.02, 0]}>
                <boxGeometry args={[GW, 0.10, GEO.DEPTH * 0.6]}/>
                <meshBasicMaterial color={C.bad} toneMapped={false}
                  transparent opacity={0.35 * kOver * (1 - eio(kRollback))}/>
              </mesh>
              {/* 短路电流：栅极直通衬底 */}
              {kShort > 0.01 && Array.from({length: 6}).map((_, i2) => {
                const t = ((f * 0.03 + i2 / 6) % 1);
                return (
                  <mesh key={i2} position={[0, 0.30 - t * 0.44, 0]}>
                    <sphereGeometry args={[0.05, 8, 8]}/>
                    <meshBasicMaterial color="#e08070" toneMapped={false}
                      transparent opacity={0.9 * kShort * Math.sin(t * Math.PI)
                        * (1 - eio(kRollback))}/>
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      </Stage>

      <Title a="光刻 + 刻蚀" b="定形状，再挖掉" k={kCoat} color={C.warn}/>
      <Note a="终点检测" b="多刻 5 nm 就短路" k={kStop} color={C.ok}/>

      {/* 步骤条：光刻四步 + 刻蚀 */}
      <Steps items={[
        ["① 盖多晶硅", kPoly], ["② 涂胶", kCoat], ["③ 曝光", kUV],
        ["④ 显影", kDev], ["⑤ 刻蚀", kEtch],
      ]}/>

      {/* 选择比 / 终点检测角标 */}
      {kSel > 0.01 && (
        <div style={{position: "absolute", right: 110, top: 210, fontFamily: F,
          opacity: kSel, textAlign: "right"}}>
          <div style={{fontSize: 22, color: C.warn}}>选择比</div>
          <div style={{fontSize: 44, color: "#fff", fontWeight: 800}}>
            {Math.round(50 * eio(kSel))}:1
          </div>
        </div>
      )}
      {kEndPt > 0.01 && (
        <div style={{position: "absolute", right: 110, top: 300, fontFamily: F,
          opacity: kEndPt, fontSize: 22, color: C.ok}}>
          END POINT
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================
   07 侧墙：沉积 → 回刻 → 只剩侧壁（高亮闪烁）
   ============================================================ */
export const P07Spacer: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  const kDep = seg(f, b(1, 40), 24);      // 整面沉积 SiN
  // 回刻：从"然后各向异性回刻"开始，到"结果只剩侧壁"之前刚好完成
  const etchStart = b(2, 120);
  const etchEnd = Math.max(etchStart + 40, b(3, 260) - 8);
  const kEtch = seg(f, etchStart, etchEnd - etchStart);
  const kHi = seg(f, b(3, 260), 22);      // 侧墙高亮
  const kImp = seg(f, b(5, 380), 34);     // 注入

  // 沉积层：整面覆盖，回刻时水平面消失
  const horizH = 0.14 * (1 - eio(kEtch));
  const kSpacerShow = kEtch > 0.35 ? 1 : 0;

  return (
    <AbsoluteFill>
      <Stage>
        <group position={[0, -0.50, 0]} scale={DEVSCALE}>
          {/* 器件：有栅极、栅氧，侧墙随回刻出现 */}
          <Device f={f} gates={3}
            k={{
              sub: 1, well: 1, gateox: 1, gate: 1,
              spacer: kSpacerShow * Math.max(0.4, eio(kEtch)),
              sd: kImp,
            }}
            hi={kHi > 0.4 ? "spacer" : null}/>

          {/* 沉积的整面 SiN（水平部分，回刻时变薄消失） */}
          {kDep > 0.01 && horizH > 0.01 && (
            <>
              {/* 保形覆盖：栅极之间的水平面 + 每个栅极的顶和两侧壁 */}
              {/* 水平面：栅极之间的空隙（含两端） */}
              {(() => {
                const gxs = gateXsOf(3);
                const seg = GEO.SUB_W / 3;
                // 每两个栅极之间 + 两端
                const spans: [number, number][] = [];
                spans.push([-GEO.SUB_W / 2, gxs[0] - GEO.GATE_W / 2]);
                for (let i = 1; i < gxs.length; i++) {
                  spans.push([gxs[i - 1] + GEO.GATE_W / 2, gxs[i] - GEO.GATE_W / 2]);
                }
                spans.push([gxs[gxs.length - 1] + GEO.GATE_W / 2, GEO.SUB_W / 2]);
                return spans.map(([x0, x1], si) => {
                  const w = x1 - x0;
                  if (w <= 0.02) return null;
                  return (
                    <RBox key={`h${si}`} w={w} h={horizH} d={GEO.DEPTH * 0.94}
                      x={(x0 + x1) / 2} y={horizH / 2}
                      mat="teal300" r={0.008} op={0.62 * kDep}/>
                  );
                });
              })()}
              {/* 每个栅极：顶膜 + 左右侧壁膜 */}
              {gateXsOf(3).map((gx, gi) => (
                <group key={`g${gi}`}>
                  {/* 顶膜 */}
                  <RBox w={GEO.GATE_W + 0.26} h={horizH} d={GEO.DEPTH * 0.94}
                    x={gx} y={0.05 + GEO.GATE_H + horizH / 2}
                    mat="teal300" r={0.010} op={0.62 * kDep}/>
                  {/* 左右侧壁 */}
                  {[-1, 1].map((sgn, si) => (
                    <RBox key={si} w={0.14} h={GEO.GATE_H} d={GEO.DEPTH * 0.94}
                      x={gx + sgn * (GEO.GATE_W / 2 + 0.07)}
                      y={0.05 + GEO.GATE_H / 2}
                      mat="teal300" r={0.008} op={0.62 * kDep}/>
                  ))}
                </group>
              ))}
            </>
          )}

          {/* 回刻离子 */}
          <IonRain f={f} from={2.0} to={1.05} count={44} spanX={GEO.SUB_W * 0.92} spanZ={GEO.DEPTH * 0.8}
            color={C.teal300}
            on={kEtch > 0.05 && kEtch < 0.96 ? 0.88 : 0}/>

          {/* 注入（被侧墙挡在外侧） */}
          <IonRain f={f} from={1.9} to={0.25} count={20} spanX={GEO.SUB_W * 0.8} spanZ={GEO.DEPTH * 0.75}
            color={C.green500} on={kImp}/>
        </group>
      </Stage>

      <Title a="侧墙 Spacer" b="宽度 = 沉积厚度" k={kDep} color={C.teal300}/>
      <Note a="各向异性回刻" b="竖直刻得快，水平几乎不刻" k={kEtch} color={C.teal300}/>
      <Steps items={[
        ["① 整面沉积", kDep], ["② 回刻", kEtch],
        ["③ 只剩侧壁", kHi], ["④ 注入源漏", kImp],
      ]}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   08 自对准：左右对比（都用同一个 Device）
   ============================================================ */
export const P08SelfAlign: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return L.start + Math.round(r * L.dur);
  };
  const sp = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  // 左面板：两次光刻（① 浅结 ② 主结）
  const lLit1 = seg(f, at(1, 0.21), 14);
  const lLDD = seg(f, at(1, 0.38), 18);
  const lSpacer = seg(f, at(1, 0.59), 16);
  const lLit2 = seg(f, at(1, 0.75), 14);
  const lMain = seg(f, at(1, 0.86), 18);
  const lErr = seg(f, at(2, 0.33), 20);
  const lGap = seg(f, at(2, 0.84), 16);

  // 右面板：一次光刻 + 自对准
  const rLit = seg(f, at(3, 0.12), 16);
  const rImp = seg(f, at(3, 0.55), 24);
  const rShadow = seg(f, at(3, 0.80), 20);
  const rWin = seg(f, at(4, 0.64), 20);

  const kL = seg(f, at(0, 0.00), 18);
  const fadeL = seg(f, at(4, 0.85), 20);

  return (
    <AbsoluteFill>
      <Stage cam={{position: [0, 2.20, 9.60], fov: 32}}>
        {/* ===== 左：传统（两次光刻） ===== */}
        <group position={[-2.35, -0.55, 0]} scale={0.52}>
          <Device f={f} gates={1}
            k={{sub: 1, well: 1, gateox: 1, gate: kL,
               spacer: lSpacer, sd: Math.max(lLDD, lMain)}}
            subOp={0.55}/>
          {/* 浅结（贴着栅极） */}
          {lLDD > 0.01 && (
            <group>
              {[-1, 1].map((sgn, i2) => (
                <RBox key={i2} w={0.45} h={0.10} d={GEO.DEPTH * 0.8}
                  x={sgn * (GEO.GATE_W / 2 + 0.22)} y={0.08}
                  mat="nPlus" r={0.01} op={0.85 * lLDD}/>
              ))}
            </group>
          )}
          {/* 主结（侧墙外侧，更深） */}
          {lMain > 0.01 && (
            <group>
              {[-1, 1].map((sgn, i2) => (
                <RBox key={i2} w={0.85} h={0.20} d={GEO.DEPTH * 0.8}
                  x={sgn * (GEO.GATE_W / 2 + 0.62)} y={0.13}
                  mat="nPlus" r={0.01} op={0.9 * lMain}/>
              ))}
            </group>
          )}
          {/* 错位：主结与浅结之间出现缺口 */}
          {lGap > 0.01 && (
            <group>
              {[-1, 1].map((sgn, i2) => (
                <mesh key={i2} position={[sgn * (GEO.GATE_W / 2 + 0.44), 0.14, 0]}>
                  <boxGeometry args={[0.12, 0.22, GEO.DEPTH * 0.82]}/>
                  <meshBasicMaterial color={C.bad} toneMapped={false}
                    transparent opacity={0.75 * lGap}/>
                </mesh>
              ))}
            </group>
          )}
          {/* 第一个掩模（宽的） */}
          {lLit1 > 0.01 && lSpacer < 0.5 && (
            <RBox w={1.9} h={0.05} d={1.5} y={0.90}
              mat="gray700" r={0.01} op={0.7 * lLit1 * (1 - lSpacer * 2)}/>
          )}
          {/* 第二个掩模（靠外的） */}
          {lLit2 > 0.01 && (
            <group>
              {[-1, 1].map((sgn, i2) => (
                <RBox key={i2} w={0.9} h={0.05} d={1.5}
                  x={sgn * (GEO.GATE_W / 2 + 0.66)} y={0.90}
                  mat="gray700" r={0.01} op={0.7 * lLit2}/>
              ))}
            </group>
          )}
        </group>

        {/* ===== 右：自对准（一次光刻） ===== */}
        <group position={[2.35, -0.55, 0]} scale={0.52}>
          <Device f={f} gates={1}
            k={{sub: 1, well: 1, gateox: 1, gate: Math.max(kL, rLit),
               spacer: Math.max(kL, rLit), sd: rImp}}
            hi={rShadow > 0.3 ? "spacer" : null}/>
          {/* 阴影锥：侧墙挡住离子 */}
          {rShadow > 0.01 && (
            <group>
              {[-1, 1].map((sgn, i2) => (
                <mesh key={i2}
                  position={[sgn * (GEO.GATE_W / 2 + 0.30), 0.36, 0]}>
                  <boxGeometry args={[0.55, 0.62, GEO.DEPTH * 0.7]}/>
                  <meshBasicMaterial color={C.ox} toneMapped={false}
                    transparent opacity={0.16 * rShadow} side={2}/>
                </mesh>
              ))}
            </group>
          )}
          {/* 边界线：由侧墙决定 */}
          {rWin > 0.01 && (
            <group>
              {[-1, 1].map((sgn, i2) => (
                <mesh key={i2}
                  position={[sgn * (GEO.GATE_W / 2 + 0.13), 0.30, 0]}>
                  <boxGeometry args={[0.014, 0.60, GEO.DEPTH * 0.9]}/>
                  <meshBasicMaterial color={C.ok} toneMapped={false}
                    transparent opacity={0.85 * rWin}/>
                </mesh>
              ))}
            </group>
          )}
        </group>
      </Stage>

      {/* 左右标签 */}
      <div style={{position: "absolute", left: 240, top: 118, fontFamily: F,
        opacity: kL * (1 - 0.7 * fadeL), textAlign: "center"}}>
        <div style={{fontSize: 23, color: C.bad, fontWeight: 700}}>传统：两次光刻</div>
        <div style={{fontSize: 19, color: UI.ink2, marginTop: 6}}>每次误差 ±5 nm</div>
      </div>
      <div style={{position: "absolute", right: 240, top: 118, fontFamily: F,
        opacity: kL, textAlign: "center"}}>
        <div style={{fontSize: 23, color: C.ok, fontWeight: 700}}>自对准：一次光刻</div>
        <div style={{fontSize: 19, color: UI.ink2, marginTop: 6}}>误差由侧墙厚度决定 ±1 nm</div>
      </div>

      <Steps items={[["① 两次光刻", lLit1], ["② 注浅结", lLDD],
        ["③ 做侧墙", lSpacer], ["④ 再光刻", lLit2], ["⑤ 注主结", lMain]]}
        accent={C.bad}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   09 退火
   ============================================================ */
export const P09Anneal: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return L.start + Math.round(r * L.dur);
  };
  const sp = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  // ① 注入完了，杂质在硅里（乱）
  const kImp = seg(f, at(0, 0.19), sp(0, 0.19, 0.40));
  // ② 放到格点上
  const kSnap = seg(f, at(1, 0.11), sp(1, 0.11, 0.35));
  // ③ 温度一高（先升温，再扩散）
  const kHeat2 = seg(f, at(2, 0.0), sp(2, 0.0, 0.40));
  const kSpread = seg(f, at(2, 0.43), sp(2, 0.43, 0.75));

  // ④ 回滚 + 激光扫描
  const kRoll = seg(f, at(3, 0.00), 20);
  const scanStart = at(3, 0.40);
  const kScan = seg(f, scanStart, sp(3, 0.40, 0.75));
  // 升温 → 表面热辉光（"温度一高"这句必须有视觉）
  const hot = Math.max(eio(kHeat2), eio(kScan) * 0.8);
  // ⑤ 激活：变色（这是全片唯一一次硅片变色）
  const kAct = seg(f, at(4, 0.00), sp(4, 0.0, 0.75));

  // 激光位置：从右往左扫
  const scanT = kScan > 0.001 ? clamp(kScan) : 0;
  const scanX = 3.2 - scanT * 6.4;

  // 杂质点的"扩散位移"（糊掉时）
  const spread = eio(kSpread) * (1 - eio(kRoll));

  // 每个源漏区：左右各 12 个，纵向梯度（表面密、深处疏）
  const cells = gateXsOf(3);
  const sdX = cells.map((cx) => cx - sdOffset(3));   // 每个器件的源侧

  return (
    <AbsoluteFill>
      <Stage cam={{position: [0, 2.6, 11.4], fov: 30}}>
        <group position={[0, -0.50, 0]} scale={0.74}>
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1}}
            subOp={0.45}
            hi={kAct > 0.3 ? "sd" : null}/>

          {/* 激活后：源漏区叠一层"激活色"（n 型变深青绿） */}
          {kAct > 0.01 && (
            <group>
              {cells.map((cx, i2) => (
                <group key={i2}>
                  {[-1, 1].map((sgn, i3) => (
                    <RBox key={i3} w={0.52} h={0.22} d={GEO.DEPTH * 0.86}
                      x={cx + sgn * sdOffset(3)} y={0.12}
                      mat="nPlus" r={0.01} op={0.55 * eio(kAct)}/>
                  ))}
                </group>
              ))}
            </group>
          )}

          {/* 杂质点：左右均匀，退火后吸附到格点，扩散时变大变淡（"糊"） */}
          {kImp > 0.01 && (
            <group>
              {cells.map((cx, ci) => (
                <group key={ci}>
                  {[-1, 1].map((sgn, si) => (
                    <group key={si}>
                      {Array.from({length: 16}).map((_, pi) => {
                        // 纵向 4 层：7/4/3/2（表面密、深处疏）
                        const layer = pi < 7 ? 0 : pi < 11 ? 1 : pi < 14 ? 2 : 3;
                        const inLayer = pi < 7 ? pi : pi < 11 ? pi - 7 : pi < 14 ? pi - 11 : pi - 14;
                        const cnt = layer === 0 ? 7 : layer === 1 ? 4 : layer === 2 ? 3 : 2;
                        const jx = (inLayer / Math.max(1, cnt - 1) - 0.5) * 0.46;
                        const baseX = cx + sgn * sdOffset(3) + jx;
                        const baseY = 0.055 + layer * 0.052;
                        // 抖动：扩散时幅度加大（"乱")
                        const jit = Math.sin(f * 0.09 + pi * 3.1) * (0.010 + 0.055 * spread);
                        const jitY = Math.cos(f * 0.07 + pi * 1.7) * (0.008 + 0.045 * spread);
                        return (
                          <mesh key={pi}
                            position={[baseX + jit, baseY + jitY, -0.35 + (pi % 4) * 0.22]}>
                            <sphereGeometry args={[0.048, 10, 10]}/>
                            <meshBasicMaterial color="#F0DC96" toneMapped={false}
                              transparent
                              opacity={0.95 * kImp * (1 - 0.45 * spread) * (1 - 0.3 * eio(kAct))}/>
                          </mesh>
                        );
                      })}
                    </group>
                  ))}
                </group>
              ))}
            </group>
          )}

          {/* 结深边界线：扩散时下移 + 变糊（三层叠加） */}
          {kImp > 0.3 && (
            <group>
              {cells.map((cx, ci) => (
                <group key={ci}>
                  {[-1, 1].map((sgn, si) => {
                    const baseDepth = 0.16;
                    const depth = baseDepth + 0.12 * spread;
                    return (
                      <group key={si}>
                        {[0, 1, 2].map((li) => (
                          <mesh key={li}
                            position={[cx + sgn * sdOffset(3), 0.055 + depth * (0.6 + li * 0.2), 0]}>
                            <boxGeometry args={[0.52, 0.012, GEO.DEPTH * 0.84]}/>
                            <meshBasicMaterial color="#E8D27A" toneMapped={false}
                              transparent opacity={(0.5 - li * 0.14) * (1 - Math.min(1, spread * 1.4))}/>
                          </mesh>
                        ))}
                      </group>
                    );
                  })}
                </group>
              ))}
            </group>
          )}

          {/* 热辉光：包住器件的半透橙雾（"温度一高"的视觉证据，不受遮挡） */}
          {hot > 0.01 && (
            <group>
              <mesh position={[0, 0.42, 0]}>
                <boxGeometry args={[GEO.SUB_W * 1.02, 1.20, GEO.DEPTH * 1.02]}/>
                <meshBasicMaterial color="#E08A50" toneMapped={false}
                  transparent opacity={0.16 * hot} side={2}/>
              </mesh>
              {/* 表面高光 */}
              <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[GEO.SUB_W * 0.96, GEO.DEPTH * 0.92]}/>
                <meshBasicMaterial color="#FFB070" toneMapped={false}
                  transparent opacity={0.34 * hot}/>
              </mesh>
            </group>
          )}

          {/* 激光：光柱 + 横扫的光带（扫到哪，哪就变色） */}
          {kScan > 0.01 && (
            <group>
              <mesh position={[scanX, 1.35, 0]}>
                <cylinderGeometry args={[0.34, 0.26, 1.55, 24, 1, true]}/>
                <meshBasicMaterial color="#F2D98C" toneMapped={false}
                  transparent opacity={0.30}/>
              </mesh>
              <mesh position={[scanX, 1.35, 0]}>
                <cylinderGeometry args={[0.12, 0.09, 1.55, 16]}/>
                <meshBasicMaterial color="#FFF6D8" toneMapped={false}
                  transparent opacity={0.85}/>
              </mesh>
              <mesh position={[scanX, 0.245, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.50, GEO.DEPTH * 0.92]}/>
                <meshBasicMaterial color="#FFE9A8" toneMapped={false}
                  transparent opacity={0.75}/>
              </mesh>
            </group>
          )}
        </group>
      </Stage>

      <Title a="激光退火" b={kAct > 0.3 ? "激活完成" : "1300 ℃ 只维持毫秒"}
        k={kScan} color={kAct > 0.3 ? C.ok : C.warn}/>

      {/* 温度读数：随升温/激光变化 */}
      {hot > 0.01 && (
        <div style={{position: "absolute", right: 110, top: 118, fontFamily: F,
          opacity: hot, textAlign: "right"}}>
          <div style={{fontSize: 22, color: C.warn}}>表面温度</div>
          <div style={{fontSize: 46, color: "#fff", fontWeight: 800,
            fontVariantNumeric: "tabular-nums"}}>
            {Math.round(1000 + 300 * Math.max(eio(kHeat2), eio(kScan)))} ℃
          </div>
          <div style={{fontSize: 19, color: UI.ink2, marginTop: 4}}>
            {kScan > 0.05 ? "维持 1 毫秒" : "炉管退火"}
          </div>
        </div>
      )}

      {/* 结深对比 */}
      {kAct > 0.4 && (
        <div style={{position: "absolute", left: 108, bottom: 250, fontFamily: F,
          opacity: kAct, fontSize: 22, color: C.ok,
          background: "rgba(0,0,0,0.72)", padding: "10px 18px", borderRadius: 8}}>
          激活了，结深几乎不变
        </div>
      )}
    </AbsoluteFill>
  );
};

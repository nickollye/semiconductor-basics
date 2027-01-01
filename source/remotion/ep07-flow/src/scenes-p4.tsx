import React from "react";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg} from "./motion";
import {M, C, UI} from "./design";
import {RBox, Cyl, Lights, BG} from "./three-scene";
import {IonRain, Flow, pulse} from "./anim";
import {Device, STAGE, GEO, gateXsOf, sdOffset, segOf} from "./device";
import {InterconnectStack, CmpPad} from "./beol";

const Stage: React.FC<{
  children: React.ReactNode;
  cam?: {position: [number, number, number]; fov: number};
  bg?: string;
}> = ({children, cam = {position: [0, 2.6, 11.4], fov: 30}, bg = "#1A1A1A"}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: cam.position, fov: cam.fov, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

const Title: React.FC<{a: string; b?: string; k: number; color?: string}> = ({
  a, b, k, color = C.copper,
}) => (
  <div style={{position: "absolute", left: 108, top: 108, fontFamily: F, opacity: k}}>
    <div style={{fontSize: 23, color, letterSpacing: 4}}>{a}</div>
    {b && <div style={{fontSize: 40, color: "#fff", fontWeight: 800, marginTop: 6}}>{b}</div>}
  </div>
);

const Note: React.FC<{a: string; b?: string; k: number; color?: string}> = ({
  a, b, k, color = C.teal300,
}) => (
  <div style={{position: "absolute", right: 108, top: 108, fontFamily: F,
    opacity: k, textAlign: "right"}}>
    <div style={{fontSize: 23, color, letterSpacing: 3}}>{a}</div>
    {b && <div style={{fontSize: 21, color: UI.ink2, marginTop: 8}}>{b}</div>}
  </div>
);

const Steps: React.FC<{items: [string, number][]; accent?: string}> = ({
  items, accent = C.copper,
}) => (
  <div style={{position: "absolute", left: 0, right: 0, bottom: 180,
    display: "flex", justifyContent: "center", gap: 20, fontFamily: F}}>
    {items.map(([t, k], i) => (
      <div key={i} style={{
        fontSize: 22, padding: "9px 20px", borderRadius: 10,
        color: k > 0.45 ? "#fff" : UI.ink3,
        background: k > 0.45 ? "rgba(200,118,58,0.22)" : "rgba(255,255,255,0.045)",
        border: `1px solid ${k > 0.45 ? accent : "rgba(255,255,255,0.09)"}`,
      }}>{t}</div>
    ))}
  </div>
);

/* ============================================================
   10 后道总览：同一个器件 + 金属层逐层长出
   ============================================================ */
export const P10Beol: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  const kDev = seg(f, b(0, 6), 20);
  // 六层逐层长：第 2 句起，均匀铺到幕末
  const layStart = b(1, 60);
  const laySpan = Math.max(120, dur - layStart - 40);
  const kLayers = Array.from({length: 7}).map((_, i) =>
    seg(f, layStart + (laySpan / 7) * i, 22)
  );

  // 器件区中心（钨塞位置）
  const cells = gateXsOf(3);

  return (
    <AbsoluteFill>
      <Stage cam={{position: [0, 1.4, 14.2], fov: 30}}>
        <group position={[0, -1.15, 0]} scale={0.86}>
          {/* 器件层 */}
          <Device f={f} gates={3}
            k={{sub: kDev, well: kDev, sti: kDev, gateox: kDev, gate: kDev,
               spacer: kDev, sd: kDev, ild: kDev}}/>
          {/* 塔式互连：钨塞 → M1 → V1 → M2 → … → 顶层 → 钝化 */}
          <InterconnectStack f={f} k={kLayers} cellXs={cells} hi={-1}/>
        </group>
      </Stage>

      <Title a="后道 BEOL" b="把器件连成电路" k={kDev} color={C.cuMid}/>
      <Note a="水平走线 + 竖直通孔" b="越往上越粗" k={kLayers[2]} color={C.cuLight}/>
      <Steps items={[["① 器件是孤岛", kDev], ["② 逐层互连", kLayers[3]],
        ["③ 顶层供电", kLayers[5]]]}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   11 接触孔：打孔 → 阻挡层 → 填钨 → CMP
   ============================================================ */
export const P11Contact: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  const kHole = seg(f, b(0, 6), 22);
  const kBar = seg(f, b(1, 70), 20);
  const kW = seg(f, b(2, 120), 24);
  const kCmp = seg(f, b(3, 200), 20);

  return (
    <AbsoluteFill>
      <Stage cam={{position: [0, 2.6, 11.4], fov: 30}}>
        <group position={[0, -0.50, 0]} scale={0.74}>
          {/* 器件 + ILD（没有金属层） */}
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1, ild: 1}}/>

          {/* 接触孔：落在源漏上（按 Device 的栅极坐标推） */}
          {gateXsOf(3).map((gx) => gx - sdOffset(3)).map((px, i) => (
            <group key={i} position={[px, 0, 0]}>
              {/* 孔洞 */}
              {kHole > 0.01 && (
                <>
                  {/* 孔洞：黑色，从上往下延伸 */}
                  <mesh position={[0, 0.75 - 0.43 * kHole, 0]}>
                    <cylinderGeometry args={[0.24, 0.24, 0.86 * kHole, 18]}/>
                    <meshBasicMaterial color="#000000" toneMapped={false}/>
                  </mesh>
                  {/* 孔口边缘高光 */}
                  <mesh position={[0, 0.775, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[0.24, 0.29, 24]}/>
                    <meshBasicMaterial color={C.blue300} toneMapped={false}
                      transparent opacity={0.55 * kHole} side={2}/>
                  </mesh>
                </>
              )}
              {/* 阻挡层 */}
              {kBar > 0.01 && (
                <mesh position={[0, 0.45, 0]}>
                  <cylinderGeometry args={[0.26, 0.26, 0.86, 16, 1, true]}/>
                  <meshStandardMaterial color="#6D4C41" metalness={0.5} roughness={0.45}
                    transparent opacity={0.85 * kBar} side={2}/>
                </mesh>
              )}
              {/* 填钨 */}
              {kW > 0.01 && (
                <mesh position={[0, 0.02 + 0.43 * kW, 0]}>
                  <cylinderGeometry args={[0.22, 0.22, 0.86 * kW, 16]}/>
                  <meshStandardMaterial color={C.blueGray400} metalness={0.85} roughness={0.26}/>
                </mesh>
              )}
            </group>
          ))}

          {/* CMP 磨盘（全片共用组件）：压下来 → 旋转磨平 → 带屑飞出 */}
          {kCmp > 0.01 && (
            <>
              <CmpPad f={f} r={2.05} y={1.05 - 0.22 * Math.min(1, kCmp * 2)} kDone={kCmp} dir={1}/>
              {/* 磨削火花：盘缘向外飞溅 */}
              {kCmp > 0.2 && kCmp < 0.8 && Array.from({length: 18}).map((_, i2) => {
                const t = ((f * 0.028 + i2 / 18) % 1);
                const ang = (i2 / 18) * Math.PI * 2;
                const rr = 2.05 * (0.9 + t * 0.6);
                return (
                  <mesh key={i2}
                    position={[Math.cos(ang) * rr, 0.92 - t * 0.22, Math.sin(ang) * rr * 0.6]}>
                    <sphereGeometry args={[0.038, 6, 6]}/>
                    <meshBasicMaterial color="#F0C080" toneMapped={false}
                      transparent opacity={0.9 * (1 - t) * (1 - Math.abs(kCmp - 0.5) * 2)}/>
                  </mesh>
                );
              })}
              {/* 被磨掉那一层的"消失"：顶面铜线逐渐齐平 */}
              <mesh position={[0, 0.845, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[6.4, 1.6]}/>
                <meshBasicMaterial color={C.cuLight} toneMapped={false}
                  transparent opacity={0.55 * Math.min(1, kCmp * 1.6) * (1 - eio(kCmp) * 0.35)}/>
              </mesh>
            </>
          )}
        </group>
      </Stage>

      <Title a="接触孔" b="20 nm" k={kHole} color={C.blue300}/>
      <Note a="填钨 · CMP" b="刻偏 3 nm 就废" k={kW} color={C.blueGray300}/>
      <Steps items={[["① 刻孔", kHole], ["② 铺阻挡层", kBar], ["③ 填钨", kW], ["④ CMP", kCmp]]}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   12 大马士革：多层（M1/M2/M3），不是只画一层
   每层：刻沟 → 铺阻挡 → 电镀铜 → CMP
   ============================================================ */
export const P12Damascene: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return L.start + Math.round(r * L.dur);
  };
  const sp = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  // 八句：①换铜 ②抗电迁移 ③刻不掉 ④刻沟 ⑤阻挡层 ⑥电镀 ⑦CMP ⑧叠塔
  const kCu = seg(f, at(0, 0.0), sp(0, 0, 0.8));
  const kEM = seg(f, at(1, 0.12), sp(1, 0.12, 0.8));
  const kEtchFail = seg(f, at(2, 0.23), sp(2, 0.23, 0.9));
  const kTrench = seg(f, at(3, 0.35), sp(3, 0.35, 1.0));
  const kBarrier = seg(f, at(4, 0.10), sp(4, 0.10, 1.0));
  const kPlate = seg(f, at(5, 0.0), sp(5, 0.0, 0.70));
  const kOver = seg(f, at(5, 0.70), sp(5, 0.70, 1.0));
  const kCmp = seg(f, at(6, 0.0), sp(6, 0.0, 0.75));
  // 第八句：叠塔
  const stackStart = at(7, 0.0);
  const stackSpan = sp(7, 0.0, 0.78);
  const kStack = Array.from({length: 7}).map((_, i) =>
    seg(f, stackStart + (stackSpan / 7) * i, Math.max(8, stackSpan / 5))
  );

  const cells = gateXsOf(3);
  const flat = eio(kCmp);
  const cellXs = cells.map((cx) => cx - sdOffset(3));

  return (
    <AbsoluteFill>
      <Stage cam={
        kStack[1] > 0.05
          ? {position: [0, 1.4, 14.2], fov: 30}     // 与 10 幕完全相同
          : {position: [0, 2.6, 11.4], fov: 30}
      }>
        <group position={[0, -1.15, 0]} scale={kStack[1] > 0.05 ? 0.86 : 0.74}>
          {/* 器件层 */}
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1, ild: 1}}/>

          {/* ===== 前七句：单层（M1）的大马士革五步 ===== */}
          {kEtchFail > 0.01 && kTrench < 0.4 && (
            <group position={[0, 1.35, 0]}>
              {/* 铝/铜一整块，被离子打但刻不动 */}
              <RBox w={5.6} h={0.30} d={1.6} mat={kCu > 0.5 ? "copper" : "aluminum"} r={0.01}
                op={kEtchFail}/>
              <IonRain f={f} from={2.4} to={1.55} count={30} spanX={5.2} spanZ={1.4}
                color={C.bad} on={kEtchFail * (1 - kTrench * 2)}/>
            </group>
          )}

          {/* 刻沟 + 填铜（一层） */}
          {kTrench > 0.01 && kStack[1] < 0.2 && (
            <group>
              {/* 介质：一整块（沟槽从上面挖下去） */}
              <RBox w={6.6} h={0.34} d={GEO.DEPTH * 0.84} y={1.01}
                mat="ild" r={0.01} op={0.34 * kTrench}/>
              {/* 六条沟：每条宽 0.48，位置对齐 6 个源漏 */}
              {cellXs.map((cx, i2) => (
                <group key={i2}>
                  {/* 沟槽（暗槽） */}
                  <mesh position={[cx, 0.92, 0]}>
                    <boxGeometry args={[0.48, 0.26 * eio(kTrench), GEO.DEPTH * 0.84]}/>
                    <meshBasicMaterial color="#8a97a8" toneMapped={false}
                      transparent opacity={0.55}/>
                  </mesh>
                  {/* 阻挡层（沟壁） */}
                  {kBarrier > 0.01 && (
                    <RBox w={0.50} h={0.24} d={GEO.DEPTH * 0.80}
                      x={cx} y={0.92} mat="barrier" r={0.01}
                      op={0.35 * kBarrier}/>
                  )}
                  {/* 铜：从沟底往上长 */}
                  {kPlate > 0.01 && (
                    <RBox w={0.44} h={0.24 * eio(kPlate)} d={GEO.DEPTH * 0.80}
                      x={cx} y={0.82 + (0.24 * eio(kPlate)) / 2}
                      mat="copper" r={0.008}/>
                  )}
                </group>
              ))}
              {/* 溢出铜（CMP 磨掉） */}
              {kOver > 0.01 && flat < 0.98 && (
                <RBox w={6.4} h={0.10 * (1 - flat)} d={GEO.DEPTH * 0.86}
                  y={1.18 + 0.05 * (1 - flat)}
                  mat="copperHi" r={0.01}/>
              )}
              {/* CMP 磨盘（全片共用组件）*/}
              {kCmp > 0.01 && (
                <CmpPad f={f} r={1.65} y={1.42} kDone={kCmp} dir={-1}/>
              )}
            </group>
          )}

          {/* ===== 第八句：叠成塔（横条 6→3→2→1，介质宽度恒定） ===== */}
          {kStack[1] > 0.02 && (
            <group position={[0, 0.02, 0]}>
              <InterconnectStack f={f} k={kStack} cellXs={cellXs} hi={-1}
                showILD={true}/>
            </group>
          )}
        </group>
      </Stage>

      <Title a="大马士革" b="先挖沟，再填铜" k={kTrench} color={C.cuMid}/>
      <Note a="铜刻不掉" b="氯化物不挥发" k={kEtchFail} color={C.bad}/>

      <Steps items={[
        ["① 换铜", kCu], ["② 刻沟", kTrench], ["③ 阻挡层", kBarrier],
        ["④ 电镀铜", kPlate], ["⑤ CMP", kCmp], ["⑥ 叠塔", kStack[2]],
      ]} accent={C.cuMid}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   13 CMP：磨头绕 y 轴旋转，贴着表面走，只磨高点
   ============================================================ */
export const P13Cmp: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const b = (i: number, dflt: number) => beats[i] ?? dflt;
  const kFocus = seg(f, b(1, 20), 20);
  const kGrind = seg(f, b(2, 90), 46);
  const kDone = seg(f, b(3, 180), 22);

  const flat = eio(kGrind);
  const bump = 1 - flat;

  // 与 Device 对齐：ILD 顶 = 0.72，overburden 厚 0.22
  const ILD_TOP = 0.84;
  const OVER = 0.26;
  const surfY = ILD_TOP + OVER * bump;
  const spin = f * 9;

  return (
    <AbsoluteFill>
      <Stage cam={{position: [0, 2.6, 11.4], fov: 30}}>
        <group position={[0, -0.50, 0]} scale={0.74}>
          {/* 器件 + ILD（Device 自带） */}
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1, ild: 1}}/>

          {/* 沟槽里的铜：磨之前高低不一（起伏），磨之后齐平 */}
          {gateXsOf(3).map((gx, i) => (
            <group key={`cu${i}`}>
              {[-1, 1].map((sgn, si) => {
                const bumpH = 0.06 + 0.14 * (1 - eio(kDone));   // 磨前高出 0.06–0.20
                const bumpY = ILD_TOP + bumpH / 2 - 0.02;
                return (
                  <RBox key={si} w={0.34} h={bumpH} d={GEO.DEPTH * 0.86}
                    x={gx + sgn * sdOffset(3)} y={bumpY}
                    mat="copperHi" r={0.006}/>
                );
              })}
            </group>
          ))}
          {/* overburden 铜：磨掉的就是这层（铺满整个表面） */}
          {bump > 0.02 && (
            <RBox w={GEO.SUB_W * 0.98} h={OVER * bump} d={GEO.DEPTH * 0.94}
              y={ILD_TOP + (OVER * bump) / 2} mat="copperHi" r={0.006}/>
          )}

          {/* 焦平面：贴着"目标平面"（ILD 顶），上下 ±窗口 */}
          {kFocus > 0.01 && (
            <group position={[0, ILD_TOP, 0]}>
              <mesh>
                <boxGeometry args={[4.6, 0.005, 1.74]}/>
                <meshStandardMaterial color={C.green500} emissive={C.green500}
                  emissiveIntensity={1.4} transparent opacity={0.85 * kFocus}/>
              </mesh>
              {[0.075, -0.075].map((dy, i) => (
                <mesh key={i} position={[0, dy, 0]}>
                  <boxGeometry args={[4.6, 0.0025, 1.74]}/>
                  <meshStandardMaterial color={C.green500} transparent opacity={0.28 * kFocus}/>
                </mesh>
              ))}
            </group>
          )}

          {/* CMP 磨盘（全片共用组件，贴着当前表面）*/}
          {kGrind > 0.01 && (
            <CmpPad f={f} r={1.05} y={surfY + 0.075} kDone={kDone} dir={1}/>
          )}

          {/* 浆料粒子 */}
          {kGrind > 0.05 && Array.from({length: 16}).map((_, i) => {
            const t = ((f * 0.02 + i / 16) % 1);
            return (
              <mesh key={i} position={[-2.0 + t * 4.0, surfY + 0.012, ((i % 5) - 2) * 0.30]}>
                <sphereGeometry args={[0.038, 8, 8]}/>
                <meshStandardMaterial color={C.teal300} emissive={C.teal300}
                  emissiveIntensity={1.8} transparent opacity={0.72 * kGrind}/>
              </mesh>
            );
          })}
        </group>
      </Stage>

      <Title a="焦深窗口" b="只剩 50 nm" k={kFocus} color={C.green500}/>
      <Note a="CMP" b="只磨高点" k={kGrind} color={C.copper}/>
      <Steps items={[["① 起伏穿出窗口", kFocus], ["② 磨头下压旋转", kGrind], ["③ 回到窗口内", kDone]]}
        accent={C.green500}/>
    </AbsoluteFill>
  );
};

/* ============================================================
   14 测试与封装
   ============================================================ */
export const P14Pack: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const {width, height} = useVideoConfig();
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return L.start + Math.round(r * L.dur);
  };
  const sp = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  const kWafer = seg(f, at(0, 0.00), 18);
  const kGrid = seg(f, at(0, 0.35), 24);
  // 探针：下压 → 闪绿 → 抬起 → 平移
  const pDown1 = seg(f, at(1, 0.08), 10);
  const pPass1 = seg(f, at(1, 0.22), 10);
  const pUp1 = seg(f, at(1, 0.36), 10);
  const pMove = seg(f, at(1, 0.48), 16);
  const pDown2 = seg(f, at(1, 0.66), 10);
  const kRed = seg(f, at(1, 0.80), 20);       // 坏的标红
  // 划片
  const kThin = seg(f, at(2, 0.00), sp(2, 0.0, 0.55));
  const kDice = seg(f, at(2, 0.55), sp(2, 0.55, 1.0));
  // 贴装（硬切：晶圆消失）
  const kMount = seg(f, at(3, 0.00), sp(3, 0.0, 0.30));
  const kUnder = seg(f, at(3, 0.30), sp(3, 0.30, 0.55));
  const kIHS = seg(f, at(3, 0.55), sp(3, 0.55, 0.80));
  const kLGA = seg(f, at(3, 0.80), sp(3, 0.80, 1.0));
  // 成品特写
  const kFinal = seg(f, at(4, 0.00), 20);

  // 晶圆在"贴装"那句之前完全消失
  const waferGone = f >= at(3, 0.0) - 2;
  // 探针位置：从 die A 平移到 die B
  const probeX = -0.9 + 1.2 * eio(pMove);
  const probeY = 1.5 - 0.45 * eio(pDown1) + 0.45 * eio(pUp1)
    - 0.45 * eio(pDown2);
  const probeOp = (f > at(2, 0.2)) ? Math.max(0, 1 - (f - at(2, 0.2)) / 14) : 1;

  // 坏 die 的坐标（固定几颗）
  const badDies: [number, number][] = [[-1, 1], [1, 0], [0, -1], [2, 1], [-2, -2]];

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{
          position: kMount > 0.01 ? [0, 1.9, 7.4] : [0, 4.2, 8.6],
          fov: 30, near: 0.1, far: 200,
        }}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        {/* ===== 前半：晶圆 + 测试（晶圆在贴装前消失） ===== */}
        {!waferGone && (
          <group position={[0, -0.85, 0]}>
            {/* 晶圆 */}
            <group rotation={[0, f * 0.006, 0]}>
              <mesh>
                <cylinderGeometry args={[2.3, 2.3, 0.10, 64]}/>
                <meshStandardMaterial color={C.siDark} metalness={0.35} roughness={0.48}
                  transparent opacity={kWafer}/>
              </mesh>
              <mesh position={[0, 0.052, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[2.3, 64]}/>
                <meshStandardMaterial color={C.siLight} metalness={0.45} roughness={0.36}
                  transparent opacity={kWafer}/>
              </mesh>
              {/* 缺口 */}
              <mesh position={[0, 0, 2.26]}>
                <boxGeometry args={[0.34, 0.11, 0.18]}/>
                <meshBasicMaterial color="#1A1A1A" toneMapped={false}/>
              </mesh>
            </group>

            {/* die 网格：一格一格的芯片 */}
            {kGrid > 0.01 && (
              <group>
                {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x, i2) => (
                  <mesh key={`v${i2}`} position={[x, 0.060, 0]}>
                    <boxGeometry args={[0.016, 0.010, 3.4 * eio(kGrid)]}/>
                    <meshBasicMaterial color="#3a4250" toneMapped={false}
                      transparent opacity={0.75 * kGrid}/>
                  </mesh>
                ))}
                {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((z, i2) => (
                  <mesh key={`h${i2}`} position={[0, 0.060, z]}>
                    <boxGeometry args={[3.4 * eio(kGrid), 0.010, 0.016]}/>
                    <meshBasicMaterial color="#3a4250" toneMapped={false}
                      transparent opacity={0.75 * kGrid}/>
                  </mesh>
                ))}
              </group>
            )}

            {/* 探针（测试头）：下压 → 抬起 → 平移 */}
            {probeOp > 0.01 && (
              <group position={[probeX, probeY + 0.3, 0]}>
                <RBox w={0.10} h={0.85} d={0.10} mat="aluminum" r={0.02} op={probeOp}/>
                <RBox w={0.55} h={0.10} d={0.45} y={0.50} mat="gray400" r={0.02} op={probeOp}/>
                <mesh position={[0, -0.45, 0]}>
                  <sphereGeometry args={[0.07, 10, 10]}/>
                  <meshBasicMaterial color={C.hi} toneMapped={false}
                    transparent opacity={probeOp}/>
                </mesh>
                {/* 测试通过的绿光 */}
                {pPass1 > 0.01 && (
                  <mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.22, 20]}/>
                    <meshBasicMaterial color={C.ok} toneMapped={false}
                      transparent opacity={0.7 * pPass1}/>
                  </mesh>
                )}
              </group>
            )}

            {/* 坏的 die：标红 */}
            {kRed > 0.01 && badDies.map(([bx, bz], i2) => {
              const kk = seg(f, at(1, 0.80) + i2 * 5, 12);
              if (kk <= 0.01) return null;
              return (
                <group key={i2} position={[bx * 0.6, 0.064, bz * 0.6]}>
                  <mesh rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.5 * kk, 0.5 * kk]}/>
                    <meshBasicMaterial color={C.bad} toneMapped={false}
                      transparent opacity={0.72 * kk}/>
                  </mesh>
                </group>
              );
            })}
          </group>
        )}

        {/* ===== 后半：封装（晶圆已消失） ===== */}
        {kMount > 0.01 && (
          <group position={[0, -0.55, 0]}>
            {/* 基板（绿色 PCB，长方形）*/}
            <RBox w={3.4} h={0.12} d={2.8} y={0.06} mat="green700" r={0.02} op={kMount}/>
            {/* 基板四角的金焊盘 */}
            {[[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].map(([px, pz], i2) => (
              <RBox key={i2} w={0.22} h={0.02} d={0.22} x={px} y={0.13} z={pz}
                mat="copperHi" r={0.005} op={kMount}/>
            ))}

            {/* 芯片（die）：翻面贴到基板中央 */}
            <group position={[0, 0.13 + 0.06 * eio(kMount), 0]}>
              <RBox w={1.5} h={0.11} d={1.5} mat="siliconTop" r={0.01} op={kMount}/>
              {/* 凸点（朝下）*/}
              {Array.from({length: 36}).map((_, i2) => {
                const gx = (i2 % 6) - 2.5, gz = Math.floor(i2 / 6) - 2.5;
                return (
                  <RBox key={i2} w={0.06} h={0.04} d={0.06}
                    x={gx * 0.22} y={-0.075} z={gz * 0.22}
                    mat="copperHi" r={0.005} op={kMount}/>
                );
              })}
            </group>

            {/* 底填胶：芯片周围挤出一圈 */}
            {kUnder > 0.01 && (
              <RBox w={1.5 + 0.5 * eio(kUnder)} h={0.05} d={1.5 + 0.5 * eio(kUnder)}
                y={0.155} mat="ild" r={0.02} op={0.55 * kUnder}/>
            )}

            {/* IHS 顶盖：外框下沉一级 + 中央凸起平台 */}
            {kIHS > 0.01 && (
              <group position={[0, 0.34, 0]}>
                {/* 外框（下沉的边） */}
                <RBox w={2.9} h={0.09} d={2.4} mat="aluminum" r={0.02} op={kIHS}/>
                {/* 中央凸起平台 */}
                <RBox w={2.0} h={0.10} d={1.6} y={0.085} mat="aluminum" r={0.03} op={kIHS}/>
                {/* 平台边缘的高光线（看出"两级"） */}
                <mesh position={[0, 0.135, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.96, 1.02, 4, 1, Math.PI / 4]}/>
                  <meshBasicMaterial color="#dfe8f2" toneMapped={false}
                    transparent opacity={0.5 * kIHS} side={2}/>
                </mesh>
                {/* 四角小圆角块（示意）*/}
                {[[-1.3, -1.05], [1.3, -1.05], [-1.3, 1.05], [1.3, 1.05]].map(([px, pz], i2) => (
                  <mesh key={i2} position={[px, 0.045, pz]}>
                    <boxGeometry args={[0.2, 0.04, 0.2]}/>
                    <meshStandardMaterial color={C.siLight} metalness={0.5} roughness={0.4}/>
                  </mesh>
                ))}
              </group>
            )}

            {/* LGA 触点阵列（底部金色触点，不是针脚）*/}
            {kLGA > 0.01 && (
              <group>
                {Array.from({length: 8}).map((_, ix) =>
                  Array.from({length: 6}).map((_, iz) => (
                    <RBox key={`${ix}-${iz}`} w={0.10} h={0.03} d={0.10}
                      x={-1.35 + ix * 0.34} y={-0.02} z={-0.95 + iz * 0.34}
                      mat="copperHi" r={0.005} op={kLGA}/>
                  ))
                )}
              </group>
            )}
          </group>
        )}
      </ThreeCanvas>

      <div style={{position: "absolute", left: 0, right: 0, bottom: 180,
        display: "flex", justifyContent: "center", gap: 22, fontFamily: F}}>
        {[["① 晶圆", kWafer], ["② 逐颗测试", pDown1], ["③ 划片", kDice],
          ["④ 贴装", kMount], ["⑤ 塑封", kUnder]].map(([t, k], i2) => (
          <div key={i2} style={{
            fontSize: 22, padding: "9px 20px", borderRadius: 10,
            color: (k as number) > 0.4 ? "#fff" : UI.ink3,
            background: (k as number) > 0.4 ? "rgba(143,196,204,0.18)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${(k as number) > 0.4 ? C.ox : "rgba(255,255,255,0.08)"}`,
          }}>{t}</div>
        ))}
      </div>

      {/* 良率读数 */}
      {kRed > 0.01 && (
        <div style={{position: "absolute", right: 110, top: 118, fontFamily: F,
          opacity: kRed, textAlign: "right"}}>
          <div style={{fontSize: 22, color: C.bad}}>良率</div>
          <div style={{fontSize: 42, color: "#fff", fontWeight: 800}}>
            {Math.round(85 * eio(kRed))}%
          </div>
        </div>
      )}

      {/* 成品标签 */}
      {kFinal > 0.01 && (
        <div style={{position: "absolute", left: 108, top: 118, fontFamily: F,
          opacity: kFinal}}>
          <div style={{fontSize: 22, color: C.ox, letterSpacing: 3}}>成品</div>
          <div style={{fontSize: 34, color: "#fff", fontWeight: 800, marginTop: 4}}>
            封装好的处理器
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================
   15 收束：回到同一个器件，三个要点
   ============================================================ */
export const P15End: React.FC<{f: number; dur: number; beats: number[]; lines?: {start:number;dur:number}[]}> = ({f, dur, beats, lines = []}) => {
  const at = (i: number, r: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return L.start + Math.round(r * L.dur);
  };
  const sp = (i: number, r0: number, r1: number) => {
    const L = lines[i] ?? {start: beats[i] ?? 0, dur: 90};
    return Math.max(3, Math.round((r1 - r0) * L.dur));
  };

  const k1 = seg(f, at(0, 0.0), sp(0, 0.0, 0.8));      // 前道造进硅里
  const k2 = seg(f, at(1, 0.28), sp(1, 0.28, 0.9));    // 450℃ 墙
  const k3 = seg(f, at(2, 0.40), sp(2, 0.40, 0.7));    // 自对准
  const k4 = seg(f, at(3, 0.10), sp(3, 0.10, 0.8));    // 反过来做
  const k5 = seg(f, at(4, 0.30), sp(4, 0.30, 0.9));    // 五个动作

  // 互连层：随第一句一起"长满"（和 10 幕同一形态）
  const kStack = Array.from({length: 7}).map((_, i) =>
    seg(f, at(0, 0.0) + 6 + i * 5, 18)
  );
  const cells = gateXsOf(3);
  const cellXs = cells.map((cx) => cx - sdOffset(3));

  return (
    <AbsoluteFill>
      <Stage cam={
        k5 > 0.1
          ? {position: [0, 2.4, 16.0], fov: 30}
          : {position: [0, 1.4, 14.2], fov: 30}
      }>
        <group position={[0, -1.15, 0]} scale={k5 > 0.1 ? 0.80 : 0.86}>
          {/* 器件层 */}
          <Device f={f} gates={3}
            k={{sub: k1, well: k1, sti: k1, gateox: k1, gate: k1,
               spacer: k1, sd: k1, ild: k1}}
            hi={k3 > 0.3 ? "spacer" : null}/>

          {/* 塔式互连：与 10 / 12 幕完全相同 */}
          <InterconnectStack f={f} k={kStack} cellXs={cellXs} hi={-1} showILD/>

          {/* 450℃ 的墙：插在器件和互连之间 */}
          {k2 > 0.01 && (
            <group>
              <mesh position={[0, 0.95, 0]}>
                <boxGeometry args={[7.0, 0.05 * eio(k2), 1.9]}/>
                <meshBasicMaterial color={C.bad} toneMapped={false}
                  transparent opacity={0.85 * k2}/>
              </mesh>
              {/* 墙的两端光边 */}
              {[-3.5, 3.5].map((px, i2) => (
                <mesh key={i2} position={[px, 0.95, 0]}>
                  <boxGeometry args={[0.06, 0.05 * eio(k2), 1.9]}/>
                  <meshBasicMaterial color="#e08070" toneMapped={false}
                    transparent opacity={0.9 * k2}/>
                </mesh>
              ))}
            </group>
          )}

          {/* 自对准：离子雨 */}
          {k3 > 0.02 && k4 < 0.5 && (
            <IonRain f={f} from={3.0} to={1.2} count={22}
              spanX={6.0} spanZ={1.5} color={C.ox} on={k3}/>
          )}

          {/* 反过来做：沟槽闪光 */}
          {k4 > 0.05 && cellXs.map((cx, i2) => (
            <mesh key={i2} position={[cx, 1.05, 0]}>
              <boxGeometry args={[0.5, 0.08, 1.5]}/>
              <meshBasicMaterial color={C.cuLight} toneMapped={false}
                transparent opacity={Math.abs(Math.sin(f * 0.12 + i2)) * 0.75 * k4}/>
            </mesh>
          ))}
        </group>
      </Stage>

      {/* 五个基本动作 */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 176,
        display: "flex", justifyContent: "center", gap: 18, fontFamily: F}}>
        {[["氧化", C.ox], ["光刻", "#C6A45A"], ["刻蚀", C.warn],
          ["掺杂", C.nArea], ["沉积", C.cuMid]].map(([t, col], i2) => {
          const kk = seg(f, at(4, 0.30) + i2 * 8, 10);
          return (
            <div key={i2} style={{
              fontSize: 21, padding: "9px 20px", borderRadius: 10,
              color: kk > 0.4 ? "#fff" : "#5f6773",
              background: kk > 0.4 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.03)",
              border: `1px solid ${kk > 0.4 ? col as string : "rgba(255,255,255,0.08)"}`,
              transform: `translateY(${(1 - kk) * 8}px)`,
            }}>{t as string}</div>
          );
        })}
      </div>

      {/* 三个要点 */}
      <div style={{position: "absolute", left: 0, right: 0, top: 130,
        display: "flex", justifyContent: "center", gap: 26, fontFamily: F}}>
        {[
          ["前道：造进硅里", k1, C.gate],
          ["450 ℃ 硬墙", k2, C.bad],
          ["自对准 / 反过来做", Math.max(k3, k4), C.ok],
        ].map(([t, k, col], i2) => (
          <div key={i2} style={{
            opacity: (k as number) * (1 - 0.8 * eio(k5)),
            fontSize: 21, color: col as string, fontWeight: 700,
            background: "rgba(0,0,0,0.6)", padding: "8px 16px", borderRadius: 10,
          }}>{t as string}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

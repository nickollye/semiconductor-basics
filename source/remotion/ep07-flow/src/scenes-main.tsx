import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg} from "./motion";
import {M, C, UI, VIEW, LAYOUT, rowX} from "./design";
import {RBox, Box, Cyl, Lights, BG, Ground} from "./three-scene";
import {IonRain, Flow, pulse, flash, breathe, stagger} from "./anim";
import {Wafer, FeolLayer, BeolStack} from "./scenes-3d";
import {Device} from "./device";

/* ============================================================
   幕 02：450 ℃ 硬墙
   三维温度轴：左低温（后道）、右高温（前道），中间一道红线
   ============================================================ */
export const S02Wall: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const b = (i: number, dflt: number) => beats[i] ?? dflt;

  // 三句：①做器件1000/连线450 ②铝660就化了、铜会往硅里钻 ③顺序强制
  const kTh = seg(f, b(0, 0), 16);              // 温度计出现
  // 温度曲线：0 → 660（第一句内）→ 1000（第二句前段）→ 回到 450（第三句）
  const tA = eio(seg(f, b(0, 0) + 8, 44));                   // 0 → 660
  const tB = eio(seg(f, b(1, 90) + 6, 46));                  // 660 → 1000
  const tKill = eio(seg(f, b(2, 260), 40));                  // 1000 → 450
  const temp = 660 * tA + 340 * tB - 550 * tKill;
  const tempN = clamp(temp / 1200);

  const kAl = clamp((temp - 640) / 60);         // 到 640 才开始熔
  const kCu = clamp((temp - 820) / 100);        // 到 820 铜才开始渗
  const kOrder = seg(f, b(2, 260), 24);        // 顺序锁死
  const redLine = seg(f, b(0, 0) + 18, 18);    // 450 红线

  // 铝条垂直位置（熔化下垂）
  const alSag = 0.16 * eio(kAl);
  const alH = 0.16 * (1 - 0.45 * eio(kAl));

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, 0.9, 13.6], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        {/* ===== 左侧：竖直温度计 ===== */}
        <group position={[-3.6, 0, 0]}>
          {/* 玻璃管 */}
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.20, 0.20, 3.1, 22, 1, true]}/>
            <meshStandardMaterial color="#dfe8f2" transparent opacity={0.05 * kTh}
              roughness={0.15} metalness={0.0} side={2}/>
          </mesh>
          {/* 底部球泡 */}
          <mesh position={[0, -1.02, 0]}>
            <sphereGeometry args={[0.30, 20, 20]}/>
            <meshStandardMaterial color="#e8b06a" transparent opacity={0.30 * kTh}
              roughness={0.2}/>
          </mesh>
          {/* 汞柱：高度随温度 */}
          {kTh > 0.01 && (
            <mesh position={[0, -0.72 + 1.55 * tempN, 0]}>
              <cylinderGeometry args={[0.105, 0.105, 3.1 * tempN, 16]}/>
              <meshBasicMaterial color="#e05a4a" toneMapped={false}/>
            </mesh>
          )}
          {/* 刻度 + 关键温度线 */}
          {[
            [0.00, "0"], [0.25, "300"], [0.375, "450"], [0.55, "660"], [0.833, "1000"], [1.0, "1200"],
          ].map(([r, label], i2) => {
            const y = -0.72 + 2.35 * (r as number);
            const isKey = label === "450" || label === "660";
            return (
              <group key={i2} position={[0, y, 0]}>
                <mesh position={[0.20, 0, 0]}>
                  <boxGeometry args={[0.22, 0.014, 0.014]}/>
                  <meshBasicMaterial color={isKey ? "#d0685f" : "#8a94a3"} toneMapped={false}
                    transparent opacity={0.8 * kTh}/>
                </mesh>
                {/* 450 那条：整条横穿，红色 */}
                {label === "450" && redLine > 0.01 && (
                  <mesh position={[0.95, 0, 0]}>
                    <boxGeometry args={[1.2, 0.022, 0.022]}/>
                    <meshBasicMaterial color="#d0685f" toneMapped={false}
                      transparent opacity={0.95 * redLine}/>
                  </mesh>
                )}
              </group>
            );
          })}
        </group>

        {/* ===== 右侧：器件剖面 + 上方金属 ===== */}
        <group position={[1.5, -0.55, 0]} scale={0.95}>
          <Device f={f} gates={3}
            k={{sub: 1, well: 1, sti: 1, gateox: 1, gate: 1, spacer: 1, sd: 1, ild: kAl}}/>

          {/* 铝条：660℃ 起软化 → 两端塌陷 → 熔滴落进沟槽 */}
          {kAl > 0.01 && (
            <group position={[0, 0.80 - alSag, 0]}>
              <RBox w={2.2 * (1 + 0.25 * eio(kAl))} h={alH} d={1.4 * (1 + 0.06 * eio(kAl))}
                mat="aluminum" r={0.02 + 0.10 * eio(kAl)}/>
              {/* 熔滴 */}
              {eio(kAl) > 0.35 && (
                <>
                  {[0.42, -0.30, 0.72].map((dx, i2) => {
                    const t = ((f * 0.010 + i2 / 3) % 1);
                    return (
                      <mesh key={i2} position={[dx, -alH / 2 - t * 0.46, -0.2 + i2 * 0.2]}>
                        <sphereGeometry args={[0.065, 10, 10]}/>
                        <meshStandardMaterial color="#b8b2a8" metalness={0.6} roughness={0.32}
                          transparent opacity={0.95 * (eio(kAl) - 0.3) / 0.7}/>
                      </mesh>
                    );
                  })}
                </>
              )}
            </group>
          )}

          {/* 铜块（在铝上方）：高温时向下渗 */}
          {kCu > 0.01 && (
            <>
              <RBox w={2.6} h={0.14} d={1.5} y={1.04} mat="copper" r={0.02}/>
              {/* 渗下来的铜粒 */}
              {Array.from({length: 14}).map((_, i2) => {
                const t = ((f * 0.011 + i2 / 14) % 1);
                return (
                  <mesh key={i2} position={[
                    -1.35 + (i2 / 14) * 2.7,
                    0.86 - t * 0.92,
                    -0.34 + (i2 % 4) * 0.24,
                  ]}>
                    <sphereGeometry args={[0.060, 10, 10]}/>
                    <meshBasicMaterial color="#f0a860" toneMapped={false}
                      transparent opacity={0.9 * kCu * Math.sin(t * Math.PI)}/>
                  </mesh>
                );
              })}
              {/* 硅被污染：底部泛红 */}
              <mesh position={[0, 0.10, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[4.2, 1.5]}/>
                <meshBasicMaterial color="#8a4a44" toneMapped={false}
                  transparent opacity={0.18 * kCu}/>
              </mesh>
            </>
          )}
        </group>
      </ThreeCanvas>

      {/* 注释：铝和铜并列，说明"金属层都怕高温" */}
      {kAl > 0.2 && (
        <div style={{position: "absolute", right: 96, top: 120, fontFamily: F,
          opacity: kAl, textAlign: "right",
          background: "rgba(0,0,0,0.55)", padding: "12px 20px", borderRadius: 10}}>
          <div style={{fontSize: 22, color: C.w, letterSpacing: 2}}>金属层 · 都怕高温</div>
          <div style={{fontSize: 26, color: "#d0685f", fontWeight: 700, marginTop: 6}}>
            铝 660 ℃ 熔化
          </div>
          <div style={{fontSize: 22, color: C.cuMid, marginTop: 4, opacity: kCu}}>
            铜 1085 ℃ 才熔，但会往硅里钻
          </div>
        </div>
      )}

      {/* 温度读数 */}
      {kTh > 0.01 && (
        <div style={{position: "absolute", left: 96, top: 120, fontFamily: F, opacity: kTh}}>
          <div style={{fontSize: 22, color: "#8a94a3", letterSpacing: 2}}>工艺温度</div>
          <div style={{fontSize: 52, color: "#fff", fontWeight: 800,
            fontVariantNumeric: "tabular-nums", marginTop: 2}}>
            {Math.round(temp)} <span style={{fontSize: 24}}>℃</span>
          </div>
        </div>
      )}

      {/* 第三句：顺序强制 */}
      {kOrder > 0.01 && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 180,
          display: "flex", justifyContent: "center", gap: 30, fontFamily: F,
          opacity: Math.min(1, kOrder * 1.8)}}>
          <div style={{padding: "10px 24px", borderRadius: 10,
            background: "rgba(216,160,96,0.16)", border: `1px solid ${C.cuMid}55`}}>
            <div style={{fontSize: 22, color: C.cuMid}}>前道 FEOL</div>
            <div style={{fontSize: 30, color: "#fff", fontWeight: 700}}>1000 – 1300 ℃</div>
          </div>
          <div style={{padding: "10px 24px", borderRadius: 10,
            background: "rgba(208,104,95,0.16)", border: `1px solid #d0685f66`}}>
            <div style={{fontSize: 22, color: "#d0685f"}}>硬墙</div>
            <div style={{fontSize: 30, color: "#fff", fontWeight: 700}}>450 ℃</div>
          </div>
          <div style={{padding: "10px 24px", borderRadius: 10,
            background: "rgba(143,196,204,0.14)", border: `1px solid ${C.ox}55`}}>
            <div style={{fontSize: 22, color: C.ox}}>后道 BEOL</div>
            <div style={{fontSize: 30, color: "#fff", fontWeight: 700}}>≤ 450 ℃</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 03：前道五步（一个剖面，五个动作依次发生）
   ============================================================ */
export const S03Feol: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k0 = seg(f, beats[0] ?? 4, 18);
  // 五个动作：从第 2 句起，均匀铺开到幕末
  const b2 = beats[1] ?? 30;
  const span = Math.max(60, dur - b2 - 40);
  const steps = Array.from({length: 5}).map((_, i) => b2 + (span / 5) * i);
  const kk = steps.map((s) => seg(f, s, 24));

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, 2.6, 9.6], fov: 30, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.4, 0]}>
          {/* 硅衬底 */}
          <RBox w={5.0} h={0.9} d={2.4} y={-0.45} mat="silicon" r={0.06} op={k0}/>

          {/* ① 阱：左右两块变色 */}
          {kk[0] > 0.01 && (
            <>
              <RBox w={2.3 * kk[0]} h={0.5} d={2.2} x={-1.25} y={-0.2}
                mat="pWell" r={0.04} op={0.85 * kk[0]}/>
              <RBox w={2.3 * kk[0]} h={0.5} d={2.2} x={1.25} y={-0.2}
                mat="nWell" r={0.04} op={0.85 * kk[0]}/>
            </>
          )}

          {/* ② 隔离槽 */}
          {kk[1] > 0.01 && (
            <>
              <RBox w={0.34} h={0.62 * kk[1]} d={2.2} x={0} y={-0.05}
                mat="oxide" r={0.04} op={kk[1]}/>
            </>
          )}

          {/* ③ 栅极（三个） */}
          {kk[2] > 0.01 && [-1.6, 0, 1.6].map((px, i) => (
            <group key={i} position={[px, 0, 0]}>
              <RBox w={0.62} h={0.05 * kk[2]} d={1.5} y={0.06}
                mat="oxide" r={0.01} op={kk[2]}/>
              <RBox w={0.56} h={0.52 * kk[2]} d={1.42} y={0.32 * kk[2]}
                mat="gate" r={0.05} op={kk[2]}
                emissive={C.orange600} emissiveIntensity={0.35}/>
            </group>
          ))}

          {/* ④ 源漏（绿色） */}
          {kk[3] > 0.01 && [-1.6, 0, 1.6].map((px, i) => (
            <group key={i} position={[px, 0, 0]}>
              {[-0.55, 0.55].map((dx, j) => (
                <RBox key={j} w={0.26} h={0.18 * kk[3]} d={1.4} x={dx} y={0.09 * kk[3]}
                  mat="nPlus" r={0.03} op={kk[3]}/>
              ))}
            </group>
          ))}

          {/* ⑤ 退火：整片发红光脉冲 */}
          {kk[4] > 0.01 && (
            <mesh position={[0, 0.6, 0]}>
              <boxGeometry args={[5.2, 1.4, 2.6]}/>
              <meshStandardMaterial color={C.deepOrange600} emissive={C.deepOrange600}
                emissiveIntensity={0.8 + pulse(f, 30) * 1.2}
                transparent opacity={0.18 * kk[4]}/>
            </mesh>
          )}
        </group>
      </ThreeCanvas>

      {/* 五步标签 */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 178,
        display: "flex", justifyContent: "center", gap: 22, fontFamily: F}}>
        {["① 做阱", "② 隔离", "③ 栅极", "④ 源漏", "⑤ 退火"].map((t, i) => (
          <div key={i} style={{
            fontSize: 24, padding: "10px 24px", borderRadius: 10,
            color: kk[i] > 0.5 ? "#fff" : UI.ink3,
            background: kk[i] > 0.5 ? "rgba(251,140,0,0.22)" : "rgba(255,255,255,0.05)",
            border: `1px solid ${kk[i] > 0.5 ? C.orange600 : "rgba(255,255,255,0.10)"}`,
            opacity: 0.4 + 0.6 * kk[i],
          }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 04：阱与隔离（俯视 + 侧视）
   ============================================================ */
export const S04Well: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 8, 20);       // 注入磷
  const k2 = seg(f, beats[1] ?? 90, 22);      // 刻槽
  const k3 = seg(f, beats[2] ?? 150, 22);     // 填氧
  const k4 = seg(f, beats[3] ?? 220, 20);     // 磨平

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 3.4, 10.6], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.6, 0]}>
          {/* 硅片 */}
          <RBox w={7.0} h={0.7} d={3.0} y={-0.35} mat="silicon" r={0.06}/>

          {/* n 阱：从中间往两侧扩散 */}
          {k1 > 0.01 && (
            <RBox w={3.2 * k1} h={0.42} d={2.4} x={1.5} y={-0.10}
              mat="nWell" r={0.05} op={0.9 * k1}/>
          )}

          {/* 离子注入（磷） */}
          <IonRain f={f} from={1.8} to={0.2} count={22} spanX={3} spanZ={2}
            color={C.blue300} on={k1 < 0.9 ? 1 - k1 * 0.4 : Math.max(0, 0.6 - (k1 - 0.9) * 4)}/>

          {/* 隔离槽：三条 */}
          {k2 > 0.01 && [-2.4, 0.2, 2.6].map((px, i) => (
            <group key={i}>
              {/* 凹槽主体：从硅面下沉 */}
              <RBox w={0.40} h={0.62 * k2} d={2.6} x={px} y={0.02 - 0.31 * k2}
                mat="oxide" r={0.03} op={0.95 * k2}/>
              {/* 槽口阴影，强调是"挖下去" */}
              <RBox w={0.44} h={0.03} d={2.62} x={px} y={0.02}
                mat="gray700" r={0.01} op={0.5 * k2}/>
            </group>
          ))}

          {/* 填氧（槽壁变亮） */}
          {k3 > 0.01 && [-2.4, 0.2, 2.6].map((px, i) => (
            <mesh key={i} position={[px, 0.35, 0]}>
              <boxGeometry args={[0.40, 0.06, 2.7]}/>
              <meshStandardMaterial color={C.teal300} emissive={C.teal300}
                emissiveIntensity={1.6 * k3} transparent opacity={0.7 * k3}/>
            </mesh>
          ))}

          {/* CMP 磨头 */}
          {k4 > 0.01 && (
            <group position={[0, 1.5 - 0.5 * k4, 0]}>
              <Cyl r={1.1} h={0.26} mat="aluminum"/>
              <mesh position={[0, -0.2, 0]}>
                <cylinderGeometry args={[1.05, 1.05, 0.10, 40]}/>
                <meshStandardMaterial color={C.teal300} transparent opacity={0.5 * k4}/>
              </mesh>
            </group>
          )}
        </group>
      </ThreeCanvas>

      {/* 标签 */}
      <div style={{position: "absolute", left: 120, top: 130, fontFamily: F, opacity: k1}}>
        <div style={{fontSize: 26, color: C.blue300, letterSpacing: 3}}>注入磷 · 300 keV</div>
        <div style={{fontSize: 44, color: "#fff", fontWeight: 800, marginTop: 6}}>n 阱</div>
      </div>

      <div style={{position: "absolute", right: 120, top: 130, fontFamily: F, opacity: k2}}>
        <div style={{fontSize: 26, color: C.teal300, letterSpacing: 3}}>浅槽隔离 STI</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>深 100–200 nm</div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 05：栅氧 1.5 nm
   ============================================================ */
export const S05GateOxide: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 6, 24);
  const k2 = seg(f, beats[1] ?? 40, 24);
  const k3 = seg(f, beats[2] ?? 120, 24);   // 电子穿透
  const push = seg(f, beats[0] ?? 10, Math.max(60, (beats[2] ?? 120) - (beats[0] ?? 10)));

  // 相机从"器件尺度"推到"原子尺度"
  const camZ = 9.0 - 2.2 * eio(push);
  const camY = 1.6 - 0.9 * eio(push);

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, camY, camZ], fov: 30, near: 0.05, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.6, 0]}>
          {/* 硅衬底：用原子球排（表现原子尺度） */}
          {Array.from({length: 12}).map((_, ix) =>
            Array.from({length: 3}).map((_, iy) =>
              Array.from({length: 6}).map((_, iz) => (
                <mesh key={`${ix}-${iy}-${iz}`}
                  position={[
                    -2.2 + ix * 0.40,
                    -0.55 + iy * 0.30,
                    -1.0 + iz * 0.40,
                  ]}>
                  <sphereGeometry args={[0.13, 14, 14]}/>
                  <meshStandardMaterial color={C.blueGray500}
                    metalness={0.35} roughness={0.42}
                    transparent opacity={0.85 * k1}/>
                </mesh>
              ))
            )
          )}

          {/* 栅氧：两层原子（青） */}
          {k2 > 0.01 && Array.from({length: 12}).map((_, ix) =>
            Array.from({length: 5}).map((_, iy) =>
              Array.from({length: 6}).map((_, iz) => (
                <mesh key={`ox-${ix}-${iy}-${iz}`}
                  position={[
                    -2.2 + ix * 0.40,
                    0.32 + iy * 0.14 * k2,
                    -1.0 + iz * 0.40,
                  ]}>
                  <sphereGeometry args={[0.14, 14, 14]}/>
                  <meshStandardMaterial color={C.teal300} metalness={0.10} roughness={0.22}
                    emissive={C.teal300} emissiveIntensity={0.55}
                    transparent opacity={0.92 * k2}/>
                </mesh>
              ))
            )
          )}

          {/* 电子：从上往下穿透（量子隧穿） */}
          {k3 > 0.01 && Array.from({length: 6}).map((_, i) => {
            const t = ((f * 0.012 + i / 6) % 1);
            return (
              <mesh key={i} position={[
                -1.6 + i * 0.62,
                1.6 - t * 2.4,
                -0.4 + (i % 3) * 0.4,
              ]}>
                <sphereGeometry args={[0.12, 12, 12]}/>
                <meshStandardMaterial color="#FFCA28" emissive="#FFCA28"
                  emissiveIntensity={3.0} transparent
                  opacity={Math.max(0.35, Math.sin(t * Math.PI)) * k3}/>
              </mesh>
            );
          })}
        </group>
      </ThreeCanvas>

      {/* 尺度标注 */}
      <div style={{position: "absolute", left: 110, top: 110, fontFamily: F, opacity: k2}}>
        <div style={{fontSize: 24, color: C.teal300, letterSpacing: 3}}>栅氧 SiO₂</div>
        <div style={{fontSize: 56, color: "#fff", fontWeight: 800, marginTop: 4}}>1.5 nm</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>约 5 个原子层</div>
      </div>

      <div style={{position: "absolute", right: 110, top: 110, fontFamily: F, opacity: k3}}>
        <div style={{fontSize: 24, color: "#FFCA28", letterSpacing: 3}}>量子隧穿</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>45 nm 时栅漏电 100 A/cm²</div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 06：栅极刻蚀
   ============================================================ */
export const S06GateEtch: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 6, 20);      // 沉积多晶硅
  const k2 = seg(f, beats[1] ?? 40, 20);     // 光刻胶显影
  const k3 = seg(f, beats[1] ?? 80, 46);     // 刻蚀（"把多余的硅去掉"）
  const stop = seg(f, beats[2] ?? 140, 16);  // 停在栅氧
  const k5 = seg(f, (beats[3] ?? 160) + 20, 20); // 去胶

  // 两侧被吃掉的高度：0 → 0.56（正好到栅氧顶面）
  const cut = 0.56 * eio(k3);
  const sideH = Math.max(0.001, 0.56 - cut);
  const sideY = 0.06 + sideH / 2;      // 底面固定在栅氧顶（0.06），顶面往下落

  const W = 5.2;          // 硅片宽
  const gateW = 1.7;      // 栅条宽
  const sideW = (W - gateW) / 2;  // 每侧宽 1.75

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, 1.9, 8.2], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -1.0, 0]}>
          {/* 硅衬底（厚，永远不会被刻到） */}
          <RBox w={W} h={0.9} d={2.2} y={-0.45} mat="silicon" r={0.05}/>
          {/* 栅氧（薄，永久保留） */}
          <RBox w={W} h={0.06} d={2.2} y={0.03} mat="oxide" r={0.01}/>

          {/* 多晶硅：三段真几何 */}
          {k1 > 0.01 && (
            <>
              {/* 左侧：随刻蚀往下退 */}
              {k3 < 0.98 && (
                <RBox w={sideW} h={sideH * k1} d={2.2}
                  x={-gateW / 2 - sideW / 2} y={0.06 + (sideH * k1) / 2}
                  mat="gray400" r={0.02} op={k1}/>
              )}
              {/* 右侧 */}
              {k3 < 0.98 && (
                <RBox w={sideW} h={sideH * k1} d={2.2}
                  x={gateW / 2 + sideW / 2} y={0.06 + (sideH * k1) / 2}
                  mat="gray400" r={0.02} op={k1}/>
              )}
              {/* 中间栅条：恒定不动 */}
              <RBox w={gateW} h={0.56 * k1} d={2.2} y={0.06 + 0.28 * k1}
                mat="gate" r={0.02}
                emissive={C.orange600} emissiveIntensity={0.25}/>
            </>
          )}

          {/* 光刻胶：坐在栅条顶上（不埋进去） */}
          {k2 > 0.01 && k5 < 0.98 && (
            <RBox w={gateW * 0.96} h={0.22} d={2.1}
              y={0.62 + 0.11} mat="resist" r={0.02} op={k2 * (1 - k5)}/>
          )}

          {/* 离子：垂直下落，打到表面就消失；栅条上方被胶挡住 → 强度压低 */}
          <IonRain f={f} from={2.4} to={0.605} count={38} spanX={5.0} spanZ={1.8}
            color={C.red400}
            on={k3 > 0.03 && k3 < 0.97 ? 0.9 : 0}/>

          {/* 终点检测：细绿线，贴在栅氧顶面 */}
          {stop > 0.01 && (
            <mesh position={[0, 0.07, 0]}>
              <boxGeometry args={[5.14, 0.014, 2.24]}/>
              <meshStandardMaterial color={C.green500} emissive={C.green500}
                emissiveIntensity={2.4} transparent opacity={0.85 * stop}/>
            </mesh>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 110, top: 120, fontFamily: F, opacity: k3}}>
        <div style={{fontSize: 24, color: C.red400, letterSpacing: 3}}>RIE 刻蚀</div>
        <div style={{fontSize: 38, color: "#fff", fontWeight: 800, marginTop: 6}}>
          各向异性 &gt; 20:1
        </div>
      </div>

      <div style={{position: "absolute", right: 110, top: 120, fontFamily: F, opacity: stop,
        textAlign: "right"}}>
        <div style={{fontSize: 24, color: C.green500, letterSpacing: 3}}>终点检测</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>多刻 5 nm 就吃掉 0.1 nm 栅氧</div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 07：侧墙（重点）——沉积 → 回刻 → 只留侧壁 → 注入
   ============================================================ */
export const S07Spacer: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[1] ?? 10, 22);     // 整面沉积 SiN
  const k2 = seg(f, beats[2] ?? 60, 18);     // 开始回刻
  const k3 = seg(f, (beats[2] ?? 60) + 24, 60); // 回刻进行
  const k4 = seg(f, beats[3] ?? 200, 24);    // 侧墙高亮
  const k5 = seg(f, beats[5] ?? 380, 36);    // 注入源漏

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 2.4, 9.0], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -1.0, 0]}>
          {/* 硅 */}
          <RBox w={5.4} h={0.8} d={2.2} y={-0.4} mat="silicon" r={0.05}/>
          {/* 栅氧 */}
          <RBox w={1.9} h={0.05} d={1.9} y={0.025} mat="oxide" r={0.01}/>
          {/* 栅极 */}
          <RBox w={1.45} h={0.62} d={1.7} y={0.36} mat="gate" r={0.04}
            emissive={C.orange600} emissiveIntensity={0.35}/>

          {/* 沉积 SiN：整面一层（会包住栅极） */}
          {k1 > 0.01 && k3 < 0.02 && (
            <RBox w={5.4} h={1.05 * k1} d={2.3} y={k1 * 0.10 - 0.02}
              mat="teal300" r={0.03} op={0.72 * k1}/>
          )}

          {/* 回刻中：从两侧往中间退，只留侧壁 */}
          {k3 > 0.01 && (
            <>
              {/* 水平面的膜被刻掉（宽度向外收缩） */}
              <RBox w={5.4 * (1 - eio(k3)) + 2.0} h={0.06} d={2.3}
                y={1.02 - 0.06 * eio(k3)} mat="teal300" r={0.02} op={0.5 * (1 - eio(k3))}/>
              {/* 侧墙：两条竖的，一直保留 */}
              <RBox w={0.10} h={0.86} d={1.95} x={-0.94} y={0.28}
                mat="teal300" r={0.04}
                emissive={C.teal300} emissiveIntensity={k4 > 0.01 ? 1.2 : 0.2}/>
              <RBox w={0.10} h={0.86} d={1.95} x={0.94} y={0.28}
                mat="teal300" r={0.04}
                emissive={C.teal300} emissiveIntensity={k4 > 0.01 ? 1.2 : 0.2}/>
            </>
          )}

          {/* 离子回刻（垂直下落） */}
          <IonRain f={f} from={2.6} to={0.9} count={34} spanX={4.8} spanZ={1.8}
            color={C.teal300}
            on={k2 > 0.3 && k3 < 0.98 ? 0.9 : 0}/>

          {/* 注入：被侧墙挡在外侧 */}
          {k5 > 0.01 && (
            <>
              <IonRain f={f} from={2.2} to={0.1} count={18} spanX={4.2} spanZ={1.6}
                color={C.green500} on={k5}/>
              {/* 源漏（绿色，在侧墙外侧） */}
              <RBox w={1.6 * k5} h={0.22 * k5} d={1.7} x={-1.9} y={0.11 * k5}
                mat="nPlus" r={0.03} op={k5}/>
              <RBox w={1.6 * k5} h={0.22 * k5} d={1.7} x={1.9} y={0.11 * k5}
                mat="nPlus" r={0.03} op={k5}/>
            </>
          )}
        </group>
      </ThreeCanvas>

      {/* 步骤提示（跟着配音走） */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 178,
        display: "flex", justifyContent: "center", gap: 26, fontFamily: F}}>
        {[
          ["① 整面沉积", k1],
          ["② 各向异性回刻", k3],
          ["③ 只剩侧壁", k4],
          ["④ 注入源漏", k5],
        ].map(([t, k], i) => (
          <div key={i} style={{
            fontSize: 24, padding: "10px 22px", borderRadius: 10,
            color: (k as number) > 0.4 ? "#fff" : UI.ink3,
            background: (k as number) > 0.4 ? "rgba(0,137,123,0.24)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${(k as number) > 0.4 ? C.teal600 : "rgba(255,255,255,0.08)"}`,
          }}>{t}</div>
        ))}
      </div>

      {/* 侧墙标注 */}
      <div style={{position: "absolute", left: 130, top: 200, fontFamily: F,
        opacity: k4, fontSize: 24, color: C.teal300}}>
        侧墙 width = 沉积厚度
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 08：自对准
   ============================================================ */
export const S08SelfAlign: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, Math.max(0, (beats[0] ?? 0)), 20);  // 传统两次光刻
  const k2 = seg(f, beats[3] ?? 120, 24);   // 自对准
  const k3 = seg(f, beats[4] ?? 240, 26);   // 高亮

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 2.0, 11.0], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        {/* 左：传统方案（两次光刻 + 错位） */}
        <group position={[-2.5, -0.8, 0]}>
          <RBox w={3.6} h={0.7} d={1.8} y={-0.35} mat="silicon" r={0.05} op={k1}/>
          <RBox w={1.0} h={0.55} d={1.5} y={0.3} mat="gate" r={0.04} op={k1}/>
          {/* 错位的掩模（虚线框偏移） */}
          {k1 > 0.5 && (
            <mesh position={[0.28, 0.35, 0]}>
              <boxGeometry args={[1.05, 0.58, 1.55]}/>
              <meshStandardMaterial color={C.red600} transparent opacity={0.28}/>
            </mesh>
          )}
          {/* 源漏（偏了） */}
          <RBox w={0.7 * k1} h={0.18} d={1.4} x={-1.3} y={0.09}
            mat="nPlus" r={0.03} op={k1}/>
          <RBox w={0.7 * k1} h={0.18} d={1.4} x={1.35} y={0.09}
            mat="nPlus" r={0.03} op={k1}/>
        </group>

        {/* 右：自对准 */}
        <group position={[2.5, -0.8, 0]}>
          <RBox w={3.6} h={0.7} d={1.8} y={-0.35} mat="silicon" r={0.05} op={k2}/>
          <RBox w={1.0} h={0.55} d={1.5} y={0.3} mat="gate" r={0.04} op={k2}
            emissive={k3 > 0.01 ? C.orange600 : "#000"} emissiveIntensity={k3 * 0.9}/>
          {/* 侧墙 */}
          <RBox w={0.10} h={0.72} d={1.55} x={-0.55} y={0.30} mat="teal300" r={0.03}
            op={k2} emissive={C.teal300} emissiveIntensity={0.8 * k2}/>
          <RBox w={0.10} h={0.72} d={1.55} x={0.55} y={0.30} mat="teal300" r={0.03}
            op={k2} emissive={C.teal300} emissiveIntensity={0.8 * k2}/>
          {/* 源漏（严格对齐侧墙外缘） */}
          <RBox w={0.9 * k2} h={0.18} d={1.4} x={-1.15} y={0.09}
            mat="nPlus" r={0.03} op={k2}/>
          <RBox w={0.9 * k2} h={0.18} d={1.4} x={1.15} y={0.09}
            mat="nPlus" r={0.03} op={k2}/>
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 300, top: 120, fontFamily: F, opacity: k1,
        fontSize: 24, color: C.red600, textAlign: "center"}}>
        传统：两次光刻<br/>
        <span style={{fontSize: 20, color: UI.ink2}}>每次误差 ±5 nm</span>
      </div>

      <div style={{position: "absolute", right: 300, top: 120, fontFamily: F, opacity: k2,
        fontSize: 24, color: C.green500, textAlign: "center"}}>
        自对准：一次光刻<br/>
        <span style={{fontSize: 20, color: UI.ink2}}>误差由侧墙厚度决定 ±1 nm</span>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 09：退火（激光扫过）
   ============================================================ */
export const S09Anneal: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 10, 20);    // 注入后（乱）
  const k2 = seg(f, beats[3] ?? 120, 22);   // 激光（"激光扫过表面"那句）
  const k3 = seg(f, beats[4] ?? 260, 26);   // 激活完成

  // 激光位置（从右往左扫，或原地脉冲）——用户不要横向扫描，改成原地脉冲
  const hStart = beats[3] ?? 120;
  const heat = f >= hStart && f <= hStart + 44
    ? Math.max(0, Math.sin(((f - hStart) / 44) * Math.PI))
    : 0;

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 2.6, 10.2], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.8, 0]}>
          <RBox w={5.2} h={0.9} d={2.0} y={-0.45} mat="silicon" r={0.05}/>

          {/* 注入后的乱序杂质（黄色小点散在表层） */}
          {k1 > 0.01 && Array.from({length: 26}).map((_, i) => {
            const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 - 0.5;
            const rz = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 - 0.5;
            const ry = ((Math.sin(i * 39.425) * 43758.5453) % 1 + 1) % 1;
            // k3 时跳到规则位置
            const kk = eio(k3);
            const ty = 0.10 + Math.round(ry * 2) * 0.16;
            const tx = Math.round(rx * 4.6 / 0.40) * 0.40;
            const tz = Math.round(rz * 1.8 / 0.40) * 0.40;
            return (
              <mesh key={i} position={[
                rx * 4.6 * (1 - kk) + tx * kk,
                ry * 0.5 * (1 - kk) + ty * kk,
                rz * 1.8 * (1 - kk) + tz * kk,
              ]}>
                <sphereGeometry args={[0.055, 8, 8]}/>
                <meshStandardMaterial color={C.amber400} emissive={C.amber400}
                  emissiveIntensity={1.4} transparent opacity={0.9 * k1}/>
              </mesh>
            );
          })}

          {/* 激光（垂直射下的一束） */}
          {heat > 0.01 && (
            <>
              <mesh position={[0, 1.2, 0]}>
                <cylinderGeometry args={[0.55 * heat, 0.28, 1.25, 24]}/>
                <meshStandardMaterial color="#FFCA28" emissive="#FFCA28"
                  emissiveIntensity={3.0} transparent opacity={0.85 * heat}/>
              </mesh>
              {/* 表面热斑 */}
              <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[1.15 * heat, 40]}/>
                <meshStandardMaterial color="#FFCA28" emissive="#FFCA28"
                  emissiveIntensity={3.4} transparent opacity={0.9 * heat}/>
              </mesh>
            </>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 120, top: 120, fontFamily: F, opacity: k2}}>
        <div style={{fontSize: 24, color: C.deepOrange600, letterSpacing: 3}}>激光退火</div>
        <div style={{fontSize: 52, color: "#fff", fontWeight: 800, marginTop: 4}}>1300 ℃</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 6}}>只维持毫秒</div>
      </div>

      <div style={{position: "absolute", right: 120, top: 120, fontFamily: F, opacity: k3,
        textAlign: "right"}}>
        <div style={{fontSize: 24, color: C.green500, letterSpacing: 3}}>激活完成</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>结深几乎不变</div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 10：后道总览（金属层逐层长出）
   ============================================================ */
export const S10Beol: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 8, 20);
  const k2 = seg(f, beats[1] ?? 70, 28);
  const k3 = seg(f, beats[3] ?? 200, 36);

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 3.0, 10.6], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -1.3, 0]}>
          {/* 器件层 */}
          <group>
            <RBox w={4.6} h={0.5} d={2.2} y={0.25} mat="silicon" r={0.05} op={k1}/>
            {[-1.5, -0.5, 0.5, 1.5].map((px, i) => (
              <group key={i} position={[px, 0.5, 0]}>
                <RBox w={0.5} h={0.30} d={1.4} mat="gate" r={0.04} op={k1}
                  emissive={C.orange600} emissiveIntensity={0.35 * k1}/>
              </group>
            ))}
          </group>

          {/* 孤立提示：每个器件是孤岛 */}
          {k1 > 0.5 && k2 < 0.35 && (
            <group>
              {[-1.5, -0.5, 0.5, 1.5].map((px, i) => (
                <mesh key={i} position={[px, 1.1, 0]}>
                  <sphereGeometry args={[0.055, 8, 8]}/>
                  <meshStandardMaterial color={C.red400} emissive={C.red400}
                    emissiveIntensity={1.8} transparent opacity={0.7 * pulse(f, 24, i * 6)}/>
                </mesh>
              ))}
            </group>
          )}

          {/* 金属层逐层生长 */}
          {k2 > 0.01 && (
            <group position={[0, 0.62, 0]}>
              <BeolStack w={4.2} d={2.0} layers={9} grow={k2} baseY={0}/>
            </group>
          )}

          {/* 高亮顶层（电源层） */}
          {k3 > 0.01 && (
            <mesh position={[0, 2.55, 0]}>
              <boxGeometry args={[4.3, 0.05, 2.1]}/>
              <meshStandardMaterial color={C.deepOrange600} emissive={C.deepOrange600}
                emissiveIntensity={1.4 * k3} transparent opacity={0.55 * k3}/>
            </mesh>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 120, top: 120, fontFamily: F, opacity: k1}}>
        <div style={{fontSize: 24, color: C.orange600, letterSpacing: 3}}>后道 BEOL</div>
        <div style={{fontSize: 40, color: "#fff", fontWeight: 800, marginTop: 6}}>
          器件是孤岛
        </div>
      </div>

      <div style={{position: "absolute", right: 120, top: 120, fontFamily: F, opacity: k2,
        textAlign: "right"}}>
        <div style={{fontSize: 24, color: C.deepOrange600, letterSpacing: 3}}>多层互连</div>
        <div style={{fontSize: 40, color: "#fff", fontWeight: 800, marginTop: 6}}>
          10 – 15 层
        </div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8, opacity: k3}}>
          越往上越粗
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 11：接触孔
   ============================================================ */
export const S11Contact: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 8, 22);     // 刻孔
  const k2 = seg(f, beats[1] ?? 70, 20);    // 铺阻挡层
  const k3 = seg(f, beats[2] ?? 120, 24);   // 填钨
  const k4 = seg(f, beats[2] ?? 150, 20);   // CMP

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 2.6, 9.6], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -1.2, 0]}>
          {/* 硅 + 器件 */}
          <RBox w={4.4} h={0.6} d={2.0} y={-0.3} mat="silicon" r={0.05}/>
          <RBox w={0.9} h={0.44} d={1.4} y={0.22} mat="gate" r={0.04}/>
          {[-1.1, 1.1].map((px, i) => (
            <RBox key={i} w={0.65} h={0.16} d={1.35} x={px} y={0.08}
              mat="nPlus" r={0.03}/>
          ))}

          {/* 介质层（在上面） */}
          <RBox w={4.4} h={0.9} d={2.0} y={0.95} mat="ild" r={0.04} op={0.55}/>

          {/* 接触孔（三个：左右源漏 + 中间栅极） */}
          {k1 > 0.01 && [-1.1, 0, 1.1].map((px, i) => (
            <group key={i} position={[px, 0.95, 0]}>
              {/* 孔洞（黑色） */}
              <mesh>
                <cylinderGeometry args={[0.16, 0.16, 0.92 * k1, 14]}/>
                <meshStandardMaterial color="#000000" transparent opacity={0.85 * k1}/>
              </mesh>
            </group>
          ))}

          {/* 阻挡层 */}
          {k2 > 0.01 && [-1.1, 0, 1.1].map((px, i) => (
            <mesh key={i} position={[px, 0.95, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.92, 14, 1, true]}/>
              <meshStandardMaterial color="#6D4C41" metalness={0.5} roughness={0.45}
                transparent opacity={0.85 * k2} side={2}/>
            </mesh>
          ))}

          {/* 填钨 */}
          {k3 > 0.01 && [-1.1, 0, 1.1].map((px, i) => (
            <mesh key={i} position={[px, 0.95 - 0.46 + 0.46 * k3, 0]}>
              <cylinderGeometry args={[0.15, 0.15, 0.92 * k3, 14]}/>
              <meshStandardMaterial color={C.blueGray400} metalness={0.80} roughness={0.28}/>
            </mesh>
          ))}

          {/* CMP 磨头 */}
          {k4 > 0.01 && (
            <group position={[0, 1.9 - 0.25 * k4, 0]}>
              <Cyl r={1.2} h={0.22} mat="aluminum"/>
            </group>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 120, top: 120, fontFamily: F, opacity: k1}}>
        <div style={{fontSize: 24, color: C.blue300, letterSpacing: 3}}>接触孔</div>
        <div style={{fontSize: 44, color: "#fff", fontWeight: 800, marginTop: 6}}>20 nm</div>
      </div>

      <div style={{position: "absolute", right: 120, top: 120, fontFamily: F, opacity: k3,
        textAlign: "right"}}>
        <div style={{fontSize: 24, color: C.blueGray300, letterSpacing: 3}}>填钨 · CMP</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>刻偏 3 nm 就废</div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 12：大马士革（重点）——刻沟 → 阻挡 → 电镀 → CMP
   ============================================================ */
export const S12Damascene: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k0 = seg(f, beats[0] ?? 2, 16);      // 铜刻不掉（一开场就有）
  const k1 = seg(f, beats[3] ?? 90, 24);     // 刻沟
  const k2 = seg(f, beats[4] ?? 140, 18);    // 阻挡层
  const k3 = seg(f, beats[5] ?? 190, 70);    // 电镀填铜
  const k4 = seg(f, beats[6] ?? 320, 28);    // CMP 磨平

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 2.8, 9.8], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -1.1, 0]}>
          {/* 开场对比：铜被离子轰击但纹丝不动 */}
          {k0 > 0.01 && k1 < 0.55 && (
            <>
              <RBox w={1.6} h={0.6} d={1.4} y={0.55} mat="copper" r={0.04} op={k0}/>
              <IonRain f={f} from={2.4} to={0.86} count={26} spanX={1.5} spanZ={1.3}
                color={C.red400} on={k0 * (1 - k1 * 1.6)}/>
              {/* 弹回的粒子（小点向上飞） */}
              {Array.from({length: 8}).map((_, i) => {
                const t = ((f * 0.03 + i / 8) % 1);
                return (
                  <mesh key={i} position={[
                    -0.6 + (i / 8) * 1.2,
                    0.9 + t * 0.9,
                    0,
                  ]}>
                    <sphereGeometry args={[0.035, 8, 8]}/>
                    <meshStandardMaterial color={C.amber400} emissive={C.amber400}
                      emissiveIntensity={2.0} transparent
                      opacity={Math.sin(t * Math.PI) * 0.8 * k0}/>
                  </mesh>
                );
              })}
            </>
          )}

          {/* 介质层（带沟槽） */}
          <group>
            {/* 左右两块介质 = 沟槽两侧 */}
            <RBox w={1.35} h={0.9} d={1.8} x={-1.55} y={0.45} mat="ild" r={0.04} op={k1}/>
            <RBox w={1.35} h={0.9} d={1.8} x={1.55} y={0.45} mat="ild" r={0.04} op={k1}/>
            <RBox w={1.6} h={0.9} d={1.8} x={0} y={0.45} mat="ildDark" r={0.04}
              op={0.35 * k1}/>
          </group>

          {/* 阻挡层：沟壁 */}
          {k2 > 0.01 && (
            <>
              <RBox w={0.06} h={0.88} d={1.75} x={-0.80} y={0.44} mat="barrier" r={0.01} op={k2}/>
              <RBox w={0.06} h={0.88} d={1.75} x={0.80} y={0.44} mat="barrier" r={0.01} op={k2}/>
              <RBox w={1.62} h={0.06} d={1.75} x={0} y={0.03} mat="barrier" r={0.01} op={k2}/>
            </>
          )}

          {/* 电镀铜：从底往上长 */}
          {k3 > 0.01 && (
            <RBox w={1.52} h={0.84 * eio(k3)} d={1.70} x={0}
              y={0.06 + 0.42 * eio(k3)}
              mat="copper" r={0.02}
              emissive={C.deepOrange600} emissiveIntensity={0.25}/>
          )}

          {/* CMP：溢出的铜被磨掉 */}
          {k4 > 0.01 && (
            <>
              {/* 磨头：贴着表面走（表面从 1.0 降到 0.92） */}
              <group position={[0, 1.14 - 0.08 * eio(k4), 0]}
                rotation={[0, (f * 7 * Math.PI) / 180, 0]}>
                <Cyl r={1.35} h={0.20} mat="gray300"/>
                {/* 径向条纹让旋转可见 */}
                {[0, 120, 240].map((a, i) => (
                  <mesh key={i} rotation={[0, (a * Math.PI) / 180, 0]}
                    position={[0, -0.11, 0]}>
                    <boxGeometry args={[1.2, 0.03, 0.11]}/>
                    <meshStandardMaterial color={C.teal300} emissive={C.teal300}
                      emissiveIntensity={0.7}/>
                  </mesh>
                ))}
              </group>
            </>
          )}

          {/* 底下的器件层 */}
          <RBox w={4.2} h={0.4} d={1.8} y={-0.2} mat="silicon" r={0.05} op={0.8}/>
        </group>
      </ThreeCanvas>

      {/* 步骤条 */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 178,
        display: "flex", justifyContent: "center", gap: 22, fontFamily: F}}>
        {[
          ["① 刻沟", k1], ["② 铺阻挡层", k2], ["③ 电镀铜", k3], ["④ CMP 磨平", k4],
        ].map(([t, k], i) => (
          <div key={i} style={{
            fontSize: 23, padding: "9px 20px", borderRadius: 10,
            color: (k as number) > 0.4 ? "#fff" : UI.ink3,
            background: (k as number) > 0.4 ? "rgba(244,81,30,0.22)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${(k as number) > 0.4 ? C.deepOrange600 : "rgba(255,255,255,0.08)"}`,
          }}>{t}</div>
        ))}
      </div>

      <div style={{position: "absolute", left: 120, top: 120, fontFamily: F, opacity: k1}}>
        <div style={{fontSize: 24, color: C.deepOrange600, letterSpacing: 3}}>大马士革</div>
        <div style={{fontSize: 22, color: UI.ink2, marginTop: 8}}>铜刻不掉 → 反过来做</div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 13：CMP
   ============================================================ */
export const S13Cmp: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  // 时序：焦平面先出现（起伏穿出窗口 → 失焦）→ 磨平 → 回到窗口内
  const kFocus = seg(f, beats[1] ?? 20, 22);   // 焦平面 + 窗口
  const kGrind = seg(f, beats[2] ?? 90, 46);   // 磨头下压 + 旋转
  const flat = eio(kGrind);                     // 0→1 磨平进度
  const bump = 1 - flat;
  const kDone = seg(f, beats[3] ?? 180, 22);   // 磨完，磨头抬起

  const ILD_TOP = 0.34;                 // 介质/铜的最终平面
  const OVER = 0.30;                    // overburden 铜的厚度
  const surfY = ILD_TOP + OVER * bump;  // 当前表面高度
  const spin = f * 7;                   // 磨头旋转（度/帧）

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0, 3.6, 7.6], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -1.0, 0]}>
          {/* 硅衬底 */}
          <RBox w={5.2} h={0.7} d={1.9} y={-0.35} mat="silicon" r={0.05}/>

          {/* 连续介质平面（永久保留，不被磨） */}
          <RBox w={5.0} h={ILD_TOP} d={1.8} y={ILD_TOP / 2} mat="ild" r={0.02}/>
          {/* 沟槽里的铜（与介质齐平，不动） */}
          {[-1.5, -0.5, 0.5, 1.5].map((px, i) => (
            <RBox key={i} w={0.55} h={ILD_TOP} d={1.82} x={px} y={ILD_TOP / 2}
              mat="copper" r={0.01}/>
          ))}

          {/* overburden 铜：磨掉的就是这一层 */}
          {bump > 0.015 && (
            <RBox w={5.0} h={OVER * bump} d={1.8}
              y={ILD_TOP + (OVER * bump) / 2} mat="copper" r={0.01}/>
          )}

          {/* 焦平面 + 焦深窗口（53 nm ≈ 视觉 0.06） */}
          {kFocus > 0.01 && (
            <group position={[0, ILD_TOP, 0]}>
              {/* 焦平面细线 */}
              <mesh>
                <boxGeometry args={[5.3, 0.005, 1.88]}/>
                <meshStandardMaterial color={C.green500} emissive={C.green500}
                  emissiveIntensity={1.0} transparent opacity={0.75 * kFocus}/>
              </mesh>
              {/* 窗口上下边（虚线感：用细长半透条） */}
              {[+0.06, -0.06].map((dy, i) => (
                <mesh key={i} position={[0, dy, 0]}>
                  <boxGeometry args={[5.3, 0.003, 1.88]}/>
                  <meshStandardMaterial color={C.green500} transparent opacity={0.22 * kFocus}/>
                </mesh>
              ))}
            </group>
          )}

          {/* 磨头：贴住表面，跟着表面下降，持续旋转 */}
          {kGrind > 0.01 && (
            <group position={[0, surfY + 0.16 + 0.55 * kDone * 0, 0]}
              rotation={[0, (spin * Math.PI) / 180, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[1.42, 1.42, 0.24, 44]}/>
                <meshStandardMaterial color={C.gray300} metalness={0.35} roughness={0.55}/>
              </mesh>
              {/* 三条径向条纹：让旋转看得出来 */}
              {[0, 120, 240].map((a, i) => (
                <mesh key={i} rotation={[0, (a * Math.PI) / 180, 0]}
                  position={[0, -0.14, 0]}>
                  <boxGeometry args={[1.25, 0.032, 0.12]}/>
                  <meshStandardMaterial color={C.teal300} emissive={C.teal300}
                    emissiveIntensity={0.8}/>
                </mesh>
              ))}
              {/* 中心轴 */}
              <mesh position={[0, 0.30, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 0.40, 16]}/>
                <meshStandardMaterial color={C.gray500} metalness={0.6} roughness={0.4}/>
              </mesh>
            </group>
          )}

          {/* 浆料粒子：贴着表面横向流动 */}
          {kGrind > 0.05 && (
            <group>
              {Array.from({length: 16}).map((_, i) => {
                const t = ((f * 0.02 + i / 16) % 1);
                const x = -2.3 + t * 4.6;
                return (
                  <mesh key={i} position={[x, surfY + 0.01, ((i % 5) - 2) * 0.32]}>
                    <sphereGeometry args={[0.045, 8, 8]}/>
                    <meshStandardMaterial color={C.teal300} emissive={C.teal300}
                      emissiveIntensity={1.6} transparent opacity={0.75 * kGrind}/>
                  </mesh>
                );
              })}
            </group>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 110, top: 118, fontFamily: F, opacity: kFocus}}>
        <div style={{fontSize: 24, color: C.green500, letterSpacing: 3}}>焦深窗口</div>
        <div style={{fontSize: 34, color: "#fff", fontWeight: 800, marginTop: 6}}>
          只剩 50 nm
        </div>
      </div>

      <div style={{position: "absolute", right: 110, top: 118, fontFamily: F, opacity: kGrind,
        textAlign: "right"}}>
        <div style={{fontSize: 24, color: C.copper, letterSpacing: 3}}>CMP</div>
        <div style={{fontSize: 34, color: "#fff", fontWeight: 800, marginTop: 6}}>
          只磨高点
        </div>
        <div style={{fontSize: 21, color: UI.ink2, marginTop: 6}}>起伏 200 nm → 30 nm</div>
      </div>

      <div style={{position: "absolute", left: 0, right: 0, bottom: 178,
        display: "flex", justifyContent: "center", gap: 26, fontFamily: F}}>
        {[["起伏穿出焦深窗口", kFocus], ["磨头下压旋转", kGrind], ["回到窗口内", kDone]].map(([t, k], i) => (
          <div key={i} style={{
            fontSize: 22, padding: "9px 20px", borderRadius: 10,
            color: (k as number) > 0.4 ? "#fff" : UI.ink3,
            background: (k as number) > 0.4 ? "rgba(0,137,123,0.20)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${(k as number) > 0.4 ? C.teal600 : "rgba(255,255,255,0.08)"}`,
          }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 14：测试与封装
   ============================================================ */
export const S14Pack: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 6, 20);     // 晶圆
  const k2 = seg(f, beats[1] ?? 50, 22);    // 测试（探针）
  const k3 = seg(f, beats[2] ?? 110, 24);   // 划片
  const k4 = seg(f, beats[3] ?? 170, 24);   // 封装

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 3.4, 10.0], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.8, 0]}>
          {/* 晶圆 */}
          <group rotation={[0, f * 0.12, 0]}>
            <Wafer r={2.5} glow={0.4}/>
          </group>

          {/* 探针（测试） */}
          {k2 > 0.01 && (
            <group position={[0, 1.2 - 0.4 * k2, 0]}>
              <RBox w={0.14} h={0.9} d={0.14} mat="aluminum" r={0.02} op={k2}/>
              <mesh position={[0, -0.5, 0]}>
                <sphereGeometry args={[0.09, 10, 10]}/>
                <meshStandardMaterial color={C.amber400} emissive={C.amber400}
                  emissiveIntensity={1.8} transparent opacity={k2}/>
              </mesh>
            </group>
          )}

          {/* 划片：晶圆上出现切割线 */}
          {k3 > 0.01 && (
            <group>
              {[-1, 0, 1].map((i) => (
                <mesh key={`v${i}`} position={[i * 1.2, 0.05, 0]}>
                  <boxGeometry args={[0.02, 0.03, 4.6 * k3]}/>
                  <meshStandardMaterial color="#000" transparent opacity={0.8 * k3}/>
                </mesh>
              ))}
              {[-1, 0, 1].map((i) => (
                <mesh key={`h${i}`} position={[0, 0.05, i * 1.2]}>
                  <boxGeometry args={[4.6 * k3, 0.03, 0.02]}/>
                  <meshStandardMaterial color="#000" transparent opacity={0.8 * k3}/>
                </mesh>
              ))}
            </group>
          )}

          {/* 封装芯片：一颗 die 浮起来 */}
          {k4 > 0.01 && (
            <group position={[0, 1.0 * k4, 0]} scale={k4}>
              <RBox w={1.7} h={0.30} d={1.7} mat="package" r={0.05}/>
              <RBox w={1.2} h={0.08} d={1.2} y={0.19} mat="siliconTop" r={0.02}/>
              {Array.from({length: 6}).map((_, i) => (
                <RBox key={i} w={0.08} h={0.16} d={0.08} r={0.02}
                  x={-0.55 + i * 0.22} y={-0.23} mat="tungsten"/>
              ))}
            </group>
          )}
        </group>
      </ThreeCanvas>

      <div style={{position: "absolute", left: 0, right: 0, bottom: 178,
        display: "flex", justifyContent: "center", gap: 26, fontFamily: F}}>
        {[["① 测试", k2], ["② 划片", k3], ["③ 封装", k4]].map(([t, k], i) => (
          <div key={i} style={{
            fontSize: 24, padding: "10px 24px", borderRadius: 10,
            color: (k as number) > 0.4 ? "#fff" : UI.ink3,
            background: (k as number) > 0.4 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================
   幕 15：收束（回到整体 + 三个要点）
   ============================================================ */
export const S15End: React.FC<{f: number; dur: number; beats: number[]}> = ({f, dur, beats}) => {
  const {width, height} = useVideoConfig();
  const k1 = seg(f, beats[0] ?? 6, 24);
  const k2 = seg(f, beats[1] ?? 60, 24);
  const k3 = seg(f, beats[2] ?? 120, 24);
  const k4 = seg(f, beats[3] ?? 200, 26);

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [0.0, 2.6, 10.6], fov: 32, near: 0.1, far: 200}}
        shadows style={{width: "100%", height: "100%"}}>
        <BG/><Lights/>

        <group position={[0, -0.4, 0]} rotation={[0, f * 0.10, 0]}>
          <Wafer r={2.4} glow={0.5 + 0.4 * pulse(f, 60)}/>
          <group position={[0, 0.12, 0]}>
            <FeolLayer w={2.9} d={1.9} devices={5} grow={k1} hi={0.5}/>
          </group>
          <group position={[0, 0.34, 0]}>
            <BeolStack w={1.9} d={1.3} layers={5} grow={k2} baseY={0}/>
          </group>
        </group>
      </ThreeCanvas>

      {/* 三个要点 */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 178,
        display: "flex", justifyContent: "center", gap: 40, fontFamily: F}}>
        {[
          ["前道：自对准", "用结构自己当掩模", k3, C.orange600],
          ["后道：反过来做", "先挖沟再填铜", k3, C.deepOrange600],
          ["450 ℃ 硬墙", "高温做器件，低温做互连", k4, C.teal300],
        ].map(([a, b, k, col], i) => (
          <div key={i} style={{
            opacity: k as number,
            textAlign: "center",
            padding: "14px 26px",
            borderRadius: 12,
            background: "rgba(255,255,255,0.05)",
            border: `1px solid ${col}55`,
            transform: `translateY(${(1 - (k as number)) * 16}px)`,
          }}>
            <div style={{fontSize: 26, color: col as string, fontWeight: 700}}>{a as string}</div>
            <div style={{fontSize: 20, color: UI.ink2, marginTop: 6}}>{b as string}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

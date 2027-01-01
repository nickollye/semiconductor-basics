import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg} from "./motion";

/* ============================================================
   3D 幕的共用：背景 + 灯光 + 相机
   ============================================================ */

const Lights: React.FC = () => (
  <>
    {/* 与 2D 一致：左上前主光 */}
    <ambientLight intensity={1.25}/>
    <directionalLight position={[-6, 9, 5]} intensity={3.4} castShadow
      shadow-mapSize={[1024, 1024]}/>
    {/* 右后冷色补光 */}
    <directionalLight position={[7, 3, -4]} intensity={1.2} color="#6fa8dd"/>
    {/* 后方暖色轮廓 */}
    <pointLight position={[0, 4, -7]} intensity={24} color="#ffd166" distance={26}/>
  </>
);

const BG: React.FC = () => (
  <>
    <color attach="background" args={["#060910"]}/>
    <fog attach="fog" args={["#060910", 45, 95]}/>
  </>
);

/* 器件：与 2D 的精绘同一套配色 */
const Die: React.FC<{op?: number}> = () => (
  <group>
    <mesh position={[0, -1.5, 0]} receiveShadow>
      <boxGeometry args={[8, 3, 8]}/>
      <meshStandardMaterial color="#4a4a58" roughness={0.60} metalness={0.08}/>
    </mesh>
  </group>
);

/* ============================================================
   01 开场：芯片俯瞰 → 推近
   ============================================================ */
export const P01_3D: React.FC<{f: number; beats: number[]}> = ({f, beats}) => {
  const {width, height} = useVideoConfig();
  const t = f / 30;

  /* 相机：从晶圆全景推近到单个 die */
  const zk = eio(clamp((f - 25) / 210));
  const dist = 26 - 15 * zk;
  const camY = dist * 0.62 + 0.6;
  const camZ = dist * 0.80;
  const camX = 0;

  /* die 阵列：11×11，切道 0.16 */
  const PITCH = 1.55, DIE = 1.36;
  const dies: [number, number][] = [];
  for (let i = -5; i <= 5; i++)
    for (let j = -5; j <= 5; j++) {
      if (i * i + j * j > 28) continue;      // 裁成圆形
      dies.push([i * PITCH, j * PITCH]);
    }

  const grow = seg(f, 2, 26);

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [camX, camY, camZ], fov: 38, near: 0.1, far: 140}}
        shadows style={{position: "absolute", inset: 0}}>
        <BG/>
        <Lights/>

        {/* 晶圆：圆盘 + 边缘倒角 */}
        <mesh position={[0, -0.55, 0]} receiveShadow>
          <cylinderGeometry args={[9.2, 9.0, 0.55, 96]}/>
          <meshStandardMaterial color="#3d4a5c" roughness={0.38} metalness={0.45}/>
        </mesh>
        {/* 晶圆表面高光带 */}
        <mesh position={[0, -0.27, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[9.0, 96]}/>
          <meshStandardMaterial color="#556880" roughness={0.30} metalness={0.55}/>
        </mesh>

        {/* die 阵列：每块是一个小芯片，间隙是切割道 */}
        {dies.map(([x, z], i) => {
          const k = seg(f, 4 + (i % 14) * 0.9, 20);
          if (k <= 0) return null;
          const s = DIE * eo(k);
          return (
            <group key={i} position={[x, -0.26 + 0.075, z]}>
              {/* 芯片本体 */}
              <mesh castShadow>
                <boxGeometry args={[s, 0.15, s]}/>
                <meshStandardMaterial color="#5cc8e8" roughness={0.34} metalness={0.28}
                  emissive="#1d6f8f" emissiveIntensity={0.30}/>
              </mesh>
              {/* 芯片上的电路纹路（细条） */}
              <mesh position={[0, 0.085, 0]}>
                <boxGeometry args={[s * 0.72, 0.012, s * 0.72]}/>
                <meshStandardMaterial color="#8ee4ff" roughness={0.25} metalness={0.35}
                  emissive="#5cc8e8" emissiveIntensity={0.55}/>
              </mesh>
            </group>
          );
        })}

        {/* notch：晶圆缺口，一眼认出是晶圆 */}
        <mesh position={[0, -0.30, 9.1]}>
          <boxGeometry args={[0.8, 0.36, 0.5]}/>
          <meshStandardMaterial color="#060910" roughness={0.9} metalness={0}/>
        </mesh>

        {/* 推近时压暗晶圆，突出器件 */}
        {zk > 0.4 && (
          <mesh position={[0, 6.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[40, 40]}/>
            <meshBasicMaterial color="#060910" transparent opacity={0.55 * clamp((zk - 0.4) / 0.6)}
              side={2}/>
          </mesh>
        )}

        {/* 推近后：单个 die 里的晶体管剖面 */}
        {zk > 0.55 && (
          <group position={[0, 0.05, 0]} scale={Math.max(0.01, 0.8 + 5.4 * (zk - 0.55))}>
            <mesh position={[0, -0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.6, 1.0, 1.4]}/>
              <meshStandardMaterial color="#4a4a58" roughness={0.62} metalness={0.10}/>
            </mesh>
            <mesh position={[-0.72, -0.2, 0]} castShadow>
              <boxGeometry args={[0.68, 0.42, 1.3]}/>
              <meshStandardMaterial color="#3f9fc4" roughness={0.42} metalness={0.16}/>
            </mesh>
            <mesh position={[0.72, -0.2, 0]} castShadow>
              <boxGeometry args={[0.68, 0.42, 1.3]}/>
              <meshStandardMaterial color="#3f9fc4" roughness={0.42} metalness={0.16}/>
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <boxGeometry args={[0.8, 0.10, 1.2]}/>
              <meshStandardMaterial color="#9fe8ff" emissive="#9fe8ff" emissiveIntensity={0.8}
                roughness={0.2} metalness={0.1}/>
            </mesh>
            <mesh position={[0, 0.34, 0]} castShadow>
              <boxGeometry args={[0.9, 0.32, 1.1]}/>
              <meshStandardMaterial color="#ffb340" roughness={0.35} metalness={0.30}/>
            </mesh>
          </group>
        )}
      </ThreeCanvas>

      <svg width={width} height={height} style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
        <g fontFamily={F} opacity={seg(f, beats[0], 16)}>
          <rect x={88} y={78} width={6} height={30} fill={PAL.ok} rx={3}/>
          <text x={110} y={104} fill={PAL.ok} fontSize={24} letterSpacing={4} fontFamily={MONO} stroke="#000000" strokeWidth={7} paintOrder="stroke">
            01 · 开场
          </text>
          <text x={88} y={196} fill="#fff" fontSize={56} fontWeight={800} stroke="#000000" strokeWidth={7} paintOrder="stroke">
            一片晶圆，几百亿个晶体管
          </text>
        </g>

        {/* 推近后：器件标注 */}
        {(() => {
          const k = clamp((f - 150) / 40);
          if (k <= 0) return null;
          return (
            <g fontFamily={F} opacity={k}>
              <line x1={636} y1={300} x2={520} y2={250} stroke={PAL.depl} strokeWidth={2}/>
              <text x={508} y={244} fill={PAL.depl} fontSize={26} textAnchor="end" fontWeight={700} stroke="#000000" strokeWidth={7} paintOrder="stroke">栅极</text>
              <line x1={470} y1={392} x2={360} y2={430} stroke={PAL.n} strokeWidth={2}/>
              <text x={348} y={438} fill={PAL.n} fontSize={26} textAnchor="end" fontWeight={700} stroke="#000000" strokeWidth={7} paintOrder="stroke">源极</text>
              <line x1={690} y1={392} x2={800} y2={430} stroke={PAL.n} strokeWidth={2}/>
              <text x={812} y={438} fill={PAL.n} fontSize={26} fontWeight={700} stroke="#000000" strokeWidth={7} paintOrder="stroke">漏极</text>
              <line x1={600} y1={430} x2={520} y2={470} stroke={PAL.dim} strokeWidth={2}/>
              <text x={508} y={478} fill={PAL.dim} fontSize={24} textAnchor="end" stroke="#000000" strokeWidth={7} paintOrder="stroke">衬底</text>
            </g>
          );
        })()}

        {/* 右侧：口径标注 */}
        <g fontFamily={F} opacity={seg(f, 20, 20)}>
          <text x={1830} y={300} fill={PAL.dim} fontSize={21} textAnchor="end" stroke="#000000" strokeWidth={7} paintOrder="stroke">300 mm 晶圆</text>
          <text x={1830} y={332} fill={PAL.dim} fontSize={21} textAnchor="end" stroke="#000000" strokeWidth={7} paintOrder="stroke">每片切出上千颗芯片</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ============================================================
   13 版图：分层剥离
   ============================================================ */

/* 一层版图：平面 + 厚度 */
const Layer: React.FC<{
  y: number; color: string; op: number; w?: number; d?: number;
  glow?: number; label?: string;
}> = ({y, color, op, w = 5.2, d = 3.4, glow = 0}) => (
  <mesh position={[0, y, 0]} castShadow receiveShadow visible={op > 0.02}>
    <boxGeometry args={[w, 0.10, d]}/>
    <meshStandardMaterial
      color={color} roughness={0.48} metalness={0.14}
      transparent opacity={op}
      emissive={color} emissiveIntensity={glow}/>
  </mesh>
);

export const P13_3D: React.FC<{f: number; beats: number[]}> = ({f, beats}) => {
  const {width, height} = useVideoConfig();
  const t = f / 30;

  /* 前 4 层依次上浮出现，第 5 层（栅）压在最上 */
  const L = [
    {c: "#8a8a9a", name: "阱"},        // 0 阱
    {c: "#5fc4e8", name: "有源"},      // 1 有源
    {c: "#ffb340", name: "多晶"},      // 2 多晶
    {c: "#c9d8e8", name: "接触"},      // 3 接触
    {c: "#ffd166", name: "金属1"},     // 4 金属
  ];

  /* 固定视角：之前相机随 t 摆动，每帧微小变化会读成"抖" */
  const camX = -7.2;
  const camZ = 7.6;
  const camY = 5.6;

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [camX, camY, camZ], fov: 40, near: 0.1, far: 120}}
        shadows style={{position: "absolute", inset: 0}}>
        <BG/>
        <Lights/>

        {/* 五层依次落位，中间拉开间距再合成 */}
        {L.map((layer, i) => {
          const k = seg(f, beats[1] + i * 18, 30);
          if (k <= 0) return null;
          const settled = -1.6 + i * 0.52;
          const floatY = settled + (1 - eo(k)) * 2.6;
          return (
            <group key={i}>
              <Layer y={floatY} color={layer.c} op={Math.min(1, k * 1.6)}
                glow={i === 2 ? 0.25 : 0}/>
            </group>
          );
        })}

        {/* 地面反光 */}
        <mesh position={[0, -2.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[26, 26]}/>
          <meshStandardMaterial color="#0b1622" roughness={0.80} metalness={0.10}/>
        </mesh>
      </ThreeCanvas>

      <svg width={width} height={height} style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
        <g fontFamily={F} opacity={seg(f, beats[0], 16)}>
          <rect x={88} y={78} width={6} height={30} fill={PAL.ok} rx={3}/>
          <text x={110} y={104} fill={PAL.ok} fontSize={24} letterSpacing={4} fontFamily={MONO} stroke="#000000" strokeWidth={7} paintOrder="stroke">
            13 · 版图
          </text>
          <text x={88} y={176} fill="#fff" fontSize={56} fontWeight={800} stroke="#000000" strokeWidth={7} paintOrder="stroke">
            一层一层叠出来
          </text>
        </g>

        {/* 左侧：这是什么 */}
        <g fontFamily={F} opacity={seg(f, 30, 20)}>
          <rect x={88} y={250} width={330} height={168} rx={10}
            fill="rgba(6,9,16,0.72)" stroke="rgba(120,170,230,0.28)" strokeWidth={1.2}/>
          <text x={112} y={288} fill={PAL.ink} fontSize={22} fontWeight={700} stroke="#000000" strokeWidth={7} paintOrder="stroke">版图 = 制造用的图纸</text>
          <text x={112} y={320} fill={PAL.dim} fontSize={20} stroke="#000000" strokeWidth={7} paintOrder="stroke">每一层是一种材料</text>
          <text x={112} y={346} fill={PAL.dim} fontSize={20} stroke="#000000" strokeWidth={7} paintOrder="stroke">按顺序叠上去</text>
          <text x={112} y={382} fill={PAL.ok} fontSize={20} stroke="#000000" strokeWidth={7} paintOrder="stroke">叠完就是一颗芯片</text>
        </g>

        {/* 层名标注 */}
        <g fontFamily={F}>
          {L.map((l, i) => {
            const k = seg(f, beats[1] + i * 18 + 8, 18);
            if (k <= 0) return null;
            return (
              <g key={i} opacity={Math.min(1, k * 2)}>
                <circle cx={1520} cy={330 + i * 62} r={6} fill={l.c}/>
                <text x={1542} y={337 + i * 62} fill={PAL.ink} fontSize={21} stroke="#000000" strokeWidth={7} paintOrder="stroke">{l.name}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ============================================================
   20 FinFET 与 GAA 对比
   ============================================================ */

const Planar: React.FC<{op: number}> = ({op}) => (
  <group visible={op > 0.02}>
    <mesh position={[0, -0.6, 0]} receiveShadow>
      <boxGeometry args={[3.4, 1.2, 2.2]}/>
      <meshStandardMaterial color="#4a4a58" roughness={0.60} metalness={0.08}
        transparent opacity={op}/>
    </mesh>
    {/* 栅极：只有上面 */}
    <mesh position={[0, 0.28, 0]} castShadow>
      <boxGeometry args={[1.2, 0.45, 2.0]}/>
      <meshStandardMaterial color="#ffb340" roughness={0.35} metalness={0.30}
        transparent opacity={op}/>
    </mesh>
  </group>
);

const FinFet: React.FC<{op: number}> = ({op}) => (
  <group visible={op > 0.02}>
    {/* 衬底 */}
    <mesh position={[0, -1.0, 0]} receiveShadow>
      <boxGeometry args={[3.4, 0.8, 2.2]}/>
      <meshStandardMaterial color="#4a4a58" roughness={0.60} metalness={0.08}
        transparent opacity={op}/>
    </mesh>
    {/* 鳍（立起来） */}
    <mesh position={[0, 0.1, 0]} castShadow>
      <boxGeometry args={[2.6, 1.3, 0.5]}/>
      <meshStandardMaterial color="#3f9fc4" roughness={0.45} metalness={0.12}
        transparent opacity={op}/>
    </mesh>
    {/* 栅极：三面抱 */}
    <mesh position={[0, 0.22, 0]} castShadow>
      <boxGeometry args={[1.1, 1.5, 1.1]}/>
      <meshStandardMaterial color="#ffb340" roughness={0.35} metalness={0.30}
        transparent opacity={op * 0.92}/>
    </mesh>
  </group>
);

const GAA: React.FC<{op: number}> = ({op}) => (
  <group visible={op > 0.02}>
    {/* 两层悬空纳米片 */}
    {[-0.1, 0.55].map((y, i) => (
      <mesh key={i} position={[0, y, 0]} castShadow>
        <boxGeometry args={[2.6, 0.22, 0.9]}/>
        <meshStandardMaterial color="#3f9fc4" roughness={0.45} metalness={0.12}
          emissive="#1a5a7a" emissiveIntensity={0.2} transparent opacity={op}/>
      </mesh>
    ))}
    {/* 栅极：四面全包 */}
    <mesh position={[0, 0.22, 0]} castShadow>
      <boxGeometry args={[1.2, 1.9, 1.5]}/>
      <meshStandardMaterial color="#ffb340" roughness={0.35} metalness={0.30}
        transparent opacity={op * 0.55}/>
    </mesh>
  </group>
);

export const P20_3D: React.FC<{f: number; beats: number[]}> = ({f, beats}) => {
  const {width, height} = useVideoConfig();
  const t = f / 30;

  const k1 = seg(f, beats[1] + 2, 24);
  const k2 = seg(f, beats[3] + 2, 24);
  const k3 = seg(f, beats[5] + 2, 24);

  const camX = Math.sin(-0.18 + t * 0.10) * 0.045 * 11;
  const camZ = 11.4;
  const camY = 4.4;

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: [camX, camY, camZ], fov: 42, near: 0.1, far: 120}}
        shadows style={{position: "absolute", inset: 0}}>
        <BG/>
        <Lights/>

        <group position={[-5.6, -0.2, 0]}><Planar op={k1}/></group>
        <group position={[0, 0, 0]}><FinFet op={k2}/></group>
        <group position={[5.6, -0.2, 0]}><GAA op={k3}/></group>
      </ThreeCanvas>

      <svg width={width} height={height} style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
        <g fontFamily={F} opacity={seg(f, beats[0], 16)}>
          <rect x={88} y={78} width={6} height={30} fill={PAL.ok} rx={3}/>
          <text x={110} y={104} fill={PAL.ok} fontSize={24} letterSpacing={4} fontFamily={MONO} stroke="#000000" strokeWidth={7} paintOrder="stroke">
            20 · 结构演进
          </text>
          <text x={88} y={176} fill="#fff" fontSize={56} fontWeight={800} stroke="#000000" strokeWidth={7} paintOrder="stroke">
            把沟道包得更紧
          </text>
        </g>

        {/* 三段标注 */}
        {[
          {x: 340, k: k1, t: "平面", s: "1 面", c: PAL.dim},
          {x: 960, k: k2, t: "FinFET", s: "3 面", c: PAL.ok},
          {x: 1580, k: k3, t: "GAA", s: "4 面", c: PAL.depl},
        ].map((it, i) => (
          <g key={i} opacity={Math.min(1, it.k * 2)} fontFamily={F}>
            <text x={it.x} y={870} fill={it.c} fontSize={28} textAnchor="middle" fontWeight={700} stroke="#000000" strokeWidth={7} paintOrder="stroke">
              {it.t}
            </text>
            <text x={it.x} y={906} fill={PAL.dim} fontSize={22} textAnchor="middle" stroke="#000000" strokeWidth={7} paintOrder="stroke">
              栅控 {it.s}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

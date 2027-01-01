import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";

/* ============================================================
   3D 测试：MOS 剖面立体化
   所有动画必须用 useCurrentFrame 驱动（禁止 useFrame，否则渲染闪烁）
   ============================================================ */

const Si = "#4a4a58";
const SiTop = "#6b6b80";
const NPlus = "#1f7ba3";
const Gate = "#ffb340";
const Chan = "#9fe8ff";

/* 衬底组：底座 + 源漏 + 栅极 */
const Device: React.FC<{inv: number; pinch: number}> = ({inv, pinch}) => {
  const W = 8;      // 宽
  const D = 4;      // 深
  const Hs = 3;     // 衬底高
  const Hsd = 0.9;  // 源漏高
  const Hg = 0.6;   // 栅极高
  const wsd = 2.2;  // 源漏宽
  const wg = 4.4;   // 栅极宽

  return (
    <group>
      {/* 衬底 */}
      <mesh position={[0, -Hs / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, Hs, D]}/>
        <meshStandardMaterial color={Si} roughness={0.55} metalness={0.15}/>
      </mesh>

      {/* 源 / 漏 */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 - wsd / 2), Hsd / 2, 0]} castShadow>
          <boxGeometry args={[wsd, Hsd, D * 0.95]}/>
          <meshStandardMaterial color={NPlus} roughness={0.35} metalness={0.4}/>
        </mesh>
      ))}

      {/* 反型层（薄板） */}
      {inv > 0.01 && (
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[(W - 2 * wsd) * (1 - pinch * 0.35), 0.06 + 0.12 * inv, D * 0.9]}/>
          <meshStandardMaterial
            color={Chan} emissive={Chan} emissiveIntensity={0.6 * inv}
            roughness={0.2} transparent opacity={0.92}/>
        </mesh>
      )}

      {/* 栅氧 */}
      <mesh position={[0, 0.9 + 0.08, 0]}>
        <boxGeometry args={[wg + 0.5, 0.16, D * 0.9]}/>
        <meshStandardMaterial color="#a8d8e8" transparent opacity={0.45} roughness={0.1}/>
      </mesh>

      {/* 栅极 */}
      <mesh position={[0, 0.9 + 0.16 + Hg / 2, 0]} castShadow>
        <boxGeometry args={[wg, Hg, D * 0.85]}/>
        <meshStandardMaterial color={Gate} roughness={0.25} metalness={0.75}/>
      </mesh>
    </group>
  );
};

export const Demo3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  /* 缓慢环绕，用 frame 驱动 */
  const t = frame / 30;
  const angle = -0.35 + Math.sin(t * 0.55) * 0.28;
  const pitch = 0.62 + Math.sin(t * 0.37) * 0.06 + 0.04 * Math.min(1, frame / 60);

  const inv = Math.min(1, Math.max(0, (frame - 20) / 40));
  const pinch = Math.min(1, Math.max(0, (frame - 70) / 45)) * 0.9;

  /* 相机绕器件转 */
  const R = 13;
  const camX = Math.sin(angle) * R * Math.cos(pitch * 0.4);
  const camY = Math.sin(pitch) * R * 0.55 + 1.2;
  const camZ = Math.cos(angle) * R * Math.cos(pitch * 0.4);

  return (
    <AbsoluteFill style={{backgroundColor: "#060910"}}>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(circle at 40% 45%, rgba(30,72,128,0.45) 0%, rgba(6,9,16,0) 62%)",
      }}/>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{position: [camX, camY, camZ], fov: 42, near: 0.1, far: 100}}
        style={{position: "absolute", inset: 0}}
      >
        <color attach="background" args={["#060910"]}/>
        <fog attach="fog" args={["#060910", 14, 26]}/>

        {/* 灯光：主光 + 补光 + 轮廓光 */}
        <ambientLight intensity={0.28}/>
        <directionalLight position={[6, 9, 5]} intensity={2.1} castShadow
          shadow-mapSize={[1024, 1024]}/>
        <directionalLight position={[-7, 4, -5]} intensity={0.7} color="#5b8fd0"/>
        <pointLight position={[0, 5, -7]} intensity={18} color="#ffd166" distance={20}/>

        <Device inv={inv} pinch={pinch}/>

        {/* 地面反光板 */}
        <mesh position={[0, -3.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 30]}/>
          <meshStandardMaterial color="#0b1622" roughness={0.8} metalness={0.3}/>
        </mesh>
      </ThreeCanvas>

      {/* 2D 叠加层：标题与标注 */}
      <svg width={width} height={height} style={{position: "absolute", inset: 0, pointerEvents: "none"}}>
        <g fontFamily='"Microsoft YaHei",sans-serif'>
          <rect x={88} y={78} width={6} height={30} fill="#5ee6a8" rx={3}/>
          <text x={110} y={104} fill="#5ee6a8" fontSize={22} letterSpacing={4}
            fontFamily='"JetBrains Mono",Consolas,monospace'>3D 测试</text>
          <text x={88} y={168} fill="#fff" fontSize={54} fontWeight={800}>立体视角能带来什么</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

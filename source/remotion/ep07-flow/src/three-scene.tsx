import React from "react";
import {ThreeCanvas} from "@remotion/three";
import {useCurrentFrame, useVideoConfig, AbsoluteFill} from "remotion";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg} from "./motion";

/* ============================================================
   EP07 的 3D 场景件
   材质是为"半导体工艺"专门调的：
     硅       —— 暗灰蓝，半哑光，带轻微金属感（真实硅片抛光面反光但不明亮）
     氧化层   —— 淡青，半透，高光锐（玻璃质）
     栅极/金属 —— 暖金/铜色，金属度高，粗糙度低
     钨塞     —— 冷灰，金属度中高
     光刻胶   —— 琥珀色，半透
     介质     —— 冷灰紫，完全哑光
   ============================================================ */

import {M, C, VIEW, LAYOUT} from "./design";
export const MAT = M;

/** 三点布光：左上前主光 + 右后冷补光 + 后方暖轮廓 */
export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.95}/>
    <directionalLight position={[-7, 10, 8]} intensity={1.8}/>
    <directionalLight position={[8, 5, -4]} intensity={0.55} color="#bcd4ee"/>
    <directionalLight position={[0, -4, 6]} intensity={0.35} color="#e8f0ff"/>
  </>
);

/** 背景：深空 + 远处雾，让结构从暗处"浮"出来 */
export const BG: React.FC = () => (
  <>
    <color attach="background" args={["#080b12"]}/>
    <fog attach="fog" args={["#080b12", 38, 92]}/>
  </>
);

/* ============================================================
   地面接收阴影（可选）
   ============================================================ */
export const Ground: React.FC<{y?: number; size?: number; opacity?: number}> = ({
  y = -3, size = 30, opacity = 0.22,
}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={[size, size]}/>
    <meshStandardMaterial color="#0e1420" transparent opacity={opacity}
      metalness={0.1} roughness={0.95}/>
  </mesh>
);

/* ============================================================
   基础盒 —— 所有 3D 结构都用它拼
   ============================================================ */
export const Box: React.FC<{
  x?: number; y?: number; z?: number;
  w: number; h: number; d: number;
  mat: keyof typeof MAT;
  op?: number;
  sx?: number; sy?: number; sz?: number;
  emissive?: string;
  emissiveIntensity?: number;
  rot?: [number, number, number];
}> = ({x = 0, y = 0, z = 0, w, h, d, mat, op = 1, sx = 1, sy = 1, sz = 1,
  emissive, emissiveIntensity = 0, rot}) => {
  const m = MAT[mat];
  return (
    <mesh position={[x, y, z]}
      scale={[sx, sy, sz]}
      rotation={rot}
      castShadow
      receiveShadow>
      <boxGeometry args={[w, h, d]}/>
      <meshStandardMaterial
        color={m.color}
        metalness={m.metalness}
        roughness={m.roughness}
        transparent={(m.transparent || op < 1)}
        opacity={(m.opacity ?? 1) * op}
        emissive={emissive || "#000000"}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/* ============================================================
   圆角盒 —— 用 ExtrudeGeometry + bevel 做倒角，
   参考图那种"棱角柔和"的观感全靠它
   ============================================================ */
import * as THREE from "three";
import {useMemo} from "react";

export const RBox: React.FC<{
  x?: number; y?: number; z?: number;
  w: number; h: number; d: number;
  mat: keyof typeof MAT;
  r?: number;          // 倒角半径
  op?: number;
  sx?: number; sy?: number; sz?: number;
  emissive?: string;
  emissiveIntensity?: number;
  rot?: [number, number, number];
}> = ({x = 0, y = 0, z = 0, w, h, d, mat, r = 0.035, op = 1,
  sx = 1, sy = 1, sz = 1, emissive, emissiveIntensity = 0, rot}) => {
  const geo = useMemo(() => {
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    const shape = new THREE.Shape();
    const hw = w / 2 - rr, hh = h / 2 - rr;
    shape.moveTo(-hw, -hh - rr);
    shape.lineTo(hw, -hh - rr);
    shape.quadraticCurveTo(hw + rr, -hh - rr, hw + rr, -hh);
    shape.lineTo(hw + rr, hh);
    shape.quadraticCurveTo(hw + rr, hh + rr, hw, hh + rr);
    shape.lineTo(-hw, hh + rr);
    shape.quadraticCurveTo(-hw - rr, hh + rr, -hw - rr, hh);
    shape.lineTo(-hw - rr, -hh);
    shape.quadraticCurveTo(-hw - rr, -hh - rr, -hw, -hh - rr);
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(d - rr * 2, 0.001),
      bevelEnabled: true,
      bevelSize: rr,
      bevelThickness: rr,
      bevelSegments: 3,
      curveSegments: 6,
    });
    g.center();
    return g;
  }, [w, h, d, r]);

  const m = MAT[mat];
  return (
    <mesh position={[x, y, z]} scale={[sx, sy, sz]} rotation={rot}
      geometry={geo} castShadow receiveShadow>
      <meshStandardMaterial
        color={m.color}
        metalness={m.metalness}
        roughness={m.roughness}
        transparent={(m.transparent || op < 1)}
        opacity={(m.opacity ?? 1) * op}
        emissive={emissive || "#000000"}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/** 圆柱（晶圆、坩埚、磨头） */
export const Cyl: React.FC<{
  x?: number; y?: number; z?: number;
  r: number; h: number;
  mat: keyof typeof MAT;
  seg?: number;
  op?: number;
  sx?: number; sy?: number;
  emissive?: string;
  emissiveIntensity?: number;
}> = ({x = 0, y = 0, z = 0, r, h, mat, seg = 48, op = 1, sx = 1, sy = 1,
  emissive, emissiveIntensity = 0}) => {
  const m = MAT[mat];
  return (
    <mesh position={[x, y, z]} scale={[sx, sy, 1]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, seg]}/>
      <meshStandardMaterial
        color={m.color}
        metalness={m.metalness}
        roughness={m.roughness}
        transparent={(m.transparent || op < 1)}
        opacity={(m.opacity ?? 1) * op}
        emissive={emissive || "#000000"}
        emissiveIntensity={emissiveIntensity}
      />
    </mesh>
  );
};

/* ============================================================
   光晕点（离子、电子、原子）
   ============================================================ */
export const GlowDot: React.FC<{
  x: number; y: number; z?: number; r?: number; color?: string; op?: number;
}> = ({x, y, z = 0, r = 0.06, color = "#7fd4ff", op = 1}) => (
  <mesh position={[x, y, z]}>
    <sphereGeometry args={[r, 12, 12]}/>
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4}
      transparent opacity={op} metalness={0} roughness={1}/>
  </mesh>
);

/* ============================================================
   相机预设：三种镜头语言
   ============================================================ */
export type CamPreset = {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
};

export const CAM = VIEW;

/** 在两个相机预设之间插值（用于推近镜头） */
export const lerpCam = (a: CamPreset, b: CamPreset, k: number): CamPreset => ({
  pos: [
    a.pos[0] + (b.pos[0] - a.pos[0]) * k,
    a.pos[1] + (b.pos[1] - a.pos[1]) * k,
    a.pos[2] + (b.pos[2] - a.pos[2]) * k,
  ],
  look: [
    a.look[0] + (b.look[0] - a.look[0]) * k,
    a.look[1] + (b.look[1] - a.look[1]) * k,
    a.look[2] + (b.look[2] - a.look[2]) * k,
  ],
  fov: a.fov + (b.fov - a.fov) * k,
});

/* ============================================================
   3D 幕外壳：统一背景 + 灯光 + 相机
   ============================================================ */
export const Scene3D: React.FC<{
  children: React.ReactNode;
  cam: CamPreset;
  bg?: boolean;
  ground?: boolean;
}> = ({children, cam, bg = true, ground = false}) => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: "#080b12"}}>
      <ThreeCanvas width={width} height={height}
        camera={{position: cam.pos, fov: cam.fov, near: 0.1, far: 200}}
        shadows
        style={{width: "100%", height: "100%"}}
      >
        {bg && <BG/>}
        <Lights/>
        <CameraRig cam={cam}/>
        {ground && <Ground/>}
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** 相机跟随（用 useThree 在 R3F 里改相机） */
import {useThree} from "@react-three/fiber";
import {useEffect} from "react";

const CameraRig: React.FC<{cam: CamPreset}> = ({cam}) => {
  const {camera} = useThree();
  useEffect(() => {
    camera.position.set(...cam.pos);
    camera.lookAt(...cam.look);
    // @ts-ignore
    if (camera.fov !== cam.fov) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
  });
  return null;
};

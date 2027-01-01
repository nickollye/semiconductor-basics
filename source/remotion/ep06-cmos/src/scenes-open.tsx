import React from "react";
import {useCurrentFrame} from "remotion";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eo, eio, seg, lerp} from "./motion";

/* ============================================================
   01 开场：晶圆 → 推近到单个 die → 器件剖面
   全部 2D。真实晶圆是镜面抛光面 + 彩虹反光，不是凸起的格子。
   ============================================================ */

const CX = 960, CY = 520;

/* 晶圆：镜面圆 + 切割道网格 + 彩虹边 */
const Wafer: React.FC<{op: number; scale: number}> = ({op, scale}) => {
  if (op <= 0.01) return null;
  const R = 400 * scale;
  const step = 44 * scale;

  /* 切割道：竖线 + 横线，裁在圆内 */
  const lines: React.ReactNode[] = [];
  for (let x = -R; x <= R; x += step) {
    const half = Math.sqrt(Math.max(0, R * R - x * x));
    lines.push(
      <line key={"v" + x} x1={CX + x} y1={CY - half} x2={CX + x} y2={CY + half}
        stroke="#8fd4f0" strokeWidth={1} opacity={0.10}/>
    );
  }
  for (let y = -R; y <= R; y += step) {
    const half = Math.sqrt(Math.max(0, R * R - y * y));
    lines.push(
      <line key={"h" + y} x1={CX - half} y1={CY + y} x2={CX + half} y2={CY + y}
        stroke="#8fd4f0" strokeWidth={1} opacity={0.10}/>
    );
  }

  return (
    <g opacity={op}>
      {/* 底部阴影 */}
      <ellipse cx={CX} cy={CY + R * 0.06} rx={R * 1.03} ry={R * 0.99} fill="#000" opacity={0.5}/>

      {/* 晶圆本体：径向渐变模拟抛光面 */}
      <circle cx={CX} cy={CY} r={R} fill="url(#wBase)"/>
      {/* 彩虹薄膜干涉（三个偏心圆叠出彩色带） */}
      <circle cx={CX} cy={CY} r={R} fill="url(#wRainA)" opacity={0.55}/>
      <circle cx={CX} cy={CY} r={R} fill="url(#wRainB)" opacity={0.40}/>
      {/* 左上镜面高光 */}
      <ellipse cx={CX - R * 0.28} cy={CY - R * 0.32} rx={R * 0.46} ry={R * 0.30}
        fill="url(#wSpec)" opacity={0.72}/>
      {/* 右下反光带 */}
      <ellipse cx={CX + R * 0.30} cy={CY + R * 0.34} rx={R * 0.34} ry={R * 0.18}
        fill="url(#wSpec2)" opacity={0.35}/>

      {/* 切割道 */}
      {lines}

      {/* 边缘亮圈（厚度感） */}
      <circle cx={CX} cy={CY} r={R - 1} fill="none" stroke="#9fd8ee" strokeWidth={2.2} opacity={0.42}/>
      <circle cx={CX} cy={CY} r={R - 3.5} fill="none" stroke="#0a1520" strokeWidth={1.6} opacity={0.55}/>

      {/* notch 缺口 */}
      {op > 0.2 && (
        <path d={`M${CX - 13 * scale},${CY + R - 1} L${CX},${CY + R - 26 * scale} L${CX + 13 * scale},${CY + R - 1} Z`}
          fill="#05080f" stroke="#9fd8ee" strokeWidth={1.4} opacity={0.9}/>
      )}
    </g>
  );
};

/* 器件剖面（推近后出现） */
const DeviceCut: React.FC<{op: number; inv: number; s: number}> = ({op, inv, s}) => {
  if (op <= 0.01) return null;
  return (
    <g opacity={op} transform={`translate(${CX},600) scale(${s})`}>
      {/* 衬底 */}
      <rect x={-300} y={0} width={600} height={250} rx={4} fill="url(#gSub)"/>
      <rect x={-300} y={0} width={600} height={250} fill="url(#lat)"/>
      {/* 源漏 */}
      <rect x={-300} y={0} width={150} height={96} fill="url(#gNp)"/>
      <rect x={150} y={0} width={150} height={96} fill="url(#gNp)"/>
      {/* 反型层 */}
      <rect x={-150} y={0} width={300} height={16}
        fill="#9fe8ff" opacity={0.5 + 0.5 * inv} filter="url(#glowS)"/>
      {/* 栅氧：紧贴硅面（y=0 上沿 −12） */}
      <rect x={-190} y={-12} width={380} height={12} fill="url(#gOx)" opacity={0.95}/>
      {/* 栅极：紧贴栅氧（−64 ~ −12） */}
      <rect x={-170} y={-64} width={340} height={52} rx={5} fill="url(#gGate)"/>
      <rect x={-158} y={-56} width={316} height={8} rx={4} fill="#fff" opacity={0.4}/>
      {/* 标注 */}
      <g fontFamily={F} fontSize={26} fontWeight={700}>
        <text x={0} y={-88} fill={PAL.depl} textAnchor="middle" stroke="#000000" strokeWidth={7} paintOrder="stroke">栅极</text>
        <text x={-225} y={150} fill={PAL.n} textAnchor="middle" stroke="#000000" strokeWidth={7} paintOrder="stroke">源极</text>
        <text x={225} y={150} fill={PAL.n} textAnchor="middle" stroke="#000000" strokeWidth={7} paintOrder="stroke">漏极</text>
        <text x={0} y={196} fill={PAL.dim} textAnchor="middle" stroke="#000000" strokeWidth={7} paintOrder="stroke">衬底</text>
      </g>
    </g>
  );
};

export const P01_2D: React.FC<{f: number; beats: number[]}> = ({f, beats}) => {
  const zoom = eio(clamp((f - 24) / 200));
  const waferOp = 1 - 0.90 * clamp((zoom - 0.28) / 0.55);
  const waferScale = 1 + 0.42 * zoom;
  const devOp = clamp((zoom - 0.42) / 0.42);
  const inv = clamp((f - 190) / 45);

  const titleOp = seg(f, beats[0], 16);

  return (
    <g>
      <Wafer op={waferOp} scale={waferScale}/>
      <DeviceCut op={devOp} inv={inv} s={1.55}/>

      <g fontFamily={F} opacity={titleOp}>
        <rect x={88} y={78} width={6} height={34} fill={PAL.ok} rx={3}/>
        <text x={112} y={106} fill={PAL.ok} fontSize={24} letterSpacing={4} fontFamily={MONO} stroke="#000000" strokeWidth={7} paintOrder="stroke">
          01 · 开场
        </text>
        <text x={88} y={198} fill="#fff" fontSize={58} fontWeight={800} stroke="#000000" strokeWidth={7} paintOrder="stroke">
          一片晶圆，几百亿个晶体管
        </text>
      </g>

      {/* 右侧口径 */}
      <g fontFamily={F} fontSize={22} opacity={seg(f, 30, 20) * (1 - 0.6 * devOp)}>
        <text x={1840} y={300} fill={PAL.dim} textAnchor="end" stroke="#000000" strokeWidth={7} paintOrder="stroke">300 mm 晶圆</text>
        <text x={1840} y={336} fill={PAL.dim} textAnchor="end" stroke="#000000" strokeWidth={7} paintOrder="stroke">每片切出上千颗芯片</text>
      </g>
    </g>
  );
};

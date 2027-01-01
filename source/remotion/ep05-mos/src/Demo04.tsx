import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {PAL, F, MONO} from "./world";
import {MOS2D, CX, X, Y, L, CH, C} from "./device2d";

const M = '"JetBrains Mono","Consolas",monospace';

/* ============================================================
   动效 demo：反型层（第 4 幕的单幕改造）
   设计要点：
   - 每个元素都有自己的运动曲线，且分阶段入场
   - 电压数字滚动、电场线逐条生长、载流子缓动迁移、反型层从左到右展开
   - 标注弹入（带回弹），不是简单淡入
   ============================================================ */

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/* 带回弹的入场：0 → 1.08 → 1 */
const pop = (k: number) => {
  if (k <= 0) return 0;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};

const seg = (f: number, start: number, dur = 24) => clamp((f - start) / dur);

export const Demo04: React.FC = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const T = durationInFrames / 30;

  /* ① 电压：0 → 1.8 V，滚动增长 */
  const vK = seg(f, 20, 55);
  const v = (1.8 * easeOut(vK)).toFixed(2);

  /* ② 电场线：8 条，逐条从栅极向下生长 */
  const fieldK = (i: number) => seg(f, 55 + i * 5, 18);

  /* ③ 空穴：被斥离表面，向下迁移（缓动 + 越走越慢） */
  const hK = clamp((f - 90) / 60);

  /* ④ 电子：从下方被吸到表面 */
  const eK = clamp((f - 110) / 55);

  /* ⑤ 反型层：从左到右展开 */
  const invK = clamp((f - 150) / 45);

  /* ⑥ 标注 */
  const lab1 = seg(f, 175, 22);
  const lab2 = seg(f, 205, 22);
  const lab3 = seg(f, 235, 22);

  /* 镜头：全程极缓慢推近 */
  const zoom = 1.18 + 0.05 * clamp(f / durationInFrames);

  const ox = 700, oy = 700;

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg, overflow: "hidden"}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 34% 52%, rgba(30,72,128,0.38) 0%, rgba(6,9,16,0) 64%)"}}/>
      <div style={{position: "absolute", inset: 0, opacity: 0.5,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.045) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(120,170,230,0.045) 1px, transparent 1px)",
        backgroundSize: "64px 64px"}}/>

      <svg width={1920} height={1080}>
        <defs>
          {/* 反型层从左到右展开的遮罩 */}
          <clipPath id="invMask">
            <rect x={CH.x0 - 6} y={Y.subTop - 20}
              width={(CH.x1 - CH.x0 + 12) * invK} height={80}/>
          </clipPath>
        </defs>

        <g transform={`translate(${ox},${oy}) scale(${zoom}) translate(${-960},${-540})`}>
          {/* 器件本体（沟道不画，由下面单独做展开动画） */}
          <MOS2D inv={0} hot="sub" op={{sd: 0.85, gate: 1}}/>

          {/* 电场线：从栅极下沿往硅表面长 */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const k = fieldK(i);
            if (k <= 0) return null;
            const x = X.gateL + 24 + i * ((L.wGate - 48) / 7);
            const y0 = Y.oxTop;
            const y1 = Y.oxTop + (Y.subTop - Y.oxTop + 26) * easeOut(k);
            return (
              <g key={i} opacity={0.85}>
                <line x1={x} y1={y0} x2={x} y2={y1} stroke={C.depl} strokeWidth={3.4}/>
                <path d={`M${x - 5},${y1 - 8} L${x},${y1} L${x + 5},${y1 - 8}`}
                  fill="none" stroke={C.depl} strokeWidth={3.4} opacity={k > 0.85 ? 1 : 0}/>
              </g>
            );
          })}

          {/* 空穴：表面附近 → 被推下去 */}
          {Array.from({length: 14}).map((_, i) => {
            const col = i % 7, row = Math.floor(i / 7);
            const x0 = CH.x0 + 18 + col * 42;
            const y0 = Y.subTop + 16 + row * 34;
            const y = y0 + 62 * easeInOut(hK) + Math.sin((f + i * 17) / 14) * 2.5;
            return (
              <g key={`h${i}`} opacity={0.9}>
                <circle cx={x0} cy={y} r={5.5} fill={C.h}/>
                {hK > 0.05 && hK < 0.99 && (
                  <line x1={x0} y1={y - 9} x2={x0} y2={y - 9 - 14 * (1 - hK)}
                    stroke={C.h} strokeWidth={2} opacity={0.35}/>
                )}
              </g>
            );
          })}

          {/* 电子：从深处被吸到表面 */}
          {Array.from({length: 11}).map((_, i) => {
            const x0 = CH.x0 + 22 + i * 26;
            const yDeep = Y.subTop + 210 + (i % 3) * 28;
            const ySurf = Y.subTop + 12;
            const y = yDeep + (ySurf - yDeep) * easeOut(eK);
            return (
              <circle key={`e${i}`} cx={x0} cy={y}
                r={5 + 2 * eK} fill={C.e} opacity={0.35 + 0.6 * eK}/>
            );
          })}

          {/* 反型层：从左到右展开的一条青带 */}
          <g clipPath="url(#invMask)">
            <rect x={CH.x0 - 6} y={Y.subTop} width={CH.x1 - CH.x0 + 12} height={26}
              fill={C.chan} opacity={0.9}/>
            <line x1={CH.x0 - 6} y1={Y.subTop} x2={CH.x1 + 6} y2={Y.subTop}
              stroke="#ffffff" strokeWidth={1.6} opacity={0.35}/>
          </g>
        </g>

        {/* ---------- 标题 ---------- */}
        <g fontFamily={F}>
          <rect x={88} y={78} width={6} height={30} fill={PAL.ok} rx={3}/>
          <text x={110} y={104} fill={PAL.ok} fontSize={22} letterSpacing={4} fontFamily={M}>04 · 反型层</text>
          <text x={88} y={168} fill="#fff" fontSize={54} fontWeight={800}>电场造出的沟道</text>
        </g>

        {/* ---------- 电压表 ---------- */}
        <g fontFamily={M} opacity={seg(f, 12, 18)}>
          <text x={1420} y={104} fill={PAL.dim} fontSize={20}>V_GS</text>
          <text x={1500} y={110} fill={C.depl} fontSize={54} fontWeight={800}>
            {v}<tspan fontSize={26} dx={6}>V</tspan>
          </text>
          {/* 电压条 */}
          <rect x={1420} y={132} width={300} height={8} rx={4} fill="rgba(255,255,255,0.12)"/>
          <rect x={1420} y={132} width={300 * (parseFloat(v) / 1.8)} height={8} rx={4} fill={C.depl}/>
        </g>

        {/* ---------- 标注（弹入 + 引线生长） ---------- */}
        <g fontFamily={M}>
          {/* 反型层 */}
          {lab1 > 0 && (
            <g opacity={Math.min(1, lab1 * 2)}
              transform={`translate(${1180},${Y.subTop - 30}) scale(${0.85 + 0.15 * pop(lab1)}) translate(${-1180},${-(Y.subTop - 30)})`}>
              <line x1={1160} y1={Y.subTop - 30} x2={CH.x1 + 16} y2={Y.subTop + 13}
                stroke={C.chan} strokeWidth={2.2}
                strokeDasharray="5 4" strokeDashoffset={(1 - easeOut(lab1)) * 120}/>
              <text x={1170} y={Y.subTop - 36} fill={C.chan} fontSize={34} fontWeight={800}
                stroke="#060910" strokeWidth={6} paintOrder="stroke">反型层</text>
              <text x={1170} y={Y.subTop + 6} fill={PAL.dim} fontSize={21}>电压感生出来的 n 型薄层</text>
            </g>
          )}

          {/* 空穴被推开 */}
          {lab2 > 0 && (
            <g opacity={Math.min(1, lab2 * 2)}
              transform={`translate(${380},${Y.subTop + 180}) scale(${0.85 + 0.15 * pop(lab2)}) translate(${-380},${-(Y.subTop + 180)})`}>
              <text x={380} y={Y.subTop + 180} fill={C.h} fontSize={25} textAnchor="end"
                stroke="#060910" strokeWidth={5} paintOrder="stroke">空穴被斥离表面</text>
              <line x1={392} y1={Y.subTop + 174} x2={CH.x0 + 30} y2={Y.subTop + 96}
                stroke={C.h} strokeWidth={1.8} strokeDasharray="5 4"/>
            </g>
          )}

          {/* 电子聚集 */}
          {lab3 > 0 && (
            <g opacity={Math.min(1, lab3 * 2)}
              transform={`translate(${380},${Y.subTop - 70}) scale(${0.85 + 0.15 * pop(lab3)}) translate(${-380},${-(Y.subTop - 70)})`}>
              <text x={380} y={Y.subTop - 76} fill={C.e} fontSize={25} textAnchor="end"
                stroke="#060910" strokeWidth={5} paintOrder="stroke">电子被吸到表面</text>
              <line x1={392} y1={Y.subTop - 70} x2={CH.x0 + 40} y2={Y.subTop + 4}
                stroke={C.e} strokeWidth={1.8} strokeDasharray="5 4"/>
            </g>
          )}
        </g>

        {/* ---------- 底部一句话 ---------- */}
        <g opacity={seg(f, 255, 24)} fontFamily={F}>
          <rect x={560} y={900} width={800} height={62} rx={10}
            fill="rgba(94,230,168,0.10)" stroke={PAL.ok} strokeWidth={1.4}/>
          <text x={960} y={941} fill={PAL.ok} fontSize={26} textAnchor="middle" fontWeight={700}>
            栅压够了，硅表面就变成了一条导线
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

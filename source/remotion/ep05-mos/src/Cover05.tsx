import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {PAL, F} from "./world";
import {MOSPro, ProDefs, EPro, CX, X, Y, L, CH, C} from "./device2d-pro";

const M = '"JetBrains Mono","Consolas",monospace';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 横版 4:3 —— 1600 × 1200 */
export const Cover05: React.FC = () => {
  const f = useCurrentFrame();

  return (
    <AbsoluteFill style={{width: 1600, height: 1200, backgroundColor: "#070b12", overflow: "hidden"}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 42%, rgba(30,72,128,0.5) 0%, rgba(6,9,16,0) 62%)"}}/>
      <div style={{position: "absolute", inset: 0, opacity: 0.4,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.05) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(120,170,230,0.05) 1px, transparent 1px)",
        backgroundSize: "64px 64px"}}/>

      <svg width={1600} height={1200} viewBox="0 0 1920 1440" style={{position: "absolute", inset: 0}}>
        <ProDefs/>

        {/* 器件：居中偏上 */}
        <g transform="translate(960,700) scale(1.5) translate(-960,-540)">
          <MOSPro inv={0.9}/>
          {Array.from({length: 10}).map((_, i) => {
            const k = ((f / 40) + i * 0.1) % 1;
            return <EPro key={i} x={lerp(CH.x0 + 10, CH.x1 - 10, k)} y={Y.subTop + 12} r={5} op={0.9}/>;
          })}
        </g>

        {/* 系列标 */}
        <g fontFamily={F}>
          <rect x={90} y={86} width={7} height={36} fill={PAL.ok} rx={3.5}/>
          <text x={114} y={116} fill={PAL.ok} fontSize={26} letterSpacing={5} fontFamily={M}>
            半导体基础 · 05
          </text>
        </g>

        {/* 标题 */}
        <g fontFamily={F}>
          <text x={90} y={1210} fill="#ffffff" fontSize={96} fontWeight={800} letterSpacing={2}>
            栅极上一点电压
          </text>
          <text x={90} y={1322} fill={PAL.ok} fontSize={96} fontWeight={800} letterSpacing={2}>
            硅表面就成了导线
          </text>
        </g>

        {/* 标签 */}
        <g fontFamily={M}>
          <rect x={1270} y={1136} width={300} height={70} rx={9}
            fill="rgba(255,179,64,0.14)" stroke="rgba(255,179,64,0.55)" strokeWidth={2.2}/>
          <text x={1420} y={1182} fill="#ffcf70" fontSize={32} textAnchor="middle" fontWeight={700}>
            MOS 原理
          </text>
        </g>

        <line x1={90} y1={1130} x2={1530} y2={1130} stroke="rgba(255,255,255,0.14)" strokeWidth={2}/>
      </svg>
    </AbsoluteFill>
  );
};

/* 竖版 3:4 —— 1200 × 1600 */
export const Cover34v5: React.FC = () => {
  const f = useCurrentFrame();

  return (
    <AbsoluteFill style={{width: 1200, height: 1600, backgroundColor: "#070b12", overflow: "hidden"}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 34%, rgba(30,72,128,0.52) 0%, rgba(6,9,16,0) 58%)"}}/>
      <div style={{position: "absolute", inset: 0, opacity: 0.4,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.05) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(120,170,230,0.05) 1px, transparent 1px)",
        backgroundSize: "72px 72px"}}/>

      <svg width={1200} height={1600} style={{position: "absolute", inset: 0}} viewBox="0 0 1200 1600">
        <ProDefs/>

        <g transform="translate(600,720) scale(1.05) translate(-960,-540)">
          <MOSPro inv={0.9}/>
          {Array.from({length: 10}).map((_, i) => {
            const k = ((f / 40) + i * 0.1) % 1;
            return <EPro key={i} x={lerp(CH.x0 + 10, CH.x1 - 10, k)} y={Y.subTop + 12} r={5} op={0.9}/>;
          })}
        </g>

        <g fontFamily={F}>
          <rect x={72} y={84} width={6} height={32} fill={PAL.ok} rx={3}/>
          <text x={96} y={110} fill={PAL.ok} fontSize={24} letterSpacing={5} fontFamily={M}>
            半导体基础 · 05
          </text>
        </g>

        <line x1={72} y1={1050} x2={1128} y2={1050} stroke="rgba(255,255,255,0.14)" strokeWidth={2}/>

        <g fontFamily={F}>
          <text x={72} y={1190} fill="#ffffff" fontSize={94} fontWeight={800} letterSpacing={2}>
            栅极上一点电压
          </text>
          <text x={72} y={1330} fill={PAL.ok} fontSize={90} fontWeight={800} letterSpacing={2}>
            硅表面成导线
          </text>
        </g>

        <text x={72} y={1424} fill="rgba(255,255,255,0.5)" fontSize={27} fontFamily={F} letterSpacing={2}>
          电场 · 反型层 · 沟道
        </text>

        <g fontFamily={M}>
          <rect x={860} y={1466} width={268} height={64} rx={8}
            fill="rgba(255,179,64,0.14)" stroke="rgba(255,179,64,0.55)" strokeWidth={2}/>
          <text x={994} y={1510} fill="#ffcf70" fontSize={28} textAnchor="middle" fontWeight="700">
            MOS 原理
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

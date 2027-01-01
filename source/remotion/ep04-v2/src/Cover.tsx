import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {PAL, F, MONO} from "./world";
import {BJT2D, CX, X, Y, L, C} from "./device2d";
import {Band} from "./fx";

const M = '"JetBrains Mono","Consolas",monospace';

/* 4:3 横封面：1600 × 1200 */
export const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  return (
    <AbsoluteFill style={{width: 1600, height: 1200, backgroundColor: PAL.bg, overflow: "hidden"}}>
      {/* 背景光 */}
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 44%, rgba(30,72,128,0.42) 0%, rgba(6,9,16,0) 62%)"}}/>

      <svg width={1600} height={1200} style={{position: "absolute", inset: 0}} viewBox="0 0 1920 1440">
        <g transform="translate(0,10)">
          {/* 器件放大一点，占主视觉 */}
          <g transform="translate(960,600) scale(1.30) translate(-960,-540)">
            <BJT2D field={0.55}/>
            <Band t={t} cols={11} rows={16} width={L.wEmit - 20}
              path={(k) => ({x: CX, y: Y.emitTop + 14 + (Y.subTop - 44 - Y.emitTop) * k})}
              dur={3.0}/>
          </g>
        </g>

        {/* 左上角系列标 */}
        <g fontFamily={F}>
          <rect x={80} y={72} width={6} height={34} fill={PAL.ok} rx={3}/>
          <text x={104} y={100} fill={PAL.ok} fontSize={25} letterSpacing={5} fontFamily={M}>
            半导体基础 · 04
          </text>
        </g>

        {/* 主标题 */}
        <g fontFamily={F}>
          <text x={80} y={1076} fill="#ffffff" fontSize={84} fontWeight={800} letterSpacing={2}>
            一个晶体管
          </text>
          <text x={80} y={1174} fill={PAL.ok} fontSize={84} fontWeight={800} letterSpacing={2}>
            电子是怎么走过去的
          </text>
        </g>

        {/* 右侧标签 */}
        <g fontFamily={M}>
          <rect x={1240} y={1020} width={280} height={64} rx={8}
            fill="rgba(255,179,64,0.14)" stroke="rgba(255,179,64,0.5)" strokeWidth={2}/>
          <text x={1380} y={1064} fill={C.metal} fontSize={30} textAnchor="middle" fontWeight="700">
            BJT 原理
          </text>
        </g>

        {/* 底部细线 */}
        <line x1={80} y1={1010} x2={1520} y2={1010} stroke="rgba(255,255,255,0.12)" strokeWidth={2}/>
      </svg>
    </AbsoluteFill>
  );
};

/* 3:4 竖封面：1200 × 1600 */
export const Cover34: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;

  return (
    <AbsoluteFill style={{width: 1200, height: 1600, backgroundColor: PAL.bg, overflow: "hidden"}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 34%, rgba(30,72,128,0.45) 0%, rgba(6,9,16,0) 56%)"}}/>

      <svg width={1200} height={1600} style={{position: "absolute", inset: 0}} viewBox="0 0 1200 1600">
        {/* 器件：横向撑满，放上部 */}
        <g transform="translate(600,620) scale(0.88) translate(-960,-540)">
          <BJT2D field={0.55}/>
          <Band t={t} cols={11} rows={16} width={L.wEmit - 20}
            path={(k) => ({x: CX, y: Y.emitTop + 14 + (Y.subTop - 44 - Y.emitTop) * k})}
            dur={3.0}/>
        </g>

        {/* 系列标 */}
        <g fontFamily={F}>
          <rect x={72} y={84} width={6} height={32} fill={PAL.ok} rx={3}/>
          <text x={96} y={110} fill={PAL.ok} fontSize={24} letterSpacing={5} fontFamily={M}>
            半导体基础 · 04
          </text>
        </g>

        {/* 分隔线 */}
        <line x1={72} y1={1010} x2={1128} y2={1010} stroke="rgba(255,255,255,0.14)" strokeWidth={2}/>

        {/* 标题：两行 */}
        <g fontFamily={F}>
          <text x={72} y={1150} fill="#ffffff" fontSize={94} fontWeight={800} letterSpacing={2}>
            一个晶体管
          </text>
          <text x={72} y={1290} fill={PAL.ok} fontSize={86} fontWeight={800} letterSpacing={1}>
            电子怎么走过去
          </text>
        </g>

        {/* 一行小字 */}
        <text x={72} y={1388} fill="rgba(255,255,255,0.45)" fontSize={26} fontFamily={F} letterSpacing={2}>
          四层硅 · 两个结 · 三个电极
        </text>

        {/* 标签 */}
        <g fontFamily={M}>
          <rect x={860} y={1450} width={268} height={62} rx={8}
            fill="rgba(255,179,64,0.14)" stroke="rgba(255,179,64,0.5)" strokeWidth={2}/>
          <text x={994} y={1492} fill={C.metal} fontSize={28} textAnchor="middle" fontWeight="700">
            BJT 原理
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {PAL, F, MONO} from "./world";
import {MOSPro, ProDefs, EPro, HPro, LeadPro, CX, X, Y, L, CH, C} from "./device2d-pro";

const M = '"JetBrains Mono","Consolas",monospace';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const easeOut = (k: number) => 1 - Math.pow(1 - k, 3);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const pop = (k: number) => {
  if (k <= 0) return 0;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
const seg = (f: number, s: number, d = 22) => clamp((f - s) / d);

const Stage: React.FC<{f: number; total: number; children: React.ReactNode; zoomBase?: number}> = ({
  f, total, children, zoomBase = 1.2,
}) => {
  const z = zoomBase + 0.05 * clamp(f / total);
  return <g transform={`translate(960,752) scale(${z}) translate(-960,-540)`}>{children}</g>;
};

const Head: React.FC<{kicker: string; main: string; op?: number}> = ({kicker, main, op = 1}) => (
  <g fontFamily={F} opacity={op}>
    <rect x={88} y={78} width={6} height={30} fill={PAL.ok} rx={3}/>
    <text x={110} y={104} fill={PAL.ok} fontSize={22} letterSpacing={4} fontFamily={M}>{kicker}</text>
    <text x={88} y={168} fill="#fff" fontSize={54} fontWeight={800}>{main}</text>
  </g>
);

const Mark: React.FC<{
  x: number; y: number; tx: number; ty: number; text: string; sub?: string;
  color: string; k: number; side?: "l" | "r";
}> = ({x, y, tx, ty, text, sub, color, k, side = "r"}) => {
  if (k <= 0) return null;
  const s = 0.86 + 0.14 * pop(k);
  return (
    <g opacity={Math.min(1, k * 2.2)}
      transform={`translate(${tx},${ty}) scale(${s}) translate(${-tx},${-ty})`}>
      <line x1={tx} y1={ty} x2={x} y2={y} stroke={color} strokeWidth={2}
        strokeDasharray="5 4" strokeDashoffset={(1 - easeOut(k)) * 140}/>
      <circle cx={x} cy={y} r={4} fill={color}/>
      <text x={tx + (side === "r" ? 12 : -12)} y={ty} fill={color} fontSize={30} fontWeight={800}
        textAnchor={side} stroke="#060910" strokeWidth={6} paintOrder="stroke">{text}</text>
      {sub && (
        <text x={tx + (side === "r" ? 12 : -12)} y={ty + 34} fill={PAL.dim} fontSize={20}
          textAnchor={side} stroke="#060910" strokeWidth={4} paintOrder="stroke">{sub}</text>
      )}
    </g>
  );
};

/* ============================================================ 幕一：反型层 */
export const Act1: React.FC<{f: number}> = ({f}) => {
  const vK = seg(f, 15, 50);
  const v = (2.0 * easeOut(vK)).toFixed(2);
  const hK = clamp((f - 80) / 55);
  const eK = clamp((f - 100) / 50);
  const invK = clamp((f - 140) / 42);

  return (
    <>
      <Head kicker="04 · 反型层" main="电场造出的沟道" op={seg(f, 0, 14)}/>

      <g fontFamily={M} opacity={seg(f, 8, 16)}>
        <text x={1420} y={104} fill={PAL.dim} fontSize={20}>V_GS</text>
        <text x={1500} y={112} fill={C.depl} fontSize={58} fontWeight={800}>
          {v}<tspan fontSize={26} dx={6}>V</tspan>
        </text>
        <rect x={1420} y={134} width={300} height={9} rx={4.5} fill="rgba(255,255,255,0.12)"/>
        <rect x={1420} y={134} width={300 * (parseFloat(v) / 2.0)} height={9} rx={4.5}
          fill={C.depl} filter="url(#glowS)"/>
      </g>

      <Stage f={f} total={330} zoomBase={1.2}>
        <MOSPro inv={0} hot="sub" op={{sd: 0.92, gate: 1}}/>

        <g opacity={invK > 0 ? 1 : 0}>
          <clipPath id="invClip">
            <rect x={CH.x0 - 8} y={Y.subTop - 20} width={(CH.x1 - CH.x0 + 16) * invK} height={90}/>
          </clipPath>
          <g clipPath="url(#invClip)" filter="url(#glowS)">
            <rect x={CH.x0 - 8} y={Y.subTop} width={CH.x1 - CH.x0 + 16} height={26}
              fill="url(#gChan)" opacity={0.96}/>
          </g>
        </g>

        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const k = seg(f, 45 + i * 5, 16);
          if (k <= 0) return null;
          const x = X.gateL + 24 + i * ((L.wGate - 48) / 7);
          const y1 = Y.oxTop + (Y.subTop - Y.oxTop + 28) * easeOut(k);
          return (
            <g key={i} opacity={0.9}>
              <line x1={x} y1={Y.oxTop} x2={x} y2={y1} stroke={C.depl} strokeWidth={3.2} filter="url(#glowS)"/>
              {k > 0.8 && <path d={`M${x - 6},${y1 - 9} L${x},${y1} L${x + 6},${y1 - 9}`}
                fill="none" stroke={C.depl} strokeWidth={3}/>}
            </g>
          );
        })}

        {Array.from({length: 16}).map((_, i) => {
          const col = i % 8, row = Math.floor(i / 8);
          const x0 = CH.x0 + 10 + col * 37;
          const y = Y.subTop + 18 + row * 36 + 66 * easeInOut(hK) + Math.sin((f + i * 19) / 15) * 2.5;
          return <HPro key={i} x={x0} y={y} r={5.5} op={0.95}/>;
        })}

        {Array.from({length: 12}).map((_, i) => {
          const x0 = CH.x0 + 16 + i * 24;
          const yDeep = Y.subTop + 200 + (i % 3) * 26;
          const y = yDeep + (Y.subTop + 12 - yDeep) * easeOut(eK);
          return <EPro key={i} x={x0} y={y} r={5 + 2.2 * eK} op={0.3 + 0.7 * eK} hot={eK}/>;
        })}

      </Stage>

      <Mark x={CH.x1 - 40} y={Y.subTop + 13} tx={1180} ty={Y.subTop - 46}
        text="反型层" sub="电压感生出来的 n 型薄层" color={C.chan} k={seg(f, 170, 20)}/>
      <Mark x={CH.x0 + 30} y={Y.subTop + 110} tx={300} ty={Y.subTop + 226}
        text="空穴被斥离表面" color={C.h} k={seg(f, 200, 20)} side="l"/>
      <Mark x={CH.x0 + 50} y={Y.subTop + 8} tx={300} ty={Y.subTop - 60}
        text="电子被吸到表面" color={C.e} k={seg(f, 228, 20)} side="l"/>

      <g opacity={seg(f, 255, 20)} fontFamily={F}>
        <rect x={560} y={920} width={800} height={62} rx={12}
          fill="rgba(94,230,168,0.10)" stroke={PAL.ok} strokeWidth={1.6}/>
        <text x={960} y={961} fill={PAL.ok} fontSize={26} textAnchor="middle" fontWeight={700}>
          栅压够了，硅表面就变成一条导线
        </text>
      </g>
    </>
  );
};

/* ============================================================ 幕二：夹断 */
export const Act2: React.FC<{f: number}> = ({f}) => {
  const pinch = easeInOut(clamp((f - 55) / 70));
  const vdK = seg(f, 30, 50);
  const vd = (4.0 * easeOut(vdK)).toFixed(1);

  return (
    <>
      <Head kicker="07 · 夹断" main="漏端那头，沟道被掐细" op={seg(f, 0, 14)}/>

      <g fontFamily={M} opacity={seg(f, 8, 16)}>
        <text x={1400} y={104} fill={PAL.dim} fontSize={20}>V_DS</text>
        <text x={1480} y={112} fill="#7fdcff" fontSize={58} fontWeight={800}>
          {vd}<tspan fontSize={26} dx={6}>V</tspan>
        </text>
        <rect x={1400} y={134} width={320} height={9} rx={4.5} fill="rgba(255,255,255,0.12)"/>
        <rect x={1400} y={134} width={320 * (parseFloat(vd) / 4)} height={9} rx={4.5}
          fill="#7fdcff" filter="url(#glowS)"/>
      </g>

      <Stage f={f} total={330} zoomBase={1.2}>
        <MOSPro inv={1} pinch={pinch} hot="chan" op={{sd: 0.95, gate: 1}}/>

        {Array.from({length: 10}).map((_, i) => {
          const row = i % 3, col = Math.floor(i / 3);
          const k = ((f / 40) + i * 0.13) % 1;
          const x = CH.x0 + 14 + k * (CH.x1 - CH.x0 - 28);
          const pinchStart = CH.x1 - (CH.x1 - CH.x0) * 0.35;
          const pinchHere = clamp((x - pinchStart) / ((CH.x1 - CH.x0) * 0.35));
          const yTop = Y.subTop + 6;
          const yBot = Y.subTop + 26 * (1 - pinchHere * pinch);
          const y = yTop + Math.max(0, yBot - yTop) * (row / 2);
          return <EPro key={i} x={x} y={y} r={5} op={0.9}/>;
        })}

        <g opacity={seg(f, 40, 20)}>
          <defs>
            <linearGradient id="potGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1d6a8c"/>
              <stop offset="100%" stopColor="#ffd166"/>
            </linearGradient>
          </defs>
          <rect x={CH.x0} y={Y.subTop + 46} width={CH.x1 - CH.x0} height={8} rx={4} fill="url(#potGrad)" opacity={0.75}/>
          <text x={CH.x0 - 10} y={Y.subTop + 56} fill={PAL.dim} fontSize={17} textAnchor="end" fontFamily={M}>0 V</text>
          <text x={CH.x1 + 10} y={Y.subTop + 56} fill={PAL.depl} fontSize={17} fontFamily={M}>V_DS</text>
        </g>

        <g opacity={seg(f, 115, 20)}>
          <circle cx={CH.x1 - (CH.x1 - CH.x0) * 0.35} cy={Y.subTop + 40} r={12}
            fill="none" stroke={PAL.bad} strokeWidth={3.4} filter="url(#glowS)"/>
        </g>
      </Stage>

      <Mark x={CH.x1 - (CH.x1 - CH.x0) * 0.35} y={Y.subTop + 40} tx={1180} ty={Y.subTop + 150}
        text="夹断点" sub="沟道在这里消失" color={PAL.bad} k={seg(f, 118, 20)}/>

      <g opacity={seg(f, 165, 20)} fontFamily={F}>
        <rect x={520} y={920} width={880} height={62} rx={12}
          fill="rgba(255,209,102,0.10)" stroke={PAL.depl} strokeWidth={1.6}/>
        <text x={960} y={961} fill={PAL.depl} fontSize={26} textAnchor="middle" fontWeight={700}>
          夹断之后，电流就不再随电压增大
        </text>
      </g>
    </>
  );
};

/* ============================================================ 总装 */
export const DemoPro: React.FC = () => {
  const f = useCurrentFrame();
  const A = 330;

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg, overflow: "hidden"}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 34% 54%, rgba(30,72,128,0.40) 0%, rgba(6,9,16,0) 64%)"}}/>
      <div style={{position: "absolute", inset: 0, opacity: 0.45,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.05) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(120,170,230,0.05) 1px, transparent 1px)",
        backgroundSize: "72px 72px"}}/>

      <svg width={1920} height={1080}>
        <ProDefs/>
        {f < A ? <Act1 f={f}/> : <Act2 f={f - A}/>}
      </svg>
    </AbsoluteFill>
  );
};

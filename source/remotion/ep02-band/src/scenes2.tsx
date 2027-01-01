import React from "react";
import {C, FONT, p} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 04 有效质量 ============ */
export const Mass: React.FC<P> = ({f, beats}) => {
  const s = [p(f, beats[0] + 2, 12), p(f, beats[1] + 4, 12), p(f, beats[2] + 4, 12), p(f, beats[3] + 2, 12)];

  const panels = [
    {x: 200, d: "M80,60 Q250,300 420,60", m: "0.067 m₀", t: "GaAs 电子", c: C.blue},
    {x: 760, d: "M80,60 Q250,200 420,60", m: "0.26 m₀", t: "Si 电子", c: C.green},
    {x: 1320, d: "M80,60 Q250,130 420,60", m: "0.39 m₀", t: "Si 空穴", c: C.amber},
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        {panels.map((pl, i) => (
          <g key={i} opacity={i === 0 ? s[1] : i === 2 ? s[2] : s[1]}>
            <g transform={`translate(${pl.x},240)`}>
              <line x1={60} y1={340} x2={440} y2={340} stroke={C.dim} strokeWidth="2" />
              <path d={pl.d} fill="none" stroke={pl.c} strokeWidth="5" />
              <text x={250} y={392} fontSize="26" fill={C.muted} textAnchor="middle">波矢 k</text>
              <text x={250} y={444} fontSize="30" fill={pl.c} textAnchor="middle" fontWeight={700}>{pl.t}</text>
              <text x={250} y={498} fontSize="34" fill={C.text} textAnchor="middle">m* = {pl.m}</text>
            </g>
          </g>
        ))}

        <g opacity={s[3]}>
          <text x={960} y={820} fontSize="32" fill={C.text} textAnchor="middle">能带越陡 → 质量越小 → 跑得越快</text>
        </g>
        <g opacity={s[0]}>
          <text x={960} y={180} fontSize="28" fill={C.muted} textAnchor="middle">同样是抛物线，曲率决定质量</text>
        </g>
      </svg>
    </div>
  );
};

/* ============ 05 态密度与费米分布 ============ */
export const DOS: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 14),
    p(f, beats[1] + 2, 14),
    p(f, beats[2] + 4, 16),
    p(f, beats[3] + 2, 14),
    p(f, beats[4] + 2, 14),
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={s[0]}>
          <g transform="translate(140,200)">
            <line x1={0} y1={520} x2={460} y2={520} stroke={C.dim} strokeWidth="2" />
            <line x1={0} y1={20} x2={0} y2={520} stroke={C.dim} strokeWidth="2" />
            <path d="M40,520 Q110,300 220,190" fill="none" stroke={C.red} strokeWidth="6" />
            <path d="M260,190 Q370,300 440,520" fill="none" stroke={C.blue} strokeWidth="6" />
            <text x={230} y={572} fontSize="26" fill={C.muted} textAnchor="middle">能量 E</text>
            <text x={110} y={100} fontSize="28" fill={C.text}>态密度 g(E)</text>
          </g>
        </g>

        <g opacity={s[1]}>
          <g transform="translate(740,200)">
            <line x1={0} y1={520} x2={440} y2={520} stroke={C.dim} strokeWidth="2" />
            <line x1={0} y1={20} x2={0} y2={520} stroke={C.dim} strokeWidth="2" />
            <path d="M30,80 Q210,100 240,270 Q270,450 420,486" fill="none" stroke={C.green} strokeWidth="6" />
            <line x1={240} y1={20} x2={240} y2={520} stroke={C.amber} strokeWidth="2" strokeDasharray="6 5" />
            <text x={230} y={572} fontSize="26" fill={C.muted} textAnchor="middle">能量 E</text>
            <text x={30} y={30} fontSize="26" fill={C.text}>费米分布 f(E)</text>
            <text x={250} y={496} fontSize="22" fill={C.amber}>E_F</text>
          </g>
        </g>

        <g opacity={s[2]}>
          <text x={670} y={500} fontSize="56" fill={C.text} textAnchor="middle">×</text>
        </g>

        <g opacity={s[2]}>
          <g transform="translate(1230,220)">
            <rect x={0} y={0} width={520} height={480} fill="rgba(78,168,255,0.06)" stroke={C.blue + "66"} strokeWidth="2" rx={18} />
            <text x={260} y={180} fontSize="30" fill={C.muted} textAnchor="middle">载流子浓度</text>
            <text x={260} y={290} fontSize="96" fill={C.text} textAnchor="middle" fontWeight={800}>n</text>
            <text x={260} y={380} fontSize="26" fill={C.muted} textAnchor="middle">= ∫ g(E)·f(E) dE</text>
          </g>
        </g>

        <g opacity={s[3]}>
          <text x={960} y={840} fontSize="32" fill={C.text} textAnchor="middle">温度升高 → 占座曲线变缓 → 高能区也有人了</text>
        </g>
        <g opacity={s[4]}>
          <text x={960} y={900} fontSize="30" fill={C.red} textAnchor="middle">这就是为什么升温之后，漏电跟着涨</text>
        </g>
      </svg>
    </div>
  );
};

/* ============ 06 本征载流子浓度 ============ */
export const NI: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 14),
    p(f, beats[1] + 2, 14),
    p(f, beats[2] + 2, 14),
    p(f, beats[3] + 2, 14),
    p(f, beats[4] + 2, 14),
    p(f, beats[5] + 2, 14),
  ];

  const temps = [
    {t: "300 K", v: "1×10¹⁰", y: 420},
    {t: "400 K", v: "3.5×10¹²", y: 360},
    {t: "500 K", v: "1.2×10¹⁴", y: 300},
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 140, top: 240, opacity: s[0]}}>
        <div style={{fontSize: 26, color: C.muted}}>本征硅，每立方厘米的载流子</div>
        <div style={{fontSize: 150, fontWeight: 800, color: C.text, lineHeight: 1.1}}>1×10¹⁰</div>
        <div style={{fontSize: 30, color: C.muted, opacity: s[1], marginTop: 10}}>占原子总数的一万亿分之一</div>
      </div>

      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={s[2]}>
          <line x1={1040} y1={280} x2={1040} y2={500} stroke={C.dim} strokeWidth="2" />
          <text x={1030} y={548} fontSize="24" fill={C.muted} textAnchor="end">低温</text>
          <text x={1030} y={262} fontSize="24" fill={C.muted} textAnchor="end">高温</text>
        </g>
        <g opacity={s[2]}>
          {temps.map((it, i) => (
            <g key={i} opacity={p(f, beats[2] + 10 + i * 16, 14)}>
              <circle cx={1040} cy={it.y} r={9} fill={i === 0 ? C.blue : i === 1 ? C.amber : C.red} />
              <text x={1072} y={it.y + 10} fontSize="30" fill={C.muted}>{it.t}</text>
              <text x={1230} y={it.y + 10} fontSize="32" fill={C.text} fontWeight={700}>{it.v}</text>
            </g>
          ))}
        </g>
        <g opacity={s[3]}>
          <text x={1040} y={600} fontSize="28" fill={C.red}>每升 10 K，翻一倍</text>
        </g>
      </svg>

      <div style={{position: "absolute", left: 140, top: 640, opacity: s[4]}}>
        <div style={{fontSize: 32, color: C.red}}>高温漏电失控，不是器件坏了</div>
        <div style={{fontSize: 30, color: C.muted, marginTop: 10}}>是本征载流子追上来了</div>
      </div>

      <div style={{position: "absolute", left: 140, top: 790, opacity: s[5]}}>
        <div style={{fontSize: 28, color: C.green}}>SiC 带隙 3.26 eV → 同样温度下 ni 低十几个数量级 → 能上 200 ℃</div>
      </div>
    </div>
  );
};

import React from "react";
import {C, FONT, Tag, p} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 01 开场：原子多，载流子少 ============ */
export const Intro: React.FC<P> = ({f, beats}) => {
  const a1 = p(f, beats[0], 18);
  const a2 = p(f, beats[1], 16);
  const a3 = p(f, beats[2], 16);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        {Array.from({length: 11}).map((_, j) =>
          Array.from({length: 11}).map((_, i) => (
            <circle key={`${i}-${j}`} cx={330 + i * 42} cy={330 + j * 42} r={6} fill={C.blue} opacity={a1 * 0.55} />
          )),
        )}
        {[[1180, 380], [1330, 470], [1260, 600], [1420, 330], [1150, 620]].map(([x, y], i) => {
          const k = p(f, beats[1] + 10 + i * 6, 14);
          return <circle key={i} cx={x} cy={y} r={9} fill={C.green} opacity={k} />;
        })}
      </svg>

      <div style={{position: "absolute", left: 150, top: 690, opacity: a1}}>
        <div style={{fontSize: 26, color: C.muted}}>每立方厘米的原子</div>
        <div style={{fontSize: 96, fontWeight: 800, color: C.text, lineHeight: 1.1}}>5 × 10²²</div>
      </div>

      <div style={{position: "absolute", left: 1050, top: 690, opacity: a2}}>
        <div style={{fontSize: 26, color: C.muted}}>其中能导电的电子</div>
        <div style={{fontSize: 96, fontWeight: 800, color: C.green, lineHeight: 1.1}}>1 × 10¹⁰</div>
        <div style={{fontSize: 30, color: C.muted, marginTop: 8}}>相差一万亿倍</div>
      </div>

      <div style={{position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", opacity: a3}}>
        <div style={{fontSize: 62, fontWeight: 800, color: C.text}}>能带与载流子</div>
      </div>
    </div>
  );
};

/* ============ 02 能带从哪来 ============ */
export const Band: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 14),
    p(f, beats[1] + 4, 14),
    p(f, beats[2] + 4, 16),
    p(f, beats[3] + 2, 14),
    p(f, beats[4] + 2, 14),
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={s[0]}>
          <line x1={220} y1={420} x2={360} y2={420} stroke={C.blue} strokeWidth="5" />
          <text x={290} y={392} fontSize="24" fill={C.muted} textAnchor="middle">1 个原子</text>
        </g>

        <g opacity={s[1]}>
          <line x1={470} y1={400} x2={610} y2={400} stroke={C.blue} strokeWidth="5" />
          <line x1={470} y1={440} x2={610} y2={440} stroke={C.blue} strokeWidth="5" />
          <text x={540} y={372} fontSize="24" fill={C.muted} textAnchor="middle">2 个原子</text>
        </g>

        <g opacity={s[1] * 0.9}>
          {Array.from({length: 8}).map((_, i) => (
            <line key={i} x1={720} y1={370 + i * 15} x2={860} y2={370 + i * 15} stroke={C.blue} strokeWidth="4" opacity={0.85} />
          ))}
          <text x={790} y={342} fontSize="24" fill={C.muted} textAnchor="middle">8 个原子</text>
        </g>

        <g opacity={s[2]}>
          <rect x={1060} y={250} width={260} height={130} fill="rgba(78,168,255,0.16)" stroke={C.blue} strokeWidth="2" />
          <rect x={1060} y={560} width={260} height={130} fill="rgba(179,38,30,0.16)" stroke={C.red} strokeWidth="2" />
          <text x={1190} y={226} fontSize="26" fill={C.blue} textAnchor="middle">导带（空）</text>
          <text x={1190} y={724} fontSize="26" fill={C.red} textAnchor="middle">价带（满）</text>
          <text x={1190} y={482} fontSize="28" fill={C.amber} textAnchor="middle">带隙</text>
          <text x={1190} y={792} fontSize="24" fill={C.muted} textAnchor="middle">≈10²² 个原子</text>
        </g>

        <g opacity={s[4]}>
          <text x={1450} y={420} fontSize="30" fill={C.text}>满带不导电</text>
          <text x={1450} y={472} fontSize="26" fill={C.muted}>没有空位，</text>
          <text x={1450} y={510} fontSize="26" fill={C.muted}>电子挪不动</text>
        </g>

        <g opacity={s[3]}>
          <line x1={1000} y1={380} x2={1000} y2={560} stroke={C.amber} strokeWidth="2" />
          <text x={992} y={478} fontSize="24" fill={C.amber} textAnchor="end">Eg</text>
        </g>
      </svg>
    </div>
  );
};

/* ============ 03 怎么读能带图 ============ */
export const EK: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 12),
    p(f, beats[1] + 2, 16),
    p(f, beats[2] + 2, 12),
    p(f, beats[3] + 2, 14),
    p(f, beats[4] + 2, 14),
    p(f, beats[5] + 2, 14),
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={s[0]}>
          <line x1={130} y1={820} x2={880} y2={820} stroke={C.dim} strokeWidth="2" />
          <line x1={130} y1={240} x2={130} y2={820} stroke={C.dim} strokeWidth="2" />
          <text x={510} y={866} fontSize="26" fill={C.muted} textAnchor="middle">波矢 k</text>
          <text x={96} y={520} fontSize="26" fill={C.muted}>E</text>

          <path d="M220,300 Q505,620 790,300" fill="none" stroke={C.blue} strokeWidth="5" opacity={s[1]} />
          <path d="M220,740 Q505,420 790,740" fill="none" stroke={C.red} strokeWidth="5" opacity={s[0]} />

          <circle cx={505} cy={460} r={9} fill={C.blue} opacity={s[3]} />
          <circle cx={505} cy={580} r={9} fill={C.red} opacity={s[3]} />
          <line x1={505} y1={474} x2={505} y2={566} stroke={C.amber} strokeWidth="2.5" opacity={s[3]} />
          <text x={520} y={528} fontSize="24" fill={C.amber} opacity={s[3]}>Eg</text>

          <text x={505} y={200} fontSize="26" fill={C.blue} textAnchor="middle" opacity={s[1]}>导带：下凹处最低</text>
          <text x={900} y={740} fontSize="26" fill={C.red} opacity={s[0]}>价带：上凸处最高</text>
        </g>

        <g opacity={s[4]}>
          <line x1={1090} y1={820} x2={1840} y2={820} stroke={C.dim} strokeWidth="2" />
          <line x1={1090} y1={240} x2={1090} y2={820} stroke={C.dim} strokeWidth="2" />
          <text x={1465} y={866} fontSize="26" fill={C.muted} textAnchor="middle">波矢 k</text>

          {/* 价带：最高点在 k=0（x=1400） */}
          <path d="M1150,820 Q1400,460 1790,820" fill="none" stroke={C.red} strokeWidth="5" />
          {/* 导带：最低点在 x=1500（两段拼接，保证最低点切线水平） */}
          <path d="M1150,300 Q1340,524 1500,540 Q1660,524 1790,410" fill="none" stroke={C.blue} strokeWidth="5" />

          <circle cx={1400} cy={640} r={9} fill={C.red} />
          <circle cx={1500} cy={540} r={9} fill={C.blue} />

          {/* Δk 水平，Eg 垂直 */}
          <line x1={1400} y1={640} x2={1500} y2={640} stroke={C.amber} strokeWidth="2" strokeDasharray="7 5" />
          <line x1={1500} y1={640} x2={1500} y2={552} stroke={C.amber} strokeWidth="2" strokeDasharray="7 5" />
          <text x={1450} y={706} fontSize="22" fill={C.amber} textAnchor="middle">Δk</text>
          <text x={1512} y={604} fontSize="24" fill={C.amber}>Eg</text>

          <text x={1465} y={200} fontSize="26" fill={C.text} textAnchor="middle">两者错开 → 间接带隙（硅）</text>
        </g>

        <g opacity={s[2] * 0.95}>
          <text x={930} y={330} fontSize="24" fill={C.muted}>斜率 → 速度</text>
          <text x={930} y={372} fontSize="24" fill={C.muted}>曲率 → 质量</text>
        </g>
      </svg>
    </div>
  );
};

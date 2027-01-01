import React from "react";
import {C, FONT, p} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 10 非平衡载流子 ============ */
export const NonEq: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 12),
    p(f, beats[1] + 2, 14),
    p(f, beats[2] + 2, 14),
    p(f, beats[3] + 2, 14),
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={s[0]}>
          <g transform="translate(180,220)">
            <line x1={0} y1={460} x2={760} y2={460} stroke={C.dim} strokeWidth="2" />
            <line x1={0} y1={40} x2={0} y2={460} stroke={C.dim} strokeWidth="2" />
            <path d="M30,80 Q220,300 420,420 Q560,456 720,458" fill="none" stroke={C.blue} strokeWidth="6" />
            <line x1={190} y1={230} x2={190} y2={460} stroke={C.red} strokeWidth="2" strokeDasharray="6 5" />
            <text x={196} y={220} fontSize="24" fill={C.red}>τ</text>
            <text x={380} y={512} fontSize="26" fill={C.muted} textAnchor="middle">时间 t</text>
          </g>
        </g>

        <g opacity={s[1]}>
          <text x={1100} y={330} fontSize="32" fill={C.text}>寿命 τ：少子能撑多久</text>
        </g>

        <g opacity={s[2]}>
          <text x={1100} y={420} fontSize="28" fill={C.muted}>τ = 1 μs　→　L ≈ 60 μm</text>
          <text x={1100} y={470} fontSize="28" fill={C.muted}>τ = 100 μs　→　L ≈ 600 μm</text>
          <text x={1100} y={540} fontSize="24" fill={C.amber}>L = √(D·τ)</text>
        </g>

        <g opacity={s[3]}>
          <text x={1100} y={640} fontSize="28" fill={C.green}>太阳能电池要 L &gt; 300 μm</text>
          <text x={1100} y={684} fontSize="26" fill={C.muted}>所以寿命至少要几十微秒</text>
        </g>

        {/* 标尺 */}
        <g opacity={s[2]}>
          <g transform="translate(1100,700)">
            <line x1={0} y1={0} x2={520} y2={0} stroke={C.dim} strokeWidth="2" />
            {[0, 60, 190, 600].map((v, i) => (
              <line key={i} x1={v / 600 * 520} y1={-8} x2={v / 600 * 520} y2={8} stroke={C.dim} strokeWidth="2" />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ============ 12 参考资料（旁白念概念总结） ============ */
export const Summary: React.FC<P> = ({f, beats}) => {
  const items: [string, string, string][] = [
    ["S. M. Sze", "Physics of Semiconductor Devices, 3rd ed.", "能带、迁移率、寿命的经典数据"],
    ["D. A. Neamen", "Semiconductor Physics and Devices", "本征浓度的理论值与实测差异"],
    ["B. G. Streetman", "Solid State Electronic Devices", "E-k 图与载流子的图形化讲解"],
    ["C. Kittel", "Introduction to Solid State Physics", "能带理论的数学基础"],
    ["Fiore", "Semiconductor Devices: Theory and Application", "CC BY-NC-SA，项目已收录"],
    ["ITRPV / CPIA", "半导体与光伏技术路线图", "工艺节点、市场份额的行业数据"],
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 150, top: 120}}>
        <div style={{fontSize: 24, color: C.green, letterSpacing: 6}}>半导体基础 · 第二讲</div>
        <div style={{fontSize: 62, fontWeight: 800, color: C.text, marginTop: 14}}>参考资料</div>
        <div style={{width: 120, height: 4, background: C.green, marginTop: 18}} />
      </div>

      {items.map(([a, b, c], i) => {
        const col = i < 3 ? 0 : 1;
        const row = i % 3;
        return (
          <div
            key={a}
            style={{
              position: "absolute",
              left: 150 + col * 830,
              top: 330 + row * 180,
              width: 760,
              opacity: p(f, beats[0] + 6 + i * 9, 14),
            }}
          >
            <div style={{fontSize: 30, color: C.blue}}>{a}</div>
            <div style={{fontSize: 25, color: C.text, marginTop: 6, lineHeight: 1.35}}>{b}</div>
            <div style={{fontSize: 21, color: C.muted, marginTop: 4}}>{c}</div>
          </div>
        );
      })}
    </div>
  );
};

import React from "react";
import {C, FONT, Tag, p} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 07 掺杂改变了什么 ============ */
export const Dope: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 12),
    p(f, beats[1] + 2, 14),
    p(f, beats[2] + 2, 14),
    p(f, beats[3] + 2, 14),
    p(f, beats[4] + 2, 14),
    p(f, beats[5] + 2, 14),
    p(f, beats[6] + 2, 14),
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        {/* 能带图 */}
        <g opacity={s[0]}>
          <rect x={400} y={240} width={620} height={110} fill="rgba(78,168,255,0.14)" stroke={C.blue} strokeWidth="2" />
          <rect x={400} y={640} width={620} height={110} fill="rgba(179,38,30,0.14)" stroke={C.red} strokeWidth="2" />
          <text x={710} y={216} fontSize="26" fill={C.blue} textAnchor="middle">导带 E_C</text>
          <text x={710} y={790} fontSize="26" fill={C.red} textAnchor="middle">价带 E_V</text>

          {/* 施主能级 */}
          <line x1={480} y1={400} x2={670} y2={400} stroke={C.green} strokeWidth="4" strokeDasharray="10 6" opacity={s[1]} />
          <text x={455} y={372} fontSize="24" fill={C.green} textAnchor="middle" opacity={s[1]}>施主能级 +45 meV</text>
          <text x={575} y={434} fontSize="22" fill={C.green} textAnchor="middle" opacity={s[1]}>P · As · Sb</text>

          {/* 受主能级 */}
          <line x1={770} y1={600} x2={960} y2={600} stroke={C.amber} strokeWidth="4" strokeDasharray="10 6" opacity={s[1]} />
          <text x={865} y={572} fontSize="24" fill={C.amber} textAnchor="middle" opacity={s[1]}>受主能级 −45 meV</text>
          <text x={865} y={634} fontSize="22" fill={C.amber} textAnchor="middle" opacity={s[1]}>B · Al · Ga</text>

          {/* 电子进入导带 */}
          <g opacity={s[2]}>
            <path d="M575,392 L575,300" stroke={C.green} strokeWidth="3" markerEnd="url(#ar1)" />
            <defs><marker id="ar1" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={C.green} /></marker></defs>
          </g>
        </g>

        {/* 澄清：不是新能带 */}
        <g opacity={s[3]}>
          <text x={200} y={880} fontSize="34" fill={C.red} fontWeight={700}>✕ 掺杂不是"造一条新能带"</text>
        </g>
        <g opacity={s[4]}>
          <text x={200} y={930} fontSize="26" fill={C.muted}>杂质浓度只占原子的百万分之一到十亿分之一，彼此隔得太远</text>
        </g>
        <g opacity={s[5]}>
          <text x={200} y={980} fontSize="26" fill={C.muted}>它们送出的是孤立能级，载流子最终还是在原来的导带里跑</text>
        </g>

        {/* 右：多数载流子 */}
        <g opacity={s[6]}>
          <g transform="translate(1060,260)">
            <rect x={0} y={0} width={700} height={240} fill="rgba(46,230,168,0.06)" stroke={C.green + "66"} strokeWidth="2" rx={16} />
            <text x={350} y={70} fontSize="28" fill={C.green} textAnchor="middle">导电靠多数载流子</text>
            {Array.from({length: 14}).map((_, i) => (
              <circle key={i} cx={80 + i * 40} cy={150} r={9} fill={C.green} opacity={0.85} />
            ))}
            <text x={350} y={212} fontSize="24" fill={C.muted} textAnchor="middle">少数载流子不导电，管的是漏电和复合</text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ============ 08 费米能级 ============ */
export const Fermi: React.FC<P> = ({f, beats}) => {
  const s = [p(f, beats[0] + 2, 12), p(f, beats[1] + 2, 14), p(f, beats[2] + 2, 14), p(f, beats[3] + 2, 14)];
  const rise = 0.3 + s[0] * 0.7;

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <rect x={200} y={220} width={900} height={110} fill="rgba(78,168,255,0.14)" stroke={C.blue} strokeWidth="2" />
        <rect x={200} y={700} width={900} height={110} fill="rgba(179,38,30,0.14)" stroke={C.red} strokeWidth="2" />
        <text x={220} y={200} fontSize="26" fill={C.blue}>E_C</text>
        <text x={220} y={850} fontSize="26" fill={C.red}>E_V</text>

        <line x1={200} y1={515} x2={1100} y2={515} stroke={C.muted} strokeWidth="2" strokeDasharray="8 6" />
        <text x={1116} y={523} fontSize="24" fill={C.muted}>E_i（本征）</text>

        <line
          x1={200}
          y1={515 - 200 * rise}
          x2={1100}
          y2={515 - 200 * rise}
          stroke={C.amber}
          strokeWidth="4"
          opacity={s[0]}
        />
        <text x={1116} y={523 - 200 * rise} fontSize="24" fill={C.amber} opacity={s[0]}>E_F</text>

        <g opacity={s[1]}>
          <text x={260} y={300} fontSize="28" fill={C.text}>每加十倍掺杂</text>
          <text x={260} y={344} fontSize="28" fill={C.amber}>上移 60 meV</text>
        </g>

        <g opacity={s[2]}>
          <text x={260} y={640} fontSize="28" fill={C.red}>10¹⁹ 以上：E_F 进带内 → 简并</text>
        </g>

        <g opacity={s[3]}>
          <text x={1300} y={420} fontSize="30" fill={C.text}>简并之后</text>
          <text x={1300} y={470} fontSize="26" fill={C.muted}>玻尔兹曼近似失效</text>
          <text x={1300} y={510} fontSize="26" fill={C.muted}>必须用费米-狄拉克积分</text>
          <text x={1300} y={550} fontSize="26" fill={C.muted}>还要考虑带隙收缩</text>
        </g>
      </svg>
    </div>
  );
};

/* ============ 09 迁移率 ============ */
export const Mobility: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 12),
    p(f, beats[1] + 2, 14),
    p(f, beats[2] + 2, 14),
    p(f, beats[3] + 2, 14),
    p(f, beats[4] + 2, 14),
  ];

  const drift = (f * 3) % 1;

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        {/* 上：载流子被撞 */}
        <g opacity={s[0]}>
          <line x1={180} y1={420} x2={1060} y2={420} stroke={C.dim} strokeWidth="3" />
          {[0, 1, 2].map((i) => {
            const x = 220 + ((drift + i * 0.33) % 1) * 780;
            return (
              <g key={i}>
                <circle cx={x} cy={420} r={11} fill={C.green} />
                <line x1={x} y1={420} x2={x - 60} y2={420} stroke={C.green + "55"} strokeWidth="3" />
              </g>
            );
          })}
          {[340, 560, 780].map((x, i) => (
            <g key={i} opacity={p(f, beats[1] + i * 8, 14)}>
              <circle cx={x} cy={420} r={7} fill={C.amber} opacity={0.85} />
              <circle cx={x + 14} cy={406} r={5} fill={C.amber} opacity={0.6} />
            </g>
          ))}
          <text x={180} y={480} fontSize="26" fill={C.muted}>晶格振动（声子）· 电离杂质</text>
        </g>

        {/* 下：迁移率曲线 */}
        <g opacity={s[2]}>
          <g transform="translate(1180,260)">
            <line x1={0} y1={420} x2={560} y2={420} stroke={C.dim} strokeWidth="2" />
            <line x1={0} y1={40} x2={0} y2={420} stroke={C.dim} strokeWidth="2" />
            <path d="M30,120 L140,150 L260,220 L380,330 L520,392" fill="none" stroke={C.blue} strokeWidth="6" />
            <text x={280} y={470} fontSize="24" fill={C.muted} textAnchor="middle">掺杂浓度 →</text>
            <text x={-14} y={40} fontSize="24" fill={C.muted} textAnchor="end">μ</text>
          </g>
        </g>

        <g opacity={s[3]}>
          <text x={1180} y={760} fontSize="28" fill={C.text}>掺到 10²⁰，迁移率只剩 1/80</text>
        </g>

        <g opacity={s[4]}>
          <text x={180} y={620} fontSize="30" fill={C.amber}>电场再强，速度也会封顶</text>
          <text x={180} y={668} fontSize="30" fill={C.text}>v_sat ≈ 1×10⁷ cm/s</text>
        </g>
      </svg>
    </div>
  );
};


/* ============ 10 这些量怎么测 ============ */
export const Measure: React.FC<P> = ({f, beats}) => {
  const s = [
    p(f, beats[0] + 2, 12),
    p(f, beats[1] + 2, 12),
    p(f, beats[2] + 2, 12),
    p(f, beats[3] + 2, 12),
    p(f, beats[4] + 2, 14),
  ];

  const tools = [
    {t: "四探针", d: "电阻率 / 方块电阻", c: C.blue},
    {t: "霍尔", d: "浓度 · 类型 · 迁移率", c: C.green},
    {t: "C-V", d: "掺杂剖面", c: C.amber},
    {t: "μ-PCD", d: "少子寿命", c: C.red},
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 140, top: 220, display: "flex", gap: 26}}>
        {tools.map((it, i) => (
          <div
            key={it.t}
            style={{
              width: 390,
              padding: "30px 28px",
              borderRadius: 16,
              background: "rgba(78,168,255,0.06)",
              border: `2px solid ${it.c}55`,
              opacity: p(f, beats[i] + 4, 14),
              transform: `translateY(${(1 - p(f, beats[i] + 4, 14)) * 18}px)`,
            }}
          >
            <div style={{fontSize: 44, fontWeight: 800, color: it.c}}>{it.t}</div>
            <div style={{fontSize: 24, color: C.muted, marginTop: 14}}>{it.d}</div>
          </div>
        ))}
      </div>

      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={s[1]}>
          <text x={960} y={560} fontSize="30" fill={C.text} textAnchor="middle">霍尔：一次给全浓度、类型、迁移率</text>
          <text x={960} y={608} fontSize="24" fill={C.muted} textAnchor="middle">横向电压的极性，直接告诉你电子还是空穴</text>
        </g>

        <g opacity={s[2]}>
          <text x={960} y={700} fontSize="26" fill={C.amber} textAnchor="middle">1/C² 对 V 作图，斜率给掺杂，截距给内建电势</text>
        </g>

        <g opacity={s[4]}>
          <line x1={420} y1={800} x2={1500} y2={800} stroke={C.dim} strokeWidth="2" />
          {["判类型", "测电阻率", "上霍尔"].map((t, i) => (
            <g key={t}>
              <circle cx={520 + i * 400} cy={800} r={14} fill={C.green} />
              <text x={520 + i * 400} y={854} fontSize="26" fill={C.text} textAnchor="middle">{t}</text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
};

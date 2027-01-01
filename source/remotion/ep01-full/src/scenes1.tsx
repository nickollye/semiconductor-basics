import React from "react";
import {C, FONT, Lattice2D, Reveal, Tag, p, pulse, span} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 01 开场 ============ */
export const Intro: React.FC<P> = ({f, beats}) => {
  const conv = p(f, beats[0] + 8, 80);
  const title = p(f, beats[1] + 4, 20);
  const flow = [p(f, beats[2] + 4, 14), p(f, beats[2] + 16, 14), p(f, beats[2] + 28, 14)];
  const dots: React.ReactNode[] = [];

  for (let j = 0; j < 13; j++) {
    for (let i = 0; i < 13; i++) {
      const idx = j * 13 + i;
      const a = Math.sin(idx * 12.9898) * 43758.5453;
      const b = Math.sin(idx * 78.233) * 43758.5453;
      const rx = (a - Math.floor(a) - 0.5) * 300;
      const ry = (b - Math.floor(b) - 0.5) * 300;
      const cd = Math.hypot(i - 6, j - 6) / 8;
      const op = Math.max(0, 1 - cd) * p(f, beats[0], 30);
      dots.push(
        <div
          key={idx}
          style={{
            position: "absolute",
            left: 368 + i * 32 + rx * (1 - conv) - 5,
            top: 278 + j * 32 + ry * (1 - conv) - 5,
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: idx % 11 === 4 ? C.blue : "#3c6f9e",
            opacity: op * 0.95,
          }}
        />,
      );
    }
  }

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <div
        style={{
          position: "absolute",
          left: 270,
          top: 180,
          width: 580,
          height: 580,
          borderRadius: "50%",
          border: `2px solid ${C.blue}33`,
          background: "radial-gradient(circle, rgba(78,168,255,0.10), transparent 70%)",
          opacity: p(f, beats[0], 24),
        }}
      />
      {dots}

      {/* 芯片外框与引脚：把"原子排列"落到一颗芯片上 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: p(f, beats[0] + 6, 26)}}>
        <rect x={356} y={246} width={408} height={448} rx={12} fill="none" stroke={C.blue} strokeWidth="2.5" opacity={0.55} />
        {Array.from({length: 5}).map((_, i) => (
          <g key={i} stroke={C.blueDim} strokeWidth="4" opacity={0.75}>
            <line x1={356} y1={300 + i * 86} x2={318} y2={300 + i * 86} />
            <line x1={764} y1={300 + i * 86} x2={802} y2={300 + i * 86} />
            <line x1={410 + i * 84} y1={246} x2={410 + i * 84} y2={208} />
            <line x1={410 + i * 84} y1={694} x2={410 + i * 84} y2={732} />
          </g>
        ))}
      </svg>

      {/* 第 2 句：全片路线 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: p(f, beats[1] + 8, 18)}}>
        <line x1={1020} y1={812} x2={1780} y2={812} stroke={C.dim} strokeWidth="2" />
        {Array.from({length: 11}).map((_, i) => {
          const k = p(f, beats[1] + 10 + i * 3, 10);
          return (
            <circle key={i} cx={1020 + i * 76} cy={812} r={i === 0 ? 7 : 5} fill={i < 4 ? C.blue : C.dim} opacity={k} />
          );
        })}
        <text x={1020} y={862} fill={C.muted} fontSize="22" fontFamily={FONT}>11 个章节 · 从原子到晶圆</text>
      </svg>

      <div style={{position: "absolute", left: 1000, top: 300}}>
        <div style={{opacity: title, transform: `translateY(${(1 - title) * 30}px)`}}>
          <div style={{fontSize: 30, color: C.green, letterSpacing: 8, marginBottom: 24}}>
            半导体基础 · 第一讲
          </div>
          <div style={{fontSize: 112, fontWeight: 800, color: C.text, lineHeight: 1.2}}>晶体与晶格</div>
          <div style={{width: 420 * title, height: 4, background: `linear-gradient(90deg,${C.blue},${C.green})`, marginTop: 28}} />
        </div>

        <div style={{marginTop: 90, display: "flex", flexDirection: "column", gap: 26}}>
          {["结构", "性质", "工艺"].map((t, i) => (
            <div key={t} style={{opacity: flow[i], display: "flex", alignItems: "center", gap: 22}}>
              <div style={{width: 10, height: 10, borderRadius: "50%", background: [C.blue, C.amber, C.green][i]}} />
              <div style={{fontSize: 38, color: C.muted}}>{t}</div>
              {i < 2 && <div style={{fontSize: 24, color: C.dim}}>→</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============ 02 三种固体 ============ */
const MiniSolid: React.FC<{kind: number; f: number; at: number}> = ({kind, f, at}) => {
  const k = p(f, at, 18);
  const s = 300;
  if (kind === 0) {
    return (
      <div style={{width: s, height: s, position: "relative", opacity: k}}>
        {Array.from({length: 64}).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (i % 8) * 37 + 10,
              top: Math.floor(i / 8) * 37 + 10,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: C.blue,
              boxShadow: "0 0 12px rgba(78,168,255,0.4)",
            }}
          />
        ))}
      </div>
    );
  }
  if (kind === 1) {
    return (
      <div style={{width: s, height: s, position: "relative", opacity: k}}>
        {[0, 1, 2, 3].map((q) => (
          <div
            key={q}
            style={{
              position: "absolute",
              left: q % 2 === 0 ? 0 : 150,
              top: q < 2 ? 0 : 150,
              width: 150,
              height: 150,
              overflow: "hidden",
              border: "1px solid rgba(255,184,77,0.35)",
              background: "rgba(255,184,77,0.04)",
            }}
          >
            <svg width={210} height={210} style={{position: "absolute", left: -30, top: -30, transform: `rotate(${q * 22 - 26}deg)`}}>
              {Array.from({length: 9}).map((_, i) => (
                <line key={`h${i}`} x1="0" y1={i * 26} x2="210" y2={i * 26} stroke={C.amber} strokeWidth="2.4" opacity="0.55" />
              ))}
              {Array.from({length: 9}).map((_, i) => (
                <line key={`v${i}`} x1={i * 26} y1="0" x2={i * 26} y2="210" stroke={C.amber} strokeWidth="2.4" opacity="0.55" />
              ))}
            </svg>
          </div>
        ))}
      </div>
    );
  }
  const pts = [
    [18, 30], [66, 16], [112, 42], [160, 20], [206, 50], [34, 78], [88, 66],
    [136, 92], [184, 74], [12, 126], [58, 110], [104, 140], [152, 118], [198, 146],
    [42, 168], [86, 190], [130, 172], [178, 198], [24, 208], [70, 204], [116, 216],
    [164, 214], [8, 62], [212, 108], [52, 44], [146, 36], [106, 66], [20, 162],
    [190, 166], [62, 142], [158, 212], [100, 100], [30, 102], [204, 190], [128, 10],
  ];
  return (
    <div style={{width: s, height: s, position: "relative", opacity: k}}>
      {pts.map(([x, y], i) => (
        <div key={i} style={{position: "absolute", left: x, top: y, width: 11, height: 11, borderRadius: "50%", background: C.muted, opacity: 0.85}} />
      ))}
    </div>
  );
};

export const Solids: React.FC<P> = ({f, beats}) => {
  const cards = [
    {t: "单晶", d: "整块一个取向 · 长程有序", c: C.blue, k: 0},
    {t: "多晶", d: "许多晶粒拼接 · 有晶界", c: C.amber, k: 1},
    {t: "非晶", d: "完全无序 · 只有短程配位", c: C.muted, k: 2},
  ];
  const activeSingle = Math.max(p(f, beats[4] + 4, 12) - p(f, beats[6] + 4, 12), 0);
  const activeAmor = p(f, beats[6] + 6, 12);
  const wave = p(f, beats[5] + 4, 20);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      {/* 第 1 句：先摆出三个空架子 */}
      {[0, 1, 2].map((i) => (
        <div
          key={`ph${i}`}
          style={{
            position: "absolute",
            left: 130 + i * 590,
            top: 300,
            width: 520,
            height: 470,
            borderRadius: 22,
            border: `2px dashed ${C.dim}`,
            opacity: p(f, beats[0] + 6, 12) * (1 - p(f, beats[1], 10)),
          }}
        />
      ))}
      {cards.map((c, i) => {
        const at = beats[i + 1];
        const k = p(f, at, 16);
        const active = i === 0 ? activeSingle : i === 2 ? activeAmor : 0;
        return (
          <div
            key={c.t}
            style={{
              position: "absolute",
              left: 130 + i * 590,
              top: 300,
              width: 520,
              height: 470,
              borderRadius: 22,
              background: active > 0.3 ? "rgba(78,168,255,0.10)" : C.panel,
              border: `2px solid ${active > 0.3 ? c.c : c.c + "44"}`,
              opacity: k,
              transform: `translateY(${(1 - k) * 40}px)`,
              boxShadow: active > 0.3 ? `0 0 60px ${c.c}33` : "none",
            }}
          >
            <div style={{padding: "26px 30px"}}>
              <div style={{fontSize: 46, fontWeight: 800, color: c.c}}>{c.t}</div>
              <div style={{fontSize: 24, color: C.muted, marginTop: 8}}>{c.d}</div>
            </div>
            <div style={{position: "absolute", left: 30, top: 140}}>
              <MiniSolid kind={c.k} f={f} at={at + 8} />
            </div>

            {i === 0 && (
              <svg width={520} height={470} style={{position: "absolute", left: 0, top: 0, opacity: wave}}>
                <path
                  d={Array.from({length: 40})
                    .map((_, n) => {
                      const x = 340 + n * 4.2;
                      const y = 290 + Math.sin(n * 0.55 - f * 0.35) * 26;
                      return `${n === 0 ? "M" : "L"}${x},${y}`;
                    })
                    .join(" ")}
                  stroke={C.green}
                  strokeWidth="3"
                  fill="none"
                />
                <text x="352" y="238" fill={C.green} fontSize="22" fontFamily={FONT}>
                  电子的波
                </text>
              </svg>
            )}

            {i === 0 && active > 0.2 && (
              <div style={{position: "absolute", right: 24, top: 22, padding: "6px 16px", borderRadius: 8, background: C.blue, color: "#04121f", fontSize: 22, fontWeight: 700, opacity: active}}>
                器件层
              </div>
            )}
            {i === 2 && active > 0.2 && (
              <div style={{position: "absolute", right: 24, top: 22, padding: "6px 16px", borderRadius: 8, background: C.green, color: "#04121f", fontSize: 22, fontWeight: 700, opacity: active}}>
                绝缘层
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ============ 03 点阵与基元 ============ */
export const LatticeScene: React.FC<P> = ({f, beats}) => {
  const f1 = p(f, beats[0], 16);
  const f2 = p(f, beats[0] + 6, 20);
  const f3 = p(f, beats[2] + 4, 18);
  const f4 = p(f, beats[3] + 4, 30);
  const f5 = p(f, beats[4] + 4, 16);
  const f6 = p(f, beats[5] + 4, 16);
  const f7 = p(f, beats[6] + 4, 16);
  const f8 = p(f, beats[7] + 2, 9);

  // 点阵从 3×3 开始，讲到"无限重复"时扩到 7×7
  const nC = 3 + Math.round(p(f, beats[1] + 4, 22) * 4);
  const ox = 600 + (7 - nC) * 40;
  const oy = 200 + (7 - nC) * 40;

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 110, top: 220, width: 450, opacity: f1}}>
        <div style={{fontSize: 28, color: C.muted, letterSpacing: 4}}>晶体 =</div>
        <div style={{fontSize: 66, fontWeight: 800, color: C.text, marginTop: 14, lineHeight: 1.35}}>
          点阵<br /><span style={{color: C.amber}}>+</span> 基元
        </div>
        <div style={{fontSize: 24, color: C.muted, marginTop: 20}}>Crystal =<br />Lattice + Basis</div>
      </div>

      {/* 左侧点阵 → 右侧晶体 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        {/* 点阵（空心）：3×3 起步，逐句扩成 7×7 */}
        <g opacity={f2 * (1 - f8)}>
          {Array.from({length: nC}).map((_, j) =>
            Array.from({length: nC}).map((_, i) => (
              <circle key={`${i}-${j}`} cx={ox + i * 80} cy={oy + j * 80} r={6} fill="none" stroke={C.blue} strokeWidth="2.4" />
            )),
          )}
        </g>

        {/* 基元放大（右上角）：讲到晶胞计数时让位 */}
        <g opacity={f3 * (1 - f8)}>
          <rect x={1180} y={190} width={330} height={250} rx={14} fill="rgba(13,26,44,0.85)" stroke={C.amber + "66"} />
          <circle cx={1280} cy={290} r={30} fill={C.blue} />
          <circle cx={1372} cy={336} r={20} fill={C.red} />
          <line x1={1280} y1={290} x2={1372} y2={336} stroke={C.muted} strokeWidth="3" />
          <text x={1345} y={410} fill={C.muted} fontSize="24" fontFamily={FONT} textAnchor="middle">基元：一撮原子</text>
        </g>

        {/* 复制到每个格点 */}
        {Array.from({length: nC}).map((_, j) =>
          Array.from({length: nC}).map((_, i) => {
            const k = p(f, beats[3] + 4 + (i + j) * 2, 14);
            return (
              <g key={`b${i}-${j}`} opacity={k * (1 - f8)}>
                <circle cx={ox + i * 80} cy={oy + j * 80} r={11} fill={C.blue} />
                <circle cx={ox + i * 80 + 20} cy={oy + j * 80 + 17} r={7} fill={C.red} />
              </g>
            );
          }),
        )}

        {/* 原胞高亮 */}
        <g opacity={f6 * (1 - f7)}>
          <polygon points="600,200 680,200 760,280 680,280" fill="rgba(46,230,168,0.14)" stroke={C.green} strokeWidth="3" />
          <Tag x={700} y={744} text="↑ 原胞：只含 1 个格点" color={C.green} size={26} />
        </g>

        {/* 晶胞高亮 */}
        <g opacity={f7 * (1 - f8)}>
          <rect x={600} y={200} width={160} height={160} fill="rgba(78,168,255,0.14)" stroke={C.blue} strokeWidth="3" />
          <Tag x={700} y={744} text="↑ 晶胞：看清对称性" color={C.blue} size={26} />
        </g>

        {/* 计数：4 个格点 × 2 个原子 = 8 个原子（与"基元 2 原子"自洽） */}
        <g opacity={f8}>
          <rect x={640} y={236} width={380} height={380} fill="rgba(78,168,255,0.05)" stroke={C.dim} strokeWidth="2" strokeDasharray="9 7" />
          {[0, 1].map((j) =>
            [0, 1].map((i) => {
              const cx = 710 + i * 180;
              const cy = 300 + j * 180;
              return (
                <g key={`k${i}-${j}`}>
                  <circle cx={cx} cy={cy} r={22} fill={C.blue} />
                  <line x1={cx} y1={cy} x2={cx + 36} y2={cy + 28} stroke={C.muted} strokeWidth="2.5" />
                  <circle cx={cx + 36} cy={cy + 28} r={13} fill={C.red} />
                </g>
              );
            }),
          )}
          <text x={830} y={660} fill={C.text} fontSize="34" fontFamily={FONT} textAnchor="middle" fontWeight={700}>
            4 个格点 × 2 个原子 = 8 个原子
          </text>
          <Tag x={1040} y={300} to={[724, 296]} text="格点（1 个）" color={C.blue} size={24} />
          <Tag x={1040} y={380} to={[752, 330]} text="基元（2 个原子）" color={C.red} size={24} />
        </g>
      </svg>

      <div style={{position: "absolute", left: 110, top: 640, width: 460, opacity: f5}}>
        <div style={{fontSize: 26, color: C.muted}}>硅的点阵</div>
        <div style={{fontSize: 44, fontWeight: 700, color: C.blue, marginTop: 10}}>面心立方 FCC</div>
        <div style={{fontSize: 26, color: C.muted, marginTop: 14}}>基元：2 个原子</div>
      </div>
    </div>
  );
};

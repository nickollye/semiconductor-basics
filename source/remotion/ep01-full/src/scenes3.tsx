import React from "react";
import {C, FONT, Lattice2D, Tag, p, pulse} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 07 定量 ============ */
export const Density: React.FC<P> = ({f, beats}) => {
  const t1 = p(f, beats[0], 14);
  const num = p(f, beats[1] + 4, 18);
  const bars = p(f, beats[2] + 4, 16);
  const hi = p(f, beats[3] + 4, 14);
  const ruler = p(f, beats[4] + 4, 14);
  const both = p(f, beats[5] + 4, 14);
  const dang = p(f, beats[6] + 4, 16);

  const data = [
    {k: "(100)", v: 6.78, c: C.blue},
    {k: "(110)", v: 9.59, c: C.green},
    {k: "(111)", v: 7.83, c: C.amber},
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      {/* 副标题省略，避免与顶部章节名重复 */}

      {/* 第 1 句：先给公式 */}
      <div style={{position: "absolute", left: 120, top: 300, opacity: t1 * (1 - num)}}>
        <div style={{fontSize: 44, color: C.text, fontFamily: "Cambria, Consolas, monospace"}}>N = 8 / a³</div>
        <div style={{fontSize: 24, color: C.muted, marginTop: 12}}>a = 0.5431 nm　（金刚石结构，每晶胞 8 个原子）</div>
      </div>

      {/* 大数字 */}
      <div style={{position: "absolute", left: 120, top: 240, opacity: num}}>
        <div style={{fontSize: 26, color: C.muted}}>每一立方厘米的硅</div>
        <div style={{display: "flex", alignItems: "flex-start", gap: 10, marginTop: 10}}>
          <span style={{fontSize: 160, fontWeight: 800, color: C.text, lineHeight: 1}}>5</span>
          <span style={{fontSize: 74, color: C.muted, marginTop: 42}}>×</span>
          <span style={{fontSize: 160, fontWeight: 800, color: C.text, lineHeight: 1}}>10</span>
          <span style={{fontSize: 78, fontWeight: 700, color: C.text, marginTop: 16}}>22</span>
        </div>
        <div style={{fontSize: 32, color: C.muted, marginTop: 10}}>个原子 / cm³</div>
      </div>

      {/* 柱状图 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: bars}}>
        <g stroke={C.dim} strokeWidth="1.5">
          <line x1="720" y1="820" x2="1260" y2="820" />
          <line x1="720" y1="820" x2="720" y2="330" />
          {[0, 2, 4, 6, 8, 10].map((v) => (
            <g key={v}>
              <line x1="712" y1={820 - v * 44} x2="720" y2={820 - v * 44} />
              <text x="702" y={826 - v * 44} fill={C.muted} fontSize="20" textAnchor="end" fontFamily={FONT}>{v}</text>
            </g>
          ))}
          <text x="732" y="292" fill={C.muted} fontSize="20" fontFamily={FONT}>×10¹⁴ cm⁻²</text>
        </g>

        {data.map((d, i) => {
          const h = d.v * 44 * (0.3 + bars * 0.7);
          const x = 760 + i * 150;
          const isHi = i === 1 && hi > 0.3;
          return (
            <g key={d.k}>
              <rect x={x} y={820 - h} width={110} height={h} rx={4} fill={isHi ? C.red : d.c} opacity={isHi ? 0.95 : 0.8} />
              <text x={x + 55} y={820 - h - 20} fill={isHi ? C.red : C.text} fontSize="28" textAnchor="middle" fontFamily={FONT} fontWeight={700}>
                {d.v.toFixed(2)}
              </text>
              <text x={x + 55} y={852} fill={C.muted} fontSize="26" textAnchor="middle" fontFamily={FONT}>{d.k}</text>
            </g>
          );
        })}
      </svg>

      {/* 尺子 / 口径 */}
      <div style={{position: "absolute", left: 1300, top: 250, width: 520, opacity: ruler}}>
        <div style={{fontSize: 26, color: C.amber, letterSpacing: 2}}>另一把尺子：面间距</div>
        <div style={{fontSize: 70, fontWeight: 800, color: C.amber, marginTop: 10}}>0.314 nm</div>
        <div style={{fontSize: 26, color: C.muted, marginTop: 6}}>(111) 面间距最小 → 堆垛最密</div>
        <div style={{display: "flex", gap: 12, marginTop: 18}}>
          {[["(111)", "0.314", C.amber], ["(110)", "0.384", C.green], ["(100)", "0.543", C.blue]].map(([a, b, c]) => (
            <div key={a as string} style={{padding: "8px 14px", borderRadius: 8, border: `1px solid ${c}66`, fontSize: 22, color: c as string}}>
              {a} {b}
            </div>
          ))}
        </div>
        <div style={{opacity: both, marginTop: 24, fontSize: 28, color: C.text, lineHeight: 1.6}}>
          度量方式不同，结论不同，<br />两句话都对。
        </div>
      </div>

      {/* 悬挂键 */}
      <div style={{position: "absolute", left: 120, top: 860, width: 1700, opacity: dang}}>
        <div style={{display: "flex", alignItems: "center", gap: 20}}>
          <div style={{fontSize: 26, color: C.red, width: 130}}>悬挂键</div>
          {[["(100)", 1.36, C.red], ["(110)", 0.96, C.muted], ["(111)", 0.78, C.muted]].map(([k, v, c]) => (
            <div key={k as string} style={{display: "flex", alignItems: "center", gap: 10}}>
              <div style={{width: 74, fontSize: 22, color: C.muted}}>{k}</div>
              <div style={{width: (v as number) * 260, height: 18, borderRadius: 9, background: c as string, opacity: 0.85}} />
              <div style={{fontSize: 22, color: C.muted}}>{(v as number).toFixed(2)}×10¹⁵</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============ 08 缺陷 ============ */
export const Defects: React.FC<P> = ({f, beats}) => {
  const cards = [
    {t: "0 维 · 点缺陷", d: "空位 / 自间隙 / 替位", c: C.blue, at: 1},
    {t: "1 维 · 位错", d: "漏电通道 · 金属管道", c: C.red, at: 2},
    {t: "2 维 · 面缺陷", d: "层错 · 孪晶界 · 晶界", c: C.amber, at: 3},
    {t: "3 维 · 体缺陷", d: "空洞 · 沉淀 · 裂纹", c: C.green, at: 4},
  ];
  const get = p(f, beats[5] + 4, 16);
  const pulseK = pulse(f, 60, 0.5);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      {/* 第 1 句：先给结论 + 一个"缺一格"的点阵 */}
      <div style={{position: "absolute", left: 120, top: 250, opacity: p(f, beats[0] + 4, 14) * (1 - p(f, beats[1] + 2, 12))}}>
        <div style={{fontSize: 68, fontWeight: 800, color: C.text}}>完美晶体</div>
        <div style={{display: "flex", alignItems: "center", gap: 26, marginTop: 10}}>
          <div style={{fontSize: 150, color: C.red, lineHeight: 1}}>×</div>
          <div style={{fontSize: 28, color: C.muted, lineHeight: 1.6}}>
            热力学上不可能<br />一定温度下，必然有空位
          </div>
        </div>
      </div>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: p(f, beats[0] + 12, 18) * (1 - p(f, beats[1] + 2, 12))}}>
        {Array.from({length: 25}).map((_, k) => {
          const cx = 1060 + (k % 5) * 110;
          const cy = 250 + Math.floor(k / 5) * 110;
          if (k === 12) return null;
          return <circle key={k} cx={cx} cy={cy} r={16} fill="#2f5a80" />;
        })}
        <circle cx={1060 + 2 * 110} cy={250 + 2 * 110} r={40} fill="none" stroke={C.red} strokeWidth="2.5" strokeDasharray="8 7" opacity={pulse(f, 60, 0.45)} />
      </svg>
      {cards.map((c, i) => {
        const k = p(f, beats[c.at] + 2, 14);
        const x = 120 + (i % 2) * 880;
        const y = 168 + Math.floor(i / 2) * 356;
        return (
          <div
            key={c.t}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 840,
              height: 312,
              borderRadius: 18,
              background: C.panel,
              border: `2px solid ${k > 0.3 ? c.c + "88" : C.dim}`,
              opacity: k,
              transform: `translateY(${(1 - k) * 24}px)`,
            }}
          >
            <div style={{padding: "22px 28px"}}>
              <div style={{fontSize: 34, fontWeight: 700, color: c.c}}>{c.t}</div>
              <div style={{fontSize: 22, color: C.muted, marginTop: 6}}>{c.d}</div>
            </div>
            <svg width={380} height={200} style={{position: "absolute", right: 20, top: 100}} viewBox="0 0 380 200">
              {i === 0 && (
                <g>
                  {Array.from({length: 36}).map((_, k2) => {
                    const cx = 40 + (k2 % 6) * 56;
                    const cy = 30 + Math.floor(k2 / 6) * 28;
                    if (k2 === 14) return null;
                    return <circle key={k2} cx={cx} cy={cy} r={7} fill={C.blueDim} />;
                  })}
                  <circle cx={320} cy={58} r={26} fill="none" stroke={C.red} strokeWidth="2.5" strokeDasharray="6 5" opacity={pulseK} />
                  <circle cx={180} cy={148} r={7} fill={C.amber} />
                  <circle cx={292} cy={148} r={7} fill={C.green} />
                </g>
              )}
              {i === 1 && (
                <g>
                  {Array.from({length: 6}).map((_, r) => (
                    <line key={r} x1="20" y1={30 + r * 30} x2={r === 2 ? "210" : "360"} y2={30 + r * 30} stroke={C.blueDim} strokeWidth="2" />
                  ))}
                  <line x1="210" y1="90" x2="360" y2="90" stroke={C.red} strokeWidth="3" />
                  <line x1="210" y1="90" x2="210" y2="180" stroke={C.red} strokeWidth="2" strokeDasharray="5 4" />
                  <text x="216" y="184" fill={C.red} fontSize="20" fontFamily={FONT}>⊥ 位错线</text>
                </g>
              )}
              {i === 2 && (
                <g>
                  {Array.from({length: 4}).map((_, r) => (
                    <g key={r}>
                      {Array.from({length: 9}).map((_, c2) => (
                        <circle key={c2} cx={40 + c2 * 36} cy={30 + r * 26} r={6} fill={C.blueDim} />
                      ))}
                    </g>
                  ))}
                  <line x1="20" y1="112" x2="360" y2="112" stroke={C.amber} strokeWidth="3" />
                  {Array.from({length: 8}).map((_, c2) => (
                    <circle key={c2} cx={58 + c2 * 36} cy={138 + (c2 % 2) * 4} r={6} fill={C.amber} />
                  ))}
                </g>
              )}
              {i === 3 && (
                <g>
                  {Array.from({length: 40}).map((_, k2) => {
                    const cx = 40 + (k2 % 8) * 40;
                    const cy = 30 + Math.floor(k2 / 8) * 32;
                    const inHole = Math.hypot(cx - 220, cy - 100) < 52;
                    if (inHole) return null;
                    return <circle key={k2} cx={cx} cy={cy} r={6} fill={C.blueDim} />;
                  })}
                  <ellipse cx="220" cy="100" rx="54" ry="46" fill="none" stroke={C.green} strokeWidth="2.5" strokeDasharray="7 6" />
                  <text x="220" y="172" fill={C.green} fontSize="20" textAnchor="middle" fontFamily={FONT}>空洞 / 沉淀</text>
                </g>
              )}
            </svg>
          </div>
        );
      })}

      <div style={{position: "absolute", left: 120, top: 860, width: 1700, opacity: get, display: "flex", alignItems: "center", gap: 24}}>
        <div style={{fontSize: 26, color: C.amber}}>CZ 硅的氧</div>
        <div style={{fontSize: 30, color: C.text}}>
          多了漏电 <span style={{color: C.dim}}>｜</span> 控制好了 <span style={{color: C.green, fontWeight: 700}}>吸杂</span>
        </div>
        <div style={{fontSize: 24, color: C.muted}}>（BMD 像海绵，把金属杂质吸离器件区）</div>
      </div>
    </div>
  );
};

/* ============ 09 声子 ============ */
export const Phonon: React.FC<P> = ({f, beats}) => {
  const vib = p(f, beats[0] + 4, 16);
  const q = p(f, beats[1] + 4, 16);
  const heat = p(f, beats[2] + 4, 14);
  const laser = p(f, beats[3] + 4, 14);
  const scale = p(f, beats[4] + 4, 16);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      {/* 原子链 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={vib}>
          {Array.from({length: 10}).map((_, i) => {
            const ph = f * 0.16 - i * 0.55;
            const dx = Math.sin(ph) * 16;
            const dy = Math.cos(ph) * 8;
            const x = 240 + i * 86;
            const y = 330 + dy;
            return (
              <g key={i}>
                <line x1={x - 46} y1={330} x2={x + 46} y2={330} stroke={C.dim} strokeWidth="3" opacity={0.6} />
                <circle cx={x + dx} cy={y} r={17} fill={i % 4 === 0 ? C.blue : "#2f5a80"} />
                {q > 0.2 && (
                  <circle cx={x + dx} cy={y - 34} r={5} fill={C.green} opacity={q * (0.4 + 0.6 * Math.abs(Math.sin(ph)))} />
                )}
              </g>
            );
          })}
          <text x="240" y="430" fill={C.muted} fontSize="24" fontFamily={FONT}>
            原子在平衡位置附近振动 → 量子化 → 声子
          </text>
        </g>

        {/* 色散 */}
        <g opacity={q}>
          <g stroke={C.dim} strokeWidth="1.5">
            <line x1="1240" y1="560" x2="1760" y2="560" />
            <line x1="1240" y1="560" x2="1240" y2="240" />
          </g>
          <path d="M1240,560 Q1370,460 1500,420 Q1630,460 1760,560" fill="none" stroke={C.blue} strokeWidth="3" />
          <path d="M1240,300 Q1370,270 1500,262 Q1630,270 1760,300" fill="none" stroke={C.red} strokeWidth="3" />
          <text x="1270" y="520" fill={C.blue} fontSize="22" fontFamily={FONT}>声学支</text>
          <text x="1270" y="292" fill={C.red} fontSize="22" fontFamily={FONT}>光学支</text>
          <text x="1500" y="600" fill={C.muted} fontSize="20" textAnchor="middle" fontFamily={FONT}>波矢 k</text>
        </g>

        {/* 热流 */}
        <g opacity={heat}>
          <line x1="300" y1="640" x2="760" y2="640" stroke={C.red} strokeWidth="4" markerEnd="url(#h1)" />
          <defs>
            <marker id="h1" markerWidth="12" markerHeight="12" refX="8" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 z" fill={C.red} />
            </marker>
          </defs>
          <text x="530" y="680" fill={C.red} fontSize="26" textAnchor="middle" fontFamily={FONT}>声子传热</text>
          <text x="530" y="716" fill={C.muted} fontSize="24" textAnchor="middle" fontFamily={FONT}>决定热预算</text>
        </g>

        {/* 激光 */}
        <g opacity={laser}>
          <rect x="300" y="750" width="460" height="26" fill="#22405c" rx="6" />
          <rect x="300" y="776" width="460" height="120" fill="#0e1b2a" rx="6" stroke={C.dim} />
          <path d="M430,670 L470,750" stroke={C.amber} strokeWidth="4" />
          <path d="M470,670 L500,750" stroke={C.amber} strokeWidth="3" opacity="0.7" />
          <text x="380" y="666" fill={C.amber} fontSize="22" fontFamily={FONT}>激光脉冲（纳秒）</text>
          <rect x="300" y="776" width="460" height="12" fill={C.amber} opacity={0.7} />
          <text x="790" y="800" fill={C.muted} fontSize="22" fontFamily={FONT}>只熔表层几纳米</text>
        </g>

        <g opacity={scale}>
          <text x="1240" y="760" fill={C.text} fontSize="34" fontFamily={FONT}>√(D·t)</text>
          <text x="1240" y="806" fill={C.muted} fontSize="24" fontFamily={FONT}>时间尺度 → 空间尺度</text>
        </g>
      </svg>
    </div>
  );
};

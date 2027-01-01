import React from "react";
import {C, FONT, Reveal, Tag, p, pulse} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 04 十四种格子 ============ */
const SYSTEMS = ["立方", "六方", "四方", "正交", "三方", "单斜", "三斜"];

/** 七大晶系：用不同的轴长与夹角画出真正不同的盒子 */
const SYS: {t: string; sub: string; w: number; h: number; dx: number; dy: number; skew?: number; hex?: boolean}[] = [
  {t: "立方", sub: "a=b=c　90°", w: 108, h: 108, dx: 34, dy: -24},
  {t: "六方", sub: "a=b≠c　120°", w: 0, h: 0, dx: 0, dy: 0, hex: true},
  {t: "四方", sub: "a=b≠c　90°", w: 84, h: 120, dx: 30, dy: -22},
  {t: "正交", sub: "a≠b≠c　90°", w: 120, h: 76, dx: 36, dy: -26},
  {t: "三方", sub: "a=b=c　α≠90°", w: 104, h: 104, dx: 26, dy: -30, skew: 14},
  {t: "单斜", sub: "一个角≠90°", w: 96, h: 106, dx: 54, dy: -14},
  {t: "三斜", sub: "三个角都不等", w: 100, h: 96, dx: 48, dy: -34, skew: -22},
];

/** 14 种布拉维格子：按 P/I/F/C/H 画出真正的带心差别 */
const BRAVAIS14 = [
  "P", "P", "C", "P", "C", "I", "F", "P", "I", "R", "H", "P", "I", "F",
];

const MiniCell: React.FC<{type: string; color: string; active: boolean}> = ({type, color, active}) => {
  const st = active ? color : "#4d7fa8";
  if (type === "H") {
    const hex = (cy: number, ry: number) =>
      [0, 60, 120, 180, 240, 300]
        .map((a) => {
          const r = (a * Math.PI) / 180;
          return `${95 + 48 * Math.cos(r)},${cy + ry * Math.sin(r)}`;
        })
        .join(" ");
    return (
      <g>
        <polygon points={hex(118, 20)} fill="none" stroke={st} strokeWidth="1.8" />
        <polygon points={hex(56, 20)} fill="none" stroke={st} strokeWidth="1.8" />
        <line x1={47} y1={118} x2={47} y2={56} stroke={st} strokeWidth="1.6" />
        <line x1={71} y1={138} x2={71} y2={76} stroke={st} strokeWidth="1.6" />
        <line x1={119} y1={138} x2={119} y2={76} stroke={st} strokeWidth="1.6" />
        <line x1={143} y1={118} x2={143} y2={56} stroke={st} strokeWidth="1.6" />
        <circle cx={95} cy={118} r={4} fill={st} />
        <circle cx={95} cy={56} r={4} fill={st} />
      </g>
    );
  }
  const corner: [number, number][] = [
    [40, 50], [140, 50], [140, 130], [40, 130],
    [70, 22], [170, 22], [170, 102], [70, 102],
  ];
  const face: [number, number][] = [
    [90, 90], [155, 76], [105, 36], [90, 130], [155, 116], [105, 76],
  ];
  const center: [number, number] = [105, 76];
  return (
    <g>
      <path d="M40,50 L140,50 L140,130 L40,130 Z" fill="none" stroke={st} strokeWidth="1.6" />
      <path d="M40,50 L70,22 L170,22 L140,50" fill="none" stroke={st} strokeWidth="1.6" />
      <path d="M140,50 L170,22 L170,102 L140,130" fill="none" stroke={st} strokeWidth="1.6" />
      {corner.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5.4} fill={st} />)}
      {(type === "F") && face.map(([x, y], i) => <circle key={`f${i}`} cx={x} cy={y} r={3.6} fill={st} opacity={0.85} />)}
      {(type === "C") && [[105, 36], [105, 116]].map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r={3.6} fill={st} opacity={0.85} />)}
      {(type === "I") && <circle cx={center[0]} cy={center[1]} r={4} fill={active ? C.red : st} />}
    </g>
  );
};

const CellShape: React.FC<{s: (typeof SYS)[number]}> = ({s}) => {
  if (s.hex) {
    const cx = 105;
    const pts = (cy: number, ry: number) =>
      [0, 60, 120, 180, 240, 300]
        .map((a) => {
          const rad = (a * Math.PI) / 180;
          return `${cx + 56 * Math.cos(rad)},${cy + ry * Math.sin(rad)}`;
        })
        .join(" ");
    return (
      <g stroke={C.blue} strokeWidth="2" fill="rgba(78,168,255,0.07)">
        <polygon points={pts(152, 26)} />
        <polygon points={pts(84, 26)} />
        <line x1={49} y1={152} x2={49} y2={84} />
        <line x1={77} y1={178} x2={77} y2={110} />
        <line x1={133} y1={178} x2={133} y2={110} />
        <line x1={161} y1={152} x2={161} y2={84} />
      </g>
    );
  }
  const x0 = 45;
  const y1 = 170;
  const y0 = y1 - s.h;
  const {w, h, dx, dy, skew = 0} = s;
  const A = [x0, y0];
  const B = [x0 + w, y0];
  const CP = [x0 + dx, y0 + dy];
  const D = [x0 + w + dx + skew, y0 + dy + skew * 0.5];
  const E = [x0 + w + dx + skew, y1 + dy + skew * 0.5];
  const P = [x0 + w, y1];
  const Q = [x0, y1];
  void h;
  return (
    <g stroke={C.blue} strokeWidth="2" fill="rgba(78,168,255,0.07)">
      <polygon points={`${Q} ${P} ${B} ${A}`} />
      <polygon points={`${A} ${CP} ${D} ${B}`} />
      <polygon points={`${B} ${D} ${E} ${P}`} />
    </g>
  );
};

export const Bravais: React.FC<P> = ({f, beats}) => {
  const s1 = p(f, beats[0], 16);
  const s2 = p(f, beats[1] + 4, 16);
  const s3 = p(f, beats[2] + 4, 16);
  const s4 = p(f, beats[3] + 4, 14);
  const s5 = p(f, beats[4] + 4, 14);
  const big = pulse(f, 70, 0.55);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      {/* 七大晶系 */}
      <div style={{position: "absolute", left: 110, top: 140, display: "flex", gap: 20, opacity: s1 * (1 - s2 * 0.55)}}>
        {SYS.map((s) => (
          <div key={s.t} style={{width: 206, textAlign: "center"}}>
            <svg width={206} height={190} viewBox="0 0 210 190">
              <CellShape s={s} />
            </svg>
            <div style={{fontSize: 26, color: C.text, marginTop: 2}}>{s.t}</div>
            <div style={{fontSize: 16, color: C.muted, marginTop: 2}}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* 大数字见右下 */}

      {/* 14 个格子 */}
      <div style={{position: "absolute", left: 240, top: 440, opacity: s2}}>
        {Array.from({length: 15}).map((_, k) => {
          const col = k % 5;
          const row = Math.floor(k / 5);
          if (k >= 14) return null;
          const kk = p(f, beats[1] + 6 + k * 2.2, 14);
          const isHi = [13, 11, 10].includes(k);
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: col * 202,
                top: row * 158,
                width: 172,
                height: 136,
                borderRadius: 10,
                border: `2px solid ${isHi && s4 > 0.3 ? C.green : C.dim}`,
                background: isHi && s4 > 0.3 ? "rgba(46,230,168,0.10)" : "rgba(13,26,44,0.6)",
                opacity: kk,
                transform: `scale(${0.9 + kk * 0.1})`,
                boxShadow: isHi && s4 > 0.3 ? `0 0 30px ${C.green}44` : "none",
              }}
            >
              <svg width={172} height={142} viewBox="0 0 190 160">
                <MiniCell type={BRAVAIS14[k]} color={C.green} active={isHi && s4 > 0.3} />
              </svg>
            </div>
          );
        })}
      </div>

      {/* 三种常用 */}
      <div style={{position: "absolute", left: 1250, top: 424, display: "flex", flexDirection: "column", gap: 18, opacity: s4}}>
        {[
          ["F", "面心立方 F", "Si · Ge · GaAs"],
          ["P", "简单立方 P", "部分化合物"],
          ["H", "六方 H", "GaN · SiC"],
        ].map(([tp, a, b]) => (
          <div key={a} style={{width: 480, padding: "10px 18px", borderRadius: 10, border: `1px solid ${C.green}55`, background: "rgba(46,230,168,0.07)", display: "flex", alignItems: "center", gap: 14}}>
            <svg width={66} height={62} viewBox="0 0 190 160" style={{flexShrink: 0}}>
              <MiniCell type={tp} color={C.green} active />
            </svg>
            <div>
              <div style={{fontSize: 27, color: C.green, fontWeight: 700}}>{a}</div>
              <div style={{fontSize: 20, color: C.muted, marginTop: 2}}>{b}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 14 的计数放在标题区 */}
      <div style={{position: "absolute", left: 640, top: 70, fontSize: 22, color: C.muted, opacity: s3, letterSpacing: 2}}>
        7 大晶系 × 带心方式 = 14 种合法点阵
      </div>

      <div style={{position: "absolute", left: 1220, top: 742, opacity: s5, width: 520}}>
        <div style={{fontSize: 26, color: C.muted}}>硅 → <span style={{color: C.blue, fontSize: 38, fontWeight: 700}}>面心立方</span></div>
        <div style={{fontSize: 26, color: C.muted, marginTop: 12}}>氮化镓 → <span style={{color: C.green, fontSize: 38, fontWeight: 700}}>六方</span></div>
      </div>
    </div>
  );
};

/* ============ 05 晶向与晶面 ============ */
export const Miller: React.FC<P> = ({f, beats}) => {
  const cube = p(f, beats[0], 18);
  const dir = p(f, beats[1] + 4, 14);
  const steps = [p(f, beats[2] + 4, 12), p(f, beats[2] + 16, 12), p(f, beats[2] + 28, 12)];
  const inf = p(f, beats[3] + 4, 14);
  const eq = p(f, beats[4] + 4, 16);
  const data = p(f, beats[5] + 4, 14);
  const perp = p(f, beats[6] + 4, 14);

  // 三个面轮流高亮
  const which = Math.floor((f % 150) / 50);
  const a100 = which === 0 ? 1 : 0.15;
  const a110 = which === 1 ? 1 : 0.15;
  const a111 = which === 2 ? 1 : 0.15;

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: cube}}>
        {/* 立方体 */}
        <g stroke={C.blueDim} strokeWidth="2.5" fill="none">
          <path d="M330,760 L730,760 L730,360 L330,360 Z" fill="rgba(78,168,255,0.05)" />
          <path d="M330,360 L480,270 L880,270 L730,360" />
          <path d="M730,360 L880,270 L880,670 L730,760" />
          <path d="M330,760 L480,670" strokeDasharray="7 6" opacity="0.6" />
          <path d="M480,670 L880,670" strokeDasharray="7 6" opacity="0.6" />
          <path d="M480,270 L480,670" strokeDasharray="7 6" opacity="0.6" />
        </g>

        {/* (100)：右面 */}
        <polygon points="730,360 880,270 880,670 730,760" fill={`rgba(78,168,255,${0.20 * a100})`} stroke={C.blue} strokeWidth="2" opacity={0.4 + a100 * 0.6} />
        {/* (110)：斜切 */}
        <polygon points="330,760 730,760 880,670 480,670" fill={`rgba(46,230,168,${0.18 * a110})`} stroke={C.green} strokeWidth="2" opacity={0.4 + a110 * 0.6} />
        {/* (111)：切角 */}
        <polygon points="730,360 880,270 880,670" fill={`rgba(255,184,77,${0.22 * a111})`} stroke={C.amber} strokeWidth="2" opacity={0.4 + a111 * 0.6} />

        {/* [100] 箭头 */}
        <g opacity={dir}>
          <line x1={420} y1={720} x2={700} y2={720} stroke={C.blue} strokeWidth="3" markerEnd="url(#m1)" />
          <defs>
            <marker id="m1" markerWidth="12" markerHeight="12" refX="8" refY="3.5" orient="auto">
              <path d="M0,0 L8,3.5 L0,7 z" fill={C.blue} />
            </marker>
          </defs>
          <text x={560} y={700} fill={C.blue} fontSize="26" fontFamily={FONT} textAnchor="middle">[100]</text>
        </g>

        {/* 垂直关系 */}
        <g opacity={perp}>
          <line x1={805} y1={515} x2={900} y2={515} stroke={C.red} strokeWidth="3" />
          <text x={910} y={524} fill={C.red} fontSize="24" fontFamily={FONT}>[100] ⊥ (100)</text>
        </g>
      </svg>

      {/* 右侧信息 */}
      <div style={{position: "absolute", left: 1080, top: 220, width: 740}}>
        <div style={{opacity: steps[0], fontSize: 30, color: C.green, letterSpacing: 3}}>三步法</div>
        <div style={{display: "flex", gap: 16, marginTop: 18}}>
          {["① 取截距", "② 取倒数", "③ 化最简"].map((t, i) => (
            <div key={t} style={{opacity: steps[i], padding: "12px 20px", borderRadius: 10, border: `1px solid ${C.blue}55`, fontSize: 26, color: C.text}}>
              {t}
            </div>
          ))}
        </div>

        <div style={{marginTop: 34, opacity: inf, fontSize: 27, color: C.muted, lineHeight: 1.7}}>
          平行于某条轴 → 截距 ∞ → 指数 <span style={{color: C.amber, fontWeight: 700}}>0</span>
        </div>

        <div style={{marginTop: 30, opacity: eq}}>
          <div style={{fontSize: 24, color: C.muted}}>立方晶系 · 面间距</div>
          <div style={{fontSize: 46, color: C.text, marginTop: 10, fontFamily: "Cambria, Consolas, monospace"}}>
            d = a / √(h²+k²+l²)
          </div>
        </div>

        <div style={{marginTop: 34, opacity: data}}>
          {[
            ["(100)", "0.543 nm", 0.62, C.blue],
            ["(110)", "0.384 nm", 0.44, C.green],
            ["(111)", "0.314 nm", 0.36, C.amber],
          ].map(([k, v, w, c]) => (
            <div key={k as string} style={{display: "flex", alignItems: "center", gap: 16, marginTop: 14}}>
              <div style={{width: 90, fontSize: 28, color: C.text}}>{k}</div>
              <div style={{width: (w as number) * 420, height: 16, borderRadius: 8, background: c as string, opacity: 0.8}} />
              <div style={{fontSize: 26, color: C.muted}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============ 06 三大骨架 ============ */
const PR = (x: number, y: number, z: number, X = 340, Y = 800, S = 410) =>
  [X + (x + z * 0.45) * S, Y - (y + z * 0.30) * S] as [number, number];

export const Structures: React.FC<P> = ({f, beats}) => {
  const s1 = p(f, beats[0], 16);
  const s2 = p(f, beats[1] + 4, 20);
  const s3 = p(f, beats[2] + 4, 16);
  const s4 = p(f, beats[3] + 4, 14);
  const s5 = p(f, beats[4] + 4, 18);
  const s6 = p(f, beats[5] + 4, 14);
  const s7 = p(f, beats[6] + 4, 16);
  const s8 = p(f, beats[7] + 4, 18);

  const corners: [number, number][] = [
    [0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0],
    [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1],
  ].map(([x, y, z]) => PR(x, y, z));

  const faces: [number, number][] = [
    [0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5],
  ].map(([x, y, z]) => PR(x, y, z));

  const inner = [
    [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75],
  ].map(([x, y, z]) => PR(x, y, z));

  const c000 = PR(0, 0, 0);
  const c111 = PR(1, 1, 1);
  const shift = [
    [c000[0] + (c111[0] - c000[0]) * 0.25 * s2, c000[1] + (c111[1] - c000[1]) * 0.25 * s2],
    [PR(0.5, 0.5, 0)[0], PR(0.5, 0.5, 0)[1]],
  ];

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: s1}}>
        {/* 晶胞线框 */}
        <g stroke={C.blueDim} strokeWidth="2.2" fill="none" opacity={1 - s8}>
          <path d={`M${PR(0, 0, 0)} L${PR(1, 0, 0)} L${PR(1, 1, 0)} L${PR(0, 1, 0)} Z`} />
          <path d={`M${PR(0, 0, 0)} L${PR(0, 0, 1)} L${PR(1, 0, 1)} L${PR(1, 0, 0)}`} />
          <path d={`M${PR(0, 1, 0)} L${PR(0, 1, 1)} L${PR(1, 1, 1)} L${PR(1, 1, 0)}`} />
          <path d={`M${PR(0, 0, 1)} L${PR(0, 1, 1)}`} />
          <path d={`M${PR(1, 0, 1)} L${PR(1, 1, 1)}`} />
        </g>

        {/* 第二套 FCC 偏移示意 */}
        <g opacity={s2 * (1 - s8)}>
          <line x1={c000[0]} y1={c000[1]} x2={c111[0]} y2={c111[1]} stroke={C.amber} strokeWidth="2" strokeDasharray="8 7" />
          <circle cx={shift[0][0]} cy={shift[0][1]} r={8} fill={C.amber} opacity={0.9} />
          <Tag x={shift[0][0] + 26} y={shift[0][1] - 30} text="偏移 ¼ 体对角线" color={C.amber} size={24} />
        </g>

        {/* 键 */}
        <g stroke="#35506b" strokeWidth="2" opacity={s3 * 0.7}>
          {[
            [0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75],
          ].map((b, i) =>
            [
              [-0.25, -0.25, -0.25], [0.25, 0.25, -0.25], [0.25, -0.25, 0.25], [-0.25, 0.25, 0.25],
            ].map((o, j) => {
              const a = PR(b[0], b[1], b[2]);
              const c = PR(b[0] + o[0], b[1] + o[1], b[2] + o[2]);
              return <line key={`${i}-${j}`} x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} />;
            }),
          )}
        </g>

        {/* 原子 */}
        <g opacity={s1}>
          {corners.map(([x, y], i) => (
            <circle key={`c${i}`} cx={x} cy={y} r={11} fill={C.blue} />
          ))}
          {faces.map(([x, y], i) => (
            <circle key={`f${i}`} cx={x} cy={y} r={10} fill="#3f7fb8" opacity="0.9" />
          ))}
          {inner.map(([x, y], i) => (
            <circle
              key={`i${i}`}
              cx={x}
              cy={y}
              r={12}
              fill={s5 > 0.35 ? C.green : C.red}
              style={{transition: "none"}}
            />
          ))}
        </g>

        {/* (100) 面分层 */}
        <g opacity={s7}>
          <polygon points={`${PR(0.5, 0, 0)} ${PR(0.5, 1, 0)} ${PR(0.5, 1, 1)} ${PR(0.5, 0, 1)}`} fill="rgba(255,95,109,0.14)" stroke={C.red} strokeWidth="2" />
          <text x={PR(0.5, 0, 1)[0] - 30} y={PR(0.5, 0, 1)[1] - 40} fill={C.red} fontSize="24" fontFamily={FONT}>
            Ga 面 / As 面
          </text>
        </g>
      </svg>

      {/* 四面体 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: s3}}>
        <g transform="translate(1020,330) scale(1.22)">
          <g stroke={C.blue} strokeWidth="3">
            <line x1="110" y1="120" x2="110" y2="20" />
            <line x1="110" y1="120" x2="30" y2="190" />
            <line x1="110" y1="120" x2="190" y2="190" />
            <line x1="110" y1="120" x2="110" y2="245" />
          </g>
          <g stroke={C.dim} strokeWidth="1.6" strokeDasharray="7 6">
            <line x1="110" y1="20" x2="30" y2="190" />
            <line x1="110" y1="20" x2="190" y2="190" />
            <line x1="30" y1="190" x2="190" y2="190" />
            <line x1="190" y1="190" x2="110" y2="245" />
            <line x1="30" y1="190" x2="110" y2="245" />
          </g>
          <circle cx="110" cy="120" r="13" fill={C.red} />
          <circle cx="110" cy="20" r="9" fill={C.blue} />
          <circle cx="30" cy="190" r="9" fill={C.blue} />
          <circle cx="190" cy="190" r="9" fill={C.blue} />
          <circle cx="110" cy="245" r="9" fill={C.blue} />
          <g opacity={s4}>
            <line x1="110" y1="70" x2="24" y2="74" stroke={C.amber} strokeWidth="1.5" />
            <text x="18" y="72" fill={C.amber} fontSize="26" fontFamily={FONT} textAnchor="end">109.47°</text>
            <text x="110" y="300" fill={C.muted} fontSize="24" fontFamily={FONT} textAnchor="middle">4 个等价键，0.235 nm</text>
          </g>
        </g>
      </svg>

      {/* 右侧文字 */}
      <div style={{position: "absolute", left: 1330, top: 190, width: 540}}>
        <div style={{opacity: p(f, beats[0] + 6, 14), fontSize: 30, color: C.green, letterSpacing: 3}}>金刚石结构</div>
        <div style={{opacity: p(f, beats[0] + 6, 14), fontSize: 52, fontWeight: 800, color: C.text, marginTop: 12}}>
          Si · Ge 的骨架
        </div>
        <div style={{opacity: s5, marginTop: 30, fontSize: 30, color: C.green, lineHeight: 1.7}}>
          换成 Ga + As<br />→ 闪锌矿结构
        </div>
        <div style={{opacity: s6, marginTop: 22, fontSize: 26, color: C.muted}}>
          失去反演中心：出现极性面
        </div>
        <div style={{opacity: s8, marginTop: 30}}>
          <div style={{fontSize: 30, color: C.green}}>GaN</div>
          <div style={{fontSize: 40, fontWeight: 700, color: C.text}}>纤锌矿 · 六方</div>
        </div>
      </div>

      {/* 纤锌矿六方柱 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: s8}}>
        <g transform="translate(700,420)">
          <g stroke={C.green} strokeWidth="2.4" fill="rgba(46,230,168,0.06)">
            <path d="M120,40 L230,40 L280,75 L230,110 L120,110 L70,75 Z" />
            <path d="M120,200 L230,200 L280,235 L230,270 L120,270 L70,235 Z" />
            <path d="M70,75 L70,235" /><path d="M120,40 L120,200" />
            <path d="M230,40 L230,200" /><path d="M280,75 L280,235" />
            <path d="M230,110 L230,270" />
          </g>
          <text x="175" y="320" fill={C.muted} fontSize="24" fontFamily={FONT} textAnchor="middle">a = 0.3189 nm　c = 0.5185 nm</text>
        </g>
      </svg>
    </div>
  );
};

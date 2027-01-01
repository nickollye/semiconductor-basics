import React from "react";
import {PAL, F, MONO, Title, p, clamp01} from "./world";
import {BJT2D, CX, X, Y, L, C} from "./device2d";
import {Fx, Slot, Band, Panel, Formula} from "./fx";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};
const M = '"JetBrains Mono","Consolas",monospace';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 小图：器件缩到角落，主角让给曲线 */
const Mini: React.FC<{op?: number; right?: boolean}> = ({op = 1, right}) => (
  <g opacity={op}>
    <Slot slot={right ? "small-right" : "small-left"}>
      <BJT2D/>
    </Slot>
  </g>
);

/* 坐标轴 */
const Axes: React.FC<{
  x0: number; y0: number; x1: number; y1: number; xl: string; yl: string; op?: number;
}> = ({x0, y0, x1, y1, xl, yl, op = 1}) => (
  <g opacity={op}>
    <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={PAL.faint} strokeWidth={1.8}/>
    <line x1={x0} y1={y0} x2={x0} y2={y1} stroke={PAL.faint} strokeWidth={1.8}/>
    <text x={x1 + 12} y={y0 + 8} fill={PAL.dim} fontSize={19} fontFamily={M}>{xl}</text>
    <text x={x0 - 12} y={y1 + 8} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={M}>{yl}</text>
  </g>
);

/* ============================================================ 09 能带 */
export const S09: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 180, x1 = 1180;
  const draw = p(f, beats[1] + 2, 28);

  const ec = (x: number) => {
    if (x < 560) return 470 - ((x - x0) / 380) * 54;
    if (x < 880) return 416;
    return 416 + 200 * Math.min(1, (x - 880) / 82);
  };
  const ev = (x: number) => ec(x) + 132;

  const ecP: string[] = [], evP: string[] = [];
  for (let x = x0; x <= x1; x += 12) {
    ecP.push(`${x},${ec(x)}`);
    evP.push(`${x},${ev(x)}`);
  }

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="09 · 能带" main="一个台阶，一道悬崖"/>

      <g opacity={draw}>
        <rect x={x0} y={360} width={380} height={280} fill="rgba(79,195,247,0.05)"/>
        <rect x={560} y={360} width={320} height={280} fill="rgba(220,66,87,0.06)"/>
        <rect x={880} y={360} width={300} height={280} fill="rgba(29,106,140,0.07)"/>
        <text x={370} y={384} fill={C.emit} fontSize={17} textAnchor="middle" fontFamily={M}>发射区</text>
        <text x={720} y={384} fill={C.base} fontSize={17} textAnchor="middle" fontFamily={M}>基区</text>
        <text x={1030} y={384} fill={C.col} fontSize={17} textAnchor="middle" fontFamily={M}>集电区</text>

        <polyline points={ecP.join(" ")} fill="none" stroke={PAL.n} strokeWidth={4}/>
        <polyline points={evP.join(" ")} fill="none" stroke={C.base} strokeWidth={3.6} opacity={0.85}/>
        <text x={x0 - 14} y={468} fill={PAL.n} fontSize={18} textAnchor="end" fontFamily={M}>E_C</text>
        <text x={x0 - 14} y={600} fill={C.base} fontSize={18} textAnchor="end" fontFamily={M}>E_V</text>
      </g>

      <g opacity={p(f, beats[2] + 2, 16)}>
        <line x1={470} y1={ec(470)} x2={470} y2={ec(560)} stroke={PAL.depl} strokeWidth={2}/>
        <text x={482} y={ec(520) + 4} fill={PAL.depl} fontSize={18} fontFamily={M}>0.2 eV</text>
      </g>
      <g opacity={p(f, beats[3] + 2, 16)}>
        <line x1={910} y1={ec(880)} x2={910} y2={ec(960)} stroke={PAL.bad} strokeWidth={2}/>
        <text x={922} y={ec(930)} fill={PAL.bad} fontSize={18} fontFamily={M}>几 eV</text>
      </g>

      {draw > 0.9 && [0, 1, 2, 3, 4].map((i) => {
        const k = (f * 0.010 + i * 0.19) % 1;
        const x = x0 + 150 + k * 860;
        return <circle key={i} cx={x} cy={ec(x) - 16} r={6} fill={PAL.n} opacity={0.9}/>;
      })}

      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={x0 + 300} y={700} fill={PAL.ok} fontSize={19}>基区没有电场，靠扩散</text>
      </g>

      <Mini right op={p(f, beats[0] + 6, 20)}/>
    </Fx>
  );
};

/* ============================================================ 10 β */
export const S10: React.FC<SP> = ({f, beats, t, start, end}) => {
  const a = 0.99 + 0.005 * p(f, beats[2] + 2, 32);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="10 · 增益" main="α 差一点，β 翻一倍"/>

      <Formula x={300} y={250} w={900} h={110} lines={["β = α / (1 − α)"]} op={p(f, beats[0] + 6, 16)}/>

      <g opacity={p(f, beats[1] + 2, 18)}>
        <text x={520} y={470} fill={PAL.dim} fontSize={23} textAnchor="middle" fontFamily={M}>α = 0.99</text>
        <text x={520} y={556} fill={PAL.n} fontSize={54} textAnchor="middle" fontFamily={M} fontWeight="800">β = 99</text>
        <line x1={750} y1={400} x2={750} y2={620} stroke={PAL.faint} strokeWidth={1.5}/>
      </g>
      <g opacity={p(f, beats[2] + 2, 18)}>
        <text x={980} y={470} fill={PAL.dim} fontSize={23} textAnchor="middle" fontFamily={M}>α = {a.toFixed(3)}</text>
        <text x={980} y={556} fill={PAL.ok} fontSize={54} textAnchor="middle" fontFamily={M} fontWeight={800}>
          β = {Math.round(a / (1 - a))}
        </text>
      </g>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={640} y={720} fill={PAL.ink} fontSize={21} textAnchor="middle">
          α 越接近 1，β 越大 —— 所以基区要薄
        </text>
      </g>

      <Mini right op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 11 三种接法（真电路图） */
export const S11: React.FC<SP> = ({f, beats, t, start, end}) => {
  const o1 = p(f, beats[1] + 4, 16);
  const o2 = p(f, beats[2] + 4, 16);
  const o3 = p(f, beats[3] + 4, 16);

  /* 画一个 NPN 三极管符号，公共端用接地符号标出来 */
  const Amp = ({cx, cy, gnd, color, op}: {cx: number; cy: number; gnd: "E" | "B" | "C"; color: string; op: number}) => {
    const base = cx - 40;
    return (
      <g opacity={op}>
        {/* 竖条（基区） */}
        <line x1={base} y1={cy - 44} x2={base} y2={cy + 44} stroke={PAL.ink} strokeWidth={6}/>
        {/* 集电极（上）、发射极（下） */}
        <line x1={base} y1={cy - 14} x2={cx + 18} y2={cy - 52} stroke={PAL.ink} strokeWidth={3.4}/>
        <line x1={cx + 18} y1={cy - 52} x2={cx + 18} y2={cy - 92} stroke={PAL.ink} strokeWidth={3.4}/>
        <line x1={base} y1={cy + 14} x2={cx + 18} y2={cy + 52} stroke={PAL.ink} strokeWidth={3.4}/>
        <line x1={cx + 18} y1={cy + 52} x2={cx + 18} y2={cy + 92} stroke={PAL.ink} strokeWidth={3.4}/>
        {/* 发射极箭头（NPN：朝外） */}
        <path d={`M${cx + 18},${cy + 92} l-11,-7 l2,12 z`} fill={PAL.ink}
          transform={`translate(0,-6)`}/>
        {/* 基极引线 */}
        <line x1={base} y1={cy} x2={base - 60} y2={cy} stroke={PAL.ink} strokeWidth={3.4}/>

        {/* 三个极的字母 */}
        <text x={cx + 26} y={cy - 96} fill={PAL.dim} fontSize={17} fontFamily={M}>C</text>
        <text x={base - 66} y={cy + 6} fill={PAL.dim} fontSize={17} textAnchor="end" fontFamily={M}>B</text>
        <text x={cx + 26} y={cy + 106} fill={PAL.dim} fontSize={17} fontFamily={M}>E</text>

        {/* 公共端：接地符号 */}
        {gnd === "E" && (
          <g stroke={color} strokeWidth={2.6} fill="none">
            <line x1={cx + 18} y1={cy + 92} x2={cx + 18} y2={cy + 112}/>
            <line x1={cx - 6} y1={cy + 112} x2={cx + 42} y2={cy + 112}/>
            <line x1={cx + 3} y1={cy + 120} x2={cx + 33} y2={cy + 120}/>
          </g>
        )}
        {gnd === "B" && (
          <g stroke={color} strokeWidth={2.6} fill="none">
            <line x1={base - 60} y1={cy} x2={base - 84} y2={cy}/>
            <line x1={base - 84} y1={cy} x2={base - 84} y2={cy + 22}/>
            <line x1={base - 108} y1={cy + 22} x2={base - 60} y2={cy + 22}/>
            <line x1={base - 100} y1={cy + 30} x2={base - 68} y2={cy + 30}/>
          </g>
        )}
        {gnd === "C" && (
          <g stroke={color} strokeWidth={2.6} fill="none">
            <line x1={cx + 18} y1={cy - 92} x2={cx + 18} y2={cy - 112}/>
            <line x1={cx - 6} y1={cy - 112} x2={cx + 42} y2={cy - 112}/>
            <line x1={cx + 3} y1={cy - 120} x2={cx + 33} y2={cy - 120}/>
          </g>
        )}
      </g>
    );
  };

  const cards = [
    {cx: 330, name: "共射 CE", gnd: "E" as const, lines: ["输入：B（基极）", "输出：C（集电极）", "公共端：E"], c: PAL.ok, op: o1},
    {cx: 960, name: "共基 CB", gnd: "B" as const, lines: ["输入：E（发射极）", "输出：C（集电极）", "公共端：B"], c: PAL.n, op: o2},
    {cx: 1590, name: "共集 CC", gnd: "C" as const, lines: ["输入：B（基极）", "输出：E（发射极）", "公共端：C"], c: PAL.depl, op: o3},
  ];

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="11 · 组态" main="哪个极是公共端，就是哪种接法"/>

      {cards.map((c, i) => (
        <g key={i} opacity={c.op}>
          <text x={c.cx} y={286} fill={c.c} fontSize={26} textAnchor="middle" fontWeight="700">{c.name}</text>
          <Amp cx={c.cx + 20} cy={470} gnd={c.gnd} color={c.c} op={1}/>
          {c.lines.map((line, j) => (
            <text key={j} x={c.cx} y={640 + j * 32} fill={PAL.ink} fontSize={18}
              textAnchor="middle" opacity={0.85}>{line}</text>
          ))}
        </g>
      ))}

      <text x={960} y={810} fill={PAL.dim} fontSize={20} textAnchor="middle" opacity={o3}>
        同一个管子，只换哪个脚接地
      </text>
    </Fx>
  );
};

/* ============================================================ 12 输入特性 */
export const S12: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 240, x1 = 1080, yb = 750, yt = 300;
  /* 真指数：每 60 mV 涨十倍 */
  const vMin = 0.55, vMax = 0.80;
  const cur = (v: number) => Math.exp((v - 0.70) / 0.026);
  const iTop = cur(0.755);
  const pts: string[] = [];
  for (let v = vMin; v <= vMax; v += 0.002) {
    const r = cur(v) / iTop;
    if (r > 1.02) break;            // 超出量程就断开，不画水平段
    const x = x0 + ((v - vMin) / (vMax - vMin)) * (x1 - x0);
    pts.push(`${x},${yb - r * 400}`);
  }
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="12 · 输入" main="输入就是一个正偏的结"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_BE" yl="I_B" op={p(f, beats[1] + 2, 16)}/>
      <polyline points={pts.join(" ")} fill="none" stroke={PAL.depl} strokeWidth={4.4}
        opacity={p(f, beats[1] + 6, 26)}/>

      <g opacity={p(f, beats[2] + 2, 16)}>
        <line x1={x0 + ((0.70 - 0.55) / 0.25) * (x1 - x0)} y1={yb}
          x2={x0 + ((0.70 - 0.55) / 0.25) * (x1 - x0)} y2={yb - 36}
          stroke={PAL.ink} strokeWidth={1.5} strokeDasharray="5 5"/>
        <text x={x0 + ((0.70 - 0.55) / 0.25) * (x1 - x0) - 10} y={yb - 10}
          fill={PAL.ink} fontSize={18} textAnchor="end" fontFamily={M}>0.7 V</text>
      </g>

      <Panel x={1180} y={470} w={640} op={p(f, beats[2] + 4, 18)}
        title="和二极管一样"
        items={[
          {k: "形状", v: "零点七伏开启，之后指数上升"},
          {k: "后果", v: "输入阻抗低，必须持续吃电流"},
        ]}/>

      <Mini right op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 13 输出特性 */
export const S13: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 240, x1 = 1080, yb = 760, yt = 290;
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="13 · 输出" main="一族曲线，三个区"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_CE" yl="I_C" op={p(f, beats[1] + 2, 16)}/>

      {[0.3, 0.5, 0.7, 0.9].map((lv, i) => {
        const h = 110 + lv * 380;
        return <path key={i}
          d={`M${x0},${yb} Q${x0 + 50},${yb - h * 0.86} ${x0 + 130},${yb - h} L${x1 - 30},${yb - h - 18}`}
          fill="none" stroke={PAL.n} strokeWidth={3.2} opacity={p(f, beats[2] + 2 + i * 5, 16) * 0.9}/>;
      })}

      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={x0 + 20} y={yt + 34} fill={PAL.depl} fontSize={18}>饱和区</text>
        <text x={x0 + 400} y={yt + 34} fill={PAL.ok} fontSize={18}>放大区</text>
        <text x={x0 + 20} y={yb - 14} fill={PAL.dim} fontSize={17}>截止区</text>
      </g>

      <Panel x={1180} y={380} w={640} op={p(f, beats[3] + 4, 18)}
        items={[
          {k: "每条线", v: "对应一个基极电流 I_B"},
          {k: "放大区", v: "电流几乎不随 V_CE 变"},
        ]}/>

      <Mini right op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 14 开关 */
export const S14: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 240, x1 = 1080, yb = 750, yt = 300;
  /* 负载线：左上（V_CE 小、I_C 大）→ 右下（V_CE 大、I_C≈0） */
  const ld = {x1: x0 + 60, y1: yb - 400, x2: x1 - 40, y2: yb - 20};

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="14 · 开关" main="推到两个极端"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_CE" yl="I_C" op={p(f, beats[0], 14)}/>

      {/* 输出特性曲线族（和上一幕一致，负载线才有交点可谈） */}
      {[0.3, 0.5, 0.7, 0.9].map((lv, i) => {
        const h = 110 + lv * 380;
        return <path key={i}
          d={`M${x0},${yb} Q${x0 + 50},${yb - h * 0.86} ${x0 + 130},${yb - h} L${x1 - 30},${yb - h - 18}`}
          fill="none" stroke={PAL.n} strokeWidth={2.6} opacity={0.35}/>;
      })}

      {/* 负载线 */}
      <line x1={ld.x1} y1={ld.y1} x2={ld.x2} y2={ld.y2}
        stroke={PAL.depl} strokeWidth={2.6} strokeDasharray="9 7" opacity={p(f, beats[1] + 2, 16)}/>
      <text x={ld.x2 - 8} y={ld.y1 - 14} fill={PAL.depl} fontSize={17} textAnchor="end" fontFamily={M} opacity={p(f, beats[1] + 2, 16)}>负载线</text>

      <g opacity={p(f, beats[2] + 2, 16)}>
        {/* 导通：左上端点（低 V_CE、大 I_C）*/}
        <circle cx={ld.x1} cy={ld.y1} r={10} fill={PAL.ok}/>
        <text x={ld.x1 + 18} y={ld.y1 - 4} fill={PAL.ok} fontSize={18}>导通 · V_CE≈0.2 V</text>
        {/* 关断：右下端点（高 V_CE、I_C≈0）*/}
        <circle cx={ld.x2} cy={ld.y2} r={10} fill={PAL.dim}/>
        <text x={ld.x2 - 16} y={ld.y2 + 32} fill={PAL.dim} fontSize={18} textAnchor="end">关断</text>
      </g>

      <Panel x={1180} y={380} w={640} op={p(f, beats[4] + 2, 18)}
        items={[
          {k: "中间不能停", v: "停在放大区，管子白白发热"},
          {k: "静态耗电", v: "一导通，基极就得一直灌电流"},
        ]}/>

      <Mini right op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 15 厄利 */
export const S15: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 240, x1 = 1080, yb = 750, yt = 300;
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="15 · 厄利" main="曲线为什么不水平"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_CE" yl="I_C" op={p(f, beats[0], 14)}/>

      {[0.3, 0.5, 0.7, 0.9].map((lv, i) => {
        const y0c = yb - (110 + lv * 400);
        return <path key={i}
          d={`M${x0},${yb} Q${x0 + 50},${yb - (yb - y0c) * 0.86} ${x0 + 120},${y0c} L${x1 - 20},${y0c - 34}`}
          fill="none" stroke={PAL.n} strokeWidth={3.2} opacity={p(f, beats[1] + 2 + i * 5, 16) * 0.85}/>;
      })}

      <g opacity={p(f, beats[2] + 2, 16)}>
        <line x1={x0 + 120} y1={yb - (110 + 0.9 * 400)} x2={x0 - 160} y2={yb - (110 + 0.9 * 400) + 34}
          stroke={PAL.depl} strokeWidth={2.2} strokeDasharray="8 6"/>
        <text x={x0 - 168} y={yb - (110 + 0.9 * 400) + 68} fill={PAL.depl} fontSize={18}
          textAnchor="middle" fontFamily={M}>−V_A</text>
      </g>

      <Panel x={1180} y={380} w={640} op={p(f, beats[3] + 2, 18)}
        items={[
          {k: "反压变大", v: "耗尽区变宽，基区被挤薄一点"},
          {k: "结果", v: "电流跟着变大，曲线微微上翘"},
          {k: "r_o = V_A / I_C", v: "厄利电压衡量输出电阻", c: PAL.ok},
        ]}/>

      <Mini right op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 16 雪崩 */
export const S16: React.FC<SP> = ({f, beats, t, start, end}) => {
  const s2 = p(f, beats[2] + 2, 16);
  const t0 = Math.max(0, (f - beats[1]) / 30);

  /* 四代：数量 2 → 4 → 8 → 12（越撞越多），每代延迟出现并向下扩散 */
  const genOf = (i: number) => (i < 2 ? 0 : i < 6 ? 1 : i < 14 ? 2 : 3);
  const CYC = 2.2;   // 一轮 2.2 秒，循环重生

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="16 · 雪崩" main="一个撞出两个，两个撞出四个"/>

      <BJT2D field={1} hot="col" op={{sub: 0.55, base: 0.75, emit: 0.6}}/>

      {Array.from({length: 26}).map((_, i) => {
        const gen = genOf(i);
        const delay = t0 - gen * 0.45;
        if (delay < 0) return null;
        const age = delay % CYC;                    // 循环，不会一路漂出界
        const spread = 26 + gen * 56;
        const x = CX + ((i * 0.618) % 2 - 1) * spread;
        const y = Y.colTop + 14 + age * 62 + gen * 12;
        if (y > Y.subTop - 4) return null;
        const fade = age > CYC * 0.8 ? (CYC - age) / (CYC * 0.2) : 1;
        return (
          <g key={i} opacity={fade}>
            <circle cx={x} cy={y} r={Math.max(3.5, 7.5 - gen * 1.1)} fill={C.e} opacity={0.92 - gen * 0.07}/>
            <circle cx={x} cy={y} r={13} fill={C.e} opacity={0.09}/>
          </g>
        );
      })}

      <g opacity={s2}>
        <text x={1420} y={270} fill={PAL.bad} fontSize={21} textAnchor="end" fontFamily={M}>1 → 2 → 4 → 8</text>
      </g>
      <g opacity={p(f, beats[1] + 6, 18)}>
        <text x={CX} y={200} fill={PAL.ink} fontSize={21} textAnchor="middle">
          强电场把载流子加速，撞出新的电子空穴对
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 17 穿通 */
export const S17: React.FC<SP> = ({f, beats, t, start, end}) => {
  const grow = clamp01((f - start * 30) / 150);
  const H = 130, midY = 520, g = grow * (H / 2);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="17 · 穿通" main="两个耗尽区连成一片"/>

      <rect x={380} y={midY - H - 100} width={1160} height={100} fill="rgba(79,195,247,0.14)" stroke={C.emit} strokeWidth={1.6}/>
      <text x={404} y={midY - H - 60} fill={C.emit} fontSize={18} fontFamily={M}>n⁺ 发射区</text>

      <rect x={380} y={midY - H / 2} width={1160} height={H} fill="rgba(220,66,87,0.14)" stroke={C.base} strokeWidth={1.6}/>
      <text x={404} y={midY + 6} fill={C.base} fontSize={18} fontFamily={M}>p 基区</text>

      <rect x={380} y={midY + H / 2} width={1160} height={100} fill="rgba(29,106,140,0.18)" stroke={C.col} strokeWidth={1.6}/>
      <text x={404} y={midY + H / 2 + 42} fill={C.col} fontSize={18} fontFamily={M}>n 集电区</text>

      {/* 集电结耗尽区：从下往上长（这是被反压撑宽的那一个） */}
      <rect x={382} y={midY + H / 2 - g} width={1156} height={g} fill={C.metal} opacity={0.42}/>
      {/* 发射结耗尽区：正偏，很窄，基本不动 */}
      <rect x={382} y={midY - H / 2} width={1156} height={14} fill={C.metal} opacity={0.3}/>

      {grow > 0.96 && (
        <text x={960} y={midY - H / 2 - 24} fill={PAL.bad} fontSize={21} textAnchor="middle">
          基区被完全耗尽 —— 管子失控
        </text>
      )}
      <text x={384} y={midY + H / 2 + 156} fill={PAL.depl} fontSize={17} fontFamily={M}>
        黄色 = 耗尽区，随反压变宽
      </text>
    </Fx>
  );
};

/* ============================================================ 18 对比 */
export const S18: React.FC<SP> = ({f, beats, t, start, end}) => {
  const rows: [string, string, string][] = [
    ["载流子", "两种（双极）", "一种（单极）"],
    ["输入端", "正偏 PN 结", "绝缘栅电容"],
    ["驱动的量", "电流", "电压"],
    ["输入阻抗", "低", "极高"],
    ["静态功耗", "导通就耗电", "只在翻转时耗电"],
  ];
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="18 · 对比" main="两条完全不同的路"/>

      <g opacity={p(f, beats[1] + 2, 16)}>
        <text x={760} y={300} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={M}>对比项</text>
        <text x={940} y={300} fill={C.base} fontSize={25} textAnchor="middle" fontWeight="700">BJT</text>
        <text x={1320} y={300} fill={C.col} fontSize={25} textAnchor="middle" fontWeight="700">MOS</text>
        <line x1={400} y1={324} x2={1520} y2={324} stroke={PAL.depl} strokeWidth={1.6} opacity={0.45}/>
      </g>

      {rows.map(([k, a, b], i) => {
        const y = 396 + i * 82;
        return (
          <g key={i} opacity={p(f, beats[Math.min(4, 1 + Math.floor(i / 2))] + 2, 16)}>
            {i % 2 === 1 && <rect x={400} y={y - 30} width={1120} height={64} rx={6} fill="rgba(255,255,255,0.03)"/>}
            <text x={760} y={y + 8} fill={PAL.dim} fontSize={20} textAnchor="end">{k}</text>
            <text x={940} y={y + 8} fill={C.base} fontSize={21} textAnchor="middle">{a}</text>
            <text x={1320} y={y + 8} fill={C.col} fontSize={21} textAnchor="middle">{b}</text>
          </g>
        );
      })}

      <text x={960} y={840} fill={PAL.ok} fontSize={20} textAnchor="middle" opacity={p(f, beats[5] + 2, 16)}>
        模拟前端还在用 BJT，数字电路全给了 MOS
      </text>
    </Fx>
  );
};

/* ============================================================ 19 收束 */
export const S19: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="19 · 收束" main="薄，就是全部的秘密"/>

      <BJT2D field={0.4}/>

      <Band t={f / 30} cols={10} rows={12} width={L.wEmit - 40}
        path={(k) => ({x: CX, y: lerp(Y.emitTop + 16, Y.subTop - 40, k)})}
        dur={3.2}/>

      <g opacity={p(f, beats[1] + 2, 16)}>
        <text x={CX} y={Y.baseTop - 64} fill={C.base} fontSize={21} textAnchor="middle" fontFamily={M}>薄 → 损失小 → 增益大</text>
      </g>
      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={CX} y={196} fill={PAL.ink} fontSize={22} textAnchor="middle">
          四层硅，两个结，三个电极
        </text>
      </g>
    </Fx>
  );
};

import React from "react";
import {PAL, F, MONO, Title, p, clamp01} from "./world";
import {MOS2D, Lead, CX, X, Y, L, CH, C} from "./device2d";
import {Fx, Slot, Band, Panel, Formula} from "./fx";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};
const M = '"JetBrains Mono","Consolas",monospace';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 沟道里电子的路径：从源极出发，沿硅表面走到漏极 */
const pathCh = (k: number) => ({x: lerp(CH.x0 + 24, CH.x1 - 24, k), y: Y.subTop + 13});
/* 竖直下落（用于栅极电场下的示意） */
const pathV = (k: number) => ({x: CX, y: lerp(Y.oxTop + 26, Y.subTop + 40, k)});


/* 所有说理幕共用的小器件图：缩到右上角，让主角让给曲线/文字 */
const Mini: React.FC<{op?: number; inv?: number; pinch?: number}> = ({op = 1, inv = 1, pinch = 0}) => (
  <g opacity={op}>
    <Slot slot="small-right">
      <MOS2D inv={inv} pinch={pinch}/>
    </Slot>
  </g>
);

/* 侧边标注：引线走画面两侧，不压图 */
const Side: React.FC<{
  y: number; side: "l" | "r"; text: string; color: string; op?: number; from?: number;
}> = ({y, side, text, color, op = 1, from}) => {
  const x0 = from ?? (side === "l" ? X.subL : X.subR);
  const x1 = side === "l" ? 110 : 1810;
  return (
    <g opacity={op}>
      <line x1={x0} y1={y} x2={x1 + (side === "l" ? 12 : -12)} y2={y}
        stroke={color} strokeWidth={1.3} strokeDasharray="5 4" opacity={0.72}/>
      <circle cx={x0} cy={y} r={3} fill={color}/>
      <text x={x1} y={y + 7} fill={color} fontSize={20} fontFamily={M}
        textAnchor={side === "l" ? "start" : "end"}
        stroke="#060910" strokeWidth={5} paintOrder="stroke">{text}</text>
    </g>
  );
};

/* ============================================================ 01 换一种管子 */
export const S01: React.FC<SP> = ({f, beats, t, start, end}) => {
  const q1 = p(f, beats[0] + 4, 14);
  const q2 = p(f, beats[1] + 2, 14);
  const q3 = p(f, beats[2] + 2, 14);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={q1} kicker="01 · MOS" main="换一种管子" sub="四个脚，一条变出来的通道"/>
      <MOS2D inv={0.5 * p(f, beats[4] + 4, 24)} op={{gate: q1, sd: q1, sub: q2}}/>

      <g opacity={q1}>
        <text x={CX} y={Y.gateTop - 16} fill={C.gate} fontSize={20} textAnchor="middle" fontFamily={M}>G 栅极</text>
        <text x={X.srcR + L.wSD / 2} y={Y.sdBot + 50} fill="#7ec8f0" fontSize={20} textAnchor="middle"
          fontFamily={M} stroke="#060910" strokeWidth={5} paintOrder="stroke">S 源极</text>
        <text x={X.drnL + L.wSD / 2} y={Y.sdBot + 50} fill="#7ec8f0" fontSize={20} textAnchor="middle"
          fontFamily={M} stroke="#060910" strokeWidth={5} paintOrder="stroke">D 漏极</text>
      </g>

      <g opacity={q2}>
        <Side side="l" y={Y.sdBot + 120} text="p 型衬底（B 体）" color={PAL.dim}/>
      </g>
      <g opacity={q3}>
        <Side side="r" y={Y.oxTop + 10} text="二氧化硅（绝缘）" color={C.ox} from={X.gateR + 30}/>
      </g>
    </Fx>
  );
};

/* ============================================================ 02 结构 */
export const S02: React.FC<SP> = ({f, beats, t, start, end}) => {
  const a = [0, 1, 2, 3, 4, 5].map((i) => p(f, beats[i] + 2, 14));

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="02 · 结构" main="四个脚，一条道"/>

      <MOS2D op={{sub: a[0], sd: a[1], ox: a[4], gate: a[5]}}/>

      <g opacity={a[2]}>
        <Lead x={X.srcR - L.wSD / 2} y={Y.sdBot} to="down" len={90} color={C.nplus} label="S"/>
        <Lead x={X.drnL + L.wSD / 2} y={Y.sdBot} to="down" len={90} color={C.nplus} label="D"/>
      </g>
      <g opacity={a[3]}>
        <text x={CX} y={Y.subTop + 96} fill={PAL.ink} fontSize={20} textAnchor="middle" fontFamily={M}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">
          这一段 p 型，是以后要走电的地方
        </text>
      </g>
      <g opacity={a[5]}>
        <Lead x={CX} y={Y.gateTop} to="up" len={80} color={C.gate} label="G"/>
      </g>
    </Fx>
  );
};

/* ============================================================ 03 绝缘层 */
export const S03: React.FC<SP> = ({f, beats, t, start, end}) => {
  const show = p(f, beats[0] + 2, 16);
  const noCur = p(f, beats[1] + 2, 18);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="03 · 关键" main="隔着一层不导电的东西"/>

      <MOS2D hot="ox" op={{sub: 0.7, sd: 0.7, gate: 1}}/>
      <Lead x={CX} y={Y.gateTop} to="up" len={80} color={C.gate} label="G"/>

      <g opacity={show}>
        <Side side="r" y={Y.oxTop + 11} text="SiO₂ 绝缘层" color={C.ox} from={X.gateR + 30}/>
      </g>

      {/* 栅极电流：画一个叉，表示"没有" */}
      <g opacity={noCur}>
        <circle cx={CX} cy={Y.gateTop - 40} r={26} fill="none" stroke={PAL.bad} strokeWidth={4.8}/>
        <line x1={CX - 18} y1={Y.gateTop - 58} x2={CX + 18} y2={Y.gateTop - 22} stroke={PAL.bad} strokeWidth={4.8} strokeLinecap="round"/>
        <text x={CX + 44} y={Y.gateTop - 34} fill={PAL.bad} fontSize={21} fontFamily={M}>I_G ≈ 0</text>
      </g>

      <g opacity={p(f, beats[2] + 2, 16)}>
        <text x={CX} y={180} fill={PAL.ink} fontSize={22} textAnchor="middle">
          BJT 的输入端是正偏 PN 结，必须一直灌电流
        </text>
      </g>
      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={CX} y={224} fill={PAL.ok} fontSize={24} textAnchor="middle" fontWeight="700">
          一个吃电流，一个不吃
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 04 反型 */
export const S04: React.FC<SP> = ({f, beats, t, start, end}) => {
  const bias = p(f, beats[0] + 2, 20);
  const drive = p(f, beats[1] + 2, 26);
  const inv = p(f, beats[3] + 2, 30);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="04 · 微观" main="把 p 型表面变成 n 型"/>

      <MOS2D inv={inv} depl={0.4 + 0.6 * drive} hot="sub" op={{sd: 0.8, gate: 1}}/>
      <Lead x={CX} y={Y.gateTop} to="up" len={80} color={C.gate}/>

      {/* 栅压符号 */}
      <g opacity={bias}>
        <circle cx={CX} cy={Y.gateTop - 110} r={16} fill="#ff7a8a"/>
        <text x={CX} y={Y.gateTop - 104} fill="#0a0d14" fontSize={22} textAnchor="middle"
          fontWeight="800" fontFamily={M}>+</text>
        <line x1={CX - 60} y1={Y.gateTop - 110} x2={CX - 18} y2={Y.gateTop - 110}
          stroke={PAL.bad} strokeWidth={2} strokeDasharray="6 5"/>
        <line x1={CX + 18} y1={Y.gateTop - 110} x2={CX + 60} y2={Y.gateTop - 110}
          stroke={PAL.bad} strokeWidth={2} strokeDasharray="6 5"/>
      </g>

      {/* 空穴被往下赶 */}
      <g opacity={drive}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = CH.x0 + 40 + (i % 4) * 70;
          const y = Y.subTop + 22 + Math.floor(i / 4) * 30 + drive * 22;
          return <circle key={i} cx={x} cy={y} r={5} fill={C.h} opacity={0.75}/>;
        })}
        <text x={CX} y={Y.subTop + 120} fill={C.h} fontSize={20} textAnchor="middle" fontFamily={M}>
          空穴被推离表面
        </text>
      </g>

      {/* 电子聚到表面 */}
      <g opacity={inv}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <circle key={i} cx={CH.x0 + 20 + i * 28} cy={Y.subTop + 11} r={4.5}
            fill={C.e} opacity={0.95}/>
        ))}
      </g>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <Side side="r" y={Y.subTop - 6} text="反型层：电压感生出来的 n 型" color={C.chan} from={CH.x1 + 20}/>
      </g>
    </Fx>
  );
};

/* ============================================================ 05 阈值 */
export const S05: React.FC<SP> = ({f, beats, t, start, end}) => {
  const ramp = clamp01((f - beats[0]) / 90);
  const inv = Math.max(0, ramp - 0.55) / 0.45;

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="05 · 阈值" main="电压不够，什么都不发生"/>

      <MOS2D inv={inv} depl={0.3 + 0.5 * ramp} hot="chan"/>

      <g opacity={p(f, beats[3] + 2, 16)}>
        <Side side="l" y={Y.subTop - 6} text="V_GS = V_T 时，反型层才连通" color={PAL.ok} from={CH.x0 - 10}/>
      </g>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={CX} y={190} fill={PAL.ink} fontSize={22} textAnchor="middle">
          低于阈值关着，高于阈值开了
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 06 沟道通了 */
export const S06: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="06 · 导通" main="沟道通了"/>

      <MOS2D inv={1} hot="chan"/>

      <Band t={(f - beats[1]) / 30} cols={12} rows={12} width={CH.x1 - CH.x0 - 90}
        path={pathCh} dur={2.6}/>

      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={CX} y={170} fill={PAL.ok} fontSize={23} textAnchor="middle">
          沟道里只有一种载流子在跑 —— 电子
        </text>
      </g>
      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={CX} y={Y.sdBot + 120} fill={PAL.dim} fontSize={20} textAnchor="middle">
          双极晶体管是两种载流子，MOS 只有一种：单极
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 07 夹断 */
export const S07: React.FC<SP> = ({f, beats, t, start, end}) => {
  const pinch = p(f, beats[3] + 2, 40);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="07 · 夹断" main="漏端那头，沟道变薄了"/>

      <MOS2D inv={1} pinch={pinch}/>

      {/* 沟道电位：从左到右升高 */}
      <g opacity={p(f, beats[1] + 2, 16)}>
        <line x1={CH.x0} y1={Y.subTop + 62} x2={CH.x1} y2={Y.subTop + 62}
          stroke={PAL.depl} strokeWidth={2.5}/>
        <path d={`M${CH.x1},${Y.subTop + 62} l-14,-5 l0,10 z`} fill={PAL.depl}/>
        <text x={(CH.x0 + CH.x1) / 2} y={Y.subTop + 92} fill={PAL.depl} fontSize={20}
          textAnchor="middle" fontFamily={M}>电位从源到漏逐渐升高</text>
      </g>

      {/* 夹断点 */}
      <g opacity={p(f, beats[4] + 2, 16)}>
        <circle cx={CH.x1 - 30} cy={Y.subTop + 30} r={11} fill="none" stroke={PAL.bad} strokeWidth={3}/>
        <text x={CH.x1 - 30} y={Y.subTop + 72} fill={PAL.bad} fontSize={21} textAnchor="middle"
          fontFamily={M} stroke="#060910" strokeWidth={5} paintOrder="stroke">夹断点</text>
      </g>

      <g opacity={p(f, beats[5] + 2, 16)}>
        <text x={CX} y={180} fill={PAL.ink} fontSize={22} textAnchor="middle">
          夹断之后，电流不再随电压增大
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 08 三个区 */
export const S08: React.FC<SP> = ({f, beats, t, start, end}) => {
  /* 三张卡片同时出现，不再逐个弹 */
  const b0 = beats[1] ?? beats[0];
  const s = [0, 1, 2, 3].map((i) => p(f, b0 + 6 + i * 7, 14));

  const Card = ({x, name, desc, color, op}: any) => (
    <g opacity={op}>
      <rect x={x} y={300} width={440} height={320} rx={12}
        fill="rgba(255,255,255,0.028)" stroke={color} strokeWidth={1.6}/>
      <text x={x + 220} y={378} fill={color} fontSize={29} textAnchor="middle" fontWeight="700">{name}</text>
      <text x={x + 220} y={452} fill={PAL.ink} fontSize={21} textAnchor="middle" opacity={0.85}>{desc}</text>
    </g>
  );

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="08 · 三区" main="截止、线性、饱和"/>
      <Card x={120} name="截止区" desc="栅压 < 阈值，没有沟道" color={PAL.dim} op={s[1]}/>
      <Card x={720} name="线性区" desc="沟道完整，像个可变电阻" color={PAL.n} op={s[2]}/>
      <Card x={1320} name="饱和区" desc="沟道夹断，像个电流源" color={PAL.ok} op={s[3]}/>

      <text x={960} y={700} fill={PAL.dim} fontSize={20} textAnchor="middle" opacity={s[3]}>
        名字和 BJT 一样，机制完全不同：那边看 PN 结偏压，这边看沟道宽窄
      </text>
      <Mini op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 09 转移特性 */
export const S09: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 260, x1 = 1080, yb = 740, yt = 300;
  /* 平方律：Id ∝ (Vgs - Vt)^2 */
  const pts: string[] = [];
  for (let v = 0; v <= 1; v += 0.01) {
    const ex = Math.max(0, v - 0.3) / 0.7;
    pts.push(`${x0 + v * (x1 - x0)},${yb - Math.min(1, ex * ex) * 400}`);
  }

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="09 · 转移" main="平方，不是指数"/>

      <g opacity={p(f, beats[1] + 2, 16)}>
        <line x1={x0} y1={yb} x2={x1} y2={yb} stroke="#5d6f8c" strokeWidth={2.6}/>
        <line x1={x0} y1={yb} x2={x0} y2={yt} stroke="#5d6f8c" strokeWidth={2.6}/>
        <text x={x1 + 12} y={yb + 8} fill={PAL.dim} fontSize={21} fontFamily={M}>V_GS</text>
        <text x={x0 - 12} y={yt + 8} fill={PAL.dim} fontSize={21} textAnchor="end" fontFamily={M}>I_D</text>
      </g>

      <polyline points={pts.join(" ")} fill="none" stroke={PAL.ok} strokeWidth={5}
        opacity={p(f, beats[2] + 2, 28)}/>

      <g opacity={p(f, beats[3] + 2, 16)}>
        <line x1={x0 + 0.3 * (x1 - x0)} y1={yb} x2={x0 + 0.3 * (x1 - x0)} y2={yb - 36}
          stroke={PAL.ink} strokeWidth={1.5} strokeDasharray="5 5"/>
        <text x={x0 + 0.3 * (x1 - x0) + 12} y={yb - 10} fill={PAL.ink} fontSize={20} fontFamily={M}>V_T</text>
      </g>

      <Formula x={1200} y={430} w={600} h={130} lines={["I_D ∝ (V_GS − V_T)²"]}
        op={p(f, beats[4] + 2, 16)}/>

      <g opacity={p(f, beats[4] + 4, 16)}>
        <text x={1500} y={640} fill={PAL.dim} fontSize={20} textAnchor="middle">
          BJT 是指数：每 60 mV 涨十倍
        </text>
      </g>

      <Mini op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 10 跨导 */
export const S10: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="10 · 跨导" main="电压变一点，电流变多少"/>

      <Formula x={520} y={260} w={680} h={130} lines={["g_m = ∂I_D / ∂V_GS"]}
        op={p(f, beats[1] + 2, 16)}/>

      {/* 图示：栅压升高 → 沟道变厚 → 电流变大（三连小图） */}
      <g opacity={p(f, beats[1] + 8, 18)}>
        {[0.35, 0.65, 1.0].map((lv, i) => {
          const bx = 300 + i * 400, by = 470;
          return (
            <g key={i}>
              <text x={bx + 150} y={by - 34} fill={PAL.dim} fontSize={18} textAnchor="middle" fontFamily={M}>
                V_GS {i === 0 ? "低" : i === 1 ? "中" : "高"}
              </text>
              <rect x={bx + 60} y={by} width={180} height={120} fill={C.sub} opacity={0.55}/>
              <rect x={bx + 66} y={by} width={34} height={40} fill={C.nplus} opacity={0.8}/>
              <rect x={bx + 200} y={by} width={34} height={40} fill={C.nplus} opacity={0.8}/>
              <rect x={bx + 100} y={by} width={100} height={Math.max(3, 22 * lv)} fill={C.chan} opacity={0.9}/>
              <rect x={bx + 90} y={by - 26} width={120} height={18} fill={C.gate} opacity={0.85}/>
              <text x={bx + 150} y={by + 150} fill={PAL.ok} fontSize={17} textAnchor="middle" fontFamily={M}>
                I_D {i === 0 ? "小" : i === 1 ? "中" : "大"}
              </text>
            </g>
          );
        })}
      </g>

      <g opacity={p(f, beats[2] + 2, 16)}>
        <text x={860} y={412} fill={PAL.dim} fontSize={20} textAnchor="middle">单位：西门子（A/V）</text>
      </g>

      <Mini op={p(f, beats[0] + 8, 20)}/>

      <g opacity={p(f, beats[3] + 2, 18)}>
        <rect x={300} y={700} width={1100} height={150} rx={12}
          fill="rgba(255,255,255,0.04)" stroke="rgba(120,170,230,0.2)" strokeWidth={1}/>
        <text x={850} y={752} fill={C.nplus} fontSize={23} textAnchor="middle" fontFamily={M}>
          BJT 对应的是 β = I_C / I_B
        </text>
        <text x={850} y={800} fill={PAL.dim} fontSize={21} textAnchor="middle">
          一个是电压变电流，一个是电流变电流 —— 量纲都不同，不能直接比
        </text>
      </g>
    </Fx>
  );
};

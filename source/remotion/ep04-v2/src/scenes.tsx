import React from "react";
import {PAL, F, MONO, Title, p, clamp01, ease} from "./world";
import {BJT2D, CX, X, Y, L, C} from "./device2d";
import {Fx, Slot, Stream, Band, Panel, Formula} from "./fx";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};
const M = '"JetBrains Mono","Consolas",monospace';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 电子沿中轴：从发射区顶部 → 集电区上部 */
const pathV = (k: number) => ({x: CX, y: lerp(Y.emitTop + 18, Y.subTop - 40, k)});
/* 只在发射区到基区之间 */
const pathEB = (k: number) => ({x: CX, y: lerp(Y.emitTop + 12, Y.baseTop + 22, k)});

/* 标注：从器件边缘水平引出到画面两侧，绝不压图、绝不重叠 */
const Side: React.FC<{
  y: number; side: "l" | "r"; text: string; color: string; op?: number;
  from?: number;   // 引线起点 x，默认贴器件边缘
}> = ({y, side, text, color, op = 1, from}) => {
  const x0 = from ?? (side === "l" ? X.subL : X.subR);
  const x1 = side === "l" ? 120 : 1800;
  return (
    <g opacity={op}>
      <line x1={x0} y1={y} x2={x1 + (side === "l" ? 16 : -16)} y2={y}
        stroke={color} strokeWidth={1.3} strokeDasharray="5 4" opacity={0.75}/>
      <circle cx={x0} cy={y} r={3} fill={color}/>
      <text x={x1} y={y + 7} fill={color} fontSize={20} fontFamily={M}
        textAnchor={side === "l" ? "start" : "end"}
        stroke="#060910" strokeWidth={5} paintOrder="stroke">{text}</text>
    </g>
  );
};

/* ============================================================ 01 通电之后 */
export const S01: React.FC<SP> = ({f, beats, t, start, end}) => {
  /* 图第一帧就完整 —— 不再一层层地挤出来 */
  const L1 = p(f, beats[0] + 4, 14);   // 三个电极
  const L2 = p(f, beats[1] + 2, 14);   // 衬底 + 集电区
  const L3 = p(f, beats[2] + 2, 14);   // 基区
  const L4 = p(f, beats[3] + 2, 14);   // 发射区

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="01 · BJT" main="通电之后" sub="四层硅，三个电极，一条电子通道"/>

      <BJT2D/>

      <g opacity={L1}>
        <text x={CX} y={Y.emitTop - 58} fill={C.metal} fontSize={21} textAnchor="middle" fontFamily={M}>E 发射极</text>
        <line x1={CX} y1={Y.emitTop - 48} x2={CX} y2={Y.emitTop - 36} stroke={C.metal} strokeWidth={1.4} strokeDasharray="4 3"/>

        <text x={X.baseL + 40} y={Y.baseTop - 56} fill={C.metal} fontSize={19} fontFamily={M}>B</text>
        <text x={X.baseR - 40} y={Y.baseTop - 56} fill={C.metal} fontSize={19} textAnchor="end" fontFamily={M}>B</text>

        <text x={CX} y={L.yBot + 70} fill={C.metal} fontSize={20} textAnchor="middle" fontFamily={M}>C 集电极（背面）</text>
        <line x1={CX} y1={L.yBot + 36} x2={CX} y2={L.yBot + 54} stroke={C.metal} strokeWidth={1.4} strokeDasharray="4 3"/>
      </g>

      <Side side="l" y={Y.subTop + 34} text="n⁺ 衬底" color={PAL.dim} op={L2}/>
      <Side side="r" y={Y.colTop + 84} text="n 集电区" color={C.col} op={L2}/>
      <Side side="l" y={Y.baseTop + 13} text="p 基区（极薄）" color={C.base} op={L3} from={X.baseL}/>
      <Side side="r" y={Y.emitTop + 60} text="n⁺ 发射区" color={C.emit} op={L4} from={X.emitR}/>

      {f > beats[4] + 8 && (
        <Band t={(f - beats[4] - 8) / 30} cols={11} rows={14} width={L.wEmit - 20}
          path={pathV} dur={3.4}/>
      )}
    </Fx>
  );
};

/* ============================================================ 02 四层怎么叠 */
export const S02: React.FC<SP> = ({f, beats, t, start, end}) => {
  const a1 = p(f, beats[1] + 2, 16);
  const a2 = p(f, beats[2] + 2, 16);
  const a3 = p(f, beats[3] + 2, 16);
  const a4 = p(f, beats[4] + 2, 16);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="02 · 结构" main="四层，从下往上叠"/>

      <BJT2D op={{sub: a1, col: a2, base: a3, emit: a4, metal: a4}}/>

      {/* 引线一律走两侧，不交叉、不压图 */}
      <Side side="l" y={Y.subTop + 34} text="n⁺ 衬底：只负责引出电流" color={PAL.dim} op={a1}/>
      <Side side="r" y={Y.colTop + 84} text="n 集电区：轻掺杂外延" color={C.col} op={a2}/>
      <Side side="l" y={Y.baseTop + 13} text="p 基区：极薄" color={C.base} op={a3} from={X.baseL}/>
      <Side side="r" y={Y.emitTop + 60} text="n⁺ 发射区：嵌在基区里" color={C.emit} op={a4} from={X.emitR}/>
    </Fx>
  );
};

/* ============================================================ 03 单独放大基区 */
export const S03: React.FC<SP> = ({f, beats, t, start, end}) => {
  const dim = p(f, beats[0] + 6, 22);
  const show = p(f, beats[0] + 14, 22);

  /* 右侧固定放大框：直接画出来，不做"飞过去" */
  const bx = 1110, by = 268, bw = 640, bh = 250;
  const scaleK = 1 + 6 * show;

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="03 · 关键尺寸" main="薄到什么程度"/>

      {/* 器件整体虚化到很暗 */}
      <g opacity={1 - 0.82 * dim}>
        <BJT2D/>
      </g>

      {/* 基区在原位高亮 */}
      <rect x={X.baseL} y={Y.baseTop} width={L.wBase} height={L.hBase}
        fill={C.base} opacity={dim}/>

      {/* 放大框 */}
      <g opacity={show}>
        <rect x={bx} y={by} width={bw} height={bh} rx={10}
          fill="rgba(220,66,87,0.06)" stroke={C.base} strokeWidth={1.6}/>
        <text x={bx + 20} y={by + 34} fill={C.base} fontSize={20} fontFamily={M}>基区剖面（放大 6×）</text>

        {/* 框里的基区：上下表面 + 厚度箭头 */}
        <rect x={bx + 40} y={by + 92} width={bw - 80} height={44} fill={C.base}/>
        <line x1={bx + 40} y1={by + 74} x2={bx + bw - 40} y2={by + 74} stroke={PAL.dim} strokeWidth={1} strokeDasharray="4 4"/>
        <line x1={bx + 40} y1={by + 154} x2={bx + bw - 40} y2={by + 154} stroke={PAL.dim} strokeWidth={1} strokeDasharray="4 4"/>
        <text x={bx + 40} y={by + 68} fill={PAL.dim} fontSize={16}>上表面</text>
        <text x={bx + 40} y={by + 174} fill={PAL.dim} fontSize={16}>下表面</text>

        <line x1={bx + bw - 40} y1={by + 92} x2={bx + bw - 40} y2={by + 136} stroke={PAL.ok} strokeWidth={2.4}/>
        <text x={bx + bw - 52} y={by + 120} fill={PAL.ok} fontSize={18} textAnchor="end" fontFamily={M}>0.1–1 μm</text>
      </g>

      <g opacity={p(f, beats[3] + 2, 18)}>
        <text x={bx} y={by + bh + 56} fill={PAL.ink} fontSize={21}>电子扩散长度：几十 μm</text>
        <text x={bx} y={by + bh + 96} fill={PAL.depl} fontSize={21} fontFamily={M}>差两个数量级</text>
      </g>
    </Fx>
  );
};

/* ============================================================ 04 注入 */
export const S04: React.FC<SP> = ({f, beats, t, start, end}) => {
  const bias = p(f, beats[0] + 8, 20);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="04 · 注入" main="势垒一低，电子就涌进来"/>

      <BJT2D field={0.2 * bias}/>

      {/* 正偏：E 接负、B 接正，电压线走器件外侧，不横穿 */}
      <g opacity={bias}>
        {/* E 接负 */}
        <line x1={CX - 150} y1={Y.emitTop - 17} x2={CX - 106} y2={Y.emitTop - 17}
          stroke="#7fd8ff" strokeWidth={7} strokeLinecap="round"/>
        <text x={CX - 128} y={Y.emitTop - 30} fill="#7fd8ff" fontSize={16}
          textAnchor="middle" fontFamily={M}>E 接负</text>

        {/* B 接正 */}
        <line x1={X.baseL + 24} y1={Y.baseTop - 50} x2={X.baseL + 68} y2={Y.baseTop - 50}
          stroke="#ff7a8a" strokeWidth={7} strokeLinecap="round"/>
        <line x1={X.baseL + 46} y1={Y.baseTop - 72} x2={X.baseL + 46} y2={Y.baseTop - 28}
          stroke="#ff7a8a" strokeWidth={7} strokeLinecap="round"/>
        <text x={X.baseL + 90} y={Y.baseTop - 58} fill="#ff7a8a" fontSize={16} fontFamily={M}>B 接正</text>

        {/* 电压线：E 电极 → 绕到左侧 → B 电极 */}
        <path d={`M${CX - 46} ${Y.emitTop - 17} L${X.baseL - 96} ${Y.emitTop - 17} L${X.baseL - 96} ${Y.baseTop - 50} L${X.baseL + 24} ${Y.baseTop - 50}`}
          fill="none" stroke={PAL.depl} strokeWidth={1.8} strokeDasharray="7 6" opacity={0.9}/>
        <text x={X.baseL - 84} y={Y.emitTop - 27} fill={PAL.depl} fontSize={17} fontFamily={M}>V_BE = 0.7 V</text>
      </g>

      {/* 电子：只在发射区下方，走到基区为止 */}
      {f > beats[0] + 10 && (
        <Band t={(f - beats[0] - 10) / 30} cols={9} rows={8} width={L.wEmit - 60}
          path={pathEB} dur={2.2} kmax={0.99} r={5}/>
      )}

      <g opacity={p(f, beats[3] + 2, 16)}>
        <Side side="r" y={Y.baseTop + 4} text="势垒只剩 0.2 eV" color={PAL.depl} op={1} from={X.baseR}/>
      </g>
    </Fx>
  );
};

/* ============================================================ 05 穿过基区 */
export const S05: React.FC<SP> = ({f, beats, t, start, end}) => {
  const rc = p(f, beats[3] + 2, 18);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="05 · 输运" main="穿过基区，几乎无损"/>

      <BJT2D hot="base" op={{sub: 0.6, col: 0.75, emit: 0.95}}/>

      <Band t={(f - beats[0]) / 30} cols={10} rows={13} width={L.wEmit - 20}
        path={pathV} dur={3.0}/>

      {/* 复合：电子遇到空穴，白光一闪 */}
      <g opacity={rc}>
        {[0, 1].map((i) => {
          const cyc = ((f / 30) * 0.5 + i * 0.5) % 1;
          const x = CX + (i === 0 ? -110 : 110);
          const y = Y.baseTop + 13;
          const flash = cyc > 0.55 && cyc < 0.72 ? (cyc - 0.55) / 0.17 : 0;
          return (
            <g key={i}>
              {cyc < 0.55 && <circle cx={x} cy={y} r={6} fill={C.e}/>}
              {cyc < 0.55 && <circle cx={x + 8} cy={y} r={4.5} fill={C.base}/>}
              {flash > 0 && <circle cx={x + 4} cy={y} r={9 + 9 * flash} fill="#fff" opacity={0.65 * (1 - flash)}/>}
            </g>
          );
        })}
      </g>

      {/* 基极电流：只到 B 电极，不飞远 */}
      <g opacity={rc}>
        {[0, 1, 2].map((i) => {
          const k = ((f / 30) * 0.7 + i * 0.33) % 1;
          /* 从 B 电极出发，向右下进入基区，终止在复合点 */
          const x = lerp(X.baseL + 42, CX - 105, Math.min(1, k * 1.25));
          const y = lerp(Y.baseTop - 13, Y.baseTop + 12, Math.min(1, k * 1.25));
          return <circle key={i} cx={x} cy={y} r={4.5} fill={C.base} opacity={0.9 * (1 - k * 0.25)}/>;
        })}
        <text x={X.baseL + 40} y={Y.baseTop - 34} fill={C.base} fontSize={17} textAnchor="middle" fontFamily={M}>I_B</text>
      </g>
    </Fx>
  );
};

/* ============================================================ 06 收集 */
export const S06: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="06 · 收集" main="过了结，速度翻三倍"/>

      <BJT2D field={1} hot="col" op={{sub: 0.6, base: 0.8, emit: 0.7}}/>

      {/* 速度：结前 1×，结后 3.2×；由 LUT 积分保证连续 */}
      <Band t={(f - beats[0]) / 30} cols={11} rows={13} width={L.wEmit - 20}
        path={pathV} dur={3.0} accel={(k) => (k < 0.48 ? 1 : 3.2)}/>

      <g opacity={p(f, beats[2] + 2, 16)}>
        <Side side="r" y={Y.colTop + 60} text="反偏电场：从基区边缘开始加速" color={PAL.depl} op={1}/>
      </g>
      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={CX} y={196} fill={PAL.ink} fontSize={22} textAnchor="middle">
          从基区边缘起，速度从 1 倍冲到 <tspan fill={PAL.ok} fontWeight="800">3 倍</tspan>
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 07 三股流 */
export const S07: React.FC<SP> = ({f, beats, t, start, end}) => {
  const s1 = p(f, beats[1] + 2, 16);
  const s2 = p(f, beats[2] + 2, 16);
  const s3 = p(f, beats[3] + 2, 16);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="07 · 电流" main="三股流，一笔账"/>

      <Slot slot="left">
        <g>
          <BJT2D/>
          <Band t={(f - beats[0]) / 30} cols={9} rows={11} width={L.wEmit - 50}
            path={pathV} dur={2.8}/>
          {/* E 进 */}
          <g opacity={s1}>
            {[0, 1, 2].map((i) => {
              const k = ((f / 30) * 0.9 + i * 0.3) % 1;
              return <circle key={i} cx={CX + (i - 1) * 9} cy={lerp(250, Y.emitTop - 34, k)} r={5.5} fill={C.e} opacity={0.9}/>;
            })}
          </g>
          {/* C 出：体相电流 —— 集电区内的电子横向汇聚到底部再流出 */}
          <g opacity={s2}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const k = ((f / 30) * 0.9 + i * 0.16) % 1;
              return <circle key={`c${i}`} cx={CX + (i % 3 - 1) * 9} cy={lerp(L.yBot + 32, L.yBot + 118, k)} r={5.5} fill={C.e} opacity={0.9}/>;
            })}
            {/* 集电区底部：电子从两侧向中间汇 */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
              const side = i % 2 === 0 ? -1 : 1;
              const k = ((f / 30) * 0.55 + Math.floor(i / 2) * 0.25) % 1;
              const x = CX + side * (240 - 220 * k);
              const y = Y.colTop + 100 + (i % 3) * 12;
              return <circle key={`b${i}`} cx={x} cy={y} r={4.5} fill={C.e} opacity={0.6}/>;
            })}
          </g>
          {/* B 出 */}
          <g opacity={s3}>
            {[0, 1].map((i) => {
              const k = ((f / 30) * 0.6 + i * 0.5) % 1;
              /* 空穴从外部流入 B 电极（基极电流是空穴电流） */
              return <circle key={i} cx={lerp(X.baseL - 70, X.baseL + 42, k)} cy={lerp(Y.baseTop - 62, Y.baseTop - 13, k)} r={4.5} fill={C.base} opacity={0.9}/>;
            })}
          </g>
        </g>
      </Slot>

      {/* 右侧说明 */}
      <g opacity={s1} fontFamily={F}>
        <text x={1010} y={262} fill={PAL.ink} fontSize={27} fontWeight="700">三个脚，一笔账</text>
      </g>
      {[
        ["I_E", "100%", "发射极：总入口", C.e],
        ["I_C", "≈ 99%", "集电极：几乎全拿走", C.e],
        ["I_B", "≈ 1%", "基极：只补复合", C.base],
      ].map(([k, v, d, c], i) => (
        <g key={i} opacity={p(f, beats[Math.min(3, i + 1)] + 2, 16)}>
          <text x={1010} y={330 + i * 78} fill={c as string} fontSize={25} fontFamily={M}>{k}</text>
          <text x={1100} y={330 + i * 78} fill={PAL.ink} fontSize={25} fontFamily={M}>{v}</text>
          <text x={1010} y={356 + i * 78} fill={PAL.dim} fontSize={17}>{d}</text>
        </g>
      ))}

      <Formula x={1010} y={590} w={720} h={120} lines={["I_E = I_B + I_C"]}
        note="三个脚永远满足这个关系" op={s3}/>
    </Fx>
  );
};

/* ============================================================ 08 放大 */
export const S08: React.FC<SP> = ({f, beats, t, start, end}) => {
  const pulse = 0.5 + 0.5 * Math.sin((f - beats[2]) / 9);
  const bs = p(f, beats[1] + 2, 18);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="08 · 放大" main="一个基极电子，管住一百个"/>

      <Slot slot="left">
        <g>
          <BJT2D/>
          {/* 基极：只有 1 个 */}
          <g opacity={bs}>
            <circle cx={X.baseL + 42} cy={Y.baseTop - 13} r={8} fill={C.base}/>
            <text x={X.baseL + 42} y={Y.baseTop - 40} fill={C.base} fontSize={18} textAnchor="middle" fontFamily={M}>1 个</text>
          </g>
          {/* 集电极：随脉冲多寡 */}
          <g opacity={bs}>
            {Array.from({length: 3 + Math.round(10 * pulse)}).map((_, i) => {
              const k = ((f / 30) * 0.8 + i * 0.1) % 1;
              return <circle key={i} cx={CX + (i % 4 - 1.5) * 9} cy={lerp(L.yBot + 34, L.yBot + 118, k)} r={5} fill={C.e} opacity={0.85}/>;
            })}
            <text x={CX + 62} y={L.yBot + 124} fill={C.e} fontSize={17} fontFamily={M}>
              {Math.round(20 + 80 * pulse)} 个
            </text>
          </g>
        </g>
      </Slot>

      <Panel x={1010} y={300} title="微观上发生了什么" op={bs}
        items={[
          {k: "① 发射区注入电子", v: "基区极薄，注进去几乎全穿过", c: PAL.depl},
          {k: "② 1% 复合 + 少量空穴倒灌", v: "两者合起来就是基极电流", c: C.base},
          {k: "③ 剩下 99% 被集电极收走", v: "能量来自 V_CC，不是基极", c: PAL.ok},
        ]}/>

      <Formula x={1010} y={640} w={720} h={190}
        lines={["β = I_C / I_B", "I_C = β · I_B"]}
        note="一个基极电子，对应 β 个集电极电子"
        op={p(f, beats[3] + 4, 16)}/>
    </Fx>
  );
};

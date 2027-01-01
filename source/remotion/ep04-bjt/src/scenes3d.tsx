import React from "react";
import {PAL, F, MONO, Title, p, clamp01} from "./world";
import {BJT, Electron, COLOR, ANCHOR, Z_COL, Z_BASE, Z_EMIT} from "./device";
import {Cam, CamKey} from "./cam";
import type {Proj} from "./iso";

export type SP = {f: number; beats: number[]; t: number};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 相机基准：器件中心落在 (940, 545) */
const BASE: CamKey = {at: 0, s: 15.6, rot: -0.1, el: 32, ox: 940, oy: 448, flat: 1};
const K = (o: Partial<CamKey> = {}, at = 0): CamKey => ({...BASE, ...o, at});

/* ---------- 电子路径：发射区 → 基区（慢，看得清）→ 集电区 ---------- */
const zAt = (k: number) => {
  if (k < 0.25) return lerp(Z_EMIT - 0.3, Z_BASE, k / 0.25);
  if (k < 0.60) return lerp(Z_BASE, Z_COL, (k - 0.25) / 0.35);
  return lerp(Z_COL, 1.2, (k - 0.60) / 0.40);
};

const posAt = (k: number, lane: number) => {
  /* 发射区里挤在一起；进基区后迅速横向散开（扩散）；进集电区后被电场收拢 */
  const spread =
    k < 0.18 ? k / 0.18 * 0.25 :
    k < 0.60 ? 0.25 + (k - 0.18) / 0.42 * 0.75 :
    1 - Math.min(1, (k - 0.60) / 0.40) * 0.55;
  const x = 22 + lane * (0.8 + spread * 7.2);
  const y = 17 + lane * (0.6 + spread * 2.4);
  return [x, y, zAt(k)] as [number, number, number];
};

const Flow: React.FC<{
  proj: Proj; f: number; n?: number;
  k0?: number; k1?: number; speed?: number; dead?: number;
}> = ({proj, f, n = 14, k0 = 0, k1 = 1, speed = 0.26, dead = 0}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const lane = ((i * 0.37) % 2) - 1;
    const k = ((f / 30) * speed + (i * 0.13) % 1) % 1;
    const kk = k0 + (k1 - k0) * k;

    if (dead > 0 && i % 7 === 0 && kk > dead) {
      const fl = clamp01((kk - dead) / 0.05);
      if (fl < 1) {
        const [x, y, z] = posAt(dead, lane);
        const [px, py] = proj(x, y, z);
        out.push(<circle key={`f${i}`} cx={px} cy={py} r={12 * (1 - fl) + 2}
          fill="#ffffff" opacity={0.6 * (1 - fl)}/>);
      }
      continue;
    }

    const [x, y, z] = posAt(kk, lane);
    const fast = kk > 0.62 ? clamp01((kk - 0.62) / 0.25) : 0;
    out.push(<Electron key={i} proj={proj} x={x} y={y} z={z} fast={fast}/>);
  }
  return <g>{out}</g>;
};

/* ---------- 标注：端点一律来自 ANCHOR ---------- */
const Tag: React.FC<{
  proj: Proj; at: [number, number, number]; tx: number; ty: number;
  text: string; color: string; op?: number; side?: "l" | "r";
}> = ({proj, at, tx, ty, text, color, op = 1, side = "r"}) => {
  const [x, y] = proj(at[0], at[1], at[2]);
  const ex = side === "r" ? tx - 8 : tx + 8;
  return (
    <g opacity={op}>
      <line x1={ex} y1={ty - 7} x2={x} y2={y} stroke={color} strokeWidth={1.5}
        strokeDasharray="5 5" opacity={0.82}/>
      <circle cx={x} cy={y} r={4} fill={color}/>
      <text x={tx} y={ty} fill={color} fontSize={20} fontFamily={MONO}
        textAnchor={side === "r" ? "start" : "end"}
        stroke="#060910" strokeWidth={5} paintOrder="stroke">{text}</text>
    </g>
  );
};

/* ============================================================ 01 */
export const S01: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 12.8, el: 28, rot: -0.18}, 0),
                K({s: 12.8, el: 32, rot: -0.10}, 5),
                K({s: 17.2, el: 34, rot: -0.04}, 11),
                K({s: 17.4, el: 35, rot: 0}, 18)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="01 · BJT" main="通电之后" sub="四层硅，三个电极，一条电子通道"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj} field={0.55 * p(f, beats[4] + 8, 30)}/>
            {f > beats[4] + 14 && <Flow proj={proj} f={f - (beats[4] + 14)} n={12} k0={0} k1={0.42} speed={0.22}/>}
            <g opacity={s[1]}>
              <Tag proj={proj} at={ANCHOR.metalE} tx={proj(ANCHOR.metalE[0], ANCHOR.metalE[1], ANCHOR.metalE[2])[0] + 74}
                ty={250} text="发射极 E" color={COLOR.metal}/>
              <Tag proj={proj} at={ANCHOR.metalB} tx={330} ty={330} text="基极 B" color={COLOR.metal} side="l"/>
            </g>
            <g opacity={s[2]}>
              <Tag proj={proj} at={ANCHOR.colEdge} tx={1380} ty={520} text="集电区 n" color={COLOR.col}/>
            </g>
            <g opacity={s[3]}>
              <Tag proj={proj} at={ANCHOR.baseEdge} tx={340} ty={560} text="基区 p（薄）" color={COLOR.base} side="l"/>
              <Tag proj={proj} at={ANCHOR.emitTop} tx={1290} ty={640} text="发射区 n⁺" color={COLOR.emit}/>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

/* ============================================================ 02 截面 → 立体 */
export const S02: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 23, flat: 0, rot: 0, el: 30, oy: 560, ox: 290}, 0),
                K({s: 23, flat: 0, rot: 0, el: 30, oy: 560, ox: 290}, 3.5),
                K({s: 16.6, flat: 1, rot: -0.16, el: 32, oy: 448}, 9.5),
                K({s: 17.2, flat: 1, rot: -0.20, el: 38, oy: 448}, 16)];

  const yOf = (proj: Proj, z: number) => proj(0, 0, z)[1];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="02 · 结构" main="四层怎么叠"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj}/>
            <g opacity={s[1]}>
              <Tag proj={proj} at={ANCHOR.emitTop} tx={1180} ty={yOf(proj, Z_EMIT + 0.2) - 8} text="n⁺ 发射区" color={COLOR.emit}/>
              <Tag proj={proj} at={ANCHOR.baseEdge} tx={1180} ty={yOf(proj, Z_BASE - 0.4) - 6} text="p 基区" color={COLOR.base}/>
              <Tag proj={proj} at={ANCHOR.colEdge} tx={1180} ty={yOf(proj, Z_COL - 2) - 8} text="n 集电区" color={COLOR.col}/>
              <Tag proj={proj} at={ANCHOR.subTop} tx={1180} ty={yOf(proj, 1.2) - 6} text="n⁺ 衬底" color={PAL.dim}/>
            </g>
            <g opacity={s[2]}>
              <Tag proj={proj} at={ANCHOR.metalE} tx={1240} ty={330} text="发射极 E" color={COLOR.metal}/>
              <Tag proj={proj} at={ANCHOR.metalB} tx={330} ty={330} text="基极 B" color={COLOR.metal} side="l"/>
            </g>
            <g opacity={s[3]}>
              <Tag proj={proj} at={ANCHOR.subBot} tx={1250} ty={760} text="集电极 C" color={COLOR.metal}/>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

/* ============================================================ 03 基区薄 */
export const S03: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 18));
  const lift = p(f, beats[1] + 4, 36);

  const keys = [K({s: 17.6, rot: -0.2, el: 36}, 0),
                K({s: 17.9, rot: -0.28, el: 30, oy: 448}, 4.5),
                K({s: 17.9, rot: -0.32, el: 28, oy: 448}, 10),
                K({s: 17.9, rot: -0.28, el: 32, oy: 448}, 18)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="03 · 关键尺寸" main="薄到什么程度"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj} liftBase={lift} hot="base" dim={0.5}/>
            <g opacity={s[1]}>
              <Tag proj={proj} at={[ANCHOR.baseTop[0], ANCHOR.baseTop[1], ANCHOR.baseTop[2] + lift * 2.6]}
                tx={1250} ty={470} text="基区 0.1–1 μm" color={COLOR.base}/>
            </g>
            <g opacity={s[2]}>
              <Tag proj={proj} at={ANCHOR.colTop} tx={330} ty={620}
                text="下面这层是集电区" color={COLOR.col} side="l"/>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

/* ============================================================ 04 注入 */
export const S04: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 17.6, rot: -0.18, el: 34}, 0),
                K({s: 17.9, rot: -0.24, el: 30, oy: 448}, 6),
                K({s: 17.9, rot: -0.26, el: 30, oy: 448}, 14)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="04 · 注入" main="势垒一低，电子就涌进来"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj} field={0.35}/>
            {f > beats[2] && <Flow proj={proj} f={f - beats[2]} n={14} k0={0} k1={0.30} speed={0.34}/>}
            <g opacity={s[1]}>
              <Tag proj={proj} at={[22, 17, Z_BASE]} tx={1250} ty={420}
                text="正偏：势垒只剩 0.2 eV" color={PAL.depl}/>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

/* ============================================================ 05 输运 */
export const S05: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 17.9, rot: -0.24, el: 30, oy: 448}, 0),
                K({s: 17.9, rot: -0.30, el: 27, oy: 448}, 7),
                K({s: 17.9, rot: -0.26, el: 30, oy: 448}, 15)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="05 · 输运" main="穿过基区，几乎无损"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj} field={0.3} hot="base" dim={0.5}/>
            <Flow proj={proj} f={f} n={22} k0={0.16} k1={0.70} speed={0.24} dead={0.42}/>
            <g opacity={s[1]}>
              <Tag proj={proj} at={[13.5, 17, Z_BASE]} tx={1240} ty={380}
                text="少数在这里复合" color="#ffffff"/>
            </g>
            <g opacity={s[2]}>
              <text x={1450} y={300} fill={PAL.ok} fontSize={21} textAnchor="end" fontFamily={MONO}>
                99% 穿过
              </text>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

/* ============================================================ 06 收集 */
export const S06: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 17.9, rot: -0.26, el: 30, oy: 448}, 0),
                K({s: 17.9, rot: -0.32, el: 34, oy: 448}, 6),
                K({s: 17.9, rot: -0.24, el: 32, oy: 448}, 14)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="06 · 收集" main="不是推，是扫"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj} field={1} hot="col" dim={0.45}/>
            <Flow proj={proj} f={f} n={12} k0={0.55} k1={1} speed={0.38}/>
            <g opacity={s[1]}>
              <Tag proj={proj} at={[28, 17, Z_COL - 2]} tx={1240} ty={460}
                text="反偏电场，越走越快" color={PAL.depl}/>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

/* ============================================================ 07 三股电流 */
export const S07: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 16.8, rot: -0.14, el: 32}, 0),
                K({s: 17.9, rot: -0.18, el: 34, oy: 448}, 6)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="07 · 电流" main="三股流，一笔账"/>
      <Cam keys={keys} t={st}>
        {(proj) => {
          const e = proj(ANCHOR.metalE[0], ANCHOR.metalE[1], ANCHOR.metalE[2]);
          const b = proj(ANCHOR.metalB[0], ANCHOR.metalB[1], ANCHOR.metalB[2]);
          const c = proj(ANCHOR.subBot[0], ANCHOR.subBot[1], -6);
          return (
            <g>
              <BJT proj={proj}/>
              <Flow proj={proj} f={f} n={12} k0={0} k1={1} speed={0.26}/>
              <g opacity={s[1]}>
                <line x1={e[0]} y1={e[1] - 90} x2={e[0]} y2={e[1] - 14}
                  stroke={COLOR.metal} strokeWidth={9} strokeLinecap="round" opacity={0.85}/>
                <text x={e[0] + 14} y={e[1] - 96} fill={COLOR.metal} fontSize={21} fontFamily={MONO}>I_E 进</text>
              </g>
              <g opacity={s[2]}>
                <line x1={c[0]} y1={c[1] + 14} x2={c[0]} y2={c[1] + 96}
                  stroke={COLOR.e} strokeWidth={9} strokeLinecap="round" opacity={0.85}/>
                <text x={c[0] + 14} y={c[1] + 112} fill={COLOR.e} fontSize={21} fontFamily={MONO}>I_C（≈99%）</text>
              </g>
              <g opacity={s[3]}>
                <line x1={b[0]} y1={b[1]} x2={b[0] - 96} y2={b[1] - 46}
                  stroke={COLOR.base} strokeWidth={3} strokeLinecap="round"/>
                <text x={b[0] - 104} y={b[1] - 52} fill={COLOR.base} fontSize={20}
                  fontFamily={MONO} textAnchor="end">I_B（≈1%）</text>
              </g>
            </g>
          );
        }}
      </Cam>
    </g>
  );
};

/* ============================================================ 08 放大 */
export const S08: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 16));
  const pulse = 0.5 + 0.5 * Math.sin((f - beats[2]) / 9);

  const keys = [K({s: 16.6, rot: -0.16, el: 32}, 0),
                K({s: 17.9, rot: -0.2, el: 34, oy: 448}, 7)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="08 · 放大" main="小的一动，大的跟着动"/>
      <Cam keys={keys} t={st}>
        {(proj) => {
          const b = proj(ANCHOR.metalB[0], ANCHOR.metalB[1], ANCHOR.metalB[2]);
          const c = proj(ANCHOR.subBot[0], ANCHOR.subBot[1], -6);
          return (
            <g>
              <BJT proj={proj}/>
              <Flow proj={proj} f={f} n={6 + Math.round(12 * pulse)} k0={0} k1={1} speed={0.3}/>
              <g opacity={s[1]}>
                <line x1={b[0]} y1={b[1]} x2={b[0] - 90} y2={b[1] - 44}
                  stroke={COLOR.base} strokeWidth={1.4 + 2.4 * pulse} strokeLinecap="round"/>
                <text x={b[0] - 98} y={b[1] - 50} fill={COLOR.base} fontSize={19}
                  fontFamily={MONO} textAnchor="end">I_B</text>
              </g>
              <g opacity={s[2]}>
                <line x1={c[0]} y1={c[1] + 14} x2={c[0]} y2={c[1] + 100}
                  stroke={COLOR.e} strokeWidth={5 + 13 * pulse} strokeLinecap="round" opacity={0.85}/>
                <text x={c[0] + 16} y={c[1] + 116} fill={COLOR.e} fontSize={20} fontFamily={MONO}>I_C</text>
              </g>
            </g>
          );
        }}
      </Cam>
    </g>
  );
};

/* ============================================================ 17 雪崩 */
export const S17: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 18, rot: -0.22, el: 30}, 0), K({s: 24, rot: -0.28, el: 28}, 8)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="17 · 击穿" main="雪崩：一个变两个"/>
      <Cam keys={keys} t={st}>
        {(proj) => {
          const parts: React.ReactNode[] = [];
          for (let i = 0; i < 20; i++) {
            const seed = (i * 0.618) % 1;
            const k = ((f / 30) * 0.55 + seed) % 1;
            const gen = Math.floor(k * 4);
            const lane = ((i % 5) - 2) / 2;
            const z = Z_COL - 0.5 - k * (Z_COL - 1.5);
            const x = 22 + lane * (1.6 + gen * 1.4);
            const [px, py] = proj(x, 17, z);
            parts.push(<circle key={i} cx={px} cy={py} r={Math.max(2.5, 5.5 - gen)}
              fill={COLOR.e} opacity={0.92 - gen * 0.12}/>);
          }
          return (
            <g>
              <BJT proj={proj} field={1} hot="col" dim={0.4}/>
              {parts}
              <g opacity={s[1]}>
                <Tag proj={proj} at={[30, 17, Z_COL - 2]} tx={1230} ty={430}
                  text="电场太强，撞出新的电子空穴对" color={PAL.bad}/>
              </g>
              <g opacity={s[2]}>
                <text x={1440} y={300} fill={PAL.bad} fontSize={22} textAnchor="end" fontFamily={MONO}>1 → 2 → 4 → 8</text>
              </g>
            </g>
          );
        }}
      </Cam>
    </g>
  );
};

/* ============================================================ 18 收尾 */
export const S18: React.FC<SP> = ({f, beats, t}) => {
  const st = Math.max(0, t - beats[0] / 30);
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 16));

  const keys = [K({s: 17.9, rot: -0.28, el: 28, oy: 448}, 0),
                K({s: 15.8, rot: -0.12, el: 33, oy: 448}, 8),
                K({s: 14.1, rot: -0.06, el: 36, oy: 448}, 16)];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="18 · 收束" main="薄，就是全部的秘密"/>
      <Cam keys={keys} t={st}>
        {(proj) => (
          <g>
            <BJT proj={proj} field={0.5}/>
            <Flow proj={proj} f={f} n={10} k0={0} k1={1} speed={0.24}/>
            <g opacity={s[2]}>
              <Tag proj={proj} at={ANCHOR.baseEdge} tx={1250} ty={480}
                text="薄 → 损失小 → 增益大" color={COLOR.base}/>
            </g>
          </g>
        )}
      </Cam>
    </g>
  );
};

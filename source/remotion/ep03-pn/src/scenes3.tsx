import React from "react";
import {PAL, F, MONO, JX, DL, DR, Carrier, p, ease, seq, sx, sy, Panel, Head, Txt, Note, clamp01} from "./world";

type SP = {f: number; beats: number[]; t: number; cam: any};

/* ============================================================
   09 反压：耗尽区变宽 + 多子被挡 + 少子被扫 + 电流图单独在右
   ============================================================ */
export const ReverseW: React.FC<SP> = ({f, beats}) => {
  const sweep = p(f, beats[4] + 4, 24);

  return (
    <g>
      {/* 多数载流子被推得更远：在耗尽区外堆着，来回小幅游走 */}
      {[460, 700, 940, 1180].map((y, i) => {
        const d = Math.sin(f * 0.03 + i * 1.7) * 12;
        return (
          <g key={`m${i}`} opacity={p(f, beats[1] + 2, 18) * 0.85}>
            <Carrier x={1050 + d} y={y} kind="h" r={12} op={0.55}/>
            <Carrier x={2150 - d} y={y} kind="e" r={12} op={0.55}/>
          </g>
        );
      })}

      {/* 少子被扫过耗尽区 */}
      <g opacity={sweep}>
        {Array.from({length: 6}, (_, i) => {
          const per = 96;
          const u = ((f * 1.0 + i * 16) % per) / per;
          const right = i % 2 === 0;
          const x = right ? 1120 + u * 700 : 2120 - u * 700;
          const y = 420 + (i % 4) * 220;
          return (
            <g key={i}>
              <Carrier x={x} y={y} kind={right ? "e" : "h"} r={11}
                op={u < 0.1 ? u * 10 : u > 0.85 ? (1 - u) / 0.15 : 0.95}/>
              <line x1={x - (right ? 40 : -40)} y1={y} x2={x} y2={y}
                stroke={right ? PAL.n : PAL.p} strokeWidth={3} opacity={0.3}/>
            </g>
          );
        })}
      </g>


    </g>
  );
};

export const ReverseS: React.FC<SP> = ({f, beats, cam}) => {
  const s = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => p(f, beats[i] + 2, 13));
  const xdl = sx(cam, 1165);
  const xdr = sx(cam, 2035);

  return (
    <g fontFamily={F}>
      <Head op={s[0]} title="加反压：台阶升高" sub="反过来接，势垒更高，耗尽区更宽"/>

      <Note op={seq(f, beats, 1)}>两边多数载流子被推得更远 —— 彻底过不去</Note>
      <Note op={seq(f, beats, 2)} c={PAL.dim}>按说电流该是零</Note>
      <Note op={seq(f, beats, 3)} c={PAL.depl} s={27}>但不是零</Note>
      <Note op={seq(f, beats, 4)} c={PAL.dim}>少数载流子：热激发出来的，随机出现在任何地方</Note>
      <Note op={seq(f, beats, 5)} c={PAL.dim}>飘到电场边缘，立刻被卷走</Note>

      {/* 宽度标注 */}
      <g opacity={s[1] * 0.9}>
        <line x1={xdl} y1={880} x2={xdr} y2={880} stroke={PAL.depl} strokeWidth={2.5}/>
        <line x1={xdl} y1={868} x2={xdl} y2={892} stroke={PAL.depl} strokeWidth={2.5}/>
        <line x1={xdr} y1={868} x2={xdr} y2={892} stroke={PAL.depl} strokeWidth={2.5}/>
        <rect x={(xdl + xdr) / 2 - 78} y={896} width={156} height={34} rx={7} fill="rgba(4,7,12,0.9)"/>
        <Txt x={(xdl + xdr) / 2} y={921} s={19} c={PAL.depl} a="middle" mono>W 变宽</Txt>
      </g>

      {/* 电流图：单独一块，绝不压 PN */}
      <g opacity={s[3]}>
        <Panel x={1060} y={300} w={800} h={430} fill="rgba(5,8,14,0.95)" stroke="rgba(92,200,232,0.22)"/>
        <Txt x={1092} y={344} s={24} c={PAL.ink}>反向电流 I_R —— 与 V_R 无关</Txt>
        <line x1={1110} y1={640} x2={1820} y2={640} stroke={PAL.faint} strokeWidth={1.6}/>
        <line x1={1110} y1={400} x2={1110} y2={640} stroke={PAL.faint} strokeWidth={1.6}/>
        <Txt x={1800} y={676} s={18} c={PAL.dim} a="end" mono>V_R →</Txt>
        <Txt x={1124} y={392} s={18} c={PAL.dim} mono>I</Txt>

        {/* 平坦的电流线 */}
        <path d="M1120,566 C 1260,566 1600,566 1810,566" fill="none" stroke={PAL.n} strokeWidth={5}/>
        <Txt x={1500} y={546} s={20} c={PAL.n} a="middle" mono>I_R（几乎是一条平线）</Txt>
        <line x1={1160} y1={566} x2={1160} y2={640} stroke={PAL.n} strokeWidth={1.4} strokeDasharray="5 5" opacity={0.6}/>
        <Txt x={1176} y={620} s={17} c={PAL.dim}>只由温度决定</Txt>
      </g>

      <g opacity={s[6]}>
        <Txt x={1060} y={786} s={22} c={PAL.depl}>温度每升 10 ℃　I_R 翻一倍</Txt>
      </g>
      <g opacity={s[7]}>
        <Txt x={960} y={890} s={22} c={PAL.dim} a="middle">这就是为什么高温下漏电会变大</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   10 I-V：半对数三段
   ============================================================ */
export const IVW: React.FC<SP> = () => null;

export const IVS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 14);
  const axis = p(f, beats[0] + 6, 20);
  const seg1 = p(f, beats[1] + 2, 26);
  const seg2 = p(f, beats[2] + 2, 22);
  const seg3 = p(f, beats[3] + 2, 22);
  const s4 = p(f, beats[4] + 2, 14);

  return (
    <g fontFamily={F}>
      <Head op={s0} title="三段拼成的曲线" sub="把 I-V 放到半对数坐标上，每一段都露出真面目"/>

      {/* 坐标 */}
      <g opacity={axis}>
        <line x1={200} y1={870} x2={1320} y2={870} stroke={PAL.faint} strokeWidth={2}/>
        <line x1={200} y1={320} x2={200} y2={870} stroke={PAL.faint} strokeWidth={2}/>
        <Txt x={1300} y={906} s={22} c={PAL.dim} a="end" mono>V_F (V)</Txt>
        <Txt x={186} y={312} s={22} c={PAL.dim} a="end" mono>log I</Txt>
        {[400, 480, 560, 640, 720, 800].map((y, i) => (
          <g key={y}>
            <line x1={200} y1={y} x2={1320} y2={y} stroke={PAL.faint} strokeWidth={1} opacity={0.32}/>
            <Txt x={186} y={y + 7} s={15} c={PAL.dim} a="end" mono>{`10^${5 - i}`}</Txt>
          </g>
        ))}
        {[360, 560, 760, 960, 1160].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={870} x2={x} y2={862} stroke={PAL.faint} strokeWidth={1.4}/>
            <Txt x={x} y={896} s={15} c={PAL.dim} a="middle" mono>{(i * 0.25).toFixed(2)}</Txt>
          </g>
        ))}
      </g>

      {/* n = 2（低压，弯） */}
      <g opacity={seg2}>
        <path d="M262,856 C 320,830 380,780 430,726" fill="none" stroke={PAL.ok} strokeWidth={5.5}/>
        <Txt x={300} y={806} s={24} c={PAL.ok} mono bold>n = 2</Txt>
        <Txt x={300} y={836} s={18} c={PAL.dim}>结区缺陷提前复合</Txt>
      </g>

      {/* n = 1（中间，直） */}
      <g opacity={seg1}>
        <path d="M430,726 L742,438" fill="none" stroke={PAL.n} strokeWidth={5.5}/>
        <Txt x={250} y={544} s={24} c={PAL.n} mono bold>n = 1</Txt>
        <Txt x={250} y={576} s={18} c={PAL.dim}>每 60 mV 一个数量级（直线）</Txt>
      </g>

      {/* R_s（高压，又弯） */}
      <g opacity={seg3}>
        <path d="M742,438 C 840,398 940,392 1120,392" fill="none" stroke={PAL.p} strokeWidth={5.5}/>
        <Txt x={900} y={368} s={24} c={PAL.p} mono bold>R_s</Txt>
        <Txt x={900} y={342} s={18} c={PAL.dim}>体电阻 + 接触电阻卡住电流</Txt>
      </g>

      <g opacity={s4}>
        <Panel x={420} y={700} w={640} h={54} fill="rgba(4,7,12,0.92)"/>
        <Txt x={740} y={734} s={21} c={PAL.dim} a="middle">只用一个 n，两端一定对不上</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   11-A 齐纳：能带陡降 + 隧穿虚线
   ============================================================ */
export const ZenerW: React.FC<SP> = () => null;

export const ZenerS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[1] + 2, 16);
  const s1 = p(f, beats[2] + 2, 18);
  const s2 = p(f, beats[3] + 2, 16);
  const tun = p(f, beats[2] + 20, 50);

  const ecn = 600, evn = 860;

  return (
    <g fontFamily={F}>
      <Head op={s0} title="击穿 · 第一种：齐纳" sub="重掺杂 → 势垒薄到几纳米 → 电子直接穿墙而过"/>

      <g opacity={s1}>
        <Txt x={110} y={300} s={25} c={PAL.n}>重掺杂使耗尽区极薄（几 nm），能带在界面处几乎垂直下落</Txt>
      </g>

      <g opacity={s1}>
        {/* 薄势垒区 */}
        <rect x={558} y={320} width={50} height={560} fill="rgba(255,209,102,0.10)"/>
        <line x1={558} y1={320} x2={558} y2={880} stroke={PAL.depl} strokeWidth={1.2}
          strokeDasharray="6 7" opacity={0.5}/>
        <line x1={608} y1={320} x2={608} y2={880} stroke={PAL.depl} strokeWidth={1.2}
          strokeDasharray="6 7" opacity={0.5}/>

        <path d="M150,360 H560 L608,600 H1080" fill="none" stroke={PAL.n}
          strokeWidth={6} strokeLinejoin="round"/>
        <path d="M150,620 H560 L608,860 H1080" fill="none" stroke={PAL.p}
          strokeWidth={6} strokeLinejoin="round"/>
        <Txt x={140} y={368} s={20} c={PAL.n} a="end" mono>E_C</Txt>
        <Txt x={140} y={628} s={20} c={PAL.p} a="end" mono>E_V</Txt>
        <Txt x={584} y={306} s={17} c={PAL.depl} a="middle" mono>δ ≈ 几 nm</Txt>

        {/* 隧穿：横着穿过去 */}
        <line x1={520} y1={480} x2={648} y2={480} stroke={PAL.depl} strokeWidth={3}
          strokeDasharray="10 8" opacity={0.9} strokeDashoffset={-f * 2.4}/>
        {[0, 1, 2].map((i) => {
          const u = ((f * 0.8 + i * 24) % 72) / 72;
          return <Carrier key={i} x={524 + u * 124} y={480 + Math.sin(u * 8) * 10}
            kind="e" r={10} op={0.95}/>;
        })}
        <Txt x={664} y={458} s={21} c={PAL.depl} mono bold>隧穿</Txt>
        <Txt x={664} y={488} s={16} c={PAL.dim}>不翻越，直接穿</Txt>
      </g>

      <g opacity={s2 * 0.95}>
        <Panel x={700} y={620} w={520} h={62} fill="rgba(4,7,12,0.94)" stroke="rgba(92,200,232,0.3)"/>
        <Txt x={960} y={662} s={26} c={PAL.n} a="middle" mono bold>齐纳击穿：发生在这 5 V 以下</Txt>
      </g>

      <g opacity={s1 * 0.9}>
        <Txt x={110} y={900} s={20} c={PAL.dim}>掺杂越重 → 耗尽区越薄 → 隧穿越容易</Txt>
      </g>

    </g>
  );
};

/* ============================================================
   11-B 雪崩：加速 → 撞击 → 1 变 2、2 变 4
   ============================================================ */
export const AvalW: React.FC<SP> = ({f, beats}) => {
  const on = p(f, beats[4] + 4, 16);
  const LIFE = 0.42, DIST = 92;
  const t0 = beats[5] / 30;
  const era = Math.max(0, (f / 30 - t0) % 6.0);

  type Part = {x0: number; y0: number; ang: number; born: number; gen: number};
  const parts: Part[] = [];
  const spawn = (x: number, y: number, ang: number, born: number, gen: number) => {
    if (gen > 3) return;
    parts.push({x0: x, y0: y, ang, born, gen});
    const hx = x + Math.cos(ang) * DIST;
    const hy = y + Math.sin(ang) * DIST;
    spawn(hx, hy, ang - 0.34, born + LIFE, gen + 1);
    spawn(hx, hy, ang + 0.34, born + LIFE, gen + 1);
  };
  spawn(1760, 800, Math.PI, 0, 0);

  return (
    <g>
      <rect x={1310} y={280} width={760} height={1040} rx={16} fill="rgba(4,7,12,0.52)"/>
      <rect x={1320} y={0} width={560} height={1600} fill={PAL.depl}
        opacity={0.05 * on * (0.7 + 0.3 * Math.sin(f * 0.4))}/>

      <g opacity={on}>
        {parts.map((pt, i) => {
          const age = era - pt.born;
          if (age < 0) return null;
          const fly = Math.min(1, age / LIFE);
          const x = pt.x0;
          const y = pt.y0;
          const cx = x + Math.cos(pt.ang) * DIST * fly;
          const cy = y + Math.sin(pt.ang) * DIST * fly;
          const dead = age > LIFE;
          return (
            <g key={i} opacity={dead ? 0.72 : 1}>
              <line x1={x + Math.cos(pt.ang) * DIST * Math.max(0, fly - 0.5)}
                y1={y + Math.sin(pt.ang) * DIST * Math.max(0, fly - 0.5)}
                x2={cx} y2={cy} stroke={PAL.n} strokeWidth={9 - pt.gen * 1.6} opacity={0.5}/>
              <circle cx={cx} cy={cy} r={30 - pt.gen * 5} fill={PAL.depl} opacity={0.22}/>
              <circle cx={cx} cy={cy} r={20 - pt.gen * 3.5} fill={PAL.depl}/>
              <circle cx={cx} cy={cy} r={8 - pt.gen} fill="#fff" opacity={0.95}/>
              {fly > 0.9 && (
                <>
                  <circle cx={cx + Math.cos(pt.ang) * 30} cy={cy + Math.sin(pt.ang) * 30}
                    r={46 * (1 - (fly - 0.9) * 9)} fill="#fff" opacity={0.5}/>
                  <circle cx={cx + Math.cos(pt.ang) * 30} cy={cy + Math.sin(pt.ang) * 30}
                    r={80 * (1 - (fly - 0.9) * 9)} fill={PAL.depl} opacity={0.25}/>
                </>
              )}
            </g>
          );
        })}
      </g>
    </g>
  );
};

export const AvalS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[4] + 2, 14);
  const s1 = p(f, beats[5] + 2, 14);
  const s2 = p(f, beats[6] + 2, 14);
  const s3 = p(f, beats[7] + 2, 14);

  return (
    <g fontFamily={F}>
      <Head op={s0} title="击穿 · 第二种：雪崩" sub="载流子在耗尽区里被加速，撞出新的电子空穴对" w={900}/>

      <Panel x={90} y={268} w={900} h={560} fill="rgba(5,8,14,0.93)"/>

      <g opacity={s0}>
        <Txt x={126} y={330} s={24} c={PAL.n} mono bold>① 加速</Txt>
        <Txt x={330} y={330} s={21} c={PAL.dim}>电场把载流子越推越快</Txt>
        <Txt x={126} y={392} s={24} c={PAL.depl} mono bold>② 撞击</Txt>
        <Txt x={330} y={392} s={21} c={PAL.dim}>撞上晶格，撞出一个电子空穴对</Txt>
        <Txt x={126} y={454} s={24} c={PAL.p} mono bold>③ 倍增</Txt>
        <Txt x={330} y={454} s={21} c={PAL.dim}>新生的又被加速 → 1 变 2、2 变 4</Txt>
      </g>

      <g opacity={s1}>
        <Txt x={126} y={546} s={22} c={PAL.ink}>四代之后：1 → 2 → 4 → 8 → 16</Txt>
      </g>

      <g opacity={s2}>
        <Panel x={126} y={590} w={810} h={66} fill="rgba(255,209,102,0.06)" stroke="rgba(255,209,102,0.3)"/>
        <Txt x={531} y={632} s={24} c={PAL.depl} a="middle" mono bold>雪崩击穿：主要发生在 5 V 以上</Txt>
      </g>

      <g opacity={s3}>
        <Txt x={126} y={712} s={22} c={PAL.dim}>温度系数：齐纳为负（隧穿概率随温度下降）</Txt>
        <Txt x={126} y={752} s={22} c={PAL.dim}>　　　　　雪崩为正（声子散射加重，要更高电压才撞得动）</Txt>
      </g>

      <g opacity={s2 * 0.9}>
        <Txt x={960} y={880} s={20} c={PAL.depl} a="middle" mono>倍增 → 电流指数上升</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   12 软 / 硬击穿 + 烧毁
   ============================================================ */
export const SoftW: React.FC<SP> = () => null;

export const SoftS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 14);
  const s1 = p(f, beats[1] + 2, 16);
  const s2 = p(f, beats[2] + 2, 16);
  const s3 = p(f, beats[3] + 2, 16);
  const s4 = p(f, beats[4] + 2, 14);

  /* 烧毁：碎裂 0.6 s 先起，曲线 0.8 s 后崩（9405 → 9469） */
  const BT = 313.5 * 30;
  const shatter = clamp01((f - BT) / 18);
  const collapse = 1 - Math.pow(1 - clamp01((f - BT - 24) / 36), 2.2);
  const burnOp = 1 - Math.min(1, collapse * 1.7);

  const soft = `M200,782 C 480,776 600,760 660,660 C 700,596 740,470 800,404`;
  const hard = `M200,782 C 620,780 700,772 726,690 C 736,600 738,470 742,404`;

  return (
    <g fontFamily={F}>
      <Head op={s0} title="击穿点也分好坏" sub="软击穿拐角圆滑，硬击穿拐角陡直" w={1000}/>

      <g opacity={s1}>
        <Txt x={150} y={906} s={22} c={PAL.depl} mono>SOFT　边缘有缺陷，电流慢慢爬升</Txt>
      </g>
      <g opacity={s2}>
        <Txt x={700} y={906} s={22} c={PAL.ok} mono>HARD　结面干净，一下就到底</Txt>
      </g>

      {/* 坐标 */}
      <g opacity={s1}>
        <line x1={180} y1={800} x2={960} y2={800} stroke={PAL.faint} strokeWidth={1.8}/>
        <line x1={180} y1={360} x2={180} y2={800} stroke={PAL.faint} strokeWidth={1.8}/>
        <Txt x={936} y={832} s={18} c={PAL.dim} a="end" mono>V_R</Txt>
        <Txt x={166} y={352} s={18} c={PAL.dim} a="end" mono>I</Txt>
        {[400, 500, 600, 700].map((y) => (
          <line key={y} x1={180} y1={y} x2={950} y2={y} stroke={PAL.faint} strokeWidth={1} opacity={0.22}/>
        ))}
      </g>

      <g opacity={s1 * burnOp}>
        <path d={soft} fill="none" stroke={PAL.depl} strokeWidth={5}/>
      </g>
      <g opacity={s2 * burnOp}>
        <path d={hard} fill="none" stroke={PAL.ok} strokeWidth={5}/>
      </g>

      {/* 5.6 V 交点 */}
      <g opacity={s3 * burnOp}>
        <line x1={735} y1={400} x2={735} y2={800} stroke={PAL.ink} strokeWidth={1.4}
          strokeDasharray="7 7" opacity={0.55}/>
        <Txt x={735} y={792} s={19} c={PAL.ink} a="middle" mono>5.6 V</Txt>
        <circle cx={735} cy={620} r={9} fill={PAL.ink}/>
        <circle cx={735} cy={620} r={22} fill="none" stroke={PAL.ink} strokeWidth={2} opacity={0.5}/>
        <Panel x={780} y={560} w={170} h={120} fill="rgba(4,7,12,0.94)"/>
        <Txt x={800} y={596} s={18} c={PAL.ink}>两机制交叉</Txt>
        <Txt x={800} y={626} s={18} c={PAL.dim}>温漂互相抵消</Txt>
        <Txt x={800} y={656} s={18} c={PAL.ok}>稳压管选这里</Txt>
      </g>

      {/* 烧毁：击穿点之后不再上冲，乱跳、抖动，最后塌回零点 */}
      {collapse > 0.01 && (() => {
        const H = (a: number, b: number) => (Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1);
        const pts: string[] = [];
        for (let x = 200; x <= 960; x += 12) {
          const rise = clamp01((x - 700) / 180);              // 原本的上冲段
          const baseY = 782 - 380 * rise * rise;
          const k = clamp01((x - 720) / 110);                 // 击穿点之后先塌
          const fallY = baseY + (794 - baseY) * collapse * k;
          const amp = (12 + 58 * collapse * (1 - 0.7 * Math.pow(collapse, 3))) * (0.35 + 0.65 * k);
          const n1 = H(x, Math.floor(f / 2)) - 0.5;
          const n2 = H(x * 0.37, Math.floor(f / 4) + 7) - 0.5;
          const spike = H(x * 0.83, Math.floor(f / 3) + 13) > 0.90
            ? (0.45 + H(x, Math.floor(f / 3))) * 150 * collapse * (1 - 0.6 * collapse) * (0.3 + 0.7 * k) : 0;
          const yy = Math.min(794, Math.max(392, fallY + (n1 + n2) * amp - spike));
          pts.push(`${x === 200 ? "M" : "L"}${x},${yy.toFixed(1)}`);
        }
        const d = pts.join(" ");
        return (
          <g opacity={p(f, BT + 24, 5)}>
            <path d={d} fill="none" stroke={PAL.bad} strokeWidth={12} opacity={0.14}/>
            <path d={d} fill="none" stroke={PAL.bad} strokeWidth={5} opacity={0.95}/>
          </g>
        );
      })()}

      <g opacity={s4}>
        <Txt x={150} y={300} s={24} c={PAL.ink}>击穿可逆 —— 撤掉电压，它还能恢复</Txt>
      </g>

      {/* 烧毁标注（只在结区下方，不压曲线也不压字幕） */}
      <g opacity={clamp01((collapse - 0.3) / 0.5)}>
        <Panel x={1230} y={782} w={460} h={100} fill="rgba(20,4,4,0.94)" stroke="rgba(255,59,48,0.55)"/>
        <Txt x={1460} y={830} s={30} c={PAL.bad} a="middle" bold>烧　毁</Txt>
        <Txt x={1460} y={862} s={18} c="#ffb4ae" a="middle">结区击穿成通路 → 不可逆</Txt>
      </g>
    </g>
  );
};

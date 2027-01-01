import React from "react";
import {PAL, F, MONO, Title, p, clamp01} from "./world";
import {MOS2D, CX, X, Y, L, CH, C} from "./device2d";
import {Fx, Slot, Panel, Formula} from "./fx";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};
const M = '"JetBrains Mono","Consolas",monospace';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const Mini: React.FC<{op?: number}> = ({op = 1}) => (
  <g opacity={op}>
    <Slot slot="small-right">
      <MOS2D inv={1}/>
    </Slot>
  </g>
);

const Axes: React.FC<{
  x0: number; y0: number; x1: number; y1: number; xl: string; yl: string; op?: number;
}> = ({x0, y0, x1, y1, xl, yl, op = 1}) => (
  <g opacity={op}>
    <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="#5d6f8c" strokeWidth={2.6}/>
    <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="#5d6f8c" strokeWidth={2.6}/>
    <text x={x1 + 12} y={y0 + 8} fill={PAL.dim} fontSize={21} fontFamily={M}>{xl}</text>
    <text x={x0 - 12} y={y1 + 8} fill={PAL.dim} fontSize={21} textAnchor="end" fontFamily={M}>{yl}</text>
  </g>
);

/* ============================================================ 11 输出特性 */
export const S11: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 240, x1 = 1060, yb = 740, yt = 300;
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="11 · 输出" main="一族曲线，一个拐点"/>

      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_DS" yl="I_D" op={p(f, beats[0], 14)}/>

      {[0.28, 0.46, 0.66, 0.9].map((lv, i) => {
        const h = 90 + lv * 400;
        return <path key={i}
          d={`M${x0},${yb} Q${x0 + 60 + lv * 40},${yb - h * 0.72} ${x0 + 90 + lv * 110},${yb - h} L${x1 - 25},${yb - h - 12}`}
          fill="none" stroke={PAL.ok} strokeWidth={4.2}
          opacity={p(f, beats[1] + 2 + i * 8, 16) * 0.9}/>;
      })}

      <g opacity={p(f, beats[2] + 4, 16)}>
        <text x={x0 + 26} y={yb - 96} fill={PAL.n} fontSize={20}>线性区</text>
        <text x={x0 + 330} y={yt + 46} fill={PAL.ok} fontSize={20}>饱和区</text>
      </g>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={1200} y={420} fill={PAL.ink} fontSize={20}>每条曲线 = 一个栅压</text>
        <text x={1200} y={482} fill={PAL.dim} fontSize={21}>BJT 那边是基极电流在选曲线</text>
      </g>

      <Mini op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 12 亚阈值 */
export const S12: React.FC<SP> = ({f, beats, t, start, end}) => {
  const x0 = 260, x1 = 1000, yb = 720, yt = 320;
  /* 半对数轴：每 60 mV 十倍 */
  const pts: string[] = [];
  for (let v = 0; v <= 0.36; v += 0.004) {
    const dec = (v - 0.05) / 0.06;          // 几个十倍
    const y = yb - Math.max(0, Math.min(1, dec / 5)) * 360;
    pts.push(`${x0 + (v / 0.36) * (x1 - x0)},${y}`);
  }

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="12 · 亚阈值" main="关不严的那点电流"/>

      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_GS" yl="log I_D" op={p(f, beats[1] + 2, 16)}/>
      <polyline points={pts.join(" ")} fill="none" stroke={PAL.depl} strokeWidth={4.8}
        opacity={p(f, beats[2] + 2, 26)}/>

      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={x1 + 30} y={yt + 60} fill={PAL.depl} fontSize={20} fontFamily={M}>60 mV/dec</text>
        <text x={x0 + 220} y={yt + 60} fill={PAL.dim} fontSize={20}>半对数坐标，直线 = 指数</text>
      </g>

      <Panel x={1120} y={380} w={680} op={p(f, beats[4] + 2, 18)}
        items={[
          {k: "机制", v: "载流子按玻尔兹曼分布，和 BJT 同源"},
          {k: "后果", v: "管子做小、阈值降低，漏电发热"},
          {k: "指标", v: "亚阈值摆幅 SS，越小越好", c: PAL.ok},
        ]}/>

      <Mini op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 13 短沟道 */
export const S13: React.FC<SP> = ({f, beats, t, start, end}) => {
  const shrink = p(f, beats[1] + 2, 30);

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="13 · 短沟道" main="沟道越短，越管不住"/>

      {/* 两条对比：长沟道 vs 短沟道 */}
      <g opacity={p(f, beats[0] + 6, 16)}>
        <text x={420} y={286} fill={PAL.ok} fontSize={21} textAnchor="middle">长沟道：栅极管得住</text>
        <rect x={240} y={330} width={360} height={180} fill={C.sub} opacity={0.7}/>
        <rect x={250} y={330} width={70} height={60} fill={C.nplus}/>
        <rect x={520} y={330} width={70} height={60} fill={C.nplus}/>
        <rect x={320} y={330} width={200} height={18} fill={C.chan} opacity={0.8}/>
        <rect x={300} y={300} width={240} height={22} fill={C.gate}/>
        <rect x={300} y={322} width={240} height={8} fill={C.ox}/>
      </g>

      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={1200} y={286} fill={PAL.bad} fontSize={21} textAnchor="middle">短沟道：漏极电场伸进来</text>
        {/* 器件整体画窄：源漏各 55，沟道只有 90（对比上图 200） */}
        <rect x={1090} y={330} width={230} height={180} fill={C.sub} opacity={0.7}/>
        <rect x={1098} y={330} width={55} height={60} fill={C.nplus}/>
        <rect x={1257} y={330} width={55} height={60} fill={C.nplus}/>
        {/* 沟道：左半正常，右半被漏端电场吃掉 */}
        <rect x={1153} y={330} width={45} height={18} fill={C.chan} opacity={0.85}/>
        <rect x={1198} y={330} width={59} height={18} fill={C.depl} opacity={0.5}/>
        <rect x={1140} y={300} width={130} height={22} fill={C.gate}/>
        <rect x={1140} y={322} width={130} height={8} fill={C.ox}/>
        {/* 电场从漏极伸向沟道 */}
        <line x1={1252} y1={378} x2={1200} y2={352} stroke={PAL.bad} strokeWidth={3} strokeDasharray="7 5"/>
        <path d="M1200,352 l15,1 l-5,11 z" fill={PAL.bad}/>
        <text x={1205} y={420} fill={PAL.bad} fontSize={16} textAnchor="middle" fontFamily="Consolas,monospace">
          沟道只剩一半
        </text>
      </g>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={960} y={620} fill={PAL.ink} fontSize={21} textAnchor="middle">
          阈值下降，关不断
        </text>
      </g>

      <g opacity={p(f, beats[5] + 2, 16)}>
        <text x={420} y={720} fill={PAL.dim} fontSize={21} textAnchor="middle">平面</text>
        <text x={760} y={720} fill={PAL.dim} fontSize={21} textAnchor="middle">鳍式（FinFET）</text>
        <text x={1200} y={720} fill={PAL.ok} fontSize={21} textAnchor="middle">环绕栅极（GAA）</text>
      </g>
    </Fx>
  );
};

/* ============================================================ 14 CMOS */
export const S14: React.FC<SP> = ({f, beats, t, start, end}) => {
  /* n3（低电平）：上管开、下管关；n4（高电平）：反转 */
  const low = beats[2] !== undefined && f >= beats[2] && (beats[3] === undefined || f < beats[3]);
  const hi = !low;

  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="14 · 互补" main="一个开，另一个就关"/>

      {/* PMOS 上、NMOS 下，栅极连一起 */}
      <g opacity={p(f, beats[1] + 2, 16)}>
        {/* PMOS（简化符号）*/}
        <rect x={700} y={300} width={180} height={80} rx={8} fill="rgba(232,69,92,0.2)" stroke={C.h} strokeWidth={2}/>
        <text x={790} y={350} fill={C.h} fontSize={22} textAnchor="middle" fontFamily={M}>PMOS</text>
        {/* 电源轨 */}
        <line x1={560} y1={260} x2={1360} y2={260} stroke={PAL.depl} strokeWidth={3}/>
        <text x={1400} y={268} fill={PAL.depl} fontSize={20} fontFamily={M}>V_DD</text>
        <line x1={790} y1={260} x2={790} y2={300} stroke={PAL.depl} strokeWidth={2.5}/>
        {/* 地 */}
        <line x1={560} y1={620} x2={1360} y2={620} stroke={PAL.dim} strokeWidth={3}/>
        <text x={1400} y={628} fill={PAL.dim} fontSize={20} fontFamily={M}>GND</text>
        <line x1={790} y1={540} x2={790} y2={620} stroke={PAL.dim} strokeWidth={2.5}/>

        {/* NMOS */}
        <rect x={700} y={460} width={180} height={80} rx={8} fill="rgba(29,106,140,0.25)" stroke={C.nplus} strokeWidth={2}/>
        <text x={790} y={510} fill={C.nplus} fontSize={22} textAnchor="middle" fontFamily={M}>NMOS</text>

        {/* 栅极连线（共用） */}
        <line x1={700} y1={340} x2={640} y2={340} stroke={PAL.ink} strokeWidth={2.5}/>
        <line x1={640} y1={340} x2={640} y2={500} stroke={PAL.ink} strokeWidth={2.5}/>
        <line x1={640} y1={500} x2={700} y2={500} stroke={PAL.ink} strokeWidth={2.5}/>
        <text x={610} y={424} fill={PAL.ink} fontSize={21} textAnchor="end" fontFamily={M}>V_IN</text>

        {/* 输出 */}
        <line x1={880} y1={400} x2={1050} y2={400} stroke={PAL.ink} strokeWidth={2.5}/>
        <text x={1070} y={408} fill={PAL.ink} fontSize={21} fontFamily={M}>V_OUT</text>
        <line x1={880} y1={340} x2={880} y2={460} stroke={PAL.ink} strokeWidth={2.5}/>

        {/* 状态指示 */}
        <circle cx={790} cy={340} r={9} fill={hi ? PAL.dim : PAL.ok}/>
        <circle cx={790} cy={500} r={9} fill={hi ? PAL.ok : PAL.dim}/>
        <text x={830} y={286} fill={hi ? PAL.dim : PAL.ok} fontSize={20} fontFamily={M}>
          {hi ? "关" : "开"}
        </text>
        <text x={830} y={596} fill={hi ? PAL.ok : PAL.dim} fontSize={20} fontFamily={M}>
          {hi ? "开" : "关"}
        </text>
      </g>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={960} y={740} fill={PAL.ok} fontSize={24} textAnchor="middle" fontWeight="700">
          稳态时总有一个关着 → 不耗静态电流
        </text>
      </g>
    </Fx>
  );
};

/* ============================================================ 15 为什么 */
export const S15: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="15 · 为什么" main="数字电路为什么全给了它"/>

      <Panel x={180} y={340} w={900} op={p(f, beats[1] + 2, 16)}
        items={[
          {k: "① 栅极不流电流", v: "驱动功耗可以很小", c: PAL.ok},
          {k: "② 稳态不耗电", v: "只有翻转那一下耗", c: PAL.ok},
          {k: "③ 结构简单、能做小", v: "一个晶体管只有几十个纳米", c: PAL.ok},
        ]}/>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <rect x={1150} y={400} width={620} height={200} rx={12}
          fill="rgba(232,69,92,0.08)" stroke={C.h} strokeWidth={1.6}/>
        <text x={1460} y={460} fill={C.h} fontSize={21} textAnchor="middle">BJT 做不到这么小</text>
        <text x={1460} y={510} fill={PAL.dim} fontSize={20} textAnchor="middle">必须靠电流驱动</text>
        <text x={1460} y={556} fill={PAL.dim} fontSize={20} textAnchor="middle">而且需要隔离</text>
      </g>

      <text x={700} y={790} fill={PAL.ink} fontSize={22} textAnchor="middle" opacity={p(f, beats[5] + 2, 16)}>
        今天几百亿个晶体管，几乎全是 MOS
      </text>

      <Mini op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 16 对比 */
export const S16: React.FC<SP> = ({f, beats, t, start, end}) => {
  const rows: [string, string, string][] = [
    ["控制量", "电流 I_B", "电压 V_GS"],
    ["载流子", "两种（双极）", "一种（单极）"],
    ["输入端", "正偏 PN 结", "绝缘栅电容"],
    ["输入阻抗", "低", "极高"],
    ["增益指标", "β = I_C/I_B", "g_m = ∂I_D/∂V_GS"],
    ["静态功耗", "导通就耗电", "只在翻转时耗电"],
  ];
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="16 · 对比" main="摆在一起看"/>

      <g opacity={p(f, beats[0] + 6, 16)}>
        <text x={700} y={290} fill={PAL.dim} fontSize={20} textAnchor="end" fontFamily={M}>对比项</text>
        <text x={900} y={290} fill={C.h} fontSize={24} textAnchor="middle" fontWeight="700">BJT</text>
        <text x={1250} y={290} fill={C.nplus} fontSize={24} textAnchor="middle" fontWeight="700">MOS</text>
        <line x1={380} y1={314} x2={1440} y2={314} stroke={PAL.depl} strokeWidth={1.6} opacity={0.45}/>
      </g>

      <Mini op={p(f, beats[0] + 8, 20)}/>

      {rows.map(([k, a, b], i) => {
        const y = 386 + i * 78;
        return (
          <g key={i} opacity={p(f, beats[Math.min(5, 1 + Math.floor(i / 1.5))] + 2, 16)}>
            {i % 2 === 1 && <rect x={380} y={y - 28} width={1060} height={62} rx={6} fill="rgba(255,255,255,0.03)"/>}
            <text x={700} y={y + 8} fill={PAL.dim} fontSize={21} textAnchor="end">{k}</text>
            <text x={900} y={y + 8} fill={C.h} fontSize={20} textAnchor="middle">{a}</text>
            <text x={1250} y={y + 8} fill={C.nplus} fontSize={20} textAnchor="middle">{b}</text>
          </g>
        );
      })}
    </Fx>
  );
};

/* ============================================================ 17 功率 */
export const S17: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="17 · 边界" main="但 MOS 也不是全能"/>

      <Panel x={180} y={340} w={880} op={p(f, beats[1] + 2, 16)}
        items={[
          {k: "跨导小", v: "同样电流下，放大能力不如 BJT", c: C.h},
          {k: "噪声大", v: "尤其低频 1/f 噪声", c: C.h},
          {k: "所以这些地方还在用 BJT", v: "高精度模拟前端、射频、超高速", c: PAL.dim},
        ]}/>

      <g opacity={p(f, beats[4] + 2, 16)}>
        <rect x={1150} y={400} width={620} height={210} rx={12}
          fill="rgba(255,209,102,0.07)" stroke={PAL.depl} strokeWidth={1.6}/>
        <text x={1460} y={456} fill={PAL.depl} fontSize={21} textAnchor="middle">折中方案：IGBT</text>
        <text x={1460} y={506} fill={PAL.dim} fontSize={20} textAnchor="middle">输入端像 MOS（电压控制）</text>
        <text x={1460} y={548} fill={PAL.dim} fontSize={20} textAnchor="middle">输出端像 BJT（大电流低损耗）</text>
        <text x={1460} y={588} fill={PAL.ok} fontSize={17} textAnchor="middle">绝缘栅双极晶体管</text>
      </g>

      <text x={700} y={790} fill={PAL.ink} fontSize={21} textAnchor="middle" opacity={p(f, beats[5] + 2, 16)}>
        各取所长，才是工程上的常态
      </text>

      <Mini op={p(f, beats[0] + 8, 20)}/>
    </Fx>
  );
};

/* ============================================================ 18 收束 */
export const S18: React.FC<SP> = ({f, beats, t, start, end}) => {
  return (
    <Fx t={t} start={start} end={end}>
      <Title op={p(f, beats[0], 14)} kicker="18 · 收束" main="秘密就在那层氧化物上"/>

      <MOS2D inv={0.85} op={{sub: 0.85}}/>
      <g opacity={p(f, beats[1] + 2, 16)}>
        <SideMark y={Y.oxTop + 11} text="因为不导电，才能只用电场控制" color={C.ox}/>
      </g>

      <g opacity={p(f, beats[3] + 2, 16)}>
        <text x={CX} y={180} fill={PAL.ink} fontSize={22} textAnchor="middle">
          电场 → 反型层 → 沟道 → 电流
        </text>
      </g>
      <g opacity={p(f, beats[4] + 2, 16)}>
        <text x={CX} y={Y.sdBot + 120} fill={PAL.ok} fontSize={21} textAnchor="middle">
          一条靠电压变出来的通道
        </text>
      </g>
    </Fx>
  );
};

const SideMark: React.FC<{y: number; text: string; color: string}> = ({y, text, color}) => (
  <g>
    <line x1={X.gateR + 30} y1={y} x2={1800} y2={y} stroke={color} strokeWidth={1.3} strokeDasharray="5 4" opacity={0.75}/>
    <circle cx={X.gateR + 30} cy={y} r={3} fill={color}/>
    <text x={1800} y={y + 7} fill={color} fontSize={20} textAnchor="end" fontFamily={M}
      stroke="#060910" strokeWidth={5} paintOrder="stroke">{text}</text>
  </g>
);

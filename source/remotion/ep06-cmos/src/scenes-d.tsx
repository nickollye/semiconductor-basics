import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {DeviceMini} from "./DeviceMini";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {SP, Note} from "./scenes-a";

/* ============================================================
   16 Dennard 缩放
   ============================================================ */
export const P16: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[3] + 2, 20);
  const shrink = eio(seg(f, beats[3] + 8, 60));

  const Dev: React.FC<{cx: number; s: number; op: number; label: string}> = ({cx, s, op, label}) => (
    <g opacity={op} transform={`translate(${cx},${560}) scale(${s})`}>
      <rect x={-160} y={-40} width={320} height={140} rx={3} fill="url(#gSub)"/>
      <rect x={-160} y={-40} width={320} height={140} fill="url(#lat)"/>
      <rect x={-160} y={-40} width={86} height={48} fill="url(#gNp)"/>
      <rect x={74} y={-40} width={86} height={48} fill="url(#gNp)"/>
      <rect x={-74} y={-40} width={148} height={13} fill="#9fe8ff" opacity={0.9}/>
      <rect x={-96} y={-68} width={192} height={9} fill="url(#gOx)" opacity={0.85}/>
      <rect x={-84} y={-104} width={168} height={32} rx={3} fill="url(#gGate)"/>
      <rect x={-76} y={-98} width={152} height={5} rx={2.5} fill="#fff" opacity={0.35}/>
      <text x={0} y={132} fill={PAL.dim} fontSize={21} textAnchor="middle" fillOpacity={0.9}>{label}</text>
    </g>
  );

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="16 · 缩放" main="所有尺寸同比例缩，电场不变"/>

      <Dev cx={480} s={1.0} op={Math.min(1, k1 * 2)} label="现在"/>
      <Dev cx={1440} s={1.0 - 0.42 * shrink} op={Math.min(1, k2 * 2)} label="缩小后"/>

      <g opacity={Math.min(1, k2 * 2)}>
        <text x={960} y={400} fill={PAL.depl} fontSize={44} textAnchor="middle">→</text>
        <text x={960} y={440} fill={PAL.dim} fontSize={19} textAnchor="middle">÷ κ</text>
      </g>

      {/* 缩放表 */}
      <g opacity={Math.min(1, seg(f, beats[4] + 2, 18) * 2)} fontFamily={F}>
        <rect x={300} y={720} width={1320} height={130} rx={12}
          fill="rgba(94,230,168,0.06)" stroke={PAL.ok} strokeWidth={1.4}/>
        {[
          [<>尺寸 L / W / {subText("t_ox")}</>, "÷ κ"],
          [<>电压 {subText("V_DD")} / {subText("V_T")}</>, "÷ κ"],
          [<>掺杂 {subText("N_A")}</>, "× κ"],
          ["功耗密度", "不变"],
        ].map(([a, b], i) => (
          <g key={i}>
            <text x={370 + i * 330} y={770} fill={PAL.dim} fontSize={19}>{typeof a === "string" ? <>{subText(a)}</> : a}</text>
            <text x={370 + i * 330} y={812} fill={i === 3 ? PAL.ok : PAL.depl} fontSize={26}
              fontWeight={700} fontFamily={MONO}>{b}</text>
          </g>
        ))}
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="缩放"/>
    </g>
  );
};

/* ============================================================
   17 缩放失效
   ============================================================ */
export const P17: React.FC<SP> = ({f, beats}) => {
  const X0 = 260, X1 = 1060, YB = 740, YT = 300;
  const d1 = seg(f, beats[1] + 2, 40);
  const d2 = seg(f, beats[2] + 2, 30);
  const mark = seg(f, beats[3] + 2, 18);

  /* V_DD：1990→2005 降，之后平 */
  const vdd = `M${X0},${YT + 40} Q${X0 + 300},${YT + 160} ${X0 + 420},${YT + 300} L${X1},${YT + 316}`;
  /* V_T：更早平 */
  const vt = `M${X0},${YT + 200} Q${X0 + 260},${YT + 300} ${X0 + 420},${YT + 372} L${X1},${YT + 384}`;

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="17 · 失效" main="2005 年之后，电压不再降"/>

      <g opacity={seg(f, beats[0] + 4, 12)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#6b7d9c" strokeWidth={2.2}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#6b7d9c" strokeWidth={2.2}/>
        <text x={X0 - 14} y={YT - 12} fill={PAL.dim} fontSize={20} textAnchor="end">电压</text>
        <text x={X1 + 6} y={YB + 56} fill={PAL.dim} fontSize={20} textAnchor="end">年份</text>
        {["1990", "1995", "2000", "2005", "2010", "2016"].map((y, i) => (
          <text key={y} x={X0 + i * 160} y={YB + 28} fill={PAL.dim} fontSize={17} textAnchor="middle">{y}</text>
        ))}
      </g>

      <path d={vdd} fill="none" stroke={PAL.bad} strokeWidth={3.6}
        strokeDasharray={1400} strokeDashoffset={1400 * (1 - eo(d1))}/>
      <path d={vt} fill="none" stroke={PAL.ok} strokeWidth={3} strokeDasharray="9 6"
        strokeDashoffset={1400 * (1 - eo(d2))} strokeDasharray={1400}/>

      <g opacity={Math.min(1, mark * 2)}>
        <line x1={X0 + 640} y1={YT} x2={X0 + 640} y2={YB} stroke={PAL.depl} strokeWidth={2} strokeDasharray="7 5"/>
        <text x={X0 + 656} y={YT + 40} fill={PAL.depl} fontSize={21} fontWeight={700}>Dennard 缩放失效</text>
        <text x={X0 + 656} y={YT + 68} fill={PAL.dim} fontSize={18}>漏电压不住了</text>
      </g>

      <g opacity={Math.min(1, seg(f, beats[5] + 2, 18) * 2)}>
        <text x={X1 - 20} y={YT + 380} fill={PAL.bad} fontSize={20} textAnchor="end">{subText("V_DD")} ≈ 1.0 V（停住）</text>
        <text x={X1 - 20} y={YT + 424} fill={PAL.ok} fontSize={20} textAnchor="end">{subText("V_T")} ≈ 0.25 V（停住）</text>
      </g>

      <Note text="从那以后，功耗密度开始上升 —— 这就是功耗墙" k={seg(f, beats[6] + 2, 18)} color={PAL.bad} w={900}/>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="失效"/>
    </g>
  );
};

/* ============================================================
   18 短沟道
   ============================================================ */
export const P18: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[2] + 2, 18);
  const k3 = seg(f, beats[4] + 2, 18);
  const k4 = seg(f, beats[5] + 2, 18);

  const Card: React.FC<{x: number; title: string; sub: string; op: number; children: React.ReactNode}> =
    ({x, title, sub, op, children}) => (
      <g opacity={op}>
        <rect x={x - 260} y={300} width={520} height={400} rx={12}
          fill="rgba(255,255,255,0.035)" stroke="rgba(120,170,230,0.25)" strokeWidth={1.3}/>
        <text x={x} y={346} fill={PAL.ink} fontSize={23} textAnchor="middle" fontWeight={700}>{title}</text>
        <text x={x} y={378} fill={PAL.dim} fontSize={18} textAnchor="middle">{sub}</text>
        {children}
      </g>
    );

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="18 · 短沟道" main="沟道一短，栅极就管不住"/>

      {/* 卡 1：阈值滚降 */}
      <Card x={380} title="① 阈值滚降" sub="源漏耗尽区抢走电荷" op={Math.min(1, k1 * 2)}>
        <rect x={280} y={440} width={200} height={110} fill="url(#gSub)"/>
        <rect x={280} y={440} width={200} height={110} fill="url(#lat)"/>
        <rect x={330} y={440} width={100} height={42} fill="url(#gNp)" opacity={0.55}/>
        <rect x={392} y={440} width={8} height={22} fill="#9fe8ff"/>
        <text x={380} y={590} fill={PAL.bad} fontSize={18} textAnchor="middle">{subText("V_T")} 下降</text>
        <path d="M366,470 L394,470" stroke={PAL.bad} strokeWidth={2} markerEnd=""/>
      </Card>

      {/* 卡 2：DIBL */}
      <Card x={960} title="② 漏致势垒降低" sub="漏压拉低源端势垒" op={Math.min(1, k2 * 2)}>
        <path d="M760,530 Q840,530 880,490 Q920,450 980,450" fill="none" stroke={PAL.depl} strokeWidth={2.6}/>
        <line x1={880} y1={420} x2={880} y2={470} stroke={PAL.bad} strokeWidth={2} strokeDasharray="5 4"/>
        <text x={960} y={592} fill={PAL.bad} fontSize={18} textAnchor="middle">{subText("DIBL")} 30–100 mV/V</text>
      </Card>

      {/* 卡 3：速度饱和 */}
      <Card x={1540} title="③ 速度饱和" sub="载流子撞到速度上限" op={Math.min(1, k3 * 2)}>
        <line x1={1350} y1={530} x2={1720} y2={530} stroke="#6b7d9c" strokeWidth={2}/>
        <polyline points="1350,530 1470,470 1560,448 1720,444" fill="none" stroke={PAL.depl} strokeWidth={3}/>
        <line x1={1560} y1={444} x2={1720} y2={444} stroke={PAL.bad} strokeWidth={2} strokeDasharray="6 4"/>
        <text x={1540} y={590} fill={PAL.bad} fontSize={18} textAnchor="middle">v → {subText("v_sat")}</text>
      </Card>

      <g opacity={Math.min(1, k4 * 2)}>
        <rect x={380} y={740} width={1160} height={80} rx={12}
          fill="rgba(255,209,102,0.08)" stroke={PAL.depl} strokeWidth={1.4}/>
        <text x={960} y={790} fill={PAL.depl} fontSize={23} textAnchor="middle">
          结果：先进工艺的电流不再按平方律，接近线性
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="短沟道"/>
    </g>
  );
};

/* ============================================================
   19 亚阈值摆幅极限
   ============================================================ */
export const P19: React.FC<SP> = ({f, beats}) => {
  const X0 = 260, X1 = 1020, YB = 740, YT = 300;
  const draw = seg(f, beats[1] + 2, 44);
  const k3 = seg(f, beats[3] + 2, 18);

  /* 半对数：亚阈值段是直线，之后拐弯 */
  const pts: string[] = [];
  const N = 70;
  for (let i = 0; i <= N * draw; i++) {
    const v = i / N;
    const logI = v < 0.55 ? v / 0.55 * 0.85 : 0.85 + (1 - Math.exp(-(v - 0.55) * 6)) * 0.12;
    pts.push(`${X0 + v * (X1 - X0)},${YB - logI * (YB - YT)}`);
  }

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="19 · 亚阈值极限" main="60 mV 一个数量级，降不下去"/>

      <g opacity={seg(f, beats[0] + 4, 12)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#6b7d9c" strokeWidth={2.2}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#6b7d9c" strokeWidth={2.2}/>
        <text x={X1 + 14} y={YB + 8} fill={PAL.dim} fontSize={20} fontFamily={MONO}>{subText("V_GS")}</text>
        <text x={X0 - 14} y={YT - 12} fill={PAL.dim} fontSize={20} textAnchor="end" fontFamily={MONO}>log {subText("I_D")}</text>
      </g>

      <polyline points={pts.join(" ")} fill="none" stroke={PAL.n} strokeWidth={4.4}
        filter="url(#glowS)" strokeLinecap="round"/>

      {/* 亚阈值区标注 */}
      <g opacity={seg(f, beats[2] + 2, 16)}>
        <rect x={X0} y={YT} width={(X1 - X0) * 0.55} height={YB - YT} fill={PAL.n} opacity={0.05}/>
        <text x={X0 + 140} y={YT + 40} fill={PAL.n} fontSize={21}>亚阈值区</text>
        <text x={X0 + 140} y={YT + 66} fill={PAL.dim} fontSize={18}>直线段斜率 = SS</text>

        {/* 斜率标注 */}
        <line x1={X0 + 140} y1={YB - 120} x2={X0 + 300} y2={YB - 300}
          stroke={PAL.depl} strokeWidth={2} strokeDasharray="7 5"/>
        <text x={X0 + 320} y={YB - 310} fill={PAL.depl} fontSize={20} fontFamily={MONO}>60 mV/dec</text>
      </g>

      {/* 右侧说明 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1080} y={340} width={700} height={250} rx={12}
          fill="rgba(94,230,168,0.06)" stroke={PAL.ok} strokeWidth={1.4}/>
        <text x={1430} y={390} fill={PAL.ok} fontSize={23} textAnchor="middle" fontWeight={700}>
          这不是工艺问题，是热力学限制
        </text>
        <text x={1430} y={440} fill={PAL.dim} fontSize={20} textAnchor="middle">SS = (kT/q)·ln10·(1 + {subText("C_dep")}/{subText("C_ox")})</text>
        <text x={1430} y={490} fill={PAL.dim} fontSize={20} textAnchor="middle">
          室温下 kT/q = 25.9 mV，乘 ln10 = 59.5 mV
        </text>
        <text x={1430} y={548} fill={PAL.depl} fontSize={20} textAnchor="middle">
          所以电源电压降不到 0.5 V
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-off" label="亚阈值"/>
    </g>
  );
};

/* ============================================================
   21 收束
   ============================================================ */
export const P21: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[3] + 2, 18);
  const k3 = seg(f, beats[4] + 2, 18);
  const k4 = seg(f, beats[5] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="21 · 收束" main="所有结构创新，都在做同一件事"/>

      {/* 中心：MOS 剖面小图 */}
      <g opacity={Math.min(1, k1 * 2)} transform="translate(960,470) scale(1.3)">
        <rect x={-150} y={0} width={300} height={120} rx={3} fill="url(#gSub)"/>
        <rect x={-150} y={0} width={300} height={120} fill="url(#lat)"/>
        <rect x={-150} y={0} width={80} height={44} fill="url(#gNp)"/>
        <rect x={70} y={0} width={80} height={44} fill="url(#gNp)"/>
        <rect x={-70} y={0} width={140} height={14} fill="#9fe8ff" opacity={0.9}/>
        <rect x={-88} y={-26} width={176} height={8} fill="url(#gOx)" opacity={0.85}/>
        <rect x={-76} y={-60} width={152} height={30} rx={3} fill="url(#gGate)"/>
        <rect x={-68} y={-54} width={136} height={5} rx={2.5} fill="#fff" opacity={0.35}/>
      </g>

      {/* 三条结论 */}
      {[
        ["好处", "互补的两只管子 → 稳态无直通电流", PAL.ok],
        ["代价", "PMOS 天生弱 → 占面积、拖慢 NOR", PAL.depl],
        ["问题", "沟道一短 → 漏电、短沟道效应", PAL.bad],
      ].map(([t, s, c], i) => (
        <g key={i} opacity={Math.min(1, seg(f, beats[2] + i * 8, 16) * 2)}>
          <rect x={300 + i * 440} y={640} width={400} height={92} rx={10}
            fill="rgba(255,255,255,0.035)" stroke={c as string} strokeWidth={1.4}/>
          <text x={330 + i * 440} y={678} fill={c as string} fontSize={20} fontWeight={700}>{t}</text>
          <text x={330 + i * 440} y={708} fill={PAL.dim} fontSize={18}>{s}</text>
        </g>
      ))}

      <g opacity={Math.min(1, k4 * 2)}>
        <text x={960} y={800} fill={PAL.ink} fontSize={26} textAnchor="middle" fontWeight={700}>
          平面 → 鳍式 → 环绕，控制面从 1 面变成 4 面
        </text>
      </g>
    </g>
  );
};

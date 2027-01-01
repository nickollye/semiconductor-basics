import React from "react";
import {PAL, F, MONO, Title, Arrow, p, ease, clamp01} from "./world";

export type SP2 = {f: number; beats: number[]; t: number};

const COLOR_EMIT = "#4fc3f7";
const COLOR_BASE = "#e8455c";
const COLOR_COL = "#1d6a8c";


/* 统一坐标轴 */
const Axes: React.FC<{
  x0: number; y0: number; x1: number; y1: number;
  xl: string; yl: string; op?: number;
}> = ({x0, y0, x1, y1, xl, yl, op = 1}) => (
  <g opacity={op}>
    <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={PAL.faint} strokeWidth={2}/>
    <line x1={x0} y1={y0} x2={x0} y2={y1} stroke={PAL.faint} strokeWidth={2}/>
    <text x={x1 + 12} y={y0 + 8} fill={PAL.dim} fontSize={21} fontFamily={MONO}>{xl}</text>
    <text x={x0 - 14} y={y1 + 8} fill={PAL.dim} fontSize={21} textAnchor="end" fontFamily={MONO}>{yl}</text>
  </g>
);

/* ============================================================
   09 能带：驼峰
   ============================================================ */
export const T09: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 18));
  const draw = p(f, beats[1] + 2, 30);

  const x0 = 240, x1 = 1680;
  const eY = (x: number) => {
    if (x < 720) return 520 - ((x - x0) / 480) * 60;          // 抬升
    if (x < 1080) return 460;                                  // 平
    return 460 + 240 * Math.min(1, (x - 1080) / 96);           // 陡降
  };
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 16) pts.push(`${x},${eY(x)}`);

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="09 · 能带" main="一个小台阶，一道悬崖"/>

      <g opacity={draw}>
        <polyline points={pts.join(" ")} fill="none" stroke={PAL.n} strokeWidth={5}/>
        <text x={250} y={500} fill={PAL.n} fontSize={22} textAnchor="end" fontFamily={MONO}>E_C</text>
      </g>

      <g opacity={s[1]}>
        <text x={450} y={360} fill={PAL.depl} fontSize={22} textAnchor="middle">正偏 · 只剩 0.2 eV</text>
        <Arrow x1={450} y1={386} x2={450} y2={452} color={PAL.depl} w={2.4}/>
      </g>

      <g opacity={s[2]}>
        <text x={1330} y={360} fill={PAL.bad} fontSize={22} textAnchor="middle">反偏 · 几 eV 的悬崖</text>
        <Arrow x1={1330} y1={386} x2={1330} y2={500} color={PAL.bad} w={2.4}/>
      </g>

      <g opacity={s[3]}>
        <text x={900} y={560} fill={PAL.ok} fontSize={24} textAnchor="middle">基区没有电场</text>
        <text x={900} y={598} fill={PAL.dim} fontSize={20} textAnchor="middle">电子靠浓度差扩散过去</text>
      </g>

      {s[3] > 0 && [0, 1, 2, 3, 4].map((i) => {
        const k = (f * 0.012 + i * 0.19) % 1;
        const x = x0 + 260 + k * 980;
        return <circle key={i} cx={x} cy={eY(x) - 26} r={8} fill={PAL.n} opacity={0.9}/>;
      })}
    </g>
  );
};

/* ============================================================
   10 β 公式
   ============================================================ */
export const T10: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 18));
  const a = 0.99 + 0.005 * p(f, beats[3] + 2, 40);

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="10 · 增益" main="α 差一点，β 翻一倍"/>
      <text x={960} y={330} fill={PAL.ink} fontSize={46} textAnchor="middle" fontFamily={MONO}
        opacity={s[1]}>β = α / (1 − α)</text>

      <g opacity={s[2]}>
        <text x={620} y={520} fill={PAL.dim} fontSize={26} textAnchor="middle" fontFamily={MONO}>α = 0.99</text>
        <text x={620} y={596} fill={PAL.n} fontSize={52} textAnchor="middle" fontFamily={MONO} fontWeight="800">β = 99</text>
      </g>
      <g opacity={s[2]}>
        <text x={1300} y={520} fill={PAL.dim} fontSize={26} textAnchor="middle" fontFamily={MONO}>α = {a.toFixed(3)}</text>
        <text x={1300} y={596} fill={PAL.ok} fontSize={52} textAnchor="middle" fontFamily={MONO} fontWeight="800">
          β = {Math.round(a / (1 - a))}
        </text>
      </g>
      <line x1={820} y1={430} x2={820} y2={640} stroke={PAL.faint} strokeWidth={2} opacity={s[2]}/>

      <text x={960} y={760} fill={PAL.ink} fontSize={26} textAnchor="middle" opacity={s[3]}>
        α 越接近 1，β 越大 —— 所以基区要薄
      </text>
    </g>
  );
};

/* ============================================================
   11 三种组态
   ============================================================ */
export const T11: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 16));

  const Card = ({x, name, spec, color, op}: any) => (
    <g opacity={op}>
      <rect x={x} y={380} width={480} height={330} rx={14}
        fill="rgba(255,255,255,0.025)" stroke={color} strokeWidth={1.6}/>
      <text x={x + 240} y={442} fill={color} fontSize={30} textAnchor="middle" fontWeight="700">{name}</text>
      <text x={x + 240} y={494} fill={PAL.dim} fontSize={22} textAnchor="middle" fontFamily={MONO}>{spec}</text>
      <g transform={`translate(${x + 240},${600})`}>
        <line x1={-70} y1={-44} x2={-70} y2={44} stroke={PAL.ink} strokeWidth={6}/>
        <line x1={-70} y1={0} x2={6} y2={-48} stroke={PAL.ink} strokeWidth={4}/>
        <line x1={-70} y1={0} x2={6} y2={48} stroke={PAL.ink} strokeWidth={4}/>
        <line x1={6} y1={-48} x2={6} y2={-88} stroke={PAL.ink} strokeWidth={4}/>
        <line x1={6} y1={48} x2={6} y2={88} stroke={PAL.ink} strokeWidth={4}/>
        <circle cx={6} cy={48} r={9} fill={PAL.bg} stroke={PAL.ink} strokeWidth={2}/>
      </g>
    </g>
  );

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="11 · 组态" main="三个脚，三种接法"/>
      <Card x={100} name="共射 CE" spec="A_v↑  A_i↑" color={PAL.ok} op={s[1]}/>
      <Card x={720} name="共基 CB" spec="A_i<1  带宽高" color={PAL.n} op={s[2]}/>
      <Card x={1340} name="共集 CC" spec="A_v≈1  A_i↑" color={PAL.depl} op={s[3]}/>
      <text x={960} y={800} fill={PAL.ink} fontSize={25} textAnchor="middle" opacity={s[3]}>
        同一个管子，区别只在于哪个极是公共端
      </text>
    </g>
  );
};

/* ============================================================
   12 输入特性
   ============================================================ */
export const T12: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 16));
  const draw = p(f, beats[1] + 2, 32);
  const x0 = 400, x1 = 1420, yb = 780, yt = 320;

  const pts: string[] = [];
  for (let v = 0; v <= 1; v += 0.02) {
    const x = x0 + v * (x1 - x0);
    const y = yb - 420 * Math.pow(Math.max(0, v - 0.32) / 0.68, 2.6);
    pts.push(`${x},${y}`);
  }

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="12 · 输入" main="输入就是一个正偏的结"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_BE" yl="I_B" op={s[1]}/>
      <polyline points={pts.join(" ")} fill="none" stroke={PAL.depl} strokeWidth={5} opacity={draw}/>
      <g opacity={s[2]}>
        <line x1={x0 + 0.32 * (x1 - x0)} y1={yb} x2={x0 + 0.32 * (x1 - x0)} y2={yb - 46}
          stroke={PAL.ink} strokeWidth={2} strokeDasharray="6 6"/>
        <text x={x0 + 0.32 * (x1 - x0) + 16} y={yb - 20} fill={PAL.ink} fontSize={21} fontFamily={MONO}>0.7 V</text>
        <text x={960} y={880} fill={PAL.dim} fontSize={24} textAnchor="middle">
          和二极管很像 —— 所以要持续吃电流
        </text>
      </g>
    </g>
  );
};

/* ============================================================
   13 输出特性
   ============================================================ */
export const T13: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 18));
  const x0 = 380, x1 = 1560, yb = 800, yt = 300;

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="13 · 输出" main="一族曲线，三个区"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_CE" yl="I_C" op={s[1]}/>

      {[0.3, 0.5, 0.7, 0.9].map((lv, i) => {
        const h = 130 + lv * 400;
        const d = `M${x0},${yb} Q${x0 + 60},${yb - h * 0.85} ${x0 + 150},${yb - h} L${x1},${yb - h - 30}`;
        return <path key={i} d={d} fill="none" stroke={PAL.n} strokeWidth={3.4}
          opacity={s[2] * (0.5 + i * 0.16)}/>;
      })}

      <g opacity={s[2]}>
        <text x={x0 + 30} y={yt + 44} fill={PAL.depl} fontSize={21}>饱和区</text>
        <text x={x0 + 540} y={yt + 44} fill={PAL.ok} fontSize={21}>放大区</text>
        <text x={x0 + 30} y={yb - 24} fill={PAL.dim} fontSize={19}>截止区</text>
      </g>
    </g>
  );
};

/* ============================================================
   14 开关
   ============================================================ */
export const T14: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2].map((i) => p(f, beats[i] + 2, 18));
  const x0 = 400, x1 = 1460, yb = 790, yt = 330;

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="14 · 开关" main="推到两个极端"/>
      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_CE" yl="I_C" op={s[1]}/>

      <line x1={x0 + 40} y1={yt + 50} x2={x1 - 60} y2={yb - 24}
        stroke={PAL.depl} strokeWidth={3} strokeDasharray="10 8" opacity={s[1]}/>
      <text x={x0 + 80} y={yt + 36} fill={PAL.depl} fontSize={19} fontFamily={MONO} opacity={s[1]}>负载线</text>

      <g opacity={s[2]}>
        <circle cx={x0 + 70} cy={yb - 50} r={11} fill={PAL.ok}/>
        <text x={x0 + 94} y={yb - 42} fill={PAL.ok} fontSize={21}>导通 · 0.2 V</text>
        <circle cx={x1 - 96} cy={yt + 70} r={11} fill={PAL.dim}/>
        <text x={x1 - 118} y={yt + 108} fill={PAL.dim} fontSize={21} textAnchor="end">关断</text>
      </g>

      <text x={960} y={880} fill={PAL.dim} fontSize={24} textAnchor="middle" opacity={s[2]}>
        中间不能停 —— 而且导通时基极一直在耗电
      </text>
    </g>
  );
};

/* ============================================================
   15 厄利
   ============================================================ */
export const T15: React.FC<SP2> = ({f, beats}) => {
  const s = [0, 1, 2, 3].map((i) => p(f, beats[i] + 2, 18));
  const x0 = 400, x1 = 1560, yb = 800, yt = 300;

  /* 一族曲线：每条都微微上翘；同一 I_B 下，V_CE 越大电流越大 */
  const curves = [0.30, 0.50, 0.70, 0.90];

  return (
    <g fontFamily={F}>
      <Title op={s[0]} kicker="15 · 厄利" main="曲线为什么不水平"/>

      <Axes x0={x0} y0={yb} x1={x1} y1={yt} xl="V_CE" yl="I_C" op={s[0]}/>

      {/* 曲线族 */}
      {curves.map((lv, i) => {
        const y0c = yb - (140 + lv * 480);
        const y1c = y0c - 56;               // 往右上微微上翘
        const xa = x0 + 150;
        const d = `M${x0},${yb} Q${x0 + 70},${yb - (yb - y0c) * 0.82} ${xa},${y0c} L${x1},${y1c}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={PAL.n} strokeWidth={3.6}
              opacity={s[1] * (0.45 + i * 0.16)}/>
            {/* 外推虚线 → −V_A */}
            {i === curves.length - 1 && s[2] > 0 && (
              <g opacity={s[2]}>
                <line x1={xa} y1={y0c} x2={x0 - 210} y2={y0c + 34}
                  stroke={PAL.depl} strokeWidth={2.4} strokeDasharray="9 7"/>
                <circle cx={x0 - 210} cy={y0c + 34} r={7} fill={PAL.depl}/>
                <text x={x0 - 218} y={y0c + 66} fill={PAL.depl} fontSize={21}
                  textAnchor="middle" fontFamily={MONO}>−V_A</text>
              </g>
            )}
          </g>
        );
      })}

      <g opacity={s[1]}>
        <text x={x1 - 30} y={yt + 40} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={MONO}>I_B 递增 ↓</text>
      </g>

      <g opacity={s[2]}>
        <text x={x0 + 360} y={yt + 40} fill={PAL.depl} fontSize={21}>放大区：每条都微微上翘</text>
      </g>

      <g opacity={s[3]}>
        <rect x={1120} y={640} width={430} height={132} rx={10}
          fill="rgba(255,209,102,0.08)" stroke={PAL.depl} strokeWidth={1.4}/>
        <text x={1335} y={686} fill={PAL.depl} fontSize={21} textAnchor="middle">反压 ↑ → 耗尽区变宽</text>
        <text x={1335} y={722} fill={PAL.dim} fontSize={19} textAnchor="middle">基区被挤薄一点 → 电流变大</text>
        <text x={1335} y={754} fill={PAL.ok} fontSize={19} textAnchor="middle" fontFamily={MONO}>r_o = V_A / I_C</text>
      </g>
    </g>
  );
};

/* ============================================================
   16 对比
   ============================================================ */
export const T16: React.FC<SP2> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 16);
  const s1 = p(f, beats[1] + 2, 16);
  const s2 = p(f, beats[2] + 2, 18);
  const s3 = p(f, beats[3] + 2, 18);

  const rows: [string, string, string][] = [
    ["载流子", "两种（双极）", "一种（单极）"],
    ["输入端", "正偏 PN 结", "绝缘栅电容"],
    ["驱动的量", "电流", "电压"],
    ["输入阻抗", "低", "极高"],
    ["静态功耗", "导通就耗电", "只在翻转时耗电"],
  ];

  return (
    <g fontFamily={F}>
      <Title op={s0} kicker="16 · 对比" main="两条完全不同的路"/>

      {/* 表头 */}
      <g opacity={s1}>
        <text x={560} y={300} fill={PAL.dim} fontSize={21} fontFamily={MONO}>对比项</text>
        <text x={860} y={300} fill={PAL.p} fontSize={28} textAnchor="middle" fontWeight="700">BJT</text>
        <text x={1300} y={300} fill={PAL.n} fontSize={28} textAnchor="middle" fontWeight="700">MOS</text>
        <line x1={420} y1={326} x2={1520} y2={326} stroke={PAL.depl} strokeWidth={2} opacity={0.6}/>
      </g>

      {/* 表格 */}
      {rows.map(([k, a, b], i) => {
        const y = 400 + i * 88;
        const op = p(f, beats[Math.min(3, 1 + Math.floor(i / 2))] + 2, 16);
        return (
          <g key={i} opacity={op}>
            <rect x={420} y={y - 34} width={1100} height={72} rx={8}
              fill={i % 2 ? "rgba(255,255,255,0.035)" : "transparent"}/>
            <text x={770} y={y + 8} fill={PAL.dim} fontSize={21} textAnchor="end">{k}</text>
            <text x={940} y={y + 8} fill={PAL.p} fontSize={23} textAnchor="middle">{a}</text>
            <text x={1320} y={y + 8} fill={PAL.n} fontSize={23} textAnchor="middle">{b}</text>
          </g>
        );
      })}

      <g opacity={s3}>
        <rect x={560} y={840} width={800} height={76} rx={12}
          fill="rgba(94,230,168,0.08)" stroke={PAL.ok} strokeWidth={1.4}/>
        <text x={960} y={888} fill={PAL.ok} fontSize={24} textAnchor="middle">
          模拟前端还在用 BJT，数字电路全给了 MOS
        </text>
      </g>
    </g>
  );
};


/* ============================================================
   17b 穿通（2D 示意）
   ============================================================ */
export const T17p: React.FC<SP2> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 16);
  /* 从第 4 句开始算进度 */
  const prog = Math.max(0, (f - (beats[3] ?? beats[0])) / 120);

  const X0 = 420, X1 = 1500, MID = 520, BH = 120;   // 基区矩形
  const grow = Math.min(1, prog) * (BH / 2);

  return (
    <g fontFamily={F}>
      <Title op={s0} kicker="17 · 穿通" main="两个耗尽区连成一片"/>

      {/* 发射区（上） */}
      <rect x={X0} y={MID - BH - 90} width={X1 - X0} height={90}
        fill="rgba(79,195,247,0.18)" stroke={COLOR_EMIT} strokeWidth={2}/>
      <text x={X0 + 20} y={MID - BH - 52} fill={COLOR_EMIT} fontSize={22} fontFamily={MONO}>n⁺ 发射区</text>

      {/* 基区（中） */}
      <rect x={X0} y={MID - BH / 2} width={X1 - X0} height={BH}
        fill="rgba(232,69,92,0.16)" stroke={COLOR_BASE} strokeWidth={2}/>
      <text x={X0 + 20} y={MID + 8} fill={COLOR_BASE} fontSize={22} fontFamily={MONO}>p 基区</text>

      {/* 集电区（下） */}
      <rect x={X0} y={MID + BH / 2} width={X1 - X0} height={110}
        fill="rgba(29,106,140,0.2)" stroke={COLOR_COL} strokeWidth={2}/>
      <text x={X0 + 20} y={MID + BH / 2 + 44} fill={COLOR_COL} fontSize={22} fontFamily={MONO}>n 集电区</text>

      {/* 上耗尽区：从集电结往上长 */}
      <rect x={X0 + 2} y={MID + BH / 2 - grow} width={X1 - X0 - 4} height={grow}
        fill="rgba(255,209,102,0.4)"/>
      {/* 下耗尽区：从发射结往下长 */}
      <rect x={X0 + 2} y={MID - BH / 2} width={X1 - X0 - 4} height={grow}
        fill="rgba(255,209,102,0.4)"/>

      {/* 连上时的提示 */}
      {grow >= BH / 2 - 2 && (
        <g>
          <text x={(X0 + X1) / 2} y={MID - BH / 2 - 24} fill={PAL.bad} fontSize={24} textAnchor="middle">
            基区被完全耗尽 —— 失控
          </text>
        </g>
      )}

      <text x={X0} y={MID + BH / 2 + 170} fill={PAL.depl} fontSize={20} fontFamily={MONO}>
        黄色 = 耗尽区，随反压变宽
      </text>
    </g>
  );
};

import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {DeviceViz, CornerDevice} from "./DeviceViz";
import {Note, SP} from "./scenes-v2-a";

/* ============================================================
   16 Dennard 缩放：两张器件对比 + 尺寸标注
   ============================================================ */
export const V16: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 20);
  const k3 = seg(f, beats[3] + 2, 20);

  const shrink = eio(clamp((f - beats[1] - 6) / 70));

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="16 · 缩放" main="所有尺寸同比例缩"/>

      {/* 左：原尺寸 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <DeviceViz x={470} y={330} w={400} mode="nmos" state="on" f={f}/>
        <text x={470} y={280} fill={PAL.dim} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">现在</text>
        <text x={470} y={500} fill={PAL.ink} fontSize={20} textAnchor="middle" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">L, W, tox</text>
      </g>

      {/* 右：缩小后 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <DeviceViz x={1390} y={330 + 80 * (1 - shrink)} w={400 * (0.55 + 0.45 * shrink)}
          mode="nmos" state="on" f={f}/>
        <text x={1390} y={280} fill={PAL.dim} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">缩小后</text>
        <text x={1390} y={500} fill={PAL.pl || PAL.depl} fontSize={20} textAnchor="middle" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">L/κ, W/κ, tox/κ</text>
      </g>

      {/* 中间箭头 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={930} y={330} fill={PAL.depl} fontSize={46} textAnchor="middle">→</text>
        <text x={930} y={378} fill={PAL.dim} fontSize={20} textAnchor="middle" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">÷ κ</text>
      </g>

      {/* 缩放表 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={260} y={620} width={1400} height={132} rx={13}
          fill="rgba(20,32,50,0.82)" stroke={PAL.ok} strokeWidth={1.7}/>
        {[
          ["尺寸 L / W / tox", "÷ κ"],
          ["电压 VDD / VT", "÷ κ"],
          ["掺杂 NA", "× κ"],
          ["功耗密度", "不变"],
        ].map(([a, b], i) => (
          <g key={i}>
            <text x={330 + i * 345} y={668} fill={PAL.dim} fontSize={20}
              stroke="#060910" strokeWidth={5} paintOrder="stroke">{a}</text>
            <text x={330 + i * 345} y={722} fill={i === 3 ? PAL.ok : PAL.depl} fontSize={30}
              fontWeight={800} fontFamily={MONO}
              stroke="#060910" strokeWidth={6} paintOrder="stroke">{b}</text>
          </g>
        ))}
      </g>
    </g>
  );
};

/* ============================================================
   17 缩放失效
   ============================================================ */
export const V17: React.FC<SP> = ({f, beats}) => {
  const X0 = 240, X1 = 1000, YB = 740, YT = 290;
  const d1 = seg(f, beats[1] + 2, 46);
  const d2 = seg(f, beats[2] + 2, 40);
  const mark = seg(f, beats[3] + 2, 18);

  /* 2005 之前降，之后平 */
  const pt = (yr: number) => X0 + ((yr - 1990) / 28) * (X1 - X0);
  const vddPath = `M${pt(1990)},${YT + 30} L${pt(2005)},${YT + 250} L${pt(2018)},${YT + 262}`;
  const vtPath = `M${pt(1990)},${YT + 180} L${pt(2005)},${YT + 336} L${pt(2018)},${YT + 346}`;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="17 · 失效" main="2005 年之后，电压不再降"/>

      <g opacity={seg(f, beats[0] + 4, 14)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#7d8fa8" strokeWidth={2.4}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#7d8fa8" strokeWidth={2.4}/>
        <text x={X0 - 18} y={YT - 16} fill={PAL.dim} fontSize={20} textAnchor="end"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">电压</text>
        <text x={X1 - 4} y={YB + 54} fill={PAL.dim} fontSize={20} textAnchor="end"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">年份</text>
        {[1990, 1995, 2000, 2005, 2010, 2015].map((y) => (
          <text key={y} x={pt(y)} y={YB + 30} fill={PAL.dim} fontSize={20} textAnchor="middle"
            fontFamily={MONO}>{y}</text>
        ))}
      </g>

      <path d={vddPath} fill="none" stroke={PAL.bad} strokeWidth={4}
        strokeDasharray={1200} strokeDashoffset={1200 * (1 - eo(d1))} strokeLinecap="round"/>
      <path d={vtPath} fill="none" stroke={PAL.ok} strokeWidth={3.4}
        strokeDasharray={1200} strokeDashoffset={1200 * (1 - eo(d2))} strokeLinecap="round"/>

      <g opacity={Math.min(1, mark * 2)}>
        <line x1={pt(2005)} y1={YT} x2={pt(2005)} y2={YB} stroke={PAL.depl}
          strokeWidth={2.2} strokeDasharray="8 6"/>
        <text x={pt(2005) + 16} y={YT + 44} fill={PAL.depl} fontSize={21} fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">Dennard 失效</text>
        <text x={pt(2005) + 16} y={YT + 74} fill={PAL.dim} fontSize={20}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">漏电压不住</text>
      </g>

      <g opacity={Math.min(1, seg(f, beats[4] + 2, 18) * 2)}>
        <text x={X1 + 20} y={YT + 250} fill={PAL.bad} fontSize={20}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_DD")} ≈ 1.0 V</text>
        <text x={X1 + 20} y={YT + 338} fill={PAL.ok} fontSize={20}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_T")} ≈ 0.25 V</text>
        <text x={X1 + 20} y={YT + 384} fill={PAL.dim} fontSize={20}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">都停住了</text>
      </g>

      <CornerDevice f={f} mode="nmos" label="电压降不下去" op={mark}/>

      <Note text="从此功耗密度开始上升 —— 功耗墙" k={seg(f, beats[5] + 2, 18)} color={PAL.bad} w={940}/>
    </g>
  );
};

/* ============================================================
   18 短沟道三效应
   ============================================================ */
export const V18: React.FC<SP> = ({f, beats}) => {
  const cards = [
    {t: "① 阈值滚降", s: "源漏耗尽区抢走电荷"},
    {t: "② 漏致势垒降低", s: "漏压拉低源端势垒"},
    {t: "③ 速度饱和", s: "载流子撞到速度上限"},
  ];

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="18 · 短沟道" main="沟道一短，栅极就管不住"/>

      {cards.map((c, i) => {
        const k = seg(f, beats[i] + 2, 20);
        if (k <= 0) return null;
        const cx = 400 + i * 560;
        return (
          <g key={i} opacity={k}>
            <rect x={cx - 250} y={270} width={500} height={330} rx={14}
              fill="rgba(20,32,50,0.55)" stroke="rgba(120,170,230,0.30)" strokeWidth={1.5}/>
            <text x={cx} y={314} fill={PAL.ink} fontSize={22} textAnchor="middle" fontWeight={700}
              stroke="#060910" strokeWidth={5} paintOrder="stroke">{c.t}</text>
            <text x={cx} y={346} fill={PAL.dim} fontSize={20} textAnchor="middle"
              stroke="#060910" strokeWidth={4} paintOrder="stroke">{c.s}</text>

            {/* 卡 1：短沟道剖面，源漏耗尽区侵蚀沟道 */}
            {i === 0 && (
              <g transform={`translate(${cx},430)`}>
                <rect x={-170} y={0} width={340} height={120} fill="url(#gSub)"/>
                <rect x={-170} y={0} width={340} height={120} fill="url(#lat)"/>
                <rect x={-170} y={0} width={70} height={40} fill="url(#gNp)"/>
                <rect x={100} y={0} width={70} height={40} fill="url(#gNp)"/>
                {/* 耗尽区（侵蚀沟道两端） */}
                <rect x={-100} y={0} width={62} height={40} fill={PAL.depl} opacity={0.28}/>
                <rect x={38} y={0} width={62} height={40} fill={PAL.depl} opacity={0.28}/>
                <text x={0} y={22} fill={PAL.bad} fontSize={20} textAnchor="middle"
                  stroke="#060910" strokeWidth={4} paintOrder="stroke">有效沟道变短</text>
              </g>
            )}

            {/* 卡 2：势垒曲线，漏压拉低 */}
            {i === 1 && (
              <g transform={`translate(${cx},450)`}>
                <path d="M-160,40 Q-80,40 -40,0 Q0,-40 40,0 Q80,40 160,40"
                  fill="none" stroke={PAL.ok} strokeWidth={3}/>
                <path d="M-160,40 Q-80,40 -40,20 Q0,6 40,20 Q80,40 160,40"
                  fill="none" stroke={PAL.bad} strokeWidth={3} strokeDasharray="8 6"/>
                <line x1={0} y1={-52} x2={0} y2={-4} stroke={PAL.bad} strokeWidth={2.4}/>
                <text x={0} y={-64} fill={PAL.bad} fontSize={20} textAnchor="middle"
                  stroke="#060910" strokeWidth={4} paintOrder="stroke">势垒降低</text>
              </g>
            )}

            {/* 卡 3：I-V 从平方律变线性 */}
            {i === 2 && (
              <g transform={`translate(${cx},450)`}>
                <line x1={-160} y1={50} x2={160} y2={50} stroke="#7d8fa8" strokeWidth={2}/>
                <line x1={-160} y1={50} x2={-160} y2={-80} stroke="#7d8fa8" strokeWidth={2}/>
                <path d="M-160,50 Q-60,-20 160,-56" fill="none" stroke={PAL.dim}
                  strokeWidth={2.6} strokeDasharray="7 5"/>
                <path d="M-160,50 Q-30,10 160,-40" fill="none" stroke={PAL.bad} strokeWidth={3.4}/>
                <text x={0} y={-92} fill={PAL.bad} fontSize={20} textAnchor="middle"
                  stroke="#060910" strokeWidth={4} paintOrder="stroke">接近线性</text>
              </g>
            )}
          </g>
        );
      })}

      <CornerDevice f={f} mode="nmos" label="沟道太短" op={seg(f, beats[3] + 2, 18)}/>

      <Note text="先进工艺的电流不再按平方律，接近线性" k={seg(f, beats[4] + 2, 18)} w={940}/>
    </g>
  );
};

/* ============================================================
   19 亚阈值极限
   ============================================================ */
export const V19: React.FC<SP> = ({f, beats}) => {
  const X0 = 240, X1 = 980, YB = 740, YT = 290;
  const draw = seg(f, beats[1] + 2, 46);
  const k3 = seg(f, beats[3] + 2, 18);

  const pts: string[] = [];
  const N = 70;
  for (let i = 0; i <= N * draw; i++) {
    const v = i / N;
    const logI = v < 0.52 ? (v / 0.52) * 0.86 : 0.86 + (1 - Math.exp(-(v - 0.52) * 6.5)) * 0.12;
    pts.push(`${X0 + v * (X1 - X0)},${YB - logI * (YB - YT)}`);
  }

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="19 · 亚阈值" main="60 mV 一个数量级，降不下去"/>

      <g opacity={seg(f, beats[0] + 4, 14)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#7d8fa8" strokeWidth={2.4}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#7d8fa8" strokeWidth={2.4}/>
        <text x={X1 + 16} y={YB + 36} fill={PAL.dim} fontSize={21} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_GS")}</text>
        <text x={X0 - 18} y={YT - 16} fill={PAL.dim} fontSize={21} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">log {subText("I_D")}</text>
      </g>

      <rect x={X0} y={YT} width={(X1 - X0) * 0.52} height={YB - YT} fill={PAL.n}
        opacity={0.06 * draw}/>
      <polyline points={pts.join(" ")} fill="none" stroke={PAL.n} strokeWidth={5}
        filter="url(#glowS)" strokeLinecap="round"/>

      <g opacity={seg(f, beats[2] + 2, 16)}>
        <text x={X0 + 130} y={YT + 38} fill={PAL.n} fontSize={21}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">亚阈值区</text>
        <text x={X0 + 130} y={YT + 68} fill={PAL.dim} fontSize={20}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">直线段斜率 = SS</text>
        {/* 斜率标注 */}
        <line x1={X0 + 120} y1={YB - 120} x2={X0 + 260} y2={YB - 300}
          stroke={PAL.depl} strokeWidth={2.4} strokeDasharray="8 6"/>
        <text x={X0 + 276} y={YB - 306} fill={PAL.depl} fontSize={20} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">60 mV/dec</text>
      </g>

      {/* 右侧说明 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1040} y={300} width={760} height={252} rx={14}
          fill="rgba(20,32,50,0.82)" stroke={PAL.ok} strokeWidth={1.7}/>
        <text x={1420} y={350} fill={PAL.ok} fontSize={23} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">不是工艺问题，是热力学限制</text>
        <text x={1420} y={402} fill={PAL.dim} fontSize={20} textAnchor="middle" fontFamily={MONO}
          stroke="#060910" strokeWidth={4} paintOrder="stroke">SS = (kT/q)·ln10·(1 + Cdep/Cox)</text>
        <text x={1420} y={452} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={4} paintOrder="stroke">室温 kT/q = 25.9 mV，乘 ln10 = 59.5 mV</text>
        <text x={1420} y={510} fill={PAL.depl} fontSize={20} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">所以电源电压降不到 0.5 V</text>
      </g>

      <CornerDevice f={f} mode="nmos" label="关不干净" op={k3}/>
    </g>
  );
};

/* ============================================================
   20 FinFET / GAA：2D 等轴测（不用 3D）
   ============================================================ */
const IsoBox: React.FC<{
  x: number; y: number; w: number; h: number; d: number; fill: string; op?: number; top?: string;
}> = ({x, y, w, h, d, fill, op = 1, top}) => {
  /* 等轴测：前脸 + 顶面 + 侧面 */
  const kx = d * 0.62, ky = -d * 0.42;
  return (
    <g opacity={op}>
      {/* 顶面 */}
      <path d={`M${x},${y} L${x + kx},${y + ky} L${x + w + kx},${y + ky} L${x + w},${y} Z`}
        fill={top || fill} opacity={0.92}/>
      {/* 前脸 */}
      <rect x={x} y={y} width={w} height={h} fill={fill}/>
      {/* 侧面 */}
      <path d={`M${x + w},${y} L${x + w + kx},${y + ky} L${x + w + kx},${y + ky + h} L${x + w},${y + h} Z`}
        fill={fill} opacity={0.72}/>
      {/* 棱线 */}
      <path d={`M${x},${y} L${x + kx},${y + ky} L${x + w + kx},${y + ky} L${x + w},${y}`}
        fill="none" stroke="#ffffff" strokeWidth={1.4} opacity={0.28}/>
    </g>
  );
};

export const V20: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 20);
  const k2 = seg(f, beats[2] + 2, 20);
  const k3 = seg(f, beats[4] + 2, 20);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="20 · 结构演进" main="把沟道包得更紧"/>

      {/* 平面 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <text x={325} y={236} fill={PAL.dim} fontSize={24} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">平面</text>
        <IsoBox x={180} y={370} w={290} h={100} d={100} fill="#4a4a5c" top="#5e5e72"/>
        {/* 栅极：只盖上面 */}
        <IsoBox x={238} y={326} w={174} h={44} d={74} fill="#ffb340" top="#ffcb70"/>
        <text x={325} y={556} fill={PAL.dim} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={4} paintOrder="stroke">栅控 1 面</text>
      </g>

      {/* FinFET */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={935} y={236} fill={PAL.ok} fontSize={24} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">FinFET</text>
        <IsoBox x={790} y={430} w={290} h={90} d={100} fill="#4a4a5c" top="#5e5e72"/>
        {/* 鳍：竖起来的薄片 */}
        <IsoBox x={846} y={300} w={178} h={130} d={48} fill="#3f9fc4" top="#5cc8e8"/>
        {/* 栅极：跨过鳍 */}
        <IsoBox x={884} y={274} w={102} h={160} d={64} fill="#ffb340" top="#ffcb70" op={0.92}/>
        <text x={935} y={556} fill={PAL.ok} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={4} paintOrder="stroke">栅控 3 面</text>
      </g>

      {/* GAA */}
      <g opacity={Math.min(1, k3 * 2)}>
        <text x={1535} y={236} fill={PAL.depl} fontSize={24} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">GAA</text>
        {/* 两层悬空纳米片 */}
        <IsoBox x={1420} y={330} w={230} h={26} d={68} fill="#3f9fc4" top="#5cc8e8"/>
        <IsoBox x={1420} y={404} w={230} h={26} d={68} fill="#3f9fc4" top="#5cc8e8"/>
        {/* 栅极：四面全包 */}
        <IsoBox x={1452} y={310} w={166} h={140} d={80} fill="#ffb340" top="#ffcb70" op={0.62}/>
        <text x={1535} y={556} fill={PAL.depl} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={4} paintOrder="stroke">栅控 4 面</text>
      </g>

      <Note text="控制面从 1 面 → 3 面 → 4 面，栅极越包越紧" k={seg(f, beats[5] + 2, 18)} w={980}/>
    </g>
  );
};

/* ============================================================
   21 收束
   ============================================================ */
export const V21: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[2] + 2, 18);
  const k3 = seg(f, beats[4] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="21 · 收束" main="所有结构创新，都在做同一件事"/>

      <g opacity={Math.min(1, k1 * 2)}>
        <DeviceViz x={960} y={330} w={440} mode="nmos" state="on" f={f} labels/>
      </g>

      {[
        ["好处", "互补两管 → 稳态无直通电流", PAL.ok],
        ["代价", "PMOS 弱 → 占面积、拖慢 NOR", PAL.depl],
        ["问题", "沟道一短 → 漏电、短沟道效应", PAL.bad],
      ].map(([t, s, c], i) => {
        const kk = seg(f, beats[1] + i * 10, 16);
        if (kk <= 0) return null;
        return (
          <g key={i} opacity={kk}>
            <rect x={240 + i * 500} y={640} width={460} height={98} rx={12}
              fill="rgba(20,32,50,0.72)" stroke={c as string} strokeWidth={1.6}/>
            <text x={274 + i * 500} y={682} fill={c as string} fontSize={20} fontWeight={700}
              stroke="#060910" strokeWidth={5} paintOrder="stroke">{t}</text>
            <text x={274 + i * 500} y={716} fill={PAL.dim} fontSize={20}
              stroke="#060910" strokeWidth={4} paintOrder="stroke">{s}</text>
          </g>
        );
      })}

      <Note text="平面 → 鳍式 → 环绕，栅极越包越紧" k={seg(f, beats[5] + 2, 18)} w={900}/>
    </g>
  );
};

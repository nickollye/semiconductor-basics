import React from "react";
import {PAL, F, MONO} from "./world";
import {MOSPro, EPro, HPro, Callout, A, CX, X, Y, L, CH, C} from "./device2d-pro";
import {SP, Stage, Note, Meter, seg, eo, eio, pop, clamp, lerp} from "./scenes-pro";

const M = '"JetBrains Mono","Consolas",monospace';

/* 小器件：缩到右上角，主角让给曲线 */
const MiniDevice: React.FC<{k?: number; inv?: number; pinch?: number}> = ({k = 1, inv = 1, pinch = 0}) => (
  <g opacity={Math.min(1, k * 2)}
    transform={`translate(1640,848) scale(${0.34 + 0.02 * k}) translate(-960,-540)`}>
    <MOSPro inv={inv} pinch={pinch} op={{sub: 0.9, sd: 0.9}}/>
  </g>
);

const Head2: React.FC<{kicker: string; main: string; op?: number}> = ({kicker, main, op = 1}) => (
  <g fontFamily={F} opacity={op}>
    <rect x={88} y={78} width={6} height={30} fill={PAL.ok} rx={3}/>
    <text x={110} y={104} fill={PAL.ok} fontSize={22} letterSpacing={4} fontFamily={M}>{kicker}</text>
    <text x={88} y={168} fill="#fff" fontSize={54} fontWeight={800}>{main}</text>
  </g>
);

const Axis: React.FC<{x0: number; y0: number; x1: number; y1: number; xl: string; yl: string; op?: number}> =
  ({x0, y0, x1, y1, xl, yl, op = 1}) => (
    <g opacity={op}>
      <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="#6b7d9c" strokeWidth={2.6}/>
      <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="#6b7d9c" strokeWidth={2.6}/>
      <text x={x1 + 14} y={y0 + 8} fill={PAL.dim} fontSize={21} fontFamily={M}>{xl}</text>
      <text x={x0 - 14} y={y1 + 10} fill={PAL.dim} fontSize={21} textAnchor="end" fontFamily={M}>{yl}</text>
    </g>
  );

/* ============================================================ 09 转移特性 */
export const P09: React.FC<SP> = ({f, beats, t, start}) => {
  const x0 = 220, x1 = 1020, yb = 800, yt = 320;
  const draw = seg(f, beats[0] + 16, 40);
  const pts: string[] = [];
  for (let i = 0; i <= 60 * draw; i++) {
    const v = i / 60;
    const ex = Math.max(0, v - 0.3) / 0.7;
    pts.push(`${x0 + v * (x1 - x0)},${yb - Math.min(1, ex * ex) * 420}`);
  }
  return (
    <g>
      <Head2 kicker="09 · 转移特性" main="平方，不是指数" op={seg(f, beats[0] + 4, 12)}/>
      <Axis x0={x0} y0={yb} x1={x1} y1={yt} xl="V_GS" yl="I_D" op={seg(f, beats[0] + 4, 12)}/>
      {pts.length > 1 && (
        <polyline points={pts.join(" ")} fill="none" stroke={PAL.ok} strokeWidth={5.2}
          filter="url(#glowS)"/>
      )}
      <g opacity={seg(f, beats[0] + 18, 16)}>
        <line x1={x0 + 0.3 * (x1 - x0)} y1={yb} x2={x0 + 0.3 * (x1 - x0)} y2={yb - 40}
          stroke={PAL.ink} strokeWidth={1.8} strokeDasharray="6 5"/>
        <text x={x0 + 0.3 * (x1 - x0) + 12} y={yb - 12} fill={PAL.ink} fontSize={20} fontFamily={M}>V_T</text>
      </g>

      <g opacity={seg(f, beats[3] + 2, 16)}>
        <rect x={1120} y={620} width={660} height={130} rx={12}
          fill="rgba(255,255,255,0.05)" stroke="rgba(120,170,230,0.24)" strokeWidth={1.4}/>
        <text x={1450} y={672} fill={PAL.ok} fontSize={32} textAnchor="middle" fontFamily={M}>
          I_D ∝ (V_GS − V_T)²
        </text>
        <text x={1450} y={712} fill={PAL.dim} fontSize={18} textAnchor="middle">平方律</text>
      </g>
      <g opacity={seg(f, beats[4] + 2, 16)}>
        <text x={1450} y={812} fill={C.h} fontSize={20} textAnchor="middle">BJT 是指数：每 60 mV 涨十倍</text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 8, 18)}/>
    </g>
  );
};

/* ============================================================ 10 跨导 */
export const P10: React.FC<SP> = ({f, beats, t, start}) => {
  const s = [0, 1, 2].map((i) => seg(f, beats[1] + 10 + i * 10, 16));
  return (
    <g>
      <Head2 kicker="10 · 跨导" main="电压变一点，电流变多少" op={seg(f, beats[0] + 4, 12)}/>

      <g opacity={seg(f, beats[1], 16)}>
        <rect x={300} y={240} width={700} height={130} rx={12}
          fill="rgba(255,255,255,0.05)" stroke="rgba(120,170,230,0.24)" strokeWidth={1.4}/>
        <text x={650} y={318} fill={PAL.ok} fontSize={36} textAnchor="middle" fontFamily={M}>
          g_m = ∂I_D / ∂V_GS
        </text>
      </g>

      {/* 三连图：栅压升高 → 沟道变厚 → 电流变大 */}
      {[0.3, 0.62, 1.0].map((lv, i) => {
        const bx = 280 + i * 330;
        return (
          <g key={i} opacity={Math.min(1, s[i] * 2)}
            transform={`translate(${bx},${560}) scale(${0.9 + 0.1 * pop(s[i])}) translate(${-bx},${-560})`}>
            <text x={bx} y={500} fill={PAL.dim} fontSize={19} textAnchor="middle" fontFamily={M}>
              V_GS {i === 0 ? "低" : i === 1 ? "中" : "高"}
            </text>
            <rect x={bx - 110} y={520} width={220} height={140} rx={6} fill="#4a4a58" opacity={0.5}/>
            <rect x={bx - 104} y={520} width={38} height={52} fill="url(#gNp)"/>
            <rect x={bx + 66} y={520} width={38} height={52} fill="url(#gNp)"/>
            <rect x={bx - 60} y={520} width={120} height={Math.max(5, 26 * lv)} fill="url(#gChan)" filter="url(#glowS)"/>
            <rect x={bx - 72} y={494} width={144} height={20} rx={3} fill="url(#gGate)"/>
            <text x={bx} y={706} fill={PAL.ok} fontSize={19} textAnchor="middle" fontFamily={M}>
              I_D {i === 0 ? "小" : i === 1 ? "中" : "大"}
            </text>
          </g>
        );
      })}

      <g opacity={seg(f, beats[3] + 2, 16)} fontFamily={M}>
        <text x={1400} y={560} fill={C.h} fontSize={22} textAnchor="middle">BJT 对应的是 β</text>
        <text x={1400} y={598} fill={PAL.dim} fontSize={18} textAnchor="middle">一个是 A/V，一个是无量纲</text>
        <text x={1400} y={630} fill={PAL.bad} fontSize={18} textAnchor="middle">量纲不同，不能直接比</text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 8, 18)}/>
    </g>
  );
};

/* ============================================================ 11 输出特性 */
export const P11: React.FC<SP> = ({f, beats, t, start}) => {
  const x0 = 220, x1 = 1020, yb = 800, yt = 320;
  return (
    <g>
      <Head2 kicker="11 · 输出特性" main="一族曲线，一个拐点" op={seg(f, beats[0] + 4, 12)}/>
      <Axis x0={x0} y0={yb} x1={x1} y1={yt} xl="V_DS" yl="I_D" op={seg(f, beats[0] + 4, 12)}/>

      {[0.28, 0.46, 0.66, 0.9].map((lv, i) => {
        const h = 100 + lv * 400;
        const k = seg(f, beats[1] + 4 + i * 8, 22);
        if (k <= 0) return null;
        const cx1 = x0 + 90 + lv * 110;
        const d = `M${x0},${yb} Q${x0 + 60 + lv * 40},${yb - h * 0.72} ${cx1},${yb - h} L${x1 - 20},${yb - h - 14}`;
        return (
          <g key={i} opacity={k}>
            <path d={d} fill="none" stroke={PAL.ok} strokeWidth={4.4}
              strokeDasharray={2400} strokeDashoffset={(1 - eo(k)) * 2400}/>

          </g>
        );
      })}

      <g opacity={seg(f, beats[3] + 2, 16)}>
        <text x={x0 - 96} y={yb - 150} fill="#7fdcff" fontSize={20}>线性区</text>
        <text x={x0 + 460} y={yt + 40} fill={PAL.ok} fontSize={20}>饱和区</text>
      </g>

      <g opacity={seg(f, beats[4] + 2, 16)} fontFamily={M}>
        <text x={1130} y={640} fill={PAL.ink} fontSize={21}>每条曲线 = 一个栅压</text>
        <text x={1130} y={676} fill={PAL.dim} fontSize={19}>BJT 那边是基极电流选曲线</text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 8, 18)}/>
    </g>
  );
};

/* ============================================================ 12 亚阈值 */
export const P12: React.FC<SP> = ({f, beats, t, start}) => {
  const x0 = 220, x1 = 900, yb = 780, yt = 320;
  const pts: string[] = [];
  const draw = seg(f, beats[0] + 20, 36);
  for (let i = 0; i <= 50 * draw; i++) {
    const v = i / 50 * 0.36;
    const dec = (v - 0.04) / 0.06;
    const y = yb - Math.max(0, Math.min(1, dec / 5)) * 380;
    pts.push(`${x0 + (v / 0.36) * (x1 - x0)},${y}`);
  }
  return (
    <g>
      <Head2 kicker="12 · 亚阈值" main="关不严的那点电流" op={seg(f, beats[0] + 4, 12)}/>
      <Axis x0={x0} y0={yb} x1={x1} y1={yt} xl="V_GS" yl="log I_D" op={seg(f, beats[0] + 4, 12)}/>
      {pts.length > 1 && (
        <polyline points={pts.join(" ")} fill="none" stroke={PAL.depl} strokeWidth={5}
          filter="url(#glowS)"/>
      )}

      <g opacity={seg(f, beats[3] + 2, 16)}>
        <line x1={x0 + 120} y1={yb - 60} x2={x0 + 320} y2={yb - 260}
          stroke={PAL.depl} strokeWidth={2} strokeDasharray="7 6" opacity={0.7}/>
        <text x={x0 + 200} y={yb - 300} fill={PAL.depl} fontSize={20} fontFamily={M}>60 mV/dec</text>
      </g>

      <g opacity={seg(f, beats[4] + 2, 18)}>
        <rect x={980} y={400} width={680} height={250} rx={12}
          fill="rgba(255,255,255,0.04)" stroke="rgba(120,170,230,0.2)" strokeWidth={1.4}/>
        <text x={1320} y={462} fill={PAL.ink} fontSize={21} textAnchor="middle">机制：载流子按玻尔兹曼分布</text>
        <text x={1320} y={508} fill={C.h} fontSize={19} textAnchor="middle">和 BJT 同源</text>
        <text x={1320} y={560} fill={PAL.dim} fontSize={19} textAnchor="middle">后果：管子做小，关不严，漏电发热</text>
        <text x={1320} y={608} fill={PAL.ok} fontSize={19} textAnchor="middle">指标：亚阈值摆幅 SS，越小越好</text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 8, 18)}/>
    </g>
  );
};

/* ============================================================ 13 短沟道 */
export const P13: React.FC<SP> = ({f, beats, t, start}) => {
  const long = seg(f, beats[0] + 4, 16);
  const short = seg(f, beats[3] + 2, 18);

  /* 两个器件并排铺满画面：长沟道沟道 420，短沟道只有 120 */
  const Dev: React.FC<{
    bx: number; w: number; sd: number; chan: number; invaded: number; color: string; op: number;
  }> = ({bx, w, sd, chan, invaded, color, op}) => (
    <g opacity={op}>
      {/* 衬底 */}
      <rect x={bx} y={420} width={w} height={220} rx={4} fill="url(#gSub)"/>
      <rect x={bx} y={420} width={w} height={220} fill="url(#lat)"/>
      <line x1={bx} y1={330.8} x2={bx + w} y2={330.8} stroke="#fff" strokeWidth={1.8} opacity={0.25}/>
      {/* 源漏 */}
      <rect x={bx} y={420} width={sd} height={84} fill="url(#gNp)"/>
      <rect x={bx + w - sd} y={420} width={sd} height={84} fill="url(#gNp)"/>
      <rect x={bx} y={420} width={sd} height={84} fill="url(#latN)" opacity={0.45}/>
      <rect x={bx + w - sd} y={420} width={w - sd < 0 ? 0 : sd} height={84} fill="url(#latN)" opacity={0.45}/>
      {/* 沟道 */}
      <rect x={bx + sd} y={420} width={chan} height={22} fill="url(#gChan)" filter="url(#glowS)"/>
      {/* 被漏极电场吃掉的一段 */}
      {invaded > 0 && (
        <rect x={bx + sd + chan} y={420} width={(w - 2 * sd - chan) * invaded} height={22}
          fill={C.depl} opacity={0.38}/>
      )}
      {/* 栅氧 + 栅极 */}
      <rect x={bx + sd - 14} y={392} width={w - 2 * sd + 28} height={9} fill="url(#gOx)" opacity={0.9}/>
      <rect x={bx + sd} y={354} width={chan + 24} height={36} rx={4} fill="url(#gGate)"/>
      <rect x={bx + sd + 8} y={360} width={chan + 8} height={6} rx={3.5} fill="#fff" opacity={0.32}/>
      {/* 栅长标注 */}
      <line x1={bx + sd} y1={250} x2={bx + sd + chan + 24} y2={250} stroke={color} strokeWidth={2}/>
      <line x1={bx + sd} y1={244} x2={bx + sd} y2={256} stroke={color} strokeWidth={2}/>
      <line x1={bx + sd + chan + 24} y1={244} x2={bx + sd + chan + 24} y2={256} stroke={color} strokeWidth={2}/>
      <text x={bx + sd + (chan + 24) / 2} y={330} fill={color} fontSize={19}
        textAnchor="middle" fontFamily={M}>{chan + 24} nm</text>
    </g>
  );

  return (
    <g>
      <Head2 kicker="13 · 短沟道" main="沟道越短，越管不住" op={seg(f, beats[0] + 4, 12)}/>

      <text x={330} y={282} fill={PAL.ok} fontSize={22} textAnchor="middle" opacity={long}>长沟道</text>
      <text x={330} y={308} fill={PAL.dim} fontSize={18} textAnchor="middle" opacity={long}>栅极完全罩住沟道</text>
      <Dev bx={100} w={700} sd={140} chan={420} invaded={0} color={PAL.ok} op={long}/>

      <text x={1290} y={282} fill={PAL.bad} fontSize={22} textAnchor="middle" opacity={short}>短沟道</text>
      <text x={1290} y={308} fill={PAL.dim} fontSize={18} textAnchor="middle" opacity={short}>漏极电场从侧面伸进来</text>
      <Dev bx={1080} w={700} sd={260} chan={120} invaded={0.85} color={PAL.bad} op={short}/>

      {/* 两张结论卡，填满下半，同时把机制说清 */}
      <g opacity={seg(f, beats[4] + 2, 16)}>
        <rect x={100} y={600} width={700} height={120} rx={12}
          fill="rgba(94,230,168,0.06)" stroke={PAL.ok} strokeWidth={1.4}/>
        <text x={130} y={648} fill={PAL.ok} fontSize={22}>栅极从上面罩住整条沟道</text>
        <text x={130} y={686} fill={PAL.dim} fontSize={19}>漏极说了不算 → 阈值稳定</text>

        <rect x={1080} y={600} width={700} height={120} rx={12}
          fill="rgba(232,69,92,0.07)" stroke={PAL.bad} strokeWidth={1.4}/>
        <text x={1110} y={648} fill={PAL.bad} fontSize={22}>沟道太短，栅极罩不全</text>
        <text x={1110} y={686} fill={PAL.dim} fontSize={19}>漏极的电场也来"投票" → 阈值下降</text>
      </g>

      <g opacity={seg(f, beats[5] + 2, 16)} fontFamily={M}>
        <text x={330} y={790} fill={PAL.dim} fontSize={19} textAnchor="middle">平面</text>
        <text x={960} y={790} fill={PAL.dim} fontSize={19} textAnchor="middle">FinFET（把沟道立起来）</text>
        <text x={1590} y={790} fill={PAL.ok} fontSize={19} textAnchor="middle">GAA（四面包住）</text>
      </g>
    </g>
  );
};

/* ============================================================ 14 CMOS */
export const P14: React.FC<SP> = ({f, beats, t, start}) => {
  /* 在 n3/n4 之间做 8 帧过渡，避免 1 帧硬切 */
  const sw = beats[2] ?? 0;
  const t1 = f - sw;                       // 相对 n3 的帧
  const mix = clamp((t1 - 40) / 8);        // 40→48 帧之间切换
  const low = t1 >= 0 && t1 < 40 + 4;
  const on = seg(f, beats[0] + 12, 18);

  return (
    <g>
      <Head2 kicker="14 · CMOS" main="一个开，另一个就关" op={seg(f, beats[0] + 4, 12)}/>

      <g opacity={on} fontFamily={M}>
        {/* 电源轨 */}
        <line x1={520} y1={250} x2={1280} y2={250} stroke={PAL.depl} strokeWidth={3.4}/>
        <text x={1300} y={258} fill={PAL.depl} fontSize={20}>V_DD</text>
        <line x1={520} y1={660} x2={1280} y2={660} stroke={PAL.dim} strokeWidth={3.4}/>
        <text x={1300} y={668} fill={PAL.dim} fontSize={20}>GND</text>

        {/* PMOS */}
        <rect x={620} y={310} width={260} height={110} rx={10}
          fill={low ? "rgba(232,69,92,0.22)" : "rgba(232,69,92,0.06)"}
          stroke={C.h} strokeWidth={2}/>
        <text x={750} y={372} fill={C.h} fontSize={26} textAnchor="middle">PMOS</text>
        <text x={750} y={402} fill={low ? PAL.ok : PAL.dim} fontSize={17} textAnchor="middle">
          {low ? "导通" : "关断"}
        </text>
        <line x1={750} y1={250} x2={750} y2={310} stroke={PAL.depl} strokeWidth={2.6}/>
        <line x1={750} y1={420} x2={750} y2={490} stroke={PAL.ink} strokeWidth={2.6}/>

        {/* NMOS */}
        <rect x={620} y={490} width={260} height={110} rx={10}
          fill={low ? "rgba(29,106,140,0.06)" : "rgba(29,106,140,0.3)"}
          stroke={C.nplus} strokeWidth={2}/>
        <text x={750} y={552} fill="#5fc4e8" fontSize={26} textAnchor="middle">NMOS</text>
        <text x={750} y={582} fill={low ? PAL.dim : PAL.ok} fontSize={17} textAnchor="middle">
          {low ? "关断" : "导通"}
        </text>
        <line x1={750} y1={600} x2={750} y2={660} stroke={PAL.dim} strokeWidth={2.6}/>

        {/* 输入 */}
        <line x1={560} y1={370} x2={620} y2={370} stroke={PAL.ink} strokeWidth={2.4}/>
        <line x1={560} y1={370} x2={560} y2={530} stroke={PAL.ink} strokeWidth={2.4}/>
        <line x1={560} y1={530} x2={620} y2={530} stroke={PAL.ink} strokeWidth={2.4}/>
        <text x={546} y={452} fill={low ? PAL.dim : PAL.ok} fontSize={20} textAnchor="end">
          V_IN = {low ? "0" : "1"}
        </text>

        {/* 输出 */}
        <line x1={880} y1={455} x2={1060} y2={455} stroke={PAL.ink} strokeWidth={2.4}/>
        <text x={1080} y={448} fill={low ? PAL.depl : PAL.dim} fontSize={21}>
          V_OUT = {low ? "1" : "0"}
        </text>

        {/* 电流路径 */}
        <circle cx={750} cy={455} r={7} fill={low ? PAL.depl : PAL.dim}/>
      </g>

      <g opacity={seg(f, beats[4] + 2, 18)}>
        <rect x={340} y={760} width={1240} height={80} rx={12}
          fill="rgba(94,230,168,0.09)" stroke={PAL.ok} strokeWidth={1.6}/>
        <text x={960} y={810} fill={PAL.ok} fontSize={24} textAnchor="middle" fontWeight={700}>
          稳态时总有一个关着 → 不耗静态电流
        </text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 10, 18)} inv={0.8}/>
    </g>
  );
};

/* ============================================================ 15 为什么 */
export const P15: React.FC<SP> = ({f, beats, t, start}) => {
  const items = [
    ["① 栅极不流电流", "驱动功耗可以很小"],
    ["② 稳态不耗电", "只有翻转那一下耗"],
    ["③ 结构简单能做小", "一个管子只有几十纳米"],
  ];
  return (
    <g>
      <Head2 kicker="15 · 为何是它" main="数字电路为什么全给了 MOS" op={seg(f, beats[0] + 4, 12)}/>

      {items.map(([a, b], i) => {
        const k = seg(f, beats[1] + 6 + i * 10, 16);
        return (
          <g key={i} opacity={Math.min(1, k * 2)}
            transform={`translate(180,${340 + i * 150}) scale(${0.94 + 0.06 * pop(k)}) translate(${-180},${-(340 + i * 150)})`}>
            <rect x={180} y={300 + i * 150} width={820} height={116} rx={12}
              fill="rgba(94,230,168,0.055)" stroke="rgba(94,230,168,0.32)" strokeWidth={1.4}/>
            <circle cx={228} cy={358 + i * 150} r={16} fill={PAL.ok} opacity={0.22}/>
            <text x={228} y={365 + i * 150} fill={PAL.ok} fontSize={19} textAnchor="middle" fontFamily={M}>
              {i + 1}
            </text>
            <text x={262} y={350 + i * 150} fill={PAL.ok} fontSize={23}>{a}</text>
            <text x={262} y={386 + i * 150} fill={PAL.dim} fontSize={19}>{b}</text>
          </g>
        );
      })}

      <g opacity={seg(f, beats[4] + 2, 16)}>
        <rect x={1080} y={340} width={560} height={300} rx={12}
          fill="rgba(232,69,92,0.07)" stroke={C.h} strokeWidth={1.6}/>
        <text x={1360} y={400} fill={C.h} fontSize={23} textAnchor="middle">BJT 做不到这么小</text>
        <text x={1360} y={452} fill={PAL.dim} fontSize={19} textAnchor="middle">必须靠电流驱动</text>
        <text x={1360} y={492} fill={PAL.dim} fontSize={19} textAnchor="middle">而且需要隔离</text>
        <text x={1360} y={560} fill={PAL.ink} fontSize={18} textAnchor="middle">今天几百亿个晶体管</text>
        <text x={1360} y={594} fill={PAL.ok} fontSize={21} textAnchor="middle" fontWeight={700}>几乎全是 MOS</text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 10, 18)}/>
    </g>
  );
};

/* ============================================================ 16 对比 */
export const P16: React.FC<SP> = ({f, beats, t, start}) => {
  const rows: [string, string, string][] = [
    ["控制量", "电流 I_B", "电压 V_GS"],
    ["载流子", "两种", "一种"],
    ["输入端", "正偏 PN 结", "绝缘栅电容"],
    ["输入阻抗", "低", "极高"],
    ["增益", "β（电流比）", "g_m（A/V）"],
    ["静态功耗", "导通就耗", "只在翻转时耗"],
  ];
  return (
    <g>
      <Head2 kicker="16 · 对比" main="摆在一起看" op={seg(f, beats[0] + 4, 12)}/>

      <g opacity={seg(f, beats[0] + 8, 16)}>
        <text x={700} y={286} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={M}>对比项</text>
        <text x={920} y={286} fill={C.h} fontSize={25} textAnchor="middle" fontWeight={700}>BJT</text>
        <text x={1300} y={286} fill="#5fc4e8" fontSize={25} textAnchor="middle" fontWeight={700}>MOS</text>
        <line x1={380} y1={310} x2={1480} y2={310} stroke={PAL.depl} strokeWidth={1.8} opacity={0.5}/>
      </g>

      {rows.map(([k1, a, b], i) => {
        const k = seg(f, beats[Math.min(5, 1 + Math.floor(i / 1.4))] + 4, 16);
        const y = 386 + i * 82;
        return (
          <g key={i} opacity={Math.min(1, k * 2)}>
            {i % 2 === 1 && <rect x={380} y={y - 30} width={1100} height={64} rx={6} fill="rgba(255,255,255,0.03)"/>}
            <text x={700} y={y + 8} fill={PAL.dim} fontSize={20} textAnchor="end">{k1}</text>
            <text x={920} y={y + 8} fill={C.h} fontSize={21} textAnchor="middle">{a}</text>
            <text x={1300} y={y + 8} fill="#5fc4e8" fontSize={21} textAnchor="middle">{b}</text>
          </g>
        );
      })}

      <MiniDevice k={seg(f, beats[0] + 10, 18)}/>
    </g>
  );
};

/* ============================================================ 17 边界 */
export const P17: React.FC<SP> = ({f, beats, t, start}) => {
  return (
    <g>
      <Head2 kicker="17 · 边界" main="但 MOS 也不是全能" op={seg(f, beats[0] + 4, 12)}/>

      <g opacity={seg(f, beats[0] + 14, 16)}>
        <rect x={200} y={330} width={760} height={230} rx={12}
          fill="rgba(232,69,92,0.07)" stroke={C.h} strokeWidth={1.6}/>
        <text x={580} y={392} fill={C.h} fontSize={24} textAnchor="middle">不如 BJT 的地方</text>
        <text x={580} y={446} fill={PAL.dim} fontSize={20} textAnchor="middle">跨导小：同样电流下放大能力弱</text>
        <text x={580} y={490} fill={PAL.dim} fontSize={20} textAnchor="middle">噪声大：尤其低频 1/f 噪声</text>
      </g>

      <g opacity={seg(f, beats[3] + 2, 16)}>
        <rect x={200} y={600} width={760} height={150} rx={12}
          fill="rgba(255,255,255,0.035)" stroke="rgba(120,170,230,0.28)" strokeWidth={1.4}/>
        <text x={580} y={660} fill={PAL.ink} fontSize={21} textAnchor="middle">这些地方还在用 BJT</text>
        <text x={580} y={706} fill={PAL.dim} fontSize={20} textAnchor="middle">高精度模拟前端 · 射频 · 超高速</text>
      </g>

      <g opacity={seg(f, beats[4] + 2, 16)}>
        <rect x={1040} y={400} width={620} height={240} rx={12}
          fill="rgba(255,209,102,0.07)" stroke={PAL.depl} strokeWidth={1.6}/>
        <text x={1350} y={462} fill={PAL.depl} fontSize={23} textAnchor="middle">折中：IGBT</text>
        <text x={1350} y={514} fill={PAL.dim} fontSize={19} textAnchor="middle">输入端像 MOS</text>
        <text x={1350} y={552} fill={PAL.dim} fontSize={19} textAnchor="middle">输出端像 BJT</text>
        <text x={1350} y={604} fill={PAL.ok} fontSize={18} textAnchor="middle">绝缘栅双极晶体管</text>
      </g>

      <MiniDevice k={seg(f, beats[0] + 10, 18)}/>
    </g>
  );
};

/* ============================================================ 18 收束 */
export const P18: React.FC<SP> = ({f, beats, t, start}) => {
  const invK = seg(f, beats[0] + 14, 30);
  return (
    <g>
      <Head2 kicker="18 · 收束" main="秘密就在那层氧化物上" op={seg(f, beats[0] + 4, 12)}/>

      <Stage f={f} total={600} z={1.24}>
        <MOSPro inv={invK} op={{sub: 0.9}}/>

        {/* 电子：反型层建起来之后才有 */}
        {invK > 0.55 && Array.from({length: 12}).map((_, i) => {
          const k = ((f / 44) + i * 0.09) % 1;
          return <EPro key={i} x={lerp(CH.x0 + 14, CH.x1 - 12, k)} y={Y.subTop + 12}
            r={4.8} op={0.85 * clamp((invK - 0.55) / 0.25)}/>;
        })}
      </Stage>

      <Callout at={A.oxRight} tx={1420} ty={392} text="就是因为不导电" sub="才能只用电场去控制" color={C.ox} k={seg(f, beats[0] + 20, 18)}/>
      <Callout at={A.chanMid} tx={1400} ty={530} text="一条变出来的通道" sub="不是长出来的" color={C.chan} k={seg(f, beats[3] + 2, 18)}/>
    </g>
  );
};

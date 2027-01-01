import React from "react";
import {PAL, F, MONO, JX, Carrier, p, ease, sx, sy, Panel, Head, Txt} from "./world";

type SP = {f: number; beats: number[]; t: number; cam: any};

/* ============================================================
   05 能带：两条曲线 + 台阶 = qV_bi，费米能级一条水平线
   ============================================================ */
export const BandW: React.FC<SP> = () => null;

export const BandS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 16);
  const bands = p(f, beats[1] + 2, 30);
  const gap = p(f, beats[2] + 2, 16);
  const merge = ease(p(f, beats[3] + 2, 30));
  const stepA = p(f, beats[4] + 2, 26);
  const qv = p(f, beats[5] + 2, 16);

  const X0 = 150, XP_ = 642, XN_ = 944, X1 = 1360;
  /* 带隙 1.12 eV = 300 px；qV_bi = 0.70 eV = 187 px（接触后才弯出这个台阶） */
  const GAP_PX = 300;
  const STEP_PX = 187;
  const bend = STEP_PX * merge;
  const ECP = 380, EVP = ECP + GAP_PX;
  const ECN = ECP + bend, EVN = EVP + bend;

  /* 接触前两边能带是平的：E_F(N) 靠 E_C、E_F(P) 靠 E_V，落差正好 0.70 eV */
  const efP = EVP - 59;
  const efN0 = ECP + 53;
  const efN = efN0 + bend;

  const ec = `M${X0},${ECP} H600 C 700,${ECP} 830,${ECN} ${XN_},${ECN} H${X1}`;
  const ev = `M${X0},${EVP} H600 C 700,${EVP} 830,${EVN} ${XN_},${EVN} H${X1}`;

  return (
    <g fontFamily={F}>
      <Head op={s0} title="换个视角：能带" sub="电子的能量只能待在某些带上 —— 导带 E_C 与价带 E_V"/>

      {/* 三个区 */}
      <g opacity={p(f, beats[1] + 2, 20)}>
        <rect x={X0} y={300} width={XP_ - X0} height={600} fill="rgba(255,95,109,0.045)"/>
        <rect x={XP_} y={300} width={XN_ - XP_} height={600} fill="rgba(255,209,102,0.06)"/>
        <rect x={XN_} y={300} width={X1 - XN_} height={600} fill="rgba(92,200,232,0.045)"/>
        <line x1={XP_} y1={300} x2={XP_} y2={900} stroke={PAL.depl} strokeWidth={1.4} strokeDasharray="8 9" opacity={0.5}/>
        <line x1={XN_} y1={300} x2={XN_} y2={900} stroke={PAL.depl} strokeWidth={1.4} strokeDasharray="8 9" opacity={0.5}/>
        <Txt x={(X0 + XP_) / 2} y={330} s={22} c={PAL.p} a="middle" mono>P 型</Txt>
        <Txt x={(XP_ + XN_) / 2} y={330} s={22} c={PAL.depl} a="middle" mono>耗尽区</Txt>
        <Txt x={(XN_ + X1) / 2} y={330} s={22} c={PAL.n} a="middle" mono>N 型</Txt>
      </g>

      {/* 导带 / 价带 */}
      <g opacity={bands}>
        <path d={ec} fill="none" stroke={PAL.n} strokeWidth={6} strokeLinecap="round"/>
        <path d={ev} fill="none" stroke={PAL.p} strokeWidth={6} strokeLinecap="round"/>
        <Txt x={140} y={ECP + 8} s={24} c={PAL.n} a="end" mono>E_C</Txt>
        <Txt x={140} y={EVP + 8} s={24} c={PAL.p} a="end" mono>E_V</Txt>
      </g>

      {/* 费米能级：接触前两段（落差 0.70 eV）→ 接触后合并成一条水平线 */}
      <g opacity={p(f, beats[2] + 2, 20)}>
        {merge < 0.98 ? (
          <>
            <line x1={X0} y1={efP} x2={XP_} y2={efP} stroke={PAL.depl} strokeWidth={3} strokeDasharray="12 9"/>
            <line x1={XN_} y1={efN} x2={X1} y2={efN} stroke={PAL.depl} strokeWidth={3} strokeDasharray="12 9"/>
            <Txt x={XB} y={efP - 14} s={20} c={PAL.depl} mono>E_F(P)</Txt>
            <Txt x={XN_ + 14} y={efN - 14} s={20} c={PAL.depl} mono>E_F(N)</Txt>

            {/* 落差标尺：0.70 eV = 带隙的 60% */}
            <g opacity={1 - merge}>
              <line x1={690} y1={efN} x2={690} y2={efP} stroke={PAL.ink} strokeWidth={2} opacity={0.55}/>
              <line x1={674} y1={efN} x2={706} y2={efN} stroke={PAL.ink} strokeWidth={2} opacity={0.55}/>
              <line x1={674} y1={efP} x2={706} y2={efP} stroke={PAL.ink} strokeWidth={2} opacity={0.55}/>
              <rect x={716} y={(efN + efP) / 2 - 20} width={232} height={40} rx={8} fill="rgba(4,7,12,0.92)"/>
              <Txt x={832} y={(efN + efP) / 2 + 7} s={21} c={PAL.depl} a="middle" mono>0.70 eV</Txt>
            </g>

            <g opacity={(1 - merge) * 0.95}>
              <rect x={252} y={468} width={260} height={40} rx={8} fill="rgba(4,7,12,0.92)"/>
              <Txt x={382} y={495} s={19} c={PAL.dim} a="middle">两侧原本不一样高</Txt>
            </g>
          </>
        ) : (
          <>
            <line x1={X0} y1={efP} x2={X1} y2={efP} stroke={PAL.depl} strokeWidth={3.5}/>
            <Txt x={140} y={efP + 8} s={22} c={PAL.depl} a="end" mono>E_F</Txt>
            <rect x={642} y={efP - 46} width={310} height={28} rx={8} fill="rgba(255,209,102,0.10)"/>
            <Txt x={797} y={efP - 24} s={20} c={PAL.depl} a="middle">一条水平线 —— 全器件拉平</Txt>
          </>
        )}
      </g>

      {/* 台阶标注 */}
      <g opacity={stepA}>
        <line x1={1340} y1={ECP} x2={1340} y2={ECN} stroke={PAL.ink} strokeWidth={2} opacity={0.7}/>
        <line x1={1326} y1={ECP} x2={1354} y2={ECP} stroke={PAL.ink} strokeWidth={2} opacity={0.7}/>
        <line x1={1326} y1={ECN} x2={1354} y2={ECN} stroke={PAL.ink} strokeWidth={2} opacity={0.7}/>
      </g>
      <g opacity={qv}>
        <Panel x={1010} y={392} w={290} h={78} fill="rgba(4,7,12,0.92)" stroke="rgba(255,209,102,0.3)"/>
        <Txt x={1155} y={428} s={24} c={PAL.depl} a="middle" mono bold>qV_bi = 0.70 eV</Txt>
        <Txt x={1155} y={456} s={17} c={PAL.dim} a="middle">台阶就是那 0.70 V</Txt>
      </g>
    </g>
  );
};
const XB = 172;

const PathArrow: React.FC<{x1: number; y1: number; x2: number; y2: number; c: string}> = ({x1, y1, x2, y2, c}) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={2}/>
    <path d={`M${x2},${y2} l-7,10 l14,0 z`} fill={c}/>
  </g>
);

/* ============================================================
   06 三个分布：电荷方块 → 积分 → 电场三角 → 再积分 → 电势抛物
   ============================================================ */
export const ThreeW: React.FC<SP> = () => null;

export const ThreeS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 14);
  const s1 = p(f, beats[1] + 2, 20);
  const s2 = p(f, beats[2] + 2, 20);
  const s3 = p(f, beats[3] + 2, 16);
  const s4 = p(f, beats[4] + 2, 16);

  const XL = 470, XJ = 740, XR = 1190;
  const grow = ease(p(f, beats[1] + 4, 34));

  return (
    <g fontFamily={F}>
      <Head op={s0} title="层层积分" sub="电荷 → 一次积分 → 电场 → 再积分 → 电势"/>

      <g opacity={s1 * 0.95}>
        <Txt x={150} y={268} s={23} c={PAL.dim}>
          两个方块 = 耗尽区里没被中和的离子：P 侧 B⁻（负）、N 侧 P⁺（正）
        </Txt>
      </g>

      {/* ① 电荷 */}
      <g opacity={s0}>
        <line x1={XL - 20} y1={380} x2={XR + 20} y2={380} stroke={PAL.faint} strokeWidth={1.6}/>
        <rect x={XL} y={380} width={XJ - XL} height={70 * grow} fill="rgba(255,95,109,0.28)"
          stroke={PAL.p} strokeWidth={2}/>
        <rect x={XJ} y={380 - 42 * grow} width={XR - XJ} height={42 * grow} fill="rgba(92,200,232,0.28)"
          stroke={PAL.n} strokeWidth={2}/>
        <Txt x={440} y={390} s={26} c={PAL.dim} a="end" mono>ρ(x)</Txt>
        <Txt x={(XL + XJ) / 2} y={488} s={24} c={PAL.p} a="middle" mono>−qN_A</Txt>
        <Txt x={(XJ + XR) / 2} y={316} s={24} c={PAL.n} a="middle" mono>+qN_D</Txt>
      </g>

      {/* 积分箭头 */}
      <g opacity={s1}>
        <PathArrow x1={980} y1={472} x2={980} y2={542} c={PAL.depl}/>
        <Txt x={1002} y={520} s={22} c={PAL.depl} mono>积分</Txt>
      </g>

      {/* ② 电场三角 */}
      <g opacity={s1}>
        <line x1={XL - 20} y1={610} x2={XR + 20} y2={610} stroke={PAL.faint} strokeWidth={1.6}/>
        <path d={`M${XL},610 L${XJ},${610 - 80 * grow} L${XR},610 Z`}
          fill="rgba(255,209,102,0.13)" stroke={PAL.depl} strokeWidth={3}/>
        <Txt x={440} y={620} s={26} c={PAL.dim} a="end" mono>E(x)</Txt>
        <Txt x={XJ + 12} y={610 - 80 * grow - 10} s={20} c={PAL.depl} mono>E_max</Txt>
      </g>

      {/* 再积分 */}
      <g opacity={s2}>
        <PathArrow x1={980} y1={645} x2={980} y2={701} c={PAL.depl}/>
        <Txt x={1002} y={685} s={22} c={PAL.depl} mono>再积分</Txt>
      </g>

      {/* ③ 电势 */}
      <g opacity={s2}>
        <line x1={XL - 20} y1={790} x2={XR + 20} y2={790} stroke={PAL.faint} strokeWidth={1.6}/>
        <path d={`M${XL},790 C 720,790 940,700 ${XR},700`} fill="none" stroke={PAL.ok} strokeWidth={4}/>
        <Txt x={440} y={800} s={26} c={PAL.dim} a="end" mono>φ(x)</Txt>
        <Txt x={XR + 14} y={704} s={21} c={PAL.ok} mono>V_bi</Txt>
      </g>

      {/* 面积 = V_bi */}
      <g opacity={s3}>
        <Txt x={620} y={638} s={21} c={PAL.depl}>三角形面积 = ∫E dx = 0.70 V</Txt>
      </g>

      <g opacity={s3 * 0.95}>
        <Txt x={1380} y={252} s={21} c={PAL.dim} a="end" mono>W = 0.33 μm</Txt>
        <Txt x={1380} y={286} s={21} c={PAL.p} a="end" mono>E_max = 4.7×10⁴ V/cm</Txt>
      </g>

      <g opacity={s4}>
        <Panel x={430} y={812} w={940} h={52} fill="rgba(4,7,12,0.9)"/>
        <Txt x={900} y={846} s={23} c={PAL.dim} a="middle">
          顶峰电场离击穿只剩六倍 —— 这个数字后面要用
        </Txt>
      </g>
    </g>
  );
};

/* ============================================================
   07 正压：PN 结放大 + 电池 + 台阶变矮 + 载流子翻越
   ============================================================ */
const barrierY = (x: number) => 1000 - 230 * Math.exp(-Math.pow((x - JX) / 235, 2));

export const ForwardW: React.FC<SP> = ({f, beats}) => {
  const shrink = ease(p(f, beats[1] + 2, 24));
  const jump = p(f, beats[3] + 2, 20);
  const h = 120 - 46 * shrink;

  /* 叠加能带：与左卡片同一条台阶（0.70 → 0.60 eV），画在结区上方 */
  const showBand = p(f, beats[1] + 2, 20);
  const PX = 1384, NX = 1960;                 // 正压下的耗尽区边界（depF = 0.72）
  const EC0 = 330, EG = 176, BST = 94;        // 1.12 eV = 176px，0.60 eV = 94px
  const ecb = `M1180,${EC0} H${PX - 30} C ${PX + 160},${EC0} ${NX - 160},${EC0 + BST} ${NX},${EC0 + BST} H2140`;
  const evb = `M1180,${EC0 + EG} H${PX - 30} C ${PX + 160},${EC0 + EG} ${NX - 160},${EC0 + EG + BST} ${NX},${EC0 + EG + BST} H2140`;

  return (
    <g>
      {/* 势垒 */}
      <g opacity={p(f, beats[1] + 2, 20)}>
        <path d={Array.from({length: 33}, (_, i) => {
          const x = 1300 + i * 20;
          const y = 1000 - h * Math.exp(-Math.pow((x - JX) / 235, 2));
          return `${i === 0 ? "M" : "L"}${x},${y}`;
        }).join(" ")}
          fill="none" stroke={PAL.depl} strokeWidth={4} opacity={0.28}/>
      </g>

      {/* 能带叠加：E_C / E_V 在结区弯下 0.60 eV —— 和左卡片的台阶对得上 */}
      <g opacity={showBand * 0.95}>
        {[ecb, evb].map((d, i) => (
          <g key={i}>
            <path d={d} fill="none" stroke="#060910" strokeWidth={13} opacity={0.75} strokeLinecap="round"/>
            <path d={d} fill="none" stroke={i === 0 ? PAL.n : PAL.p} strokeWidth={5} strokeLinecap="round"/>
          </g>
        ))}
        <Txt x={1166} y={EC0 + 8} s={26} c={PAL.n} a="end" mono>E_C</Txt>
        <Txt x={1166} y={EC0 + EG + 8} s={26} c={PAL.p} a="end" mono>E_V</Txt>

        {/* 台阶高度：0.60 eV */}
        <line x1={2130} y1={EC0} x2={2130} y2={EC0 + BST} stroke={PAL.ink} strokeWidth={3} opacity={0.7}/>
        <line x1={2108} y1={EC0} x2={2152} y2={EC0} stroke={PAL.ink} strokeWidth={3} opacity={0.7}/>
        <line x1={2108} y1={EC0 + BST} x2={2152} y2={EC0 + BST} stroke={PAL.ink} strokeWidth={3} opacity={0.7}/>
        <rect x={2160} y={EC0 + BST / 2 - 26} width={132} height={44} rx={8} fill="rgba(4,7,12,0.86)"/>
        <Txt x={2226} y={EC0 + BST / 2 + 8} s={24} c={PAL.depl} a="middle" mono>0.60 eV</Txt>
      </g>

      {/* 翻越的载流子：每颗独立相位 */}
      <g opacity={jump}>
        {Array.from({length: 7}, (_, i) => {
          const per = 74;
          const u = ((f * 1.0 + i * 10.6) % per) / per;
          const x = 1900 - u * 620;
          const y = 1000 - h * Math.exp(-Math.pow((x - JX) / 235, 2)) - 30;
          const op = u < 0.08 ? u / 0.08 : u > 0.9 ? (1 - u) / 0.1 : 1;
          return <Carrier key={i} x={x} y={y} kind="e" r={12} op={op * 0.95}/>;
        })}
      </g>

      {/* 电子流：正向导通时电子由 N 区流向 P 区（画面向右 → 向左） */}
      <g opacity={p(f, beats[0] + 2, 16) * 0.8}>
        {[700, 880, 1120, 1340].map((y, i) => (
          <g key={y} opacity={0.55 + (i % 2) * 0.25}>
            <line x1={2140} y1={y} x2={1452} y2={y} stroke={PAL.ok} strokeWidth={5}
              strokeDasharray="26 16" strokeDashoffset={-((f * 2.4) % 42)}/>
            <path d={`M1452,${y} l34,-16 l0,32 z`} fill={PAL.ok}/>
          </g>
        ))}
      </g>
    </g>
  );
};

export const ForwardS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 14);
  const s1 = p(f, beats[1] + 2, 16);
  const s2 = p(f, beats[2] + 2, 14);
  const s4 = p(f, beats[4] + 2, 14);
  const s5 = p(f, beats[5] + 2, 14);

  const shrink = ease(p(f, beats[1] + 2, 24));
  const step = 110 - 26 * shrink;
  const ecn = 540 + step;
  const evn = 660 + step;

  return (
    <g fontFamily={F}>
      <Head op={s0} title="加正压" sub="正极接 P、负极接 N —— 外电场和内建电场反着来" w={900}/>

      <Panel x={90} y={268} w={890} h={560} fill="rgba(5,8,14,0.94)"/>

      <g opacity={s1}>
        <Txt x={126} y={322} s={24} c={PAL.ink} mono bold>外加电压 V_F = 0.10 V</Txt>

        {/* 电池符号：左 + 接 P，右 − 接 N */}
        <line x1={250} y1={348} x2={250} y2={386} stroke={PAL.ok} strokeWidth={4}/>
        <line x1={216} y1={386} x2={284} y2={386} stroke={PAL.ok} strokeWidth={6}/>
        <line x1={232} y1={402} x2={268} y2={402} stroke={PAL.ok} strokeWidth={12}/>
        <line x1={250} y1={402} x2={250} y2={440} stroke={PAL.ok} strokeWidth={4}/>
        <Txt x={300} y={384} s={30} c={PAL.ok} mono bold>＋</Txt>
        <Txt x={300} y={424} s={30} c={PAL.ok} mono bold>−</Txt>
        <Txt x={340} y={384} s={22} c={PAL.p} mono>接 P 区（正极）</Txt>
        <Txt x={340} y={424} s={22} c={PAL.n} mono>接 N 区（负极）</Txt>
      </g>

      {/* 能带台阶变矮 */}
      <g opacity={p(f, beats[1] + 2, 18)}>
        <line x1={700} y1={540 + 110} x2={950} y2={540 + 110} stroke={PAL.faint}
          strokeWidth={1.4} strokeDasharray="8 8" opacity={0.75}/>
        <Txt x={824} y={540 + 98} s={15} c={PAL.faint} a="middle" mono>原来的高度</Txt>

        <path d={`M150,540 H520 C 580,540 620,${ecn} 700,${ecn} H950`}
          fill="none" stroke={PAL.n} strokeWidth={5} strokeLinecap="round"/>
        <path d={`M150,660 H520 C 580,660 620,${evn} 700,${evn} H950`}
          fill="none" stroke={PAL.p} strokeWidth={5} strokeLinecap="round"/>
        <line x1={600} y1={540} x2={600} y2={ecn} stroke={PAL.ink} strokeWidth={2} opacity={0.65}/>
        <line x1={588} y1={540} x2={614} y2={540} stroke={PAL.ink} strokeWidth={2} opacity={0.65}/>
        <line x1={588} y1={ecn} x2={614} y2={ecn} stroke={PAL.ink} strokeWidth={2} opacity={0.65}/>
        <Txt x={622} y={524} s={20} c={PAL.ink} mono>q(V_bi − V)</Txt>
        <Txt x={140} y={534} s={17} c={PAL.n} a="end" mono>E_C</Txt>
        <Txt x={140} y={654} s={17} c={PAL.p} a="end" mono>E_V</Txt>
      </g>

      <g opacity={s2}>
        <Txt x={126} y={726} s={23} c={PAL.depl} mono>台阶 0.70 V → 0.60 V（只矮 0.10 V）</Txt>
      </g>

      <g opacity={s5}>
        <Txt x={126} y={786} s={26} c={PAL.ok} mono bold>每 60 mV　→　电流 ×10</Txt>
      </g>

      <g opacity={s4 * 0.9}>
        <Txt x={960} y={892} s={22} c={PAL.dim} a="middle">翻过去的电子多了四十多倍</Txt>
      </g>

      <g opacity={s1 * 0.95}>
        <Txt x={1180} y={944} s={22} c={PAL.ok}>绿箭头 = 电子流：N 区 → P 区（向左）</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   08 扩散长度：P 区内电子轨迹 + L 标尺（从界面起算）+ 换算表
   ============================================================ */
export const DiffusionW: React.FC<SP> = ({f, beats, cam}) => {
  const tracks = [
    {y: 500, len: 320, d: 0},
    {y: 760, len: 560, d: 9},
    {y: 1020, len: 820, d: 18},
  ];

  return (
    <g>
      {tracks.map((tr, i) => {
        const run = ease(p(f, beats[1] + tr.d + 6, 46));
        const x2 = 1540 - tr.len * run;
        const dead = run > 0.98 ? 1 : 0;
        return (
          <g key={i}>
            <line x1={1540} y1={tr.y} x2={x2} y2={tr.y}
              stroke={PAL.depl} strokeWidth={3} strokeDasharray="12 9" opacity={0.55 * run}/>
            {dead === 0 && <Carrier x={x2} y={tr.y} kind="e" r={13} op={1}/>}
            {dead === 1 && (
              <>
                <circle cx={x2} cy={tr.y} r={30} fill={PAL.depl} opacity={0.16}/>
                <line x1={x2 - 16} y1={tr.y - 16} x2={x2 + 16} y2={tr.y + 16} stroke={PAL.depl} strokeWidth={3} opacity={0.7}/>
                <line x1={x2 + 16} y1={tr.y - 16} x2={x2 - 16} y2={tr.y + 16} stroke={PAL.depl} strokeWidth={3} opacity={0.7}/>
              </>
            )}
          </g>
        );
      })}

      {/* P 区里本来就有的空穴（少子是电子） */}
      {[560, 820, 1080].map((y, i) => {
        const d = Math.sin(f * 0.03 + i) * 16;
        return <Carrier key={`h${i}`} x={900 + i * 130 + d} y={y + 70} kind="h" r={9} op={0.55}/>;
      })}
    </g>
  );
};

export const DiffusionS: React.FC<SP> = ({f, beats, cam}) => {
  const s0 = p(f, beats[0] + 2, 14);
  const s1 = p(f, beats[1] + 2, 14);
  const s5 = p(f, beats[5] + 2, 14);
  const s7 = p(f, beats[7] + 2, 14);
  const s8 = p(f, beats[8] + 2, 14);

  const xj = sx(cam, JX);
  const xl = xj - cam.s * 820;

  const rows = [["1 μs", "60 μm"], ["10 μs", "190 μm"], ["100 μs", "600 μm"]];

  return (
    <g fontFamily={F}>
      <Head op={s0} title="少子能走多远" sub="翻过去的电子在 P 区里成了异类，走一段就撞上，然后消失" w={1000}/>

      {/* L 标尺：从界面 1600 起算 */}
      <g opacity={s5}>
        <Panel x={xl - 20} y={754} w={xj - xl + 40} h={106} fill="rgba(4,7,12,0.94)" stroke="rgba(94,230,168,0.3)"/>
        <Txt x={(xl + xj) / 2} y={792} s={24} c={PAL.ok} a="middle" mono bold>L（扩散长度）</Txt>
        <line x1={xl} y1={822} x2={xj} y2={822} stroke={PAL.ok} strokeWidth={3}/>
        <line x1={xl} y1={808} x2={xl} y2={836} stroke={PAL.ok} strokeWidth={3}/>
        <line x1={xj} y1={808} x2={xj} y2={836} stroke={PAL.ok} strokeWidth={3}/>
        <Txt x={(xl + xj) / 2} y={850} s={17} c={PAL.dim} a="middle" mono>← 从界面 x=1600 起算</Txt>
      </g>

      <g opacity={s1}>
        <rect x={xj + 6} y={760} width={62} height={30} rx={6} fill="rgba(4,7,12,0.92)"/>
        <Txt x={xj + 14} y={782} s={18} c={PAL.depl} mono>界面</Txt>
      </g>

      {/* 右侧换算表 */}
      <g opacity={p(f, beats[6] + 2, 16)}>
        <Panel x={1092} y={268} w={760} h={430} fill="rgba(5,8,14,0.94)"/>
        <Txt x={1124} y={330} s={40} c={PAL.ink} mono bold>L = √(D·τ)</Txt>
        <Txt x={1124} y={372} s={19} c={PAL.dim}>D = 36 cm²/s（硅少子）</Txt>
        <Txt x={1124} y={418} s={18} c={PAL.dim} mono>寿　命</Txt>
        <Txt x={1420} y={418} s={18} c={PAL.dim} mono>扩散长度</Txt>
        {rows.map(([a, b], i) => (
          <g key={i} opacity={p(f, beats[6] + 8 + i * 12, 10)}>
            <Txt x={1124} y={466 + i * 52} s={26} c={PAL.dim} mono>{a}</Txt>
            <Txt x={1420} y={466 + i * 52} s={26} c={PAL.depl} mono>{b}</Txt>
            <line x1={1110} y1={482 + i * 52} x2={1820} y2={482 + i * 52} stroke={PAL.faint} strokeWidth={1}/>
          </g>
        ))}
        <Txt x={1124} y={646} s={21} c={PAL.ok} mono>τ ×10　→　L ×3.2（平方根）</Txt>
      </g>

      <g opacity={s7 * 0.95}>
        <Txt x={1092} y={740} s={22} c={PAL.ink}>L 短 → 能穿过结区的少</Txt>
        <Txt x={1092} y={776} s={22} c={PAL.n}>→ 反向漏电就大</Txt>
      </g>

      <g opacity={s8}>
        <Txt x={960} y={890} s={22} c={PAL.dim} a="middle">这条路的长短，直接决定反向电流的大小</Txt>
      </g>
    </g>
  );
};

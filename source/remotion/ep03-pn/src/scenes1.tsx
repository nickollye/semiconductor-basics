import React from "react";
import {PAL, F, MONO, JX, DL, DR, SiAtom, Carrier, drift, p, ease, seq, sx, sy, Panel, Head, Txt, Note} from "./world";
import {SiBlock} from "./block";

type SP = {f: number; beats: number[]; t: number; cam: any};

/* ============================================================
   01 开场：全景 16×6，耗尽区可见，标尺 0.33 μm
   ============================================================ */
export const IntroW: React.FC<SP> = () => null;

export const IntroS: React.FC<SP> = ({f, beats, cam}) => {
  const a1 = p(f, beats[0] + 1, 18);
  const a2 = p(f, beats[1] + 2, 18);
  const a3 = p(f, beats[2] + 2, 22);

  const x0 = sx(cam, DL);
  const x1 = sx(cam, DR);
  const yR = sy(cam, 1440);
  const xj = sx(cam, JX);

  return (
    <g fontFamily={F}>
      <Head op={a1} title="凭空出现的电场"
        sub="一块硅片：左边掺硼 B（P 型），右边掺磷 P（N 型），中间什么都没做"/>

      {/* 标尺：耗尽区宽度 */}
      <g opacity={p(f, beats[1] + 6, 20) * 0.95}>
        <line x1={x0} y1={yR} x2={x1} y2={yR} stroke={PAL.depl} strokeWidth={3}/>
        <line x1={x0} y1={yR - 11} x2={x0} y2={yR + 11} stroke={PAL.depl} strokeWidth={3}/>
        <line x1={x1} y1={yR - 11} x2={x1} y2={yR + 11} stroke={PAL.depl} strokeWidth={3}/>
        <line x1={xj} y1={yR - 18} x2={xj} y2={yR + 18} stroke={PAL.depl} strokeWidth={2} strokeDasharray="4 4"/>
        <Txt x={(x0 + x1) / 2} y={yR + 40} s={30} c={PAL.depl} a="middle" mono bold>
          W = 0.33 μm
        </Txt>
        <Txt x={(x0 + x1) / 2} y={yR + 70} s={20} c={PAL.dim} a="middle" mono ls={4}>
          耗 尽 区
        </Txt>
      </g>

      {/* 两侧类型 */}
      <g opacity={p(f, beats[0] + 8, 20)}>
        <Panel x={96} y={sy(cam, 1360)} w={330} h={58} fill="rgba(255,95,109,0.10)" stroke="rgba(255,95,109,0.45)"/>
        <Txt x={261} y={sy(cam, 1360) + 39} s={26} c={PAL.p} a="middle" mono>P 型 · 硼 B⁻ + 空穴</Txt>
        <Panel x={1494} y={sy(cam, 1360)} w={330} h={58} fill="rgba(92,200,232,0.10)" stroke="rgba(92,200,232,0.45)"/>
        <Txt x={1659} y={sy(cam, 1360) + 39} s={26} c={PAL.n} a="middle" mono>N 型 · 磷 P⁺ + 电子</Txt>
      </g>

      {/* 0.70 V 卡片 */}
      <g opacity={a3}>
        <Panel x={1490} y={548} w={392} h={166} fill="rgba(4,7,12,0.88)" stroke="rgba(255,209,102,0.32)"/>
        <Txt x={1686} y={626} s={66} c={PAL.depl} a="middle" mono bold>0.70 V</Txt>
        <Txt x={1686} y={668} s={19} c={PAL.dim} a="middle" mono ls={5}>BUILT-IN POTENTIAL</Txt>
        <Txt x={1686} y={696} s={17} c={PAL.dim} a="middle">没人通电，它自己就有</Txt>
      </g>

      {/* 结面标记 */}
      <g opacity={a2 * 0.9}>
        <path d={`M${xj},${sy(cam, 306)} l-13,-22 l26,0 z`} fill={PAL.depl} opacity={0.9}/>
      </g>
    </g>
  );
};

/* ============================================================
   02 掺杂：两块独立硅块，左掺硼 B、右掺磷 P
   ============================================================ */
export const NeutralW: React.FC<SP> = ({f, beats}) => {
  const inL = p(f, beats[0] + 2, 20);
  /* 台词顺序：b2 硼、b3 空穴变负离子、b4 磷、b5 电子变正离子 */
  const bFall = p(f, beats[1] + 2, 36);
  const bHi = p(f, beats[1] + 36, 14);
  const cL = p(f, beats[2] + 2, 20) * 0.9;
  const pFall = p(f, beats[3] + 2, 36);
  const pHi = p(f, beats[3] + 36, 14);
  const esc = p(f, beats[4] + 4, 26);
  const ion = p(f, beats[4] + 2, 18);
  const cR = p(f, beats[4] + 10, 20) * 0.9;

  return (
    <g>
      <SiBlock x={400} y={620} cols={4} rows={4}
        type={bFall > 0.02 ? "P" : "pure"} dopCell={[1, 1]} fall={bFall}
        highlight={bHi} carriers={cL} f={f} op={inL}/>

      <SiBlock x={1500} y={620} cols={4} rows={4}
        type={pFall > 0.02 ? "N" : "pure"} dopCell={[1, 1]} fall={pFall}
        highlight={pHi} carriers={cR} f={f} op={inL}/>

      {/* 磷的第五个电子跑掉 */}
      {esc > 0.02 && esc < 1 && (
        <Carrier x={1700 + 130 + esc * 240} y={820 - esc * 200} kind="e" r={11}
          op={esc < 0.85 ? 1 : 1 - (esc - 0.85) * 6}/>
      )}

      {/* P⁺ 之后的自由电子，在右块里游走（压在块内，不碰上方标题） */}
      {esc > 0.95 && (
        <Carrier x={1880 + Math.sin(f * 0.04) * 50} y={722 + Math.cos(f * 0.03) * 40}
          kind="e" r={10} op={0.9}/>
      )}

      {/* 左块里留下的空穴，绕着 B⁻ 游走 */}
      {cL > 0.2 && (
        <Carrier x={640 + Math.sin(f * 0.035 + 1.2) * 42} y={880 + Math.cos(f * 0.029) * 34}
          kind="h" r={10} op={0.9 * cL}/>
      )}

      {/* 掺进去之后：杂质在整块硅里到处都有（b6 之后示意分布） */}
      {p(f, beats[5] + 4, 20) > 0.02 && (
        <g opacity={0.55 * p(f, beats[5] + 4, 20)}>
          {[[400, 620], [1000, 1020]].map(([dx, dy], i) => (
            <g key={`xb${i}`}>
              <circle cx={dx} cy={dy} r={26} fill="#0b1220" stroke={PAL.p} strokeWidth={2.4}/>
              <text x={dx} y={dy + 9} fill={PAL.p} fontSize={26} fontWeight={800}
                textAnchor="middle" fontFamily={MONO}>B</text>
            </g>
          ))}
          {[[1500, 620], [2100, 1020]].map(([dx, dy], i) => (
            <g key={`xn${i}`}>
              <circle cx={dx} cy={dy} r={26} fill="#0b1220" stroke={PAL.n} strokeWidth={2.4}/>
              <text x={dx} y={dy + 9} fill={PAL.n} fontSize={26} fontWeight={800}
                textAnchor="middle" fontFamily={MONO}>P</text>
            </g>
          ))}
        </g>
      )}

      {/* 离子化后的标记 */}
      {ion > 0.1 && (
        <g opacity={ion}>
          <circle cx={1700} cy={820} r={26 * 2.05} fill="none" stroke={PAL.n}
            strokeWidth={2.5} strokeDasharray="9 7" opacity={0.75}/>
        </g>
      )}
    </g>
  );
};

const Mag: React.FC<{
  cx: number; cy: number; kind: "B" | "P"; op: number;
  line: string; sub: string; esc?: number; f: number;
}> = ({cx, cy, kind, op, line, sub, esc = 0, f}) => {
  const c = kind === "B" ? PAL.p : PAL.n;
  const ar = 46;
  const R = 132;
  return (
    <g opacity={op}>
      <circle cx={cx} cy={cy} r={R} fill="rgba(4,7,12,0.95)" stroke={c}
        strokeWidth={2} strokeDasharray="10 9" opacity={0.95}/>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={c} strokeWidth={6} opacity={0.06}/>

      <g transform={`translate(${cx},${cy - 38})`}>
        <circle cx={0} cy={0} r={ar * 1.9} fill={c} opacity={0.10}/>
        <circle cx={0} cy={0} r={ar} fill="#0b1220" stroke={c} strokeWidth={3}/>
        <text x={0} y={ar * 0.36} fill={c} fontSize={ar * 1.02} fontWeight={800}
          textAnchor="middle" fontFamily={MONO}>{kind}</text>

        {[45, 135, 225, 315].map((a, i) => {
          const rad = (a * Math.PI) / 180;
          const ex = Math.cos(rad) * ar * 1.55;
          const ey = Math.sin(rad) * ar * 1.55;
          if (kind === "B" && i === 3) {
            return <circle key={i} cx={ex} cy={ey} r={ar * 0.2} fill="none"
              stroke={PAL.p} strokeWidth={2} strokeDasharray="3 3" opacity={0.9}/>;
          }
          return <circle key={i} cx={ex} cy={ey} r={ar * 0.18} fill={c} opacity={0.95}/>;
        })}

        {kind === "P" && (
          <circle cx={ar * 2.15 + esc * 90} cy={-esc * 110} r={ar * 0.2}
            fill="#dff7ff" opacity={1 - esc}/>
        )}
        {kind === "P" && esc < 0.02 && (
          <circle cx={ar * 2.15} cy={0} r={ar * 0.2} fill="#dff7ff"/>
        )}
      </g>

      <Txt x={cx} y={cy + 48} s={18} c={c} a="middle" mono bold>{line}</Txt>
      <Txt x={cx} y={cy + 72} s={15} c={PAL.dim} a="middle">{sub}</Txt>
    </g>
  );
};

export const NeutralS: React.FC<SP> = ({f, beats, cam}) => {
  const s0 = p(f, beats[0] + 2, 16);
  const s1 = p(f, beats[1] + 2, 14);
  const s2 = p(f, beats[2] + 2, 14);
  const s3 = p(f, beats[3] + 2, 14);
  const s4 = p(f, beats[4] + 2, 14);
  const s5 = p(f, beats[5] + 2, 16);

  const esc = p(f, beats[4] + 4, 26);
  const magB = s1;                     // 硼：b2 起
  const magP = s3;                     // 磷：b4 起
  const magL = 760, magR = 1160, magY = 476;   // 关于 960 左右对称

  const pAtom = {x: sx(cam, 1700), y: sy(cam, 820)};
  const bAtom = {x: sx(cam, 600), y: sy(cam, 820)};

  return (
    <g fontFamily={F}>
      <Head op={s0} title="两块硅，各掺一样" sub="掺了杂质的硅，对外带电吗？"/>

      {/* 块标题 */}
      <g opacity={s0 * (1 - s4)}>
        <Txt x={585} y={330} s={26} c={PAL.dim} a="middle" mono>硅块 ①　纯硅</Txt>
      </g>
      <g opacity={s0 * (1 - s3)}>
        <Txt x={1410} y={330} s={26} c={PAL.dim} a="middle" mono>硅块 ②　纯硅</Txt>
      </g>
      <g opacity={s2 * (1 - s5)}>
        <Txt x={585} y={330} s={28} c={PAL.p} a="middle" mono bold>P 型 · 掺硼 B（三价）</Txt>
      </g>
      <g opacity={s3 * (1 - s5)}>
        <Txt x={1410} y={330} s={28} c={PAL.n} a="middle" mono bold>N 型 · 掺磷 P（五价）</Txt>
      </g>

      {/* 放大镜：磷（右） */}
      <g opacity={magP}>
        <line x1={pAtom.x} y1={pAtom.y} x2={magR + 92} y2={magY + 34}
          stroke={PAL.n} strokeWidth={1.6} strokeDasharray="6 7" opacity={0.55}/>
        <Mag cx={magR} cy={magY} kind="P" op={magP} f={f}
          esc={esc}
          line={s3 > 0.3 ? "P⁺ 正离子" : "P 有 5 个价电子"}
          sub={s3 > 0.3 ? "少一个电子 → 带正电" : "四个成键，第五个松"}/>
      </g>

      {/* 放大镜：硼（左，与磷对称） */}
      <g opacity={magB}>
        <line x1={bAtom.x} y1={bAtom.y} x2={magL - 92} y2={magY + 34}
          stroke={PAL.p} strokeWidth={1.6} strokeDasharray="6 7" opacity={0.55}/>
        <Mag cx={magL} cy={magY} kind="B" op={magB} f={f}
          line="B 只有 3 个价电子" sub="缺一个键 → 空穴"/>
      </g>

      {/* 结果 */}
      <Note op={s5} c={PAL.ok} w={1180}>
        跑掉的负电 + 留下的正电 = 0　→　两块对外都不带电（万用表 0.00 V）
      </Note>

      <g opacity={s2 * (1 - s3)}>
        <Txt x={1410} y={902} s={22} c={PAL.n} a="middle">温度一够，第五个电子就跑了</Txt>
      </g>
      <g opacity={s3 * (1 - s4)}>
        <Txt x={1410} y={902} s={22} c={PAL.n} a="middle">留下 P⁺，跑掉 e⁻ —— 净电荷还是 0</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   03 贴合：右块平移靠拢 → 载流子流向中线 → 复合闪光 → 留离子
   ============================================================ */
export const ContactW: React.FC<SP> = ({f, beats}) => {
  const appear = p(f, beats[0] + 1, 16);
  const move = ease(p(f, beats[0] + 12, 54));      // 1.8 s
  const flow = p(f, beats[2] + 4, 50);
  const recomb = p(f, beats[3] + 2, 30);
  const ion = p(f, beats[4] + 2, 24);

  const XR = 2200 - 400 * move;
  const rows = [660, 840, 1020, 1180];

  return (
    <g>
      {/* 贴合后：一整块，中间没有缝 */}
      <g opacity={appear * Math.max(0, (move - 0.35) / 0.65)}>
        <rect x={948} y={548} width={652} height={684} fill="rgba(255,95,109,0.07)"/>
        <rect x={1600} y={548} width={852} height={684} fill="rgba(92,200,232,0.07)"/>
        <rect x={948} y={548} width={1504} height={684} rx={6} fill="none"
          stroke={PAL.faint} strokeWidth={1.6} opacity={0.9}/>
      </g>

      <SiBlock x={1000} y={600} cols={4} rows={4} type="P" dopCell={[1, 2]}
        fall={1} carriers={0.55 * (1 - flow * 0.55)} f={f} op={appear}
        bg={move < 0.35}/>

      <SiBlock x={XR} y={600} cols={4} rows={4} type="N" dopCell={[1, 2]}
        fall={1} carriers={0.55 * (1 - flow * 0.55)} f={f} op={appear}
        bg={move < 0.35}/>

      {/* 载流子从两侧流向中线 */}
      {rows.map((y, i) => {
        const k = Math.max(0, Math.min(1, flow * 1.55 - i * 0.10));
        if (k <= 0 || recomb > 0.96) return null;
        const xh = 1240 + (1572 - 1240) * ease(k);
        const xe = 1960 - (1960 - 1628) * ease(k);
        return (
          <g key={i} opacity={Math.max(0, 1 - Math.max(0, (recomb - i * 0.12)) * 1.6)}>
            <Carrier x={xh} y={y} kind="h" r={13} op={1}/>
            <Carrier x={xe} y={y} kind="e" r={13} op={1}/>
          </g>
        );
      })}

      {/* 复合闪光 */}
      {rows.map((y, i) => {
        const k = Math.max(0, Math.min(1, (recomb - i * 0.13) * 2.6));
        if (k <= 0 || k >= 1) return null;
        return (
          <g key={`r${i}`}>
            <circle cx={JX} cy={y} r={70 * k} fill="#fff" opacity={0.5 * (1 - k)}/>
            <circle cx={JX} cy={y} r={130 * k} fill={PAL.depl} opacity={0.28 * (1 - k)}/>
            <circle cx={JX} cy={y} r={20 * (1 - k)} fill="#fff" opacity={0.9 * (1 - k)}/>
          </g>
        );
      })}

      {/* 留下的离子 */}
      <g opacity={ion}>
        {rows.map((y, i) => (
          <g key={`i${i}`}>
            <rect x={JX - 96} y={y - 13} width={26} height={26} rx={4} fill={PAL.p}
              stroke="#060910" strokeWidth={2}/>
            <text x={JX - 83} y={y + 8} fill="#1a0508" fontSize={20} fontWeight={800}
              textAnchor="middle" fontFamily={MONO}>−</text>
            <rect x={JX + 70} y={y - 13} width={26} height={26} rx={4} fill={PAL.n}
              stroke="#060910" strokeWidth={2}/>
            <text x={JX + 83} y={y + 8} fill="#04161c" fontSize={20} fontWeight={800}
              textAnchor="middle" fontFamily={MONO}>+</text>
          </g>
        ))}
      </g>

      {/* 结面 */}
      <line x1={JX} y1={548} x2={JX} y2={1232} stroke={PAL.depl} strokeWidth={2}
        strokeDasharray="10 12" opacity={0.4 + 0.5 * move}/>
    </g>
  );
};

export const ContactS: React.FC<SP> = ({f, beats}) => {
  const s = [0, 1, 2, 3, 4, 5, 6].map((i) => p(f, beats[i] + 2, 13));

  return (
    <g fontFamily={F}>
      <Head op={s[0]} title="贴死之后" sub="两块硅合成一整块晶体，交界处的浓度差大得离谱"/>

      <Note op={seq(f, beats, 1)} c={PAL.dim}>这边电子多（N），那边空穴多（P）—— 浓度差把载流子往中间推</Note>
      <Note op={seq(f, beats, 2)} c={PAL.depl}>于是它们开始互相渗透：载流子从两侧向中线流</Note>
      <Note op={seq(f, beats, 3)}>每跑过去一个电子，就撞上一个空穴，两个一起消失</Note>
      <Note op={seq(f, beats, 4)} c={PAL.depl}>跑掉的位置空出来，只剩不能动的离子</Note>
      <Note op={seq(f, beats, 5)}>
        <tspan fill={PAL.p}>硼那边剩负离子 B⁻</tspan>
        <tspan fill={PAL.n}>　磷那边剩正离子 P⁺</tspan>
      </Note>

      <g opacity={s[2] * 0.9}>
        <Txt x={640} y={894} s={24} c={PAL.p} a="middle" mono>P 型 · 硼 B</Txt>
        <Txt x={1280} y={894} s={24} c={PAL.n} a="middle" mono>N 型 · 磷 P</Txt>
      </g>

      <g opacity={s[6]}>
        <Txt x={960} y={932} s={25} c={PAL.ok} a="middle">中间这一层，第一次带上了电</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   04 停下：载流子冲向耗尽区被弹回 + 大红叉
   ============================================================ */
export const BalanceW: React.FC<SP> = ({f, beats, cam}) => {
  const bounce = p(f, beats[2] + 2, 20);
  const xIn = DL;    // 1300  P 侧耗尽区边界
  const xOut = DR;   // 2100  N 侧耗尽区边界
  const ROWS = [470, 650, 830, 1010, 1190];

  /* 一颗载流子：推进（末段减速）→ 抵住 → 弹回并加速离开 */
  const one = (y: number, seed: number, side: "p" | "n") => {
    const per = 108;
    const ph = ((f + seed * 27 + (side === "p" ? 0 : 54)) % per) / per;
    let d: number;
    let dir = -1;         // −1 朝界面推进，+1 被弹回
    let hit = 0;
    if (ph < 0.50) {
      const k = ph / 0.50;
      const e = 1 - Math.pow(1 - k, 2.2);       // 先快后慢：贴边时明显减速
      d = 250 - 202 * e;                        // 250 → 48
    } else if (ph < 0.60) {
      const k = (ph - 0.50) / 0.10;
      d = 48 - 5 * Math.sin(k * Math.PI);       // 压住边界一点点
      hit = Math.sin(k * Math.PI);
    } else {
      const k = (ph - 0.60) / 0.40;
      d = 43 + 207 * k * k;                     // 弹回，越走越快
      dir = 1;
    }
    const x = side === "p" ? xIn - d : xOut + d;
    const c = side === "p" ? PAL.p : PAL.n;
    const tx = x - dir * 160;
    return (
      <g key={`${side}${seed}`}>
        {/* 轨迹：一条尾迹 + 两个余影，方向一眼看得出 */}
        <line x1={tx} y1={y} x2={x - dir * 16} y2={y} stroke={c} strokeWidth={6}
          opacity={0.32} strokeLinecap="round"/>
        {[44, 84].map((dd, k) => (
          <circle key={k} cx={x - dir * dd} cy={y} r={10 - k * 3} fill={c}
            opacity={0.3 - k * 0.1}/>
        ))}
        {hit > 0.05 && (
          <g>
            <circle cx={side === "p" ? xIn : xOut} cy={y} r={36 * hit} fill="none"
              stroke={PAL.depl} strokeWidth={4} opacity={0.5 * hit}/>
            <line x1={side === "p" ? xIn : xOut} y1={y - 46} x2={side === "p" ? xIn : xOut} y2={y + 46}
              stroke={PAL.depl} strokeWidth={6} opacity={0.5 * hit} strokeLinecap="round"/>
          </g>
        )}
        <Carrier x={x} y={y} kind={side === "p" ? "h" : "e"} r={18}
          op={0.78 + 0.22 * bounce}/>
      </g>
    );
  };

  return (
    <g>
      {ROWS.map((y, i) => one(y, i, "p"))}
      {ROWS.map((y, i) => one(y, i, "n"))}

      {/* 大红叉：压在结界面上，说明扩散不可能无限继续 */}
      <g opacity={p(f, beats[0] + 6, 12) * 0.92}>
        <line x1={JX - 172} y1={752} x2={JX + 172} y2={1048} stroke="#000" strokeWidth={34} opacity={0.55}/>
        <line x1={JX + 172} y1={752} x2={JX - 172} y2={1048} stroke="#000" strokeWidth={34} opacity={0.55}/>
        <line x1={JX - 172} y1={752} x2={JX + 172} y2={1048} stroke={PAL.bad} strokeWidth={22}/>
        <line x1={JX + 172} y1={752} x2={JX - 172} y2={1048} stroke={PAL.bad} strokeWidth={22}/>
      </g>
    </g>
  );
};

export const BalanceS: React.FC<SP> = ({f, beats, cam}) => {
  const s = [0, 1, 2, 3, 4, 5].map((i) => p(f, beats[i] + 2, 14));
  const xdl = sx(cam, DL);
  const xj = sx(cam, JX);
  const xdr = sx(cam, DR);

  return (
    <g fontFamily={F}>
      <Head op={s[0]} title="它为什么停下来" sub="扩散不会一直进行 —— 因为带电的那一层自己建了电场"/>

      {/* 说明条：只占左侧 P 区，绝不压结界/耗尽区 */}
      <Note op={seq(f, beats, 1)} c={PAL.depl} x={36} y={252} w={640} s={24}>耗尽区里的离子 → 建起一个指向 P 区的电场</Note>
      <Note op={seq(f, beats, 2)} x={36} y={252} w={640} s={24}>电场把想继续扩散的载流子推回去（看右侧弹回）</Note>
      <Note op={seq(f, beats, 3)} x={36} y={252} w={640} s={24}>越推越狠，直到和扩散打成平手</Note>
      <Note op={seq(f, beats, 4)} c={PAL.ok} x={36} y={252} w={640} s={24}>这个平手的位置，就是最终稳定下来的边界</Note>

      {/* 两侧厚度：x_p·N_A = x_n·N_D */}
      <g opacity={s[5]}>
        <Panel x={110} y={470} w={520} h={150} fill="rgba(4,7,12,0.82)"/>
        <Txt x={134} y={512} s={25} c={PAL.ink} mono>两侧露出的电荷量必须相等</Txt>
        <Txt x={134} y={556} s={25} c={PAL.depl} mono bold>x_p · N_A　=　x_n · N_D</Txt>
        <Txt x={134} y={596} s={21} c={PAL.dim} mono>300 × N_A = 500 × N_D　（P 侧掺杂更重 → 更窄）</Txt>
      </g>

      {/* 世界对齐的宽度标注 */}
      <g opacity={s[5] * 0.95}>
        <line x1={xdl} y1={886} x2={xdr} y2={886} stroke={PAL.depl} strokeWidth={2.5}/>
        <line x1={xdl} y1={874} x2={xdl} y2={898} stroke={PAL.depl} strokeWidth={2.5}/>
        <line x1={xdr} y1={874} x2={xdr} y2={898} stroke={PAL.depl} strokeWidth={2.5}/>
        <line x1={xj} y1={870} x2={xj} y2={902} stroke={PAL.depl} strokeWidth={2} strokeDasharray="4 4"/>
        <Txt x={(xdl + xj) / 2} y={920} s={21} c={PAL.p} a="middle" mono>x_p 300</Txt>
        <Txt x={(xj + xdr) / 2} y={920} s={21} c={PAL.n} a="middle" mono>x_n 500</Txt>
      </g>
    </g>
  );
};

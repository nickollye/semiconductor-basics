import React from "react";
import {PAL, F, MONO, JX, DL, DR, p, ease, sx, sy, Panel, Head, Txt} from "./world";

type SP = {f: number; beats: number[]; t: number; cam: any};

/* ============================================================
   13 电容：极板 + 电荷积累 + 1/C² 曲线
   ============================================================ */
export const CapW: React.FC<SP> = ({f, beats}) => {
  const plate = p(f, beats[1] + 2, 20);
  const acc = p(f, beats[1] + 20, 60);
  const xl = 1210, xr = 2250;

  return (
    <g opacity={plate}>
      {/* 两块极板（正好在耗尽区两个边界上） */}
      <line x1={xl} y1={200} x2={xl} y2={1400} stroke={PAL.p} strokeWidth={12} opacity={0.9}/>
      <line x1={xr} y1={200} x2={xr} y2={1400} stroke={PAL.n} strokeWidth={12} opacity={0.9}/>
      <rect x={xl - 60} y={200} width={60} height={1200} fill="rgba(255,95,109,0.08)"/>
      <rect x={xr} y={200} width={60} height={1200} fill="rgba(92,200,232,0.08)"/>

      {/* 中间绝缘 */}
      {[380, 620, 860, 1100, 1340].map((y) => (
        <line key={y} x1={xl + 30} y1={y} x2={xr - 30} y2={y}
          stroke={PAL.depl} strokeWidth={2} strokeDasharray="10 12" opacity={0.28}/>
      ))}
      <text x={1730} y={1340} fill={PAL.depl} fontSize={34} textAnchor="middle"
        fontFamily={MONO} opacity={0.5} letterSpacing="8">绝缘</text>

      {/* 电荷往极板上堆 */}
      {Array.from({length: 8}, (_, i) => {
        const k = Math.max(0, Math.min(1, acc * 1.6 - i * 0.095));
        if (k <= 0) return null;
        const y = 320 + i * 152;
        const off = (1 - ease(k)) * 150;
        return (
          <g key={i} opacity={k}>
            <circle cx={xl - 32 - off} cy={y} r={22} fill={PAL.p} opacity={0.9}/>
            <text x={xl - 32 - off} y={y + 11} fill="#1a0508" fontSize={30} fontWeight={800}
              textAnchor="middle" fontFamily={MONO}>−</text>
            <circle cx={xr + 32 + off} cy={y} r={22} fill={PAL.n} opacity={0.9}/>
            <text x={xr + 32 + off} y={y + 11} fill="#04161c" fontSize={30} fontWeight={800}
              textAnchor="middle" fontFamily={MONO}>+</text>
          </g>
        );
      })}

      {/* 耗尽区变宽 → 极板间距变大 */}
      <g opacity={p(f, beats[2] + 4, 40) * 0.8}>
        <line x1={xl} y1={1460} x2={xr} y2={1460} stroke={PAL.depl} strokeWidth={3}/>
        <line x1={xl} y1={1444} x2={xl} y2={1476} stroke={PAL.depl} strokeWidth={3}/>
        <line x1={xr} y1={1444} x2={xr} y2={1476} stroke={PAL.depl} strokeWidth={3}/>
        <text x={(xl + xr) / 2} y={1510} fill={PAL.depl} fontSize={30} textAnchor="middle"
          fontFamily={MONO}>d = W（反偏越大，d 越大）</text>
      </g>
    </g>
  );
};

export const CapS: React.FC<SP> = ({f, beats, cam}) => {
  const s = [0, 1, 2, 3, 4, 5].map((i) => p(f, beats[i] + 2, 13));
  const xl = sx(cam, 1210);
  const xr = sx(cam, 2250);

  return (
    <g fontFamily={F}>
      <Head op={s[0]} title="它还是个电容" sub="两个带电面，中间隔着绝缘的耗尽区"/>

      <g opacity={s[1]}>
        <Txt x={xl - 60} y={330} s={22} c={PAL.p} a="end" mono>−σ</Txt>
        <Txt x={xr + 66} y={330} s={22} c={PAL.n} mono>+σ</Txt>
      </g>

      {/* 1/C² 图 */}
      <g opacity={s[2]}>
        <Panel x={1060} y={268} w={800} h={480} fill="rgba(5,8,14,0.95)" stroke="rgba(94,230,168,0.2)"/>
        <line x1={1100} y1={700} x2={1800} y2={700} stroke={PAL.faint} strokeWidth={1.8}/>
        <line x1={1100} y1={330} x2={1100} y2={700} stroke={PAL.faint} strokeWidth={1.8}/>
        <Txt x={1780} y={734} s={18} c={PAL.dim} a="end" mono>V_R →</Txt>
        <Txt x={1092} y={322} s={18} c={PAL.dim} mono>1/C²</Txt>
        <path d="M1130,676 L1740,352" fill="none" stroke={PAL.ok} strokeWidth={4.5}/>
        <Txt x={1290} y={470} s={20} c={PAL.ok} mono>斜率 ∝ 1/N（掺杂浓度）</Txt>
        <line x1={1100} y1={676} x2={1740} y2={676} stroke={PAL.ok} strokeWidth={1.4}
          strokeDasharray="6 6" opacity={0.4}/>
        <Txt x={1120} y={666} s={16} c={PAL.dim}>截距 → V_bi</Txt>
      </g>

      <g opacity={s[3]}>
        <Txt x={1060} y={790} s={22} c={PAL.depl}>反偏 ↑ → d ↑ → C ↓（C = εA/d）</Txt>
      </g>

      <g opacity={s[4]}>
        <Panel x={1040} y={820} w={830} h={64} fill="rgba(4,7,12,0.92)"/>
        <Txt x={1455} y={860} s={20} c={PAL.ink} a="middle">正偏还有另一种电容：存起来的少子（扩散电容）</Txt>
      </g>

      <g opacity={s[5]}>
        <Txt x={960} y={916} s={21} c={PAL.dim} a="middle">关断时要被抽走 → 反向恢复；肖特基没有少子，所以快得多</Txt>
      </g>
    </g>
  );
};

/* ============================================================
   14 总结：三个答案 + 收束
   ============================================================ */
export const SumW: React.FC<SP> = () => null;

const Ans: React.FC<{y: number; n: string; q: string; a: string; op: number; c: string}> = ({y, n, q, a, op, c}) => (
  <g opacity={op}>
    <Panel x={110} y={y} w={1210} h={112} fill="rgba(6,10,18,0.9)" stroke="rgba(120,170,230,0.16)"/>
    <rect x={110} y={y} width={5} height={112} fill={c} opacity={0.9}/>
    <rect x={136} y={y + 30} width={52} height={52} rx={10} fill="none" stroke={c} strokeWidth={1.6} opacity={0.85}/>
    <Txt x={162} y={y + 68} s={26} c={c} a="middle" mono bold>{n}</Txt>
    <Txt x={210} y={y + 44} s={21} c={PAL.dim} mono>{q}</Txt>
    <Txt x={210} y={y + 84} s={26} c={PAL.ink}>{a}</Txt>
  </g>
);

export const SumS: React.FC<SP> = ({f, beats}) => {
  const s0 = p(f, beats[0] + 2, 14);
  const s1 = p(f, beats[1] + 2, 16);
  const s2 = p(f, beats[2] + 2, 16);
  const s3 = p(f, beats[3] + 2, 16);
  const fine = p(f, beats[3] + 30, 40);

  return (
    <g fontFamily={F}>
      <Head op={s0} title="它到底是什么" sub="回到开头那三个问题"/>

      <Ans y={268} n="1" c={PAL.p} op={s1}
        q="那 0.70 V 从哪来？"
        a="跑掉的载流子留下了离子，在交界处排成一层电荷"/>
      <Ans y={398} n="2" c={PAL.depl} op={s1}
        q="它为什么停在 0.33 μm？"
        a="扩散想往前，电场把它推回来 —— 两者打平手就停住"/>
      <Ans y={528} n="3" c={PAL.n} op={s2}
        q="为什么加电压它就变？"
        a="宽度跟着变：宽度变 → 电容变、电流变"/>

      <g opacity={s3}>
        <Panel x={110} y={666} w={1210} h={130} fill="rgba(94,230,168,0.07)" stroke="rgba(94,230,168,0.42)"/>
        <Txt x={140} y={716} s={24} c={PAL.ok} mono>结论</Txt>
        <Txt x={140} y={766} s={30} c={PAL.ink} bold>PN 结不是元件，是一层会自我调节的电荷。</Txt>
      </g>

      <g opacity={fine}>
        <Txt x={110} y={848} s={21} c={PAL.dim}>
          从这一层开始：扩散电容、反向恢复、击穿电压、温度漂移 —— 后面讲的每一个参数，都是它在动。
        </Txt>
      </g>
    </g>
  );
};

import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {DeviceViz, CornerDevice, InverterStack} from "./DeviceViz";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};

/* 结论条：y 固定 890–960，宽 ≤ 1100 */
export const Note: React.FC<{text: string; k: number; color?: string; w?: number}> = ({
  text, k, color = PAL.ok, w = 980,
}) => {
  if (k <= 0) return null;
  const s = 0.94 + 0.06 * pop(k);
  return (
    <g opacity={Math.min(1, k * 2.2)} transform={`translate(960,884) scale(${s}) translate(-960,-884)`}>
      <rect x={960 - w / 2} y={852} width={w} height={64} rx={12}
        fill="rgba(10,20,34,0.86)" stroke={color} strokeWidth={1.8}/>
      <text x={960} y={894} fill={color} fontSize={25} textAnchor="middle" fontWeight={700}
        fontFamily={F} stroke="#060910" strokeWidth={6} paintOrder="stroke">{text}</text>
    </g>
  );
};

/* 顶部数字表 */
export const Meter: React.FC<{
  label: string; value: number; max: number; unit?: string; k: number; color?: string;
}> = ({label, value, max, unit = "V", k, color = PAL.depl}) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)} fontFamily={MONO}>
      <text x={1520} y={110} fill={PAL.dim} fontSize={22} stroke="#060910" strokeWidth={5}
        paintOrder="stroke">{label}</text>
      <text x={1600} y={118} fill={color} fontSize={58} fontWeight={800}>{value.toFixed(2)}</text>
      <text x={1680} y={118} fill={color} fontSize={26}>{unit}</text>
      <rect x={1520} y={138} width={300} height={10} rx={5} fill="rgba(255,255,255,0.14)"/>
      <rect x={1520} y={138} width={300 * Math.min(1, value / max)} height={10} rx={5}
        fill={color} filter="url(#glowS)"/>
    </g>
  );
};

/* ============================================================
   02 反相器 —— 用真实器件剖面，不用方框
   ============================================================ */
export const V02: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 6, 18);
  const hi = f >= beats[3] + 16;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="02 · 反相器" main="两只管子串起来，共用一道栅"/>

      <g opacity={Math.min(1, k1 * 2)}>
        <InverterStack x={880} y={432} w={462} hi={hi} f={f}/>
        <text x={420} y={400} fill={PAL.p} fontSize={28} fontWeight={700} textAnchor="end"
          stroke="#060910" strokeWidth={6} paintOrder="stroke">PMOS</text>
        <text x={420} y={438} fill={hi ? PAL.bad : PAL.ok} fontSize={22} textAnchor="end"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{hi ? "关断" : "导通"}</text>
        <text x={420} y={700} fill={PAL.n} fontSize={28} fontWeight={700} textAnchor="end"
          stroke="#060910" strokeWidth={6} paintOrder="stroke">NMOS</text>
        <text x={420} y={738} fill={hi ? PAL.ok : PAL.bad} fontSize={22} textAnchor="end"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{hi ? "导通" : "关断"}</text>
      </g>

      <Note text={hi ? "输入高 → 下管通 → 输出接地" : "输入低 → 上管通 → 输出接电源"}
        k={seg(f, beats[4] + 2, 20)} w={1000}/>
    </g>
  );
};

export const V03: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 16);
  const k2 = seg(f, beats[1] + 2, 16);
  const k3 = seg(f, beats[2] + 2, 16);
  const k4 = seg(f, beats[3] + 2, 16);

  const Half: React.FC<{cx: number; hi: boolean; op: number; cross: number}> = ({cx, hi, op, cross}) => {
    const W = 360;
    const yPM = 400;
    const gTop = 0.022 * W + 0.088 * W;
    const yNM = yPM + gTop * 2 + 0.16 * W;
    const H = 0.26 * W;
    /* 关断那只：PMOS 在 yPM - 0.105W ~ yPM；NMOS 在 yNM ~ yNM + 0.105W */
    const cy = hi ? yPM - 0.052 * W : yNM + 0.052 * W;
    return (
      <g opacity={op}>
        <text x={cx} y={214} fill={PAL.ok} fontSize={25} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">
          {hi ? "输入 = 1" : "输入 = 0"}
        </text>
        <InverterStack x={cx} y={yPM} w={W} hi={hi} f={f}/>
        {cross > 0.02 && (
          <g opacity={cross}>
            <circle cx={cx} cy={cy} r={44 * (0.9 + 0.1 * cross)} fill="rgba(255,59,48,0.16)"
              stroke={PAL.bad} strokeWidth={4.5} filter="url(#glowS)"/>
            <line x1={cx - 30} y1={cy - 30} x2={cx + 30} y2={cy + 30}
              stroke={PAL.bad} strokeWidth={5} strokeLinecap="round"/>
            <text x={cx} y={cy - 58} fill={PAL.bad} fontSize={22} textAnchor="middle"
              fontWeight={700} stroke="#060910" strokeWidth={5} paintOrder="stroke">关断</text>
          </g>
        )}
      </g>
    );
  };

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="03 · 稳态" main="两只永远只有一只导通"/>
      <Half cx={470} hi={false} op={Math.min(1, k1 * 2)} cross={k2}/>
      <Half cx={1450} hi={true} op={Math.min(1, k3 * 2)} cross={k4}/>
      <Note text="电源到地之间，始终没有直通路径" k={seg(f, beats[4] + 2, 20)} w={900}/>
    </g>
  );
};

/* ============================================================
   04 两种管子
   ============================================================ */
export const V04: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 18);
  const k3 = seg(f, beats[2] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="04 · 两种管子" main="结构一样，每处掺杂反过来"/>

      <g opacity={Math.min(1, k1 * 2)}>
        <DeviceViz x={520} y={430} w={480} mode="nmos" state="on" f={f} labels
          glow={k2}/>
        <text x={520} y={760} fill={PAL.n} fontSize={28} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">NMOS</text>
        <text x={520} y={800} fill={PAL.dim} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">p 衬底 · 源漏掺 n⁺ · 靠电子</text>
      </g>

      <g opacity={Math.min(1, k2 * 2)}>
        <DeviceViz x={1400} y={430} w={480} mode="pmos" state="on" f={f} labels
          glow={k3}/>
        <text x={1400} y={760} fill={PAL.p} fontSize={28} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">PMOS</text>
        <text x={1400} y={800} fill={PAL.dim} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">n 衬底 · 源漏掺 p⁺ · 靠空穴</text>
      </g>

      <Note text="同样是栅极加电压，一个吸电子，一个吸空穴" k={seg(f, beats[3] + 2, 20)} w={980}/>
    </g>
  );
};

/* ============================================================
   05 迁移率不对称
   ============================================================ */
export const V05: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 18);
  const k3 = seg(f, beats[2] + 2, 18);

  const BX = 200, BY = 760, BH = 380;
  const muN = 1350, muP = 480;
  const sc = BH / 1500;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="05 · 不对称" main="电子比空穴快两三倍"/>

      {/* 柱状图（左） */}
      <g opacity={Math.min(1, k1 * 2)}>
        <line x1={BX - 30} y1={BY} x2={BX + 620} y2={BY} stroke="#6b7d9c" strokeWidth={2.4}/>
        <line x1={BX - 30} y1={BY} x2={BX - 30} y2={BY - BH - 30} stroke="#6b7d9c" strokeWidth={2.4}/>

        <rect x={BX + 60} y={BY - muN * sc} width={150} height={muN * sc * eo(k1)}
          fill={PAL.n} rx={4}/>
        <text x={BX + 135} y={BY - muN * sc - 18} fill={PAL.n} fontSize={26} textAnchor="middle"
          fontFamily={MONO} fontWeight={700} stroke="#060910" strokeWidth={6}
          paintOrder="stroke">1350</text>
        <text x={BX + 135} y={BY + 34} fill={PAL.dim} fontSize={21} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">电子 μn</text>

        <rect x={BX + 330} y={BY - muP * sc} width={150} height={muP * sc * eo(k1)}
          fill={PAL.p} rx={4}/>
        <text x={BX + 405} y={BY - muP * sc - 18} fill={PAL.p} fontSize={26} textAnchor="middle"
          fontFamily={MONO} fontWeight={700} stroke="#060910" strokeWidth={6}
          paintOrder="stroke">480</text>
        <text x={BX + 405} y={BY + 34} fill={PAL.dim} fontSize={21} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">空穴 μp</text>

        <text x={BX + 300} y={BY + 76} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">cm²/V·s（低场）</text>
      </g>

      {/* 版图宽度（右上） */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={1000} y={300} fill={PAL.ink} fontSize={22}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">同样驱动能力，版图要多宽</text>
        <rect x={1000} y={330} width={120} height={54} rx={4} fill={PAL.n}/>
        <text x={1128} y={366} fill={PAL.n} fontSize={22} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">W</text>

        <rect x={1000} y={410} width={340} height={54} rx={4} fill={PAL.p}/>
        <text x={1348} y={446} fill={PAL.p} fontSize={22} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">≈ 3W</text>
      </g>

      {/* 结论卡（右下，避开器件区） */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1000} y={500} width={640} height={132} rx={12}
          fill="rgba(20,32,50,0.8)" stroke={PAL.depl} strokeWidth={1.6}/>
        <text x={1320} y={546} fill={PAL.depl} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">同样尺寸下，PMOS 电流只有 NMOS 的</text>
        <text x={1320} y={600} fill={PAL.depl} fontSize={34} textAnchor="middle" fontWeight={800}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">1/2 ~ 1/3</text>
      </g>

      <CornerDevice f={f} mode="pmos" label="PMOS 剖面" op={seg(f, beats[3] + 4, 18)}/>
    </g>
  );
};

import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {DeviceMini} from "./DeviceMini";
import {MOSPro, ProDefs, EPro, HPro, Callout, A, CX, X, Y, L, CH, C} from "./renderer/device2d-pro";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};

/* 舞台：固定缩放，禁止幕内推近（否则引线漂移） */
export const Z = 1.24;
export const Stage: React.FC<{z?: number; children: React.ReactNode}> = ({z = Z, children}) => (
  <g transform={`translate(960,748) scale(${z}) translate(-960,-540)`}>{children}</g>
);

/* 顶部数字表 */
export const Meter: React.FC<{
  label: string; value: number; max: number; unit?: string; k: number; color?: string; x?: number;
}> = ({label, value, max, unit = "V", k, color = PAL.depl, x = 1720}) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)} fontFamily={MONO}>
      <text x={x - 300} y={104} fill={PAL.dim} fontSize={22}>{label}</text>
      <text x={x - 216} y={112} fill={color} fontSize={58} fontWeight={800}>
        {value.toFixed(2)}<tspan fontSize={26} dx={6}>{unit}</tspan>
      </text>
      <rect x={x - 300} y={132} width={300} height={9} rx={4.5} fill="rgba(255,255,255,0.12)"/>
      <rect x={x - 300} y={132} width={300 * Math.min(1, value / max)} height={9} rx={4.5}
        fill={color} filter="url(#glowS)"/>
    </g>
  );
};

/* 底部结论条 */
export const Note: React.FC<{text: string; k: number; color?: string; w?: number}> = ({
  text, k, color = PAL.ok, w = 820,
}) => {
  if (k <= 0) return null;
  const s = 0.92 + 0.08 * pop(k);
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(960,930) scale(${s}) translate(-960,-930)`}>
      <rect x={960 - w / 2} y={898} width={w} height={64} rx={12}
        fill="rgba(255,255,255,0.05)" stroke={color} strokeWidth={1.6}/>
      <text x={960} y={940} fill={color} fontSize={28} textAnchor="middle" fontWeight={700}
        fontFamily={F}>{text}</text>
    </g>
  );
};

/* ============================================================
   反相器电路图（两只管子 + 三根轨）
   ============================================================ */
export const Inverter: React.FC<{
  vin?: "low" | "high"; op?: number; x?: number; y?: number; scale?: number;
  hot?: "pmos" | "nmos" | null;
}> = ({vin = "low", op = 1, x = 960, y = 520, scale = 1, hot = null}) => {
  const pmOn = vin === "low";
  const nmOn = vin === "high";
  const dim = (which: "pmos" | "nmos") => (hot && hot !== which ? 0.45 : 1);

  return (
    <g opacity={op} transform={`translate(${x},${y}) scale(${scale})`}>
      {/* 电源轨 */}
      <line x1={-260} y1={-210} x2={260} y2={-210} stroke={PAL.depl} strokeWidth={4} strokeLinecap="round"/>
      <text x={276} y={-202} fill={PAL.depl} fontSize={20} fontFamily={MONO}>{subText("V_DD")}</text>
      <line x1={-260} y1={210} x2={260} y2={210} stroke="#8b95a8" strokeWidth={4} strokeLinecap="round"/>
      <text x={276} y={218} fill={PAL.dim} fontSize={20} fontFamily={MONO}>GND</text>

      {/* PMOS */}
      <g opacity={dim("pmos")}>
        <rect x={-110} y={-170} width={220} height={78} rx={8}
          fill={pmOn ? "rgba(232,69,92,0.30)" : "rgba(232,69,92,0.07)"}
          stroke={PAL.p} strokeWidth={2.2}/>
        <text x={0} y={-134} fill={PAL.p} fontSize={24} textAnchor="middle" fontWeight={700}>PMOS</text>
        <text x={0} y={-110} fill={pmOn ? PAL.ok : PAL.dim} fontSize={17} textAnchor="middle">
          {pmOn ? "导通" : "关断"}
        </text>
        <line x1={0} y1={-210} x2={0} y2={-170} stroke={PAL.depl} strokeWidth={2.6}/>
        <line x1={0} y1={-92} x2={0} y2={-20} stroke={PAL.ink} strokeWidth={2.6}/>
      </g>

      {/* NMOS */}
      <g opacity={dim("nmos")}>
        <rect x={-110} y={-20} width={220} height={78} rx={8}
          fill={nmOn ? "rgba(92,200,232,0.30)" : "rgba(92,200,232,0.07)"}
          stroke={PAL.n} strokeWidth={2.2}/>
        <text x={0} y={16} fill={PAL.n} fontSize={24} textAnchor="middle" fontWeight={700}>NMOS</text>
        <text x={0} y={40} fill={nmOn ? PAL.ok : PAL.dim} fontSize={17} textAnchor="middle">
          {nmOn ? "导通" : "关断"}
        </text>
        <line x1={0} y1={58} x2={0} y2={210} stroke={PAL.ink} strokeWidth={2.6}/>
      </g>

      {/* 栅极母线 */}
      <line x1={-110} y1={-131} x2={-190} y2={-131} stroke={PAL.ink} strokeWidth={2.4}/>
      <line x1={-190} y1={-131} x2={-190} y2={19} stroke={PAL.ink} strokeWidth={2.4}/>
      <line x1={-190} y1={19} x2={-110} y2={19} stroke={PAL.ink} strokeWidth={2.4}/>
      <text x={-206} y={-56} fill={PAL.ink} fontSize={20} textAnchor="end" fontFamily={MONO}>{subText("V_IN")}</text>
      <text x={-206} y={-30} fill={vin === "high" ? PAL.ok : PAL.dim} fontSize={17} textAnchor="end">
        {vin === "high" ? "= 1" : "= 0"}
      </text>
      <circle cx={-190} cy={-131} r={4.5} fill={PAL.ink}/>
      <circle cx={-190} cy={19} r={4.5} fill={PAL.ink}/>

      {/* 输出 */}
      <line x1={110} y1={-56} x2={110} y2={19} stroke={PAL.ink} strokeWidth={2.4}/>
      <line x1={110} y1={-56} x2={250} y2={-56} stroke={PAL.ink} strokeWidth={2.4}/>
      <circle cx={110} cy={-56} r={4.5} fill={PAL.ink}/>
      <text x={266} y={-48} fill={PAL.ink} fontSize={20} fontFamily={MONO}>{subText("V_OUT")}</text>
      <text x={266} y={-22} fill={vin === "low" ? PAL.ok : PAL.dim} fontSize={17}>
        {vin === "low" ? "= 1" : "= 0"}
      </text>
    </g>
  );
};

/* ============================================================
   02 反相器
   ============================================================ */
export const P02: React.FC<SP> = ({f, beats}) => {
  const inK = seg(f, beats[0] + 4, 16);
  const swK = seg(f, beats[3] + 4, 20);
  const vin: "low" | "high" = f >= beats[3] + 16 ? "high" : "low";

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="02 · 反相器" main="两只管子，一个上，一个下"/>
      <Inverter vin={vin} op={inK} x={960} y={600} scale={1.72}/>

      <g transform="translate(0,26)"><Note text="输入低，输出高；输入高，输出低" k={seg(f, beats[4] + 2, 18)} w={720}/></g>
    </g>
  );
};

/* ============================================================
   03 稳态不耗电
   ============================================================ */
export const P03: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 16);
  const k2 = seg(f, beats[1] + 2, 16);
  const k3 = seg(f, beats[2] + 2, 16);

  const S = 1.42, Y = 520;
  const LX = 470, RX = 1450;
  /* 与 Inverter 内部一致：PMOS 中心 (0,-131)、NMOS 中心 (0,19)，再乘 S */
  const pC = Y + 20 - 131 * S;
  const nC = Y + 20 + 19 * S;

  const Cross: React.FC<{cx: number; cy: number; op: number}> = ({cx, cy, op}) => {
    if (op <= 0.01) return null;
    const R = 40 * (0.9 + 0.1 * op);
    return (
      <g opacity={op}>
        <circle cx={cx} cy={cy} r={R} fill="rgba(255,59,48,0.14)"
          stroke={PAL.bad} strokeWidth={4} filter="url(#glowS)"/>
        <line x1={cx - R * 0.68} y1={cy - R * 0.68} x2={cx + R * 0.68} y2={cy + R * 0.68}
          stroke={PAL.bad} strokeWidth={4.5} strokeLinecap="round"/>
      </g>
    );
  };

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="03 · 稳态" main="总有一只关着"/>

      {/* 左：输入 0，NMOS 关 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <text x={LX} y={190} fill={PAL.ok} fontSize={26} textAnchor="middle" fontWeight={700}>
          输入 = 0 → 输出高
        </text>
        <Inverter vin="low" x={LX} y={Y+20} scale={S} hot="nmos"/>
        <Cross cx={LX} cy={nC} op={k2}/>
      </g>

      {/* 右：输入 1，PMOS 关 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <text x={RX} y={190} fill={PAL.ok} fontSize={26} textAnchor="middle" fontWeight={700}>
          输入 = 1 → 输出低
        </text>
        <Inverter vin="high" x={RX} y={Y+20} scale={S} hot="pmos"/>
        <Cross cx={RX} cy={pC} op={k3}/>
      </g>

      <Note text="任何稳态下，电源到地都没有直通路径" k={seg(f, beats[3] + 2, 18)} w={900}/>
    </g>
  );
};

/* ============================================================
   04 两种管子（剖面对比）
   ============================================================ */
export const P04: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 16);
  const k2 = seg(f, beats[2] + 2, 16);
  const k3 = seg(f, beats[3] + 2, 16);

  /* 简化剖面：只画衬底 + 源漏 + 栅，左右并排 */
  const Half: React.FC<{cx: number; isP: boolean; op: number}> = ({cx, isP, op}) => (
    <g opacity={op} transform={`translate(${cx},0)`}>
      {/* 衬底 */}
      <rect x={-190} y={430} width={380} height={170} rx={3}
        fill={isP ? "url(#gSubN)" : "url(#gSub)"}/>
      <rect x={-190} y={430} width={380} height={170} fill="url(#lat)"/>
      {/* 源漏 */}
      <rect x={-190} y={430} width={96} height={58} fill={isP ? "url(#gPp)" : "url(#gNp)"}/>
      <rect x={94} y={430} width={96} height={58} fill={isP ? "url(#gPp)" : "url(#gNp)"}/>
      {/* 沟道 */}
      <rect x={-94} y={430} width={188} height={16}
        fill={isP ? "#ffb3bd" : "#9fe8ff"} opacity={0.9}/>
      {/* 栅氧 */}
      <rect x={-118} y={418} width={236} height={12} fill="url(#gOx)" opacity={0.9}/>
      {/* 栅极 */}
      <rect x={-104} y={382} width={208} height={36} rx={4} fill="url(#gGate)"/>
      <rect x={-96} y={388} width={192} height={6} rx={3} fill="#fff" opacity={0.35}/>
      {/* 标注 */}
      <text x={0} y={620} fill={isP ? PAL.p : PAL.n} fontSize={24} textAnchor="middle" fontWeight={700}>
        {isP ? "PMOS（n 衬底）" : "NMOS（p 衬底）"}
      </text>
      <text x={0} y={652} fill={PAL.dim} fontSize={20} textAnchor="middle">
        {isP ? "源漏掺 p⁺，靠空穴" : "源漏掺 n⁺，靠电子"}
      </text>
      <text x={0} y={352} fill={isP ? PAL.n : PAL.p} fontSize={19} textAnchor="middle" fontFamily={MONO}>
        {isP ? <>{subText("V_G")} &lt; {subText("V_TP")}</> : <>{subText("V_G")} &gt; {subText("V_TN")}</>}
      </text>
    </g>
  );

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="04 · 两种管子" main="结构一样，掺杂全反"/>
      <g transform="translate(0,40) scale(1.32)" transform-origin="960 520"><Half cx={560} isP={false} op={Math.min(1, k1 * 2)}/><Half cx={1360} isP={true} op={Math.min(1, k2 * 2)}/></g>
      
      <text x={960} y={700} fill={PAL.depl} fontSize={28} textAnchor="middle" opacity={k3}>↔</text>
    </g>
  );
};

/* ============================================================
   05 迁移率不对称
   ============================================================ */
export const P05: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[2] + 2, 18);
  const k3 = seg(f, beats[3] + 2, 18);
  const muN = 1350, muP = 480;
  const scale = 0.26;   /* 700-1350*0.26=349，留在画面内 */

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="05 · 不对称" main="电子跑得比空穴快两三倍"/>

      {/* 柱状图 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <line x1={420} y1={700} x2={1060} y2={700} stroke="#6b7d9c" strokeWidth={2}/>
        <rect x={500} y={700 - muN * scale} width={110} height={muN * scale * eo(k1)}
          fill={PAL.n} opacity={0.9} rx={3}/>
        <text x={555} y={700 - muN * scale - 16} fill={PAL.n} fontSize={24} textAnchor="middle"
          fontFamily={MONO} opacity={k1}>{muN}</text>
        <text x={555} y={730} fill={PAL.dim} fontSize={21} textAnchor="middle">电子 μn</text>

        <rect x={780} y={700 - muP * scale} width={110} height={muP * scale * eo(k1)}
          fill={PAL.p} opacity={0.9} rx={3}/>
        <text x={835} y={700 - muP * scale - 16} fill={PAL.p} fontSize={24} textAnchor="middle"
          fontFamily={MONO} opacity={k1}>{muP}</text>
        <text x={835} y={730} fill={PAL.dim} fontSize={21} textAnchor="middle">空穴 μp</text>

        <text x={620} y={770} fill={PAL.dim} fontSize={19} textAnchor="middle">单位 cm²/V·s（低场，硅）</text>
      </g>

      {/* 宽度对比 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={1300} y={480} fill={PAL.ink} fontSize={23} textAnchor="middle">同样驱动能力，版图宽度</text>
        <rect x={1090} y={510} width={100} height={44} rx={3} fill={PAL.n} opacity={0.85}/>
        <text x={1140} y={540} fill="#04212e" fontSize={19} textAnchor="middle" fontWeight={700}>NMOS</text>
        <text x={1210} y={540} fill={PAL.dim} fontSize={19}>W</text>

        <rect x={1090} y={580} width={280} height={44} rx={3} fill={PAL.p} opacity={0.85}/>
        <text x={1230} y={610} fill="#3d0d15" fontSize={19} textAnchor="middle" fontWeight={700}>PMOS</text>
        <text x={1386} y={610} fill={PAL.dim} fontSize={19}>≈ 3W</text>
      </g>

      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1080} y={660} width={620} height={90} rx={10}
          fill="rgba(255,209,102,0.08)" stroke={PAL.depl} strokeWidth={1.4}/>
        <text x={1390} y={700} fill={PAL.depl} fontSize={22} textAnchor="middle">
          同样尺寸下，PMOS 电流只有 NMOS 的
        </text>
        <text x={1390} y={732} fill={PAL.depl} fontSize={26} textAnchor="middle" fontWeight={800}>
          1/2 ~ 1/3
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="MOS 剖面"/>
    </g>
  );
};

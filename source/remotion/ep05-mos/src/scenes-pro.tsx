import React from "react";
import {PAL, F, MONO, Title} from "./world";
import {MOSPro, ProDefs, EPro, HPro, LeadPro, Callout, A, CX, X, Y, L, CH, C} from "./device2d-pro";

export type SP = {f: number; beats: number[]; t: number; start: number; end: number};
const M = '"JetBrains Mono","Consolas",monospace';

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const eo = (k: number) => 1 - Math.pow(1 - k, 3);
export const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const pop = (k: number) => {
  if (k <= 0) return 0;
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
};
export const seg = (f: number, s: number, d = 20) => clamp((f - s) / d);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 器件舞台：放大 + 缓慢推近 */
export const Z = 1.24;

export const Stage: React.FC<{
  f: number; total: number; z?: number; children: React.ReactNode;
}> = ({f, total, z = Z, children}) => (
  <g transform={`translate(960,748) scale(${z}) translate(-960,-540)`}>
    {children}
  </g>
);



/* 标注必须和器件在同一个变换里，否则线会指到空白处 */
export const InStage: React.FC<{
  f: number; total: number; z?: number; children: React.ReactNode;
}> = ({f, total, z = 1.22, children}) => (
  <g transform={`translate(960,748) scale(${z + 0.05 * clamp(f / total)}) translate(-960,-540)`}>
    {children}
  </g>
);

/* 底部结论条 */
export const Note: React.FC<{text: string; k: number; color?: string; w?: number}> = ({
  text, k, color = PAL.ok, w = 820,
}) => {
  if (k <= 0) return null;
  const s = 0.92 + 0.08 * pop(k);
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(960,970) scale(${s}) translate(-960,-970)`}>
      <rect x={960 - w / 2} y={938} width={w} height={64} rx={12}
        fill="rgba(255,255,255,0.05)" stroke={color} strokeWidth={1.6}/>
      <text x={960} y={980} fill={color} fontSize={26} textAnchor="middle" fontWeight={700}
        fontFamily={F}>{text}</text>
    </g>
  );
};

/* 顶部数字表 */
export const Meter: React.FC<{
  label: string; value: number; max: number; unit?: string; k: number; color?: string; right?: number;
}> = ({label, value, max, unit = "V", k, color = C.depl, right = 1720}) => {
  if (k <= 0) return null;
  const v = value.toFixed(2);
  return (
    <g opacity={Math.min(1, k * 2)} fontFamily={M}>
      <text x={right - 300} y={104} fill={PAL.dim} fontSize={20}>{label}</text>
      <text x={right - 216} y={112} fill={color} fontSize={56} fontWeight={800}>
        {v}<tspan fontSize={24} dx={6}>{unit}</tspan>
      </text>
      <rect x={right - 300} y={132} width={300} height={9} rx={4.5} fill="rgba(255,255,255,0.12)"/>
      <rect x={right - 300} y={132} width={300 * Math.min(1, value / max)} height={9} rx={4.5}
        fill={color} filter="url(#glowS)"/>
    </g>
  );
};

/* ============================================================ 01 电压控制 */
export const P01: React.FC<SP> = ({f, beats, t, start}) => {
  const a = [0, 1, 2, 3].map((i) => seg(f, beats[i] + 2, 16));
  const flow = f > beats[3] + 20;

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="01 · 电压控制" main="栅极上的一点电压" sub="撬动一整条沟道"/>

      <Stage f={f} total={600} z={1.2}>
        <MOSPro inv={0.72} hot="sub" op={{sd: a[1], gate: a[0]}}/>

        {/* 电子流：栅压建立后出现 */}
        {flow && Array.from({length: 10}).map((_, i) => {
          const k = ((f / 46) + i * 0.12) % 1;
          return <EPro key={i} x={lerp(CH.x0 + 16, CH.x1 - 16, k)} y={Y.subTop + 12} r={5} op={0.85}/>;
        })}
      </Stage>

      <Callout at={A.gateTop} tx={1176} ty={392} text="G 栅极" sub="加电压，但不吃电流" color={C.gate} k={seg(f, beats[0] + 6, 18)}/>
      <Callout at={A.srcTop} tx={430} ty={592} text="S 源极" color="#5fc4e8" k={seg(f, beats[0] + 14, 18)} anchor="end"/>
      <Callout at={A.drnTop} tx={1520} ty={592} text="D 漏极" color="#5fc4e8" k={seg(f, beats[0] + 22, 18)}/>
    </g>
  );
};

/* ============================================================ 02 四端结构 */
export const P02: React.FC<SP> = ({f, beats, t, start}) => {
  const s1 = seg(f, beats[0] + 12, 14);
  const s2 = seg(f, beats[0] + 18, 14);
  const s3 = seg(f, beats[3] + 2, 14);
  const s4 = seg(f, beats[4] + 2, 14);
  const s5 = seg(f, beats[5] + 2, 14);

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="02 · 结构" main="四端，一条道"/>

      <Stage f={f} total={600} z={1.2}>
        <MOSPro inv={0} hot="sub" op={{sd: s2, gate: s5, ox: s4}}/>
        {/* 表面那一段 p 型：高亮 */}
        {s3 > 0 && (
          <rect x={CH.x0} y={Y.subTop} width={CH.x1 - CH.x0} height={40}
            fill={PAL.p ?? "#e8455c"} opacity={0.16 * s3}/>
        )}
      </Stage>

      <Callout at={A.subMidDeep} tx={520} ty={840} text="p 衬底（B 体）" sub="整块硅都是它" color="#9aa5b8" k={s1}/>
      <Callout at={A.srcTop} tx={420} ty={540} text="n⁺ 源极 S" color="#5fc4e8" k={s2} anchor="end"/>
      <Callout at={A.drnTop} tx={1500} ty={540} text="n⁺ 漏极 D" color="#5fc4e8" k={s2}/>
      <Callout at={A.chanMid} tx={1460} ty={690} text="这一段是沟道" sub="以后要走电" color={PAL.bad} k={s3}/>
      <Callout at={A.oxRight} tx={1460} ty={420} text="SiO₂ 绝缘层" sub="只有几十纳米" color={C.ox} k={s4}/>
      <Callout at={A.gateLeft} tx={420} ty={352} text="金属栅极 G" color={C.gate} k={s5} anchor="end"/>
    </g>
  );
};

/* ============================================================ 03 绝缘栅 */
export const P03: React.FC<SP> = ({f, beats, t, start}) => {
  const ox = seg(f, beats[0] + 2, 16);
  const noI = seg(f, beats[0] + 12, 18);
  const cmp = seg(f, beats[0] + 18, 18);

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="03 · 绝缘栅" main="隔着一层不导电的东西"/>

      <Stage f={f} total={600} z={1.24}>
        <MOSPro inv={0} hot="ox" op={{sub: 0.7, sd: 0.7, gate: 1}}/>
        <LeadPro x={CX} y={Y.gateTop} to="up" len={80} color={C.gate} label="G"/>

        {/* 栅极电流：画一个叉 */}
        {noI > 0 && (
          <g opacity={noI}>
            <circle cx={CX} cy={Y.gateTop - 130} r={26} fill="none" stroke={PAL.bad} strokeWidth={4.5} filter="url(#glowS)"/>
            <line x1={CX - 17} y1={Y.gateTop - 147} x2={CX + 17} y2={Y.gateTop - 113}
              stroke={PAL.bad} strokeWidth={4.5} strokeLinecap="round"/>
          </g>
        )}
      </Stage>

      <Callout at={A.oxRight} tx={1400} ty={430} text="SiO₂ 几十纳米" sub="绝缘体，电子过不去" color={C.ox} k={ox}/>
      <Callout at={[CX + 18, Y.gateTop - 122]} tx={1440} ty={282} text="I_G ≈ 0" sub="栅极几乎不吃电流" color={PAL.bad} k={noI}/>

      {cmp > 0 && (
        <g opacity={Math.min(1, cmp * 2)} fontFamily={F}>
          <rect x={260} y={790} width={560} height={92} rx={12}
            fill="rgba(232,69,92,0.08)" stroke={C.h} strokeWidth={1.4}/>
          <text x={540} y={828} fill={C.h} fontSize={21} textAnchor="middle">BJT：正偏 PN 结</text>
          <text x={540} y={860} fill={PAL.dim} fontSize={18} textAnchor="middle">输入端一直在吃电流</text>

          <rect x={1100} y={790} width={560} height={92} rx={12}
            fill="rgba(94,230,168,0.08)" stroke={PAL.ok} strokeWidth={1.4}/>
          <text x={1380} y={828} fill={PAL.ok} fontSize={21} textAnchor="middle">MOS：绝缘栅</text>
          <text x={1380} y={860} fill={PAL.dim} fontSize={18} textAnchor="middle">只加电压，不取电流</text>
        </g>
      )}
    </g>
  );
};

/* ============================================================ 04 反型层 */
export const P04: React.FC<SP> = ({f, beats, t, start}) => {
  const vK = seg(f, beats[0] + 10, 46);
  const v = 2.0 * eo(vK);
  const hK = clamp((f - beats[1] - 10) / 52);
  const eK = clamp((f - beats[2] - 6) / 48);
  const invK = clamp((f - beats[3] - 4) / 40);

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="04 · 反型层" main="电场造出的沟道"/>
      <Meter label="V_GS" value={v} max={2.0} k={seg(f, beats[0] + 6, 14)}/>

      <Stage f={f} total={660} z={1.24}>
        <MOSPro inv={0} hot="sub" op={{sd: 0.92, gate: 1}}/>

        {/* 反型层先画，电场线压在上面 */}
        {invK > 0 && (
          <g filter="url(#glowS)">
            <clipPath id="invP04">
              <rect x={CH.x0 - 8} y={Y.subTop - 20} width={(CH.x1 - CH.x0 + 16) * invK} height={90}/>
            </clipPath>
            <g clipPath="url(#invP04)">
              <rect x={CH.x0 - 8} y={Y.subTop} width={CH.x1 - CH.x0 + 16} height={26} fill="url(#gChan)"/>
              <rect x={CH.x0 - 8} y={Y.subTop} width={CH.x1 - CH.x0 + 16} height={26} fill="url(#latN)" opacity={0.6}/>
            </g>
          </g>
        )}

        {/* 电场线 */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const k = seg(f, beats[0] + 26 + i * 4, 14);
          if (k <= 0) return null;
          const x = X.gateL + 26 + i * ((L.wGate - 52) / 7);
          const y1 = Y.oxTop + (Y.subTop - Y.oxTop + 26) * eo(k);
          return (
            <g key={i}>
              <line x1={x} y1={Y.oxTop} x2={x} y2={y1} stroke={C.depl} strokeWidth={3} filter="url(#glowS)" opacity={0.9}/>
              {k > 0.85 && (
                <path d={`M${x - 5.5},${y1 - 8} L${x},${y1} L${x + 5.5},${y1 - 8}`}
                  fill="none" stroke={C.depl} strokeWidth={2.8}/>
              )}
            </g>
          );
        })}

        {/* 空穴被斥离 */}
        {Array.from({length: 16}).map((_, i) => {
          const col = i % 8, row = Math.floor(i / 8);
          const x0 = CH.x0 + 12 + col * 35;
          const y = Y.subTop + 20 + row * 34 + 62 * eio(hK) + Math.sin((f + i * 17) / 16) * 2.4;
          return <HPro key={i} x={x0} y={y} r={5.4} op={0.95}/>;
        })}

        {/* 电子被吸上 */}
        {Array.from({length: 12}).map((_, i) => {
          const x0 = CH.x0 + 16 + i * 23;
          const yDeep = Y.subTop + 190 + (i % 3) * 24;
          const y = yDeep + (Y.subTop + 11 - yDeep) * eo(eK);
          return <EPro key={i} x={x0} y={y} r={5 + 2 * eK} op={0.3 + 0.7 * eK} hot={eK}/>;
        })}
      </Stage>

      <Callout at={A.chanMid} tx={1430} ty={392} text="反型层" sub="电压感生的 n 型薄层" color={C.chan} k={seg(f, beats[3] + 16, 18)}/>
      <Callout at={A.subDeepLeft} tx={470} ty={712} text="空穴被斥离表面" color={C.h} k={seg(f, beats[0] + 26, 18)} anchor="end"/>
      <Callout at={[CH.x0 + 70, Y.subTop + 10]} tx={470} ty={452} text="电子被吸到表面" color={C.e} k={seg(f, beats[0] + 26, 18)} anchor="end"/>
    </g>
  );
};

/* ============================================================ 05 阈值电压 */
export const P05: React.FC<SP> = ({f, beats, t, start}) => {
  const ramp = clamp((f - beats[0] - 16) / 100);
  const v = 2.2 * eio(ramp);
  const VT = 0.7;
  const inv = clamp((v - VT) / 1.4);

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="05 · 阈值" main="不到这个电压，什么都不发生"/>
      <Meter label="V_GS" value={v} max={2.2} k={seg(f, beats[0] + 6, 14)}/>

      <Stage f={f} total={600} z={1.24}>
        <MOSPro inv={inv} hot="chan" op={{sd: 0.9, gate: 1}}/>

        {/* 阈值刻度线 */}
        <g opacity={seg(f, beats[0] + 22, 18)}>
          <line x1={X.gateL - 70} y1={Y.gateTop - 34} x2={X.gateR + 70} y2={Y.gateTop - 34}
            stroke={PAL.dim} strokeWidth={1.6} strokeDasharray="6 5" opacity={0.6}/>
        </g>
      </Stage>

      {/* 电压-沟道对照条 */}
      {/* 按当前电压判断显示哪一组，绝不同帧互斥 */}
      <g opacity={v < 0.7 ? seg(f, beats[0] + 16, 12) : 0} fontFamily={M}>
        <text x={300} y={870} fill={PAL.dim} fontSize={19}>V_GS &lt; V_T</text>
        <text x={300} y={904} fill={PAL.bad} fontSize={21}>沟道还没连成片</text>
      </g>
      <g opacity={v >= 0.7 ? seg(f, beats[0] + 18, 12) : 0} fontFamily={M}>
        <text x={1300} y={870} fill={PAL.dim} fontSize={19}>V_GS &gt; V_T</text>
        <text x={1300} y={904} fill={PAL.ok} fontSize={21}>沟道连通</text>
      </g>

      <Callout at={A.chanR} tx={1420} ty={392} text="V_T ≈ 0.7 V" sub="阈值电压" color={PAL.ok} k={seg(f, beats[3] + 4, 18)}/>
    </g>
  );
};

/* ============================================================ 06 导通 */
export const P06: React.FC<SP> = ({f, beats, t, start}) => {
  const run = f > beats[1] + 10;

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="06 · 导通" main="沟道通了，电子开始跑"/>
      <Meter label="V_DS" value={1.2 * clamp((f - beats[1]) / 40)} max={2} k={seg(f, beats[1], 14)} color="#7fdcff"/>

      <Stage f={f} total={600} z={1.24}>
        <MOSPro inv={1} hot="chan" op={{sd: 0.95, gate: 1}}/>

        {/* 电子：成排从源流向漏 */}
        {run && Array.from({length: 15}).map((_, i) => {
          const col = i % 5, row = Math.floor(i / 5);
          const k = ((f - beats[1] - 10) / 44 + i * 0.085) % 1;
          const x = lerp(CH.x0 + 6, CH.x1 - 6, k);
          const y = Y.subTop + 6 + row * 7;
          return <EPro key={i} x={x} y={y} r={4.6} op={0.9}/>;
        })}

        {/* 流向箭头 */}
        <g opacity={seg(f, beats[0] + 18, 16)}>
          <line x1={CH.x0 + 30} y1={Y.subTop + 46} x2={CH.x1 - 30} y2={Y.subTop + 46}
            stroke="#7fdcff" strokeWidth={2.6} opacity={0.8}/>
          <path d={`M${CH.x1 - 30},${Y.subTop + 46} l-13,-5 l0,10 z`} fill="#7fdcff" opacity={0.8}/>
        </g>
      </Stage>

      <Callout at={A.chanMid} tx={1420} ty={392} text="只有一种载流子" sub="电子 —— 所以叫单极" color={C.chan} k={seg(f, beats[3] + 2, 18)}/>
      <Callout at={A.subDeepLeft} tx={470} ty={730} text="BJT 里是两种" sub="电子和空穴一起干活" color={C.h} k={seg(f, beats[3] + 12, 18)} anchor="end"/>
    </g>
  );
};

/* ============================================================ 07 夹断 */
export const P07: React.FC<SP> = ({f, beats, t, start}) => {
  const pinch = eio(clamp((f - beats[2] - 10) / 70));
  const v = 4.0 * eo(seg(f, beats[1], 50));

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="07 · 夹断" main="漏端那头，沟道被掐细"/>
      <Meter label="V_DS" value={v} max={4} k={seg(f, beats[1] - 2, 14)} color="#7fdcff"/>

      <Stage f={f} total={600} z={1.24}>
        <MOSPro inv={1} pinch={pinch} hot="chan" op={{sd: 0.95, gate: 1}}/>

        {Array.from({length: 12}).map((_, i) => {
          const row = i % 3, col = Math.floor(i / 3);
          const k = (((f - beats[1]) / 38) + i * 0.11) % 1;
          const x = lerp(CH.x0 + 14, CH.x1 - 26, k);
          const ps = CH.x1 - (CH.x1 - CH.x0) * 0.35;
          const ph = clamp((x - ps) / ((CH.x1 - CH.x0) * 0.35));
          const yTop = Y.subTop + 5;
          const yBot = Y.subTop + 26 * (1 - ph * pinch);
          const y = yTop + Math.max(0, yBot - yTop) * (row / 2);
          return <EPro key={i} x={x} y={y} r={4.6} op={0.85}/>;
        })}

        {/* 电位条 */}
        <g opacity={seg(f, beats[0] + 18, 16)}>
          <defs>
            <linearGradient id="potG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2f8fb5"/>
              <stop offset="100%" stopColor="#ffd166"/>
            </linearGradient>
          </defs>
          <rect x={CH.x0} y={Y.subTop + 52} width={CH.x1 - CH.x0} height={9} rx={4.5} fill="url(#potG)"/>
        </g>

        {/* 夹断点 */}
        <g opacity={seg(f, beats[4] + 2, 16)}>
          <circle cx={CH.x1 - (CH.x1 - CH.x0) * 0.35} cy={Y.subTop + 40} r={13}
            fill="none" stroke={PAL.bad} strokeWidth={3.6} filter="url(#glowS)"/>
        </g>
      </Stage>

      <Callout at={A.chanL} tx={460} ty={480} text="源端：沟道还满" color={PAL.ok} k={seg(f, beats[0] + 22, 18)} anchor="end"/>
      <Callout at={A.chanPinch} tx={1400} ty={480} text="漏端：只剩一点" sub="夹断" color={PAL.bad} k={seg(f, beats[4] + 4, 18)}/>
    </g>
  );
};

/* ============================================================ 08 三个工作区 */
export const P08: React.FC<SP> = ({f, beats, t, start}) => {
  const s = [0, 1, 2].map((i) => seg(f, beats[1] + 8 + i * 9, 16));

  const Card = ({x, title, sub, color, k, icon}: any) => (
    <g opacity={Math.min(1, k * 2)}
      transform={`translate(${x},430) scale(${0.9 + 0.1 * pop(k)}) translate(${-x},${-430})`}>
      <rect x={x - 230} y={330} width={460} height={230} rx={14}
        fill="rgba(255,255,255,0.035)" stroke={color} strokeWidth={1.8}/>
      {icon}
      <text x={x} y={410} fill={color} fontSize={29} textAnchor="middle" fontWeight={700}>{title}</text>
      <text x={x} y={452} fill={PAL.ink} fontSize={21} textAnchor="middle" opacity={0.85}>{sub}</text>
    </g>
  );

  return (
    <g>
      <Title op={seg(f, beats[0] + 4, 12)} kicker="08 · 工作区" main="截止、线性、饱和"/>

      <Card x={330} title="截止区" sub="栅压低于阈值" color={PAL.dim} k={s[0]}
        icon={<g><rect x={270} y={340} width={120} height={42} fill="#3a3a46" opacity={0.6}/></g>}/>
      <Card x={960} title="线性区" sub="沟道完整，像可变电阻" color="#7fdcff" k={s[1]}
        icon={<g><rect x={900} y={340} width={120} height={42} fill="url(#gChan)" opacity={0.9}/></g>}/>
      <Card x={1590} title="饱和区" sub="沟道夹断，像电流源" color={PAL.ok} k={s[2]}
        icon={<g><rect x={1530} y={340} width={120} height={42} fill="url(#gChan)" opacity={0.5}/>
          <rect x={1530} y={340} width={54} height={42} fill="url(#gChan)"/></g>}/>

      <Stage f={f} total={600} z={0.42}>
        <MOSPro inv={1}/>
      </Stage>
    </g>
  );
};

import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {DeviceMini} from "./DeviceMini";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {SP, Note} from "./scenes-a";

/* ============================================================
   11 串并联规则（NAND2 / NOR2）
   ============================================================ */
const GateSymbol: React.FC<{
  x: number; y: number; type: "nand" | "nor"; op: number; hi?: number; scale?: number;
}> = ({x, y, type, op, hi = 0, scale = 1}) => {
  const isNand = type === "nand";
  return (
    <g opacity={op} transform={`translate(${x},${y}) scale(${scale})`}>
      {/* 电源轨 */}
      <line x1={-150} y1={-180} x2={150} y2={-180} stroke={PAL.depl} strokeWidth={3.4} strokeLinecap="round"/>
      <text x={164} y={-172} fill={PAL.depl} fontSize={16} fontFamily={MONO}>VDD</text>
      <line x1={-150} y1={180} x2={150} y2={180} stroke="#8b95a8" strokeWidth={3.4} strokeLinecap="round"/>
      <text x={164} y={188} fill={PAL.dim} fontSize={16} fontFamily={MONO}>GND</text>

      {/* PMOS 网络 */}
      {isNand ? (
        /* NAND：并联 */
        <g>
          <rect x={-116} y={-150} width={78} height={54} rx={6} fill={`rgba(232,69,92,${0.1 + 0.22 * hi})`} stroke={PAL.p} strokeWidth={1.8}/>
          <text x={-77} y={-118} fill={PAL.p} fontSize={17} textAnchor="middle">P1</text>
          <rect x={38} y={-150} width={78} height={54} rx={6} fill={`rgba(232,69,92,${0.1 + 0.22 * hi})`} stroke={PAL.p} strokeWidth={1.8}/>
          <text x={77} y={-118} fill={PAL.p} fontSize={17} textAnchor="middle">P2</text>
          <line x1={-77} y1={-180} x2={-77} y2={-150} stroke={PAL.depl} strokeWidth={2}/>
          <line x1={77} y1={-180} x2={77} y2={-150} stroke={PAL.depl} strokeWidth={2}/>
          <line x1={-77} y1={-96} x2={-77} y2={-40} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={77} y1={-96} x2={77} y2={-40} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={-77} y1={-40} x2={77} y2={-40} stroke={PAL.ink} strokeWidth={2}/>
        </g>
      ) : (
        /* NOR：串联 */
        <g>
          <rect x={-39} y={-158} width={78} height={50} rx={6} fill={`rgba(232,69,92,${0.1 + 0.22 * hi})`} stroke={PAL.p} strokeWidth={1.8}/>
          <text x={0} y={-128} fill={PAL.p} fontSize={17} textAnchor="middle">P1</text>
          <rect x={-39} y={-94} width={78} height={50} rx={6} fill={`rgba(232,69,92,${0.1 + 0.22 * hi})`} stroke={PAL.p} strokeWidth={1.8}/>
          <text x={0} y={-64} fill={PAL.p} fontSize={17} textAnchor="middle">P2</text>
          <line x1={0} y1={-180} x2={0} y2={-158} stroke={PAL.depl} strokeWidth={2}/>
          <line x1={0} y1={-108} x2={0} y2={-94} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={0} y1={-44} x2={0} y2={-10} stroke={PAL.ink} strokeWidth={2}/>
        </g>
      )}

      {/* NMOS 网络 */}
      {isNand ? (
        /* NAND：串联 */
        <g>
          <rect x={-39} y={-4} width={78} height={54} rx={6} fill={`rgba(92,200,232,${0.1 + 0.22 * hi})`} stroke={PAL.n} strokeWidth={1.8}/>
          <text x={0} y={28} fill={PAL.n} fontSize={17} textAnchor="middle">N1</text>
          <rect x={-39} y={66} width={78} height={54} rx={6} fill={`rgba(92,200,232,${0.1 + 0.22 * hi})`} stroke={PAL.n} strokeWidth={1.8}/>
          <text x={0} y={98} fill={PAL.n} fontSize={17} textAnchor="middle">N2</text>
          <line x1={0} y1={-10} x2={0} y2={-4} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={0} y1={50} x2={0} y2={66} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={0} y1={120} x2={0} y2={180} stroke={PAL.ink} strokeWidth={2}/>
        </g>
      ) : (
        /* NOR：并联 */
        <g>
          <rect x={-116} y={10} width={78} height={54} rx={6} fill={`rgba(92,200,232,${0.1 + 0.22 * hi})`} stroke={PAL.n} strokeWidth={1.8}/>
          <text x={-77} y={42} fill={PAL.n} fontSize={17} textAnchor="middle">N1</text>
          <rect x={38} y={10} width={78} height={54} rx={6} fill={`rgba(92,200,232,${0.1 + 0.22 * hi})`} stroke={PAL.n} strokeWidth={1.8}/>
          <text x={77} y={42} fill={PAL.n} fontSize={17} textAnchor="middle">N2</text>
          <line x1={-77} y1={10} x2={-77} y2={-10} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={77} y1={10} x2={77} y2={-10} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={-77} y1={-10} x2={77} y2={-10} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={-77} y1={64} x2={-77} y2={180} stroke={PAL.ink} strokeWidth={2}/>
          <line x1={77} y1={64} x2={77} y2={180} stroke={PAL.ink} strokeWidth={2}/>
        </g>
      )}

      {/* 输出 */}
      <line x1={0} y1={isNand ? -40 : -10} x2={170} y2={isNand ? -40 : -10} stroke={PAL.ink} strokeWidth={2.2}/>
      <circle cx={0} cy={isNand ? -40 : -10} r={4} fill={PAL.ink}/>
      <text x={184} y={isNand ? -32 : -2} fill={PAL.ink} fontSize={17} fontFamily={MONO}>OUT</text>

      <text x={0} y={220} fill={PAL.dim} fontSize={17} textAnchor="middle">
        {isNand ? "P 并联 / N 串联" : "P 串联 / N 并联"}
      </text>
    </g>
  );
};

export const P11: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 16);
  const k2 = seg(f, beats[2] + 4, 18);
  const k3 = seg(f, beats[3] + 2, 18);
  const k4 = seg(f, beats[4] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="11 · 逻辑门" main="串联是与，并联是或"/>

      <GateSymbol x={520} y={520} type="nand" op={Math.min(1, k1 * 2)} hi={k2} scale={0.92}/>
      <GateSymbol x={1400} y={520} type="nor" op={Math.min(1, k3 * 2)} hi={k4} scale={0.92}/>

      <text x={520} y={300} fill={PAL.ink} fontSize={26} textAnchor="middle" fontWeight={700} opacity={k1}>NAND（与非）</text>
      <text x={1400} y={300} fill={PAL.ink} fontSize={26} textAnchor="middle" fontWeight={700} opacity={k3}>NOR（或非）</text>

      <g opacity={Math.min(1, seg(f, beats[5] + 2, 16) * 2)}>
        <rect x={700} y={790} width={520} height={70} rx={10}
          fill="rgba(255,209,102,0.08)" stroke={PAL.depl} strokeWidth={1.4}/>
        <text x={960} y={834} fill={PAL.depl} fontSize={22} textAnchor="middle">
          两组正好对偶：下面串，上面就并
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nand" label="逻辑门"/>
    </g>
  );
};

/* ============================================================
   12 NOR 为什么慢
   ============================================================ */
export const P12: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 16);
  const k2 = seg(f, beats[2] + 2, 16);
  const k3 = seg(f, beats[4] + 2, 18);
  const k4 = seg(f, beats[5] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="12 · 为什么 NOR 慢" main="上拉路径是两个 PMOS 串着"/>

      <GateSymbol x={560} y={520} type="nor" op={Math.min(1, k1 * 2)} scale={1.0}/>

      {/* 高亮上拉路径 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <path d="M560,362 L560,430 M560,466 L560,486" stroke={PAL.bad} strokeWidth={5} opacity={0.85}
          filter="url(#glowS)" strokeLinecap="round"/>
        <text x={438} y={318} fill={PAL.bad} fontSize={21} textAnchor="end">上拉路径</text>
      </g>

      {/* 三个原因 */}
      <g opacity={Math.min(1, k3 * 2)} fontFamily={F}>
        {[
          ["串联 → 电阻相加", <>{subText("R_eq")} 翻倍</>],
          ["PMOS 本来只有 NMOS 的 1/2~1/3", "雪上加霜"],
          ["要追平得把 PMOS 加宽到 4~6 倍", "面积代价太大"],
        ].map(([a, b], i) => (
          <g key={i} opacity={seg(f, beats[4] + 2 + i * 8, 14)}>
            <rect x={1000} y={350 + i * 118} width={760} height={96} rx={10}
              fill="rgba(255,59,48,0.06)" stroke="rgba(255,59,48,0.35)" strokeWidth={1.3}/>
            <circle cx={1042} cy={398 + i * 118} r={15} fill={PAL.bad} opacity={0.25}/>
            <text x={1042} y={404 + i * 118} fill={PAL.bad} fontSize={18} textAnchor="middle" fontFamily={MONO}>{i + 1}</text>
            <text x={1072} y={392 + i * 118} fill={PAL.ink} fontSize={21}>{a}</text>
            <text x={1072} y={422 + i * 118} fill={PAL.dim} fontSize={19}>{b}</text>
          </g>
        ))}
      </g>

      <g opacity={Math.min(1, k4 * 2)}>
        <text x={1380} y={760} fill={PAL.ok} fontSize={23} textAnchor="middle" fontWeight={700}>
          所以标准库里 NAND 是主力，NOR 尽量少用
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="pmos-off" label="上拉弱"/>
    </g>
  );
};

/* ============================================================
   14 节点名
   ============================================================ */
export const P14: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 16);
  const k2 = seg(f, beats[2] + 2, 16);
  const k3 = seg(f, beats[3] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="14 · 节点名" main="叫 7 纳米，实际远不止"/>

      {/* 左：节点名 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <text x={480} y={380} fill={PAL.dim} fontSize={22} textAnchor="middle">工艺名</text>
        <text x={480} y={540} fill={PAL.n} fontSize={150} textAnchor="middle" fontWeight={900} fontFamily={MONO}>
          7
        </text>
        <text x={480} y={608} fill={PAL.n} fontSize={42} textAnchor="middle" fontFamily={MONO}>nm</text>
      </g>

      {/* 等号打叉 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={960} y={520} fill={PAL.dim} fontSize={80} textAnchor="middle">≠</text>
      </g>

      {/* 右：实际栅长 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={1440} y={380} fill={PAL.dim} fontSize={22} textAnchor="middle">实际栅长</text>
        <text x={1440} y={540} fill={PAL.depl} fontSize={150} textAnchor="middle" fontWeight={900} fontFamily={MONO}>
          54
        </text>
        <text x={1440} y={608} fill={PAL.depl} fontSize={42} textAnchor="middle" fontFamily={MONO}>nm</text>
      </g>

      {/* 底部说明 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={340} y={700} width={1240} height={110} rx={12}
          fill="rgba(255,255,255,0.05)" stroke="rgba(120,170,230,0.28)" strokeWidth={1.4}/>
        <text x={960} y={748} fill={PAL.ink} fontSize={23} textAnchor="middle">
          从 28 nm 之后，节点名只是营销代号
        </text>
        <text x={960} y={786} fill={PAL.dim} fontSize={20} textAnchor="middle">
          真要比较，看接触栅间距、金属间距、实测 PPA
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="栅长"/>
    </g>
  );
};

/* ============================================================
   15 闩锁
   ============================================================ */
export const P15: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 16);
  const k2 = seg(f, beats[2] + 2, 16);
  const k3 = seg(f, beats[3] + 2, 18);
  const k4 = seg(f, beats[5] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="15 · 闩锁" main="四层结构，自带一个正反馈"/>

      {/* 四层剖面 */}
      <g opacity={Math.min(1, k1 * 2)}>
        {[
          {y: 340, h: 66, c: "#ef8a9a", label: "p⁺", txt: "#3d0d15"},
          {y: 406, h: 80, c: "#5fc4e8", label: "n-well", txt: "#04212e"},
          {y: 486, h: 80, c: "#8a8a9a", label: "p-sub", txt: "#1a1f26"},
          {y: 566, h: 66, c: "#5fc4e8", label: "n⁺", txt: "#04212e"},
        ].map((l, i) => (
          <g key={i}>
            <rect x={300} y={l.y} width={520} height={l.h} fill={l.c} opacity={0.85}/>
            <rect x={300} y={l.y} width={520} height={l.h} fill="none" stroke="#1a1f26" strokeWidth={1.2} opacity={0.4}/>
            <text x={560} y={l.y + l.h / 2 + 7} fill={l.txt} fontSize={19} textAnchor="middle"
              fontFamily={MONO} fontWeight={700}>{l.label}</text>
          </g>
        ))}
        <text x={560} y={656} fill={PAL.dim} fontSize={19} textAnchor="middle">四层，两种极性交替</text>
      </g>

      {/* 两个寄生管：跨对应三层（之前只画在顶上/底下，不成立） */}
      <g opacity={Math.min(1, k2 * 2)}>
        {/* pnp = p+(373) / n-well / p-sub(526)，左侧绕出 */}
        <path d="M300,373 L240,373 L240,526 L300,526" fill="none"
          stroke={PAL.bad} strokeWidth={2.8} strokeLinecap="round"/>
        <circle cx={300} cy={373} r={5} fill={PAL.bad}/>
        <circle cx={300} cy={526} r={5} fill={PAL.bad}/>
        <text x={228} y={456} fill={PAL.bad} fontSize={21} textAnchor="end" fontWeight={700}>pnp</text>

        {/* npn = n+(599) / p-sub / n-well(446)，右侧绕出 */}
        <path d="M820,599 L880,599 L880,446 L820,446" fill="none"
          stroke={PAL.n} strokeWidth={2.8} strokeLinecap="round"/>
        <circle cx={820} cy={599} r={5} fill={PAL.n}/>
        <circle cx={820} cy={446} r={5} fill={PAL.n}/>
        <text x={892} y={526} fill={PAL.n} fontSize={21} fontWeight={700}>npn</text>
      </g>

      {/* 正反馈 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <path d="M300,336 C184,336 184,636 300,636" fill="none" stroke={PAL.depl}
          strokeWidth={2.2} strokeDasharray="7 6" opacity={0.5}/>
        <text x={174} y={490} fill={PAL.depl} fontSize={20} textAnchor="end">正反馈</text>
      </g>

      {/* 说明 */}
      <g opacity={Math.min(1, k4 * 2)}>
        <rect x={1000} y={350} width={760} height={250} rx={12}
          fill="rgba(255,59,48,0.07)" stroke={PAL.bad} strokeWidth={1.5}/>
        <text x={1380} y={400} fill={PAL.bad} fontSize={23} textAnchor="middle" fontWeight={700}>
          一旦触发，电流自持
        </text>
        <text x={1380} y={450} fill={PAL.dim} fontSize={20} textAnchor="middle">
          上电顺序错误 → 输入先于电源到达
        </text>
        <text x={1380} y={484} fill={PAL.dim} fontSize={20} textAnchor="middle">
          热插拔 → 电源过冲注入大电流
        </text>
        <text x={1380} y={540} fill={PAL.ok} fontSize={21} textAnchor="middle">
          防护：保护环 · 外延衬底 · 深槽隔离
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="寄生管"/>
    </g>
  );
};

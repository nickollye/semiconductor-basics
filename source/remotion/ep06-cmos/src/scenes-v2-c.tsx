import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {DeviceViz, CornerDevice} from "./DeviceViz";
import {Note, SP} from "./scenes-v2-a";

/* ============================================================
   NAND / NOR 结构：用真器件画（不画方框）
   ============================================================ */
/* MOS 电路符号：竖直沟道 + 栅极横线 + 源漏引线 */
const MosSym: React.FC<{
  x: number; y: number; s: number; p: boolean; flip?: boolean; op?: number;
  label?: string; hot?: number;
}> = ({x, y, s, p, flip = false, op = 1, label, hot = 0}) => {
  const col = p ? PAL.p : PAL.n;
  const H = 1.0 * s;           // 沟道长度
  const gx = -0.34 * s;        // 栅极横线 x
  return (
    <g opacity={op} transform={`translate(${x},${y})`}>
      <g transform={`scale(1,${flip ? -1 : 1})`}>
        {/* 栅极竖线 */}
        <line x1={-0.24 * s} y1={-0.46 * s} x2={-0.24 * s} y2={0.46 * s}
          stroke={PAL.ink} strokeWidth={3.6}/>
        {/* 沟道竖线（三段，增强型） */}
        <line x1={0} y1={-0.46 * s} x2={0} y2={-0.28 * s} stroke={col} strokeWidth={4.4}/>
        <line x1={0} y1={-0.10 * s} x2={0} y2={0.10 * s} stroke={col} strokeWidth={4.4}/>
        <line x1={0} y1={0.28 * s} x2={0} y2={0.46 * s} stroke={col} strokeWidth={4.4}/>
        {/* 漏：横出再上 */}
        <line x1={0} y1={-0.46 * s} x2={0.48 * s} y2={-0.46 * s} stroke={col} strokeWidth={3.2}/>
        <line x1={0.48 * s} y1={-0.46 * s} x2={0.48 * s} y2={-0.88 * s} stroke={col} strokeWidth={3.2}/>
        {/* 源：横出再下 */}
        <line x1={0} y1={0.46 * s} x2={0.48 * s} y2={0.46 * s} stroke={col} strokeWidth={3.2}/>
        <line x1={0.48 * s} y1={0.46 * s} x2={0.48 * s} y2={0.88 * s} stroke={col} strokeWidth={3.2}/>
        {/* 栅极引线 */}
        <line x1={-0.24 * s} y1={0} x2={-0.96 * s} y2={0} stroke={PAL.ink} strokeWidth={3.2}/>
        {/* PMOS 小圆 */}
        {p && <circle cx={-0.52 * s} cy={0} r={0.10 * s} fill="none"
          stroke={PAL.ink} strokeWidth={2.4}/>}
      </g>
      {label && (
        <text x={0.60 * s} y={-0.02 * s} fill={col} fontSize={0.38 * s} fontFamily={MONO}
          stroke="#060910" strokeWidth={4} paintOrder="stroke">{label}</text>
      )}
    </g>
  );
};

const GateStruct: React.FC<{
  x: number; y: number; w: number; type: "nand" | "nor"; op: number; f: number;
}> = ({x, y, w, type, op, f}) => {
  const isNand = type === "nand";
  const S = 0.26 * w;                     // 单管尺度
  const TOPY = y + 0.30 * w;              // 管子起始 y（VDD 轨在 y）

  return (
    <g opacity={op}>
      {/* VDD / GND 轨 */}
      <line x1={x - 0.62 * w} y1={y} x2={x + 0.62 * w} y2={y}
        stroke={PAL.depl} strokeWidth={4} strokeLinecap="round"/>
      <text x={x + 0.66 * w} y={y + 7} fill={PAL.depl} fontSize={20} fontFamily={MONO}
        stroke="#060910" strokeWidth={4} paintOrder="stroke">VDD</text>

      <line x1={x - 0.62 * w} y1={y + 1.95 * w} x2={x + 0.62 * w} y2={y + 1.95 * w}
        stroke="#8b95a8" strokeWidth={4} strokeLinecap="round"/>
      <text x={x + 0.66 * w} y={y + 1.95 * w + 7} fill={PAL.dim} fontSize={20} fontFamily={MONO}
        stroke="#060910" strokeWidth={4} paintOrder="stroke">GND</text>

      {/* ===== PMOS 网络 ===== */}
      {isNand ? (
        /* 并联：左右两只，同样挂在 VDD 下 */
        <g>
          <MosSym x={x - 0.30 * w} y={TOPY} s={S} p flip label="P1"/>
          <MosSym x={x + 0.30 * w} y={TOPY} s={S} p flip label="P2"/>
          <line x1={x - 0.30 * w} y1={TOPY - 0.5 * S} x2={x - 0.30 * w} y2={y}
            stroke={PAL.depl} strokeWidth={2.6}/>
          <line x1={x + 0.30 * w} y1={TOPY - 0.5 * S} x2={x + 0.30 * w} y2={y}
            stroke={PAL.depl} strokeWidth={2.6}/>
          {/* 两只的漏汇合 */}
          <line x1={x - 0.30 * w} y1={TOPY + 0.44 * S} x2={x + 0.30 * w} y2={TOPY + 0.44 * S}
            stroke={PAL.ink} strokeWidth={2.6}/>
          {/* 汇合点 → 输出节点（之前缺这一段，上拉是悬空的） */}
          <line x1={x} y1={TOPY + 0.44 * S} x2={x} y2={y + 1.05 * w}
            stroke={PAL.ok} strokeWidth={3}/>
        </g>
      ) : (
        /* 串联：上下两只 */
        <g>
          <MosSym x={x} y={TOPY} s={S} p flip label="P1"/>
          <MosSym x={x} y={TOPY + 1.02 * S} s={S} p flip label="P2"/>
          <line x1={x} y1={TOPY - 0.5 * S} x2={x} y2={y} stroke={PAL.depl} strokeWidth={2.6}/>
          <line x1={x} y1={TOPY + 0.46 * S} x2={x} y2={TOPY + 1.02 * S - 0.46 * S}
            stroke={PAL.ink} strokeWidth={2.6}/>
          {/* 第二只底端 → 输出节点（之前缺） */}
          <line x1={x} y1={TOPY + 1.02 * S + 0.46 * S} x2={x} y2={y + 1.05 * w}
            stroke={PAL.ok} strokeWidth={3}/>
        </g>
      )}

      {/* 输出抽头 */}
      <line x1={x} y1={y + 1.05 * w} x2={x + 0.80 * w} y2={y + 1.05 * w}
        stroke={PAL.ok} strokeWidth={3}/>
      <circle cx={x} cy={y + 1.05 * w} r={5} fill={PAL.ok}/>
      <text x={x + 0.84 * w} y={y + 1.05 * w + 7} fill={PAL.ok} fontSize={20} fontFamily={MONO}
        stroke="#060910" strokeWidth={4} paintOrder="stroke">OUT</text>

      {/* ===== NMOS 网络 ===== */}
      {isNand ? (
        /* 串联 */
        <g>
          <MosSym x={x} y={y + 1.25 * w} s={S} p={false} label="N1"/>
          <MosSym x={x} y={y + 1.25 * w + 1.02 * S} s={S} p={false} label="N2"/>
          <line x1={x} y1={y + 1.25 * w + 0.5 * S} x2={x} y2={y + 1.25 * w + 0.52 * S}
            stroke={PAL.ink} strokeWidth={2.6}/>
          <line x1={x} y1={y + 1.25 * w + 1.02 * S + 0.5 * S} x2={x} y2={y + 1.95 * w}
            stroke={PAL.ink} strokeWidth={2.6}/>
        </g>
      ) : (
        /* 并联 */
        <g>
          <MosSym x={x - 0.30 * w} y={y + 1.30 * w} s={S} p={false} label="N1"/>
          <MosSym x={x + 0.30 * w} y={y + 1.30 * w} s={S} p={false} label="N2"/>
          <line x1={x - 0.30 * w} y1={y + 1.30 * w - 0.5 * S} x2={x + 0.30 * w}
            y2={y + 1.30 * w - 0.5 * S} stroke={PAL.ink} strokeWidth={2.6}/>
          <line x1={x - 0.30 * w} y1={y + 1.30 * w + 0.5 * S} x2={x - 0.30 * w}
            y2={y + 1.95 * w} stroke={PAL.ink} strokeWidth={2.6}/>
          <line x1={x + 0.30 * w} y1={y + 1.30 * w + 0.5 * S} x2={x + 0.30 * w}
            y2={y + 1.95 * w} stroke={PAL.ink} strokeWidth={2.6}/>
        </g>
      )}

      <text x={x} y={y + 2.14 * w} fill={PAL.dim} fontSize={20} textAnchor="middle"
        stroke="#060910" strokeWidth={4} paintOrder="stroke">
        {isNand ? "P 并联 / N 串联" : "P 串联 / N 并联"}
      </text>
    </g>
  );
};

/* ============================================================
   11 串并联规则
   ============================================================ */
export const V11: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[2] + 2, 18);
  const k3 = seg(f, beats[3] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="11 · 逻辑门" main="串联是与，并联是或"/>

      <g opacity={Math.min(1, k1 * 2)}>
        <text x={470} y={250} fill={PAL.ink} fontSize={26} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">NAND（与非）</text>
        <GateStruct x={470} y={280} w={330} type="nand" op={1} f={f}/>
      </g>

      <g opacity={Math.min(1, k2 * 2)}>
        <text x={1390} y={250} fill={PAL.ink} fontSize={26} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">NOR（或非）</text>
        <GateStruct x={1390} y={280} w={330} type="nor" op={1} f={f}/>
      </g>

      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={620} y={760} width={680} height={64} rx={12}
          fill="rgba(255,209,102,0.10)" stroke={PAL.depl} strokeWidth={1.6}/>
        <text x={960} y={798} fill={PAL.depl} fontSize={22} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">两组正好对偶：下面串，上面就并</text>
      </g>
    </g>
  );
};

/* ============================================================
   12 NOR 为什么慢
   ============================================================ */
export const V12: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 18);
  const k3 = seg(f, beats[2] + 2, 18);
  const k4 = seg(f, beats[4] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="12 · 为什么 NOR 慢" main="上拉要过两只 PMOS"/>

      <g opacity={Math.min(1, k1 * 2)}>
        <GateStruct x={520} y={236} w={330} type="nor" op={1} f={f}/>
      </g>

      {/* 高亮上拉路径（只圈 PMOS 那两只） */}
      <g opacity={Math.min(1, k2 * 2)}>
        <rect x={400} y={318} width={240} height={200} rx={12} fill="none"
          stroke={PAL.bad} strokeWidth={3} strokeDasharray="10 7"/>
        <text x={386} y={318} fill={PAL.bad} fontSize={21} textAnchor="end" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">上拉路径</text>
      </g>

      {/* 三条原因 */}
      {[
        ["串联 → 电阻相加", "R 翻倍"],
        ["PMOS 本来只有 NMOS 的 1/2~1/3", "雪上加霜"],
        ["追平得把 PMOS 加宽到 4~6 倍", "面积代价太大"],
      ].map(([a, b], i) => {
        const kk = seg(f, beats[2] + 2 + i * 10, 16);
        if (kk <= 0) return null;
        return (
          <g key={i} opacity={kk}>
            <rect x={1000} y={280 + i * 130} width={780} height={106} rx={12}
              fill="rgba(255,59,48,0.07)" stroke="rgba(255,59,48,0.40)" strokeWidth={1.5}/>
            <circle cx={1046} cy={333 + i * 130} r={17} fill="rgba(255,59,48,0.25)"/>
            <text x={1046} y={340 + i * 130} fill={PAL.bad} fontSize={20} textAnchor="middle"
              fontFamily={MONO}>{i + 1}</text>
            <text x={1080} y={325 + i * 130} fill={PAL.ink} fontSize={21}
              stroke="#060910" strokeWidth={5} paintOrder="stroke">{a}</text>
            <text x={1080} y={358 + i * 130} fill={PAL.dim} fontSize={20}
              stroke="#060910" strokeWidth={5} paintOrder="stroke">{b}</text>
          </g>
        );
      })}

      <g opacity={Math.min(1, k4 * 2)}>
        <rect x={700} y={806} width={520} height={62} rx={12}
          fill="rgba(94,230,168,0.09)" stroke={PAL.ok} strokeWidth={1.6}/>
        <text x={960} y={845} fill={PAL.ok} fontSize={21} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">标准库里 NAND 主力，NOR 尽量少用</text>
      </g>
    </g>
  );
};

/* ============================================================
   14 节点名：器件 + 尺寸标注（不要只放数字）
   ============================================================ */
export const V14: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 18);
  const k3 = seg(f, beats[2] + 2, 18);

  const W = 520;
  const L = 0.13 * W;                    // 栅长在画面上的长度
  const gx = 960;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="14 · 节点名" main="叫 7 纳米，实际远不止"/>

      {/* 器件 + 尺寸标注 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <DeviceViz x={gx} y={330} w={W} mode="nmos" state="on" f={f}/>
      </g>

      {/* 栅长标注 */}
      <g opacity={Math.min(1, k2 * 2)}>
        {/* 栅长：画在栅极上方外侧，不压器件 */}
        <line x1={gx - L / 2} y1={214} x2={gx + L / 2} y2={214}
          stroke={PAL.depl} strokeWidth={2.8}/>
        <line x1={gx - L / 2} y1={206} x2={gx - L / 2} y2={222} stroke={PAL.depl} strokeWidth={2.8}/>
        <line x1={gx + L / 2} y1={206} x2={gx + L / 2} y2={222} stroke={PAL.depl} strokeWidth={2.8}/>
        <line x1={gx - L / 2} y1={222} x2={gx - L / 2} y2={282} stroke={PAL.depl}
          strokeWidth={1.6} strokeDasharray="5 4" opacity={0.6}/>
        <line x1={gx + L / 2} y1={222} x2={gx + L / 2} y2={282} stroke={PAL.depl}
          strokeWidth={1.6} strokeDasharray="5 4" opacity={0.6}/>
        <text x={gx} y={198} fill={PAL.depl} fontSize={25} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={6} paintOrder="stroke">栅长 L = 54 nm</text>

        {/* 栅宽标注（水平） */}
        {(() => {
          const yB = 330 + 0.26 * W + 92;
          return (
            <g>
              <line x1={gx - W / 2} y1={yB} x2={gx + W / 2} y2={yB} stroke={PAL.n} strokeWidth={2.8}/>
              <line x1={gx - W / 2} y1={yB - 8} x2={gx - W / 2} y2={yB + 8} stroke={PAL.n} strokeWidth={2.8}/>
              <line x1={gx + W / 2} y1={yB - 8} x2={gx + W / 2} y2={yB + 8} stroke={PAL.n} strokeWidth={2.8}/>
              <text x={gx} y={yB + 34} fill={PAL.n} fontSize={25} textAnchor="middle"
                fontWeight={700} stroke="#060910" strokeWidth={6} paintOrder="stroke">栅宽 W</text>
            </g>
          );
        })()}
      </g>

      {/* 对比 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={240} y={690} width={600} height={110} rx={13}
          fill="rgba(20,32,50,0.85)" stroke={PAL.n} strokeWidth={1.7}/>
        <text x={540} y={728} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">工艺名</text>
        <text x={540} y={782} fill={PAL.n} fontSize={42} textAnchor="middle" fontWeight={900}
          fontFamily={MONO}>7 nm</text>

        <text x={960} y={752} fill={PAL.dim} fontSize={38} textAnchor="middle">≠</text>

        <rect x={1080} y={690} width={600} height={110} rx={13}
          fill="rgba(20,32,50,0.85)" stroke={PAL.depl} strokeWidth={1.7}/>
        <text x={1380} y={728} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">实际栅长</text>
        <text x={1380} y={782} fill={PAL.depl} fontSize={42} textAnchor="middle" fontWeight={900}
          fontFamily={MONO}>54 nm</text>
      </g>

      <Note text="从 28 nm 之后，节点名只是营销代号" k={seg(f, beats[3] + 2, 18)} w={900}/>
    </g>
  );
};

/* ============================================================
   15 闩锁：四层 + 正确的 pnp / npn 跨层弧
   ============================================================ */
export const V15: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 18);
  const k3 = seg(f, beats[2] + 2, 18);
  const k4 = seg(f, beats[4] + 2, 18);

  const BX = 300, BW = 520;
  const layers = [
    {y: 300, h: 62, c: "#e8798a", t: "p⁺", txt: "#3d0d15"},
    {y: 362, h: 78, c: "#4fb8dd", t: "n-well", txt: "#04212e"},
    {y: 440, h: 78, c: "#7d7d8e", t: "p-sub", txt: "#0e1118"},
    {y: 518, h: 62, c: "#4fb8dd", t: "n⁺", txt: "#04212e"},
  ];

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="15 · 闩锁" main="四层结构，自带正反馈"/>

      <g opacity={Math.min(1, k1 * 2)}>
        {layers.map((l, i) => (
          <g key={i}>
            <rect x={BX} y={l.y} width={BW} height={l.h} fill={l.c} opacity={0.9}/>
            <rect x={BX} y={l.y} width={BW} height={l.h} fill="none" stroke="#0a1018"
              strokeWidth={1.6} opacity={0.55}/>
            <text x={BX + BW / 2} y={l.y + l.h / 2 + 8} fill={l.txt} fontSize={20}
              textAnchor="middle" fontFamily={MONO} fontWeight={700}>{l.t}</text>
          </g>
        ))}
        <text x={BX + BW / 2} y={608} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">四层，两种极性交替</text>
      </g>

      {/* pnp：p+ 顶(300) 绕左侧到 p-sub 底(518) */}
      <g opacity={Math.min(1, k2 * 2)}>
        <path d={`M${BX},331 L${BX - 78},331 L${BX - 78},479 L${BX},479`}
          fill="none" stroke={PAL.bad} strokeWidth={3} strokeLinecap="round"/>
        <circle cx={BX} cy={331} r={5.5} fill={PAL.bad}/>
        <circle cx={BX} cy={479} r={5.5} fill={PAL.bad}/>
        <text x={BX - 92} y={410} fill={PAL.bad} fontSize={22} textAnchor="end" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">pnp</text>
      </g>

      {/* npn：n+ 底(580) 绕右侧到 n-well 顶(362) */}
      <g opacity={Math.min(1, k3 * 2)}>
        <path d={`M${BX + BW},549 L${BX + BW + 78},549 L${BX + BW + 78},401 L${BX + BW},401`}
          fill="none" stroke={PAL.n} strokeWidth={3} strokeLinecap="round"/>
        <circle cx={BX + BW} cy={549} r={5.5} fill={PAL.n}/>
        <circle cx={BX + BW} cy={401} r={5.5} fill={PAL.n}/>
        <text x={BX + BW + 92} y={480} fill={PAL.n} fontSize={22} fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">npn</text>
      </g>

      {/* 说明 */}
      <g opacity={Math.min(1, k4 * 2)}>
        <rect x={1020} y={300} width={700} height={230} rx={13}
          fill="rgba(255,59,48,0.07)" stroke={PAL.bad} strokeWidth={1.7}/>
        <text x={1370} y={348} fill={PAL.bad} fontSize={22} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">一旦触发，电流自持</text>
        <text x={1370} y={396} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">上电顺序错 / 热插拔 → 注入大电流</text>
        <text x={1370} y={440} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">正反馈：npn 集电极 → pnp 基极 → 又回 npn</text>
        <text x={1370} y={496} fill={PAL.ok} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">防护：保护环 / 外延衬底 / 深槽隔离</text>
      </g>

      <CornerDevice f={f} mode="nmos" label="寄生在管子里" op={k4}/>
    </g>
  );
};

import React from "react";
import {PAL, F, MONO} from "./renderer/world";
import {clamp, eio, pop} from "./motion";
import {deviceGeo} from "./geometry.mjs";

/* ============================================================
   DeviceViz —— 唯一的器件组件（几何严格连续，不悬空）
   所有几何按宽度 w 比例定义，改尺寸不会裂开

   基准：硅表面 y=0
     衬底      y ∈ [0,      0.42w]
     源漏      y ∈ [0,      0.16w]   宽 0.26w，贴两侧
     反型层    y ∈ [0,      0.030w]  在硅表面以下
     栅氧      y ∈ [-0.026w, 0]      压在硅面上
     栅极      y ∈ [-0.140w, -0.026w]
   ============================================================ */

export type VMode = "nmos" | "pmos";

export const DeviceViz: React.FC<{
  x: number; y: number; w: number;
  mode?: VMode;
  state?: "on" | "off";
  inv?: number;            // 0–1 反型层显现程度（覆盖 state）
  f?: number;              // 用于载流子动画
  labels?: boolean;        // 是否画标注
  labelSide?: "outside" | "inside";
  glow?: number;
  op?: number;
  flip?: boolean;          // 上下镜像：栅极朝下（反相器上管用）
}> = ({
  x, y, w, mode = "nmos", state = "on", inv, f = 0,
  labels = false, labelSide = "outside", glow = 1, op = 1, flip = false,
}) => {
  if (op <= 0.01) return null;

  const isP = mode === "pmos";
  const invK = inv !== undefined ? clamp(inv) : (state === "on" ? 1 : 0);

  /* 几何来自 geometry.mjs —— 和 工具/验几何.mjs 验的是同一套数 */
  const g = deviceGeo(x, y, w, flip);
  const W = w, H = 0.26 * w;
  const sdW = 0.27 * w, sdH = 0.105 * w;
  const oxH = 0.022 * w, gateH = 0.088 * w;
  const chW = g.chW;
  const chH = 0.022 * w;

  /* 载流子 */
  const carriers: React.ReactNode[] = [];
  if (invK > 0.25 && f > 0) {
    const t = f / 30;
    for (let i = 0; i < 6; i++) {
      const k = ((t * 0.42) + i / 6) % 1;
      carriers.push(
        <circle key={i} cx={-chW / 2 + chW * k} cy={chH * 0.55} r={0.013 * w}
          fill={isP ? "#ffb3bd" : "#9fe8ff"} opacity={0.55 + 0.45 * invK}
          filter="url(#glowS)"/>
      );
    }
  }

  return (
    <g transform={`translate(${x},${y})${flip ? " scale(1,-1)" : ""}`} opacity={op}>
      {/* 衬底 */}
      <rect x={-W / 2} y={0} width={W} height={H} rx={0.008 * w}
        fill={isP ? "url(#gSubN)" : "url(#gSub)"}/>
      <rect x={-W / 2} y={0} width={W} height={H} fill="url(#lat)"/>
      {/* 衬底顶面高光线（让"硅表面"这条线清楚） */}
      <line x1={-W / 2} y1={0.6} x2={W / 2} y2={0.6}
        stroke="#ffffff" strokeWidth={1.6} opacity={0.22}/>
      <line x1={-W / 2} y1={H - 1} x2={W / 2} y2={H - 1}
        stroke="#0a1018" strokeWidth={2.4} opacity={0.8}/>

      {/* 源 / 漏 */}
      <rect x={-W / 2} y={0} width={sdW} height={sdH} fill={isP ? "url(#gPp)" : "url(#gNp)"}/>
      <rect x={W / 2 - sdW} y={0} width={sdW} height={sdH} fill={isP ? "url(#gPp)" : "url(#gNp)"}/>
      {/* 源漏顶面高光 */}
      <line x1={-W / 2} y1={0.6} x2={-W / 2 + sdW} y2={0.6}
        stroke="#ffffff" strokeWidth={1.8} opacity={0.5}/>
      <line x1={W / 2 - sdW} y1={0.6} x2={W / 2} y2={0.6}
        stroke="#ffffff" strokeWidth={1.8} opacity={0.5}/>

      {/* 反型层（硅表面之下） */}
      <rect x={-chW / 2} y={0} width={chW} height={chH * (0.25 + 0.75 * invK)}
        fill={isP ? "#ffb3bd" : "#9fe8ff"}
        opacity={0.15 + 0.8 * invK}
        filter={invK > 0.3 ? "url(#glowS)" : undefined}/>

      {/* 栅氧：压在硅面上，y ∈ [-oxH, 0] */}
      <rect x={-chW / 2 - 0.02 * w} y={-oxH} width={chW + 0.04 * w} height={oxH}
        fill="#a8d8e8" opacity={0.92}/>
      <line x1={-chW / 2 - 0.02 * w} y1={-oxH + 1} x2={chW / 2 + 0.02 * w} y2={-oxH + 1}
        stroke="#ffffff" strokeWidth={1.6} opacity={0.6}/>

      {/* 栅极：直接压在栅氧上，y ∈ [-oxH-gateH, -oxH] */}
      <rect x={-chW / 2} y={-oxH - gateH} width={chW} height={gateH} rx={0.012 * w}
        fill="url(#gGate)"/>
      <rect x={-chW / 2 + 0.012 * w} y={-oxH - gateH + 0.016 * w}
        width={chW - 0.024 * w} height={0.016 * w} rx={0.008 * w}
        fill="#ffffff" opacity={0.42}/>

      {carriers}

      {/* 标注（带描边，保证任何背景上都清楚） */}
      {labels && (
        <g fontFamily={F} fontSize={0.09 * w} fontWeight={700}>
          <text x={0} y={-oxH - gateH - 0.05 * w} fill={PAL.depl} textAnchor="middle"
            stroke="#060910" strokeWidth={5} paintOrder="stroke">栅极</text>
          <text x={-W / 2 + sdW / 2} y={H + 0.10 * w} fill={PAL.n} textAnchor="middle"
            stroke="#060910" strokeWidth={5} paintOrder="stroke">源极</text>
          <text x={W / 2 - sdW / 2} y={H + 0.10 * w} fill={PAL.n} textAnchor="middle"
            stroke="#060910" strokeWidth={5} paintOrder="stroke">漏极</text>
          <text x={0} y={H + 0.10 * w} fill={PAL.dim} textAnchor="middle"
            stroke="#060910" strokeWidth={5} paintOrder="stroke">衬底</text>
        </g>
      )}
    </g>
  );
};

/* ============================================================
   角落小器件（固定占位，不压字）
   ============================================================ */
export const CornerDevice: React.FC<{
  f: number; mode?: VMode; label?: string; op?: number;
}> = ({f, mode = "nmos", label, op = 1}) => (
  <g opacity={op}>
    <rect x={1470} y={650} width={390} height={210} rx={14}
      fill="rgba(14,26,42,0.62)" stroke="rgba(120,170,230,0.32)" strokeWidth={1.4}/>
    <DeviceViz x={1665} y={720} w={250} mode={mode} state="on" f={f} glow={0.8}/>
    {label && (
      <text x={1665} y={838} fill={PAL.dim} fontSize={20} textAnchor="middle" fontFamily={F}
        stroke="#060910" strokeWidth={5} paintOrder="stroke">{label}</text>
    )}
  </g>
);


/* ============================================================
   InverterStack —— 反相器整机（内部自算坐标，外部只给中心与宽度）
   几何：
     PMOS 栅极朝下，NMOS 栅极朝上，两者栅极相对
     中间 gap = 0.10 * w
   ============================================================ */
export const InverterStack: React.FC<{
  x: number; y: number; w: number;
  hi: boolean;                 // 输入高？
  f: number;
  showOut?: boolean;
}> = ({x, y, w, hi, f, showOut = true}) => {
  const H = 0.26 * w;
  const gH = 0.088 * w, oxH = 0.022 * w;
  const gateTop = oxH + gH;              // 栅极总高（含栅氧）
  const gap = 0.16 * w;                  // 两管栅极之间的缝

  /* 上管：硅面在 y0，栅极向下伸 gateTop */
  const yPM = y;
  /* 下管：硅面在 y += gap + 2*gateTop */
  const yNM = yPM + gateTop * 2 + gap;

  const sdX = (0.5 - 0.135) * w;         // 源漏中心偏移
  const sdW = 0.27 * w;

  /* ---- 引线锚点（唯一来源，禁止硬编码宽度比例）----
     栅极宽度 = w - 2*sdW = 0.46w，左边缘 = x - 0.23w
     所有引线必须从 gateEdge + INSET 起笔，保证端点落在结构体内 */
  const chW2 = (w - 2 * sdW) / 2;        // 栅极半宽 = 0.23w
  const INSET = 0.022 * w;               // 往结构体内推的量（记忆铁律：15–35px）
  const gateL = x - chW2 + INSET;        // 栅极内左侧锚点
  const gateR = x + chW2 - INSET;        // 栅极内右侧锚点

  return (
    <g>
      {/* 电源 / 地轨 */}
      <line x1={x - 0.52 * w} y1={yPM - H - 0.16 * w} x2={x + 0.52 * w} y2={yPM - H - 0.16 * w}
        stroke={PAL.depl} strokeWidth={4} strokeLinecap="round"/>
      <text x={x + 0.56 * w} y={yPM - H - 0.145 * w} fill={PAL.depl} fontSize={0.09 * w}
        fontFamily={MONO} stroke="#060910" strokeWidth={5} paintOrder="stroke">VDD</text>

      {/* 上管引线：源漏顶 → 电源轨 */}
      <line x1={x - sdX} y1={yPM - 0.105 * w} x2={x - sdX} y2={yPM - H - 0.16 * w}
        stroke={PAL.depl} strokeWidth={3}/>
      <line x1={x + sdX} y1={yPM - 0.105 * w} x2={x + sdX} y2={yPM - H - 0.16 * w}
        stroke={PAL.depl} strokeWidth={3}/>

      {/* PMOS（翻转：栅极朝下） */}
      <DeviceViz x={x} y={yPM} w={w} mode="pmos" flip
        state={hi ? "off" : "on"} f={f}/>

      {/* NMOS */}
      <DeviceViz x={x} y={yNM} w={w} mode="nmos"
        state={hi ? "on" : "off"} f={f}/>

      {/* 下管引线：源漏底 → 地轨 */}
      <line x1={x - sdX} y1={yNM + 0.105 * w} x2={x - sdX} y2={yNM + H + 0.16 * w}
        stroke={PAL.ink} strokeWidth={3}/>
      <line x1={x + sdX} y1={yNM + 0.105 * w} x2={x + sdX} y2={yNM + H + 0.16 * w}
        stroke={PAL.ink} strokeWidth={3}/>
      <line x1={x - 0.52 * w} y1={yNM + H + 0.16 * w} x2={x + 0.52 * w} y2={yNM + H + 0.16 * w}
        stroke="#8b95a8" strokeWidth={4} strokeLinecap="round"/>
      <text x={x + 0.56 * w} y={yNM + H + 0.175 * w} fill={PAL.dim} fontSize={0.09 * w}
        fontFamily={MONO} stroke="#060910" strokeWidth={5} paintOrder="stroke">GND</text>

      {/* 共用栅：左进线，连两道栅极 */}
      {/* 共用栅：起笔点用 gateL（栅极内），保证不悬空 */}
      <line x1={gateL} y1={yPM + gateTop * 0.5} x2={x - 0.62 * w} y2={yPM + gateTop * 0.5}
        stroke={PAL.ink} strokeWidth={3.4}/>
      <line x1={x - 0.62 * w} y1={yPM + gateTop * 0.5} x2={x - 0.62 * w} y2={yNM - gateTop * 0.5}
        stroke={PAL.ink} strokeWidth={3.4}/>
      <line x1={x - 0.62 * w} y1={yNM - gateTop * 0.5} x2={gateL} y2={yNM - gateTop * 0.5}
        stroke={PAL.ink} strokeWidth={3.4}/>
      <text x={x - 0.66 * w} y={yPM + gateTop * 0.5 - 0.03 * w} fill={PAL.ink}
        fontSize={0.09 * w} textAnchor="end" fontFamily={MONO}
        stroke="#060910" strokeWidth={5} paintOrder="stroke">VIN</text>
      <text x={x - 0.66 * w} y={yPM + gateTop * 0.5 + 0.062 * w}
        fill={hi ? PAL.ok : PAL.dim} fontSize={0.052 * w} textAnchor="end"
        stroke="#060910" strokeWidth={5} paintOrder="stroke">{hi ? "= 1" : "= 0"}</text>

      {/* 输出：两管中间的公共漏 */}
      {showOut && (() => {
        const yMid = yPM + gateTop + gap / 2;
        return (
          <g>
            <line x1={x + sdX} y1={yPM} x2={x + sdX} y2={yNM}
              stroke={PAL.ok} strokeWidth={3.4}/>
            <circle cx={x + sdX} cy={yMid} r={6} fill={PAL.ok}/>
            <line x1={x + sdX} y1={yMid} x2={x + 0.66 * w} y2={yMid}
              stroke={PAL.ok} strokeWidth={3.4}/>
            <text x={x + 0.70 * w} y={yMid - 0.02 * w} fill={PAL.ok} fontSize={0.09 * w}
              fontFamily={MONO} stroke="#060910" strokeWidth={5} paintOrder="stroke">VOUT</text>
            <text x={x + 0.70 * w} y={yMid + 0.062 * w} fill={hi ? PAL.dim : PAL.ok}
              fontSize={0.05 * w} stroke="#060910" strokeWidth={5} paintOrder="stroke">
              {hi ? "= 0" : "= 1"}
            </text>
          </g>
        );
      })()}
    </g>
  );
};

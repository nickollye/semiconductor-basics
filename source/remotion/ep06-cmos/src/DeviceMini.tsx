import React from "react";
import {PAL, F} from "./renderer/world";

/* ============================================================
   DeviceMini —— 常驻角落的小器件剖面
   每幕都放一个，避免"只有文字和公式"的干巴感
   ============================================================ */

type Mode =
  | "nmos-off" | "nmos-on"
  | "pmos-off" | "pmos-on"
  | "inv"           // 反相器双管
  | "nand"          // NAND 结构
  | "fin"           // 鳍式
  | "gaa";          // 环绕栅

export const DeviceMini: React.FC<{
  f: number;
  x?: number; y?: number; s?: number;
  mode?: Mode;
  label?: string;
  op?: number;
}> = ({f, x = 1600, y = 720, s = 1, mode = "nmos-on", label, op = 1}) => {
  const on = mode.endsWith("on") || mode === "inv" || mode === "nand" || mode === "fin" || mode === "gaa";
  const isP = mode.startsWith("pmos");
  const t = f / 30;

  /* 载流子：循环流动 */
  const carriers: React.ReactNode[] = [];
  if (on) {
    for (let i = 0; i < 5; i++) {
      const k = ((t * 0.55) + i * 0.2) % 1;
      carriers.push(
        <circle key={i} cx={-52 + 104 * k} cy={-2} r={4}
          fill={isP ? "#ffb3bd" : "#9fe8ff"} opacity={0.9} filter="url(#glowS)"/>
      );
    }
  }

  const W = 180, H = 96;
  const sdW = 46, sdH = 26;

  return (
    <g opacity={op} transform={`translate(${x},${y}) scale(${s})`}>
      {/* 底板 */}
      <rect x={-W / 2 - 12} y={-52} width={W + 24} height={H + 24} rx={10}
        fill="rgba(30,60,110,0.55)" stroke="rgba(120,170,230,0.45)" strokeWidth={1.6}/>

      {/* 衬底 */}
      <rect x={-W / 2} y={0} width={W} height={H} rx={3}
        fill={isP ? "#3d5a6e" : "#4a4a5c"}/>
      <rect x={-W / 2} y={0} width={W} height={H} fill="url(#lat)"/>

      {/* 源漏 */}
      <rect x={-W / 2} y={0} width={sdW} height={sdH} fill={isP ? "#c85868" : "#2f8fb5"}/>
      <rect x={W / 2 - sdW} y={0} width={sdW} height={sdH} fill={isP ? "#c85868" : "#2f8fb5"}/>

      {/* 反型层 */}
      <rect x={-W / 2 + sdW} y={0} width={W - 2 * sdW} height={on ? 10 : 4}
        fill={isP ? "#ffb3bd" : "#9fe8ff"} opacity={on ? 0.95 : 0.25}
        filter={on ? "url(#glowS)" : undefined}/>

      {/* 栅氧 */}
      <rect x={-58} y={-16} width={116} height={7} fill="#a8d8e8" opacity={0.95}/>

      {/* 栅极 */}
      <rect x={-48} y={-40} width={96} height={24} rx={4} fill="#ffb340"/>
      <rect x={-42} y={-36} width={84} height={4} rx={2} fill="#fff" opacity={0.4}/>

      {/* 载流子 */}
      {carriers}

      {label && (
        <text x={0} y={H + 30} fill={PAL.dim} fontSize={21} textAnchor="middle" fontFamily={F}>
          {label}
        </text>
      )}
    </g>
  );
};

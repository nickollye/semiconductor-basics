import React from "react";
import {PAL, MONO, SiAtom, Carrier, drift, ease} from "./world";

/* ============================================================
   SiBlock：一块独立的硅晶体（4×4 局部晶格）
   —— 第二幕"两块硅"、第三幕"平移贴合"都用它
   type: P=掺硼（红），N=掺磷（蓝）
   fall: 0→1 杂质原子从上方落下并由小放大落到格点
   ============================================================ */
export const SiBlock: React.FC<{
  x: number; y: number;
  cols?: number; rows?: number; gap?: number;
  type?: "P" | "N" | "pure";
  dopCell?: [number, number];
  fall?: number;          // 杂质落位进度
  highlight?: number;     // 杂质高亮
  carriers?: number;      // 多数载流子显隐
  f?: number;
  op?: number;
  label?: string;
  labelColor?: string;
  ghost?: number;         // 贴合前的虚影
  bg?: boolean;
}> = ({
  x, y, cols = 4, rows = 4, gap = 200, type = "pure", dopCell = [1, 1],
  fall = 1, highlight = 0, carriers = 0, f = 0, op = 1, label, labelColor = PAL.dim,
  bg = true,
}) => {
  const w = (cols - 1) * gap;
  const h = (rows - 1) * gap;
  const cx = x + w / 2;
  const cy = y + h / 2;

  const accent = type === "P" ? PAL.p : type === "N" ? PAL.n : "#3a465e";
  const fill = type === "P" ? "rgba(255,95,109,0.06)"
    : type === "N" ? "rgba(92,200,232,0.06)" : "rgba(140,163,199,0.05)";

  const dx0 = x + dopCell[0] * gap;
  const dy0 = y + dopCell[1] * gap;

  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ax = x + c * gap;
      const ay = y + r * gap;
      const isDop = type !== "pure" && c === dopCell[0] && r === dopCell[1];

      const bonds: [number, number][] = [];
      if (c < cols - 1) bonds.push([ax + gap, ay]);
      if (c > 0) bonds.push([ax - gap, ay]);
      if (r < rows - 1) bonds.push([ax, ay + gap]);
      if (r > 0) bonds.push([ax, ay - gap]);

      cells.push(
        <SiAtom key={`${c}-${r}`} x={ax} y={ay} r={26}
          dop={isDop ? (type === "P" ? "B" : "P") : undefined}
          charge={isDop ? highlight : 0} bonds={bonds}/>,
      );

      /* 多数载流子：空格子里各一颗，独立游走 */
      if (carriers > 0.02 && !isDop && c < cols - 1 && r < rows - 1) {
        const d = drift(f, c * 3.1 + r * 5.3 + x * 0.01, 15);
        cells.push(
          <Carrier key={`k${c}-${r}`} x={ax + gap / 2 + d.dx} y={ay + gap / 2 + d.dy}
            kind={type === "P" ? "h" : "e"} r={9} op={carriers * 0.9}/>,
        );
      }
    }
  }

  const fallK = ease(fall);
  const dropY = dy0 - (1 - fallK) * 420;
  const dropR = 12 + 14 * fallK;

  return (
    <g opacity={op}>
      {bg && (
        <>
          <rect x={x - 52} y={y - 52} width={w + 104} height={h + 104} rx={14}
            fill={fill} stroke={accent} strokeWidth={1.4} opacity={0.85}/>
          <line x1={x - 52} y1={y - 52} x2={x - 52} y2={y + h + 52} stroke={accent} strokeWidth={4} opacity={0.7}/>
        </>
      )}

      {cells}

      {/* 杂质原子下落 */}
      {type !== "pure" && fall < 0.999 && (
        <g>
          <line x1={dx0} y1={dy0 - 470} x2={dx0} y2={dropY - dropR - 12}
            stroke={accent} strokeWidth={2.5} strokeDasharray="8 9" opacity={0.5}/>
          <circle cx={dx0} cy={dropY} r={dropR * 1.9} fill={accent} opacity={0.12}/>
          <circle cx={dx0} cy={dropY} r={dropR} fill="#0b1220" stroke={accent} strokeWidth={3}/>
          <text x={dx0} y={dropY + dropR * 0.38} fill={accent} fontSize={dropR * 1.05}
            fontWeight={800} textAnchor="middle" fontFamily={MONO}>
            {type === "P" ? "B" : "P"}
          </text>
        </g>
      )}

      {/* 杂质高亮环 */}
      {highlight > 0.02 && (
        <>
          <circle cx={dx0} cy={dy0} r={26 * 2.4} fill="none" stroke={accent}
            strokeWidth={2 + 4 * highlight} opacity={0.4 * highlight} strokeDasharray="10 8"/>
          <line x1={dx0 + 26 * 2.4} y1={dy0 - 40} x2={dx0 + 26 * 2.4 + 120} y2={dy0 - 90}
            stroke={accent} strokeWidth={1.6} opacity={0.5 * highlight}/>
        </>
      )}

      {label && (
        <text x={cx} y={y + h + 118} fill={labelColor} fontSize={34} textAnchor="middle"
          fontFamily={MONO} letterSpacing="2"
          stroke="#060910" strokeWidth={8} paintOrder="stroke">{label}</text>
      )}
    </g>
  );
};

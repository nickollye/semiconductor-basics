import React from "react";
import {Box, makeProj, Proj} from "./iso";

/* ============================================================
   BJT 器件 v2 —— 层次分明、锚点精确
   原则：
   1. 每层都明显比下一层小，能看出"台阶"，不会看成一块板
   2. 集电极不画方块（在背面看不见），改用引线伸出去
   3. 所有标注端点由 ANCHOR 给出，不再手填坐标
   ============================================================ */

/* ---------- 几何（世界单位） ---------- */
const SUB  = {x0: 0,  y0: 0,  w: 44, d: 34, h: 3.0};     // n⁺ 衬底
const COL  = {x0: 4,  y0: 5,  w: 36, d: 24, h: 6.0};     // n 集电区
const BASE = {x0: 11, y0: 10, w: 22, d: 14, h: 0.55};     // p 基区（薄片）
const EMIT = {x0: 18, y0: 14, w: 8,  d: 6,  h: 2.6};     // n⁺ 发射区（下半截埋进基区）
const MTE  = {x0: 20, y0: 15.6, w: 4,  d: 2.8, h: 2.2};   // 发射极金属
const MTB1 = {x0: 11.6, y0: 15, w: 2.2, d: 3.6, h: 1.8};  // 基极金属（左）
const MTB2 = {x0: 30.2, y0: 15, w: 2.2, d: 3.6, h: 1.8};  // 基极金属（右）

const Z_SUB  = SUB.h;                  // 3.0
const Z_COL  = Z_SUB + COL.h;          // 9.0
const Z_BASE = Z_COL + BASE.h;         // 10.0
const Z_EMIT = Z_BASE + EMIT.h - 0.8;  // 11.8（0.8 埋在基区里）

/* ---------- 锚点：标注端点一律从这里取 ---------- */
const mid = (b: {x0: number; y0: number; w: number; d: number}) =>
  [b.x0 + b.w / 2, b.y0 + b.d / 2] as const;

export const ANCHOR = {
  subTop:  [mid(SUB)[0],  mid(SUB)[1],  Z_SUB]  as [number, number, number],
  colTop:  [mid(COL)[0],  mid(COL)[1],  Z_COL]  as [number, number, number],
  baseTop: [mid(BASE)[0], mid(BASE)[1], Z_BASE] as [number, number, number],
  emitTop: [mid(EMIT)[0], mid(EMIT)[1], Z_EMIT] as [number, number, number],
  metalE:  [mid(MTE)[0],  mid(MTE)[1],  Z_EMIT + MTE.h]  as [number, number, number],
  metalB:  [mid(MTB1)[0], mid(MTB1)[1], Z_BASE + MTB1.h] as [number, number, number],
  /* 各层外露台面（用于指"层"，不会指到别层去） */
  colEdge: [COL.x0 + COL.w * 0.80, COL.y0 + COL.d * 0.74, Z_COL] as [number, number, number],
  baseEdge:[BASE.x0 + BASE.w * 0.84, BASE.y0 + BASE.d * 0.80, Z_BASE] as [number, number, number],
  subBot:  [mid(SUB)[0], mid(SUB)[1], 0] as [number, number, number],
};

export const COLOR = {
  sub: "#5c5c68",
  col: "#1d6a8c",
  base: "#e8455c",
  emit: "#4fc3f7",
  metal: "#ffb340",
  e: "#8fe3ff",
  field: "#ffd166",
};

export const BJT: React.FC<{
  proj: Proj;
  op?: {sub?: number; col?: number; base?: number; emit?: number; metal?: number};
  field?: number;
  liftBase?: number;
  dim?: number;   // 压暗未强调的层
  hot?: "col" | "base" | "emit";
}> = ({proj, op, field = 0, liftBase = 0, dim = 0, hot}) => {
  const o = {sub: 1, col: 1, base: 1, emit: 1, metal: 1, ...(op || {})};
  const dz = liftBase * 2.6;
  const dm = (k: string) => (hot && hot !== k ? dim : 0);

  const layer = (k: string) => (
    <g opacity={o[k as keyof typeof o]}>
      <g style={{filter: dm(k) > 0 ? `brightness(${1 - dm(k) * 0.55})` : undefined}}/>
    </g>
  );

  return (
    <g>
      <Box proj={proj} x={SUB.x0} y={SUB.y0} z={0} w={SUB.w} d={SUB.d} h={SUB.h}
        color={COLOR.sub} op={o.sub * (hot && hot !== "col" ? 1 - dim * 0.5 : 1)}/>

      <Box proj={proj} x={COL.x0} y={COL.y0} z={Z_SUB} w={COL.w} d={COL.d} h={COL.h}
        color={COLOR.col} op={o.col * (hot && hot !== "col" ? 1 - dim * 0.5 : 1)}/>

      <Box proj={proj} x={BASE.x0} y={BASE.y0} z={Z_COL + dz} w={BASE.w} d={BASE.d} h={BASE.h}
        color={COLOR.base} op={o.base * (hot && hot !== "base" ? 1 - dim * 0.5 : 1)}/>

      <Box proj={proj} x={EMIT.x0} y={EMIT.y0} z={Z_BASE - 0.8 + dz} w={EMIT.w} d={EMIT.d} h={EMIT.h}
        color={COLOR.emit} op={o.emit * (hot && hot !== "emit" ? 1 - dim * 0.5 : 1)}/>

      <Box proj={proj} x={MTE.x0} y={MTE.y0} z={Z_EMIT + dz} w={MTE.w} d={MTE.d} h={MTE.h}
        color={COLOR.metal} op={o.metal}/>
      <Box proj={proj} x={MTB1.x0} y={MTB1.y0} z={Z_BASE + dz} w={MTB1.w} d={MTB1.d} h={MTB1.h}
        color={COLOR.metal} op={o.metal}/>
      <Box proj={proj} x={MTB2.x0} y={MTB2.y0} z={Z_BASE + dz} w={MTB2.w} d={MTB2.d} h={MTB2.h}
        color={COLOR.metal} op={o.metal}/>

      {/* 集电极引线：从衬底底部伸出去，不画方块 */}
      {(() => {
        const [x1, y1] = proj(ANCHOR.subBot[0], ANCHOR.subBot[1], 0);
        const [x2, y2] = proj(ANCHOR.subBot[0], ANCHOR.subBot[1], -8);
        return (
          <g opacity={o.metal}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.metal}
              strokeWidth={5} strokeLinecap="round"/>
            <circle cx={x2} cy={y2} r={4.5} fill={COLOR.metal}/>
          </g>
        );
      })()}

      {field > 0 && [0, 1, 2].map((i) => {
        const zz = Z_COL - 1.4 - i * 1.2;
        const [x1, y1] = proj(30, 17, zz);
        const [x2, y2] = proj(14, 17, zz);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={COLOR.field} strokeWidth={2.2} opacity={0.55 * field}
          markerEnd="url(#fa)"/>;
      })}
      <defs>
        <marker id="fa" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 z" fill={COLOR.field}/>
        </marker>
      </defs>
    </g>
  );
};

/* 电子 */
export const Electron: React.FC<{
  proj: Proj; x: number; y: number; z: number; r?: number; op?: number; fast?: number;
}> = ({proj, x, y, z, r = 0.55, op = 1, fast = 0}) => {
  const [cx, cy] = proj(x, y, z);
  const rr = r * 9;
  return (
    <g opacity={op}>
      <circle cx={cx} cy={cy} r={rr * 2.4} fill={COLOR.e} opacity={0.13}/>
      <circle cx={cx} cy={cy} r={rr} fill={COLOR.e} opacity={0.96}/>
      {fast > 0.3 && (
        <line x1={cx} y1={cy} x2={cx} y2={cy - rr * (2 + 3 * fast)}
          stroke={COLOR.e} strokeWidth={rr * 0.5} opacity={0.5} strokeLinecap="round"/>
      )}
    </g>
  );
};

export {makeProj, Box, Z_SUB, Z_COL, Z_BASE, Z_EMIT, SUB, COL, BASE, EMIT, MTE, MTB1, MTB2};
export type {Proj};

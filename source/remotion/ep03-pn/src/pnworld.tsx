import React from "react";
import {PAL, MONO, SiAtom, Carrier, drift, H, W, JX, XP, XN, DL, DR, GAP, XS, YS, RA} from "./world";

/* 固定的掺杂位置（都在晶格点上，且不在耗尽区内） */
const DOP_B: [number, number][] = [[400, 300], [800, 700], [1200, 1100]];
const DOP_P: [number, number][] = [[2400, 300], [2800, 700], [2200, 1100]];

const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/* 用户指定的烧毁色（橙红系，不新增其他颜色） */
const HOT = "#ff6b35";

/* 碎裂范围：结面左侧留半份，结面及 N 侧全碎；更左的 P 区保持完整 */
const SHAT_L = 1200;
const SHAT_R = 2400;
const shatW = (x: number) => (x <= SHAT_L || x >= SHAT_R ? 0 : Math.min(1, (x - SHAT_L) / 400));

/* 不规则光斑（模糊后就是有机的火光） */
const blobD = (cx: number, cy: number, r: number, seed: number) => {
  const n = 10;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.68 + 0.55 * (hash(seed + i * 3.1) + 0.5));
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr * 0.92;
    d += `${i === 0 ? "M" : "L"}${px.toFixed(0)},${py.toFixed(0)}`;
  }
  return `${d}Z`;
};

const FLAMES = [
  {x: 1500, h: 540, w: 58, seed: 1.3, b: 1300},
  {x: 1608, h: 1010, w: 92, seed: 3.1, b: 1270},
  {x: 1735, h: 1330, w: 118, seed: 2.7, b: 1300},
  {x: 1862, h: 830, w: 74, seed: 4.7, b: 1240},
  {x: 2010, h: 660, w: 66, seed: 4.1, b: 1290},
  {x: 2160, h: 470, w: 52, seed: 5.9, b: 1260},
];

export const PNWorld: React.FC<{
  depF?: number;      // 1 = 800 宽
  carrier?: number;   // 载流子浓度/显隐
  ionize?: number;    // 耗尽区内离子显隐
  field?: number;     // 内建电场箭头
  charge?: number;    // 两侧电荷层
  f?: number;
  dim?: number;       // 晶格压暗
  shatter?: number;   // 碎裂 0–1
  burn?: number;      // 烧毁火光 0–1
  lattice?: boolean;
  showCarriers?: boolean;
}> = ({
  depF = 1, carrier = 1, ionize = 0, field = 0, charge = 0, f = 0,
  dim = 0, shatter = 0, burn = 0, lattice = true, showCarriers = true,
}) => {
  const xp = XP * depF;
  const xn = XN * depF;
  const dl = JX - xp;
  const dr = JX + xn;

  const inDep = (x: number) => x > dl && x < dr;
  /* 载流子按"整颗"判断：中心 + 光晕半径都要离开耗尽区，避免只判中心点时圆点探进耗尽区 */
  const CAR_R = 8;
  const CAR_GUARD = CAR_R * 2.6 + 6;   // 光晕 2.6r + 余量

  /* 离子列：耗尽区内、且不是结面那一列 */
  const ionP = XS.filter((x) => x > dl + 60 && x < JX - 60);
  const ionN = XS.filter((x) => x > JX + 60 && x < dr - 60);

  /* 火跟着碎裂一起点起来（避免火先于碎裂出现）*/
  const bg = burn * (0.18 + 0.82 * Math.min(1, shatter * 1.25));

  /* ---------- 烧毁：后层（火在原子背后，原子成为剪影） ---------- */
  const burnBack = bg > 0.005 && (
    <g>
      {/* 结区整体沉下去变暗 */}
      <ellipse cx={1830} cy={820} rx={520} ry={660} fill="#150406"
        opacity={0.55 * bg} filter="url(#burnBig)"/>

      {/* 橙红大范围辉光 */}
      <ellipse cx={1780} cy={880} rx={450} ry={400} fill={HOT}
        opacity={0.15 * bg} filter="url(#burnBig)"/>
      <ellipse cx={1640} cy={800} rx={230} ry={300} fill={PAL.bad}
        opacity={0.15 * bg} filter="url(#burnSoft)"/>

      {/* 不规则光斑，逐块随机闪烁 */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const cx = 1550 + i * 120 + hash(i * 2.3) * 70;
        const cy = 620 + (i % 3) * 220 + hash(i * 4.1) * 90;
        const rr = 110 + (hash(i * 5.7) + 0.5) * 130;
        const nz = Math.abs(hash(i * 9.7 + Math.floor(f / 3) * 1.31));
        return (
          <path key={`blob${i}`} d={blobD(cx, cy, rr, i * 7.7)}
            fill={i % 2 ? PAL.bad : HOT}
            opacity={Math.min(0.34, 0.21 * bg * (0.55 + 0.9 * nz))}
            filter="url(#burnSoft)"/>
        );
      })}

      {/* 向上舔的火苗：外焰 + 内焰 */}
      {FLAMES.map((fm, i) => {
        const wig = Math.sin(f * 0.22 + fm.seed * 3) * 52;
        const hh = fm.h * (1 + 0.10 * Math.sin(f * 0.31 + i * 1.9));
        const cx2 = fm.x + wig;
        const w2 = fm.w;
        const baseY = fm.b;
        const topY = baseY - hh;
        const nz = Math.abs(hash(i * 4.9 + Math.floor(f / 4) * 0.77));
        const bend = Math.sin(f * 0.17 + fm.seed * 2.1) * w2 * 1.45;
        const d = `M${cx2 - w2 / 2},${baseY}`
          + ` C ${cx2 - w2 * 1.05},${baseY - hh * 0.30} ${cx2 - w2 * 0.52 + bend},${baseY - hh * 0.58} ${cx2 - w2 * 0.16 + bend * 1.6},${topY}`
          + ` C ${cx2 + w2 * 0.26 + bend * 1.4},${baseY - hh * 0.62} ${cx2 + w2 * 0.92},${baseY - hh * 0.32} ${cx2 + w2 / 2},${baseY} Z`;
        const inner = `M${cx2 - w2 * 0.24},${baseY}`
          + ` C ${cx2 - w2 * 0.44},${baseY - hh * 0.30} ${cx2 - w2 * 0.20 + bend * 0.6},${baseY - hh * 0.58} ${cx2 - w2 * 0.02 + bend},${baseY - hh * 0.80}`
          + ` C ${cx2 + w2 * 0.16 + bend * 0.9},${baseY - hh * 0.56} ${cx2 + w2 * 0.40},${baseY - hh * 0.28} ${cx2 + w2 * 0.24},${baseY} Z`;
        return (
          <g key={`fl${i}`} opacity={Math.min(1, (0.72 + 0.28 * nz) * bg)}>
            <path d={d} fill={HOT} opacity={0.22} filter="url(#burnSoft)"/>
            <path d={d} fill="url(#flameG)" filter="url(#flameCore)"/>
            <path d={inner} fill={HOT} opacity={0.42} filter="url(#flameCrisp)"/>
          </g>
        );
      })}
    </g>
  );

  /* ---------- 烧毁：前层（裂痕 + 飞散的火星） ---------- */
  const burnFront = burn > 0.005 && (
    <g>
      {/* 结面锯齿裂痕，随碎裂逐段张开 */}
      {shatter > 0.02 && (
        <g opacity={Math.min(1, 0.4 + shatter)}>
          {[[1600, 118, 11, 1.7], [1620, 190, 9, 5.3], [2030, 95, 7, 8.1], [1385, 62, 5, 12.4]].map(
            ([cx0, amp, n, sd], k) => {
              let d = `M${cx0},${206}`;
              for (let i = 1; i <= n; i++) {
                const yy = 206 + (1190 * i) / n;
                const xx = cx0 + hash(sd + i * 2.7) * amp;
                d += ` L${xx.toFixed(0)},${yy.toFixed(0)}`;
              }
              const show = Math.min(1, shatter * (k === 0 ? 1.15 : 0.85));
              return (
                <g key={`ck${k}`}>
                  <path d={d} fill="none" stroke={PAL.bad} strokeWidth={14}
                    opacity={0.28 * burn} pathLength={100}
                    strokeDasharray={`${show * 100} 100`} strokeLinecap="round"/>
                  <path d={d} fill="none" stroke={HOT} strokeWidth={3.4}
                    opacity={0.92} pathLength={100}
                    strokeDasharray={`${show * 100} 100`} strokeLinecap="round"/>
                </g>
              );
            },
          )}
        </g>
      )}

      {/* 飞散的火星 */}
      {Array.from({length: 16}, (_, i) => {
        const nz = hash(i * 5.3 + Math.floor(f / 2) * 0.61);
        const cx3 = 1450 + (hash(i * 2.9) + 0.5) * 850 + Math.sin(f * 0.09 + i) * 26;
        const cy3 = 300 + (hash(i * 7.1) + 0.5) * 1000;
        const rr3 = 5 + (nz + 0.5) * 9;
        return (
          <circle key={`sp${i}`} cx={cx3} cy={cy3} r={rr3} fill={i % 3 ? HOT : PAL.bad}
            opacity={Math.min(0.95, (0.35 + 0.65 * Math.abs(nz)) * burn)}/>
        );
      })}
    </g>
  );

  return (
    <g>
      <defs>
        <radialGradient id="siBall" cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#33456a"/>
          <stop offset="70%" stopColor="#1a2436"/>
          <stop offset="100%" stopColor="#101827"/>
        </radialGradient>
        <linearGradient id="jxGlowG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={PAL.depl} stopOpacity="0"/>
          <stop offset="30%" stopColor={PAL.depl} stopOpacity="0.26"/>
          <stop offset="70%" stopColor={PAL.depl} stopOpacity="0.26"/>
          <stop offset="100%" stopColor={PAL.depl} stopOpacity="0"/>
        </linearGradient>
        <filter id="burnSoft" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="38"/>
        </filter>
        <filter id="burnBig" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="80"/>
        </filter>
        <filter id="flameCore" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="16"/>
        </filter>
        <filter id="flameCrisp" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7"/>
        </filter>
        <linearGradient id="flameG" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={HOT} stopOpacity="0.85"/>
          <stop offset="38%" stopColor={HOT} stopOpacity="0.52"/>
          <stop offset="100%" stopColor={PAL.bad} stopOpacity="0"/>
        </linearGradient>
      </defs>

      {/* 区域底色 */}
      <rect x={0} y={0} width={W} height={H} fill="rgba(6,9,16,0)"/>
      <rect x={0} y={0} width={dl} height={H} fill="rgba(255,95,109,0.050)"/>
      <rect x={dr} y={0} width={W - dr} height={H} fill="rgba(92,200,232,0.050)"/>

      {/* 耗尽区 */}
      <rect x={dl} y={0} width={JX - dl} height={H} fill="rgba(255,95,109,0.07)"/>
      <rect x={JX} y={0} width={dr - JX} height={H} fill="rgba(92,200,232,0.07)"/>
      <rect x={dl} y={0} width={dr - dl} height={H} fill="rgba(255,209,102,0.045)"/>
      <line x1={dl} y1={0} x2={dl} y2={H} stroke={PAL.depl} strokeWidth={2} opacity={0.42} strokeDasharray="14 12"/>
      <line x1={dr} y1={0} x2={dr} y2={H} stroke={PAL.depl} strokeWidth={2} opacity={0.42} strokeDasharray="14 12"/>

      {/* 电荷层 */}
      {charge > 0 && (
        <>
          <rect x={dl} y={0} width={JX - dl} height={H} fill="rgba(255,95,109,0.16)" opacity={charge}/>
          <rect x={JX} y={0} width={dr - JX} height={H} fill="rgba(92,200,232,0.16)" opacity={charge}/>
        </>
      )}

      {/* 结面光柱（画在原子之下）*/}
      <rect x={JX - 40} y={0} width={80} height={H} fill="url(#jxGlowG)"/>

      {/* 火光在后：原子以剪影浮在火里 */}
      {burnBack}

      {/* 晶格：碎裂只发生在结区，每颗原子独立位移 / 旋转 / 变暗 */}
      {lattice && YS.map((y, ry) =>
        XS.map((x, rx) => {
          const isB = DOP_B.some(([a, b]) => a === x && b === y);
          const isP = DOP_P.some(([a, b]) => a === x && b === y);
          const isIonB = ionize > 0.02 && ionP.includes(x);
          const isIonP = ionize > 0.02 && ionN.includes(x);
          const dop = isIonB ? ("B" as const) : isIonP ? ("P" as const)
            : isB ? ("B" as const) : isP ? ("P" as const) : undefined;
          const chargeOn = (isIonB || isIonP) ? ionize : 0;

          const id = rx * 10 + ry;
          const sp = Math.min(1, shatter * shatW(x));   // 本颗的碎裂量

          /* 松动：先高频抖动，落定后停下 */
          const trem = Math.sin(f * 0.62 + id * 1.7) * 10 * sp * (1 - sp) * 4;
          /* 独立飞散：方向、距离、旋转都由 id 决定 */
          const dir = x >= JX ? 1 : -1;
          const ang = hash(id * 3.1) * 1.5;
          const mag = (80 + 200 * (hash(id * 3.7) + 0.5)) * sp;
          const jx = x + dir * Math.cos(ang) * mag * 0.9 + hash(id + 11) * 70 * sp + trem;
          const jy = y + Math.sin(ang) * mag * 0.75 + hash(id + 23) * 110 * sp
            + Math.sin(f * 0.03 + id) * 10 * sp - 26 * sp + trem * 0.6;
          const rot = hash(id * 7.3) * 220 * sp;

          const flick = 0.88 + 0.12 * Math.sin(f * 0.45 + id * 2.3);
          const op = (1 - dim * 0.72) * (1 - 0.28 * sp) * (sp > 0 ? flick : 1);
          const rr = RA * (1 - 0.22 * sp);

          /* 断键：松动到一定程度，键先断 */
          const bonds: [number, number][] = [];
          if (sp < 0.1) {
            if (rx < XS.length - 1) bonds.push([x + GAP, y]);
            if (rx > 0) bonds.push([x - GAP, y]);
            if (ry < YS.length - 1) bonds.push([x, y + GAP]);
            if (ry > 0) bonds.push([x, y - GAP]);
          }

          return (
            <g key={id}>
              {/* 烧红的原子核辉光 */}
              {sp > 0.02 && burn > 0.01 && (
                <circle cx={jx} cy={jy} r={rr * 2.2} fill={HOT} opacity={0.12 * burn * sp * flick}/>
              )}
              <g transform={`rotate(${rot} ${jx} ${jy})`}>
                <SiAtom x={jx} y={jy} r={rr} dop={dop} charge={chargeOn} op={op}
                  dim={inDep(x) ? 0.25 : 0} bonds={bonds}/>
              </g>
              {/* 被烧红的边 */}
              {sp > 0.05 && burn > 0.01 && (
                <circle cx={jx} cy={jy} r={rr * 1.06} fill="none" stroke={HOT}
                  strokeWidth={2.2} opacity={0.45 * burn * sp * flick}/>
              )}
            </g>
          );
        }),
      )}

      {/* 自由载流子：各走各的，独立相位；整颗（含光晕）都必须落在耗尽区之外 */}
      {showCarriers && carrier > 0.02 && YS.slice(0, -1).map((y, j) =>
        XS.slice(0, -1).map((x, i) => {
          const cx = x + GAP / 2;
          const cy = y + GAP / 2;
          const sel = (i * 5 + j * 3) % 7;
          if (sel > 3) return null;
          const d = drift(f, i * 1.7 + j * 3.1 + (cx > JX ? 11 : 0), 15);
          const px = cx + d.dx;
          const py = cy + d.dy;
          if (px - CAR_GUARD < dl || px + CAR_GUARD > dr) return null;
          if (inDep(px)) return null;
          return (
            <Carrier key={`c${i}-${j}`} x={px} y={py}
              kind={px < JX ? "h" : "e"} r={CAR_R} op={carrier * 0.78}/>
          );
        }),
      )}

      {/* 内建电场：N → P（右 → 左），严格限制在耗尽区 1300–2100 内 */}
      {field > 0.02 && (
        <g opacity={field}>
          {[380, 660, 940, 1220].map((y) => (
            <g key={y}>
              <line x1={dr - 80} y1={y} x2={dl + 80} y2={y}
                stroke={PAL.depl} strokeWidth={5} opacity={0.75}/>
              <path d={`M${dl + 80},${y} l30,-15 l0,30 z`} fill={PAL.depl} opacity={0.95}/>
              <line x1={dr - 80} y1={y - 12} x2={dr - 80} y2={y + 12}
                stroke={PAL.depl} strokeWidth={3} opacity={0.55}/>
            </g>
          ))}
        </g>
      )}

      {/* 裂痕 + 火星压在原子之上 */}
      {burnFront}

      {/* 结面线（虚线，压在原子上方一点点）*/}
      <line x1={JX} y1={0} x2={JX} y2={H} stroke={PAL.faint} strokeWidth={2}
        strokeDasharray="12 14" opacity={0.55 * (1 - burn * 0.85)}/>
      <text x={JX} y={196} fill={PAL.faint} fontSize={30} textAnchor="middle"
        fontFamily={MONO} letterSpacing="6" opacity={0.9 * (1 - burn * 0.85)}>JUNCTION</text>
    </g>
  );
};

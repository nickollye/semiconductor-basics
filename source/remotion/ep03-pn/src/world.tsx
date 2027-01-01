import React from "react";

/* ============================================================
   世界坐标（硬约束，全片唯一）
   W=3200 H=1600  结面 JX=1600  耗尽区 1300–2100（宽800）
   x_p=300（P侧） x_n=500（N侧）
   晶格 16 列 × 6 行，间距 200：x=200..3200，y=300..1300
   → 结面 1600 落在第 8 列原子上
   → 耗尽区正好覆盖 1400 / 1600 / 1800 / 2000 四列
   ============================================================ */
export const W = 3200;
export const H = 1600;
export const JX = 1600;
export const DEP = 800;
export const XP = 300;
export const XN = 500;
export const DL = JX - XP; // 1300
export const DR = JX + XN; // 2100
export const GAP = 200;
export const RA = 26;

export const XS = Array.from({length: 16}, (_, i) => 200 + i * GAP); // 200..3200
export const YS = [300, 500, 700, 900, 1100, 1300];

export const PAL = {
  bg: "#060910",
  ink: "#eaf1fa",
  dim: "#7b8aa0",
  faint: "#2c3548",
  p: "#ff5f6d",
  n: "#5cc8e8",
  depl: "#ffd166",
  ok: "#5ee6a8",
  bad: "#ff3b30",
  si: "#8ba3c7",
};

export const F = '"Source Han Sans SC","Microsoft YaHei",sans-serif';
export const MONO = '"JetBrains Mono",Consolas,monospace';

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const p = (f: number, at: number, dur = 14) => clamp01((f - at) / dur);
export const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* 平滑游走：每颗独立相位，x/y 双频叠加，合成幅度 ≤ 22 */
export const drift = (f: number, seed: number, amp = 14) => {
  const ph = seed * 2.399;
  return {
    dx: Math.sin(f * 0.030 + ph) * amp + Math.sin(f * 0.012 + ph * 1.7) * amp * 0.45,
    dy: Math.cos(f * 0.040 + ph * 1.3) * amp * 0.85 + Math.sin(f * 0.018 + ph * 2.1) * amp * 0.40,
  };
};

/* 世界坐标 → 屏幕坐标（屏幕层里画"贴着世界"的标尺用） */
export const sx = (cam: any, x: number) => cam.tx + cam.s * x;
export const sy = (cam: any, y: number) => cam.ty + cam.s * y;

/* ===== 硅原子 =====
   价电子 4 个；掺硼 B 只有 3 个（第四个位置是空位 = 空穴）
   掺磷 P 有 5 个（第五个单独画在右侧，宽松）
*/
export const SiAtom: React.FC<{
  x: number; y: number; r?: number;
  dop?: "B" | "P";
  charge?: number;
  op?: number;
  dim?: number;
  bonds?: [number, number][];
  showLabel?: boolean;
}> = ({x, y, r = RA, dop, charge = 0, op = 1, dim = 0, bonds = [], showLabel = true}) => {
  const c = dop === "B" ? PAL.p : dop === "P" ? PAL.n : PAL.si;
  const angs = [45, 135, 225, 315].map((a) => (a * Math.PI) / 180);
  const fade = 1 - dim * 0.5;

  return (
    <g opacity={op}>
      {bonds.map(([bx, by], i) => (
        <line key={i} x1={x} y1={y} x2={bx} y2={by}
          stroke={dop ? c : "#37425a"} strokeWidth={dop ? 1.8 : 1.4}
          opacity={(dop ? 0.42 : 0.30) * fade}/>
      ))}

      {/* 价电子 */}
      {angs.map((a, i) => {
        const ex = x + r * 1.55 * Math.cos(a);
        const ey = y + r * 1.55 * Math.sin(a);
        if (dop === "B" && i === 3) {
          return (
            <circle key={i} cx={ex} cy={ey} r={r * 0.19} fill="none"
              stroke={PAL.p} strokeWidth={2} strokeDasharray="3 3" opacity={0.85 * fade}/>
          );
        }
        return (
          <circle key={i} cx={ex} cy={ey} r={r * 0.17}
            fill={c} opacity={(dop ? 0.95 : 0.55) * fade}/>
        );
      })}

      {/* 磷的第五个价电子：松，画在外面 */}
      {dop === "P" && (
        <>
          <line x1={x + r * 1.15} y1={y} x2={x + r * 2.05} y2={y}
            stroke={PAL.n} strokeWidth={1.6} opacity={0.5 * fade}/>
          <circle cx={x + r * 2.15} cy={y} r={r * 0.72} fill={PAL.n} opacity={0.10 * fade}/>
          <circle cx={x + r * 2.15} cy={y} r={r * 0.20} fill="#dff7ff" opacity={0.95 * fade}/>
        </>
      )}

      {/* 原子核 */}
      {dop && <circle cx={x} cy={y} r={r * 1.8} fill={c} opacity={0.10 * fade}/>}
      <circle cx={x} cy={y} r={r}
        fill={dop ? "#0b1220" : "url(#siBall)"}
        stroke={dop ? c : "#46587a"} strokeWidth={dop ? 3 : 1.6} opacity={0.97 * fade}/>
      {!dop && <circle cx={x - r * 0.24} cy={y - r * 0.24} r={r * 0.32} fill="#5f7ba6" opacity={0.45}/>}

      {dop && showLabel && (
        <text x={x} y={y + r * 0.36} fill={c} fontSize={r * 1.02} fontWeight={800}
          textAnchor="middle" fontFamily={MONO}>{dop}</text>
      )}

      {/* 离子化光环 */}
      {charge > 0 && (
        <>
          <circle cx={x} cy={y} r={r * 1.95} fill="none" stroke={dop === "B" ? PAL.p : PAL.n}
            strokeWidth={3} opacity={0.62 * charge} strokeDasharray={dop === "B" ? "8 6" : "none"}/>
          <circle cx={x} cy={y} r={r * 2.5} fill="none" stroke={dop === "B" ? PAL.p : PAL.n}
            strokeWidth={7} opacity={0.10 * charge}/>
          <text x={x + r * 1.9} y={y - r * 1.5} fill={dop === "B" ? PAL.p : PAL.n}
            fontSize={r * 0.85} fontFamily={MONO} fontWeight={800} textAnchor="middle"
            opacity={charge}>{dop === "B" ? "−" : "+"}</text>
        </>
      )}
    </g>
  );
};

/* ===== 载流子 ===== */
export const Carrier: React.FC<{
  x: number; y: number; kind: "e" | "h"; r?: number; op?: number;
}> = ({x, y, kind, r = 8, op = 1}) => {
  const c = kind === "e" ? PAL.n : PAL.p;
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r * 2.6} fill={c} opacity={0.10}/>
      <circle cx={x} cy={y} r={r * 1.6} fill={c} opacity={0.18}/>
      {kind === "e"
        ? <circle cx={x} cy={y} r={r} fill={c}/>
        : <circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={2.6}/>}
    </g>
  );
};

/* ===== 相机 ===== */
export const Camera: React.FC<{
  tx: number; ty: number; s: number; children: React.ReactNode;
}> = ({tx, ty, s, children}) => (
  <g transform={`translate(${tx},${ty}) scale(${s})`}>{children}</g>
);

/* ===== 屏幕层：暗底卡片 ===== */
export const Panel: React.FC<{
  x: number; y: number; w: number; h: number; op?: number; r?: number;
  fill?: string; stroke?: string;
}> = ({x, y, w, h, op = 1, r = 12, fill = "rgba(6,9,16,0.86)", stroke = "rgba(120,170,230,0.14)"}) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill}
    stroke={stroke} strokeWidth={1.2} opacity={op}/>
);

/* ===== 屏幕层：标题（自带暗底卡片）===== */
export const Head: React.FC<{op: number; title: string; sub?: string; w?: number}> = ({op, title, sub, w = 1120}) => {
  const h = sub ? 152 : 104;
  return (
    <g opacity={op}>
      <defs>
        <linearGradient id="headFade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#04070c" stopOpacity="0.90"/>
          <stop offset="100%" stopColor="#04070c" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <rect x={62} y={92} width={w - 170} height={h} rx={12}
        fill="rgba(4,7,12,0.90)" stroke="rgba(120,170,230,0.12)" strokeWidth={1.2}/>
      <rect x={62 + w - 170} y={92} width={170} height={h} fill="url(#headFade)"/>
      <line x1={98} y1={126} x2={156} y2={126} stroke={PAL.depl} strokeWidth={4}/>
      <text x={98} y={176} fill={PAL.ink} fontSize={46} fontWeight={800} fontFamily={F}>{title}</text>
      {sub && <text x={98} y={222} fill={PAL.dim} fontSize={24} fontFamily={F}>{sub}</text>}
    </g>
  );
};

/* 一条一条出现的字幕式提示：第 i 句显示、下一句开始时淡出 */
export const seq = (f: number, beats: number[], i: number, dur = 12) => {
  const s = p(f, beats[i] + 2, dur);
  const e = beats[i + 1] !== undefined ? p(f, beats[i + 1] + 2, 10) : 0;
  return s * (1 - e);
};

/* ===== 屏幕层：正文 ===== */
export const Txt: React.FC<{
  x: number; y: number; s?: number; c?: string; op?: number;
  a?: "start" | "middle" | "end"; mono?: boolean; bold?: boolean; ls?: number;
  children: React.ReactNode;
}> = ({x, y, s = 26, c = PAL.dim, op = 1, a = "start", mono = false, bold = false, ls = 0, children}) => (
  <text x={x} y={y} fill={c} fontSize={s} opacity={op} textAnchor={a}
    fontFamily={mono ? MONO : F} fontWeight={bold ? 800 : 400} letterSpacing={ls}>{children}</text>
);

/* ===== 屏幕层：压在图上的说明条（自带暗底）===== */
export const Note: React.FC<{
  x?: number; y?: number; w?: number; op: number; c?: string; s?: number;
  children: React.ReactNode;
}> = ({x = 62, y = 258, w = 940, op, c = PAL.ink, s = 25, children}) => (
  <g opacity={op}>
    <Panel x={x} y={y} w={w} h={62} fill="rgba(4,7,12,0.88)" stroke="rgba(120,170,230,0.12)"/>
    <Txt x={x + 24} y={y + 40} s={s} c={c}>{children}</Txt>
  </g>
);

import React from "react";
import {C, FONT, Tag, p, pulse} from "./lib";

type P = {f: number; beats: number[]};

/* ============ 10 晶格决定工艺 ============ */
export const Process: React.FC<P> = ({f, beats}) => {
  const spec = p(f, beats[0], 14);
  const mob = p(f, beats[1] + 2, 14);
  const hole = p(f, beats[2] + 2, 14);
  const notch = p(f, beats[3] + 2, 12);
  const cleave = p(f, beats[4] + 2, 14);
  const vgroove = p(f, beats[5] + 2, 18);
  const angle = p(f, beats[6] + 2, 14);
  const misfit = p(f, beats[7] + 2, 16);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      {/* 晶圆 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <g opacity={spec}>
          <circle cx={520} cy={540} r={338} fill="rgba(78,168,255,0.05)" stroke={C.blue + "66"} strokeWidth="2.5" />
          <circle cx={520} cy={540} r={296} fill="none" stroke={C.dim} strokeWidth="1.2" />
        </g>

        {/* 解理网格 */}
        <g opacity={cleave} clipPath="url(#wclip)">
          {Array.from({length: 9}).map((_, i) => (
            <g key={i}>
              <line x1={180 + i * 70} y1={220} x2={180 + i * 70 + 640} y2={860} stroke="#3f6484" strokeWidth="1.4" strokeDasharray="7 6" opacity="0.7" />
              <line x1={860 - i * 70} y1={220} x2={860 - i * 70 - 640} y2={860} stroke="#3f6484" strokeWidth="1.4" strokeDasharray="7 6" opacity="0.7" />
            </g>
          ))}
        </g>
        <defs>
          <clipPath id="wclip">
            <circle cx={520} cy={540} r={294} />
          </clipPath>
        </defs>

        {/* notch */}
        <g opacity={notch}>
          <path d={`M490,203 L520,246 L550,203 Z`} fill={C.bg} stroke={C.red} strokeWidth="2.5" />
          <line x1={520} y1={246} x2={520} y2={540} stroke={C.red} strokeWidth="2" strokeDasharray="6 5" />
          <Tag x={566} y={300} text="notch → <110>" color={C.red} size={26} />
        </g>

        <g opacity={spec}>
          <text x={520} y={836} fill={C.muted} fontSize="26" textAnchor="middle" fontFamily={FONT}>
            N 型　&lt;100&gt;　8 Ω·cm
          </text>
        </g>

        {/* V 槽 */}
        <g opacity={vgroove}>
          <rect x={1060} y={400} width={620} height={30} fill="#dfe4ea" opacity="0.85" />
          <rect x={1240} y={400} width={110} height={30} fill={C.bg} />
          <path d="M1240,430 L1295,560 L1350,430 Z" fill={C.bg} />
          <path d="M1240,430 L1295,560 L1350,430" fill="none" stroke={C.red} strokeWidth="3.5" />
          <rect x={1060} y={430} width={620} height={200} fill="rgba(78,168,255,0.05)" />
          <line x1={1060} y1={630} x2={1680} y2={630} stroke={C.blueDim} strokeWidth="2" />
          <text x={1120} y={392} fill={C.muted} fontSize="22" fontFamily={FONT}>掩膜</text>
          <text x={1295} y={672} fill={C.muted} fontSize="22" textAnchor="middle" fontFamily={FONT}>(100) 硅</text>
          <text x={1204} y={506} fill={C.red} fontSize="22" fontFamily={FONT} textAnchor="end">{"{111}"}</text>
          <g opacity={angle}>
            <path d="M1290,430 A60,60 0 0 1 1315,479" fill="none" stroke={C.amber} strokeWidth="2.5" />
            <text x={1358} y={472} fill={C.amber} fontSize="26" fontFamily={FONT}>54.74°</text>
            <text x={1295} y={606} fill={C.amber} fontSize="22" textAnchor="middle" fontFamily={FONT}>d = 0.707 w</text>
          </g>
        </g>

        {/* 失配 */}
        <g opacity={misfit}>
          <rect x={1060} y={720} width={620} height={40} fill="rgba(255,184,77,0.16)" stroke={C.amber} strokeWidth="2" />
          <rect x={1060} y={760} width={620} height={60} fill="rgba(78,168,255,0.10)" stroke={C.blueDim} strokeWidth="2" />
          {Array.from({length: 10}).map((_, i) => (
            <g key={i}>
              <line x1={1080 + i * 62} y1={720} x2={1080 + i * 62} y2={760} stroke={C.amber} strokeWidth="2" />
              <line x1={1080 + i * 58} y1={760} x2={1080 + i * 58} y2={820} stroke={C.blue} strokeWidth="2" />
            </g>
          ))}
          <path d="M1180,760 l12,-18 l12,18" fill="none" stroke={C.red} strokeWidth="2.5" />
          <path d="M1420,760 l12,-18 l12,18" fill="none" stroke={C.red} strokeWidth="2.5" />
          <text x={1060} y={700} fill={C.muted} fontSize="22" fontFamily={FONT}>外延层 / 衬底　失配 → 位错</text>
        </g>
      </svg>

      {/* 迁移率 */}
      <div style={{position: "absolute", left: 1060, top: 190, width: 700, opacity: mob * (1 - vgroove)}}>
        <div style={{fontSize: 26, color: C.green, letterSpacing: 2}}>迁移率（相对值）</div>
        {[
          ["电子", 1.0, C.blue, "(100) 最佳"],
          ["空穴", 1.0, C.amber, "(100)"],
        ].map(([k, v, c, note]) => (
          <div key={k as string} style={{display: "flex", alignItems: "center", gap: 14, marginTop: 22}}>
            <div style={{width: 70, fontSize: 24, color: C.muted}}>{k}</div>
            <div style={{width: (v as number) * 300, height: 22, borderRadius: 11, background: c as string, opacity: 0.85}} />
            <div style={{fontSize: 22, color: C.muted}}>{note}</div>
          </div>
        ))}
        <div style={{opacity: hole, marginTop: 26}}>
          <div style={{fontSize: 26, color: C.red}}>换成 (110)：空穴约 ×2</div>
          <div style={{display: "flex", alignItems: "center", gap: 14, marginTop: 12}}>
            <div style={{width: 70, fontSize: 24, color: C.muted}}>空穴</div>
            <div style={{width: 300, height: 22, borderRadius: 11, background: C.blueDim, opacity: 0.6}} />
            <div style={{width: 600, height: 22, borderRadius: 11, background: C.red, opacity: 0.9}} />
          </div>
          <div style={{fontSize: 22, color: C.muted, marginTop: 10}}>功率器件偏爱 (110)</div>
        </div>
      </div>
    </div>
  );
};

/* ============ 11 收尾 ============ */
export const Outro: React.FC<P> = ({f, beats}) => {
  const q = p(f, beats[0], 16);
  const tools = [p(f, beats[1] + 2, 14), p(f, beats[1] + 12, 14), p(f, beats[1] + 22, 14)];
  const line = p(f, Math.max(beats[2] - 26, beats[1] + 20), 20);

  return (
    <div style={{position: "absolute", inset: 0, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 120, top: 180, opacity: q, fontSize: 52, fontWeight: 700, color: C.text}}>
        怎么证明它好？
      </div>

      {/* 第 1 句：三个空框先摆出来 */}
      {[0, 1, 2].map((i) => (
        <div
          key={`ph${i}`}
          style={{
            position: "absolute",
            left: 120 + i * 360,
            top: 300,
            width: 330,
            height: 200,
            borderRadius: 16,
            border: `2px dashed ${C.dim}`,
            opacity: q * (1 - tools[0]),
          }}
        />
      ))}

      <div style={{position: "absolute", left: 120, top: 300, display: "flex", gap: 30}}>
        {[
          ["XRD", "取向 · 应变 · 厚度", C.blue],
          ["TEM", "原子排列 · 界面", C.green],
          ["Raman", "应力 · 组分", C.amber],
        ].map(([a, b, c], i) => (
          <div
            key={a as string}
            style={{
              width: 330,
              height: 200,
              borderRadius: 16,
              background: C.panel,
              border: `2px solid ${c}55`,
              opacity: tools[i],
              transform: `translateY(${(1 - tools[i]) * 24}px)`,
              padding: "24px 26px",
            }}
          >
            <div style={{fontSize: 44, fontWeight: 800, color: c as string}}>{a}</div>
            <div style={{fontSize: 23, color: C.muted, marginTop: 14}}>{b}</div>
            <div style={{marginTop: 20, height: 4, width: `${(tools[i] as number) * 100}%`, background: c as string, opacity: 0.7}} />
          </div>
        ))}
      </div>

      <div style={{position: "absolute", left: 120, top: 600, opacity: line}}>
        <div style={{fontSize: 78, fontWeight: 800, color: C.text, lineHeight: 1.45}}>
          晶格，是半导体<br />
          <span style={{color: C.blue}}>所有问题的地基</span>
        </div>
      </div>

      {/* 右下角收束图形：晶格延伸到远方 */}
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0, opacity: line * 0.8}}>
        {Array.from({length: 6}).map((_, i) =>
          Array.from({length: 6}).map((_, j) => {
            const x = 1180 + i * 96 + j * 26;
            const y = 560 + j * 54 - i * 8;
            const k = p(f, beats[2] + 10 + (i + j) * 3, 16);
            return <circle key={`${i}-${j}`} cx={x} cy={y} r={5} fill={C.blue} opacity={k * 0.55} />;
          }),
        )}
      </svg>
    </div>
  );
};

import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {CUES} from "./cues";

const C = {
  bg: "#05090f",
  bg2: "#0b1626",
  blue: "#4ea8ff",
  blueDim: "#1d4b7a",
  red: "#ff5f6d",
  green: "#2ee6a8",
  amber: "#ffb84d",
  text: "#eaf2ff",
  muted: "#8fa3bd",
  dim: "#2a3a52",
};

const FONT = '"Microsoft YaHei", "PingFang SC", "Source Han Sans SC", sans-serif';

const sec = (s: number) => Math.round(s * 30);

const fade = (f: number, a: number, b: number, pad = 12) =>
  interpolate(f, [a, a + pad, b - pad, b], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });

const rise = (f: number, start: number, dur = 14) => {
  const p = interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return {opacity: p, transform: `translateY(${(1 - p) * 40}px)`};
};

/* ---------- 背景 ---------- */
const Backdrop: React.FC<{frame: number}> = ({frame}) => {
  const drift = (frame * 0.25) % 80;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg, overflow: "hidden"}}>
      {/* 径向光晕 */}
      <div
        style={{
          position: "absolute",
          width: 1400,
          height: 1400,
          left: -160,
          top: -420,
          background:
            "radial-gradient(circle, rgba(78,168,255,0.20) 0%, rgba(78,168,255,0.06) 40%, transparent 68%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          right: -320,
          bottom: -380,
          background:
            "radial-gradient(circle, rgba(46,230,168,0.13) 0%, rgba(46,230,168,0.03) 45%, transparent 70%)",
        }}
      />
      {/* 网格 */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          backgroundImage:
            "linear-gradient(rgba(120,170,230,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(120,170,230,0.07) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
          transform: `translate(${drift * 0.3}px, ${drift * 0.5}px)`,
          maskImage:
            "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.9), transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0.9), transparent 78%)",
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- 顶部条 + 进度 ---------- */
const Header: React.FC<{frame: number; total: number}> = ({frame, total}) => {
  const p = Math.min(frame / total, 1);
  return (
    <>
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 80,
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontFamily: FONT,
        }}
      >
        <div style={{width: 6, height: 34, background: C.blue, borderRadius: 3}} />
        <div style={{color: C.text, fontSize: 30, letterSpacing: 2, opacity: 0.9}}>
          半导体基础
        </div>
        <div style={{color: C.muted, fontSize: 26, letterSpacing: 3}}>
          01 · 晶体与晶格
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1080 * p,
          height: 5,
          background: `linear-gradient(90deg, ${C.blue}, ${C.green})`,
          opacity: 0.85,
        }}
      />
    </>
  );
};

/* ---------- 点阵 ---------- */
const Grid: React.FC<{
  frame: number;
  start: number;
  cols: number;
  rows: number;
  gap: number;
  r: number;
  color: string;
  x: number;
  y: number;
  stagger?: number;
  alpha?: number;
  skip?: [number, number];
  highlight?: [number, number];
}> = ({frame, start, cols, rows, gap, r, color, x, y, stagger = 2.5, alpha = 1, skip, highlight}) => {
  const dots: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if (skip && skip[0] === i && skip[1] === j) continue;
      const idx = j * cols + i;
      const o = interpolate(frame - start - idx * stagger, [0, 10], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const isHi = highlight && highlight[0] === i && highlight[1] === j;
      const glow = isHi
        ? interpolate((frame - start) % 40, [0, 20, 40], [0.4, 1, 0.4])
        : 0;
      dots.push(
        <div
          key={`${i}-${j}`}
          style={{
            position: "absolute",
            left: x + i * gap,
            top: y + j * gap,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            background: isHi ? C.red : color,
            opacity: o * alpha,
            boxShadow: isHi
              ? `0 0 ${18 + glow * 20}px rgba(255,95,109,${0.5 + glow * 0.4})`
              : "none",
          }}
        />,
      );
    }
  }
  return <>{dots}</>;
};

/* ---------- 场景 1：标题 ---------- */
const Scene1: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{fontFamily: FONT, justifyContent: "center", alignItems: "center"}}>
    <div style={{marginTop: -120, textAlign: "center"}}>
      <div style={{...rise(f, 6, 16), fontSize: 46, color: C.muted, letterSpacing: 6, marginBottom: 30}}>
        PART 1 · 三种固体
      </div>
      <div style={{...rise(f, 14, 18), fontSize: 92, color: C.text, fontWeight: 700, lineHeight: 1.35}}>
        为什么芯片
      </div>
      <div
        style={{
          ...rise(f, 24, 18),
          fontSize: 108,
          fontWeight: 800,
          lineHeight: 1.3,
          background: `linear-gradient(100deg, ${C.blue}, ${C.green})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        非得是单晶？
      </div>
      <div style={{...rise(f, 40, 18), fontSize: 34, color: C.muted, marginTop: 46, letterSpacing: 2}}>
        从原子的排队方式说起
      </div>
    </div>
  </AbsoluteFill>
);

/* ---------- 场景 2：数字 ---------- */
const Scene2: React.FC<{f: number; a: number}> = ({f, a}) => {
  const n = Math.floor(
    interpolate(f, [a + 20, a + 80], [0, 5], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
  );
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: "absolute", top: 330, width: "100%", textAlign: "center"}}>
        <div style={{...rise(f, a, 14), fontSize: 40, color: C.muted, letterSpacing: 3}}>
          每一立方厘米的硅
        </div>
        <div
          style={{
            ...rise(f, a + 12, 18),
            marginTop: 30,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: 12,
          }}
        >
          <span style={{fontSize: 150, lineHeight: 1, fontWeight: 800, color: C.blue}}>{n}</span>
          <span style={{fontSize: 76, lineHeight: 1, marginTop: 40, color: C.muted}}>×</span>
          <span style={{fontSize: 150, lineHeight: 1, fontWeight: 800, color: C.text}}>10</span>
          <span style={{fontSize: 78, lineHeight: 1, marginTop: 16, fontWeight: 700, color: C.text}}>22</span>
        </div>
        <div style={{...rise(f, a + 26, 14), fontSize: 44, color: C.muted, marginTop: 4}}>
          个原子
        </div>
      </div>

      {/* 原子墙 */}
      <div style={{position: "absolute", top: 900, left: 90, width: 900}}>
        {Array.from({length: 8}).map((_, row) => (
          <div key={row} style={{display: "flex", gap: 22, marginBottom: 22, justifyContent: "center"}}>
            {Array.from({length: 17}).map((_, col) => {
              const idx = row * 17 + col;
              const o = interpolate(f - (a + 70 + idx * 1.6), [0, 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={col}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: "50%",
                    background: idx % 7 === 3 ? C.blue : "#25405e",
                    opacity: o,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div
        style={{
          ...rise(f, a + 150, 16),
          position: "absolute",
          top: 1300,
          width: "100%",
          textAlign: "center",
          fontSize: 38,
          color: C.muted,
        }}
      >
        它们不是随便堆的
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 场景 3：单晶 ---------- */
const Scene3: React.FC<{f: number; a: number}> = ({f, a}) => (
  <AbsoluteFill style={{fontFamily: FONT}}>
    <div style={{position: "absolute", top: 250, width: "100%", textAlign: "center"}}>
      <div style={{...rise(f, a, 12), fontSize: 40, color: C.muted, letterSpacing: 4}}>
        这样排出来的固体
      </div>
      <div style={{...rise(f, a + 10, 16), fontSize: 96, fontWeight: 800, color: C.blue, marginTop: 18}}>
        单晶
      </div>
    </div>
    <Grid frame={f} start={a + 16} cols={11} rows={7} gap={60} r={10} color={C.blue} x={200} y={700} stagger={1.1} />
    <div style={{...rise(f, a + 60, 16), position: "absolute", top: 1210, width: "100%", textAlign: "center", fontSize: 46, color: C.text}}>
      整块只有一个取向
    </div>
    <div style={{...rise(f, a + 78, 16), position: "absolute", top: 1300, width: "100%", textAlign: "center", fontSize: 46, color: C.green}}>
      长程有序
    </div>
  </AbsoluteFill>
);

/* ---------- 场景 4：三兄弟 ---------- */
const Scene4: React.FC<{f: number; a: number}> = ({f, a}) => {
  const cards = [
    {t: "单晶", d: "整块一个取向 · 长程有序", c: C.blue, k: 0},
    {t: "多晶", d: "许多小晶粒拼接 · 有晶界", c: C.amber, k: 1},
    {t: "非晶", d: "完全无序 · 只有短程配位", c: C.muted, k: 2},
  ];
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: "absolute", top: 230, width: "100%", textAlign: "center"}}>
        <div style={{...rise(f, a, 12), fontSize: 40, color: C.muted, letterSpacing: 4}}>
          按"有没有长程序"分三类
        </div>
      </div>
      {cards.map((c, i) => {
        const st = a + 20 + i * 26;
        const o = interpolate(f, [st, st + 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y = 360 + i * 340;
        return (
          <div
            key={c.t}
            style={{
              position: "absolute",
              top: y,
              left: 90,
              width: 900,
              height: 300,
              borderRadius: 24,
              background: "rgba(12,24,40,0.75)",
              border: `2px solid ${c.c}44`,
              opacity: o,
              transform: `translateX(${(1 - o) * 60}px)`,
              display: "flex",
              alignItems: "center",
              padding: "0 34px",
              gap: 34,
            }}
          >
            <MiniGraph kind={c.k} frame={f} start={st} />
            <div>
              <div style={{fontSize: 54, fontWeight: 800, color: c.c}}>{c.t}</div>
              <div style={{fontSize: 30, color: C.muted, marginTop: 12}}>{c.d}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const MiniGraph: React.FC<{kind: number; frame: number; start: number}> = ({kind, frame, start}) => {
  const o = interpolate(frame, [start + 8, start + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (kind === 0) {
    return (
      <div style={{width: 210, height: 210, position: "relative", opacity: o}}>
        {Array.from({length: 36}).map((_, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: (k % 6) * 34,
              top: Math.floor(k / 6) * 34,
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: C.blue,
            }}
          />
        ))}
      </div>
    );
  }
  if (kind === 1) {
    return (
      <div style={{width: 210, height: 210, position: "relative", opacity: o}}>
        {[0, 1, 2, 3].map((q) => {
          const dx = q % 2 === 0 ? 0 : 105;
          const dy = q < 2 ? 0 : 105;
          return (
            <div
              key={q}
              style={{
                position: "absolute",
                left: dx,
                top: dy,
                width: 105,
                height: 105,
                overflow: "hidden",
                border: "1px solid rgba(255,184,77,0.35)",
                background: "rgba(255,184,77,0.05)",
              }}
            >
              <svg
                width="150"
                height="150"
                style={{position: "absolute", left: -22, top: -22, transform: `rotate(${q * 21 - 26}deg)`}}
              >
                {Array.from({length: 8}).map((_, i) => (
                  <line key={`h${i}`} x1="0" y1={i * 21} x2="150" y2={i * 21} stroke={C.amber} strokeWidth="2.2" opacity="0.7" />
                ))}
                {Array.from({length: 8}).map((_, i) => (
                  <line key={`v${i}`} x1={i * 21} y1="0" x2={i * 21} y2="150" stroke={C.amber} strokeWidth="2.2" opacity="0.7" />
                ))}
              </svg>
            </div>
          );
        })}
      </div>
    );
  }
  const pts = [
    [18, 26], [62, 14], [104, 38], [150, 18], [186, 44], [34, 72], [86, 62],
    [128, 88], [172, 74], [12, 118], [56, 104], [98, 132], [144, 112], [184, 136],
    [40, 158], [82, 176], [122, 160], [166, 184], [24, 196], [70, 190], [110, 200],
    [156, 202], [6, 60], [196, 100], [48, 40], [136, 34], [100, 62], [20, 152],
    [176, 156], [58, 132], [148, 198], [94, 94], [30, 96], [190, 176], [120, 10],
  ];
  return (
    <div style={{width: 210, height: 210, position: "relative", opacity: o}}>
      {pts.map(([x, y], k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: C.muted,
          }}
        />
      ))}
    </div>
  );
};

/* ---------- 场景 5：平移不变 ---------- */
const Scene5: React.FC<{f: number; a: number}> = ({f, a}) => {
  const arrow = interpolate(f, [a + 40, a + 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: "absolute", top: 240, width: "100%", textAlign: "center"}}>
        <div style={{...rise(f, a, 12), fontSize: 40, color: C.muted, letterSpacing: 4}}>
          晶体最本质的性质
        </div>
        <div style={{...rise(f, a + 10, 16), fontSize: 66, fontWeight: 800, color: C.text, marginTop: 16}}>
          平移之后，自己和自己重合
        </div>
      </div>

      <Grid frame={f} start={a + 12} cols={9} rows={6} gap={76} r={10} color={C.blue} x={232} y={660} stagger={1.3} />

      {/* 平移箭头 */}
      <div style={{position: "absolute", left: 232, top: 566, opacity: arrow}}>
        <svg width={660} height={74}>
          <defs>
            <marker id="ar" markerWidth="10" markerHeight="10" refX="7" refY="3.2" orient="auto">
              <path d="M0,0 L7,3.2 L0,6.4 z" fill={C.green} />
            </marker>
          </defs>
          <line x1="0" y1="46" x2={608 * arrow} y2="46" stroke={C.green} strokeWidth="3" strokeDasharray="10 8" markerEnd="url(#ar)" />
          <text x={304} y="26" fill={C.green} fontSize="28" fontFamily={FONT} textAnchor="middle">
            平移矢量 R
          </text>
        </svg>
      </div>

      <div style={{...rise(f, a + 96, 16), position: "absolute", top: 1140, width: "100%", textAlign: "center", fontSize: 44, color: C.text}}>
        电子的波 <span style={{color: C.green}}>→</span> 通行无阻
      </div>
      <div style={{...rise(f, a + 120, 16), position: "absolute", top: 1228, width: "100%", textAlign: "center", fontSize: 44, color: C.text}}>
        我们才画得出 <span style={{color: C.blue, fontWeight: 700}}>能带图</span>
      </div>
      <div style={{...rise(f, a + 150, 16), position: "absolute", top: 1330, width: "100%", textAlign: "center", fontSize: 30, color: C.muted}}>
        （下一讲展开：布洛赫定理）
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 场景 6：缺陷 ---------- */
const Scene6: React.FC<{f: number; a: number}> = ({f, a}) => {
  const pulse = interpolate((f - a) % 45, [0, 22, 45], [0.35, 1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div style={{position: "absolute", top: 240, width: "100%", textAlign: "center"}}>
        <div style={{...rise(f, a, 12), fontSize: 40, color: C.muted, letterSpacing: 4}}>
          可惜，真实晶体不完美
        </div>
        <div style={{...rise(f, a + 10, 16), fontSize: 70, fontWeight: 800, color: C.red, marginTop: 16}}>
          晶格被打断
        </div>
      </div>

      <Grid frame={f} start={a + 8} cols={9} rows={5} gap={70} r={9} color="#2b4a6e" x={256} y={600} stagger={1.5} skip={[4, 2]} />

      {/* 空位脉冲 */}
      <div
        style={{
          position: "absolute",
          left: 256 + 4 * 70 - 26,
          top: 600 + 2 * 70 - 26,
          width: 70,
          height: 70,
          borderRadius: "50%",
          border: `3px solid ${C.red}`,
          opacity: pulse,
          boxShadow: `0 0 40px rgba(255,95,109,${pulse * 0.6})`,
        }}
      />

      {/* 空位四邻：悬挂键用红色标出 */}
      {[
        [466, 740], [606, 740], [536, 670], [536, 810],
      ].map(([x, y], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: C.red,
            opacity: 0.55 + pulse * 0.45,
            boxShadow: `0 0 22px rgba(255,95,109,${0.4 + pulse * 0.4})`,
          }}
        />
      ))}

      <div style={{...rise(f, a + 60, 14), position: "absolute", top: 1020, width: "100%", textAlign: "center", fontSize: 44, color: C.text}}>
        能带的图景 <span style={{color: C.red}}>局部失效</span>
      </div>
      <div style={{...rise(f, a + 80, 14), position: "absolute", top: 1120, width: "100%", textAlign: "center", fontSize: 46, color: C.red}}>
        漏电通道
      </div>
      <div style={{...rise(f, a + 96, 14), position: "absolute", top: 1200, width: "100%", textAlign: "center", fontSize: 46, color: C.red}}>
        复合中心
      </div>
      <div style={{...rise(f, a + 120, 14), position: "absolute", top: 1310, width: "100%", textAlign: "center", fontSize: 28, color: C.muted}}>
        （位错、空位、晶界都是"坑"）
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 场景 7：结论 ---------- */
const Scene7: React.FC<{f: number; a: number}> = ({f, a}) => (
  <AbsoluteFill style={{fontFamily: FONT}}>
    <div style={{position: "absolute", top: 230, width: "100%", textAlign: "center"}}>
      <div style={{...rise(f, a, 12), fontSize: 40, color: C.muted, letterSpacing: 4}}>
        所以，晶态也要分工
      </div>
    </div>

    <div
      style={{
        ...rise(f, a + 14, 16),
        position: "absolute",
        top: 380,
        left: 100,
        width: 880,
        height: 300,
        borderRadius: 26,
        background: "rgba(78,168,255,0.10)",
        border: `2px solid ${C.blue}66`,
        display: "flex",
        alignItems: "center",
        padding: "0 40px",
        gap: 30,
      }}
    >
      <div style={{width: 112, height: 112, position: "relative", flexShrink: 0}}>
        {Array.from({length: 25}).map((_, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: (k % 5) * 23,
              top: Math.floor(k / 5) * 23,
              width: 13,
              height: 13,
              borderRadius: "50%",
              background: C.blue,
              boxShadow: "0 0 12px rgba(78,168,255,0.5)",
            }}
          />
        ))}
      </div>
      <div>
        <div style={{fontSize: 30, color: C.muted, letterSpacing: 2}}>器件层</div>
        <div style={{fontSize: 62, fontWeight: 800, color: C.blue, marginTop: 8}}>单晶硅</div>
        <div style={{fontSize: 28, color: C.muted, marginTop: 8}}>电子要跑得快</div>
      </div>
    </div>

    <div
      style={{
        ...rise(f, a + 46, 16),
        position: "absolute",
        top: 740,
        left: 100,
        width: 880,
        height: 300,
        borderRadius: 26,
        background: "rgba(46,230,168,0.10)",
        border: `2px solid ${C.green}66`,
        display: "flex",
        alignItems: "center",
        padding: "0 40px",
        gap: 30,
      }}
    >
      <div style={{width: 112, height: 112, position: "relative", flexShrink: 0}}>
        {[
          [8, 12], [40, 4], [72, 18], [98, 8], [22, 40], [56, 30], [86, 44],
          [10, 66], [44, 58], [78, 68], [100, 56], [30, 90], [62, 82], [94, 94], [16, 98],
        ].map(([x, y], k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 12,
              height: 12,
              borderRadius: "50%",
              background: C.green,
              opacity: 0.9,
              boxShadow: "0 0 12px rgba(46,230,168,0.45)",
            }}
          />
        ))}
      </div>
      <div>
        <div style={{fontSize: 30, color: C.muted, letterSpacing: 2}}>绝缘层</div>
        <div style={{fontSize: 62, fontWeight: 800, color: C.green, marginTop: 8}}>非晶 SiO₂</div>
        <div style={{fontSize: 28, color: C.muted, marginTop: 8}}>没有晶界，才不漏电</div>
      </div>
    </div>

    <div
      style={{
        ...rise(f, a + 90, 16),
        position: "absolute",
        top: 1120,
        width: "100%",
        textAlign: "center",
        fontSize: 44,
        color: C.text,
      }}
    >
      一个要"整齐"，一个要"无序"
    </div>
  </AbsoluteFill>
);

/* ---------- 场景 8：收尾 ---------- */
const Scene8: React.FC<{f: number; a: number; end: number}> = ({f, a, end}) => (
  <AbsoluteFill style={{fontFamily: FONT, justifyContent: "center", alignItems: "center"}}>
    <div style={{marginTop: -60, textAlign: "center"}}>
      <div style={{...rise(f, a, 12), fontSize: 44, color: C.muted, letterSpacing: 8}}>
        下一集
      </div>
      <div style={{...rise(f, a + 12, 18), fontSize: 104, fontWeight: 800, color: C.text, marginTop: 26, lineHeight: 1.3}}>
        14 种
      </div>
      <div
        style={{
          ...rise(f, a + 22, 18),
          fontSize: 104,
          fontWeight: 800,
          lineHeight: 1.3,
          background: `linear-gradient(100deg, ${C.blue}, ${C.green})`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        布拉维格子
      </div>
      <div style={{...rise(f, a + 48, 16), fontSize: 32, color: C.muted, marginTop: 40}}>
        原子排队的规则，其实只有 14 种
      </div>

      <div
        style={{
          ...rise(f, Math.min(end - 70, a + 85), 16),
          display: "inline-block",
          marginTop: 74,
          padding: "22px 66px",
          borderRadius: 999,
          border: `2px solid ${C.blue}`,
          background: "rgba(78,168,255,0.10)",
          color: C.blue,
          fontSize: 38,
          letterSpacing: 4,
        }}
      >
        关注 · 追更
      </div>
    </div>
  </AbsoluteFill>
);

/* ---------- 字幕 ---------- */
const Subtitle: React.FC<{f: number}> = ({f}) => {
  const t = f / 30;
  const idx = CUES.lines.findIndex((l) => t >= l.start - 0.12 && t < l.end + 0.16);
  if (idx < 0) return null;
  const line = CUES.lines[idx];
  const startF = sec(line.start);
  const o = interpolate(f, [startF - 4, startF + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        bottom: 340,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        padding: "0 70px",
        opacity: o,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 46,
          lineHeight: 1.5,
          color: "#ffffff",
          fontWeight: 700,
          textAlign: "center",
          textShadow: "0 3px 14px rgba(0,0,0,0.95), 0 0 6px rgba(0,0,0,0.8)",
          maxWidth: 940,
          letterSpacing: 0.5,
        }}
      >
        {line.text}
      </div>
    </div>
  );
};

/* ---------- 主组件 ---------- */
export const Ep011: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const L = CUES.lines;

  const scenes = [
    {a: sec(0), b: sec(3.3), el: <Scene1 f={frame} />},
    {a: sec(3.35), b: sec(14.0), el: <Scene2 f={frame} a={sec(3.35)} />},
    {a: sec(14.0), b: sec(19.9), el: <Scene3 f={frame} a={sec(14.0)} />},
    {a: sec(20.0), b: sec(28.2), el: <Scene4 f={frame} a={sec(20.0)} />},
    {a: sec(28.3), b: sec(37.1), el: <Scene5 f={frame} a={sec(28.3)} />},
    {a: sec(37.2), b: sec(44.0), el: <Scene6 f={frame} a={sec(37.2)} />},
    {a: sec(44.1), b: sec(51.7), el: <Scene7 f={frame} a={sec(44.1)} />},
    {a: sec(51.8), b: sec(59.6), el: <Scene8 f={frame} a={sec(51.8)} end={sec(59.6)} />},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Backdrop frame={frame} />
      {scenes.map((s, i) => {
        const o = fade(frame, s.a, s.b, 10);
        if (o <= 0.001) return null;
        return (
          <AbsoluteFill key={i} style={{opacity: o}}>
            {s.el}
          </AbsoluteFill>
        );
      })}
      <Header frame={frame} total={durationInFrames} />
      <Subtitle f={frame} />

      <Audio src={staticFile("voice.mp3")} volume={1} />
      <Audio src={staticFile("bgm.wav")} volume={0.32} />
    </AbsoluteFill>
  );
};

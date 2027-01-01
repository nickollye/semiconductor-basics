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
import {C, FONT} from "./lib";
import {CUES} from "./cues";
import {Intro, Band, EK} from "./scenes1";
import {Mass, DOS, NI} from "./scenes2";
import {Dope, Fermi, Mobility, Measure} from "./scenes3";
import {NonEq, Summary} from "./scenes4";

const S: any = CUES;

const MAP: Record<string, React.FC<{f: number; beats: number[]}>> = {
  intro: Intro,
  band: Band,
  ek: EK,
  mass: Mass,
  dos: DOS,
  ni: NI,
  dope: Dope,
  fermi: Fermi,
  mob: Mobility,
  noneq: NonEq,
  measure: Measure,
  summary: Summary,
};

const Backdrop: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{backgroundColor: C.bg, overflow: "hidden"}}>
    <div
      style={{
        position: "absolute",
        width: 1600,
        height: 1600,
        left: -300,
        top: -700,
        background:
          "radial-gradient(circle, rgba(78,168,255,0.16) 0%, rgba(78,168,255,0.05) 40%, transparent 70%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        width: 1400,
        height: 1400,
        right: -500,
        bottom: -700,
        background:
          "radial-gradient(circle, rgba(46,230,168,0.10) 0%, rgba(46,230,168,0.03) 45%, transparent 72%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: -100,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(120,170,230,0.055) 1px, transparent 1px)",
        backgroundSize: "96px 96px",
        transform: `translate(${(f * 0.12) % 96}px, ${(f * 0.2) % 96}px)`,
        maskImage: "radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0.85), transparent 78%)",
        WebkitMaskImage: "radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0.85), transparent 78%)",
      }}
    />
  </AbsoluteFill>
);

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / 30;
  const sections = S.sections as any[];

  const curIdx = sections.findIndex((s) => t >= s.start - 0.06 && t < s.end + 0.06);
  const cur = curIdx >= 0 ? sections[curIdx] : sections[0];

  const allLines = sections.flatMap((s) => s.lines as any[]);
  const line = allLines.find((l) => t >= l.start - 0.05 && t < l.end + 0.12);

  const prog = Math.min(frame / durationInFrames, 1);

  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Backdrop f={frame} />

      {sections.map((s, i) => {
        const a = s.start * 30;
        const b = s.end * 30;
        const o = interpolate(frame, [a, a + 14, b - 12, b], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.inOut(Easing.ease),
        });
        if (o <= 0.002) return null;
        const Comp = MAP[s.id];
        if (!Comp) return null;
        const beats = (s.lines as any[]).map((l) => l.start * 30);
        return (
          <AbsoluteFill key={i} style={{opacity: o}}>
            <Comp f={frame} beats={beats} />
          </AbsoluteFill>
        );
      })}

      {/* 顶部章节 */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 52,
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontFamily: FONT,
        }}
      >
        <div style={{width: 6, height: 34, background: C.green, borderRadius: 3}} />
        <div style={{fontSize: 23, color: C.green, letterSpacing: 2, fontFamily: "Consolas,monospace"}}>
          {String(curIdx + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
        </div>
        <div style={{fontSize: 26, color: C.text, opacity: 0.9}}>{cur?.title}</div>
      </div>

      {/* 进度条 */}
      <div style={{position: "absolute", top: 0, left: 0, width: 1920 * prog, height: 4, background: `linear-gradient(90deg,${C.blue},${C.green})`, opacity: 0.9}} />

      {/* 字幕 */}
      {line && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 34,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              maxWidth: 1660,
              padding: "14px 34px",
              borderRadius: 14,
              background: "rgba(4,8,14,0.72)",
              border: "1px solid rgba(120,170,230,0.14)",
              color: "#ffffff",
              fontFamily: FONT,
              fontSize: 38,
              lineHeight: 1.45,
              fontWeight: 600,
              textAlign: "center",
              textShadow: "0 2px 10px rgba(0,0,0,0.8)",
            }}
          >
            {line.display}
          </div>
        </div>
      )}

      <Audio src={staticFile("voice.wav")} volume={1} />
      <Audio src={staticFile("bgm.wav")} volume={0.26} />
    </AbsoluteFill>
  );
};

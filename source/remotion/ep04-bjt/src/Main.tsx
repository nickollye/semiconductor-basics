import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, Loop} from "remotion";
import {PAL, F} from "./world";
import {CUES} from "./cues";
import {S01, S02, S03, S04, S05, S06, S07, S08, S17, S18} from "./scenes3d";
import {T09, T10, T11, T12, T13, T14, T15, T16, T17p} from "./scenes2d";

const S: any = CUES;

const SCN: Record<string, React.FC<any>> = {
  intro: S01, structure: S02, thin: S03, inject: S04,
  transport: S05, collect: S06, current: S07, gain: S08,
  energy: T09, beta: T10, config: T11, input: T12,
  output: T13, switch: T14, early: T15, break: S17,
  compare: T16, summary: S18,
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / 30;
  const sections = S.sections as any[];

  const idx = Math.max(0, sections.findIndex((s) => t >= s.start - 0.02 && t < s.end));
  const cur = sections[idx] || sections[0];
  const beats = (cur.lines as any[]).map((l: any) => l.start * 30);

  /* 击穿段：前 3 句雪崩（3D），第 4 句起穿通（2D 示意） */
  const punch = cur.id === "break" && frame >= (beats[3] ?? Infinity);
  const Comp = punch ? T17p : (SCN[cur.id] || S01);
  const useBeats = punch ? beats.map((b: number) => b - (beats[3] ?? b)) : beats;

  const allLines = sections.flatMap((s) => s.lines as any[]);
  const line = allLines.find((l) => t >= l.start - 0.05 && t < l.end + 0.12);
  const prog = Math.min(frame / durationInFrames, 1);

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 42%, rgba(28,56,104,0.26) 0%, rgba(6,9,16,0) 66%)"}}/>

      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <Comp f={frame} beats={useBeats} t={t}/>
      </svg>

      <div style={{position: "absolute", left: 90, top: 14, display: "flex", alignItems: "center", gap: 14, fontFamily: F}}>
        <div style={{width: 5, height: 26, background: PAL.ok, borderRadius: 2}}/>
        <div style={{fontSize: 18, color: PAL.ok, letterSpacing: 3, fontFamily: "Consolas,monospace"}}>
          {String(idx + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
        </div>
        <div style={{fontSize: 21, color: PAL.ink, opacity: 0.8}}>{cur.title}</div>
      </div>

      <div style={{position: "absolute", top: 0, left: 0, width: 1920 * prog, height: 3,
        background: `linear-gradient(90deg,${PAL.n},${PAL.ok})`, opacity: 0.8}}/>

      {line && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center"}}>
          <div style={{
            maxWidth: 1600, padding: "11px 28px", borderRadius: 10,
            background: "rgba(4,7,12,0.86)", border: "1px solid rgba(120,170,230,0.10)",
            color: "#fff", fontFamily: F, fontSize: 34, lineHeight: 1.45, fontWeight: 600,
            textAlign: "center", textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}>{line.display}</div>
        </div>
      )}

      <Audio src={staticFile("voice.wav")} volume={1}/>
      <Loop durationInFrames={Math.round(372.1 * 30)}>
        <Audio src={staticFile("bgm.wav")} volume={0.18}/>
      </Loop>
    </AbsoluteFill>
  );
};

import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, Loop} from "remotion";
import {PAL, F} from "./world";
import {CUES} from "./cues";
import {S01, S02, S03, S04, S05, S06, S07, S08} from "./scenes";
import {S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19} from "./scenes-b";

const C: any = CUES;

const MAP: Record<string, React.FC<any>> = {
  intro: S01, structure: S02, thin: S03, inject: S04,
  transport: S05, collect: S06, current: S07, gain: S08,
  energy: S09, beta: S10, config: S11, input: S12,
  output: S13, switch: S14, early: S15, break: S16,
  compare: S18, summary: S19,
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / 30;
  const sections = C.sections as any[];

  /* 组装"页"：击穿拆成 雪崩 / 穿通 两页 —— 全片 19 页 */
  const pages: {id: string; comp: React.FC<any>; start: number; end: number;
                beats: number[]; title: string; offset: number}[] = [];
  sections.forEach((s) => {
    const beats = (s.lines as any[]).map((l: any) => l.start * 30);
    if (s.id === "break" && beats[3] !== undefined) {
      const mid = beats[3] / 30;
      pages.push({id: "break", comp: S16, start: s.start, end: mid, beats, title: "击穿（雪崩）", offset: 0});
      pages.push({id: "punch", comp: S17, start: mid, end: s.end,
        beats: beats.map((b: number) => b - beats[3]), title: "击穿（穿通）", offset: beats[3] / 30});
    } else {
      pages.push({id: s.id, comp: MAP[s.id] || S01, start: s.start, end: s.end,
        beats, title: s.title, offset: 0});
    }
  });

  const pi = Math.max(0, pages.findIndex((p) => t >= p.start - 0.02 && t < p.end));
  const pg = pages[pi] || pages[0];

  const all = sections.flatMap((s) => s.lines as any[]);
  const line = all.find((l) => t >= l.start - 0.05 && t < l.end + 0.12);
  const prog = Math.min(frame / durationInFrames, 1);
  const Comp = pg.comp;

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 46%, rgba(26,52,96,0.16) 0%, rgba(6,9,16,0) 70%)"}}/>

      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <Comp f={frame} beats={pg.beats} t={t} start={pg.start} end={pg.end}/>
      </svg>

      <div style={{position: "absolute", left: 88, top: 14, display: "flex", alignItems: "center", gap: 13, fontFamily: F}}>
        <div style={{width: 4, height: 22, background: PAL.ok, borderRadius: 2}}/>
        <div style={{fontSize: 17, color: PAL.ok, letterSpacing: 3, fontFamily: "Consolas,monospace"}}>
          {String(pi + 1).padStart(2, "0")} / {String(pages.length).padStart(2, "0")}
        </div>
        <div style={{fontSize: 20, color: PAL.ink, opacity: 0.78}}>{pg.title}</div>
      </div>

      <div style={{position: "absolute", top: 0, left: 0, width: 1920 * prog, height: 3,
        background: `linear-gradient(90deg,${PAL.n},${PAL.ok})`, opacity: 0.75}}/>

      {line && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center"}}>
          <div style={{
            maxWidth: 1560, padding: "11px 28px", borderRadius: 9,
            background: "rgba(4,7,12,0.86)", border: "1px solid rgba(120,170,230,0.10)",
            color: "#fff", fontFamily: F, fontSize: 33, lineHeight: 1.45, fontWeight: 600,
            textAlign: "center", textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}>{line.display}</div>
        </div>
      )}

      <Audio src={staticFile("voice.wav")} volume={1}/>
      <Loop durationInFrames={Math.round(372.1 * 30)}>
        <Audio src={staticFile("bgm.wav")} volume={0.15}/>
      </Loop>
    </AbsoluteFill>
  );
};

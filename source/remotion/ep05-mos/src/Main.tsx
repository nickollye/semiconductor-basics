import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, Loop} from "remotion";
import {PAL, F} from "./world";
import {CUES} from "./cues";
import {ProDefs} from "./device2d-pro";
import {P01, P02, P03, P04, P05, P06, P07, P08} from "./scenes-pro";
import {P09, P10, P11, P12, P13, P14, P15, P16, P17, P18} from "./scenes-pro-b";

const C: any = CUES;

const MAP: Record<string, React.FC<any>> = {
  intro: P01, structure: P02, oxide: P03, invert: P04,
  threshold: P05, on: P06, pinch: P07, regions: P08,
  transfer: P09, gm: P10, output: P11, subth: P12,
  short: P13, cmos: P14, why: P15, compare: P16,
  power: P17, summary: P18,
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / 30;
  const sections = C.sections as any[];

  /* 段边界处容易落空，改成"找最后一个已开始的段" */
  let idx = sections.findIndex((s) => t >= s.start - 0.02 && t < s.end + 0.02);
  if (idx < 0) {
    idx = 0;
    for (let i = 0; i < sections.length; i++) {
      if (t >= sections[i].start - 0.05) idx = i;
    }
  }
  const cur = sections[idx] || sections[0];
  const beats = (cur.lines as any[]).map((l: any) => l.start * 30);
  const Comp = MAP[cur.id] || P01;

  const all = sections.flatMap((s) => s.lines as any[]);
  const line = all.find((l) => t >= l.start - 0.05 && t < l.end + 0.12);
  const prog = Math.min(frame / durationInFrames, 1);

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 34% 54%, rgba(30,72,128,0.40) 0%, rgba(6,9,16,0) 66%)"}}/>
      <div style={{position: "absolute", inset: 0, opacity: 0.4,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.05) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(120,170,230,0.05) 1px, transparent 1px)",
        backgroundSize: "72px 72px"}}/>

      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <ProDefs/>
        <Comp f={frame} beats={beats} t={t} start={cur.start} end={cur.end}/>

      </svg>

      <div style={{position: "absolute", left: 88, top: 14, display: "flex", alignItems: "center", gap: 13, fontFamily: F}}>
        <div style={{width: 4, height: 22, background: PAL.ok, borderRadius: 2}}/>
        <div style={{fontSize: 17, color: PAL.ok, letterSpacing: 3, fontFamily: "Consolas,monospace"}}>
          {String(idx + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
        </div>
        <div style={{fontSize: 20, color: PAL.ink, opacity: 0.78}}>{cur.title}</div>
      </div>

      <div style={{position: "absolute", top: 0, left: 0, width: 1920 * prog, height: 3,
        background: `linear-gradient(90deg,${PAL.n},${PAL.ok})`, opacity: 0.75}}/>

      {line && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center"}}>
          <div style={{
            maxWidth: 1560, padding: "11px 28px", borderRadius: 9,
            background: "rgba(4,7,12,0.88)", border: "1px solid rgba(120,170,230,0.10)",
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

import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {PAL, F} from "./renderer/world";
import {ProDefs} from "./renderer/device2d-pro";
import {CUES} from "./cues";
import {V02, V03, V04, V05} from "./scenes-v2-a";
import {V06, V07, V08, V09, V10} from "./scenes-v2-b";
import {V11, V12, V14, V15} from "./scenes-v2-c";
import {V16, V17, V18, V19, V21} from "./scenes-v2-d";
import {V20} from "./scenes-v2-d";
import {P13_3D} from "./scenes-3d";
import {P01_2D} from "./scenes-open";

type Item = {id: string; comp: any; is3D?: boolean};

const MAP: Record<string, Item> = {
  intro: {id: "intro", comp: P01_2D},
  inverter: {id: "inverter", comp: V02},
  zeropower: {id: "zeropower", comp: V03},
  mirror: {id: "mirror", comp: V04},
  mobility: {id: "mobility", comp: V05},
  vtc: {id: "vtc", comp: V06},
  gain: {id: "gain", comp: V07},
  dynpower: {id: "dynpower", comp: V08},
  leakage: {id: "leakage", comp: V09},
  delay: {id: "delay", comp: V10},
  logic: {id: "logic", comp: V11},
  nor: {id: "nor", comp: V12},
  layout: {id: "layout", comp: P13_3D, is3D: true},
  node_name: {id: "node_name", comp: V14},
  latchup: {id: "latchup", comp: V15},
  dennard: {id: "dennard", comp: V16},
  breakdown: {id: "breakdown", comp: V17},
  short: {id: "short", comp: V18},
  ss: {id: "ss", comp: V19},
  finfet: {id: "finfet", comp: V20},
  summary: {id: "summary", comp: V21},
};

const SECTIONS = (CUES as any).sections as any[];

const BG: React.FC = () => (
  <>
    <div style={{position: "absolute", inset: 0,
      background: "radial-gradient(circle at 34% 54%, rgba(30,72,128,0.40) 0%, rgba(6,9,16,0) 64%)"}}/>
    <div style={{position: "absolute", inset: 0, opacity: 0.4,
      backgroundImage:
        "linear-gradient(rgba(120,170,230,0.05) 1px, transparent 1px)," +
        "linear-gradient(90deg, rgba(120,170,230,0.05) 1px, transparent 1px)",
      backgroundSize: "72px 72px"}}/>
  </>
);

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / 30;

  let idx = SECTIONS.findIndex((s) => t >= s.start - 0.05 && t < s.end + 0.05);
  if (idx < 0) {
    idx = 0;
    for (let i = 0; i < SECTIONS.length; i++) {
      if (t >= SECTIONS[i].start - 0.06) idx = i;
    }
  }
  const cur = SECTIONS[idx];
  const item = MAP[cur.id] || MAP.inverter;
  const Comp = item.comp;

  const local = frame - Math.round(cur.start * 30);
  /* 节拍压缩到前 55%：元素早点出现，后面才有东西可看，避免半屏空白 */
  const raw = (cur.lines as any[]).map((l: any) => Math.round((l.start - cur.start) * 30));
  const span = Math.max(1, raw[raw.length - 1] || 1);
  const beats = raw.map((b: number) => Math.round(b * 0.55));

  const allLines = SECTIONS.flatMap((s) => s.lines as any[]);
  const line = allLines.find((l: any) => t >= l.start - 0.06 && t < l.end + 0.18);

  const prog = Math.min(frame / durationInFrames, 1);

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      {item.is3D ? (
        <Comp f={local} beats={beats}/>
      ) : (
        <>
          <BG/>
          <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
            <ProDefs/>
            <Comp f={local} beats={beats} t={local / 30} start={cur.start} end={cur.end}/>
          </svg>
        </>
      )}

      <div style={{
        position: "absolute", left: 88, top: 14, display: "flex",
        alignItems: "center", gap: 13, fontFamily: F,
      }}>
        <div style={{width: 4, height: 22, background: PAL.ok, borderRadius: 2}}/>
        <div style={{fontSize: 20, color: PAL.ok, letterSpacing: 3, fontFamily: "Consolas,monospace"}}>
          {String(idx + 1).padStart(2, "0")} / {SECTIONS.length}
        </div>
        <div style={{fontSize: 20, color: PAL.ink, opacity: 0.78}}>{cur.title}</div>
      </div>

      <div style={{position: "absolute", top: 0, left: 0, width: 1920 * prog, height: 3,
        background: `linear-gradient(90deg,${PAL.n},${PAL.ok})`, opacity: 0.75}}/>

      {line && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 34,
          display: "flex", justifyContent: "center"}}>
          <div style={{
            maxWidth: 1560, padding: "11px 28px", borderRadius: 9,
            background: "rgba(4,7,12,0.88)", border: "1px solid rgba(120,170,230,0.10)",
            color: "#fff", fontFamily: F, fontSize: 33, lineHeight: 1.45, fontWeight: 600,
            textAlign: "center", textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}>{line.display}</div>
        </div>
      )}

      <Audio src={staticFile("voice06.wav")} volume={1}/>
      <Audio src={staticFile("bgm.wav")} volume={0.12} loop/>
    </AbsoluteFill>
  );
};

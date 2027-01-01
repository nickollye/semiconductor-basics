import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate} from "remotion";
import {CUES} from "./cues";
import {S01} from "./scenes-3d";
import {P03Feol, P04Well, P05GateOxide, P06GateEtch,
  P07Spacer, P08SelfAlign, P09Anneal} from "./scenes-p3";
import {P10Beol, P11Contact, P12Damascene, P13Cmp, P14Pack, P15End} from "./scenes-p4";
import {S02Wall} from "./scenes-main";
import {F, MONO} from "./renderer/world";
import {C, UI} from "./design";

const FPS = 30;

export type LineTime = {start: number; dur: number};
type SceneProps = {f: number; dur: number; beats: number[]; lines: LineTime[]};

const SCENES: Record<string, React.FC<SceneProps>> = {
  intro: S01,
  wall: S02Wall,
  feol: P03Feol,
  well: P04Well,
  gate1: P05GateOxide,
  gate2: P06GateEtch,
  spacer: P07Spacer,
  ldd: P08SelfAlign,
  anneal: P09Anneal,
  beol: P10Beol,
  contact: P11Contact,
  damascene: P12Damascene,
  cmp: P13Cmp,
  pack: P14Pack,
  end: P15End,
};

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  let si = 0;
  for (let i = 0; i < CUES.sections.length; i++) {
    const cur: any = CUES.sections[i];
    const nxt: any = CUES.sections[i + 1];
    const endT = nxt ? nxt.start : cur.end + 0.5;
    if (t >= cur.start - 0.005 && t < endT) { si = i; break; }
  }

  const sec: any = CUES.sections[si];
  const startF = Math.round(sec.start * FPS);
  const endF = Math.round(sec.end * FPS);
  const dur = Math.max(30, endF - startF);
  const f = frame - startF;

  const beats = sec.lines.map(
    (l: any) => Math.round((l.start - sec.start) * FPS)
  );
  const lines = sec.lines.map((l: any) => ({
    start: Math.round((l.start - sec.start) * FPS),
    dur: Math.max(6, Math.round((l.end - l.start) * FPS)),
  }));

  const Comp = SCENES[sec.id] || S01;

  const line = sec.lines.find(
    (l: any) => t >= l.start - 0.02 && t < l.end + 0.12
  );

  return (
    <AbsoluteFill style={{backgroundColor: "#1A1A1A"}}>
      <AbsoluteFill style={{
        opacity: interpolate(f, [0, 8], [0, 1],
          {extrapolateLeft: "clamp", extrapolateRight: "clamp"}),
      }}>
        <Comp f={f} dur={dur} beats={beats} lines={lines}/>
      </AbsoluteFill>

      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 62,
        display: "flex", justifyContent: "center", pointerEvents: "none",
      }}>
        <div style={{
          maxWidth: 1500, padding: "12px 34px", borderRadius: 10,
          background: "rgba(0,0,0,0.55)",
          fontFamily: F, fontSize: 40, lineHeight: 1.4,
          color: "#FFFFFF", fontWeight: 600, letterSpacing: 1,
          textAlign: "center",
          textShadow: "0 2px 12px rgba(0,0,0,0.95)",
        }}>
          {line?.display ?? ""}
        </div>
      </div>

      <div style={{
        position: "absolute", right: 46, bottom: 26, fontFamily: MONO,
        fontSize: 18, color: UI.ink3, letterSpacing: 2,
      }}>
        EP07 · {String(si + 1).padStart(2, "0")}/15
      </div>

      <Audio src={staticFile("voice07.wav")}/>
    </AbsoluteFill>
  );
};

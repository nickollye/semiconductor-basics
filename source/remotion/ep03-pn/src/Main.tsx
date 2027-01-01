import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {PAL, F, Camera, clamp01, ease, lerp, p} from "./world";
import {PNWorld} from "./pnworld";
import {CUES} from "./cues";
import {IntroW, IntroS, NeutralW, NeutralS, ContactW, ContactS, BalanceW, BalanceS} from "./scenes1";
import {BandW, BandS, ThreeW, ThreeS, ForwardW, ForwardS, DiffusionW, DiffusionS} from "./scenes2";
import {ReverseW, ReverseS, IVW, IVS, ZenerW, ZenerS, AvalW, AvalS, SoftW, SoftS} from "./scenes3";
import {CapW, CapS, SumW, SumS} from "./scenes4";

const S: any = CUES;

type Cam = {tx: number; ty: number; s: number};
type State = {depF: number; carrier: number; ionize: number; field: number; charge: number};

/* 齐纳 / 雪崩 的切换时刻（第二遍 k5 行开始），只改 Main，不动 cues */
const AV_T = 217.5;

const CAM: Record<string, Cam> = {
  /* 小窗：PN 结缩到右下角 464×232 */
  intro: {tx: 128, ty: 110, s: 0.52},          // 全景 16×6
  neutral: {tx: 60, ty: -85, s: 0.75},         // 两块独立硅块
  contact: {tx: -400, ty: -120, s: 0.80},      // 贴合
  balance: {tx: 32, ty: 76, s: 0.58},          // 撞墙
  band: {tx: 1420, ty: 620, s: 0.145},
  three: {tx: 1420, ty: 620, s: 0.145},
  forward: {tx: 490, ty: 110, s: 0.60},        // 正压放大
  diffusion: {tx: -292, ty: 90, s: 0.62},
  reverse: {tx: -372, ty: 90, s: 0.62},        // 反压放大
  iv: {tx: 1420, ty: 620, s: 0.145},
  breakdown: {tx: 1420, ty: 620, s: 0.145},    // 齐纳：小窗 + 左侧能带
  avalanche: {tx: 258, ty: 60, s: 0.62},       // 雪崩：耗尽区放大看倍增
  soft: {tx: 1000, ty: 240, s: 0.40},          // 软硬 + 烧毁
  cap: {tx: -180, ty: 140, s: 0.50},           // 电容
  summary: {tx: 1420, ty: 620, s: 0.145},
};

const ST: Record<string, State> = {
  intro: {depF: 1.00, carrier: 1.00, ionize: 0.55, field: 0.75, charge: 0.00},
  neutral: {depF: 1.00, carrier: 0.00, ionize: 0.00, field: 0.00, charge: 0.00},
  contact: {depF: 1.00, carrier: 0.00, ionize: 0.00, field: 0.00, charge: 0.00},
  balance: {depF: 1.00, carrier: 0.30, ionize: 1.00, field: 1.00, charge: 1.00},
  band: {depF: 1.00, carrier: 0.60, ionize: 0.50, field: 0.00, charge: 0.00},
  three: {depF: 1.00, carrier: 0.00, ionize: 0.00, field: 0.00, charge: 0.00},
  forward: {depF: 0.72, carrier: 0.55, ionize: 0.90, field: 0.00, charge: 0.50},
  diffusion: {depF: 1.00, carrier: 0.30, ionize: 0.00, field: 0.00, charge: 0.00},
  reverse: {depF: 1.45, carrier: 0.45, ionize: 1.00, field: 1.00, charge: 0.90},
  iv: {depF: 1.00, carrier: 0.50, ionize: 0.00, field: 0.00, charge: 0.00},
  breakdown: {depF: 1.00, carrier: 0.55, ionize: 0.60, field: 0.35, charge: 0.00},
  avalanche: {depF: 1.00, carrier: 0.45, ionize: 1.00, field: 1.00, charge: 0.90},
  soft: {depF: 1.00, carrier: 0.40, ionize: 0.00, field: 0.00, charge: 0.00},
  cap: {depF: 1.30, carrier: 0.20, ionize: 0.80, field: 0.50, charge: 0.80},
  summary: {depF: 1.00, carrier: 0.85, ionize: 0.70, field: 0.55, charge: 0.40},
};

const W: any = {intro: IntroW, neutral: NeutralW, contact: ContactW, balance: BalanceW,
  band: BandW, three: ThreeW, forward: ForwardW, diffusion: DiffusionW,
  reverse: ReverseW, iv: IVW, breakdown: ZenerW, avalanche: AvalW, soft: SoftW,
  cap: CapW, summary: SumW};

const SCN: any = {intro: IntroS, neutral: NeutralS, contact: ContactS, balance: BalanceS,
  band: BandS, three: ThreeS, forward: ForwardS, diffusion: DiffusionS,
  reverse: ReverseS, iv: IVS, breakdown: ZenerS, avalanche: AvalS, soft: SoftS,
  cap: CapS, summary: SumS};

const NO_PN = new Set(["neutral", "contact"]);

const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  tx: lerp(a.tx, b.tx, k), ty: lerp(a.ty, b.ty, k), s: lerp(a.s, b.s, k),
});
const mixSt = (a: State, b: State, k: number): State => ({
  depF: lerp(a.depF, b.depF, k), carrier: lerp(a.carrier, b.carrier, k),
  ionize: lerp(a.ionize, b.ionize, k), field: lerp(a.field, b.field, k),
  charge: lerp(a.charge, b.charge, k),
});

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / 30;
  const sections = S.sections as any[];

  const idx = Math.max(0, sections.findIndex((s) => t >= s.start - 0.02 && t < s.end));
  const cur = sections[idx] || sections[0];
  const prev = sections[idx - 1];

  /* 击穿拆成两段：breakdown（齐纳）→ avalanche（雪崩），cues 不动 */
  const isAval = cur.id === "breakdown" && t >= AV_T;
  const curId = isAval ? "avalanche" : cur.id;
  const prevId = prev ? (prev.id === "breakdown" && prev.end > AV_T ? "avalanche" : prev.id) : null;

  const TR = 0.7;
  let cam: Cam;
  let st: State;

  if (isAval) {
    const kk = ease(clamp01((t - AV_T) / 0.85));
    cam = mixCam(CAM.breakdown, CAM.avalanche, kk);
    st = mixSt(ST.breakdown, ST.avalanche, kk);
  } else {
    let k = 1;
    if (prev && t < cur.start + TR) k = ease(clamp01((t - cur.start) / TR));
    cam = mixCam(CAM[prevId || curId] || CAM[curId], CAM[curId], k);
    st = mixSt(ST[prevId || curId] || ST[curId], ST[curId], k);
  }

  /* 12 幕末尾：烧毁 → 晶格碎裂 + 曲线崩 + 火光（9400–9800 帧） */
  const BURN_T = 251.0;
  const bt = cur.id === "soft" ? t - BURN_T : -1;
  const shatter = bt >= 0 ? clamp01(bt / 0.6) : 0;
  const burn = bt >= 0
    ? clamp01(bt / 0.8) * (1 - 0.80 * clamp01(bt / 10.6)) * 1
    : 0;

  const allLines = sections.flatMap((s) => s.lines as any[]);
  const line = allLines.find((l) => t >= l.start - 0.05 && t < l.end + 0.12);

  const prog = Math.min(frame / durationInFrames, 1);
  const WorldC = W[curId];
  const ScreenC = SCN[curId];
  const beats = (cur.lines as any[]).map((l: any) => l.start * 30);

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 50% 45%, rgba(30,60,110,0.20) 0%, rgba(6,9,16,0) 62%)"}}/>

      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <Camera tx={cam.tx} ty={cam.ty} s={cam.s}>
          {!NO_PN.has(curId) && <PNWorld {...st} f={frame} shatter={shatter} burn={burn}
            dim={curId === "avalanche" ? 0.55 : cur.id === "cap" ? 0.35 : 0}/>}
          {WorldC && <WorldC f={frame} beats={beats} t={t} cam={cam}/>}
        </Camera>
        {ScreenC && <ScreenC f={frame} beats={beats} cam={cam} t={t} burn={burn}/>}
      </svg>

      <div style={{position: "absolute", left: 90, top: 20, display: "flex", alignItems: "center", gap: 14, fontFamily: F}}>
        <div style={{width: 5, height: 30, background: PAL.ok, borderRadius: 2}}/>
        <div style={{fontSize: 20, color: PAL.ok, letterSpacing: 3, fontFamily: "Consolas,monospace"}}>
          {String(idx + 1).padStart(2, "0")} / {String(sections.length).padStart(2, "0")}
        </div>
        <div style={{fontSize: 24, color: PAL.ink, opacity: 0.85}}>{cur.title}</div>
      </div>

      <div style={{position: "absolute", top: 0, left: 0, width: 1920 * prog, height: 3,
        background: `linear-gradient(90deg,${PAL.n},${PAL.ok})`, opacity: 0.8}}/>

      {line && (
        <div style={{position: "absolute", left: 0, right: 0, bottom: 38, display: "flex", justifyContent: "center"}}>
          <div style={{
            maxWidth: 1620, padding: "13px 32px", borderRadius: 10,
            background: "rgba(4,7,12,0.82)", border: "1px solid rgba(120,170,230,0.10)",
            color: "#fff", fontFamily: F, fontSize: 36, lineHeight: 1.45, fontWeight: 600,
            textAlign: "center", textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}>{line.display}</div>
        </div>
      )}

      <Audio src={staticFile("voice.wav")} volume={1}/>
      <Audio src={staticFile("bgm.wav")} volume={0.22}/>
    </AbsoluteFill>
  );
};

import React, {useEffect, useState} from "react";
import {AbsoluteFill, continueRender, delayRender, staticFile} from "remotion";
import {PAL, F, MONO} from "./renderer/world";
import {ProDefs} from "./renderer/device2d-pro";
import {InverterStack} from "./DeviceViz";

/* ============================================================
   封面：字体可变
   cang    = LongCang 龙藏体（行楷）
   running = ZhiMangXing 志莽行书
   cao     = LiuJianMaoCao 流江毛草（草书）
   brush   = MaShanZheng 马善政毛笔楷书
   全部 SIL OFL 1.1
   ============================================================ */

const FONT = {
  cang: {name: "LongCang", file: "LongCang-Regular.ttf"},
  running: {name: "ZhiMangXing", file: "ZhiMangXing-Regular.ttf"},
  cao: {name: "LiuJianMaoCao", file: "LiuJianMaoCao-Regular.ttf"},
  brush: {name: "MaShanZheng", file: "MaShanZheng-Regular.ttf"},
};

type Kind = keyof typeof FONT;

const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const css = Object.values(FONT).map((f) => `
      @font-face {
        font-family: "${f.name}";
        src: url("${staticFile(`fonts/${f.file}`)}") format("truetype");
        font-display: block;
      }
    `).join("");
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    Promise.all(Object.values(FONT).map((f) =>
      document.fonts.load(`100px "${f.name}"`, "芯片百亿晶体管原理详解")
    )).then(() => { setReady(true); continueRender(handle); })
      .catch(() => continueRender(handle));
  }, []);
  return ready;
};

/* 渐变打光标题 */
const Big: React.FC<{
  t: string; size: number; font: Kind; skew: number; gold?: boolean; ready: boolean;
}> = ({t, size, font, skew, gold = false, ready}) => {
  const grad = gold
    ? "linear-gradient(168deg, #fff8dc 0%, #ffe08a 28%, #ffc247 55%, #e09a1f 80%, #b8760c 100%)"
    : "linear-gradient(172deg, #ffffff 0%, #eaf4ff 24%, #ffffff 44%, #a8c8e8 70%, #6f93b8 100%)";
  const glow = gold
    ? "drop-shadow(0 2px 0 rgba(255,244,200,0.5)) drop-shadow(0 10px 24px rgba(110,60,0,0.95)) drop-shadow(0 0 60px rgba(255,180,50,0.55))"
    : "drop-shadow(0 2px 0 rgba(255,255,255,0.34)) drop-shadow(0 10px 26px rgba(8,24,50,0.95)) drop-shadow(0 0 50px rgba(90,160,230,0.38))";

  return (
    <div style={{
      fontSize: size, lineHeight: 1.26, fontWeight: 400,
      fontFamily: `"${FONT[font].name}", ${F}`,
      background: grad,
      WebkitBackgroundClip: "text", backgroundClip: "text",
      WebkitTextFillColor: "transparent",
      WebkitTextStroke: "2.2px rgba(255,255,255,0.52)",
      paintOrder: "stroke fill" as any,
      transform: `skewX(${skew}deg)`, transformOrigin: "left center",
      display: "inline-block",
      filter: glow,
      opacity: ready ? 1 : 0,
    }}>{t}</div>
  );
};

/* 英文/缩写：系统默认字体 + 斜体 + 金色渐变 */
const Latin: React.FC<{t: string; size: number; ready: boolean}> = ({t, size, ready}) => (
  <div style={{
    fontSize: size, lineHeight: 1.26, fontWeight: 800,
    fontFamily: F,
    fontStyle: "italic",
    letterSpacing: "-0.01em",
    background: "linear-gradient(168deg, #fff8dc 0%, #ffe08a 28%, #ffc247 55%, #e09a1f 80%, #b8760c 100%)",
    WebkitBackgroundClip: "text", backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    display: "inline-block",
    filter: "drop-shadow(0 2px 0 rgba(255,244,200,0.45)) drop-shadow(0 8px 22px rgba(110,60,0,0.9)) drop-shadow(0 0 54px rgba(255,180,50,0.5))",
    opacity: ready ? 1 : 0,
  }}>{t}</div>
);

const BG: React.FC = () => (
  <>
    <div style={{position: "absolute", inset: 0,
      background: "radial-gradient(circle at 44% 32%, rgba(32,78,138,0.60) 0%, rgba(6,9,16,0) 62%)"}}/>
    <div style={{position: "absolute", inset: 0, opacity: 0.44,
      backgroundImage:
        "linear-gradient(rgba(120,170,230,0.07) 1px, transparent 1px)," +
        "linear-gradient(90deg, rgba(120,170,230,0.07) 1px, transparent 1px)",
      backgroundSize: "72px 72px"}}/>
  </>
);

const Footer: React.FC = () => (
  <>
    <div style={{position: "absolute", left: 78, bottom: 74, display: "flex",
      alignItems: "center", gap: 16, fontFamily: F}}>
      <div style={{width: 12, height: 12, borderRadius: "50%", background: PAL.n,
        boxShadow: `0 0 16px ${PAL.n}`}}/>
      <span style={{fontSize: 26, color: "#93a4bc", letterSpacing: 1}}>半导体基础知识AI讲解</span>
    </div>
    <div style={{position: "absolute", right: 78, bottom: 66, fontFamily: MONO,
      fontSize: 28, color: PAL.ok, letterSpacing: 3}}>
      EP <b style={{fontSize: 54, fontWeight: 800}}>06</b>
    </div>
  </>
);

const Tag: React.FC = () => (
  <div style={{position: "absolute", left: 80, top: 70, display: "flex",
    alignItems: "center", gap: 14}}>
    <div style={{width: 7, height: 40, background: PAL.ok, borderRadius: 4}}/>
    <span style={{fontSize: 26, color: PAL.ok, letterSpacing: 5, fontFamily: MONO}}>
      半导体基础 · 06
    </span>
  </div>
);

const Sub: React.FC<{x: number; y: number; w: number; ready: boolean; l2?: string}> = (
  {x, y, w, ready, l2 = "又为什么快到头了"}
) => (
  <div style={{
    position: "absolute", left: x, top: y, width: w,
    fontSize: 40, lineHeight: 1.5, fontWeight: 600, fontFamily: F,
    background: "linear-gradient(180deg, #dce8f6 0%, #93a6bd 100%)",
    WebkitBackgroundClip: "text", backgroundClip: "text",
    WebkitTextFillColor: "transparent",
    filter: "drop-shadow(0 3px 12px rgba(0,0,0,0.85))",
    opacity: ready ? 1 : 0,
  }}>为什么不耗电，<br/>{l2}</div>
);

/* ============================================================
   横版 1600×1200
   ============================================================ */
const Cover43: React.FC<{font: Kind; skew: number}> = ({font, skew}) => {
  const ready = useFonts();
  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <BG/>
      <svg width={1600} height={1200} style={{position: "absolute", inset: 0}}>
        <ProDefs/>
        <g transform="translate(330, 400) scale(1.06)">
          <InverterStack x={480} y={330} w={420} hi={false} f={30}/>
        </g>
      </svg>
      <Tag/>
      <div style={{position: "absolute", left: 76, top: 116}}>
        <Big t="一个反相器" size={120} font={font} skew={skew} ready={ready}/>
        <div style={{display: "flex", alignItems: "baseline", gap: 24, marginTop: -6}}>
          <Big t="说透" size={120} font={font} skew={skew} ready={ready}/>
          <Latin t="CMOS" size={118} ready={ready}/>
        </div>
      </div>
      <Sub x={84} y={500} w={620} ready={ready}/>
      <Footer/>
    </AbsoluteFill>
  );
};

/* ============================================================
   竖版 1200×1600
   ============================================================ */
const Cover34: React.FC<{font: Kind; skew: number}> = ({font, skew}) => {
  const ready = useFonts();
  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <BG/>
      <svg width={1200} height={1600} style={{position: "absolute", inset: 0}}>
        <ProDefs/>
        <g transform="translate(120, 660) scale(0.98)">
          <InverterStack x={480} y={330} w={420} hi={false} f={30}/>
        </g>
      </svg>
      <Tag/>
      <div style={{position: "absolute", left: 68, top: 144}}>
        <Big t="一个反相器" size={124} font={font} skew={skew} ready={ready}/>
        <div style={{display: "flex", alignItems: "baseline", gap: 24, marginTop: -6}}>
          <Big t="说透" size={124} font={font} skew={skew} ready={ready}/>
          <Latin t="CMOS" size={122} ready={ready}/>
        </div>
      </div>
      <Sub x={76} y={564} w={1040} ready={ready} l2="又为什么快到极限了"/>
      <Footer/>
    </AbsoluteFill>
  );
};

/* 导出四个变体 */
export const C43Running: React.FC = () => <Cover43 font="running" skew={-6}/>;
export const C43Cao: React.FC = () => <Cover43 font="cao" skew={-10}/>;
export const C34Running: React.FC = () => <Cover34 font="running" skew={-6}/>;
export const C34Cao: React.FC = () => <Cover34 font="cao" skew={-10}/>;

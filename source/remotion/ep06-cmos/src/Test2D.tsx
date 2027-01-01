import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {PAL} from "./renderer/world";
import {ProDefs} from "./renderer/device2d-pro";
import {P02, P03, P04, P05} from "./scenes-a";

/* 四幕连播，用于验证 2D 风格 */
const SEQ = [P02, P03, P04, P05];
const A = 300;

export const Test2D: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(SEQ.length - 1, Math.floor(f / A));
  const Comp = SEQ[i];
  const local = f - i * A;
  const beats = [8, 40, 90, 140, 190, 240];

  return (
    <AbsoluteFill style={{backgroundColor: PAL.bg}}>
      <div style={{position: "absolute", inset: 0,
        background: "radial-gradient(circle at 34% 54%, rgba(30,72,128,0.40) 0%, rgba(6,9,16,0) 64%)"}}/>
      <div style={{position: "absolute", inset: 0, opacity: 0.4,
        backgroundImage:
          "linear-gradient(rgba(120,170,230,0.05) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(120,170,230,0.05) 1px, transparent 1px)",
        backgroundSize: "72px 72px"}}/>
      <svg width={1920} height={1080} style={{position: "absolute", inset: 0}}>
        <ProDefs/>
        <Comp f={local} beats={beats} t={local / 30} start={0} end={A / 30}/>
      </svg>
    </AbsoluteFill>
  );
};

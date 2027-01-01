import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";

/* ============================================================
   封面 v2 —— 学的参考图（韬化学那类）的构图
   三条核心：
   1. 标题巨大、立体（渐变 + 高光 + 深色描边 + 投影），占上半部
   2. 器件极简、退到下部当背景，只留结构剪影 + 发光粒子
   3. 深色径向渐变背景，中心偏亮，四周压暗
   ============================================================ */

const F = '"Microsoft YaHei","PingFang SC",sans-serif';

/* 共用的渐变定义 */
const Defs: React.FC = () => (
  <defs>
    {/* 标题：金属渐变（上亮→中白→下深） */}
    <linearGradient id="tFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#dff0ff"/>
      <stop offset="22%" stopColor="#8dc4ec"/>
      <stop offset="42%" stopColor="#ffffff"/>
      <stop offset="58%" stopColor="#5f9fd6"/>
      <stop offset="100%" stopColor="#1b4d7d"/>
    </linearGradient>

    {/* 副标题：橙色渐变 */}
    <linearGradient id="sFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#ffe9b0"/>
      <stop offset="45%" stopColor="#ffb340"/>
      <stop offset="100%" stopColor="#c26a12"/>
    </linearGradient>

    {/* 背景：中心亮、四周暗 */}
    <radialGradient id="bgG" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stopColor="#12314f"/>
      <stop offset="45%" stopColor="#0a1a2c"/>
      <stop offset="100%" stopColor="#04080e"/>
    </radialGradient>

    {/* 衬底 */}
    <linearGradient id="subG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#4a5a6e"/>
      <stop offset="55%" stopColor="#2c3746"/>
      <stop offset="100%" stopColor="#151c26"/>
    </linearGradient>

    {/* 源漏 */}
    <linearGradient id="sdG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3f9fc4"/>
      <stop offset="45%" stopColor="#1d6288"/>
      <stop offset="100%" stopColor="#0d2f44"/>
    </linearGradient>

    {/* 栅极金属 */}
    <linearGradient id="gateG" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stopColor="#7d8fa6"/>
      <stop offset="35%" stopColor="#c9d8e8"/>
      <stop offset="65%" stopColor="#7f93aa"/>
      <stop offset="100%" stopColor="#3a4859"/>
    </linearGradient>

    {/* 沟道（暗红，表示没导通） */}
    <linearGradient id="chanG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8a3a44"/>
      <stop offset="100%" stopColor="#4a1e24"/>
    </linearGradient>

    {/* 发光球：红 */}
    <radialGradient id="gRed">
      <stop offset="0%" stopColor="#ffffff"/>
      <stop offset="18%" stopColor="#ff8a9a"/>
      <stop offset="45%" stopColor="#ff3550"/>
      <stop offset="100%" stopColor="#ff3550" stopOpacity="0"/>
    </radialGradient>

    {/* 发光球：蓝 */}
    <radialGradient id="gBlue">
      <stop offset="0%" stopColor="#ffffff"/>
      <stop offset="18%" stopColor="#a8e0ff"/>
      <stop offset="45%" stopColor="#2f9fe0"/>
      <stop offset="100%" stopColor="#2f9fe0" stopOpacity="0"/>
    </radialGradient>

    {/* 标题投影 */}
    <filter id="tShadow" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="7" floodColor="#000" floodOpacity="0.72"/>
    </filter>

    {/* 器件柔和投影 */}
    <filter id="dShadow" x="-15%" y="-15%" width="130%" height="150%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#000" floodOpacity="0.55"/>
    </filter>

    {/* 粒子外发光 */}
    <filter id="pGlow" x="-200%" y="-200%" width="500%" height="500%">
      <feGaussianBlur stdDeviation="7" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
);

/* 器件：极简三块 + 一条栅极 */
const Device: React.FC<{y: number; w: number}> = ({y, w}) => {
  const half = w / 2;
  const sdW = w * 0.26;
  const gateW = w * 0.34;
  return (
    <g filter="url(#dShadow)">
      {/* 衬底 */}
      <rect x={-half} y={y} width={w} height={w * 0.34} fill="url(#subG)"/>
      <line x1={-half} y1={y + 1} x2={half} y2={y + 1} stroke="#8fa8c4" strokeWidth={2.4} opacity="0.5"/>

      {/* 源 / 漏 */}
      <rect x={-half} y={y} width={sdW} height={w * 0.11} fill="url(#sdG)"/>
      <rect x={half - sdW} y={y} width={sdW} height={w * 0.11} fill="url(#sdG)"/>
      <line x1={-half} y1={y + 1.5} x2={-half + sdW} y2={y + 1.5} stroke="#8fd8f5" strokeWidth={2} opacity="0.55"/>
      <line x1={half - sdW} y1={y + 1.5} x2={half} y2={y + 1.5} stroke="#8fd8f5" strokeWidth={2} opacity="0.55"/>

      {/* 沟道区（暗红，未导通） */}
      <rect x={-half + sdW} y={y} width={w - 2 * sdW} height={w * 0.035} fill="url(#chanG)"/>

      {/* 栅氧 */}
      <rect x={-gateW / 2 - w * 0.02} y={y - w * 0.028} width={gateW + w * 0.04} height={w * 0.028}
        fill="#8fc4dc" opacity="0.55"/>

      {/* 栅极金属 */}
      <rect x={-gateW / 2} y={y - w * 0.085} width={gateW} height={w * 0.057} rx={3}
        fill="url(#gateG)"/>
      <rect x={-gateW / 2 + 6} y={y - w * 0.080} width={gateW - 12} height={5} rx={2.5}
        fill="#ffffff" opacity="0.45"/>
    </g>
  );
};

/* 竖版 3:4 */
export const CoverV2_34: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(f / 12);

  return (
    <AbsoluteFill style={{width: 1200, height: 1600, backgroundColor: "#04080e", overflow: "hidden"}}>
      <svg width={1200} height={1600} viewBox="0 0 1200 1600">
        <Defs/>
        <rect width="1200" height="1600" fill="url(#bgG)"/>

        {/* 顶部微光 */}
        <ellipse cx="600" cy="240" rx="560" ry="220" fill="#3a7ab8" opacity="0.10"/>
        <ellipse cx="600" cy="180" rx="360" ry="120" fill="#7fc4ff" opacity="0.06"/>

        {/* ---------- 器件（中下部） ---------- */}
        <g transform="translate(600,990)">
          <Device y={0} w={840}/>
          {/* 三个发光粒子 */}
          <circle cx={0} cy={-18} r={26} fill="url(#gRed)" filter="url(#pGlow)" transform={`scale(${pulse})`}/>
          <circle cx={-278} cy={-46} r={15} fill="url(#gBlue)" filter="url(#pGlow)"/>
          <circle cx={278} cy={-46} r={15} fill="url(#gBlue)" filter="url(#pGlow)"/>
        </g>

        {/* ---------- 标题 ---------- */}
        <g fontFamily={F}>
          {/* 主标题：MOS + 管 同行，管略小 */}
          <text x="130" y="440" fontSize="300" fontWeight="900"
            fill="url(#tFill)" stroke="#061420" strokeWidth="15" paintOrder="stroke"
            letterSpacing="-6" filter="url(#tShadow)">MOS</text>
          <text x="806" y="446" fontSize="232" fontWeight="900"
            fill="url(#tFill)" stroke="#061420" strokeWidth="13" paintOrder="stroke"
            letterSpacing="4" filter="url(#tShadow)">管</text>

          {/* 副标题：居中偏下 */}
          <text x="600" y="640" textAnchor="middle" fontSize="116" fontWeight="900"
            fill="url(#sFill)" stroke="#3d1c00" strokeWidth="9" paintOrder="stroke"
            letterSpacing="10" filter="url(#tShadow)">电压控制</text>
        </g>

        {/* ---------- 指示线 ---------- */}
        <g stroke="#6f8299" strokeWidth="2.2" strokeDasharray="7 7" opacity="0.75">
          <line x1={192} y1={1196} x2={34} y2={1300}/>
        </g>
        <circle cx="192" cy="1196" r="5" fill="#8fa8c4"/>
        <circle cx="34" cy="1300" r="4" fill="#8fa8c4"/>

        <text x="50" y="1318" fontSize="34" fill="#c9d8e8" fontFamily={F} fontWeight="700">衬底（B 体）</text>
        <text x="50" y="1356" fontSize="24" fill="#6f8299" fontFamily={F}>整块硅都是它</text>

        {/* 底部品牌条 */}
        <g fontFamily={F}>
          <rect x="72" y="1470" width="6" height="34" fill="#5ee6a8" rx="3"/>
          <text x="96" y="1498" fontSize="27" fill="#5ee6a8" letterSpacing="4">半导体基础 · 05</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* 横版 4:3 */
export const CoverV2_43: React.FC = () => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(f / 12);

  return (
    <AbsoluteFill style={{width: 1600, height: 1200, backgroundColor: "#04080e", overflow: "hidden"}}>
      <svg width={1600} height={1200} viewBox="0 0 1600 1200">
        <Defs/>
        <rect width="1600" height="1200" fill="url(#bgG)"/>
        <ellipse cx="480" cy="220" rx="520" ry="200" fill="#3a7ab8" opacity="0.10"/>

        {/* 器件：右下 */}
        <g transform="translate(1120,760)">
          <Device y={0} w={720}/>
          <circle cx={0} cy={-16} r={24} fill="url(#gRed)" filter="url(#pGlow)" transform={`scale(${pulse})`}/>
          <circle cx={-252} cy={-42} r={14} fill="url(#gBlue)" filter="url(#pGlow)"/>
          <circle cx={252} cy={-42} r={14} fill="url(#gBlue)" filter="url(#pGlow)"/>
        </g>

        {/* 标题：左上 */}
        <g fontFamily={F}>
          <text x="96" y="380" fontSize="260" fontWeight="900"
            fill="url(#tFill)" stroke="#061420" strokeWidth="14" paintOrder="stroke"
            letterSpacing="-6" filter="url(#tShadow)">MOS</text>
          <text x="686" y="404" fontSize="190" fontWeight="900"
            fill="url(#tFill)" stroke="#061420" strokeWidth="12" paintOrder="stroke"
            letterSpacing="4" filter="url(#tShadow)">管</text>
          <text x="104" y="556" fontSize="104" fontWeight="900"
            fill="url(#sFill)" stroke="#3d1c00" strokeWidth="8" paintOrder="stroke"
            letterSpacing="8" filter="url(#tShadow)">电压控制</text>
        </g>

        {/* 指示线 */}
        <g stroke="#6f8299" strokeWidth="2.2" strokeDasharray="7 7" opacity="0.7">
          <line x1="762" y1="980" x2="700" y2="1080"/>
        </g>
        <circle cx="762" cy="980" r="5" fill="#8fa8c4"/>
        <text x="712" y="1112" fontSize="29" fill="#c9d8e8" fontFamily={F} fontWeight="700">衬底（B 体）</text>

        <g fontFamily={F}>
          <rect x="110" y="1080" width="6" height="32" fill="#5ee6a8" rx="3"/>
          <text x="132" y="1106" fontSize="26" fill="#5ee6a8" letterSpacing="4">半导体基础 · 05</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

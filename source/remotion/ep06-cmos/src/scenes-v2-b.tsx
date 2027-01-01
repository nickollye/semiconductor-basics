import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {DeviceViz, CornerDevice} from "./DeviceViz";
import {Note, Meter, SP} from "./scenes-v2-a";

/* ============================================================
   06 传输特性（VTC）
   ============================================================ */
export const V06: React.FC<SP> = ({f, beats}) => {
  const X0 = 220, X1 = 1080, YB = 780, YT = 300;
  const draw = seg(f, beats[1] + 4, 46);
  const cursor = clamp((f - beats[2] - 30) / 90);

  const pts: string[] = [];
  const N = 70;
  for (let i = 0; i <= N * draw; i++) {
    const v = i / N;
    const y = 1 / (1 + Math.exp((v - 0.5) * 16));
    pts.push(`${X0 + v * (X1 - X0)},${YT + (1 - y) * (YB - YT)}`);
  }
  const cv = cursor;
  const cyv = 1 / (1 + Math.exp((cv - 0.5) * 16));
  const cx = X0 + cv * (X1 - X0);
  const cy = YT + (1 - cyv) * (YB - YT);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="06 · 传输特性" main="中间那一段，陡得几乎垂直"/>

      <g opacity={seg(f, beats[0] + 4, 14)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#7d8fa8" strokeWidth={2.6}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#7d8fa8" strokeWidth={2.6}/>
        <text x={X1 + 26} y={YB + 38} fill={PAL.dim} fontSize={22} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_IN")}</text>
        <text x={X0 - 18} y={YT - 40} fill={PAL.dim} fontSize={22} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_OUT")}</text>
        <text x={X0 - 18} y={YT + 4} fill={PAL.dim} fontSize={20} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_DD")}</text>
        <text x={X0 - 18} y={YB + 8} fill={PAL.dim} fontSize={20} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">0</text>
        <text x={X1 - 60} y={YB + 38} fill={PAL.dim} fontSize={20} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_DD")}</text>
      </g>

      {/* 四区着色 */}
      <g opacity={seg(f, beats[1] + 2, 16)}>
        <rect x={X0} y={YT} width={(X1 - X0) * 0.18} height={YB - YT} fill={PAL.ok} opacity={0.07}/>
        <rect x={X1 - (X1 - X0) * 0.18} y={YT} width={(X1 - X0) * 0.18} height={YB - YT}
          fill={PAL.bad} opacity={0.07}/>
        <text x={X0 + 96} y={YT + 42} fill={PAL.ok} fontSize={20}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">上管通</text>
        <text x={X1 - 96} y={YT + 42} fill={PAL.bad} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">下管通</text>
        <text x={(X0 + X1) / 2} y={YT + 26} fill={PAL.depl} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">两管同时通</text>
      </g>

      {pts.length > 1 && (
        <polyline points={pts.join(" ")} fill="none" stroke={PAL.ink} strokeWidth={5.4}
          filter="url(#glowS)" strokeLinecap="round"/>
      )}

      {/* 游标 + 对应器件状态 */}
      {cursor > 0.01 && cursor < 0.99 && (
        <g>
          <circle cx={cx} cy={cy} r={10} fill={PAL.depl} filter="url(#glowS)"/>
          <line x1={cx} y1={YB} x2={cx} y2={cy} stroke={PAL.depl} strokeWidth={1.8}
            strokeDasharray="6 5" opacity={0.65}/>
          <line x1={X0} y1={cy} x2={cx} y2={cy} stroke={PAL.depl} strokeWidth={1.8}
            strokeDasharray="6 5" opacity={0.65}/>
          <text x={cx + 14} y={YB - 12} fill={PAL.depl} fontSize={20} fontFamily={MONO}
            stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_IN")} =
            {(cv * 1.0).toFixed(1)}</text>
        </g>
      )}

      <CornerDevice f={f} mode="nmos" label="特性由器件决定" op={seg(f, beats[3] + 2, 16)}/>
    </g>
  );
};

/* ============================================================
   07 增益：切线斜率必须与曲线一致
   ============================================================ */
export const V07: React.FC<SP> = ({f, beats}) => {
  const X0 = 220, X1 = 1000, YB = 780, YT = 300;
  const W = X1 - X0, H = YB - YT;
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[2] + 2, 18);
  const k3 = seg(f, beats[3] + 2, 18);
  const SQ = 16;                                  // 与 V06 同一个 sigmoid 系数

  const pts: string[] = [];
  for (let i = 0; i <= 70; i++) {
    const v = i / 70;
    const y = 1 / (1 + Math.exp((v - 0.5) * SQ));
    pts.push(`${X0 + v * W},${YT + (1 - y) * H}`);
  }

  /* V_M 处：dy/dv = -SQ/4（数据坐标），屏幕 y 向下 → 屏幕斜率 = +SQ/4 * H/W
     之前写成负号，切线方向反了，和曲线交叉成大 X */
  const slope = (SQ / 4) * (H / W);
  const mx = X0 + 0.5 * W, my = YT + 0.5 * H;
  const half = 80;
  const tx1 = mx - half, ty1 = my - slope * half;
  const tx2 = mx + half, ty2 = my + slope * half;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="07 · 增益" main="斜率就是增益"/>

      <g opacity={seg(f, beats[0] + 4, 14)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#7d8fa8" strokeWidth={2.6}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#7d8fa8" strokeWidth={2.6}/>
        <text x={X0 - 18} y={YT - 20} fill={PAL.dim} fontSize={21} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_OUT")}</text>
        <text x={X1 + 18} y={YB + 36} fill={PAL.dim} fontSize={21} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_IN")}</text>
      </g>

      <polyline points={pts.join(" ")} fill="none" stroke={PAL.ink} strokeWidth={5}/>

      {/* 切线（与曲线同斜率） */}
      <g opacity={k1}>
        <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke={PAL.bad} strokeWidth={3.4}
          strokeDasharray="10 7" strokeLinecap="round"/>
        <text x={tx2 + 20} y={ty1 + 26} fill={PAL.bad} fontSize={22} fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">斜率 = −A<tspan
          baselineShift="sub" fontSize="0.68em">v</tspan></text>
      </g>

      {/* 过渡区 */}
      <g opacity={k2}>
        <line x1={X0 + 0.32 * W} y1={YB} x2={X0 + 0.32 * W} y2={YB - 46} stroke={PAL.ok} strokeWidth={3}/>
        <line x1={X0 + 0.68 * W} y1={YB} x2={X0 + 0.68 * W} y2={YB - 46} stroke={PAL.ok} strokeWidth={3}/>
        <line x1={X0 + 0.32 * W} y1={YB - 34} x2={X0 + 0.68 * W} y2={YB - 34} stroke={PAL.ok} strokeWidth={2.2}/>
        <text x={X0 + 0.5 * W} y={YB - 50} fill={PAL.ok} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">过渡区越窄，越抗干扰</text>
      </g>

      {/* 右侧结论（避开器件区） */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1080} y={330} width={560} height={180} rx={13}
          fill="rgba(20,32,50,0.82)" stroke={PAL.ok} strokeWidth={1.7}/>
        <text x={1360} y={378} fill={PAL.ok} fontSize={23} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">电源 1 V，容限约 0.4 V</text>
        <text x={1360} y={424} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">信号叠 0.3 V 毛刺，下一级仍能认对</text>
        <text x={1360} y={472} fill={PAL.depl} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">电源降到 0.5 V，容限只剩 0.2 V</text>
      </g>

      <CornerDevice f={f} mode="nmos" label="增益来自器件跨导" op={k3}/>
    </g>
  );
};

/* ============================================================
   08 动态功耗：真的电容 + 充放电
   ============================================================ */
export const V08: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const charge = clamp((f - beats[1] - 10) / 75);
  const k3 = seg(f, beats[3] + 2, 20);
  const k4 = seg(f, beats[5] + 2, 18);

  const CX = 520, CY = 560, PW = 200, GAPY = 54;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="08 · 动态功耗" main="每次翻转，都要充一次电"/>
      <Meter label="已充入" value={charge} max={1.0} unit="" k={seg(f, beats[1], 14)} color={PAL.n}/>

      {/* 电容符号（真实电路符号：两条平行板） */}
      <g opacity={Math.min(1, k1 * 2)}>
        {/* 上极板 */}
        <rect x={CX - PW / 2} y={CY - GAPY / 2 - 16} width={PW} height={18} rx={3} fill={PAL.depl}/>
        <rect x={CX - PW / 2} y={CY - GAPY / 2 - 16} width={PW} height={6} rx={3} fill="#fff" opacity={0.5}/>
        {/* 下极板 */}
        <rect x={CX - PW / 2} y={CY + GAPY / 2 - 2} width={PW} height={18} rx={3} fill="#8b95a8"/>

        {/* 引线 */}
        <line x1={CX} y1={CY - GAPY / 2 - 16} x2={CX} y2={CY - 150} stroke={PAL.depl} strokeWidth={3}/>
        <line x1={CX} y1={CY + GAPY / 2 + 16} x2={CX} y2={CY + 150} stroke="#8b95a8" strokeWidth={3}/>
        <text x={CX} y={CY - 166} fill={PAL.depl} fontSize={22} textAnchor="middle" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("V_DD")}</text>
        <text x={CX} y={CY + 186} fill={PAL.dim} fontSize={22} textAnchor="middle" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">GND</text>

        {/* 电容标注 */}
        <text x={CX - PW / 2 - 20} y={CY + 8} fill={PAL.ink} fontSize={26} textAnchor="end"
          fontFamily={MONO} stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("C_L")}</text>

        {/* 充入的电荷：从下极板跑到上极板 */}
        {Array.from({length: 12}).map((_, i) => {
          const col = i % 6, row = Math.floor(i / 6);
          const t0 = seg(f, beats[1] + 6 + i * 2.4, 56);
          const y = lerp(CY + GAPY / 2 - 8, CY - GAPY / 2 + 6, eio(t0));
          return (
            <g key={i} opacity={0.3 + 0.7 * t0}>
              <circle cx={CX - 78 + col * 31} cy={y + row * 5} r={5.4}
                fill={PAL.n} filter="url(#glowS)"/>
            </g>
          );
        })}
      </g>

      {/* 能量去向（右上） */}
      <g opacity={Math.min(1, k3 * 2)}>
        <text x={1000} y={320} fill={PAL.ink} fontSize={22}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">
          这份能量去哪了
        </text>
        <rect x={1000} y={348} width={520} height={58} rx={7} fill="none"
          stroke="#7d8fa8" strokeWidth={1.8}/>
        <rect x={1000} y={348} width={260 * eo(k3)} height={58} rx={7} fill={PAL.n} opacity={0.8}/>
        <rect x={1000 + 260 * eo(k3)} y={348} width={260 * eo(k3)} height={58} rx={7}
          fill={PAL.bad} opacity={0.8}/>
        <text x={1130} y={386} fill="#fff" fontSize={21} textAnchor="middle" fontWeight={700}
          stroke="#0a1420" strokeWidth={5} paintOrder="stroke">存进电容</text>
        <text x={1390} y={386} fill="#fff" fontSize={21} textAnchor="middle" fontWeight={700}
          stroke="#0a1420" strokeWidth={5} paintOrder="stroke">管上发热</text>
        <text x={1260} y={442} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">各占一半</text>
      </g>

      {/* 公式：带参数高亮 */}
      <g opacity={Math.min(1, k4 * 2)} fontFamily={MONO}>
        <rect x={1000} y={490} width={520} height={112} rx={12}
          fill="rgba(20,32,50,0.85)" stroke="rgba(120,170,230,0.42)" strokeWidth={1.8}/>
        <text x={1260} y={548} fontSize={30} textAnchor="middle" fill={PAL.ink}>
          P = α · C · V² · f
        </text>
      </g>

      <CornerDevice f={f} mode="nmos" label="翻转就是充放电" op={seg(f, beats[4] + 2, 16)}/>
    </g>
  );
};

/* ============================================================
   09 漏电
   ============================================================ */
export const V09: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 16);
  const k3 = seg(f, beats[3] + 2, 18);

  const data = [
    {label: "0.35 μm", dyn: 0.90, sc: 0.08, leak: 0.02},
    {label: "90 nm", dyn: 0.60, sc: 0.10, leak: 0.30},
    {label: "28 nm", dyn: 0.50, sc: 0.08, leak: 0.42},
    {label: "7 nm 以下", dyn: 0.55, sc: 0.05, leak: 0.40},
  ];
  const BX = 200, BW = 150, BY = 760, BH = 400;

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="09 · 漏电" main="静态功耗，从可忽略变成一半"/>

      <g opacity={Math.min(1, k1 * 2)}>
        <line x1={BX - 40} y1={BY} x2={BX + 4 * BW + 60} y2={BY} stroke="#7d8fa8" strokeWidth={2.4}/>
        <line x1={BX - 40} y1={BY} x2={BX - 40} y2={BY - BH - 30} stroke="#7d8fa8" strokeWidth={2.4}/>
        <text x={BX - 52} y={BY - BH - 34} fill={PAL.dim} fontSize={20} textAnchor="end"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">占比</text>
      </g>

      {data.map((d, i) => {
        const k = seg(f, beats[1] + i * 8, 26);
        if (k <= 0) return null;
        const x = BX + i * BW + 16;
        const grow = eo(k);
        const hDyn = d.dyn * BH * grow, hSc = d.sc * BH * grow, hLk = d.leak * BH * grow;
        return (
          <g key={i}>
            <rect x={x} y={BY - hDyn} width={BW - 46} height={hDyn} fill={PAL.n} opacity={0.88} rx={3}/>
            <rect x={x} y={BY - hDyn - hSc} width={BW - 46} height={hSc} fill={PAL.depl} opacity={0.9}/>
            <rect x={x} y={BY - hDyn - hSc - hLk} width={BW - 46} height={hLk}
              fill={PAL.bad} opacity={0.95} rx={3}/>
            <text x={x + (BW - 46) / 2} y={BY + 32} fill={PAL.dim} fontSize={20} textAnchor="middle"
              stroke="#060910" strokeWidth={5} paintOrder="stroke">{d.label}</text>
            {d.leak > 0.1 && k > 0.85 && (
              <text x={x + (BW - 46) / 2} y={BY - hDyn - hSc - hLk - 14}
                fill={PAL.bad} fontSize={22} textAnchor="middle" fontWeight={700}
                stroke="#060910" strokeWidth={5} paintOrder="stroke">
                {Math.round(d.leak * 100)}%
              </text>
            )}
          </g>
        );
      })}

      {/* 图例 */}
      <g opacity={Math.min(1, k1 * 2)} fontFamily={F} fontSize={20}>
        <rect x={200} y={822} width={20} height={13} fill={PAL.n}/>
        <text x={230} y={835} fill={PAL.dim} stroke="#060910" strokeWidth={5} paintOrder="stroke">动态</text>
        <rect x={330} y={822} width={20} height={13} fill={PAL.depl}/>
        <text x={360} y={835} fill={PAL.dim} stroke="#060910" strokeWidth={5} paintOrder="stroke">短路</text>
        <rect x={460} y={822} width={20} height={13} fill={PAL.bad}/>
        <text x={490} y={835} fill={PAL.dim} stroke="#060910" strokeWidth={5} paintOrder="stroke">漏电</text>
      </g>

      {/* 右侧：漏电路径示意 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1000} y={330} width={590} height={230} rx={13}
          fill="rgba(20,32,50,0.8)" stroke={PAL.bad} strokeWidth={1.7}/>
        <text x={1295} y={372} fill={PAL.bad} fontSize={22} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">关着也漏：亚阈值电流</text>
        <text x={1295} y={416} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">栅压不够，沟道里还有少量载流子</text>
        <text x={1295} y={456} fill={PAL.dim} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">阈值每降 100 mV，漏电涨十倍</text>
        <text x={1295} y={510} fill={PAL.ok} fontSize={20} textAnchor="middle"
          stroke="#060910" strokeWidth={5} paintOrder="stroke">对策：电源门控 / 体偏置 / 多阈值</text>
      </g>

      <CornerDevice f={f} mode="nmos" label="关断仍有电流" op={seg(f, beats[2] + 2, 16)}/>
    </g>
  );
};

/* ============================================================
   10 延迟：真 RC 电路 + 扇出
   ============================================================ */
export const V10: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[0] + 4, 18);
  const k2 = seg(f, beats[1] + 2, 18);
  const k3 = seg(f, beats[2] + 2, 18);
  const k4 = seg(f, beats[4] + 2, 18);

  /* RC 电路：驱动管的电阻 + 负载电容 */
  const RX = 420, RY = 400;
  const charge = clamp((f - beats[2] - 10) / 80);

  return (
    <g>
      <Title op={seg(f, beats[0], 16)} kicker="10 · 延迟" main="驱动电阻 × 负载电容"/>

      {/* ===== RC 电路图（占左半屏） ===== */}
      <g opacity={Math.min(1, k1 * 2)}>
        {/* 输入节点 */}
        <line x1={180} y1={RY} x2={RX - 60} y2={RY} stroke={PAL.ink} strokeWidth={3.4}/>
        <text x={168} y={RY + 8} fill={PAL.ink} fontSize={22} textAnchor="end" fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">IN</text>

        {/* 电阻（锯齿） */}
        <g transform={`translate(${RX},${RY})`}>
          <path d="M0,0 l14,-22 l14,44 l14,-44 l14,44 l14,-44 l14,44 l14,-22 l0,0"
            fill="none" stroke={PAL.depl} strokeWidth={3.4} strokeLinejoin="round"/>
        </g>
        <text x={RX + 50} y={RY - 44} fill={PAL.depl} fontSize={22} textAnchor="middle"
          fontFamily={MONO} stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("R_eq")}</text>

        {/* 连线到电容 */}
        <line x1={RX + 106} y1={RY} x2={760} y2={RY} stroke={PAL.ink} strokeWidth={3.4}/>
        <line x1={760} y1={RY} x2={760} y2={520} stroke={PAL.ink} strokeWidth={3.4}/>

        {/* 电容（两条平行板） */}
        <rect x={700} y={520} width={120} height={16} rx={3} fill={PAL.depl}/>
        <rect x={700} y={574} width={120} height={16} rx={3} fill="#8b95a8"/>
        <line x1={760} y1={590} x2={760} y2={700} stroke="#8b95a8" strokeWidth={3.4}/>
        <line x1={700} y1={700} x2={820} y2={700} stroke="#8b95a8" strokeWidth={3.4}/>
        <text x={836} y={562} fill={PAL.ink} fontSize={24} fontFamily={MONO}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">{subText("C_L")}</text>

        {/* 充入电容的电荷 */}
        {Array.from({length: 10}).map((_, i) => {
          const t0 = seg(f, beats[2] + 8 + i * 3, 60);
          const x = lerp(RX + 110, 760, eio(t0));
          return (
            <circle key={i} cx={x} cy={RY} r={5}
              fill={PAL.n} opacity={0.35 + 0.65 * t0} filter="url(#glowS)"/>
          );
        })}

        {/* 电压波形（充到 63%） */}
        <g opacity={k2}>
          <text x={900} y={392} fill={PAL.dim} fontSize={20}
            stroke="#060910" strokeWidth={5} paintOrder="stroke">电容电压</text>
          <line x1={900} y1={680} x2={1180} y2={680} stroke="#7d8fa8" strokeWidth={2}/>
          <line x1={900} y1={680} x2={900} y2={420} stroke="#7d8fa8" strokeWidth={2}/>
          <path d={`M900,680 Q960,${680 - 120 * eo(charge)} 1010,${680 - 210 * eo(charge)} Q1060,${680 - 250 * eo(charge)} 1180,${680 - 256 * eo(charge)}`}
            fill="none" stroke={PAL.ok} strokeWidth={3.4}/>
          {/* 63% 虚线 */}
          <line x1={900} y1={680 - 0.63 * 256} x2={1180} y2={680 - 0.63 * 256}
            stroke={PAL.depl} strokeWidth={1.6} strokeDasharray="6 5" opacity={0.7}/>
          <text x={1188} y={680 - 0.63 * 256 + 6} fill={PAL.depl} fontSize={20} fontFamily={MONO}
            stroke="#060910" strokeWidth={4} paintOrder="stroke">63%</text>
        </g>
      </g>

      {/* ===== 公式（右上） ===== */}
      <g opacity={Math.min(1, k3 * 2)} fontFamily={MONO}>
        <rect x={1000} y={250} width={590} height={96} rx={12}
          fill="rgba(20,32,50,0.85)" stroke="rgba(120,170,230,0.42)" strokeWidth={1.8}/>
        <text x={1295} y={310} fill={PAL.ink} fontSize={30} textAnchor="middle">
          t<tspan baselineShift="sub" fontSize="0.66em">p</tspan>
          {" = 0.69 · R"}
          <tspan baselineShift="sub" fontSize="0.66em">eq</tspan>
          {" · C"}
          <tspan baselineShift="sub" fontSize="0.66em">L</tspan>
        </text>
      </g>

      {/* ===== 扇出（右下，避开器件） ===== */}
      <g opacity={Math.min(1, k4 * 2)}>
        <text x={1330} y={430} fill={PAL.ink} fontSize={21}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">扇出越大，越慢</text>
        <rect x={1330} y={450} width={130} height={52} rx={6} fill="rgba(255,209,102,0.14)"
          stroke={PAL.depl} strokeWidth={2}/>
        <text x={1395} y={484} fill={PAL.depl} fontSize={20} textAnchor="middle" fontWeight={700}
          stroke="#060910" strokeWidth={5} paintOrder="stroke">驱动门</text>
        {[0, 1, 2].map((i) => {
          const y = 450 + i * 50;
          const kk = seg(f, beats[4] + 6 + i * 5, 14);
          if (kk <= 0) return null;
          return (
            <g key={i} opacity={kk}>
              <line x1={1460} y1={476} x2={1510} y2={y + 22} stroke="#5a6a80" strokeWidth={2.4}/>
              <rect x={1510} y={y} width={104} height={42} rx={5}
                fill="rgba(94,230,168,0.12)" stroke={PAL.ok} strokeWidth={1.6}/>
              <text x={1562} y={y + 27} fill={PAL.ok} fontSize={20} textAnchor="middle"
                stroke="#060910" strokeWidth={4} paintOrder="stroke">负载 {i + 1}</text>
            </g>
          );
        })}
      </g>

      <CornerDevice f={f} mode="nmos" label="管子就是那个电阻" op={seg(f, beats[3] + 2, 16)}/>
    </g>
  );
};

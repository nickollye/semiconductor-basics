import React from "react";
import {PAL, F, MONO, Title, subText} from "./renderer/world";
import {DeviceMini} from "./DeviceMini";
import {clamp, eo, eio, pop, seg, lerp} from "./motion";
import {SP, Meter, Note, Stage, Z} from "./scenes-a";

/* ============================================================
   06 传输特性（VTC）
   ============================================================ */
export const P06: React.FC<SP> = ({f, beats}) => {
  const X0 = 240, X1 = 1080, YB = 780, YT = 300;
  const draw = seg(f, beats[1] + 4, 46);
  const cursor = seg(f, beats[3] + 2, 90);

  /* VTC：两端平、中间陡 */
  const pts: string[] = [];
  const N = 60;
  for (let i = 0; i <= N * draw; i++) {
    const v = i / N;
    const y = 1 / (1 + Math.exp((v - 0.5) * 22));   // sigmoid 反向
    pts.push(`${X0 + v * (X1 - X0)},${YT + (1 - y) * (YB - YT)}`);
  }
  const cx = X0 + cursor * (X1 - X0);
  const cyv = 1 / (1 + Math.exp((cursor - 0.5) * 22));
  const cy = YT + (1 - cyv) * (YB - YT);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="06 · 传输特性" main="中间那一段，陡得几乎垂直"/>

      {/* 坐标轴 */}
      <g opacity={seg(f, beats[0] + 4, 12)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#6b7d9c" strokeWidth={2.4}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#6b7d9c" strokeWidth={2.4}/>
        <text x={X1 + 20} y={YB + 34} fill={PAL.dim} fontSize={23} fontFamily={MONO}>{subText("V_IN")}</text>
        <text x={X0 - 20} y={YT - 30} fill={PAL.dim} fontSize={23} textAnchor="end" fontFamily={MONO}>{subText("V_OUT")}</text>
        <text x={X0 - 20} y={YT + 26} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={MONO}>{subText("V_DD")}</text>
        <text x={X0 - 20} y={YB + 6} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={MONO}>0</text>
        <text x={X1 - 10} y={YB + 34} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={MONO}>{subText("V_DD")}</text>
      </g>

      {/* 四区色带 */}
      <g opacity={seg(f, beats[1] + 2, 14)}>
        <rect x={X0} y={YT} width={(X1 - X0) * 0.16} height={YB - YT} fill={PAL.ok} opacity={0.06}/>
        <rect x={X1 - (X1 - X0) * 0.16} y={YT} width={(X1 - X0) * 0.16} height={YB - YT} fill={PAL.bad} opacity={0.06}/>
        <text x={X0 + 90} y={YT + 40} fill={PAL.ok} fontSize={21} textAnchor="middle">PMOS 导通</text>
        <text x={X1 - 90} y={YT + 40} fill={PAL.bad} fontSize={21} textAnchor="middle">NMOS 导通</text>
        <text x={(X0 + X1) / 2} y={YT + 30} fill={PAL.depl} fontSize={21} textAnchor="middle">两管同时导通</text>
      </g>

      {/* 曲线 */}
      {pts.length > 1 && (
        <polyline points={pts.join(" ")} fill="none" stroke={PAL.ink} strokeWidth={5}
          filter="url(#glowS)" strokeLinecap="round"/>
      )}

      {/* 游标 */}
      {cursor > 0 && cursor < 1 && (
        <g>
          <circle cx={cx} cy={cy} r={9} fill={PAL.depl} filter="url(#glowS)"/>
          <line x1={cx} y1={YB} x2={cx} y2={cy} stroke={PAL.depl} strokeWidth={1.6} strokeDasharray="5 5" opacity={0.6}/>
          <line x1={X0} y1={cy} x2={cx} y2={cy} stroke={PAL.depl} strokeWidth={1.6} strokeDasharray="5 5" opacity={0.6}/>
        </g>
      )}

      {/* V_M 标注 */}
      <g opacity={seg(f, beats[4] + 2, 16)}>
        <line x1={(X0 + X1) / 2} y1={YB} x2={(X0 + X1) / 2} y2={YT + (YB - YT) / 2}
          stroke={PAL.depl} strokeWidth={1.8} strokeDasharray="6 5"/>
        <text x={(X0 + X1) / 2 + 12} y={YB + 30} fill={PAL.depl} fontSize={21} fontFamily={MONO}>{subText("V_M")}</text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="转移特性"/>
    </g>
  );
};

/* ============================================================
   07 增益与噪声容限
   ============================================================ */
export const P07: React.FC<SP> = ({f, beats}) => {
  const X0 = 240, X1 = 1000, YB = 760, YT = 300;
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[3] + 2, 18);
  const k3 = seg(f, beats[4] + 2, 18);

  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const v = i / 60;
    const y = 1 / (1 + Math.exp((v - 0.5) * 22));
    pts.push(`${X0 + v * (X1 - X0)},${YT + (1 - y) * (YB - YT)}`);
  }

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="07 · 增益" main="斜率就是增益，越陡越抗干扰"/>

      <g opacity={seg(f, beats[0] + 4, 12)}>
        <line x1={X0} y1={YB} x2={X1} y2={YB} stroke="#6b7d9c" strokeWidth={2.4}/>
        <line x1={X0} y1={YB} x2={X0} y2={YT} stroke="#6b7d9c" strokeWidth={2.4}/>
        <text x={X0 - 14} y={YT - 14} fill={PAL.dim} fontSize={22} textAnchor="end" fontFamily={MONO}>{subText("V_OUT")}</text>
        <text x={X1 + 16} y={YB + 8} fill={PAL.dim} fontSize={22} fontFamily={MONO}>{subText("V_IN")}</text>
      </g>

      <polyline points={pts.join(" ")} fill="none" stroke={PAL.ink} strokeWidth={4.5}/>

      {/* 切线 */}
      <g opacity={k1}>
        {/* 切线：斜率 = -5.5（归一化）→ 屏幕上 dy/dx = -5.5*(H/W) */}
        <line x1={X0 + (X1 - X0) * 0.415} y1={YT + (YB - YT) * 0.77}
          x2={X0 + (X1 - X0) * 0.585} y2={YT + (YB - YT) * 0.23}
          stroke={PAL.bad} strokeWidth={3} strokeDasharray="9 6"/>
        <text x={X0 + (X1 - X0) * 0.68} y={YT + (YB - YT) * 0.16} fill={PAL.bad} fontSize={22}>斜率 = −{subText("A_v")}</text>
      </g>

      {/* 噪声容限区间 */}
      <g opacity={k2}>
        <line x1={X0 + (X1 - X0) * 0.30} y1={YB} x2={X0 + (X1 - X0) * 0.30} y2={YB - 40}
          stroke={PAL.ok} strokeWidth={2.4}/>
        <line x1={X0 + (X1 - X0) * 0.70} y1={YB} x2={X0 + (X1 - X0) * 0.70} y2={YB - 40}
          stroke={PAL.ok} strokeWidth={2.4}/>
        <line x1={X0 + (X1 - X0) * 0.30} y1={YB - 28} x2={X0 + (X1 - X0) * 0.70} y2={YB - 28}
          stroke={PAL.ok} strokeWidth={2}/>
        <text x={(X0 + X1) / 2} y={YB - 44} fill={PAL.ok} fontSize={21} textAnchor="middle">{subText("V_IL")} ～ {subText("V_IH")}（过渡区）</text>
      </g>

      {/* 右侧结论 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1100} y={360} width={640} height={200} rx={12}
          fill="rgba(94,230,168,0.07)" stroke={PAL.ok} strokeWidth={1.6}/>
        <text x={1420} y={410} fill={PAL.ok} fontSize={24} textAnchor="middle" fontWeight={700}>
          电源 1 V 时，容限约 0.4 V
        </text>
        <text x={1420} y={456} fill={PAL.dim} fontSize={21} textAnchor="middle">
          信号叠 0.3 V 毛刺，下一级还能认对
        </text>
        <text x={1420} y={510} fill={PAL.depl} fontSize={20} textAnchor="middle">
          电源降到 0.5 V，容限只剩 0.2 V
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="增益"/>
    </g>
  );
};

/* ============================================================
   08 动态功耗
   ============================================================ */
export const P08: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[3] + 2, 20);
  const k3 = seg(f, beats[5] + 2, 18);

  /* 电容：极板 + 充入的电子 */
  const charge = clamp((f - beats[2] - 10) / 60);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="08 · 动态功耗" main="每次翻转，都要充一次电"/>
      <Meter label="E / 次" value={1.0 * charge} max={1.2} unit="·CV²" k={seg(f, beats[1], 14)} x={1720}/>

      {/* 电容 + 充电 */}
      <g opacity={Math.min(1, k1 * 2)} transform="translate(600,580)">
        {/* 上极板 */}
        <rect x={-150} y={-90} width={300} height={16} rx={4} fill={PAL.depl}/>
        <rect x={-150} y={-90} width={300} height={5} rx={2.5} fill="#fff" opacity={0.5}/>
        {/* 下极板 */}
        <rect x={-150} y={70} width={300} height={16} rx={4} fill="#8b95a8"/>
        {/* 引线 */}
        <line x1={0} y1={-90} x2={0} y2={-160} stroke={PAL.depl} strokeWidth={2.6}/>
        <line x1={0} y1={86} x2={0} y2={160} stroke="#8b95a8" strokeWidth={2.6}/>
        <text x={0} y={-176} fill={PAL.depl} fontSize={20} textAnchor="middle" fontFamily={MONO}>{subText("V_DD")}</text>
        <text x={0} y={186} fill={PAL.dim} fontSize={20} textAnchor="middle" fontFamily={MONO}>GND</text>
        <text x={-170} y={0} fill={PAL.dim} fontSize={22} textAnchor="end">{subText("C_L")}</text>

        {/* 充入的电子（跑到上极板） */}
        {Array.from({length: 14}).map((_, i) => {
          const col = i % 7, row = Math.floor(i / 7);
          const t0 = seg(f, beats[2] + 6 + i * 2, 44);
          const y = lerp(60, -74, eio(t0));
          return (
            <g key={i} opacity={0.35 + 0.65 * t0}>
              <circle cx={-114 + col * 38} cy={y + row * 6} r={5} fill={PAL.n} filter="url(#glowS)"/>
            </g>
          );
        })}
      </g>

      {/* 能量分配 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <text x={1240} y={420} fill={PAL.ink} fontSize={23} textAnchor="middle">这 CV² 的能量去哪了</text>
        {/* 条形：一半存、一半热 */}
        <rect x={1020} y={450} width={440} height={54} rx={6} fill="none" stroke={PAL.dim} strokeWidth={1.4}/>
        <rect x={1020} y={450} width={220 * eo(k2)} height={54} rx={6} fill={PAL.n} opacity={0.75}/>
        <rect x={1020 + 220 * eo(k2)} y={450} width={220 * eo(k2)} height={54} rx={6} fill={PAL.bad} opacity={0.75}/>
        <text x={1130} y={486} fill="#ffffff" fontSize={20} textAnchor="middle" fontWeight={700}>存进电容</text>
        <text x={1350} y={486} fill="#ffffff" fontSize={20} textAnchor="middle" fontWeight={700}>管上发热</text>
        <text x={1240} y={534} fill={PAL.dim} fontSize={20} textAnchor="middle">各占一半</text>
      </g>

      {/* 公式 */}
      <g opacity={Math.min(1, k3 * 2)} fontFamily={MONO}>
        <rect x={1020} y={600} width={460} height={104} rx={10}
          fill="rgba(255,255,255,0.05)" stroke="rgba(120,170,230,0.3)" strokeWidth={1.4}/>
        <text x={1250} y={648} fill={PAL.depl} fontSize={28} textAnchor="middle">P = α · C · V² · f</text>
        <text x={1250} y={684} fill={PAL.dim} fontSize={18} textAnchor="middle">α 活动因子</text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="动态功耗"/>
    </g>
  );
};

/* ============================================================
   09 漏电
   ============================================================ */
export const P09: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[3] + 2, 20);
  const k3 = seg(f, beats[4] + 2, 18);

  const data = [
    {label: "0.35 μm", dyn: 0.90, sc: 0.08, leak: 0.02},
    {label: "90 nm", dyn: 0.60, sc: 0.10, leak: 0.30},
    {label: "28 nm", dyn: 0.50, sc: 0.08, leak: 0.42},
    {label: "7 nm 以下", dyn: 0.55, sc: 0.05, leak: 0.40},
  ];
  const BX = 200, BW = 130, BY = 760, BH = 480;

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="09 · 漏电" main="静态功耗，从可忽略变成一半"/>

      <g opacity={seg(f, beats[0] + 4, 12)}>
        <line x1={BX - 40} y1={BY} x2={BX + 4 * BW + 60} y2={BY} stroke="#6b7d9c" strokeWidth={2.2}/>
        <line x1={BX - 40} y1={BY} x2={BX - 40} y2={BY - BH - 30} stroke="#6b7d9c" strokeWidth={2.2}/>
        <text x={BX - 50} y={BY - BH - 34} fill={PAL.dim} fontSize={20} textAnchor="end">占比</text>
      </g>

      {data.map((d, i) => {
        const k = seg(f, beats[i >= 3 ? 4 : 2] + i * 4, 26);
        if (k <= 0) return null;
        const x = BX + i * BW + 20;
        const hDyn = d.dyn * BH, hSc = d.sc * BH, hLk = d.leak * BH;
        const grow = eo(k);
        return (
          <g key={i}>
            {/* 动态（下） */}
            <rect x={x} y={BY - hDyn * grow} width={BW - 44} height={hDyn * grow}
              fill={PAL.n} opacity={0.85} rx={3}/>
            {/* 短路（中） */}
            <rect x={x} y={BY - (hDyn + hSc) * grow} width={BW - 44} height={hSc * grow}
              fill={PAL.depl} opacity={0.85}/>
            {/* 漏电（上） */}
            <rect x={x} y={BY - (hDyn + hSc + hLk) * grow} width={BW - 44} height={hLk * grow}
              fill={PAL.bad} opacity={0.9} rx={3}/>
            <text x={x + (BW - 44) / 2} y={BY + 30} fill={PAL.dim} fontSize={20} textAnchor="middle">
              {d.label}
            </text>
            {i >= 1 && k > 0.8 && (
              <text x={x + (BW - 44) / 2} y={BY - (hDyn + hSc + hLk) * grow - 14}
                fill={PAL.bad} fontSize={22} textAnchor="middle" fontWeight={700}>
                {Math.round(d.leak * 100)}%
              </text>
            )}
          </g>
        );
      })}

      {/* 图例 */}
      <g opacity={Math.min(1, k1 * 2)} fontFamily={F} fontSize={20}>
        <rect x={200} y={820} width={18} height={12} fill={PAL.n}/>
        <text x={228} y={832} fill={PAL.dim}>动态</text>
        <rect x={310} y={820} width={18} height={12} fill={PAL.depl}/>
        <text x={338} y={832} fill={PAL.dim}>短路</text>
        <rect x={420} y={820} width={18} height={12} fill={PAL.bad}/>
        <text x={448} y={832} fill={PAL.dim}>漏电（静态）</text>
      </g>

      {/* 右侧说明 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <rect x={1080} y={380} width={680} height={260} rx={12}
          fill="rgba(255,59,48,0.07)" stroke={PAL.bad} strokeWidth={1.5}/>
        <text x={1420} y={430} fill={PAL.bad} fontSize={23} textAnchor="middle" fontWeight={700}>
          主要来源：亚阈值漏电
        </text>
        <text x={1420} y={478} fill={PAL.dim} fontSize={21} textAnchor="middle">
          栅压不够时，沟道里还有一点载流子
        </text>
        <text x={1420} y={530} fill={PAL.dim} fontSize={21} textAnchor="middle">
          阈值每降 100 mV，漏电涨十倍
        </text>
        <text x={1420} y={590} fill={PAL.ok} fontSize={20} textAnchor="middle">
          对策：电源门控 · 体偏置 · 多阈值
        </text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-off" label="漏电"/>
    </g>
  );
};

/* ============================================================
   10 延迟与扇出
   ============================================================ */
export const P10: React.FC<SP> = ({f, beats}) => {
  const k1 = seg(f, beats[1] + 2, 18);
  const k2 = seg(f, beats[3] + 2, 20);
  const k3 = seg(f, beats[4] + 2, 18);

  return (
    <g>
      <Title op={seg(f, beats[0], 14)} kicker="10 · 延迟" main="扇出越大，越慢"/>

      {/* RC 公式 */}
      <g opacity={Math.min(1, k1 * 2)}>
        <rect x={200} y={300} width={620} height={104} rx={10}
          fill="rgba(255,255,255,0.05)" stroke="rgba(120,170,230,0.3)" strokeWidth={1.4}/>
        <text x={510} y={348} fill={PAL.depl} fontSize={28} textAnchor="middle" fontFamily={MONO}>{subText("t_p")} = 0.69 · {subText("R_eq")} · {subText("C_L")}</text>
        <text x={510} y={384} fill={PAL.dim} fontSize={18} textAnchor="middle">一阶 RC 近似</text>
      </g>

      {/* 扇出树 */}
      <g opacity={Math.min(1, k2 * 2)}>
        <rect x={200} y={460} width={180} height={96} rx={8}
          fill="rgba(255,209,102,0.10)" stroke={PAL.depl} strokeWidth={2}/>
        <text x={290} y={502} fill={PAL.depl} fontSize={22} textAnchor="middle" fontWeight={700}>驱动门</text>
        <text x={290} y={532} fill={PAL.dim} fontSize={18} textAnchor="middle">{subText("R_eq")} 固定</text>

        {[0, 1, 2, 3].map((i) => {
          const y = 470 + i * 62;
          const kk = seg(f, beats[3] + 6 + i * 6, 16);
          if (kk <= 0) return null;
          return (
            <g key={i} opacity={kk}>
              <line x1={380} y1={508} x2={470} y2={y + 26} stroke="#4a5563" strokeWidth={2.2}/>
              <rect x={470} y={y} width={150} height={52} rx={6}
                fill="rgba(94,230,168,0.08)" stroke={PAL.ok} strokeWidth={1.4}/>
              <text x={545} y={y + 32} fill={PAL.ok} fontSize={18} textAnchor="middle">负载 {i + 1}</text>
            </g>
          );
        })}
        <text x={545} y={760} fill={PAL.dim} fontSize={19} textAnchor="middle">{subText("C_L")} ≈ N · {subText("C_in")} + {subText("C_wire")}</text>
      </g>

      {/* 延迟曲线 */}
      <g opacity={Math.min(1, k3 * 2)}>
        <text x={1420} y={360} fill={PAL.ink} fontSize={22} textAnchor="middle">延迟随扇出线性增长</text>
        <line x1={1120} y1={640} x2={1620} y2={640} stroke="#6b7d9c" strokeWidth={2}/>
        <line x1={1120} y1={640} x2={1120} y2={420} stroke="#6b7d9c" strokeWidth={2}/>
        <polyline points="1120,620 1240,570 1360,520 1480,470 1600,428"
          fill="none" stroke={PAL.bad} strokeWidth={3.4} strokeDasharray={800}
          strokeDashoffset={800 * (1 - eo(k3))}/>
        <text x={1380} y={672} fill={PAL.dim} fontSize={19} textAnchor="middle" fontFamily={MONO}>扇出 N</text>
        <text x={1108} y={412} fill={PAL.dim} fontSize={19} textAnchor="end" fontFamily={MONO}>{subText("t_p")}</text>
      </g>
      <DeviceMini f={f} x={1640} y={700} s={0.92} mode="nmos-on" label="延迟"/>
    </g>
  );
};

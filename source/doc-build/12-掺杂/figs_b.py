# -*- coding: utf-8 -*-
"""fig11/13/14/15 —— 第 12 章《掺杂》纯 SVG 图（下）。"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

OUT = os.path.join(os.path.dirname(__file__), "figs")
os.makedirs(OUT, exist_ok=True)

def save(no, o):
    s = "".join(o) + "\n</svg>\n"
    open(os.path.join(OUT, "fig%02d.svg" % no), "w", encoding="utf-8").write(s)
    print("fig%02d ok  %d chars" % (no, len(s)))

def card(o, x, y, w, h, fill="#ffffff", stroke="#dbe4ef", sw=1.2, rx=12):
    o.append(R(x, y, w, h, fill, stroke, sw, rx))

def lg(v, a, b, p0, p1):
    return p0 + (p1 - p0) * math.log(v / a) / math.log(b / a)

def lin(v, a, b, p0, p1):
    return p0 + (p1 - p0) * (v - a) / (b - a)

# ============================================================
# fig11 · 沟道效应与四种抑制手段
# ============================================================
def fig11():
    W, H = 1200, 575
    o = [svg_open(W, H), bg(W, H), defs_common("f11")]
    o.append(T(40, 44, "沟道效应：0° 注入为什么会长出一条「深尾」，以及四招怎么把它压下去", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "（100）硅的法线就是 ⟨100⟩ 沟道方向：离子顺着开放的六边形通道走，几乎不碰原子核 → 剖面出现比 Rp 深数倍的尾巴，结深失控。", 12.5, "#64748b"))

    px, py, pw, ph = 40, 100, 650, 400
    card(o, px, py, pw, ph)
    o.append(T(px + 22, py + 30, "SIMS 剖面示意（P⁺ 30 keV，对数浓度）：0° / 7° / 7°+PAI", 12.5, "#1f2937", weight="700"))
    gx0, gx1, gy0, gy1 = px + 66, px + pw - 24, py + 62, py + ph - 54
    o.append(L(gx0, gy1, gx1, gy1, "#94a3b8", 1.3)); o.append(L(gx0, gy0, gx0, gy1, "#94a3b8", 1.3))
    for x in range(0, 451, 50):
        xx = lin(x, 0, 450, gx0, gx1)
        o.append(L(xx, gy1, xx, gy1 + 5, "#94a3b8", 1))
        o.append(T(xx, gy1 + 19, str(x), 10.5, "#64748b", "middle"))
    o.append(T((gx0 + gx1) / 2, gy1 + 38, "深度 x（nm）", 11.5, "#64748b", "middle", "600"))
    for e in range(15, 22):
        yy = lin(e, 15, 21, gy1, gy0)
        o.append(L(gx0, yy, gx1, yy, "#eef2f7", 1))
        if e % 2 == 1:
            o.append(T(gx0 - 6, yy + 4, "10^%d" % e, 10, "#94a3b8", "end"))
    o.append(T(gx0 - 44, (gy0 + gy1) / 2, "浓度（cm⁻³）", 11, "#64748b", "middle", "600", 'transform="rotate(-90 %d %d)"' % (gx0 - 44, (gy0 + gy1) / 2)))

    Rp, sig = 47.0, 17.0
    Np = 3.0e19
    def curve(kind):
        pts = []
        for i in range(0, 451):
            x = i * 1.0
            main = Np * math.exp(-((x - Rp) ** 2) / (2 * sig * sig))
            if kind == "0":
                tail = 2.0e18 * math.exp(-max(0.0, x - Rp) / 95.0) * (1 - math.exp(-max(0.0, x - 12) / 30.0))
                c = main + tail
            elif kind == "7":
                tail = 3.0e16 * math.exp(-max(0.0, x - Rp) / 45.0)
                c = main + tail
            else:  # PAI: 箱形 + 陡边
                c = Np * 0.92 * (1 - 0.5 * (1 + math.erf((x - 62.0) / 9.0))) * (1 if x > 3 else 0.2) + 2.0e16 * math.exp(-max(0.0, x - 60) / 18.0)
            if c < 3e14:
                if pts: break
                continue
            pts.append((lin(x, 0, 450, gx0, gx1), lin(math.log10(c), 15, 21, gy1, gy0)))
        return pts
    d0 = "M" + " L".join("%.1f,%.1f" % p for p in curve("0"))
    o.append(f'<path d="{d0}" fill="none" stroke="#b0473f" stroke-width="2.6" stroke-dasharray="7,4"/>\n')
    d7 = "M" + " L".join("%.1f,%.1f" % p for p in curve("7"))
    o.append(f'<path d="{d7}" fill="none" stroke="#3b6ea5" stroke-width="2.8"/>\n')
    dp = "M" + " L".join("%.1f,%.1f" % p for p in curve("pai"))
    o.append(f'<path d="{dp}" fill="none" stroke="#0f766e" stroke-width="2.8"/>\n')

    # legend
    lx, ly = gx1 - 250, gy0 + 8
    o.append(R(lx, ly, 246, 68, "#ffffff", "#dbe4ef", 1, 8, 'fill-opacity="0.95"'))
    for i, (col, nm, dash) in enumerate([("#b0473f", "0°：主峰 + 深尾（沟道）", True), ("#3b6ea5", "7°：尾短了，但没根除", False), ("#0f766e", "7° + PAI：浅、方、无尾", False)]):
        yy = ly + 17 + i * 19
        if dash:
            o.append(L(lx + 10, yy - 4, lx + 34, yy - 4, col, 2.4, 'stroke-dasharray="6,3"'))
        else:
            o.append(L(lx + 10, yy - 4, lx + 34, yy - 4, col, 2.8))
        o.append(T(lx + 42, yy, nm, 10.5, "#334155", weight="600"))
    # annotate tail
    o.append(T(lin(300, 0, 450, gx0, gx1), lin(16.2, 15, 21, gy1, gy0), "深尾：结深被这条尾巴决定", 10.5, "#b0473f", weight="700"))
    o.append(T(lin(128, 0, 450, gx0, gx1), lin(22.8, 15, 21, gy1, gy0) + 74, "PAI：表层先被打成非晶 →", 10.5, "#0f766e", weight="700"))
    o.append(T(lin(128, 0, 450, gx0, gx1), lin(22.8, 15, 21, gy1, gy0) + 88, "沟道通道被填平，尾巴消失", 10.5, "#0f766e"))

    # ---- right: four countermeasures ----
    rx = 710
    items = [
        ("① 倾斜 7° + 扭转角", "把晶圆法线转开 7°，再加 22–45° 扭转（twist）避开 ⟨110⟩ 平面沟道。量产标配。", "#3b6ea5"),
        ("② 屏蔽氧化层 10–20 nm", "表面薄 SiO₂ 让入射离子被散射、不再平行 → 进入晶体时方向就散了。", "#0f766e"),
        ("③ 预非晶化 PAI（Ge⁺）", "先注入 Ge⁺（30–35 keV，3–4×10¹⁴ cm⁻²）把表层打成非晶 → 没有通道可走。Ge 比 Si 重，剂量更低、非晶层更均匀。", "#b8752c"),
        ("④ 靠损伤自非晶 + 升温", "As、P 等重离子 10¹⁴–10¹⁵ cm⁻² 自己就能把表层打成非晶；轻离子 B 要 ~10¹⁵ 才行。靶温升高、晶格振动变大也会削弱沟道。", "#6b5b95"),
    ]
    for i, (nm, ds, col) in enumerate(items):
        yy = 100 + i * 92
        card(o, rx, yy, 450, 82)
        o.append(R(rx, yy, 5, 82, col, "none", 0, 2))
        o.append(T(rx + 18, yy + 24, nm, 13, col, weight="800"))
        # wrap description into <= 2 lines of ~34 chars
        n = 33
        lines = [ds[j:j + n] for j in range(0, len(ds), n)]
        for k, ln in enumerate(lines[:3]):
            o.append(T(rx + 18, yy + 44 + k * 15, ln, 10.8, "#475569"))

    o.append(R(40, 516, 1120, 44, "#fffaf2", "#f0d9b5", 1, 10))
    o.append(T(60, 543, "为什么浅结更怕沟道：能量越低，临界沟道角 ψc ∝ √(Z₁Z₂/E) 越大 → 离子更容易「被吸进」通道。所以 USJ（<10 keV）必须：低能 + PAI + 7°（甚至 0°+PAI）+ 快速退火。", 12, "#8a5a1c", weight="700"))
    save(11, o)

# ============================================================
# fig13 · 退火的热预算窗口：温度–时间图
# ============================================================
def fig13():
    W, H = 1200, 600
    o = [svg_open(W, H), bg(W, H), defs_common("f13")]
    o.append(T(40, 44, "退火的矛盾：温度要够高才激活，时间要够短才不扩散 —— 答案：越先进，越短", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "横轴：时间（对数，1 μs → 4 h）；纵轴：温度（℃）。彩色框 = 四代退火工艺；虚线 = B 在硅里的平衡扩散等值线 Ld = √(D·t)。", 12.5, "#64748b"))

    px, py, pw, ph = 40, 100, 760, 400
    card(o, px, py, pw, ph)
    gx0, gx1, gy0, gy1 = px + 70, px + pw - 28, py + 44, py + ph - 84
    def TX(t): return lg(t, 1e-6, 1.4e4, gx0, gx1)
    def TY(Tc): return lin(Tc, 600, 1400, gy1, gy0)
    for e, lab in [(-6, "1 μs"), (-5, "10 μs"), (-4, "100 μs"), (-3, "1 ms"), (-2, "10 ms"), (-1, "0.1 s"), (0, "1 s"), (1, "10 s"), (2, "100 s"), (3, "1000 s"), (4, "3 h")]:
        xx = TX(10 ** e)
        o.append(L(xx, gy0, xx, gy1, "#eef2f7", 1))
        o.append(T(xx, gy1 + 16, lab, 10, "#94a3b8", "middle"))
    for Tc in range(600, 1401, 100):
        yy = TY(Tc)
        o.append(L(gx0, yy, gx1, yy, "#eef2f7", 1))
        o.append(T(gx0 - 6, yy + 4, "%d ℃" % Tc, 10, "#94a3b8", "end"))
    o.append(T((gx0 + gx1) / 2, gy1 + 34, "时间 t（对数）", 11.5, "#64748b", "middle", "600"))
    o.append(T(gx0 - 52, (gy0 + gy1) / 2, "温度 T", 11.5, "#64748b", "middle", "600", 'transform="rotate(-90 %d %d)"' % (gx0 - 52, (gy0 + gy1) / 2)))

    kB = 8.617e-5
    for L_nm, col in [(3, "#c9b28e"), (10, "#c08a45"), (100, "#a85c55")]:
        Ld_cm = L_nm * 1e-7
        pts = []
        for Tc in range(650, 1401, 10):
            Tk = Tc + 273.15
            D = 0.76 * math.exp(-3.46 / (kB * Tk))
            t = Ld_cm * Ld_cm / D
            if 1e-6 <= t <= 1.4e4:
                pts.append((TX(t), TY(Tc)))
        if len(pts) > 1:
            d = "M" + " L".join("%.1f,%.1f" % p for p in pts)
            o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="1.8" stroke-dasharray="6,4"/>\n')
            o.append(T(pts[-1][0] - 4, pts[-1][1] - 8, "Ld=%d nm" % L_nm, 10.5, col, "end", "700"))

    wins = [
        (6e2, 1.4e4, 700, 1100, "#94a3b8", "炉管退火"),
        (5, 60, 900, 1100, "#3b6ea5", "RTA soak"),
        (0.1, 2, 1000, 1100, "#0f766e", "Spike RTA"),
        (1e-5, 1e-3, 1200, 1350, "#6b5b95", "MSA / 闪光 / 激光"),
    ]
    for t0, t1, T0, T1, col, nm in wins:
        x_a, x_b = TX(t0), TX(t1)
        y_a, y_b = TY(T1), TY(T0)
        o.append(R(x_a, y_a, max(6, x_b - x_a), y_b - y_a, col, col, 1.6, 8, 'fill-opacity="0.16" stroke-opacity="0.85"'))
        o.append(T(x_a + 3, y_a - 7, nm, 10.5, col, weight="800"))
    o.append(T(px + 22, gy1 + 58, "炉管 10 min–4 h（深阱推进） → RTA soak 5–60 s（1000 ℃/10 s） → spike <1–2 s（1000–1100 ℃） → MSA/激光 <1 ms（1200–1350 ℃）", 10.5, "#475569"))

    rx = 820
    card(o, rx, 100, 340, 180)
    o.append(T(rx + 18, 128, "退火要同时做成三件事", 13.5, "#1f2937", weight="800"))
    jobs = [("① 修复晶格", "非晶层固相外延再结晶；消掉 EOR 位错环"), ("② 电激活", "把杂质推到替位 → 提供载流子"), ("③ 别扩散太多", "把热预算压到最短，压住 TED")]
    for i, (a, b) in enumerate(jobs):
        o.append(T(rx + 18, 154 + i * 40, a, 12, "#1f2937", weight="700"))
        o.append(T(rx + 18, 170 + i * 40, b, 10.5, "#64748b"))

    card(o, rx, 288, 340, 212)
    o.append(T(rx + 18, 314, "激活有上限：固溶度（1000 ℃ 附近）", 13, "#1f2937", weight="800"))
    for i, (nm, val, col, bw) in enumerate([("B", "≈ 4×10²⁰ cm⁻³", "#3b6ea5", 96), ("P", "≈ 1×10²¹ cm⁻³", "#b8752c", 116), ("As", "≈ 3×10²⁰ cm⁻³", "#6b5b95", 82)]):
        yy = 340 + i * 24
        o.append(T(rx + 20, yy, nm, 12.5, col, weight="800"))
        o.append(T(rx + 50, yy, val, 11.5, "#334155", weight="600"))
        o.append(R(rx + 188, yy - 10, bw, 10, col, "none", 0, 3, 'opacity="0.55"'))
    notes = [
        "再往上：团簇 / 沉淀 → 不激活（实际激活常低于固溶度）",
        "毫秒退火能「冻结」超固溶度的亚稳态激活，",
        "但后续热预算会把它退回去。",
        "TED：过剩自间隙让 B 扩散快 10–1000×，As 被阻滞。",
    ]
    for i, t in enumerate(notes):
        o.append(T(rx + 18, 424 + i * 17, t, 10.2, "#64748b" if i < 3 else "#a85c55", weight="600" if i == 3 else "normal"))

    o.append(R(40, 516, 1120, 62, "#ffffff", "#dbe4ef", 1.2, 10))
    o.append(T(60, 540, "算一算热预算（B，平衡扩散）：1000 ℃ 下 D ≈ 2.6×10⁻¹⁴ cm²/s。", 12.5, "#1f2937", weight="700"))
    o.append(T(60, 562, "10 s 平衡扩散 Ld = √(Dt) = 5.1 nm（可接受）；但 TED 把有效 D 放大 100× → 51 nm（结被推深一个量级）→ 所以 spike 只给 1 s：平衡 1.6 nm / 含 TED ~16 nm。", 11.5, "#475569"))
    save(13, o)

# ============================================================
# fig14 · CMOS 里有哪几次注入：器件剖面 + 参数表
# ============================================================
def fig14():
    W, H = 1200, 650
    o = [svg_open(W, H), bg(W, H), defs_common("f14")]
    o.append(T(40, 44, "一颗 CMOS 要做七八次注入：每个位置、每种浓度、每个深度各一次", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "以平面 CMOS（双阱）为例。每次注入前对应一张光刻掩模；离子种类决定 N/P，能量决定深度，剂量决定浓度，倾角决定形状。", 12.5, "#64748b"))

    px, py, pw, ph = 40, 100, 640, 400
    card(o, px, py, pw, ph)
    o.append(T(px + 22, py + 30, "器件剖面（示意，不按比例）：六个注入位置 + PAI", 12.5, "#1f2937", weight="700"))
    sx, sy, sw, sh = px + 30, py + 128, 580, 118
    o.append(R(sx, sy, sw, sh, "#c3cfdf", "#8fa0b4", 1.2))
    o.append(R(sx + 196, sy, 178, sh, "#cfe0f4", "none", 0))
    o.append(T(sx + 285, sy + sh - 10, "N 阱（P 400 keV，5×10¹³）", 10.5, "#2b5c8f", "middle", "700"))
    o.append(T(sx + 96, sy + sh - 10, "P 阱（B 200 keV，5×10¹³）", 10.5, "#8a5a1c", "middle", "700"))
    for x in [sx + 180, sx + 374]:
        o.append(P(f"M{x},{sy} v20 h26 v-20 Z", "#e8eef6", "#8fa0b4", 1.1))
    def mos(cx, ntype=True):
        colJ = "#2b5c8f" if ntype else "#b8752c"
        o.append(R(cx - 62, sy, 26, 24, colJ, "none", 0, 0, 'opacity="0.35"'))
        o.append(R(cx + 36, sy, 26, 24, colJ, "none", 0, 0, 'opacity="0.35"'))
        o.append(R(cx - 56, sy, 22, 48, colJ, "none", 0, 0, 'opacity="0.85"'))
        o.append(R(cx + 34, sy, 22, 48, colJ, "none", 0, 0, 'opacity="0.85"'))
        o.append(C(cx - 30, sy + 12, 7, "#6b5b95", "none", 0, 'opacity="0.5"'))
        o.append(C(cx + 30, sy + 12, 7, "#6b5b95", "none", 0, 'opacity="0.5"'))
        o.append(R(cx - 22, sy - 5, 44, 5, "#8fb6dd", "#5b85b5", 0.8))
        o.append(R(cx - 24, sy - 50, 48, 46, "#b98a52", "#8a5a2c", 1.2, 2))
        o.append(P(f"M{cx-24},{sy-50} L{cx-40},{sy-2} L{cx-24},{sy-2} Z", "#dfe6ef", "#9fb0c6", 1))
        o.append(P(f"M{cx+24},{sy-50} L{cx+40},{sy-2} L{cx+24},{sy-2} Z", "#dfe6ef", "#9fb0c6", 1))
        o.append(R(cx - 54, sy - 3, 18, 6, "#7d8b9e", "none", 0, 1))
        o.append(R(cx + 36, sy - 3, 18, 6, "#7d8b9e", "none", 0, 1))
        o.append(R(cx - 16, sy - 54, 32, 5, "#7d8b9e", "none", 0, 1))
    mos(sx + 92, True); mos(sx + 458, False)
    o.append(T(sx + 92, sy - 62, "NMOS（P 阱）", 11, "#2b5c8f", "middle", "800"))
    o.append(T(sx + 458, sy - 62, "PMOS（N 阱）", 11, "#8a5a1c", "middle", "800"))
    # numbered markers only
    marks = [(1, sx + 285, sy + 44, "#2b5c8f"), (2, sx + 92, sy + 84, "#0f766e"), (3, sx + 64, sy + 42, "#6b5b95"),
             (4, sx + 40, sy + 8, "#3b6ea5"), (5, sx + 138, sy + 30, "#a85c55"), (6, sx + 92, sy - 28, "#b8752c")]
    for no, ax, ay, col in marks:
        o.append(C(ax, ay, 10, col, "#fff", 1.6))
        o.append(T(ax, ay + 3.8, str(no), 10.5, "#fff", "middle", "800"))
    # legend below device
    leg = [
        ("① 阱注入（retrograde）", "#2b5c8f"), ("② Vt 调整 / 沟道", "#0f766e"), ("③ Halo 口袋（大倾角）", "#6b5b95"),
        ("④ LDD / 延伸", "#3b6ea5"), ("⑤ 源漏重掺（S/D）", "#a85c55"), ("⑥ 多晶硅栅掺杂", "#b8752c"),
    ]
    for i, (t, col) in enumerate(leg):
        lx = px + 26 + (i % 3) * 198
        ly = sy + sh + 34 + (i // 3) * 26
        o.append(C(lx + 2, ly - 4, 9, col, "none", 0, 'opacity="0.0"'))
        o.append(T(lx, ly, t, 11.3, col, weight="700"))
    o.append(T(px + 26, sy + sh + 92, "另：PAI 预非晶化（Ge⁺ 30–35 keV，3–4×10¹⁴）插在 LDD/源漏之前；每次注入后由退火统一激活。", 10.8, "#64748b"))

    rx, ry, rw = 700, 100, 460
    card(o, rx, ry, rw, 400)
    o.append(T(rx + 16, ry + 28, "典型参数（量级范围，随节点/机型变化）", 12.3, "#1f2937", weight="700"))
    rows = [
        ("步骤", "离子", "能量", "剂量 cm⁻²", "倾角"),
        ("① 阱（retrograde）", "P/As（N）· B（P）", "100–1000 keV", "5×10¹²–5×10¹³", "0–7°"),
        ("② Vt 调整", "B（N）· As/P（P）", "5–30 keV", "5×10¹¹–5×10¹²", "7°"),
        ("③ Halo / 口袋", "B/In（N）· P/As（P）", "3–150 keV", "1×10¹³–1×10¹⁴", "25–45°"),
        ("④ LDD / 延伸", "As（N）· BF₂/B（P）", "0.5–10 keV", "1×10¹⁴–1×10¹⁵", "0°+PAI"),
        ("⑤ 源漏重掺", "As（N）· BF₂（P）", "20–80 keV", "1×10¹⁵–5×10¹⁵", "7°"),
        ("⑥ 多晶硅栅", "P（N⁺ 栅）· B（P⁺ 栅）", "20–70 keV", "5×10¹⁵–1×10¹⁶", "7°"),
        ("⑦ PAI（穿插）", "Ge⁺", "30–35 keV", "3–4×10¹⁴", "7°"),
    ]
    cols = [rx + 12, rx + 122, rx + 244, rx + 312, rx + 402]
    for r, row in enumerate(rows):
        yy = ry + 58 + r * 44
        if r == 0:
            for c, v in enumerate(row):
                o.append(T(cols[c], yy, v, 10.2, "#64748b", weight="700"))
        else:
            o.append(L(rx + 10, yy - 15, rx + rw - 10, yy - 15, "#eef2f7", 1))
            for c, v in enumerate(row):
                o.append(T(cols[c], yy, v, 9.6, "#1f2937" if c == 0 else "#334155", weight="700" if c == 0 else "normal"))
    o.append(L(rx + 10, ry + 58 + 7 * 44 - 15, rx + rw - 10, ry + 58 + 7 * 44 - 15, "#eef2f7", 1))
    o.append(T(rx + 14, ry + 390, "注：N = NMOS 侧（P 阱），P = PMOS 侧（N 阱）；先进节点 LDD/延伸能量 <1–3 keV。", 9.8, "#94a3b8"))

    fy = 520
    o.append(R(40, fy, 1120, 72, "#ffffff", "#dbe4ef", 1.2, 10))
    o.append(T(60, fy + 24, "工艺顺序（每次注入各配一张光刻掩模）：", 12, "#1f2937", weight="700"))
    steps = ["阱光刻+注入", "阱退火", "Vt 光刻+注入", "栅氧/多晶硅", "PAI（可选）", "LDD/Halo 注入", "侧墙", "源漏光刻+注入", "退火激活"]
    xx = 60
    for i, st in enumerate(steps):
        w = 10 + len(st) * 10.2
        if i % 2 == 0:
            o.append(R(xx, fy + 36, w, 24, "#eef4fb", "#b9cde6", 1, 12)); c2 = "#2b5c8f"
        else:
            o.append(R(xx, fy + 36, w, 24, "#fff6ec", "#e8c9a0", 1, 12)); c2 = "#a0621c"
        o.append(T(xx + w / 2, fy + 52, st, 10.5, c2, "middle", "700"))
        xx += w + 6
    save(14, o)

# ============================================================
# fig15 · 注入翻车图鉴 + 量测判定链
# ============================================================
def fig15():
    W, H = 1200, 640
    o = [svg_open(W, H), bg(W, H), defs_common("f15")]
    o.append(T(40, 44, "注入翻车图鉴：画一条剖面，就知道是哪一发出错；再用五件量测定责", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "每条剖面都比「正常高斯」错在一个特征上：峰太高/太低、峰太深/太浅、左右不对称、尾巴拖长、边缘缺一块、掺杂不激活。", 12.5, "#64748b"))

    cells = [
        ("剂量偏高", "峰变高、整体上移；Rs 偏低；Vt 漂", "#3b6ea5", "dose_hi"),
        ("剂量偏低", "峰变矮；Rs 偏高；接触电阻大", "#3b6ea5", "dose_lo"),
        ("能量偏高", "峰变深、变宽；结深超标 / 穿通", "#6b5b95", "e_hi"),
        ("能量偏低", "峰太浅；源漏推进不足；Rs 高", "#6b5b95", "e_lo"),
        ("角度偏差 / 阴影", "栅旁不对称：一侧注入多、一侧少", "#b8752c", "tilt"),
        ("沟道深尾", "出现第二个深肩；结深由尾巴定", "#a85c55", "tail"),
        ("充电损伤", "栅氧击穿 · 栅漏电 · C-V 漂（淋浴失效）", "#0f766e", "charge"),
        ("损伤未修复 / EOR", "非晶层没修好：漏电大、激活率低（退火不够）", "#6b5b95", "eao"),
    ]
    cw, ch, gx, gy = 272, 150, 14, 14
    x0, y0 = 40, 96
    for i, (nm, ds, col, kind) in enumerate(cells):
        cx = x0 + (i % 4) * (cw + gx)
        cy = y0 + (i // 4) * (ch + gy)
        card(o, cx, cy, cw, ch)
        o.append(R(cx, cy, cw, 28, col, "none", 0, 12, 'opacity="0.10"'))
        o.append(T(cx + 12, cy + 19, nm, 12.5, col, weight="800"))
        # mini plot area
        mx0, mx1, my0, my1 = cx + 14, cx + cw - 14, cy + 42, cy + 118
        o.append(L(mx0, my1, mx1, my1, "#cbd5e1", 1)); o.append(L(mx0, my0, mx0, my1, "#cbd5e1", 1))
        def g(x, peak, depth, sig):
            return math.exp(-((x - depth) ** 2) / (2 * sig * sig))
        def prof(kind):
            pts = []
            for j in range(0, 101):
                x = j / 100.0
                if kind == "dose_hi": c = 1.35 * g(x, 0, .42, .16)
                elif kind == "dose_lo": c = 0.55 * g(x, 0, .42, .16)
                elif kind == "e_hi": c = 0.85 * g(x, 0, .66, .22)
                elif kind == "e_lo": c = 1.15 * g(x, 0, .22, .10)
                elif kind == "tilt": c = g(x, 0, .42, .16) * (0.8 if x < 0.42 else 0.30)
                elif kind == "tail": c = 0.9 * g(x, 0, .36, .14) + 0.20 * math.exp(-max(0, x - .36) / .16)
                elif kind == "charge": c = g(x, 0, .42, .16)
                else: c = 0.8 * g(x, 0, .40, .15)
                pts.append((mx0 + x * (mx1 - mx0), my1 - min(1.0, c) * (my1 - my0 - 4)))
            return "M" + " L".join("%.1f,%.1f" % p for p in pts)
        # normal reference (dashed light)
        o.append(f'<path d="{prof("normal")}" fill="none" stroke="#cbd5e1" stroke-width="1.6" stroke-dasharray="4,3"/>\n')
        if kind == "show_normal":
            pass
        if kind == "charge":
            # draw gate oxide + lightning
            o.append(R(mx0 + 30, my1 - 10, mx1 - mx0 - 60, 10, "#c3cfdf", "#8fa0b4", 1))
            o.append(P(f"M{mx0+68},{my1-31} l7,11 l-5,0 l8,13 l-4,-10 l5,0 Z", "#e6a23c", "#b8752c", 1.1))
            o.append(T(mx0 + 92, my1 - 26, "栅氧被打穿", 10, "#0f766e", weight="700"))
        elif kind == "eao":
            o.append(R(mx0 + 26, my1 - 26, mx1 - mx0 - 52, 26, "#e8eef6", "#8fa0b4", 1, 2))
            for k in range(7):
                o.append(C(mx0 + 40 + k * 22, my1 - 14 + (k % 2) * 4, 2.6, "#6b5b95"))
            o.append(T(mx0 + 30, my1 - 34, "残留位错环 / 非晶未再结晶", 10, "#6b5b95", weight="700"))
        else:
            o.append(f'<path d="{prof(kind)}" fill="none" stroke="{col}" stroke-width="2.6" stroke-linecap="round"/>\n')
        # text
        lines = []
        nn = 24
        for j in range(0, len(ds), nn):
            lines.append(ds[j:j + nn])
        for k, ln in enumerate(lines[:2]):
            o.append(T(cx + 12, cy + ch - 22 + k * 13, ln, 9.6, "#475569" if k == 0 else "#64748b"))

    # ---- measurement chain ----
    my = 440
    card(o, 40, my, 1120, 170)
    o.append(T(60, my + 28, "用五件量测定责：化学剖面 ≠ 电学激活 ≠ 器件行为，缺一件都判不了", 13.5, "#1f2937", weight="800"))
    tools = [
        ("四探针 Rs", ["49 点方阻 mapping；", "均匀性 <1% 才过关（最快）"], "#3b6ea5"),
        ("SIMS", ["化学浓度剖面（化学掺杂）", "检测限 ~10¹⁴ cm⁻³；看沟道尾"], "#0f766e"),
        ("SRP / Hall", ["电激活浓度 + 迁移率", "SRP 深度分辨 ~5 nm"], "#b8752c"),
        ("RBS-c / Raman / TEM", ["损伤：RBS 沟道谱判非晶", "Raman 520→480；TEM 看 EOR"], "#6b5b95"),
        ("器件电测", ["Vt、Ion/Ioff、结漏电", "最终只认电性"], "#a85c55"),
    ]
    tw = 204
    for i, (nm, lines2, col) in enumerate(tools):
        tx = 60 + i * (tw + 9)
        o.append(R(tx, my + 44, tw, 76, "#f8fafc", col, 1.4, 10))
        o.append(T(tx + 12, my + 66, nm, 12, col, weight="800"))
        for k in range(2):
            o.append(T(tx + 12, my + 87 + k * 16, lines2[k], 9.8, "#475569"))
        if i < 4:
            o.append(T(tx + tw + 2, my + 88, "›", 16, "#94a3b8", "middle", "700"))
    o.append(T(60, my + 146, "判定顺序：Rs 先筛 → 异常再 SIMS 看剖面形状 → SRP/Hall 看激活率 → 怀疑损伤上 RBS/Raman/TEM → 最后器件电测确认。", 11.5, "#64748b"))
    save(15, o)

if __name__ == "__main__":
    fig11(); fig13(); fig14(); fig15()

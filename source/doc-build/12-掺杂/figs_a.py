# -*- coding: utf-8 -*-
"""fig01/02/03/04/07/08 —— 第 12 章《掺杂》纯 SVG 图。输出到 _build/figs/figNN.svg"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

OUT = os.path.join(os.path.dirname(__file__), "figs")
SUP = str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻")
def sup10(e):
    return "10" + str(e).translate(SUP)
def sci(v):
    import math as _m
    if v == 0: return "0"
    e = int(_m.floor(_m.log10(abs(v))))
    m = v / (10 ** e)
    return "%.1f×%s" % (m, sup10(e))
os.makedirs(OUT, exist_ok=True)

def save(no, o):
    s = "".join(o) + "\n</svg>\n"
    open(os.path.join(OUT, "fig%02d.svg" % no), "w", encoding="utf-8").write(s)
    print("fig%02d ok  %d chars" % (no, len(s)))

def card(o, x, y, w, h, fill="#ffffff", stroke="#dbe4ef", sw=1.2, rx=12):
    o.append(R(x, y, w, h, fill, stroke, sw, rx))

def lg(v, a, b, p0, p1):
    """log 轴映射：v ∈ [a,b]（原始值，正数）→ [p0,p1]"""
    return p0 + (p1 - p0) * math.log(v / a) / math.log(b / a)

def lin(v, a, b, p0, p1):
    return p0 + (p1 - p0) * (v - a) / (b - a)

# ============================================================
# fig01 · 为什么必须掺杂：电阻率被浓度调 6–7 个数量级
# ============================================================
def fig01():
    W, H = 1200, 590
    o = [svg_open(W, H), bg(W, H), defs_common("f1")]
    o.append(T(40, 44, "本征硅几乎绝缘；掺杂把电阻率调低 6–7 个数量级", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "室温本征硅 n = p = nᵢ ≈ 1×10¹⁰ cm⁻³，电阻率 10⁵ Ω·cm 量级（≈2×10⁵）。掺进 10¹⁸ cm⁻³ 的 P 或 B，电阻率掉到 ≈ 0.02–0.06 Ω·cm——器件才「导得动、关得住」。", 12.5, "#64748b"))

    # ---- left: 四问 ----
    lx, ly, lw = 40, 100, 440
    card(o, lx, ly, lw, 250)
    o.append(T(lx + 20, ly + 30, "一句话：掺杂 = 往硅里「定量、定深、定位置」加杂质", 13.5, "#1f2937", weight="700"))
    rows = [
        ("掺什么", "B（p 型，受主） / P、As（n 型，施主）", "#b8752c"),
        ("掺多少", "剂量 Q：10¹¹–10¹⁶ cm⁻²（面密度）→ 体浓度 10¹⁵–10²¹ cm⁻³", "#3b6ea5"),
        ("掺多深", "能量 E：0.2 keV–MeV → Rp 从 5 nm 到 2 μm", "#6b5b95"),
        ("掺到哪", "光刻胶 / SiO₂ / 多晶硅做掩模，只在开口处注入", "#0f766e"),
    ]
    for i, (k, v, col) in enumerate(rows):
        y = ly + 62 + i * 46
        o.append(R(lx + 20, y - 17, 54, 26, col, "none", 0, 7, 'opacity="0.12"'))
        o.append(T(lx + 47, y + 2, k, 12, col, "middle", "800"))
        o.append(T(lx + 86, y + 2, v, 12, "#334155"))
    o.append(L(lx + 20, ly + 214, lx + lw - 20, ly + 214, "#e2e8f0", 1))
    o.append(T(lx + 20, ly + 236, "室温本征硅：n = p = nᵢ ≈ 1×10¹⁰ cm⁻³，几乎没有可动载流子 →", 11, "#64748b"))
    o.append(T(lx + 20, ly + 250, "电阻率 ~10⁵ Ω·cm 量级，比掺杂后高 6–7 个数量级。", 11, "#64748b"))

    # ---- right: log-log rho vs N ----
    px, py, pw, ph = 540, 112, 600, 330
    card(o, 520, 100, 640, 420)
    x0, x1 = 580, 1110
    y0, y1 = py + 30, py + ph - 8
    o.append(T(540, 128, "电阻率 ρ（Ω·cm）随掺杂浓度 N 变化（室温，经验迁移率，示意）", 12.5, "#334155", weight="700"))
    for e in range(14, 22):
        xx = lg(10**e, 1e14, 1e21, x0, x1)
        o.append(L(xx, y0, xx, y1, "#eef2f7", 1))
        o.append(T(xx, y1 + 16, sup10(e), 10, "#94a3b8", "middle"))
    for e in range(-4, 7, 2):
        yy = lg(10**e, 1e-4, 1e6, y1, y0)
        o.append(L(x0, yy, x1, yy, "#eef2f7", 1))
        o.append(T(x0 - 8, yy + 3.5, {-4: "10⁻⁴", -2: "10⁻²", 0: "1", 2: "10²", 4: "10⁴", 6: "10⁶"}[e], 10, "#94a3b8", "end"))
    o.append(T((x0 + x1) / 2, y1 + 36, "掺杂浓度 N（cm⁻³）", 12, "#64748b", "middle", "600"))
    o.append(f'<text x="{x0-46}" y="{(y0+y1)/2}" font-size="12" fill="#64748b" font-weight="600" text-anchor="middle" transform="rotate(-90 {x0-46} {(y0+y1)/2})">电阻率 ρ（Ω·cm）</text>\n')

    yi = lg(2e5, 1e-4, 1e6, y1, y0)
    o.append(L(x0, yi, x1, yi, "#a85c55", 1.6, 'stroke-dasharray="7,5"'))
    o.append(T(x0 + 6, yi - 7, "本征硅 ≈ 2×10⁵ Ω·cm 量级", 10.5, "#a85c55", "start", "700"))
    xs0 = lg(1e20, 1e14, 1e21, x0, x1); xs1 = lg(1e21, 1e14, 1e21, x0, x1)
    o.append(R(xs0, y0, xs1 - xs0, y1 - y0, "#f0c080", "none", 0, 0, 'opacity="0.22"'))
    o.append(T((xs0 + xs1) / 2, y0 + 44, "固溶度上限", 10.2, "#a0621c", "middle", "700"))
    o.append(T((xs0 + xs1) / 2, y0 + 58, "10²⁰–10²¹", 9.8, "#a0621c", "middle"))

    n_pts = [(1e15, 4.6), (1e16, 0.46), (1e17, 0.089), (1e18, 0.021), (1e19, 0.0042), (1e20, 7.8e-4)]
    p_pts = [(1e15, 13.0), (1e16, 1.39), (1e17, 0.25), (1e18, 0.057), (1e19, 0.0104), (1e20, 0.0014)]
    for pts, col in [(n_pts, "#3b6ea5"), (p_pts, "#b8752c")]:
        d = "M" + " L".join("%.1f,%.1f" % (lg(n, 1e14, 1e21, x0, x1), lg(r, 1e-4, 1e6, y1, y0)) for n, r in pts)
        o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>\n')
        for n, r in pts:
            o.append(C(lg(n, 1e14, 1e21, x0, x1), lg(r, 1e-4, 1e6, y1, y0), 3.4, col))
    # 图例 + 读数（放在曲线之上的空白带，不压曲线/虚线/固溶度带）
    bx, by, bw, bh = x0 + 12, y0 + 42, 238, 80
    o.append(R(bx, by, bw, bh, "#ffffff", "#dbe4ef", 1, 8, 'fill-opacity="0.97"'))
    for i, (col, nm) in enumerate([("#3b6ea5", "n 型（P / As）"), ("#b8752c", "p 型（B）")]):
        yy = by + 16 + i * 18
        o.append(L(bx + 10, yy - 4, bx + 34, yy - 4, col, 2.8))
        o.append(C(bx + 22, yy - 4, 3.4, col))
        o.append(T(bx + 42, yy, nm, 10.5, col, weight="700"))
    for i, t in enumerate(["10¹⁶ cm⁻³ → 0.46 Ω·cm", "10¹⁸ cm⁻³ → 0.021 Ω·cm"]):
        yy = by + 54 + i * 16
        o.append(T(bx + 12, yy, t, 10.2, "#475569"))
    o.append(T(540, 505, "σ = q(nμₙ + pμₚ)：浓度上去 → 载流子多；但迁移率随浓度下降，所以 ρ 不是直线往下掉。", 12, "#64748b"))
    save(1, o)

# ============================================================
# fig02 · 两种掺杂路线：热扩散 vs 离子注入
# ============================================================
def fig02():
    W, H = 1200, 610
    o = [svg_open(W, H), bg(W, H), defs_common("f2")]
    o.append(marker("ar-g", "#94a3b8", 8))
    o.append(T(40, 44, "把杂质送进硅：热扩散退场，离子注入接棒", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "扩散靠浓度梯度 + 高温；注入靠电场加速 + 质量筛选。前者「热」，后者「电」——精度差了一个时代。", 12.5, "#64748b"))

    def panel(x, y, w, h, title, tag, tagcol, sub):
        card(o, x, y, w, h)
        o.append(T(x + 22, y + 34, title, 17, "#1f2937", weight="800"))
        o.append(R(x + w - 150, y + 16, 128, 26, tagcol, "none", 0, 13, 'opacity="0.12"'))
        o.append(T(x + w - 86, y + 34, tag, 11.5, tagcol, "middle", "800"))
        o.append(T(x + 22, y + 58, sub, 11.5, "#64748b"))
        return x + 22, y + 86

    # ---------------- left: 扩散 ----------------
    x, y, w, h = 40, 100, 548, 322
    ox, oy = panel(x, y, w, h, "① 热扩散（1950s–1970s）", "靠高温", "#a85c55", "1000–1100 ℃、几十分钟～几小时，杂质从表面往里「渗」")
    sx, sy, sw, sh = ox, oy + 74, 470, 68
    o.append(T(ox, oy + 10, "开口处进杂质 · 高温下横向 ≈ 0.8–1× 纵向（各向同性）", 11.5, "#a85c55", weight="700"))
    o.append(R(sx, sy, sw, sh, "url(#f2si)", "#55637a", 1.2))
    gx = sx + sw / 2 - 46
    o.append(R(gx, sy - 24, 92, 24, "url(#f2pr)", "#b97a2f", 1.1, 2))
    o.append(P(f"M{gx-36},{sy} Q{gx-16},{sy+62} {gx+8},{sy+70} Q{gx+46},{sy+76} {gx+84},{sy+70} Q{gx+108},{sy+62} {gx+128},{sy} Z",
               "#b8752c", "none", 0, 'opacity="0.55"'))
    for i in range(5):
        ax = gx + 6 + i * 20
        o.append(arrow(ax, sy - 44, ax, sy - 4, "#b8752c", 1.6, "g"))
    o.append(T(sx, sy + sh + 26, "浓度上限 = 该温度下的固溶度（~10²⁰ cm⁻³）；时间越长结越深 → 浅结做不出来", 11, "#64748b"))

    # ---------------- right: 注入 ----------------
    x2 = 612
    ox2, oy2 = panel(x2, y, w, h, "② 离子注入（1970s–现在）", "靠电场", "#3b6ea5", "室温、真空；离子被加速到 keV–MeV，准直后垂直打进去")
    sx2, sy2, sw2, sh2 = ox2, oy2 + 74, 470, 68
    o.append(T(ox2, oy2 + 10, "只在开口正下方 · 横向展宽 ≈ 0.3–0.5×ΔRp", 11.5, "#3b6ea5", weight="700"))
    o.append(R(sx2, sy2, sw2, sh2, "url(#f2si)", "#55637a", 1.2))
    gx2 = sx2 + sw2 / 2 - 46
    o.append(R(gx2, sy2 - 24, 92, 24, "url(#f2pr)", "#b97a2f", 1.1, 2))
    o.append(P(f"M{gx2-4},{sy2} Q{gx2+12},{sy2+56} {gx2+46},{sy2+50} Q{gx2+80},{sy2+56} {gx2+96},{sy2} Z",
               "#3b6ea5", "none", 0, 'opacity="0.55"'))
    for i in range(5):
        ax = gx2 + 4 + i * 21
        o.append(arrow(ax, sy2 - 44, ax, sy2 - 28, "#3b6ea5", 1.8, "g"))
    o.append(T(sx2, sy2 + sh2 + 26, "剂量 = 束流 × 时间 ÷ 面积，独立于能量；深度由能量定 —— 两个旋钮互不打架", 11, "#64748b"))

    # ---------------- bottom: why ion implant wins ----------------
    by = 436
    cols = [40, 150, 440, 790]
    heads = ["对比项", "热扩散", "离子注入", "为什么重要"]
    for i, hd in enumerate(heads):
        o.append(T(cols[i] + 6, by + 4, hd, 11.5, "#64748b", weight="700"))
    items = [
        ("温度", "≥ 900 ℃ 长时间", "室温", "热预算几乎为零"),
        ("剂量", "被固溶度卡死；重复性差", "10¹¹–10¹⁶ cm⁻² 任意设，重复性 <1%", "剂量是电学量，好闭环"),
        ("深度", "时间 × 温度 × 扩散系数，互相耦合", "只由能量 E 决定（Rp、ΔRp 可控）", "浅到 5 nm 的结才做得出来"),
        ("横向", "各向同性，钻到掩模下面", "准直束流，≈ 0.3–0.5 ΔRp 的展宽", "小尺寸器件才不被短路"),
    ]
    for r, it in enumerate(items):
        yy = by + 20 + r * 28
        o.append(L(40, yy + 10, 1160, yy + 10, "#e7eef6", 1))
        o.append(T(cols[0] + 6, yy + 2, it[0], 12.5, "#1f2937", weight="700"))
        o.append(T(cols[1] + 6, yy + 2, it[1], 12, "#a85c55"))
        o.append(T(cols[2] + 6, yy + 2, it[2], 12, "#2b5c8f", weight="600"))
        o.append(T(cols[3] + 6, yy + 2, it[3], 12, "#475569"))
    o.append(L(40, by + 134, 1160, by + 134, "#e7eef6", 1))
    o.append(T(40, by + 158, "代价：注入把晶格撞伤，杂质大多也不在替位、不提供载流子 → 每次注入后面必须跟一次退火（第 13 章）。", 12.5, "#a0621c", weight="700"))
    save(2, o)

# ============================================================
# fig03 · 一个离子怎么停下来：核阻止 + 电子阻止
# ============================================================
def fig03():
    W, H = 1200, 620
    o = [svg_open(W, H), bg(W, H), defs_common("f3")]
    o.append(marker("ar-g", "#94a3b8", 8)); o.append(marker("ar-o", "#b8752c", 8)); o.append(marker("ar-v", "#6b5b95", 8))
    o.append(T(40, 44, "一个离子怎么停下来：一路被电子拖慢，最后被原子核一脚踹停", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "总阻止本领 = 核阻止 + 电子阻止：−dE/dx = N·[Sₙ(E) + Sₑ(E)]，N = 5.00×10²² cm⁻³（Si）。", 12.5, "#64748b"))

    # ---- left: trajectory in Si ----
    px, py, pw, ph = 40, 100, 690, 400
    card(o, px, py, pw, ph)
    o.append(T(px + 22, py + 30, "级联碰撞：一条折线轨迹（示意，非真实比例）", 13.5, "#1f2937", weight="700"))
    # surface line
    sy = py + 78
    o.append(R(px + 20, sy, pw - 40, 16, "#dbe4ef", "#9fb0c6", 1, 2))
    o.append(T(px + 22, sy - 8, "Si 表面", 11, "#64748b"))
    o.append(T(px + pw - 22, sy - 8, "深度 x →", 11, "#64748b", "end"))
    # depth ticks
    for i in range(1, 6):
        xx = px + 20 + (pw - 40) * i / 5
        o.append(L(xx, sy + 16, xx, sy + 22, "#9fb0c6", 1))
    # random-walk trajectory generated deterministically
    import random
    rnd = random.Random(7)
    tx, ty = px + 60, sy + 24
    pts = [(tx, ty)]
    ang = 1.05  # rad from +x
    segs = []
    while ty < py + ph - 60 and tx < px + pw - 40:
        step = rnd.uniform(16, 34)
        if rnd.random() < 0.30:
            ang += rnd.uniform(-1.3, 1.3)   # nuclear: large angle
            kind = "n"
        else:
            ang += rnd.uniform(-0.25, 0.25) # electronic: small
            kind = "e"
        ang = max(0.35, min(2.6, ang)) if ty < py + ph - 110 else max(0.9, min(2.2, ang))
        nx, ny = tx + math.cos(ang) * step, ty + math.sin(ang) * step
        nx = min(nx, px + pw - 30); ny = min(ny, py + ph - 40)
        segs.append((tx, ty, nx, ny, kind))
        tx, ty = nx, ny
        pts.append((tx, ty))
    for (x1, y1, x2, y2, k) in segs:
        col = "#b8752c" if k == "n" else "#6b5b95"
        o.append(L(x1, y1, x2, y2, col, 2.6 if k == "n" else 1.5, 'stroke-linecap="round" opacity="%.2f"' % (0.95 if k == "n" else 0.65)))
    # recoil atoms (orange dots) at nuclear stops
    for (x1, y1, x2, y2, k) in segs:
        if k == "n":
            o.append(C(x2, y2, 4.5, "#f0c080", "#b8752c", 1.4))
            for _ in range(3):
                a = rnd.uniform(0, 6.28); l = rnd.uniform(8, 20)
                o.append(L(x2, y2, x2 + math.cos(a) * l, y2 + math.sin(a) * l, "#d9a65a", 1.2, 'opacity="0.8"'))
    # end point
    o.append(C(tx, ty, 6, "#6b5b95", "#ffffff", 1.6))
    o.append(T(tx + 10, ty + 4, "停住（E ≈ 0）", 11, "#4c3a86", weight="700"))
    # Rp bracket: mean depth of final 20% of path? schematic: draw Rp line at y of final stop minus some
    ry = (ty + sy) / 2 + 40
    o.append(L(px + 20, ry, px + pw - 24, ry, "#0f766e", 1.6, 'stroke-dasharray="6,4"'))
    o.append(T(px + pw - 26, ry - 8, "平均投影射程 Rp", 11.5, "#0f766e", "end", "700"))
    # legend
    lgx, lgy = px + 300, py + 26
    o.append(L(lgx, lgy - 4, lgx + 22, lgy - 4, "#6b5b95", 2))
    o.append(T(lgx + 28, lgy, "电子阻止：每步只丢一点，方向不怎么变", 10.5, "#475569"))
    o.append(L(lgx, lgy + 16, lgx + 22, lgy + 16, "#b8752c", 3))
    o.append(T(lgx + 28, lgy + 20, "核阻止：撞上原子核，大角度拐弯 + 撞出级联", 10.5, "#475569"))
    o.append(T(px + 22, py + ph - 16, "轻离子（B）→ 电子阻止占比大、射程远；重离子（As）→ 核阻止占比大、停得浅、伤得重。", 11.5, "#64748b"))

    # ---- right: two panels ----
    rx = 750
    # (a) stopping powers
    card(o, rx, 100, 410, 190)
    o.append(T(rx + 18, 126, "两种阻止本领谁占上风（示意）", 12.5, "#1f2937", weight="700"))
    gx0, gx1, gy0, gy1 = rx + 46, rx + 386, 148, 262
    o.append(L(gx0, gy1, gx1, gy1, "#94a3b8", 1.2)); o.append(L(gx0, gy0, gx0, gy1, "#94a3b8", 1.2))
    o.append(T(gx1, gy1 + 16, "离子能量 E →", 10.5, "#64748b", "end"))
    o.append(T(gx0 - 6, gy0 + 6, "S", 10.5, "#64748b", "end"))
    # electron stopping ∝ √E ; nuclear stopping: rises then falls
    pts_e, pts_n = [], []
    for i in range(41):
        t = i / 40
        E = t * 1.0
        se = 0.10 + 0.85 * math.sqrt(E) * 0.9
        sn = 0.95 * math.exp(-((math.log((E + 0.04) / 0.13)) ** 2) / 0.85)
        pts_e.append((gx0 + t * (gx1 - gx0), gy1 - se * (gy1 - gy0) * 0.95))
        pts_n.append((gx0 + t * (gx1 - gx0), gy1 - sn * (gy1 - gy0) * 0.95))
    for pts, col, nm in [(pts_e, "#3b6ea5", "Sₑ ∝ √E（电子）"), (pts_n, "#b8752c", "Sₙ（核）")]:
        d = "M" + " L".join("%.1f,%.1f" % p for p in pts)
        o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.6"/>\n')
    o.append(T(gx1 - 4, gy1 - 86, "Sₑ", 11, "#3b6ea5", "end", "700"))
    o.append(T(gx0 + 64, gy1 - 78, "Sₙ", 11, "#b8752c", "start", "700"))
    o.append(T(gx0, gy1 + 16, "低能：核阻止占优（注入能量段）", 10.5, "#64748b"))
    # (b) numbers
    card(o, rx, 302, 410, 198)
    o.append(T(rx + 18, 328, "记住这几个数（非晶 Si，正入射）", 12.5, "#1f2937", weight="700"))
    rows = [
        ("能量（Rp / ΔRp，nm）", "B⁺", "P⁺", "As⁺"),
        ("30 keV", "114 / 48.3", "47.3 / 17.9", "22.6 / 10.2"),
        ("100 keV", "296 / 85.7", "127 / 46.1", "69.2 / 26.1"),
    ]
    for r, row in enumerate(rows):
        yy = 352 + r * 26
        for c, v in enumerate(row):
            o.append(T(rx + 20 + [0, 136, 232, 322][c], yy, v, 11.5 if r else 10.5, ["#64748b", "#3b6ea5", "#b8752c", "#5b4a8c"][c] if r else "#64748b", weight="700" if r == 0 or c == 0 else "600"))
    o.append(T(rx + 18, 438, "同一能量：轻的 B 比重的 As 深 5 倍、散 5 倍。", 11.5, "#334155", weight="600"))
    o.append(T(rx + 18, 462, "（不同教材表差 ±10–30%，本章统一用上表口径）", 10.5, "#94a3b8"))
    o.append(T(rx + 18, 484, "高能段电子阻止主导 → 高能注入深但损伤比例小", 10.5, "#64748b"))

    # bottom formula strip
    o.append(R(40, 516, 1120, 56, "#ffffff", "#dbe4ef", 1.2, 10))
    o.append(T(60, 540, "−dE/dx = N·[Sₙ(E) + Sₑ(E)]", 16, "#1f2937", weight="700"))
    o.append(T(330, 540, "Sₙ 由两体碰撞（Thomas–Fermi 屏蔽）决定，Sₑ ≈ kₑ·√E", 12, "#475569"))
    o.append(T(60, 560, "把这条式子沿路径积分到 E=0 得到总射程 R；再对大量离子统计投影 → Rp（平均深度）与 ΔRp（深度标准差）。", 11.5, "#64748b"))
    save(3, o)

# ============================================================
# fig04 · 高斯分布 + Rp–能量 + 算例
# ============================================================
def fig04():
    W, H = 1200, 620
    o = [svg_open(W, H), bg(W, H), defs_common("f4")]
    o.append(T(40, 44, "注入剖面长什么样：一条高斯，两个参数（Rp、ΔRp），面积就是剂量", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "C(x) = Q / (√(2π)·ΔRp) · exp[ −(x − Rp)² / (2ΔRp²) ]　　峰值 Np = 0.4·Q/ΔRp　　结深 xj = Rp + ΔRp·√(2 ln(Np/NB))", 12.5, "#64748b"))

    # ---- left: three gaussians at 30 keV ----
    px, py, pw, ph = 40, 100, 620, 380
    card(o, px, py, pw, ph)
    o.append(T(px + 22, py + 30, "30 keV 注入 Si：B / P / As 剖面（Q=1×10¹³ 画图；底部算例 ×100 即 10¹⁵）", 12.5, "#1f2937", weight="700"))
    gx0, gx1, gy0, gy1 = px + 62, px + pw - 24, py + 56, py + ph - 46
    # axes
    o.append(L(gx0, gy1, gx1, gy1, "#94a3b8", 1.3)); o.append(L(gx0, gy0, gx0, gy1, "#94a3b8", 1.3))
    for nm in range(0, 500, 100):
        xx = lin(nm, 0, 520, gx0, gx1)
        o.append(L(xx, gy1, xx, gy1 + 5, "#94a3b8", 1))
        o.append(T(xx, gy1 + 19, str(nm), 10.5, "#64748b", "middle"))
    o.append(T((gx0 + gx1) / 2, gy1 + 38, "深度 x（nm）", 11.5, "#64748b", "middle", "600"))
    for e in range(15, 22, 2):
        yy = lin(e, 15, 21, gy1, gy0)
        o.append(L(gx0, yy, gx1, yy, "#eef2f7", 1))
        o.append(T(gx0 - 6, yy + 4, sup10(e), 10, "#94a3b8", "end"))
    o.append(T(gx0 - 44, (gy0 + gy1) / 2, "浓度（cm⁻³）", 11, "#64748b", "middle", "600", 'transform="rotate(-90 %d %d)"' % (gx0 - 44, (gy0 + gy1) / 2)))

    Q = 1e13
    specs = [("B⁺", 114.0, 48.3, "#3b6ea5"), ("P⁺", 47.3, 17.9, "#b8752c"), ("As⁺", 22.6, 10.2, "#6b5b95")]
    for nm, rp, dr, col in specs:
        pts = []
        for i in range(0, 261):
            x = i * 2.0
            c = (Q / (math.sqrt(2 * math.pi) * dr * 1e-7)) * math.exp(-((x - rp) ** 2) / (2 * dr * dr))
            if c < 1e15:
                if pts: break
                continue
            pts.append((lin(x, 0, 520, gx0, gx1), lin(math.log10(c), 15, 21, gy1, gy0)))
        if len(pts) > 1:
            d = "M" + " L".join("%.1f,%.1f" % p for p in pts)
            o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.8" stroke-linecap="round"/>\n')
            # peak marker
            npk = 0.4 * Q / (dr * 1e-7)
            pk = (lin(rp, 0, 520, gx0, gx1), lin(math.log10(npk), 15, 21, gy1, gy0))
            o.append(C(pk[0], pk[1], 4.6, col, "#fff", 1.4))
            pass
    # Rp bracket for B
    yy = gy1 + 8
    o.append(L(lin(114, 0, 520, gx0, gx1), gy0, lin(114, 0, 520, gx0, gx1), gy1, "#3b6ea5", 1, 'stroke-dasharray="4,4" opacity="0.55"'))
    lx0, ly0 = gx1 - 268, gy0 + 8
    o.append(R(lx0, ly0, 262, 76, "#ffffff", "#dbe4ef", 1, 8, 'fill-opacity="0.94"'))
    for i, (nm, rp, dr, col) in enumerate(specs):
        npk = 0.4 * Q / (dr * 1e-7)
        o.append(C(lx0 + 14, ly0 + 15 + i * 21, 4.2, col))
        o.append(T(lx0 + 24, ly0 + 19 + i * 21, "%s  Rp %.1f · ΔRp %.1f nm · Np %s cm⁻³" % (nm, rp, dr, sci(npk)), 10.8, "#334155", weight="600"))

    # ---- right: Rp vs E ----
    rx, ry, rw, rh = 690, 100, 470, 380
    card(o, rx, ry, rw, rh)
    o.append(T(rx + 22, ry + 30, "Rp 随能量增长（双对数，教材表口径）", 12.5, "#1f2937", weight="700"))
    hx0, hx1, hy0, hy1 = rx + 62, rx + rw - 24, ry + 56, ry + rh - 52
    E_tab = [10, 30, 100, 200]
    Rp = {"B⁺": [47.3, 114, 296, 509], "P⁺": [19.9, 47.3, 127, 229], "As⁺": [8.4, 22.6, 69.2, 133]}
    for e in [10, 30, 100, 200]:
        xx = lg(e, 10, 200, hx0, hx1)
        o.append(L(xx, hy0, xx, hy1, "#eef2f7", 1))
        o.append(T(xx, hy1 + 16, "%d keV" % e, 10.5, "#64748b", "middle"))
    for v in [10, 30, 100, 300, 1000]:
        yy = lg(v, 8, 1000, hy1, hy0)
        o.append(L(hx0, yy, hx1, yy, "#eef2f7", 1))
        o.append(T(hx0 - 6, yy + 4, "%d" % v, 10, "#94a3b8", "end"))
    o.append(T(hx0 - 40, (hy0 + hy1) / 2, "Rp（nm）", 11, "#64748b", "middle", "600", 'transform="rotate(-90 %d %d)"' % (hx0 - 40, (hy0 + hy1) / 2)))
    for nm, col in [("B⁺", "#3b6ea5"), ("P⁺", "#b8752c"), ("As⁺", "#6b5b95")]:
        pts = [(lg(e, 10, 200, hx0, hx1), lg(v, 8, 1000, hy1, hy0)) for e, v in zip(E_tab, Rp[nm])]
        d = "M" + " L".join("%.1f,%.1f" % p for p in pts)
        o.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2.6"/>\n')
        for p in pts: o.append(C(p[0], p[1], 3.6, col))
        o.append(T(pts[-1][0] + 6, pts[-1][1] + 4, nm, 11.5, col, "start", "700"))
    o.append(T(rx + 22, ry + rh - 16, "能量翻一倍，Rp 只涨 ~1.6 倍 → 想更深要换更高能的机台", 10.5, "#64748b"))

    # ---- bottom: worked example ----
    by = 496
    o.append(R(40, by, 1120, 104, "#ffffff", "#dbe4ef", 1.2, 10))
    o.append(T(60, by + 26, "随手算一遍（B⁺ 30 keV、Q = 1×10¹⁵ cm⁻²、衬底 NB = 1×10¹⁶ cm⁻³）", 13, "#1f2937", weight="700"))
    steps = [
        ("① 峰值浓度", "Np = 0.4×Q/ΔRp", "= 0.4×10¹⁵ / 4.83×10⁻⁶ cm", "= 8.3×10¹⁹ cm⁻³"),
        ("② 结深（C(xj)=NB）", "xj = Rp + ΔRp·√(2ln(Np/NB))", "= 114 + 48.3×√(2ln 8300) nm", "= 114 + 205 = 319 nm"),
        ("③ 同样剂量换成 As⁺ 30 keV", "ΔRp = 10.2 nm（更窄更集中）", "Np = 3.9×10²⁰ cm⁻³", "已顶到固溶度 → 多出来的不激活"),
    ]
    for i, (a, b, c, d) in enumerate(steps):
        yy = by + 50 + i * 19
        o.append(T(60, yy, a, 11.5, "#334155", weight="700"))
        o.append(T(215, yy, b, 11.5, "#475569"))
        o.append(T(540, yy, c, 11.5, "#475569"))
        o.append(T(850, yy, d, 11.5, "#0f766e" if i < 2 else "#a85c55", weight="700"))
    save(4, o)

# ============================================================
# fig07 · 分析磁铁：r = √(2mV/q)/B，质量分辨
# ============================================================
def fig07():
    W, H = 1200, 610
    o = [svg_open(W, H), bg(W, H), defs_common("f7")]
    o.append(marker("ar-g", "#94a3b8", 8)); o.append(marker("ar-v", "#6b5b95", 8))
    o.append(T(40, 44, "分析磁铁：让不同质量的离子走不同的圆，只留下要的那一种", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "洛伦兹力当向心力：q v B = m v² / r  →  r = √(2 m V / q) / B；磁刚度 Bρ = 1.442×10⁻⁴·√(M[amu]·E[eV]) / z（T·m）", 12.5, "#64748b"))

    px, py, pw, ph = 40, 100, 640, 430
    card(o, px, py, pw, ph)
    o.append(T(px + 22, py + 30, "同一入口、同一能量（示意，半径差已放大）：r ∝ √(m/q)", 12.5, "#1f2937", weight="700"))

    P0 = (px + 120, py + 378)
    R11, R10, R12, RBF = 146.0, 122.0, 170.0, 246.0
    O = (P0[0], P0[1] - R11)
    ri, ro = 102.0, 186.0
    a0, a1 = math.radians(-14), math.radians(98)
    def pol(r, a): return (O[0] + r*math.cos(a), O[1] - r*math.sin(a))
    p1, p2, p3, p4 = pol(ro, a0), pol(ro, a1), pol(ri, a1), pol(ri, a0)
    o.append(P(f"M{p1[0]:.1f},{p1[1]:.1f} A{ro:.1f},{ro:.1f} 0 0 0 {p2[0]:.1f},{p2[1]:.1f} L{p3[0]:.1f},{p3[1]:.1f} A{ri:.1f},{ri:.1f} 0 0 1 {p4[0]:.1f},{p4[1]:.1f} Z",
               "#f6d9b4", "#c98a45", 1.5, 'opacity="0.9"'))
    def pt(R, th): return (P0[0] + R*math.sin(th), P0[1] - R*(1 - math.cos(th)))
    def path(R, th_max, n=44):
        pts = [pt(R, th_max*i/n) for i in range(n+1)]
        return "M" + " L".join("%.1f,%.1f" % p for p in pts)
    def halo(t):   # white halo behind a free text for readability
        return 'paint-order="stroke" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"'

    # incoming
    o.append(L(px + 26, P0[1], P0[0], P0[1], "#475569", 3))
    o.append(arrow(px + 26, P0[1], P0[0] + 4, P0[1], "#475569", 3, "g"))
    o.append(T(px + 28, P0[1] + 20, "混合离子束：BF₂⁺、¹⁰B⁺、¹¹B⁺、¹²C⁺…", 11, "#475569", weight="600"))

    # arcs
    th10, th12 = math.radians(84), math.radians(74)
    # BF2: find theta where it hits outer wall (dist from O reaches ro)
    thbf = math.radians(30)
    for i in range(1, 600):
        th = math.radians(i * 0.1)
        x, y = pt(RBF, th)
        if math.hypot(x - O[0], y - O[1]) >= ro:
            thbf = th; break
    o.append(f'<path d="{path(R10, th10)}" fill="none" stroke="#1f93b3" stroke-width="2.8" stroke-linecap="round"/>\n')
    o.append(f'<path d="{path(R12, th12)}" fill="none" stroke="#c0792a" stroke-width="2.8" stroke-linecap="round"/>\n')
    o.append(f'<path d="{path(RBF, thbf)}" fill="none" stroke="#b0473f" stroke-width="2.8" stroke-linecap="round"/>\n')
    o.append(f'<path d="{path(R11, math.pi/2)}" fill="none" stroke="#6b5b95" stroke-width="3.6" stroke-linecap="round"/>\n')
    e11, e10, e12, ebf = pt(R11, math.pi/2), pt(R10, th10), pt(R12, th12), pt(RBF, thbf)
    for p, col in [(e10, "#1f93b3"), (e12, "#c0792a"), (ebf, "#b0473f"), (e11, "#6b5b95")]:
        o.append(C(p[0], p[1], 5, col, "#fff", 1.4))

    # slit plates (beam vertical at exit)
    o.append(R(e11[0] - 62, e11[1] - 6, 56, 6, "#1f2937", "none", 0, 2))
    o.append(R(e11[0] + 6, e11[1] - 6, 56, 6, "#1f2937", "none", 0, 2))
    o.append(L(e11[0], e11[1] - 4, e11[0], e11[1] - 84, "#6b5b95", 3.6))
    o.append(arrow(e11[0], e11[1] - 50, e11[0], e11[1] - 88, "#6b5b95", 3.6, "v"))
    o.append(T(e11[0] + 14, e11[1] - 96, "¹¹B⁺ 穿过狭缝 → 加速管", 12, "#4c3a86", weight="800", extra=halo(1)))
    o.append(T(e11[0] + 70, e11[1] + 24, "狭缝 ±2 mm", 10.5, "#1f2937", weight="700", extra=halo(1)))

    # labels inside the magnet hole (left) + right of arcs
    o.append(T(px + 28, py + 142, "① ¹⁰B⁺：r 偏小 → 撞内壁", 11, "#1f93b3", weight="700", extra=halo(1)))
    o.append(T(px + 28, py + 160, "（被挡）", 10.5, "#1f93b3", extra=halo(1)))
    o.append(T(px + 28, py + 268, "② ¹²C⁺：r 偏大 → 撞外壁", 11, "#c0792a", weight="700", extra=halo(1)))
    o.append(T(px + 28, py + 286, "（被挡）", 10.5, "#c0792a", extra=halo(1)))
    o.append(T(px + 306, py + 314, "③ BF₂⁺（m/z=49）：r 太大，撞外壁", 11, "#b0473f", weight="700", extra=halo(1)))
    # leader lines for 10B / 12C
    for p, col, tx, ty in [(e10, "#1f93b3", px + 186, py + 150), (e12, "#c0792a", px + 200, py + 276)]:
        o.append(L(tx, ty, p[0], p[1], col, 1.2, 'stroke-dasharray="3,3"'))
    o.append(T(px + 22, py + ph - 16, "（示意；实际磁铁半径 ~0.3–0.5 m，扫磁场 B 就能切换要注入的离子）", 10.5, "#94a3b8"))

    # ---- right: numbers ----
    rx = 700
    card(o, rx, 100, 460, 196)
    o.append(T(rx + 20, 130, "算例：¹¹B⁺ 30 keV，B = 0.25 T", 14, "#1f2937", weight="800"))
    lines = [
        "Bρ = 1.442×10⁻⁴ × √(11 × 30000) = 0.0828 T·m",
        "r = Bρ / B = 0.0828 / 0.25 = 0.331 m = 331 mm",
        "¹⁰B⁺：× √(10/11) = 0.953 → 316 mm（−15 mm）",
        "¹²C⁺：× √(12/11) = 1.044 → 346 mm（+15 mm）",
        "BF₂⁺(49)：× √(49/11) = 2.111 → 698 mm（出界）",
    ]
    for i, s2 in enumerate(lines):
        o.append(T(rx + 20, 156 + i * 25, s2, 12, "#0f766e" if i == 0 else "#334155", weight="700" if i == 0 else "normal"))

    card(o, rx, 308, 460, 222)
    o.append(T(rx + 20, 338, "质量分辨：Δr/r = ½·Δm/m  →  m/Δm = r / (2Δr)", 14, "#1f2937", weight="800"))
    o.append(T(rx + 20, 366, "r = 500 mm、狭缝半宽 Δr = 2 mm：", 12, "#334155"))
    o.append(T(rx + 20, 394, "m/Δm = 500 / (2×2) = 125", 14, "#0f766e", weight="800"))
    bx0, bx1 = rx + 36, rx + 424
    o.append(L(bx0, 442, bx1, 442, "#94a3b8", 1.4))
    for m, col, nm in [(10, "#1f93b3", "¹⁰B"), (11, "#6b5b95", "¹¹B"), (12, "#c0792a", "¹²C")]:
        xx = lin(m, 9.5, 12.5, bx0, bx1)
        o.append(L(xx, 430, xx, 454, col, 3.5))
        o.append(T(xx, 470, nm, 11, col, "middle", "700"))
    xx = lin(11, 9.5, 12.5, bx0, bx1)
    o.append(R(xx - 18, 426, 36, 32, "none", "#6b5b95", 1.2, 4, 'stroke-dasharray="3,2"'))
    o.append(T(rx + 20, 496, "分辨本领 ≥ 11.5 才分得开 ¹¹B 与 ¹²C：半径大、狭缝窄 → 挑得干净。", 11.5, "#64748b"))
    o.append(T(rx + 20, 516, "除了 ¹⁰B/¹²C，还要挡掉金属沾污（Fe、Cu…）——纯度靠磁铁 + 狭缝。", 10.8, "#64748b"))
    save(7, o)

# ============================================================
# fig08 · 剂量、束流与时间；三类机台
# ============================================================
def fig08():
    W, H = 1200, 640
    o = [svg_open(W, H), bg(W, H), defs_common("f8")]
    o.append(marker("ar-g", "#94a3b8", 8))
    o.append(T(40, 44, "剂量是「数」出来的：Q = 束流 × 时间 ÷ 面积；机台按能量 × 束流分三类", 23, "#1f2937", weight="800"))
    o.append(T(40, 70, "Q（cm⁻²）= (1/A)·∫ I/q dt ≈ I·t/(q·A)。法拉第杯量束流 I，计时 t 由设备积分到设定剂量自动停。", 12.5, "#64748b"))

    # ---- left top: formula & worked example ----
    card(o, 40, 100, 560, 250)
    o.append(T(60, 130, "算一遍：300 mm 晶圆、Q = 1×10¹⁵ cm⁻²、束流 I = 10 mA", 13.5, "#1f2937", weight="800"))
    o.append(T(60, 158, "A = π·(15 cm)² = 706.9 cm²", 12.5, "#334155"))
    o.append(T(60, 182, "N总 = Q·A = 1×10¹⁵ × 706.9 = 7.07×10¹⁷ 个离子", 12.5, "#334155"))
    o.append(T(60, 206, "电荷 = N总·q = 7.07×10¹⁷ × 1.602×10⁻¹⁹ = 0.113 C", 12.5, "#334155"))
    o.append(T(60, 230, "t = 0.113 C ÷ 0.010 A = 11.3 s　（这是物理下限，不含换片/稳定）", 13, "#0f766e", weight="800"))
    # mini table of t for I
    o.append(T(60, 264, "同一剂量（1×10¹⁵）、不同束流：", 11.5, "#64748b", weight="700"))
    for i, (I, t) in enumerate([("2 mA", "56.6 s"), ("5 mA", "22.6 s"), ("10 mA", "11.3 s"), ("20 mA", "5.7 s")]):
        xx = 60 + i * 128
        o.append(R(xx, 274, 118, 56, "#f8fafc", "#dbe4ef", 1, 8))
        o.append(T(xx + 59, 296, I, 13, "#3b6ea5", "middle", "800"))
        o.append(T(xx + 59, 318, t, 12.5, "#1f2937", "middle", "700"))
    o.append(T(60, 344, "束流功率 P = I×E：10 mA × 60 keV = 600 W 砸在整片晶圆上 → 必须背面冷却/机械扫描散热。", 11, "#a85c52"))

    # ---- left bottom: dose vs energy map (三类机台) ----
    card(o, 40, 366, 560, 250)
    o.append(T(60, 394, "三类注入机：能量 × 束流（剂量）各守一段（对数坐标，示意）", 12.5, "#1f2937", weight="700"))
    gx0, gx1, gy0, gy1 = 100, 575, 414, 552
    # x: energy 0.1 keV .. 20 MeV (log), y: dose 1e10..1e17 (log)
    def EX(e): return lg(e, 0.1, 2e4, gx0, gx1)
    def DY(d): return lg(d, 1e10, 1e17, gy1, gy0)
    for e, lab in [(0.2, "0.2"), (1, "1"), (10, "10"), (100, "100"), (1000, "1k"), (10000, "10k")]:
        o.append(L(EX(e), gy0, EX(e), gy1, "#eef2f7", 1))
        o.append(T(EX(e), gy1 + 14, lab, 10, "#94a3b8", "middle"))
    for d in [1e11, 1e13, 1e15, 1e16]:
        o.append(L(gx0, DY(d), gx1, DY(d), "#eef2f7", 1))
        o.append(T(gx0 - 6, DY(d) + 4, "10^%d" % int(math.log10(d)), 10, "#94a3b8", "end"))
    o.append(T((gx0 + gx1) / 2, gy1 + 30, "能量（keV，对数）→ 越往右越深", 10.5, "#64748b", "middle", "600"))
    o.append(T(gx0 - 46, (gy0 + gy1) / 2, "剂量（cm⁻²）", 10.5, "#64748b", "middle", "600", 'transform="rotate(-90 %d %d)"' % (gx0 - 46, (gy0 + gy1) / 2)))
    # three zones
    zones = [
        (0.2, 100, 1e13, 1e16, "#3b6ea5", "低能大束流", "0.2–100 keV\nmA–数十 mA\n源漏 / 栅 / 超浅结"),
        (100, 1000, 1e11, 1e16, "#b8752c", "中束流", "0.1–1 MeV\nμA–mA\n阱 / Vt / LDD"),
        (200, 15000, 1e11, 1e13, "#6b5b95", "高能", "0.2–15 MeV\nμA 级\n深阱 / CIS / 功率"),
    ]
    for e0, e1, d0, d1, col, nm, desc in zones:
        x_a, x_b, y_a, y_b = EX(e0), EX(e1), DY(d1), DY(d0)
        o.append(R(x_a, y_a, x_b - x_a, y_b - y_a, col, col, 1.5, 8, 'fill-opacity="0.13" stroke-opacity="0.7"'))
        cx = (x_a + x_b) / 2
        o.append(T(cx, y_a + 19, nm, 12.5, col, "middle", "800"))
        lines = desc.split("\n")
        # 窄块里把字排到框外左侧/右侧会出界 → 统一居中、最多 3 行小字
        for i, ln in enumerate(lines):
            o.append(T(cx, y_a + 36 + i * 14, ln, 9.6, "#334155", "middle"))
    o.append(T(40, 634, "框内为典型能量段与用途。新一代机台向两端延伸（如高能大束流 H200 覆盖 <10 keV 到 >400 keV 的功率器件注入）。", 11, "#94a3b8"))

    # ---- right: 一台机台长什么样（五段流水线） & 剂量精度 ----
    rx, ry, rw, rh = 620, 100, 540, 516
    card(o, rx, ry, rw, rh)
    o.append(T(rx + 22, ry + 30, "一台机台的五个关口（每一步都在筛掉不该进晶圆的东西）", 13, "#1f2937", weight="800"))
    steps = [
        ("① 离子源", "BF₃ / PH₃ / AsH₃ 电离成等离子体；灯丝或 RF 加热", "#b8752c"),
        ("② 引出 + 质量分析", "kV 级引出；90° 磁铁按 m/q 挑选；分辨狭缝挡掉杂质", "#0f766e"),
        ("③ 加速（或减速）", "多级电极环：keV → MeV；低能大束流靠「减速」保束流", "#6b5b95"),
        ("④ 聚焦 + 扫描", "四极透镜 → 静电板 / 机械扫描盘：束斑铺满 300 mm，均匀性 <1% (1σ)", "#3b6ea5"),
        ("⑤ 端站", "7° 倾斜 + 法拉第杯积分剂量 + 电子淋浴中和 + 背面冷却", "#a85c55"),
    ]
    for i, (nm, ds, col) in enumerate(steps):
        yy = ry + 54 + i * 66
        o.append(C(rx + 40, yy + 20, 15, col, "none", 2.2))
        o.append(T(rx + 40, yy + 24.5, str(i + 1), 12, col, "middle", "800"))
        o.append(T(rx + 66, yy + 12, nm, 13, "#1f2937", weight="800"))
        o.append(T(rx + 66, yy + 32, ds, 11.5, "#475569"))
        if i < 4:
            o.append(L(rx + 40, yy + 37, rx + 40, yy + 62, col, 1.6, 'stroke-dasharray="3,3" opacity="0.6"'))
    o.append(L(rx + 22, ry + 388, rx + rw - 22, ry + 388, "#e2e8f0", 1))
    o.append(T(rx + 22, ry + 412, "三个参数各管一件事：", 12.5, "#1f2937", weight="800"))
    tri = [("剂量 Q", "浓度 / 面密度", "#3b6ea5"), ("能量 E", "深度 Rp", "#6b5b95"), ("角度 tilt/twist", "形状（沟道、阴影）", "#b8752c")]
    for i, (a, b, col) in enumerate(tri):
        xx = rx + 22 + i * 170
        o.append(R(xx, ry + 424, 160, 56, "#f8fafc", col, 1.2, 8))
        o.append(T(xx + 10, ry + 445, a, 12.5, col, weight="800"))
        o.append(T(xx + 10, ry + 466, "→ " + b, 11.5, "#334155"))
    o.append(T(rx + 22, ry + 502, "行业侧写（公开口径量级）：AMAT（VIISta）≈63%、Axcelis（Purion）≈21%（2024 销量口径）。", 10.5, "#64748b"))
    save(8, o)

if __name__ == "__main__":
    fig01(); fig02(); fig03(); fig04(); fig07(); fig08()

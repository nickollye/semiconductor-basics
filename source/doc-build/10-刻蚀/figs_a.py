# -*- coding: utf-8 -*-
"""fig01-fig04, fig07 (pure SVG diagrams). Outputs to _build/figs/figNN.svg"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

OUT = os.path.join(os.path.dirname(__file__), "figs")
os.makedirs(OUT, exist_ok=True)


def save(no, s):
    s = s + "\n</svg>\n"
    open(os.path.join(OUT, "fig%02d.svg" % no), "w", encoding="utf-8").write(s)
    print("fig%02d ok  %d chars" % (no, len(s)))


# ============================================================
# fig01 · 刻蚀在流程里的位置
# ============================================================
def fig01():
    W, H = 1200, 620
    o = [svg_open(W, H), bg(W, H), defs_common("f1")]
    o.append(T(40, 46, "前道的一层膜：光刻只画在胶上，刻蚀才把图形搬进材料", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "前道五步循环：氧化 → 光刻 → 刻蚀 → 掺杂 → 退火。刻蚀是「图形的执行」——决定图形进材料后直不直、准不准、干不干净。", 13, "#64748b"))

    cards = [
        ("01", "氧化", "长一层 SiO₂", "#f8fbff", "#c9d6e5", "#334155", "#64748b"),
        ("02", "光刻", "把图形画在胶上", "#f8fbff", "#c9d6e5", "#334155", "#64748b"),
        ("03", "刻蚀", "把图形搬进材料", "#fff8ef", "#b8752c", "#a85c1c", "#a85c1c"),
        ("04", "掺杂", "往里加杂质", "#f8fbff", "#c9d6e5", "#334155", "#64748b"),
        ("05", "退火", "激活 + 修复", "#f8fbff", "#c9d6e5", "#334155", "#64748b"),
    ]
    x0, cw, gap, cy, ch = 48, 196, 28, 98, 92
    for i, (no, name, sub, fill, st, tc, sc) in enumerate(cards):
        x = x0 + i * (cw + gap)
        hi = (i == 2)
        o.append(R(x, cy, cw, ch, fill, st, 2.4 if hi else 1.4, 12))
        o.append(T(x + 16, cy + 24, no, 12, "#b8752c" if hi else "#94a3b8", weight="700"))
        o.append(T(x + cw / 2, cy + 54, name, 22, tc, "middle", "800"))
        o.append(T(x + cw / 2, cy + 76, sub, 12, sc, "middle", "600" if hi else "normal"))
        if i < 4:
            o.append(arrow(x + cw + 5, cy + ch / 2, x + cw + gap - 5, cy + ch / 2, "#94a3b8", 1.8, "g"))

    # ---------- left panel: before etch ----------
    px, py, pw, ph = 48, 226, 536, 322
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(px + 20, py + 30, "刻蚀前：图形只在胶里", 16, "#1f2937", weight="700"))
    o.append(T(px + 20, py + 50, "光刻结束，SiO₂ 还是整片完整的", 12, "#64748b"))

    dx, dw = px + 24, 392
    ysi, hsi = 452, 62
    hox, hpr = 46, 26
    yox = ysi - hox
    ypr = yox - hpr
    bars = [(0.04, 0.155), (0.20, 0.315), (0.36, 0.475), (0.52, 0.635), (0.68, 0.795), (0.84, 0.955)]
    o.append(layer(dx, ysi, dw, hsi, "url(#f1si)", "#55637a"))
    o.append(layer(dx, yox, dw, hox, "url(#f1ox)", "#5b85b5"))
    for a, b in bars:
        o.append(R(dx + dw * a, ypr, dw * (b - a), hpr, "url(#f1pr)", "#b97a2f", 1.1, 2))

    # ion arrows into gaps
    gaps = [((bars[i][1] + bars[i + 1][0]) / 2) for i in range(5)]
    for g in gaps:
        cx = dx + dw * g
        o.append(arrow(cx, 352, cx, yox - 3, "#6b5b95", 2.0, "v"))
        o.append(C(cx, 344, 3.2, "#6b5b95"))
    o.append(chip(px + 150, 300, 170, 26, "离子 + 自由基 向下", "#f4f0ff", "#b9a6dd", "#4c3a86", 11.5, "600", 13))

    # right-side labels with leader lines
    lx = dx + dw + 16
    o.append(L(dx + dw * 0.87, ypr + 12, lx - 4, ypr + 4, "#b97a2f", 1.2, 'stroke-dasharray="3,3"'))
    o.append(T(lx, ypr + 8, "光刻胶（掩模）", 12, "#8a5a1e", weight="700"))
    o.append(T(lx, yox + 20, "SiO₂ 目标层", 12, "#2b5c8f", weight="700"))
    o.append(T(lx, yox + 36, "厚 500 nm", 11, "#5b85b5"))
    o.append(T(lx, ysi + 26, "Si 衬底", 12, "#334155", weight="700"))
    o.append(T(lx, ysi + 43, "(100) 单晶", 10.5, "#64748b"))

    # ---------- right panel: after etch ----------
    qx, qy, qw, qh = 616, 226, 536, 322
    o.append(R(qx, qy, qw, qh, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(qx + 20, qy + 30, "刻蚀后：图形进了材料", 16, "#1f2937", weight="700"))
    o.append(T(qx + 20, qy + 50, "胶只当掩模，图形由离子+化学「刻」进 SiO₂", 12, "#64748b"))

    ex, ew = qx + 24, 392
    o.append(layer(ex, ysi, ew, hsi, "url(#f1si)", "#55637a"))
    o.append(layer(ex, yox, ew, hox, "url(#f1ox)", "#5b85b5"))
    # resist bars eroded (20% thinner)
    for a, b in bars:
        cw_ = ew * (b - a)
        o.append(R(ex + ew * a + 2.5, ypr + 9, cw_ - 5, hpr - 9, "url(#f1pr)", "#b97a2f", 1.1, 2))
    # trenches with 88-90 deg taper, penetrating 6 px into Si
    for g in gaps:
        cx = ex + ew * g
        topw, botw, depth = 13, 7, hox + 6
        o.append(P(f"M{cx - topw:.1f},{(yox):.1f} L{cx + topw:.1f},{(yox):.1f} L{cx + botw:.1f},{(yox + depth):.1f} L{cx - botw:.1f},{(yox + depth):.1f} Z",
                   "#eef3f9", "#4a78ab", 1.2))
        o.append(L(cx - topw + 0.5, yox + 1, cx - botw + 0.5, yox + depth, "#3b6ea5", 1.0))

    lx2 = ex + ew + 14
    o.append(L(ex + ew * 0.92, ypr + 14, lx2 - 4, ypr + 6, "#b97a2f", 1.2, 'stroke-dasharray="3,3"'))
    o.append(T(lx2, ypr + 8, "胶 −20%", 11.5, "#8a5a1e", weight="700"))
    o.append(T(lx2, yox + 16, "侧壁 88–90°", 11.5, "#2b5c8f", weight="700"))
    o.append(T(lx2, yox + 32, "深 500 nm", 10.5, "#5b85b5"))
    o.append(T(lx2, ysi + 24, "Si 损失 <5 nm", 11.5, "#a85c55", weight="700"))
    o.append(T(lx2, ysi + 41, "选择比 ≥20:1", 10.5, "#64748b"))

    o.append(T(W / 2, 592, "光刻决定图形「在哪里」；刻蚀决定图形能不能原样、垂直、干净地「进到材料里」。刻歪任何一刀，整片报废。",
               13.5, "#334155", "middle", "600"))
    save(1, "".join(o))


# ============================================================
# fig02 · 图形转移的三种结局
# ============================================================
def fig02():
    W, H = 1200, 600
    o = [svg_open(W, H), bg(W, H), defs_common("f2")]
    o.append(T(40, 46, "同样一张胶图形，刻蚀只有三种结局：欠刻、刚好、过刻", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "理想是「各向异性」：只往下走，不往旁边走，到下层就停。现实里三个量同时决定结局：速率、方向性、选择比。", 13, "#64748b"))

    panels = [
        dict(title="① 欠刻（没刻到底）", tag="开路 · 残膜", tagcol="#a85c55", tagbg="#fbf0ef",
             sub="沟槽没到底，底部还剩一层 SiO₂"),
        dict(title="② 正常（各向异性）", tag="合格", tagcol="#3f7a55", tagbg="#eef7f1",
             sub="侧壁垂直；胶 26→22 nm；下层过刻 <5%"),
        dict(title="③ 过刻 + 侧蚀", tag="底切 · 下层损伤", tagcol="#a85c55", tagbg="#fbf0ef",
             sub="横向也刻，底部打穿 Si，胶下面被掏空"),
    ]
    px0, pw, gap = 48, 352, 24
    y0, ph = 98, 344
    for i, p in enumerate(panels):
        x = px0 + i * (pw + gap)
        o.append(R(x, y0, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
        o.append(T(x + 18, y0 + 28, p["title"], 14.5, "#1f2937", weight="700"))
        tw = 12 * len(p["tag"]) + 20
        o.append(R(x + pw - tw - 14, y0 + 12, tw, 22, p["tagbg"], "none", 0, 11))
        o.append(T(x + pw - tw / 2 - 14, y0 + 27, p["tag"], 10.5, p["tagcol"], "middle", "700"))
        o.append(T(x + 18, y0 + 48, p["sub"], 11.5, "#64748b"))

        dx, dw = x + 22, pw - 44
        ysi, hsi = y0 + 252, 54
        hox, hpr = 44, 24
        yox = ysi - hox
        ypr = yox - hpr
        bars = [(0.03, 0.14), (0.185, 0.30), (0.345, 0.46), (0.505, 0.62), (0.665, 0.78), (0.825, 0.95)]
        gaps = [((bars[k][1] + bars[k + 1][0]) / 2) for k in range(5)]
        o.append(layer(dx, ysi, dw, hsi, "url(#f2si)", "#55637a"))
        o.append(layer(dx, yox, dw, hox, "url(#f2ox)", "#5b85b5"))

        if i == 0:
            # partial etch, residual oxide at bottom (light blue cap)
            for g in gaps:
                cx = dx + dw * g
                topw, botw, dep = 11, 8, 26
                o.append(R(cx - topw, yox, topw * 2, dep, "#eef3f9", "#4a78ab", 1.1))
                o.append(R(cx - botw, yox + dep, botw * 2, 8, "#9fc0e2", "#4a78ab", 1.1))
            o.append(R(dx + dw * 0.50 - 56, yox + 12, 112, 17, "#ffffff", "none", 0, 8, 'opacity=".88"'))
            o.append(T(dx + dw * 0.50, yox + 24.5, "残膜 ~200 nm", 10.5, "#2b5c8f", "middle", "700"))
        elif i == 1:
            for g in gaps:
                cx = dx + dw * g
                topw, botw = 11, 9
                o.append(P(f"M{cx - topw:.1f},{yox} L{cx + topw:.1f},{yox} L{cx + botw:.1f},{ysi} L{cx - botw:.1f},{ysi} Z",
                           "#eef3f9", "#4a78ab", 1.1))
            o.append(R(dx + dw * 0.50 - 52, yox + 12, 104, 17, "#ffffff", "none", 0, 8, 'opacity=".88"'))
            o.append(T(dx + dw * 0.50, yox + 24.5, "停在下层表面", 10.5, "#2b5c8f", "middle", "700"))
        else:
            for g in gaps:
                cx = dx + dw * g
                topw = 11
                # undercut cavity under resist + into Si
                o.append(P(f"M{cx - topw:.1f},{yox} L{cx + topw:.1f},{yox} L{cx + 15:.1f},{yox + 30} L{cx + 12:.1f},{ysi + 12} L{cx - 12:.1f},{ysi + 12} L{cx - 15:.1f},{yox + 30} Z",
                           "#eef3f9", "#a85c55", 1.2))
                o.append(P(f"M{cx - 15:.1f},{yox + 30} L{cx - 24:.1f},{yox + 38} L{cx - 24:.1f},{yox + 44} L{cx - 15:.1f},{yox + 44} Z",
                           "#eef3f9", "#a85c55", 1.0))
                o.append(P(f"M{cx + 15:.1f},{yox + 30} L{cx + 24:.1f},{yox + 38} L{cx + 24:.1f},{yox + 44} L{cx + 15:.1f},{yox + 44} Z",
                           "#eef3f9", "#a85c55", 1.0))
            o.append(R(dx + 40, ysi + 14, dw - 80, 19, "#ffffff", "none", 0, 9, 'opacity=".90"'))
            o.append(T(dx + dw * 0.52, ysi + 27.5, "Si 被打进去 12 px（≈60 nm）", 10.5, "#a85c55", "middle", "700"))

        # resist bars drawn last (cavities tuck under them)
        for a, b in bars:
            o.append(R(dx + dw * a, ypr, dw * (b - a), hpr, "url(#f2pr)", "#b97a2f", 1.1, 2))
        if i == 2:
            o.append(T(dx + 4, ypr - 8, "胶底被掏空（侧蚀）", 10.5, "#a85c55", weight="700"))

        # verdict line
        vy = y0 + ph + 26
        o.append(L(x + 6, vy - 14, x + pw - 6, vy - 14, "#e2e8f0", 1))
        o.append(T(x + 18, vy + 6, ["结果：接触孔没打开，电阻高 / 开路", "结果：CD 准、侧壁直、下层完好", "结果：漏电、栅氧击穿、T-top 断线"][i],
                   12, p["tagcol"], weight="700"))

    # bottom: formulas & iso vs aniso
    by, bh = 502, 76
    o.append(R(48, by, 520, bh, "#ffffff", "#dbe4ef", 1.2, 10))
    o.append(T(68, by + 26, "两个定义（先定尺子再谈好坏）", 13, "#1f2937", weight="700"))
    o.append(T(68, by + 48, "各向异性 A = 1 − R横向 / R纵向     选择比 S = ER目标 / ER掩模(或下层)", 12.5, "#2b5c8f", weight="700"))
    o.append(T(68, by + 67, "A = 1 → 只往下走；A = 0 → 各方向同速（湿法）。S = 100 → 刻 100 nm 目标只吃 1 nm 掩模。", 11, "#64748b"))

    o.append(R(586, by, 566, bh, "#ffffff", "#dbe4ef", 1.2, 10))
    o.append(T(606, by + 26, "两种刻蚀的剖面", 13, "#1f2937", weight="700"))
    # mini iso
    mx, my = 612, by + 40
    o.append(R(mx, my, 80, 22, "#8fa6c0", "#55637a", 1))
    o.append(P(f"M{mx + 32},{my} L{mx + 48},{my} L{mx + 56},{my + 20} L{mx + 24},{my + 20} Z", "#f4f7fb", "#a85c55", 1.2))
    o.append(T(mx + 92, my + 15, "各向同性（湿法 / 纯化学）：横向 = 纵向 → 钻蚀", 11.5, "#a85c55", weight="600"))
    # mini aniso
    mx2, my2 = 612, by + 66
    o.append(R(mx2, my2 - 8, 80, 22, "#8fa6c0", "#55637a", 1))
    o.append(R(mx2 + 32, my2 - 8, 16, 22, "#f4f7fb", "#3f7a55", 1.2, 0))
    o.append(T(mx2 + 92, my2 + 7, "各向异性（离子辅助）：纵向 ≫ 横向 → 垂直", 11.5, "#3f7a55", weight="600"))
    save(2, "".join(o))


# ============================================================
# fig03 · 腔里同时发生的四件事
# ============================================================
def fig03():
    W, H = 1200, 630
    o = [svg_open(W, H), bg(W, H), defs_common("f3")]
    o.append(T(40, 46, "刻蚀腔里同时发生的四件事：少一件，图形就歪", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "不是「药水把材料溶掉」。是四个过程在同一个表面上竞争：离子往下打、自由基四处反应、聚合物护侧壁、产物被抽走。", 13, "#64748b"))

    # ---------- left chamber schematic ----------
    px, py, pw, ph = 48, 96, 560, 500
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(px + 18, py + 26, "一个 300 mm 刻蚀腔的剖面（简化）", 13.5, "#1f2937", weight="700"))

    cx, cw = px + 34, pw - 68  # 492 wide
    ysh, hsh = py + 46, 18      # showerhead
    ypl0 = ysh + hsh
    ypl1 = py + 300             # plasma bottom / sheath top
    ysheath = py + 330
    o.append(R(cx, ysh, cw, hsh, "#b9c4d4", "#7c8ba0", 1.2, 3))
    for k in range(17):
        o.append(C(cx + 18 + k * (cw - 36) / 16, ysh + hsh - 2, 2, "#3a4652"))
    o.append(T(cx + 10, ysh - 6, "喷淋头（上电极）", 11, "#64748b"))
    o.append(T(cx + cw - 10, ysh - 6, "C₄F₈ / Ar / O₂ →", 10.5, "#94a3b8", "end"))

    o.append(R(cx, ypl0, cw, ypl1 - ypl0, "url(#f3pl)", "none", 0))
    o.append(T(cx + 12, ypl0 + 20, "等离子体", 12, "#4c3a86", weight="700"))
    o.append(T(cx + 12, ypl0 + 36, "n ≈ 10¹⁰–10¹² cm⁻³", 10.5, "#6b5b95"))

    # sheath band
    o.append(R(cx, ypl1, cw, ysheath - ypl1, "#efeafb", "#b9a6dd", 1, 0, 'stroke-dasharray="4,3"'))
    o.append(R(cx + 6, ypl1 - 23, 206, 19, "#f7f4ff", "#d3c6ee", 0.9, 9))
    o.append(T(cx + 13, ypl1 - 9, "鞘层：电场加速区（0.2–0.4 mm）", 10.5, "#5b4a93", weight="700"))

    # wafer stack
    ysi = ysheath + 94
    hsi = 46
    hox, hpr = 36, 20
    yox = ysi - hox
    ypr = yox - hpr
    o.append(R(cx, ysheath, cw, ysi - ysheath, "#eef2f7", "none", 0))  # empty space above wafer? no: sheath + gap
    # actually stack sits right below sheath:
    ypr = ysheath + 6
    yox = ypr + hpr
    ysi = yox + hox
    o.append(layer(cx, ysi, cw, hsi, "url(#f3si)", "#55637a"))
    o.append(layer(cx, yox, cw, hox, "url(#f3ox)", "#5b85b5"))
    bars = [(0.03, 0.15), (0.21, 0.33), (0.39, 0.51), (0.57, 0.69), (0.75, 0.87)]
    for a, b in bars:
        o.append(R(cx + cw * a, ypr, cw * (b - a), hpr, "url(#f3pr)", "#b97a2f", 1.1, 2))
    # trenches cut in oxide at gaps (shallow, mid-process)
    gaps = [((bars[k][1] + bars[k + 1][0]) / 2) for k in range(4)]
    for g in gaps:
        gx = cx + cw * g
        o.append(P(f"M{gx - 13},{yox} L{gx + 13},{yox} L{gx + 10},{yox + 30} L{gx - 10},{yox + 30} Z", "#eef3f9", "#4a78ab", 1.1))
        # polymer on bottom & sidewall (orange)
        o.append(L(gx - 13, yox, gx - 10, yox + 30, "#d98a3d", 3))
        o.append(L(gx + 13, yox, gx + 10, yox + 30, "#d98a3d", 3))
        o.append(L(gx - 10, yox + 30, gx + 10, yox + 30, "#d98a3d", 3))
    # ESC below
    o.append(R(cx - 8, ysi + hsi, cw + 16, 30, "#dfe3ea", "#9aa6b8", 1.2, 4))
    o.append(R(cx - 8, ysi + hsi + 30, cw + 16, 28, "#aeb9c9", "#7c8ba0", 1.2, 4))
    o.append(T(cx + cw + 0, ysi + hsi + 50, "ESC + 下电极（RF 偏压）", 10.5, "#64748b", "end"))

    # ① ions (violet +, down)
    for g in gaps:
        gx = cx + cw * g
        for yy in (ypl0 + 78, ypl0 + 48, ysheath + 16):
            o.append(C(gx, yy, 5.2, "#6b5b95"))
            o.append(T(gx, yy + 3.4, "+", 9, "#ffffff", "middle", "700"))
        o.append(arrow(gx, ysheath - 40, gx, yox - 5, "#6b5b95", 2.0, "v"))
    # ② radicals (cyan dots, wiggly)
    import random
    rnd = random.Random(7)
    for _ in range(46):
        rx = cx + 16 + rnd.random() * (cw - 32)
        ry = ypl0 + 12 + rnd.random() * (ypl1 - ypl0 - 20)
        o.append(C(round(rx, 1), round(ry, 1), 2.6, "#2f8fb3"))
    for g in gaps[:3]:
        gx = cx + cw * g
        o.append(P(f"M{gx + 42},{yox - 26} q -6,8 0,14 q 6,8 0,14 q -5,8 2,14", "none", "#2f8fb3", 1.6))
    # ④ products (gray bubbles up from the center trench)
    gx4 = cx + cw * gaps[2]
    for k, yy in enumerate((yox + 14, yox + 2, yox - 16, yox - 34)):
        o.append(C(gx4 - 8 + (k % 2) * 18, yy, 4.2 + k * 0.5, "#cfd8e3", "#7c8ba0", 1.0))
    o.append(arrow(gx4 + 6, yox - 2, gx4 + 2, yox - 62, "#7c8ba0", 1.8, "g"))
    # ③ polymer label arrows
    o.append(arrow(cx + cw * 0.99, ypr - 34, cx + cw * 0.975, ypr + 2, "#d98a3d", 1.8, "o"))
    # minor product bubbles on other gaps
    for g in (gaps[1], gaps[3]):
        gx = cx + cw * g
        for k, yy in enumerate((yox + 6, yox - 10)):
            o.append(C(gx + 16 - k * 10, yy, 3.6, "#cfd8e3", "#8fa0b4", 1.0))
        o.append(arrow(gx + 22, yox + 2, gx + 18, yox - 34, "#7c8ba0", 1.4, "g"))

    # numbered badges on schematic
    def badge(x, y, n, col):
        o.append(C(x, y, 12, col, "#ffffff", 2))
        o.append(T(x, y + 4, str(n), 12, "#ffffff", "middle", "800"))
    badge(cx + 16, ypl0 + 72, 1, "#6b5b95")
    badge(cx + cw - 26, ypl0 + 96, 2, "#2f8fb3")
    badge(cx + cw - 22, ypr - 12, 3, "#d98a3d")
    badge(cx + cw * gaps[2] + 34, yox - 52, 4, "#7c8ba0")
    # small legend in schematic
    o.append(T(cx + 8, py + ph - 14, "① 离子  ② 自由基  ③ 聚合物  ④ 产物", 11, "#64748b"))

    # ---------- right: 4 cards + synergy ----------
    rx, rw = 628, 524
    cards = [
        ("1", "#6b5b95", "离子轰击：只有它是垂直的",
         "穿过鞘层被加速，垂直砸向晶圆；能量 100–500 eV。作用：打通底部聚合物、给化学反应供能、把产物打下来。"),
        ("2", "#2f8fb3", "自由基化学：快，但四面八方",
         "F*、Cl*、CFx* 中性粒子扩散到表面，与 Si / SiO₂ 反应。化学本身各向同性；提供高选择比，也造成侧蚀。"),
        ("3", "#d98a3d", "聚合物钝化：只护侧壁",
         "C₄F₈ / CHF₃ 等氟碳气体在表面沉积一层碳氟链（几 nm）。侧壁几乎没有离子轰击 → 膜留下 → 横向被挡住。"),
        ("4", "#7c8ba0", "产物必须走：走不掉就停",
         "SiF₄↑、CO↑、SiCl₄↑、WF₆↑ 被抽走；|Cu 没有易挥发产物 → 只能先挖沟再填铜。"),
    ]
    cy0, chh, cgg = 96, 98, 10
    for i, (n, col, title, body) in enumerate(cards):
        y = cy0 + i * (chh + cgg)
        o.append(R(rx, y, rw, chh, "#ffffff", "#dbe4ef", 1.2, 10))
        o.append(R(rx, y, 5, chh, col, "none", 0, 2))
        o.append(C(rx + 30, y + 30, 13, col))
        o.append(T(rx + 30, y + 34.5, n, 13, "#ffffff", "middle", "800"))
        o.append(T(rx + 52, y + 34, title, 14.5, "#1f2937", weight="700"))
        lines = []
        for seg in body.split("|"):
            lines += wrap_cn(seg, 35)
        for k, ln in enumerate(lines[:3]):
            o.append(T(rx + 20, y + 58 + k * 17, ln, 11.5, "#475569"))

    # synergy strip
    sy = cy0 + 4 * (chh + cgg) + 2
    o.append(R(rx, sy, rw, 84, "#fffaf2", "#f0d9b8", 1.2, 10))
    o.append(T(rx + 16, sy + 24, "协同效应：离子 + 化学 ≠ 各自相加", 13, "#8a5a1e", weight="700"))
    # bars
    bx, by, bw = rx + 20, sy + 46, 110
    data = [("纯化学（F 自由基）", 1, "#9fc0e2"), ("纯物理（Ar⁺ 溅射）", 1, "#b9c4d4"), ("离子 + 化学 同时", 14, "#d98a3d")]
    rows_y = [by, by + 14, by + 28]
    for k, (lab, val, col) in enumerate(data):
        yy = rows_y[k]
        o.append(T(bx + 150, yy + 4, lab, 10.5, "#475569", "end"))
        wbar = 20 + (val / 14) * 190
        o.append(R(bx + 158, yy - 4, wbar, 8, col, "none", 0, 4))
        o.append(T(bx + 163 + wbar, yy + 4, "%d×" % val, 10.5, "#475569", weight="700"))
    o.append(T(rx + rw - 14, sy + 24, "Coburn & Winters, 1979", 10, "#94a3b8", "end"))
    save(3, "".join(o))


# ============================================================
# fig04 · 鞘层与离子定向
# ============================================================
def fig04():
    W, H = 1200, 620
    o = [svg_open(W, H), bg(W, H), defs_common("f4")]
    o.append(T(40, 46, "为什么离子是垂直的：鞘层把「化学反应」变成「定向刻蚀」", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "等离子体内部是乱的；晶圆前面的薄薄一层鞘层（0.2–0.4 mm）里，电场把正离子全部拉成垂直入射。", 13, "#64748b"))

    # ---------- left schematic ----------
    px, py, pw, ph = 48, 96, 560, 500
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(px + 18, py + 26, "平行板 CCP 腔：从等离子体到晶圆的电势", 13.5, "#1f2937", weight="700"))

    cx0, cx1 = px + 58, px + 384
    ytop = py + 54
    o.append(R(cx0, ytop, cx1 - cx0, 20, "#b9c4d4", "#7c8ba0", 1.1, 3))
    for k in range(12):
        o.append(C(cx0 + 16 + k * (cx1 - cx0 - 32) / 11, ytop + 16, 2.2, "#3a4652"))
    o.append(T(cx0 + 4, ytop - 8, "上电极（喷淋头，接地）", 11, "#64748b"))
    o.append(T(cx0 + 4, ytop + 38, "等离子体   n ≈ 10¹¹ cm⁻³，Tₑ ≈ 3 eV", 11, "#5b4a93", weight="700"))

    ypl0, ypl1 = ytop + 24, py + 300
    o.append(R(cx0, ypl0, cx1 - cx0, ypl1 - ypl0, "url(#f4pl)", "none", 0))
    # random wiggly electron/ion paths in plasma (few)
    for k in range(4):
        x = cx0 + 50 + k * 72
        o.append(P(f"M{x},{ypl0 + 20} l10,26 l-12,24 l10,28 l-8,24 l10,26", "none", "#9b8ac8", 1.1, 'opacity=".7"'))
    # sheath
    ysh0, ysh1 = ypl1, py + 346
    o.append(R(cx0, ysh0, cx1 - cx0, ysh1 - ysh0, "#efeafb", "#b9a6dd", 1.1, 0, 'stroke-dasharray="5,3"'))
    o.append(T(cx0 + 8, ysh0 + 20, "鞘层  s ≈ 0.2–0.4 mm", 11, "#5b4a93", weight="700"))
    o.append(T(cx0 + 8, ysh0 + 37, "电场 E = V_s / s ≈ 10⁶ V/m", 10.5, "#6b5b95"))
    # vertical ion arrows across sheath
    for k in range(5):
        x = cx0 + 70 + k * 58
        o.append(arrow(x, ysh0 - 26, x, ysh0 + 30, "#6b5b95", 2.0, "v"))
        o.append(C(x, ysh0 - 32, 4.6, "#6b5b95"))
        o.append(T(x, ysh0 - 28.6, "+", 8.5, "#ffffff", "middle", "700"))
    # wafer stack
    yw = ysh1 + 8
    o.append(R(cx0, yw, cx1 - cx0, 12, "#9fb6d8", "#5a7499", 1.1))     # wafer
    o.append(R(cx0 - 6, yw + 12, cx1 - cx0 + 12, 26, "#e8e1d2", "#a89f8a", 1.1, 3))  # ESC
    o.append(R(cx0 - 6, yw + 38, cx1 - cx0 + 12, 26, "#aeb9c9", "#7c8ba0", 1.1, 3))  # base
    o.append(T(cx0 + 4, yw + 31, "晶圆", 10.5, "#1f2937", weight="700"))
    o.append(T(cx1 - 4, yw + 56, "ESC（下电极）", 10.5, "#475569", "end"))
    # RF + ground symbols
    o.append(L(cx0 - 14, yw + 50, cx0 - 14, yw + 84, "#64748b", 1.6))
    o.append(L(cx0 - 26, yw + 84, cx0 - 2, yw + 84, "#64748b", 1.6))
    o.append(L(cx0 - 22, yw + 88, cx0 - 6, yw + 88, "#64748b", 1.3))
    o.append(L(cx0 - 18, yw + 92, cx0 - 10, yw + 92, "#64748b", 1.3))
    o.append(T(cx0 - 28, yw + 114, "RF 偏压", 10.5, "#64748b", "middle", "700"))
    # ground at top
    o.append(L(cx1 + 18, ytop + 10, cx1 + 40, ytop + 10, "#64748b", 1.6))
    o.append(L(cx1 + 40, ytop + 2, cx1 + 40, ytop + 18, "#64748b", 1.8))
    o.append(L(cx1 + 44, ytop + 6, cx1 + 44, ytop + 14, "#64748b", 1.3))
    o.append(T(cx1 + 52, ytop + 14, "地", 10.5, "#64748b"))

    # ---- potential curve V(x) on the right of the schematic ----
    gx0, gx1 = px + 406, px + 542        # graph x range
    def yv(V): return py + 372 - (V + 380) * 0.46    # V=-380 -> 372 ; V=+40 -> 178.8
    o.append(T(px + 474, py + 40, "电势 V(x)", 11, "#1f2937", "middle", "700"))
    o.append(L(gx0, yv(40), gx0, yv(-380), "#94a3b8", 1.2))
    o.append(L(gx0, yv(-380), gx1 + 20, yv(-380), "#94a3b8", 1.2))
    o.append(T(gx0 - 8, yv(40) + 2, "V", 11, "#64748b", "end", "700"))
    o.append(L(gx0, yv(0), gx1 + 4, yv(0), "#cbd5e1", 1, 'stroke-dasharray="3,3"'))
    o.append(T(gx1 + 4, yv(0) - 5, "0 V", 10, "#94a3b8", "end"))
    xa, xb, xc, xd = gx0 + 12, gx0 + 56, gx0 + 76, gx1
    o.append(P(f"M{xa},{yv(25):.1f} L{xb},{yv(25):.1f} L{xc},{yv(-300):.1f} L{xd},{yv(-300):.1f}",
               "none", "#6b5b95", 2.6))
    o.append(C(xa, yv(25), 3.4, "#6b5b95"))
    o.append(C(xd, yv(-300), 3.4, "#6b5b95"))
    o.append(T(xa + 8, yv(25) - 8, "+25 V", 10.5, "#5b4a93", weight="700"))
    o.append(T(xa + 18, yv(-380) + 20, "等离子体", 10, "#5b4a93", weight="700"))
    o.append(T(xc - 8, (yv(25) + yv(-300)) / 2 + 4, "鞘层", 10, "#5b4a93", "end", "700"))
    o.append(T(xd - 2, yv(-380) + 20, "晶圆", 10, "#a85c55", "end", "700"))
    o.append(T(xd, yv(-300) + 16, "−100…−500 V", 10.5, "#a85c55", "end", "700"))
    bx = xc + 5
    o.append(L(bx, yv(25) + 5, bx, yv(-300) - 5, "#a85c55", 1.4))
    o.append(L(bx - 4, yv(25) + 5, bx + 4, yv(25) + 5, "#a85c55", 1.4))
    o.append(L(bx - 4, yv(-300) - 5, bx + 4, yv(-300) - 5, "#a85c55", 1.4))
    o.append(T(bx + 7, (yv(25) + yv(-300)) / 2 + 4, "V_s", 11, "#a85c55", weight="700"))

    # ---------- right: number cards ----------
    rx, rw = 632, 520
    cards = [
        ("①", "德拜长度：等离子体能「屏蔽」多远",
         "λ_D = √(ε₀ k Tₑ / n e²)\n→ Tₑ = 3 eV、n = 10¹¹ cm⁻³ 时 ≈ 41 μm"),
        ("②", "鞘层厚度：比德拜长度厚一个量级",
         "s ≈ 5–10 λ_D ≈ 0.2–0.4 mm\n电压 V_s = 100–500 V 几乎全降在这 0.3 mm 里"),
        ("③", "平均自由程：鞘层里几乎不碰撞",
         "5 mTorr 下 λ_mfp ≈ 1 cm；s / λ ≈ 0.03\n→ 只有约 3% 离子在鞘层内拐弯"),
        ("④", "离子能量：100–500 eV，笔直向下",
         "E = e·V_s；方向 = 鞘层电场方向（垂直晶圆）\n压力升高 → λ 变短 → 拐弯 → 侧壁变斜"),
        ("⑤", "算一遍速率：正好是 200 nm/min 量级",
         "离子流 Γ = 0.61 n √(kTₑ/M) ≈ 1.6×10¹⁶ cm⁻² s⁻¹\n每个离子去掉 1 个 Si 原子 → 1.6×10¹⁶ ÷ 5×10²²\n≈ 3.3 nm/s ≈ 200 nm/min"),
    ]
    cy0, chh, cgg = 96, 90, 9
    for i, (n, title, body) in enumerate(cards):
        y = cy0 + i * (chh + cgg)
        o.append(R(rx, y, rw, chh, "#ffffff", "#dbe4ef", 1.2, 10))
        o.append(T(rx + 16, y + 26, n, 16, "#6b5b95", weight="800"))
        o.append(T(rx + 44, y + 26, title, 14, "#1f2937", weight="700"))
        for k, ln in enumerate(body.split("\n")[:3]):
            o.append(T(rx + 44, y + 47 + k * 16, ln, 11, "#475569"))

    o.append(T(W / 2, 600, "压力升到 50 mTorr：λ 缩到 ~1 mm，鞘层内碰撞变多，离子拐弯 → 侧壁变斜、选择比掉——这就是「低压换方向性」。",
               12.5, "#334155", "middle", "600"))
    save(4, "".join(o))


# ============================================================
# fig07 · CCP vs ICP 对照
# ============================================================
def fig07():
    W, H = 1200, 620
    o = [svg_open(W, H), bg(W, H), defs_common("f7")]
    o.append(T(40, 46, "两种等离子体源：CCP 靠电极，ICP 靠线圈", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "分界不是硬规则：介质氧化膜多用 CCP（高能离子 + 氟碳聚合物），硅 / 金属 / 深硅多用 ICP（高密度 + 独立偏压）。", 13, "#64748b"))

    cols = [
        dict(x=48, kind="ccp", name="CCP · 电容耦合等离子体", col="#5b6ea8", bg="#f2f5fd",
             rows=[("密度 n", "10⁹–10¹⁰ cm⁻³"),
                   ("压力 p", "10–100 mTorr"),
                   ("离子能量", "高：自偏压 200–1000 eV"),
                   ("怎么调", "双频：HF（27–60 MHz）管密度，LF（2 MHz）管能量"),
                   ("强项", "SiO₂ / SiN 介质刻蚀、高深宽比接触孔")]),
        dict(x=616, kind="icp", name="ICP · 电感耦合等离子体", col="#b8752c", bg="#fff8ef",
             rows=[("密度 n", "10¹¹–10¹² cm⁻³（高 10–100 倍）"),
                   ("压力 p", "1–20 mTorr（更低）"),
                   ("离子能量", "低–中：独立偏压 10–500 eV"),
                   ("怎么调", "线圈功率管密度，偏压电源管能量（解耦）"),
                   ("强项", "硅 / 多晶硅 / 金属刻蚀、DRIE 深硅、低损伤")]),
    ]

    for c in cols:
        x = c["x"]; w = 536
        o.append(R(x, 96, w, 458, "#ffffff", "#dbe4ef", 1.2, 12))
        o.append(R(x, 96, w, 44, c["bg"], "none", 0, 12))
        o.append(R(x, 128, w, 12, c["bg"], "none", 0))
        o.append(T(x + 20, 124, c["name"], 17, c["col"], weight="800"))

        # schematic
        sx, sy, sw = x + 24, 154, w - 48
        o.append(R(sx, sy + 10, sw, 142, "#f8fafc", "#cbd5e1", 1.2, 10))
        if c["kind"] == "ccp":
            o.append(T(sx + 18, sy + 28, "HF 27–60 MHz + LF 2 MHz 接上电极", 10.5, "#475569", weight="700"))
            o.append(R(sx + 18, sy + 38, sw - 36, 12, "#b9c4d4", "#7c8ba0", 1.1, 2))
            for k in range(16):
                o.append(C(sx + 32 + k * (sw - 64) / 15, sy + 48, 1.8, "#3a4652"))
            o.append(R(sx + 18, sy + 50, sw - 36, 54, "url(#f7pl)", "none", 0))
            o.append(R(sx + 18, sy + 104, sw - 36, 12, "#efeafb", "#b9a6dd", 1, 0, 'stroke-dasharray="4,3"'))
            o.append(R(sx + 110, sy + 116, sw - 220, 8, "#9fb6d8", "#5a7499", 1))
            o.append(R(sx + 98, sy + 124, sw - 196, 14, "#e8e1d2", "#a89f8a", 1, 2))
            o.append(R(sx + 98, sy + 138, sw - 196, 8, "#aeb9c9", "#7c8ba0", 1, 2))
            o.append(T(sx + sw / 2, sy + 82, "等离子体（高能鞘层）", 11, "#3f2f73", "middle", "700"))
            o.append(T(sx + sw - 14, sy + 168, "下电极：晶圆 + ESC + RF 偏压", 10.5, "#475569", "end"))
        else:
            for k in range(4):
                o.append(R(sx + 54 + k * 20, sy + 24, 8, 26, "none", "#b8752c", 3, 4))
            o.append(L(sx + 44, sy + 37, sx + 66, sy + 37, "#b8752c", 3))
            o.append(L(sx + 122, sy + 37, sx + 144, sy + 37, "#b8752c", 3))
            o.append(T(sx + 150, sy + 41, "平面线圈 13.56 MHz（1–3 kW）", 10.5, "#8a5a1e", weight="700"))
            o.append(R(sx + 36, sy + 50, sw - 72, 8, "#a9c8e6", "#5b85b5", 1.1, 3))
            o.append(R(sx + 36, sy + 58, sw - 72, 50, "url(#f7pl)", "none", 0))
            o.append(R(sx + 36, sy + 108, sw - 72, 10, "#efeafb", "#b9a6dd", 1, 0, 'stroke-dasharray="4,3"'))
            o.append(R(sx + 110, sy + 118, sw - 220, 8, "#9fb6d8", "#5a7499", 1))
            o.append(R(sx + 98, sy + 126, sw - 196, 12, "#e8e1d2", "#a89f8a", 1, 2))
            o.append(R(sx + 98, sy + 138, sw - 196, 8, "#aeb9c9", "#7c8ba0", 1, 2))
            o.append(T(sx + sw / 2, sy + 88, "等离子体（高密度，低能量）", 11, "#3f2f73", "middle", "700"))
            o.append(T(sx + 14, sy + 168, "偏压电源独立：只把离子拉下来", 10.5, "#475569", weight="700"))
            o.append(T(sx + sw - 14, sy + 168, "窗口：Al₂O₃ 陶瓷（介质窗）", 10.5, "#475569", "end"))

        # rows
        ry = 352
        for k, (lab, val) in enumerate(c["rows"]):
            y = ry + k * 40
            o.append(L(x + 24, y - 14, x + w - 24, y - 14, "#e2e8f0", 1))
            o.append(T(x + 26, y + 6, lab, 11.5, "#64748b", weight="700"))
            lines = wrap_cn(val, 28)
            for j, ln in enumerate(lines[:2]):
                o.append(T(x + 132, y + 6 + j * 16, ln, 11.5, "#1f2937", weight="600" if j == 0 else "normal"))

    o.append(T(W / 2, 592, "RIE（反应离子刻蚀）是「离子辅助化学反应」这套机制的名字，不是等离子体源；CCP 和 ICP 都可以做 RIE。",
               12.5, "#334155", "middle", "600"))
    save(7, "".join(o))



if __name__ == "__main__":
    fig01(); fig02(); fig03(); fig04(); fig07()

# -*- coding: utf-8 -*-
"""fig10-fig15 (SVG diagrams) for chapter 10 etch."""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

OUT = os.path.join(os.path.dirname(__file__), "figs")
os.makedirs(OUT, exist_ok=True)


def save(no, s):
    s = s + "\n</svg>\n"
    open(os.path.join(OUT, "fig%02d.svg" % no), "w", encoding="utf-8").write(s)
    print("fig%02d ok  %d chars" % (no, len(s)))


# ============================================================
# fig10 · 工艺窗口：F/C 比 × 离子能量
# ============================================================
def fig10():
    W, H = 1200, 620
    o = [svg_open(W, H), bg(W, H), defs_common("f10")]
    o.append(T(40, 46, "工艺窗口：一边是化学（F/C 比），一边是离子（能量）", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "窗口不是「参数范围」，是两条相反的线夹出来的一块地：F/C 太低聚合物堆死，太高侧蚀；能量太低清不掉底，太高吃掩模。", 13, "#64748b"))

    # ---------- chart ----------
    px, py, pw, ph = 48, 96, 620, 486
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    cx0, cy0, cw, ch = px + 78, py + 44, 500, 330   # plot area
    def X(e): return cx0 + e / 800 * cw
    def Y(f): return cy0 + (1 - f) * ch

    o.append(R(cx0, cy0, cw, ch, "#fbfcfe", "none", 0))
    # corner washes (soft, only corners)
    o.append(P(f"M{cx0},{cy0} L{X(230)},{cy0} L{cx0},{Y(0.44)} Z", "#e8f1fb", "none", 0))
    o.append(P(f"M{cx0},{Y(0.22)} L{cx0},{cy0 + ch} L{X(250)},{cy0 + ch} Z", "#fdf3e3", "none", 0))
    o.append(P(f"M{cx0 + cw},{cy0} L{X(560)},{cy0} L{cx0 + cw},{Y(0.58)} Z", "#f3f0fb", "none", 0))
    o.append(P(f"M{cx0 + cw},{Y(0.20)} L{cx0 + cw},{cy0 + ch} L{X(530)},{cy0 + ch} Z", "#fdf0ef", "none", 0))
    # grid
    for e in range(0, 801, 200):
        o.append(L(X(e), cy0, X(e), cy0 + ch, "#e2e8f2", 1))
        o.append(T(X(e), cy0 + ch + 18, str(e), 10.5, "#94a3b8", "middle"))
    for f in (0, 0.2, 0.4, 0.6, 0.8, 1.0):
        o.append(L(cx0, Y(f), cx0 + cw, Y(f), "#e2e8f2", 1))
        o.append(T(cx0 - 8, Y(f) + 4, "%.1f" % f, 10.5, "#94a3b8", "end"))
    o.append(R(cx0, cy0, cw, ch, "none", "#94a3b8", 1.2))
    o.append(T(cx0 + cw / 2, cy0 + ch + 38, "离子能量 →（由偏压功率 / 偏压电压决定）  eV", 12, "#475569", "middle", "700"))
    o.append(f'<text x="{px + 22}" y="{cy0 + ch / 2}" font-size="12" fill="#475569" font-weight="700" text-anchor="middle" transform="rotate(-90 {px + 22} {cy0 + ch / 2})">F/C 比（自由基 / 钝化前驱体）→</text>\n')

    # corner labels
    def corner(x, y, l1, l2, col, anchor="start", weight="700"):
        o.append(T(x, y, l1, 12, col, anchor, "800"))
        o.append(T(x, y + 18, l2, 10.5, col, anchor, "600"))
    corner(cx0 + 12, cy0 + 24, "F/C 高 · 离子弱", "化学太强，各向同性侧蚀", "#2b5c8f")
    corner(cx0 + 12, cy0 + ch - 34, "F/C 低 · 离子弱", "聚合物堆积：刻不动 / 残膜", "#8a5a1e")
    corner(cx0 + cw - 12, cy0 + 24, "F/C 高 · 离子强", "刻得快，但侧蚀 + 掩模消耗", "#5b4a93", "end")
    corner(cx0 + cw - 12, cy0 + ch - 34, "F/C 低 · 离子强", "高能溅射：选择比低、损伤", "#a85c55", "end")

    # green process window
    wx0, wx1, wy0, wy1 = 150, 400, 0.24, 0.52
    o.append(R(X(wx0), Y(wy1), X(wx1) - X(wx0), Y(wy0) - Y(wy1), "#e8f6ee", "#3f8f63", 2.2, 12))
    mx, my_ = (X(wx0) + X(wx1)) / 2, (Y(wy0) + Y(wy1)) / 2
    o.append(T(mx, my_ - 4, "工艺窗口", 14, "#2f6b4b", "middle", "800"))
    o.append(T(mx, my_ + 14, "各向异性 + 选择比 + 无残留", 10, "#3f7a55", "middle", "600"))
    o.append(T(mx, my_ + 30, "E 150–400 eV · F/C 0.24–0.52", 9.5, "#3f7a55", "middle"))

    # operating path: from "can't etch" up into the window
    o.append(P(f"M{X(55)},{Y(0.08):.1f} C {X(85)},{Y(0.12):.1f} {X(130)},{Y(0.17):.1f} {X(162)},{Y(0.28):.1f}",
               "none", "#334155", 2.0, 'stroke-dasharray="5,4"'))
    o.append(C(X(55), Y(0.08), 4, "#334155"))
    o.append(T(X(212), Y(0.62), "调 F/C → 调偏压", 10.3, "#2f6b4b", weight="700"))

    o.append(T(px + 20, py + ph - 18, "调参顺序：先定气体配比（F/C），再调偏压把能量压进窗口，最后用压力 / 温度修均匀性与形状。",
               11.2, "#475569", weight="600"))

    # ---------- right: 6 parameter cards ----------
    rx, rw, chh, cgg = 686, 466, 68, 6
    params = [
        ("源功率", "线圈 / HF：管等离子体密度 n 与自由基通量",
         "↑ 速率↑、均匀性稳 ｜ ↓ 速率不够、片内偏  ｜ 典型 ICP 1–3 kW / CCP HF 0.5–2 kW", "#5b6ea8"),
        ("偏压功率", "LF / 独立 bias：管离子能量（100–500 eV）",
         "↑ 方向性↑、清底强 ｜ ↓ 残留、锥形；过大吃掩模  ｜ 典型 50–500 W", "#6b5b95"),
        ("压力", "管平均自由程与聚合物前驱体浓度",
         "↑ 碰撞多、方向性↓、聚合↑ ｜ ↓ 方向性好、速率↓  ｜ 典型 1–20 mTorr（ICP）/ 10–100（CCP）", "#0f766e"),
        ("气体配比 F/C", "SF₆ / CF₄ / O₂ ↔ C₄F₈ / CHF₃ / CH₂F₂",
         "F/C↑ 侧蚀、选择比↓ ｜ F/C↓ 聚合物堆积、刻不动  ｜ 每次只动一个组分", "#b8752c"),
        ("温度", "ESC 控温：管聚合物挥发性与反应速率",
         "↑ 聚合物难沉积（偏各向同性）｜ ↓ 聚合物堆积、锥形  ｜ 典型 20–80 ℃ ± 0.2 ℃", "#a85c55"),
        ("时间 / 终点", "定时刻到哪：固定时间 vs OES 终点 + 过刻",
         "只计时 → 欠刻 / 过刻随膜厚漂 ｜ OES 抓终点，再换高选择比条件过刻 10–30%", "#3f7a55"),
    ]
    for i, (name, what, eff, col) in enumerate(params):
        y = 96 + i * (chh + cgg)
        o.append(R(rx, y, rw, chh, "#ffffff", "#dbe4ef", 1.1, 10))
        o.append(R(rx, y, 4.5, chh, col, "none", 0, 2))
        o.append(T(rx + 16, y + 21, name, 13.5, col, weight="800"))
        o.append(T(rx + 16 + max(76, len(name) * 15), y + 21, what, 10.3, "#475569"))
        o.append(T(rx + 16, y + 42, eff[:30], 10.2, "#64748b"))
        if len(eff) > 30:
            o.append(T(rx + 16, y + 58, eff[30:], 10.2, "#64748b"))
    o.append(T(W / 2, 606, "窗口外不是「参数偏一点」，是另一个失败模式：刻不动、侧蚀、打穿、吃掩模——所以每次只动一个旋钮。",
               11.5, "#334155", "middle", "600"))
    save(10, "".join(o))


def fig11():
    W, H = 1200, 640
    o = [svg_open(W, H), bg(W, H), defs_common("f11")]
    o.append(T(40, 46, "Bosch 工艺：一秒钟切换两次气体，把「各向同性」硬掰成垂直", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "SF₆ 只管化学（各向同性），C₄F₈ 只管钝化（全面沉积）。两者交替 + 离子只打底部，就得到深而直的硅槽——代价是侧壁扇贝。", 13, "#64748b"))

    # ---------- gas timing chart ----------
    px, py, pw, ph = 48, 96, 580, 190
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(px + 18, py + 26, "一个循环 3 s：钝化 1.2 s → 刻蚀 1.8 s", 13.5, "#1f2937", weight="700"))
    gx0, gx1 = px + 104, px + 548
    def TX(t): return gx0 + t / 9.0 * (gx1 - gx0)
    rows = [("C₄F₈ 钝化", py + 52, "#d98a3d", [(0, 1.2), (3, 4.2), (6, 7.2)]),
            ("SF₆ 刻蚀", py + 86, "#3b6ea5", [(1.2, 3.0), (4.2, 6.0), (7.2, 9.0)]),
            ("偏压 RF", py + 120, "#6b5b95", [(0.9, 3.0), (3.9, 6.0), (6.9, 9.0)])]
    for lab, y, col, blocks in rows:
        o.append(T(gx0 - 10, y + 15, lab, 11.5, "#334155", "end", "700"))
        o.append(L(gx0, y + 20, gx1, y + 20, "#e2e8f0", 1))
        for (a, b) in blocks:
            o.append(R(TX(a) + 1, y, TX(b) - TX(a) - 2, 20, col, "none", 0, 4))
        # label first cycle only
    o.append(T((TX(0) + TX(1.2)) / 2, py + 47, "1.2 s", 9.5, "#8a5a1e", "middle", "600"))
    o.append(T((TX(1.2) + TX(3.0)) / 2, py + 81, "1.8 s", 9.5, "#2b5c8f", "middle", "600"))
    o.append(T((TX(0.9) + TX(3.0)) / 2, py + 115, "打开（先打通底部膜）", 9.5, "#5b4a93", "middle", "600"))
    for t in range(0, 10):
        o.append(L(TX(t), py + 142, TX(t), py + 147, "#94a3b8", 1))
    for t in (0, 3, 6, 9):
        o.append(T(TX(t), py + 162, "%d s" % t, 10, "#94a3b8", "middle"))
    o.append(T(gx1, py + 180, "时间 →（同一腔体，只换气体）", 10, "#94a3b8", "end"))

    # ---------- 4 step sequence ----------
    sy = 304
    o.append(T(48, sy - 6, "四步看一个循环：刻 → 护 → 打通底 → 再刻", 14, "#1f2937", weight="800"))
    steps = [
        ("① SF₆ 刻蚀", "F 自由基各向同性\n向下、向侧同时吃", "iso"),
        ("② C₄F₈ 钝化", "碳氟链铺满所有表面\n侧壁、底部都盖上", "dep"),
        ("③ 离子清底", "垂直离子打掉底部膜\n侧壁的膜留下", "break"),
        ("④ 再刻一轮", "侧壁受保护，只往下\n留下一个扇贝台阶", "scal"),
    ]
    sw_, gap = 140, 8
    for i, (t1, t2, kind) in enumerate(steps):
        x = 48 + i * (sw_ + gap)
        y = sy + 8
        o.append(R(x, y, sw_, 190, "#ffffff", "#dbe4ef", 1.1, 10))
        o.append(T(x + 10, y + 22, t1, 12, "#1f2937", weight="700"))
        # mini cross-section: mask + Si
        mx, my = x + 22, y + 44
        o.append(R(mx, my, 96, 16, "#b9c4d4", "#7c8ba0", 1))
        o.append(R(mx, my + 16, 96, 58, "#9aa8bd", "#55637a", 1.1))
        cx = mx + 48
        if kind == "iso":
            # isotropic cavity (round bottom)
            o.append(P(f"M{cx - 14},{my + 16} L{cx + 14},{my + 16} Q{cx + 14},{my + 50} {cx},{my + 58} Q{cx - 14},{my + 50} {cx - 14},{my + 16} Z", "#f4f7fb", "#4a78ab", 1.2))
            for k in range(3):
                o.append(C(mx + 14 + k * 6, my + 20 + k * 2, 2.5, "#2f8fb3"))
        elif kind == "dep":
            o.append(P(f"M{cx - 14},{my + 16} L{cx + 14},{my + 16} Q{cx + 14},{my + 50} {cx},{my + 58} Q{cx - 14},{my + 50} {cx - 14},{my + 16} Z", "#f4f7fb", "#4a78ab", 1.2))
            o.append(P(f"M{cx - 14},{my + 16} L{cx + 14},{my + 16} Q{cx + 14},{my + 50} {cx},{my + 58} Q{cx - 14},{my + 50} {cx - 14},{my + 16} Z", "none", "#d98a3d", 4))
            o.append(L(mx, my, mx + 96, my, "#d98a3d", 4))
        elif kind == "break":
            o.append(P(f"M{cx - 14},{my + 16} L{cx + 14},{my + 16} Q{cx + 14},{my + 50} {cx},{my + 58} Q{cx - 14},{my + 50} {cx - 14},{my + 16} Z", "#f4f7fb", "#4a78ab", 1.2))
            o.append(P(f"M{cx - 14},{my + 16} L{cx - 8},{my + 16} Q{cx - 8},{my + 44} {cx},{my + 50} Q{cx + 8},{my + 44} {cx + 8},{my + 16} L{cx + 14},{my + 16} Q{cx + 14},{my + 50} {cx},{my + 58} Q{cx - 14},{my + 50} {cx - 14},{my + 16} Z", "#f4f7fb", "#d98a3d", 1.0))
            o.append(P(f"M{cx - 14},{my + 16} L{cx + 14},{my + 16} Q{cx + 14},{my + 50} {cx},{my + 58} Q{cx - 14},{my + 50} {cx - 14},{my + 16} Z", "none", "#d98a3d", 3.5))
            # remove orange at bottom center
            o.append(P(f"M{cx - 10},{my + 30} Q{cx},{my + 50} {cx + 10},{my + 30} L{cx + 10},{my + 44} Q{cx},{my + 60} {cx - 10},{my + 44} Z", "#f4f7fb", "none", 0))
            for k in range(3):
                ax = cx - 10 + k * 10
                o.append(arrow(ax, my + 2, ax, my + 34, "#6b5b95", 1.8, "v"))
        else:
            # two scallops
            o.append(P(f"M{cx - 14},{my + 16} L{cx - 14},{my + 34} Q{cx - 14},{my + 42} {cx - 8},{my + 44} Q{cx - 12},{my + 50} {cx - 8},{my + 60} L{cx + 8},{my + 60} Q{cx + 12},{my + 50} {cx + 8},{my + 44} Q{cx + 14},{my + 42} {cx + 14},{my + 34} L{cx + 14},{my + 16} Z", "#f4f7fb", "#4a78ab", 1.2))
            o.append(P(f"M{cx - 14},{my + 16} L{cx - 14},{my + 30} Q{cx - 14},{my + 37} {cx - 9},{my + 39}", "none", "#d98a3d", 3))
            o.append(P(f"M{cx + 14},{my + 16} L{cx + 14},{my + 30} Q{cx + 14},{my + 37} {cx + 9},{my + 39}", "none", "#d98a3d", 3))
            o.append(L(cx - 14, my + 39, cx + 14, my + 39, "#d98a3d", 3))
            o.append(arrow(cx, my + 58, cx, my + 74, "#6b5b95", 1.8, "v"))
        for k, ln in enumerate(t2.split("\n")):
            o.append(T(x + 10, y + 142 + k * 16, ln, 10.5, "#475569"))
        if i < 3:
            o.append(arrow(x + sw_ + 2, y + 70, x + sw_ + gap - 2, y + 70, "#94a3b8", 1.8, "g"))

    # bottom formula strip (under steps)
    o.append(R(48, 520, 580, 96, "#fffaf2", "#f0d9b8", 1.2, 10))
    o.append(T(66, 546, "扇贝怎么算（自洽推导）", 13, "#8a5a1e", weight="700"))
    o.append(T(66, 568, "每循环前进 h = ER × T_cycle。ER 6 μm/min、T 3 s → h = 6000 × 3/60 = 300 nm/循环；", 11, "#475569"))
    o.append(T(66, 586, "100 μm 的 TSV 要 100/0.3 ≈ 333 个循环 ≈ 16.7 min。横向扇贝 20–100 nm ≈ h 的 10–30%。", 11, "#475569"))
    o.append(T(66, 604, "快切到 10 Hz（T = 100 ms）：12 μm/min × 0.1/60 = 20 nm/循环 → 扇贝 < 10 nm，速率反而更高。", 11, "#2f6b4b", weight="600"))

    # ---------- right: numbers ----------
    rx, rw = 648, 504
    o.append(R(rx, 96, rw, 520, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(rx + 20, 126, "典型 Bosch 参数（300 mm / 深硅）", 14, "#1f2937", weight="700"))
    rows = [
        ("SF₆ 刻蚀流量", "300–450 sccm", "#3b6ea5"),
        ("C₄F₈ 钝化流量", "100–300 sccm", "#d98a3d"),
        ("腔压", "15–40 mTorr", "#0f766e"),
        ("ICP 源功率（13.56 MHz）", "1–3 kW", "#5b6ea8"),
        ("偏压（13.56 MHz，脉冲）", "10–50 W（低占空比）", "#6b5b95"),
        ("循环时间 / 刻蚀速率", "1.5–3 s ｜ 4–22 μm/min", "#1f2937"),
        ("深宽比（量产 / 研发）", "40–80 : 1 ｜ >100 : 1", "#1f2937"),
        ("选择比 Si : 胶 ｜ Si : SiO₂", "75–150 : 1 ｜ 150–450 : 1", "#3f7a55"),
        ("扇贝（常速 / 快切）", "20–150 nm ｜ <10 nm", "#b8752c"),
    ]
    for i, (k, v, col) in enumerate(rows):
        y = 150 + i * 38
        o.append(L(rx + 20, y - 12, rx + rw - 20, y - 12, "#e8eef6", 1))
        o.append(C(rx + 28, y + 4, 4, col))
        o.append(T(rx + 40, y + 8, k, 11.5, "#475569", weight="600"))
        o.append(T(rx + rw - 22, y + 8, v, 11.5, "#1f2937", "end", "700"))
    o.append(R(rx + 20, 512, rw - 40, 86, "#f8fafc", "#e2e8f0", 1, 8))
    o.append(T(rx + 34, 534, "为什么不用「一次刻到底」？", 12, "#1f2937", weight="700"))
    o.append(T(rx + 34, 554, "纯 SF₆ 是各向同性：想刻 100 μm 深，侧向也会吃掉 100 μm，图形全没。", 10.8, "#475569"))
    o.append(T(rx + 34, 572, "C₄F₈ 不参与刻蚀，只负责「把侧壁糊住」；所以必须轮流来——这是用时间换方向性。", 10.8, "#475569"))
    o.append(T(rx + 34, 590, "另一条路：把晶圆冷到 −100 ℃ 左右（cryo），用 SF₆/O₂ 一次连续刻，侧壁靠低温氧化层保护。", 10.5, "#64748b"))

    o.append(T(W / 2, 628, "Bosch 的代价写在侧壁上：每轮一个扇贝。要平滑就缩循环；要快就加长循环——速率与粗糙度只能选一个。",
               12, "#334155", "middle", "600"))
    save(11, "".join(o))


# ============================================================
# fig12 · ARDE / Clausing
# ============================================================
def fig12():
    W, H = 1200, 640
    o = [svg_open(W, H), bg(W, H), defs_common("f12")]
    o.append(T(40, 46, "深宽比依赖（ARDE）：同一个腔、同一分钟，窄孔就是刻得慢", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "越深、越窄，自由基越难到底、产物越难出来、离子越容易被侧壁挡掉。结果：宽槽刻穿了，窄孔还差一半——这叫 RIE lag。", 13, "#64748b"))

    # ---------- left: two trenches ----------
    px, py, pw, ph = 48, 96, 500, 420
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(px + 18, py + 28, "同一片、同一时间：宽槽 vs 窄孔", 13.5, "#1f2937", weight="700"))
    bx, by, bw, bh = px + 26, py + 108, 448, 214
    o.append(R(bx, by, bw, bh, "url(#f12si)", "#55637a", 1.2, 4))
    # wide trench
    wx = bx + 60; ww = 104; wd = 176
    o.append(R(wx - 12, by - 16, ww + 24, 16, "#c9a36a", "#94713a", 1))
    o.append(R(wx, by, ww, wd, "#eef3f9", "#4a78ab", 1.2))
    o.append(T(wx + ww / 2, by + 92, "AR 4:1", 13, "#2b5c8f", "middle", "800"))
    o.append(T(wx + ww / 2, by + 114, "刻到底", 11.5, "#2b5c8f", "middle", "700"))
    # narrow trench
    nx = bx + 290; nw = 26; nd = 92
    o.append(R(nx - 12, by - 16, nw + 24, 16, "#c9a36a", "#94713a", 1))
    o.append(R(nx, by, nw, nd, "#eef3f9", "#4a78ab", 1.2))
    o.append(T(nx + nw + 14, by + 48, "AR 20:1", 13, "#ffffff", weight="800"))
    o.append(T(nx + nw + 14, by + 68, "只刻到一半", 11.5, "#ffe0db", weight="700"))
    o.append(T(nx + nw + 14, by + 88, "同时间 → RIE lag", 10.5, "#ffffff"))
    # radicals / arrows
    import random
    rnd = random.Random(11)
    for k in range(6):
        o.append(C(wx + 14 + k * 15, by - 40 + rnd.random() * 8, 2.4, "#2f8fb3"))
    for k in range(4):
        o.append(arrow(wx + 18 + k * 24, by - 30, wx + 18 + k * 24, by + 26, "#2f8fb3", 1.5, "b"))
    o.append(arrow(nx + 13, by - 30, nx + 13, by + 24, "#2f8fb3", 1.5, "b"))

    # notes under drawing
    o.append(T(px + 20, by + bh + 28, "三件事同时变坏：① 自由基到底通量 ↓  ② 产物排出 ↓  ③ 离子被侧壁截掉。", 11, "#475569"))
    o.append(T(px + 20, by + bh + 48, "到达底部的比例：10:1 约 19%，20:1 约 11%，50:1 约 5%（见右图）。", 11, "#475569"))
    o.append(T(px + 20, by + bh + 68, "还有负载效应：开口率 5%→50%，速率整体掉 10–30%；片内密/疏差 5–20%。", 11, "#475569"))

    # ---------- right: Clausing curve ----------
    qx, qy, qw, qh = 572, 96, 580, 420
    o.append(R(qx, qy, qw, qh, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(qx + 20, qy + 28, "Clausing 透射概率：进入圆管的粒子，有多少能直接到达底部", 13.5, "#1f2937", weight="700"))
    ax0, ay0, aw, ah = qx + 66, qy + 62, 460, 244
    def CX(ar): return ax0 + ar / 60 * aw
    def CY(t): return ay0 + (1 - t) * ah
    for ar in range(0, 61, 10):
        o.append(L(CX(ar), ay0, CX(ar), ay0 + ah, "#e2e8f0", 1))
        o.append(T(CX(ar), ay0 + ah + 18, str(ar), 10.5, "#94a3b8", "middle"))
    for t in (0, 0.2, 0.4, 0.6, 0.8, 1.0):
        o.append(L(ax0, CY(t), ax0 + aw, CY(t), "#e2e8f0", 1))
        o.append(T(ax0 - 8, CY(t) + 4, "%.1f" % t, 10.5, "#94a3b8", "end"))
    o.append(R(ax0, ay0, aw, ah, "none", "#94a3b8", 1.2))
    pts = [(1, 0.67), (2, 0.51), (3, 0.41), (4, 0.36), (5, 0.31), (7, 0.24), (10, 0.19),
           (15, 0.14), (20, 0.11), (30, 0.08), (40, 0.062), (50, 0.05), (60, 0.043)]
    d = "M" + " L".join("%.1f,%.1f" % (CX(a), CY(t)) for a, t in pts)
    o.append(P(d, "none", "#b8752c", 2.6))
    for a, t, lab in [(5, 0.31, "5:1"), (10, 0.19, "10:1"), (20, 0.11, "20:1"), (50, 0.05, "50:1")]:
        o.append(C(CX(a), CY(t), 4.2, "#b8752c"))
        o.append(T(CX(a) + 6, CY(t) - 8, "%s → %.0f%%" % (lab, t * 100), 10.5, "#8a5a1e", weight="700"))
    o.append(T(ax0 + aw / 2, ay0 + ah + 38, "深宽比 AR = 深度 / 开口宽度", 12, "#475569", "middle", "700"))
    o.append(f'<text x="{qx + 24}" y="{ay0 + ah / 2}" font-size="12" fill="#475569" font-weight="700" text-anchor="middle" transform="rotate(-90 {qx + 24} {ay0 + ah / 2})">透射概率 T</text>\n')
    o.append(T(qx + 20, ay0 + ah + 66, "只算几何遮挡（圆管、漫反射壁）。真实刻蚀还有表面复合与聚合物消耗，", 10.8, "#64748b"))
    o.append(T(qx + 20, ay0 + ah + 84, "所以 50:1 的实际速率往往掉到开口区域的 5–15%——3D NAND 的沟道孔要刻很久。", 10.8, "#64748b"))

    # bottom strip
    o.append(R(48, 536, 1104, 80, "#f8fafc", "#dbe4ef", 1.2, 10))
    o.append(T(66, 560, "工程上怎么对付 ARDE（一起上）", 12.5, "#1f2937", weight="700"))
    o.append(T(66, 580, "① 硬掩模 + 高选择比（SiO₂ : Si 150–450:1）  ② 脉冲 / 循环（Bosch）：给自由基时间回填  ③ 低压 + 高密度等离子体", 11, "#475569"))
    o.append(T(66, 598, "④ 终点 + 过刻 10–30% 清残  ⑤ 设计端做尺寸补偿（窄孔版图加宽）—— 工艺解决不了的，交给版图。", 11, "#475569"))
    save(12, "".join(o))


def fig13():
    W, H = 1200, 730
    o = [svg_open(W, H), bg(W, H), defs_common("f13")]
    o.append(T(40, 46, "刻蚀翻车图鉴：八种剖面，一眼看出是哪一步错了", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "光刻的缺陷是「图形不对」；刻蚀的缺陷是「剖面不对」——同一张图，量一下侧壁角、底部、下层，就知道查哪个旋钮。", 13, "#64748b"))

    cells = [
        ("① 欠刻 / 残膜", "时间短、速率慢、ARDE", "加过刻、OES 终点、查深宽比", "#4a78ab"),
        ("② 过刻 / 打穿下层", "过刻太多、选择比低", "提选择比、抓终点、降能量", "#a85c55"),
        ("③ 侧蚀（钻蚀）", "F/C 高、压力高、偏压低", "加聚合物、降压、提偏压", "#a85c55"),
        ("④ 弓形（bowing）", "侧壁钝化不足 + 离子角度散", "提 C₄F₈、降压、脉冲", "#a85c55"),
        ("⑤ 缺口（notching）", "绝缘层充电 → 离子偏转", "脉冲 / 低频偏压、降压", "#8a5a1e"),
        ("⑥ 微沟槽（microtrench）", "离子在侧壁反射聚焦到底角", "降能量、调压力与聚合物", "#8a5a1e"),
        ("⑦ 锥形 / 聚合物残留", "聚合物堆积、掩模先耗", "调 F/C 与温度、清腔", "#8a5a1e"),
        ("⑧ 扇贝 / 草状残渣", "Bosch 循环太长；微掩模颗粒", "缩短循环、快切阀、清洗", "#5b4a93"),
    ]
    x0, y0, cw, chh, gx, gy = 44, 98, 267, 268, 14, 14
    for i, (title, cause, fix, col) in enumerate(cells):
        x = x0 + (i % 4) * (cw + gx)
        y = y0 + (i // 4) * (chh + gy)
        o.append(R(x, y, cw, chh, "#ffffff", "#dbe4ef", 1.1, 10))
        o.append(R(x, y, cw, 4, col, "none", 0, 2))
        o.append(T(x + 14, y + 28, title, 13, "#1f2937", weight="700"))
        # drawing area: x+16 .. x+251, y+42 .. y+168
        dx, dy, dw = x + 20, y + 46, cw - 40
        # substrate base
        ysi = dy + 92
        o.append(R(dx, ysi, dw, 40, "url(#f13si)", "#55637a", 1.1, 3))
        # oxide layer
        hox = 34
        yox = ysi - hox
        o.append(R(dx, yox, dw, hox, "url(#f13ox)", "#5b85b5", 1.1, 2))
        # mask bars (6)
        bars = [(0.04, 0.15), (0.20, 0.31), (0.36, 0.47), (0.52, 0.63), (0.68, 0.79), (0.84, 0.95)]
        gaps = [((bars[k][1] + bars[k + 1][0]) / 2) for k in range(5)]
        ypr = yox - 16
        for a, b in bars:
            o.append(R(dx + dw * a, ypr, dw * (b - a), 16, "url(#f13pr)", "#b97a2f", 0.9, 2))

        if i == 0:  # under-etch: residual
            for g in gaps:
                cx = dx + dw * g
                o.append(R(cx - 8, yox, 16, 18, "#eef3f9", "#4a78ab", 1))
                o.append(R(cx - 6, yox + 18, 12, 6, "#9fc0e2", "#4a78ab", 1))
        elif i == 1:  # over-etch / punch-through
            for g in gaps:
                cx = dx + dw * g
                o.append(R(cx - 6, yox, 12, hox + 16, "#eef3f9", "#a85c55", 1.1))
            o.append(T(dx + dw * 0.5, ysi + 26, "打穿 16", 9.5, "#ffdcd6", "middle", "700"))
        elif i == 2:  # undercut
            for g in gaps:
                cx = dx + dw * g
                o.append(P(f"M{cx - 8},{yox} L{cx + 8},{yox} L{cx + 9},{yox + 26} L{cx + 18},{yox + 30} L{cx + 18},{yox + 36} L{cx - 18},{yox + 36} L{cx - 18},{yox + 30} L{cx - 9},{yox + 26} Z", "#eef3f9", "#a85c55", 1.1))
        elif i == 3:  # bowing
            for g in gaps:
                cx = dx + dw * g
                o.append(P(f"M{cx - 8},{yox} Q{cx - 14},{yox + 18} {cx - 9},{yox + hox + 4} L{cx + 9},{yox + hox + 4} Q{cx + 14},{yox + 18} {cx + 8},{yox} Z", "#eef3f9", "#a85c55", 1.1))
        elif i == 4:  # notching at oxide/Si (use buried oxide band)
            # replace base: add thin buried oxide under Si? simpler: notch at bottom on oxide stop
            o.append(R(dx, yox + hox - 4, dw, 10, "#e8d9c0", "#b09a78", 0.9))
            for g in gaps:
                cx = dx + dw * g
                o.append(R(cx - 8, yox, 16, hox - 4, "#eef3f9", "#4a78ab", 1))
                o.append(P(f"M{cx - 8},{yox + hox - 4} L{cx - 16},{yox + hox - 4} L{cx - 16},{yox + hox + 3} L{cx - 8},{yox + hox + 3} Z", "#eef3f9", "#a85c55", 1.1))
                o.append(P(f"M{cx + 8},{yox + hox - 4} L{cx + 16},{yox + hox - 4} L{cx + 16},{yox + hox + 3} L{cx + 8},{yox + hox + 3} Z", "#eef3f9", "#a85c55", 1.1))
            o.append(T(dx + dw - 4, yox + hox - 8, "SOI 埋氧", 8.5, "#8a6a3a", "end", "700"))
        elif i == 5:  # microtrenching
            for g in gaps:
                cx = dx + dw * g
                o.append(P(f"M{cx - 8},{yox} L{cx + 8},{yox} L{cx + 8},{yox + hox + 2} L{cx + 3},{yox + hox + 14} L{cx + 2},{yox + hox + 2} L{cx - 2},{yox + hox + 2} L{cx - 3},{yox + hox + 14} L{cx - 8},{yox + hox + 2} Z", "#eef3f9", "#a85c55", 1.0))
        elif i == 6:  # taper + polymer residue
            for g in gaps:
                cx = dx + dw * g
                o.append(P(f"M{cx - 10},{yox} L{cx + 10},{yox} L{cx + 4},{yox + hox - 2} L{cx - 4},{yox + hox - 2} Z", "#eef3f9", "#4a78ab", 1.1))
                o.append(L(cx - 10, yox, cx - 4, yox + hox - 2, "#d98a3d", 2.6))
                o.append(L(cx + 10, yox, cx + 4, yox + hox - 2, "#d98a3d", 2.6))
                o.append(L(cx - 4, yox + hox - 2, cx + 4, yox + hox - 2, "#d98a3d", 3))
        elif i == 7:  # scallop + grass
            for g in gaps[:2]:
                cx = dx + dw * g
                o.append(P(f"M{cx - 8},{yox} L{cx - 11},{yox + 12} Q{cx - 4},{yox + 15} {cx - 10},{yox + 24} Q{cx - 3},{yox + 27} {cx - 9},{yox + hox + 2} L{cx + 9},{yox + hox + 2} Q{cx + 3},{yox + 27} {cx + 10},{yox + 24} Q{cx + 4},{yox + 15} {cx + 11},{yox + 12} L{cx + 8},{yox} Z", "#eef3f9", "#5b4a94", 1.1))
            # grass in other gaps
            for g in gaps[2:]:
                cx = dx + dw * g
                o.append(R(cx - 8, yox, 16, hox + 2, "#eef3f9", "#4a78ab", 1))
                for k in range(4):
                    gx_ = cx - 6 + k * 4
                    o.append(L(gx_, yox + hox + 2, gx_ + 0.5, yox + hox - 12 - (k % 2) * 4, "#5b4a94", 1.4))
        # fault marker
        o.append(T(dx + 2, ypr - 8, "胶", 8.5, "#8a5a1e", weight="700"))
        o.append(T(dx + 2, yox + 15, "SiO₂", 8.5, "#eef5fc", weight="700"))
        # cause / fix
        o.append(T(x + 14, y + 204, "成因：" + cause, 10.8, "#a85c55", weight="600"))
        o.append(T(x + 14, y + 224, "排查/对策：" + fix, 10.8, "#2f6b4b"))
        o.append(T(x + 14, y + 246, ["剖面 SEM + 剩余膜厚", "剖面 SEM + 下层损伤", "剖面 SEM 看底切量", "剖面 SEM 看中段轮廓", "SOI 剖面底角 + 电学", "剖面 SEM 底角", "剖面 + 掩模剩余", "SEM 侧壁 + 缺陷扫描"][i], 9.8, "#94a3b8"))

    # bottom wafer map / loading strip
    o.append(R(44, 648, 1112, 66, "#f8fafc", "#dbe4ef", 1.2, 10))
    o.append(T(62, 672, "还有两种「不是剖面」的翻车：负载效应（开口率大 → 全域速率掉）、颗粒 / 聚合物脱落（掉在片上就是微掩模或短路）", 11, "#475569", weight="600"))
    o.append(T(62, 690, "排查顺序：先看「位置是否固定」——固定 = 掩模/腔体；随机 = 颗粒/充电；片内成环 = 温度或气流；片内密疏差 = 微负载。", 11, "#475569"))
    o.append(T(62, 706, "对策优先级：先守住终点与选择比（不返工的那一刀），再谈形貌优化。", 10.5, "#94a3b8"))
    save(13, "".join(o))


# ============================================================
# fig14 · 量测：OES 终点 + 干涉
# ============================================================
def fig14():
    W, H = 1200, 640
    o = [svg_open(W, H), bg(W, H), defs_common("f14")]
    o.append(T(40, 46, "怎么知道刻到位了：先抓终点，再量剖面", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "主刻蚀靠 OES 看副产物谱线跌落；孔太小信号弱就上激光干涉/反射；刻完用 CD-SEM、截面 SEM 和电测收尾。", 13, "#64748b"))

    # ---------- left top: two OES mini plots ----------
    px, py, pw, ph = 48, 96, 560, 270
    o.append(R(px, py, pw, ph, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(px + 18, py + 26, "OES 终点：盯住一条「刻蚀产物」的谱线", 13.5, "#1f2937", weight="700"))
    # plot A
    def mini(ox, oy, ow, oh, title, wl, unit, drop_at, col, tail_note):
        o.append(T(ox, oy - 8, title, 11.5, "#334155", weight="700"))
        o.append(L(ox, oy, ox, oy + oh, "#94a3b8", 1.1))
        o.append(L(ox, oy + oh, ox + ow, oy + oh, "#94a3b8", 1.1))
        # curve: high then drop at drop_at frac
        pts = []
        for k in range(0, 41):
            f = k / 40
            if f < drop_at - 0.06:
                v = 0.82 + 0.05 * math.sin(k * 0.7)
            elif f < drop_at:
                v = 0.82 - (f - (drop_at - 0.06)) / 0.06 * 0.62
            else:
                v = 0.20 + 0.03 * math.sin(k * 0.5)
            pts.append((ox + f * ow, oy + oh - v * oh))
        o.append(P("M" + " L".join("%.1f,%.1f" % p for p in pts), "none", col, 2.4))
        ex = ox + drop_at * ow
        o.append(L(ex, oy + 2, ex, oy + oh, "#a85c55", 1.3, 'stroke-dasharray="4,3"'))
        o.append(T(ex + 5, oy + 15, "终点 t₀", 10.3, "#a85c55", weight="700"))
        o.append(T(ox + 4, oy - 0.0 + 12, wl, 10.5, col, weight="700"))
        # overetch band
        o.append(R(ex, oy + oh - 12, (0.94 - drop_at) * ow, 12, "#e8f6ee", "none", 0))
        o.append(T(ex + (0.94 - drop_at) * ow / 2, oy + oh - 2, tail_note, 9.3, "#2f6b4b", "middle", "700"))
    mini(px + 46, py + 62, 220, 130, "刻 SiO₂：看 CO 483 nm", "CO 483 nm 强度", "", 0.62, "#3b6ea5", "过刻 10–20%")
    mini(px + 330, py + 62, 200, 130, "刻 Si₃N₄：看 CN 387 nm", "CN 387 nm 强度", "", 0.58, "#0f766e", "过刻 →停")
    o.append(T(px + 18, py + ph - 20, "膜被刻穿 → 副产物变少 → 谱线跌落。OES 响应 < 1 s；开口率越小信号越弱。", 10.8, "#64748b"))

    # ---------- left bottom: laser interferometry ----------
    ix, iy, iw, ih = 48, 380, 560, 230
    o.append(R(ix, iy, iw, ih, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(ix + 18, iy + 26, "激光干涉：数条纹直接测剩余膜厚", 13.5, "#1f2937", weight="700"))
    gx0, gy0, gw, gh = ix + 52, iy + 56, 300, 120
    o.append(L(gx0, gy0, gx0, gy0 + gh, "#94a3b8", 1.1))
    o.append(L(gx0, gy0 + gh, gx0 + gw, gy0 + gh, "#94a3b8", 1.1))
    pts = []
    for k in range(0, 121):
        f = k / 120
        v = 0.5 + 0.42 * math.sin(f * math.pi * 2 * 4.0) * math.exp(-f * 0.3)
        pts.append((gx0 + f * gw, gy0 + gh - v * gh))
    o.append(P("M" + " L".join("%.1f,%.1f" % p for p in pts), "none", "#6b5b95", 2.4))
    o.append(T(gx0 + gw / 2, gy0 + gh + 20, "时间 →（每一条正弦 = 膜厚变化半个波长）", 10.3, "#64748b", "middle"))
    o.append(T(gx0, gy0 - 6, "反射光强", 10.3, "#64748b"))
    # formula card
    o.append(R(ix + 372, iy + 50, 170, 120, "#f8fafc", "#e2e8f0", 1, 8))
    o.append(T(ix + 386, iy + 74, "一个条纹 =", 11, "#64748b"))
    o.append(T(ix + 386, iy + 98, "λ / 2n", 17, "#5b4a95", weight="800"))
    o.append(T(ix + 386, iy + 120, "= 670 / (2×1.46)", 10.8, "#475569"))
    o.append(T(ix + 386, iy + 138, "≈ 229 nm", 12.5, "#5b4a95", weight="800"))
    o.append(T(ix + 386, iy + 158, "（λ 取 670 nm，n = 1.46）", 9.3, "#94a3b8"))
    o.append(T(ix + 18, iy + ih - 20, "什么时候用：接触孔开口率 < 1–2%、OES 信号被噪声埋掉、或要停在某个中间深度（3D NAND 台阶）。", 10.8, "#64748b"))

    # ---------- right: metrology & specs ----------
    rx, rw = 632, 520
    o.append(R(rx, 96, rw, 514, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(rx + 18, 126, "刻完量什么：五件套", 14, "#1f2937", weight="700"))
    rows = [
        ("CD-SEM", "线宽（AEI CD）、CD bias", "每批抽 1–2 片；3σ ≤ 2 nm"),
        ("截面 SEM", "侧壁角、深度、底切/弓形", "破坏性；88–90° 合格"),
        ("OCD 散射", "线宽/深度趋势，快", "监控用，不单独判死"),
        ("AFM / 轮廓仪", "表面粗糙度、扇贝幅度", "Ra < 1–2 nm（按层）"),
        ("缺陷检测", "颗粒、残留、划伤", "≥45 nm 颗粒 < 10 颗/片"),
    ]
    for i, (a, b, c) in enumerate(rows):
        y = 150 + i * 34
        o.append(L(rx + 18, y - 12, rx + rw - 18, y - 12, "#e8eef6", 1))
        o.append(T(rx + 20, y + 7, a, 11.5, "#1f2937", weight="700"))
        o.append(T(rx + 112, y + 7, b, 11, "#475569"))
        o.append(T(rx + rw - 20, y + 7, c, 10.5, "#2f6b4b", "end", "600"))
    # KPI chips
    o.append(T(rx + 18, 346, "判定口径（先进逻辑 / 存储）", 12.5, "#1f2937", weight="700"))
    kpis = [("CD 均匀性", "3σ ≤ 2 nm"), ("深度均匀性", "±3–5%"), ("侧壁角", "88–90°"),
            ("选择比", "按层，poly:ox ≥100:1"), ("过刻", "10–30%"), ("CD bias", "ADI→AEI 记录")]
    for i, (k, v) in enumerate(kpis):
        kx = rx + 18 + (i % 3) * 164
        ky = 358 + (i // 3) * 44
        o.append(R(kx, ky, 154, 36, "#f8fafc", "#e2e8f0", 1, 8))
        o.append(T(kx + 10, ky + 15, k, 9.8, "#64748b"))
        o.append(T(kx + 10, ky + 29, v, 11, "#1f2937", weight="700"))
    # three gates
    o.append(T(rx + 18, 466, "三道判定线：越往后越贵", 12.5, "#1f2937", weight="700"))
    gates = [("ADI 显影后", "可剥胶重做", "#3f7a55"), ("AEI 刻蚀后", "已进材料，不可返工", "#b8752c"), ("电测 WAT/CP", "前几十道全废", "#a85c55")]
    for i, (g, s, col) in enumerate(gates):
        gx = rx + 18 + i * 164
        o.append(R(gx, 478, 154, 44, "#ffffff", col, 1.3, 8))
        o.append(T(gx + 10, 495, g, 11, col, weight="800"))
        o.append(T(gx + 10, 511, s, 9.8, "#64748b"))
        if i < 2:
            o.append(arrow(gx + 152, 500, gx + 164, 500, "#94a3b8", 1.6, "g"))
    o.append(T(rx + 18, 548, "终点只是「下层刚露出来」；真正的停止点 = 换高选择比条件再过刻 10–30%，把残膜清干净又不动下层。", 10.8, "#475569"))
    o.append(T(rx + 18, 570, "所以每层有两套条件：主刻蚀（速率 + 形貌）与过刻（选择比）。", 10.8, "#475569", weight="600"))
    o.append(T(rx + 18, 590, "AEI 的剖面一旦打穿，前道光刻与沉积的几十道全白做——量测是保险，不是成本。", 10.3, "#94a3b8"))
    save(14, "".join(o))


# ============================================================
# fig15 · ALE 原子层刻蚀
# ============================================================
def fig15():
    W, H = 1200, 560
    o = [svg_open(W, H), bg(W, H), defs_common("f15")]
    o.append(T(40, 46, "原子层刻蚀 ALE：把「刻多少」从时间控制变成自限制循环", 24, "#1f2937", weight="800"))
    o.append(T(40, 74, "连续 RIE 是「开闸放水，看表关阀」；ALE 是「每次只允许去一层」——两步自限制反应，一个循环去掉 0.1–0.5 nm。", 13, "#64748b"))

    cells = [
        ("① Cl₂ 吸附（自限制）", "Cl₂ 只和表面反应，铺满一层就饱和\n多余的气体不会再吸附", "ads", "表面铺满 Cl"),
        ("② 吹扫 Purge", "抽走多余的 Cl₂，只留表面\n已吸附的那一层", "purge1", "只剩吸附层"),
        ("③ Ar⁺ 低能轰击（20–50 eV）", "刚好把「表面氯化层」打掉\n能量低于体相溅射阈值，不伤下面", "ion", "只打掉这一层"),
        ("④ 吹扫 → 回到第 ① 步", "每循环去掉 0.1–0.5 nm（1–2 个原子层）\n厚度 = 循环数 × 每循环去除量", "purge2", "露出下一层"),
    ]
    cw, chh, gx, gy = 306, 192, 16, 18
    x0, y0 = 48, 100
    for i, (title, body, kind, tag) in enumerate(cells):
        x = x0 + (i % 2) * (cw + gx)
        y = y0 + (i // 2) * (chh + gy)
        o.append(R(x, y, cw, chh, "#ffffff", "#dbe4ef", 1.2, 12))
        o.append(T(x + 16, y + 26, title, 12.5, "#1f2937", weight="700"))
        for k, ln in enumerate(body.split("\n")):
            o.append(T(x + 16, y + 46 + k * 17, ln, 10.8, "#475569"))
        dx, dy = x + 26, y + 110
        for l in range(4):
            col = "#9aa8bd" if l < 3 else "#c4cfdf"
            o.append(R(dx, dy + l * 17, 250, 14, col, "#6c7c93", 0.8))
        if kind == "ads":
            for k in range(18):
                o.append(C(dx + 10 + k * 13.6, dy - 5, 4.0, "#3f8f63"))
            for k in range(3):
                o.append(arrow(dx + 46 + k * 70, dy - 30, dx + 46 + k * 70, dy - 14, "#3f8f63", 1.5, "g"))
        elif kind == "purge1":
            for k in range(18):
                o.append(C(dx + 10 + k * 13.6, dy - 5, 4.0, "#3f8f63"))
            for k in range(3):
                o.append(arrow(dx + 46 + k * 70, dy - 12, dx + 64 + k * 70, dy - 26, "#94a3b8", 1.5, "g"))
        elif kind == "ion":
            for k in range(4):
                o.append(arrow(dx + 36 + k * 60, dy - 28, dx + 36 + k * 60, dy + 1, "#6b5b95", 1.7, "v"))
            for k in range(0, 18, 3):
                o.append(C(dx + 10 + k * 13.6, dy - 5, 4.0, "#3f8f63"))
        else:
            o.append(R(dx, dy, 250, 14, "#d3dce9", "#6c7c93", 0.8))
        o.append(T(dx + 250, dy - 12, tag, 9.8, "#64748b", "end", "700"))
        if i == 0:
            o.append(arrow(x + cw - 8, y + 132, x + cw + gx - 3, y + 132, "#94a3b8", 1.8, "g"))
        elif i == 1:
            o.append(arrow(x + cw / 2, y + chh - 2, x + cw / 2, y + chh + gy - 2, "#94a3b8", 1.8, "g"))
        elif i == 2:
            o.append(arrow(x + cw - 8, y + 132, x + cw + gx - 3, y + 132, "#94a3b8", 1.8, "g"))
        else:
            o.append(arrow(x - gx + 2, y + chh / 2, x - 2, y + chh / 2, "#b8752c", 1.8, "o", "4,3"))
    o.append(T(x0 + cw + gx / 2, y0 + chh + gy / 2 + 4, "循环", 11, "#8a5a1e", "middle", "700"))

    # ---------- right: ALE vs RIE ----------
    rx, rw = 692, 460
    o.append(R(rx, 96, rw, 420, "#ffffff", "#dbe4ef", 1.2, 12))
    o.append(T(rx + 18, 126, "ALE 与连续 RIE：不是替代，是分工", 14, "#1f2937", weight="700"))
    rows = [
        ("去掉多少", "自限制，每循环 0.1–0.5 nm", "看时间 × 速率，连续去"),
        ("离子能量", "20–50 eV（低于溅射阈值）", "100–500 eV"),
        ("选择比", "极高（可 >100:1）", "高（20–100:1）"),
        ("损伤", "几乎无（不伤晶格/下层）", "有：电荷、溅射损伤"),
        ("速率", "约 1–3 nm/min", "100–500 nm/min"),
        ("用在哪", "关键几纳米的修整", "主刻蚀（大部分深度）"),
    ]
    for i, (k, a, b) in enumerate(rows):
        y = 152 + i * 44
        o.append(L(rx + 18, y - 14, rx + rw - 18, y - 14, "#e8eef6", 1))
        o.append(T(rx + 20, y + 4, k, 11, "#64748b", weight="700"))
        o.append(T(rx + 120, y + 4, a, 11.2, "#2f6b4b", weight="600"))
        o.append(T(rx + 120, y + 21, b, 10.5, "#94a3b8"))
    o.append(R(rx + 18, 424, rw - 36, 78, "#fffaf2", "#f0d9b8", 1, 8))
    o.append(T(rx + 32, 446, "算一笔产能账", 12, "#8a5a1e", weight="700"))
    o.append(T(rx + 32, 466, "0.3 nm/循环 × 10 s/循环 → 1.8 nm/min；去掉 10 nm 要 ~56 min。", 10.8, "#475569"))
    o.append(T(rx + 32, 484, "所以 ALE 只用来「修最后几纳米」，不会拿它挖 100 nm 的孔。", 10.8, "#475569"))

    o.append(T(W / 2, 542, "一句话：RIE 用能量换速度，ALE 用时间换精确——先进节点两种都要，只是用在不同深度上。",
               12, "#334155", "middle", "600"))
    save(15, "".join(o))


if __name__ == "__main__":
    fig10(); fig11(); fig12(); fig13(); fig14(); fig15()

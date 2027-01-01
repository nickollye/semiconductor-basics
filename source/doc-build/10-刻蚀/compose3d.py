# -*- coding: utf-8 -*-
"""Compose 3D-rendered PNGs into annotated SVG figures fig05/06/08/09."""
import os, sys, base64, math, re
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

ROOT = r"D:/workspace/Learning"
OUT3D = ROOT + "/assets/10-刻蚀/3d/out"
FIGS = os.path.join(os.path.dirname(__file__), "figs")
os.makedirs(FIGS, exist_ok=True)

W, IH = 1200, 750          # image display size
TOP = 72                   # image top offset
H = TOP + IH + 10          # canvas height

def data_uri(name):
    with open(os.path.join(OUT3D, name), "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode()

def chip(o, x, y, text, col, size=11.5):
    w = 0
    for ch in text:
        w += (size * 1.02) if ord(ch) > 127 else (size * 0.60)
    w = int(math.ceil(w)) + 22
    h = 26
    o.append(R(x, y, w, h, "#ffffff", col, 1.2, 13, 'fill-opacity="0.95"'))
    o.append(T(x + 11, y + 17.5, text, size, "#1e293b", "start", "600"))
    return w, h

def compose(no, png, title, sub, labels, badge="three.js 3D 渲染"):
    o = [svg_open(W, H), bg(W, H)]
    o.append(T(40, 42, title, 21.5, "#1f2937", weight="800"))
    o.append(T(40, 64, sub, 12, "#64748b"))
    # badge
    bw = 132
    o.append(R(W - 40 - bw, 22, bw, 24, "#eef3fa", "#cbd6e4", 1, 12))
    o.append(T(W - 40 - bw / 2, 38, badge, 10.5, "#64748b", "middle", "700"))
    # image
    o.append(f'<image x="0" y="{TOP}" width="{W}" height="{IH}" preserveAspectRatio="none" href="{data_uri(png)}"/>\n')
    # leaders then chips
    k = 0.75
    for (key, ax, ay, text, cx, cy, col, side) in labels:
        sx, sy = ax * k, ay * k + TOP
        w, h = chip(o, cx, cy, text, col)
        if side == "right":   x0, y0 = cx + w, cy + h / 2
        elif side == "left":  x0, y0 = cx, cy + h / 2
        elif side == "top":   x0, y0 = cx + w / 2, cy
        else:                 x0, y0 = cx + w / 2, cy + h
        # white halo + colored leader + dot
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{sx:.1f}" y2="{sy:.1f}" stroke="#ffffff" stroke-width="3.4" opacity="0.75" stroke-linecap="round"/>\n')
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{sx:.1f}" y2="{sy:.1f}" stroke="{col}" stroke-width="1.35" stroke-dasharray="4,3" stroke-linecap="round"/>\n')
        o.append(C(sx, sy, 4.4, col, "#ffffff", 1.6))
    s = "".join(o) + "\n</svg>\n"
    fn = os.path.join(FIGS, "fig%02d.svg" % no)
    open(fn, "w", encoding="utf-8").write(s)
    print("composed fig%02d  %d chars" % (no, len(s)))

# ------------------------------------------------------------
# fig05 · Cluster tool
# ------------------------------------------------------------
compose(5, "cluster.png",
    "一台 300 mm 刻蚀机（Cluster Tool）：前端常压 + 中央真空 + 多腔并联",
    "片子从 FOUP 进 → EFEM 对准 → Load Lock 抽真空 → VTM 机械手分发到 4–6 个工艺腔 → 原路返回。全程不暴露大气。",
    [
        ("foupR", 703, 663, "FOUP ×3 → EFEM → Load Lock ×2", 30, 690, "#b8752c", "right"),
        ("chamber", 1011, 585, "工艺腔 ×5（CCP / ICP 并联）", 930, 505, "#6b5b95", "left"),
        ("vtm", 901, 438, "真空传输腔 VTM（八边形 + 机械手）", 926, 372, "#0f766e", "left"),
        ("cabinet", 789, 319, "气柜 / MFC / 尾气处理", 398, 100, "#5b6ea8", "right"),
        ("loadlock", 832, 513, "Load Lock：大气↔真空过渡", 902, 218, "#5b6ea8", "left"),
        ("efem", 840, 698, "EFEM：片盒对接 + 对准（大气）", 700, 786, "#64748b", "top"),
    ])

# ------------------------------------------------------------
# fig06 · CCP chamber
# ------------------------------------------------------------
compose(6, "ccp.png",
    "CCP 介质刻蚀腔（剖开）：喷淋头、等离子体、晶圆、ESC 同轴叠放",
    "电容耦合：上下两块平行电极。高频（27–60 MHz）管等离子体密度，低频（2 MHz）管离子能量。典型 10–100 mTorr、200–1000 eV。",
    [
        ("gasin", 800, 78, "气体入口（MFC 混气 → 喷淋头）", 650, 100, "#0f766e", "right"),
        ("showerR", 1041, 385, "喷淋头（上电极，SiC / Si，上千个气孔）", 905, 300, "#5b6ea8", "left"),
        ("plasmaR", 1024, 457, "等离子体（10¹⁰–10¹¹ cm⁻³，Tₑ≈3 eV）", 905, 350, "#6b5b95", "left"),
        ("waferR", 977, 541, "晶圆 + 光刻胶图形", 905, 412, "#b8752c", "left"),
        ("focusR", 1026, 546, "聚焦环（护住边缘鞘层）", 905, 452, "#64748b", "left"),
        ("escR", 982, 567, "静电吸盘 ESC（AlN，背面 He 导热）", 905, 492, "#3f7a55", "left"),
        ("pumpR", 1322, 796, "涡轮泵 + 干泵（抽走产物、稳压）", 905, 608, "#475569", "left"),
        ("wall", 498, 389, "腔壁（Al + Y₂O₃ 涂层，抗腐蚀）", 24, 300, "#5b6ea8", "right"),
        ("bias", 473, 666, "RF 偏压（LF 2 MHz 管能量）", 24, 560, "#a85c55", "right"),
    ])

# ------------------------------------------------------------
# fig08 · ICP chamber
# ------------------------------------------------------------
compose(8, "icp.png",
    "ICP 导体刻蚀腔（剖开）：线圈隔陶瓷窗供能，偏压单独把离子拉下来",
    "电感耦合：平面线圈通 13.56 MHz 电流，磁场在腔内感应出 10¹¹–10¹² cm⁻³ 的高密度等离子体；1–20 mTorr，晶圆偏压独立控制（10–500 eV）。",
    [
        ("coilR", 1029, 216, "平面线圈 13.56 MHz（1–3 kW）", 900, 208, "#b8752c", "left"),
        ("windowR", 1059, 277, "Al₂O₃ 陶瓷窗（介质窗，隔真空）", 900, 250, "#5b6ea8", "left"),
        ("gasringR", 1025, 371, "气体喷淋环（从侧上方布气）", 900, 300, "#0f766e", "left"),
        ("plasmaR", 1011, 461, "高密度等离子体（低能量、低损伤）", 900, 345, "#6b5b95", "left"),
        ("waferR", 963, 567, "晶圆", 900, 395, "#b8752c", "left"),
        ("focusR", 1006, 572, "聚焦环", 900, 425, "#64748b", "left"),
        ("escR", 968, 588, "ESC（下电极 + 偏压 13.56 / 2 MHz）", 900, 462, "#3f7a55", "left"),
        ("match", 1165, 557, "匹配器（<200 ms 跟住阻抗）", 900, 512, "#475569", "left"),
        ("bias", 453, 679, "独立偏压电源：只控离子能量", 24, 580, "#a85c55", "right"),
        ("wall", 523, 403, "腔壁（Y₂O₃ / 陶瓷内衬）", 24, 330, "#5b6ea8", "right"),
        ("coil", 628, 182, "线圈在窗外，不接触等离子体", 24, 128, "#b8752c", "right"),
    ])

# ------------------------------------------------------------
# fig09 · ESC close-up
# ------------------------------------------------------------
compose(9, "esc.png",
    "静电吸盘 ESC + 聚焦环（剖切）：陶瓷里埋着电极，背面靠氦气导热",
    "双极 ESC：AlN 陶瓷（导热 170–200 W/mK）、±kV 吸附、背面 He 5–30 Torr；聚焦环（Si / 石英 / SiC）是耗材，磨损即改边缘 CD。",
    [
        ("waferR", 1154, 523, "晶圆（300 mm，背面压着 He）", 900, 215, "#5b6ea8", "left"),
        ("focusR", 1257, 562, "聚焦环（Si / 石英 / SiC，耗材）", 900, 262, "#64748b", "left"),
        ("ceramic", 966, 606, "AlN 陶瓷层（吸附 + 导热）", 985, 590, "#b8752c", "left"),
        ("baseR", 1238, 694, "基座（Al 冷却腔：冷却液通道）", 985, 660, "#3f7a55", "left"),        ("he", 442, 464, "背面氦气 5–30 Torr（填缝隙导热）", 24, 300, "#0f766e", "right"),
        ("liftpin", 1105, 373, "顶针孔 ×3（升降销取片）", 660, 92, "#475569", "top"),
        ("grooveR", 999, 544, "表面沟槽 + 凸台：布气、减接触", 560, 790, "#6b5b95", "top"),
        ("electrode", 892, 627, "埋入电极（双极，±kV，J-R 型）", 240, 720, "#a85c55", "top"),
        ("coolant", 424, 518, "冷却液通道（卡盘 20–80 ℃ ±0.2 ℃）", 24, 420, "#3b6ea5", "right"),
    ])

# -*- coding: utf-8 -*-
"""把 assets/12-掺杂/3d/out/*.png 合成带标注的 SVG 图（fig05/06/09/10/12）。
锚点来自 out/anchors.json（shot.py 导出，1600×1000 像素坐标），显示缩放 k=0.75。

标签元组: (key, text, cx, cy, color, side)
  side = 'R' 标签在左、引线从标签右缘出发   (cx,cy)=标签左上角
         'L' 标签在右、引线从标签左缘出发   (cx,cy)=标签右上角（右对齐到 cx）
         'B' 标签在上、引线从标签下缘中点出发 (cx,cy)=标签上缘中点
         'T' 标签在下、引线从标签上缘中点出发 (cx,cy)=标签下缘中点
"""
import os, sys, base64, math, json
sys.path.insert(0, os.path.dirname(__file__))
from kit import *

ROOT = r"D:/workspace/Learning"
OUT3D = ROOT + "/assets/12-掺杂/3d/out"
FIGS = os.path.join(os.path.dirname(__file__), "figs")
os.makedirs(FIGS, exist_ok=True)
A = json.load(open(os.path.join(OUT3D, "anchors.json"), encoding="utf-8"))

W, IH = 1200, 750
TOP = 72
H = TOP + IH + 10
K = 0.75

def data_uri(name):
    with open(os.path.join(OUT3D, name), "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode()

def text_w(text, size):
    w = 0
    for ch in text:
        w += (size * 1.02) if ord(ch) > 127 else (size * 0.60)
    return w

def compose(no, png, scene, title, sub, labels, badge="three.js 3D 渲染 · 可交互复用"):
    o = [svg_open(W, H), bg(W, H)]
    o.append(T(40, 42, title, 21.5, "#1f2937", weight="800"))
    o.append(T(40, 64, sub, 12, "#64748b"))
    bw = 196
    o.append(R(W - 40 - bw, 22, bw, 24, "#eef3fa", "#cbd6e4", 1, 12))
    o.append(T(W - 40 - bw / 2, 38, badge, 10.5, "#64748b", "middle", "700"))
    o.append(f'<image x="0" y="{TOP}" width="{W}" height="{IH}" preserveAspectRatio="none" href="{data_uri(png)}"/>\n')
    for (key, text, cx, cy, col, side) in labels:
        ax, ay = A[scene][key]
        sx, sy = ax * K, ay * K + TOP
        tw = int(math.ceil(text_w(text, 11.5))) + 22
        th = 26
        if side == "R":
            x, y, x0, y0 = cx, cy, cx + tw, cy + th / 2
        elif side == "L":
            x, y, x0, y0 = cx - tw, cy, cx - tw, cy + th / 2
        elif side == "B":
            x, y, x0, y0 = cx - tw / 2, cy, cx, cy + th
        else:  # 'T'
            x, y, x0, y0 = cx - tw / 2, cy - th, cx, cy - th
        o.append(R(x, y, tw, th, "#ffffff", col, 1.3, 13, 'fill-opacity="0.96"'))
        o.append(T(x + 11, y + 17.5, text, 11.5, "#1e293b", "start", "600"))
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{sx:.1f}" y2="{sy:.1f}" stroke="#ffffff" stroke-width="3.6" opacity="0.82" stroke-linecap="round"/>\n')
        o.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{sx:.1f}" y2="{sy:.1f}" stroke="{col}" stroke-width="1.4" stroke-dasharray="4,3" stroke-linecap="round"/>\n')
        o.append(C(sx, sy, 4.4, col, "#ffffff", 1.6))
    s = "".join(o) + "\n</svg>\n"
    fn = os.path.join(FIGS, "fig%02d.svg" % no)
    open(fn, "w", encoding="utf-8").write(s)
    print("composed fig%02d  %d chars" % (no, len(s)))

OR, TE, VI, ST, GR, RD, GY, BL = "#b8752c", "#0f766e", "#6b5b95", "#3b6ea5", "#3f7a55", "#a85c55", "#64748b", "#1e293b"
C10, C12, CBF = "#1f93b3", "#c0792a", "#b0473f"

# ---------------- fig05 · 整机 ----------------
compose(5, "implanter.png", "implanter",
    "一台离子注入机（整机）：源 → 分析磁铁 → 加速管 → 扫描 → 端站，全在真空里走",
    "束线是一条「离子流水线」：离子源电离气体 → 引出 → 90° 分析磁铁按 m/q 挑出目标离子 → 加速管给能量 → 静电扫描铺满晶圆 → 端站按法拉第杯积分定剂量。",
    [
        ("source", "离子源（BF₃ / PH₃ / AsH₃ 电离）", 470, 116, OR, "R"),
        ("magnet", "90° 分析磁铁（按 m/q 选离子）", 1160, 108, TE, "L"),
        ("slit",   "分辨狭缝（只放目标离子）", 1160, 292, TE, "L"),
        ("accel",  "加速管 → 静电扫描（铺满 300 mm）", 1160, 408, VI, "L"),
        ("end",    "端站：7° 倾斜 + 法拉第杯 + 电子淋浴", 30, 474, RD, "R"),
        ("foup2",  "装片互锁腔 + FOUP", 30, 690, GY, "R"),
        ("gascab", "工艺气柜（BF₃ / PH₃ / AsH₃）", 1160, 636, OR, "L"),
        ("ctrl",   "控制柜（剂量 / 能量 / 角度闭环）", 1160, 702, ST, "L"),
    ])

# ---------------- fig06 · 束线质量分析 ----------------
compose(6, "beam.png", "beam",
    "分析磁铁：同一能量下，质量不同 → 偏转半径不同 → 狭缝只放 ¹¹B⁺ 过去",
    "颜色即离子种类（示意，间距已放大）。BF₃ 等离子体里同时有 ¹⁰B⁺、¹¹B⁺、¹²C⁺、BF₂⁺：r = √(2mV/q)/B ∝ √m，¹⁰B⁺ 转得太急、¹²C⁺ 转得不够、BF₂⁺ 直接撞外壁，只有 ¹¹B⁺ 落在狭缝正中。",
    [
        ("source", "离子源：BF₃ 等离子体", 30, 110, OR, "R"),
        ("ext",    "引出电极（kV 级）", 226, 86, GY, "B"),
        ("mbf2",   "BF₂⁺（m/z=49）：r 太大，撞外壁", 1160, 246, CBF, "L"),
        ("m12",    "¹²C⁺ r=1.78（偏外 → 被挡）", 1160, 466, C12, "L"),
        ("m11",    "¹¹B⁺ r=1.70（狭缝正中 → 通过）", 1160, 516, VI, "L"),
        ("m10",    "¹⁰B⁺ r=1.62（偏内 → 被挡）", 1160, 566, C10, "L"),
        ("slit",   "分辨狭缝（只留 ¹¹B⁺）", 1160, 660, TE, "L"),
        ("wafer",  "¹¹B⁺ → 加速管 → 晶圆", 1160, 722, RD, "L"),
    ])

# ---------------- fig09 · 端站 ----------------
compose(9, "end.png", "end",
    "端站（剖开）：晶圆坐在 7° 倾斜的吸盘上，束流、电子淋浴、法拉第杯围着它转",
    "晶圆法线相对束流偏 7°（再加 twist 扭转角）躲开晶格沟道；束流把晶圆充正电，用低能电子淋浴中和；旁边的法拉第杯切进来量束流 → 对时间积分出剂量。",
    [
        ("wafer",   "晶圆（300 mm，吸盘夹持）", 430, 88, ST, "R"),
        ("chamber", "端站真空腔（10⁻⁷ Torr 级）", 1160, 96, ST, "L"),
        ("cup",     "法拉第杯：量束流 → 积分出剂量", 1160, 470, RD, "L"),
        ("tilt",    "7° 倾角 + 扭转角（躲沟道）", 330, 556, OR, "R"),
        ("platen",  "倾斜吸盘 + 背面冷却", 330, 612, GY, "R"),
        ("flood",   "电子淋浴：低能电子中和正电荷", 30, 640, TE, "R"),
    ])

# ---------------- fig10 · 晶格与沟道 ----------------
compose(10, "lattice.png", "lattice",
    "挤进去还是被挡住：0° 沿沟道直穿，7° 撞上原子列停在表面",
    "金刚石结构沿 ⟨100⟩ 有开放的六边形通道（左：离子几乎不碰原子核，长驱直入 → 沟道深尾）。把晶圆转 7°（右：束流斜着撞上原子列），核阻止立刻生效 → 停在设计的深度。",
    [
        ("beam0",  "0°：束流 ∥ ⟨100⟩ 沟道", 30, 90, VI, "R"),
        ("beam7",  "7° 倾角（斜着入射）", 660, 104, VI, "R"),
        ("slabL",  "Si 晶格（a = 0.5431 nm）", 30, 470, ST, "R"),
        ("hit",    "撞上原子列：级联碰撞、停在浅处", 600, 640, OR, "R"),
        ("slabR",  "同一块晶格，只是转了 7°", 1160, 706, ST, "L"),
    ])

# ---------------- fig12 · RTP ----------------
compose(12, "rtp.png", "rtp",
    "RTP 快速热退火腔：灯阵 + 石英窗 + 晶圆 + 高温计",
    "灯阵（0.5–10 μm 卤素灯）从上方辐射加热，石英窗透光不透气；晶圆放在石英托环上（少金属沾污、热容小）；底部高温计从背面测温度，闭环控制升温速率 50–250 ℃/s。",
    [
        ("lamps",  "卤素灯阵（7 支灯管，数十 kW）", 30, 140, OR, "R"),
        ("lampRef","反射/灯箱（水冷）", 1160, 96, GY, "L"),
        ("wafer",  "晶圆（300 mm，石英托环）", 30, 420, ST, "R"),
        ("exh",    "排气", 30, 560, GY, "R"),
        ("gas",    "工艺气（N₂ / Ar / 微量 O₂）", 1160, 388, TE, "L"),
        ("pyro",   "背面高温计：闭环控温", 1160, 690, TE, "L"),
    ])

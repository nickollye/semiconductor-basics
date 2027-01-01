# -*- coding: utf-8 -*-
"""Assemble 10-刻蚀.html from parts + inline SVG figures + captions; export assets."""
import os, re, sys, subprocess, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
LESSON = os.path.join(ROOT, "lessons", "10-刻蚀")
DOC = os.path.join(LESSON, "10-刻蚀.html")
FIGS = os.path.join(HERE, "figs")
ASSET = os.path.join(ROOT, "assets", "10-刻蚀")
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

CAPTIONS = {
1: "前道循环里的刻蚀。左：光刻结束，图形只在胶上，SiO₂ 完整；右：刻蚀之后，胶被消耗约 20%，图形以 88–90° 的侧壁进入 SiO₂，过刻只让 Si 损失 &lt;5 nm（选择比 ≥20:1）。",
2: "同样一张胶图形，刻蚀只有三种结局：欠刻（开路 / 残膜）、正常（各向异性、到层即停）、过刻 + 侧蚀（底切、打穿下层）。底部是各向异性与选择比的定义，以及各向同性 / 各向异性两种剖面对比。",
3: "一个刻蚀腔里同时发生的四件事：① 离子垂直轰击 ② 自由基各向同性反应 ③ 聚合物护住侧壁 ④ 产物脱附抽走。右下：离子 + 化学同时进行时，速率是各自单独之和的 10 倍以上（Coburn &amp; Winters 1979 的经典协同效应，示意比例）。",
4: "鞘层把化学反应变成定向刻蚀：λ<sub>D</sub> ≈ 41 μm、鞘层 0.2–0.4 mm、5 mTorr 下平均自由程约 1 cm（s/λ ≈ 0.03）。电势曲线：+25 V 的等离子体到 −100…−500 V 的晶圆，几乎全部压降落在 0.3 mm 的鞘层里。右侧五个数字都在正文中有推导。",
5: "一台 300 mm 刻蚀机（Cluster Tool，<b>three.js 3D 渲染</b> + 矢量标注）：FOUP ×3 → EFEM → Load Lock ×2 → VTM（八边形真空传输腔 + 机械手）→ 5 个工艺腔（CCP / ICP 并联）；后侧是气柜与尾气处理。",
6: "CCP 介质刻蚀腔（<b>three.js 3D 剖切</b>）：喷淋头（上电极，SiC/Si）→ 等离子体（紫）→ 晶圆 + 胶图形 → 聚焦环 → 静电吸盘（AlN，He 背冷）→ 波纹管升降杆；左下是 RF 偏压匹配盒，右下是涡轮泵 + 干泵。",
7: "两种等离子体源对照：CCP 靠平行板电场（高能、大面积、介质膜），ICP 靠窗外平面线圈（高密度、独立偏压、硅 / 金属 / 深硅）。底部：RIE 是机制名，不是源类型；CCP 和 ICP 都能做 RIE。",
8: "ICP 导体刻蚀腔（<b>three.js 3D 剖切</b>）：平面螺旋线圈（13.56 MHz）隔 Al₂O₃ 陶瓷窗供能，气体喷淋环布气，晶圆偏压独立（13.56 / 2 MHz），右侧是匹配器。",
9: "静电吸盘 ESC + 聚焦环（<b>three.js 1/4 剖切</b>）：晶圆 / 背面 He 5–30 Torr / AlN 陶瓷（含埋入电极与表面沟槽、凸台）/ 粘结层 / Al 冷却基座；外圈是耗材聚焦环，顶针孔 ×3。",
10: "工艺窗口：横轴离子能量（由偏压决定），纵轴 F/C 比（化学 vs 钝化）。四个角是四种坏法，绿色区域才是工艺窗口（E 150–400 eV、F/C 0.24–0.52）；右侧是六个旋钮各自管什么、调大调小的后果。",
11: "Bosch 工艺：SF₆ 刻蚀 / C₄F₈ 钝化交替（周期 1.5–3 s），每循环前进 h = ER × T<sub>cycle</sub>（6 μm/min × 3 s = 300 nm），侧壁留下 20–100 nm 扇贝；上为气脉冲时序，下为四步剖面，右下为典型参数。",
12: "深宽比依赖：同一时间宽槽刻到底、窄孔只刻一半；Clausing 透射概率随 AR 衰减（10:1 ≈ 19%、20:1 ≈ 11%、50:1 ≈ 5%）。底部是工程对策。",
13: "八种刻蚀缺陷剖面：欠刻、过刻、侧蚀、弓形、缺口（notching）、微沟槽、锥形 / 聚合物残留、扇贝 / 草状残渣。每格给出成因、排查与对策；底部是负载效应与排查顺序。",
14: "怎么知道刻对了：OES 终点（SiO₂ 看 CO 483 nm 下跌；Si₃N₄ 看 CN 387 nm）+ 激光干涉（1 条纹 = λ/2n = 229 nm）+ 刻后五件套量测与三道判定线（ADI → AEI → 电测）。",
15: "原子层刻蚀 ALE：Cl₂ 自限制吸附 → 吹扫 → Ar⁺ 20–50 eV 低能脱附 → 吹扫；每循环 0.1–0.5 nm，约 1.8 nm/min，选择比极高、损伤近零。",
}

def build_html():
    html = ""
    for i in (1, 2, 3, 4):
        html += open(os.path.join(HERE, "part%d.html" % i), encoding="utf-8").read() + "\n"
    missing = []
    for no in range(1, 16):
        key = "{{FIG%02d}}" % no
        svg = open(os.path.join(FIGS, "fig%02d.svg" % no), encoding="utf-8").read()
        svg = re.sub(r'^<\?xml[^>]*\?>\s*', '', svg).strip()
        if key not in html:
            missing.append(no)
        fig = '<figure>\n%s\n<figcaption><b>图 %d</b>　%s</figcaption>\n</figure>' % (svg, no, CAPTIONS[no])
        html = html.replace(key, fig)
    left = re.findall(r"\{\{[^}]+\}\}", html)
    if left:
        print("WARNING unresolved placeholders:", left[:5])
    open(DOC, "w", encoding="utf-8").write(html)
    print("built", DOC, len(html), "chars; missing:", missing)

def export_svg():
    h = open(DOC, encoding="utf-8").read()
    svgs = re.findall(r"<svg\b[\s\S]*?</svg>", h)
    caps = re.findall(r"<b>图 (\d+)</b>", h)
    print("inline svg:", len(svgs), "captions:", len(caps))
    os.makedirs(os.path.join(ASSET, "png"), exist_ok=True)
    for i, s in enumerate(svgs, 1):
        if "xmlns=" not in s[:300]:
            s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
        p = os.path.join(ASSET, "fig%02d.svg" % i)
        open(p, "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n' + s)
    return len(svgs)

def export_png(only=None):
    n = 0
    for svg in sorted(glob.glob(os.path.join(ASSET, "fig*.svg"))):
        no = int(re.search(r"fig(\d+)", svg).group(1))
        if only and no not in only:
            continue
        head = open(svg, encoding="utf-8").read(800)
        m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', head)
        if not m:
            print("skip", svg); continue
        w, h = int(float(m.group(1))), int(float(m.group(2)))
        png = os.path.join(ASSET, "png", "fig%02d.png" % no)
        subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                        "--force-device-scale-factor=2",
                        "--window-size=%d,%d" % (w, h),
                        "--screenshot=" + png.replace("\\", "/"),
                        "file:///" + svg.replace("\\", "/")],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(png) and os.path.getsize(png) > 1000:
            n += 1
            print("png fig%02d  %dx%d" % (no, w * 2, h * 2))
        else:
            print("PNG FAIL", no)
    print("exported PNG:", n)

if __name__ == "__main__":
    build_html()
    export_svg()
    if "--png" in sys.argv:
        only = [int(a) for a in sys.argv[1:] if a.isdigit()]
        export_png(only or None)

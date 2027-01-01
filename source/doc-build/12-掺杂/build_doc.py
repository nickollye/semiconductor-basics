# -*- coding: utf-8 -*-
"""Assemble 12-掺杂.html from parts + inline SVG figures + captions; export assets (svg + 2x png)."""
import os, re, sys, subprocess, glob

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
LESSON = os.path.join(ROOT, "lessons", "12-掺杂")
DOC = os.path.join(LESSON, "12-掺杂.html")
FIGS = os.path.join(HERE, "figs")
ASSET = os.path.join(ROOT, "assets", "12-掺杂")
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

CAPTIONS = {
1: "本征硅几乎绝缘（室温 n = p ≈ 1×10¹⁰ cm⁻³，电阻率 ≈ 2×10⁵ Ω·cm 量级）；掺到 10¹⁸ cm⁻³，电阻率掉到 ≈ 0.02–0.06 Ω·cm。右图按 σ = q(nμₙ + pμₚ) 与经验迁移率绘制（示意），阴影带为固溶度上限 10²⁰–10²¹ cm⁻³。",
2: "同样往硅里送杂质：热扩散（左）靠高温、各向同性（横向 0.8–1× 纵向）、受固溶度限制；离子注入（右）靠电场、准直、只在掩模开口下方形成高斯分布（横向 ≈ 0.3–0.5 ΔRp）。代价是晶格损伤，必须退火。",
3: "一个离子停下来的方式：核阻止（橙，大角度碰撞 + 级联）让它在最后被「一脚下车」，电子阻止（紫，∝√E）一路拖慢它。右下表：B⁺ 30/100 keV 的 Rp 是 114/296 nm，As⁺ 只有 22.6/69.2 nm。",
4: "30 keV、Q = 1×10¹³ cm⁻² 时 B/P/As 的高斯剖面（左）与 Rp–能量曲线（右）。算例（B⁺ 30 keV、Q = 1×10¹⁵ cm⁻²）：Np = 0.4Q/ΔRp = 8.3×10¹⁹ cm⁻³，xj = Rp + ΔRp√(2ln(Np/NB)) = 319 nm。",
5: "一台离子注入机（<b>three.js 3D 渲染</b>）：离子源与气柜 → 引出 → 90° 分析磁铁（留出窗口看束流拐弯）→ 加速管 → 四极透镜 → 静电扫描 → 端站（+ 装片互锁腔 / FOUP / 工艺气柜 / 控制柜）。",
6: "束线剖视（<b>three.js 3D</b>）：BF₃ 源 → 引出 → 90° 磁铁 → 按 r ∝ √(m/q) 分开的 ¹⁰B⁺ / ¹¹B⁺ / ¹²C⁺ / BF₂⁺ 四条轨迹（间距已放大）→ 分辨狭缝只放 ¹¹B⁺ → 加速环 → 晶圆。",
7: "分析磁铁定量：Bρ = 1.442×10⁻⁴·√(M·E)/z。¹¹B⁺ 30 keV、B = 0.25 T → Bρ = 0.0828 T·m → r = 331 mm；¹⁰B⁺ 316、¹²C⁺ 346、BF₂⁺ 698 mm。分辨本领 m/Δm = r/(2Δr)（r = 500 mm、缝半宽 2 mm → 125）。",
8: "剂量是数出来的：Q = I·t/(q·A)。300 mm 晶圆、10 mA、1×10¹⁵ cm⁻² → 11.3 s（物理下限）；束流功率 P = I·E = 600 W 必须靠背面冷却带走。下：三类注入机的能量 × 剂量分区；右：机台的五段流水线。",
9: "端站剖切（<b>three.js 3D</b>）：晶圆坐在 7° 倾斜的吸盘上（+ twist 扭转角躲沟道），束流从左侧注入，旁边是法拉第杯（切进来量束流 → 积分出剂量）和电子淋浴（低能电子中和表面正电荷）。",
10: "硅金刚石晶格（<b>three.js 3D</b>）：左 0° 束流沿 ⟨100⟩ 开放通道直穿（沟道效应，长驱直入 → 深尾）；右 7° 倾角斜着撞上原子列，级联碰撞后停在浅处。",
11: "沟道效应与抑制（SIMS 剖面示意）：0° 有主峰 + 深尾；7° 尾巴缩短但没根除；7° + PAI 得到浅、方、无尾的剖面。右：四招 → 倾斜 7° + 扭转、屏蔽氧化层 10–20 nm、Ge⁺ 预非晶化（30–35 keV、3–4×10¹⁴）、靠损伤自非晶 / 升温。",
12: "RTP 快速热退火腔（<b>three.js 3D</b>，第 13 章可复用）：7 支卤素灯管 + 反射板 → 石英窗 → 300 mm 晶圆（石英托环）→ 背面高温计闭环控温；两侧是工艺气与排气。升温 50–250 ℃/s。",
13: "退火热预算窗口（T–t 图）：炉管 10 min–4 h、RTA soak 5–60 s、spike &lt;1–2 s、MSA / 激光 &lt;1 ms；虚线为 B 的平衡扩散等值线 Ld = √(D·t)（3 / 10 / 100 nm）。右侧：退火三件事 + 固溶度上限（B 4×10²⁰、P 1×10²¹、As ≈3×10²⁰ cm⁻³ @1000 ℃）。",
14: "一颗平面 CMOS 的注入地图：① 阱 ② V<sub>t</sub> 调整 ③ Halo（大倾角）④ LDD / 延伸 ⑤ 源漏重掺 ⑥ 多晶硅栅（+ ⑦ PAI）。右：典型参数表；下：工艺顺序（每次注入各配一张光刻掩模）。",
15: "注入翻车图鉴（8 格剖面：剂量高低、能量高低、角度偏差、沟道深尾、充电损伤、损伤未修复 / EOR）与五件量测链：四探针 Rs → SIMS → SRP / Hall → RBS-c / Raman / TEM → 器件电测。",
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
        head = open(svg, encoding="utf-8").read(1200)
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

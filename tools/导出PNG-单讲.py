# -*- coding: utf-8 -*-
"""只导出 09-光刻 的 PNG（2×）。"""
import glob, os, re, subprocess

BASE = r"D:/workspace/Learning/assets/09-光刻"
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
out = os.path.join(BASE, "png")
os.makedirs(out, exist_ok=True)

n = 0
for svg in sorted(glob.glob(os.path.join(BASE, "fig*.svg"))):
    head = open(svg, encoding="utf-8").read(600)
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', head)
    if not m:
        print("skip", svg)
        continue
    w, h = float(m.group(1)), float(m.group(2))
    name = os.path.basename(svg).replace(".svg", ".png")
    png = os.path.join(out, name)
    subprocess.run([
        EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--force-device-scale-factor=2",
        "--window-size=%d,%d" % (int(w), int(h)),
        "--screenshot=" + png,
        "file:///" + svg.replace("\\", "/"),
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if os.path.exists(png):
        n += 1
print("导出 PNG：", n)

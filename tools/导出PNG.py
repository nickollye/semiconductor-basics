# -*- coding: utf-8 -*-
"""把各讲 assets/<讲>/figNN.svg 批量导出为 2 倍分辨率 PNG（视频剪辑用）。

尺寸从每个 svg 的 viewBox 自动读取，不用手写高度表。
用法：python 工具/导出PNG.py
"""
import glob
import os
import re
import subprocess

ROOT = r"D:/workspace/Learning"
ASSETS = os.path.join(ROOT, "assets")
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

n_ok = 0
for d in sorted(glob.glob(os.path.join(ASSETS, "*"))):
    if not os.path.isdir(d) or os.path.basename(d) == "品牌":
        continue
    svgs = sorted(glob.glob(os.path.join(d, "fig*.svg")))
    if not svgs:
        continue
    out = os.path.join(d, "png")
    os.makedirs(out, exist_ok=True)

    for svg in svgs:
        head = open(svg, encoding="utf-8").read(600)
        m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', head)
        if not m:
            print("skip (no viewBox):", svg)
            continue
        w, h = float(m.group(1)), float(m.group(2))
        png = os.path.join(out, os.path.basename(svg).replace(".svg", ".png"))
        subprocess.run([
            EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            "--force-device-scale-factor=2",
            f"--window-size={int(w)},{int(h)}",
            f"--screenshot={png}",
            "file:///" + svg.replace("\\", "/"),
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(png):
            n_ok += 1

print("导出 PNG：", n_ok, "张")

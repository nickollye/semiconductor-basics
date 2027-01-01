#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 _build/figNN.svg 渲染成 1:1 预览图，便于逐张核查。"""
import re, sys, os, subprocess

ROOT = r"D:/workspace/Learning/lessons/09-光刻/_build"
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

for a in sys.argv[1:]:
    no = int(a)
    svg = os.path.join(ROOT, "fig%02d.svg" % no)
    s = open(svg, encoding="utf-8").read()
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s[:500])
    w, h = int(float(m.group(1))), int(float(m.group(2)))
    png = os.path.join(ROOT, "_p%02d.png" % no)
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--window-size=%d,%d" % (w, h),
                    "--screenshot=" + png.replace("\\", "/"),
                    "file:///" + svg.replace("\\", "/")],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(no, w, h)

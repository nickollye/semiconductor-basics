#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""按 13 图清单逐张渲染 + 注入（每次只用 _build/figNN.svg -> html + assets）。"""
import re, sys, os, subprocess

ROOT = r"D:/workspace/Learning"
DOC = ROOT + "/lessons/09-光刻/09-光刻.html"
ASSET = ROOT + "/assets/09-光刻"
BUILD = ROOT + "/lessons/09-光刻/_build"
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"


def inject(fig_no, svg_text):
    h = open(DOC, encoding="utf-8").read()
    svgs = list(re.finditer(r"<svg\b[\s\S]*?</svg>", h))
    if fig_no < 1 or fig_no > len(svgs):
        raise SystemExit("fig no out of range")
    m = svgs[fig_no - 1]
    h = h[:m.start()] + svg_text + h[m.end():]
    open(DOC, "w", encoding="utf-8").write(h)
    p = os.path.join(ASSET, "fig%02d.svg" % fig_no)
    open(p, "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n' + svg_text)
    # 同步 PNG（2x）
    w, hh = extract_vb(svg_text)
    png = os.path.join(ASSET, "png", "fig%02d.png" % fig_no)
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=2",
                    "--window-size=%d,%d" % (w, hh),
                    "--screenshot=" + png.replace("\\", "/"),
                    "file:///" + p.replace("\\", "/")],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("fig%02d  svg %d chars  %dx%d" % (fig_no, len(svg_text), w, hh))


def extract_vb(s):
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s[:400])
    if not m:
        return 900, 500
    return float(m.group(1)), float(m.group(2))


if __name__ == "__main__":
    if len(sys.argv) >= 2:
        for a in sys.argv[1:]:
            no = int(a)
            inject(no, open(os.path.join(BUILD, "fig%02d.svg" % no), encoding="utf-8").read().strip())
    else:
        for f in sorted(os.listdir(BUILD)):
            m = re.match(r"fig(\d+)\.svg$", f)
            if m:
                no = int(m.group(1))
                inject(no, open(os.path.join(BUILD, f), encoding="utf-8").read().strip())

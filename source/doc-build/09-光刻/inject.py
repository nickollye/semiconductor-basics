#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 _build 下的 figNN.svg 注入 09-光刻.html 并同步导出 assets。"""
import re, sys, os, subprocess

ROOT = r"D:/workspace/Learning"
DOC = ROOT + "/lessons/09-光刻/09-光刻.html"
ASSET = ROOT + "/assets/09-光刻"


def inject(fig_no, svg_text):
    """fig_no: 1..13，按文档中第几个 <svg> 定位"""
    h = open(DOC, encoding="utf-8").read()
    svgs = list(re.finditer(r"<svg\b[\s\S]*?</svg>", h))
    if fig_no < 1 or fig_no > len(svgs):
        raise SystemExit("fig no out of range")
    m = svgs[fig_no - 1]
    h = h[:m.start()] + svg_text + h[m.end():]
    open(DOC, "w", encoding="utf-8").write(h)
    # 同步 assets
    p = os.path.join(ASSET, "fig%02d.svg" % fig_no)
    open(p, "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n' + svg_text)
    print("injected fig%02d  (%d chars)" % (fig_no, len(svg_text)))


if __name__ == "__main__":
    no = int(sys.argv[1])
    src = sys.argv[2] if len(sys.argv) > 2 else ROOT + "/lessons/09-光刻/_build/fig%02d.svg" % no
    inject(no, open(src, encoding="utf-8").read().strip())

# -*- coding: utf-8 -*-
"""从各讲知识文档中提取全部内联 SVG，按讲分目录存为独立素材。

输出：assets/<讲号-讲名>/figNN.svg
用法：python 工具/导出SVG.py
"""
import re
import os
import glob

ROOT = r"D:/workspace/Learning"
LESSONS = os.path.join(ROOT, "lessons")
ASSETS = os.path.join(ROOT, "assets")

total = 0
for doc in sorted(glob.glob(os.path.join(LESSONS, "*", "*.html"))):
    lesson = os.path.basename(os.path.dirname(doc))
    out = os.path.join(ASSETS, lesson)
    os.makedirs(out, exist_ok=True)

    html = open(doc, encoding="utf-8").read()
    svgs = re.findall(r"<svg\b[\s\S]*?</svg>", html)
    caps = re.findall(r"<b>图 (\d+)</b>", html)
    print(f"{lesson}: {len(svgs)} 张图，{len(caps)} 条图注")
    if len(svgs) != len(caps):
        print("  ⚠ 图数与图注数不一致，检查是否有图缺图注")

    for i, s in enumerate(svgs, 1):
        if "xmlns=" not in s:
            s = s.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
        p = os.path.join(out, f"fig{i:02d}.svg")
        with open(p, "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n' + s)
    total += len(svgs)
    print(f"  -> {out}")

print("合计导出", total, "张")

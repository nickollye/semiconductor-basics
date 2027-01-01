# -*- coding: utf-8 -*-
"""把 _build/figs/figNN.svg 渲染成 1:1 PNG 供逐张检查；也生成拼图 contact.png"""
import re, sys, os, subprocess, glob
ROOT = os.path.dirname(os.path.abspath(__file__))
FIGS = os.path.join(ROOT, "figs")
OUT = os.path.join(ROOT, "_preview")
os.makedirs(OUT, exist_ok=True)
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"

def render(svg_path, png_path, scale=1.0):
    s = open(svg_path, encoding="utf-8").read()
    m = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', s[:600])
    w, h = float(m.group(1)), float(m.group(2))
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--force-device-scale-factor=%s" % scale,
                    "--window-size=%d,%d" % (int(w), int(h)),
                    "--screenshot=" + png_path.replace("\\", "/"),
                    "file:///" + svg_path.replace("\\", "/")],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return int(w), int(h)

if __name__ == "__main__":
    args = sys.argv[1:]
    names = sorted(glob.glob(os.path.join(FIGS, "fig*.svg")))
    if args:
        names = [n for n in names if any(os.path.basename(n).startswith("fig" + a.zfill(2)) for a in args)]
    for svg in names:
        base = os.path.basename(svg).replace(".svg", "")
        png = os.path.join(OUT, base + ".png")
        w, h = render(svg, png)
        print(base, w, h, os.path.exists(png))

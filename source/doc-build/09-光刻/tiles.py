# -*- coding: utf-8 -*-
"""把一张 PNG 切成 3x3 的放大块，逐块看细节是否有错位/压字。"""
import sys
from PIL import Image
import os

name = sys.argv[1]
cols = int(sys.argv[2]) if len(sys.argv) > 2 else 3
im = Image.open(name)
W, H = im.size
cw, ch = W // cols, H // cols
base = os.path.splitext(name)[0]
for r in range(cols):
    for c in range(cols):
        box = (c * cw, r * ch, min((c + 1) * cw, W), min((r + 1) * ch, H))
        tile = im.crop(box)
        tile = tile.resize((tile.width * 2, tile.height * 2), Image.LANCZOS)
        out = "%s_q%d%d.png" % (base, r, c)
        tile.save(out)
print("ok", W, H, cw, ch)

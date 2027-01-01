#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""等距图生成辅助：把 (x,y,z) 三维坐标投影到屏幕，输出立方体/板块的 SVG 面。"""
import math

COS, SIN = 0.8660254, 0.5

class Iso:
    def __init__(self, ox, oy, s=1.0):
        self.ox, self.oy, self.s = ox, oy, s

    def p(self, x, y, z=0):
        return (self.ox + (x - y) * COS * self.s,
                self.oy + (x + y) * SIN * self.s - z * self.s)

    def poly(self, pts, fill, stroke="none", sw=1.2, extra=""):
        s = " ".join("%.1f,%.1f" % self.p(*q) for q in pts)
        return '<polygon points="%s" fill="%s" stroke="%s" stroke-width="%s" %s/>' % (s, fill, stroke, sw, extra)

    def box(self, x, y, z, w, d, h, top, left, right, stroke="#6b7a8d", sw=1.2, extra=""):
        """top: 顶面颜色, left: y+d 面, right: x+w 面"""
        out = []
        # right face (x+w)
        out.append(self.poly([(x + w, y, z), (x + w, y + d, z), (x + w, y + d, z + h), (x + w, y, z + h)], right, stroke, sw, extra))
        # left face (y+d)
        out.append(self.poly([(x + w, y + d, z), (x, y + d, z), (x, y + d, z + h), (x + w, y + d, z + h)], left, stroke, sw, extra))
        # top
        out.append(self.poly([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], top, stroke, sw, extra))
        return "".join(out)

    def line(self, a, b, stroke, sw=1.5, extra=""):
        p1, p2 = self.p(*a), self.p(*b)
        return '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="%s" %s/>' % (p1[0], p1[1], p2[0], p2[1], stroke, sw, extra)

    def cyl(self, cx, cy, z, r, h, top, side, stroke="#6b7a8d", sw=1.2):
        """竖直圆柱（简单画法：侧面用两段椭圆柱体 + 顶椭圆的近似椭圆）"""
        out = []
        # 侧面
        out.append(self.poly([(cx + r, cy, z), (cx, cy + r, z), (cx, cy + r, z + h), (cx + r, cy, z + h)], side, stroke, sw))
        out.append(self.poly([(cx, cy + r, z), (cx - r, cy, z), (cx - r, cy, z + h), (cx, cy + r, z + h)], side, stroke, sw))
        # 顶椭圆：用路径
        p0 = self.p(cx + r, cy, z + h)
        # 椭圆：水平圆在等距投影下是长短轴 1.414r 与 0.816r 的椭圆，倾斜 0°
        rx = 1.2247 * r * self.s
        ry = 0.7071 * r * self.s
        out.append('<ellipse cx="%.1f" cy="%.1f" rx="%.1f" ry="%.1f" fill="%s" stroke="%s" stroke-width="%s"/>' % (p0[0], p0[1], rx, ry, top, stroke, sw))
        return "".join(out)

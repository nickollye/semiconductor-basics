# -*- coding: utf-8 -*-
"""Tiny SVG kit for chapter 10 etch figures (no external deps)."""
import math

FONT = "'Microsoft YaHei','PingFang SC','Noto Sans CJK SC',sans-serif"

def esc(s):
    return (str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
            .replace('"', '&quot;'))

def svg_open(w, h, extra=""):
    return (f'<svg viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg" '
            f'font-family="{FONT}" {extra}>\n')

def bg(w, h, c1="#f7fafd", c2="#eef3f9", gid="bg"):
    return (f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0%" stop-color="{c1}"/><stop offset="100%" stop-color="{c2}"/>'
            f'</linearGradient></defs>\n'
            f'<rect x="0" y="0" width="{w}" height="{h}" fill="url(#{gid})"/>\n')

def T(x, y, s, size=12, fill="#1e293b", anchor="start", weight="normal", extra=""):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" '
            f'text-anchor="{anchor}" font-weight="{weight}" {extra}>{esc(s)}</text>\n')

def R(x, y, w, h, fill="none", stroke="none", sw=1, rx=0, extra=""):
    r = f' rx="{rx}"' if rx else ""
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{sw}"{r} {extra}/>\n')

def L(x1, y1, x2, y2, stroke="#64748b", sw=1.5, extra=""):
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" '
            f'stroke-width="{sw}" {extra}/>\n')

def P(d, fill="none", stroke="#64748b", sw=1.5, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>\n'

def C(cx, cy, r, fill="none", stroke="none", sw=1, extra=""):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>\n'

def marker(mid, color="#64748b", size=8):
    # notched arrow, tip extends 6px past path end (refX=2)
    return (f'<marker id="{mid}" markerWidth="{size}" markerHeight="{size}" refX="2" refY="{size/2}" '
            f'orient="auto" markerUnits="userSpaceOnUse">'
            f'<path d="M0,0 L{size},{size/2} L0,{size} L2,{size/2} z" fill="{color}"/></marker>\n')

def arrow_defs(colors):
    out = []
    for name, col in colors.items():
        out.append(marker("ar-" + name, col))
    return "<defs>" + "".join(out) + "</defs>\n"

def arrow(x1, y1, x2, y2, col="#64748b", sw=1.6, name="g", dash=None):
    # assume marker ar-<name> defined; shrink end by 8px (tip extends 6)
    dx, dy = x2 - x1, y2 - y1
    d = math.hypot(dx, dy) or 1
    ex, ey = x2 - dx / d * 8, y2 - dy / d * 8
    da = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="{col}" '
            f'stroke-width="{sw}" stroke-linecap="round"{da} marker-end="url(#ar-{name})"/>\n')

def arrow_path(d, col="#64748b", sw=1.6, name="g", dash=None):
    da = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" '
            f'stroke-linecap="round"{da} marker-end="url(#ar-{name})"/>\n')

def chip(x, y, w, h, text, fill="#ffffff", stroke="#cbd5e1", tc="#1e293b", size=12, weight="normal", rx=7, extra=""):
    """A label chip; text left aligned with 10px padding (or centered if anchor h passed separately)."""
    return (R(x, y, w, h, fill, stroke, 1, rx, extra) +
            T(x + w / 2, y + h / 2 + size * 0.35, text, size, tc, "middle", weight))

def layer(x, y, w, h, fill, stroke="#8fa0b4", sw=1, extra=""):
    return R(x, y, w, h, fill, stroke, sw, 0, extra)

def wrap_cn(s, n):
    return [s[i:i+n] for i in range(0, len(s), n)]

# ---- common gradients / textures ----
def defs_common(prefix):
    return f'''<defs>
  <linearGradient id="{prefix}si" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#8f9eb4"/><stop offset="100%" stop-color="#526078"/>
  </linearGradient>
  <linearGradient id="{prefix}ox" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#a9c8e8"/><stop offset="100%" stop-color="#7ea6d4"/>
  </linearGradient>
  <linearGradient id="{prefix}pr" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#f0c98a"/><stop offset="100%" stop-color="#d79a4e"/>
  </linearGradient>
  <linearGradient id="{prefix}pl" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#b7a8f0" stop-opacity=".55"/><stop offset="100%" stop-color="#8a7cd8" stop-opacity=".28"/>
  </linearGradient>
  <filter id="{prefix}sh" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#22304a" flood-opacity=".14"/>
  </filter>
</defs>
'''

def wafer_stack(x, y, w, si_h=60, ox_h=40, pr_h=26, bars=None, ox_fill=None, prefix="f", labels=True, ox_cuts=None):
    """Draw Si substrate + oxide + resist bars. Returns svg string.
    bars: list of (x0, x1) relative 0..1 spans for resist.
    ox_cuts: list of (x0, x1, depth_frac) spans where oxide is removed from top.
    """
    out = []
    y_si = y
    y_ox = y - ox_h
    y_pr = y_ox - pr_h
    out.append(layer(x, y_si, w, si_h, f"url(#{prefix}si)", "#55637a"))
    out.append(layer(x, y_ox, w, ox_h, ox_fill or f"url(#{prefix}ox)", "#5b85b5"))
    if ox_cuts:
        for (a, b, df) in ox_cuts:
            cx0 = x + w * a; cw = w * (b - a); ch = ox_h * df
            out.append(R(cx0, y_ox, cw, ch, "#eef3f9", "#5b85b5", 1))
    if bars:
        for (a, b) in bars:
            out.append(R(x + w * a, y_pr, w * (b - a), pr_h, f"url(#{prefix}pr)", "#b97a2f", 1, 2))
    return "".join(out), y_pr, y_ox, y_si

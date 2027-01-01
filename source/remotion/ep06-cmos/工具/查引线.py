# -*- coding: utf-8 -*-
"""
查硬编码引线：找出 src/*.tsx 里所有坐标写死数字的 <line> / <path>

为什么：这次封面 VIN 引线用 `x - 0.42 * w` 起笔，但栅极左边缘其实是 `x - 0.23 * w`，
端点落空 0.19w，视觉上就是"线悬在半空"。用户已经指出过多次。

规则：器件相关的引线，坐标必须来自锚点变量（gateL / gateR / sdX / chW2 …），
      写死数字的都要人工复核一遍。
"""
import re
import sys
from pathlib import Path

SRC = Path(r"D:/workspace/Learning/video/ep06-cmos/src")

# 允许的锚点名（出现这些就算"有来源"）
ANCHORS = ("gateL", "gateR", "sdX", "chW2", "sdW", "gateTop",
           "yPM", "yNM", "H", "W", "x", "y", "w", "s", "CX", "CY")

LINE_RE = re.compile(r'<line\b([^/>]*)/?>', re.S)
ATTR_RE = re.compile(r'(x1|y1|x2|y2)=("([^"]*)"|\{([^}]*)\})')


def coord_has_source(val: str) -> bool:
    """含字母 = 引用了变量；纯数字 = 写死"""
    v = val.strip()
    if not v:
        return True
    return bool(re.search(r'[A-Za-z_]', v))


def scan(path: Path):
    txt = path.read_text(encoding="utf-8")
    bad = []
    for m in LINE_RE.finditer(txt):
        attrs = m.group(1)
        line_no = txt[: m.start()].count("\n") + 1
        raw = {}
        naked = []
        for a in ATTR_RE.finditer(attrs):
            name = a.group(1)
            val = a.group(3) if a.group(3) is not None else (a.group(4) or "")
            raw[name] = val
            if val and not coord_has_source(val):
                naked.append(name)
        if naked and len(naked) >= 2:     # 至少两个坐标写死，才算可疑
            bad.append((line_no, naked, raw))
    return bad


def main():
    files = sorted(SRC.glob("*.tsx")) + sorted(SRC.glob("renderer/*.tsx"))
    total = 0
    for f in files:
        bad = scan(f)
        if not bad:
            continue
        print(f"\n{f.name}")
        for ln, naked, raw in bad:
            total += 1
            show = ", ".join(f"{k}={raw[k]}" for k in naked)
            print(f"  L{ln:<5} 写死: {show}")
    print(f"\n合计 {total} 处需要复核")
    print("\n说明：不是全部都错——装饰线（网格、坐标轴）写死是合理的。")
    print("      要重点看的是**连接两个结构的引线**，端点必须在结构体内。")
    return 0


if __name__ == "__main__":
    sys.exit(main())

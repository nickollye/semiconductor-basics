# -*- coding: utf-8 -*-
"""
Device 几何自检 —— 防止"宽度算成负数"这类不报错但画面崩坏的问题。

背景：v9 版里 3 栅模型的源漏宽算出 -0.238，Three.js 把负宽度渲染成锯齿碎块，
      不报错，静帧看起来像"绿色装饰块"，六幕、55 秒都废了。
      这个脚本在渲染前把所有几何量复算一遍，任何非法值直接拦下。
"""
import sys

# 与 device.tsx 保持一致（改代码时同步改这里）
SUB_W = 7.00
GATE_W = 1.05
GATE_H = 0.60
SPACER_W = 0.12
DEPTH = 1.90

def check(gates: int):
    errs, warns = [], []
    gate_spacing = SUB_W / max(gates, 1)
    seg = gate_spacing * 0.92
    gW = GATE_W if gates <= 1 else min(GATE_W, gate_spacing * 0.46)
    sdW = max(0.14, seg / 2 - gW / 2 - SPACER_W - 0.04)

    # ① 源漏宽必须为正且够宽
    if sdW <= 0.05:
        errs.append(f"源漏宽 {sdW:.3f} 太小（<=0.05），会渲染成碎块")
    elif sdW < 0.20:
        warns.append(f"源漏宽 {sdW:.3f} 偏窄（<0.20），视觉上会像小疙瘩")

    # ② 栅极 + 两侧侧墙必须放得进器件区
    need = gW + 2 * SPACER_W
    if need >= seg:
        errs.append(f"栅极+侧墙 {need:.3f} >= 器件区 {seg:.3f}，会超出边界")

    # ③ 相邻栅极不能重叠
    if gates > 1:
        gap = gate_spacing - gW
        if gap < 2 * SPACER_W:
            errs.append(f"栅极间隙 {gap:.3f} < 两侧墙 {2*SPACER_W:.3f}，栅极重叠")

    # ④ 栅极不能贴到衬底边缘
    edge = 0
    if gates > 1:
        edge = gate_spacing / 2 - gW / 2
    else:
        edge = SUB_W / 2 - gW / 2
    if edge < SPACER_W + sdW:
        warns.append(f"栅极边缘余量 {edge:.3f} < 侧墙+源漏 {SPACER_W + sdW:.3f}")

    return errs, warns, dict(gate_spacing=gate_spacing, seg=seg, gW=gW, sdW=sdW, edge=edge)

def main():
    print(f"SUB_W={SUB_W} GATE_W={GATE_W} SPACER_W={SPACER_W}\n")
    bad = 0
    for g in [1, 2, 3, 4]:
        errs, warns, v = check(g)
        status = "OK " if not errs else "FAIL"
        print(f"[{status}] gates={g}: 器件区={v['seg']:.3f} 栅宽={v['gW']:.3f} "
              f"源漏宽={v['sdW']:.3f} 边缘={v['edge']:.3f}")
        for e in errs:
            print(f"        ✗ {e}"); bad += 1
        for w in warns:
            print(f"        ⚠ {w}")
    print()
    if bad:
        print(f"共 {bad} 条错误 —— 不要渲染")
        sys.exit(1)
    print("几何全部合法")

if __name__ == "__main__":
    main()

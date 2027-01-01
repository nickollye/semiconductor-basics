# -*- coding: utf-8 -*-
"""
配音脚本·多音字自查

用法：
    python 工具/多音字自查.py video/ep05-mos/script.json
    python 工具/多音字自查.py --dir video    # 扫所有 script.json

为什么需要这个：
    只按「词」替换会漏。比如「栅极」改了，但「栅压」「绝缘栅」还留着，
    TTS 一样读错。必须按「字」扫全文，逐句判断。

输出：
    每个多音字按出现次数排序，列出所有含该字的句子（含 t 和 d 字段对比），
    并给出建议的 t 写法。
"""
import json
import os
import re
import sys

# ============================================================
# 多音字表：字 -> (TTS 写法, 说明, 需要报警的词, 例外说明)
# 只有命中「需要报警的词」才提示 —— 避免「和」「为」这种大面积误报
# ============================================================
POLY = {
    # —— 高风险：TTS 确定会读错，必须替换 ——
    "栅": ("山", "栅极 / 栅压 / 栅氧 / 绝缘栅 / 栅长 一律 shān（TTS 会读成 zhà）",
           ["栅极", "栅压", "栅氧", "绝缘栅", "栅长", "栅和", "栅介质", "栅线"],
           "只有「栅栏」读 zhà", True),

    "重": ("众", "重掺杂 / 重掺 / 载重 读 zhòng（TTS 倾向读 chóng）",
           ["重掺杂", "重掺", "载重", "重掺硅"],
           "重复、重叠、重写读 chóng", True),

    "模": ("mu", "模板 / 模样 / 模具 读 mú（TTS 会读成 mó）",
           ["模板", "模样", "模具", "模子"],
           "模型、模式、模拟读 mó", True),

    "曝": ("报", "曝光 读 bào（TTS 会读成 pù）",
           ["曝光", "曝光量", "曝光机"],
           "一曝十寒读 pù", True),

    "薄": ("宝", "薄膜 / 薄层 口语读 báo（TTS 倾向读 bó）",
           ["薄膜", "薄层", "薄薄", "很薄", "薄氧"],
           "单薄、刻薄读 bó；不确定就换成「很薄的一层」", True),

    # —— 中风险：随语境变化，需人工确认 ——
    "转": ("赚", "旋转 / 转动 读 zhuàn",
           ["旋转", "转动", "转盘", "转速"],
           "转移、转换、转变读 zhuǎn", False),

    "长": ("常", "栅长 / 波长 / 长度 读 cháng",
           ["栅长", "波长", "长度", "长沟道"],
           "生长、长大、增长读 zhǎng", False),

    "量": ("亮", "剂量 / 能量 / 通量 / 良率 读 liàng",
           ["剂量", "能量", "通量", "流量", "良率", "质量"],
           "测量、量测读 liáng", False),

    "调": ("条", "调制 / 调节 / 调谐 读 tiáo",
           ["调制", "调节", "调谐", "调整"],
           "调查、声调读 diào", False),

    "率": ("律", "效率 / 速率 / 良率 读 lǜ",
           ["效率", "速率", "良率", "概率", "比率"],
           "率领读 shuài", False),

    "系": ("细", "晶系 / 体系 / 系统 读 xì",
           ["晶系", "体系", "系统"],
           "系鞋带读 jì", False),
}

# 英文缩写 / 化学式的读法
ABBR = {
    "CMOS": "西莫斯",
    "MOSFET": "莫斯费特",
    "DRAM": "迪拉姆",
    "SRAM": "艾斯瑞姆",
    "BJT": "比杰提",
    "NMOS": "恩莫斯",
    "PMOS": "批莫斯",
    "IGBT": "艾吉比提",
    "EUV": "伊尤维",
    "CVD": "西维迪",
    "PVD": "批维迪",
    "ALD": "艾艾尔迪",
    "CMP": "西艾姆批",
    "RIE": "阿尔艾伊",
    "KOH": "氢氧化钾",
    "SiO2": "二氧化硅",
    "SiGe": "硅锗",
    "HfO2": "二氧化铪",
}


def scan_one(path):
    with open(path, encoding="utf-8") as fp:
        data = json.load(fp)

    hits = {}  # 字 -> [(key, t, d)]
    for sec in data.get("sections", []):
        for line in sec.get("lines", []):
            t = line.get("t", "")
            d = line.get("d", t)
            for ch, (_, _, triggers, _, _) in POLY.items():
                if any(w in t for w in triggers):
                    hits.setdefault(ch, []).append((line.get("key", "?"), t, d))

    print(f"\n{'='*70}")
    print(f"  文件：{path}")
    print(f"  幕数：{len(data.get('sections', []))}　语速：{data.get('rate')}　间隔：{data.get('gap')}")
    print(f"{'='*70}")

    if not hits:
        print("  ✓ 未发现多音字残留")
    else:
        total = sum(len(v) for v in hits.values())
        print(f"  ⚠ 发现 {total} 句含多音字（{len(hits)} 种字）\n")
        hardn = sum(1 for ch in hits if POLY[ch][4])
        print(f"  其中「必须改」{hardn} 种字，「需确认」{len(hits)-hardn} 种\n")
        for ch, rows in sorted(hits.items(), key=lambda x: (not POLY[x[0]][4], -len(x[1]))):
            repl, note, triggers, exc, hard = POLY[ch]
            flag = "必须改" if hard else "需确认"
            print(f"  【{ch}】{len(rows)} 句　[{flag}]　→ t 应写「{repl}」")
            print(f"    {note}")
            print(f"    触发词：{'、'.join(triggers)}")
            print(f"    例外：{exc}")
            for key, t, d in rows[:6]:
                mark = " ✗" if t == d else ""
                print(f"      [{key}] t={t[:52]}{mark}")
            if len(rows) > 6:
                print(f"      ... 还有 {len(rows)-6} 句")
            print()

    # 英文缩写检查
    abbr_hits = []
    for sec in data.get("sections", []):
        for line in sec.get("lines", []):
            t = line.get("t", "")
            for ab, read in ABBR.items():
                if ab in t:
                    abbr_hits.append((line.get("key", "?"), ab, read, t))
    if abbr_hits:
        print(f"  ⚠ 英文缩写 {len(abbr_hits)} 处仍在 t 字段里（应改成读音）：")
        for key, ab, read, t in abbr_hits[:8]:
            print(f"      [{key}] {ab} → 应写「{read}」")
        if len(abbr_hits) > 8:
            print(f"      ... 还有 {len(abbr_hits)-8} 处")
    else:
        print("  ✓ 英文缩写已全部转写")
    print()


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        return
    if args[0] == "--dir":
        root = args[1] if len(args) > 1 else "video"
        found = []
        for dirpath, _, files in os.walk(root):
            if "script.json" in files:
                found.append(os.path.join(dirpath, "script.json"))
        for f in sorted(found):
            scan_one(f)
    else:
        for f in args:
            scan_one(f)


if __name__ == "__main__":
    main()

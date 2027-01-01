# -*- coding: utf-8 -*-
"""用 edge-tts 测同一术语的多种写法，看哪种读得准。"""
import asyncio, os, edge_tts

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ptest")
os.makedirs(OUT, exist_ok=True)

CASES = [
    ("passdown-A", "这单子叫 pass down", "zh-CN-YunxiNeural"),
    ("passdown-B", "这单子叫 passdown",  "zh-CN-YunxiNeural"),
    ("passdown-C", "这单子叫帕斯当",     "zh-CN-YunxiNeural"),
    ("qual-A",     "要先 qual 才能放货", "zh-CN-YunxiNeural"),
    ("qual-B",     "要先考才能放货",     "zh-CN-YunxiNeural"),
    ("overlay-A",  "先看 overlay 对不对","zh-CN-YunxiNeural"),
    ("overlay-B",  "先看欧佛类对不对",   "zh-CN-YunxiNeural"),
    ("wafer-A",    "这片 wafer 有问题",  "zh-CN-YunxiNeural"),
    ("wafer-B",    "这片威佛有问题",     "zh-CN-YunxiNeural"),
    ("lot-A",      "这个 lot 先压着",    "zh-CN-YunxiNeural"),
    ("lot-B",      "这个老特先压着",     "zh-CN-YunxiNeural"),
    ("scanner-A",  "这台 scanner 刚修好","zh-CN-YunxiNeural"),
    ("MRB-A",      "要开 MRB 吗",        "zh-CN-YunxiNeural"),
    ("WAT-A",      "我拉 WAT 看电性",    "zh-CN-YunxiNeural"),
    # 对比音色：云健更稳、晓辰更年轻
    ("voice-yunxi",  "这批货先 hold 住，等 PIE 判完再说。", "zh-CN-YunxiNeural"),
    ("voice-yunjian","这批货先 hold 住，等 PIE 判完再说。", "zh-CN-YunjianNeural"),
    ("voice-xiaoxiao","这批货先 hold 住，等 PIE 判完再说。","zh-CN-XiaoxiaoNeural"),
]

async def main():
    for tag, text, voice in CASES:
        mp3 = os.path.join(OUT, f"{tag}.mp3")
        c = edge_tts.Communicate(text, voice, rate="+12%")
        await c.save(mp3)
        print("ok", tag, flush=True)

asyncio.run(main())
print("DONE")

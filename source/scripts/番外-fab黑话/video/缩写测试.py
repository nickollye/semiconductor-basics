# -*- coding: utf-8 -*-
import asyncio, os, edge_tts
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ptest")
os.makedirs(OUT, exist_ok=True)

# 缩写类：默认会被当单词读，要强制拼字母
CASES = [
    ("PIE-1", "等 P I E 判完再说", "zh-CN-YunxiNeural"),
    ("PIE-2", "等 P-I-E 判完再说", "zh-CN-YunxiNeural"),
    ("PIE-3", "等屁艾一判完再说",   "zh-CN-YunxiNeural"),
    ("CMP-1", "这层 C M P 磨平了", "zh-CN-YunxiNeural"),
    ("CMP-2", "这层 CMP 磨平了",   "zh-CN-YunxiNeural"),
    ("CMP-3", "这层西艾姆屁磨平了","zh-CN-YunxiNeural"),
    ("WAT-1", "我拉 W A T 看电性","zh-CN-YunxiNeural"),
    ("WAT-2", "我拉 WAT 看电性",  "zh-CN-YunxiNeural"),
    ("EE-1",  "找 E E 修机台",    "zh-CN-YunxiNeural"),
    ("EE-2",  "找 EE 修机台",     "zh-CN-YunxiNeural"),
    ("RTA-1", "做 R T A 退火",    "zh-CN-YunxiNeural"),
    ("RTA-2", "做 RTA 退火",      "zh-CN-YunxiNeural"),
]

async def main():
    for tag, text, voice in CASES:
        await edge_tts.Communicate(text, voice, rate="+12%").save(
            os.path.join(OUT, f"{tag}.mp3"))
        print("ok", tag, flush=True)

asyncio.run(main())

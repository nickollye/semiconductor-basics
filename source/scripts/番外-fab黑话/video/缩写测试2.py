import asyncio, os, edge_tts
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ptest")
CASES = [
    ("EE-a", "找伊伊修机台",     "zh-CN-YunxiNeural"),
    ("EE-b", "找 E 伊修机台",    "zh-CN-YunxiNeural"),
    ("PE-a", "屁伊说这批要压",   "zh-CN-YunxiNeural"),
    ("PE-b", "P 伊说这批要压",   "zh-CN-YunxiNeural"),
    ("OP-a", "欧屁在跑货",       "zh-CN-YunxiNeural"),
    ("OP-b", "O 屁在跑货",       "zh-CN-YunxiNeural"),
    ("PIE-a","屁艾伊判这批货",   "zh-CN-YunxiNeural"),
    ("PIE-b","P 艾 伊 判这批货", "zh-CN-YunxiNeural"),
]
async def main():
    for tag, text, voice in CASES:
        await edge_tts.Communicate(text, voice, rate="+12%").save(os.path.join(OUT, f"{tag}.mp3"))
        print("ok", tag)
asyncio.run(main())

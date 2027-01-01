# -*- coding: utf-8 -*-
"""
生成《1.1 三种固体》抖音视频的配音与字幕时间轴。

产出：
  audio/s01.mp3 … s08.mp3   逐句配音
  audio/voice.mp3           拼接后的整段配音（含句间停顿）
  audio/cues.json           每句起止时间（秒），供 Remotion 同步字幕
"""
import asyncio
import json
import os
import subprocess

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
FFMPEG = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffmpeg.exe"
FFPROBE = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffprobe.exe"

VOICE = "zh-CN-YunxiNeural"
RATE = "+8%"
GAP = 0.30  # 句间停顿（秒）

LINES = [
    "芯片，为什么非得是单晶？",
    "先看一个数字：每一立方厘米的硅，有五万亿亿个原子。它们不是随便堆的，而是排成一个从这头到那头，都不乱的队形。",
    "这种固体，叫单晶。整块只有一个取向，长程有序。",
    "如果分成很多小块、各自排整齐，那是多晶；完全挤成一团、没有队形，就是非晶。",
    "为什么器件非要单晶？因为只有周期性完整，电子的波才能在晶格里通行无阻，我们才画得出能带图。",
    "晶格一旦被打断，能带的图景就局部失效，多出漏电通道和复合中心。",
    "所以，器件层用单晶，绝缘层反而要用非晶。二氧化硅没有晶界，才不漏电。",
    "下一集，我们把原子排队的规则数一遍：十四种布拉维格子。",
]


def dur(path: str) -> float:
    out = subprocess.run(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


async def synth() -> None:
    for i, line in enumerate(LINES, 1):
        p = os.path.join(AUDIO, f"s{i:02d}.mp3")
        comm = edge_tts.Communicate(line, VOICE, rate=RATE)
        await comm.save(p)
        print(f"s{i:02d}  {dur(p):5.2f}s  {line[:16]}…")


def build() -> None:
    # 静音段
    gap = os.path.join(AUDIO, "_gap.mp3")
    subprocess.run([FFMPEG, "-y", "-f", "lavfi", "-i",
                    "anullsrc=r=24000:cl=mono", "-t", str(GAP),
                    "-c:a", "libmp3lame", "-b:a", "48k", gap],
                   capture_output=True, check=True)

    parts, cues, t = [], [], 0.0
    for i, line in enumerate(LINES, 1):
        p = os.path.join(AUDIO, f"s{i:02d}.mp3")
        d = dur(p)
        cues.append({"i": i, "text": line, "start": round(t, 3), "end": round(t + d, 3)})
        parts.append(p)
        t += d
        if i < len(LINES):
            parts.append(gap)
            t += GAP

    lst = os.path.join(AUDIO, "_list.txt")
    with open(lst, "w", encoding="utf-8") as f:
        for p in parts:
            f.write("file '" + p.replace("\\", "/") + "'\n")

    voice = os.path.join(AUDIO, "voice.mp3")
    subprocess.run([FFMPEG, "-y", "-f", "concat", "-safe", "0",
                    "-i", lst, "-c", "copy", voice],
                   capture_output=True, check=True)

    total = dur(voice)
    with open(os.path.join(AUDIO, "cues.json"), "w", encoding="utf-8") as f:
        json.dump({"total": round(total, 3), "voice": VOICE, "lines": cues},
                  f, ensure_ascii=False, indent=2)

    print(f"\nvoice.mp3 = {total:.2f}s -> {total*30:.0f} frames @30fps")
    for c in cues:
        print(f"  {c['start']:6.2f} - {c['end']:6.2f}  {c['text'][:18]}")


if __name__ == "__main__":
    os.makedirs(AUDIO, exist_ok=True)
    asyncio.run(synth())
    build()

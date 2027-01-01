# -*- coding: utf-8 -*-
"""
EP06 配音（edge-tts 版）：云健 zh-CN-YunjianNeural
逐句合成 → mp3 → PCM → 按采样点拼接，时间轴与音频严格一致
"""
import asyncio
import hashlib
import json
import os
import re
import subprocess
import time

import edge_tts
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "script.json")
AUDIO_DIR = os.path.join(ROOT, "audio")
TMP_DIR = os.path.join(AUDIO_DIR, "segs")
OUT_WAV = os.path.join(AUDIO_DIR, "voice.wav")
OUT_CUES = os.path.join(AUDIO_DIR, "cues.json")

VOICE = "zh-CN-YunjianNeural"
RATE = "+35%"
GAP = 0.12
SR = 24000

FFMPEG = r"C:\Users\23199\.workbuddy\binaries\ffmpeg\bin\ffmpeg.exe"

os.makedirs(TMP_DIR, exist_ok=True)


def clean(text: str) -> str:
    """edge-tts 能处理大部分标点，但要把不利于朗读的替换掉"""
    t = text
    t = t.replace("：", "，")
    t = t.replace("·", " ")
    t = re.sub(r"\s+", " ", t)
    return t.strip()


def trim(w: np.ndarray, sr: int, thresh=0.008) -> np.ndarray:
    a = np.abs(w)
    idx = np.where(a > thresh)[0]
    if len(idx) == 0:
        return w
    s, e = idx[0], idx[-1] + 1
    e = min(len(w), e + int(0.06 * sr))
    return w[max(0, s - int(0.02 * sr)):e]


async def synth(text: str, path_mp3: str):
    c = edge_tts.Communicate(text, VOICE, rate=RATE)
    await c.save(path_mp3)


def mp3_to_pcm(mp3: str) -> np.ndarray:
    """用 ffmpeg 转 24k 单声道 f32"""
    cmd = [FFMPEG, "-v", "quiet", "-y", "-i", mp3, "-ar", str(SR), "-ac", "1",
           "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


async def main():
    with open(SCRIPT, encoding="utf-8") as fp:
        data = json.load(fp)

    sections_out = []
    parts = []
    t_cursor = 0.0
    total = sum(len(s["lines"]) for s in data["sections"])
    n = 0

    for sec in data["sections"]:
        lines_out = []
        sec_start = t_cursor
        for ln in sec["lines"]:
            n += 1
            txt = clean(ln["t"])
            h = hashlib.md5((txt + VOICE + RATE).encode()).hexdigest()[:10]
            mp3 = os.path.join(TMP_DIR, f"{ln['key']}_{h}.mp3")
            if not os.path.exists(mp3):
                t0 = time.time()
                await synth(txt, mp3)
                print(f"[{n}/{total}] {ln['key']} {os.path.getsize(mp3)//1024}KB {time.time()-t0:.1f}s", flush=True)
            w = mp3_to_pcm(mp3)
            w = trim(w, SR)
            dur = len(w) / SR

            start = t_cursor
            parts.append(w)
            t_cursor += dur
            parts.append(np.zeros(int(GAP * SR), dtype=np.float32))
            t_cursor += GAP

            lines_out.append({
                "key": ln["key"], "text": ln["t"], "display": ln.get("d", ln["t"]),
                "start": round(start, 3), "end": round(start + dur, 3),
                "dur": round(dur, 3),
            })

        sections_out.append({
            "id": sec["id"], "title": sec["title"],
            "start": round(sec_start, 3), "end": round(t_cursor - GAP, 3),
            "lines": lines_out,
        })

    audio = np.concatenate(parts)
    sf.write(OUT_WAV, audio, SR)
    total_s = len(audio) / SR
    print(f"\n写出 {OUT_WAV}  总时长 {total_s:.1f}s", flush=True)

    cues = {"total": round(total_s, 3), "engine": "edge-tts",
            "voice": VOICE, "rate": RATE, "sections": sections_out}
    with open(OUT_CUES, "w", encoding="utf-8") as fp:
        json.dump(cues, fp, ensure_ascii=False, indent=2)
    with open(os.path.join(ROOT, "src", "cues.ts"), "w", encoding="utf-8") as fp:
        fp.write("export const CUES = " + json.dumps(cues, ensure_ascii=False, indent=2) + " as const;\n")
    print("写出 cues.json / cues.ts", flush=True)


if __name__ == "__main__":
    asyncio.run(main())

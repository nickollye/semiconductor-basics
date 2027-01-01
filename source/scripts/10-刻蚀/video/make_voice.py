# -*- coding: utf-8 -*-
"""第 10 集《刻蚀》配音。逐句合成后按采样点拼接（单男声 云希）。
参数与第 09 集一致：rate=+40%, gap=0.45s。"""
import asyncio, json, os, subprocess, wave
import numpy as np, edge_tts

ROOT = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(ROOT, "audio")
FFMPEG = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffmpeg.exe"
SR, RATE, GAP = 24000, "+40%", 0.45
VOICE = "zh-CN-YunxiNeural"

os.makedirs(AUDIO, exist_ok=True)

def to_pcm(mp3):
    wav = mp3.replace(".mp3", ".wav")
    if not os.path.exists(wav) or os.path.getsize(wav) < 1000:
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", mp3,
                        "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", wav], check=True)
    with wave.open(wav, "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")

async def synth(cfg):
    flat = [(s["id"], i, ln) for s in cfg["sections"] for i, ln in enumerate(s["lines"])]
    print(f"{len(flat)} 句", flush=True)
    cues, chunks, cursor = [], [], 0
    for sid, li, ln in flat:
        mp3 = os.path.join(AUDIO, f"{sid}_{li:02d}.mp3")
        ok = os.path.exists(mp3) and os.path.getsize(mp3) > 2000
        if not ok:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(ln["t"], VOICE, rate=RATE).save(mp3)
                    if os.path.exists(mp3) and os.path.getsize(mp3) > 2000:
                        break
                except Exception as e:
                    print("retry", sid, li, e, flush=True)
                    await asyncio.sleep(1.5)
        pcm = to_pcm(mp3)
        start = cursor / SR
        chunks.append(pcm); cursor += len(pcm)
        end = cursor / SR
        cues.append({"id": sid, "i": li, "t": ln["t"], "d": ln["d"],
                     "start": round(start, 3), "end": round(end, 3)})
        chunks.append(np.zeros(int(GAP * SR), dtype="<i2")); cursor += int(GAP * SR)
        print(f"{sid}_{li:02d} {end-start:5.2f}s  {ln['t'][:18]}", flush=True)
    full = np.concatenate(chunks)
    with wave.open(os.path.join(AUDIO, "voice.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(full.tobytes())
    json.dump(cues, open(os.path.join(AUDIO, "cues.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    print(f"总时长 {len(full)/SR:.1f}s", flush=True)

if __name__ == "__main__":
    cfg = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
    asyncio.run(synth(cfg))

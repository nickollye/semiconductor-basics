# -*- coding: utf-8 -*-
"""双音色配音。师傅=男(云希)，新人=女(晓晓)。逐句合成后按采样点拼接。"""
import asyncio, json, os, subprocess, wave
import numpy as np, edge_tts

ROOT = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(ROOT, "audio19")
FFMPEG = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffmpeg.exe"
SR, RATE, GAP = 24000, "+40%", 0.26
MALE, FEMALE = "zh-CN-YunxiNeural", "zh-CN-XiaoxiaoNeural"

os.makedirs(AUDIO, exist_ok=True)

def to_pcm(mp3):
    wav = mp3.replace(".mp3", ".wav")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", mp3,
                    "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", wav], check=True)
    with wave.open(wav, "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")

def pick_side(sid, li):
    if sid in ("t1", "t2", "t3"):
        return "R"                    # 过渡段全是师傅
    if sid in ("s0", "s5"):
        return "L" if li % 2 == 0 else "R"   # 新人先开口
    return "R" if li % 2 == 0 else "L"       # 师傅先开口

async def synth(cfg):
    flat = [(s["id"], i, ln) for s in cfg["sections"] for i, ln in enumerate(s["lines"])]
    print(f"{len(flat)} 句", flush=True)

    cues, chunks, cursor = [], [], 0
    for sid, li, ln in flat:
        side = ln.get("side") or pick_side(sid, li)
        voice = MALE if side == "R" else FEMALE
        mp3 = os.path.join(AUDIO, f"{sid}_{li:02d}.mp3")
        if not (os.path.exists(mp3) and os.path.getsize(mp3) > 2000):
            await edge_tts.Communicate(ln["t"], voice, rate=RATE).save(mp3)
        pcm = to_pcm(mp3)
        start = cursor / SR
        chunks.append(pcm); cursor += len(pcm)
        end = cursor / SR
        cues.append({"id": sid, "i": li, "side": side, "t": ln["t"], "d": ln["d"],
                     "start": round(start, 3), "end": round(end, 3)})
        chunks.append(np.zeros(int(GAP * SR), dtype="<i2")); cursor += int(GAP * SR)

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

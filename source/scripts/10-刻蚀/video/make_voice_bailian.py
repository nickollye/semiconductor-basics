# -*- coding: utf-8 -*-
"""把 audio_bailian/ 里逐句合成的 wav 按采样点拼接成整段配音 + cues.json。
用法：python make_voice_bailian.py
"""
import json, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
AD = os.path.join(ROOT, "audio_bailian")
SR = 24000
GAP = 0.40
LEAD = 0.10

cfg = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
chunks, cues, cursor = [], [], 0
chunks.append(np.zeros(int(LEAD * SR), dtype="<i2")); cursor += int(LEAD * SR)
missing = []
for s in cfg["sections"]:
    for i, ln in enumerate(s["lines"]):
        p = os.path.join(AD, f"{s['id']}_{i:02d}.wav")
        if not (os.path.exists(p) and os.path.getsize(p) > 4000):
            missing.append(p); continue
        with wave.open(p, "rb") as w:
            assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, p
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").copy()
        # 去掉首尾极低电平（< -55dBFS）的静音，保留 20ms 内
        a = np.abs(pcm.astype(np.int32))
        idx = np.where(a > 60)[0]
        if len(idx):
            s0 = max(0, idx[0] - int(0.02 * SR)); s1 = min(len(pcm), idx[-1] + int(0.06 * SR))
            pcm = pcm[s0:s1]
        start = cursor / SR
        chunks.append(pcm); cursor += len(pcm)
        end = cursor / SR
        cues.append({"id": s["id"], "i": i, "t": ln["t"], "d": ln["d"], "start": round(start, 3), "end": round(end, 3)})
        chunks.append(np.zeros(int(GAP * SR), dtype="<i2")); cursor += int(GAP * SR)
if missing:
    print("MISSING", len(missing)); print("\n".join(missing[:10])); raise SystemExit(1)
full = np.concatenate(chunks)
with wave.open(os.path.join(AD, "voice_bailian.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(full.tobytes())
json.dump(cues, open(os.path.join(AD, "cues.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("cues", len(cues), "total %.1fs" % (len(full) / SR))
# 配音稿 md
md = ["# 第 10 集 · 刻蚀 · 配音稿（阿里百炼 龙安鲁风版）", "", "> qwen-audio-3.0-tts-plus / longanlufeng / rate 1.3 / 逐句合成后按采样点拼接（gap 0.40s）", ""]
for s in cfg["sections"]:
    md.append(f"## {s['id']} {s['title']}")
    for i, ln in enumerate(s["lines"]):
        md.append(f"{i+1:02d}. 字幕：{ln['d']}")
        if ln["t"] != ln["d"]:
            md.append(f"    TTS ：{ln['t']}")
    md.append("")
open(os.path.join(ROOT, "配音稿_bailian.md"), "w", encoding="utf-8").write("\n".join(md))
print("ok")

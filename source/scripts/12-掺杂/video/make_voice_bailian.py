# -*- coding: utf-8 -*-
"""第 12 集《掺杂》配音：阿里百炼 qwen-audio-3.0-tts-plus / 龙安鲁风（longanlufeng），
与第 10 集最终成片同口径：rate 1.3 / instruction 科普讲解 / 24k mono wav / 逐句合成后按采样点拼接。

用法：
  python make_voice_bailian.py            # 只合成缺失的句子（已存在且 >4000B 的跳过）
  python make_voice_bailian.py --force    # 全部重合成
  python make_voice_bailian.py --asm      # 只拼接（不合成）
"""
import json, os, subprocess, sys, time, wave
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
AD = os.path.join(ROOT, "audio_bailian")
os.makedirs(AD, exist_ok=True)
SR = 24000
GAP = 0.40
LEAD = 0.10
VOICE = "longanlufeng"
RATE = "1.3"
INSTR = "科普讲解，清晰沉稳，语速均匀"
BL = r"D:/WorkBuddyHome/binaries/node/versions/22.23.4-6/bl.cmd"
ENV = dict(os.environ)
ENV["PATH"] = r"D:\WorkBuddyHome\binaries\node\versions\22.23.4-6;" + ENV.get("PATH", "")

cfg = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))

def synth(text, out, tries=3):
    tmp = os.path.join(AD, "_tmp.txt")
    open(tmp, "w", encoding="utf-8").write(text)
    for k in range(tries):
        r = subprocess.run([BL, "speech", "synthesize", "--text-file", tmp, "--voice", VOICE,
                            "--rate", RATE, "--instruction", INSTR, "--format", "wav",
                            "--sample-rate", str(SR), "--language", "zh", "--out", out, "--quiet"],
                           env=ENV, capture_output=True, timeout=120)
        if os.path.exists(out) and os.path.getsize(out) > 4000:
            try:
                with wave.open(out, "rb") as w:
                    if w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2:
                        return True
                # 格式不对：用 ffmpeg 转 24k mono s16
                ff = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffmpeg.exe"
                tmpw = out + ".raw.wav"
                subprocess.run([ff, "-y", "-v", "error", "-i", out, "-ar", str(SR), "-ac", "1", "-sample_fmt", "s16", tmpw], timeout=60)
                os.replace(tmpw, out)
                return True
            except Exception as e:
                print("  bad wav:", e)
        print("  retry", k + 1, text[:16], (r.stderr or b"")[:120])
        time.sleep(2)
    return False

def do_synth(force=False):
    n_new = 0
    for s in cfg["sections"]:
        for i, ln in enumerate(s["lines"]):
            p = os.path.join(AD, f"{s['id']}_{i:02d}.wav")
            if (not force) and os.path.exists(p) and os.path.getsize(p) > 4000:
                continue
            ok = synth(ln["t"], p)
            n_new += 1
            print(f"{'ok ' if ok else 'FAIL'} {s['id']}_{i:02d} {ln['t'][:22]}  ({n_new})", flush=True)
    print("synth done, new:", n_new, flush=True)

def assemble():
    chunks, cues, cursor, missing = [], [], 0, []
    chunks.append(np.zeros(int(LEAD * SR), dtype="<i2")); cursor += int(LEAD * SR)
    for s in cfg["sections"]:
        for i, ln in enumerate(s["lines"]):
            p = os.path.join(AD, f"{s['id']}_{i:02d}.wav")
            if not (os.path.exists(p) and os.path.getsize(p) > 4000):
                missing.append(p); continue
            with wave.open(p, "rb") as w:
                assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, p
                pcm = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").copy()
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
    print("cues", len(cues), "total %.2fs" % (len(full) / SR))
    md = ["# 第 12 集 · 掺杂 · 配音稿（阿里百炼 龙安鲁风版）", "", "> qwen-audio-3.0-tts-plus / longanlufeng / rate 1.3 / 逐句合成后按采样点拼接（gap 0.40s）", ""]
    for s in cfg["sections"]:
        md.append(f"## {s['id']} {s['title']}")
        for i, ln in enumerate(s["lines"]):
            md.append(f"{i+1:02d}. 字幕：{ln['d']}")
            if ln["t"] != ln["d"]:
                md.append(f"    TTS ：{ln['t']}")
        md.append("")
    open(os.path.join(ROOT, "配音稿_bailian.md"), "w", encoding="utf-8").write("\n".join(md))
    print("ok")

if __name__ == "__main__":
    if "--asm" not in sys.argv:
        do_synth(force="--force" in sys.argv)
    assemble()

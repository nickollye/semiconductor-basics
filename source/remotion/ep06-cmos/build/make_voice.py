# -*- coding: utf-8 -*-
"""
第一讲：逐句合成配音，并**按采样点精确拼接**，输出同步可靠的音轨。

为什么不用 mp3 concat：
  mp3 每段都有编码器延迟（LAME 约 20~50 ms），68 段用 -c copy 拼接会累积成
  1~2 秒的音画错位。这里改成：mp3 → 24 kHz 单声道 WAV → numpy 逐采样拼接 →
  写回一个 WAV。字幕时间轴同样按采样点计算，二者严格一致。

产出：
  audio/sNNN_key_tag.mp3   逐句原始配音
  audio/voice.wav          拼接后的整段（Remotion 直接用）
  audio/voice.mp3          同一音轨的 mp3（备用）
  audio/cues.json          每句起止（秒，按采样点折算）
  src/cues.ts              同内容，给 Remotion
"""
import hashlib
import asyncio
import json
import os
import subprocess
import wave

import edge_tts
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
WAVDIR = os.path.join(AUDIO, "wav")
FFMPEG = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffmpeg.exe"

SR = 24000  # edge-tts 原生 24 kHz，全程保持，避免重采样误差


def to_wav(mp3: str, wav: str) -> np.ndarray:
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", mp3,
         "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", wav],
        check=True)
    with wave.open(wav, "rb") as w:
        assert w.getnchannels() == 1 and w.getframerate() == SR
        data = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")
    return data


async def synth(cfg) -> None:
    voice, rate, gap = cfg["voice"], cfg["rate"], cfg["gap"]
    tag = rate.replace("+", "p").replace("%", "")

    flat = [(s["id"], line) for s in cfg["sections"] for line in s["lines"]]
    print(f"{len(flat)} lines, rate={rate}, gap={gap}s")

    for idx, (sid, line) in enumerate(flat):
        h = hashlib.md5(line["t"].encode("utf-8")).hexdigest()[:8]
        mp3 = os.path.join(AUDIO, f"{idx:03d}_{line['key']}_{tag}_{h}.mp3")
        if os.path.exists(mp3) and os.path.getsize(mp3) > 2000:
            try:
                to_wav(mp3, os.path.join(WAVDIR, "tmp.wav"))
                continue
            except Exception:
                os.remove(mp3)
        # 合成 + 校验（TTS 偶发返回残缺音频，需重试）
        ok = False
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(line["t"], voice, rate=rate)
                await comm.save(mp3)
                lo = max(3500, len(line['t']) * 260)
                if lo < os.path.getsize(mp3) < 600000:
                    ok = True
                    break
            except Exception as e:
                print(f"    retry {attempt+1}: {e}")
            await asyncio.sleep(0.6 + attempt * 0.4)
        if not ok:
            raise RuntimeError(f"TTS 失败：{line['key']}")
        print(f"  {idx:03d} {line['key']:<7} {line['t'][:22]}")

    # ---- 逐句转 wav、按采样点拼接 ----
    os.makedirs(WAVDIR, exist_ok=True)
    gap_n = int(round(gap * SR))
    pieces, cues, pos = [], [], 0
    sec_idx = {s["id"]: i for i, s in enumerate(cfg["sections"])}
    sec_start = {}

    idx = 0
    for s in cfg["sections"]:
        sec_start[s["id"]] = pos / SR
        for line in s["lines"]:
            h = hashlib.md5(line["t"].encode("utf-8")).hexdigest()[:8]
            mp3 = os.path.join(AUDIO, f"{idx:03d}_{line['key']}_{tag}_{h}.mp3")
            wav = os.path.join(WAVDIR, f"{idx:03d}_{line['key']}.wav")
            pcm = to_wav(mp3, wav)
            n = len(pcm)
            cues.append({
                "key": line["key"],
                "text": line["t"],
                "display": line.get("d", line["t"]),
                "start": round(pos / SR, 4),
                "end": round((pos + n) / SR, 4),
            })
            pieces.append(pcm)
            pos += n
            pieces.append(np.zeros(gap_n, dtype="<i2"))
            pos += gap_n
            idx += 1

    audio = np.concatenate(pieces)
    out_wav = os.path.join(AUDIO, "voice.wav")
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(audio.tobytes())

    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", out_wav,
                    "-c:a", "libmp3lame", "-b:a", "128k",
                    os.path.join(AUDIO, "voice.mp3")], check=True)

    total = len(audio) / SR

    # 重新按 section 归组
    sections, i = [], 0
    for s in cfg["sections"]:
        n = len(s["lines"])
        chunk = cues[i:i + n]
        sections.append({
            "id": s["id"], "title": s["title"],
            "start": chunk[0]["start"], "end": chunk[-1]["end"],
            "lines": chunk,
        })
        i += n

    data = {"total": round(total, 3), "voice": cfg["voice"], "rate": rate,
            "sections": sections}
    json.dump(data, open(os.path.join(AUDIO, "cues.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=2)
    ts = "export const CUES = " + json.dumps(data, ensure_ascii=False, indent=2) + " as const;\n"
    open(os.path.join(ROOT, "src", "cues.ts"), "w", encoding="utf-8").write(ts)

    print(f"\nvoice.wav {total:.3f}s = {total/60:.2f} min = {round(total*30)} frames")
    for s in sections:
        print(f"  {s['id']:<10} {s['start']:6.2f}-{s['end']:6.2f}  {len(s['lines'])} lines")


if __name__ == "__main__":
    os.makedirs(AUDIO, exist_ok=True)
    os.makedirs(WAVDIR, exist_ok=True)
    cfg = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8"))
    asyncio.run(synth(cfg))

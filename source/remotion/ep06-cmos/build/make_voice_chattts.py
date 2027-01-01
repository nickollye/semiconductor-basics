# -*- coding: utf-8 -*-
"""
EP06 配音：ChatTTS (seed 1039) 逐句合成 + 按采样点拼接

为什么逐句：整段丢进去音色会漂，且拿不到精确时间轴。
为什么按采样点拼：mp3 concat 会累积编码延迟，导致音画不同步。
"""
import json
import os
import re
import time
import numpy as np
import soundfile as sf
import torch
import ChatTTS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(ROOT, "script.json")
OUT_WAV = os.path.join(ROOT, "audio", "voice.wav")
OUT_CUES = os.path.join(ROOT, "audio", "cues.json")
SR = 24000
GAP = 0.25          # 句间静音（秒）
MAX_TAIL = 0.8      # 尾部静音上限，超过就裁

os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)


def clean(text: str) -> str:
    """ChatTTS 不支持的字符处理"""
    t = text
    t = t.replace("：", "，").replace(":", "，")
    t = t.replace("、", "，")
    return t.strip()


def trim_silence(w: np.ndarray, sr: int, thresh=0.012) -> np.ndarray:
    """裁掉首尾静音"""
    amp = np.abs(w)
    idx = np.where(amp > thresh)[0]
    if len(idx) == 0:
        return w
    a, b = idx[0], idx[-1] + 1
    # 尾部留 0.08 s
    b = min(len(w), b + int(0.08 * sr))
    return w[max(0, a - int(0.03 * sr)):b]


def main():
    with open(SCRIPT, encoding="utf-8") as fp:
        data = json.load(fp)

    print("加载 ChatTTS（首次会下载约 1.5GB）...", flush=True)
    chat = ChatTTS.Chat()
    ok = chat.load(compile=False, source="huggingface")
    print("load:", ok, flush=True)

    torch.manual_seed(1039)
    spk = chat.sample_random_speaker()
    params = ChatTTS.Chat.InferCodeParams(
        spk_emb=spk,
        temperature=0.25,
        top_P=0.65,
        top_K=15,
    )

    sections_out = []
    all_parts = []
    t_cursor = 0.0
    total = sum(len(s["lines"]) for s in data["sections"])
    n = 0

    for sec in data["sections"]:
        lines_out = []
        sec_start = t_cursor
        for ln in sec["lines"]:
            n += 1
            txt = clean(ln["t"])
            t0 = time.time()
            try:
                wavs = chat.infer([txt], params_infer_code=params, use_decoder=True)
                w = wavs[0]
                if isinstance(w, list):
                    w = np.array(w)
                w = np.asarray(w, dtype=np.float32).reshape(-1)
                if w.size == 0:
                    raise RuntimeError("空音频")
                dur = len(w) / SR
                # 异常长（可能重复念了）截断
                if dur > 22:
                    w = w[: int(22 * SR)]
                    dur = 22.0
                w = trim_silence(w, SR)
                dur = len(w) / SR
            except Exception as e:
                print(f"  [{ln['key']}] 失败：{e}，用静音占位", flush=True)
                w = np.zeros(int(1.0 * SR), dtype=np.float32)
                dur = 1.0

            start = t_cursor
            all_parts.append(w)
            t_cursor += dur
            # 句间静音
            all_parts.append(np.zeros(int(GAP * SR), dtype=np.float32))
            t_cursor += GAP

            lines_out.append({
                "key": ln["key"],
                "text": ln["t"],
                "display": ln.get("d", ln["t"]),
                "start": round(start, 3),
                "end": round(start + dur, 3),
            })
            print(f"[{n}/{total}] {ln['key']} {dur:.2f}s  {time.time()-t0:.0f}s  {txt[:24]}", flush=True)

        sections_out.append({
            "id": sec["id"],
            "title": sec["title"],
            "start": round(sec_start, 3),
            "end": round(t_cursor - GAP, 3),
            "lines": lines_out,
        })

    audio = np.concatenate(all_parts)
    sf.write(OUT_WAV, audio, SR)
    print(f"\n写出 {OUT_WAV}  总时长 {len(audio)/SR:.1f}s", flush=True)

    cues = {
        "total": round(len(audio) / SR, 3),
        "engine": "chattts",
        "seed": 1039,
        "sections": sections_out,
    }
    with open(OUT_CUES, "w", encoding="utf-8") as fp:
        json.dump(cues, fp, ensure_ascii=False, indent=2)

    # 给 Remotion 用
    ts = "export const CUES = " + json.dumps(cues, ensure_ascii=False, indent=2) + " as const;\n"
    with open(os.path.join(ROOT, "src", "cues.ts"), "w", encoding="utf-8") as fp:
        fp.write(ts)
    print("写出 cues.json / cues.ts", flush=True)


if __name__ == "__main__":
    main()

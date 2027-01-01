# -*- coding: utf-8 -*-
"""校验成片音轨相对参考音轨（audio/voice.wav）是否存在整体偏移。

方法：两条音轨降采样到 8 kHz 后做互相关，取峰值位移。
|lag| < 30 ms 认为同步（人耳对音画不同步的阈值约 40~80 ms）。
"""
import os
import subprocess
import sys
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = r"C:/Users/23199/.workbuddy/binaries/ffmpeg/bin/ffmpeg.exe"
SR = 8000


def load(path: str) -> np.ndarray:
    tmp = os.path.join(ROOT, "build", "_chk.wav")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", path,
                    "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", tmp], check=True)
    with wave.open(tmp, "rb") as w:
        d = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64)
    os.remove(tmp)
    return d


def main(video: str) -> None:
    ref = load(os.path.join(ROOT, "audio", "voice.wav"))
    got = load(video)
    n = min(len(ref), len(got))
    ref, got = ref[:n], got[:n]

    # 用能量包络做互相关，抗增益差异
    def env(x, k=400):
        return np.convolve(np.abs(x), np.ones(k) / k, mode="same")

    a, b = env(ref), env(got)
    a = (a - a.mean()) / (a.std() + 1e-9)
    b = (b - b.mean()) / (b.std() + 1e-9)

    max_lag = SR * 2
    best, best_lag = -1e9, 0
    for lag in range(-max_lag, max_lag + 1, 4):
        if lag < 0:
            x, y = a[-lag:], b[: n + lag]
        else:
            x, y = a[: n - lag], b[lag:]
        if len(x) < SR:
            continue
        c = float(np.dot(x, y) / len(x))
        if c > best:
            best, best_lag = c, lag
    print(f"ref {len(ref)/SR:.2f}s  out {len(got)/SR:.2f}s")
    print(f"lag = {best_lag} samples = {best_lag/SR*1000:.1f} ms   corr={best:.3f}")
    print("OK" if abs(best_lag) / SR < 0.03 else "MISALIGNED")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "out", "EP01-晶体与晶格-横屏.mp4"))

# -*- coding: utf-8 -*-
"""
生成横屏长片的背景音乐（原创合成，无版权问题）。
风格：极简科技 pad —— Am / F / C / G 循环，低频铺底 + 稀疏高音点缀。
产出：audio/bgm.wav（44.1 kHz / 16 bit / 立体声）
"""
import os
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "bgm.wav")

SR = 44100
DUR = 300.0
BAR = 4.0

CHORDS = [
    [110.00, 261.63, 329.63, 440.00],  # Am
    [87.31, 220.00, 261.63, 349.23],   # F
    [130.81, 261.63, 329.63, 392.00],  # C
    [98.00, 246.94, 293.66, 392.00],   # G
]


def main() -> None:
    n = int(SR * DUR)
    t = np.arange(n) / SR
    out = np.zeros(n, dtype=np.float64)

    for k, chord in enumerate(CHORDS):
        start = k * BAR
        while start < DUR:
            i0, i1 = int(start * SR), int(min(start + BAR + 1.2, DUR) * SR)
            seg_t = t[i0:i1] - start
            env = np.minimum(seg_t / 1.2, 1.0) * np.minimum((BAR + 1.2 - seg_t) / 1.6, 1.0)
            env = np.clip(env, 0, 1) ** 1.5
            for j, fr in enumerate(chord):
                amp = 0.30 if j == 0 else 0.13
                out[i0:i1] += amp * env * (
                    0.6 * np.sin(2 * np.pi * fr * seg_t)
                    + 0.24 * np.sin(2 * np.pi * (fr * 1.003) * seg_t)
                    + 0.09 * np.sin(2 * np.pi * (2 * fr) * seg_t)
                )
            start += BAR * len(CHORDS)

    for k in range(int(DUR // 2)):
        fr = CHORDS[k % 4][3] * 2
        i0 = int(k * 2 * SR)
        ln = int(0.9 * SR)
        if i0 + ln >= n:
            break
        st = np.arange(ln) / SR
        out[i0:i0 + ln] += 0.05 * np.exp(-st * 5.5) * np.sin(2 * np.pi * fr * st)

    for k in range(int(DUR // 1)):
        i0 = int(k * SR)
        ln = int(0.25 * SR)
        if i0 + ln >= n:
            break
        st = np.arange(ln) / SR
        out[i0:i0 + ln] += 0.045 * np.exp(-st * 22) * np.sin(2 * np.pi * 55 * st)

    alpha = 0.18
    y = np.empty_like(out)
    acc = 0.0
    for i in range(n):
        acc = acc + alpha * (out[i] - acc)
        y[i] = acc
    out = y

    fi, fo = int(2.0 * SR), int(4.0 * SR)
    out[:fi] *= np.linspace(0, 1, fi)
    out[-fo:] *= np.linspace(1, 0, fo)

    peak = np.max(np.abs(out)) or 1.0
    out = out / peak * 0.20

    left = out
    right = np.roll(out, 220) * 0.98
    stereo = np.stack([left, right], axis=1)
    pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")

    with wave.open(OUT, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    print("bgm.wav", f"{DUR}s", "->", OUT)


if __name__ == "__main__":
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    main()

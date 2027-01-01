# -*- coding: utf-8 -*-
"""番外 3D 光刻机 · 关键点音效（叠加到 bgm3d.wav 上，不盖过音乐）。
时间点与 machine.tsx 帧对齐（30fps）：
  hook 46f=1.533s 爆炸；C 500f=16.667 pre / 518f=17.267 爆炸 / 560–632f 快放 / 633–720 收拢
  D 782f=26.067 M1 / 852f=28.4 M2 / 28.4–28.8 光速 / 864f=28.8 打到晶圆
  E 1080f=36.0 2% 落定；F 1245–1302f=41.5–43.4 交换；G 1365–1400f=45.5–46.7 合壳
"""
import numpy as np
import wave
import os
from scipy.signal import butter, sosfilt

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))


def t_of(d):
    return np.arange(int(d * SR)) / SR


def rngn(d, seed=0):
    return np.random.default_rng(seed + int(d * 977)).standard_normal(int(d * SR))


def lp(x, cut, order=2):
    return sosfilt(butter(order, cut, "lp", fs=SR, output="sos"), x)


def hp(x, cut, order=2):
    return sosfilt(butter(order, cut, "hp", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bp", fs=SR, output="sos"), x)


def boom(dur=1.5):
    t = t_of(dur)
    f = 28 + 92 * np.exp(-t * 13)
    ph = np.cumsum(2 * np.pi * f / SR)
    s = np.sin(ph) * np.exp(-t * 4.2)
    n = lp(rngn(dur, 1), 150, 2) * np.exp(-t * 6) * 0.8
    return np.tanh((s + n) * 1.9)


def explosion(dur=1.4):
    t = t_of(dur)
    r = rngn(dur, 2)
    body = lp(r, 1800, 2) * np.exp(-t * 2.6) * (1 - np.exp(-t * 600))
    low = lp(r, 180, 2) * np.exp(-t * 3.2) * 1.3
    crack = hp(rngn(dur, 3), 1800, 2) * np.exp(-t * 22) * 0.75
    tail = bp(rngn(dur, 4), 300, 900, 2) * np.exp(-t * 1.3) * 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))
    return np.tanh((body * 1.4 + low + crack + tail) * 1.3)


def whoosh(dur, lo=250, hi=2500, shape="rise"):
    t = t_of(dur)
    k = t / dur
    env = (k ** 2.4) if shape == "rise" else np.sin(np.pi * k) ** 1.3
    r = rngn(dur, 5)
    a = bp(r, lo, (lo + hi) / 2, 2)
    b = bp(r, (lo + hi) / 2, hi, 2)
    return (a * (1 - k) + b * k) * env


def zip_snd(dur=0.55, f0=180, f1=3600):
    t = t_of(dur)
    k = t / dur
    f = f0 * (f1 / f0) ** (k ** 0.75)
    ph = np.cumsum(2 * np.pi * f / SR)
    s = np.sin(ph) * 0.5 + 0.35 * np.sin(2 * ph)
    env = np.sin(np.pi * np.clip(k * 1.05, 0, 1)) ** 0.8
    n = bp(rngn(dur, 6), 600, 4200, 2) * 0.55
    return (s + n) * env


def ping(f=1900, dur=0.8, dec=9):
    t = t_of(dur)
    s = (np.sin(2 * np.pi * f * t) * 0.6
         + np.sin(2 * np.pi * f * 2.76 * t) * 0.22 * np.exp(-t * 20)
         + np.sin(2 * np.pi * f * 1.5 * t) * 0.18)
    return s * np.exp(-t * dec) * (1 - np.exp(-t * 500))


def tick(dur=0.08):
    t = t_of(dur)
    return hp(rngn(dur, 7), 3200, 2) * np.exp(-t * 70)


def thud(dur=0.9):
    t = t_of(dur)
    f = 40 + 52 * np.exp(-t * 10)
    ph = np.cumsum(2 * np.pi * f / SR)
    return np.sin(ph) * np.exp(-t * 4.5)


def flutter(dur=2.4):
    t = t_of(dur)
    k = t / dur
    n = bp(rngn(dur, 8), 800, 3800, 2)
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 70 * t + 8 * np.sin(2 * np.pi * 13 * t))
    env = np.minimum(1, t / 0.08) * (1 - 0.55 * k)
    return n * am * env


def servo(dur=1.9):
    t = t_of(dur)
    k = t / dur
    n = bp(rngn(dur, 9), 220, 1100, 2)
    am = 0.55 + 0.45 * np.sin(2 * np.pi * 18 * t)
    return n * am * np.sin(np.pi * k) ** 0.9


def rise_sweep(dur=2.6, f0=140, f1=900):
    t = t_of(dur)
    k = t / dur
    f = f0 * (f1 / f0) ** (k ** 1.3)
    ph = np.cumsum(2 * np.pi * f / SR)
    s = np.sin(ph) * 0.35 * np.sin(np.pi * k) ** 1.2
    n = bp(rngn(dur, 10), 500, 3000, 2) * np.sin(np.pi * k) ** 2.2 * 0.32
    return s + n


# ---------------- 读音乐 ----------------
with wave.open(os.path.join(HERE, "bgm3d.wav"), "rb") as w:
    nch, sw, sr0, nframes = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
    raw = w.readframes(nframes)
assert sr0 == SR and sw == 2 and nch == 2, (sr0, sw, nch)
bgm = np.frombuffer(raw, dtype="<i2").astype(np.float32).reshape(-1, 2) / 32768.0
N = len(bgm)
sfx = np.zeros((N, 2), dtype=np.float32)


def place(t, sig, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N:
        return
    m = min(len(sig), N - i)
    gl = gain * (1 - max(0.0, pan) * 0.6)
    gr = gain * (1 + min(0.0, pan) * 0.6)
    sfx[i:i + m, 0] += sig[:m] * gl
    sfx[i:i + m, 1] += sig[:m] * gr


# ---------------- HOOK（0–3s） ----------------
place(0.00, whoosh(0.95, 200, 2600, "rise"), 0.34)              # 光子视角接近
place(1.533, explosion(1.42), 0.88)                             # 爆炸
place(1.533, boom(1.3), 0.78)                                   # 轰击低频

# ---------------- C 光源 ----------------
place(15.50, whoosh(1.16, 200, 2600, "rise"), 0.30)              # 465→500 接近
place(16.667, tick(), 0.42)                                     # pre 拍扁
place(17.267, explosion(1.42), 0.92)                            # 主爆炸
place(17.267, boom(1.3), 0.80)
place(18.667, flutter(2.45), 0.36)                              # 50,000 滴/秒：高频
place(18.667, flutter(2.45), 0.18)                              # 叠一层更宽
place(21.00, rise_sweep(2.55), 0.30)                            # 收集镜收拢
place(22.72, ping(2200, 0.9, 8), 0.16)                          # 中间焦点
place(23.55, tick(0.06), 0.2)

# ---------------- D 照明 + 光子追踪 ----------------
place(26.067, ping(1700, 0.85, 9), 0.22)                         # M1
place(28.40, ping(2100, 0.85, 9), 0.24)                          # M2
place(28.40, zip_snd(0.42, 220, 4200), 0.58)                     # 20× 光速
place(28.80, tick(), 0.5)
place(28.80, thud(0.65), 0.62)                                  # 到晶圆
place(28.80, ping(1500, 1.0, 6), 0.2)

# ---------------- E 2% ----------------
place(36.00, thud(0.98), 0.42, -0.1)
place(32.00, whoosh(2.2, 120, 600, "bell"), 0.16)

# ---------------- F 双台交换 / G 合壳 ----------------
place(41.50, servo(1.95), 0.26, 0.2)
place(45.50, whoosh(1.15, 300, 1800, "bell"), 0.28, -0.15)
place(46.55, thud(0.5), 0.3)

# ---------------- 混音（音效整体 0.36，不盖过配乐） ----------------
sfx *= 0.62
mix = bgm.copy()
mix += sfx
print("bgm peak", round(float(np.max(np.abs(bgm))), 3), "sfx peak", round(float(np.max(np.abs(sfx))), 3),
      "mix peak", round(float(np.max(np.abs(mix))), 3))
for a, b in [(0, 3), (15.5, 21), (21, 24), (26, 30), (36, 37), (41.5, 43.4), (45.5, 47)]:
    i0, i1 = int(a * SR), int(b * SR)
    rb = np.sqrt(np.mean(bgm[i0:i1] ** 2) + 1e-12)
    rs = np.sqrt(np.mean(sfx[i0:i1] ** 2) + 1e-12)
    print(f"{a:5.1f}-{b:4.1f}s bgm {20*np.log10(rb):6.1f} dB | sfx {20*np.log10(rs+1e-9):6.1f} dB")
# 软限幅：只压超过 0.9 的瞬时尖峰
ab = np.abs(mix)
over = ab > 0.9
mix[over] = np.sign(mix[over]) * (0.9 + 0.09 * np.tanh((ab[over] - 0.9) / 0.09))
peak = float(np.max(np.abs(mix)))
print("final peak", round(peak, 3))
for a, b, nm in [(1.5, 2.9, "hook boom"), (17.25, 18.6, "C boom"), (28.35, 29.0, "zip+wafer")]:
    i0, i1 = int(a * SR), int(b * SR)
    print(nm, "bgm", round(20*np.log10(np.sqrt(np.mean(bgm[i0:i1]**2))+1e-9), 1), "sfx", round(20*np.log10(np.sqrt(np.mean(sfx[i0:i1]**2))+1e-9), 1))
out = (np.clip(mix, -1, 1) * 32767).astype("<i2")
p = os.path.join(HERE, "audio_mix.wav")
with wave.open(p, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(out.tobytes())
print("wrote", p, round(len(out) / SR, 2), "s")

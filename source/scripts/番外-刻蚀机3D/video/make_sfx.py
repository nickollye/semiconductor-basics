# -*- coding: utf-8 -*-
"""番外 · 刻蚀机 3D · 关键点音效（叠加到 bgm.wav，不盖过音乐）
时间点（秒 = 帧/30）对应 src-etch3d/state.ts 的 T：
  hook 45f=1.5s 点火；A 90–300f(3–10s)；B 300–450(10–15)；C 450–570(15–19)；
  D 570–690(19–23) 点火 604f=20.13?  → 实际 RF 起点 600f=20.0，等离子体 604f=20.13（画面以 19.0 切幕）
  E 690–1020(23–34) 终点 900f=30.0；F 1020–1170(34–39)；G 1170–1320(39–44)；H 1320–1500(44–50)
"""
import numpy as np
import wave
import os
from scipy.signal import butter, sosfilt

SR = 44100
DUR = 50.0
N = int(SR * DUR)
rng = np.random.default_rng(77)
buf = np.zeros(N)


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


def add(t, sig, g=1.0):
    i = int(round(t * SR))
    if i >= N or i < 0:
        return
    n = min(len(sig), N - i)
    buf[i:i + n] += sig[:n] * g


def env_ad(t, a=0.004, d=0.1, p=1.0):
    return np.minimum(1, t / max(a, 1e-4)) ** p * np.exp(-t / max(d, 1e-4))


# ---------------- 合成函数 ----------------
def whoosh(d=0.5, f0=300, f1=2400, seed=1):
    t = t_of(d)
    n = len(t)
    noise = rngn(d, seed)
    # 分成 4 段用不同带通近似扫频
    out = np.zeros(n)
    edges = np.linspace(0, n, 5).astype(int)
    bands = np.geomspace(f0, f1, 4) if f1 > f0 else np.geomspace(f0, f1, 4)
    for k in range(4):
        a, b = edges[k], edges[k + 1]
        c = (bands[k] * bands[min(k + 1, 3)]) ** 0.5
        seg = bp(noise, max(80, c * 0.6), min(12000, c * 1.6))
        w = np.ones(b - a) * (0.25 + 0.75 * np.sin(np.pi * (k + 1) / 5))
        out[a:b] = seg[a:b] * w
    return out * np.sin(np.pi * t / d) ** 1.5


def boom(d=1.2, f0=110, f1=34, seed=2):
    t = t_of(d)
    f = f1 + (f0 - f1) * np.exp(-t * 9)
    ph = np.cumsum(2 * np.pi * f / SR)
    sub = np.sin(ph) * np.exp(-t * 3.2)
    n = rngn(d, seed)
    crack = lp(n, 900) * np.exp(-t * 14) * 0.5
    air = hp(n, 3000) * np.exp(-t * 6) * 0.25
    return np.tanh((sub + crack + air) * 1.5) * 0.8


def hiss(d=1.0, lo=600, hi=6000, decay=3.0, seed=3):
    t = t_of(d)
    n = rngn(d, seed)
    return bp(n, lo, hi) * np.minimum(1, t / 0.04) * np.exp(-t * decay) * 0.5


def hiss_up(d=0.8, lo=1200, hi=8000, seed=4):
    t = t_of(d)
    n = rngn(d, seed)
    return hp(n, lo) * np.minimum(1, t / 0.15) * np.exp(-((t - d) ** 2) * 1.2) * 0.4


def servo(d=0.5, f=110, seed=5):
    t = t_of(d)
    n = rngn(d, seed)
    # 电机：基频+谐波，带一点抖动
    wob = 1 + 0.02 * np.sin(2 * np.pi * 31 * t)
    ph = np.cumsum(2 * np.pi * f * wob / SR)
    s = 0.5 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    s = lp(s, 500) * 0.5 + bp(n, 800, 2600) * 0.25
    return s * np.sin(np.pi * t / d) ** 0.8 * 0.32


def clunk(f=70, d=0.35, seed=6):
    t = t_of(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 18)
    n = lp(rngn(d, seed), 1800) * np.exp(-t * 40)
    ping = np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t * 30) * 0.3
    return (s + n * 0.7 + ping) * 0.65


def tick(f=1800, d=0.08):
    t = t_of(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * 0.5


def beep(f=1320, d=0.16):
    t = t_of(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.minimum(1, t / 0.005) * np.exp(-t * 9) * 0.5


def plasma_hum(d, seed=8):
    """等离子体嗡鸣 + 噼啪：100/200/300 Hz 调幅 + 高频噪声"""
    t = t_of(d)
    n = rngn(d, seed)
    base = 0.6 * np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 200 * t + 0.4) + 0.15 * np.sin(2 * np.pi * 300 * t)
    am = 1 + 0.25 * np.sin(2 * np.pi * 6.5 * t) + 0.12 * np.sin(2 * np.pi * 17 * t)
    crackle = bp(n, 1800, 5200) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 11 * t))) * 0.35
    e = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.6)
    return (base * am * 0.32 + crackle) * np.clip(e, 0, 1)


# ---------------- 时间线 ----------------
# HOOK
add(0.0, whoosh(1.5, 200, 3000, 11), 0.55)
add(1.5, boom(1.4), 0.9)
add(1.5, tick(2400), 0.5)

# A：整机与来片（3–10 s）
add(2.95, whoosh(0.45, 400, 2600, 12), 0.45)
add(3.2, clunk(64, 0.4), 0.5)                       # 整机登场
add(3.7, servo(0.55, 95), 0.35)                      # FOUP 取片（约 112–130f）
add(5.2, servo(0.75, 120), 0.35)                     # EFEM → LL（156–180f）
add(5.95, hiss(1.1, 900, 7000, 2.2, 13), 0.5)        # Load Lock 抽真空（174–204f）
add(6.75, clunk(88, 0.3), 0.35)
add(7.35, servo(0.9, 130), 0.35)                     # LL → VTM → 腔（208–262f）
add(8.6, whoosh(0.5, 500, 2200, 14), 0.4)

# B：进腔 · 吸附 · He（10–15 s）
add(10.0, whoosh(0.4, 600, 2400, 21), 0.4)
add(10.05, servo(0.75, 140), 0.42)                   # 机械手进片（300–320f）
add(10.75, clunk(105, 0.28), 0.35)                   # 顶针接片
add(11.1, servo(0.55, 120), 0.3)                     # 机械手退回（334–348f）
add(11.9, servo(0.55, 150), 0.32)                    # 顶针降下（348–366f）
add(12.2, boom(0.5, 130, 55), 0.35)                  # 落在 ESC
add(12.22, tick(1500), 0.5)                          # ESC 加电
add(12.9, hiss(0.75, 1400, 8000, 2.0, 22), 0.35)     # He 充气（386–404f）
add(13.4, tick(900), 0.3)

# C：抽气 · 进气 · 稳压（15–19 s）
add(15.0, whoosh(0.35, 500, 2000, 31), 0.35)
add(15.06, hiss(0.95, 500, 4500, 2.4, 32), 0.45)     # 节流阀/泵抽气
add(15.78, hiss_up(1.1, 1600, 9000, 33), 0.45)       # 开气 476–492f
add(16.6, tick(1100), 0.3)

# D：双频点火（19–23 s）
add(18.35, hiss_up(0.6, 800, 6000, 41), 0.35)        # riser
add(19.0, whoosh(0.35, 500, 2600, 42), 0.35)
add(19.95, boom(0.9, 120, 40), 0.5)                  # RF 起振（598–604f）
add(20.1, boom(1.2, 140, 36), 0.65)                  # 点火（604f）
add(20.13, tick(1800), 0.5)
add(20.1, plasma_hum(13.7), 0.42)                    # 等离子体嗡鸣 20.1→33.8 s

# E：刻蚀 · 终点 · 过刻（23–34 s）
add(22.98, whoosh(0.6, 400, 2200, 51), 0.35)         # 推入微观
add(30.0, beep(1320, 0.16), 0.75)                    # 终点！
add(30.16, beep(1760, 0.16), 0.65)
add(30.0, tick(2200), 0.35)
add(33.3, whoosh(0.65, 2400, 300, 52), 0.35)         # RF 降下

# F：熄火 · 去吸附 · 出片（34–39 s）
add(34.0, whoosh(0.35, 500, 2200, 61), 0.35)
add(34.1, hiss(0.85, 600, 5000, 2.6, 62), 0.45)      # 抽走残余气体
add(35.05, tick(1300), 0.55)                         # 去吸附
add(35.08, clunk(96, 0.26), 0.3)
add(35.5, servo(0.6, 150), 0.35)                     # 顶针顶起（1062–1082f）
add(36.15, servo(0.75, 135), 0.42)                   # 机械手进（1084–1094f）
add(36.8, clunk(110, 0.26), 0.32)
add(36.85, servo(0.8, 150), 0.38)                    # 机械手带片出（1104–1128f）

# G：回整机（39–44 s）
add(39.0, whoosh(0.5, 400, 2400, 71), 0.42)
add(39.2, clunk(70, 0.35), 0.4)
add(39.75, servo(0.7, 120), 0.3)
add(40.85, servo(0.65, 130), 0.3)
add(41.75, hiss_up(0.55, 1500, 7000, 72), 0.3)       # Load Lock 回充（1262f≈42.1）
add(42.6, clunk(90, 0.3), 0.4)                       # 回 FOUP

# H：收尾（44–50 s）
add(44.0, whoosh(0.55, 500, 3200, 81), 0.4)
add(44.05, boom(1.3, 110, 36), 0.5)
add(47.0, boom(1.2, 120, 38), 0.42)

# ---------------- 混音 ----------------
sfx = buf
bgm_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bgm.wav")
if os.path.exists(bgm_path):
    with wave.open(bgm_path, "rb") as w:
        nch = w.getnchannels()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float64) / 32768.0
        bgm = raw.reshape(-1, 2).mean(axis=1) if nch == 2 else raw
    if len(bgm) < N:
        bgm = np.concatenate([bgm, np.zeros(N - len(bgm))])
    bgm = bgm[:N]
else:
    bgm = np.zeros(N)

mix = bgm * 0.92 + sfx * 0.62
mix = np.tanh(mix * 1.15) / 1.15
peak = np.max(np.abs(mix))
mix = mix / max(peak, 1e-6) * 0.92

# 立体声：左 = mix，右 = mix + 轻微延迟（sfx 也做一点空间感）
d = int(0.0007 * SR)
left = np.concatenate([mix, np.zeros(d)])
right = np.concatenate([np.zeros(d), mix * 0.97])
n = min(len(left), len(right))
st = np.stack([left[:n], right[:n]], axis=1)
pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "audio_mix.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", out, "dur", n / SR, "peak", peak)

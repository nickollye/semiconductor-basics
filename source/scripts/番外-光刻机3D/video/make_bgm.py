# -*- coding: utf-8 -*-
"""番外 3D 光刻机 · 50 秒配乐（120 BPM 电子/合成器）。
与画面节奏对齐：
  0.0–3.0s  HOOK：重拍 + 上升噪声（对应爆炸混剪）
  3.0–4.0s  静音（黑屏）
  4.0s 起   完整律动（整机亮相 → 掀壳 → 光源 → 照明 → 物镜 → 双台 → 收尾）
  每 15 帧 = 1 拍（0.5 s），2 秒一小节。
"""
import numpy as np, wave, os
from scipy.signal import butter, sosfilt

SR = 44100
DUR = 50.0
N = int(SR * DUR)
rng = np.random.default_rng(1039)

BPM = 120.0
BEAT = 60.0 / BPM          # 0.5 s
BAR = BEAT * 4             # 2.0 s


def lowpass(x, cut, order=2):
    return sosfilt(butter(order, cut, "lp", fs=SR, output="sos"), x)


def highpass(x, cut, order=2):
    return sosfilt(butter(order, cut, "hp", fs=SR, output="sos"), x)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bp", fs=SR, output="sos"), x)


def env_adsr(n, a=0.004, d=0.06, s=0.65, r=0.03):
    """简易包络（总长 n 采样，r 为末尾淡出比例秒数）"""
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / max(d, 1e-4)))
    rn = int(r * SR)
    if rn > 1 and rn < n:
        e[-rn:] *= np.linspace(1, 0, rn) ** 2
    return e


def saw(f, dur, sr=SR, ph0=0.0):
    n = int(dur * sr)
    ph = (f * np.arange(n) / sr + ph0) % 1.0
    return 2 * ph - 1


def sine(f, dur):
    n = int(dur * SR)
    return np.sin(2 * np.pi * f * np.arange(n) / SR)


def kick(amp=1.0):
    dur = 0.30
    n = int(dur * SR)
    x = np.arange(n) / SR
    f = 44 + 120 * np.exp(-x * 30)
    ph = np.cumsum(2 * np.pi * f / SR)
    s = np.sin(ph) * np.exp(-x * 9.0)
    s[:150] += 0.35 * rng.standard_normal(150) * np.exp(-np.arange(150) / 30)
    return np.tanh(s * 1.6) * amp


def clap(amp=1.0):
    dur = 0.26
    n = int(dur * SR)
    x = np.arange(n) / SR
    noise = bandpass(rng.standard_normal(n), 900, 5200)
    b = (np.exp(-(x * 95) ** 2) + 0.75 * np.exp(-((x - 0.016) * 95) ** 2)
         + 0.65 * np.exp(-((x - 0.032) * 95) ** 2))
    tail = np.exp(-x * 14) * 0.55
    return noise * (b * 0.75 + tail) * 0.55 * amp


def hat(op=False, amp=1.0):
    dur = 0.26 if op else 0.07
    n = int(dur * SR)
    x = np.arange(n) / SR
    noise = highpass(rng.standard_normal(n), 7800, 2)
    e = np.exp(-x * (9.0 if op else 60.0))
    return noise * e * (0.42 if op else 0.32) * amp


def bass_note(f, dur, amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = saw(f, dur) * 0.55 + saw(f * 1.005, dur) * 0.2 + 0.7 * np.sin(2 * np.pi * f * t)
    s = lowpass(s, 300, 2)
    e = env_adsr(n, 0.005, 0.08, 0.6, 0.04)
    return s * e * amp


def pluck(f, dur=0.24, amp=1.0, cut=2400):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = saw(f, dur) * 0.55 + saw(f * 1.003, dur, ph0=0.3) * 0.25 + 0.15 * np.sin(2 * np.pi * 2 * f * t)
    s = lowpass(s, cut, 2)
    e = np.minimum(1, t / 0.004) * np.exp(-t / 0.075)
    return s * e * amp


def pad_chord(freqs, dur, amp=1.0):
    n = int(dur * SR)
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.005, 0.0, 0.006):
            out += saw(f * (1 + det), dur, ph0=rng.random())
    out = lowpass(out / (3 * len(freqs)), 1100, 2)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.5)
    e = np.clip(e, 0, 1)
    return out * e * amp


# ---------------- 缓冲区 ----------------
drums = np.zeros(N)     # 鼓（不受侧链）
music = np.zeros(N)     # 贝斯/琶音/铺底（受侧链）
lead = np.zeros(N)      # 主旋律（少侧链）
fx = np.zeros(N)


def add(buf, start, sig, g=1.0):
    i = int(round(start * SR))
    if i >= N or i < 0:
        return
    n = min(len(sig), N - i)
    buf[i:i + n] += sig[:n] * g


# ---------------- 音符表 ----------------
NOTE = {"A1": 55.00, "F1": 43.65, "C2": 65.41, "G1": 49.00, "E1": 41.20,
        "A2": 110.0, "C3": 130.81, "E3": 164.81, "F3": 174.61, "G3": 196.0,
        "B3": 246.94, "D4": 293.66, "E4": 329.63, "G4": 392.0, "A4": 440.0,
        "C4": 261.63, "F4": 349.23, "B4": 493.88, "A3": 220.0}

# 和弦进行（每小节 2 s，循环）Am F C G
CHORDS = [
    {"bass": "A1", "notes": ["A3", "C4", "E4"], "arp": ["A4", "C4", "E4", "A4"]},
    {"bass": "F1", "notes": ["F3", "A3", "C4"], "arp": ["A4", "C4", "F4", "A4"]},
    {"bass": "C2", "notes": ["C4", "E4", "G4"], "arp": ["G4", "E4", "C4", "G4"]},
    {"bass": "G1", "notes": ["G3", "B3", "D4"], "arp": ["B4", "G4", "D4", "B4"]},
]


def chord_at(bar_idx: int):
    return CHORDS[bar_idx % 4]


# ---------------- 1) HOOK 0–3.0 s（爆炸混剪）：重拍 + 噪浪 ----------------
for b in range(6):  # 每拍一个 kick
    add(drums, b * BEAT, kick(0.95), 1.0)
# 上升噪声（0 → 2.9）
n_sw = int(2.9 * SR)
sw = highpass(rng.standard_normal(n_sw), 1500) * np.linspace(0, 1, n_sw)[::-1] ** 0.3
sw *= np.linspace(0.05, 1.0, n_sw) ** 2.2
add(fx, 0.0, sw, 0.5)
# 重低频脉冲
add(music, 0.0, sine(48, 2.9) * np.exp(-np.arange(int(2.9 * SR)) / SR * 0.7) * 0.0 + 0, 0)
# 3.0–4.0 黑屏：全静音（只留极轻的上升 riser）
n_r = int(0.95 * SR)
riser = highpass(rng.standard_normal(n_r), 3000) * (np.linspace(0, 1, n_r) ** 3)
add(fx, 3.05, riser, 0.22)

# ---------------- 2) 主律动 4.0 s → 47 s ----------------
T_GROOVE = 4.0          # 第 2 小节起
T_END_GROOVE = 47.0
beat_idx = 0
time = T_GROOVE
while time < T_END_GROOVE:
    bar_i = int(round((time - T_GROOVE) / BAR))
    ch = chord_at(bar_i)

    # --- kick 4/4（尾段 45.5 后保留但不加花）---
    add(drums, time + 0 * BEAT, kick(0.9), 1.0)
    add(drums, time + 2 * BEAT, kick(0.9), 1.0)
    # 每小节第 4 拍前的反拍
    add(drums, time + 3.5 * BEAT, kick(0.55), 1.0)

    # --- clap 2/4 ---
    add(drums, time + 1 * BEAT, clap(0.9), 1.0)
    add(drums, time + 3 * BEAT, clap(0.9), 1.0)

    # --- hats 16 分 ---
    for k in range(16):
        st = time + k * (BEAT / 4)
        if k % 4 == 2:
            add(drums, st, hat(True, 0.8), 1.0)       # 开镲（反拍）
        elif k % 2 == 0:
            add(drums, st, hat(False, 0.9), 1.0)
        else:
            add(drums, st, hat(False, 0.45), 1.0)

    # --- bass 8 分 ---
    bf = NOTE[ch["bass"]]
    for k in range(8):
        st = time + k * (BEAT / 2)
        f = bf * (2 if k in (5,) else 1)
        add(music, st, bass_note(f, 0.24, 1.0), 0.42)

    # --- arp 16 分 ---
    arp = ch["arp"]
    for k in range(16):
        st = time + k * (BEAT / 4)
        nname = arp[k % 4] if (k % 8) < 4 else arp[(k + 2) % 4]
        add(music, st, pluck(NOTE[nname], 0.22, 1.0, cut=2200), 0.20)
        if k % 4 == 2:
            add(lead, st, pluck(NOTE[nname] * 2, 0.16, 0.8, cut=3200), 0.10)

    # --- pad（每 2 小节一次，重叠 0.4s）---
    if bar_i % 2 == 0:
        add(music, time - 0.3, pad_chord([NOTE[n] for n in ch["notes"]], BAR * 2 + 0.8, 1.0), 0.30)

    time += BAR

# ---------------- 3) 段落强调（与画面同步）----------------
# 整机亮相起点 4.0（已由律动进入）
# 掀壳 10.0：小段 riser
n_sw = int(0.9 * SR)
add(fx, 10.0 - 0.9, highpass(rng.standard_normal(n_sw), 2500) * np.linspace(0, 1, n_sw) ** 2.5, 0.22)

# 光源段慢放爆炸：17.2 s 重击（crash + sub drop）
def crash(amp=1.0):
    n = int(1.6 * SR)
    x = np.arange(n) / SR
    s = highpass(rng.standard_normal(n), 5000) * np.exp(-x * 3.2)
    return s * 0.5 * amp

add(drums, 17.2, crash(1.0), 0.55)
add(drums, 17.2, kick(1.0), 1.0)

# 快放 50000 滴/秒（18.7–20.7）：滚奏 + 上升
for k in range(16):
    st = 18.7 + k * (0.125 / 2) * 2   # 16 分加速
    pass
roll_t0, roll_t1 = 18.5, 20.6
k = 0
tt = roll_t0
while tt < roll_t1:
    add(drums, tt, clap(0.5), 0.8)
    tt += 0.0625 * 1.35 ** (-k * 0.05) if False else max(0.045, 0.125 - (tt - roll_t0) * 0.03)
    k += 1

# 照明→掩模 24.0：下潜 + 打开
add(fx, 24.0 - 1.2, highpass(rng.standard_normal(int(1.2 * SR)), 1200) * np.linspace(0, 1, int(1.2 * SR)) ** 3, 0.25)
add(drums, 24.0, crash(0.8), 0.45)

# 物镜 32.0：加一条高八度 arp 线（快速）
for i in range(int(7.5 / 0.125)):
    st = 32.0 + i * 0.125
    if st > 39.4:
        break
    ch = chord_at(int((st - T_GROOVE) / BAR))
    nname = ch["arp"][i % 4]
    add(lead, st, pluck(NOTE[nname] * 4, 0.10, 0.55, cut=4200), 0.06)

# 双工件台 39.5 / 收尾 45.5
add(drums, 39.5, crash(0.7), 0.4)
add(drums, 45.5, crash(1.0), 0.5)
# 收尾最后一击
add(drums, 47.0, kick(1.0), 1.0)
add(drums, 47.0, crash(1.0), 0.5)
# 结束低音长音
add(music, 47.0, bass_note(NOTE["A1"], 2.6, 1.0), 0.4)

# ---------------- 4) 侧链 + 混音 ----------------
duck = np.ones(N)
bt = T_GROOVE
while bt < T_END_GROOVE:
    for off in (0.0, 2 * BEAT):
        i = int((bt + off) * SR)
        n = int(0.22 * SR)
        if i + n < N:
            seg = 1 - 0.48 * np.exp(-np.arange(n) / (0.075 * SR))
            duck[i:i + n] = np.minimum(duck[i:i + n], seg)
    bt += BAR

mix = drums * 0.95 + music * duck * 1.0 + lead * 0.9 + fx * 0.9
# 全局淡入淡出（0 前 10ms / 结尾 49.2→50 渐隐）
ai = int(0.01 * SR)
mix[:ai] *= np.linspace(0, 1, ai)
fo = int(1.2 * SR)
mix[-fo:] *= np.linspace(1, 0, fo) ** 1.5

# 总线软限幅
mix = np.tanh(mix * 1.5) / 1.5
peak = np.max(np.abs(mix))
mix = mix / peak * 0.92

# 写立体声（轻微加宽：左右 ±0.6ms 延时 + 轻微不同增益）
d = int(0.0006 * SR)
left = np.concatenate([mix, np.zeros(d)])
right = np.concatenate([np.zeros(d), mix * 0.97])
n = min(len(left), len(right))
st = np.stack([left[:n], right[:n]], axis=1)
pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bgm3d.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", out, "dur", n / SR, "peak", peak)

# 各段 RMS 打印（dBFS）
for a, b in [(0, 3), (3, 4), (4, 10), (10, 15.5), (15.5, 24), (24, 32), (32, 39.5), (39.5, 45.5), (45.5, 47), (47, 50)]:
    seg = mix[int(a * SR):int(b * SR)]
    rms = np.sqrt(np.mean(seg ** 2) + 1e-12)
    print(f"{a:5.1f}-{b:5.1f}s  RMS {20*np.log10(rms+1e-9):6.1f} dB")

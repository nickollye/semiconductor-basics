# -*- coding: utf-8 -*-
"""番外 · 刻蚀机 3D · 50 秒配乐（120 BPM 电子/合成器）
与画面节奏（30 fps，T = 0/90/300/450/570/690/1020/1170/1320/1500 帧）对齐：
  0.0–3.0   HOOK：四拍 kick + 噪声上升；1.5 s（45 帧）等离子体点火 → crash + sub
  3.0–47.5  主律动（Am–F–C–G 循环，每小节 2 s）
  10.0 进腔 / 15.0 进气 / 19.0 双频点火 / 23.0 刻蚀 / 34.0 熄火 / 39.0 回整机 / 44.0 收尾
  30.0（900 帧）OES 终点：加一声高频 ping（音效里再补）
  47.0 最后一击 → 47.5–50.0 渐隐
"""
import numpy as np, wave, os
from scipy.signal import butter, sosfilt

SR = 44100
DUR = 50.0
N = int(SR * DUR)
rng = np.random.default_rng(2026)

BPM = 120.0
BEAT = 60.0 / BPM
BAR = BEAT * 4


def lowpass(x, cut, order=2):
    return sosfilt(butter(order, cut, "lp", fs=SR, output="sos"), x)


def highpass(x, cut, order=2):
    return sosfilt(butter(order, cut, "hp", fs=SR, output="sos"), x)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "bp", fs=SR, output="sos"), x)


def env_adsr(n, a=0.004, d=0.06, s=0.65, r=0.03):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / max(d, 1e-4)))
    rn = int(r * SR)
    if 1 < rn < n:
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
    return s * env_adsr(n, 0.005, 0.08, 0.6, 0.04) * amp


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
    e = np.clip(np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.5), 0, 1)
    return out * e * amp


def crash(amp=1.0):
    n = int(1.6 * SR)
    x = np.arange(n) / SR
    s = highpass(rng.standard_normal(n), 5000) * np.exp(-x * 3.2)
    return s * 0.5 * amp


drums = np.zeros(N)
music = np.zeros(N)
lead = np.zeros(N)
fx = np.zeros(N)


def add(buf, start, sig, g=1.0):
    i = int(round(start * SR))
    if i >= N or i < 0:
        return
    n = min(len(sig), N - i)
    buf[i:i + n] += sig[:n] * g


NOTE = {"A1": 55.00, "F1": 43.65, "C2": 65.41, "G1": 49.00, "A2": 110.0, "C3": 130.81,
        "E3": 164.81, "F3": 174.61, "G3": 196.0, "B3": 246.94, "D4": 293.66, "E4": 329.63,
        "G4": 392.0, "A4": 440.0, "C4": 261.63, "F4": 349.23, "B4": 493.88, "A3": 220.0,
        "E5": 659.25, "A5": 880.0, "C5": 523.25, "G5": 783.99, "D5": 587.33}
CHORDS = [
    {"bass": "A1", "notes": ["A3", "C4", "E4"], "arp": ["A4", "C4", "E4", "A4"]},
    {"bass": "F1", "notes": ["F3", "A3", "C4"], "arp": ["A4", "C4", "F4", "A4"]},
    {"bass": "C2", "notes": ["C4", "E4", "G4"], "arp": ["G4", "E4", "C4", "G4"]},
    {"bass": "G1", "notes": ["G3", "B3", "D4"], "arp": ["B4", "G4", "D4", "B4"]},
]


def chord_at(bar_i):
    return CHORDS[bar_i % 4]


# ---------- 0–3.0 s HOOK ----------
for b in range(6):
    add(drums, b * BEAT, kick(0.95), 1.0)
n_sw = int(1.5 * SR)
sw = highpass(rng.standard_normal(n_sw), 1400) * (np.linspace(0.05, 1.0, n_sw) ** 2.2)
add(fx, 0.0, sw, 0.5)
# 1.5 s 点火
add(drums, 1.5, crash(1.0), 0.55)
add(drums, 1.5, kick(1.0), 1.0)
add(music, 1.5, bass_note(NOTE["A1"], 1.4, 1.0), 0.5)
# 2.6–3.0 riser 进主律动
n_r = int(0.45 * SR)
add(fx, 2.55, highpass(rng.standard_normal(n_r), 2500) * (np.linspace(0, 1, n_r) ** 2.5), 0.28)

# ---------- 3.0–47.5 s 主律动 ----------
T_GROOVE = 3.0
T_END_GROOVE = 47.5
time = T_GROOVE
while time < T_END_GROOVE:
    bar_i = int(round((time - T_GROOVE) / BAR))
    ch = chord_at(bar_i)
    add(drums, time + 0 * BEAT, kick(0.9), 1.0)
    add(drums, time + 2 * BEAT, kick(0.9), 1.0)
    add(drums, time + 3.5 * BEAT, kick(0.55), 1.0)
    add(drums, time + 1 * BEAT, clap(0.9), 1.0)
    add(drums, time + 3 * BEAT, clap(0.9), 1.0)
    for k in range(16):
        st = time + k * (BEAT / 4)
        if k % 4 == 2:
            add(drums, st, hat(True, 0.8), 1.0)
        elif k % 2 == 0:
            add(drums, st, hat(False, 0.9), 1.0)
        else:
            add(drums, st, hat(False, 0.45), 1.0)
    bf = NOTE[ch["bass"]]
    for k in range(8):
        st = time + k * (BEAT / 2)
        f = bf * (2 if k in (5,) else 1)
        add(music, st, bass_note(f, 0.24, 1.0), 0.42)
    arp = ch["arp"]
    for k in range(16):
        st = time + k * (BEAT / 4)
        nname = arp[k % 4] if (k % 8) < 4 else arp[(k + 2) % 4]
        add(music, st, pluck(NOTE[nname], 0.22, 1.0, cut=2200), 0.20)
        if k % 4 == 2:
            add(lead, st, pluck(NOTE[nname] * 2, 0.16, 0.8, cut=3200), 0.10)
    if bar_i % 2 == 0:
        add(music, time - 0.3, pad_chord([NOTE[n] for n in ch["notes"]], BAR * 2 + 0.8, 1.0), 0.28)
    time += BAR

# ---------- 段落强调（秒 = 帧/30） ----------
def accent(t, c=1.0, k=1.0):
    add(drums, t, crash(c), 0.5)
    add(drums, t, kick(k), 1.0)

for t in (3.0, 10.0, 15.0, 23.0, 34.0, 39.0, 44.0):
    accent(t, 0.8, 0.95)

# 19.0 s 双频点火：更重的一击 + 上升
n_sw = int(1.1 * SR)
add(fx, 19.0 - 1.1, highpass(rng.standard_normal(n_sw), 1800) * (np.linspace(0, 1, n_sw) ** 3), 0.3)
add(drums, 19.0, crash(1.0), 0.62)
add(drums, 19.0, kick(1.0), 1.0)
add(music, 19.0, bass_note(NOTE["A1"], 1.6, 1.0), 0.5)

# 23.0–34.0 刻蚀段：加一条高八度琶音（“在刻”的持续推进感）
for i in range(int(11.0 / 0.125)):
    st = 23.0 + i * 0.125
    if st > 33.9:
        break
    ch = chord_at(int((st - T_GROOVE) / BAR))
    nname = ch["arp"][i % 4]
    add(lead, st, pluck(NOTE[nname] * 4, 0.09, 0.5, cut=4200), 0.055)

# 30.0 s 终点：高音 ping（与画面 ENDPOINT 同帧）
for k, f in enumerate((E5 := 659.25, A5 := 880.0)):
    add(lead, 30.0 + k * 0.06, sine(f, 0.5) * np.exp(-np.arange(int(0.5 * SR)) / SR * 7.0), 0.28)

# 34.0–39.0 熄火/出片：鼓组稍收（减少 clap）—— 已在主循环生成，这里加低音持续
add(music, 34.0, bass_note(NOTE["F1"], 1.2, 1.0), 0.35)

# 收尾 44.0–47.5：最后一小节保持，47.0 重击
add(drums, 47.0, kick(1.0), 1.0)
add(drums, 47.0, crash(1.0), 0.5)
add(music, 46.6, pad_chord([NOTE["A3"], NOTE["C4"], NOTE["E4"]], 3.3, 1.0), 0.36)
add(music, 47.0, bass_note(NOTE["A1"], 2.8, 1.0), 0.45)

# ---------- 侧链 + 混音 ----------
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
ai = int(0.01 * SR)
mix[:ai] *= np.linspace(0, 1, ai)
fo = int(1.6 * SR)
mix[-fo:] *= np.linspace(1, 0, fo) ** 1.5
mix = np.tanh(mix * 1.45) / 1.45
peak = np.max(np.abs(mix))
mix = mix / peak * 0.9

d = int(0.0006 * SR)
left = np.concatenate([mix, np.zeros(d)])
right = np.concatenate([np.zeros(d), mix * 0.97])
n = min(len(left), len(right))
st = np.stack([left[:n], right[:n]], axis=1)
pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bgm.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", out, "dur", n / SR, "peak", peak)
for a, b in [(0, 3), (3, 10), (10, 15), (15, 19), (19, 23), (23, 34), (34, 39), (39, 44), (44, 47.5), (47.5, 50)]:
    seg = mix[int(a * SR):int(b * SR)]
    rms = np.sqrt(np.mean(seg ** 2) + 1e-12)
    print(f"{a:5.1f}-{b:5.1f}s  RMS {20*np.log10(rms+1e-9):6.1f} dB")

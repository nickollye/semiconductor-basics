# -*- coding: utf-8 -*-
"""
测试 ChatTTS 读英文 fab 术语的准确度。
同一术语测多种写法，输出 wav 供 ASR 回听比对。
"""
import os, numpy as np, soundfile as sf, torch, ChatTTS

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ptest")
os.makedirs(OUT, exist_ok=True)

print("加载 ChatTTS...", flush=True)
chat = ChatTTS.Chat()
chat.load(compile=False, source="huggingface")
torch.manual_seed(1039)
spk = chat.sample_random_speaker()

PARAMS = ChatTTS.Chat.InferCodeParams(
    spk_emb=spk, temperature=0.25, top_P=0.65, top_K=15,
)

# 每个术语测 3 种写法：(标签, 文本)
CASES = [
    ("passdown-A", "这单子叫 pass down"),
    ("passdown-B", "这单子叫（pass down）"),
    ("passdown-C", "这单子叫 pass，down"),
    ("qual-A",     "要先 qual 才能放货"),
    ("qual-B",     "要先（qual）才能放货"),
    ("qual-C",     "要先 靠 才能放货"),
    ("overlay-A",  "先看 overlay 对不对"),
    ("overlay-B",  "先看（overlay）对不对"),
    ("overlay-C",  "先看 欧佛类 对不对"),
    ("wafer-A",    "这片 wafer 有问题"),
    ("wafer-B",    "这片（wafer）有问题"),
    ("wafer-C",    "这片 威佛 有问题"),
    ("lot-A",      "这个 lot 先压着"),
    ("lot-B",      "这个（lot）先压着"),
    ("lot-C",      "这个 老特 先压着"),
    ("scanner-A",  "这台 scanner 刚修好"),
    ("scanner-B",  "这台（scanner）刚修好"),
    ("scanner-C",  "这台 斯干纳 刚修好"),
]

for tag, text in CASES:
    wavs = chat.infer([text], params_infer_code=PARAMS, use_decoder=True)
    w = wavs[0]
    if isinstance(w, list):
        w = np.array(w)
    sf.write(os.path.join(OUT, f"{tag}.wav"), w, 24000)
    print("ok", tag, flush=True)
print("DONE")

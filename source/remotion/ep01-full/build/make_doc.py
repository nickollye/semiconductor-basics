# -*- coding: utf-8 -*-
"""从 audio/cues.json 生成 脚本.md（保证时间轴与实际配音一致）。"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(ROOT, "audio", "cues.json"), encoding="utf-8"))

tot = d["total"]
mm, ss = int(tot // 60), tot % 60

lines = []
lines.append("# 第一讲《晶体与晶格》· 横屏 1920×1080\n")
lines.append(f"总时长 **{mm} 分 {ss:.0f} 秒**（{tot:.1f} s），11 个章节、"
             f"{sum(len(s['lines']) for s in d['sections'])} 句旁白，语速 {d['rate']}。\n")
lines.append("每句配一个视觉动作，全部在同一个舞台内推进，不靠硬切镜头。\n")

lines.append("## 一、旁白时间轴\n")
for i, s in enumerate(d["sections"], 1):
    lines.append(f"### {i:02d} {s['title']}（{s['start']:.1f}–{s['end']:.1f} s）\n")
    lines.append("| 起 (s) | 字幕 |")
    lines.append("|---|---|")
    for l in s["lines"]:
        lines.append(f"| {l['start']:.1f} | {l['display']} |")
    lines.append("")

lines.append("""## 二、这一版改了什么

| 反馈 | 处理 |
|---|---|
| **音画不同步** | 根因是 mp3 逐段拼接的编码延迟（68 段累积约 1~2 秒）。改为 mp3 → 24 kHz PCM WAV → 按采样点拼接，Remotion 直接播 WAV；成片实测偏移 **1.5 ms** |
| 括号内容不读 | 面间距、面密度改为逐一点名："幺零零面零点五四三纳米；幺幺零面零点三八四……"；方括号晶向读出 u v w |
| 晶面读音 | 统一读"幺零零 / 幺幺零 / 幺幺幺"，字幕仍显示 (100) |
| 面心立方看不出区别 | 14 个格子按 P / I / F / C / H 画出真实带心差别（角点、体心、面心、底心、六棱柱）；右侧三种常用卡片配结构小图 |
| 图文遮挡 | 原胞/晶胞标签移出点阵区、柱状图与悬挂键条分层、V 槽标注重排、所有内容压到 y<890 |
| 节奏 | 语速 +68%，句间 0.08 秒，全片 3 分 12 秒 |

## 三、画面结构

- 统一舞台：左侧主视觉，右侧数据/要点，底部字幕条。
- 11 个章节各一个场景，场景内元素随旁白逐句推进；章节间 14 帧叠化，不黑场。
- 顶部常驻章节序号、名称与进度条。
- 全部矢量绘制（Remotion / React），无外部素材。

## 四、重新生成

```bash
cd D:/workspace/Learning/video/ep01-full

python build/make_voice.py    # 配音 + 按采样点拼接 + cues（文件名带语速）
python build/make_bgm.py      # 原创配乐
cp audio/voice.wav audio/bgm.wav public/

export PATH="/d/WorkBuddyHome/binaries/node/versions/22.22.2-6:$PATH"
npx --no-install remotion render src/index.tsx Ep01Full out/ep01-master.mp4 --codec=h264 --crf=19

# 校验音画同步（输出 lag，单位毫秒）
python build/check_sync.py out/EP01-晶体与晶格-横屏.mp4
```

改文案只动 `script.json`：`t` 给 TTS 念（晶面写"幺零零面"，数字写中文），`d` 给字幕显示（写 (100) 这类符号）。

## 五、发布

**标题**：一块芯片里 5 万亿亿个原子，为什么必须排整齐？

**简介**：单晶、多晶、非晶的区别，点阵与基元，密勒指数，金刚石结构，再到晶向怎么决定刻蚀和划片——半导体第一讲的浓缩版。

**话题**：`#半导体` `#芯片` `#科普` `#硬核知识` `#晶体学`
""")

out = os.path.join(ROOT, "脚本.md")
open(out, "w", encoding="utf-8").write("\n".join(lines))
print("wrote", out, len("\n".join(lines)), "chars")

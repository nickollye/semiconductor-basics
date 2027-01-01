# -*- coding: utf-8 -*-
"""audio_bailian/cues.json → remotion-demo/src-dope3d/lines.ts（30 fps 帧号）"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
CUES = os.path.join(HERE, "audio_bailian", "cues.json")
OUT = r"D:/workspace/remotion-demo/src-dope3d/lines.ts"
FPS = 30

cues = json.load(open(CUES, encoding="utf-8"))
secs = {}
for c in cues:
    secs.setdefault(c["id"], []).append(c)

total_s = max(c["end"] for c in cues)
lines = ["// 由 lessons/12-掺杂/video/audio_bailian/cues.json 自动生成（30fps）", "export type L = {s:number; e:number; d:string; t:string};"]
for i in range(12):
    sid = "s%d" % i
    arr = secs[sid]
    lines.append("export const S%d: L[] = [" % i)
    for c in arr:
        s = int(round(c["start"] * FPS)); e = int(round(c["end"] * FPS))
        lines.append('  {"s": %d, "e": %d, "d": %s, "t": %s},' % (s, e, json.dumps(c["d"], ensure_ascii=False), json.dumps(c["t"], ensure_ascii=False)))
    lines.append("];")
total = int(round(total_s * FPS)) + 12
lines.append("export const TOTAL = %d;" % total)
open(OUT, "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("lines.ts ok  sections", len(secs), "cues", len(cues), "total_frames", total, "(%.1fs)" % (total / FPS))

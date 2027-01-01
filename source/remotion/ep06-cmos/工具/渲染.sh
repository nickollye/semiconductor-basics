#!/usr/bin/env bash
# EP06 渲染入口：几何自检不过就不渲染
#
# 用法：
#   bash 工具/渲染.sh              渲染全片
#   bash 工具/渲染.sh cover        只出封面
#   bash 工具/渲染.sh skip         跳过自检（不推荐）

set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEMO="/d/workspace/remotion-demo"
NODE="/d/WorkBuddyHome/binaries/node/versions/22.22.2-6"
export PATH="$NODE:$PATH"

echo "──────────────────────────────────────"
echo " 1. 几何自检（引线是否悬空）"
echo "──────────────────────────────────────"
node "$ROOT/工具/验几何.mjs"

echo ""
echo "──────────────────────────────────────"
echo " 2. 硬编码坐标扫描"
echo "──────────────────────────────────────"
/d/WorkBuddyHome/binaries/python/versions/3.13.12/python.exe "$ROOT/工具/查引线.py" | tail -6

echo ""
echo "──────────────────────────────────────"
echo " 3. 同步源码到渲染目录"
echo "──────────────────────────────────────"
rm -rf "$DEMO/src-ep06"
cp -r "$ROOT/src" "$DEMO/src-ep06"
cp "$ROOT/audio/voice.wav" "$DEMO/public/voice06.wav"
echo "已同步"

echo ""
echo "──────────────────────────────────────"
echo " 4. 渲染"
echo "──────────────────────────────────────"
cd "$DEMO"

case "${1:-full}" in
  cover)
    "$DEMO/node_modules/.bin/remotion" still src-ep06/index.tsx Cover43 "out-Cover43.png" --frame=0 --overwrite
    "$DEMO/node_modules/.bin/remotion" still src-ep06/index.tsx Cover34 "out-Cover34.png" --frame=0 --overwrite
    echo "封面已出 → out-Cover43.png / out-Cover34.png"
    ;;
  *)
    "$DEMO/node_modules/.bin/remotion" render src-ep06/index.tsx Ep06CMOS "out-ep06.mp4" \
      --codec=h264 --crf=21 --concurrency=2
    ;;
esac

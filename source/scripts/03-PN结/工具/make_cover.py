# -*- coding: utf-8 -*-
"""生成第三讲投稿封面：横屏 1920x1080 / 竖版 600x800 / 缩略 110x147"""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

BASE = r"D:/workspace/Learning/lessons/03-PN结/视频/封面/base.png"
OUT = r"D:/workspace/Learning/lessons/03-PN结/视频/封面"
FONT_B = r"C:/Windows/Fonts/msyhbd.ttc"
FONT_R = r"C:/Windows/Fonts/msyh.ttc"

P = (255, 95, 109)     # P 型红
N = (92, 200, 232)     # N 型蓝
OK = (255, 209, 102)   # 强调黄
INK = (234, 241, 250)
DIM = (123, 138, 160)
BG = (6, 9, 16)


def font(path, size):
    return ImageFont.truetype(path, size)


def cover_base(size, dark=0.55, zoom=1.0):
    """裁切底图到目标比例，压暗"""
    w, h = size
    im = Image.open(BASE).convert("RGB")
    # 裁掉顶部 96px（章节条）与底部 150px（字幕带）
    im = im.crop((0, 300, im.width, im.height - 160))
    sw, sh = im.size
    target = w / h
    cur = sw / sh
    if cur > target:
        nw = int(sh * target)
        im = im.crop(((sw - nw) // 2, 0, (sw + nw) // 2, sh))
    else:
        nh = int(sw / target)
        top = int((sh - nh) * 0.42)
        im = im.crop((0, top, sw, top + nh))
    im = im.resize((w, h), Image.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1 - dark)
    return im


def vignette(im, strength=0.72):
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(mask)
    d.ellipse([-w * 0.25, -h * 0.35, w * 1.25, h * 1.35], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(w // 8))
    dark = Image.new("RGB", (w, h), (0, 0, 0))
    return Image.composite(im, Image.blend(im, dark, strength), mask)


def shade_left(im, frac=0.62, alpha=0.86):
    """左侧渐变遮罩，保证文字可读"""
    w, h = im.size
    grad = Image.new("L", (w, 1), 0)
    px = grad.load()
    cut = int(w * frac)
    for x in range(w):
        px[x, 0] = int(255 * alpha) if x < cut * 0.55 else int(
            max(0, 255 * alpha * (1 - (x - cut * 0.55) / (cut * 0.45))))
    grad = grad.resize((w, h))
    dark = Image.new("RGB", (w, h), (4, 7, 12))
    return Image.composite(dark, im, grad)


def draw_h():
    W, H = 1920, 1080
    im = cover_base((W, H), dark=0.30)
    im = vignette(im, 0.66)
    im = shade_left(im, 0.66, 0.88)
    d = ImageDraw.Draw(im, "RGBA")

    # 左上：系列标
    d.line([(96, 96), (156, 96)], fill=OK, width=5)
    d.text((96, 122), "半导体基础 · 第三讲", font=font(FONT_R, 34), fill=DIM)

    # 主标题
    d.text((92, 208), "PN 结", font=font(FONT_B, 168), fill=INK)

    # 副标
    d.text((100, 400), "两块掺杂的硅贴在一起", font=font(FONT_R, 46), fill=DIM)
    d.text((100, 464), "中间凭空出现 0.7 伏", font=font(FONT_R, 46), fill=INK)

    # 三个关键词
    tags = [("P 型 · 硼", P), ("耗尽区", OK), ("N 型 · 磷", N)]
    x = 100
    for t, c in tags:
        f = font(FONT_R, 30)
        tw = d.textlength(t, font=f)
        d.rounded_rectangle([x, 566, x + tw + 44, 626], radius=10,
                            fill=(c[0], c[1], c[2], 30), outline=(c[0], c[1], c[2], 140), width=2)
        d.text((x + 22, 580), t, font=f, fill=c)
        x += tw + 68

    # 底部
    d.text((100, 946), "0.33 μm 的耗尽区 · 4.9 分钟讲透", font=font(FONT_R, 32), fill=DIM)

    # 右下角标
    d.text((1790, 990), "EP03", font=font(FONT_B, 34), fill=(*DIM, 190), anchor="ra")

    im.save(os.path.join(OUT, "封面-横屏.png"), quality=95)
    return im


def draw_v():
    W, H = 600, 800
    im = cover_base((W, H), dark=0.28)
    im = vignette(im, 0.60)

    # 上部压暗，便于放字
    top = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    td = ImageDraw.Draw(top)
    td.rectangle([0, 0, W, 330], fill=(4, 7, 12, 208))
    td.rectangle([0, 640, W, H], fill=(4, 7, 12, 214))
    im = Image.alpha_composite(im.convert("RGBA"), top).convert("RGB")

    d = ImageDraw.Draw(im, "RGBA")
    d.line([(46, 54), (94, 54)], fill=OK, width=4)
    d.text((46, 74), "半导体基础 · 第三讲", font=font(FONT_R, 22), fill=DIM)

    d.text((44, 122), "PN 结", font=font(FONT_B, 96), fill=INK)
    d.text((46, 238), "凭空出现的 0.7 伏", font=font(FONT_B, 34), fill=OK)

    d.text((46, 668), "两个掺杂的硅贴在一起", font=font(FONT_R, 24), fill=DIM)
    d.text((46, 704), "中间自己长出一层电场", font=font(FONT_R, 24), fill=INK)
    d.text((46, 752), "0.33 μm · 4.9 min", font=font(FONT_R, 21), fill=(*DIM, 200))

    im.save(os.path.join(OUT, "封面-竖版-600x800.png"), quality=95)
    return im


def draw_thumb(_=None):
    W, H = 110, 147
    im = cover_base((W, H), dark=0.34)
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 0, W, 56], fill=(4, 7, 12, 190))
    d.text((7, 8), "PN 结", font=font(FONT_B, 26), fill=INK)
    d.text((7, 36), "0.7 V", font=font(FONT_B, 17), fill=OK)
    im.save(os.path.join(OUT, "缩略图-110.png"), quality=95)


if __name__ == "__main__":
    h = draw_h()
    v = draw_v()
    draw_thumb(v)
    for f in ["封面-横屏.png", "封面-竖版-600x800.png", "缩略图-110.png"]:
        p = os.path.join(OUT, f)
        sz = Image.open(p).size
        print(f, sz, round(os.path.getsize(p) / 1024), "KB")

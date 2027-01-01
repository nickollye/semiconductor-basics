import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT_ZHI = "D:/workspace/Learning/video/ep06-cmos/fonts/ZhiMangXing-Regular.ttf"
SRC = "_s.png"

def metal_text(canvas, x, y, text, font, skew=-6, stroke_w=5, white_stroke=True,
               stops=None):
    """白色描边 + 渐变填充"""
    if stops is None:
        stops = [(0.00,(120,190,235)), (0.16,(235,248,255)), (0.26,(255,255,255)),
                 (0.40,(196,228,250)), (0.58,(64,132,196)), (0.78,(28,88,158)),
                 (1.00,(12,44,92))]
    sc = (255,255,255,235) if white_stroke else (10,30,54,240)

    tmp = Image.new('RGBA', canvas.size, (0,0,0,0))
    d = ImageDraw.Draw(tmp)
    d.text((x,y), text, font=font, fill=(255,255,255,255),
           stroke_width=stroke_w, stroke_fill=sc)
    if skew:
        W, H = tmp.size
        # 先取文字的实际包围盒，用它算偏移（用画布高度会整体右移很夸张）
        bb0 = ImageDraw.Draw(tmp).textbbox((x, y), text, font=font,
                                           stroke_width=stroke_w)
        th = bb0[3] - bb0[1]
        dxs = (th * np.tan(np.radians(skew))) / 2
        tmp = tmp.transform((W, H), Image.AFFINE,
                            (1, np.tan(np.radians(skew)), -dxs, 0, 1, 0),
                            resample=Image.BICUBIC)
    mask = tmp.split()[3]
    bb = mask.getbbox()
    if not bb: return
    ty0, ty1 = bb[1], bb[3]
    W,H = canvas.size
    g = Image.new('RGB',(W,H)); gd = ImageDraw.Draw(g)
    for yy in range(H):
        t = 0.0 if yy<ty0 else (1.0 if yy>ty1 else (yy-ty0)/max(1,ty1-ty0))
        for k in range(len(stops)-1):
            p0,c0 = stops[k]; p1,c1 = stops[k+1]
            if p0<=t<=p1:
                f=(t-p0)/max(1e-6,p1-p0)
                col=tuple(int(c0[j]+(c1[j]-c0[j])*f) for j in range(3)); break
        else:
            col=stops[-1][1]
        gd.line([(0,yy),(W,yy)], fill=col)
    # 深色投影只垫在描边外侧
    sh = Image.new('RGBA', canvas.size, (0,0,0,0))
    sh.paste((0,0,0,160),(0,0),mask)
    sh = sh.filter(ImageFilter.GaussianBlur(16))
    canvas.alpha_composite(sh,(7,11))
    canvas.paste(g,(0,0),mask)

def make(w,h,out,vertical=False):
    src = Image.open(SRC).convert('RGB')
    body = src.crop((500, 405, 1440, 790))
    bg = body.resize((w,h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(60))
    canvas = Image.eval(bg, lambda v: int(v*0.24)).convert('RGBA')

    ratio = 0.96 if vertical else 0.88
    sc = (w*ratio)/body.width
    bw,bh = int(body.width*sc), int(body.height*sc)
    b2 = body.resize((bw,bh), Image.LANCZOS)
    b2 = Image.eval(b2, lambda v: min(255,int(v*1.34+12)))
    px,py = (w-bw)//2, int(h*(0.585 if vertical else 0.700)) - bh//2

    yy,xx = np.mgrid[0:bh,0:bw]
    dxx = np.minimum(xx,bw-1-xx)/(bw*0.10)
    dyy = np.minimum(yy,bh-1-yy)/(bh*0.10)
    mask = Image.fromarray((np.clip(np.minimum(dxx,dyy),0,1)**1.7*255).astype(np.uint8),'L')

    for radius,color,strength in [(0.075,(110,200,235),220),(0.042,(190,235,250),170)]:
        gl = Image.new('RGBA',(bw,bh),(0,0,0,0))
        gl.paste(color+(strength,),(0,0),mask)
        gl = gl.filter(ImageFilter.GaussianBlur(int(min(bw,bh)*radius)))
        lay = Image.new('RGBA',(w,h),(0,0,0,0))
        lay.paste(gl,(px,py),gl)
        canvas.alpha_composite(lay)
    canvas.paste(b2,(px,py),mask)

    # ===== 主标题：整体再大两号 =====
    # 字号自适应：总宽不超过 92% 画布
    fs = int(w * 0.118)
    tmpd = ImageDraw.Draw(Image.new('RGBA',(10,10)))
    while True:
        fb = int(fs * 1.52)
        f_s = ImageFont.truetype(FONT_ZHI, fs)
        f_b = ImageFont.truetype(FONT_ZHI, fb)
        total = sum(tmpd.textlength(t, font=f)
                    for t, f in [("一颗",f_s),("芯片",f_b),("的诞生",f_s)])
        if total <= w * 0.84 or fs < 40:
            break
        fs -= 2

    parts = [("一颗",f_s),("芯片",f_b),("的诞生",f_s)]
    ws = [tmpd.textlength(t,font=f) for t,f in parts]

    x = (w-total)//2
    y_top = int(h*0.088)
    y_bottom = y_top + int(fb*0.88)

    for (t,f),wd in zip(parts,ws):
        if f is f_b:
            metal_text(canvas,int(x),y_top,t,f,stroke_w=5,white_stroke=True)
        else:
            bb_ = f.getbbox(t); hh = bb_[3]-bb_[1]
            metal_text(canvas,int(x),int(y_bottom-hh),t,f,stroke_w=5,white_stroke=True)
        x += wd

    # ===== 副标题：志莽行书 + 黄色渐变 + 白描边 + 右对齐 =====
    sub_fs = int(w * (0.044 if vertical else 0.055))
    f_sub = ImageFont.truetype(FONT_ZHI, sub_fs)
    sub = "从沙子到处理器"
    # 右对齐到主标题右边界（主标题右边界 = x 起点 + 总宽，含 skew 左偏补偿）
    bb_sub = f_sub.getbbox(sub)
    real_w = bb_sub[2] - bb_sub[0]
    title_right = (w + total) // 2                 # 主标题右边界
    sx = title_right - int(real_w * (1.38 if vertical else 1.22))
    sx = max(int(w * 0.045), min(sx, w - real_w - int(w * 0.05)))      # 右对齐

    gold = [(0.00,(253,250,224)), (0.18,(255,240,170)), (0.34,(255,214,110)),
            (0.52,(255,192,60)), (0.70,(232,158,42)), (0.86,(196,128,24)),
            (1.00,(150,96,16))]
    metal_text(canvas, sx, y_bottom + int(h*0.026), sub, f_sub,
               stroke_w=5, white_stroke=True, stops=gold)

    canvas.convert('RGB').save(out,quality=95)
    print(f'{out} {w}×{h}  fs={fs} sub={int(w*0.062)}')

if __name__ == "__main__":
    make(1600,1200,'封面-4x3-1600x1200.png')
    make(1200,1600,'封面-3x4-1200x1600.png',vertical=True)
    for name,out in [('封面-4x3-1600x1200.png','缩略图-110px.png'),
                     ('封面-3x4-1200x1600.png','缩略图-3x4-110px.png')]:
        im = Image.open(name); r = 110/im.width
        im.resize((110,int(im.height*r)), Image.LANCZOS).save(out,quality=92)

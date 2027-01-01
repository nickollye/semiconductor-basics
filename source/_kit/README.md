# 视频制作工具包（_kit）

做「半导体基础」系列攒下来的可复用件。新开一集时直接拷走，不要从零写。

---

## 目录

```
_kit/
├── renderer/
│   ├── device2d-pro.tsx   器件剖面精绘渲染器（渐变/纹理/发光/投影 + 锚点系统 + Callout）
│   ├── fx.tsx             粒子系统（Band 成排电子、Stream 单点流）
│   └── world.tsx          调色板 PAL、字体、Title
├── motion.tsx             动效原语（eo/eio/pop/seg/lerp）+ Stage/Meter/ScanBand
├── make_voice.py          逐句配音 + 按采样点精确拼接
└── _script-template.json  脚本结构模板
```

---

## 一、新开一集的完整流程

```bash
# 1. 建目录
mkdir -p video/epNN-xxx/{src,build,public,out,audio}

# 2. 拷工具
cp -r video/_kit/renderer video/epNN-xxx/src/
cp video/_kit/motion.tsx video/epNN-xxx/src/
cp video/_kit/make_voice.py video/epNN-xxx/build/
cp video/_kit/_script-template.json video/epNN-xxx/script.json
cp video/ep05-mos/public/bgm.wav video/epNN-xxx/public/

# 3. 写脚本（script.json）→ 给用户审 → 再往下

# 4. 配音
python build/make_voice.py     # 产出 audio/voice.wav + src/cues.ts

# 5. 写幕（scenes.tsx）→ 渲染 → 抽帧自查
```

---

## 二、脚本格式（script.json）

```json
{
  "title": "...",
  "voice": "zh-CN-YunxiNeural",
  "rate": "+35%",
  "gap": 0.12,
  "sections": [
    {"id": "intro", "title": "电压控制",
     "lines": [{"key": "a1", "t": "给 TTS 的读法", "d": "给字幕的字"}]}
  ]
}
```

**铁律**：
- `rate` 固定 `+35%`、`gap` 固定 `0.12`，不要每讲自己定（慢一半，用户能立刻听出来）
- `t` 和 `d` 双字段：TTS 读不准的写 `t`，字幕显示正确的写 `d`
  - 「栅极」→ `t: "山极"`、`d: "栅极"`
  - 「CMOS」→ `t: "西莫斯"`、`d: "CMOS"`
  - 数字、缩写、化学式同理
- 每条 `t` 不超过 40 字，一句话一个语义单元
- 结尾不要「下一讲预告」，不要点赞关注引导

---

## 三、器件渲染器（device2d-pro.tsx）

### 3.1 精绘靠什么

| 手段 | 实现 |
|---|---|
| 层内渐变 | `linearGradient` 每层 3 个 stop（上亮下暗） |
| 晶格纹理 | `<pattern>` 小圆点阵；衬底 28px、n⁺ 区 14px 更密更亮 |
| 金属高光 | 斜向渐变 `x1=0 y1=0 x2=0.6 y2=1` + 顶部白亮带 |
| 玻璃感栅氧 | 半透明渐变 + 顶边白线 |
| 发光 | `feGaussianBlur` + `feMerge`（`#glow` / `#glowS`） |
| 投影 | `feDropShadow dy=7 stdDeviation=9`（`#drop`） |
| 球体质感 | 底色圆 + 左上 45° 小白点高光（`EPro` / `HPro`） |

**纯色块做不出质感，必须上这七样中的至少四样。**

### 3.2 换器件时改什么

只改文件顶部的常量，下面全自动跟着走：

```ts
export const L = { wSub, yBot, hSub, hSD, wSD, hOx, hGate, wGate, gap };
export const Y = { subTop, sdBot, oxTop, gateTop };   // 由 L 推导
export const X = { subL, srcL, srcR, drnL, drnR, gateL, gateR };
export const CH = { x0: X.srcR, x1: X.drnL, yTop, yBot };
```

### 3.3 锚点系统（★ 最关键）

**所有引线端点必须从 `A` 常量取，禁止手填坐标。**

```ts
export const A = {
  gateTop:  [CX, Y.gateTop + 16],   // 注意 +16：落在栅极「体内」，不是上边缘
  srcTop:   [X.srcR - L.wSD/2, Y.sdTop + 34],
  drnTop:   [X.drnL + L.wSD/2, Y.sdTop + 34],
  chanL:    [CH.x0 + 20,  Y.subTop + 14],
  chanMid:  [(CH.x0+CH.x1)/2, Y.subTop + 14],
  chanR:    [CH.x1 - 40,  Y.subTop + 14],   // 留量，别贴漏极
  oxLeft / oxRight / oxMid,
  gateLeft / gateRight,
  subDeepLeft / subMidDeep / subBot,
};
```

**为什么要 +16 / +34 而不是直接用边界值**：锚点放在结构边界线上时，半个圆点会飘在空中。必须往结构体内推 15–35px。

### 3.4 坐标系分离（★ 最容易踩）

```tsx
// 线走「器件局部坐标」—— 跟随缩放，指得准
<g transform={`translate(960,748) scale(${z}) translate(-960,-540)`}>
  <line x1={at[0]} y1={at[1]} x2={lx} y2={ly}/>
</g>

// 文字走「屏幕坐标」—— 不缩放，不出界
<text x={tx} y={ty}>{text}</text>
```

中间用反变换换算：`lx = (tx - 960) / z + 960`

**两个坑**：
1. 线的坐标和文字的坐标如果不分开，文字会被放大 1.24 倍 → 右边缘吃字
2. `Stage` 的 z 如果在幕内变化（推近动画），Callout 的 z 就对不上 → 引线**缓慢漂移**，抽单帧看不出来

**⇒ 定死：`Stage` 用固定 `Z = 1.24`，取消幕内推近。**

### 3.5 文字安全区

按 1920 宽设计时：
- 右侧文字起点 **≤ 1460**（再往右两行字就出界）
- 左侧文字用 `anchor="end"` 时终点 **≥ 420**
- 副行在正文下方 32px，字号 18–19

---

## 四、动效规范

### 4.1 每幕至少三处在动

用户判定「动效够不够」的标准：**任何时刻画面里都有东西在动**。

三种做法：
1. **数字滚动**（`Meter`）—— 电压/电流从 0 涨到目标值
2. **粒子常流**（`Band` / `EPro` 循环）—— 电子、空穴
3. **图形生长**（`strokeDashoffset` / `clipPath` 展开）—— 曲线、沟道、引线

**兜底**：`ScanBand` 常驻扫描光带，保证最差情况下也有动。

### 4.2 入场用回弹，不用淡入

```tsx
// ❌ 平淡
opacity={k}

// ✅ 有质感
transform={`translate(${x},${y}) scale(${0.86 + 0.14 * pop(k)}) translate(${-x},${-y})`}
opacity={Math.min(1, k * 2.2)}
```

### 4.3 元素分阶段入场，不要一次全给

参照片（抖音「韬化学」）的做法：瓶子 → ×1000 数字 → 红框问句，三步不同时。
每步间隔 8–15 帧。

---

## 五、渲染

### 5.1 必须分段

整段 2950 帧一次渲染会卡死（发光滤镜在某些帧开销暴增）。

```bash
for i in 0 1 2 3 4 5 6 7; do
  a=$((i*1468)); b=$((a+1467)); [ $i -eq 7 ] && b=11740
  remotion render src/index.tsx Ep05MOS out/r$i.mp4 \
    --frames=$a-$b --codec=h264 --crf=21 --concurrency=3
done
```

**每段 ≈1468 帧，2–3 分钟出片。**

### 5.2 拼接 + 混音

```bash
printf "file 'r0.mp4'\n..." > l.txt
ffmpeg -f concat -safe 0 -i l.txt -an -c:v copy all.mp4
ffmpeg -i all.mp4 -i voice.wav -i bgm.wav \
  -filter_complex "[2:a]volume=0.15[b];[1:a][b]amix=inputs=2:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest out.mp4
```

---

## 六、已踩过的坑（省下下次的时间）

| 坑 | 现象 | 解法 |
|---|---|---|
| `<Sequence>` 放进 `<svg>` | 整幕全空，不报错 | 用条件渲染 `{f<A ? <Act1 f={f}/> : <Act2 f={f-A}/>}`，`f` 用 prop 传 |
| `{cond && <path d={`...`} />}` | esbuild 报 `Expected "}"` | 加括号 `{cond && (<path .../>)}` |
| 段边界跳帧 | 页码突然跳回 01/18 | `findIndex` 落空时取「最后一个已开始的段」 |
| 反型层画到氧化层里 | 电泳在 SiO₂ 中跑 | 沟道从硅表面**往下**长（`ys` 到 `ys+h`），不是往上 |
| 电子束宽度乱变 | 一眼假 | 列数=电流，宽度=截面。宽度变而列数不变 = 电流密度下降（对）；两个都变 = 电流凭空变大（错） |
| 元素等台词才出现 | 幕初 2–3 秒只有标题 | 静态框架（坐标轴、曲线框）用 `beats[0]+4` 就出 |

---

## 七、交付前自检

```
[ ] 每幕都有器件小图（`MiniDevice`，右下角）
[ ] 没有 >1.5 秒的完全静止段
[ ] 每条引线端点落在结构「体内」，不在边界线上
[ ] 所有文字在 1460/420 安全区内
[ ] 反型层/沟道在硅表面之下（抽帧确认）
[ ] 字幕与画面结论不矛盾（尤其电压值与沟道状态）
[ ] 音画同步 <30 ms（build/check_sync.py）
[ ] 结尾无「下一讲预告」
```

---

## 八、封面设计规范（2026-11-23 按参考片重定）

早期封面是「器件占满 + 标题压底部」，后来对比抖音同类爆款，改成**标题当主角、器件当装饰**。差别巨大。

### 三条核心

**1. 标题占上半部 40%，巨大且立体**

```svg
<defs>
  <!-- 金属渐变：上亮 → 中白 → 下深，制造"圆柱反光" -->
  <linearGradient id="tFill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#dff0ff"/>
    <stop offset="22%" stop-color="#8dc4ec"/>
    <stop offset="42%" stop-color="#ffffff"/>   <!-- 中间这道白是关键 -->
    <stop offset="58%" stop-color="#5f9fd6"/>
    <stop offset="100%" stop-color="#1b4d7d"/>
  </linearGradient>
  <filter id="tShadow">
    <feDropShadow dx="0" dy="10" stdDeviation="7" flood-color="#000" flood-opacity="0.72"/>
  </filter>
</defs>

<text fill="url(#tFill)" stroke="#061420" stroke-width="15" paint-order="stroke"
      filter="url(#tShadow)" font-weight="900">MOS</text>
```

四个要素缺一不可：**渐变填充 + 中间白高光带 + 深色描边（paint-order=stroke）+ 投影**。

**2. 器件退到下部 1/3，两侧留空**

不要铺满。宽度约占画面 70%，居中或偏一侧，让背景渐变透出来。

器件本身要**极简**——只留三块（衬底/源漏/栅极）+ 一条沟道色带，不要标注、不要引线、不要数据。

**3. 深色径向渐变背景 + 发光粒子**

```svg
<radialGradient id="bgG" cx="50%" cy="42%" r="72%">
  <stop offset="0%" stop-color="#12314f"/>   <!-- 中心偏亮 -->
  <stop offset="45%" stop-color="#0a1a2c"/>
  <stop offset="100%" stop-color="#04080e"/> <!-- 四周压到近黑 -->
</radialGradient>
```

发光粒子（2–3 个）用径向渐变从白到透明 + 外发光滤镜，是画面里唯一的「亮点」，视线会被吸过去。

### 配色

| 元素 | 颜色 |
|---|---|
| 主标题 | 金属蓝渐变 #dff0ff → #fff → #1b4d7d |
| 副标题 | 橙色渐变 #ffe9b0 → #ffb340 → #c26a12 |
| 背景 | #12314f → #0a1a2c → #04080e |
| 衬底 | #4a5a6e → #151c26 |
| 源漏 | #3f9fc4 → #0d2f44 |
| 栅极 | #c9d8e8 高光 + #3a4859 底 |

### 对比：旧版为什么差

| | 旧版 | 新版 |
|---|---|---|
| 视觉重心 | 器件（占满） | 标题（巨大） |
| 标题处理 | 平面白字 | 渐变 + 描边 + 投影 |
| 背景 | 平涂深蓝 | 径向渐变 + 光晕 |
| 器件 | 全部细节 + 引线 | 三块剪影 + 发光点 |
| 留白 | 无 | 上下都留，但不空（有渐变） |

### 竖版 vs 横版

- **竖版 3:4**：标题「MOS管」同行（MOS 大、管稍小），副标题在下，器件在最下 1/3
- **横版 4:3**：标题左上堆叠，器件右下，形成对角构图

两版共用同一套 `Defs` 和 `Device` 组件，只调 `transform` 和字号。

---

## 九、配音文本的三道关（2026-11-23 加，血泪）

EP05 全片把「栅」读成了 zhà，因为只替换了「栅极」这个词，漏了「栅压」「绝缘栅」「栅和沟道」。
**教训：中文多音字和英文缩写同等重要，甚至更容易翻车，因为你会以为自己已经处理过了。**

### 第一道：多音字按「字」扫，不按「词」替换

```bash
python 工具/多音字自查.py --dir video    # 扫所有 script.json
```

脚本会按字列出所有含该字的句子，标出「必须改」和「需确认」。

**高风险字清单**（TTS 确定会读错）：

| 字 | 正确 | 错误读法 | 触发词 |
|---|---|---|---|
| 栅 | shān | zhà | 栅极、栅压、栅氧、绝缘栅、栅长 |
| 重 | zhòng | chóng | 重掺杂、重掺 |
| 模 | mú | mó | 模板、模样 |
| 曝 | bào | pù | 曝光 |
| 薄 | báo | bó | 薄膜、薄层 |
| 转 | zhuàn | zhuǎn | 旋转、转动 |

### 第二道：英文缩写 / 化学式转写

CMOS→西莫斯、MOSFET→莫斯费特、DRAM→迪拉姆、KOH→氢氧化钾、SiO₂→二氧化硅。
脚本的 `ABBR` 表里有常用清单。

### 第三道：数字与单位

- 数字写中文：「2.2 V」→「二点二伏」
- 单位读全称：「nm」→「纳米」、「μm」→「微米」
- 晶面指数读法：「(100)」→「幺零零」

### 下标写法

| 场景 | 写法 |
|---|---|
| HTML 文档 | `V<sub>GS</sub>` |
| 视频字幕 | `Vgs`（驼峰，**不要** `V_GS`） |

---

## 十、不要加的动效（2026-11-23 用户否决）

**横向扫描光带**（`ScanBand`，一道淡蓝竖带从左往右循环扫过）——观感一般，**以后不要加**。

当时的动机是「兜底：保证任何时刻画面里都有东西在动」，但代价是：
- 它和内容无关，纯装饰，观众会觉得"在刷屏"
- 每 3 秒一次横穿全屏，节奏上很吵
- 真正需要的是**器件和文字自己的动效**，不是盖一层扫描线

### 正确的兜底方式

不要用全局扫描线。要在**具体元素**上找持续微动：

| 元素 | 微动方式 |
|---|---|
| 载流子 | 循环流动（本来就有） |
| 电压/电流数字 | 缓慢滚读或轻微跳动 |
| 曲线 | 描边重绘或末端游标 |
| 高亮区 | 呼吸（opacity 0.7↔1.0，周期 2 秒） |
| 器件层 | 表面高光缓慢移动 |

如果这一幕实在没有可动的东西，说明**这一幕的画面设计有问题**，该补内容，不是该加扫描线。

---

## 十一、配音引擎选型（2026-11-28 定）

### 当前选择：ChatTTS + seed 1039

```python
import ChatTTS, torch
chat = ChatTTS.Chat()
chat.load(compile=False, source="huggingface")

torch.manual_seed(1039)          # ← 这一行决定音色，别改
spk = chat.sample_random_speaker()

params = ChatTTS.Chat.InferCodeParams(
    spk_emb=spk,
    temperature=0.25,             # 低一点更稳，减少胡说
    top_P=0.65,
    top_K=15,
)
wavs = chat.infer([text], params_infer_code=params, use_decoder=True)
```

**实测**：CPU（R5 4600H）约 4 倍实时。一集 6 分钟的片子，配音约 25 分钟。

### 为什么不用 edge-tts

edge-tts（云健/云希）是**朗读**，一条直线念到底，AI 味重。
ChatTTS 是**说话**，会自己加停顿和语气填充，活人感强得多。

代价：音色随机。必须用固定 seed 才能保证全片一致。

### 已知限制

| 问题 | 处理 |
|---|---|
| 中文冒号 `：` 不支持 | 脚本里换成 `，` 或删掉 |
| 英文缩写读字母 | 照旧用 `t` 字段写读音（CMOS→西莫斯） |
| 多音字 | 照旧跑 `工具/多音字自查.py` |
| 长文本音色漂移 | 每句独立合成（**不要**把整段丢进去） |
| 尾部可能拖音 | 合成后裁掉尾部静音，超过 0.8 秒的截断 |

### 试过但没选

| 引擎 | 为什么不用 |
|---|---|
| edge-tts 全家 | AI 味重，朗读感 |
| 云健 + 后期活化 | 治标不治本 |
| ChatTTS 其他 seed | 声线多但都偏年轻随意，缺"浑厚" |

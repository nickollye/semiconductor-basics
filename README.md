# 半导体基础知识

从**晶体结构**一路讲到**工艺流程**的图文教程、原创插图与教学视频 —— 零基础也能一步步看懂「芯片是怎么做出来的」。

> 视频合集名：**半导体基础知识 AI 讲解** · 内容由 AI 生成，经多轮自检与人工审校

## 目录

| 目录 | 放什么 |
|---|---|
| [`docs/`](docs/) | 📖 每讲图文知识文档（**单文件 HTML**，双击即看，无外部依赖；含图、公式、速记数字、自测题、分镜） |
| [`notes/`](notes/) | 📝 每讲配套资料：视频脚本 / 大纲 / 配音稿 / 自测考卷 / 投稿文案 / 封面与缩略图 |
| [`assets/`](assets/) | 🎨 插图源文件：`figNN.svg`（矢量，可改）+ `png/`（2× 导出）+ `3d/`（three.js 3D 模型小工坊） |
| [`source/`](source/) | 🛠 制作源码：Remotion 视频工程、文档构建脚本（`doc-build/`）、配音脚本（`scripts/`）、`_kit/` 工具包、[`制作流程.md`](source/制作流程.md) |
| [`tools/`](tools/) | 🔧 小工具：`导出SVG.py`、`导出PNG.py`、`多音字自查.py` |
| [`videos/`](videos/README.md) | 🎬 成片索引 —— 22 个 mp4（约 730 MB）在 **Releases** 提供下载，不进 git |

## 课程目录

| 讲 | 文档 | 主题 | 成片（下载见 [videos/](videos/README.md)） |
|---|---|---|---|
| 01 | [晶体与晶格](docs/01-晶体与晶格/01-晶体与晶格.html) | 晶体 / 多晶 / 非晶、点阵与晶胞、密勒指数、金刚石结构、缺陷、晶格振动 | EP01 横屏 3:13、EP01-1.1 竖版 1:00 |
| 02 | [能带与载流子](docs/02-能带与载流子/02-能带与载流子.html) | 能带、费米能级、本征/掺杂载流子浓度、迁移率与电阻率 | EP02 4:50 |
| 03 | [PN 结与器件](docs/03-PN结/03-PN结.html) | PN 结的形成、内建电势、正偏/反偏、击穿、结电容 | EP03 4:54 |
| 04 | [双极晶体管](docs/04-BJT/04-BJT.html) | BJT 工作原理：小的怎么控大的 | EP04 6:16（附风格样片 0:24） |
| 04* | [工艺流程（旧版）](docs/04-工艺流程/04-工艺流程.html) | 最早的工艺流程讲，后由 07 取代；留档 | — |
| 05 | [MOS 管](docs/05-MOS/05-MOS.html) | 栅极电压怎么变出一条沟道、阈值电压、反型层 | EP05 6:31（附 2 段 demo） |
| 06 | [CMOS](docs/06-CMOS/06-CMOS.html) | 从反相器到 FinFET | EP06 5:48 |
| 07 | [工艺流程](docs/07-工艺流程/07-工艺流程.html) | 前道与后道（另有 3 个旧版留档于 `docs/07-工艺流程/archive/`） | EP07 3:42 |
| 08 | [氧化](docs/08-氧化/08-氧化.html) | 硅自己长出一层玻璃：Deal-Grove 模型、干氧/湿氧 | 氧化 5:29 |
| 09 | [光刻](docs/09-光刻/09-光刻.html) | 把图形印进硅里：曝光、分辨率、DUV/EUV | 光刻 6:35 |
| 10 | [刻蚀](docs/10-刻蚀/10-刻蚀.html) | 把图形刻进材料里：湿法 / 干法、各向异性、CCP/ICP | 刻蚀 8:41、刻蚀 3D 8:41 |
| 12 | [掺杂](docs/12-掺杂/12-掺杂.html) | 把杂质精确打进硅里：离子注入、退火、固溶度 | 掺杂 3D 7:47（另存一版 v3） |
| 番外 | [Fab 黑话](docs/番外-fab黑话/番外-fab黑话.html) | 一间晶圆厂的语言系统（附交互小站 `site/`） | 3 个版本：5:47 / 5:53 / 6:21 |
| 番外 | —（3D 短片） | 光刻机 3D、刻蚀机 3D 各 50 秒 | 光刻机3D 0:50、刻蚀机工作 0:50 |

## 怎么用

- **看文档**：直接打开 `docs/<讲>/<讲>.html`（浏览器双击即可，图都内联在文件里）；`09-光刻`、`10-刻蚀` 的文档里「查看原图」链接指向 `../../assets/<讲>/…`，所以请保持仓库目录结构。
- **改插图**：`assets/<讲>/figNN.svg` 是矢量源（`viewBox` 宽 900、浅色底、字体 Microsoft YaHei），改完用 `tools/导出PNG.py` 重新导出 2× PNG。
- **玩 3D**：`assets/<讲>/3d/index.html` 是 three.js 小工坊（如 `?s=implanter|beam|end|lattice|rtp`，见该目录 `README.md`）。
- **看视频**：见 [`videos/README.md`](videos/README.md)，从 [Releases](https://github.com/nickollye/semiconductor-basics/releases/tag/videos-v1) 下载。
- **重新出片**：看 `source/制作流程.md` 与 `source/_kit/README.md`；`source/remotion/<ep>/` 需要 `npm install`（依赖与字体未随仓库上传）。

## 目录结构

```
semiconductor-basics/
├─ docs/<讲>/<讲>.html          图文文档（单文件 HTML）
├─ notes/<讲>/                  视频脚本 / 大纲 / 配音稿 / 自测考卷 / 投稿/（投稿填写 + 封面 + 缩略图）/ video/（script.json 等）
├─ assets/<讲>/                 figNN.svg + png/figNN.png + 3d/（three.js 模型）+ 品牌/
├─ source/
│   ├─ remotion/<ep>/           Remotion 视频工程（src / build / script.json / package.json）
│   ├─ doc-build/<讲>/          文档与 SVG 的构建脚本（*.py + part*.html）
│   ├─ scripts/<讲>/            配音 / 时间轴 / 封面脚本（make_voice*.py、gen_lines.py 等）
│   ├─ _kit/                    复用工具包（渲染器 / 动效原语 / 配音脚本）
│   └─ 制作流程.md              视频制作 SOP（脚本规范、读音表、安全区、验收清单）
├─ tools/                       导出 SVG / PNG、多音字自查
├─ videos/README.md             成片索引（mp4 在 Releases）
└─ README.md
```

## 关键口径（写后续章节不打架）

- Si：金刚石结构，a = 0.5431 nm，8 原子/晶胞，配位 4，键长 0.235 nm，键角 109.47°，N = 5.00×10²² cm⁻³
- **面密度**：(110) 9.59 > (111) 7.83 > (100) 6.78（×10¹⁴ cm⁻²）；**面间距**：(111) 0.314 < (110) 0.384 < (100) 0.543 nm
- 说「密排面」必须带尺子：单层原子数看 (110)、面间距看 (111)、面内配位看 (111)
- **悬挂键密度**：(100) 1.36×10¹⁵ > (110) 9.6×10¹⁴ > (111) 7.8×10¹⁴ cm⁻²
- KOH 各向异性刻蚀速率 (110):(100):(111) ≈ 160:100:1（30%，80 ℃）；V 槽侧壁 54.74°，深度 ≈ 0.707 × 开口宽

## 说明

- 内容由 AI 生成，经多轮自检与人工审校；配图为原创 SVG / three.js 渲染，未使用第三方图片。
- 参考教材：Fiore《Semiconductor Devices: Theory and Application》及配套实验手册（CC BY-NC-SA，未随仓库上传）。
- 仓库不含：视频成片（→ Releases）、`node_modules` / 字体 / 中间音频（逐句 wav、mp3、渲染缓存）。

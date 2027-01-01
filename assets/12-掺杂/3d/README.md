# 12-掺杂 · 3D 模型库（three.js r187，本地 vendor 免外网）

> 用途：第 12 章《掺杂》的 3D 设备配图（fig05/06/09/10/12），并作为第 13 章（退火）与后续视频
> （Remotion + `@remotion/three`）的可复用模型源。全静态几何 + 锚点导出，无外部资源。

## 怎么打开

```bash
# 任意静态服务（ES Module 必须走 http，双击 file:// 打开是空白）
cd assets/12-掺杂/3d && python -m http.server 8791
# 浏览器打开（可拖动旋转）：
#   http://127.0.0.1:8791/index.html?s=implanter
```

| 场景参数 `?s=` | 模型内容 | 用在 | 可复用给 |
|---|---|---|---|
| `implanter` | 整机：离子源 + 气柜 → 引出 → 90° 分析磁铁 → 加速管 → 四极透镜 → 静电扫描 → 端站（+ 装片互锁腔 / FOUP / 工艺气柜 / 控制柜） | fig05、EP12 幕 1/4 | 第 13 章开场、番外「注入机 3D」短视频 |
| `beam` | 束线放大（去顶磁铁）：BF₃ 源 → 引出 → 90° 磁铁 → ¹⁰B⁺/¹¹B⁺/¹²C⁺/BF₂⁺ 四条轨迹 → 分辨狭缝 → 加速环 → 晶圆 | fig06、EP12 幕 5 | 任何「质量分析 / 束流」镜头 |
| `end` | 端站半剖：7° 倾斜吸盘 + 晶圆 + 束流 + 法拉第杯 + 电子淋浴 + 束流挡板 + 装片门 | fig09、EP12 幕 7 | 第 14 章（离子注入角度 / 充电）|
| `lattice` | 金刚石结构硅晶格 2×2×2 胞（双色亚晶格 + 近邻键）+ 左 0° 沟道直穿 / 右 7° 撞击表面（散射原子） | fig10、EP12 幕 8 | 第 01 章复习、第 13 章「非晶化 / 再结晶」 |
| `rtp` | RTP 腔：7 支卤素灯管 + 反射板 + 石英窗 + 石英托环 + 晶圆 + 背面高温计 + 进气/排气 | fig12、EP12 幕 10 | **第 13 章《退火》整章复用**、番外「退火炉 3D」 |

## 调试机位

`index.html?s=end&cam=2.55,2.15,-3.05&look=-0.05,1.02,0.18&fov=30`（`cam` 相机位置、`look` 注视点、`fov` 视场角）。

## 截帧 + 锚点（给文档配图用）

```bash
python shot.py                 # 全部 5 个场景 → out/<scene>.png（1600×1000）+ out/anchors.json
python shot.py beam            # 只截某一场景
python shot.py beam "cam=1,9,3.9&look=0.7,0.9,-0.3"   # 临时机位试拍
```

- 无头 Edge（`--use-angle=swiftshader --enable-unsafe-swiftshader`），单场景约 15–25 s。
- `?shot=1` 时页面渲染一帧、把 `A{}` 里登记的全部锚点投影成 1600×1000 像素坐标写入 `<pre id="anchors">`。
- `lessons/12-掺杂/_build/compose3d.py` 读 `out/anchors.json`，把 PNG 与矢量标注合成 `_build/figs/figNN.svg`。

## 搬进 Remotion 视频工程

- 依赖：`three@0.187.0`、`@remotion/three`、`@react-three/fiber`（`D:/workspace/remotion-demo/node_modules` 已有）。
- 本页所有几何都是过程式（`rBox / cyl / ringAt / discAt / sectorAt / tubeMesh / seg2` 这几个 helper + `M` 材质表），
  没有 GLB/贴图依赖：把对应 `buildXxx()` 里的语句按原样搬进 R3F 的 `useMemo(() => ...)` 或 `<primitive>` 容器即可；
  想「动起来」时，全部尺寸/透明度/相机都由 `useCurrentFrame()` 驱动的 props 控制（帧驱动三原则：不用 rAF / Date.now / Math.random）。
- 已知坑（本目录踩过）：
  1. `discAt(axis='y'|'x'|'z')`：CylinderGeometry 默认轴为 Y，「y」不加旋转，「z」转 `rotation.x=π/2`，「x」转 `rotation.z=π/2`（搞错会把圆盘立起来）。
  2. `rBox(w,h,d,r)` 的**实际外轮廓是 (w+r, h, d+r)**（bevel 向外扩 r/2）——贴面细节（视窗、压条）要按这个外轮廓算偏移。
  3. `sectorAt(a0,a1)` 角度映射：世界 `(cos a, 0, -sin a)`，a 增大 90° 方向 = 从 +X 弯向 -Z；`ringAt/discAt` 用 `(x,y,z,tx)` 轴向别混。
  4. 金属晶圆 `metalness` 别太高：0.68/roughness 0.16 会把棚拍柔光箱反射成一块「方块补丁」，用 0.55/0.34。
  5. 半透明锥面（电子淋浴）盖在晶圆上会变成一块灰白补丁——用几颗小点代替。

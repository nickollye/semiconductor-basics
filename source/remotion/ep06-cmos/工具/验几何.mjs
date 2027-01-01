/**
 * 渲染前几何自检
 *
 * 跑：node 工具/验几何.mjs
 *
 * 干什么：遍历常见尺寸/翻转组合，断言
 *   1. 每个引线锚点都落在它该待的矩形里（不在 = 线悬空）
 *   2. 栅氧下沿紧贴衬底上沿（悬空 = 栅极浮着）
 *   3. 栅极下沿紧贴栅氧上沿
 *   4. 源漏顶边与硅面重合
 *
 * 为什么：EP06 里"VIN 引线悬空""NMOS 引线穿衬底""栅氧悬空"都是同一类错误，
 * 但每次都要渲染 40 秒才看得出来。这个脚本 0.1 秒跑完。
 */
import {deviceGeo, inRect, K} from "../src/geometry.mjs";

const CASES = [];
for (const w of [120, 180, 260, 330, 400, 420, 480, 520]) {
  for (const flip of [false, true]) {
    for (const [x, y] of [[960, 400], [470, 520], [1390, 430], [880, 470]]) {
      CASES.push({x, y, w, flip});
    }
  }
}

let fail = 0, pass = 0;
const problems = [];

for (const c of CASES) {
  const g = deviceGeo(c.x, c.y, c.w, c.flip);
  const tag = `x=${c.x} y=${c.y} w=${c.w} flip=${c.flip}`;

  /* ---- 1. 锚点必须在结构内 ---- */
  for (const [name, target] of Object.entries(g.expect)) {
    const pt = g.anchors[name];
    if (!pt) { problems.push(`[${tag}] 锚点 ${name} 不存在`); fail++; continue; }
    if (!inRect(pt, g.rects[target], 0.6)) {
      problems.push(
        `[${tag}] 锚点 ${name} (${pt.x.toFixed(1)},${pt.y.toFixed(1)}) 不在 ${target} 内 ` +
        `rect=(${g.rects[target].x.toFixed(1)},${g.rects[target].y.toFixed(1)}) ` +
        `${g.rects[target].w.toFixed(1)}×${g.rects[target].h.toFixed(1)}`
      );
      fail++;
    } else pass++;
  }

  /* ---- 2. 栅氧下沿 / 上沿必须贴住衬底（不同 flip 方向不同）---- */
  const ox = g.rects.oxide, sub = g.rects.substrate, gate = g.rects.gate;
  const oxNear = c.flip ? ox.y : ox.y + ox.h;        // 栅氧靠硅面那一侧
  const subNear = c.flip ? sub.y + sub.h : sub.y;    // 衬底靠硅面那一侧
  if (Math.abs(oxNear - subNear) > 0.6) {
    problems.push(`[${tag}] 栅氧与衬底之间有缝 ${(oxNear - subNear).toFixed(1)}px`);
    fail++;
  } else pass++;

  /* ---- 3. 栅极必须贴住栅氧 ---- */
  const gateNear = c.flip ? gate.y : gate.y + gate.h;
  const oxFar = c.flip ? ox.y + ox.h : ox.y;
  if (Math.abs(gateNear - oxFar) > 0.6) {
    problems.push(`[${tag}] 栅极与栅氧之间有缝 ${(gateNear - oxFar).toFixed(1)}px`);
    fail++;
  } else pass++;

  /* ---- 4. 源漏顶边必须与硅面重合 ---- */
  const sdNear = c.flip ? g.rects.sdLeft.y + g.rects.sdLeft.h : g.rects.sdLeft.y;
  if (Math.abs(sdNear - subNear) > 0.6) {
    problems.push(`[${tag}] 源漏与硅面不齐 ${(sdNear - subNear).toFixed(1)}px`);
    fail++;
  } else pass++;
}

console.log(`\n检查 ${CASES.length} 组参数，断言 ${pass + fail} 条`);
console.log(`通过 ${pass}，失败 ${fail}\n`);

if (fail === 0) {
  console.log("几何自检全部通过 ✓");
  process.exit(0);
} else {
  const show = problems.slice(0, 25);
  for (const p of show) console.log("  ✗ " + p);
  if (problems.length > show.length) console.log(`  …还有 ${problems.length - show.length} 条`);
  process.exit(1);
}

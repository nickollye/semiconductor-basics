/**
 * 器件几何（纯函数，无 React 依赖）
 * 供 DeviceViz.tsx 和 工具/验几何.mjs 共用 —— 保证"画"和"验"用的是同一套数字
 *
 * 基准：硅表面 y = 0（未翻转时）
 *   衬底    y ∈ [0,        0.26w]
 *   源漏    y ∈ [0,        0.105w]  宽 0.27w
 *   反型层  y ∈ [0,        0.022w]
 *   栅氧    y ∈ [-0.022w,  0]
 *   栅极    y ∈ [-0.110w, -0.022w]
 *
 * 翻转（flip=true，PMOS 上管用）：整体绕 y 镜像
 *   衬底 y ∈ [-0.26w, 0]，栅极 y ∈ [0.022w, 0.110w]
 */

export const K = {
  SUB_H: 0.26,      // 衬底高 / w
  SD_W: 0.27,       // 源漏宽 / w
  SD_H: 0.105,      // 源漏高 / w
  OX_H: 0.022,      // 栅氧厚 / w
  GATE_H: 0.088,    // 栅极高 / w
  GATE_INSET: 0.022, // 引线往栅极内推 / w
};

export function deviceGeo(x, y, w, flip = false) {
  const H = K.SUB_H * w;
  const sdW = K.SD_W * w;
  const sdH = K.SD_H * w;
  const oxH = K.OX_H * w;
  const gH = K.GATE_H * w;
  const chW = w - 2 * sdW;            // 栅极宽（= 沟道长）
  const chW2 = chW / 2;
  const inset = K.GATE_INSET * w;

  // 未翻转时的 y 区间（相对硅面）
  const bands = {
    substrate: [0, H],
    sourceDrain: [0, sdH],
    inversion: [0, 0.022 * w],
    oxide: [-oxH, 0],
    gate: [-oxH - gH, -oxH],
  };

  // 翻转：取负并交换上下界
  const fy = (a, b) => (flip ? [-b, -a] : [a, b]);

  const sub = fy(...bands.substrate);
  const sd = fy(...bands.sourceDrain);
  const ox = fy(...bands.oxide);
  const gate = fy(...bands.gate);

  return {
    w, chW, chW2, inset,
    /* 结构矩形（绝对坐标，SVG 语义：x,y 是左上角） */
    rects: {
      substrate: {x: x - w / 2, y: y + sub[0], w, h: sub[1] - sub[0]},
      sdLeft: {x: x - w / 2, y: y + sd[0], w: sdW, h: sd[1] - sd[0]},
      sdRight: {x: x + w / 2 - sdW, y: y + sd[0], w: sdW, h: sd[1] - sd[0]},
      oxide: {x: x - chW2 - 0.02 * w, y: y + ox[0], w: chW + 0.04 * w, h: ox[1] - ox[0]},
      gate: {x: x - chW2, y: y + gate[0], w: chW, h: gate[1] - gate[0]},
    },
    /* 引线锚点：全部落在对应结构内部 */
    anchors: {
      gateL: {x: x - chW2 + inset, y: y + (gate[0] + gate[1]) / 2},
      gateR: {x: x + chW2 - inset, y: y + (gate[0] + gate[1]) / 2},
      gateMidY: y + (gate[0] + gate[1]) / 2,
      sdLeftTop: {x: x - w / 2 + sdW / 2, y: y + sd[0]},
      sdRightTop: {x: x + w / 2 - sdW / 2, y: y + sd[0]},
      sdLeftBot: {x: x - w / 2 + sdW / 2, y: y + sd[1]},
      sdRightBot: {x: x + w / 2 - sdW / 2, y: y + sd[1]},
      subBot: {x: x, y: y + sub[1]},
    },
    /* 供断言用：每个锚点应该落在哪个矩形里 */
    expect: {
      gateL: "gate", gateR: "gate",
      sdLeftTop: "sdLeft", sdLeftBot: "sdLeft",
      sdRightTop: "sdRight", sdRightBot: "sdRight",
      subBot: "substrate",
    },
  };
}

/** 点是否在矩形内（含边界，容差 eps） */
export function inRect(pt, r, eps = 0.5) {
  return pt.x >= r.x - eps && pt.x <= r.x + r.w + eps &&
         pt.y >= r.y - eps && pt.y <= r.y + r.h + eps;
}

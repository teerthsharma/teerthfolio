// The returner's kit: its colours, a sub-drawing that keeps its ink in proportion, limbs, the paw and the hind flipper.
import { mix } from "../painter.js";

export const INK = "#0a0614";
export const RIM = "#b594ff"; // the dark dimension's violet light
export const FUR = { fur: "#a49db1", dark: "#736b8b", light: "#cbc4d8", pale: "#efeaf4" };
export const ROBE = { lit: "#2c3f98", base: "#18265c", low: "#101a44", deep: "#090e2a", trim: "#4560cc" };
export const CAPE = { lit: "#ee2c40", base: "#c2122f", low: "#850a2b", deep: "#48061f" };
export const GOLD = { lit: "#ffe7a0", base: "#e9a93a", low: "#9a5a18" };
export const HAIR = { base: "#211938", low: "#100b20", lit: "#4a3d72", shine: "#8578bb", silver: "#e6eaf9", grey: "#9aa0c6" };
export const SPARK = "#ff9a2e";
export const TIME = "#52ffb0";

export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const oval = (x, y, rx, ry, n = 16, a = 0) => Array.from({ length: n }, (_, i) => { const u = (i / n) * 6.283, c = Math.cos(u) * rx, s = Math.sin(u) * ry; return [x + c * Math.cos(a) - s * Math.sin(a), y + c * Math.sin(a) + s * Math.cos(a)]; });
export const lerp2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
export const morph = (A, B, k) => A.map((p, i) => [mix(p[0], B[i][0], k), mix(p[1], B[i][1], k), B[i][2] ?? p[2] ?? 0]);
export const same = (p) => p;
export const flip = (pts) => pts.map(([x, y, c]) => [1280 - x, y, c]);

// how much the transforms already on the painter scale a drawing
export const stackScale = (P) => (P.stack.length ? P.bend([[640, 400, 1]], 0)[0][2] : 1);

// a sub-drawing at (x, y), scaled s and turned: line widths follow by themselves; ink, rim, shade and softness are scaled here
export function placed(P, x, y, s, draw, ang = 0) {
  const c = Math.cos(ang), sn = Math.sin(ang), fill = P.fill;
  P.fill = (pts, o = {}) => fill.call(P, pts, { ...o, inkW: (o.inkW ?? 0) * Math.max(0.6, s), rimW: (o.rimW ?? 4) * s, shadeW: (o.shadeW ?? 10) * s, soft: (o.soft ?? 0) * s });
  try { P.with((px, py) => [x + (px * c - py * sn) * s, y + (px * sn + py * c) * s, s], draw); } finally { P.fill = fill; }
}

// the outline of a tapered limb through its joints, round at both ends
export function limb(J, W) {
  const a = [], b = [];
  J.forEach((p, i) => {
    const q = J[Math.max(0, i - 1)], r = J[Math.min(J.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], L = Math.hypot(dx, dy) || 1, w = W[i] / 2;
    a.push([p[0] - (dy / L) * w, p[1] + (dx / L) * w]);
    b.push([p[0] + (dy / L) * w, p[1] - (dx / L) * w]);
  });
  const cap = (p, q, w) => { const dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1; return [p[0] + (dx / L) * w * 0.45, p[1] + (dy / L) * w * 0.45]; };
  return [...a, cap(J[J.length - 1], J[J.length - 2], W[W.length - 1]), ...b.reverse(), cap(J[0], J[1], W[0])];
}

// his paw, wrist at (0, 0), fingers up, about 78 long. kind: "open" (pads to us) | "back" | "sign" (two digits up)
export function paw3(P, o = {}) {
  const { kind = "open", rim = RIM, m = 1 } = o, f = (pts) => pts.map(([x, y, c]) => [x * m, y, c]);
  const thumb = f([[-20, -2], [-34, -14], [-47, -34], [-44, -46], [-34, -44], [-24, -30], [-16, -22]]);
  P.fill(thumb, { col: FUR.fur, col2: FUR.dark, grad: [-40 * m, -30, -20 * m, -16], hard: 0.9, ink: INK, inkW: 3.4, rim, rimW: 4 });
  const mitt = kind === "sign"
    ? f([[-19, 8, 1], [-28, -14], [-30, -38], [-22, -52, 1], [-17, -80], [-8, -88], [-2, -76], [0, -54, 1], [4, -82], [13, -88], [19, -76], [18, -50, 1], [30, -46], [32, -28], [25, -8], [20, 8, 1]])
    : f([[-19, 8, 1], [-29, -16], [-33, -42], [-29, -62], [-18, -68], [-11, -60, 1], [-8, -72], [1, -78], [10, -71], [12, -60, 1], [20, -68], [30, -60], [33, -40], [28, -14], [20, 8, 1]]);
  P.fill(mitt, { col: FUR.fur, col2: FUR.dark, grad: [-6 * m, -30, 30 * m, -22], hard: 0.92, ink: INK, inkW: 3.6, rim, rimW: 5 });
  const on = { clip: mitt };
  if (kind === "open") {
    P.fill(f([[-16, -6], [-18, -24], [-6, -32], [8, -32], [19, -24], [16, -8], [0, -2]]), { ...on, col: "#5d4c74" });
    for (const [x, y, r] of [[-20, -48, 7], [1, -58, 8], [22, -47, 7]]) P.fill(oval(x * m, y, r, r * 1.2, 9), { col: "#5d4c74" });
    P.line(f([[-10, -24], [0, -27], [10, -23]]), [0, 3, 0], FUR.pale, on);
  }
  for (const [a, b] of [[[-11, -61], [-8, -40]], [[12, -61], [9, -40]]]) P.line(f([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b]), [3.2, 2.4, 0], INK, on);
  if (kind === "sign") P.line(f([[-22, -44], [-4, -30], [24, -40]]), [0, 3, 0], INK, on);
}

// a hind flipper, ankle at (0, 0), spread toward -x (m = 1) or +x (m = -1), wrapped at the ankle
export function hind(P, o = {}) {
  const { rim = RIM, m = 1 } = o, f = (pts) => pts.map(([x, y, c]) => [x * m, y, c]);
  const q = f([[-16, -20, 1], [-40, -2], [-72, 14, 1], [-50, 13], [-56, 26, 1], [-30, 19], [-24, 29, 1], [-6, 18], [10, 27], [24, 20], [24, 2], [18, -20, 1]]);
  P.fill(q, { col: "#655d7e", col2: "#423b5a", grad: [0, 0, 0, 30], hard: 0.8, ink: INK, inkW: 3.6, rim, rimW: 4, rimDir: [0, -1] });
  for (const [a, b] of [[[-12, -4], [-62, 14]], [[-6, 0], [-40, 21]], [[2, 2], [-14, 22]]]) P.line(f([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3], b]), [4, 3, 0], "#393150", { clip: q });
  // the ankle wrap
  const w = f([[-18, -30, 1], [20, -30, 1], [22, -8], [0, -2], [-20, -8]]);
  P.fill(w, { col: "#3b2238", ink: INK, inkW: 3, rim, rimW: 3 });
  P.line(f([[-19, -21], [0, -15], [21, -22]]), [3, 3.6, 3], GOLD.base, { clip: w });
}

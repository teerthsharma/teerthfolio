// The swordsman for vane-pane-key.js: the blade and the fists on its hilt, his back over which we look, his head close, and the
// whole man carried forward. One key from the upper right, a teal rim on that side. Sheet px.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { foeClose, foeSkull } from "./vane-close.js";

const INK = "#04030a", RIM = "#46e6d8", PALE = "#c6cbd9", PALE_SH = "#575c78", SKIN = "#737e95", DEEP = "#333b57";
const COAT = { col: "#2a2639", col2: "#100e19" }, LIT = "#46425e", BLACK = "#06050c";
const oval = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
export const at = { oval };
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
const cloth = (P, q, o = {}) => P.fill(q, { ...COAT, grad: [q[0][0], q[0][1], q[0][0], q[0][1] + 240], ink: INK, inkW: 5, tex: 0.28, rim: RIM, rimW: 6, rimDir: [0.85, -0.55], wob: 0.3, ...o });
const axis = ([ax, ay], [bx, by]) => { const d = Math.hypot(bx - ax, by - ay) || 1; return [(bx - ax) / d, (by - ay) / d, d]; };
// a limb: outline through three half widths along its length, round at both ends
function seg(a, b, wa, wm, wb) {
  const [ux, uy, d] = axis(a, b), p = (s, v) => [a[0] + ux * s - uy * v, a[1] + uy * s + ux * v];
  return [p(-wa * 0.6, 0), p(0, wa), p(d * 0.4, wm), p(d, wb), p(d + wb * 0.6, 0), p(d, -wb), p(d * 0.4, -wm), p(0, -wa)];
}
// the side of a limb turned from the key, one hard shape
function under(P, q, a, b, w, a1 = 0.8) {
  const [ux, uy, d] = axis(a, b), s = -uy * 0.55 - ux * 0.83 > 0 ? -1 : 1, p = (k, v) => [a[0] + ux * d * k - uy * v * s, a[1] + uy * d * k + ux * v * s];
  P.fill([p(-0.3, -w * 0.1), p(0.35, -w * 0.3), p(0.8, 0), p(1.2, -w * 0.4), p(1.2, -w * 2), p(-0.3, -w * 2)], { clip: q, col: BLACK, a1, wob: 0 });
}
export function limb(P, a, b, wa, wm, wb, o) {
  const q = seg(a, b, wa, wm, wb);
  cloth(P, q, o);
  under(P, q, a, b, wm);
  return q;
}
// forearm wound in pale cloth, each turn sagging across the form
function wrapped(P, a, b, wa, wm, wb, n, dim = false) {
  const q = seg(a, b, wa, wm, wb), [ux, uy, d] = axis(a, b);
  P.fill(q, { col: dim ? PALE_SH : "#9aa2b8", ink: INK, inkW: 4.4, tex: 0.2, rim: RIM, rimW: 4, rimDir: [0.7, -0.7], wob: 0.2 });
  under(P, q, a, b, wm, 0.55);
  for (let i = 1; i < n; i++) {
    const k = i / n, x = a[0] + ux * d * k, y = a[1] + uy * d * k, w = mix(wa, wb, k) + 5;
    P.line([[x - uy * w - ux * w * 0.3, y + ux * w - uy * w * 0.3], [x + ux * w * 0.35, y + uy * w * 0.35], [x + uy * w - ux * w * 0.3, y - ux * w - uy * w * 0.3]], [1.4, w * 0.1 + 1.4, 1.4], INK, { clip: q });
    P.line([[x - uy * w * 0.7 + ux * 6, y + ux * w * 0.7 + uy * 6], [x + ux * (w * 0.35 + 6), y + uy * (w * 0.35 + 6)]], [0, 2.4], "#d8dde8", { clip: q, a1: 0.7 });
  }
}

// ---- the blade: a long single edge, an eight-sided guard, a hilt bound in crossed cord. From the guard G to the point T ----------------
export function sword(P, G, T, { s = 1, hilt = 215 } = {}) {
  const [dx, dy, L] = axis(G, T), p = (u, v, c) => { const w = (v - 11 * Math.sin(3.1416 * Math.min(1, u))) * s; return [G[0] + dx * L * u - dy * w, G[1] + dy * L * u + dx * w, c]; };
  const back = (b, c = 0) => [G[0] - dx * b * s - dy * c * s, G[1] - dy * b * s + dx * c * s];
  // the hilt first
  P.line([back(-4), back(hilt)], [40 * s, 36 * s], INK, { wob: 0 });
  P.line([back(4), back(hilt - 6)], [26 * s, 22 * s], "#242b42", { wob: 0 });
  for (let i = 0; i < 8; i++) { const b = 16 + i * 25; P.line([back(b, -12), back(b + 18, 12)], [4 * s, 4 * s], "#8b93aa", { wob: 0 }); P.line([back(b, 12), back(b + 18, -12)], [4 * s, 4 * s], "#8b93aa", { wob: 0 }); }
  P.line([back(hilt - 8), back(hilt + 14)], [38 * s, 34 * s], INK, { wob: 0 });
  P.line([back(hilt - 4), back(hilt + 8)], [24 * s, 20 * s], "#7e8aa0", { wob: 0 });
  P.line([p(0, 0), p(0.5, 0), p(1.035, 0)], [46 * s, 36 * s, 0], INK, { wob: 0 });
  P.fill([p(0, -16, 1), p(0.3, -16), p(0.62, -15), p(0.88, -11), p(1, 1, 1), p(0.9, 9), p(0.68, 13), p(0.34, 14), p(0, 15, 1)], { col: "#f7f9ff", col2: "#8791ad", grad: [...p(0.5, -4).slice(0, 2), ...p(0.5, 9).slice(0, 2)], hard: 0.85, ink: INK, inkW: 3.4, wob: 0 });
  P.line([p(0.02, -3), p(0.34, -4), p(0.66, -4), p(0.93, -2)], [3 * s, 2.6 * s, 2.2 * s, 0], "#3a4262", { wob: 0 });
  P.line(Array.from({ length: 17 }, (_, i) => p(0.02 + i * 0.056, 8 + 2.2 * Math.sin(i * 2.1))), [1.8 * s, 1.6 * s, 0], "#ffffff", { wob: 0 });
  P.line([p(0.04, -11), p(0.4, -12), p(0.72, -10), p(0.97, -2)], [0, 4.4 * s, 3 * s, 0], [1.7, 1.95, 2], { wob: 0 });
  P.line([p(0.02, 15), p(0.4, 14), p(0.8, 12)], [2 * s, 2 * s, 0], RIM, { wob: 0 });
  // the collar of the blade and the guard
  P.fill(sharp([p(0, -17), p(34 * s / L, -15), p(34 * s / L, 16), p(0, 17)].map(([x, y]) => [x, y])), { col: "#c9b37c", col2: "#6c5a36", grad: [...p(0, -16).slice(0, 2), ...p(0, 16).slice(0, 2)], ink: INK, inkW: 2.6, wob: 0 });
  const guard = [[-9, -30], [2, -42], [11, -34], [11, 34], [2, 42], [-9, 30]].map(([u, v]) => [G[0] + (dx * u - dy * v) * s, G[1] + (dy * u + dx * v) * s, 1]);
  P.fill(guard, { col: "#46606a", col2: "#13212a", grad: [G[0], G[1] - 40 * s, G[0], G[1] + 30 * s], ink: INK, inkW: 4, rim: RIM, rimW: 4, rimDir: [0.7, -0.7], wob: 0 });
  P.line([guard[1], guard[2], guard[3]].map(([x, y]) => [x - 1, y + 2]), [2 * s, 2.6 * s], "#bfeee8", { wob: 0 });
}
// a man's fist round a hilt that lies along angle a: four fingers come down over it, the thumb lies along the top, cloth round the back
export function fist(P, [x, y], a, { k = 1, dim = false } = {}) {
  const c = Math.cos(a) * k, n = Math.sin(a) * k, p = (u, v, corner) => [x + u * c - v * n, y + u * n + v * c, corner];
  const base = dim ? "#55536e" : "#827d96", lit = dim ? "#6d6b86" : "#b5b3c8", dark = "#34304c";
  const skin = { col: base, ink: INK, inkW: 3.6 * Math.sqrt(k), inkV: 1, wob: 0.3 };
  const palm = [p(-42, -10), p(-30, -30), p(0, -34), p(32, -28), p(46, -8), p(42, 20), p(16, 34), p(-24, 30), p(-46, 14)];
  P.fill(palm, { ...skin, rim: RIM, rimW: 4 * k, rimDir: [0.6, -0.8] });
  P.fill([p(-50, 6), p(-10, 16), p(48, -2), p(50, 40), p(-50, 44)], { clip: palm, col: dark, a1: 0.9, wob: 0 });
  // the curled fingers, fat at the knuckle and tucked at the tip
  for (const [u, len, w] of [[-30, 36, 10.5], [-10, 44, 11.5], [11, 45, 11.5], [31, 38, 10.5]]) {
    const q = [p(u - w, -6), p(u - w * 0.4, -14), p(u + w * 0.7, -12), p(u + w, -2), p(u + w * 0.9, len * 0.45), p(u + w * 1.1, len * 0.7), p(u + w * 0.4, len), p(u - w * 0.5, len - 1), p(u - w * 0.8, len * 0.6)];
    P.fill(q, skin);
    P.fill([p(u - w - 4, len * 0.34), p(u + w + 4, len * 0.22), p(u + w + 4, len + 8), p(u - w - 4, len + 8)], { clip: q, col: dark, a1: 0.85, wob: 0 });
    P.line([p(u - w * 0.5, -9), p(u + 1, -11), p(u + w * 0.6, -7)], [0, 3.4 * k, 0], lit, { clip: q });
    P.line([p(u - w * 0.7, len * 0.36), p(u, len * 0.42), p(u + w * 0.8, len * 0.32)], [0, 2.4 * k, 0], INK, { clip: q });
  }
  const thumb = [p(-40, -20), p(-20, -34), p(4, -38), p(28, -36), p(40, -30, 1), p(34, -22), p(8, -22), p(-10, -16), p(-30, -6)];
  P.fill(thumb, skin);
  P.fill([p(-46, -18), p(-6, -26), p(42, -28), p(40, -10), p(-40, 2)], { clip: thumb, col: dark, a1: 0.85, wob: 0 });
  P.line([p(-22, -30), p(2, -34), p(26, -33)], [0, 3 * k, 0], lit, { clip: thumb });
  // two turns of pale cloth round the hand, behind the knuckles
  for (const [u, w] of [[-38, 13], [-24, 7]]) {
    P.line([p(u + 2, -32), p(u - 4, -6), p(u - 6, 24)], [(w + 4) * k, (w + 5) * k, (w + 3) * k], INK, { clip: palm, wob: 0 });
    P.line([p(u + 2, -32), p(u - 4, -6), p(u - 6, 24)], [w * 0.7 * k, w * k, w * 0.6 * k], dim ? PALE_SH : "#9aa2b8", { clip: palm, wob: 0 });
  }
}

// ---- over his shoulder: the back of the cropped head, the band and its tails, one broad back, both arms to the hilt -------------------
const SKULL = [[108, 226], [132, 164], [178, 132], [240, 124], [296, 142], [332, 182], [346, 222], [362, 248], [346, 266, 1], [362, 286], [378, 308], [376, 330], [362, 354], [336, 380], [296, 394], [262, 402], [168, 404], [124, 368], [104, 300]];
const HAIR = [[104, 292, 1], [86, 262], [70, 246, 1], [96, 232], [66, 196, 1], [106, 192], [88, 142, 1], [132, 160], [134, 96, 1], [168, 132], [194, 72, 1], [216, 122], [262, 72, 1], [266, 126], [322, 92, 1], [312, 148], [370, 138, 1], [340, 180], [372, 196, 1], [346, 216, 1], [300, 196], [230, 188], [166, 200], [112, 230]];
const BAND = [[104, 228, 1], [164, 196], [246, 186], [322, 196], [350, 214, 1], [348, 246, 1], [316, 228], [246, 219], [170, 229], [110, 262, 1]];
export function headBack(P, fly, necked = true) {
  const neck = [[130, 340], [304, 356], [326, 430], [372, 476], [84, 490], [134, 420]];
  if (necked) {
  P.fill(neck, { col: "#4d566c", ink: INK, inkW: 5.4, wob: 0.3 });
  P.fill([[100, 340], [222, 352], [236, 420], [214, 500], [80, 500]], { clip: neck, col: "#151b31", a1: 0.92, wob: 0 });
  P.fill([[130, 370], [310, 382], [300, 410], [212, 418], [130, 396]], { clip: neck, col: "#151b31", a1: 0.9, wob: 0 });
  P.line([[268, 400], [276, 446], [300, 480]], [0, 5, 0], INK, { clip: neck });
  P.line([[306, 388], [320, 436], [362, 472]], [0, 6, 0], RIM, { clip: neck });
  }
  P.fill(SKULL, { col: "#4f586f", ink: INK, inkW: 6, inkV: 0.6, wob: 0.3 });
  const on = { clip: SKULL, wob: 0.3 };
  P.fill(sharp([[60, 80], [262, 80], [286, 230], [262, 300], [286, 356], [236, 440], [60, 440]]), { ...on, col: "#2c3450", a1: 0.96 });
  P.fill([[60, 80], [160, 80], [180, 250], [170, 330], [200, 440], [60, 440]], { ...on, col: "#171d33", a1: 0.95 });
  // the lit edge of cheek and jaw, turned away from us
  P.fill(sharp([[330, 180], [420, 200], [420, 380], [300, 398], [334, 370], [318, 340], [350, 318], [334, 284], [322, 240]]), { ...on, col: "#97a6b8" });
  P.line([[324, 172], [346, 226], [344, 262], [362, 290], [388, 310], [388, 326]], [0, 6, 7, 6, 6, 0], RIM, on);
  // lost profile: the brow's shelf, the lashes and gold of one eye hard on his man, the pad and whiskers past the cheek
  P.fill([[318, 244], [346, 238], [366, 250], [356, 258], [334, 256]], { col: "#171d33", ink: INK, inkW: 3, wob: 0.3 });
  P.line([[322, 242], [346, 238], [362, 248]], [0, 3, 0], "#8fb6d6");
  P.fill(sharp([[328, 262], [348, 262], [357, 268], [336, 273]]), { col: "#dfe6ee", ink: INK, inkW: 2, wob: 0 });
  P.fill(oval(349, 267, 4.6, 5, 10), { col: "#c9a23c", ink: INK, inkW: 1.8, wob: 0 });
  P.line([[322, 261], [342, 258], [360, 266]], [3, 9, 2], INK);
  P.line([[330, 280], [346, 282], [358, 277]], [0, 2.4, 0], INK);
  const pad = [[344, 298], [368, 292], [384, 306], [382, 334], [364, 352], [340, 346], [330, 322]];
  P.fill(pad, { col: "#7d87a0", col2: "#525c7a", grad: [376, 300, 340, 344], hard: 0.6, wob: 0.3 });
  P.line([[340, 298], [366, 290], [382, 302], [388, 316]], [0, 3, 4.4, 2], INK);
  P.fill([[374, 290], [386, 292], [388, 302], [378, 304]], { col: "#1b1e2c", ink: INK, inkW: 2.4, wob: 0.2 });
  P.line([[322, 358], [346, 362], [362, 352]], [0, 4.4, 0], INK);
  P.line([[298, 376], [322, 382], [346, 374]], [0, 4, 0], INK);
  for (const [x, y] of [[352, 312], [364, 310], [374, 316], [354, 326], [366, 325], [375, 331]]) P.fill(oval(x, y, 2.3, 2.1, 8), { col: INK, wob: 0 });
  for (const q of [[[366, 316], [420, 312], [470, 334]], [[362, 328], [412, 344], [446, 390]], [[350, 340], [380, 376], [390, 430]]]) { P.line(q.map(([x, y]) => [x + 1, y + 2.4]), [5.4, 3.4, 0], INK, { a1: 0.85 }); P.line(q, [3.4, 2, 0], "#e9f4f8"); }
  // the ear: a small flap laid back in the fur
  P.fill([[198, 266], [218, 262], [214, 282], [196, 298], [162, 312, 1], [182, 290]], { col: "#667084", ink: INK, inkW: 4.4, rim: RIM, rimW: 4, rimDir: [0.8, -0.6], wob: 0.3 });
  P.line([[210, 270], [198, 286], [180, 300]], [0, 6, 0], "#171d33");
  for (let i = 0; i < 90; i++) { const x = 128 + 210 * hash(i), y = 262 + 130 * hash(i + 7); P.line([[x, y], [x - 9, y + 11]], [3, 0], x > 262 ? "#2c3450" : "#626f8c", { clip: SKULL, a1: 0.75, wob: 0 }); }
  for (const s of [[[108, 300, 1], [80, 340], [66, 384, 1], [100, 366], [96, 410, 1], [132, 372], [136, 340]], [[336, 376, 1], [356, 400], [346, 418, 1], [322, 396], [312, 416, 1], [304, 386]]]) P.fill(s, { col: "#2c3450", ink: INK, inkW: 4, rim: RIM, rimW: 3, rimDir: [0.8, -0.3], wob: 0.5 });
  // bristles, the band, its knot and tails
  P.fill(HAIR, { col: "#100e18", ink: INK, inkW: 5.4, rim: RIM, rimW: 9, rimDir: [0.65, -0.75], wob: 0.3 });
  for (let i = 0; i < 34; i++) { const u = i / 33, x = 110 + 230 * u, y = 204 - 48 * Math.sin(u * 3.14) + 20 * hash(i); P.line([[x, y], [x - 6 + u * 22, y - 18 - 34 * hash(i + 3)]], [3.4, 0], i % 4 ? "#343142" : "#3f8f92", { wob: 0 }); }
  for (const [q, col] of [[[[116, 244], [58, 260 - 14 * fly], [10, 318 - 70 * fly], [-52, 330 - 90 * fly]], "#cfd4de"], [[[114, 252], [78, 318 - 30 * fly], [66, 396 - 90 * fly], [20, 462 - 150 * fly]], "#8b93aa"]]) { P.line(q, [28, 30, 30, 10], INK); P.line(q, [19, 21, 21, 4], col); P.line(q.map(([x, y]) => [x + 3, y + 7]), [3, 5, 5, 0], "#575c78", { a1: 0.9 }); }
  P.fill(BAND, { col: "#dfe4ea", ink: INK, inkW: 4.4, rim: RIM, rimW: 5, rimDir: [0.8, -0.6], wob: 0.2 });
  P.fill(sharp([[60, 180], [190, 180], [208, 220], [180, 290], [60, 300]]), { clip: BAND, col: "#575c78", a1: 0.95, wob: 0 });
  P.line([[126, 240], [176, 212], [246, 202], [320, 210], [346, 228]], [0, 2.6, 3, 2.6, 0], PALE_SH, { clip: BAND });
  P.fill(sharp([[88, 236], [112, 228], [134, 244], [126, 270], [100, 272], [84, 256]]), { col: "#b4bbcb", ink: INK, inkW: 4.4, rim: RIM, rimW: 3.4, rimDir: [0.8, -0.6], wob: 0.6 });
  P.line([[92, 244], [112, 252], [128, 246]], [0, 4, 0], INK);
  P.line([[96, 266], [110, 252], [110, 232]], [0, 3, 0], PALE_SH);
}
export function backFoe(P, { push = [0, 0], fly = 0, guard, tip }) {
  const move = (x, y) => [x + push[0], y + push[1]];
  const back = [[136, 420], [224, 452], [318, 432], [396, 468], [446, 520], [452, 590], [426, 680], [452, 800, 1], [-90, 800, 1], [-84, 640], [-52, 520], [30, 446]];
  P.with(move, () => {
    cloth(P, back, { grad: [220, 440, 120, 760], rimW: 10, inkW: 6.4 });
    const on = { clip: back, wob: 0.3 };
    P.fill(sharp([[-90, 420], [96, 420], [130, 500], [96, 610], [150, 800], [-90, 800]]), { ...on, col: BLACK, a1: 0.82 });
    // the near shoulder takes the key: one hard plane and its crease
    P.fill(sharp([[300, 444], [398, 462], [462, 520], [468, 590], [426, 560], [378, 510], [316, 488]]), { ...on, col: LIT });
    P.fill(sharp([[330, 500], [420, 570], [414, 680], [380, 600]]), { ...on, col: LIT, a1: 0.6 });
    for (const q of [[[214, 470], [236, 560], [214, 660], [226, 790]], [[318, 440], [352, 520], [424, 562]], [[60, 476], [120, 540], [132, 650]]]) {
      P.fill(sharp([q[0], [q[1][0] - 4, q[1][1]], q[q.length - 1], [q[1][0] - 40, q[1][1] + 46]]), { ...on, col: BLACK, a1: 0.75 });
      P.line(q, [0, 5.4, 4, 0], INK, on);
      P.line(q.map(([x, y]) => [x + 7, y - 2]), [0, 2.4, 1.8, 0], "#5c5878", on);
    }
    // the sleeve set in with a pale cord, torn where it has worked loose
    P.line([[60, 470], [104, 540, 1], [86, 548, 1], [130, 620]], [4, 9, 9, 3], INK, on);
    P.line([[62, 470], [104, 538, 1], [86, 546, 1], [128, 616]], [1.4, 3.4, 3.4, 1], PALE_SH, on);
    headBack(P, fly);
    // the sword strap across the back, over the far hip
    const strap = [[372, 488], [300, 556], [196, 640], [60, 726], [-90, 780]];
    P.line(strap, [50, 54, 54, 54, 54], INK, on);
    P.line(strap, [36, 40, 40, 40, 40], "#575c78", on);
    P.line(strap.map(([x, y]) => [x - 8, y - 12]), [6, 8, 8, 8, 8], "#c6cbd9", on);
    P.line(strap.map(([x, y]) => [x + 6, y + 10]), [2, 3, 3, 3, 2], INK, on);
    // a high stand collar close round the neck, its edge piped pale
    const collar = [[112, 394, 1], [168, 414], [240, 422], [300, 404], [346, 372, 1], [364, 436], [378, 478, 1], [308, 500], [220, 508], [136, 498], [92, 466, 1]];
    cloth(P, collar, { col: "#3a3550", col2: "#171420", grad: [356, 390, 110, 500], inkW: 5.4, rimW: 7 });
    P.fill(sharp([[80, 380], [196, 428], [210, 540], [70, 540]]), { clip: collar, col: BLACK, a1: 0.8, wob: 0 });
    P.fill(sharp([[310, 420], [344, 386], [362, 436], [374, 472], [322, 492]]), { clip: collar, col: LIT, wob: 0 });
    const lip = [[113, 397], [169, 416], [240, 424], [300, 406], [344, 376]];
    P.line(lip, [3, 11, 12, 11, 3], INK);
    P.line(lip, [1, 4.4, 5, 4.4, 1], PALE);
    P.line([[244, 428], [250, 504]], [5, 3], INK);
  });
  // the far arm comes up from behind his ribs to the fist by the guard
  const G = guard, [dx, dy] = tip ? axis(G, tip) : [0.962, -0.273];
  const h1 = [G[0] - dx * 52, G[1] - dy * 52], h2 = [G[0] - dx * 158, G[1] - dy * 158], a = Math.atan2(dy, dx);
  const m = ([x, y]) => move(x, y);
  // the far arm: out from under his ribs, its forearm rising to the fist by the guard
  const e1 = m([440, 742]);
  limb(P, m([320, 780]), e1, 46, 46, 38);
  wrapped(P, e1, [h1[0] + 14, h1[1] + 22], 46, 36, 23, 5, true);
  if (tip) sword(P, G, tip);
  fist(P, h1, a, { k: 1.12 });
  // the near arm: shoulder, a sleeve creased into the bent elbow, the forearm up to the pommel
  const sh = m([80, 520]), el = m([104, 742]);
  limb(P, sh, el, 66, 58, 48, { rimW: 9, inkW: 6 });
  for (const q of [[[34, 640], [96, 668], [148, 646]], [[44, 692], [92, 700], [136, 690]], [[30, 560], [76, 584], [136, 566]]]) { P.line(q.map(([x, y]) => m([x, y])), [0, 7, 0], INK); P.line(q.map(([x, y]) => m([x + 6, y - 9])), [0, 3, 0], "#5c5878"); }
  wrapped(P, m([120, 736]), [h2[0] - 8, h2[1] + 24], 50, 38, 23, 5);
  cloth(P, sharp([[72, 708], [118, 676], [172, 726], [146, 724], [160, 756], [126, 742], [122, 778], [86, 748]].map(([x, y]) => m([x, y]))), { inkW: 4.6, rimW: 4 });
  fist(P, h2, a, { k: 1.18 });
}

// ---- his head --------------------------------------------------------------------------------------------------------------------
const thinned = (B, k) => {
  const i = k ** 0.62, w = (o = {}) => ({ ...o, inkW: (o.inkW ?? 0) * i, soft: (o.soft ?? 0) * k, rimW: (o.rimW ?? 4) * i, shadeW: (o.shadeW ?? 10) * k, wob: (o.wob ?? 0.8) * Math.min(k, 1) });
  return { light: B.light, base: B.base ?? B, fill: (p, o) => B.fill(p, w(o)), line: (p, wd, c, o) => B.line(p, wd, c, w(o)), with: (f, d) => B.with(f, d) };
};
// (x, y) the middle of the face, k the size, yaw slides the face across the skull, body: neck, chest and collar under it
export function foeHead(P, { x, y, k = 1, roll = 0, yaw = 0, look = [0, 0], body = false, t = 0, fly = 0 }) {
  const c = Math.cos(roll), n = Math.sin(roll);
  P.with((px, py) => {
    const u = px - 590, U = (u + yaw * 90 * Math.max(0, 1 - (u / 175) ** 2)) * k, V = (py - 290) * k;
    return [x + U * c - V * n, y + U * n + V * c, k ** 0.82];
  }, () => {
    const Q = k === 1 ? P : thinned(P, k);
    (body ? foeClose : foeSkull)(Q, { t, look, still: true, sweat: false, fly });
    // the lids come down on the eyes: a grown man measuring, not staring
    for (const s of [-1, 1]) {
      const M = (q) => q.map(([u, v, corner]) => [590 + s * 66 + s * u, 268 + v, corner]);
      const ball = M([[-36, 3, 1], [-18, -7], [8, -10], [30, -5], [40, 5, 1], [22, 13], [-4, 14], [-24, 11]]);
      const ix = 590 + s * 66 + look[0], iy = 272 + look[1];
      Q.fill(oval(ix, iy, 10.5, 10.5), { clip: ball, col: "#c9a23c", col2: "#6b4a14", grad: [ix, iy + 8, ix, iy - 8], ink: INK, inkW: 2.8, wob: 0 });
      Q.fill(oval(ix, iy, 3.6, 4.2, 10), { clip: ball, col: INK, wob: 0 });
      Q.fill(oval(ix + 3.4, iy + 1.4, 1.9, 1.9, 8), { clip: ball, col: "#fff6d0", wob: 0 });
      Q.fill(M([[-42, -2], [-20, -16], [8, -18], [32, -12], [46, 6], [30, -1], [6, -3], [-18, 0]]), { col: "#353e5a", wob: 0 });
      Q.line(M([[-40, 4], [-18, -1], [6, -3], [30, 0], [44, 7]]), [2, 7, 8.4, 6.4, 2], INK);
    }
  });
}

// ---- the whole man, carried on through the place where nothing was --------------------------------------------------------------
// F and B are his near and far side. head: x, y, roll, which way he looks (1 along the thrust, -1 back at the seat). a: the blade
const KEYS = {
  pitch: { neck: [930, 372], waist: [812, 456], head: [990, 340, 0.24, 1], sf: [934, 410], sb: [902, 352], elF: [1000, 484], hF: [1076, 492], elB: [862, 440], hB: [1012, 476], legF: [[826, 468], [938, 540], [922, 648]], legB: [[792, 446], [668, 508], [548, 436]], toeB: 2.9, a: 0.6, fly: 1 },
  land: { neck: [1000, 430], waist: [878, 486], head: [1060, 412, 0.4, 1], sf: [996, 468], sb: [978, 406], elF: [1052, 548], hF: [1110, 586], elB: [912, 496], hB: [1058, 566], legF: [[890, 500], [1010, 552], [972, 668]], legB: [[856, 478], [752, 586], [636, 600]], toeB: 2.4, a: 0.3, fly: 0.8 },
  catch: { neck: [936, 420], waist: [858, 524], head: [972, 378, 0.3, 1], sf: [962, 456], sb: [884, 416], elF: [1036, 524], hF: [1084, 596], elB: [816, 492], hB: [738, 536], legF: [[880, 532], [1012, 540], [1000, 668]], legB: [[836, 522], [748, 600], [640, 664]], toeB: 3.14, a: 0.24, fly: 0.5 },
  snap: { neck: [912, 380], waist: [862, 516], head: [872, 310, 0.62, -1], sf: [956, 418], sb: [858, 406], elF: [1030, 494], hF: [1080, 586], elB: [794, 478], hB: [724, 512], legF: [[884, 524], [1012, 534], [1000, 668]], legB: [[840, 516], [750, 598], [640, 664]], toeB: 3.14, a: 0.22, fly: 0.3 },
  look: { neck: [916, 388], waist: [862, 520], head: [878, 322, 0.46, -1], sf: [958, 426], sb: [860, 412], elF: [1028, 500], hF: [1078, 588], elB: [798, 482], hB: [730, 516], legF: [[884, 528], [1012, 536], [1000, 668]], legB: [[840, 520], [750, 600], [640, 664]], toeB: 3.14, a: 0.22, fly: 0 },
};
function leg(P, [hip, knee, ankle], toe, far) {
  const o = far ? { col: "#1c1928", col2: "#0b0a12" } : {};
  // wide trousers to below the knee, gathered into bound shins
  const mid = [mix(knee[0], ankle[0], 0.34), mix(knee[1], ankle[1], 0.34)];
  limb(P, hip, knee, 46, 50, 38, o);
  limb(P, knee, mid, 40, 40, 24, o);
  wrapped(P, mid, ankle, 24, 20, 13, 6, far);
  const c = Math.cos(toe), s = Math.sin(toe), f = s < 0 || c < -0.5 ? -1 : 1, p = (u, v) => [ankle[0] + c * u - s * v * f, ankle[1] + s * u + c * v * f, 1];
  P.fill([p(-16, -12), p(14, -12), p(30, 0), p(58, 6), p(60, 17), p(-14, 18), p(-20, 6)], { col: far ? "#15131e" : "#27233a", ink: INK, inkW: 4.4, rim: RIM, rimW: 4, rimDir: [0.4, -0.9] });
  P.line([p(-14, 12), p(58, 12)], [2.4, 2.4], PALE_SH);
}
function arm(P, s, e, h, far) {
  limb(P, s, e, 36, 34, 23, far ? { col: "#1c1928", col2: "#0b0a12" } : {});
  wrapped(P, e, h, 22, 19, 12, 6, far);
}
// k: how large he stands, about the floor under him
export function runner(P, key, k = 1.26) {
  P.with((x, y) => [900 + (x - 900) * k, 668 + (y - 668) * k, k], () => man(P, key));
}
function man(P, key) {
  const q = KEYS[key], [ux, uy, len] = axis(q.neck, q.waist), T = (a, c, k) => [q.neck[0] + ux * a - uy * c, q.neck[1] + uy * a + ux * c, k];
  const d = [Math.cos(q.a), Math.sin(q.a)], G = [q.hF[0] + d[0] * 26, q.hF[1] + d[1] * 26], tip = [G[0] + d[0] * 230, G[1] + d[1] * 230];
  P.fill(oval(q.waist[0], 672, 270, 26, 24), { col: "#000305", a1: 0.7, soft: 16, wob: 0 });
  leg(P, q.legB, q.toeB, true);
  arm(P, q.sb, q.elB, q.hB, true);
  if (key === "pitch" || key === "land") fist(P, q.hB, q.a, { k: 0.5, dim: true });
  else fist(P, q.hB, Math.atan2(q.hB[1] - q.elB[1], q.hB[0] - q.elB[0]), { k: 0.55, dim: true });
  leg(P, q.legF, 0.05, false);
  const trunk = [T(-6, 30), T(8, 66), T(46, 74), T(len * 0.6, 50), T(len - 6, 44), T(len + 46, 56, 1), T(len + 22, 16, 1), T(len + 62, -6, 1), T(len + 20, -26, 1), T(len + 40, -54, 1), T(len - 6, -46), T(len * 0.6, -50), T(46, -76), T(8, -68), T(-6, -30)];
  cloth(P, trunk, { grad: [...q.neck, q.waist[0], q.waist[1] + 60], inkW: 5.4, rimW: 7 });
  P.fill([T(20, 10), T(70, 90), T(len + 90, 90), T(len + 90, 6), T(len - 30, 22), T(len * 0.5, 4)], { clip: trunk, col: BLACK, a1: 0.82, wob: 0 });
  const flap = [T(2, -34), T(40, -12), T(len * 0.55, 20), T(len - 8, 40)].map((p) => p.slice(0, 2));
  P.line(flap, [9, 14, 14, 9], INK, { clip: trunk });
  P.line(flap, [4, 7, 7, 4], PALE, { clip: trunk });
  const sash = [T(len - 20, 48, 1), T(len - 10, 0), T(len - 20, -50, 1), T(len + 6, -52, 1), T(len + 14, 0), T(len + 6, 50, 1)];
  P.fill(sash, { col: PALE, col2: PALE_SH, grad: [...T(len - 4, -40).slice(0, 2), ...T(len - 4, 30).slice(0, 2)], ink: INK, inkW: 4, wob: 0.2 });
  const tail = T(len - 2, -44);
  for (const [dx, dy] of [[-70, 40], [-40, 76]]) { const c = [tail.slice(0, 2), [tail[0] + dx * 0.6, tail[1] + dy * 0.6 - 40 * q.fly], [tail[0] + dx - 70 * q.fly, tail[1] + dy - 70 * q.fly]]; P.line(c, [17, 13, 3], INK); P.line(c, [11, 8, 1], PALE_SH); }
  const neck = seg([mix(q.neck[0], q.head[0], 0.7), mix(q.neck[1], q.head[1], 0.7)], T(14, 0), 26, 28, 36);
  P.fill(neck, { col: "#4d566c", ink: INK, inkW: 4, wob: 0.2 });
  const [hx, hy, roll, way] = q.head, c = Math.cos(roll), n = Math.sin(roll), H = 0.52;
  P.with((x, y) => { const u = (x - 232) * H * way, v = (y - 262) * H; return [hx + u * c - v * n, hy + u * n + v * c, H ** 0.6]; }, () => headBack(thinned(P, H), q.fly, false));
  const collar = [T(-20, 34, 1), T(-2, 12), T(-6, -10), T(-24, -34, 1), T(12, -40), T(24, 0), T(12, 42)];
  cloth(P, collar, { col: "#3a3550", col2: "#171420", inkW: 4, rimW: 4 });
  P.line([T(-19, 33), T(-2, 12), T(-6, -10), T(-23, -33)].map((p) => p.slice(0, 2)), [1.6, 3.4, 3.4, 1.6], PALE);
  arm(P, q.sf, q.elF, q.hF, false);
  sword(P, G, tip, { s: 0.55, hilt: 140 });
  fist(P, q.hF, q.a, { k: 0.62 });
}

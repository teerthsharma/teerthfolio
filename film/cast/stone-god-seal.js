// Zhongli worn by the seal. head / bust / spear / portrait / cup / leaf, on seal-head.js's sheet; lit hard from the right.
import { finger } from "./hero-kit.js";
import { muzzle, sober } from "./instinct-seal.js";
import { cloth, FACE, HULL } from "./parody-heads.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";
import { mix } from "../painter.js";
import { smooth } from "../fx.js";

const INK = "#120a0c", GOLD = "#e8b64a", GOLD2 = "#8a5416", AMBER = [1.7, 0.9, 0.16], EMBER = [2.6, 1.25, 0.16];
// [mid, root, shade, deep, gleam]
export const HAIR = ["#2b1812", "#1b0f0c", "#100807", "#080404", "#a86a3c"];
const FUR = { fur: "#8d8991", dark: "#68636f", light: "#a39ea6", pale: "#d8d0cc" };
const id = (p) => p, sides = [id, flip];
const circle = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const diamond = (x, y, rx, ry) => [[x, y - ry, 1], [x + rx, y, 1], [x, y + ry, 1], [x - rx, y, 1]];

// one unbroken tail: gathered at the nape, clasped under the jaw, down over his right shoulder, the ends burning like coals
// [root x, outer x, mid y, tip x, tip y, inner x]
const LOCKS = [[482, 378, 534, 386, 598, 486], [540, 602, 520, 570, 588, 516], [496, 408, 554, 436, 622, 520], [524, 556, 552, 510, 616, 462], [508, 436, 510, 472, 580, 516]];
export function tail(P, { t = 0, wind = 0 } = {}) {
  const w = (i, y) => (5 * Math.sin(t * 1.6 + i) + wind * (150 + 40 * Math.sin(t * 17 + i * 2))) * Math.max(0, (y - 430) / 220);
  const neck = [[566, 292, 1], [636, 330], [572, 418, 1], [484, 418, 1], [488, 356]];
  const glow = (x, y, rx, ry, a) => P.fill(circle(x, y, rx, ry), { col: [1.4, 0.6, 0.05], add: 1, soft: Math.min(rx, ry), a1: a, wob: 0 });
  glow(470, 604, 170, 110, 0.34);
  P.fill(neck, { col: HAIR[1], col2: "#43251a", grad: [480, 420, 600, 320], hard: 0.6, ink: INK, inkW: 4.5, rim: "#f0a850", rimW: 7, rimDir: [-0.7, -0.6] });
  P.line([[592, 336], [548, 372], [528, 414]], [0, 4, 3], INK, { clip: neck });
  for (const d of [-34, -18, 26]) P.line([[590 + d, 340], [546 + d, 378], [526 + d, 420]], [0, 4.5, 3], HAIR[4], { clip: neck });
  LOCKS.forEach(([rx, ox, my, tx, ty, ix], i) => {
    const q = [[rx - 24, 418, 1], [(rx + ox) / 2 - 22, 468], [ox + w(i, my), my], [tx + w(i, ty), ty, 1], [ix + w(i, my), my + 16], [(rx + ix) / 2 + 24, 470], [rx + 28, 418, 1]];
    P.fill(q, { col: "#3a2016", col2: HAIR[1], grad: [420, 430, 580, 520], hard: 0.6, jag: 5, tex: 0.08, ink: INK, inkW: 4.5, rim: "#f0a850", rimW: 6, rimDir: [-0.8, -0.4] });
    const cl = { clip: q };
    P.fill([[320, 500], [470, 524], [640, 496], [640, 720], [320, 720]], { ...cl, col: [1.35, 0.46, 0.035], a1: 0.95, soft: 30, wob: 0 });
    P.fill([[320, 552], [470, 576], [640, 546], [640, 720], [320, 720]], { ...cl, col: [2.5, 1.3, 0.16], a1: 0.95, soft: 24, wob: 0 });
    P.line([[rx, 428], [(rx + ox) / 2, 492], [(ox + tx) / 2 + 12, my + 26], [tx + w(i, ty), ty - 8]], [0, 4, 3, 0], INK, { ...cl, a1: 0.8 });
    if (i === 3 || i === 2) P.line([[rx - 12, 440], [(rx + ox) / 2 - 8, 494], [ox + (ox < rx ? 26 : -26), my + 6]], [0, 9, 0], HAIR[4], { ...cl, a1: 0.9 });
    P.line([[ox + w(i, my), my + 10], [tx + w(i, ty), ty]], [0, 3, 0], [2.6, 1.7, 0.5], { ...cl });
  });
  const clasp = [[474, 400, 1], [526, 408], [574, 398, 1], [572, 438, 1], [526, 448], [478, 440, 1]];
  P.fill(clasp, { col: "#ffe08a", col2: GOLD2, grad: [478, 402, 570, 446], hard: 0.6, ink: INK, inkW: 4.5 });
  P.line([[480, 412], [526, 420], [568, 410]], [2.6, 3, 2.6], INK); P.line([[482, 432], [526, 438], [566, 429]], [2.6, 3, 2.6], INK);
  P.fill(diamond(526, 427, 13, 17), { col: [2.4, 1.3, 0.2], ink: INK, inkW: 2.6 });
}
function hairBack(P) {
  P.fill([[640, 46], [552, 58], [490, 108], [462, 190], [460, 268], [478, 318], [522, 338], [640, 300], [758, 338], [802, 312], [826, 230], [820, 150], [790, 96], [724, 50]], { z: -28, col: HAIR[3], col2: HAIR[2], grad: [600, 300, 700, 90], ink: INK, inkW: 3.4, rim: "#f0a850", rimW: 7, rimDir: [1, -0.3] });
}
// big smooth locks swept back to the tie from a parting at x 690; a station is [outer x, y, inner x, y]
// the two side locks are painted behind the face, so the hair goes back behind the cheeks
const SIDES = [
  [[688, 62], [742, 56, 720, 90], [794, 96, 764, 130], [822, 164, 780, 184], [824, 230, 772, 232], [794, 272, 752, 262], [744, 306]],
  [[692, 64], [638, 44, 650, 80], [566, 54, 588, 94], [504, 96, 532, 132], [466, 164, 512, 190], [458, 228, 514, 234], [486, 272, 530, 262], [540, 306]],
];
const CROWN = [
  [[696, 62], [652, 40, 660, 62], [598, 40, 608, 68], [540, 60, 562, 90], [496, 110]],
  [[690, 68], [728, 78, 700, 112], [764, 108, 730, 142], [790, 146, 760, 170], [796, 186]],
  [[692, 70], [646, 64, 660, 100], [586, 80, 606, 122], [530, 108, 556, 140], [498, 138, 530, 158], [478, 180]],
];
// the one long lock: from the parting, across the forehead between the brows, outside the eye, to a point beside the muzzle
const BROW = [[688, 70], [652, 94, 686, 112], [624, 122, 648, 156], [588, 130, 594, 160], [546, 138, 556, 163], [512, 160, 532, 178], [494, 208, 517, 212], [504, 254, 528, 250], [522, 296, 542, 286], [560, 340]];
// ONE hard band of light over the whole crown
const BAND = [[470, 160, 1], [508, 114], [560, 84], [636, 70], [704, 76, 1], [764, 96], [808, 140], [826, 176, 1], [798, 148], [782, 150, 1], [752, 112], [726, 110, 1], [700, 88], [640, 86], [622, 98, 1], [580, 96], [534, 116], [524, 132, 1], [508, 130], [480, 172, 1]];
function mane(P, st, sun, z = 14) {
  const a = st[0], b = st[st.length - 1], mid = st.slice(1, -1), at = (k) => mid.map(([ox, oy, ix, iy]) => [mix(ox, ix, k), mix(oy, iy, k)]);
  const q = [[...a, 1], ...at(0), [...b, 1], ...at(1).reverse()];
  P.fill(q, { z, col: HAIR[1], col2: HAIR[0], grad: [600, 300, 760, 60], hard: 0.6, jag: 4, tex: 0.08, ink: INK, inkW: 4.4, wob: 0.4 });
  P.fill([a, ...at(0.04), b, ...at(0.55).reverse()], { z, clip: q, col: "#48281a", wob: 0.3 });
  P.line([a, ...at(0.7), b], [0, 4, 3.2, 0], HAIR[3], { z, clip: q });
  P.fill(BAND, { z, clip: q, col: sun ? "#ffcc80" : "#d29058", wob: 0.2 });
}
const sway = (t, wind = 0) => (st) => st.map((p, i) => (i === st.length - 1 ? [p[0] + 3 * Math.sin((t ?? 0) * 1.4) + 62 * wind, p[1] + 16 * wind] : i === st.length - 2 && wind ? [p[0] + 30 * wind, p[1], p[2] + 30 * wind, p[3]] : p));
function hairSides(P, o) { SIDES.forEach((st, i) => mane(P, sway(o.t, o.wind)(st), i === 0, -20)); }
function hairFront(P, o) {
  const w = sway(o.t, o.wind);
  CROWN.forEach((st, i) => mane(P, w(st), i === 1));
  // the sun's edge down the lit side
  P.line([[700, 57], [742, 56], [794, 96], [822, 164], [826, 212]], [0, 5, 7, 6, 0], [1.9, 1.15, 0.4], { z: 15, wob: 0.3 });
  P.line([[650, 130], [618, 154], [592, 170], [548, 172], [522, 194], [515, 232], [522, 274], [544, 312]], [0, 8, 9, 8, 7, 7, 5, 0], "#120a0c", { z: 33, a1: 0.3, soft: 5 });
  mane(P, w(BROW), false, 34);
}

// lip height of the shared head, in its own space, and a warp that lays it flat
const lipY = (d) => (d < 28 ? mix(290.5, 297.5, d / 28) : d < 55 ? mix(297.5, 296, (d - 28) / 27) : d < 76 ? mix(296, 283, (d - 55) / 21) : mix(283, 275, Math.min(1, (d - 76) / 8)));
const level = (x, y, z) => {
  const [u, v] = sober(...muzzle(x, y)), d = Math.abs(x - 640);
  if (d > 90 || z > 29) return [u, v];
  const w = 1 - smooth(8, 22, Math.abs(y - lipY(d)));
  return [u - (u - 640) * 0.2 * w * smooth(48, 74, d), v + (297 - sober(...muzzle(x, lipY(d)))[1]) * w];
};
function face(P, o) {
  const Q = Object.create(P);
  Q.fill = (pts, f) => P.fill(pts, f);
  const skip = (pts, f) => (f?.z === 22 && pts.length === 4 && pts[0][1] === 291) || f?.z === 16 || f?.z === 18 || (f?.z === 14 && (pts[0][1] === 170 || pts[0][1] === 158));
  Q.line = (pts, w, c, f) => { if (!skip(pts, f)) P.line(pts, w, c, f); };
  P.with((x, y) => [640 + (x - 640) * 1.14, y], () => faceLayers(P, Q, o));
}
function faceLayers(P, Q, o) {
  P.with(level, () => sealHead(Q, { t: o.t, grin: 0, four: false, open: 0, low: 0, pal: FUR }));
  // one hard light from the right: two thirds of the face lit, the far cheek in a warm shade, soft on the muzzle
  P.fill([[470, 80], [600, 80], [576, 140], [562, 196], [572, 236], [470, 250]], { z: 3, clip: FACE, col: "#35241f", a1: 0.58, soft: 4 });
  P.fill([[470, 236], [572, 230], [560, 268], [578, 308], [576, 352], [606, 404], [470, 404]], { z: 3, clip: FACE, col: "#35241f", a1: 0.58, soft: 16 });
  P.fill([[760, 110], [748, 190], [756, 260], [740, 330], [690, 396], [820, 404], [820, 100]], { z: 3, clip: FACE, col: "#ffb45c", a1: 0.36, soft: 3, wob: 0 });
  // the sun caught in the tips of the fur and along the jaw: separate strokes, no line across the cheek
  for (let i = 0; i < 30; i++) {
    const v = i / 29, y = 196 + 136 * v, x = 781 + 8 * Math.sin(v * 2.8) - 16 * Math.max(0, v - 0.75) * 4 + 4 * hash(i);
    P.line([[x - 5, y - 7], [x + 2, y + 1], [x + 6 + 4 * hash(i + 7), y + 10]], [0, 4.2, 0], [1.9, 1.15, 0.4], { z: -4, wob: 0 });
  }
  P.line([[746, 356], [718, 376], [682, 390], [650, 395]], [0, 5, 4, 0], [1.9, 1.15, 0.4], { z: 3, wob: 0.3 });
}
function brows(P, { brow = 0 }) {
  for (const m of sides) P.fill(m([[532, 176, 1], [556, 165], [590, 165 + brow * 0.4], [627, 171 + brow, 1], [600, 171 + brow], [566, 173], [547, 175]]), { z: 17, col: HAIR[1], col2: HAIR[3], grad: [570, 166, 576, 184], hard: 0.8, ink: INK, inkW: 2.4 });
}
const TOP = [[532, 190, 1], [552, 186], [576, 188], [598, 196], [614, 208, 1]];
const BOT = [[614, 208, 1], [598, 214.5], [577, 216.5], [555, 212], [542, 203], [532, 190, 1]];
// open 1 is wide; the held, lidded gaze is 0.8. glow lights the diamonds
export function eyes(P, { open = 0.75, glow = 1, look = [0, 0], fine = 1, tide = 0 }) {
  const low = BOT.slice(0, -1).reverse(), yb = (x) => { let i = 0; while (i < low.length - 2 && low[i + 1][0] < x) i++; const a = low[i], b = low[i + 1]; return mix(a[1], b[1], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1)))); };
  const top = TOP.map(([x, y, c], i) => (i === 0 || i === 4 ? [x, y, c] : [x, mix(yb(x) - 2, y, open), c])), W = (a) => a.map((v) => v * fine);
  for (const side of [0, 1]) {
    const m = side ? flip : id, shape = m([...top, ...BOT.slice(1, -1)]), e = m([[577 + (side ? -look[0] : look[0]), 204 + look[1]]])[0], cx = side ? 708 : 572, to = side ? 694 : 586;
    P.with((x, y) => [to + (x - cx), 204 + (y - 204) * 1.2], () => {
      const red = (y) => P.line(m([[534, y], [520, y - 4], [505, y - 12]]), W([6.5, 4.4, 0]), [0.95, 0.06, 0.03], { z: 15, wob: 0.15 });
      if (open < 0.06) {
        P.line(m([[532, 192], [552, 205], [576, 211], [598, 213], [614, 208]]), W([2, 6, 7, 5, 2]), INK, { z: 15, wob: 0.2 });
        for (const [x, y] of [[538, 199], [550, 206], [564, 210]]) P.line(m([[x, y], [x - 8, y + 7]]), W([3.4, 0]), INK, { z: 15 });
        red(193); return;
      }
      P.fill(shape, { z: 14, col: side ? "#fff0d8" : "#e6cfbc", col2: side ? "#b8845c" : "#8a5e48", grad: [e[0], 212, e[0], 190], hard: 0.6, ink: INK, inkW: 2.2 * fine, inkV: 0.3, wob: 0.2 });
      const cl = { z: 14, clip: shape, wob: 0 };
      P.fill(circle(e[0], e[1], 16, 15, 20), { ...cl, col: "#b85806", col2: "#4a1602", grad: [e[0], e[1] + 12, e[0], e[1] - 8], hard: 0.35, ink: "#3c1204", inkW: 2.6 * fine, inkV: 0.1 });
      P.fill(diamond(e[0], e[1] + 3, 10.5, 13), { ...cl, col: "#2a0a00" });
      P.fill(diamond(e[0], e[1] + 3, 8.2, 10.8), { ...cl, col: [1.3 + 0.9 * glow, 0.95 + 0.85 * glow, 0.2 + 0.6 * glow] });
      P.fill(circle(e[0], e[1], 32, 21), { z: 14, col: [0.26 * glow, 0.12 * glow, 0.01], add: 1, soft: 20, wob: 0 });
      // the wave he has not turned to look at, small in each eye: its crest rises across the diamond, foam along the top
      if (tide > 0) {
        const y = e[1] + 19 - 21 * tide, crest = [[-20, 5], [-10, 1], [-3, -5], [4, -7], [10, -3], [4, -3], [8, 1], [20, 3]].map(([u, v]) => [e[0] + u, y + v]), in_ = { z: 14, clip: circle(e[0], e[1], 16, 15, 20), wob: 0 };
        P.fill([...crest, [e[0] + 22, e[1] + 30], [e[0] - 22, e[1] + 30]], { ...in_, col: [0.03, 0.62, 0.6], col2: [0.0, 0.14, 0.2], grad: [e[0], y - 4, e[0], y + 18], hard: 0.3 });
        P.line(crest, [1.6, 2.4, 2.8, 3, 2.6, 1.6, 2.2, 1.6], [1.7, 2.5, 2.4], in_);
        P.line([...diamond(e[0], e[1] + 3, 8.2, 10.8), [e[0], e[1] - 7.8, 1]], [1.3, 1.3, 1.3, 1.3, 1.3], [2.2, 1.5, 0.45], in_);
      }
      P.line(m(top), W([3, 7.5, 8, 6.4, 2]), INK, { z: 15, wob: 0.2 });
      P.line(m([[552, 210], [574, 218], [598, 216], [610, 211]]), W([0, 1.8, 1.6, 0]), INK, { z: 15, a1: 0.85 });
      P.line(m([[540, 179], [566, 177], [594, 186], [608, 195]]), W([0, 2, 2, 0]), INK, { z: 15, a1: 0.75 });
      red(top[0][1] + 0.5);
    });
  }
}
const hang = (t, wind) => { const sw = 6 * Math.sin(t * 2.3) + 70 * wind; return (y) => 813 + sw * ((y - 262) / 200) ** 2; };
// hot light from above, run a part u of the way down the edge of the jaw and down the tassel
function creep(P, { t = 0, wind = 0, creep: u = 0 }) {
  const X = hang(t, wind), jaw = [[801, 214], [800, 268], [785, 326], [752, 358], [720, 379], [682, 393], [644, 397]];
  for (const path of [jaw, [268, 300, 340, 372, 420, 466].map((y) => [X(y) + 17, y])]) {
    const end = u * (path.length - 1), i = Math.min(path.length - 2, Math.floor(end)), tip = [0, 1].map((k) => mix(path[i][k], path[i + 1][k], end - i)), q = [...path.slice(0, i + 1), tip];
    const w = q.map((_, j) => (j && j < q.length - 1 ? 9 : 1));
    // on the jaw the light has width: it warms the cheek behind the bright edge
    if (path === jaw && u > 0.02) P.fill([...q.map(([x, y]) => [x, y]), ...q.map(([x, y], j) => [x - 62 * (j / q.length), y - 30 * (j / q.length)]).reverse()], { z: 36, col: [0.62, 0.3, 0.03], add: 1, soft: 16, wob: 0 });
    P.line(q, w.map((v) => v * 2.6), [0.9, 0.4, 0.03], { z: 36, add: 1, soft: 14, wob: 0 });
    P.line(q, w, [2.6, 1.45, 0.3], { z: 36, wob: 0 });
    P.fill(circle(tip[0], tip[1], 12), { z: 36, col: [1.5, 1.0, 0.3], add: 1, soft: 14, wob: 0 });
    if (u > 0 && u < 1) for (const [dx, dy] of [[30, 0], [0, 30]]) P.line([[tip[0] - dx, tip[1] - dy], tip, [tip[0] + dx, tip[1] + dy]], [0, 5, 0], [3, 2.4, 1.1], { z: 36, add: 1, wob: 0 });
  }
}
function earring(P, { t = 0, wind = 0 }) {
  const X = hang(t, wind);
  const c = { z: 20, ink: INK, inkW: 3.6 }, gold = (q, y0, y1) => P.fill(q, { ...c, col: "#ffe487", col2: "#a5650e", grad: [X(y0) - 12, y0, X(y1) + 14, y1], hard: 0.65 });
  gold(circle(X(262), 262, 8), 256, 270);
  gold(diamond(X(282), 282, 9, 13), 274, 292);
  const q = [[X(372) - 9, 366, 1], [X(372) + 9, 366, 1], [X(430) + 18, 430], [X(462) + 15, 464, 1], [X(446) + 5, 444], [X(468), 474, 1], [X(446) - 7, 444], [X(462) - 17, 460, 1], [X(428) - 16, 426]];
  P.fill(q, { ...c, col: "#e0621c", col2: "#701c0a", grad: [780, 400, 816, 430], hard: 0.6 });
  for (const d of [-5, 1, 7]) P.line([[X(372) + d * 0.4, 374], [X(420) + d, 420], [X(458) + d * 1.6, 458]], [1.6, 2.2, 0], "#ffc060", { z: 20, clip: q });
  const body = [[X(292), 292, 1], [X(304) + 14, 304], [X(326) + 17, 326], [X(350) + 8, 352], [X(358) + 4, 358, 1], [X(384) + 20, 382, 1], [X(370), 369, 1], [X(384) - 20, 382, 1], [X(358) - 4, 358, 1], [X(348) - 11, 348], [X(322) - 15, 322], [X(304) - 10, 304]];
  gold(body, 296, 372);
  P.line([[X(312) - 12, 314], [X(318), 322], [X(312) + 14, 314]], [0, 2.4, 0], INK, { z: 20 });
  for (const y of [334, 346]) for (const d of [-7, 5]) P.line([[X(y) + d - 6, y], [X(y) + d, y + 6], [X(y) + d + 6, y]], [0, 1.8, 0], "#8a4a08", { z: 20, clip: body });
  P.fill(circle(X(304) + 3, 305, 3.6), { z: 20, col: INK }); P.fill(circle(X(303) + 2, 304, 1.2), { z: 20, col: [2.4, 2.2, 1.8] });
  P.line([[X(300) - 5, 302], [X(340) - 9, 340]], [0, 3, 0], "#fff6c8", { z: 20, clip: body });
}
const headFront = (P, o) => { hairSides(P, o); face(P, o); brows(P, o); eyes(P, o); hairFront(P, o); };
// yaw / pitch / roll turn it; open, glow, look, brow act on the face
const rig = (o) => { const r = turn(o); return (x, y, z) => r(640 + (x - 640) * 1.07, y, z); };
export function head(P, o = {}) { P.with(rig(o), () => { hairBack(P, o); headFront(P, o); earring(P, o); }); }

const brown = (P, q, o = {}) => cloth(P, q, "#28150f", "#0d0605", { grad: [930, 440, 430, 700], hard: 0.7, ...o });
const gold = (P, pts, w = 8) => { P.line(pts, pts.map(() => w + 4), INK); P.line(pts, pts.map(() => w), GOLD); P.line(pts.map(([x, y]) => [x + w * 0.18, y - 1]), pts.map(() => w * 0.3), "#fff0b0"); };
function scales(P, clip, x0, y0, nx, ny, r, col, a1 = 0.8) {
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * r * 2 + (j % 2) * r, y = y0 + j * r * 1.15; P.line([[x - r, y], [x - r * 0.7, y + r * 0.75], [x, y + r], [x + r * 0.7, y + r * 0.75], [x + r, y]], [1, 2.6, 3.4, 2.6, 1], col, { clip, a1 }); }
}
export function coat(P, o = {}) {
  if (!o.robe) brown(P, HULL.map(([x, y]) => [640 + (x - 640) * 1.14, y]));
  P.fill([[556, 350], [724, 350], [750, 470], [640, 590], [530, 470]], { col: "#f6e7c6", col2: "#8a6c64", grad: [700, 420, 560, 470], hard: 0.7, ink: INK, inkW: 4 });
  P.fill([[556, 350], [608, 350], [598, 470], [616, 590], [530, 470]], { col: "#35241f", a1: 0.45, soft: 6, wob: 0 });
  if (!o.robe) cloth(P, [[548, 486], [640, 548], [732, 486], [770, 780], [510, 780]], "#34303c", "#141118", { grad: [760, 520, 520, 700] });
  for (const y of o.robe ? [] : [628, 692]) for (const x of [612, 668]) P.fill(circle(x, y, 9), { col: "#ffdc78", col2: GOLD2, grad: [x - 6, y - 6, x + 6, y + 6], ink: INK, inkW: 3 });
  for (const m of sides) cloth(P, m([[566, 428, 1], [640, 500, 1], [606, 552, 1], [556, 470]]), "#fff4e2", "#a898a8", { inkW: 4 });
  for (const s of [0, 1]) {
    const m = s ? flip : id, lit = s ? "#351d13" : "#1c0f0b";
    const lap = m([[528, 420, 1], [436, 470], [478, 520, 1], [446, 548, 1], [520, 660], [604, 780, 1], [610, 660], [588, 560], [548, 500]]);
    cloth(P, lap, lit, "#0c0505", { grad: [930, 440, 430, 700], rim: s ? "#ffb858" : undefined, rimW: 9, rimDir: [1, -0.3] });
    scales(P, lap, s ? 660 : 440, 500, 7, 13, 17, GOLD, s ? 0.55 : 0.35);
    gold(P, m([[528, 424], [438, 470], [478, 518], [448, 548], [520, 658], [600, 774]]), 8);
    if (o.robe) continue; // the walk paints one coat of its own, with no cape over it
    const sh = m([[470, 448], [390, 472], [300, 512], [230, 590], [300, 600], [372, 560], [462, 524]]);
    cloth(P, sh, s ? "#3c2115" : "#1f100c", "#0e0606", { grad: [930, 440, 430, 700] });
    scales(P, sh, s ? 780 : 210, 462, 11, 8, 17, GOLD, s ? 0.95 : 0.6);
    gold(P, m([[462, 526], [372, 562], [300, 602], [232, 592]]), 9);
    for (const l of [[[330, 610], [310, 690], [318, 770]], [[414, 590], [404, 660], [438, 760]]]) P.line(m(l), [0, 6, 3], INK, { a1: 0.8 });
    if (s) P.line([[752, 420], [860, 468], [1000, 516], [1086, 600], [1112, 700]], [0, 8, 9, 8, 0], [1.9, 1.15, 0.4], { wob: 0.4 });
  }
  P.fill(diamond(640, 536, 34, 46), { col: "#ffdc78", col2: GOLD2, grad: [620, 500, 668, 574], hard: 0.8, ink: INK, inkW: 4.5 });
  P.fill(diamond(640, 536, 17, 27), { col: AMBER, col2: "#a04404", grad: [640, 520, 648, 562], hard: 0.7, ink: INK, inkW: 2.6 });
  P.fill(diamond(636, 528, 4, 9), { col: [2.8, 2.4, 1.4] });
  P.fill(circle(640, 536, 60), { col: [0.5, 0.26, 0.02], add: 1, soft: 46, a1: 0.8 + 0.2 * Math.sin((o.t ?? 0) * 3), wob: 0 });
}

// the tall collar, both points standing beside the jaw
function collar(P) {
  for (const s of [0, 1]) {
    const m = s ? flip : id, q = m(s ? [[424, 290, 1], [494, 372], [548, 434], [624, 496, 1], [598, 552, 1], [516, 512], [438, 460], [424, 372]] : [[462, 292, 1], [504, 372], [548, 434], [624, 496, 1], [598, 552, 1], [522, 512], [454, 460], [446, 372]]);
    cloth(P, q, s ? "#391f14" : "#20120d", "#0c0505", { grad: [800, 320, 480, 500], rim: s ? "#ffc468" : undefined, rimW: 9, rimDir: [1, -0.2] });
    P.line(m([[478, 340], [492, 420], [532, 478], [592, 520]]), [0, 6, 6, 0], INK, { a1: 0.9 });
    gold(P, m(s ? [[428, 297], [496, 374], [550, 436], [622, 494]] : [[464, 299], [506, 374], [550, 436], [622, 494]]), 9);
    gold(P, m(s ? [[428, 297], [427, 372], [440, 458], [516, 510], [596, 548]] : [[464, 299], [448, 372], [456, 458], [522, 510], [596, 548]]), 6);
  }
}

// black shaft, gold bands, a narrow plain leaf head; level enough to show past both shoulders
export function spear(P, { a = [40, 552], b = [1250, 316], t = 0 } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / L, s = (b[1] - a[1]) / L;
  const at = (u, v, k) => [a[0] + c * u - s * v, a[1] + s * u + c * v, ...(k ? [k] : [])], n = L - 150, ink = { ink: INK, inkW: 4 };
  const g = (q) => P.fill(q, { col: "#ffe08a", col2: GOLD2, grad: [...at(n, -18), ...at(n, 18)], hard: 0.65, ...ink });
  P.fill([at(0, -12, 1), at(n, -12, 1), at(n, 12, 1), at(0, 12, 1)], { col: "#2c2632", col2: "#08060b", grad: [...at(100, -12), ...at(100, 12)], hard: 0.6, ...ink });
  P.line([at(8, -6), at(n - 8, -6)], [3, 3], "#d8a858");
  for (const u of [30, 110, 134, 214, n - 240, n - 150, n - 126, n - 56]) g([at(u, -15, 1), at(u + 13, -15, 1), at(u + 13, 15, 1), at(u, 15, 1)]);
  const w = 7 * Math.sin(t * 2.7), [x, y] = at(n - 8, 6);
  for (const [dx, len] of [[-16, 58], [2, 70]]) P.line([[x, y], [x + dx + w * 0.5, y + len * 0.55], [x + dx - 14 + w, y + len]], [6, 9, 0], "#c87a22");
  g([at(n - 6, -17, 1), at(n + 20, -13, 1), at(n + 20, 13, 1), at(n - 6, 17, 1)]);
  g([at(n + 18, -10, 1), at(n + 62, -23), at(L, 0, 1), at(n + 62, 23), at(n + 18, 10, 1)]);
  P.fill([at(n + 26, -5, 1), at(n + 62, -15), at(L - 16, 0, 1), at(n + 62, 15), at(n + 26, 5, 1)], { col: "#4a3c4c", col2: "#100c14", grad: [...at(n + 62, -15), ...at(n + 62, 15)], hard: 0.9, ...ink, inkW: 2.4 });
  P.line([at(n + 24, 0), at(n + 80, 0), at(L - 14, 0)], [3, 3, 0], [1.9, 1.3, 0.45]);
}
// blocks of slate with lines of amber light, hung still behind him; far ones smaller and lost in haze. x, y, radius, stretch, turn, far
const STONES = [[322, 82, 38, 1.35, 0.5, 1], [178, 268, 56, 0.72, 0.35, 0], [318, 344, 22, 1.3, -0.6, 1], [968, 96, 58, 0.74, -0.45, 0], [1062, 244, 28, 1.3, 0.9, 1], [1016, 440, 46, 0.8, 0.3, 0], [120, 100, 24, 0.8, -0.7, 1]];
export function stones(P) {
  STONES.forEach(([x, y, r, k, a, far], i) => {
    const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + r * (u * c / k - v * s * k), y + r * (u * s / k + v * c * k), 1];
    const q = [[-0.9, -0.55], [-0.2 + 0.3 * hash(i), -1.05], [0.85, -0.7], [1.1, 0.15 * hash(i + 2)], [0.55, 0.9], [-0.35, 1.0], [-1.05, 0.35]].map(([u, v], n) => { const d = 0.86 + 0.28 * hash(i * 11 + n); return at(u * d, v * d); });
    const ridge = at(-0.15 + 0.3 * hash(i + 5), -0.15);
    P.fill(q, { col: far ? "#41606a" : "#525c68", col2: far ? "#243f46" : "#1a212c", grad: [x + r * 0.4, y - r, x - r * 0.3, y + r], hard: 0.85, jag: 8, tex: 0.3, ink: far ? "#10232a" : INK, inkW: far ? 3 : 4.5, rim: far ? "#b08a50" : "#ffc468", rimW: far ? 5 : 8, rimDir: [0.8, -0.6] });
    P.fill([q[3], q[4], q[5], q[6], ridge], { clip: q, col: "#060c14", a1: far ? 0.3 : 0.5 });
    P.line([q[0], ridge, q[3]], [0, far ? 2 : 3, 0], "#8fa0aa", { clip: q, a1: 0.6 });
    const main = [at(-1.1, -0.5 + hash(i + 7)), at(-0.5, 0.05), at(-0.15, -0.05 + 0.4 * hash(i + 8)), at(0.25, 0.45), at(0.45, 1.05)];
    for (const l of [main, i % 3 ? [main[2], at(0.35, -0.25), at(0.4, -0.55 - 0.5 * hash(i + 9))] : [main[1], at(-0.6, 0.45), at(-0.55, 0.8)]]) {
      P.line(l, [0, r * 0.26, r * 0.16, 0], [1.2, 0.6, 0.08], { clip: q, add: 1, soft: r * 0.2, a1: far ? 0.3 : 0.5 });
      P.line(l, [0, r * 0.08, r * 0.05, 0], far ? [1.3, 0.8, 0.22] : [2.4, 1.4, 0.3], { clip: q });
    }
  });
}

// the whole held pose: stones, spear behind the back, the coat, the low tail over it, the head
export function portrait(P, o = {}) {
  const light = P.light; P.light = [0.72, -0.7];
  if (!o.robe) { stones(P); spear(P, o); }
  P.with((x, y) => [640 + (x - 640) * (0.91 + 0.2 * Math.max(0, Math.min(1.1, y / 720))), y], () => {
    P.with(rig(o), () => hairBack(P, o));
    coat(P, o);
    collar(P);
    tail(P, o);
    P.with(rig(o), () => headFront(P, o));
    P.with(rig(o), () => earring(P, o));
    if (o.creep > 0) P.with(rig(o), () => creep(P, o));
  });
  P.light = light;
}
export const bust = (P, o = {}) => portrait(P, { a: [-900, 900], b: [-700, 900], ...o });

// a porcelain cup of tea in a black-gloved flipper, the cup's middle at (x, y), s its size
export function cup(P, { x = 640, y = 560, s = 1, t = 0, bare = false } = {}) {
  P.with((u, v) => [x + (u - 640) * s, y + (v - 560) * s, s], () => {
    const paw = { col: "#221f25", col2: "#050406", ink: INK, inkW: 4 }, shine = (q) => P.line(q, [0, 4, 0], [1.5, 0.95, 0.36]);
    if (!bare) {
      finger(P, [[1000, 800], [880, 716], [798, 652]], [96, 66, 42], { col: "#2e1a12", col2: "#0f0706", ink: INK, rim: "#f0a850", rimW: 6, rimDir: [0, -1] });
      // the palm under the cup, its edge curling up round the far side
      const palm = [[826, 636], [766, 602], [720, 596], [640, 626], [580, 606], [556, 562], [536, 558, 1], [520, 600], [548, 652], [640, 672], [730, 674], [786, 692]];
      P.fill(palm, { ...paw, grad: [620, 600, 720, 700] }); shine([[536, 562], [524, 600], [550, 646], [640, 668], [736, 672]]);
      const cuff = [[776, 598, 1], [840, 642], [864, 658, 1], [808, 718], [790, 704, 1], [746, 668]];
      P.fill(cuff, { col: "#f2c04c", col2: "#6e3f0c", grad: [800, 620, 830, 700], hard: 0.65, ink: INK, inkW: 5 });
      P.line([[786, 618], [824, 652], [850, 668]], [3, 4, 3], INK);
    }
    P.fill([[560, 520, 1], [720, 520, 1], [704, 586], [676, 612, 1], [604, 612, 1], [576, 586]], { col: "#f4fff8", col2: "#6fa8a0", grad: [700, 530, 590, 600], hard: 0.6, ink: INK, inkW: 4 });
    P.fill(circle(640, 520, 80, 17, 24), { col: "#d8f0e6", ink: GOLD, inkW: 6 });
    P.fill(circle(640, 522, 66, 11, 24), { col: "#e89a2a", col2: "#7a3c08", grad: [690, 516, 600, 530] });
    if (!bare) {
      finger(P, [[766, 662], [700, 638], [628, 632]], [24, 20, 16], paw);
      finger(P, [[772, 632], [736, 592], [670, 580]], [27, 22, 17], paw);
      shine([[774, 610], [740, 572], [670, 564]]); shine([[730, 626], [690, 618], [634, 618]]);
    }
    for (const [dx, k] of [[-22, 0], [16, 2.4]]) P.line([0, 1, 2, 3, 4].map((i) => [640 + dx + 18 * Math.sin(i * 1.5 + t * 2 + k), 500 - 34 * i]), [0, 15, 12, 9, 0], "#fff4e0", { a1: 0.78, soft: 5 });
  });
}

export function leaf(P, x, y, s, a, o = {}) {
  const c = Math.cos(a), n = Math.sin(a), at = (u, v, k) => [x + s * (u * c - v * n), y + s * (u * n + v * c), ...(k ? [k] : [])];
  P.fill([at(0, -24, 1), at(9, -8), at(7, 9), at(0, 22, 1), at(-8, 7), at(-8, -9)], { col: [1.45, 0.98, 0.22], col2: "#b86a0c", grad: [...at(-9, -16), ...at(9, 14)], hard: 0.6, ink: "#5a2c06", inkW: 1.8, ...o });
  P.line([at(0, -17), at(1, 2), at(0, 20)], [0, s * 1.6, 0], "#8a4a08");
}

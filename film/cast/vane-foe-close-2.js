// The swordsman's own drawings: one head (front and profile), one dark gi, one long straight katana with one guard, his fists on
// its grip and his foot. Head space: origin between the eyes, about 370 px wide at k = 1; a key from the screen right.
import { hash, twos } from "../fx.js";

export const INK = "#05040a", PALE = "#cfc6c4", TEAL = "#6ff0e2", EMBER = "#ff6a2a";
const KEY = "#ffb44a", RED = "#ff3418";
const FUR = "#7d584c", LIT = "#c89670", HIGH = "#f0d0ac", SHADOW = "#421e2a", CORE = "#1e0a14";
const HAIR = "#180d12", HAIR2 = "#3a2028", HAIR3 = "#8a4a3c";
export const oval = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
export const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
const flip = (q) => q.map(([x, y, c]) => [-x, y, c]);
const both = (half) => [...half, ...flip(half).reverse().filter((p) => Math.abs(p[0]) > 0.5)];

// draw at (x, y), k times the size: ink thins less than the drawing shrinks. mirror: face the other way, lit from the other side
export function placed(P, { x, y, k = 1, roll = 0, mirror = false }, draw) {
  const i = k ** -0.3, c = Math.cos(roll), s = Math.sin(roll), m = mirror ? -1 : 1;
  const w = (o = {}) => ({ ...o, inkW: (o.inkW ?? 0) * k * i, soft: (o.soft ?? 0) * k, rimW: (o.rimW ?? 4) * k * i, shadeW: (o.shadeW ?? 10) * k, jag: (o.jag ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(k, 1.4), rimDir: o.rimDir && [o.rimDir[0] * m, o.rimDir[1]] });
  const wrap = (B) => ({ light: B.light, fill: (p, o) => B.fill(p, w(o)), line: (p, wd, col, o) => B.line(p, wd, col, w(o)), with: (f, d) => B.with(f, d) });
  P.with((px, py) => { const u = px * m * k, v = py * k; return [x + u * c - v * s, y + u * s + v * c, k ** 0.78]; }, () => draw(wrap(P)));
}

// ---- the head, front -------------------------------------------------------------------------------------------------------------
const SKULL = both([[0, -178], [72, -172], [130, -148], [167, -104], [182, -48], [178, 14], [188, 74], [184, 118], [160, 172], [122, 220, 1], [70, 252], [30, 265], [0, 266]]);
const TUFT = sharp([[166, 40], [204, 92], [182, 96], [222, 148], [188, 142], [212, 196], [172, 180], [176, 220], [134, 206], [130, 150]]);

// cropped hair brushed up and back in heavy clumps: one silhouette, then locks laid into it
// [root x, y, tip x, y, half width]
const CLUMPS = [[-168, -70, -282, -84, 30], [-156, -112, -292, -178, 38], [-124, -142, -222, -232, 40], [-76, -156, -188, -292, 44], [-16, -162, -84, -276, 40], [46, -158, -22, -306, 44], [100, -144, 58, -252, 38], [144, -118, 146, -238, 34], [170, -74, 226, -146, 26]];
function hair(P, t, fly, rim, key) {
  const lock = ([x, y, X, Y, w], i, inner) => {
    const sway = Math.sin(t * 9 + i * 1.7) * (2 + 6 * fly), ex = X - 30 * fly + sway, ey = Y + 10 * fly + sway * 0.6, dx = ex - x, dy = ey - y, l = Math.hypot(dx, dy), px = (-dy / l) * w, py = (dx / l) * w;
    const q = [[x - px, y - py, 1], [x + dx * 0.48 - px * 0.86 + py * 0.14, y + dy * 0.48 - py * 0.86 - px * 0.14], [ex, ey, 1], [x + dx * 0.56 + px * 0.5, y + dy * 0.56 + py * 0.5], [x + px, y + py, 1]];
    P.fill(q, { col: inner ? HAIR2 : HAIR, ink: INK, inkW: inner ? 2.8 : 5.6, rim: x > 0 ? key : rim, rimW: inner ? 4 : 9, rimDir: x > 0 ? [0.8, -0.6] : [-0.85, -0.4], wob: 0.2 });
    return { q, x, y, dx, dy, px, py };
  };
  P.fill([[-190, -40, 1], [-186, -130], [-110, -196], [0, -214], [110, -196], [186, -130], [190, -40, 1], [120, -96], [0, -116], [-120, -96]], { col: HAIR, ink: INK, inkW: 5, wob: 0.3 });
  CLUMPS.forEach((c, i) => {
    const { q, x, y, dx, dy, px, py } = lock(c, i);
    P.fill([[x + px * 0.1, y + py * 0.1, 1], [x + dx * 0.5 + px * 0.05, y + dy * 0.5 + py * 0.05], [x + dx * 0.94, y + dy * 0.94, 1], [x + dx * 0.55 + px * 0.6, y + dy * 0.55 + py * 0.6], [x + px, y + py, 1]], { col: "#0a0812", a1: 0.9, clip: q, wob: 0 });
    P.line([[x - px * 0.45, y - py * 0.45], [x + dx * 0.45 - px * 0.45, y + dy * 0.45 - py * 0.45], [x + dx * 0.8, y + dy * 0.8]], [0, 7, 0], i % 2 ? HAIR3 : HAIR2, { clip: q, wob: 0 });
    P.line([[x - px * 0.1, y - py * 0.1], [x + dx * 0.6, y + dy * 0.6]], [0, 2.4, 0], HAIR3, { clip: q, wob: 0 });
  });
  CLUMPS.slice(1, 8).forEach(([x, y, X, Y, w], i) => lock([x + 34, y + 18, x + (X - x) * 0.6 + 30, y + (Y - y) * 0.56 + 8, w * 0.62], i + 3, true));
}

// the white band: folded cloth, a knot at the far side and two tails that carry
const BAND = [[-190, -90], [-112, -130], [0, -144], [112, -130], [190, -90], [190, -50, 1], [112, -88], [0, -102], [-112, -88], [-190, -50, 1]];
function tails(P, t, fly, rim) {
  const w = (i) => Math.sin(t * 11 + i) * (3 + 6 * fly);
  [[[-182, -74], [-222, -74 - 4 * fly + w(0)], [-258 - 14 * fly, -56 - 14 * fly + w(1.4)], [-294 - 26 * fly, -54 - 20 * fly + w(2.8)]], [[-184, -60], [-216, -38 + w(2)], [-240 - 14 * fly, -10 - 16 * fly + w(3.3)], [-266 - 28 * fly, -2 - 26 * fly + w(4.6)]]].forEach((q, i) => {
    const e = q[3];
    P.line(q, [24, 28, 26, 12], INK);
    P.line(q, [15, 18, 16, 6], i ? "#aab0c6" : "#dfe5ee");
    P.line(q.map(([x, y]) => [x + 2, y + 6]), [2, 5, 5, 0], "#676d8c");
    for (const d of [-6, 2, 8]) P.line([e, [e[0] - 14 - 6 * hash(d), e[1] + d]], [4, 0], i ? "#aab0c6" : "#dfe5ee");
    P.line(q.map(([x, y]) => [x, y - 8]), [0, 2.4, 2.4, 0], rim);
  });
}
function band(P, rim, key) {
  P.fill(BAND.map(([x, y, c]) => [x, y + 13, c]), { col: CORE, a1: 0.62, clip: SKULL, wob: 0.3 });
  P.fill(BAND, { col: "#e6ebf1", col2: "#b9bfd2", grad: [60, -120, -90, -90], ink: INK, inkW: 4.4, rim: key, rimW: 5, rimDir: [0.8, -0.6], wob: 0.3 });
  P.fill(sharp([[-200, -160], [-70, -160], [-96, -112], [-58, -94], [-86, -40], [-200, -40]]), { col: "#666c8e", clip: BAND, a1: 0.92 });
  P.fill(sharp([[-200, -160], [-150, -160], [-136, -40], [-200, -40]]), { col: "#343858", clip: BAND, a1: 0.9 });
  for (const q of [[[-176, -82], [-110, -106], [-36, -114]], [[20, -130], [86, -116], [164, -84]], [[-60, -120], [-10, -124], [30, -108]]]) P.line(q, [0, 3.6, 0], "#4a4f70", { clip: BAND });
  P.line([[-20, -138], [60, -134], [150, -100]], [0, 3, 0], "#ffffff", { clip: BAND });
  P.line([[-188, -74], [-184, -58]], [8, 4], rim, { clip: BAND });
  P.fill([[-204, -92, 1], [-180, -98], [-166, -72], [-176, -46, 1], [-200, -50], [-210, -70]], { col: "#b2b8cc", ink: INK, inkW: 4.4, rim, rimW: 4, rimDir: [-0.8, -0.5], wob: 0.6 });
  P.line([[-198, -84], [-184, -70], [-172, -74]], [0, 4, 0], INK);
}

// one eye. open 1 as he is, 0.4 a slit, 1.7 wide with fear (the iris shrinks)
function eye(P, s, { open = 1, look = [0, 0], lit, iris = 1 }) {
  const M = (q) => q.map(([u, v, c]) => [s * (72 + u), v, c]);
  const top = (v) => v * open, wide = Math.max(0, open - 1);
  const ball = M([[-42, 9, 1], [-22, top(-7)], [4, top(-15)], [28, top(-17)], [47, -13 - 4 * open, 1], [34, 6 + 4 * wide], [8, 13 + 8 * wide], [-18, 15 + 5 * wide]]);
  P.fill(M([[-56, -2], [-20, -28 * open], [30, -36 * open], [60, -20], [46, 20], [8, 32], [-34, 28]]), { col: CORE, a1: 0.82, soft: 2.4, wob: 0 });
  P.fill(ball, { col: lit ? "#eef0f2" : "#b9bfd0", ink: INK, inkW: 3.4, wob: 0.2 });
  P.fill(M([[-50, -34], [56, -34], [56, top(-9)], [4, top(-5)], [-50, 10]]), { col: "#6a6f94", clip: ball, wob: 0 });
  const x = s * 70 + look[0], y = 1 + look[1] - 2 * wide, r = (14.5 - 5 * wide) * iris;
  P.fill(oval(x, y, r, r * 1.04), { col: "#c8381a", col2: "#2c0402", grad: [x, y + r, x, y - r * 0.6], ink: "#220f02", inkW: 3.4, clip: ball, wob: 0 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; P.line([[x + r * 0.45 * Math.cos(a), y + r * 0.45 * Math.sin(a)], [x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a)]], [1.6, 0], i % 2 ? "#3a0602" : "#ff8a50", { clip: ball, wob: 0 }); }
  P.fill(oval(x, y, r * 0.3, r * 0.42, 10), { col: INK, clip: ball, wob: 0 });
  P.fill(oval(x + r * 0.42, y - r * 0.2, 3.2, 3.2, 8), { col: [2.2, 2.2, 2], clip: ball, wob: 0 });
  P.fill(oval(x - r * 0.45, y + r * 0.45, 1.6, 1.6, 8), { col: "#ffffff", clip: ball, wob: 0 });
  P.fill(oval(x, y, 30, 22), { col: [0.2, 0.03, 0.01], add: 1, soft: 18, wob: 0, a1: 0.8 });
  // the heavy upper lid, the crease over it, the lower lid and the lines under
  P.line(M([[-47, 11], [-24, top(-8)], [3, top(-17)], [29, top(-19)], [50, -14 - 4 * open], [60, -18 - 4 * open]]), [3, 11, 14, 12, 7, 0], INK, { wob: 0.2 });
  P.line(M([[-34, top(-12) - 3], [2, top(-25) - 1], [40, top(-26)]]), [0, 3, 0], INK);
  P.line(M([[-20, 18 + 6 * wide], [10, 17 + 8 * wide], [38, 6 + 4 * wide]]), [0, 3.4, 0], INK);
  P.line(M([[-34, 27], [-4, 31 + 6 * wide], [34, 21]]), [0, 2.4, 0], INK, { a1: 0.8 });
  P.line(M([[-8, 40], [18, 39], [40, 29]]), [0, 1.8, 0], INK, { a1: 0.55 });
  for (const [a, b] of [[[48, -4], [64, 0]], [[46, 6], [60, 16]]]) P.line(M([a, b]), [3, 0], INK);
}

function brows(P, anger, key, rim) {
  for (const s of [-1, 1]) {
    const a = 12 * (anger - 1);
    const q = sharp([[s * 13, 8 + a], [s * 22, -22 + a], [s * 70, -44 + a * 0.3], [s * 130, -60 - a * 0.3], [s * 162, -50 - a * 0.4], [s * 122, -38], [s * 78, -20 + a * 0.3], [s * 40, -5 + a]]);
    P.fill(q.map(([x, y, c]) => [x, y + 7, c]), { col: CORE, a1: 0.66, soft: 3, wob: 0 });
    P.fill(q, { col: "#100d1c", ink: INK, inkW: 3.4, wob: 0.3 });
    P.line([[s * 28, -21 + a], [s * 72, -41 + a * 0.3], [s * 132, -57]], [0, 4.4, 0], s > 0 ? key : "#515a80", { wob: 0.3 });
    for (let i = 0; i < 9; i++) { const u = i / 8, x = s * (32 + 108 * u), y = -18 + a * (1 - u) - 30 * u; P.line([[x, y], [x + s * 16, y - 12]], [3.2, 0], "#100d1c", { wob: 0 }); }
    P.line([[s * 140, -76], [s * 164, -46], [s * 166, -12]], [0, 3, 0], rim, { a1: s < 0 ? 0.7 : 0 });
  }
  // the furrow they squeeze up
  P.line([[-9, -62], [-15, -40], [-10, -18]], [0, 6, 0], INK);
  P.line([[13, -68], [7, -46], [13, -26]], [0, 5, 0], INK);
  P.line([[-30, -56], [-32, -42]], [0, 3, 0], INK, { a1: 0.8 });
  P.line([[-40, 4], [-25, 26], [-28, 52]], [0, 3.4, 0], INK, { a1: 0.8 });
  P.line([[40, 4], [28, 26], [30, 48]], [0, 2.6, 0], INK, { a1: 0.6 });
}

// mouth. "set": lips drawn off shut teeth; "shut": one hard line turned down; "cry": open
function mouth(P, kind) {
  if (kind === "shut") {
    P.line([[-92, 202], [-70, 184], [-34, 176], [0, 170], [34, 176], [70, 184], [92, 202]], [0, 6, 8, 7, 8, 6, 0], INK);
    P.line([[-36, 214], [0, 207], [36, 214]], [0, 4.4, 0], INK);
    P.line([[-70, 192], [-80, 214]], [3.4, 0], INK);
    P.line([[70, 192], [80, 214]], [3.4, 0], INK);
    return;
  }
  const cry = kind === "cry", low = cry ? 34 : 0;
  const maw = cry ? [[-92, 188, 1], [-60, 162], [-24, 168], [0, 162], [24, 168], [60, 162], [92, 188, 1], [72, 236], [34, 258], [-34, 258], [-72, 236]] : [[-110, 216, 1], [-84, 180], [-46, 166], [0, 172], [46, 166], [84, 180], [110, 216, 1], [78, 208], [40, 214], [0, 216], [-40, 214], [-78, 208]];
  P.fill(maw, { col: "#22060c", ink: INK, inkW: 6, wob: 0.3 });
  const up = cry ? [[-92, 186, 1], [-60, 169], [-24, 173], [24, 173], [60, 169], [92, 186, 1], [54, 192], [0, 196], [-54, 192]] : [[-104, 208, 1], [-82, 183], [-46, 171], [0, 176], [46, 171], [82, 183], [104, 208, 1], [60, 192], [0, 194], [-60, 192]];
  const down = cry ? [[-66, 232, 1], [-34, 236], [0, 238], [34, 236], [66, 232, 1], [32, 254], [-32, 254]] : [[-100, 210, 1], [-60, 195], [0, 197], [60, 195], [100, 210, 1], [40, 213], [0, 215], [-40, 213]];
  const tooth = { ink: INK, inkW: 2.6, clip: maw, wob: 0.2, hard: 0.7 };
  P.fill(up, { ...tooth, col: "#e8e6e0", col2: "#8f8c9e", grad: [30, 186, -90, 180] });
  P.fill(down, { ...tooth, col: "#cfccca", col2: "#75728e", grad: [30, 206 + low, -90, 206 + low] });
  if (cry) P.fill(oval(0, 222, 46, 18), { col: "#8a2c34", clip: maw, wob: 0 });
  for (let i = -4; i <= 4; i++) { const x = i * 19; P.line([[x * 0.96, 168], [x, cry ? 190 : 194]], [2.4, 1.4], "#3b2a3c", { clip: maw, wob: 0 }); P.line([[x + 9, 196 + low], [x + 10, 220 + low]], [1.4, 2.2], "#3b2a3c", { clip: maw, wob: 0 }); }
  if (!cry) P.line([[-100, 211], [-60, 194], [0, 196], [60, 194], [100, 211]], [2, 5, 4, 5, 2], INK, { clip: maw });
  for (const s of [-1, 1]) {
    P.fill(sharp([[s * 72, 170], [s * 50, 168], [s * 62, 204]]), { col: "#fbf9f2", ink: INK, inkW: 2.8, clip: maw, wob: 0.1 });
    P.line([[s * 122, 236], [s * 110, 214], [s * 88, 178], [s * 62, 164]], [0, 6, 5, 2], INK);
    P.line([[s * 112, 172], [s * 128, 200], [s * 128, 232]], [0, 3.4, 0], INK, { a1: 0.8 });
    P.line([[s * 96, 160], [s * 122, 176]], [3, 0], INK);
  }
  P.line([[-44, 242 + low], [0, 237 + low], [44, 242 + low]], [0, 5, 0], INK);
}

const PAD = [[0, 84, 1], [30, 70], [74, 76], [104, 108], [106, 140], [84, 164], [50, 172], [18, 162], [0, 150, 1]];
function muzzle(P, mouthKind, key, rim, t) {
  P.fill(both([[0, 90], [112, 118], [108, 178], [60, 200], [0, 196]]), { col: CORE, a1: 0.5, soft: 3, wob: 0 });
  mouth(P, mouthKind);
  const right = PAD, left = flip(PAD);
  P.fill(left, { col: "#9a6a54", col2: "#5a342e", grad: [-30, 96, -60, 160], hard: 0.6, jag: 8, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 6, rimDir: [-0.9, 0.2], wob: 0.3 });
  P.fill(right, { col: HIGH, col2: "#b08466", grad: [66, 112, 30, 166], hard: 0.75, jag: 9, ink: INK, inkW: 4, tex: 0.3, rim: key, rimW: 5, rimDir: [0.9, -0.2], wob: 0.3 });
  P.fill(sharp([[-120, 134], [-60, 150], [-10, 142], [0, 190], [-120, 190]]), { col: CORE, a1: 0.66, clip: left });
  P.fill(sharp([[0, 140], [30, 158], [66, 160], [96, 142], [120, 190], [0, 190]]), { col: SHADOW, a1: 0.7, clip: right });
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) P.fill(oval(s * (24 + i * 18 + r * 3), 104 + r * 17 + i * i * 1.4, 3, 2.6, 8), { col: INK, wob: 0 });
  // the bridge, then the nose: broad and dark
  const nose = both([[0, 44], [30, 46], [50, 58], [48, 70], [32, 86], [10, 93], [0, 100]]);
  P.fill(nose.map(([x, y]) => [x - 4, y + 9]), { col: CORE, a1: 0.66, soft: 2.4, wob: 0 });
  P.fill(nose, { col: "#141522", col2: "#7a524a", grad: [10, 74, 22, 48], hard: 0.55, jag: 5, ink: INK, inkW: 4.4, tex: 0.25, wob: 0.2 });
  for (const s of [-1, 1]) {
    P.fill([[s * 40, 62, 1], [s * 24, 66], [s * 16, 76], [s * 22, 84, 1], [s * 36, 74]], { col: "#030208" });
    P.line([[s * 45, 60], [s * 28, 59], [s * 14, 70]], [0, 3, 0], s > 0 ? "#b9c8da" : "#5a6488", { wob: 0 });
  }
  P.line([[6, 51], [24, 52], [38, 58]], [0, 6, 0], "#eef6fa", { wob: 0 });
  P.line([[0, 98], [0, 126], [0, 150]], [4, 3, 4.4], INK);
  const d = twos(t);
  for (const s of [-1, 1]) [[[62, 112], [132, 108], [196, 140], [232, 196]], [[68, 130], [126, 140], [170, 186], [188, 252]], [[52, 144], [96, 170], [118, 222], [122, 286]]].forEach((q, i) => {
    const w = q.map(([x, y], j) => [s * x, y + Math.sin(d * 8 + i * 2 + s) * j * 1.6]);
    P.line(w.map(([x, y]) => [x + 1.6, y + 3]), [6.4, 4, 0], INK, { a1: 0.85 });
    P.line(w, [4.4, 2.6, 0], s > 0 ? "#f2f9fb" : "#98a6c4");
  });
}

// the planes of one hard key, and the pencil work over them
function shade(P, key, rim) {
  const on = { clip: SKULL, wob: 0.3 };
  P.fill([[84, -20], [130, 22], [182, 30], [200, 60], [200, 200], [130, 230], [112, 196], [140, 150], [130, 96], [92, 60]], { ...on, col: LIT, tex: 0.25 });
  P.fill(sharp([[124, 44], [176, 62], [180, 108], [150, 96]]), { ...on, col: HIGH, a1: 0.8 });
  P.fill([[-220, -200], [-30, -200], [-20, -60], [-8, 10], [-18, 56], [-46, 70], [-84, 50], [-118, 62], [-100, 104], [-108, 150, 1], [-86, 148], [-90, 196], [-52, 226], [-20, 232], [6, 290], [-220, 290]], { ...on, col: SHADOW, a1: 0.94 });
  P.fill([[-220, -200], [-118, -200], [-126, -20], [-150, 40], [-126, 96, 1], [-146, 120], [-128, 196], [-70, 252], [-40, 290], [-220, 290]], { ...on, col: CORE, a1: 0.92 });
  // under the band and in the sockets
  P.fill([[-200, -150], [200, -150], [200, -50], [150, -56, 1], [96, -30], [56, -46, 1], [24, -6], [6, 40, 1], [-12, -2], [-40, -30, 1], [-90, -20], [-200, -30]], { ...on, col: SHADOW, a1: 0.72 });
  // jaw, chin
  P.fill([[-130, 196], [-70, 232], [0, 242], [70, 234], [118, 206], [140, 290], [-140, 290]], { ...on, col: SHADOW, a1: 0.85 });
  P.fill(sharp([[10, -70], [30, -20], [24, 40], [8, 30]]), { ...on, col: LIT, a1: 0.7 });
  P.line([[-150, 96], [-118, 150], [-72, 190]], [0, 6, 0], INK, on);
  P.line([[156, 100], [130, 162], [92, 204]], [0, 4.4, 0], INK, on);
  P.line([[176, -70], [168, 20], [180, 90], [156, 170], [116, 218], [64, 250]], [0, 8, 9, 9, 7, 0], key, on);
  P.line([[-172, -40], [-174, 40], [-182, 104], [-158, 170], [-118, 216], [-60, 252]], [0, 8, 11, 11, 8, 0], rim, on);
  // hatching across the shadow cheek and under the eyes, fur ticks on the lit side
  for (let i = 0; i < 13; i++) { const x = -160 + i * 9.5, y = 36 + i * 6.4 + 8 * hash(i); P.line([[x, y], [x + 22, y - 24 - 12 * hash(i + 4)]], [0, 3.4, 0], INK, { ...on, a1: 0.85 }); }
  for (let i = 0; i < 8; i++) { const x = 110 + i * 8, y = 84 + i * 5; P.line([[x, y], [x + 13, y - 15]], [0, 2.6, 0], SHADOW, on); }
  for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1, x = s * (30 + 140 * hash(i)), y = -86 + 320 * hash(i + 31);
    if (Math.abs(x) < 110 && y > -46 && y < 190) continue;
    P.line([[x, y], [x + s * 6, y + 11]], [2.8, 0], s > 0 ? "#6a3628" : "#b0785a", { ...on, a1: 0.85, wob: 0 });
  }
}

// o: t; open (lids, a number or [left, right]); look [dx, dy]; mouth; anger; fly 0..1; yaw, pitch; rim, key: the two edge lights
export function head(P, o = {}) {
  const { t = 0, look = [0, -3], mouth: kind = "shut", anger = 1.25, fly = 0, yaw = 0, pitch = 0.08, rim = RED, key = KEY } = o;
  const open = Array.isArray(o.open) ? o.open : [o.open ?? 0.94, o.open ?? 0.94];
  P.with((x, y) => { const u = Math.max(-1, Math.min(1, x / 190)), h = Math.max(0, 1 - Math.max(0, y - 190) / 150); return [x + Math.sin(yaw) * 92 * (1 - u * u) * h, y + pitch * 36 * Math.max(0, 1 - ((y - 40) / 200) ** 2), 1]; }, () => {
    tails(P, twos(t), fly, rim);
    for (const s of [-1, 1]) {
      P.fill(s < 0 ? flip(TUFT) : TUFT, { col: s < 0 ? SHADOW : LIT, ink: INK, inkW: 4.6, rim: s < 0 ? rim : key, rimW: 5, rimDir: [s * 0.9, 0.2], wob: 0.5 });
    }
    P.fill(SKULL, { col: FUR, ink: INK, inkW: 7, inkV: 0.7, tex: 0.3, wob: 0.3 });
    shade(P, key, rim);
    hair(P, twos(t), fly, rim, key);
    band(P, rim, key);
    for (const s of [-1, 1]) { // a seal's ear: a slit and a small point of skin lying back, hardly past the skull
      P.fill([[s * 160, -30, 1], [s * 176, -42], [s * 191, -45, 1], [s * 184, -29], [s * 170, -22]], { col: s < 0 ? SHADOW : LIT, ink: INK, inkW: 3.6, wob: 0.2 });
      P.line([[s * 164, -29], [s * 173, -35], [s * 182, -38]], [0, 5, 0], CORE, { wob: 0 });
    }
    muzzle(P, kind, key, rim, t);
    eye(P, -1, { open: open[0], look, lit: false, iris: o.iris });
    eye(P, 1, { open: open[1], look, lit: true, iris: o.iris });
    brows(P, anger, key, rim);
  });
}
// ---- the same man from the side, facing right: origin at the eye's back corner --------------------------------------------------------
const SIDE = [[-40, -170], [30, -158], [74, -118], [94, -62], [100, -30], [114, -4], [156, 14], [204, 26], [244, 36], [262, 62], [260, 108], [246, 138, 1], [214, 152], [232, 176], [216, 200], [178, 218], [108, 222], [30, 208], [-30, 196], [-86, 214], [-166, 170], [-214, 84], [-222, -20], [-196, -108], [-126, -160]];
const SIDEBAND = [[98, -96], [44, -124], [-64, -120], [-156, -96], [-218, -62], [-218, -24, 1], [-154, -56], [-62, -78], [34, -80], [104, -58, 1]];
const SIDEHAIR = [[52, -122, -4, -238, 34], [6, -132, -96, -262, 44], [-54, -134, -188, -256, 46], [-108, -126, -260, -206, 46], [-160, -104, -304, -134, 42], [-194, -66, -318, -56, 36], [-200, -20, -296, 26, 30], [-186, 26, -256, 92, 24]];
// the muzzle drawn long, then pressed back so that side and front are one man
const shorter = (x, y) => [x > 70 ? 70 + (x - 70) * 0.74 : x, y, 1];
export function profile(P, o = {}) {
  P.with(shorter, () => side(P, o));
}
function side(P, o) {
  const { t = 0, open = 0.94, mouth: kind = "shut", fly = 0, rim = RED, key = KEY } = o, d = twos(t);
  P.with((x, y) => [x - 34, y + 12, 1], () => tails(P, d, fly, rim));
  P.fill([[-60, -196], [-182, -150], [-236, -40], [-200, 60, 1], [-90, -60], [10, -118], [66, -118, 1], [40, -160]], { col: HAIR, ink: INK, inkW: 5, rim, rimW: 8, rimDir: [-0.9, -0.3], wob: 0.3 });
  for (const [x, y, X, Y, w] of SIDEHAIR) {
    const sway = Math.sin(d * 9 + x) * (2 + 6 * fly), ex = X - 24 * fly + sway, ey = Y + sway * 0.6, dx = ex - x, dy = ey - y, l = Math.hypot(dx, dy), px = (-dy / l) * w, py = (dx / l) * w;
    const q = [[x - px, y - py, 1], [x + dx * 0.48 - px * 0.86, y + dy * 0.48 - py * 0.86], [ex, ey, 1], [x + dx * 0.56 + px * 0.5, y + dy * 0.56 + py * 0.5], [x + px, y + py, 1]];
    P.fill(q, { col: HAIR, ink: INK, inkW: 5.4, rim, rimW: 9, rimDir: [-0.6, -0.8], wob: 0.2 });
    P.line([[x - px * 0.45, y - py * 0.45], [x + dx * 0.45 - px * 0.45, y + dy * 0.45 - py * 0.45], [x + dx * 0.8, y + dy * 0.8]], [0, 7, 0], HAIR3, { clip: q, wob: 0 });
    P.line([[x + px * 0.2, y + py * 0.2], [x + dx * 0.7, y + dy * 0.7]], [0, 4, 0], HAIR2, { clip: q, wob: 0 });
  }
  P.fill(sharp([[0, 190], [-40, 240], [-56, 212], [-108, 244], [-112, 208], [-170, 214], [-160, 172], [-210, 150], [-170, 116], [-60, 150]]), { col: SHADOW, ink: INK, inkW: 4.6, rim, rimW: 5, rimDir: [-0.7, 0.4], wob: 0.5 });
  P.fill(SIDE, { col: FUR, ink: INK, inkW: 7, inkV: 0.7, tex: 0.3, wob: 0.3 });
  const on = { clip: SIDE, wob: 0.3 };
  P.fill(sharp([[60, 30], [150, 30], [270, 40], [270, 120], [160, 130], [110, 92]]), { ...on, col: LIT });
  P.fill([[-260, -200], [-30, -200], [-50, -50], [-18, 30], [-52, 76], [-30, 118, 1], [-62, 122], [-48, 170], [10, 196], [40, 260], [-260, 260]], { ...on, col: SHADOW, a1: 0.94 });
  P.fill([[-260, -200], [-130, -200], [-140, -20], [-112, 80, 1], [-132, 100], [-96, 180], [-60, 260], [-260, 260]], { ...on, col: CORE, a1: 0.92 });
  P.fill(sharp([[-200, -130], [110, -100], [110, -40], [70, -56], [40, -30], [10, -48], [-40, -40], [-200, -20]]), { ...on, col: SHADOW, a1: 0.72 });
  P.fill(sharp([[-30, 168], [80, 190], [180, 196], [240, 180], [230, 240], [-30, 240]]), { ...on, col: SHADOW, a1: 0.85 });
  P.line([[-14, 70], [26, 130], [80, 158]], [0, 6, 0], INK, on);
  P.line([[60, -130], [92, -60], [100, -28], [116, -6], [160, 14], [236, 34], [260, 66], [258, 112], [232, 148]], [0, 6, 7, 7, 8, 8, 9, 7, 0], key, on);
  P.line([[214, 190], [176, 214], [100, 216], [20, 200]], [0, 7, 6, 0], key, on);
  P.line([[-150, -130], [-214, -30], [-208, 80], [-160, 164], [-90, 210]], [0, 9, 11, 9, 0], rim, on);
  for (let i = 0; i < 12; i++) { const x = -70 + i * 10, y = 52 + i * 7 + 7 * hash(i); P.line([[x, y], [x + 22, y - 26 - 10 * hash(i + 4)]], [0, 3.4, 0], INK, { ...on, a1: 0.85 }); }
  for (let i = 0; i < 70; i++) { const x = -160 + 250 * hash(i), y = -30 + 210 * hash(i + 31); if (x > 0 && y < 60) continue; P.line([[x, y], [x - 10, y + 9]], [2.8, 0], x > -30 ? "#6a3628" : "#b0785a", { ...on, a1: 0.85, wob: 0 }); }
  P.fill([[-78, -2], [-92, -12], [-114, -12, 1], [-104, -1], [-88, 6]], { col: SHADOW, ink: INK, inkW: 3.6, rim, rimW: 3, rimDir: [-0.6, -0.8], wob: 0.2 });
  P.line([[-84, -1], [-94, -6], [-104, -8]], [0, 3.4, 0], CORE);
  // the band round the brow to its knot
  P.fill(SIDEBAND.map(([x, y, c]) => [x, y + 13, c]), { col: CORE, a1: 0.62, clip: SIDE, wob: 0.3 });
  P.fill(SIDEBAND, { col: "#e6ebf1", col2: "#b9bfd2", grad: [60, -110, -120, -60], ink: INK, inkW: 4.4, rim: key, rimW: 5, rimDir: [0.8, -0.6], wob: 0.3 });
  P.fill(sharp([[-240, -140], [-70, -140], [-100, -96], [-70, -76], [-100, -20], [-240, 0]]), { col: "#666c8e", clip: SIDEBAND, a1: 0.92 });
  for (const q of [[[-190, -58], [-130, -88], [-60, -98]], [[-30, -112], [30, -108], [84, -80]]]) P.line(q, [0, 3.6, 0], "#4a4f70", { clip: SIDEBAND });
  P.fill([[-232, -66, 1], [-206, -74], [-192, -46], [-204, -18, 1], [-228, -22], [-242, -44]], { col: "#b2b8cc", ink: INK, inkW: 4.4, rim, rimW: 4, rimDir: [-0.8, -0.5], wob: 0.6 });
  // the mouth on shut teeth, its corner far back
  const maw = kind === "cry" ? [[244, 136, 1], [190, 140], [130, 140], [86, 170, 1], [122, 214], [180, 226], [228, 204]] : [[246, 138, 1], [196, 140], [134, 140], [88, 170, 1], [128, 178], [190, 176], [230, 170]];
  if (kind !== "shut") {
    const low = kind === "cry" ? 34 : 0;
    P.fill(maw, { col: "#22060c", ink: INK, inkW: 6, wob: 0.3 });
    P.fill([[244, 140, 1], [190, 144], [132, 144], [96, 164, 1], [140, 158], [196, 158], [236, 156]], { col: "#e8e6e0", col2: "#8f8c9e", grad: [230, 150, 120, 150], hard: 0.7, ink: INK, inkW: 2.6, clip: maw, wob: 0.2 });
    P.fill([[232, 160 + low, 1], [190, 161 + low], [140, 160 + low], [100, 172 + low, 1], [134, 172 + low], [190, 173 + low], [226, 170 + low]], { col: "#cfccca", col2: "#75728e", grad: [220, 165, 120, 165], hard: 0.7, ink: INK, inkW: 2.6, clip: maw, wob: 0.2 });
    for (let i = 0; i < 7; i++) { const x = 116 + i * 19; P.line([[x, 142], [x + 2, 158]], [2.2, 1.4], "#3b2a3c", { clip: maw, wob: 0 }); P.line([[x + 9, 162 + low], [x + 10, 176 + low]], [1.4, 2], "#3b2a3c", { clip: maw, wob: 0 }); }
    P.fill(sharp([[222, 138], [200, 138], [208, 172]]), { col: "#fbf9f2", ink: INK, inkW: 2.8, clip: maw, wob: 0.1 });
  } else P.line([[246, 150], [200, 146], [140, 150], [96, 180]], [3, 9, 9, 0], INK);
  P.line([[250, 128], [200, 134], [130, 134], [92, 158], [76, 188]], [0, 4, 5, 6, 0], INK);
  // the muzzle's pad, then the nose at its end
  const pad = [[108, 66], [150, 38], [214, 36], [258, 60], [264, 104], [246, 134], [196, 140], [140, 132], [108, 104]];
  P.fill(pad, { col: HIGH, col2: "#b08466", grad: [230, 72, 150, 124], hard: 0.7, jag: 9, ink: INK, inkW: 4, tex: 0.3, rim: key, rimW: 5, rimDir: [0.9, -0.2], wob: 0.3 });
  P.fill(sharp([[90, 96], [150, 120], [220, 122], [270, 100], [270, 160], [90, 160]]), { col: SHADOW, a1: 0.66, clip: pad });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) P.fill(oval(150 + i * 23 - r * 5, 68 + r * 19 + i * 1.5, 3, 2.6, 8), { col: INK, wob: 0 });
  const nose = [[222, 30, 1], [250, 22], [280, 36], [290, 58], [278, 76], [258, 74], [244, 54]];
  P.fill(nose, { col: "#141522", col2: "#7a524a", grad: [262, 58, 270, 30], hard: 0.55, jag: 5, ink: INK, inkW: 4.4, tex: 0.25, wob: 0.2 });
  P.fill([[280, 48], [266, 54], [262, 66], [274, 64]], { col: "#030208" });
  P.line([[232, 32], [254, 28], [274, 38]], [0, 6, 0], "#eef6fa", { wob: 0 });
  [[[186, 76], [262, 80], [318, 112], [340, 160]], [[170, 96], [236, 116], [272, 164], [280, 222]], [[152, 110], [190, 148], [204, 196], [200, 254]]].forEach((q, i) => {
    const w = q.map(([x, y], j) => [x - fly * j * 12, y + Math.sin(d * 8 + i * 2) * j * 1.6]);
    P.line(w.map(([x, y]) => [x + 1.6, y + 3]), [6.4, 4, 0], INK, { a1: 0.85 });
    P.line(w, [4.4, 2.6, 0], "#f2f9fb");
  });
  // one eye under the shelf of the brow
  const ball = [[24, 6, 1], [46, -12], [74, -16], [94, -8, 1], [78, 8], [50, 14]].map(([x, y, c]) => [x, y * open, c]);
  P.fill([[6, -8], [50, -32], [106, -24], [100, 14], [54, 28], [16, 22]], { col: CORE, a1: 0.82, soft: 2.4, wob: 0 });
  P.fill(ball, { col: "#eef0f2", ink: INK, inkW: 3.4, wob: 0.2 });
  P.fill(oval(76, -2, 9.5, 13), { col: "#c8381a", col2: "#2c0402", grad: [76, 11, 76, -9], ink: "#220f02", inkW: 3.4, clip: ball, wob: 0 });
  P.fill(oval(79, -2, 3, 6, 10), { col: INK, clip: ball, wob: 0 });
  P.fill(oval(80, -6, 2.8, 2.8, 8), { col: [2.2, 2.2, 2], clip: ball, wob: 0 });
  P.fill(oval(78, -2, 22, 18), { col: [0.2, 0.03, 0.01], add: 1, soft: 14, wob: 0, a1: 0.8 });
  P.line([[14, 2], [44, -13 * open], [74, -18 * open], [96, -9], [102, -5]], [0, 12, 14, 8, 0], INK, { wob: 0.2 });
  P.line([[34, 18], [60, 20], [86, 8]], [0, 3.4, 0], INK);
  P.line([[24, 30], [52, 34], [80, 26]], [0, 2.4, 0], INK, { a1: 0.8 });
  const brow = sharp([[6, -30], [38, -46], [80, -40], [116, -14], [106, 0], [72, -20], [40, -22]]);
  P.fill(brow.map(([x, y, c]) => [x, y + 7, c]), { col: CORE, a1: 0.66, soft: 3, wob: 0 });
  P.fill(brow, { col: "#100d1c", ink: INK, inkW: 3.4, wob: 0.3 });
  P.line([[18, -32], [46, -42], [90, -30]], [0, 4.4, 0], key);
  P.line([[108, -28], [122, -2], [114, 20]], [0, 5, 0], INK);
  P.line([[118, 14], [130, 34], [112, 60]], [0, 3.4, 0], INK, { a1: 0.8 });
}
// its neck and gi, the high collar and one broad shoulder
export function sideGi(P, o = {}) {
  const { rim = RED, key = KEY } = o;
  const neck = [[-190, 120], [-214, 300], [-150, 420], [70, 380], [40, 250], [20, 180], [-90, 130]];
  P.fill(neck, { col: "#6e4236", ink: INK, inkW: 6, rim: key, rimW: 9, rimDir: [0.9, -0.2], wob: 0.3 });
  P.fill(sharp([[-260, 120], [-70, 150], [-110, 260], [-90, 420], [-260, 420]]), { col: CORE, a1: 0.9, clip: neck });
  P.fill([[-60, 160], [70, 200], [40, 260], [-30, 250]], { col: CORE, a1: 0.75, clip: neck });
  const chest = [[-200, 310], [-340, 380], [-420, 500], [-440, 700, 1], [200, 700, 1], [170, 500], [110, 390], [50, 320, 1], [-60, 370]];
  P.fill(chest, { col: "#2e2a40", col2: "#0f0d19", grad: [100, 340, -160, 600], ink: INK, inkW: 7, tex: 0.3, rim: key, rimW: 12, rimDir: [0.9, -0.3], wob: 0.3 });
  P.fill(chest, { col: INK, a1: 0, rim, rimW: 10, rimDir: [-0.8, -0.6], wob: 0.3 });
  P.fill(sharp([[-460, 450], [-200, 380], [-160, 500], [-260, 720], [-460, 720]]), { col: INK, a1: 0.72, clip: chest });
  P.line([[20, 360], [96, 470], [110, 700]], [26, 36, 34], INK, { clip: chest });
  P.line([[20, 360], [96, 470], [110, 700]], [11, 18, 16], PALE, { clip: chest });
  for (const [x, y] of [[62, 424], [100, 540]]) { P.line([[x - 30, y + 14], [x + 22, y - 12]], [22, 22], INK, { clip: chest }); P.line([[x - 24, y + 11], [x + 17, y - 9]], [10, 10], PALE, { clip: chest }); }
  P.line([[-200, 420], [-100, 470], [-60, 590]], [0, 11, 4], INK, { clip: chest });
  P.line([[-190, 410], [-84, 462], [-44, 590]], [0, 4, 2], "#5c5878", { clip: chest });
  const collar = [[-220, 250, 1], [-140, 300], [-50, 316], [30, 276], [56, 240, 1], [86, 310], [56, 380], [-60, 406], [-170, 386], [-236, 330]];
  P.fill(collar, { col: "#3b3654", col2: "#151221", grad: [60, 280, -180, 370], ink: INK, inkW: 7, rim: key, rimW: 9, rimDir: [0.8, -0.6], wob: 0.3 });
  P.fill(sharp([[-280, 230], [-130, 290], [-110, 430], [-280, 430]]), { col: INK, a1: 0.7, clip: collar });
  const lip = [[-218, 254], [-140, 302], [-50, 318], [30, 280], [56, 244]];
  P.line(lip, [4, 14, 15, 14, 4], INK);
  P.line(lip, [1, 6, 7, 6, 1], PALE);
}

// the dark gi under the head: thick neck, high collar piped pale, the jacket lapped aslant and toggled
export function gi(P, o = {}) {
  const { rim = RED, key = KEY } = o;
  const neck = [[-118, 170], [-132, 270], [-196, 340], [0, 420], [196, 340], [132, 270], [118, 170]];
  P.fill(neck, { col: "#6e4236", ink: INK, inkW: 6, rim: key, rimW: 9, rimDir: [0.9, -0.3], wob: 0.3 });
  P.fill(sharp([[-140, 160], [-10, 250], [-30, 330], [10, 420], [-210, 420]]), { col: CORE, a1: 0.9, clip: neck });
  P.fill([[-130, 150], [130, 150], [116, 270], [20, 300], [-90, 280]], { col: CORE, a1: 0.75, clip: neck });
  for (const q of [[[-104, 176], [-70, 270], [-22, 372]], [[104, 184], [72, 280], [28, 372]], [[-58, 200], [-44, 262], [-48, 312]]]) {
    P.line(q, [0, 17, 4], INK, { clip: neck });
    P.line(q.map(([x, y]) => [x + 16, y - 2]), [0, 7, 0], LIT, { clip: neck });
  }
  const chest = sharp([[-180, 316], [-330, 368], [-440, 440], [-520, 640], [540, 640], [460, 440], [330, 362], [184, 312], [0, 372]]);
  P.fill(chest, { col: "#2e2a40", col2: "#0f0d19", grad: [80, 330, -40, 560], ink: INK, inkW: 7, tex: 0.3, rim: key, rimW: 11, rimDir: [0.6, -0.8], wob: 0.3 });
  P.fill(chest, { col: INK, a1: 0, rim, rimW: 10, rimDir: [-0.8, -0.6], wob: 0.3 });
  P.fill(sharp([[10, 372], [200, 330], [430, 440], [520, 650], [200, 650], [90, 470]]), { col: INK, a1: 0.72, clip: chest });
  P.fill(sharp([[-330, 380], [-200, 340], [-150, 420], [-300, 640], [-420, 640], [-360, 470]]), { col: "#47425f", a1: 0.8, clip: chest });
  const flap = [[-170, 340], [-20, 440], [100, 520], [220, 640]];
  P.line(flap, [26, 36, 36, 32], INK, { clip: chest, wob: 0.2 });
  P.line(flap, [11, 18, 18, 15], PALE, { clip: chest, wob: 0.2 });
  for (const [x, y] of [[-76, 408], [56, 500], [170, 596]]) { P.line([[x + 28, y - 44], [x - 16, y + 18]], [24, 24], INK, { clip: chest }); P.line([[x + 23, y - 37], [x - 11, y + 11]], [11, 11], PALE, { clip: chest }); }
  for (const s of [-1, 1]) {
    P.line([[s * 270, 380], [s * 344, 470], [s * 366, 640]], [0, 10, 6], INK, { clip: chest });
    P.line([[s * 282, 376], [s * 358, 468], [s * 382, 640]], [0, 4, 2], "#5c5878", { clip: chest });
    for (let i = 0; i < 7; i++) P.line([[s * (240 + i * 14), 420 + i * 30], [s * (206 + i * 14), 452 + i * 30]], [0, 4, 0], INK, { clip: chest });
  }
  const collar = [[-150, 262, 1], [-112, 326], [-46, 358], [40, 362], [112, 328], [150, 258, 1], [168, 340], [116, 404], [24, 434], [-76, 420], [-164, 352]];
  P.fill(collar, { col: "#3b3654", col2: "#151221", grad: [110, 300, -80, 410], ink: INK, inkW: 7, rim: key, rimW: 9, rimDir: [0.8, -0.6], wob: 0.3 });
  P.fill(sharp([[-200, 240], [-80, 330], [-50, 460], [-200, 460]]), { col: INK, a1: 0.7, clip: collar });
  const lip = [[-148, 266], [-110, 328], [-46, 360], [40, 364], [110, 330], [148, 264]];
  P.line(lip, [4, 14, 15, 15, 14, 4], INK);
  P.line(lip, [1, 6, 7, 7, 6, 1], PALE);
  P.line([[-36, 378], [-46, 442]], [18, 18], INK);
  P.line([[-37, 383], [-45, 436]], [8, 8], PALE);
}

// ANTIPODE, an original: the seal as a storm-turner, named for the map v -> -v (every arrow reversed, every shape kept).
// Jet-black hair swept straight back, a bone coat marked with black arrows, electric orange eyes, two fingers that turn the wind.
import { curve, mix } from "../painter.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";
import { BONE, arrow, ellipse, gale, uturn } from "./antipode-wind.js";

const INK = "#0b0708";
const HAIR = { base: "#100c12", lit: "#2b222c", deep: "#050406", sheen: "#80686e", strand: "#453643" };
const COAT = { base: "#eee6d2", lit: "#fffaea", shade: "#ab9a88", deep: "#6c5a57" };
const BLACK = { base: "#17111a", lit: "#35272f", deep: "#09070a" };
const ORANGE = { base: "#ff7410", lit: "#ffb43c", dark: "#a83a05" };
const FUR = { lit: "#aaa4a6", base: "#807a7f", dark: "#585259" };
const PAL = { fur: "#827d81", dark: "#5c575f", light: "#aca5a7", pale: "#d8d1cd", eye: "#ff5600", eyeDark: "#480800", eyeHot: [2.3, 0.62, 0.02] };
export const RIM = "#ff8a1f";
export const EXPR = {
  calm: { open: 0.66, grin: 0.34, brow: 0, glow: 1 },
  power: { open: 1, grin: 0.95, brow: 6, glow: 1.6 },
  shout: { open: 1, grin: 0.1, brow: 10, glow: 2, shout: true },
};
const MIRROR = [(p) => p, flip];

// ---- ribbons: sleeves, coat tails and fingers are all a spine with a width ----------------------------------------------------
const wide = (W, u) => { const v = u * (W.length - 1), k = Math.min(W.length - 2, Math.floor(v)); return mix(W[k], W[k + 1], v - k); };
function side(spine, W, s) {
  const c = curve(spine, false, 18), n = c.length;
  return c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wide(W, i / (n - 1)) * s; return [x - (dy / l) * w, y + (dx / l) * w]; });
}
function band(spine, W, s0 = -0.5, s1 = 0.5) {
  const a = side(spine, W, s0), b = side(spine, W, s1).reverse(), n = a.length, end = W[W.length - 1];
  a[0].push(1); b[n - 1].push(1);
  if (!end) { a[n - 1].push(1); b.shift(); }
  else { a[n - 1].push(1); b[0].push(1); }
  return [...a, ...b];
}
// wind: the far end of a spine moves most
const blow = (spine, t, amp, ph = 0) => spine.map(([x, y], i) => { const k = i / (spine.length - 1); return [x + k * amp * 0.5 * Math.sin(t * 5.3 + ph + i * 1.1), y + k * amp * Math.sin(t * 6.7 + ph - i * 1.7)]; });
const ball = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 1500) * k, k];
// a hard black arrow painted on cloth, pointing along ang
function stamp(P, x, y, ang, len, w, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), L = len / 2, h = Math.min(len * 0.48, w * 1.5);
  P.fill([[-L, -w * 0.3], [L - h, -w * 0.3], [L - h, -w], [L, 0], [L - h, w], [L - h, w * 0.3], [-L, w * 0.3]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, 1]), { col: BLACK.base, wob: 0.4, ...o });
}

// ---- hair: combed hard off the brow, everything running back and downwind -----------------------------------------------------
const tip = (x, y, i, t, wind) => [x + 7 * wind * Math.sin(t * 6.2 + i * 1.9), y + 6 * wind * Math.cos(t * 7.4 + i * 1.3), 1];
function hairBack(P, { t = 0, wind = 1, rim }) {
  const T = (x, y, i) => tip(x, y, i, t, wind);
  const mane = [[548, 344], [510, 318], T(478, 344, 0), [490, 280], T(428, 246, 1), [482, 206], T(408, 112, 2), [500, 108], T(454, 30, 3), [556, 56], T(588, -14, 4), [668, 22], [738, -2], T(872, -46, 5), [828, 24], T(1002, -2, 6), [884, 76], T(1094, 112, 7), [890, 140], T(1036, 232, 8), [852, 210], T(958, 340, 9), [824, 282], T(866, 390, 10), [768, 334], [720, 362], [640, 300]];
  P.fill(mane, { z: -14, col: HAIR.base, col2: HAIR.deep, grad: [640, 40, 640, 330], hard: 0.4, ink: INK, inkW: 3.4, rim, rimW: 9, rimDir: [0.55, -0.83] });
  if (rim) P.fill(mane, { z: -14, col: HAIR.base, a1: 0, rim, rimA: 0.85, rimW: 5, rimDir: [-0.9, -0.4] });
  const c = { z: -14, clip: mane };
  for (const [i, q] of [[[700, 60], [800, 4], [868, -40]], [[740, 100], [880, 24], [996, 0]], [[760, 150], [920, 96], [1086, 112]], [[760, 200], [900, 176], [1030, 230]], [[740, 250], [860, 262], [952, 336]], [[720, 290], [810, 320], [862, 386]], [[560, 130], [470, 66], [462, 48]], [[540, 180], [478, 130], [412, 114]], [[540, 240], [482, 240], [430, 246]], [[550, 290], [500, 310], [480, 342]]].entries()) {
    P.line(q, [0, 9, 0], HAIR.lit, c);
    P.line(q.map(([x, y]) => [x + 6, y + 14]), [0, 3.4, 0], i % 2 ? HAIR.strand : INK, c);
  }
}
// the combed locks, outermost first so the quiff off the brow lies on top: [outline, the sheen's path]
const LOCKS = [
  [[[512, 262, 1], [492, 206], [466, 160], [404, 134, 1], [480, 124], [530, 138], [546, 160]], [[506, 196], [478, 154], [440, 140]]],
  [[[768, 262, 1], [790, 214], [830, 212], [918, 244, 1], [868, 172], [806, 134], [742, 132]], [[786, 168], [840, 184], [884, 216]]],
  [[[522, 190, 1], [498, 130], [482, 84], [422, 40, 1], [508, 46], [554, 76], [574, 114]], [[514, 118], [490, 72], [452, 52]]],
  [[[758, 184, 1], [786, 142], [852, 136], [968, 140, 1], [886, 80], [802, 62], [718, 108]], [[782, 98], [850, 100], [920, 126]]],
  [[[536, 140, 1], [526, 82], [552, 32], [604, -4, 1], [606, 46], [614, 82], [612, 114]], [[546, 90], [560, 46], [588, 16]]],
  [[[672, 116, 1], [716, 68], [790, 44], [934, 42, 1], [852, -2], [738, -2], [660, 68]], [[706, 44], [784, 18], [868, 30]]],
  [[[636, 154, 1], [662, 100], [724, 66], [830, 12, 1], [770, -26], [668, -10], [614, 66]], [[642, 62], [700, 14], [774, -2]]],
  [[[640, 156, 1], [604, 114], [564, 106], [546, 120, 1], [556, 54], [606, -6], [688, -36], [780, -34, 1], [696, 4], [648, 54], [634, 106]], [[574, 82], [610, 26], [680, -14]]],
];
function hairFront(P, { t = 0, wind = 1, rim }) {
  const T = (x, y, i) => tip(x, y, i, t, wind * 0.7);
  // the hairline dips to an arrowhead between the eyes
  const cap = [[512, 258, 1], [520, 196], [536, 136], [568, 108], [608, 112], [640, 156, 1], [672, 112], [712, 108], [744, 134], [762, 192], [768, 258, 1], [792, 180], [790, 96], [736, 44], [660, 24], [584, 34], [524, 80], [494, 150], [494, 220]];
  P.fill(cap, { z: 6, col: HAIR.base, ink: INK, inkW: 3, rim, rimW: 6, rimDir: [0.45, -0.89] });
  LOCKS.forEach(([outline, path], i) => {
    const q = outline.map(([x, y, k], j) => (k && j ? T(x, y, i) : [x, y, k]));
    P.fill(q, { z: 7 + i * 0.6, col: HAIR.base, col2: HAIR.lit, grad: [640, 170, 640, -20], hard: 0.45, jag: 36, ink: INK, inkW: 3.4, rim, rimW: 6.5, rimDir: [0.45, -0.89] });
    const c = { z: 7 + i * 0.6, clip: q };
    P.line(path, [0, 8.5, 2, 0], HAIR.sheen, c);
    P.line(path.map(([x, y]) => [x + 13, y + 9]), [0, 3, 0], HAIR.sheen, c);
    P.line(path.map(([x, y]) => [x + 4, y + 22]), [0, 3.4, 2.4, 0], HAIR.strand, c);
    P.line(path.map(([x, y]) => [x - 12, y + 8]), [0, 4.5, 0], HAIR.deep, c);
  });
  // two strands the wind has pulled loose
  P.fill([[648, 126], [688, 130], [720, 154], T(736, 204, 6), [710, 170], [678, 150]], { z: 12, col: HAIR.base, ink: INK, inkW: 2 });
  P.fill([[566, 108], [538, 126], [526, 156], T(498, 208, 7), [546, 162], [558, 134]], { z: 12, col: HAIR.base, ink: INK, inkW: 2 });
}

// black brows, each a slash that ends in a barb; calm lifts one
function brows(P, { brow = 0, shout: open = false, expr }) {
  MIRROR.forEach((m, s) => {
    const lift = expr === "calm" && s ? -9 : open ? -5 : 0;
    const q = [[532, 150, 1], [564, 160], [596, 172], [619, 187 + brow, 1], [607, 189 + brow, 1], [586, 180 + brow * 0.6], [560, 169], [547, 174, 1], [549, 163]].map(([x, y, k]) => [x, y + lift, k]);
    P.fill(m(q), { z: 20, col: HAIR.lit, col2: HAIR.base, grad: [590, 182 + lift, 556, 156 + lift], ink: INK, inkW: 1.4 });
    for (let i = 0; i < 6; i++) { const x = 544 + 11 * i, y = 157 + lift + 4.4 * i; P.line(m([[x, y + 8], [x - 1, y + 1], [x - 9, y - 6]]), [0, 2.2, 0], INK, { z: 20 }); }
  });
}
// the charge leaking from the eyes: one flame of light drawn out from each outer corner
function trails(P, { t = 0, glow = 1 }) {
  if (glow < 1.4) return;
  MIRROR.forEach((m, s) => {
    const w = (i) => 3.5 * Math.sin(t * 9 + i * 1.7 + s * 2);
    for (const [q, k] of [[[[546, 180], [524, 171 + w(1)], [500, 174 + w(2)], [470, 160 + w(3)], [438, 164 + w(4)]], 1], [[[546, 177], [528, 160 + w(5)], [506, 156 + w(6)], [488, 141 + w(7)]], 0.6]]) {
      P.line(m(q), [3, 11 * k, 6 * k, 0], [1.5, 0.3, 0], { z: 44, add: 1, soft: 10, a1: 0.45, wob: 0 });
      P.line(m(q), [1, 4.6 * k, 2.6 * k, 0], [2.4, 0.85, 0.05], { z: 44, wob: 0 });
      P.line(m(q.slice(0, 3)), [0, 1.8 * k, 0], [2.6, 2.1, 1.2], { z: 44, wob: 0 });
    }
  });
}
// fine hairs breaking the hairline, so the close-up is not flat black on flat grey
function wisps(P, { t = 0 }) {
  MIRROR.forEach((m, s) => {
    for (let i = 0; i < 14; i++) {
      const u = i / 13, r = hash(i * 11 + s * 71), x = 540 + 96 * u, y = 110 + 40 * u * u * u + 6 * Math.sin(u * 7), L = 12 + 20 * r, sw = 2 * Math.sin(t * 5 + i);
      P.line(m([[x, y - 8], [x - 5 - 4 * r, y + L * 0.3], [x - 14 - 6 * r + sw, y + L * 0.7]]), [3.4, 2, 0], HAIR.base, { z: 11 });
    }
  });
}

// the open-throated shout, laid over the muzzle's lip
function shout(P) {
  const maw = [[564, 283, 1], [588, 294], [614, 297], [640, 290], [666, 297], [692, 294], [716, 283, 1], [712, 318], [694, 350], [668, 371], [640, 378], [612, 371], [586, 350], [568, 318]];
  P.fill(maw, { z: 28, col: "#2a060d", col2: "#5e1018", grad: [640, 320, 640, 374], ink: INK, inkW: 4.4 });
  P.fill([[598, 362], [612, 342], [630, 338], [640, 346], [650, 338], [668, 342], [682, 362], [664, 373], [640, 377], [616, 373]], { z: 28, clip: maw, col: "#c2414a", col2: "#7d1a28", grad: [640, 345, 640, 376], hard: 0.6, ink: INK, inkW: 2 });
  P.line([[640, 348], [640, 366]], [3, 0], "#6b1422", { z: 28 });
  const tooth = (x, y, w, h) => P.fill([[x - w / 2, y, 1], [x + w / 2, y, 1], [x + w * 0.08, y + h, 1]], { z: 30, clip: maw, col: "#eee7dc", col2: "#b7a7a2", grad: [x - 3, y, x + 4, y + h], hard: 0.8, ink: INK, inkW: 1.8 });
  [[575, 287, 12, 14], [590, 293, 15, 30], [606, 296, 13, 16], [620, 297, 13, 17], [633, 293, 13, 16]].forEach(([x, y, w, h]) => { tooth(x, y, w, h); tooth(1280 - x, y, w, h); });
  [[583, 339, 12, -14], [598, 358, 14, -27], [616, 372, 13, -13], [632, 377, 13, -12]].forEach(([x, y, w, h]) => { tooth(x, y, w, h); tooth(1280 - x, y, w, h); });
  P.line([[560, 279], [566, 284], [590, 295], [614, 298], [640, 291], [666, 298], [690, 295], [714, 284], [720, 279]], [0, 3, 5, 3.4, 5, 3.4, 5, 3, 0], INK, { z: 30 });
  for (const m of MIRROR) {
    P.line(m([[558, 282], [548, 296], [546, 312]]), [0, 3.4, 0], INK, { z: 16 });
    P.line(m([[590, 376], [612, 388], [636, 391]]), [0, 3, 0], INK, { z: 16, a1: 0.8 });
  }
}

export function head(P, o = {}) {
  const base = EXPR[o.expr] ?? EXPR.calm, e = { expr: "calm", ...base, ...o, glow: o.glow ?? base.glow, rim: "rim" in o ? o.rim : RIM };
  P.with(turn(e), () => {
    hairBack(P, e);
    sealHead(P, { ...e, pal: PAL, four: false });
    if (e.shout) shout(P);
    brows(P, e);
    wisps(P, e);
    hairFront(P, e);
    trails(P, e);
  });
}

// ---- hands: wrist at (0, 0), fingers up; fur flippers with real fingers in black gloves ---------------------------------------
const DIGITS = {
  two: { up: [[[-22, -78], [-30, -128], [-36, -184]], [[6, -84], [10, -140], [14, -200]]], curl: [[[26, -78], [36, -116], [20, -76]], [[44, -62], [58, -90], [40, -52]]], thumb: [[-40, -16], [-52, -58], [-14, -74], [22, -66]] },
  open: { up: [[[-28, -76], [-54, -124], [-72, -176]], [[-4, -86], [-8, -146], [-10, -204]], [[20, -82], [36, -138], [52, -186]], [[38, -66], [70, -102], [100, -132]]], curl: [], thumb: [[-34, -10], [-72, -40], [-92, -80], [-108, -112]] },
  fist: { up: [], curl: [[[-24, -76], [-26, -122], [-16, -70]], [[-2, -82], [-2, -130], [6, -76]], [[20, -80], [24, -124], [24, -72]], [[40, -66], [48, -104], [40, -60]]], thumb: [[-40, -14], [-48, -56], [-8, -68], [20, -60]] },
};
export function hand(P, { x = 0, y = 0, ang = 0, s = 1, kind = "two", mirror = false, rim = RIM } = {}) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, mx = mirror ? -1 : 1, D = DIGITS[kind];
  P.with((u, v) => [x + u * mx * c - v * n, y + u * mx * n + v * c, s], () => {
    const skin = { col: FUR.base, col2: FUR.lit, hard: 0.85, jag: 6, ink: INK, inkW: 4, shade: FUR.dark, shadeW: 14, rim, rimW: 6, rimDir: [0.8 * mx, -0.6], tex: 0.25 };
    const finger = (sp, W) => {
      const q = band(sp, W), end = sp[sp.length - 1];
      P.fill(q, { ...skin, grad: [sp[0][0], sp[0][1], end[0], end[1]] });
      const k = sp[1], p = sp[0], l = Math.hypot(k[0] - p[0], k[1] - p[1]) || 1, tx = -(k[1] - p[1]) / l, ty = (k[0] - p[0]) / l;
      P.line([[k[0] - tx * 9, k[1] - ty * 9], [k[0] + tx * 9, k[1] + ty * 9]], [0, 2.8, 0], INK, { clip: q });
    };
    D.curl.forEach((sp) => finger(sp, [33, 29, 23]));
    D.up.forEach((sp) => {
      finger(sp, [34, 28, 23]);
      const [a, b] = [sp[1], sp[2]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
      P.fill([[b[0] - dy * 9, b[1] + dx * 9], [b[0] + dx * 26, b[1] + dy * 26, 1], [b[0] + dy * 9, b[1] - dx * 9]], { col: BLACK.base, ink: INK, inkW: 2.4 });
    });
    P.fill([[-40, 6], [-48, -34], [-44, -72], [-22, -90], [8, -94], [34, -86], [52, -66], [52, -32], [40, 6]], { ...skin, grad: [-40, -10, 50, -70] });
    const glove = [[-42, 12], [-48, -34], [-44, -62], [-10, -54], [20, -62], [53, -60], [52, -30], [42, 12]];
    P.fill(glove, { col: BLACK.base, col2: BLACK.lit, grad: [-40, 10, 40, -50], hard: 0.8, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0.8 * mx, -0.6] });
    stamp(P, 4, -26, -Math.PI / 2, 52, 22, { col: ORANGE.base, ink: INK, inkW: 2.6 });
    finger(D.thumb, [37, 33, 26, 21]);
    const cuff = [[-48, 6], [0, 14], [48, 6], [60, 62, 1], [0, 74], [-60, 62, 1]];
    P.fill(cuff, { col: COAT.base, ink: INK, inkW: 4, shade: COAT.shade, shadeW: 22, rim, rimW: 6, rimDir: [0.8 * mx, -0.6] });
    P.line([[-58, 30], [0, 42], [58, 30]], [18, 20, 18], BLACK.base, { clip: cuff });
    P.line([[-58, 52], [0, 64], [58, 52]], [6, 7, 6], ORANGE.base, { clip: cuff });
  });
}

// ---- cloth -------------------------------------------------------------------------------------------------------------------
// a coat tail thrown downwind, its arrows all pointing back the way it flies
function tail(P, spine, W, { rim = RIM, dim = false }) {
  const q = band(spine, W), a = spine[0], b = spine[spine.length - 1], p = spine[spine.length - 2], L = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, cut = W[W.length - 1] * 0.8;
  q.splice(q.length / 2, 0, [b[0] - ((b[0] - p[0]) / L) * cut, b[1] - ((b[1] - p[1]) / L) * cut, 1]);
  P.fill(q, { col: dim ? COAT.shade : COAT.base, col2: dim ? COAT.deep : COAT.shade, grad: [a[0], a[1], b[0], b[1]], hard: 0.55, jag: 30, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 7, rimDir: [0.1, -1] });
  P.fill(band(spine, W, 0.14, 0.9), { clip: q, col: dim ? COAT.deep : COAT.shade });
  P.line(side(spine, W, -0.3).slice(1, -2), [3, 9, 6], BLACK.base, { clip: q });
  const c = curve(spine, false, 6);
  for (const u of [0.4, 0.62, 0.84]) {
    const i = Math.floor(u * (c.length - 2)), [x, y] = c[i], ang = Math.atan2(c[i][1] - c[i + 1][1], c[i][0] - c[i + 1][0]), w = wide(W, u);
    stamp(P, x, y, ang, w * 0.9, w * 0.34, { clip: q });
  }
}
// two arrows, one sent back: the clasp
function emblem(P, x, y, r) {
  P.fill(ellipse(x, y, r, r, 18), { col: ORANGE.base, col2: ORANGE.lit, grad: [x, y + r * 0.4, x - r * 0.3, y - r], hard: 0.85, ink: INK, inkW: 3, shade: ORANGE.dark, shadeW: r * 0.45 });
  P.fill(ellipse(x, y, r * 0.76, r * 0.76, 18), { col: BLACK.base, ink: INK, inkW: 2 });
  for (const s of [1, -1]) arrow(P, { x, y: y - s * r * 0.26, ang: s > 0 ? 0 : Math.PI, len: r * 1.15, w: r * 0.15, col: BONE, glow: 0 });
}
function sleeve(P, spine, W, { rim = RIM }) {
  const q = band(spine, W), [s, e, w] = spine;
  P.fill(q, { col: COAT.base, col2: COAT.lit, grad: [s[0], s[1] + 60, w[0], w[1] - 60], hard: 0.85, jag: 30, ink: INK, inkW: 4.6, tex: 0.25, rim, rimW: 10, rimDir: [0.5, -0.86] });
  P.fill(band(spine, W, 0.1, 0.8), { clip: q, col: COAT.shade });
  for (const [dx, dy] of [[-34, -22], [-6, 30], [30, -34]]) P.line([[e[0] + dx, e[1] + dy], [e[0], e[1]], [e[0] + dy * 0.7, e[1] + dx]], [0, 8, 0], INK, { clip: q });
  // chevrons on the upper arm, one long arrow down the forearm to the fingers
  for (const u of [0.3, 0.55]) {
    const x = mix(s[0], e[0], u), y = mix(s[1], e[1], u), l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, dx = (e[0] - s[0]) / l, dy = (e[1] - s[1]) / l;
    P.line([[x - dy * 80, y + dx * 80, 1], [x + dx * 46, y + dy * 46, 1], [x + dy * 80, y - dx * 80, 1]], [20, 26, 20], BLACK.base, { clip: q });
  }
  const l = Math.hypot(w[0] - e[0], w[1] - e[1]);
  stamp(P, mix(e[0], w[0], 0.55), mix(e[1], w[1], 0.55), Math.atan2(w[1] - e[1], w[0] - e[0]), l * 0.66, W[2] * 0.26, { clip: q });
}

const BUST = [[302, 800, 1], [316, 668], [350, 560], [396, 488], [452, 444], [524, 412], [578, 392], [640, 386], [706, 392], [770, 410], [842, 442], [900, 490], [940, 564], [966, 668], [988, 800, 1]];
function bustBack(P, { t = 0, wind = 1, rim }) {
  tail(P, blow([[760, 470], [900, 530], [1040, 540], [1180, 580], [1330, 570]], t, 18 * wind, 2), [70, 100, 92, 80, 66], { dim: true });
  tail(P, blow([[764, 420], [900, 420], [1040, 372], [1190, 362], [1350, 310]], t, 22 * wind, 0), [66, 108, 100, 88, 72], { rim });
  // the collar's far side, black inside
  P.fill([[452, 270, 1], [520, 330], [640, 350], [766, 326], [842, 260, 1], [826, 388], [640, 430], [466, 396]], { col: BLACK.base, col2: BLACK.lit, grad: [640, 420, 640, 300], hard: 0.5, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.5, -0.86] });
}
function bustCoat(P, { t = 0, rim = RIM }) {
  const on = { clip: BUST }, w = 2 * Math.sin(t * 2.4);
  P.fill(BUST, { col: COAT.base, col2: COAT.lit, grad: [560, 700, 420, 450], ink: INK, inkW: 5, inkV: 0.5, tex: 0.22, rim, rimW: 13, rimDir: [0.75, -0.66] });
  if (rim) P.fill(BUST, { col: COAT.base, a1: 0, rim, rimW: 7, rimDir: [-0.9, -0.4] });
  // one hard shadow down the lee side, under the chin, and in the folds
  for (const q of [
    [[800, 440, 1], [860, 520], [868, 600], [900, 690], [884, 800, 1], [1000, 800, 1], [970, 660], [930, 540], [870, 460]],
    [[500, 418, 1], [566, 470], [610, 560, 1], [640, 500], [680, 560, 1], [720, 466], [790, 418, 1], [640, 390]],
    [[420, 560, 1], [446, 640], [428, 720], [450, 800, 1], [404, 800, 1], [398, 690]],
    [[500, 530, 1], [546, 610], [590, 640], [560, 660], [520, 620]],
    [[780, 500, 1], [740, 590], [756, 690], [716, 800, 1], [756, 800, 1], [792, 690], [774, 610]],
  ]) P.fill(q, { ...on, col: COAT.shade });
  for (const q of [[[436, 540], [420, 650], [440, 790]], [[846, 530], [866, 640], [850, 790]], [[520, 520], [566, 604], [620, 640]], [[772, 480], [740, 590], [752, 700]]]) P.line(q.map(([x, y]) => [x + w, y]), [0, 5, 0], INK, on);
  // the shirt in the coat's opening, piped edges
  const open = [[560, 420, 1], [720, 420, 1], [678, 560], [666, 800, 1], [622, 800, 1], [610, 560]];
  P.fill(open, { col: BLACK.base, col2: BLACK.lit, grad: [640, 700, 690, 450], hard: 0.6, ink: INK, inkW: 4 });
  for (const q of [[[556, 424], [604, 562], [616, 800]], [[724, 424], [684, 562], [672, 800]]]) { P.line(q, [16, 18, 16], BLACK.base, on); P.line(q.map(([x, y]) => [x + (x < 640 ? -15 : 15), y]), [6, 7, 6], ORANGE.base, on); }
  P.line([[640, 470], [644, 600], [644, 790]], [5, 5, 5], ORANGE.dark, { clip: open });
  // the map and its antipode: the same arrow, up on one breast and down on the other
  stamp(P, 514, 582, -Math.PI / 2, 172, 52, { clip: BUST, ink: INK, inkW: 3 });
  stamp(P, 760, 582, Math.PI / 2, 172, 52, { clip: BUST, ink: INK, inkW: 3 });
  // shoulder chevrons
  for (const m of MIRROR) for (const [d, wd] of [[0, 30], [46, 13]]) P.line(m([[350 + d, 556 + d * 0.3, 1], [434 + d, 508 + d * 0.5, 1], [446 + d, 418 + d, 1]]), [wd, wd, wd], BLACK.base, on);
  // the storm collar: two wings standing to the jaw, cut to arrow points
  MIRROR.forEach((m, s) => {
    const col = m([[430, 286, 1], [500, 362], [566, 394], [626, 452, 1], [580, 510, 1], [520, 470], [470, 430], [446, 366]]);
    P.fill(col, { col: s ? COAT.shade : COAT.base, col2: s ? COAT.base : COAT.lit, grad: [s ? 800 : 480, 470, s ? 830 : 440, 300], ink: INK, inkW: 5, rim, rimW: 9, rimDir: [s ? 0.7 : -0.7, -0.7] });
    P.fill(m([[520, 470], [580, 510], [626, 452], [584, 462], [530, 440]]), { clip: col, col: s ? COAT.deep : COAT.shade });
    P.line(m([[430, 290], [498, 368], [564, 402], [622, 454]]), [14, 18, 16, 8], BLACK.base, { clip: col });
    stamp(P, s ? 770 : 510, 430, s ? -2.35 : -0.79, 100, 24, { clip: col });
  });
  emblem(P, 640, 486, 34);
}

// head, shoulders and, unless hands is false, the two-finger turn held up at the right
export function bust(P, o = {}) {
  const { t = 0, hands = true, rim = RIM, expr = "calm" } = o, b = 1.6 * Math.sin(t * 2.1), v = { ...o, t, rim, expr };
  bustBack(P, v);
  head(P, { ...v, dy: (o.dy ?? 0) + b });
  bustCoat(P, v);
  if (!hands) return;
  const x = 930, y = 516 + b;
  sleeve(P, [[872, 560], [960, 772], [936, 584]], [124, 158, 100], v);
  uturn(P, { x: x + 4, y: y - 180, r: 100, from: 2.5 + t * 0.6, w: 11 });
  hand(P, { x, y, ang: -0.1, s: 1.24, kind: "two", rim });
}

// ---- the full figure: 1520 units tall, soles at y = 1500 ----------------------------------------------------------------------
const H = 1520;
export const POSES = {
  gather: { r: [[786, 492], [962, 420], [998, 232]], rh: { ang: 0.14, kind: "two" }, l: [[520, 500], [366, 628], [236, 566]], lh: { ang: -1.2, kind: "open" }, roll: -0.07 },
  turn: { r: [[786, 492], [940, 604], [1062, 492]], rh: { ang: 0.5, kind: "two" }, l: [[520, 500], [420, 690], [540, 800]], lh: { ang: 2.3, kind: "fist" }, roll: 0.05 },
  rest: { r: [[786, 492], [860, 690], [760, 830]], rh: { ang: -2.5, kind: "fist" }, l: [[520, 500], [440, 690], [540, 826]], lh: { ang: 2.5, kind: "fist" }, roll: 0 },
};
// where the right hand's fingertips are, so the film can hang the gale or an arrow on them
export function handAt(pose = "gather", { x = 640, y = 700, h = 660 } = {}) {
  const p = POSES[pose], w = p.r[2], k = h / H;
  return [x + (w[0] + 210 * Math.sin(p.rh.ang) - 640) * k, y + (w[1] - 210 * Math.cos(p.rh.ang) - 1500) * k];
}
// ink, rim and softness are in screen px, so they shrink with the figure
const thin = (P, k) => ({
  with: (f, d) => P.with(f, d),
  fill: (q, o = {}) => P.fill(q, { ...o, inkW: o.inkW && o.inkW * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: o.soft && o.soft * k }),
  line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, soft: o.soft && o.soft * k }),
});

function leg(P, spine, dir, { rim }) {
  const q = band(spine, [164, 112, 80]), [, k, a] = spine;
  P.fill(q, { col: BLACK.base, col2: BLACK.deep, grad: [640, 900, 640, 1400], ink: INK, inkW: 4.4, tex: 0.3, rim, rimW: 11, rimDir: [0.9, -0.3] });
  P.fill(band(spine, [164, 112, 80], -0.5, -0.14), { clip: q, col: BLACK.lit });
  for (const d of [-26, 14]) P.line([[k[0] - 54, k[1] + d], [k[0], k[1] + d + 22], [k[0] + 56, k[1] + d - 8]], [0, 9, 0], INK, { clip: q });
  stamp(P, k[0] + 8 * dir, k[1] - 130, Math.atan2(k[1] - spine[0][1], k[0] - spine[0][0]), 130, 30, { col: ORANGE.base, clip: q });
  const boot = [[a[0] - 52 * dir, a[1] - 100], [a[0] + 46 * dir, a[1] - 108], [a[0] + 54 * dir, a[1] - 8], [a[0] + 134 * dir, a[1] + 34], [a[0] + 148 * dir, a[1] + 76, 1], [a[0] - 56 * dir, a[1] + 80, 1], [a[0] - 62 * dir, a[1] - 6]];
  P.fill(boot, { col: BLACK.lit, col2: BLACK.deep, grad: [a[0], a[1] - 100, a[0], a[1] + 80], hard: 0.5, ink: INK, inkW: 4.8, rim, rimW: 10, rimDir: [0.4, -0.9] });
  P.fill([[a[0] + 82 * dir, a[1] + 18], [a[0] + 138 * dir, a[1] + 40], [a[0] + 150 * dir, a[1] + 80, 1], [a[0] + 76 * dir, a[1] + 80, 1]], { col: ORANGE.base, ink: INK, inkW: 3, shade: ORANGE.dark, shadeW: 18 });
  for (const y of [-74, -30]) P.line([[a[0] - 56 * dir, a[1] + y], [a[0], a[1] + y + 14], [a[0] + 54 * dir, a[1] + y]], [22, 24, 22], COAT.base, { clip: boot });
  P.line([[a[0] - 60 * dir, a[1] + 62], [a[0] + 140 * dir, a[1] + 62]], [14, 14], ORANGE.dark, { clip: boot });
}

// x, y: the soles; h: the height in sheet px; charge > 0 winds the torus over the raised hand
export function figure(P0, o = {}) {
  const { x = 640, y = 700, h = 660, pose = "gather", t = 0, wind = 1, rim = RIM, expr = "power", charge } = o;
  const k = h / H, P = thin(P0, Math.min(1, Math.max(0.42, k * 1.7))), p = POSES[pose], v = { t, rim }, s = (i) => 28 * wind * Math.sin(t * 5.6 + i);
  if (charge) { const [gx, gy] = handAt(pose, { x, y, h }); gale(P0, { x: gx - h * 0.05, y: gy - h * 0.15, r: h * 0.27, t, charge }); }
  P.with(ball(x, y, k), () => {
    tail(P, blow([[700, 520], [870, 660], [1040, 700], [1200, 800], [1400, 820]], t, 40 * wind, 2), [70, 120, 112, 100, 80], { dim: true });
    leg(P, [[598, 880], [500, 1150], [430, 1402]], -1, v);
    leg(P, [[700, 874], [818, 1128], [868, 1402]], 1, v);
    // the coat: fitted to the waist, its skirt thrown downwind and showing its orange lining
    const skirt = [[532, 720, 1], [760, 712, 1], [824, 860], [960, 980], [1110 + s(0), 1040 + s(1)], [1300 + s(2), 996 + s(3), 1], [1216 + s(1), 1128], [1190 + s(3), 1262 + s(4), 1], [996, 1150], [930 + s(5), 1262 + s(0), 1], [806, 1060], [712, 926], [648, 846, 1], [590, 980], [532, 1120], [396 + s(4) * 0.4, 1240 + s(2), 1], [442, 1020], [506, 862]];
    P.fill(skirt, { col: COAT.base, col2: COAT.lit, grad: [900, 1000, 560, 800], ink: INK, inkW: 5, tex: 0.25, rim, rimW: 14, rimDir: [0.7, -0.7] });
    const c = { clip: skirt };
    P.fill([[736, 770], [830, 920], [990, 1030], [1300 + s(2), 996 + s(3)], [1200, 1140], [1190 + s(3), 1262 + s(4)], [990, 1170], [900, 1130], [790, 990]], { ...c, col: ORANGE.base, col2: ORANGE.dark, grad: [820, 900, 1100, 1240], hard: 0.6, jag: 30 });
    P.line([[742, 772], [836, 918], [996, 1032], [1140, 1050], [1290 + s(2), 1000 + s(3)]], [16, 22, 22, 16, 0], BLACK.base, c);
    for (const q of [[[540, 740], [590, 800], [556, 940], [470, 1100], [400, 1240], [420, 1040]], [[760, 850], [860, 990], [930, 1262], [820, 1080], [730, 940]]]) P.fill(q, { ...c, col: COAT.shade });
    for (const q of [[[590, 760], [566, 900], [504, 1060]], [[628, 780], [622, 880], [566, 1010]], [[690, 760], [740, 900], [824, 1016]]]) P.line(q, [0, 11, 0], INK, c);
    // a black hem of arrowheads
    for (const [hx, hy, a] of [[470, 1080, 2.05], [532, 1000, 2.1], [866, 1050, 1.0], [1010, 1086, 0.3], [1120, 1076, -0.25]]) stamp(P, hx, hy, a, 116, 44, c);
    const torso = [[532, 738, 1], [540, 640], [506, 540], [504, 468], [560, 414], [640, 392], [726, 406], [798, 450], [806, 530], [760, 640], [762, 724, 1]];
    P.fill(torso, { col: COAT.base, col2: COAT.lit, grad: [720, 640, 540, 450], ink: INK, inkW: 5, tex: 0.22, rim, rimW: 14, rimDir: [0.8, -0.6] });
    const d = { clip: torso };
    P.fill([[760, 440], [806, 530], [760, 640], [762, 724], [712, 720], [730, 620], [712, 540]], { ...d, col: COAT.shade });
    const vee = [[596, 400, 1], [704, 400, 1], [670, 560], [662, 720], [636, 720], [628, 560]];
    P.fill(vee, { col: BLACK.base, ink: INK, inkW: 4 });
    stamp(P, 566, 590, -Math.PI / 2, 190, 46, d);
    stamp(P, 736, 590, Math.PI / 2, 190, 46, d);
    for (const q of [[[540, 560], [590, 600], [600, 660]], [[770, 540], [720, 610], [730, 680]]]) P.line(q, [0, 9, 0], INK, d);
    const belt = [[524, 700], [640, 724], [770, 690], [772, 744], [642, 780], [524, 750]];
    P.fill(belt, { col: BLACK.base, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.8, -0.6] });
    P.line([[524, 724], [642, 752], [772, 716]], [6, 6, 6], ORANGE.base, { clip: belt });
    emblem(P, 650, 752, 46);
    sleeve(P, p.l, [132, 102, 80], v);
    head(P, { t, wind, rim, expr, roll: o.roll ?? p.roll, yaw: o.yaw ?? -0.1, pitch: o.pitch ?? 0 });
    MIRROR.forEach((m, i) => {
      const col = m([[446, 300, 1], [530, 388], [640, 462, 1], [580, 510], [500, 452], [468, 400]]);
      P.fill(col, { col: i ? COAT.shade : COAT.base, ink: INK, inkW: 5, rim, rimW: 10, rimDir: [i ? 0.7 : -0.7, -0.7] });
      P.line(m([[446, 304], [528, 392], [636, 462]]), [20, 24, 12], BLACK.base, { clip: col });
    });
    emblem(P, 640, 478, 30);
    sleeve(P, p.r, [132, 102, 80], v);
    for (const [arm, hd, mirror] of [[p.l, p.lh, true], [p.r, p.rh, false]]) hand(P, { x: arm[2][0], y: arm[2][1], ang: hd.ang, s: 0.96, kind: hd.kind, mirror, rim });
    tail(P, blow([[742, 726], [900, 752], [1060, 700], [1230, 690], [1420, 620]], t, 40 * wind, 0), [40, 80, 76, 66, 54], { rim });
  });
}

// the bust as flat shapes (coat, head with its mane, the upper tail), for silhouettes
export const SILHOUETTE = [
  BUST,
  [[505, 300], [478, 344], [490, 280], [428, 246], [482, 206], [408, 112], [500, 108], [454, 30], [556, 56], [588, -14], [668, 22], [738, -2], [872, -46], [828, 24], [1002, -2], [884, 76], [1094, 112], [890, 140], [1036, 232], [852, 210], [958, 340], [824, 282], [866, 390], [768, 334], [720, 372], [640, 392], [560, 372], [512, 322]],
  [[764, 380], [878, 390], [980, 326], [1100, 350], [1200, 290], [1336, 300], [1200, 340], [1100, 446], [980, 434], [878, 490], [764, 440]],
];
export { arrow, gale, turn, uturn };

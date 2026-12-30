// Unit Seal: the grey seal in violet war armour with acid green panels, one long brow horn, lit eyes, a jaw clamp and the lab's leopard mark.
// One key light from frame right: orange edge there, one hard black shadow over the left half. back() is the figure from behind.
import { both, flip, hash, sealHead, turn } from "./seal-head.js";
import { INK, muzzle, sober } from "./instinct-seal.js";
import { maw } from "./hero-kit.js";
import { mix, scale } from "../painter.js";

const id = (p) => p, sides = [id, flip];
export const PAL = { violet: ["#8a55e0", "#37187e"], deep: ["#4c2a98", "#160a3e"], acid: ["#c8ff3c", "#3f9e0c"], suit: ["#241c3a", "#07050f"], bone: ["#f4eedc", "#9d937f"] };
export const SEA = "#ff4438", SKYLIGHT = "#e6d8ff", KEY = "#ff9a2c";
let EDGE = KEY; // the key light's colour, set by head() and body()
const FUR = { fur: "#8f8a90", dark: "#67626c", light: "#bdb6b8", pale: "#e2dad8" };

// the hard shadow: left of the terminator that runs from the crown's right down through the nose
const C = (a) => a.map(([x, y, c]) => [x, y, c ?? 1]);
const SHADE = C([[-500, -500], [900, -500], [722, 110], [696, 186], [666, 232], [684, 252], [640, 278], [628, 320], [600, 344], [588, 396], [544, 470], [500, 900], [-500, 900]]);
const TERM = [[-500, 800], [110, 722], [186, 696], [232, 668], [278, 640], [344, 600], [470, 544], [900, 500]];
const dark = (q) => { let x = 0, y = 0; for (const p of q) { x += p[0] / q.length; y += p[1] / q.length; } const i = Math.max(1, TERM.findIndex((p) => p[0] > y)), [a, u] = TERM[i - 1], [b, v] = TERM[i]; return x < mix(u, v, (y - a) / (b - a)); };
const NIGHT = "#07020f";
// lays the shadow inside every shape as it is painted; dim 0..1 puts the whole suit out
function shaded(P, dim = 0, shadow = true) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => {
    if (f.add) return P.fill(q, f);
    if (f.clip || f.soft) return P.fill(q, shadow && dark(q) ? { ...f, col: scale(f.col, 0.34), col2: f.col2 && scale(f.col2, 0.34) } : f);
    P.fill(q, f);
    if (shadow) P.fill(SHADE, { z: f.z, clip: q, col: NIGHT, a1: 0.68, wob: 0 });
    if (dim) P.fill(q, { z: f.z, col: NIGHT, a1: 0.62 * dim, wob: 0 });
  };
  D.line = (q, w, c, f = {}) => P.line(q, w, !f.add && shadow && dark(q) ? scale(c, 0.4) : c, f);
  return D;
}

function plate(P, q, [lit, base], o = {}) {
  const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), left = (a + b) / 2 < 640;
  P.fill(q, { col: lit, col2: base, grad: [a + (b - a) * 0.3, c + (d - c) * 0.1, a + (b - a) * 0.7, c + (d - c) * 0.85], hard: 0.75, tex: 0.07, ink: INK, inkW: 4.5, rim: left ? SEA : EDGE, rimW: left ? 7 : 6, rimDir: left ? [-0.95, 0.3] : [0.95, -0.3], ...o });
}
const oval = (x, y, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const glow = (P, x, y, r, col, z = 0) => P.fill(oval(x, y, r), { z, col, add: 1, soft: r * 0.8, wob: 0 });

// the lab's mark, in enamel: one big leopard rosette on silver fur, six more cut by the violet-black rim
export function mark(P, x, y, r, z = 0) {
  P.fill(oval(x, y, r * 1.2), { z, col: "#1c0a30", ink: INK, inkW: 3 });
  P.fill(oval(x, y, r), { z, col: PAL.acid[0] });
  const disc = oval(x, y, r * 0.94);
  P.fill(disc, { z, col: "#dfe4ee", col2: "#98a1b6", grad: [x - r * 0.5, y - r * 0.6, x + r * 0.5, y + r * 0.7], hard: 0.4, ink: "#1c0a30", inkW: 2.5 });
  const blot = (cx, cy, rx, ry, a, seed) => P.fill(Array.from({ length: 9 }, (_, k) => { const t = k * 0.698, m = 0.75 + 0.5 * hash(seed * 9 + k), u = rx * m * Math.cos(t), v = ry * m * Math.sin(t); return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)]; }), { z, col: "#0c0610", clip: disc, wob: 0.3 });
  const rosette = (cx, cy, R, n, turn, seed) => {
    P.fill(oval(cx, cy, R * 0.66, R * 0.6, 9), { z, col: "#f0b023", col2: "#b06a08", grad: [cx, cy - R * 0.6, cx, cy + R * 0.6], hard: 0.4, clip: disc, wob: 1.4 });
    for (let i = 0; i < n; i++) { const a = turn + (i * 6.2832) / n + 0.3 * (hash(seed + i) - 0.5); blot(cx + R * Math.cos(a), cy + R * Math.sin(a), R * (0.22 + 0.1 * hash(seed + i + 3)), R * (0.3 + 0.18 * hash(seed + i + 7)), a, seed + i); }
  };
  rosette(x, y, r * 0.38, 5, 0.3, 2);
  for (let i = 0; i < 6; i++) { const a = 0.55 + i * 1.047; rosette(x + r * 0.9 * Math.cos(a), y + r * 0.9 * Math.sin(a), r * 0.2, 4, i * 1.7, 20 + 5 * i); }
  P.line([-2.75, -2.35, -1.95, -1.55].map((a) => [x + r * 0.76 * Math.cos(a), y + r * 0.76 * Math.sin(a)]), [0, r * 0.14, r * 0.1, 0], [1.25, 1.3, 1.45], { z, a1: 0.9, clip: disc, wob: 0 });
}

function pylon(P, m) {
  plate(P, m([[322, 500, 1], [262, 254, 1], [268, 196, 1], [352, 232, 1], [404, 478, 1]]), PAL.violet, { z: -30 });
  plate(P, m([[264, 250, 1], [268, 196, 1], [352, 232, 1], [362, 276, 1]]), PAL.acid, { z: -29, inkW: 3.6 });
  P.line(m([[294, 292], [342, 462]]), [13, 13], "#140a32", { z: -28 });
  P.line(m([[296, 298], [340, 452]]), [5, 5], PAL.acid[0], { z: -28 });
  for (let i = 0; i < 3; i++) P.line(m([[336 + 9 * i, 302 + 34 * i], [358 + 9 * i, 312 + 34 * i]]), [6, 6], "#140a32", { z: -28 });
}

function armour(P, o) {
  for (const m of sides) pylon(P, m);
  P.fill(both([[640, 380], [548, 380], [520, 440], [420, 500], [360, 620], [346, 820], [640, 830]]), { col: PAL.suit[0], col2: PAL.suit[1], grad: [640, 420, 640, 700], hard: 0.5, ink: INK, inkW: 4 });
  for (let i = 0; i < 4; i++) P.line([[560 + 3 * i, 392 + 17 * i], [640, 410 + 17 * i], [720 - 3 * i, 392 + 17 * i]], [2, 4, 2], "#5a4a86");
  for (const m of sides) {
    plate(P, m([[598, 492, 1], [516, 462], [430, 500], [400, 610], [430, 830], [574, 830, 1], [560, 640], [566, 550, 1]]), PAL.violet);
    plate(P, m([[580, 520, 1], [462, 500, 1], [468, 528, 1], [570, 570, 1]]), PAL.acid, { inkW: 3.6 });
    plate(P, m([[556, 618, 1], [438, 580, 1], [442, 604, 1], [556, 648, 1]]), PAL.acid, { inkW: 3 });
  }
  plate(P, both([[640, 486], [598, 494], [560, 556], [546, 660], [556, 830], [640, 830]]), PAL.deep, { inkW: 5 });
  plate(P, [[588, 540, 1], [640, 578, 1], [692, 540, 1], [692, 562, 1], [640, 602, 1], [588, 562, 1]], PAL.acid, { inkW: 3.6 });
  for (const y of [626, 652, 678]) P.line([[570, y], [640, y + 20], [710, y]], [4, 6, 4], INK);
  for (const m of sides) {
    plate(P, m([[510, 452, 1], [414, 432], [318, 462], [258, 540], [246, 640, 1], [340, 618], [430, 578], [500, 530, 1]]), PAL.violet, { rimW: 11 });
    plate(P, m([[508, 452, 1], [414, 432], [318, 462], [258, 540], [288, 530], [340, 482], [420, 458], [498, 470, 1]]), PAL.acid);
    plate(P, m([[246, 640, 1], [340, 618], [430, 578], [426, 620], [336, 668], [256, 690, 1]]), PAL.deep);
  }
  mark(o.raw, 372, 450, 60);
  o.raw.fill(oval(372, 450, 72), { col: NIGHT, a1: 0.3 * (1 + 1.4 * (o.dim ?? 0)), wob: 0 });
  for (const m of sides) {
    plate(P, m([[544, 368, 1], [494, 398], [478, 452], [522, 494], [606, 510, 1], [582, 446]]), PAL.deep);
    P.line(m([[540, 384], [500, 408], [490, 450], [526, 482], [598, 500]]), [3, 8, 8, 6, 2], PAL.acid[0]);
  }
}

function horn(P) {
  const o = {};
  const q = [[610, 150, 1], [632, 64], [668, -14], [708, -86, 1], [692, -6], [674, 70], [670, 150, 1]];
  plate(P, q, PAL.violet, { z: o.z ?? 40, rim: EDGE, rimDir: [1, -0.1], rimW: 9, inkW: 5 });
  P.fill([[642, 140, 1], [660, 46], [708, -84, 1], [692, -6], [674, 70], [670, 150, 1]], { z: o.z ?? 40, col: "#1b0c48", a1: 0.65, clip: q });
  P.line([[626, 130], [642, 54], [670, -10], [704, -80]], [6, 5, 3.4, 0], "#f3eaff", { z: o.z ?? 40 });
  plate(P, [[604, 118, 1], [640, 134], [678, 118, 1], [674, 144, 1], [640, 164], [606, 144, 1]], PAL.acid, { z: 44, inkW: 3.6 });
}

const pads = (x, y) => { const [a, b] = sober(...muzzle(x, y)), r = Math.hypot((a - 640) / 1.3, b - 266), k = Math.max(0, Math.min(1, (92 - r) / 52)); return [640 + (a - 640) * (1 + 0.16 * k), 266 + (b - 266) * (1 + 0.13 * k)]; };

const TOP = [[534, 189, 1], [553, 187], [574, 189], [594, 196], [613, 209, 1]];
const BOT = [[613, 209, 1], [598, 215], [578, 217], [558, 212], [545, 202], [534, 189, 1]];
const under = (x) => { const l = BOT.slice().reverse(); let i = 0; while (i < l.length - 2 && l[i + 1][0] < x) i++; return mix(l[i][1], l[i + 1][1], Math.max(0, Math.min(1, (x - l[i][0]) / (l[i + 1][0] - l[i][0] || 1)))); };
// half-lidded, a near-white core and a green iris in a black socket: the brightest thing on him
function eyes(P, open, lamp, shut, look = [0, 0]) {
  P.fill(both([[640, 178], [580, 158], [520, 166], [500, 200], [526, 232], [578, 240], [618, 228], [640, 238]]), { z: 11, col: "#040207", soft: 2 });
  for (const m of sides) {
    const top = TOP.map(([x, y, c], i) => (i === 0 || i === 4 ? [x, y, c] : [x, mix(under(x) - 3, y, open), c]));
    if (shut) { P.line(m([[534, 192], [556, 206], [584, 212], [613, 209]]), [1, 5, 5, 1], [0.3 * lamp, 0.8 * lamp, 0.1 * lamp], { z: 15, wob: 0 }); continue; }
    const shape = m([...top, ...BOT.slice(1, -1)]), [[cx, cy]] = m([[577, 204]]), c = [cx + look[0], cy + look[1]], cl = { z: 14, clip: shape, wob: 0 };
    const ring = (r, col, o) => P.fill(oval(c[0], c[1], r, r), { ...cl, col, ...o });
    P.fill(shape, { z: 14, col: [1.5 * lamp, 2.1 * lamp, 0.9 * lamp], col2: [2.5 * lamp, 2.7 * lamp, 2.1 * lamp], grad: [c[0], 192, c[0], 212], hard: 0.3, wob: 0 });
    ring(12.5, [0.3 * lamp, 0.9 * lamp, 0.03 * lamp]);
    ring(8.4, [2.4 * lamp, 2.9 * lamp, 1.5 * lamp]);
    P.fill(oval(c[0], c[1] + 0.6, 3.8, 4.4), { ...cl, col: "#0b1c00" });
    P.fill(oval(c[0] + 5, c[1] - 4, 3, 2.6), { ...cl, col: [3, 3, 3] });
    P.line(m(top), [2.4, 7, 8, 6.5, 2.4], INK, { z: 15, wob: 0.2 });
    P.line(m([[546, 209], [568, 220], [592, 222], [608, 216]]), [0, 2.2, 2, 0], INK, { z: 15 });
  }
}

export function head(P, o = {}) {
  const { t = 0, lid = 0.7, shut = false, broken = 0, roar = 0, dim = 0, tremble = 0 } = o, lamp = (o.glow ?? 1) * (1 - dim);
  plate(P, both([[640, 66], [566, 76], [506, 116], [474, 190], [470, 284], [492, 352], [552, 380], [640, 380]]), PAL.deep, { z: -48 });
  // temple fins low and swept far back, so they never read as ears
  for (const m of sides) {
    plate(P, m([[504, 200, 1], [468, 190], [428, 154, 1], [460, 220], [482, 256, 1]]), PAL.violet, { z: -36 });
    plate(P, m([[428, 154, 1], [458, 176], [472, 192, 1], [452, 192]]), PAL.acid, { z: -35, inkW: 3 });
  }
  P.with(pads, () => sealHead(P, { grin: 0, four: false, open: 0, low: 0, pal: FUR, t }));
  if (roar > 0) maw(P, roar);
  eyes(o.raw, lid, lamp, shut || lamp < 0.05, o.look);
  for (const m of sides) {
    plate(P, m([[514, 148, 1], [486, 200], [476, 282], [496, 352], [548, 392, 1], [558, 366], [534, 326], [526, 286], [530, 248], [524, 218], [520, 184, 1]]), PAL.violet, { z: 18 });
    plate(P, m([[518, 220, 1], [560, 236], [598, 232, 1], [566, 252], [536, 266], [524, 294, 1], [516, 258]]), PAL.acid, { z: 19, inkW: 3.6 });
  }
  plate(P, both([[640, 60], [584, 66], [532, 90], [496, 134], [484, 194], [502, 200], [524, 170], [562, 164], [598, 178], [622, 198], [640, 240, 1]]), PAL.violet, { z: 24, rim: EDGE, rimDir: [0.6, -0.8], rimW: 8 });
  for (const m of sides) {
    plate(P, m([[604, 124, 1], [560, 102], [516, 130], [502, 166, 1], [546, 140], [592, 146, 1]]), PAL.acid, { z: 25, inkW: 3.6 });
    plate(P, m([[636, 215, 1], [606, 204], [564, 197], [522, 193], [486, 202, 1], [496, 146], [552, 146], [604, 164], [640, 190, 1]]), PAL.deep, { z: 26, inkW: 5 });
    P.line(m([[494, 197], [524, 193], [564, 197], [606, 204], [636, 214]]), [2, 5, 6, 5, 2], PAL.acid[0], { z: 27 });
  }
  horn(P);
  plate(P, both([[640, 164], [628, 176], [632, 214], [640, 240, 1]]), PAL.violet, { z: 30, inkW: 3 });
  // the eyes' light, spilt on the fur and the underside of the brow
  if (!shut) for (const x of [576, 704]) { glow(o.raw, x, 208, 46, [0.1 * lamp, 0.24 * lamp, 0.02 * lamp], 16); o.raw.line([[x - 58, 207], [x, 206], [x + 58, 205]], [0, 4 * lamp, 0], [0.16 * lamp, 0.3 * lamp, 0.04 * lamp], { z: 16, add: 1, soft: 4, wob: 0 }); }
  // the jaw clamp: two toothed halves shut over the mouth up to the nose, hinged on two green bolts
  sides.forEach((m, side) => {
    const s = side ? 1 : -1;
    P.with((x, y) => [x + s * 100 * broken, y + 96 * broken * broken + (Math.abs(x - 640) < 70 ? 30 * roar * (1 - broken) : 0)], () => {
      plate(P, m([[500, 304, 1], [540, 298], [580, 290], [620, 286], [641, 288, 1], [641, 426, 1], [604, 418], [548, 396], [514, 356]]), PAL.violet, { z: 32 });
      plate(P, m([[502, 305, 1], [516, 289, 1], [530, 302, 1], [546, 284, 1], [562, 298, 1], [578, 280, 1], [594, 294, 1], [610, 278, 1], [625, 292, 1], [641, 279, 1], [641, 308, 1], [610, 308], [570, 312], [534, 317], [506, 320, 1]]), PAL.bone, { z: 33, inkW: 3.4, rim: undefined });
      plate(P, m([[574, 392, 1], [641, 398, 1], [641, 426, 1], [604, 418]]), PAL.acid, { z: 33, inkW: 3.6 });
      for (let i = 0; i < 3; i++) P.line(m([[540 + 13 * i, 356 + 9 * i], [534 + 13 * i, 374 + 8 * i]]), [5, 5], "#140a32", { z: 34 });
      P.line(m([[640, 290], [640, 424]]), [5, 5], INK, { z: 34 });
      const [h] = m([[522, 338]]);
      P.fill(oval(h[0], h[1], 15), { z: 35, col: PAL.acid[0], col2: PAL.acid[1], grad: [h[0] - 9, h[1] - 12, h[0] + 9, h[1] + 14], hard: 0.85, ink: INK, inkW: 4 });
      P.fill(oval(h[0], h[1], 6), { z: 35, col: "#140a32" });
    });
  });
  if (!broken) {
    P.line([[668, 426], [658, 404], [670, 390], [660, 372], [666, 362]], [6, 5, 4, 2.4, 0], "#05020a", { z: 36 });
    P.line([[664, 424], [655, 404], [666, 390], [657, 373]], [0, 2, 1.6, 0], PAL.bone[0], { z: 36 });
  }
  // three slots a side, and long sagging whiskers that cross the helmet's outline
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = 640 + s * (130 - 3 * i), y = 250 + 24 * i, w = 2.4 * Math.sin(t * 1.7 + i + s) + 9 * tremble * Math.sin(t * 46 + 2.1 * i + s), slot = [[x - s * 20, y - 7], [x + s * 18, y]];
    P.line(slot, [11, 11], PAL.acid[0], { z: 33 });
    P.line(slot.map(([a, b]) => [a, b - 2]), [9, 9], "#0c0620", { z: 33 });
    const q = [[x, y - 2], [x + s * 66, y - 10 + 8 * i + w * 0.5], [x + s * (140 - 4 * i), y + 20 + 24 * i + w * 1.4], [x + s * (178 - 10 * i), y + 82 + 30 * i + w * 2]];
    o.raw.line(q, [7, 5, 3, 0], INK, { z: 36, a1: 0.9 });
    o.raw.line(q, [4.4, 3, 1.8, 0], scale(s > 0 ? "#ffd9a0" : "#8f86ac", 1 - 0.6 * dim), { z: 36 });
  }
  // the key light down the right contour
  const rim = (q, w) => o.raw.line(q, [0, w, w, 0], scale(EDGE, 1.25 * (1 - dim)), { z: 38, wob: 0.2 });
  rim([[700, 70], [750, 92], [783, 134], [796, 192]], 6);
  rim([[786, 214], [803, 284], [783, 352], [736, 391]], 7);
  rim([[678, 162], [728, 147], [782, 147]], 4.4);
  rim([[706, -80], [692, -6], [674, 70], [672, 140]], 6);
}

export function body(P, o = {}) { armour(P, o); }

const quarter = (yaw) => (x, y) => [640 + (x - 640) * (1 - 0.42 * yaw * Math.sign(x - 640) * Math.sign(yaw || 1)), y];
// o: t, lid, shut, glow, look, broken, roar, tremble, dim 0..1, key (colour), yaw, pitch, roll
export function bust(P, o = {}) {
  EDGE = o.key ?? KEY;
  const yaw = o.yaw ?? 0, D = shaded(P, o.dim ?? 0), q = { ...o, raw: P };
  if (!o.headOnly) D.with(quarter(yaw), () => { armour(D, q); D.line([[772, 450], [866, 434], [960, 466], [1018, 540]], [0, 7, 7, 0], EDGE, {}); });
  onHead(D, o, () => head(D, q));
}
export function onHead(P, o, draw) { P.with((x, y) => [640 + (x - 640) * 1.1, 392 + (y - 392) * 1.1, 1.1], () => P.with(turn(o), () => P.with(quarter((o.yaw ?? 0) * 0.55), draw))); }
export function onArmour(P, o, draw) { P.with(quarter(o.yaw ?? 0), draw); }

// the flipper gauntlet, palm to the lens: wrist at (x, y), s its size, a its lean
export function flipper(P, x, y, s = 1, a = 0, key = KEY) {
  EDGE = key;
  const c = Math.cos(a) * s, sn = Math.sin(a) * s;
  P.with((u, v) => [x + u * c - v * sn, y + u * sn + v * c, s], () => {
    plate(P, [[-70, -6, 1], [70, -6, 1], [128, 230], [-70, 250]], PAL.violet, { rim: SEA, rimDir: [-1, -0.2] });
    plate(P, [[-76, 40, 1], [88, 30, 1], [96, 62, 1], [-78, 74, 1]], PAL.acid);
    const tips = [[-38, -294], [36, -276], [92, -236], [122, -180], [128, -116]], web = [[-4, -264], [52, -238], [94, -196], [108, -142]];
    const paw = [[-56, 6], [-90, -74], [-104, -166], [-86, -248], [...tips[0], 1], [...web[0], 1], [...tips[1], 1], [...web[1], 1], [...tips[2], 1], [...web[2], 1], [...tips[3], 1], [...web[3], 1], [...tips[4], 1], [100, -68], [62, 6]];
    P.fill(paw, { col: "#b6b0b5", col2: "#5b5564", grad: [-70, -230, 90, -30], hard: 0.55, ink: INK, inkW: 6, tex: 0.3, rim: key, rimW: 9, rimDir: [0.9, -0.4] });
    [[-20, -214, 13], [30, -190, 8], [66, -204, 10], [78, -104, 12], [52, -130, 7], [-30, -120, 9], [8, -232, 7], [92, -150, 6]].forEach(([x, y, r]) => P.fill(oval(x, y, r * 1.2, r, 9), { col: "#3d3844", a1: 0.4, soft: 2.5, clip: paw, wob: 2 }));
    tips.forEach(([u, v]) => {
      P.line([[u * 0.2 - 4, -70], [u * 0.6 - 8, (v - 60) * 0.55], [u * 0.92 - 3, v * 0.92]], [0, 7, 2], "#453f4e", { a1: 0.75, clip: paw });
      P.line([[u * 0.2 + 7, -68], [u * 0.6 + 5, (v - 60) * 0.55], [u * 0.92 + 7, v * 0.92 + 4]], [0, 3.4, 0], "#ded8de", { a1: 0.8, clip: paw });
      for (let i = 0; i < 7; i++) { const k = 0.34 + 0.08 * i, a = u * k + 16 * (hash(u + i) - 0.5), b = v * k - 26 * (1 - k); P.line([[a, b], [a + u * 0.03, b + v * 0.03 + 4]], [0, 2.6, 0], i % 3 ? "#47414f" : "#ece6ea", { a1: 0.7, clip: paw }); }
      const l = Math.hypot(u, v + 70), dx = u / l, dy = (v + 70) / l;
      P.fill([[u - dy * 8 - dx * 12, v + dx * 8 - dy * 12], [u + dx * 20, v + dy * 20, 1], [u + dy * 8 - dx * 12, v - dx * 8 - dy * 12]], { col: PAL.bone[0], col2: PAL.bone[1], grad: [u - 9, v, u + 9, v], hard: 0.9, ink: INK, inkW: 3.4 });
    });
    plate(P, [[-60, 0], [-96, -76], [-108, -168], [-90, -250], [-40, -296, 1], [-64, -232], [-78, -148], [-64, -66], [-32, -6]], PAL.violet, { rim: SEA, rimDir: [-1, -0.2] });
    P.line([[-76, -70], [-93, -166], [-80, -240], [-52, -282]], [5, 8, 7, 0], PAL.acid[0]);
    plate(P, [[-100, -188], [-20, -170], [50, -164], [119, -144, 1], [113, -120, 1], [46, -138], [-24, -144], [-102, -160, 1]], PAL.violet, { clip: paw, rim: undefined });
    for (const u of [-44, 6, 54, 98]) P.fill(oval(u, -158 + Math.max(0, u - 30) * 0.3, 9), { col: PAL.acid[0], ink: INK, inkW: 3 });
    plate(P, [[-52, -14], [-52, -76], [-24, -106], [32, -104], [62, -74], [62, -14], [2, 10]], PAL.violet, { rim: undefined });
    P.fill(oval(0, -46, 25), { col: PAL.acid[0], col2: PAL.acid[1], grad: [-10, -62, 10, -30], hard: 0.8, ink: INK, inkW: 4 });
    glow(P, 0, -46, 48, [0.1, 0.2, 0.01]);
  });
}

// from behind: shoulders, the two pylons, the horn, and n of the lights down the spine. (640, 720) stays at the bottom
export function back(P, { n = 0, t = 0, gold = 0 } = {}) {
  const night = ["#1b0d40", "#06030f"], f = (q, o = {}) => { P.fill(q, { col: night[0], col2: night[1], grad: [760, 240, 560, 640], hard: 0.6, ink: "#02010a", inkW: 5, rim: q.reduce((a, p) => a + p[0], 0) / q.length < 640 ? "#c82c30" : "#e86a34", rimW: 7, rimDir: q.reduce((a, p) => a + p[0], 0) / q.length < 640 ? [-1, -0.3] : [1, -0.4], ...o }); };
  for (const m of sides) f(m([[470, 520, 1], [356, 300, 1], [376, 196, 1], [446, 232, 1], [556, 470, 1]]));
  f(both([[640, 440], [520, 446], [390, 494], [318, 590], [300, 800], [640, 800]]));
  for (const m of sides) f(m([[560, 460, 1], [430, 448], [300, 500, 1], [260, 610, 1], [380, 590], [520, 540, 1]]));
  f(both([[640, 214, 1], [590, 226], [552, 262, 1], [524, 270, 1], [544, 300], [536, 372, 1], [556, 396], [544, 430, 1], [596, 444], [640, 470, 1]]));
  for (const m of sides) f(m([[636, 262, 1], [584, 276], [566, 330], [590, 400], [628, 420, 1], [612, 330]]), { col: "#28135c", col2: "#0c0626" });
  for (const m of sides) f(m([[552, 320, 1], [478, 258, 1], [520, 340], [548, 378, 1]]));
  f([[612, 250, 1], [626, 140], [652, 60], [690, -6, 1], [672, 70], [668, 150], [668, 250, 1]]);
  for (const m of sides) P.line(m([[402, 250], [520, 470]]), [3, 6], "#2a6a14", {});
  for (let i = 0; i < 6; i++) {
    if (i >= n) continue;
    const y = 462 + 46 * i, r = 9 + i, k = 1 + 0.12 * Math.sin(t * 3 - i);
    glow(P, 640, y, r * 4.4, [0.16 * k, 0.34 * k, 0.02]);
    P.fill(oval(640, y, r * 1.6, r * 0.7, 10), { col: [1.7 * k, 2.6 * k, 0.5], wob: 0 });
  }
  if (n >= 1) for (const m of sides) P.line(m([[610, 262], [574, 284], [556, 330]]), [0, 4, 0], [0.5, 1.1, 0.16], {});
  // what the gate let through, settling on him
  [[420, 530], [838, 510], [520, 610], [760, 604], [360, 640], [700, 480], [586, 506], [910, 600], [470, 470], [800, 660]].slice(0, Math.floor(gold)).forEach(([x, y]) => { glow(P, x, y, 30, [0.45, 0.26, 0.03]); P.fill(oval(x, y, 7, 7, 8), { col: [2.6, 1.8, 0.5], wob: 0 }); });
}

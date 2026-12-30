// The grey seal as Blue Lock's striker: navy spikes with the two-leaf cowlick, wide blue eyes that burn, a black and electric blue
// suit, a football. On seal-head.js's sheet: head() takes turn()'s angles from the caller, body() is the bust, held() the portrait.
import { mix } from "../painter.js";
import { blade, muzzle, sober } from "./instinct-seal.js";
import { flip, sealHead, SKULL, turn } from "./seal-head.js";

export const INK = "#0a0c1c";
const id = (p) => p, sides = [id, flip];
const FUR = { fur: "#93939d", dark: "#666775", light: "#bfbdc2", pale: "#f2e8dc", ink: INK, nose: "#2e3044" };
export const NAVY = ["#3153b8", "#1b2a6c", "#111a48", "#0a0f2e", "#7fc4ff"];
export const BLUE = { lit: "#3fb4ff", base: "#1565f0", deep: "#0a2f96" };
const SUIT = { lit: "#262c46", base: "#10131f", deep: "#05060d" };

export const oval = (x, y, rx, ry = rx, n = 20, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// one big lock: from root r past c to its point. s: which side the lit edge is; its one hard highlight sits on that side
export function tress(P, r, c, tip, w, { s: side = -1, z = 15, t = 0, i = 0, rim } = {}) {
  const e = [tip[0] + 2.6 * Math.sin(t * 5.6 + i * 1.7), tip[1] + 2 * Math.cos(t * 4.4 + i)];
  const at = (u, v, k = 0) => {
    const a = 1 - u, x = a * a * r[0] + 2 * a * u * c[0] + u * u * e[0], y = a * a * r[1] + 2 * a * u * c[1] + u * u * e[1];
    const dx = a * (c[0] - r[0]) + u * (e[0] - c[0]), dy = a * (c[1] - r[1]) + u * (e[1] - c[1]), l = Math.hypot(dx, dy) || 1;
    return [x - (dy / l) * v * w * side, y + (dx / l) * v * w * side, k];
  };
  const q = [at(0, 0.5), at(0.22, 0.86), at(0.46, 0.8), at(0.74, 0.46), at(1, 0, 1), at(0.72, -0.24), at(0.46, -0.6), at(0.2, -0.82), at(0, -0.6)];
  P.fill(q, { z, col: NAVY[1], col2: NAVY[0], grad: [...at(0, 0).slice(0, 2), ...at(0.55, 0).slice(0, 2)], hard: 0.4, ink: INK, inkW: 5, rim, rimW: 7, rimDir: [0.95, -0.2] });
  P.fill([at(-0.1, -0.05), at(0.3, -0.08), at(0.62, -0.04), at(0.95, 0, 1), at(0.6, -0.9), at(0.2, -1.2), at(-0.1, -1.1)], { z, clip: q, col: NAVY[2] });
  P.fill([at(0.3, 0.2, 1), at(0.5, 0.5), at(0.84, 0.12, 1), at(0.58, 0.18), at(0.46, 0.24)], { z, clip: q, col: "#8fccff" });
}
function hairBack(P, o) {
  P.fill([[506, 250, 1], [498, 160], [534, 86], [640, 52], [746, 86], [782, 160], [774, 250, 1], [720, 200], [560, 200]], { z: -26, col: NAVY[2], col2: NAVY[1], grad: [740, 220, 620, 70], hard: 0.5, ink: INK, inkW: 4 });
  [
    [[612, 90], [556, 48], [508, 30], 46, -1], [[670, 90], [726, 44], [776, 24], 46, 1],
    [[598, 100], [520, 76], [440, 94], 52, -1], [[686, 100], [770, 74], [842, 92], 52, 1],
    [[576, 134], [480, 132], [428, 208], 52, -1], [[708, 134], [806, 130], [856, 204], 52, 1],
    [[560, 182], [478, 208], [448, 306], 42, -1], [[722, 182], [806, 206], [838, 302], 42, 1],
  ].forEach(([r, c, e, w, side], i) => tress(P, r, c, e, w, { s: side, z: -22 + i * 0.3, t: o.t, i, rim: side > 0 ? o.rim : undefined }));
}
const CAP = [[510, 184, 1], [512, 120], [560, 76], [640, 60], [720, 76], [768, 120], [770, 184, 1], [736, 122], [690, 108], [640, 116], [590, 108], [544, 122]];
function hairFront(P, o) {
  const t = o.t ?? 0;
  P.fill(CAP, { z: 14, col: NAVY[2], col2: NAVY[1], grad: [724, 150, 600, 62], hard: 0.45 });
  [
    [[628, 72], [506, 54], [494, 190], 46, -1], [[660, 72], [776, 52], [792, 184], 46, 1],
    [[630, 70], [540, 72], [544, 180], 42, -1], [[664, 70], [746, 70], [748, 170], 42, 1],
    [[650, 66], [590, 80], [598, 160], 34, -1], [[634, 66], [690, 84], [650, 196], 38, 1],
  ].forEach(([r, c, e, w, side], i) => tress(P, r, c, e, w, { s: side, z: 17 + i * 0.3, t, i: i + 10 }));
  [[[532, 130], [496, 186], [492, 276], 24, -1], [[748, 130], [784, 186], [788, 276], 24, 1]].forEach(([r, c, e, w, side], i) => tress(P, r, c, e, w, { s: side, z: 21, t, i: i + 20 }));
}
export function cowlick(P, { t = 0, rim = "#8fd8ff" } = {}) {
  const sw = 3 * Math.sin(t * 2.4), top = [652 + sw, 26];
  P.line([[634, 70], [636, 44], top], [17, 12, 8], INK, { z: 8 });
  P.line([[634, 68], [636, 44], top], [10, 7, 4], NAVY[1], { z: 8 });
  [[[top[0] + 4, 30], [540 + sw * 2, 2], 70, 20], [[top[0] - 4, 30], [768 + sw * 2, -12], 72, -22]].forEach((b, i) => blade(P, b, { z: 9, i: 60 + i, t, wind: 0.3, leaf: true, ink: 4.4, pal: ["#4a74e0", "#22368a", "#152055", NAVY[3], "#a8dcff"], rim }));
}

// calm() strips the shared head's hunter folds, brow patches, slit eyes and cheek fuzz: our seal, at rest
function calm(P, o) {
  const fill = P.fill, line = P.line;
  P.fill = (q, f = {}) => (f.z === 14 ? null : fill.call(P, q, f.z === 8 ? { ...f, a1: 0.45 } : f));
  P.line = (q, w, c, f = {}) => ([-14, -6, 10, 12, 14, 16, 18].includes(f.z) ? null : line.call(P, q, w, c, f));
  try { P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { t: o.t, open: 0, low: 0, four: false, grin: 0, pal: FUR })); } finally { P.fill = fill; P.line = line; }
}

const WIDE = [[532, 191, 1], [546, 181], [570, 179], [595, 186], [616, 202, 1]];
const LID = [[532, 191, 1], [546, 190], [570, 191], [595, 194], [616, 203, 1]];
const BOT = [[606, 217], [584, 225], [560, 223], [543, 211]];
// open: 1 rest, 0 shut. wide: 1 lifts the lid right off the iris. burn 0..1: highlights out, iris flat, pupil a slit, fire
export function eyes(P, { open = 1, wide = 0, burn = 0.5, look = [0, 0] } = {}) {
  for (const side of sides) {
    const m = (p) => side(p.map(([x, y, ...r]) => [575 + (x - 575) * 1.1, 202 + (y - 202) * 1.14, ...r]));
    if (open < 0.1) {
      P.fill(m([[528, 190, 1], [556, 182], [592, 188], [620, 204, 1], [602, 214], [574, 215], [546, 206]]), { z: 13, col: "#55566a", a1: 0.6, soft: 7 });
      P.line(m([[530, 196], [548, 209], [574, 215], [598, 213], [618, 204]]), [2, 7, 9, 7.5, 2], INK, { z: 15, wob: 0.2 });
      P.line(m([[540, 194], [564, 186], [592, 190], [608, 200]]), [0, 3, 2.6, 0], INK, { z: 15, a1: 0.75 });
      for (const [a, b] of [[[538, 203], [524, 210]], [[548, 210], [538, 221]]]) P.line(m([a, b]), [4.5, 0], INK, { z: 15 });
      continue;
    }
    const top = LID.map(([x, y, c], i) => [x, mix(214, mix(y, WIDE[i][1], wide), i === 0 || i === 4 ? 1 : open), c]);
    const shape = m([...top, ...BOT]), flat = Math.min(1, Math.max(0, (burn - 0.55) / 0.4)), shine = 1 - flat;
    P.fill(m([[522, 184, 1], [548, 168], [590, 172], [626, 200, 1], [612, 230], [576, 238], [538, 222]]), { z: 13, col: "#4a4b5e", a1: 0.55, soft: 6 });
    P.fill(shape, { z: 14, col: "#ffffff", col2: "#9fb2d8", grad: [574, 210, 574, 190], hard: 0.7, ink: INK, inkW: 3 });
    const x = m([[575, 202]])[0][0] + look[0], y = 202 + look[1], cl = { z: 14, clip: shape, wob: 0 };
    P.fill(oval(x, y, 25, 27), { ...cl, col: "#45d0ff", col2: "#0a1f8c", grad: [x, y + 17, x, y - 9], hard: 0.35, ink: "#071048", inkW: 5 });
    if (shine > 0.01) {
      P.line(oval(x, y, 15.5, 16.5, 24).concat([[x + 15.5, y]]), Array(25).fill(1.8), "#7fe8ff", { ...cl, a1: 0.7 * shine });
      for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832 + 0.17; P.line([[x + 9 * Math.cos(a), y + 10 * Math.sin(a)], [x + 18 * Math.cos(a), y + 19 * Math.sin(a)]], [1.8, 0], "#bff4ff", { ...cl, a1: (i % 2 ? 0.25 : 0.55) * shine }); }
    }
    if (flat > 0.01) P.fill(oval(x, y, 23, 25), { ...cl, col: "#1f9dff", a1: flat });
    P.fill(oval(x, y + 1, mix(9, 3, burn), mix(10, 11, burn), 16), { ...cl, col: "#04081e" });
    if (shine > 0.01) {
      P.fill(oval(x, y + 15, 14, 6.5), { ...cl, col: [0.3, 1.4, 2.0], a1: 0.7 * shine, soft: 4 });
      P.fill(oval(x - 9, y - 4, 4.3, 4.3, 12), { ...cl, col: [1.7, 1.8, 1.9], a1: shine });
    }
    P.fill(oval(x, y, 44, 32, 16), { z: 14, col: [0.01, 0.09 + 0.08 * burn, 0.34 + 0.2 * burn], add: 1, soft: 24, wob: 0 });
    const lift = (dy) => top.map(([a, b]) => [a, b - dy]);
    P.fill(m([...lift(9), ...top.slice().reverse()]), { z: 14.5, col: "#70717f", col2: "#8e8e98", grad: [575, 182, 575, 194], hard: 0.6, a1: 1 - wide });
    P.line(m([[520, 185], ...top]), [0, 9, 14, 15, 12, 4], INK, { z: 15 });
    P.line(m(lift(10).slice(1, 4)), [0, 3, 0], INK, { z: 15, a1: 0.85 });
    P.line(m([[548, 222], [568, 228], [594, 223]]), [0, 3.4, 0], INK, { z: 15 });
  }
}
// the fire: it starts inside the outer corner and is swept back along the head, a wisp at rest, three tongues at full burn
export function blaze(P, { burn = 0.5, t = 0 } = {}) {
  const k = Math.min(1, Math.max(0, (burn - 0.3) / 0.6)), f = (j) => 4 * Math.sin(t * 11 + j * 2.1);
  const tongue = (q, w, j) => {
    const p = q.map(([x, y], i) => [x + (i > 1 ? f(i + j) : 0), y + (i > 1 ? f(i + j + 1) : 0)]);
    P.line(p, w.map((v) => v * 2.6), [0.02, 0.2, 0.75], { z: 30, add: 1, soft: 14, wob: 0 });
    P.line(p, w, "#1f7cff", { z: 30, wob: 3 });
    P.line(p, w.map((v) => v * 0.42), [1.0, 1.9, 2.3], { z: 30, wob: 2 });
  };
  if (k < 0.02) return tongue([[738, 195], [756, 192], [772, 185], [788, 186]], [0, 4, 2.5, 0], 0);
  const grow = (q) => q.map(([x, y]) => [738 + (x - 738) * (0.45 + 0.55 * k), 196 + (y - 196) * (0.45 + 0.55 * k)]);
  tongue(grow([[736, 197], [756, 190], [784, 179], [800, 158], [834, 140]]), [0, 11, 12, 7, 0].map((v) => v * (0.5 + 0.5 * k)), 1);
  tongue(grow([[744, 196], [774, 191], [806, 182], [834, 184], [880, 166]]), [0, 9, 9, 5, 0].map((v) => v * k), 4);
  tongue(grow([[752, 198], [776, 204], [806, 200], [838, 208]]), [0, 7, 5, 0].map((v) => v * k), 7);
}
const brows = (P, k) => { for (const m of sides) P.fill(m([[520, 165 - 4 * k, 1], [556, 157], [594, 167 + 3 * k], [622, 183 + 5 * k, 1], [590, 177 + 2 * k], [554, 169]]), { z: 18.5, col: NAVY[2], col2: NAVY[3], grad: [560, 150, 590, 182], hard: 0.8, ink: INK, inkW: 3 }); };

const chub = (x, y) => [640 + (x - 640) * (1 + 0.17 * Math.min(1, Math.max(0, (y - 205) / 90))), y];
const PALE = { col: "#f6ebdc", col2: "#b9a795", hard: 0.55 };
function face(P, o) {
  P.with(chub, () => {
    calm(P, o);
    // smooth: the cheek runs into the collar instead of standing out in pale spikes
    if (o.smooth) for (const m of sides) {
      P.fill(m([[526, 224], [508, 268], [508, 318], [520, 356], [546, 392], [592, 404], [582, 320], [550, 250]]), { z: 6, col: FUR.fur, col2: FUR.dark, grad: [510, 260, 560, 390], hard: 0.55, wob: 0.4 });
      P.line(m([[508, 250], [507, 296], [514, 340], [532, 376], [556, 398]]), [0, 4, 5, 5, 3], INK, { z: 6 });
    } else for (const m of sides) P.fill(m([[522, 236, 1], [508, 262], [488, 280, 1], [509, 281, 1], [492, 308, 1], [515, 305, 1], [503, 336, 1], [528, 326], [540, 330, 1], [532, 260]]), { z: 6, col: FUR.light, col2: FUR.fur, grad: [500, 250, 530, 320], hard: 0.6, ink: INK, inkW: 3.5, wob: 0.4 });
  });
  const chin = [[554, 334], [598, 346], [640, 349], [682, 346], [726, 334], [718, 372], [686, 399], [640, 411], [594, 399], [562, 372]];
  P.fill(chin, { ...PALE, z: 2, grad: [640, 372, 640, 410], soft: 1 });
  P.line([[562, 372], [594, 399], [640, 411], [686, 399], [718, 372]], [0, 5, 7, 6, 0], INK, { z: 2 });
  const shade = [[738, 90], [694, 176], [704, 232], [722, 280], [704, 330], [668, 372], [628, 396], [640, 440], [860, 440], [860, 90]];
  P.with(chub, () => P.fill(shade, { z: 6, clip: SKULL, col: "#0b1236", a1: 0.66, wob: 0 }));
  P.fill(shade, { z: 2, clip: chin, cut: SKULL, col: "#0b1236", a1: 0.5, wob: 0 });
}
export function head(P, o = {}) {
  const open = o.open ?? 1, burn = o.burn ?? 0.5;
  hairBack(P, o);
  cowlick(P, o);
  face(P, o);
  eyes(P, { ...o, open, burn }); brows(P, burn);
  hairFront(P, o);
  if (open > 0.6 && burn > 0.02) blaze(P, { ...o, burn });
  if (o.rim) P.with(chub, () => P.line([[768, 200], [770, 262], [756, 322], [716, 366]], [0, 7, 5, 0], o.rim, { z: 6, clip: SKULL, soft: 2, a1: 0.8 }));
}

const SH = [[640, 392], [566, 392], [500, 424], [402, 456], [312, 510], [254, 604], [226, 720], [214, 900], [640, 900]];
export const HULL = [...SH, ...flip(SH.slice(1, -1)).reverse()];
export function body(P, { rim = "#6fd6ff" } = {}) {
  P.fill(HULL, { col: SUIT.lit, col2: SUIT.base, grad: [520, 440, 760, 720], hard: 0.7, jag: 10, tex: 0.12, ink: INK, inkW: 6, rim, rimW: 17, rimDir: [0.95, -0.35] });
  P.line([[566, 396], [500, 426], [404, 458], [316, 512], [258, 604], [232, 720]], [0, 8, 10, 10, 9, 5], rim, { a1: 0.85 });
  for (const m of sides) {
    const cap = m([[566, 414, 1], [500, 430], [402, 462], [318, 514], [268, 590, 1], [330, 578], [428, 528], [510, 510], [578, 484, 1]]);
    P.fill(cap, { col: BLUE.lit, col2: BLUE.base, grad: [400, 450, 460, 560], hard: 0.55, jag: 6, ink: INK, inkW: 5 });
    P.line(m([[274, 586], [334, 568], [428, 516], [512, 496], [576, 470]]), [3, 6, 6, 5, 3], "#e8f8ff", { clip: cap });
    P.line(m([[360, 484], [402, 540]]), [13, 13], SUIT.base, { clip: cap });
    P.line(m([[320, 600], [338, 690], [332, 800]]), [20, 18, 16], BLUE.base);
    P.line(m([[352, 588], [372, 690], [368, 800]]), [6, 7, 6], BLUE.lit);
    for (const l of [[[466, 560], [448, 650], [478, 760]], [[566, 600], [584, 690], [570, 780]]]) P.line(m(l), [0, 7, 0], SUIT.deep, { a1: 0.9 });
  }
  for (const [y, w, c] of [[556, 14, BLUE.base], [582, 5, BLUE.lit]]) for (const m of sides) P.line(m([[388, y - 26], [452, y - 6], [520, y + 30], [578, y + 26], [640, y + 52]]), [w * 0.4, w, w, w, w], c, { wob: 0.4 });
  P.line([[640, 500], [640, 800]], [12, 12], SUIT.deep); P.line([[640, 500], [640, 800]], [4, 4], BLUE.lit);
  P.fill([[548, 340], [732, 340], [744, 420], [686, 486], [640, 524], [594, 486], [536, 420]], { col: "#83838f", col2: "#494a5a", grad: [640, 470, 640, 370], hard: 0.6, ink: INK, inkW: 4.5 });
  P.fill([[592, 430], [640, 452], [688, 430], [680, 478], [640, 522, 1], [600, 478]], { col: "#f6ebdc", col2: "#b9a795", grad: [630, 450, 660, 520], hard: 0.6, soft: 2 });
}
export function collar(P) {
  P.fill([[592, 382], [640, 396], [688, 382], [682, 446], [640, 504, 1], [598, 446]], { col: "#f6ebdc", col2: "#b9a795", grad: [630, 440, 664, 500], hard: 0.6, ink: INK, inkW: 4 });
  for (const m of sides) {
    const c = m([[522, 326, 1], [554, 358], [596, 378, 1], [608, 442], [640, 500, 1], [636, 540], [562, 506], [510, 456], [502, 400]]);
    P.fill(c, { col: SUIT.lit, col2: SUIT.base, grad: [520, 370, 600, 520], hard: 0.7, ink: INK, inkW: 5.5 });
    P.line(m([[522, 329], [554, 360], [596, 381], [608, 442], [639, 498]]), [6, 11, 11, 10, 6], BLUE.lit);
    P.line(m([[506, 408], [520, 452], [572, 500], [630, 530]]), [2, 4.5, 4.5, 2], BLUE.base);
  }
  P.fill([[630, 500], [650, 500], [655, 524], [640, 540, 1], [625, 524]], { col: "#eef8ff", col2: "#7f9fd0", grad: [628, 506, 652, 536], hard: 0.8, ink: INK, inkW: 3 });
}

export function ball(P, x, y, r, spin = 0) {
  const o = oval(x, y, r, r, 32);
  P.fill(o, { col: "#f7faff", col2: "#8b9ccc", grad: [x + r * 0.2, y - r * 0.1, x - r * 0.45, y + r * 0.85], hard: 0.55, ink: INK, inkW: 6 });
  const penta = (cx, cy, R, a) => Array.from({ length: 5 }, (_, i) => [cx + R * Math.cos(a + i * 1.2566), cy + R * Math.sin(a + i * 1.2566), 1]);
  const cx = x + r * 0.08 * Math.cos(spin), cy = y - r * 0.06 + r * 0.08 * Math.sin(spin), skin = { clip: o, col: "#1a2d7c", col2: "#0a1038", grad: [x + r, y - r, x - r, y + r], hard: 0.5, ink: INK, inkW: r * 0.04 };
  P.fill(penta(cx, cy, r * 0.34, spin - 1.5708), skin);
  for (let i = 0; i < 5; i++) {
    const a = spin - 1.5708 + i * 1.2566, c = Math.cos(a), s = Math.sin(a), px = cx + r * 0.95 * c, py = cy + r * 0.95 * s;
    P.fill(penta(px, py, r * 0.27, a + 3.1416), skin);
    P.line([[cx + r * 0.34 * c, cy + r * 0.34 * s], [cx + r * 0.69 * c, cy + r * 0.69 * s]], [r * 0.05, r * 0.05], INK, { clip: o });
    const at = (q, R) => [cx + r * R * Math.cos(q), cy + r * R * Math.sin(q)];
    const mid = at(a + 0.6283, 0.97);
    P.line([at(a + 0.29, 0.895), mid, at(a + 0.967, 0.895)], [r * 0.045, r * 0.045, r * 0.045], INK, { clip: o });
    P.line([mid, at(a + 0.6283, 1.04)], [r * 0.04, r * 0.035], INK, { clip: o });
  }
  P.line(oval(x, y, r * 0.93, r * 0.93, 32).slice(17, 24), [0, 4, 7, 8, 7, 4, 0], "#7fe0ff");
  P.line([[x - r * 0.62, y - r * 0.5], [x - r * 0.44, y - r * 0.68], [x - r * 0.18, y - r * 0.79]], [0, r * 0.085, 0], [1.3, 1.35, 1.4]);
}
export function flipper(P, { rim = "#6fd6ff" } = {}) {
  const sleeve = [[180, 960], [206, 740], [246, 640], [286, 598, 1], [384, 660, 1], [366, 740], [372, 960]];
  P.fill(sleeve, { col: SUIT.lit, col2: SUIT.base, grad: [250, 640, 340, 760], hard: 0.6, ink: INK, inkW: 6, rim, rimW: 10, rimDir: [-0.9, -0.4] });
  const paw = [[290, 600], [318, 566], [366, 574], [420, 578], [476, 556], [520, 538], [544, 552], [530, 588], [486, 628], [434, 662], [380, 670]];
  P.fill(paw, { col: "#c3c0c6", col2: "#63647a", grad: [400, 584, 420, 672], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 5.5, rim, rimW: 8, rimDir: [0.4, 0.9] });
  P.line([[282, 596], [320, 632], [386, 668]], [25, 27, 25], INK); P.line([[282, 596], [320, 632], [386, 668]], [15, 17, 15], BLUE.base);
  for (const l of [[[528, 556], [498, 578], [466, 586]], [[516, 588], [486, 604], [456, 608]], [[490, 618], [462, 630], [434, 634]]]) P.line(l, [4.5, 3.5, 0], INK);
}

// the held pose: chin level, the ball just off the tip of the flipper. ball: false leaves it out, gone: how far past the tip it is
export function held(P, o = {}) {
  const { t = 0, yaw = -0.3, pitch = -0.01, roll = 0.015, gone = 0 } = o;
  body(P);
  P.with(turn({ yaw, pitch, roll }), () => head(P, { rim: "#a8e8ff", ...o, t }));
  P.with((x, y) => [x + 24 * Math.sin(yaw), y + 16], () => collar(P));
  P.with((x, y) => [760 - x, y - 112], () => flipper(P));
  if (o.ball === false) return;
  const x = 196 - gone, y = 346 - gone * 0.35 + 3 * Math.sin(t * 2.2);
  const arc = [[404, 436], [368, 330], [296, 294], [x + 30, y - 68]];
  P.line(arc, [0, 9, 12, 7], [0.05, 0.3, 0.9], { add: 1, soft: 10, wob: 0 });
  P.line(arc, [0, 3, 5, 3], [1.2, 1.9, 2.2], { wob: 0 });
  ball(P, x, y, 84, -0.25 - (t * 1.6 + gone / 88));
}

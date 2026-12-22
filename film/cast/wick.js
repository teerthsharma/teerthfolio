// Wick, the lantern courier: an original character worn by the seal. A black lacquer half mask over the brow, short black hair
// with lime tips, a long scarf lit from inside like a firefly. This file is the head and the scarf; wick-body.js is the rest.
// Native sheet: head centre x = 640, chin y = 360. Under the mask it is the pup: round white cheeks, a short muzzle, blush.
import { mix } from "../painter.js";
import { FUR, GLOW, HAIR, HOT, INK, LIME, SCARF, band, glow, hash, ring, sway } from "./wick-kit.js";
import { CX, SKULL, both as mirrored, flip, sealHead, turn } from "./seal-head.js";

export { chain, flame, glow, lantern, pin, talisman, GLOW, HOT, INK, LIME } from "./wick-kit.js";
export { heron, heronAir, bust, coil, neckAt, pinch, HERON_SILHOUETTE } from "./wick-heron.js";
export { NIGHT, grove } from "./wick-night.js";
export const EXPRESSIONS = {
  calm: { open: 0.74, grin: 0, brow: 2, glow: 0.7, jaw: 0, pitch: 0 },
  power: { open: 1, grin: 0.42, brow: -6, glow: 1.6, jaw: 0, pitch: 0.03 },
  shout: { open: 1, grin: 1, brow: -10, glow: 1.9, jaw: 1, pitch: -0.24 },
};

const same = (p) => p, both = [same, flip];

// ---- hair ------------------------------------------------------------------------------------------------------------------------
// Short hair swept to the viewer's right: each tuft is a tip and the notch after it, so that the dye can follow the tuft
const ROOT = [506, 292];
const TUFTS = [
  [[478, 250], [502, 220]], [[466, 178], [506, 160]], [[478, 108], [526, 116]], [[532, 62], [566, 82]], [[622, 38], [628, 68]], [[718, 30], [700, 68]],
  [[804, 52], [758, 86]], [[866, 108], [790, 122]], [[884, 182], [800, 174]], [[882, 254], [794, 226]], [[838, 326], [782, 274]],
];
const bulge = (a, b, k) => [(a[0] + b[0]) / 2 + (b[1] - a[1]) * k, (a[1] + b[1]) / 2 - (b[0] - a[0]) * k];
const lerp = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const MASS = [[...ROOT, 1]];
const DYE = TUFTS.map(([tip, next], i) => {
  const prev = i ? TUFTS[i - 1][1] : ROOT, lead = bulge(prev, tip, 0.2), trail = bulge(tip, next, -0.1);
  MASS.push(lead, [...tip, 1], trail, [...next, 1]);
  const out = [tip[0] - (prev[0] + next[0]) / 2, tip[1] - (prev[1] + next[1]) / 2], l = Math.hypot(...out);
  const far = (k) => [tip[0] + (out[0] - out[1] * k) * (34 / l), tip[1] + (out[1] + out[0] * k) * (34 / l)];
  const u = 0.4 + 0.14 * hash(i + 5);
  return [lerp(tip, lead, u * 1.7), lerp(tip, bulge(prev, next, 0), u * 1.05), lerp(lerp(tip, trail, u * 1.5), bulge(prev, next, 0), 0.2), lerp(tip, trail, u * 1.7), far(1.3), far(0), far(-1.3)];
});
MASS.push([756, 262], [744, 210], [640, 150], [540, 220], [528, 280]);
const PART = [596, 62];
const FLOW = [
  [[590, 56], [524, 90], [498, 136]], [[600, 56], [660, 40], [712, 42]], [[624, 70], [736, 62], [800, 66]], [[650, 88], [768, 102], [850, 118]],
  [[700, 118], [792, 148], [866, 180]], [[730, 160], [790, 204], [864, 248]], [[750, 210], [784, 260], [826, 314]], [[532, 130], [500, 174], [482, 180]],
];
function hairBack(P, o) {
  const { t = 0, wind = 1 } = o;
  const move = (x, y, z) => { const d = Math.max(0, Math.hypot(x - CX, y - 200) - 140) / 200; return [x + sway(t, y * 0.02, wind * d * 2.2), y + sway(t, x * 0.025, wind * d * 2.2), z]; };
  P.with((x, y) => move(x, y, 1), () => {
    P.fill(MASS, { z: -8, col: HAIR.base, ink: INK, inkW: 4, inkV: 0.9, tex: 0.16, rim: o.rim, rimW: 6, rimDir: [-0.85, -0.45] });
    for (const q of DYE) {
      P.fill(q.map(([x, y]) => [x, y, 1]), { z: -8, clip: MASS, col: "#6da60a", col2: HAIR.tip, grad: [CX, 190, q[0][0], q[0][1]], hard: 0.85, jag: 14, wob: 0.4 });
    }
    for (const q of FLOW) P.line(q, [0, 5, 0], INK, { z: -8, clip: MASS });
    // one broken ring of sheen across the crown, above the fringe
    for (const q of [[[548, 84, 1], [590, 66], [586, 80, 1], [624, 62, 1], [606, 78]], [[662, 60, 1], [712, 66], [756, 90, 1], [716, 80], [708, 92, 1], [692, 72]], [[790, 116, 1], [826, 146], [842, 184, 1], [816, 152]]])
      P.fill(q, { z: -8, clip: MASS, col: HAIR.sheen, wob: 0.3 });
  });
}
// the fringe: it parts over the mark and stops above the eye holes
const FRINGE = [
  [500, 236, 1], [494, 168], [506, 118], [542, 82], [PART[0], 62], [680, 62], [748, 86], [790, 134], [802, 198], [794, 250, 1], [776, 196], [764, 168, 1], [760, 200, 1],
  [736, 154], [706, 132, 1], [722, 164, 1], [672, 136], [644, 108, 1], [624, 130], [592, 160, 1], [590, 122], [576, 112, 1], [550, 140], [522, 178, 1], [522, 142, 1], [510, 184],
];
const FRINGE_DYE = [
  [[470, 270], [482, 208], [498, 220], [508, 204], [526, 232]],
  [[496, 196], [512, 154], [522, 164], [534, 146], [548, 176]],
  [[572, 180], [580, 136], [592, 146], [604, 130], [622, 176]],
  [[740, 182], [694, 142], [708, 140], [712, 124], [746, 158]],
  [[786, 222], [746, 180], [758, 182], [764, 160], [790, 200]],
  [[816, 280], [778, 208], [788, 218], [800, 204], [822, 236]],
];
function hairFront(P, o) {
  const { t = 0, wind = 1 } = o;
  const move = (x, y) => { const d = Math.max(0, y - 120) / 160; return [x + sway(t, y * 0.03, wind * d * 0.8), y]; };
  P.with(move, () => {
    P.fill(FRINGE, { z: 24, col: HAIR.base, ink: INK, inkW: 3.4, inkV: 0.9, tex: 0.16, rim: o.rim, rimW: 5, rimDir: [-0.95, -0.2] });
    for (const q of FRINGE_DYE) P.fill(q.map(([x, y]) => [x, y, 1]), { z: 24, clip: FRINGE, col: HAIR.tip, wob: 0.4 });
    for (const q of [[[528, 122, 1], [556, 96], [588, 84, 1], [570, 98], [564, 116, 1], [552, 104]], [[650, 80, 1], [700, 90], [744, 118, 1], [712, 108], [702, 122, 1], [688, 98]]])
      P.fill(q, { z: 24, clip: FRINGE, col: HAIR.sheen, wob: 0.3 });
    for (const q of [[[592, 68], [548, 98], [528, 140]], [[598, 70], [582, 98], [580, 118]], [[604, 68], [632, 88], [646, 108]], [[612, 68], [674, 98], [706, 134]], [[630, 66], [724, 92], [764, 170]], [[650, 64], [772, 100], [794, 244]]])
      P.line(q, [0, 4, 2.6, 0], INK, { z: 24, clip: FRINGE });
  });
  // loose strands over the mask's edge, and one flying free
  for (const q of [[[596, 76], [560, 130], [552 + sway(t, 2, wind), 168]], [[706, 96], [752, 140], [772 + sway(t, 5, wind), 212]], [[636, 62], [690, 14], [770 + sway(t, 8, wind * 2), 4]]]) {
    P.line(q, [7.5, 4.5, 0], INK, { z: 26 });
    P.line(q, [4, 2.2, 0], HAIR.base, { z: 26 });
  }
}

// ---- mask and eyes ---------------------------------------------------------------------------------------------------------------
const MASK = [[648, 128, 1], [600, 118], [552, 124], [516, 136], [478, 142], [418, 130, 1], [462, 164], [426, 184, 1], [480, 192], [496, 230], [508, 256, 1], [540, 236], [572, 236], [598, 242, 1], [618, 226], [632, 228], [648, 236, 1]];
const HOLE = [[522, 180, 1], [546, 163], [578, 163], [606, 180], [624, 214, 1], [600, 226], [568, 229], [540, 214]];
const EYE = [[534, 186, 1], [552, 173], [576, 175], [596, 188], [612, 211, 1], [594, 218], [570, 219], [548, 206]];

function mask(P, e) {
  const z = 18, edge = [...MASK.slice(0, -1), MASK[MASK.length - 1]];
  for (const m of both) {
    // the shadow it throws down the cheek
    P.fill(m(MASK.map(([x, y, c]) => [x, y + 13, c])), { z: 14, col: "#0b1310", a1: 0.55, clip: SKULL, cut: m(HOLE), soft: 1 });
    P.fill(m(MASK), { z, col: "#07090b", cut: m(HOLE), tex: 0.1 });
    // lacquer: hard reflections that follow the form
    P.fill(m([[440, 132, 1], [484, 146], [526, 144], [566, 134], [596, 138, 1], [560, 147], [522, 156], [486, 158]]), { z, col: "#2b3d40", clip: m(MASK), cut: m(HOLE), wob: 0.3 });
    P.fill(m([[492, 172, 1], [504, 196], [510, 226], [514, 246, 1], [502, 232], [494, 204]]), { z, col: "#2b3d40", clip: m(MASK), wob: 0.3 });
    P.line(m([[436, 138], [478, 150], [520, 146], [552, 136]]), [0, 4.2, 3.2, 0], m === same ? [0.75, 1.1, 0.35] : "#53706a", { z, wob: 0.3 });
    P.line(m([[618, 216], [630, 224], [640, 232]]), [0, 3.4, 0], "#53706a", { z });
    // outline: heavy along the bottom, lighter over the top
    P.line(m(edge.slice(0, 8)), [3, 3.4, 3.4, 3], INK, { z, wob: 0.3 });
    P.line(m(edge.slice(7)), [3, 5.5, 4.6, 3.4], INK, { z, wob: 0.3 });
    // lime inlay just inside the edge
    P.line(m([[640, 128], [592, 126], [546, 133], [508, 144], [472, 149], [436, 139]]), [2.4, 2.8, 0], LIME, { z });
    P.line(m([[436, 177], [480, 186], [498, 226], [510, 246], [540, 228], [572, 229], [598, 234], [616, 220]]), [0, 2.6, 2.6, 0], LIME, { z });
    const h = [...HOLE, HOLE[0]];
    P.line(m(h.slice(0, 5)), [3, 6, 5.4, 3], INK, { z });
    P.line(m(h.slice(4)), [3, 3.2, 3], INK, { z });
    P.line(m([[618, 219], [598, 231], [568, 234], [540, 219], [524, 190]]), [0, 2, 2, 0], "#7d9a8e", { z, a1: 0.8 });
    // the painted brows are the mask's expression
    const b = e.brow;
    const brow = m([[512, 162 + b * 0.5], [536, 148 + b * 0.2], [572, 150], [604, 165 - b * 0.7], [626, 190 - b * 1.3]]);
    P.line(brow, [0, 9, 10, 8, 0], LIME, { z });
    P.line(m([[534, 141 + b * 0.2], [570, 140], [598, 150 - b * 0.6]]), [0, 3, 0], "#e6ff8a", { z });
    for (const [x, y, r] of [[476, 164, 4], [490, 170, 3], [501, 178, 2.2]]) P.fill(m(ring(x, y, r)), { z, col: LIME });
  }
  // the tie at the lantern-side temple, its two cords and beads
  const sw = sway(e.t ?? 0, 4, e.wind ?? 1);
  for (const [dx, len] of [[-14, 96], [6, 128]]) {
    const q = [[476, 176], [452 + dx, 224], [458 + dx + sw, 176 + len]];
    P.line(q, [6, 6, 6], INK, { z: 26 });
    P.line(q, [2.6, 2.6, 2.6], LIME, { z: 26 });
    P.fill(ring(q[2][0], q[2][1] + 6, 7, 9), { z: 26, col: GLOW, ink: INK, inkW: 2.4 });
    for (const k of [-6, 0, 6]) P.line([[q[2][0], q[2][1] + 12], [q[2][0] + k + sw, q[2][1] + 40]], [3.4, 0], LIME, { z: 26 });
  }
  P.line([[640, 128], [640, 180]], [3, 3], INK, { z, a1: 0.6 });
  // the mark: a flame over its wick
  const k = Math.min(1.4, 0.5 + 0.5 * e.glow);
  glow(P, 640, 160, 34, 0.35 * k, GLOW, { z: 20 });
  P.fill([[640, 126, 1], [653, 150], [654, 166], [648, 178], [640, 181], [632, 178], [626, 166], [627, 150]], { z: 20, col: [0.75, 1.15, 0.12], ink: INK, inkW: 2.6 });
  P.fill([[640, 148, 1], [647, 164], [644, 173], [636, 173], [633, 164]], { z: 20, col: HOT });
  P.line([[640, 182], [640, 198], [640, 210]], [5, 4, 0], LIME, { z: 20 });
  for (const m of both) P.line(m([[636, 188], [627, 196], [624, 208]]), [3.6, 2.6, 0], LIME, { z: 20 });
}

function eyes(P, e) {
  const { look = [0, 0], glow: g } = e, fierce = Math.min(1, Math.max(0, -e.brow / 8)), k = e.open;
  for (const m of both) {
    P.fill(m(HOLE), { z: 14, col: "#2a322f" });
    P.fill(m([[522, 180], [546, 163], [578, 163], [606, 180], [624, 214], [600, 196], [576, 184], [548, 186]]), { z: 14, col: "#121816", clip: m(HOLE) });
    P.fill(m([[540, 214], [568, 229], [600, 226], [624, 214], [600, 236], [556, 236]]), { z: 14, col: FUR.dark, clip: m(HOLE), soft: 3 });
    if (k < 0.08) { P.line(m([[534, 192], [560, 208], [590, 210], [612, 212]]), [2, 8, 6, 2], INK, { z: 16 }); continue; }
    // the upper lid comes down with k and tilts hard when fierce
    const top = (x) => 199 + (x - 534) * 0.3;
    const lid = EYE.map(([x, y, c], i) => (i >= 1 && i <= 3 ? [x, mix(top(x), y + fierce * [0, -2, 6, 8][i], k), c] : [x, y, c]));
    const q = m(lid), c0 = m([[575, 198]])[0], x = c0[0] + look[0], y = c0[1] + look[1];
    P.fill(q, { z: 16, col: "#f4ffd0", col2: "#a9c47a", grad: [c0[0], 188, c0[0], 176], hard: 0.7, ink: INK, inkW: 2.4 });
    const r = 19 - 2.5 * fierce, on = { z: 16, clip: q, wob: 0 };
    P.fill(ring(x, y, r + 1, r * 1.14, 18), { ...on, col: GLOW, col2: "#1e3a04", grad: [x, y + r * 0.55, x, y - r * 0.85], hard: 0.55, ink: "#12200a", inkW: 3 });
    P.fill(ring(x, y + r * 0.55, r * 0.72, r * 0.46), { ...on, col: [1.2 + 0.35 * g, 1.6 + 0.4 * g, 0.5], soft: 3 });
    // the pupil is a flame: round at the foot, pointed at the crown, thinner when fierce
    const pw = r * (0.36 - 0.16 * fierce), ph = r * (0.72 - 0.08 * fierce);
    P.fill([[x, y - ph, 1], [x + pw * 0.7, y - ph * 0.3], [x + pw, y + ph * 0.25], [x, y + ph * 0.66], [x - pw, y + ph * 0.25], [x - pw * 0.7, y - ph * 0.3]], { ...on, col: "#071002" });
    P.fill(ring(x, y + ph * 0.18, pw * 0.36, pw * 0.5, 8), { ...on, col: HOT, a1: Math.min(1, 0.35 * g) });
    P.fill(ring(x - r * 0.45, y - r * 0.3, r * 0.3, r * 0.25, 10), { ...on, col: [2.2, 2.3, 2.1] });
    P.fill(ring(x + r * 0.4, y + r * 0.36, r * 0.13, r * 0.13, 8), { ...on, col: [2, 2.2, 1.8] });
    P.fill(m([[530, 170], [580, 166], [616, 200], ...lid.slice(1, 4).reverse().map(([a, b]) => [a, b + 7])]), { z: 16, clip: q, col: "#0a1a02", a1: 0.45 });
    // lashes: one heavy wedge with a flick past the outer corner
    P.line(m([[521, 176], [lid[0][0], lid[0][1]], [lid[1][0], lid[1][1]], [lid[2][0], lid[2][1]], [lid[3][0], lid[3][1]], [lid[4][0], lid[4][1]]]), [0, 9, 10, 8.5, 7, 2.5], INK, { z: 16 });
    P.line(m([[528, 190], [520, 186], [513, 178]]), [5, 3, 0], INK, { z: 16 });
    P.line(m([[548, 209], [568, 222], [592, 221]]), [0, 3.4, 0], INK, { z: 16 });
    glow(P, x, y, 44, 0.1 * g, GLOW, { z: 16, ry: 30 });
    // at full power the eye trails light past the mask
    if (g > 1.3) {
      const tail = m([[532, 186], [498, 178], [462, 160 + sway(e.t ?? 0, 3)], [416, 160 + sway(e.t ?? 0, 4, 2)]]);
      P.line(tail, [8, 6, 3, 0], GLOW, { z: 20, add: 1, soft: 5, a1: 0.5 * (g - 1.1) });
      P.line(tail, [2.6, 2, 1, 0], HOT, { z: 20, a1: Math.min(1, g - 1.1) });
    }
  }
}

// ---- face ------------------------------------------------------------------------------------------------------------------------
// the pup's own face under the mask: round white cheeks that reach past the skull, two puffed pads, a small nose, blush
const CHEEKS = mirrored([[640, 222], [560, 222], [514, 232], [492, 268], [488, 312], [506, 352], [548, 382], [596, 396], [640, 399]]);
function pupFace(P, { grin, t = 0, rim = "#c8ff4a" }) {
  P.fill(CHEEKS, { z: 8, col: FUR.fur, ink: INK, inkW: 3.6, inkV: 1.4, shade: FUR.dark, shadeW: 30, light: [0.25, -1], rim, rimW: 7, rimDir: [-0.95, 0.25], tex: 0.16 });
  for (const m of both) {
    P.fill(m(ring(526, 298, 27, 17)), { z: 20, col: "#ff8f86", a1: 0.62, soft: 13, wob: 0 });
    for (const x of [512, 525, 538]) P.line(m([[x + 5, 290], [x - 3, 305]]), [0, 3, 0], "#c9585c", { z: 20 });
    // muzzle pads, their lower lip drawn
    P.fill(m(ring(611, 291, 37, 29, 18)), { z: 26, col: FUR.pale, shade: FUR.light, shadeW: 15, light: [0.1, -1], tex: 0.12 });
    P.line(m([[576, 301], [592, 318], [613, 322], [631, 314], [640, 300]]), [0, 4.4, 4.8, 4, 3], INK, { z: 28 });
    for (const [x, y] of [[596, 284], [608, 295], [590, 298]]) P.fill(m(ring(x, y, 2.6, 2.6, 7)), { z: 30, col: INK, wob: 0.3 });
    for (let i = 0; i < 3; i++) {
      const w = 2 * Math.sin(t * 3 + i * 1.4);
      P.line(m([[584, 290 + i * 8], [534, 284 + i * 17 + w], [462 - 8 * hash(i), 284 + i * 27 + 3 * w]]), [3, 2.4, 0], INK, { z: 34 });
    }
  }
  P.fill(mirrored([[640, 246], [625, 247], [619, 255], [628, 267], [640, 272]]), { z: 40, col: "#23262d", ink: INK, inkW: 2.6 });
  P.fill(ring(632, 254, 5, 3, 8), { z: 40, col: "#dfe8e4", wob: 0 });
  P.line([[640, 271], [640, 302]], [3.6, 3], INK, { z: 30 });
  if (grin > 0.12) {
    const d = 14 + 34 * grin, q = [[617, 314, 1], [640, 306], [663, 314, 1], [656, 310 + d * 0.8], [640, 314 + d], [624, 310 + d * 0.8]];
    P.fill(q, { z: 24, col: "#4a0c18", ink: INK, inkW: 3.6 });
    P.fill(ring(640, 312 + d, 19, d * 0.5), { z: 24, clip: q, col: "#e8677a" });
  }
}
// the lantern stands to the left: a lime edge there, one soft-cool shadow plane down the other side
function faceShade(P, { rim2 }) {
  const on = { clip: CHEEKS, col: "#27463a" };
  P.fill([[810, 200], [752, 236], [764, 268], [730, 286], [738, 322], [704, 350], [680, 386], [640, 410], [810, 410]], { ...on, z: 6, a1: 0.5 });
  if (rim2) P.line([[772, 250], [784, 300], [766, 346], [724, 378]], [0, 9, 8, 0], rim2, { z: 4, clip: CHEEKS });
}
// the shout: the jaw drops, two fangs show
function jawDrop(P, k) {
  const y = (v) => 292 + (v - 300) * k, Q = (pts) => pts.map(([a, b, c]) => [a, y(b), c]);
  const maw = Q([[578, 306, 1], [606, 320], [640, 306], [674, 320], [702, 306, 1], [698, 342], [678, 374], [640, 390], [602, 374], [582, 342]]);
  const z = 30, on = { z, clip: maw };
  P.fill(maw, { z, col: "#20060c", col2: "#4a0c18", grad: [640, y(310), 640, y(390)], ink: INK, inkW: 5 });
  P.fill(Q([[600, 386], [612, 356], [630, 346], [640, 354], [652, 346], [670, 356], [682, 386], [640, 404]]), { ...on, col: "#d8566a", shade: "#7e1c30", shadeW: 14, ink: INK, inkW: 2 });
  for (const s of [-1, 1]) P.fill(Q([[640 + s * 36, 312, 1], [640 + s * 27, 340, 1], [640 + s * 17, 316, 1]]), { ...on, col: "#f6f8ea", ink: INK, inkW: 2 });
  P.line(maw.slice(5).concat([maw[0]]), [3, 5, 5, 3], INK, { z });
}

/** The head with hair and mask. Native sheet: centre x 640, crown 105, chin 400; hair out to x 900, up to y -5.
    Options: t (wind in hair), expr "calm" | "power" | "shout", yaw, pitch, roll (radians; yaw > 0 looks to the viewer's right), dx, dy,
    wind 0..2, glow (eyes and mark; over 1.3 the eyes trail light), rim (colour, from the left), rim2 (from the right), look [x, y].
    open (0..1), grin, brow, jaw, pitch override the expression. */
export function head(P, o = {}) {
  const x = EXPRESSIONS[o.expr ?? "calm"], e = { ...x, ...o };
  for (const k of Object.keys(x)) if (o[k] === undefined) e[k] = x[k];
  e.rim = o.rim ?? "#c8ff4a";
  P.with(turn(e), () => {
    hairBack(P, e);
    sealHead(P, { t: e.t ?? 0, grin: 0, brow: e.brow, glow: e.glow, rim: o.rim, pal: FUR, four: false, open: 0, low: 0 });
    pupFace(P, e);
    faceShade(P, e);
    eyes(P, e);
    mask(P, e);
    if (e.jaw > 0.02) jawDrop(P, e.jaw);
    hairFront(P, e);
  });
}

// ---- the scarf -------------------------------------------------------------------------------------------------------------------
// spines of the two tails: the bust's, and the longer ones that carry the full figure's silhouette
export const TAILS = [
  [[742, 420], [900, 372], [990, 230], [1100, 130], [1240, 170], [1330, 90], [1400, -70]],
  [[730, 456], [900, 560], [1010, 700], [1150, 752], [1280, 690], [1380, 760], [1520, 700]],
];
function tail(P, spine, W, { t = 0, seed = 0, lit = 1, wind = 1 }) {
  const n = spine.length - 1;
  const sp = spine.map(([x, y], i) => { const u = i / n, w = u * wind * 26; return [x + w * 0.4 * Math.sin(t * 3.1 + i * 1.9 + seed), y + w * Math.sin(t * 4.2 - i * 1.6 + seed)]; });
  const [q, l, r, c] = band(sp, W), m = c.length;
  P.line(c, W.map((w) => w * 1.9), GLOW, { z: -12, add: 1, soft: 36, a1: 0.13 * lit, wob: 0 });
  P.fill(q, { z: -12, col: SCARF.base, col2: SCARF.shade, grad: [...sp[0], ...sp[n]], hard: 0.35, jag: 30, ink: SCARF.ink, inkW: 3.6, inkV: 0.7, shade: SCARF.shade, shadeW: 18, light: [0.1, -1], tex: 0.14 });
  // where the cloth twists, the underside shows as a hard dark wedge
  for (const u of [0.42, 0.74]) {
    const i = Math.floor(u * (m - 1)), j = Math.min(m - 1, i + Math.floor(m * 0.16)), k = (i + j) >> 1, n2 = l.length - 1;
    P.fill([[...l[Math.min(n2, i)], 1], l[Math.min(n2, k)], [...r[Math.min(n2, j)], 1], c[k]], { z: -12, clip: q, col: SCARF.shade, ink: SCARF.ink, inkW: 1.6 });
  }
  // lit from inside
  P.line(c, [0, W[1] * 0.56, W[2], W[3] * 0.5, 0], [1.3, 1.65, 0.3], { z: -12, clip: q, add: 1, soft: 14, a1: 0.36 * lit, wob: 0 });
  for (const [a, b] of [[0.1, 0.22], [0.66, 0.76]]) P.line(c.slice(Math.floor(a * m), Math.ceil(b * m) + 1), [0, 4.5, 0], HOT, { z: -12, clip: q, a1: 0.55 * lit });
  // long folds drawn across the ribbon
  for (const u of [0.14, 0.46, 0.57, 0.84]) {
    const i = Math.min(l.length - 2, Math.floor(u * l.length)), j = Math.min(r.length - 1, i + 2);
    P.line([l[i], [mix(l[i][0], r[j][0], 0.55) + 6, mix(l[i][1], r[j][1], 0.55)], r[j]], [0, 5, 0], SCARF.deep, { z: -12, clip: q });
  }
  P.line(l.slice(1, -1), [0, 4, 3, 0], SCARF.lit, { z: -12, clip: q });
  P.line(r.map((p, i) => [mix(p[0], c[Math.min(m - 1, i)][0], 0.45), mix(p[1], c[Math.min(m - 1, i)][1], 0.45)]).slice(1, -1), [0, 2.6, 0, 2.2, 0], SCARF.deep, { z: -12, clip: q });
  // the frayed end
  const end = sp[n], prev = sp[n - 1], a = Math.atan2(end[1] - prev[1], end[0] - prev[0]), ca = Math.cos(a), sa = Math.sin(a), we = W[W.length - 1];
  for (let i = 0; i < 5; i++) {
    const s = (i / 4 - 0.5) * we * 0.9, bx = end[0] - sa * s, by = end[1] + ca * s, L = 40 + 36 * hash(i + seed);
    P.line([[bx - ca * 8, by - sa * 8], [bx + ca * L * 0.5, by + sa * L * 0.5 + sway(t, i + seed)], [bx + ca * L, by + sa * L + sway(t, i + seed + 2, 2)]], [13, 8, 0], SCARF.ink, { z: -12 });
    P.line([[bx - ca * 8, by - sa * 8], [bx + ca * L * 0.5, by + sa * L * 0.5 + sway(t, i + seed)], [bx + ca * L * 0.86, by + sa * L * 0.86 + sway(t, i + seed + 2, 1.7)]], [9, 4.5, 0], SCARF.base, { z: -12 });
  }
}
export function fireflies(P, spines, { t = 0, lit = 1 }) {
  for (let i = 0; i < 26; i++) {
    const s = spines[i % spines.length], u = hash(i + 3) * (s.length - 1.001), k = Math.floor(u), f = u - k;
    const x = mix(s[k][0], s[k + 1][0], f) + 90 * (hash(i + 11) - 0.5) + 10 * Math.sin(t * 2 + i), y = mix(s[k][1], s[k + 1][1], f) + 110 * (hash(i + 23) - 0.5) + 10 * Math.cos(t * 2.6 + i), a = lit * (0.5 + 0.5 * Math.sin(t * 7 + i * 2.3));
    glow(P, x, y, 14, 0.5 * a);
    P.fill(ring(x, y, 2 + 2.4 * hash(i), 2 + 2.4 * hash(i), 7), { col: HOT, a1: a, wob: 0 });
  }
}
export function scarfTails(P, o) {
  const spines = o.tails ?? TAILS, lit = o.scarfGlow ?? 1;
  tail(P, spines[1], [34, 76, 18, 72, 30], { ...o, lit, seed: 2 });
  tail(P, spines[0], [38, 104, 22, 100, 44], { ...o, lit, seed: 0 });
}
// the wound part: the back loop sits behind the head, the front folds come up over the chin
export function wrapBack(P, { scarfGlow = 1 }) {
  glow(P, 640, 420, 200, 0.14 * scarfGlow, GLOW, { ry: 100 });
  P.fill([[510, 344, 1], [556, 312], [640, 330], [724, 310], [780, 340], [794, 410], [740, 452], [640, 470], [540, 452], [492, 400]], { col: SCARF.shade, shade: SCARF.deep, shadeW: 20, light: [0.15, -1], ink: SCARF.ink, inkW: 3.4, tex: 0.14 });
}
export function wrap(P, { t = 0, scarfGlow = 1, rim }) {
  const o = { col: SCARF.base, shade: SCARF.shade, shadeW: 24, light: [0.15, -1], ink: SCARF.ink, inkW: 3.6, tex: 0.22 };
  const through = (x, y, rx, ry, a) => glow(P, x, y, rx, a * scarfGlow, [1.5, 1.8, 0.5], { ry });
  const low = [[476, 400, 1], [540, 420], [620, 452], [712, 434], [794, 372, 1], [812, 432], [790, 450, 1], [768, 478], [672, 504], [640, 490, 1], [574, 500], [500, 462]];
  P.fill(low, { ...o, rim, rimW: 6, rimDir: [-0.9, 0.2] });
  P.fill([[476, 400, 1], [540, 428], [624, 462], [700, 452], [790, 392, 1], [756, 440], [700, 474], [660, 478, 1], [600, 476], [520, 440]], { clip: low, col: SCARF.shade });
  P.fill([[800, 420], [770, 476], [680, 502], [604, 500], [690, 486, 1], [752, 462]], { clip: low, col: SCARF.deep });
  const fold = [[500, 346, 1], [546, 376], [606, 396], [672, 396], [734, 368], [772, 318, 1], [794, 382], [758, 400, 1], [736, 432], [640, 452], [600, 438, 1], [550, 440], [486, 392, 1]];
  P.fill(fold, { ...o, rim, rimW: 7, rimDir: [-0.95, -0.1] });
  // the creases: long wedges of shadow that die into the cloth
  for (const q of [[[486, 392, 1], [556, 414], [634, 424, 1], [600, 438], [548, 442]], [[794, 382, 1], [730, 404], [650, 436, 1], [720, 436], [760, 412]], [[500, 346, 1], [540, 392], [590, 408, 1], [534, 396]], [[772, 318, 1], [762, 368], [712, 396, 1], [744, 362]]])
    P.fill(q, { clip: fold, col: SCARF.shade });
  through(636, 402, 120, 44, 0.3); through(640, 468, 110, 34, 0.22);
  P.line([[540, 386], [606, 408], [680, 406], [742, 376]], [0, 5, 4, 0], SCARF.lit);
  P.line([[552, 466], [640, 472], [720, 456]], [0, 4, 0], SCARF.lit);
  for (const q of [[[558, 392], [580, 416], [578, 436]], [[696, 398], [712, 412], [740, 414]], [[614, 456], [632, 472], [628, 492]], [[670, 430], [690, 440], [700, 452]]]) P.line(q, [0, 4.2, 0], SCARF.ink, { a1: 0.85 });
  // the knot and its torn end
  const s = sway(t, 1, 0.8);
  const end = [[722, 440], [756, 464], [788 + s, 552], [822 + s * 2, 646, 1], [792 + s, 624, 1], [786 + s, 678, 1], [764 + s, 628, 1], [746 + s, 650, 1], [724, 566], [700, 474]];
  P.fill(end, { ...o, rim, rimDir: [-0.95, 0.1], rimW: 6 });
  P.fill([[756, 464, 1], [788, 552], [822, 646], [780, 600], [748, 530], [730, 470]], { clip: end, col: SCARF.shade });
  through(748, 560, 50, 100, 0.25);
  P.line([[716, 496], [740, 560], [756 + s, 630]], [0, 4.5, 0], SCARF.deep);
  const knot = [[694, 424, 1], [736, 408], [772, 434], [766, 474, 1], [724, 492], [692, 462]];
  P.fill(knot, { ...o, shadeW: 16, rim, rimDir: [-0.9, -0.4] });
  P.fill([[766, 474, 1], [724, 492], [692, 462], [724, 462], [746, 446]], { clip: knot, col: SCARF.shade });
  P.line([[700, 432], [724, 448], [756, 444]], [0, 4.5, 0], SCARF.ink);
  P.line([[712, 462], [736, 466], [754, 458]], [0, 3.5, 0], SCARF.ink);
}

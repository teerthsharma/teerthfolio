// HOARD's body in the head's own coordinates (chin at y 392): the emerald key-robe, the seat on nothing, both arms.
import { curve } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { ell, GEM, glint, GOLD, INK, key, limb, sharp, xf } from "./hoard-keys.js";
import { hand } from "./hoard-hands.js";

export const ROBE = { base: "#0b5939", lit: "#23ad6c", dark: "#063a26", deep: "#021a10", hi: "#8ff5bc" };

const cloth = (P, pts, rim, extra = {}) => P.fill(pts, { col: ROBE.base, col2: ROBE.dark, grad: [640, 560, 640, 1150], ink: INK, inkW: 3.4, inkV: 0.7, tex: 0.3, shade: ROBE.dark, shadeW: 22, rim, rimW: 7, rimDir: [0.85, -0.52], ...extra });
const wave = (t, i, a = 9) => a * Math.sin(t * 2.4 + i * 1.3);

// the key pattern woven into a cloth: ring, shaft, two teeth in one stroke, on a staggered grid that follows the fall of the fold.
// Only glyphs on an edge are clipped: every clip is stored whole, and a robe's worth of them overflows the painter
function pattern(P, clip, [x0, y0, x1, y1], { gap = 74, ang = 0.35, size = 40, a1 = 0.85 } = {}) {
  const edge = curve(clip, true, 16);
  const inside = (x, y) => edge.reduce((hit, [ax, ay], i) => { const [bx, by] = edge[(i + 1) % edge.length]; return ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax) ? !hit : hit; }, false);
  for (let row = 0, y = y0; y < y1; y += gap * 0.8, row++) for (let x = x0 + (row % 2) * gap * 0.5; x < x1; x += gap) {
    const T = xf(x, y, size / 40, ang + (hash(x * 0.13 + y) - 0.5) * 0.5);
    const q = sharp([[0, -4], [-7, -8], [-7, -17], [0, -21], [7, -17], [7, -8], [0, -4], [0, 13], [9, 13], [9, 16], [0, 16], [0, 21], [10, 21]]).map(([u, v, k]) => [...T(u, v).slice(0, 2), k]);
    const n = [0, 3, 8, 12].filter((i) => inside(q[i][0], q[i][1])).length;
    if (n) P.line(q, [3.6, 3.6], GOLD.base, { clip: n < 4 ? clip : undefined, a1, wob: 0.3, step: 12 });
  }
}
// a gold hem with key-tooth meander running along it
function trim(P, path, w = 22, o = {}) {
  P.line(path, [w + 6, w + 6], INK, o);
  P.line(path, [w, w], GOLD.base, o);
  const c = curve(path, false, 9), teeth = [];
  for (let i = 1; i < c.length - 1; i++) { const [a, b] = [c[i - 1], c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, side = (Math.floor(i / 2) % 2 ? 1 : -1) * w * 0.22; teeth.push([c[i][0] - ((b[1] - a[1]) / l) * side, c[i][1] + ((b[0] - a[0]) / l) * side, 1]); }
  if (teeth.length > 1) P.line(teeth, [w * 0.13, w * 0.13], GOLD.deep, o);
  P.line(path.map(([x, y, c]) => [x - 2, y - w * 0.36, c]), [0, 2.6, 0], GOLD.hi, o);
}
const folds = (P, list, clip, t, col = ROBE.deep, w = 7) => list.forEach((q, i) => P.line(q.map(([x, y], j) => [x + (j ? wave(t, i + j, 3) : 0), y]), [0, w, w * 0.6, 0], col, { clip }));

// ---- behind everything: the standing collar and the train of the robe, flowing to the screen's left ------------------------------
export function robeBack(P, { t = 0, rim = "#ffcf66", wind = 1, full = true }) {
  const w = (i, a = 14) => wave(t, i, a * wind);
  if (full) {
    const train = [[470, 470], [400, 560], [350, 690], [300, 800, 1], [220, 880 + w(1)], [120, 920 + w(2)], [6, 896 + w(3, 26), 1], [90, 975 + w(4)], [250, 985 + w(5)], [190, 1045 + w(6)], [90, 1070 + w(7, 24), 1], [260, 1105 + w(8)], [430, 1040], [580, 880], [760, 700], [820, 470]];
    cloth(P, train, rim, { col: ROBE.dark, col2: ROBE.deep, rimDir: [-0.75, -0.66] });
    pattern(P, train, [100, 720, 520, 1060], { gap: 130, ang: 1.0, size: 46, a1: 0.45 });
    folds(P, [[[420, 620], [330, 820], [170, 910], [20, 900 + w(3, 26)]], [[500, 700], [400, 920], [250, 1040], [100, 1068 + w(7, 24)]], [[470, 760], [330, 930], [150, 955]]], train, t, "#02130c", 12);
    trim(P, [[10, 898 + w(3, 26)], [90, 968 + w(4)], [250, 977 + w(5)], [188, 1036 + w(6)], [96, 1068 + w(7, 24)], [260, 1096 + w(8)], [430, 1032]], 16);
  }
}

// ---- neck and chest ---------------------------------------------------------------------------------------------------------------
export function neck(P, o = {}) {
  const q = [[548, 290], [732, 290], [744, 420], [716, 500], [640, 600], [564, 500], [536, 420]];
  P.fill(q, { col: "#8f8a8d", col2: "#6a656a", grad: [640, 500, 640, 390], hard: 0.5, ink: INK, inkW: 2.4, shade: "#57525a", shadeW: 30, rim: o.rim, rimW: 5 });
  // the jaw's shadow, one hard shape
  P.fill([[520, 290], [760, 290], [736, 372], [690, 404], [640, 414], [590, 404], [544, 372]], { clip: q, col: "#524d55" });
  for (let i = 0; i < 80; i++) { const u = hash(i + 4), v = hash(i + 40), x = 556 + 168 * u, y = 396 + 150 * v; P.line([[x, y], [x + (640 - x) * 0.06 - 2, y + 9], [x + (640 - x) * 0.1, y + 20]], [0, 2.2, 0], i % 3 ? "#cfc5c3" : "#565159", { clip: q, a1: 0.9 }); }
}
// the high collar stands open round the jaw, two keyhole points
export function collar(P, { rim = "#ffcf66" } = {}) {
  for (const [i, m] of [(p) => p, flip].entries()) {
    const q = m([[598, 470, 1], [556, 446], [498, 408], [462, 318, 1], [512, 352], [552, 366], [566, 396], [588, 420, 1], [604, 450]]);
    cloth(P, q, rim, { col: ROBE.base, col2: ROBE.deep, grad: [640 + (i ? 120 : -120), 340, 640 + (i ? 60 : -60), 450], rimDir: [i ? 0.9 : -0.9, -0.5] });
    P.fill(m([[470, 330], [510, 358], [548, 372], [566, 404], [590, 428], [560, 424], [522, 396], [492, 372]]), { clip: q, col: ROBE.deep });
    trim(P, m([[462, 320], [498, 406], [556, 444], [598, 468]]), 14);
    P.line(m([[466, 320], [512, 352], [552, 366], [566, 396], [588, 420]]), [3, 5, 5, 4, 3], GOLD.base);
  }
}
function necklaces(P, { t = 0, glow = 1 }) {
  for (const [i, [w, y0, y1]] of [[92, 420, 474], [104, 434, 522], [116, 448, 578]].entries()) {
    const path = [[640 - w, y0], [640 - w * 0.6, (y0 + y1 * 2) / 3], [640, y1], [640 + w * 0.6, (y0 + y1 * 2) / 3], [640 + w, y0]];
    P.line(path, [10, 11, 10], INK);
    P.line(path, [6, 7, 6], i === 1 ? GOLD.lit : GOLD.base);
    const c = curve(path, false, 13);
    for (let j = 1; j < c.length - 1; j += 2) P.fill(ell(c[j][0], c[j][1], 3.4 + i * 0.5, 3.4 + i * 0.5, 0, 8), { col: i === 1 && j % 4 === 1 ? GEM.base : GOLD.lit, ink: INK, inkW: 1.4, wob: 0 });
  }
  key(P, { x: 640, y: 590, len: 92, ang: 0.06 * Math.sin(t * 1.7), kind: 1, glow: 0.3 * glow });
}

// ---- the torso: wrapped robe open in a V over the chest ----------------------------------------------------------------------------
const TORSO = [[566, 414, 1], [520, 430], [452, 456], [418, 500], [428, 560], [470, 620], [504, 720], [496, 800, 1], [640, 830], [812, 800, 1], [778, 720], [810, 620], [850, 560], [862, 500], [828, 456], [760, 430], [714, 414, 1], [690, 500], [640, 612, 1], [590, 500]];
export function torso(P, o = {}) {
  const { t = 0, rim = "#ffcf66" } = o;
  cloth(P, TORSO, rim, { grad: [700, 460, 560, 800] });
  if (rim) P.fill(TORSO, { col: ROBE.base, a1: 0, rim: ROBE.hi, rimW: 6, rimDir: [-0.95, -0.3] });
  pattern(P, TORSO, [424, 480, 880, 820], { gap: 104, ang: 0.3, size: 44 });
  for (const m of [(p) => p, flip]) {
    P.fill(m([[428, 505], [470, 560], [520, 650], [530, 740], [500, 800], [470, 620], [428, 565]]), { clip: TORSO, col: ROBE.deep, a1: 0.7 });
    P.fill(m([[470, 462], [530, 440], [566, 424], [560, 450], [500, 474], [452, 500]]), { clip: TORSO, col: ROBE.lit, a1: 0.55 });
  }
  folds(P, [[[470, 540], [540, 640], [600, 690], [700, 720]], [[500, 500], [540, 590], [610, 650]], [[830, 560], [760, 660], [700, 720], [620, 750]], [[800, 500], [762, 590], [700, 640]], [[520, 700], [600, 750], [690, 760]]], TORSO, t);
  trim(P, [[566, 414], [584, 470], [610, 540], [640, 612], [700, 700], [730, 800]], 30);
  trim(P, [[714, 414], [696, 476], [670, 540], [644, 606]], 24);
  necklaces(P, o);
}

// ---- the seat: side-saddle on nothing. Thighs level away to the screen's right, shins dropping from the knee, the air under them empty
const LAP = (t, wind) => [[505, 752, 1], [640, 772], [780, 756], [920, 770], [1060, 776], [1150, 808], [1184, 866], [1164, 936], [1128, 1010], [1108, 1096], [1112, 1160, 1], [1040, 1148], [962, 1168, 1], [968, 1076], [960, 996], [900, 954], [780, 934], [660, 942], [590, 990 + wave(t, 1, 6 * wind)], [520, 1080], [418, 1140 + wave(t, 2, 14 * wind)], [296, 1150 + wave(t, 3, 22 * wind), 1], [392, 1064], [432, 970], [470, 872]];
const slipper = (P, x, y, a) => P.with(xf(x, y, 1.15, a), () => {
  P.fill([[-48, -34], [4, -22], [42, -10], [70, -30], [74, -62, 1], [100, -22], [72, 16], [22, 26], [-36, 20], [-54, -6]], { col: GOLD.base, col2: GOLD.deep, grad: [0, -20, 0, 26], hard: 0.6, ink: INK, inkW: 3.2, rim: GOLD.lit, rimW: 6, rimDir: [-0.3, -0.95] });
  P.fill([[-42, -22], [2, -10], [36, 4], [-36, 8]], { col: ROBE.base, ink: INK, inkW: 2 });
  P.line([[-20, 12], [20, 16], [62, 6], [84, -16]], [0, 3, 3, 0], GOLD.deep);
  P.fill(ell(76, -62, 9, 9), { col: GEM.base, ink: INK, inkW: 2.2 });
});
export function lap(P, o = {}) {
  const { t = 0, rim = "#ffcf66", wind = 1 } = o, q = LAP(t, wind);
  slipper(P, 1074, 1170, 0.42);
  slipper(P, 992, 1198, 0.3);
  cloth(P, q, rim, { grad: [700, 760, 640, 1100] });
  P.fill(q, { col: ROBE.base, a1: 0, rim: ROBE.hi, rimW: 6, rimDir: [-0.9, -0.4] });
  pattern(P, q, [430, 830, 1180, 1140], { gap: 108, ang: -0.55, size: 52 });
  // the long top of the thigh catches the light, the underside and the far shin fall into shadow
  P.fill([[540, 768], [720, 790], [920, 780], [1064, 786], [1146, 816], [1172, 862], [1118, 838], [1010, 826], [860, 834], [700, 846], [570, 820]], { clip: q, col: ROBE.lit });
  P.fill([[1180, 900], [1090, 920], [980, 900], [860, 912], [720, 900], [600, 940], [500, 1040], [600, 1000], [720, 950], [880, 950], [968, 1000], [1000, 1100], [1040, 1000], [1110, 970]], { clip: q, col: ROBE.deep });
  P.fill([[1130, 1000], [1112, 1160], [1060, 1150], [1080, 1040]], { clip: q, col: ROBE.deep, a1: 0.8 });
  P.fill([[500, 850], [560, 900], [520, 1020], [420, 1130], [300, 1150], [420, 1040]], { clip: q, col: ROBE.deep, a1: 0.75 });
  folds(P, [[[1140, 850], [1000, 866], [840, 880], [650, 862]], [[1130, 880], [1040, 920], [960, 940], [860, 920]], [[1100, 930], [1052, 1030], [1044, 1140]], [[560, 790], [640, 870], [800, 890]], [[520, 860], [500, 990], [360, 1130]], [[640, 900], [580, 980], [460, 1100]], [[980, 800], [1060, 860], [1090, 950]]], q, t, "#011109", 13);
  folds(P, [[[1150, 872], [1008, 884], [852, 896]], [[1122, 940], [1076, 1036], [1070, 1130]], [[540, 868], [522, 990], [390, 1120]]], q, t, ROBE.hi, 4);
  trim(P, [[1180, 876], [1162, 940], [1128, 1012], [1108, 1096], [1108, 1152]], 24);
  trim(P, [[1110, 1154], [1040, 1140], [964, 1160]], 30);
  trim(P, [[660, 930], [590, 978 + wave(t, 1, 6 * wind)], [520, 1068], [418, 1128 + wave(t, 2, 14 * wind)], [304, 1144 + wave(t, 3, 22 * wind)]], 26);
}

// ---- the sash and the keeper's ring of every key -----------------------------------------------------------------------------------
export function sash(P, { t = 0, rim = "#ffcf66", glow = 1 }) {
  const q = [[500, 724], [640, 752], [780, 722], [802, 786], [640, 824], [494, 786]];
  P.fill(q, { col: GOLD.base, col2: GOLD.dark, grad: [640, 750, 640, 820], hard: 0.6, jag: 9, ink: INK, inkW: 3.2, rim, rimW: 6 });
  trim(P, [[502, 752], [640, 784], [794, 752]], 18, { clip: q });
  for (let i = 0; i < 6; i++) { const u = 505 + i * 54; P.line([[u, 730], [u + 14, 815]], [0, 3, 0], GOLD.deep, { clip: q }); }
  P.fill(ell(640, 782, 24, 28), { col: GOLD.lit, col2: GOLD.dark, grad: [640, 770, 640, 800], ink: INK, inkW: 3 });
  P.fill(ell(640, 782, 13, 17), { col: GEM.base, col2: GEM.dark, grad: [640, 778, 640, 795], ink: INK, inkW: 2 });
  glint(P, 634, 773, 13, glow);
  // the ring hangs on a chain from the sash and the keys swing on it
  const sw = 0.09 * Math.sin(t * 2.2);
  P.line([[566, 806], [556, 830], [548, 850]], [9, 9, 9], INK); P.line([[566, 806], [556, 830], [548, 850]], [5, 5, 5], GOLD.base);
  const ring = ell(544, 892, 44, 44, 0, 28).concat([[588, 892]]);
  for (let i = 0; i < 6; i++) { const a = 2.4 - i * 0.36 + sw * (1 + (i % 2)), x = 544 + 44 * Math.cos(a), y = 892 + 44 * Math.sin(a); key(P, { x: x - 10 * Math.sin(sw + (i - 2.5) * 0.19), y: y + 12, len: 92 + 34 * hash(i + 2), ang: (a - 1.57) * 0.75 + sw, kind: i, glow: 0.15 * glow }); }
  P.line(ring, [13, 13], INK); P.line(ring, [7.5, 7.5], GOLD.base); P.line(ring.slice(14, 25).map(([x, y]) => [x - 2, y - 2]), [0, 3, 0], GOLD.hi);
}

// ---- arms. A sleeve is a tight upper part, a wide bell that hangs from the forearm, a gold cuff and bangles ------------------------
function sleeve(P, { upper, fore, drape, rim, t, seed }) {
  if (drape) {
    const d = drape.map(([x, y, c], i) => [x + (y > 600 ? wave(t, i + seed, 7) : 0), y, c]);
    cloth(P, d, rim, { col2: ROBE.deep, grad: [d[0][0], d[0][1], d[0][0] - 40, d[0][1] + 360] });
    pattern(P, d, [Math.min(...d.map((p) => p[0])), Math.min(...d.map((p) => p[1])) + 40, Math.max(...d.map((p) => p[0])), Math.max(...d.map((p) => p[1]))], { gap: 100, ang: 0.15, size: 42 });
    folds(P, [[d[0], [(d[0][0] + d[4][0]) / 2, (d[0][1] + d[4][1]) / 2 + 30], d[4]], [d[1], [(d[1][0] + d[3][0]) / 2, (d[1][1] + d[3][1]) / 2], d[3]]].map((q) => q.map(([x, y]) => [x, y])), d, t);
    trim(P, d.slice(2, 6), 20);
  }
  for (const [spine, col] of [[upper, ROBE.base], [fore, ROBE.lit]]) {
    const q = limb(spine);
    cloth(P, q, rim, { col, col2: ROBE.dark, grad: [spine[0][0], spine[0][1], spine[2][0], spine[2][1] + 60] });
    if (rim) P.fill(q, { col, a1: 0, rim: ROBE.hi, rimW: 6, rimDir: [-0.95, -0.3] });
    pattern(P, q, [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))], { gap: 96, ang: 0.7, size: 36 });
    P.line([spine[0], [(spine[0][0] + spine[1][0]) / 2 + 14, (spine[0][1] + spine[1][1]) / 2], [spine[1][0] + 8, spine[1][1] - 6]].map(([x, y]) => [x, y]), [0, 6, 0], ROBE.deep, { clip: q });
  }
}
// the cuff at the wrist: a, the wrist; d, the direction from elbow to wrist
function cuff(P, [x, y], [ex, ey], w) {
  const dx = x - ex, dy = y - ey, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, at = (u, v) => [x + ux * u - uy * v, y + uy * u + ux * v];
  P.fill(sharp([at(-46, -w * 0.62), at(0, -w * 0.72), at(0, w * 0.72), at(-46, w * 0.62)]), { col: GOLD.base, col2: GOLD.deep, grad: [...at(-30, -w * 0.4), ...at(-20, w * 0.6)], hard: 0.8, ink: INK, inkW: 3, rim: GOLD.lit, rimW: 4, rimDir: [-0.8, -0.6] });
  P.line([at(-33, -w * 0.62), at(-28, 0), at(-33, w * 0.62)], [5, 5, 5], GOLD.deep);
  P.line([at(-14, -w * 0.66), at(-9, 0), at(-14, w * 0.66)], [6, 6, 6], GEM.base);
  P.line([at(-42, -w * 0.5), at(-39, -w * 0.1)], [0, 3, 0], GOLD.hi);
}

// the right arm of the screen: it lies along the thigh and the hand hangs over the knee
export function armRest(P, o = {}) {
  const { t = 0, rim = "#ffcf66", glow = 1 } = o;
  sleeve(P, { upper: [[818, 488, 106], [904, 574, 92], [944, 656, 86]], fore: [[944, 656, 84], [1000, 700, 76], [1062, 740, 70]], drape: [[920, 630], [1010, 690], [1046, 752], [1004, 812], [920, 880], [888, 828], [896, 768], [872, 718]], rim, t, seed: 3 });
  cuff(P, [1070, 748], [944, 656], 64);
  hand(P, { pose: "rest", x: 1068, y: 746, s: 0.9, ang: Math.PI - 0.55, mirror: true, glow, rim });
}
// the left arm: "snap" raises it beside the head; "ready" the same before the snap; "prop" puts the cheek on the fist, bored
export function armUp(P, o = {}) {
  const { t = 0, rim = "#ffcf66", glow = 1, arm = "snap" } = o;
  if (arm === "prop") {
    sleeve(P, { upper: [[462, 488, 108], [390, 590, 94], [368, 694, 90]], fore: [[368, 694, 90], [414, 562, 78], [472, 424, 68]], drape: [[334, 640], [408, 696], [420, 780], [390, 880], [310, 960], [300, 860], [268, 790], [316, 700]], rim, t, seed: 7 });
    cuff(P, [492, 400], [368, 694], 60);
    // the cheek leans on the backs of the fingers
    return hand(P, { pose: "rest", x: 490, y: 400, s: 0.98, ang: 1.46, mirror: true, glow, rim });
  }
  sleeve(P, { upper: [[462, 490, 110], [356, 556, 98], [248, 598, 94]], fore: [[248, 598, 96], [246, 520, 80], [262, 442, 74]], drape: [[262, 450], [322, 500], [330, 620], [296, 730], [228, 830], [130, 880], [176, 776], [184, 610]], rim, t, seed: 11 });
  cuff(P, [266, 426], [248, 598], 62);
  hand(P, { pose: arm, x: 266, y: 426, s: 1, ang: -0.08, glow, rim });
}

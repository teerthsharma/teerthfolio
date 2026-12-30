// Sealbus Sealburdor: the old headmaster as a grey seal, on seal-head.js's sheet (centre x 640, crown y 105). One held pose: the wand up by
// his cheek. sealburdor(P, o) is the whole bust, gleam() what is painted again after the light; o.wear grows the costume on the plain seal.
import { blade, INK } from "./instinct-seal.js";
import { cloth, face, FACE, sides } from "./parody-heads.js";
import { hash, turn } from "./seal-head.js";
import { mix } from "../painter.js";

const SILVER = ["#f6f4fc", "#c6cbe4", "#7d85b2", "#474e7e", "#ffffff"], SILVER2 = ["#d9dbee", "#a3aacd", "#646c9b", "#3a406c", "#eef0ff"];
export const PLUM_ROBE = ["#8a2f86", "#35103f"];
const PLUM = PLUM_ROBE, PLUMD = ["#5a1c62", "#1d0727"], GILT = ["#ffe9a0", "#b7771d"];
export const TIP = [318, 118];

export const lock = (P, b, o = {}) => blade(P, b, { pal: SILVER, ink: 3, wind: 0.35, z: 0, ...o });
const locks = (P, list, o = {}) => list.forEach((b, i) => lock(P, b, { ...o, i: i + (o.seed ?? 0) }));
// the robe's stars are starfish: five plump arms, a little bent, with a row of pale bumps down each
export function star(P, x, y, r, o = {}) {
  const at = (a, k) => { const b = a + (o.a ?? 0) - 1.5708 + 0.32 * k * k; return [x + r * k * Math.cos(b), y + r * k * Math.sin(b)]; };
  const q = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; q.push(at(a - 0.62, 0.42), at(a - 0.25, 0.74), at(a - 0.13, 1.02), at(a, 1.12), at(a + 0.13, 1.02), at(a + 0.25, 0.74)); }
  P.fill(q, { col: GILT[0], col2: "#d0701a", grad: [x - r, y - r, x + r, y + r], hard: 0.6, ink: "#4a1c08", inkW: Math.max(1.2, Math.min(3, r * 0.11)), wob: 0.2, z: o.z, clip: o.clip });
  if (r < 9) return;
  for (let i = 0; i < 5; i++) for (const [k, d] of [[0.34, 0.11], [0.62, 0.085], [0.88, 0.065]]) P.fill(oval(...at(i * 1.2566, k), r * d), { col: "#fff6cf", z: o.z, clip: o.clip, wob: 0 });
  P.fill(oval(x, y, r * 0.13), { col: "#c4581a", z: o.z, clip: o.clip, wob: 0 });
}
export const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// ---- hair behind the shoulders ---------------------------------------------------------------------------------------------------------
export function hairBack(P, o = {}) {
  const t = o.t ?? 0;
  P.fill([[520, 150], [486, 250], [450, 400], [408, 540], [382, 660], [470, 640], [560, 500], [720, 500], [810, 640], [898, 660], [872, 540], [830, 400], [794, 250], [760, 150], [640, 100]], { z: -30, col: SILVER2[2], col2: SILVER2[3], grad: [560, 200, 720, 640], hard: 0.4, ink: INK, inkW: 4, jag: 20, tex: 0.2 });
  for (const s of [-1, 1]) {
    const x = (d) => 640 + s * d;
    locks(P, [[[x(120), 170], [x(330), 560], 92, -38 * s], [[x(112), 190], [x(246), 690], 84, -30 * s], [[x(125), 150], [x(300), 392], 70, -46 * s], [[x(96), 240], [x(166), 660], 74, -8 * s], [[x(120), 160], [x(262), 270], 44, -30 * s]], { t, pal: SILVER2, z: -30, seed: s + 4 });
  }
}
// ---- the plum robe ---------------------------------------------------------------------------------------------------------------------
const ROBE = [[640, 420], [548, 392], [470, 430], [368, 470], [268, 530], [214, 640], [180, 900], [1100, 900], [1066, 640], [1012, 530], [912, 470], [810, 430], [732, 392]];
export function robe(P) {
  P.fill([[548, 340], [732, 340], [756, 470], [640, 560], [524, 470]], { col: "#77717c", col2: "#38323f", grad: [640, 500, 640, 380], ink: INK, inkW: 4 });
  cloth(P, ROBE, PLUM[0], PLUM[1], { hard: 0.7, tex: 0.25 });
  for (const m of sides) {
    // deep folds, then the wide collar with its gilt edge and the gilt band running down
    for (const q of [[[330, 540], [296, 640], [290, 900]], [[420, 500], [392, 620], [412, 900]], [[270, 600], [236, 720], [230, 900]]]) P.fill(m([...q, [q[2][0] + 46, 900], [q[1][0] + 26, q[1][1]]]), { col: PLUMD[1], a1: 0.85 });
    cloth(P, m([[546, 372], [476, 408], [446, 500], [520, 610], [604, 720], [622, 900], [552, 900], [536, 740], [444, 620], [388, 500], [430, 424]]), PLUMD[0], PLUMD[1], { inkW: 4 });
    const band = [[470, 414], [440, 500], [512, 606], [594, 718], [612, 900]];
    P.line(m(band), [15, 18, 18, 18, 18], GILT[1], { wob: 0.3 }); P.line(m(band), [6, 8, 8, 8, 8], GILT[0], { wob: 0.3 });
    for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(462, 590, u * u * 0.3 + u * 0.7), y = mix(440, 760, u); P.fill(m(oval(x - 30, y + 8, 4.5)), { col: GILT[0], ink: "#4a2408", inkW: 1 }); }
  }
  [[462, 578, 31, -0.3], [368, 662, 24, 0.5], [486, 712, 17, 1.1], [258, 640, 15, 0.2], [840, 548, 30, 0.35], [944, 644, 26, -0.5], [824, 696, 18, 0.9], [1010, 560, 13, 0.1], [300, 560, 8, 1], [894, 468, 11, 0.7]].forEach(([x, y, r, a]) => star(P, x, y, r, { a }));
  P.fill([[214, 742], [430, 764], [640, 770], [850, 764], [1066, 742], [1072, 796], [850, 820], [640, 826], [430, 820], [208, 796]], { col: "#c8912e", col2: "#5e340a", grad: [480, 750, 560, 830], hard: 0.6, ink: INK, inkW: 4 });
  P.line([[222, 756], [430, 778], [640, 784], [850, 778], [1058, 756]], [3, 4, 3], "#fff0b4");
  star(P, 640, 796, 40, { a: 0.15 });
}
// ---- beard: locks gathered by a gilt tie, then fanning again to the belt ---------------------------------------------------------------
export function beard(P, o = {}) {
  const t = o.t ?? 0, z = 16;
  P.fill([[520, 284], [580, 300], [640, 310], [700, 300], [760, 284], [786, 370], [756, 470], [694, 560], [668, 590], [612, 590], [586, 560], [524, 470], [494, 370]], { z, col: SILVER[1], col2: SILVER[2], grad: [590, 330, 730, 540], hard: 0.5, jag: 26, tex: 0.3, ink: INK, inkW: 4 });
  for (const s of [-1, 1]) {
    const x = (d) => 640 + s * d;
    locks(P, [[[x(128), 280], [x(150), 484], 64, -20 * s], [[x(118), 300], [x(92), 546], 74, -30 * s], [[x(92), 318], [x(30), 590], 82, -26 * s]], { t, z, pal: SILVER2, seed: 10 + s });
    locks(P, [[[x(96), 300], [x(56), 520], 66, -18 * s], [[x(56), 330], [x(12), 586], 80, -16 * s]], { t, z: z + 6, seed: 20 + s });
  }
  locks(P, [[[640, 322], [628, 588], 94, 14]], { t, z: z + 10, seed: 30 });
  for (const s of [-1, 1]) P.line([[640 + 66 * s, 372], [640 + 50 * s, 470], [640 + 12 * s, 556]], [0, 3, 0], SILVER[3], { z: z + 12 });
  locks(P, [[[622, 586], [566, 728], 60, -20], [[658, 586], [718, 718], 60, 20], [[636, 590], [626, 768], 70, 10], [[650, 590], [668, 744], 46, 8]], { t, z, seed: 40 });
  P.fill([[598, 568], [640, 578], [682, 568], [678, 598], [640, 610], [602, 598]], { z: z + 14, col: GILT[0], col2: GILT[1], grad: [600, 570, 680, 605], hard: 0.6, ink: INK, inkW: 3.4 });
  P.line([[606, 586], [640, 594], [676, 586]], [2, 3, 2], "#6b3d0c", { z: z + 14 });
}
// ---- the seal's muzzle, in front of the beard: two round whisker pads and a big wet nose ------------------------------------------------
function snout(P) {
  for (const m of sides) {
    P.fill(m([[642, 262], [616, 252], [590, 256], [570, 272], [566, 292], [578, 310], [602, 318], [628, 312], [642, 298]]), { z: 32, col: "#f1ebee", col2: "#a79fb0", grad: [596, 268, 606, 320], hard: 0.55, jag: 5, tex: 0.3, ink: INK, inkW: 3.6 });
    for (const [x, y] of [[592, 276], [608, 280], [584, 289], [600, 293], [616, 295], [592, 304], [608, 308]]) P.fill(m(oval(x, y, 2.5)), { z: 33, col: "#2a2030", wob: 0 });
  }
  const nose = [[640, 236], [662, 237], [673, 247], [665, 260], [648, 272], [640, 275], [632, 272], [615, 260], [607, 247], [618, 237]];
  P.fill(nose, { z: 40, col: "#2b2a36", col2: "#6c6e84", grad: [640, 256, 640, 238], hard: 0.65, ink: INK, inkW: 3.4, tex: 0.2 });
  for (const m of sides) P.fill(m([[616, 253, 1], [626, 250], [633, 257], [628, 263], [620, 260]]), { z: 40, col: "#08070b" });
  P.line([[622, 243], [634, 240], [650, 240]], [0, 5, 0], "#eef0ff", { z: 40, wob: 0 });
  P.line([[640, 275], [640, 290], [640, 300]], [3, 2.4, 2], INK, { z: 40 });
  for (const m of sides) P.line(m([[640, 298], [628, 309], [614, 310]]), [3, 2.6, 0], INK, { z: 36 });
}
// ---- moustache, whiskers ----------------------------------------------------------------------------------------------------------------
function moustache(P, o) {
  const t = o.t ?? 0;
  for (const s of [-1, 1]) {
    const x = (d) => 640 + s * d;
    locks(P, [[[x(40), 308], [x(104), 462], 48, -32 * s], [[x(56), 298], [x(166), 392], 38, -30 * s], [[x(14), 318], [x(52), 486], 38, -16 * s]], { t, z: 30, seed: 50 + s, ink: 3.4 });
  }
}
// ---- the seal's long pale whiskers, fanning past the cheeks and over the silver -----------------------------------------------------------
export function whiskers(P, o = {}) {
  const t = o.t ?? 0, k = o.k ?? 1;
  for (const m of sides) for (let i = 0; i < 5; i++) {
    const w = 3 * Math.sin(t * 3 + i * 1.3), x = 592 - 6 * i + (i % 2) * 8, y = 276 + 8 * i, X = (v) => x + (v - x) * k;
    const q = m([[x, y], [X(506 - 8 * i), y - 10 + 8 * i + w], [X(436 - 4 * i + 20 * (i === 4)), y + 8 + 17 * i + 2 * w], [X(392 + 12 * i), y + 46 + 23 * i + 2 * w]]);
    P.line(q, [8, 6, 3.6, 0], INK, { z: 42 }); P.line(q, [3.8, 2.8, 1.6, 0], "#ffffff", { z: 42 });
  }
}
// ---- the eyes: wide at the middle, the upper lid heavy and level, a very bright blue ring ----------------------------------------------
function eye(P, o) {
  const open = o.open ?? 0.8, [lx, ly] = o.look ?? [0, 0];
  for (const m of sides) {
    P.fill(m([[524, 186], [560, 172], [598, 178], [624, 198], [614, 224], [578, 230], [540, 220]]), { z: 12, col: "#453c56", a1: 0.7, soft: 6 });
    if (o.shut || open < 0.1) {
      P.line(m([[536, 204], [556, 214], [580, 217], [602, 212], [616, 204]]), [1.6, 5.4, 6.6, 5, 2], INK, { z: 15, wob: 0.2 });
      P.line(m([[544, 196], [572, 192], [606, 198]]), [0, 2.4, 0], INK, { z: 15, a1: 0.8 });
      continue;
    }
    const lid = 216 - 34 * open, q = m([[536, 204, 1], [550, lid + 6], [574, lid], [600, lid + 5], [618, 208, 1], [600, 219], [576, 222], [552, 216]]), c = m([[577, 0]])[0][0] + lx, y = 204 + ly;
    P.fill(q, { z: 14, col: "#f4f7ff", col2: "#8e96bd", grad: [c, y + 2, c, y - 16], hard: 0.6, ink: INK, inkW: 2.6, wob: 0.2 });
    const cl = { z: 14, clip: q, wob: 0 };
    P.fill(oval(c, y, 15, 16, 24), { ...cl, col: "#62dcff", col2: "#0a3fc4", grad: [c, y + 11, c, y - 10], ink: "#041a58", inkW: 3 });
    P.fill(oval(c, y, 5.2, 5.8), { ...cl, col: "#03102e" });
    P.fill(oval(c, y + 9, 8, 3.6), { ...cl, col: [0.9, 1.9, 2.2], soft: 2 });
    P.fill(oval(c - 6, y - 4.5, 4.2, 3.8), { ...cl, col: [1.7, 1.7, 1.8] });
    P.fill(oval(c + 6.5, y + 4, 1.8), { ...cl, col: [1.6, 1.7, 1.9] });
    P.line(m([[532, 208], [537, 203], [550, lid + 6], [574, lid], [600, lid + 5], [618, 208]]), [0, 4, 7.4, 8, 6, 2.4], INK, { z: 15, wob: 0.2 });
    P.line(m([[550, 218], [574, 227], [600, 222]]), [0, 2.2, 0], INK, { z: 15, a1: 0.85 });
  }
}
// ---- brows: long, silver, their tails drooping past the face ---------------------------------------------------------------------------
function brows(P) {
  for (const m of sides) {
    P.fill(m([[632, 188, 1], [612, 162], [582, 148], [544, 147], [506, 160], [452, 232, 1], [488, 206], [494, 232, 1], [516, 188], [544, 174], [554, 188, 1], [574, 171], [606, 180]]), { z: 22, col: SILVER[0], col2: SILVER[2], grad: [560, 156, 570, 186], hard: 0.6, jag: 10, ink: INK, inkW: 3 });
    for (let i = 0; i < 6; i++) P.line(m([[610 - 18 * i, 174 - 4 * Math.min(i, 3)], [593 - 20 * i, 164 - (i < 3 ? 2 * i : -3 * (i - 3))], [574 - 20 * i, 165 + 5 * i]]), [0, 2, 0], SILVER[3], { z: 22 });
  }
}
// ---- half-moon glasses, low on the muzzle: a dead straight thick bar over one deep semicircle ------------------------------------------
const LENS = [[533, 240, 1], ...Array.from({ length: 11 }, (_, i) => { const a = ((i + 1) / 12) * 3.14159; return [576 + 43 * Math.cos(a), 240 + 41 * Math.sin(a)]; }).reverse(), [619, 240, 1]].reverse();
export function glasses(P) {
  for (const m of sides) {
    const q = m(LENS), bar = m([[530, 240], [576, 240], [622, 240]]);
    P.fill(q, { z: 44, col: "#9fd4ff", a1: 0.17 });
    P.line([...q, q[0]], [8.4, 8.4, 8.4], "#3a1d06", { z: 44, wob: 0.1 }); P.line([...q, q[0]], [4.6, 4.6, 4.6], "#ffd262", { z: 44, wob: 0.1 });
    P.line(bar, [15, 15, 15], "#3a1d06", { z: 44, wob: 0 }); P.line(bar, [10, 10, 10], "#ffd262", { z: 44, wob: 0 });
    P.line(m([[533, 238], [520, 228], [506, 214]]), [5, 4, 3], "#3a1d06", { z: 24 }); P.line(m([[533, 238], [520, 228], [506, 214]]), [2.4, 2, 1.4], "#ffd262", { z: 24 });
  }
  P.line([[620, 238], [628, 224], [640, 221], [652, 224], [660, 238]], [5.4, 5.4, 5.4], "#3a1d06", { z: 46 }); P.line([[620, 238], [628, 224], [640, 221], [652, 224], [660, 238]], [2.6, 2.6, 2.6], "#ffd262", { z: 46 });
}
// ---- the tall soft hat, its crown slumped to one side, a tassel -------------------------------------------------------------------------
export function hat(P, o) {
  const t = o.t ?? 0, sway = 3 * Math.sin(t * 2.2);
  const crown = [[500, 170, 1], [512, 108], [532, 46], [566, -8], [622, -38], [700, -44], [772, -16], [828, 36], [866, 112, 1], [820, 82], [784, 52, 1], [766, 76], [774, 116], [780, 170, 1], [712, 140], [640, 130], [568, 140]];
  P.fill(crown, { z: 6, col: PLUM[0], col2: PLUM[1], grad: [556, 30, 740, 130], hard: 0.6, jag: 12, tex: 0.3, ink: INK, inkW: 5 });
  const c = { z: 6, clip: crown };
  P.fill([[706, -50], [690, 20], [724, 80], [712, 180], [900, 180], [900, -50]], { ...c, col: PLUMD[1], a1: 0.8 });
  P.fill([[774, 46], [800, 60], [874, 118], [834, 40], [790, 30]], { ...c, col: PLUMD[1] });
  for (const q of [[[560, 70], [640, 44], [720, 60], [784, 50]], [[540, 108], [600, 90], [660, 98]], [[640, -6], [712, -10], [770, 20]]]) { P.line(q, [0, 7, 4, 0], "#1d0727", c); P.line(q.map(([x, y]) => [x, y - 8]), [0, 4, 0], "#b552ab", c); }
  [[566, 80, 17], [628, 22, 21], [704, 62, 13], [662, -20, 9], [748, 8, 15], [584, 36, 6], [724, 108, 9], [820, 66, 9]].forEach(([x, y, r], i) => star(P, x, y, r, { z: 6, a: hash(i + 30) * 2 }));
  const band = [[499, 172, 1], [502, 146], [566, 112], [640, 102], [714, 112], [778, 146], [782, 172, 1], [712, 140], [640, 130], [568, 140]];
  P.fill(band, { z: 8, col: "#d8a237", col2: "#6a3b0c", grad: [560, 110, 730, 165], hard: 0.6, ink: INK, inkW: 4 });
  P.line([[506, 152], [568, 122], [640, 112], [712, 122], [774, 152]], [1.6, 3, 1.6], "#fff0b4", { z: 8 });
  for (let i = -5; i <= 5; i++) { const x = 640 + i * 24, y = 120 + i * i * 1.45; P.fill([[x, y - 8, 1], [x + 7, y, 1], [x, y + 8, 1], [x - 7, y, 1]], { z: 8, col: i % 2 ? "#5a1c62" : "#ffe9a0", ink: INK, inkW: 1.6 }); }
  // the soft fold, its underside a second plum, clear of the dark behind
  const flap = [[742, -26, 1], [794, -2], [838, 46], [872, 118, 1], [838, 100], [806, 62, 1], [790, 96], [776, 56], [762, 14]];
  P.fill(flap, { z: 9, col: "#d066bd", col2: "#8a2f86", grad: [800, 20, 830, 110], hard: 0.6, ink: INK, inkW: 6 });
  P.line([[746, -22], [796, 0], [838, 48], [868, 110]], [0, 5, 6, 2], "#ffc4f0", { z: 9, wob: 0 });
  P.line([[786, 34], [806, 66], [832, 88]], [0, 6, 0], "#4a1658", { z: 9 });
  // tassel from the slumped tip
  const cord = [[870, 116], [894 + sway, 142], [890 + sway * 2, 170]];
  P.line(cord, [13, 12, 12], INK, { z: 10 }); P.line(cord, [7, 6, 6], GILT[0], { z: 10 });
  P.fill(oval(883 + sway * 2, 174, 12, 13), { z: 10, col: INK });
  P.fill(oval(883 + sway * 2, 174, 9, 10), { z: 10, col: GILT[0], col2: GILT[1], grad: [876, 166, 892, 184], ink: INK, inkW: 3 });
  for (let i = -4; i <= 4; i++) P.line([[883 + sway * 2 + i * 1.6, 182], [884 + sway * 2 + i * 3.4, 210], [884 + sway * 3 + i * 4.6, 236 - Math.abs(i) * 3]], [4, 3.4, 0], i % 2 ? GILT[1] : GILT[0], { z: 10 });
}
// ---- the head. o.wear: { hair, beard, hat, glasses } each 0..1, how far that piece has arrived on the plain seal -------------------------
const BARE = { hair: 1, beard: 1, hat: 1, glasses: 1 };
const grow = (P, k, y, draw) => { if (k > 0.01) P.with((x, q) => [640 + (x - 640) * (0.35 + 0.65 * k), y + (q - y) * k, 1], draw); };
const drop = (P, k, h, draw) => { if (k > 0.01) P.with((x, y) => [x, y - h * (1 - k)], draw); };
export function head(P, o = {}) {
  const t = o.t ?? 0, open = o.open ?? 0.8, shut = o.shut ?? open < 0.1, w = { ...BARE, ...o.wear };
  P.with(turn(o), () => {
    face(P, { t, shadow: "#2a1f4a", pal: { fur: "#8d8891", dark: "#5f5a68", light: "#bab3bd", pale: "#ded7de" } });
    // the brim's shadow. While the costume arrives it waits for the hat and keeps to the face
    if (w.hat > (o.wear ? 0.99 : 0.6)) P.fill([[490, 120], [790, 120], [790, 196], [712, 170], [640, 164], [568, 170], [490, 196]], { z: 14, col: "#241a3a", a1: 0.62, soft: 5, clip: o.wear ? FACE : undefined });
    if (w.hair > 0.5) brows(P, o);
    eye(P, { ...o, open, shut });
    grow(P, w.beard, 284, () => { beard(P, o); moustache(P, o); });
    snout(P);
    // the locks that fall from under the hat, clear of the eyes
    if (w.hair > 0.01) P.with((x, y) => [x, 150 + (y - 150) * w.hair, 1], () => { for (const s of [-1, 1]) {
      const x = (d) => 640 + s * d;
      locks(P, [[[x(126), 150], [x(240), 420], 60, -40 * s], [[x(134), 180], [x(172), 530], 50, -20 * s], [[x(122), 146], [x(156), 372], 44, -16 * s]], { t, z: 4, seed: 60 + s, rim: undefined });
    } });
    whiskers(P, { t, k: 0.6 + 0.4 * w.beard });
    drop(P, w.hat, 420, () => P.with((x, y) => [x, y < 170 ? 170 + (y - 170) * (o.tall ?? 1) : y], () => hat(P, o)));
    drop(P, w.glasses, 70, () => glasses(P));
  });
}
// what is painted again after the lighting: the eyes' light, a glint on each lens, hard lights on the far locks and the far side's starfish
const FAR = [[872, 540, 15, 0.2], [930, 588, 19, -0.4], [1012, 640, 16, 0.6], [884, 668, 13, 1], [968, 712, 18, 0.1], [846, 600, 10, 0.8]];
export function gleam(P, o = {}) {
  const t = o.t ?? 0, open = o.open ?? 0.8, w = { ...BARE, ...o.wear };
  if (w.beard > 0.95) for (const [x, y, r, a] of FAR) star(P, x, y, r, { a });
  P.with(turn(o), () => {
    if (w.hair > 0.95) for (const q of [[[772, 190], [810, 300], [820, 420]], [[790, 250], [842, 340], [866, 410]], [[738, 330], [752, 420], [738, 520]], [[716, 380], [700, 470], [668, 556]]]) P.line(q, [0, 11, 0], "#eef6ff", { z: 6, wob: 0, a1: 0.75 });
    // the soft fold's second plum and the cord's gold, which the dark would swallow
    if (w.hat > 0.95) {
      P.line([[746, -22], [796, 0], [838, 48], [868, 110]], [0, 7, 8, 3], "#e27fd2", { z: 9, wob: 0 });
      P.line([[788, 92], [806, 64], [836, 96], [866, 116]], [0, 5, 5, 0], "#c255ae", { z: 9, wob: 0 });
      P.line([[870, 116], [894, 142], [890, 170]], [4, 5, 5], GILT[0], { z: 10, wob: 0 });
    }
    for (const s of [-1, 1]) {
      const x = 640 + s * 64;
      if (!o.shut && open > 0.1) {
        P.fill(oval(x, 205, 24, 13), { z: 14, col: [0.02, 0.2, 0.55], add: 1, soft: 18, wob: 0 });
        P.line([[x - 9, 210], [x, 214], [x + 9, 210]], [0, 4, 0], [0.7, 1.9, 2.4], { z: 15, wob: 0 });
        const k = 1.1 + 0.25 * Math.sin(t * 5 + s), a = x - 6 + (o.look?.[0] ?? 0), b = 200;
        P.fill([[a - 9 * k, b, 1], [a - 1.6, b - 1.6], [a, b - 9 * k, 1], [a + 1.6, b - 1.6], [a + 9 * k, b, 1], [a + 1.6, b + 1.6], [a, b + 9 * k, 1], [a - 1.6, b + 1.6]], { z: 15, col: [1.9, 2.1, 2.3], wob: 0 });
      }
      if (w.glasses > 0.95) P.fill([[x - 30, 250, 1], [x - 15, 249, 1], [x - 29, 270, 1], [x - 35, 265, 1]], { z: 44, col: [2.2, 2.3, 2.4], wob: 0 });
    }
  });
}
// ---- the flipper and the thin knotted wand ----------------------------------------------------------------------------------------------
const along = (u) => [mix(424, TIP[0], u), mix(566, TIP[1], u)];
export function wand(P) {
  cloth(P, [[180, 900], [196, 700], [268, 560], [346, 500], [446, 496], [452, 548], [404, 640], [430, 900]], PLUM[0], PLUM[1], { hard: 0.7 });
  for (const q of [[[260, 620], [330, 590], [404, 620]], [[226, 700], [306, 664], [388, 690]], [[300, 560], [356, 546], [430, 566]]]) P.line(q, [0, 9, 0], PLUMD[1]);
  P.line([[342, 502], [392, 488], [450, 500]], [18, 22, 18], GILT[1]); P.line([[342, 500], [392, 486], [450, 498]], [7, 9, 7], GILT[0]);
  star(P, 296, 640, 12); star(P, 356, 700, 8); star(P, 250, 740, 14);
  // the wand: pommel, three knots like berries, then thinner and thinner
  const shaft = Array.from({ length: 9 }, (_, i) => along(i / 8));
  P.line(shaft, [19, 16, 15, 12, 10, 9, 7, 6, 3.4], INK); P.line(shaft, [12, 10, 9, 7, 5.6, 5, 4, 3, 1.6], "#c9a06a"); P.line(shaft.map(([x, y]) => [x + 2.4, y]), [4, 3, 3, 2, 2, 1.6, 1.4, 1, 0], "#5b3718");
  for (const [u, r] of [[0, 15], [0.34, 13], [0.56, 11], [0.73, 8]]) { const [x, y] = along(u); for (const [dx, dy, k] of [[-0.45, 0.2, 0.75], [0.4, -0.15, 0.8], [0, 0, 1]]) P.fill(oval(x + dx * r, y + dy * r, r * k * 0.82), { col: "#d9b47c", col2: "#5b3718", grad: [x - r * 0.5, y - r * 0.5, x + r * 0.7, y + r * 0.7], hard: 0.65, ink: INK, inkW: 3 }); }
  paw(P);
}
// one clean grey flipper closed round the wand: four round webbed tips, and a pale rim that parts it from the beard
export function paw(P) {
  const q = [[352, 556], [332, 500], [340, 446], [368, 410], [404, 398], [438, 404], [450, 422], [430, 436, 1], [458, 440], [468, 460], [436, 468, 1], [462, 474], [468, 496], [434, 500, 1], [454, 508], [452, 530], [426, 534], [392, 556]];
  P.line([[408, 394], [448, 406], [462, 436], [478, 458], [478, 498], [462, 534], [430, 546]], [0, 8, 9, 9, 9, 7, 0], "#eef2ff", { wob: 0.2 });
  P.fill(q, { col: "#bcb6c2", col2: "#665f74", grad: [368, 430, 440, 540], hard: 0.6, ink: INK, inkW: 6, wob: 0.3 });
  for (const [x, y] of [[430, 436], [436, 468], [434, 500]]) P.line([[x, y], [x - 30, y + 3], [x - 54, y + 12]], [6, 4, 0], INK);
  for (const [x, y] of [[424, 414], [444, 452], [444, 484], [436, 518]]) P.line([[x - 18, y - 2], [x, y - 3], [x + 10, y + 3]], [0, 4, 0], "#e6e1ea");
  P.line([[350, 510], [356, 462], [380, 428]], [0, 5, 0], "#e6e1ea");
}
// the point of the wand: the light itself, with fine threads winding off it
export function spark(P, o = {}) {
  const t = o.t ?? 0, k = o.glow ?? 1, [x, y] = TIP;
  P.fill(oval(x, y, 90 * k), { col: [0.7, 0.36, 0.08], add: 1, soft: 90 * k, wob: 0 });
  P.fill(oval(x, y, 30 * k), { col: [1.3, 0.8, 0.22], add: 1, soft: 30 * k, wob: 0 });
  for (let i = 0; i < 4; i++) {
    const q = Array.from({ length: 26 }, (_, j) => { const u = j / 25, a = u * (5.5 + i) - t * (2 + i * 0.4) + i * 1.7, r = u * (58 + 24 * i); return [x + r * Math.cos(a) + u * u * (i - 1.3) * 60, y + r * Math.sin(a) * 0.5 - u * u * (26 + 24 * i)]; });
    P.line(q, [3.4, 2.4, 0], [2.2, 1.6, 0.7], { add: 0.6, wob: 0 });
    P.line(q, [13, 9, 0], [0.5, 0.26, 0.05], { add: 1, soft: 7, wob: 0 });
  }
  for (const [a, L] of [[0, 120], [1.5708, 92], [0.7854, 46], [2.3562, 46]]) { const c = Math.cos(a) * L * k, s = Math.sin(a) * L * k; P.line([[x - c, y - s], [x, y], [x + c, y + s]], [0, 5.5, 0], [2.6, 2.2, 1.3], { wob: 0, add: 0.5 }); }
  P.fill(oval(x, y, 9 * k), { col: [3.2, 3, 2.4], soft: 4, wob: 0 });
}
// seen from below: what is low on the sheet comes nearer and wider, the hat leans away. For P.with, round body, gleam and spark alike
export const below = (k = 0.2) => (x, y) => { const u = Math.max(-0.7, Math.min(1.1, (y - 250) / 520)); return [640 + (x - 640) * (1 + k * u), y + k * 70 * u * u]; };
// the held pose
export function sealburdor(P, o = {}) {
  P.with(turn({ yaw: (o.yaw ?? 0) * 0.5, roll: (o.roll ?? 0) * 0.5 }), () => hairBack(P, o));
  P.with((x, y) => [x + 34 * (o.yaw ?? 0), y], () => robe(P, o));
  head(P, o);
  if (o.wand !== false) wand(P, o);
}


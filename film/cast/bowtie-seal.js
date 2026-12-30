// The bow-tie seal: a round pup in big glasses, dark hair with one cowlick, blue blazer, white shirt, red bow tie.
// bowtie(P, o): o = { t, yaw, pitch, roll, open, flash: [left, right] 0 clear .. 1 white, slide, pose }. gaze(P, o): brows, eyes, glasses alone.
import { blade } from "./instinct-seal.js";
import { flip, turn } from "./seal-head.js";

const INK = "#0d0818", sides = [(p) => p, flip];
const WARM = "#ffbe6a", COOL = "#8fcaff", NIGHT = "#130c38";
const both = (half) => [...half, ...flip(half.slice(1, -1)).reverse()];
const HAIR = "#3b2d42", SHADE = "#1b1326", GLEAM = "#a9aee6";
export const ring = (x, y, rx, ry = rx, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const HEAD = both([[640, 106], [574, 114], [528, 146], [504, 190], [492, 238], [466, 296], [462, 334], [488, 368], [556, 392], [640, 398]]);

// [root, tip, width at the root, bow]: the cowlick first, so that the crown's locks grow over its root
const COWLICK = [[686, 116], [500, 26], 66, 34];
const LOCKS = [
  [[566, 140], [474, 264], 62, 22], [[714, 140], [806, 264], 62, -22], [[612, 102], [448, 182], 84, 26], [[668, 102], [834, 178], 84, -26],
  [[604, 94], [520, 198], 72, 20], [[676, 92], [766, 188], 68, -18], [[636, 84], [590, 190], 58, 12], [[650, 84], [704, 200], 68, -14],
];
const PAL = ["#4b3955", HAIR, SHADE, "#110b19", "#4b3955"];
// in a lock's own frame: a lit edge that parts it from its neighbours, and on three locks one hard highlight
function sheen(P, [root, tip, w, bow], z, hard) {
  const dx = tip[0] - root[0], dy = tip[1] - root[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, s = nx * 0.5 + ny * 0.86 > 0 ? -1 : 1;
  const at = (u, v) => { const k = v * s * w * 0.5 + bow * Math.sin(Math.PI * u); return [root[0] + dx * u + nx * k, root[1] + dy * u + ny * k, 1]; };
  P.line([at(0.3, 0.68), at(0.62, 0.46), at(0.92, 0.1)], [0, 3, 0], "#8f7aa8", { z });
  if (hard) P.fill([at(0.22, 0.56), at(0.44, 0.64), at(0.66, 0.3), at(0.5, 0.22), at(0.46, -0.16), at(0.38, 0.2), at(0.27, 0.02)], { z: z + 0.05, col: GLEAM, wob: 0 });
}

function hairBack(P) {
  P.fill([[640, 80], [570, 86], [520, 122], [496, 184], [494, 250], [486, 290, 1], [534, 262], [640, 220], [746, 262], [794, 290, 1], [786, 250], [784, 184], [760, 122], [710, 86]], { z: -30, col: SHADE, ink: INK, inkW: 5 });
}

function hairFront(P, t) {
  const o = { t, wind: 0.5, pal: PAL, ink: 6 };
  blade(P, COWLICK, { ...o, z: 20, i: 40 });
  sheen(P, COWLICK, 20.1, false);
  P.fill([[640, 78], [574, 84], [524, 114], [500, 162], [570, 128], [640, 116], [712, 128], [780, 162], [758, 114], [708, 84]], { z: 20, col: HAIR, ink: "#050208", inkW: 4 });
  LOCKS.forEach((b, i) => {
    blade(P, b, { ...o, z: 21 + i * 0.4, i });
    sheen(P, b, 21.2 + i * 0.4, i === 2 || i === 4 || i === 7);
  });
  P.line([[466, 194], [528, 138], [598, 106]], [0, 6, 0], WARM, { z: 25 });
  P.line([[688, 104], [756, 134], [814, 184]], [0, 6, 0], COOL, { z: 25 });
}

function eye(P, side, open) {
  const s = side ? -1 : 1, x = side ? 708 : 572, y = 236, m = (p) => p.map(([a, b, c]) => [x + s * a, y + b, c]);
  if (open < 0.08) {
    P.line(m([[-34, 6], [-4, 9], [34, 12]]), [3, 11, 4], INK, { z: 15, wob: 0.2 });
    return;
  }
  const lid = 9 - 24 * open, shape = m([[-36, lid - 8, 1], [36, lid + 9, 1], [31, 20], [8, 30], [-22, 25]]);
  const cl = { z: 14, clip: shape, wob: 0 };
  P.fill(shape, { z: 14, col: "#e8e3f0", col2: "#8f88ac", grad: [x, y + 22, x, y - 8], hard: 0.6, ink: INK, inkW: 3 });
  P.fill(ring(x + s, y + 1, 21, 22), { ...cl, col: "#2e62cc", col2: "#080a22", grad: [x, y + 19, x, y - 6], hard: 0.45, ink: INK, inkW: 4 });
  P.fill(ring(x + s, y - 1, 9, 11), { ...cl, col: "#05030c" });
  P.fill(ring(x - 7, y - 1, 4.5, 4.5), { ...cl, col: [2, 1.95, 1.85] });
  P.line(m([[-43, lid - 11], [0, lid], [42, lid + 11]]), [6, 17, 11], INK, { z: 15, wob: 0.2 });
}

function snout(P) {
  P.fill([[558, 346], [600, 364], [640, 358], [680, 364], [722, 346], [702, 388], [640, 402], [578, 388]], { z: 24, col: NIGHT, a1: 0.5, soft: 6, clip: HEAD });
  P.fill([[590, 350], [640, 362], [690, 350], [674, 380], [640, 388], [606, 380]], { z: 26, col: "#e9d9cc", col2: "#8a7a9c", grad: [600, 380, 690, 356], hard: 0.6, soft: 3 });
  for (const [i, m] of sides.entries()) {
    const pad = m([[640, 298], [610, 290], [580, 298], [564, 320], [570, 344], [592, 358], [622, 356], [641, 340]]);
    P.fill(pad, { z: 30, col: i ? "#e3d8dc" : "#fff6e6", col2: i ? "#77699a" : "#f0c8a2", grad: i ? [660, 300, 724, 350] : [610, 300, 576, 356], hard: 0.6, ink: INK, inkW: 3.8, tex: 0.15 });
    for (const [a, b] of [[596, 312], [582, 324], [600, 328], [591, 340], [612, 340], [615, 318]]) P.fill(ring(m([[a, b]])[0][0], b, 3), { z: 31, col: "#3a2540", wob: 0 });
  }
  const nose = [[640, 282], [665, 283], [676, 295], [664, 308], [640, 318], [616, 308], [604, 295], [615, 283]];
  P.fill(nose, { z: 40, col: "#241c30", col2: "#66546a", grad: [640, 288, 640, 318], hard: 0.6, ink: INK, inkW: 3.6 });
  P.line([[617, 291], [630, 286], [648, 286]], [0, 5, 0], "#e8eeff", { z: 41 });
  P.line([[640, 318], [640, 342]], [3.6, 3.6], INK, { z: 41 });
  P.line([[602, 371], [636, 370], [668, 367], [684, 359]], [0, 6.5, 6, 1], INK, { z: 41, wob: 0.2 });
}
const whiskers = (P, t) => { for (const [i, m] of sides.entries()) for (let k = 0; k < 3; k++) { const y = 312 + 12 * k, w = 4 * Math.sin(t * 2.6 + k + i * 2); P.line(m([[590 - 5 * k, y], [524, y - 8 + 9 * k], [462 - 8 * k, y + 4 + 20 * k + w], [440 - 4 * k, y + 30 + 26 * k + w]]), [3.6, 3, 1.8, 0], i ? "#c4d2ff" : "#fff0d4", { z: 52 }); } };

export const lensAt = (cx, cy, rx = 77, ry = 59) => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.2832, c = Math.cos(a), s = Math.sin(a), q = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return [cx + rx * q(c), cy + ry * q(s)]; });
function glasses(P, { flash, slide }) {
  const y = 232 + 20 * slide;
  for (const [i, x] of [556, 724].entries()) {
    const g = lensAt(x, y), f = flash[i];
    P.fill(g, { z: 46, col: "#9fe0ff", a1: 0.09 });
    if (f > 0) P.fill(g, { z: 47, col: [1.08, 1.1, 1.14], a1: Math.min(1, f), wob: 0 });
    else P.line([[x - 52, y + 8], [x - 40, y - 34], [x - 6, y - 48]], [0, 8, 0], [1.3, 1.45, 1.7], { z: 48, clip: g, a1: 0.8 });
    P.line([...g, g[0], g[1]], [13, 13], "#10091c", { z: 50 });
    const arc = (a0, a1) => g.slice(a0, a1);
    P.line(arc(14, 27), [0, 3.4, 3.4, 0], WARM, { z: 51, a1: i ? 0.5 : 1 });
    P.line(arc(30, 39), [0, 3.4, 3.4, 0], COOL, { z: 51 });
  }
  P.line([[630, y - 14], [640, y - 22], [650, y - 14]], [10, 10, 10], "#10091c", { z: 50 });
  for (const m of sides) P.line(m([[481, y - 16], [468, y - 28], [462, y - 16]]), [12, 9, 6], "#10091c", { z: 49 });
  const g = 44 * flash[1];
  if (g > 1) { const x = 786, gy = y - 46; P.fill([[x, gy - g * 1.5, 1], [x + 5, gy - 5], [x + g * 1.5, gy, 1], [x + 5, gy + 5], [x, gy + g * 1.5, 1], [x - 5, gy + 5], [x - g * 1.5, gy, 1], [x - 5, gy - 5]], { z: 56, col: [1.9, 1.95, 2.1], wob: 0 }); }
}

// dark brows close above the rims, lower at the nose; drawn over the hair
function brows(P) {
  for (const m of sides) P.fill(m([[510, 153, 1], [566, 158], [626, 179, 1], [616, 194, 1], [568, 176], [532, 167]]), { z: 27, col: "#0c0712", ink: "#6c628e", inkW: 1.8, wob: 0.2 });
}

function face(P, o) {
  const { open } = o;
  // fur standing off the cheek edge, roots hidden under the head
  for (const [s, m] of sides.entries()) for (let i = 0; i < 22; i++) {
    const v = i / 21, y = 236 + 148 * v, x = v < 0.45 ? 494 - 30 * (v / 0.45) : v < 0.66 ? 464 : 464 + 68 * ((v - 0.66) / 0.34) ** 1.4, r = ((i * 7 + s * 3) % 5) / 5;
    const q = m([[x + 14, y - 10], [x - 6, y + 1], [x - 18 - 8 * r, y + 13 + 8 * r]]);
    P.line(q, [17, 11, 0], INK, { z: -4 });
    P.line(q, [12, 7, 0], s ? "#8c84ae" : i % 3 ? "#e9dccd" : "#c9bfca", { z: -4 });
  }
  P.fill(HEAD, { col: "#bdb6ca", col2: "#665e8a", grad: [560, 340, 720, 130], hard: 0.45, tex: 0.3, ink: INK, inkW: 5 });
  const on = { clip: HEAD };
  for (const m of sides) P.fill(m([[520, 250], [556, 214], [606, 220], [636, 262], [640, 300], [580, 300], [528, 318]]), { ...on, z: 8, col: "#cfc6d2", a1: 0.75, soft: 10 });
  for (const [x, y, rx, ry] of [[500, 304, 10, 8], [516, 338, 7, 5], [548, 366, 9, 6], [504, 270, 5, 4], [758, 302, 9, 7], [740, 340, 8, 6], [760, 268, 5, 4]]) P.fill(ring(x, y, rx, ry), { ...on, z: 9, col: "#4a4266", a1: 0.65, soft: 1.5 });
  P.fill([[480, 100], [800, 100], [800, 204], [724, 192], [668, 206], [600, 196], [540, 208], [480, 214]], { ...on, z: 9, col: NIGHT, a1: 0.5, soft: 2 });
  P.fill([[716, 100], [702, 214], [680, 268], [712, 304], [718, 346], [676, 378], [622, 420], [840, 420], [840, 100]], { ...on, z: 10, col: NIGHT, a1: 0.68, soft: 3, wob: 0 });
  P.line([[494, 250], [470, 298], [466, 334], [490, 364], [556, 390], [630, 396]], [0, 13, 15, 13, 8, 0], WARM, { z: 12, ...on });
  P.line([[780, 230], [806, 296], [814, 334], [790, 364], [730, 390]], [0, 9, 9, 7, 0], COOL, { z: 12, ...on });
  P.fill([[490, 344], [530, 366], [580, 370], [610, 394], [556, 390], [502, 368]], { ...on, z: 12, col: "#ffd9a0", a1: 0.5, soft: 5 });
  for (const side of [0, 1]) eye(P, side, open);
  for (const m of sides) P.fill(m([[520, 176, 1], [620, 196, 1], [620, 224, 1], [604, 228], [566, 214], [526, 208, 1]]), { ...on, z: 15, col: "#221a44", a1: 0.55, wob: 0 });
  // short strokes of fur along the cheek, lit side pale, far side dark
  for (const [s, m] of sides.entries()) for (let i = 0; i < 16; i++) {
    const x = 484 + 62 * ((i * 0.618) % 1), y = 278 + 92 * ((i * 0.383 + 0.1) % 1);
    P.line(m([[x + 9, y - 6], [x, y], [x - 8, y + 9]]), [0, 3, 0], s ? "#3a3260" : "#8a7f9c", { z: 13, ...on });
  }
  snout(P);
}

const blazer = (P, q, o = {}) => P.fill(q, { col: "#213276", col2: "#090d28", grad: [430, 700, 700, 420], hard: 0.55, jag: 6, tex: 0.14, ink: INK, inkW: 5, ...o });
function body(P) {
  const hull = both([[640, 384], [560, 392], [486, 428], [412, 478], [362, 562], [336, 668], [346, 764], [414, 822], [530, 842], [640, 846]]);
  blazer(P, hull, { z: -20 });
  P.fill([[694, 380], [960, 380], [960, 840], [660, 840], [712, 620], [670, 470]], { z: -20, clip: hull, col: NIGHT, a1: 0.5, wob: 0 });
  P.line([[540, 402], [430, 470], [368, 566], [346, 680], [362, 772]], [0, 13, 15, 12, 0], WARM, { z: -19, clip: hull });
  P.line([[756, 408], [860, 478], [916, 566], [940, 690], [950, 800]], [0, 10, 11, 9, 0], COOL, { z: -19, clip: hull });
  const shirt = [[566, 372], [714, 372], [704, 500], [640, 660], [576, 500]];
  P.fill(shirt, { z: -16, col: "#fffaf0", col2: "#b9b4e0", grad: [590, 480, 700, 430], hard: 0.6, ink: INK, inkW: 4 });
  P.fill([[660, 380], [730, 380], [720, 520], [640, 660], [672, 500]], { z: -16, clip: shirt, col: "#2a2262", a1: 0.55, wob: 0 });
  P.line([[640, 500], [640, 640]], [3, 3], "#6c67a0", { z: -15 });
  for (const [i, m] of sides.entries()) {
    const lapel = m([[568, 392, 1], [496, 438], [420, 500, 1], [488, 522, 1], [436, 552, 1], [520, 616], [638, 700, 1], [586, 566], [562, 462]]);
    P.fill(lapel, { z: -12, col: i ? "#233478" : "#38509e", ink: INK, inkW: 6, wob: 0.3 });
    P.fill(m([[566, 404, 1], [546, 476], [580, 580], [638, 696, 1], [556, 610], [524, 540]]), { z: -12, clip: lapel, col: i ? "#121a48" : "#1e2d6e", wob: 0.3 });
    P.line(m([[552, 404], [500, 446], [440, 498]]), [0, 4.5, 2], i ? COOL : "#ffd9a0", { z: -11 });
    P.line(m([[432, 556], [470, 590], [560, 660]]), [2, 4, 0], i ? COOL : "#ffd9a0", { z: -11, a1: 0.8 });
    P.fill(m([[584, 366, 1], [642, 402, 1], [606, 436, 1], [562, 392, 1]]), { z: -6, col: i ? "#c8c4ea" : "#fffdf4", col2: i ? "#77709f" : "#d8d0ea", grad: [590, 370, 620, 436], hard: 0.6, ink: INK, inkW: 4 });
  }
}

function bow(P, t) {
  const y = 434, sway = 2 * Math.sin(t * 2.4);
  for (const [i, m] of sides.entries()) {
    const tail = m([[622, y + 14], [592, y + 108, 1], [622, y + 92, 1], [640, y + 120, 1], [648, y + 16]]);
    P.fill(tail, { z: 53, col: i ? "#8a0a2c" : "#d8182e", col2: "#5a0626", grad: [600, y + 20, 640, y + 110], hard: 0.6, ink: INK, inkW: 4.5 });
    const wing = m([[628, y - 20, 1], [576, y - 46], [500, y - 64 + sway, 1], [478, y - 14], [492, y + 48 - sway, 1], [568, y + 40], [628, y + 22, 1]]);
    P.fill(wing, { z: 54, col: i ? "#c01030" : "#ff4a38", col2: i ? "#50042c" : "#c60c2c", grad: m([[520, y - 30]])[0].concat(m([[600, y + 40]])[0]), hard: 0.65, ink: INK, inkW: 5.5 });
    for (const l of [[[624, y - 8], [580, y - 20], [528, y - 36]], [[624, y + 10], [582, y + 18], [534, y + 30]]]) P.line(m(l), [6, 5, 0], "#4a0322", { z: 54 });
    P.line(m([[498, y - 52], [540, y - 46], [590, y - 32]]), [0, 9, 0], i ? "#ff6a7a" : "#ffb08a", { z: 54, clip: wing });
  }
  P.fill([[660, y - 70], [820, y - 70], [820, y + 130], [642, y + 130], [668, y]], { z: 55, clip: [[628, y - 22], [700, y - 56], [786, y - 66], [804, y - 14], [788, y + 52], [700, y + 40], [650, y + 24], [650, y + 122], [628, y + 92]], col: NIGHT, a1: 0.45, wob: 0 });
  P.line([[492, y - 4], [488, y + 24], [500, y + 40]], [0, 8, 0], WARM, { z: 55 });
  P.line([[786, y - 50], [796, y - 16], [786, y + 36]], [0, 7, 0], COOL, { z: 55 });
  const knot = [[614, y - 30], [666, y - 30], [676, y - 2], [664, y + 30], [616, y + 30], [604, y - 2]];
  P.fill(knot, { z: 56, col: "#ff4234", col2: "#8c0828", grad: [620, y - 20, 664, y + 28], hard: 0.65, ink: INK, inkW: 5 });
  P.line([[620, y - 18], [634, y - 22], [648, y - 20]], [0, 7, 0], "#ffc0a0", { z: 57 });
}

// a short thick arm from the shoulder, the flipper's point on the right rim
function flipper(P, { slide }) {
  P.with((x, y) => [x, y + 18 * slide * Math.max(0, 1 - (y - 260) / 240)], () => {
    const paw = [[790, 262, 1], [830, 268], [884, 312], [930, 386], [952, 470], [842, 514], [826, 434], [806, 362], [782, 300]];
    P.fill(paw, { z: 58, col: "#bdb6ca", col2: "#3a3260", grad: [812, 360, 930, 430], hard: 0.65, jag: 5, tex: 0.25, ink: INK, inkW: 6 });
    for (const l of [[[800, 282], [826, 312], [838, 344]], [[828, 280], [858, 308], [874, 342]]]) P.line(l, [5, 3, 0], INK, { z: 59 });
    P.line([[842, 500], [826, 424], [804, 350], [786, 298]], [0, 10, 9, 0], WARM, { z: 59 });
    P.line([[838, 282], [892, 330], [928, 392], [946, 460]], [0, 7, 8, 0], COOL, { z: 59 });
    const sleeve = [[824, 492, 1], [962, 448, 1], [998, 548], [950, 660], [830, 740], [760, 650], [822, 590]];
    blazer(P, sleeve, { z: 60, col: "#273a86", col2: "#0b1030", grad: [830, 560, 970, 620] });
    P.fill([[818, 484, 1], [962, 440, 1], [972, 476, 1], [828, 522, 1]], { z: 61, col: "#fffaf0", col2: "#8e88c0", grad: [850, 490, 950, 470], hard: 0.6, ink: INK, inkW: 5 });
    P.line([[842, 536], [850, 596], [806, 666]], [0, 9, 0], WARM, { z: 61 });
  });
}

const below = (x, y) => [640 + (x - 640) * (1 + (y - 250) * 0.0005), y];
// where a point of the portrait's glasses lands on a head turned by yaw, measured from the sheet's (640, 240)
export const onHead = (yaw) => { const T = turn({ yaw, pitch: 0.08 }); return (x, y) => { const [a, b] = below(...T(x, y, 50)); return [a - 640, b - 240]; }; };
export function bowtie(P, o = {}) {
  const { t = 0, yaw = 0, pitch = 0.08, roll = 0, open = 0.7, flash = [1, 1], slide = 0, pose = "adjust" } = o;
  const T = turn({ yaw, pitch, roll });
  P.with(below, () => {
    P.with((x, y) => [640 + (x - 640) * 0.68, 398 + (y - 398) * 0.85], () => body(P));
    P.with((x, y) => [640 + (x - 640) * 1.1 + 40 * Math.sin(yaw), y], () => bow(P, t));
    P.with(T, () => { hairBack(P); face(P, { open }); hairFront(P, t); brows(P); glasses(P, { flash, slide }); whiskers(P, t); });
    if (pose === "adjust") flipper(P, { slide });
  });
}

export function gaze(P, o = {}) {
  const { open = 0.6, flash = [0, 0], slide = 0.2 } = o;
  P.with(below, () => P.with(turn({ pitch: 0.08 }), () => { for (const side of [0, 1]) eye(P, side, open); brows(P); glasses(P, { flash, slide }); }));
}

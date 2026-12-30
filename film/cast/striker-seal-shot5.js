// From behind his shoulder: the night pitch, only the window in his eye. Five puzzle pieces drop into it one by one; each lights its
// part of the land, its lake brims over and goes out and its keepers stand there. The last hole is round, the ball's own shape.
import { burst, hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { cowlick, tress } from "./striker-seal.js";
import { keeper } from "./striker-seal-enemy.js";
import { BLUES, HOLLOWS, LEVEL, LOOK, loop, ORDER, piece } from "./striker-seal-kit.js";
import { AMP, at, land, shore } from "./striker-seal-shot2.js";

const LIT = [0.18, 0.5, 0.82, 1.14, 1.46], HOLD = [0.42, 0.5, 0.56, 0.64, 0.9];
const FLY = 0.24, Z = AMP * LEVEL;
// the first four go out in three frames, each after one drop; the last stays for the ball to lock on it
const dying = (n, a) => (n < 4 ? ramp(HOLD[n], HOLD[n] + 3 / 24, a) : smooth(HOLD[n], HOLD[n] + 0.22, a));
const bump = (x, y, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const bite = (a0, a1) => bump(650, 300, 135, a0, a1, 12);
const CELLS = [
  [[200, 90], [650, 90], ...bump(668, 128, 24, 3.99, 2.29), ...bite(-1.571, -3.142), ...bump(318, 326, 34, -0.87, -2.27), [200, 300]],
  [[650, 90], [1080, 90], [1080, 300], ...bump(985, 274, 34, 0.87, 2.27), ...bite(0, -1.571), ...bump(668, 128, 24, 2.29, 3.99)],
  [[200, 300], ...bump(318, 326, 34, -2.27, -0.87), ...bite(3.142, 1.571), ...bump(630, 505, 28, -0.8, 0.8), [650, 560], [200, 560]],
  [...bite(1.571, 0), ...bump(985, 274, 34, 2.27, 0.87), [1080, 300], [1080, 560], [650, 560], ...bump(630, 505, 28, 0.8, -0.8)],
  bite(0, 6.283),
];
const GUARD = [[[455, 150]], [[1025, 190], [745, 115]], [[470, 512]], [[850, 522], [1050, 462]], []];

function eyeAt(t) {
  const u = smooth(1.25, 2.5, t), w = smooth(0, 0.6, t);
  return { tx: mix(610, 650, u), ty: mix(318, 305, u), D: mix(960 + 110 * w, 760, u) - 26 * t, tilt: mix(1.02, 0.86, u), f: 860, cx: mix(742 - 20 * w, 668, u), cy: mix(392, 372, u) };
}
const flat = (eye, q, z = Z, lift = 0) => q.map(([x, y]) => { const s = at(eye, x, y, z); return [s[0], s[1] - lift]; });

function flying(P, eye, t, n) {
  const i = ORDER[n], a = (t - LIT[n] + FLY) / FLY, slot = [640 + (n - 2) * 116, 132 + 6 * Math.sin(t * 5 + n)];
  if (a < 0) return piece(P, slot[0], slot[1], 25, 0.5 * Math.sin(t * 2.6 + n * 1.7), { a1: 0.8, lit: 0.75, tabs: [1, -1, -1, 1] });
  const q = flat(eye, CELLS[i]), c = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
  if (a < 0.7) {
    const u = a / 0.7, e = u * u;
    for (let g = 2; g >= 0; g--) { const v = Math.max(0, e - g * 0.09); piece(P, mix(slot[0], c[0], v), mix(slot[1], c[1], v) - 70 * Math.sin(Math.PI * v), 25 + 45 * v, (1 - v) * (i % 2 ? 4 : -4), { a1: g ? 0.35 - g * 0.1 : 1, lit: 1.1, tabs: [1, -1, -1, 1] }); }
  } else if (a < 1) {
    const e = (a - 0.7) / 0.3, size = mix(0.45, 1, e * e), rot = (1 - e) * (i % 2 ? 0.5 : -0.5), cs = Math.cos(rot), sn = Math.sin(rot);
    for (let g = 2; g >= 0; g--) {
      const k = size * (1 - g * 0.06), w = q.map(([x, y]) => { const X = (x - c[0]) * k, Y = (y - c[1]) * k; return [c[0] + X * cs - Y * sn, c[1] + X * sn + Y * cs - 40 * (1 - e) - g * 26 * (1 - e)]; });
      if (g) loop(P, w, 4, BLUES[i], { a1: 0.45 - g * 0.14 });
      else { P.fill(w, { col: BLUES[i], col2: "#0a1f80", grad: [c[0], c[1] - 60, c[0], c[1] + 60], hard: 0.5, a1: 0.8, wob: 0 }); loop(P, w, 7, "#eafaff"); }
    }
  }
}
function locked(P, eye, t, n) {
  const i = ORDER[n], a = t - LIT[n];
  if (a < 0) return;
  const [x, y, r] = HOLLOWS[i], col = BLUES[i], q = flat(eye, CELLS[i]), c = at(eye, x, y, Z), k = c[2];
  if (a < 0.22) { const u = a / 0.22; loop(P, flat(eye, CELLS[i], Z, 34 * outCubic(u)), 12 * (1 - u), [1.6, 2.1, 2.4]); P.fill(q, { col: [0.5, 1.1, 1.8], add: 1, a1: 0.7 * (1 - u) ** 2, wob: 0 }); }
  const brim = a - 0.24, out = dying(n, a), live = 1 - out;
  loop(P, flat(eye, shore(i)), 3 + 3 * live, col, { a1: 0.4 + 0.6 * live });
  if (n < 4 && out > 0) loop(P, flat(eye, shore(i)), 11, "#020a2a", { a1: 0.94 * out });
  if (brim <= 0) return;
  for (let j = 0; j < 3; j++) { const u = (brim - j * 0.11) / 0.5; if (u > 0 && u < 1) loop(P, flat(eye, shore(i, 1 + 0.55 * outCubic(u))), 6 * (1 - u), col, { a1: (1 - u) * live }); }
  P.fill(oval(c[0], c[1] - 30 * k, r * k * 1.5, r * k), { col, add: 1, a1: 0.3 * live, soft: r * k, wob: 0 });
  P.fill([[c[0] - r * k * 0.55, c[1]], [c[0] - r * k * 0.2, c[1] - 260 * live * outCubic(brim * 5)], [c[0] + r * k * 0.2, c[1] - 260 * live * outCubic(brim * 5)], [c[0] + r * k * 0.55, c[1]]], { col, add: 1, a1: 0.22 * live, soft: 16, wob: 0 });
  for (let j = 0; j < 22 && a < (n < 4 ? HOLD[n] - 5 / 24 : HOLD[n] + 0.24); j++) {
    const s = shore(i, 1, 44)[(j * 2 + i) % 44], u = (brim * 1.7 + hash(j + i * 31)) % 1, up = (30 + 70 * hash(j + 5)) * Math.sin(Math.PI * u), spread = 1 + 0.22 * u;
    const p = at(eye, x + (s[0] - x) * spread, y + (s[1] - y) * spread, Z + up), p0 = at(eye, x + (s[0] - x) * (spread - 0.05), y + (s[1] - y) * (spread - 0.05), Z + up * (u < 0.5 ? 0.6 : 1.35));
    P.line([p0, p], [0, 6 * p[2] * (1 - u)], j % 3 ? col : "#eafaff", { a1: live, wob: 0 });
  }
  burst(P, brim, c[0], c[1] - 10, 12, 300 * k, col, i * 7);
}
// one bead of its own light swells inside the near rim, rolls over it and runs off
function drop(P, eye, t, n) {
  const i = ORDER[n], u = ramp(-6 / 24, 2 / 24, t - LIT[n] - HOLD[n]);
  if (n > 3 || u <= 0 || u >= 1) return;
  const [x, y] = HOLLOWS[i], near = flat(eye, shore(i)).reduce((v, p) => (p[1] > v[1] ? p : v)), mid = at(eye, x, y, Z);
  const way = (w) => [near[0] + (near[0] - mid[0]) * (w - 0.35) * 0.5, near[1] + (w < 0.35 ? (w - 0.35) * 56 : (w - 0.35) * 110)];
  const [px, py] = way(u), r = 18 * mid[2] * Math.min(1, 0.45 + u * 2), col = BLUES[i], a1 = 1 - ramp(0.85, 1, u);
  P.line([way(Math.max(0, u - 0.4)), way(Math.max(0, u - 0.2)), [px, py]], [0, r * 0.6, r * 1.1], col, { a1, wob: 0 });
  P.fill(oval(px, py, r * 2.6), { col, add: 1, soft: r * 2, a1: 0.6 * a1, wob: 0 });
  P.fill([[px, py - r * 2, 1], [px + r * 0.82, py - r * 0.35], [px + r, py + r * 0.3], [px, py + r], [px - r, py + r * 0.3], [px - r * 0.82, py - r * 0.35]], { col, col2: col, ink: "#020a2a", inkW: 3, a1, wob: 0 });
  P.fill(oval(px - r * 0.35, py + r * 0.1, r * 0.3, r * 0.42), { col: "#ffffff", a1, wob: 0 });
}
function ball(P, eye, t) {
  const a = t - LIT[4] - 0.1;
  if (a < 0) return;
  const [x, y, r] = HOLLOWS[4], z = Z + 120 * (1 - inCubic(ramp(0.2, 0.62, a))), spin = 0.35 * (1 - outCubic(ramp(0, 0.7, a)));
  const pt = (ang, k) => at(eye, x + r * k * Math.cos(ang + spin), y + r * k * Math.sin(ang + spin), z);
  const penta = (ang, d, size, turn) => Array.from({ length: 5 }, (_, j) => { const b = turn + j * 1.2566, c = pt(ang, d); const s = at(eye, x + r * (d * Math.cos(ang + spin) + size * Math.cos(b + spin)), y + r * (d * Math.sin(ang + spin) + size * Math.sin(b + spin)), z); return d ? s : [s[0], s[1], c[2]]; });
  const g = smooth(0, 0.25, a), ink = { a1: g, wob: 0 };
  const rim = Array.from({ length: 40 }, (_, j) => pt((j / 40) * 6.2832, 1));
  loop(P, rim, 9, "#ffffff", ink);
  P.fill(penta(0, 0, 0.34, -1.5708), { col: "#04103c", a1: 0.92 * g, ink: "#eafaff", inkW: 4, wob: 0 });
  for (let j = 0; j < 5; j++) {
    const b = -1.5708 + j * 1.2566;
    P.fill(penta(b, 0.82, 0.19, b + 3.1416), { col: "#04103c", a1: 0.92 * g, ink: "#eafaff", inkW: 3, clip: rim, wob: 0 });
    P.line([pt(b, 0.34), pt(b, 0.64)], [4, 4], "#eafaff", ink);
    P.line([pt(b + 0.2, 0.72), pt(b + 0.63, 0.66), pt(b + 1.05, 0.72)], [3, 4, 3], "#eafaff", ink);
    P.line([pt(b + 0.63, 0.66), pt(b + 0.63, 1)], [3, 3], "#eafaff", ink);
  }
  const hit = (a - 0.62) / 0.3;
  if (hit > 0 && hit < 1) for (const k of [1, 0.6]) loop(P, Array.from({ length: 40 }, (_, j) => pt((j / 40) * 6.2832, 1 + 1.3 * k * outCubic(hit))), 9 * (1 - hit), [0.8, 1.7, 2.4], { a1: 1 - hit });
}
function shoulder(P, t) {
  const rim = "#5fc8ff", dark = { col: "#10162e", col2: "#04060f", hard: 0.7, ink: "#01020a", inkW: 8, rim, rimW: 17, rimDir: [0.8, -0.65] };
  P.fill([[-90, 790, 1], [-50, 610], [70, 520], [260, 520], [380, 610], [450, 790, 1]], { ...dark, grad: [100, 580, 220, 760] });
  P.line([[70, 522], [170, 600], [290, 556]], [3, 16, 3], "#1565f0");
  P.line([[-30, 626], [60, 650], [110, 790]], [8, 12, 12], "#1565f0"); P.line([[-22, 640], [42, 664], [88, 790]], [2, 4, 4], "#7fc4ff");
  // the same head as the front views in profile: a broad blunt muzzle, two fifths of its depth, over a thick neck
  const neck = [[84, 420], [300, 470], [350, 540], [372, 640], [96, 650], [70, 540]];
  P.fill(neck, { ...dark, col: "#6b74a6", col2: "#141a3c", grad: [340, 520, 110, 600], hard: 0.55, tex: 0.25, jag: 9 });
  const skull = [[60, 470], [64, 350], [130, 282], [232, 266], [316, 312], [350, 378], [350, 418], [398, 420], [440, 432], [462, 458], [462, 496], [442, 524], [402, 546], [352, 562], [300, 560], [210, 556], [110, 540], [72, 510]];
  P.fill(skull, { ...dark, col: "#8b95c2", col2: "#1a2250", grad: [360, 370, 170, 540], hard: 0.55, tex: 0.25, jag: 7 });
  // the window lights his brow, cheek and nose from the front
  P.fill(oval(410, 456, 100, 126), { col: [0.03, 0.26, 0.72], add: 1, soft: 46, a1: 0.75, clip: skull, wob: 0 });
  P.line([[232, 266], [316, 312], [350, 378], [350, 418], [398, 420], [440, 432], [462, 458], [462, 496]], [0, 5, 6, 4, 6, 6, 5, 0], [0.45, 1.25, 2.0], { wob: 0 });
  // one hard plane of light down the front of the face, the eye set in it
  P.fill([[262, 340], [316, 312], [350, 378], [350, 418], [398, 420], [384, 446], [330, 448], [272, 420]], { col: "#7d93d8", col2: "#33468e", grad: [380, 440, 270, 380], hard: 0.6, clip: skull, wob: 0 });
  // cream chin, then the full whisker pad over it
  P.fill([[300, 516], [372, 526], [440, 504], [446, 530], [420, 556], [380, 574], [328, 572], [292, 548]], { col: "#f2e8dc", col2: "#7a7898", grad: [430, 530, 310, 566], hard: 0.55, ink: "#01020a", inkW: 5 });
  P.fill([[318, 462], [356, 440], [414, 446], [456, 468], [462, 496], [440, 522], [396, 532], [350, 528], [322, 500]], { col: "#dcd6d8", col2: "#60669a", grad: [446, 466, 340, 528], hard: 0.55, ink: "#01020a", inkW: 5 });
  P.fill([[414, 428], [446, 426], [464, 440], [462, 458], [444, 470], [424, 462], [416, 448]], { col: "#2e3044", col2: "#07080f", grad: [444, 430, 436, 468], hard: 0.6, ink: "#01020a", inkW: 5 });
  P.fill(oval(445, 437, 9, 4.5, 10), { col: [1.5, 1.8, 2.2], wob: 0 });
  P.line([[444, 470], [447, 494], [428, 508], [398, 512], [374, 530]], [4, 6, 6, 5, 0], "#01020a");
  for (const [x, y] of [[380, 476], [400, 470], [422, 478], [388, 494], [410, 492], [430, 496]]) P.fill(oval(x, y, 3.6, 3.6, 6), { col: "#0a0c1c", wob: 0 });
  for (const [x, y, len, drop] of [[420, 478, 104, 8], [412, 494, 118, 30], [396, 502, 96, 56]]) P.line([[x, y], [x + len * 0.6, y - 4 + drop * 0.4], [x + len, y + drop + 2 * Math.sin(t * 3 + len)]], [4.5, 2.5, 0], "#eaf4ff", { a1: 0.9 });
  P.fill([[276, 388, 1], [312, 383], [352, 409, 1], [324, 425], [292, 412]], { col: "#59d4ff", col2: "#0b4fd0", grad: [306, 390, 320, 420], hard: 0.55, ink: "#01020a", inkW: 5, wob: 0 });
  P.fill(oval(328, 404, 5, 16, 10), { col: "#04081e", wob: 0 }); P.fill(oval(315, 397, 6, 5, 8), { col: [2.2, 2.6, 2.8], wob: 0 });
  P.line([[262, 372], [306, 368], [358, 402]], [2, 16, 4], "#01020a");
  for (const [dy, w, k] of [[0, 14, 1], [16, 8, 0.7]]) { const s = Math.sin(t * 9 + dy); P.line([[336, 408 + dy * 0.3], [382, 380 + dy + 5 * s], [430, 388 + dy - 7 * s], [486, 350 + dy * 2]], [w, w * 0.7, w * 0.45, 0], "#1f7cff", { a1: k, wob: 3 }); P.line([[336, 408 + dy * 0.3], [382, 380 + dy + 5 * s], [430, 388 + dy - 7 * s]], [w * 0.4, w * 0.3, 0], [1.1, 2, 2.4], { a1: k, wob: 2 }); }
  P.fill([[58, 430], [70, 330], [150, 262], [250, 262], [326, 318], [338, 378], [292, 352], [240, 374], [190, 420], [130, 470], [80, 520]], { col: "#1b2a6c", col2: "#070a22", grad: [290, 270, 90, 480], hard: 0.6, ink: "#01020a", inkW: 6, rim, rimW: 13, rimDir: [0.7, -0.7] });
  [[[232, 270], [322, 268], [352, 372], 40, 1], [[214, 268], [258, 320], [266, 404], 36, 1], [[190, 266], [70, 258], [-6, 356], 56, -1], [[180, 290], [60, 330], [6, 466], 54, -1], [[170, 340], [86, 430], [66, 580], 48, -1], [[208, 268], [120, 194], [10, 224], 48, -1], [[220, 276], [170, 340], [132, 470], 42, -1], [[206, 282], [262, 372], [222, 530], 46, 1], [[176, 300], [190, 430], [142, 548], 48, -1]]
    .forEach(([r, c, e, w, side], i) => tress(P, r, c, e, w, { s: side, z: 8 + i, t, i: i + 30, rim }));
  P.with((x, y) => [222 + (x - 652), 272 + (y - 70), 1], () => cowlick(P, { t, rim }));
  P.fill([[52, 578, 1], [120, 600], [224, 626], [322, 602], [378, 570, 1], [392, 640], [316, 690], [150, 696], [60, 660]], { ...dark, grad: [220, 610, 240, 680] });
  P.line([[52, 580], [124, 602], [224, 628], [322, 604], [378, 572]], [5, 15, 16, 14, 4], "#1565f0"); P.line([[54, 577], [124, 597], [224, 621], [320, 598], [376, 568]], [1, 4, 5, 4, 1], "#bfe8ff");
}

// what his eye throws into the hidden window: the one light source near the lens
function gaze(P, eye, t) {
  const from = [296 - 9 * t, 414], to = flat(eye, [[1080, 90], [1080, 560], [560, 560]]), k = 0.8 + 0.2 * Math.sin(t * 11);
  P.fill([from, to[0], to[1], to[2]], { col: [0.02, 0.16, 0.55], add: 1, soft: 40, a1: 0.7 * k, wob: 0 });
  for (let j = 0; j < 5; j++) { const u = (t * 0.9 + j / 5) % 1, v = hash(j + 2), e = [mix(to[0][0], to[2][0], v), mix(to[0][1], to[2][1], v)], p = (w) => [mix(from[0], e[0], w), mix(from[1], e[1], w)]; P.line([p(u * 0.8), p(u * 0.8 + 0.09), p(u * 0.8 + 0.2)], [0, 3.5, 0], [0.12, 0.6, 1.5], { add: 1, a1: 1 - u, wob: 0 }); }
}
function floodlights(P, eye, t) {
  for (const [x, y] of [[70, -90], [1230, -90]]) {
    const foot = at(eye, x, y, Z), k = foot[2], top = at(eye, x, y, Z + 230);
    P.line([foot, top], [9 * k, 5 * k], "#0d1c55", { wob: 0 });
    P.fill([[top[0] - 8, top[1]], [top[0] + 8, top[1]], [mix(top[0], 640, 0.4) + 110, top[1] + 300], [mix(top[0], 640, 0.4) - 110, top[1] + 300]], { col: [0.02, 0.09, 0.26], add: 1, a1: 0.45 + 0.12 * Math.sin(t * 9 + x), soft: 40, wob: 0 });
    for (let j = 0; j < 6; j++) P.fill(oval(top[0] + ((j % 3) - 1) * 26 * k, top[1] + (j > 2 ? 16 : 0) * k, 9 * k, 6 * k, 8), { col: [0.7, 1.2, 1.7], wob: 0 });
    P.fill(oval(top[0], top[1] + 8 * k, 44 * k, 26 * k), { col: [0.08, 0.35, 0.9], add: 1, soft: 40 * k, wob: 0 });
  }
}

export function shot5(F, t) {
  const eye = eyeAt(t), lit = [0, 0, 0, 0, 0], glow = [0, 0, 0, 0, 0];
  ORDER.forEach((i, n) => { const a = t - LIT[n]; lit[i] = a < 0 ? 0 : outCubic(ramp(0, 0.2, a)) + 0.001; glow[i] = smooth(0.04, 0.26, a) * (1 - 0.86 * dying(n, a)); });
  land(F, t, eye, { known: 1, lit, glow });
  F.cels((P) => gaze(P, eye, t));
  F.cels((P) => { floodlights(P, eye, t); for (let n = 0; n < 5; n++) locked(P, eye, t, n); });
  F.cels((P) => GUARD.flatMap((list, i) => list.map((g, j) => ({ g, i, j }))).sort((a, b) => a.g[1] - b.g[1]).forEach(({ g: [x, y], i, j }) => {
    const a = t - LIT[ORDER.indexOf(i)] - 0.06 - 0.05 * j;
    if (a < 0) return;
    const s = at(eye, x, y, Z + 8), h = 100 * s[2] * Math.min(1, 0.55 + 0.45 * outCubic(a / 0.12)) * (1 + 0.25 * Math.max(0, 1 - a / 0.2));
    P.fill(oval(s[0], s[1], h * 0.34, h * 0.09), { col: "#01030c", a1: 0.7, soft: 6, wob: 0 });
    keeper(P, { x: s[0], y: s[1], h, far: 0.2 + 0.2 * (y < 300), t: t + i + j, arms: j || i % 2 ? 1 : 0.55, lean: (x - 650) * 0.00025 });
  }));
  F.cels((P) => { ball(P, eye, t); for (let n = 0; n < 5; n++) { flying(P, eye, t, n); drop(P, eye, t, n); } });
  const lean = 1 + 0.035 * t;
  F.cels((P) => P.with((x, y) => [(x - 36) * 1.07, 736 + (y - 700) * 1.07, 1.07], () => shoulder(P, t)), { x: 640 - 14 * t, y: 360, zoom: lean });
  const thud = ORDER.reduce((v, _, n) => v + (t >= LIT[n] ? Math.exp(-(t - LIT[n]) * 16) : 0), 0);
  return { ...LOOK, bloom: 0.62, flash: 0.5 * Math.max(0, 1 - Math.abs(t - 2.34) * 9), flashC: [0.55, 0.8, 1], zoomBlur: 0.022 * thud };
}

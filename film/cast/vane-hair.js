// Ink-black hair with a cold blue sheen, combed straight back off a high forehead: long tapered locks whose points break the outline.
import { curve, mix } from "../painter.js";
import { SKULL, hash } from "./seal-head.js";

const INK = "#010208";
const HAIR = { base: "#121b38", dark: "#080d20", deep: "#03060f", sheen: "#3a519c", cold: "#8fd0ff" };

const width = (u, root) => (u < 0.3 ? mix(root, 1, u / 0.3) : 1 - ((u - 0.3) / 0.7) ** 1.3);
function ribbon(spine, w, root = 0.5) {
  const c = curve(spine, false, 8), n = c.length - 1, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, h = (w * width(i / n, root)) / 2;
    L.push([c[i][0] + nx * h, c[i][1] + ny * h]); R.push([c[i][0] - nx * h, c[i][1] - ny * h]);
  }
  return [[...L[0], 1], ...L.slice(1), [c[n][0], c[n][1], 1], ...R.reverse().slice(0, -1), [...R.at(-1), 1]];
}
// a piece of a spine, pushed sideways: for what lies inside a lock
function along(spine, u0, u1, off) {
  const c = curve(spine, false, 8), n = c.length - 1, out = [];
  for (let i = Math.round(u0 * n); i <= Math.round(u1 * n); i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out.push([c[i][0] - ((b[1] - a[1]) / l) * off, c[i][1] + ((b[0] - a[0]) / l) * off]);
  }
  return out;
}
// side: which edge of the lock is turned from the light
function lock(P, spine, w, side, o = {}) {
  const q = ribbon(spine, w), z = o.z ?? 0, cl = { z, clip: q, wob: 0 };
  P.fill(q, { z, col: o.col ?? HAIR.base, col2: o.col2 ?? HAIR.dark, grad: [...spine[1], ...spine[spine.length - 2]], hard: 0.55, ink: INK, inkW: o.ink ?? 2, inkFade: o.fade ?? 0.3, tex: 0.14, wob: 0.3 });
  P.line(along(spine, 0.04, 0.96, side * w * 0.33), [w * 0.2, w * 0.46, w * 0.3, 0], HAIR.deep, cl);
  P.line(along(spine, 0.12, 0.84, side * w * 0.04), [0, 1.8, 0], INK, cl);
}

// hairline, right to left: high, a widow's point, the temples drawn far back and the sides carried clear of the cheeks
const LINE = [[778, 250], [769, 208], [756, 167], [737, 131], [712, 109], [689, 101], [668, 96], [654, 99], [641, 116], [628, 95], [602, 97], [578, 101], [552, 115], [530, 145], [518, 186], [510, 222], [502, 250]];
const MASS = [[502, 250, 1], [486, 222], [480, 168], [496, 110], [532, 70], [580, 46], [640, 36], [696, 42], [744, 60], [782, 94], [800, 144], [802, 202], [790, 246, 1], ...LINE];
// [spine, width, shadow side], the back ones first
const UNDER = [
  // the tails at the nape, seen past the jaw
  [[[510, 214], [488, 262], [490, 308], [474, 346], [442, 354]], 30, 1],
  [[[772, 214], [794, 266], [794, 312], [812, 348], [848, 354]], 30, -1],
];
// drawn straight back over the crown and past the ears, few and clean, the points flicked out
const LOCKS = [
  // the sides, short: back and out above the ear
  [[[540, 118], [508, 140], [492, 180], [486, 222], [468, 250], [434, 262]], 34, -1],
  [[[742, 118], [772, 140], [790, 180], [796, 222], [816, 252], [854, 262]], 34, 1],
  [[[574, 100], [532, 98], [500, 126], [484, 166], [460, 196], [422, 208]], 38, -1],
  [[[710, 100], [752, 98], [782, 126], [798, 166], [824, 194], [864, 202]], 38, 1],
  // the crown
  [[[636, 100], [606, 60], [560, 46], [514, 60], [486, 98], [470, 136], [436, 158]], 50, -1],
  [[[648, 100], [682, 56], [732, 44], [776, 64], [802, 102], [818, 142], [858, 160]], 50, 1],
  [[[668, 96], [658, 52], [626, 26], [586, 16], [546, 26], [512, 48], [474, 50]], 32, 1],
  // lying over them
  [[[618, 100], [590, 68], [552, 64], [520, 82], [498, 116], [486, 164]], 22, -1],
  [[[674, 98], [704, 70], [740, 70], [768, 94], [786, 132], [792, 178]], 22, 1],
];
const STRAYS = [[[484, 318], [466, 332], [444, 330]], [[802, 320], [826, 330], [850, 324]]];

export function hairBack(P, rim) {
  // the window's light along the whole outline: every shape of hair, nudged, under all of them
  for (const [dx, dy] of [[-5, -2], [5, -3], [0, -5]]) P.with((x, y) => [x + dx, y + dy], () => {
    for (const [sp, w] of [...UNDER, ...LOCKS]) P.fill(ribbon(sp, w), { z: -40, col: rim, wob: 0.3 });
    P.fill(MASS, { z: -40, col: rim });
  });
  P.fill([[514, 230], [488, 180], [504, 110], [566, 64], [642, 52], [718, 66], [776, 124], [790, 206], [764, 232], [640, 210]], { z: -40, col: HAIR.deep });
  UNDER.forEach(([s, w, side]) => lock(P, s, w, side, { z: -34, col: "#0c1228", fade: 0 }));
}

// the one band of light over the crown: thin, broken twice, toothed along the comb
const BAND = [
  [[505, 164], [518, 128], [542, 104], [582, 86], [572, 101], [564, 98], [550, 122], [545, 112], [532, 144], [527, 134]],
  [[594, 80], [634, 72], [680, 76], [670, 89], [661, 84], [651, 102], [642, 84], [628, 98], [619, 85], [604, 94]],
  [[694, 80], [728, 93], [756, 118], [774, 158], [760, 141], [757, 154], [745, 123], [736, 131], [722, 102], [710, 110], [705, 90]],
];
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);

export function hairTop(P) {
  P.fill([...LINE.slice(3, 15).map(([x, y]) => [x - 5, y + 8]), [520, 80], [745, 80]], { clip: SKULL, col: "#060c22", a1: 0.7 });
  P.fill(MASS, { col: HAIR.dark, ink: INK, inkW: 2.8 });
  LOCKS.forEach(([s, w, side], i) => lock(P, s, w, side, { z: i * 0.2 }));
  const on = { z: 3, clip: MASS, wob: 0.2 };
  for (const q of BAND) P.fill(sharp(q), { ...on, col: "#263a7c", col2: "#4a70bc", grad: [520, 130, 760, 100], hard: 0.4 });
  LOCKS.forEach(([sp, w], i) => {
    P.line(along(sp, 0.05, 0.74, i % 2 ? 5 : -5), [0, 3, 1.6, 0], INK, { z: 5, clip: MASS });
    P.line(along(sp, 0.5, 0.94, i % 2 ? -w * 0.18 : w * 0.18), [0, 3.4, 0], HAIR.sheen, { z: 5 });
    if (i > 2) P.line(along(sp, 0.64, 0.9, i % 2 ? -w * 0.26 : w * 0.26), [0, 1.8, 0], HAIR.cold, { z: 5, a1: 0.85 });
  });
  for (const [x, k] of [[584, -1], [604, -0.75], [628, -0.35], [660, 0.35], [684, 0.75], [704, 1]]) {
    P.line([[x, 100], [x + k * 14, 80], [x + k * 44, 62], [x + k * 82, 68]], [0, 2.6, 1.8, 0], HAIR.sheen, { z: 6, clip: MASS });
    P.line([[x + 8 * k, 102], [x + k * 30, 84], [x + k * 68, 76], [x + k * 104, 98]], [0, 3, 2, 0], INK, { z: 6, clip: MASS });
  }
  // fine strands at the hairline, all drawn back
  const c = curve(LINE, false, 5);
  for (let i = 4; i < c.length - 3; i += 1) {
    const [x, y] = c[i], k = hash(i + 300), side = (x - 642) / 130, len = 8 + 14 * k * hash(i + 7), dx = side * 0.8, dy = -1 + Math.abs(side) * 0.7;
    P.line([[x - dx * 3, y - dy * 3 + 2], [x + dx * len * 0.55, y + dy * len * 0.55], [x + dx * len - 3 * k, y + dy * len]], [0, 2.8 - (i % 3) * 0.7, 0], i % 5 ? HAIR.dark : HAIR.base, { z: 5 });
  }
  STRAYS.forEach((s, i) => {
    P.line(s, [4, 2.6, 0], INK, { z: 6 });
    P.line(s, [1.4, 1, 0], i % 2 ? HAIR.sheen : HAIR.base, { z: 6 });
  });
}

// the one strand fallen forward, down his left temple, clear of the eye
export function strand(P) {
  const s = [[712, 104], [746, 122], [763, 150], [767, 184], [758, 216], [761, 250], [778, 276]];
  P.line(curve(s.map(([x, y]) => [x - 10, y + 6]), false), [1, 8, 5, 0], "#040a1c", { z: 26, a1: 0.5, clip: SKULL });
  P.fill(ribbon(s, 13, 0.85), { z: 44, col: HAIR.dark, ink: INK, inkW: 1.6, wob: 0.2 });
  P.line(curve(s.slice(0, 5), false), [0, 2.6, 1.8, 0], HAIR.cold, { z: 44 });
}

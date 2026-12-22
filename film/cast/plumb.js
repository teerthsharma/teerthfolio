// PLUMB, an original character worn by the seal: the dividing line made person. A tall flat-topped indigo crest shaved at the
// sides, violet eyes, the gold line down the brow, a hot magenta coat with a chartreuse lining, and the plumb line itself.
import { mix } from "../painter.js";
import { CX, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { arm, ARMS, belt, coatBack, collar, FOOT, GOLD, hand, INK, LEGS, legs, plumbLine, RIM, shoulders, SIDES, SKIN, skirts, TORSO, torso, tube } from "./plumb-body.js";

export { FOOT, GOLD, INK, LIME, MAG, NIGHT, RIM, hand, plumbLine } from "./plumb-body.js";
export { CX, turn };
export const HAIR = { lit: "#6f5cff", mid: "#3d2bc4", dark: "#23167c", deep: "#110a42", hi: "#c3bcff" };
export const VIOLET = { base: "#9440ff", dark: "#1d0648", hot: [1.45, 0.7, 2.5] };
export const POSES = Object.keys(ARMS);
// the camera that stands the soles at (x, y) with the whole figure h sheet px tall
export const framing = (x, y, h) => { const zoom = h / 1400; return { x: 640 - (x - 640) / zoom, y: FOOT - (y - 360) / zoom, zoom }; };

// ---- the crest -------------------------------------------------------------------------------------------------------------------
// the flat top: dead straight, set a little higher on the right
const cut = (x) => 14 - (x - 484) * 0.11;
const LEFT = [[576, 128, 1], [546, 108], [508, 68], [484, cut(484), 1]], RIGHT = [[812, cut(812), 1], [776, 52], [736, 100], [708, 128, 1]];
// the front edge falls in sharp points onto the brow
const HAIRLINE = [[708, 128, 1], [700, 152, 1], [684, 128, 1], [666, 148, 1], [652, 132, 1], [640, 164, 1], [624, 130, 1], [608, 150, 1], [598, 128, 1], [580, 148, 1], [576, 128, 1]];
const SHAPE = [...LEFT, ...RIGHT, ...HAIRLINE.slice(1, -1)];
export function crestBack(P) {
  const q = [[556, 160], [512, 72], [478, cut(478) - 4, 1], [522, cut(522) - 46, 1], [786, cut(786) - 46, 1], [820, cut(820) - 4, 1], [772, 72], [726, 160]];
  P.fill(q, { z: -24, col: HAIR.deep, ink: INK, inkW: 5 });
}
// one heavy clump: rooted at the hairline, sweeping out, cut off flat
function lock(P, bx, tx, tw, bow, o, i) {
  const sway = o.wind * 2.6 * Math.sin(o.t * 4.3 + i), a = tx - tw + sway, b = tx + tw + sway, ya = cut(a), yb = cut(b), mx = mix(bx, tx, 0.36) + bow, my = mix(138, cut(tx), 0.5);
  const q = [[bx - 16, 144, 1], [mx - tw * 0.8, my], [a, ya, 1], [mix(a, b, 0.62), cut(mix(a, b, 0.62)) - 1, 1], [mix(a, b, 0.72), cut(tx) + 15, 1], [mix(a, b, 0.78), cut(mix(a, b, 0.78)) - 1, 1], [b, yb, 1], [mx + tw * 0.75, my + 4], [bx + 16, 138, 1]];
  P.fill(q, { z: 18, col: o.col, col2: o.col2, grad: [a, ya, bx + 20, 150], hard: 0.6, jag: 22, ink: INK, inkW: 3.4, inkV: 1.2, inkFade: 0.4, rim: o.rim, rimW: 5, rimDir: [0.9, -0.44], tex: 0.3 });
  const C = { z: 18, clip: q };
  P.fill([[mix(a, b, 0.64) + 4, cut(tx) - 6, 1], [b + 24, yb - 8, 1], [mx + tw * 1.4, my], [bx + 22, 148, 1], [bx + 3, 140, 1], [mx + tw * 0.05, my + 8]], { ...C, col: HAIR.deep, a1: 0.9 });
  P.line([[bx - 6, 126], [mx - tw * 0.32, my], [a + tw * 0.6, ya + 6]], [0, 4, 0], INK, C);
  P.line([[mx + tw * 0.2, my - 12], [mix(mx, b, 0.55) + 2, mix(my, yb, 0.55)], [b - tw * 0.5, yb + 2]], [0, 3, 0], INK, C);
}
export function crest(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o;
  // the flat top, seen a little from above
  const top = [[484, cut(484), 1], [528, cut(528) - 40, 1], [782, cut(782) - 40, 1], [812, cut(812), 1], [648, cut(648) + 4]];
  P.fill(top, { z: 6, col: HAIR.lit, col2: HAIR.mid, grad: [600, -44, 740, 0], hard: 0.85, jag: 20, ink: INK, inkW: 4.4, rim, rimW: 8, rimDir: [0, -1], tex: 0.4 });
  for (let i = 0; i < 70; i++) { const x = 512 + 278 * hash(i + 3), y = cut(x) - 36 + 32 * hash(i + 60); P.line([[x - 1, y], [x + (x - 640) * 0.04, y + 9]], [0, 4.2, 0], i % 3 ? HAIR.hi : HAIR.dark, { z: 6, clip: top }); }
  P.fill(SHAPE, { z: 17, col: HAIR.deep, ink: INK, inkW: 6, rim, rimW: 8, rimDir: [0.95, -0.2] });
  const opt = { t, wind, rim };
  [[584, 512, 30, -16], [700, 786, 30, 18], [606, 566, 32, -11], [680, 730, 33, 13], [642, 642, 36, -5]].forEach(([bx, tx, tw, bow], i) => lock(P, bx, tx, tw, bow, { ...opt, col: tx < 660 ? HAIR.lit : HAIR.mid, col2: tx < 660 ? HAIR.mid : HAIR.dark }, i));
  // one broken zigzag of shine across all of it
  const Z = [[496, 0], [522, 20], [538, 6], [560, 38], [580, 10], [606, 24], [622, 4], [646, 42], [664, 12], [690, 22], [710, 2], [730, 30], [754, 6], [792, 16]];
  const band = [...Z.map(([x, d]) => [x, cut(x) + 36 + d * 0.35, 1]), ...Z.slice().reverse().map(([x, d]) => [x, cut(x) + 44 + d, 1])];
  P.fill(band, { z: 18, clip: SHAPE, col: HAIR.hi, a1: 0.92 });
  for (const x of [548, 608, 676, 738]) P.line([[x, cut(x) + 20], [mix(x, 642, 0.28), cut(x) + 96]], [7, 0], HAIR.deep, { z: 18, clip: SHAPE });
  // cropped bristles standing off the level
  for (let i = 0; i < 20; i++) {
    const x = 496 + i * 16 + 6 * hash(i), h = 6 + 9 * hash(i + 30), sw = wind * 2 * Math.sin(t * 5 + i);
    P.fill([[x - 7, cut(x - 7) + 4, 1], [x + (x - 640) * 0.04 + sw, cut(x) - h, 1], [x + 7, cut(x + 7) + 4, 1]], { z: 19, col: x < 650 ? HAIR.lit : HAIR.dark, ink: INK, inkW: 2 });
  }
  const sw = wind * 8 * Math.sin(t * 4.1);
  for (const [a, b, c, w] of [[[504, 52], [484, 44], [470 + sw, 56], 5], [[806, -8], [826, -18], [842 + sw, -10], 5]]) {
    P.line([a, b, c], [w + 4, w, 0], INK, { z: 19 }); P.line([a, b, c], [w, w * 0.6, 0], HAIR.lit, { z: 19 });
  }
}
// the shaved sides: skin showing under the stubble, one razored line through each
function shaved(P) {
  for (const m of SIDES) {
    const q = m([[488, 262], [496, 176], [524, 124], [566, 102], [602, 118], [580, 140], [548, 172], [534, 214], [520, 252]]);
    P.fill(q, { z: 2, clip: SKULL, col: "#2b2168", col2: "#4a3f86", grad: [560, 110, 510, 260], hard: 0.2, a1: 0.66, soft: 4 });
    for (let i = 0; i < 170; i++) { const x = 500 + 98 * hash(i + 7), y = 104 + 156 * hash(i + 201); P.line(m([[x, y], [x - 1, y + 4.5]]), [2.6, 0], i % 4 ? "#1c1350" : "#9d92e0", { z: 2, clip: q }); }
    P.line(m([[506, 228], [520, 190], [546, 156], [588, 126]]), [0, 4.6, 4, 0], "#d9d2dc", { z: 3, clip: SKULL });
  }
}

// ---- the face --------------------------------------------------------------------------------------------------------------------
const FACE = {
  calm: { grin: 0, brow: -2, open: 0.66, tilt: 2 },
  power: { grin: 0.55, brow: 5, open: 0.96, tilt: 13 },
  shout: { grin: 0, brow: 10, open: 1, tilt: 22 },
};
// level brows, cut square; the harder the face, the steeper they fall to the line
function brows(P, tilt) {
  for (const m of SIDES) {
    const q = m([[522, 164 - tilt, 1], [566, 154 - tilt * 0.4, 1], [624, 169 + tilt * 0.8, 1], [619, 182 + tilt * 0.9, 1], [566, 171 - tilt * 0.2], [528, 176 - tilt, 1]]);
    P.fill(q, { z: 24, col: HAIR.dark, col2: HAIR.deep, grad: [530, 160, 620, 180], hard: 0.9, ink: INK, inkW: 3 });
    P.line(m([[532, 165 - tilt], [566, 159 - tilt * 0.4], [606, 169 + tilt * 0.6]]), [0, 3, 0], HAIR.lit, { z: 24, clip: q });
  }
}
// the plumb line down the brow: from the crest's peak to a bob between the eyes
function mark(P, glow) {
  P.line([[640, 150], [640, 222]], [20, 14], [0.6, 0.45, 0.15], { z: 26, add: 1, soft: 14, a1: 0.45 * glow, wob: 0 });
  const g = { z: 26, col: GOLD.lit, col2: GOLD.base, grad: [634, 160, 647, 170], hard: 1, ink: INK, inkW: 2.4, wob: 0.2 };
  P.fill([[636, 158, 1], [644, 158, 1], [643, 210], [650, 218, 1], [640, 234, 1], [630, 218, 1], [637, 210]], g);
  P.line([[640, 163], [640, 208]], [2, 2], GOLD.hot, { z: 26, wob: 0 });
}
// the shout: a square-jawed maw under the lip, fangs and tongue
function maw(P, k = 1) {
  const y = (v) => 286 + (v - 286) * k;
  const q = [[564, 284, 1], [590, 297], [616, 298], [640, 289, 1], [664, 298], [690, 297], [716, 284, 1], [710, y(330)], [690, y(366), 1], [640, y(376)], [590, y(366), 1], [570, y(330)]];
  P.fill(q, { z: 30, col: "#2a0620", ink: INK, inkW: 4.6, inkV: 0.4 });
  const C = { z: 30, clip: q };
  P.fill([[592, y(380)], [600, y(346)], [624, y(334)], [640, y(340)], [656, y(334)], [680, y(346)], [688, y(380)]], { ...C, col: "#e0447a", col2: "#8c1550", grad: [640, y(338), 640, y(372)], hard: 0.6, ink: INK, inkW: 2.4 });
  P.line([[640, y(341)], [640, y(368)]], [3.4, 0], "#8c1550", C);
  const tooth = (x, top, len, w) => P.fill([[x - w, top, 1], [x + w, top, 1], [x + w * 0.15, top + len, 1]], { ...C, col: "#fbf4ee", col2: "#cbb8cc", grad: [x, top, x + w, top + len], hard: 0.6, ink: INK, inkW: 2, wob: 0.2 });
  for (const s of [-1, 1]) {
    tooth(640 + s * 52, 290, 36 * k, 10); tooth(640 + s * 33, 293, 18 * k, 9); tooth(640 + s * 15, 293, 15 * k, 8); tooth(640 + s * 67, 287, 15 * k, 6);
    tooth(640 + s * 41, y(368), -28 * k, 9); tooth(640 + s * 21, y(374), -15 * k, 8); tooth(640 + s * 6, y(376), -13 * k, 7);
  }
}
// options: t, wind, yaw, pitch, roll, expression (calm, power, shout), glow, rim, look [x, y], open, jaw
export function head(P, o = {}) {
  const { expression = "power", glow = 1, rim = RIM } = o, face = FACE[expression];
  P.with(turn(o), () => {
    crestBack(P);
    sealHead(P, { t: o.t, glow, rim, four: false, look: o.look ?? [0, 0], grin: face.grin, brow: face.brow, open: o.open ?? face.open, pal: { fur: SKIN.base, dark: SKIN.dark, light: SKIN.light, pale: "#dbd2d2", ink: INK, eye: VIOLET.base, eyeDark: VIOLET.dark, eyeHot: VIOLET.hot, nose: "#3a3052", ...o.pal } });
    shaved(P);
    brows(P, face.tilt);
    mark(P, glow);
    if (expression === "shout") maw(P, o.jaw ?? 1);
    crest(P, o);
  });
}

// ---- the figure ------------------------------------------------------------------------------------------------------------------
const LEAN = { rest: 0, drop: -0.045, point: -0.07, finger: 0.06, barrage: 0.11 };
const HEADSET = { rest: [0, 0], drop: [0.08, 0], point: [0.2, 0.03], finger: [-0.1, -0.02], barrage: [-0.04, 0] };
// the upper body tips about the hips
const lean = (a) => (x, y) => { const c = Math.cos(a), s = Math.sin(a), u = x - 640, v = y - 780; return [640 + u * c - v * s, 780 + u * s + v * c]; };
// where the pinch of "drop" holds the cord, in sheet px before the lean
const pinchAt = (A) => { const [, , [x, y], , ang, size] = A, c = Math.cos(ang), s = Math.sin(ang); return [x + size * (c * 26 + s * 128), y + size * (s * 26 - c * 128)]; };

// options: pose (rest, drop, point, finger, barrage), crop ("full" or "bust"), outline (sheet px, for a small figure), t, wind,
// glow, rim, expression, yaw, pitch, roll (head; each pose has its own default), line (false: no plumb line), drop (cord length),
// fly (how wide the coat spreads, 1), noHead
export function figure(P, o = {}) {
  const { pose = "drop", crop = "full", outline = 0, t = 0, glow = 1, noHead, line = pose === "drop" } = o, A = ARMS[pose];
  const full = crop === "full", breathe = 1.8 * Math.sin(t * 2.1), tip = lean(LEAN[pose]);
  if (outline) for (const q of silhouette(pose)) P.fill(q, { col: INK, ink: INK, inkW: outline });
  P.with(tip, () => coatBack(P, o));
  if (full) legs(P, pose, o);
  P.with(tip, () => {
    skirts(P, o);
    torso(P, o);
    belt(P, o);
    collar(P, o);
    if (!noHead) { const [yaw, pitch] = HEADSET[pose]; head(P, { yaw, pitch, ...o, dy: breathe + (o.dy ?? 0) }); }
    if (pose !== "barrage") arm(P, "L", A.L, o);
    shoulders(P);
  });
  // the cord falls true whatever the body does
  if (line) { const [x, y] = tip(...pinchAt(A.R)); plumbLine(P, x, y, o.drop ?? (full ? FOOT - 160 - y : 380), { glow }); }
  if (pose !== "barrage") P.with(tip, () => arm(P, "R", A.R, o));
  if (pose === "barrage") volley(P, t, { rim: o.rim ?? RIM });
}

// the barrage: fists thrown at the lens, each on the end of its own stretched sleeve. x, y: where they pour from
export function volley(P, t, o = {}) {
  const { x = 640, y = 600, n = 11, spread = 1, size = 1, rim = RIM } = o;
  const shots = Array.from({ length: n }, (_, i) => {
    const c = t * 2.6 + hash(i + 2), u = c % 1, round = Math.floor(c), a = -0.6 + 4.34 * ((i + 0.7 * hash(i + round * 7.3)) / n); // sides and below, so the face stays clear
    return { u, a, i, r: (260 + 420 * hash(i + round * 3.1)) * spread };
  }).sort((p, q) => p.u - q.u);
  for (const { u, a, i, r } of shots) {
    const k = 0.6 + 0.4 * u, dx = Math.cos(a), dy = Math.sin(a) * 0.74, X = x + dx * r * k, Y = y + dy * r * k, s = size * (0.8 + 2.3 * u * u * (0.5 + hash(i + 9))), ang = Math.atan2(dy, dx) + Math.PI / 2;
    const at = (v, side = 0) => [mix(x, X, v) - dy * side, mix(y, Y, v) + dx * side];
    const sleeve = [at(0.5, 2), [...at(0.95, 30 * s), 1], [...at(0.95, -30 * s), 1], at(0.5, -2)];
    P.fill(sleeve, { col: "#f2167f", col2: "#560448", grad: [...at(1), ...at(0.5)], hard: 0.5, ink: INK, inkW: 3.4, a1: 0.95 });
    P.fill(tube([[...at(0.82), 24 * s], [...at(0.96), 30 * s]]), { col: "#c4f21c", ink: INK, inkW: 3.4 });
    for (const [d, col] of [[-48, "#ffffff"], [46, "#eeff7a"], [-66, INK], [68, INK]]) P.line([at(0.2, d * s * 0.5), at(0.9, d * s)], [0, d % 2 ? 4 : 8, 0], col);
    hand(P, "fist", X, Y, ang, s, { mirror: i % 2 === 0, rim });
  }
}

// ---- silhouettes -----------------------------------------------------------------------------------------------------------------
// the whole figure as flat shapes, for silhouettes and for the heavy outline a small figure needs
export function silhouette(pose = "drop") {
  const A = ARMS[pose], tip = lean(LEAN[pose]), bent = (q) => q.map((p) => [...tip(p[0], p[1]), p[2] ?? 0]);
  const headShape = [[558, 130], [508, 68], [484, 14, 1], [528, -30, 1], [782, -59, 1], [812, -22, 1], [776, 52], [724, 120], [772, 250], [776, 310], [720, 380], [560, 380], [504, 310], [508, 250]];
  const coat = [[514, 390, 1], [384, 394, 1], [368, 444], [498, 560], [508, 760], [330, 1090, 1], [500, 1150, 1], [590, 900], [640, 780], [712, 900], [890, 1070], [1070, 1120, 1], [1010, 1010], [1130, 940, 1], [850, 850], [772, 740], [790, 560], [912, 444], [896, 394, 1], [766, 390, 1], [856, 298, 1], [720, 340], [560, 340], [424, 298, 1]];
  const limbs = (pose === "barrage" ? [] : Object.values(A)).map(([s, e, w]) => bent(tube([[...s, 58], [...e, 44], [...w, 34]])));
  const stand = Object.values(LEGS[pose]).flatMap(([hip, knee, [ax, ay]], i) => [tube([hip, knee, [ax, ay, 34]]), [[ax - 34, ay - 20], [ax + 34, ay - 20], [ax + 52 + (i ? 46 : -46), FOOT, 1], [ax - 52 + (i ? 46 : -46), FOOT, 1]]]);
  return [bent(coat), bent(TORSO), bent(headShape), ...limbs, ...stand];
}
export const SILHOUETTE = silhouette();
export { flip };

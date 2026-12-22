// PLUMB's head in four views, the drawn face of a seal: round skull, cream whisker pads, big lidded violet eyes, blush, the flat
// indigo crest and the gold line. Head-sheet coordinates: the skull is x 505..775, y 96..392.
import { mix } from "../painter.js";
import { hash, sealHead, SKULL, turn } from "./seal-head.js";
import { GOLD, INK, RIM, SIDES, SKIN } from "./plumb-body.js";

export const HAIR = { lit: "#6f5cff", mid: "#3d2bc4", dark: "#23167c", deep: "#110a42", hi: "#c3bcff" };
export const VIOLET = { base: "#9440ff", dark: "#1d0648", hot: [1.45, 0.7, 2.5] };
const FUR = { base: "#bdb6c6", dark: "#7d7396", light: "#ded7e2", pale: "#fff0da" };
const PINK = "#ff6ba8";
// ---- the crest -------------------------------------------------------------------------------------------------------------------
// the flat top: dead straight, set a little higher on the right
const cut = (x) => 14 - (x - 484) * 0.11;
const LEFT = [[544, 160, 1], [532, 118], [508, 68], [484, cut(484), 1]], RIGHT = [[812, cut(812), 1], [776, 52], [750, 104], [738, 156, 1]];
// the front edge falls in sharp points onto the brow
const HAIRLINE = [[738, 156, 1], [722, 126, 1], [708, 144, 1], [690, 114, 1], [668, 136, 1], [652, 112, 1], [640, 154, 1], [624, 111, 1], [606, 134, 1], [592, 114, 1], [574, 146, 1], [560, 128, 1], [544, 160, 1]];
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
  // the shine, broken and running with the hair
  const s = (u) => [mix(mx, a + tw * 0.75, u), mix(my, ya, u)];
  P.line([s(0.02), s(0.2), s(0.4)], [0, 9, 0], HAIR.hi, C);
  P.line([s(0.5), s(0.6), s(0.68)], [0, 6, 0], HAIR.hi, C);
}
export function crest(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o;
  // the flat top, seen a little from above
  const top = [[484, cut(484), 1], [524, cut(524) - 28, 1], [784, cut(784) - 28, 1], [812, cut(812), 1], [648, cut(648) + 4]];
  P.fill(top, { z: 6, col: HAIR.lit, col2: HAIR.mid, grad: [600, -44, 740, 0], hard: 0.85, jag: 20, ink: INK, inkW: 4.4, rim, rimW: 8, rimDir: [0, -1], tex: 0.4 });
  for (let i = 0; i < 70; i++) { const x = 512 + 278 * hash(i + 3), y = cut(x) - 25 + 22 * hash(i + 60); P.line([[x - 1, y], [x + (x - 640) * 0.04, y + 9]], [0, 4.2, 0], i % 3 ? HAIR.hi : HAIR.dark, { z: 6, clip: top }); }
  P.fill(SHAPE, { z: 17, col: HAIR.deep, ink: INK, inkW: 6, rim, rimW: 8, rimDir: [0.95, -0.2] });
  const opt = { t, wind, rim };
  [[584, 512, 30, -16], [700, 786, 30, 18], [606, 566, 32, -11], [680, 730, 33, 13], [642, 642, 36, -5]].forEach(([bx, tx, tw, bow], i) => lock(P, bx, tx, tw, bow, { ...opt, col: tx < 660 ? HAIR.lit : HAIR.mid, col2: tx < 660 ? HAIR.mid : HAIR.dark }, i));
  // cropped bristles standing off the level
  for (let i = 0; i < 20; i++) {
    const x = 496 + i * 16 + 6 * hash(i), h = 3 + 5 * hash(i + 30), sw = wind * 2 * Math.sin(t * 5 + i);
    P.fill([[x - 7, cut(x - 7) + 4, 1], [x + (x - 640) * 0.04 + sw, cut(x) - h, 1], [x + 7, cut(x + 7) + 4, 1]], { z: 19, col: x < 650 ? HAIR.lit : HAIR.dark, ink: INK, inkW: 2 });
  }
  const sw = wind * 8 * Math.sin(t * 4.1);
  for (const [a, b, c, w] of [[[504, 52], [484, 44], [470 + sw, 56], 5], [[806, -8], [826, -18], [842 + sw, -10], 5]]) {
    P.line([a, b, c], [w + 4, w, 0], INK, { z: 19 }); P.line([a, b, c], [w, w * 0.6, 0], HAIR.lit, { z: 19 });
  }
}
// the shaved sides: skin showing under the stubble, one razored line through each
function shaved(P, small, sides = SIDES) {
  for (const m of sides) {
    const q = m([[490, 262, 1], [498, 184], [524, 132], [570, 100], [606, 110, 1], [580, 150], [560, 200], [548, 262, 1]]);
    P.fill(q, { z: 2, clip: SKULL, col: "#2b2168", col2: "#4a3f86", grad: [560, 110, 510, 260], hard: 0.5, a1: 0.94 });
    for (let i = 0; i < (small ? 0 : 170); i++) { const x = 516 + 82 * hash(i + 7), y = 128 + 120 * hash(i + 201); P.line(m([[x, y], [x - 1, y + 4.5]]), [2.6, 0], i % 4 ? "#1c1350" : "#9d92e0", { z: 2, clip: q }); }
    P.line(m([[506, 228], [520, 190], [546, 156], [588, 126]]), [0, 4.6, 4, 0], "#d9d2dc", { z: 3, clip: SKULL });
  }
}

// ---- the face --------------------------------------------------------------------------------------------------------------------
const FACE = {
  calm: { brow: -2, open: 0.74, tilt: 2 },
  power: { brow: 7, open: 0.9, tilt: 11 },
  shout: { brow: 13, open: 1, tilt: 17 },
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
  P.fill(q, { z: 31, col: "#2a0620", ink: INK, inkW: 4.6, inkV: 0.4 });
  const C = { z: 31, clip: q };
  P.fill([[592, y(380)], [600, y(346)], [624, y(334)], [640, y(340)], [656, y(334)], [680, y(346)], [688, y(380)]], { ...C, col: "#e0447a", col2: "#8c1550", grad: [640, y(338), 640, y(372)], hard: 0.6, ink: INK, inkW: 2.4 });
  P.line([[640, y(341)], [640, y(368)]], [3.4, 0], "#8c1550", C);
  const tooth = (x, top, len, w) => P.fill([[x - w, top, 1], [x + w, top, 1], [x + w * 0.15, top + len, 1]], { ...C, col: "#fbf4ee", col2: "#cbb8cc", grad: [x, top, x + w, top + len], hard: 0.6, ink: INK, inkW: 2, wob: 0.2 });
  for (const s of [-1, 1]) {
    tooth(640 + s * 52, 290, 28 * k, 9); tooth(640 + s * 33, 293, 18 * k, 9); tooth(640 + s * 15, 293, 15 * k, 8); tooth(640 + s * 67, 287, 15 * k, 6);
    tooth(640 + s * 41, y(368), -20 * k, 8); tooth(640 + s * 21, y(374), -15 * k, 8); tooth(640 + s * 6, y(376), -13 * k, 7);
  }
}
const oval = (x, y, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// a big round eye under a violet lid; side: +1 when the nose is to its right
export function eye(P, x, y, rx, ry, o) {
  const { open, tilt, side, glow, look = [0, 0], clip } = o;
  if (open < 0.09) return P.line([[x - rx, y], [x, y + ry * 0.45], [x + rx, y]], [3, 11, 3], INK, { z: 24, clip });
  const q = oval(x, y, rx, ry), C = { z: 24, clip: q, wob: 0 };
  P.fill(q, { z: 24, clip, col: "#f6f0ff", ink: INK, inkW: 7, inkV: 0.5 });
  const ex = x + look[0] + side * rx * 0.08, ey = y + look[1] + ry * 0.1, r = Math.min(rx * 0.9, ry * 0.84);
  P.fill(oval(ex, ey, r, r * 1.08), { ...C, col: VIOLET.dark, col2: VIOLET.base, grad: [ex, ey - r, ex, ey + r * 0.6], hard: 0.3, ink: INK, inkW: 3 });
  P.fill(oval(ex, ey + r * 0.55, r * 0.7, r * 0.4), { ...C, col: [VIOLET.hot[0] * glow, VIOLET.hot[1] * glow, VIOLET.hot[2] * glow], soft: 4 });
  P.fill(oval(ex, ey - r * 0.02, r * 0.4, r * 0.52), { ...C, col: "#10031f" });
  P.fill(oval(ex - r * 0.38, ey - r * 0.36, r * 0.27, r * 0.3, 12), { ...C, col: [2, 1.9, 2.1] });
  P.fill(oval(ex + r * 0.38, ey + r * 0.36, r * 0.12, r * 0.12, 8), { ...C, col: [2, 1.9, 2.1] });
  // the lid, falling toward the nose
  const top = y - ry + (1 - open) * ry * 1.7 + ry * 0.2, yl = top - tilt * 0.5, yr = top + tilt;
  const l = side > 0 ? yl : yr, r2 = side > 0 ? yr : yl, edge = [[x - rx * 1.4, l - 3], [x, (l + r2) / 2 - 4], [x + rx * 1.4, r2 - 3]];
  P.fill([[x - rx * 1.6, y - ry * 2, 1], [x + rx * 1.6, y - ry * 2, 1], [edge[2][0], edge[2][1], 1], edge[1], [edge[0][0], edge[0][1], 1]], { ...C, col: "#8a63c9", col2: "#4a2a86", grad: [x, y - ry, x, top], hard: 0.5 });
  P.line(edge, [9, 11, 9], INK, C);
  P.line([[x - side * rx * 0.86, (side > 0 ? yl : yl) - 1], [x - side * (rx + 13), y - ry * 0.5]], [8, 0], INK, { z: 24 });
  P.fill(oval(x, y + ry * 0.2, rx * 1.9, ry * 1.6), { z: 24, col: [VIOLET.hot[0] * 0.16 * glow, 0.03, VIOLET.hot[2] * 0.16 * glow], add: 1, soft: ry, wob: 0 });
}
function blush(P, x, y, clip) {
  P.fill(oval(x, y, 30, 15), { z: 24, clip, col: PINK, a1: 0.62, soft: 7 });
  for (let i = -1; i <= 1; i++) P.line([[x + i * 14 + 5, y - 8], [x + i * 14 - 5, y + 8]], [0, 3.4, 0], "#d8286e", { z: 24, clip });
}
// sealHead's ruff, sockets and angry folds are left out, its pads swelled, its whiskers drawn in: a pup's face, not a lynx's
const pupFace = (x, y, z) => {
  if (z === -6 || z === -14 || z === 8 || z === 10 || z === 14 || z === 16 || z === 18) return [-4000, -4000];
  if (z === 26) return [640 + (x - 640) * 1.2, 268 + (y - 268) * 1.14];
  return [z === 34 ? 640 + (x - 640) * 0.86 : x, y];
};
// rounder and fuller in the cheek, shorter in the chin
const round = (x, y) => [640 + (x - 640) * (1.08 + 0.12 * Math.min(1, Math.max(0, (y - 130) / 150))), y < 300 ? y : 300 + (y - 300) * 0.84];

function front(P, o, face) {
  const { glow = 1, rim = RIM, small } = o, open = o.open ?? face.open;
  // sway: the whisker ends swing on their own
  const face2 = o.sway ? (x, y, z) => { const [px, py] = pupFace(x, y, z); return [px, z === 34 ? py + o.sway * Math.max(0, Math.abs(x - 640) - 45) * 0.22 : py]; } : pupFace;
  P.with(round, () => {
    crestBack(P);
    P.with(face2, () => sealHead(P, { t: o.t, glow, rim, four: false, open: 0, grin: 0, pal: { fur: FUR.base, dark: FUR.dark, light: FUR.light, pale: FUR.pale, ink: INK, eye: VIOLET.base, nose: "#2c2040", ...o.pal } }));
    shaved(P, small);
    for (const s of [-1, 1]) { eye(P, 640 + s * (small ? 73 : 71), 210, small ? 42 : 37, small ? 38 : 34, { open, tilt: face.tilt, side: -s, glow, look: o.look }); blush(P, 640 + s * 100, 266, SKULL); }
    brows(P, face.tilt * 0.8);
    mark(P, glow);
    if (o.expression === "shout") maw(P, (o.jaw ?? 1) * 0.8);
    crest(P, o);
  });
}

// ---- turned heads, all facing screen right -----------------------------------------------------------------------------------------
const skin = (P, q, o) => P.fill(q, { col: FUR.base, col2: FUR.dark, grad: [640, 250, 640, 100], hard: 0.4, ink: INK, inkW: 6, inkV: 0.6, rim: o.rim ?? RIM, rimW: 9, rimDir: [-0.8, -0.3], tex: 0.3 });
const pad = (P, x, y, rx, ry, clip) => {
  P.fill(oval(x, y, rx, ry), { clip, col: FUR.pale, col2: "#d9c8d2", grad: [x, y - ry, x, y + ry], hard: 0.8 });
  // inked underneath only, so it grows out of the head and is not a disc laid on it
  P.line(Array.from({ length: 9 }, (_, i) => [x + rx * Math.cos(0.15 + i * 0.33), y + ry * Math.sin(0.15 + i * 0.33)]), [0, 4, 0], INK, { clip });
  for (let i = 0; i < 7; i++) P.fill(oval(x - rx * 0.45 + (i % 4) * rx * 0.3 + (i > 3 ? rx * 0.15 : 0), y - 4 + (i > 3 ? 14 : 0), 2.4, 2.4, 6), { col: INK, z: 30 });
};
const whiskers = (P, list, t) => list.forEach(([a, b, c], i) => { const w = 3 * Math.sin(t * 3 + i); P.line([a, [b[0], b[1] + w], [c[0], c[1] + 2 * w]], [3, 2.4, 0], i % 2 ? "#fff6ea" : INK); });
const nose = (P, q, hi) => { P.fill(q, { col: "#2c2040", col2: "#5a4a78", grad: [q[0][0], q[2][1], q[0][0], q[0][1] - 10], hard: 0.7, ink: INK, inkW: 4 }); P.line(hi, [0, 4, 0], "#cfc6e8"); };
const brow = (P, q) => P.fill(q, { col: HAIR.dark, col2: HAIR.deep, grad: [q[0][0], q[0][1], q[1][0], q[1][1] + 20], hard: 0.9, ink: INK, inkW: 4 });
const lift = (f, draw, P) => P.with(f, draw);
// three quarters: the far eye narrow at the edge, the muzzle pushed out past the cheek
function quarter(P, o, face) {
  const { glow = 1, t = 0, small } = o, open = o.open ?? face.open, tl = face.tilt;
  const Q = [[630, 96], [712, 104], [768, 142], [790, 198], [788, 240], [804, 268], [830, 292], [828, 322], [804, 348], [752, 374], [690, 396], [606, 390], [536, 362], [498, 302], [494, 222], [514, 156], [560, 112]];
  lift((x, y) => [x - 34, y], () => crestBack(P), P);
  skin(P, Q, o);
  P.fill([[470, 140], [566, 140], [540, 240], [566, 320], [650, 410], [470, 410]], { clip: Q, col: FUR.dark, a1: 0.8, soft: 2 });
  P.fill(oval(700, 290, 110, 74), { clip: Q, col: FUR.light, soft: 22 });
  lift((x, y) => [x + 22, y], () => shaved(P, small, [SIDES[0]]), P);
  pad(P, 796, 304, 30, 30, Q);
  pad(P, 764, 314, 56, 39, Q);
  if (o.expression === "shout") lift((x, y) => [792 + (x - 640) * 0.6, 328 + (y - 296) * 0.7], () => maw(P, 0.7), P);
  else { P.line([[802, 290], [798, 310], [776, 326], [750, 328]], [3, 5, 4, 0], INK); P.line([[798, 310], [814, 322], [830, 318]], [4, 3, 0], INK); }
  nose(P, [[776, 262], [798, 252], [828, 260], [826, 276], [806, 290], [784, 278]], [[786, 262], [800, 258], [814, 262]]);
  eye(P, 672, 222, small ? 41 : 37, small ? 38 : 35, { open, tilt: tl, side: 1, glow, look: o.look });
  eye(P, 772, 214, 17, 32, { open, tilt: tl * 0.6, side: -1, glow, clip: Q });
  blush(P, 648, 280, Q);
  brow(P, [[618, 170 - tl, 1], [668, 164 - tl * 0.4], [724, 186 + tl * 0.7, 1], [716, 200 + tl * 0.8, 1], [622, 184 - tl, 1]]);
  brow(P, [[752, 184 + tl * 0.7, 1], [794, 168 - tl * 0.5, 1], [794, 182 - tl * 0.4, 1], [756, 198 + tl * 0.7, 1]]);
  lift((x, y) => [x + 100, y], () => mark(P, glow), P);
  whiskers(P, [[[728, 306], [660, 300], [590, 316]], [[730, 320], [668, 328], [602, 356]], [[736, 332], [690, 352], [640, 390]], [[826, 300], [868, 298], [900, 308]], [[822, 316], [860, 326], [884, 348]]], t);
  lift((x, y) => [658 + (x - 640) * (x < 640 ? 1.05 : 0.9), y + (x - 640) * 0.05], () => crest(P, o), P);
}
// profile
function side(P, o, face) {
  const { glow = 1, t = 0, rim = RIM, small } = o, open = o.open ?? face.open, tl = face.tilt;
  const Q = [[620, 98], [696, 110], [746, 150], [766, 202], [776, 240], [820, 250], [866, 272], [872, 308], [848, 336], [800, 344], [762, 370], [696, 396], [610, 392], [540, 358], [508, 292], [510, 200], [546, 134]];
  skin(P, Q, o);
  P.fill([[470, 180], [552, 170], [548, 280], [600, 350], [700, 372], [820, 330], [870, 340], [830, 420], [470, 420]], { clip: Q, col: FUR.dark, a1: 0.7, soft: 2 });
  P.fill(oval(700, 280, 90, 62), { clip: Q, col: FUR.light, soft: 20 });
  pad(P, 820, 310, 54, 35);
  if (o.expression === "shout") lift((x, y) => [820 + (x - 640) * 0.55, 334 + (y - 296) * 0.7], () => maw(P, 0.7), P);
  else P.line([[866, 302], [842, 332], [794, 336], [762, 324]], [3, 5, 4, 0], INK);
  nose(P, [[842, 256], [864, 250], [884, 264], [878, 284], [860, 288], [846, 274]], [[852, 258], [866, 256], [876, 264]]);
  eye(P, 708, 222, 29, small ? 38 : 35, { open, tilt: tl, side: 1, glow, look: o.look });
  blush(P, 678, 282, Q);
  brow(P, [[662, 170 - tl, 1], [712, 164], [764, 188 + tl * 0.7, 1], [756, 202 + tl * 0.8, 1], [666, 184 - tl, 1]]);
  P.line([[748, 152], [760, 196], [772, 232]], [9, 8, 2], GOLD.base);
  P.line([[748, 152], [772, 232]], [2.4, 2], GOLD.hot);
  P.line([[552, 232], [566, 218], [576, 238], [564, 250]], [2, 7, 5, 0], INK);
  whiskers(P, [[[804, 306], [736, 300], [660, 320]], [[806, 320], [744, 332], [674, 368]], [[846, 318], [884, 320], [912, 336]], [[836, 328], [866, 344], [884, 372]]], t);
  // the crest from the side: the same dead level, the clumps swept forward to it
  const C = [[550, 196, 1], [504, 150], [482, 70], [476, 2, 1], [522, -28, 1], [822, -50, 1], [814, -10, 1], [776, 56], [752, 154, 1], [726, 128, 1], [706, 150, 1], [680, 120, 1], [620, 128, 1], [586, 160]];
  P.fill(C, { col: HAIR.mid, col2: HAIR.deep, grad: [700, 20, 540, 180], hard: 0.6, jag: 22, ink: INK, inkW: 6, rim, rimW: 9, rimDir: [0.4, -0.9], tex: 0.3 });
  P.fill([[476, 2, 1], [522, -28, 1], [822, -50, 1], [814, -18, 1], [520, 4, 1]], { col: HAIR.lit, ink: INK, inkW: 4 });
  for (let i = 0; i < 6; i++) { const x = 500 + i * 56 + 10 * hash(i); P.line([[x + 4, 150 - i * 5], [x + 12, 70], [x + 36, -4 - i * 4]], [0, 9, 0], i % 2 ? HAIR.lit : HAIR.deep, { clip: C }); }
  for (let i = 0; i < 6; i++) { const x = 496 + i * 52 + 8 * hash(i + 2), y = 44 - i * 6; P.line([[x + 4, y + 52], [x + 10, y + 22], [x + 20, y - 4]], [0, 10, 0], HAIR.hi, { clip: C }); P.line([[x + 1, y + 84], [x + 3, y + 66]], [0, 7, 0], HAIR.hi, { clip: C }); }
  for (let i = 0; i < (small ? 0 : 90); i++) { const x = 516 + 130 * hash(i + 7), y = 170 + 90 * hash(i + 201); P.line([[x, y], [x - 2, y + 5]], [2.6, 0], i % 4 ? "#1c1350" : "#9d92e0", { clip: Q }); }
}
// for a small figure: the same drawing with its ink pressed harder and the dots left out
const bold = (P, k) => ({
  with: (f, d) => P.with(f, d),
  fill: (pts, o = {}) => { if (o.z !== 30) P.fill(pts, { ...o, inkW: (o.inkW ?? 0) * k }); },
  line: (pts, w, col, o) => P.line(pts, Array.isArray(w) ? w.map((v) => v * k) : w * k, col, o),
});
// options: view (front, quarter, side), flip, t, wind, yaw, pitch, roll, expression (calm, power, shout), glow, rim,
// look [x, y], open, jaw, small (for a figure under 600 px)
export function head(P, o = {}) {
  const { view = "front", expression = "power" } = o, face = FACE[expression], Q = o.small ? bold(P, 1.7) : P;
  const draw = { front, quarter, side }[view];
  Q.with(turn(o), () => (o.flip ? Q.with((x, y) => [1280 - x, y], () => draw(Q, o, face)) : draw(Q, o, face)));
}

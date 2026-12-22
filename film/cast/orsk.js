// ORSK, the Horizon King, an original character of this site: ram's horns, a midnight storm mane, a ringed and braided beard,
// amber eyes, crimson and bronze under a white-hot sun. This file is the head; the body is orsk-body.js.
import { mix } from "../painter.js";
import { CX, both, flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#170a14";
export const RIM = "#fff0c4";
export const MANE = { lit: "#3f5fae", mid: "#27387c", dark: "#171f4e", deep: "#0b0d28", hi: "#8ec2ff" };
export const BRONZE = { hot: [1.3, 0.95, 0.6], lit: "#c4864c", base: "#83482a", dark: "#4f2519", deep: "#2a100d" };
export const CRIMSON = { lit: "#ee3f34", base: "#b21620", dark: "#6f0a1f", deep: "#380414" };
export const HORN = { lit: "#ffe9ba", base: "#d3a064", dark: "#7c4326", deep: "#47231a" };

const FACE = {
  calm: { open: 0.82, grin: 0, roar: 0, lift: 0, knit: 2, glow: 0.9 },
  power: { open: 1, grin: 0, roar: 0, lift: -2, knit: 13, glow: 1.5 },
  shout: { open: 0.74, grin: 0, roar: 1, lift: -6, knit: 21, glow: 1.3 },
};

// the pup's head is round and wide
export const wide = (x, y) => [CX + (x - CX) * 1.1, y];
// and big on a small body: head, horns and hair grow about the neck
export const BIG = 1.24;
const NECK = 400;
export const big = (x, y) => [CX + (x - CX) * BIG, NECK + (y - NECK) * BIG, BIG];
export const unbig = (x, y) => [CX + (x - CX) / BIG, NECK + (y - NECK) / BIG, 1 / BIG];
// a camera set for the unscaled head, moved so the big head lands on the same pixels
export const bigCam = ({ x, y, zoom, ...rest }) => ({ ...rest, x: CX + (x - CX) * BIG, y: NECK + (y - NECK) * BIG, zoom: zoom / BIG });

const lerp = (a, b, s) => [mix(a[0], b[0], s), mix(a[1], b[1], s)];
const add = (p, n, k) => [p[0] + n[0] * k, p[1] + n[1] * k];

// A blown mass of hair as ONE outline. list: [valleyX, valleyY, tipX, tipY, bend]; bend arcs both edges the same way, so each
// tongue reads as a lock and not as a leaf. base: what closes the outline after the last tip.
export function tongues(list, base, { t = 0, wind = 1, sway = 1, seed = 0 } = {}) {
  const pts = [], locks = [];
  list.forEach(([x, y, tx, ty, bend], i) => {
    const v0 = [x, y], v1 = i + 1 < list.length ? [list[i + 1][0], list[i + 1][1]] : [base[0][0], base[0][1]];
    const tip = [tx + wind * sway * (11 * Math.sin(t * 5.1 + i * 1.7 + seed) + 5 * Math.sin(t * 11.3 + i * 2.9)), ty + wind * sway * 9 * Math.cos(t * 4.3 + i * 2.1 + seed)];
    const m = lerp(v0, v1, 0.5), l = Math.hypot(tip[0] - m[0], tip[1] - m[1]) || 1, n = [(tip[1] - m[1]) / l, -(tip[0] - m[0]) / l];
    pts.push([x, y, 1], add(lerp(v0, tip, 0.34), n, bend * 0.85), add(lerp(v0, tip, 0.7), n, bend * 0.9), [...tip, 1], add(lerp(tip, v1, 0.3), n, bend * 0.8), add(lerp(tip, v1, 0.66), n, bend * 0.7));
    locks.push({ v0, v1, m, tip, n, bend });
  });
  pts.push(...base);
  return { pts, locks };
}

// hard two-tone inside each tongue: a dark wedge on its underside, a tapered light and two strands on top
function strands(P, { pts, locks }, z, { dark = MANE.deep, hi = MANE.hi, every = 1, w = 9 } = {}) {
  locks.forEach(({ v0, v1, m, tip, n, bend }, i) => {
    const [up, low] = v0[1] + v0[0] * 0.3 < v1[1] + v1[0] * 0.3 ? [v0, v1] : [v1, v0];
    const on = (from, s, pull = 0.3, k = 1) => add(lerp(lerp(from, tip, s), lerp(m, tip, s), pull), n, bend * k * Math.sin(Math.PI * s));
    P.fill([low, on(low, 0.45, -0.2), on(low, 0.75, 0), [...tip, 1], on(low, 0.6, 0.75), on(low, 0.25, 0.9)], { z, clip: pts, col: dark, a1: 0.9 });
    if (i % every === 0) P.line([on(up, 0.2, 0.28), on(up, 0.42, 0.34), on(up, 0.62, 0.3), on(up, 0.84, 0.25)], [0, w, w * 0.45, 0], hi, { z, clip: pts, a1: 0.9 });
    P.line([on(up, 0.12, 0.75), on(up, 0.45, 0.75), on(up, 0.78, 0.6)], [0, 3.2, 0], INK, { z, clip: pts });
    P.line([on(low, 0.2, 0.55), on(low, 0.5, 0.45), on(low, 0.9, 0.4)], [0, 2.6, 0], INK, { z, clip: pts, a1: 0.8 });
  });
}

const MANE_OUT = [
  [566, 462, 398, 528, -26], [500, 408, 350, 398, -32], [486, 318, 420, 266, -18], [492, 204, 414, 66, -30],
  [532, 112, 566, -4, 30], [606, 70, 752, -30, 40], [690, 64, 912, 4, 46], [758, 100, 1058, 88, 52],
  [800, 164, 1150, 224, 58], [806, 246, 1078, 356, 46], [792, 326, 1010, 500, 40], [724, 400, 826, 556, 26], [640, 440, 636, 530, 10],
];
// the second head of hair lies inside the first, its tips between the outer ones
const MANE_IN = MANE_OUT.map(([x, y, tx, ty, b], i) => {
  const [, , ux, uy] = MANE_OUT[Math.min(MANE_OUT.length - 1, i + 1)], k = 0.83;
  return [640 + (x - 640) * 0.84, 250 + (y - 250) * 0.84, 640 + ((tx + ux) / 2 - 640) * k, 250 + ((ty + uy) / 2 - 250) * k, b * 0.8];
});
export const maneOutline = (o = {}) => tongues(MANE_OUT, [[566, 462, 1]], o);

// the storm mane behind head and shoulders, streaming to the screen's right
export function maneBack(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o;
  P.with(big, () => P.with(wide, () => P.with(turn(o), () => {
    const outer = maneOutline(o), inner = tongues(MANE_IN, [[MANE_IN[0][0], MANE_IN[0][1], 1]], { t, wind, sway: 0.6, seed: 4 });
    // loose strands tearing off in the wind
    [[[780, 120], [960, 20], [1120, 34], 20], [[800, 210], [1010, 130], [1224, 160], 24], [[760, 360], [900, 468], [1110, 466], 18]].forEach(([a, b, c, w], i) => {
      const s = wind * 14 * Math.sin(t * 5 + i * 2);
      P.line([a, [b[0], b[1] + s * 0.4], [c[0], c[1] + s]], [w * 1.7, w * 1.2, 0], INK, { z: -32 });
      P.line([a, [b[0], b[1] + s * 0.4], [c[0] - 8, c[1] + s]], [w, w * 0.7, 0], MANE.dark, { z: -32 });
    });
    P.fill(outer.pts, { z: -30, col: MANE.dark, col2: MANE.mid, grad: [720, 300, 620, -10], hard: 0.55, ink: INK, inkW: 4.6, rim, rimW: 7, rimDir: [0.55, -0.85], tex: 0.2 });
    strands(P, outer, -30, { dark: MANE.deep, w: 10 });
    P.fill(inner.pts, { z: -26, col: MANE.mid, col2: MANE.dark, grad: [620, 120, 760, 380], hard: 0.7, ink: INK, inkW: 3, tex: 0.2 });
    strands(P, inner, -26, { dark: MANE.dark, hi: MANE.lit, every: 2, w: 8 });
    // the broken ring of light round the crown
    const ring = [];
    for (let i = 0; i <= 14; i++) { const a = -1.25 + i * 0.19, r = 170; ring.push([CX + r * Math.sin(a), 216 - r * 0.92 * Math.cos(a) - (i % 2 ? 15 : 0), 1]); }
    for (let i = 14; i >= 0; i--) { const a = -1.25 + i * 0.19, r = 156 - (i % 3 === 0 ? 14 : 0); ring.push([CX + r * Math.sin(a), 222 - r * 0.92 * Math.cos(a), 1]); }
    P.fill(ring, { z: -26, clip: outer.pts, col: MANE.hi, a1: 0.8, wob: 0.4 });
  })));
}

// one ram's horn, curling from the brow over, out, down and back in toward the cheek
const hornShape = () => {
  const C = [452, 188], N = 26;
  const spine = (u) => { const th = -0.42 - 5.15 * u, r = 120 - 62 * u; return [C[0] + r * Math.cos(th) - 8 * (1 - u), C[1] + r * Math.sin(th) * 0.98]; };
  const half = (u) => 39 * (1 - u) ** 0.72 + 1;
  const at = (u, s) => { const a = spine(Math.max(0, u - 0.02)), b = spine(Math.min(1, u + 0.02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, p = spine(u); return [p[0] - ((b[1] - a[1]) / l) * s * half(u), p[1] + ((b[0] - a[0]) / l) * s * half(u)]; };
  const U = Array.from({ length: N }, (_, i) => i / N);
  return { at, q: [...U.map((u) => at(u, 1)), [...spine(1), 1], ...[...U].reverse().map((u) => at(u, -1))] };
};
export const HORNS = [hornShape().q, flip(hornShape().q)];

function horn(P, m, rim) {
  const { at, q: left } = hornShape(), q = m(left), flipped = m === flip, L = (pts) => m(pts), C = { z: 4, clip: q };
  P.fill(q, { z: 4, col: HORN.base, col2: HORN.lit, grad: flipped ? [850, 240, 770, 100] : [520, 230, 420, 80], hard: 0.9, jag: 10, ink: INK, inkW: 4.6, inkV: 0.7, shade: HORN.dark, shadeW: 26, rim, rimW: 7, tex: 0.3 });
  // the inner face of the curl stays in shadow
  const U = [0.02, 0.14, 0.28, 0.42, 0.56, 0.7, 0.84];
  P.fill(L([...U.map((u) => at(u, -0.28)), ...[...U].reverse().map((u) => at(u, -1.2))]), { ...C, col: HORN.dark, a1: 0.72 });
  for (let i = 0; i < 9; i++) {
    const u = 0.05 + i * 0.1;
    P.fill(L([at(u, 1.1), at(u + 0.018, 0.1), [...at(u + 0.008, -0.6), 1], at(u + 0.03, 0.1), at(u + 0.016, 1.1)]), { ...C, col: HORN.dark, a1: 0.9 });
    P.line(L([at(u + 0.04, 0.9), at(u + 0.05, 0.3), at(u + 0.046, -0.1)]), [0, 3.6 * (1 - u) + 1, 0], HORN.lit, C);
  }
  P.line(L([at(0.05, 0.62), at(0.22, 0.6), at(0.42, 0.58), at(0.62, 0.5), at(0.8, 0.3)]), [0, 7, 6, 3, 0], "#fff8dc", { ...C, a1: 0.9 });
  // a bronze ring shrunk onto each horn
  const band = L([at(0.17, 1.14), at(0.19, 0), at(0.175, -1.14), [...at(0.245, -1.16), 1], at(0.26, 0), [...at(0.24, 1.16), 1]]);
  P.fill(band, { z: 5, col: BRONZE.base, col2: BRONZE.lit, grad: [...m([at(0.215, -1)])[0], ...m([at(0.215, 0.8)])[0]], hard: 0.9, ink: INK, inkW: 3, rim, rimW: 4 });
  P.line(L([at(0.215, 1), at(0.228, 0), at(0.215, -1)]), [3, 3, 3], BRONZE.dark, { z: 5 });
}

// the crest thrown back off the brow, and the bronze diadem: the sun coming up over a horizon
const CREST = [[524, 170, 500, 62, -12], [536, 118, 598, 24, 24], [590, 100, 706, 14, 30], [648, 94, 806, 34, 32], [712, 106, 874, 100, 28], [752, 136, 846, 200, 16]];
function crown(P, { t = 0, wind = 1, rim, glow = 1 }) {
  const c = tongues(CREST, [[758, 172, 1], [700, 142], [640, 136], [580, 142], [524, 170, 1]], { t, wind, sway: 0.7, seed: 9 });
  P.fill(c.pts, { z: 7, col: MANE.mid, col2: MANE.lit, grad: [660, 150, 610, 40], hard: 0.8, jag: 20, ink: INK, inkW: 3.6, rim, rimW: 6, rimDir: [0.55, -0.85], tex: 0.2 });
  strands(P, c, 7, { dark: MANE.dark, w: 8 });

  const band = [[520, 158, 1], [548, 141], [594, 129], [640, 126], [686, 129], [732, 141], [760, 158, 1], [754, 176], [724, 160], [684, 149], [640, 146], [596, 149], [556, 160], [526, 176]];
  P.fill(band, { z: 9, col: BRONZE.base, col2: BRONZE.lit, grad: [600, 172, 670, 122], hard: 0.9, ink: INK, inkW: 3.2, shade: BRONZE.dark, shadeW: 10, rim, rimW: 4 });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = CX + s * (40 + i * 22), y = 138 + 0.0021 * (x - CX) ** 2; P.fill([[x - 6, y + 5, 1], [x, y - 6, 1], [x + 6, y + 5, 1]], { z: 9, col: CRIMSON.base, ink: INK, inkW: 1.4, wob: 0.3 }); }
  const rays = [];
  for (let i = 0; i <= 12; i++) { const a = -1.57 + (i / 12) * 3.14, r = i % 2 ? 29 : i % 4 ? 42 : 54; rays.push([CX + r * Math.sin(a), 142 - r * Math.cos(a), 1]); }
  P.fill([...rays, [680, 150, 1], [600, 150, 1]], { z: 11, col: BRONZE.lit, col2: BRONZE.base, grad: [620, 100, 670, 150], hard: 0.85, ink: INK, inkW: 2.8 });
  const half = (r) => [...Array.from({ length: 9 }, (_, i) => { const a = -1.57 + (i / 8) * 3.14; return [CX + r * Math.sin(a), 143 - r * Math.cos(a)]; }), [CX + r, 144, 1], [CX - r, 144, 1]];
  P.fill(half(19), { z: 12, col: "#b83a06", col2: "#ffd14a", grad: [640, 122, 640, 144], hard: 0.55, ink: INK, inkW: 2.6 });
  P.fill([[630, 133], [635, 129], [637, 134], [632, 138]], { z: 12, col: [2.3, 2.2, 1.9], wob: 0 });
  P.line([[596, 147], [640, 148], [684, 147]], [0, 6, 0], BRONZE.hot, { z: 13 });
  P.fill(half(36), { z: 12, col: [0.9 * Math.max(0, glow - 0.6), 0.45 * Math.max(0, glow - 0.6), 0.1], add: 1, soft: 24, wob: 0 });
}

function brows(P, { knit, lift }) {
  for (const m of [(p) => p, flip]) {
    const y = lift, b = [[620, 196 + y + knit, 1], [598, 172 + y + knit * 0.65], [568, 154 + y + knit * 0.25], [536, 148 + y], [480, 126 + y, 1], [506, 154 + y], [488, 160 + y, 1], [524, 170 + y], [556, 170 + y + knit * 0.2], [582, 180 + y + knit * 0.55], [603, 195 + y + knit * 0.85]];
    const q = m(b);
    P.fill(q, { z: 18, col: MANE.dark, col2: MANE.mid, grad: [560, 182 + y, 560, 146 + y], hard: 0.9, jag: 14, ink: INK, inkW: 3.2 });
    P.line(m([[598, 182 + y + knit * 0.75], [568, 162 + y + knit * 0.25], [534, 156 + y], [500, 140 + y]]), [0, 5, 3, 0], MANE.hi, { z: 19, clip: q, a1: 0.9 });
    for (let i = 0; i < 5; i++) { const u = i / 4, x = mix(520, 598, u), yy = mix(164, 186 + knit * 0.75, u * u) + y; P.line(m([[x + 6, yy + 5], [x - 8, yy - 3], [x - 24, yy - 9]]), [4.5, 2.4, 0], INK, { z: 19, clip: q, a1: 0.8 }); }
  }
}

// the war cry: a tall maw over the closed muzzle; j: how far the jaw has dropped, above 1 is the overshoot
function roar(P, t, j) {
  const q = 2 * Math.sin(t * 31), drop = (pts) => pts.map(([x, y, c]) => [x, 290 + (y - 290) * (y > 290 ? j : 1), c]);
  const top = [[562, 283, 1], [588, 295], [614, 297], [640, 290, 1], [666, 297], [692, 295], [718, 283, 1]];
  const maw = drop([...top, [722, 314], [708, 354 + q], [680, 380 + q], [640, 390 + q], [600, 380 + q], [572, 354 + q], [558, 314]]);
  const chin = drop([[548, 300], [552, 354], [580, 392 + q], [640, 410 + q], [700, 392 + q], [728, 354], [732, 300], [704, 342], [640, 360], [576, 342]]);
  P.fill(chin, { z: 16, col: "#cbbfb8", col2: "#8d7c88", grad: [640, 352, 640, 402], ink: INK, inkW: 3, tex: 0.3 });
  P.fill(maw, { z: 22, col: "#2a0410", col2: "#8a1626", grad: [640, 300, 640, 382], hard: 0.4, ink: INK, inkW: 5, inkV: 0.3 });
  P.fill(drop([[590, 372], [608, 350], [630, 345], [640, 354], [650, 345], [672, 350], [690, 372], [662, 388], [618, 388]]), { z: 23, clip: maw, col: "#e2505c", col2: "#96233b", grad: [640, 350, 640, 388], hard: 0.6, ink: INK, inkW: 2.2 });
  P.line(drop([[640, 356], [640, 368], [640, 382]]), [0, 3.4, 0], "#7a1430", { z: 23 });
  // the pup's teeth: small, blunt pegs, none longer than the rest
  const tooth = (x, y, h) => P.fill([[x - 6.5, y, 1], [x + 6.5, y, 1], [x + 5.5, y + h * 0.7], [x, y + h], [x - 5.5, y + h * 0.7]], { z: 24, clip: maw, col: "#fff8ea", col2: "#d9b3a4", grad: [x - 4, y, x + 4, y + h], hard: 0.6, ink: INK, inkW: 1.6, inkV: 0.3, wob: 0.3 });
  const low = (y) => 290 + (y + q - 290) * j;
  for (const s of [-1, 1]) {
    [[9, 290], [23, 293], [37, 293], [51, 290]].forEach(([dx, y], i) => tooth(CX + s * dx, y, 15 - i));
    [[9, 388], [23, 385], [37, 379]].forEach(([dx, y]) => tooth(CX + s * dx, low(y), -11));
  }
}

// jaw beard, moustache and three bronze-ringed braids. drop: 0..1, the jaw open
const BEARD = [[772, 258, 826, 356, -10], [774, 346, 836, 444, -14], [738, 398, 772, 488, -12], [690, 422, 704, 500, -9], [642, 432, 628, 488, -8], [596, 424, 556, 486, -12], [552, 396, 496, 452, -14], [520, 346, 466, 372, -12]];
function beard(P, { t = 0, wind = 1, rim, drop = 0 }) {
  const open = (x, y) => [x, y + drop * 66 * Math.max(0, 1 - ((x - CX) / 175) ** 2) * Math.min(1, Math.max(0, (y - 290) / 45))];
  P.with(open, () => {
    const b = tongues(BEARD, [[508, 258, 1], [526, 304], [568, 338], [612, 348], [640, 340], [668, 348], [712, 338], [754, 304], [772, 258, 1]], { t, wind, sway: 0.5, seed: 2 });
    P.fill(b.pts, { z: 24, col: MANE.dark, col2: MANE.mid, grad: [700, 440, 580, 300], hard: 0.8, jag: 20, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.95, -0.2], tex: 0.25 });
    strands(P, b, 24, { dark: MANE.deep, w: 7 });
    for (let i = 0; i < 15; i++) { const u = i / 14, x = mix(524, 756, u), y = 322 + 30 * Math.sin(u * 3.14); P.line([[x, y - 6], [x + 6 * (u - 0.5) + 6, y + 26], [x + 26 * (u - 0.5) + 16, y + 56 + 18 * hash(i)]], [0, 2.6, 0], i % 3 ? INK : MANE.lit, { z: 25, clip: b.pts }); }

    const braid = (x, y, len, w, i) => {
      const s = wind * 10 * Math.sin(t * 4.6 + i * 2), pt = (u, side = 0) => [x + u * u * (26 * wind + s) + (x - CX) * 0.3 * u + side * w * (1 - 0.45 * u), y + len * u];
      const n = 4, L = [], R = [];
      for (let k = 0; k < n; k++) {
        const u = k / n;
        L.push([...pt(u, -0.55), 1], pt(u + 0.55 / n, -1.1)); R.push([...pt(u + 0.5 / n, 0.55), 1], pt(u + 1.05 / n, 1.1));
      }
      const q = [...L, [...pt(1, -0.5), 1], [...pt(1, 0.5), 1], ...R.reverse()];
      P.fill(q, { z: 30, col: MANE.mid, col2: MANE.dark, grad: [x - w, y, x + w, y], hard: 0.95, ink: INK, inkW: 3, rim, rimW: 3.5 });
      for (let k = 0; k < n; k++) {
        const u = k / n;
        P.line([pt(u, -0.9), pt(u + 0.45 / n, -0.2), pt(u + 0.7 / n, 0.15)], [4, 2.6, 0], INK, { z: 30 });
        P.line([pt(u + 0.5 / n, 0.9), pt(u + 0.95 / n, 0.2), pt(u + 1.2 / n, -0.15)], [4, 2.6, 0], INK, { z: 30, clip: q });
        P.line([pt(u + 0.18 / n, -0.7), pt(u + 0.45 / n, -0.5), pt(u + 0.72 / n, -0.1)], [0, 3, 0], MANE.hi, { z: 30, clip: q });
      }
      const [bx, by] = pt(1);
      const tail = tongues([[bx - w * 0.5, by, bx - w * 0.8 + s + 6, by + 36, -3], [bx - 2, by + 6, bx + 8 + s, by + 46, -3], [bx + w * 0.3, by + 3, bx + w + s + 10, by + 30, -3]], [[bx + w * 0.55, by, 1], [bx - w * 0.5, by, 1]], { t, wind, sway: 0.4 });
      P.fill(tail.pts, { z: 30, col: MANE.dark, ink: INK, inkW: 2.4 });
      for (const [u, h] of [[0.5, 9], [1, 13]]) {
        const [cx, cy] = pt(u), rw = w * (1 - 0.45 * u) * 1.18;
        const ring = [[cx - rw, cy - h, 1], [cx, cy - h + 4], [cx + rw, cy - h, 1], [cx + rw * 0.92, cy + h - 4, 1], [cx, cy + h + 2], [cx - rw * 0.92, cy + h - 4, 1]];
        P.fill(ring, { z: 31, col: BRONZE.base, col2: BRONZE.lit, grad: [cx + rw * 0.1, cy, cx - rw * 0.4, cy], hard: 0.9, ink: INK, inkW: 2.6, rim, rimW: 3 });
        P.line([[cx - rw * 0.9, cy - 1], [cx, cy + 4], [cx + rw * 0.9, cy - 1]], [2.4, 2.4, 2.4], BRONZE.deep, { z: 31 });
      }
    };
    braid(570, 412, 104, 21, 0);
    braid(710, 412, 104, 21, 1);
    braid(640, 424 + 6 * drop, 134, 30, 2);
  });
  for (const m of [(p) => p, flip]) {
    const side = m === flip ? 1 : -1, s = wind * 5 * Math.sin(t * 5 + side);
    const q = m([[640, 276], [612, 280], [582, 286], [552, 304], [532, 332], [512, 356], [476 + s, 362, 1], [500, 376], [532, 368], [554, 340], [578, 314], [606, 304], [638, 294]]);
    P.fill(q, { z: 33, col: MANE.mid, col2: MANE.dark, grad: m === flip ? [700, 280, 740, 340] : [580, 280, 540, 340], hard: 0.85, jag: 12, ink: INK, inkW: 3.2, rim, rimW: 4 });
    P.line(m([[628, 282], [594, 291], [562, 308], [540, 336], [516, 362], [490, 366]]), [0, 4.6, 3.6, 0], MANE.hi, { z: 33, clip: q, a1: 0.9 });
    P.line(m([[630, 291], [600, 298], [570, 315], [548, 342], [528, 362]]), [0, 3, 2.4, 0], INK, { z: 33, clip: q });
  }
}

// o: t, wind, yaw, pitch, roll, dx, dy, expression "calm" | "power" | "shout", jaw, open, glow, rim, look [x, y], collar(P)
export function head(P, o = {}) {
  const f = FACE[o.expression ?? "calm"], glow = o.glow ?? f.glow, rim = o.rim ?? RIM, t = o.t ?? 0, wind = o.wind ?? 1;
  const jaw = f.roar * (o.jaw ?? 1);
  P.with(big, () => P.with(wide, () => P.with(turn(o), () => {
    const n = P.queue.length;
    sealHead(P, { t, open: o.open ?? f.open, grin: f.grin, glow, four: false, brow: f.knit * 0.3, look: o.look, rim, pal: { fur: "#f4ecdf", dark: "#dcc6ba", light: "#faf3e8", pale: "#fffaf0", ink: INK, eye: "#ffa20e", eyeDark: "#571a00", eyeHot: [2.2, 1.55, 0.4] } });
    // the pup's smooth round outline: no cheek tufts, one heavy line
    const own = P.queue.splice(n).filter((d) => d.z !== -14 && d.z !== -6);
    for (const d of own) if (d.z === undefined && d.inkW === 2.4) d.inkW = 6.5;
    P.queue.push(...own);
    // clean cream under the eyes, where the shared folds read as tired bags
    for (const m of [(p) => p, flip]) P.fill(m([[520, 206], [552, 208], [582, 219], [610, 219], [608, 234], [590, 252], [552, 258], [522, 238]]), { z: 13, col: "#fbf4e8", soft: 5 });
    const skull = [[640, 96], [742, 140], [775, 250], [768, 322], [720, 372], [640, 392], [560, 372], [512, 322], [505, 250], [538, 140]];
    // the sun stands high on the left: one hard shadow under the diadem and down the far side of the face
    P.fill(both([[640, 120], [520, 130], [514, 196], [546, 168], [590, 158], [622, 170], [640, 192]]), { z: 6, clip: skull, col: "#43163a", a1: 0.36 });
    P.fill([[724, 224], [800, 150], [800, 400], [640, 400], [662, 372], [704, 352], [736, 318], [746, 280], [726, 254]], { z: 25, clip: skull, col: "#43163a", a1: 0.32 });
    P.line([[760, 236], [771, 274], [764, 318], [736, 352]], [0, 8, 6, 0], "#ff9a4a", { z: 25, clip: skull, a1: 0.95 });
    // the pup's tan whisker pads and blush
    for (const x of [606, 674]) P.fill([[x - 26, 266], [x - 6, 246], [x + 20, 252], [x + 28, 270], [x + 8, 290], [x - 18, 286]], { z: 27, col: "#e9bd8c", a1: 0.5, soft: 7 });
    for (const x of [534, 746]) {
      P.fill([[x - 24, 272], [x, 260], [x + 24, 272], [x, 284]], { z: 28, clip: skull, col: "#f0707a", a1: 0.55, soft: 9 });
      for (const k of [-10, 2, 14]) P.line([[x + k - 3, 278], [x + k + 4, 265]], [0, 1.6, 0], "#b83c56", { z: 29, clip: skull, a1: 0.7 });
    }
    if (jaw) roar(P, t, jaw);
    brows(P, f);
    for (const m of [(p) => p, flip]) horn(P, m, rim);
    crown(P, { t, wind, rim, glow });
    o.collar?.(P);
    beard(P, { t, wind, rim, drop: jaw });
  })));
}
export { turn, flip, hash, CX };

// The tide colossus worn by the seal, an original sea kaiju: abyss-indigo mottled hide, a crest of glacier blades, branching
// reef-coral horns, a dragged anchor on its chain, pleated throat that carries the charge. Head and bust here; the body in -body.js.
import { mixc } from "../painter.js";
import { CX, flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#060817";
export const HIDE = { base: "#27325c", dark: "#19213f", deep: "#0c1028", lit: "#4a5c94", belly: "#8490bc", bellyDark: "#444d7a" };
export const GLOW = "#5cb2ff";
export const RIM = "#9fd8ff";
export const CORAL = { base: "#dc4f68", dark: "#7c1c46", lit: "#ff9c8c" };
const ICE = { lit: "#e4f4ff", mid: "#7ea6da", dark: "#41609e", deep: "#233363" };
const WEED = { dark: "#121a22", mid: "#253a3a", lit: "#52704f" };
// the head wears the body's cel tones, so it grows out of the neck instead of sitting on it
export const PAL = { fur: "#2e3964", dark: "#1d2648", light: "#47568c", pale: "#7c88b6", ink: INK, eye: "#7fd4ff", eyeDark: "#0a1650", eyeHot: [1.1, 1.75, 2.4], nose: "#1c2140" };

export const EXPRESSIONS = {
  calm: { grin: 0.05, brow: 1, open: 0.7, eyes: 0.8 },
  power: { grin: 0.7, brow: -4, open: 1, eyes: 1.4 },
  shout: { grin: 1.85, brow: -6, open: 0.82, eyes: 1.8 },
};
export const express = (o = {}) => ({ ...EXPRESSIONS[o.expression ?? "power"], ...o });
export const hdr = (c, k) => mixc(c, "#ffffff", 0.15).map((v) => v * k);
const M = [(p) => p, flip];
export const circle = (x, y, rx, ry = rx, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
// an outline round a chain of joints [x, y, half width]
export function limb(j) {
  const side = (s) => j.map(([x, y, w], i) => { const a = j[Math.max(0, i - 1)], b = j[Math.min(j.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * w * s, y + ((b[0] - a[0]) / l) * w * s]; });
  return [...side(1), ...side(-1).reverse()];
}

// one glacier blade: two facets either side of a ridge, a broken tooth low on the outer edge. lit 0..1
export function blade(P, x, y, ang, len, w, o = {}) {
  const { lit = 0, glow = GLOW, bend = 0.12, rim = RIM, ink = 2.4, z = -20, dim = false } = o;
  const dx = Math.sin(ang), dy = -Math.cos(ang), nx = -dy, ny = dx;
  const at = (u, s, c = 1) => { const b = bend * len * u * u; return [x + dx * len * u + nx * (s * w + b), y + dy * len * u + ny * (s * w + b), c]; };
  const q = [at(-0.12, -0.5), at(0.3, -0.46), at(0.5, -0.5), at(0.47, -0.3), at(0.74, -0.24), at(1, 0.02), at(0.66, 0.16), at(0.58, 0.46), at(0.45, 0.27), at(0.2, 0.55), at(-0.12, 0.5)];
  const on = lit > 0.01;
  // the charge count: a blade is near-black until it wakes, then flat cyan, its line intact either way
  if (dim) {
    const k = Math.min(1, lit), c = (a, b) => mixc(a, b, k);
    P.fill(q, { z, col: c("#070a1c", [0.3, 0.84, 0.95]), col2: c("#141c40", [0.3, 0.84, 0.95]), grad: [...at(0.05, 0).slice(0, 2), ...at(0.95, 0).slice(0, 2)], ink: INK, inkW: ink * 1.5, rim: c("#4a68b4", [0.75, 1.05, 1.1]), rimW: w * 0.08, rimDir: [-nx * 0.7, -ny * 0.7 - 0.7], wob: 0.4 });
    P.fill([at(0.02, -0.04), at(0.55, -0.06), at(0.96, 0.02), at(0.6, -0.18), at(0.46, -0.3), at(0.3, -0.4), at(0.02, -0.4)], { z, clip: q, col: c("#0d1330", [0.62, 0.98, 1.02]), wob: 0 });
    P.line([at(0.03, 0.02), at(0.4, -0.02), at(0.95, 0.02)], [ink * 1.3, ink, 0], c("#34467e", "#0b4a86"), { z, clip: q });
    return;
  }
  if (on) P.fill(q, { z, col: hdr(glow, 0.8), add: 1, soft: w * 0.9, a1: 0.3 * lit, wob: 0 });
  P.fill(q, { z, col: on ? mixc(ICE.deep, glow, lit) : ICE.deep, col2: on ? hdr(ICE.lit, 0.72 + 0.32 * lit) : ICE.mid, grad: [...at(0.05, 0).slice(0, 2), ...at(0.95, 0).slice(0, 2)], ink: INK, inkW: ink, rim, rimW: w * 0.09, rimDir: [-nx * 0.7, -ny * 0.7 - 0.7], tex: 0.3, wob: 0.4 });
  P.fill([at(0.02, -0.04), at(0.55, -0.06), at(0.96, 0.02), at(0.6, -0.18), at(0.46, -0.3), at(0.3, -0.4), at(0.02, -0.4)], { z, clip: q, col: on ? hdr(ICE.lit, 0.95 + 0.45 * lit) : ICE.dark, a1: on ? 0.8 : 0.9, wob: 0 });
  P.line([at(0.03, 0.02), at(0.4, -0.02), at(0.95, 0.02)], [ink * 0.9, ink * 0.7, 0], on ? [2.6, 3, 3.2] : ICE.lit, { z, clip: q, a1: 0.9 });
  for (const [u, s] of [[0.32, 0.5], [0.52, -0.5], [0.66, 0.3]]) P.line([at(u, s), at(u - 0.12, s * 0.2), at(u - 0.2, s * 0.25)], [ink * 0.7, ink * 0.4, 0], on ? [1.6, 2.4, 3] : INK, { z, clip: q, a1: 0.7 });
}

// a weed strand: a wavy stem and a ragged ribbon
export function frond(P, root, end, w, o = {}) {
  const { t = 0, seed = 0, wind = 1, z = 0 } = o, dx = end[0] - root[0], dy = end[1] - root[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const spine = Array.from({ length: 7 }, (_, i) => { const u = i / 6, a = u * u * wind * 11 * Math.sin(t * 2.4 + seed * 1.7 + u * 3) + Math.min(1, u * 2) * 0.09 * L * Math.sin(u * 7.5 + seed * 2.3); return [root[0] + dx * u + nx * a, root[1] + dy * u + ny * a]; });
  const side = (s) => spine.map(([x, y], i) => { const u = i / 6, k = s * w * 0.5 * (1 - u ** 3) * (0.8 + 0.45 * ((i + (s > 0 ? 1 : 0)) % 2)); return [x + nx * k, y + ny * k]; });
  const q = [...side(-1).slice(0, 6), [...spine[6], 1], ...side(1).slice(0, 6).reverse()];
  P.fill(q, { z, col: WEED.mid, col2: WEED.dark, grad: [root[0], root[1], end[0], end[1]], ink: INK, inkW: o.ink ?? 2, rim: o.rim, rimW: 2.4, rimDir: [nx > 0 ? nx : -nx, -0.6], tex: 0.3 });
  P.line(spine, [w * 0.14, w * 0.08, 0], WEED.lit, { z, clip: q, a1: 0.9 });
}

export function barnacles(P, x, y, n, r, seed, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = hash(seed + i) * 6.283, d = Math.sqrt(hash(seed + i + 40)) * r * 2.6, k = r * (0.45 + 0.75 * hash(seed + i + 80)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.6;
    P.fill([[X - k, Y + k * 0.55, 1], [X - k * 0.55, Y - k * 0.45], [X, Y - k * 0.6], [X + k * 0.55, Y - k * 0.45], [X + k, Y + k * 0.55, 1], [X, Y + k * 0.8]], { ...o, col: "#a8acc2", ink: INK, inkW: 1.4, shade: "#4a5072", shadeW: k * 0.9 });
    P.fill(circle(X, Y - k * 0.22, k * 0.34, k * 0.22, 8), { ...o, col: "#0c1026" });
  }
}

// the seal's mottled coat: soft rings and freckles, lighter on top
export function spots(P, clip, cx, cy, rx, ry, n, seed, o = {}) {
  for (let i = 0; i < n; i++) {
    const x = cx + (hash(seed + i) * 2 - 1) * rx, y = cy + (hash(seed + i + 500) * 2 - 1) * ry, r = 2.5 + 10 * hash(seed + i + 900) ** 2, dark = i % 3 === 0;
    P.fill(circle(x, y, r * (1 + 0.5 * hash(i + 3)), r * 0.75, 7), { ...o, clip, col: dark ? HIDE.deep : HIDE.lit, a1: dark ? 0.75 : 0.6, wob: 2 });
  }
}

export function chain(P, pts, r, o = {}) {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let d = 0, n = 0, i = 0;
  while (i < seg.length) {
    const u = d / seg[i], a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, c = (b[0] - a[0]) / seg[i], s = (b[1] - a[1]) / seg[i];
    const rot = (q) => q.map(([p, v]) => [x + p * c - v * s, y + p * s + v * c]);
    if (n % 2) P.line(rot([[-r, 0], [r, 0]]), [r * 0.5, r * 0.5], "#6e4a3c", { ...o });
    else {
      P.fill(rot(circle(0, 0, r * 1.15, r * 0.8, 10)), { ...o, col: "#9a6a50", ink: INK, inkW: 2.4, shade: "#3c2430", shadeW: r * 0.5, rim: o.rim ?? RIM, rimW: 2.4 });
      P.fill(rot(circle(0, 0, r * 0.55, r * 0.26, 8)), { ...o, col: "#0c1026" });
    }
    d += r * 1.6; n++;
    while (i < seg.length && d > seg[i]) d -= seg[i++];
  }
}

// a ship's anchor hanging from its ring at (x, y); about 190 tall at k = 1
export function anchor(P, x, y, k, ang = 0, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), rim = o.rim ?? RIM;
  P.with((u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, k], () => {
    const iron = { col: "#9a6a50", col2: "#4a2c34", grad: [0, 20, 0, 180], ink: INK, inkW: 3, shade: "#33202c", shadeW: 9, rim, rimW: 3, tex: 0.6 };
    P.fill(circle(0, 8, 20, 20, 14), iron); P.fill(circle(0, 8, 9, 9, 10), { col: "#0c1026", ink: INK, inkW: 2 });
    P.fill([[-9, 24, 1], [9, 24, 1], [11, 166, 1], [-11, 166, 1]], iron);
    P.fill([[-52, 42, 1], [52, 42, 1], [52, 56, 1], [-52, 56, 1]], iron);
    for (const e of [-52, 52]) P.fill(circle(e, 49, 10, 10, 8), iron);
    for (const m of [1, -1]) P.fill([[0, 190], [38 * m, 182], [62 * m, 158], [74 * m, 128], [92 * m, 138, 1], [72 * m, 96, 1], [46 * m, 130, 1], [58 * m, 134], [48 * m, 152], [28 * m, 162], [0, 164]], iron);
  });
}

// ---- the crest behind the head: one row running back and down the side turned away, the one over the crown last
const ROW = [[436, 414, -1.5, 150, 72], [480, 338, -1.42, 186, 88], [506, 262, -1.18, 196, 92], [534, 196, -0.88, 190, 92], [578, 148, -0.52, 172, 84], [644, 128, -0.1, 150, 72]];
export function crest(P, o = {}) {
  const { charge = 0, glow = GLOW, rim = RIM, t = 0 } = o;
  ROW.forEach(([x, y, a, L, w], i) => blade(P, x, y, a, L, w, { lit: Math.max(0, Math.min(1, charge * ROW.length - i)) * (0.92 + 0.08 * Math.sin(t * 17 + i)), glow, rim, bend: -0.14, z: -20 }));
}

// ---- reef horns: branching coral, one tree a side
const REEF = [
  [[566, 146, 19], [532, 120, 16], [504, 88, 13], [490, 50, 10], [494, 16, 7]],
  [[520, 108, 12], [480, 104, 10], [446, 82, 8], [434, 48, 6]],
  [[496, 66, 9], [466, 46, 7], [458, 14, 5]],
  [[540, 122, 10], [540, 84, 8], [558, 54, 6]],
  [[462, 94, 7], [428, 100, 5.5], [408, 86, 4.5]],
];
export function horns(P, o = {}) {
  const { rim = RIM, z = -2, sides = M } = o;
  for (const m of sides) {
    const trees = REEF.map((j) => m(limb(j)));
    const tips = REEF.map((j) => { const [x, y, w] = j.at(-1); return m(circle(x, y, w * 1.25, w * 1.25, 9)); });
    const all = [...trees, ...tips];
    for (const q of all) P.fill(q, { z, col: CORAL.dark, ink: INK, inkW: 4.4 });
    for (const q of all) P.fill(q, { z, col: CORAL.base, col2: CORAL.dark, grad: [...m([[470, 40], [568, 150]]).flat()], hard: 0.6, jag: 14, shade: CORAL.dark, shadeW: 9, rim: CORAL.lit, rimW: 4.5, rimDir: [m === flip ? 0.6 : -0.6, -0.8], tex: 0.4 });
    for (const q of tips) P.fill(q, { z, col: CORAL.lit, a1: 0.85, soft: 3 });
    // polyps
    for (let i = 0; i < 26; i++) { const j = REEF[i % 4], s = j[i % (j.length - 1)], e = j[(i % (j.length - 1)) + 1], u = hash(i + 7), v = hash(i + 29) - 0.5; const [[x, y]] = m([[s[0] + (e[0] - s[0]) * u + v * s[2], s[1] + (e[1] - s[1]) * u + v * s[2] * 0.6]]); P.fill(circle(x, y, 2.4 + 1.6 * hash(i), 2, 7), { z, col: CORAL.dark, a1: 0.9 }); P.fill(circle(x - 0.7, y - 1, 1.2, 1, 6), { z, col: CORAL.lit }); }
    P.line(m(REEF[0].map(([x, y]) => [x - 4, y - 3])), [2, 2.6, 0], rim, { z, a1: 0.5 });
  }
}

// ---- a few strands of weed caught behind the jaw
export function mane(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o;
  for (const s of [-1, 1]) [[512, 252, 446, 440, 22], [524, 306, 486, 500, 26]].forEach(([x, y, ex, ey, w], i) => {
    frond(P, [CX + s * (CX - x), y], [CX + s * (CX - ex) + 8 * wind, ey + (s > 0 ? 40 * i - 14 : 0)], w, { t, wind, seed: i + (s > 0 ? 20 : 0), rim, z: -12 });
  });
}

// a bull seal's muzzle, wider and rounder than the shared one: two whisker pads and a broad nose
export const PAD = [[640, 250, 1], [618, 240], [592, 242], [568, 254], [555, 273], [560, 291], [580, 302], [606, 303], [627, 298], [640, 289, 1]];
export const NOSE = [[640, 236], [624, 236], [609, 243], [608, 252], [620, 262], [633, 267], [640, 274], [647, 267], [660, 262], [672, 252], [671, 243], [656, 236]];
export const BROW = [[522, 166, 1], [528, 146], [546, 136, 1], [556, 141], [572, 139, 1], [584, 152], [598, 156, 1], [608, 172], [622, 186], [631, 207, 1], [616, 204], [602, 191], [582, 178], [556, 168]];
function muzzle(P, o) {
  const pal = o.pal ?? PAL, t = o.t ?? 0;
  for (const m of M) {
    const pad = m(PAD);
    P.fill(pad, { z: 28, col: pal.pale, col2: pal.light, grad: [...m([[596, 262], [590, 304]]).flat()], hard: 0.75, jag: 8, ink: INK, inkW: 2.8, shade: pal.dark, shadeW: 12, tex: 0.3 });
    for (const [x, y] of [[592, 262], [580, 272], [570, 283], [602, 272], [591, 283], [583, 293], [612, 282], [601, 293]]) P.fill(m(circle(x, y, 2.1, 1.7, 6)), { z: 30, col: INK });
    for (let i = 0; i < 5; i++) { const w = 2 * Math.sin(t * 3 + i * 1.4); P.line(m([[592 - 3 * i, 266 + 7 * i], [540 - 4 * i, 258 + 16 * i + w], [478 + 12 * i, 272 + 25 * i + 3 * w]]), [2.6, 1.8, 0], "#e4ebff", { z: 34, a1: 0.9 }); }
    P.line(m([[560, 293], [580, 305], [608, 306], [630, 299], [640, 289]]), [0, 3, 3.6, 3.2, 2.6], INK, { z: 29 });
  }
  P.fill(NOSE, { z: 40, col: "#0b0e22", col2: "#3a4474", grad: [640, 256, 640, 238], hard: 0.6, jag: 5, ink: INK, inkW: 3, tex: 0.25 });
  for (const m of M) {
    P.line(m([[618, 251], [624, 256], [632, 258]]), [0, 4.6, 1], "#04050e", { z: 40 });
    P.line(m([[614, 244], [622, 240], [633, 239]]), [0, 2.4, 0], "#aab8e6", { z: 40, a1: 0.85 });
  }
  P.line([[640, 273], [640.5, 281], [640, 290]], [2.8, 2.2, 2.8], INK, { z: 30 });
}

// ---- what sits on the skull: brow plates, reef horns, barnacles, scars, the forehead blades
function crown(P, o) {
  const { rim = RIM, hornK = 1 } = o;
  // the horns sprout from their roots
  if (hornK > 0.02) M.forEach((side, i) => { const k = hornK * (i ? o.farHorn ?? 1 : 1), bx = i ? 714 : 566; P.with((x, y) => [bx + (x - bx) * k, 146 + (y - 146) * k, Math.min(1, k)], () => horns(P, { rim, sides: [side] })); });
  for (const m of M) {
    // one brow ridge a side, grown out of the hide: a lit top, a shadowed overhang above the eye
    const brow = m(BROW);
    P.fill(brow, { z: 20, col: HIDE.lit, col2: HIDE.dark, grad: [...m([[570, 140], [592, 190]]).flat()], hard: 0.8, jag: 10, ink: INK, inkW: 2.6, shade: HIDE.deep, shadeW: 14, rim: PAL.pale, rimW: 4, rimDir: [0, -1], tex: 0.45 });
    for (const q of [[[546, 137], [550, 152], [544, 166]], [[572, 141], [580, 160], [574, 176]], [[598, 158], [604, 176], [600, 190]]]) P.line(m(q), [1, 3, 0], INK, { z: 20, clip: brow });
    if (!o.young) spots(P, m([[505, 250], [510, 100], [640, 90], [640, 170], [560, 160]]), m === flip ? 710 : 570, 130, 60, 34, 12, m === flip ? 61 : 11, { z: 10 });
  }
  if (hornK < 0.5) return;
  barnacles(P, 748, 262, 4, 7, 60, { z: 18 });
  P.line([[706, 128], [733, 158], [748, 196]], [0, 5.5, 0], HIDE.deep, { z: 16 });
  P.line([[704, 130], [731, 160], [745, 196]], [0, 2, 0], PAL.pale, { z: 16 });
  for (const [y, L, w] of [[118, 60, 40], [150, 32, 24]]) blade(P, CX, y, 0, L, w, { bend: 0, z: 30, ink: 2, rim, lit: Math.max(0, (o.charge ?? 0) * 2 - 1), glow: o.glow ?? GLOW });
}

// the roar: the shared head only stretches its teeth, so the open throat is drawn here, with the charge in it
const TOOTH = (P, x, y, dy, w) => P.fill([[x - w, y, 1], [x - w * 0.35, y + dy * 0.6], [x, y + dy, 1], [x + w * 0.55, y + dy * 0.45], [x + w, y, 1]], { z: 24, col: "#f2f0ea", col2: "#8f93b0", grad: [x, y + dy, x, y], ink: INK, inkW: 1.8 });
const GAPE_TOP = [[560, 281, 1], [586, 297], [614, 299], [640, 291, 1], [666, 299], [694, 297], [720, 281, 1]];
const GAPE_LOW = [[730, 330], [718, 392], [686, 434], [640, 448], [594, 434], [562, 392], [550, 330]];
const GAPE = [...GAPE_TOP, ...GAPE_LOW];
// jaws wide for the beam, one drawing in two passes: all of it under the beam, then its teeth and lower lip again over the root
export function gapeMouth(P, front, glow = GLOW) {
  if (!front) {
    P.fill([[540, 290, 1], [590, 312], [640, 306], [690, 312], [740, 290, 1], [752, 370], [722, 446], [640, 478], [558, 446], [528, 370]], { z: 23, col: PAL.light, col2: PAL.dark, grad: [640, 420, 640, 478], ink: INK, inkW: 4.4, shade: HIDE.deep, shadeW: 16 });
    P.fill(GAPE, { z: 24, col: "#3a0c2a", col2: "#08040f", grad: [CX, 448, CX, 292], ink: INK, inkW: 4.6 });
    P.fill([[584, 438], [600, 408], [628, 396], [640, 404], [652, 396], [680, 408], [696, 438]], { z: 24, clip: GAPE, col: "#a0446a", col2: "#431638", grad: [CX, 396, CX, 436], ink: INK, inkW: 2 });
    P.fill(circle(CX, 342, 50, 44, 16), { z: 24, clip: GAPE, col: hdr(glow, 1.6), add: 1, soft: 30, a1: 0.95 });
  }
  for (const s of [-1, 1]) {
    [[9, 294, 17, 7], [24, 298, 20, 7.5], [43, 298, 46, 10], [62, 293, 20, 7.5], [74, 286, 14, 6]].forEach(([u, y, d, w]) => TOOTH(P, CX + s * u, y, d, w));
    [[11, 446, -20, 7], [29, 440, -22, 8], [50, 424, -46, 10], [70, 400, -20, 7.5], [82, 374, -15, 6]].forEach(([u, y, d, w]) => TOOTH(P, CX + s * u, y, d, w));
  }
  P.line([[552, 352], [568, 400], [600, 438], [640, 452], [680, 438], [712, 400], [728, 352]], [0, 9, 13, 14, 13, 9, 0], PAL.light, { z: 24 });
  P.line([[552, 346], [568, 394], [600, 431], [640, 444], [680, 431], [712, 394], [728, 346]], [0, 3.4, 4.4, 4.6, 4.4, 3.4, 0], INK, { z: 24 });
}
export function maw(P, k, grin, glow = GLOW) {
  if (grin > 1.15) {
    const open = Math.min(1, (grin - 1.15) / 0.7), Y = (y) => 292 + (y - 292) * (0.55 + 0.45 * open);
    const lip = [[563, 283, 1], [586, 297], [614, 299], [640, 291, 1], [666, 299], [694, 297], [717, 283, 1]];
    const q = [...lip, ...[[712, 320], [694, 360], [668, 378], [640, 383], [612, 378], [586, 360], [568, 320]].map(([x, y]) => [x, Y(y)])];
    P.fill(q, { z: 24, col: "#3a0c2a", col2: "#08040f", grad: [CX, Y(382), CX, 292], ink: INK, inkW: 4.6 });
    const C = { z: 24, clip: q };
    P.fill([[596, Y(386)], [606, Y(358)], [628, Y(348)], [640, Y(355)], [652, Y(348)], [674, Y(358)], [684, Y(386)]], { ...C, col: "#a0446a", col2: "#431638", grad: [CX, Y(348), CX, Y(380)], ink: INK, inkW: 2 });
    P.line([[CX, Y(355)], [CX, Y(380)]], [2.4, 1], INK, C);
    if (k > 0.01) P.fill(circle(CX, Y(326), 30, 20 * open + 6), { ...C, col: hdr(glow, 1.5), add: 1, soft: 24, a1: 0.85 * k });
    const tooth = (x, y, dy, w) => TOOTH(P, x, y, dy, w);
    for (const s of [-1, 1]) {
      [[8, 293, 11, 6], [21, 297, 13, 6.5], [36, 298, 32, 8], [51, 296, 14, 6.5], [64, 291, 11, 5.5]].forEach(([u, y, d, w]) => tooth(CX + s * u, y, d * (0.6 + 0.4 * open), w));
      [[9, 382, -13, 6], [23, 379, -14, 6.5], [39, 371, -30, 8], [54, 357, -13, 6], [64, 340, -10, 5]].forEach(([u, y, d, w]) => tooth(CX + s * u, Y(y), d * (0.6 + 0.4 * open), w));
    }
    P.line(q.slice(6).concat([q[0]]).map(([x, y]) => [x, y + 7]), [0, 3.4, 3, 0], INK, { z: 24, a1: 0.8 });
  }
  if (k <= 0.01 || grin < 0.3) return;
  P.fill(circle(CX, 296 + 20 * grin, 100, 40 * grin), { z: 24, col: hdr(glow, 0.5), add: 1, soft: 60, a1: 0.45 * k, wob: 0 });
}

export function head(P, o = {}) {
  const e = express(o), charge = e.charge ?? 0, power = e.power ?? charge, glow = e.glow ?? GLOW, rim = e.rim ?? RIM;
  P.with(turn(e), () => {
    if (!e.noCrest) crest(P, { ...e, charge, glow, rim });
    mane(P, { ...e, rim });
    sealHead(P, { ...e, pal: e.pal ?? PAL, four: false, glow: e.eyes + 0.5 * power, rim });
    muzzle(P, e);
    crown(P, { ...e, charge, glow, rim });
    if (e.gape) gapeMouth(P, false, glow);
    else maw(P, power, e.grin, glow);
  });
}

// ---- a clawed flipper, wrist at (x, y), pointing up at ang 0; about 190 tall at k = 1
export function flipper(P, x, y, ang, k, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), m = o.mirror ? -1 : 1, rim = o.rim ?? RIM;
  P.with((u, v) => [x + (u * m * c - v * s) * k, y + (u * m * s + v * c) * k, k], () => {
    const TIPS = [[-70, -86], [-34, -122], [10, -134], [50, -110], [74, -66]];
    const paddle = [[-40, 70, 1], [-52, 20], [-68, -34], ...TIPS.flatMap(([tx, ty], i) => [[tx, ty, 1], ...(TIPS[i + 1] ? [[(tx + TIPS[i + 1][0]) / 2 * 0.86, (ty + TIPS[i + 1][1]) / 2 * 0.82]] : [])]), [68, -20], [48, 26], [38, 70, 1]];
    P.fill(paddle, { col: HIDE.base, col2: HIDE.deep, grad: [-10, -100, 10, 60], ink: INK, inkW: 3.4, shade: HIDE.deep, shadeW: 22, rim, rimW: 7, tex: 0.45 });
    spots(P, paddle, 0, -20, 55, 75, 18, 7);
    for (const [tx, ty] of TIPS) {
      P.line([[tx * 0.12, 24], [tx * 0.55, ty * 0.5], [tx * 0.9, ty * 0.9]], [2, 4, 0], INK, { clip: paddle, a1: 0.8 });
      P.line([[tx * 0.12 - 5, 20], [tx * 0.55 - 6, ty * 0.5], [tx * 0.85 - 5, ty * 0.85]], [0, 3, 0], HIDE.lit, { clip: paddle });
      P.fill([[tx * 0.9 - 6, ty * 0.9 + 6], [tx - 4, ty - 4], [tx * 1.2 + 2, ty * 1.18, 1], [tx + 6, ty + 4], [tx * 0.9 + 7, ty * 0.9 + 8]], { col: "#eceaf2", col2: "#7a7ea0", grad: [tx, ty, tx * 1.2, ty * 1.2], ink: INK, inkW: 2.2 });
    }
  });
}

// ---- bust: neck, shoulders, the pleated throat, chain and anchor
const TORSO = [[150, 760, 1], [178, 646], [226, 560], [300, 512], [392, 484], [454, 428], [490, 340], [520, 286], [640, 270], [760, 286], [790, 340], [826, 428], [888, 484], [980, 512], [1054, 560], [1102, 646], [1130, 760, 1]];
const BIB = [[556, 330], [724, 330], [752, 440], [800, 530], [848, 640], [862, 760, 1], [418, 760, 1], [432, 640], [480, 530], [528, 440]];
function pleats(P, e, power) {
  const glow = e.glow ?? GLOW;
  P.fill(BIB, { clip: TORSO, col: HIDE.belly, col2: HIDE.bellyDark, grad: [640, 620, 640, 380], hard: 0.5, jag: 30, ink: INK, inkW: 3, shade: HIDE.bellyDark, shadeW: 40, tex: 0.45 });
  const g = (j) => { const x = (w) => CX + j * w; return [[x(16), 376], [x(34), 444], [x(62), 536], [x(78), 646], [x(66), 768]]; };
  for (let j = -2.5; j <= 2.5; j++) {
    const q = g(j);
    P.line(q.map(([x, y]) => [x + 14, y + 3]), [0, 12, 22, 30, 26], HIDE.bellyDark, { clip: BIB, a1: 0.8 });
    P.line(q, [0, 5, 8, 5, 0], INK, { clip: BIB });
    P.line(q.map(([x, y]) => [x - 9, y]), [0, 2, 5, 3, 0], HIDE.belly, { clip: BIB });
    const k = power * (1 - 0.09 * Math.abs(j));
    if (k > 0.02) {
      // the charge climbs: chest first, throat last
      const lit = q.filter(([, y]) => y >= 780 - 420 * Math.min(1, power * 1.15) - 40);
      if (lit.length > 1) { P.line(lit, [0, 22, 34, 28], hdr(glow, 0.8), { clip: BIB, add: 1, soft: 14, a1: 0.5 * k }); P.line(lit, [0, 4, 7, 6], hdr(glow, 2), { clip: BIB, a1: k }); }
    }
  }
  for (const [y, w] of [[462, 78], [566, 112], [682, 150]]) P.line([[CX - w, y - 16], [CX - w * 0.4, y + 3], [CX, y + 7], [CX + w * 0.4, y + 3], [CX + w, y - 16]], [0, 2.6, 3.4, 2.6, 0], INK, { clip: BIB, a1: 0.6 });
}
export function bust(P, o = {}) {
  const e = express(o), { t = 0 } = e, rim = e.rim ?? RIM, power = e.power ?? e.charge ?? 0, glow = e.glow ?? GLOW, breathe = 1.6 * Math.sin(t * 1.8);
  P.with(turn({ ...e, pitch: 0, yaw: (e.yaw ?? 0) * 0.35, roll: 0 }), () => crest(P, { ...e, charge: e.charge ?? 0, glow, rim }));
  if (e.hands) for (const s of [-1, 1]) flipper(P, 640 + s * 430, 560 + breathe * 2, s * 0.3, 1.45, { mirror: s < 0, rim });
  // shoulder blades of ice, their roots under the shoulders
  for (const [x, y, a, L, w] of [[268, 556, -1.05, 140, 60], [342, 516, -0.85, 170, 70], [418, 476, -0.7, 130, 56]]) blade(P, x, y, a, L, w, { bend: -0.14, z: 0, rim, glow, lit: e.charge ?? 0 });
  P.fill(TORSO, { z: 0, col: HIDE.base, col2: HIDE.deep, grad: [640, 440, 640, 730], ink: INK, inkW: 3.8, tex: 0.5, rim, rimW: 11, rimDir: [0, -1] });
  for (const m of M) {
    P.fill(m([[180, 660, 1], [232, 566], [320, 520], [420, 500], [486, 430], [498, 456], [452, 520], [360, 548], [284, 580], [230, 640]]), { clip: TORSO, col: HIDE.lit, tex: 0.5 });
    P.fill(m([[360, 560], [452, 524], [520, 440], [540, 520], [520, 640], [500, 760], [380, 760], [400, 640]]), { clip: TORSO, col: HIDE.deep, a1: 0.85 });
    spots(P, TORSO, m === flip ? 940 : 340, 640, 170, 110, 46, m === flip ? 300 : 100);
  }
  pleats(P, e, power);
  chain(P, [[262, 506], [330, 552], [424, 608], [530, 628], [616, 622]], 27, { rim });
  chain(P, [[664, 622], [760, 630], [862, 604], [950, 548], [1010, 520]], 27, { rim });
  anchor(P, 640, 606, 0.85, 0.05 * Math.sin(t * 1.3), { rim });
  barnacles(P, 318, 548, 11, 12, 100); barnacles(P, 990, 640, 7, 10, 200); barnacles(P, 476, 440, 4, 7, 300);
  // the chin's cast shadow seats the head on the neck
  P.fill(circle(CX + 60 * Math.sin((e.yaw ?? 0) * 0.35), 392 + breathe, 120, 46, 18), { clip: TORSO, col: HIDE.deep, a1: 0.7, soft: 16 });
  P.with((x, y) => [x, y + breathe], () => head(P, { ...e, noCrest: true }));
}

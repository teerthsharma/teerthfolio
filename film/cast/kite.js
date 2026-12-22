// KITE, the rooftop line warden worn by the seal: an original character. Storm mane, brass goggles, a signal-yellow slicker,
// a copper fork-rail on the right arm. The file keeps the dock's slot name.
import { mix } from "../painter.js";
import { both, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { bracer, fork, forkFront, FORK } from "./kite-rig.js";

export const INK = "#140d1c";
// storm cloud, not a flat blue: silver on top, bruised violet under, lightning white at the edges
const HAIR = { lit: "#cdd2f2", mid: "#5d548c", dark: "#2b234f", deep: "#140f2b", hi: "#e6fcff" };
const COAT = { base: "#f0b21e", lit: "#ffdb57", dark: "#bd7417", deep: "#6d3a1c" };
const NAVY = { base: "#1c2247", lit: "#333e74", dark: "#0c0e24" };
const BRASS = { base: "#c98a3e", lit: "#ffd58a", dark: "#6e4320" };
const BAND = { base: "#bfe9f2", dark: "#6fa3bd" };
export const EYE = { eye: "#17c4e0", eyeDark: "#04283a", eyeHot: [0.7, 1.9, 2.1] };

// expression -> the head rig's face
const FACE = {
  calm: { open: 0.82, grin: 0, glow: 0.8, brow: -4, lift: [-4, -4] },
  power: { open: 1, grin: 0.42, glow: 1.7, brow: 1, lift: [-3, 7] },
  shout: { open: 1, grin: 1, glow: 2, brow: -2, lift: [-9, 8] },
};

// ---- hair: a few big locks, blown to the screen's right -------------------------------------------------------------------------
// a lock: two edges from the roots to one tip, bowed by b; split gives it a torn second point
function lock(P, a, c, tip, b, pal, o = {}) {
  const bow = (p, k, u) => { const dx = tip[0] - p[0], dy = tip[1] - p[1]; return [p[0] + dx * u - dy * k, p[1] + dy * u + dx * k]; };
  // a tuft: notch in at u1, then a point flung out past the edge toward the tip
  const tuft = (p, q, k, u, out) => [[...bow(p, k, u + 0.1), 1], [...add(bow(p, k, u + 0.16), [(p[0] - q[0]) * out, (p[1] - q[1]) * out]), 1], [...bow(p, k, u - 0.08), 1]];
  const torn = o.split ? [...tuft(c, a, b * 0.6, 0.62, o.split), ...tuft(c, a, b * 0.7, 0.3, o.split * 0.6)] : [bow(c, b * 0.55, 0.68), bow(c, b * 0.8, 0.32)];
  const nick = o.split ? tuft(a, c, b, 0.4, o.split * 0.55).reverse() : [bow(a, b * 1.25, 0.34)];
  const q = [a, ...nick, bow(a, b, 0.7), [...tip, 1], ...torn, c];
  P.fill(q, { z: o.z, col: pal[0], col2: pal[1], grad: [...bow(a, b, 0.2), ...bow(a, b, 0.85)], hard: 0.92, jag: 24, ink: INK, inkW: o.ink ?? 3, inkV: 0.9, inkFade: o.fade ?? 0, tex: 0.25, rim: o.rim, rimW: 6.5, rimDir: [0.45, -0.89] });
  P.fill([c, bow(c, b * 0.8, 0.34), bow(c, b * 0.55, 0.66), [...tip, 1], bow(c, b * 0.9, 0.55), bow(c, b * 1.05, 0.2)], { z: o.z, clip: q, col: pal[2], a1: 0.92 });
  const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  P.line([bow(mid, b * 1.3, 0.14), bow(mid, b * 1.15, 0.46), bow(mid, b * 0.55, 0.8)], [0, 1.8, 0], INK, { z: o.z, clip: q, a1: 0.8 });
  P.line([bow(c, b * 0.9, 0.3), bow(c, b * 0.85, 0.52), bow(c, b * 0.62, 0.7)], [0, 1.4, 0], HAIR.lit, { z: o.z, clip: q, a1: 0.6 });
  if (o.hi) P.line([bow(a, b * 0.9, 0.28), bow(a, b * 0.78, 0.5), bow(a, b * 0.45, 0.74)], [0, 5, 0], HAIR.hi, { z: o.z, clip: q, a1: 0.85 });
}
const sway = (t, wind, i, k = 1) => [wind * k * (7 * Math.sin(t * 5.3 + i * 1.7) + 3 * Math.sin(t * 11 + i)), wind * k * 6 * Math.cos(t * 4.4 + i * 2.3)];
const add = (p, s) => [p[0] + s[0], p[1] + s[1]];

// [root a, root c, tip, bow, split]
const TAIL = [ // the long tied tail streaming off the back of the head
  [[735, 140], [795, 225], [1085, 150], -0.22, 0.55], [[750, 170], [785, 262], [1160, 312], -0.2, 0.4], [[745, 200], [775, 292], [1045, 428], -0.14, 0.6], [[725, 110], [790, 185], [1010, 12], -0.18, 0.5], [[740, 222], [760, 302], [905, 468], 0.08, 0.45],
];
const CREST = [ // behind the face: the swept crown, big and small so no two points match
  [[520, 190], [545, 120], [428, 110], 0.16, 0.4], [[515, 235], [515, 170], [444, 240], 0.22, 0], [[535, 150], [600, 96], [478, 16], 0.14, 0.45],
  [[560, 125], [660, 100], [594, -34], -0.2, 0.4], [[615, 105], [715, 110], [776, -44], -0.24, 0.55], [[655, 90], [720, 100], [700, 8], -0.1, 0], [[670, 105], [755, 140], [926, 24], -0.2, 0.5], [[720, 120], [775, 190], [968, 130], -0.18, 0.6], [[750, 170], [780, 240], [884, 256], -0.1, 0.4],
];
// loose strands whipped out of the mass: what keeps the silhouette from reading as a row of blades
function strands(P, t, wind, z) {
  for (let i = 0; i < 42; i++) {
    const k = hash(i + 7), k2 = hash(i + 61), a = mix(-1.25, 2.35, (i + k) / 42), r = [640 + 118 * Math.sin(a), 214 - 112 * Math.cos(a)];
    const len = 55 + 120 * k2 + (a > 0.5 ? 70 : 0), d = [Math.sin(a) * 0.6 + 0.75, -Math.cos(a) * 0.6 + 0.04], s = sway(t, wind, i * 1.3, 1.6);
    const q = [r, [r[0] + d[0] * len * 0.55 + 16 * (k - 0.5), r[1] + d[1] * len * 0.55 - 22 * k], [r[0] + d[0] * len + s[0], r[1] + d[1] * len + 16 * (k2 - 0.4) + s[1]]];
    P.line(q, [9, 5.5, 0], INK, { z });
    P.line(q, [5, 2.6, 0], i % 7 === 3 ? HAIR.hi : i % 3 ? HAIR.mid : HAIR.lit, { z });
  }
}
// static crawling through the mane
function static_(P, t, glow) {
  const f = Math.floor(t * 12);
  [[[700, 72], [742, 66], [746, 44], [800, 40]], [[792, 172], [850, 180], [868, 160], [940, 168]], [[782, 268], [830, 300], [868, 290], [920, 340]], [[548, 96], [528, 68], [544, 52], [512, 34]]].forEach((q, i) => {
    if (hash(i * 5 + f) < 0.3) return;
    const pts = q.map(([x, y], j) => [x + 9 * (hash(f + i * 11 + j) - 0.5), y + 9 * (hash(f + i * 17 + j + 3) - 0.5), 1]);
    P.line(pts, [0, 9 * glow, 7 * glow, 0], [0.1, 0.8, 1.4], { z: -8, add: 1, soft: 7, a1: 0.45 });
    P.line(pts, [0, 3.2, 2.6, 0], [1.3, 2.1, 2.3], { z: -8 });
  });
}
// a thunderhead: one scalloped outline round a run of billows, the silhouette that is this mane's alone
function billows(P, t, wind, rim) {
  const C = [[524, 140, 46], [566, 84, 52], [640, 58, 56], [722, 66, 54], [794, 102, 56], [848, 158, 48], [826, 226, 46], [778, 268, 38]];
  const q = [[500, 214, 1]];
  C.forEach(([x, y, r], i) => {
    const out = Math.atan2(y - 196, x - 648), puff = 1 + 0.05 * wind * Math.sin(t * 3.4 + i * 1.3);
    for (let j = -2; j <= 2; j++) { const a = out + j * 0.5; q.push([x + r * puff * Math.cos(a), y + r * puff * Math.sin(a), Math.abs(j) === 2 ? 1 : 0]); }
  });
  q.push([700, 250, 1], [640, 190], [540, 250, 1]);
  P.fill(q, { z: -18, col: HAIR.dark, col2: HAIR.mid, grad: [700, 180, 640, 40], hard: 0.6, jag: 30, ink: INK, inkW: 3.4, tex: 0.35, rim: HAIR.lit, rimW: 24, rimDir: [-0.1, -1] });
  C.forEach(([x, y, r], i) => {
    const arc = (k, a0, a1) => Array.from({ length: 7 }, (_, j) => { const a = a0 + ((a1 - a0) * j) / 6; return [x + r * k * Math.cos(a), y + r * k * Math.sin(a)]; });
    P.line(arc(0.62, -2.7, -0.5), [0, 9, 0], HAIR.lit, { z: -18, clip: q, a1: 0.75 });
    P.line(arc(0.82, 0.3, 2.4), [0, 4, 0], HAIR.deep, { z: -18, clip: q });
    if (rim && i % 2) P.line(arc(0.96, -2.0, -0.7), [0, 3.4, 0], rim, { z: -18, a1: 0.9 });
  });
}
export function hairBack(P, o = {}) {
  const { t = 0, wind = 1, rim, glow = 1 } = o;
  strands(P, t, wind, -34);
  TAIL.forEach(([a, c, tip, b, split], i) => lock(P, a, c, add(tip, sway(t, wind, i, 1.8)), b + 0.02 * wind * Math.sin(t * 4 + i), [HAIR.dark, HAIR.mid, HAIR.deep], { z: -30, rim, split, hi: i < 2 }));
  P.fill([[746, 158], [786, 170], [792, 252], [752, 262]], { z: -22, col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.dark, shadeW: 12 });
  for (const y of [184, 208, 232]) P.line([[750, y - 6], [790, y + 6]], [3, 3], INK, { z: -22 });
  billows(P, t, wind, rim);
  CREST.forEach(([a, c, tip, b, split], i) => lock(P, a, c, add(tip, sway(t, wind, i + 9)), b, i % 3 === 1 ? [HAIR.dark, HAIR.mid, HAIR.deep] : [HAIR.mid, HAIR.lit, HAIR.dark], { z: -12, rim, split, hi: i % 2 === 1 }));
  if (glow > 0.9) static_(P, t, Math.min(1.6, glow));
}
// the cap over the skull and the fringe: parted high on the screen's left, sweeping right, clear of the eyes
const CAP = [[512, 236], [506, 170], [530, 122], [575, 92], [640, 80], [712, 92], [752, 128], [770, 182], [766, 236], [748, 196], [732, 160], [700, 138], [640, 126], [590, 118], [552, 140], [530, 180]];
const FRINGE = [
  [[590, 92], [640, 100], [506, 204], 0.2, 0.3], [[568, 96], [602, 100], [532, 154], 0.14, 0], [[596, 90], [690, 92], [774, 206], -0.2, 0.25], [[590, 92], [660, 90], [716, 160], -0.22, 0],
  [[586, 94], [634, 94], [652, 164], -0.24, 0], [[660, 88], [730, 108], [806, 168], -0.14, 0.3], [[520, 150], [540, 126], [494, 262], 0.12, 0],
];
export function hairFront(P, o = {}) {
  const { t = 0, wind = 1, rim } = o;
  P.fill(CAP, { z: 4, col: HAIR.mid, col2: HAIR.dark, grad: [600, 90, 660, 170], hard: 0.9, jag: 18, ink: INK, inkW: 2.2, tex: 0.25 });
  FRINGE.forEach(([a, c, tip, b, split], i) => lock(P, a, c, add(tip, sway(t, wind, i + 20, 0.5)), b, i === 2 ? [HAIR.lit, HAIR.hi, HAIR.mid] : [HAIR.mid, HAIR.lit, HAIR.dark], { z: 7, split, rim, hi: i === 0 || i === 5, ink: 2.4, fade: 0.3 }));
  for (let i = 0; i < 16; i++) { // fine hairs at the roots of the fringe
    const u = i / 15, x = 522 + 236 * u, y = 150 - 40 * Math.sin(u * 3.14);
    P.line([[600 + 80 * u, 96], [x, y - 8], [x + (u - 0.42) * 46, y + 14 + 14 * hash(i)]], [0, 2.2, 0], i % 3 ? INK : HAIR.lit, { z: 9, a1: 0.85 });
  }
  // one bolt of white through the crown
  P.fill([[622, 90, 1], [668, 96, 1], [676, 118, 1], [704, 122, 1], [748, 172, 1], [690, 140, 1], [672, 142, 1], [650, 112, 1]], { z: 8, col: "#eafcff", col2: HAIR.hi, grad: [640, 90, 730, 160], ink: INK, inkW: 1.8 });
}

// brass goggles pushed up on the forehead
function goggles(P, o) {
  const glint = 0.5 + 0.5 * Math.sin((o.t ?? 0) * 3);
  P.line([[510, 176], [532, 140], [575, 126], [640, 122], [705, 126], [748, 140], [770, 176]], [13, 15, 13], INK, { z: 6 });
  P.line([[512, 174], [533, 140], [575, 126], [640, 122], [705, 126], [747, 140], [768, 174]], [8, 9, 8], "#5a2f2a", { z: 6 });
  P.line([[618, 126], [640, 119], [662, 126]], [8, 8, 8], BRASS.dark, { z: 30 });
  for (const x of [592, 688]) {
    const ring = (r, dy = 0) => Array.from({ length: 14 }, (_, i) => [x + r * 1.12 * Math.cos((i / 14) * 6.283), 127 + dy + r * Math.sin((i / 14) * 6.283)]);
    P.fill(ring(29), { z: 30, col: BRASS.base, ink: INK, inkW: 3.2, shade: BRASS.dark, shadeW: 14, rim: BRASS.lit, rimW: 6, rimDir: [-0.6, -0.8] });
    const glass = ring(19.5);
    P.fill(glass, { z: 30, col: "#10546e", col2: "#4ee3f0", grad: [x, 108, x, 146], hard: 0.5, ink: INK, inkW: 2.4 });
    P.fill([[x - 24, 122], [x + 4, 102], [x + 13, 108], [x - 18, 133]], { z: 30, clip: glass, col: "#dffbff", a1: 0.9 });
    P.fill([[x + 3, 138], [x + 20, 123], [x + 23, 128], [x + 8, 144]], { z: 30, clip: glass, col: "#dffbff", a1: 0.45 + 0.3 * glint });
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; P.fill(ring(2.6).map(([px, py]) => [px + 28 * Math.cos(a), py + 25 * Math.sin(a)]), { z: 30, col: BRASS.lit, ink: INK, inkW: 1 }); }
  }
}
// heavy ink-blue brows, a notch in the left one
function brows(P, [outer, inner]) {
  for (const m of [(p) => p, flip]) P.fill(m([[534, 163 + outer, 1], [558, 160 + outer * 0.5], [588, 172 + inner * 0.4], [618, 192 + inner, 1], [612, 200 + inner], [584, 185 + inner * 0.4], [556, 172 + outer * 0.5]]), { z: 30, col: HAIR.dark, ink: INK, inkW: 2 });
  P.line([[552, 156 + outer], [546, 180 + outer]], [0, 4.5, 0], "#aaa3a4", { z: 31 });
}

// o: t, expr, yaw, pitch, roll, dx, dy, wind, rim, plus any sealHead option to override the expression
export function head(P, o = {}) {
  const f = { ...FACE[o.expr ?? "calm"], ...o };
  P.with(turn(o), () => {
    hairBack(P, o);
    sealHead(P, { ...f, four: false, pal: EYE });
    // the collar's shadow up the throat, so the neck is not a flat grey slab
    P.fill(both([[640, 356], [596, 350], [556, 326], [530, 330], [540, 400], [640, 400]]), { z: 6, clip: SKULL, col: "#2c2a44", a1: 0.8, ink: INK, inkW: 1.4, inkA: 0.7 });
    for (let i = 0; i < 22; i++) { const x = 560 + 160 * hash(i + 3), y = 340 + 22 * hash(i + 40); P.line([[x, y], [x + (x - 640) * 0.08, y + 14]], [0, 2, 0], INK, { z: 6, clip: SKULL, a1: 0.6 }); }
    brows(P, f.lift);
    hairFront(P, o);
    goggles(P, o);
    // a charge scar of light under the right eye
    if (f.glow > 1) P.line([[742, 226], [726, 240], [740, 243], [722, 262]], [0, 4, 3, 0], [0.9, 2.2, 2.4], { z: 30, wob: 0 });
  });
}

// ---- limbs: shoulder, elbow, wrist, a radius at each --------------------------------------------------------------------------
export function limb(P, a, b, c, r, style) {
  const n = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
  const n1 = n(a, b), n2 = n(b, c), nm = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2], at = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
  const q = [at(a, n1, r[0]), at(b, nm, r[1] * 1.15), [...at(c, n2, r[2]), 1], [...at(c, n2, -r[2]), 1], at(b, nm, -r[1] * 1.15), at(a, n1, -r[0])];
  P.fill(q, { ink: INK, inkW: 3.4, inkV: 0.7, tex: 0.3, ...style });
  return { q, n1, n2, at };
}
function sleeve(P, s, e, w, o) {
  const style = { col: COAT.base, shade: COAT.dark, shadeW: 46, light: [-0.4, -0.9], rim: o.rim, rimW: 7 }, half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const bent = (e[0] - s[0]) * (w[0] - e[0]) + (e[1] - s[1]) * (w[1] - e[1]) < 0;
  let L;
  if (bent) { limb(P, s, half(s, e), e, [66, 56, 52], style); L = limb(P, e, half(e, w), w, [52, 46, 40], style); }
  else L = limb(P, s, e, w, [66, 48, 36], style);
  const C = { clip: L.q }, on = (p, v, k, u) => [p[0] + (u[0] - p[0]) * k + v[0], p[1] + (u[1] - p[1]) * k + v[1]];
  // folds bunched at the elbow
  if (!bent) for (const [i, k] of [[0, -0.22], [1, -0.08], [2, 0.1]]) P.line([L.at(e, L.n2, 56 - i * 6), on(e, [0, 0], k, w), L.at(e, L.n2, -30 + i * 8)], [0, 5 - i, 0], COAT.deep, C);
  if (!bent) P.line([on(s, [0, 0], 0.35, e), on(s, [14, 0], 0.7, e), on(s, [2, 0], 0.95, e)], [0, 4, 0], COAT.deep, C);
  // the reflective band and the storm cuff
  const band = (u, h, col, z = {}) => { const d = [w[0] - e[0], w[1] - e[1]], l = Math.hypot(...d) || 1, k = [d[0] / l, d[1] / l], c = [mix(e[0], w[0], u), mix(e[1], w[1], u)], m = L.n2; P.fill([[c[0] + m[0] * 60, c[1] + m[1] * 60, 1], [c[0] + m[0] * 60 + k[0] * h, c[1] + m[1] * 60 + k[1] * h, 1], [c[0] - m[0] * 60 + k[0] * h, c[1] - m[1] * 60 + k[1] * h, 1], [c[0] - m[0] * 60, c[1] - m[1] * 60, 1]], { clip: L.q, col, ink: INK, inkW: 2.2, ...z }); };
  band(0.5, 22, BAND.base, { shade: BAND.dark, shadeW: 30 });
  band(0.86, 60, NAVY.base, { shade: NAVY.dark, shadeW: 30 });
  if (!bent) wet(P, L.q, [on(s, [L.n1[0] * -38, L.n1[1] * -38], 0.18, e), on(s, [L.n1[0] * -36, L.n1[1] * -36], 0.45, e), on(s, [L.n1[0] * -24, L.n1[1] * -24], 0.74, e)], 9);
  wet(P, L.q, [on(e, [L.n2[0] * 18, L.n2[1] * 18], 0.08, w), on(e, [L.n2[0] * 24, L.n2[1] * 24], 0.26, w), on(e, [L.n2[0] * 18, L.n2[1] * 18], 0.42, w)], 6);
}

// ---- the arms: poses as shoulder, elbow, wrist, and the fork in the fist -----------------------------------------------------
// r is the rail arm (screen left), l the free one. front: the rail thrust at the lens, seen down its length.
export const POSE = {
  raise: { r: [[455, 468], [236, 668], [344, 546]], l: [[825, 470], [985, 590], [1010, 735]], fist: { x: 358, y: 512, ang: -0.1, k: 1 } },
  aim: { r: [[470, 474], [318, 522], [172, 506]], l: [[825, 470], [1010, 540], [1050, 396]], fist: { x: 140, y: 500, ang: -1.5708, k: 1.4 } },
  rest: { r: [[455, 468], [300, 620], [300, 770]], l: [[825, 470], [985, 600], [985, 760]], fist: { x: 298, y: 804, ang: 3.0, k: 0.85 } },
  front: { r: [[470, 470], [280, 580], [380, 650]], l: [[825, 470], [1030, 540], [1090, 420]], fist: { x: 430, y: 520, ang: 0, k: 1 } },
};
// where the charge sits for a pose: the beam leaves from here along dir (radians, sheet axes); front fires at the lens
export function tip(pose = "raise") {
  const f = POSE[pose].fist, c = Math.cos(f.ang), s = Math.sin(f.ang), [u, v] = FORK.ball;
  if (pose === "front") return { x: f.x, y: f.y, dir: null };
  return { x: f.x + (u * c - v * s) * f.k, y: f.y + (u * s + v * c) * f.k, dir: f.ang - Math.PI / 2 };
}

// ---- the slicker -------------------------------------------------------------------------------------------------------------
const BODY = [[520, 388], [760, 388], [846, 424], [884, 480], [868, 580], [830, 690], [822, 780], [846, 848, 1], [434, 848, 1], [458, 780], [450, 690], [412, 580], [396, 480], [434, 424]];
export function torso(P, o = {}) {
  const { t = 0, rim } = o;
  P.fill(BODY, { col: COAT.base, col2: "#d8921a", grad: [640, 460, 640, 820], ink: INK, inkW: 3.6, tex: 0.3, shade: COAT.dark, shadeW: 60, light: [-0.5, -0.8], rim, rimW: 9, rimDir: [0.95, -0.2] });
  const C = { clip: BODY };
  P.fill([[640, 420], [790, 420], [880, 470], [820, 700], [845, 860], [700, 860], [735, 700], [712, 560]], { ...C, col: COAT.dark, a1: 0.9, tex: 0.3 });
  for (const m of [(p) => p, flip]) {
    P.fill(m([[420, 470], [470, 432], [556, 418], [520, 450], [468, 470], [430, 520]]), { ...C, col: COAT.lit, tex: 0.3 });
    P.fill(m([[450, 560], [490, 620], [486, 720], [462, 690], [468, 620]]), { ...C, col: COAT.deep, a1: 0.8 });
    for (const q of [[[440, 500], [500, 540], [528, 630]], [[470, 640], [520, 662], [580, 660]], [[462, 790], [500, 720], [540, 700]], [[430, 450], [476, 500], [486, 560]]]) P.line(m(q), [0, 4, 0], COAT.deep, C);
  }
  // the band across the chest, broken by the placket
  const band = [[380, 596], [640, 624], [900, 590], [900, 634], [640, 668], [380, 640]];
  P.fill(band, { ...C, col: BAND.base, ink: INK, inkW: 2.6, shade: BAND.dark, shadeW: 24, light: [-0.6, -0.8] });
  for (let x = 420; x < 880; x += 46) P.line([[x, 590], [x + 26, 670]], [2, 3, 2], BAND.dark, { clip: band, a1: 0.7 });
  // placket and toggles
  P.fill([[622, 440], [668, 440], [664, 860], [626, 860]], { ...C, col: COAT.base, ink: INK, inkW: 2.6, shade: COAT.dark, shadeW: 18, light: [-1, 0] });
  for (const y of [492, 560, 704, 774]) {
    P.line([[610, y - 2], [642, y + 6], [682, y - 3]], [3, 4, 3], COAT.deep, C);
    P.fill([[624, y - 9], [662, y - 1], [666, y + 9], [660, y + 14], [622, y + 6], [618, y - 4]], { col: NAVY.base, ink: INK, inkW: 2.4, rim: NAVY.lit, rimW: 5, rimDir: [-0.3, -0.95] });
  }
  // the belt, its brass spool and pouch
  P.fill([[420, 752], [640, 776], [860, 748], [866, 796], [640, 826], [414, 800]], { ...C, col: NAVY.base, ink: INK, inkW: 2.6, shade: NAVY.dark, shadeW: 20 });
  P.fill([[614, 764], [668, 764], [670, 824], [612, 824]], { col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.dark, shadeW: 16, rim: BRASS.lit, rimW: 6, rimDir: [-0.6, -0.8] });
  P.fill([[630, 780], [654, 780], [654, 808], [630, 808]], { col: NAVY.dark, ink: INK, inkW: 1.6 });
  // a coil of copper line slung from the shoulder, swinging
  const sw = 4 * Math.sin(t * 3);
  for (let i = 0; i < 5; i++) {
    const q = [[862 - i * 7, 446 + i * 4], [800 - i * 4 + sw * 0.4, 560 + i * 9], [716 + i * 8 + sw, 690 + i * 6], [800 + i * 9 + sw, 752 - i * 5], [870 - i * 2 + sw * 0.5, 660 - i * 8], [884 - i * 6, 520 - i * 4]];
    P.line([...q, q[0]], [9, 9], INK, {});
    P.line([...q, q[0]], [5, 5], i % 2 ? BRASS.base : BRASS.dark, {});
    P.line(q.slice(0, 3), [0, 2.2, 0], BRASS.lit, {});
  }
  P.fill([[814, 640], [878, 626], [890, 660], [826, 676]], { col: NAVY.base, ink: INK, inkW: 2.6, rim: NAVY.lit, rimW: 5, rimDir: [0, -1] });
  badge(P, 552, 540);
  for (const x of [610, 678]) for (let y = 452; y < 850; y += 17) P.line([[x, y], [x, y + 8]], [2, 2], COAT.deep); // no clip: a clip costs hundreds of points each
  // rain: hard wet slivers where the slicker turns to the light, and beads standing on it
  for (const q of [[[428, 486], [458, 452], [512, 434]], [[436, 660], [448, 700], [452, 742]], [[776, 436], [830, 462], [862, 502]], [[690, 690], [702, 736], [700, 790]], [[494, 690], [516, 714], [552, 722]], [[566, 456], [590, 488], [600, 530]]]) wet(P, BODY, q, 9);
  if (!o.far) [[430, 455, 150, 120], [700, 430, 150, 130], [470, 680, 140, 60], [690, 680, 120, 60]].forEach((b, i) => beads(P, 10, ...b, i + 1));
}
function wet(P, clip, q, w) {
  P.line(q, [0, w, 0], "#fff3b4", { clip, a1: 0.95 });
  P.line(q.map(([x, y]) => [x + 9, y + 12]), [0, w * 0.3, 0], "#fff3b4", { clip, a1: 0.8 });
}
// drops standing on the slicker; unclipped, so each patch must lie well inside the cloth
function beads(P, n, x, y, w, h, seed) {
  for (let i = 0; i < n; i++) {
    const X = x + w * hash(i + seed * 17), Y = y + h * hash(i + seed * 31 + 5), r = 2 + 3.4 * hash(i + seed) ** 2;
    P.fill([[X, Y - r * 1.7, 1], [X + r, Y], [X, Y + r], [X - r, Y]], { col: "#ffdd6a", ink: "#8a4d14", inkW: 1.3, wob: 0 });
    P.fill([[X - r * 0.7, Y - r * 0.2], [X - r * 0.1, Y - r * 0.7], [X + r * 0.1, Y - r * 0.1]], { col: "#fffdf0", wob: 0 });
  }
}
// the warden's patch: a kite on its string, a bolt through it
function badge(P, x, y) {
  P.fill([[x, y - 38, 1], [x + 27, y - 6, 1], [x, y + 40, 1], [x - 27, y - 6, 1]], { col: NAVY.base, ink: INK, inkW: 3, rim: BRASS.lit, rimW: 6, rimDir: [-0.5, -0.85] });
  P.line([[x, y - 36], [x, y + 38]], [1.8, 1.8], BRASS.base);
  P.line([[x - 25, y - 6], [x + 25, y - 6]], [1.8, 1.8], BRASS.base);
  P.fill([[x + 6, y - 24, 1], [x - 10, y + 2, 1], [x - 1, y + 2, 1], [x - 6, y + 24, 1], [x + 12, y - 6, 1], [x + 2, y - 6, 1]], { col: HAIR.hi, ink: INK, inkW: 1.6 });
  P.line([[x, y + 40], [x + 9, y + 52], [x - 3, y + 64], [x + 6, y + 76]], [2.4, 2.2, 1.6, 0], BRASS.lit);
}
// the stand-up storm collar over the chin of the neck, open on a navy roll-neck
export function collar(P, o = {}) {
  const { rim } = o;
  P.fill([[548, 366], [640, 388], [732, 366], [716, 440], [640, 520], [564, 440]], { col: NAVY.base, ink: INK, inkW: 3, shade: NAVY.dark, shadeW: 26, light: [0, -1] });
  for (const y of [396, 414, 434]) P.line([[574, y - 8], [640, y + 12], [706, y - 8]], [0, 3, 0], NAVY.dark);
  for (const [s, m] of [[-1, (p) => p], [1, flip]]) {
    const flapQ = m([[552, 350, 1], [578, 402], [614, 470], [626, 540, 1], [556, 500], [486, 470], [438, 414, 1], [476, 392], [508, 362]]);
    P.fill(flapQ, { col: COAT.base, ink: INK, inkW: 3.6, tex: 0.3, shade: COAT.dark, shadeW: s > 0 ? 44 : 22, light: [-0.7, -0.7], rim: s > 0 ? rim : undefined, rimW: 9, rimDir: [0.9, -0.4] });
    P.fill(m([[548, 362], [566, 400], [596, 450], [560, 432], [520, 384]]), { clip: flapQ, col: s > 0 ? COAT.dark : COAT.lit, tex: 0.3 });
    P.line(m([[452, 418], [496, 462], [560, 490], [612, 524]]), [0, 3, 0], COAT.deep, { clip: flapQ });
    P.line(m([[470, 412], [512, 448], [566, 474], [606, 502]]), [2, 2.4, 2], COAT.deep, { clip: flapQ, a1: 0.8 });
    const snap = (r) => Array.from({ length: 10 }, (_, i) => m([[500 + r * Math.cos(i / 1.59), 436 + r * Math.sin(i / 1.59)]])[0]);
    P.fill(snap(10), { col: BRASS.base, ink: INK, inkW: 2.4, shade: BRASS.dark, shadeW: 8 });
    P.fill(snap(3.5), { col: BRASS.lit });
  }
}

export function armRaise(P, o = {}) {
  const pose = o.pose ?? "raise", p = POSE[pose], f = p.fist, charge = o.charge ?? 1;
  sleeve(P, ...p.r, o);
  if (pose === "front") return forkFront(P, { ...f, t: o.t, charge, rim: o.rim });
  const c = Math.cos(f.ang), s = Math.sin(f.ang);
  bracer(P, p.r[1], p.r[2], { t: o.t, charge, rim: o.rim, to: [f.x - 116 * s * f.k, f.y + 116 * c * f.k] });
  fork(P, { ...f, t: o.t, charge, rim: o.rim });
}
export function armBack(P, o = {}) {
  const [s, e, w] = POSE[o.pose ?? "raise"].l;
  sleeve(P, s, e, w, o);
  const d = [w[0] - e[0], w[1] - e[1]], a = Math.atan2(d[1], d[0]) - Math.PI / 2, c = Math.cos(a), sn = Math.sin(a);
  P.with((x, y) => [w[0] + x * c - y * sn, w[1] + x * sn + y * c], () => {
    // a spread rubber glove
    const g = { col: NAVY.base, ink: INK, inkW: 2.8, shade: NAVY.dark, shadeW: 20, rim: NAVY.lit, rimW: 6, rimDir: [-0.5, -0.8] };
    for (const [x, len, lean] of [[-26, 56, -20], [-8, 74, -6], [12, 72, 8], [29, 54, 22]]) P.fill([[x - 10, 26], [x + lean * 0.5 - 9, 26 + len * 0.6], [x + lean - 4, 30 + len], [x + lean + 7, 28 + len], [x + lean * 0.5 + 9, 24 + len * 0.6], [x + 10, 26]], g);
    P.fill([[28, 6], [56, 30], [66, 56], [54, 62], [40, 42], [22, 34]], g);
    P.fill([[-34, -6], [34, -6], [36, 34], [16, 48], [-18, 48], [-36, 32]], g);
    P.line([[-24, 34], [0, 28], [26, 34]], [0, 4, 0], BRASS.base);
  });
}

// the whole upper figure: pose "raise" | "aim" | "rest", charge 0..1
export function bust(P, o = {}) {
  const t = o.t ?? 0, rim = o.rim ?? "#5ff0ff", breathe = 1.6 * Math.sin(t * 2.1), p = { ...o, t, rim };
  armBack(P, p);
  torso(P, p);
  head(P, { ...p, dy: (o.dy ?? 0) + breathe });
  collar(P, p);
  armRaise(P, p);
}

// ---- legs, coat tails, boots: feet at y = 1330 --------------------------------------------------------------------------------
// hip, knee, ankle: screen-left leg, then screen-right
const STANCE = {
  stand: [[[565, 830], [470, 1030], [430, 1215]], [[715, 830], [780, 1035], [832, 1215]]],
  brace: [[[570, 862], [392, 1008], [290, 1215]], [[710, 862], [898, 1024], [990, 1215]]],
};
const stanceOf = (o) => o.stance ?? (o.pose === "aim" || o.pose === "front" ? "brace" : "stand");
function legs(P, o) {
  STANCE[stanceOf(o)].forEach(([h, k, a], i) => {
    const side = i ? -1 : 1, at = (pts) => pts.map(([x, y, c]) => [a[0] + side * x, a[1] + y, c]), m = (pts) => pts.map(([x, y, c]) => [k[0] + side * x, k[1] + y, c]);
    const L = limb(P, h, k, a, [68, 50, 40], { col: NAVY.base, shade: NAVY.dark, shadeW: 50, light: [-0.6, -0.8], rim: o.rim, rimW: 9 });
    for (const d of [-26, 4, 30]) P.line([[k[0] - 46, k[1] + d - 10], [k[0], k[1] + d + 8], [k[0] + 46, k[1] + d - 14]], [0, 4, 0], NAVY.dark, { clip: L.q });
    P.line([[h[0] - side * 30, h[1] + 40], [(h[0] + k[0]) / 2 - side * 34, (h[1] + k[1]) / 2], [k[0] - side * 28, k[1] - 30]], [0, 6, 0], NAVY.lit, { clip: L.q });
    P.fill(m([[-46, -30], [30, -40], [38, 40], [-34, 48]]), { col: NAVY.lit, ink: INK, inkW: 2.6, shade: NAVY.base, shadeW: 20 });
    const boot = at([[-44, -65], [48, -65], [56, 25], [70, 75], [56, 111, 1], [-100, 115, 1], [-104, 77], [-46, 43]]);
    P.fill(boot, { col: "#15172c", ink: INK, inkW: 3.6, shade: "#08091a", shadeW: 30, rim: o.rim, rimW: 10, rimDir: [0.4, -0.9] });
    P.fill(at([[-52, -69], [56, -69], [58, -33], [-48, -29]]), { col: COAT.base, ink: INK, inkW: 3, shade: COAT.dark, shadeW: 16 });
    P.fill(at([[-130, 93], [90, 87], [90, 121], [-130, 125]]), { clip: boot, col: BRASS.dark, ink: INK, inkW: 2.4 });
    for (const y of [-1, 29]) P.line(at([[-42, y + 10], [2, y], [52, y + 6]]), [3, 7, 3], BRASS.base, { clip: boot });
    P.line(at([[-92, 80], [-62, 62], [-26, 58]]), [0, 7, 0], "#4b55a8", { clip: boot });
  });
}
function tails(P, o) {
  const { t = 0, wind = 1, rim } = o, f = (i, k) => k * wind * Math.sin(t * 4.6 + i * 1.9);
  // screen right catches the wind and flies far; screen left hangs heavy and torn
  const fly = [[700, 800], [846, 800, 1], [944 + f(1, 10), 884], [1100 + f(2, 22), 894 + f(3, 16)], [1270 + f(4, 34), 800 + f(5, 30), 1], [1190 + f(6, 24), 938 + f(7, 18)], [1262 + f(8, 26), 984 + f(9, 24), 1], [1120 + f(8, 16), 1040], [1000, 1040], [960, 1130 + f(9, 18), 1], [880, 1016], [822, 1070 + f(3, 12), 1], [770, 960], [704, 870]];
  const hang = [[580, 800], [434, 800, 1], [396, 930], [318 + f(10, 12), 1084, 1], [424, 1034], [436 + f(2, 8), 1136, 1], [488, 1048], [530 + f(11, 10), 1112, 1], [552, 960], [590, 870]];
  for (const q of [fly, hang]) P.fill(q, { col: COAT.base, col2: COAT.dark, grad: [640, 820, 700, 1090], hard: 0.55, jag: 30, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 11, rimDir: [0.6, -0.6] });
  P.fill([[846, 800], [950, 910], [1110, 950], [1270, 860], [1280, 1010], [1000, 1040], [920, 990], [840, 900]], { clip: fly, col: COAT.deep, a1: 0.85 });
  for (const q of [[[820, 830], [940, 930], [1180, 880]], [[800, 860], [880, 980], [930, 1100]], [[760, 850], [800, 940], [830, 1040]], [[900, 870], [1040, 990], [1230, 975]]]) P.line(q, [0, 7, 0], COAT.deep, { clip: fly });
  for (const q of [[[500, 810], [450, 930], [350, 1060]], [[540, 830], [500, 940], [440, 1100]], [[560, 850], [540, 960], [526, 1080]]]) P.line(q, [0, 7, 0], COAT.deep, { clip: hang });
  P.fill([[890, 980], [1330, 860], [1330, 908], [896, 1028]], { clip: fly, col: BAND.base, ink: INK, inkW: 2.6 });
  P.fill([[300, 1000], [580, 1004], [580, 1040], [300, 1044]], { clip: hang, col: BAND.base, ink: INK, inkW: 2.6 });
  for (const q of [[[870, 838], [940, 894], [1040, 916]], [[1090, 930], [1150, 902], [1220, 846]], [[458, 852], [430, 930], [392, 1000]]]) wet(P, q[0][0] > 640 ? fly : hang, q, 10);
  if (!o.far) { beads(P, 16, 790, 850, 180, 120, 3); beads(P, 10, 450, 840, 90, 160, 5); }
}
// draw at scale k: widths that the point transform does not carry (ink, rim, shade, softness) shrink too
export function scaled(P, k, draw) {
  const { fill, line } = P, j = Math.min(1.4, Math.sqrt(k)), step = 4 / Math.min(1, k * 1.2); // fewer points when small, or a frame overflows the painter
  P.fill = (pts, o = {}) => fill.call(P, pts, { step, ...o, inkW: (o.inkW ?? 0) * j, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, jag: (o.jag ?? 0) * k, wob: (o.wob ?? 0.8) * j });
  P.line = (pts, w, col, o = {}) => line.call(P, pts, w, col, { step, ...o });
  try { draw(); } finally { P.fill = fill; P.line = line; }
}
// the full figure. x, y: between the feet; h: its height in sheet px (240 reads at a third of the frame, 700 fills it)
export function full(P, o = {}) {
  const { x = 640, y = 700, h = 660 } = o, k = h / 1340, p = { pose: "raise", far: h < 420, ...o, rim: o.rim ?? "#5ff0ff" };
  const brace = stanceOf(p) === "brace", drop = brace ? 34 : 0, lean = brace ? (p.lean ?? -0.07) : 0, c = Math.cos(lean), sn = Math.sin(lean);
  const upper = (px, py) => [640 + (px - 640) * c - (py - 850) * sn, 850 + drop + (px - 640) * sn + (py - 850) * c];
  scaled(P, k, () => P.with((px, py) => [x + (px - 640) * k, y + (py - 1330) * k, k], () => { legs(P, p); P.with(upper, () => { tails(P, p); bust(P, p); }); }));
}
// flat shapes for silhouettes, in head/bust coordinates (feet at y 1330)
const spikes = (set) => set.map(([a, c, t]) => [a, [...t, 1], c]);
export const SILHOUETTE = [
  BODY, CAP, [[505, 250], [530, 130], [640, 90], [750, 130], [772, 250], [720, 370], [640, 392], [560, 370]], ...spikes(TAIL), ...spikes(CREST),
  [[500, 214, 1], [478, 140], [520, 78, 1], [566, 34], [610, 40, 1], [662, 2], [722, 18, 1], [800, 46], [840, 100, 1], [896, 158], [868, 208, 1], [866, 260], [778, 306, 1], [700, 250, 1]], // the thunderhead
  // the slicker's flying hem, the torn left hem, the legs and boots
  [[434, 800, 1], [846, 800, 1], [944, 884], [1100, 894], [1270, 800, 1], [1190, 938], [1262, 984, 1], [1040, 1040, 1], [960, 1130, 1], [880, 1016, 1], [822, 1070, 1], [704, 870, 1], [590, 870, 1], [530, 1112, 1], [488, 1048, 1], [436, 1136, 1], [424, 1034, 1], [318, 1084, 1], [396, 930]],
  [[500, 830, 1], [640, 850, 1], [522, 1040], [478, 1190, 1], [486, 1326, 1], [330, 1330, 1], [326, 1292, 1], [386, 1250, 1], [386, 1150, 1], [412, 1025]],
  [[780, 830, 1], [640, 850, 1], [730, 1040], [788, 1190, 1], [780, 1326, 1], [934, 1330, 1], [938, 1292, 1], [876, 1250, 1], [876, 1150, 1], [848, 1025]],
];
export { turn };
export { armField, bolt, field, fork } from "./kite-rig.js";

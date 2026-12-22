// KITE, the rooftop line warden worn by the seal: an original character. Storm mane, brass goggles, a signal-yellow slicker,
// a copper fork-rail on the right arm. The file keeps the dock's slot name.
import { mix, scale } from "../painter.js";
import { both, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { bracer, fork, forkThree, FORK, strap } from "./kite-rig.js";

export const INK = "#140d1c";
// storm cloud, not a flat blue: silver on top, bruised violet under, lightning white at the edges
const HAIR = { lit: "#cdd2f2", mid: "#5d548c", dark: "#2b234f", deep: "#140f2b", hi: "#e6fcff" };
const COAT = { base: "#f0b21e", lit: "#ffdb57", dark: "#bd7417", deep: "#6d3a1c" };
const NAVY = { base: "#1c2247", lit: "#333e74", dark: "#0c0e24" };
const BRASS = { base: "#c98a3e", lit: "#ffd58a", dark: "#6e4320" };
const BAND = { base: "#bfe9f2", dark: "#6fa3bd" };
// the pup's own pale coat, weathered: blue grey round a cream face
const PELT = { fur: "#8f9bb5", dark: "#66708c", light: "#c6cad8", pale: "#f4ead9", nose: "#232636" };

// expression -> the face: how far the eye is open, how hard the lid cuts it, the mouth, the eye light, the brows
const FACE = {
  calm: { open: 1, lid: 0, grin: 0, glow: 0.8, lift: [-7, -10] },
  power: { open: 1, lid: 0.6, grin: 0.4, glow: 1.6, lift: [-4, 6] },
  shout: { open: 1, lid: 0.72, grin: 1, glow: 1.9, lift: [-12, 14] },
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

// ---- the face -----------------------------------------------------------------------------------------------------------------
const wide = (x, y) => [640 + (x - 640) * (1 + 0.17 * Math.min(1, Math.max(0, (y - 150) / 100))), y, 1];
const disc = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
// the shared skull, round and wide, without its cheek spikes; at full-figure size without its hatching and in the coat's line weight
function skull(P, o) {
  const { fill, line } = P;
  P.line = (pts, w, col, k = {}) => { if (k.z !== -14 && k.z !== -6 && !(o.flat && Math.max(...[w].flat()) < 4)) line.call(P, pts, w, col, k); };
  if (o.flat) P.fill = (pts, k = {}) => fill.call(P, pts, { ...k, tex: 0, inkW: k.inkW ? Math.max(3.8, k.inkW) : 0 });
  try {
    P.with(wide, () => {
      sealHead(P, { t: o.t, rim: o.rim, open: 0, grin: 0, glow: 0, four: false, pal: PELT });
      P.fill(both([[640, 190], [612, 168], [574, 166], [540, 188], [524, 232], [526, 292], [548, 344], [592, 380], [640, 390]]), { clip: SKULL, col: PELT.pale, col2: "#e4d5c2", grad: [640, 300, 640, 390], hard: 0.6, tex: o.flat ? 0 : 0.2, z: 10, ink: "#8d8aa0", inkW: 1.6 });
    });
  } finally { P.fill = fill; P.line = line; }
}
// the pup's big round eye; a slanting lid makes it fierce
function eye(P, x, y, r, f, inner) {
  const z = 16, open = f.open ?? 1, g = f.glow ?? 1;
  if (open < 0.12) return P.line([[x - r, y], [x, y + r * 0.4], [x + r, y]], [2, 9, 2], INK, { z });
  const ball = disc(x, y, r, r * 1.08);
  P.fill(ball, { z, col: INK, ink: INK, inkW: 4 });
  P.fill(disc(x, y + 1, r * 0.88, r * 0.95), { z, col: "#071024", col2: scale([0.09, 0.62, 0.8], 0.55 + 0.5 * g), grad: [x, y - r * 0.5, x, y + r], hard: 0.3 });
  P.fill(disc(x, y + r * 0.56, r * 0.6, r * 0.32), { z, clip: ball, col: scale([0.45, 1.25, 1.4], 0.45 + 0.55 * g), soft: r * 0.16 });
  P.fill(disc(x, y, r * 0.4, r * 0.46), { z, col: "#050912" });
  P.fill(disc(x - r * 0.36, y - r * 0.24, r * 0.3, r * 0.33), { z, col: [1.9, 2, 2.1], wob: 0 });
  P.fill(disc(x + r * 0.4, y + r * 0.34, r * 0.13), { z, col: [1.8, 2, 2.1], wob: 0 });
  // the lid: down from above, lower toward the nose
  const lid = Math.max(f.lid ?? 0, (1 - open) * 2), top = y - r * 1.08;
  if (lid > 0.02) {
    const out = [x - inner * r * 1.3, top + r * lid * 0.45], into = [x + inner * r * 1.3, top + r * lid * 1.25];
    P.fill([[x - inner * r * 1.4, y - r * 2, 1], [x + inner * r * 1.4, y - r * 2, 1], [...into, 1], [...out, 1]], { z, clip: disc(x, y, r * 1.2, r * 1.28), col: PELT.fur });
    P.line([out, into], [6, 9, 6], INK, { z, clip: disc(x, y, r * 1.25, r * 1.33) });
  }
  if (g > 1) P.fill(disc(x, y, r * 2, r * 1.6), { z, col: scale([0.15, 0.5, 0.6], g - 0.6), add: 1, a1: 0.35, soft: r * 1.2, wob: 0 });
}
function face(P, f) {
  skull(P, f);
  for (const s of [-1, 1]) P.fill(disc(640 + s * 108, 268, 25, 14), { z: 14, col: "#ff8f9e", a1: 0.6, soft: 7 });
  for (const s of [-1, 1]) eye(P, 640 + s * 71, 214, 32, f, -s);
  // thick whiskers from under the pads
  for (const s of [-1, 1]) [[268, 250, 262], [282, 278, 292], [296, 304, 324]].forEach(([y0, y1, y2], i) => {
    const w = 3 * Math.sin((f.t ?? 0) * 3 + i), q = [[640 + s * 56, y0], [640 + s * 110, y1 - 4 + w * 0.4], [640 + s * (166 - i * 8), y2 + w]];
    P.line(q, [7, 5, 0], INK, { z: 34 });
    P.line(q, [3.4, 2.4, 0], "#fff8ec", { z: 34 });
  });
  const g = f.grin ?? 0;
  if (g > 0.7) {
    const maw = [[604, 294, 1], [676, 294, 1], [692, 346, 1], [668, 354], [640, 346], [612, 354], [588, 346, 1]];
    P.fill(maw, { z: 24, col: "#2c0a18", ink: INK, inkW: 4.5 });
    P.fill(disc(640, 355, 30, 17), { z: 24, clip: maw, col: "#d8435f" });
    const tooth = (x, y, h, w) => P.fill([[x - w, y, 1], [x + w, y, 1], [x, y + h, 1]], { z: 24, clip: maw, col: "#fffaf0", ink: INK, inkW: 1.6, wob: 0 });
    for (const s of [-1, 1]) { tooth(640 + s * 30, 303, 24, 8); tooth(640 + s * 16, 305, 11, 6); tooth(640 + s * 40, 348, -19, 7); tooth(640 + s * 22, 349, -10, 6); }
  }
  for (const s of [-1, 1]) {
    P.fill([[640, 264], [640 + s * 25, 258], [640 + s * 55, 268], [640 + s * 60, 287], [640 + s * 46, 305], [640 + s * 18, 309], [640, 297]], { z: 30, col: "#f5ddb4", ink: INK, inkW: 3.4, shade: "#d7ab80", shadeW: 16, light: [-0.3, -0.95] });
    for (const [dx, dy] of [[25, 278], [40, 281], [21, 291], [37, 294]]) P.fill(disc(640 + s * dx, dy, 4.6, 4.6, 8), { z: 34, col: "#5a3326", wob: 0 });
  }
  if (f.clench) {
    // bared and locked: two rows of teeth meeting on a zigzag
    P.fill([[602, 302, 1], [678, 302, 1], [694, 318, 1], [672, 340], [640, 334], [608, 340], [586, 318, 1]], { z: 26, col: "#fffaf0", ink: INK, inkW: 4.5, wob: 0 });
    P.line([[590, 320, 1], [606, 326, 1], [620, 318, 1], [634, 327, 1], [646, 318, 1], [660, 327, 1], [674, 318, 1], [690, 320, 1]], [3, 3.4, 3], INK, { z: 27, wob: 0 });
  } else if (g <= 0.7) P.line([[615, 309 - g * 4], [628, 318], [640, 306], [652, 318], [665 + g * 6, 309 - g * 22]], [1.5, 5.5, 4, 5.5, 1.5], INK, { z: 34 });
  P.line([[640, 266], [640, 298]], [3, 3], INK, { z: 36 });
  P.fill(both([[640, 244], [624, 245], [617, 252], [624, 262], [634, 269], [640, 270]]), { z: 44, col: PELT.nose, ink: INK, inkW: 3 });
  P.line([[625, 251], [634, 248], [645, 249]], [0, 4.5, 0], "#c3c8dc", { z: 44 });
}
// o: t, expr, yaw, pitch, roll, dx, dy, wind, rim, flat, plus open, lid, grin, glow, lift to override the expression
export function head(P, o = {}) {
  const f = { ...FACE[o.expr ?? "calm"], ...o };
  const grow = o.mane ?? 1, snout = o.snout ?? 0;
  P.with(turn(o), () => {
    P.with((x, y) => [650 + (x - 650) * grow, 200 + (y - 200) * grow, 1], () => hairBack(P, o));
    P.with((x, y, z) => [z >= 24 && z <= 44 ? x - snout : x, y], () => face(P, f));
    brows(P, f.lift);
    hairFront(P, o);
    goggles(P, o);
    // a charge scar of light on the right cheek
    if (f.glow > 1) P.line([[764, 242], [750, 256], [763, 260], [746, 280]], [0, 5, 4, 0], [0.9, 2.2, 2.4], { z: 30, wob: 0 });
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
// shoulder, elbow and wrist as one outline: the outside of the elbow swells, the inside creases
export function bentOutline(s, e, w, r) {
  const n = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
  const a = n(s, e), b = n(e, w), l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, m = [(a[0] + b[0]) / l, (a[1] + b[1]) / l], k = r[1] / Math.max(0.55, m[0] * a[0] + m[1] * a[1]);
  const at = (p, v, d, c = 0) => [p[0] + v[0] * d, p[1] + v[1] * d, c], half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const turns = (e[0] - s[0]) * (w[1] - e[1]) - (e[1] - s[1]) * (w[0] - e[0]) > 0 ? -1 : 1; // which side is outside
  const side = (g) => (g === turns
    ? [at(half(s, e), a, g * (r[0] + r[1]) * 0.54), at(e, a, g * r[1] * 1.04), at(e, m, g * r[1] * 1.2), at(e, b, g * r[1] * 1.04), at(half(e, w), b, g * (r[1] + r[2]) * 0.54)]
    : [at(half(s, e), a, g * (r[0] + r[1]) * 0.45), at(e, m, g * k * 0.95, 1), at(half(e, w), b, g * (r[1] + r[2]) * 0.48)]);
  return [at(s, a, r[0]), ...side(1), at(w, b, r[2], 1), at(w, b, -r[2], 1), ...side(-1).reverse(), at(s, a, -r[0])];
}
function sleeve(P, s, e, w, o) {
  const style = { col: o.near ? COAT.lit : COAT.base, shade: o.near ? COAT.base : COAT.dark, shadeW: 46, light: [-0.4, -0.9], rim: o.rim, rimW: 7 };
  const bent = (e[0] - s[0]) * (w[0] - e[0]) + (e[1] - s[1]) * (w[1] - e[1]) < 0;
  let L;
  if (bent) {
    const n = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; };
    L = { q: bentOutline(s, e, w, [66, 54, 40]), n1: n(s, e), n2: n(e, w), at: (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k] };
    P.fill(L.q, { ink: INK, inkW: o.near ? 7 : 3.6, inkV: 0.7, tex: 0.3, ...style });
    for (const g of [-18, 6, 28]) P.line([[e[0] - 44, e[1] + g - 8], [e[0], e[1] + g + 8], [e[0] + 44, e[1] + g - 14]], [0, 5, 0], COAT.deep, { clip: L.q });
  } else L = limb(P, s, e, w, [66, 48, 36], style);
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
  aim: { r: [[470, 474], [412, 606], [272, 508]], l: [[825, 470], [990, 612], [1064, 728]], fist: { x: 140, y: 500, ang: -1.5708, k: 1.4 } },
  rest: { r: [[455, 468], [300, 620], [300, 770]], l: [[825, 470], [985, 600], [985, 760]], fist: { x: 298, y: 804, ang: 3.0, k: 0.85 } },
  // the recoil, the rail held on after it with a flipper on the hip, and the low two-flipper hold over the city
  kick: { r: [[470, 474], [332, 414], [236, 312]], l: [[825, 470], [1036, 496], [1116, 372]], fist: { x: 160, y: 218, ang: -0.84, k: 1.34 } },
  // the shot: the whole sleeve out from the shoulder, elbow locked, the rail pointed down the street
  shoot: { r: [[478, 478], [322, 448], [176, 408]], l: [[825, 470], [1006, 560], [1100, 660]], fist: { x: 56, y: 366, ang: -1.24, k: 1.36 } },
  // the gathering: the rail drawn down and back; and the throw of it up once the fields lock
  draw: { r: [[455, 468], [378, 650], [282, 628]], l: [[825, 470], [1030, 520], [1110, 640]], fist: { x: 262, y: 596, ang: -1.1, k: 1.06 } },
  shove: { r: [[455, 468], [236, 560], [268, 420]], l: [[825, 470], [1000, 620], [930, 744]], fist: { x: 282, y: 386, ang: -0.2, k: 1.1 } },
  hold: { r: [[470, 474], [420, 628], [282, 556]], l: [[825, 470], [1012, 604], [880, 712]], fist: { x: 152, y: 556, ang: -1.68, k: 1.36 } },
  low: { r: [[470, 474], [424, 672], [306, 682]], l: [[825, 470], [930, 672], [716, 736]], fist: { x: 224, y: 676, ang: -1.12, k: 1.38 } },
  front: { r: [[452, 470], [330, 650], [566, 590]], l: [[825, 474], [996, 662], [1052, 506]], fist: { x: 505, y: 532, ang: -1.36, k: 1 } },
};
// where the charge sits for a pose: the beam leaves from here along dir (radians, sheet axes); front fires at the lens
export function tip(pose = "raise") {
  const f = (POSE[pose] ?? pose).fist, c = Math.cos(f.ang), s = Math.sin(f.ang), [u, v] = FORK.ball;
  if (pose === "front") return { x: f.x, y: f.y, dir: null };
  return { x: f.x + (u * c - v * s) * f.k, y: f.y + (u * s + v * c) * f.k, dir: f.ang - Math.PI / 2 };
}
const poseOf = (o) => ({ ...POSE[o.pose ?? "raise"], ...o.arm });
// part way from one pose to another; w may overshoot
export function blend(a, b, w) {
  const p = (u, v) => [mix(u[0], v[0], w), mix(u[1], v[1], w)], from = POSE[a] ?? a, to = POSE[b] ?? b, f = from.fist, g = to.fist;
  return { r: from.r.map((q, i) => p(q, to.r[i])), l: from.l.map((q, i) => p(q, to.l[i])), fist: { x: mix(f.x, g.x, w), y: mix(f.y, g.y, w), ang: mix(f.ang, g.ang, w), k: mix(f.k, g.k, w) } };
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
  if (!o.seal) {
    P.fill([[548, 366], [640, 388], [732, 366], [716, 440], [640, 520], [564, 440]], { col: NAVY.base, ink: INK, inkW: 3, shade: NAVY.dark, shadeW: 26, light: [0, -1] });
    for (const y of [396, 414, 434]) P.line([[574, y - 8], [640, y + 12], [706, y - 8]], [0, 3, 0], NAVY.dark);
  }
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
  const pose = o.pose ?? "raise", p = poseOf(o), f = p.fist, charge = o.charge ?? 1;
  // thrust at the lens: the near arm is lit a step up and lined heavier, so upper arm, elbow and forearm read against the coat
  sleeve(P, ...p.r, pose === "front" ? { ...o, near: true } : o);
  if (pose === "front") return forkThree(P, { t: o.t, charge, rim: o.rim });
  const c = Math.cos(f.ang), s = Math.sin(f.ang);
  const to = [f.x - 92 * s * f.k, f.y + 92 * c * f.k];
  // levelled, the forearm and cuff stay whole and the cell is strapped on top of them
  if (pose === "aim") strap(P, p.r[1], p.r[2], { t: o.t, charge, rim: o.rim, to });
  else bracer(P, p.r[1], p.r[2], { t: o.t, charge, rim: o.rim, to });
  fork(P, { ...f, t: o.t, charge, rim: o.rim, lift: o.regrip, mitt: o.seal });
  if (pose === "aim") wrist(P, f, p.r[2], o.rim);
}
// wrist and storm cuff run over the handle from the heel of the glove, so the two are one limb; the butt peeks out under them
function wrist(P, f, w, rim) {
  const c = Math.cos(f.ang), s = Math.sin(f.ang), along = (d, v) => [f.x - s * d * f.k - c * v * f.k, f.y + c * d * f.k - s * v * f.k];
  P.fill(Array.from({ length: 12 }, (_, i) => along(96 + 15 * Math.cos(i / 1.91), 40 + 19 * Math.sin(i / 1.91))), { col: "#d98a45", ink: INK, inkW: 3.4 });
  const dx = w[0] - f.x, dy = w[1] - f.y, l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], end = [w[0] + (dx / l) * 30, w[1] + (dy / l) * 30];
  const side = along(56, 24), flip = (side[0] - f.x) * n[0] + (side[1] - f.y) * n[1] < 0 ? -1 : 1;
  P.fill([along(46, 2), [...along(58, 28), 1], [end[0] + n[0] * 44 * flip, end[1] + n[1] * 44 * flip, 1], [end[0] - n[0] * 44 * flip, end[1] - n[1] * 44 * flip, 1], [...along(58, -26), 1]], { col: NAVY.base, ink: INK, inkW: 4, shade: NAVY.dark, shadeW: 24, light: [-0.4, -0.9], rim, rimW: 7, rimDir: [0, -1] });
  P.line([[w[0] + n[0] * 42, w[1] + n[1] * 42], [w[0] - n[0] * 42, w[1] - n[1] * 42]], [8, 8], BAND.base);
}
export function armBack(P, o = {}) {
  const [s, e, w] = poseOf(o).l;
  sleeve(P, s, e, w, o);
  if (o.pose === "front") P.line([[e[0] - 46, e[1] - 22], [e[0] - 6, e[1] - 4], [e[0] + 8, e[1] + 36]], [0, 9, 0], INK);
  const d = [w[0] - e[0], w[1] - e[1]], a = Math.atan2(d[1], d[0]) - Math.PI / 2, c = Math.cos(a), sn = Math.sin(a), k = o.pose === "front" ? 1.3 : 1.12;
  P.with((x, y) => [w[0] + (x * c - y * sn) * k, w[1] + (x * sn + y * c) * k, k], () => {
    const g = { col: NAVY.base, ink: INK, inkW: 3.2, shade: NAVY.dark, shadeW: 24, rim: NAVY.lit, rimW: 8, rimDir: [-0.5, -0.8] };
    if (o.pose === "front") {
      P.fill([[-36, -4], [36, -4], [52, 30], [44, 66], [14, 82], [-26, 76], [-48, 50], [-50, 20]], g);
      P.fill([[30, 12], [62, 34], [58, 62], [34, 58], [22, 40]], g);
      for (const x of [-22, 0, 20]) P.line([[x - 4, 76], [x, 62], [x + 2, 50]], [0, 4.5, 0], NAVY.lit);
    } else {
      P.fill([[-34, -6], [34, -6], [50, 34], [56, 74], [40, 102], [10, 114], [-26, 106], [-48, 80], [-48, 40]], g);
      for (const [x, y] of [[26, 98], [-4, 104]]) P.line([[x * 0.6, 56], [x, 78], [x, y]], [0, 6, 3], INK);
    }
    P.line([[-28, 16], [0, 10], [30, 16]], [0, 5, 0], BRASS.base);
  });
}

// the whole upper figure: pose "raise" | "aim" | "rest", charge 0..1
export function bust(P, o = {}) {
  const t = o.t ?? 0, rim = o.rim ?? "#5ff0ff", breathe = 1.6 * Math.sin(t * 2.1), p = { ...o, t, rim };
  // a full figure is one seal-shaped mass: narrow at the shoulders, round at the belly, the head sunk into the collar
  const belly = (x, y) => [640 + (x - 640) * (1.06 + 0.26 * Math.sin(3.1416 * Math.min(1, Math.max(0, (y - 450) / 470)))), y];
  if (o.seal) { P.with(belly, () => torso(P, p)); armBack(P, p); } else { armBack(P, p); torso(P, p); }
  const hk = o.headK ?? 1;
  P.with((x, y) => [640 + (x - 640) * hk, 390 + (y - 390) * hk - (hk > 1 ? 30 : 0), hk], () => head(P, { ...p, dy: (o.dy ?? 0) + breathe + (o.seal ? SINK : 0) }));
  P.with((x, y) => [x, y + (o.seal && o.snout ? 34 : 0)], () => collar(P, p));
  if (!o.noArm) armRaise(P, p);
}

// ---- the haunches, coat tails, boots: feet at y = 1330 ---------------------------------------------------------------------
const stanceOf = (o) => o.stance ?? (o.pose === "aim" || o.pose === "front" ? "brace" : "stand");
// one seal-shaped rump under the slicker and two stub flipper-boots: no thighs, no knees
function legs(P, o) {
  const brace = stanceOf(o) === "brace", spread = brace ? 64 : 0;
  for (const side of [1, -1]) {
    const at = (pts) => pts.map(([x, y, c]) => [640 + side * (x - 640), y, c]);
    const boot = at([[560 - spread, 1190], [590 - spread, 1262], [580 - spread, 1328, 1], [392 - spread, 1332, 1], [372 - spread, 1298], [424 - spread, 1256], [440 - spread, 1190]]);
    P.fill(boot, { col: "#15172c", ink: INK, inkW: 5, shade: "#08091a", shadeW: 30, rim: o.rim, rimW: 11, rimDir: [0.4, -0.9] });
    P.fill(at([[370, 1310], [600, 1306], [598, 1334], [372, 1336]].map(([x, y]) => [x - spread, y])), { clip: boot, col: BRASS.dark, ink: INK, inkW: 3 });
    P.line(at([[420 - spread, 1282], [480 - spread, 1268], [556 - spread, 1276]]), [3, 9, 3], BRASS.base, { clip: boot });
  }
  const hips = [[470, 940], [810, 940], [892, 1040], [912 + spread * 0.3, 1140], [860 + spread * 0.5, 1228], [748, 1258], [640, 1226], [532, 1258], [420 - spread * 0.5, 1228], [368 - spread * 0.3, 1140], [388, 1040]];
  P.fill(hips, { col: "#dc9a1c", ink: INK, inkW: 5, tex: 0.3, shade: COAT.dark, shadeW: 76, light: [-0.4, -0.9], rim: o.rim, rimW: 11, rimDir: [0.9, -0.2] });
  P.fill([[360, 1150], [640, 1176], [920, 1150], [920, 1196], [640, 1222], [360, 1196]], { clip: hips, col: BAND.base, ink: INK, inkW: 3, shade: BAND.dark, shadeW: 24 });
  P.line([[640, 1050], [634, 1140], [640, 1224]], [3, 8, 6], INK, { clip: hips });
  for (const m of [(p) => p, flip]) for (const q of [[[430, 1040], [480, 1100], [488, 1170]], [[540, 1070], [570, 1140], [556, 1220]]]) P.line(m(q), [0, 8, 0], COAT.deep, { clip: hips });
}
function tails(P, o) {
  const { t = 0, wind = 1, rim, fling = 0 } = o, f = (i, k) => k * wind * Math.sin(t * 4.6 + i * 1.9);
  // fling lifts the far end: the hem following a recoil or a turn
  const q = [[690, 640], [840, 720], [920, 850], [1010, 930], [1100 + f(1, 6), 938 + f(2, 8)], [1220 + f(3, 14), 872 + f(4, 16)], [1352 + f(5, 20), 866 + f(6, 18), 1],
    [1318 + f(5, 16), 934], [1240 + f(3, 10), 978], [1170, 1004, 1], [1262 + f(7, 10), 1018 + f(8, 10)], [1340 + f(9, 16), 1074 + f(9, 12), 1], [1250 + f(8, 10), 1112], [1110, 1104], [960, 1062], [820, 990], [700, 900]]
    .map(([x, y, c]) => [x, y - fling * Math.max(0, (x - 880) / 420), c]);
  const lift = (x, y) => [x, y - fling * Math.max(0, (x - 880) / 420)];
  P.fill(q, { col: COAT.base, col2: COAT.dark, grad: [800, 760, 1040, 1100], hard: 0.55, jag: 14, ink: INK, inkW: 5, tex: 0.3, rim, rimW: 13, rimDir: [0.4, -0.9] });
  P.fill([[800, 900], [960, 1000], [1120, 1048], [1350, 1080], [1300, 1140], [1000, 1110], [800, 1010]].map(([x, y]) => lift(x, y)), { clip: q, col: COAT.deep, a1: 0.75 });
  for (const line of [[[960, 930], [1160, 940], [1316, 880]], [[990, 956], [1180, 968], [1300, 918]], [[960, 990], [1140, 1040], [1310, 1078]], [[920, 1010], [1070, 1074], [1220, 1100]]]) P.line(line.map(([x, y]) => lift(x, y)), [0, 10, 3], COAT.deep, { clip: q });
  P.line([[940, 870], [1000, 990], [1010, 1090]].map(([x, y]) => lift(x, y)), [30, 30, 30], BAND.base, { clip: q });
  wet(P, q, [[860, 760], [920, 880], [1030, 944]].map(([x, y]) => lift(x, y)), 11);
  wet(P, q, [[1120, 930], [1220, 884], [1310, 872]].map(([x, y]) => lift(x, y)), 9);
  if (!o.far) beads(P, 14, 860, 900, 150, 90, 3);
}
// draw at scale k: widths that the point transform does not carry (ink, rim, shade, softness) shrink too
export function scaled(P, k, draw) {
  const { fill, line } = P, j = Math.min(1.4, Math.sqrt(k)), step = 4 / Math.min(1, k * 1.2); // fewer points when small, or a frame overflows the painter
  P.fill = (pts, o = {}) => fill.call(P, pts, { step, ...o, inkW: (o.inkW ?? 0) * j, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, jag: (o.jag ?? 0) * k, wob: (o.wob ?? 0.8) * j });
  P.line = (pts, w, col, o = {}) => line.call(P, pts, w, col, { step, ...o });
  try { draw(); } finally { P.fill = fill; P.line = line; }
}
// the full figure. x, y: between the feet; h: its height in sheet px (240 reads at a third of the frame, 700 fills it).
// FULL: figure units per h; SINK: how far the head settles into the collar; DROP: the upper body lowered onto the short legs
export const FULL = 1200, SINK = 44, DROP = 210;
function upperOf(o) {
  const brace = stanceOf(o) === "brace", drop = DROP + (brace ? 24 : 0) + (o.crouch ?? 0), lean = brace ? (o.lean ?? -0.07) : 0, c = Math.cos(lean), sn = Math.sin(lean);
  return (px, py) => [640 + (px - 640) * c - (py - 850) * sn, 850 + drop + (px - 640) * sn + (py - 850) * c];
}
// where a point of the upper body lands on the sheet for these options: the shot leaves the rail tip wherever the body puts it
export function place(o, px, py) {
  const { x = 640, y = 700, h = 660 } = o, k = h / FULL, q = upperOf({ pose: "raise", ...o })(px, py);
  return [x + (q[0] - 640) * k, y + (q[1] - 1330) * k];
}
export function full(P, o = {}) {
  const { x = 640, y = 700, h = 660 } = o, k = h / FULL, p = { pose: "raise", far: h < 420, ...o, rim: o.rim ?? "#5ff0ff" }, upper = upperOf(p);
  scaled(P, k, () => P.with((px, py) => [x + (px - 640) * k, y + (py - 1330) * k, k], () => { P.with(upper, () => tails(P, p)); legs(P, p); P.with(upper, () => bust(P, { headK: 1.25, flat: true, seal: true, ...p })); }));
}
export { turn };
export { armField, bolt, crossing, field, fork, forkThree, slug } from "./kite-rig.js";
export { badge, beads, lock, wet };

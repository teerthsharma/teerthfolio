// Marel the Assayer, an original mage worn by the pup: a short russet bob with a braided crown, honest hazel eyes, a scallop-shell
// collar, a cream coat lined in moss, two identical brass weights for earrings and a balance for a staff.
import { curve, mix, rgb } from "../painter.js";
import { balance, weight, BRASS } from "./marel-balance.js";
import { both, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";

const INK = "#2a140d";
const HAIR = { hi: "#ffc489", lit: "#cf6a30", mid: "#a2451f", dark: "#732a17", deep: "#47170f" };
const CREAM = { hi: "#fffaea", base: "#efe0b8", dark: "#bc9d6c", deep: "#866844" };
const MOSS = { lit: "#8fae52", base: "#587433", dark: "#35491f", deep: "#1f2c13" };
const GOLD = { lit: BRASS.lit, base: BRASS.base, dark: BRASS.dark };
const PELT = { lit: "#aaa3a4", base: "#878286", dark: "#5f5961", belly: "#cfc5c3" };

// open: lids, brow: -1 lowered .. 0 soft, mouth: 0 shut .. 1 shout, glow: the eyes, hot: the weight seen in each eye
export const EXPR = {
  calm: { open: 0.82, brow: 0, mouth: 0, glow: 0, hot: 0 },
  power: { open: 1.04, brow: -0.8, mouth: 0, glow: 1, hot: 1 },
  shout: { open: 1.14, brow: -1.4, mouth: 1, glow: 0.45, hot: 0 },
};
export const FEET = [640, 1090], HEIGHT = 1100;

// cloth and hair: the further from the root, the more the wind has it
const blow = (pts, root, t, wind, amp) => pts.map(([x, y, c]) => {
  const k = Math.min(1, Math.hypot(x - root[0], y - root[1]) / 260) ** 1.6 * amp * wind;
  return [x + k * Math.sin(t * 3.1 + y * 0.018), y + k * 0.55 * Math.sin(t * 4.3 + x * 0.015), c];
});
// her power lifting cloth and hair: what hangs below the root is thrown up and out
const lift = (pts, root, up, out = 0.6) => (up > 0 ? pts.map(([x, y, c]) => {
  // what is near the middle is not pulled apart
  const side = Math.max(-1, Math.min(1, (x - root[0]) / 200)) ** 3;
  const k = Math.min(1, Math.hypot(x - root[0], y - root[1]) / 240) ** 1.5 * Math.min(1, Math.max(0, y - root[1]) / 80) * up;
  return [x + side * k * out, y - k * (0.4 + 0.6 * Math.abs(side)), c];
}) : pts);
// an outline round a jointed limb: joints and the width at each
function limb(j, w) {
  const side = (s) => j.map(([x, y], i) => { const a = j[Math.max(0, i - 1)], b = j[Math.min(j.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / L) * s * w[i] / 2, y + ((b[0] - a[0]) / L) * s * w[i] / 2, i === 0 || i === j.length - 1 ? 1 : 0]; });
  return [...side(1), ...side(-1).reverse()];
}
// the painter with the pen thinned, so that a small figure is not all ink
function thin(P, k) {
  if (k >= 1) return P;
  const s = (o) => ({ ...o, inkW: (o.inkW ?? 0) * Math.max(0.42, k), rimW: (o.rimW ?? 4) * Math.max(0.6, k), shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k, jag: (o.jag ?? 0) * k });
  return { fill: (q, o = {}) => P.fill(q, s(o)), line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k }), with: (f, d) => P.with(f, d) };
}
// against her own light the front of her goes into shadow; glows (arrays) and rims keep their value
function shade(P, k) {
  if (!(k > 0)) return P;
  const T = [1 - 0.36 * k, 1 - 0.47 * k, 1 - 0.5 * k];
  const d = (c) => (typeof c === "string" ? rgb(c).map((v, i) => v * T[i]) : c);
  const s = (o) => ({ ...o, ...(o.col && { col: d(o.col) }), ...(o.col2 && { col2: d(o.col2) }), ...(o.shade && { shade: d(o.shade) }) });
  return { fill: (q, o = {}) => P.fill(q, s(o)), line: (q, w, c, o = {}) => P.line(q, w, d(c), o), with: (f, g) => P.with(f, g) };
}
const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ---- hair --------------------------------------------------------------------------------------------------------------------------
// a plait along a path: overlapping locks that cross from each edge in turn
function braid(P, path, wid, n, o) {
  const c = curve(path, false, 5), L = [0];
  for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = L[L.length - 1];
  const at = (u, v, corner) => {
    const s = Math.min(1, Math.max(0, u)) * total;
    let i = 1; while (i < c.length - 1 && L[i] < s) i++;
    const a = c[i - 1], b = c[i], k = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1;
    const h = (v * wid * (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))))) / 2;
    return [mix(a[0], b[0], k) + (ty / m) * h, mix(a[1], b[1], k) - (tx / m) * h, corner ? 1 : 0];
  };
  const N = 2 * n, q = (k, du) => (k + du) / N;
  P.fill([...Array.from({ length: 25 }, (_, i) => at(i / 24, 1.02)), ...Array.from({ length: 25 }, (_, i) => at(1 - i / 24, -1.02))], { z: o.z, col: HAIR.deep, ink: INK, inkW: 3.6 });
  for (let k = -1; k < N - 1; k++) {
    const s = k % 2 ? 1 : -1;
    const lock = [at(q(k, 0), s * 0.62, 1), at(q(k, 1), s * 1.1), at(q(k, 2.2), s * 0.74), at(q(k, 3.3), -s * 0.16, 1), at(q(k, 2.1), -s * 0.3), at(q(k, 0.8), s * 0.04)];
    P.fill(lock, { z: o.z, col: HAIR.mid, col2: HAIR.lit, grad: [...at(q(k, 2.6), 0).slice(0, 2), ...at(q(k, 1.1), s).slice(0, 2)], hard: 0.7, ink: HAIR.deep, inkW: 2, inkV: 0.5, rim: o.rim, rimW: 3, rimDir: [0, -1] });
    // strands running with the plait, so it reads as hair drawn over and under
    for (const [v, w, c] of [[0.72, 2, HAIR.deep], [0.42, 3.4, HAIR.hi], [0.14, 1.6, HAIR.deep]]) P.line([at(q(k, 0.3), s * v), at(q(k, 1.4), s * (v + 0.1)), at(q(k, 2.9), s * (v * 0.2 - 0.14))], [0, w, 0], c, { z: o.z, clip: lock });
  }
}
const CROWN = [[498, 198], [520, 148], [570, 116], [640, 104], [710, 116], [760, 148], [782, 198]];
const BACK = [[520, 110], [458, 180], [434, 262], [434, 340], [458, 378, 1], [488, 362], [514, 402, 1], [548, 368], [580, 378, 1], [640, 344], [700, 378, 1], [732, 368], [766, 404, 1], [792, 364], [826, 384, 1], [848, 336], [848, 258], [824, 176], [760, 108], [700, 90], [580, 90]];
// the whole bob in one outline, so no seam makes it a hood: the crown, two full sides that turn in under the jaw, the face opening
const BOB = [[536, 356], [566, 358, 1], [540, 380], [492, 382], [450, 352], [436, 302], [446, 238], [468, 174], [466, 148, 1], [480, 148, 1], [498, 100], [546, 58], [612, 40], [668, 40], [694, 50, 1], [714, 40], [760, 56], [800, 106], [816, 150, 1], [806, 156, 1], [824, 190], [838, 240], [844, 300], [852, 336], [884, 346, 1], [842, 374], [794, 386], [742, 380], [714, 358, 1], [744, 356], [756, 328], [746, 298, 1], [764, 264], [760, 212], [748, 164], [710, 116], [640, 104], [570, 116], [532, 164], [520, 214], [516, 268], [534, 300, 1], [524, 328]];
// where the bob parts from the middle of the sheet, left and right move apart in the wind
const sway = (q, t, wind) => blow(q, [640, 150], t, wind * 0.9, 6);
const FRINGE_L = [[692, 92, 1], [640, 96], [580, 112], [534, 144], [512, 196, 1], [528, 186], [546, 168], [534, 194, 1], [562, 170], [590, 158], [580, 178, 1], [616, 160], [646, 144], [642, 164, 1], [668, 142], [690, 110]];
const FRINGE_R = [[682, 94, 1], [722, 100], [762, 126], [786, 166], [790, 214, 1], [774, 188], [756, 170], [758, 194, 1], [736, 162], [714, 144], [716, 168, 1], [698, 138], [684, 110]];

function hairBack(P, o) {
  const { t = 0, rim } = o, wind = Math.min(3.2, o.wind ?? 1), release = Math.min(0.55, o.release ?? 0), q = lift(blow(BACK, [640, 180], t, wind, 9), [640, 180], 130 * release, 0.3);
  P.fill(q, { z: -16, col: HAIR.dark, col2: HAIR.deep, grad: [640, 250, 640, 330], hard: 0.8, jag: 20, ink: INK, inkW: 3.4, tex: 0.2, rim, rimW: 7, rimDir: [-0.9, -0.3] });
  if (rim) P.fill(q, { z: -16, col: HAIR.dark, a1: 0, rim, rimW: 6, rimDir: [0.95, -0.2] });
}
function hairFront(P, o) {
  const { t = 0, rim } = o, wind = Math.min(3.2, o.wind ?? 1), release = Math.min(0.7, o.release ?? 0), W = (q) => lift(sway(q, t, wind), [640, 170], 78 * release, 0.25);
  const s = { ink: INK, inkV: 0.6, tex: 0.22, rim, rimW: 6 };
  const bob = W(BOB), C = { z: 10, clip: bob };
  P.fill(bob, { ...s, z: 10, col: HAIR.mid, col2: HAIR.dark, grad: [640, 262, 640, 318], hard: 0.92, jag: 34, inkW: 3.8, rimDir: [0, -1] });
  if (rim) for (const rimDir of [[-0.95, -0.3], [0.95, -0.3]]) P.fill(bob, { z: 10, col: HAIR.mid, a1: 0, rim, rimW: 5, rimDir });
  for (const side of [-1, 1]) {
    const m = side < 0 ? (p) => p : flip;
    P.fill(W(m([[500, 160], [472, 232], [466, 296], [478, 330], [486, 290], [490, 236], [512, 176]])), { ...C, col: HAIR.lit });
    P.fill(W(m([[548, 130], [522, 214], [520, 268], [534, 300], [528, 340], [566, 358], [524, 360], [506, 300], [500, 230], [518, 164]])), { ...C, col: HAIR.deep, a1: 0.9 });
    // the band of light across the sides: tapered strokes of uneven length, along the strands
    for (const [x, y, len, w] of [[470, 214, 46, 9], [480, 206, 62, 6], [494, 222, 30, 10], [506, 200, 44, 5], [462, 240, 26, 7]]) P.line(W(m([[x + len * 0.3, y - len * 0.45], [x + 3, y], [x - len * 0.06, y + len * 0.55]])), [0, w, 0], HAIR.hi, C);
    for (const l of [[[512, 150], [474, 224], [462, 304], [496, 372]], [[526, 162], [500, 230], [494, 312], [528, 366]], [[488, 164], [452, 250], [446, 340]], [[538, 160], [524, 228], [530, 290]]]) P.line(W(m(l)), [0, 3.2, 2.2, 0], INK, { ...C, a1: 0.85 });
    P.fill(W(m([[434, 330], [476, 358], [524, 360], [568, 358], [540, 388], [486, 394], [440, 362]])), { ...C, col: HAIR.deep });
    for (const l of [[[478, 262], [468, 318], [494, 360]], [[506, 270], [500, 318], [520, 352]]]) P.line(W(m(l)), [0, 2.6, 0], HAIR.lit, C);
    for (const tip of [[[468, 320], [450, 352], [444, 392], [466, 368], [492, 354]], [[500, 350], [502, 374], [526, 400], [528, 376], [536, 358]]]) P.fill(W(m(tip)).map(([x, y], i) => [x, y, i === 2 ? 1 : 0]), { ...s, z: 10, col: HAIR.dark, inkW: 3, rimDir: [side * 0.9, -0.3] });
    // one loose strand each side, so the edge is hair and not a helmet
    const strand = W(m([[482, 244], [446, 310], [450, 358], [428, 388]]));
    P.line(strand, [0, 7, 4, 0], INK, { z: 9 }); P.line(strand, [0, 4, 2, 0], HAIR.mid, { z: 9 });
  }
  // the crown: locks fall from a parting high on her left down to both sides, lit where they round the skull
  const PART = [692, 48];
  const locks = [[[640, 50], [556, 66], [494, 120], [462, 190]], [[654, 62], [590, 84], [536, 118], [500, 176]], [[668, 74], [636, 90], [600, 106], [566, 130]], [[710, 50], [762, 74], [802, 128], [818, 196]], [[704, 68], [736, 90], [766, 130], [782, 188]]];
  locks.forEach(([a, b, c, d], i) => {
    const q = W([PART, a, b, c, d]);
    P.line(q, [0, 3.2, 3.6, 2.6, 0], INK, C);
    P.line(W([a, b, c].map(([x, y]) => [x + 4, y + 13])), [0, i % 2 ? 10 : 15, 0], HAIR.lit, C);
    P.line(W([a, b, c].map(([x, y]) => [x + 3, y + 10])), [0, i % 2 ? 4 : 6.5, 0], HAIR.hi, C);
    P.line(W([a, b, c, d].map(([x, y]) => [x + 9, y + 24])), [0, 2.4, 2, 0], HAIR.deep, C);
  });
  // the fringe, swept from a high parting
  for (const [q, l] of [[FRINGE_L, [[[680, 100], [604, 120], [540, 182]], [[684, 106], [626, 130], [584, 170]], [[688, 110], [662, 130], [646, 156]], [[650, 100], [570, 126], [526, 180]]]], [FRINGE_R, [[[696, 100], [752, 134], [784, 200]], [[692, 108], [732, 142], [754, 186]], [[690, 116], [708, 140], [714, 162]]]]]) {
    const f = blow(q, [690, 96], t, wind, 6), C = { z: 14, clip: f };
    P.fill(f, { ...s, z: 14, col: HAIR.lit, col2: HAIR.mid, grad: [640, 138, 640, 118], hard: 0.8, jag: 18, inkW: 3, rimDir: [0, 1] });
    for (const w of l) { P.line(blow(w, [690, 96], t, wind, 6), [0, 3, 0], INK, { ...C, a1: 0.85 }); P.line(blow(w.map(([x, y]) => [x + 4, y - 8]), [690, 96], t, wind, 6), [0, 4.4, 0], HAIR.hi, { ...C, a1: 0.8 }); }
  }
  // two flyaways at the parting
  P.line(blow([[690, 46], [704, 14], [740, 8]], [690, 46], t, wind, 7), [6, 4, 0], INK, { z: 6 }); P.line(blow([[691, 45], [704, 15], [736, 9]], [690, 46], t, wind, 7), [3, 2, 0], HAIR.lit, { z: 6 });
  braid(P, CROWN, 33, 11, { z: 18, rim });
}
// the two weights at her ears are the same weight: a ring at each ear under the braid, a chain, and the weight hanging clear of the collar
function earrings(P, t, o) {
  for (const x of [478, 802]) {
    // gravity, not the head: the chain swings and stays upright when she tilts
    const dx = 6 * Math.sin(t * 2.7 + x) + (o.roll ?? 0) * 90, y = 356, top = 258;
    const q = [[x, top], [x + dx * 0.35, top + 34], [x + dx * 0.8, top + 62], [x + dx, y - 22]];
    P.line(q, [7, 7], INK, { z: 20 });
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, X = x + dx * u ** 1.3, Y = mix(top, y - 24, u); P.line([[X - (i % 2) * 2, Y - 4], [X + (i % 2) * 2, Y + 4]], [2.6, 3.8, 2.6], GOLD.lit, { z: 20 }); }
    P.fill(ring(x, top, 9, 9), { z: 20, col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 6 });
    weight(P, x + dx, y, 20, { z: 20, glow: o.hot * 0.35 });
  }
}

// ---- the face ----------------------------------------------------------------------------------------------------------------------
// the shared head's own slanted eyes are painted out with fur, and hers drawn in their place
const LID_UP = [[541, 202], [551, 182], [574, 173], [598, 181], [611, 205]];
const LID_DN = [[605, 219], [586, 231], [562, 230], [547, 217]];
function eyes(P, e) {
  const { open, glow, hot, look = [0, 0] } = e, mid = 206;
  for (const m of [(p) => p, flip]) {
    const patch = m([[516, 168], [536, 148], [576, 142], [612, 156], [626, 190], [624, 222], [610, 232], [590, 242], [552, 244], [522, 224]]);
    P.fill(patch, { z: 14, clip: SKULL, col: "#837e81", col2: "#69646a", grad: [640, 215, 640, 140], tex: 0.3, soft: 5, wob: 0 });
    // one cel shadow under the brow, the shape the eye sits in
    P.fill(m([[530, 184], [562, 166], [600, 170], [624, 200], [606, 190], [578, 178], [550, 182]]), { z: 14, clip: SKULL, col: "#5d5760", wob: 0 });
    for (let i = 0; i < 22; i++) { const a = hash(i + 31), b = hash(i + 77), x = 528 + 82 * a, y = 150 + 24 * b; P.line(m([[x, y], [x - 7, y - 4]]), [0, 1.3, 0], "#423d44", { z: 14, a1: 0.6 }); }
  }
  if (open < 0.2) { // shut: one soft downward arc and its lashes
    for (const m of [(p) => p, flip]) {
      P.line(m([[540, 201], [556, 211], [576, 214], [596, 211], [611, 205]]), [3, 7, 8, 6, 2.5], INK, { z: 14, wob: 0.3 });
      for (const q of [[[543, 204], [532, 209]], [[551, 209], [544, 219]], [[563, 213], [560, 223]]]) P.line(m(q), [4.6, 0], INK, { z: 14 });
      P.line(m([[549, 186], [574, 181], [599, 188]]), [0, 2.2, 0], INK, { z: 14, a1: 0.8 });
    }
    return;
  }
  for (const [side, m] of [[-1, (p) => p], [1, flip]]) {
    const Y = (y) => mid + (y - mid) * open;
    const up = LID_UP.map(([x, y]) => [x, Y(y)]), dn = LID_DN.map(([x, y]) => [x, y]);
    const eye = m([[...up[0], 1], ...up.slice(1, -1), [...up[4], 1], ...dn]);
    const C = { z: 14, clip: eye, wob: 0 };
    P.fill(eye, { z: 14, col: "#f7efe4", ink: INK, inkW: 2, wob: 0 });
    const cx = m([[576, 202]])[0][0] + look[0] - side * 1.5, cy = 203 + look[1];
    const R = 22;
    P.fill(ring(cx, cy, R, R * 1.07, 24), { ...C, col: "#778a3c", col2: "#3d230c", grad: [cx, cy + 6, cx, cy - 8], hard: 0.45, ink: "#2c1a08", inkW: 3.4 });
    // amber round the pupil, green outside it: hazel
    P.fill(ring(cx, cy + 2, R * 0.6, R * 0.64), { ...C, col: "#a9601a", soft: 4 });
    for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.1, r0 = R * 0.42, r1 = R * (0.74 + 0.2 * hash(i)); P.line([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], [1.6, 0.2], Math.sin(a) > 0 ? "#c9bd5c" : "#2c1a08", { ...C, a1: 0.75 }); }
    P.fill(ring(cx, cy + R * 0.66, R * 0.66, R * 0.3), { ...C, col: "#c3b35a", soft: 4 });
    if (glow > 0) P.fill(ring(cx, cy + R * 0.35, R * 0.9, R * 0.62), { ...C, col: [1.5, 1.05, 0.25], add: 0.7, soft: 9, a1: Math.min(1, glow) });
    P.fill(ring(cx, cy, R * 0.34, R * 0.38), { ...C, col: "#1c0e06" });
    // shade of the upper lid across the ball
    P.fill(m([[536, 160], [614, 160], [614, Y(196) + 3], [590, Y(187) + 4], [572, Y(184) + 4], [552, Y(190) + 4], [536, Y(203)]]), { ...C, col: "#35160c", a1: 0.42 });
    // the same small weight seen in each eye
    if (hot > 0) weight({ fill: (q, o) => P.fill(q, { ...o, ...C, col: [1.9, 1.55, 0.7], ink: "#4a2a08", inkW: 1, shade: null, rim: null, a1: hot }), line: () => {} }, cx + 6, cy + 7, 5.4);
    P.fill(ring(cx - 7, cy - 6, 5.6, 6.4), { ...C, col: [1.6, 1.55, 1.45] });
    P.fill(ring(cx + 8, cy - 1, 2.3), { ...C, col: [1.4, 1.35, 1.25] });
    if (glow > 0) P.fill(ring(cx, cy, 46, 30), { z: 14, col: [0.42 * glow, 0.26 * glow, 0.05 * glow], add: 1, soft: 26, wob: 0 });
    // lids and lashes
    const top = m(up);
    P.line(top, [3.5, 8, 9, 6.5, 2.5], INK, { z: 14, wob: 0.3 });
    const o0 = up[0], o1 = up[1];
    P.line(m([[o1[0] - 5, o1[1] + 3], [o0[0] - 4, o0[1] - 3], [o0[0] - 14, o0[1] - 4]]), [5.5, 4, 0], INK, { z: 14 });
    P.line(m([[o0[0] + 1, o0[1] + 1], [o0[0] - 7, o0[1] + 5]]), [4, 0], INK, { z: 14 });
    P.line(m([[551, 224], [566, 231.5], [586, 231], [599, 225]]), [0, 2.8, 2.2, 0], INK, { z: 14 });
    P.line(m([[549, Y(174)], [574, Y(168)], [599, Y(175)]]), [0, 2.2, 0], INK, { z: 14, a1: 0.8 });
  }
}
// brows are drawn over the fringe, as a cel does it, and no heavier than the eyelids
function brows(P, e) {
  const k = -e.brow;
  for (const m of [(p) => p, flip]) {
    P.line(m([[548, 176 - 7 * k], [575, 168 - k], [603, 174 + 6 * k]]), [1.5, 7 + k, 2.5], INK, { z: 20 });
  }
}
// an open, shouting mouth below the shared lip line
function mouth(P, k) {
  if (k <= 0.02) return;
  const d = (y) => mix(295, y, k);
  const maw = both([[640, 293], [622, 297], [604, d(299)], [606, d(318)], [620, d(342)], [640, d(350)]]);
  P.fill(maw, { z: 26, col: "#4a1012", col2: "#1c0508", grad: [640, d(340), 640, 300], ink: INK, inkW: 3.6 });
  const C = { z: 26, clip: maw };
  P.fill(both([[640, d(326)], [624, d(330)], [610, d(345)], [640, d(356)]]), { ...C, col: "#c4514a", col2: "#e8806c", grad: [640, d(345), 640, d(328)], hard: 0.6, ink: "#4a1012", inkW: 2 });
  P.line([[640, d(331)], [640, d(346)]], [2.4, 0], "#7a2220", C);
  P.fill([[600, 288, 1], [680, 288, 1], [670, d(304)], [662, d(304)], [657, d(311), 1], [652, d(304)], [640, d(305)], [628, d(304)], [623, d(311), 1], [618, d(304)], [610, d(304)]], { ...C, col: "#f6eee2", ink: INK, inkW: 1.6 });
}

// a flat head shown three quarters (tq: -1 to her right .. 1 to her left) or from below (low 0..1): the face slides over the skull,
// the far side closes up and the near side opens
const angle = (tq, low) => (x, y, z) => {
  const g = Math.exp(-(((x - 640) / 128) ** 2)), depth = Math.min(1.1, Math.max(0, (z + 14) / 34)), nose = Math.exp(-(((y - 282) / 52) ** 2));
  const Y = 235 + (y - 235) * (y < 235 ? 1 - 0.17 * low : 1 + 0.04 * low);
  return [x + tq * g * (42 * depth + 24 * nose * (z > 12 ? 1 : 0.35)), Y - low * 24 * nose * g * depth];
};
const muzzle = (x, y) => { const u = x - 640; return [x + u * 0.22 * Math.exp(-(((y - 285) / 46) ** 2)) * Math.max(0, 1 - (u / 125) ** 2), y]; };
// o: t, wind, expr (calm | power | shout), open, brow, mouth, glow, hot, look [x, y], yaw, pitch, roll, dx, dy, rim, tq, low (see angle)
export function head(P, o = {}) {
  const e = { t: 0, wind: 1, ...EXPR[o.expr ?? "calm"], ...o };
  P.with(turn(e), () => P.with(angle(e.tq ?? 0, e.low ?? 0), () => {
    hairBack(P, e);
    P.with(muzzle, () => sealHead(P, { t: e.t, open: 0, low: 0, four: false, grin: 0, brow: -6, rim: e.rim }));
    eyes(P, e);
    mouth(P, e.mouth);
    // the assayer's mark: two equal strokes on the cheek
    for (const y of [247, 261]) { const q = [[726, y, 1], [746, y - 5, 1]]; P.line(q, [10, 10], INK, { z: 6, wob: 0.3 }); P.line(q, [5, 5], GOLD.lit, { z: 6, wob: 0.3 }); }
    hairFront(P, e);
    brows(P, e);
    earrings(P, e.t, e);
  }));
}

// ---- the shell collar ---------------------------------------------------------------------------------------------------------------
// one scallop: the hinge and its two ears at (x, y), the ribbed fan opening along angle a
function scallop(P, x, y, a, R, rim) {
  const at = (th, r) => [x + Math.cos(a + th) * r, y + Math.sin(a + th) * r], N = 7, W = 1.95, th = (i) => -W / 2 + (W * i) / N;
  // a round fan: the margin bites between every pair of ribs and draws back towards the two ends
  const R2 = (t) => R * (1 - 0.16 * (t / (W / 2)) ** 2);
  const edge = Array.from({ length: N }, (_, i) => [[...at(th(i), R2(th(i)) * 0.95), 1], at(th(i + 0.3), R2(th(i + 0.3)) * 1.04), at(th(i + 0.7), R2(th(i + 0.7)) * 1.04)]).flat();
  const q = [[...at(-1.9, R * 0.26), 1], [...at(-1.0, R * 0.3), 1], ...edge, [...at(th(N), R2(W / 2) * 0.95), 1], [...at(1.0, R * 0.3), 1], [...at(1.9, R * 0.26), 1], at(Math.PI, R * 0.08)];
  P.fill(q, { col: "#fff1d4", col2: "#cf9466", grad: [...at(0, R), x, y], hard: 0.3, ink: INK, inkW: 4, shade: "#a86e50", shadeW: R * 0.16, rim: rim ?? GOLD.lit, rimW: 5, rimDir: [0, -1] });
  for (let i = 1; i < N; i++) {
    P.line([at(th(i) * 0.3, R * 0.2), at(th(i) * 0.8, R * 0.6), at(th(i), R2(th(i)) * 0.93)], [2, 4, 3], "#8a4c34");
    P.line([at((th(i) + 0.09) * 0.8, R * 0.45), at(th(i) + 0.11, R2(th(i)) * 0.86)], [0, 3.2], "#ffffff", { a1: 0.8 });
  }
  for (const k of [0.5, 0.74]) P.line(Array.from({ length: 9 }, (_, i) => at(-W * 0.46 + (W * 0.92 * i) / 8, R * k * (1 - 0.1 * ((i - 4) / 4) ** 2))), [1, 2.4, 1], "#b77c58", { a1: 0.9 });
  P.line([at(-1.2, R * 0.25), at(0, R * 0.2), at(1.2, R * 0.25)], [2, 3, 2], "#8a4c34");
  P.fill(ring(...at(0, R * 0.09), R * 0.1), { col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 7 });
}
function collar(P, rim) {
  const band = (rx, ry) => Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (i / 12); return [640 + Math.cos(a) * rx, 408 + Math.sin(a) * ry]; });
  P.fill([...band(176, 100), ...band(84, 34).reverse()], { col: MOSS.base, col2: MOSS.dark, grad: [640, 440, 640, 510], hard: 0.5, ink: INK, inkW: 3.6, rim, rimW: 5, rimDir: [0, -1] });
  // the outer shells first, so the middle ones lie over them
  for (const i of [0, 4, 1, 3, 2]) {
    // hung from the neck band, the fans falling over the shoulders
    const a = Math.PI * (0.02 + 0.24 * i), x = 640 + Math.cos(a) * 130, y = 408 + Math.sin(a) * 42;
    scallop(P, x, y, Math.PI / 2 - (i - 2) * 0.42, i === 2 ? 108 : 100, rim);
  }
  P.line(band(90, 38), [6, 9, 6], INK);
  P.line(band(90, 38), [3, 5, 3], GOLD.lit);
}
// the brooch: a small balance over the clasp of the collar
function brooch(P) {
  P.fill([[640, 408], [682, 436], [674, 474], [640, 508, 1], [606, 474], [598, 436]], { col: GOLD.base, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 20, rim: GOLD.lit, rimW: 6, rimDir: [-0.7, -0.7] });
  P.fill([[640, 422], [667, 442], [661, 470], [640, 490, 1], [619, 470], [613, 442]], { col: MOSS.deep, ink: INK, inkW: 1.8 });
  for (const q of [[[620, 444], [660, 444]], [[640, 436], [640, 476]], [[628, 476], [652, 476]]]) P.line(q, [3.4, 3.4], BRASS.lit);
  for (const x of [620, 660]) P.fill([[x, 445], [x + 9, 461], [x - 9, 461]].map((p) => [...p, 1]), { col: BRASS.lit });
}

// ---- the body ----------------------------------------------------------------------------------------------------------------------
const CAPE = [[640, 404, 1], [588, 396], [536, 402], [472, 420], [428, 454], [398, 504], [368, 590, 1], [420, 562], [448, 620, 1], [490, 576], [528, 628, 1], [566, 584], [606, 616], [640, 590, 1]];
const cape = [...CAPE, ...flip(CAPE).reverse().slice(1, -1)];
function mantle(P, o) {
  const { t = 0, rim } = o, wind = Math.min(4, o.wind ?? 1), release = Math.min(1, o.release ?? 0), B = (q, a = 12) => lift(blow(q, [640, 420], t, wind, a), [640, 420], 96 * release), m0 = B(cape);
  // the moss lining shows below and at the points
  P.fill(B(cape.map(([x, y, c]) => [640 + (x - 640) * 1.045, y > 440 ? y + 20 : y + 6, c]), 14), { col: MOSS.base, col2: MOSS.dark, grad: [640, 560, 640, 640], hard: 0.5, ink: INK, inkW: 3.4 });
  P.fill(m0, { col: CREAM.base, col2: CREAM.hi, grad: [640, 560, 640, 430], hard: 0.55, jag: 14, ink: INK, inkW: 3.6, tex: 0.18, rim, rimW: 8, rimDir: [-0.8, -0.6] });
  if (rim) P.fill(m0, { col: CREAM.base, a1: 0, rim, rimW: 6, rimDir: [0.95, -0.3] });
  const C = { clip: m0, tex: 0.18 };
  for (const m of [(p) => p, flip]) {
    for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(590, 420, u), y = 420 + 66 * u * u + 8 * u; P.line(m([[x, y], [x - 11, y + 5]]), [2.6, 2.6], MOSS.base, C); }
    const hem = m([[372, 574], [420, 544], [449, 596], [490, 556], [528, 606], [566, 564], [606, 596], [642, 570]]).map(([x, y]) => [x, y, 1]);
    P.line(B(hem), [10, 11, 10], INK, { clip: m0 });
    P.line(B(hem), [6, 7, 6], GOLD.base, { clip: m0 });
    P.line(B(hem.map(([x, y]) => [x, y - 15, 1])), [2, 3, 2], MOSS.base, { clip: m0 });
    P.line(m([[592, 400], [534, 408], [470, 430], [426, 468]]), [1, 5, 1], CREAM.hi, { clip: m0 });
  }
  P.fill(B([[716, 398, 1], [760, 402], [808, 420], [852, 454], [882, 504], [912, 590, 1], [860, 562], [832, 620, 1], [790, 576], [752, 628, 1], [736, 560], [752, 500], [740, 440]]), { ...C, col: CREAM.dark });
  for (const [q, col] of [[[[556, 452], [524, 492], [486, 560], [482, 576, 1], [470, 540], [498, 488]], CREAM.dark], [[[598, 470], [590, 530], [560, 590], [566, 584, 1], [604, 560], [612, 500]], CREAM.dark], [[[452, 462], [418, 512], [374, 586, 1], [432, 540]], CREAM.dark], [[[668, 488], [680, 540], [708, 604, 1], [704, 530]], CREAM.dark], [[[760, 470], [800, 520], [826, 612, 1], [774, 544]], CREAM.deep], [[[820, 468], [862, 520], [906, 586, 1], [838, 540]], CREAM.deep]]) {
    P.fill(q, { ...C, col });
    P.line(q.slice(0, -1), [0, 3.6, 2.6, 0], INK, C);
  }
  P.line([[478, 440], [434, 482], [404, 544]], [0, 9, 0], CREAM.hi, C);
  P.line([[560, 470], [534, 520], [520, 578]], [0, 6, 0], CREAM.hi, C);
  P.fill([[500, 396], [780, 396], [752, 428], [704, 446], [676, 436], [640, 460], [604, 436], [576, 446], [528, 428]], { ...C, col: CREAM.dark });
  for (const m of [(p) => p, flip]) {
    const lapel = m([[636, 410, 1], [590, 398, 1], [528, 408, 1], [556, 436], [592, 452], [604, 486, 1]]);
    P.fill(lapel, { col: MOSS.base, ink: INK, inkW: 3, shade: MOSS.dark, shadeW: 16, rim: rim ?? MOSS.lit, rimW: 5 });
    P.line(m([[532, 410], [558, 434], [591, 449], [603, 478]]), [2, 3.6, 2], GOLD.base);
    for (const q of [[[440, 470], [480, 468], [506, 486]], [[420, 508], [446, 502], [462, 520]]]) P.line(m(q), [0, 3, 0], INK, C);
  }
}

const SKIRT = [[484, 668, 1], [796, 668, 1], [846, 746], [878, 836], [884, 920], [866, 988, 1], [824, 964], [788, 1012, 1], [746, 968], [704, 1002, 1], [668, 978], [652, 866], [640, 772, 1], [628, 866], [612, 978], [576, 1002, 1], [534, 968], [492, 1012, 1], [456, 964], [414, 988, 1], [396, 920], [402, 836], [434, 746]];
// under the coat she is one plump seal, neck to tail
function body(P, rim) {
  const q = both([[640, 340], [556, 380], [508, 490], [470, 620], [438, 760], [430, 880], [462, 972], [538, 1028], [604, 1044], [640, 1046]]);
  // the tail flipper, spread where the boots would be
  for (const m of [(p) => p, flip]) {
    const fin = m([[642, 1010], [600, 1016], [540, 1038], [486, 1064], [456, 1092, 1], [496, 1090], [508, 1102, 1], [544, 1088], [566, 1100, 1], [592, 1082], [626, 1070], [642, 1056, 1]]);
    P.fill(fin, { col: PELT.dark, ink: INK, inkW: 4, shade: "#3c3742", shadeW: 20, rim: rim ?? PELT.lit, rimW: 6, rimDir: [0, -1] });
    for (const [a, b] of [[[600, 1040], [478, 1084]], [[608, 1048], [520, 1092]], [[616, 1054], [570, 1090]]]) P.line(m([a, b]), [0, 3.4], INK);
  }
  P.fill(q, { col: PELT.base, col2: PELT.dark, grad: [640, 780, 640, 1040], hard: 0.5, jag: 16, ink: INK, inkW: 4, shade: PELT.dark, shadeW: 40, rim: rim ?? PELT.lit, rimW: 8, rimDir: [-0.9, -0.3], tex: 0.3 });
  P.fill(both([[640, 420], [590, 500], [552, 700], [540, 880], [572, 980], [640, 1014]]), { clip: q, col: PELT.belly, col2: PELT.lit, grad: [640, 940, 640, 1000], hard: 0.6, jag: 20, tex: 0.3 });
  for (let i = 0; i < 26; i++) { const x = 560 + 160 * hash(i + 3), y = 800 + 220 * hash(i + 9); P.line([[x, y], [x + 2, y + 9]], [0, 2.2, 0], PELT.dark, { clip: q, a1: 0.8 }); }
}
function coat(P, o) {
  // one closed hem that lifts and curls: thrown far apart it stops being a skirt
  const { t = 0, rim } = o, wind = Math.min(3.6, o.wind ?? 1), release = Math.min(1, o.release ?? 0), S = (q) => lift(blow(q, [640, 690], t, wind, 17), [640, 690], 56 * release, 0.75);
  // the lining, blown out past the hem
  const lining = S([[500, 690, 1], [780, 690, 1], [866, 800], [938, 984, 1], [852, 966], [800, 1024, 1], [746, 990], [690, 960], [590, 960], [534, 990], [480, 1024, 1], [428, 966], [342, 984, 1], [414, 800]]);
  P.fill(lining, { col: MOSS.base, col2: MOSS.dark, grad: [640, 820, 640, 960], hard: 0.4, jag: 14, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0, -1] });
  body(P, rim);
  const skirt = S(SKIRT), C = { clip: skirt, tex: 0.18 };
  P.fill(skirt, { col: CREAM.base, col2: CREAM.dark, grad: [640, 820, 640, 1000], hard: 0.55, jag: 26, ink: INK, inkW: 4, tex: 0.18, rim, rimW: 9, rimDir: [-0.9, -0.3] });
  if (rim) P.fill(skirt, { col: CREAM.base, a1: 0, rim, rimW: 6, rimDir: [0.95, -0.2] });
  for (const m of [(p) => p, flip]) {
    P.fill(S(m([[510, 680], [462, 776], [430, 896], [420, 970], [468, 936], [478, 836], [506, 750], [544, 690]])), { ...C, col: CREAM.hi });
    P.fill(S(m([[574, 710], [548, 830], [532, 934], [500, 1014, 1], [560, 940], [576, 840], [604, 740]])), { ...C, col: CREAM.dark });
    for (const q of [[[494, 700], [454, 800], [424, 930]], [[566, 700], [544, 810], [526, 950]], [[480, 830], [458, 880], [446, 950]]]) P.line(S(m(q)), [0, 4, 3, 0], INK, C);
    // the lining turned out down the opening, edged in brass, and along the hem
    P.fill(S(m([[640, 772], [606, 800], [590, 880], [586, 972], [616, 978], [628, 866]])), { ...C, col: MOSS.base, ink: INK, inkW: 2.4 });
    const trim = S(m([[638, 772], [606, 800], [588, 884], [576, 972], [534, 948], [492, 980], [456, 940], [400, 962]]).map(([x, y]) => [x, y, 1]));
    P.line(trim, [10, 11, 10], INK, C);
    P.line(trim, [6, 7, 6], GOLD.base, C);
    P.line(S(m([[624, 780], [592, 812], [576, 890], [566, 946]])), [1.6, 2.6, 1.6], GOLD.lit, C);
  }
  const bodice = [[512, 490, 1], [768, 490, 1], [806, 580], [800, 676, 1], [480, 676, 1], [474, 580]];
  P.fill(bodice, { col: CREAM.base, ink: INK, inkW: 3.6, shade: CREAM.dark, shadeW: 46, rim, rimW: 7, rimDir: [-1, 0], tex: 0.18 });
  P.fill([[612, 500], [668, 500], [660, 674], [620, 674]], { clip: bodice, col: MOSS.base, col2: MOSS.dark, grad: [640, 560, 640, 640], hard: 0.6, ink: INK, inkW: 2.6 });
  for (const m of [(p) => p, flip]) {
    P.line(m([[526, 590], [574, 646], [592, 674]]), [0, 3, 0], INK, { clip: bodice });
    P.line(m([[610, 504], [616, 590], [620, 672]]), [4, 5, 4], GOLD.base, { clip: bodice });
  }
  for (const y of [586, 614, 642]) { P.line([[620, y], [660, y + 10]], [3, 3], GOLD.lit); P.line([[660, y], [620, y + 10]], [3, 3], GOLD.lit); }
  const belt = [[476, 652, 1], [640, 672], [804, 652, 1], [818, 692, 1], [640, 716], [462, 692, 1]];
  P.fill(belt, { col: "#8a4424", ink: INK, inkW: 3, shade: "#4a1e10", shadeW: 16, rim: GOLD.lit, rimW: 4 });
  P.fill(ring(640, 692, 22, 22), { col: GOLD.base, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 12 });
  for (const y of [687, 697]) P.line([[630, y], [650, y]], [2, 4, 2], INK);
  for (const x of [530, 750]) {
    const dx = 5 * Math.sin(t * 2.3) * wind + Math.sign(x - 640) * 40 * release;
    P.line([[x, 696], [x + dx, 752 - 30 * release]], [4, 4], INK);
    weight(P, x + dx, 768 - 30 * release, 14);
  }
}

// ---- arms, hands and the staff ------------------------------------------------------------------------------------------------------
const skin = { col: PELT.base, ink: INK, inkW: 3, shade: PELT.dark, shadeW: 13, tex: 0.25 };
function upperArm(P, a, b, rim) {
  P.fill(limb([a, b], [78, 90]), { col: CREAM.base, ink: INK, inkW: 3.6, shade: CREAM.dark, shadeW: 36, rim, rimW: 7 });
}
function foreArm(P, b, c, rim) {
  const L = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, ux = (c[0] - b[0]) / L, uy = (c[1] - b[1]) / L, C = (u, v) => [c[0] + ux * u - uy * v, c[1] + uy * u + ux * v, 1];
  const B = (u, v) => [b[0] + ux * u - uy * v, b[1] + uy * u + ux * v];
  const q = [B(-24, 30), B(-34, 0), B(-24, -30), C(-30, -58), C(-30, 58)];
  P.fill(q, { col: CREAM.base, ink: INK, inkW: 3.6, shade: CREAM.dark, shadeW: 34, rim, rimW: 7, rimDir: [b[0] < 640 ? -0.7 : 0.7, -0.7], tex: 0.18 });
  for (const s of [-18, 4, 24]) P.line([B(-8, s), B(L * 0.45, s * 0.4), C(-40, s * 1.6)], [0, 4, 0], INK, { clip: q });
  P.line([B(-20, -14), C(-34, -28)], [0, 12, 0], CREAM.hi, { clip: q });
  P.fill([C(-40, 58), C(10, 70), C(16, 0), C(10, -70), C(-40, -58)], { col: MOSS.base, ink: INK, inkW: 3.2, shade: MOSS.dark, shadeW: 22, rim: rim ?? MOSS.lit, rimW: 5 });
  P.line([C(-30, 60), C(-25, 0), C(-30, -60)], [7, 9, 7], INK); P.line([C(-30, 58), C(-25, 0), C(-30, -58)], [3.4, 5, 3.4], GOLD.base);
  P.fill([C(3, 54), C(17, 0), C(3, -54), C(-9, 0)], { col: MOSS.deep, ink: INK, inkW: 2 });
}
const turned = (x, y, a, fn) => { const c = Math.cos(a), s = Math.sin(a); return fn((px, py) => [x + px * c - py * s, y + px * s + py * c]); };
// an open fore flipper, palm up, along +x from the wrist: a short webbed paddle, stubby digits, one thumb
function openHand(P, x, y, a) {
  turned(x, y, a, (f) => P.with(f, () => {
    P.fill([[6, -20], [22, -52], [38, -60], [46, -48], [38, -30], [44, -22]], skin);
    P.fill([[-10, -24], [40, -32], [78, -38], [104, -36, 1], [96, -20], [118, -14, 1], [102, -2], [116, 10, 1], [96, 18], [100, 32, 1], [66, 34], [30, 30], [-10, 22]], skin);
    P.fill([[18, -12], [56, -20], [78, -4], [62, 16], [26, 14]], { col: PELT.belly, soft: 6, a1: 0.9 });
    for (const q of [[[62, -18], [96, -20]], [[64, -4], [102, -2]], [[62, 10], [96, 18]]]) P.line(q, [0, 3.4], INK);
  }));
}
// the flipper wrapped round the shaft at (0, 0)
function fist(P) {
  P.fill([[-40, -26], [-12, -42], [20, -36], [36, -14], [34, 18], [18, 40], [-14, 42], [-40, 22]], skin);
  for (const y of [-18, 2, 22]) P.line([[4, y - 4], [22, y], [36, y - 3]], [0, 3, 1], INK);
  P.fill(limb([[-30, -16], [-6, -36], [22, -34]], [28, 22, 14]), skin);
}
const STAFF_X = 318;
function staff(P, o, raise) {
  // st: [x, y, angle, to the head, to the butt] from the fist, for a drawn pose; smear: the angle the head trails in the one fast drawing
  const { t = 0, tilt = 0, hot = 0, release = 0, st, smear = 0 } = o, a = st?.[2] ?? -0.15 * raise + 0.11 * release, gy = st?.[1] ?? 590 - 40 * raise - 130 * release;
  turned(st?.[0] ?? STAFF_X - 8 * raise - 62 * release, gy, a, (f) => P.with(f, () => {
    const down = st ? st[4] : 1088 - gy + 40 * raise, up = st ? -st[3] : 190 - gy - 190 * release;
    if (smear) {
      // the arc the head has just come through
      const at = (u, r) => [-up * r * Math.sin(u * smear), up * r * Math.cos(u * smear)], arc = (r, n = 12) => Array.from({ length: n + 1 }, (_, i) => at(i / n, r));
      P.fill([...arc(1.16), ...Array.from({ length: 13 }, (_, i) => at(1 - i / 12, mix(1.1, 0.62, i / 12)))], { col: "#d08a35", col2: "#fff0c0", grad: [...at(1, 0.9), ...at(0, 0.9)], hard: 0.5, a1: 0.85, soft: 4, wob: 0 });
      for (const [r, w] of [[1.19, 14], [1.02, 9], [0.84, 12], [0.64, 7]]) P.line(arc(r), Array.from({ length: 13 }, (_, i) => w * (1 - i / 12)), [1.9, 1.45, 0.6], { a1: 0.9, wob: 0 });
    }
    const shaft = [[-12, up, 1], [12, up, 1], [9, down - 30], [0, down, 1], [-9, down - 30]];
    P.fill(shaft, { col: "#6b3a22", ink: INK, inkW: 3.2, shade: "#361a10", shadeW: 16, rim: "#f0b469", rimW: 4, rimDir: [-1, 0] });
    for (const y of [up + 40, 66, down - 90]) P.fill([[-15, y - 8, 1], [15, y - 8, 1], [15, y + 8, 1], [-15, y + 8, 1]], { col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 14 });
    for (let y = -74; y < 56; y += 17) P.line([[-12, y], [12, y + 10]], [7, 9, 7], MOSS.base, { ink: INK });
    // a brass vine under the head of it
    for (const s of [-1, 1]) { const q = [[s * 8, up + 130], [s * 40, up + 92], [s * 46, up + 42], [s * 18, up + 20], [s * 10, up + 44], [s * 24, up + 52]]; P.line(q, [6, 13, 12, 9, 6, 0], INK); P.line(q, [2, 8, 7, 5, 3, 0], GOLD.base); }
    balance(P, { x: 0, y: up - 8, s: 0.84 * (o.finial ?? 1), tilt: tilt - a, glow: 0.3 * hot, t, ink: 2.8 * (o.k ?? 1) });
    fist(P);
  }));
}

// The whole of her. o: head()'s options and raise (0 staff planted .. 1 the power pose), tilt (of the staff's balance), staff: false,
// release 0..1 (the power let go: cloth and hair thrown up, chin down, staff and flipper flung high), back 0..1 (lit from behind: her front in shadow, the rim carries the shape), at: [x, y of the soles, height in px]; without at she
// stands on the sheet with her feet at FEET and her head where seal-head has it.
export function marel(P, o = {}) {
  if (o.at) {
    const [x, y, h] = o.at, k = h / HEIGHT;
    return P.with((px, py) => [x + (px - FEET[0]) * k, y + (py - FEET[1]) * k, k], () => marel(thin(P, k), { ...o, at: null, k }));
  }
  const e = { t: 0, wind: 1, ...EXPR[o.expr ?? "calm"], raise: o.expr === "power" ? 1 : 0, ...o }, r = e.raise;
  const B = shade(P, e.back ?? 0), F = shade(P, (e.back ?? 0) * 0.45);
  const hand = (a, b) => [mix(a[0], b[0], r), mix(a[1], b[1], r)];
  const v = e.release ?? 0, rel = (a, b) => [mix(a[0], b[0], v), mix(a[1], b[1], v)];
  // L, R: [elbow, wrist] of a drawn pose, over the ones raise and release give
  const elbowL = e.L?.[0] ?? rel(hand([404, 632], [392, 598]), [344, 530]), wristL = e.L?.[1] ?? rel(hand([350, 606], [356, 566]), [262, 450]), elbowR = e.R?.[0] ?? rel(hand([874, 620], [906, 582]), [948, 540]), wristR = e.R?.[1] ?? rel(hand([890, 728], [988, 496]), [1066, 430]);
  coat(B, e);
  head(F, { ...e, pitch: (e.pitch ?? 0) + 0.16 * v, dy: (e.dy ?? 0) + 1.6 * Math.sin(e.t * 2.1) + 8 * v });
  upperArm(B, [486, 492], elbowL, e.rim);
  upperArm(B, [794, 492], elbowR, e.rim);
  mantle(B, e);
  collar(B, e.rim);
  brooch(B);
  foreArm(B, elbowL, wristL, e.rim);
  if (e.staff !== false) staff(B, e, r);
  foreArm(B, elbowR, wristR, e.rim);
  openHand(B, wristR[0] + mix(2, 8, r), wristR[1] + mix(8, -4, r), e.ha ?? mix(1.35, -0.32, r));
  if (r > 0.3 && e.orb !== false) { // the released light above her palm, and the two weights turning in it
    const x = wristR[0] + 68, y = wristR[1] - 92, R = 26 * r;
    P.fill(ring(x, y, R * 3.4), { col: [1, 0.62, 0.12], add: 1, soft: R * 2.6, wob: 0 });
    P.fill(ring(x, y, R * 1.15), { col: [2, 1.7, 0.9], add: 0.7, soft: R * 0.6, wob: 0 });
    for (const s of [-1, 1]) { const a = e.t * 2 + (s > 0 ? 0.5 : 3.64); weight(P, x + 58 * Math.cos(a), y + 22 * Math.sin(a), 16 * r, { glow: 0.2 }); }
  }
}

// the middle drawing of the change: the seal with her bob and her tail flippers, not yet dressed
export function bare(P, o) {
  const [x, y, h] = o.at, k = h / HEIGHT, e = { t: 0, wind: 2.5, ...EXPR.calm, ...o };
  P.with((px, py) => [x + (px - FEET[0]) * k, y + (py - FEET[1]) * k, k], () => {
    const Q = thin(P, k);
    body(Q, e.rim);
    openHand(Q, 500, 600, 2.5);
    openHand(Q, 780, 600, 0.64);
    head(Q, e);
    // inner contour: the belly, its creases, and the tail's root
    for (const m of [(p) => p, flip]) {
      P.line(m([[600, 440], [540, 620], [532, 820], [570, 960], [640, 1000]]), [0, 16, 0], INK);
      for (const y of [700, 790, 880]) P.line(m([[560, y], [604, y + 22], [640, y + 26]]), [0, 11, 0], INK);
    }
  });
}

// ---- her power: a sunrise behind her, larger than the sky --------------------------------------------------------------------------
// F.shader("SUNRISE", SUNRISE) once in load(), or loadSunrise(F); then sunrise() between the background and her.
export const SUNRISE = `
void main() { // uB: centre x, y, radius of the disc, horizon y below which the ground hides it. uA.a opacity, uA.r corona, uK ray strength
  vec2 p = sheet(), d = p - uB.xy; float R = max(uB.z, 1.), r = length(d) / R, a = atan(d.y, d.x), f = floor(uT * 12.);
  float n = fbm(p * .016 + vec2(0., uT * .35));
  // two sets of hard rays turning against each other, their edges redrawn on twos
  float ray = 0., pale = 0.;
  for (int i = 0; i < 2; i++) {
    float N = i == 0 ? 22. : 47., turn = (i == 0 ? .05 : -.08) * uT, x = (a + turn) / 6.2831853 * N, id = mod(floor(x), N), h = hash(vec2(id, float(i) * 7.));
    float w = (.16 + .26 * h) * (1. + .22 * (noise(vec2(id * 3., f)) - .5)), len = 1.5 + 3.6 * hash(vec2(id, 3. + float(i)));
    float e = (abs(fract(x) - .5) - w) * 6.2831853 / N * r * R;
    float s = smoothstep(1.6, -1.6, e) * step(r, len) * (1. - smoothstep(len * .6, len, r));
    if (i == 0) ray = s; else pale = s;
  }
  float aa = 2. / R;
  float disc = smoothstep(aa, -aa, r - 1. - .016 * (n - .5));
  vec3 col = vec3(0); float al = 0.;
  vec3 gold = vec3(1.12, .66, .1), amber = vec3(.72, .29, .035), cream = vec3(1.22, 1.08, .66), moss = vec3(.2, .28, .06);
  float far = 1. - smoothstep(1., 4.6, r);
  al = .8 * exp(-max(0., r - 1.) * 4.) * step(1., r);
  col = mix(amber, gold, exp(-max(0., r - 1.) * 7.)) * al;
  col = mix(col, mix(amber, gold, far), ray * .9 * uK); al = max(al, ray * .9 * uK);
  col = mix(col, cream * (.55 + .55 * far), pale * .6 * uK); al = max(al, pale * .6 * uK);
  // the disc: solid, warm at the limb and pale to the middle
  vec3 c = mix(cream * 1.08, vec3(1.16, .62, .07), smoothstep(.42, 1., r + .06 * (n - .5)));
  c = mix(c, cream * 1.15, smoothstep(.018 + aa, .018 - aa, abs(r - .982)));
  col = mix(col, c, disc); al = max(al, disc);
  // the corona: tongues of it that break past the frame
  if (uA.r > 0.) {
    vec2 ring = vec2(cos(a), sin(a));
    float reach = 1.3 + 3.6 * pow(fbm(ring * 4.2 + vec2(uT * .35, 0.)), 2.4);
    float torn = r + (fbm9(ring * 7. + vec2(r * 1.4 - uT * 1.9, r)) - .5) * 1.15;
    float tongue = smoothstep(reach + aa, reach - aa, torn) * (1. - disc) * uA.r;
    vec3 fire = mix(gold, amber * 1.15, smoothstep(1.12, 1.12 + aa * 4., torn));
    fire = mix(fire, amber, smoothstep(reach - .2, reach - .2 + aa * 4., torn));
    col = mix(col, fire * .95, tongue); al = max(al, tongue);
  }
  float ground = smoothstep(2., -2., p.y - uB.w);
  // the horizon burns where it comes up from behind
  float band = step(uB.w, 5000.) * exp(-abs(p.y - uB.w + 10.) / 26.) * exp(-abs(p.x - uB.x) / (R * 1.6));
  col = mix(col, cream, band * .8); al = max(al, band * .8);
  float glow = exp(-max(0., r - 1.) * 4.) * (1. - disc);
  o = vec4((col * ground + gold * glow * .2 * (.35 + .65 * ground)) * uA.a, al * ground * uA.a);
}`;
export const loadSunrise = (F) => F.shader("SUNRISE", SUNRISE);
// x, y: centre in sheet px; radius of the disc; level 0..1 grows it; horizon: hidden below this y; cam as F.sky reads it
export function sunrise(F, o = {}) {
  const { t = 0, x = 640, y = 380, radius = 330, level = 1, horizon = 9999, alpha = 1, rays = 1, corona = 0, cam = {} } = o;
  if (level <= 0) return;
  F.sky("SUNRISE", { t, a: [corona, 0, 0], b: [x, y, radius * level, horizon], aa: alpha, k: rays, ...cam, blend: "over" });
}

// ---- petals --------------------------------------------------------------------------------------------------------------------------
// o: n, seed, size, fall (px/s), drift (px/s), burst [x, y, age] to throw them outward from a point instead
export function petals(P, o = {}) {
  const { t = 0, n = 46, seed = 0, size = 1, fall = 46, drift = 60, burst: b } = o;
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), r = (4 + 10 * h * h) * size, a = 6 * hash(i + seed + 11) + t * (1 + h);
    let x = ((1400 * hash(i + seed + 3) + drift * t * (0.5 + h)) % 1400) - 60, y = ((760 * hash(i + seed + 7) + fall * t * (0.6 + h)) % 780) - 30;
    if (b) { const d = 620 * (0.25 + h) * (1 - Math.exp(-b[2] * 2.6)), th = hash(i + seed + 3) * 6.283; x = b[0] + Math.cos(th) * d + 24 * Math.sin(a); y = b[1] + Math.sin(th) * d * 0.7 + fall * b[2] * b[2]; }
    const tumble = 0.25 + 0.75 * Math.abs(Math.sin(t * 2 + i)), q = (u, v, c) => [x + r * (u * Math.cos(a) - v * tumble * Math.sin(a)), y + r * (u * Math.sin(a) + v * tumble * Math.cos(a)), c];
    P.fill([q(-1.5, 0, 1), q(-0.4, -0.85), q(1, -0.75), q(1.45, -0.18, 1), q(1.05, 0, 1), q(1.45, 0.18, 1), q(1, 0.75), q(-0.4, 0.85)], { col: "#fff3e2", col2: "#ee9a80", grad: [...q(0.3, 0).slice(0, 2), ...q(-1.3, 0).slice(0, 2)], hard: 0.5, ink: "#7a3522", inkW: 1.3, wob: 0 });
  }
}

export { turn };

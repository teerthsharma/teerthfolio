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
const SKIN = { lit: "#cda393", dark: "#855f57" };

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
  const { t = 0, wind = 1, rim } = o, q = blow(BACK, [640, 180], t, wind, 9);
  P.fill(q, { z: -16, col: HAIR.dark, col2: HAIR.deep, grad: [640, 250, 640, 330], hard: 0.8, jag: 20, ink: INK, inkW: 3.4, tex: 0.2, rim, rimW: 7, rimDir: [-0.9, -0.3] });
  if (rim) P.fill(q, { z: -16, col: HAIR.dark, a1: 0, rim, rimW: 6, rimDir: [0.95, -0.2] });
}
function hairFront(P, o) {
  const { t = 0, wind = 1, rim } = o, W = (q) => sway(q, t, wind);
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
// the two weights at her ears are the same weight
function earrings(P, t, o) {
  for (const x of [494, 790]) {
    const dx = 3.5 * Math.sin(t * 2.7), y = 390;
    const q = [[x, 318], [x + dx * 0.4, 344], [x + dx, y - 22]];
    P.line(q, [5, 5, 5], INK, { z: 8 });
    P.line(q, [2.2, 2.2, 2.2], GOLD.lit, { z: 8 });
    weight(P, x + dx, y, 19, { z: 8, glow: o.hot * 0.35 });
  }
}

// ---- the face ----------------------------------------------------------------------------------------------------------------------
// the shared head's own slanted eyes are painted out with fur, and hers drawn in their place
const LID_UP = [[540, 201], [553, 185], [574, 179], [597, 185], [611, 205]];
const LID_DN = [[604, 216], [584, 224], [562, 223], [548, 213]];
function eyes(P, e) {
  const { open, glow, hot, look = [0, 0] } = e, mid = 206;
  for (const m of [(p) => p, flip]) {
    const patch = m([[516, 168], [536, 148], [576, 142], [612, 156], [626, 190], [624, 222], [610, 232], [590, 242], [552, 244], [522, 224]]);
    P.fill(patch, { z: 14, clip: SKULL, col: "#837e81", col2: "#69646a", grad: [640, 215, 640, 140], tex: 0.3, soft: 5, wob: 0 });
    // the lit cheek below, and the soft hollow the eye sits in
    P.fill(m([[510, 208], [534, 218], [556, 236], [580, 244], [560, 262], [520, 262]]), { z: 14, clip: SKULL, col: "#aaa3a4", tex: 0.3, soft: 7 });
    P.fill(m([[536, 180], [566, 164], [600, 172], [618, 200], [600, 188], [568, 178]]), { z: 14, clip: SKULL, col: "#554f57", soft: 6, a1: 0.8 });
    // pale round the eye
    P.fill(m(ring(576, 205, 41, 27)), { z: 14, clip: SKULL, col: "#d3cac7", soft: 10, a1: 0.75 });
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
    const R = 19.5;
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
    P.line(m([[552, 219], [566, 224.5], [586, 224], [598, 220]]), [0, 2.8, 2.2, 0], INK, { z: 14 });
    P.line(m([[549, Y(174)], [574, Y(168)], [599, Y(175)]]), [0, 2.2, 0], INK, { z: 14, a1: 0.8 });
  }
}
// brows are drawn over the fringe, as a cel does it, so the face can still be read
function brows(P, e) {
  const k = -e.brow;
  for (const m of [(p) => p, flip]) {
    const q = m([[545, 168 - 12 * k], [572, 157 - 3 * k], [604, 161 + 10 * k]]);
    P.line(q, [2, 8 + 2 * k, 4 + 3 * k], INK, { z: 16 });
    P.line(q, [0, 4.4 + k, 2], HAIR.dark, { z: 16 });
    if (k > 0.5) P.line(m([[612, 176], [620, 188], [620, 198]]), [0, 2.4, 0], INK, { z: 16, a1: 0.8 });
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

// o: t, wind, expr (calm | power | shout), open, brow, mouth, glow, hot, look [x, y], yaw, pitch, roll, dx, dy, rim
export function head(P, o = {}) {
  const e = { t: 0, wind: 1, ...EXPR[o.expr ?? "calm"], ...o };
  P.with(turn(e), () => {
    hairBack(P, e);
    sealHead(P, { t: e.t, open: 0, low: 0, four: false, grin: 0, brow: -6, rim: e.rim });
    eyes(P, e);
    mouth(P, e.mouth);
    // the assayer's mark: two equal strokes on the cheek
    for (const y of [247, 261]) { const q = [[726, y, 1], [746, y - 5, 1]]; P.line(q, [10, 10], INK, { z: 6, wob: 0.3 }); P.line(q, [5, 5], GOLD.lit, { z: 6, wob: 0.3 }); }
    hairFront(P, e);
    brows(P, e);
    earrings(P, e.t, e);
  });
}

// ---- the shell collar ---------------------------------------------------------------------------------------------------------------
// a scallop standing behind her shoulders: ribs from a hinge at the nape, one rounded tooth between each pair
const HINGE = [640, 478], RIBS = 12;
const rimAt = (i, r) => { const a = Math.PI * (0.94 + (1.12 * i) / RIBS), k = 1 - 0.15 * Math.max(0, -Math.sin(a)) ** 2; return [HINGE[0] + Math.cos(a) * r * 1.05 * k, HINGE[1] + Math.sin(a) * r * k]; };
const scallop = (r, bulge) => [[...HINGE, 1], ...Array.from({ length: RIBS }, (_, i) => [[...rimAt(i, r), 1], rimAt(i + 0.2, r + bulge * 0.75), rimAt(i + 0.5, r + bulge), rimAt(i + 0.8, r + bulge * 0.75)]).flat(), [...rimAt(RIBS, r), 1]];
function collar(P, rim) {
  const out = scallop(282, 30), inner = scallop(252, 27);
  P.fill(out, { z: -22, col: GOLD.base, shade: GOLD.dark, shadeW: 22, ink: INK, inkW: 4.4, rim: rim ?? GOLD.lit, rimW: 7, rimDir: [0, -1] });
  P.fill(inner, { z: -22, col: "#d9ae85", ink: INK, inkW: 3 });
  for (let i = 0; i < RIBS; i++) {
    P.fill([[...HINGE, 1], [...rimAt(i + 0.05, 260), 1], rimAt(i + 0.34, 278), rimAt(i + 0.64, 279), [...rimAt(i + 0.66, 270), 1]], { z: -22, clip: inner, col: "#fff3da" });
    P.line([[...HINGE], rimAt(i + 0.6, 150), rimAt(i + 0.68, 268)], [0, 2.4, 4], "#a97352", { z: -22, clip: inner });
    P.line([rimAt(i, 40), rimAt(i, 180), rimAt(i, 264)], [2, 6, 8], "#8a5238", { z: -22, clip: inner });
    P.line([rimAt(i + 0.2, 130), rimAt(i + 0.24, 244)], [0, 3.4], "#ffffff", { z: -22, clip: inner });
  }
  // growth rings follow the scallop
  for (const r of [232, 204]) P.line(Array.from({ length: 2 * RIBS + 1 }, (_, i) => rimAt(i / 2, r + (i % 2 ? 11 : 0))), [2.2, 2.2], "#b98260", { z: -22, clip: inner, a1: 0.85 });
  P.fill(scallop(150, 14), { z: -22, col: MOSS.base, col2: MOSS.dark, grad: [640, 330, 640, 440], hard: 0.6, ink: INK, inkW: 3 });
  for (let i = 0; i < RIBS; i++) {
    P.line([rimAt(i + 0.5, 60), rimAt(i + 0.5, 156)], [1, 8], MOSS.lit, { z: -22 });
    P.fill(ring(...rimAt(i + 0.5, 297), 7.5), { z: -22, col: CREAM.hi, ink: INK, inkW: 2.4, shade: CREAM.dark, shadeW: 6 });
  }
}

// ---- the body ----------------------------------------------------------------------------------------------------------------------
const CAPE = [[640, 404, 1], [588, 396], [536, 402], [472, 420], [428, 454], [398, 504], [368, 590, 1], [420, 562], [448, 620, 1], [490, 576], [528, 628, 1], [566, 584], [606, 616], [640, 590, 1]];
const cape = [...CAPE, ...flip(CAPE).reverse().slice(1, -1)];
function mantle(P, o) {
  const { t = 0, wind = 1, rim } = o, m0 = blow(cape, [640, 420], t, wind, 12);
  // the moss lining shows below and at the points
  P.fill(blow(cape.map(([x, y, c]) => [640 + (x - 640) * 1.045, y > 440 ? y + 20 : y + 6, c]), [640, 420], t, wind, 14), { col: MOSS.base, col2: MOSS.dark, grad: [640, 560, 640, 640], hard: 0.5, ink: INK, inkW: 3.4 });
  P.fill(m0, { col: CREAM.base, col2: CREAM.hi, grad: [640, 560, 640, 430], hard: 0.55, jag: 14, ink: INK, inkW: 3.6, tex: 0.18, rim, rimW: 8, rimDir: [-0.8, -0.6] });
  if (rim) P.fill(m0, { col: CREAM.base, a1: 0, rim, rimW: 6, rimDir: [0.95, -0.3] });
  const C = { clip: m0, tex: 0.18 };
  for (const m of [(p) => p, flip]) {
    for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(590, 420, u), y = 420 + 66 * u * u + 8 * u; P.line(m([[x, y], [x - 11, y + 5]]), [2.6, 2.6], MOSS.base, C); }
    const hem = m([[372, 574], [420, 544], [449, 596], [490, 556], [528, 606], [566, 564], [606, 596], [642, 570]]).map(([x, y]) => [x, y, 1]);
    P.line(blow(hem, [640, 420], t, wind, 12), [10, 11, 10], INK, { clip: m0 });
    P.line(blow(hem, [640, 420], t, wind, 12), [6, 7, 6], GOLD.base, { clip: m0 });
    P.line(blow(hem.map(([x, y]) => [x, y - 15, 1]), [640, 420], t, wind, 12), [2, 3, 2], MOSS.base, { clip: m0 });
    P.line(m([[592, 400], [534, 408], [470, 430], [426, 468]]), [1, 5, 1], CREAM.hi, { clip: m0 });
  }
  P.fill(blow([[716, 398, 1], [760, 402], [808, 420], [852, 454], [882, 504], [912, 590, 1], [860, 562], [832, 620, 1], [790, 576], [752, 628, 1], [736, 560], [752, 500], [740, 440]], [640, 420], t, wind, 12), { ...C, col: CREAM.dark });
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
  // the brooch: a small balance over the clasp of the mantle
  P.fill([[640, 404], [682, 432], [674, 470], [640, 504, 1], [606, 470], [598, 432]], { col: GOLD.base, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 20, rim: GOLD.lit, rimW: 6, rimDir: [-0.7, -0.7] });
  P.fill([[640, 418], [667, 438], [661, 466], [640, 486, 1], [619, 466], [613, 438]], { col: MOSS.deep, ink: INK, inkW: 1.8 });
  for (const q of [[[620, 440], [660, 440]], [[640, 432], [640, 472]], [[628, 472], [652, 472]]]) P.line(q, [3.4, 3.4], BRASS.lit);
  for (const x of [620, 660]) P.fill([[x, 441], [x + 9, 457], [x - 9, 457]].map((p) => [...p, 1]), { col: BRASS.lit });
}

const SKIRT = [[552, 668, 1], [728, 668, 1], [778, 756], [824, 866], [886, 984, 1], [818, 966], [768, 1008, 1], [722, 958], [684, 980, 1], [662, 830], [640, 742, 1], [618, 830], [596, 980, 1], [558, 958], [512, 1008, 1], [462, 966], [394, 984, 1], [456, 866], [502, 756]];
function legs(P, rim) {
  for (const m of [(p) => p, flip]) {
    P.fill(m([[570, 860], [624, 860], [620, 960], [608, 1020], [578, 1020], [572, 940]]), { col: MOSS.deep, ink: INK, inkW: 3, rim, rimW: 5 });
    const boot = m([[564, 980, 1], [590, 992], [624, 978, 1], [618, 1040], [624, 1076], [614, 1094], [564, 1096], [524, 1090], [522, 1072], [560, 1054], [570, 1030]]);
    P.fill(boot, { col: "#8a4424", ink: INK, inkW: 3.6, shade: "#4a1e10", shadeW: 22, rim: rim ?? GOLD.lit, rimW: 6 });
    P.fill(m([[558, 970], [592, 990], [630, 968], [626, 1002], [592, 1018], [562, 1004]]), { col: MOSS.base, ink: INK, inkW: 2.6, shade: MOSS.dark, shadeW: 14 });
    P.line(m([[526, 1082], [574, 1086], [620, 1080]]), [3, 4, 3], INK);
    for (const y of [1026, 1044]) P.line(m([[574, y], [598, y + 9], [616, y + 3]]), [0, 3.4, 0], GOLD.lit);
  }
}
function coat(P, o) {
  const { t = 0, wind = 1, rim } = o, S = (q) => blow(q, [640, 690], t, wind, 22);
  // the lining, seen behind the legs and blown out past the hem
  const lining = S([[540, 700, 1], [740, 700, 1], [822, 872], [930, 978, 1], [826, 952], [782, 1008], [738, 992, 1], [690, 940], [640, 962], [590, 940], [542, 992, 1], [498, 1008], [454, 952], [350, 978, 1], [458, 872]]);
  P.fill(lining, { col: MOSS.base, col2: MOSS.dark, grad: [640, 820, 640, 960], hard: 0.4, jag: 14, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0, -1] });
  legs(P, rim);
  const skirt = S(SKIRT), C = { clip: skirt, tex: 0.18 };
  P.fill(skirt, { col: CREAM.base, col2: CREAM.dark, grad: [640, 800, 640, 990], hard: 0.55, jag: 26, ink: INK, inkW: 4, tex: 0.18, rim, rimW: 9, rimDir: [-0.9, -0.3] });
  if (rim) P.fill(skirt, { col: CREAM.base, a1: 0, rim, rimW: 6, rimDir: [0.95, -0.2] });
  for (const m of [(p) => p, flip]) {
    P.fill(S(m([[554, 690], [516, 772], [486, 884], [440, 966], [500, 930], [524, 844], [550, 772], [584, 700]])), { ...C, col: CREAM.hi });
    P.fill(S(m([[592, 710], [564, 830], [540, 934], [510, 1010, 1], [574, 940], [590, 840], [614, 750]])), { ...C, col: CREAM.dark });
    for (const q of [[[538, 700], [510, 792], [460, 926]], [[590, 704], [576, 800], [554, 950]], [[518, 800], [474, 862], [434, 956]]]) P.line(S(m(q)), [0, 4, 3, 0], INK, C);
    // the lining turned out down the opening, edged in brass, and along the hem
    P.fill(S(m([[636, 744], [600, 776], [570, 878], [560, 966], [598, 978], [618, 840]])), { ...C, col: MOSS.base, ink: INK, inkW: 2.4 });
    const trim = S(m([[634, 744], [600, 776], [570, 878], [556, 958], [512, 996], [462, 954], [400, 974]]).map(([x, y]) => [x, y, 1]));
    P.line(trim, [10, 11, 10], INK, C);
    P.line(trim, [6, 7, 6], GOLD.base, C);
    P.line(S(m([[622, 750], [588, 790], [560, 884], [548, 940]])), [1.6, 2.6, 1.6], GOLD.lit, C);
  }
  const bodice = [[512, 500, 1], [768, 500, 1], [748, 590], [728, 674, 1], [552, 674, 1], [532, 590]];
  P.fill(bodice, { col: CREAM.base, ink: INK, inkW: 3.6, shade: CREAM.dark, shadeW: 46, rim, rimW: 7, rimDir: [-1, 0], tex: 0.18 });
  P.fill([[614, 500], [666, 500], [654, 672], [626, 672]], { clip: bodice, col: MOSS.base, col2: MOSS.dark, grad: [640, 560, 640, 640], hard: 0.6, ink: INK, inkW: 2.6 });
  for (const m of [(p) => p, flip]) {
    P.line(m([[560, 590], [592, 640], [606, 668]]), [0, 3, 0], INK, { clip: bodice });
    P.line(m([[612, 504], [620, 590], [626, 670]]), [4, 5, 4], GOLD.base, { clip: bodice });
  }
  for (const y of [586, 614, 642]) { P.line([[624, y], [656, y + 10]], [3, 3], GOLD.lit); P.line([[656, y], [624, y + 10]], [3, 3], GOLD.lit); }
  const belt = [[548, 660, 1], [640, 672], [732, 660, 1], [740, 694, 1], [640, 710], [540, 694, 1]];
  P.fill(belt, { col: "#8a4424", ink: INK, inkW: 3, shade: "#4a1e10", shadeW: 16, rim: GOLD.lit, rimW: 4 });
  P.fill(ring(640, 690, 20, 20), { col: GOLD.base, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 12 });
  for (const y of [685, 695]) P.line([[630, y], [650, y]], [2, 4, 2], INK);
  for (const x of [566, 714]) {
    const dx = 5 * Math.sin(t * 2.3) * wind;
    P.line([[x, 696], [x + dx, 750]], [4, 4], INK);
    weight(P, x + dx, 766, 14);
  }
}

// ---- arms, hands and the staff ------------------------------------------------------------------------------------------------------
const skin = { col: SKIN.lit, ink: INK, inkW: 2.6, shade: SKIN.dark, shadeW: 11 };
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
// an open hand, palm up, fingers along +x from the wrist
function openHand(P, x, y, a) {
  turned(x, y, a, (f) => P.with(f, () => {
    const digit = (j, w) => P.fill(limb(j, w), skin);
    digit([[50, 16], [78, 28], [96, 20]], [17, 14, 9]);
    digit([[54, 2], [88, 10], [112, -4]], [19, 16, 10]);
    digit([[54, -12], [90, -10], [118, -28]], [19, 16, 10]);
    digit([[48, -24], [80, -30], [102, -52]], [19, 15, 10]);
    P.fill([[-6, -24], [28, -32], [56, -26], [62, 2], [56, 24], [26, 30], [-6, 22]], skin);
    digit([[14, -18], [30, -48], [54, -62]], [27, 19, 10]);
    for (const q of [[[6, -4], [28, -14], [50, -16]], [[10, 8], [32, 4], [52, 6]], [[12, -20], [24, -6], [20, 12]]]) P.line(q, [0, 2.2, 0], INK, { a1: 0.75 });
  }));
}
// a fist round the shaft at (0, 0)
function fist(P) {
  P.fill([[-34, -34], [2, -42], [22, -32], [24, 34], [2, 44], [-30, 36], [-40, 2]], skin);
  for (const [i, y] of [-28, -9, 10, 29].entries()) {
    const f = [[-2, y - 8], [22 - i, y - 10], [33 - i * 2, y], [23 - i, y + 9], [-2, y + 9], [-12, y]];
    P.fill(f, { ...skin, shadeW: 7 });
    P.line([[21 - i, y - 6], [26 - i * 2, y], [21 - i, y + 5]], [0, 1.8, 0], INK);
  }
  P.fill(limb([[-24, -30], [-2, -46], [20, -40]], [24, 19, 11]), skin);
}
const STAFF_X = 318;
function staff(P, o, raise) {
  const { t = 0, tilt = 0, hot = 0 } = o, a = -0.15 * raise, gy = 590 - 40 * raise;
  turned(STAFF_X - 8 * raise, gy, a, (f) => P.with(f, () => {
    const down = 1088 - gy + 40 * raise, up = 190 - gy;
    const shaft = [[-12, up, 1], [12, up, 1], [9, down - 30], [0, down, 1], [-9, down - 30]];
    P.fill(shaft, { col: "#6b3a22", ink: INK, inkW: 3.2, shade: "#361a10", shadeW: 16, rim: "#f0b469", rimW: 4, rimDir: [-1, 0] });
    for (const y of [up + 40, 66, down - 90]) P.fill([[-15, y - 8, 1], [15, y - 8, 1], [15, y + 8, 1], [-15, y + 8, 1]], { col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 14 });
    for (let y = -74; y < 56; y += 17) P.line([[-12, y], [12, y + 10]], [7, 9, 7], MOSS.base, { ink: INK });
    // a brass vine under the head of it
    for (const s of [-1, 1]) { const q = [[s * 8, up + 130], [s * 40, up + 92], [s * 46, up + 42], [s * 18, up + 20], [s * 10, up + 44], [s * 24, up + 52]]; P.line(q, [6, 13, 12, 9, 6, 0], INK); P.line(q, [2, 8, 7, 5, 3, 0], GOLD.base); }
    balance(P, { x: 0, y: up - 8, s: 0.84, tilt: tilt - a, glow: 0.3 * hot, t, ink: 2.8 * (o.k ?? 1) });
    fist(P);
  }));
}

// The whole of her. o: head()'s options and raise (0 staff planted .. 1 the power pose), tilt (of the staff's balance), staff: false,
// back 0..1 (lit from behind: her front in shadow, the rim carries the shape), at: [x, y of the soles, height in px]; without at she
// stands on the sheet with her feet at FEET and her head where seal-head has it.
export function marel(P, o = {}) {
  if (o.at) {
    const [x, y, h] = o.at, k = h / HEIGHT;
    return P.with((px, py) => [x + (px - FEET[0]) * k, y + (py - FEET[1]) * k, k], () => marel(thin(P, k), { ...o, at: null, k }));
  }
  const e = { t: 0, wind: 1, ...EXPR[o.expr ?? "calm"], raise: o.expr === "power" ? 1 : 0, ...o }, r = e.raise;
  const B = shade(P, e.back ?? 0), F = shade(P, (e.back ?? 0) * 0.45);
  const hand = (a, b) => [mix(a[0], b[0], r), mix(a[1], b[1], r)];
  const elbowL = hand([404, 632], [392, 598]), wristL = hand([350, 606], [356, 566]), elbowR = hand([874, 620], [906, 582]), wristR = hand([890, 728], [988, 496]);
  collar(B, e.rim);
  coat(B, e);
  head(F, { ...e, dy: (e.dy ?? 0) + 1.6 * Math.sin(e.t * 2.1) });
  upperArm(B, [486, 492], elbowL, e.rim);
  upperArm(B, [794, 492], elbowR, e.rim);
  mantle(B, e);
  foreArm(B, elbowL, wristL, e.rim);
  if (e.staff !== false) staff(B, e, r);
  foreArm(B, elbowR, wristR, e.rim);
  openHand(B, wristR[0] + mix(2, 8, r), wristR[1] + mix(8, -4, r), mix(1.35, -0.32, r));
  if (r > 0.3) { // the released light above her palm, and the two weights turning in it
    const x = wristR[0] + 68, y = wristR[1] - 92, R = 26 * r;
    P.fill(ring(x, y, R * 3.4), { col: [1, 0.62, 0.12], add: 1, soft: R * 2.6, wob: 0 });
    P.fill(ring(x, y, R * 1.15), { col: [2, 1.7, 0.9], add: 0.7, soft: R * 0.6, wob: 0 });
    for (const s of [-1, 1]) { const a = e.t * 2 + (s > 0 ? 0.5 : 3.64); weight(P, x + 58 * Math.cos(a), y + 22 * Math.sin(a), 16 * r, { glow: 0.2 }); }
  }
}

// ---- her power: a sunrise behind her, larger than the sky --------------------------------------------------------------------------
// F.shader("SUNRISE", SUNRISE) once in load(), or loadSunrise(F); then sunrise() between the background and her.
export const SUNRISE = `
void main() { // uB: centre x, y, radius of the disc, horizon y below which the ground hides it. uA.a opacity, uK ray strength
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
  al = .72 * far * smoothstep(.95, 1.05, r);
  col = mix(moss * .8, amber * .75, far) * al;
  col = mix(col, mix(amber, gold, far), ray * .9 * uK); al = max(al, ray * .9 * uK);
  col = mix(col, cream * (.55 + .55 * far), pale * .6 * uK); al = max(al, pale * .6 * uK);
  // the disc in three flat tones, dry-brushed
  vec3 c = mix(amber, gold, smoothstep(aa, -aa, r - .76 - .05 * (n - .5)));
  c = mix(c, cream, smoothstep(aa, -aa, r - .42 - .05 * (n - .5)));
  c *= .93 + .14 * fbm(vec2(r * 46., a * 3.));
  col = mix(col, c, disc); al = max(al, disc);
  // thin rings thrown off it
  float k = 0.;
  for (int i = 0; i < 4; i++) { float q = fract(uT * .22 + float(i) * .25), at = 1.04 + 1.7 * q; k += smoothstep(.011 + aa, .011, abs(r - at) - .004 * (1. - q)) * (1. - q) * step(.3, noise(vec2(a * 9., float(i) + f * .2))); }
  col += cream * k; al = min(1., al + k * .7);
  float ground = smoothstep(2., -2., p.y - uB.w);
  float glow = exp(-max(0., r - 1.) * 1.7) * (1. - disc);
  o = vec4((col * ground + gold * glow * .2 * (.35 + .65 * ground)) * uA.a, al * ground * uA.a);
}`;
export const loadSunrise = (F) => F.shader("SUNRISE", SUNRISE);
// x, y: centre in sheet px; radius of the disc; level 0..1 grows it; horizon: hidden below this y; cam as F.sky reads it
export function sunrise(F, o = {}) {
  const { t = 0, x = 640, y = 380, radius = 330, level = 1, horizon = 9999, alpha = 1, rays = 1, cam = {} } = o;
  if (level <= 0) return;
  F.sky("SUNRISE", { t, b: [x, y, radius * level, horizon], aa: alpha, k: rays, ...cam, blend: "over" });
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

// her outline in flat pieces, for a shape of pure light or shadow (feet at FEET)
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
export const SILHOUETTE = [
  [...BOB.slice(0, 29), [640, 392]],
  scallop(282, 30), cape, SKIRT,
  sharp([[512, 500], [768, 500], [728, 690], [552, 690]]),
  sharp([[566, 960], [714, 960], [756, 1090], [524, 1090]]),
  limb([[486, 492], [404, 632], [350, 606]], [78, 90, 112]), limb([[794, 492], [874, 620], [890, 740]], [78, 90, 112]),
  sharp([[306, 180], [330, 180], [327, 1088], [309, 1088]]),
  sharp([[178, 176], [458, 176], [462, 196], [174, 196]]),
  sharp([[132, 282], [228, 282], [180, 314]]), sharp([[408, 282], [504, 282], [456, 314]]),
];
export { turn };

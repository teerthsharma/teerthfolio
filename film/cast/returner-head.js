// The returner's head: the shared seal head made old, calm and kind (its front), and its own profile and back. Head space is the
// shared head's: centre x 640, crown y 105, chin y 380.
import { mix } from "../painter.js";
import { flip, sealHead, SKULL, turn } from "./seal-head.js";
import { FUR, GOLD, HAIR, INK, limb, oval, placed, RIM, same } from "./returner-kit.js";

const SIDES = [same, flip];
const PAL = { fur: FUR.fur, dark: FUR.dark, light: FUR.light, pale: FUR.pale, ink: INK, nose: "#2c2840" };
export const EYES = [[579, 209], [701, 209]];

// the shared head without its hunter's folds, brow patches and slits
function calmHead(P, o) {
  const fill = P.fill, line = P.line;
  P.fill = (q, f = {}) => (f.z === 14 ? null : fill.call(P, q, f.z === 8 ? { ...f, a1: 0.5 } : f));
  P.line = (q, w, c, f = {}) => ([10, 12, 14, 16, 18].includes(f.z) ? null : line.call(P, q, w, c, f));
  try { sealHead(P, { t: o.t, open: 0, low: 0, four: false, grin: 0, rim: o.rim, pal: PAL }); } finally { P.fill = fill; P.line = line; }
}

// a lock of hair along a spine: widths spread along it, a lit streak inside
function lock(P, spine, w, o = {}) {
  const J = spine, W = J.map((_, i) => { const u = (i / (J.length - 1)) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(u)); return mix(w[k], w[k + 1], u - k); });
  const q = limb(J, W);
  q[J.length] = [...q[J.length], 1]; // the tip is a point
  P.fill(q, { z: o.z, col: o.col ?? HAIR.base, col2: o.col2 ?? HAIR.low, grad: [J[0][0], J[0][1], J[J.length - 1][0], J[J.length - 1][1]], hard: 0.5, ink: INK, inkW: o.ink ?? 2.8, rim: o.rim, rimW: 5, rimDir: o.rimDir ?? [0.4, -0.9] });
  P.line(J.slice(0, -1).map(([x, y]) => [x - 2, y - W[1] * 0.14]), [0, o.shine ?? 4.5, 0], o.lit ?? HAIR.lit, { z: o.z, clip: q });
  return q;
}
const sway = (t, i, a = 6) => [a * Math.sin(t * 3.4 + i * 1.7), a * 0.6 * Math.cos(t * 2.8 + i * 2.3)];
const blown = (pts, t, i, a) => pts.map(([x, y], k) => { const [sx, sy] = sway(t, i + k * 0.4, a * (k / (pts.length - 1)) ** 2); return [x + sx, y + sy]; });

// the eye: heavy upper lid, the outer corner a little low (kind), a line under it (tired). m: 1 the left eye, -1 the right
export function eyeOne(P, x, y, m, o = {}) {
  const { open = 1, power = 0, look = [0, 0], z = 20, detail = false } = o;
  const at = (dx, dy, c = 0) => [x + dx * m, y + dy, c];
  if (open < 0.1) {
    P.line([at(-30, 1), at(-12, 9), at(8, 10), at(27, 2)], [2, 6, 5.5, 1.5], INK, { z });
    P.line([at(-24, 14), at(-4, 19), at(16, 16)], [0, 2.2, 0], FUR.dark, { z });
    return;
  }
  const lid = (dy) => mix(7, dy, Math.min(1.15, open));
  const q = [at(-30, 4, 1), at(-21, lid(-11)), at(-3, lid(-16.5)), at(15, lid(-13)), at(28, 0, 1), at(18, 11), at(1, 15), at(-18, 12)];
  P.fill(q, { z, col: "#f3eff8", col2: "#a99cc4", grad: [x, y - 2, x, y - 12], hard: 0.8, ink: INK, inkW: 2.4 });
  const on = { z, clip: q, wob: 0.3 };
  const ix = x + look[0] + 1 * m, iy = y + look[1] + 0.5;
  P.fill(oval(ix, iy, detail ? 15 : 13.5, detail ? 16 : 14.5, 24), { ...on, col: power > 0.4 ? (detail ? "#02120d" : "#0a3a2a") : "#2e160f", col2: power > 0.4 ? (detail ? "#0d5c3d" : "#1fd489") : "#8a4a22", grad: [ix, iy - 8, ix, iy + 11], hard: 0.55, ink: INK, inkW: 2.2 });
  if (!detail) P.fill(oval(ix, iy + 6.5, 8.5, 4.6, 12), { ...on, col: power > 0.4 ? [0.5, 1.9, 1.1] : "#d2934a", soft: 1.6 });
  if (power > 0.4 && !detail) { // a ring turning in the iris
    const spin = (o.t ?? 0) * 1.8, ring = Array.from({ length: 13 }, (_, i) => { const a = spin + (i / 16) * 6.283; return [ix + Math.cos(a) * 9.5, iy + Math.sin(a) * 10]; });
    P.line(ring, [0, 2.4, 2.4, 0], [1.1, 2.4, 1.6], on);
  }
  P.fill(oval(ix, iy, detail ? 4.4 : 5.4, detail ? 5 : 6.2, 10), { ...on, col: "#0c0408" });
  if (!detail) {
    P.fill(oval(ix - 5.5, iy - 4.5, 4, 3.6, 8), { ...on, col: [1.9, 1.85, 1.9] });
    P.fill(oval(ix + 5, iy + 3.5, 1.9, 1.9, 6), { ...on, col: [1.4, 1.35, 1.5] });
  }
  // the lid, one weighted stroke with a flick at the outer corner; a crease over it, a fold under it
  P.line([at(-37, 9), at(-30, 3.5), at(-21, lid(-11.5)), at(-3, lid(-17.5)), at(15, lid(-14)), at(29, 0.5)], [0, 5.5, 7.5, 8, 6, 2], INK, { z });
  P.line([at(-26, lid(-15) - 6), at(-4, lid(-22) - 6), at(19, lid(-17) - 6)], [0, 2.4, 0], INK, { z, a1: 0.7 });
  P.line([at(-19, 17), at(-2, 21), at(17, 17), at(26, 9)], [0, 2.3, 2, 0], INK, { z, a1: 0.65 });
  if (power > 0.05 && !detail) P.fill(oval(ix, iy, 40, 28, 14), { z, col: [0.05 * power, 0.62 * power, 0.3 * power], add: 1, soft: 24, wob: 0 });
}

function brows(P, power, hurt = 0, shout = 0) {
  for (const m of [1, -1]) {
    const x = m > 0 ? 579 : 701, at = (dx, dy) => [x + dx * m, 209 + dy];
    const q = [at(-36, -20 - 12 * hurt), at(-18, -36 + 2 * power - 4 * hurt), at(6, mix(-38, -30, power) + 8 * hurt + 6 * shout), at(29, mix(-34, -19, power) + 17 * hurt + 12 * shout)];
    P.line(q, [1, 12.5, 14, 6], HAIR.low, { z: 21, ink: INK });
    P.line([at(-42, -12), at(-30, -26), at(-16, -35 + 2 * power)], [0, 5.5, 0], HAIR.grey, { z: 21 });
    P.line([at(-12, -38 + 2 * power), at(8, mix(-40, -32, power)), at(24, mix(-36, -24, power))], [0, 3, 0], HAIR.lit, { z: 21 });
  }
}

// the muzzle's own hair: a long drooping moustache of whiskers and a pointed beard that rides the jaw
function beard(P, t, mouth, rim) {
  const d = 22 * mouth;
  const q = [[618, 338 + d], [628, 330 + d], [640, 328 + d], [652, 330 + d], [662, 338 + d], [661, 358 + d], [652, 380 + d], [641 + 3 * Math.sin(t * 2.6), 406 + d, 1], [628, 380 + d], [619, 358 + d]];
  P.fill(q, { z: 24, col: HAIR.base, col2: HAIR.low, grad: [640, 330 + d, 640, 396 + d], hard: 0.5, ink: INK, inkW: 3, rim, rimW: 5, rimDir: [0.8, 0.2] });
  for (const [a, b, c] of [[[630, 336], [632, 360], [639, 394]], [[652, 338], [650, 362], [643, 394]]]) P.line([[a[0], a[1] + d], [b[0], b[1] + d], [c[0], c[1] + d]], [0, 2.4, 0], HAIR.lit, { z: 24, clip: q });
}
function moustache(P, t, rim) {
  for (const [i, m] of SIDES.entries()) {
    const w = 3 * Math.sin(t * 2.9 + i * 2);
    const spine = m([[634, 276], [606, 281], [582, 290], [562, 302], [546, 318 + w], [530, 318 + w]]);
    lock(P, spine.map(([x, y]) => [x, y]), [6, 13, 9, 4, 0], { z: 32, rim, ink: 2.4, shine: 3, col: HAIR.base });
    P.line(m([[622, 280], [592, 285], [568, 298]]), [0, 2.6, 0], HAIR.grey, { z: 32 });
  }
}
function openMouth(P, k) {
  if (k <= 0.04) return;
  const d = 34 * k, q = [[606, 299 + d * 0.3, 1], [616, 297], [640, 295], [664, 297], [674, 299 + d * 0.3, 1], [668, 297 + d], [640, 298 + d * 0.86], [612, 297 + d]];
  P.fill(q, { z: 27, col: "#1b0710", col2: "#3c0c1c", grad: [640, 300, 640, 300 + d], ink: INK, inkW: 3.4 });
  P.fill(oval(640, 299 + d * 0.9, 21, 11 * k, 12), { z: 27, clip: q, col: "#b8405a", col2: "#77203a", grad: [640, 292 + d, 640, 304 + d], hard: 0.8 });
  P.fill([[604, 290], [640, 290], [676, 290], [672, 303], [640, 301], [608, 303]], { z: 27, clip: q, col: "#e6dfe4" });
  for (const x of [618, 662]) P.fill([[x - 6, 299 + d * 1.05], [x, 297 + d * 0.62, 1], [x + 6, 299 + d * 1.05]], { z: 27, clip: q, col: "#e6dfe4" });
}

function wince(P, x, y) {
  P.line([[x - 24, y - 9], [x - 2, y - 1], [x + 17, y + 4], [x - 1, y + 8], [x - 23, y + 13]], [1.5, 6, 8.5, 5, 0], INK, { z: 20 });
  for (const [a, b] of [[[x - 31, y - 6], [x - 45, y - 13]], [[x - 32, y + 5], [x - 48, y + 6]], [[x - 29, y + 16], [x - 41, y + 25]]]) P.line([a, b], [3, 0], INK, { z: 20 });
}
function gritted(P) {
  const q = [[600, 328, 1], [610, 308], [628, 299], [644, 305], [662, 299], [678, 309], [686, 330, 1], [664, 318], [640, 322], [618, 317]];
  P.fill(q, { z: 27, col: "#efe8ee", col2: "#b7a5bb", grad: [640, 310, 640, 324], hard: 0.6, ink: INK, inkW: 4 });
  P.line([[604, 322], [622, 310], [644, 314], [664, 309], [684, 324]], [1.5, 2.6, 2.8, 2.6, 1.5], INK, { z: 27, clip: q });
  for (const x of [618, 634, 650, 666]) P.line([[x, 294], [x + 1, 332]], [2, 2], INK, { z: 27, clip: q });
}

// ---- the hair, swept back off the brow, silver at the temples --------------------------------------------------------------------
const TOP = [[502, 240, 1], [486, 186], [492, 130], [524, 84], [580, 52], [648, 38], [718, 46], [774, 76], [806, 124], [812, 182], [790, 240, 1], [772, 190], [754, 158], [724, 136], [684, 130], [642, 154, 1], [610, 132], [566, 130], [532, 152], [512, 190]];
function hairBehind(P, o) {
  const { t = 0, rim = RIM, wind = 1 } = o;
  [[[[540, 150], [488, 204], [478, 268], [456, 330], [430, 356]], [50, 46, 34, 16, 0]], [[[530, 200], [500, 262], [500, 326], [478, 384]], [34, 30, 18, 0]], [[[744, 130], [806, 180], [818, 248], [838, 306], [884, 336]], [60, 52, 38, 20, 0]], [[[752, 196], [784, 262], [780, 320], [808, 388]], [40, 34, 20, 0]], [[[750, 120], [822, 134], [852, 186], [902, 214]], [44, 34, 18, 0]]]
    .forEach(([s, w], i) => lock(P, blown(s, t, i, 9 * wind), w, { z: -20, rim, rimDir: [i < 2 ? -0.8 : 0.8, -0.5] }));
}
function hairTop(P, o) {
  const { t = 0, rim = RIM } = o, z = 16;
  P.fill(TOP, { z, col: HAIR.base, col2: HAIR.low, grad: [640, 60, 640, 170], hard: 0.5, ink: INK, inkW: 3.4, rim, rimW: 7, rimDir: [0.5, -0.86] });
  const C = { z, clip: TOP };
  // the sweep: everything flows up off the forehead and over to his back
  for (const [a, b, c, d, w] of [[[636, 150], [612, 100], [652, 60], [746, 56], 4], [[606, 136], [580, 92], [610, 58], [690, 40], 3], [[672, 134], [660, 96], [714, 74], [788, 100], 4.4], [[716, 138], [724, 108], [768, 112], [804, 160], 3], [[564, 132], [532, 100], [548, 74], [610, 50], 3.4], [[752, 160], [768, 140], [792, 156], [804, 204], 2.6], [[534, 152], [512, 128], [518, 100], [556, 70], 2.6]]) {
    P.line([a, b, c, d], [1, w * 1.3, w, 0], INK, C);
    P.line([[a[0] + 10, a[1] - 4], [b[0] + 12, b[1]], [c[0] + 8, c[1] + 8], [d[0] - 8, d[1] + 8]], [0, w * 2.1, w * 1.4, 0], HAIR.lit, C);
  }
  P.line([[560, 96], [612, 72], [668, 66], [724, 78]], [0, 11, 8, 0], HAIR.shine, C);
  P.line([[738, 88], [768, 108], [784, 132]], [0, 7, 0], HAIR.shine, C);
  // the crest, thrown up and back in one wave
  const [sx, sy] = sway(t, 3, 7);
  lock(P, [[596, 108], [616, 62], [672, 30], [742, 32], [806 + sx, 58 + sy], [850 + sx, 102 + sy]], [20, 56, 48, 30, 14, 0], { z: 17, rim, shine: 7, lit: HAIR.shine });
  lock(P, [[634, 74], [690, 56], [750, 66], [800 + sx, 108 + sy]], [10, 22, 14, 0], { z: 18, shine: 3, col: HAIR.lit, col2: HAIR.base });
  // silver at the temples: a greyed patch above each cheek, combed back with the rest in thinning strands
  for (const [i, m] of SIDES.entries()) {
    const patch = m([[505, 244, 1], [492, 206], [492, 166], [502, 132, 1], [512, 160], [524, 126, 1], [528, 162], [548, 138, 1], [540, 170], [528, 186], [532, 198, 1], [522, 214]]);
    P.fill(patch, { z: 19, col: i ? "#aab0d0" : "#bfc5e2", col2: HAIR.base, grad: [640 + (i ? 1 : -1) * 140, 232, 640 + (i ? 1 : -1) * 116, 128], jag: 26, wob: 1.2 });
    for (const [a, b, c, w] of [[[503, 228], [498, 186], [502, 144], 5], [[512, 206], [508, 170], [522, 134], 4.4], [[520, 190], [524, 162], [545, 140], 3.4]]) P.line(m([a, b, c]), [0, w, 0], HAIR.silver, { z: 19 });
    P.line(m([[516, 212], [512, 176], [516, 150]]), [0, 2.4, 0], HAIR.low, { z: 19, clip: patch });
    for (const [a, b, c] of [[[506, 150], [520, 100], [566, 74]], [[514, 160], [538, 118], [578, 98]]]) P.line(m([a, b, c]), [0, 3, 0], HAIR.grey, { z: 19 });
  }
}

// ---- front -------------------------------------------------------------------------------------------------------------------------
export function headFront(P, o = {}) {
  const { t = 0, eye = 1, mouth = 0, power = 0, smile = 0, rim = RIM, yaw = 0, pitch = 0, roll = 0 } = o;
  P.with(turn({ yaw, pitch, roll }), () => {
    hairBehind(P, o);
    calmHead(P, { t, rim });
    // one hard shade down the side away from the light, and under the hair
    P.fill([[706, 90], [690, 170], [720, 214], [748, 256], [724, 322], [676, 372], [616, 396], [640, 430], [820, 420], [820, 90]], { z: 2, clip: SKULL, col: "#3c3260", a1: 0.42 });
    P.fill([[490, 100], [790, 100], [790, 196], [752, 160], [714, 150], [676, 146], [642, 168, 1], [608, 146], [566, 146], [530, 166], [490, 200]], { z: 3, clip: SKULL, col: "#2a2048", a1: 0.55 });
    P.line([[512, 250], [514, 296], [534, 340], [566, 368]], [0, 9, 8, 0], "#e9e2f8", { z: 4, clip: SKULL, a1: 0.8 });
    for (const [i, [x, y]] of EYES.entries()) if (o.hurt && !i) wince(P, x, y); else eyeOne(P, x, y, i ? -1 : 1, { t, open: eye * (1 - 0.3 * mouth), power, look: o.hurt ? [0, -3] : o.look, detail: o.detail });
    brows(P, power, o.hurt, mouth);
    if (o.hurt) gritted(P); else openMouth(P, mouth);
    if (smile > 0) for (const m of SIDES) {
      P.line(m([[578, 291], [563, 284], [555, 273 - 4 * smile]]), [3.4, 4, 0], INK, { z: 28, a1: smile });
      P.line(m([[548, 270 - 4 * smile], [556, 266 - 4 * smile], [566, 268 - 4 * smile]]), [0, 2.6, 0], INK, { z: 28, a1: smile });
    }
    beard(P, t, mouth, rim);
    moustache(P, t, rim);
    hairTop(P, o);
    if (o.gold > 0) for (const m of SIDES) P.line(m([[512, 214], [508, 264], [514, 312], [540, 350]]), [0, 7, 6, 0], GOLD.lit, { z: 40, add: 1, soft: 9, a1: o.gold * 0.8 });
  });
}

// ---- profile, facing right ------------------------------------------------------------------------------------------------------------
const PROFILE = [[640, 104], [572, 114], [524, 152], [502, 214], [506, 284], [530, 340], [582, 382], [648, 396], [702, 388], [728, 362], [734, 336], [768, 332], [798, 316], [812, 292], [808, 266], [794, 248], [770, 242], [744, 236], [730, 222], [724, 194], [718, 156], [696, 122], [670, 108]];
export function headSide(P, o = {}) {
  const { t = 0, eye = 1, mouth = 0, power = 0, rim = RIM } = o, on = { clip: PROFILE };
  const [sx, sy] = sway(t, 1, 8);
  lock(P, [[560, 300], [500, 350], [452, 356], [396 + sx, 330 + sy]], [54, 42, 24, 0], { rim });
  P.fill(PROFILE, { col: FUR.fur, col2: FUR.dark, grad: [640, 240, 640, 150], ink: INK, inkW: 3.4, tex: 0.3, rim, rimW: 8, rimDir: [0.9, -0.3] });
  P.fill([[480, 260], [560, 300], [650, 336], [706, 338], [760, 344], [830, 320], [830, 440], [480, 440]], { ...on, col: "#3c3260", a1: 0.55 });
  // muzzle, mouth, nose
  const muzzle = [[726, 270], [752, 250], [790, 250], [810, 272], [806, 302], [784, 322], [748, 326], [722, 308], [716, 288]];
  P.fill(muzzle, { col: FUR.pale, col2: FUR.light, grad: [760, 290, 766, 320], hard: 0.85, ink: INK, inkW: 2.6 });
  if (mouth > 0.04) P.fill([[806, 304], [782, 316], [752, 312], [738, 300], [748, 326 + 26 * mouth], [782, 326 + 20 * mouth]], { col: "#2a0814", ink: INK, inkW: 3 });
  P.line([[810, 298], [794, 314], [772, 316], [752, 312], [738, 300]], [1.5, 4, 3.6, 3.4, 0], INK);
  P.fill([[780, 246], [800, 244], [814, 254], [812, 266, 1], [802, 276], [790, 266], [778, 256]], { col: PAL.nose, col2: "#5c577a", grad: [794, 260, 794, 248], hard: 0.7, ink: INK, inkW: 2.6 });
  P.fill(oval(797, 250, 6, 2.6, 8), { col: "#b9bcd2", wob: 0 });
  for (const [x, y] of [[760, 280], [774, 284], [756, 292], [770, 296], [786, 288]]) P.fill(oval(x, y, 1.8, 1.8, 5), { col: INK, wob: 0 });
  // eye and brow, seen from the side
  eyeSliver(P, 702, 206, 1, { eye, power, t });
  P.line([[668, 178], [690, 168 + 2 * power], [714, 170 + 7 * power], [730, 178 + 10 * power]], [1, 11, 11, 3], HAIR.low, { ink: INK });
  P.line([[664, 184], [680, 172], [696, 168]], [0, 4.6, 0], HAIR.grey);
  for (const [a, b, c] of [[[784, 290], [836, 282], [880, 292]], [[782, 298], [828, 312], [864, 340]], [[776, 304], [802, 330], [820, 362]]]) { P.line([a, b, c], [2.4, 1.8, 0], INK, { a1: 0.85 }); P.line([a, b, c], [1.2, 0.9, 0], "#f4efff"); }
  // moustache and beard
  const q = [[716, 332, 1], [752, 340], [764, 356], [756, 384], [748 + sx * 0.4, 424 + 14 * mouth, 1], [728, 390], [706, 356]];
  P.fill(q, { col: HAIR.base, col2: HAIR.low, grad: [730, 344, 746, 410], hard: 0.5, ink: INK, inkW: 3, rim, rimW: 5, rimDir: [0.9, 0.2] });
  P.line([[736, 344], [748, 372], [747, 410]], [0, 7, 0], HAIR.grey, { clip: q });
  lock(P, [[788, 282], [772, 312], [748, 334], [720, 346], [694 + sx * 0.5, 338 + sy]], [8, 14, 9, 4, 0], { shine: 3, lit: HAIR.grey });
  P.fill(oval(584, 236, 8, 12, 10, 0.3), { col: "#3a2f52" });
  // the hair, swept from the brow straight back
  const hair = [[724, 168, 1], [710, 116], [672, 74], [604, 52], [534, 68], [482, 108], [450, 170], [396 + sx, 214 + sy, 1], [460, 226], [430 + sx, 298 + sy, 1], [494, 280], [486 + sx * 0.5, 362 + sy, 1], [540, 322], [548, 270], [560, 222], [592, 178], [640, 146], [692, 142]];
  P.fill(hair, { col: HAIR.base, col2: HAIR.low, grad: [680, 80, 500, 300], hard: 0.45, ink: INK, inkW: 3.4, rim, rimW: 7, rimDir: [-0.3, -0.95] });
  for (const [a, b, c, w] of [[[712, 140], [640, 76], [520, 108], 4], [[690, 126], [606, 108], [466, 196], 4.6], [[660, 142], [560, 140], [484, 240], 3.6], [[600, 172], [540, 220], [470, 280], 4], [[570, 220], [546, 280], [502, 342], 3]]) {
    P.line([a, b, c], [1, w, 0], INK, { clip: hair });
    P.line([[a[0] - 4, a[1] - 10], [b[0] - 4, b[1] - 8], [c[0] + 6, c[1] - 10]], [0, w * 2.2, 0], HAIR.lit, { clip: hair });
  }
  P.line([[680, 90], [610, 72], [540, 92], [492, 134]], [0, 9, 8, 0], HAIR.shine, { clip: hair });
  lock(P, [[710, 128], [690, 80], [640, 48], [566, 50], [506 + sx, 84 + sy]], [18, 44, 32, 18, 0], { rim, shine: 6, lit: HAIR.shine });
  const temple = [[710, 150, 1], [668, 158], [624, 182], [596, 214, 1], [622, 208], [590, 250, 1], [618, 242], [600, 284, 1], [636, 248], [650, 214], [668, 184], [702, 166]];
  P.fill(temple, { col: "#c3c9e4", col2: "#6f73a0", grad: [690, 160, 600, 270], hard: 0.45, jag: 22, ink: INK, inkW: 2.2 });
  for (const [a, b, c, w] of [[[700, 154], [640, 166], [590, 220], 5], [[678, 174], [636, 196], [598, 260], 4], [[654, 196], [628, 226], [606, 272], 3]]) P.line([a, b, c], [0, w, 0], HAIR.silver);
  for (const [a, b, c] of [[[690, 140], [600, 150], [540, 228]], [[640, 210], [590, 260], [556, 316]]]) P.line([a, b, c], [0, 3, 0], HAIR.grey);
  if (o.gold > 0) P.line([[776, 334], [730, 364], [680, 390]], [0, 7, 0], GOLD.lit, { add: 1, soft: 9, a1: o.gold * 0.8 });
}
// an eye seen nearly edge on; m: 1 opening toward the nose on the right
function eyeSliver(P, x, y, m, o = {}) {
  const { eye = 1, power = 0 } = o, at = (dx, dy, c = 0) => [x + dx * m, y + dy, c];
  if (eye < 0.1) return P.line([at(-18, 2), at(-2, 8), at(16, 4)], [1.5, 6, 2], INK);
  const lid = (dy) => mix(5, dy, eye), q = [at(-19, 2, 1), at(-6, lid(-13)), at(10, lid(-13)), at(17, 0, 1), at(11, 10), at(-4, 12)];
  P.fill(q, { col: "#f3eff8", col2: "#a99cc4", grad: [x, y - 1, x, y - 10], hard: 0.8, ink: INK, inkW: 2.2 });
  P.fill(oval(x + 5 * m, y - 1, 8.5, 12, 14), { clip: q, col: power > 0.4 ? "#0a3a2a" : "#2e160f", col2: power > 0.4 ? [0.4, 2.1, 1.2] : "#c0803c", grad: [x, y - 4, x, y + 8], hard: 0.6, ink: INK, inkW: 2 });
  P.fill(oval(x + 6 * m, y - 1, 3.4, 5.4, 9), { clip: q, col: "#0c0408" });
  P.fill(oval(x + 2 * m, y - 5, 2.8, 2.6, 7), { clip: q, col: [1.9, 1.85, 1.9] });
  P.line([at(-25, 6), at(-19, 1), at(-6, lid(-14)), at(10, lid(-14)), at(19, 0)], [0, 5, 7, 6, 2], INK);
  P.line([at(-12, 17), at(2, 18), at(14, 13)], [0, 2, 0], INK, { a1: 0.65 });
  if (power > 0.05) P.fill(oval(x + 4 * m, y, 30, 24, 12), { col: [0.05 * power, 0.62 * power, 0.3 * power], add: 1, soft: 20, wob: 0 });
}

// ---- three quarters from behind, facing right and away ------------------------------------------------------------------------------
const NAPE = [[640, 100], [570, 108], [522, 146], [498, 208], [498, 286], [518, 344], [566, 386], [640, 402], [704, 390], [746, 360], [760, 322], [794, 310], [828, 294], [850, 268], [850, 240], [836, 224], [808, 218], [788, 214], [782, 182], [766, 146], [724, 112]];
export function headBack(P, o = {}) {
  const { t = 0, eye = 1, mouth = 0, power = 0, rim = RIM } = o, on = { clip: NAPE };
  const [sx, sy] = sway(t, 5, 8);
  P.fill(NAPE, { col: FUR.fur, col2: FUR.dark, grad: [660, 250, 610, 160], ink: INK, inkW: 3.4, tex: 0.3, rim, rimW: 10, rimDir: [0.95, -0.3] });
  P.fill([[470, 250], [590, 320], [680, 326], [746, 306], [800, 298], [866, 280], [866, 440], [470, 440]], { ...on, col: "#3c3260", a1: 0.55 });
  P.line([[776, 150], [790, 196], [800, 214]], [0, 8, 0], "#efe8ff", on);
  // the muzzle pushed out past the cheek
  const muzzle = [[772, 246], [800, 228], [832, 228], [852, 248], [848, 276], [824, 294], [790, 298], [766, 282], [762, 262]];
  P.fill(muzzle, { col: FUR.pale, col2: FUR.light, grad: [806, 264, 806, 292], hard: 0.85, ink: INK, inkW: 2.6 });
  if (mouth > 0.04) P.fill([[846, 276], [820, 288], [794, 286], [800, 302 + 26 * mouth], [830, 300 + 16 * mouth]], { col: "#2a0814", ink: INK, inkW: 3 });
  P.line([[850, 270], [832, 286], [810, 288], [792, 284], [780, 272]], [1.5, 4, 3.6, 3.4, 0], INK);
  P.fill([[822, 222], [842, 218], [856, 228], [854, 240, 1], [842, 248], [832, 238], [820, 232]], { col: PAL.nose, col2: "#5c577a", grad: [838, 236, 838, 222], hard: 0.7, ink: INK, inkW: 2.6 });
  P.fill(oval(838, 224, 5.6, 2.4, 8), { col: "#b9bcd2", wob: 0 });
  for (const [x, y] of [[804, 258], [818, 262], [800, 270], [814, 274], [832, 266]]) P.fill(oval(x, y, 1.8, 1.8, 5), { col: INK, wob: 0 });
  placed(P, 748 - 748 * 1.3, 198 - 198 * 1.3, 1.3, () => eyeSliver(P, 748, 198, 1, { eye, power, t }));
  P.line([[716, 172], [740, 156 + 3 * power], [766, 157 + 9 * power], [788, 168 + 13 * power]], [1, 13, 13, 3], HAIR.low);
  P.line([[712, 180], [726, 164], [746, 157]], [0, 5, 0], HAIR.grey);
  for (const [a, b, c] of [[[828, 262], [880, 244], [924, 250]], [[830, 272], [880, 276], [920, 300]], [[822, 282], [856, 306], [880, 340]]]) { P.line([a, b, c], [2.4, 1.8, 0], INK, { a1: 0.85 }); P.line([a, b, c], [1.3, 1, 0], "#f4efff"); }
  const q = [[760, 312, 1], [796, 304], [812, 322], [812, 350], [806 + sx * 0.4, 388 + sy * 0.4, 1], [784, 356], [752, 336]];
  P.fill(q, { col: HAIR.base, col2: HAIR.low, grad: [780, 312, 802, 376], hard: 0.5, ink: INK, inkW: 3, rim, rimW: 5, rimDir: [0.9, 0.2] });
  P.line([[780, 314], [798, 340], [804, 374]], [0, 7, 0], HAIR.grey, { clip: q });
  lock(P, [[818, 266], [814, 298], [796, 322], [768, 336], [742 + sx * 0.5, 326 + sy]], [8, 13, 9, 4, 0], { shine: 3, lit: HAIR.grey });
  // the back of the hair: swept from the brow, over the crown, down the nape in points
  const hair = [[752, 148, 1], [728, 106], [676, 72], [606, 62], [540, 84], [494, 128], [470, 190], [466, 250], [444 + sx * 0.6, 318 + sy * 0.6, 1], [496, 304], [462 + sx, 380 + sy, 1], [530, 328], [540 + sx, 398 + sy, 1], [582, 330], [622 + sx * 0.6, 368 + sy, 1], [632, 304], [668 + sx * 0.5, 318 + sy * 0.3, 1], [658, 270], [676, 222], [700, 186], [730, 170]];
  P.fill(hair, { col: HAIR.base, col2: HAIR.low, grad: [700, 110, 520, 340], hard: 0.45, ink: INK, inkW: 3.4, rim, rimW: 8, rimDir: [-0.5, -0.86] });
  for (const [a, b, c, w] of [[[738, 134], [620, 80], [500, 176], 5], [[728, 158], [616, 142], [492, 262], 6], [[696, 184], [592, 206], [476, 352], 5], [[674, 220], [600, 262], [544, 378], 5], [[660, 236], [640, 290], [622, 348], 3.4], [[560, 240], [506, 280], [452, 310], 4]]) {
    P.line([a, b, c], [1, w, 0], INK, { clip: hair });
    P.line([[a[0] - 10, a[1] - 6], [b[0] - 12, b[1] - 8], [c[0] - 2, c[1] - 22]], [0, w * 2.4, 0], HAIR.lit, { clip: hair });
  }
  P.line([[690, 92], [612, 80], [540, 110], [498, 164]], [0, 13, 10, 0], HAIR.shine, { clip: hair });
  P.line([[660, 130], [592, 140], [536, 190], [514, 250]], [0, 7, 5, 0], HAIR.shine, { clip: hair });
  lock(P, [[738, 128], [704, 84], [640, 54], [566, 62], [508 + sx, 98 + sy], [452 + sx, 128 + sy]], [16, 48, 40, 24, 13, 0], { rim, shine: 6, lit: HAIR.shine, rimDir: [-0.3, -0.95] });
  lock(P, [[712, 118], [650, 36], [574, 34], [534 + sx, 46 + sy]], [8, 22, 13, 0], { rim, shine: 3, lit: HAIR.shine, rimDir: [-0.3, -0.95] });
  const temple = [[746, 156, 1], [720, 170], [690, 206], [668, 244, 1], [692, 236], [662, 280, 1], [690, 268], [668, 312, 1], [696, 286], [706, 246], [716, 214], [738, 188]];
  P.fill(temple, { col: "#c3c9e4", col2: "#6f73a0", grad: [736, 170, 680, 310], hard: 0.45, jag: 22, ink: INK, inkW: 2.2 });
  for (const [a, b, c, w] of [[[738, 160], [696, 198], [674, 272], 5], [[724, 188], [696, 232], [682, 316], 4]]) P.line([a, b, c], [0, w, 0], HAIR.silver);
  for (const [a, b, c] of [[[732, 138], [664, 190], [616, 290]], [[700, 262], [684, 318], [660, 356]]]) P.line([a, b, c], [0, 3, 0], HAIR.grey);
  P.fill(oval(712, 262, 6, 9, 9, 0.4), { col: "#3a2f52", ink: INK, inkW: 2 });
  if (o.gold > 0) P.line([[852, 244], [842, 290], [800, 308]], [0, 7, 0], GOLD.lit, { add: 1, soft: 9, a1: o.gold * 0.8 });
}

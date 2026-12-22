// Breakwater's head: the shaggy rust-red mane, ember eyes, scarred brow and ember cracks over the shared seal head.
import { CX, flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#130a0a";
export const RIM = "#ff7a1e";
export const HOT = [2.4, 0.8, 0.1];
export const RUST = { hi: "#f49a55", lit: "#c5512a", mid: "#963218", shade: "#63180f", deep: "#38100c" };
export const IRON = { hi: "#efe4da", lit: "#b4aaa8", base: "#6c6468", dark: "#2f2a30" };
const PAL = { fur: "#857b7a", dark: "#5a5156", light: "#aa9e99", pale: "#d6c8bc", ink: INK, eye: "#ff3b06", eyeDark: "#520800", eyeHot: [1.9, 0.5, 0.06], nose: "#332c33" };

// grin drops the jaw, frown is how far the inner brow falls
export const FACE = {
  calm: { open: 0.82, grin: 0, glow: 0.8, frown: 2 },
  soft: { open: 1, grin: 0, glow: 0.55, frown: -9 },
  power: { open: 1, grin: 0, glow: 1.8, frown: 14 },
  shout: { open: 1, grin: 1.5, glow: 1.5, frown: 18 },
};

// Scales what the painter does not: ink, rim and soft widths of fills follow a figure drawn small. Lines follow the transform.
export function scaled(P, k, pow = 0.6) {
  const s = k ** pow;
  return {
    fill: (q, o = {}) => P.fill(q, { ...o, inkW: (o.inkW ?? 0) * s, rimW: (o.rimW ?? 4) * s, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, jag: (o.jag ?? 0) * k }),
    line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, soft: (o.soft ?? 0) * k }),
    with: (f, d) => P.with(f, d),
  };
}
// place a drawing made around (ox, oy) at (x, y), k times as big; lines keep a little weight when small
export const at = (x, y, k, ox = 0, oy = 0) => (px, py) => [x + (px - ox) * k, y + (py - oy) * k, k ** 0.7];
export const ring = (x, y, r, sy = 1, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [x + r * Math.cos(a), y + r * sy * Math.sin(a)]; });
// ink, a hot core and an additive halo: every ember seam, on him and on the giant
export function seam(P, q, w, glow, o = {}) {
  if (glow <= 0) return;
  P.line(q, [w * 0.6, w * 2.2, w * 1.6, 0], INK, o);
  P.line(q, [w, w * 5, w * 3.5, 0], [1, 0.32, 0.03], { ...o, add: 1, soft: w * 2.4, a1: 0.3 * glow });
  P.line(q, [w * 0.4, w * 1.15, w * 0.8, 0], HOT, o);
  P.line(q, [0, w * 0.42, w * 0.25, 0], [2.6, 1.9, 0.7], o);
}

// The mane moves with the wind, and `lift` stands it up in the heat of the power. Only what is far from the face moves.
export const mane = (t = 0, wind = 1, lift = 0) => (q) => q.map(([x, y, c]) => {
  const dx = x - CX, dy = y - 205, k = Math.min(1.6, Math.max(0, (Math.hypot(dx, dy) - 120) / 180));
  return [x + k * (wind * 7 * Math.sin(t * 4.2 + y * 0.035) + lift * dx * 0.1), y + k * (wind * 5 * Math.sin(t * 5.3 + x * 0.028) - lift * (dy > 0 ? dy * 0.34 : 34)), c];
});

// ---- the mane ---------------------------------------------------------------------------------------------------------------------
// the outline: heavy clumps that hang and flick outward, longer to the viewer's right where the wind takes them
export const BACK = [[646, 70], [712, 24, 1], [716, 68], [804, 38, 1], [788, 84], [874, 74, 1], [834, 112], [870, 146], [908, 214, 1], [858, 194], [874, 250], [928, 318, 1], [862, 300], [868, 352], [906, 436, 1], [842, 396], [842, 444], [850, 512, 1], [800, 448], [778, 462], [754, 522, 1], [724, 448], [640, 430], [566, 446], [524, 508, 1], [510, 448], [472, 440], [424, 478, 1], [436, 416], [424, 396], [370, 392, 1], [418, 342], [430, 312], [376, 286, 1], [430, 238], [436, 224], [392, 178, 1], [452, 142], [468, 130], [456, 70, 1], [514, 92], [552, 76], [592, 30, 1], [608, 70]];
// root, bend, tip, width
export const UNDER = [
  [[610, 110], [580, 70], [592, 34], 46], [[640, 112], [660, 52], [712, 28], 66], [[680, 116], [722, 58], [800, 40], 58], [[710, 122], [796, 66], [872, 76], 74],
  [[726, 140], [850, 112], [906, 212], 96], [[738, 184], [874, 206], [924, 316], 96], [[744, 232], [868, 300], [902, 432], 100], [[740, 282], [836, 396], [848, 508], 92], [[716, 310], [772, 420], [756, 518], 80],
  [[580, 114], [524, 60], [458, 74], 56], [[562, 130], [452, 104], [394, 178], 84], [[548, 176], [420, 190], [378, 284], 92], [[540, 230], [416, 272], [372, 390], 96], [[546, 286], [442, 362], [426, 474], 94], [[568, 312], [520, 404], [526, 504], 76],
];
const CAP = [[508, 236, 1], [506, 178], [524, 126], [566, 90], [640, 74], [718, 86], [760, 122], [780, 176], [778, 236, 1], [760, 190], [738, 150], [700, 132], [640, 128], [588, 136], [550, 154], [528, 186]];
const FRONT = [
  [[668, 92], [566, 70], [500, 164], 92], [[700, 94], [786, 104], [806, 226], 80],
  [[684, 90], [740, 120], [704, 172], 48], [[712, 92], [650, 98], [618, 200], 80], [[650, 90], [714, 36], [792, 62], 50], [[634, 92], [590, 54], [528, 66], 46],
];
const SIDES = [
  [[532, 138], [466, 212], [464, 350], 60], [[520, 206], [470, 312], [508, 414], 42], [[750, 138], [826, 208], [828, 358], 64], [[762, 204], [816, 308], [772, 420], 44],
];

// one shaggy clump: broad where it grows, ragged and split at the end, no line at the root; the under side in shade
export function lock(P, [r, m, tip, w], cols, o = {}) {
  const { sway = (q) => q, rim = RIM, z = 0, inkW = 2.8, hi = null } = o;
  const dx = tip[0] - r[0], dy = tip[1] - r[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, s = ny >= 0 ? 1 : -1;
  const at = (p, k) => [p[0] + nx * k * w * s, p[1] + ny * k * w * s];
  const on = (u) => [m[0] + (tip[0] - m[0]) * u, m[1] + (tip[1] - m[1]) * u];
  const q = sway([at(r, -0.56), at(m, -0.5), at(on(0.55), -0.26), [...tip, 1], [...at(on(0.52), 0.04), 1], [...at(on(0.86), 0.34), 1], at(on(0.2), 0.36), at(m, 0.44), at(r, 0.56)]);
  const g = sway([r, tip]);
  P.fill(q, { z, col: cols[0], col2: cols[1], grad: [...g[0].slice(0, 2), ...g[1].slice(0, 2)], hard: 0.7, jag: 34, ink: INK, inkW, inkFade: 0.72, tex: 0.3, rim, rimW: 6, rimDir: [0.9, -0.3] });
  P.fill(sway([at(r, 0.2), at(m, 0.08), at(on(0.62), 0.05), [...at(on(0.86), 0.34), 1], at(on(0.2), 0.5), at(m, 0.6), at(r, 0.7)]), { z, clip: q, col: cols[2] });
  // many thin strands with the flow, each its own length, so a clump reads as hair and not as a leaf
  for (const [i, k] of [-0.34, -0.16, 0.02, 0.2, 0.38].entries()) {
    const h = hash(r[0] * 3 + tip[1] + i * 17);
    P.line(sway([at(r, k * 1.1), at(m, k + (h - 0.5) * 0.14), at(on(0.2 + 0.55 * h), k * 0.3)]), [0, 1 + 1.3 * h, 0], i % 2 ? cols[2] : INK, { z, clip: q, a1: 0.75 });
    if (i % 2 === 0) P.line(sway([at(r, k + 0.09), at(m, k + 0.07), at(on(0.1 + 0.4 * h), k * 0.3 + 0.05)]), [0, 2.2, 0], cols[1], { z, clip: q, a1: 0.9 });
  }
  if (hi) P.line(sway([at([(r[0] + m[0]) / 2, (r[1] + m[1]) / 2], -0.3), at(m, -0.34), at(on(0.45), -0.17)]), [0, 7, 0], hi, { z, clip: q });
}

const maneOpts = (o) => ({ sway: mane(o.t, o.wind ?? 1, o.lift ?? (o.expression === "shout" ? 0.8 : o.expression === "power" ? 0.45 : 0)), rim: o.rim ?? RIM });

// behind the head: paint it before sealHead
export function hairBack(P, o = {}) {
  const { sway, rim } = maneOpts(o), q = sway(BACK);
  P.fill(q, { z: -16, col: RUST.shade, col2: RUST.deep, grad: [700, 60, 620, 440], hard: 0.6, jag: 26, ink: INK, inkW: 4, rim, rimW: 11, rimDir: [0.9, -0.3], tex: 0.3 });
  BACK.forEach((p, i) => {
    const n = BACK[(i + 1) % BACK.length];
    for (const u of [0.3, 0.68]) {
      const x = p[0] + (n[0] - p[0]) * u, y = p[1] + (n[1] - p[1]) * u, h = hash(i * 7 + u * 10), dx = x - CX, dy = y - 215, d = Math.hypot(dx, dy) || 1;
      if (y > 420) continue;
      const q = sway([[x - (dx / d) * 16, y - (dy / d) * 16], [x + (dx / d) * 4, y + (dy / d) * 6], [x + (dx / d) * (8 + 18 * h), y + (dy / d) * (8 + 14 * h) + 12 * h]]);
      P.line(q, [11, 7, 0], INK, { z: -16 });
      P.line(q, [7, 4, 0], h > 0.5 ? RUST.mid : RUST.shade, { z: -16 });
    }
  });
  UNDER.forEach((l, i) => lock(P, l, i % 2 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.shade, RUST.mid, RUST.deep], { sway, rim, z: -16, hi: i % 3 === 1 ? RUST.mid : null }));
}
// over the head
export function hair(P, o = {}) {
  const { sway, rim } = maneOpts(o), t = o.t ?? 0;
  SIDES.forEach((l, i) => lock(P, l, i % 2 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.lit, RUST.mid, RUST.shade], { sway, rim, z: 2, hi: i % 2 ? null : RUST.hi }));
  const cap = sway(CAP);
  P.fill(cap, { z: 8, col: RUST.mid, col2: RUST.lit, grad: [640, 140, 640, 80], hard: 0.8, jag: 20, ink: INK, inkW: 3, tex: 0.3, rim, rimW: 6 });
  FRONT.forEach((l, i) => lock(P, l, i % 3 === 2 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.lit, RUST.mid, RUST.shade], { sway, rim, z: 10, hi: i % 3 === 2 ? null : RUST.hi }));
  // a few hairs loose from the mass
  for (const q of [[[716, 60], [770, 14], [846, 22]], [[824, 130], [902, 120], [944, 160]], [[456, 130], [404, 112], [356, 132]], [[850, 440], [900, 470], [944, 458]], [[624, 96], [588, 130], [586, 170]], [[428, 300], [374, 310], [346, 340]]]) {
    const s = sway(q.map(([x, y], i) => [x + i * 3 * Math.sin(t * 6 + x), y + i * 3 * Math.cos(t * 5 + y)]));
    P.line(s, [6, 4, 0], INK, { z: 10 });
    P.line(s, [3, 2, 0], RUST.lit, { z: 10 });
  }
}
// the short beard under the jaw, one ragged mass with strands in it
const BEARD = [[598, 358, 1], [612, 372], [624, 362, 1], [640, 376], [656, 362, 1], [668, 372], [684, 358, 1], [706, 386, 1], [684, 384], [674, 414, 1], [658, 398], [648, 440, 1], [632, 402], [610, 420, 1], [604, 390], [574, 392, 1]];
function beard(P, o) {
  const { sway, rim } = maneOpts(o), q = sway(BEARD);
  P.fill(q, { z: 16, col: RUST.shade, col2: RUST.mid, grad: [640, 372, 650, 420], hard: 0.6, jag: 20, ink: INK, inkW: 2.4, inkFade: 0.4, tex: 0.35, rim, rimW: 4 });
  for (let i = 0; i < 16; i++) { const u = i / 15, x = 592 + 96 * u, k = hash(i + 4); P.line(sway([[x, 362], [x + 6 * (u - 0.5), 384 + 10 * k], [x + 16 * (u - 0.5) + 6, 398 + 28 * k]]), [0, 2.4, 0], i % 3 ? RUST.deep : RUST.lit, { z: 16, clip: q }); }
}

// ---- brow, scar, soot, cracks ----------------------------------------------------------------------------------------------------
const BROW = [[524, 166, 1], [538, 146, 1], [552, 156], [566, 148, 1], [588, 162], [612, 172], [630, 190, 1], [606, 180], [596, 190, 1], [582, 175], [566, 182, 1], [552, 170], [536, 178, 1]];
const fall = (x, frown) => frown * (Math.max(0, x - 550) / 68) - frown * 0.3;
const CRACKS = [[[552, 244], [534, 262], [540, 284], [520, 304], [522, 330]], [[534, 262], [514, 268], [506, 288]], [[540, 284], [558, 300], [556, 322]]];

function face(P, o) {
  const { frown, rim, glow, hot } = o;
  for (const [i, m] of [(p) => p, flip].entries()) {
    const shape = (q) => m(q.map(([x, y, c]) => [x, y + fall(x, frown), c]));
    const b = shape(BROW);
    P.fill(b, { z: 18, col: RUST.mid, col2: RUST.lit, grad: [640, 186, 640, 154], hard: 0.8, jag: 8, ink: INK, inkW: 3.2, rim, rimW: 3 });
    P.line(shape([[540, 160], [566, 166], [600, 178]]), [0, 2.2, 0], RUST.deep, { z: 18, clip: b });
    P.line(shape([[552, 154], [574, 158], [604, 170]]), [0, 2.6, 0], RUST.hi, { z: 18, clip: b });
    // the old break through one brow, an ash-pale seam that runs on into the cheek
    if (i) {
      P.fill(shape([[566, 146, 1], [573, 148, 1], [561, 186, 1], [556, 184, 1]]), { z: 19, clip: b, col: PAL.dark });
      P.line(m([[560, 186], [552, 204], [548, 222]]).map(([x, y]) => [x, y + fall(2 * CX - x, frown) * 0.5]), [0, 2.4, 0], PAL.pale, { z: 16 });
    }
    CRACKS.forEach((q, k) => {
      if (hot) seam(P, m(q), k ? 3.2 : 4.2, glow * 0.8, { z: 15 });
      else if (i === 0) P.line(m(q), [0, k ? 1.6 : 2.6, 0], INK, { z: 15, a1: 0.7 });
    });
  }
  // stone soot wiped across the cheeks
  P.line([[516, 250], [550, 254], [580, 262]], [3, 20, 2], "#2a1f22", { z: 12, a1: 0.45, soft: 4 });
  P.line([[718, 268], [744, 258], [766, 256]], [2, 13, 2], "#2a1f22", { z: 12, a1: 0.4, soft: 4 });
}

// o: t, wind, lift, yaw, pitch, roll, dx, dy, expression (calm | soft | power | shout), glow, rim, open, noBack
export function head(P, o = {}) {
  const e = FACE[o.expression ?? "calm"], glow = o.glow ?? e.glow, open = o.open ?? e.open, rim = o.rim ?? RIM;
  const hot = o.expression === "power" || o.expression === "shout";
  P.with(turn(o), () => {
    if (!o.noBack) hairBack(P, o);
    sealHead(P, { t: o.t ?? 0, pal: PAL, four: false, open, grin: e.grin, glow, brow: hot ? 3 : 0, rim });
    if (e.grin > 1) {
      // the shout: a tongue and the furnace at the back of the throat
      const maw = [[574, 300], [640, 296], [706, 300], [672, 334], [640, 340], [608, 334]];
      P.fill(ring(640, 314, 40, 0.6), { z: 22, clip: maw, col: [1.3, 0.4, 0.05], a1: 0.55, soft: 16 });
      P.fill([[600, 340], [608, 322], [640, 314], [672, 322], [680, 340], [640, 350]], { z: 22, clip: maw, col: "#b23c34", shade: "#6a161c", shadeW: 12, ink: INK, inkW: 2 });
      P.line([[640, 318], [640, 340]], [2.5, 0], "#6a161c", { z: 22, clip: maw });
    }
    beard(P, o);
    face(P, { frown: e.frown, rim, glow, hot });
    hair(P, o);
  });
}
export { CX, turn };

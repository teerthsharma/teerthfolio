// Breakwater's head: the shaggy rust-red mane, ember eyes, scarred brow and ember cracks over the shared seal head.
import { CX, flip, sealHead, turn } from "./seal-head.js";

export const INK = "#130a0a";
export const RIM = "#ff7a1e";
export const HOT = [2.4, 0.8, 0.1];
export const RUST = { hi: "#f49a55", lit: "#c5512a", mid: "#963218", shade: "#63180f", deep: "#38100c" };
export const IRON = { hi: "#efe4da", lit: "#b4aaa8", base: "#6c6468", dark: "#2f2a30" };
const PAL = { fur: "#857b7a", dark: "#5a5156", light: "#aa9e99", pale: "#d6c8bc", ink: INK, eye: "#ff3b06", eyeDark: "#520800", eyeHot: [1.9, 0.5, 0.06], nose: "#332c33" };

// grin drops the jaw, frown is how far the inner brow falls
export const FACE = {
  calm: { open: 0.86, grin: 0, glow: 0.8, frown: 0 },
  soft: { open: 1, grin: 0, glow: 0.55, frown: -9 },
  power: { open: 1, grin: 0, glow: 1.8, frown: 8 },
  shout: { open: 1, grin: 1.5, glow: 1.5, frown: 11 },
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
// windblown to one side and short on the other: an even ring of locks reads as a lion
export const BACK = [[600, 96], [660, 70], [704, 80], [762, 46, 1], [752, 90], [842, 84, 1], [812, 128], [894, 170, 1], [838, 188], [904, 276, 1], [846, 282], [884, 384, 1], [824, 362], [842, 456, 1], [782, 418], [762, 492, 1], [728, 438], [640, 420], [556, 430], [522, 468, 1], [508, 418], [462, 420, 1], [486, 374], [448, 318, 1], [492, 302], [460, 234, 1], [502, 222], [478, 156, 1], [520, 154], [530, 108, 1], [566, 116]];
// root, bend, tips (the longest first), width
export const UNDER = [
  [[612, 116], [590, 70], [[650, 40], [606, 34]], 42], [[650, 108], [724, 48], [[838, 46], [792, 22], [830, 100]], 64],
  [[716, 130], [820, 102], [[942, 162], [884, 90], [906, 204]], 82], [[736, 196], [850, 200], [[948, 322], [960, 246], [900, 330]], 92],
  [[742, 266], [842, 310], [[906, 456], [938, 392], [854, 426]], 84], [[718, 310], [786, 388], [[804, 502], [860, 470], [762, 462]], 70],
  [[600, 112], [524, 108], [[450, 152], [482, 106], [470, 186]], 58], [[548, 172], [470, 202], [[422, 298], [438, 232], [468, 322]], 70],
  [[542, 262], [476, 322], [[438, 420], [412, 366], [488, 408]], 62],
];
// the forelock grows out of the crown's back hair and is swept across the dome
export const FRONT = [
  [[704, 92], [640, 92], [[576, 144], [588, 106], [622, 150]], 46], [[698, 94], [726, 104], [[730, 152], [750, 128]], 24],
];
// outside the eyes and the cheeks
const SIDES = [
  [[546, 134], [478, 164], [[444, 262], [430, 214], [480, 206]], 30], [[728, 120], [820, 160], [[850, 318], [872, 242], [822, 248]], 40],
  [[494, 262], [456, 312], [[462, 392], [432, 344]], 22], [[786, 232], [830, 292], [[820, 392], [862, 344]], 26],
];

// one shaggy clump: broad at the root, bowed through the bend, split into pointed tips of uneven length
export function lock(P, [r, m, tips, w], cols, o = {}) {
  const { sway = (q) => q, rim = RIM, z = 0, inkW = 2.8, hi = null } = o;
  const [end] = tips, dx = end[0] - r[0], dy = end[1] - r[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L], s = n[1] >= 0 ? 1 : -1;
  const at = (p, k) => [p[0] + n[0] * k * w, p[1] + n[1] * k * w], side = (p) => p[0] * n[0] + p[1] * n[1];
  const to = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const T = [...tips].sort((a, b) => side(b) - side(a)), notches = T.slice(1).map((tp, i) => to(to(T[i], tp, 0.5), m, 0.78));
  // ragged edges: two stray points flick out of each side of the clump, never level with each other
  const barbs = (k, us) => us.flatMap((u) => { const c = u < 0.5 ? to(r, m, u * 2) : to(m, end, (u - 0.5) * 1.1), j = 0.8 + 0.5 * Math.abs(Math.sin(r[0] * u + r[1])); return [[...at(c, k * 0.34), 1], [...to(at(c, k * 0.78 * j), end, 0.2), 1]]; });
  const q = sway([at(r, 0.5), ...barbs(1, [0.3, 0.62]), at(m, 0.42), ...T.flatMap((tp, i) => [...(i ? [[...notches[i - 1], 1]] : []), [...tp, 1]]), at(m, -0.42), ...barbs(-1, [0.7, 0.42]), at(r, -0.5)]);
  const g = sway([r, end]);
  // the darker under-layer, swung off the line of the clump over it
  const off = (p, k) => [p[0] + n[0] * k * w * s + (dx / L) * k * w * 0.9, p[1] + n[1] * k * w * s + (dy / L) * k * w * 0.9];
  P.fill(sway([at(r, 0.3 * s), [...at(m, 0.6 * s), 0], [...off(end, 0.62), 1], [...to(m, end, 0.3), 1], [...at(to(m, end, 0.6), -0.5 * s), 1], [...m, 0], at(r, -0.3 * s)]), { z: z - 1, col: cols[2], ink: INK, inkW: inkW * 0.8 });
  P.fill(q, { z, col: cols[0], col2: cols[1], grad: [...g[0].slice(0, 2), ...g[1].slice(0, 2)], hard: 0.7, jag: 30, ink: INK, inkW, inkFade: 0.72, tex: 0.12, rim, rimW: 6, rimDir: [0.9, -0.3] });
  // one hard shadow along the under side, a cut running in from each notch, one gleam: never a grain
  P.fill(sway([at(r, 0.2 * s), at(m, 0.04 * s), [...to(m, end, 0.7), 1], [...end, 1], at(end, 1.4 * s), at(m, 1.5 * s), at(r, s)]), { z, clip: q, col: cols[2] });
  for (const k of notches) P.line(sway([k, to(k, m, 0.55), to(k, r, 0.62)]), [w * 0.09, w * 0.05, 0], INK, { z, clip: q });
  for (const u of [-0.2, 0.16]) P.line(sway([at(to(r, m, 0.4), u), at(m, u * 1.15), to(at(m, u * 0.5), end, 0.7)]), [0, w * 0.06, 0], INK, { z, clip: q });
  if (hi) P.line(sway([at(to(r, m, 0.55), -0.24 * s), at(m, -0.27 * s), at(to(m, end, 0.55), -0.1 * s)]), [0, w * 0.13, 0], hi, { z, clip: q });
}

const maneOpts = (o) => ({ sway: mane(o.t, o.wind ?? 1, o.lift ?? (o.expression === "shout" ? 0.8 : o.expression === "power" ? 0.45 : 0)), rim: o.rim ?? RIM });

// behind the head: paint it before sealHead
export function hairBack(P, o = {}) {
  const { sway, rim } = maneOpts(o), q = sway(BACK);
  P.fill(q, { z: -16, col: RUST.shade, col2: RUST.deep, grad: [700, 60, 620, 440], hard: 0.6, jag: 26, ink: INK, inkW: 4, rim, rimW: 11, rimDir: [0.9, -0.3], tex: 0.3 });
  UNDER.forEach((l, i) => lock(P, l, i % 2 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.shade, RUST.mid, RUST.deep], { sway, rim, z: -16, hi: i % 3 === 1 ? RUST.lit : null }));
}
// over the head
export function hair(P, o = {}) {
  const { sway, rim } = maneOpts(o);
  SIDES.forEach((l, i) => lock(P, l, i % 2 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.lit, RUST.mid, RUST.shade], { sway, rim, z: 2, hi: i < 2 ? RUST.hi : null }));
  FRONT.forEach((l, i) => lock(P, l, [RUST.lit, RUST.mid, RUST.shade], { sway, rim, z: 24, hi: i ? null : RUST.hi }));
}

// ---- brow, scar, soot, cracks ----------------------------------------------------------------------------------------------------
const BROW = [[530, 165, 1], [543, 155], [564, 154], [590, 163], [610, 173], [626, 184, 1], [606, 178], [582, 169], [556, 165], [542, 169]];
const fall = (x, frown) => frown * (Math.max(0, x - 550) / 68) - frown * 0.3;
const CRACKS = [[[552, 244], [534, 262], [540, 284], [520, 304], [522, 330]], [[534, 262], [514, 268], [506, 288]], [[540, 284], [558, 300], [556, 322]]];

function face(P, o) {
  const { frown, rim, glow, hot } = o;
  for (const [i, m] of [(p) => p, flip].entries()) {
    const shape = (q) => m(q.map(([x, y, c]) => [x, y + fall(x, frown), c]));
    const b = shape(BROW);
    P.fill(b, { z: 18, col: RUST.mid, col2: RUST.lit, grad: [640, 180, 640, 150], hard: 0.8, jag: 8, ink: INK, inkW: 2.2, rim, rimW: 3 });
    P.line(shape([[548, 156], [574, 157], [604, 171]]), [0, 2.6, 0], RUST.hi, { z: 18, clip: b });
    // the old break: one ink cut through the brow and the lid, running on into the cheek
    if (i) {
      P.line(m([[566, 140], [561, 162], [563, 176]]), [0, 3.4, 1.2], INK, { z: 19 });
    }
    // the long drooping whiskers
    for (const [y0, x1, y1] of [[263, 476, 250], [272, 462, 284], [282, 474, 320], [290, 512, 348]]) {
      const w = m([[592, y0], [540, (y0 + y1) / 2 - 12], [x1, y1]]);
      P.line(w, [4.6, 3.2, 0], INK, { z: 36 });
      P.line(w, [2.4, 1.6, 0], "#f6eee8", { z: 36 });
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

// the whisker pads spread wide and each eye is opened round about its middle and levelled: a seal's look, not a cat's
export const pads = (x, y) => {
  const dx = x - CX, dy = y - 280, w = Math.max(0, 1 - (dx / 132) ** 2 - (dy / 48) ** 2), s = x < CX ? 1 : -1, ex = x - (CX - 62 * s), ey = y - 198, e = Math.max(0, 1 - (ex / 58) ** 2 - (ey / 44) ** 2);
  return [x + dx * 0.34 * w, y + dy * 0.12 * w + e * (ey * 0.45 - s * ex * 0.22)];
};
// a seal has no neck: hide runs from the cheeks straight into the shoulders, and takes the jaw's line with it
const NAPE = [[516, 236, 1], [498, 320], [478, 396], [470, 444], [540, 466], [640, 476], [740, 466], [810, 444], [802, 396], [782, 320], [764, 236, 1]];
const JOWL = [[511, 318, 1], [532, 346], [562, 366], [600, 380], [640, 386], [680, 380], [718, 366], [748, 346], [769, 318, 1], [786, 390], [794, 436], [640, 466], [486, 436], [494, 390]];
// the open mouth: a seal's two small fangs, never a row of teeth; fire at the back of the throat
export function mouth(P, grin, fire = 0.55, fang = "#f2e6d6", big = 1) {
  const g = grin / 1.5, maw = [[574, 290, 1], [590, 297], [612, 298], [640, 291, 1], [668, 298], [690, 297], [706, 290, 1], [692, 296 + 22 * g], [668, 298 + 32 * g], [640, 298 + 36 * g], [612, 298 + 32 * g], [588, 296 + 22 * g]];
  P.fill(maw, { z: 22, col: "#1a0a0f", ink: INK, inkW: 3.2 });
  P.fill(ring(640, 300 + 18 * g, 44, 0.6), { z: 22, clip: maw, col: [1.6, 0.5, 0.05], a1: fire, soft: 16 });
  P.fill([[608, 340, 1], [614, 318], [640, 312], [666, 318], [672, 340, 1], [640, 352]], { z: 22, clip: maw, col: "#b23c34", shade: "#6a161c", shadeW: 10, ink: INK, inkW: 2 });
  for (const x of [610, 670]) P.fill([[x - 8, 295, 1], [x + 8, 296, 1], [x + (640 - x) * 0.06, 296 + 19 * big * g + 4, 1]], { z: 24, col: fang, ink: INK, inkW: 2 });
}

// o: t, wind, lift, yaw, pitch, roll, dx, dy, expression (calm | soft | power | shout), glow, rim, open, noBack
export function head(P, o = {}) {
  const e = FACE[o.expression ?? "calm"], glow = o.glow ?? e.glow, open = o.open ?? e.open, rim = o.rim ?? RIM;
  const hot = o.expression === "power" || o.expression === "shout";
  P.with(turn(o), () => {
    if (!o.noBack) hairBack(P, o);
    P.fill(NAPE, { z: -15, col: PAL.fur, col2: PAL.dark, grad: [640, 300, 640, 470], hard: 0.6, ink: INK, inkW: 3, rim, rimW: 14, rimDir: [0.85, -0.3], tex: 0.3 });
    P.with(pads, () => {
      sealHead(P, { t: o.t ?? 0, pal: PAL, four: false, open, grin: 0, glow, brow: hot ? 3 : 0, rim });
      if (e.grin) mouth(P, e.grin);
    });
    // the skull's rounded underside is lost in neck fur; one jaw line, fading out at both ends
    P.fill(JOWL, { z: -2, col: PAL.dark, soft: 14, tex: 0.3 });
    P.line([[540, 346], [584, 376], [640, 386], [696, 376], [740, 346]], [0, 3.2, 4.2, 3.2, 0], INK, { a1: 0.85 });
    face(P, { frown: e.frown, rim, glow, hot });
    hair(P, o);
  });
}
export { CX, turn };

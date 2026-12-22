// The Gravewarden: the seal as keeper of the unlanded dead. An original design in black, bone and blood red: a black mane
// streaming to one side, red eyes, a collar of two standing headstones, a long torn coat, and a blade cut from a gravestone.
import { mix } from "../painter.js";
import { FUR, face } from "./gravewarden-face.js";
import { CX, flip, hash, turn } from "./seal-head.js";

export const INK = "#0a0406";
export const RIM = "#ff2430";
export const BONE = { lit: "#eadfc4", base: "#c0ae90", low: "#806e59", dark: "#473a30" };
export const BLOOD = { hot: [2.4, 0.26, 0.16], base: "#b80f1e", low: "#5c0711", dark: "#2a030a" };
const HAIR = { base: "#140b0e", deep: "#070305", mid: "#2b161b", lit: "#4d272d", shine: "#a5645a", glint: "#efd6bb" };
const COAT = { base: "#1d1216", low: "#0b0507", lit: "#3a252b", dark: "#080304", line: "#030102" };
const EXPR = {
  calm: { open: 0.86, tilt: 0, mouth: "calm" },
  power: { open: 0.74, tilt: 20, mouth: "power" },
  shout: { open: 0.9, tilt: 25, mouth: "shout" },
};
const id = (p) => p;
const both2 = [id, flip];

// ---- helpers ---------------------------------------------------------------------------------------------------------------------
// fills keep ink, rim and softness in sheet px, so a part drawn small or large has to scale them with itself
export function placed(P, x, y, s, draw, ang = 0) {
  const c = Math.cos(ang), sn = Math.sin(ang), k = Math.max(0.55, Math.min(2.2, s)), fill = P.fill;
  P.fill = (pts, o = {}) => fill.call(P, pts, { ...o, inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * s });
  try { P.with((px, py) => [x + (px * c - py * sn) * s, y + (px * sn + py * c) * s, s], draw); } finally { P.fill = fill; }
}
// the outline of a tapered limb through its joints
export function limb(joints, widths) {
  const a = [], b = [];
  joints.forEach((p, i) => {
    const q = joints[Math.max(0, i - 1)], r = joints[Math.min(joints.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], L = Math.hypot(dx, dy) || 1, w = widths[i] / 2;
    const corner = i === 0 || i === joints.length - 1 ? 1 : 0;
    a.push([p[0] - (dy / L) * w, p[1] + (dx / L) * w, corner]);
    b.push([p[0] + (dy / L) * w, p[1] - (dx / L) * w, corner]);
  });
  return [...a, ...b.reverse()];
}
const oval = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);

// ---- hair ------------------------------------------------------------------------------------------------------------------------
// one ribbon of mane along a cubic: wide at the root, a needle at the tip, a wave running out along it
function ribbon([r, a, b, e], w, t, i, wind) {
  const N = 10, C = [], L = [], R = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, v = 1 - u;
    const P = (j) => v * v * v * r[j] + 3 * v * v * u * a[j] + 3 * v * u * u * b[j] + u * u * u * e[j];
    const D = (j) => 3 * v * v * (a[j] - r[j]) + 6 * v * u * (b[j] - a[j]) + 3 * u * u * (e[j] - b[j]);
    const dx = D(0), dy = D(1), l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l; // normal points up for a ribbon running right
    const sw = wind * 17 * u ** 1.5 * Math.sin(t * 7 - u * 6 + i * 1.9), h = (w / 2) * (1 - u ** 1.7) * (0.8 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.7)));
    const c = [P(0) + nx * sw, P(1) + ny * sw];
    C.push(c); L.push([c[0] + nx * h, c[1] + ny * h]); R.push([c[0] - nx * h, c[1] - ny * h]);
  }
  return { C, L, R, q: [[...L[0], 1], ...L.slice(1, N), [...C[N], 1], ...R.slice(1, N).reverse(), [...R[0], 1]] };
}
function streamer(P, path, w, i, o) {
  const { t, wind, z = -20, rim = RIM, lit = true } = o, { C, L, q } = ribbon(path, w, t, i, wind);
  P.fill(q, { z, col: HAIR.base, col2: HAIR.deep, grad: [path[0][0], path[0][1], path[3][0], path[3][1]], hard: 0.6, jag: 22, ink: INK, inkW: 3.2, inkV: 0.6, rim, rimW: 5, rimDir: [0.15, 1] });
  if (!lit) return;
  const top = L.map((p, k) => mix2(C[k], p, 0.72));
  P.fill([...C.slice(1, 8).map((p, k) => mix2(p, top[k + 1], 0.1)), ...top.slice(1, 8).reverse()], { z, clip: q, col: HAIR.mid, a1: 0.95 });
  P.fill([...top.slice(2, 6).map((p, k) => mix2(C[k + 2], p, 0.55)), ...top.slice(2, 6).reverse()], { z, clip: q, col: HAIR.lit, wob: 1.6 });
  P.line([mix2(C[2], L[2], 0.55), mix2(C[4], L[4], 0.5), mix2(C[6], L[6], 0.3)], [0, 3.2, 0], HAIR.shine, { z, clip: q });
  P.line([C[1], C[4], C[7], C[9]], [0, 2.4, 1.4, 0], INK, { z, clip: q });
}
// root, two controls, tip, width. The wind comes from the left: the whole mane leaves to the right
const MANE = [
  [[[650, 110], [700, -30], [830, -20], [930, -40]], 80],
  [[[700, 120], [840, 20], [960, 130], [1130, 30]], 128],
  [[[730, 220], [890, 360], [960, 440], [1020, 590]], 76],
  [[[730, 170], [890, 100], [1000, 270], [1240, 180]], 140],
  [[[730, 220], [860, 250], [960, 430], [1200, 380]], 108],
];
const WHIPS = [
  [[[690, 80], [850, 10], [940, 100], [1090, 10]], 22], [[[770, 150], [920, 150], [1080, 240], [1290, 120]], 24],
  [[[760, 260], [900, 330], [1010, 340], [1210, 310]], 18], [[[720, 310], [820, 450], [920, 490], [1080, 550]], 20],
];
export function hairBack(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, O = { t, wind, rim };
  WHIPS.forEach(([p, w], i) => streamer(P, p, w, i + 9, { ...O, z: -26, lit: false }));
  MANE.forEach(([p, w], i) => streamer(P, p, w, i, { ...O, z: -24 + i }));
  // the mass they grow from
  const mass = [[548, 134], [590, 88], [660, 62], [740, 74], [806, 112], [852, 184], [872, 280], [838, 322, 1], [800, 236], [730, 150], [640, 126]];
  P.fill(mass, { z: -18, col: HAIR.base, col2: HAIR.deep, grad: [640, 60, 640, 380], ink: INK, inkW: 3, rim, rimW: 7, rimDir: [-0.8, -0.6] });
  for (let i = 0; i < 9; i++) { const k = hash(i + 7), y = 90 + i * 28; P.line([[560 + 130 * k, y - 20], [700 + 60 * k, y - 8 + 10 * k], [800 + 40 * k, y + 20]], [0, 3.4, 0], i % 3 ? HAIR.mid : HAIR.lit, { z: -18, clip: mass }); }
}
// the streams that cross in front of the right headstone
export function hairOver(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, O = { t, wind, rim, z: 0 };
  streamer(P, [[762, 180], [860, 200], [890, 310], [1050, 290]], 52, 3, O);
  streamer(P, [[752, 130], [880, 90], [930, 210], [1040, 140]], 34, 5, O);
}

// the crown of the mane hugs the skull and is thrown over to leeward in one sweep
const CAP = [[498, 164, 1], [540, 108], [616, 76], [704, 72], [786, 102], [842, 164], [868, 246], [876, 340, 1], [840, 262], [800, 212], [744, 178], [668, 158], [586, 150]];
// root, control, tip, width, shine: the long locks, all combed by the same wind
const LOCKS = [
  [[554, 118], [642, 98], [742, 190], 46, 3.6], [[592, 92], [712, 76], [834, 170], 62, 4.4],
  [[640, 82], [770, 58], [900, 142], 58, 4], [[690, 94], [810, 108], [884, 262], 42, 3],
  [[612, 100], [666, 112], [700, 164], 30, 2.6],
];
function lock(P, root, ctl, tip, w, o = {}) {
  const dx = tip[0] - root[0], dy = tip[1] - root[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L];
  const off = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
  const q = [off(root, w / 2), off(ctl, w * 0.4), [...tip, 1], off(ctl, -w * 0.34), off(root, -w / 2)];
  P.fill(q, { z: o.z, col: HAIR.base, col2: HAIR.mid, grad: [root[0], root[1], tip[0], tip[1]], hard: 0.55, jag: 18, ink: INK, inkW: 2.4, inkFade: 0.4, rim: o.rim, rimW: 3, rimDir: o.rimDir });
  P.line([off(root, w * 0.1), off(ctl, w * 0.06), tip], [0, 1.6, 0], INK, { z: o.z, clip: q });
  P.line([off(mix2(root, ctl, 0.5), -w * 0.2), off(ctl, -w * 0.16), off(mix2(ctl, tip, 0.55), -w * 0.03)], [0, o.shine, 0], HAIR.shine, { z: o.z, clip: q });
}
export function hairFront(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s = (i) => [wind * 6 * Math.sin(t * 7 + i * 1.9), wind * 4 * Math.sin(t * 5 + i)];
  P.fill(CAP, { z: 12, col: HAIR.base, col2: HAIR.deep, grad: [640, 90, 640, 210], ink: INK, inkW: 3, rim, rimW: 6, rimDir: [-0.6, -0.8] });
  LOCKS.forEach(([r, c, tp, w, shine], i) => { const [a, b] = s(i); lock(P, r, [c[0] + a * 0.4, c[1] + b * 0.4], [tp[0] + a, tp[1] + b], w, { z: 16, shine, rim: i === 2 || i === 3 ? rim : undefined, rimDir: [0.7, -0.5] }); });
  // the hard band of light across the crown, broken into teeth
  P.fill([[550, 124, 1], [620, 92], [706, 90], [780, 124], [824, 190, 1], [766, 140], [696, 110], [618, 108]], { z: 16, col: "#6a3a40", clip: CAP, wob: 1.4 });
  for (const [a, b] of [[[620, 96], [650, 108]], [[690, 94], [720, 118]], [[746, 118], [778, 152]]]) P.line([a, mix2(a, b, 0.5), b], [0, 3.6, 0], HAIR.glint, { z: 16, clip: CAP, a1: 0.85 });
  // the crown's lock thrown right over everything, and fine strands to leeward
  const [a, b] = s(3);
  lock(P, [612, 90], [700, 4 + b], [866 + a, 46 + b], 44, { z: 6, shine: 3.4, rim, rimDir: [0.2, 1] });
  for (let i = 0; i < 14; i++) {
    const k = hash(i + 80), l = LOCKS[1 + (i % 3)], [sa, sb] = s(i + 20), from = mix2(l[0], l[1], 0.6 + 0.3 * k), to = [l[2][0] + 14 + 54 * hash(i + 3) + sa, l[2][1] - 20 + 34 * hash(i + 5) + sb];
    P.line([from, [mix(from[0], to[0], 0.55), mix(from[1], to[1], 0.45) - 6 * k], to], [2.4, 1.6, 0], i % 5 ? INK : HAIR.lit, { z: 18 });
  }
}

// ---- headstones ------------------------------------------------------------------------------------------------------------------
// one standing stone, its foot at (0, 0): an arched head or a broken one, with a visible thickness
export function headstone(P, o = {}) {
  const { x = 0, y = 0, w = 120, h = 260, ang = 0, top = "arch", side = 1, glow = 1, t = 0, seed = 0, rim = RIM, tone = 0 } = o;
  const c = tone ? [BONE.low, BONE.dark, "#2a201c", BONE.base] : [BONE.base, BONE.low, BONE.dark, BONE.lit];
  const a = w / 2;
  const q = top === "arch"
    ? [[-a, 40, 1], [-a, -h + w * 0.66, 1], [-a * 0.76, -h + w * 0.6, 1], [-a * 0.76, -h + w * 0.34], [-a * 0.5, -h + w * 0.08], [0, -h - w * 0.02], [a * 0.5, -h + w * 0.08], [a * 0.76, -h + w * 0.34], [a * 0.76, -h + w * 0.6, 1], [a, -h + w * 0.66, 1], [a, 40, 1]]
    : sharp([[-a, 40], [-a, -h * 0.9], [-a * 0.56, -h * 1.02], [-a * 0.24, -h * 0.84], [a * 0.12, -h * 0.93], [a * 0.3, -h * 0.74], [a, -h * 0.8], [a * 0.94, -h * 0.52], [a * 0.6, -h * 0.47], [a, -h * 0.4], [a, 40]]);
  placed(P, x, y, 1, () => {
    const thick = q.map(([px, py, k]) => [px + side * w * 0.17, py - w * 0.05, k]);
    P.fill(thick, { col: c[2], ink: INK, inkW: 4.2, rim, rimW: 7, rimDir: [side, -0.3] });
    P.fill(q, { col: c[0], col2: c[1], grad: [-a, -h * 0.55, a, -h * 0.1], hard: 0.8, jag: 20, ink: INK, inkW: 3.6, tex: 0.65 });
    const on = { clip: q };
    // hard shade down the side away from the light, a bright worn lip on the lit edge
    P.fill(sharp([[a * 0.34, -h - 40], [a + 30, -h - 40], [a + 30, 60], [a * 0.02, 60], [a * 0.3, -h * 0.34], [a * 0.12, -h * 0.5]]), { ...on, col: c[2], a1: 0.62 });
    P.line(q.slice(0, 6).map(([px, py]) => [px + 7, py + 6]), [3, 7, 4, 0], c[3], on);
    // an inner carved frame and the cross
    const cy = -h * 0.67, s = w * 0.2;
    for (const [p0, p1] of [[[0, cy - s * 1.3], [0, cy + s * 1.7]], [[-s, cy - s * 0.3], [s, cy - s * 0.3]]]) {
      P.line([[p0[0] + 4, p0[1] + 4], mix2(p0, p1, 0.5).map((v) => v + 4), [p1[0] + 4, p1[1] + 4]], [8, 10, 8], c[3], on);
      P.line([p0, mix2(p0, p1, 0.5), p1], [8, 11, 8], c[2], on);
    }
    // tally marks: the efforts counted
    for (let row = 0; row < 3; row++) {
      const yy = cy + s * 2.5 + row * w * 0.2;
      for (let g = 0; g < 4; g++) { const xx = -a * 0.6 + g * w * 0.14 + 4 * hash(seed + row * 7 + g); P.line([[xx, yy], [xx - 3, yy + w * 0.13]], [2, 4.2, 2], c[2], on); }
      if (hash(seed + row) > 0.3) P.line([[-a * 0.74, yy + w * 0.11], [a * 0.06, yy + w * 0.01]], [2, 3.4, 2], c[2], on);
    }
    const crack = sharp([[a, -h * 0.62], [a * 0.3, -h * 0.55], [a * 0.46, -h * 0.47], [-a * 0.06, -h * 0.36], [a * 0.14, -h * 0.22]]);
    P.line(crack, [9, 6, 4, 3, 0], INK, on);
    P.line(crack, [3.6, 2.6, 2, 1.2, 0], BLOOD.hot, { ...on, a1: Math.min(1, 0.55 * glow + 0.25 * Math.sin(t * 4 + seed)) });
    for (let i = 0; i < 5; i++) { const xx = -a + w * hash(seed + i + 40), yy = -h * (0.1 + 0.8 * hash(seed + i + 50)); P.fill(oval(xx, yy, 3 + 5 * hash(i + seed), 2 + 3 * hash(i + 3), 7), { ...on, col: c[2], a1: 0.7 }); }
  }, ang);
}

// ---- the face ----------------------------------------------------------------------------------------------------------------------
// the glow that leaves the eyes when the power is up: red flame torn back by the wind
function flare(P, { t, glow, open }) {
  const k = Math.max(0, Math.min(1.1, glow - 1.25));
  if (k <= 0 || open < 0.3) return;
  for (const [i, m] of both2.entries()) {
    const lx = i ? 1.2 : 0.7, w = 6 * Math.sin(t * 9 + i * 2.2), at = (dx, dy, c = 0) => [524 - dx * lx * k, 220 + dy * (0.5 + 0.5 * k), c];
    const q = m([at(-6, -1, 1), at(22, -15), at(52, -17 + w * 0.4), at(82, -40 + w), at(132, -56 - w, 1), at(96, -28), at(124, -22 + w, 1), at(76, -11), at(92, 0 - w * 0.5, 1), at(42, -3), at(4, 9, 1)]);
    P.fill(q, { z: 18, col: "#c00813", add: 1, soft: 9, a1: 0.85, wob: 5 });
    P.fill(q, { z: 18, col: [1.5, 0.08, 0.05], wob: 4 });
    P.line(m([at(2, 2), at(34, -10), at(64, -18 + w * 0.5), at(100, -42)]), [2, 7 * k, 3.5 * k, 0], [3, 1.5, 0.9], { z: 18, wob: 2 });
  }
}
// spread the mane to the width of the dome
const wide = (x, y) => [640 + (x - 640) * 1.14, y];
const low = (x, y) => [640 + (x - 640) * 1.14, y + 22]; // the cap and locks sit on the lowered crown
// the dome runs down a chest of fur into two lapels, so head and body are one outline
export function cowl(P, rim = RIM) {
  const wedge = [[456, 420], [556, 442], [640, 450], [724, 442], [824, 420], [740, 510], [684, 566], [640, 620, 1], [596, 566], [540, 510]];
  P.fill(wedge, { z: 26, col: FUR.lit });
  P.fill([[716, 430], [850, 400], [700, 590], [640, 630], [668, 530]], { z: 26, clip: wedge, col: FUR.shade });
  for (let i = 0; i < 9; i++) { const x = 580 + 120 * hash(i + 61), y = 466 + 90 * hash(i + 67) * (1 - Math.abs(x - 640) / 90); P.line([[x, y], [x + (x - 640) * 0.1, y + 18]], [0, 3, 0], FUR.deep, { z: 26, clip: wedge }); }
  for (const [i, m] of both2.entries()) {
    const q = m([[436, 318, 1], [450, 396], [498, 464], [566, 530], [640, 622, 1], [606, 640], [536, 600], [462, 548], [384, 528], [296, 502, 1], [354, 458], [398, 404], [414, 350]]);
    P.fill(q, { z: 26, col: "#24151b", col2: "#0b0507", grad: [640, 420, 640, 600], hard: 0.7, ink: INK, inkW: 5, rim, rimW: 8, rimDir: [i ? 0.8 : -0.8, -0.6] });
    P.line(m([[440, 334], [456, 398], [503, 462], [570, 527], [634, 608]]), [2, 9, 10, 9, 2], BONE.base, { z: 26, clip: q });
  }
}
// mid: whatever stands between the back of the mane and the face (the headstone collar)
export function head(P, o = {}, mid) {
  const e = EXPR[o.expr ?? "calm"];
  const { t = 0, glow = 1, rim = RIM, open = e.open, look = [0, 0] } = o;
  const T = turn(o);
  const c = Math.cos(o.sweep ?? 0), sn = Math.sin(o.sweep ?? 0), swung = (x, y) => [700 + (x - 700) * c - (y - 130) * sn, 130 + (x - 700) * sn + (y - 130) * c];
  P.with(T, () => P.with(swung, () => P.with(wide, () => hairBack(P, o))));
  mid?.();
  P.with(T, () => {
    if (mid) P.with(swung, () => P.with(wide, () => hairOver(P, o)));
    face(P, { t, rim, open, tilt: e.tilt, mouth: e.mouth, glow, look, pupil: o.pupil, shine: o.shine });
    cowl(P, rim);
    P.with(low, () => hairFront(P, o));
    flare(P, { t, glow, open });
  });
}

// ---- the collar ----
// two headstones, the left one tall and arched, the right one broken
const COLLAR = [
  { x: 408, y: 506, w: 142, h: 318, ang: -0.3, top: "arch", side: -1, seed: 2 },
  { x: 888, y: 512, w: 140, h: 312, ang: 0.34, top: "broken", side: 1, seed: 5 },
];
export function coatBack(P, o = {}) {
  const k = o.collar ?? 1;
  if (k <= 0) return;
  const yoke = [[336, 270, 1], [356, 450], [456, 546], [640, 588], [824, 546], [924, 450], [946, 270, 1], [872, 310, 1], [846, 424], [756, 474], [640, 492], [524, 474], [434, 424], [408, 310, 1]].map(([x, y, c]) => [CX + (x - CX) * k, 506 + (y - 506) * k, c]);
  P.fill(yoke, { col: BONE.low, col2: BONE.dark, grad: [640, 330, 640, 580], hard: 0.6, jag: 18, ink: INK, inkW: 4, rim: o.rim ?? RIM, rimW: 7, rimDir: [0.6, -0.8], tex: 0.6 });
  // tuck 0..1 draws the right stone in behind the head, clear of a blade held out on that side
  for (const s of COLLAR) { const u = s.side > 0 ? o.tuck ?? 0 : 0; headstone(P, { ...s, x: CX + (s.x - CX) * (0.4 + 0.6 * k) - 130 * u, y: s.y + 60 * u, w: s.w * k, h: s.h * k, tone: u > 0.5 ? 1 : 0, t: o.t, glow: o.glow, rim: o.rim ?? RIM }); }
}

// ---- the gauntlets: flippers, not hands ----
// an open flipper, wrist at (0, 0), tip up, about 110 long
export function flipper(P, o = {}) {
  const { rim = RIM } = o;
  const q = [[-22, 6, 1], [-34, -28], [-38, -66], [-28, -100], [-12, -116, 1], [-4, -100, 1], [10, -112, 1], [15, -92, 1], [30, -96, 1], [34, -66], [28, -28], [22, 6, 1]];
  P.fill(q, { col: "#2b1b20", col2: "#100609", grad: [-20, -30, 24, -70], hard: 0.8, ink: INK, inkW: 3.6, rim, rimW: 8, rimDir: [0.8, -0.5] });
  for (const [a, b] of [[[-10, -20], [-16, -104]], [[2, -18], [8, -100]], [[12, -16], [26, -86]]]) P.line([a, mix2(a, b, 0.5), b], [6, 5, 0], BONE.base, { clip: q });
  P.fill([[-25, -2, 1], [0, 8], [25, -2, 1], [27, 14, 1], [0, 24], [-27, 14, 1]], { col: BONE.base, col2: BONE.low, grad: [-10, 0, 10, 20], hard: 0.9, ink: INK, inkW: 3 });
}
// a flipper wrapped round an upright grip at (0, 0): one dark mitt, four knuckle bumps and a thumb. m: the side the arm comes from
export function mitt(P, m = 1, rim = RIM) {
  const at = (x, y, c = 0) => [x * m, y, c];
  const q = [at(40, -26), at(6, -34), at(-22, -30, 1), at(-36, -22), at(-28, -15, 1), at(-40, -7), at(-30, 1, 1), at(-40, 9), at(-30, 17, 1), at(-36, 26), at(-20, 33), at(10, 32), at(40, 24)];
  P.fill(q, { col: "#2b1b20", col2: "#110609", grad: [0, -20, 0, 30], hard: 0.8, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [-m * 0.7, -0.7] });
  for (const y of [-22, -7, 9, 25]) P.line([at(-34, y), at(-18, y - 4), at(-4, y - 2)], [5, 4, 0], BONE.base, { clip: q });
  P.fill([at(30, -28), at(4, -42), at(-18, -38), at(-20, -28), at(2, -24), at(24, -12)], { col: "#3a252c", ink: INK, inkW: 3.6, rim: BONE.base, rimW: 4, rimDir: [0, -1] });
}

// what rises out of the lifted hand: the dead answering, black flames with red hearts
export function wisps(P, x, y, s, t, k = 1) {
  if (k <= 0) return;
  P.fill(oval(x, y - 40 * s, 110 * s, 110 * s), { col: [0.34 * k, 0.008, 0.012], add: 1, soft: 90 * s, wob: 0 });
  for (let i = 0; i < 7; i++) {
    const h = hash(i + 40), a = (t * (0.5 + 0.4 * h) + i / 7) % 1, X = x + (i - 3) * 22 * s + 12 * s * (h - 0.5);
    const H = (90 + 130 * hash(i + 7)) * s * k * (1 - 0.5 * a), W = (17 + 13 * h) * s * (1 - a * 0.5), base = y - a * 90 * s;
    const sw = (j) => 16 * s * Math.sin(t * 5 + i * 2 + j * 2.1);
    const tongue = (w, hh, tip) => [[X, base + 14 * s, 1], [X - w, base - hh * 0.16], [X - w * 0.5 + sw(0), base - hh * 0.45], [X - w * 0.7 + sw(1), base - hh * 0.7], [X + sw(2) * tip, base - hh, 1], [X + w * 0.1 + sw(1), base - hh * 0.66], [X + w * 0.75 + sw(0), base - hh * 0.4], [X + w, base - hh * 0.12]];
    P.fill(tongue(W, H, 1.4), { col: INK, a1: Math.min(1, 1.7 * (1 - a)), rim: "#e0121c", rimW: 4 * s, rimDir: [0, -1], wob: 4 });
    P.fill(tongue(W * 0.5, H * 0.62, 1), { col: BLOOD.hot, col2: BLOOD.low, grad: [X, base, X, base - H * 0.6], hard: 0.4, a1: 1 - a, wob: 4 });
  }
}

// ---- the blade: a gravestone on a grip. grip at (x, y), ang 0 points up, clockwise positive ----------------------------------------
export const bladeAt = (x, y, ang, len, u = 1) => [x + Math.sin(ang) * len * u, y - Math.cos(ang) * len * u];
export function blade(P, o = {}) {
  const { x = 640, y = 600, ang = 0, len = 520, form = 1, t = 0, glow = 1, rim = RIM, haft = 66, specks = true } = o;
  if (form <= 0) return;
  placed(P, x, y, 1, () => {
    const L = len * form, W = len * 0.135 * Math.min(1, 0.4 + form);
    // a narrow neck, a slab widening into a headstone's crown, the cutting edge on the left bitten into hooks
    const slab = [[W * 0.55, -44, 1], [W * 0.55, -L * 0.2, 1], [W, -L * 0.3, 1], [W, -L + W * 1.16, 1], [W * 0.72, -L + W * 1.08, 1], [W * 0.7, -L + W * 0.6], [W * 0.44, -L + W * 0.14], [0, -L], [-W * 0.44, -L + W * 0.14], [-W * 0.72, -L + W * 0.6], [-W * 0.74, -L + W * 1.08, 1], [-W * 1.2, -L + W * 1.14, 1], [-W * 1.16, -L * 0.66, 1], [-W * 0.74, -L * 0.63, 1], [-W * 1.34, -L * 0.54, 1], [-W * 1.2, -L * 0.46], [-W * 1.42, -L * 0.33, 1], [-W * 0.86, -L * 0.34, 1], [-W * 1.24, -L * 0.25, 1], [-W * 0.55, -L * 0.15], [-W * 0.55, -44, 1]];
    P.line([[0, -40], [0, -L * 0.5], [0, -L * 1.02]], [W * 2.8, W * 3.2, 0], "#c10713", { add: 1, soft: W * 1.6, a1: 0.42 * glow, wob: 8 });
    P.fill(slab.map(([px, py, c]) => [px + W * 0.2, py + W * 0.05, c]), { col: BONE.dark, ink: INK, inkW: 4.4, rim, rimW: 6, rimDir: [1, 0] });
    P.fill(slab, { col: BONE.base, col2: BONE.low, grad: [-W, -L * 0.6, W, -L * 0.42], hard: 0.93, jag: 14, ink: INK, inkW: 4, tex: 0.65 });
    const on = { clip: slab };
    P.fill([[W * 0.1, -L * 1.1, 1], [W * 1.4, -L * 1.1, 1], [W * 1.4, 0, 1], [-W * 0.04, 0, 1], [W * 0.2, -L * 0.4, 1], [-W * 0.08, -L * 0.56, 1]], { ...on, col: BONE.dark, a1: 0.66 });
    // the black iron spine, riveted
    const spine = [[W * 0.2, -40, 1], [W * 0.2, -L * 0.2, 1], [W * 0.6, -L * 0.31, 1], [W * 0.62, -L + W * 1.5, 1], [W * 1.3, -L + W * 0.9, 1], [W * 1.3, -30, 1]];
    P.fill(spine, { ...on, col: "#23161a", col2: "#0b0507", grad: [W * 0.2, -L * 0.5, W, -L * 0.5], hard: 0.9, ink: INK, inkW: 3 });
    for (let i = 0; i < 6; i++) { const yy = -L * (0.36 + 0.09 * i); P.fill(oval(W * 0.82, yy, W * 0.085, W * 0.085, 8), { col: BONE.lit, col2: BONE.low, grad: [W * 0.76, yy - 4, W * 0.9, yy + 5], hard: 0.9, ink: INK, inkW: 1.6 }); }
    // the ground edge, pale and sharp, the red temper line inside it
    const edge = [[-W * 0.52, -46], [-W * 0.52, -L * 0.15], [-W * 1.16, -L * 0.27], [-W * 1.2, -L * 0.34], [-W * 1.12, -L * 0.5], [-W * 1.1, -L * 0.66], [-W * 1.1, -L + W * 1.2], [-W * 0.62, -L + W * 0.5], [0, -L + 6]];
    P.line(edge, [6, 12, 16, 18, 15, 15, 13, 9, 3], "#fff4da", on);
    P.line(edge.map(([px, py]) => [px + W * 0.24, py]), [1, 3.4, 4, 3, 1], BLOOD.base, on);
    // the carved cross, lit from inside
    const cy = -L + W * 1.6;
    for (const [a, b] of [[[-W * 0.1, cy - W * 0.75], [-W * 0.1, cy + W * 1.3]], [[-W * 0.6, cy - W * 0.1], [W * 0.4, cy - W * 0.1]]]) {
      P.line([a, mix2(a, b, 0.5), b], [W * 0.24, W * 0.3, W * 0.24], INK, on);
      P.line([a, mix2(a, b, 0.5), b], [W * 0.05, W * 0.14, W * 0.05], BLOOD.hot, { ...on, a1: Math.min(1, 0.5 + 0.4 * glow) });
    }
    for (let i = 0; i < 5; i++) { // tallies down the slab
      const yy = -L * (0.2 + 0.064 * i), s = W * (0.3 + 0.2 * hash(i + 61)), ox = -W * 0.18;
      for (let g = 0; g < 4; g++) P.line([[ox - s * 0.6 + g * s * 0.36 + 2, yy - W * 0.13], [ox - s * 0.6 + g * s * 0.36 - 2, yy + W * 0.13]], [2, 3.8, 2], "#1c0c0c", on);
      if (i % 2) P.line([[ox - s * 0.75, yy + W * 0.08], [ox + s * 0.75, yy - W * 0.08]], [2, 3, 2], "#1c0c0c", on);
    }
    const crack = sharp([[-W * 1.2, -L * 0.6], [-W * 0.45, -L * 0.54], [-W * 0.6, -L * 0.48], [W * 0.1, -L * 0.38], [-W * 0.1, -L * 0.3]]);
    P.line(crack, [6, 4.4, 3, 2, 0], INK, on);
    P.line(crack, [2.6, 2, 1.4, 1, 0], BLOOD.hot, { ...on, a1: 0.7 + 0.3 * Math.sin(t * 6) });
    // a short chain from the pommel
    const dx = Math.sin(ang), dy = Math.cos(ang);
    if (dy > -0.5) for (let i = 0; i < 6; i++) { const sw = 7 * Math.sin(t * 4 - i * 0.7) * (i / 3), q = oval(dx * i * 13 + dy * sw, haft + 28 + dy * i * 13 - dx * sw, i % 2 ? 4 : 7.4, i % 2 ? 7.4 : 8, 9); P.line([...q, q[0]], Array(2).fill(3.6), BONE.low, { ink: INK }); }
    // guard: a bar of bone with hooked ends; wrapped grip; a knuckle pommel
    P.fill([[-W * 1.5, -20, 1], [-W * 1.34, -52], [-W * 0.6, -50], [W * 0.6, -50], [W * 1.34, -52], [W * 1.5, -20, 1], [W * 1.1, -32], [W * 0.4, -30], [-W * 0.4, -30], [-W * 1.1, -32]], { col: BONE.lit, col2: BONE.low, grad: [0, -52, 0, -26], hard: 0.8, ink: INK, inkW: 3.4, rim, rimW: 4, rimDir: [1, 0] });
    P.fill([[-10, -30, 1], [10, -30, 1], [9, haft, 1], [-9, haft, 1]], { col: "#12070a", ink: INK, inkW: 3 });
    for (let i = 0; i < Math.round((haft + 25) / 13); i++) P.line([[-10, -23 + i * 13], [10, -13 + i * 13]], [4, 4], BLOOD.base);
    P.fill([[-15, 62, 1], [0, 58], [15, 62, 1], [18, 76], [8, 82], [13, 94], [0, 90], [-13, 94], [-8, 82], [-18, 76]].map(([px, py, c]) => [px, py + haft - 66, c]), { col: BONE.lit, col2: BONE.low, grad: [-10, haft, 10, haft + 30], hard: 0.9, ink: INK, inkW: 2.6 });
    if (form < 1 && specks) for (let i = 0; i < 40; i++) { // the dead pouring in
      const h = hash(i + 3), a = (t * 1.7 + h) % 1, r = (1 - a) * (1 - form * 0.6) * 340, an = hash(i + 9) * 6.283, ty = -L * hash(i + 21);
      P.line([[Math.cos(an) * r, ty + Math.sin(an) * r], [Math.cos(an + 0.3) * r * 0.55, ty + Math.sin(an + 0.3) * r * 0.55], [Math.cos(an + 0.6) * r * 0.2, ty + Math.sin(an + 0.6) * r * 0.2]], [0, 4 + 7 * h, 0], i % 3 ? INK : BLOOD.hot, { a1: a });
    }
  }, ang);
}

// ---- the whole figure: feet at (640, 700), about 720 px from mane to boots ----------------------------------------------------------
// shoulder, elbow, wrist of each arm, the hands, and where the blade is held
export const POSES = {
  stand: { L: [[540, 246], [500, 326], [500, 400]], R: [[740, 246], [780, 326], [780, 400]], hl: ["down", 2.8], hr: ["down", -2.8] },
  raise: { L: [[540, 246], [458, 270], [392, 180]], R: [[740, 246], [792, 312], [790, 390]], hl: ["palm", -0.3], hr: ["grip"], blade: { x: 792, y: 396, ang: 2.72, len: 320 } },
  plant: { L: [[540, 246], [488, 352], [630, 304]], R: [[740, 246], [806, 376], [652, 352]], hl: ["grip"], hr: ["grip"], blade: { x: 640, y: 338, ang: Math.PI, len: 384 } },
  rest: { L: [[540, 246], [500, 326], [500, 400]], R: [[740, 246], [846, 292], [900, 350]], hl: ["down", 2.8], hr: ["grip"], blade: { x: 902, y: 356, ang: Math.PI - 0.14, len: 350 } },
  carry: { L: [[540, 246], [500, 326], [500, 400]], R: [[740, 246], [790, 304], [738, 268]], hl: ["down", 2.8], hr: ["grip"], blade: { x: 736, y: 264, ang: 0.85, len: 390, behind: true } },
  cut: { L: [[540, 248], [506, 306], [462, 318]], R: [[740, 248], [660, 346], [508, 308]], hl: ["grip"], hr: ["grip"], blade: { x: 474, y: 318, ang: -1.86, len: 420 } },
};
function arm(P, joints, [kind, ang], o) {
  const { rim, t } = o, [s, e, w] = joints, q = limb([s, e, w], [92, 64, 42]);
  P.fill(q, { col: COAT.lit, col2: COAT.base, grad: [s[0], s[1], w[0], w[1] + 30], hard: 0.6, jag: 8, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0.7, -0.7] });
  P.line([mix2(e, s, 0.3), e, mix2(e, w, 0.3)], [0, 3.4, 0], COAT.line, { clip: q });
  // a bone vambrace from elbow to wrist
  const a = mix2(e, w, 0.3), b = mix2(e, w, 0.94), v = limb([a, mix2(a, b, 0.5), b], [44, 43, 37]);
  P.fill(v, { col: BONE.base, col2: BONE.low, grad: [a[0] - 14, a[1], a[0] + 16, a[1] + 8], hard: 0.9, ink: INK, inkW: 2.6 });
  for (const k of [0.3, 0.64]) P.line([mix2(a, b, k - 0.12), mix2(a, b, k + 0.02), mix2(a, b, k + 0.14)], [0, 3, 0], INK, { clip: v });
  if (kind === "palm") wisps(P, w[0] - 6, w[1] - 66, 0.9, t, o.raise ?? 1);
  if (kind === "grip") placed(P, w[0], w[1], 0.78, () => mitt(P, e[0] < w[0] ? -1 : 1, rim), o.grip);
  else placed(P, w[0], w[1], kind === "palm" ? 0.9 : 0.72, () => flipper(P, { rim }), kind === "palm" ? ang : ang * 1.06);
}
const HS = 0.82; // a pup's big head on the full figure
export function figure(P, o = {}) {
  const { x = 640, y = 700, s = 1, pose = "raise", t = 0, rim = RIM, glow = 1, form = 1, wind = 1, bowed = 0 } = o, p = typeof pose === "object" ? pose : POSES[pose] ?? POSES.stand;
  const f = (i, a = 10) => a * wind * Math.sin(t * 3.2 + i * 1.3);
  const held = (B) => blade(P, { ...B, form, t, glow });
  placed(P, x - 640 * s, y - 700 * s, s, () => {
    if (p.blade?.behind) held(p.blade);
    // the cloak leaves to the right with the mane, torn into long points, blood inside
    const tail = [[578, 222, 1], [544, 360], [512, 490], [448 + f(0), 640, 1], [540, 590], [548 + f(1), 696, 1], [604, 586], [652 + f(2), 662, 1], [690, 560], [806 + f(3), 690, 1], [790, 568], [952 + f(4, 16), 648 + f(2), 1], [878, 528], [1090 + f(5, 22), 540 + f(3), 1], [928, 432], [1040 + f(6, 20), 372 + f(4), 1], [872, 340], [788, 274], [704, 222, 1]];
    P.fill(tail, { col: COAT.base, col2: COAT.low, grad: [640, 300, 800, 600], hard: 0.5, jag: 30, ink: INK, inkW: 4, rim, rimW: 9, rimDir: [0.75, -0.65] });
    for (const q of [[[700, 300], [772, 430], [878, 500], [1074 + f(5, 22), 540], [900, 520], [800, 462]], [[668, 340], [722, 480], [800, 580], [806 + f(3), 680], [716, 560]], [[618, 330], [596, 500], [552 + f(1), 682], [540, 560]], [[740, 300], [850, 368], [1026 + f(6, 20), 376], [868, 390]]])
      P.fill(q, { clip: tail, col: BLOOD.base, col2: BLOOD.low, grad: [640, 300, 900, 650], hard: 0.72, jag: 24, ink: INK, inkW: 2.6 });
    for (const q of [[[660, 290], [760, 400], [920, 470]], [[640, 320], [690, 470], [770, 600]], [[610, 300], [570, 470], [500, 600]]]) P.line(q, [0, 6, 0], COAT.line, { clip: tail });
    // the woken ground lights him from below, so dark boots stand off dark earth
    P.fill(oval(640, 668, 250, 80), { col: [0.3 * Math.min(1.4, glow), 0.008, 0.012], add: 1, soft: 80, wob: 0 });
    // the hind flippers: two broad hems, splayed on the ground
    for (const [k, m] of both2.entries()) {
      const q = m([[610, 520, 1], [566, 590], [510, 640], [450 - f(7 + k, 6), 668, 1], [478, 684], [466, 712 + f(8 + k, 3), 1], [508, 700], [520, 728, 1], [550, 704], [586, 712, 1], [608, 674], [646, 600, 1]]);
      P.fill(q, { col: k ? "#190d11" : "#24151b", col2: "#0b0507", grad: [600, 560, 520, 700], hard: 0.6, ink: INK, inkW: 4, rim, rimW: 9, rimDir: [k ? 0.9 : -0.9, -0.3] });
      for (const e of [[462, 672], [480, 706], [526, 718], [576, 706]]) P.line(m([[612, 570], [mix(612, e[0], 0.55), mix(570, e[1], 0.5)], e]), [7, 6, 0], BONE.low, { clip: q });
      P.line(m([[566, 592], [510, 642], [454, 668]]), [2, 6, 2], BONE.base);
    }
    // one heavy coat from the dome's full width down to the hems
    const torso = [[436, 222, 1], [640, 190], [844, 222, 1], [838, 318], [788, 446], [738, 556], [716, 626, 1], [680, 592], [640, 642, 1], [600, 592], [564, 626, 1], [542, 556], [492, 446], [442, 318]];
    P.fill(torso, { col: COAT.base, col2: COAT.low, grad: [600, 260, 700, 500], hard: 0.75, jag: 14, ink: INK, inkW: 4.4, rim, rimW: 9, rimDir: [0.9, -0.3] });
    P.fill([[522, 398, 1], [640, 420], [758, 398, 1], [750, 434, 1], [640, 456], [530, 434, 1]], { col: "#3a1116", ink: INK, inkW: 3.4, rim: BONE.base, rimW: 4, rimDir: [0, -1] });
    for (const m of both2) {
      P.line(m([[566, 420], [584, 500], [592, 560], [586, 612]]), [7, 6, 4, 1], BONE.base);
      for (const [i, q] of [[[540, 320], [556, 440], [578, 540]], [[510, 300], [536, 420], [566, 530]]].entries()) P.line(m(q), [0, 5 - i, 0], COAT.line, { clip: torso });
    }
    headstone(P, { x: 641, y: 456, w: 36, h: 54, seed: 31, t, glow });
    const grip = p.blade?.ang ?? 0;
    arm(P, p.R, p.hr, { rim, t, grip });
    // head and headstone collar
    placed(P, 640 - 640 * HS, 202 - 392 * HS + 30 * bowed, HS, () => head(P, { ...o, x: 0, y: 0, dx: 0, dy: 0 }, () => coatBack(P, { collar: 0.96, ...o })));
    // shoulder plates of bone, small graves standing on the near one
    for (const m of both2) {
      const pad = m([[560, 236, 1], [512, 222], [470, 244], [450, 280], [440, 320, 1], [478, 294], [486, 320, 1], [508, 288], [548, 268]]);
      P.fill(pad, { col: "#54413a", col2: "#1d1214", grad: [490, 240, 510, 300], hard: 0.7, ink: INK, inkW: 3.6, rim: BONE.base, rimW: 5, rimDir: [-0.5, -0.86] });
      P.line(m([[552, 234], [510, 230], [476, 250], [458, 284], [448, 310]]), [2, 8, 8, 5, 1], BONE.lit, { clip: pad });
    }
    headstone(P, { x: 476, y: 246, w: 30, h: 62, ang: -0.45, side: -1, seed: 41, t, glow, tone: 1 });
    if (p.blade && !p.blade.behind) { held(p.blade); if (p.hr[0] === "grip") arm(P, p.R, p.hr, { rim, t, grip }); }
    arm(P, p.L, p.hl, { rim, t, grip, raise: o.raise });
  });
}
// a figure-space point on the sheet, for effects that must sit on a figure
export const onFigure = (o, px, py) => [(o.x ?? 640) + (px - 640) * (o.s ?? 1), (o.y ?? 700) + (py - 700) * (o.s ?? 1)];

export { FUR, turn, CX };

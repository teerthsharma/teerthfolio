// The Gravewarden: the seal as keeper of the unlanded dead. An original design in black, bone and blood red: a black mane
// streaming to one side, red eyes, a collar of two standing headstones, a long torn coat, and a blade cut from a gravestone.
import { mix } from "../painter.js";
import { CX, SKULL, flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#0a0406";
export const RIM = "#ff2430";
export const BONE = { lit: "#eadfc4", base: "#c0ae90", low: "#806e59", dark: "#473a30" };
export const BLOOD = { hot: [2.4, 0.26, 0.16], base: "#b80f1e", low: "#5c0711", dark: "#2a030a" };
export const PAL = { fur: "#7e7878", dark: "#4b4346", light: "#aca3a0", pale: "#dbd2c4", ink: INK, eye: "#ee0a10", eyeDark: "#3a0004", eyeHot: [2.4, 0.3, 0.16], nose: "#2e272a" };
const HAIR = { base: "#140b0e", deep: "#070305", mid: "#2b161b", lit: "#4d272d", shine: "#a5645a", glint: "#efd6bb" };
const COAT = { base: "#1d1216", low: "#0b0507", lit: "#3a252b", dark: "#080304", line: "#030102" };
const EXPR = {
  calm: { open: 0.74, grin: 0, brow: 0, tilt: 0 },
  power: { open: 0.94, grin: 0.55, brow: 3, tilt: 9 },
  shout: { open: 1, grin: 0, brow: 6, tilt: 16 },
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
function limb(joints, widths) {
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
  [[[650, 120], [700, -30], [830, -20], [920, -40]], 80],
  [[[700, 130], [840, 20], [960, 140], [1110, 30]], 128],
  [[[710, 250], [890, 380], [960, 450], [1010, 610]], 80],
  [[[730, 190], [890, 110], [1000, 290], [1220, 190]], 140],
  [[[730, 250], [860, 270], [960, 450], [1180, 390]], 112],
  [[[540, 190], [500, 90], [560, 40], [630, 8]], 58],
];
const WHIPS = [
  [[[690, 80], [850, 10], [940, 100], [1080, 20]], 22], [[[770, 170], [920, 170], [1080, 250], [1270, 130]], 24],
  [[[760, 280], [900, 340], [1010, 340], [1200, 320]], 18], [[[720, 330], [820, 470], [920, 500], [1080, 560]], 20],
];
export function hairBack(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, O = { t, wind, rim };
  WHIPS.forEach(([p, w], i) => streamer(P, p, w, i + 9, { ...O, z: -26, lit: false }));
  MANE.forEach(([p, w], i) => streamer(P, p, w, i, { ...O, z: -24 + i }));
  FLICKS.forEach(([p, w], i) => streamer(P, p, w, i + 13, { ...O, z: -19, wind: wind * 0.5 }));
  // the mass they grow from
  const mass = [[520, 340], [492, 250], [492, 170], [516, 108], [566, 66], [640, 50], [716, 58], [776, 94], [812, 160], [820, 250], [800, 330], [742, 372, 1], [640, 340], [556, 372, 1]];
  P.fill(mass, { z: -18, col: HAIR.base, col2: HAIR.deep, grad: [640, 60, 640, 380], ink: INK, inkW: 3, rim, rimW: 7, rimDir: [-0.8, -0.6] });
  for (let i = 0; i < 9; i++) { const k = hash(i + 7), y = 90 + i * 28; P.line([[560 + 130 * k, y - 20], [700 + 60 * k, y - 8 + 10 * k], [800 + 40 * k, y + 20]], [0, 3.4, 0], i % 3 ? HAIR.mid : HAIR.lit, { z: -18, clip: mass }); }
}
// short locks on the windward side, flattened back and flicking up
const FLICKS = [[[[520, 240], [462, 222], [452, 150], [486, 108]], 44], [[[530, 160], [486, 108], [520, 56], [590, 34]], 46], [[[516, 310], [474, 312], [456, 270], [458, 228]], 30]];
// the streams that cross in front of the right headstone
export function hairOver(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, O = { t, wind, rim, z: 0 };
  streamer(P, [[752, 200], [850, 210], [880, 320], [1040, 300]], 52, 3, O);
  streamer(P, [[748, 148], [870, 100], [920, 220], [1030, 150]], 34, 5, O);
}

const CAP = [[498, 290, 1], [500, 212], [496, 160], [520, 106], [570, 68], [640, 54], [712, 62], [766, 96], [796, 148], [800, 220], [786, 304, 1], [772, 224], [756, 180, 1], [724, 200, 1], [712, 148, 1], [672, 172, 1], [654, 128, 1], [614, 162, 1], [602, 122, 1], [560, 168, 1], [552, 140, 1], [524, 190], [512, 240]];
// root, control, tip, width, shine: the forelocks, all combed by the same wind
const LOCKS = [
  [[548, 112], [496, 168], [522, 292], 52, 3], [[596, 80], [520, 116], [540, 196], 56, 4],
  [[606, 74], [574, 142], [654, 190], 50, 4.4], [[636, 68], [720, 74], [752, 170], 66, 4.6],
  [[668, 70], [790, 90], [830, 204], 62, 4], [[710, 96], [824, 130], [886, 238], 40, 3],
  [[570, 92], [642, 108], [700, 160], 40, 3],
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
  P.fill(CAP, { z: 12, col: HAIR.base, col2: HAIR.deep, grad: [640, 80, 640, 200], ink: INK, inkW: 3, rim, rimW: 6, rimDir: [-0.6, -0.8] });
  LOCKS.forEach(([r, c, tp, w, shine], i) => { const [a, b] = s(i); lock(P, r, [c[0] + a * 0.4, c[1] + b * 0.4], [tp[0] + a, tp[1] + b], w, { z: 16, shine, rim: i === 0 || i === 4 ? rim : undefined, rimDir: i ? [0.7, -0.5] : [-1, -0.2] }); });
  // the hard band of light across the crown, broken into teeth
  P.fill(sharp([[526, 146], [556, 106], [606, 82], [668, 78], [722, 94], [760, 124], [780, 160], [752, 130], [744, 140], [714, 104], [694, 116], [668, 90], [642, 108], [620, 90], [598, 112], [578, 104], [556, 134], [548, 124]]), { z: 16, col: "#6a3a40", clip: CAP, wob: 1.4 });
  for (const [a, b] of [[[572, 108], [546, 138]], [[628, 86], [606, 108]], [[690, 86], [716, 112]], [[742, 118], [768, 150]]]) P.line([a, mix2(a, b, 0.5), b], [0, 3.6, 0], HAIR.glint, { z: 16, clip: CAP, a1: 0.85 });
  // the crown's lock thrown right over everything, and fine strands
  const [a, b] = s(3);
  lock(P, [620, 78], [690, 6 + b], [836 + a, 52 + b], 44, { z: 6, shine: 3.4, rim, rimDir: [0.2, 1] });
  for (let i = 0; i < 26; i++) {
    const k = hash(i + 80), l = LOCKS[i % LOCKS.length], [sa, sb] = s(i + 20), from = mix2(l[0], l[1], 0.6 + 0.3 * k), to = [l[2][0] + 14 + 44 * hash(i + 3) + sa, l[2][1] - 14 + 26 * hash(i + 5) + sb];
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

// ---- the face --------------------------------------------------------------------------------------------------------------------
const IRIS = [[551, 183, 1], [568, 186], [586, 195], [602, 208, 1], [586, 209.5], [571, 205], [559, 196]];
const lidded = (open) => IRIS.map(([x, y, c]) => [x, mix(198 + 3 + (x - 580) * 0.32, y, open), c]);

function shading(P) {
  const on = { clip: SKULL };
  // the mane's shadow lies across brow and eyes, torn like the locks that cast it; the far side of the face falls away
  P.fill([[480, 80], [800, 80], [800, 250], [770, 214, 1], [744, 240, 1], [716, 204, 1], [690, 226], [668, 212], [650, 262, 1], [630, 208], [606, 226, 1], [588, 196], [556, 206, 1], [532, 236, 1], [516, 204], [480, 250]], { ...on, z: 10, col: "#23090f", a1: 0.66 });
  P.fill([[724, 190], [706, 240], [738, 268, 1], [712, 290], [722, 320], [694, 348], [648, 374], [614, 398], [820, 420], [820, 170]], { ...on, z: 6, col: "#2a0a12", a1: 0.66 });
  P.fill([[500, 322], [560, 354], [604, 374], [676, 374], [736, 346], [790, 302], [780, 420], [500, 420]], { ...on, z: 4, col: "#1a060c", a1: 0.62 });
  P.line([[524, 232], [519, 268], [524, 300], [536, 330]], [0, 8, 7, 0], "#f2e3c8", { ...on, z: -2, soft: 1, a1: 0.8 });
  P.line([[770, 244], [770, 280], [760, 310], [744, 338]], [0, 5, 4, 0], RIM, { ...on, z: -2, soft: 1.5, a1: 0.8 });
}
function irises(P, { open, glow }) {
  if (open < 0.3) return;
  for (const m of both2) {
    const eye = m(lidded(open)), x = m([[580, 198]])[0][0], y = 198, cl = { z: 15, clip: eye, wob: 0 };
    P.fill(eye, { z: 15, col: "#ff0c08", a1: 0.3, add: 1, wob: 0 });
    P.line([...oval(x, y, 7.6, 7.8, 14), [x + 7.6, y]], Array(2).fill(1.8), [2.8, 0.7, 0.4], cl);
    // the pupil is a grave cross
    P.fill(oval(x, y, 1.8, 6, 8), { ...cl, col: "#120000" });
    P.fill(oval(x, y - 1.6, 4.4, 1.3, 8), { ...cl, col: "#120000" });
    P.fill(oval(x - 3.8, y - 3.6, 1.8, 1.8, 8), { ...cl, col: [3, 2.7, 2.4] });
    P.fill(oval(x, y + 1, 24, 14), { z: 15, col: [0.4 * glow, 0.012, 0.012], add: 1, soft: 16, wob: 0 });
  }
}
function brows(P, { tilt }) {
  for (const m of both2) {
    const q = [[534, 158 - tilt * 0.6, 1], [566, 155 - tilt * 0.15], [600, 165 + tilt * 0.4], [630, 176 + tilt, 1], [626, 183 + tilt, 1], [612, 179 + tilt * 0.8], [608, 184 + tilt * 0.8, 1], [594, 173 + tilt * 0.55], [582, 176 + tilt * 0.45, 1], [570, 165 + tilt * 0.2], [556, 167, 1], [548, 160 - tilt * 0.3]];
    P.fill(m(q), { z: 20, col: "#241015", col2: "#0d0507", grad: [590, 160, 590, 180], hard: 0.8, ink: INK, inkW: 1.6, wob: 1.2 });
    P.line(m([[548, 157 - tilt * 0.5], [574, 156 - tilt * 0.1], [602, 167 + tilt * 0.45]]), [0, 2.2, 0], HAIR.shine, { z: 20 });
    P.line(m([[628, 168 + tilt], [635, 182 + tilt], [633, 196 + tilt]]), [0, 2.4, 0], INK, { z: 22, a1: tilt / 16 });
  }
}
// the glow that leaves the eyes when the power is up: red flame torn back by the wind
function flare(P, { t, glow, open }) {
  const k = Math.max(0, Math.min(1.1, glow - 1.25));
  if (k <= 0 || open < 0.3) return;
  for (const m of both2) {
    const right = m === flip, lx = right ? 1.3 : 0.7;
    for (const [i, [rise, wide, len]] of [[0, 1, 1], [-20, 0.55, 0.62], [15, 0.42, 0.55]].entries()) {
      const s = 6 * Math.sin(t * 9 + i * 2.2), at = (dx, dy) => [552 - dx * lx * len, 190 + dy + rise * Math.min(1, dx / 60)];
      const q = m([at(-6, 2), at(22, -12 + s * 0.4), at(52, -13 - s), at(78, -36 - s * 0.5), at(122, -44 + s)]);
      P.line(q, [10 * k * wide, 26 * k * wide, 13 * k * wide, 9 * k * wide, 0], "#b0060f", { z: 18, add: 1, soft: 7 * wide, a1: 0.8, wob: 5 });
      P.line(q, [5 * k * wide, 10 * k * wide, 4 * k * wide, 3 * k * wide, 0], [1.9, 0.14, 0.08], { z: 18, wob: 4 });
      if (!i) P.line(q.slice(0, 4), [2 * k, 3.6 * k, 1.6 * k, 0], [3, 1.6, 1], { z: 18, wob: 2 });
    }
  }
}
// the shout: a jaw dropped wide, four long fangs, the tongue
function maw(P) {
  P.fill([[572, 300], [590, 352], [612, 372], [640, 378], [668, 372], [690, 352], [708, 300]], { z: 22, col: PAL.light, col2: PAL.dark, grad: [640, 340, 640, 384], hard: 0.8, jag: 8, ink: INK, inkW: 2.6 });
  const hole = [[564, 283, 1], [586, 296], [614, 298], [640, 291, 1], [666, 298], [694, 296], [716, 283, 1], [704, 322], [682, 350], [640, 364], [598, 350], [576, 322]];
  P.fill(hole, { z: 24, col: "#33040b", col2: "#100204", grad: [640, 350, 640, 296], ink: INK, inkW: 4 });
  const C = { z: 24, clip: hole, wob: 0 };
  P.fill([[596, 360, 1], [606, 336], [628, 328], [640, 336], [652, 328], [674, 336], [686, 360, 1]], { ...C, col: "#b32433", col2: "#5c0b18", grad: [640, 362, 640, 332], hard: 0.6 });
  P.line([[640, 338], [640, 360]], [2.4, 1], "#4a0810", C);
  const tooth = (x, y, w, h) => P.fill([[x - w, y, 1], [x + w, y, 1], [x + w * 0.2, y + h * 0.7], [x, y + h, 1], [x - w * 0.4, y + h * 0.6]], { z: 24, clip: hole, col: BONE.lit, col2: BONE.base, grad: [x, y + h * 0.3, x, y - 4], hard: 0.8, ink: INK, inkW: 1.8, wob: 0 });
  for (const m of [1, -1]) {
    tooth(640 - m * 48, 292, 9, 34); tooth(640 - m * 10, 290, 5, 13); tooth(640 - m * 22, 294, 5.5, 14); tooth(640 - m * 34, 295, 5, 12); tooth(640 - m * 62, 288, 5, 14);
    tooth(640 - m * 36, 356, 7.5, -26); tooth(640 - m * 12, 364, 6, -12); tooth(640 - m * 24, 362, 6, -12);
  }
}
const fang = (P) => P.fill([[668, 294, 1], [678, 293], [684, 291, 1], [679, 309, 1], [672, 301]], { z: 30, col: BONE.lit, ink: INK, inkW: 2 });
function scar(P) { // an old cut under the right eye, stitched
  P.line([[722, 214], [731, 236], [742, 262]], [0, 3.8, 0], "#3a1218", { z: 12 });
  P.line([[723, 216], [731, 236], [741, 260]], [0, 1.4, 0], "#d67a78", { z: 12 });
  for (const [x, y] of [[727, 226], [733, 241], [739, 253]]) P.line([[x - 7, y + 3], [x + 6, y - 3]], [1, 2, 1], "#3a1218", { z: 12 });
}

// mid: whatever stands between the back of the mane and the face (the headstone collar)
export function head(P, o = {}, mid) {
  const e = EXPR[o.expr ?? "calm"];
  const { t = 0, glow = 1, rim = RIM, open = e.open, grin = e.grin, look = [0, 0] } = o;
  const T = turn(o);
  P.with(T, () => hairBack(P, o));
  mid?.();
  P.with(T, () => {
    if (mid) hairOver(P, o);
    sealHead(P, { t, pal: PAL, rim, four: false, open, grin, glow, brow: e.brow, look });
    shading(P);
    scar(P);
    irises(P, { open, glow });
    if (o.expr === "shout") maw(P);
    else if (grin < 0.1) fang(P);
    hairFront(P, o);
    brows(P, e);
    flare(P, { t, glow, open });
  });
}

// ---- the coat --------------------------------------------------------------------------------------------------------------------
const BODY = [[176, 790, 1], [196, 668], [232, 580], [318, 512], [430, 456], [500, 424, 1], [640, 446], [780, 424, 1], [856, 454], [966, 508], [1044, 580], [1084, 670], [1108, 790, 1]];
// the collar is two headstones, the left one tall and arched, the right one broken
const COLLAR = [
  { x: 438, y: 486, w: 142, h: 318, ang: -0.25, top: "arch", side: -1, seed: 2 },
  { x: 852, y: 492, w: 140, h: 312, ang: 0.3, top: "broken", side: 1, seed: 5 },
];
export function coatBack(P, o = {}) {
  P.fill([[432, 420, 1], [500, 380], [640, 370], [780, 384], [848, 424, 1], [800, 500], [480, 500]], { col: COAT.low, ink: INK, inkW: 3 });
  const k = o.collar ?? 1;
  for (const s of COLLAR) headstone(P, { ...s, x: CX + (s.x - CX) * (0.4 + 0.6 * k), w: s.w * k, h: s.h * k, t: o.t, glow: o.glow, rim: o.rim ?? RIM });
}
export function coat(P, o = {}) {
  const { t = 0, rim = RIM } = o, w = (i) => 2 * Math.sin(t * 2.2 + i);
  P.fill(BODY, { col: COAT.base, col2: COAT.low, grad: [640, 470, 640, 730], ink: INK, inkW: 4, inkV: 0.5, tex: 0.28, rim: BONE.base, rimW: 6, rimDir: [-0.5, -0.86] });
  P.fill(BODY, { col: COAT.base, a1: 0, rim, rimW: 11, rimDir: [0.9, -0.42] });
  const C = { clip: BODY };
  for (const m of both2) {
    const lit = m === id ? COAT.lit : "#2a1a1f";
    P.fill(m([[330, 520, 1], [424, 474], [482, 454], [460, 478], [396, 512], [362, 560], [360, 524]]), { ...C, col: lit });
    P.fill(m([[232, 604, 1], [286, 566], [344, 580], [372, 640], [316, 610], [270, 618], [220, 668]]), { ...C, col: lit });
    for (const q of [[[384, 500], [398, 580], [388, 660], [400, 790], [346, 790], [368, 640], [360, 540]], [[240, 630], [300, 612], [346, 660], [360, 790], [330, 790], [310, 680]], [[450, 470], [474, 540], [458, 640], [430, 560]]]) P.fill(m(q), { ...C, col: COAT.dark });
    for (const [i, q] of [[[368, 488], [396, 568], [386, 680], [398, 790]], [[232, 634], [302, 612], [344, 668], [352, 790]], [[296, 540], [340, 528], [374, 560]], [[212, 700], [262, 690], [300, 730]]].entries()) P.line(m(q.map(([x, y]) => [x + w(i), y])), [0, 4.6, 3.2, 0], COAT.line, C);
    P.line(m([[336, 514], [430, 466], [496, 436]]), [0, 3.4, 0], BONE.low, C);
  }
  // the high black throat, bound in bone rings
  const neck = [[548, 372, 1], [640, 396], [732, 372, 1], [752, 448], [744, 790, 1], [536, 790, 1], [528, 448]];
  P.fill(neck, { col: "#10070a", ink: INK, inkW: 2.6 });
  for (const [i, y] of [414, 436, 458].entries()) P.line([[556 - i * 4, y - 14], [640, y + 8], [724 + i * 4, y - 14]], [1, 5, 1], i % 2 ? BONE.dark : BONE.low, { clip: neck });
  // lapels lined in blood, edged in bone thread
  for (const [s, m] of both2.entries()) {
    const lap = m([[496, 408, 1], [540, 446], [588, 512], [618, 604, 1], [604, 790, 1], [488, 790, 1], [496, 650], [508, 566, 1], [458, 562, 1], [478, 520, 1], [456, 452]]);
    P.fill(lap, { col: s ? "#24141a" : COAT.lit, col2: COAT.base, grad: [640, 440, 640, 700], ink: INK, inkW: 3.4, tex: 0.25, rim, rimW: 5, rimDir: [s ? 0.9 : -0.9, -0.3] });
    P.fill(m([[532, 438], [588, 512], [618, 604], [604, 790], [566, 790], [582, 608], [550, 520], [510, 450]]), { col: BLOOD.base, col2: BLOOD.dark, grad: [640, 460, 640, 720], hard: 0.6, jag: 14, clip: lap });
    P.line(m([[498, 412], [540, 448], [588, 514], [617, 604], [604, 788]]), [2, 4.6, 5, 4, 3], BONE.base);
    P.line(m([[458, 560], [508, 566], [496, 652], [489, 788]]), [2.6, 2.8, 2.2, 1.4], BONE.low);
    P.line(m([[520, 470], [552, 540], [560, 650], [548, 760]]), [0, 3.6, 2.8, 0], COAT.line, { clip: lap });
    // two toggles of knuckle bone
    for (const y of [628, 696]) {
      P.fill(m([[554, y - 8], [566, y - 3], [590, y - 5], [604, y - 13], [613, y - 4], [606, y + 1], [612, y + 7], [602, y + 11], [588, y + 5], [566, y + 7], [557, y + 11], [550, y + 2]]), { col: BONE.lit, col2: BONE.base, grad: [580, y - 6, 580, y + 8], hard: 0.9, ink: INK, inkW: 2.4, wob: 0.4 });
    }
  }
  // the cord and its shard of headstone
  P.line([[566, 430], [604, 520], [640, 568], [678, 520], [714, 430]], [3.4, 3.4, 3.4, 3.4, 3.4], BONE.low, { ink: INK });
  P.fill(oval(641, 610, 44, 66), { col: [0.34, 0.01, 0.015], add: 1, soft: 30, wob: 0 });
  headstone(P, { x: 641, y: 660, w: 54, h: 104, side: 1, seed: 11, glow: 1.5, t });
}
// small graves stand on the near shoulder, on a plate of bone
export function mantle(P, o = {}) {
  const { t = 0, glow = 1 } = o;
  headstone(P, { x: 274, y: 584, w: 52, h: 96, ang: -0.45, side: -1, seed: 21, t, glow, tone: 1 });
  headstone(P, { x: 344, y: 550, w: 60, h: 116, ang: -0.14, top: "broken", side: -1, seed: 25, t, glow, tone: 1 });
  const guard = [[214, 668, 1], [228, 594], [286, 540], [372, 520], [452, 500], [506, 462, 1], [492, 512], [446, 556], [400, 574, 1], [414, 600, 1], [352, 608], [316, 640, 1], [322, 662, 1], [266, 660]];
  P.fill(guard.map(([x, y, c]) => [x + 6, y + 18, c]), { col: "#030001", a1: 0.7, soft: 9 });
  P.fill(guard, { col: "#4a3a34", col2: "#1c1214", grad: [330, 540, 370, 630], hard: 0.8, jag: 12, ink: INK, inkW: 4.2, tex: 0.5, rim: BONE.base, rimW: 6, rimDir: [-0.55, -0.83] });
  P.line([[232, 640], [256, 594], [306, 560], [384, 542], [456, 518], [492, 484]], [2, 8, 8, 6, 5, 1], BONE.base, { clip: guard });
  P.line([[240, 654], [268, 614], [316, 584], [390, 564], [448, 540]], [0, 3.4, 3.4, 2.2, 0], INK, { clip: guard });
  for (const [x, y] of [[268, 628], [332, 594], [404, 564]]) P.fill(oval(x, y, 8, 8, 8), { col: BONE.lit, col2: BONE.low, grad: [x - 4, y - 4, x + 5, y + 5], hard: 0.9, ink: INK, inkW: 2.2 });
}

// ---- the hand: wrist at (0, 0), fingers up, about 230 px long; thumb to the left ---------------------------------------------------
const FINGERS = [
  [[[38, -58], [86, -96], [98, -142], [66, -150]], [30, 25, 19, 3]],
  [[[18, -74], [56, -138], [58, -190], [22, -184]], [36, 30, 23, 3]],
  [[[-14, -80], [-4, -158], [-12, -214], [-44, -200]], [39, 32, 25, 3]],
  [[[-44, -68], [-74, -132], [-90, -184], [-108, -156]], [37, 31, 23, 3]],
];
const THUMB = [[[-34, -14], [-92, -30], [-132, -66], [-118, -104]], [50, 36, 25, 3]];
const PALM = [[-34, 24, 1], [-52, -10], [-64, -44], [-56, -74], [-30, -86], [10, -88], [44, -74], [58, -52], [52, -20], [34, 24, 1]];
// a black glove with the finger bones worn outside it
export function hand(P, o = {}) {
  const { rim = RIM, curl = 0 } = o; // curl 0 spread .. 1 closed
  const st = { col: "#2b1b20", col2: "#110709", hard: 0.8, jag: 6, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0.8, -0.5] };
  const bone = { col: BONE.lit, col2: BONE.base, hard: 0.75, ink: INK, inkW: 2.4, shade: BONE.low, shadeW: 8 };
  const digit = ([j, w]) => {
    const pts = j.map(([x, y], i) => [mix(x, j[0][0] * 0.4, (curl * i) / 3), mix(y, j[0][1] - 14 * i, (curl * i) / 2.2)]); // curl closes the hand
    P.fill(limb(pts, w), { ...st, grad: [pts[0][0], pts[0][1] + 10, pts[3][0], pts[3][1]] });
    for (const k of [0, 1]) {
      const a = mix2(pts[k], pts[k + 1], 0.14), b = mix2(pts[k], pts[k + 1], 0.86), m = mix2(a, b, 0.5), wk = (w[k] + w[k + 1]) * 0.5;
      P.fill(limb([a, mix2(a, m, 0.6), m, mix2(m, b, 0.4), b], [wk * 0.78, wk * 0.46, wk * 0.4, wk * 0.48, wk * 0.72]), { ...bone, grad: [a[0] - 8, a[1], b[0] + 8, b[1]], wob: 0.4 });
    }
    const tip = pts[3], pre = pts[2];
    P.fill(limb([mix2(pre, tip, 0.24), mix2(pre, tip, 0.7), mix2(pre, tip, 1.2)], [w[2] * 0.8, w[2] * 0.52, 1]), { ...bone, grad: [pre[0], pre[1], tip[0], tip[1]] });
  };
  FINGERS.forEach(digit);
  digit(THUMB);
  P.fill(PALM, { ...st, grad: [-20, -80, 10, 20] });
  const C = { clip: PALM };
  P.fill(oval(-4, -60, 46, 24), { ...C, col: BLOOD.base, a1: 0.75, soft: 22 });
  for (const q of [[[-58, -52], [-32, -30], [4, -28], [44, -48]], [[-6, 16], [-26, -10], [-50, -30], [-64, -38]], [[-40, -72], [-6, -80], [30, -70]]]) P.line(q, [0, 3.4, 2.2, 0], INK, C);
  for (const x of [-42, -12, 18, 40]) P.fill(oval(x, -76 + Math.abs(x) * 0.12, 11, 8, 8), { ...bone, grad: [x, -84, x, -68] });
  // the coat's cuff, banded in bone
  P.fill([[-46, 6, 1], [0, 16], [48, 6, 1], [58, 66, 1], [20, 56], [0, 76, 1], [-18, 58], [-58, 68, 1]], { col: COAT.lit, col2: COAT.base, grad: [-30, 10, 30, 60], hard: 0.9, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0.8, -0.3] });
  P.line([[-46, 10], [0, 21], [48, 10]], [4, 7, 4], BONE.base, { ink: INK });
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
  const { x = 640, y = 600, ang = 0, len = 520, form = 1, t = 0, glow = 1, rim = RIM } = o;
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
    for (let i = 0; i < 6; i++) { const sw = 7 * Math.sin(t * 4 - i * 0.7) * (i / 3), q = oval(dx * i * 13 + dy * sw, 94 + dy * i * 13 - dx * sw, i % 2 ? 4 : 7.4, i % 2 ? 7.4 : 8, 9); P.line([...q, q[0]], Array(2).fill(3.6), BONE.low, { ink: INK }); }
    // guard: a bar of bone with hooked ends; wrapped grip; a knuckle pommel
    P.fill([[-W * 1.5, -20, 1], [-W * 1.34, -52], [-W * 0.6, -50], [W * 0.6, -50], [W * 1.34, -52], [W * 1.5, -20, 1], [W * 1.1, -32], [W * 0.4, -30], [-W * 0.4, -30], [-W * 1.1, -32]], { col: BONE.lit, col2: BONE.low, grad: [0, -52, 0, -26], hard: 0.8, ink: INK, inkW: 3.4, rim, rimW: 4, rimDir: [1, 0] });
    P.fill([[-10, -30, 1], [10, -30, 1], [9, 66, 1], [-9, 66, 1]], { col: "#12070a", ink: INK, inkW: 3 });
    for (let i = 0; i < 7; i++) P.line([[-10, -23 + i * 13], [10, -13 + i * 13]], [4, 4], BLOOD.base);
    P.fill([[-15, 62, 1], [0, 58], [15, 62, 1], [18, 76], [8, 82], [13, 94], [0, 90], [-13, 94], [-8, 82], [-18, 76]], { col: BONE.lit, col2: BONE.low, grad: [-10, 62, 10, 94], hard: 0.9, ink: INK, inkW: 2.6 });
    if (form < 1) for (let i = 0; i < 40; i++) { // the dead pouring in
      const h = hash(i + 3), a = (t * 1.7 + h) % 1, r = (1 - a) * (1 - form * 0.6) * 340, an = hash(i + 9) * 6.283, ty = -L * hash(i + 21);
      P.line([[Math.cos(an) * r, ty + Math.sin(an) * r], [Math.cos(an + 0.3) * r * 0.55, ty + Math.sin(an + 0.3) * r * 0.55], [Math.cos(an + 0.6) * r * 0.2, ty + Math.sin(an + 0.6) * r * 0.2]], [0, 4 + 7 * h, 0], i % 3 ? INK : BLOOD.hot, { a1: a });
    }
  }, ang);
}

// ---- the bust, and the lifting hand ------------------------------------------------------------------------------------------------
// raise 0..1: the hand comes up from below right, palm up
export function gesture(P, o = {}) {
  const { t = 0, raise = 1, rim = RIM } = o;
  if (raise <= 0) return;
  const up = (1 - raise) * 320, x = 962, y = 622 + up;
  wisps(P, x - 30, y - 92, 1.15, t, raise);
  const arm = [[1190, 800 + up * 0.5, 1], [1052, 770 + up * 0.7], [978, 650 + up]];
  const q = limb(arm, [200, 140, 84]);
  P.fill(q, { col: COAT.lit, col2: COAT.low, grad: [978, 640 + up, 1140, 790], hard: 0.6, jag: 16, ink: INK, inkW: 3.8, rim, rimW: 9, rimDir: [0.5, -0.86] });
  for (const k of [0.45, 0.62]) P.line([mix2(arm[1], arm[2], k), mix2(arm[1], arm[0], 0.1), [arm[1][0] + 70, arm[1][1] - 10 - k * 40]], [0, 4.6, 0], COAT.line, { clip: q });
  placed(P, x, y, 1.12, () => hand(P, { rim, curl: (1 - raise) * 0.7 }), -0.22);
}
export function bust(P, o = {}) {
  const t = o.t ?? 0, breathe = 1.4 * Math.sin(t * 2.1);
  head(P, { ...o, dy: (o.dy ?? 0) + breathe }, () => coatBack(P, o));
  coat(P, o);
  mantle(P, o);
  if (o.raise > 0) gesture(P, o);
}

// ---- the whole figure: feet at (640, 700), about 720 px from mane to boots ----------------------------------------------------------
// shoulder, elbow, wrist of each arm, the hands, and where the blade is held
export const POSES = {
  stand: { L: [[568, 236], [528, 320], [516, 400]], R: [[712, 236], [752, 320], [764, 400]], hl: ["down", 2.8], hr: ["down", -2.8] },
  raise: { L: [[568, 236], [458, 270], [392, 180]], R: [[712, 236], [776, 312], [790, 390]], hl: ["palm", -0.3], hr: ["grip"], blade: { x: 792, y: 396, ang: 2.72, len: 320 } },
  plant: { L: [[568, 236], [502, 306], [634, 298]], R: [[712, 236], [778, 344], [646, 350]], hl: ["grip"], hr: ["grip"], blade: { x: 640, y: 338, ang: Math.PI, len: 384 } },
  carry: { L: [[568, 236], [528, 320], [516, 400]], R: [[712, 236], [790, 304], [738, 268]], hl: ["down", 2.8], hr: ["grip"], blade: { x: 736, y: 264, ang: 0.85, len: 390, behind: true } },
  cut: { L: [[568, 238], [506, 306], [462, 318]], R: [[712, 238], [650, 336], [508, 308]], hl: ["grip"], hr: ["grip"], blade: { x: 474, y: 318, ang: -1.86, len: 420 } },
};
function arm(P, joints, [kind, ang], o) {
  const { rim, t } = o, [s, e, w] = joints, q = limb([s, e, w], [64, 46, 32]);
  P.fill(q, { col: COAT.lit, col2: COAT.base, grad: [s[0], s[1], w[0], w[1] + 30], hard: 0.6, jag: 8, ink: INK, inkW: 3.4, rim, rimW: 6, rimDir: [0.7, -0.7] });
  P.line([mix2(e, s, 0.3), e, mix2(e, w, 0.3)], [0, 3.4, 0], COAT.line, { clip: q });
  // a bone vambrace from elbow to wrist
  const a = mix2(e, w, 0.3), b = mix2(e, w, 0.94), v = limb([a, mix2(a, b, 0.5), b], [36, 34, 30]);
  P.fill(v, { col: BONE.base, col2: BONE.low, grad: [a[0] - 14, a[1], a[0] + 16, a[1] + 8], hard: 0.9, ink: INK, inkW: 2.6 });
  for (const k of [0.3, 0.64]) P.line([mix2(a, b, k - 0.12), mix2(a, b, k + 0.02), mix2(a, b, k + 0.14)], [0, 3, 0], INK, { clip: v });
  if (kind === "palm") wisps(P, w[0] - 6, w[1] - 66, 0.9, t, o.raise ?? 1);
  if (kind === "grip") {
    placed(P, w[0], w[1], 1, () => {
      const side = e[0] < w[0] ? 1 : -1; // the knuckles show on the far side from the forearm
      P.fill(oval(0, 1, 20, 19, 10), { col: "#2b1b20", col2: "#0e0507", grad: [-10, -10, 14, 14], hard: 0.9, ink: INK, inkW: 3.4, rim: o.rim, rimW: 4, rimDir: [0.8, -0.6] });
      for (const k of [-12, -3, 6, 15]) P.fill([[side * 3, k - 2], [side * 11, k - 5], [side * 22, k - 2], [side * 20, k + 4], [side * 9, k + 3]], { col: BONE.lit, col2: BONE.base, grad: [0, k - 4, 0, k + 4], hard: 0.6, ink: INK, inkW: 2, wob: 0.3 });
      P.line([[-side * 17, -8], [-side * 4, -4], [side * 7, -12]], [8, 9, 3], BONE.base, { ink: INK });
    }, o.grip);
  } else placed(P, w[0], w[1], kind === "palm" ? 0.5 : 0.37, () => hand(P, { rim, curl: kind === "down" ? 0.35 : 0 }), ang);
}
const HS = 0.55; // the mascot's head on the full figure
export function figure(P, o = {}) {
  const { x = 640, y = 700, s = 1, pose = "raise", t = 0, rim = RIM, glow = 1, form = 1, wind = 1 } = o, p = POSES[pose] ?? POSES.stand;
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
    // legs, wide set, in tall boots with bone greaves
    for (const [j, w, k] of [[[[610, 360], [572, 500], [548, 646]], [74, 54, 34], 0], [[[668, 360], [714, 494], [728, 650]], [68, 50, 32], 1]]) {
      const q = limb(j, w), [fx, fy] = j[2], d = k ? 1 : -1;
      P.fill(q, { col: k ? "#140a0d" : "#22141a", ink: INK, inkW: 3.2, rim, rimW: 4, rimDir: [1, -0.2] });
      const boot = [[fx - 24, fy - 90, 1], [fx, fy - 78], [fx + 24, fy - 90, 1], [fx + 18, fy - 6], [fx + d * 42, fy + 28], [fx + d * 48, fy + 50, 1], [fx - 18, fy + 52, 1], [fx - 22, fy + 8]];
      P.fill(boot, { col: "#2e1d22", col2: "#0d0507", grad: [fx - 14, fy - 40, fx + 16, fy + 20], hard: 0.9, ink: INK, inkW: 3.4, rim, rimW: 5, rimDir: [1, -0.3] });
      const greave = sharp([[fx - 16, fy - 76], [fx, fy - 94], [fx + 16, fy - 76], [fx + 11, fy - 6], [fx, fy + 16], [fx - 11, fy - 6]]);
      P.fill(greave, { col: BONE.base, col2: BONE.low, grad: [fx - 8, fy - 40, fx + 10, fy - 30], hard: 0.94, ink: INK, inkW: 2.6 });
      for (const yy of [-58, -32]) P.line([[fx - 16, fy + yy - 4], [fx, fy + yy + 6], [fx + 16, fy + yy - 4]], [2, 3.6, 2], INK, { clip: greave });
    }
    // torso, under a cage of bone
    const torso = [[552, 210, 1], [640, 190], [730, 210, 1], [716, 286], [692, 344], [706, 380, 1], [640, 394], [576, 380, 1], [590, 344], [566, 286]];
    P.fill(torso, { col: COAT.base, col2: COAT.low, grad: [590, 230, 700, 330], hard: 0.8, jag: 8, ink: INK, inkW: 3.6, rim, rimW: 6, rimDir: [0.9, -0.3] });
    for (const [i, yy] of [236, 270, 302].entries()) for (const m of both2) {
      const k = 1 - i * 0.13, rib = m(sharp([[634, yy + 8], [634 - 26 * k, yy - 6], [634 - 62 * k, yy - 2], [634 - 66 * k, yy + 20], [634 - 52 * k, yy + 8], [634 - 28 * k, yy + 7], [634, yy + 22]]));
      P.fill(rib, { col: BONE.lit, col2: BONE.low, grad: [640, yy - 4, 640, yy + 22], hard: 0.6, ink: INK, inkW: 2.4, wob: 0.4 });
    }
    P.line([[640, 224], [640, 280], [640, 336]], [11, 9, 6], BONE.base, { ink: INK });
    P.fill([[574, 338, 1], [640, 352], [708, 338, 1], [706, 364, 1], [640, 380], [576, 364, 1]], { col: "#2c1a1e", ink: INK, inkW: 3 });
    // the front of the long coat, parting over the legs
    for (const [i, q] of [[0, [[576, 372, 1], [628, 386], [604, 480], [562 + f(7), 606, 1], [540, 544], [482 + f(8), 586, 1], [528, 480]]], [1, [[708, 372, 1], [652, 388], [686, 494], [750 + f(9), 596, 1], [764, 530], [838 + f(10), 552, 1], [752, 448]]]]) {
      P.fill(q, { col: COAT.base, col2: COAT.low, grad: [640, 380, 640, 560], ink: INK, inkW: 3.4, rim, rimW: 5, rimDir: [i ? 0.9 : -0.9, -0.3] });
      P.line([q[1], q[2], q[3]].map((v) => [v[0], v[1]]), [5, 4, 1], BONE.base);
      P.line([q[0], mix2(q[0], q[3], 0.5), q[3]].map((v) => [v[0], v[1]]), [0, 3, 0], COAT.line, { clip: q });
    }
    headstone(P, { x: 641, y: 392, w: 34, h: 52, seed: 31, t, glow });
    const grip = p.blade?.ang ?? 0;
    arm(P, p.R, p.hr, { rim, t, grip });
    // head and headstone collar
    placed(P, 640 - 640 * HS, 202 - 392 * HS, HS, () => head(P, { ...o, x: 0, y: 0, dx: 0, dy: 0 }, () => coatBack(P, { collar: 1.16, ...o })));
    placed(P, 640 - 640 * 0.34, 214 - 440 * 0.34, 0.34, () => {
      for (const [k, m] of both2.entries()) { const lap = m([[496, 408, 1], [540, 446], [618, 520, 1], [560, 540], [508, 566, 1], [458, 562, 1], [478, 520, 1], [456, 452]]); P.fill(lap, { col: k ? "#24141a" : COAT.lit, ink: INK, inkW: 6, rim, rimW: 10, rimDir: [k ? 0.9 : -0.9, -0.4] }); P.line(m([[498, 412], [540, 448], [617, 520]]), [7, 11, 6], BONE.base); }
    });
    // shoulder plates of bone, small graves standing on the near one
    for (const m of both2) {
      const pad = m([[596, 214, 1], [560, 204], [526, 220], [508, 254], [496, 290, 1], [528, 268], [534, 292, 1], [556, 264], [592, 244]]);
      P.fill(pad, { col: "#54413a", col2: "#1d1214", grad: [540, 220, 560, 270], hard: 0.7, ink: INK, inkW: 3.4, rim: BONE.base, rimW: 4, rimDir: [-0.5, -0.86] });
      P.line(m([[590, 218], [556, 214], [528, 230], [512, 260], [504, 280]]), [2, 7, 7, 5, 1], BONE.lit, { clip: pad });
    }
    headstone(P, { x: 526, y: 222, w: 28, h: 58, ang: -0.4, side: -1, seed: 41, t, glow, tone: 1 });
    headstone(P, { x: 556, y: 214, w: 24, h: 44, ang: -0.12, top: "broken", seed: 43, t, glow, tone: 1 });
    if (p.blade && !p.blade.behind) { held(p.blade); if (p.hr[0] === "grip") arm(P, p.R, p.hr, { rim, t, grip }); }
    arm(P, p.L, p.hl, { rim, t, grip, raise: o.raise });
  });
}
// a figure-space point on the sheet, for effects that must sit on a figure
export const onFigure = (o, px, py) => [(o.x ?? 640) + (px - 640) * (o.s ?? 1), (o.y ?? 700) + (py - 700) * (o.s ?? 1)];

// the bust as flat shapes, for silhouettes
export const SILHOUETTE = [
  BODY,
  [[520, 340], [492, 250], [492, 170], [516, 108], [566, 66], [640, 50], [716, 58], [776, 94], [812, 160], [820, 250], [800, 330], [742, 372], [640, 392], [540, 370]],
  ...MANE.map(([p, w], i) => ribbon(p, w, 0, i, 0).q),
  [[318, 480], [330, 236, 1], [352, 226], [368, 186], [404, 170], [446, 180], [462, 216], [476, 222, 1], [520, 470]],
  sharp([[766, 470], [812, 250], [846, 232], [868, 268], [892, 262], [902, 288], [944, 290], [890, 490]]),
];
export { turn, CX };

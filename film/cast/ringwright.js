// The Ringwright worn by the seal, an original caster: copper hair drawn up into one great open loop, amber ring eyes, a teal
// mantle over a green-black robe, oxblood lacquer plates, brass hoops, and a two-hand sign that closes a circle.
import { mix } from "../painter.js";
import { CX, flip, hash, sealHead, turn } from "./seal-head.js";
import { arm, BRASS, COAT, cHand, fist, halfRing, hoop, INK, IVORY, ribbon, ROBE, sign } from "./ringwright-hands.js";

const HAIR = { hi: "#ffd9a2", lit: "#f5914a", mid: "#d4552c", dark: "#93291f", deep: "#4c1022" };
export const RIM = "#7ff6e4"; // key light from the void, on the left
export const WARM = "#ffa45a"; // copper light, on the right
export const FACE = {
  calm: { open: 0.8, grin: 0, maw: 0, brow: -6, browIn: 168, browOut: 168, glow: 0.85, close: 0 },
  power: { open: 1, grin: 0, maw: 0, brow: 2, browIn: 192, browOut: 153, glow: 1.6, close: 1 },
  shout: { open: 0.92, grin: 0, maw: 1, brow: 6, browIn: 198, browOut: 146, glow: 1.3, close: 1 },
};

const sway = (t, wind, i, k = 1) => [k * wind * (4 * Math.sin(t * 5.3 + i * 0.9) + 1.6 * Math.sin(t * 12 + i * 2.1)), k * wind * 2.6 * Math.cos(t * 4.4 + i * 1.3)];
const blow = (pts, t, wind, i) => pts.map(([x, y, c], j) => { const s = sway(t, wind, i + j * 0.6, j / (pts.length - 1)); return [x + s[0], y + s[1], c]; });
// one lock: a tapered shape, a shadow down one side, a light down the other
function lock(P, spine, w, o = {}) {
  const q = ribbon(spine, w), z = o.z, a = spine[0], b = spine[spine.length - 1];
  P.fill(q, { z, col: o.col ?? HAIR.mid, col2: o.col2 ?? HAIR.lit, grad: [a[0], a[1], b[0], b[1]], hard: 0.9, jag: 18, ink: INK, inkW: o.ink ?? 2.4, tex: 0.22, rim: o.rim, rimW: 5, rimDir: o.rimDir ?? [0.3, -0.95] });
  P.line(spine.map(([x, y]) => [x + 3, y + w[0] * 0.2]), [w[0] * 0.3, w[1] * 0.28, 0], o.shade ?? HAIR.dark, { z, clip: q });
  if (o.hi) P.line(spine.slice(1).map(([x, y]) => [x - 2, y - w[1] * 0.2]), [0, 5, 0], HAIR.hi, { z, clip: q, a1: 0.9 });
  P.line(spine.map(([x, y]) => [x - 1, y + 2]), [0, 1.7, 0], INK, { z, clip: q, a1: 0.7 });
}

// the long hair, streaming from behind the loop: one mass that splits into points, clumped by shadow inside
const TAIL = [[714, 70], [786, 40], [878, 44], [962, 94], [1012, 176], [1032, 268], [1088, 336], [1196, 372, 1], [1100, 392], [1042, 378], [1058, 440], [1110, 506, 1], [1012, 474], [962, 424], [966, 506], [932, 580, 1], [898, 488], [884, 388], [868, 462], [812, 516, 1], [830, 428], [842, 330], [826, 226], [788, 168], [730, 154]];
const stream = (pts, t, wind) => pts.map(([x, y, c], i) => { const s = sway(t, wind, i * 0.45, Math.min(1.6, Math.max(0, x - 790) / 220)); return [x + s[0], y + s[1], c]; });
export function tail(P, o = {}) {
  const { t = 0, wind = 1 } = o, z = -18, W = wind * 2.2;
  lock(P, blow([[742, 70], [868, 14], [1006, 46], [1076, 138], [1148, 172], [1232, 140]], t, W, 4), [26, 52, 40, 28, 16, 0], { z, rim: WARM, rimDir: [0.5, -0.85], col: HAIR.dark, col2: HAIR.mid, shade: HAIR.deep, ink: 3 });
  const q = stream(TAIL, t, W), C = { z, clip: q };
  P.fill(q, { z, col: HAIR.mid, col2: HAIR.lit, grad: [800, 100, 1080, 460], hard: 0.9, jag: 24, ink: INK, inkW: 3.6, tex: 0.22, rim: WARM, rimW: 10, rimDir: [0.85, -0.5] });
  for (const c of [[[760, 130], [860, 160], [900, 270], [890, 380], [830, 516], [858, 340], [848, 220]], [[800, 100], [920, 140], [980, 250], [980, 360], [1060, 450], [1110, 506], [990, 440], [944, 360], [940, 240], [880, 160]], [[950, 420], [966, 500], [932, 580], [916, 470], [922, 380]]]) P.fill(stream(c, t, W), { ...C, col: HAIR.dark });
  for (const c of [[[812, 180], [880, 250], [876, 340], [850, 440]], [[880, 140], [948, 220], [962, 320], [1006, 420], [1080, 486]]]) P.line(stream(c, t, W), [0, 15, 0], HAIR.deep, C);
  // the shine, a broken band across the whole mass
  for (const [x, y, dx] of [[834, 92, 38], [884, 106, 34], [930, 140, 30], [968, 190, 26]]) P.line([[x, y], [x + dx * 0.6, y + 6], [x + dx, y + 36]], [0, 14, 0], HAIR.hi, C);
  [[[750, 80], [866, 76], [950, 140], [990, 250], [1040, 340], [1170, 372]], [[750, 96], [846, 108], [920, 190], [930, 300], [960, 390], [1040, 470]], [[756, 114], [838, 138], [888, 230], [878, 330], [862, 420], [822, 498]], [[780, 62], [900, 74], [976, 150], [1006, 260], [1074, 350]], [[890, 200], [916, 300], [912, 400], [930, 540]], [[960, 300], [990, 360], [1070, 384]]]
    .forEach((c, i) => P.line(stream(c, t, W), [0, i % 2 ? 2.2 : 4, 0], i % 3 === 1 ? HAIR.hi : INK, { ...C, a1: 0.85 }));
  for (let i = 0; i < 14; i++) { const k = hash(i + 40), u = hash(i + 41), x = 830 + 180 * k, y = 90 + 320 * u; P.line(stream([[x, y], [x + 26 + 14 * k, y + 30], [x + 34 + 20 * k, y + 76]], t, W), [0, 1.8, 0], i % 3 ? HAIR.deep : HAIR.hi, { ...C, a1: 0.8 }); }
}

// the loop: one rope of hair drawn up from the crown into an open ring, its two roots hidden in the fringe
const LOOP = { x: 648, y: 52, rx: 138, ry: 98, roll: -0.12 };
const onLoop = (a, k = 1) => { const u = LOOP.rx * k * Math.cos(a), v = LOOP.ry * k * Math.sin(a), c = Math.cos(LOOP.roll), s = Math.sin(LOOP.roll); return [LOOP.x + u * c - v * s, LOOP.y + u * s + v * c]; };
const arc = (a0, a1, k, n = 9) => Array.from({ length: n }, (_, i) => onLoop(mix(a0, a1, i / (n - 1)), typeof k === "function" ? k(i / (n - 1)) : k));
const LOOP_SPINE = arc(1.9, 7.55, 1, 17);
const LOOP_W = [40, 56, 62, 64, 68, 64, 56, 46, 38];
export function loop(P, o = {}) {
  const { t = 0, wind = 1 } = o, z = -10;
  const bend = (pts) => pts.map(([x, y], i) => { const s = sway(t, wind, i * 0.3, y < 40 ? 0.5 : 0.1); return [x + s[0], y + s[1]]; });
  // wisps escaping the rope
  [[[2.9, 3.3], 1.2, 1.46], [[4.0, 4.5], 1.22, 1.52], [[4.9, 5.5], 1.2, 1.4], [[5.9, 6.4], 1.18, 1.44], [[3.5, 3.9], 0.82, 0.6]].forEach(([[a0, a1], k0, k1], i) =>
    lock(P, blow(arc(a0, a1, (u) => mix(k0 - 0.14, k1, u * u), 5), t, wind * 1.4, i), [20, 14, 0], { z, col: HAIR.lit, col2: HAIR.hi, shade: HAIR.mid, ink: 2, rim: i > 1 ? WARM : RIM, rimDir: [i > 1 ? 0.8 : -0.8, -0.6] }));
  const q = ribbon(bend(LOOP_SPINE), LOOP_W);
  P.fill(q, { z, col: HAIR.mid, col2: HAIR.lit, grad: [648, 80, 620, -30], hard: 0.9, jag: 20, ink: INK, inkW: 3.6, tex: 0.22, rim: RIM, rimW: 7, rimDir: [-0.85, -0.5] });
  const C = { z, clip: q };
  // hard shade on the underside of every part of the rope, the shine broken across the top
  P.line(bend(arc(1.9, 7.55, 0.82, 17)), [30, 30], HAIR.dark, C);
  P.line(bend(arc(2.1, 7.3, 0.78, 17)), [10, 10], HAIR.deep, C);
  P.line(arc(5.6, 6.9, 1.1), [0, 26, 0], HAIR.dark, C);
  for (const [a0, a1, k] of [[3.7, 4.12, 1.08], [4.2, 4.9, 1.1], [4.98, 5.3, 1.06]]) P.line(arc(a0, a1, k, 5), [0, 13, 0], HAIR.hi, C);
  // the twist: strands that cross the rope from inside to out
  for (let i = 0; i < 26; i++) {
    const a = 1.9 + (i / 26) * 5.65 + 0.06 * hash(i);
    P.line(bend([onLoop(a, 0.74), onLoop(a + 0.16, 0.96), onLoop(a + 0.38, 1.2)]), [0, i % 4 ? 1.8 : 3.4, 0], i % 5 === 2 ? HAIR.hi : i % 4 ? HAIR.deep : INK, { ...C, a1: 0.85 });
  }
  P.line(arc(2.4, 7.0, 0.95, 17), [0, 3, 0], INK, { ...C, a1: 0.75 });
  // brass cuffs that hold the two roots
  for (const [a, w] of [[2.75, 56], [6.55, 56]]) {
    const band = [onLoop(a - 0.05, 0.72), onLoop(a, 1), onLoop(a - 0.05, 1 + w / 210)];
    P.line(band, [20, 20, 20], INK, { z }); P.line(band, [13, 13, 13], BRASS.base, { z }); P.line(band.slice(1), [0, 5, 0], BRASS.lit, { z });
  }
}

export function hairBack(P, o = {}) {
  const { t = 0, wind = 1 } = o;
  P.fill([[532, 250], [488, 184], [500, 120], [560, 84], [640, 76], [722, 84], [780, 124], [790, 190], [760, 252], [640, 180]], { z: -8, col: HAIR.deep, col2: HAIR.dark, grad: [640, 200, 640, 80], ink: INK, inkW: 2.6 });
  // the nape locks flicking out under each cheek
  [[[[530, 190], [488, 262], [478, 330], [448, 372], [408, 368]], [54, 46, 34, 18, 0]], [[[522, 230], [500, 320], [510, 384], [488, 430]], [38, 34, 20, 0]], [[[756, 196], [792, 270], [804, 326], [842, 360], [878, 340]], [48, 40, 28, 14, 0]], [[[750, 240], [772, 320], [766, 386], [790, 428]], [36, 30, 18, 0]]]
    .forEach(([s, w], i) => lock(P, blow(s, t, wind, i + 7), w, { z: -8, rim: i < 2 ? RIM : WARM, rimDir: [i < 2 ? -0.8 : 0.8, -0.5], col: HAIR.dark, col2: HAIR.mid, shade: HAIR.deep }));
}

// the hairline and the pointed fringe, parted round the brow mark
export function fringe(P, o = {}) {
  const { t = 0, wind = 1 } = o, z = 8;
  const cap = [[508, 214, 1], [502, 148], [540, 100], [596, 80], [648, 78], [712, 84], [756, 108], [778, 152], [774, 224, 1], [752, 176], [730, 164, 1], [714, 136], [676, 134, 1], [640, 118], [610, 108], [594, 96, 1], [584, 130], [560, 140, 1], [552, 172, 1], [538, 150], [522, 172, 1]];
  P.fill(cap, { z, col: HAIR.mid, col2: HAIR.lit, grad: [640, 150, 620, 80], hard: 0.9, jag: 20, ink: INK, inkW: 2.6, tex: 0.22 });
  for (let i = 0; i < 15; i++) { const u = i / 14; P.line([[592 + 6 * u, 82 + 22 * u], [640 + 100 * u, 86 + 10 * u + 16 * hash(i)], [700 + 76 * u, 96 + 120 * u * u]], [0, i % 3 ? 1.8 : 3.2, 0], i % 4 === 1 ? HAIR.hi : i % 3 ? HAIR.dark : INK, { z, clip: cap, a1: 0.85 }); }
  for (let i = 0; i < 8; i++) { const u = i / 7; P.line([[592 - 6 * u, 82 + 16 * u], [552 - 20 * u, 100 + 34 * u], [534 - 26 * u, 134 + 76 * u + 8 * hash(i)]], [0, i % 3 ? 1.8 : 3.2, 0], i % 3 === 1 ? HAIR.hi : i % 2 ? HAIR.dark : INK, { z, clip: cap, a1: 0.85 }); }
  P.line([[646, 92], [676, 112], [690, 98], [718, 122], [746, 130]], [0, 8, 0], HAIR.hi, { z, clip: cap });
  // bangs: [spine, widths, shine]
  [
    [[[600, 92], [554, 116], [520, 168], [506, 232], [480, 286]], [30, 52, 40, 22, 0], true],
    [[[596, 96], [572, 128], [566, 150], [568, 172]], [24, 24, 12, 0]],
    [[[592, 90], [662, 92], [726, 122], [766, 182], [760, 244], [784, 290]], [26, 58, 64, 40, 22, 0], true],
    [[[612, 96], [662, 118], [688, 146], [690, 182]], [22, 30, 18, 0]],
    [[[644, 100], [712, 134], [730, 176], [720, 204]], [24, 30, 16, 0]],
  ].forEach(([s, w, hi], i) => lock(P, blow(s, t, wind * 0.7, i + 3), w, { z: z + 3, hi, rim: i < 2 ? RIM : WARM, rimDir: [i < 2 ? -0.8 : 0.8, -0.6], ink: 2.6 }));
}

// two long locks in front of the cheeks: the near one streams out, the far one is short and flicks up; a brass hoop by each
export function sideLocks(P, o = {}) {
  const { t = 0, wind = 1 } = o;
  const L = blow([[530, 156], [498, 232], [508, 318], [476, 390], [456, 452], [400, 484]], t, wind * 1.6, 3), R = blow([[748, 162], [778, 236], [766, 306], [786, 362], [842, 376]], t, wind * 1.3, 9);
  hoop(P, L[2][0] - 8, L[2][1] + 8, 17, 23, 6, { z: 12 });
  hoop(P, R[2][0] + 6, R[2][1] + 8, 17, 23, 6, { z: 12 });
  lock(P, blow([[506, 300], [478, 356], [486, 408], [470, 448]], t, wind * 1.5, 6), [22, 16, 8, 0], { z: 13, col: HAIR.dark, col2: HAIR.mid, shade: HAIR.deep });
  lock(P, L, [32, 34, 28, 28, 18, 0], { z: 14, hi: true, rim: RIM, rimDir: [-0.9, -0.4] });
  lock(P, R, [30, 30, 24, 16, 0], { z: 14, rim: WARM, rimDir: [0.9, -0.4], col: HAIR.dark, col2: HAIR.mid, shade: HAIR.deep });
  hoop(P, L[3][0] + 2, L[3][1], 18, 9, 7, { z: 15 });
}

// what the eyes have over the head they share: ring eyes, whose open pupil closes, and lashes
const EYE_IN = [[551, 183, 1], [568, 186], [586, 195], [602, 208, 1], [586, 209.5], [571, 205], [559, 196]];
export function eyes(P, o = {}) {
  const { t = 0, open = 1, close = 0, glow = 1, look = [0, 0] } = o;
  for (const m of [(p) => p, flip]) {
    if (open > 0.1) {
      const lid = m(EYE_IN.map(([x, y, c]) => [x, mix(201 + (x - 580) * 0.32, y, open), c]));
      const ex = m([[580, 198]])[0][0] + look[0], ey = 198 + look[1], C = { z: 14, clip: lid, wob: 0 };
      const around = (r, from = 0, span = 6.283, n = 19) => Array.from({ length: n }, (_, i) => { const a = from + (i / (n - 1)) * span; return [ex + r * Math.cos(a), ey + r * Math.sin(a)]; });
      P.fill(around(15, 0, 5.9, 12), { ...C, col: [1.5 * glow, 0.95 * glow, 0.06], col2: [0.5, 0.2, 0.0], grad: [ex, ey + 9, ex, ey - 13] });
      P.fill(around(10.4, 0, 5.9, 12), { ...C, col: [2.2 * glow, 1.55 * glow, 0.25] });
      P.line(around(9.6), [1.9, 1.9], "#3a1400", C);
      const gap = (1 - close) * 2.1, from = -1.571 + gap / 2 + t * 1.6 * (1 - close);
      P.line(around(5.4, from, 6.283 - gap), [2.5, 2.5], "#240b00", C);
      P.fill(around(1.9, 0, 5.6, 9), { ...C, col: "#240b00" });
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + 0.14 * hash(i); P.line([[ex + 10.6 * Math.cos(a), ey + 10.6 * Math.sin(a)], [ex + 14 * Math.cos(a), ey + 14 * Math.sin(a)]], [1, 0.3], "#6a2e00", C); }
      if (close > 0.5) P.line(around(7.5), [0.7, 0.7], [2.6, 2.3, 1.2], C);
      P.fill([[ex - 6.2, ey - 5.4], [ex - 3, ey - 6.8], [ex - 2, ey - 3.8], [ex - 5, ey - 2.8]], { ...C, col: [2.6, 2.5, 2.2] });
    }
    // lashes flick off the outer corner
    for (let i = 0; i < 3; i++) { const u = i / 3, x = 541 + 22 * u, y = mix(201 + (x - 580) * 0.32, 176 + 12 * u, open); P.line(m([[x + 3, y + 3], [x - 7 + i, y - 2], [x - 13 + 4 * i, y - 10]]), [4.4 - i, 2.2, 0], INK, { z: 14 }); }
  }
}

// copper brows: inner end browIn, outer end browOut (sheet y). Low inner and high outer is anger.
export function brows(P, o = {}) {
  const { browIn = 190, browOut = 156 } = o;
  for (const m of [(p) => p, flip]) {
    const spine = m([[612, browIn], [586, mix(browIn, browOut, 0.55) - 5], [556, browOut + 1], [524, browOut - 6]]), q = ribbon(spine, [2, 15, 10, 0]);
    P.fill(q, { z: 17, col: HAIR.deep, col2: HAIR.dark, grad: [spine[0][0], browIn, spine[3][0], browOut], ink: INK, inkW: 2 });
    P.line(spine.map(([x, y]) => [x, y - 2]), [0, 3, 0], HAIR.lit, { z: 17, clip: q });
    P.line([spine[1], [spine[2][0], spine[2][1] - 9], [spine[3][0], spine[3][1] - 10]], [3.4, 2.2, 0], HAIR.deep, { z: 17 });
  }
}

// the open mouth, drawn over the lip line the shared head leaves shut. maw 0..1
export function mouth(P, o = {}) {
  const { maw = 0 } = o;
  if (maw <= 0.04) return;
  const y = (v) => mix(294, v, maw), z = 27;
  const q = [[584, 288, 1], [612, 297], [640, 291], [668, 297], [696, 288, 1], [686, y(326)], [666, y(352)], [640, y(362)], [614, y(352)], [594, y(326)]];
  P.fill(q, { z, col: "#4a0a18", col2: "#16030a", grad: [640, y(350), 640, 300], ink: INK, inkW: 3.4 });
  const C = { z, clip: q };
  P.fill([[608, y(350)], [622, y(334)], [640, y(342)], [658, y(334)], [672, y(350)], [640, y(368)]], { ...C, col: "#d0505c", col2: "#8c2338", grad: [640, y(334), 640, y(362)], ink: INK, inkW: 1.8 });
  P.line([[640, y(343)], [640, y(358)]], [2, 0.6], "#6a1428", C);
  const tooth = (x, ty, w, h) => P.fill([[x - w, ty, 1], [x + w, ty, 1], [x + w * 0.15, ty + h, 1]], { ...C, col: "#f4ece0", col2: "#b7a6a0", grad: [x - w, ty, x + w, ty], hard: 1, ink: INK, inkW: 1.6, wob: 0.2 });
  [[594, 6, 13], [606, 7.5, 28], [620, 6, 12], [632, 5.5, 9], [648, 5.5, 9], [660, 6, 12], [674, 7.5, 28], [686, 6, 13]].forEach(([x, w, h]) => tooth(x, 292 + 4 * Math.sin(((x - 590) / 100) * 3.14), w, h * maw));
  for (const [x, ty, w, h] of [[612, y(352), 6, -20], [668, y(352), 6, -20], [628, y(362), 4.5, -9], [652, y(362), 4.5, -9]]) tooth(x, ty, w, h * maw);
  P.line([[584, 288], [612, 297], [640, 291], [668, 297], [696, 288]], [1, 3.6, 2.6, 3.6, 1], INK, { z });
  for (const s of [-1, 1]) P.line([[CX + s * 56, 286], [CX + s * 68, 298], [CX + s * 66, 316]], [0, 3, 0], INK, { z });
}

// the brow mark: the same ring, small
export function mark(P, o = {}) {
  const { close = 0 } = o, gap = (1 - close) * 1.8;
  const q = (r) => Array.from({ length: 17 }, (_, i) => { const a = -1.571 + gap / 2 + (i / 16) * (6.283 - gap); return [CX + r * Math.cos(a), 154 + r * 1.1 * Math.sin(a)]; });
  P.line(q(10), [7, 7], INK, { z: 16 });
  P.line(q(10), [3.6, 3.6], close > 0.5 ? [2.4, 1.7, 0.4] : IVORY.lit, { z: 16, wob: 0 });
  P.fill([[CX, 148, 1], [CX + 3.4, 154], [CX, 162, 1], [CX - 3.4, 154]], { z: 16, col: close > 0.5 ? [2.4, 1.7, 0.4] : IVORY.lit, ink: INK, inkW: 1.4 });
}

// yaw, pitch, roll, t, wind, rim, expression: calm | power | shout; any of FACE's fields overrides it
export function head(P, o = {}) {
  const f = { ...FACE[o.expression ?? "calm"], rim: RIM, ...o };
  P.with(turn(f), () => {
    tail(P, f);
    loop(P, f);
    hairBack(P, f);
    sealHead(P, { ...f, four: false, pal: { eye: "#ffae14", eyeDark: "#4a1c02", eyeHot: [2.1, 1.45, 0.35] } });
    eyes(P, f);
    mouth(P, f);
    fringe(P, f);
    mark(P, f);
    sideLocks(P, f);
    brows(P, f);
  });
}

// ---- the costume ------------------------------------------------------------------------------------------------------------------
const TORSO = [[566, 362, 1], [640, 386], [714, 362, 1], [778, 392], [858, 422], [894, 478], [880, 548], [826, 626], [794, 704], [806, 772, 1], [474, 772, 1], [486, 704], [454, 626], [400, 548], [386, 478], [422, 422], [502, 392]];
export function torso(P, o = {}) {
  const { t = 0, rim = RIM } = o, w = (i) => 3 * Math.sin(t * 2.4 + i);
  P.fill(TORSO, { col: ROBE.base, col2: ROBE.dark, grad: [640, 470, 640, 740], ink: INK, inkW: 3.6, tex: 0.35, rim, rimW: 10, rimDir: [-0.9, -0.45] });
  const B = { clip: TORSO };
  for (const m of [(p) => p, flip]) {
    P.fill(m([[410, 470], [476, 414], [556, 398], [520, 448], [470, 470], [442, 530]]), { ...B, col: ROBE.lit, tex: 0.3 });
    P.fill(m([[444, 540], [520, 560], [566, 640], [580, 770], [500, 770], [516, 690], [486, 620]]), { ...B, col: ROBE.deep });
    for (const q of [[[420, 500], [480, 540], [540, 640]], [[462, 620], [520, 650], [546, 720]], [[500, 440], [490, 500], [440, 536]], [[522, 690], [530, 730], [524, 770]]]) P.line(m(q), [0, 4.6, 0], INK, B);
  }
  // the neck of the undershirt and the two ivory lapels, left over right
  P.fill([[572, 370], [640, 392], [708, 370], [668, 470], [640, 520], [612, 470]], { col: "#2a1014", ink: INK, inkW: 2 });
  for (const [q, fold] of [[[[708, 360, 1], [748, 378], [694, 486], [630, 604], [590, 580, 1], [650, 486], [690, 420]], [[730, 376], [676, 488], [612, 590]]], [[[572, 360, 1], [532, 378], [580, 480], [690, 622], [722, 590, 1], [640, 480], [594, 416]], [[550, 376], [598, 482], [702, 606]]]]) {
    P.fill(q, { col: IVORY.lit, col2: IVORY.base, grad: [640, 390, 640, 600], shade: IVORY.dark, shadeW: 20, ink: INK, inkW: 2.6, tex: 0.25 });
    P.line(fold, [0, 3, 0], IVORY.dark, { clip: q });
    // a line of writing down each lapel
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, a = fold[u < 0.5 ? 0 : 1], b = fold[u < 0.5 ? 1 : 2], v = (u * 2) % 1, x = mix(a[0], b[0], v) + (a[0] < 640 ? 13 : -13), yy = mix(a[1], b[1], v); P.line([[x - 6, yy + 4 * hash(i)], [x + 1, yy - 3 + 6 * hash(i + 3)], [x + 7, yy + 4 * hash(i + 7) - 2]], [2.2, 3, 1.4], COAT.dark, { clip: q }); }
  }
  // sash
  const sash = [[478, 690], [560, 704], [640, 710], [720, 704], [802, 690], [806, 750], [720, 766], [640, 772], [560, 766], [474, 750]];
  P.fill(sash, { col: "#8c2430", col2: "#4a0f22", grad: [640, 700, 640, 765], ink: INK, inkW: 2.8, rim, rimW: 4 });
  for (let i = 0; i < 3; i++) P.line([[470, 712 + i * 18], [640, 732 + i * 17 + w(i)], [810, 710 + i * 18]], [0, 3.4, 0], i === 1 ? BRASS.base : INK, { clip: sash });
  // the strap, brass-studded, from the plate shoulder to the far hip
  const strap = ribbon([[462, 420], [560, 540], [700, 650], [800, 716]], [42, 40, 40, 42]);
  P.fill(strap, { col: "#6b3320", ink: INK, inkW: 2.6, shade: "#32130f", shadeW: 12, rim: WARM, rimW: 3, rimDir: [0.6, -0.8] });
  for (let i = 0; i < 7; i++) { const u = i / 6, x = mix(486, 776, u), y = mix(446, 700, u) + 16 * Math.sin(u * 3.14); hoop(P, x, y, 7, 7, 4); }
  // the open hoop at the breast
  const clasp = Array.from({ length: 15 }, (_, i) => { const a = -1.1 + (i / 14) * 5.4; return [640 + 38 * Math.cos(a), 592 + 38 * Math.sin(a)]; });
  P.line(clasp, [19, 19], INK); P.line(clasp, [12, 12], BRASS.base); P.line(clasp.slice(5, 12), [0, 4.8, 0], BRASS.lit);
  P.fill([[640, 578, 1], [650, 592], [640, 608, 1], [630, 592]], { col: [2.3, 1.6, 0.4], ink: INK, inkW: 2 });
  mantle(P, o);
  plates(P, o);
}
// the teal mantle over the right shoulder, flung out, its ivory lining turned and a row of rings along the hem
export function mantle(P, o = {}) {
  const { t = 0, wind = 1 } = o, w = (i) => wind * 10 * Math.sin(t * 3 + i);
  const q = [[690, 372, 1], [772, 362], [876, 396], [966, 456], [1040 + w(0), 540], [1120 + w(1), 610], [1222 + w(2), 640, 1], [1140 + w(3), 678], [1150 + w(4), 776], [1180 + w(5), 850, 1], [1052, 790], [950 + w(6), 816, 1], [886, 724], [816, 600], [744, 476]];
  P.fill(q, { col: COAT.base, col2: COAT.dark, grad: [820, 430, 960, 780], ink: INK, inkW: 4, tex: 0.3, rim: WARM, rimW: 10, rimDir: [0.85, -0.5] });
  const C = { clip: q };
  P.fill([[716, 376], [802, 376], [894, 420], [976, 500], [1070, 580], [1210, 634], [1080, 620], [980, 556], [890, 470], [806, 424], [736, 408]], { ...C, col: COAT.lit, tex: 0.3 });
  P.fill([[860, 500], [960, 580], [1060, 660], [1190, 860], [1040, 760], [950, 680]], { ...C, col: COAT.dark });
  P.fill([[830, 560], [900, 640], [950, 720], [960, 830], [900, 760], [850, 650]], { ...C, col: COAT.deep });
  for (const s of [[[760, 400], [880, 500], [1010, 640]], [[740, 440], [840, 580], [890, 700]], [[860, 420], [980, 540], [1150, 660]], [[930, 560], [1040, 690], [1120, 820]]]) P.line(s, [0, 7, 0], INK, C);
  const lining = [[694, 372], [726, 372], [768, 470], [836, 576], [902, 690], [980 + w(6), 808], [950 + w(6), 820], [886, 724], [816, 600], [744, 476]];
  P.fill(lining, { col: IVORY.base, shade: IVORY.dark, shadeW: 16, ink: INK, inkW: 2.4, clip: q });
  // the hem: a brass band and rings of writing
  const hem = [[960, 800], [1056, 768], [1162, 824], [1136, 760], [1128, 684], [1190, 644]];
  P.line(hem, [9, 9, 9, 9, 9], BRASS.base, C);
  [[1010, 752], [1092, 746], [1096, 668]].forEach(([x, y], i) => { const r = 24 - 3 * i, c = (k, from) => Array.from({ length: 15 }, (_, j) => { const a = from + (j / 14) * 5.6; return [x + k * Math.cos(a), y + k * Math.sin(a)]; }); P.line(c(r, t * 0.6 + i), [5, 5], BRASS.base, C); P.line(c(r * 0.55, -t + i), [2.6, 2.6], IVORY.lit, C); });
  // the clasp that holds it
  hoop(P, 738, 398, 26, 26, 11);
  P.fill([[738, 386, 1], [748, 398], [738, 412, 1], [728, 398]], { col: [2.3, 1.6, 0.4], ink: INK, inkW: 1.8 });
}
// three oxblood lacquer plates over the other shoulder
export function plates(P, o = {}) {
  const { rim = RIM } = o;
  [[446, 558, 0.82], [452, 500, 0.94], [468, 440, 1.08]].forEach(([x, y, k]) => {
    const p = (dx, dy, c) => [x + dx * k, y + dy * k, c];
    const q = [p(64, -46, 1), p(0, -56), p(-68, -30), p(-118, 30, 1), p(-64, 24), p(-10, 40), p(30, 24), p(66, 16, 1)];
    P.fill(q, { col: "#4c0f18", col2: "#a3302c", grad: [x, y + 30, x, y - 40], hard: 0.85, ink: INK, inkW: 3.2, rim, rimW: 7, rimDir: [-0.7, -0.7] });
    P.line([p(-106, 24), p(-62, 14), p(-10, 28), p(30, 14), p(62, 4)], [5, 8, 8, 3], BRASS.base, { clip: q });
    P.line([p(-62, -20), p(-14, -38), p(40, -38)], [0, 4.6, 0], "#ffc9a0", { clip: q, a1: 0.9 });
    for (const dx of [-54, -8, 38]) hoop(P, x + dx * k, y + (dx === -8 ? 4 : -6) * k, 5 * k, 5 * k, 3.4);
  });
}
// ---- below the sash ----------------------------------------------------------------------------------------------------------------
// the mantle's long tail streaming to the right, a short end of robe to the left
function coatTails(P, o = {}) {
  const { t = 0, wind = 1 } = o;
  [[[[836, 480], [960, 690], [1080, 850], [1230, 900], [1360, 840], [1440, 760]], [110, 250, 270, 190, 90, 0], COAT.base, COAT.deep, WARM, 1], [[[730, 720], [830, 870], [940, 990], [1090, 1040], [1240, 1010]], [110, 160, 130, 70, 0], COAT.dark, COAT.deep, WARM, 1], [[[530, 724], [450, 840], [356, 910], [252, 900], [176, 836]], [110, 140, 104, 60, 0], ROBE.base, ROBE.deep, RIM, -1]].forEach(([s, w, col, col2, rim, d], i) => {
    const spine = blow(s, t, wind * 2.6, i * 3), q = ribbon(spine, w);
    P.fill(q, { col, col2, grad: [640, 620, 640 + 500 * d, 1000], ink: INK, inkW: 4.5, tex: 0.3, rim, rimW: 12, rimDir: [d * 0.5, -0.85] });
    P.line(spine.map(([x, y], j) => [x, y + w[j] * 0.3]), [w[0] * 0.24, w[1] * 0.3, w[2] * 0.3, 0], IVORY.base, { clip: q });
    P.line(spine.map(([x, y], j) => [x, y + w[j] * 0.12]), [6, 10, 8, 0], BRASS.base, { clip: q });
    P.line(spine.map(([x, y], j) => [x, y - w[j] * 0.16]), [0, w[1] * 0.12, w[2] * 0.1, 0], INK, { clip: q, a1: 0.7 });
    P.line(spine.map(([x, y], j) => [x, y - w[j] * 0.28]), [w[0] * 0.1, w[1] * 0.14, w[2] * 0.12, 0], i < 2 ? COAT.lit : ROBE.lit, { clip: q });
  });
}
// a lunge: the near knee bent and forward, the far leg straight out behind
function legs(P) {
  [
    [-1, [[574, 764], [456, 884], [452, 1014]], [[452, 1000], [440, 1076], [428, 1138]], 424],
    [1, [[708, 764], [812, 892], [892, 1010]], [[886, 1000], [924, 1074], [956, 1138]], 964],
  ].forEach(([s, thigh, shin, bx]) => {
    const q = ribbon(thigh, [156, 152, 74]), rim = s < 0 ? RIM : WARM;
    P.fill(q, { col: "#201a2c", col2: "#0d0a16", grad: [640, 780, 640 + s * 210, 1020], ink: INK, inkW: 4.5, tex: 0.3, rim, rimW: 11, rimDir: [s * 0.9, -0.3] });
    P.line(thigh.map(([x, y]) => [x - s * 20, y + 10]), [0, 13, 0], "#06040b", { clip: q });
    P.line(thigh.map(([x, y]) => [x + s * 26, y - 6]), [0, 10, 0], "#45395a", { clip: q });
    const sh = ribbon(shin, [90, 74, 58]);
    P.fill(sh, { col: IVORY.base, shade: IVORY.dark, shadeW: 26, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [s, -0.3] });
    for (let i = 0; i < 5; i++) { const u = i / 5, x = mix(shin[0][0], shin[2][0], u), y = mix(shin[0][1], shin[2][1], u) + 14; P.line([[x - 56, y], [x + 4, y + 18], [x + 58, y - 4]], [4, 6, 4], i === 2 ? "#8c2430" : IVORY.dark, { clip: sh }); }
    const b = (dx, dy, c) => [bx + s * dx, dy, c];
    const boot = [b(-34, 1128, 1), b(32, 1126, 1), b(40, 1158), b(92, 1176), b(100, 1198, 1), b(-32, 1200, 1), b(-42, 1166)];
    P.fill(boot, { col: "#4a2016", col2: "#1c0c0c", grad: [bx, 1130, bx + s * 30, 1200], ink: INK, inkW: 4.5, rim, rimW: 6, rimDir: [s * 0.4, -0.9] });
    P.line([b(-34, 1188), b(36, 1180), b(98, 1190)], [8, 11, 8], BRASS.base, { clip: boot });
  });
}
const skirt = [[484, 752], [640, 772], [798, 752], [866, 862], [770, 840], [706, 896], [640, 848], [574, 900], [516, 840], [414, 872]];

// head and shoulders. hands: "sign" (apart 0 = closed, halves 1 = each hand holds a brass half-ring) or nothing
export function bust(P, o = {}) {
  const f = { ...FACE[o.expression ?? "calm"], rim: RIM, ...o }, breathe = 2 * Math.sin((f.t ?? 0) * 2.1);
  torso(P, f);
  head(P, { ...f, dy: (f.dy ?? 0) + breathe });
  if (f.hands === "sign") P.with((x, y) => [x, y - 14 + breathe * 0.6], () => sign(P, f));
}

// the whole figure: loop top at about y -80, soles at y 1200, centred on x 640. pose "raise" (one hand to the sky, a half-ring
// drawn low in the other) or "sign". The open hand of "raise" holds its ring at RAISE.
export const RAISE = [1136, 106];
export function figure(P, o = {}) {
  const f = { ...FACE[o.expression ?? "power"], rim: RIM, pose: "raise", ...o };
  // the trunk leans into the raised arm
  const c = Math.cos(f.lean ?? -0.05), s = Math.sin(f.lean ?? -0.05), lean = (x, y) => [640 + (x - 640) * c - (y - 760) * s, 760 + (x - 640) * s + (y - 760) * c];
  P.with(lean, () => coatTails(P, f));
  legs(P);
  P.fill(skirt, { col: ROBE.base, col2: ROBE.dark, grad: [640, 760, 640, 890], ink: INK, inkW: 4, rim: f.rim, rimW: 9, rimDir: [-0.9, 0] });
  for (const x of [540, 640, 740]) P.line([[x, 764], [x + (x - 640) * 0.3, 820], [x + (x - 640) * 0.6, 866]], [3, 8, 0], INK, { clip: skirt });
  P.line([[420, 868], [516, 832], [574, 890], [640, 840], [706, 886], [770, 832], [860, 856]], [8, 8, 8, 8], BRASS.base, { clip: skirt });
  P.with(lean, () => {
    torso(P, f);
    if (f.pose === "raise") {
      arm(P, [[432, 452], [292, 566], [224, 670]], { rim: f.rim, k: 1.08 });
      halfRing(P, { x: 290, y: 690, r: 170, side: -1, tilt: 0.7, t: f.t });
      fist(P, [204, 688], f);
    }
    head(P, f);
    if (f.pose === "raise") {
      arm(P, [[846, 452], [1014, 402], [1052, 262]], { rim: WARM, rimDir: [0.9, -0.45], k: 1.08 });
      // the ring hand, its wrist (480, 645) set on the arm's and tipped to the sky
      const cr = Math.cos(-0.45), sr = Math.sin(-0.45);
      P.with((x, y) => { const u = x - 480, v = y - 645; return [1052 + u * cr - v * sr, 262 + u * sr + v * cr, 1]; }, () => cHand(P, f));
    } else P.with((x, y) => [x, y + 16], () => sign(P, f));
  });
}

// the figure as flat shapes, standing as figure() draws its "raise" pose, for silhouettes and light
export const SILHOUETTE = [
  ribbon(LOOP_SPINE, LOOP_W),
  TAIL,
  [[520, 110], [760, 110], [776, 250], [740, 350], [660, 392], [560, 372], [508, 300], [505, 200]],
  TORSO, skirt,
  ribbon([[836, 480], [960, 690], [1080, 850], [1230, 900], [1360, 840], [1440, 760]], [110, 250, 270, 190, 90, 0]),
  ribbon([[530, 724], [450, 840], [356, 910], [252, 900], [176, 836]], [110, 140, 104, 60, 0]),
  ribbon([[574, 764], [456, 884], [452, 1014], [428, 1140], [470, 1196]], [156, 152, 80, 70, 40]),
  ribbon([[708, 764], [812, 892], [892, 1010], [956, 1138], [1010, 1196]], [156, 152, 80, 70, 40]),
  ribbon([[846, 452], [1014, 402], [1052, 262], [1090, 170]], [100, 110, 60, 90]),
  ribbon([[432, 452], [292, 566], [214, 684]], [100, 110, 70]),
];
export { turn, sign, halfRing };

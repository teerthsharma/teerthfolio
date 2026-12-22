// The Ringwright worn by the seal, an original caster: copper hair drawn up into one great open loop, amber ring eyes, a teal
// mantle over a green-black robe, oxblood lacquer plates, brass hoops, and a two-hand sign that closes a circle.
import { mix } from "../painter.js";
import { both, CX, flip, hash, turn } from "./seal-head.js";
import { arm, BRASS, COAT, cuff, fist, halfRing, hoop, INK, IVORY, openHand, ribbon, ROBE, sign, SKIN } from "./ringwright-hands.js";
import { ring } from "./ringwright-ring.js";
import { glyph } from "./ringwright-script.js";

const HAIR = { hi: "#ffd9a2", lit: "#f5914a", mid: "#d4552c", dark: "#93291f", deep: "#4c1022" };
export const RIM = "#7ff6e4"; // key light from the void, on the left
export const WARM = "#ffa45a"; // copper light, on the right
export const FACE = {
  calm: { open: 1, maw: 0, lid: 0, browIn: 148, browOut: 150, glow: 0.85, close: 0 },
  power: { open: 1, maw: 0, lid: 6, browIn: 161, browOut: 136, glow: 1.4, close: 1 },
  shout: { open: 0.96, maw: 1, lid: 8, browIn: 163, browOut: 132, glow: 1.3, close: 1 },
  focus: { open: 0.62, maw: 0, lid: 15, browIn: 170, browOut: 140, glow: 1.5, close: 1, flat: 1 },
  grin: { open: 0.8, maw: 0, lid: 13, browIn: 169, browOut: 130, glow: 1.6, close: 1, grin: 1 },
};

// the pup is a round wide ball: everything on the head is widened most at the cheeks and pressed down towards the collar.
// The widening stops at the ears, so the long hair is carried out without being stretched
const wide = (y) => (y < 290 ? mix(1.15, 1.26, Math.max(0, y - 100) / 190) : mix(1.26, 1.14, Math.min(1, (y - 290) / 130)));
export const warp = (x, y) => {
  const d = x - CX, k = wide(y), a = Math.abs(d);
  return [CX + (a < 190 ? d * k : Math.sign(d) * (190 * k + a - 190)), y < 400 ? 400 - (400 - y) * 0.85 : y];
};
// eyes and muzzle keep their own round shape, k times as big, wherever warp carries them
const unwarp = (x, y, k) => (px, py) => [x + ((px - x) * k) / wide(y), y + ((py - y) * k) / 0.85];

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
  lock(P, blow([[776, 150], [868, 62], [982, 70], [1060, 150], [1136, 176]], t, W, 4), [70, 56, 40, 22, 0], { z, rim: WARM, rimDir: [0.5, -0.85], col: HAIR.dark, col2: HAIR.mid, shade: HAIR.deep, ink: 3 });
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
const LOOP = { x: 648, y: 82, rx: 118, ry: 66, roll: -0.12 };
const onLoop = (a, k = 1) => { const u = LOOP.rx * k * Math.cos(a), v = LOOP.ry * k * Math.sin(a), c = Math.cos(LOOP.roll), s = Math.sin(LOOP.roll); return [LOOP.x + u * c - v * s, LOOP.y + u * s + v * c]; };
const arc = (a0, a1, k, n = 9) => Array.from({ length: n }, (_, i) => onLoop(mix(a0, a1, i / (n - 1)), typeof k === "function" ? k(i / (n - 1)) : k));
const LOOP_SPINE = arc(2.5, 9.25, (u) => 1 + Math.max(0, u - 0.7) * 1.5, 21);
const LOOP_W = [50, 56, 52, 46, 40, 32, 24, 16, 4];
export function loop(P, o = {}) {
  const { t = 0, wind = 1 } = o, z = -10;
  const bend = (pts) => pts.map(([x, y], i) => { const s = sway(t, wind, i * 0.3, y < 40 ? 0.5 : 0.1); return [x + s[0], y + s[1]]; });
  // wisps escaping the rope
  [[[4.0, 4.5], 1.22, 1.52], [[4.9, 5.5], 1.2, 1.4], [[3.5, 3.9], 0.82, 0.6]].forEach(([[a0, a1], k0, k1], i) =>
    lock(P, blow(arc(a0, a1, (u) => mix(k0 - 0.14, k1, u * u), 5), t, wind * 1.4, i), [20, 14, 0], { z, col: HAIR.lit, col2: HAIR.hi, shade: HAIR.mid, ink: 2, rim: i > 0 ? WARM : RIM, rimDir: [i > 0 ? 0.8 : -0.8, -0.6] }));
  const q = ribbon(bend(LOOP_SPINE), LOOP_W);
  P.fill(q, { z, col: HAIR.mid, col2: HAIR.lit, grad: [648, 80, 620, -30], hard: 0.9, jag: 20, ink: INK, inkW: 3.6, tex: 0.22, rim: RIM, rimW: 7, rimDir: [-0.85, -0.5] });
  const C = { z, clip: q };
  // hard shade on the underside of the rope, the shine broken across the top, strands twisting down to the tip
  P.line(LOOP_SPINE.map(([x, y], i) => [x, y + 0.24 * LOOP_W[Math.min(8, Math.floor(i / 2.5))]]), [26, 22, 12, 2], HAIR.dark, C);
  for (const [a0, a1] of [[3.9, 4.4], [4.5, 5.1]]) P.line(arc(a0, a1, 1.1, 5), [0, 11, 0], HAIR.hi, C);
  for (let i = 0; i < 22; i++) {
    const a = 2.6 + (i / 22) * 6.3 + 0.06 * hash(i);
    P.line(bend([onLoop(a, 0.78), onLoop(a + 0.18, 0.98), onLoop(a + 0.42, 1.2)]), [0, i % 4 ? 1.8 : 3.2, 0], i % 5 === 2 ? HAIR.hi : i % 4 ? HAIR.deep : INK, { ...C, a1: 0.85 });
  }
  // brass cuffs that hold the two roots
  for (const [a, w] of [[3.12, 40]]) {
    const band = [onLoop(a - 0.05, 0.72), onLoop(a, 1), onLoop(a - 0.05, 1 + w / 210)];
    P.line(band, [20, 20, 20], INK, { z }); P.line(band, [13, 13, 13], BRASS.base, { z }); P.line(band.slice(1), [0, 5, 0], BRASS.lit, { z });
  }
}

export function hairBack(P, o = {}) {
  const { t = 0, wind = 1 } = o;
  P.fill([[532, 250], [500, 196], [514, 142], [566, 118], [640, 112], [716, 118], [766, 144], [782, 194], [760, 252], [640, 180]], { z: -8, col: HAIR.deep, col2: HAIR.dark, grad: [640, 200, 640, 80], ink: INK, inkW: 2.6 });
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
    [[[600, 92], [554, 116], [520, 168], [506, 232], [480, 286]], [6, 52, 40, 22, 0], true],
    [[[596, 96], [572, 128], [566, 150], [568, 172]], [4, 24, 12, 0]],
    [[[592, 90], [662, 92], [726, 122], [766, 182], [760, 244], [784, 290]], [6, 58, 64, 40, 22, 0], true],
    [[[612, 96], [662, 118], [688, 146], [690, 182]], [4, 30, 18, 0]],
    [[[644, 100], [712, 134], [730, 176], [720, 204]], [4, 30, 16, 0]],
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

// ---- the pup's face --------------------------------------------------------------------------------------------------------------
// one contour from the crown over the round cheeks into a thick neck: no chin line, so the head sits on the body
const SKULL = both([[640, 98], [590, 103], [549, 119], [518, 149], [501, 192], [493, 240], [492, 282], [500, 320], [518, 352], [550, 385], [594, 410], [640, 420]]);
const oval = (x, y, rx, ry, n = 18, a0 = 0, span = 6.283) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * span; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const EYE_X = 58, EYE_Y = 213;

function skull(P, o) {
  const { rim = RIM, t = 0 } = o, on = { clip: SKULL };
  // cheek tufts, under the outline
  for (const m of [(p) => p, flip]) for (let i = 0; i < 7; i++) {
    const y = 262 + i * 11, x = 500 + (i > 4 ? (i - 4) * 9 : 0), w = 1.5 * Math.sin(t * 5 + i);
    P.line(m([[x + 16, y - 6], [x - 2, y + 4], [x - 14 - 4 * hash(i) + w, y + 16]]), [16, 10, 0], INK, { z: -10 });
    P.line(m([[x + 16, y - 6], [x - 2, y + 4], [x - 12 - 4 * hash(i) + w, y + 14]]), [12, 6.5, 0], SKIN.base, { z: -10 });
  }
  P.fill(SKULL, { col: SKIN.base, ink: INK, inkW: 4, tex: 0.14 });
  // two hard tones: the lit face, then one shade for the right side, under the hair and under the muzzle
  P.fill([[640, 100], [590, 106], [548, 132], [520, 180], [510, 250], [500, 292], [512, 322], [534, 352], [522, 400], [532, 430], [566, 450], [556, 380], [562, 318], [552, 270], [570, 220], [610, 180], [690, 170], [700, 120]], { ...on, col: SKIN.lit, tex: 0.12 });
  P.fill([[716, 140], [800, 130], [810, 480], [690, 480], [712, 400], [738, 340], [752, 300], [742, 250], [746, 200]], { ...on, col: SKIN.dark, tex: 0.12 });
  // one crescent following the jaw, so the chin stays round
  P.fill([[506, 318], [528, 358], [566, 384], [640, 398], [714, 384], [752, 358], [776, 318], [780, 440], [500, 440]], { ...on, col: SKIN.dark, tex: 0.12 });
  P.fill([[480, 90], [800, 90], [792, 170], [742, 152], [700, 160], [662, 136], [626, 138], [592, 158], [552, 168], [522, 206], [488, 210]], { ...on, col: SKIN.dark });
  // the face falls into shadow so the eyes burn out of it
  if (o.dusk) P.fill([[470, 80], [810, 80], [810, 176], [736, 184], [696, 162], [652, 186], [610, 160], [560, 182], [470, 176]], { ...on, col: "#b4c6e6" });
  // fur ticks on cheek and neck
  for (const m of [(p) => p, flip]) for (let i = 0; i < 14; i++) {
    const x = 514 + 40 * hash(i + 3), y = 290 + 120 * hash(i + 31);
    P.line(m([[x, y], [x + 6, y + 8], [x + 8, y + 17]]), [0, 2, 0], "#6f86ac", { z: 6, ...on, a1: 0.8 });
  }
  P.line([[522, 190], [508, 236], [498, 282], [506, 322], [532, 352]], [0, 9, 8, 9, 0], rim, { z: -4, ...on, a1: 0.85, wob: 0 });
  P.line(flip([[522, 190], [508, 236], [498, 282], [506, 322], [532, 352]]), [0, 9, 8, 9, 0], WARM, { z: -4, ...on, a1: 0.85, wob: 0 });
}

// big round amber eyes with a ring for a pupil; the ring's gap closes with `close`
export function eyes(P, o = {}) {
  const { t = 0, open = 1, close = 0, glow = 1, look = [0, 0], lid = 0 } = o;
  for (const s of [-1, 1]) {
    const x = CX + s * EYE_X, y = EYE_Y, ry = 35 * Math.min(1, open), rx = 34;
    P.with(unwarp(x, y, 1.22), () => {
    if (open < 0.12) {
      // shut, smiling
      P.line([[x - 29, y + 2], [x - 14, y + 13], [x, y + 16], [x + 14, y + 13], [x + 29, y + 2]], [2, 6, 7, 6, 2], INK, { z: 14 });
      P.line([[x + s * 27, y + 3], [x + s * 36, y - 3], [x + s * 42, y - 10]], [4, 2.4, 0], INK, { z: 14 });
      return;
    }
    // the upper lid drops toward the nose when the caster is set
    const top = (px) => y - ry + lid * Math.max(0, 0.5 - (s * (px - x)) / (2 * rx)) * 2;
    const shape = (k) => oval(x, y, rx * k, ry * k, 24).map(([px, py]) => [px, Math.max(py, top(px) + (1 - k) * 30)]);
    const iris = shape(0.88), C = { z: 14, clip: iris, wob: 0 }, ex = x + look[0], ey = y + look[1];
    P.fill(shape(1), { z: 14, col: "#160e18", ink: INK, inkW: 2.5 });
    P.fill(iris, { z: 14, col: [1.45 * glow, 0.9 * glow, 0.08], col2: [0.34, 0.12, 0.02], grad: [x, y + ry * 0.7, x, y - ry * 0.7], wob: 0 });
    P.fill(oval(ex, ey + 4, 19, 20), { ...C, col: [2.0 * glow, 1.35 * glow, 0.22] });
    P.line(oval(ex, ey + 2, 17, 18, 19, 0, 6.6), [3, 3], "#3a1400", C);
    const gap = (1 - close) * 2.1, from = -1.571 + gap / 2 + t * 1.6 * (1 - close);
    P.line(Array.from({ length: 19 }, (_, i) => { const a = from + (i / 18) * (6.283 - gap); return [ex + 9.5 * Math.cos(a), ey + 2 + 10 * Math.sin(a)]; }), [4.4, 4.4], "#240b00", C);
    P.fill(oval(ex, ey + 2, 3.6, 3.8, 10), { ...C, col: "#240b00" });
    if (close > 0.5) P.line(oval(ex, ey + 2, 13.4, 14.2, 19, 0, 6.6), [1.2, 1.2], [2.6, 2.3, 1.2], C);
    P.fill(oval(x - 11, y - 11 + lid * 0.4, 7, 8, 12), { ...C, col: [1.7, 1.7, 1.65] });
    P.fill(oval(x + 11, y + 16, 3.6, 3.6, 8), { ...C, col: [1.7, 1.6, 1.3] });
    // the lid line and its flick
    const edge = Array.from({ length: 11 }, (_, i) => { const a = 3.34 + (i / 10) * 2.74, px = x + (rx + 1) * Math.cos(a); return [px, Math.max(y + (ry + 1) * Math.sin(a), top(px))]; });
    P.line(edge, [3, 7, 7, 3], INK, { z: 15 });
    P.line([edge[s < 0 ? 0 : 10], [x + s * 40, y - ry * 0.42], [x + s * 46, y - ry * 0.68]], [5, 2.6, 0], INK, { z: 15 });
    });
  }
}

// copper brows: inner end browIn, outer end browOut (sheet y). Low inner and high outer is anger.
export function brows(P, o = {}) {
  const { browIn = 168, browOut = 160 } = o;
  for (const m of [(p) => p, flip]) {
    const spine = m([[614, browIn], [590, mix(browIn, browOut, 0.55) - 5], [566, browOut + 1], [546, browOut - 2]]), q = ribbon(spine, [2, 10, 7, 0]);
    P.fill(q, { z: 17, col: HAIR.deep, col2: HAIR.dark, grad: [spine[0][0], browIn, spine[3][0], browOut], ink: INK, inkW: 2 });
    P.line(spine.map(([x, y]) => [x, y - 2]), [0, 3, 0], HAIR.lit, { z: 17, clip: q });
  }
}

// the pup's muzzle: blush, two round cheek pads with freckles, a small black nose, whiskers, and the mouth. maw 0..1 is a shout
export function muzzle(P, o = {}) {
  P.with(unwarp(CX, 279, 1.12), () => snout(P, o));
}
function snout(P, o) {
  const { t = 0, maw = 0 } = o;
  for (const s of [-1, 1]) {
    const bx = CX + s * 98;
    P.fill(oval(bx, 264, 27, 15), { z: 16, col: "#ff86a0", a1: 0.7, soft: 7, wob: 0 });
    for (let i = -1; i <= 1; i++) P.line([[bx + i * 9 + 4, 258], [bx + i * 9 - 3, 271]], [0, 2.4, 0], "#d8567a", { z: 16, wob: 0 });
  }
  if (maw > 0.04) {
    const q = oval(CX, 302 + 14 * maw, 8 + 13 * maw, 6 + 21 * maw, 16);
    P.fill(q, { z: 24, col: "#5a0f22", col2: "#1d040c", grad: [CX, 345, CX, 300], ink: INK, inkW: 3.6 });
    P.fill(oval(CX, 309 + 28 * maw, 14 * maw, 11 * maw, 12), { z: 24, clip: q, col: "#ee7085" });
  }
  for (const s of [-1, 1]) {
    const x = CX + s * 24, pad = oval(x, 279, 27, 21, 18);
    P.fill(pad, { z: 26, col: "#fbfdff", tex: 0.1 });
    P.fill([[x - 30, 289], [x, 296], [x + 30, 286], [x + 30, 310], [x - 30, 310]], { z: 26, clip: pad, col: SKIN.base });
    // the two smiles that make the pup's mouth
    if (!o.flat && !o.grin) P.line(oval(x, 279, 27, 21, 12, s > 0 ? 0.05 : 0.6, 2.75), [1.4, 4.4, 4.4, 1.4], INK, { z: 27 });
    for (const [dx, dy] of [[-7, -3], [3, 3], [10, -6], [-2, 9]]) P.fill(oval(x + s * dx, 279 + dy, 2.2, 2.2, 7), { z: 28, col: "#41365a", wob: 0 });
    for (let i = 0; i < 3; i++) {
      const w = 1.5 * Math.sin(t * 3 + i * 1.4 + s);
      P.line([[CX + s * 46, 273 + i * 8], [CX + s * 82, 268 + i * 11 + w], [CX + s * 112, 270 + i * 16 + 2 * w]], [2.6, 2, 0], "#39415e", { z: 30, a1: 0.9 });
    }
  }
  // set: one straight hard line, turned down at the corners
  if (o.flat && !(maw > 0.04)) P.line([[CX - 34, 306], [CX - 18, 299], [CX, 297], [CX + 18, 299], [CX + 34, 306]], [1.5, 5.4, 5.4, 5.4, 1.5], INK, { z: 29 });
  if (o.grin) {
    const q = [[CX - 46, 290, 1], [CX - 22, 298], [CX, 293, 1], [CX + 22, 298], [CX + 46, 290, 1], [CX + 30, 316], [CX, 327], [CX - 30, 316]];
    P.fill(q, { z: 29, col: "#4a0b1c", ink: INK, inkW: 4 });
    P.fill([[CX - 46, 288, 1], [CX + 46, 288, 1], [CX + 36, 303], [CX, 306], [CX - 36, 303]], { z: 29, clip: q, col: "#fbfdff", wob: 0 });
    P.fill(oval(CX, 325, 17, 9, 10), { z: 29, clip: q, col: "#ee7085" });
    for (const s of [-1, 1]) P.fill([[CX + s * 30, 296, 1], [CX + s * 19, 298, 1], [CX + s * 25, 315, 1]], { z: 29, col: "#fbfdff", ink: INK, inkW: 2, wob: 0 });
    for (const s of [-1, 1]) P.line([[CX + s * 46, 290], [CX + s * 54, 283]], [4, 0], INK, { z: 29 });
  }
  const nose = both([[640, 248], [628, 249], [621, 254], [626, 263], [634, 269], [640, 271]]);
  P.fill(nose, { z: 40, col: "#17141f", col2: "#3a3a52", grad: [CX, 270, CX, 248], hard: 0.7, ink: INK, inkW: 2.6 });
  P.fill(oval(633, 254, 5.4, 2.6, 8), { z: 40, col: "#dfe6f6", wob: 0 });
  P.line([[CX, 270], [CX, 280]], [3, 2], INK, { z: 40 });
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
  P.with(warp, () => P.with(turn(f), () => {
    tail(P, f);
    loop(P, f);
    hairBack(P, f);
    skull(P, f);
    eyes(P, f);
    muzzle(P, f);
    fringe(P, f);
    mark(P, f);
    sideLocks(P, f);
    brows(P, f);
  }));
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
  P.fill([[572, 370], [640, 392], [708, 370], [668, 470], [640, 520], [612, 470]], { col: ROBE.dark, ink: INK, inkW: 2 });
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
// no legs: she stands as a seal does, on a round white belly that narrows into two splayed tail flippers
const BELLY = both([[640, 924], [516, 938], [446, 1012], [444, 1092], [486, 1148], [462, 1172], [434, 1192], [460, 1206], [548, 1202], [610, 1188], [640, 1166, 1]]);
function seat(P, o = {}) {
  const { t = 0 } = o;
  P.fill(BELLY, { col: SKIN.base, ink: INK, inkW: 5, tex: 0.15, rim: o.rim ?? RIM, rimW: 14, rimDir: [-0.9, -0.2] });
  P.fill([[730, 920], [860, 960], [860, 1200], [600, 1200], [640, 1170], [760, 1130], [800, 1050]], { clip: BELLY, col: SKIN.dark });
  P.fill([[540, 1010], [640, 990], [712, 1050], [690, 1140], [620, 1166], [540, 1130], [508, 1070]], { clip: BELLY, col: SKIN.lit });
  for (let i = 0; i < 16; i++) { const x = 490 + 290 * hash(i + 5), y = 1020 + 140 * hash(i + 25), w = Math.sin(t * 3 + i); P.line([[x, y], [x + 7, y + 12 + w], [x + 8, y + 24]], [0, 3, 0], "#6f86ac", { clip: BELLY }); }
  for (const m of [(p) => p, flip]) P.fill(m([[492, 1150], [424, 1190], [440, 1220], [560, 1216], [632, 1176], [580, 1164]]), { clip: BELLY, col: "#a9c4e4", col2: "#6d8ab8", grad: [640, 1150, 640, 1208] });
  P.line([[640, 1112], [640, 1140], [640, 1166]], [0, 5, 7], INK);
}
const skirt = [[484, 752], [640, 772], [798, 752], [866, 862], [770, 840], [706, 896], [640, 848], [574, 900], [516, 840], [414, 872]];

// the collar stands behind the neck and wraps over its root, so head and body are one animal
function collarBack(P) {
  for (const m of [(p) => p, flip]) P.fill(m([[530, 340], [486, 368], [452, 420], [560, 436], [602, 392]]), { col: COAT.dark, col2: COAT.base, grad: [470, 420, 560, 360], ink: INK, inkW: 4 });
}
const LAPEL = [[506, 380, 1], [542, 386], [600, 454], [664, 520, 1], [650, 566, 1], [586, 504], [522, 436], [492, 402, 1]];
function collar(P, o = {}) {
  const { rim = RIM } = o;
  for (const [m, col] of [[flip, IVORY.dark], [(p) => p, IVORY.base]]) {
    const q = m(LAPEL);
    P.fill(q, { col, col2: ROBE.lit, grad: [640, 510, 640, 566], hard: 0.4, rim, rimW: 3, tex: 0.25 });
    P.line(m([[542, 386], [600, 454], [660, 518]]), [4, 4.6, 0], INK);
    P.line(m([[500, 400], [560, 472], [634, 540]]), [0, 3.4, 0], IVORY.dark, { clip: q });
    for (let i = 1; i < 5; i++) { const x = mix(522, 640, i / 5), y = mix(400, 526, i / 5); glyph(P, m([[x, y]])[0][0], y, 15, m === flip ? -0.75 : 0.75, i * 3, COAT.dark, 2.4, { clip: q }); }
  }
}

// each hand holds its half of the loop from the lower side, fingers wrapped over the band, and the two travel as one piece
function clap(P, o) {
  const apart = o.apart ?? 0, R = 205, Y = 418;
  for (const [part, s] of [["left", -1], ["right", 1]]) {
    const rim = s < 0 ? o.rim ?? RIM : WARM, at = (a, r = R) => [CX + s * (apart + r * Math.sin(a)), Y + r * Math.cos(a)];
    const fur = { col: SKIN.base, shade: SKIN.dark, shadeW: 16, light: [-0.2, -1], ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.8 * s, -0.6] };
    const wrist = at(0.66, R + 112);
    arm(P, [[CX + s * 190, 452], [CX + s * (250 + apart * 0.75), 668 - apart * 0.2], wrist], { rim, rimDir: [0.8 * s, -0.6] });
    P.fill(ribbon([wrist, at(0.76, R + 56), at(0.84, R + 16)], [62, 118, 96]), fur);
    ring(P, { x: CX + s * apart, y: Y, r: R, t: 11.5, close: 1, part, w: 34 });
    // one mitt over the band, four round fingertips on its inner side
    const tips = [0, 1, 2, 3].flatMap((i) => { const a = 0.56 + i * 0.165; return [[...at(a, R - 2), 1], at(a + 0.025, R - 27), at(a + 0.083, R - 36), at(a + 0.14, R - 27)]; });
    const mitt = [at(0.46, R + 46), ...tips, [...at(1.22, R - 2), 1], at(1.27, R + 30), at(1.12, R + 64), at(0.88, R + 92), at(0.62, R + 98)];
    P.fill(mitt, { ...fur, inkW: 3.6 });
    for (let i = 1; i < 4; i++) { const a = 0.56 + i * 0.165; P.line([at(a, R - 4), at(a + 0.012, R + 16), at(a + 0.004, R + 36)], [4.4, 3, 0], INK); }
    cuff(P, ...wrist, -1.1 * s, 1.05);
  }
}

// head and shoulders. hands: "sign" (apart 0 = closed), "clap" (two half-rings of the loop, one in each open hand),
// "stop" (one open palm raised) or nothing
export function bust(P, o = {}) {
  const f = { ...FACE[o.expression ?? "calm"], rim: RIM, ...o }, breathe = 2 * Math.sin((f.t ?? 0) * 2.1);
  torso(P, f);
  collarBack(P);
  head(P, { ...f, dy: (f.dy ?? 0) + breathe });
  collar(P, f);
  if (f.hands === "sign") P.with((x, y) => [x, y - 34 + breathe * 0.6], () => sign(P, f));
  if (f.hands === "stop") {
    const { elbow = [1010, 610], wrist = [1012, 420], ang = 0.22, k = 1.25 } = f.cast ?? {};
    arm(P, [[842, 462], elbow, wrist], { rim: WARM, rimDir: [0.9, -0.45] });
    openHand(P, wrist[0], wrist[1] - 2, { ang, k, side: -1, rim: WARM });
    cuff(P, wrist[0], wrist[1] + 4, ang, k / 1.25);
  }
  if (f.hands === "clap") {
    clap(P, f);
  }
}

// the whole figure: loop top at about y 30, flippers at y 1200, centred on x 640. pose "raise" (one hand to the sky, a half-ring
// drawn low in the other) or "sign"
export const DROP = 250; // how far the upper body sits down onto the seat
export function figure(P, o = {}) {
  const f = { ...FACE[o.expression ?? "power"], rim: RIM, pose: "raise", ...o };
  // the trunk leans into the raised arm
  const c = Math.cos(f.lean ?? -0.05), s = Math.sin(f.lean ?? -0.05), lean = (x, y) => [640 + (x - 640) * c - (y - 760) * s, 760 + DROP + (x - 640) * s + (y - 760) * c];
  P.with(lean, () => P.with((x, y) => [x, y - 140], () => coatTails(P, f)));
  seat(P, f);
  P.with((x, y) => [x, y + DROP], () => {
    P.fill(skirt, { col: ROBE.base, col2: ROBE.dark, grad: [640, 760, 640, 890], ink: INK, inkW: 4, rim: f.rim, rimW: 9, rimDir: [-0.9, 0] });
    for (const x of [540, 640, 740]) P.line([[x, 764], [x + (x - 640) * 0.3, 820], [x + (x - 640) * 0.6, 866]], [3, 8, 0], INK, { clip: skirt });
    P.line([[420, 868], [516, 832], [574, 890], [640, 840], [706, 886], [770, 832], [860, 856]], [8, 8, 8, 8], BRASS.base, { clip: skirt });
  });
  P.with(lean, () => {
    torso(P, f);
    collarBack(P);
    if (f.pose === "raise") {
      arm(P, [[432, 452], [292, 566], [224, 670]], { rim: f.rim, k: 1.08 });
      halfRing(P, { x: 290, y: 690, r: 170, side: -1, tilt: 0.7, t: f.t });
      fist(P, [204, 688], f);
    }
    // both arms dragged out after the two halves
    if (f.pose === "tear") for (const s of [-1, 1]) {
      const sp = f.spread ?? 1, X = (d) => CX + s * d, x = mix(250, 500, sp), y = mix(520, 270, sp) + 10 * Math.sin((f.t ?? 0) * 11 + s);
      arm(P, [[X(196), 462], [X(mix(300, 356, sp)), mix(620, 420, sp)], [X(x), y]], { rim: s < 0 ? f.rim : WARM, rimDir: [0.8 * s, -0.6], k: 1.08 });
      openHand(P, X(x), y, { ang: 0.85 * s, k: 1.3, side: -s, rim: s < 0 ? f.rim : WARM, inkW: 4 });
      cuff(P, X(x - 4), y + 4, 0.85 * s, 1.1);
    }
    head(P, f);
    collar(P, f);
    if (f.pose === "raise") {
      const { elbow = [1014, 402], wrist = [1052, 270], ang = 0.3, k = 1.15 } = f.cast ?? {};
      arm(P, [[846, 452], elbow, wrist], { rim: WARM, rimDir: [0.9, -0.45], k: 1.08 });
      openHand(P, wrist[0], wrist[1], { ang, k, side: -1, rim: WARM, inkW: 4 });
      cuff(P, wrist[0], wrist[1] + 6, ang);
    } else if (f.pose === "sign") P.with((x, y) => [x, y + 16], () => sign(P, f));
  });
}

// the figure as flat shapes, standing as figure() draws its "raise" pose, for silhouettes and light
const down = (q) => q.map(([x, y, c]) => [x, y + DROP, c]);
const onHead = (q) => q.map(([x, y, c]) => [...warp(x, y), c]);
export const SILHOUETTE = [
  ...[
    onHead(ribbon(LOOP_SPINE, LOOP_W)),
    onHead(TAIL),
    onHead(SKULL),
    TORSO, skirt,
    ribbon([[836, 340], [960, 550], [1080, 710], [1230, 760], [1360, 700], [1440, 620]], [110, 250, 270, 190, 90, 0]),
    ribbon([[530, 584], [450, 700], [356, 770], [252, 760], [176, 696]], [110, 140, 104, 60, 0]),
    ribbon([[846, 452], [1014, 402], [1052, 270], [1096, 150]], [100, 110, 60, 100]),
    ribbon([[432, 452], [292, 566], [214, 684]], [100, 110, 70]),
  ].map(down),
  BELLY,
];
// without the arms, for a pose that throws them elsewhere
export const BODY = SILHOUETTE.filter((_, i) => i !== 7 && i !== 8);
export { turn, sign, halfRing, openHand };

// VERNIER, an original: the seal as the examiner who measures everything and never guesses. Ink-black hair combed flat and parted,
// one pale streak; pale gold eyes with a dial in them; a brass calliper held at the eye; oxblood coat, ivory half cape, white
// gloves, a chess king. Drawn on the 1280 x 720 sheet, head where seal-head.js puts it, soles at y = FEET.
import { mix } from "../painter.js";
import { CX, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { piece } from "./vernier-pieces.js";

const INK = "#140b12";
const HAIR = { base: "#140f18", lit: "#2c1f2c", sheen: "#76566a", hot: "#e8b49a" };
const PALE = { col: "#f3ead6", shade: "#bfa596" };
const COAT = { base: "#6d1522", lit: "#98252c", dark: "#3f0a17", deep: "#22050e" };
const CAPE = { col: "#f1e4c6", mid: "#d9bc95", dark: "#a8765c", deep: "#74463f" };
const SHIRT = { base: "#f4ead6", dark: "#bd9c8e" };
const GOLD = { base: "#dda846", dark: "#86551d", hi: "#fff1bc" };
const FUR = { base: "#7d797c", pale: "#cfc5c3", dark: "#625d62" };
const RIM = "#ffab45";
export const NAME = "Vernier";
// the head is drawn large about the chin, and the bust sits LIFT lower so that it fits the frame at camera identity
const HEAD_K = 1.17, LIFT = 60, DROP = 24; // DROP sinks the head into the collar
export const FEET = 1470 + LIFT, TOP = 20; // shoe soles and hair top, in bust coordinates
const big = (x, y) => [CX + (x - CX) * HEAD_K, 400 + DROP + (y - 400) * HEAD_K, HEAD_K];
// where a point of the head's own coordinates lands in the bust, after the head's turn
const onHead = (o, x, y, z = 16) => { const p = big(...turn(o)(x, y, z)); return [p[0], p[1] + LIFT]; };
// an eye in bust coordinates, for cameras and effects. side -1 the left of the screen, 1 the right (the measured one)
export const eyePoint = (o = {}, side = 1) => onHead(o, CX + 63 * side, 199);
export const EYE_L = eyePoint({}, -1), EYE_R = eyePoint({}, 1);
const FACE = {
  calm: { lid: 0.5, tilt: 1, dial: 0.35, glow: 0.5 },
  power: { lid: 0.92, tilt: 6, dial: 1, glow: 1.3 },
  shout: { lid: 0.86, tilt: 15, dial: 1, glow: 1 },
};
const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);
const same = (p) => p;

// ---- hair: one flat black shape, a part, comb lines, one pale streak ---------------------------------------------------------------
// clockwise from the left sideburn, over the top, down the back to the nape, then home along the hairline and the side-swept front
const CAP = [
  [508, 284, 1], [496, 240], [490, 184], [496, 130], [520, 98], [552, 82], [580, 80], [592, 93, 1], [608, 70], [652, 54], [708, 56], [760, 76],
  [796, 112], [814, 160], [817, 214], [826, 262], [858, 300, 1], [818, 296], [834, 348, 1], [792, 324], [778, 352, 1], [766, 300], [768, 246],
  [758, 204, 1], [748, 226, 1], [730, 176], [694, 160], [650, 147], [612, 127], [589, 100, 1], [564, 119], [544, 148], [533, 192], [526, 238],
];
const FLICK = [16, 18, 20]; // the tips that stir
export function hair(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, loose = (o.expression ?? "calm") === "shout";
  const w = (i) => wind * 2.6 * Math.sin(t * 5.2 + i * 1.7);
  const cap = CAP.map(([x, y, c], i) => (FLICK.includes(i) ? [x + w(i), y + w(i + 1) * 0.6, c] : [x, y, c]));
  const on = { z: 12, clip: cap, wob: 0 };
  P.fill(cap, { z: 12, col: HAIR.base, col2: HAIR.lit, grad: [640, 240, 720, 60], hard: 0.6, jag: 30, ink: INK, inkW: 3.2, rim: rim ?? undefined, rimW: 8, rimDir: [0.85, -0.52], wob: 0.3 });
  // the sheen: a torn band high on the crown, and one on the short side
  P.fill(sharp([[610, 80], [652, 64], [708, 66], [756, 86], [788, 122], [764, 108], [760, 96], [738, 98], [724, 80], [708, 90], [690, 72], [668, 86], [656, 74], [632, 88]]), { ...on, col: HAIR.sheen });
  P.fill(sharp([[500, 168], [506, 128], [528, 100], [562, 88], [536, 108], [544, 114], [520, 128], [526, 136], [510, 152]]), { ...on, col: HAIR.sheen, a1: 0.85 });
  // comb tracks, fanning from the part
  for (let i = 0; i < 17; i++) {
    const u = i / 16, q = [[594 + 6 * u, 84 + 30 * u], [mix(712, 668, u) + 7 * hash(i), mix(54, 152, u)], [mix(814, 738, u), mix(236, 182, u)]];
    P.line(q, [0, 1.6 + hash(i + 3), 1.5, 0], i % 3 ? "#4d394a" : "#040208", on);
  }
  for (let i = 0; i < 7; i++) {
    const u = i / 6;
    P.line([[584 - 4 * u, 86 + 10 * u], [mix(526, 558, u), mix(94, 136, u)], [mix(494, 522, u), mix(180, 236, u)]], [0, 1.6, 1.3, 0], i % 2 ? "#4d394a" : "#040208", on);
  }
  // the part itself
  P.line([[591, 98], [597, 82], [610, 68]], [4, 2.4, 0], "#9a7a80", on);
  // the one pale streak: inside the sweep, from the part down past the ear, black hair above and below it
  const s = [[592, 99], [622, 108], [664, 120], [712, 135], [752, 165], [780, 208], [791, 256], [806, 294], [836 + w(16), 332 + w(17) * 0.6]];
  P.line(s, [2, 13, 20, 24, 24, 21, 17, 10, 0], INK, { z: 13 });
  P.line(s, [1, 10, 17, 21, 21, 18, 13, 7, 0], PALE.col, { z: 13, wob: 0.3 });
  P.line(s.map(([x, y]) => [x - 4, y + 5]), [0, 2, 5, 7, 8, 7, 5, 3, 0], PALE.shade, { z: 13 });
  P.line(s.map(([x, y]) => [x + 2, y - 3]).slice(1, -1), [0, 1.6, 1.6, 1.6, 0], "#6f5a66", { z: 13 });
  if (rim) P.line([[500, 150], [493, 198], [497, 246], [508, 280]], [0, 4, 3, 0], rim, { z: 12, a1: 0.7 });
  // shouting shakes a few locks out of the comb
  if (loose) for (const q of [[[636, 140], [618, 162], [616, 200 + w(5)]], [[664, 150], [668, 170], [686, 194 + w(6)]]]) P.line(q, [10, 6, 0], HAIR.base, { z: 20 });
}
function nape(P, o) {
  const { t = 0, wind = 1 } = o, w = wind * 3 * Math.sin(t * 4.1);
  P.fill(sharp([[505, 200], [520, 110], [640, 70], [780, 110], [808, 210], [812, 300], [838 + w, 372], [798, 352], [792 + w, 396], [756, 338], [640, 240], [530, 292], [494, 324], [506, 272]]), { z: -16, col: HAIR.base, ink: INK, inkW: 2.6, wob: 0.3 });
}

// ---- eyes: pale gold, a measuring dial inside -----------------------------------------------------------------------------------------
// the iris on its own, for the eyes and for an extreme close-up. dial 0..1: the needle spins down and locks on 50 at 1
export function dialEye(P, x, y, R, o = {}) {
  const { dial = 1, t = 0, z = 16, clip, clipZ, dir = 1, glow = 1 } = o, b = { z, clip, clipZ, wob: 0, step: 1.2 };
  const free = 1 - Math.min(1, dial), lock = dial >= 1, a = Math.PI / 2 + dir * (free * free * 11 + (lock ? 0 : 0.6 * Math.sin(t * 3)));
  const at = (r, th) => [x + r * R * Math.cos(th), y + r * R * Math.sin(th)];
  P.fill(ring(x, y, R, R * 1.04, 24), { ...b, col: "#fbeeae", col2: "#9a7a36", grad: [x, y + R * 0.6, x, y - R * 0.75], ink: "#3b2608", inkW: Math.max(1.4, R * 0.15) });
  P.line([...ring(x, y, R * 0.6, R * 0.6, 20), at(0.6, 0)], [R * 0.09, R * 0.09], "#8d6b24", { ...b, a1: 0.85 });
  for (let i = 0; i < 20; i++) {
    const th = (i / 20) * 6.2832 + free * 1.7 * dir, long = i % 5 === 0;
    P.line([at(long ? 0.58 : 0.72, th), at(0.93, th)], [R * (long ? 0.11 : 0.07), R * (long ? 0.11 : 0.07)], "#3b2608", b);
  }
  P.fill(ring(x, y, R * 0.25), { ...b, col: "#1a0f06" });
  P.line([at(-0.3, a), at(0.86, a)], [R * 0.2, R * 0.06], "#1a0f06", b);
  P.fill(ring(x, y, R * 0.09), { ...b, col: "#fff1bc" });
  if (lock) P.fill(ring(...at(0.86, a), R * 0.13), { ...b, col: [2.4, 2.1, 1.3] });
  P.fill(ring(x - R * 0.4, y - R * 0.42, R * 0.2), { ...b, col: [1.8, 1.75, 1.55] });
  P.fill(ring(x + R * 0.42, y + R * 0.34, R * 0.09), { ...b, col: [1.5, 1.4, 1] });
  if (glow > 0) P.fill(ring(x, y, R * 2.4, R * 1.5), { z, col: [0.14 * glow, 0.11 * glow, 0.04 * glow], add: 1, soft: R * 1.3, wob: 0 });
}
function eyes(P, f, o) {
  const look = o.look ?? [0, 0], lid = f.lid * (1 - (o.blink ?? 0)), shout = o.expression === "shout";
  for (const [side, m] of [[-1, same], [1, flip]]) {
    const yT = mix(206, 181, lid), tilt = f.tilt;
    const outer = [538, 193 - tilt * 0.6, 1], inner = [613, 203 + tilt * 0.5, 1];
    const top = [outer, [556, yT - tilt * 0.3], [578, yT], [598, yT + 4 + tilt * 0.3], inner];
    const shape = m([...top, [597, 213], [576, 217], [554, 209]]);
    const c = m([[578, 199]])[0], z = 16, cl = { z, clip: shape, wob: 0 };
    // the shared head's sockets are a fighter's; this face is rested, so fur is laid back under and over the eye
    P.fill(m([[532, 207], [556, 217], [590, 220], [615, 209], [618, 233], [592, 245], [556, 244], [534, 230]]), { z, col: "#8b878b", a1: 0.9, soft: 7, tex: 0.3 });
    P.fill(m([[530, 186], [556, yT - 12], [590, yT - 9], [618, 196], [612, 203], [578, yT - 1], [542, 192]]), { z, col: "#58505a", a1: 0.7, soft: 4 });
    P.fill(shape, { z, col: "#f6f0e4", ink: INK, inkW: 1.6, wob: 0, step: 2 });
    dialEye(P, c[0] + look[0], c[1] + look[1], shout ? 13 : 15.5, { dial: o.dial ?? f.dial, t: o.t, z, clip: shape, dir: -side, glow: f.glow * (o.glow ?? 1) });
    P.fill(m([[530, 170], [620, 170], [620, yT + 9], [578, yT + 5], [540, 196]]), { ...cl, col: "#6a5560", a1: 0.42 });
    // lids: a long straight upper one with a blade at the outer corner
    P.line(m(top.map(([x, y]) => [x, y])), [2.4, 7.8, 6.6, 4.8, 2], INK, { z, step: 2 });
    P.fill(m([[520, 184 - tilt, 1], [543, 188 - tilt * 0.6], [556, yT + 1], [539, 198 - tilt * 0.6]]), { z, col: INK });
    P.line(m([[552, 210], [575, 218], [596, 214]]), [0, 2.6, 0], INK, { z });
    P.line(m([[548, yT - 9], [574, yT - 11], [603, yT - 4]]), [0, 1.8, 0], INK, { z, a1: 0.8 });
    P.line(m([[560, 225], [580, 228], [598, 224]]), [0, 1.4, 0], INK, { z, a1: 0.5 });
    // thin straight brows, combed like the hair
    const by = yT - 20;
    const th = o.expression === "shout" ? 1 : 0.6;
    P.fill(m([[528, by + 5 - tilt, 1], [566, by - tilt * 0.4], [614, by + 6 + tilt, 1], [612, by + 6 + tilt + 7 * th, 1], [568, by + 8 * th - tilt * 0.3], [544, by + 4 + 2 * th - tilt * 0.8]]), { z: 18, col: HAIR.base, ink: INK, inkW: 1.2 });
    if (shout) P.line(m([[620, by + 2], [627, by + 16], [624, by + 30]]), [0, 3.4, 0], INK, { z: 22 });
  }
}

// the shout: jaw dropped, corners pulled down, both rows of teeth bared
function shout(P) {
  const o = { z: 28, wob: 0.3 };
  const lip = [[562, 303, 1], [580, 286], [610, 282], [640, 290, 1], [670, 282], [700, 286], [718, 303, 1]];
  const maw = [...lip, [708, 338], [682, 372], [640, 384], [598, 372], [572, 338]];
  P.fill(maw, { ...o, col: "#4a0c18", col2: "#17040a", grad: [640, 370, 640, 290], ink: INK, inkW: 4.6 });
  P.fill([[598, 366], [612, 342], [640, 352], [668, 342], [682, 366], [662, 379], [640, 383], [618, 379]], { ...o, clip: maw, col: "#c9495c", col2: "#7f1f36", grad: [640, 346, 640, 382], ink: INK, inkW: 1.8 });
  P.line([[640, 352], [640, 376]], [2.6, 0], "#6a1428", o);
  for (const m of [same, flip]) {
    P.fill(m(sharp([[562, 276], [640, 276], [640, 299], [628, 300], [616, 298], [606, 300], [599, 326], [589, 297], [576, 296], [560, 306]])), { ...o, clip: maw, col: "#f7f0e2", ink: INK, inkW: 1.8 });
    P.fill(m(sharp([[572, 336], [584, 352], [591, 331], [600, 360], [614, 364], [628, 362], [640, 365], [640, 392], [570, 392]])), { ...o, clip: maw, col: "#e6d8c8", ink: INK, inkW: 1.8 });
    for (const x of [616, 628]) P.line(m([[x, 283], [x, 298]]), [1.3, 1.3], "#8d7470", { ...o, clip: maw });
  }
  P.line(lip, [1, 4.5, 3.5, 5, 3.5, 4.5, 1], INK, o);
  for (const m of [same, flip]) P.line(m([[566, 296], [552, 310], [552, 330]]), [3, 2, 0], INK, o);
  P.line([[604, 388], [640, 397], [676, 388]], [0, 3, 0], INK, o);
}

// ---- the calliper: its own coordinates put the measured eye at (0, 0) and the beam to the right of it --------------------------------
const calliperFrame = (o) => {
  const { x, y, k = 1, rot = -0.13 } = o, c = Math.cos(rot) * k, s = Math.sin(rot) * k;
  return (X, Y) => [x + X * c - Y * s, y + X * s + Y * c, k];
};
// (x, y) the point between the jaws, k scale, rot radians, gap the opening of the jaws, hand: draw the glove that holds it
export function calliper(P, o = {}) {
  const { gap = 80, hand = false } = o, top = -46, low = top + gap, ink = 2.8;
  const brass = { col: GOLD.base, ink: INK, inkW: ink, shade: GOLD.dark, shadeW: 8, light: [-0.7, -0.7], wob: 0 };
  const frame = calliperFrame({ x: 0, y: 0, ...o });
  P.with(frame, () => {
    // beam and depth rod
    P.line([[97, 216], [97, 290]], [7, 6], INK); P.line([[97, 216], [97, 288]], [3, 2.4], GOLD.base);
    const beam = sharp([[86, -106], [108, -106], [108, 222], [86, 222]]);
    P.fill(beam, brass);
    P.line([[90.5, -102], [90.5, 218]], [2.4, 2.4], GOLD.hi, { wob: 0 });
    for (let i = 0; i < 52; i++) { const y = -96 + i * 6, l = i % 5 ? 6 : 11; P.line([[108 - l, y], [107, y]], [1.5, 1.5], "#3a2408", { wob: 0 }); }
    // the fixed jaw, with the small inside jaw above it
    P.fill(sharp([[108, -78], [108, -40], [86, -36], [40, -38], [-46, top + 1], [-30, top - 9], [60, -70], [86, -78]]), brass);
    P.fill(sharp([[86, -74], [70, -80], [56, -122], [86, -98]]), brass);
    P.fill(sharp([[82, -114], [112, -114], [112, -104], [82, -104]]), brass);
    // the sliding jaw and its vernier plate
    P.fill(sharp([[112, low - 8], [112, low + 38], [82, low + 38], [78, low + 22], [30, low + 16], [-44, low - 1], [-30, low - 9], [82, low - 8]]), brass);
    P.fill(sharp([[84, low + 6], [106, low + 6], [106, low + 30], [84, low + 30]]), { col: "#f6e7bb", ink: INK, inkW: 1.4, wob: 0 });
    for (let i = 0; i < 9; i++) P.line([[96, low + 9 + i * 2.4], [105, low + 9 + i * 2.4]], [1, 1], "#3a2408", { wob: 0 });
    // screw and thumb wheel
    P.fill(ring(115, low + 2, 6), brass);
    P.fill(ring(117, low + 28, 12), brass);
    for (let i = 0; i < 12; i++) { const a = i / 1.91; P.line([[117 + 7 * Math.cos(a), low + 28 + 7 * Math.sin(a)], [117 + 12 * Math.cos(a), low + 28 + 12 * Math.sin(a)]], [1.4, 1.4], "#3a2408", { wob: 0 }); }
    for (const q of [[[-40, top - 1], [20, top - 1], [70, -52]], [[-38, low - 3], [20, low + 4], [76, low + 2]]]) P.line(q, [0, 2.6, 0], GOLD.hi, { wob: 0 });
    if (hand) grip(P, o);
  });
}
const GLOVE = { col: SHIRT.base, shade: SHIRT.dark, ink: INK, inkV: 0.5 };
// a gloved fist round the beam, thumb up to the wheel (calliper coordinates)
function grip(P, o) {
  const w = { ...GLOVE, inkW: 2.8, shadeW: 13, rim: o.rim === null ? undefined : o.rim ?? RIM, rimW: 4.5, rimDir: [0.9, -0.4] };
  P.fill([[104, 122], [132, 124], [150, 156], [146, 194], [122, 210], [98, 196], [102, 160]], w);
  P.fill([[124, 130], [112, 106], [105, 80], [110, 68], [121, 70], [126, 90], [142, 118], [146, 140]], w); // thumb
  for (let i = 0; i < 4; i++) {
    const y = 135 + i * 19, q = [[136 - i, y + 2], [108, y - 2], [82 + i * 2, y + 5]];
    P.line(q, [22, 21, 18], INK); P.line(q, [17, 16, 13], SHIRT.base);
    P.line([[134, y + 8], [108, y + 5], [86 + i * 2, y + 10]], [0, 4, 0], SHIRT.dark);
  }
  P.line([[128, 134], [140, 160], [138, 188]], [0, 2, 0], INK, { a1: 0.8 });
  const cuff = [[98, 198], [146, 188], [164, 224], [112, 242]];
  P.fill(cuff, { col: SHIRT.base, ink: INK, inkW: 3, shade: SHIRT.dark, shadeW: 12 });
  P.line([[106, 220], [152, 207]], [5, 5], GOLD.base);
  P.fill(ring(134, 213, 4.5), { col: GOLD.hi, ink: INK, inkW: 1.4 });
}

// the cold glint: a hard four-point star. g 0..1
export function glint(P, x, y, g, size = 70) {
  if (g <= 0) return;
  const s = size * g, star = (th) => [[x - s, y, 1], [x - th, y - th, 1], [x, y - s * 0.62, 1], [x + th, y - th, 1], [x + s, y, 1], [x + th, y + th, 1], [x, y + s * 0.62, 1], [x - th, y + th, 1]];
  P.fill(ring(x, y, s * 0.7), { col: [0.9, 0.75, 0.35], add: 1, soft: s * 0.6, a1: 0.5 * g, wob: 0 });
  P.fill(star(s * 0.035), { col: [3, 2.8, 2.1], add: 0.6, wob: 0 });
  P.fill(ring(x, y, s * 0.1), { col: [3, 3, 2.6], wob: 0 });
}

// o: t, wind, yaw, pitch, roll, dx, dy (head rig), expression "calm" | "power" | "shout", dial 0..1 (null: by expression), glow,
// rim (colour, null for none), look [x, y] px, blink 0..1
export function head(P, o = {}) {
  const name = o.expression ?? "calm", f = FACE[name], rim = o.rim === undefined ? RIM : o.rim, q = { ...o, rim };
  P.with(big, () => P.with(turn(o), () => {
    nape(P, q);
    sealHead(P, { pal: { dark: "#747077" }, open: 0, four: false, grin: 0, brow: name === "shout" ? 4 : -12, t: o.t ?? 0, rim });
    // the shadow the hair lays on the forehead
    P.fill(sharp([[500, 200], [534, 156], [589, 107], [614, 137], [650, 158], [694, 171], [730, 187], [748, 238], [790, 220], [790, 100], [500, 100]]), { z: 9, clip: SKULL, col: "#2e2238", a1: 0.6, wob: 0.4 });
    // the sunset lies on one side of the face
    if (rim) P.fill([[748, 188], [772, 215], [778, 262], [774, 312], [756, 346], [758, 300], [746, 262], [756, 228]], { z: -2, clip: [[640, 90], [760, 140], [776, 215], [780, 300], [762, 350], [700, 400], [640, 392]], col: rim, a1: 0.55, soft: 2 });
    eyes(P, f, o);
    if (name === "shout") shout(P);
    else if (name === "power") P.line([[708, 286], [722, 281], [730, 270]], [3.6, 3, 0], INK, { z: 30 });
    hair(P, q);
  }));
}

// ---- body ---------------------------------------------------------------------------------------------------------------------------
// a tapered limb through three joints, with widths at each
function limb(P, a, b, c, wa, wb, wc, o) {
  const side = (s) => [a, b, c].map((p, i) => {
    const from = [a, a, b][i], to = [b, c, c][i], dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1, w = [wa, wb, wc][i] / 2;
    return [p[0] - (dy / L) * w * s, p[1] + (dx / L) * w * s];
  });
  const q = [...side(1), ...side(-1).reverse()];
  q[2][2] = q[3][2] = 1;
  P.fill(q, o);
  return q;
}
const cloth = (rim, extra) => ({ ink: INK, inkW: 3.6, inkV: 0.6, tex: 0.3, rim: rim ?? undefined, rimW: 8, ...extra });

// behind everything: the coat tails thrown by the wind, the turned-up collar, the neck
export function coatBack(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s = (i, k) => wind * k * Math.sin(t * 2.4 + i), blow = -34 * wind;
  const tail = [[455, 640], [380, 880], [276 + blow + s(0, 26), 1080], [96 + blow * 2 + s(1, 46), 1220, 1], [290 + blow + s(2, 20), 1214], [300 + blow + s(3, 24), 1350, 1], [500, 1160], [640, 1000], [770, 1170], [900 + s(4, 20), 1340, 1], [916 + s(5, 16), 1216], [1070 + s(6, 30), 1270, 1], [950 + s(7, 20), 1085], [884, 880], [825, 640]];
  P.fill(tail, cloth(rim, { col: COAT.deep, col2: COAT.dark, grad: [640, 1300, 640, 720], rimDir: [0.8, -0.5] }));
  for (const q of [[[430, 800], [375, 1000], [240, 1180]], [[500, 850], [455, 1040], [330, 1200]], [[850, 800], [890, 1000], [990, 1200]], [[780, 850], [820, 1040], [880, 1220]]]) P.line(q, [0, 16, 0], "#14030a", { clip: tail });
  P.line([[96 + blow * 2 + s(1, 46), 1220], [290 + blow + s(2, 20), 1214], [300 + blow + s(3, 24), 1350], [500, 1160]], [2, 7, 5, 2], GOLD.base);
  const neck = [[572, 320], [708, 320], [716, 400], [740, 455], [640, 500], [540, 455], [564, 400]];
  P.fill(neck, { col: FUR.dark, ink: INK, inkW: 2.4, tex: 0.3 });
  for (const m of [same, flip]) {
    const wing = m([[566, 476], [494, 446], [458, 392], [436, 300, 1], [498, 348], [552, 372], [580, 422]]);
    P.fill(wing, cloth(rim, { col: COAT.base, col2: COAT.dark, grad: [460, 330, 560, 460], rimDir: [0.95, -0.3] }));
    P.fill(m([[449, 322], [500, 360], [550, 382], [574, 424], [552, 448], [498, 414], [466, 378]]), { clip: wing, col: CAPE.col, col2: CAPE.dark, grad: [480, 360, 560, 450], ink: INK, inkW: 2 });
    P.line(m([[436, 300], [498, 348], [552, 372], [580, 422]]), [1, 6, 5, 2], GOLD.base);
  }
}

// the coat front, shirt, belt, legs and boots
export function coat(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s = (i, k) => wind * k * Math.sin(t * 2.2 + i), blow = -26 * wind;
  const s0 = cloth(rim, { rimDir: [0.93, -0.36] });
  for (const [side, m] of [[-1, same], [1, flip]]) P.with((X, Y) => [X + side * 46 * Math.max(0, Math.min(1, (Y - 800) / 600)), Y], () => {
    const leg = m([[540, 800], [644, 800], [622, 1040], [598, 1190], [592, 1405], [520, 1405], [516, 1180], [532, 1030]]);
    P.fill(leg, { ...s0, col: "#2a1a26", col2: "#150b14", grad: [560, 900, 560, 1300] });
    P.line(m([[580, 860], [568, 1090], [556, 1200]]), [0, 9, 0], "#4a2c38", { clip: leg });
    const boot = m([[508, 1180], [604, 1180], [590, 1300], [592, 1440], [580, 1466, 1], [470, 1468, 1], [462, 1444], [516, 1416], [522, 1310]]);
    P.fill(boot, { ...s0, col: "#1d0d12", shade: "#0a0307", shadeW: 26 });
    P.line(m([[528, 1210], [538, 1300], [532, 1400], [480, 1444]]), [0, 8, 7, 0], "#a4604a", { clip: boot });
    P.line(m([[508, 1183], [556, 1196], [604, 1183]]), [7, 8, 7], GOLD.base);
  });
  const body = [[572, 404, 1], [640, 440], [708, 404, 1], [800, 420], [878, 450], [896, 505], [846, 640], [800, 778], [826, 880], [870 + s(0, 16), 1030], [916 + s(1, 26), 1188, 1], [800 + s(2, 10), 1146], [716, 1184, 1], [672, 940], [642, 850, 1], [604, 940], [520 + blow + s(3, 10), 1170, 1], [430 + blow + s(3, 10), 1130], [260 + blow * 2 + s(4, 32), 1170, 1], [372 + blow + s(5, 16), 1030], [450, 880], [480, 778], [436, 640], [386, 505], [404, 450], [480, 420]];
  P.fill(body, { ...s0, col: COAT.base, col2: COAT.dark, grad: [640, 1180, 640, 520] });
  P.fill(body, { col: COAT.base, a1: 0, rim: "#d8532c", rimW: 5, rimDir: [-0.95, -0.3] });
  const B = { clip: body };
  // hard shade planes, then lit planes, then folds
  P.fill(sharp([[386, 505], [480, 560], [520, 700], [482, 778], [436, 640]]), { ...B, col: COAT.dark });
  P.fill(sharp([[560, 660], [640, 720], [720, 660], [700, 760], [640, 790], [580, 750]]), { ...B, col: COAT.dark });
  P.fill(sharp([[642, 850], [604, 940], [520, 1170], [560, 1000], [590, 860]]), { ...B, col: COAT.deep });
  P.fill(sharp([[714, 430], [842, 445], [888, 500], [820, 506], [764, 490]]), { ...B, col: COAT.lit, tex: 0.3 });
  P.fill(sharp([[760, 612], [856, 540], [822, 700], [796, 778], [758, 740]]), { ...B, col: COAT.lit });
  P.fill(sharp([[726, 830], [800, 840], [876, 1060], [910, 1180], [826, 1110], [760, 960]]), { ...B, col: COAT.lit });
  for (const q of [[[440, 560], [500, 640], [560, 690]], [[840, 560], [790, 645], [726, 692]], [[470, 700], [540, 740], [600, 748]], [[810, 700], [748, 744], [690, 750]], [[520, 830], [470, 980], [370, 1110]], [[560, 860], [530, 1000], [480, 1130]], [[750, 830], [790, 980], [860, 1140]], [[712, 880], [722, 1020], [742, 1150]]]) P.line(q, [0, 11, 0], COAT.deep, B);
  P.line([[916 + s(1, 26), 1188], [800 + s(2, 10), 1146], [716, 1184], [672, 940], [642, 850], [604, 940], [520 + blow + s(3, 10), 1170], [430 + blow + s(3, 10), 1130], [260 + blow * 2 + s(4, 32), 1170]], [2, 7, 6, 6, 5, 6, 6, 7, 2], GOLD.base);
  const bib = sharp([[570, 406], [640, 438], [710, 406], [694, 566], [640, 660], [586, 566]]);
  P.fill(bib, { col: SHIRT.base, ink: INK, inkW: 2.6, shade: SHIRT.dark, shadeW: 24, light: [-0.8, -0.4], tex: 0.15 });
  for (const y of [552, 584, 616]) P.fill(ring(640, y, 4.6), { col: GOLD.base, ink: INK, inkW: 1.4 });
  // lapels, brass piped
  for (const [m, lit] of [[same, COAT.dark], [flip, COAT.lit]]) {
    const lapel = m(sharp([[566, 398], [590, 562], [640, 660], [608, 696], [514, 562], [468, 520], [510, 500], [492, 438]]));
    P.fill(lapel, { col: lit, col2: COAT.base, grad: [500, 450, 620, 660], ink: INK, inkW: 3.2, tex: 0.3, rim: m === flip && rim ? rim : undefined, rimW: 6, rimDir: [0.9, -0.4] });
    P.line(m([[492, 441], [509, 498], [471, 521], [516, 560], [608, 688]]), [2, 5, 5, 5, 2], GOLD.base);
  }
  for (const m of [same, flip]) for (const [x, y] of [[592, 708], [596, 752]]) P.fill(ring(...m([[x, y]])[0], 11), { col: GOLD.base, ink: INK, inkW: 2.2, shade: GOLD.dark, shadeW: 8 });
  const belt = sharp([[474, 776], [640, 800], [806, 776], [810, 826], [640, 852], [470, 826]]);
  P.fill(belt, { col: "#1c0c14", ink: INK, inkW: 3, shade: "#0a0308", shadeW: 12 });
  P.fill(ring(640, 822, 30), { col: GOLD.base, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 14 });
  P.fill(ring(640, 822, 19), { col: "#f6e7bb", ink: INK, inkW: 1.6 });
  for (let i = 0; i < 12; i++) { const a = i / 1.91; P.line([[640 + 13 * Math.cos(a), 822 + 13 * Math.sin(a)], [640 + 18 * Math.cos(a), 822 + 18 * Math.sin(a)]], [2.4, 2.4], INK); }
  P.line([[640, 822], [640, 836]], [4, 1], "#a3121f"); // the belt dial reads 50
}

// the high collar and black stock under the chin, over the head
function stock(P) {
  P.with((x, y) => [x, y - 32], () => {
  const knot = [[560, 434], [640, 456], [720, 434], [716, 470], [662, 494], [640, 500], [618, 494], [564, 470]];
  P.fill(knot, { col: "#1e111c", ink: INK, inkW: 2.8, shade: "#0b050b", shadeW: 14 });
  for (const q of [[[566, 446], [604, 462], [628, 484]], [[714, 446], [676, 462], [652, 484]]]) P.line(q, [0, 6, 0], "#5a3a4c", { clip: knot });
  for (const m of [same, flip]) P.fill(m(sharp([[550, 410], [602, 446], [632, 488], [588, 484], [546, 452]])), { col: SHIRT.base, ink: INK, inkW: 2.8, shade: SHIRT.dark, shadeW: 14, light: [-0.6, -0.8] });
  P.fill(sharp([[640, 472], [658, 492], [640, 522], [622, 492]]), { col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 14 });
  P.fill(ring(636, 488, 3.6), { col: GOLD.hi });
  });
}

// the half cape off the left shoulder: the long flying part, behind the body
export function cape(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s = (i, k) => wind * k * Math.sin(t * 2.7 + i), b = -30 * wind;
  const q = [[580, 420, 1], [470, 410], [372, 446], [300, 530], [200 + b + s(0, 16), 650], [30 + b * 2 + s(1, 44), 712, 1], [160 + b + s(2, 20), 768], [52 + b * 2 + s(3, 40), 930, 1], [220 + b + s(4, 20), 902], [190 + b + s(5, 34), 1085, 1], [350 + s(6, 12), 930], [440 + s(7, 14), 1010, 1], [486, 800], [560, 560]];
  P.fill(q, cloth(rim, { col: CAPE.col, col2: CAPE.mid, grad: [330, 560, 290, 700], hard: 0.95, jag: 24, rimDir: [-0.9, -0.45] }));
  const on = { clip: q };
  // the lining turns out along the hem
  P.fill([[60 + b * 2 + s(1, 44), 716], [160 + b + s(2, 20), 760], [70 + b * 2 + s(3, 40), 915], [215 + b + s(4, 20), 872], [200 + b + s(5, 34), 1060], [352 + s(6, 12), 896], [436 + s(7, 14), 990], [470, 940], [350, 1000], [150, 1100], [0, 900], [0, 700]], { ...on, col: COAT.base, ink: INK, inkW: 2.6 });
  P.fill(sharp([[520, 430], [430, 560], [330, 660], [170 + b, 708], [330, 610], [430, 480]]), { ...on, col: CAPE.dark });
  P.fill(sharp([[550, 470], [500, 680], [396, 860], [300 + s(6, 12), 920], [420, 740], [480, 560]]), { ...on, col: CAPE.dark });
  P.fill(sharp([[470, 520], [380, 700], [220 + b, 880], [330, 700], [420, 540]]), { ...on, col: CAPE.mid });
  for (const f of [[[500, 450], [380, 620], [200 + b, 720]], [[540, 480], [440, 700], [260 + b, 890]], [[550, 540], [500, 740], [436, 930]], [[380, 500], [320, 570], [250, 620]]]) P.line(f, [0, 11, 0], CAPE.deep, on);
  P.line([[30 + b * 2 + s(1, 44), 712], [160 + b + s(2, 20), 768], [52 + b * 2 + s(3, 40), 930], [220 + b + s(4, 20), 902], [190 + b + s(5, 34), 1085], [350 + s(6, 12), 930], [440 + s(7, 14), 1010]], [2, 7, 4, 7, 4, 7, 2], GOLD.base);
}
// the drape of the half cape over that shoulder and arm, its clasp and chain
export function mantle(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s = (i, k) => wind * k * Math.sin(t * 3 + i), b = -20 * wind;
  const hem = [[204 + b * 2 + s(0, 14), 824, 1], [286 + b + s(1, 8), 838], [352 + b + s(2, 8), 806, 1], [408 + s(3, 6), 846], [486 + s(4, 6), 792, 1]];
  const q = [[578, 420, 1], [500, 402], [420, 420], [368, 466], [342, 552], [306 + b, 690], ...hem, [472, 690], [480, 566], [512, 482], [552, 456]];
  P.fill(q, cloth(rim, { col: CAPE.col, rimDir: [-0.85, -0.5] }));
  const on = { clip: q };
  // long folds falling from the shoulder
  P.fill([[452, 456], [424, 590], [352 + b, 806], [316 + b, 850], [366, 660], [404, 530]], { ...on, col: CAPE.mid });
  P.fill([[512, 470], [478, 600], [486, 792], [430, 846], [446, 660], [466, 540]], { ...on, col: CAPE.mid });
  P.fill([[392, 470], [352, 590], [262 + b, 780], [200 + b * 2, 830], [290 + b, 650], [334, 540]], { ...on, col: CAPE.mid });
  for (const f of [[[470, 446], [424, 610], [352 + b + s(2, 8), 806]], [[520, 462], [484, 590], [486 + s(4, 6), 792]], [[420, 446], [366, 580], [290 + b, 760]]]) P.line(f, [0, 8, 4], CAPE.dark, on);
  // the lining turned out along the front edge
  P.fill([[552, 456], [512, 482], [480, 566], [472, 690], [486 + s(4, 6), 792], [446, 700], [452, 570], [482, 492], [530, 446]], { col: COAT.base, ink: INK, inkW: 2.6, shade: COAT.deep, shadeW: 12 });
  P.line(hem, [3, 9, 6, 9, 3], GOLD.base);
  P.line(hem.map(([x, y]) => [x + 2, y - 18]), [0, 3, 2, 3, 0], GOLD.base, on);
  P.line([[578, 420], [500, 402], [420, 420], [368, 466]], [2, 7, 7, 2], GOLD.base);
  const chain = [[540, 446], [596, 516 + s(3, 3)], [680, 516 + s(3, 3)], [738, 448]];
  P.line(chain, [8, 8, 8], INK); P.line(chain, [4.4, 4.4, 4.4], GOLD.base);
  for (const [x, y] of [[540, 446], [738, 448]]) {
    P.fill(ring(x, y, 19), { col: GOLD.base, ink: INK, inkW: 2.8, shade: GOLD.dark, shadeW: 13 });
    P.fill(ring(x, y, 7), { col: "#a3121f", ink: INK, inkW: 1.4 });
  }
}

// ---- hands and arms -----------------------------------------------------------------------------------------------------------------
// a gloved hand pinching a chess king. (x, y) the pinch point, k scale, rot radians, mirror: the hand comes from the left
export function pinch(P, o = {}) {
  const { x = 404, y = 506, k = 1, rot = 0, mirror = true, held = "king", tone = "gold", rim = RIM } = o;
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k, mx = mirror ? -1 : 1, w = { ...GLOVE, inkW: 3, shadeW: 16 * k, rim: rim ?? undefined, rimW: 5, rimDir: [-0.9 * mx, -0.4] };
  P.with((X, Y) => [x + (mx * X * c - Y * s), y + (mx * X * s + Y * c), k], () => {
    // ring and little finger curl behind, then the palm, then the two that pinch
    for (const [dx, dy] of [[36, 6], [26, -14]]) P.fill([[dx + 10, 56 + dy], [dx - 20, 36 + dy], [dx - 40, 38 + dy], [dx - 36, 56 + dy], [dx - 6, 74 + dy]], { ...w, col: "#dccfc0" });
    P.fill([[20, 24], [64, 34], [88, 70], [80, 118], [44, 136], [18, 112], [6, 66]], w);
    if (held) piece(P, held, -52, 118, 232, { tone, ink: 3.4 * k });
    P.fill([[36, 36], [10, 14], [-20, 2], [-48, -2], [-68, 8], [-66, 22], [-46, 24], [-24, 26], [0, 38], [20, 62]], w); // index
    P.fill([[44, 66], [16, 48], [-8, 40], [-34, 38], [-48, 48], [-40, 62], [-20, 60], [2, 70], [26, 88]], w); // middle
    P.fill([[50, 124], [16, 116], [-14, 100], [-44, 78], [-66, 66], [-76, 76], [-70, 90], [-46, 104], [-22, 126], [8, 146], [36, 148]], w); // thumb
    for (const q of [[[40, 52], [58, 80], [60, 108]], [[26, 58], [46, 86]], [[-24, 4], [-22, 22]], [[-8, 42], [-6, 58]], [[-42, 80], [-34, 96]]]) P.line(q, [0, 2.6, 0], INK, { a1: 0.8 });
    P.fill([[22, 126], [80, 104], [102, 146], [44, 176]], { col: SHIRT.base, ink: INK, inkW: 3, shade: SHIRT.dark, shadeW: 14 });
    P.line([[30, 140], [88, 118]], [5, 5], GOLD.base);
  });
}
function fist(P, x, y, dir) {
  const m = (p) => p.map(([u, v, c]) => [x + u * dir, y + v, c]), w = { ...GLOVE, inkW: 3, shadeW: 16 };
  P.fill(m([[-30, -6], [30, -8], [38, 36], [28, 76], [4, 92], [-24, 82], [-36, 44]]), w);
  P.fill(m([[22, 14], [42, 34], [40, 64], [28, 70], [20, 44], [10, 26]]), w);
  for (const q of [[[-24, 56], [-10, 82]], [[-10, 50], [6, 84]], [[6, 52], [20, 76]]]) P.line(m(q), [0, 2.6, 0], INK);
}
function sleeve(P, shoulder, elbow, wrist, o) {
  const { rim = RIM } = o, s0 = cloth(rim, { col: COAT.base, col2: COAT.dark, grad: [shoulder[0], shoulder[1], elbow[0], elbow[1] + 120], rimW: 7, rimDir: [0.8, -0.6] });
  const q = limb(P, shoulder, elbow, wrist, 128, 108, 84, s0);
  limb(P, [mix(shoulder[0], elbow[0], 0.45), mix(shoulder[1], elbow[1], 0.45) + 30], [elbow[0] + 4, elbow[1] + 28], [wrist[0] + 2, wrist[1] + 26], 12, 56, 40, { clip: q, col: COAT.deep });
  for (const k of [-26, 6, 36]) P.line([[elbow[0] - 46, elbow[1] + k - 22], [elbow[0] - 6, elbow[1] + k * 0.4], [elbow[0] + 32, elbow[1] + k + 6]], [0, 8, 0], COAT.deep, { clip: q });
  P.line([[shoulder[0], shoulder[1] - 30], [mix(shoulder[0], elbow[0], 0.5) + 18, mix(shoulder[1], elbow[1], 0.5) - 22], [elbow[0] + 16, elbow[1] - 24]], [0, 9, 0], COAT.lit, { clip: q });
  const at = (u) => [mix(wrist[0], elbow[0], u), mix(wrist[1], elbow[1], u)];
  const cuff = limb(P, at(0), at(0.14), at(0.28), 92, 110, 122, cloth(rim, { col: COAT.lit, inkW: 3, rimW: 6, rimDir: [0.8, -0.6] }));
  P.line([cuff[2], cuff[3]], [7, 7], GOLD.base);
}
// where the calliper sits for this head: between its jaws on the right-hand eye
const atEye = (o) => { const [x, y] = eyePoint(o, 1); return { x: x + 4, y, k: 1, rot: -0.13 + (o.roll ?? 0), gap: o.gap ?? 80, rim: o.rim }; };

// left arm: hangs, or (pose "move") holds the king at o.hand. right arm: holds the calliper to the eye, or hangs
export function arms(P, o = {}) {
  if (o.pose !== "move") {
    sleeve(P, [456, 478], [392, 700], [382, 900], o);
    fist(P, 380, 906, 1);
  }
  if (o.calliper === false) {
    sleeve(P, [826, 478], [906, 700], [912, 900], o);
    fist(P, 914, 906, -1);
  }
}
// pose "move": drawn after the mantle, so the king is out in front of everything on that side
export function holdingArm(P, o = {}) {
  const [x, y] = o.hand ?? [404, 506], b = 2 * Math.sin((o.t ?? 0) * 2.1);
  sleeve(P, [452, 500], [mix(452, x, 0.5) - 144, Math.max(y + 186, 700)], [x - 80, y + 182 + b], o);
  pinch(P, { ...o, x, y: y + b, k: 1.28, held: o.held === undefined ? "king" : o.held });
}
function calliperArm(P, o) {
  const c = atEye(o), wrist = calliperFrame(c)(132, 222);
  sleeve(P, [834, 486], [wrist[0] + 104, Math.max(wrist[1] + 190, 610)], [wrist[0] + 2, wrist[1] + 4], o);
  calliper(P, { ...c, hand: true });
}

// ---- the whole --------------------------------------------------------------------------------------------------------------------
// the character in sheet space. o: everything head() takes, plus pose "stand" | "move", hand [x, y] and held (piece kind or null)
// for the king, calliper (true), gap (jaw opening, 80), glint 0..1 on the calliper's eye
export function bust(P, o = {}) {
  const t = o.t ?? 0, rim = o.rim === undefined ? RIM : o.rim, b = { ...o, t, rim };
  const h = { ...o, t, dy: (o.dy ?? 0) + 1.4 * Math.sin(t * 2.1) };
  P.boil = Math.floor(t * 8) % 3;
  P.with((x, y) => [x, y + LIFT], () => {
    cape(P, b);
    coatBack(P, b);
    coat(P, b);
  });
  P.with((x, y) => [x, y + LIFT], () => head(P, h));
  P.with((x, y) => [x, y + LIFT], () => { stock(P); });
  P.with((x, y) => [x, y + LIFT], () => {
    arms(P, b);
    mantle(P, b);
    if (b.pose === "move") holdingArm(P, b);
  });
  // drawn in the eye's own place, which already counts LIFT
  if (o.calliper !== false) calliperArm(P, { ...h, rim, pose: o.pose });
  if (o.glint) { const [x, y] = eyePoint(h, 1); glint(P, x - 46, y - 44, o.glint); }
}
// standing: (x, y) is the point between the soles, h the height in sheet px. h 240 (a third of the frame) to 700+
export function figure(P, { x = 640, y = 700, h = 640, ...o } = {}) {
  const k = h / (FEET - TOP), from = P.queue.length;
  P.with((px, py) => [x + (px - CX) * k, y + (py - FEET) * k, k], () => bust(P, o));
  // line widths follow the rig; the fills' ink, shade and rim are in sheet px and have to be thinned here
  const f = Math.max(0.4, Math.min(1, k * 1.7)), g = Math.min(1, k * 1.3);
  for (const d of P.queue.slice(from)) {
    if (d.line) continue;
    d.inkW = (d.inkW ?? 0) * f; d.rimW = (d.rimW ?? 4) * f; d.shadeW = (d.shadeW ?? 10) * g; if (d.soft) d.soft *= g;
  }
}
// where a point of the figure's own coordinates lands, for effects on the hand or the eyes
export const figurePoint = (px, py, { x = 640, y = 700, h = 640 } = {}) => [x + (px - CX) * h / (FEET - TOP), y + (py - FEET) * h / (FEET - TOP)];

// the whole figure as flat shapes, for silhouettes (bust coordinates)
const down = (q) => q.map(([x, y, c]) => [x, y + LIFT, c]);
export const SILHOUETTE = [
  down([[580, 420, 1], [372, 446], [300, 530], [170, 650], [-30, 712, 1], [130, 768], [-8, 930, 1], [190, 902], [160, 1085, 1], [350, 930], [440, 1010, 1], [486, 800], [560, 560]]),
  down([[455, 640], [380, 880], [28, 1220, 1], [256, 1214], [266, 1350, 1], [500, 1160], [640, 1000], [770, 1170], [900, 1340, 1], [916, 1216], [1070, 1270, 1], [884, 880], [825, 640]]),
  down([[572, 404, 1], [404, 450], [386, 505], [436, 640], [480, 778], [450, 880], [208, 1170, 1], [494, 1170, 1], [642, 850, 1], [716, 1184, 1], [916, 1188, 1], [826, 880], [800, 778], [896, 505], [878, 450], [708, 404]]),
  down([[540, 800], [644, 800], [560, 1190], [546, 1466, 1], [424, 1466, 1], [470, 1400], [478, 1180]]),
  down([[640, 800], [740, 800], [806, 1180], [812, 1400], [858, 1466, 1], [734, 1466, 1], [686, 1180]]),
  down(CAP.map(([x, y, c]) => { const p = big(x, y); return [p[0], p[1], c]; })),
  down([[560, 120], [720, 120], [780, 190], [790, 320], [720, 420], [640, 450], [560, 420], [490, 320], [520, 180]].map(([x, y]) => big(x, y).slice(0, 2))),
  // the calliper and the arm that holds it
  down([[668, 188, 1], [798, 162, 1], [782, 118, 1], [830, 116, 1], [868, 372], [890, 420], [1000, 620], [920, 700], [860, 560], [820, 400], [812, 300], [680, 278, 1]]),
];
export { turn };

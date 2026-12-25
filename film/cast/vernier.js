// VERNIER, an original: the seal as the examiner who measures everything and never guesses. Ink-black hair combed flat and parted,
// one pale streak; pale gold eyes with a dial in them; a brass calliper held at the eye; oxblood coat, ivory half cape, white
// gloves, a chess king. Drawn on the 1280 x 720 sheet, head where seal-head.js puts it, soles at y = FEET.
import { mix } from "../painter.js";
import { both, CX, flip, hash, sealHead, turn } from "./seal-head.js";
import { piece } from "./vernier-pieces.js";

const INK = "#140b12";
const HAIR = { base: "#140f18", lit: "#2c1f2c", sheen: "#76566a" };
const PALE = { col: "#f3ead6", shade: "#bfa596" };
const COAT = { base: "#6d1522", lit: "#98252c", dark: "#3f0a17", deep: "#22050e" };
const CAPE = { col: "#f1e4c6", mid: "#d9bc95", dark: "#a8765c", deep: "#74463f" };
const SHIRT = { base: "#f4ead6", dark: "#bd9c8e" };
const GOLD = { base: "#dda846", dark: "#86551d", hi: "#fff1bc" };
const FUR = { base: "#e6e1e6", pale: "#fbf7f2", dark: "#b7a6bd", cream: "#fdebcd" }; // the island pup's own white and lilac shade
const RIM = "#ffab45";
export const NAME = "Vernier";
// the head is drawn large about the chin, and the bust sits LIFT lower so that it fits the frame at camera identity
const HEAD_K = 1.17, LIFT = 60, DROP = 24; // DROP sinks the head into the collar
export const FEET = 1150 + LIFT, TOP = 20; // flipper soles and hair top, in bust coordinates
const big = (x, y) => [CX + (x - CX) * HEAD_K, 400 + DROP + (y - 400) * HEAD_K, HEAD_K];
// where a point of the head's own coordinates lands in the bust, after the head's turn
const onHead = (o, x, y, z = 16) => { const p = big(...turn(o)(x, y, z)); return [p[0], p[1] + LIFT]; };
const EYE_X = 82, EYE_Y = 210, RX = 37; // wide-set, long and narrow
// an eye in bust coordinates, for cameras and effects. side -1 the left of the screen, 1 the right (the measured one)
export const eyePoint = (o = {}, side = 1) => onHead(o, CX + EYE_X * side, EYE_Y + 3);
export const EYE_L = eyePoint({}, -1), EYE_R = eyePoint({}, 1);
// where the heavy lid crosses: y from the eye centre at the outer and inner corners, and how hard the brow drops to the nose
const FACE = {
  shut: { outer: 0, inner: 0, brow: 8, dial: 0, glow: 0 },
  calm: { outer: -13, inner: -3, brow: 10, dial: 0.35, glow: 0.5 },
  power: { outer: -15, inner: 0, brow: 13, dial: 1, glow: 1.3 },
  reveal: { outer: -19, inner: -6, brow: 14, dial: 1, glow: 2.1 },
};
const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);
const same = (p) => p;

// the seal's skull: a wide round dome whose base runs straight down into the collar, so there is no neck
const DOME = both([[640, 102], [590, 106], [544, 122], [508, 154], [486, 195], [478, 240], [470, 286], [460, 330], [462, 374], [490, 408], [560, 428], [640, 434]]);

// ---- hair: combed flat onto the crown, parted, one pale streak -----------------------------------------------------------------------
const CAP = [
  [486, 250, 1], [479, 184], [492, 126], [524, 84], [576, 60, 1], [606, 46], [674, 44], [740, 64], [790, 104], [816, 158], [820, 220], [814, 288, 1],
  [793, 236], [776, 190, 1], [742, 166], [690, 160], [636, 146], [592, 106, 1], [566, 146], [538, 166], [512, 196], [500, 232],
];
export function hair(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, w = wind * 2 * Math.sin(t * 5.2);
  const cap = CAP.map(([x, y, c], i) => (i === 11 ? [x + w, y + w, c] : [x, y, c]));
  const on = { z: 12, clip: cap, wob: 0 };
  P.fill(cap, { z: 12, col: HAIR.base, col2: HAIR.lit, grad: [640, 180, 720, 70], hard: 0.6, jag: 22, ink: INK, inkW: 3.4, rim: rim ?? undefined, rimW: 7, rimDir: [0.85, -0.52], wob: 0.3 });
  P.fill(sharp([[606, 58], [668, 50], [732, 66], [782, 104], [762, 97], [754, 89], [732, 92], [714, 74], [694, 86], [669, 64], [644, 82], [628, 66]]), { ...on, col: HAIR.sheen });
  P.fill(sharp([[496, 160], [516, 120], [552, 90], [531, 116], [541, 120], [516, 140], [521, 147], [501, 172]]), { ...on, col: HAIR.sheen, a1: 0.85 });
  for (let i = 0; i < 11; i++) {
    const u = i / 10, q = [[592 + 6 * u, 74 + 50 * u], [mix(724, 670, u) + 5 * hash(i), mix(44, 160, u)], [mix(824, 752, u), mix(222, 172, u)]];
    P.line(q, [0, 1.6 + hash(i + 3), 1.5, 0], i % 3 ? "#4d394a" : "#040208", on);
  }
  for (let i = 0; i < 6; i++) {
    const u = i / 5;
    P.line([[582 - 4 * u, 68 + 34 * u], [mix(512, 556, u), mix(86, 150, u)], [mix(482, 510, u), mix(190, 214, u)]], [0, 1.6, 1.3, 0], i % 2 ? "#4d394a" : "#040208", on);
  }
  P.line([[592, 108], [588, 84], [594, 64], [606, 50]], [4, 3, 2, 0], "#040208", on);
  // one pale lock, combed from the part and swept down to the far temple, sharp at both ends
  const lock = [[594, 98, 1], [640, 84], [704, 92], [762, 126], [800, 172], [814, 224, 1], [780, 182], [736, 144], [682, 116], [634, 106]];
  P.fill(lock, { z: 13, col: PALE.col, shade: PALE.shade, shadeW: 9, light: [0.3, -1], ink: INK, inkW: 1.6, wob: 0.3 });
  for (const q of [[[618, 98], [684, 100], [752, 134], [792, 178]], [[650, 90], [712, 104], [762, 136]], [[688, 108], [748, 146], [806, 208]]]) P.line(q, [0, 3, 2.4, 0], HAIR.base, { z: 13 });
  // comb tracks running on beside it
  for (const q of [[[604, 72], [690, 64], [782, 126]], [[598, 112], [690, 128], [756, 160], [790, 214]], [[596, 120], [670, 144], [736, 162]]]) P.line(q, [0, 3, 2.4, 0], "#8a6a80", on);
}

// ---- eyes: pale gold, a measuring dial inside -----------------------------------------------------------------------------------------
// the iris on its own, for the eyes and for an extreme close-up. dial 0..1: the needle spins down and locks on 50 at 1
export function dialEye(P, x, y, R, o = {}) {
  const { dial = 1, t = 0, z = 16, clip, clipZ, dir = 1, glow = 1, one = false, pupil = 1 } = o, b = { z, clip, clipZ, wob: 0, step: 1.2, inkV: 0 };
  const free = 1 - Math.min(1, dial), lock = dial >= 1, a = Math.PI / 2 + dir * (free * free * 11 + (lock ? 0 : 0.6 * Math.sin(t * 3)));
  const at = (r, th) => [x + r * R * Math.cos(th), y + r * R * Math.sin(th)];
  P.fill(ring(x, y, R, R * 1.04, 24), { ...b, col: "#fbeeae", col2: "#9a7a36", grad: [x, y + R * 0.6, x, y - R * 0.75], ink: "#3b2608", inkW: Math.max(1.4, R * 0.15) });
  P.line([...ring(x, y, R * 0.6, R * 0.6, 20), at(0.6, 0)], [R * 0.09, R * 0.09], "#8d6b24", { ...b, a1: 0.85 });
  for (let i = 0; i < 20; i++) {
    const th = (i / 20) * 6.2832 + free * 1.7 * dir, long = i % 5 === 0;
    P.line([at(long ? 0.58 : 0.72, th), at(0.93, th)], [R * (long ? 0.11 : 0.07), R * (long ? 0.11 : 0.07)], "#3b2608", b);
  }
  P.fill(ring(x, y, R * 0.25 * pupil, R * 0.25 * (0.3 + 0.7 * pupil)), { ...b, col: "#1a0f06" });
  P.line([at(-0.3, a), at(0.86, a)], [R * 0.2, R * 0.06], "#1a0f06", b);
  P.fill(ring(x, y, R * 0.09), { ...b, col: "#fff1bc" });
  if (lock && !one) P.fill(ring(...at(0.86, a), R * 0.13), { ...b, col: [2.4, 2.1, 1.3] });
  P.fill(ring(x - R * 0.4, y - R * 0.42, R * (one ? 0.11 : 0.2)), { ...b, col: [1.8, 1.75, 1.55] });
  if (!one) P.fill(ring(x + R * 0.42, y + R * 0.34, R * 0.09), { ...b, col: [1.5, 1.4, 1] });
  if (glow > 0) P.fill(ring(x, y, R * 2.4, R * 1.5), { z, col: [0.14 * glow, 0.11 * glow, 0.04 * glow], add: 1, soft: R * 1.3, wob: 0 });
}
// one eye in head coordinates: long, a heavy lid slanting down to the nose, a sharp brow. side -1 left of the screen, 1 right
export function eye(P, side, o = {}) {
  const f = FACE[o.expression ?? "calm"], look = o.look ?? [0, 0], open = f.dial || f.glow ? 1 - (o.blink ?? 0) : 0;
  const m = side < 0 ? same : flip, cx = CX - EYE_X, cy = EYE_Y, z = 16, k = f.brow;
  // the brow: a black blade, high at the temple, driven down onto the inner corner
  P.fill(m([[cx - 42, cy - 27, 1], [cx - 14, cy - 41 + k * 0.3, 1], [cx + 38, cy - 28 + k, 1], [cx + 36, cy - 17 + k, 1], [cx - 12, cy - 30 + k * 0.3]]), { z: 18, col: HAIR.base, ink: INK, inkW: 1.4, wob: 0 });
  if (open < 0.2) { // shut: two hard lines, still slanted
    P.line(m([[cx - 36, cy - 4], [cx - 8, cy + 8], [cx + 31, cy + 9]]), [3, 9, 5], INK, { z });
    return;
  }
  const O = [cx - 39, cy + f.outer - 2], I = [cx + 33, cy + f.inner + 3];
  const lidAt = (u) => [mix(O[0], I[0], u), mix(O[1], I[1], u) - 4 * Math.sin(Math.PI * u) + (1 - open) * 22];
  const top = [0, 0.25, 0.5, 0.75, 1].map(lidAt);
  const low = [[cx + 24, cy + 16], [cx + 6, cy + 23], [cx - 16, cy + 22], [cx - 31, cy + 12]];
  const shape = m([[...top[0], 1], ...top.slice(1, -1), [...top[4], 1], ...low]);
  // the upper lid itself, heavy, over the top of the eye
  P.fill(m([[O[0], O[1], 1], [cx - 22, cy - 30 + k * 0.3], [cx + 10, cy - 28 + k * 0.6], [I[0], I[1], 1], ...[...top].reverse().slice(1, -1)]), { z, col: FUR.dark, wob: 0 });
  P.line(m([[cx - 32, cy - 26], [cx - 6, cy - 30 + k * 0.4], [cx + 26, cy - 17 + k * 0.7]]), [0, 2.4, 0], INK, { z, a1: 0.8 });
  P.fill(shape, { z, col: "#efe6d6", ink: INK, inkW: 2, wob: 0, step: 2 });
  const c = m([[cx + 3, cy + 2]])[0];
  dialEye(P, c[0] + look[0], c[1] + look[1], 21, { one: true, dial: o.dial ?? f.dial, t: o.t, z, clip: shape, dir: -side, glow: f.glow * (o.glow ?? 1), pupil: o.pupil });
  // the lid's shadow falls across the eye
  P.fill(m([...[...top].map(([x, y]) => [x, y - 4]), ...[...top].reverse().map(([x, y]) => [x, y + 9])]), { z, clip: shape, wob: 0, col: "#3a1c34", a1: 0.55 });
  P.line(m([[O[0] - 9, O[1] - 6], ...top]), [0, 7, 10, 10, 9, 5], INK, { z, step: 2 });
  P.line(m([[cx - 24, cy + 23], [cx + 4, cy + 27], [cx + 24, cy + 20]]), [0, 2.6, 0], INK, { z });
}

// ---- the calliper: its own coordinates put the measured eye at (0, 0) and the beam to the right of it --------------------------------
const calliperFrame = (o) => {
  const { x, y, k = 1, rot = -0.13 } = o, c = Math.cos(rot) * k, s = Math.sin(rot) * k;
  return (X, Y) => [x + X * c - Y * s, y + X * s + Y * c, k];
};
// (x, y) the point between the jaws, k scale, rot radians, gap the opening of the jaws, hand: draw the glove that holds it
export function calliper(P, o = {}) {
  const { gap = 92, hand = false } = o, top = -46, low = top + gap, ink = 2.8;
  const brass = { col: GOLD.base, ink: INK, inkW: ink, shade: GOLD.dark, shadeW: 8, light: [-0.7, -0.7], wob: 0 };
  const frame = calliperFrame({ x: 0, y: 0, ...o });
  P.with(frame, () => {
    if (hand) gripBack(P, low);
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
    if (hand) gripFront(P, low, o);
  });
}
const GLOVE = { col: SHIRT.base, shade: SHIRT.dark, ink: INK, inkV: 0.5 };
// calliper coordinates. low = the slider's jaw
function gripBack(P, low) {
  // the three curled fingers, seen as one shape past the beam
  const q = [[136, low + 58], [96, low + 54], [74, low + 68], [84, low + 84], [72, low + 96], [84, low + 110], [74, low + 124], [92, low + 138], [134, low + 140]];
  P.fill(q, { col: "#dccfc0", ink: INK, inkW: 3.2, shade: SHIRT.dark, shadeW: 14, wob: 0 });
  for (const y of [84, 110]) P.line([[84, low + y], [112, low + y - 4]], [2.8, 0], INK, { wob: 0 });
}
function gripFront(P, low, o) {
  const w = { ...GLOVE, inkW: 3, shadeW: 14, rim: o.rim === null ? undefined : o.rim ?? RIM, rimW: 4.5, rimDir: [0.9, -0.4] };
  P.fill([[108, low + 42], [146, low + 52], [162, low + 88], [156, low + 132], [132, low + 150], [102, low + 132], [92, low + 92], [96, low + 56]], w); // the palm joins thumb to forefinger
  digit(P, [[142, low + 118], [118, low + 92], [94, low + 72], [66, low + 70]], [38, 30, 24, 16]); // thumb, wrapped over the beam
  digit(P, [[146, low + 60], [128, low + 30], [100, low + 20], [70, low + 30]], [32, 26, 22, 15]); // forefinger, over the slider
  P.line([[130, low + 76], [144, low + 102], [138, low + 130]], [0, 2.4, 0], INK);
  P.fill(sharp([[104, low + 138], [152, low + 126], [172, low + 164], [124, low + 184]]), { col: SHIRT.base, ink: INK, inkW: 3, shade: SHIRT.dark, shadeW: 12 });
  P.line([[112, low + 152], [160, low + 138]], [5, 5], GOLD.base);
  P.fill(ring(142, low + 158, 4.5), { col: GOLD.hi, ink: INK, inkW: 1.4 });
}

// the cold glint: a hard four-point star. g 0..1
export function glint(P, x, y, g, size = 70) {
  if (g <= 0) return;
  const s = size * g, star = (th) => [[x - s, y, 1], [x - th, y - th, 1], [x, y - s * 0.62, 1], [x + th, y - th, 1], [x + s, y, 1], [x + th, y + th, 1], [x, y + s * 0.62, 1], [x - th, y + th, 1]];
  P.fill(ring(x, y, s * 0.7), { col: [0.9, 0.75, 0.35], add: 1, soft: s * 0.6, a1: 0.5 * g, wob: 0 });
  P.fill(star(s * 0.035), { col: [3, 2.8, 2.1], add: 0.6, wob: 0 });
  P.fill(ring(x, y, s * 0.1), { col: [3, 3, 2.6], wob: 0 });
}

// only the muzzle, nose and whiskers of the shared head: its skull is a fighter's, too straight for this seal
// whiskers (z 34) are cut short and every other one dropped: long ones read as a cat
const nib = (p) => p.map(([x, y, ...r]) => [CX + (x - CX) * 0.8, 254 + (y - 254) * 0.8, ...r]); // the pup's nose is small
const muzzleOf = (P) => {
  let n = 0;
  return {
    fill: (p, o) => o.z >= 26 && P.fill(o.z === 40 ? nib(p) : p, o),
    line: (p, w, col, o = {}) => {
      if (o.z === 34) { if (n++ % 4 < 2) P.line([p[0], p[1], [mix(p[1][0], p[2][0], 0.2), mix(p[1][1], p[2][1], 0.2)]], w, col, o); }
      else if (o.z > 26) P.line(o.z === 40 ? nib(p) : p, w, col, o);
    },
  };
};
const broad = (x, y) => [CX + (x - CX) * 1.27, 273 + (y - 262) * 1.06, 1.12];

// the mascot as the island shows it, base at (x, y): crown, shut eyes, blush, w mouth, blue flippers
export function pupFace(P, x, y, s) {
  const at = (u, v) => [x + u * s, y + v * s];
  for (const d of [-1, 1]) {
    P.line([at(d * 30, -4), at(d * 20, 3), at(d * 10, -4)], [3 * s, 5 * s, 3 * s], INK);
    P.fill(ring(...at(d * 30, 14), 10 * s, 7 * s), { col: "#ee8a92", a1: 0.8, wob: 0 });
    for (let i = 0; i < 3; i++) P.line([at(d * (13 + 2 * i), 10 + 5 * i), at(d * (20 + 2 * i), 9 + 5 * i)], [2 * s, 2 * s], "#4a3438");
  }
  P.fill(ring(...at(0, 6), 6 * s, 4.5 * s), { col: INK, wob: 0 });
  P.line([at(-12, 14), at(-6, 19), at(0, 12), at(6, 19), at(12, 14)], [0, 3.4 * s, 3 * s, 3.4 * s, 0], INK);
}
export function pup(P, x, y, s) {
  const at = (u, v, c) => [x + u * s, y + v * s, c], o = { ink: INK, inkW: Math.max(2, 3 * s), shade: "#c9b6c8", shadeW: 26 * s, light: [0.4, -0.9], rim: RIM, rimW: 6 * s, rimDir: [0.9, -0.4] };
  P.fill([at(-52, -60), at(10, -84), at(62, -50), at(70, -14), at(40, 4), at(-30, 4), at(-66, -20)], { ...o, col: "#fdf8f2" });
  for (const d of [-1, 1]) P.fill([at(d * 44, -30), at(d * 82, -22), at(d * 108, 2), at(d * 98, 12), at(d * 66, 6), at(d * 40, -8)], { ...o, col: "#7b9fd6", shade: "#47659c", shadeW: 12 * s });
  P.fill(ring(x, y - 84 * s, 56 * s, 52 * s, 24), { ...o, col: "#fdf8f2" });
  P.fill([at(-36, -122, 1), at(-44, -160, 1), at(-18, -140, 1), at(0, -172, 1), at(18, -140, 1), at(44, -160, 1), at(36, -122, 1), at(0, -130)], { col: "#ffd34a", ink: INK, inkW: Math.max(2, 2.6 * s), shade: "#c98a1c", shadeW: 10 * s });
  pupFace(P, x, y - 82 * s, s);
}

// o: t, wind, yaw, pitch, roll, dx, dy (head rig), expression "shut" | "calm" | "power" | "reveal", dial 0..1 (null: by expression), glow,
// rim (colour, null for none), look [x, y] px, blink 0..1, hair false for the bare head
export function head(P, o = {}) {
  const name = o.expression ?? "calm", rim = o.rim === undefined ? RIM : o.rim, q = { ...o, rim };
  P.with(big, () => P.with(turn(o), () => {
    const on = { clip: DOME, wob: 0 };
    P.fill(DOME, { col: FUR.base, col2: FUR.pale, grad: [640, 130, 640, 340], ink: INK, inkW: 4, inkV: 0.5, rim: rim ?? undefined, rimW: 9, rimDir: [0.92, -0.35], tex: 0.22 });
    // hard two-tone: the side away from the sun, the hair's shadow, under the muzzle, the chin under the collar
    P.fill([[460, 190], [510, 200], [500, 250], [510, 306], [536, 356], [566, 396], [590, 450], [460, 450]], { ...on, col: FUR.dark });
    P.fill([[490, 210], [520, 150], [590, 108], [616, 140], [680, 154], [726, 162], [760, 184], [790, 240], [830, 100], [460, 100]], { ...on, z: 9, col: "#8d769a", a1: 0.5 });
    const muzzle = both([[640, 252], [600, 244], [552, 254], [526, 288], [530, 330], [564, 360], [604, 368], [640, 362]]);
    P.fill(both([[640, 386], [580, 378], [534, 352], [500, 376], [520, 450], [640, 450]]), { ...on, col: FUR.dark });
    P.fill(muzzle, { ...on, z: 20, col: "#f3eeee" });
    P.line([[540, 336], [566, 361], [604, 369], [640, 363], [676, 369], [714, 361], [740, 336]], [0, 2, 2.4, 1.6, 2.4, 2, 0], "#9c8494", { z: 20 });
    for (const m of [same, flip]) {
      for (let i = 0; i < 12; i++) {
        const a = hash(i), b = hash(i + 50), [x, y, dx, dy] = i < 5 ? [548 + 80 * a, 128 + 30 * b, -6, -6 + 6 * a] : [492 + 34 * a, 270 + 90 * b, 3, 11];
        P.line(m([[x, y], [x + dx * 0.5 + 1, y + dy * 0.5], [x + dx, y + dy]]), [0, 2, 0], "#9a889e", { ...on, z: 8 });
      }
      // the pup's blush
      const bl = m([[532, 258]])[0];
      P.fill(ring(bl[0], bl[1], 24, 12), { z: 20, clip: DOME, col: "#e0646e", a1: 0.45, wob: 0 });
      for (let i = -1; i <= 1; i++) P.line(m([[534 + i * 12, 251], [526 + i * 12, 265]]), [0, 2.6, 0], "#ffc0b4", { z: 20 });
    }
    for (const m of [same, flip]) { // the whisker pads stand off the face: a shade under each, a line round it
      P.fill(m([[530, 330], [564, 360], [604, 368], [636, 362], [620, 384], [576, 384], [540, 362]]), { z: 20, col: FUR.dark, a1: 0.55, soft: 3, wob: 0 });
      P.line(m([[594, 246], [552, 256], [528, 288], [531, 328], [562, 357], [602, 366]]), [0, 2.2, 2.8, 2.2, 0], "#9c8494", { z: 20 });
    }
    P.with(broad, () => sealHead(muzzleOf(P), { pal: { pale: "#f7f1ee", light: "#e2dade", dark: FUR.dark, fur: FUR.base, nose: "#2a2830" }, open: 0, four: false, grin: 0, t: o.t ?? 0 }));
    // the mouth: the pup's small w, closed
    const still = name === "calm" || name === "shut";
    P.line([[640, 297], [640, 310]], [2.8, 2.4], INK, { z: 30 });
    if (o.mouth === "open") { // the one time he raises his voice
      P.fill([[610, 312, 1], [626, 314], [640, 309], [654, 314], [672, 306, 1], [662, 336], [640, 348], [618, 334]], { z: 30, col: "#2a0a10", ink: INK, inkW: 3, wob: 0 });
      P.fill([[624, 336], [640, 330], [656, 336], [640, 345]], { z: 30, col: "#c2525a", wob: 0 });
    } else P.line(still ? [[612, 312], [625, 317], [640, 309], [655, 317], [668, 312]] : [[612, 315], [626, 314], [640, 309], [656, 312], [674, 303]], [0, 3.6, 3, 3.6, 0], INK, { z: 30 });
    P.line([[622, 331], [640, 334], [658, 331]], [0, 2.4, 0], INK, { z: 24, a1: 0.7 });
    if (o.hair !== false) hair(P, q);
    eye(P, -1, o); eye(P, 1, o);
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

// long lower halves are squashed to seal proportions
const squat = (x, y) => [x, y > 620 ? 620 + (y - 620) * 0.68 : y, 1];
// the coat is one seal-shaped bell to the floor: sloping shoulders, round belly
const bellOf = (t, wind) => {
  const s = (i, k) => wind * k * Math.sin(t * 2.2 + i), b = -22 * wind;
  return [[572, 404, 1], [640, 440], [708, 404, 1], [792, 424], [850, 486], [884, 590], [918, 730], [952, 890], [962 + s(0, 8), 1010], [942 + s(1, 12), 1100, 1], [858 + s(2, 8), 1124], [770, 1106], [686, 1128, 1], [640, 1060, 1], [594, 1128, 1], [510, 1106], [422 + b, 1126], [330 + b * 2 + s(3, 20), 1106, 1], [316 + b, 1000], [336, 880], [374, 720], [406, 578], [436, 480], [492, 424]];
};
// flipper boots splayed under the hem, and the tip of a tail
function flippers(P, rim) {
  const o = { col: "#2a141c", ink: INK, inkW: 3.6, shade: "#100509", shadeW: 18, rim: rim ?? undefined, rimW: 7, rimDir: [0.7, -0.7] };
  for (const m of [same, flip]) {
    P.fill(m([[668, 1080], [738, 1084], [806, 1108], [872, 1128, 1], [850, 1142, 1], [880, 1158, 1], [830, 1154], [820, 1168, 1], [770, 1150], [704, 1158], [650, 1136], [634, 1100]]), o);
    for (const q of [[[776, 1116], [848, 1138]], [[756, 1130], [818, 1160]]]) P.line(m(q), [1, 4, 0], "#a4604a");
  }
}
function tailTip(P, t, rim) {
  const w = 7 * Math.sin(t * 2.6);
  P.fill(ring(720, 1140, 450, 30, 30), { col: "#16040e", a1: 0.55, soft: 9, wob: 0 });
  P.fill([[780, 1050], [890, 1062], [970, 1076], [1040, 1062 + w], [1104, 1026 + w, 1], [1086, 1086 + w], [1134, 1112 + w, 1], [1050, 1130], [920, 1150], [790, 1136]], { col: FUR.base, ink: INK, inkW: 3.6, shade: FUR.dark, shadeW: 26, light: [-0.2, -1], rim: rim ?? undefined, rimW: 9, rimDir: [0.6, -0.8], tex: 0.22 });
  P.line([[960, 1106], [1030, 1102 + w], [1092, 1070 + w]], [0, 4, 0], INK);
}

// behind everything: the coat tails thrown by the wind, the turned-up collar, the neck
export function coatBack(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s = (i, k) => wind * k * Math.sin(t * 2.4 + i), blow = -34 * wind;
  const tail = [[455, 640], [380, 880], [286 + blow + s(0, 26), 1050], [120 + blow * 2 + s(1, 46), 1180, 1], [300 + blow + s(2, 20), 1182], [330 + blow + s(3, 24), 1300, 1], [500, 1130], [640, 1000], [780, 1130], [900 + s(4, 20), 1250, 1], [916 + s(5, 16), 1150], [1050 + s(6, 30), 1170, 1], [950 + s(7, 20), 1040], [884, 880], [825, 640]];
  P.with(squat, () => {
    P.fill(tail, cloth(rim, { col: COAT.deep, col2: COAT.dark, grad: [640, 1300, 640, 720], rimDir: [0.8, -0.5] }));
    for (const q of [[[430, 800], [375, 1000], [240, 1150]], [[850, 800], [890, 1000], [990, 1150]]]) P.line(q, [0, 16, 0], "#14030a", { clip: tail });
    P.line([[120 + blow * 2 + s(1, 46), 1180], [300 + blow + s(2, 20), 1182], [330 + blow + s(3, 24), 1300], [500, 1130]], [2, 7, 5, 2], GOLD.base);
  });
  for (const m of [same, flip]) {
    const wing = m([[572, 480], [506, 458], [468, 420], [456, 356, 1], [508, 392], [556, 402], [582, 432]]);
    P.fill(wing, cloth(rim, { col: COAT.base, col2: COAT.dark, grad: [470, 370, 560, 470], rimDir: [0.95, -0.3] }));
    P.line(m([[456, 356], [508, 392], [556, 402], [582, 432]]), [1, 6, 5, 2], GOLD.base);
  }
}

// the coat front, the cream belly patch, flippers and tail
export function coat(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, s0 = cloth(rim, { rimDir: [0.93, -0.36] });
  tailTip(P, t, rim);
  flippers(P, rim);
  const body = bellOf(t, wind), B = { clip: body };
  P.fill(body, { ...s0, col: COAT.base, col2: COAT.dark, grad: [640, 1120, 640, 520] });
  P.fill(body, { col: COAT.base, a1: 0, rim: "#d8532c", rimW: 5, rimDir: [-0.95, -0.3] });
  P.fill(sharp([[406, 578], [478, 640], [470, 820], [520, 960], [470, 1140], [290, 1140], [320, 880]]), { ...B, col: COAT.dark });
  P.fill(sharp([[642, 1040], [594, 1128], [520, 1100], [570, 970], [600, 900]]), { ...B, col: COAT.deep });
  P.fill(sharp([[760, 440], [848, 490], [884, 590], [830, 590], [790, 500]]), { ...B, col: COAT.lit, tex: 0.3 });
  P.fill(sharp([[800, 640], [900, 700], [952, 890], [962, 1010], [920, 1100], [884, 940], [850, 790]]), { ...B, col: COAT.lit });
  for (const q of [[[424, 660], [480, 760], [510, 880]], [[856, 660], [800, 760], [780, 880]], [[390, 900], [430, 1000], [420, 1110]], [[890, 900], [850, 1000], [860, 1110]], [[560, 920], [540, 1020], [520, 1096]], [[730, 920], [748, 1020], [770, 1100]]]) P.line(q, [0, 11, 0], COAT.deep, B);
  P.line([[942, 1100], [858, 1124], [770, 1106], [686, 1128], [640, 1060], [594, 1128], [510, 1106], [422, 1126], [330, 1106]], [2, 8, 7, 7, 7, 7, 7, 8, 2], GOLD.base);
  // the seal's cream belly, worn as the waistcoat
  const bib = [[574, 406], [640, 436], [706, 406], [722, 520], [760, 660], [762, 800], [726, 920], [640, 968], [554, 920], [518, 800], [520, 660], [558, 520]];
  P.fill(bib, { col: SHIRT.base, ink: INK, inkW: 3.4, shade: SHIRT.dark, shadeW: 34, light: [-0.8, -0.4], tex: 0.15 });
  for (const y of [640, 700, 760]) P.fill(ring(640, y, 9), { col: GOLD.base, ink: INK, inkW: 2, shade: GOLD.dark, shadeW: 7 });
  // lapels, brass piped
  for (const [m, lit] of [[same, COAT.dark], [flip, COAT.lit]]) {
    const lapel = m(sharp([[566, 398], [584, 540], [566, 660], [520, 640], [470, 548], [514, 530], [492, 438]]));
    P.fill(lapel, { col: lit, col2: COAT.base, grad: [500, 450, 600, 660], ink: INK, inkW: 3.2, tex: 0.3, rim: m === flip && rim ? rim : undefined, rimW: 6, rimDir: [0.9, -0.4] });
    P.line(m([[492, 441], [511, 525], [473, 549], [522, 632], [566, 652]]), [2, 5, 5, 5, 2], GOLD.base);
  }
  // the fob: a little dial that reads 50
  P.line([[560, 806], [604, 846], [640, 836]], [4, 4, 4], GOLD.dark);
  P.fill(ring(640, 852, 30), { col: GOLD.base, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 14 });
  P.fill(ring(640, 852, 19), { col: "#f6e7bb", ink: INK, inkW: 1.6 });
  for (let i = 0; i < 12; i++) { const a = i / 1.91; P.line([[640 + 13 * Math.cos(a), 852 + 13 * Math.sin(a)], [640 + 18 * Math.cos(a), 852 + 18 * Math.sin(a)]], [2.4, 2.4], INK); }
  P.line([[640, 852], [640, 866]], [4, 1], "#a3121f");
}

// from behind: the bell, a back belt, the tail
export function coatRear(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, body = bellOf(t, wind), B = { clip: body };
  flippers(P, rim);
  tailTip(P, t, rim);
  P.fill(body, cloth(rim, { col: COAT.base, col2: COAT.dark, grad: [640, 1120, 640, 520], rimDir: [0.93, -0.36], inkW: 4.4 }));
  P.fill(sharp([[406, 578], [500, 700], [470, 900], [500, 1140], [290, 1140], [320, 880]]), { ...B, col: COAT.dark });
  P.fill(sharp([[800, 640], [900, 700], [952, 890], [962, 1010], [920, 1100], [884, 940], [850, 790]]), { ...B, col: COAT.lit });
  const seam = 0;
  P.line([[640 + seam * 0.3, 452], [634 + seam, 700], [644 + seam, 960], [640 + seam * 0.6, 1060]], [3, 13, 13, 3], "#14030a", B);
  P.line([[654 + seam * 0.3, 470], [650 + seam, 700], [660 + seam, 950]], [0, 6, 0], COAT.lit, B);
  for (const q of [[[500, 520], [580, 610], [626, 700]], [[780, 520], [700, 610], [654, 700]], [[520, 860], [480, 1000], [440, 1110]], [[760, 860], [800, 1000], [840, 1110]], [[590, 880], [580, 1000], [556, 1090]]]) P.line(q.map(([x, y]) => [x + seam, y]), [0, 11, 0], COAT.deep, B);
  P.line([[942, 1100], [858, 1124], [770, 1106], [686, 1128], [640, 1060], [594, 1128], [510, 1106], [422, 1126], [330, 1106]], [2, 8, 7, 7, 7, 7, 7, 8, 2], GOLD.base);
  P.fill(sharp([[520 + seam * 0.5, 786], [760 + seam * 0.5, 786], [766 + seam * 0.5, 824], [514 + seam * 0.5, 824]]), { col: COAT.deep, ink: INK, inkW: 3, rim: rim ?? undefined, rimW: 5 });
  for (const x of [544, 736]) P.fill(ring(x + seam * 0.5, 805, 13), { col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 9 });
}

// one plain high collar, over the chin line: nothing under the hair reads as a face
function collarRear(P, rim) {
  const top = [[462, 350], [530, 386], [640, 402], [750, 386], [818, 350]];
  P.fill([[462, 350, 1], ...top.slice(1, -1), [818, 350, 1], [806, 440], [748, 488], [640, 502], [532, 488], [474, 440]], cloth(rim, { col: COAT.lit, col2: COAT.base, grad: [500, 360, 700, 500] }));
  P.line(top, [3, 7, 7, 7, 3], GOLD.base);
  P.line([[640, 410], [640, 496]], [0, 4], COAT.deep);
}

// the back of the head: the same dome, hair down to the nape with its streak, a sliver of cheek on the side he will turn to
function headRear(P, o = {}) {
  const rim = o.rim === undefined ? RIM : o.rim, v = o.peek ?? 0;
  P.with(big, () => {
    P.fill(DOME, { col: FUR.base, col2: FUR.pale, grad: [640, 130, 640, 340], ink: INK, inkW: 4, rim: rim ?? undefined, rimW: 9, rimDir: [0.92, -0.35], tex: 0.22 });
    P.fill([[470, 180], [540, 200], [530, 300], [580, 380], [590, 430], [470, 430]], { clip: DOME, col: FUR.dark });
    const nape = [[800, 270], [786, 366], [736, 414], [640, 430], [544, 414], [494, 366]];
    const h = v ? [[488, 300, 1], [478, 210], [506, 138], [552, 100], [610, 82], [680, 84], [746, 108], [790, 156], [806 - v, 196], [796 - v, 230, 1], [768 - v, 244], [744 - v, 280], [726 - v, 330], [690 - v * 0.6, 356, 1], [664, 336], [630, 362, 1], [598, 338], [562, 354, 1], [530, 316], [498, 326, 1]] : [[484, 300], [478, 210], [506, 138], [552, 100], [610, 82], [680, 84], [746, 108], [790, 156], [806, 196], ...nape];
    const on = { clip: h, wob: 0 };
    P.fill(h, { col: HAIR.base, col2: HAIR.lit, grad: [620, 300, 730, 90], hard: 0.6, jag: 24, ink: INK, inkW: 3.4, rim: rim ?? undefined, rimW: 8, rimDir: [0.85, -0.52] });
    P.fill(sharp([[560, 120], [610, 100], [690, 98], [742, 126], [712, 120], [700, 132], [676, 112], [648, 124], [630, 108]]), { ...on, col: HAIR.sheen });
    for (let i = 0; i < 9; i++) { const u = i / 8; P.line([[596, 92], [mix(512, 760, u), 210], [mix(540, 720, u), 400]], [0, 2.4, 0], i % 2 ? "#4d394a" : "#040208", on); }
    const st = [[598, 90], [566, 122], [540, 180], [540, 244], [560, 300]];
    P.line(st, [0, 14, 17, 11, 0], PALE.col, on);
    P.line(st.map(([x, y]) => [x + 6, y + 3]), [0, 2.4, 2.4, 2, 0], HAIR.base, on);
    for (const [y, lift] of v ? [[302, -18], [324, 0], [346, 18]] : []) {
      P.line([[776 - v, y], [830, y + lift * 0.4 - 4], [884 - Math.abs(lift), y + lift]], [4, 2.6, 0], INK);
    }
    // the roll of the nape and the ear's dimple: a seal, seen from behind
    if (v) for (const q of [[[548, 392], [596, 408], [640, 402]], [[660, 400], [700, 408], [736, 388]]]) P.line(q, [0, 4.5, 0], "#8d769a");
    for (const x of [500, 778]) if (!v || x < 640) P.line([[x - 7, 262], [x + 3, 271], [x - 4, 282]], [0, 6, 0], "#5e4a6a");
    P.line([[770 - v, 290], [758 - v, 302], [756 - v, 320]], [0, 4, 0], "#8d769a");
    if (v) { // on the way round: the brow, the slit of the eye and the tip of the nose lead the turn
      P.fill(sharp([[730, 188], [760, 190], [810, 218], [764, 207]]), { col: HAIR.base, ink: INK, inkW: 1.4, wob: 0 });
      P.fill(sharp([[746, 216], [804, 226], [782, 240], [758, 234]]), { col: "#e8c46a", ink: INK, inkW: 2, wob: 0 });
      P.line([[738, 210], [772, 220], [808, 227]], [0, 8, 4], INK);
      P.line([[786, 224], [784, 238]], [5, 3], INK);
      P.fill(ring(816, 262, 12, 10), { col: "#2a2830", ink: INK, inkW: 2.4, wob: 0 });
    }
  });
}

// one rear drawing: cape on the far side, hands clasped low behind with the calliper. o.headTurned: the head looking back over the
// shoulder, o.u < 1 the drawing on the way round
export function rear(P, o = {}) {
  const { t = 0, rim = RIM } = o, u = o.headTurned ? o.u ?? 1 : 0, q = { ...o, t, rim };
  P.boil = Math.floor(t * 8) % 3;
  P.with((x, y) => [x, y + LIFT], () => {
    coatBack(P, q); coatRear(P, q);
    P.with((x, y) => [2 * CX - x, y], () => { P.with(squat, () => { cape(P, { ...q, rim: null }); mantle(P, { ...q, rim: null }); }); });
    if (u === 1) head(P, o.headTurned);
    else headRear(P, { ...q, peek: 124 * u });
    P.with((x, y) => [x, y - (u === 1 ? 30 : 0)], () => collarRear(P, rim));
    for (const [side, m] of [[1, same], [-1, flip]]) sleeve(P, m([[430, 500]])[0], [640 - side * 268, 742], [640 - side * 58, 862], q, [120, 94, 62]);
    calliper(P, { x: 556, y: 920, k: 0.85, rot: -1.45, gap: 46 });
    for (const [side, m] of [[1, same], [-1, flip]]) {
      const x = 640 - side * 26;
      P.fill(m([[596, 846, 1], [636, 852], [652, 884], [636, 914], [608, 912], [590, 882]]), { ...GLOVE, inkW: 3.4, shadeW: 16 });
      P.line([[x - side * 4, 888], [x + side * 14, 908]], [0, 2.8, 0], INK);
    }
  });
}

// the high collar and black stock, standing over the base of the skull so head and shoulders are one seal shape
export function stock(P, rim = RIM) {
  P.with((x, y) => [x, y - 72], () => {
  P.fill([[520, 470], [580, 486], [640, 494], [700, 486], [760, 470], [746, 520], [690, 550], [640, 560], [590, 550], [534, 520]], { col: "#1e111c", ink: INK, inkW: 2.8, shade: "#0b050b", shadeW: 14 });
  for (const m of [same, flip]) {
    P.fill(m(sharp([[548, 468], [610, 490], [644, 532], [592, 536], [546, 508]])), { col: SHIRT.base, ink: INK, inkW: 3, shade: SHIRT.dark, shadeW: 14, light: [-0.6, -0.8] });
    const wing = m([[566, 540], [520, 522], [488, 488], [468, 430, 1], [520, 466], [552, 486], [584, 540]]);
    P.fill(wing, cloth(rim, { col: COAT.lit, col2: COAT.base, grad: [480, 440, 580, 540], rimDir: [0.95, -0.3] }));
    P.line(m([[468, 430], [520, 466], [552, 486], [584, 540]]), [1, 6, 5, 2], GOLD.base);
  }
  P.fill(sharp([[640, 522], [658, 542], [640, 572], [622, 542]]), { col: GOLD.base, ink: INK, inkW: 2.4, shade: GOLD.dark, shadeW: 14 });
  P.fill(ring(636, 538, 3.6), { col: GOLD.hi });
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
// a gloved finger: one tapered shape through its joints, round at the tip, a crease at each knuckle
function digit(P, q, w, col = SHIRT.base, crease = true) {
  const side = (s) => q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [p[0] - (dy / L) * (w[i] / 2) * s, p[1] + (dx / L) * (w[i] / 2) * s]; });
  const [a, b] = [q.at(-2), q.at(-1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tip = [b[0] + ((b[0] - a[0]) / L) * w.at(-1) * 0.5, b[1] + ((b[1] - a[1]) / L) * w.at(-1) * 0.5];
  const shape = [...side(1), tip, ...side(-1).reverse()];
  P.fill(shape, { col, ink: INK, inkW: 3.2, inkV: 0.4, shade: SHIRT.dark, shadeW: w[0] * 0.45, light: [-0.3, -1], wob: 0 });
  const l = side(1), r = side(-1);
  for (let i = 1; crease && i < q.length - 1; i++) P.line([l[i], [mix(l[i][0], r[i][0], 0.5) + 2, mix(l[i][1], r[i][1], 0.5) + 2]], [2.6, 0], "#7a5a63", { wob: 0 });
}
// a gloved hand holding a chess king: the thumb behind it, two jointed fingers wrapped across the front. (x, y) the pinch point.
// mirror: the hand comes from the left. sliver: draw only the finger outlines in that colour, to part them inside a silhouette
export function pinch(P, o = {}) {
  const { x = 404, y = 506, k = 1, rot = 0, mirror = true, held = "king", tone = "gold", rim = RIM, sliver = null } = o;
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k, mx = mirror ? -1 : 1, w = { ...GLOVE, inkW: 3.4, shadeW: 16 * k, rim: rim ?? undefined, rimW: 5, rimDir: [-0.9 * mx, -0.4] };
  const INDEX = [[[52, 8], [16, -26], [-36, -28], [-70, 10]], [40, 32, 23, 13]], MIDDLE = [[[60, 72], [22, 50], [-24, 46], [-60, 74]], [38, 30, 22, 13]];
  P.with((X, Y) => [x + (mx * X * c - Y * s), y + (mx * X * s + Y * c), k], () => {
    if (sliver) { for (const [q] of [INDEX, MIDDLE]) P.line(q, [0, 9, 9, 7], sliver, { wob: 0 }); return; }
    digit(P, [[60, 112], [-2, 112], [-60, 88], [-86, 36]], [48, 36, 27, 15], "#dccfc0", false); // thumb, rising behind the stem
    if (held) {
      piece(P, held, -52, 118, 232, { tone, ink: 3.4 * k });
      for (const [q] of [INDEX, MIDDLE]) P.fill(ring(q[3][0] + 6, q[3][1] + 12, 17, 10), { col: "#3a1206", a1: 0.55, soft: 3, wob: 0 });
    }
    P.fill([[14, -16], [62, -10], [96, 30], [100, 90], [70, 130], [30, 122], [40, 84], [22, 40]], w);
    digit(P, ...MIDDLE, SHIRT.base, false);
    digit(P, ...INDEX, SHIRT.base, false);
    P.line([[66, 16], [80, 50], [78, 92]], [0, 2.8, 0], INK, { a1: 0.85 });
    P.fill(sharp([[34, 122], [90, 98], [118, 150], [60, 180]]), { col: SHIRT.base, ink: INK, inkW: 3.4, shade: SHIRT.dark, shadeW: 14 });
    P.line([[44, 140], [100, 114]], [5, 5], GOLD.base);
  });
}
function fist(P, x, y, dir) {
  const m = (p) => p.map(([u, v, c]) => [x + u * dir, y + v, c]), w = { ...GLOVE, inkW: 3.4, shadeW: 16 };
  P.fill(m([[-30, -6], [30, -8], [38, 36], [28, 76], [4, 92], [-24, 82], [-36, 44]]), w);
  P.fill(m([[22, 14], [42, 34], [40, 64], [28, 70], [20, 44], [10, 26]]), w);
  for (const q of [[[-24, 56], [-10, 82]], [[-10, 50], [6, 84]], [[6, 52], [20, 76]]]) P.line(m(q), [0, 2.6, 0], INK);
}
// an open glove held out, palm up: three short round fingers
function open(P, x, y, dir) {
  for (const [a, b] of [[62, -26], [72, 4], [58, 32]]) digit(P, [[x, y + 8], [x + dir * a * 0.55, y + b * 0.5 + 6], [x + dir * a, y + b]], [30, 23, 17]);
  digit(P, [[x, y], [x + dir * 10, y - 24], [x + dir * 16, y - 46]], [30, 23, 17]);
  P.fill(ring(x, y + 8, 34, 32), { ...GLOVE, inkW: 3.4, shadeW: 16 });
}
// one tapered sleeve from shoulder to cuff, bent once: a single fold at the elbow. w: widths at shoulder, elbow, wrist
export function sleeve(P, shoulder, elbow, wrist, o = {}, w = [120, 96, 64]) {
  const { rim = RIM } = o, s0 = cloth(rim, { col: COAT.base, col2: COAT.dark, grad: [shoulder[0], shoulder[1], elbow[0], elbow[1] + 120], rimW: 7, rimDir: [0.8, -0.6] });
  const q = limb(P, shoulder, elbow, wrist, w[0], w[1], w[2], s0);
  const mid = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  P.line([mid(q[1], q[4], 0.04), mid(q[1], q[4], 0.42), mid(mid(q[1], q[4], 0.72), wrist, 0.16)], [1, 9, 0], COAT.deep, { clip: q });
  P.line([mid(shoulder, elbow, 0.3), mid(shoulder, elbow, 0.75), mid(elbow, wrist, 0.3)], [0, 8, 0], COAT.lit, { clip: q });
  const dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, k = w[2] / 74;
  const at = (back, side) => [wrist[0] - ux * back * k - uy * side * k, wrist[1] - uy * back * k + ux * side * k, 1];
  P.fill([at(48, 50), at(-2, 46), at(-2, -46), at(48, -50)], cloth(rim, { col: COAT.lit, inkW: 3.4, rimW: 6, rimDir: [0.8, -0.6] }));
  P.line([at(40, 48), at(40, -48)], [7, 7], GOLD.base);
}
// where the calliper sits: lift 1 between its jaws on the right-hand eye, lift 0 held low
const atEye = (o) => {
  const [x, y] = eyePoint(o, 1), u = o.lift ?? 1;
  return { x: mix(790, x + 4, u), y: mix(640, y, u), k: 1, rot: mix(0.55, -0.13 + (o.roll ?? 0), u), gap: o.gap ?? 92, rim: o.rim };
};

// left arm: hangs, opens out to the side as o.gesture 0..1, or (pose "move") holds the king at o.hand
export function arms(P, o = {}) {
  if (o.pose === "move" || o.free) return;
  const g = o.gesture ?? 0, wrist = [mix(360, 172, g), mix(760, 596, g)];
  sleeve(P, [446, 500], [mix(374, 306, g), mix(656, 660, g)], wrist, o);
  if (g > 0.5) open(P, wrist[0] - 30, wrist[1] - 14, -1);
  else fist(P, wrist[0] - 2, wrist[1] + 4, 1);
}
// pose "move": drawn after the mantle, so the king is out in front of everything on that side
export function holdingArm(P, o = {}) {
  const [x, y] = o.hand ?? [330, 462], b = 2 * Math.sin((o.t ?? 0) * 2.1);
  sleeve(P, [478, 506], [x - 30, y + 336], [x - 94, y + 194 + b], o, [120, 100, 66]);
  pinch(P, { ...o, x, y: y + b, k: 1.28, held: o.held === undefined ? "king" : o.held });
}
// o.free = { wrist, elbow, hand: "open" | "fist" }: the left arm posed by hand, drawn over the mantle
function freeArm(P, o) {
  const { wrist: w, elbow, hand = "open" } = o.free;
  sleeve(P, [454, 500], elbow, w, o);
  if (hand === "open") open(P, w[0] - 30, w[1] - 14, -1);
  else fist(P, w[0], w[1] - 30, 1);
}
// where the hand on a calliper is, from where the calliper is
export const calliperWrist = (c) => calliperFrame(c)(142, 122 + (c.gap ?? 92));
// a mitt on its own, k times the size
export const mitt = (P, x, y, k, dir = 1) => P.with((X, Y) => [x + (X - x) * k, y + (Y - y) * k, k], () => fist(P, x, y - 42, dir));
function calliperArm(P, o) {
  if (o.tool) { // swung: o.tool = { wrist, elbow, rot }, the calliper follows the hand
    const { wrist: w, elbow, rot = 0 } = o.tool, gap = o.gap ?? 92, c = Math.cos(rot), s = Math.sin(rot), v = 122 + gap;
    sleeve(P, [838, 506], elbow, w, o);
    return calliper(P, { x: w[0] - (142 * c - v * s), y: w[1] - (142 * s + v * c), rot, gap, rim: o.rim, hand: true });
  }
  const c = atEye(o), frame = calliperFrame(c), low = -46 + c.gap, wrist = frame(142, low + 168), u = o.lift ?? 1;
  sleeve(P, [838, 506], [mix(930, wrist[0] + 96, u), mix(690, Math.max(wrist[1] + 150, 640), u)], [wrist[0], wrist[1]], o);
  if (o.empty) fist(P, wrist[0] - 4, wrist[1] - 70, 1);
  else calliper(P, { ...c, hand: true });
}

// ---- the whole --------------------------------------------------------------------------------------------------------------------
// the island's pup grown to the examiner's size, before anything is put on: white body, blue flippers, shut eyes
const BLANK = { col: "#fdf8f2", shade: "#c9b6c8", light: [0.4, -0.9], ink: INK, inkW: 4, rim: RIM, rimW: 9, rimDir: [0.9, -0.4] };
function blankBody(P) {
  for (const m of [same, flip]) P.fill(m([[500, 500], [390, 560], [284, 700], [310, 746], [420, 700], [470, 660]]), { ...BLANK, col: "#7b9fd6", shade: "#47659c", shadeW: 16 });
  P.fill(bellOf(0, 0), { ...BLANK, shadeW: 60 });
}
function halves(P, gap, rim) {
  const body = bellOf(0, 0);
  for (const side of [-1, 1]) {
    const q = body.filter(([x]) => (x - CX) * side >= 0).map(([x, y, c]) => [x + side * gap, y, c]);
    const i = side > 0 ? 0 : q.length; // close the open edge down the middle
    q.splice(i, 0, ...(side > 0 ? [[CX + gap, 1060, 1], [CX + gap, 440, 1]] : [[CX - gap, 440, 1], [CX - gap, 1060, 1]]));
    P.fill(q, cloth(rim, { col: COAT.base, col2: COAT.dark, grad: [640, 1120, 640, 520], rimDir: [side * 0.93, -0.36] }));
    P.line([[CX + side * gap, 446], [CX + side * gap, 1052]], [6, 6], GOLD.base);
  }
}
function blankHead(P, crown) {
  P.with(big, () => P.fill(DOME, { ...BLANK, shadeW: 30 }));
  pupFace(P, CX, 214, 4.5);
  if (crown) P.fill(sharp([[548, 112], [530, 8], [592, 58], [640, -30], [688, 58], [750, 8], [732, 112], [640, 92]]), { col: "#ffd34a", ink: INK, inkW: 4, shade: "#c98a1c", shadeW: 18 });
}

// the character in sheet space. o: everything head() takes, plus pose "stand" | "move", hand [x, y] and held (piece kind or null)
// for the king, calliper (true) with lift 0..1 and gap, cape (true), gesture 0..1 (the free hand), glint 0..1,
// wear (null: dressed) {coat, cape, hair, calliper}: the pieces on, each at its own snapping scale, or [dx, dy, turn, scale] flying off
export function bust(P, o = {}) {
  const t = o.t ?? 0, rim = o.rim === undefined ? RIM : o.rim, b = { ...o, t, rim }, w = o.wear;
  const h = { ...o, t, dy: (o.dy ?? 0) + 2.2 * Math.sin(t * 2.1) };
  const down = (fn) => P.with((x, y) => [x, y + LIFT], fn);
  const off = (key) => w && (!w[key] || Array.isArray(w[key]));
  const on = (key, cy, fn) => {
    if (!w) return fn();
    if (!w[key]) return;
    const [dx, dy, a, k] = Array.isArray(w[key]) ? w[key] : [0, 0, 0, w[key]], c = Math.cos(a) * k, s = Math.sin(a) * k;
    P.with((x, y) => [CX + dx + (x - CX) * c - (y - cy) * s, cy + dy + (x - CX) * s + (y - cy) * c, k], fn);
  };
  P.boil = Math.floor(t * 8) % 3;
  down(() => {
    if (o.cape !== false) on("cape", 640, () => P.with(squat, () => cape(P, b)));
    const gap = w?.coat?.gap;
    if (off("coat") || gap !== undefined) blankBody(P);
    if (gap !== undefined) halves(P, gap, rim);
    else on("coat", 760, () => { coatBack(P, b); coat(P, b); });
    if (off("hair")) { blankHead(P, !w.hair); if (w.hair) on("hair", 200, () => P.with(big, () => hair(P, h))); }
    else on("hair", 200, () => head(P, h));
    if (gap === undefined) on("coat", 760, () => { stock(P, rim); arms(P, b); });
    if (o.cape !== false) on("cape", 640, () => P.with(squat, () => mantle(P, b)));
    if (b.pose === "move") holdingArm(P, b);
    if (b.free) freeArm(P, b);
  });
  // drawn in the eye's own place, which already counts LIFT
  if (o.calliper !== false) {
    if (w && Array.isArray(w.calliper)) { // it leaves alone: the glove and sleeve stay with the coat
      on("coat", 760, () => calliperArm(P, { ...h, rim, empty: true }));
      on("calliper", 420, () => calliper(P, atEye({ ...h, rim })));
    } else on("calliper", 420, () => calliperArm(P, { ...h, rim, pose: o.pose }));
  }
  if (o.glint) { const [x, y] = eyePoint(h, 1); glint(P, x - 46, y - 44, o.glint); }
}
// standing: (x, y) is the point between the soles, h the height in sheet px. h 240 (a third of the frame) to 700+
export function figure(P, { x = 640, y = 700, h = 640, back = false, ...o } = {}) {
  const k = h / (FEET - TOP), from = P.queue.length;
  P.with((px, py) => [x + (px - CX) * k, y + (py - FEET) * k, k], () => (back ? rear : bust)(P, o));
  // line widths follow the rig; the fills' ink, shade and rim are in sheet px and have to be thinned here
  const f = Math.max(0.4, Math.min(1, k * 1.7)), g = Math.min(1, k * 1.3);
  for (const d of P.queue.slice(from)) {
    if (d.line) continue;
    d.inkW = (d.inkW ?? 0) * f; d.rimW = (d.rimW ?? 4) * f; d.shadeW = (d.shadeW ?? 10) * g; if (d.soft) d.soft *= g;
  }
}
// where a point of the figure's own coordinates lands, for effects on the hand or the eyes
export const figurePoint = (px, py, { x = 640, y = 700, h = 640 } = {}) => [x + (px - CX) * h / (FEET - TOP), y + (py - FEET) * h / (FEET - TOP)];

// the whole figure as flat shapes, for silhouettes and shadows (bust coordinates)
const down = (q) => q.map(([x, y, c]) => [x, y + LIFT, c]);
export const SILHOUETTE = [
  down(bellOf(0, 1)),
  down([[580, 420, 1], [372, 446], [300, 530], [190, 640], [40, 690, 1], [150, 740], [20, 830, 1], [210, 820], [180, 940, 1], [350, 836], [440, 890, 1], [486, 750], [560, 560]]),
  down([[668, 1080], [806, 1108], [880, 1158, 1], [770, 1150], [650, 1136]]),
  down([[612, 1080], [474, 1108], [400, 1158, 1], [510, 1150], [630, 1136]]),
  down([[880, 1070], [1040, 1062], [1104, 1026, 1], [1086, 1086], [1134, 1112, 1], [960, 1142]]),
  down(DOME.map(([x, y]) => big(x, y).slice(0, 2))),
  down(CAP.map(([x, y, c]) => { const p = big(x, y); return [p[0], p[1], c]; })),
  // the arms, and the calliper at the eye
  down([[460, 450], [330, 640], [320, 800], [350, 860], [400, 810], [420, 660], [500, 540]]),
  down([[680, 196, 1], [810, 170, 1], [794, 120, 1], [842, 118, 1], [886, 380], [904, 430], [990, 620], [910, 700], [850, 560], [820, 460], [824, 320], [692, 290, 1]]),
];
export { turn };

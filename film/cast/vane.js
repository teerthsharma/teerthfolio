// Vane worn by the seal, seen from below: chin down, pale gold eyes lit from under the brow, one corner of the closed mouth drawn up.
import { hash, smooth, twos } from "../fx.js";
import { mixc } from "../painter.js";
import { CX, SKULL, both, flip, sealHead, turn } from "./seal-head.js";
import { chinSleeve, coat, collarBack, farSleeve, lapFlaps, lapels, nearSleeve, placket, restSleeve, seatLegs, seatSkirt, seatTorso, shirt, standLegs, standSkirt, standTorso } from "./vane-coat.js";
import { hairBack, hairTop, strand } from "./vane-hair.js";
import { cuff, draped, hand, hanging, onCheek, tucked } from "./vane-hand.js";
import { chair } from "./vane-hall.js";

const INK = "#060712";
export const FUR = { fur: "#8793a6", dark: "#5f6a80", light: "#a9b6c2", pale: "#cfdbde", ink: INK, nose: "#20232f" };
const SHADOW = "#1a284c", CORE = "#0a1330";
const POSE = { yaw: -0.15, pitch: 0.14, roll: 0.075 };
// a lean man of the same skull, and a seal's: the muzzle long, broad and flat over a square chin; the jaw drops with open
const lean = (open) => (x, y) => {
  const dx = Math.abs(x - CX);
  return [CX + (x - CX) * (1 - 0.13 * smooth(232, 392, y)) * (1 + 0.06 * smooth(236, 290, y) * (1 - smooth(330, 362, y))), y + (40 + 14 * open) * smooth(262, 392, y) + 12 * smooth(344, 392, y) * smooth(20, 80, dx) * (1 - smooth(100, 130, dx))];
};
// nose, pads and mouth set lower on the face and a shade flatter: the long bridge of a seal
const snout = (x, y) => [CX + (x - CX) * 1.05, 252 + (y - 252) * 1.09 + 16];
// head space to the sheet: big and right of centre, the hand has the left third
const place = (x, y) => [742 + (x - 640) * 1.22, 250 + (y - 235) * 1.22, 1.22];
// the full figures carry a smaller head, shrunk onto its own chin
const shrink = (k) => (x, y) => [CX + (x - CX) * k, 404 + (y - 404) * k, k];
const FIGURE_HEAD = 0.89;
const NIGHT = "#02080f", RIM = "#46e6d8";

// Acting. Every option is optional, and with none given the drawing is the plain one.
//   t                      time, for fur, whiskers and wind
//   yaw, pitch, roll       the head, radians, in place of the pose's own (yaw within 0.45)
//   lid                    0.82 by default (lowered), 1 open, 0 shut, 1.4 wide; or [screen left, screen right]
//   look [dx, dy], pupil   the eyes slide (head px, 9 is far), pupil size
//   brow                   + presses down, - lifts (6 is strong); or [left, right]
//   smirk, tight, open     mouth: the drawn corner (1), pressed lips (0), speaking (0..1)
//   breath -1..1, wind 0..1 (hair and cloth, moving with t), hem: the coat's skirt alone, when nothing else may move
//   rimK: the backlit rim's width, for a figure drawn larger than its sheet
//   light -1: key from the left.  back: lit from behind.  dim 0..1.  silhouette (eyes: false hides them)
//   reflect 0..1           a running swordsman in both irises
const two = (v) => (Array.isArray(v) ? v : [v, v]);
const acting = (o, pose) => ({
  t: o.t ?? 0, pose: { yaw: o.yaw ?? pose.yaw, pitch: o.pitch ?? pose.pitch, roll: o.roll ?? pose.roll },
  lid: two(o.lid ?? 0.82), brow: two(o.brow ?? -3), look: o.look ?? [0, 0], pupil: o.pupil ?? 1,
  smirk: o.smirk ?? 0.15, tight: o.tight ?? 0, open: o.open ?? 0, breath: o.breath ?? 0, wind: o.wind ?? 0, hem: o.hem ?? o.wind ?? 0, light: o.light ?? 1, reflect: o.reflect, detail: o.detail ?? false,
});
const under = (P, f, draw) => (f ? P.with(f, draw) : draw());

// the same drawing under another light: dim sends every colour toward the night, sil makes one flat shape. The eyes stay lit
function tone(P, { dim = 0, sil, eyes = true, backed = false }) {
  const dk = (c) => c && (sil ?? mixc(c, NIGHT, dim));
  const drop = (o) => sil && (o.clip || o.add || o.soft);
  return {
    lit: eyes ? P : null, backed, light: P.light, with: (f, d) => P.with(f, d),
    fill: (p, o = {}) => { if (!drop(o)) P.fill(p, { ...o, col: dk(o.col ?? "#000000"), col2: sil ? undefined : dk(o.col2), ink: sil ?? dk(o.ink), rim: sil ? undefined : o.rim, shade: sil ? undefined : dk(o.shade), tex: sil ? 0 : o.tex }); },
    line: (p, w, c, o = {}) => { if (!drop(o)) P.line(p, w, dk(c), o); },
  };
}
// back and silhouette first lay the whole shape down three times in the window's light, nudged: that is the rim
function lighting(P, o, draw) {
  const backed = o.back || o.silhouette; // the gaps beside the jaw would else glow like chips of glass
  const dim = o.dim ?? (o.back ? 0.66 : 0);
  const k = o.rimK ?? 1;
  // oneSide: the light falls from the upper right only, and the far edge is left to the dark
  if (o.back || o.silhouette) for (const [x, y] of o.oneSide ? [[7, -3], [3, -5]] : [[-6, -1], [6, -3], [0, -6]]) P.with((px, py) => [px + x * k, py + y * k], () => draw(tone(P, { sil: o.rim ?? RIM, eyes: false, backed })));
  draw(o.silhouette ? tone(P, { sil: "#01060b", eyes: o.eyes ?? true, backed }) : dim ? tone(P, { dim, backed }) : P);
}

// of sealHead: the skull, the pale brow marks, the fur ticks and the folds under the eyes. Muzzle, nose, whiskers, fur edge and light are his own.
const NOT_HIS = new Set(["530,170", "750,170", "545,158", "735,158", "606,158", "674,158", "622,176", "658,176", "566,213", "714,213", "553,291", "727,291", "540.5,186.75", "739.5,186.75"]);
const ELSEWHERE = new Set([34, 40, 30, 26, 22, 20, -6, -14]);
const quiet = (P) => ({
  fill: (pts, o = {}) => {
    if (o.clip === SKULL || o.z === 26 || o.z === 30 || o.z === 40) return;
    P.fill(pts, pts === SKULL ? { ...o, inkW: 0 } : o);
  },
  line: (pts, w, col, o = {}) => {
    if (ELSEWHERE.has(o.z) || NOT_HIS.has(`${pts[0][0]},${pts[0][1]}`) || (o.clip === SKULL && o.a1 === 0.65)) return;
    P.line(pts, w, col, o);
  },
});

// one key from the upper right: the far half and the whole upper face go under, with a darker core inside
const keyed = (P, F, about, draw) => under(P, F.light < 0 && ((x, y) => [2 * about - x, y]), draw);
function shade(P) {
  const on = { clip: SKULL, z: 18, clipZ: 0, wob: 0.3 };
  // the lit cheek and jaw
  P.fill([[690, 214], [738, 222], [810, 208], [810, 340], [760, 372], [716, 384], [682, 376, 1], [708, 340], [722, 300], [712, 256]], { ...on, col: "#d9e9ec", a1: 0.82 });
  // far half: brow, down the bridge, round the muzzle, under the lip, the chin
  P.fill([[400, 40], [606, 40], [614, 130], [608, 172], [618, 210], [628, 232], [622, 250], [606, 256], [586, 252], [560, 266], [554, 290], [570, 314], [612, 326], [648, 326, 1], [622, 338], [626, 364], [654, 400, 1], [660, 440], [400, 440]], { ...on, col: SHADOW, a1: 0.7 });
  P.fill([[400, 40], [556, 40], [544, 150], [556, 204], [538, 244, 1], [542, 300], [560, 338], [594, 370], [626, 420], [400, 440]], { ...on, col: CORE, a1: 0.56 });
  // the upper face: one mass, its lower edge torn across the bridge of the nose
  P.fill([[440, 40], [840, 40], [840, 188], [784, 196], [752, 222, 1], [722, 220], [686, 240, 1], [670, 218], [654, 252, 1], [638, 218], [620, 244, 1], [600, 230], [566, 242], [532, 232], [440, 222]], { ...on, col: SHADOW, a1: 0.66 });
  P.fill([[440, 40], [840, 40], [840, 140], [760, 154], [700, 172], [662, 190, 1], [640, 176], [616, 190, 1], [580, 172], [520, 160], [440, 170]], { ...on, col: CORE, a1: 0.6 });
  // the high forehead takes the key above that mass
  P.fill([[558, 128], [600, 108], [640, 122], [670, 104], [712, 114], [744, 146], [754, 170], [722, 156], [690, 150], [662, 166, 1], [640, 154], [612, 164], [584, 146]], { ...on, col: "#6f86ac", col2: "#34466c", grad: [720, 120, 580, 160], a1: 0.95 });
  // under the chin, away from the key
  P.fill([[716, 362], [686, 372], [650, 376], [616, 372], [588, 354], [570, 440], [720, 440]], { ...on, z: 0, col: SHADOW, a1: 0.62 });
}

// a seal's muzzle: one broad, flat moustache pad under a wide nose, barely parted
const PAD = [[641, 262], [623, 254], [600, 252], [574, 256], [555, 268], [545, 289], [548, 309], [563, 322], [591, 328], [621, 323], [641, 311, 1]];
// three tidy rows along the pad
const DOTS = [[580, 269], [594, 267], [608, 267], [622, 270], [566, 283], [581, 281], [596, 280], [611, 282], [568, 297], [583, 295], [598, 296], [613, 299]];
function muzzle(P, F) {
  const tones = [["#9fb0c8", "#687590", "#323c5e"], ["#dde8ec", "#9fb3c0", "#5c7090"]];
  if (F.light < 0) tones.reverse();
  [(p) => p, flip].forEach((m, i) => {
    const [a, b, deep] = tones[i], q = m(PAD);
    P.fill(m(PAD.map(([x, y, c]) => [x - 2, y + 10, c])), { z: 25, col: CORE, a1: 0.55, soft: 2 });
    P.fill(q, { z: 26, col: a, col2: b, grad: [640, 276, 640, 316], hard: 0.8, jag: 8, tex: 0.3 });
    P.fill(m([[540, 300], [562, 314], [592, 318], [622, 310], [644, 296], [644, 352], [540, 352]]), { z: 26, clip: q, col: deep, a1: 0.62 });
    P.line(m([[566, 260], [549, 277], [546, 300], [556, 316], [574, 326], [594, 329]]), [0, 2.6, 3.4, 4, 3, 0], INK, { z: 26 });
  });
  P.fill([[632, 270], [648, 270], [645, 294], [640, 312], [635, 294]], { z: 27, col: CORE, a1: 0.5, soft: 3 });
  if (!F.far) for (const [x, y] of DOTS) for (const [px, col] of [[x, "#0a0c1c"], [2 * CX - x, "#1d2136"]]) P.fill(Array.from({ length: 8 }, (_, i) => [px + 2 * Math.cos(i * 0.785), y + 1.8 * Math.sin(i * 0.785)]), { z: 30, col, wob: 0 });
}

const NOSE = both([[640, 233], [621, 234], [606, 242], [603, 253], [610, 263], [623, 270], [640, 273]]);
function nose(P, F) {
  const z = 40;
  P.fill(NOSE.map(([x, y]) => [x - 2, y + 7]), { z, col: CORE, a1: 0.6, soft: 2 });
  P.fill(NOSE, { z, col: "#1a1d29", col2: "#596176", grad: [640, 252, 648, 236], hard: 0.6, jag: 4, ink: INK, inkW: 3.2, tex: 0.25 });
  // two slanted slits
  for (const m of [(p) => p, flip]) {
    P.fill(m([[608, 242, 1], [621, 246], [629, 254], [632, 263, 1], [622, 258], [613, 252]]), { z, col: "#020206" });
    P.line(m([[610, 241], [622, 244], [631, 254]]), [0, 1.8, 0], "#7d879c", { z, a1: 0.8 });
  }
  keyed(P, F, CX, () => P.fill([[648, 236], [663, 237], [674, 243], [664, 244], [652, 241]], { z, col: "#cfdde6", a1: 0.9, wob: 0.2 }));
}

// long, closed and nearly level; only the near corner climbs, into a crease. [x, y with the smirk, y without]
const LIPS = [[570, 349, 346], [588, 341, 341], [616, 340, 338], [642, 336, 336], [668, 339, 338], [694, 337, 340], [714, 327, 341], [732, 304, 342]];
function mouth(P, F) {
  const z = 27, { smirk, tight, open } = F;
  const line = LIPS.map(([x, a, b]) => [642 + (x - 642) * (1 - 0.14 * tight), a + (b - a) * (1 - smirk) + 6 * tight * smooth(24, 72, Math.abs(x - 642))]);
  if (open > 0.02) { // the lower lip leaves the upper one; a seal's small teeth hang in the gap
    const up = line.slice(1, 6), low = up.map(([x, y], i) => [x, y + open * [2, 17, 24, 20, 3][i]]);
    const maw = [[...up[0], 1], ...up.slice(1, -1), [...up[4], 1], ...low.slice(1, -1).reverse()];
    P.fill(maw, { z, col: "#160610", ink: INK, inkW: 2.6, wob: 0.2 });
    for (const [x, h] of [[608, 11], [624, 6], [640, 5], [656, 6], [671, 11]]) P.fill([[x - 5, 336, 1], [x + 5, 336, 1], [x + (x - 640) * 0.04, 337 + h * Math.min(1, open * 1.6), 1]], { z, clip: maw, col: "#c6d4da", ink: INK, inkW: 1, wob: 0.1 });
    P.fill([[610, 370], [622, 339 + 19 * open], [648, 337 + 18 * open], [672, 370]], { z, clip: maw, col: "#5a2433" });
    P.line(low, [0, 3, 3.6, 3, 0], INK, { z });
  }
  P.line(line, [0, 3, 4.4, 4, 5, 5.6, 4, 0], INK, { z });
  if (smirk > 0.4) P.line([[721, 297], [735, 303], [739, 319]], [0, 3.2 * smirk, 0], INK, { z });
  const d = open * 19;
  P.fill([[616, 351 + d, 1], [642, 354 + d], [674, 351 + d], [700, 340 + d * 0.5, 1], [680, 357 + d], [650, 363 + d], [628, 360 + d]], { z: 22, col: SHADOW, a1: 0.66 });
  P.line([[626, 374], [642, 376 - 5 * tight], [662, 372]], [0, 2.2 + tight, 0], INK, { z: 22, a1: 0.7 });
  if (tight > 0.05) {
    P.line([[574, 342], [566, 352], [568, 362]], [0, 3 * tight, 0], INK, { z });
    P.line([[706, 336], [716, 346], [714, 358]], [0, 3 * tight, 0], INK, { z });
    P.line([[622, 366], [642, 362], [664, 364]], [0, 2 * tight, 0], INK, { z: 22 });
  }
}

// thick at the root, out of the pads and straight down: a seal's moustache
const WHISKERS = [[[590, 270], [548, 270], [516, 292], [500, 332]], [[578, 286], [538, 296], [512, 326], [502, 370]], [[582, 302], [552, 318], [534, 348], [530, 390]], [[596, 310], [580, 332], [572, 358], [574, 384]]];
function whiskers(P, F) {
  const [dim, key] = F.light < 0 ? ["#eaf6f8", "#a9bcd6"] : ["#a9bcd6", "#eaf6f8"];
  WHISKERS.forEach((w, i) => {
    if (F.far && i % 2) return; // long shots: two to a side
    for (const [q, col] of [[w, dim], [flip(w), key]]) {
      P.line(q.map(([x, y]) => [x + 1, y + 2]), [i < 3 ? 5.4 : 3.6, i < 3 ? 4 : 2.6, 0], INK, { z: 42, a1: 0.85 });
      P.line(q, [i < 3 ? 4 : 2.4, i < 3 ? 2.8 : 1.6, 0], col, { z: 42 });
    }
  });
  if (!F.detail) return;
  // close to: the pelt breaking into strokes where the planes turn
  for (const m of [(q) => q, flip]) {
    for (let i = 0; i < 46; i++) {
      const u = i / 45, x = 528 + 70 * hash(i + 31) - 34 * Math.sin(u * 3), y = 232 + 150 * u + 10 * hash(i + 2), len = 7 + 9 * hash(i + 13);
      P.line(m([[x, y], [x - len * 0.55, y + len * 0.5]]), [2.2, 0], i % 3 ? INK : "#9fc4d2", { z: 24, a1: 0.75 });
    }
  }
}

// half lid: a heavy upper line across a round dark eye with a ring of cold gold
const EYE = [[534, 190, 1], [556, 197], [578, 205], [600, 212], [619, 221, 1], [608, 230], [588, 235], [565, 230], [547, 212]];
const SHUT = [221, 232, 232], WIDE = [13, 21, 17]; // where the three points of the upper lid go
const oval = (x, y, r, n = 18) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + r * Math.sin((i / n) * 6.283)]);
function eye(P, m, F, side) {
  const z = 24, k = F.lid[side], rest = [197, 205, 212];
  const d = rest.map((y, j) => (k <= 1 ? (SHUT[j] - y) * (1 - k) : -(k - 1) * WIDE[j]));
  const folds = () => {
    P.line(m([[549, 218], [566, 229], [589, 235 + (k < 0.3 ? 4 : 0)], [609, 229], [620, 220]]), [0, 2.4, 2.8, 2.4, 0], INK, { z });
    P.line(m([[555, 233], [574, 243], [595, 242]]), [0, 1.8, 0], INK, { z, a1: 0.8 });
  };
  if (k < 0.08) {
    P.line(m([[523, 183], [534, 193], [556, 219], [579, 230], [601, 231], [619, 222], [628, 222]]), [0, 7, 9, 9, 7, 4, 0], INK, { z });
    P.line(m([[540, 190], [566, 205], [592, 212], [610, 214]]), [0, 2, 2, 0], INK, { z, a1: 0.8 });
    return folds();
  }
  const ring = m(EYE.map(([x, y, c], i) => [x, i >= 1 && i <= 3 ? y + d[i - 1] : y, c])), c = m([[581, 206]])[0];
  const e = [c[0] + F.look[0], c[1] + F.look[1]];
  const disc = (r, dx = 0, dy = 0) => oval(e[0] + dx, e[1] + dy, r);
  P.fill(ring, { z, col: "#333a55", col2: "#070813", grad: [c[0], 226, c[0], 202], ink: INK, inkW: 3.4, wob: 0.2 });
  const cl = { z, clip: ring, wob: 0 };
  P.fill(disc(18.5, 0, 6), { ...cl, col: "#fff4ae", col2: "#b0923a", grad: [e[0], e[1] + 18, e[0], e[1] + 2], hard: 0.45, ink: "#2c2006", inkW: 3 });
  if (F.detail) { // close enough to see the iris: spokes round the pupil and a dark limb
    for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283, r = i % 2 ? 16.5 : 14; P.line([[e[0] + 8 * Math.cos(a), e[1] + 7 + 8 * Math.sin(a)], [e[0] + r * Math.cos(a + 0.06), e[1] + 7 + r * Math.sin(a + 0.06)]], [1.3, 0], i % 3 ? "#80601a" : "#fffbe0", cl); }
    P.line([...oval(e[0], e[1] + 6, 16.6, 24), ...oval(e[0], e[1] + 6, 16.6, 24).slice(0, 2)], [1.6, 1.6], "#6a5012", cl);
  }
  const running = F.reflect !== undefined && F.reflect !== null; // the pupil draws back and the catch light stands clear of him
  if (!running) P.fill(disc(9 * F.pupil, 0, 7), { ...cl, col: "#070400" });
  if (running) swordsman(P, cl, e, F.reflect, side, disc);
  const lidded = (q, f = 1) => m(q.map(([x, y, j]) => [x, y + (j === undefined ? 0 : d[j] * f)]));
  P.fill(lidded([[528, 182], [556, 192, 0], [580, 200, 1], [602, 208, 2], [624, 219], [624, 226], [600, 217, 2], [578, 210, 1], [556, 202, 0], [534, 195]]), { ...cl, col: "#070615", a1: running ? 0.42 : 0.66 });
  if (running) P.line([[e[0] - 16, e[1] + 7], [e[0] - 13, e[1] + 1], [e[0] - 7, e[1] - 2]], [0, 3.6, 0], [2.6, 2.6, 2.4], cl); // a glint bent round the ball
  else P.fill(disc(3.2, 6 - F.look[0] * 0.5, 8 - F.look[1] * 0.5), { ...cl, col: [2.6, 2.6, 2.4] });
  if (F.detail && !running) P.fill(disc(1.7, -7, 13), { ...cl, col: [1.8, 1.9, 2] });
  P.line(lidded([[537, 191], [556, 197, 0], [578, 204, 1], [600, 212, 2], [619, 221], [627, 224]]), [10, 12, 11.4, 8.4, 4.4, 0], INK, { z });
  P.line(lidded([[540, 184], [562, 190, 0], [586, 199, 1], [608, 210, 2]], 0.6), [0, 2.4, 2.4, 0], INK, { z });
  folds();
  P.fill(disc(27, 0, 8), { z, col: [0.26, 0.21, 0.05], add: Math.min(1, k), soft: 18, wob: 0, a1: Math.min(1, k) });
}

// him in the gold, seen from where each eye stands: a pale figure with a headband and a long sword, four running drawings, nearer
// and larger as r goes. Bent round the ball of the eye
const RUNNING = [ // [the leg forward, the leg back, both hands on the hilt, the point]
  [[[7, 4], [8, 13]], [[-7, 5], [-14, 7]], [-5, -13], [-27, -20]],
  [[[3, 6], [-2, 13]], [[-6, 1], [-13, -2]], [-4, -15], [-23, -27]],
  [[[-1, 7], [-5, 13]], [[8, 3], [8, 11]], [9, -12], [2, -34]],
  [[[9, 2], [13, 11]], [[-6, 6], [-11, 12]], [11, -5], [33, -13]],
];
function swordsman(P, cl, e, r, side, disc) {
  const [front, back, hands, tip] = RUNNING[Math.floor(r * 7.999) % 4], k = (0.55 + 0.45 * r) * (side ? 1 : 0.9), lean = side ? 0.12 : -0.12;
  const bob = Math.floor(r * 7.999) % 2 ? -1.5 : 0, x = e[0] + (side ? -1 : 1) * 2, y = e[1] + 18 + bob;
  const ball = ([px, py]) => { const dx = px - e[0], dy = py - e[1] - 6, f = 1.12 - 0.3 * Math.min(1, (dx * dx + dy * dy) / 900); return [e[0] + dx * f, e[1] + 6 + dy * f]; };
  const at = (q) => q.map(([u, v]) => ball([x + (u + lean * v + 0.006 * (side ? 1 : -1) * v * v) * k, y + (v + 0.004 * u * u) * k]));
  const ink = "#1c1002", pale = "#fbf6dc", limb = (q, w, col = pale) => P.line(at(q), w.map((v) => v * k), col, { ...cl, a1: 1 });
  const both = (q, w) => { limb(q, w.map((v) => v + 2.6), ink); limb(q, w); };
  P.fill(disc(18.5, 0, 6), { ...cl, col: "#3a2604", a1: 0.72 });
  both([[0, 0], ...back], [6, 4.4, 2.4]);
  both([[0, 0], ...front], [6.4, 4.6, 2.6]);
  // the wide trousers swinging with the stride, and the jacket's shoulders over them
  const [fk, bk] = [front[0], back[0]];
  P.fill(at([[-3, -2], [6, 0], [fk[0] + 4, fk[1] + 2], [fk[0] - 2, fk[1] + 5], [2, 4], [bk[0] + 3, bk[1] + 5], [bk[0] - 5, bk[1] + 2]]), { ...cl, col: "#c9b27a", ink, inkW: 1.8 });
  P.fill(at([[-2, 1], [-7, -7], [-4, -11], [3, -12], [10, -9], [9, -4], [6, 1]]), { ...cl, col: pale, ink, inkW: 1.8 });
  limb([[1, -8], [4, 3]], [1.6, 1.4], ink);
  P.fill(at([[1, -15], [3, -20], [6, -18], [10, -19], [10, -13], [6, -10], [3, -11]]), { ...cl, col: pale, ink, inkW: 1.6 });
  limb([[2, -16], [10, -16]], [2.2, 2], "#39bfb2");
  limb([[2, -16], [-6, -19], [-13, -14]], [1.8, 1.4, 0.3]);
  limb([[0, -15], [-5, -13], [-11, -8]], [1.6, 1.2, 0.3]);
  both([[3, -8], [(hands[0] + 3) / 2 - 2, (hands[1] - 8) / 2 + 3], hands], [4, 3.2, 3]);
  limb([hands, tip], [6, 1.6], ink);
  limb([hands, tip], [3.8, 0.8], "#ffffff");
  // the light of the eye lies over the whole of him: a teal edge at his back
  limb([[-7, -7], [-4, -11], [1, -14], [3, -19]], [1.4, 1.2, 0.8, 0], "#2fd3c4");
  // the wet of the eye lies over him
  P.line(Array.from({ length: 7 }, (_, i) => [e[0] + 14.5 * Math.cos(3.6 + i * 0.3), e[1] + 6 + 14.5 * Math.sin(3.6 + i * 0.3)]), [0, 2.4, 3.2, 3.2, 2.6, 1.6, 0], [1.9, 1.95, 1.8], { ...cl, a1: 0.75 });
}

// inner ends pressed down on the lids; the near one a hair higher at the tail
const BROW = [[520, 168, 1], [546, 161], [578, 173], [604, 192], [623, 214, 1], [601, 200], [573, 182], [544, 170]];
function brows(P, F) {
  const z = 25;
  const move = (b, inner) => ([x, y, c]) => [x, y + b * (1.3 - 0.8 * smooth(0, 90, Math.abs(x - inner))), c];
  const far = BROW.map(move(F.brow[0], 623)), near = flip(BROW).map(([x, y, c]) => [x, y - 3 - 10 * smooth(660, 750, x), c]).map(move(F.brow[1], 657));
  for (const q of [far, near]) {
    P.fill(q, { z, col: "#141a36", ink: INK, inkW: 1.4 });
    P.line([q[0], q[1], q[2], q[3]].map(([x, y]) => [x, y - 4]), [0, 2.2, 1.8, 0], "#8fb6d6", { z, a1: 0.75 });
  }
  const a1 = Math.max(0.15, Math.min(0.55, 0.55 + (F.brow[0] + F.brow[1]) * 0.04));
  P.line([[628, 182], [635, 196], [632, 214]], [0, 3.4, 0], INK, { z, a1 });
  P.line([[651, 176], [646, 192], [650, 209]], [0, 3, 0], INK, { z, a1 });
}

// outline: heavy at the jaw, thin up the cheek, the window's rim on the far side and the key's edge on the near
function contour(P, rim, F) {
  const k = F.far ? 1.6 : 1, wide = (w) => w.map((v) => v * k);
  P.line([[505, 262], [508, 296], [514, 322], [538, 350], [561, 372], [600, 384], [640, 392], [680, 385], [719, 372], [744, 348], [766, 322], [773, 292], [775, 258]], wide([0, 2.6, 3.4, 4.4, 5.4, 6, 6.2, 5.4, 4.4, 3.4, 3, 2.4, 0]), INK);
  P.line([[540, 150], [516, 196], [510, 250]], [0, 4.4, 0], rim, { clip: SKULL });
  P.line([[752, 176], [770, 214], [772, 262], [764, 306], [746, 340], [722, 364]], [0, 3.6, 5, 4.6, 3.4, 0], "#effdff", { clip: SKULL });
}

const NECK = [[624, 340], [642, 432], [632, 498], [600, 532], [520, 562], [496, 660], [980, 660], [962, 546], [880, 522], [842, 494], [832, 430], [858, 340]];
function neck(P, rim, F) {
  P.fill(NECK, { col: FUR.fur, col2: FUR.dark, grad: [760, 520, 640, 460], ink: INK, inkW: 4, tex: 0.3 });
  keyed(P, F, 737, () => {
  const on = { clip: NECK };
  P.fill([[810, 420], [840, 420], [848, 492], [886, 524], [960, 548], [868, 560], [826, 520]], { ...on, col: "#cadbe1", tex: 0.3 });
  // the jaw's shadow, one hard shape
  P.fill([[590, 300], [890, 300], [860, 438], [818, 476], [776, 500], [752, 524, 1], [726, 496], [694, 508, 1], [670, 472], [632, 464], [598, 434]], { ...on, col: SHADOW, a1: 0.9 });
  P.fill([[460, 300], [660, 420], [674, 488], [652, 540], [694, 620], [460, 660]], { ...on, col: CORE, a1: 0.68 });
  P.line([[848, 414], [818, 470], [778, 522], [748, 556]], [0, 5.4, 4, 0], INK, on);
  P.line([[628, 424], [654, 478], [696, 526], [726, 556]], [0, 5, 3.4, 0], INK, on);
  P.line([[824, 478], [798, 520], [770, 548]], [0, 5, 0], "#9fc4d2", { ...on, a1: 0.55 });
  P.line([[738, 516], [748, 530], [739, 544]], [0, 3, 0], INK, { ...on, a1: 0.85 });
  P.line([[640, 470], [628, 510], [590, 536], [530, 562]], [0, 4.4, 3.4, 0], INK, on);
  P.line([[832, 476], [846, 506], [890, 526], [958, 546]], [0, 4.4, 3.4, 0], INK, on);
  P.line([[645, 440], [636, 500], [602, 536], [526, 566]], [0, 5, 4.4, 0], rim, on);
  });
}

// hair and coat in a wind, on twos: what is far from the head or the breastbone moves, the roots stay
const blown = (F) => F.wind && ((x, y) => {
  const t = twos(F.t), w = F.wind * smooth(0.85, 1.7, Math.hypot((x - CX) / 140, (y - 195) / 135));
  return [x + w * (15 * Math.sin(t * 7.3 - y * 0.024) + 9), y + w * 7 * Math.sin(t * 9.1 + x * 0.031)];
});
const fallen = (F) => F.wind && ((x, y) => [x + F.wind * smooth(130, 270, y) * (7 * Math.sin(twos(F.t) * 6.4) + 4), y]);
const flutter = (F) => F.wind && ((x, y) => {
  const t = twos(F.t), w = F.wind * 14 * smooth(90, 340, Math.abs(x - 742));
  return [x + w * Math.sin(t * 8 + y * 0.03), y + w * 0.55 * Math.sin(t * 7 + x * 0.021)];
});

// the hair wet-combed flat to the round of the skull: lower over the crown, the flicked points drawn in
const slick = (x, y) => { const d = x - CX, a = Math.abs(d); return [a > 116 ? CX + Math.sign(d) * (116 + (a - 116) * 0.56) : x, y < 150 ? 150 - (150 - y) * 0.74 : y]; };
// head, neck and shirt on the portrait's sheet; the coat goes on after. k: the head's size
function bust(P, rim, F, k = 1) {
  const headSpace = (draw) => P.with(place, () => under(P, k !== 1 && shrink(k), () => P.with(turn(F.pose), () => P.with(lean(F.open), draw))));
  if (P.backed) P.fill([[584, 336], [884, 326], [912, 420], [882, 530], [740, 566], [600, 540], [552, 420]], { col: CORE });
  under(P, flutter(F), () => collarBack(P));
  headSpace(() => under(P, blown(F), () => under(P, slick, () => hairBack(P, rim))));
  neck(P, rim, F);
  shirt(P);
  headSpace(() => {
    sealHead(quiet(P), { t: F.t, pal: FUR, four: false, grin: 0, open: 0.02 });
    keyed(P, F, CX, () => { shade(P); contour(P, rim, F); });
    under(P, snout, () => { muzzle(P, F); mouth(P, F); nose(P, F); whiskers(P, F); });
    const eyes = P.lit === undefined ? P : P.lit;
    if (eyes) [(p) => p, flip].forEach((m, i) => eye(eyes, m, F, i));
    brows(P, F);
    under(P, blown(F), () => { under(P, slick, () => hairTop(P)); under(P, fallen(F), () => under(P, slick, () => strand(P))); });
  });
}

// the bust and the thrust hand, big on the sheet. hand: false for a close-up or an empty hand
export function portrait(P, o = {}) {
  const F = acting(o, POSE), b = F.breath;
  lighting(P, o, (Q) => {
    under(Q, b && ((x, y) => [x + (x - 742) * 0.014 * b * smooth(480, 640, y), y - 8 * b * (1 - smooth(640, 800, y))]), () => {
      bust(Q, RIM, F);
      under(Q, flutter(F), () => coat(Q, RIM, F.light));
    });
    if (o.hand !== false) hand(Q, RIM);
  });
}

// the eyes filling the frame. size: how large (3); reflect: the swordsman's run
export function closeUp(P, o = {}) {
  const F = acting({ detail: true, ...o }, POSE);
  lighting(P, o, (Q) => small(Q, [636, 372, o.size ?? 3], (S) => bust(S, RIM, F)));
}

// the portrait's sheet drawn small onto another: its point (742, 250) lands on (x, y). Ink thins less than the drawing shrinks
function small(P, [x, y, k], draw) {
  const i = k ** 0.62, w = (o = {}) => ({ ...o, inkW: (o.inkW ?? 0) * i, soft: (o.soft ?? 0) * k, rimW: (o.rimW ?? 4) * i, shadeW: (o.shadeW ?? 10) * k, jag: (o.jag ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(k, 1.4) });
  const scaled = (B) => B && { light: B.light, lit: B.lit && scaled(B.lit), fill: (p, o) => B.fill(p, w(o)), line: (p, wd, c, o) => B.line(p, wd, c, w(o)), with: (f, d) => B.with(f, d) };
  const Q = scaled(P);
  if (P.lit === null) Q.lit = null;
  Q.backed = P.backed;
  P.with((px, py) => [x + (px - 742) * k, y + (py - 250) * k, k ** 0.82], () => draw(Q));
}
const skullAt = ([x, y, k], F) => SKULL.map((p) => { const [a, b] = lean(F.open)(p[0], p[1]), [c, d] = turn(F.pose)(a, b, 0), [g, h] = shrink(FIGURE_HEAD)(c, d), [e, f] = place(g, h); return [x + (e - 742) * k, y + (f - 250) * k]; });

const STAND = { yaw: -0.36, pitch: 0.12, roll: 0.02 };
const broad = (x, y) => { const d = x - 655; return [x + Math.sign(d) * 17 * smooth(70, 170, Math.abs(d)) * (1 - smooth(300, 440, y)), y]; };
// three quarter from below: under the collar the far half is foreshortened, and what is nearer the lens is wider
const turned = (x, y) => { const k = smooth(285, 400, y); return [655 + (x - 655) * (1 + (x < 655 ? -0.15 : 0.05) * k) * (1 + 0.16 * smooth(340, 720, y)), y]; };
const chest = (F) => F.breath && ((x, y) => [x, y - 4 * F.breath * (1 - smooth(380, 500, y))]);
const hem = (F) => F.hem && ((x, y) => { const t = twos(F.t), w = F.hem * 30 * smooth(450, 760, y); return [x + w * (Math.sin(t * 6 - y * 0.02) + 0.5), y + w * 0.3 * Math.sin(t * 8 + x * 0.03)]; });

export function stand(P, o = {}) {
  const F = { ...acting(o, STAND), far: true }, at = [652, 138, 0.38];
  lighting(P, o, (Q) => {
    Q.with(turned, () => {
      standLegs(Q);
      Q.with((x, y) => [x, y - 26 * smooth(290, 500, y)], () => {
        Q.with(broad, () => farSleeve(Q, RIM));
        hanging(Q);
        cuff(Q, [482, 500], [520, 506], [3, -20]);
      });
      under(Q, hem(F), () => standSkirt(Q));
    });
    under(Q, chest(F), () => {
      small(Q, at, (S) => bust(S, RIM, F, FIGURE_HEAD));
      Q.with(turned, () => Q.with(broad, () => standTorso(Q, RIM)));
      small(Q, at, (S) => under(S, flutter(F), () => lapels(S, RIM, F.light)));
      Q.with(turned, () => {
        tucked(Q);
        Q.with(broad, () => nearSleeve(Q, RIM));
        cuff(Q, [712, 372], [718, 418], [20, 0]);
        placket(Q);
      });
    });
  });
}

const SIT = { yaw: -0.08, pitch: -0.05, roll: 0.11 };
// chair: false leaves him on nothing
export function sit(P, o = {}) {
  const F = { ...acting(o, SIT), far: true }, at = [655, 150, 0.42];
  if (o.chair !== false) chair(P);
  lighting(P, o, (Q) => {
    under(Q, hem(F), () => seatSkirt(Q));
    under(Q, chest(F), () => {
      Q.with(broad, () => restSleeve(Q, RIM));
      small(Q, at, (S) => bust(S, RIM, F, FIGURE_HEAD));
      Q.with(broad, () => seatTorso(Q, RIM));
      small(Q, at, (S) => under(S, flutter(F), () => lapels(S, RIM, F.light)));
    });
    seatLegs(Q);
    lapFlaps(Q);
    draped(Q);
    cuff(Q, [502, 378], [530, 402], [12, -12]);
    Q.with(broad, () => chinSleeve(Q, RIM));
    onCheek(Q, skullAt(at, F));
    cuff(Q, [755, 298], [798, 280], [9, 20]);
  });
}

// Magistrate Vell, the bell-tower logician: an original character worn by the seal. Silver hair swept into a ribboned queue, a
// monocle, a cobalt frock coat with a crimson wing collar, and a quill that strikes out its own writs. Behind him, the Tocsin.
// Native sheet: head centre x = 640, chin y = 360, soles y = 1500. The bust is what a camera at zoom 1 sees of it.
import { mix } from "../painter.js";
import { CX, SKULL, flip, sealHead, turn } from "./seal-head.js";
import { BLUSH, COAT, FUR, GLOVE, HAIR, INK, JAW, MAGENTA, RED, SILVER, inked, lerp2, place, ring, scaled, sway } from "./vell-kit.js";
import { quill, writ } from "./vell-props.js";

export { decree, inkSlash, quill, writ } from "./vell-props.js";
export { tocsin } from "./vell-tocsin.js";
export { COBALT, MAGENTA } from "./vell-kit.js";
export { turn };
export const EXPRESSIONS = {
  calm: { open: 0.72, grin: 0, brow: 1, glow: 0.8, jaw: 0, pitch: 0 },
  power: { open: 1, grin: 0.4, brow: -4, glow: 1.9, jaw: 0, pitch: 0.04 },
  shout: { open: 0.6, grin: 1, brow: -6, glow: 2.2, jaw: 1, pitch: -0.36 },
};

const same = (p) => p, both = [same, flip];

// ---- hair ------------------------------------------------------------------------------------------------------------------------
function clump(P, q, { z = 6, col = HAIR.lit, col2, grad, hard, jag, shade = HAIR.dark, shadeW = 17, strands = [], hi = [], rim, rimDir } = {}) {
  P.fill(q, { z, col, col2, grad, hard, jag, ink: INK, inkW: 3, inkV: 0.8, shade, shadeW, light: [-0.3, -0.95], rim, rimW: 6, rimDir, tex: 0.14 });
  // each drawn strand gets two finer companions, so the lock reads as hair and not as a blade
  for (const st of strands) {
    P.line(st, [0, 3, 0], HAIR.dark, { z, clip: q });
    for (const d of [-9, 11]) P.line(st.slice(d > 0 ? 1 : 0).map(([x, y]) => [x + d * 0.6, y + d]), [0, 1.4, 0], d < 0 ? HAIR.mid : HAIR.dark, { z, clip: q });
  }
  for (const h of hi) P.line(h, [0, 9, 0], HAIR.hi, { z, clip: q });
}

// the queue: gathered at the nape, tied, then thrown to the viewer's left by the wind
function queue(P, { t = 0, wind = 1, rim }) {
  const s = (i, k) => sway(t, i, wind * k);
  const o = { z: -10, col: HAIR.lit, col2: HAIR.mid, hard: 0.9, jag: 34, shade: HAIR.dark, shadeW: 20, rim, rimDir: [-0.6, -0.8] };
  clump(P, [[545, 212], [488, 244], [446, 290], [436, 326], [470, 344], [516, 316], [552, 282]], { ...o, col2: undefined, strands: [[[536, 230], [486, 268], [452, 312]], [[542, 262], [500, 296], [466, 330]]] });
  // the low lock, in the queue's own shadow
  clump(P, [[470, 318], [414, 372 + s(1, 2)], [392, 440 + s(2, 3)], [330, 512 + s(3, 4)], [214, 540 + s(4, 7), 1], [288, 556 + s(5, 4)], [252, 612 + s(6, 8), 1], [358, 566 + s(7, 4)], [426, 490 + s(8, 2)], [462, 402], [492, 340]],
    { ...o, col: HAIR.mid, col2: HAIR.dark, grad: [470, 330, 250, 600], strands: [[[468, 340], [426, 440], [350, 532], [238, 546]], [[480, 350], [446, 452], [380, 540], [272, 602]]] });
  // the main lock: one long S thrown out flat, forked at the end
  clump(P, [[462, 292], [398, 264 + s(1, 1)], [318, 290 + s(2, 3)], [232, 342 + s(3, 4)], [140, 336 + s(4, 5)], [40, 268 + s(5, 9), 1], [104, 366 + s(6, 6)], [28, 420 + s(7, 9), 1], [148, 420 + s(8, 6)], [118, 486 + s(9, 8), 1], [226, 434 + s(10, 4)], [330, 398 + s(11, 2)], [414, 368], [468, 336]],
    { ...o, grad: [440, 300, 80, 400], strands: [[[454, 300], [360, 296], [240, 368], [120, 344], [58, 284]], [[456, 312], [372, 332], [262, 398], [150, 392], [52, 416]], [[456, 326], [396, 366], [300, 388], [220, 420], [134, 472]], [[420, 290], [350, 300], [290, 336]]], hi: [[[428, 284], [370, 282], [316, 308]], [[238, 362], [172, 366], [112, 338]], [[220, 400], [170, 404], [112, 412]]] });
  // one flyaway lock over the top of the knot
  clump(P, [[462, 292], [402, 236 + s(12, 2)], [318, 222 + s(13, 4)], [236, 166 + s(14, 8), 1], [306, 248 + s(15, 4)], [396, 282], [442, 314]], { ...o, strands: [[[452, 298], [384, 250], [300, 226], [252, 182]]] });
}
// the crimson bow that ties it, with two long streamers
function ribbon(P, { t = 0, wind = 1 }) {
  const s = (i, k) => sway(t, i, wind * k);
  const o = { z: -6, col: RED.base, shade: RED.dark, shadeW: 14, ink: INK, inkW: 3, light: [-0.3, -0.95] };
  P.fill([[444, 322], [430, 392 + s(1, 2)], [366, 440 + s(2, 4)], [360, 500 + s(3, 5)], [296, 530 + s(4, 8), 1], [346, 540 + s(5, 6)], [344, 582 + s(6, 8), 1], [398, 516 + s(7, 4)], [402, 458 + s(8, 3)], [462, 402], [470, 334]], { ...o, col: "#7e0a2c" });
  P.fill([[448, 300], [390, 352 + s(9, 2)], [300, 366 + s(10, 5)], [236, 430 + s(11, 7)], [164, 428 + s(12, 9), 1], [222, 462 + s(13, 6)], [200, 506 + s(14, 9), 1], [272, 458 + s(15, 5)], [330, 412 + s(16, 3)], [420, 388], [470, 326]], o);
  P.line([[446, 318], [380, 372 + s(9, 2)], [296, 392 + s(10, 5)], [228, 450 + s(11, 7)]], [0, 5, 4, 0], RED.lit, { z: -6 });
  P.fill([[456, 302], [430, 244 + s(17, 2)], [384, 224 + s(18, 3), 1], [380, 268], [396, 306], [446, 328]], o);
  P.fill([[452, 304], [494, 258], [540, 250 + s(19, 2), 1], [524, 292], [468, 326]], o);
  for (const q of [[[446, 306], [420, 266], [392, 240]], [[460, 306], [492, 278], [526, 262]]]) P.line(q, [0, 4, 0], RED.dark, { z: -6 });
  P.fill([[432, 296, 1], [464, 290], [480, 318, 1], [448, 340], [428, 322]], { ...o, col: RED.lit });
}

function hairBack(P, o) {
  P.fill([[512, 270], [486, 185], [498, 104], [550, 54], [640, 34], [732, 50], [788, 100], [806, 180], [792, 272], [720, 240], [640, 150], [560, 240]], { z: -10, col: HAIR.deep, ink: INK, inkW: 2.6, rim: o.rim2, rimDir: [0.8, -0.6], rimW: 4 });
}

const CREST = [[724, 132], [752, 102], [724, 62], [664, 42], [590, 46], [528, 74], [492, 122], [456, 172, 1], [500, 150], [488, 204, 1], [522, 160], [552, 134], [594, 118], [650, 112], [700, 116]];
// the angel ring: broken blades of light across the crown
const GLOSS = [
  [[490, 164, 1], [508, 128], [538, 98, 1], [524, 130], [528, 150, 1], [510, 144]],
  [[552, 94, 1], [584, 76], [618, 68, 1], [592, 86], [588, 104, 1], [576, 92]],
  [[640, 66, 1], [668, 66], [690, 72, 1], [668, 76], [662, 94, 1], [654, 76]],
  [[714, 80, 1], [736, 92], [748, 108, 1], [728, 96]],
];
function hairFront(P, { t = 0, wind = 1, rim, rim2 }) {
  const s = (i, k = 1) => sway(t, i, wind * k);
  const tips = (grad) => ({ col2: HAIR.mid, grad, hard: 0.92, jag: 30 });
  // left sideburn and the right side drawn back over the ear
  clump(P, [[548, 118], [512, 148], [496, 215], [498, 262], [472, 372 + s(1, 3), 1], [516, 312], [522, 268], [540, 322 + s(2, 2), 1], [536, 230], [546, 172], [568, 130]], { ...tips([520, 180, 500, 350]), rim, rimDir: [-0.95, -0.2], strands: [[[532, 140], [508, 210], [506, 270], [480, 354]], [[546, 150], [526, 220], [534, 306]]] });
  clump(P, [[696, 100], [756, 104], [798, 142], [814, 210], [806, 262], [828, 336 + s(3, 3), 1], [788, 296], [782, 344 + s(4, 2), 1], [766, 240], [762, 182], [736, 146], [700, 128]], { ...tips([740, 130, 800, 330]), rim: rim2, rimDir: [0.95, -0.2], strands: [[[720, 112], [774, 146], [792, 220], [818, 320]], [[730, 130], [762, 180], [774, 260], [782, 326]]], hi: [[[746, 118], [778, 146], [794, 188]]] });
  // the crest: two flicks, then the wave swept from the parting to the left
  clump(P, [[742, 92], [724, 34], [668, -4], [556, -22 + s(5, 3), 1], [624, 16], [652, 52], [672, 90]], { col: HAIR.mid, rim: rim2, rimDir: [0.4, -0.9], strands: [[[718, 74], [674, 24], [580, -14]]] });
  clump(P, [[650, 62], [586, 22], [508, 20], [420, 74 + s(6, 4), 1], [506, 56], [548, 66], [556, 100]], { col: HAIR.mid, rim, rimDir: [-0.4, -0.9], strands: [[[628, 56], [548, 32], [446, 66]]] });
  clump(P, CREST.map(([x, y, c], i) => (c ? [x, y + s(i, 1.5), c] : [x, y])), {
    ...tips([620, 70, 470, 200]), rim, rimDir: [-0.7, -0.7],
    strands: [[[730, 112], [668, 62], [580, 66], [512, 116], [468, 164]], [[718, 120], [650, 84], [576, 94], [524, 140], [496, 190]], [[690, 56], [610, 52], [540, 80], [502, 118]], [[710, 116], [658, 100], [600, 108]]],
  });
  for (const q of GLOSS) P.fill(q, { z: 6, col: HAIR.hi, clip: CREST, wob: 0.4 });
  // the forelock: one long blade across the brow
  const lock = [[722, 96], [668, 88], [600, 116], [552, 146], [520, 190], [506, 262 + s(9, 2), 1], [532, 216], [542, 192], [556, 222 + s(10), 1], [560, 184], [586, 164], [630, 150], [678, 144], [668, 170, 1], [712, 136]];
  clump(P, lock, { z: 16, shadeW: 14, ...tips([670, 100, 512, 250]), strands: [[[708, 108], [630, 116], [560, 154], [526, 200], [510, 248]], [[706, 126], [640, 134], [580, 158], [554, 210]]], hi: [[[676, 102], [624, 112], [588, 132]], [[566, 140], [540, 162], [528, 184]]] });
  // flyaways off the parting
  for (const q of [[[716, 98], [752, 118], [760, 160 + s(11)], [744, 196 + s(12, 2)]]]) { P.line(q, [8, 5, 0], INK, { z: 18 }); P.line(q, [4.4, 2.8, 0], HAIR.lit, { z: 18 }); }
}

// ---- face ------------------------------------------------------------------------------------------------------------------------
// the window is behind him: one hard shadow plane down the far cheek and under the fringe, a lightning edge on both
function faceShade(P, { rim = "#7ea4ff", rim2 = "#ff6ad0" }) {
  const on = { clip: SKULL, col: "#74619c" };
  P.fill([[790, 150], [738, 158], [748, 214], [726, 252], [742, 268], [716, 300], [712, 336], [668, 372], [640, 400], [800, 400]], { ...on, z: 6, a1: 0.66 });
  P.fill([[496, 110], [790, 110], [790, 170], [722, 160], [700, 146], [668, 172, 1], [650, 140], [600, 162], [578, 180, 1], [566, 160], [540, 194, 1], [500, 186]], { ...on, z: 6, a1: 0.6 });
  P.line([...ring(692, 211, 47, 45, 24), [739, 211]], [8, 8], "#171336", { z: 8, clip: SKULL, a1: 0.45, wob: 0 });
  P.line([[512, 236], [507, 278], [513, 316]], [0, 11, 0], rim, { z: 4, clip: SKULL });
  P.line([[770, 218], [772, 270], [764, 316]], [0, 11, 0], rim2, { z: 4, clip: SKULL });
}
// the pup's blush, carried into the man
function blush(P, x, y, clip) {
  for (const m of both) {
    P.fill(m(ring(x, y, 27, 14)), { z: 20, col: BLUSH, a1: 0.55, soft: 10, clip, wob: 0 });
    for (let i = 0; i < 3; i++) P.line(m([[x - 12 + i * 10, y - 5], [x - 18 + i * 10, y + 7]]), [0, 2.4, 0], "#b8305c", { z: 21, clip });
  }
}
// no closed jaw on the bust: the chin line is painted out into the neck
function jowl(P) {
  P.line([[508, 300], [514, 330], [562, 372], [640, 392], [718, 372], [766, 330], [772, 300]], [0, 9, 15, 17, 15, 9, 0], JAW, { z: 2, wob: 0 });
}
// the shared head's eye bags, brow mud and cheek fringe are turned down: this face is the pup's round cream
function clean(P, draw) {
  const was = ["fill", "line"].map((k) => [k, Object.hasOwn(P, k), P[k]]), [fill, line] = was.map((w) => w[2]);
  // sockets (z 8), the brow's hair shadow and the two jaw planes, by the values the shared head gives them
  const soften = (o) => (o.z === 8 ? 0.14 : o.soft === 5 && o.a1 === 0.75 ? 0.35 : o.soft === 2 && o.a1 === 0.72 ? 0.42 : o.soft === 6 && o.a1 === 0.8 ? 0.28 : o.a1);
  P.fill = (q, o = {}) => fill.call(P, q, { ...o, a1: soften(o) });
  P.line = (q, w, col, o = {}) => {
    if (o.z === -14 || (o.z === -6 && q[1][1] > 250) || ((o.z === 14 || o.z === 10) && q[0][1] > 205 && q[0][1] < 250)) return;
    line.call(P, q, w, col, o);
  };
  try { draw(); } finally { for (const [k, had, own] of was) if (had) P[k] = own; else delete P[k]; }
}
// the muzzle swelled into the pup's two round lobes
const plump = (x, y) => { const g = Math.exp(-(((x - 640) / 96) ** 2 + ((y - 275) / 52) ** 2)); return [640 + (x - 640) * (1 + 0.42 * g), 275 + (y - 275) * (1 + 0.24 * g)]; };

function monocle(P, { t = 0, glow = 1, glint = 0 }) {
  const z = 30, x = 703, y = 199, q = [...ring(x, y, 47, 45, 24), [x + 47, y]];
  P.fill(ring(x, y, 45, 43), { z, col: "#86a8ff", a1: 0.1, wob: 0 });
  // the flash that hides the eye
  if (glint > 0) {
    P.fill(ring(x, y, 45, 43, 24), { z, col: [1.5, 1.25, 1.8], a1: Math.min(1, glint), wob: 0 });
    P.fill([[x - 40, y + 20], [x + 16, y - 40], [x + 30, y - 32], [x - 28, y + 32]], { z, col: MAGENTA, a1: 0.75 * glint, wob: 0 });
  }
  P.line(q, [11, 11], INK, { z, wob: 0 });
  P.line(q, [5.5, 5.5], SILVER.base, { z, wob: 0 });
  P.line([[x - 30, y - 34], [x - 6, y - 45], [x + 20, y - 42]], [0, 3.5, 0], SILVER.lit, { z, wob: 0 });
  P.line([[x + 14, y - 22], [x + 30, y - 6]], [0, 4, 0], SILVER.lit, { z, a1: 0.5 * Math.min(1, glow), wob: 0 });
  if (glint > 0.68) {
    const sx = x + 33, sy = y - 32, a = 42, b = 6;
    P.fill([[sx - a, sy, 1], [sx - b, sy - b, 1], [sx, sy - a, 1], [sx + b, sy - b, 1], [sx + a, sy, 1], [sx + b, sy + b, 1], [sx, sy + a, 1], [sx - b, sy + b, 1]], { z, col: [2.4, 2.1, 2.6], wob: 0 });
  }
  const w = sway(t, 3);
  for (let i = 0; i < 17; i++) {
    const u = (i + 1) / 17, X = mix(x + 45, 768, u) + Math.sin(u * 3.14) * (34 + w * 0.6), Y = mix(y + 14, 372, u);
    P.fill(ring(X, Y, i % 2 ? 2.6 : 4.4, i % 2 ? 5 : 3.6, 8), { z, col: SILVER.lit, ink: INK, inkW: 1.4, wob: 0 });
  }
}
// the laugh: a jaw far lower than the head's own, two fangs up, two down, and the tongue
function jawDrop(P, k) {
  const y = (v) => 292 + (v - 292) * k, Q = (pts) => pts.map(([a, b, c]) => [a, y(b), c]);
  const maw = Q([[566, 284, 1], [585, 297], [612, 298], [640, 291], [668, 298], [695, 297], [714, 284, 1], [710, 318], [688, 354], [640, 374], [592, 354], [570, 318]]);
  const z = 22, on = { z, clip: maw }, tooth = { ...on, col: "#f1ebee", ink: INK, inkW: 1.8 };
  P.fill(maw, { z, col: "#2a0716", col2: "#5a0c2a", grad: [640, y(300), 640, y(370)], ink: INK, inkW: 4 });
  P.fill(Q([[590, 362], [604, 336], [626, 328], [640, 336], [654, 328], [676, 336], [690, 362], [640, 386]]), { ...on, col: "#b81e44", shade: "#62082a", shadeW: 14, ink: INK, inkW: 2 });
  P.line(Q([[640, 338], [641, 364]]), [0, 3.4, 0], "#4c0618", on);
  P.fill(Q([[562, 282, 1], [580, 302], [584, 300, 1], [591, 324, 1], [599, 303, 1], [620, 310], [640, 302], [660, 310], [681, 303, 1], [689, 324, 1], [696, 300, 1], [700, 302], [718, 282, 1], [640, 280]]), tooth);
  for (const x of [610, 626, 640, 654, 670]) P.line(Q([[x, 294], [x, 307]]), [1.4, 0], "#8a7884", on);
  P.fill(Q([[576, 334, 1], [592, 348], [598, 346, 1], [604, 330, 1], [611, 352, 1], [640, 362], [669, 352, 1], [676, 330, 1], [682, 346, 1], [690, 348], [704, 334, 1], [690, 362], [640, 380], [590, 362]]), { ...tooth, col: "#d8ccd6" });
  P.line(maw.slice(6).concat([maw[0]]).map(([a, b]) => [a, b]), [3, 4.6, 4.6, 3], INK, { z });
}

/** The head with hair, queue, ribbon and monocle. Native sheet: centre x 640, crown 105, chin 360; queue out to x 30, crest up to
    y -25. Options: t (wind in hair), expr ("calm" | "power" | "shout"), yaw, pitch, roll, dx, dy, glow (eyes), rim (cobalt light
    from the left), rim2 (from the right; magenta when rim is set), wind (0..2), look [x, y], glint 0..1 (the monocle flashes),
    monocle (false to drop it), queue (false to drop the tail). open, grin, brow, jaw, pitch override the expression.
    thrown 0..1 (head back, features ride up) follows from a shout with negative pitch. */
export function head(P, o = {}) {
  const e = { ...EXPRESSIONS[o.expr ?? "calm"], ...o };
  e.pitch = o.pitch ?? EXPRESSIONS[o.expr ?? "calm"].pitch;
  e.rim2 = o.rim2 ?? (o.rim && MAGENTA);
  const thrown = o.thrown ?? (e.jaw > 0.5 && e.pitch < 0 ? Math.min(1, -e.pitch * 2.6) : 0);
  P.with(turn(e), () => P.with((x, y, z) => [x, y - thrown * Math.max(0, z) * 0.9], () => {
    hairBack(P, e);
    const f = o.fall ?? 0; // 1: the queue drops down his back instead of streaming out
    const tail = () => P.with((x, y) => [470 + (x - 470) * (x < 470 ? 1 - 0.55 * f : 1), y + Math.max(0, 470 - x) * 0.6 * f], () => { queue(P, e); ribbon(P, e); });
    if (o.queue !== false) tail();
    P.with(plump, () => clean(P, () => sealHead(P, { ...e, pal: FUR, four: false, low: 0 })));
    faceShade(P, e);
    if (!o.full) jowl(P);
    blush(P, 535, 262, SKULL);
    P.with(plump, () => {
      // the lower edge of each lobe
      if ((e.grin ?? 0) < 0.15) for (const m of both) P.line(m([[570, 268], [574, 287], [592, 297], [616, 299], [640, 291]]), [0, 2.4, 3, 2.4, 1.4], INK, { z: 27 });
      if (thrown > 0) P.fill([[500, 366], [560, 344], [640, 356], [720, 344], [780, 366], [720, 410], [560, 410]], { clip: SKULL, col: "#74619c", a1: 0.6 * thrown, wob: 0 });
      if (e.jaw > 0.02) jawDrop(P, e.jaw);
    });
    hairFront(P, e);
    if (o.monocle !== false) monocle(P, e);
  }));
}

// ---- the laugh: head thrown back, seen from under the chin -------------------------------------------------------------------------
// one outline from crown to a blunt jaw wedge; the chin drops as the mouth opens
const under = (open) => { const c = 58 * open; return [[640, 100], [596, 104], [556, 124], [532, 166], [508, 214], [498, 262], [516, 302], [556, 312 + c * 0.5], [598, 334 + c], [640, 346 + c], [682, 334 + c], [724, 312 + c * 0.5], [764, 302], [782, 262], [774, 214], [756, 162], [728, 122], [684, 104]]; };
// separated locks flung off the crown: root, belly, tip (the tip swings with the beat), inner edge
const LOCKS = [
  [[716, 100], [800, 92], [862, 138], [946, 138, 1], [858, 184], [804, 176], [752, 144]],
  [[700, 112], [778, 130], [820, 200], [832, 276], [898, 356, 1], [806, 322], [784, 250], [748, 170]],
  [[744, 170], [798, 238], [794, 330], [826, 446, 1], [748, 372], [738, 286], [732, 212]],
  [[564, 100], [480, 92], [418, 138], [334, 138, 1], [422, 184], [476, 176], [528, 144]],
  [[580, 112], [502, 130], [460, 200], [448, 276], [382, 356, 1], [474, 322], [496, 250], [532, 170]],
  [[536, 170], [482, 238], [486, 330], [454, 446, 1], [532, 372], [542, 286], [548, 212]],
];
// jaw 0..1 how wide the mouth is this drawing; swing -1..1 the hair's whip; star 0..1 the spark on the monocle's rim
function thrownHead(P, { t = 0, wind = 1, jaw = 1, star = 0, swing = 0, rim, rim2 }) {
  const s = (i, k = 1) => sway(t, i, wind * k), lock = { col: HAIR.lit, col2: HAIR.mid, hard: 0.92, jag: 26, ink: INK, inkW: 3.4 };
  // the queue whips behind him, against the head's own move
  const c = Math.cos(0.3 * swing - 0.12), n = Math.sin(0.3 * swing - 0.12);
  P.with((x, y) => [545 + (x - 545) * c - (y - 212) * n, 212 + (x - 545) * n + (y - 212) * c], () => { queue(P, { t, wind, rim }); ribbon(P, { t, wind }); });
  LOCKS.forEach((q, i) => {
    const tip = q.findIndex((p, k) => p[2] && k > 0), flung = q.map(([x, y, h], k) => (k === tip ? [x + 34 * swing + s(i, 2), y + 22 * Math.abs(swing) + s(i + 3, 2), 1] : [x, y, h])), mid = (a) => [(q[0][0] + q[a][0]) / 2, (q[0][1] + q[a][1]) / 2];
    const end = flung[tip], root = q[0];
    clump(P, flung, { ...lock, z: -8, grad: [root[0], root[1] + 40, end[0], end[1]], shade: HAIR.dark, shadeW: 16, rim: q[tip][0] > 640 ? rim2 : rim, rimDir: [q[tip][0] > 640 ? 0.9 : -0.9, -0.3], strands: [[root, mid(tip), [end[0], end[1] - 6]], [q[q.length - 1], mid(tip - 1), [end[0] - 6, end[1] - 16]]] });
  });
  const open = 0.1 + 0.9 * jaw, U = under(open), on = { clip: U }, chin = 58 * open;
  P.fill(U, { col: FUR.fur, ink: INK, inkW: 3.4, tex: 0.3, rim, rimW: 8, rimDir: [-0.95, -0.2] });
  // the underside of the jaw: one lit wedge toward us, a shadow plane at each hinge
  P.fill([[554, 262], [640, 300], [726, 262], [700, 322 + chin], [640, 346 + chin], [580, 322 + chin]], { ...on, col: FUR.pale, soft: 5 });
  for (const m of both) P.fill(m([[480, 262], [526, 262], [556, 306 + chin * 0.6], [612, 346 + chin], [480, 420]]), { ...on, col: FUR.dark });

  P.with((x, y) => [x, 96 + (y - 96) * 0.82], () => {
    // eyes far up, foreshortened and half behind the muzzle: red slits looking down the nose at what it beat
    for (const k of both) {
      const slit = k([[532, 172, 1], [560, 164], [600, 180, 1], [582, 190], [550, 188]]);
      P.fill(slit, { col: "#e0141c", col2: "#ff8a70", grad: [568, 164, 568, 188], ink: INK, inkW: 3 });
      P.fill(k(ring(570, 177, 5, 8)), { col: "#14020a", clip: slit, wob: 0 });
      P.fill(k(ring(562, 172, 3)), { col: [2, 1.9, 1.9], wob: 0 });
      P.line(k([[524, 168], [558, 158], [606, 182]]), [2, 11, 3], INK);
      P.line(k([[528, 148], [564, 144], [610, 168]]), [0, 10, 4], HAIR.dark);
    }
    const Y = (y) => 232 + (y - 232) * open, Q = (pts) => pts.map(([a, b, h]) => [a, Y(b), h]);
    const maw = [[544, 240, 1], [576, 218], [612, 222], [640, 232], [668, 222], [704, 218], [736, 240, 1], [720, Y(292)], [686, Y(338)], [640, Y(352)], [594, Y(338)], [560, Y(292)]];
    P.fill(maw, { col: "#2a0716", col2: "#66102f", grad: [640, 236, 640, Y(340)], ink: INK, inkW: 5 });
    const m = { clip: maw }, tooth = { ...m, col: "#f6f0f0", ink: INK, inkW: 2.2 };
    // the roof of the mouth, ridged: only a head thrown back shows it
    P.fill([[566, 236], [604, 224], [640, 236], [676, 224], [714, 236], [686, 262], [640, 270], [594, 262]], { ...m, col: "#8c1e42" });
    for (const y of [244, 254]) P.line([[598, y], [640, y + 8], [682, y]], [0, 3, 0], "#560a28", m);
    P.fill(Q([[588, 334], [602, 298], [628, 284], [640, 292], [652, 284], [678, 298], [692, 334], [640, 358]]), { ...m, col: "#c42450", shade: "#6a0a2e", shadeW: 16, ink: INK, inkW: 2.4 });
    P.line(Q([[640, 294], [641, 332]]), [0, 4, 0], "#5a0820", m);
    P.fill([[544, 236, 1], [572, 230], [582, 236, 1], [592, 232 + 42 * open, 1], [604, 232, 1], [624, 241, 1], [640, 234, 1], [656, 241, 1], [676, 232, 1], [688, 232 + 42 * open, 1], [698, 236, 1], [708, 230], [736, 236, 1], [704, 210], [640, 214], [576, 210]], tooth);
    P.fill(Q([[556, 286, 1], [588, 320], [598, 320, 1], [607, 294, 1], [616, 328, 1], [640, 336], [664, 328, 1], [673, 294, 1], [682, 320, 1], [692, 320], [724, 286, 1], [700, 354], [640, 372], [580, 354]]), { ...tooth, col: "#ded2dc" });
    P.line(maw.slice(6).concat([maw[0]]), [4, 7, 7, 4], INK);
    // muzzle pads, whiskers, the nose from below with both nostrils gaping
    for (const k of both) {
      P.fill(k([[640, 190], [612, 176], [578, 180], [552, 206], [540, 240, 1], [576, 222], [610, 226], [640, 234, 1]]), { col: FUR.pale, col2: FUR.light, grad: [600, 196, 600, 228], hard: 0.85, jag: 8, ink: INK, inkW: 3 });
      for (const [x, y] of [[588, 198], [602, 208], [574, 210], [614, 198], [591, 216]]) P.fill(k(ring(x, y, 2.6, 2.2, 6)), { col: INK, wob: 0 });
      for (let i = 0; i < 4; i++) P.line(k([[584 - i * 5, 202 + i * 6], [522, 198 + i * 20 + s(i + 9)], [450 - i * 6, 226 + i * 34 + s(i + 9, 3)]]), [3, 2, 0], i % 2 ? "#ffffff" : INK);
    }
    P.fill([[640, 146], [604, 154], [592, 174], [612, 196], [640, 206, 1], [668, 196], [688, 174], [676, 154]], { col: "#3a3440", col2: "#6a6478", grad: [640, 196, 640, 160], hard: 0.7, ink: INK, inkW: 3.4 });
    for (const k of both) P.fill(k([[602, 178, 1], [622, 166], [636, 180], [630, 196], [610, 192]]), { col: "#06040a" });
    P.line([[618, 156], [640, 152], [662, 156]], [0, 3, 0], "#c8c4dc");
    P.line([[640, 206], [640, 232]], [4, 3], INK);
  });
  blush(P, 536, 232, U);
  // only a sliver of crest: the crown has tipped away
  P.fill([[548, 138, 1], [540, 104], [562, 74], [518, 62 + s(5, 3), 1], [604, 66], [626, 40 + s(6, 2), 1], [678, 68], [752, 58 + s(7, 3), 1], [728, 94], [746, 112], [732, 138, 1], [708, 112], [668, 122], [642, 104, 1], [618, 124], [574, 112]], { ...lock, grad: [640, 60, 640, 136], shade: HAIR.dark, shadeW: 14, rim, rimW: 6, rimDir: [-0.6, -0.8] });
  // the monocle seated round the far eye, its chain swinging
  const q = [...ring(714, 156, 37, 31, 22), [751, 156]];
  P.fill(ring(714, 156, 36, 30, 22), { col: "#86a8ff", a1: 0.16, wob: 0 });
  P.line(q, [10, 10], INK, { wob: 0 }); P.line(q, [5, 5], SILVER.base, { wob: 0 });
  for (let i = 0; i < 14; i++) { const u = (i + 1) / 14; P.fill(ring(mix(750, 772, u) + Math.sin(u * 3.14) * (34 + 22 * swing), mix(170, 340, u), i % 2 ? 2.6 : 4.4, i % 2 ? 4.6 : 3.4, 8), { col: SILVER.lit, ink: INK, inkW: 1.4, wob: 0 }); }
  if (star > 0) for (const [dx, dy] of [[30, 0], [0, 30]]) P.line([[740 - dx, 134 - dy], [740, 134], [740 + dx, 134 + dy]], [0, 9 * star, 0], [2.4, 2.1, 2.6], { add: 1, soft: 3, wob: 0 });
}
// the arched throat under it, widening into the collar, one line down the middle
function thrownNeck(P, { rim, rim2 }) {
  const q = [[566, 290], [640, 320], [714, 290], [716, 362], [732, 420], [770, 462], [640, 490], [510, 462], [548, 420], [564, 362]];
  P.fill(q, { col: FUR.light, ink: INK, inkW: 3.4, rim, rimW: 9, rimDir: [-0.95, -0.2], tex: 0.3 });
  P.fill(q, { col: FUR.light, a1: 0, rim: rim2, rimW: 9, rimDir: [0.95, -0.2] });
  P.fill([[660, 320], [760, 320], [800, 480], [640, 500], [668, 440], [676, 380]], { col: FUR.dark, clip: q });
  P.line([[640, 396], [652, 434], [642, 480]], [3, 4, 0], "#6f5f86", { clip: q });
}

// ---- coat ------------------------------------------------------------------------------------------------------------------------
const TORSO = [[552, 340, 1], [640, 372], [728, 340, 1], [806, 380], [884, 432], [872, 530], [826, 640], [806, 770, 1], [640, 792], [474, 770, 1], [454, 640], [408, 530], [396, 432], [474, 380]];
const WING = [[584, 438, 1], [488, 396], [430, 318], [392, 196, 1], [458, 250], [520, 284], [580, 330]];
const WING_IN = [[578, 420, 1], [502, 386], [450, 318], [416, 232, 1], [466, 276], [524, 306], [574, 344]];

function collar(P, { rim, rim2 }) {
  for (const m of both) {
    P.fill(m(WING), { col: COAT.base, shade: COAT.dark, shadeW: 24, light: [0, -1], ink: INK, inkW: 3.4, rim: m === same ? rim : rim2, rimW: 5, rimDir: m === same ? [-0.9, -0.4] : [0.9, -0.4] });
    P.fill(m(WING_IN), { col: RED.base, col2: RED.dark, grad: [...m([[430, 260]])[0], ...m([[570, 400]])[0]], hard: 0.85, jag: 14, ink: INK, inkW: 2.2, tex: 0.25 });
    P.line(m([[420, 242], [456, 320], [506, 382], [574, 416]]), [2, 4, 4, 2], SILVER.base);
    P.line(m([[440, 268], [492, 320], [548, 352]]), [0, 3, 0], RED.lit);
  }
}
function jabot(P, { t = 0 }) {
  const cloth = { col: "#f1edf6", shade: "#958cba", shadeW: 16, light: [-0.45, -0.9], ink: INK, inkW: 2.4 };
  for (let i = 3; i >= 0; i--) {
    const top = 392 + i * 40, w = 76 - i * 10, d = 62 + i * 3, s = sway(t, i, 0.5);
    P.fill([[640 - w * 0.5, top, 1], [640 + w * 0.5, top, 1], [640 + w, top + d * 0.6], [640 + w * 0.8 + s, top + d, 1], [640 + w * 0.42, top + d * 0.78], [640 + w * 0.2 + s, top + d * 1.14, 1], [640, top + d * 0.86], [640 - w * 0.24 + s, top + d * 1.12, 1], [640 - w * 0.48, top + d * 0.76], [640 - w * 0.82 + s, top + d, 1], [640 - w, top + d * 0.6]], cloth);
    for (const k of [-0.5, -0.12, 0.3, 0.62]) P.line([[640 + k * w * 0.4, top + 8], [640 + k * w * 0.8, top + d * 0.5], [640 + k * w, top + d * 0.82]], [0, 2.2, 0], "#6a618f");
  }
  // the brooch: a small silver bell set with a garnet
  P.fill([[628, 400], [640, 394], [652, 400], [658, 422], [670, 436, 1], [610, 436, 1], [622, 422]], { col: SILVER.base, shade: SILVER.dark, shadeW: 10, light: [-0.7, -0.7], ink: INK, inkW: 2.6 });
  P.fill(ring(640, 419, 8, 10), { col: RED.lit, shade: RED.dark, shadeW: 7, ink: INK, inkW: 1.6 });
  P.fill(ring(640, 443, 6), { col: SILVER.lit, ink: INK, inkW: 2 });
  P.fill(ring(637, 415, 2.4), { col: "#ffffff", wob: 0 });
}
function torso(P, { t = 0, rim, rim2 }) {
  const on = { clip: TORSO };
  P.fill(TORSO, { col: COAT.base, col2: COAT.dark, grad: [760, 420, 520, 700], hard: 0.55, ink: INK, inkW: 3.6, tex: 0.3 });
  for (const m of both) {
    const lit = m === same ? rim : rim2;
    if (lit) P.fill(TORSO, { col: COAT.base, a1: 0, rim: lit, rimW: 9, rimDir: m === same ? [-0.95, -0.3] : [0.95, -0.3] });
    P.fill(m([[402, 430], [470, 386], [520, 376], [480, 420], [440, 470], [430, 530]]), { ...on, col: COAT.lit, tex: 0.3 });
    P.fill(m([[452, 520], [500, 560], [530, 650], [520, 760], [480, 760], [470, 640]]), { ...on, col: COAT.deep, a1: 0.85 });
    // the turned-back lapel, peaked
    const lap = m([[556, 350, 1], [516, 392], [478, 420, 1], [522, 436, 1], [494, 466, 1], [556, 540], [618, 640, 1], [606, 540], [580, 440]]);
    P.fill(lap, { col: RED.base, shade: RED.dark, shadeW: 20, light: [-0.6, -0.8], ink: INK, inkW: 2.8, tex: 0.25 });
    P.line(m([[552, 358], [568, 450], [598, 560], [614, 626]]), [0, 4, 3, 0], RED.lit, { clip: lap });
    P.line(m([[486, 422], [524, 432], [500, 466], [556, 532], [612, 626]]), [0, 3, 3, 3, 0], SILVER.base);
    // two silver buttons under the chain
    for (const y of [704, 744]) P.fill(m(ring(590, y, 11)), { col: SILVER.lit, shade: SILVER.dark, shadeW: 8, ink: INK, inkW: 2.6 });
    for (const q of [[[436, 500], [486, 530], [520, 600]], [[462, 610], [494, 660], [506, 730]], [[410, 444], [452, 460], [482, 500]]]) P.line(m(q), [0, 3.4, 0], INK, on);
  }
  P.line([[640, 560], [644 + sway(t, 1, 0.3), 660], [640, 790]], [0, 4, 3], INK, on);
}
// epaulettes and the chain of office: four small bells, one for each claim
function regalia(P, { t = 0 }) {
  for (const m of both) {
    for (let i = 0; i < 9; i++) { const x = 392 + i * 12, y = 438 - i * 3.5 + (i < 2 ? 4 : 0); P.line(m([[x, y], [x - 7 + sway(t, i, 0.5), y + 34], [x - 9 + sway(t, i, 0.8), y + 58]]), [8, 7, 3], INK); P.line(m([[x, y], [x - 7 + sway(t, i, 0.5), y + 34], [x - 9 + sway(t, i, 0.8), y + 56]]), [4, 3.4, 1], i % 2 ? SILVER.base : SILVER.lit); }
    P.fill(m([[382, 436], [404, 402], [470, 388], [504, 404], [490, 424], [430, 432]]), { col: SILVER.base, shade: SILVER.dark, shadeW: 14, light: [-0.3, -0.95], ink: INK, inkW: 3 });
    P.fill(m(ring(462, 408, 9)), { col: RED.lit, ink: INK, inkW: 2 });
  }
  const q = [[492, 440], [506, 560], [566, 646], [640, 668], [714, 646], [774, 560], [788, 440]];
  P.line(q, [11, 11], INK); P.line(q, [5, 5], SILVER.base);
  for (const [x, y] of [[522, 596], [596, 660], [684, 660], [758, 596]]) {
    const s = sway(t, x, 0.8);
    P.fill([[x - 8 + s * 0.3, y], [x + 8 + s * 0.3, y], [x + 13 + s, y + 20], [x + 21 + s, y + 32, 1], [x - 21 + s, y + 32, 1], [x - 13 + s, y + 20]], { col: SILVER.base, shade: SILVER.dark, shadeW: 10, light: [-0.7, -0.7], ink: INK, inkW: 2.6 });
    P.fill(ring(x + s * 1.3, y + 39, 6), { col: SILVER.lit, ink: INK, inkW: 2 });
  }
}
// a seal's neck: as wide as the jaw, tapering into the collar; its top follows the head
function neck(P, o) {
  const e = { ...EXPRESSIONS[o.expr ?? "calm"], ...o }, T = turn({ ...o, pitch: o.pitch ?? e.pitch, dy: o.dy });
  const L = [[...T(512, 292, -20), 1], T(504, 340, -20), T(526, 380, -20), [560, 420], [590, 450, 1]];
  const q = [...L, [640, 462], [690, 450, 1], [720, 420], T(754, 380, -20), T(776, 340, -20), [...T(768, 292, -20), 1], T(640, 270, -20)];
  P.fill(q, { col: JAW, col2: FUR.dark, grad: [640, 390, 640, 460], hard: 0.6, tex: 0.3 });
  P.fill([T(580, 374, -20), T(640, 390, -20), T(700, 374, -20), [706, 418], [670, 452], [610, 452], [574, 418]], { col: FUR.light, a1: 0.85, soft: 13, clip: q, wob: 0 });
  for (const [side, rim, dir] of [[L, o.rim, -1], [q.slice(6, 11).reverse(), o.rim2, 1]]) {
    if (rim) P.line(side.map(([x, y]) => [x - dir * 9, y]), [0, 9, 8, 0], rim, { clip: q });
    P.line(side, [2, 4.4, 3], INK);
    for (let i = 0; i < 9; i++) { const u = i / 8, a = side[Math.floor(u * 3)], b = side[Math.floor(u * 3) + 1], v = (u * 3) % 1, x = mix(a[0], b[0], v), y = mix(a[1], b[1], v); P.line([[x - dir * 8, y - 8], [x + dir * 4, y + 4], [x + dir * 7, y + 18]], [0, 5, 0], i % 2 ? FUR.fur : JAW); }
  }
}

// ---- arms, hands, quill, writ -----------------------------------------------------------------------------------------------------
function limb(P, a, b, wa, wb, o) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const at = (u, s, w) => [a[0] + dx * u - uy * s * w, a[1] + dy * u + ux * s * w];
  P.fill([[a[0] - ux * wa * 0.7, a[1] - uy * wa * 0.7], at(0.05, 1, wa), at(0.5, 1, mix(wa, wb, 0.5) * 1.1), [...at(1, 1, wb), 1], [...at(1, -1, wb), 1], at(0.5, -1, mix(wa, wb, 0.5) * 0.9), at(0.05, -1, wa)], o);
}
const sleeve = (rim, dir) => ({ col: COAT.base, shade: COAT.dark, shadeW: 30, light: [-0.3, -0.95], ink: INK, inkW: 3.4, tex: 0.3, rim, rimW: 6, rimDir: dir });
function arm(P, S, E, W, o, dir) {
  const s = sleeve(o.rim, dir);
  limb(P, S, E, 66, 46, s);
  limb(P, E, W, 46, 36, s);
  P.line([[mix(S[0], E[0], 0.72) - 24, mix(S[1], E[1], 0.72)], E, [mix(E[0], W[0], 0.24) + 14, mix(E[1], W[1], 0.24) - 12]], [0, 4, 0], INK);
  P.line([[mix(S[0], E[0], 0.25), mix(S[1], E[1], 0.25)], [mix(S[0], E[0], 0.62) + 16, mix(S[1], E[1], 0.62)]], [0, 6, 0], COAT.lit);
  // the wide turned cuff and the lace under it
  const dx = W[0] - E[0], dy = W[1] - E[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const lace = (u, w) => [W[0] + ux * u - uy * w, W[1] + uy * u + ux * w];
  P.fill([lace(-6, 30), [...lace(30, 46), 1], lace(18, 24), [...lace(36, 8), 1], lace(18, -6), [...lace(32, -26), 1], lace(14, -28), [...lace(20, -46), 1], lace(-6, -30)], { col: "#f1edf6", shade: "#958cba", shadeW: 10, ink: INK, inkW: 2.2 });
  // a band as deep as the lace, no wider than the sleeve, bowed round the wrist
  const bw = (u, w, c) => [...lace(u, w), c];
  P.fill([bw(-34, 38, 1), bw(-19, 41), bw(-5, 39, 1), bw(-1, 0), bw(-5, -39, 1), bw(-19, -41), bw(-34, -38, 1), bw(-30, 0)], { col: RED.base, shade: RED.dark, shadeW: 16, light: [-0.3, -0.95], ink: INK, inkW: 3 });
  for (const u of [-9, -31]) P.line([lace(u, 37), lace(u + 4, 0), lace(u, -37)], [3, 3.6, 3], SILVER.base);
  for (const w of [-20, 2, 24]) P.fill(ring(...lace(-18, w), 4.6), { col: SILVER.lit, ink: INK, inkW: 2 });
}
const finger = (P, q, w) => { P.line(q, [w + 6, w + 4, w * 0.62 + 6], INK); P.line(q, [w, w - 2, w * 0.62], GLOVE.base); P.line(q.map(([x, y]) => [x, y + w * 0.22]), [0, w * 0.3, 0], GLOVE.dark); };
const palm = (P, q) => P.fill(q, { col: GLOVE.base, shade: GLOVE.dark, shadeW: 17, light: [-0.45, -0.9], ink: INK, inkW: 3 });

// the arm that holds the writ (viewer's left): fling 0 holds it at the chest, 1 throws it out to the side
function scrollArm(P, o) {
  const s = sway(o.t ?? 0, 2, o.wind ?? 1), f = o.fling ?? 0;
  const W = lerp2([362, 512], [176, 500], f);
  arm(P, [446, 452], lerp2([290, 610], [262, 600], f), W, o, [-0.95, -0.2]);
  const dx = W[0] - 362, dy = W[1] - 512;
  writ(P, { x: W[0] - 6 - s, y: W[1] + 98, k: 0.46, lean: 0.12 + f * 0.1 + s * 0.006, t: o.t, written: o.written ?? 4, struck: o.struck ?? 3 });
  P.with((x, y) => [x + dx, y + dy], () => {
    palm(P, [[338, 504], [352, 470], [386, 454], [418, 468], [420, 500], [398, 522], [362, 526]]);
    for (let i = 0; i < 4; i++) finger(P, [[356 + i * 21, 468 - i * 2], [364 + i * 22, 494], [360 + i * 22, 514 - i]], 19);
  });
}
// an arm from shoulder S by elbow E to wrist W, its hand closed on the quill at plume angle a
export function strokeArm(P, S, E, W, a, o = {}) {
  arm(P, S, E, W, o, [0.95, -0.2]);
  const L = Math.hypot(W[0] - E[0], W[1] - E[1]) || 1, H = [W[0] + ((W[0] - E[0]) / L) * 52, W[1] + ((W[1] - E[1]) / L) * 52], [x, y] = H;
  palm(P, [[x - 34, y + 24], [x - 40, y - 6], [x - 22, y - 34], [x + 12, y - 38], [x + 34, y - 16], [x + 32, y + 18], [x + 4, y + 38]]);
  quill(P, { x, y: y - 8, a, t: o.t, glow: o.quillGlow ?? 0 });
  for (let i = 0; i < 3; i++) finger(P, [[x + 26 - i * 3, y - 24 + i * 21], [x - 4, y - 20 + i * 22], [x - 26, y - 6 + i * 20]], 20);
  finger(P, [[x + 24, y + 22], [x + 26, y - 8], [x + 8, y - 34]], 22);
}
// the arm with the quill: swing -1 thrust to the sky, 0 by the cheek, 1 the end of the stroke
function quillArm(P, o) {
  if (o.pose) return strokeArm(P, ...o.pose, o);
  const k = o.swing ?? 0, key = (up, rest, end) => (k < 0 ? lerp2(rest, up, -k) : lerp2(rest, end, k));
  strokeArm(P, [838, 450], key([1050, 370], [1006, 630], [1012, 468]), key([1152, 184], [930, 492], [1132, 556]), k < 0 ? mix(-1.12, -0.86, -k) : mix(-1.12, -0.42, k), o);
}

// ---- legs and skirts, for the full figure ------------------------------------------------------------------------------------------
const TAIL_L = [[478, 744, 1], [566, 760], [548, 900], [500, 1080], [450, 1220], [398, 1310, 1], [356, 1240], [250, 1302, 1], [300, 1150], [368, 980], [440, 840]];
const TAIL_R = [[714, 758, 1], [806, 744], [868, 860], [962, 978], [1094, 1062], [1250, 1074, 1], [1130, 1130], [1180, 1222, 1], [1036, 1184], [990, 1288, 1], [900, 1150], [796, 1016], [738, 890]];
const skirtTails = (t) => [TAIL_L.map(([x, y, c], i) => (y > 1000 ? [x - 3 * sway(t, i), y + sway(t, i + 3, 2), c] : [x, y, c])), TAIL_R.map(([x, y, c], i) => (x > 950 ? [x + 2 * sway(t, i), y + 3 * sway(t, i + 1), c] : [x, y, c]))];
const LEG_L = [[484, 750, 1], [662, 760], [640, 900], [588, 1064], [562, 1172], [408, 1160], [424, 1000], [450, 870]];
const LEG_R = [[618, 760, 1], [796, 750], [830, 870], [862, 1030], [888, 1160], [744, 1186], [696, 1050], [642, 900]];
const BOOT_L = [[382, 1092, 1], [478, 1134], [584, 1106, 1], [538, 1290], [518, 1420], [528, 1488], [468, 1502], [292, 1504, 1], [302, 1454], [388, 1422], [398, 1294]];
const BOOT_R = [[720, 1128, 1], [808, 1148], [918, 1108, 1], [904, 1300], [910, 1414], [1004, 1456], [1020, 1498, 1], [818, 1504], [796, 1436], [770, 1300]];
function legs(P, { t = 0, rim, rim2, flare = 0 }) {
  const [a, b] = skirtTails(t);
  const blow = (x, y) => { const d = Math.max(0, y - 780); return [x - flare * (d * 0.62 + d * 0.09 * Math.sin(t * 9 + y * 0.02)), y - flare * d * (0.2 + 0.07 * Math.sin(t * 7 + x * 0.01))]; };
  P.with(blow, () => { for (const [tail, m, dir] of [[a, false, [-0.9, -0.3]], [b, true, [0.9, -0.4]]]) {
    P.fill(tail, { col: COAT.base, col2: COAT.dark, grad: [640, 800, 640, 1180], hard: 0.7, jag: 24, ink: INK, inkW: 3.8, rim: m ? rim2 : rim, rimW: 10, rimDir: dir, tex: 0.3 });
    // the crimson lining where the wind turns the tail over
    const lining = m ? [[746, 790], [830, 930], [940, 1036], [1180, 1082], [1060, 1124], [1130, 1196], [1010, 1150], [980, 1240], [890, 1110], [800, 990]] : [[556, 790], [528, 960], [480, 1130], [404, 1280], [398, 1190], [330, 1230], [390, 1070], [480, 900]];
    P.fill(lining, { clip: tail, col: RED.base, col2: RED.dark, grad: m ? [820, 900, 1100, 1180] : [540, 850, 380, 1200], hard: 0.85, jag: 20, ink: INK, inkW: 2.6, tex: 0.25 });
    for (const q of m ? [[[790, 790], [900, 960], [1120, 1070]], [[760, 820], [880, 1040], [990, 1230]]] : [[[520, 790], [430, 960], [300, 1250]], [[548, 810], [500, 1010], [400, 1270]]]) P.line(q, [0, 5, 0], INK, { clip: tail });
  } });
  const cloth = { col: "#2a2440", shade: "#130f24", shadeW: 36, light: [-0.6, -0.8], ink: INK, inkW: 3.6, rim, rimW: 5 };
  P.fill(LEG_L, { ...cloth, rimDir: [-0.95, -0.2] }); P.fill(LEG_R, { ...cloth, rim: rim2, rimDir: [0.95, -0.2] });
  for (const [boot, dir] of [[BOOT_L, [-0.95, -0.2]], [BOOT_R, [0.95, -0.2]]]) P.fill(boot, { col: "#1a1630", shade: "#08060f", shadeW: 34, light: [-0.5, -0.85], ink: INK, inkW: 3.8, rim: (dir[0] < 0 ? rim : rim2) ?? "#4a6cd8", rimW: 8, rimDir: dir, tex: 0.2 });
  for (const q of [[[410, 1100], [480, 1138], [552, 1112]], [[750, 1134], [812, 1152], [888, 1114]]]) { P.line(q, [16, 16, 16], INK); P.line(q, [9, 9, 9], RED.base); }
  for (const q of [[[460, 1170], [448, 1310], [446, 1430]], [[846, 1170], [850, 1310], [862, 1430]]]) P.line(q, [0, 9, 0], "#5f6fae");
  for (const [x, y] of [[446, 1458], [884, 1458]]) { P.fill([[x - 26, y - 14, 1], [x + 26, y - 14, 1], [x + 26, y + 14, 1], [x - 26, y + 14, 1]], { col: SILVER.base, shade: SILVER.dark, shadeW: 10, ink: INK, inkW: 3 }); P.fill(ring(x, y, 9), { col: "#1a1630" }); }
}
function belt(P) {
  const q = [[466, 738, 1], [640, 766], [814, 738, 1], [818, 784, 1], [640, 816], [462, 784, 1]];
  P.fill(q, { col: "#150f22", ink: INK, inkW: 3, rim: SILVER.dark, rimDir: [0, -1] });
  P.fill([[606, 748, 1], [674, 748, 1], [668, 812], [640, 826, 1], [612, 812]], { col: SILVER.base, shade: SILVER.dark, shadeW: 14, ink: INK, inkW: 3 });
  P.fill(ring(640, 778, 14, 18), { col: RED.lit, shade: RED.dark, shadeW: 10, ink: INK, inkW: 2.4 });
}

// ---- the figure --------------------------------------------------------------------------------------------------------------------
// the standing seal: a pear of a body on short legs, and a head a third bigger that sits on the collar with no neck
const pear = (x, y) => [640 + (x - 640) * (1 + 0.55 * Math.exp(-(((y - 700) / 175) ** 2))), y > 760 ? 760 + (y - 760) * 0.7 : y];
const BIG = 1.4, big = (x, y) => [640 + (x - 640) * BIG, 398 + (y - 380) * BIG, BIG], SOLES = 1278;
const DRESS = { col: "#1c0f44", ink: "#6c8cff", rim: MAGENTA, rimW: 5, rimDir: [0.8, -0.6] };
const dress = (P, draw) => inked(P, DRESS, (c) => (c === INK ? "#7a9cff" : "#2c1c68"), draw, true);

/** Head, collar, coat, both arms with writ and quill, in native sheet px: what a camera at zoom 1 sees is the bust. Options: those
    of head(), plus swing -1 (quill thrust to the sky) .. 0 (by the cheek) .. 1 (end of the stroke), fling 0 (writ at the chest) ..
    1 (flung out to the side), written 0..4, struck 0..3, quillGlow 0..1, arms (false), full (legs and coat tails), flare 0..1,
    stage 0..4 (all ink, coat, linen, head, monocle). */
export function figure(P, o = {}) {
  const expr = o.expr ?? "calm", breathe = 1.6 * Math.sin((o.t ?? 0) * 2.1), st = o.stage ?? 9, laugh = o.laugh;
  if (st < 1) return dress(P, () => figure(P, { ...o, stage: 9, monocle: false }));
  const c = { ...o, expr, rim2: o.rim2 ?? (o.rim && MAGENTA), dy: (o.dy ?? 0) + breathe };
  const body = (draw) => (o.full ? P.with(pear, draw) : draw()), ink = (at, draw) => (st < at ? dress(P, draw) : draw());
  body(() => {
    collar(P, c);
    if (o.full) legs(P, c);
    torso(P, c);
    if (o.full) belt(P);
  });
  if (!o.full) ink(2, () => { if (laugh) thrownNeck(P, c); else neck(P, c); });
  // thrown back, the chest drops away from the chin and shows the throat
  if (st >= 2) body(() => P.with((x, y) => [x, y + (laugh ? 18 : 0)], () => { jabot(P, c); regalia(P, c); }));
  if (!laugh) P.fill(ring(640 + (o.yaw ?? 0) * 50, o.full ? 430 : 410, 90, 24), { col: "#140d34", a1: 0.3, soft: 14, wob: 0 });
  ink(3, () => {
    if (laugh) P.with(turn({ roll: c.roll, dx: c.dx, dy: c.dy - 36 }), () => thrownHead(P, { ...c, ...laugh }));
    else if (o.full) P.with(big, () => scaled(P, BIG, () => head(P, { ...c, monocle: st >= 4 && o.monocle !== false })));
    else head(P, { ...c, monocle: st >= 4 && o.monocle !== false });
  });
  if (o.arms !== false) ink(2, () => { scrollArm(P, c); quillArm(P, c); });
}
/** The whole figure standing, soles centred on (x, y), h sheet px from the crest to the soles (the raised quill rises about 0.12 h
    higher; the quill tip reaches 0.33 h right of x, the flung writ 0.37 h left). Defaults to the power pose: swing -1, fling 1,
    expr "power", quillGlow 1. aura 0..1 lays a magenta glow behind the whole silhouette, for dark or busy ground. */
export function full(P, { x = 640, y = 700, h = 660, aura = 0, ...o } = {}) {
  const k = h / 1500;
  P.with(place(x, y, k, 640, SOLES), () => scaled(P, k, () => {
    if (aura > 0 && (o.stage ?? 9) >= 4) for (const [f, q] of SILHOUETTE) P.fill(q.map(([a, b, c]) => [...f(a, b).slice(0, 2), c]), { col: o.rim2 ?? MAGENTA, add: 1, soft: 70, a1: 0.22 * aura, wob: 0 });
    figure(P, { swing: -1, fling: 1, expr: "power", quillGlow: 1, ...o, full: true });
  }));
}
/** A point of the native sheet in full()'s frame, to aim effects at a hand or a nib. */
export const onFull = (a, b, { x, y, h }) => [x + ((a - 640) * h) / 1500, y + ((b - SOLES) * h) / 1500];

// the standing figure as flat shapes, each with the map that registers it, for the glow behind
const SILHOUETTE_HEAD = [[505, 330], [488, 190], [420, 74, 1], [540, 40], [556, -22, 1], [700, 14], [790, 100], [828, 336, 1], [770, 250], [740, 350], [CX, 390]];
const SILHOUETTE_QUEUE = [[548, 214], [398, 264], [232, 342], [40, 268, 1], [104, 366], [28, 420, 1], [148, 420], [118, 486, 1], [330, 398], [252, 612, 1], [426, 490], [552, 284]];
const SILHOUETTE_ARMS = [
  [[446, 400], [300, 540], [150, 460, 1], [130, 560], [90, 720], [240, 730], [270, 600], [300, 660], [480, 500]],
  [[830, 400], [1010, 320], [1130, 150, 1], [1130, 60], [1230, -80], [1380, -170, 1], [1350, 0], [1210, 110], [1200, 200], [1100, 420], [850, 520]],
];
const same2 = (a, b) => [a, b];
const SILHOUETTE = [
  ...[TORSO, WING, flip(WING), TAIL_L, TAIL_R, LEG_L, LEG_R, BOOT_L, BOOT_R].map((q) => [pear, q]),
  ...SILHOUETTE_ARMS.map((q) => [same2, q]), ...[SILHOUETTE_HEAD, SILHOUETTE_QUEUE].map((q) => [big, q]),
];

// Magistrate Vell, the bell-tower logician: an original character worn by the seal. Silver hair swept into a ribboned queue, a
// monocle, a cobalt frock coat with a crimson wing collar, and a quill that strikes out its own writs. Behind him, the Tocsin.
// Native sheet: head centre x = 640, chin y = 360, soles y = 1500. The bust is what a camera at zoom 1 sees of it.
import { mix } from "../painter.js";
import { CX, SKULL, flip, sealHead, turn } from "./seal-head.js";
import { COAT, FUR, GLOVE, HAIR, INK, MAGENTA, RED, SILVER, lerp2, place, ring, scaled, sway } from "./vell-kit.js";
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
function faceShade(P, { rim = "#7ea4ff", rim2 = "#ff6ad0", glow = 1 }) {
  const on = { clip: SKULL, col: "#171336" };
  P.fill([[790, 150], [738, 158], [748, 214], [726, 252], [742, 268], [716, 300], [712, 336], [668, 372], [640, 400], [800, 400]], { ...on, z: 6, a1: 0.66 });
  P.fill([[496, 110], [790, 110], [790, 170], [722, 160], [700, 146], [668, 172, 1], [650, 140], [600, 162], [578, 180, 1], [566, 160], [540, 194, 1], [500, 186]], { ...on, z: 6, a1: 0.6 });
  P.line([...ring(692, 211, 47, 45, 24), [739, 211]], [8, 8], "#171336", { z: 8, clip: SKULL, a1: 0.45, wob: 0 });
  if (glow > 1.5) for (const m of both) for (let i = 0; i < 7; i++) P.line(m([[536 + i * 9, 234 + (i % 2) * 3], [530 + i * 9, 252 + (i % 3) * 4]]), [0, 2.4, 0], INK, { z: 10, clip: SKULL, a1: 0.7 });
  P.line([[512, 236], [507, 280], [514, 322], [548, 358]], [0, 11, 10, 0], rim, { z: 4, clip: SKULL });
  P.line([[770, 218], [772, 280], [762, 326], [728, 360]], [0, 11, 9, 0], rim2, { z: 4, clip: SKULL });
}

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
  if (glint > 0) for (const [dx, dy] of [[150, 0], [0, 80]]) P.line([[x + 26 - dx, y - 26 - dy], [x + 26, y - 26], [x + 26 + dx, y - 26 + dy]], [0, 9 * glint, 0], [2.4, 2.1, 2.6], { z, add: 1, soft: 3, wob: 0 });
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
    if (o.queue !== false) { queue(P, e); ribbon(P, e); }
    sealHead(P, { ...e, pal: FUR, four: false, low: 0 });
    faceShade(P, e);
    if (thrown > 0) P.fill([[500, 366], [560, 344], [640, 356], [720, 344], [780, 366], [720, 410], [560, 410]], { clip: SKULL, col: "#171336", a1: 0.6 * thrown, wob: 0 });
    if (e.jaw > 0.02) jawDrop(P, e.jaw);
    hairFront(P, e);
    if (o.monocle !== false) monocle(P, e);
  }));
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
// the throat, seen when the head goes back
function neck(P, { yaw = 0 }) {
  const x = yaw * 60;
  P.fill([[586 + x, 300], [694 + x, 300], [700 + x * 0.4, 410], [640, 446], [580 + x * 0.4, 410]], { col: FUR.dark, shade: "#343248", shadeW: 26, light: [0, 1], ink: INK, inkW: 3, tex: 0.3 });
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
  const at = (u) => [mix(E[0], W[0], u), mix(E[1], W[1], u)];
  const dx = W[0] - E[0], dy = W[1] - E[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const lace = (u, w) => [W[0] + ux * u - uy * w, W[1] + uy * u + ux * w];
  P.fill([lace(-6, 30), [...lace(30, 46), 1], lace(18, 24), [...lace(36, 8), 1], lace(18, -6), [...lace(32, -26), 1], lace(14, -28), [...lace(20, -46), 1], lace(-6, -30)], { col: "#f1edf6", shade: "#958cba", shadeW: 10, ink: INK, inkW: 2.2 });
  limb(P, at(0.62), at(1), 46, 52, { col: RED.base, shade: RED.dark, shadeW: 24, light: [-0.3, -0.95], ink: INK, inkW: 3 });
  P.line([lace(-12, 46), lace(-12, -46)], [4, 4], SILVER.base);
  for (const w of [-22, 4, 30]) P.fill(ring(...lace(-30, w), 6), { col: SILVER.lit, ink: INK, inkW: 2 });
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
  const k = o.swing ?? 0, key = (up, rest, end) => (k < 0 ? lerp2(rest, up, -k) : lerp2(rest, end, k));
  strokeArm(P, [838, 450], key([1050, 370], [1006, 630], [1012, 468]), key([1152, 184], [930, 492], [1132, 556]), k < 0 ? mix(-1.12, -0.86, -k) : mix(-1.12, -0.42, k), o);
}

// ---- legs and skirts, for the full figure ------------------------------------------------------------------------------------------
const TAIL_L = [[478, 744, 1], [566, 760], [548, 900], [500, 1080], [450, 1220], [398, 1310, 1], [356, 1240], [250, 1302, 1], [300, 1150], [368, 980], [440, 840]];
const TAIL_R = [[714, 758, 1], [806, 744], [868, 860], [962, 978], [1094, 1062], [1250, 1074, 1], [1130, 1130], [1180, 1222, 1], [1036, 1184], [990, 1288, 1], [900, 1150], [796, 1016], [738, 890]];
const skirtTails = (t) => [TAIL_L.map(([x, y, c], i) => (y > 1000 ? [x - 3 * sway(t, i), y + sway(t, i + 3, 2), c] : [x, y, c])), TAIL_R.map(([x, y, c], i) => (x > 950 ? [x + 2 * sway(t, i), y + 3 * sway(t, i + 1), c] : [x, y, c]))];
const LEG_L = [[530, 750, 1], [652, 760], [610, 900], [552, 1060], [522, 1170], [430, 1160], [456, 1000], [494, 870]];
const LEG_R = [[628, 760, 1], [752, 750], [800, 880], [842, 1030], [868, 1160], [780, 1186], [724, 1050], [658, 900]];
const BOOT_L = [[404, 1092, 1], [478, 1132], [556, 1106, 1], [508, 1290], [492, 1420], [500, 1488], [456, 1502], [316, 1504, 1], [324, 1462], [410, 1424], [424, 1294]];
const BOOT_R = [[746, 1128, 1], [812, 1146], [892, 1108, 1], [878, 1300], [888, 1414], [980, 1456], [996, 1498, 1], [838, 1504], [822, 1436], [796, 1300]];
function legs(P, { t = 0, rim, rim2 }) {
  const [a, b] = skirtTails(t);
  for (const [tail, m, dir] of [[a, false, [-0.9, -0.3]], [b, true, [0.9, -0.4]]]) {
    P.fill(tail, { col: COAT.base, col2: COAT.dark, grad: [640, 800, 640, 1180], hard: 0.7, jag: 24, ink: INK, inkW: 3.8, rim: m ? rim2 : rim, rimW: 10, rimDir: dir, tex: 0.3 });
    // the crimson lining where the wind turns the tail over
    const lining = m ? [[746, 790], [830, 930], [940, 1036], [1180, 1082], [1060, 1124], [1130, 1196], [1010, 1150], [980, 1240], [890, 1110], [800, 990]] : [[556, 790], [528, 960], [480, 1130], [404, 1280], [398, 1190], [330, 1230], [390, 1070], [480, 900]];
    P.fill(lining, { clip: tail, col: RED.base, col2: RED.dark, grad: m ? [820, 900, 1100, 1180] : [540, 850, 380, 1200], hard: 0.85, jag: 20, ink: INK, inkW: 2.6, tex: 0.25 });
    for (const q of m ? [[[790, 790], [900, 960], [1120, 1070]], [[760, 820], [880, 1040], [990, 1230]]] : [[[520, 790], [430, 960], [300, 1250]], [[548, 810], [500, 1010], [400, 1270]]]) P.line(q, [0, 5, 0], INK, { clip: tail });
  }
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
/** Head, collar, coat, both arms with writ and quill, in native sheet px: what a camera at zoom 1 sees is the bust. Options: those
    of head(), plus swing -1 (quill thrust to the sky) .. 0 (by the cheek) .. 1 (end of the stroke), fling 0 (writ at the chest) ..
    1 (flung out to the side), written 0..4, struck 0..3, quillGlow 0..1, arms (false), full (legs and coat tails). */
export function figure(P, o = {}) {
  const expr = o.expr ?? "calm", breathe = 1.6 * Math.sin((o.t ?? 0) * 2.1);
  const c = { ...o, expr, rim2: o.rim2 ?? (o.rim && MAGENTA) };
  collar(P, c);
  if (o.full) legs(P, c);
  torso(P, c);
  if (o.full) belt(P);
  neck(P, c);
  jabot(P, c);
  regalia(P, c);
  P.fill(ring(640 + (o.yaw ?? 0) * 50, 398, 104, 30), { col: "#140d34", a1: 0.4, soft: 14, wob: 0 });
  head(P, { ...c, dy: (o.dy ?? 0) + breathe });
  if (o.arms !== false) { scrollArm(P, c); quillArm(P, c); }
}
/** The whole figure standing, soles centred on (x, y), h sheet px from the crest to the soles (the raised quill rises about 0.12 h
    higher; the quill tip reaches 0.33 h right of x, the flung writ 0.37 h left). Defaults to the power pose: swing -1, fling 1,
    expr "power", quillGlow 1. aura 0..1 lays a magenta glow behind the whole silhouette, for dark or busy ground. */
export function full(P, { x = 640, y = 700, h = 660, aura = 0, ...o } = {}) {
  const k = h / 1500;
  P.with(place(x, y, k, 640, 1500), () => scaled(P, k, () => {
    if (aura > 0) for (const q of SILHOUETTE) P.fill(q, { col: o.rim2 ?? MAGENTA, add: 1, soft: 70, a1: 0.22 * aura, wob: 0 });
    figure(P, { swing: -1, fling: 1, expr: "power", quillGlow: 1, ...o, full: true });
  }));
}

// the whole figure in the power pose as flat shapes on the native sheet, for silhouettes and after-images
const SILHOUETTE_HEAD = [[505, 330], [488, 190], [420, 74, 1], [540, 40], [556, -22, 1], [700, 14], [790, 100], [828, 336, 1], [770, 250], [740, 350], [CX, 390]];
const SILHOUETTE_QUEUE = [[548, 214], [398, 264], [232, 342], [40, 268, 1], [104, 366], [28, 420, 1], [148, 420], [118, 486, 1], [330, 398], [252, 612, 1], [426, 490], [552, 284]];
const SILHOUETTE_ARMS = [
  [[446, 400], [300, 540], [150, 460, 1], [130, 560], [90, 720], [240, 730], [270, 600], [300, 660], [480, 500]],
  [[830, 400], [1010, 320], [1130, 150, 1], [1130, 60], [1230, -80], [1380, -170, 1], [1350, 0], [1210, 110], [1200, 200], [1100, 420], [850, 520]],
];
export const SILHOUETTE = [TORSO, WING, flip(WING), TAIL_L, TAIL_R, LEG_L, LEG_R, BOOT_L, BOOT_R, ...SILHOUETTE_ARMS, SILHOUETTE_HEAD, SILHOUETTE_QUEUE];

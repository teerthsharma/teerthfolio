// Wick, the lantern courier: an original character worn by the seal. A black lacquer half mask over the brow, short black hair
// with lime tips, charcoal wraps hung with paper talismans, a long scarf lit from inside like a firefly, a lantern on a pole.
// Native sheet: head centre x = 640, chin y = 360, soles y = 1500. The bust is what a camera at zoom 1 sees of it.
import { mix } from "../painter.js";
import { CLOTH, FUR, GLOW, HAIR, HOT, INK, LIME, SCARF, band, flame, glow, hash, lantern, place, ring, scaled, sway, talisman } from "./wick-kit.js";
import { CX, SKULL, flip, sealHead, turn } from "./seal-head.js";

export { chain, flame, glow, lantern, pin, talisman, GLOW, HOT, INK, LIME } from "./wick-kit.js";
export { heron, coil, HERON_SILHOUETTE } from "./wick-heron.js";
export { NIGHT, grove } from "./wick-night.js";
export { turn };
export const EXPRESSIONS = {
  calm: { open: 0.74, grin: 0, brow: 2, glow: 0.7, jaw: 0, pitch: 0 },
  power: { open: 1, grin: 0.42, brow: -6, glow: 1.6, jaw: 0, pitch: 0.03 },
  shout: { open: 1, grin: 1, brow: -10, glow: 1.9, jaw: 1, pitch: -0.24 },
};

const same = (p) => p, both = [same, flip];

// ---- hair ------------------------------------------------------------------------------------------------------------------------
// one mass swept to the viewer's right; its spikes differ in size so that it reads as hair and not as a wreath
const MASS = [
  [500, 306, 1], [506, 244], [490, 200], [446, 224, 1], [468, 168], [472, 136], [414, 118, 1], [480, 98], [512, 62], [494, 14, 1], [560, 40], [600, 30], [640, -20, 1], [674, 22],
  [726, 14], [820, -24, 1], [800, 30], [838, 52], [944, 38, 1], [870, 92], [878, 112], [982, 150, 1], [878, 156], [862, 182], [930, 248, 1], [842, 226], [822, 248],
  [858, 322, 1], [800, 282], [782, 304], [788, 348, 1], [756, 280], [744, 210], [640, 150], [540, 220], [528, 280],
];
// the dyed ends, each clipped to the mass: a zigzag where the colour stops
const DYE = [
  [[430, 240], [470, 176], [472, 208], [494, 196], [490, 240]],
  [[390, 112], [470, 82], [462, 112], [490, 108], [470, 150], [420, 144]],
  [[484, -10], [546, 24], [522, 36], [540, 58], [504, 56], [508, 84], [478, 40]],
  [[640, -40], [690, 36], [662, 24], [660, 52], [636, 30], [614, 54], [604, 16]],
  [[832, -44], [812, 58], [796, 34], [778, 56], [768, 24], [742, 36], [760, -10]],
  [[970, 20], [884, 112], [884, 86], [856, 96], [860, 66], [824, 66], [868, 26]],
  [[1004, 150], [868, 178], [884, 154], [850, 144], [884, 132], [858, 100], [920, 108]],
  [[952, 266], [830, 250], [856, 232], [828, 206], [868, 210], [872, 184], [910, 214]],
  [[880, 342], [790, 304], [820, 298], [802, 266], [836, 280], [852, 262]],
  [[800, 372], [756, 300], [774, 310], [780, 288], [794, 312], [816, 302]],
];
const PART = [596, 62];
const FLOW = [
  [[590, 56], [520, 72], [470, 108], [430, 118]], [[576, 70], [510, 112], [484, 164], [458, 210]], [[566, 92], [518, 150], [506, 220], [502, 286]],
  [[584, 54], [552, 38], [508, 24]], [[604, 52], [622, 30], [640, -6]], [[612, 58], [690, 34], [760, 24], [812, -10]], [[618, 68], [720, 56], [830, 70], [920, 46]],
  [[622, 78], [748, 80], [856, 126], [958, 148]], [[622, 90], [736, 104], [822, 160], [842, 208], [906, 238]], [[660, 100], [766, 148], [794, 214], [842, 300]], [[724, 138], [764, 200], [772, 270], [784, 324]],
];
function hairBack(P, o) {
  const { t = 0, wind = 1 } = o;
  const move = (x, y, z) => { const d = Math.max(0, Math.hypot(x - CX, y - 200) - 140) / 200; return [x + sway(t, y * 0.02, wind * d * 2.2), y + sway(t, x * 0.025, wind * d * 2.2), z]; };
  P.with((x, y) => move(x, y, 1), () => {
    P.fill(MASS, { z: -8, col: HAIR.base, ink: INK, inkW: 4, inkV: 0.9, tex: 0.16, rim: o.rim, rimW: 6, rimDir: [-0.85, -0.45] });
    for (const q of DYE) {
      P.fill(q.map(([x, y]) => [x, y, 1]), { z: -8, clip: MASS, col: "#6da60a", col2: HAIR.tip, grad: [CX, 190, q[0][0], q[0][1]], hard: 0.85, jag: 14, wob: 0.4 });
    }
    // the deep planes between clumps
    for (const q of [[[520, 190], [480, 130], [524, 108], [540, 160]], [[560, 66], [520, 40], [600, 50], [590, 66]], [[650, 60], [700, 24], [720, 50], [690, 66]], [[730, 76], [830, 60], [840, 90], [770, 100]], [[780, 120], [890, 156], [840, 172], [790, 160]], [[790, 190], [850, 234], [820, 250], [780, 226]], [[770, 250], [820, 320], [780, 300]]])
      P.fill(q, { z: -8, clip: MASS, col: HAIR.deep });
    FLOW.forEach((q, i) => {
      P.line(q, [0, 4.6, 3, 0], INK, { z: -8 });
      P.line(q.map(([x, y]) => [x + 4, y + 7]), [0, 3, 0], i % 2 ? HAIR.lit : HAIR.sheen, { z: -8, clip: MASS, a1: 0.8 });
    });
  });
}
// the fringe: it parts over the mark and stops above the eye holes
const FRINGE = [
  [496, 250, 1], [486, 180], [498, 118], [540, 78], [PART[0], 56], [680, 58], [752, 82], [796, 134], [806, 208], [802, 282, 1], [780, 214], [762, 178, 1], [770, 224, 1],
  [738, 160], [706, 136, 1], [728, 164, 1], [672, 140], [648, 108, 1], [622, 132], [596, 158, 1], [590, 126], [578, 116, 1], [548, 140], [522, 180, 1], [524, 144, 1], [512, 180],
];
const FRINGE_DYE = [
  [[470, 272], [478, 214], [496, 228], [508, 210], [520, 240]],
  [[500, 204], [504, 154], [520, 168], [528, 148], [544, 162], [536, 200]],
  [[584, 182], [574, 136], [592, 146], [598, 130], [610, 144], [624, 124], [622, 160]],
  [[740, 180], [684, 140], [702, 142], [700, 126], [722, 140], [734, 130]],
  [[786, 240], [738, 176], [758, 180], [760, 162], [776, 182], [790, 180]],
  [[814, 306], [776, 232], [792, 240], [800, 220], [818, 244]],
];
function hairFront(P, o) {
  const { t = 0, wind = 1 } = o;
  const move = (x, y) => { const d = Math.max(0, y - 120) / 160; return [x + sway(t, y * 0.03, wind * d * 0.8), y]; };
  P.with(move, () => {
    P.fill(FRINGE, { z: 24, col: HAIR.base, ink: INK, inkW: 3.4, inkV: 0.9, tex: 0.16, rim: o.rim, rimW: 5, rimDir: [-0.95, -0.2] });
    for (const q of FRINGE_DYE) P.fill(q.map(([x, y]) => [x, y, 1]), { z: 24, clip: FRINGE, col: "#76b30c", col2: HAIR.tip, grad: [q[1][0], q[1][1] - 20, q[0][0], q[0][1]], hard: 0.85, jag: 10, wob: 0.4 });
    // the hard band of sheen: broken blades across the crown
    for (const q of [[[512, 132, 1], [536, 100], [572, 82, 1], [556, 100], [550, 118, 1], [536, 108]], [[590, 78, 1], [628, 68], [664, 72, 1], [638, 80], [628, 98, 1], [616, 82]], [[688, 76, 1], [724, 88], [756, 112, 1], [726, 102], [716, 118, 1], [708, 96]], [[774, 126, 1], [788, 148], [794, 176, 1], [780, 156]]])
      P.fill(q, { z: 24, clip: FRINGE, col: HAIR.sheen, wob: 0.3 });
    for (const q of [[[592, 66], [546, 98], [524, 142]], [[596, 68], [578, 96], [578, 118]], [[600, 66], [590, 100], [598, 144]], [[604, 66], [628, 88], [648, 108]], [[610, 66], [676, 100], [706, 136], [722, 156]], [[618, 66], [716, 90], [756, 138], [768, 204]], [[640, 62], [766, 98], [792, 170], [798, 260]], [[588, 72], [520, 120], [502, 180], [498, 232]]]) {
      P.line(q, [0, 3.6, 2.4, 0], INK, { z: 24, clip: FRINGE });
      P.line(q.map(([x, y]) => [x + 2, y + 7]), [0, 2.2, 0], HAIR.lit, { z: 24, clip: FRINGE });
    }
  });
  // loose strands over the mask's edge, and one flying free
  for (const q of [[[596, 76], [560, 130], [552 + sway(t, 2, wind), 168]], [[706, 96], [760, 146], [772 + sway(t, 5, wind), 240]], [[640, 60], [700, -4], [796 + sway(t, 8, wind * 2), -8]]]) {
    P.line(q, [7.5, 4.5, 0], INK, { z: 26 });
    P.line(q, [4, 2.2, 0], HAIR.base, { z: 26 });
  }
}

// ---- mask and eyes ---------------------------------------------------------------------------------------------------------------
const MASK = [[648, 128, 1], [600, 118], [552, 124], [516, 136], [478, 142], [418, 130, 1], [462, 164], [426, 184, 1], [480, 192], [496, 230], [508, 256, 1], [540, 236], [572, 236], [598, 242, 1], [618, 226], [632, 228], [648, 236, 1]];
const HOLE = [[522, 180, 1], [546, 163], [578, 163], [606, 180], [624, 214, 1], [600, 226], [568, 229], [540, 214]];
const EYE = [[534, 186, 1], [552, 173], [576, 175], [596, 188], [612, 211, 1], [594, 218], [570, 219], [548, 206]];

function mask(P, e) {
  const z = 18, edge = [...MASK.slice(0, -1), MASK[MASK.length - 1]];
  for (const m of both) {
    // the shadow it throws down the cheek
    P.fill(m(MASK.map(([x, y, c]) => [x, y + 13, c])), { z: 14, col: "#0b1310", a1: 0.55, clip: SKULL, cut: m(HOLE), soft: 1 });
    P.fill(m(MASK), { z, col: "#07090b", cut: m(HOLE), tex: 0.1 });
    // lacquer: hard reflections that follow the form
    P.fill(m([[440, 132, 1], [484, 146], [526, 144], [566, 134], [596, 138, 1], [560, 147], [522, 156], [486, 158]]), { z, col: "#2b3d40", clip: m(MASK), cut: m(HOLE), wob: 0.3 });
    P.fill(m([[492, 172, 1], [504, 196], [510, 226], [514, 246, 1], [502, 232], [494, 204]]), { z, col: "#2b3d40", clip: m(MASK), wob: 0.3 });
    P.line(m([[436, 138], [478, 150], [520, 146], [552, 136]]), [0, 4.2, 3.2, 0], m === same ? [0.75, 1.1, 0.35] : "#53706a", { z, wob: 0.3 });
    P.line(m([[618, 216], [630, 224], [640, 232]]), [0, 3.4, 0], "#53706a", { z });
    // outline: heavy along the bottom, lighter over the top
    P.line(m(edge.slice(0, 8)), [3, 3.4, 3.4, 3], INK, { z, wob: 0.3 });
    P.line(m(edge.slice(7)), [3, 5.5, 4.6, 3.4], INK, { z, wob: 0.3 });
    // lime inlay just inside the edge
    P.line(m([[640, 128], [592, 126], [546, 133], [508, 144], [472, 149], [436, 139]]), [2.4, 2.8, 0], LIME, { z });
    P.line(m([[436, 177], [480, 186], [498, 226], [510, 246], [540, 228], [572, 229], [598, 234], [616, 220]]), [0, 2.6, 2.6, 0], LIME, { z });
    const h = [...HOLE, HOLE[0]];
    P.line(m(h.slice(0, 5)), [3, 6, 5.4, 3], INK, { z });
    P.line(m(h.slice(4)), [3, 3.2, 3], INK, { z });
    P.line(m([[618, 219], [598, 231], [568, 234], [540, 219], [524, 190]]), [0, 2, 2, 0], "#7d9a8e", { z, a1: 0.8 });
    // the painted brows are the mask's expression
    const b = e.brow;
    const brow = m([[512, 162 + b * 0.5], [536, 148 + b * 0.2], [572, 150], [604, 165 - b * 0.7], [626, 190 - b * 1.3]]);
    P.line(brow, [0, 9, 10, 8, 0], LIME, { z });
    P.line(m([[534, 141 + b * 0.2], [570, 140], [598, 150 - b * 0.6]]), [0, 3, 0], "#e6ff8a", { z });
    for (const [x, y, r] of [[476, 164, 4], [490, 170, 3], [501, 178, 2.2]]) P.fill(m(ring(x, y, r)), { z, col: LIME });
  }
  // the tie at the lantern-side temple, its two cords and beads
  const sw = sway(e.t ?? 0, 4, e.wind ?? 1);
  for (const [dx, len] of [[-14, 96], [6, 128]]) {
    const q = [[476, 176], [452 + dx, 224], [458 + dx + sw, 176 + len]];
    P.line(q, [6, 6, 6], INK, { z: 26 });
    P.line(q, [2.6, 2.6, 2.6], LIME, { z: 26 });
    P.fill(ring(q[2][0], q[2][1] + 6, 7, 9), { z: 26, col: GLOW, ink: INK, inkW: 2.4 });
    for (const k of [-6, 0, 6]) P.line([[q[2][0], q[2][1] + 12], [q[2][0] + k + sw, q[2][1] + 40]], [3.4, 0], LIME, { z: 26 });
  }
  P.line([[640, 128], [640, 180]], [3, 3], INK, { z, a1: 0.6 });
  // the mark: a flame over its wick
  const k = Math.min(1.4, 0.5 + 0.5 * e.glow);
  glow(P, 640, 160, 34, 0.35 * k, GLOW, { z: 20 });
  P.fill([[640, 126, 1], [653, 150], [654, 166], [648, 178], [640, 181], [632, 178], [626, 166], [627, 150]], { z: 20, col: [0.75, 1.15, 0.12], ink: INK, inkW: 2.6 });
  P.fill([[640, 148, 1], [647, 164], [644, 173], [636, 173], [633, 164]], { z: 20, col: HOT });
  P.line([[640, 182], [640, 198], [640, 210]], [5, 4, 0], LIME, { z: 20 });
  for (const m of both) P.line(m([[636, 188], [627, 196], [624, 208]]), [3.6, 2.6, 0], LIME, { z: 20 });
}

function eyes(P, e) {
  const { look = [0, 0], glow: g } = e, fierce = Math.min(1, Math.max(0, -e.brow / 8)), k = e.open;
  for (const m of both) {
    P.fill(m(HOLE), { z: 14, col: "#2a322f" });
    P.fill(m([[522, 180], [546, 163], [578, 163], [606, 180], [624, 214], [600, 196], [576, 184], [548, 186]]), { z: 14, col: "#121816", clip: m(HOLE) });
    P.fill(m([[540, 214], [568, 229], [600, 226], [624, 214], [600, 236], [556, 236]]), { z: 14, col: FUR.dark, clip: m(HOLE), soft: 3 });
    if (k < 0.08) { P.line(m([[534, 192], [560, 208], [590, 210], [612, 212]]), [2, 8, 6, 2], INK, { z: 16 }); continue; }
    // the upper lid comes down with k and tilts hard when fierce
    const top = (x) => 199 + (x - 534) * 0.3;
    const lid = EYE.map(([x, y, c], i) => (i >= 1 && i <= 3 ? [x, mix(top(x), y + fierce * [0, -2, 6, 8][i], k), c] : [x, y, c]));
    const q = m(lid), c0 = m([[575, 198]])[0], x = c0[0] + look[0], y = c0[1] + look[1];
    P.fill(q, { z: 16, col: "#f4ffd0", col2: "#a9c47a", grad: [c0[0], 188, c0[0], 176], hard: 0.7, ink: INK, inkW: 2.4 });
    const r = 19 - 2.5 * fierce, on = { z: 16, clip: q, wob: 0 };
    P.fill(ring(x, y, r + 1, r * 1.14, 18), { ...on, col: GLOW, col2: "#1e3a04", grad: [x, y + r * 0.55, x, y - r * 0.85], hard: 0.55, ink: "#12200a", inkW: 3 });
    P.fill(ring(x, y + r * 0.55, r * 0.72, r * 0.46), { ...on, col: [1.2 + 0.35 * g, 1.6 + 0.4 * g, 0.5], soft: 3 });
    // the pupil is a flame: round at the foot, pointed at the crown, thinner when fierce
    const pw = r * (0.36 - 0.16 * fierce), ph = r * (0.72 - 0.08 * fierce);
    P.fill([[x, y - ph, 1], [x + pw * 0.7, y - ph * 0.3], [x + pw, y + ph * 0.25], [x, y + ph * 0.66], [x - pw, y + ph * 0.25], [x - pw * 0.7, y - ph * 0.3]], { ...on, col: "#071002" });
    P.fill(ring(x, y + ph * 0.18, pw * 0.36, pw * 0.5, 8), { ...on, col: HOT, a1: Math.min(1, 0.35 * g) });
    P.fill(ring(x - r * 0.45, y - r * 0.3, r * 0.3, r * 0.25, 10), { ...on, col: [2.2, 2.3, 2.1] });
    P.fill(ring(x + r * 0.4, y + r * 0.36, r * 0.13, r * 0.13, 8), { ...on, col: [2, 2.2, 1.8] });
    P.fill(m([[530, 170], [580, 166], [616, 200], ...lid.slice(1, 4).reverse().map(([a, b]) => [a, b + 7])]), { z: 16, clip: q, col: "#0a1a02", a1: 0.45 });
    // lashes: one heavy wedge with a flick past the outer corner
    P.line(m([[521, 176], [lid[0][0], lid[0][1]], [lid[1][0], lid[1][1]], [lid[2][0], lid[2][1]], [lid[3][0], lid[3][1]], [lid[4][0], lid[4][1]]]), [0, 9, 10, 8.5, 7, 2.5], INK, { z: 16 });
    P.line(m([[528, 190], [520, 186], [513, 178]]), [5, 3, 0], INK, { z: 16 });
    P.line(m([[548, 209], [568, 222], [592, 221]]), [0, 3.4, 0], INK, { z: 16 });
    glow(P, x, y, 44, 0.1 * g, GLOW, { z: 16, ry: 30 });
    // at full power the eye trails light past the mask
    if (g > 1.3) {
      const tail = m([[532, 186], [498, 178], [462, 160 + sway(e.t ?? 0, 3)], [416, 160 + sway(e.t ?? 0, 4, 2)]]);
      P.line(tail, [8, 6, 3, 0], GLOW, { z: 20, add: 1, soft: 5, a1: 0.5 * (g - 1.1) });
      P.line(tail, [2.6, 2, 1, 0], HOT, { z: 20, a1: Math.min(1, g - 1.1) });
    }
  }
}

// ---- face ------------------------------------------------------------------------------------------------------------------------
// the lantern stands to the left: a lime edge there, one hard shadow plane down the other side
function faceShade(P, { rim = "#c8ff4a", rim2 }) {
  const on = { clip: SKULL, col: "#0a1410" };
  P.fill([[800, 200], [752, 236], [760, 262], [728, 278], [732, 312], [700, 338], [690, 372], [640, 400], [800, 400]], { ...on, z: 6, a1: 0.6 });
  P.fill([[500, 330], [560, 372], [640, 384], [720, 372], [780, 330], [780, 400], [500, 400]], { ...on, a1: 0.5 });
  P.line([[512, 246], [506, 286], [514, 324], [546, 358], [580, 376]], [0, 10, 9, 0], rim, { z: 4, clip: SKULL });
  if (rim2) P.line([[768, 236], [772, 290], [756, 334], [722, 364]], [0, 8, 7, 0], rim2, { z: 4, clip: SKULL });
}
// the shout: a jaw far lower than the head's own
function jawDrop(P, k) {
  const y = (v) => 292 + (v - 292) * k, Q = (pts) => pts.map(([a, b, c]) => [a, y(b), c]);
  const maw = Q([[560, 282, 1], [585, 296], [612, 298], [640, 291], [668, 298], [695, 296], [720, 282, 1], [712, 324], [690, 356], [640, 372], [590, 356], [568, 324]]);
  const z = 22, on = { z, clip: maw }, tooth = { ...on, col: "#f2f4e6", ink: INK, inkW: 1.8 };
  P.fill(maw, { z, col: "#20060c", col2: "#4a0c18", grad: [640, y(300), 640, y(370)], ink: INK, inkW: 4.4 });
  P.fill(Q([[590, 366], [604, 340], [626, 330], [640, 338], [654, 330], [676, 340], [690, 366], [640, 390]]), { ...on, col: "#b4364a", shade: "#661426", shadeW: 14, ink: INK, inkW: 2 });
  P.line(Q([[640, 340], [641, 364]]), [0, 3.4, 0], "#4c0618", on);
  P.fill(Q([[558, 280, 1], [578, 300], [583, 298, 1], [592, 326, 1], [601, 300, 1], [640, 297], [679, 300, 1], [688, 326, 1], [697, 298, 1], [702, 300], [722, 280, 1], [640, 278]]), tooth);
  for (const x of [618, 640, 662]) P.line(Q([[x, 292], [x, 301]]), [1.5, 0], "#7b8272", on);
  P.fill(Q([[572, 330, 1], [590, 346], [598, 346, 1], [606, 328, 1], [614, 352, 1], [640, 360], [666, 352, 1], [674, 328, 1], [682, 346, 1], [690, 346], [708, 330, 1], [692, 362], [640, 378], [588, 362]]), { ...tooth, col: "#d6dcc6" });
  P.line(maw.slice(6).concat([maw[0]]), [3, 4.6, 4.6, 3], INK, { z });
}

/** The head with hair and mask. Native sheet: centre x 640, crown 105, chin 360; hair out to x 900, up to y -5.
    Options: t (wind in hair), expr "calm" | "power" | "shout", yaw, pitch, roll (radians; yaw > 0 looks to the viewer's right), dx, dy,
    wind 0..2, glow (eyes and mark; over 1.3 the eyes trail light), rim (colour, from the left), rim2 (from the right), look [x, y].
    open (0..1), grin, brow, jaw, pitch override the expression. */
export function head(P, o = {}) {
  const x = EXPRESSIONS[o.expr ?? "calm"], e = { ...x, ...o };
  for (const k of Object.keys(x)) if (o[k] === undefined) e[k] = x[k];
  e.rim = o.rim ?? "#c8ff4a";
  P.with(turn(e), () => {
    hairBack(P, e);
    sealHead(P, { t: e.t ?? 0, grin: e.grin, brow: e.brow, glow: e.glow, rim: o.rim, pal: FUR, four: false, open: 0, low: 0 });
    faceShade(P, e);
    eyes(P, e);
    mask(P, e);
    if (e.jaw > 0.02) jawDrop(P, e.jaw);
    hairFront(P, e);
  });
}

// ---- the scarf -------------------------------------------------------------------------------------------------------------------
// spines of the two tails: the bust's, and the longer ones that carry the full figure's silhouette
export const TAILS = {
  bust: [
    [[742, 420], [870, 408], [962, 330], [1060, 268], [1170, 306], [1262, 268], [1350, 168]],
    [[720, 452], [850, 520], [960, 488], [1066, 538], [1160, 620], [1290, 604]],
  ],
  full: [
    [[742, 420], [900, 372], [990, 230], [1100, 130], [1240, 170], [1330, 90], [1400, -70]],
    [[730, 456], [900, 560], [1010, 700], [1150, 752], [1280, 690], [1380, 760], [1520, 700]],
  ],
};
function tail(P, spine, W, { t = 0, seed = 0, lit = 1, wind = 1 }) {
  const n = spine.length - 1;
  const sp = spine.map(([x, y], i) => { const u = i / n, w = u * wind * 26; return [x + w * 0.4 * Math.sin(t * 3.1 + i * 1.9 + seed), y + w * Math.sin(t * 4.2 - i * 1.6 + seed)]; });
  const [q, l, r, c] = band(sp, W), m = c.length;
  P.line(c, W.map((w) => w * 1.9), GLOW, { z: -12, add: 1, soft: 36, a1: 0.13 * lit, wob: 0 });
  P.fill(q, { z: -12, col: SCARF.base, col2: SCARF.shade, grad: [...sp[0], ...sp[n]], hard: 0.35, jag: 30, ink: SCARF.ink, inkW: 3.6, inkV: 0.7, shade: SCARF.shade, shadeW: 18, light: [0.1, -1], tex: 0.14 });
  // where the cloth twists, the underside shows as a hard dark wedge
  for (const u of [0.3, 0.68]) {
    const i = Math.floor(u * (m - 1)), j = Math.min(m - 1, i + Math.floor(m * 0.16)), k = (i + j) >> 1, n2 = l.length - 1;
    P.fill([[...l[Math.min(n2, i)], 1], l[Math.min(n2, k)], [...r[Math.min(n2, j)], 1], c[k]], { z: -12, clip: q, col: SCARF.shade, ink: SCARF.ink, inkW: 1.6 });
  }
  // lit from inside
  P.line(c, [0, W[1] * 0.62, W[2] * 0.56, 0], [1.3, 1.65, 0.3], { z: -12, clip: q, add: 1, soft: 14, a1: 0.42 * lit, wob: 0 });
  for (const [a, b] of [[0.08, 0.2], [0.44, 0.54], [0.76, 0.86]]) P.line(c.slice(Math.floor(a * m), Math.ceil(b * m) + 1), [0, 6, 0], HOT, { z: -12, clip: q, a1: 0.8 * lit });
  // long folds drawn across the ribbon
  for (const u of [0.14, 0.46, 0.57, 0.84]) {
    const i = Math.min(l.length - 2, Math.floor(u * l.length)), j = Math.min(r.length - 1, i + 2);
    P.line([l[i], [mix(l[i][0], r[j][0], 0.55) + 6, mix(l[i][1], r[j][1], 0.55)], r[j]], [0, 5, 0], SCARF.deep, { z: -12, clip: q });
  }
  P.line(l.slice(1, -1), [0, 4, 3, 0], SCARF.lit, { z: -12, clip: q });
  P.line(r.map((p, i) => [mix(p[0], c[Math.min(m - 1, i)][0], 0.45), mix(p[1], c[Math.min(m - 1, i)][1], 0.45)]).slice(1, -1), [0, 2.6, 0, 2.2, 0], SCARF.deep, { z: -12, clip: q });
  // the frayed end
  const end = sp[n], prev = sp[n - 1], a = Math.atan2(end[1] - prev[1], end[0] - prev[0]), ca = Math.cos(a), sa = Math.sin(a), we = W[W.length - 1];
  for (let i = 0; i < 5; i++) {
    const s = (i / 4 - 0.5) * we * 0.9, bx = end[0] - sa * s, by = end[1] + ca * s, L = 40 + 36 * hash(i + seed);
    P.line([[bx - ca * 8, by - sa * 8], [bx + ca * L * 0.5, by + sa * L * 0.5 + sway(t, i + seed)], [bx + ca * L, by + sa * L + sway(t, i + seed + 2, 2)]], [13, 8, 0], SCARF.ink, { z: -12 });
    P.line([[bx - ca * 8, by - sa * 8], [bx + ca * L * 0.5, by + sa * L * 0.5 + sway(t, i + seed)], [bx + ca * L * 0.86, by + sa * L * 0.86 + sway(t, i + seed + 2, 1.7)]], [9, 4.5, 0], SCARF.base, { z: -12 });
  }
}
function fireflies(P, spines, { t = 0, lit = 1 }) {
  for (let i = 0; i < 26; i++) {
    const s = spines[i % spines.length], u = hash(i + 3) * (s.length - 1.001), k = Math.floor(u), f = u - k;
    const x = mix(s[k][0], s[k + 1][0], f) + 90 * (hash(i + 11) - 0.5) + 10 * Math.sin(t * 2 + i), y = mix(s[k][1], s[k + 1][1], f) + 110 * (hash(i + 23) - 0.5) + 10 * Math.cos(t * 2.6 + i), a = lit * (0.5 + 0.5 * Math.sin(t * 7 + i * 2.3));
    glow(P, x, y, 14, 0.5 * a);
    P.fill(ring(x, y, 2 + 2.4 * hash(i), 2 + 2.4 * hash(i), 7), { col: HOT, a1: a, wob: 0 });
  }
}
function scarfTails(P, o) {
  const spines = o.tails ?? (o.full ? TAILS.full : TAILS.bust), lit = o.scarfGlow ?? 1;
  tail(P, spines[1], [34, 80, 62, 70, 30], { ...o, lit, seed: 2 });
  tail(P, spines[0], [38, 104, 70, 96, 40], { ...o, lit, seed: 0 });
}
// the wound part: the back loop sits behind the head, the front folds come up over the chin
function wrapBack(P, { scarfGlow = 1 }) {
  glow(P, 640, 420, 200, 0.14 * scarfGlow, GLOW, { ry: 100 });
  P.fill([[510, 344, 1], [556, 312], [640, 330], [724, 310], [780, 340], [794, 410], [740, 452], [640, 470], [540, 452], [492, 400]], { col: SCARF.shade, shade: SCARF.deep, shadeW: 20, light: [0.15, -1], ink: SCARF.ink, inkW: 3.4, tex: 0.14 });
}
function wrap(P, { t = 0, scarfGlow = 1, rim }) {
  const o = { col: SCARF.base, shade: SCARF.shade, shadeW: 24, light: [0.15, -1], ink: SCARF.ink, inkW: 3.6, tex: 0.22 };
  const through = (x, y, rx, ry, a) => glow(P, x, y, rx, a * scarfGlow, [1.5, 1.8, 0.5], { ry });
  const low = [[476, 400, 1], [540, 420], [620, 452], [712, 434], [794, 372, 1], [812, 432], [790, 450, 1], [768, 478], [672, 504], [640, 490, 1], [574, 500], [500, 462]];
  P.fill(low, { ...o, rim, rimW: 6, rimDir: [-0.9, 0.2] });
  P.fill([[476, 400, 1], [540, 428], [624, 462], [700, 452], [790, 392, 1], [756, 440], [700, 474], [660, 478, 1], [600, 476], [520, 440]], { clip: low, col: SCARF.shade });
  P.fill([[800, 420], [770, 476], [680, 502], [604, 500], [690, 486, 1], [752, 462]], { clip: low, col: SCARF.deep });
  const fold = [[500, 346, 1], [546, 376], [606, 396], [672, 396], [734, 368], [772, 318, 1], [794, 382], [758, 400, 1], [736, 432], [640, 452], [600, 438, 1], [550, 440], [486, 392, 1]];
  P.fill(fold, { ...o, rim, rimW: 7, rimDir: [-0.95, -0.1] });
  // the creases: long wedges of shadow that die into the cloth
  for (const q of [[[486, 392, 1], [556, 414], [634, 424, 1], [600, 438], [548, 442]], [[794, 382, 1], [730, 404], [650, 436, 1], [720, 436], [760, 412]], [[500, 346, 1], [540, 392], [590, 408, 1], [534, 396]], [[772, 318, 1], [762, 368], [712, 396, 1], [744, 362]]])
    P.fill(q, { clip: fold, col: SCARF.shade });
  through(636, 402, 120, 44, 0.3); through(640, 468, 110, 34, 0.22);
  P.line([[540, 386], [606, 408], [680, 406], [742, 376]], [0, 5, 4, 0], SCARF.lit);
  P.line([[552, 466], [640, 472], [720, 456]], [0, 4, 0], SCARF.lit);
  for (const q of [[[558, 392], [580, 416], [578, 436]], [[696, 398], [712, 412], [740, 414]], [[614, 456], [632, 472], [628, 492]], [[670, 430], [690, 440], [700, 452]]]) P.line(q, [0, 4.2, 0], SCARF.ink, { a1: 0.85 });
  // the knot and its torn end
  const s = sway(t, 1, 0.8);
  const end = [[722, 440], [756, 464], [788 + s, 552], [822 + s * 2, 646, 1], [792 + s, 624, 1], [786 + s, 678, 1], [764 + s, 628, 1], [746 + s, 650, 1], [724, 566], [700, 474]];
  P.fill(end, { ...o, rim, rimDir: [-0.95, 0.1], rimW: 6 });
  P.fill([[756, 464, 1], [788, 552], [822, 646], [780, 600], [748, 530], [730, 470]], { clip: end, col: SCARF.shade });
  through(748, 560, 50, 100, 0.25);
  P.line([[716, 496], [740, 560], [756 + s, 630]], [0, 4.5, 0], SCARF.deep);
  const knot = [[694, 424, 1], [736, 408], [772, 434], [766, 474, 1], [724, 492], [692, 462]];
  P.fill(knot, { ...o, shadeW: 16, rim, rimDir: [-0.9, -0.4] });
  P.fill([[766, 474, 1], [724, 492], [692, 462], [724, 462], [746, 446]], { clip: knot, col: SCARF.shade });
  P.line([[700, 432], [724, 448], [756, 444]], [0, 4.5, 0], SCARF.ink);
  P.line([[712, 462], [736, 466], [754, 458]], [0, 3.5, 0], SCARF.ink);
}

// ---- wraps: torso, arms, hands ---------------------------------------------------------------------------------------------------
const TORSO = [[560, 370, 1], [640, 392], [720, 370, 1], [800, 404], [866, 446], [860, 520], [806, 640], [782, 790, 1], [640, 810], [498, 790, 1], [474, 640], [422, 520], [416, 444], [484, 404]];
const cloth = (rim, dir) => ({ col: CLOTH.base, shade: CLOTH.dark, shadeW: 30, light: [-0.55, -0.85], ink: INK, inkW: 3.6, tex: 0.45, rim, rimW: 7, rimDir: dir });
// one wound strip: a band with its own lit and shaded edge
function strip(P, spine, w, clip, col = CLOTH.base) {
  const [q, l, r] = band(spine, [w, w * 1.1, w * 0.92]);
  P.fill(q, { clip, col, shade: CLOTH.dark, shadeW: 14, light: [-0.2, -1], tex: 0.55 });
  P.line(r, [3.4, 3.8, 3], INK, { clip });
  P.line(l, [2, 2.4, 1.8], CLOTH.edge, { clip, a1: 0.75 });
}
function torso(P, { t = 0, rim, rim2 }) {
  const c = rim ?? "#c8ff4a";
  P.fill(TORSO, { ...cloth(c, [-0.95, -0.3]), col: CLOTH.dark, shade: CLOTH.deep });
  if (rim2) P.fill(TORSO, { col: CLOTH.dark, a1: 0, rim: rim2, rimW: 7, rimDir: [0.95, -0.3] });
  // the wraps cross left over right
  [[[[830, 430], [700, 540], [480, 646]], 58], [[[868, 510], [720, 626], [490, 724]], 62], [[[850, 610], [700, 710], [520, 790]], 60]].forEach(([s, w]) => strip(P, s, w, TORSO));
  [[[[440, 430], [590, 556], [820, 660]], 66], [[[408, 524], [560, 660], [800, 756]], 56], [[[500, 390], [630, 488], [850, 540]], 52]].forEach(([s, w], i) => strip(P, s, w, TORSO, i === 2 ? CLOTH.lit : CLOTH.base));
  for (const q of [[[470, 470], [500, 560], [492, 650]], [[800, 480], [770, 580], [776, 700]], [[560, 700], [640, 730], [700, 790]]]) P.line(q, [0, 4, 0], INK, { clip: TORSO });
  // shadow of the scarf
  P.fill([[470, 390], [540, 470], [640, 524], [740, 490], [810, 400]], { clip: TORSO, col: "#050807", a1: 0.6 });
  P.line([[488, 476], [560, 520], [642, 530], [720, 504]], [0, 6, 6, 0], "#5d7a12", { clip: TORSO, a1: 0.7 });
  // a cord with a talisman pinned over the heart
  P.line([[424, 470], [520, 558], [640, 620], [790, 668]], [5, 6, 5], INK, { clip: TORSO });
  P.line([[424, 468], [520, 556], [640, 618], [790, 666]], [2, 2.6, 2], "#8fbf14", { clip: TORSO });
  talisman(P, 552, 578, { ang: 0.1, len: 124, w: 42, t, seed: 3 });
}
function pauldron(P, { t = 0, rim }) {
  // layered cloth over the lantern-side shoulder, stitched and tagged; a smaller wound cap on the other
  const c = rim ?? "#c8ff4a";
  P.fill([[736, 388], [820, 392], [886, 424], [924, 488, 1], [880, 478], [878, 514, 1], [832, 482], [790, 450]], { ...cloth(c, [0.3, -0.95]), col: "#323a38", shadeW: 22 });
  P.line([[752, 406], [826, 418], [888, 462]], [3, 3], "#8fbf14", { a1: 0.9 });
  for (const [i, q] of [[0, [[548, 380], [462, 388], [390, 420], [330, 494], [300, 566, 1], [376, 530], [384, 578, 1], [446, 516], [494, 520, 1], [540, 468]]], [1, [[540, 366], [462, 368], [394, 396], [338, 442, 1], [412, 442], [424, 470, 1], [480, 434], [566, 406]]]]) {
    P.fill(q, { ...cloth(c, [-0.9, -0.45]), col: i ? CLOTH.lit : CLOTH.base, shadeW: 22 });
    P.line(q.slice(0, 4).map(([x, y]) => [x + 8, y + 13]), [2.6, 2.6], "#8fbf14", { a1: 0.9, clip: q });
    for (const d of [0.3, 0.62]) P.line([[mix(q[1][0], q[3][0], d), mix(q[1][1], q[3][1], d)], [mix(q[1][0], q[3][0], d) + 34, mix(q[1][1], q[3][1], d) + 40]], [0, 4.5, 0], INK, { clip: q });
  }
  talisman(P, 372, 512, { ang: 0.3, len: 94, w: 31, t, seed: 6 });
}
function sash(P, { t = 0, rim }) {
  const s = (i, k = 1) => sway(t, i, k);
  const q = [[492, 752, 1], [640, 778], [790, 752, 1], [800, 826, 1], [640, 858], [482, 826, 1]];
  P.fill(q, { ...cloth(rim ?? "#c8ff4a", [-0.9, -0.3]), col: "#101413" });
  for (const y of [776, 800]) P.line([[486, y], [640, y + 28], [798, y - 2]], [3, 3], "#8fbf14", { clip: q });
  // loose ends of the wraps, streaming with the wind
  for (const [i, sp, w] of [[0, [[748, 800], [870, 850], [940, 960], [1060, 990]], 52], [1, [[718, 830], [790, 930], [830, 1040], [920, 1100]], 40], [2, [[530, 820], [500, 920], [520, 1010], [500, 1080]], 46]]) {
    const [b] = band(sp.map(([x, y], j) => [x + s(i + j, j * 0.7), y + s(i + j + 4, j * 0.9)]), [w, w * 0.9, w * 0.5, 4]);
    P.fill(b, { ...cloth(rim ?? "#c8ff4a", [-0.8, -0.5]), rimW: 5 });
  }
  P.fill([[596, 768], [640, 760], [684, 772], [690, 830], [640, 852], [592, 828]], { ...cloth(rim ?? "#c8ff4a", [-0.9, -0.3]), col: CLOTH.lit, shadeW: 18 });
  P.line([[606, 790], [650, 812], [682, 800]], [0, 4, 0], INK);
  talisman(P, 540, 832, { ang: 0.12, len: 110, w: 34, t, seed: 11 });
  talisman(P, 710, 838, { ang: -0.2, len: 96, w: 30, t, seed: 14 });
  talisman(P, 768, 822, { ang: -0.5, len: 82, w: 27, t, seed: 17 });
}
// a tapering limb from a to b
function limb(P, a, b, wa, wb, o) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const at = (u, s, w) => [a[0] + dx * u - uy * s * w, a[1] + dy * u + ux * s * w];
  const q = [[a[0] - ux * wa * 0.7, a[1] - uy * wa * 0.7], at(0.08, 1, wa), at(0.45, 1, mix(wa, wb, 0.45) * 1.12), [...at(1, 1, wb), 1], [...at(1, -1, wb), 1], at(0.45, -1, mix(wa, wb, 0.45) * 0.92), at(0.08, -1, wa)];
  P.fill(q, o);
  return [q, at];
}
// bandage round a limb between two fractions of its length
function bind(P, q, at, wa, wb, u0, u1, n) {
  for (let i = 0; i < n; i++) {
    const u = mix(u0, u1, i / n), w = mix(wa, wb, u) * 1.4, d = (u1 - u0) / n, sk = i % 2 ? 0.05 : -0.02;
    P.fill([[...at(u - sk, 1, w), 1], at(u + d * 0.5, 0, w), [...at(u + sk, -1, w), 1], [...at(u + sk + d * 0.86, -1, w), 1], at(u + d * 1.36, 0, w), [...at(u - sk + d * 0.86, 1, w), 1]], { clip: q, col: i % 2 ? "#596360" : "#454e4b", ink: INK, inkW: 2.2, shade: CLOTH.dark, shadeW: 14, light: [-0.55, -0.85], tex: 0.4 });
  }
}
function arm(P, S, E, W, o, dir) {
  const c = cloth(o.rim ?? "#c8ff4a", dir);
  const [up, ua] = limb(P, S, E, 66, 50, c);
  bind(P, up, ua, 66, 50, 0.14, 0.92, 4);
  P.fill(up, { col: CLOTH.base, a1: 0, ink: INK, inkW: 3.4, rim: o.rim ?? "#c8ff4a", rimW: 7, rimDir: dir });
  const [q, at] = limb(P, E, W, 50, 31, c);
  bind(P, q, at, 50, 31, 0.16, 1, 5);
  P.fill(q, { col: CLOTH.base, a1: 0, ink: INK, inkW: 3.4, rim: o.rim ?? "#c8ff4a", rimW: 7, rimDir: dir });
  const [, fa] = [q, at], cuff = [[...ua(0.8, 1, 58), 1], ua(0.96, 0, 60), [...ua(0.8, -1, 58), 1], ua(1.02, -1, 62), [...fa(0.34, -1, 46), 1], fa(0.14, -0.5, 52), [...fa(0.3, 0, 52), 1], fa(0.1, 0.45, 52), [...fa(0.26, 1, 48), 1], ua(1.02, 1, 62)];
  P.fill(cuff, { ...c, col: CLOTH.lit, shadeW: 20 });
  P.line([ua(0.86, 1, 56), ua(1.02, 0, 56), ua(0.86, -1, 56)], [3, 3.4, 3], "#8fbf14", { clip: cuff });
  P.line([[mix(S[0], E[0], 0.6) - 16, mix(S[1], E[1], 0.6)], [E[0], E[1] - 6], [mix(E[0], W[0], 0.14) + 16, mix(E[1], W[1], 0.14)]], [0, 4.5, 0], INK);
}
const skinCol = { col: "#858d87", shade: "#4a5250", shadeW: 15, light: [-0.55, -0.85], ink: INK, inkW: 3.4, tex: 0.3 };
// a finger: joints as a line, with a claw
function finger(P, q, w) {
  const n = q.length - 1, tip = q[n], prev = q[n - 1], a = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  P.line(q, [w + 6.5, w + 4.5, w * 0.72 + 6.5], INK);
  P.line(q, [w, w - 2, w * 0.72], "#858d87");
  P.line(q.map(([x, y]) => [x + w * 0.2, y + w * 0.08]), [0, w * 0.34, 0], FUR.dark);
    P.line([[tip[0], tip[1]], [tip[0] + Math.cos(a) * w * 0.55, tip[1] + Math.sin(a) * w * 0.55]], [w * 0.5, 0], "#15190f");
}
// the palm's binding: a fingerless glove of the same wraps
function glove(P, q, bands) {
  P.fill(q, { col: "#2b3331", shade: CLOTH.deep, shadeW: 16, light: [-0.55, -0.85], ink: INK, inkW: 3.2, tex: 0.4 });
  for (const b of bands) { P.line(b, [3.4, 4, 3.4], INK, { clip: q }); P.line(b.map(([x, y]) => [x, y - 5]), [1.6, 2.4, 1.6], "#8fbf14", { clip: q, a1: 0.85 }); }
}
const claw = (P, q) => P.fill(q, { col: "#10150c", ink: INK, inkW: 1.4, wob: 0.3 });
// the lighting hand: index and middle up, the others folded under the thumb, the flame on the tips. (x, y) is the middle of the palm
const SIGN = [[-36, 74, 1], [-46, 40], [-52, 6], [-46, -22], [-35, -36, 1], [-32, -68], [-29, -100], [-20, -116], [-9, -110], [-5, -94, 1], [-2, -114], [7, -127], [18, -119], [20, -92], [21, -58], [24, -38, 1], [40, -41], [53, -29], [51, -13, 1], [60, -2], [58, 15], [47, 22, 1], [45, 48], [36, 74, 1]];
function signHand(P, x, y, k, { t = 0, flame: f = 1, rim }) {
  P.with(place(x, y, k), () => scaled(P, k, () => {
    if (f > 0) glow(P, 2, -100, 140, 0.2 * f);
    P.fill(SIGN, { col: "#858d87", ink: INK, inkW: 4, inkV: 0.7, shade: "#4a5250", shadeW: 17, light: [-0.75, -0.65], rim: rim ?? "#c8ff4a", rimW: 6, rimDir: [-0.9, -0.3], tex: 0.3 });
    const on = { clip: SIGN };
    // the seam between the two raised fingers, their joints
    P.line([[-5, -96], [-6, -68], [-3, -38], [-6, -24]], [3.6, 4, 3.4, 1], INK);
    P.fill([[-5, -92], [3, -84], [1, -40], [-4, -36]], { ...on, col: "#4a5250" });
    for (const q of [[[-31, -66], [-20, -63], [-9, -67]], [[-30, -46], [-21, -43], [-12, -45]], [[-3, -76], [8, -73], [19, -77]], [[-1, -54], [10, -51], [20, -54]]]) P.line(q, [0, 2.8, 0], INK, on);
    claw(P, [[-25, -108], [-19, -123, 1], [-12, -108]]);
    claw(P, [[2, -119], [8, -135, 1], [15, -119]]);
    // the two folded fingers
    for (const q of [[[-2, -28], [20, -38], [44, -38], [52, -27], [46, -14], [22, -8], [2, -10]], [[4, -4], [28, -12], [52, -8], [58, 6], [50, 20], [28, 20], [8, 14]]]) {
      P.fill(q, { col: "#8f978f", ink: INK, inkW: 3, shade: "#4a5250", shadeW: 12, light: [-0.4, -0.9], tex: 0.3 });
      P.line([q[2], [q[3][0] - 12, q[3][1] + 2], [q[4][0] - 8, q[4][1]]], [0, 2.2, 0], INK);
    }
    // the thumb that holds them down
    const thumb = [[-50, 8], [-44, -18], [-24, -22], [2, -14], [16, -3], [10, 9], [-10, 8], [-22, 18], [-34, 36]];
    P.fill(thumb, { col: "#99a199", ink: INK, inkW: 3.2, shade: "#4a5250", shadeW: 14, light: [-0.4, -0.9], tex: 0.3, rim: rim ?? "#c8ff4a", rimW: 4, rimDir: [-0.7, -0.7] });
    P.line([[-24, -18], [-20, -6], [-24, 6]], [0, 2.4, 0], INK);
    claw(P, [[2, -12], [18, -2], [24, 8, 1], [8, 6]]);
    glove(P, [[-48, 20], [-30, 34, 1], [-8, 18], [20, 26], [50, 20], [46, 48], [38, 76], [-38, 76], [-48, 44]], [[[-50, 46], [-6, 56], [52, 36]], [[-42, 68], [0, 74], [44, 62]]]);
    if (f > 0) flame(P, -4, -130, 0.85 * f, { t });
  }));
}
// the hand that carries the pole, closed round it; a is the pole's angle
function gripHand(P, x, y, a, { rim }, front) {
  const c = Math.cos(a + Math.PI / 2), s = Math.sin(a + Math.PI / 2), R = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const Q = (pts) => pts.map(([u, v, k]) => [...R(u, v), k]);
  const fist = Q([[-50, -40], [-14, -48], [18, -44], [33, -31], [22, -22, 1], [37, -11], [32, 1], [22, 3, 1], [37, 13], [32, 25], [21, 27, 1], [33, 37], [24, 49], [-12, 52], [-48, 40], [-58, 0]]);
  if (!front) return P.fill(Q([[-46, -34], [-4, -48], [34, -30], [36, 34], [0, 52], [-44, 38]]), { col: "#4a5250", ink: INK, inkW: 3 });
  P.fill(fist, { col: "#858d87", ink: INK, inkW: 3.8, shade: "#4a5250", shadeW: 15, light: [-0.75, -0.65], rim: rim ?? "#c8ff4a", rimW: 5, rimDir: [-0.8, -0.6], tex: 0.3 });
  for (const v of [-22, 3, 27]) P.line([R(26, v), R(2, v - 3), R(-20, v + 1)], [3.4, 3.2, 0], INK);
  for (const v of [-33, -10, 14, 38]) { P.line([R(12, v - 8), R(17, v), R(12, v + 8)], [0, 2.2, 0], INK); claw(P, Q([[-22, v - 4], [-31, v + 2, 1], [-20, v + 5]])); }
  glove(P, Q([[-52, -42], [-16, -44], [-8, -4], [-18, 48], [-50, 42], [-61, 0]]), [[R(-62, -14), R(-36, -9), R(-6, -16)], [R(-60, 16), R(-34, 21), R(-8, 14)]]);
  P.fill(Q([[-30, 46], [-24, 28], [-4, 12], [10, -8], [21, -5], [16, 13], [4, 30], [-8, 50]]), { col: "#99a199", ink: INK, inkW: 3, shade: "#4a5250", shadeW: 10, light: [-0.4, -0.9], tex: 0.3 });
  claw(P, Q([[10, -8], [20, -21, 1], [21, -5]]));
}
// the pole, black lacquer and bamboo joints, from its foot to the crook the lantern hangs from
function pole(P, { grip, top, foot, hang }, o) {
  const a = Math.atan2(top[1] - grip[1], top[0] - grip[0]);
  const ex = hang[0] - top[0], sh = [foot, grip, top, [mix(top[0], hang[0], 0.45), top[1] - 44], [hang[0] + ex * 0.04, top[1] - 20], [hang[0], top[1] + 16]];
  P.line([foot, grip, top], [21, 20, 19], INK, { wob: 0.4 });
  P.line([foot, grip, top], [13, 12.5, 12], "#1d2320", { wob: 0.4 });
  P.line([[foot[0] - 4, foot[1]], [grip[0] - 4, grip[1]], [top[0] - 4, top[1]]], [2, 2.2, 2.2], "#6f9a1c", { wob: 0.4 });
  const hook = sh.slice(2);
  P.line(hook, [19, 14, 10, 7], INK);
  P.line(hook, [11, 8, 5, 3], "#1d2320");
  P.line(hook.map(([x, y]) => [x, y - 3]), [3, 2.6, 2, 0], o.rim ?? "#c8ff4a");
  for (const u of [0.18, 0.5, 0.8]) {
    const p = [mix(foot[0], top[0], u), mix(foot[1], top[1], u)], n = [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
    P.line([[p[0] - n[0] * 14, p[1] - n[1] * 14], [p[0] + n[0] * 14, p[1] + n[1] * 14]], [9, 9], INK);
    P.line([[p[0] - n[0] * 10, p[1] - n[1] * 10], [p[0] + n[0] * 10, p[1] + n[1] * 10]], [3.4, 3.4], "#8fbf14");
  }
  talisman(P, top[0] + 4, top[1] + 10, { ang: -0.55, len: 100, w: 30, t: o.t, seed: 21 });
  talisman(P, top[0] - 2, top[1] + 42, { ang: -0.16, len: 78, w: 25, t: o.t, seed: 25 });
}

// each pose: where the pole and the two arms are, on the native sheet
export const POSES = {
  calm: {
    pole: { grip: [362, 614], top: [344, 66], foot: [398, 1500], hang: [236, 66] },
    near: { elbow: [368, 650], wrist: [352, 626] },
    free: { elbow: [894, 650], wrist: [862, 840], hand: null },
  },
  power: {
    pole: { grip: [330, 590], top: [262, 66], foot: [488, 1260], hang: [152, 58] },
    near: { elbow: [372, 668], wrist: [322, 608] },
    free: { elbow: [982, 610], wrist: [1038, 462], hand: [1046, 394, 1.3] },
  },
  shout: {
    pole: { grip: [318, 530], top: [204, 26], foot: [530, 1180], hang: [96, 22] },
    near: { elbow: [340, 652], wrist: [312, 550] },
    free: { elbow: [996, 560], wrist: [984, 380], hand: [984, 310, 1.35] },
  },
};
const NEAR_S = [468, 452], FREE_S = [818, 452];

// the lantern hangs from the hook by its cord
const hung = (p, s) => ({ x: p.pole.hang[0], y: p.pole.top[1] + 16 + 96 * s, s });

/** Head, scarf, wraps, both arms, pole and lantern in native sheet px: what a camera at zoom 1 sees is the bust.
    Options: those of head(), plus pose "calm" | "power" | "shout" (default follows expr), lit 0..1 (the lantern, default 1), flame 0..1
    (at the fingers, power and shout), scarfGlow 0..1.5, tails [spineA, spineB] (see TAILS), lantern (false to drop pole and lantern),
    arms (false), scarf (false to drop the tails), full (legs). */
export function figure(P, o = {}) {
  const expr = o.expr ?? "calm", p = POSES[o.pose ?? expr], t = o.t ?? 0, breathe = 1.8 * Math.sin(t * 2.1), c = { ...o, expr, t };
  if (o.scarf !== false) scarfTails(P, c);
  if (o.full) legs(P, c);
  const rod = o.lantern !== false && o.arms !== false;
  if (rod) {
    pole(P, p.pole, c);
    lantern(P, { ...hung(p, 1.65), t, seed: 1, lit: o.lit ?? 1, swing: 0.05 * Math.sin(t * 2.3) });
  }
  torso(P, c);
  if (o.full) sash(P, c);
  pauldron(P, c);
  if (o.arms !== false) {
    const a = Math.atan2(p.pole.top[1] - p.pole.grip[1], p.pole.top[0] - p.pole.grip[0]);
    if (rod) gripHand(P, ...p.pole.grip, a, c, false);
    arm(P, NEAR_S, p.near.elbow, p.near.wrist, c, [-0.95, -0.2]);
    if (rod) gripHand(P, ...p.pole.grip, a, c, true);
  }
  wrapBack(P, c);
  head(P, { ...c, dy: (o.dy ?? 0) + breathe });
  wrap(P, c);
  if (o.arms !== false) {
    arm(P, FREE_S, p.free.elbow, p.free.wrist, c, [-0.7, -0.7]);
    talisman(P, p.free.elbow[0] - 10, p.free.elbow[1] + 16, { ang: -0.25, len: 76, w: 25, t, seed: 31 });
    if (p.free.hand) signHand(P, ...p.free.hand, { t, flame: o.flame ?? 1, rim: o.rim });
    else {
      const [x, y] = p.free.wrist;
      P.fill([[x - 30, y - 6], [x + 22, y - 12], [x + 34, y + 30], [x + 10, y + 56], [x - 26, y + 40]], skinCol);
      for (let i = 0; i < 3; i++) finger(P, [[x - 18 + i * 20, y + 30], [x - 20 + i * 20, y + 58], [x - 26 + i * 18, y + 76]], 20);
    }
    if (o.full !== true) glow(P, p.pole.hang[0], p.pole.top[1] + 150, 300, 0.07 * (o.lit ?? 1));
  }
  if (o.scarf !== false) fireflies(P, o.tails ?? (o.full ? TAILS.full : TAILS.bust), { t, lit: o.scarfGlow ?? 1 });
}

// ---- legs ------------------------------------------------------------------------------------------------------------------------
// a wide lunge: the lantern-side leg bent forward, the other driven back
const LEGS = {
  near: { hip: [566, 820], knee: [380, 1060], ankle: [380, 1418], toe: [276, 1494] },
  far: { hip: [720, 820], knee: [922, 1106], ankle: [1098, 1384], toe: [1196, 1474] },
};
function legs(P, { rim }) {
  const c = rim ?? "#c8ff4a";
  for (const [leg, dir] of [[LEGS.far, [0.85, -0.5]], [LEGS.near, [-0.95, -0.25]]]) {
    const { hip, knee, ankle, toe } = leg;
    const col = dir[0] > 0 ? "#3f5a0c" : c;
    limb(P, hip, knee, 92, 62, { ...cloth(col, dir), shadeW: 46 });
    const [shin, at] = limb(P, knee, ankle, 60, 31, cloth(col, dir));
    bind(P, shin, at, 60, 31, 0.16, 1, 7);
    P.fill(shin, { col: CLOTH.base, a1: 0, ink: INK, inkW: 3.8, rim: col, rimW: 8, rimDir: dir });
    // the trouser's blouse over the bindings
    const [kx, ky] = knee, s = toe[0] < ankle[0] ? 1 : -1;
    P.fill([[kx - 66, ky - 36], [kx + 8, ky - 62], [kx + 70, ky - 30], [kx + 58, ky + 34, 1], [kx + 16, ky + 12], [kx - 20, ky + 52, 1], [kx - 36, ky + 16], [kx - 70, ky + 34, 1]], cloth(col, dir));
    P.line([[kx - 40 * s, ky - 40], [kx - 6, ky - 10], [kx + 34 * s, ky + 4]], [0, 5, 0], INK);
    // split-toed foot
    const [ax, ay] = ankle;
    const foot = [[ax - 34 * s, ay - 16], [ax + 30 * s, ay - 14], [ax + 26 * s, ay + 48], [toe[0] + 56 * s, toe[1] + 8, 1], [toe[0], toe[1] + 6], [toe[0] - 6 * s, toe[1] - 20], [ax - 40 * s, ay + 26]];
    P.fill(foot, { ...cloth(col, dir), col: "#14181a", shadeW: 24 });
    P.line([[toe[0] + 16 * s, toe[1] + 2], [toe[0] + 34 * s, toe[1] - 22]], [4, 0], INK);
    for (const d of [-8, 20]) P.line([[ax - 36, ay + d], [ax + 2, ay + d + 10], [ax + 34, ay + d - 4]], [6, 6], "#8fbf14");
  }
  P.fill([[506, 790], [780, 790], [812, 900], [720, 940], [642, 880], [560, 940], [476, 896]], cloth(c, [-0.9, -0.3]));
  P.line([[640, 830], [642, 880]], [4, 0], INK);
  talisman(P, 866, 1086, { ang: -0.3, len: 80, w: 26, seed: 33 });
}

// ---- the figure ------------------------------------------------------------------------------------------------------------------
/** The whole figure in a lunge, soles centred on (x, y), h sheet px from the top of the hair to the soles. With the default pose
    the lantern reaches 0.34 h left of x and the scarf 0.6 h right of x. Defaults to the power pose. aura 0..1 lays lime light behind
    the whole silhouette, for dark or busy ground. */
export function full(P, { x = 640, y = 700, h = 640, aura = 0, ...o } = {}) {
  const k = h / 1500;
  P.with(place(x, y, k, 640, 1500), () => scaled(P, k, () => {
    if (aura > 0) for (const q of SILHOUETTE) P.fill(q, { col: GLOW, add: 1, soft: 60, a1: 0.14 * aura, wob: 0 });
    figure(P, { pose: "power", expr: "power", ...o, full: true });
  }));
}

// the lunge as flat shapes on the native sheet, for silhouettes and after-images
const outline = (spine, W) => band(spine, W)[0];
export const SILHOUETTE = [
  [...MASS.slice(0, 32), [780, 380], [640, 400], [520, 370]],
  TORSO,
  [[440, 390], [338, 440], [300, 566], [310, 650], [392, 700], [480, 520]],
  [[800, 400], [960, 560], [1000, 380], [1090, 400], [1040, 630], [950, 660], [790, 540]],
  [[510, 790], [790, 790], [990, 1100], [1140, 1390], [1256, 1478], [1050, 1470], [880, 1130], [700, 920], [642, 880], [560, 940], [440, 1090], [420, 1420], [276, 1500], [260, 1470], [350, 1390], [316, 1050]],
  outline(TAILS.full[0], [38, 104, 70, 96, 40]),
  outline(TAILS.full[1], [34, 80, 62, 70, 30]),
  outline([[488, 1260], [330, 590], [262, 66], [170, 30]], [22, 20, 18, 10]),
  ring(152, 222, 80, 92, 12),
  ring(1048, 370, 60, 90, 8),
];

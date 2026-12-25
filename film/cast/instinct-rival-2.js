// The rival's figure: a bald grey seal with huge black eyes and a heavy brow, a black and red bodysuit, red gauntlets, boots.
import { hash, SKULL, sealHead, turn } from "./seal-head.js";
import { INK, hatch, muzzle, sober } from "./instinct-seal.js";
import { tube } from "./instinct-seal-2.js";

const FUR = { fur: "#8f8d98", dark: "#5a5668", light: "#b9b7c2", pale: "#cbc7d0" };
export const SUIT = { base: "#1d1826", lit: "#3b324c", dark: "#0c0912" };
export const RED = { lit: "#e0454a", base: "#a81f30", dark: "#5e1026", deep: "#300818" };
const HEAT = "#ff5a3a", COLD = "#8a86ff";
const flip = (pts) => pts.map(([x, y, ...r]) => [1280 - x, y, ...r]);
const SIDES = [(p) => p, flip];
export const oval = (x, y, rx, ry, n = 20, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, c = rx * Math.cos(a), s = ry * Math.sin(a); return [x + c * Math.cos(rot) - s * Math.sin(rot), y + c * Math.sin(rot) + s * Math.cos(rot)]; });
export const at = (P, x, y, s, rot, draw) => { const c = Math.cos(rot) * s, n = Math.sin(rot) * s; P.with((px, py) => [x + px * c - py * n, y + px * n + py * c, s], () => draw(P)); };

// every shape in one tone, every line in the other: the impact drawings and the black shape in the light
export function flat(P, col, line, w = 4) {
  const Q = {
    fill: (p, o = {}) => { if (o.add || o.soft > 3 || (o.a1 ?? 1) < 0.9) return; P.fill(p, { z: o.z, clip: o.clip, cut: o.cut, col, ink: line, inkW: o.clip ? 0 : w, wob: o.wob }); },
    line: (p, ww, c, o = {}) => { if (o.add || o.soft || (o.a1 ?? 1) < 0.8) return; P.line(p, ww, line, { z: o.z, clip: o.clip, wob: o.wob }); },
    with: (f, d) => P.with(f, d),
  };
  return Q;
}

// ---- head ------------------------------------------------------------------------------------------------------------------------
const EYE = [[528, 193, 1], [546, 184], [572, 184], [600, 193], [620, 210, 1], [606, 226], [582, 234], [556, 230], [538, 215]];
// brow 0 is at rest; 1 is the first time it moves: the inner ends drive down into the eyes
export function head(P, o = {}) {
  const { t = 0, brow = 0, glint = 1 } = o;
  // a smooth coat: the seal's own cheek tufts are left out
  const Q = { fill: (...a) => P.fill(...a), line: (p, w, c, q = {}) => { if (q.z !== -14 && q.z !== -6) P.line(p, w, c, q); } };
  P.with(turn(o), () => {
    P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(Q, { t, four: false, grin: 0, open: 0, low: 0, pal: FUR }));
    const C = { clip: SKULL };
    // the bare dome over the seal's forehead shadow: one smooth turn of light
    P.fill([[490, 80], [790, 80], [790, 182], [700, 170], [640, 186], [580, 170], [490, 182]], { ...C, z: 6, col: FUR.light, col2: FUR.fur, grad: [580, 100, 700, 180], hard: 0.55, jag: 14, tex: 0.2 });
    P.fill([[706, 80], [720, 130], [752, 180], [800, 215], [800, 80]], { ...C, z: 6, col: FUR.dark });
    P.line([[560, 146], [578, 122], [606, 108], [636, 104]], [0, 9, 7, 0], "#eceaf4", { ...C, z: 8 });
    P.line([[548, 166], [551, 156]], [0, 7, 0], "#eceaf4", { ...C, z: 8 });
    // the far side falls into shadow, the heat lights him from under the jaw
    P.fill([[738, 180], [724, 224], [746, 262], [736, 300], [748, 326], [704, 368], [664, 398], [800, 400], [800, 180]], { ...C, z: 7, col: "#2c2440", a1: 0.66, wob: 0 });
    hatch(P, SKULL, 704, 300, 9, 8, -12, 20, { z: 9, a1: 0.55 });
    P.fill([[500, 310], [528, 352], [580, 378], [640, 384], [700, 378], [752, 352], [780, 310], [790, 420], [490, 420]], { ...C, z: 10, col: HEAT, a1: 0.34 });
    for (const m of SIDES) P.line(m([[514, 200], [506, 250], [508, 300], [520, 340], [556, 368]]), [0, 7, 8, 6, 0], HEAT, { ...C, z: 4 });
    for (const [s, m] of SIDES.entries()) {
      const b = brow * 13, lid = EYE.map(([x, y, c], i) => [x, i > 0 && i < 4 ? y + b * (i / 3) * 0.9 : i === 4 ? y + b * 0.4 : y, c]), eye = m(lid);
      P.fill(m([[520, 182], [580, 172], [626, 204], [612, 236], [578, 246], [534, 228]]), { ...C, z: 12, col: "#3a3548", a1: 0.8, soft: 4 });
      P.fill(eye, { z: 14, col: "#06050b", ink: INK, inkW: 3.4, inkV: 0.3, wob: 0.2 });
      const cl = { z: 14, clip: eye, wob: 0 }, x = s ? 700 : 564;
      // wet black: the heat low in the glass, one small white point
      P.fill(m(oval(584, 236, 30, 11)), { ...cl, col: "#8a1c28", soft: 5 });
      P.line(m([[545, 214], [560, 225], [584, 228], [604, 219]]), [0, 2.4, 0], "#4a3a66", cl);
      if (glint > 0) { P.fill(oval(x, 202, 5.4 * glint, 5.8 * glint, 10), { ...cl, col: [1.5, 1.45, 1.5] }); P.fill(oval(x + 12, 213, 2 * glint, 2 * glint, 8), { ...cl, col: "#cfcde0" }); }
      // the brow: one heavy ridge of bone, lit on top, its shadow under
      const ridge = m([[514, 176, 1], [534, 160], [566, 158 + b * 0.3], [600, 170 + b * 0.8], [634, 190 + b, 1], [628, 206 + b], [610, 200 + b], [584, 188 + b * 0.8], [554, 179 + b * 0.2], [526, 182, 1]]);
      P.fill(ridge, { z: 17, col: FUR.light, col2: "#4a4658", grad: [576, 162 + b * 0.5, 570, 184 + b * 0.7], hard: 0.9, jag: 5, ink: INK, inkW: 4, inkV: 1.2, tex: 0.25 });
      P.line(m([[524, 181], [556, 180 + b * 0.3], [590, 189 + b * 0.8], [630, 204 + b]]), [2, 8, 9, 3], INK, { z: 18 });
    }
    if (brow > 0.2) for (const x of [632, 648]) P.line([[x, 176], [x + (x < 640 ? 3 : -3), 192], [x, 204 + 6 * brow]], [0, 3 * brow, 0], INK, { z: 19 });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const w = 1.6 * Math.sin(t * 4 + i * 2), q = [[640 + s * (62 - 6 * i), 262 + i * 12], [640 + s * (118 + 4 * i), 258 + i * 19 + w], [640 + s * (156 - 6 * i), 284 + i * 26 + w * 2]];
      P.line(q, [5, 3, 0], INK, { z: 36 }); P.line(q, [2.8, 1.6, 0], "#d8d6e4", { z: 36 });
    }
  });
}

// ---- body ------------------------------------------------------------------------------------------------------------------------
const TORSO_L = [[552, 392], [500, 408], [420, 428], [358, 470], [352, 560], [392, 660], [430, 760], [446, 1000]];
const TORSO = [...TORSO_L, ...flip(TORSO_L).reverse()];
const DELT = [[470, 420], [392, 388], [300, 394], [218, 436], [170, 512], [164, 598], [196, 668], [262, 672], [330, 624], [384, 540], [428, 470]];
const UPPER = [[198, 590], [150, 690], [132, 800], [128, 1000], [268, 1000], [290, 800], [350, 650], [366, 560]];
const S = { ink: INK, inkW: 5, inkV: 0.7, tex: 0.35 };

export function neck(P) {
  const q = [[540, 318], [740, 318], [752, 376], [792, 424], [640, 466], [488, 424], [528, 376]];
  P.fill(q, { ...S, col: FUR.fur, col2: FUR.dark, grad: [600, 380, 720, 420], hard: 0.8 });
  P.fill([[520, 330], [760, 330], [740, 388], [640, 418], [540, 388]], { clip: q, col: "#332b46" });
  for (const m of SIDES) { P.line(m([[552, 376], [592, 428], [630, 458]]), [0, 5, 0], INK, { clip: q }); P.line(m([[540, 380], [520, 420]]), [0, 5, 0], HEAT, { clip: q }); }
  hatch(P, q, 660, 390, 10, 8, -10, 26, { a1: 0.6 });
}

function shoulder(P, m, left, lift = 0, bare = false) {
  const up = (p) => m(p.map(([x, y, ...r]) => [x, y - lift, ...r]));
  const arm = up(UPPER), delt = up(DELT), side = left ? -1 : 1;
  if (!bare) {
    P.fill(arm, { ...S, col: SUIT.base, rim: left ? HEAT : COLD, rimW: 14, rimDir: [side, -0.2] });
  P.fill(up([[350, 570], [280, 720], [262, 1000], [220, 1000], [230, 760], [300, 620]]), { clip: arm, col: SUIT.dark });
  P.line(up([[210, 690], [190, 780], [196, 900]]), [0, 9, 6, 0], SUIT.lit, { clip: arm });
    P.line(up([[150, 760], [210, 778], [284, 770]]), [3, 12, 3], RED.base, { clip: arm });
  }
  P.fill(delt, { ...S, col: RED.base, col2: RED.dark, grad: [260, 470 - lift, 330, 640 - lift], hard: 0.85, rim: left ? HEAT : COLD, rimW: 16, rimDir: [side * 0.8, -0.6] });
  const D = { clip: delt };
  P.fill(up([[420, 420], [320, 410], [240, 446], [196, 510], [250, 476], [330, 450], [420, 456]]), { ...D, col: RED.lit });
  P.fill(up([[470, 440], [400, 540], [330, 632], [240, 670], [300, 700], [440, 600], [500, 470]]), { ...D, col: RED.deep });
  // the black seam of the suit running over the round of it
  P.fill(up([[376, 388], [340, 430], [290, 530], [268, 680], [236, 680], [256, 520], [310, 420], [350, 384]]), { ...D, col: SUIT.base });
  P.line(up([[360, 388], [322, 428], [274, 528], [252, 676]]), [3, 4, 4, 2], SUIT.lit, D);
  P.line(up([[420, 460], [392, 530], [336, 600]]), [0, 4.4, 0], INK, D);
  hatch(P, delt, left ? 300 : 860, 560 - lift, 10, 10, left ? -12 : -16, 30, { col: INK, a1: 0.8, w: 2.4 });
}

// arms: which shoulders are drawn (0 the viewer's left, 1 the right); bare: one drawn without its hanging arm; lift raises them
export function body(P, { arms = [0, 1], lift = [0, 0], bare = -1 } = {}) {
  neck(P);
  P.fill(TORSO, { ...S, col: SUIT.base, col2: SUIT.dark, grad: [640, 520, 660, 820], hard: 0.6 });
  const C = { clip: TORSO };
  P.fill([[700, 420], [900, 440], [900, 1000], [720, 1000], [760, 760], [740, 600], [790, 500]], { ...C, col: SUIT.dark });
  for (const [s, m] of SIDES.entries()) {
    // the slabs of the breast, lit from the heat on their lower edge
    const pec = m([[630, 486], [560, 462], [482, 466], [420, 508], [410, 560], [456, 616], [540, 646], [626, 626]]);
    P.fill(pec, { ...S, col: s ? RED.dark : RED.base, col2: s ? RED.deep : RED.dark, grad: [500, 500, 540, 640], hard: 0.85, inkW: 4 });
    P.fill(m([[626, 492], [560, 474], [486, 478], [438, 510], [500, 496], [560, 496], [620, 512]]), { clip: pec, col: s ? RED.base : RED.lit });
    P.fill(m([[424, 540], [470, 590], [540, 616], [626, 598], [626, 660], [420, 660]]), { clip: pec, col: RED.deep });
    P.line(m([[414, 566], [458, 620], [540, 650], [624, 630]]), [0, 6, 6, 0], HEAT, C);
    P.line(m([[540, 410], [520, 440], [448, 450]]), [0, 4, 0], SUIT.lit, C);
    for (const y of [676, 734, 792]) { P.line(m([[632, y + 6], [590, y - 6], [528, y + 12]]), [3, 5, 0], INK, C); P.line(m([[628, y + 18], [590, y + 8], [544, y + 22]]), [0, 4, 0], SUIT.lit, C); }
    P.line(m([[404, 600], [470, 720], [480, 900]]), [3, 22, 26], RED.base, C);
    P.line(m([[418, 600], [486, 720], [498, 900]]), [1, 3, 3], INK, C);
  }
  P.line([[640, 470], [642, 640], [640, 900]], [3, 8, 6], INK, C);
  hatch(P, TORSO, 700, 660, 14, 10, -16, 30, { col: INK, a1: 0.8, w: 2.2 });
  // the high collar
  const col = [[528, 384, 1], [582, 424], [640, 436], [698, 424], [752, 384, 1], [784, 424], [716, 470], [640, 488], [564, 470], [496, 424]];
  P.fill(col, { ...S, col: SUIT.base, rim: HEAT, rimW: 8, rimDir: [0, 1] });
  P.line([[528, 386], [582, 426], [640, 439], [698, 426], [752, 386]], [4, 8, 9, 8, 4], RED.base);
  if (arms.includes(0)) shoulder(P, SIDES[0], true, lift[0], bare === 0);
  if (arms.includes(1)) shoulder(P, SIDES[1], false, lift[1], bare === 1);
}

// an arm in the suit, through any three points; w at each
export const limb = (P, pts, w, rim = HEAT) => {
  const q = tube(P, pts, w, { col: SUIT.base, shadow: SUIT.dark, rim, rimW: 14, rimDir: [rim === HEAT ? -0.8 : 0.8, -0.5], inkW: 5.4 });
  P.line(pts, [w[0] * 0.04, w[1] * 0.12, w[2] * 0.05], RED.base, { clip: q });
  return q;
};
// the gauntlet's long cuff, from a to the wrist b
export function cuff(P, a, b, wa, wb) {
  const q = tube(P, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [wa, (wa + wb) / 2 + 6, wb], { col: RED.base, shadow: RED.dark, rim: "#ff9a8a", rimW: 9, rimDir: [-0.4, -0.9], inkW: 5.4 });
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  for (const [u, w] of [[0.04, wa], [0.16, wa * 0.97]]) { const x = a[0] + dx * u, y = a[1] + dy * u, nx = (-dy / L) * w * 0.56, ny = (dx / L) * w * 0.56; P.line([[x - nx, y - ny], [x + (dx / L) * 16, y + (dy / L) * 16], [x + nx, y + ny]], [6, 14, 6], SUIT.base, { clip: q }); }
}

// the gauntlet coming at the lens, about 400 across at s 1
export function frontFist(P, x, y, s, rot = 0) {
  at(P, x, y, s, rot, () => {
    const o = { ink: INK, inkW: 4 + 2 * Math.min(2, s), inkV: 0.6, tex: 0.3 };
    P.fill(oval(10, -20, 226, 200, 18), { ...o, col: SUIT.base, rim: HEAT, rimW: 12 * s, rimDir: [-0.6, -0.8] });
    P.fill([[-190, -60], [-150, -140], [-40, -166], [110, -154], [190, -90], [198, 60], [140, 150], [-20, 176], [-150, 130], [-200, 40]], { ...o, col: RED.dark });
    for (let i = 0; i < 4; i++) {
      const X = -186 + i * 94, d = [16, -8, -10, 14][i];
      const low = [[X + 4, -46 + d], [X + 90, -50 + d], [X + 96, 56 + d], [X + 76, 98 + d], [X + 20, 100 + d], [X, 58 + d]];
      P.fill(low, { ...o, col: RED.base });
      P.fill([[X - 10, 26 + d], [X + 48, 40 + d], [X + 110, 18 + d], [X + 110, 120 + d], [X - 10, 120 + d]], { clip: low, col: RED.deep });
      const cap = [[X, -74 + d], [X + 18, -128 + d], [X + 66, -134 + d], [X + 94, -86 + d], [X + 88, -30 + d], [X + 48, -12 + d], [X + 6, -28 + d]];
      P.fill(cap, { ...o, col: RED.base, rim: "#ffb0a0", rimW: 11 * s, rimDir: [-0.3, -0.95] });
      P.fill([[X - 4, -52 + d], [X + 46, -40 + d], [X + 100, -66 + d], [X + 100, 0], [X - 4, 0]], { clip: cap, col: RED.dark });
      P.fill([[X + 22, -116 + d], [X + 60, -120 + d], [X + 66, -96 + d], [X + 28, -88 + d]], { clip: cap, col: RED.lit });
      P.line([[X + 16, 52 + d], [X + 48, 66 + d], [X + 80, 50 + d]], [0, 7, 0], INK);
    }
    const thumb = [[-222, 22], [-172, 4], [-116, 54], [-30, 76], [64, 66], [120, 92], [112, 150], [24, 182], [-100, 170], [-190, 108]];
    P.fill(thumb, { ...o, col: RED.base, rim: "#ffb0a0", rimW: 10 * s, rimDir: [-0.2, -1] });
    P.fill([[-240, 90], [-100, 130], [30, 120], [130, 90], [130, 200], [-240, 200]], { clip: thumb, col: RED.dark });
    P.fill([[66, 84], [106, 100], [100, 140], [58, 146], [44, 112]], { ...o, col: SUIT.lit });
    hatch(P, thumb, -150, 100, 10, 12, -10, 30, { col: INK, a1: 0.8, w: 2.4 });
    P.line([[-164, 62], [-108, 110], [-10, 128]], [0, 8, 0], INK, { clip: thumb });
  });
}

// the boot from below the knee, its tread to the floor at (0, 0), about 420 tall at s 1
export function boot(P, x, y, s, rot = 0) {
  at(P, x, y, s, rot, () => {
    const o = { ink: INK, inkW: 6, inkV: 0.7, tex: 0.35 };
    const shin = [[-150, -900], [150, -900], [162, -540], [112, -360], [-112, -360], [-162, -540]];
    P.fill(shin, { ...o, col: SUIT.base, rim: HEAT, rimW: 14, rimDir: [-1, 0.2] });
    P.fill([[40, -900], [160, -900], [160, -340], [20, -340], [66, -520]], { clip: shin, col: SUIT.dark });
    for (const u of [-440, -404]) P.line([[-116, u], [-40, u + 26], [50, u + 6]], [0, 9, 0], INK, { clip: shin });
    const shaft = [[-132, -400, 1], [0, -360], [132, -400, 1], [118, -250], [130, -170], [158, -96], [-158, -96], [-130, -170], [-118, -250]];
    P.fill(shaft, { ...o, col: RED.base, rim: "#ff9a8a", rimW: 12, rimDir: [-1, -0.3] });
    P.fill([[30, -380], [180, -420], [180, -90], [60, -90], [72, -240]], { clip: shaft, col: RED.dark });
    P.line([[-140, -376], [0, -338], [140, -376]], [14, 20, 14], SUIT.base, { clip: shaft });
    P.line([[-64, -360], [-52, -250], [-64, -150]], [0, 16, 0], RED.lit, { clip: shaft });
    for (const u of [-212, -184]) P.line([[-112, u], [-10, u + 22], [86, u]], [0, 7, 0], INK, { clip: shaft });
    const toe = [[-160, -112], [-60, -142], [60, -142], [160, -112], [190, -50], [176, -16], [-176, -16], [-190, -50]];
    P.fill(toe, { ...o, col: RED.base, rim: "#ffb0a0", rimW: 12, rimDir: [-0.2, -1] });
    P.fill([[-200, -56], [-40, -40], [110, -62], [200, -110], [200, 0], [-200, 0]], { clip: toe, col: RED.dark });
    P.line([[-126, -106], [-40, -130], [30, -128]], [0, 10, 0], RED.lit, { clip: toe });
    const sole = [[-198, -34, 1], [198, -34, 1], [204, 6], [184, 24, 1], [-184, 24, 1], [-204, 6]];
    P.fill(sole, { ...o, col: SUIT.base, rim: HEAT, rimW: 9, rimDir: [0, 1] });
    for (let i = -4; i <= 4; i++) P.fill([[i * 42 - 15, 20], [i * 42 + 15, 20], [i * 42 + 10, 46], [i * 42 - 10, 46]].map(([a, b]) => [a, b, 1]), { ...o, col: SUIT.dark, inkW: 3.4 });
    P.line([[-196, -16], [0, -10], [196, -16]], 4, SUIT.lit);
    for (let i = 0; i < 6; i++) P.line([[-150 + 60 * i + 20 * hash(i), -300 + 40 * hash(i + 2)], [-160 + 60 * i, -274 + 40 * hash(i + 2)]], [0, 3, 0], INK, { clip: shaft });
  });
}

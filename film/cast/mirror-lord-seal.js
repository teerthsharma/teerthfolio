// Aizen worn by the seal, two looks. Bound: wavy brown hair, a black cover over one eye, a black suit under straps. Coat: the hair
// combed back with one strand loose, the white coat with its high black-lined collar.
import { mix } from "../painter.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";
import { INK, blade, eyes, muzzle, sober } from "./instinct-seal.js";

const id = (p) => p, both = [id, flip];
const BROWN = ["#714a3a", "#4f3029", "#321d1e", "#1a0f14", "#b08468"];
const SHADE = ["#472c29", "#321f21", "#211419", "#130b11", "#7a5648"];
const EYE = { col: "#b98a5c", dark: "#3d2218", ink: "#1d0f10", glow: [0.03, 0.02, 0.04] };
export const VIOLET = [0.95, 0.62, 1.4];
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];

function brows(P) {
  for (const m of both) P.fill(m([[524, 182, 1], [540, 170], [570, 168], [604, 178], [630, 194, 1], [600, 191], [566, 182]]), { z: 17, col: BROWN[2], ink: INK, inkW: 2 });
}
// the faintest upturn at the corners: he already knows how it ends
const calm = (x, y) => { const q = muzzle(x, y), s = sober(...q); return [q[0], mix(q[1], s[1], 0.5)]; };
function skull(P, o, dark) {
  P.with(calm, () => sealHead(P, { ...o, four: false, grin: 0, open: 0, low: 0, pal: { fur: "#8b8590", dark: "#645e6c", light: "#b7b0ba", pale: "#ddd5de" } }));
  P.fill([[724, 100], [734, 180], [728, 220], [750, 256], [740, 300], [746, 330], [704, 372], [676, 400], [800, 400], [800, 100]], { z: 2, clip: FACE, col: dark, a1: 0.62 });
}
const strand = (P, b, o) => blade(P, b, { pal: BROWN, ink: 3.4, ...o });

// ---- bound ------------------------------------------------------------------------------------------------------------------------
const WAVES_BACK = [[[600, 70], [470, 96], 92, -34], [[690, 66], [816, 104], 92, 36], [[650, 60], [742, 0], 84, 30], [[630, 60], [560, -4], 80, -26], [[530, 130], [418, 150], 58, 24], [[540, 120], [462, 226], 74, -24], [[742, 120], [828, 226], 74, 26], [[528, 190], [474, 312], 50, -18], [[752, 190], [812, 312], 50, 18], [[522, 230], [500, 352], 34, -12], [[760, 230], [784, 352], 34, 12]];
const WAVES = [[[570, 84], [482, 232], 70, 30], [[716, 84], [802, 236], 70, -32], [[600, 60], [508, 176], 84, 38], [[700, 62], [782, 186], 84, -36], [[668, 48], [734, 184], 80, -32], [[640, 44], [560, 178], 88, 40], [[676, 44], [688, 190], 66, -22], [[656, 40], [614, 196], 74, 34]];
export function boundHead(P, o = {}) {
  const { t = 0, wind = 1, rim = VIOLET } = o, w = { t, wind };
  P.with(turn(o), () => {
    WAVES_BACK.forEach((b, i) => strand(P, b, { ...w, z: -24, i, pal: SHADE, rim: b[1][0] < 640 ? rim : undefined }));
    skull(P, o, "#2a1a3c");
    brows(P);
    eyes(P, { ...o, iris: EYE, sides: [1] });
    // the band and the cover: one black piece, its edge catching the light
    const band = [[506, 142], [570, 150], [640, 153], [710, 150], [774, 142], [778, 172], [712, 180], [640, 182], [570, 180], [502, 174]];
    const cover = [[506, 160, 1], [570, 168], [636, 172, 1], [632, 200], [620, 228], [598, 248, 1], [552, 250], [518, 238, 1], [504, 200]];
    for (const [q, z] of [[cover, 18], [band, 19]]) P.fill(q, { z, col: "#120e18", col2: "#1e1829", grad: [600, 250, 540, 180], hard: 0.95, ink: "#07050b", inkW: 3.4, tex: 0.3, rim, rimW: 5, rimDir: [-0.75, 0.6] });
    P.line([[512, 178], [570, 186], [630, 188]], [0, 2.4, 0], "#6a5688", { z: 19 });
    for (const l of [[[528, 176], [536, 210], [524, 238]], [[572, 180], [574, 214], [562, 246]], [[616, 182], [606, 214], [596, 240]]]) P.line(l, [0, 3, 0], "#43365a", { z: 18, clip: cover });
    // the crown closes over the band
    const cap = [[502, 172], [502, 104], [546, 50], [640, 26], [734, 50], [778, 104], [778, 172], [740, 158], [690, 156], [640, 158], [590, 156], [540, 158]];
    P.fill(cap, { z: 20, col: BROWN[0], col2: BROWN[2], grad: [580, 50, 720, 140], hard: 0.6, jag: 20, ink: INK, inkW: 3.4, tex: 0.25 });
    for (let i = 0; i < 12; i++) { const u = i / 11; P.line([[640, 34], [mix(560, 720, u), 66], [mix(512, 768, u), 118]], [0, 3, 0], i % 3 ? BROWN[3] : BROWN[4], { z: 20, clip: cap, a1: 0.8 }); }
    WAVES.forEach((b, i) => strand(P, b, { ...w, z: 21 + i * 0.3, i: i + 40, wind: wind * 0.6, rim: i === 0 ? rim : undefined, rimDir: [-0.9, 0.2] }));
  });
}
const SUIT = { base: "#15121d", lit: "#322a44", dark: "#08060d", seam: "#e9e4f2" };
const TRUNK = (() => { const h = [[640, 392], [560, 400], [470, 430], [360, 450], [286, 492], [244, 580], [222, 700], [214, 860], [640, 900]]; return [...h, ...flip(h.slice(1, -1)).reverse()]; })();
function buckle(P, x, y, a, s = 1) {
  const c = Math.cos(a), n = Math.sin(a), q = (k) => [[-24, -21, 1], [24, -21, 1], [24, 21, 1], [-24, 21, 1]].map(([u, v, r]) => [x + (u * c - v * n) * s * k, y + (u * n + v * c) * s * k, r]);
  P.fill(q(1), { col: "#d9d4e4", col2: "#837b99", grad: [x - 14, y - 16, x + 12, y + 16], hard: 0.85, ink: INK, inkW: 3.4 }); P.fill(q(0.55), { col: SUIT.dark, ink: INK, inkW: 2 });
  P.line([[x - 20 * c * s, y - 20 * n * s], [x + 22 * c * s, y + 22 * n * s]], [5, 4], "#f4f0fa");
}
export function strap(P, a, b, w, u, snap = 0, { bend = 14, clip } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, p = (k, s, bow = bend) => [mix(a[0], b[0], k) + nx * (s * w / 2 + bow * Math.sin(Math.PI * k)), mix(a[1], b[1], k) + ny * (s * w / 2 + bow * Math.sin(Math.PI * k))];
  const half = (k0, k1) => { const q = [p(k0, -1), p((k0 + k1) / 2, -1), [...p(k1, -1), 1], [...p(k1, 1), 1], p((k0 + k1) / 2, 1), p(k0, 1)]; P.fill(q.map(([x, y, c]) => [x + 5, y + w * 0.3, c]), { col: "#040308", a1: 0.75, clip }); P.fill(q, { clip, col: "#ddd6e6", col2: "#8d84a4", grad: [...p(0.5, -0.3), ...p(0.5, 0.6)], hard: 0.9, ink: INK, inkW: 4, tex: 0.3 }); for (const s of [-0.7, 0.7]) P.line([p(k0, s), p((k0 + k1) / 2, s), p(k1, s)], [1.6, 1.6], "#5b5272", { clip: clip ?? q }); };
  if (!snap) half(0, 1); else { if (u > 0.1 * snap) half(0, u - 0.1 * snap); if (u + 0.1 * snap < 1) half(1, u + 0.1 * snap); }
  if (u && u > 0.14 * snap) buckle(P, ...p(snap ? u - 0.14 * snap : u, 0), Math.atan2(b[1] - a[1], b[0] - a[0]), w / 44);
}
export function suit(P, { rim = VIOLET, snap = 0 } = {}) {
  P.fill(TRUNK, { col: SUIT.base, col2: SUIT.dark, grad: [640, 430, 640, 800], ink: "#050409", inkW: 5, tex: 0.35, rim, rimW: 11, rimDir: [-0.6, -0.7] });
  const C = { clip: TRUNK };
  P.fill(TRUNK, { col: SUIT.base, a1: 0, rim, rimW: 7, rimDir: [0.9, -0.3] });
  for (const m of both) {
    P.fill(m([[350, 462], [450, 442], [520, 430], [470, 470], [380, 510], [320, 580], [290, 560]]), { ...C, col: SUIT.lit, tex: 0.4 });
    P.fill(m([[270, 610], [320, 560], [330, 660], [300, 780], [250, 860], [240, 720]]), { ...C, col: SUIT.lit, a1: 0.8, tex: 0.4 });
    for (const q of [[[392, 520], [404, 640], [388, 860]], [[430, 500], [500, 600], [520, 760]], [[500, 450], [560, 540], [590, 680]], [[330, 600], [360, 700], [340, 860]]]) P.line(m(q), [0, 5, 3, 0], "#050409", C);
  }
  for (const [x, w] of [[624, 7], [656, 7]]) P.line([[x, 440], [x, 640], [x, 900]], [w, w, w], SUIT.seam, C);
  // the tall collar, parted by the white seam
  const col = [[492, 296, 1], [540, 336], [596, 360], [640, 366], [684, 360], [740, 336], [788, 296, 1], [800, 372], [792, 432], [710, 468], [640, 476], [570, 468], [488, 432], [480, 372]];
  P.fill(col, { col: SUIT.base, col2: SUIT.dark, grad: [640, 350, 640, 470], ink: "#050409", inkW: 5, tex: 0.3, rim, rimW: 7, rimDir: [-0.9, -0.1] });
  for (const m of both) { P.line(m([[494, 300], [540, 338], [596, 362], [632, 367]]), [4, 5, 4], "#54456e"); P.fill(m([[494, 316], [530, 348], [524, 404], [500, 428], [486, 380]]), { clip: col, col: SUIT.lit }); }
  for (const x of [628, 652]) P.line([[x, 368], [x, 420], [x, 474]], [6, 6, 6], SUIT.seam, { clip: col });
  const wrap = { bend: 44, clip: TRUNK };
  strap(P, [236, 530], [1044, 530], 46, 0.3, snap, wrap); strap(P, [204, 640], [1076, 640], 46, 0.68, snap * 0.6, wrap);
  strap(P, [300, 440], [1080, 850], 40, snap ? 0.45 : 0, snap, { bend: -50, clip: TRUNK });
}
// a strap end thrown clear, with the light that broke it
export function shreds(P, t, n = 15) {
  for (let i = 0; i < n; i++) {
    const a = 6.283 * hash(i + 4), r = 210 + 330 * hash(i + 8), x = 640 + r * Math.cos(a), y = 590 + r * 0.55 * Math.sin(a), s = 8 + 20 * hash(i + 2) ** 2, b = a + 2 * hash(i);
    if (Math.sin(a) < -0.25 && Math.abs(Math.cos(a)) < 0.9) continue; // his face is there
    P.fill([[-1, -0.4], [0.7, -0.6], [1.1, 0.3], [-0.6, 0.6]].map(([u, v]) => [x + s * (u * Math.cos(b) - v * Math.sin(b)), y + s * (u * Math.sin(b) + v * Math.cos(b)), 1]), { col: "#ddd6e6", ink: INK, inkW: 2.6, shade: "#6d6288", shadeW: 6 });
    P.line([[x - 60 * Math.cos(a), y - 34 * Math.sin(a)], [x - 14 * Math.cos(a), y - 8 * Math.sin(a)]], [0, 4], [1.2, 0.9, 1.7], { a1: 0.8 });
  }
}

// ---- the coat ---------------------------------------------------------------------------------------------------------------------
const back = (a, len, w, bow, lean) => { const r = [640 + 112 * Math.sin(a), 214 - 98 * Math.cos(a)], d = a * lean; return [r, [r[0] + len * Math.sin(d), r[1] - len * Math.cos(d)], w, bow * Math.sign(a || 1)]; };
const COMBED = [1.5, -1.5, 1.2, -1.2, 0.9, -0.9, 0.6, -0.6, 0.25, -0.25].map((a, i) => back(a, 88 + 26 * hash(i + 2) - 24 * Math.abs(a), 62, -12, 0.72));
const COMBED_FRONT = [1.45, -1.45, 1.2, -1.2, 0.95, -0.95, 0.68, -0.68, 0.42, -0.42, 0.12].map((a, i) => back(a, 100 + 14 * hash(i + 12) - 14 * Math.abs(a), 58, -20, 0.42));
export function coatHead(P, o = {}) {
  const { t = 0, wind = 1, rim } = o, w = { t, wind };
  P.with(turn(o), () => {
    COMBED.forEach((b, i) => strand(P, b, { ...w, z: -22, i, rim: b[1][0] > 640 ? rim : undefined, pal: i < 4 ? BROWN : SHADE }));
    skull(P, o, "#1f2440");
    brows(P);
    eyes(P, { ...o, iris: EYE });
    // combed straight back from the brow: long locks laid over the skull, their roots thinning into the fur
    P.fill([[512, 190], [508, 130], [540, 76], [600, 48], [640, 44], [680, 48], [740, 76], [772, 130], [768, 190], [744, 142], [700, 118], [640, 112], [580, 118], [536, 142]], { z: 11, col: BROWN[2], ink: INK, inkW: 3 });
    COMBED_FRONT.forEach((b, i) => strand(P, b, { ...w, z: 12 + i * 0.2, i: i + 30, leaf: true, wind: wind * 0.4 }));
    for (let i = 0; i < 90; i++) { const a = mix(-1.45, 1.45, (i + hash(i)) / 90), k = hash(i + 5), x = 640 + 112 * Math.sin(a), y = 214 - 98 * Math.cos(a); P.line([[x, y + 8 * k * k], [x + 3 * Math.sin(a), y - 12], [x + 6 * Math.sin(a), y - 34 - 16 * k]], [0, 2.4, 0], [BROWN[3], BROWN[1], BROWN[2], BROWN[3]][i % 4], { z: 15 }); }
    // the one strand that will not stay
    strand(P, [[636, 102], [606, 222], 19, -20], { ...w, z: 20, i: 3, ink: 3 });
    strand(P, [[640, 104], [622, 176], 10, -10], { ...w, z: 20, i: 9, ink: 2.4 });
  });
}
const WHITE = { lit: "#f3f1f6", base: "#dcd9e6", dark: "#8f8dac", deep: "#4d4d70", line: "#17162a" };
export function coat(P, { rim = [0.9, 1, 1.3] } = {}) {
  P.fill([[474, 306, 1], [560, 292], [640, 288], [720, 292], [806, 306, 1], [800, 420], [640, 520], [480, 420]], { col: "#14121f", ink: WHITE.line, inkW: 4 });
  P.fill([[560, 356], [720, 356], [726, 420], [700, 520], [640, 640, 1], [580, 520], [554, 420]], { col: "#78727e", col2: "#4a4454", grad: [600, 380, 690, 440], hard: 0.8, ink: INK, inkW: 3 });
  P.fill(TRUNK, { col: WHITE.lit, col2: WHITE.base, grad: [420, 430, 820, 620], hard: 0.6, ink: WHITE.line, inkW: 5, tex: 0.12, shade: WHITE.dark, shadeW: 46, rim, rimW: 7, rimDir: [0.9, -0.3], cut: [[540, 380], [740, 380], [716, 520], [640, 680, 1], [564, 520]] });
  P.fill([[550, 400], [598, 520], [640, 660, 1], [682, 520], [730, 400], [752, 420], [700, 560], [650, 700], [640, 900], [630, 700], [580, 560], [528, 420]], { col: "#15131f", ink: WHITE.line, inkW: 3 });
  for (const m of both) {
    for (const [q, c, a] of [[[[392, 500], [420, 620], [410, 760], [396, 900], [430, 900], [450, 740], [440, 600]], WHITE.dark, 0.9], [[[300, 560], [340, 660], [330, 800], [300, 900], [350, 900], [368, 740]], WHITE.dark, 0.8], [[[520, 480], [560, 620], [600, 760], [600, 900], [560, 900], [540, 720], [500, 580]], WHITE.dark, 0.7]]) P.fill(m(q), { clip: TRUNK, col: c, a1: a });
    for (const q of [[[384, 478], [412, 600], [400, 780], [392, 900]], [[300, 540], [342, 660], [334, 820]], [[500, 450], [548, 600], [590, 760], [596, 900]], [[262, 620], [290, 700], [270, 860]]]) P.line(m(q), [0, 5, 4, 0], WHITE.line, { clip: TRUNK });
    // the high collar: white outside, black turned in
    const q = m([[476, 300, 1], [512, 340], [548, 400], [600, 500, 1], [566, 506], [500, 470], [456, 420], [448, 356]]);
    P.fill(q, { col: WHITE.lit, col2: WHITE.base, grad: [470, 340, 560, 480], hard: 0.8, ink: WHITE.line, inkW: 4.6, shade: WHITE.dark, shadeW: 24, rim, rimW: 5, rimDir: [0.9, 0] });
    P.line(m([[480, 312], [516, 350], [552, 410], [594, 492]]), [7, 9, 8, 3], "#15131f", { clip: q });
  }
  P.fill([[214, 800, 1], [640, 812], [1066, 800, 1], [1066, 862, 1], [640, 874], [214, 862, 1]], { clip: TRUNK, col: "#8a2c56", ink: INK, inkW: 4, shade: "#46122e", shadeW: 26 });
}
// the fist his cheek rests on: knuckles to the cheek, thumb folded under, the forearm coming up out of the sleeve
export function restingFist(P, rim = [0.9, 1, 1.3]) {
  const F = { col: "#a19aa6", col2: "#7b7484", hard: 0.85, ink: INK, inkW: 4.2, tex: 0.3, rim, rimW: 6, rimDir: [0.95, -0.2] };
  const arm = [[836, 420], [900, 392], [946, 470], [990, 580], [960, 640], [880, 640], [862, 520]];
  P.fill(arm, { ...F, grad: [850, 480, 930, 500] });
  const fist = [[784, 330], [796, 304], [822, 296], [866, 298], [906, 318], [926, 360], [918, 408], [884, 436], [838, 436], [802, 424], [784, 404], [780, 380], [774, 356]], C = { clip: fist };
  P.fill(fist, { ...F, grad: [820, 330, 900, 420] });
  P.fill([[860, 298], [884, 340], [880, 390], [850, 436], [940, 440], [940, 300]], { ...C, col: "#5f586b", a1: 0.85 });
  for (const [x, y] of [[782, 330], [774, 356], [780, 382]]) P.line([[x, y], [x + 32, y + 1], [x + 60, y - 5]], [4.4, 4, 0], INK, C);
  P.line([[846, 304], [842, 340], [844, 380]], [0, 3.4, 0], INK, C);
  P.fill([[796, 414], [820, 394], [858, 388], [878, 400], [870, 420], [838, 430], [812, 434]], { ...F, inkW: 3.6, grad: [820, 396, 850, 432] });
  for (let i = 0; i < 26; i++) { const x = 850 + 66 * hash(i), y = 320 + 100 * hash(i + 9); P.line([[x, y], [x + 4, y + 10]], [1.5, 0], "#3d3748", C); }
  const sleeve = [[846, 520], [930, 488], [1020, 540], [1090, 740], [1070, 920], [880, 920], [850, 700]];
  P.fill(sleeve, { col: WHITE.lit, col2: WHITE.base, grad: [860, 580, 1010, 660], hard: 0.7, ink: WHITE.line, inkW: 5, shade: WHITE.dark, shadeW: 60, rim, rimW: 8, rimDir: [0.95, -0.1] });
  P.fill([[840, 524], [930, 480], [1024, 536], [1010, 566], [930, 516], [856, 556]], { col: "#15131f", ink: INK, inkW: 4 });
  for (const q of [[[884, 550], [910, 680], [916, 880]], [[950, 540], [990, 680], [1000, 880]]]) P.line(q, [0, 5, 0], WHITE.line, { clip: sleeve });
}

// ---- seated, seen whole and square on: the chair is most of the picture ------------------------------------------------------------
const CHAIR = { bound: { lit: "#c9bfda", base: "#998cae", dark: "#4a3f5e", edge: VIOLET }, coat: { lit: "#f0eff6", base: "#cfd0e0", dark: "#6e7096", edge: [1, 1.1, 1.4] } };
export function throne(P, look) {
  const c = CHAIR[look], slab = (x0, y0, x1, y1, o = {}) => { const q = [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]]; P.fill(q, { col: c.lit, col2: c.base, grad: [x0, y0, x1, y0 + 40], hard: 0.9, ink: look === "bound" ? "#040307" : INK, inkW: 5, tex: 0.35, rim: c.edge, rimW: 6, rimDir: [-0.95, -0.2], ...o }); P.fill([[mix(x0, x1, 0.68), y0, 1], [x1, y0, 1], [x1, y1, 1], [mix(x0, x1, 0.68), y1, 1]], { clip: q, col: c.dark }); for (let i = 0; i < 4; i++) P.line([[mix(x0, x1, 0.12 + 0.17 * i), mix(y0, y1, hash(i + x0))], [mix(x0, x1, 0.12 + 0.17 * i), y1]], [0, 2.4, 0], c.dark, { clip: q, a1: 0.7 }); };
  slab(590, -330, 690, 500); slab(380, -620, 470, 900); slab(810, -620, 900, 900); slab(450, 120, 830, 960);
  slab(200, 700, 420, 1500); slab(860, 700, 1080, 1500); slab(420, 980, 860, 1500); slab(170, 650, 440, 720); slab(840, 650, 1110, 720);
  slab(60, 1480, 1220, 1580); slab(-60, 1560, 1340, 1680);
}
export function seated(P, look, o = {}) {
  const bound = look === "bound", col = bound ? SUIT.base : WHITE.lit, dk = bound ? SUIT.dark : WHITE.dark, line = bound ? "#040307" : WHITE.line, rim = CHAIR[look].edge;
  const cloth = (q, x = {}) => P.fill(q, { col, col2: bound ? SUIT.dark : WHITE.base, grad: [500, 800, 760, 1200], hard: 0.6, ink: line, inkW: 6, shade: dk, shadeW: 30, rim, rimW: 9, rimDir: [-0.85, -0.4], ...x });
  if (!bound) cloth([[420, 900], [330, 1300], [300, 1540, 1], [560, 1500], [640, 1540, 1], [720, 1500], [980, 1540, 1], [950, 1300], [860, 900]]);
  for (const m of both) {
    cloth(m([[600, 900], [470, 900], [400, 960], [388, 1060], [430, 1300], [446, 1500], [560, 1500], [580, 1280], [620, 1080]]));
    P.line(m([[430, 1000], [500, 960], [590, 980]]), [0, 7, 0], bound ? "#5a4a78" : WHITE.line);
    P.fill(m([[446, 1480], [560, 1480], [570, 1560], [430, 1572]]), { col: "#100d18", ink: line, inkW: 5, rim, rimW: 6, rimDir: [-0.8, -0.5] });
  }
  // from the ribs down the trunk narrows to the waist
  P.with((x, y) => [640 + (x - 640) * (1 - 0.42 * Math.min(1, Math.max(0, (y - 520) / 300))), y], () => (bound ? suit(P, { rim: VIOLET }) : coat(P)));
  for (const m of both) {
    cloth(m([[300, 500], [240, 620], [230, 700], [290, 730], [370, 720], [400, 600], [390, 500]]));
    P.fill(m([[236, 660], [300, 640], [330, 690], [310, 730], [240, 730], [218, 700]]), { col: "#8f8995", ink: INK, inkW: 5, shade: "#4a4358", shadeW: 22 });
  }
  if (bound) for (const m of both) for (const [a, b] of [[[190, 640], [420, 740]], [[190, 740], [420, 640]]]) strap(P, m([a])[0], m([b])[0], 34, 0);
  (bound ? boundHead : coatHead)(P, o);
}

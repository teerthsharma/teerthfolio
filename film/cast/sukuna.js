// Ryomen Sukuna worn by the seal: pink spikes, four red eyes, the black marks, the high-collared navy coat, the shrine's hand sign.
import { mix, mixc } from "../painter.js";
import { CX, flip, hash, sealHead, turn } from "./seal-head.js";

const INK = "#150f19";
const HAIR = { lit: "#dc8494", mid: "#b65a70", dark: "#7a3249", deep: "#4a1a30", hi: "#f3b3b8" };
const COAT = { base: "#17162c", lit: "#342a4c", dark: "#0a0917", edge: "#544273" };
const SKIN = { lit: "#c79e90", base: "#b58b7f", dark: "#7b5a59", deep: "#503a3f" };

// tips read clockwise from the lower left; each lock roots on the hairline under it
const TIPS = [[487, 209], [477, 194], [467, 180], [456, 158], [447, 127], [449, 89], [465, 60], [493, 27], [529, 6], [555, 4], [583, -8], [606, -4], [626, 2], [655, -10], [690, -6], [706, 14], [731, 4], [768, 20], [801, 44], [813, 78], [813, 108], [826, 120], [818, 153], [808, 173], [800, 187], [790, 201]];
const hairline = (a) => [CX + 116 * Math.sin(a), 214 - 108 * Math.cos(a)];

function lock(P, root, tip, w, pal, o = {}) {
  const dx = tip[0] - root[0], dy = tip[1] - root[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, b = (o.bend ?? 0.1) * L;
  const at = (u, s) => [root[0] + dx * u + nx * (s * w + 4 * b * u * (1 - u) * 0.5), root[1] + dy * u + ny * (s * w + 4 * b * u * (1 - u) * 0.5)];
  const r = o.leaf ? 0.05 : 0.42, q = [at(-0.14, -r), at(0.25, -0.5), at(0.6, -0.36), [...tip, 1], at(0.6, 0.28), at(0.25, 0.5), at(-0.14, r)];
  P.fill(q, { z: o.z, col: pal[0], col2: pal[1], grad: [...at(o.g0 ?? 0.2, 0), ...at(o.g1 ?? 0.72, 0)], hard: 0.93, jag: 26, ink: INK, inkW: o.ink ?? 1.9, inkV: 0.7, inkFade: o.leaf ? 0.55 : 0, tex: 0.22, rim: o.rim, rimW: 3.2, rimDir: o.rimDir ?? [nx * 0.8, ny * 0.8 - 0.3] });
  P.fill([at(0.1, 0.05), at(0.5, 0.06), [...at(0.93, 0.01), 1], at(0.55, 0.36), at(0.2, 0.6)], { z: o.z, clip: q, col: pal[2], a1: 0.85 });
  P.line([at(0.08, -0.12), at(0.45, -0.1), at(0.8, -0.04)], [0, 1.2, 0], INK, { z: o.z, clip: q, a1: 0.7 });
  if (o.hi) P.line([at(0.45, -0.3), at(0.68, -0.2), at(0.88, -0.04)], [0, 2.4, 0], HAIR.hi, { z: o.z, clip: q, a1: 0.85 });
}

const swayer = (t, wind) => (i, k) => [k * (3.2 * Math.sin(t * 6.1 + i * 0.9) + 1.6 * Math.sin(t * 13 + i * 2.1)) * wind, k * 2 * Math.cos(t * 5 + i * 1.3) * wind];

export function hair(P, o = {}) {
  const { t = 0, wind = 1, rim } = o;
  const sway = swayer(t, wind);
  const A = TIPS.map(([x, y]) => Math.atan2(x - CX, 214 - y));
  P.fill([[520, 210], [500, 150], [520, 90], [570, 50], [640, 34], [710, 50], [760, 90], [780, 150], [760, 210], [640, 170]], { z: -10, col: HAIR.deep });
  const order = TIPS.map((_, i) => i).sort((a, b) => Math.abs(A[b]) - Math.abs(A[a]));
  // the under row, darker, fills the gaps
  for (const i of order) { const a = A[i] * 0.97 + 0.05, R = hairline(a * 0.92), tp = TIPS[i], s = sway(i + 40, 0.7); lock(P, R, [mix(R[0], tp[0] + 13, 0.86) + s[0], mix(R[1], tp[1] + 8, 0.86) + s[1]], 34, [HAIR.deep, HAIR.dark, HAIR.deep], { z: -9, bend: 0.06 }); }
  for (const i of order) { const R = hairline(A[i] * 0.9), s = sway(i, 1), side = Math.sign(A[i]) || 1, thin = i % 3 === 1; lock(P, R, [TIPS[i][0] + s[0], TIPS[i][1] + s[1]], thin ? 30 : 50 + 10 * hash(i), [HAIR.mid, HAIR.lit, HAIR.dark], { z: -4, bend: (-0.16 - 0.2 * hash(i + 5)) * side, rim, hi: true, g0: 0.1, g1: 0.62 }); }
}

const MARKS = [
  // forehead: the hook with its two barbs
  [[626, 127, 1], [618, 140], [617, 152], [622, 154], [629, 151, 1], [630, 160], [632, 168], [633, 179, 1], [628, 168], [622, 160], [610, 158, 1], [612, 146], [617, 134]],
  // cheek: the three-armed mark, the stroke down the jaw
  [[524, 217, 1], [531, 226], [536, 236], [551, 242, 1], [536, 242], [528, 238], [528, 230]],
  [[520, 235, 1], [527, 245], [533, 251], [545, 251.5], [556, 253, 1], [544, 255], [532, 256], [527, 262], [532, 276], [540, 292], [550, 306], [561, 320, 1], [545, 309], [534, 294], [526, 277], [522, 262], [526, 254], [523, 245]],
];
export function marks(P) {
  const o = { z: 12, col: "#0d0b14", ink: "#0d0b14", inkW: 0.8 };
  for (const m of MARKS) { P.fill(m, o); P.fill(flip(m), o); }
  P.fill([[640, 132, 1], [645.5, 144], [640, 160, 1], [634.5, 144]], o);
}

export function head(P, o = {}) {
  P.with(turn(o), () => {
    hair(P, o);
    // hairline ticks sit over the skull, so the skull goes between the crown and them
    sealHead(P, { ...o, pal: {}, rim: o.rim });
    P.with((x, y) => [x, y], () => { hairFront(P, o); marks(P); });
    if (o.shout > 0) maw(P, o.shout);
  });
}
// the mouth torn open: the jaw drops past anything a grin does (give head() grin 0 under it)
function maw(P, k) {
  const lip = [[566, 283, 1], [588, 295], [614, 297], [640, 290.5], [666, 297], [692, 295], [714, 283, 1]];
  const jaw = [[704, 290 + 26 * k], [678, 292 + 58 * k], [640, 292 + 70 * k], [602, 292 + 58 * k], [576, 290 + 26 * k]];
  const q = [...lip, ...jaw], z = 30;
  P.fill(q, { z, col: "#2a060c", col2: "#0c0205", grad: [640, 290, 640, 340], ink: INK, inkW: 5 });
  P.fill([[598, 292 + 62 * k], [616, 292 + 40 * k], [640, 292 + 46 * k], [664, 292 + 40 * k], [682, 292 + 62 * k], [640, 292 + 74 * k]], { z, clip: q, col: "#a8243a", col2: "#6a0f22", grad: [640, 320, 640, 360], hard: 0.9 });
  const fang = (x, y, w, h) => P.fill([[x - w, y, 1], [x + w, y, 1], [x + w * 0.1, y + h, 1]], { z, col: "#f6efe6", ink: INK, inkW: 1.6, wob: 0.2 });
  for (const [x, y, h] of [[578, 290, 14], [591, 295, 30], [608, 297, 14], [624, 295, 12], [640, 292, 11], [656, 295, 12], [672, 297, 14], [689, 295, 30], [702, 290, 14]]) fang(x, y, 7, h * k);
  for (const [x, y, h] of [[598, 52, 24], [617, 62, 12], [632, 67, 10], [648, 67, 10], [663, 62, 12], [682, 52, 24]]) fang(x, 294 + y * k, 6.5, -h * k);
}
// the hairline: fine tapered strands that fall onto the fur, never a row of equal beads
function hairFront(P, { t = 0, wind = 1 }) {
  const sway = swayer(t, wind);
  // the front rows: short dark locks that rise off the forehead
  for (let row = 0; row < 2; row++) {
    const n = 17 + row * 4;
    for (let j = 0; j < n; j++) {
      const i = j % 2 ? j >> 1 : n - 1 - (j >> 1), a = mix(-1.62, 1.62, i / (n - 1)), R = hairline(a), k = hash(i * 7 + row * 31), len = (row ? 30 : 48) + (row ? 34 : 46) * k, d = a * 1.02 + (k - 0.5) * 0.5, s = sway(i + row * 9, 0.5);
      lock(P, [R[0] - (6 + 9 * k) * Math.sin(a), R[1] + (6 + 9 * k) * Math.cos(a)], [R[0] + Math.sin(d) * len + s[0], R[1] - Math.cos(d) * len + s[1]], (25 - 6 * row) * (0.7 + 0.6 * k), row ? [HAIR.deep, HAIR.dark, HAIR.deep] : [HAIR.dark, HAIR.mid, HAIR.deep], { z: 6 + row * 3, bend: (k - 0.5) * 0.25, g0: 0.2, g1: 0.8, ink: 1.6, leaf: true });
    }
  }
  for (let i = 0; i < 150; i++) {
    const k = hash(i + 300), k2 = hash(i + 700), a = mix(-1.72, 1.72, (i + k) / 150), R = hairline(a), d = a + Math.PI - a * 0.45 + (k2 - 0.5) * 1.1, len = 5 + 17 * k * k2 + (i % 9 === 0 ? 9 : 0);
    const e = [R[0] - 7 * Math.sin(a) + Math.sin(d) * len + 0.8 * Math.sin(t * 7 + i), R[1] + 7 * Math.cos(a) - Math.cos(d) * len], r = [R[0] + 16 * Math.sin(a), R[1] - 16 * Math.cos(a)];
    P.line([r, [(r[0] + e[0]) / 2 + 2 * (k - 0.5), (r[1] + e[1]) / 2], e], [0, 6.4, 0], INK, { z: 7 });
    P.line([r, [(r[0] + e[0]) / 2 + 2 * (k - 0.5), (r[1] + e[1]) / 2], e], [0, 4.8, 0], i % 4 ? HAIR.dark : HAIR.deep, { z: 7 });
  }
}

// ---- the coat --------------------------------------------------------------------------------------------------------------------
const BODY = [[160, 740, 1], [172, 690], [186, 645], [226, 612], [242, 566], [262, 545], [263, 520], [286, 508], [300, 470], [322, 432], [345, 418], [400, 408], [444, 398], [470, 380], [640, 372], [812, 380], [836, 398], [890, 408], [935, 420], [955, 436], [975, 470], [990, 512], [1012, 522], [1014, 552], [1036, 570], [1052, 610], [1090, 645], [1098, 690], [1112, 740, 1]];
const flap = (P, q, c, o = {}) => P.fill(q, { col: c, clip: BODY, ...o });
export function coatBack(P) {
  const back = [[467, 308, 1], [500, 294], [640, 286], [780, 294], [809, 308, 1], [796, 360], [640, 372], [480, 360]];
  P.fill(back, { col: "#08070f", ink: INK, inkW: 2.6 });
}
export function coat(P, o = {}) {
  const { t = 0, rim } = o, w = (i) => 1.5 * Math.sin(t * 2.2 + i);
  P.fill(BODY, { col: COAT.base, col2: "#0d0c1f", grad: [640, 430, 640, 720], ink: INK, inkW: 3.4, inkV: 0.5, tex: 0.35, rim, rimW: 7, rimDir: [0.2, -0.98] });
  if (rim) for (const rimDir of [[-0.9, -0.4], [0.9, -0.4]]) P.fill(BODY, { col: COAT.base, a1: 0, rim, rimDir });
  for (const m of [(p) => p, flip]) {
    // shoulder and sleeve planes catching light, then the folds between them
    flap(P, m([[330, 438, 1], [350, 422], [440, 404], [462, 412], [430, 424], [392, 438], [372, 470], [360, 440], [344, 434]]), COAT.lit, { tex: 0.4 });
    flap(P, m([[300, 478], [322, 442, 1], [330, 470], [318, 500], [288, 512]]), COAT.lit, { tex: 0.4 });
    flap(P, m([[268, 526, 1], [310, 512], [345, 520], [372, 545], [330, 532], [290, 540], [266, 552]]), COAT.lit, { tex: 0.4 });
    flap(P, m([[246, 572, 1], [300, 556], [350, 566], [388, 600], [336, 584], [284, 588], [236, 612]]), COAT.lit, { tex: 0.4 });
    flap(P, m([[190, 648, 1], [250, 622], [330, 636], [400, 626], [455, 608], [440, 632], [380, 650], [300, 660], [232, 652], [182, 690]]), COAT.lit, { tex: 0.4 });
    flap(P, m([[176, 720], [240, 690], [320, 690], [420, 670], [450, 690], [380, 712], [300, 720]]), mixc(COAT.lit, COAT.base, 0.5), { tex: 0.4 });
    for (const [q, a] of [
      [[[372, 446], [386, 500], [398, 560], [400, 620], [392, 560], [368, 500]], 1], [[[404, 440], [432, 500], [420, 600], [408, 640], [410, 560]], 0.9],
      [[[282, 512], [330, 508], [368, 530], [392, 590], [350, 540], [310, 524]], 1], [[[256, 560], [310, 546], [356, 560], [396, 612], [340, 574], [290, 566]], 1],
      [[[230, 612], [290, 598], [352, 606], [400, 632], [330, 622], [270, 618]], 1], [[[210, 680], [300, 668], [400, 660], [470, 650], [420, 690], [320, 690]], 0.9],
      [[[470, 420], [520, 470], [548, 540], [520, 500], [480, 460]], 0.8], [[[450, 440], [500, 520], [516, 580], [480, 520]], 0.7]]) flap(P, m(q), COAT.dark, { a1: a });
    for (const [i, q] of [[[345, 432], [362, 470], [392, 560], [404, 630]], [[372, 436], [410, 520], [414, 640]], [[262, 522], [320, 514], [372, 548], [402, 610]], [[242, 568], [300, 552], [360, 572], [398, 622]], [[226, 614], [290, 602], [360, 614], [404, 636]], [[186, 646], [250, 634], [330, 650], [420, 634], [470, 606]], [[330, 440], [318, 480], [290, 510]], [[455, 414], [500, 470], [530, 560]], [[430, 430], [470, 520], [486, 590]]].entries())
      P.line(m(q.map(([x, y]) => [x + w(i) * 0.4, y])), [0, 3.2, 2.4, 0], "#06050f", { clip: BODY });
    for (const [i, q] of [[[338, 428], [392, 416], [440, 408]], [[290, 508], [308, 470], [324, 444]], [[268, 522], [312, 510], [350, 518]], [[246, 566], [300, 550], [342, 556]], [[192, 644], [240, 622], [320, 632]]].entries()) P.line(m(q), [0, 2.6, 0], COAT.edge, { clip: BODY, a1: 0.8 + 0 * i });
  }
  // the lapel, right side
  P.fill([[750, 452, 1], [828, 470, 1], [820, 560], [808, 640], [780, 640], [762, 560]], { clip: BODY, col: "#201d3e", ink: COAT.edge, inkW: 1.8, tex: 0.35 });
  P.fill([[770, 462], [822, 474], [800, 520], [776, 560]], { clip: BODY, col: COAT.dark, a1: 0.6 });

  // the high collar: outside, its turned rim, the cross-over with the button
  const col = [[466, 309, 1], [520, 332], [580, 352], [640, 361], [700, 352], [760, 332], [810, 309, 1], [805, 346], [800, 366], [806, 380], [790, 412], [750, 444], [640, 470], [540, 440], [490, 412], [470, 382], [476, 362], [472, 340]];
  P.fill(col, { col: COAT.base, col2: "#0b0a1a", grad: [640, 370, 640, 450], ink: INK, inkW: 3.2, tex: 0.35, rim: o.rim, rimW: 6, rimDir: [0.95, 0] });
  const C = { clip: col };
  for (const m of [(p) => p, flip]) {
    P.fill(m([[466, 309], [500, 326], [492, 352], [506, 384], [494, 392], [474, 366], [470, 336]]), { ...C, col: COAT.lit, tex: 0.4 });
    P.fill(m([[474, 384], [520, 392], [580, 424], [640, 446], [640, 470], [560, 452], [490, 420]]), { ...C, col: COAT.dark });
    P.line(m([[466, 309], [520, 332], [580, 352], [640, 361]]), [3.4, 5, 5, 4], COAT.edge, { z: 0, a1: 0.95 });
    P.line(m([[466, 312], [520, 336], [580, 356], [640, 365]]), [0, 1.6, 1.6, 1.4], INK, {});
    P.line(m([[474, 366], [510, 384], [560, 402], [610, 412]]), [0, 3, 2.2, 0], "#06050f", C);
    P.line(m([[486, 392], [530, 414], [580, 432]]), [0, 2.4, 0], "#06050f", C);
    P.line(m([[496, 336], [520, 370], [560, 392]]), [0, 2, 0], "#06050f", { ...C, a1: 0.7 });
  }
  P.line([[762, 334], [760, 370], [753, 405], [750, 440]], [3, 4, 3.4, 3], INK, C);
  P.line([[759, 335], [757, 370], [750, 405], [747, 438]], [1.4, 1.8, 1.6, 0], COAT.edge, C);
  const b = (r, dx = 0, dy = 0) => Array.from({ length: 12 }, (_, i) => [739 + dx + r * 0.86 * Math.cos(i / 1.91), 379 + dy + r * Math.sin(i / 1.91)]);
  P.fill(b(13.5), { col: "#6d5120", ink: INK, inkW: 2.4, shade: "#33230d", shadeW: 7, light: [-0.6, -0.8] });
  P.fill(b(9.5), { col: "#a9832f", ink: "#3a2a10", inkW: 1.4, shade: "#5d441a", shadeW: 6, light: [-0.6, -0.8] });
  P.line([[733, 375], [741, 372], [745, 380], [737, 386]], [0, 2.4, 2, 0], "#3a2a10");
  P.fill(b(2.6, -4, -6), { col: "#f4dd9a", soft: 1.4 });
}

// ---- the sign: index fingers together, the rest laced -------------------------------------------------------------------------------
const HAND = [[627, 353], [634, 352], [640, 359], [640.5, 390], [637, 420], [630, 447], [624, 475], [640, 500], [640, 540], [622, 566], [610, 592], [596, 626], [580, 646], [558, 660], [522, 677, 1], [506, 664], [497, 640], [494, 616], [498, 599, 1], [514, 588], [530, 562], [546, 535], [560, 508], [564, 492], [583, 478], [598, 446], [608, 416], [617, 390], [622, 368]];
const ARM = [[498, 598], [470, 609], [457, 632], [451, 665], [458, 690], [465, 712, 1], [500, 692], [523, 676], [512, 640]];
const FINGERS = [
  [[646, 458, 1], [662, 472], [690, 487], [704, 506], [717, 520], [717, 530], [706, 532], [694, 524], [684, 507], [662, 500], [646, 490, 1], [628, 497], [612, 505], [600, 517], [585, 524], [574, 521], [571, 513], [585, 500], [600, 483], [620, 473]],
  [[648, 495, 1], [668, 507], [688, 516], [700, 532], [713, 543], [712, 552], [698, 555], [686, 547], [677, 538], [650, 528, 1], [632, 537], [618, 549], [602, 560], [587, 559], [583, 551], [594, 538], [606, 520], [626, 508]],
];
const THUMB = [[640, 538], [664, 538], [679, 551], [671, 561], [652, 559], [645, 568], [648, 588], [643, 601], [635, 604], [628, 594], [620, 576], [621, 556], [630, 543]];
// a finger still on its way: splayed up and out at lock 0, folded across toward the other hand at lock 1
function openFinger(P, m, i, lock) {
  const a = mix(-1.95 - 0.27 * i, 0.12 + 0.1 * i, lock), L = 118 - 12 * i, b = a + mix(0.12, 0.6, lock), x = 556 - 17 * i, y = 520 + 37 * i;
  const mid = [x + L * 0.56 * Math.cos(a), y + L * 0.56 * Math.sin(a)], tip = [mid[0] + L * 0.44 * Math.cos(b), mid[1] + L * 0.44 * Math.sin(b)], q = m([[x, y], mid, tip]);
  P.line(q, [33, 29, 21], INK); P.line(q, [28, 24, 16], SKIN.lit);
  P.line(m([mid, tip]), [6, 4], SKIN.dark, { a1: 0.6 });
  P.line(m([[mix(mid[0], tip[0], 0.62), mix(mid[1], tip[1], 0.62)], tip]), [7, 6], "#e2c4b4");
}
export function hands(P, o = {}) {
  const { apart = 0, lock = 1 } = o; // the two hands before they meet, and before the fingers lace
  const laced = apart <= 1 && lock >= 1;
  const s = { ink: INK, inkW: 2.4, inkV: 0.6, tex: 0.2 };
  for (const side of [-1, 1]) P.with((x, y) => [x + side * apart, y + apart * 0.5], () => {
    const m = side < 0 ? (p) => p : flip, arm = m(ARM), hand = m(HAND);
    if (!laced) for (const i of [2, 1, 0]) openFinger(P, m, i, lock);
    P.fill(arm, { ...s, col: SKIN.base, shade: SKIN.dark, shadeW: 26, light: [0, -1] });
    P.fill(m([[474, 604], [497, 594], [492, 622], [500, 652], [524, 678], [500, 692], [480, 668], [469, 640], [468, 620]]), { ...s, col: "#1c1b22", col2: "#3a3a46", grad: [484, 650, 480, 622], hard: 0.6, jag: 6 });
    P.fill(hand, { ...s, col: SKIN.lit });
    const H = { clip: hand };
    P.fill(m([[640, 380], [634, 412], [620, 446], [606, 474], [590, 492], [604, 520], [596, 556], [578, 590], [556, 618], [528, 634], [495, 642], [504, 700], [660, 700], [660, 380]]), { ...H, col: SKIN.dark, tex: 0.25 });
    P.fill(m([[640, 440], [632, 470], [620, 520], [614, 560], [596, 610], [580, 640], [600, 660], [660, 640], [660, 440]]), { ...H, col: SKIN.deep, a1: 0.85 });
    P.line(m([[620, 560], [608, 594], [592, 632], [582, 648]]), [0, 3, 2.4, 0], INK, H);
    for (const q of [[[570, 500], [552, 540], [530, 576]], [[582, 512], [560, 552], [534, 588]], [[592, 548], [560, 580], [526, 606]], [[508, 592], [516, 604], [512, 622], [524, 646], [544, 656]], [[498, 610], [506, 598]], [[560, 510], [572, 494], [590, 484]]]) P.line(m(q), [0, 1.6, 1.4, 0], INK, { ...H, a1: 0.75 });
    for (const [x, y] of [[606, 434], [619, 400]]) for (const k of [0, 1, 2]) P.line(m([[x - 5, y + k * 4], [x + 1, y - 2 + k * 4.4]]), [0, 1.4, 0], INK, { ...H, a1: 0.8 });
    P.fill(m([[626.5, 354], [631, 355], [632, 364], [629, 376], [624.5, 380], [622, 376], [624, 364]]), { col: "#e2c4b4", ink: INK, inkW: 1.5, inkV: 0.2, clip: hand });
    P.line(m([[640, 358], [640.2, 400], [634, 436]]), [2, 2.6, 0], INK);
  });
  if (!laced) return;
  P.fill(THUMB, { ...s, col: SKIN.dark, shade: SKIN.deep, shadeW: 14, light: [-0.6, -0.7] });
  P.line([[640, 548], [647, 556], [650, 562]], [0, 2, 0], INK); P.line([[631, 577], [642, 575], [648, 568]], [0, 1.6, 0], INK);
  FINGERS.forEach((f, i) => {
    P.fill(f.map(([x, y]) => [x, y + 9]), { col: "#241317", a1: 0.55, soft: 5 });
    P.fill(f, { ...s, col: SKIN.lit });
    const y = i * 37;
    P.fill([[560, 540 + y], [585, 512 + y], [606, 503 + y], [648, 481 + y, 1], [690, 505 + y], [712, 528 + y], [730, 545 + y], [648, 560 + y]], { clip: f, col: SKIN.dark });
    for (const k of [0, 1, 2]) P.line([[641 + k * 5, 463 + y + k], [643 + k * 4, 474 + y]], [0, 1.7, 0], INK, { clip: f, a1: 0.75 });
    P.line([[596, 488 + y], [602, 494 + y]], [0, 1.5, 0], INK, { clip: f, a1: 0.7 }); P.line([[691, 494 + y], [687, 501 + y]], [0, 1.5, 0], INK, { clip: f, a1: 0.7 });
  });
  const nail = { col: "#e2c4b4", ink: INK, inkW: 1.5, inkV: 0.2 };
  P.fill([[573, 514], [585, 502], [591, 502], [590, 509], [580, 517], [574, 518]], nail); P.fill([[585, 551], [596, 538], [601, 539], [600, 546], [592, 555], [586, 556]], nail);
  P.fill([[697, 536], [702, 534], [712, 545], [710, 550], [703, 547]], nail);
}
// the same figure from behind: the crown of spikes closed over the back of the head, the collar, the seam of the coat
export function back(P, o = {}) {
  const { t = 0, wind = 1, rim = "#ff5a50" } = o, sway = swayer(t, wind);
  P.fill(BODY, { col: "#121124", col2: "#06050e", grad: [640, 420, 640, 700], ink: INK, inkW: 5, tex: 0.4, rim, rimW: 14, rimDir: [0.35, -0.94] });
  for (const side of [-1, 1]) P.fill(BODY, { col: "#121124", a1: 0, rim, rimW: 9, rimDir: [side, -0.2] });
  for (const m of [(p) => p, flip]) {
    flap(P, m([[300, 478], [330, 440, 1], [420, 412], [520, 392], [470, 430], [390, 468], [320, 520]]), "#2b2546", { tex: 0.4 });
    flap(P, m([[210, 640, 1], [280, 560], [360, 540], [300, 580], [250, 650], [190, 700]]), "#211d3a", { tex: 0.4 });
    for (const q of [[[330, 450], [400, 520], [430, 640]], [[262, 540], [340, 590], [380, 690]], [[420, 420], [500, 470], [560, 580]]]) P.line(m(q), [0, 6, 4, 0], "#030208", { clip: BODY });
  }
  P.line([[640, 410], [646, 520], [636, 640], [642, 760]], [4, 6, 6, 4], "#030208", { clip: BODY });
  // the seal under it: grey fur at the nape, whiskers past the cheeks
  P.fill([[512, 236], [500, 300], [520, 352], [580, 372], [640, 378], [700, 372], [760, 352], [780, 300], [768, 236]], { col: "#7d797c", col2: "#4a464c", grad: [640, 280, 640, 370], ink: INK, inkW: 3, tex: 0.5, rim, rimW: 6, rimDir: [0.9, -0.2] });
  for (let i = 0; i < 80; i++) {
    const x = mix(518, 762, hash(i + 40)), y = 262 + 100 * hash(i + 90), d = (x - 640) * 0.06;
    P.line([[x, y], [x + d * 0.6, y + 9], [x + d, y + 17]], [0, 2.4, 0], i % 3 ? "#36323a" : "#b9b2b4", { a1: 0.8 });
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const y = 268 + 17 * i, q = [[640 + s * 126, y], [640 + s * 178, y - 6 + 5 * i], [640 + s * (222 - 8 * i), y + 6 + 11 * i]];
    P.line(q, [4.5, 2.6, 0], INK); P.line(q, [2.6, 1.6, 0], "#f1e6e2");
  }
  hair(P, { t, wind, rim });
  P.fill([[520, 252], [506, 180], [528, 110], [590, 72], [690, 72], [752, 110], [774, 180], [760, 252], [640, 278]], { col: HAIR.dark, col2: HAIR.deep, grad: [640, 110, 640, 270], tex: 0.4 });
  // the whorl: long locks thrown down and out from the crown, the upper ones over the lower
  [[176, 58, 11, [HAIR.deep, HAIR.dark, HAIR.deep]], [132, 52, 9, [HAIR.dark, HAIR.mid, HAIR.deep]], [82, 44, 7, [HAIR.mid, HAIR.lit, HAIR.dark]]].forEach(([R, w, n, pal], ring) => {
    for (let j = 0; j < n; j++) {
      const k = hash(ring * 31 + j), a = mix(-2.25, 2.25, j / (n - 1)) + (k - 0.5) * 0.3, L = R * (0.82 + 0.42 * hash(ring * 7 + j + 3)), sw = sway(ring * 20 + j, 0.9);
      lock(P, [640 + Math.sin(a) * 16, 134 + Math.cos(a) * 12], [640 + Math.sin(a) * L * 1.02 + sw[0], 134 + Math.cos(a) * L + sw[1]], w * (0.8 + 0.4 * k), pal, { bend: -0.22 * Math.sign(a) * (0.4 + k), g0: 0.15, g1: 0.85, ink: 2.4, hi: ring === 2 && j % 2 === 0, rim: ring === 0 && a > 0.2 ? rim : undefined, rimDir: [0.8, -0.3] });
    }
  });
  const col = [[466, 318, 1], [520, 340], [640, 356], [760, 340], [810, 318, 1], [804, 372], [812, 396], [750, 428], [640, 440], [530, 428], [468, 396], [478, 372]];
  P.fill(col, { col: "#1c1a34", col2: "#090818", grad: [640, 330, 640, 440], ink: INK, inkW: 4.5, tex: 0.35, rim, rimW: 7, rimDir: [0.9, -0.4] });
  P.line([[466, 318], [520, 340], [640, 356], [760, 340], [810, 318]], [4, 6, 6, 6, 4], COAT.edge);
}
// the whole figure as flat shapes, for silhouettes
export const SILHOUETTE = [BODY, [[466, 309], [505, 200], ...TIPS.flatMap(([x, y], i) => [[x, y, 1], ...(TIPS[i + 1] ? [[640 + ((x + TIPS[i + 1][0]) / 2 - 640) * 0.8, 200 + ((y + TIPS[i + 1][1]) / 2 - 200) * 0.8]] : [])]), [775, 200], [810, 309], [800, 400], [480, 400]]];
export { turn };

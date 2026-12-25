// Cloak, wolf collar, neck, black lacquer plate in lames with dull bronze edges, and the sword held upright in a gauntleted fist.
// Frame coordinates.
import { hash } from "./seal-head.js";
import { light } from "./armoury-king-look.js";

const INK = "#0d070c";
const RIM = [0.86, 0.33, 0.08];
const PLATE = { base: "#1d1623", lit: "#514260", hi: "#877592", dark: "#0a060e" };
const BRONZE = { glint: "#d2ae74", lit: "#9c7646", mid: "#684b2e", dark: "#32231a" };
const WINE = { base: "#430d1b", lit: "#6e1a26", dark: "#1b050d" };

const drop = (q, dx, dy) => q.map(([x, y, c]) => [x + dx, y + dy, c]);
const hard = (q) => q.map(([x, y]) => [x, y, 1]);
const disc = (x, y, r, n = 10) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + r * Math.sin((i / n) * 6.283)]);

export function cloakBack(P) {
  const q = [[620, 430], [480, 456], [380, 500], [250, 492], [196, 528], [110, 540, 1], [150, 590], [60, 612], [6, 668, 1], [70, 676], [-40, 740], [-40, 800], [1340, 800], [1340, 372, 1], [1262, 396], [1190, 446], [1100, 418], [1010, 432], [910, 414], [830, 432]];
  P.fill(q, { col: WINE.base, col2: WINE.dark, grad: [640, 460, 640, 720], ink: INK, inkW: 4.4, tex: 0.34, rim: RIM, rimW: 6, rimDir: [0.1, -0.99], wob: 1.4 });
  const c = { clip: q };
  for (const f of [[[470, 468], [330, 520], [160, 560], [60, 660], [190, 596], [340, 566]], [[420, 540], [290, 586], [120, 700], [260, 650], [380, 600]], [[1000, 444], [1110, 450], [1240, 420], [1340, 390], [1290, 450], [1180, 484], [1080, 478]]]) P.fill(f, { ...c, col: WINE.lit, tex: 0.3 });
  for (const f of [[[460, 484], [330, 536], [160, 560], [20, 648]], [[440, 520], [300, 600], [190, 660], [80, 760]], [[1040, 450], [1150, 470], [1260, 390]], [[1100, 480], [1220, 500], [1330, 470]]]) P.line(f, [0, 8, 4, 0], INK, c);
}

// ---- the wolf collar: a standing pelt in ragged three-pointed tufts and loose hairs, grey-brown against the face ---------------------
const WOLF = [["#2c1f22", "#66504a", "#a08478"], ["#453336", "#897268", "#bca89a"], ["#5c4a46", "#ab9686", "#dcc8b4"]];
function tuft(P, [x, y], [dx, dy], len, w, [root, tip, hair], k) {
  const at = (u, v, c) => [x + dx * len * u - dy * w * v, y + dy * len * u + dx * w * v + len * 0.18 * u * u, c];
  const q = [at(0, -0.5), at(0.45, -0.46), at(0.86, -0.36, 1), at(0.58, -0.12, 1), at(1.05 + 0.2 * k, 0.02, 1), at(0.62, 0.14, 1), at(0.8, 0.46, 1), at(0.34, 0.46), at(0, 0.5)];
  P.fill(q, { col: root, col2: tip, grad: [x, y, ...at(0.7, 0).slice(0, 2)], hard: 0.6, jag: 14, ink: INK, inkW: 1.5, inkFade: 0.55, tex: 0.4, wob: 1.2 });
  P.line([at(0.3, -0.2), at(0.62, -0.26), at(0.84, -0.34)], [0, 1.8, 0], hair, { wob: 1.4 });
  P.line([at(0.36, 0.08), at(0.74, 0.04), at(1.2 + 0.2 * k, 0.1 + 0.2 * k)], [0, 2.2, 0], k > 0.5 ? hair : INK, { wob: 1.4 });
}
// spine of the pelt from the throat outward and down; the tufts point away from the neck
function pelt(P, spine, seed) {
  P.fill([...spine, [spine[spine.length - 1][0] < 640 ? 540 : 900, 640], [spine[0][0], spine[0][1] + 90]], { col: WOLF[0][0], tex: 0.7, wob: 7 });
  for (let tier = 0; tier < 3; tier++) {
    const n = 30 - tier * 5;
    for (let i = n - 1; i >= 0; i--) {
      const u = ((i + hash(seed + i + tier * 40)) / n) * (spine.length - 1), j = Math.min(spine.length - 2, Math.floor(u)), f = u - j;
      const x = spine[j][0] + (spine[j + 1][0] - spine[j][0]) * f, y = spine[j][1] + (spine[j + 1][1] - spine[j][1]) * f;
      const out = [x - 720, y - 500], l = Math.hypot(...out) || 1, k = hash(seed + i * 3 + tier * 7), k2 = hash(seed + i * 5 + tier);
      const d = [out[0] / l + (k2 - 0.5) * 0.5, out[1] / l + 0.34 + 0.32 * tier], m = Math.hypot(...d), in_ = tier * 26 + 12;
      tuft(P, [x - (out[0] / l) * in_, y - (out[1] / l) * in_ * 0.5 + tier * 16], [d[0] / m, d[1] / m], 26 + 46 * k * k + 8 * (2 - tier), 13 + 14 * k2, WOLF[tier], k);
      // the fire behind catches a few of the outer tips that face the sky
      if (!tier && i % 3 === 0 && d[1] / m < 0.3) { const at = [x + (d[0] / m) * 14, y + (d[1] / m) * 14]; P.line([[at[0] - 10, at[1] - 4], at, [at[0] + (d[0] / m) * (14 + 30 * k * k), at[1] + (d[1] / m) * (14 + 30 * k * k)]], [0, 2.8, 0], RIM, { wob: 1.4 }); }
    }
  }
}
export function collar(P) {
  pelt(P, [[590, 384], [522, 322], [450, 346], [406, 420], [388, 506], [396, 590]], 100);
  pelt(P, [[850, 344], [936, 284], [1026, 314], [1076, 398], [1090, 490], [1082, 590]], 500);
}

// ---- the neck, as wide as the jaw ----------------------------------------------------------------------------------------------------
export const NECK = [[574, 368], [848, 352], [862, 462], [900, 516], [960, 570], [960, 640], [500, 640], [500, 576], [552, 530], [572, 478]];
export function neck(P) {
  P.fill(NECK, { col: "#655e68", ink: INK, inkW: 4, tex: 0.34 });
  const on = { clip: NECK }, side = (q) => q.map(([x, y, c]) => [light.key > 0 ? x : 1424 - x, y, c]), planes = (q) => side(hard(q));
  P.fill(side([[782, 340], [880, 340], [880, 470], [970, 580], [970, 660], [760, 660], [768, 560], [806, 450]]), { ...on, col: "#332533", tex: 0.3 });
  P.fill(planes([[576, 430], [604, 462], [652, 520], [704, 576], [676, 590], [628, 544], [590, 494], [570, 456]]), { ...on, col: "#8b8288", tex: 0.3 });
  P.fill(planes([[842, 430], [808, 470], [776, 522], [730, 580], [758, 592], [798, 544], [832, 494]]), { ...on, col: "#4e3b4c", tex: 0.3 });
  for (const q of [[[582, 452], [634, 514], [700, 590]], [[614, 458], [662, 508], [712, 572]], [[838, 440], [796, 504], [736, 588]]]) P.line(q, [0, 5, 3, 0], INK, on);
  for (let i = 0; i < 90; i++) {
    const x = 556 + 320 * hash(i + 3), y = 470 + 90 * hash(i + 11), d = (x - 712) * 0.08;
    P.line([[x, y], [x + d * 0.5, y + 8], [x + d, y + 16]], [0, 2, 0], i % 4 === 0 && x < 690 ? "#cbbfbc" : "#1d101c", { ...on, a1: 0.8 });
  }
}

// ---- plate: a lame is a black shell with one lit plane and one core shadow, throwing black on what it overlaps, its lower edge thick --
function plate(P, q, { lit, hi, core, edge, rim = true, lip = 1 } = {}) {
  if (light.key < 0) {
    const xs = q.map((p) => p[0]), m = Math.min(...xs) + Math.max(...xs), turned = (a) => a?.map(([x, y, c]) => [m - x, y, c]);
    [lit, hi, core] = [turned(lit), turned(hi), turned(core)];
  }
  P.fill(drop(q, 5 * light.key, 13), { col: "#030205", a1: 0.82 });
  P.fill(q, { col: PLATE.base, ink: INK, inkW: 4.6, inkV: 0.9, tex: 0.36, rim: rim ? RIM : undefined, rimW: 4.6, rimDir: [0.1, -0.99] });
  const on = { clip: q, tex: 0.36 };
  if (lit) P.fill(hard(lit), { ...on, col: PLATE.lit });
  if (hi) P.fill(hard(hi), { ...on, col: PLATE.hi });
  if (core) P.fill(hard(core), { ...on, col: PLATE.dark });
  if (!edge) return;
  const w = (a) => a.map((v) => v * lip);
  P.line(drop(edge, 0, -7 * lip), w([3, 13, 14, 13, 3]), INK, { clip: q });
  P.line(drop(edge, 0, -7 * lip), w([1, 8, 9, 8, 1]), BRONZE.dark, { clip: q });
  P.line(drop(edge, 0, -9.5 * lip), w([0, 3.6, 4.4, 2, 0]), BRONZE.mid, { clip: q });
  if (lip === 1) P.line(drop(edge.slice(0, 3), 0, -11), [0, 2.4, 0], BRONZE.lit, { clip: q });
}
// nicks and scratches inside a box [x, y, w, h]: a dark cut with a thin bright wall
function scratches(P, clip, seed, n, [x, y, w, h]) {
  for (let i = 0; i < n; i++) {
    const X = x + w * hash(seed + i), Y = y + h * hash(seed + i + 31), a = -0.5 + 1.2 * hash(seed + i + 61) - (i % 4 === 0 ? 1.2 : 0), L = 6 + 34 * hash(seed + i + 91) ** 2;
    const q = [[X, Y], [X + Math.cos(a) * L, Y + Math.sin(a) * L]];
    P.line(q, [0, 2.8, 0], "#05030a", { clip, wob: 0.3 });
    P.line(drop(q, 0.6, 2.2), [0, 1.2, 0], i % 3 ? "#8e7e9c" : "#b9a9b8", { clip, wob: 0.3, a1: 0.85 });
  }
}
function notch(P, x, y, w, h, clip) {
  const s = Math.sign(h);
  P.fill([[x - w, y - 8 * s, 1], [x - w * 0.1, y + h, 1], [x + w * 0.2, y + h * 0.45, 1], [x + w * 0.8, y - 8 * s, 1]], { clip, col: "#07030a", wob: 0.4 });
  P.line([[x - w * 0.82, y + 1], [x - w * 0.1, y + h - s], [x + w * 0.22, y + h * 0.45]], [0, 2.6, 0], "#a797b0", { clip });
}
function gouge(P, q, w, clip) {
  P.line(q, [0, w, w * 0.6, 0], "#040207", { clip, wob: 0.6 });
  P.line(drop(q, 1, w * 0.5), [0, w * 0.26, w * 0.18, 0], "#8c7a9e", { clip, wob: 0.6 });
}
const rivet = (P, x, y, r) => {
  P.fill(disc(x + 2, y + 3.5, r + 1.6), { col: "#030205", a1: 0.75 });
  P.fill(disc(x, y, r), { col: BRONZE.mid, ink: INK, inkW: 2.2, shade: BRONZE.dark, shadeW: r, light: [-0.6 * light.key, -0.8], tex: 0.3 });
  P.fill(disc(x - r * 0.3 * light.key, y - r * 0.34, r * 0.26), { col: BRONZE.glint });
};

// a shoulder: lames arched one under another round the arm, then the domed cap with its raised comb
function lames(P, arch, steps, seed) {
  const mx = (arch[0][0] + arch[arch.length - 1][0]) / 2;
  const row = (k, dy) => arch.map(([x, y], i) => [x + (x - mx) * k * 0.035, y + dy, i === 0 || i === arch.length - 1 ? 1 : 0]);
  for (let k = steps.length - 2; k >= 0; k--) {
    const step = steps[k + 1] - steps[k], top = row(k, steps[k] - 14), low = row(k, steps[k + 1]), q = [...top, ...[...low].reverse()];
    plate(P, q, { lit: [top[0], top[1], top[2], [low[2][0] - 30, low[2][1] - 14], low[1], low[0]], hi: k ? undefined : [[top[0][0] + 16, top[0][1] + 16], [top[1][0], top[1][1] + 18], [top[2][0] - 40, top[2][1] + 22], [top[1][0], top[1][1] + 30]], core: [top[4], top[5], low[5], low[4], [low[3][0] + 40, low[3][1] - 8]], edge: k % 2 ? undefined : low, lip: 0.55 });
    if (k % 2) P.line(drop(low, 0, -5), [0, 3, 3.4, 3, 0], PLATE.hi, { clip: q });
    scratches(P, q, seed + k * 40, 7, [arch[1][0], arch[2][1] + steps[k], arch[4][0] - arch[1][0], step]);
  }
}
function bigShoulder(P) {
  const arch = [[868, 586], [938, 536], [1042, 510], [1156, 512], [1256, 546], [1344, 612]];
  lames(P, arch, [0, 44, 106, 176], 700);
  const cap = [[858, 596, 1], [874, 502], [922, 438], [1012, 394], [1124, 384], [1230, 416], [1304, 480], [1354, 620, 1], [1256, 546], [1156, 512], [1042, 510], [938, 536]];
  plate(P, cap, { lit: [[858, 596], [874, 502], [922, 438], [1012, 394], [1124, 384], [1190, 402], [1098, 418], [1008, 440], [944, 484], [920, 548]], hi: [[882, 506], [930, 446], [1004, 408], [1062, 400], [968, 448], [914, 512]], core: [[1150, 438], [1234, 424], [1306, 482], [1356, 622], [1256, 548], [1262, 506], [1210, 462]], edge: arch });
  const on = { clip: cap };
  const comb = [[896, 516], [974, 448], [1080, 424], [1196, 440], [1292, 508]];
  P.line(drop(comb, 3, 13), [0, 20, 22, 17, 0], "#040207", on);
  P.line(comb, [2, 18, 20, 16, 2], INK, on);
  P.line(drop(comb, 0, -1), [0, 11, 12, 9, 0], PLATE.lit, on);
  P.line(drop(comb, 0, -5.5), [0, 3.4, 4, 1.4, 0], "#b3a2bd", on);
  gouge(P, [[946, 500], [988, 486], [1010, 488], [1062, 462]], 12, cap);
  gouge(P, [[1008, 504], [1044, 490], [1072, 490]], 6, cap);
  gouge(P, [[1172, 458], [1196, 488], [1236, 508]], 8, cap);
  scratches(P, cap, 900, 22, [890, 404, 370, 110]);
  for (const [x, y, r] of [[908, 532, 7.4], [962, 508, 5.2], [1124, 492, 8.2], [1276, 530, 5.6]]) rivet(P, x, y, r);
  for (const [x, y, r] of [[914, 610, 6.4], [944, 598, 4.4], [1242, 610, 7.2]]) rivet(P, x, y, r);
  notch(P, 990, 517, 9, -13, cap);
  notch(P, 1182, 521, 7, -10, cap);
  notch(P, 1066, 386, 17, 24, cap);
}

export function body(P) {
  // breastplate with a keel, over two plackart lames
  const chest = [[520, 560], [618, 598], [714, 614], [822, 594], [902, 540], [954, 640], [932, 800], [506, 800], [484, 652]];
  plate(P, chest, { lit: [[520, 560], [618, 600], [712, 616], [702, 706], [640, 690], [560, 660], [498, 640]], hi: [[548, 590], [608, 616], [588, 636], [540, 640], [520, 620]], core: [[822, 594], [902, 540], [954, 640], [932, 800], [800, 800], [852, 690]] });
  const C = { clip: chest };
  P.line([[715, 608], [708, 690], [704, 800]], [9, 11, 11], INK, C);
  P.line([[721, 612], [714, 690], [710, 800]], [2, 4, 3], PLATE.hi, C);
  P.line([[506, 650], [590, 668], [700, 712]], [0, 4, 0], PLATE.hi, C);
  scratches(P, chest, 300, 26, [520, 596, 390, 110]);
  gouge(P, [[552, 634], [600, 650], [640, 670], [688, 678], [746, 702]], 11, chest);
  gouge(P, [[770, 636], [796, 660], [812, 690]], 7, chest);
  plate(P, [[482, 672, 1], [590, 694], [712, 722], [830, 694], [950, 660, 1], [950, 720], [830, 748], [712, 772], [590, 746], [484, 726, 1]], { lit: [[482, 672], [590, 694], [704, 720], [702, 748], [590, 722], [484, 700]], edge: [[486, 724], [590, 744], [712, 768], [830, 744], [948, 718]], lip: 0.6 });
  for (const [x, y, r] of [[514, 696, 6.6], [588, 714, 4.6], [838, 716, 7.4], [920, 694, 5]]) rivet(P, x, y, r);
  // the far shoulder
  const arch = [[300, 626], [354, 588], [436, 572], [516, 582], [580, 608], [636, 664]];
  lames(P, arch, [0, 38, 92, 148], 400);
  const f1 = [[292, 636, 1], [318, 566], [380, 516], [462, 500], [542, 520], [604, 572], [646, 672, 1], [580, 608], [516, 582], [436, 572], [354, 588]];
  plate(P, f1, { lit: [[292, 636], [318, 566], [380, 516], [462, 500], [512, 512], [440, 520], [384, 546], [350, 592]], hi: [[330, 570], [386, 524], [430, 516], [376, 552], [328, 610]], core: [[540, 518], [604, 570], [650, 674], [584, 608], [568, 562]], edge: arch });
  scratches(P, f1, 500, 9, [340, 515, 220, 60]);
  for (const [x, y, r] of [[368, 570, 6], [566, 582, 7.2]]) rivet(P, x, y, r);
  // the gorget: two standing lames
  const low = [[536, 516, 1], [620, 544], [712, 572], [802, 542], [920, 490, 1], [944, 538], [812, 600], [714, 640, 1], [616, 600], [518, 552, 1]];
  plate(P, low, { lit: [[520, 544], [618, 576], [708, 610], [704, 632], [616, 598], [518, 556]], core: [[802, 556], [920, 496], [946, 540], [814, 604]], edge: [[520, 552], [616, 596], [714, 634], [810, 596], [942, 538]] });
  const top = [[546, 468, 1], [622, 508], [712, 540, 1], [800, 508], [906, 448, 1], [934, 506], [806, 564], [713, 600, 1], [620, 564], [528, 520, 1]];
  plate(P, top, { lit: [[546, 468], [622, 508], [712, 540], [711, 594], [620, 558], [532, 518]], hi: [[558, 486], [612, 518], [606, 538], [552, 502]], core: [[808, 518], [906, 448], [936, 506], [808, 566]], edge: [[532, 520], [620, 562], [713, 596], [806, 562], [932, 506]] });
  P.line([[712, 540], [713, 602]], [7, 7], INK, { clip: top });
  P.line([[544, 471], [622, 511], [712, 544]], [2, 10, 7], INK);
  P.line([[544, 470], [622, 510], [712, 543]], [1, 5, 3], BRONZE.mid);
  P.line([[548, 468], [622, 507], [700, 537]], [0, 1.8, 0], BRONZE.lit);
  P.line([[718, 542], [800, 510], [904, 452]], [7, 6, 1.5], INK);
  P.line([[718, 541], [800, 509], [904, 451]], [3, 3, 1], BRONZE.dark);
  scratches(P, top, 600, 8, [560, 496, 140, 60]);
  notch(P, 640, 522, 9, 14, top);
  rivet(P, 558, 510, 6.6);
  rivet(P, 664, 560, 4.8);
  rivet(P, 852, 526, 5.4);
  bigShoulder(P);
}

// ---- the sword, held upright beside the face; u runs up the blade from the guard, v across it ----------------------------------------
const G = [322, 408], U = [-0.19, -0.982];
const at = (u, v, c) => [G[0] + u * U[0] - v * U[1], G[1] + u * U[1] + v * U[0], c];
const path = (q) => q.map(([u, v, c]) => at(u, v, c));

function blade(P) {
  const q = path([[30, -27, 1], [260, -24], [470, -21], [640, -2, 1], [470, 20], [260, 23], [30, 27, 1]]);
  P.fill(drop(q, 8, 8), { col: "#040207", a1: 0.5 });
  P.fill(q, { col: "#282232", ink: INK, inkW: 5, inkV: 0.6, tex: 0.16, wob: 0 });
  const on = { clip: q, wob: 0 };
  P.fill(path([[20, -34], [660, -30], [640, -1], [20, -1]].map(([u, v]) => [u, v * light.key])), { ...on, col: "#9992ad", col2: "#565069", grad: [...at(70, -12), ...at(520, -12)], tex: 0.2 });
  P.line(path([[50, 1], [460, 1]]), [8, 3], "#120c1a", on);
  P.line(path([[56, 5], [430, 4]]), [1.8, 0.6], "#8a82a2", on);
  P.line(path([[36, -22], [260, -19.5], [520, -15]]), [2.4, 2.8, 0.6], "#d9d5e6", on);
  P.line(path([[36, 23], [300, 19], [560, 9]]), [3, 2.4, 0.4], "#8c3a1e", on);
  for (const [u, v] of [[190, -25], [244, -24], [404, 22]]) P.fill(path([[u - 9, v * 1.3, 1], [u, v * 0.62, 1], [u + 5, v * 1.3, 1]]), { col: INK, wob: 0 });
  for (const [u, v] of [[120, -10], [320, 8], [368, -8]]) P.line(path([[u, v], [u + 26, v + 7]]), [0, 1.8, 0], "#171020", on);
}

function grip(P) {
  const q = path([[10, -19, 1], [-214, -17, 1], [-214, 17, 1], [10, 19, 1]]);
  P.fill(q, { col: "#3d151c", ink: INK, inkW: 4.6, tex: 0.3, shade: "#1a070c", shadeW: 17, light: [-0.9, -0.4] });
  for (let u = -206; u < 8; u += 15) {
    P.line(path([[u, -21], [u + 12, 21]]), [3.4, 3.4], INK, { clip: q });
    P.line(path([[u + 6, -17], [u + 12, 4]]), [0, 2.4, 0], "#8e4c46", { clip: q });
  }
  const [x, y] = at(-236, 0);
  P.fill(disc(x, y, 29, 8), { col: BRONZE.mid, ink: INK, inkW: 4.4, shade: BRONZE.dark, shadeW: 22, light: [-0.6, -0.8], step: 40, tex: 0.3 });
  P.fill(disc(x - 5, y - 6, 13, 8), { col: BRONZE.lit, ink: INK, inkW: 2.2 });
  P.line([[x - 16, y + 10], [x - 6, y + 16], [x + 8, y + 15]], [0, 2.4, 0], BRONZE.glint);
  P.line(path([[-214, -20], [-214, 20]]), [8, 8], INK);
  P.line(path([[-214, -18], [-214, 18]]), [3.6, 3.6], BRONZE.lit);
}

function guard(P) {
  const q = path([[52, -100, 1], [40, -104], [26, -70], [8, -30], [6, 0], [8, 30], [26, 70], [40, 104], [52, 100, 1], [46, 68], [38, 28], [44, 0, 1], [38, -28], [46, -68]]);
  P.fill(drop(q, 4, 11), { col: "#040207", a1: 0.7 });
  P.fill(q, { col: BRONZE.mid, ink: INK, inkW: 4.6, tex: 0.34 });
  const on = { clip: q };
  P.fill(path([[2, -110], [24, -68], [12, -30], [12, 30], [24, 68], [44, 110], [-10, 110], [-10, -110]]), { ...on, col: BRONZE.dark });
  P.line(path([[44, -96], [40, -66], [31, -30], [36, -4]]), [0, 4, 3.4, 0], BRONZE.glint, on);
  P.line(path([[36, 8], [32, 36], [42, 72], [46, 96]]), [0, 3, 3, 0], BRONZE.lit, on);
  P.fill(path([[2, 0, 1], [26, -18, 1], [50, 0, 1], [26, 18, 1]]), { col: PLATE.base, ink: INK, inkW: 2.6 });
  P.fill(path([[8, -1, 1], [26, -13, 1], [26, -1, 1]]), { col: PLATE.hi });
}

// ---- the fist: a dark gauntlet, four jointed fingers wrapped round the grip and the thumb over the first -------------------------------
// (a, b): across the grip, and down it from the guard
const SKIN = { hi: "#c9b2aa", lit: "#8c7276", base: "#664f58", dark: "#41303a", deep: "#1a0e14" };
const H = (a, b, c) => at(-b, a, c);
const hp = (q) => q.map(([a, b, c]) => H(a, b, c));
const flesh = (P, q, o = {}) => {
  P.fill(hp(q), { col: SKIN.base, ink: INK, inkW: 3.6, inkV: 1.1, tex: 0.3, wob: 0.4, rim: RIM, rimW: 2.6, rimDir: [-0.5 * light.key, -0.87], ...o });
  const F = { clip: hp(q), wob: 0.3, tex: 0.3 };
  return { plane: (pts, col, a1 = 1) => P.fill(hp(pts), { ...F, col, a1 }), crease: (pts, w = 2, col = SKIN.deep) => P.line(hp(pts), [0, w, 0], col, F) };
};
const cast = (P, q, dx = 3, dy = 8, a1 = 0.7) => P.fill(drop(hp(q), dx, dy), { col: "#06030a", a1 });
// a finger: from its knuckle, across the front of the grip, to the middle joint; then the curl going away round the far side
function finger(P, { top, mid, bot, j, w }) {
  const h = bot - top, m = (top + bot) / 2;
  const curl = [[j - 10, m - 2], [j + 3, m + 1], [j + 6, m + h * 0.42], [j - 1, m + h * 0.72], [j - 13, m + h * 0.66], [j - 15, m + h * 0.3]];
  const c = flesh(P, curl, { col: SKIN.dark, inkW: 3 });
  c.plane([[j - 20, m + h * 0.3], [j + 10, m + h * 0.4], [j + 8, m + h], [j - 20, m + h]], SKIN.deep, 0.8);
  const q = [[-31 - w, m - h * 0.2], [-30, top + 1], [-18, top - 2], [-6, top + 2], [j * 0.6, top + 3 + mid], [j - 4, top + 3 + mid], [j + 7, m - h * 0.12 + mid], [j + 8, m + h * 0.2 + mid], [j - 1, bot + mid], [j * 0.4, bot - 1 + mid], [-12, bot - 2], [-28, bot], [-30 - w * 1.1, m + h * 0.24]];
  cast(P, q);
  const f = flesh(P, q);
  f.plane([[-40, top - 4], [j + 12, top - 2 + mid], [j - 2, top + h * 0.3 + mid], [j * 0.3, top + h * 0.33], [-16, top + h * 0.24], [-27, top + h * 0.44], [-40, top + h * 0.5]], SKIN.lit);
  f.plane([[-44, bot - h * 0.34], [-22, bot - h * 0.42], [-4, bot - h * 0.3], [j * 0.7, bot - h * 0.36 + mid], [j + 12, top + h * 0.34 + mid], [j + 16, bot + 10], [-44, bot + 10]], SKIN.dark);
  f.plane([[j - 2, m + mid], [j + 14, m - 6 + mid], [j + 14, bot + 8], [j - 8, bot + 8]], SKIN.deep, 0.5);
  // the knuckle's lit crown, its creases, and the fold at the middle joint
  f.plane([[-30 - w * 0.6, m - h * 0.18], [-25, top + 2.5], [-15, top + 2], [-20, top + h * 0.26], [-27, m - h * 0.04]], SKIN.hi);
  f.crease([[-14, top + 2], [-10, m - 2], [-14, bot - h * 0.24]], 2.6);
  f.crease([[-8, top + h * 0.22], [-5, m - 3], [-8, m + 4]], 1.5);
  f.crease([[j - 9, top + 4 + mid], [j - 4, m + mid], [j - 9, bot - 5 + mid]], 2.4, INK);
  f.crease([[j - 4, top + 7 + mid], [j - 1, m - 1 + mid], [j - 4, m + 6 + mid]], 1.4, INK);
  P.line(hp([[0, top + h * 0.16 + mid * 0.5], [j * 0.45, top + h * 0.2 + mid], [j - 11, top + h * 0.24 + mid]]), [0, 2.6, 0], SKIN.hi, { wob: 0.3 });
  // the joint between two lames, and a bronze boss on the knuckle
  P.line(hp([[-2, top + 2], [3, m], [-2, bot + mid - 3]]), [1, 6, 1], INK, { wob: 0.2 });
  P.line(hp([[-29, top + 4], [-24, m], [-29, bot - 4]]), [1.4, 5, 1.4], BRONZE.mid, { wob: 0.2 });
  rivet(P, ...H(-17, m - 2, 0), 3.8);
}
const FINGERS = [
  { top: 46, bot: 77, j: 30, mid: 2, w: 9 },
  { top: 77, bot: 111, j: 38, mid: 3, w: 12 },
  { top: 111, bot: 142, j: 33, mid: 5, w: 9 },
  { top: 142, bot: 166, j: 22, mid: 7, w: 5 },
];

// the back of the hand and the heel, behind the grip
function palm(P) {
  const q = [[-22, 30], [-46, 38], [-70, 62], [-86, 100], [-94, 142], [-88, 176], [-60, 190], [-34, 178], [-24, 160], [-24, 60]];
  cast(P, q, 6, 10, 0.6);
  const f = flesh(P, q, { inkW: 4.2, rim: RIM, rimW: 3.6, rimDir: [-0.7, -0.7] });
  f.plane([[-24, 26], [-48, 36], [-72, 60], [-88, 100], [-92, 128], [-78, 110], [-66, 80], [-48, 58], [-26, 48]], SKIN.lit);
  f.plane([[-100, 148], [-74, 150], [-54, 166], [-30, 160], [-20, 190], [-100, 200]], SKIN.dark);
  for (const [b, k] of [[72, 0], [104, 1], [134, 2]]) f.crease([[-34, b], [-54, b + 24 - 3 * k], [-70, 160 + k * 6]], 2.4);
}

function thumb(P) {
  const q = [[-44, 120], [-66, 108], [-70, 80], [-62, 50], [-48, 28], [-32, 16], [-14, 17], [6, 25], [23, 33], [33, 43], [33, 53], [24, 59], [8, 55], [-10, 46], [-22, 48], [-30, 62], [-32, 90], [-36, 110]];
  cast(P, q, 3, 11, 0.75);
  const f = flesh(P, q, { inkW: 4 });
  f.plane([[-72, 110], [-72, 70], [-60, 40], [-34, 14], [-10, 15], [24, 32], [36, 46], [20, 40], [-6, 28], [-28, 28], [-46, 46], [-56, 72], [-56, 104]], SKIN.lit);
  f.plane([[-44, 126], [-42, 92], [-36, 62], [-24, 42], [-6, 39], [12, 49], [36, 50], [34, 66], [6, 66], [-18, 54], [-22, 70], [-24, 120]], SKIN.dark);
  f.plane([[-52, 38], [-40, 24], [-28, 20], [-34, 30], [-44, 42]], SKIN.hi);
  f.crease([[-44, 25], [-32, 33], [-29, 46]], 2.8, INK);
  f.crease([[-36, 22], [-25, 30], [-22, 40]], 1.6, INK);
  f.crease([[-62, 92], [-48, 72], [-36, 58]], 2.2);
  P.line(hp([[13, 35], [21, 38], [28, 45]]), [0, 3, 0], SKIN.hi, { wob: 0 });
}

function fist(P) {
  for (const f of FINGERS) finger(P, f);
}

// the vambrace from the elbow, low at the left, to a flared cuff that swallows the wrist
function arm(P) {
  const w = H(-64, 172), d = [-0.78, 0.626], p = [0.626, 0.78];
  const f = (s, t, c) => [w[0] + d[0] * s + p[0] * t, w[1] + d[1] * s + p[1] * t, c];
  const F = (q) => q.map(([s, t, c]) => f(s, t, c));
  const vam = F([[46, -50, 1], [140, -68], [250, -86], [370, -86, 1], [370, 94, 1], [250, 90], [140, 68], [46, 50, 1]]);
  // thrown onto the chest, so that the arm stands off it
  P.fill(drop(vam, 26, 30), { col: "#030205", a1: 0.72 });
  plate(P, vam, { lit: F([[46, -50], [140, -68], [250, -86], [370, -86], [370, -46], [220, -40], [70, -22]]), hi: F([[80, -52], [150, -64], [240, -78], [190, -60], [100, -42]]), core: F([[46, 18], [150, 28], [370, 44], [370, 96], [46, 56]]) });
  for (const s of [118, 196]) {
    P.line(F([[s, -84], [s + 16, 0], [s, 88]]), [18, 20, 18], INK, { clip: vam });
    P.line(F([[s, -84], [s + 16, 0], [s, 88]]), [10, 12, 10], BRONZE.mid, { clip: vam });
    P.line(F([[s - 4, -84], [s + 12, 0], [s - 4, 88]]), [1, 3.6, 0], BRONZE.glint, { clip: vam });
    rivet(P, ...f(s + 13, -20 - (s % 5) * 4), 5.4 + (s % 3));
  }
  P.line(F([[60, -20], [180, -24], [370, -34]]), [5, 6, 6], INK, { clip: vam });
  P.line(F([[60, -25], [180, -30], [370, -40]]), [1.4, 2.6, 2], PLATE.hi, { clip: vam });
  gouge(P, F([[64, 0], [96, -14], [110, -12]]), 8, vam);
  scratches(P, vam, 1000, 10, [f(160, 0)[0] - 60, f(160, 0)[1] - 50, 130, 100]);
  // the cuff: narrow under the hand, flaring back over the forearm
  const cuff = F([[-20, -40, 1], [4, -48], [72, -78, 1], [92, -20], [76, 78, 1], [4, 50], [-20, 38, 1], [-8, -2]]);
  plate(P, cuff, { lit: F([[-20, -40], [4, -48], [72, -78], [82, -38], [20, -22], [-10, -4]]), hi: F([[-6, -38], [58, -66], [62, -54], [4, -30]]), core: F([[-10, 16], [84, 30], [76, 82], [-20, 42]]) });
  for (const [q, k] of [[F([[72, -78], [92, -20], [88, 30], [76, 78]]), 1], [F([[-20, -40], [-8, -2], [-20, 38]]), 0.75]]) {
    P.line(q, [7 * k, 18 * k, 7 * k], INK);
    P.line(q, [3.6 * k, 10 * k, 3.6 * k], BRONZE.mid);
    P.line(drop(q, -2, -2), [1, 3.6 * k, 0], BRONZE.glint);
  }
  rivet(P, ...f(44, -34), 6.4);
  rivet(P, ...f(52, 34), 4.6);
}

// the one hot point besides the eyes: a glint on the blade above the guard
function glint(P) {
  const [x, y] = at(112, -20), star = (r) => [[x - r * 2.2, y + r * 0.4, 1], [x - r * 0.2, y - r * 0.2, 1], [x - r * 0.3, y - r * 2.2, 1], [x + r * 0.2, y - r * 0.2, 1], [x + r * 2.2, y - r * 0.4, 1], [x + r * 0.2, y + r * 0.2, 1], [x + r * 0.3, y + r * 2.2, 1], [x - r * 0.2, y + r * 0.2, 1]];
  P.fill(disc(x, y, 18), { col: [1.3, 0.55, 0.14], add: 1, soft: 20, a1: 0.7, wob: 0 });
  P.fill(star(13), { col: [3, 2.7, 2.3], wob: 0 });
}

export function swordArm(P) {
  blade(P);
  palm(P);
  grip(P);
  fist(P);
  arm(P);
  thumb(P);
  guard(P);
  glint(P);
}

// ---- the signature: what the portrait never showed of him, in that picture's own frame coordinates --------------------------------

// the same drawing code at another size: ink and edge widths times m, line widths times n
export const pen = (P, m, n = m) => {
  const k = (o = {}) => { const q = { ...o }; for (const key of ["inkW", "rimW", "shadeW", "soft"]) if (q[key] !== undefined) q[key] *= m; return q; };
  return { fill: (p, o) => P.fill(p, k(o)), line: (p, w, col, o) => P.line(p, Array.isArray(w) ? w.map((v) => v * n) : w * n, col, k(o)), with: (f, d) => P.with(f, d) };
};

// the cloak thrown out to the right by a slow wind: long swells, a torn hem, a bronze band along it
export function cloakWind(P) {
  const q = [[566, 196], [506, 232], [466, 304], [446, 400], [416, 516], [372, 622], [296, 716, 1], [380, 700], [352, 800, 1], [792, 800, 1], [848, 746, 1], [900, 700], [986, 718, 1], [1018, 650], [1124, 668, 1], [1132, 590], [1252, 570, 1], [1204, 532], [1326, 438, 1], [1196, 470], [1090, 434], [1000, 366], [936, 284], [880, 222], [822, 190], [740, 184]];
  P.fill(q, { col: "#520d1c", col2: "#220611", grad: [700, 260, 700, 700], ink: INK, inkW: 4, tex: 0.34, rim: [1.0, 0.36, 0.07], rimW: 5, rimDir: [0.35, -0.94], wob: 1.4 });
  const c = { clip: q, tex: 0.34 };
  for (const [f, col] of [
    [[[850, 222], [930, 292], [1012, 376], [1110, 432], [1240, 450], [1330, 436, 1], [1204, 488], [1100, 480], [996, 432], [916, 352], [846, 262]], "#8a1f2b"],
    [[[830, 300], [880, 420], [956, 512], [1054, 566], [1140, 576], [1256, 566, 1], [1138, 616], [1032, 606], [932, 550], [862, 462], [806, 356]], "#741826"],
    [[[764, 372], [806, 500], [866, 600], [932, 660], [1016, 650, 1], [928, 712], [860, 668], [792, 582], [748, 470]], "#62131f"],
    [[[512, 250], [478, 350], [462, 450], [424, 556], [368, 660], [300, 714, 1], [400, 628], [466, 530], [498, 420], [532, 290]], "#7c1b28"],
    [[[534, 420], [520, 540], [480, 640], [424, 720], [470, 726], [530, 640], [556, 540]], "#62131f"],
  ]) P.fill(f, { ...c, col });
  for (const f of [
    [[896, 286], [976, 390], [1074, 462], [1190, 494], [1300, 456, 1], [1180, 530], [1070, 516], [974, 458], [906, 376]],
    [[838, 356], [894, 474], [982, 570], [1080, 628], [1130, 660, 1], [1010, 650], [914, 592], [848, 502]],
    [[752, 330], [766, 470], [806, 590], [880, 704, 1], [800, 800], [730, 800], [734, 520]],
    [[552, 260], [548, 420], [522, 560], [470, 690], [430, 800], [540, 800], [580, 500], [596, 280]],
  ]) P.fill(f, { ...c, col: "#1c040d" });
  for (const [f, w] of [[[[862, 250], [956, 370], [1062, 446], [1180, 474]], 7], [[[820, 320], [874, 450], [962, 548], [1072, 606]], 8], [[[772, 320], [780, 470], [830, 600], [900, 668]], 9], [[[520, 290], [494, 420], [440, 560], [366, 660]], 8], [[[566, 340], [548, 500], [508, 640], [452, 740]], 7], [[[1006, 420], [1100, 470], [1200, 478]], 5], [[[950, 560], [1030, 596], [1110, 596]], 5]]) P.line(f, [0, w, w * 0.4, 0], INK, c);
  for (const f of [[[488, 300], [470, 420], [436, 530]], [[540, 300], [512, 470], [458, 610], [404, 692]], [[522, 520], [506, 640], [462, 730]], [[584, 430], [566, 600], [540, 730]], [[850, 290], [906, 390], [1000, 480]], [[900, 420], [1000, 540], [1120, 560]], [[800, 380], [826, 510], [908, 620], [984, 656]], [[760, 500], [806, 640], [880, 716]], [[1060, 420], [1150, 446], [1260, 436]], [[700, 560], [716, 680], [760, 760]]]) {
    P.line(f, [0, 3.4, 2, 0], INK, c);
    P.line(f.map(([x, y]) => [x + 7, y - 3]), [0, 2, 0], "#b23a3a", { ...c, a1: 0.7 });
  }
  P.line([[828, 196], [884, 232], [938, 290], [1002, 368], [1092, 434], [1194, 466]], [0, 4, 5, 4, 3, 0], "#e0641c", c);
  const hem = [[372, 702], [318, 718], [356, 690]];
  P.line(hem, [0, 3, 0], BRONZE.mid, c);
  for (const h of [[[900, 684], [960, 692], [1004, 674]], [[1032, 640], [1078, 650], [1118, 646]], [[1144, 572], [1196, 562], [1240, 562]], [[1212, 508], [1262, 484], [1310, 448]]]) {
    P.line(h, [1, 9, 1], INK, c);
    P.line(h, [0, 4.6, 0], BRONZE.lit, c);
  }
  // threads torn loose, going with the wind
  for (const [i, t] of [[[1236, 562], [1270, 556], [1298, 566]], [[1310, 444], [1344, 420], [1372, 422]], [[1118, 664], [1150, 674], [1176, 668]], [[988, 716], [1022, 732], [1056, 728]]].entries()) P.line(t, [3.4 - i * 0.3, 1.6, 0], "#5c1420");
}

export function legs(P) {
  P.fill([[556, 420], [718, 420], [764, 520], [792, 866], [690, 866], [662, 600], [640, 540], [618, 600], [590, 866], [486, 866], [520, 520]], { col: "#0e0710", ink: INK, inkW: 3 });
  const thigh = [
    { q: [[548, 450], [628, 462], [622, 548], [604, 644, 1], [528, 640, 1], [524, 540]], lit: [[548, 450], [584, 456], [566, 540], [556, 640], [528, 640], [524, 540]], hi: [[546, 486], [558, 492], [544, 590], [536, 600], [532, 540]], core: [[610, 462], [628, 462], [622, 548], [604, 644], [584, 642], [600, 550]] },
    { q: [[656, 462], [736, 448], [762, 540], [778, 640, 1], [704, 648, 1], [668, 548]], lit: [[656, 462], [696, 456], [700, 540], [724, 646], [704, 648], [668, 548]], hi: [[668, 490], [680, 490], [690, 590], [684, 596], [670, 540]], core: [[714, 452], [736, 448], [762, 540], [778, 640], [752, 642], [736, 540]] },
  ];
  for (const [i, t] of thigh.entries()) {
    plate(P, t.q, { lit: t.lit, hi: t.hi, core: t.core });
    // two straps of dull bronze round each thigh
    for (const y of [548, 596]) {
      const d = i ? 26 : -4, band = [[510 + i * 150 + d * 0.3, y - 6], [570 + i * 150 + (y - 540) * (i ? 0.2 : -0.05), y + 7], [640 + i * 150, y - 6]];
      P.line(band, [11, 12, 11], INK, { clip: t.q });
      P.line(band, [6, 7, 6], BRONZE.dark, { clip: t.q });
      P.line(drop(band, 0, -2.4), [1, 2.6, 0], BRONZE.lit, { clip: t.q });
    }
    scratches(P, t.q, 1200 + i * 50, 9, [530 + i * 140, 470, 90, 150]);
  }
  for (const [x, y, d, i] of [[566, 662, -1, 0], [742, 668, 1, 1]]) {
    const greave = [[x - 31, y + 18, 1], [x + 31, y + 18, 1], [x + 42 + d * 9, y + 62], [x + 18 + d * 16, 866, 1], [x - 18 + d * 16, 866, 1], [x - 40 + d * 7, y + 62]];
    P.fill(Array.from({ length: 14 }, (_, j) => [x + d * 46 + 96 * Math.cos((j / 14) * 6.283), 911 + 13 * Math.sin((j / 14) * 6.283)]), { col: "#020001", a1: 0.85, soft: 9, wob: 0 });
    sabaton(P, x + d * 17, 862, d);
    plate(P, greave, { lit: i ? undefined : [[x - 36, y + 18], [x - 6, y + 22], [x - 4 + d * 14, 866], [x - 21 + d * 16, 866], [x - 36 + d * 8, y + 72]], core: [[x + (i ? -6 : 14), y + 18], [x + 36, y + 18], [x + 38 + d * 10, y + 76], [x + 21 + d * 16, 866], [x + (i ? -2 : 10) + d * 14, 866]] });
    P.line([[x - 4, y + 30], [x - 2 + d * 13, 866]], [8, 8], INK, { clip: greave });
    P.line([[x - 7, y + 30], [x - 5 + d * 13, 866]], [2.4, 2.4], PLATE.hi, { clip: greave });
    for (const [w, c] of [[9, INK], [4, BRONZE.mid]]) P.line([[x - 30 + d * 16, 842], [x + d * 16, 852], [x + 30 + d * 16, 842]], [w, w * 1.2, w], c, { clip: greave });
    // the knee cop: a domed boss with a fan turned outward
    const fan = [[x + d * 22, y - 22], [x + d * 66, y - 36, 1], [x + d * 52, y - 8], [x + d * 68, y + 8, 1], [x + d * 48, y + 14], [x + d * 54, y + 38, 1], [x + d * 20, y + 20]];
    plate(P, fan, { core: [[x + d * 20, y], [x + d * 70, y + 8], [x + d * 54, y + 38], [x + d * 20, y + 20]] });
    const cop = [[x - 40, y - 12], [x - 22, y - 34], [x + 4, y - 40], [x + 30, y - 30], [x + 42, y - 6], [x + 30, y + 24], [x, y + 40, 1], [x - 30, y + 22]];
    plate(P, cop, { lit: [[x - 40, y - 12], [x - 22, y - 34], [x + 4, y - 40], [x + 2, y - 20], [x - 18, y - 2], [x - 20, y + 24], [x - 30, y + 22]], hi: [[x - 26, y - 22], [x - 6, y - 34], [x - 8, y - 22], [x - 24, y - 10]], core: [[x + 28, y - 30], [x + 44, y - 6], [x + 30, y + 24], [x, y + 40], [x + 10, y + 10]] });
    P.line([[x - 36, y + 2], [x, y + 12], [x + 40, y - 2]], [0, 9, 0], INK, { clip: cop });
    P.line([[x - 36, y], [x, y + 9], [x + 40, y - 4]], [0, 4.6, 0], BRONZE.mid, { clip: cop });
    P.line([[x - 30, y - 1], [x - 6, y + 6]], [0, 2.4, 0], BRONZE.glint, { clip: cop });
    rivet(P, x + d * 2, y - 12, 6);
    scratches(P, cop, 1400 + i * 60, 5, [x - 28, y - 30, 56, 56]);
  }
}

// a pointed sabaton turned three quarters out: ankle lame, three vamp lames to the point, a heel and a flat thick sole
export function sabaton(P, x, y, d) {
  const at = (q) => q.map(([u, v, c]) => [x + d * u, y + v, c]);
  const boot = at([[-23, -14, 1], [23, -14, 1], [28, 6, 1], [58, 17, 1], [104, 41, 1], [92, 48, 1], [-30, 48, 1], [-36, 30, 1], [-27, 4, 1]]);
  plate(P, boot, { lit: at([[-20, -12], [2, -12], [10, 6], [-20, 8]]), core: at([[-36, 30], [104, 41], [92, 48], [-30, 48]]) });
  for (const [u, v] of [[30, 8], [50, 15], [70, 25]]) {
    const lame = at([[u + 4, v - 1], [u - 6, v + 16], [u - 4, 45]]);
    P.line(lame, [6, 7, 5], INK, { clip: boot });
    P.line(drop(lame, -3 * d, 0), [1, 3.4, 1], BRONZE.mid, { clip: boot });
  }
  P.line(at([[-30, 12], [6, 20], [30, 8]]), [1, 9, 1], INK, { clip: boot });
  P.line(at([[-33, 50], [30, 51], [94, 50]]), [8, 9, 4], INK);
}

// plackart, fauld, belt, the wine tabard between the legs and the hip plates over it
export function waist(P) {
  // one narrow fauld under the belt line, and above it a deep plackart drawn to a point, its right half in shadow
  for (const [q, lit, core] of [
    [[[574, 386, 1], [642, 404], [710, 382, 1], [714, 428, 1], [642, 452], [572, 432, 1]], [[574, 386], [616, 399], [606, 446], [572, 432]], [[650, 404], [710, 382], [714, 428], [648, 450]]],
    [[[556, 306, 1], [606, 300], [642, 318, 1], [680, 298], [724, 302, 1], [708, 372], [642, 416, 1], [574, 374]], [[556, 306], [606, 300], [636, 320], [600, 350], [578, 372]], [[642, 318], [680, 298], [724, 302], [708, 372], [642, 416]]],
  ]) {
    plate(P, q, { lit, core });
    for (const [w, c] of [[11, INK], [5, BRONZE.mid]]) P.line(q.slice(-4), [w * 0.3, w, w, w * 0.3], c, { clip: q });
  }
  P.line([[642, 322], [642, 410]], [7, 9], INK);
  P.line([[638, 326], [638, 406]], [3, 1], PLATE.hi);
  const tab = [[604, 440], [682, 438], [694, 520], [708, 636, 1], [684, 622, 1], [670, 678, 1], [648, 640, 1], [620, 690, 1], [608, 632, 1], [586, 648, 1], [592, 530]];
  P.fill(tab, { col: "#5a1020", col2: "#24060f", grad: [642, 460, 642, 680], ink: INK, inkW: 3.4, tex: 0.34 });
  const c = { clip: tab };
  P.fill([[604, 440], [630, 440], [622, 560], [606, 640], [586, 648], [592, 530]], { ...c, col: "#8a1f2b" });
  for (const f of [[[636, 462], [644, 560], [630, 668]], [[662, 462], [672, 560], [668, 664]], [[616, 480], [608, 590]]]) P.line(f, [0, 9, 0], "#1c040d", c);
  for (const [a, b] of [[[611, 452], [600, 636]], [[678, 450], [696, 620]]]) { P.line([a, b], [6, 6], INK, c); P.line([a, b], [3, 3], BRONZE.mid, c); }
  // hip plates, three to a side, the lowest first
  const side = [
    [[[526, 498], [606, 508], [592, 570, 1], [500, 548, 1]], [[540, 468], [612, 478], [602, 528], [516, 512]], [[556, 434], [618, 444], [612, 494], [536, 478]]],
    [[[678, 510], [762, 494], [792, 544, 1], [698, 572, 1]], [[672, 480], [748, 464], [772, 510], [686, 530]], [[668, 446], [730, 432], [752, 478], [676, 496]]],
  ];
  side.forEach((rows, k) => rows.forEach((q, i) => {
    const [a, b, d, e] = q, low = [e, [(e[0] + d[0]) / 2, (e[1] + d[1]) / 2 + 4], d];
    plate(P, q, { lit: k ? [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [(e[0] + d[0]) / 2 - 8, (e[1] + d[1]) / 2], e] : [a, [(a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2], [(e[0] + d[0]) / 2 - 16, (e[1] + d[1]) / 2], e] });
    P.line(drop(low, 0, -6), [3, 9, 3], INK, { clip: q });
    P.line(drop(low, 0, -6), [1, 4.6, 1], BRONZE.mid, { clip: q });
    scratches(P, q, 1600 + k * 100 + i * 20, 4, [e[0], a[1], 70, 50]);
    if (i === 2) rivet(P, (a[0] + e[0]) / 2 + 12, (a[1] + e[1]) / 2, 5.6);
  }));
  const belt = [[564, 420, 1], [642, 440], [716, 416, 1], [718, 448, 1], [642, 472], [566, 452, 1]];
  P.fill(drop(belt, 4, 10), { col: "#030205", a1: 0.7 });
  P.fill(belt, { col: "#2c1a18", ink: INK, inkW: 4, tex: 0.5 });
  P.line([[566, 426], [642, 447], [714, 422]], [1.4, 3, 1.4], "#8a6248", { clip: belt });
  for (const x of [582, 602, 682, 700]) rivet(P, x, 447 - Math.abs(x - 642) * 0.3, 4.6);
  const boss = [[642, 428, 1], [672, 456, 1], [642, 496, 1], [612, 456, 1]];
  P.fill(drop(boss, 3, 8), { col: "#030205", a1: 0.7 });
  P.fill(boss, { col: BRONZE.mid, ink: INK, inkW: 4, shade: BRONZE.dark, shadeW: 14, light: [-0.6, -0.8], tex: 0.3 });
  P.fill([[642, 438, 1], [662, 456, 1], [642, 482, 1], [622, 456, 1]], { col: PLATE.base, ink: INK, inkW: 2 });
  P.fill([[642, 442, 1], [642, 476, 1], [627, 456, 1]], { col: PLATE.lit });
  P.line([[614, 454], [642, 431]], [1, 2.6], BRONZE.glint);
}

const limb = (P, q, lit, core, bands = []) => {
  plate(P, q, { lit, core });
  for (const b of bands) {
    P.line(b, [12, 13, 12], INK, { clip: q });
    P.line(b, [6.6, 7.4, 6.6], BRONZE.mid, { clip: q });
    P.line(drop(b, 0, -2.6), [1, 2.6, 0], BRONZE.glint, { clip: q });
  }
};
// upper arms, under the shoulder plates: the left reaches out to the hilt, the right hangs
export function upperArms(P, right = true) {
  limb(P, [[492, 240], [552, 270], [498, 380, 1], [440, 350, 1]], [[492, 240], [516, 252], [462, 362], [440, 350]], [[538, 264], [552, 270], [498, 380], [480, 372]], [[[462, 312], [488, 334], [522, 338]]]);
  if (right) limb(P, [[786, 232], [852, 236], [882, 376, 1], [822, 386, 1]], [[786, 232], [808, 234], [842, 382], [822, 386]], [[834, 236], [852, 236], [882, 376], [866, 380]], [[[804, 312], [836, 330], [874, 316]]]);
}
export function foreArms(P, right = true) {
  limb(P, [[446, 340], [500, 372], [426, 446, 1], [392, 414, 1]], [[446, 340], [464, 350], [402, 424], [392, 414]], [[488, 366], [500, 372], [426, 446], [416, 437]], [[[432, 362], [452, 386], [486, 392]], [[398, 404], [418, 426], [440, 436]]]);
  if (right) limb(P, [[818, 376], [884, 368], [872, 480, 1], [832, 482, 1]], [[818, 376], [842, 374], [846, 482], [832, 482]], [[866, 370], [884, 368], [872, 480], [862, 481]], [[[824, 408], [852, 420], [882, 404]], [[828, 462], [852, 472], [878, 460]]]);
  for (const [x, y, d] of [[470, 362, -1], [854, 374, 1]].slice(0, right ? 2 : 1)) {
    plate(P, [[x - 6, y - 26], [x + d * 26, y - 12], [x + d * 58, y - 4, 1], [x + d * 24, y + 14], [x - 4, y + 26], [x - d * 24, y]], { core: [[x + d * 58, y - 4], [x + d * 24, y + 14], [x - 4, y + 26], [x, y + 2]] });
    plate(P, [[x - 22, y - 4], [x - 8, y - 22], [x + 16, y - 18], [x + 22, y + 6], [x + 4, y + 22], [x - 18, y + 14]], { lit: [[x - 22, y - 4], [x - 8, y - 22], [x + 6, y - 20], [x - 6, y], [x - 16, y + 10]] });
    rivet(P, x, y, 7);
  }
}

// his sword planted at his side, point down: the portrait's blade, guard, grip and hand turned over about the hilt
const SK = 0.37;
// hand false: the sword left standing on its own
export function planted(P, hand = true) {
  const Q = pen(P, 0.6, 1), hilt = (x, y) => [424 + (x - 366.8) * SK, 410 - (y - 639.8) * SK, SK];
  // a greatsword: the blade and its guard drawn larger than the hand, hung from the same point under it
  const [gx, gy] = hilt(322, 408), great = (k) => (x, y) => [gx + (x - 322) * k, gy - (y - 408) * k, k];
  Q.with(great(0.54), () => blade(Q));
  Q.with(hilt, () => { if (hand) palm(Q); grip(Q); if (hand) { fist(Q); thumb(Q); } });
  Q.with(great(0.45), () => guard(Q));
}
// the other hand, hanging open of any weapon
export function hung(P) {
  const Q = pen(P, 0.6, 1);
  Q.with((x, y) => [852 - (x - 334) * SK, 510 - (y - 514) * SK, SK], () => { palm(Q); fist(Q); thumb(Q); });
}


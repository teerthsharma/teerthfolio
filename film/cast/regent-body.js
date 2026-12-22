// The Tidelight Regent's dress and seat: the black robe and white stoles, the lens on the chest, the living coral on one
// shoulder, gold lames on the other, the high collar, the seated skirt, and the drowned throne.
import { CORAL, GLOW, GOLD, INK, MANE, RIM, ROBE, WHITE, arc, glow, mirror, ribbon, ring } from "./regent-parts.js";

const gold = { col: GOLD.base, col2: GOLD.dark, hard: 0.95, ink: INK };
const BODY = [[244, 830, 1], [262, 660], [296, 540], [356, 462], [456, 412], [540, 386], [640, 382], [740, 386], [824, 412], [924, 462], [984, 540], [1018, 660], [1036, 830, 1]];

// ---- living coral: ink pass, flesh pass, light pass, so the whole growth keeps one outline
const sprig = (x, y, a, l, w, depth, out, s) => {
  const bend = 0.22 * Math.sin(s * 7.3), m = [x + Math.cos(a - bend) * l * 0.55, y + Math.sin(a - bend) * l * 0.55], e = [x + Math.cos(a + bend) * l, y + Math.sin(a + bend) * l];
  out.push({ q: [[x, y], m, e], w: [w, w * 0.82, depth ? w * 0.62 : w * 0.55], tip: !depth });
  if (!depth) return;
  sprig(...m, a + (s % 2 ? 0.75 : -0.75), l * 0.62, w * 0.6, depth - 1, out, s * 3 + 1);
  sprig(...e, a - 0.42, l * 0.66, w * 0.6, depth - 1, out, s * 3 + 2);
  sprig(...e, a + 0.5, l * 0.54, w * 0.6, depth - 1, out, s * 3 + 3);
};
export function coral(P, x, y, ang, len, w, o = {}) {
  const t = o.t ?? 0, out = [];
  sprig(x, y, ang + 0.012 * Math.sin(t * 1.9 + x), len, w, o.depth ?? 2, out, o.seed ?? 1);
  for (const b of out) P.line(b.q, b.w.map((v) => v + 10), INK, { z: o.z });
  for (const b of out) P.line(b.q, b.w, o.col ?? CORAL.base, { z: o.z });
  for (const b of out) {
    P.line(b.q.map(([px, py]) => [px - b.w[1] * 0.2, py - b.w[1] * 0.1]), [b.w[0] * 0.2, b.w[1] * 0.3, b.w[2] * 0.3], o.lit ?? CORAL.lit, { z: o.z });
    P.line(b.q.map(([px, py]) => [px + b.w[1] * 0.26, py + b.w[1] * 0.1]), [b.w[0] * 0.22, b.w[1] * 0.3, 0], CORAL.dark, { z: o.z });
    if (b.tip) P.fill(ring(b.q[2][0], b.q[2][1], b.w[2] * 0.4), { col: MANE.lit, z: o.z, shade: CORAL.lit, shadeW: b.w[2] * 0.4 });
  }
}

// ---- the collar stands behind the head: coral lining, gold edge, black back
const WING = [[596, 428, 1], [488, 414], [420, 352], [372, 238, 1], [452, 300], [520, 330], [580, 392]];
export function collarBack(P, o = {}) {
  const rim = o.rim ?? RIM;
  for (const q of [WING, mirror(WING)]) {
    P.fill(q, { col: CORAL.dark, col2: CORAL.deep, grad: [q[3][0], 270, q[0][0], 420], hard: 0.7, ink: INK, inkW: 7, tex: 0.3, rim, rimW: 9, rimDir: [-0.5, -0.85] });
    for (const i of [1, 2]) P.line([[q[0][0], 418 - i * 6], [q[1 + i][0], q[1 + i][1] - 6], q[3]], [3, 4, 0], i > 1 ? CORAL.base : INK, { clip: q });
    P.line([q[3], q[2], q[1], q[0]], [1, 13, 13, 8], INK);
    P.line([q[3], q[2], q[1], q[0]], [0, 7, 7, 4], GOLD.lit);
  }
}

export function body(P, o = {}) {
  const { t = 0, rim = RIM } = o, sway = 3 * Math.sin(t * 2.3), C = { clip: BODY };
  P.fill(BODY, { col: ROBE.base, col2: ROBE.dark, grad: [460, 470, 760, 700], hard: 0.6, ink: INK, inkW: 7, inkV: 0.6, tex: 0.35, rim, rimW: 13, rimDir: [-0.75, -0.65] });
  P.fill([[300, 560], [372, 486], [452, 440], [420, 520], [372, 600], [352, 720], [330, 630], [288, 650]], { ...C, col: ROBE.lit });
  P.fill([[880, 470], [940, 500], [984, 590], [1000, 720], [940, 610]], { ...C, col: ROBE.lit, a1: 0.7 });
  for (const [s, w] of [[[[430, 450], [392, 570], [412, 830]], 36], [[[356, 520], [306, 650], [318, 830]], 44], [[[850, 450], [884, 590], [868, 830]], 64], [[[940, 520], [948, 670], [990, 830]], 50]])
    P.fill(ribbon(s, [0, w, w]), { ...C, col: ROBE.dark });
  // breastplate: rows of black scales with gold lips, lowest first so each overlaps the one below
  const plate = [[520, 400, 1], [640, 416], [760, 400, 1], [748, 520], [724, 640], [704, 830, 1], [576, 830, 1], [556, 640], [532, 520]];
  P.fill(plate, { col: ROBE.dark, ink: INK, inkW: 6 });
  for (let r = 8; r >= 0; r--) for (let c = -3; c <= 3; c++) {
    const x = 640 + c * 48 + (r % 2 ? 24 : 0), y = 420 + r * 42;
    P.fill([[x - 26, y - 22, 1], [x + 26, y - 22, 1], [x + 24, y + 8], [x, y + 30], [x - 24, y + 8]], { clip: plate, col: x < 650 ? "#4a1f2c" : "#24101a", col2: ROBE.dark, grad: [x, y - 8, x, y + 24], hard: 0.6, ink: INK, inkW: 3, rim: x < 650 ? GOLD.lit : GOLD.base, rimW: 5, rimDir: [-0.15, 1] });
  }
  // two white stoles: the brightest cloth on him
  const stole = [[528, 396, 1], [574, 410, 1], [592, 560], [584 + sway, 700], [590 + sway * 2, 830, 1], [528 + sway * 2, 830, 1], [524 + sway, 690], [530, 540]];
  for (const q of [stole, mirror(stole)]) {
    P.fill(q, { col: MANE.lit, col2: MANE.mid, grad: [q[0][0], 560, q[2][0], 580], hard: 0.9, jag: 14, ink: INK, inkW: 5.5, rim, rimW: 6, rimDir: [0.9, 0.3] });
    const x = (q[0][0] + q[1][0]) / 2;
    P.line([[x - 17, 404], [q[7][0] + 9, 540], [q[6][0] + 9, 690], [q[5][0] + 9, 826]], [7, 7, 7, 7], GOLD.base, { clip: q });
    P.line([[x + 17, 414], [q[2][0] - 9, 560], [q[3][0] - 9, 700], [q[4][0] - 9, 826]], [7, 7, 7, 7], GOLD.base, { clip: q });
    for (const y of [640, 694, 748]) P.fill([[x, y - 20, 1], [x + 9, y, 1], [x, y + 20, 1], [x - 9, y, 1]], { col: CORAL.base, ink: INK, inkW: 2.5, step: 30 });
  }
  lens(P, o);
  lames(P, o);
  // the reef that has grown out of the right shoulder
  coral(P, 872, 452, -1.55, 134, 40, { t, seed: 2 });
  coral(P, 910, 466, -0.82, 156, 50, { t, seed: 5 });
  coral(P, 940, 500, -0.05, 112, 36, { t, seed: 9, depth: 1 });
  lames(P, o, -1);
}
// gold lames, three falling one under the other; m = -1 mirrors them to the right shoulder
function lames(P, o, m = 1) {
  const rim = o.rim ?? RIM, X = (x) => 640 - m * (640 - x);
  for (let i = 2; i >= 0; i--) {
    const dx = -24 * i, dy = 46 * i, at = ([x, y, c]) => [X(x + dx), y + dy, c], q = [[500, 392], [420, 392], [336, 434], [288, 512, 1], [338, 496], [362, 530, 1], [398, 492], [432, 518, 1], [460, 462], [506, 430]].map(at);
    P.fill(q, { ...gold, grad: [X(340 + dx), 410 + dy, X(420 + dx), 520 + dy], inkW: 6.5, rim, rimW: 8, rimDir: [-0.8 * m, -0.6] });
    P.line([[482, 406], [404, 414], [342, 456], [310, 496]].map(at), [0, 10, 9, 2], GOLD.lit, { clip: q });
    P.line([[500, 428], [428, 444], [382, 494]].map(at), [1, 6, 1], INK, { clip: q });
    if (!i) P.fill(ring(X(430), 440, 15), { col: CORAL.base, shade: CORAL.dark, shadeW: 12, ink: INK, inkW: 4, rim: MANE.lit, rimW: 5, rimDir: [-0.6, -0.8] });
  }
}
// the lens on the chest
function lens(P, o) {
  const t = o.t ?? 0, g = o.glow ?? 1, x = 640, y = 540;
  glow(P, x, y, 120, 0.2 * g);
  for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39, p = (r, d) => [x + r * Math.cos(a + d), y + r * Math.sin(a + d), 1]; P.fill([p(50, -0.22), p(i % 2 ? 84 : 100, 0), p(50, 0.22)], { ...gold, grad: [x, y - 80, x, y + 80], inkW: 3.5, step: 30 }); }
  P.fill(ring(x, y, 60, 60, 24), { ...gold, grad: [x - 34, y - 34, x + 34, y + 34], inkW: 6, rim: GOLD.lit, rimW: 7, rimDir: [-0.7, -0.7] });
  const glass = ring(x, y, 42, 42, 24);
  P.fill(glass, { col: CORAL.base, col2: CORAL.deep, grad: [x, y + 34, x, y - 34], ink: INK, inkW: 4.5 });
  P.line(Array.from({ length: 7 }, (_, i) => [x - 46 + i * 15, y + 8 + 12 * Math.sin(i * 2.2 + t * 3)]), [1, 6, 2, 7, 1], WHITE, { clip: glass, wob: 0 });
  P.line(arc(x, y, 31, 31, 3.4, 4.7, 8), [0, 7, 0], WHITE, { wob: 0 });
}
// the gorget in front of the neck
export function collar(P, o = {}) {
  const rim = o.rim ?? RIM;
  const ruff = [[492, 344, 1], [532, 374], [590, 392], [640, 398], [690, 392], [748, 374], [788, 344, 1], [798, 398], [760, 434], [690, 456], [640, 478, 1], [590, 456], [520, 434], [482, 398]];
  P.fill(ruff, { col: ROBE.base, col2: ROBE.dark, grad: [560, 360, 690, 470], hard: 0.6, ink: INK, inkW: 6, rim, rimW: 8, rimDir: [-0.9, -0.3] });
  P.line([[490, 394], [566, 432], [640, 450], [714, 432], [790, 394]], [4, 15, 18, 15, 4], CORAL.base, { clip: ruff });
  P.line([[490, 381], [566, 418], [640, 435], [714, 418], [790, 381]], [2, 6, 7, 6, 2], GOLD.lit, { clip: ruff });
  P.line([[494, 348], [534, 377], [590, 395], [640, 401], [690, 395], [746, 377], [786, 348]], [2, 7, 9, 7, 2], GOLD.base);
  for (const [x, y, r] of [[640, 476, 16], [601, 463, 9], [679, 463, 9]]) P.fill(ring(x, y, r), { col: MANE.lit, shade: CORAL.lit, shadeW: r, ink: INK, inkW: 3.5 }); // pearls
}

// ---- seated: the skirt falls over the knees to the floor, the white tabard between
const SKIRT = [[436, 790, 1], [844, 790, 1], [944, 836], [1010, 900], [992, 970], [1012, 1090], [1090, 1214, 1], [944, 1194], [852, 1236, 1], [746, 1204], [640, 1226], [534, 1204], [428, 1236, 1], [336, 1194], [190, 1214, 1], [268, 1090], [288, 970], [270, 900], [336, 836]];
const TABARD = [[560, 778, 1], [720, 778, 1], [736, 900], [752, 1060], [774, 1190, 1], [706, 1170], [640, 1252, 1], [574, 1170], [506, 1190, 1], [528, 1060], [544, 900]];
export function legs(P, o = {}) {
  const { t = 0, rim = RIM } = o;
  for (const m of [-1, 1]) { // the flippers below the hem
    const q = [[-190, 1176], [-96, 1180], [-70, 1232], [-90, 1264, 1], [-130, 1248], [-158, 1274, 1], [-192, 1250], [-232, 1268, 1], [-238, 1232]].map(([x, y, c]) => [640 + m * x, y, c]);
    P.fill(q, { col: "#5c4f58", col2: "#241a22", grad: [640, 1200, 640, 1262], ink: INK, inkW: 6, rim, rimW: 6, rimDir: [-0.6, -0.8] });
    for (const x of [-196, -154, -116]) P.line([[640 + m * x, 1208], [640 + m * (x + 4), 1256]], [0, 5, 0], INK, { clip: q });
  }
  const C = { clip: SKIRT };
  P.fill(SKIRT, { col: ROBE.base, col2: ROBE.dark, grad: [420, 880, 640, 1160], hard: 0.5, ink: INK, inkW: 7, tex: 0.35, rim, rimW: 13, rimDir: [-0.75, -0.65] });
  for (const m of [-1, 1]) {
    const X = (x) => 640 + m * x;
    if (o.stand) continue; // the knees and their plates belong to the seated pose
    P.fill([[X(-250), 830], [X(-340), 850], [X(-372), 900], [X(-356), 956], [X(-330), 900], [X(-290), 872], [X(-200), 862]], { ...C, col: ROBE.lit }); // the knee under the cloth
    for (const [s, w] of [[[[-290, 920], [-320, 1060], [-396, 1220]], 66], [[[-240, 880], [-222, 1050], [-270, 1220]], 54], [[[-170, 850], [-132, 1020], [-150, 1220]], 40]])
      P.fill(ribbon(s.map(([x, y]) => [X(x), y]), [0, w * 0.7, w]), { ...C, col: ROBE.dark });
    P.line([[X(-300), 930], [X(-350), 1070], [X(-430), 1204]], [0, 9, 4], ROBE.lit, C);
    const knee = [[X(-384), 884, 1], [X(-322), 846], [X(-262), 884, 1], [X(-280), 940], [X(-322), 1000, 1], [X(-366), 940]];
    P.fill(knee, { ...gold, grad: [X(-360), 870, X(-290), 960], inkW: 6, rim: GOLD.lit, rimW: 8, rimDir: [-0.6, -0.8], step: 20 });
    P.fill(ring(X(-322), 902, 17, 21), { col: CORAL.base, shade: CORAL.dark, shadeW: 12, ink: INK, inkW: 4 });
  }
  for (let r = 0; r < 3; r++) for (const m of [-1, 1]) { // a caustic net embroidered in gold thread above the hem
    const s = Array.from({ length: 8 }, (_, i) => [640 + m * (130 + i * 52), 1096 + r * 30 + 22 * Math.sin(i * 2.1 + r * Math.PI)]);
    P.line(s, [0, 5, 3, 5, 0], r === 1 ? CORAL.base : GOLD.base, C);
  }
  const hem = [[190, 1214], [336, 1194], [428, 1236], [534, 1204], [640, 1226], [746, 1204], [852, 1236], [944, 1194], [1090, 1214]];
  const up = (d) => hem.map(([x, y]) => [x, y - d]);
  P.line(up(16), [34, 34], CORAL.base, C); P.line(up(40), [9, 9], GOLD.lit, C); P.line(up(48), [5, 5], INK, C);
  const w = 9 * Math.sin(t * 2.4), q = TABARD.map(([x, y, c]) => [x + (w * (y - 780)) / 470, y, c]);
  P.fill(q, { col: MANE.lit, col2: MANE.mid, grad: [600, 900, 710, 960], hard: 0.9, jag: 20, ink: INK, inkW: 6, rim, rimW: 7, rimDir: [-0.9, -0.2] });
  P.line(q.slice(1, 10).map(([x, y]) => [x + (640 - x) * 0.14, y - 18]), [3, 11, 11, 11, 9, 11, 11, 11, 3], GOLD.base, { clip: q });
  for (const [r, c] of [[52, GOLD.base], [36, ROBE.base], [22, CORAL.base], [8, MANE.lit]]) P.fill(ring(640 + w * 0.6, 1020, r, r * 1.15), { col: c, ink: INK, inkW: 3.5 });
  const belt = [[462, 756, 1], [640, 782], [818, 756, 1], [814, 822], [640, 852], [466, 822]];
  P.fill(belt, { ...gold, grad: [620, 770, 660, 850], inkW: 6, rim: GOLD.lit, rimW: 8, rimDir: [-0.3, -0.95] });
  P.line([[466, 790], [640, 818], [814, 790]], [10, 18, 10], CORAL.base, { clip: belt });
}

// ---- the drowned throne: black stone, gold inlay, coral grown over it. Optional, behind everything
const SEAT = [[236, 1250, 1], [236, 330, 1], [276, 300, 1], [300, 110], [430, -30], [640, -150, 1], [850, -30], [980, 110], [1004, 300, 1], [1044, 330, 1], [1044, 1250, 1]];
const PILLAR = [[88, 1250, 1], [96, 120, 1], [70, 96, 1], [128, -96, 1], [186, 96, 1], [160, 120, 1], [172, 1250, 1]];
export const THRONE_SILHOUETTE = [SEAT, PILLAR, mirror(PILLAR), [[150, 786], [330, 786], [330, 1250], [190, 1250]], mirror([[150, 786], [330, 786], [330, 1250], [190, 1250]]), [[90, 1246, 1], [1190, 1246, 1], [1230, 1310, 1], [50, 1310, 1]]];
export function throne(P, o = {}) {
  const { t = 0, rim = RIM } = o, stone = { col: "#4a1e34", col2: "#12050c", hard: 0.9, jag: 40, ink: INK, inkW: 9, tex: 0.5, rim, rimW: 14, rimDir: [-0.8, -0.5] };
  for (const q of [PILLAR, mirror(PILLAR)]) {
    const x = (q[0][0] + q[6][0]) / 2;
    P.fill(q, { ...stone, grad: [x, 0, x, 1100] });
    P.line([[x, 1230], [x, 150]], [12, 12], INK); P.line([[x, 1230], [x, 150]], [5, 5], GOLD.base);
    for (const y of [120, 420, 780]) P.fill([[x - 56, y, 1], [x, y - 22, 1], [x + 56, y, 1], [x, y + 22, 1]], { ...gold, grad: [x, y - 16, x, y + 16], inkW: 6, step: 40 });
    glow(P, x, -10, 90, 0.3, GLOW);
    P.fill(ring(x, -6, 30), { col: MANE.lit, col2: CORAL.base, grad: [x - 14, -20, x + 22, 16], hard: 0.95, ink: INK, inkW: 5 });
  }
  P.fill(SEAT, { ...stone, grad: [640, -100, 640, 1000] });
  const inner = SEAT.map(([x, y, c]) => [640 + (x - 640) * 0.86, 560 + (y - 560) * 0.88, c]);
  P.line(inner, [20, 20], INK); P.line(inner, [12, 12], GOLD.base);
  for (let i = -4; i <= 4; i++) P.line([[640 + i * 16, -40], [640 + i * 84, 520], [640 + i * 84, 1200]], [1, 7, 7], i % 2 ? GOLD.dark : CORAL.deep, { clip: inner });
  for (const [x, y, h] of [[276, 300, 150], [1004, 300, 150], [640, -150, 120]]) { P.fill([[x - 26, y, 1], [x, y - h, 1], [x + 26, y, 1], [x, y + 30, 1]], { ...gold, grad: [x - 20, y, x + 20, y], inkW: 6, step: 40 }); P.fill(ring(x, y - h - 14, 15), { col: MANE.lit, shade: CORAL.lit, shadeW: 14, ink: INK, inkW: 4 }); }
  for (const m of [-1, 1]) {
    const X = (x) => 640 - m * x, arm = [[X(-490), 786, 1], [X(-290), 786, 1], [X(-300), 1250, 1], [X(-440), 1250, 1], [X(-448), 870], [X(-490), 840, 1]];
    P.fill(arm, { ...stone, grad: [X(-440), 790, X(-340), 1000] });
    P.line([[X(-492), 800], [X(-290), 800]], [18, 18], INK); P.line([[X(-488), 798], [X(-292), 798]], [10, 10], GOLD.base);
    for (const x of [-420, -368]) P.line([[X(x), 880], [X(x + 4), 1220]], [5, 5], GOLD.dark);
    coral(P, X(-470), 1240, m > 0 ? -2.0 : -1.14, 170, 36, { t, seed: m > 0 ? 4 : 7, col: CORAL.dark, lit: CORAL.base });
    glow(P, X(-430), 1180, 150, 0.12, GLOW);
  }
  for (const [y, w] of [[1246, 0], [1286, 60]]) { const s = [[150 - w, y, 1], [1130 + w, y, 1], [1150 + w, y + 40, 1], [130 - w, y + 40, 1]]; P.fill(s, { ...stone, grad: [640, y, 640, y + 40], rim, rimW: 6, rimDir: [0, -1] }); P.line([[150 - w, y + 9], [1130 + w, y + 9]], [5, 5], GOLD.base); }
}

export const BODY_SILHOUETTE = [BODY, WING, mirror(WING), [[826, 446], [884, 420], [850, 300], [920, 230], [990, 300], [1090, 260], [1130, 360], [1070, 420], [1130, 520], [1010, 590], [894, 530]], [[470, 396], [282, 524], [240, 620], [352, 632], [454, 464]]];
export const LEGS_SILHOUETTE = [SKIRT, TABARD];

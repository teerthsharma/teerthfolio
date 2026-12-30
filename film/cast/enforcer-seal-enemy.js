// The enemy of u-sameworld: the false world. A screen hung in the street plays a toy penguin going behind a pillar; two come out.
import { INK } from "./instinct-seal.js";
import { mix, mixc } from "../painter.js";
import { hash } from "./seal-head.js";
import { oval } from "./enforcer-seal.js";
import { RED } from "./enforcer-seal-kit.js";

export const SCREEN = [[196, 66, 1], [1104, 34, 1], [1066, 640, 1], [224, 612, 1]];
const COLD = [0.3, 1.25, 1.2];
export const hung = (x, y) => { const k = 0.84 * (1 + (x - 640) * 0.00013); return [606 + (x - 640) * k, 312 + (y - 340) * k]; };

// a wind-up toy penguin, feet at (x, y), s its size, m: which way it leans. glow: its eyes and the light on its inner side
export function toy(P, x, y, s, m = 1, clip, glow = RED) {
  const q = (pts) => pts.map(([u, v, c]) => [x + m * u * s, y + v * s, ...(c ? [c] : [])]);
  const f = (pts, o) => P.fill(q(pts), { clip, ink: INK, inkW: 4, ...o });
  f([[-96, -176], [-150, -186], [-164, -228], [-196, -232], [-204, -190], [-184, -170], [-204, -150], [-196, -108], [-164, -112], [-150, -154], [-96, -162]], { col: "#ffd06a", col2: "#7a4a14", grad: [x, y - 232 * s, x, y - 108 * s], hard: 0.6 });
  for (const v of [-204, -132]) P.fill(q(oval(-176, v, 13, 17)), { clip, col: "#2a0a10", ink: INK, inkW: 2.6 });
  f([[96, -200], [150, -232], [176, -206], [150, -178], [104, -184]], { col: "#d9a640", col2: "#6a4316", grad: [x, y - 232 * s, x, y - 178 * s], hard: 0.6 });
  f([[-30, 4], [-86, -8], [-78, -34], [-30, -30]], { col: "#f0902c", col2: "#8a3a10", grad: [x, y - 34 * s, x, y], hard: 0.6 });
  f([[40, 4], [-6, -6], [2, -32], [50, -28]], { col: "#c06a1c", col2: "#5a2408", grad: [x, y - 34 * s, x, y], hard: 0.6 });
  f([[0, -372], [62, -350], [96, -282], [88, -232], [120, -150], [108, -60], [58, -14], [-40, -12], [-96, -64], [-110, -152], [-78, -236], [-86, -290], [-56, -350]], { col: "#263347", col2: "#070a12", grad: [x - m * 90 * s, y - 320 * s, x + m * 70 * s, y - 90 * s], hard: 0.55, tex: 0.25, inkW: 5 });
  f([[-30, -318], [2, -290], [30, -318], [66, -290], [56, -238], [80, -150], [66, -62], [14, -30], [-50, -44], [-82, -130], [-52, -240], [-66, -290]], { col: "#f4ecec", col2: "#8f7f92", grad: [x - m * 70 * s, y - 250 * s, x + m * 90 * s, y - 60 * s], hard: 0.6 });
  f([[70, -228], [134, -176], [150, -92, 1], [106, -112], [80, -160]], { col: "#1a2334", col2: "#05080f", grad: [x + m * 80 * s, y - 220 * s, x + m * 150 * s, y - 100 * s], hard: 0.6 });
  for (const u of [-32, 36]) {
    P.fill(q(oval(u, -292, 22, 25)), { clip, col: "#05060a", ink: INK, inkW: 3 });
    P.fill(q(oval(u, -290, 8, 8)), { clip, col: glow, wob: 0 });
    P.fill(q(oval(u - 8, -302, 6, 6)), { clip, col: [1.6, 1.5, 1.5], wob: 0 });
    P.fill(q(oval(u, -290, 34, 30)), { clip, col: glow, a1: 0.25, add: 1, soft: 24, wob: 0 });
  }
  f([[-34, -270], [2, -282], [40, -268], [4, -228, 1]], { col: "#f6a232", col2: "#90420e", grad: [x, y - 280 * s, x, y - 232 * s], hard: 0.6 });
  P.line(q([[-30, -264], [2, -258], [34, -263]]), [0, 3.4, 0], INK, { clip });
  P.line(q([[-108, -150], [-96, -70], [-46, -18]]), [0, 8, 0], glow, { clip, a1: 0.95 });
  P.line(q([[-58, -348], [-86, -286], [-78, -238]]), [0, 7, 0], glow, { clip, a1: 0.95 });
  P.line(q([[36, -356], [78, -316], [88, -270]]), [0, 5, 0], "#7fe8e4", { clip, a1: 0.8 });
}

// the screen and the small world on it, on its own sheet (draw inside P.with(hung, ...)). toys: [x, m]; red 0..1; split: the strands;
// tear: how broken the picture is
export function screen(P, t, { toys = [], red = 0, split = 0, tear = 0 } = {}) {
  const c = { clip: SCREEN }, to = (a, b) => mixc(a, b, red), glow = mixc(COLD, RED, red);
  P.line([[300, -40], [318, 62]], [7, 7], INK); P.line([[1010, -40], [996, 38]], [7, 7], INK);
  P.fill(oval(650, 340, 640, 400), { col: to("#04343a", "#570308"), a1: 0.8, add: 1, soft: 160, wob: 0 });
  P.fill([[168, 40, 1], [1134, 4, 1], [1094, 672, 1], [194, 642, 1]], { col: "#1b2630", col2: "#05080c", grad: [200, 40, 1000, 660], hard: 0.5, ink: INK, inkW: 6 });
  P.fill(SCREEN, { col: to("#0c3a42", "#4a0a18"), col2: to("#041218", "#10040c"), grad: [640, 300, 640, 640], hard: 0.1 });
  P.fill(oval(650, 300, 400, 260), { ...c, col: to("#1d6a72", "#b51e2c"), a1: 0.72, soft: 160 });
  P.fill([[160, 540, 1], [1140, 520, 1], [1140, 700, 1], [160, 700, 1]], { ...c, col: to("#08222a", "#2a0712"), col2: "#04060a", grad: [640, 540, 640, 640], hard: 0.2 });
  for (let i = -8; i <= 8; i++) P.line([[652 + 36 * i, 536], [652 + 130 * i, 660]], [1.2, 3], glow, { ...c, a1: 0.4 });
  for (const [x] of toys) P.fill(oval(x, 568, 150, 24), { ...c, col: "#010406", a1: 0.8, soft: 14 });
  if (split > 0) for (let i = 0; i < 7; i++) { const y = 236 + 44 * i, sag = 26 * Math.sin(i * 2.1) + 8 * Math.sin(t * 7 + i); P.line([[486, y], [652, y + sag + 18], [820, y - 6]], [13 - i, 2 + (i % 3), 13 - i], RED, { ...c, a1: split }); }
  for (const [x, m] of toys) toy(P, x, 564, 1.02, m, SCREEN, glow);
  // the pale pillar with its base, in front: both came out from behind it
  P.fill([[540, 30, 1], [764, 26, 1], [760, 560, 1], [544, 564, 1]], { ...c, col: "#dcecec", col2: "#41606a", grad: [552, 300, 760, 300], hard: 0.45, tex: 0.3, ink: INK, inkW: 6 });
  for (const x of [578, 622, 696, 734]) P.line([[x, 40], [x + 1, 556]], [2, 4, 2], "#2a454e", { ...c, a1: 0.65 });
  P.fill([[522, 540, 1], [782, 536, 1], [788, 586], [652, 604], [516, 590]], { ...c, col: "#cfe2e2", col2: "#34505a", grad: [530, 560, 774, 560], hard: 0.45, ink: INK, inkW: 5 });
  if (red > 0) for (const x of [542, 762]) P.line([[x, 40], [x, 556]], [7, 7], RED, { ...c, a1: red });
  if (split > 0) for (let i = 0; i < 26; i++) { const x = 560 + 190 * hash(i), y = 150 + 400 * hash(i + 4), r = 3 + 9 * hash(i + 8) ** 2; P.fill(oval(x, y, r, r, 6), { ...c, col: [1.8, 0.5, 0.35], a1: split, wob: 0 }); }
  for (let i = 0; i < 9 * tear; i++) { const y = 70 + 540 * hash(i + 20 + Math.floor(t * 12)), h = 3 + 9 * hash(i + 31); P.fill([[180, y, 1], [1120, y - 6, 1], [1120, y - 6 + h, 1], [180, y + h, 1]], { ...c, col: i % 3 ? [0.5, 0.02, 0.05] : [0.1, 0.55, 0.55], add: 1, a1: 0.45, wob: 0 }); }
  for (let y = 46; y < 650; y += 9) P.line([[170, y], [1130, y - 18]], [2, 2], "#02060a", { ...c, a1: 0.22, wob: 0 });
  P.line([...SCREEN, SCREEN[0]], [7, 7, 7, 7, 7], glow, { wob: 0 });
}

// the seal, close and dark in the corner, watching: muzzle to the screen, black hair, a loose collar. red: the rim it catches
export function watcher(P, t, red = 0) {
  const rim = mixc(COLD, [1.3, 0.22, 0.2], red), tipCol = mixc("#c8fff6", "#ffb8b0", red);
  P.fill([[1010, 760], [1056, 650], [1130, 606], [1250, 590], [1360, 620], [1360, 760]], { col: "#0b0d16", col2: "#020308", grad: [1080, 620, 1240, 730], hard: 0.4, ink: INK, inkW: 5 });
  const head = [[1092, 620], [1050, 596], [1000, 590], [972, 566], [968, 540], [990, 522], [1030, 514], [1052, 480], [1066, 450, 1], [1030, 452, 1], [1086, 408], [1058, 380, 1], [1128, 388], [1130, 342, 1], [1178, 380], [1222, 344, 1], [1230, 394], [1294, 388, 1], [1272, 436], [1330, 476, 1], [1272, 490], [1300, 566, 1], [1246, 540], [1240, 616, 1], [1204, 612], [1150, 640]];
  P.fill(head, { col: "#10111c", col2: "#030409", grad: [1040, 480, 1240, 600], hard: 0.4, ink: INK, inkW: 5 });
  P.line([[1092, 618], [1050, 596], [1000, 590], [972, 566], [968, 540], [990, 522], [1030, 514], [1052, 480], [1066, 450]], [0, 6, 7, 8, 8, 7, 6, 5, 0], rim, { wob: 0 });
  for (const q of [[[1032, 452], [1084, 410], [1128, 390]], [[1062, 382], [1126, 390], [1132, 346]], [[1180, 382], [1220, 348]], [[1232, 396], [1290, 390]]]) P.line(q, [0, 5, 0], rim, { wob: 0 });
  P.line([[1046, 534], [1058, 524], [1072, 526]], [0, 5, 0], rim);
  P.fill(oval(976, 541, 13, 11), { col: "#05060a", ink: INK, inkW: 3 });
  for (let i = 0; i < 4; i++) { const tip = [884 + 16 * i, 540 + 30 * i + 2 * Math.sin(t * 3 + i)]; P.line([[1016, 552 + 8 * i], [958, 546 + 16 * i], tip], [2.8, 2, 0.6], tipCol, { a1: 0.9 }); P.fill(oval(mix(958, tip[0], 0.6), mix(546 + 16 * i, tip[1], 0.6) + 6, 3.4, 4.6, 8), { col: tipCol, wob: 0 }); }
  P.line([[1012, 756], [1058, 652], [1132, 608], [1248, 592]], [0, 7, 7, 4], rim, { wob: 0 });
  P.fill([[1098, 622], [1150, 646], [1128, 668, 1]], { col: "#d8f0f0", col2: "#3a5a68", grad: [1100, 620, 1150, 660], hard: 0.5, ink: INK, inkW: 3 });
  P.fill([[1138, 650], [1166, 654], [1156, 670], [1166, 760], [1122, 760], [1140, 668]], { col: "#12303a", col2: "#040c10", grad: [1140, 650, 1150, 720], hard: 0.5, ink: INK, inkW: 3 });
}

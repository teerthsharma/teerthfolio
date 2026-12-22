// The tide colossus whole: a bull seal the size of a mountain, facing right, the waterline on y = 712.
// Glacier blades run from the fluke up the back to the nape.
import { ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { hash, SKULL, turn } from "./seal-head.js";
import { GLOW, HIDE, INK, PAL, RIM, anchor, barnacles, blade, chain, circle, express, frond, head, hdr, horns, spots } from "./tide-colossus.js";

const HEAD_K = 0.76;
// (x, y) is where the middle of the waterline lands: design x 560, y 712
const stand = ({ x = 640, y = 712, s = 1 } = {}) => (px, py) => [x + (px - 560) * s, y + (py - 712) * s, s];
// ink, rim and shade widths are set in sheet px, so they have to shrink with the figure or a small giant turns black
const thin = (P, k) => ({
  fill: (p, o = {}) => P.fill(p, { ...o, inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k }),
  line: (p, w, c, o = {}) => P.line(p, w, c, { ...o, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k }),
  with: (f, d) => P.with(f, d),
});
const weight = (s) => Math.max(0.45, Math.min(1.5, Math.sqrt(s)));

// ---- the poses, each a drawing of its own. blades run from the tail to the neck, the order they light [x, y, angle, length, width];
// pleats: the two edges of the chest, throat to water
// sit: reared on a planted flipper. rear: standing on its tail. brace: head thrust out to fire. profile: side on
const SIT = {
  head: [776, 204],
  body: [[748, 112], [700, 140], [668, 200], [650, 250], [596, 272], [522, 304], [442, 362], [372, 448], [314, 546], [250, 620], [190, 646], [140, 628], [118, 588, 1], [96, 614], [104, 664], [160, 706], [270, 722], [430, 724], [590, 722], [720, 712], [806, 672], [862, 594], [890, 500], [884, 410], [866, 340], [878, 262], [872, 188], [840, 128]],
  fluke: [[136, 636], [90, 610], [50, 566], [22, 500, 1], [62, 522], [58, 462, 1], [90, 500], [112, 448, 1], [128, 512], [124, 560], [140, 594], [160, 620]],
  near: [[628, 446], [720, 436], [772, 520], [808, 604], [870, 652], [944, 676], [992, 700, 1], [936, 702], [952, 722, 1], [892, 712], [886, 730, 1], [830, 716], [810, 732, 1], [756, 710], [690, 690], [640, 624], [604, 530]],
  far: [[842, 400], [884, 446], [920, 540], [970, 606], [1036, 636], [1084, 666, 1], [1036, 668], [1044, 696, 1], [994, 682], [980, 708, 1], [934, 684], [880, 690], [842, 620], [820, 500]],
  blades: [[196, 646, -0.1, 62, 36], [252, 618, -0.5, 84, 48], [310, 560, -0.8, 112, 64], [366, 482, -0.95, 148, 82], [430, 402, -0.9, 180, 100], [510, 336, -0.68, 196, 108], [590, 296, -0.55, 180, 98], [650, 262, -0.82, 144, 82], [672, 196, -0.95, 116, 66], [712, 142, -0.7, 80, 48]],
  lit: [[752, 116, 1], [696, 150], [662, 244], [594, 290], [522, 318], [448, 372], [382, 452], [324, 550], [256, 626], [200, 650], [290, 634], [366, 536], [452, 436], [560, 372], [654, 316], [700, 200]],
  deep: [[660, 380], [700, 500], [690, 610], [720, 730], [430, 730], [180, 690], [330, 670], [520, 640], [610, 560]],
  bib: [[792, 210], [846, 224, 1], [920, 420], [920, 560], [860, 700], [760, 730], [724, 640], [742, 500], [760, 380], [770, 280]],
  pleats: [[[800, 262], [794, 352], [788, 466], [766, 592], [724, 712]], [[840, 268], [880, 352], [900, 466], [884, 592], [836, 712]]],
  chest: [[700, 262], [730, 340], [784, 398], [842, 408], [886, 384]],
  flank: [[700, 262], [680, 350], [626, 422], [542, 450], [462, 490], [420, 566], [404, 648], [350, 702]],
  trail: [[350, 702], [250, 722], [130, 708], [44, 722]],
  anchor: [806, 398],
};
const REAR = {
  head: [668, 122],
  body: [[640, 44], [584, 80], [560, 150], [548, 250], [504, 342], [446, 430], [404, 530], [352, 622], [270, 660], [196, 640], [150, 590, 1], [120, 622], [136, 678], [210, 716], [330, 726], [480, 724], [640, 724], [756, 712], [806, 640], [828, 530], [836, 430], [806, 336], [774, 268], [764, 200], [768, 140], [742, 80], [700, 46]],
  fluke: [[170, 622], [110, 590], [66, 536], [30, 450, 1], [80, 484], [78, 402, 1], [120, 456], [160, 400, 1], [166, 484], [154, 540], [176, 586], [192, 616]],
  near: [[700, 312], [790, 322], [884, 372], [958, 436], [1014, 520], [1052, 612, 1], [990, 576], [982, 640, 1], [928, 562], [892, 604, 1], [854, 500], [776, 452], [700, 430]],
  far: [[764, 300], [846, 322], [906, 396], [948, 462], [1008, 488], [1052, 524, 1], [1004, 524], [1014, 558, 1], [966, 540], [948, 574, 1], [904, 532], [840, 492], [792, 420]],
  blades: [[196, 646, -0.75, 66, 38], [284, 652, -0.9, 88, 50], [356, 608, -1.02, 116, 66], [412, 520, -1.12, 150, 82], [454, 424, -1.14, 178, 98], [506, 340, -1.2, 196, 106], [546, 250, -1.34, 180, 98], [556, 170, -1.3, 146, 82], [574, 98, -1.02, 116, 66], [622, 56, -0.6, 82, 48]],
  lit: [[640, 48], [588, 84], [566, 156], [554, 254], [512, 346], [454, 434], [412, 536], [358, 628], [286, 668], [392, 636], [466, 544], [528, 440], [578, 330], [590, 190], [616, 100]],
  deep: [[646, 420], [686, 540], [676, 640], [720, 732], [430, 732], [200, 694], [340, 668], [520, 640], [606, 556]],
  bib: [[716, 192], [772, 226, 1], [848, 430], [838, 560], [792, 720], [660, 730], [636, 610], [650, 430], [680, 290]],
  pleats: [[[716, 236], [690, 322], [664, 436], [656, 574], [662, 712]], [[752, 236], [806, 330], [834, 448], [826, 590], [782, 712]]],
  chest: [[590, 196], [650, 286], [736, 344], [800, 340], [832, 300]],
  flank: [[590, 196], [566, 300], [530, 390], [490, 470], [450, 550], [420, 630], [370, 690]],
  trail: [[370, 690], [280, 718], [170, 706], [70, 722]],
  anchor: [752, 348],
};
const BRACE = {
  head: [872, 318], profile: true,
  body: [[872, 216], [792, 248], [712, 288], [610, 320], [500, 378], [396, 456], [306, 526], [232, 528], [184, 470], [160, 392], [134, 344, 1], [104, 372], [112, 456], [154, 566], [216, 656], [306, 712], [450, 728], [620, 724], [760, 712], [860, 668], [916, 590], [946, 500], [962, 424], [990, 372], [996, 296], [950, 234]],
  fluke: [[140, 370], [94, 342], [54, 286], [30, 200, 1], [78, 244], [84, 160, 1], [116, 228], [168, 170, 1], [164, 262], [150, 312], [168, 344], [178, 366]],
  near: [[680, 470], [782, 456], [852, 528], [924, 612], [1026, 650], [1120, 694, 1], [1048, 696], [1066, 726, 1], [996, 716], [984, 744, 1], [916, 722], [894, 746, 1], [826, 724], [752, 704], [690, 646], [656, 540]],
  far: [[900, 440], [968, 476], [1022, 556], [1096, 600], [1176, 652, 1], [1116, 652], [1128, 690, 1], [1062, 676], [1048, 710, 1], [984, 676], [930, 648], [892, 566], [872, 500]],
  blades: [[196, 500, -0.75, 68, 40], [262, 524, -0.5, 90, 52], [330, 506, -0.55, 116, 66], [398, 458, -0.6, 150, 84], [470, 408, -0.65, 180, 100], [552, 356, -0.6, 196, 108], [636, 320, -0.55, 180, 98], [712, 296, -0.65, 146, 82], [780, 266, -0.75, 118, 66], [836, 238, -0.8, 82, 48]],
  lit: [[872, 222], [794, 254], [714, 296], [614, 328], [506, 386], [402, 464], [310, 534], [246, 538], [340, 560], [440, 500], [550, 420], [660, 366], [760, 320], [860, 270]],
  deep: [[760, 470], [770, 580], [750, 660], [790, 732], [430, 732], [230, 670], [380, 660], [560, 640], [690, 560]],
  bib: [[916, 372], [974, 366, 1], [1000, 470], [960, 590], [878, 690], [770, 732], [740, 660], [800, 540], [860, 450]],
  pleats: [[[916, 398], [882, 468], [836, 546], [782, 626], [748, 716]], [[970, 402], [970, 488], [938, 580], [886, 660], [824, 718]]],
  chest: [[760, 280], [806, 372], [866, 448], [930, 466], [972, 440]],
  flank: [[760, 280], [690, 356], [610, 400], [520, 450], [440, 530], [390, 620], [330, 690]],
  trail: [[330, 690], [250, 718], [150, 708], [60, 722]],
  anchor: [846, 500],
};
const PROFILE = {
  head: [892, 236], profile: true,
  body: [[858, 140], [798, 188], [776, 250], [744, 316], [660, 344], [560, 344], [472, 370], [392, 420], [300, 500], [226, 516], [170, 468], [152, 408, 1], [116, 424], [128, 508], [176, 602], [250, 706], [420, 730], [650, 732], [860, 716], [938, 640], [966, 530], [956, 420], [978, 356], [1000, 296], [978, 236], [932, 170]],
  fluke: [[156, 420], [112, 388], [72, 330], [48, 246, 1], [96, 290], [102, 206, 1], [134, 274], [188, 216, 1], [184, 308], [168, 358], [182, 392], [196, 416]],
  near: [[688, 388], [786, 386], [842, 440], [884, 494], [960, 516], [1046, 548, 1], [972, 546], [992, 578, 1], [916, 556], [898, 588, 1], [830, 558], [742, 520], [674, 456]],
  far: [[862, 468], [930, 492], [976, 572], [1074, 650, 1], [1014, 650], [1022, 694, 1], [946, 662], [892, 640], [862, 556]],
  blades: [[188, 484, -0.8, 84, 46], [262, 512, -0.55, 108, 60], [330, 480, -0.55, 138, 76], [404, 428, -0.5, 172, 92], [486, 384, -0.4, 202, 108], [568, 362, -0.3, 220, 116], [650, 356, -0.22, 212, 110], [724, 342, -0.34, 184, 96], [786, 284, -0.66, 146, 78], [828, 214, -0.85, 104, 58]],
  lit: [[852, 166], [808, 240], [758, 318], [662, 348], [562, 352], [478, 378], [398, 428], [306, 508], [240, 530], [330, 540], [430, 470], [540, 410], [680, 398], [790, 368], [846, 290], [884, 190]],
  deep: [[780, 470], [760, 580], [790, 660], [830, 732], [420, 734], [200, 620], [380, 650], [560, 630], [690, 560]],
  bib: [[930, 330], [990, 320, 1], [976, 440], [972, 560], [930, 660], [852, 732], [806, 660], [850, 540], [890, 430]],
  pleats: [[[928, 344], [906, 420], [874, 500], [850, 600], [822, 714]], [[982, 340], [962, 440], [960, 540], [928, 650], [866, 718]]],
  chest: [[808, 250], [846, 350], [890, 428], [940, 444], [966, 420]],
  flank: [[808, 250], [740, 344], [650, 420], [560, 450], [470, 500], [400, 580], [340, 660]],
  trail: [[340, 660], [260, 700], [170, 712], [70, 724]],
  anchor: [920, 438],
};
const POSES = { sit: SIT, rear: REAR, brace: BRACE, profile: PROFILE };
const onNeck = (Q, x, y, k = HEAD_K) => [Q.head[0] + (x - 640) * k, Q.head[1] + (y - 250) * k, k];

// the whole figure as flat shapes (design space), for the ghost's scan lines. Head at yaw 0.3; headPoint places a head drawing point on it
const POSE = turn({ yaw: 0.3 });
const headPoint = (x, y, z = 0) => onNeck(SIT, ...POSE(x, y, z)).slice(0, 2);
const onHead = (pts) => pts.map(([x, y]) => headPoint(x, y));
export const PARTS = { body: SIT.body, head: onHead(SKULL) };

// the roar as one smooth bend of the whole drawing: neck stretched and arched, chest swelled, flippers braced, tail lifted
const roarBend = (r = 0) => (x, y) => {
  const up = Math.max(0, (500 - y) / 400), chest = Math.exp(-((x - 830) ** 2 + (y - 470) ** 2) / 26000), tail = Math.max(0, (300 - x) / 260), hand = Math.max(0, Math.min(1, (x - 880) / 120)) * Math.max(0, Math.min(1, (y - 420) / 160));
  return [x + r * (72 * chest - 46 * up + 44 * hand), y - r * (64 * up + 120 * tail), 1];
};
// where the mouth, eyes and chest of the figure land on the sheet: pass the same options as to figure()
export function anchors(o = {}) {
  const e = express(o), Q = POSES[o.pose ?? "sit"], side = Q.profile && e.gape, T = side ? sideTurn(e) : turn({ ...e, yaw: e.yaw ?? 0.34 }), W = roarBend(e.roar), S = stand(o);
  const on = (X, Y) => S(...W(X, Y)).slice(0, 2), at = (x, y, z) => on(...onNeck(Q, ...T(x, y, z), e.headK ?? HEAD_K));
  return { at, mouth: side ? at(862, 362, 0) : at(640, 296 + 16 * e.grin, 24), eyes: side ? [at(708, 212, 0)] : [at(580, 198, 14), at(700, 198, 14)], chest: on(800, 420), crest: Q.blades.map(([x, y, a, L]) => on(x + Math.sin(a) * L * 0.6, y - Math.cos(a) * L * 0.6)) };
}

// count: how many blades have punched out, tail first; the one arriving overshoots
function crestBack(P, Q, o) {
  const { charge, glow, rim, t, dim, count = Q.blades.length } = o, n = Q.blades.length, lit = (i) => Math.max(0, Math.min(1, charge * n - i));
  const out = (i) => { const u = Math.max(0, Math.min(1, count - i)) - 1; return count >= n ? 1 : u <= -1 ? 0 : 1 + 2.7 * u ** 3 + 1.7 * u * u; };
  // side on there is only the one row, so that it can be counted
  if (!Q.profile) Q.blades.forEach(([x, y, a, L, w], i) => { if (i > 0 && out(i) > 0) blade(P, x + 26, y - 4, a + 0.42, L * 0.62 * out(i), w * 0.56, { bend: -0.14, z: 0, glow, lit: dim ? 0 : lit(i) * 0.35, dim }); });
  Q.blades.forEach(([x, y, a, L, w], i) => { const k = out(i); if (k > 0) blade(P, x, y, a, L * k, w * Math.min(1, k), { bend: -0.16, z: 0, glow, rim, ink: 3, dim, lit: lit(i) * (0.92 + 0.08 * Math.sin(t * 17 + i)) }); });
}

// white water breaking round the waterline: one ragged line of heaps, no two alike, its shadow and reflection under it
export function foam(P, o = {}) {
  const { x = 640, y = 712, w = 560, t = 0, a = 1, n = 16, seed = 0, day = false } = o, u0 = w / 560;
  if (a <= 0.01 || w < 8) return;
  P.fill(circle(x, y + 17 * u0, w * 1.02, 19 * u0, 24), { col: day ? "#14628c" : "#030720", a1: (day ? 0.4 : 0.6) * a, soft: 13 * u0, wob: 0 });
  const size = Array.from({ length: n }, (_, i) => 0.35 + hash(i + seed + 2) ** 2 * 1.5), sum = size.reduce((p, q) => p + q, 0);
  const top = [], heaps = [];
  let X = x - w * 1.08;
  size.forEach((z, i) => {
    const r = (z / sum) * w * 1.08, C = X + r, u = (C - x) / w, k = (t * (0.5 + 0.5 * hash(i + 2)) + hash(i + seed + 5)) % 1;
    const h = (10 + 62 * hash(i + seed + 9) ** 2) * u0 * (0.55 + 0.45 * Math.sin(k * 3.14)) * (1 + 0.4 * Math.abs(u));
    const d = (u < 0 ? -1 : 1) * (hash(i + seed + 31) > 0.72 ? -1 : 1), kind = Math.floor(hash(i + seed + 47) * 3);
    // a curled lip, a leaning tooth, or two low humps
    const shape = kind === 0 ? [[-0.9, 0.2], [-0.25, 0.85], [0.35, 1], [0.85, 0.6, 1], [0.34, 0.62], [0.5, 0.24], [0.92, 0.1, 1]]
      : kind === 1 ? [[-0.8, 0.14], [-0.2, 0.42], [0.55, 1.1, 1], [0.34, 0.5], [0.8, 0.18]]
      : [[-0.85, 0.12], [-0.45, 0.46], [-0.05, 0.16, 1], [0.4, 0.58], [0.85, 0.14]];
    const pts = shape.map(([p, q, c]) => [C + p * r * d, y - h * q, c ?? 0]);
    top.push(...(d > 0 ? pts : pts.reverse()));
    heaps.push({ C, r, h, d, k, i });
    X += 2 * r;
  });
  const q = [[x - w * 1.13, y + 5 * u0, 1], ...top, [x + w * 1.13, y + 5 * u0, 1], [x + w * 0.6, y + 15 * u0], [x, y + 11 * u0], [x - w * 0.6, y + 16 * u0]];
  P.fill(q, { col: day ? "#f2feff" : "#8ea6e6", col2: day ? "#4ab8da" : "#1b286a", grad: [x, y - 46 * u0, x, y + 10 * u0], hard: 0.55, jag: 12 * u0, a1: 0.97 * a, ink: day ? "#1a5c8c" : INK, inkW: 2 * u0, wob: 2.4 * u0, tex: 0.5 });
  for (const { C, r, h, d, k, i } of heaps) {
    P.line([[C - r * 0.7 * d, y - h * 0.3], [C - r * 0.1 * d, y - h * 0.8], [C + r * 0.45 * d, y - h * 0.86]], [0, (2 + 4 * hash(i + seed)) * u0, 0], "#eef4ff", { a1: a });
    if (i % 2) P.line([[C - r * 0.8, y - 1], [C - r * 0.1, y - h * 0.3], [C + r * 0.7, y + 3 * u0]], [0, 2.4 * u0, 0], "#d4e2ff", { clip: q, a1: 0.8 * a });
    for (let j = 0; j < 3; j++) { const v = hash(i * 4 + j + seed), f = (k + v) % 1; P.fill(circle(C + d * r * (0.3 + 2 * f * v), y - h - 46 * u0 * Math.sin(f * 3.14) * v, (1 + 3.4 * v) * u0, undefined, 6), { col: "#e2ecff", a1: a * (1 - f), wob: 0 }); }
  }
  for (let i = 0; i < 26; i++) { const v = hash(i + seed + 90), X = x + (hash(i + seed + 70) * 2 - 1) * w * 1.05, Y = y + (14 + 62 * v) * u0, L = (16 + 80 * hash(i)) * u0 * (1 - 0.5 * v); P.line([[X - L, Y], [X + 6 * Math.sin(t * 3 + i), Y + 2 * u0], [X + L, Y]], [0, (4.4 - 2.4 * v) * u0, 0], day ? (i % 3 ? "#2a86b4" : "#eafcff") : i % 3 ? "#5f7ac4" : "#a9c0f4", { a1: (0.75 - 0.4 * v) * a }); }
}

// before the rise: only the crest shows, each blade cutting the surface by itself. (x, y) middle of the waterline, rise 0..1
export function fins(P0, o = {}) {
  const { x = 640, y = 500, s = 1, rise = 1, charge = 0, t = 0, glow = GLOW, rim = RIM } = o, P = thin(P0, weight(s));
  P0.with((px, py) => [x + (px - 640) * s, y + (py - 712) * s, s], () => {
    // [x, height, lean, width per height, bend], tail first
    [[190, 62, -0.82, 0.7, -0.24], [318, 118, -0.66, 0.5, -0.1], [462, 168, -0.3, 0.62, -0.2], [628, 252, -0.52, 0.52, -0.14], [800, 214, -0.24, 0.66, -0.22], [944, 148, -0.56, 0.42, -0.08], [1076, 90, -0.2, 0.6, -0.18]].forEach(([X, L, a, k, bend], i) => {
      const u = Math.max(0, Math.min(1, rise * 1.6 - (6 - i) * 0.1)), Y = 712 + 5 * Math.sin(t * 5 + i * 1.7);
      if (u <= 0) return;
      // the sea hides whatever is under it
      P0.with((px, py) => [px, Math.min(py, Y + 4), 1], () => blade(P, X, Y + 8, a, L * u, L * k, { bend, z: 0, glow, rim, ink: 3.4, lit: Math.max(0, Math.min(1, charge * 7 - i)) }));
      const w = L * k * 0.5;
      // its own wake, then the bow wave thrown off its leading edge
      for (const [m, c] of [[-1, "#7f9ae0"], [1, "#c6d8ff"]]) P.line([[X + w * 0.9, Y], [X - w * 1.4, Y + m * 9 + 6], [X - w * 3.2 - 60, Y + m * 26 + 12]], [0, 6, 0], c, { a1: 0.85 });
      // a low torn wedge of white water, peeling back from the edge
      const q = [[X - w * 2.2, Y + 8, 1], [X - w * 0.9, Y - 1], [X - w * 0.5, Y - 9, 1], [X - w * 0.1, Y - 2], [X + w * 0.5, Y - 15, 1], [X + w * 0.7, Y - 4], [X + w * 1.3, Y - 9, 1], [X + w * 1.25, Y], [X + w * 2, Y + 7, 1], [X + w * 0.3, Y + 11]];
      P.fill(q, { col: "#a9c0f4", col2: "#2c449a", grad: [X, Y - 14, X, Y + 8], hard: 0.6, jag: 6, ink: INK, inkW: 2, wob: 2.6 });
      P.line(q.slice(1, 7), [0, 3.4, 0], "#f4f8ff");
      for (let j = 0; j < 9; j++) { const f = (t * 2 + hash(i * 7 + j)) % 1; P.fill(circle(X + w * (1.1 - hash(j + i) * 2.6 * f), Y - 8 - 58 * hash(j + 3) * Math.sin(f * 3.14), 1.2 + 2.8 * hash(j), undefined, 6), { col: "#e2ecff", a1: 1 - f, wob: 0 }); }
    });
  });
}

// the head breaking the sea: the same face at three-quarter, still asleep, then one eye and the other. (x, y) the chin, open 0..1
export function surfacing(P0, o = {}) {
  const { x = 640, y = 600, s = 1.45, open = 1, look = [0, 0], t = 0, rim = RIM, glow = GLOW } = o, P = thin(P0, weight(s));
  const e = { expression: "calm", yaw: 0.6, pitch: 0.04, grin: 0.02, brow: 1, open, look, t, rim, glow, eyes: 1.7, noCrest: true, farHorn: 0.72 };
  P0.with((px, py) => [x + (px - 640) * s, y + (py - 390) * s, s], () => {
    for (const [bx, by, a, L] of [[318, 398, -1.2, 96], [388, 344, -1.0, 140], [462, 274, -0.82, 160], [548, 188, -0.56, 150]]) blade(P, bx, by, a, L, L * 0.5, { z: 0, rim, glow, bend: -0.16 });
    // the back of the neck, going down into the water
    const neck = [[300, 470, 1], [356, 376], [440, 296], [540, 230], [650, 200], [760, 300], [780, 470, 1]];
    P.fill(neck, { col: HIDE.base, col2: HIDE.deep, grad: [480, 280, 560, 440], ink: INK, inkW: 4, rim, rimW: 9, rimDir: [-0.6, -0.8], tex: 0.5 });
    spots(P, neck, 440, 370, 110, 70, 30, 401);
    head(P, e);
    P.with(turn(e), () => {
      // a sleeping lid is one lashed curve
      if (open < 0.04) for (const m of [(p) => p, (p) => p.map(([px, py]) => [1280 - px, py])]) {
        P.line(m([[544, 192], [574, 212], [610, 214]]), [2, 8, 3], INK, { z: 16 });
        for (const q of [[[556, 202], [546, 214], [540, 226]], [[574, 212], [570, 224], [568, 238]], [[592, 215], [596, 227], [600, 240]]]) P.line(m(q), [5, 3, 0], INK, { z: 16 });
      }
      // the sea running off its brows
      for (let i = 0; i < 26; i++) { const k = (t * (1.3 + hash(i)) + hash(i + 3)) % 1, X = (i % 2 ? 540 : 660) + 80 * hash(i + 8), Y = 150 + 40 * hash(i + 5) + k * k * 210; P.line([[X, Y], [X + 1, Y + 8 + 34 * k]], [0, 4.6, 1.2], "#d4e8ff", { z: 36, a1: 1 - k }); }
    });
  });
}

// the teeth and lower lip of the open jaws, drawn again over the root of the beam. Same options as figure()
export function mouthFront(P0, o = {}) {
  const e = express(o), P = thin(P0, weight(e.s ?? 1));
  P0.with(stand(e), () => atNeck(P, e, () => P.with(sideTurn(e), () => jaw(P, e))));
}
const breath = (e) => (e.breath ?? 2) * Math.sin((e.t ?? 0) * 1.8);
// the head's place on the neck, breathing
function atNeck(P, e, draw) {
  const Q = POSES[e.pose ?? "sit"], dy = breath(e);
  P.with((x, y) => [x, y + dy], () => P.with((x, y) => onNeck(Q, x, y, e.headK ?? HEAD_K), draw));
}

// the jaws wide for the beam: a solid wedge hinged at the cheek, dropped along the snout, teeth on its edge
const HINGE = [722, 330];
const dropped = (pts, a = 0.6) => pts.map(([x, y, c]) => [HINGE[0] + x * Math.cos(a) - y * Math.sin(a), HINGE[1] + x * Math.sin(a) + y * Math.cos(a), c ?? 0]);
function jaw(P, o) {
  const glow = o.glow ?? GLOW;
  const q = dropped([[-26, -8], [44, 2], [176, -8, 1], [190, 12], [162, 44], [96, 66], [16, 62], [-40, 24]]);
  P.fill(q, { z: 30, col: PAL.light, col2: HIDE.deep, grad: [760, 370, 730, 460], ink: INK, inkW: 5, shade: HIDE.deep, shadeW: 20, rim: o.rim ?? RIM, rimW: 7, rimDir: [-0.4, 0.9], tex: 0.4 });
  P.fill(dropped([[14, 6], [60, 10], [172, -2, 1], [150, 16], [60, 26], [12, 22]]), { z: 30, col: "#8c3a62", col2: "#3a0c2a", grad: [760, 350, 750, 400], ink: INK, inkW: 2 });
  for (const [u, h] of [[168, 34], [142, 18], [116, 22], [90, 18], [64, 14]]) P.fill(dropped([[u - 10, 2, 1], [u + 3, -h, 1], [u + 10, 1, 1]]), { z: 31, col: "#f2f0ea", ink: INK, inkW: 2 });
  P.fill(circle(786, 350, 44, 30, 14), { z: 31, col: hdr(glow, 1.4), add: 1, soft: 30, a1: 0.8, wob: 0 });
}

// side on the head swings on a real neck: pitching down it reaches forward, so it never sinks into its own shoulders
const sideTurn = (e) => turn({ roll: e.roll ?? 0, dx: 95 * Math.max(0, e.roll ?? 0) });
// the body's outline with its head end hung on the head, wherever that is: one unbroken line from skull to shoulder
function neckline(Q, e) {
  if (!Q.profile) return Q.body;
  const T = sideTurn(e), at = (x, y) => onNeck(Q, ...T(x, y, 0), e.headK ?? HEAD_K).slice(0, 2);
  const brace = Q === BRACE, body = Q.body.slice(brace ? 2 : 3, brace ? -3 : -3), nape = at(516, 180), [bx, by] = body[0];
  return [[(nape[0] + bx) / 2 - 8, (nape[1] + by) / 2 - 6], ...body, at(732, 352), at(640, 300), at(600, 170), nape];
}

// the head side on, facing right: the short round muzzle, one eye, both antlers, the far one smaller
function profileHead(P, o) {
  const { rim = RIM, glow = GLOW, grin = 0, t = 0, eyes = 1.4 } = o, open = Math.max(0, Math.min(1, grin - 0.1)) * 46;
  // both antlers root on the crown, above the brow ridge
  const antler = (rx, ry, k) => P.with((x, y) => { const u = (x - 566) * k, v = (y - 146) * k; return [rx + u * 0.825 - v * 0.565, ry + u * 0.565 + v * 0.825, k]; }, () => horns(P, { rim, sides: [(p) => p] }));
  antler(742, 130, 0.66);
  if (o.gape) P.fill([[706, 318, 1], [896, 306, 1], ...dropped([[172, -6], [40, 6]])], { col: "#4a1032", col2: "#10040f", grad: [860, 330, 730, 380], ink: INK, inkW: 4 });
  const skull = [[560, 400], [494, 320], [488, 220], [522, 142], [596, 102], [678, 100], [742, 134], [776, 188], [806, 206], [854, 218], [890, 248], [898, 290], [880, 320], [830, 334], [774, 338], [728, 354], [668, 388]];
  if (!o.gape && open > 2) {
    const jaw = [[746, 318, 1], [806, 334 + open * 0.3], [866, 318 + open, 1], [846, 348 + open], [790, 366 + open * 0.8], [724, 356]];
    P.fill([[742, 310, 1], [884, 308, 1], [868, 320 + open, 1], [800, 334 + open * 0.4]], { col: "#3a0c2a", ink: INK, inkW: 3 });
    P.fill(jaw, { col: PAL.light, col2: PAL.dark, grad: [800, 330, 800, 380], ink: INK, inkW: 4 });
  }
  P.fill(skull, { col: PAL.fur, col2: HIDE.deep, grad: [620, 200, 660, 390], ink: INK, inkW: 4.6, shade: HIDE.deep, shadeW: 26, rim, rimW: 10, rimDir: [-0.5, -0.85], tex: 0.45 });
  // no line where the throat runs into the neck
  P.fill([[494, 232], [530, 240], [574, 326], [670, 364], [722, 346], [736, 368], [668, 404], [560, 410], [484, 320]], { col: HIDE.base, col2: PAL.fur, grad: [560, 400, 600, 300], soft: 7, wob: 0 });
  P.fill([[504, 214], [548, 140], [616, 108], [704, 114], [756, 160], [690, 142], [604, 152], [546, 200], [520, 270]], { clip: skull, col: HIDE.lit, tex: 0.5 });
  P.fill([[500, 320], [590, 330], [700, 316], [760, 350], [660, 400], [540, 400]], { clip: skull, col: HIDE.deep, a1: 0.8 });
  spots(P, skull, 590, 240, 80, 100, 30, 401);
  const pad = [[752, 252], [794, 228], [850, 230], [888, 258], [894, 294], [874, 322], [826, 334], [776, 332], [748, 300]];
  P.fill(pad, { col: PAL.pale, col2: PAL.light, grad: [820, 260, 824, 326], hard: 0.75, jag: 8, ink: INK, inkW: 3, shade: PAL.dark, shadeW: 14, tex: 0.3 });
  for (const [x, y] of [[798, 272], [818, 268], [838, 272], [794, 290], [814, 288], [836, 292], [806, 308], [828, 310], [854, 300]]) P.fill(circle(x, y, 2.8, 2.4, 6), { col: INK });
  P.fill([[844, 222, 1], [880, 228], [898, 250], [886, 272], [862, 264], [848, 244]], { col: "#0b0e22", col2: "#3a4474", grad: [870, 268, 870, 228], hard: 0.6, ink: INK, inkW: 3.4, rim: "#aab8e6", rimW: 4, rimDir: [-0.3, -0.95] });
  P.line([[872, 254], [884, 258], [890, 248]], [2, 7, 1], "#02030a");
  P.line([[882, 316], [826, 328], [772, 322], [734, 298]], [2, 5, 5, 0], INK);
  if (o.gape) { for (const [x, y, dy] of [[866, 320, 38], [838, 328, 20], [812, 329, 22], [786, 326, 18], [760, 320, 14]]) P.fill([[x - 10, y, 1], [x + 2, y + dy, 1], [x + 10, y, 1]], { col: "#f2f0ea", ink: INK, inkW: 2 }); jaw(P, o); }
  else if (open > 2) for (const [x, y, dy] of [[860, 320, 22], [832, 327, 14], [806, 327, 12], [780, 323, 10]]) P.fill([[x - 8, y, 1], [x + 2, y + dy, 1], [x + 8, y, 1]], { col: "#f2f0ea", ink: INK, inkW: 1.8 });
  // the same scowl as head on: a deep socket, a slit of white light, and one heavy broken ridge of brow jutting over it
  P.fill(circle(704, 208, 82, 52, 14), { clip: skull, col: HIDE.deep, a1: 0.95, soft: 14 });
  const almond = [[650, 196, 1], [690, 198], [728, 208], [764, 226, 1], [728, 230], [688, 222]];
  P.fill(almond, { col: "#f2fcff", col2: "#4aa4f0", grad: [700, 196, 710, 232], ink: INK, inkW: 4.6 });
  P.fill(circle(712, 216, 3.4, 12, 8), { clip: almond, col: "#0a1650", a1: 0.8 });
  P.fill(circle(710, 214, 84, 36, 14), { col: hdr(glow, 0.6), add: 1, soft: 34, a1: 0.34 * eyes, wob: 0 });
  const ridge = [[592, 150, 1], [620, 136], [646, 148, 1], [668, 138], [700, 164, 1], [722, 160], [746, 186, 1], [766, 186], [794, 212], [806, 238, 1], [774, 226], [736, 210], [692, 196], [648, 188], [612, 176]];
  P.fill(ridge, { col: HIDE.lit, col2: HIDE.dark, grad: [690, 144, 700, 204], hard: 0.8, jag: 10, ink: INK, inkW: 3.4, shade: HIDE.deep, shadeW: 16, rim: PAL.pale, rimW: 5, rimDir: [0, -1], tex: 0.45 });
  for (const q of [[[646, 149], [662, 168], [662, 188]], [[700, 165], [714, 184], [716, 202]], [[746, 187], [756, 204], [762, 220]]]) P.line(q, [1, 4, 0], INK, { clip: ridge });
  // under-eye folds, and the lip drawn up off the teeth
  P.line([[656, 226], [700, 244], [752, 244]], [0, 3.4, 0], INK);
  P.line([[668, 240], [702, 258], [736, 260]], [0, 2.6, 0], INK, { a1: 0.8 });
  P.line([[806, 222], [792, 208], [778, 204]], [2, 3, 0], INK);
  P.line([[560, 222], [576, 214], [582, 230], [570, 240]], [1, 6, 5, 1], INK);
  for (let i = 0; i < 7; i++) { const w = 4 * Math.sin(t * 3 + i * 1.4); P.line([[806 + 9 * i, 272 + 8 * i], [878 + 9 * i, 288 + 18 * i + w], [884 + 18 * i, 350 + 24 * i + 3 * w]], [3.6, 2.4, 0], "#e4ebff", { a1: 0.95 }); }
  // the jaw's one line, and three soft tufts of fur behind it
  P.line([[600, 320], [648, 356], [702, 362], [748, 342], [786, 334]], [0, 4, 4.6, 3, 0], INK);
  for (const [x, y, k] of [[604, 300, 1], [628, 338, 0.82], [574, 260, 0.7]]) P.fill([[x + 16 * k, y - 12 * k], [x - 22 * k, y + 2 * k], [x - 58 * k, y + 30 * k + 3 * Math.sin(t * 4 + x), 1], [x - 16 * k, y + 22 * k], [x + 14 * k, y + 14 * k]], { col: PAL.light, col2: PAL.fur, grad: [x, y, x - 50 * k, y + 26 * k], ink: INK, inkW: 2 });
  antler(682, 120, 0.96);
  for (const [x, y, L] of [[690, 104, 56], [736, 134, 34]]) blade(P, x, y, 0.3, L, L * 0.62, { z: 0, ink: 2, rim, glow, bend: -0.1 });
  barnacles(P, 556, 300, 4, 8, 60);
}

// the pup becoming the colossus (and back), k 0..1: one silhouette from the first frame, its head shrinking into the body that
// grows under it, then blades, horns and chain. (x, y) the waterline at full size s
export function morph(P, o = {}) {
  const { y = 712, s = 1, k = 1, t = 0 } = o;
  const grow = smooth(0, 0.68, k), size = mix(0.14, s, grow), headK = mix(1.5, HEAD_K, smooth(0.2, 0.68, k)), colour = smooth(0.08, 0.5, k);
  // small, it is centred on the pup's spot; grown, its waterline is
  const x = (o.x ?? 640) - 160 * size * (1 - grow);
  const lit = 1 - smooth(0.86, 1, k), rim = mixc(o.rim ?? RIM, [1.5, 2.3, 2.9], lit);
  if (lit > 0.01) P.fill(circle(x + 30 * size, y - 300 * size, 420 * size + 40, 360 * size + 30, 20), { col: [0.22, 0.6, 1.5], add: 1, soft: 130 * size + 34, a1: 0.6 * lit, wob: 0 });
  figure(P, { x, y, s: size, t, day: o.day, expression: "calm", open: 0.95 - 0.2 * colour, brow: mix(2, 0, colour), grin: 0.04, charge: 0, morph: colour, headK, rim, eyes: 0.9, horns: back(ramp(0.5, 0.84, k)), chainK: ramp(0.8, 0.96, k), blades: ramp(0.28, 0.68, k) * 10 });
  // a spark where each new part breaks out
  for (const [at, px, py] of [[0.3, 196, 640], [0.38, 310, 560], [0.46, 430, 402], [0.54, 590, 296], [0.62, 696, 172], [0.68, 776, 60], [0.82, 806, 398]]) {
    const u = (k - at) / 0.09; if (u < 0 || u > 1) continue;
    const X = x + (px - 560) * size, Y = y + (py - 712) * size, R = (60 + 190 * u) * size;
    for (const a of [0.2, 1.25, 2.3, 3.35, 4.4, 5.45]) P.line([[X + Math.cos(a) * R * 0.35, Y + Math.sin(a) * R * 0.35], [X + Math.cos(a) * R, Y + Math.sin(a) * R]], [0, 7 * (1 - u), 0], [1.7, 2.4, 3], { wob: 0 });
  }
}

const back = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
const young = (m) => (m >= 0.99 ? PAL : { ...PAL, fur: mixc("#cdd3e2", PAL.fur, m), dark: mixc("#a2abc4", PAL.dark, m), light: mixc("#e6e9f4", PAL.light, m), pale: mixc("#fbfcff", PAL.pale, m) });
export function figure(P0, o = {}) {
  const e = express(o), { t = 0, s = 1 } = e, rim = e.rim ?? RIM, glow = e.glow ?? GLOW, charge = e.charge ?? 0, power = e.power ?? charge;
  const P = thin(P0, weight(s)), Q = POSES[e.pose ?? "sit"];
  // morph 0: the pup's pale coat; 1: the abyss hide. headK, horns, chainK: the parts still growing
  // day 0..1: the same hide with the sun on it; plain: no mottling
  const { morph: m = 1, horns: hornK = 1, chainK = 1, day = 0, swing = 4 } = e, pup = m < 0.99;
  const SUN = { [HIDE.base]: "#4f78b0", [HIDE.dark]: "#3a5c92", [HIDE.deep]: "#2a4478", [HIDE.lit]: "#8fc0e4", [HIDE.belly]: "#d8ecf6", [HIDE.bellyDark]: "#8fb4d4" };
  const tone = (c, p) => { const n = pup ? mixc(p, c, m) : c; return day ? mixc(n, SUN[c] ?? n, day) : n; };
  const C = { base: tone(HIDE.base, "#d3dae9"), dark: tone(HIDE.dark, "#b2bcd6"), deep: tone(HIDE.deep, "#8791b4"), lit: tone(HIDE.lit, "#f2f5fd"), belly: tone(HIDE.belly, "#f4f6fb"), bellyDark: tone(HIDE.bellyDark, "#bdc5dd") };
  const pal = day ? { ...young(m), fur: mixc(young(m).fur, "#5a80b4", day), dark: mixc(young(m).dark, "#40629a", day), light: mixc(young(m).light, "#8cb4dc", day), pale: mixc(young(m).pale, "#dceaf6", day) } : young(m);
  const skin = { col: C.base, col2: C.deep, ink: INK, inkW: 4.2, shade: C.deep, shadeW: 30, rim, rimW: 10, tex: 0.45, rimDir: [-0.7, -0.7] };
  const far = { ...skin, col: C.dark, rimDir: [0.9, -0.4], rimW: 7 };
  const breathe = breath(e), sway = (i) => swing * Math.sin(t * 2.2 - i * 0.7);
  const claws = (pts) => { for (const [x, y] of pts) P.fill([[x - 16, y - 12], [x - 2, y - 8], [x + 13, y + 7, 1], [x - 8, y + 1]], { col: "#eceaf2", ink: INK, inkW: 2.2 }); };
  // the sharp corners of a flipper are its toes: a rib to each, and a claw on it
  const toes = (q) => q.filter((p) => p[2]).slice(0, 3);
  const ribs = (q, lit) => { const r = q[0]; toes(q).forEach(([x, y], i) => { const a = [r[0] + 40 - 18 * i, r[1] + 60 + 30 * i], mid = [(a[0] + x) / 2 + 14, (a[1] + y) / 2 - 8]; P.line([a, mid, [x - 8, y - 4]], [0, 5, 0], INK, { clip: q }); if (lit) P.line([[a[0] - 8, a[1] - 4], [mid[0] - 8, mid[1] - 4], [x - 16, y - 8]], [0, 3, 0], lit, { clip: q }); }); };
  P0.with(stand(e), () => P0.with(roarBend(e.roar), () => {
    // behind: far flipper, then the crest, whose roots the body covers
    P.fill(Q.far, far);
    ribs(Q.far, C.base);
    claws(toes(Q.far).map(([x, y]) => [x - 2, y]));
    crestBack(P, Q, { charge, glow, rim, t, dim: e.dim, count: e.blades });
    const fk = Q.fluke, root = fk[0];
    P.fill(fk, { ...skin, col: C.dark, rimDir: [-0.5, -0.85] });
    for (const [x, y] of toes(fk)) P.line([[root[0] - 2, root[1] - 16], [(root[0] + x) / 2 - 8, (root[1] + y) / 2], [x + 8, y + 6]], [7, 3.6, 0], INK, { clip: fk });
    const BODY = neckline(Q, e);
    P.fill(BODY, { ...skin, col2: C.dark, grad: [500, 380, 620, 700] });
    // planes: lit back, shadowed flank
    P.fill(Q.lit, { clip: BODY, col: C.lit, tex: 0.5 });
    P.fill(Q.deep, { clip: BODY, col: C.deep, a1: 0.85 });
    if (!pup && !day && !e.plain) { spots(P, BODY, 420, 540, 290, 150, 120, 31); spots(P, BODY, 640, 330, 100, 160, 40, 77); }
    // the pleated chest, throat to water
    const bib = Q.bib;
    P.fill(bib, { clip: BODY, col: C.belly, col2: C.bellyDark, grad: [870, 420, 740, 640], hard: 0.55, jag: 26, ink: INK, inkW: 3, shade: C.bellyDark, shadeW: 26, tex: 0.45 });
    for (let j = 0; j < 7; j++) {
      // the chest swells with each breath
      const u = j / 6, q = Q.pleats[0].map(([a, b], i) => [mix(a, Q.pleats[1][i][0], u) + breathe * 0.8 * Math.sin((i / 4) * 3.14), mix(b, Q.pleats[1][i][1], u)]);
      P.line(q.map(([a, b]) => [a + 6, b + 2]), [0, 6, 10, 6, 0], C.bellyDark, { clip: BODY, a1: 0.85 });
      P.line(q, [0, 3.4, 5.4, 3.4, 0], INK, { clip: BODY });
      P.line(q.map(([a, b]) => [a - 5, b]), [0, 1.6, 3, 1.6, 0], tone("#c9d4f4", "#ffffff"), { clip: BODY });
      const k = power * (1 - 0.05 * j);
      const up = q.filter(([, b]) => b >= 720 - 480 * Math.min(1, power * 1.2));
      if (k > 0.02 && up.length > 1) { P.line(up, [0, 14, 18, 14], hdr(glow, 0.8), { clip: BODY, add: 1, soft: 9, a1: 0.5 * k }); P.line(up, [0, 3.4, 4, 3.4], hdr(glow, 2), { clip: BODY, a1: k }); }
    }
    P.line(BODY.slice(-9, -1), [0, 4, 4, 0], rim, { a1: 0.6 });
    P.with((x, y) => [x, y + breathe], () => {
      if (chainK > 0) P.with((x, y) => [x, y - 300 * (1 - chainK) ** 2], () => {
        // each run swings behind the one above it
        const chest = Q.chest.map(([x, y], i) => [x + sway(i) * Math.min(1, i / 2) * 0.6, y + Math.abs(sway(i)) * 0.5]), flank = Q.flank.map(([x, y], i) => [x + sway(i + 2) * Math.min(1, i / 3), y]), on = chainK < 1 ? {} : { clip: BODY };
        // each run casts on the hide under it and goes out of sight round the body
        if (on.clip) for (const q of [chest, flank]) P.line(q.map(([x, y]) => [x + 9, y + 13]), [6, 30, 28, 8], C.deep, { ...on, a1: 0.75 });
        chain(P, chest, 15, { rim, ...on });
        chain(P, flank, 15, { rim });
        chain(P, [flank.at(-1), ...Q.trail.slice(1)], 15, { rim });
        anchor(P, Q.anchor[0] + sway(3), Q.anchor[1], 0.78, 0.02 * sway(5), { rim });
      });
      barnacles(P, 610, 330 + (Q.profile ? 90 : 0), 10, 10, 20); barnacles(P, 420, 560, 8, 9, 120); barnacles(P, 556, 660, 5, 8, 220);
    });
    // the near flipper, a prop planted on the sea
    P.fill(Q.near, { ...skin, col2: C.dark, grad: [640, 440, 860, 720], shadeW: 36 });
    const [p0, , p2, p3, p4] = Q.near;
    P.line([[p0[0] + 30, p0[1] + 14], [p2[0] - 26, p2[1] + 6], [p3[0] - 16, p3[1] + 2], [p4[0] - 10, p4[1] + 14]], [0, 26, 16, 0], C.lit, { clip: Q.near, a1: 0.8 });
    if (!pup && !e.plain) spots(P, Q.near, p0[0] + 62, p0[1] + 114, 70, 110, 30, 171);
    ribs(Q.near, C.lit);
    claws(toes(Q.near).map(([x, y]) => [x - 2, y]));
    const [hx, hy] = Q.head;
    // the chin's cast shadow seats the head on the neck
    P.with((x, y) => [x, y + breathe], () => P.fill(circle(hx + 22, hy + 114, 92, 40, 18), { clip: BODY, col: C.deep, a1: 0.7, soft: 12 }));
    atNeck(P, e, () => { if (Q.profile) P.with(sideTurn(e), () => profileHead(P, e)); else head(P, { ...e, yaw: e.yaw ?? 0.34, noCrest: true, pal, young: pup || e.plain, hornK }); });
    // no line where the back of the skull runs into the neck
    if (Q.profile) P.with((x, y) => [x, y + breathe], () => P.fill(circle(hx - 80, hy + 66, 50, 70, 18), { clip: BODY, col: C.base, col2: C.dark, grad: [hx - 80, hy, hx - 80, hy + 140], soft: 12, wob: 0 }));
    if (!pup && !Q.profile) P.with((x, y) => [x + hx - 776, y + hy - 204 + breathe], () => { for (const [x0, y0, x1, y1, w] of [[712, 252, 690, 356, 22], [846, 264, 868, 340, 18]]) frond(P, [x0, y0], [x1 + sway(4), y1], w, { t, seed: x0, rim }); });
    // the sea coming off it in whole sheets
    if (e.sheet) for (let i = 2; i < 8; i++) {
      const [x, y] = Q.blades[i], k = (t * (0.8 + 0.5 * hash(i)) + hash(i + 3)) % 1, X = x + 34 + 30 * hash(i + 8), Y = y - 20 + 150 * k, L = 70 + 120 * k, w = 3 + 5 * hash(i + 5);
      P.fill([[X - w * 0.4, Y], [X + w * 0.5, Y + 6], [X + w, Y + L * 0.7], [X + w * 0.4, Y + L, 1], [X + w * 0.2, Y + L * 0.6], [X - w * 0.3, Y + L * 1.2, 1], [X - w * 0.6, Y + L * 0.5]], { clip: BODY, col: "#b4d0ff", col2: "#5a7ad0", grad: [X, Y, X, Y + L], a1: 0.8 * e.sheet * (1 - k * 0.6), wob: 3 });
      P.fill(circle(X + w, Y + L * 1.3, w * 0.8, w * 1.5, 8), { clip: BODY, col: "#e2ecff", a1: e.sheet * (1 - k), wob: 0 });
      P.line([[X, Y + 4], [X + w * 0.5, Y + L * 0.5], [X + w * 0.35, Y + L * 0.96]], [0, 5, 0], "#f4f8ff", { clip: BODY, a1: e.sheet * (1 - k) });
    }
    // sea water still running off it
    if (e.wet) for (let i = 0; i < 60; i++) {
      const [x, y] = [Q.blades[3], Q.blades[5], Q.anchor, [hx - 16, hy + 76], Q.blades[1], Q.near[5]][i % 6], k = (t * (1.1 + hash(i)) + hash(i + 3)) % 1, X = x + 70 * (hash(i + 8) - 0.5), Y = y + k * k * 190;
      P.line([[X, Y], [X, Y + 8 + 26 * k]], [0, 3.6, 1], "#d4e8ff", { a1: e.wet * (1 - k) });
    }
    if (e.foam) foam(P, { x: 560, y: 714, w: 540, t, a: e.foam });
  }));
}

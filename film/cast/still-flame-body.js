// Below the head, in sheet px: trapezius and neck as wide as the jaw, a wrapped chest, the torn oxblood jacket hanging open on
// heavy shoulders, its collar standing in rags. Then the same man to the knee for the signature.
import { hash } from "./seal-head.js";
import { INK, RIM, SHADE, toSheet } from "./still-flame.js";

const RED = { base: "#4e0f19", lit: "#8c2029", hi: "#b4383a", dark: "#2a0811", deep: "#160309", edge: "#d8664f" };
const FUR = { base: "#665f7a", lit: "#8d86a0", dark: "#3b3356", deep: "#201838" };
const CLOTH = { hi: "#f6e9cf", lit: "#cbb89a", base: "#a18a7e", dark: "#5c4560", deep: "#2c1c3a" };
const SKIN = { hi: "#f7d6c0", lit: "#d69f8a", base: "#a56f6a", dark: "#673e5e", deep: "#1f0f2a" };

const fill = (P, q, col, o) => P.fill(q, { col, ...o });
const lines = (P, list, w, col, o) => { for (const l of list) P.line(l, [0, w, w * 0.55, 0], col, o); };
// the flame's edge, only ever on the side that faces it
const rim = (P, q, w, a = 1) => {
  P.line(q, [0, w, w, w * 0.6, 0], RIM, { a1: a });
  P.line(q, [0, w * 3.4, w * 3.6, w * 2.6, 0], RIM, { a1: 0.2 * a, soft: 9, add: 0.8 });
};

// ---- neck ------------------------------------------------------------------------------------------------------------------------
const TRAPS = [[462, 262], [452, 372], [436, 432], [396, 470], [320, 500], [228, 536], [170, 600, 1], [170, 760, 1], [990, 760, 1], [960, 570], [880, 512], [806, 476], [756, 438], [736, 380], [736, 262]];

function neck(P) {
  P.fill(TRAPS, { col: "#575070", col2: FUR.dark, grad: [720, 470, 560, 540], hard: 0.85, jag: 20, ink: INK, inkW: 3, inkV: 2 });
  const c = { clip: TRAPS };
  // the lit slope of the near trapezius, the far one turned away
  fill(P, [[738, 390], [756, 440], [806, 478], [884, 516, 1], [800, 506], [748, 478], [728, 436]], FUR.base, c);
  fill(P, [[470, 300], [446, 436], [380, 482], [200, 556], [200, 760], [520, 760], [556, 560], [500, 470]], FUR.deep, { ...c, a1: 0.62 });
  // two thick muscles from behind the jaw to the breastbone
  fill(P, [[732, 370], [722, 430], [680, 494], [614, 556, 1], [636, 514], [672, 456], [706, 400]], FUR.base, c);
  lines(P, [[[738, 372], [720, 448], [672, 510], [610, 558]], [[452, 384], [492, 462], [540, 514], [590, 558]]], 6.4, INK, c);
  lines(P, [[[710, 392], [672, 462], [622, 524]], [[482, 390], [528, 470], [576, 520]]], 2.4, INK, c);
  // collar bones: a ridge lit from above, its hollow under it
  for (const [q, a] of [[[[610, 566], [668, 556], [734, 528], [808, 522]], 1], [[[590, 566], [540, 560], [478, 536], [410, 532]], 0.45]]) {
    P.line(q.map(([x, y]) => [x, y - 5]), [0, 7, 5, 0], FUR.lit, { ...c, a1: a });
    P.line(q.map(([x, y]) => [x, y + 3]), [1, 5.4, 3, 0], INK, c);
    fill(P, [...q.map(([x, y]) => [x, y + 4]), ...[...q].reverse().map(([x, y]) => [x + 4, y + 19])], FUR.deep, { ...c, a1: 0.8 });
  }
  fill(P, [[590, 556], [600, 576], [610, 556], [600, 562]], SHADE, c);
  for (let k = 0; k < 90; k++) {
    const u = hash(k + 3), v = hash(k + 63), x = 430 + 350 * u, y = 420 + 120 * v;
    P.line([[x, y], [x + 7 * (u - 0.5), y + 8], [x + 16 * (u - 0.5), y + 16]], [0, 1.7, 0], x > 680 && k % 2 ? "#aaa3bd" : FUR.deep, { ...c, a1: 0.7 });
  }
  // the jaw's shadow, thrown down and away from the key: the edge that cuts the head off the neck
  const chin = [[506, 270], [515, 320], [550, 355], [592, 383], [640, 387], [688, 383], [730, 355], [765, 320], [774, 270]].map(([x, y]) => toSheet(x, y));
  const drop = [34, 58, 76, 90, 88, 74, 52, 30, 18];
  fill(P, [...chin.map(([x, y], i) => [x - 16, y + drop[i], i === 2 || i === 4 ? 1 : 0]), [760, 250], [420, 250]], SHADE, { ...c, a1: 0.92 });
  fill(P, [...chin.map(([x, y], i) => [x - 6, y + drop[i] * 0.42]), [760, 250], [420, 250]], "#080417", { ...c, a1: 0.66 });
  rim(P, [[737, 330], [738, 386], [754, 436], [802, 473], [872, 506]], 4.6);
}

// ---- chest and jacket ------------------------------------------------------------------------------------------------------------
// one bandage: a band round a volume, its own outline, its shadow under it, creases running with it
function strip(P, mid, w, seed, clip) {
  const last = mid.length - 1, edge = (s) => mid.map(([x, y], i) => [x, y + s * (w / 2) * (i === 0 || i === last ? 0.88 : 1.08), i === 0 || i === last ? 1 : 0]);
  const q = [...edge(-1), ...edge(1).reverse()];
  fill(P, q.map(([x, y, c]) => [x - 6, y + 13, c]), "#140a22", { clip, a1: 0.82 });
  P.fill(q, { clip, col: CLOTH.base, col2: CLOTH.lit, grad: [mid[0][0], 660, mid[last][0], 580], hard: 0.92, jag: 22, ink: INK, inkW: 2.4, inkV: 1.8 });
  const at = (u, v) => { const i = Math.min(last - 1, Math.floor(u * last)), f = u * last - i; return [mid[i][0] + (mid[i + 1][0] - mid[i][0]) * f, mid[i][1] + (mid[i + 1][1] - mid[i][1]) * f + v * w]; };
  P.fill([at(0, 0.2), at(0.33, 0.12), at(0.66, 0.28), at(1, 0.14), at(1, 0.8), at(0.66, 0.8), at(0.33, 0.8), at(0, 0.8)], { clip: q, col: CLOTH.dark });
  for (let k = 0; k < 4; k++) {
    const u = 0.08 + 0.74 * hash(seed + k), v = hash(seed + k + 20) - 0.6;
    P.line([at(u, v * 0.6), at(u + 0.07, v * 0.5 - 0.04), at(u + 0.14, v * 0.3 + 0.1)], [0, 1.8, 0], CLOTH.deep, { clip: q });
  }
  P.line(mid.map((_, i) => at(i / last, -0.34)), [0, 2.4, 1.8, 0], CLOTH.hi, { clip: q, a1: 0.8 });
}

function chest(P) {
  const q = [[430, 584], [522, 570], [598, 604, 1], [684, 566], [780, 560], [820, 760, 1], [400, 760, 1]];
  P.fill(q, { col: FUR.dark, col2: FUR.base, grad: [560, 660, 660, 590], hard: 0.85, jag: 20, ink: INK, inkW: 2.6, inkV: 1.6 });
  strip(P, [[420, 736], [540, 764], [660, 762], [790, 724]], 60, 5, TRAPS);
  strip(P, [[424, 574], [520, 640], [620, 686], [700, 728], [790, 750]], 68, 25, TRAPS);
  strip(P, [[800, 552], [710, 612], [612, 664], [520, 700], [412, 712]], 72, 45, TRAPS);
  // the jaw and neck throw onto the chest; the far side stays in it
  fill(P, [[400, 520], [560, 564], [640, 600, 1], [588, 634], [566, 690], [540, 770], [380, 770]], SHADE, { clip: TRAPS, a1: 0.5 });
  lines(P, [[[600, 574], [595, 606], [598, 636]]], 4.6, INK, { clip: TRAPS });
}

// ---- the jacket: heavy shoulders under torn oxblood cloth, hanging open. One dark base, lit planes, dark folds, thin tapered
// fold lines, a coloured edge -------------------------------------------------------------------------------------------------------
const NEAR = [[764, 496, 1], [830, 466], [916, 456], [1010, 474], [1090, 520], [1146, 592], [1180, 682], [1196, 790, 1], [696, 790, 1], [712, 706], [738, 628], [756, 556]];
const FAR = [[440, 504, 1], [378, 476], [298, 468], [214, 488], [144, 534], [100, 604], [72, 690], [54, 790, 1], [480, 790, 1], [446, 702], [428, 616], [434, 552]];

// a slash through the upper sleeve: jagged, the pale fur in it, the cut cloth folded back under it, two threads across
function rip(P, clip) {
  const hole = [[1006, 560, 1], [1036, 576, 1], [1042, 570, 1], [1062, 598, 1], [1082, 604, 1], [1108, 650, 1], [1076, 628, 1], [1068, 634, 1], [1050, 608, 1], [1034, 604, 1], [1028, 588, 1]];
  P.fill(hole, { clip, col: RED.deep, col2: "#1a0b22", grad: [1060, 580, 1040, 620], hard: 0.85, ink: INK, inkW: 3.2, inkV: 1.6, wob: 0.4 });
  const flap = [[1006, 560, 1], [1028, 588, 1], [1050, 608, 1], [1076, 628, 1], [1052, 646, 1], [1038, 626], [1018, 604, 1], [1014, 582]];
  P.fill(flap, { clip, col: RED.lit, col2: RED.hi, grad: [1020, 620, 1060, 610], hard: 0.6, ink: INK, inkW: 2.8, inkV: 1.6, wob: 0.4 });
  P.line([[1006, 560], [1028, 588], [1050, 608], [1076, 628]], [1, 3.4, 3, 0], RED.edge, { clip });
  for (const q of [[[1040, 582], [1036, 602]], [[1070, 606], [1060, 628]]]) P.line(q, [1.8, 1, 1.8], RED.edge, { clip });
}

// one side's front edge: a turned band down the chest, stitched, edged both ways
function lapel(P, band, out) {
  P.fill(band.map(([x, y, c]) => [x - 9, y + 11, c]), { col: "#140a22", a1: 0.72 });
  P.fill(band, { col: "#3c0a15", col2: RED.deep, grad: [band[0][0], 560, band[0][0], 760], hard: 0.6, ink: INK, inkW: 3.2, inkV: 1.4 });
  const seam = band.slice(0, 5).map(([x, y]) => [x, y]);
  P.line(seam, [1.6, 4.8, 4, 3, 2], RED.edge);
  P.line(seam.map(([x, y], i) => [x + (16 + i) * out, y + 2 * i]), [0, 1.8, 1.8, 1.4, 0], "#8a2b30", { clip: band });
  P.line(seam.map(([x, y], i) => [x + (24 + 2 * i) * out, y + 2 * i]), [0, 2.4, 2.4, 2, 0], INK, { clip: band });
}

function near(P) {
  P.fill(NEAR, { col: RED.base, col2: RED.dark, grad: [960, 600, 930, 760], hard: 0.6, jag: 26, ink: INK, inkW: 4.6, inkV: 1.4, tex: 0.3 });
  const c = { clip: NEAR };
  // the shoulder's cap to the key, a second hot plane along its top
  fill(P, [[786, 498, 1], [838, 472], [916, 462], [1008, 480], [1086, 526], [1140, 596], [1172, 680, 1], [1118, 628], [1090, 570, 1], [1034, 548], [976, 518], [938, 530, 1], [906, 504], [852, 508], [806, 520, 1]], RED.lit, c);
  fill(P, [[832, 476, 1], [916, 464], [1006, 482], [1082, 528], [1112, 570, 1], [1052, 524], [976, 496], [906, 482], [860, 486, 1]], RED.hi, c);
  // under the arm and down the side: cut off hard
  fill(P, [[928, 540, 1], [950, 610], [1004, 636, 1], [966, 652], [1010, 700], [1056, 712, 1], [1000, 724], [1016, 790], [900, 790], [930, 700], [926, 620]], RED.dark, c);
  fill(P, [[932, 580, 1], [938, 660], [916, 790], [952, 790], [962, 700], [990, 668, 1], [950, 636]], RED.deep, c);
  fill(P, [[1100, 606, 1], [1128, 690], [1142, 790], [1196, 790], [1180, 682], [1146, 596]], RED.dark, c);
  fill(P, [[760, 566, 1], [830, 590], [868, 560, 1], [848, 640], [790, 690, 1], [724, 712], [738, 628]], RED.dark, c);
  // the chest panel falls back from the arm, the arm comes forward to the key
  fill(P, [[812, 516], [906, 490], [934, 540], [940, 620], [924, 700], [930, 790], [764, 790], [760, 704], [772, 626], [794, 548]], RED.deep, { ...c, a1: 0.42 });
  fill(P, [[950, 540, 1], [1008, 552], [1076, 606], [1110, 690], [1112, 790, 1], [1052, 790], [1050, 700], [1008, 618], [962, 574]], "#73151f", c);
  for (const q of [[[958, 548, 1], [996, 566], [1040, 622, 1], [996, 592]], [[1086, 640, 1], [1112, 700], [1118, 760, 1], [1096, 706]], [[808, 540, 1], [842, 548], [884, 530, 1], [846, 566]], [[948, 668, 1], [980, 690], [1000, 740, 1], [966, 710]]]) fill(P, q, RED.hi, { ...c, a1: 0.85 });
  // the armhole seam, and the folds it pulls
  P.line([[916, 458], [938, 530], [942, 616], [928, 700], [934, 790]], [2, 5.4, 4.6, 3, 2], INK, c);
  P.line([[928, 462], [951, 530], [956, 616], [942, 700], [948, 790]], [0, 2.4, 2.2, 1.8, 0], RED.edge, c);
  lines(P, [[[940, 590], [990, 634], [1064, 650]], [[940, 624], [978, 678], [988, 744]], [[1096, 560], [1100, 640], [1070, 706]], [[1140, 616], [1124, 666], [1134, 730]], [[880, 530], [846, 590], [790, 622]], [[912, 640], [870, 690], [812, 706]]], 6, INK, c);
  lines(P, [[[980, 540], [1030, 566], [1062, 604]], [[1024, 668], [1044, 704], [1040, 752]], [[872, 512], [840, 540], [798, 546]], [[1010, 610], [1056, 616], [1096, 598]]], 2.2, INK, c);
  rip(P, NEAR);
  lapel(P, [[764, 496, 1], [736, 566], [722, 650], [704, 724], [694, 790, 1], [764, 790, 1], [760, 704], [772, 626], [794, 548], [812, 506, 1]], 1);
  rim(P, [[842, 466], [916, 456], [1008, 475], [1088, 521], [1144, 592], [1178, 680], [1194, 776]], 6.6);
}

function far(P) {
  P.fill(FAR, { col: "#3f0c17", col2: RED.deep, grad: [260, 600, 220, 760], hard: 0.6, jag: 26, ink: INK, inkW: 5, inkV: 1.6, tex: 0.3 });
  const c = { clip: FAR };
  fill(P, [[428, 510, 1], [374, 486], [300, 478], [220, 498], [154, 546], [116, 612, 1], [168, 568], [222, 540, 1], [258, 546], [304, 514], [368, 522, 1]], "#73161f", c);
  fill(P, [[380, 488, 1], [300, 478], [228, 494], [176, 528, 1], [236, 508], [306, 496], [358, 500, 1]], "#93262a", c);
  fill(P, [[298, 540, 1], [262, 620], [190, 646, 1], [246, 656], [204, 712], [128, 730, 1], [218, 740], [204, 790], [312, 790], [286, 700], [288, 620]], RED.deep, c);
  fill(P, [[404, 560, 1], [368, 640], [372, 720], [352, 790], [412, 790], [400, 700], [404, 620], [424, 580]], RED.deep, c);
  for (const q of [[[262, 532, 1], [224, 560], [184, 622, 1], [236, 578]], [[140, 612, 1], [112, 680], [106, 750, 1], [130, 684]]]) fill(P, q, "#83202a", { ...c, a1: 0.85 });
  P.line([[300, 470], [282, 542], [272, 626], [280, 712], [270, 790]], [2, 5.4, 4.6, 3, 2], INK, c);
  P.line([[288, 472], [269, 542], [259, 626], [267, 712], [257, 790]], [0, 2, 1.8, 1.4, 0], "#8a2b30", c);
  lines(P, [[[272, 596], [214, 632], [146, 640]], [[276, 640], [240, 696], [232, 760]], [[130, 590], [126, 660], [150, 720]], [[330, 540], [372, 598], [426, 624]], [[298, 650], [350, 690], [408, 700]]], 4.6, INK, c);
  lines(P, [[[250, 540], [200, 560], [168, 602]], [[206, 676], [184, 708], [188, 760]], [[352, 530], [396, 556], [430, 558]]], 2.2, INK, c);
  lapel(P, [[440, 504, 1], [468, 570], [464, 650], [474, 720], [486, 790, 1], [414, 790, 1], [408, 708], [410, 610], [406, 538, 1]], -1);
}

// the standing collar, torn: tall on both sides of the neck, its lining showing, its top in rags
function collar(P) {
  for (const [q, lining, face, edge] of [
    [[[476, 550, 1], [446, 502], [414, 466], [378, 446, 1], [384, 472, 1], [350, 462, 1], [358, 492, 1], [316, 494, 1], [346, 512, 1], [328, 530, 1], [382, 532], [440, 552, 1]],
      [[378, 446, 1], [414, 466], [446, 502], [476, 550, 1], [436, 530], [402, 494]], ["#3f0c17", "#6e1621"], [[476, 550], [446, 502], [414, 466], [378, 446]]],
    [[[730, 550, 1], [750, 498], [780, 460], [820, 436, 1], [818, 464, 1], [852, 446, 1], [846, 478, 1], [892, 478, 1], [866, 498, 1], [884, 518, 1], [836, 524], [788, 550, 1]],
      [[820, 436, 1], [780, 460], [750, 498], [730, 550, 1], [772, 530], [802, 486]], [RED.base, RED.lit], [[730, 550], [750, 498], [780, 460], [820, 436]]],
  ]) {
    fill(P, q.map(([x, y, c]) => [x - 8, y + 13, c]), "#120822", { a1: 0.75 });
    P.fill(q, { col: face[0], col2: face[1], grad: [q[0][0], 550, q[3][0], 450], hard: 0.7, jag: 18, ink: INK, inkW: 3.8, inkV: 1.4, tex: 0.3 });
    fill(P, lining, RED.deep, { clip: q });
    P.line(edge, [2, 5, 4.6, 0.6], RED.edge);
    lines(P, [[edge[0], [(edge[1][0] + q[9][0]) / 2, (edge[1][1] + q[9][1]) / 2], q[7]]], 3, INK, { clip: q });
  }
  rim(P, [[820, 436], [818, 464], [852, 446], [846, 478], [892, 478]], 4.2);
}

// body: false or jacket: false leaves one of the two out, for the change
export function torso(P, { body = true, jacket = true } = {}) {
  if (body) { neck(P); chest(P); }
  if (jacket) { far(P); near(P); collar(P); }
}

// ---- the signature, in sheet px: seen from below, to the knee, standing in the flame, holding its small twin ----------
const PANT = { base: "#1c1436", lit: "#39306a", dark: "#0e091f", deep: "#070411", edge: "#4fa8bc" };

// a piece of cloth: ink all round, then whatever lies inside it
const cloth = (P, q, col, o = {}) => {
  P.fill(q, { col, ink: INK, inkW: 3, inkV: 1.6, tex: 0.3, ...o });
  return { clip: q };
};
// the flame is all round him here: a turquoise edge wherever cloth meets it
const glow = (P, q, w, a = 1) => {
  P.line(q, [0, w, w, w * 0.6, 0], RIM, { a1: a });
  P.line(q, [0, w * 3, w * 3.2, w * 2.4, 0], RIM, { a1: 0.18 * a, soft: 8, add: 0.8 });
};

export function trousers(P) {
  const legs = [
    [[566, 392, 1], [543, 446], [522, 540], [488, 628], [466, 700], [456, 770, 1], [592, 770, 1], [598, 690], [618, 598], [640, 530], [652, 498, 1], [668, 430], [660, 392, 1]],
    [[652, 392, 1], [640, 430], [652, 498, 1], [672, 536], [696, 602], [718, 690], [726, 770, 1], [858, 770, 1], [842, 696], [814, 626], [788, 538], [766, 446], [742, 392, 1]],
  ];
  legs.forEach((q, i) => {
    const c = cloth(P, q, PANT.base, { col2: PANT.dark, grad: [760, 420, 560, 720], hard: 0.6, jag: 26, inkW: 3.6 });
    // the planes the flame and the key find
    if (i) {
      fill(P, [[742, 396, 1], [766, 450], [790, 542], [816, 628], [844, 700], [852, 770, 1], [812, 770, 1], [804, 690], [776, 612], [762, 540], [722, 462]], PANT.lit, c);
      fill(P, [[656, 500, 1], [700, 560], [738, 640], [756, 770, 1], [724, 770], [716, 690], [694, 604], [670, 538]], PANT.deep, c);
    } else {
      fill(P, [[636, 532, 1], [650, 500], [656, 466], [628, 520], [604, 600], [582, 690], [578, 770, 1], [592, 770], [598, 690], [616, 600]], PANT.lit, c);
      fill(P, [[560, 420, 1], [548, 500], [522, 600], [492, 680], [480, 770, 1], [532, 770], [540, 680], [566, 590], [584, 500], [590, 430]], PANT.deep, { ...c, a1: 0.85 });
    }
  });
  const l = { clip: legs[0] }, r = { clip: legs[1] };
  lines(P, [[[652, 498], [616, 500], [566, 530], [532, 566]], [[640, 530], [600, 560], [566, 616], [552, 660]], [[566, 420], [584, 470], [570, 540], [540, 590]], [[598, 660], [560, 650], [520, 668], [474, 678]], [[592, 700], [556, 690], [520, 706]]], 4.6, INK, l);
  lines(P, [[[652, 498], [690, 504], [736, 540], [770, 584]], [[670, 538], [710, 572], [736, 628], [742, 668]], [[740, 420], [722, 478], [738, 550], [770, 600]], [[716, 664], [760, 650], [796, 668], [838, 678]], [[722, 702], [764, 692], [800, 710]]], 4.6, INK, r);
  lines(P, [[[612, 512], [582, 534], [560, 560]], [[606, 646], [570, 640], [540, 648]]], 2, PANT.edge, { ...l, a1: 0.8 });
  lines(P, [[[694, 512], [730, 540], [754, 570]], [[738, 642], [770, 640], [806, 652]]], 2.6, PANT.edge, r);
  // wound cloth at each knee, where the frame takes him
  [[[481, 672], [536, 684], [599, 668]], [[475, 696], [534, 708], [596, 690]], [[470, 720], [530, 732], [594, 714]], [[466, 744], [526, 756], [592, 738]]].forEach((m, i) => strip(P, m, 20, 61 + i, legs[0]));
  [[[714, 668], [772, 686], [834, 672]], [[718, 692], [778, 710], [838, 696]], [[721, 716], [782, 734], [844, 720]], [[724, 742], [786, 758], [849, 744]]].forEach((m, i) => strip(P, m, 20, 71 + i, legs[1]));
  // the cloth bunches over the winding
  lines(P, [[[492, 660], [516, 646], [552, 652]], [[540, 664], [566, 650], [594, 654]]], 3.4, INK, l);
  lines(P, [[[720, 652], [752, 640], [786, 652]], [[776, 660], [802, 646], [830, 652]]], 3.4, INK, r);
  // the legs fall off into shadow toward the frame's foot, so the eye goes up him
  for (const c of [l, r]) fill(P, [[420, 660], [900, 660], [900, 800], [420, 800]], SHADE, { ...c, a1: 0.5, soft: 46 });
  glow(P, [[546, 444], [524, 540], [490, 628], [468, 698], [460, 738]], 4);
  glow(P, [[766, 446], [788, 538], [814, 626], [842, 696], [854, 744]], 4.6);
  glow(P, [[656, 506], [674, 540], [697, 604], [716, 682]], 2.6, 0.8);
  glow(P, [[638, 540], [618, 600], [600, 684], [595, 726]], 2.2, 0.55);
}

// the wrapped belly, the jacket's torn tails hanging open over it, and the sash knotted low
export function middle(P, { tails: jacket = true } = {}) {
  const belly = [[600, 306, 1], [704, 306, 1], [726, 350], [744, 408, 1], [564, 408, 1], [580, 350]];
  P.fill(belly, { col: FUR.dark, tex: 0.3 });
  const b = { clip: belly };
  // the winding, ending under the two sides of the jacket
  [[[576, 354], [650, 372], [732, 348]], [[570, 380], [648, 366], [740, 386]], [[588, 322], [652, 346], [718, 328]], [[592, 344], [644, 326], [694, 320]]].forEach((m, i) => strip(P, m, 28, 81 + i));
  fill(P, [[540, 290], [592, 294], [588, 420], [540, 420]], SHADE, { ...b, a1: 0.55 });

  const tails = [
    [[470, 316, 1], [532, 298], [597, 312, 1], [584, 352], [576, 398], [562, 418], [556, 486], [546, 560, 1], [534, 528, 1], [519, 578, 1], [508, 530, 1], [492, 552, 1], [498, 486], [516, 410], [500, 352]],
    [[694, 312, 1], [764, 298], [828, 316, 1], [796, 352], [786, 410], [800, 476], [824, 548, 1], [800, 532, 1], [796, 584, 1], [774, 538, 1], [750, 556, 1], [752, 480], [740, 406], [720, 352]],
  ];
  if (jacket) tails.forEach((q, i) => {
    P.fill(q.map(([x, y, c]) => [x - 7, y + 10, c]), { col: "#0e0618", a1: 0.6 });
    P.fill(q, { col: RED.dark, col2: "#430d16", grad: [640, 300, 640, 540], hard: 0.6, jag: 26, tex: 0.3 });
    const c = { clip: q };
    fill(P, i ? [[828, 300, 1], [796, 352], [786, 410], [800, 476], [824, 548, 1], [792, 490], [764, 420], [770, 352], [792, 302]] : [[470, 300, 1], [500, 352], [516, 410], [498, 486], [492, 552, 1], [520, 480], [538, 420], [528, 356], [506, 302]], i ? RED.base : RED.deep, c);
    if (i) fill(P, [[828, 300, 1], [796, 352], [788, 410], [816, 524, 1], [800, 420], [806, 352]], RED.lit, c);
    lines(P, i ? [[[762, 320], [748, 390], [772, 470], [782, 540]], [[790, 330], [770, 390], [790, 460]]] : [[[560, 320], [546, 390], [524, 470], [520, 540]], [[510, 330], [532, 390], [530, 450]]], 4.4, INK, c);
    P.line(q.slice(i ? 3 : 7).map(([x, y]) => [x, y]).concat(i ? [] : [[q[0][0], q[0][1]]]), [1.5, 3.4, 3.4, 2], INK);
    P.line(q.slice(0, 3).map(([x, y]) => [x, y]), [0, 3.2, 0], INK);
    // the turned band, its coloured edge
    const band = i ? [[694, 312], [720, 352], [742, 406], [754, 480], [751, 553]] : [[597, 312], [584, 352], [575, 398], [560, 420], [556, 486], [546, 556]];
    const out = i ? 15 : -15;
    P.fill([...band, ...band.map(([x, y]) => [x + out, y]).reverse()], { col: "#3a0a14", ink: INK, inkW: 2.2, clip: q });
    P.line(band, [2, 3.4, 3, 1], RED.edge);
  });
  if (jacket) glow(P, [[501, 354], [516, 412], [499, 486], [494, 540]], 3.6);
  if (jacket) glow(P, [[798, 350], [788, 410], [801, 476], [820, 538]], 4);

  const sash = [[560, 388, 1], [610, 398], [654, 402], [702, 398], [746, 388, 1], [750, 422, 1], [706, 434], [654, 438], [606, 434], [558, 422, 1]];
  const s = cloth(P, sash, "#2b2050", { col2: "#171030", grad: [700, 392, 620, 436], hard: 0.7, jag: 18, inkW: 3.2 });
  fill(P, [[646, 396], [752, 382], [752, 404], [700, 414], [652, 416]], "#3f3474", s);
  lines(P, [[[566, 402], [620, 414], [690, 418], [744, 402]], [[564, 418], [612, 424], [660, 420]]], 3, INK, s);
  P.line([[561, 390], [610, 399], [654, 403], [702, 399], [745, 390]], [1, 3, 3, 1], PANT.edge);
  for (const [q, lit] of [
    [[[598, 428, 1], [620, 430, 1], [622, 500], [634, 588, 1], [618, 570, 1], [606, 596, 1], [600, 510]], "#3f3474"],
    [[[584, 430, 1], [602, 432, 1], [592, 490], [588, 548, 1], [578, 528, 1], [568, 552, 1], [574, 486]], "#2b2050"],
  ]) {
    P.fill(q, { col: lit, col2: "#171030", grad: [q[0][0], 440, q[0][0] + 10, 580], hard: 0.7, jag: 16, ink: INK, inkW: 2.8, inkV: 1.4 });
    P.line([q[1], q[2], q[3]].map(([x, y]) => [x - 4, y]), [0, 2.4, 0], PANT.edge, { clip: q });
  }
  const knot = [[586, 394], [610, 386, 1], [632, 398], [638, 420], [620, 438, 1], [592, 434], [580, 414]];
  const k = cloth(P, knot, "#3f3474", { inkW: 3 });
  fill(P, [[576, 418], [610, 424], [640, 412], [636, 446], [578, 446]], "#171030", k);
  fill(P, [[584, 392], [612, 386], [634, 398], [618, 402], [598, 400], [586, 410]], "#54469a", k);
  lines(P, [[[588, 402], [606, 418], [632, 414]], [[602, 390], [612, 402], [634, 404]], [[596, 434], [604, 420], [606, 408]]], 3.4, INK, k);
}

// a wound forearm from the elbow to the wrist: one tapering cylinder, the bandage going round it
function limb(P, A, B, r0, r1, seed) {
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = (u, v) => { const r = r0 + (r1 - r0) * u + 6 * Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.5))) * (1 - u); return [A[0] + dx * u + nx * v * r, A[1] + dy * u + ny * v * r]; };
  const q = [at(-0.08, -1), at(0.2, -1.02), at(0.5, -1), at(1, -1), at(1, 1), at(0.5, 1), at(0.2, 1.02), at(-0.08, 1)];
  P.fill(q.map(([x, y]) => [x - 9, y + 11]), { col: "#120822", a1: 0.6, soft: 3 });
  const c = cloth(P, q, CLOTH.base, { col2: CLOTH.dark, grad: [...at(0.5, -0.1), ...at(0.5, 0.6)], hard: 0.92, jag: 14, inkW: 3.6, tex: 0.2 });
  const up = ny > 0 ? -1 : 1; // the side of it that the key sees
  fill(P, [at(-0.2, up * 1.4), at(1.2, up * 1.4), at(1.2, up * 0.5), at(0.5, up * 0.4), at(-0.2, up * 0.5)], CLOTH.lit, c);
  fill(P, [at(-0.2, -up * 1.4), at(1.2, -up * 1.4), at(1.2, -up * 0.52), at(0.5, -up * 0.66), at(-0.2, -up * 0.5)], CLOTH.deep, c);
  for (let i = 0; i < 6; i++) {
    const u = 0.1 + i * 0.17 + 0.02 * hash(seed + i), hoop = [-1.06, -0.55, 0, 0.55, 1.06].map((v) => at(u + 0.07 * (1 - v * v), v));
    P.line(hoop.map(([x, y]) => [x - ux * 5, y - uy * 5]), [4, 6.4, 6.4, 6.4, 4], "#2a1838", { ...c, a1: 0.7 });
    P.line(hoop, [2, 2.8, 3, 2.8, 2], INK, c);
    P.line(hoop.slice(1, 4).map(([x, y]) => [x + ux * 4, y + uy * 4]), [0, 2.4, 0], CLOTH.hi, { ...c, a1: 0.85 });
  }
  P.line([at(0.05, up * 0.99), at(0.5, up), at(0.98, up * 0.99)], [0, 3, 0], RIM, { a1: 0.9 });
}

// a digit from its joints, [x, y, width] root to tip: blunt at the end, shaded down the side away from the key, creased
export function digit(P, c, s = 1, skin = SKIN) {
  const side = (k) => c.map(([x, y, w], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [x - ((dy / l) * k * w) / 2, y + ((dx / l) * k * w) / 2];
  });
  const L = side(-1), R = side(1), [tx, ty, tw] = c.at(-1), [px, py] = c.at(-2), l = Math.hypot(tx - px, ty - py) || 1;
  const q = [...L, [tx + (((tx - px) / l) * tw) / 2, ty + (((ty - py) / l) * tw) / 2], ...R.reverse()];
  P.fill(q.map(([x, y]) => [x - 5, y + 7]), { col: "#140a22", a1: 0.55 });
  P.fill(q, { col: skin.base, ink: INK, inkW: 3.2 * s, inkV: 1.6, wob: 0.3 });
  const on = { clip: q, wob: 0.3 };
  fill(P, [...side(-1.4), ...side(-0.15).reverse()], skin.dark, on);
  fill(P, [...side(-1.4).slice(0, -1), ...side(-0.62).slice(0, -1).reverse()], skin.deep, on);
  P.line(side(0.6).slice(1), [0, 3.4 * s, 0], skin.lit, on);
  const A = side(-0.9), B = side(0.9);
  for (let i = 1; i < c.length - 1; i++) {
    const tip = c[i + 1], m = [c[i][0] + (tip[0] - c[i][0]) * 0.14, c[i][1] + (tip[1] - c[i][1]) * 0.14];
    P.line([A[i], m, [(m[0] + B[i][0]) / 2, (m[1] + B[i][1]) / 2]], [0, 2.4 * s, 0], INK, on);
  }
}

// ---- the hanging fist: four knuckles step down a diagonal, the first joints fold under, the thumb locks across the first two -------
// knuckle, middle joint, width
const CURLED = [
  [[104, 2], [94, 72], 42],
  [[58, -32], [44, 64], 54],
  [[-4, -58], [-18, 55], 66],
  [[-74, -70], [-86, 44], 70],
];

function finger(P, [[kx, ky], [px, py], w]) {
  // folding back under the joint
  const under = [[px - w * 0.44, py - 8], [px + w * 0.44, py - 12], [px + w * 0.5, py + 20], [px + w * 0.26, py + 36], [px - w * 0.2, py + 38], [px - w * 0.4, py + 20]];
  P.fill(under, { col: SKIN.deep, ink: INK, inkW: 3, inkV: 1.4, wob: 0.5 });
  P.line([[px - w * 0.3, py + 24], [px + w * 0.04, py + 29], [px + w * 0.34, py + 21]], [0, 2.2, 0], INK, { clip: under });
  // the first joint: a squared knuckle, straight sides, a second blunt corner where it turns
  const q = [[kx - w * 0.5, ky + 14], [kx - w * 0.38, ky - 8, 1], [kx + w * 0.02, ky - 16], [kx + w * 0.36, ky - 9, 1], [kx + w * 0.52, ky + 14], [px + w * 0.46, py - 12], [px + w * 0.4, py + 5, 1], [px + w * 0.02, py + 13], [px - w * 0.42, py + 8, 1], [px - w * 0.5, py - 12]];
  fill(P, q.map(([x, y, c]) => [x - 8, y + 6, c]), "#180b22", { a1: 0.8 });
  P.fill(q, { col: SKIN.base, ink: INK, inkW: 3.6, inkV: 1.6, wob: 0.5 });
  const c = { clip: q, wob: 0.4 };
  // the knuckle's top plane turns to the key; one hard shadow under the ridge
  fill(P, [[kx - w * 0.6, ky + 2, 1], [kx - w * 0.38, ky - 14], [kx + w * 0.4, ky - 18], [kx + w * 0.7, ky + 8, 1], [kx + w * 0.3, ky + 8], [kx - w * 0.06, ky + 4, 1], [kx - w * 0.34, ky + 10]], SKIN.lit, c);
  fill(P, [[kx - w * 0.7, ky + 11], [kx - w * 0.3, ky + 10], [kx - w * 0.04, ky + 6, 1], [kx + w * 0.3, ky + 11], [kx + w * 0.7, ky + 10], [kx + w * 0.7, ky + 36], [kx + w * 0.2, ky + 27, 1], [kx - w * 0.24, ky + 38], [kx - w * 0.7, ky + 32]], SKIN.deep, { ...c, a1: 0.82 });
  fill(P, [[kx - w * 0.7, ky + 26], [kx - w * 0.26, ky + 34, 1], [px - w * 0.24, py - 8], [px - w * 0.14, py + 16], [px - w * 0.8, py + 16]], SKIN.dark, c);
  fill(P, [[px - w * 0.7, py + 4], [px - w * 0.04, py - 1], [px + w * 0.7, py - 9], [px + w * 0.7, py + 20], [px - w * 0.7, py + 24]], SKIN.dark, c);
  P.line([[px - w * 0.4, py - 3], [px - w * 0.02, py + 1], [px + w * 0.4, py - 8]], [0, 2.8, 0], INK, c);
  P.line([[px - w * 0.2, py - 11], [px + w * 0.04, py - 8], [px + w * 0.26, py - 14]], [0, 1.7, 0], INK, c);
  P.line([[kx - w * 0.24, ky - 7], [kx + w * 0.04, ky - 11], [kx + w * 0.26, ky - 6]], [0, 3.6, 0], SKIN.hi, c);
  // the knuckle's own crest, over the back of the hand
  P.line([[kx - w * 0.54, ky + 6], [kx - w * 0.36, ky - 12], [kx + w * 0.02, ky - 20], [kx + w * 0.4, ky - 12], [kx + w * 0.56, ky + 8]], [0, 3.6, 5, 4, 0], INK);
  P.line([[kx - w * 0.3, ky - 14], [kx + w * 0.02, ky - 18], [kx + w * 0.34, ky - 11]], [0, 4, 0], SKIN.hi);
}

export function fist(P, x = 952, y = 398, k = 1.07, a = 0.06) {
  const c = Math.cos(a) * k, s = Math.sin(a) * k;
  P.with((px, py) => [x + px * c - py * s, y + px * s + py * c, k], () => {
    // the back of the hand, the little finger's edge and the heel, all one mass down into the wrist
    const hand = [[-110, -56], [-92, -90], [-50, -106], [6, -108], [66, -88], [112, -52], [134, -10], [136, 36], [122, 92], [96, 152, 1], [-34, 164, 1], [-96, 126], [-122, 64], [-118, -2]];
    fill(P, hand.map(([u, v, cn]) => [u - 15, v + 15, cn]), "#120822", { a1: 0.72, soft: 5 });
    P.fill(hand, { col: SKIN.base, col2: SKIN.dark, grad: [60, -40, -10, 90], hard: 0.9, jag: 12, ink: INK, inkW: 4.6, inkV: 1.6 });
    const on = { clip: hand };
    fill(P, [[-78, -100], [-46, -110], [8, -112], [68, -92], [116, -54], [138, -10], [116, -12], [86, -46], [46, -70], [0, -86], [-44, -90]], SKIN.lit, on);
    fill(P, [[118, 18], [142, 30], [128, 94], [100, 154], [80, 150], [106, 92]], SKIN.deep, on);
    // the knuckle ridge: a hollow of shadow between the tendons that run back from each knuckle
    lines(P, [[[-40, -74], [-30, -92], [-12, -104]], [[30, -56], [34, -76], [28, -96]], [[82, -28], [86, -48], [78, -72]]], 8, SKIN.dark, on);
    lines(P, [[[-42, -76], [-32, -94], [-16, -106]], [[28, -58], [32, -76], [27, -92]], [[80, -30], [84, -48], [78, -68]]], 3.4, INK, on);
    lines(P, [[[-66, -84], [-52, -96], [-36, -104]], [[2, -72], [6, -90], [4, -104]], [[60, -48], [62, -66], [54, -84]]], 5, SKIN.hi, { ...on, a1: 0.75 });
    fill(P, [[-124, 92], [-34, 112], [60, 100], [130, 70], [110, 170], [-60, 180]], SKIN.deep, { ...on, a1: 0.85 });
    for (const f of CURLED) finger(P, f);
    // the side of the hand turned from the key
    fill(P, [[-128, 40], [-60, 104], [20, 100], [120, 118], [110, 170], [-130, 170]], SHADE, { ...on, a1: 0.4 });
    // the thumb: its heel on the near side, then across the lower joints of the index and middle fingers, tip and nail last
    const thumb = [[-70, 156, 1], [-112, 116], [-134, 66], [-124, 26, 1], [-104, 22], [-78, 46], [-46, 58], [-14, 54], [14, 52, 1], [36, 64], [40, 84], [24, 98], [-8, 104], [-38, 104], [-52, 110, 1], [-40, 128], [-20, 160, 1]];
    fill(P, thumb.map(([u, v, cn]) => [u + 2, v + 17, cn]), "#180b22", { a1: 0.85 });
    P.fill(thumb, { col: SKIN.base, ink: INK, inkW: 4.4, inkV: 1.5, wob: 0.5 });
    const T = { clip: thumb, wob: 0.4 };
    fill(P, [[-138, 60], [-128, 18], [-102, 16], [-78, 40], [-46, 50], [-12, 46], [24, 46], [46, 66, 1], [14, 64], [-16, 68], [-50, 72], [-80, 64], [-106, 46, 1], [-118, 66]], SKIN.lit, T);
    fill(P, [[-142, 76], [-108, 80], [-70, 88], [-34, 86], [10, 90], [44, 76, 1], [44, 110], [-30, 112], [-56, 110], [-36, 132], [-10, 170], [-90, 170], [-140, 110]], SKIN.dark, T);
    fill(P, [[-112, 112], [-78, 118], [-50, 136], [-30, 170], [-80, 170]], SKIN.deep, T);
    lines(P, [[[-62, 56], [-54, 74], [-60, 98]], [[-52, 60], [-45, 74], [-49, 90]], [[-118, 56], [-102, 90], [-70, 110]]], 3, INK, T);
    const nail = [[2, 58], [18, 60], [31, 69], [33, 79], [22, 85], [6, 82], [-2, 70]];
    P.fill(nail, { col: "#dcaea2", ink: INK, inkW: 2, inkV: 0.4, shade: SKIN.dark, shadeW: 8 });
    P.line([[8, 63], [18, 65], [26, 72]], [0, 2.6, 0], "#fbe6da", { clip: nail });
    fill(P, [[-142, 92], [-90, 118], [-40, 116], [10, 104], [46, 80], [60, 170], [-150, 180]], SHADE, { ...T, a1: 0.5 });
    rim(P, [[64, -90], [112, -53], [134, -10], [136, 38], [121, 94], [98, 148]], 4.8);
  });
}

// one arm raised with the flame, the other hanging with the fist shut
export function arms(P, held, fine = P, size = 0.31) {
  // his left, hanging: sleeve, wound forearm, fist
  const hang = [[768, 214, 1], [806, 214], [842, 236], [866, 286], [884, 356], [888, 396, 1], [866, 386, 1], [856, 410, 1], [842, 392, 1], [822, 402, 1], [814, 340], [794, 290], [762, 246]];
  limb(P, [852, 380], [866, 498], 29, 19, 33);
  fist(fine, 868, 518, size, 1.72);
  P.fill(hang.map(([x, y, c]) => [x - 9, y + 11, c]), { col: "#120822", a1: 0.6 });
  P.fill(hang, { col: RED.base, col2: RED.dark, grad: [850, 250, 820, 380], hard: 0.85, jag: 20, tex: 0.3 });
  const h = { clip: hang };
  fill(P, [[790, 212], [810, 216], [842, 238], [866, 288], [884, 356], [888, 398, 1], [864, 350], [844, 286], [820, 244]], RED.lit, h);
  fill(P, [[760, 240], [794, 268], [824, 330], [834, 410], [800, 410], [790, 300]], RED.deep, h);
  lines(P, [[[802, 244], [838, 290], [850, 350]], [[820, 342], [848, 356], [884, 366]], [[824, 368], [846, 378], [868, 374]]], 4, INK, h);
  // the seam of the shoulder, and the cloth drawn tight across it
  lines(P, [[[772, 226], [806, 236], [826, 264]], [[786, 218], [830, 250], [848, 292]]], 3, INK, h);
  fill(P, [[760, 244], [788, 250], [816, 286], [826, 330], [800, 318], [784, 274]], RED.dark, h);
  P.line([[790, 219], [824, 233], [850, 262], [866, 296]], [0, 4, 3, 0], RED.edge, { ...h, a1: 0.85 });
  P.line(hang.slice(0, 11), [1, 3.6, 4.4, 3.6, 2], INK);
  glow(P, [[810, 215], [843, 237], [867, 287], [885, 356], [888, 392]], 4.2);

  // his right: the sleeve falls to the elbow, the forearm comes back up with the flame in his hand
  const reach = [[546, 214, 1], [506, 214], [466, 238], [438, 292], [412, 372], [388, 452], [386, 490, 1], [456, 488, 1], [478, 452], [494, 380], [516, 328], [546, 296], [568, 250]];
  P.fill(reach, { col: RED.base, col2: RED.dark, grad: [470, 260, 500, 390], hard: 0.85, jag: 22, tex: 0.3 });
  const r = { clip: reach };
  fill(P, [[546, 214, 1], [506, 214], [466, 238], [438, 292], [412, 372], [388, 456], [412, 420], [444, 318], [478, 258], [520, 232]], RED.lit, r);
  fill(P, [[572, 250], [536, 294], [496, 342], [474, 448], [430, 500], [520, 500], [590, 300]], RED.deep, r);
  lines(P, [[[530, 244], [494, 276], [466, 340], [448, 412]], [[524, 300], [490, 322], [442, 366]], [[484, 404], [450, 420], [410, 414]]], 4.6, INK, r);
  lines(P, [[[540, 224], [508, 236], [480, 262]], [[524, 216], [482, 246], [456, 296]]], 3, INK, r);
  fill(P, [[558, 244], [528, 252], [498, 286], [480, 340], [512, 318], [540, 278]], RED.dark, r);
  P.line([[524, 219], [488, 233], [460, 264], [440, 300]], [0, 4, 3, 0], RED.edge, { ...r, a1: 0.85 });
  P.line(reach.slice(0, 11), [1, 4, 5, 4.4, 2], INK);
  glow(P, [[506, 215], [467, 239], [439, 293], [413, 373], [390, 450]], 3.4, 0.75);
  held();
  // the sleeve takes the forearm back: one bent elbow, its torn mouth turned over
  const elbow = [[378, 470, 1], [398, 458, 1], [414, 470, 1], [434, 452, 1], [452, 462, 1], [478, 438, 1], [490, 470], [478, 508], [446, 532], [412, 536], [386, 522], [376, 498]];
  P.fill(elbow.map(([x, y, c]) => [x - 7, y + 10, c]), { col: "#120822", a1: 0.6 });
  P.fill(elbow, { col: RED.base, col2: RED.dark, grad: [420, 480, 450, 530], hard: 0.85, jag: 16, ink: INK, inkW: 3.6, inkV: 1.4, tex: 0.3 });
  const e = { clip: elbow };
  fill(P, [[376, 468], [398, 458], [414, 470], [402, 486], [396, 508], [410, 540], [370, 530]], RED.lit, e);
  fill(P, [[492, 440], [492, 510], [440, 540], [416, 540], [454, 506], [470, 468]], RED.deep, e);
  lines(P, [[[488, 452], [450, 486], [408, 500]], [[486, 476], [462, 506], [432, 522]], [[420, 472], [428, 492], [424, 508]]], 3.4, INK, e);
  P.line(elbow.slice(0, 6), [1, 3.4, 3.4, 3.4, 1], RED.edge);
  glow(P, [[378, 472], [377, 498], [388, 522], [412, 535]], 3, 0.8);
}

// The portrait below the head, in sheet px, turned three quarters: a thick neck into wide trapezius, a wrapped ribcage, the torn
// oxblood jacket with its collar folded over, and his hand held to the lens with one small still flame standing in it.
import { hash } from "./seal-head.js";
import { digit } from "./still-flame-body.js";

// how far the chest and jacket ride up under the chin
const UP = 30;
import { INK, RIM, head, toHero, toned, turned } from "./still-flame.js";

const RED = { base: "#66121f", dark: "#2f0a15", deep: "#19040b", lit: "#982330", hi: "#cc4840", edge: "#e27c5a" };
const CLOTH = { hi: "#fbf1de", base: "#c6b49c", low: "#8d7589", dark: "#66527a", deep: "#1a0e28" };
const SKIN = { lit: "#d29c8a", base: "#a8736c", dark: "#66405a", deep: "#351f3b" };

const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const fill = (P, q, col, o) => P.fill(q, { col, ...o });
const lines = (P, list, w, col, o) => { for (const l of list) P.line(l, [0, w, w * 0.6, 0], col, o); };
// the heavy outer line: the shape laid down fat in ink before anything is drawn on it
const heavy = (P, q) => P.fill(q, { col: INK, ink: INK, inkW: 19, inkV: 0.6 });
const moved = (q, dx, dy) => q.map(([x, y, c]) => [x + dx, y + dy, c]);
// the flame behind him, one thin hard strip on the near side only
const rim = (P, q, w = 4.4) => P.line(q, [0, w, w, w * 0.6, 0], RIM, { wob: 0.4 });

// ---- neck ------------------------------------------------------------------------------------------------------------------------
const NECK = [[566, 330], [580, 434], [560, 508], [506, 540], [420, 570], [348, 626], [316, 720], [316, 800, 1], [1230, 800, 1], [1196, 676], [1112, 588], [1002, 536], [920, 506], [880, 458], [866, 392], [864, 300]];

function neck(P, o) {
  heavy(P, NECK);
  P.fill(NECK, { col: "#776f92", ink: INK, inkW: 3, inkV: 2, tex: 0.22 });
  const c = { clip: NECK };
  // the near side takes the key; the far one and the root of the trapezius turn away
  fill(P, [[872, 310], [868, 394], [882, 456], [922, 504], [1004, 534], [1114, 590], [1180, 660, 1], [1040, 590], [948, 558], [876, 534], [840, 470], [842, 380]], "#a9a2bc", c);
  fill(P, [[560, 340], [584, 440], [560, 512], [506, 542], [420, 572], [346, 630], [316, 800], [520, 800], [556, 640, 1], [598, 560], [612, 470]], "#362c58", c);
  // two sternomastoids from behind the jaw down to the breastbone
  fill(P, [[850, 388], [830, 470], [782, 534], [716, 590, 1], [752, 588], [814, 540], [854, 478], [866, 420]], "#8f88a8", c);
  P.line([[846, 376], [824, 458], [774, 532], [706, 592]], [0, 6, 8.6, 3], INK, c);
  P.line([[868, 432], [848, 496], [798, 554], [732, 596]], [0, 3.4, 4.4, 0], INK, c);
  P.line([[584, 414], [602, 494], [638, 558], [684, 594]], [0, 5, 7.4, 3], INK, c);
  P.line([[622, 470], [640, 524], [670, 566]], [0, 2.6, 0], INK, c);
  // the collar bones, lit along the top, and the pit between them
  for (const [q, lit] of [[[[712, 600], [782, 584], [852, 558], [948, 538]], "#c2bbd2"], [[[668, 600], [616, 580], [548, 568], [470, 584]], "#756c92"]]) {
    fill(P, [...moved(q, 0, 4), ...moved([...q].reverse(), 2, 22)], "#2c2350", c);
    P.line(moved(q, 0, -6), [0, 7, 5, 0], lit, c);
    P.line(q, [3, 7.6, 4.6, 0], INK, c);
  }
  fill(P, [[672, 574], [688, 606], [708, 576], [690, 590]], "#140d2c", c);
  lines(P, [[[884, 470], [918, 522], [990, 552]], [[540, 500], [500, 540], [440, 562]]], 3.4, INK, c);
  for (let k = 0; k < 110; k++) {
    const u = hash(k + 3), v = hash(k + 63), x = 520 + 440 * u, y = 440 + 130 * v;
    P.line([[x, y], [x + 9 * (u - 0.5), y + 9], [x + 19 * (u - 0.5), y + 17]], [0, 2, 0], x > 800 && k % 2 ? "#cdc7dc" : "#2c2350", { ...c, a1: 0.8 });
  }
  // the jaw's one hard shadow across the top third of the neck
  const jaw = [[507, 280], [516, 326], [548, 358], [592, 381], [640, 388], [688, 381], [732, 358], [764, 326], [773, 280]].map(([x, y]) => turned(toHero, o)(x, y));
  const drop = [20, 40, 50, 56, 52, 46, 40, 32, 18].map((d) => d + UP);
  fill(P, [...jaw.map(([x, y], i) => [x - 14, y + drop[i], i === 1 || i === 3 ? 1 : 0]), [900, 240], [520, 240]], "#211842", c);
  if (!(o.light < 0)) return rim(P, [[863, 320], [865, 394], [879, 456], [919, 504], [1002, 534], [1100, 580]], 5);
  // the key crossed over: the other side of the throat takes it, and the jacket still lies over this
  fill(P, [[870, 320], [868, 394], [882, 456], [922, 504], [1004, 534], [1114, 590], [1100, 640], [940, 590], [850, 600], [760, 660], [800, 440]], "#1d1440", { ...c, a1: 0.7 });
  fill(P, [[566, 336], [582, 434], [562, 508], [506, 540], [606, 560], [622, 490], [606, 420], [598, 350]], "#b4adc8", c);
  rim(P, [[566, 334], [580, 434], [560, 508], [506, 540], [420, 570], [350, 626]], 5);
}

// ---- the wrapped ribcage ---------------------------------------------------------------------------------------------------------
const TORSO = [[540, 620], [640, 602], [700, 600], [800, 570], [910, 530], [960, 800, 1], [520, 800, 1]];

// one turn of bandage: a band round a volume, its shadow on the turn below, frayed where it was torn off the roll
function band(P, top, w, seed) {
  const q = [...top.map(([x, y], i) => [x, y, i === 0 || i === top.length - 1 ? 1 : 0]), ...[...top].reverse().map(([x, y], i) => [x - 5 + 10 * hash(seed + i), y + w * (0.92 + 0.16 * hash(seed + i + 9)), i === 0 || i === top.length - 1 ? 1 : 0])];
  fill(P, moved(q, -8, 17), CLOTH.deep, { clip: TORSO, a1: 0.85 });
  P.fill(q, { clip: TORSO, col: CLOTH.base, ink: INK, inkW: 3.4, inkV: 2, tex: 0.3 });
  const c = { clip: q };
  P.line(moved(top, 0, w * 0.8), [w * 0.3, w * 0.4, w * 0.3], CLOTH.low, c);
  P.line(moved(top, 0, 8), [0, 0, 4, 6, 0], CLOTH.hi, c);
  fill(P, [[400, 500], [700, 500], [668, 610, 1], [690, 640, 1], [640, 700], [622, 820], [400, 820]], CLOTH.dark, { ...c, a1: 0.93 });
  const along = (u, v) => { const i = Math.min(top.length - 2, Math.floor(u * (top.length - 1))), f = u * (top.length - 1) - i; return [top[i][0] + (top[i + 1][0] - top[i][0]) * f, top[i][1] + (top[i + 1][1] - top[i][1]) * f + v * w]; };
  for (let k = 0; k < 6; k++) {
    const u = 0.05 + 0.82 * hash(seed + k), v = 0.15 + 0.6 * hash(seed + k + 20);
    P.line([along(u, v), along(u + 0.07, v - 0.06), along(u + 0.15, v + 0.12)], [0, 2.4, 0], k % 3 ? INK : CLOTH.low, c);
  }
  for (let k = 0; k < 11; k++) {
    const u = 0.04 + 0.9 * hash(seed + k + 40), [x, y] = along(u, k % 2 ? 0.98 : 0.02), d = k % 2 ? 1 : -1;
    P.line([[x, y], [x + 7 * (hash(seed + k) - 0.3), y + d * (5 + 9 * hash(seed + k + 3))]], [3, 0], INK, { clip: TORSO });
    P.line([[x, y - d], [x + 6 * (hash(seed + k) - 0.3), y + d * (4 + 8 * hash(seed + k + 3))]], [1.4, 0], CLOTH.base, { clip: TORSO });
  }
}

function chest(P) {
  P.fill(TORSO, { col: "#4a3f68", ink: INK, inkW: 3, inkV: 1.6, tex: 0.22 });
  const c = { clip: TORSO };
  fill(P, [[720, 612], [790, 580], [874, 560], [920, 610, 1], [848, 594], [770, 612], [726, 648]], "#948daa", c);
  fill(P, [[540, 600], [640, 604], [700, 610, 1], [640, 640], [590, 700], [540, 800]], "#2a2048", c);
  // two pectorals under the wrapping, a turn over each rise
  band(P, [[556, 642], [626, 612], [692, 640], [770, 602], [850, 590], [936, 626]], 46, 5);
  band(P, [[548, 700], [628, 670], [694, 694], [770, 660], [852, 652], [938, 690]], 50, 25);
  band(P, [[540, 764], [630, 734], [696, 750], [778, 722], [860, 718], [946, 752]], 52, 45);
  band(P, [[916, 550], [856, 610], [780, 674], [696, 720], [610, 748], [540, 760]], 40, 65);
  lines(P, [[[708, 594], [700, 622], [704, 650]]], 6, INK, c);
}

// ---- the jacket ------------------------------------------------------------------------------------------------------------------
const NEAR = [[884, 506, 1], [976, 516], [1082, 540], [1174, 586], [1244, 652], [1292, 726], [1306, 800, 1], [796, 800, 1], [806, 722], [832, 638], [864, 560]];
const FAR = [[562, 522, 1], [480, 540], [398, 576], [330, 634], [288, 712], [268, 800, 1], [652, 800, 1], [638, 700], [608, 610]];

function near(P, o) {
  heavy(P, NEAR);
  P.fill(NEAR, { col: RED.base, ink: INK, inkW: 3, inkV: 1.6, tex: 0.3 });
  const c = { clip: NEAR };
  // the shoulder's cap to the key, one hot plane along its top
  fill(P, [[880, 504, 1], [976, 514], [1082, 538], [1176, 584], [1246, 650], [1296, 728, 1], [1208, 648], [1150, 632, 1], [1112, 594], [1056, 586, 1], [990, 556], [958, 572, 1], [940, 540], [884, 544]], RED.lit, c);
  fill(P, [[900, 506, 1], [978, 517], [1078, 541], [1164, 586], [1212, 626, 1], [1118, 572], [1046, 560, 1], [1012, 540], [940, 530]], RED.hi, c);
  // cel shadows that run out of the armpit and off the shoulder seam
  fill(P, [[1026, 606, 1], [1040, 700], [1078, 800], [868, 800], [930, 736, 1], [944, 696, 1], [908, 704, 1], [968, 650], [996, 612]], RED.dark, c);
  fill(P, [[1026, 640, 1], [1000, 700], [944, 790, 1], [1004, 752, 1], [1010, 796], [1062, 796], [1038, 716]], RED.deep, c);
  fill(P, [[1052, 604, 1], [1120, 636], [1190, 744, 1], [1124, 696, 1], [1150, 800], [1096, 800], [1056, 700]], RED.dark, c);
  fill(P, [[1020, 562, 1], [956, 570], [856, 634, 1], [950, 606, 1], [934, 632, 1], [1012, 596]], RED.dark, c);
  fill(P, [[1192, 636, 1], [1246, 700], [1262, 800], [1200, 800], [1214, 716]], RED.deep, c);
  // the armhole seam and the creases it pulls
  P.line([[1058, 540], [1028, 604], [1040, 700], [1078, 800]], [2, 7, 6, 3], INK, c);
  P.line([[1070, 544], [1042, 606], [1054, 700], [1092, 800]], [0, 3, 2.6, 0], RED.edge, c);
  lines(P, [[[1024, 612], [962, 646], [890, 722]], [[1030, 634], [990, 704], [948, 790]], [[1048, 606], [1116, 634], [1190, 746]], [[1020, 564], [950, 570], [854, 636]], [[1032, 660], [1010, 724], [1006, 796]]], 7, INK, c);
  lines(P, [[[1160, 610], [1206, 672], [1222, 756]], [[1100, 560], [1132, 590], [1142, 634]], [[976, 556], [936, 566], [900, 596]], [[1062, 690], [1108, 724], [1122, 786]]], 3, INK, c);
  // the seam has burst: one ragged rip with the wrapping under it, and a tongue of cloth hanging off its foot
  const slit = [[1062, 552], [1052, 582], [1090, 590], [1060, 606], [1074, 638], [1046, 630], [1040, 668], [1020, 646], [994, 682], [1006, 634], [1030, 620], [1014, 598], [1046, 588], [1036, 570]].map(([x, y]) => [x, y, 1]);
  P.fill(slit, { clip: NEAR, col: RED.deep, ink: INK, inkW: 5, inkV: 1.6, wob: 1 });
  P.line([[1052, 574], [1046, 612], [1026, 660]], [0, 16, 0], CLOTH.low, { clip: slit });
  P.line([[1062, 590], [1046, 614], [1036, 640]], [0, 4, 0], CLOTH.base, { clip: slit });
  const flap = [[1044, 628, 1], [1076, 638, 1], [1088, 676, 1], [1100, 708, 1], [1074, 690, 1], [1066, 704, 1], [1054, 668, 1]];
  fill(P, moved(flap, -9, 12), RED.deep, c);
  P.fill(flap, { col: RED.lit, ink: INK, inkW: 4.4, inkV: 1.6, wob: 0.8 });
  fill(P, [[1046, 630, 1], [1074, 638, 1], [1066, 668, 1]], RED.hi, { clip: flap });
  P.line([[1056, 642], [1070, 668], [1082, 694]], [0, 2.6, 0], INK, { clip: flap });
  for (const q of [[[1052, 578], [1072, 570], [1076, 556]], [[1030, 596], [1010, 586], [1000, 592]], [[1086, 590], [1104, 598], [1108, 614]], [[996, 680], [984, 690], [986, 702]]]) P.line(q, [2.8, 1.8, 0], RED.edge);

  // the front edge: a turned band with its own thickness, stitched
  const hem = [[884, 506, 1], [864, 560], [832, 638], [806, 722], [796, 800, 1], [850, 800, 1], [860, 726], [886, 648], [916, 574], [934, 512, 1]];
  fill(P, moved(hem, 9, 9), "#22060f", c);
  P.fill(hem, { col: "#4c0d19", ink: INK, inkW: 3.4, inkV: 1.4, tex: 0.3 });
  const seam = hem.slice(0, 5).map(([x, y]) => [x + 4, y]);
  P.line(seam, [2, 6, 5.4, 4, 2], RED.edge);
  for (let i = 0; i < 15; i += 2) { const u = i / 15, x = 910 - 80 * u - 8 * Math.sin(u * 3), y = 528 + 262 * u; P.line([[x, y], [x - 4, y + 10]], [2.2, 2.2], "#c86a55", { clip: hem }); }
  if (!(o.light < 0)) rim(P, [[960, 516], [1080, 541], [1172, 587], [1242, 652], [1290, 724]], 6);
}

function far(P) {
  heavy(P, FAR);
  P.fill(FAR, { col: "#4e0d1a", ink: INK, inkW: 3, inkV: 1.6, tex: 0.3 });
  const c = { clip: FAR };
  fill(P, [[560, 520, 1], [480, 538], [398, 574], [328, 634], [290, 700, 1], [356, 646], [398, 640, 1], [420, 600], [480, 576], [500, 586, 1], [544, 548]], "#7c1825", c);
  fill(P, [[440, 640, 1], [400, 720], [352, 800], [520, 800], [476, 744, 1], [520, 752, 1], [470, 690]], RED.deep, c);
  fill(P, [[520, 560, 1], [560, 640], [556, 700], [600, 800], [652, 800], [632, 690], [600, 608]], RED.dark, c);
  lines(P, [[[506, 552], [452, 632], [360, 744]], [[488, 600], [488, 680], [530, 770]], [[520, 556], [570, 640], [576, 720]], [[420, 590], [360, 640], [330, 712]]], 7, INK, c);
  const hem = [[562, 522, 1], [608, 610], [638, 700], [652, 800, 1], [596, 800, 1], [590, 704], [562, 620], [520, 536, 1]];
  P.fill(hem, { col: "#38080f", ink: INK, inkW: 3.4, inkV: 1.4, tex: 0.3 });
  P.line(hem.slice(0, 4).map(([x, y]) => [x - 5, y + 2]), [2, 5, 4, 2], "#a4483f");
}

// a collar folded over: what it throws, the thickness of the cloth, its top face, the rolled edge to the light and the stitching
function fold(P, leaf, edge, col, roll) {
  fill(P, moved(leaf, -12, 22), "#12040c", { a1: 0.82 });
  P.fill(moved(leaf, -4, 13), { col: RED.deep, ink: INK, inkW: 4, inkV: 1.4 });
  P.fill(leaf, { col, ink: INK, inkW: 4, inkV: 1.6, tex: 0.3 });
  const c = { clip: leaf };
  P.line(moved(edge, -16, 20), [0, 24, 30, 10], RED.dark, c);
  P.line(edge, [3, 9, 9, 4], roll, c);
  P.line(edge, [3, 6, 6, 3], INK, { a1: 0.9 });
  P.line(moved(edge, -5, 8), [1.4, 3.4, 3, 1], "#f3a47c", c);
  for (let k = 0; k < 9; k++) {
    const u = (k / 9) * (edge.length - 1), i = Math.floor(u), f = u - i, x = edge[i][0] + (edge[i + 1][0] - edge[i][0]) * f, y = edge[i][1] + (edge[i + 1][1] - edge[i][1]) * f;
    P.line([[x - 14, y + 15], [x - 8, y + 22]], [2, 2], "#c86a55", c);
  }
}

function collar(P, o) {
  const nearLeaf = [[862, 384, 1], [920, 420], [980, 478], [1018, 528, 1], [978, 530, 1], [984, 548, 1], [924, 566], [890, 612], [858, 660, 1], [862, 584], [882, 524], [872, 450]];
  fold(P, nearLeaf, [[862, 386], [920, 421], [979, 478], [1016, 527]], RED.base, RED.edge);
  lines(P, [[[872, 440], [906, 490], [906, 548]], [[898, 436], [950, 494], [976, 524]]], 4.6, INK, { clip: nearLeaf });
  const farLeaf = [[584, 424, 1], [532, 458], [492, 506], [466, 548, 1], [500, 546, 1], [498, 564, 1], [544, 570], [578, 604], [610, 648, 1], [604, 586], [590, 524], [588, 470]];
  fold(P, farLeaf, [[584, 426], [532, 459], [492, 506], [468, 547]], "#520e1b", "#a4483f");
  lines(P, [[[578, 466], [546, 510], [548, 556]]], 4.6, INK, { clip: farLeaf });
  for (const q of [[[980, 530], [996, 548], [1000, 566]], [[986, 544], [976, 562]], [[498, 564], [488, 584]], [[502, 552], [480, 560], [470, 576]]]) P.line(q, [2.6, 1.6, 0], INK);
  if (!(o.light < 0)) rim(P, [[866, 386], [922, 423], [980, 480], [1014, 524]], 4);
}

// the cloth's outer ends in the wind; where it is sewn to him it holds
const flutter = ({ t = 0, wind = 0 }) => (x, y) => {
  const w = wind * clamp((Math.hypot(x - 730, y - 560) - 130) / 300);
  return [x + w * (10 + 18 * Math.sin(t * 7 - y * 0.02)), y + w * 13 * Math.sin(t * 9 - x * 0.016)];
};

// the key crossed over to his far side: the near half goes under, planes and the flame's strip come up on the other
function crossed(P) {
  fill(P, NEAR, "#100618", { clip: NEAR, a1: 0.56 });
  fill(P, [[562, 522, 1], [480, 540], [398, 576], [330, 634], [288, 712], [268, 800, 1], [336, 800, 1], [368, 700], [424, 628], [494, 576]], "#a5262f", { clip: FAR });
  fill(P, [[540, 556, 1], [486, 600], [452, 690], [462, 800, 1], [492, 800], [482, 690], [516, 612]], "#7c1825", { clip: FAR });
  rim(P, [[558, 524], [480, 540], [398, 576], [330, 634], [288, 712]], 6);
}

// o: the acting of still-flame.js (breath, t, wind, light, dim, flat, and yaw pitch roll so the throat's shadow follows the head)
export function torso(P, o = {}) {
  const Q = toned(P, o), breath = o.breath ?? 0;
  Q.with((x, y) => [x, y - UP - 10 * breath * clamp((800 - y) / 300), 1], () => {
    neck(Q, o);
    chest(Q);
    Q.with(flutter(o), () => {
      far(Q);
      near(Q, o);
      collar(Q, o);
      if (o.light < 0 && !o.flat) crossed(Q);
    });
  });
}

// ---- his hand, to the lens, and the flame standing in it ---------------------------------------------------------------------------
// hand space: the middle of the palm at 0, 0, the fingers up
const FINGERS = [
  [[46, -30, 52], [74, -92, 45], [78, -144, 39], [58, -178, 33]],
  [[0, -42, 54], [-4, -122, 48], [0, -176, 42], [20, -208, 35]],
  [[-47, -36, 50], [-72, -106, 44], [-72, -154, 38], [-50, -178, 32]],
  [[-78, -10, 41], [-118, -58, 35], [-128, -102, 30], [-112, -130, 25]],
];
// from the thumb's base joint to its tip; under the base joint the muscle runs down into the wrist
const THUMB = [[84, 40, 52], [130, 2, 43], [146, -44, 36], [134, -88, 27]];
// the same hand spread flat, to strike with
const OPEN = [
  [[46, -30, 52], [72, -100, 45], [90, -164, 39], [104, -220, 33]],
  [[0, -42, 54], [0, -130, 48], [2, -204, 42], [4, -266, 35]],
  [[-47, -36, 50], [-64, -116, 44], [-76, -182, 38], [-86, -240, 32]],
  [[-78, -10, 41], [-114, -70, 35], [-138, -120, 30], [-156, -164, 25]],
];
const OPEN_THUMB = [[84, 40, 52], [138, 6, 43], [178, -30, 36], [210, -70, 27]];
const PALM = [[-56, 124, 1], [-82, 76], [-100, 22], [-98, -30], [-62, -58], [-10, -70], [42, -60], [72, -30], [96, 6], [108, 50], [96, 92], [66, 124, 1]];
const ARM = [[-60, 108, 1], [68, 108, 1], [44, 200], [34, 330, 1], [-140, 330, 1], [-104, 220]];

// a candle's flame: round foot, full belly, drawn out to a point, perfectly upright
const drop = (cx, yb, yt, w) => {
  const half = [0.04, 0.16, 0.3, 0.45, 0.6, 0.75, 0.88].map((h) => [w * (h < 0.3 ? Math.sqrt(1 - 0.8 * ((0.3 - h) / 0.3) ** 2) : (0.5 + 0.5 * Math.cos((Math.PI * (h - 0.3)) / 0.7)) ** 0.8), yb - h * (yb - yt)]);
  return [[cx, yb + w * 0.3], ...half.map(([x, y]) => [cx - x, y]), [cx, yt, 1], ...half.reverse().map(([x, y]) => [cx + x, y])];
};

// a hard sliver of light inside the finger's edge, on whichever side faces the flame
function lip(P, d) {
  const n = d.map((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const k = n[1][0] * (6 - d[1][0]) + n[1][1] * (-86 - d[1][1]) > 0 ? 1 : -1;
  const at = (i, r) => [d[i][0] + n[i][0] * k * r * d[i][2], d[i][1] + n[i][1] * k * r * d[i][2]];
  // from the second joint up, so it never crosses the palm
  const ids = d.map((p, i) => i).slice(1);
  P.fill([...ids.map((i) => at(i, 0.45)), ...ids.map((i) => at(i, i === 1 || i === d.length - 1 ? 0.43 : 0.31)).reverse()], { col: "#8fe6e2", a1: 0.85, wob: 0.3 });
}

function forearm(P) {
  P.fill(ARM, { col: CLOTH.base, ink: INK, inkW: 4, inkV: 1.8, tex: 0.3 });
  const c = { clip: ARM };
  fill(P, [[-150, 100], [-30, 100], [-46, 190, 1], [-30, 214], [-66, 340], [-150, 340]], CLOTH.dark, c);
  for (let i = 0; i < 6; i++) {
    const y = 120 + 36 * i, hoop = [[-150, y + 6], [-70, y + 26 + 3 * hash(i)], [0, y + 22], [80, y - 12]];
    P.line(moved(hoop, -5, 11), [12, 14, 14, 12], CLOTH.deep, { ...c, a1: 0.55 });
    P.line(hoop, [3, 5.4, 5, 3], INK, c);
    P.line(moved(hoop, 4, -8), [0, 3, 4, 0], CLOTH.hi, { ...c, a1: 0.9 });
  }
}

function flame(P) {
  P.fill(drop(6, 16, -196, 70), { col: [0.08, 0.4, 0.75], add: 1, soft: 42, a1: 0.5, wob: 0 });
  P.fill(drop(6, 12, -210, 46), { col: "#2b1c96", ink: "#a387ff", inkW: 4.2, inkV: 0.3, wob: 0.2 });
  P.fill(drop(8, 9, -152, 32), { col: "#1370c2", wob: 0.2 });
  P.fill(drop(9, 7, -96, 21), { col: [0.22, 1.25, 1.3], wob: 0.2 });
  P.fill(drop(9, 4, -44, 10), { col: [1.5, 1.85, 1.75], wob: 0.2 });
  P.fill(drop(8, 9, -130, 30), { col: [0.1, 0.55, 0.7], add: 1, soft: 24, a1: 0.45, wob: 0 });
}

// the thumb and the muscle it grows from as one shape: its outer contour is inked, into the palm it has no edge, only its crease
function thumb(P, j) {
  const side = (i, k) => {
    const a = j[Math.max(0, i - 1)], b = j[Math.min(j.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (k * j[i][2]) / 2;
    return [j[i][0] - ((b[1] - a[1]) / l) * w, j[i][1] + ((b[0] - a[0]) / l) * w];
  };
  const [tx, ty, tw] = j[3], [px, py] = j[2], l = Math.hypot(tx - px, ty - py), ux = (tx - px) / l, uy = (ty - py) / l;
  const tip = [tx + ux * tw * 0.55, ty + uy * tw * 0.55];
  const outer = [[52, 128, 1], [84, 110], [104, 86], [side(0, 1)[0] + 2, side(0, 1)[1] + 6], side(1, 1), side(2, 1), side(3, 1), tip, side(3, -1), side(2, -1), side(1, -1), [j[0][0] - 14, j[0][1] - 40]];
  const mass = [...outer, [42, -20], [22, 30], [12, 80], [16, 126, 1]];
  P.fill(mass, { col: SKIN.base, tex: 0.25, wob: 0.3 });
  const c = { clip: mass, wob: 0.3 };
  // the muscle: a long flat plane to the flame and the shade that runs under it to the wrist, no round pad
  fill(P, [[30, 100, 1], [34, 58], [50, 24], [side(0, -1)[0] + 8, side(0, -1)[1] + 4, 1], [66, 46], [52, 72], [42, 104]], SKIN.lit, c);
  fill(P, [[50, 132, 1], [76, 96], [86, 66], [j[0][0] + 14, j[0][1] + 4, 1], side(1, 0.2), side(2, 0.25), side(3, 0.2), [tip[0] + 8, tip[1]], [side(2, 1.6)[0], side(2, 1.6)[1]], [side(1, 1.6)[0], side(1, 1.6)[1]], [130, 90], [96, 140]], SKIN.dark, c);
  fill(P, [[62, 134, 1], [92, 98], [108, 62, 1], side(1, 0.72), side(2, 0.7), [side(2, 1.6)[0], side(2, 1.6)[1]], [140, 80], [100, 150]], SKIN.deep, c);
  P.line(outer, [1.4, 3.6, 5, 6.2, 6.4, 5.4, 4.6, 4, 3.6, 3.4, 4.2, 1.4], INK, { wob: 0.3 });
  // the crease from the web down to the heel, and a short one that leaves it
  P.line([[58, -34], [36, -4], [24, 36], [22, 82], [30, 118]], [0, 4.6, 4.2, 2.4, 0], INK, { wob: 0.3 });
  P.line([[40, 4], [52, 24], [56, 46]], [0, 2.4, 0], INK, c);
  // the two joints
  for (const [i, k] of [[1, 1], [2, 0.8]]) P.line([side(i, 0.9), [mix(j[i][0], j[i + 1][0], 0.16), mix(j[i][1], j[i + 1][1], 0.16)], side(i, -0.2)], [0, 3 * k, 0], INK, c);
  P.line([side(1, -0.6), side(2, -0.62), side(3, -0.55)], [0, 3.4, 0], SKIN.lit, c);
  // the nail, seen edge on along the outer side of the last joint
  const at = (u, v) => [tx - ux * u - uy * v, ty - uy * u + ux * v];
  P.fill([at(-6, 8), at(4, 12), at(20, 11), at(25, 6), at(18, 2), at(2, 0)], { col: "#dfb4a6", ink: INK, inkW: 2.4, inkV: 0.3, wob: 0.2 });
  return mass;
}

// flame 1 as he holds it, 0 put out; open 0 curled round it, 1 spread flat; dim and flat as in still-flame.js
export function hand(P, { at = [258, 560], k = 1.22, tilt = 0, flame: lit = 1, open = 0, dim, flat } = {}) {
  const Q = toned(P, { dim, flat }), co = Math.cos(tilt), si = Math.sin(tilt);
  const bend = (a, b) => a.map((p, i) => [mix(p[0], b[i][0], open), mix(p[1], b[i][1], open), p[2]]);
  const fingers = FINGERS.map((d, i) => bend(d, OPEN[i])), th = bend(THUMB, OPEN_THUMB);
  Q.with((x, y) => [at[0] + (x * co - y * si) * k, at[1] + (x * si + y * co) * k, k], () => {
    heavy(Q, ARM);
    heavy(Q, PALM);
    for (const d of [...fingers, th]) Q.line(d, d.map((p) => p[2] + 16), INK);
    heavy(Q, [[52, 128], [106, 84], [100, 30], [46, 0], [16, 126]]);
    forearm(Q);
    Q.fill(PALM, { col: SKIN.base, ink: INK, inkW: 4, inkV: 1.6, tex: 0.25, wob: 0.3 });
    const c = { clip: PALM, wob: 0.3 };
    // the hollow the flame lights, the heel and the outer edge in shade
    fill(Q, [[-52, -46], [6, -52], [52, -28], [34, 14, 1], [4, 34], [-48, 14]], SKIN.lit, c);
    fill(Q, [[-120, -60], [-66, -40, 1], [-52, 20], [-20, 66, 1], [20, 84], [80, 140], [-120, 140]], SKIN.dark, c);
    fill(Q, [[-120, 10], [-74, 40, 1], [-46, 92], [-30, 140], [-120, 140]], SKIN.deep, c);
    lines(Q, [[[56, -20], [16, -24], [-30, -18], [-70, -38]]], 4.4, INK, c);
    lines(Q, [[[-52, 92], [-10, 106], [30, 104]]], 2.2, INK, c);
    for (const d of fingers) digit(Q, d, 1.2, SKIN);
    // spread flat, the palm comes up over the fingers' round roots and only their creases are left
    if (open > 0.5) {
      fill(Q, [[-94, 6], [-98, -30, 1], [-50, -60], [-4, -68], [44, -56], [68, -30, 1], [54, -6], [-40, 8]], SKIN.base, { wob: 0.3 });
      lines(Q, [[[-92, -30], [-78, -38], [-64, -38]], [[-66, -62], [-46, -68], [-28, -64]], [[-22, -74], [0, -78], [22, -73]], [[26, -62], [46, -62], [62, -52]]], 3.4, INK);
    }
    // upright however the hand is tilted, and turned down as a lamp is
    if (lit > 0.03) Q.with((x, y) => [6 + ((x - 6) * co + (y - 16) * si) * lit, 16 + (-(x - 6) * si + (y - 16) * co) * lit, lit], () => flame(Q));
    thumb(Q, th);
    // the flame's colour along every edge that faces it
    if (lit > 0.5) for (const d of [...fingers, th]) lip(Q, d);
    // the wrap round the wrist
    const cuff = [[-66, 96, 1], [-4, 112], [72, 92, 1], [70, 130, 1], [-2, 150], [-70, 134, 1]];
    fill(Q, moved(cuff, -6, 12), CLOTH.deep, { a1: 0.6 });
    Q.fill(cuff, { col: CLOTH.base, ink: INK, inkW: 4.4, inkV: 1.6, tex: 0.3 });
    const w = { clip: cuff };
    fill(Q, [[-80, 90], [-26, 110, 1], [-40, 170], [-80, 170]], CLOTH.dark, w);
    lines(Q, [[[-66, 118], [-6, 132], [72, 108]]], 4, INK, w);
    lines(Q, [[[-20, 122], [20, 122], [62, 106]]], 3.4, CLOTH.hi, w);
  });
}

// the portrait whole, on the sheet: camera near { x: 640, y: 360, zoom: 1.02, roll: -0.022 }. o: the acting of still-flame.js,
// hand: false or the options of hand(); edge "#rrggbb" puts one lit side on a silhouette
export function bust(P, o = {}) {
  if (o.flat && o.edge) P.with((x, y) => [x + (o.light < 0 ? -6 : 6), y - 5], () => bust(P, { ...o, flat: o.edge, edge: null, eyes: false }));
  torso(P, o);
  head(P, toHero, o);
  if (o.hand !== false) hand(P, { at: [258, 560 - 6 * (o.breath ?? 0)], dim: o.dim, flat: o.flat, ...o.hand });
}

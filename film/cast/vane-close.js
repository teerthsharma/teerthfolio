// The swordsman close, shut in the glass, drawn at Vane's finish: a long head on a square jaw, a heavy neck, lidded eyes under
// a hard brow, teeth set, sweat. And his hand going flat on the pane. Sheet px; the face stands at (590, 290), the palm at (892, 470).
import { hash } from "../fx.js";

const INK = "#06050c", RIM = "#46e6d8", CX = 590;
const FUR = "#667084", LIT = "#97a6b8", PALE = "#c9d3dc", SHADOW = "#2c3450", CORE = "#171d33";
const flip = (pts) => pts.map(([x, y, c]) => [2 * CX - x, y, c]);
const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

const HEAD = [[590, 124], [648, 130], [694, 152], [724, 190], [738, 240], [741, 300], [732, 352], [713, 404, 1], [678, 438], [638, 468, 1], [542, 468, 1], [502, 438], [467, 404, 1], [448, 352], [439, 300], [442, 240], [456, 190], [486, 152], [532, 130]];
// the swordsman's cropped bristles and band, fitted to this longer head
const onHead = (pts) => pts.map(([x, y, c]) => [CX + (x - 640) * 1.14, 124 + (y - 96) * 1.05, c]);
const BRISTLE = onHead([[506, 236, 1], [494, 196], [478, 160, 1], [508, 160], [500, 116, 1], [540, 130], [546, 84, 1], [574, 106], [604, 64, 1], [620, 98], [668, 60, 1], [672, 94], [738, 66, 1], [722, 102], [792, 88, 1], [758, 120], [822, 134, 1], [774, 148], [820, 184, 1], [774, 184], [792, 236, 1], [762, 206], [736, 156, 1], [712, 168], [694, 144, 1], [668, 164], [642, 140, 1], [630, 166], [604, 146, 1], [592, 168], [566, 150, 1], [556, 174], [532, 166, 1], [528, 204]]);
const BAND = onHead([[506, 164], [576, 138], [640, 134], [704, 138], [774, 164], [776, 192], [704, 166], [640, 162], [576, 166], [504, 192]]);

function body(P) {
  const neck = [[486, 370], [468, 500], [424, 566], [590, 660], [756, 566], [712, 500], [694, 370]];
  P.fill(neck, { col: "#4d566c", ink: INK, inkW: 5, wob: 0.3 });
  P.fill([[476, 372], [580, 450], [566, 560], [590, 660], [420, 570], [466, 500]], { col: CORE, a1: 0.85, clip: neck, wob: 0 });
  P.fill([[580, 440], [700, 372], [704, 420], [640, 500], [590, 520]], { col: CORE, a1: 0.75, clip: neck, wob: 0 });
  P.line([[694, 420], [668, 520], [628, 604]], [0, 6, 0], INK, { clip: neck });
  P.line([[708, 430], [704, 496], [748, 560]], [0, 7, 0], RIM, { clip: neck });
  // shoulders past both edges: a black jacket lapped aslant from one shoulder, pale edge and toggles, the sleeve seam torn
  const chest = [[428, 556], [296, 592], [170, 660], [104, 780, 1], [1120, 780, 1], [1030, 650], [890, 588], [752, 556], [590, 612]];
  P.fill(chest, { col: "#2e2a3c", col2: "#121019", grad: [590, 560, 590, 730], ink: INK, inkW: 6, tex: 0.28, rim: RIM, rimW: 9, rimDir: [0.7, -0.7], wob: 0.3 });
  P.fill([[590, 612], [820, 560], [1040, 660], [1130, 790], [760, 790], [690, 700]], { clip: chest, col: INK, a1: 0.7, wob: 0 });
  const flap = [[430, 566], [560, 640], [700, 700], [820, 776]];
  P.line(flap, [22, 30, 30, 26], INK, { clip: chest, wob: 0.2 });
  P.line(flap, [9, 15, 15, 13], "#c6cbd9", { clip: chest, wob: 0.2 });
  for (const [x, y] of [[520, 617], [642, 678], [756, 734]]) {
    P.line([[x + 24, y - 38], [x - 12, y + 14]], [20, 20], INK, { clip: chest });
    P.line([[x + 20, y - 32], [x - 9, y + 10]], [9, 9], "#c6cbd9", { clip: chest });
  }
  for (const s of [-1, 1]) {
    P.line([[CX + s * 250, 590], [CX + s * 318, 650], [CX + s * 336, 760]], [0, 7, 4], "#4a455a", { clip: chest });
    P.line([[CX + s * 366, 626], [CX + s * 404, 690, 1], [CX + s * 374, 690, 1], [CX + s * 420, 772]], [3, 6, 6, 3], INK, { clip: chest });
  }
  // a high collar standing round the heavy neck, clasped at one side
  const collar = [[452, 512, 1], [488, 562], [548, 590], [640, 594], [700, 570], [736, 508, 1], [748, 576], [700, 628], [612, 650], [520, 636], [444, 578]];
  P.fill(collar, { col: "#3a3550", col2: "#171420", grad: [700, 560, 500, 640], ink: INK, inkW: 6, rim: RIM, rimW: 7, rimDir: [0.8, -0.6], wob: 0.3 });
  P.line([[452, 516], [488, 564], [548, 592], [640, 596], [700, 572], [735, 512]], [3, 7, 8, 8, 7, 3], "#c6cbd9", { wob: 0.2 });
  P.line([[510, 578], [504, 646]], [13, 13], INK);
  P.line([[510, 582], [505, 640]], [6, 6], "#c6cbd9");
}
function eye(P, s, look, shake, fear) {
  const x = CX + s * 66, y = 268, M = (pts) => pts.map(([u, v, c]) => [x + s * u, y + v, c]);
  P.fill(M([[-44, -4], [-10, -24], [34, -16], [46, 4], [30, 26], [-6, 30], [-36, 20]]), { col: CORE, a1: 0.8, soft: 3, wob: 0 });
  const ball = M(fear ? [[-36, 4, 1], [-22, -20], [6, -26], [30, -16], [40, 6, 1], [24, 24], [-2, 28], [-24, 22]] : [[-36, 3, 1], [-18, -7], [8, -10], [30, -5], [40, 5, 1], [22, 13], [-4, 14], [-24, 11]]);
  P.fill(ball, { col: "#dfe6ee", ink: INK, inkW: 3, wob: 0.2 });
  P.fill(M([[-40, -14], [44, -14], [44, 0], [-40, 2]]), { col: "#8c95ad", clip: ball, wob: 0 });
  // fear: the irises gone small, adrift in the white
  const ix = x + look[0] + shake, iy = y + 3 + look[1];
  P.fill(oval(ix, iy, fear ? 5.4 : 7, fear ? 5.6 : 7.4), { col: "#c9a23c", ink: INK, inkW: 2.6, clip: ball, wob: 0 });
  P.fill(oval(ix, iy, fear ? 1.8 : 2.8, fear ? 2 : 3), { col: INK, clip: ball, wob: 0 });
  P.fill(oval(ix - s * 2.6, iy - 3, 1.7, 1.7), { col: "#ffffff", clip: ball, wob: 0 });
  P.line(M(fear ? [[-42, 6], [-22, -22], [6, -29], [31, -18], [46, 8]] : [[-42, 5], [-20, -9], [8, -12], [31, -7], [46, 7]]), [2, 9, 11, 8, 2], INK, { wob: 0.2 });
  P.line(M([[-22, fear ? 32 : 16], [0, fear ? 36 : 19], [24, fear ? 31 : 15]]), [0, 2.6, 0], INK);
  P.line(M([[-30, fear ? 40 : 26], [-4, fear ? 47 : 33], [30, fear ? 40 : 26]]), [0, 2.6, 0], INK, { a1: 0.7 });
  // the brow: one hard wedge, driven down to the nose
  const brow = M(fear ? [[-50, -48, 1], [-24, -56], [10, -46], [46, -24, 1], [38, -18], [6, -32], [-30, -36]] : [[-52, -2, 1], [-30, -26], [6, -28], [44, -22, 1], [42, -4], [8, -9], [-26, -8]]);
  P.fill(brow, { col: "#0b0a14", ink: INK, inkW: 3, wob: 0.3 });
  P.line([brow[1], brow[2], brow[3]].map(([u, v]) => [u, v - 5]), [0, 3, 0], s > 0 ? "#b9d3e0" : "#6d7a98", { wob: 0.3 });
}
function cry(P, shake) {
  const y = 408 + shake;
  const maw = [[542, y - 6, 1], [562, y - 24], [590, y - 28], [618, y - 24], [638, y - 6, 1], [634, y + 30], [612, y + 52], [590, y + 56], [568, y + 52], [546, y + 30]];
  P.fill(maw, { col: "#1a0610", ink: INK, inkW: 5, wob: 0.3 });
  P.fill(oval(590, y + 46, 30, 14), { col: "#7a2b3a", clip: maw, wob: 0 });
  P.fill([[540, y - 30, 1], [640, y - 30, 1], [634, y - 12, 1], [612, y - 15], [590, y - 16], [568, y - 15], [546, y - 12, 1]], { col: "#e6e9ee", col2: "#9aa0b2", grad: [590, y - 12, 590, y - 28], ink: INK, inkW: 2.4, clip: maw, wob: 0.2 });
  for (const k of [-1, 1]) P.fill([[CX + k * 38, y - 17, 1], [CX + k * 26, y - 17, 1], [CX + k * 31, y + 3, 1]], { col: "#f4f6fa", ink: INK, inkW: 2, clip: maw, wob: 0.1 });
  for (const x of [562, 576, 590, 604, 618]) P.line([[x, y - 28], [x, y - 14]], [2, 2], "#3a2a38", { clip: maw, wob: 0 });
  P.line([[552, y + 66], [590, y + 70], [628, y + 66]], [0, 4, 0], INK);
}
function mouth(P, shake) {
  const y = 406 + shake * 0.6;
  // corners dragged down off the teeth: a grimace, not a grin
  const maw = [[526, y + 6, 1], [548, y - 16], [590, y - 20], [632, y - 16], [654, y + 6, 1], [640, y + 25], [614, y + 21], [566, y + 21], [540, y + 25]];
  P.fill(maw, { col: "#1a0610", ink: INK, inkW: 5, wob: 0.3 });
  const upper = [[530, y + 2, 1], [549, y - 13], [590, y - 17], [631, y - 13], [650, y + 2, 1], [632, y], [590, y + 1], [548, y]];
  const lower = [[538, y + 8, 1], [590, y + 7], [642, y + 8, 1], [636, y + 20], [612, y + 17], [568, y + 17], [544, y + 20]];
  P.fill(upper, { col: "#e6e9ee", col2: "#9aa0b2", grad: [590, y + 6, 590, y - 16], hard: 0.6, ink: INK, inkW: 2.4, clip: maw, wob: 0.2 });
  P.fill(lower, { col: "#c9cdd9", col2: "#7d8298", grad: [590, y + 10, 590, y + 24], hard: 0.6, ink: INK, inkW: 2.4, clip: maw, wob: 0.2 });
  for (const x of [545, 560, 575, 590, 605, 620, 635]) P.line([[x, y - 18], [x + (x - 590) * 0.04, y + 22]], [2.2, 2.2], "#3a2a38", { clip: maw, wob: 0 });
  // the canines, and the lips drawn back hard off them
  for (const k of [-1, 1]) P.fill([[CX + k * 44, y - 13, 1], [CX + k * 30, y - 15, 1], [CX + k * 37, y + 11, 1]], { col: "#f4f6fa", ink: INK, inkW: 2, wob: 0.1 });
  P.line([[516, y + 20], [527, y + 6], [548, y - 17]], [0, 5, 3], INK);
  P.line([[664, y + 20], [653, y + 6], [632, y - 17]], [0, 5, 3], INK);
  P.line([[560, y + 40], [590, y + 37], [622, y + 40]], [0, 4, 0], INK);
}
function drop(P, x, y, k) {
  const q = [[x, y - 17 * k, 1], [x + 5 * k, y - 6 * k], [x + 8 * k, y + 3 * k], [x, y + 10 * k], [x - 8 * k, y + 3 * k], [x - 5 * k, y - 6 * k]];
  P.fill(q, { col: "#c4f1ea", col2: "#57a9b4", grad: [x - 6, y - 8, x + 6, y + 10], ink: INK, inkW: 2.4, wob: 0.2 });
  P.line([[x - 3.6 * k, y - 1 * k], [x - 3 * k, y + 4 * k]], [3 * k, 1.6 * k], "#ffffff", { wob: 0 });
}
// close: neck, shoulders and head. o as foeSkull's
export function foeClose(P, o = {}) {
  body(P);
  foeSkull(P, o);
}
// the head alone, as long and as finished wherever he is near enough to read.
// t; look [dx, dy] px; still: nothing trembles; sweat; fly 0..1: the band's tails carried on past a stop; fear: the face gives way
export function foeSkull(P, { t = 0, look = [0, 0], still = false, sweat: wet = true, fly = 0, fear = false } = {}) {
  const shake = still ? 0 : Math.floor(t * 12) % 2 ? 1.3 : -1.3;
  for (const s of [-1, 1]) { // ears of fur off the jaw
    const q = [[462, 300, 1], [424, 330], [404, 372, 1], [436, 362], [424, 408, 1], [456, 392], [454, 430, 1], [486, 410], [500, 380]];
    P.fill(s < 0 ? q : flip(q), { col: s < 0 ? SHADOW : LIT, ink: INK, inkW: 4, wob: 0.6 });
  }
  P.fill(HEAD, { col: FUR, ink: INK, inkW: 6, inkV: 0.6, wob: 0.3 });
  const on = { clip: HEAD, wob: 0.3 };
  // one key from the right: the lit cheek and jaw, then the far half and the socket of the face in one hard shadow with a darker core
  P.fill([[668, 290], [712, 250], [760, 260], [760, 420], [690, 452], [650, 440], [668, 396], [690, 350]], { ...on, col: LIT });
  P.fill([[400, 60], [590, 60], [584, 196], [566, 250], [574, 330], [540, 364], [520, 396], [530, 442], [552, 480], [400, 480]], { ...on, col: SHADOW, a1: 0.92 });
  P.fill([[400, 60], [500, 60], [486, 240], [468, 300], [478, 390], [508, 440], [500, 480], [400, 480]], { ...on, col: CORE, a1: 0.9 });
  P.fill([[420, 120], [760, 120], [760, 252], [696, 262, 1], [664, 284], [634, 266, 1], [590, 278], [548, 268, 1], [514, 290], [480, 262, 1], [420, 270]], { ...on, col: SHADOW, a1: 0.82 });
  // planes of the jaw
  P.line([[462, 388], [500, 410], [534, 440]], [0, 4, 0], INK, on);
  P.line([[720, 384], [684, 410], [648, 444]], [0, 4, 0], INK, on);
  P.line([[726, 176], [738, 250], [735, 340], [712, 400], [668, 444]], [0, 7, 9, 7, 0], RIM, on);
  P.line([[452, 218], [444, 290], [452, 356]], [0, 4.6, 0], "#2f9e9a", on);
  // the muzzle: two broad pads under the nose
  const pad = [[590, 334], [560, 328], [528, 338], [508, 362], [510, 392], [534, 404], [566, 390], [590, 386, 1]];
  P.fill(pad, { col: "#7d87a0", col2: "#525c7a", grad: [520, 340, 570, 400], ink: INK, inkW: 3.6, wob: 0.3 });
  P.fill(flip(pad), { col: PALE, col2: "#8d9bb0", grad: [650, 344, 604, 402], hard: 0.7, ink: INK, inkW: 3.6, wob: 0.3 });
  (fear ? cry : mouth)(P, shake);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const u = i % 3, v = Math.floor(i / 3); P.fill(oval(CX + s * (32 + u * 15 + v * 2), 354 + v * 12 + u * 1.5, 2.1, 1.9, 8), { col: INK, wob: 0 }); }
  const nose = [[590, 318], [616, 320], [628, 332], [618, 346], [600, 356], [590, 362, 1], [580, 356], [562, 346], [552, 332], [564, 320]];
  P.fill(nose, { col: "#1b1e2c", col2: "#4f586f", grad: [590, 346, 596, 320], ink: INK, inkW: 4, wob: 0.2 });
  for (const s of [-1, 1]) P.fill(oval(CX + s * 17, 341, 7, 4.4, 10), { col: "#04030a", wob: 0 });
  P.line([[604, 325], [618, 327], [622, 333]], [0, 4, 0], "#d9e9ec", { wob: 0 });
  P.line([[590, 362], [590, 384]], [3, 3], INK);
  for (const s of [-1, 1]) for (const [dy, len, drop] of [[352, 132, 20], [366, 144, 52], [380, 126, 82]]) {
    const q = [[CX + s * 56, dy], [CX + s * (56 + len * 0.55), dy + drop * 0.2 + shake], [CX + s * (56 + len), dy + drop + shake * 2]];
    P.line(q.map(([x, y]) => [x + 1, y + 2.4]), [5, 3, 0], INK, { a1: 0.8 });
    P.line(q, [3.4, 2, 0], s > 0 ? "#e9f4f8" : "#a9bcd6");
  }
  for (const s of [-1, 1]) eye(P, s, look, shake, fear);
  // the furrow the brows squeeze up, and the bridge
  P.line([[574, 228], [582, 246], [578, 268]], [0, 5, 0], INK);
  P.line([[608, 224], [601, 244], [605, 264]], [0, 4.4, 0], INK);
  P.line([[566, 296], [562, 314], [554, 326]], [0, 4, 0], INK);
  for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = CX + s * (60 + 80 * hash(i)), y = 300 + 130 * hash(i + 7); P.line([[x, y], [x + s * 5, y + 9]], [2.4, 0], s > 0 ? INK : "#626f8c", { clip: HEAD, a1: 0.7, wob: 0 }); }
  // bristles, the band and its tails
  P.fill(BRISTLE, { col: "#100e18", ink: INK, inkW: 5, rim: RIM, rimW: 8, rimDir: [0.6, -0.8], wob: 0.3 });
  for (let i = 0; i < 26; i++) { const u = i / 25, x = 468 + 250 * u, y = 182 - 46 * Math.sin(u * 3.14) + 14 * hash(i); P.line([[x, y], [x + 8 + u * 24, y - 16 - 30 * hash(i + 3)]], [3, 0], i % 4 ? "#343142" : "#3f8f92", { wob: 0 }); }
  for (const q of [[[768, 170], [830, 152], [884, 184], [950, 170]], [[766, 182], [812, 220], [846, 270], [870, 330]]].map((tail) => onHead(tail.map(([x, y], i) => [x + 40 * fly * i, y - 22 * fly * i])))) { P.line(q, [22, 26, 22, 10], INK); P.line(q, [14, 18, 14, 4], "#cfd4de"); }
  P.fill(BAND, { col: "#dfe4ea", ink: INK, inkW: 4, shade: "#7b8098", shadeW: 16, rim: RIM, rimW: 4, rimDir: [0.8, -0.6], wob: 0.2 });
  if (!wet) return;
  drop(P, 716, 250 + ((t * 26) % 26), 1.15);
  drop(P, 505, 224, 0.95);
  drop(P, 690, 366 + ((t * 18) % 18), 0.8);
}

// ---- the hand ---------------------------------------------------------------------------------------------------------------------
const SKIN = "#737e95", DEEP = "#333b57", DARKEST = "#1c2238";
// a man's palm toward us, thumb to the screen left: [u, v, corner] about the middle of the palm; the tips are squared off flat
const PALM = [[-42, 114, 1], [-54, 84], [-82, 60], [-94, 30], [-96, 8], [-116, -10], [-138, -34], [-150, -56, 1], [-142, -72], [-122, -74, 1], [-106, -46], [-86, -24], [-70, -16, 1], [-68, -50], [-62, -92], [-66, -128], [-66, -156, 1], [-56, -166], [-36, -168], [-28, -158, 1], [-32, -128], [-28, -92], [-28, -60, 1], [-22, -58, 1], [-24, -104], [-22, -140], [-24, -180, 1], [-14, -190], [8, -190], [16, -180, 1], [10, -140], [12, -104], [10, -58, 1], [16, -58, 1], [20, -100], [28, -134], [28, -168, 1], [38, -178], [58, -174], [64, -162, 1], [54, -128], [50, -96], [42, -50, 1], [50, -46], [62, -82], [72, -108], [78, -132, 1], [90, -140], [104, -130], [104, -118, 1], [90, -92], [80, -62], [74, -34], [84, -2], [86, 34], [76, 70], [58, 98], [52, 114, 1]];
// per finger: the two joints [u, v, tilt, half width], and the flat of the tip
const JOINTS = [[-48, -78, 0.02, 19], [-48, -122, -0.02, 17], [-7, -86, 0, 19], [-6, -138, 0, 17], [32, -80, 0.14, 18], [42, -126, 0.16, 16], [63, -66, 0.38, 15], [82, -102, 0.42, 13], [-106, -26, -0.9, 19]];
const TIPS = [[[-64, -156], [-56, -164], [-38, -166], [-30, -158]], [[-22, -180], [-14, -188], [6, -188], [14, -180]], [[30, -168], [39, -176], [56, -172], [62, -162]], [[80, -131], [90, -137], [101, -129], [102, -119]], [[-148, -57], [-141, -70], [-124, -72], [-116, -64]]];
const blob = (u, v, rx, ry, q) => Array.from({ length: 14 }, (_, i) => q(u + rx * Math.cos((i / 14) * 6.283), v + ry * Math.sin((i / 14) * 6.283)));
// phase 0 coming, 1 just short of the pane, 2 flat on it; k the size
export function glassHand(P, x, y, phase, k = 1.3) {
  const [dx, dy, a, size, curl, wide] = [[40, 150, 0.36, 0.72, 0.62, 0.86], [14, 46, 0.16, 0.9, 0.86, 0.93], [0, 0, 0.02, 1, 1, 1.07]][phase];
  const c = Math.cos(a), s = Math.sin(a), K = k * size;
  const q = (u, v, corner) => { const U = u * wide, V = v < -55 ? -55 + (v + 55) * curl : v; return [x + dx + (U * c - V * s) * K, y + dy + (U * s + V * c) * K, corner]; };
  // the arm: wrist to a bent elbow, bound so each turn of cloth goes round the form, then the torn sleeve off the frame
  const elbow = [x + dx + 108 * K, y + dy + 262 * K];
  const sleeve = [[elbow[0] - 84 * K, elbow[1] - 26 * K, 1], [elbow[0] + 62 * K, elbow[1] - 64 * K], [elbow[0] + 196 * K, 840, 1], [elbow[0] - 10, 840, 1]];
  P.fill(sleeve, { col: "#211e2c", col2: "#0c0b12", grad: [elbow[0], elbow[1], elbow[0] + 40, 800], ink: INK, inkW: 6, rim: RIM, rimW: 7, rimDir: [0.9, -0.3], wob: 0.3 });
  const arm = [q(-40, 104, 1), q(50, 104, 1), [x + dx + 112 * K, y + dy + 178 * K], [elbow[0] + 54 * K, elbow[1] - 40 * K], [elbow[0] + 22 * K, elbow[1] + 34 * K], [elbow[0] - 62 * K, elbow[1] + 4 * K], [x + dx - 44 * K, y + dy + 170 * K]];
  P.fill(arm, { col: "#c3c9d8", ink: INK, inkW: 5, shade: "#5d6380", shadeW: 36, rim: RIM, rimW: 7, rimDir: [0.9, -0.3], wob: 0.3 });
  for (let i = 0; i < 6; i++) {
    const t = i / 5, A = q(-52, 110), B = [elbow[0] - 66 * K, elbow[1]], C = q(58, 110), D = [elbow[0] + 56 * K, elbow[1] - 40 * K];
    const l = [A[0] + (B[0] - A[0]) * t - 6 * K, A[1] + (B[1] - A[1]) * t], r = [C[0] + (D[0] - C[0]) * t + 6 * K, C[1] + (D[1] - C[1]) * t];
    P.line([l, [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2 + 17 * K], r], [2.4 * K, 4.4 * K, 2.4 * K], DARKEST, { clip: arm });
  }
  const hand = PALM.map(([u, v, corner]) => q(u, v, corner));
  P.fill(hand, { col: SKIN, ink: INK, inkW: 6, inkV: 0.6, rim: "#a9c4d6", rimW: 8, rimDir: [0.9, -0.4], wob: 0.2 });
  const on = { clip: hand, wob: 0.2 };
  // two tones: the hollow of the palm and the shadow side of every finger dark, the two mounds standing up out of it
  P.fill([q(-30, -34), q(30, -38), q(50, 4), q(34, 56), q(2, 92), q(-14, 50), q(-44, 6)], { ...on, col: DEEP, a1: 0.85, soft: 2 });
  for (const [u, v] of [[-56, -110], [-16, -124], [26, -112], [68, -88]]) P.line([q(u - 4, v + 58), q(u - 6, v), q(u - 2, v - 50)], [2 * K, 11 * K, 3 * K], DEEP, on);
  P.fill([q(-70, -10), q(-44, 6), q(-20, 44), q(-18, 86), q(-30, 114), q(-52, 92), q(-58, 56), q(-72, 26)], { ...on, col: "#8a96ac" });
  P.fill([q(-96, -2), q(-84, 34), q(-64, 68), q(-40, 100), q(-60, 110), q(-104, 54), q(-112, 8)], { ...on, col: DEEP, a1: 0.9 });
  P.fill([q(56, -6), q(80, -10), q(92, 30), q(78, 76), q(52, 104), q(34, 84), q(50, 40)], { ...on, col: "#97a6b8" });
  P.fill([q(46, 10), q(52, 40), q(36, 80), q(22, 92), q(30, 52)], { ...on, col: DEEP, a1: 0.7, soft: 2 });
  for (const [u, v, tilt, w] of JOINTS) {
    const n = (du, dv) => q(u + du * Math.cos(tilt) - dv * Math.sin(tilt), v + du * Math.sin(tilt) + dv * Math.cos(tilt));
    P.line([n(-w, -2), n(0, 3), n(w, -2)], [0, 3.8 * K, 0], DARKEST, on);
    P.line([n(-w * 0.6, 4), n(0, 8), n(w * 0.6, 4)], [0, 1.8 * K, 0], DARKEST, { ...on, a1: 0.6 });
  }
  // the three lines of a palm
  P.line([q(-68, -16), q(-38, 8), q(-22, 46), q(-22, 100)], [0, 5 * K, 4 * K, 0], DARKEST, on);
  P.line([q(-68, -22), q(-28, -8), q(14, -2), q(54, 20)], [0, 4 * K, 3.6 * K, 0], DARKEST, on);
  P.line([q(86, -16), q(46, -28), q(8, -28), q(-20, -46)], [0, 4 * K, 3.6 * K, 0], DARKEST, on);
  if (phase < 2) return;
  // contact: a bright seam where skin is flattened on the pane, and the fog his heat leaves round it
  for (const [i, tip] of TIPS.entries()) {
    P.line(tip.map(([u, v]) => q(u, v)), [0, 4.2 * K, 4.2 * K, 0], "#dff4f2", { ...on, a1: 0.95 });
    const [u, v] = [(tip[1][0] + tip[2][0]) / 2, (tip[1][1] + tip[2][1]) / 2];
    P.fill(blob(u, v + (i === 4 ? 6 : 12), 30 * K, 34 * K, q), { col: "#9fe0dc", a1: 0.2, soft: 16, wob: 0.6 });
  }
  P.line([q(-94, 30), q(-78, 66), q(-52, 94)], [0, 4 * K, 0], "#dff4f2", { ...on, a1: 0.8 });
  P.line([q(84, -2), q(84, 36), q(70, 80)], [0, 4 * K, 0], "#dff4f2", { ...on, a1: 0.8 });
  P.fill(blob(0, 26, 150, 140, q), { col: "#7fcfcc", a1: 0.11, soft: 40, wob: 0.6 });
}

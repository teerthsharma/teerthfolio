// Beacon's storm suit, cape, chest lamp, fists and legs, on the same sheet as the head: chin y 390, boot soles y 1436.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { BRASS, EXPRESSIONS, HEAD_SHAPES, HIDE, INK, NAVY, SUN, YEL, dots, glint, head, inked, ring, turn } from "./beacon-head.js";

const same = (p) => p;
const both = (half) => [...half, ...flip(half).reverse().filter((p) => Math.abs(p[0] - 640) > 0.5)];
export const FEET = 1536, TOP = -60;

// ---- cape ---------------------------------------------------------------------------------------------------------------------
// hung from the shoulders, thrown to the right by the gale; flare 0..1.5 opens it wider
export function capeShape({ t = 0, wind = 1, flare = 1, pose } = {}) {
  const w = (i, a) => a * wind * (Math.sin(t * 6 + i * 1.9) + 0.4 * Math.sin(t * 11 + i * 3.1));
  const F = (x) => spreadX(x, flare);
  const q = [[640, 370], [440, 396], [296, 452], [200 + w(0, 6), 540], [F(70) + w(1, 14), 760], [F(-60) + w(2, 30), 880 + w(24, 26), 1], [F(90) + w(3, 14), 930], [F(20) + w(3, 30), 1210 + w(4, 14), 1],
    [F(230) + w(6, 20), 1130 + w(5, 20)], [F(380) + w(8, 18), 1262 + w(7, 20), 1], [640, 1150 + w(9, 18)], [F(900) + w(10, 20), 1262 + w(12, 26), 1],
    [F(1060) + w(11, 24), 1130], [F(1420) + w(14, 40), 1190 + w(15, 46), 1], [F(1280) + w(16, 30), 960], [F(1360) + w(17, 30), 800 + w(13, 30)], [F(1600) + w(18, 46), 660 + w(19, 56), 1],
    [F(1330) + w(20, 30), 600], [F(1200) + w(22, 20), 470], [F(1420) + w(25, 40), 280 + w(26, 46), 1], [F(1140) + w(23, 12), 350], [970, 398], [840, 390]];
  // under a raised arm the upper tails stay low, so the fist stands alone against the sky
  return pose === "raise" ? q.map(([x, y, c]) => (x > 960 && y < 620 ? [x, 470 + (y - 250) * 0.4, c] : [x, y, c])) : q;
}
const spreadX = (x, flare) => 640 + (x - 640) * (x > 640 ? 0.6 + 0.4 * flare : 0.75 + 0.25 * flare);
export function cape(P, o = {}) {
  const { t = 0, wind = 1, rim, flare = 1 } = o, q = capeShape(o), w = (i) => 14 * wind * Math.sin(t * 6 + i * 2.3);
  P.fill(q, { col: NAVY.base, col2: NAVY.dark, grad: [500, 420, 760, 1200], hard: 0.55, jag: 26, ink: INK, inkW: 7, inkV: 0.5, tex: 0.3, rim, rimW: 13, rimDir: [0.85, -0.5] });
  const on = { clip: q };
  const F = (x) => spreadX(x, flare);
  // the folds: a deep wedge beside each lit ridge, all running out from the shoulders
  const folds = [[[330, 470], [190, 800], [40, 1180]], [[380, 480], [330, 900], [380, 1380]], [[470, 500], [460, 900], [520, 1290]], [[900, 500], [940, 940], [890, 1370]], [[960, 480], [1100, 880], [1380, 1240]], [[990, 450], [1220, 640], [1570, 670]], [[980, 430], [1170, 380], [1390, 290]]];
  folds.forEach(([a, b, c], i) => {
    const A = [F(a[0]), a[1]], B = [F(b[0]) + w(i), b[1]], C = [F(c[0]) + w(i + 2) * 2, c[1] + w(i + 1)];
    P.fill([A, [B[0] - 46, B[1]], [C[0] - 80, C[1], 1], [C[0] + 30, C[1] - 10, 1], [B[0] + 24, B[1] - 16]], { ...on, col: i % 2 ? NAVY.deep : NAVY.dark, wob: 2 });
    P.line([[A[0] + 26, A[1]], [B[0] + 56, B[1] - 20], [C[0] + 56, C[1] - 34]], [0, 26, 0], NAVY.lit, on);
    P.line([[A[0] + 8, A[1] + 30], [B[0] + 24, B[1] - 8], [C[0] + 24, C[1] - 20]], [0, 6, 0], INK, on);
  });
  dots(P, q, { from: [640, 560], to: [640, 1150], pitch: 22, r: 8, col: NAVY.deep });
}

// ---- suit ----------------------------------------------------------------------------------------------------------------------
const TORSO = both([[640, 378], [520, 394], [424, 420], [346, 476], [320, 560], [348, 658], [398, 740], [430, 830], [436, 884, 1], [640, 900]]);
function torso(P, o) {
  const { rim } = o;
  P.fill(TORSO, { col: YEL.base, ink: INK, inkW: 6.5, inkV: 0.6, tex: 0.2, rim, rimW: 11, rimDir: [0.96, -0.25] });
  const on = { clip: TORSO };
  // hard shadow: under the chest, down the right flank, and under the mantle
  P.fill([[960, 440], [884, 560], [856, 640], [790, 704], [700, 716], [660, 700], [668, 746], [760, 760], [800, 800], [812, 900], [980, 900]], { ...on, col: YEL.shade });
  P.fill([[300, 560], [380, 680], [460, 716], [560, 710], [620, 692], [616, 736], [520, 750], [470, 790], [458, 900], [300, 900]], { ...on, col: YEL.shade });
  P.fill([[980, 520], [900, 640], [846, 746], [850, 900], [980, 900]], { ...on, col: YEL.deep });
  P.fill([[320, 420], [480, 400], [440, 470], [392, 516], [366, 590], [300, 600]], { ...on, col: YEL.shade });
  dots(P, TORSO, { from: [560, 560], to: [900, 800], pitch: 15, r: 5.4, col: YEL.deep });
  // lit chest planes
  P.fill([[372, 560], [396, 492], [470, 456], [556, 450], [520, 478], [444, 502], [404, 560], [390, 620]], { ...on, col: YEL.hi });
  // storm flap, seams, brass snaps, pocket flaps
  P.fill([[612, 690], [668, 690], [672, 900], [608, 900]], { ...on, col: YEL.base, ink: INK, inkW: 3.6, shade: YEL.shade, shadeW: 22 });
  for (const y of [726, 786, 846]) { P.fill(ring(640, y, 13), { col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.shade, shadeW: 10 }); glint(P, 635, y - 5, 6); }
  for (const m of [same, flip]) {
    P.line(m([[408, 446], [390, 560], [430, 660], [500, 730], [528, 884]]), [2, 4.5, 3.5, 3, 2], INK, on);
    for (const [x, y] of [[398, 500], [394, 540], [404, 600], [432, 650], [470, 694], [506, 744], [514, 800], [522, 850]]) P.line(m([[x + 9, y], [x + 12, y + 16]]), [2.4, 2.4], YEL.deep, on);
    const flapq = m([[458, 760], [566, 752], [566, 790], [512, 812, 1], [460, 796]]);
    P.fill(flapq, { ...on, col: YEL.base, ink: INK, inkW: 3.4, shade: YEL.shade, shadeW: 16 });
    P.fill(ring(m([[512, 786]])[0][0], 786, 9), { col: NAVY.base, ink: INK, inkW: 2.4 });
    for (const q of [[[356, 660], [420, 690], [486, 752]], [[380, 720], [430, 740], [460, 800]], [[436, 884], [500, 850], [596, 862]], [[446, 850], [480, 824], [540, 830]]]) P.line(m(q), [0, 3.6, 0], INK, on);
  }
}
function belt(P, o) {
  P.fill([[432, 862, 1], [640, 876], [848, 862, 1], [856, 920, 1], [640, 938], [424, 920, 1]], { col: NAVY.base, ink: INK, inkW: 5, shade: NAVY.deep, shadeW: 26, rim: o.rim, rimW: 6 });
  P.line([[436, 874], [640, 890], [844, 874]], [2.5, 2.5], NAVY.lit, {});
  P.fill([[594, 866, 1], [686, 866, 1], [692, 936, 1], [588, 936, 1]], { col: BRASS.base, ink: INK, inkW: 4.5, shade: BRASS.shade, shadeW: 20 });
  P.fill([[610, 882, 1], [670, 882, 1], [674, 920, 1], [606, 920, 1]], { col: BRASS.deep, ink: INK, inkW: 3 });
  P.line([[640, 880], [640, 922]], [8, 8], BRASS.hi, {});
}

// ---- the lamp: a lighthouse lantern on the chest. spin -1..1 swings its bright side across the glass
export function lamp(P, { x = 640, y = 574, r = 90, glow = 1, spin = 0, t = 0 } = {}) {
  const k = r / 90, at = (pts) => pts.map(([u, v, c]) => [x + u * k, y + v * k, c]), o = (d) => ({ ...d, inkW: (d.inkW ?? 0) * Math.min(1.5, k) });
  if (glow > 0) P.fill(ring(x, y, r * 1.9), { col: [1.0, 0.72, 0.2], a1: 0.34 * Math.min(1.6, glow), add: 1, soft: r * 0.95, wob: 0 });
  P.fill(ring(x, y, r * 1.2, r * 1.2, 24), o({ col: BRASS.base, ink: INK, inkW: 6, shade: BRASS.shade, shadeW: 22 * k }));
  P.fill(ring(x, y, r * 1.02, r * 1.02, 24), o({ col: BRASS.deep, ink: INK, inkW: 3.4 }));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + 0.31; P.fill(ring(x + r * 1.11 * Math.cos(a), y + r * 1.11 * Math.sin(a), 6.5 * k, 6.5 * k, 8), o({ col: BRASS.hi, ink: INK, inkW: 2 })); }
  const g = Math.max(0, glow), lit = (a, b) => a.map((v, i) => mix(v, b[i], g > 0 ? Math.min(1, 0.4 + g * 0.8) : 0)), sx = spin * r * 0.4;
  const glass = ring(x, y, r * 0.93, r * 0.93, 24);
  P.fill(glass, { col: lit([0.2, 0.2, 0.34], [1.0, 0.72, 0.12]), wob: 0 });
  const on = { clip: glass, wob: 0 };
  // fresnel steps
  [[0.74, [0.28, 0.3, 0.46], [1.2, 0.95, 0.3]], [0.54, [0.36, 0.4, 0.6], [1.3, 1.18, 0.55]], [0.34, [0.45, 0.5, 0.7], [1.45, 1.4, 0.95]]].forEach(([s, off, lc]) =>
    P.fill(ring(x + sx * (1 - s), y, r * s, r * s, 20), { ...on, col: lit(off, lc), ink: g > 0.5 ? "#c47e06" : INK, inkW: 2.4 * k }));
  P.fill(ring(x + sx, y, r * 0.17), { ...on, col: lit([0.7, 0.75, 0.9], [2.4 * Math.max(1, g), 2.3 * Math.max(1, g), 1.8]), soft: 3 * k });
  P.line(at([[-66, -20], [-52, -50], [-22, -70]]), [0, 9 * k, 0], "#ffffff", { a1: 0.9 });
  P.line(at([[40, 66], [58, 52], [68, 32]]), [0, 5 * k, 0], "#ffffff", { a1: 0.7 });
  // the cage
  for (const u of [-46 + 14 * spin, 46 + 14 * spin]) { const q = at([[u * 0.8, -88], [u * 1.12, 0], [u * 0.8, 88]]); P.line(q, [11 * k, 11 * k], INK, { clip: glass }); P.line(q, [5 * k, 5 * k], BRASS.shade, { clip: glass }); }
  const bar = at([[-94, 2], [0, 10], [94, 2]]); P.line(bar, [11 * k, 11 * k], INK, { clip: glass }); P.line(bar, [5 * k, 5 * k], BRASS.shade, { clip: glass });
  P.fill(at([[-46, -118, 1], [-30, -138], [0, -146], [30, -138], [46, -118, 1], [0, -106]]), o({ col: BRASS.base, ink: INK, inkW: 4, shade: BRASS.shade, shadeW: 14 * k }));
  if (g > 0.9) glint(P, x + sx, y, r * (0.7 + 0.5 * (g - 1) + 0.06 * Math.sin(t * 23)), [2, 1.9, 1.3]);
}
// a shaft of lamp light from (x, y) along ang (radians, 0 = right)
export function beam(P, x, y, ang, { len = 1400, spread = 0.2, k = 1 } = {}) {
  for (const [s, a1] of [[1, 0.16], [0.55, 0.2], [0.22, 0.3]]) {
    const a = ang - spread * s, b = ang + spread * s;
    P.fill([[x, y, 1], [x + len * Math.cos(a), y + len * Math.sin(a), 1], [x + len * 1.04 * Math.cos(ang), y + len * 1.04 * Math.sin(ang), 1], [x + len * Math.cos(b), y + len * Math.sin(b), 1]], { col: [1.3, 1.1, 0.55], a1: a1 * k, add: 0.85, soft: 4 + 26 * s, wob: 0, step: 60 });
  }
}

// ---- mantle, clasp, collar -----------------------------------------------------------------------------------------------------
const MANTLE = [[484, 392, 1], [404, 402], [322, 428], [262, 472], [220, 536], [200, 610], [194, 694, 1], [234, 652], [262, 676, 1], [290, 620], [334, 650, 1], [350, 570], [396, 512], [462, 468], [548, 456, 1], [530, 420]];
function mantle(P, o, m) {
  const q = m(MANTLE), left = m === same;
  P.fill(q, { col: NAVY.base, ink: INK, inkW: 6.5, inkV: 0.5, tex: 0.3, shade: NAVY.dark, shadeW: 30, rim: o.rim, rimW: 11, rimDir: left ? [-0.7, -0.7] : [0.8, -0.6] });
  const on = { clip: q };
  P.fill(m([[520, 420], [470, 470], [400, 512], [354, 570], [336, 650], [300, 620], [330, 540], [384, 476], [450, 436]]), { ...on, col: NAVY.dark });
  P.fill(m([[250, 500], [300, 446], [400, 412], [462, 404], [404, 432], [330, 460], [286, 500], [256, 548]]), { ...on, col: NAVY.lit });
  for (const s of [[[420, 420], [320, 500], [262, 664]], [[470, 430], [390, 480], [332, 640]], [[350, 436], [262, 520], [206, 660]]]) P.line(m(s), [0, 5, 0], INK, on);
  P.line(m([[540, 448], [462, 460], [396, 504], [348, 566], [326, 628]]), [2.5, 3.5, 3, 2], NAVY.lit, on);
  dots(P, q, { from: [640, 500], to: [640 + (left ? -300 : 300), 700], pitch: 14, r: 4.6, col: NAVY.deep });
}
function clasp(P) {
  for (let i = 0; i < 9; i++) { const u = i / 8, x = 548 + 184 * u, y = 452 + 36 * Math.sin(Math.PI * u); P.fill(ring(x, y, i % 2 ? 8 : 14, i % 2 ? 11 : 8, 10), { col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.shade, shadeW: 8 }); }
  for (const x of [540, 740]) { P.fill(ring(x, 446, 24), { col: BRASS.base, ink: INK, inkW: 5, shade: BRASS.shade, shadeW: 15 }); P.fill(ring(x, 446, 11), { col: BRASS.deep, ink: INK, inkW: 2.4 }); glint(P, x - 9, 437, 10); }
}
function collar(P, o) {
  for (const m of [same, flip]) {
    const q = m([[488, 326, 1], [524, 372], [576, 410], [642, 430, 1], [642, 458, 1], [566, 462], [496, 444], [446, 408], [452, 372]]);
    P.fill(q, { col: NAVY.base, ink: INK, inkW: 6, inkV: 0.4, shade: NAVY.dark, shadeW: 24, rim: o.rim, rimW: 9, rimDir: m === same ? [-0.8, -0.6] : [0.8, -0.6] });
    P.line(m([[488, 330], [524, 374], [576, 411], [640, 431]]), [4, 8, 7, 5], NAVY.lit, { clip: q });
    P.line(m([[466, 382], [516, 420], [590, 444]]), [0, 3.4, 0], INK, { clip: q });
    P.line(m([[478, 402], [520, 436], [570, 450]]), [2, 2], YEL.shade, { clip: q, a1: 0.9 });
  }
}

// ---- fists, in their own units (about 100 across the half-width), knuckles up or at the viewer ----------------------------------
const xf = (x, y, s, ang = 0, mir = false) => { const c = Math.cos(ang) * s, n = Math.sin(ang) * s; return (u, v) => { const m = mir ? -u : u; return [x + m * c - v * n, y + m * n + v * c, s ** 0.75]; }; };
const skin = (rim) => ({ col: HIDE.base, ink: INK, inkW: 4.6, inkV: 0.6, shade: HIDE.shade, shadeW: 22, tex: 0.22, rim, rimW: 6 });
const FRONT = [[-104, -50], [-66, -96], [0, -108], [66, -96], [106, -52], [114, 24], [92, 88], [40, 108], [-44, 108], [-94, 80], [-112, 16]];
function fistFront(P, rim) {
  P.fill(FRONT, skin(rim));
  [-72, -24, 24, 72].forEach((x, i) => {
    const top = [-90, -106, -108, -96][i], q = [[x - 24, top + 30], [x - 18, top + 4], [x, top - 4], [x + 18, top + 4], [x + 24, top + 30], [x + 23, 34], [x, 44], [x - 23, 34]];
    P.fill(q, skin(rim));
    P.fill([[x - 30, -18], [x, -8], [x + 30, -20], [x + 30, 50], [x - 30, 50]], { clip: q, col: HIDE.shade });
    P.fill([[x - 16, top + 12], [x - 4, top + 3], [x + 14, top + 9], [x + 8, top + 22], [x - 10, top + 24]], { clip: q, col: HIDE.lit });
    P.line([[x - 15, -26], [x, -20], [x + 15, -27]], [0, 4.5, 0], INK, { clip: q });
    const tip = [[x - 22, 36], [x, 44], [x + 22, 36], [x + 19, 62], [x, 70], [x - 19, 62]];
    P.fill(tip, { ...skin(rim), col: HIDE.shade, shade: HIDE.deep, shadeW: 14 });
    for (let j = 0; j < 4; j++) P.line([[x - 12 + j * 7, top + 34 + 3 * hash(j + i)], [x - 14 + j * 7, top + 46]], [2.2, 0], HIDE.deep, { clip: q });
  });
  const thumb = [[112, -6], [118, 40], [96, 88], [46, 104], [-10, 98], [-52, 76], [-56, 54], [-34, 42], [14, 48], [54, 40], [72, 6], [92, -18]];
  P.fill(thumb, skin(rim));
  P.fill([[118, 40], [96, 88], [46, 104], [-10, 98], [-52, 76], [0, 82], [50, 80], [88, 56]], { clip: thumb, col: HIDE.shade });
  P.fill([[-52, 60], [-38, 48], [-18, 52], [-20, 68], [-40, 72]], { clip: thumb, col: HIDE.lit, ink: INK, inkW: 3 });
  P.line([[24, 52], [36, 70], [30, 88]], [0, 3.6, 0], INK, { clip: thumb });
  P.line([[76, 8], [88, 30], [82, 54]], [0, 3.2, 0], INK, { clip: thumb });
}
const SIDE = [[-72, -76], [-20, -100], [44, -94], [82, -62], [92, 6], [80, 64], [56, 104], [-40, 108], [-66, 66], [-86, 30]];
const SIDE_FLAT = [[-60, -84], [-20, -104], [44, -100], [86, -64], [98, 6], [84, 66], [60, 108], [-44, 110], [-70, 66], [-72, 50], [-96, 36], [-72, 18, 1], [-108, 4], [-110, -20], [-82, -18, 1], [-114, -34], [-108, -58], [-84, -54, 1], [-102, -74], [-86, -96]];
function fistSide(P, rim) {
  P.fill(SIDE, skin(rim));
  for (let i = 0; i < 4; i++) {
    const y = -74 + i * 36, x = [-88, -100, -96, -82][i];
    const q = [[x, y], [x + 16, y - 18], [x + 56, y - 19], [30, y - 16], [46, y], [30, y + 17], [x + 56, y + 18], [x + 14, y + 17]];
    P.fill(q, skin(rim));
    P.fill([[x - 10, y + 4], [x + 40, y + 9], [60, y + 3], [60, y + 30], [x - 10, y + 30]], { clip: q, col: HIDE.shade });
    P.fill([[x + 8, y - 8], [x + 24, y - 14], [x + 54, y - 12], [x + 30, y - 6]], { clip: q, col: HIDE.lit });
    P.line([[x + 34, y - 16], [x + 27, y], [x + 34, y + 15]], [0, 3.4, 0], INK, { clip: q });
  }
  const thumb = [[36, -80], [70, -68], [90, -22], [88, 46], [62, 90], [30, 84], [36, 46], [18, 18], [-34, 14], [-56, -2], [-46, -20], [-8, -18], [34, -12], [40, -40], [28, -64]];
  P.fill(thumb, skin(rim));
  P.fill([[96, -20], [88, 46], [62, 90], [30, 84], [50, 60], [66, 20], [60, -30]], { clip: thumb, col: HIDE.shade });
  P.fill([[-52, -4], [-42, -16], [-22, -15], [-26, 2], [-44, 6]], { clip: thumb, col: HIDE.lit, ink: INK, inkW: 3 });
  P.line([[30, -8], [46, 10], [46, 34]], [0, 3.6, 0], INK, { clip: thumb });
  P.line([[44, -46], [58, -36], [66, -18]], [0, 3, 0], INK, { clip: thumb });
}
// a lone fist: view "front" (the punch coming at us) or "side" (raised, at rest). s 1 is about 220 sheet px across
export function fist(P, { x, y, s = 1, ang = 0, view = "front", mir = false, rim } = {}) {
  const Q = inked(P, s);
  Q.with(xf(x, y, s, ang, mir), () => (view === "front" ? fistFront : fistSide)(Q, rim));
}
// the smear frame: the fist drawn out from (x0, y0) to (x1, y1), ghost knuckles trailing
export function smear(P, { x0, y0, x1, y1, s = 2, t = 0, rim = SUN } = {}) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, r = 100 * s;
  const at = (u, v) => [x0 + dx * u + nx * v * r, y0 + dy * u + ny * v * r];
  P.fill([at(1, -1), at(0.6, -0.72), [...at(-0.1, -0.9), 1], at(0.4, -0.4), [...at(-0.35, -0.28), 1], at(0.35, -0.05), [...at(-0.2, 0.3), 1], at(0.45, 0.42), [...at(-0.05, 0.92), 1], at(0.62, 0.72), at(1, 1), at(1.08, 0)], { col: YEL.base, col2: YEL.hi, grad: [...at(0, 0), ...at(0.8, 0)], hard: 0.6, jag: 30, ink: INK, inkW: 7, wob: 2 });
  for (let i = 0; i < 9; i++) { const v = (i - 4) / 4.6, a = 0.1 * hash(i + Math.floor(t * 24)); P.line([at(a, v), at(0.55 + a, v * 0.86), at(0.95, v * 0.7)], [0, 6 + 10 * hash(i), 0], i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? INK : HIDE.base); }
  for (const [u, a1] of [[0.62, 0.35], [0.8, 0.6]]) P.with((x, y) => [x, y], () => fistGhost(P, ...at(u, 0), s * (0.6 + u * 0.4), Math.atan2(dy, dx) + Math.PI / 2, a1));
  const ux = dx / L, uy = dy / L, back = (d) => [x1 - ux * d * s, y1 - uy * d * s], Q = inked(P, Math.min(1, s));
  limb(Q, back(360), back(72), [46 * s, 118 * s, 124 * s], { rim }, true);
  for (let i = 0; i < 6; i++) { const v = (i - 2.5) / 3.4, b = back(420 - 60 * hash(i + 3)), e = back(150 + 90 * hash(i + 8)); P.line([[b[0] + nx * v * r * 0.8, b[1] + ny * v * r * 0.8], [e[0] + nx * v * r * 0.62, e[1] + ny * v * r * 0.62]], [0, (5 + 7 * hash(i)) * s * 0.6, 0], i % 2 ? INK : "#ffffff"); }
  fist(P, { x: x1, y: y1, s, ang: Math.atan2(dy, dx) + Math.PI / 2, rim });
}
const fistGhost = (P, x, y, s, ang, a1) => P.with(xf(x, y, s, ang), () => P.fill(FRONT, { col: HIDE.base, a1, ink: INK, inkA: a1, inkW: 3 * s ** 0.75 }));

// ---- arms ----------------------------------------------------------------------------------------------------------------------
// a sleeve from a to b, widths at the start, the swell, and the end
function sleeve(a, b, w0, w1, w2, round = 0.5) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const at = (u, v) => [a[0] + dx * u - uy * v, a[1] + dy * u + ux * v];
  return [[a[0] - ux * w0 * round, a[1] - uy * w0 * round], at(0, w0 / 2), at(0.42, w1 / 2), at(1, w2 / 2), [b[0] + ux * w2 * 0.16, b[1] + uy * w2 * 0.16], at(1, -w2 / 2), at(0.42, -w1 / 2), at(0, -w0 / 2)];
}
function limb(P, a, b, [w0, w1, w2], o, cuff) {
  const q = sleeve(a, b, w0, w1, w2), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const at = (u, v) => [a[0] + dx * u - uy * v * w1, a[1] + dy * u + ux * v * w1];
  P.fill(q, { col: YEL.base, ink: INK, inkW: 6.5, inkV: 0.6, tex: 0.2, rim: o.rim, rimW: 11, rimDir: [0.9, -0.4] });
  // the flank away from the light in one hard band, a lit streak on the other
  const dark = -uy * 0.5 + ux * 0.86 > 0 ? 1 : -1, on = { clip: q };
  P.fill([at(-0.4, 0.14 * dark), at(0.3, 0.2 * dark), at(0.55, 0.06 * dark), at(0.72, 0.22 * dark), at(1.3, 0.16 * dark), at(1.3, 0.9 * dark), at(-0.4, 0.9 * dark)], { ...on, col: YEL.shade });
  P.line([at(0.05, -0.26 * dark), at(0.45, -0.32 * dark), at(0.8, -0.24 * dark)], [0, w1 * 0.12, 0], YEL.hi, on);
  for (const [u, v] of [[0.86, 1], [0.74, -1], [0.16, 1]]) P.line([at(u, v * 0.5), at(u + 0.06, v * 0.18), at(u - 0.02, -v * 0.06)], [6, 3.4, 0], INK, on);
  if (cuff) {
    const c = [at(0.78, 0.8), at(1.02, 0.8), at(1.02, -0.8), at(0.78, -0.8)];
    P.fill(c.map((p) => [...p, 1]), { clip: q, col: NAVY.base, ink: INK, inkW: 4, shade: NAVY.dark, shadeW: 18 });
    P.line([at(0.83, 0.6), at(0.85, -0.6)], [3, 3], YEL.base, on);
    P.fill(ring(...at(0.9, -0.12 * dark), w1 * 0.09), { clip: q, col: BRASS.base, ink: INK, inkW: 3 });
  }
}

// screen-left arm then screen-right: shoulder, elbow, wrist, widths, the fist at the end, and when each part is drawn
const L = [372, 500], R = [908, 500];
const rest = (s) => (s < 0
  ? { j: [L, [246, 694], [262, 880]], w: [[232, 196, 150], [164, 178, 112]], hand: { x: 268, y: 964, s: 1, view: "side", mir: true, ang: 0.1 + Math.PI }, z: ["under", "under"] }
  : { j: [R, [1034, 694], [1018, 880]], w: [[232, 196, 150], [164, 178, 112]], hand: { x: 1012, y: 964, s: 1, view: "side", ang: -0.1 + Math.PI }, z: ["under", "under"] });
export const POSES = {
  stand: [rest(-1), rest(1)],
  hips: [
    { j: [L, [170, 690], [378, 828]], w: [[232, 190, 150], [158, 166, 112]], hand: { x: 434, y: 858, s: 0.85, view: "side", ang: 1.95 }, z: ["under", "over"] },
    { j: [R, [1110, 690], [902, 828]], w: [[232, 190, 150], [158, 166, 112]], hand: { x: 846, y: 858, s: 0.85, view: "side", mir: true, ang: -1.95 }, z: ["under", "over"] }],
  wind: [
    { j: [L, [220, 700], [362, 696]], w: [[232, 190, 160], [170, 196, 140]], hand: { x: 420, y: 680, s: 1.1, ang: 0.2 }, z: ["over", "top"] },
    { j: [[920, 470], [1220, 520], [1154, 312]], w: [[250, 214, 176], [190, 214, 142]], hand: { x: 1128, y: 214, s: 1.4, ang: -0.18, mir: true }, z: ["over", "top"] }],
  punch: [
    { j: [L, [196, 640], [288, 812]], w: [[232, 184, 146], [152, 160, 108]], hand: { x: 316, y: 880, s: 0.95, view: "side", mir: true, ang: 2.6 }, z: ["under", "over"] },
    { j: [[900, 480], [1190, 620], [1060, 760]], w: [[240, 236, 220], [230, 330, 370]], hand: { x: 912, y: 830, s: 2.9, ang: -0.3, mir: true }, z: ["over", "top"] }],
  raise: [rest(-1), { j: [[896, 470], [1118, 250], [1096, -16]], w: [[240, 200, 160], [176, 186, 124]], hand: { x: 1086, y: -126, s: 1.32, view: "side", ang: -0.06 }, z: ["over", "over"] }],
};
function arm(P, a, layer, o) {
  if (a.z[0] === layer) limb(P, a.j[0], a.j[1], a.w[0], o);
  if (a.z[1] === layer) {
    limb(P, a.j[1], a.j[2], a.w[1], o, true);
    fist(P, { ...a.hand, rim: o.rim });
  }
}

// ---- legs and sea boots ----------------------------------------------------------------------------------------------------------
const HIPS = both([[640, 896], [436, 906], [392, 1020], [356, 1180], [340, 1350, 1], [478, 1356, 1], [540, 1180], [612, 1050], [640, 1000, 1]]);
const BOOT = [[320, 1314, 1], [490, 1320, 1], [482, 1440], [490, 1492], [472, 1530], [370, 1540], [272, 1538], [248, 1508], [276, 1480], [328, 1450]];
function legs(P, o) {
  P.fill(HIPS, { col: YEL.base, ink: INK, inkW: 6.5, tex: 0.2, rim: o.rim, rimW: 11 });
  const on = { clip: HIPS };
  P.fill([[640, 930], [720, 960], [760, 1150], [800, 1370], [640, 1370]], { ...on, col: YEL.deep });
  P.fill([[960, 900], [870, 960], [884, 1150], [860, 1370], [960, 1370]], { ...on, col: YEL.shade });
  P.fill([[520, 940], [500, 1100], [466, 1250], [470, 1370], [640, 1370], [640, 940]], { ...on, col: YEL.shade });
  for (const m of [same, flip]) for (const q of [[[436, 920], [520, 960], [620, 1000]], [[398, 1030], [470, 1100], [540, 1120]], [[366, 1220], [430, 1246], [500, 1220]], [[352, 1290], [414, 1310], [478, 1284]]]) P.line(m(q), [0, 5, 0], INK, on);
  for (const m of [same, flip]) {
    const q = m(BOOT);
    P.fill(q, { col: NAVY.dark, ink: INK, inkW: 6.5, shade: NAVY.deep, shadeW: 40, rim: o.rim, rimW: 9, rimDir: m === same ? [-0.7, -0.7] : [0.8, -0.6] });
    P.fill(m([[320, 1314], [490, 1320], [488, 1362], [322, 1356]]), { clip: q, col: YEL.shade, ink: INK, inkW: 4 });
    P.line(m([[340, 1380], [340, 1430], [308, 1482], [272, 1502]]), [0, 9, 7, 0], NAVY.lit, { clip: q });
    P.line(m([[248, 1512], [368, 1520], [486, 1504]]), [6, 6], INK, { clip: q });
  }
}

// ---- the whole of him -------------------------------------------------------------------------------------------------------------
// options: t, pose (stand | hips | wind | punch | raise), expr, yaw, pitch, roll, glow, rim, wind, flare, spin (the lamp), legs
export function body(P, o = {}) {
  const pose = POSES[o.pose ?? "hips"], e = EXPRESSIONS[o.expr ?? "power"], glow = o.glow ?? e.glow;
  cape(P, o);
  if (o.legs) legs(P, o);
  for (const a of pose) arm(P, a, "under", o);
  torso(P, o);
  belt(P, o);
  lamp(P, { glow, spin: o.spin, t: o.t });
  [same, flip].forEach((m, i) => pose[i].z[0] !== "over" && mantle(P, o, m));
  for (const a of pose) arm(P, a, "over", o);
  // a raised or cocked shoulder rides up over the mantle, so only its root shows
  [same, flip].forEach((m, i) => pose[i].z[0] === "over" && P.fill(m([[486, 392], [420, 396], [350, 420], [318, 470], [366, 458], [420, 462], [480, 470], [544, 456], [528, 420]]), { col: NAVY.base, ink: INK, inkW: 6, shade: NAVY.dark, shadeW: 24, rim: o.rim, rimW: 9, rimDir: [i ? 0.6 : -0.6, -0.8] }));
}
// a neck as wide as the jaw, then the collar it sits in; drawn under the head, the collar again over it
const NECK = both([[640, 300], [520, 300], [498, 370], [474, 424], [466, 446], [640, 456]]);
const neck = (P, o) => P.with(turn({ yaw: (o.yaw ?? 0) * 0.4, dx: o.dx, dy: o.dy }), () => P.fill(NECK, { col: "#6b666d", col2: "#46414d", grad: [640, 380, 640, 440], ink: INK, inkW: 4, tex: 0.3, rim: o.rim, rimW: 7, rimDir: [0.95, -0.2] }));
// the head between the body and whatever fist comes in front of it
function whole(P, o) {
  const pose = POSES[o.pose ?? "hips"], breathe = 2 * Math.sin((o.t ?? 0) * 2.3);
  body(P, o);
  neck(P, o);
  head(P, { ...o, dy: (o.dy ?? 0) + breathe });
  collar(P, o);
  clasp(P);
  if (o.glow > 0 || o.expr !== "calm") P.fill(ring(640, 404, 130, 70), { col: [1, 0.66, 0.16], a1: 0.1 * Math.min(2, o.glow ?? 1), add: 1, soft: 60, wob: 0 });
  for (const a of pose) arm(P, a, "top", o);
}
// drawn on the sheet as it is (head at 640, 235): the writer frames it with the camera. Bust to close-up
export function bust(P, o = {}) { whole(P, o); }
// the whole figure: x, y = between the soles on the sheet, h = soles to hat crown (a raised fist stands about 0.11 h higher)
export function place(x, y, h) { const k = h / (FEET - TOP); return (px, py) => [x + (px - 640) * k, y + (py - FEET) * k, k ** 0.75]; }
export function figure(P, o = {}) {
  const { x = 640, y = 700, h = 640 } = o, Q = inked(P, h / (FEET - TOP));
  Q.with(place(x, y, h), () => whole(Q, { legs: true, ...o }));
}
// ---- silhouette ----------------------------------------------------------------------------------------------------------------
export function silhouetteShapes(o = {}) {
  const pose = POSES[o.pose ?? "raise"], hand = ({ x, y, s, ang = 0, mir, view }) => (view === "side" ? SIDE_FLAT : FRONT).map(([u, v, c]) => [...xf(x, y, s, ang, mir)(u, v).slice(0, 2), c]);
  return [capeShape(o), HIPS, BOOT, flip(BOOT), TORSO, MANTLE, flip(MANTLE), ...HEAD_SHAPES, ...pose.flatMap((a) => [sleeve(a.j[0], a.j[1], ...a.w[0]), sleeve(a.j[1], a.j[2], ...a.w[1]), hand(a.hand)])];
}
export const SILHOUETTE = silhouetteShapes();
// one flat shape with a single rim of light round the whole outline. Same x, y, h as figure(); omit h to draw on the sheet
export function silhouette(P, o = {}) {
  const { x = 640, y = 700, h, col = INK, rim, rimW = 7 } = o, k = h ? h / (FEET - TOP) : 1, Q = inked(P, k), shapes = silhouetteShapes(o);
  const draw = () => {
    if (rim) for (const q of shapes) Q.fill(q, { col: rim, ink: rim, inkW: rimW / k ** 0.75, wob: 0 });
    for (const q of shapes) Q.fill(q, { col, ink: col, inkW: 1.2, wob: 0 });
    if (o.glow) lamp(Q, { glow: o.glow, t: o.t });
  };
  if (h) Q.with(place(x, y, h), draw); else draw();
}
export { turn };

// Beacon's storm suit, cape, chest lamp, flipper-mitts and legs, on the same sheet as the head: chin y 390, boot soles y 1536.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { BRASS, EXPRESSIONS, HIDE, INK, NAVY, SUN, YEL, dots, glint, head, inked, ring, turn } from "./beacon-head.js";

const same = (p) => p;
const both = (half) => [...half, ...flip(half).reverse().filter((p) => Math.abs(p[0] - 640) > 0.5)];
export const FEET = 1536, TOP = -60;

// ---- cape ---------------------------------------------------------------------------------------------------------------------
// hung from the shoulders, thrown to the right by the gale; flare 0..1.5 opens it wider
export function capeShape({ t = 0, wind = 1, flare = 1 } = {}) {
  const w = (i, a) => a * wind * (Math.sin(t * 6 + i * 1.9) + 0.4 * Math.sin(t * 11 + i * 3.1));
  const F = (x) => spreadX(x, flare);
  const q = [[640, 370], [440, 396], [296, 452], [200 + w(0, 6), 540], [F(70) + w(1, 14), 760], [F(-60) + w(2, 30), 880 + w(24, 26), 1], [F(90) + w(3, 14), 930], [F(20) + w(3, 30), 1210 + w(4, 14), 1],
    [F(230) + w(6, 20), 1130 + w(5, 20)], [F(380) + w(8, 18), 1262 + w(7, 20), 1], [640, 1150 + w(9, 18)], [F(900) + w(10, 20), 1262 + w(12, 26), 1],
    [F(1060) + w(11, 24), 1130], [F(1420) + w(14, 40), 1190 + w(15, 46), 1], [F(1280) + w(16, 30), 960], [F(1360) + w(17, 30), 800 + w(13, 30)], [F(1600) + w(18, 46), 660 + w(19, 56), 1],
    [F(1330) + w(20, 30), 600], [F(1200) + w(22, 20), 470], [F(1420) + w(25, 40), 280 + w(26, 46), 1], [F(1140) + w(23, 12), 350], [970, 398], [840, 390]];
  return q;
}
const spreadX = (x, flare) => 640 + (x - 640) * (x > 640 ? 0.6 + 0.4 * flare : 0.75 + 0.25 * flare);
export function cape(P, o = {}) {
  const { t = 0, wind = 1, rim, flare = 1 } = o, q = capeShape(o), w = (i) => 14 * wind * Math.sin(t * 6 + i * 2.3);
  if (o.halo) P.fill(q, { col: o.halo, ink: o.halo, inkW: 22, wob: 0 });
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
const TORSO = both([[640, 378], [510, 394], [392, 418], [302, 476], [276, 580], [284, 696], [316, 800], [356, 866], [372, 896, 1], [640, 914]]);
export function torso(P, o) {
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
export function belt(P, o) {
  P.fill([[376, 858, 1], [640, 878], [904, 858, 1], [908, 916, 1], [640, 942], [372, 916, 1]], { col: NAVY.base, ink: INK, inkW: 5, shade: NAVY.deep, shadeW: 26, rim: o.rim, rimW: 6 });
  P.line([[382, 872], [640, 892], [898, 872]], [2.5, 2.5], NAVY.lit, {});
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
// shoulders twice and more the width of the hips: one great seal wedge
const broad = (q) => q.map(([x, y, c]) => [640 + (x - 640) * 1.12, y, c]);
const MANTLE = broad([[484, 392, 1], [404, 396], [316, 416], [250, 462], [212, 532], [198, 610], [194, 694, 1], [234, 652], [262, 676, 1], [290, 620], [334, 650, 1], [350, 570], [396, 512], [462, 468], [548, 456, 1], [530, 420]]);
export function mantle(P, o, m) {
  const q = m(MANTLE), left = m === same;
  P.fill(q, { col: NAVY.base, ink: INK, inkW: 6.5, inkV: 0.5, tex: 0.3, shade: NAVY.dark, shadeW: 30, rim: o.rim, rimW: 11, rimDir: left ? [-0.7, -0.7] : [0.8, -0.6] });
  const on = { clip: q };
  P.fill(m([[520, 420], [470, 470], [400, 512], [354, 570], [336, 650], [300, 620], [330, 540], [384, 476], [450, 436]]), { ...on, col: NAVY.dark });
  P.fill(m([[250, 500], [300, 446], [400, 412], [462, 404], [404, 432], [330, 460], [286, 500], [256, 548]]), { ...on, col: NAVY.lit });
  for (const s of [[[420, 420], [320, 500], [262, 664]], [[470, 430], [390, 480], [332, 640]], [[350, 436], [262, 520], [206, 660]]]) P.line(m(s), [0, 5, 0], INK, on);
  P.line(m([[540, 448], [462, 460], [396, 504], [348, 566], [326, 628]]), [2.5, 3.5, 3, 2], NAVY.lit, on);
  dots(P, q, { from: [640, 500], to: [640 + (left ? -300 : 300), 700], pitch: 14, r: 4.6, col: NAVY.deep });
}
export function clasp(P) {
  for (let i = 0; i < 9; i++) { const u = i / 8, x = 548 + 184 * u, y = 452 + 36 * Math.sin(Math.PI * u); P.fill(ring(x, y, i % 2 ? 8 : 14, i % 2 ? 11 : 8, 10), { col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.shade, shadeW: 8 }); }
  for (const x of [540, 740]) { P.fill(ring(x, 446, 24), { col: BRASS.base, ink: INK, inkW: 5, shade: BRASS.shade, shadeW: 15 }); P.fill(ring(x, 446, 11), { col: BRASS.deep, ink: INK, inkW: 2.4 }); glint(P, x - 9, 437, 10); }
}
export function collar(P, o) {
  for (const m of [same, flip]) {
    const q = m([[488, 326, 1], [524, 372], [576, 410], [642, 430, 1], [642, 458, 1], [566, 462], [496, 444], [446, 408], [452, 372]]);
    P.fill(q, { col: NAVY.base, ink: INK, inkW: 6, inkV: 0.4, shade: NAVY.dark, shadeW: 24, rim: o.rim, rimW: 9, rimDir: m === same ? [-0.8, -0.6] : [0.8, -0.6] });
    P.line(m([[488, 330], [524, 374], [576, 411], [640, 431]]), [4, 8, 7, 5], NAVY.lit, { clip: q });
    P.line(m([[466, 382], [516, 420], [590, 444]]), [0, 3.4, 0], INK, { clip: q });
    P.line(m([[478, 402], [520, 436], [570, 450]]), [2, 2], YEL.shade, { clip: q, a1: 0.9 });
  }
}

// ---- flipper-mitts, in their own units (about 100 across the half-width): one fused mass, shallow knuckle notches, a fur cuff ---
export const mittShape = ({ x, y, s, ang = 0, mir, view = "front" }) => MITT[view].out.map(([u, v, c]) => [...xf(x, y, s, ang, mir)(u, v).slice(0, 2), c]);
const xf = (x, y, s, ang = 0, mir = false) => { const c = Math.cos(ang) * s, n = Math.sin(ang) * s; return (u, v) => { const m = mir ? -u : u; return [x + m * c - v * n, y + m * n + v * c, s ** 0.75]; }; };
const skin = (rim) => ({ col: HIDE.base, ink: INK, inkW: 5.4, inkV: 0.6, shade: HIDE.shade, shadeW: 30, tex: 0.2, rim, rimW: 7 });
// front: coming at us, knuckles up; side: raised or hanging; wrap: lying round the waist, tips toward +u
const MITT = {
  front: {
    out: [[-108, -20], [-102, -66], [-76, -90], [-52, -88], [-40, -74, 1], [-28, -98], [0, -108], [22, -96], [28, -80, 1], [42, -100], [70, -98], [90, -82], [92, -68, 1], [112, -50], [120, 0], [112, 56], [84, 96], [40, 112], [-36, 112], [-86, 86], [-112, 34]],
    notch: [[[-40, -74], [-43, -48], [-50, -30]], [[28, -80], [27, -54], [22, -34]], [[92, -68], [84, -48], [74, -34]]],
    thumb: [[114, 6], [106, 60], [68, 90], [10, 92], [-44, 74], [-74, 44], [-68, 18], [-42, 14], [-4, 34], [42, 36], [80, 18], [104, -8]],
    cuff: [[-82, 90], [-40, 106], [0, 110], [42, 104], [84, 88], [70, 120], [56, 156], [0, 166], [-54, 156], [-70, 122]],
  },
  side: {
    out: [[-60, -86], [-8, -106], [48, -96], [84, -60], [94, 8], [84, 74], [54, 108], [-38, 112], [-70, 82], [-86, 52], [-104, 40], [-92, 24, 1], [-114, 2], [-112, -24], [-94, -36, 1], [-112, -50], [-102, -78], [-80, -78, 1]],
    notch: [[[-92, 24], [-66, 22], [-46, 28]], [[-94, -36], [-68, -34], [-46, -24]], [[-80, -78], [-60, -64], [-46, -50]]],
    thumb: [[28, -68], [64, -48], [76, 0], [60, 48], [18, 66], [-30, 58], [-54, 36], [-42, 16], [-6, 22], [28, 18], [36, -18], [12, -48]],
    cuff: [[-72, 90], [-36, 106], [4, 110], [46, 102], [84, 84], [70, 118], [54, 156], [0, 166], [-50, 154], [-64, 120]],
  },
  wrap: {
    out: [[-78, -56], [-14, -70], [52, -62], [102, -34], [118, 6], [106, 44], [66, 70], [-4, 74], [-78, 54]],
    notch: [[[110, -8], [88, -8], [68, -2]], [[112, 30], [90, 28], [70, 32]]],
    thumb: null,
    cuff: [[-62, -58], [-92, -46], [-106, -8], [-96, 36], [-64, 56], [-70, 0]],
  },
};
function mitt(P, view, rim) {
  const m = MITT[view];
  P.fill(m.out, skin(rim));
  if (m.thumb) P.fill(m.thumb, { ...skin(rim), inkW: 5.8, shadeW: 24, clip: m.out });
  for (const [a, b, c] of m.notch) { P.line([a, b, c], [8, 5.5, 0], INK); P.line([[a[0] - 6, a[1] - 10], [b[0] - 10, b[1] - 12]], [0, 6, 0], HIDE.shade, { clip: m.out }); }
  for (let i = 0; i < 9; i++) { const u = -54 + 108 * hash(i), v = -46 + 66 * hash(i + 4); P.line([[u, v], [u - 5, v + 14]], [3, 0], HIDE.deep, { clip: m.out }); }
  P.fill(m.cuff, { col: "#d9d8ee", ink: INK, inkW: 4.6, inkV: 0.4, shade: HIDE.shade, shadeW: 26, rim, rimW: 6, tex: 0.3 });
}
// s 1 is about 220 sheet px across
export function fist(P, { x, y, s = 1, ang = 0, view = "front", mir = false, rim } = {}) {
  const Q = inked(P, s);
  Q.with(xf(x, y, s, ang, mir), () => mitt(Q, view, rim));
}
// the punching arm from elbow or shoulder (sx, sy) to the mitt at (x, y). stretch > 1 is the smear drawing: the knuckles stay
// compact, the back of the mitt and the forearm trail into a wedge with two knuckle ghosts in it
export function punchArm(P, { sx, sy, x, y, s = 2, stretch = 1, t = 0, rim = SUN, lines = false } = {}) {
  const dx = x - sx, dy = y - sy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, ang = Math.atan2(dy, dx) + Math.PI / 2;
  const back = (d, v = 0) => [x - ux * d + nx * v, y - uy * d + ny * v];
  if (lines) for (let i = 0; i < 12; i++) { const v = (i - 5.5) * 34 * (s / 2), d = 150 * s + 120 * hash(i + Math.floor(t * 24)); P.line([back(d + 300 * stretch, v), back(d, v * 0.9)], [0, 5 + 9 * hash(i), 0], i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? INK : HIDE.lit); }
  if (stretch > 1) {
    const tail = 230 * s * stretch;
    P.fill([back(10 * s, 96 * s), [...back(tail, 14 * s), 1], back(tail * 0.6, -8 * s), [...back(tail * 0.9, -46 * s), 1], back(10 * s, -96 * s)], { col: YEL.base, ink: INK, inkW: 6 * s ** 0.75, shade: YEL.shade, shadeW: 40 });
    P.fill([back(20 * s, 70 * s), [...back(tail * 0.62, 30 * s), 1], back(20 * s, 6 * s)], { col: HIDE.base });
    for (const d of [190, 115]) P.line([back(d * s - 20 * s, 90 * s), back(d * s - 62 * s, 48 * s), back(d * s - 76 * s, 0), back(d * s - 62 * s, -48 * s), back(d * s - 20 * s, -90 * s)], [0, 10 * s, 13 * s, 10 * s, 0], INK);
  } else limb(P, [sx, sy], back(84 * s), [210, 190, 108 * s], { rim }, true);
  fist(P, { x, y, s, ang, rim });
}

// ---- arms ----------------------------------------------------------------------------------------------------------------------
// a sleeve from a to b, widths at the start, the swell, and the end
function sleeve(a, b, w0, w1, w2, round = 0.5) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const at = (u, v) => [a[0] + dx * u - uy * v, a[1] + dy * u + ux * v];
  return [[a[0] - ux * w0 * round, a[1] - uy * w0 * round], at(0, w0 / 2), at(0.42, w1 / 2), at(1, w2 / 2), [b[0] + ux * w2 * 0.16, b[1] + uy * w2 * 0.16], at(1, -w2 / 2), at(0.42, -w1 / 2), at(0, -w0 / 2)];
}
export function limb(P, a, b, [w0, w1, w2], o, cuff) {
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
const L = [352, 500], R = [928, 500];
const rest = (s) => (s < 0
  ? { j: [L, [232, 694], [262, 880]], w: [[250, 204, 152], [164, 178, 112]], hand: { x: 268, y: 964, s: 1, view: "side", mir: true, ang: 0.1 + Math.PI }, z: ["under", "under"] }
  : { j: [R, [1048, 694], [1018, 880]], w: [[250, 204, 152], [164, 178, 112]], hand: { x: 1012, y: 964, s: 1, view: "side", ang: -0.1 + Math.PI }, z: ["under", "under"] });
export const POSES = {
  stand: [rest(-1), rest(1)],
  // the wrist at the side of the belt, the mitt wrapping round the waist
  hips: [
    { j: [L, [150, 694], [356, 850]], w: [[250, 200, 152], [158, 166, 112]], hand: { x: 452, y: 874, s: 1, view: "wrap", ang: 0.16 }, z: ["under", "over"] },
    { j: [R, [1130, 694], [924, 850]], w: [[250, 200, 152], [158, 166, 112]], hand: { x: 828, y: 874, s: 1, view: "wrap", mir: true, ang: -0.16 }, z: ["under", "over"] }],
};
// one mitt still at his belt, the other thrown up at the sky; up 0..1 carries it from the hip to the top
function pointPose(up = 1, tuck = 0) {
  const a = POSES.hips[1], l = (p, q) => [mix(p[0], q[0], up), mix(p[1], q[1], up)], out = (150 - 0.6 * tuck) * Math.sin(Math.PI * Math.min(1, up));
  const e = l(a.j[1], [1100 - tuck * 0.5, 520]), w = l(a.j[2], [1056 - tuck, 330]), h = l([a.hand.x, a.hand.y], [1046 - tuck, 244]);
  if (up < 0.35) return POSES.hips;
  return [POSES.hips[0], { j: [R, [e[0] + out * 0.5, e[1]], [w[0] + out, w[1]]], w: a.w, hand: { x: h[0] + out, y: h[1], s: 1.12, view: "front", ang: 0.12 }, z: ["over", "top"] }];
}
// the wind-up, c 0..1: the elbow drops back past the far shoulder with the whole forearm in the clear and the mitt cocked beside
// the hat; the near fist comes in as a guard. jit shakes the cocked fist
function windPose(c, jit = [0, 0], pull = 0) {
  const l = (a, b) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], c)) : mix(a, b, c));
  const j = (p) => [p[0] + jit[0] - 50 * pull, p[1] + jit[1] - 26 * pull], arc = Math.sin(Math.PI * Math.min(1, Math.max(0, c))); // the mitt swings out and up, not along a ruler
  return [
    { j: [l(L, [396, 540]), [l(180, 190) - 25 * pull, l(700, 590)], j([l(430, 265) - 130 * arc, l(700, 420) + 40 * arc])], w: [l([250, 200, 160], [230, 196, 150]), l([170, 196, 130], [150, 166, 112])], hand: { x: l(505, 290) + jit[0] - 70 * pull - 150 * arc, y: l(668, 340) + jit[1] - 40 * pull + 50 * arc, s: l(1.15, 1.06), view: "front", ang: l(0.5, 0.1) - 0.25 * pull }, z: ["over", "top"] },
    { j: [l(R, [936, 540]), l([1080, 690], [1150, 742]), l([1000, 700], [1000, 800])], w: [[260, 214, 176], [180, 190, 128]], hand: { x: l(960, 908), y: l(668, 806), s: l(0.9, 1.04), view: "front", ang: l(0.6, -1.45) }, z: ["over", "top"] }];
}
const poseOf = (o) => (o.pose === "wind" ? windPose(o.coil ?? 1, o.jit, o.pull) : o.pose === "up" ? pointPose(o.up, o.tuck) : POSES[o.pose ?? "hips"]);
// the torso wound up: the far shoulder back and high, the near one and the lamp brought round
const twisted = (c) => (x, y) => {
  const u = (x - 640) / 320, h = Math.min(1, Math.max(0, (900 - y) / 420)) * c;
  return [640 + (x - 640) * (1 + h * (x < 640 ? -0.24 : 0.09)) + 92 * h, y + 70 * u * h];
};
function arm(P, a, layer, o) {
  if (a.z[0] === layer) limb(P, a.j[0], a.j[1], a.w[0], o);
  if (a.z[1] === layer) {
    limb(P, a.j[1], a.j[2], a.w[1], o, true);
    fist(P, { ...a.hand, rim: o.rim });
  }
}

// ---- legs and sea boots ----------------------------------------------------------------------------------------------------------
// hips and belly are one heavy mass on two stubs, with the seal's tail flukes out from the rump
const HIPS = both([[640, 890], [392, 890], [344, 1000], [340, 1130], [366, 1260], [400, 1350, 1], [560, 1356, 1], [592, 1272], [640, 1250]]);
const TAIL = [[800, 1150], [960, 1270], [1060, 1330], [1110, 1250], [1200, 1230, 1], [1160, 1350], [1240, 1450, 1], [1110, 1470], [990, 1440], [850, 1390], [760, 1300]];
const BOOT = [[260, 1308, 1], [500, 1316, 1], [488, 1440], [500, 1492], [478, 1532], [350, 1542], [222, 1538], [192, 1506], [222, 1476], [278, 1446]].map(([x, y, c]) => [x + 88, y, c]);
function legs(P, o) {
  P.fill(TAIL, { col: HIDE.base, ink: INK, inkW: 6.5, shade: HIDE.shade, shadeW: 46, tex: 0.3, rim: o.rim, rimW: 11 });
  P.line([[1050, 1350], [1110, 1340], [1180, 1280]], [0, 8, 0], HIDE.deep);
  P.line([[1060, 1390], [1130, 1410], [1200, 1430]], [0, 8, 0], HIDE.deep);
  P.fill(HIPS, { col: YEL.base, ink: INK, inkW: 6.5, tex: 0.2, rim: o.rim, rimW: 11 });
  const on = { clip: HIPS };
  P.fill([[640, 930], [720, 960], [760, 1150], [800, 1370], [640, 1370]], { ...on, col: YEL.deep });
  P.fill([[960, 900], [870, 960], [884, 1150], [860, 1370], [960, 1370]], { ...on, col: YEL.shade });
  P.fill([[520, 940], [500, 1100], [466, 1250], [470, 1370], [640, 1370], [640, 940]], { ...on, col: YEL.shade });
  for (const m of [same, flip]) for (const q of [[[470, 920], [540, 960], [620, 1000]], [[440, 1030], [500, 1100], [570, 1120]], [[440, 1220], [500, 1246], [566, 1220]], [[432, 1290], [490, 1310], [554, 1284]]]) P.line(m(q), [0, 5, 0], INK, on);
  for (const m of [same, flip]) {
    const q = m(BOOT);
    P.fill(q, { col: NAVY.dark, ink: INK, inkW: 6.5, shade: NAVY.deep, shadeW: 40, rim: o.rim, rimW: 9, rimDir: m === same ? [-0.7, -0.7] : [0.8, -0.6] });
    P.fill(m([[338, 1308], [598, 1316], [592, 1366], [350, 1358]]), { clip: q, col: YEL.shade, ink: INK, inkW: 4.5 });
    P.line(m([[380, 1382], [384, 1434], [344, 1480], [304, 1500]]), [0, 11, 8, 0], NAVY.lit, { clip: q });
    P.line(m([[280, 1510], [438, 1522], [584, 1502]]), [8, 8], INK, { clip: q });
  }
}

// ---- the whole of him -------------------------------------------------------------------------------------------------------------
// options: t, pose (stand | hips | wind | raise), coil (wind, 0..1), expr, yaw, pitch, roll, glow, rim, wind, flare, spin, legs
export function body(P, o = {}) {
  const pose = poseOf(o), e = EXPRESSIONS[o.expr ?? "power"], glow = o.glow ?? e.glow, tw = twisted(o.pose === "wind" ? o.coil ?? 1 : 0);
  P.with(tw, () => { cape(P, o); if (o.legs) legs(P, o); });
  for (const a of pose) arm(P, a, "under", o);
  P.with(tw, () => {
    torso(P, o);
    belt(P, o);
    lamp(P, { glow, spin: o.spin, t: o.t });
    [same, flip].forEach((m, i) => pose[i].z[0] !== "over" && mantle(P, o, m));
  });
  for (const a of pose) arm(P, a, "over", o);
  // a raised or cocked shoulder rides up over the mantle, so only its root shows
  P.with(tw, () => [same, flip].forEach((m, i) => pose[i].z[0] === "over" && P.fill(broad(m([[486, 392], [420, 396], [350, 420], [318, 470], [366, 458], [420, 462], [480, 470], [544, 456], [528, 420]])), { col: NAVY.base, ink: INK, inkW: 6, shade: NAVY.dark, shadeW: 24, rim: o.rim, rimW: 9, rimDir: [i ? 0.6 : -0.6, -0.8] })));
}
// no neck to speak of: white seal from the jaw straight out into the shoulders, under a low wide collar
const NECK = both([[640, 300], [522, 296], [506, 362], [468, 420], [414, 464], [460, 488], [640, 500]]);
export const neck = (P, o) => P.with(turn({ yaw: (o.yaw ?? 0) * 0.4, dx: o.dx, dy: o.dy }), () => P.fill(NECK, { col: HIDE.base, ink: INK, inkW: 5, tex: 0.3, shade: HIDE.shade, shadeW: 54, rim: o.rim, rimW: 9, rimDir: [0.95, -0.2] }));
const SINK = 24; // how far the head sits down into the shoulders
const low = (x, y) => [640 + (x - 640) * 1.14, y + 48];
// the head between the body and whatever fist comes in front of it
function whole(P, o) {
  const pose = poseOf(o), breathe = 2 * Math.sin((o.t ?? 0) * 2.3), tw = twisted(o.pose === "wind" ? o.coil ?? 1 : 0);
  body(P, o);
  P.with(tw, () => neck(P, o));
  P.with(tw, () => P.with(low, () => collar(P, o)));
  // wound up, the chin comes down over the chain: it hangs behind the muzzle
  const chain = () => P.with(tw, () => P.with((x, y) => [x, y + 26], () => clasp(P))), tucked = o.pose === "wind";
  if (tucked) chain();
  head(P, { ...o, dy: (o.dy ?? 0) + breathe + SINK });
  if (!tucked) chain();
  if (o.glow > 0 || o.expr !== "calm") P.fill(ring(640, 428, 130, 70), { col: [1, 0.66, 0.16], a1: 0.08 * Math.min(2, o.glow ?? 1), add: 1, soft: 60, wob: 0 });
  for (const a of pose) arm(P, a, "top", o);
}
// drawn on the sheet as it is (head at 640, 260): the writer frames it with the camera. Bust to close-up
export function bust(P, o = {}) { whole(P, o); }
// the whole figure is a seal, not a bodybuilder: broad from the shoulders down, heavy in the belly, short in the leg
const step = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
export const stout = (x, y) => [640 + (x - 640) * (1 + 0.2 * step(390, 540, y) + 0.34 * Math.max(0, 1 - ((y - 940) / 320) ** 2)), y < 900 ? y : 900 + (y - 900) * 0.5, 1];
const SOLES = 900 + (FEET - 900) * 0.5;
// x, y = between the soles on the sheet, h = soles to hat crown
export function place(x, y, h) { const k = h / (SOLES - TOP); return (px, py) => [x + (px - 640) * k, y + (py - SOLES) * k, k ** 0.75]; }
export function figure(P, o = {}) {
  const { x = 640, y = 700, h = 640 } = o, Q = inked(P, h / (SOLES - TOP));
  Q.with(place(x, y, h), () => Q.with(stout, () => whole(Q, { legs: true, small: h < 220, ...o })));
}
export { turn };

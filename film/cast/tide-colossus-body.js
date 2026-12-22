// The tide colossus whole: a bull seal the size of a mountain, reared up three-quarter and facing right, the waterline on y = 712.
// Glacier blades run from the fluke up the back to the nape.
import { hash, SKULL, turn } from "./seal-head.js";
import { GLOW, HIDE, INK, RIM, anchor, barnacles, blade, chain, circle, express, frond, head, hdr, limb, spots } from "./tide-colossus.js";

const HEAD_AT = [776, 204], HEAD_K = 0.76;
const onNeck = (x, y) => [HEAD_AT[0] + (x - 640) * HEAD_K, HEAD_AT[1] + (y - 250) * HEAD_K, HEAD_K];
// (x, y) is where the middle of the waterline lands: design x 560, y 712
const stand = ({ x = 640, y = 712, s = 1 } = {}) => (px, py) => [x + (px - 560) * s, y + (py - 712) * s, s];
// ink, rim and shade widths are set in sheet px, so they have to shrink with the figure or a small giant turns black
const thin = (P, k) => ({
  fill: (p, o = {}) => P.fill(p, { ...o, inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k }),
  line: (p, w, c, o = {}) => P.line(p, w, c, { ...o, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k }),
  with: (f, d) => P.with(f, d),
});

// nape, back, tail stem, belly on the water, chest, throat
const BODY = [[752, 130], [690, 156], [640, 216], [588, 296], [520, 352], [430, 400], [352, 468], [292, 552], [240, 620], [184, 646], [140, 628], [118, 588, 1], [96, 614], [104, 664], [160, 706], [270, 722], [430, 724], [590, 722], [720, 712], [806, 672], [860, 594], [882, 500], [870, 410], [846, 330], [842, 262], [834, 196], [808, 142]];
const FLUKE = [[136, 636], [90, 610], [50, 566], [22, 500, 1], [62, 522], [58, 462, 1], [90, 500], [112, 448, 1], [128, 512], [124, 560], [140, 594], [160, 620]];
const NEAR = [[628, 446], [720, 436], [772, 520], [808, 604], [870, 652], [944, 676], [992, 700, 1], [936, 702], [952, 722, 1], [892, 712], [886, 730, 1], [830, 716], [810, 732, 1], [756, 710], [690, 690], [640, 624], [604, 530]];
const FAR = [[842, 400], [884, 446], [920, 540], [970, 606], [1036, 636], [1084, 666, 1], [1036, 668], [1044, 696, 1], [994, 682], [980, 708, 1], [934, 684], [880, 690], [842, 620], [820, 500]];
// from the tail to the neck: the order they light [x, y, angle, length, width]
const SPINE = [[196, 646, -0.1, 62, 36], [250, 616, -0.5, 84, 48], [296, 556, -0.85, 112, 64], [350, 486, -0.95, 148, 82], [420, 420, -0.9, 180, 100], [500, 378, -0.6, 196, 108], [578, 320, -0.74, 180, 98], [624, 252, -1.0, 150, 84], [666, 196, -0.95, 116, 66], [712, 154, -0.7, 80, 48]];

const tri = ([x, y, a, L, w]) => { const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]], at = (u, s) => [x + d[0] * L * u + n[0] * (s * w - 0.16 * L * u * u), y + d[1] * L * u + n[1] * (s * w - 0.16 * L * u * u), 1]; return [at(-0.1, -0.5), at(0.5, -0.48), at(1, 0), at(0.55, 0.45), at(-0.1, 0.5)]; };
const CORAL_OUT = [[[566, 146, 19], [532, 120, 16], [504, 88, 13], [490, 50, 10], [494, 16, 7]], [[520, 108, 12], [480, 104, 10], [446, 82, 8], [434, 48, 6]]];
const hornShapes = CORAL_OUT.flatMap((j) => [limb(j), limb(j.map(([x, y, w]) => [1280 - x, y, w]))]);
// the whole figure as flat shapes (design space), for silhouettes and for the ghost. Head unturned at yaw 0.3.
export const SILHOUETTE = (() => { const T = turn({ yaw: 0.3 }), h = (pts) => pts.map(([x, y]) => onNeck(...T(x, y, 0)).slice(0, 2)); return [BODY, FLUKE, NEAR, FAR, h(SKULL), ...hornShapes.map(h), ...SPINE.map(tri)]; })();

// where the mouth, eyes and chest of the figure land on the sheet: pass the same options as to figure()
export function anchors(o = {}) {
  const e = express(o), T = turn({ ...e, yaw: e.yaw ?? 0.34 }), at = (x, y, z) => { const [X, Y] = onNeck(...T(x, y, z)); return stand(o)(X, Y).slice(0, 2); };
  return { mouth: at(640, 296 + 16 * e.grin, 24), eyes: [at(580, 198, 14), at(700, 198, 14)], chest: stand(o)(800, 420).slice(0, 2), crest: SPINE.map(([x, y, a, L]) => stand(o)(x + Math.sin(a) * L * 0.6, y - Math.cos(a) * L * 0.6).slice(0, 2)) };
}

function crestBack(P, o) {
  const { charge, glow, rim, t } = o, lit = (i) => Math.max(0, Math.min(1, charge * SPINE.length - i));
  SPINE.forEach(([x, y, a, L, w], i) => { if (i > 0) blade(P, x + 26, y - 4, a + 0.42, L * 0.62, w * 0.56, { bend: -0.14, z: 0, glow, lit: lit(i) * 0.35 }); });
  SPINE.forEach(([x, y, a, L, w], i) => blade(P, x, y, a, L, w, { bend: -0.16, z: 0, glow, rim, ink: 3, lit: lit(i) * (0.92 + 0.08 * Math.sin(t * 17 + i)) }));
}

// white water breaking round the waterline: heaped surges, curling spray, ripples running off
export function foam(P, o = {}) {
  const { x = 640, y = 712, w = 560, t = 0, a = 1, n = 16, seed = 0 } = o, u0 = w / 560;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.8 * hash(i + seed)) / n) * 2 - 1, k = (t * (0.5 + 0.5 * hash(i + 2)) + hash(i + seed + 5)) % 1, X = x + u * w * 1.04;
    const r = (20 + 52 * hash(i + seed + 9) ** 2) * u0, h = r * (0.35 + 0.5 * Math.sin(k * 3.14)) * (1 + 0.5 * Math.abs(u)), d = u < 0 ? -1 : 1;
    const q = [[X - r * 1.9, y + 10, 1], [X - r * 1.1, y - h * 0.28], [X - r * 0.6, y - h * 0.12], [X - r * 0.15 * d, y - h * 0.8], [X + r * 0.5 * d, y - h], [X + r * 1.15 * d, y - h * 0.6, 1], [X + r * 0.6 * d, y - h * 0.62], [X + r * 0.55 * d, y - h * 0.25], [X + r * 1.1, y - h * 0.2], [X + r * 1.9, y + 10, 1], [X, y + 16]];
    P.fill(q, { col: "#7e96dc", col2: "#18245a", grad: [X, y - h * 0.9, X, y + 8], hard: 0.55, jag: 9 * u0, a1: 0.95 * a, ink: INK, inkW: 1.6 * u0, wob: 2.4 * u0, tex: 0.5 });
    P.line(q.slice(2, 6), [0, 4 * u0, 0], "#eef4ff", { a1: a });
    for (let j = 0; j < 4; j++) { const v = hash(i * 4 + j + seed), f = (k + v) % 1; P.fill(circle(X + d * r * (0.4 + 1.6 * f * v), y - h - r * 1.5 * Math.sin(f * 3.14) * v, (1.2 + 3 * v) * u0, undefined, 6), { col: "#e2ecff", a1: a * (1 - f), wob: 0 }); }
  }
  for (let i = 0; i < 22; i++) { const X = x + (hash(i + seed + 70) * 2 - 1) * w * 1.15, Y = y + (10 + 40 * hash(i + seed + 90)) * u0, L = (30 + 90 * hash(i)) * u0; P.line([[X - L, Y], [X + 6 * Math.sin(t * 3 + i), Y + 2 * u0], [X + L, Y]], [0, 3.4 * u0, 0], "#7f9ae0", { a1: 0.6 * a }); }
}

// before the rise: only the crest shows, cutting the surface. (x, y) middle of the waterline, rise 0..1
export function fins(P0, o = {}) {
  const { x = 640, y = 500, s = 1, rise = 1, charge = 0, t = 0, glow = GLOW, rim = RIM } = o, P = thin(P0, Math.max(0.45, Math.min(1.5, Math.sqrt(s))));
  P0.with((px, py) => [x + (px - 640) * s, y + (py - 712) * s, s], () => {
    [70, 116, 170, 232, 206, 150, 96].forEach((L, i) => {
      const u = Math.max(0, Math.min(1, rise * 1.6 - i * 0.1)), X = 200 + i * 147;
      if (u <= 0) return;
      blade(P, X, 712 - L * u * 0.27, -0.55, L * u, L * 0.56, { bend: -0.16, z: 0, glow, rim, ink: 3, lit: Math.max(0, Math.min(1, charge * 7 - i)) });
      foam(P, { x: X - L * 0.1, y: 712, w: L * 0.75, t, n: 4, seed: i * 9 });
    });
  });
}

// the head breaking the sea, one eye at a time: a hill of hide with a single great eye. (x, y) middle of the waterline, open 0..1
export function surfacing(P0, o = {}) {
  const { x = 640, y = 600, s = 1, open = 1, t = 0, rim = RIM, glow = GLOW } = o, P = thin(P0, Math.max(0.45, Math.min(1.5, Math.sqrt(s))));
  P0.with((px, py) => [x + (px - 640) * s, y + (py - 600) * s, s], () => {
    const hill = [[130, 610, 1], [220, 540], [330, 430], [460, 330], [620, 292], [790, 310], [920, 390], [1030, 490], [1150, 610, 1]];
    for (const [bx, by, a, L] of [[330, 450, -0.75, 150], [430, 370, -0.5, 190], [540, 320, -0.25, 140]]) blade(P, bx, by, a, L, L * 0.45, { z: 0, rim, glow, bend: -0.14 });
    P.fill(hill, { col: HIDE.base, col2: HIDE.deep, grad: [640, 340, 640, 610], ink: INK, inkW: 5, rim, rimW: 14, rimDir: [-0.3, -0.95], tex: 0.5 });
    spots(P, hill, 640, 440, 460, 150, 90, 401);
    // the eye: an almond under a heavy brow, lids parting with open
    const k = Math.max(0, Math.min(1, open)), lidUp = 470 - 70 * k, lidDn = 470 + 34 * k;
    const almond = [[540, 462, 1], [610, lidUp + 4], [700, lidUp + 12], [790, 474, 1], [712, lidDn], [620, lidDn - 2]];
    P.fill(circle(665, 462, 190, 104, 20), { clip: hill, col: HIDE.deep, a1: 0.85, soft: 34 });
    if (k > 0.03) {
      P.fill(almond, { col: "#7fd4ff", col2: "#0a1650", grad: [665, 500, 640, 396], ink: INK, inkW: 8 });
      const c = { clip: almond, wob: 0 };
      P.fill(circle(665, 456, 46, 50, 16), { ...c, col: "#2a6fd0", col2: hdr(glow, 1.9), grad: [665, 420, 665, 500], ink: INK, inkW: 3 });
      P.fill(circle(665, 456, 11, 40, 12), { ...c, col: "#04081c" });
      P.fill(circle(644, 438, 10, 9, 8), { ...c, col: [2.2, 2.3, 2.5] });
      P.fill(circle(665, 462, 190, 90, 16), { col: hdr(glow, 0.5), add: 1, soft: 80, a1: 0.35 * k, wob: 0 });
    }
    P.line([[528, 462], [606, lidUp - 2], [704, lidUp + 6], [804, 478]], [0, 15, 13, 0], INK);
    if (k <= 0.03) P.line([[540, 466], [665, 484], [790, 474]], [0, 12, 0], INK);
    P.fill([[480, 392, 1], [560, 350], [600, 366, 1], [640, 346], [690, 372, 1], [742, 368], [800, 428], [852, 484, 1], [780, 458], [690, 418 - 16 * k], [570, 410]], { col: HIDE.lit, col2: HIDE.dark, grad: [640, 350, 660, 440], ink: INK, inkW: 5, shade: HIDE.deep, shadeW: 22, rim, rimW: 6, tex: 0.45 });
    for (const [a, b, c, d] of [[560, 500, 640, 534], [700, 530, 780, 506], [800, 440, 868, 500], [470, 440, 510, 510]]) P.line([[a, b], [(a + c) / 2, (b + d) / 2 + 12], [c, d]], [0, 5, 0], INK, { clip: hill });
    barnacles(P, 420, 480, 9, 15, 500); barnacles(P, 960, 540, 6, 13, 540);
    foam(P, { x: 640, y: 604, w: 540, t });
  });
}

export function figure(P0, o = {}) {
  const e = express(o), { t = 0, s = 1 } = e, rim = e.rim ?? RIM, glow = e.glow ?? GLOW, charge = e.charge ?? 0, power = e.power ?? charge;
  const P = thin(P0, Math.max(0.45, Math.min(1.5, Math.sqrt(s))));
  const skin = { col: HIDE.base, col2: HIDE.deep, ink: INK, inkW: 4.2, shade: HIDE.deep, shadeW: 30, rim, rimW: 10, tex: 0.45, rimDir: [-0.7, -0.7] };
  const far = { ...skin, col: HIDE.dark, rimDir: [0.9, -0.4], rimW: 7 };
  const breathe = 2 * Math.sin(t * 1.8);
  const claws = (pts) => { for (const [x, y] of pts) P.fill([[x - 16, y - 12], [x - 2, y - 8], [x + 13, y + 7, 1], [x - 8, y + 1]], { col: "#eceaf2", ink: INK, inkW: 2.2 }); };
  P0.with(stand(e), () => {
    // behind: far flipper, then the crest, whose roots the body covers
    P.fill(FAR, far);
    for (const q of [[[866, 500], [930, 604], [1062, 664]], [[860, 540], [910, 640], [1028, 690]], [[850, 560], [884, 650], [966, 698]]]) P.line(q, [0, 4, 0], INK, { clip: FAR });
    claws([[1082, 666], [1042, 694], [978, 704]]);
    crestBack(P, { charge, glow, rim, t });
    P.fill(FLUKE, { ...skin, col: HIDE.dark, rimDir: [-0.5, -0.85] });
    for (const q of [[[134, 620], [70, 560], [30, 506]], [[134, 600], [86, 532], [62, 470]], [[140, 590], [114, 530], [110, 458]]]) P.line(q, [7, 3.6, 0], INK, { clip: FLUKE });
    P.fill(BODY, { ...skin, col2: HIDE.dark, grad: [500, 380, 620, 700] });
    // planes: lit back, shadowed flank
    P.fill([[760, 136, 1], [688, 166], [630, 250], [580, 318], [496, 380], [404, 440], [332, 520], [270, 606], [200, 650], [280, 636], [360, 540], [462, 460], [570, 402], [650, 300], [710, 200]], { clip: BODY, col: HIDE.lit, tex: 0.5 });
    P.fill([[660, 380], [700, 500], [690, 610], [720, 730], [430, 730], [180, 690], [330, 670], [520, 640], [610, 560]], { clip: BODY, col: HIDE.deep, a1: 0.85 });
    spots(P, BODY, 420, 540, 290, 150, 120, 31);
    spots(P, BODY, 640, 330, 100, 160, 40, 77);
    // the pleated chest, throat to water
    const bib = [[792, 210], [846, 224, 1], [920, 420], [920, 560], [860, 700], [760, 730], [724, 640], [742, 500], [760, 380], [770, 280]];
    P.fill(bib, { clip: BODY, col: HIDE.belly, col2: HIDE.bellyDark, grad: [870, 420, 740, 640], hard: 0.55, jag: 26, ink: INK, inkW: 3, shade: HIDE.bellyDark, shadeW: 26, tex: 0.45 });
    for (let j = 0; j < 7; j++) {
      const u = j / 6, q = [[800 + 40 * u, 262 + 6 * u], [774 + 90 * u, 360], [756 + 120 * u, 470], [744 + 130 * u, 590], [734 + 116 * u, 712]];
      P.line(q.map(([a, b]) => [a + 6, b + 2]), [0, 5, 8, 8, 6], HIDE.bellyDark, { clip: BODY, a1: 0.85 });
      P.line(q, [0, 3, 4, 4, 3], INK, { clip: BODY });
      P.line(q.map(([a, b]) => [a - 5, b]), [0, 1.6, 2.6, 2.4, 0], "#e6ecfa", { clip: BODY });
      const k = power * (1 - 0.05 * j);
      const up = q.filter(([, b]) => b >= 720 - 480 * Math.min(1, power * 1.2));
      if (k > 0.02 && up.length > 1) { P.line(up, [0, 14, 18, 14], hdr(glow, 0.8), { clip: BODY, add: 1, soft: 9, a1: 0.5 * k }); P.line(up, [0, 3.4, 4, 3.4], hdr(glow, 2), { clip: BODY, a1: k }); }
    }
    P.line(BODY.slice(19, 27), [0, 4, 4, 0], rim, { a1: 0.6 });
    P.with((x, y) => [x, y + breathe], () => {
      chain(P, [[690, 270], [730, 340], [790, 396], [840, 402], [868, 388]], 15, { rim, clip: BODY });
      chain(P, [[690, 270], [640, 344], [560, 440], [470, 520], [390, 640], [330, 700]], 15, { rim });
      chain(P, [[330, 700], [240, 718], [120, 704], [20, 718]], 15, { rim });
      anchor(P, 806, 396, 0.78, 0.06 * Math.sin(t * 1.3), { rim });
      barnacles(P, 610, 330, 10, 10, 20); barnacles(P, 420, 560, 8, 9, 120); barnacles(P, 556, 660, 5, 8, 220);
    });
    // the near flipper, a prop planted on the sea
    P.fill(NEAR, { ...skin, col2: HIDE.dark, grad: [640, 440, 860, 720], shadeW: 36 });
    P.fill([[640, 452], [712, 442], [756, 520], [794, 606], [864, 660], [930, 684], [860, 680], [790, 636], [736, 550], [700, 488]], { clip: NEAR, col: HIDE.lit, tex: 0.5 });
    spots(P, NEAR, 690, 560, 70, 110, 30, 171);
    for (const q of [[[690, 520], [780, 660], [950, 698]], [[672, 560], [744, 670], [884, 716]], [[660, 590], [710, 672], [806, 716]]]) { P.line(q, [0, 5, 0], INK, { clip: NEAR }); P.line(q.map(([a, b]) => [a - 8, b - 4]), [0, 3, 0], HIDE.lit, { clip: NEAR }); }
    claws([[990, 702], [950, 720], [884, 728], [808, 730]]);
    P.with((x, y) => [x, y + breathe], () => {
      // the chin's cast shadow seats the head on the neck
      P.fill(circle(798, 318, 92, 40, 18), { clip: BODY, col: HIDE.deep, a1: 0.7, soft: 12 });
      P.with(onNeck, () => head(P, { ...e, yaw: e.yaw ?? 0.34, noCrest: true }));
      for (const [x0, y0, x1, y1, w] of [[712, 252, 690, 356, 22], [846, 264, 868, 340, 18]]) frond(P, [x0, y0], [x1, y1], w, { t, seed: x0, rim });
    });
    // sea water still running off it
    if (e.wet) for (let i = 0; i < 60; i++) {
      const [x, y] = [[700, 500], [460, 470], [864, 520], [760, 280], [300, 610], [990, 660]][i % 6], k = (t * (1.1 + hash(i)) + hash(i + 3)) % 1, X = x + 70 * (hash(i + 8) - 0.5), Y = y + k * k * 190;
      P.line([[X, Y], [X, Y + 8 + 26 * k]], [0, 3.6, 1], "#d4e8ff", { a1: e.wet * (1 - k) });
    }
    if (e.foam) foam(P, { x: 560, y: 714, w: 540, t, a: e.foam });
  });
}

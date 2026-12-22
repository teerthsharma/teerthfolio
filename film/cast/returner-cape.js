// The returner's cape: one outline per view that moves as if alive, with its high standing collar. Free edges carry gold;
// with power they tear into points and burn.
import { CAPE, GOLD, hash, INK, RIM } from "./returner-kit.js";

// [x, y, corner, flutter, hem]: flutter 0 (held at the shoulder) to 1 (free); hem 1: the edge to the next point is free
const SHAPES = {
  front: {
    shade: [[520, 360], [470, 520], [400, 640], [300, 720], [620, 730], [600, 560], [580, 360]],
    light: [[730, 340], [810, 400], [880, 520], [1080, 556], [960, 590], [860, 520], [770, 420]],
    pts: [[556, 332, 1, 0, 0], [500, 372, 0, 0.1, 1], [450, 450, 0, 0.25, 1], [428, 540, 0, 0.5, 1], [386, 604, 0, 0.8, 1], [296, 624, 1, 1, 1], [362, 648, 0, 0.8, 1], [372, 668, 0, 0.7, 1], [330, 716, 1, 0.8, 1], [432, 694, 0, 0.6, 1], [480, 662, 0, 0.5, 1], [506, 716, 1, 0.5, 1], [566, 668, 0, 0.3, 1], [640, 690, 0, 0.3, 1], [708, 666, 0, 0.3, 1], [770, 714, 1, 0.6, 1], [806, 668, 0, 0.6, 1], [880, 696, 1, 0.9, 1], [884, 640, 0, 0.8, 1], [980, 628, 0, 1, 1], [1074, 556, 1, 1.2, 1], [968, 558, 0, 1, 1], [902, 504, 0, 0.7, 1], [858, 420, 0, 0.3, 1], [800, 364, 0, 0.1, 1], [724, 332, 1, 0, 0]],
    lining: [[556, 350], [516, 450], [494, 560], [436, 648], [520, 640], [640, 660], [770, 640], [878, 664], [884, 590], [938, 586], [850, 510], [792, 396], [724, 348]],
    folds: [[[544, 350], [478, 480], [458, 590], [372, 652]], [[532, 366], [508, 500], [524, 620], [512, 700]], [[744, 346], [838, 470], [884, 574], [1010, 586]], [[748, 372], [792, 510], [800, 620], [860, 690]], [[730, 380], [742, 520], [764, 700]]],
    grad: [640, 340, 700, 690], rimDir: [0.85, -0.5],
  },
  back: {
    pts: [[556, 338, 1, 0, 0], [504, 366, 0, 0.1, 1], [458, 430, 0, 0.25, 1], [412, 508, 0, 0.45, 1], [346, 556, 0, 0.75, 1], [262, 552, 0, 1, 1], [152, 488, 1, 1.5, 1], [200, 576, 0, 1.2, 1], [134, 650, 1, 1.5, 1], [256, 640, 0, 1, 1], [308, 678, 0, 0.8, 1], [252, 728, 1, 1, 1], [372, 708, 0, 0.6, 1], [446, 664, 0, 0.45, 1], [488, 718, 1, 0.5, 1], [534, 652, 0, 0.3, 1], [588, 668, 0, 0.3, 1], [636, 710, 1, 0.3, 1], [668, 640, 0, 0.25, 1], [722, 630, 0, 0.25, 1], [806, 668, 1, 0.5, 1], [770, 572, 0, 0.2, 1], [764, 484, 0, 0.1, 1], [774, 396, 0, 0, 0], [746, 336, 1, 0, 0]],
    lining: [[452, 470], [372, 580], [262, 584], [160, 500], [196, 576], [140, 648], [262, 632], [330, 672], [300, 712], [380, 640], [440, 560]],
    shade: [[596, 340], [552, 450], [492, 540], [420, 590], [300, 600], [150, 500], [100, 760], [440, 760], [492, 660], [560, 600], [590, 500], [626, 400]],
    light: [[708, 360], [724, 470], [712, 560], [746, 640], [830, 700], [840, 340]],
    folds: [[[588, 356], [520, 470], [420, 560], [172, 504]], [[610, 374], [560, 490], [446, 590], [256, 716]], [[648, 394], [628, 520], [544, 590], [486, 706]], [[684, 388], [700, 500], [672, 580], [640, 706]], [[716, 372], [746, 480], [742, 580], [800, 664]]],
    grad: [720, 340, 420, 720], rimDir: [0.9, -0.3],
  },
  side: {
    shade: [[640, 350], [560, 500], [420, 620], [260, 720], [640, 740], [660, 520], [690, 360]],
    light: [[660, 340], [560, 400], [470, 500], [330, 560], [200, 556], [420, 520], [540, 420]],
    pts: [[670, 330, 1, 0, 0], [606, 342, 0, 0.05, 1], [548, 400, 0, 0.2, 1], [490, 488, 0, 0.4, 1], [426, 548, 0, 0.6, 1], [326, 574, 0, 0.9, 1], [190, 556, 1, 1.4, 1], [292, 612, 0, 1, 1], [286, 648, 0, 0.9, 1], [170, 702, 1, 1.3, 1], [314, 700, 0, 0.8, 1], [420, 672, 0, 0.6, 1], [446, 726, 1, 0.7, 1], [524, 682, 0, 0.4, 1], [596, 714, 1, 0.4, 1], [624, 662, 0, 0.3, 1], [680, 686, 1, 0.3, 1], [672, 590, 0, 0.1, 1], [678, 470, 0, 0, 0], [702, 370, 0, 0, 0], [716, 340, 1, 0, 0]],
    lining: [[600, 420], [520, 540], [380, 600], [260, 590], [300, 690], [440, 660], [520, 600], [600, 520]],
    folds: [[[664, 352], [590, 450], [480, 560], [220, 570]], [[668, 372], [620, 500], [540, 620], [446, 718]], [[676, 390], [658, 520], [620, 620], [596, 708]], [[640, 350], [540, 430], [400, 600], [200, 694]]],
    grad: [700, 340, 340, 660], rimDir: [-0.3, -0.95],
  },
  fly: {
    pts: [[762, 310, 1, 0, 0], [680, 292, 0, 0.1, 1], [590, 300, 0, 0.3, 1], [480, 330, 0, 0.6, 1], [360, 316, 0, 0.9, 1], [176, 232, 1, 1.6, 1], [282, 350, 0, 1.1, 1], [242, 384, 0, 1.2, 1], [60, 404, 1, 1.8, 1], [244, 448, 0, 1.2, 1], [330, 448, 0, 0.9, 1], [150, 566, 1, 1.6, 1], [352, 540, 0, 1, 1], [440, 524, 0, 0.8, 1], [356, 660, 1, 1.3, 1], [494, 586, 0, 0.7, 1], [590, 522, 0, 0.4, 1], [668, 470, 0, 0.2, 1], [728, 420, 0, 0, 0], [756, 372, 1, 0, 0]],
    lining: [[620, 380], [480, 420], [300, 410], [150, 402], [330, 470], [260, 540], [440, 500], [580, 470]],
    folds: [[[740, 326], [590, 340], [400, 376], [90, 404]], [[742, 346], [620, 400], [430, 470], [180, 552]], [[744, 364], [660, 430], [520, 520], [380, 640]], [[730, 316], [560, 312], [380, 330], [200, 248]]],
    grad: [740, 320, 260, 460], rimDir: [-0.2, -1],
  },
  kneel: {
    pts: [[560, 430, 1, 0, 0], [502, 470, 0, 0.1, 1], [446, 562, 0, 0.3, 1], [374, 636, 0, 0.6, 1], [262, 660, 1, 1, 1], [362, 686, 0, 0.6, 1], [318, 720, 1, 0.6, 1], [442, 706, 0, 0.3, 1], [520, 728, 1, 0.3, 1], [604, 700, 0, 0.2, 1], [700, 716, 1, 0.3, 1], [766, 694, 0, 0.2, 1], [876, 712, 1, 0.6, 1], [820, 650, 0, 0.3, 1], [796, 560, 0, 0.1, 1], [766, 470, 0, 0, 0], [734, 424, 1, 0, 0]],
    lining: [[540, 480], [470, 600], [360, 680], [480, 700], [520, 600]],
    folds: [[[560, 450], [500, 560], [400, 660], [280, 662]], [[570, 480], [540, 600], [500, 690], [520, 722]], [[740, 450], [790, 560], [810, 640], [868, 708]], [[552, 466], [470, 580], [380, 690], [330, 714]]],
    grad: [640, 440, 500, 720], rimDir: [0.85, -0.5],
  },
};

// the outline at a moment: fluttering, and torn with power. Returns the closed outline and its free edges
export function capeOutline(view, o = {}) {
  const { t = 0, power = 0, wind = 1 } = o, S = SHAPES[view];
  const P = S.pts.map(([x, y, c, k], i) => [x + k * wind * (12 * Math.sin(t * 3.1 + i * 0.83) + 5 * Math.sin(t * 7.4 + i * 2.3)), y + k * wind * (9 * Math.cos(t * 2.6 + i * 1.17) + 3 * Math.sin(t * 8.1 + i)), c]);
  const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length;
  const q = [], edges = [];
  let run = null;
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], hem = S.pts[i][4];
    q.push(a);
    if (!hem) { run = null; return; }
    if (!run) edges.push((run = [a]));
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (power > 0.05 && len > 30) {
      const mx = cx - (a[0] + b[0]) / 2, my = cy - (a[1] + b[1]) / 2, L = Math.hypot(mx, my) || 1, n = [mx / L, my / L];
      const at = (u, d) => [a[0] + (b[0] - a[0]) * u + n[0] * d, a[1] + (b[1] - a[1]) * u + n[1] * d, 1];
      if (hash(i * 7 + 2) > 0.3) { // one ragged rent, a different place and depth on every edge
        const u = 0.25 + 0.4 * hash(i * 3 + 5), d = power * (22 + 42 * hash(i + 17));
        const rent = [at(u - 0.14, 0), at(u + 0.02, d), at(u + 0.06, d * 0.45), at(u + 0.18, d * 0.7), at(u + 0.22, -power * 6)];
        q.push(...rent); run.push(...rent);
      }
    }
    run.push(b);
  });
  return { q, edges };
}

// one tongue of fire standing on (x, y): it leans, curls and lets go of its tip
export function flame(P, x, y, h, t) {
  const u = (t * 1.5) % 1, sw = Math.sin(t * 8), w = h * 0.2, k = 1 - u * 0.55;
  const tongue = (s) => [[x - w * s, y], [x - w * 1.1 * s + sw * 3, y - h * 0.3 * s * k], [x - w * 0.2 * s - sw * 4, y - h * 0.62 * s * k], [x + sw * 9 * s, y - h * s * k - u * 8, 1], [x + w * 0.5 * s - sw * 2, y - h * 0.52 * s * k], [x + w * s + sw * 3, y - h * 0.22 * s * k], [x + w * 0.7 * s, y + 2]];
  P.fill(tongue(1), { col: [1.8, 0.3, 0.05], add: 1, a1: 0.7, soft: 3 });
  P.fill(tongue(0.55), { col: [2.6, 1.35, 0.3], a1: 0.95, soft: 1 });
  if (u > 0.3) P.fill([[x + sw * 8, y - h - u * 34, 1], [x + sw * 8 + 3, y - h - u * 26], [x + sw * 8, y - h - u * 18, 1], [x + sw * 8 - 3, y - h - u * 26]], { col: [2.6, 1.3, 0.3], a1: 1 - u, wob: 0 });
}
const wave = (pts, t, i) => pts.map(([x, y], k) => [x + k * 3 * Math.sin(t * 3 + i + k), y + k * 2 * Math.cos(t * 2.4 + i * 2 + k)]);

export function cape(P, view, o = {}) {
  const { t = 0, power = 0, rim = RIM, step } = o, S = SHAPES[view], { q, edges } = capeOutline(view, o);
  const fire = (e, w, col, more) => P.line(e, [0, ...Array(6).fill(w), 0], col, more);
  if (power > 0.05) for (const e of edges) fire(e, 30 * power, [1.4, 0.36, 0.03], { add: 1, soft: 24, a1: 0.42 * power, wob: 6 });
  P.fill(q, { col: CAPE.base, col2: CAPE.low, grad: S.grad, hard: 0.55, jag: 30, ink: INK, inkW: 4.4, rim, rimW: 10, rimDir: S.rimDir, tex: 0.22, step });
  const on = { clip: q };
  if (S.shade) P.fill(wave(S.shade, t * 0.6, 3), { ...on, col: CAPE.low, a1: 0.92 });
  if (S.light) P.fill(wave(S.light, t * 0.6, 5), { ...on, col: CAPE.lit, a1: 0.7 });
  P.fill(wave(S.lining, t, 7), { ...on, col: CAPE.deep, a1: 0.95, ink: INK, inkW: 3 });
  // the folds open downward like cones: a wedge of shade, and on every other one a ridge that catches the light
  S.folds.forEach((f, i) => {
    const w = wave(f, t, i), big = 0.55 + 0.75 * hash(i * 13 + 4);
    P.line(w, [1, 18 * big, 34 * big, 50 * big], CAPE.deep, on);
    P.line(w, [0, 2.6, 3.4, 0], INK, { ...on, a1: 0.8 });
    if (i % 2 === 0) P.line(w.map(([x, y], k) => [x + 14 + 9 * k * big, y - 2]), [0, 7, 13 * big, 20 * big], CAPE.lit, on);
  });
  for (const e of edges) {
    P.line(e, [17, 17], INK, on);
    P.line(e, [13, 13], GOLD.low, on);
    P.line(e, [8, 8], GOLD.base, on);
    P.line(e.map(([x, y, c]) => [x, y - 2, c]), [2.4, 2.4], GOLD.lit, on);
  }
  if (power > 0.05) {
    for (const e of edges) fire(e, 3.6 * power, [2.4, 0.95, 0.18], { a1: 0.9 * power });
    edges.forEach((e, n) => e.forEach((p, i) => { if (p[1] > 420 && hash(i * 5 + n) < 0.34 * power + 0.06) flame(P, p[0], p[1] + 2, (30 + 58 * hash(i * 3 + n)) * power, t + hash(i + n * 9) * 7); }));
  }
}

const COLLARS = {
  front: [
    [[598, 370], [534, 342], [468, 282], [414, 150, 1], [490, 184], [562, 246], [610, 306], [628, 360]],
    [[684, 370], [750, 342], [818, 282], [872, 142, 1], [796, 184], [722, 246], [672, 306], [654, 360]],
  ],
  back: [[[536, 376], [500, 318], [450, 190, 1], [528, 270], [586, 326], [648, 346], [712, 344], [782, 306, 1], [782, 352], [758, 380], [646, 404]]],
  side: [[[668, 376], [596, 346], [522, 284], [466, 164, 1], [556, 210], [632, 268], [696, 322], [722, 370]], [[692, 356], [734, 328], [766, 304, 1], [758, 350], [724, 380]]],
  fly: [[[736, 386], [672, 342], [610, 270], [572, 154, 1], [656, 200], [722, 258], [774, 322], [782, 370]]],
  kneel: [
    [[598, 478], [532, 450], [474, 390], [424, 268, 1], [502, 296], [566, 350], [614, 414], [634, 472]],
    [[706, 478], [766, 450], [826, 390], [878, 270, 1], [798, 298], [736, 350], [690, 414], [670, 472]],
  ],
};
export const collarOutline = (view, o = {}) => COLLARS[view].map((q, n) => q.map(([x, y, c]) => (c ? [x + 5 * Math.sin((o.t ?? 0) * 3 + n * 2), y + 3 * Math.cos((o.t ?? 0) * 2.3 + n), 1] : [x, y])));

export function collar(P, view, o = {}) {
  const { rim = RIM, power = 0 } = o;
  collarOutline(view, o).forEach((q) => {
    const tip = q.findIndex((p) => p[2]);
    P.fill(q, { col: CAPE.deep, col2: CAPE.base, grad: [q[0][0], q[0][1], q[tip][0], q[tip][1]], hard: 0.4, ink: INK, inkW: 4.4, rim, rimW: 7, rimDir: [0.7, -0.7] });
    // the turned edge: from one foot, over the point, down to the other
    const edge = q.slice(0, -1);
    P.line(edge, [19, 19], INK, { clip: q });
    P.line(edge, [15, 15], GOLD.low, { clip: q });
    P.line(edge, [9, 9], GOLD.base, { clip: q });
    P.line(edge.map(([x, y, c]) => [x + 1, y - 1, c]), [2.6, 2.6], GOLD.lit, { clip: q });
    P.line([q[1], q[tip]], [0, 9, 0], CAPE.low, { clip: q });
    P.line([[q[1][0] + 16, q[1][1] - 6], [q[tip][0] + (q[1][0] - q[tip][0]) * 0.3, q[tip][1] + (q[1][1] - q[tip][1]) * 0.3 + 10]], [0, 7, 0], CAPE.lit, { clip: q });
    if (power > 0.05) { P.line(edge, [0, 26 * power, 26 * power, 0], [1.6, 0.5, 0.05], { add: 1, soft: 18, a1: 0.45 * power }); P.line(edge, [0, 4 * power, 4 * power, 0], [2.6, 1.3, 0.35]); }
  });
}

// the cape spun shut round him like a closing flower, standing on (640, 690): h its height, w half its width
export function whirl(P, { t = 0, h = 540, w = 190, rim = RIM } = {}) {
  const W = (v) => w * (1.12 - 0.35 * v - 0.75 * v ** 5), Y = (v) => 690 - h * v, sway = (v) => 14 * Math.sin(t * 9 + v * 4) * (0.3 + v);
  const side = (m) => Array.from({ length: 6 }, (_, i) => { const v = i / 6; return [640 + sway(v) + m * W(v) * (1 + 0.07 * Math.sin(t * 13 + i * 2 + m)), Y(v)]; });
  const hem = Array.from({ length: 7 }, (_, i) => { const u = (i + 1) / 8; return [640 + W(0) * (1 - 2 * u), 690 + (i % 2 ? -8 : 34 * (0.6 + hash(i))), 1]; });
  const q = [...side(-1), [640 + sway(1), Y(1.04), 1], ...side(1).reverse(), ...hem];
  P.fill(q, { col: CAPE.base, col2: CAPE.low, grad: [640 + w, 400, 640 - w, 640], hard: 0.55, jag: 24, ink: INK, inkW: 5, rim, rimW: 10, rimDir: [0.85, -0.5], tex: 0.2 });
  const on = { clip: q };
  for (let j = 0; j < 7; j++) { // the folds climb it as it turns
    const a = t * 15 + j * 0.9, run = [];
    for (let i = 0; i <= 12; i++) { const v = i / 12, b = a + v * 2.6; if (Math.sin(b) > -0.1) run.push([640 + sway(v) + Math.cos(b) * W(v), Y(v) + 20 * Math.sin(b)]); }
    if (run.length < 3) continue;
    P.line(run, [40, 30, 8], CAPE.deep, on); P.line(run.map(([x, y]) => [x + 20, y]), [16, 12, 0], CAPE.lit, on);
    if (j % 3 === 0) { P.line(run, [18, 14, 6], INK, on); P.line(run, [11, 9, 3], GOLD.base, on); }
  }
}

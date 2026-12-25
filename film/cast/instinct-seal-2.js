// The body under that head: grey-furred shoulders and chest, the torn orange training suit, the dark blue belt and wristbands.
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { INK, RIM, hatch } from "./instinct-seal.js";

export const FUR = { lit: "#c3bcbd", base: "#98939a", dark: "#57505e", deep: "#2a2438" };
const EDGE = "#cfeaff";
export const GI = { lit: "#ff9133", base: "#e2681a", dark: "#9c3a12", deep: "#5c1b0a" };
export const BLUE = { lit: "#3c55b4", base: "#22337c", dark: "#111a4a" };
const flip = (pts) => pts.map(([x, y, ...r]) => [1280 - x, y, ...r]);
const SKIN = { ink: INK, inkW: 4.2, inkV: 0.7, tex: 0.3 };

// short fur ticks lying one way
function fur(P, clip, x, y, w, h, n, dx, dy, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = x + w * hash(i + x), b = y + h * hash(i * 3 + y + 1), k = 0.6 + 0.8 * hash(i * 5);
    P.line([[a, b], [a + dx * k * 0.5 + 1, b + dy * k * 0.5], [a + dx * k, b + dy * k]], [0, 1.5, 0], i % 3 ? FUR.deep : "#c4bfc6", { clip, a1: 0.5, z: o.z });
  }
}

function spots(P, clip, x, y, w, h, n) {
  for (let i = 0; i < n; i++) {
    const a = x + w * hash(i * 13 + x), b = y + h * hash(i * 17 + y + 3), r = 3 + 8 * hash(i * 19 + 1) ** 2;
    P.fill(Array.from({ length: 9 }, (_, k) => { const t = k * 0.698, q = r * (0.7 + 0.6 * hash(i * 11 + k)); return [a + q * 1.3 * Math.cos(t), b + q * Math.sin(t)]; }), { clip, col: "#2b2634", a1: 0.5 });
  }
}

export function neck(P) {
  const q = [[548, 290, 1], [736, 290, 1], [742, 372], [758, 410], [810, 444], [640, 500], [470, 444], [522, 410], [540, 372]];
  P.fill(q, { ...SKIN, col: FUR.base });
  const C = { clip: q };
  // the shadow of the jaw, deepest just under the chin
  P.fill([[520, 280], [760, 280], [752, 382], [706, 412], [640, 428], [582, 414], [530, 384]], { ...C, col: FUR.dark });
  P.fill([[540, 290], [744, 290], [738, 372], [690, 398], [640, 406], [592, 398], [544, 372]], { ...C, col: FUR.deep, a1: 0.8 });
  for (const m of [(p) => p, flip]) {
    P.line(m([[550, 372], [584, 424], [622, 472], [632, 492]]), [0, 4, 3, 0], INK, C);
    P.fill(m([[550, 390], [572, 414], [612, 462], [626, 488], [596, 466], [560, 432]]), { ...C, col: FUR.dark, a1: 0.85 });
    P.line(m([[560, 420], [546, 446], [516, 462]]), [0, 2, 0], INK, { ...C, a1: 0.8 });
  }
  P.line([[636, 424], [642, 440], [638, 456]], [0, 2.4, 0], INK, { a1: 0.7 });
  hatch(P, q, 660, 420, 9, 9, -14, 22, { a1: 0.5 });
  fur(P, q, 540, 400, 200, 80, 50, 2, 11);
  spots(P, q, 540, 390, 200, 80, 9);
}

// trapezius and breast, one mass down to the belly
const TORSO_HALF = [[640, 478], [598, 462], [548, 430], [506, 436], [446, 450], [404, 480], [392, 560], [424, 640], [462, 700], [482, 760], [492, 850], [486, 940], [640, 960]];
export const TORSO = [...TORSO_HALF, ...flip(TORSO_HALF.slice(1, -1)).reverse()];
export function chest(P) {
  P.fill(TORSO, { ...SKIN, col: FUR.base, rim: EDGE, rimW: 12, rimDir: [1, -0.2] });
  const C = { clip: TORSO };
  // the pale front of a seal
  P.fill([[640, 520], [700, 560], [690, 660], [712, 760], [690, 900], [590, 900], [568, 760], [590, 660], [580, 560]], { ...C, col: "#cbc3c2", a1: 0.55, soft: 22 });
  // the far side turned from the light
  P.fill([[700, 440], [792, 456], [880, 480], [900, 960], [700, 960], [724, 820], [712, 700], [760, 640], [800, 590], [790, 520]], { ...C, col: FUR.dark, a1: 0.82 });
  P.fill([[826, 470], [900, 470], [900, 960], [760, 960], [790, 840], [786, 700], [838, 610]], { ...C, col: FUR.deep, a1: 0.8 });
  for (const m of [(p) => p, flip]) {
    // collar bone, the pectoral and the shadow it throws
    P.line(m([[628, 494], [590, 484], [540, 478], [488, 462]]), [0, 4.2, 3.4, 0], INK, C);
    P.line(m([[624, 504], [580, 498], [536, 492]]), [0, 5, 0], FUR.lit, C);
    P.fill(m([[636, 600], [606, 624], [550, 634], [486, 612], [438, 562], [452, 604], [494, 646], [556, 668], [612, 656], [638, 634]]), { ...C, col: FUR.dark });
    P.line(m([[638, 596], [606, 624], [550, 634], [488, 612], [440, 558], [430, 520]]), [3, 5.4, 6, 4.4, 2.4, 0], INK, C);
    P.fill(m([[622, 508], [560, 506], [506, 520], [470, 556], [500, 540], [560, 528], [616, 532]]), { ...C, col: FUR.lit, a1: 0.75 });
    P.line(m([[470, 632], [492, 700], [498, 760]]), [0, 3, 0], INK, { ...C, a1: 0.85 });
    for (const [x, y] of [[488, 662], [498, 700], [504, 738]]) P.line(m([[x, y], [x + 22, y + 10], [x + 44, y + 24]]), [0, 3, 0], INK, { ...C, a1: 0.8 });
    // the belly, block by block
    for (const y of [686, 742, 798]) {
      P.line(m([[636, y + 4], [600, y - 6], [556, y + 8]]), [3, 3.4, 0], INK, C);
      P.fill(m([[634, y + 6], [600, y - 3], [560, y + 9], [578, y + 20], [630, y + 20]]), { ...C, col: FUR.dark, a1: 0.7 });
    }
    P.line(m([[560, 660], [548, 740], [556, 820], [580, 880]]), [0, 3, 2.4, 0], INK, { ...C, a1: 0.85 });
  }
  P.line([[640, 492], [641, 560], [640, 616]], [1.4, 4.6, 3], INK, C);
  P.line([[640, 650], [642, 740], [640, 860]], [2, 3.4, 0], INK, { ...C, a1: 0.9 });
  hatch(P, TORSO, 700, 640, 14, 10, -18, 26, { a1: 0.5 });
  hatch(P, TORSO, 448, 580, 7, 9, -10, 20, { a1: 0.35 });
  hatch(P, TORSO, 660, 510, 12, 10, -12, 17, { a1: 0.35 });
  fur(P, TORSO, 420, 450, 440, 200, 150, 3, 12);
  spots(P, TORSO, 410, 440, 150, 130, 14);
  spots(P, TORSO, 720, 440, 140, 130, 12);
  P.line([[394, 560], [424, 640], [462, 700], [482, 760], [492, 850]], [0, 9, 9, 7, 0], EDGE, C);
  // a scrape from the fight
  for (const k of [0, 1, 2]) P.line([[738 + 12 * k, 536 + 6 * k], [768 + 12 * k, 574 + 6 * k]], [0, 2.6, 0], INK);
}

// the round of the shoulder and the arm that hangs from it (viewer's left; the right is its mirror)
const DELT = [[470, 446], [420, 436], [360, 448], [310, 488], [284, 548], [284, 616], [310, 670], [356, 652], [398, 612], [430, 560], [474, 486]];
const UPPER = [[310, 600], [286, 650], [262, 716], [256, 780], [266, 830], [318, 846], [356, 800], [384, 720], [414, 640], [400, 580]];
const lit = (m) => m([[0, 0]])[0][0] === 0;
export function arm(P, m) {
  const left = lit(m), rim = EDGE, up = m(UPPER), delt = m(DELT);
  P.fill(up, { ...SKIN, col: left ? FUR.base : FUR.dark, rim, rimW: 11, rimDir: [left ? -1 : 1, 0] });
  P.fill(m([[372, 620], [356, 700], [316, 770], [306, 850], [370, 850], [430, 620]]), { clip: up, col: left ? FUR.dark : FUR.deep });
  P.line(m([[300, 690], [316, 726], [308, 776]]), [0, 3.4, 0], INK, { clip: up });
  P.fill(delt, { ...SKIN, col: left ? FUR.base : FUR.dark, rim, rimW: 12, rimDir: [left ? -0.9 : 0.9, -0.45] });
  const D = { clip: delt };
  P.fill(m([[476, 486], [430, 520], [392, 590], [340, 640], [290, 650], [330, 700], [440, 640], [500, 500]]), { ...D, col: left ? FUR.dark : FUR.deep });
  P.fill(m([[440, 448], [378, 454], [326, 492], [304, 548], [334, 522], [370, 494], [430, 470]]), { ...D, col: left ? FUR.lit : FUR.base, a1: 0.9 });
  P.line(m([[398, 470], [368, 530], [362, 592], [372, 632]]), [0, 3.6, 3, 0], INK, D);
  P.line(m([[450, 486], [420, 548], [380, 600]]), [0, 2.4, 0], INK, { ...D, a1: 0.8 });
  hatch(P, delt, left ? 352 : 830, 580, 9, 9, left ? -10 : -14, 22, { a1: 0.5 });
  fur(P, delt, left ? 296 : 830, 460, 150, 160, 45, left ? -3 : 3, 12);
  spots(P, delt, left ? 320 : 830, 450, 130, 150, 11);
}

const jag = (q) => q.map(([x, y]) => [x, y, 1]);
// what is left of the suit: one strap over his right shoulder with the blue shirt under it, rags on the other side, the sash
export function shoulders(P, o = {}) {
  if (!o.noArms) { arm(P, (p) => p); arm(P, flip); }
  // the blue undershirt: a torn strap
  const under = jag([[482, 424], [536, 420], [542, 452], [534, 462], [550, 490], [552, 560], [572, 640], [552, 632], [556, 690], [524, 668], [500, 700], [488, 640], [470, 560], [452, 486], [472, 470], [462, 446]]);
  P.fill(under, { col: BLUE.base, col2: BLUE.dark, grad: [480, 500, 560, 660], hard: 0.6, ink: INK, inkW: 3.8, tex: 0.4 });
  P.line([[524, 428], [534, 510], [548, 600]], [0, 4, 0], BLUE.lit, { clip: under });
  const gi = jag([[402, 440], [446, 430], [454, 448], [500, 424], [502, 462], [516, 476], [506, 494], [524, 580], [548, 650], [574, 730], [612, 800], [604, 860], [430, 860], [446, 760], [424, 700], [446, 690], [414, 624], [424, 614], [390, 560], [414, 552], [396, 500], [412, 494]]);
  P.fill(gi.map(([x, y]) => [x + 26, y + 16, 1]), { clip: TORSO, col: "#140e22", a1: 0.6 });
  P.fill(gi.map(([x, y]) => [x + 13, y + 7, 1]), { col: BLUE.base, ink: INK, inkW: 4, tex: 0.3 });
  P.fill(gi, { col: GI.base, ink: INK, inkW: 4.6, tex: 0.3 });
  const G = { clip: gi };
  P.fill([[500, 420], [476, 490], [500, 580], [530, 660], [570, 760], [610, 860], [640, 860], [590, 700], [540, 560], [520, 420]], { ...G, col: GI.dark });
  P.fill([[406, 444], [446, 436], [432, 476], [438, 540], [414, 500]], { ...G, col: GI.lit });
  for (const [q, w] of [[[[448, 446], [446, 530], [494, 640], [516, 720]], 4.6], [[[406, 520], [446, 610], [468, 700]], 3.6], [[[474, 660], [520, 740], [540, 830]], 3.4], [[[476, 438], [470, 500], [492, 570]], 3.4]]) {
    P.line(q, [0, w, w, 0], INK, G);
    P.fill([...q, ...q.slice().reverse().map(([x, y]) => [x + 22, y + 6])], { ...G, col: GI.dark, a1: 0.85 });
  }
  hatch(P, gi, 440, 470, 8, 9, -10, 26, { col: GI.deep, a1: 0.9, w: 2 });
  hatch(P, gi, 500, 640, 8, 9, -12, 24, { col: GI.deep, a1: 0.9, w: 2 });
  // a torn band still over the far shoulder, running down into the armpit
  const scrap = jag([[800, 436], [852, 428], [880, 452], [864, 460], [884, 496], [862, 500], [868, 542], [834, 640], [828, 596], [804, 650], [792, 590], [812, 556], [796, 540], [818, 494], [808, 466], [820, 458]]);
  P.fill(scrap, { col: GI.base, ink: INK, inkW: 4, tex: 0.3, rim: RIM, rimW: 5, rimDir: [1, 0] });
  P.fill([[842, 420], [900, 440], [900, 560], [820, 660], [836, 560], [858, 490]], { clip: scrap, col: GI.dark });
  P.line([[828, 444], [850, 492], [834, 556], [822, 620]], [0, 4, 3.4, 0], INK, { clip: scrap });
  P.line([[506, 494], [524, 580], [548, 650], [574, 730], [608, 802]], [3, 6, 6, 5, 2], GI.lit, G);
  P.fill(scrap.map(([x, y]) => [x - 20, y + 16, 1]), { clip: TORSO, cut: scrap, col: "#140e22", a1: 0.6 });
  P.line([[800, 446], [820, 494], [800, 540], [812, 556], [796, 590]], [2, 6, 5, 4, 2], GI.lit, { clip: scrap });
  // loose threads at the tears
  for (const [x, y, dx, dy] of [[396, 500, -20, -4], [414, 624, -18, 10], [424, 700, -14, 14], [548, 650, 20, 4], [884, 496, 14, 14]]) P.line([[x, y], [x + dx * 0.6, y + dy * 0.3], [x + dx, y + dy]], [3, 1.6, 0], GI.dark);
  // rags on the far side, hanging from the belt
  const rag = jag([[870, 640], [852, 704], [874, 700], [838, 770], [802, 800], [790, 860], [900, 860], [896, 760], [884, 700]]);
  P.fill(rag, { col: GI.dark, ink: INK, inkW: 4, tex: 0.3, rim: RIM, rimW: 5, rimDir: [1, 0] });
  sash(P);
}
export function sash(P) {
  const q = [[470, 806, 1], [560, 830], [640, 838], [720, 830], [810, 806, 1], [816, 872], [720, 900], [640, 908], [560, 900], [464, 872]];
  P.fill(q, { col: BLUE.base, ink: INK, inkW: 4.4, tex: 0.3, rim: RIM, rimW: 5, rimDir: [1, -0.2] });
  for (const d of [20, 40]) P.line([[470, 806 + d], [560, 830 + d], [640, 838 + d], [720, 830 + d], [812, 806 + d]], [0, 3, 3, 3, 0], INK, { clip: q, a1: 0.8 });
}

// ---- limbs: a tapered tube along a line, inked, with its far side in shade ---------------------------------------------------
export function tube(P, pts, w, o = {}) {
  const side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / L) * s * w[i] * 0.5, p[1] + ((b[0] - a[0]) / L) * s * w[i] * 0.5]; });
  const A = side(1), B = side(-1), cap = (i, j) => { const p = pts[i], q = pts[j], L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + ((p[0] - q[0]) / L) * w[i] * 0.4, p[1] + ((p[1] - q[1]) / L) * w[i] * 0.4]; };
  const n = pts.length - 1, q = [...A, cap(n, n - 1), ...B.reverse(), cap(0, 1)];
  P.fill(q, { ...SKIN, col: FUR.base, ...o });
  if (o.flat) return q;
  // the half away from the light, found from the normal
  const dark = A[0][0] + A[0][1] * 1.7 > B[B.length - 1][0] + B[B.length - 1][1] * 1.7 ? 1 : -1;
  const at = (k) => pts.map((p, i) => { const c = side(dark)[i]; return [mix(p[0], c[0], k), mix(p[1], c[1], k)]; });
  P.fill([...at(0.15), ...at(1.3).reverse()], { clip: q, col: o.shadow ?? FUR.dark, a1: 0.9 });
  P.line(at(0.12), [0, 2.2, 0], INK, { clip: q, a1: 0.6 });
  return q;
}
// a wristband across a forearm, at u between the last two points
export function band(P, pts, w, u = 0.72) {
  const a = pts[pts.length - 2], b = pts[pts.length - 1], wa = w[w.length - 2], wb = w[w.length - 1];
  const at = (k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  const q = tube(P, [at(u), at((u + 1.04) / 2), at(1.04)], [mix(wa, wb, u) + 14, mix(wa, wb, (u + 1) / 2) + 13, wb + 12], { col: BLUE.base, shadow: BLUE.dark });
  for (const k of [u + 0.07, 0.97]) { const p = at(k), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, h = mix(wa, wb, k) * 0.56; P.line([[p[0] - nx * h, p[1] - ny * h], [p[0] + (b[0] - a[0]) / L * 7, p[1] + (b[1] - a[1]) / L * 7], [p[0] + nx * h, p[1] + ny * h]], [2, 3, 2], BLUE.lit, { clip: q }); }
}
// a finger: three joints, a nail, the creases
export function finger(P, pts, w) {
  const q = tube(P, pts, w, { inkW: 3.6, shadow: FUR.dark });
  for (const i of [1, pts.length - 2]) { const [x, y] = pts[i], a = pts[i - 1], L = Math.hypot(x - a[0], y - a[1]) || 1, nx = -(y - a[1]) / L, ny = (x - a[0]) / L; P.line([[x - nx * w[i] * 0.4, y - ny * w[i] * 0.4], [x + (x - a[0]) / L * 3, y + (y - a[1]) / L * 3], [x + nx * w[i] * 0.4, y + ny * w[i] * 0.4]], [0, 2, 0], INK, { clip: q }); }
  const n = pts.length - 1, a = pts[n - 1], b = pts[n], at = (k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  P.line([at(0.8), at(1.05), at(1.3)], [w[n] * 0.45, w[n] * 0.3, 0], "#1d1824");
}

// the gathering at the hip: two cupped hands, one over the ball and one under it
export const BALL = [430, 588];
const pts = (q) => q.map(([x, y, c]) => [x, y, c]);
function limb(P, q, shade, lines, o = {}) {
  P.fill(pts(q), { ...SKIN, col: o.col ?? FUR.base, rim: o.rim, rimW: 8, rimDir: o.rimDir });
  const C = { clip: q };
  for (const s of shade) P.fill(s, { ...C, col: o.col === FUR.dark ? FUR.deep : FUR.dark, a1: 0.9 });
  for (const l of lines) P.line(l, [0, 3.6, 3, 0], INK, C);
}
function cuff(P, q) {
  P.fill(q, { col: BLUE.base, ink: INK, inkW: 4.4, tex: 0.3, rim: "#cfe0ff", rimW: 6, rimDir: [-0.2, -1] });
  P.fill(q.map(([x, y], i) => [x + (i < 2 ? 0 : -6), y + (i < 2 ? 0 : -6)]), { clip: q, col: BLUE.dark, a1: 0.5, soft: 8 });
}
function arms(P) {
  // the far arm comes down from his other shoulder and crosses the body, its shadow under it
  P.fill([[880, 690], [806, 726], [724, 706], [640, 654], [560, 576], [600, 560], [700, 600], [830, 640]].map(([x, y]) => [x - 6, y + 14]), { col: "#140e22", a1: 0.55, soft: 9 });
  limb(P, [[790, 446], [852, 446], [902, 490], [916, 556], [892, 616], [884, 668], [842, 698], [794, 682], [782, 620], [790, 556], [772, 494]], [[[860, 450], [930, 500], [930, 640], [880, 700], [840, 700], [868, 620], [880, 540]]], [[[812, 470], [850, 520], [846, 590]], [[880, 570], [860, 620], [866, 660]]], { col: FUR.dark, rim: RIM, rimDir: [1, -0.1] });
  limb(P, [[876, 646], [852, 690], [806, 700], [734, 680], [654, 634], [578, 578], [548, 550, 1], [570, 500, 1], [622, 508], [700, 548], [762, 580], [826, 596]], [[[560, 560], [660, 612], [760, 650], [852, 660], [880, 650], [850, 720], [700, 690], [560, 590]]], [[[640, 560], [716, 606], [800, 628]], [[700, 566], [760, 596], [812, 604]]]);
  cuff(P, [[566, 496], [616, 506], [588, 586], [540, 556]]);
  // the near arm
  limb(P, [[466, 444], [402, 436], [344, 458], [308, 506], [304, 558], [274, 604], [256, 668], [270, 718], [314, 730], [350, 706], [364, 652], [400, 600], [438, 562], [476, 488]], [[[466, 480], [420, 540], [370, 610], [352, 700], [320, 730], [380, 720], [480, 560]], [[304, 556], [340, 560], [384, 530], [420, 488], [400, 550], [350, 590], [290, 594]]], [[[392, 462], [352, 500], [344, 556]], [[318, 590], [300, 640], [308, 688]]], { rim: "#cfe0ff", rimDir: [0.8, 0.4] });
  limb(P, [[262, 676], [284, 640], [320, 658], [352, 660], [386, 650, 1], [414, 710, 1], [372, 736], [320, 746], [278, 728]], [[[262, 710], [330, 718], [410, 696], [430, 750], [260, 750]]], [[[300, 686], [340, 694], [384, 682]]]);
  cuff(P, [[374, 648], [410, 636], [442, 692], [406, 712]]);
}
// each hand is one outline, fingers and all, with the clefts between the fingers drawn inside it
const OVER = {
  up: 1,
  shape: [[156, -64], [112, -100], [56, -122], [-2, -130], [-52, -116], [-84, -84], [-92, -40], [-82, -4], [-62, 0], [-54, -14], [-54, -50], [-44, -68, 1], [-52, -24], [-42, 12], [-20, 14], [-10, -2], [-14, -46], [-6, -70, 1], [-12, -26], [0, 10], [22, 10], [32, -6], [26, -48], [32, -70, 1], [30, -32], [42, -6], [60, -8], [68, -24], [64, -62], [86, -52], [98, -18], [82, 14], [58, 28], [62, 44], [86, 40], [118, 8], [160, -12]],
  clefts: [[[-44, -68], [-42, -90], [-30, -104]], [[-6, -70], [-6, -92], [4, -108]], [[32, -70], [34, -92], [46, -104]], [[64, -62], [74, -78], [90, -84]]],
  tips: [[-72, -12], [-30, 2], [10, 0], [48, -18], [70, 33]], shade: [[30, -132], [72, -80], [102, -40], [102, 0], [62, 38], [90, 62], [180, -10], [180, -90]],
};
const UNDER = {
  up: -1,
  shape: [[-70, 66], [-90, 40], [-86, 6], [-70, -8], [-56, 2], [-56, 22], [-68, 40], [-50, 62], [-48, 38], [-36, 14], [-16, 12], [-10, 28], [-16, 54], [-10, 70, 1], [-8, 32], [6, 6], [24, 4], [30, 20], [24, 48], [28, 66, 1], [36, 28], [52, 2], [70, 4], [74, 20], [62, 46], [66, 58, 1], [76, 28], [92, 14], [104, 24], [104, 50], [92, 82], [56, 114], [6, 132], [-42, 128], [-78, 104]],
  clefts: [[[-50, 62], [-44, 82], [-30, 94]], [[-10, 70], [-8, 90], [2, 100]], [[28, 66], [30, 84], [40, 92]], [[66, 58], [62, 74], [68, 84]]],
  tips: [[-72, 6], [-26, 24], [15, 16], [60, 15], [93, 27]], shade: [[-120, 98], [-20, 106], [50, 92], [110, 44], [150, 70], [60, 170], [-120, 170]],
};
function hand(P, H, at) {
  const move = (q) => q.map(([x, y, c]) => [...at(x, y), c]), q = move(H.shape), up = H.up;
  P.fill(q, { ...SKIN, inkW: 5.4, col: FUR.base, rim: "#cfe0ff", rimW: 5, rimDir: [-0.8, 0.5 * up] });
  const C = { clip: q };
  P.fill(move(H.shade), { ...C, col: FUR.dark, a1: 0.85 });
  for (const l of H.clefts) P.line(move(l), [4.6, 3, 0], INK, C);
  H.tips.forEach(([x, y], i) => {
    P.fill(move([[x - 5, y - 2 * up], [x - 1, y - 7 * up], [x + 5, y - 2 * up], [x + 1, y + 11 * up, 1]]), { col: "#1d1824", ink: INK, inkW: 1.6 });
    if (i < 4) P.line(move([[x - 8, y - 36 * up], [x + 1, y - 39 * up], [x + 10, y - 36 * up]]), [0, 2.4, 0], INK, { ...C, a1: 0.8 });
  });
  const [hx, hy] = at(40, up > 0 ? -96 : 84);
  hatch(P, q, hx, hy, 7, 9, -9, 18, { a1: 0.6 });
}
// drawn low, then lifted: everything below the shoulders rises to the ribs
const lift = (x, y) => [x, y - 52 * Math.max(0, Math.min(1, (y - 450) / 130))];
export function gather(P, o = {}) {
  P.with(lift, () => cupped(P, o));
}
function cupped(P, o) {
  const { t = 0 } = o, [x, y] = BALL, at = (dx, dy) => [x + dx, y + dy];
  arms(P);
  P.fill(ring(x, y, 150, 140), { col: [0.2, 0.32, 1], add: 1, soft: 100, a1: 0.4, wob: 0 });
  ball(P, t, x, y);
  // the far hand hooked down over the light, the near one hooked up under it
  hand(P, OVER, (dx, dy) => at(dx + 6, dy - 30));
  hand(P, UNDER, (dx, dy) => at(dx - 4, dy + 30));
  // the light spills over the fingers that hold it
  P.fill(ring(x, y, 74, 62), { col: [0.55, 0.75, 1.5], add: 1, soft: 46, a1: 0.5, wob: 0 });
}
const ring = (x, y, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
export function ball(P, t, x, y) {
  P.fill(ring(x, y, 92, 88), { col: [0.3, 0.45, 1.4], add: 0.7, soft: 34, wob: 0 });
  P.fill(Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * 6.283 + t * 4, r = i % 2 ? 60 : 68 + 18 * hash(i + Math.floor(t * 12)); return [x + r * Math.cos(a), y + r * Math.sin(a), 1]; }), { col: [0.45, 0.62, 1.25], a1: 0.95 });
  P.fill(ring(x, y, 52, 50), { col: [0.75, 0.88, 1.25], wob: 3 });
  P.fill(ring(x - 4, y - 4, 32, 31), { col: [1.7, 1.8, 2], soft: 5 });
  for (let i = 0; i < 14; i++) { const a = i * 0.449 + t * 5, r = 20 + 34 * hash(i); P.line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + (r + 7) * Math.cos(a + 0.5), y + (r + 7) * Math.sin(a + 0.5)], [x + (r + 9) * Math.cos(a + 1.1), y + (r + 9) * Math.sin(a + 1.1)]], [0, 3.6, 0], [1.6, 1.9, 2.3], { wob: 0 }); }
  for (let i = 0; i < 16; i++) { const a = i * 0.393 + 0.2 * hash(i), r = 96 + 46 * hash(i + 3), R = r + 30 + 60 * hash(i + 8); P.line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + R * Math.cos(a), y + R * Math.sin(a)]], [3.4, 0], [0.9, 1.3, 2.2], { add: 0.6, wob: 0 }); }
}

// ---- walking: the trousers, the boots, the arms loose at his sides ---------------------------------------------------------------
export function legs(P) {
  for (const [hip, knee, ankle, k] of [[[728, 890], [782, 1090], [796, 1290], 0.86], [[552, 890], [478, 1112], [486, 1360], 1.14]]) {
    const back = k < 1;
    const q = tube(P, [hip, [mix(hip[0], knee[0], 0.6), mix(hip[1], knee[1], 0.6)], knee, ankle], [176 * k, 188 * k, 156 * k, 112 * k], { col: back ? GI.dark : GI.base, shadow: back ? GI.deep : GI.dark, rim: RIM, rimW: 8, rimDir: [back ? 1 : -1, -0.2] });
    for (const [u, v, a] of [[-60, -90, 30], [-70, -20, 20], [50, -40, -24], [-50, 70, 16], [40, 110, -18]]) P.line([[knee[0] + u * k, knee[1] + v * k], [knee[0] + u * 0.3, knee[1] + (v + a) * k], [knee[0] - u * 0.25, knee[1] + (v + a * 2.2) * k]], [0, 5, 0], INK, { clip: q, a1: 0.9 });
    hatch(P, q, knee[0] + 10, knee[1] - 60, 7, 10, -14, 34, { col: GI.deep, a1: 0.9, w: 2.4 });
    const boot = tube(P, [[ankle[0], ankle[1] - 80], ankle, [ankle[0] + (back ? 4 : -14), ankle[1] + 64]], [118 * k, 92 * k, 126 * k], { col: BLUE.base, shadow: BLUE.dark });
    P.line([[ankle[0] - 56 * k, ankle[1] - 70], [ankle[0], ankle[1] - 44], [ankle[0] + 56 * k, ankle[1] - 70]], [8, 12, 8], "#d8a83a", { clip: boot });
  }
  // the seat of the trousers
  const hips = [[490, 846], [640, 866], [790, 846], [826, 930], [740, 990], [662, 952], [640, 990], [616, 952], [530, 996], [456, 930]];
  P.fill(hips, { col: GI.base, ink: INK, inkW: 4.6, tex: 0.3 });
  P.fill([[660, 860], [830, 860], [830, 990], [700, 980]], { clip: hips, col: GI.dark });
  for (const q of [[[520, 880], [580, 930], [616, 970]], [[756, 884], [708, 930], [664, 964]], [[640, 880], [644, 930], [640, 966]]]) P.line(q, [0, 5, 0], INK, { clip: hips });
  sash(P);
  // the knot and its two tails
  for (const [q, w] of [[[[600, 858], [566, 950], [574, 1040]], [34, 46, 52]], [[[640, 862], [660, 960], [642, 1010]], [34, 42, 46]]]) tube(P, q, w, { col: BLUE.base, shadow: BLUE.dark });
  P.fill(ring(620, 858, 40, 30), { col: BLUE.base, ink: INK, inkW: 4.4, shade: BLUE.dark, shadeW: 14 });
}
// the forearm and the loose hand under it (viewer's left; side 1 mirrors it)
export function forearms(P) {
  for (const side of [-1, 1]) {
    const X = (x) => (side < 0 ? x : 1280 - x), y = side < 0 ? 26 : -36;
    const pts = [[X(318), 770], [X(284), 866 + y * 0.4], [X(270), 972 + y]], w = [104, 100, 56];
    // the hand first, so that the band closes over its wrist
    tube(P, [[X(270), 960 + y], [X(268), 1008 + y], [X(276), 1040 + y]], [54, 74, 64], { col: side < 0 ? FUR.base : FUR.dark });
    for (let i = 3; i >= 0; i--) finger(P, [[X(250 + 17 * i), 1028 + y - 3 * i], [X(248 + 18 * i), 1074 + y - 5 * i], [X(262 + 17 * i), 1096 + y - 8 * i]], [22, 20, 15]);
    finger(P, [[X(294), 994 + y], [X(318), 1030 + y], [X(318), 1062 + y]], [30, 23, 17]);
    const col = side < 0 ? FUR.base : FUR.dark;
    tube(P, [[X(330), 744], ...pts], [70, ...w], { col, col2: col, grad: [X(318), 744, X(300), 850], inkFade: 0.95, rim: side > 0 ? RIM : undefined, rimW: 8, rimDir: [1, 0] });
    P.line([[X(312), 800], [X(292), 848], [X(288), 896]], [0, 3, 0], INK);
    band(P, pts, w, 0.56);
  }
}

// ---- the other man's fist: huge, from the right, passing his cheek. Drawn on the screen's own 1280 x 720 --------------------------
const HIDE = { lit: "#d4535a", base: "#a1303f", dark: "#5c1530", deep: "#2c0a22" };
const BACK = { rim: "#9fc4ff", rimW: 11, rimDir: [0.35, 0.94] };
export function fist(P) {
  P.with((x, y) => [660 + (x - 700) * 0.96, 222 + (y - 262) * 0.96 - (x - 700) * 0.05, 0.96], () => knuckles(P));
}
// skin: the hide it is drawn in; cuff: the band at the wrist; air: the torn air and the smear behind it
export function knuckles(P, { skin = HIDE, cuff = "#1d142c", edge = "#ffb0a0", air = true } = {}) {
  const o = { ink: INK, inkW: 6.5, inkV: 0.6, tex: 0.3 };
  // the air it tore, behind it
  if (air) for (let i = 0; i < 18; i++) { const y = 96 + 21 * i + 12 * hash(i), x = 930 + 160 * hash(i + 4); P.line([[x, y], [x + 200, y - 8], [x + 520, y - 20]], [0, 4 + 9 * hash(i + 2), 0], i % 3 ? "#b9d4ff" : "#ff7a70", { a1: 0.7, wob: 0 }); }
  // forearm, thickening toward us as it leaves the frame, and its black band
  const fore = [[930, 196], [1060, 186], [1400, 70], [1420, 490], [1060, 336], [930, 330]];
  P.fill(fore, { ...o, ...BACK, col: skin.base });
  P.fill([[930, 280], [1080, 274], [1360, 360], [1360, 480], [930, 400]], { clip: fore, col: skin.dark });
  const band = [[972, 188], [1030, 184, 1], [1064, 250], [1038, 340, 1], [978, 334], [1000, 262]];
  P.fill(band, { ...o, col: cuff, rim: "#9fc4ff", rimW: 6, rimDir: [0.4, 0.9] });
  P.line([[1008, 190], [1038, 256], [1012, 334]], [3, 7, 3], skin.lit, { clip: band });
  // the back of the hand
  const palm = [[782, 176], [850, 150], [944, 166], [990, 204], [996, 288], [968, 340], [880, 358], [800, 344]];
  P.fill(palm, { ...o, ...BACK, col: skin.base });
  P.fill([[780, 290], [880, 276], [1000, 246], [1000, 370], [780, 370]], { clip: palm, col: skin.dark });
  P.fill([[800, 168], [870, 158], [950, 182], [880, 180], [806, 196]], { clip: palm, col: skin.lit });
  // four fingers folded under: each a knuckle plane facing us and the joint turned down under it
  [[146, 62, 26], [202, 64, 4], [262, 62, 0], [318, 50, 18]].forEach(([y, h, dx], i) => {
    const x = 728 + dx, q = [[x + 8, y, 1], [x + 34, y - h * 0.5], [x + 100, y - h * 0.44], [x + 114, y - h * 0.1], [x + 104, y + h * 0.44], [x + 40, y + h * 0.52], [x, y + h * 0.3, 1]];
    P.fill(q, { ...o, col: skin.base, rim: edge, rimW: 8, rimDir: [-0.4, -0.92] });
    const C = { clip: q };
    P.fill([[x - 6, y + h * 0.04], [x + 60, y + h * 0.14], [x + 130, y - h * 0.02], [x + 130, y + h], [x - 6, y + h]], { ...C, col: skin.dark });
    P.fill([[x + 24, y - h * 0.36], [x + 66, y - h * 0.4], [x + 76, y - h * 0.18], [x + 30, y - h * 0.12]], { ...C, col: skin.lit });
    P.line([[x + 36, y - h * 0.46], [x + 26, y - h * 0.04], [x + 40, y + h * 0.46]], [1, 4.6, 1], INK, C);
    if (i < 3) hatch(P, q, x + 62, y + h * 0.1, 4, 9, -8, 16, { a1: 0.75, w: 2.2 });
  });
  // the thumb tucked across under the first two fingers
  const thumb = [[962, 318], [930, 372], [860, 390], [792, 376], [752, 350], [752, 328], [778, 318], [830, 330], [884, 320], [920, 290]];
  P.fill(thumb, { ...o, ...BACK, col: skin.base });
  P.fill([[740, 362], [860, 362], [970, 320], [970, 400], [740, 400]], { clip: thumb, col: skin.dark });
  P.fill([[776, 328], [830, 340], [884, 330], [830, 352], [778, 340]], { clip: thumb, col: skin.lit });
  P.line([[756, 336], [774, 344], [780, 362]], [1, 3.6, 1], INK, { clip: thumb });
  P.line([[858, 332], [868, 350], [860, 378]], [0, 3.4, 0], INK, { clip: thumb });
  // the smear trails off the back edge only
  if (air) for (const [x, y, k] of [[838, 118, 1.4], [900, 132, 0.9], [950, 172, 1.1], [944, 378, 1.3], [1000, 352, 0.8]]) P.line([[x, y], [x + 110, y - 4], [x + 260, y - 10]], [8 * k, 5 * k, 0], skin.lit, { a1: 0.6, wob: 0 });
}

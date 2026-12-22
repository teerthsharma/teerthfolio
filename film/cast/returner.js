// The returner: the pup as an old sorcerer seal who comes back. Swept dark hair silver at the temples, a pointed beard of whiskers,
// tired kind eyes, a midnight blue wrapped robe, and a great crimson cape that moves as if alive. power 0 neat and dim; power 1
// torn, burning, lit from under the ink. Sheet 1280 x 720: a standing figure has its feet at (640, 690), its crown near y 130.
import { mix } from "../painter.js";
import { cape, capeOutline, collar, whirl } from "./returner-cape.js";
import { EYES, headBack, headFront, headSide } from "./returner-head.js";
import { CAPE, FUR, GOLD, HAIR, hash, hind, INK, lerp2, limb, morph, oval, paw3, placed, RIM, ROBE, stackScale, TIME } from "./returner-kit.js";
import { HEADC, K, LEFT, PLATE, pup, pupHead, RIGHT, toFig } from "./returner-pup.js";
import { burst, outBack, ramp, smooth } from "../fx.js";

export { PLATE, K as PLATE_K, whirl };

const SASH = { base: "#c8691f", low: "#7a3512", lit: "#f09a3c" };
const LEATHER = { base: "#48233a", low: "#26121f" };

// ---- the arms: shoulder, then at rest and raised forward: elbow, wrist, the paw's turn (0 = fingers up) and size ----------------
const arm = (S, a, b, bow, m, kind = "open") => ({ S, a, b, bow, m, kind });
const ARMS = {
  front: { R: arm([728, 354], [[800, 414], [842, 462], 2.3, 0.96], [[846, 410], [912, 334], 0.42, 1.36], [14, 10], -1), L: arm([552, 356], [[484, 452], [556, 482], 1.45, 0.98], [[466, 410], [466, 330], -0.35, 1.15], [-22, 16], 1, "sign") },
  back: { R: arm([744, 362], [[810, 430], [826, 502], 2.7, 0.88], [[836, 366], [892, 296], 0.8, 1.02], [20, 10], -1, "open"), L: arm([548, 352], [[508, 436], [512, 500], -2.9, 0.82], [[450, 326], [428, 224], -0.4, 1.02], [-24, 0], 1) },
  side: { R: arm([668, 362], [[674, 448], [728, 488], 2.1, 0.94], [[762, 392], [848, 346], 1.25, 1.06], [0, 24], -1), L: arm([692, 352], [[722, 426], [744, 484], 2.6, 0.84], [[758, 320], [832, 270], 0.9, 0.9], [10, 0], -1) },
  fly: { R: arm([748, 370], [[686, 440], [612, 478], 4.25, 0.9], [[862, 376], [956, 318], 1.2, 1.1], [0, 36], -1), L: arm([702, 356], [[618, 396], [534, 414], -1.9, 0.82], [[772, 294], [866, 232], 0.95, 0.9], [0, -30], 1) },
  kneel: { R: arm([736, 486], [[826, 530], [806, 594], 3.6, 0.96], [[826, 488], [864, 412], 0.45, 1.18], [18, 6], -1), L: arm([582, 494], [[500, 556], [446, 636], 3.7, 1.1], [[478, 500], [462, 418], -0.3, 1.1], [-20, 0], 1) },
};
function joints(view, side, k) {
  const A = ARMS[view][side], u = Math.max(0, Math.min(1, k)), s = Math.sin(Math.PI * u);
  const E = lerp2(A.a[0], A.b[0], u), W = lerp2(A.a[1], A.b[1], u);
  return { S: A.S, E: [E[0] + A.bow[0] * s, E[1] + A.bow[1] * s], W: [W[0] + A.bow[0] * s * 1.4, W[1] + A.bow[1] * s * 1.4], ang: mix(A.a[2], A.b[2], u), size: mix(A.a[3], A.b[3], u), m: A.m, kind: A.kind };
}
// where the raised paw's palm is on the sheet. arm2 = true asks for the other paw
const posed = (view, x, y) => (view === "front" ? contrapposto(x, y) : view === "kneel" ? slump(x, y) : [x, y]);
export function paw(view = "front", k = 1, arm2 = false) {
  const j = joints(view, arm2 ? "L" : "R", k), r = 38 * j.size;
  return posed(view, j.W[0] + Math.sin(j.ang) * r, j.W[1] - Math.cos(j.ang) * r);
}

function drawArm(P, view, side, k, o) {
  const { rim = RIM, power = 0, t = 0 } = o, j = joints(view, side, k), { S, E, W } = j;
  const cuffAt = lerp2(E, W, 0.5);
  // the wide sorcerer's sleeve
  const sleeve = limb([S, lerp2(S, E, 0.55), E, cuffAt], [78, 62, 62, 74]);
  P.fill(sleeve, { col: ROBE.base, col2: ROBE.low, grad: [S[0], S[1], W[0], W[1] + 50], hard: 0.6, jag: 10, ink: INK, inkW: 4, rim, rimW: 8, rimDir: [0.7, -0.7] });
  const on = { clip: sleeve };
  P.line([S, lerp2(S, E, 0.6), E], [0, 13, 0], ROBE.lit, on);
  P.line([lerp2(S, E, 0.8), lerp2(E, W, 0.04), lerp2(E, W, 0.22)], [0, 5, 0], ROBE.deep, on);
  // the sleeve's mouth, edged
  const dx = W[0] - E[0], dy = W[1] - E[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L], at = (c, a, b) => [c[0] + (dx / L) * a + n[0] * b, c[1] + (dy / L) * a + n[1] * b];
  const mouth = [at(cuffAt, -2, 40), at(cuffAt, 8, 0), at(cuffAt, -2, -40)];
  P.line(mouth, [13, 15, 13], INK, on); P.line(mouth, [8, 10, 8], ROBE.trim, on);
  // the bracer, banded in gold with a green stone
  const br = limb([lerp2(E, W, 0.4), lerp2(E, W, 0.72), lerp2(E, W, 0.98)], [42, 40, 35]);
  P.fill(br, { col: LEATHER.base, col2: LEATHER.low, grad: [at(E, 0, 20)[0], at(E, 0, 20)[1], at(E, 0, -22)[0], at(E, 0, -22)[1]], hard: 0.85, ink: INK, inkW: 3.4, rim, rimW: 5, rimDir: [0.7, -0.7] });
  for (const u of [0.56, 0.9]) { const c = lerp2(E, W, u); P.line([at(c, -1, 25), at(c, 4, 0), at(c, -1, -25)], [6, 7, 6], GOLD.base, { clip: br }); }
  const gem = lerp2(E, W, 0.73);
  P.fill(oval(gem[0], gem[1], 7, 7, 9), { col: "#0d3a2a", ink: GOLD.base, inkW: 3 });
  P.fill(oval(gem[0] - 1.5, gem[1] - 1.5, 3, 3, 7), { col: [0.6, 2.2, 1.3] });
  placed(P, W[0], W[1], j.size, () => paw3(P, { rim, m: j.m, kind: o.hand ?? j.kind }), j.ang);
  if (power > 0.05) { // scars of light along the sleeve
    const seg = (u, b) => at(lerp2(S, cuffAt, u), 0, b);
    for (const [a, b, c, d] of [[0.14, 14, 0.42, -6], [0.36, -18, 0.66, 4], [0.6, 16, 0.88, -2]]) {
      const q = [seg(a, b), seg(mix(a, c, 0.4), d), seg(mix(a, c, 0.6), b * 0.4), seg(c, d * 1.6)].map(([x, y]) => [x, y, 1]);
      P.line(q, [0, 12 * power, 9 * power, 0], [0.9, 0.5, 0.05], { add: 1, soft: 7, a1: 0.6 * power, clip: sleeve });
      P.line(q, [0, 4.4 * power, 3 * power, 0], [2.6, 1.7, 0.6], { clip: sleeve, a1: 0.75 + 0.25 * Math.sin(t * 7 + a * 20) });
    }
  }
}

// the small dark sphere he wears, lit green, three points of light on its ring
function sphere(P, x, y, r, t, power) {
  P.fill(oval(x, y, r * 2.6, r * 2.6, 18), { col: [0.02, 0.3 + 0.3 * power, 0.16 + 0.16 * power], add: 1, soft: r * 2, wob: 0 });
  P.fill(oval(x, y, r * 1.34, r * 1.34, 18), { col: GOLD.base, col2: GOLD.low, grad: [x, y - r, x, y + r], hard: 0.8, ink: INK, inkW: 3 });
  P.fill(oval(x, y, r, r, 18), { col: "#0a1a24", col2: "#0f5f46", grad: [x - r * 0.2, y - r * 0.1, x + r * 0.5, y + r * 0.9], hard: 0.6, ink: INK, inkW: 2 });
  const ring = (a0, a1) => Array.from({ length: 9 }, (_, i) => { const a = mix(a0, a1, i / 8); return [x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 0.36 - Math.cos(a) * r * 0.22]; });
  P.line(ring(-0.2, 3.34), [1, 3, 1], [0.7, 2.4, 1.5]);
  for (let i = 0; i < 3; i++) { const a = t * 1.3 + i * 2.1, px = x + Math.cos(a) * r * 1.05, py = y + Math.sin(a) * r * 0.36 - Math.cos(a) * r * 0.22; P.fill(oval(px, py, 3.2, 3.2, 7), { col: [1.6, 2.6, 2], wob: 0 }); }
  P.fill(oval(x - r * 0.4, y - r * 0.45, r * 0.26, r * 0.2, 8), { col: [1.6, 2.2, 2.1], wob: 0 });
}

const robeFill = (P, q, o, more = {}) => P.fill(q, { col: ROBE.base, col2: ROBE.low, grad: [640, 360, 660, 650], hard: 0.5, jag: 18, ink: INK, inkW: 4.4, rim: o.rim ?? RIM, rimW: 9, rimDir: [0.9, -0.35], tex: 0.22, ...more });
function sashBand(P, top, bottom, o) {
  const q = [...top.map(([x, y], i) => [x, y, i === 0 || i === top.length - 1 ? 1 : 0]), ...[...bottom].reverse().map(([x, y], i) => [x, y, i === 0 || i === bottom.length - 1 ? 1 : 0])];
  P.fill(q, { col: SASH.base, col2: SASH.low, grad: [top[0][0], top[0][1], bottom[bottom.length - 1][0], bottom[bottom.length - 1][1]], hard: 0.6, jag: 10, ink: INK, inkW: 3.6, rim: o.rim ?? RIM, rimW: 5, rimDir: [0.9, -0.3] });
  const mid = top.map((p, i) => lerp2(p, bottom[i], 0.5));
  P.line(mid.map(([x, y]) => [x, y - 10]), [3, 5, 3], SASH.lit, { clip: q });
  P.line(mid.map(([x, y]) => [x, y + 3]), [3.6, 5, 3.6], GOLD.base, { clip: q });
  P.line(mid.map(([x, y]) => [x, y + 9]), [2, 4, 2], SASH.low, { clip: q });
  return q;
}
const tail = (P, pts, w, t, i, o) => {
  const q = limb(pts.map(([x, y], k) => [x + 5 * k * Math.sin(t * 3 + i + k), y]), w);
  P.fill(q, { col: SASH.base, col2: SASH.low, grad: [pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1]], hard: 0.5, ink: INK, inkW: 3.4, rim: o.rim ?? RIM, rimW: 4, rimDir: [0.9, -0.3] });
  P.line(pts, [0, 4, 0], GOLD.base, { clip: q });
};

// ---- the views -------------------------------------------------------------------------------------------------------------------
const headAt = (P, x, y, s, ang, draw) => { const c = Math.cos(ang), n = Math.sin(ang); placed(P, x - (640 * c - 250 * n) * s, y - (640 * n + 250 * c) * s, s, draw, ang); };
const headOpts = (o) => ({ t: o.t, eye: o.eye, mouth: o.mouth, power: o.power, rim: o.rim, gold: o.power });

const BODY_FRONT = [[560, 326], [640, 318], [722, 326], [760, 348], [778, 404], [770, 456], [752, 488], [770, 540], [794, 606], [804, 660, 1], [756, 648], [718, 672, 1], [678, 646], [642, 664, 1], [604, 640], [562, 664, 1], [524, 640], [476, 656, 1], [492, 592], [512, 524], [526, 484], [508, 440], [504, 390], [522, 346]];
// weight on one leg: hips thrown to one side, chest and head carried back over it
const contrapposto = (x, y) => { const h = Math.max(0, Math.min(1.1, (690 - y) / 560)); return [x - 34 * Math.sin(Math.PI * Math.min(1, h * 1.35)) + 24 * h * h, y + (x - 640) * 0.07 * Math.sin(Math.PI * Math.min(1, h))]; };
function front(P, o) { P.with(contrapposto, () => frontBody(P, o)); }
function frontBody(P, o) {
  const { t, rim, power } = o;
  if (o.cape !== false) {
    cape(P, "front", o);
    collar(P, "front", o);
  }
  placed(P, 584, 668, 1.05, () => hind(P, { rim, m: 1 }), 0.05);
  placed(P, 708, 670, 1.0, () => hind(P, { rim, m: -1 }), -0.1);
  robeFill(P, BODY_FRONT, o);
  const on = { clip: BODY_FRONT };
  P.fill([[712, 320], [736, 420], [714, 494], [740, 580], [736, 680], [830, 680], [830, 320]], { ...on, col: ROBE.deep, a1: 0.75 });
  for (const [a, b, c] of [[[560, 540], [540, 600], [510, 660]], [[606, 536], [596, 596], [580, 660]], [[660, 538], [668, 600], [690, 656]], [[718, 530], [744, 590], [776, 650]]]) { P.line([a, b, c], [0, 9, 3], ROBE.deep, on); P.line([[a[0] - 13, a[1] + 6], [b[0] - 14, b[1]], [c[0] - 14, c[1] - 6]], [0, 6, 0], ROBE.lit, on); }
  // the under robe in the opening, then one breast wrapped over the other
  P.fill([[594, 318], [640, 328], [690, 318], [676, 384], [656, 446], [636, 446], [612, 384]], { ...on, col: "#2b1446", col2: "#160a2a", grad: [640, 340, 640, 440], ink: INK, inkW: 3 });
  const R = [[724, 326], [690, 316], [668, 366], [640, 414], [620, 446], [656, 466], [690, 400], [716, 354]];
  P.fill(R, { ...on, col: ROBE.base, ink: INK, inkW: 3.6, rim, rimW: 5, rimDir: [-0.9, -0.3] });
  P.line([[690, 320], [668, 366], [640, 414], [622, 446]], [8, 10, 10, 8], ROBE.trim, { clip: R });
  const Lp = [[556, 324], [598, 316], [622, 368], [660, 424], [720, 480], [690, 498], [628, 446], [582, 388]];
  P.fill(Lp, { ...on, col: ROBE.lit, col2: ROBE.base, grad: [576, 330, 690, 490], hard: 0.55, ink: INK, inkW: 3.6, rim, rimW: 6, rimDir: [0.85, -0.45] });
  P.line([[600, 318], [622, 368], [660, 424], [716, 478]], [11, 12, 12, 11], ROBE.trim, { clip: Lp });
  P.line([[604, 318], [627, 366], [665, 421], [720, 473]], [3, 3.4, 3.4, 3], GOLD.base, { clip: Lp });
  P.line([[566, 340], [600, 400], [646, 462]], [0, 5, 0], ROBE.deep, { clip: Lp });
  sashBand(P, [[520, 476], [590, 492], [670, 494], [756, 472]], [[516, 514], [590, 532], [672, 534], [764, 510]], o);
  tail(P, [[560, 512], [538, 582], [516, 640]], [20, 26, 8], t, 1, o);
  tail(P, [[576, 514], [586, 574], [578, 632]], [18, 22, 6], t, 4, o);
  P.fill(oval(568, 512, 22, 19, 12, 0.2), { col: SASH.lit, col2: SASH.base, grad: [560, 500, 576, 526], hard: 0.7, ink: INK, inkW: 3.4 });
  P.line([[554, 506], [568, 514], [582, 506]], [2, 4, 2], SASH.low);
  P.line([[614, 320], [622, 392], [648, 420], [678, 390], [682, 320]], [3, 3.4, 4, 3.4, 3], GOLD.low);
  sphere(P, 648, 428, 17, t, power);
  drawArm(P, "front", "L", o.arm2, o);
  headAt(P, 640, 240, 0.74, 0.11, () => headFront(P, { ...headOpts(o), yaw: -0.14, pitch: 0.03 }));
  drawArm(P, "front", "R", o.arm, o);
}

const BODY_BACK = [[562, 356], [650, 340], [734, 354], [770, 420], [766, 500], [776, 566], [782, 640, 1], [736, 634], [694, 656, 1], [640, 634], [594, 656, 1], [542, 634], [548, 540], [540, 440]];
function back(P, o) {
  const { rim } = o;
  drawArm(P, "back", "L", o.arm2, o);
  placed(P, 566, 674, 1.2, () => hind(P, { rim, m: 1 }), 0.14);
  placed(P, 728, 662, 1.25, () => hind(P, { rim, m: -1 }), -0.26);
  robeFill(P, BODY_BACK, o);
  P.line([[736, 540], [750, 600], [770, 650]], [0, 8, 0], ROBE.deep, { clip: BODY_BACK });
  sashBand(P, [[700, 476], [750, 480], [790, 466]], [[702, 514], [752, 518], [792, 502]], o);
  cape(P, "back", o);
  // a shoulder of cloth where the near arm comes out of the cape, and its clasp
  drawArm(P, "back", "R", o.arm, o);
  const pad = [[690, 340], [740, 322], [780, 344], [794, 390, 1], [760, 392], [730, 402], [712, 372]];
  P.fill(pad, { col: CAPE.base, col2: CAPE.low, grad: [720, 330, 780, 400], hard: 0.6, ink: INK, inkW: 4, rim, rimW: 7, rimDir: [0.8, -0.6] });
  P.line([[786, 388], [762, 388], [728, 398]], [8, 8, 6], GOLD.base, { clip: pad });
  headAt(P, 652, 228, 0.85, -0.18, () => headBack(P, headOpts(o)));
  collar(P, "back", o);
  P.fill(oval(748, 352, 17, 17, 12), { col: GOLD.base, col2: GOLD.low, grad: [742, 340, 756, 366], hard: 0.8, ink: INK, inkW: 3.4 });
  P.fill(oval(744, 348, 6, 5, 8), { col: GOLD.lit, wob: 0 });
}

const BODY_SIDE = [[634, 334], [690, 326], [730, 344], [760, 392], [762, 436], [740, 482], [752, 540], [780, 648, 1], [732, 640], [702, 666, 1], [664, 640], [620, 662, 1], [590, 634], [544, 650, 1], [566, 566], [590, 490], [582, 420], [600, 360]];
function side(P, o) {
  const { t, rim, power } = o;
  drawArm(P, "side", "L", o.arm2, o);
  cape(P, "side", o);
  collar(P, "side", o);
  placed(P, 634, 670, 1.0, () => hind(P, { rim, m: 1 }), 0.1);
  placed(P, 722, 674, 1.05, () => hind(P, { rim, m: -1 }), -0.06);
  robeFill(P, BODY_SIDE, o);
  const on = { clip: BODY_SIDE };
  P.fill([[560, 320], [630, 420], [620, 500], [640, 580], [620, 690], [520, 690], [520, 320]], { ...on, col: ROBE.deep, a1: 0.8 });
  for (const [a, b, c] of [[[660, 540], [646, 600], [620, 660]], [[712, 536], [726, 596], [756, 644]]]) { P.line([a, b, c], [0, 9, 3], ROBE.deep, on); P.line([[a[0] + 13, a[1] + 6], [b[0] + 14, b[1]], [c[0] + 12, c[1] - 6]], [0, 6, 0], ROBE.lit, on); }
  const Lp = [[696, 328], [728, 342], [758, 394], [750, 470], [726, 462], [724, 398]];
  P.fill(Lp, { ...on, col: ROBE.lit, col2: ROBE.base, grad: [706, 340, 750, 460], hard: 0.6, ink: INK, inkW: 3.4 });
  P.line([[700, 332], [726, 396], [728, 462]], [9, 10, 9], ROBE.trim, { clip: Lp });
  sashBand(P, [[580, 474], [660, 490], [752, 466]], [[578, 512], [662, 528], [756, 504]], o);
  tail(P, [[600, 508], [576, 570], [540, 620]], [20, 24, 8], t, 1, o);
  tail(P, [[614, 510], [612, 566], [592, 622]], [16, 20, 6], t, 3, o);
  sphere(P, 744, 420, 14, t, power);
  headAt(P, 682, 240, 0.74, 0.02, () => headSide(P, headOpts(o)));
  drawArm(P, "side", "R", o.arm, o);
}

const BODY_FLY = [[690, 312], [764, 314], [806, 354], [800, 408], [748, 452], [676, 480], [612, 520], [544, 560], [492, 590, 1], [488, 550], [440, 560, 1], [478, 506], [430, 492, 1], [516, 468], [580, 420], [624, 360]];
function fly(P, o) {
  const { t, rim, power } = o;
  drawArm(P, "fly", "L", o.arm2, o);
  cape(P, "fly", o);
  collar(P, "fly", o);
  placed(P, 476, 566, 1.05, () => hind(P, { rim, m: 1 }), -0.55 + 0.1 * Math.sin(t * 6));
  placed(P, 502, 592, 1.0, () => hind(P, { rim, m: 1 }), -1.0 + 0.1 * Math.sin(t * 6 + 2));
  robeFill(P, BODY_FLY, o, { grad: [760, 320, 480, 580], rimDir: [0.4, -0.9] });
  const on = { clip: BODY_FLY };
  P.fill([[840, 390], [720, 440], [620, 490], [500, 590], [620, 640], [860, 500]], { ...on, col: ROBE.deep, a1: 0.8 });
  for (const q of [[[650, 412], [580, 474], [490, 516]], [[670, 446], [600, 510], [520, 566]]]) { P.line(q, [0, 9, 2], ROBE.deep, on); P.line(q.map(([x, y]) => [x - 6, y - 13]), [0, 6, 0], ROBE.lit, on); }
  const Lp = [[706, 312], [744, 316], [760, 360], [748, 420], [704, 452], [710, 390]];
  P.fill(Lp, { ...on, col: ROBE.lit, col2: ROBE.base, grad: [720, 320, 720, 440], hard: 0.6, ink: INK, inkW: 3.4 });
  P.line([[714, 314], [720, 388], [702, 448]], [9, 10, 9], ROBE.trim, { clip: Lp });
  sashBand(P, [[618, 392], [654, 432], [684, 478]], [[590, 420], [622, 462], [650, 500]], o);
  tail(P, [[620, 470], [540, 480], [446, 470]], [18, 22, 6], t, 1, o);
  tail(P, [[628, 482], [570, 512], [500, 530]], [15, 18, 5], t, 3, o);
  sphere(P, 758, 398, 13, t, power);
  headAt(P, 798, 268, 0.72, -0.12, () => headSide(P, headOpts(o)));
  drawArm(P, "fly", "R", o.arm, o);
}

const BODY_KNEEL = [[578, 468], [654, 440], [732, 458], [776, 494], [788, 546], [776, 590], [806, 634], [846, 672], [866, 702, 1], [780, 694], [722, 680], [690, 704, 1], [604, 698], [520, 706, 1], [528, 650], [526, 592], [524, 540], [542, 498]];
const slump = (x, y) => { const d = Math.max(0, 620 - y); return [x - d * 0.22, y + d * 0.15 - d * (x - 640) * 0.0004]; };
function kneel(P, o) { P.with(slump, () => kneelBody(P, o)); }
function kneelBody(P, o) {
  const { t, rim, power } = o;
  cape(P, "kneel", o);
  collar(P, "kneel", o);
  placed(P, 556, 690, 1.1, () => hind(P, { rim, m: 1 }), 0.02);
  robeFill(P, BODY_KNEEL, o, { grad: [640, 460, 660, 690] });
  const on = { clip: BODY_KNEEL };
  P.fill([[724, 450], [742, 540], [718, 600], [700, 720], [890, 720], [890, 450]], { ...on, col: ROBE.deep, a1: 0.75 });
  P.fill([[610, 456], [652, 468], [708, 456], [690, 530], [666, 566], [630, 520]], { ...on, col: "#2b1446", ink: INK, inkW: 3 });
  const Lp = [[566, 470], [612, 456], [640, 504], [690, 550], [740, 586], [708, 606], [640, 566], [588, 522]];
  P.fill(Lp, { ...on, col: ROBE.lit, col2: ROBE.base, grad: [586, 466, 710, 600], hard: 0.55, ink: INK, inkW: 3.6 });
  P.line([[614, 458], [640, 504], [690, 550], [738, 586]], [10, 12, 12, 10], ROBE.trim, { clip: Lp });
  sashBand(P, [[522, 584], [616, 610], [706, 606], [784, 570]], [[526, 620], [618, 646], [708, 642], [792, 606]], o);
  tail(P, [[604, 632], [578, 668], [536, 704]], [20, 24, 10], t * 0.4, 1, o);
  // the near knee, brought forward, and its foot under it
  const knee = limb([[696, 640], [806, 628], [818, 690]], [88, 90, 52]);
  placed(P, 824, 692, 1.05, () => hind(P, { rim, m: -1 }));
  P.fill(knee, { col: ROBE.base, col2: ROBE.low, grad: [750, 600, 810, 700], hard: 0.55, ink: INK, inkW: 4, rim, rimW: 8, rimDir: [0.85, -0.5] });
  P.line([[720, 616], [794, 600], [832, 648]], [0, 12, 0], ROBE.lit, { clip: knee });
  sphere(P, 662, 556, 15, t, power);
  drawArm(P, "kneel", "L", o.arm2, o);
  // head low and hanging to one side, the eyes heavy
  headAt(P, 640, 398, 0.74, -0.22, () => headFront(P, { ...headOpts(o), hurt: 1, yaw: -0.18, pitch: 0.24 }));
  drawArm(P, "kneel", "R", o.arm, o);
}
const VIEWS = { front, back, side, fly, kneel };

// ---- the flat shape ------------------------------------------------------------------------------------------------------------
// head, hair and body as one outline per view; the cape and the arms are cut out of one another so that nothing doubles
const SHAPE = {
  front: [[414, 150, 1], [534, 214], [546, 160], [578, 122], [640, 104], [704, 114], [752, 96], [800, 128], [776, 150], [768, 196], [872, 142, 1], [818, 282], [744, 340], [770, 360], [778, 410], [752, 488], [794, 606], [806, 690, 1], [736, 700], [640, 668], [560, 700], [506, 690, 1], [524, 640], [492, 592], [526, 484], [504, 390], [532, 340], [468, 282]],
  back: [[492, 236, 1], [520, 190], [530, 140], [580, 108], [660, 100], [730, 124], [756, 166], [800, 188], [820, 236], [800, 268], [752, 290], [762, 330], [776, 420], [766, 500], [792, 656], [780, 696, 1], [690, 700], [560, 700], [520, 640], [540, 440], [520, 322]],
  side: [[506, 214, 1], [560, 236], [566, 170], [604, 128], [672, 110], [730, 128], [756, 160], [766, 196], [804, 228], [802, 270], [760, 290], [766, 350], [762, 436], [752, 540], [780, 648], [772, 696, 1], [660, 694], [580, 690, 1], [590, 634], [566, 566], [590, 490], [582, 420], [600, 340]],
  fly: [[618, 190, 1], [700, 234], [714, 180], [774, 150], [846, 160], [904, 214], [920, 278], [900, 322], [848, 340], [806, 354], [800, 408], [748, 452], [612, 520], [500, 610, 1], [430, 560], [430, 492, 1], [580, 420], [650, 316]],
  kneel: [[424, 268, 1], [520, 340], [548, 300], [598, 268], [668, 262], [732, 284], [766, 334], [878, 270, 1], [818, 396], [770, 480], [788, 546], [776, 590], [860, 690], [872, 706, 1], [700, 716], [524, 712, 1], [526, 592], [524, 540], [542, 498], [474, 390]],
};
const shape = (P, view, o, style) => P.with((x, y) => posed(view, x, y), () => flat(P, view, o, style));
function flat(P, view, o, style) {
  const q = SHAPE[view], c = capeOutline(view, o).q;
  P.fill(c, style);
  P.fill(q, { ...style, cut: c });
  for (const [side, k] of [["L", o.arm2 ?? 0], ["R", o.arm ?? 0]]) {
    const j = joints(view, side, k), r = 34 * j.size, tip = [j.W[0] + Math.sin(j.ang) * r * 1.5, j.W[1] - Math.cos(j.ang) * r * 1.5];
    P.fill(limb([j.S, j.E, lerp2(j.E, j.W, 0.5), j.W, lerp2(j.W, tip, 0.55), tip], [76, 62, 72, 38, 66 * j.size, 52 * j.size]), { ...style, cut: q });
  }
}
// the same outline as one flat glowing shape, for echoes and impact frames
export function silhouette(P, o = {}) {
  const { view = "front", col = TIME, a1 = 1, t = 0, arm = 0, arm2 = 0, power = 0, glow = 0.5 } = o, k = stackScale(P), step = Math.min(14, 5 / Math.max(0.2, k));
  const state = { t, arm, arm2, power, wind: o.wind };
  if (glow > 0) shape(P, view, state, { col, add: 1, soft: 26 * k, a1: 0.5 * glow * a1, step, wob: 0 });
  shape(P, view, state, { col, a1, step, wob: 0 });
}

// ---- struck down: he breaks like glass, and the winding back of time puts him together again ------------------------------------------
// the cells he breaks into: a ring of wedges round the chest and a few at its heart, in figure space, corners jittered
const HEART = [650, 400];
const CELLS = (() => {
  const OUT = 9, IN = 4, pt = (a, r) => [HEART[0] + Math.cos(a) * r, HEART[1] + Math.sin(a) * r * 1.05, 1], cells = [];
  const A = Array.from({ length: OUT }, (_, i) => ((i + 0.6 * (hash(i + 5) - 0.5)) / OUT) * 6.283), R = Array.from({ length: OUT }, (_, i) => 92 + 62 * hash(i + 19));
  for (let i = 0; i < OUT; i++) { const j = (i + 1) % OUT, b = A[j] + (j ? 0 : 6.283); cells.push({ q: [pt(A[i], R[i]), pt(A[i], 640), pt((A[i] + b) / 2, 680), pt(b, 640), pt(b, R[j])], a: (A[i] + b) / 2, out: 1 }); }
  for (let i = 0; i < IN; i++) { const a = (i / IN) * OUT, k = [0, 1, 2].map((n) => Math.round(a) + n), last = i === IN - 1 ? OUT : Math.round(((i + 1) / IN) * OUT), rim = []; for (let n = k[0]; n <= last; n++) rim.push(pt(A[n % OUT] + (n >= OUT ? 6.283 : 0), R[n % OUT])); cells.push({ q: [[...HEART, 1], ...rim], a: A[k[0] % OUT] + 0.8, out: 0 }); }
  return cells;
})();
// e: 0 whole, cracked through with light .. 1 flown apart. away: the direction (radians) the blow throws the pieces
export function shards(P, o = {}) {
  const { view = "back", t = 0, e = 0, away = 3.6, arm = 0.5, arm2 = 0.5, power = 0, hot = [2.6, 1.7, 0.7], rim = "#ffb04a" } = o, k = stackScale(P);
  P.with((x, y) => posed(view, x, y), () => {
    const step = Math.min(26, 9 / Math.max(0.2, k)), state = { t, arm, arm2, power }, c = capeOutline(view, state).q, q = SHAPE[view];
    const sleeves = [["L", arm2], ["R", arm]].map(([side, u]) => { const j = joints(view, side, u), r = 34 * j.size, tip = [j.W[0] + Math.sin(j.ang) * r * 1.5, j.W[1] - Math.cos(j.ang) * r * 1.5]; return limb([j.S, j.E, lerp2(j.E, j.W, 0.5), j.W, lerp2(j.W, tip, 0.55), tip], [76, 62, 72, 38, 66 * j.size, 52 * j.size]); });
    const lit = { ink: INK, inkW: 5, rim, rimW: 13, rimDir: [0.8, -0.5], step, wob: 0 };
    CELLS.forEach(({ q: cell, a, out }, i) => {
      const go = e * (120 + 330 * hash(i + 31)) * (out ? 1 : 0.62), d = a + (away - a > 3.14 ? 6.283 : a - away > 3.14 ? -6.283 : 0), dir = mix(d, away, 0.38), ang = e * (hash(i + 37) - 0.5) * 3.4, s = 1 - 0.42 * e * hash(i + 43);
      const m = cell.reduce((v, p) => [v[0] + p[0] / cell.length, v[1] + p[1] / cell.length], [0, 0]), C = Math.cos(ang) * s, S = Math.sin(ang) * s, mid = out ? lerp2(HEART, m, 0.45) : m;
      P.with((x, y) => { const u = x - mid[0], v = y - mid[1]; return [mid[0] + Math.cos(dir) * go + u * C - v * S, mid[1] + Math.sin(dir) * go * 0.85 + 210 * e * e + u * S + v * C, s]; }, () => {
        const on = { ...lit, clip: cell };
        P.fill(sleeves[0], { ...on, col: ROBE.base, col2: ROBE.low, grad: [540, 300, 520, 480], hard: 0.6 });
        P.fill(q, { ...on, col: HAIR.base, col2: ROBE.base, grad: [640, 322, 640, 330], hard: 1 });
        P.fill(c, { ...on, col: CAPE.base, col2: CAPE.low, grad: [720, 340, 420, 720], hard: 0.6 });
        P.fill(sleeves[1], { ...on, col: ROBE.lit, col2: ROBE.base, grad: [760, 360, 830, 480], hard: 0.6 });
        const edge = [...cell, cell[0]];
        for (const body of [c, q]) { // the broken edge burns
          P.line(edge, [20, 20], hot, { add: 1, soft: 14, a1: 0.22, clip: body, step: 60, wob: 0 });
          P.line(edge, [6, 6], hot, { clip: body, step: 60, wob: 0 });
        }
      });
    });
  });
}

function sparks(P, t, power, back) {
  const n = Math.round(46 * power);
  for (let i = back ? 0 : 1; i < n; i += 2) {
    const h = hash(i + 3), u = (t * (0.3 + 0.35 * h) + hash(i + 11)) % 1, x = 420 + 460 * hash(i + 23) + 26 * Math.sin(t * 2 + i), y = 710 - 560 * u * (0.6 + 0.4 * hash(i + 31)), r = (3 + 7 * h) * (1 - u * 0.7);
    P.fill(oval(x, y, r * 2.6, r * 3, 8), { col: [0.5, 0.18, 0.01], add: 1, soft: r * 2, a1: 1 - u, wob: 0 });
    P.fill([[x, y - r * 2.2, 1], [x + r * 0.7, y, 1], [x, y + r, 1], [x - r * 0.7, y, 1]], { col: [2.6, 1.3, 0.3], a1: 1 - u * u, wob: 0 });
  }
}

// the whole seal. view: "front" | "back" (three quarters from behind, facing right and up) | "side" (facing right) | "fly" | "kneel"
export function figure(P, o = {}) {
  const s = { view: "front", t: 0, power: 0, arm: 0, arm2: 0, mouth: 0, eye: 1, glow: 0, rim: RIM, ...o };
  s.wind = o.wind ?? 1 + 0.6 * s.power;
  const k = stackScale(P);
  // gold light under the ink, and the aura when asked: the flat shape, soft, behind him
  if (s.power > 0.05) shape(P, s.view, s, { col: [1.3, 0.56, 0.06], add: 1, soft: 20 * k, a1: 0.4 * s.power, wob: 3 });
  if (s.glow > 0) shape(P, s.view, s, { col: s.power > 0.5 ? [1.5, 0.9, 0.3] : [0.2, 1.3, 0.75], add: 1, soft: 60 * k, a1: 0.5 * s.glow, wob: 0 });
  if (s.power > 0.05) sparks(P, s.t, s.power, true);
  VIEWS[s.view](P, s);
  if (s.power > 0.05) sparks(P, s.t, s.power, false);
}

// ---- the extreme close-up: the eyes open, green rings turning in them, a small smile ---------------------------------------------
const CS = 2.95, CY = 322; // the eye line on the sheet
export function closeup(P, o = {}) {
  const { t = 0, eye = 1, power = 1, smile = 0.6, rim = RIM } = o, S = o.zoom ? CS * o.zoom : CS;
  // the collar stands up behind the jaw, the cape's shoulders fill the foot of the frame
  const wing = (m) => (pts) => pts.map(([x, y, c]) => [640 + m * (x - 640), y, c]);
  for (const m of [1, -1]) {
    const f = wing(m), q = f([[470, 780, 1], [300, 640], [176, 470], [60, 196, 1], [236, 300], [352, 430], [440, 560], [520, 700], [560, 780, 1]]);
    P.fill(q, { col: CAPE.low, col2: CAPE.deep, grad: [640 - m * 200, 700, 640 - m * 560, 240], hard: 0.45, ink: INK, inkW: 8, rim: m > 0 ? rim : "#ff6a50", rimW: 18, rimDir: [-m * 0.8, -0.6], tex: 0.2 });
    const edge = q.slice(0, -1);
    P.line(edge, [36, 36], INK, { clip: q }); P.line(edge, [28, 28], GOLD.low, { clip: q }); P.line(edge, [16, 16], GOLD.base, { clip: q });
    P.line(edge.map(([x, y, c]) => [x + m, y - 3, c]), [5, 5], GOLD.lit, { clip: q });
    P.line(f([[96, 236], [300, 500], [470, 760]]), [0, 34, 0], CAPE.base, { clip: q });
    if (power > 0.05) P.line(edge, [0, 60 * power, 0], [1.4, 0.45, 0.05], { add: 1, soft: 40, a1: 0.5 * power });
  }
  placed(P, 640 - 640 * S, CY - 209 * S, S, () => headFront(P, { t, eye, power, smile, rim, mouth: 0, wind: 0.5, gold: power * 0.7, detail: true }));
  // what only shows this near: the rings in the eyes, the light they carry, fine fur
  const sx = (x) => 640 + (x - 640) * S, sy = (y) => CY + (y - 209) * S;
  for (const [i, [ex, ey]] of EYES.entries()) {
    const m = i ? -1 : 1, x = sx(ex + m), y = sy(ey + 0.5), R = 15 * S;
    if (eye > 0.5 && power > 0.3) {
      const clip = [[-30, 4, 1], [-21, -11], [-3, -16.5], [15, -13], [28, 0, 1], [18, 11], [1, 15], [-18, 12]].map(([dx, dy, c]) => [sx(ex + dx * m), sy(ey + dy), c]);
      const on = { clip, wob: 0 }, spin = t * 1.4 * (i ? -1 : 1);
      const arc = (r, a0, a1) => Array.from({ length: 11 }, (_, k) => { const a = mix(a0, a1, k / 10); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 1.07]; });
      for (let k = 0; k < 3; k++) {
        P.line(arc(R * 0.86, spin + k * 2.094, spin + k * 2.094 + 1.7), [0, R * 0.12, R * 0.12, 0], [0.4, 2.2, 1.25], on);
        P.line(arc(R * 0.56, -spin * 1.7 + k * 2.094, -spin * 1.7 + k * 2.094 + 1.3), [0, R * 0.08, R * 0.08, 0], [1.2, 2.5, 1.8], on);
      }
      P.line([...arc(R * 0.99, spin, spin + 3.14), ...arc(R * 0.99, spin + 3.14, spin + 6.28)], Array(22).fill(R * 0.05), [0.3, 1.6, 0.9], on);
      for (let k = 0; k < 24; k++) { const a = spin * 0.5 + (k / 24) * 6.283, r0 = R * 0.72, r1 = R * (k % 3 ? 0.79 : 0.83); P.line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 1.07], [x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 1.07]], [2.2, 2.2], [0.5, 2.0, 1.2], on); }
    }
    if (eye > 0.5) {
      const on = { clip: [[-30, 4, 1], [-21, -11], [-3, -16.5], [15, -13], [28, 0, 1], [18, 11], [1, 15], [-18, 12]].map(([dx, dy, c]) => [sx(ex + dx * m), sy(ey + dy), c]), wob: 0 };
      P.fill(oval(x - R * 0.4, y - R * 0.36, R * 0.24, R * 0.2, 10), { ...on, col: [2.6, 2.5, 2.7] });
      P.fill(oval(x + R * 0.42, y + R * 0.24, R * 0.09, R * 0.09, 8), { ...on, col: [2.2, 1.8, 2.8] });
    }
    if (power > 0.05) {
      P.fill(oval(x, y, R * 2.4, R * 1.2, 16), { col: [0.005, 0.13 * power, 0.07 * power], add: 1, soft: R * 1.6, wob: 0 });
    }
  }
  for (let i = 0; i < 90; i++) {
    const m = i % 2 ? 1 : -1, x = sx(640 + m * (58 + 66 * hash(i))), y = sy(236 + 110 * hash(i + 40)), L = 10 + 14 * hash(i + 7);
    P.line([[x, y], [x + m * L * 0.5, y + L * 0.5], [x + m * L * 0.75, y + L * 1.2]], [0, 2.6, 0], i % 4 ? FUR.dark : FUR.pale, { a1: 0.7 });
  }
}

// ---- the turn, pup to sorcerer and back, standing where the figure stands --------------------------------------------------------
// three turns of blue cloth winding up round him: the far half is drawn before the body, the near half after
function ribbons(P, t, top, k, front) {
  if (k <= 0) return;
  for (let n = 0; n < 3; n++) {
    let run = [];
    const flush = () => {
      if (run.length > 2) {
        P.line(run, [0, 40 * k, 34 * k, 0], INK);
        P.line(run, [0, 32 * k, 26 * k, 0], n === 2 ? CAPE.base : front ? ROBE.lit : ROBE.base);
        P.line(run.map(([x, y]) => [x, y - 6 * k]), [0, 5 * k, 4 * k, 0], GOLD.base);
      }
      run = [];
    };
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, a = u * 9 + t * 5 + n * 2.094, y = mix(700, top, u) - n * 16, R = 190 - 70 * u + 24 * Math.sin(u * 7 + n);
      if (Math.sin(a) > 0 === front) run.push([640 + Math.cos(a) * R, y + Math.sin(a) * 34]); else flush();
    }
    flush();
  }
}
const PUPBODY = BODY_FRONT.map((_, i) => { const a = -2.2 + (i / BODY_FRONT.length) * 6.283; return [mix(665, 640, 0.3) + Math.cos(a) * 140, 570 + Math.sin(a) * 100]; });
// u = 0 the pup (as the plate shows it, K times as big), 1 the sorcerer. Run u backwards for the return.
export function change(P, o = {}) {
  const { u = 1, t = 0, rim = RIM } = o;
  if (u <= 0.002) return pup(P, { t });
  if (u >= 0.999) return figure(P, { ...o, view: "front" });
  const grow = smooth(0.1, 0.56, u), wrap = ramp(0.22, 0.6, u), come = ramp(0.56, 0.86, u), clap = ramp(0.86, 1, u), done = u >= 0.52;
  // the green ring of time's light round him while he turns
  P.fill(oval(640, 500, 250, 270, 24), { col: [0.03, 0.55, 0.3], add: 1, soft: 150, a1: Math.sin(Math.PI * Math.min(1, u * 1.04)), wob: 0 });
  // the cape flies in from above and behind, billows past its place and claps on
  if (come > 0) {
    const e = outBack(come), dx = -760 * (1 - e), dy = -330 * (1 - e) + 90 * Math.sin(Math.PI * come), ang = -0.8 * (1 - e), s = mix(0.55, 1, e);
    const fly = (x, y) => { const c = Math.cos(ang), n = Math.sin(ang), px = (x - 640) * s, py = (y - 340) * s; return [640 + px * c - py * n + dx, 340 + px * n + py * c + dy]; };
    P.with(contrapposto, () => P.with(fly, () => { cape(P, "front", { t: t + 1.3 * (1 - clap), rim, wind: 1 + 3.2 * (1 - come) + 1.4 * (1 - clap), power: 0 }); collar(P, "front", { t, rim }); }));
  }
  const top = mix(690, 250, wrap);
  ribbons(P, t, top, Math.sin(Math.PI * ramp(0.18, 0.74, u)), false);
  if (!done) {
    const robeCut = [[200, mix(720, 250, wrap), 1], [460, mix(720, 250, wrap) - 26], [640, mix(720, 250, wrap) + 8], [820, mix(720, 250, wrap) - 26], [1080, mix(720, 250, wrap), 1], [1080, 800, 1], [200, 800, 1]];
    const fur = (q) => {
      P.fill(q, { col: "#e6eefb", col2: "#a9bfe6", grad: [640, 420, 680, 660], hard: 0.55, ink: INK, inkW: 4.4 });
      P.fill(q, { col: FUR.fur, col2: FUR.dark, grad: [640, 420, 680, 660], hard: 0.55, a1: grow });
      if (wrap > 0) P.fill(q, { col: ROBE.base, col2: ROBE.low, grad: [640, 360, 660, 650], hard: 0.5, clip: robeCut, ink: INK, inkW: 4.4, rim, rimW: 9 });
    };
    if (grow > 0.2) for (const [x, m] of [[584, 1], [708, -1]]) placed(P, x, 668, outBack(ramp(0.2, 0.8, grow)), () => hind(P, { rim, m }));
    // the flippers lengthen into paws
    for (const [side, root] of [["L", [LEFT[0], LEFT[2]]], ["R", [RIGHT[0], RIGHT[3]]]]) {
      const j = joints("front", side, 0), a = toFig(...root[0]), c = toFig(...root[1]), b = lerp2(a, c, 0.5);
      const S = lerp2(a, j.S, grow), E = lerp2(b, j.E, grow), W = lerp2(c, j.W, grow);
      fur(limb([S, lerp2(S, E, 0.6), E, lerp2(E, W, 0.6), W], [70, mix(56, 66, grow), mix(44, 66, grow), mix(34, 50, grow), mix(14, 40, grow)]));
      if (grow > 0.45) placed(P, W[0], W[1], j.size * smooth(0.45, 1, grow), () => paw3(P, { rim, m: j.m }), j.ang);
    }
    fur(morph(PUPBODY, BODY_FRONT, grow));
    // the head lifts and grows, its eyes squeezed shut
    const from = toFig(...HEADC), c = lerp2(from, [640, 244], grow), s = mix(K, 2.25, grow);
    placed(P, c[0] - HEADC[0] * s, c[1] - HEADC[1] * s, s, () => pupHead(P, { open: 1 - smooth(0.14, 0.3, u) }));
  } else {
    for (const [x, m] of [[584, 1], [708, -1]]) placed(P, x, 668, 1.05, () => hind(P, { rim, m }));
    front(P, { view: "front", t, rim, power: 0, arm: 0.45 * Math.sin(Math.PI * ramp(0.62, 1, u)), arm2: 0.45 * Math.sin(Math.PI * ramp(0.62, 1, u)), mouth: 0, eye: smooth(0.9, 0.97, u), wind: 1, cape: false });
  }
  ribbons(P, t, top, Math.sin(Math.PI * ramp(0.18, 0.74, u)), true);
  // the moment the face changes is under one flash of the ring
  const swap = Math.exp(-(((u - 0.52) / 0.035) ** 2));
  if (swap > 0.05) {
    P.fill(oval(640, 260, 190, 150, 20), { col: [0.6, 2.2, 1.4], add: 1, soft: 70, a1: swap, wob: 0 });
    for (const [r, w] of [[150, 20], [196, 8]]) { const q = oval(640, 260, r * (1.4 - 0.4 * swap), r * 0.36, 30, -0.2); P.line([...q, q[0]], Array(q.length + 1).fill(w * swap), [0.8, 2.6, 1.7], { wob: 0 }); }
  }
  // it claps on: two gold clasps and a ring of sparks off the shoulders
  if (clap > 0) for (const x of [540, 742]) {
    burst(P, (u - 0.86) * 2.6, x, 352, 16, 300, [2.4, 1.4, 0.4], x);
    const k = 1 - clap, R = 40 + 130 * clap, w = 13 * k; // a four-point glint as the clasp shuts
    for (const [dx, dy] of [[1, 0], [0, 1.3], [0.5, 0.5], [0.5, -0.5]]) P.line([[x - dx * R, 352 - dy * R], [x, 352], [x + dx * R, 352 + dy * R]], [0, w * (dx && dy ? 0.5 : 1), 0], [2.8, 2.1, 0.9], { wob: 0 });
  }
}

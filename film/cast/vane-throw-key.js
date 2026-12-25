// The one cut, 9.40 to 12.25: the sheet's own bust with a jointed arm and the sheet's own hand, the wide release on the quay,
// the cloud cut end to end, and the shard coming home. One function (F, t) a shot; each returns the look for F.end.
import { hash, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import * as Out from "./vane-set-3.js";
import { COAT, RED, farSleeve, lapels, nearSleeve } from "./vane-coat.js";
import { cuff, hand, hanging, tucked } from "./vane-hand.js";
import { portrait, stand } from "./vane.js";
import { spire } from "./vane-tower-key.js";
import { headBack } from "./vane-pane-key-2.js";

export const load = (F) => Out.load(F);

const INK = "#060712", SHADE = "#020d14", RIM = "#46e6d8";
const W = 1280, H = 720;
const ring = (x, y, rx, ry = rx, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
// which held drawing of a shot that began at t0, on twos
const nth = (t, t0) => Math.max(0, Math.floor((t - t0) * 12 + 1e-6));
const pick = (list, i) => list[Math.min(list.length - 1, i)];

// ---- the arm and the hand ----------------------------------------------------------------------------------------------------------
// shoulder, elbow, wrist; widths at each. One silhouette, one hard shadow on the side away from the key, folds in the crook
function arm(P, S, E, Wr, [a, b, c], { cuffed = true, col = "#174b55", k = 1 } = {}) {
  const d1 = unit(E[0] - S[0], E[1] - S[1]), d2 = unit(Wr[0] - E[0], Wr[1] - E[1]), n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
  const m = unit(n1[0] + n2[0], n1[1] + n2[1]), bend = d1[0] * d2[1] - d1[1] * d2[0] > 0 ? 1 : -1;
  const on = (p, n, w) => [p[0] + n[0] * w, p[1] + n[1] * w];
  const mid = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  // the elbow: round on the outside, a tight nip in the crook
  const side = (s) => [on(S, n1, (s * a) / 2), on(mid(S, E, 0.55), n1, s * a * 0.45), ...(s === bend ? [on(E, m, s * b * 0.46)] : [on(E, n1, (s * b) / 2), on(E, m, s * b * 0.55), on(E, n2, (s * b) / 2)]), on(mid(E, Wr, 0.6), n2, s * b * 0.44), on(Wr, n2, (s * c) / 2)];
  const q = [...side(1), [...on(Wr, d2, c * 0.12), 1], ...side(-1).reverse(), on(S, d1, -a * 0.36)];
  P.fill(q.map(([x, y, z]) => [x, y, z]), { col, col2: COAT.low, grad: [...on(E, [0.5, -0.87], b * 0.5), ...on(E, [-0.5, 0.87], b * 0.55)], hard: 0.6, ink: INK, inkW: 4.2 * k, inkV: 0.7, tex: 0.28, rim: RIM, rimW: 7 * k, rimDir: [0.45, -0.9], wob: 0.3 });
  // the side turned from the key, and the lit top plane of the other
  const dark = n1[0] * 0.5 - n1[1] * 0.87 < 0 ? 1 : -1;
  P.fill([...side(dark).map(([x, y]) => [x, y, 1]), ...[S, mid(S, E, 0.55), E, mid(E, Wr, 0.6), Wr].map((p, i) => [...on(p, i < 3 ? n1 : n2, dark * [a, a, b, b, c][i] * 0.04), 1]).reverse()], { clip: q, col: SHADE, a1: 0.82 });
  P.line([on(S, n1, -dark * a * 0.3), on(mid(S, E, 0.6), n1, -dark * a * 0.33), on(E, m, -dark * b * 0.3)], [0, 12 * k, 0], COAT.lit, { clip: q, wob: 0 });
  P.line([on(mid(E, Wr, 0.2), n2, -dark * b * 0.3), on(mid(E, Wr, 0.8), n2, -dark * c * 0.3)], [0, 9 * k, 0], COAT.lit, { clip: q, wob: 0 });
  // three wedges of cloth bunched in the crook
  for (const [u, v, len] of [[-0.3, 0.3, 0.7], [0.05, -0.05, 0.95], [0.34, 0.24, 0.6]]) {
    const at = u < 0 ? on(mid(E, S, -u), n1, dark * b * v) : on(mid(E, Wr, u), n2, dark * b * v);
    const tip = on(on(E, m, -dark * b * 0.2), u < 0 ? d1 : d2, u * b * 0.8), from = on(at, m, dark * b * 0.3);
    P.fill(sharp([from, mid(from, tip, len), on(from, u < 0 ? d1 : d2, b * 0.2)]), { clip: q, col: SHADE, a1: 0.9 });
    P.line([from, mid(from, tip, len)], [5.5 * k, 0], INK, { clip: q });
    P.line([on(from, d1, -7 * k), on(mid(from, tip, len * 0.8), d1, -6 * k)], [3.4 * k, 0], COAT.hi, { clip: q, a1: 0.8 });
  }
  if (cuffed) cuff(P, on(Wr, n2, -c * 0.53), on(Wr, n2, c * 0.53), [-d2[0] * c * 0.42, -d2[1] * c * 0.42]);
}

// the sheet's own hand with the shard between two fingers, set with its wrist at w, turned by a, k times the sheet's size.
// shard: px of its own space still to travel into the fingers (3000: the fingers are empty). Its own sleeve is drawn short
export function handAt(P, w, a, k = 1, shard = 0, stub = 0.1) {
  const c0 = Math.cos(0.08), s0 = Math.sin(0.08), c = Math.cos(a), s = Math.sin(a);
  P.with((x, y) => {
    const dx = x - 345, dy = y - 672;
    let u = (dx * c0 + dy * s0) / 2.25, v = (-dx * s0 + dy * c0) / 2.25;
    if (v > 34) { v = 34 + (v - 34) * stub; u = Math.min(62, Math.max(-58, u)); }
    u *= 2.25 * k; v *= 2.25 * k;
    return [w[0] + u * c - v * s, w[1] + u * s + v * c, k];
  }, () => hand(P, RIM, { shard }));
}
// where a point of the hand's own space lands, placed the same way
export const onHand = (w, a, k, u, v) => [w[0] + 2.25 * k * (u * Math.cos(a) - v * Math.sin(a)), w[1] + 2.25 * k * (u * Math.sin(a) + v * Math.cos(a))];
const wristOf = (w, a, k) => onHand(w, a, k, 0, 22);

function sparkle(P, [x, y], r) {
  P.fill(ring(x, y, r * 0.8), { col: [0.25, 0.75, 0.72], add: 1, soft: r, a1: 0.55, wob: 0 });
  P.line([[x - r * 1.6, y], [x, y], [x + r * 1.6, y]], [0, r * 0.2, 0], [2.3, 2.7, 2.6], { wob: 0 });
  P.line([[x, y - r * 1.2], [x, y], [x, y + r * 1.2]], [0, r * 0.2, 0], [2.3, 2.7, 2.6], { wob: 0 });
}

// ---- the night behind him --------------------------------------------------------------------------------------------------------
function moon(P, x, y, r) {
  P.fill(ring(x, y, r * 1.9), { col: [0.14, 0.45, 0.46], add: 1, soft: r * 1.2, a1: 0.55, wob: 0 });
  P.fill(ring(x, y, r, r, 36), { col: "#e6fff6", col2: "#8fccc6", grad: [x - r * 0.3, y - r * 0.3, x + r * 0.7, y + r * 0.8], hard: 0.7, wob: 0 });
  for (const [u, v, k] of [[-0.3, -0.25, 0.2], [0.34, 0.2, 0.28], [-0.14, 0.45, 0.12]]) P.fill(ring(x + u * r, y + v * r, k * r), { col: "#9ed6cf", a1: 0.85, wob: 0 });
}
// near things in shadow at the edges, and the quay lamp: the one warm light
function quayNear(P, side = 1) {
  const X = (x) => (side > 0 ? x : W - x);
  P.fill([[X(1330), 330, 1], [X(1230), 352], [X(1196), 372, 1], [X(1214), 392], [X(1224), 760, 1], [X(1330), 760, 1]], { col: "#02080d", ink: "#000204", inkW: 5 });
  P.line([[X(1230), 353], [X(1198), 373], [X(1215), 393], [X(1224), 720]], [3, 5, 3, 2], "#1f7a78");
  for (let i = 0; i < 9; i++) {
    const y = 420 + i * 40, x = X(1206 - 26 * Math.sin(i * 0.4)), w = i % 2 ? 7 : 19;
    P.line([...ring(x, y, w, 27, 14), [x + w, y]], Array(15).fill(i % 2 ? 11 : 10), "#01060a", { wob: 0 });
  }
}
function lamp(P, x, y, k = 1) {
  P.fill(ring(x, y, 150 * k), { col: [0.55, 0.2, 0.04], add: 1, soft: 110 * k, a1: 0.7, wob: 0 });
  P.line([[x, y + 10 * k], [x, 780]], [13 * k, 18 * k], "#02080d");
  P.fill(sharp([[x - 22 * k, y - 24 * k], [x + 22 * k, y - 24 * k], [x + 15 * k, y + 22 * k], [x - 15 * k, y + 22 * k]]), { col: [2.2, 1.15, 0.35], col2: [1.2, 0.4, 0.1], grad: [x, y - 20 * k, x, y + 20 * k], ink: "#02080d", inkW: 6 * k });
  P.fill(sharp([[x - 30 * k, y - 24 * k], [x, y - 44 * k], [x + 30 * k, y - 24 * k]]), { col: "#02080d" });
  P.line([[x, y - 22 * k], [x, y + 20 * k]], [3.4 * k, 3.4 * k], "#02080d");
}
// tower: [x, y of its foot, size] of the one that stands on the far shore from the first sight of the harbour
export function backdrop(F, t, u, moonAt = [250, 190, 70], tower) {
  Out.harbour(F, t, { view: Out.harbourView(u), open: 0 });
  F.cels((P) => {
    if (moonAt) moon(P, ...moonAt);
    // a low veil over the far shore, so that the city stands back
    P.fill([[-40, 430, 1], [1320, 420, 1], [1320, 545, 1], [-40, 560, 1]], { col: [0.02, 0.11, 0.13], add: 1, soft: 46, a1: 0.8, wob: 0 });
    if (tower) spire(P, ...tower);
  });
}

// ---- him, from the chest up -------------------------------------------------------------------------------------------------------
// lean: the body about its hips. dip: the chin. turn: the screen-left shoulder taken back. sway: hair and collar past their mark
const EDGE = { 1: [[1052, 508], [1150, 497], [1188, 544], [1210, 646], [1232, 764]], [-1]: [[470, 561], [330, 579], [218, 597], [152, 672], [104, 778]] };
function warm(P, side) {
  P.line(EDGE[side], [0, 26, 30, 22, 8], [0.85, 0.3, 0.05], { add: 1, soft: 16, a1: 0.7, wob: 0 });
  P.line(EDGE[side], [0, 7, 9, 7, 3], [1.5, 0.62, 0.14], { wob: 0.3 });
}
function torso(P, o, { lean = 0, dip = 0, turn = 0, rise = 0, dx = 0, sway = 0 } = {}, after) {
  const c = Math.cos(lean), s = Math.sin(lean);
  P.with((x, y) => {
    const low = smooth(470, 620, y), left = smooth(0, 380, 742 - x);
    let X = x + (742 - x) * turn * left * low * 0.55 - (x - 742) * turn * 0.06 * (x > 742 ? low : 0), Y = y - rise * left * low + dip * (1 - smooth(380, 560, y));
    const top = 1 - smooth(60, 300, y);
    X += sway * top; Y -= Math.abs(sway) * 0.3 * top;
    X -= 750; Y -= 900;
    return [750 + dx + X * c - Y * s, 900 + X * s + Y * c];
  }, () => { portrait(P, { hand: false, ...o }); after?.(); });
}
// the far front of the coat closed over his wrist: its piped edge and the collar lie on top of the arm
function front(P, rim) {
  const q = [[744, 650, 1], [800, 690], [806, 750], [786, 800, 1], [1110, 800, 1], [1060, 640], [960, 540, 1], [856, 590]];
  P.fill(q, { col: "#1d5a64", col2: COAT.low, grad: [900, 590, 840, 780], hard: 0.55, ink: INK, inkW: 4.4, tex: 0.3 });
  P.fill(sharp([[900, 620], [1000, 640], [1110, 800], [930, 800]]), { clip: q, col: SHADE, a1: 0.7 });
  P.line([[748, 654], [800, 691], [806, 748], [788, 800]], [3, 14, 13, 12], INK);
  P.line([[748, 653], [799, 690], [805, 747], [787, 800]], [1, 7.4, 7, 6], RED.base);
  P.line([[760, 655], [860, 594], [956, 544]], [0, 3, 0], "#6fd6cc");
  // only the far wing lies over the arm
  const far = (q) => q.reduce((v, p) => v + p[0], 0) / q.length > 764;
  lapels({ light: P.light, with: (f, d) => P.with(f, d), fill: (q, o) => { if (far(q)) P.fill(q, o); }, line: (q, w, c, o) => { if (far(q)) P.line(q, w, c, o); } }, rim);
}
// shoulder, elbow, wrist and the hand's turn: one row a drawing
function reach(P, { S = [300, 650], E, w, a, k = 0.8, shard = 0, spark }) {
  const wr = wristOf(w, a, k);
  arm(P, S, E, [wr[0], wr[1]], [190, 160, 122 * k + 14], { cuffed: false });
  handAt(P, w, a, k, shard);
  if (spark) sparkle(P, onHand(w, a, k, -82, -252), spark);
}

// ---- 9.40: out of the coat --------------------------------------------------------------------------------------------------------
const DRAW = [
  { E: [420, 770], w: [790, 676], a: 1.0, inside: true, lid: 0.82, lean: 0 },
  { E: [230, 872], w: [520, 760], a: -0.1, lid: 0.8, lean: -0.012, spark: 26 },
  { E: [120, 790], w: [318, 590], a: -0.2, lid: 0.72, lean: -0.026, spark: 30, smear: true },
  { E: [150, 812], w: [346, 620], a: -0.1, lid: 0.7, lean: -0.018, spark: 17 },
];
export function drawShot(F, t) {
  const i = nth(t, 9.4), D = pick(DRAW, i), u = ramp(9.4, 9.75, t);
  backdrop(F, t, 0.3 + 0.06 * u, undefined, [150, 500, 0.5]);
  const cam = { x: 640, y: mix(376, 370, u), zoom: mix(0.98, 1.02, u) };
  // still inside: the forearm runs in under the far front of the coat, the hand not yet seen
  const tuck = (P) => () => { arm(P, [300, 630], D.E, D.w, [180, 150, 100], { cuffed: false, col: "#1f606a" }); front(P, RIM); };
  F.cels((P) => torso(P, { t: i / 12, yaw: -0.2, pitch: 0.14, lid: D.lid, brow: 1, smirk: 0.3 }, { lean: D.lean }, () => { if (D.inside) tuck(P)(); warm(P, 1); }), cam);
  if (!D.inside) F.cels((P) => {
    if (D.smear) for (const [o, w] of [[-40, 14], [26, 22], [86, 10]]) P.line([[660, 690 + o * 0.4], [520, 560 + o], [330, 480 + o * 0.6]], [0, w, 0], "#63c8c4", { a1: 0.8, wob: 0 });
    reach(P, D);
  }, cam);
  F.cels((P) => { quayNear(P, 1); lamp(P, 1176, 300, 0.9); });
  return { bloom: 0.55, vig: 0.45 };
}

// the swordsman, still on the quay: the back of his head and one shoulder against the near edge of the frame
function foeNear(P, t) {
  const sway = 6 * Math.sin(t * 2.2);
  const q = [[-60, 560, 1], [60, 600 + sway * 0.4], [200, 636], [300, 690], [330, 790, 1], [-60, 790, 1]];
  P.fill(q, { col: "#14121f", col2: "#05040a", grad: [120, 560, 160, 720], ink: "#02030a", inkW: 7, tex: 0.3, rim: RIM, rimW: 9, rimDir: [0.8, -0.6] });
  P.line([[20, 640], [150, 690], [210, 780]], [0, 8, 6], "#02030a", { clip: q });
  P.line([[52, 612], [190, 648], [286, 700]], [2, 5, 2], "#4a466a");
  P.with((x, y) => [112 + (x - 232) * 1.5 + sway, 520 + (y - 262) * 1.5, 1.4], () => headBack(P, 0.4));
}

// ---- 9.75: the wind-up across the chest; the chin goes down, the eyes close --------------------------------------------------------
const WIND = [
  { S: [300, 660], E: [330, 830], w: [440, 640], a: 0.2, k: 0.8, lid: 0.66, dip: 3, lean: -0.01, turn: 0.04, yaw: -0.2 },
  { S: [318, 648], E: [470, 772], w: [704, 628], a: 0.9, k: 0.76, lid: 0.5, dip: 10, lean: 0.012, turn: 0.1, yaw: -0.12, smear: true },
  { S: [340, 640], E: [590, 728], w: [916, 586], a: 0.84, k: 0.72, lid: 0.3, dip: 20, lean: 0.038, turn: 0.17, yaw: -0.02 },
  { S: [346, 636], E: [620, 714], w: [962, 560], a: 0.74, k: 0.72, lid: 0.02, dip: 27, lean: 0.048, turn: 0.2, yaw: 0.04 },
  { S: [348, 635], E: [630, 710], w: [976, 552], a: 0.7, k: 0.72, lid: 0, dip: 29, lean: 0.052, turn: 0.21, yaw: 0.05 },
  { S: [348, 635], E: [630, 710], w: [978, 551], a: 0.69, k: 0.72, lid: 0, dip: 30, lean: 0.053, turn: 0.21, yaw: 0.05 },
  // the last drawing before the throw: tighter still
  { S: [352, 632], E: [650, 702], w: [1000, 536], a: 0.6, k: 0.72, lid: 0, dip: 34, lean: 0.064, turn: 0.24, yaw: 0.07, spark: 26 },
];
export function windShot(F, t) {
  const i = nth(t, 9.75), D = pick(WIND, i), u = ramp(9.75, 10.333, t);
  backdrop(F, t, 0.42 + 0.05 * u, [210, 180, 70], [132, 486, 0.5]);
  const k = smooth(0, 1, u), cam = { x: mix(668, 690, k), y: mix(382, 370, k), zoom: mix(0.97, 1.07, k), roll: mix(0, 0.035, k) };
  F.cels((P) => torso(P, { t: i / 12, yaw: D.yaw, pitch: mix(0.14, 0.3, ramp(0, 4, i)), lid: D.lid, brow: 3, smirk: 0.2, tight: 0.4 }, D, () => warm(P, -1)), cam);
  F.cels((P) => {
    if (D.smear) for (const [o, w] of [[-46, 12], [12, 22], [76, 9]]) P.line([[330, 600 + o * 0.5], [560, 610 + o], [830, 500 + o * 0.6]], [0, w, 0], "#63c8c4", { a1: 0.8, wob: 0 });
    reach(P, D);
  }, cam);
  F.cels((P) => foeNear(P, t));
  return { bloom: 0.55, vig: 0.5 };
}

// ---- 10.333: the release, wide ----------------------------------------------------------------------------------------------------
// the whole man's own sheet (feet at 670, 796) onto the quay
const FEET = [920, 952], BIG = 1.26;
const HZ = 446, FAR = [128, 372];
const onQuay = (x, y) => [FEET[0] + (x - 670) * BIG, FEET[1] + (y - 796) * BIG, BIG];
const record = (draw) => { const out = []; draw({ light: [0, 0], fill: (p, o = {}) => out.push([p, o.col]), line: (p, w, col) => out.push([p, col]), with: (f, d) => d() }); return out; };
const key = (p, col) => `${p.length}:${p[0][0]},${p[0][1]}:${p[p.length - 1][0]},${p[p.length - 1][1]}:${col}`;
let armless;
// stand() without the arms it came with
function body(P, o) {
  armless ??= new Set(record((Q) => { farSleeve(Q, RIM); nearSleeve(Q, RIM); tucked(Q); hanging(Q); cuff(Q, [482, 500], [520, 506], [3, -20]); cuff(Q, [712, 372], [718, 418], [20, 0]); }).map(([p, col]) => key(p, col)));
  const Q = { light: P.light, with: (f, d) => P.with(f, d), fill: (p, q = {}) => { if (!armless.has(key(p, q.col))) P.fill(p, q); }, line: (p, w, col, q) => { if (!armless.has(key(p, col))) P.line(p, w, col, q); } };
  stand(Q, o);
}
// the coat thrown out behind the turn of his body, its lining to the lens. up: how high the hem has flown
function thrown(P, up, wave) {
  const w = (i) => wave * Math.sin(i * 1.9);
  const tip = [1120, 660 - 330 * up];
  const q = [[760, 420, 1], [880, 450 - 60 * up], [990, 470 - 190 * up + w(1)], [tip[0] + w(2), tip[1], 1], [1040, 600 - 180 * up + w(3)], [1090, 700 - 180 * up, 1], [930, 700 - 90 * up + w(4)], [820, 760, 1], [720, 640]];
  P.fill(q, { col: COAT.base, col2: COAT.low, grad: [850, 450, 960, 720], hard: 0.6, ink: INK, inkW: 6, tex: 0.3, rim: RIM, rimW: 10, rimDir: [0.4, -0.9] });
  const l = [[780, 500, 1], [900, 560 - 80 * up], [1010, 560 - 190 * up + w(1)], [tip[0] - 30, tip[1] + 50, 1], [1030, 610 - 150 * up], [1070, 690 - 180 * up, 1], [930, 690 - 80 * up + w(4)], [824, 748, 1], [760, 620]];
  P.fill(l, { clip: q, col: RED.lit, col2: RED.dark, grad: [1040, 420 - 100 * up, 860, 700], hard: 0.6, ink: INK, inkW: 4 });
  for (const f of [[[790, 520], [900, 640 - 60 * up], [920, 700 - 60 * up]], [[800, 480], [960, 560 - 140 * up], [1050, 670 - 170 * up]]]) {
    P.fill(sharp([f[0], [f[1][0] + 34, f[1][1] - 6], f[2], [f[1][0] - 20, f[1][1] + 22]]), { clip: l, col: "#3a0806", a1: 0.85 });
    P.line(f, [0, 8, 0], INK, { clip: q });
  }
}
// k 0..1: the throwing arm out, up and past; the other drops back
function flung(P, { E, w, a, shard = 3000, E2 = [868, 356], w2 = [884, 452] }) {
  // his other arm, down and back with the turn
  arm(P, [790, 262], E2, w2, [74, 58, 36], { k: 0.8, col: "#1c5661" });
  P.with((x, y) => [w2[0] - (x - 502) * 0.85 - (y - 506) * 0.28, w2[1] + (y - 506) * 0.85 - (x - 502) * 0.28, 0.85], () => hanging(P));
  const wr = wristOf(w, a, 0.235);
  arm(P, [566, 266], E, wr, [82, 66, 40], { cuffed: false, k: 0.85 });
  handAt(P, w, a, 0.235, shard);
}
// the drawings of the throw: coat height, its ripple, the arm
const REL = [
  { up: 0.2, wave: 16, arm: { E: [520, 372], w: [470, 290], a: -1.3, shard: 0 }, lean: 0.07, lid: 0.0, smear: true },
  { up: 0.72, wave: 26, arm: { E: [420, 230], w: [312, 168], a: -1.12 }, lean: -0.075, lid: 0.75 },
  { up: 1.0, wave: -22, arm: { E: [424, 224], w: [306, 156], a: -1.0 }, lean: -0.07, lid: 0.85 },
  { up: 0.86, wave: 14, arm: { E: [432, 232], w: [318, 170], a: -1.04 }, lean: -0.055, lid: 0.82 },
  { up: 0.74, wave: -8, arm: { E: [432, 236], w: [320, 176], a: -1.06 }, lean: -0.05, lid: 0.82 },
];
const FLASH = 10.5, PART = 10.583, STOP = 10.75, SETTLE = 11.25;
// the cut's line across the whole sheet, and a point on it
const CUT = [[-60, 176], [1340, 78]];
const cutY = (x) => mix(CUT[0][1], CUT[1][1], (x - CUT[0][0]) / (CUT[1][0] - CUT[0][0]));

// a billow: one heavy round of cloud, flat below, in two tones with the lighter one on the face turned to the light
function billow(P, x, y, r, seed, col, lit, face, clip) {
  const n = 11, q = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832, b = ((i + 0.5) / n) * 6.2832, k = 0.82 + 0.3 * hash(seed + i * 3), m = k * (1.14 + 0.08 * hash(seed + i));
    const at = (t, v) => [x + r * 1.75 * v * Math.cos(t), y + r * 0.9 * v * Math.sin(t) * (face * Math.sin(t) < 0 ? 0.5 : 1)];
    q.push([...at(a, k), 1], at(b, m));
  }
  P.fill(q, { col: lit, clip, wob: 1.6 });
  P.fill(q.map(([u, v, c]) => [x + (u - x) * 0.97 + r * 0.06, v - face * r * 0.2, c]), { col, clip: q, wob: 1.6 });
}
const across = [-140, 100, 340, 580, 820, 1060, 1300, 1420];
// [x, height from the cut, radius, rank]: a few great masses behind, smaller ones toward the cut
const ranks = (side, seed) => [[184, 5, 124], [112, 6, 96], [52, 8, 66]].flatMap(([h, n, r], j) => Array.from({ length: n }, (_, i) => [-60 + (1400 * (i + 0.1 + 0.9 * hash(seed + i * 9 + j * 31))) / n, side * h * (0.75 + 0.5 * hash(seed + i * 5 + j)), r * (0.55 + 0.8 * hash(seed + i * 7 + j * 11)), j]));
const UPPER = ranks(-1, 3), LOWER = ranks(1, 57);
// apart 0..1: the two halves of the bank draw back from the cut and shear past each other
function clouds(P, apart) {
  const open = (x) => apart * (60 + 15 * Math.sin(x * 0.0043 + 0.9));
  const up = (x, y) => [x - 62 * apart, y - open(x) * 0.8], lo = (x, y) => [x + 52 * apart, y + open(x)];
  const face = across.map((x) => [x, cutY(x)]);
  if (apart > 0.02) {
    // what was behind it: the high sky and the moon
    const gap = [...across.map((x) => [x, cutY(x) - open(x) - 30]), ...across.map((x) => [x, cutY(x) + open(x) + 30]).reverse()];
    P.fill(gap, { col: "#2a8a92", col2: "#0a3148", grad: [430, cutY(430), 1150, 60], hard: 0.15, wob: 0.3 });
    P.fill(ring(400, cutY(400), 250, 130), { clip: gap, col: [0.14, 0.42, 0.42], add: 1, soft: 110, wob: 0 });
    moon(P, 400, cutY(400) + 2, 60 * Math.min(1, apart));
    for (let i = 0; i < 60; i++) { const x = 40 + 1240 * hash(i + 3), y = cutY(x) - open(x) * 0.6 + open(x) * 1.5 * hash(i + 9), r = 0.8 + 1.8 * hash(i); if (Math.abs(x - 400) > 120) P.fill(ring(x, y, r, r, 8), { col: [1.2, 1.7, 1.65], wob: 0 }); }
  }
  for (const [move, list, side] of [[up, UPPER, -1], [lo, LOWER, 1]]) P.with(move, () => {
    // each half ends at the cut in one clean face
    const half = [...face.map(([x, y]) => [x, y, 1]), [1420, side > 0 ? 460 : -220, 1], [-140, side > 0 ? 460 : -220, 1]];
    const body = side < 0 ? half : [...face.map(([x, y]) => [x, y, 1]), ...across.map((x) => [x, cutY(x) + 70, 1]).reverse()];
    P.fill(body, { col: side < 0 ? "#05141f" : "#0b2c39", wob: 1 });
    // the upper bank is lit from under by the city, the lower from above by what is left of the moon
    list.forEach(([x, h, r, j], i) => billow(P, x, cutY(x) + h, r, i * 13 + side, side < 0 ? ["#04111b", "#071c29", "#0a2735"][j] : ["#06202c", "#0a2c39", "#0e3845"][j], side < 0 ? ["#0a2a39", "#0f3948", "#154a58"][j] : ["#0d3643", "#14505b", "#1b626c"][j], 1, side < 0 || j === 2 ? half : undefined));
    // the moon takes the cut face: a bright lip on the lower bank, a dim one under the upper
    if (apart > 0.02) {
      const lip = [...face.map(([x, y]) => [x, y, 1]), ...Array.from({ length: 15 }, (_, i) => { const x = 1420 - i * 111; return [x, cutY(x) + side * (8 + 30 * hash(i + side * 5 + 9))]; })];
      P.fill(lip, { col: side > 0 ? "#3aa0a2" : "#1d6873", clip: half, wob: 2.6 });
      P.line(face, side > 0 ? [2, 7, 5, 2] : [1, 3, 2.4, 1], side > 0 ? [1.4, 2.2, 2.1] : [0.4, 0.9, 0.9], { wob: 2 });
    }
  });
}
// the far water, flat and dark under one hard horizon
function sea(P) {
  P.fill(sharp([[-40, HZ], [1320, HZ], [1320, 760], [-40, 760]]), { col: "#06202a", col2: "#010608", grad: [640, HZ, 640, 660], ink: "#000204", inkW: 3, tex: 0.25 });
  P.line([[-40, HZ], [1320, HZ]], [3, 3], "#7ce0d6", { wob: 0 });
  for (let i = 0; i < 46; i++) { const u = hash(i + 21), y = HZ + 8 + 170 * u * u, x = 40 + 1220 * hash(i * 5 + 2), l = 8 + 56 * u; P.line([[x - l, y], [x, y], [x + l, y]], [0, 1 + 3.4 * u, 0], i % 5 ? "#1d5f66" : "#8fe8de", { wob: 0 }); }
}
// the stone edge he stands on, its lip catching the moon
function quayFloor(P) {
  P.fill([[-40, 652, 1], [620, 612, 1], [1330, 636, 1], [1330, 760, 1], [-40, 760, 1]], { col: "#0b222c", col2: "#01060a", grad: [640, 612, 640, 730], ink: "#000204", inkW: 6, tex: 0.3 });
  P.line([[-40, 652], [620, 612], [1330, 636]], [4, 7, 4], "#55c4bc", { wob: 0 });
  for (const [x, dx] of [[80, -90], [330, -34], [640, 30], [1190, 150]]) P.line([[x, 650 - x * 0.02], [x + dx, 760]], [3, 8], "#01060a");
  P.fill(ring(FEET[0] - 10, 700, 250, 44), { col: "#000306", a1: 0.75, soft: 26 });
}
// the water split along the line of the flight, from the far shore to the quay
function trench(P, k) {
  if (k <= 0) return;
  const V = [FAR[0] + 6, HZ], L = [V[0] + 420 * k + 60, 640], R = [V[0] + 860 * k + 70, 640];
  P.fill([[...V, 1], [...R, 1], [...L, 1]], { col: "#000204", col2: "#0b3640", grad: [V[0], HZ, L[0], 640], wob: 0 });
  for (const [E, s2] of [[L, -1], [R, 1]]) {
    P.line([V, [(V[0] + E[0]) / 2 + 4 * s2, (V[1] + E[1]) / 2], E], [1, 9, 22], [1.2, 2.2, 2.1], { wob: 1.2 });
    for (let i = 0; i < 16; i++) { const u = (i + hash(i + s2 + 3)) / 16, x = mix(V[0], E[0], u) + s2 * 8, y = mix(V[1], E[1], u), h = (14 + 70 * hash(i * 3 + s2 + 5)) * u * k; P.line([[x, y], [x + s2 * h * 0.3, y - h * 0.7], [x + s2 * h * 0.8, y - h]], [7 * u + 1, 3.4 * u, 0], i % 3 ? "#63c8c4" : [1.3, 2.1, 2.0], { wob: 0.5 }); }
  }
}
// the cut itself across the sky: a wedge, heavy at the near edge, closing to a hair over the far shore
function wedgeCut(P, k) {
  const x1 = 1340, y1 = cutY(x1), x0 = -60, y0 = cutY(x0);
  P.fill([[x0, y0, 1], [700, cutY(700) - 13 * k], [x1, y1 - 34 * k, 1], [x1, y1 + 30 * k, 1], [700, cutY(700) + 11 * k]], { col: [2.0, 2.6, 2.55], ink: "#0b6a6c", inkW: 5, wob: 0.4 });
}
// how far along its flight the shard is, a drawing a frame from 10.417: it shrinks as it goes
function flying(P, t) {
  const f = Math.floor((t - 10.4167) * 24 + 1e-6);
  if (f < 0) return;
  const u = [0.3, 0.46, 0.58, 0.68, 0.76, 0.84, 0.9, 0.95, 0.98, 1][Math.min(9, f)], from = [330, 150];
  const at = (v) => [mix(from[0], FAR[0], v) - 50 * Math.sin(v * 3.1416), mix(from[1], FAR[1], v * v)];
  const size = 34 * (1 - u) + 9, head = at(u), tail = at(Math.max(0.14, u - 0.42)), mid = at(Math.max(0.2, u - 0.18));
  if (u < 1) P.line([tail, mid, head], [0, size * 0.55, size * 0.75], [1.2, 2.3, 2.2], { wob: 0 });
  const [x, y] = head, d = [head[0] - mid[0], head[1] - mid[1]], l = Math.hypot(...d) || 1, a = [d[0] / l, d[1] / l];
  P.fill([[x + a[0] * size * 1.5, y + a[1] * size * 1.5, 1], [x - a[1] * size * 0.45, y + a[0] * size * 0.45, 1], [x - a[0] * size, y - a[1] * size, 1], [x + a[1] * size * 0.45, y - a[0] * size * 0.45, 1]], { col: [2.4, 2.8, 2.75], ink: "#0b6a6c", inkW: 3, wob: 0 });
  P.line([[x - size * 1.7, y], [x + size * 1.7, y]], [0, 3, 0], [2, 2.6, 2.5], { wob: 0 });
  P.line([[x, y - size * 1.7], [x, y + size * 1.7]], [0, 3, 0], [2, 2.6, 2.5], { wob: 0 });
}
function wide(F, t) {
  const still = Math.min(t, STOP), i = nth(still, 10.333), D = pick(REL, i);
  const apart = still < PART ? 0 : pick([0.42, 0.86, 1.08, 1], Math.floor((still - PART) * 24 + 1e-6));
  Out.harbour(F, still, { view: Out.harbourView(0.5), open: 0 });
  F.cels((P) => { clouds(P, apart); if (t >= FLASH) wedgeCut(P, still < PART ? 1 : mix(1, 0.34, ramp(PART, STOP, still))); sea(P); trench(P, Math.min(1, apart)); spire(P, FAR[0] - 10, HZ + 8, 0.4); });
  F.cels((P) => {
    quayFloor(P);
    const c = Math.cos(D.lean), s = Math.sin(D.lean);
    P.with((x, y) => { const [X, Y] = onQuay(x, y), dx = X - FEET[0], dy = Y - FEET[1]; return [FEET[0] + dx * c - dy * s, FEET[1] + dx * s + dy * c, BIG * 0.8]; }, () => {
      thrown(P, D.up, D.wave);
      if (apart > 0.5) {
        const lit = { light: P.light, with: (f, d) => P.with(f, d), fill: (q, o = {}) => { if (!(o.clip || o.add || o.soft)) P.fill(q, { col: "#c4fff4", wob: o.wob }); }, line: () => {} };
        P.with((x, y) => [x - 6, y - 4], () => body(lit, { yaw: -0.42, pitch: 0.1, hem: 0.4 + 2.4 * D.up, wind: 0.6 + 2 * D.up, t: i / 12 }));
      }
      body(P, { t: i / 12, yaw: D.smear ? 0.05 : -0.42, pitch: D.smear ? 0.28 : 0.1, lid: D.lid, brow: 4, hem: 0.4 + 2.4 * D.up, wind: 0.6 + 2 * D.up, rimK: 1.4 });
      if (D.smear) {
        // the whole swing in one torn crescent, from across his chest to the sky
        const arc = (r, a) => [640 + r * Math.cos(a), 372 + r * Math.sin(a)], as = Array.from({ length: 13 }, (_, j) => -0.3 - j * 0.19);
        P.fill([...as.map((a) => arc(392, a)), ...as.map((a, j) => arc(392 - 66 * (j / 12) ** 0.6 * (j < 12 ? 1 : 0), a)).reverse()], { col: "#d6fbf5", a1: 0.8, wob: 0.6 });
        for (const r of [300, 346, 420]) P.line(as.slice(3).map((a) => arc(r, a)), as.slice(3).map((_, j) => 9 * (j / 9)), r === 420 ? "#63c8c4" : "#bff6ee", { wob: 0 });
      }
      flung(P, D.arm);
    });
  });
  F.cels((P) => flying(P, still));
  return { bloom: apart > 0 ? 0.75 : 0.55, vig: 0.4 };
}
// the two-tone drawing of the instant: paper, ink, the one white stroke
function impact(F) {
  const PAPER = "#d9f4ee", BLACK = "#02090e";
  F.cels((P) => P.fill(sharp([[-40, -40], [1320, -40], [1320, 760], [-40, 760]]), { col: PAPER, wob: 0 }));
  F.cels((P) => {
    const Q = { light: P.light, with: (f, d) => P.with(f, d), fill: (q, o = {}) => { if (!(o.clip || o.add || o.soft)) P.fill(q, { col: BLACK, ink: o.ink ? BLACK : undefined, inkW: o.inkW, wob: o.wob }); }, line: (q, w, c, o = {}) => { if (!(o.clip || o.add || o.soft)) P.line(q, w, BLACK, { wob: o.wob }); } };
    P.fill(sharp([[-40, -40], [1320, -40], [1320, cutY(1320) - 30], [-40, cutY(-40) - 40]]), { col: BLACK });
    P.fill(sharp([[-40, HZ], [FAR[0], HZ], [-40, 760]]), { col: BLACK });
    P.fill([[-40, 652, 1], [620, 612, 1], [1330, 636, 1], [1330, 760, 1], [-40, 760, 1]], { col: BLACK });
    for (const e of [620, 1100]) P.line([[FAR[0], HZ], [e, 640]], [1, 30], BLACK, { wob: 0 });
    P.line([[-40, HZ], [1320, HZ]], [5, 5], BLACK, { wob: 0 });
    const D = REL[2], c = Math.cos(D.lean), s = Math.sin(D.lean);
    P.with((x, y) => { const [X, Y] = onQuay(x, y), dx = X - FEET[0], dy = Y - FEET[1]; return [FEET[0] + dx * c - dy * s, FEET[1] + dx * s + dy * c, BIG]; }, () => { thrown(Q, D.up, D.wave); body(Q, { yaw: -0.42, rimK: 1.4 }); flung(Q, D.arm); });
    P.fill([[-60, cutY(-60), 1], [860, cutY(860) - 22], [1340, cutY(1340), 1], [860, cutY(860) + 22]], { col: "#ffffff", ink: BLACK, inkW: 9, wob: 0 });
    for (let j = 0; j < 34; j++) { const x = 60 + 1200 * hash(j + 2), l = 40 + 170 * hash(j + 5), s2 = j % 2 ? 1 : -1, y = cutY(x) + s2 * (44 + 40 * hash(j)); P.line([[x, y], [x + l * 0.5, y + s2 * l]], [7, 0], BLACK, { wob: 0 }); }
  });
}
export function releaseShot(F, t) {
  if (t >= FLASH && t < FLASH + 1 / 24 - 1e-6) { impact(F); return { bloom: 0, vig: 0, grain: 0.05, fringe: 0.016 }; }
  const look = wide(F, t);
  return t >= FLASH && t < PART ? { ...look, flash: 0.5 } : look;
}

// ---- 11.25: the settle ------------------------------------------------------------------------------------------------------------
// the eyes open last; hair and collar go past and come back
const REST = [
  { E: [190, 846], w: [356, 640], a: -0.1, sway: -44, wind: 3.2, lid: 0, dip: 30, lean: -0.062 },
  { E: [180, 838], w: [344, 628], a: -0.2, sway: 28, wind: 2, lid: 0.04, dip: 14, lean: 0.004 },
  { E: [178, 842], w: [348, 640], a: -0.12, sway: -11, wind: 0.8, lid: 0.45, dip: 12, lean: -0.028 },
  { E: [178, 842], w: [347, 638], a: -0.13, sway: 0, wind: 0, lid: 0.86, dip: 10, lean: -0.022 },
];
function held(F, t, D, cam, o = {}) {
  F.cels((P) => torso(P, { t: o.t ?? 0, yaw: -0.15, pitch: 0.18, lid: D.lid, brow: 2, smirk: o.smirk ?? 0.35, wind: D.wind ?? 0 }, D, () => warm(P, 1)), cam);
  F.cels((P) => reach(P, { S: [300, 660], E: D.E, w: D.w, a: D.a, k: 0.86, shard: D.shard ?? 3000 }), cam);
}
export function settleShot(F, t) {
  const i = nth(t, SETTLE), D = pick(REST, i), u = ramp(SETTLE, 11.583, t);
  backdrop(F, t, 0.56 + 0.03 * u, [1090, 170, 78], [120, 500, 0.45]);
  held(F, t, D, { x: 610, y: 372, zoom: mix(1.06, 1.1, u), roll: -0.03 }, { t: i / 12 });
  F.cels((P) => { quayNear(P, 1); lamp(P, 1180, 420, 0.75); });
  return { bloom: 0.55, vig: 0.45 };
}

// ---- 11.583: it comes home and stops between his fingers --------------------------------------------------------------------------
const CATCH = 11.875;
const HAND = { w: [347, 660], a: 0.0 };
export function catchShot(F, t) {
  const f = Math.floor((t - 11.583) * 24 + 1e-6), caught = t >= CATCH - 1e-6;
  const g = Math.floor((t - CATCH) * 24 + 1e-6);
  // the hand takes it: two frames of give, then nothing at all moves
  const give = caught ? pick([1, 0.45, 0.1, 0], g) : 0;
  backdrop(F, 11.6, 0.62, [1100, 170, 82], [120, 500, 0.45]);
  const cam = { x: 640, y: 366, zoom: caught ? 1.045 : 1.02 };
  const D = { E: [178, 842], w: [HAND.w[0] + 20 * give, HAND.w[1] + 32 * give], a: HAND.a + 0.09 * give, lid: 0.86, dip: 10 + 6 * give, lean: -0.022 + 0.02 * give, sway: 16 * give, wind: 1.4 * give, shard: caught ? 0 : 3000 };
  const w = D.w, a = D.a, k = 0.86;
  held(F, t, D, cam, { smirk: caught && g > 1 ? 0.75 : 0.35 });
  F.cels((P) => {
    const tip = onHand(w, a, k, -23, -190), end = [(tip[0] - cam.x) * cam.zoom + 640, (tip[1] - cam.y) * cam.zoom + 360];
    if (!caught) {
      const q = [[1330, 430], [1010, -90], [430, -60], end];
      const at = (u) => [0, 1].map((j) => (1 - u) ** 3 * q[0][j] + 3 * (1 - u) ** 2 * u * q[1][j] + 3 * (1 - u) * u * u * q[2][j] + u ** 3 * q[3][j]);
      const u = pick([0.05, 0.17, 0.32, 0.5, 0.68, 0.83, 0.94], f), len = pick([0.3, 0.26, 0.24, 0.22, 0.18, 0.13, 0.08], f);
      const tail = Array.from({ length: 9 }, (_, j) => at(Math.max(0, u - len * (1 - j / 8))));
      P.line(tail, tail.map((_, j) => 22 * (j / 8) ** 1.3), [0.5, 1.6, 1.55], { wob: 0 });
      P.line(tail, tail.map((_, j) => 9 * (j / 8)), [2.2, 2.8, 2.75], { wob: 0 });
      const [x, y] = at(u);
      P.fill(ring(x, y, 34), { col: [0.3, 1.0, 1.0], add: 1, soft: 24, wob: 0 });
      P.fill(ring(x, y, 9, 9, 10), { col: [2.6, 3, 3], wob: 0 });
      P.line([[x - 40, y], [x + 40, y]], [0, 4, 0], [2, 2.6, 2.5], { wob: 0 });
      P.line([[x, y - 40], [x, y + 40]], [0, 4, 0], [2, 2.6, 2.5], { wob: 0 });
    }
    if (caught) {
      const s2 = onHand(w, a, k, -82, -252), sc = [(s2[0] - cam.x) * cam.zoom + 640, (s2[1] - cam.y) * cam.zoom + 360];
      sparkle(P, sc, pick([60, 40, 26], g));
      if (g < 3) for (let j = 0; j < 12; j++) { const an = j * 0.5236 + 0.2, r = 44 + 34 * g; P.line([[end[0] + r * Math.cos(an), end[1] + r * Math.sin(an)], [end[0] + (r + 76 - 20 * g) * Math.cos(an), end[1] + (r + 76 - 20 * g) * Math.sin(an)]], [9 - 2 * g, 0], [1.6, 2.3, 2.2], { wob: 0 }); }
    }
  });
  F.cels((P) => { quayNear(P, 1); lamp(P, 1184, 400, 0.85); });
  return { bloom: 0.6, vig: 0.48 };
}

// the shots this file paints, in order: [start, draw]
export const THROW = [[9.4, drawShot], [9.75, windShot], [10.333, releaseShot], [SETTLE, settleShot], [11.583, catchShot]];

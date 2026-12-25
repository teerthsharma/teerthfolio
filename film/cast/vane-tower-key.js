// The payoff, 12.25 to 13.58, and the seat again, 14.75 to 15.50. A stone tower of nine drawers, each pane lit and numbered. The
// shard strikes the one at its foot: nothing behind it. The two empty ones leave, the tower drops by their height, 144 reads 112.
import { numeral } from "./vane-tower.js";
import { handAt, onHand } from "./vane-throw-key.js";
import * as Out from "./vane-set-3.js";
import * as Hall from "./vane-set.js";
import { dais } from "./vane-hall.js";
import { sit } from "./vane.js";
import { clamp, hash, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const INK = "#01060a", EDGE = "#8ff5ea";
const oval = (x, y, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// ---- the camera: low by the foot, tipped up, the tower turned so that its shadow side shows ----------------------------------------
const HW = 164, HD = 104, FOOT = 126, H = 62, N = 8, FRIEZE = 112, ROOF = 80, TALL = FOOT + N * H + FRIEZE + ROOF, PLINTH = 40;
const YAW = -0.55, CD = 1080, CY = 70, PITCH = 0.2, CX = 668;
const cy_ = Math.cos(YAW), sy_ = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
const raw = (x, y, z) => { const dy = y - CY, dz = z + CD, d = dz * cp + dy * sp; return [x / d, -(dy * cp - dz * sp) / d, d]; };
const turn = (u, v, w) => raw(u * cy_ + w * sy_, v, -u * sy_ + w * cy_);
const LOW = turn(0, -PLINTH, -HD - 40)[1], HIGH = turn(0, TALL, -HD)[1], FL = (704 - 24) / (LOW - HIGH), OY = 704 - FL * LOW;
const proj = (u, v, w) => { const [x, y, d] = turn(u, v, w); return [CX + FL * x, OY + FL * y, FL / d]; };
const pt = (u, v, w, k = 1) => { const [x, y] = proj(u, v, w); return [x, y, k]; };
// the front of a part as a flat drawing: x across, y up is negative
const face = (du = 0) => (x, y) => proj(x + du, -y, -HD);
const wedge = (P, q, col, o = {}) => P.fill(q.map(([x, y]) => [x, y, 1]), { col, wob: 0, ...o });
const AMBER = ["#ffd27a", "#d9771f", "#6a2708"];

// ---- the building ------------------------------------------------------------------------------------------------------------------
// the flank in shadow and, over our heads, the underside of whatever stands proud of the wall below by `over`
function flank(P, v0, h, du, hw, hd, col = "#0d252e", low = "#030b10", over = 0) {
  if (over && v0 > CY + 20) wedge(P, [pt(-hw + du, v0, -hd), pt(hw + du, v0, -hd), pt(hw + du, v0, over - hd), pt(-hw + du, v0, over - hd)], "#02090d", { ink: INK, inkW: 2.4 });
  const q = [pt(-hw + du, v0, -hd), pt(-hw + du, v0 + h, -hd), pt(-hw + du, v0 + h, hd), pt(-hw + du, v0, hd)];
  wedge(P, q, col, { col2: low, grad: [q[0][0], q[0][1], q[3][0], q[3][1]], ink: INK, inkW: 4.4, tex: 0.4 });
  return q;
}
function cornice(P, v, du = 0, out = 16, h = 12) {
  const hw = HW + out, hd = HD + out;
  flank(P, v, h, du, hw, hd, "#1d444e", "#0a1d24", out);
  const f = [pt(-hw + du, v, -hd), pt(-hw + du, v + h, -hd), pt(hw + du, v + h, -hd), pt(hw + du, v, -hd)];
  wedge(P, f, "#5d8b90", { col2: "#234650", grad: [f[2][0], f[2][1], f[0][0], f[0][1]], ink: INK, inkW: 4, tex: 0.35 });
  P.line([f[1], f[2]], [1.6, 3.4], "#c9fbf0", { wob: 0 });
}
// the drawer's face: amber glass in a deep stone reveal, two mullions, a brass pull, its number on an iron plate
const pane = (v0, h) => ({ x0: -HW + 36, x1: HW - 36, y0: -(v0 + h) + 13, y1: -v0 - 11 });
function glazing(P, q, i, clip) {
  const { x0, x1, y0, y1 } = q, on = clip ? { clip } : {};
  wedge(P, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], AMBER[1], { ...on, col2: AMBER[2], grad: [0, y1, 60, y0] });
  wedge(P, [[x0, y0], [x0 + 92, y0], [x0 + 60, y1], [x0, y1]], AMBER[0], { ...on, a1: 0.75 });
  wedge(P, [[x0, y0], [x1, y0], [x1, y0 + 9], [x0, y0 + 12]], "#2a0d02", { ...on, a1: 0.9 });
  for (const x of [x0 + (x1 - x0) * 0.27, x0 + (x1 - x0) * 0.73]) P.line([[x, y0], [x, y1]], [5, 5], "#1a0a04", { ...on, wob: 0 });
  for (let m = 0; m < 3; m++) { const x = x0 + 16 + (x1 - x0 - 90) * hash(i * 7 + m), y = y0 + 14 + (y1 - y0 - 24) * hash(i * 3 + m); P.line([[x, y], [x + 18 + 26 * hash(m + i), y]], [2.6, 2.6], "#fff0bc", { ...on, wob: 0 }); }
}
function drawerFace(P, v0, h, i, { du = 0, hollow = false, glass = true, mote = 0 } = {}) {
  flank(P, v0, h, du, HW, HD);
  for (const w of [-HD * 0.5, HD * 0.3]) wedge(P, [pt(-HW + du, v0 + h * 0.24, w), pt(-HW + du, v0 + h * 0.74, w), pt(-HW + du, v0 + h * 0.8, w + 12), pt(-HW + du, v0 + h * 0.74, w + 24), pt(-HW + du, v0 + h * 0.24, w + 24)], hollow ? "#010608" : "#e8952e", { ink: INK, inkW: 2.6 });
  P.with(face(du), () => {
    const y0 = -(v0 + h), y1 = -v0, stone = [[-HW, y0], [HW, y0], [HW, y1], [-HW, y1]];
    wedge(P, stone, "#2b4f59", { col2: "#122b34", grad: [HW, y0, -HW, y1], ink: INK, inkW: 5, tex: 0.5 });
    for (let c = 1; c < h / 22; c++) { const y = y0 + c * 22; for (const [a, b] of [[-HW + 4, -HW + 34], [HW - 34, HW - 4]]) P.line([[a, y], [b, y]], [2.2, 2.2], "#0a1d24", { wob: 0.3 }); P.line([[c % 2 ? -HW + 17 : HW - 17, y - 22], [c % 2 ? -HW + 17 : HW - 17, y]], [2, 2], "#0a1d24", { wob: 0.3 }); }
    const q = pane(v0, h), { x0, x1 } = q;
    // the reveal: its shadow side and lit sill
    wedge(P, [[x0 - 9, q.y0 - 7], [x1 + 9, q.y0 - 7], [x1 + 9, q.y1 + 6], [x0 - 9, q.y1 + 6]], "#06141a", { ink: INK, inkW: 3 });
    P.line([[x0 - 7, q.y1 + 7], [x1 + 8, q.y1 + 7]], [3.4, 3.4], "#7fb8b8", { wob: 0 });
    if (hollow) {
      wedge(P, [[x0, q.y0], [x1, q.y0], [x1, q.y1], [x0, q.y1]], "#000102");
      const b = [[x0 + 44, q.y0 + 12], [x1 - 30, q.y0 + 12], [x1 - 30, q.y1 - 15], [x0 + 44, q.y1 - 15]];
      wedge(P, b, "#04131a");
      [[x0, q.y0], [x1, q.y0], [x1, q.y1], [x0, q.y1]].forEach((c, k) => P.line([c, b[k]], [2.4, 1], "#24606a", { wob: 0 }));
      P.line([...b, b[0]], [1.6, 1.6], "#1a4852", { wob: 0 });
      for (const s of [-1, 1]) { const o = [s < 0 ? x0 : x1, q.y0], spoke = (a, r) => [o[0] - s * Math.cos(a) * r, o[1] + Math.sin(a) * r], R = s < 0 ? 58 : 40; for (let k = 0; k < 4; k++) P.line([o, spoke(k * 0.5, R)], [1.5, 0.5], "#9cc6c8", { a1: 0.8, wob: 0.2 }); for (const f of [0.45, 0.75]) P.line(Array.from({ length: 7 }, (_, k) => spoke(k * 0.25, R * f * (k % 2 ? 0.86 : 1))), Array(7).fill(1), "#9cc6c8", { a1: 0.65, wob: 0.2 }); }
      P.fill(oval(-20 + mote * 3, -v0 - h * 0.34, 2.6, 2.6, 8), { col: [0.7, 1.1, 1.1], wob: 0 });
    } else if (glass) {
      glazing(P, q, i);
      wedge(P, [[-34, q.y1 - 30], [34, q.y1 - 30], [34, q.y1 - 3], [-34, q.y1 - 3]], "#141f26", { ink: INK, inkW: 2.6 });
      numeral(P, "16", 0, q.y1 - 16.5, 20, "#ffe6b0", 3.6);
    }
    // the moon takes the near corner
    P.line([[HW - 3, y0 + 3], [HW - 3, y1 - 3]], [4, 4], EDGE, { wob: 0 });
  });
}
function crown(P, v0, count, roll = 0) {
  flank(P, v0, FRIEZE, 0, HW, HD);
  P.with(face(), () => {
    const y = -v0, field = [[-HW, y - FRIEZE], [HW, y - FRIEZE], [HW, y], [-HW, y]];
    wedge(P, field, "#33606a", { col2: "#173640", grad: [HW, y - FRIEZE, -HW, y], ink: INK, inkW: 5, tex: 0.5 });
    const tab = [[-132, y - FRIEZE + 10], [132, y - FRIEZE + 10], [132, y - 10], [-132, y - 10]];
    wedge(P, tab, "#0c222b", { col2: "#1b404a", grad: [0, y - FRIEZE, 0, y], ink: INK, inkW: 3, tex: 0.4 });
    P.line([[-132, y - 9], [132, y - 9], [132, y - FRIEZE + 10]], [3, 3.4, 3], "#8fd0c8", { wob: 0 });
    const cy = y - FRIEZE / 2;
    // cut into the stone and lit from inside: shadowed upper lip, warm floor
    const cut = (text, dy, a1) => { numeral(P, text, -4, cy - 4 + dy, 74, "#010507", 18); numeral(P, text, 1, cy + 1 + dy, 74, [1.25 * a1, 1.02 * a1, 0.66 * a1], 11); numeral(P, text, 3, cy + 3.4 + dy, 74, [1.7 * a1, 1.55 * a1, 1.2 * a1], 3.4); };
    cut(count, roll * 30, 1);
    if (roll) for (const [o, w] of [[-44, 120], [-30, 90], [34, 104]]) P.line([[-w, cy + o], [w, cy + o]], [0, 6, 0], "#ffe6b0", { a1: 0.75, clip: tab, wob: 0 });
    P.line([[HW - 3, y - 3], [HW - 3, y - FRIEZE]], [4, 4], EDGE, { wob: 0 });
  });
  const e = v0 + FRIEZE;
  cornice(P, e, 0, 24, 16);
  const tip = [0, e + 16 + ROOF, 0], c = [[-HW - 8, -HD - 8], [HW + 8, -HD - 8], [-HW - 8, HD + 8]].map(([u, w]) => pt(u, e + 16, w));
  wedge(P, [c[0], pt(...tip), c[2]], "#08181f", { ink: INK, inkW: 4 });
  wedge(P, [c[0], pt(...tip), c[1]], "#1c4450", { col2: "#08202a", grad: [c[1][0], c[1][1], c[0][0], c[0][1]], ink: INK, inkW: 4.4, tex: 0.4 });
  P.line([pt(...tip), c[1]], [2, 4.4], EDGE, { wob: 0 });
  for (let k = 1; k < 6; k++) P.line([pt(...tip), pt(-HW + (k * HW) / 3, e + 16, -HD - 8)], [1, 2.4], "#0a232c", { wob: 0 });
  const [tx, ty, tk] = proj(...tip);
  P.fill(oval(tx, ty - 8 * tk, 30 * tk, 30 * tk), { col: [0.8, 0.45, 0.1], add: 1, soft: 24 * tk, a1: 0.8, wob: 0 });
  P.fill(oval(tx, ty - 8 * tk, 7 * tk, 10 * tk, 10), { col: [2.2, 1.4, 0.4], ink: INK, inkW: 2.4, wob: 0 });
}
// the whole stack from storey `from` up, `fall` of height lower
function stack(P, { from = 0, fall = 0, count = "144", roll = 0, sq = 0, foot = {} } = {}) {
  if (from === 0) { drawerFace(P, 0, FOOT, 0, foot); cornice(P, FOOT - 5, 0, 10, 10); }
  const v = (k) => FOOT + (k - 1) * H - fall;
  if (from > 1 && fall < FOOT + H) wedge(P, [pt(-HW, v(from), -HD), pt(HW, v(from), -HD), pt(HW, v(from), HD), pt(-HW, v(from), HD)], "#02090d", { ink: INK, inkW: 3 });
  for (let k = Math.max(1, from); k <= N; k++) {
    drawerFace(P, v(k), H - (k === 2 ? 8 * sq : 0), k);
    cornice(P, v(k) + H - 7, 0, 10, 9);
  }
  crown(P, v(N + 1), count, roll);
}

// ---- the air and the ground ----------------------------------------------------------------------------------------------------------
function moon(P, x, y, r) {
  P.fill(oval(x, y, r * 1.8, r * 1.8, 32), { col: [0.12, 0.42, 0.42], add: 1, soft: r, a1: 0.55, wob: 0 });
  P.fill(oval(x, y, r, r, 40), { col: "#d8faf1", col2: "#6fb4b0", grad: [x + r * 0.5, y - r * 0.6, x - r * 0.6, y + r * 0.7], hard: 0.6, wob: 0 });
  for (const [u, v, k] of [[-0.36, -0.22, 0.2], [0.34, 0.26, 0.27], [-0.12, 0.5, 0.12], [0.52, -0.3, 0.1]]) P.fill(oval(x + u * r, y + v * r, k * r, k * r), { col: "#8cc8c4", a1: 0.7, wob: 0 });
}
// two stone steps under the foot
function plinth(P) {
  for (const [v, h, out] of [[-PLINTH, 20, 66], [-20, 20, 34]]) cornice(P, v, 0, out, h);
}
function pier(P) {
  const fy = -PLINTH, deck = [pt(-700, fy, -300), pt(-560, fy, 330), pt(560, fy, 330), pt(700, fy, -300)];
  P.fill([...deck.slice(0, 3), deck[3], [1340, 760, 1], [-60, 760, 1]], { col: "#031218", col2: "#000305", grad: [CX, deck[1][1], CX, 720], ink: INK, inkW: 4, wob: 0.2 });
  P.line([deck[1], deck[2]], [3, 3], "#2b7c7c", { wob: 0.2 });
  for (let i = -6; i <= 6; i++) P.line([pt(i * 93, fy, 330), pt(i * 117, fy, -300)], [1, 3.4], "#0d333d", { wob: 0.3 });
  P.fill(oval(CX - 10, proj(0, fy, -60)[1] + 2, 330, 30), { col: "#000102", a1: 0.85, soft: 14, wob: 0 });
}
// the whole tower standing far off with 144 on it: its foot at (x, y) of the sheet, s of its payoff size
export function spire(P, x, y, s, count = "144") {
  P.with((px, py) => [x + (px - CX) * s, y + (py - 704) * s, s ** 0.8], () => {
    P.fill(oval(CX, 360, 250, 380), { col: [0.03, 0.17, 0.2], add: 1, soft: 120 * s, a1: 0.9, wob: 0 });
    plinth(P);
    stack(P, { count });
  });
}
// flat dust driven out in a ring along the steps
function ring(P, age, near_) {
  if (age < 0 || age > 0.46) return;
  const e = 1 - (1 - clamp(age / 0.3)) ** 3, fade = 1 - ramp(0.14, 0.46, age), R = 250 + 420 * e, Z = 110 + 150 * e;
  const from = near_ ? Math.PI : 0;
  const at = (a, k, lift = 0) => pt(Math.cos(a) * R * k, lift - PLINTH, Math.sin(a) * Z * k - 40);
  const arc = (k, lift) => Array.from({ length: 25 }, (_, i) => at(from + (i / 24) * Math.PI, k + 0.025 * (hash(i + (near_ ? 40 : 7)) - 0.5), lift));
  const wide = (w) => Array.from({ length: 25 }, (_, i) => w * fade * (0.55 + 0.9 * hash(i * 3 + (near_ ? 5 : 2))) * Math.min(1, Math.min(i, 24 - i) / 3 + 0.2));
  P.line(arc(0.93, 8), wide(40), "#3f7c82", { a1: 0.6 * fade, wob: 2 });
  P.line(arc(1.03, 6), wide(18), "#8fc4c2", { a1: 0.8 * fade, wob: 2 });
  P.line(arc(1.11, 2), wide(4), "#dcf6f1", { wob: 1 });
  for (let i = 0; i < 14; i++) {
    const a = from + ((i + hash(i + 9)) / 14) * Math.PI, [x, y] = at(a, 1.12, 4), [u, v] = at(a, 1.3 + 0.3 * hash(i + 3), 10 + 40 * hash(i + 5) * e);
    P.line([[x, y], [(x + u) / 2, (y + v) / 2 - 6 * fade], [u, v]], [8 * fade, 4 * fade, 0], i % 3 ? "#8fc4c2" : "#dcf6f1", { a1: 0.85 * fade, wob: 1 });
  }
}
// masonry and glass shed from a level
function chips(P, age, v, n, seed, col = "#4a7a80") {
  if (age < 0 || age > 0.5) return;
  for (let i = 0; i < n; i++) {
    const s = hash(i + seed) > 0.5 ? 1 : -1, x0 = proj(s * HW, v, -HD), x = x0[0] + s * (10 + 420 * hash(i + seed + 1)) * age, y = x0[1] + (hash(i + seed + 2) - 0.6) * 340 * age + 900 * age * age, r = 4 + 14 * hash(i + seed + 3) ** 2, a = i + age * 12;
    P.fill([[x + r * Math.cos(a), y + r * Math.sin(a), 1], [x + r * 0.6 * Math.cos(a + 2.2), y + r * 0.6 * Math.sin(a + 2.2), 1], [x + r * 0.8 * Math.cos(a + 4), y + r * 0.8 * Math.sin(a + 4), 1]], { col: i % 3 ? col : "#ffd489", ink: INK, inkW: 1.8, wob: 0 });
  }
}
// the foot's glass, broken: six pieces of it dropping out of the frame
const SHARDS = [[[0, 0], [0.34, 0], [0.5, 0.5], [0, 0.42]], [[0.34, 0], [0.72, 0], [0.5, 0.5]], [[0.72, 0], [1, 0], [1, 0.56], [0.5, 0.5]], [[0, 0.42], [0.5, 0.5], [0.3, 1], [0, 1]], [[0.5, 0.5], [0.68, 1], [0.3, 1]], [[0.5, 0.5], [1, 0.56], [1, 1], [0.68, 1]]];
function shattered(P, g) {
  const q = pane(0, FOOT), W = q.x1 - q.x0, Hh = q.y1 - q.y0;
  P.with(face(), () => SHARDS.forEach((s, i) => {
    const m = s.reduce((v, [a, b]) => [v[0] + a / s.length, v[1] + b / s.length], [0, 0]), dx = (m[0] - 0.5) * 90 * g, dy = (60 + 240 * hash(i + 2)) * g * g + 14 * g, r = (hash(i) - 0.5) * 2.2 * g, c = Math.cos(r), n = Math.sin(r);
    const pts = s.map(([a, b]) => { const x = (a - m[0]) * W, y = (b - m[1]) * Hh; return [q.x0 + m[0] * W + dx + x * c - y * n, q.y0 + m[1] * Hh + dy + x * n + y * c, 1]; });
    P.fill(pts, { col: i % 2 ? AMBER[1] : AMBER[0], col2: AMBER[2], grad: [pts[0][0], pts[0][1], pts[2][0], pts[2][1]], ink: INK, inkW: 3, wob: 0 });
    P.line([pts[0], pts[1]], [3, 3], "#fff6dc", { wob: 0 });
  }));
}
// one of the two empty drawers leaving: where its middle goes, how large, how tipped
function fired(P, v0, h, side, k) {
  if (k < 0 || k > 2) return;
  const [hx, hy] = proj(0, v0 + h / 2, -HD), path = [[hx + side * 210, hy + 20, 1.12, side * 0.1], [hx + side * 540, hy + 80, 1.45, side * 0.24], [hx + side * 1000, hy + 190, 1.8, side * 0.42]];
  const [x, y, s, r] = path[k], c = Math.cos(r), n = Math.sin(r);
  for (const [o, w] of [[-44, 12], [6, 20], [52, 9]]) P.line([[hx + side * 40, hy + o * 0.6], [x - side * 120 * s, y + o * s]], [0, w, 0], "#bff6ee", { a1: 0.8, wob: 0 });
  P.with((px, py) => { const X = px - hx, Y = py - hy; return [x + (X * c - Y * n) * s, y + (X * n + Y * c) * s, s ** 0.5]; }, () => drawerFace(P, v0, h, 1, { hollow: true }));
}

// ---- 12.25 to 13.58: the payoff ------------------------------------------------------------------------------------------------------
const START = 12.25;
// frames from START: the flick, the pane struck, it falls, six frames on the hole, the two leave, the stack drops and lands
const FLICK = 3, CUT = 5, BREAKS = 7, LEAVES = 15, FALL = 18, LAND = 19;
const SHAKE = [[0, 34], [-14, -24], [11, 17], [-8, -12], [4, 7], [-2, -3]];

export function payoff(F, t) {
  const f = Math.floor((t - START) * 24 + 1e-6), d = twos(t);
  F.jolt = SHAKE[f - LAND] ?? (f === CUT ? [14, 8] : [0, 0]);
  const full = FOOT + H, fall = f < FALL ? 0 : f < LAND ? full * 0.45 : full;
  const sq = [1, 0.5, -0.4, 0.2, 0][f - LAND] ?? 0;
  const count = f < LAND ? "144" : "112";
  const cam = { x: 640, y: 360, zoom: 1 + 0.02 * smooth(0, BREAKS, f) };
  Out.harbour(F, t, { view: Out.harbourView(0.55), open: 1, reach: 1 });
  F.cels((P) => {
    moon(P, 884, 190, 150);
    // a cold glow behind the tower so that its whole outline reads
    P.fill(oval(CX, 380, 290, 420), { col: [0.03, 0.2, 0.22], add: 1, soft: 150, a1: 0.85, wob: 0 });
    pier(P);
    plinth(P);
  });
  F.cels((P) => {
    ring(P, (f - LAND) / 24, false);
    if (f < LEAVES) {
      stack(P, { from: 0, count, foot: { hollow: f >= BREAKS, mote: Math.sin(d * 3) } });
      if (f >= BREAKS && f < BREAKS + 5) shattered(P, (f - BREAKS + 1) / 5);
      if (f >= CUT && f < BREAKS) P.with(face(), () => { // struck: cracks from the point, on that pane only
        const q = pane(0, FOOT), o = [34, q.y0 + 46], clip = [[q.x0, q.y0, 1], [q.x1, q.y0, 1], [q.x1, q.y1, 1], [q.x0, q.y1, 1]];
        for (let i = 0; i < 9; i++) { const a = i * 0.71 + 0.3 * hash(i), c = Math.cos(a), s = Math.sin(a); P.line([o, [o[0] + c * 50 - s * 12, o[1] + s * 50 + c * 12, 1], [o[0] + c * 220, o[1] + s * 220]], [i % 3 ? 5 : 11, i % 3 ? 3 : 6, 1], "#ffffff", { clip, wob: 0 }); }
      });
    } else {
      stack(P, { from: 2, fall, count, sq, roll: f === LAND ? 1 : 0 });
      fired(P, 0, FOOT, 1, f - LEAVES);
      fired(P, FOOT, H, -1, f - LEAVES);
    }
    // hanging on nothing: grit sifts from the underside
    if (f >= LEAVES + 1 && f < FALL) for (let i = 0; i < 22; i++) { const p = proj(-HW + 2 * HW * hash(i + 6), full, -HD + 60 * hash(i + 9)), y = p[1] + 6 + (f - LEAVES) * (6 + 12 * hash(i)); P.line([[p[0], y], [p[0], y + 10 + 14 * hash(i + 2)]], [3.4, 0], "#9fd8d4", { wob: 0 }); }
    // the drop: air drawn down off every edge
    if (f === FALL) for (let i = 0; i < 18; i++) { const u = (i % 2 ? 1 : -1) * (HW + 18 + 56 * hash(i)), p = proj(u, full + 20 + 380 * hash(i + 3), -HD); P.line([[p[0], p[1] - 180 - 100 * hash(i + 1)], [p[0], p[1] + 10]], [0, 10 * hash(i + 4) + 3, 0], i % 3 ? "#d8fbf6" : "#2f8f94", { wob: 0 }); }
    ring(P, (f - LAND) / 24, true);
    chips(P, (f - LAND) / 24, 8, 26, 70);
    chips(P, (f - BREAKS) / 24, FOOT * 0.5, 12, 10, "#c9761f");
    chips(P, (f - LEAVES) / 24, FOOT + H, 16, 30);
  }, cam);
  // who does it: his hand, close to the lens, flicks the shard at the foot
  F.cels((P) => {
    const go = ramp(FLICK - 1, FLICK + 1, f), w = [mix(96, 150, go), mix(742, 722, go)], a = mix(0.45, 1.12, go), k = 0.66;
    handAt(P, w, a, k, f <= FLICK ? 0 : 3000, 1);
    const tip = onHand(w, a, k, -82, -252), hit = proj(34, FOOT - 58, -HD);
    if (f > FLICK && f < BREAKS + 1) {
      const u = f === FLICK + 1 ? 0.62 : 1, head = [mix(tip[0], hit[0], u), mix(tip[1], hit[1], u)], tail = f <= CUT ? tip : [mix(tip[0], hit[0], 0.72), mix(tip[1], hit[1], 0.72)];
      const n = [-(head[1] - tail[1]), head[0] - tail[0]], l = Math.hypot(...n) || 1, side = (p, k2) => [p[0] + (n[0] / l) * k2, p[1] + (n[1] / l) * k2, 1];
      P.fill([side(tail, 2), side(head, 17), [head[0] + (head[0] - tail[0]) * 0.1, head[1] + (head[1] - tail[1]) * 0.1, 1], side(head, -17), side(tail, -2)], { col: [1.9, 2.5, 2.4], ink: "#0a5a5c", inkW: 4, wob: 0 });
    }
    if (f === CUT || f === CUT + 1) for (let i = 0; i < 12; i++) { const an = i * 0.524 + 0.2, r = 34 + 40 * (f - CUT), r2 = r + 60 + 60 * hash(i); P.line([[hit[0] + r * Math.cos(an), hit[1] + r * Math.sin(an)], [hit[0] + r2 * Math.cos(an), hit[1] + r2 * Math.sin(an)]], [12, 0], [1.7, 2.3, 2.2], { wob: 0 }); }
  });
  return { bloom: 0.5, vig: 0.42, neg: f < 2 ? 1 : 0, flash: f === CUT ? 0.3 : 0, zoomBlur: f === LEAVES ? 0.025 : 0 };
}

// ---- 14.75 to 15.50: the seat shot of 2.20 to 3.35 again, 112 where 144 was ---------------------------------------------------------
// the two helpers below are the scene's own near() and foreground(), so that the framing is the same to the pixel
function motesNear(P, t) {
  for (let i = 0; i < 9; i++) {
    const x = (i * 157 + 60 + 22 * t * (i % 3 - 1)) % 1280, y = 760 - ((i * 211 + t * (46 + 20 * (i % 4))) % 800), r = 4 + 7 * hash(i + 5);
    P.fill(Array.from({ length: 10 }, (_, k) => [x + r * Math.cos(k * 0.628), y + r * Math.sin(k * 0.628)]), { col: [0.4, 1.0, 0.95], a1: 0.16 + 0.2 * hash(i), add: 1, soft: r * 0.8, wob: 0 });
  }
}
function column(P, t) {
  P.fill([[-60, -40, 1], [86, -40, 1], [112, 560], [96, 640, 1], [150, 660, 1], [158, 780, 1], [-60, 780, 1]], { col: "#010508", wob: 0.3 });
  P.line([[86, -40], [112, 560], [96, 640], [150, 660], [158, 780]], [2.4, 3.6, 3, 3, 2], "#1d6a6c", { wob: 0.3 });
  for (const [x, len, ph] of [[1166, 470, 0], [1232, 610, 1.7]]) {
    const sway = 5 * Math.sin(t * 0.9 + ph);
    for (let i = 0, y = -20; y < len; i++, y += 40) {
      const cx = x + sway * (y / len) ** 1.4, wide = i % 2 ? 7 : 17;
      P.line(Array.from({ length: 11 }, (_, k) => [cx + wide * Math.cos(k * 0.6283), y + 27 * Math.sin(k * 0.6283)]), Array(11).fill(i % 2 ? 11 : 9), "#010508", { wob: 0 });
      if (!(i % 2)) P.line([[cx - 17, y - 8], [cx - 14, y + 16]], [0, 2.6], "#1d6a6c", { wob: 0 });
    }
  }
}
export function seatAgain(F, t) {
  const tt = t - 12.25, d = twos(tt), view = Hall.seatShot(ramp(2.2, 3.25, tt));
  F.jolt = [0, 0];
  const him = { t: d, rimK: 2.2, hem: 0.7 + 1.3 * Math.exp(-(tt - 2.2) * 4) + 0.25 * Math.sin(d * 2.4), ...(tt >= 3.0 && { smirk: 0.55 }) };
  Hall.hall(F, t, { view, count: 112, etch: 1, shaft: 1, soft: 0.35 });
  F.sky("MIST", { t: tt, a: "#0f4a55", aa: 0.34, b: [0, 0, 470, 1.1], blend: "over" });
  F.cels((P) => {
    Hall.mirrored(P, 696, (Q) => sit(Q, him));
    dais(P);
    P.fill(oval(660, 190, 150, 170), { col: [0.1, 0.55, 0.52], add: 1, soft: 90, a1: 0.8, wob: 0 });
    sit(P, him);
  }, Hall.seatCam(F, view));
  F.cels((P) => { Hall.motes(P, d); motesNear(P, d); column(P, d); });
}

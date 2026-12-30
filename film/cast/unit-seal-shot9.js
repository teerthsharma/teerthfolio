// The clamp breaks and it roars. Both flippers go into the field, tear it into a blade of light and drive it up: the eyes go out from the
// wound like a city's lamps, and two pillars of light stand on the horizon like a gate.
import { bust, flipper, PAL } from "./unit-seal.js";
import { angel } from "./unit-seal-enemy.js";
import { embers, field, LOOK, oval, portrait, sea } from "./unit-seal-kit.js";
import { hash, turn } from "./seal-head.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const BREAK = 0.22, ROAR = 0.44, TEAR = 0.76, BLADE = 1.0;
const INK = "#05020a", BONE = ["#f6eed6", "#8d7c66"];
// drawn in the bust's own head space, so it stays on the face
const onHead = (P, o, draw) => {
  const yaw = o.yaw ?? 0, quarter = (x, y) => [640 + (x - 640) * (1 - 0.231 * yaw * Math.sign(x - 640) * Math.sign(yaw || 1)), y];
  P.with((x, y) => [640 + (x - 640) * 1.1, 392 + (y - 392) * 1.1, 1.1], () => P.with(turn(o), () => P.with(quarter, () => draw(P))));
};
const zig = (pts, n, amp, seed) => pts.flatMap(([x, y], i) => {
  if (!i) return [[x, y, 1]];
  const [a, b] = pts[i - 1];
  return Array.from({ length: n }, (_, k) => { const u = (k + 1) / n, j = k === n - 1 ? 0 : (hash(seed + i * 9 + k) - 0.5) * amp; return [mix(a, x, u) + j, mix(b, y, u) + j * 0.5, 1]; });
});

function cracks(P, g) {
  [[[640, 292], [626, 330], [646, 356], [622, 392], [630, 430]], [[640, 340], [682, 352], [700, 384], [742, 396]], [[628, 326], [590, 320], [566, 346], [524, 342]],
    [[646, 356], [672, 396], [664, 420]], [[622, 392], [580, 404], [560, 394]]].forEach((c, i) => {
    const k = Math.max(0, Math.min(1, g * 1.35 - i * 0.09));
    if (k <= 0) return;
    const n = Math.max(2, Math.ceil(c.length * k)), q = zig(c.slice(0, n), 3, 12, i), w = q.map((_, j) => (1 - j / q.length) * 9 * (0.4 + 0.6 * k) + 1);
    P.line(q, w.map((v) => v * 2.6), [0.25, 0.85, 0.08], { add: 1, soft: 12, wob: 0 });
    P.line(q, w, INK, { wob: 0 });
    P.line(q, w.map((v) => v * 0.55), [2.4, 3, 1.4], { wob: 0 });
  });
}
function shard(P, a, i) {
  const th = [2.75, 0.3, 2.2, 1.05, 3.6, -0.55, 1.75][i], v = 420 + 900 * hash(i + 4), d = v * outCubic(Math.min(1, a * 1.9)) + 70, s = (1.25 + 9 * a * (0.5 + hash(i + 7))) * (i < 2 ? 1.4 : 0.85);
  const x = 624 + Math.cos(th) * d, y = 466 + Math.sin(th) * d * 0.62 + 380 * a * a, r = i + a * (7 + 9 * hash(i)) * (i % 2 ? 1 : -1), c = Math.cos(r) * s, sn = Math.sin(r) * s;
  const at = (q) => q.map(([u, w]) => [x + u * c - w * sn, y + u * sn + w * c, 1]);
  const body = at([[-44, -18], [-6, -34], [40, -22], [50, 12], [8, 8], [-4, 34], [-30, 16]]);
  P.fill(body, { col: PAL.violet[0], col2: PAL.violet[1], grad: [x + 20 * s, y - 20 * s, x - 14 * s, y + 18 * s], hard: 0.85, ink: INK, inkW: 3.5 * Math.min(3, s), wob: 0.4 });
  P.line(body.slice(0, 4), [0, 4 * s, 3 * s, 0], "#ff9a2c", { wob: 0 });
  if (i % 2 === 0) for (let k = 0; k < 3; k++) P.fill(at([[-32 + 24 * k, -29 + 2 * k], [-20 + 24 * k, -50], [-12 + 24 * k, -30 + 2 * k]]), { col: BONE[0], col2: BONE[1], grad: [x, y - 40 * s, x, y - 20 * s], ink: INK, inkW: 2.2 * Math.min(3, s), wob: 0 });
}
const tooth = (P, x, y, w, len, bend, clip) => {
  const tip = [x + bend, y + len, 1], q = [[x - w, y, 1], [x - w * 0.62 + bend * 0.2, y + len * 0.45], tip, [x + w * 0.5 + bend * 0.45, y + len * 0.5], [x + w, y, 1]];
  P.fill(q, { clip, col: BONE[0], col2: BONE[1], grad: [x, y + len * 0.7, x, y], hard: 0.45, ink: INK, inkW: 2.6, wob: 0.3 });
  P.line([[x + w * 0.45, y + len * 0.08], [x + w * 0.2 + bend * 0.45, y + len * 0.5], tip], [w * 0.5, w * 0.34, 0], "#6e5a4c", { clip, a1: 0.8, wob: 0 });
};
// the roar: a jaw unhinged far past anything a seal has, a ringed black throat, long uneven teeth
function gape(P, k, t) {
  const Y = (v) => 292 + (v - 292) * k;
  const lip = [[508, 296, 1], [540, 302], [556, 282], [584, 298], [610, 281], [640, 294, 1], [670, 281], [696, 298], [724, 282], [740, 302], [772, 296, 1]];
  const low = [[772, 296, 1], [766, Y(362)], [736, Y(438)], [690, Y(490)], [640, Y(506)], [590, Y(490)], [544, Y(438)], [514, Y(362)], [508, 296, 1]];
  const maw = [...lip, ...low.slice(1, -1)];
  const jaw = [[488, 290, 1], [482, Y(374)], [516, Y(466)], [578, Y(528)], [640, Y(548)], [702, Y(528)], [764, Y(466)], [798, Y(374)], [792, 290, 1], [724, 270], [640, 282], [556, 270]];
  P.fill(jaw, { col: "#a9a2aa", col2: "#3b3446", grad: [720, 340, 560, Y(500)], hard: 0.55, ink: INK, inkW: 7, tex: 0.3, rim: [1.3, 0.62, 0.14], rimW: 13, rimDir: [1, 0.2] });
  P.fill(maw, { col: "#3a0312", col2: "#0c0007", grad: [640, Y(500), 640, 320], hard: 0.35, ink: INK, inkW: 8 });
  for (let i = 0; i < 4; i++) {
    const r = 1 - 0.2 * i, cy = Y(386 - 6 * i), q = oval(640, cy, 100 * r, 78 * r * k, 16);
    P.fill(q, { clip: maw, col: i === 3 ? "#000000" : ["#45041a", "#290212", "#16010a"][i], wob: 2.5 });
    P.line([...q.slice(8, 16), q[0]], [0, 7 * r, 0], "#8a1428", { clip: maw, a1: 0.85 - 0.15 * i });
  }
  P.fill(oval(640, Y(390), 14, 30 * k), { col: [0.2, 0.68, 0.07], add: 1, soft: 60, clip: maw, wob: 11 });
  P.line(lip.map(([x, y]) => [x, y + 4]), [8, 22, 17, 22, 17, 8], "#6a0c24", { clip: maw });
  P.line(low.map(([x, y]) => [x, y - 4]), [8, 20, 28, 26, 20, 8], "#6a0c24", { clip: maw });
  [[520, 7, 24], [534, 6, 40], [572, 7, 30], [590, 6, 52], [607, 7, 26], [622, 6, 40], [636, 5, 22], [650, 6, 34], [664, 5, 48], [678, 7, 24], [692, 6, 56], [708, 7, 32], [746, 6, 40], [760, 7, 22]]
    .forEach(([x, w, l], i) => tooth(P, x, 298 - 12 * Math.abs(Math.sin((x - 640) * 0.045)), w, l * (0.6 + 0.4 * k), (640 - x) * 0.07 + (hash(i) - 0.5) * 8));
  const floor = (x) => { const u = Math.abs(x - 640) / 132; return Y(506 - 150 * u * u * u - 46 * u * u); };
  [[536, 7, 40], [554, 6, 24], [608, 7, 46], [624, 5, 26], [640, 6, 38], [657, 5, 22], [672, 7, 50], [726, 6, 26], [744, 7, 38]]
    .forEach(([x, w, l], i) => tooth(P, x, floor(x) - 2, w, -l * (0.6 + 0.4 * k), (640 - x) * 0.06 + (hash(i + 30) - 0.5) * 8));
  tooth(P, 555, 288, 17, 126 * k, 22); tooth(P, 725, 288, 17, 126 * k, -22);
  tooth(P, 580, floor(580) + 4, 15, -104 * k, -8); tooth(P, 700, floor(700) + 4, 15, -104 * k, 8);
  [[562, 372, 578], [602, 326, 628], [694, 352, 668], [718, 366, 704]].forEach(([x, y, x1], i) => {
    const y1 = floor(x1) - 26, sway = 7 * Math.sin(t * 34 + i * 2);
    P.line([[x, y * k + 292 * (1 - k)], [mix(x, x1, 0.5) + sway, mix(y, y1, 0.55)], [x1, y1]], [5, 1.4, 4], "#e8d8dc", { a1: 0.7, wob: 0.6 });
  });
  P.line(lip.map(([x, y]) => [x, y - 2]), [3, 9, 11, 9, 11, 3], "#8f8890");
  P.line(lip, [2, 5, 6, 5, 6, 2], INK);
  for (const s of [-1, 1]) {
    const m = (q) => q.map(([x, y, c]) => [640 + s * (x - 640), Y(y), c ?? 1]);
    const q = m([[484, 372], [516, 466], [578, 528], [630, 547], [622, 580], [606, 556], [570, 590], [500, 520], [466, 420]]);
    P.fill(q, { col: PAL.violet[0], col2: PAL.violet[1], grad: [640 + s * 110, Y(440), 640 + s * 160, Y(560)], hard: 0.8, ink: INK, inkW: 6, rim: s > 0 ? "#ff9a2c" : "#ff4438", rimW: 8, rimDir: [s, 0.3] });
    P.line(m([[490, 398], [524, 470], [580, 532], [622, 550]]), [4, 11, 9, 3], PAL.acid[0]);
  }
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) P.line([[640 + s * 8, 222 - 13 * i], [640 + s * (26 + 6 * i), 214 - 13 * i], [640 + s * (48 + 9 * i), 228 - 12 * i]], [1, 5.5 - i, 0], INK, { a1: 0.9 });
}
function blank(P, a) {
  for (const s of [-1, 1]) {
    const m = (q) => q.map(([x, y, c]) => [640 + s * (640 - x), y, c ?? 0]), flick = 1 + 0.15 * Math.sin(a * 80 + s);
    P.fill(m([[522, 176, 1], [560, 190], [600, 201], [622, 222, 1], [590, 226], [552, 214]]), { col: INK, wob: 0.3 });
    const eye = m([[529, 182, 1], [562, 194], [596, 204], [616, 219, 1], [590, 221], [556, 210]]);
    P.fill(eye, { col: [0.5, 1.4, 0.15], add: 1, soft: 26, wob: 0 });
    P.fill(eye, { col: [2.9, 3, 2.3], wob: 0 });
    const tail = m([[560, 196], [512, 172], [462, 150 - 10 * flick], [396, 148]]);
    P.line(tail, [16, 14 * flick, 7, 0], [0.55, 1.5, 0.12], { add: 1, soft: 9, wob: 0 });
    P.line(tail, [6, 5, 2.4, 0], [2.6, 3, 1.6], { wob: 0 });
  }
}
const bristles = (P, a, t) => {
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const j = 5 * Math.sin(t * 61 + i * 2.3 + s), x = 640 + s * 118, y = 250 + 15 * i;
    P.line([[x, y], [x + s * (90 + 8 * i), y - 46 + 30 * i + j], [x + s * (230 - 8 * i), y - 92 + 68 * i + j * 2.4]], [6, 3.6, 0], INK, { wob: 0 });
    P.line([[x, y], [x + s * (90 + 8 * i), y - 46 + 30 * i + j], [x + s * (230 - 8 * i), y - 92 + 68 * i + j * 2.4]], [3.6, 2.2, 0], s > 0 ? "#ffd9a0" : "#b3a8d0", { wob: 0 });
  }
};
const breath = (P, a) => {
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, u = (a * 2.6 + hash(i + 3)) % 1, x = 640 + s * (110 + 620 * u) + 40 * hash(i), y = 430 + 190 * u * (hash(i + 1) - 0.25) + 60 * u * u, r = 16 + 80 * u;
    P.fill(oval(x, y, r, r * 0.6, 12), { col: "#d8b8c8", a1: 0.2 * (1 - u) * Math.min(1, a * 9), soft: r * 0.5, wob: 9 });
  }
};
const rings = (P, x, y, a) => {
  for (let i = 0; i < 4; i++) {
    const u = a * 2.4 - i * 0.18;
    if (u <= 0) continue;
    const r = 150 + 800 * u, q = Array.from({ length: 33 }, (_, k) => [x + r * Math.cos(k * 0.19635), y + r * 0.82 * Math.sin(k * 0.19635)]);
    P.line(q, [20 * (1 - Math.min(1, u)) + 3, 20 * (1 - Math.min(1, u)) + 3], i % 2 ? [1.4, 0.5, 0.06] : [0.8, 1.3, 0.3], { wob: 2 });
  }
  for (let i = 0; i < 46; i++) { const th = ((i + hash(i + Math.floor(a * 24))) / 46) * 6.2832, r = 430 + 240 * hash(i + 5); P.line([[x + r * Math.cos(th), y + r * Math.sin(th)], [x + 1100 * Math.cos(th), y + 1100 * Math.sin(th)]], [0, 4 + 12 * hash(i + 2)], i % 3 ? "#0a0208" : [1.2, 0.35, 0.05], { wob: 0 }); }
};

// the rift the claws pull open in the field: w its half width
function rift(P, w, t, k = 1) {
  const side = (s, m = 1) => Array.from({ length: 13 }, (_, i) => { const y = -40 + 68 * i, w2 = w * m, bulge = Math.exp(-(((y - 350) / 250) ** 2)); return [650 + s * (w2 * bulge * (0.7 + 0.6 * hash(i * 3 + s + 5)) + 3) + 18 * (0.5 - y / 720), y, 1]; });
  const q = [...side(1), ...side(-1).reverse()];
  P.fill(q, { col: [1.4, 0.55, 0.05], add: 1, soft: 40, a1: k, wob: 2 });
  P.fill(q, { col: [2.2, 0.95, 0.04], a1: k, soft: 2, wob: 3 });
  P.fill([...side(1, 0.66), ...side(-1, 0.66).reverse()], { col: [3, 2.3, 0.8], a1: k, soft: 10, wob: 6 });
  P.fill([...side(1, 0.3), ...side(-1, 0.3).reverse()], { col: [3, 3, 2.6], a1: k, soft: 6, wob: 8 });
  for (let i = 0; i < 9; i++) {
    const y = 130 + 56 * i + 30 * hash(i + 2), h = w * Math.exp(-(((y - 350) / 250) ** 2)) * 1.05, sag = (hash(i + 8) - 0.5) * 90;
    P.line([[650 - h, y], [650, y + sag], [650 + h, y + 14 * (hash(i) - 0.5)]], [9, 1.5, 9], i % 3 ? [1.6, 0.45, 0.0] : [0.35, 0.04, 0.0], { a1: k, wob: 1 });
  }
  for (const s of [-1, 1]) P.line(side(s), [2, 13, 13, 2], [2.6, 1.1, 0.1], { a1: k, wob: 1 });
}
const chips = (P, a, x, y, n, speed, seed) => {
  for (let i = 0; i < n; i++) {
    const th = hash(i + seed) * 6.283, d = speed * (0.3 + hash(i + seed + 9)) * a + 40, s = (8 + 30 * hash(i + seed + 4)) * (1 + a * 2), r = a * 14 * (hash(i) - 0.5) + i, f = 0.35 + 0.65 * Math.abs(Math.cos(r * 1.7));
    const q = Array.from({ length: 6 }, (_, k) => [x + Math.cos(th) * d + s * Math.cos(r + k * 1.047), y + Math.sin(th) * d + s * f * Math.sin(r + k * 1.047), 1]);
    P.fill(q, { col: [1.5, 0.6, 0.05], a1: 0.4, wob: 0 });
    P.line([...q, q[0]], [4, 4], [2.6, 1.4, 0.2], { wob: 0 });
  }
};
// the blade torn out of the field: two clean edges, a dark fuller, a point in the sky, a guard of the gate's own cells
function blade(P, top, w, a, k) {
  const base = 900, guard = Math.max(top + 120, 548), L = guard - top, X = (y) => 642 + 30 * (1 - (y - top) / 800);
  const half = (u) => w * (u < 0.74 ? 0.86 + 0.3 * u : 1.082 * (1 - ((u - 0.74) / 0.26) ** 1.4));
  const edge = (s, m) => Array.from({ length: 14 }, (_, i) => { const u = i / 14, y = guard - L * u; return [X(y) + s * half(u) * m, y, i === 11 ? 1 : 0]; });
  const shape = (m) => [[X(top) , top - 40 * (m - 1), 1], ...edge(1, m).reverse(), ...edge(-1, m)];
  P.fill(shape(1.55), { col: [1.0, 0.32, 0.02], add: 1, soft: 56, a1: 0.8 * k, wob: 0 });
  P.fill(shape(1.26), { col: "#1c0414", a1: k, wob: 3 });
  P.fill(shape(1), { col: [1.9, 0.82, 0.03], a1: k, wob: 0.4 });
  P.fill(shape(0.64), { col: [2.1, 1.9, 1.25], a1: k, soft: 2, wob: 0 });
  P.line([[X(guard), guard], [X(top + L * 0.5), top + L * 0.5], [X(top + L * 0.14), top + L * 0.14]], [w * 0.34, w * 0.24, 0], [1.9, 0.85, 0.05], { a1: k, wob: 0 });
  P.line([[X(guard), guard], [X(top + L * 0.5), top + L * 0.5], [X(top + L * 0.2), top + L * 0.2]], [w * 0.09, w * 0.06, 0], [3, 3, 2.6], { a1: k, wob: 0 });
  for (const s of [-1, 1]) P.line([...edge(s, 1), [X(top), top]], [4, 6, 2], [3, 2.6, 1.3], { a1: k, wob: 0 });
  const grip = [[X(guard) - w * 0.42, guard], [X(guard) + w * 0.42, guard], [X(base) + w * 0.36, base], [X(base) - w * 0.36, base]].map(([x, y]) => [x, y, 1]);
  P.fill(grip, { col: [2.4, 1.1, 0.08], a1: k, soft: 2, wob: 0.5 });
  for (const s of [-1, 1]) {
    const x = X(guard), g = [[x, guard - 26], [x + s * (w + 96), guard - 18], [x + s * (w + 190), guard - 104], [x + s * (w + 132), guard + 16], [x, guard + 40]].map(([px, py]) => [px, py, 1]);
    P.fill(g, { col: [1.9, 0.62, 0.02], a1: 0.92 * k, soft: 1.5, wob: 0.5 });
    P.line(g.slice(0, 4), [3, 8, 4, 2], [3, 2.2, 0.8], { a1: k, wob: 0 });
  }
  for (let i = 0; i < 18; i++) {
    const u = (hash(i) + a * 1.5) % 1, th = u * 14 + i * 2.1, y = guard - L * u * 0.93, x = X(y) + Math.cos(th) * (w * 1.6 + 40), front = Math.sin(th), s = (8 + 12 * hash(i + 3)) * (1 + 0.45 * front);
    const q = Array.from({ length: 6 }, (_, j) => [x + s * Math.cos(j * 1.047), y + s * 0.6 * Math.sin(j * 1.047), 1]);
    P.line([...q, q[0]], [4, 4], front > 0 ? [2.8, 1.7, 0.4] : [1.3, 0.4, 0.03], { a1: k, wob: 0 });
  }
}
function lightning(P, x, y, a) {
  const k = Math.exp(-a * 2.2), grow = outCubic(ramp(0, 0.5, a));
  if (k < 0.05) return;
  for (let i = 0; i < 9; i++) {
    const th = i * 0.698 + hash(i) * 0.5, len = (260 + 420 * hash(i + 4)) * grow, pts = [[x, y]];
    for (let j = 1; j <= 6; j++) { const d = (len * j) / 6, off = (hash(i * 11 + j) - 0.5) * 80; pts.push([x + Math.cos(th) * d - Math.sin(th) * off, y + Math.sin(th) * d * 0.85 + Math.cos(th) * off, 1]); }
    const fork = [pts[3], [pts[3][0] + Math.cos(th + 0.8) * len * 0.22, pts[3][1] + Math.sin(th + 0.8) * len * 0.2], [pts[3][0] + Math.cos(th + 0.55) * len * 0.42, pts[3][1] + Math.sin(th + 0.55) * len * 0.36, 1]];
    for (const [q, w] of [[pts, 17], [fork, 9]]) {
      P.line(q, [w * 2.4 * k, w * k, 0], [1.2, 0.5, 0.04], { add: 1, soft: 14, wob: 1 });
      P.line(q, [w * k, w * 0.5 * k, 0], [3, 2.6, 1.6], { wob: 1.5 });
    }
  }
}
function pillars(F, a, far) {
  F.cels((P) => {
    for (const x of [486, 806]) {
      const h = mix(596, -90, outCubic(far)), q = (w) => [[x - w * 1.5, 600, 1], [x - w * 0.62, 560], [x - w * 0.5, h, 1], [x + w * 0.5, h, 1], [x + w * 0.62, 560], [x + w * 1.5, 600, 1]];
      P.fill(q(78), { col: [0.22, 0.2, 0.55], add: 1, soft: 60, wob: 0 });
      P.fill(q(36), { col: [0.7, 0.75, 1.2], add: 1, soft: 26, wob: 0 });
      P.fill(q(19), { col: [2.6, 2.7, 3], soft: 2, wob: 0.5 });
      for (const s of [-1, 1]) P.line([[x + s * 22, 590], [x + s * 18, h]], [2.4, 2.4], [1.1, 1.3, 2.4], { wob: 0 });
      P.fill(oval(x, 599, 130 * far, 11), { col: [1.8, 1.8, 2.4], add: 1, soft: 14, wob: 0 });
      for (let i = 0; i < 17; i++) {
        const y = 605 + 6.6 * i, w = (30 + 5 * i) * (0.45 + 0.75 * hash(i * 3 + x + Math.floor(a * 10))) * far, dx = 7 * Math.sin(a * 5 + i * 1.7 + x);
        P.line([[x + dx - w, y], [x + dx, y], [x + dx + w, y]], [0, 4.6 - 0.18 * i, 0], [2 - 0.08 * i, 1.7 - 0.085 * i, 2.4 - 0.09 * i], { wob: 0 });
      }
      for (let i = 0; i < 22; i++) { const u = (hash(i + x) + a * (0.16 + 0.2 * hash(i))) % 1, mx = x + (hash(i + x + 7) - 0.5) * 110, y = 596 - 560 * u * far, r = 1.4 + 3 * hash(i + 2) ** 2; P.fill([[mx - r, y], [mx, y - r * 2.6], [mx + r, y], [mx, y + r * 2.6]], { col: [1.9, 2, 2.8], a1: 1 - u, wob: 0 }); }
    }
  });
}

export function shot9(F, t) {
  if (t < ROAR) {
    const broken = 0.06 * smooth(0.06, BREAK, t) + 0.94 * outCubic(ramp(BREAK, BREAK + 0.16, t)), strain = smooth(0.02, BREAK, t), back = smooth(0.3, ROAR, t);
    const o = { t, lid: mix(mix(0.7, 0.9, strain), 0.28, back), glow: 1 + 0.7 * strain, yaw: 0.1, broken: t < BREAK ? 0 : broken, tremble: t < BREAK ? strain : 0 };
    const cam = { x: 648, y: 300 + 26 * back, zoom: mix(2.05, 2.22, smooth(0, BREAK, t)) - 0.42 * back };
    if (t < BREAK) { const k = 9 * strain * strain; F.jolt = [F.jolt[0] + k * (hash(t * 240) - 0.5), F.jolt[1] + k * (hash(t * 311 + 4) - 0.5)]; }
    sea(F, t, { hz: 560, rain: 1, glow: 0.6, cam: { x: 640, y: 420, zoom: 1.5 } });
    portrait(F, t, o, { paw: false, cam, push: 0 });
    if (t < BREAK) F.cels((P) => onHead(P, o, () => cracks(P, strain)), cam);
    else F.cels((P) => {
      const a = t - BREAK;
      P.fill(oval(624, 466, 60 + 900 * a, 36 + 420 * a), { col: [0.7, 1.3, 0.3], add: 1, soft: 70, a1: 0.7 * Math.exp(-a * 16), wob: 0 });
      for (let i = 0; i < 18; i++) { const th = i * 0.35 + hash(i), r = 90 + 700 * outCubic(a * 3); P.line([[624 + r * 0.6 * Math.cos(th), 466 + r * 0.4 * Math.sin(th)], [624 + (r + 260) * Math.cos(th), 466 + (r + 260) * 0.66 * Math.sin(th)]], [0, 9 * Math.exp(-a * 9), 0], [2.6, 3, 1.8], { wob: 0 }); }
      burst(P, a, 640, 470, 26, 760, "#7a48d0", 3); burst(P, a, 640, 470, 16, 900, "#f4eedc", 40);
      for (let i = 6; i >= 0; i--) shard(P, a, i);
    });
    return { ...LOOK, bloom: 0.6, flash: t < BREAK ? 0 : 0.3 * Math.exp(-(t - BREAK) * 30), zoomBlur: t < BREAK ? 0 : 0.07 * Math.exp(-(t - BREAK) * 12) };
  }
  if (t < TEAR) {
    const a = t - ROAR, k = outBack(ramp(0, 0.12, a)), shiver = 8 * Math.exp(-a * 3);
    F.jolt = [F.jolt[0] + shiver * (hash(Math.floor(t * 24) + 2) - 0.5) * 2, F.jolt[1] + shiver * (hash(Math.floor(t * 24) + 9) - 0.5) * 2];
    const o = { t, lid: 1, glow: 1.6, broken: 1, yaw: 0.05, pitch: -0.1, roll: -0.045 + 0.012 * Math.sin(t * 40) };
    const cam = { x: 642, y: mix(300, 326, k), zoom: mix(1.0, 1.3, k) + 0.3 * a };
    sea(F, t, { hz: 640, ring: 0, glow: 1 });
    field(F, t, { at: [640, 430], r: 260 + 1500 * a * 2.4, k: 0.35 });
    F.cels((P) => rings(P, 640, 440, a));
    F.cels((P) => { bust(P, o); onHead(P, o, () => { gape(P, mix(0.45, 1, k), t); blank(P, a); bristles(P, a, t); }); }, cam);
    F.cels((P) => breath(P, a));
    return { ...LOOK, bloom: 0.62, vig: 0.5, zoomBlur: 0.11 * Math.exp(-a * 10) + 0.014, zoomAt: [0.5, 0.42], fringe: 0.008 };
  }
  if (t < BLADE) {
    // in (claws bite), out (the field rips), and together: what was between them is a blade
    const a = t - TEAR, bite = inCubic(ramp(0, 0.083, a)), rip = outCubic(ramp(0.083, 0.17, a)), shut = inCubic(ramp(0.17, 0.24, a));
    const x = mix(mix(mix(30, 262, bite), 96, rip), 430, shut), y = mix(mix(mix(690, 520, bite), 560, rip), 760, shut), lean = mix(mix(1.3, 1.1, bite), 0.3, shut) - 0.22 * rip * (1 - shut);
    sea(F, t, { hz: 600, glow: 0.8 });
    field(F, t, { at: [640, 345], r: 1600, k: 0.6 + 0.3 * bite });
    F.cels((P) => {
      if (rip > 0) { rift(P, mix(210 * rip, 26, shut), t); chips(P, a - 0.083, 650, 350, 34, 3400, 60); }
      if (bite > 0.6) burst(P, a - 0.05, 645, 355, 22, 900, [2.6, 1.6, 0.3], 8);
      for (const m of [-1, 1]) {
        const wx = 645 + m * (645 - x), from = 645 + m * 900;
        if (a < 0.083) P.line([[from, y + 170], [mix(from, wx, 0.6), y + 40], [wx, y]], [0, 150, 210], [0.35, 0.16, 0.6], { a1: 0.55, soft: 26, wob: 0 });
        flipper(P, wx, y, 1.3, -m * lean);
      }
    });
    return { ...LOOK, bloom: 0.72, zoomBlur: 0.06 * (1 - rip) * bite + 0.05 * shut, zoomAt: [0.5, 0.52] };
  }
  const a = t - BLADE, rise = outCubic(ramp(0, 0.16, a)), far = smooth(0.34, 0.6, a), wave = 80 + 1150 * smooth(0.12, 1.45, a), k = smooth(0, 0.9, a);
  const cam = { x: 690, y: mix(420, 360, k), zoom: mix(1.18, 1, k) };
  angel(F, BLADE + 0.3, { open: 1, wave: a < 0.08 ? 0 : wave, cam });
  const wound = [(700 - cam.x) * cam.zoom + 640, (470 - cam.y) * cam.zoom + 360];
  if (far > 0) pillars(F, a, far);
  F.cels((P) => {
    const top = mix(700, 62, outBack(ramp(0, 0.2, a))) - 190 * inCubic(ramp(0.5, 1.1, a)), fade = 1 - smooth(0.55, 1.1, a), w = 70 * (1 - 0.78 * smooth(0.24, 0.95, a));
    lightning(P, ...wound, a);
    if (fade > 0) {
      blade(P, top, w, a, fade);
      const [wx, wy] = wound, r = 70 + 330 * outCubic(ramp(0.02, 0.4, a));
      P.line(Array.from({ length: 25 }, (_, i) => [wx + r * Math.cos(i * 0.2618), wy + r * 0.2 * Math.sin(i * 0.2618)]), [9 * fade, 9 * fade], [2.6, 1.8, 0.6], { a1: fade * (1 - ramp(0.14, 0.4, a)), wob: 1 });
      P.fill(oval(wx, wy, 150 * (1 - smooth(0.1, 0.5, a)) + 30, 60 * (1 - smooth(0.1, 0.5, a)) + 14), { col: [2.2, 1.5, 0.6], add: 1, soft: 40, a1: fade, wob: 0 });
    }
    burst(P, a, ...wound, 34, 1100, [2.6, 1.6, 0.4], 11); burst(P, a, ...wound, 24, 800, "#06030c", 29);
    embers(P, a, wound, 46);
    const sink = 420 * inCubic(ramp(0.3, 0.75, a)), lift = 90 * (1 - rise);
    if (sink < 400) for (const m of [-1, 1]) flipper(P, 648 + m * 196, 868 + lift + sink, 1.06, -m * 0.52);
  });
  return { ...LOOK, bloom: mix(0.6, 0.5, smooth(0, 0.6, a)), flash: 0.45 * Math.exp(-a * 14), flashC: [1, 0.96, 0.86], zoomBlur: 0.08 * Math.exp(-a * 7) };
}

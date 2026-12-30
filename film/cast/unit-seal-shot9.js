// The clamp breaks and it roars. Both flippers go into the field, tear it into a blade of light and drive it up: the eyes go out from the
// wound like a city's lamps, and two pillars of light stand on the horizon like a gate.
import { bust, flipper, PAL } from "./unit-seal.js";
import { angel, struck } from "./unit-seal-enemy.js";
import { field, LOOK, oval, portrait, sea } from "./unit-seal-kit.js";
import { hash, turn } from "./seal-head.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const BREAK = 0.22, ROAR = 0.44, TEAR = 0.76, BLADE = 1.0, CONTACT = 2 / 24;
const HOLD = 0.022;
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

const torn = (a, b, n, amp, seed) => Array.from({ length: n }, (_, i) => {
  const u = i / (n - 1), j = i && i < n - 1 ? (i % 2 ? 1 : -1) * amp * (0.35 + hash(seed + i)) : 0, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [a[0] + dx * u - (dy / l) * j, a[1] + dy * u + (dx / l) * j, 1];
});
// the tear the claws drag open in the field: w its half width
function rift(P, w) {
  const l = torn([652, 60], [640, 660], 13, 34, 3).map(([x, y], i) => [x - w * Math.sin((i / 12) * Math.PI) * (0.75 + 0.5 * hash(i)), y, 1]);
  const r = torn([652, 60], [640, 660], 14, 34, 41).map(([x, y], i) => [x + w * Math.sin((i / 13) * Math.PI) * (0.75 + 0.5 * hash(i + 7)), y, 1]);
  const q = [...l, ...r.slice().reverse()];
  P.fill(q, { col: [1.3, 0.45, 0.03], add: 1, soft: 36, wob: 0 });
  P.fill(q, { col: "#0c0208", wob: 0 });
  P.line(torn([650, 100], [641, 620], 11, 16, 9), [2, 14 + w * 0.3, 2], [1.6, 0.7, 0.05], { add: 1, soft: 14, clip: q, wob: 0 });
  P.line(torn([650, 100], [641, 620], 11, 16, 9), [0, 5 + w * 0.1, 0], [3, 2.8, 2], { clip: q, wob: 0 });
  for (const side of [l, r]) { P.line(side, [3, 13, 13, 3], INK, { wob: 0 }); P.line(side, [0, 3.4, 3.4, 0], [2.8, 1.3, 0.15], { wob: 0 }); }
}
// The strip of the field ripped out and held: foot (x, y), length len, width w, shown from u0 to u1 of its length
const LEAN = 0.028;
const along = (x, y, len, u, s) => [x + len * u * LEAN + s, y - len * u, 1];
function edges(x, y, len, w, u0, u1) {
  return [-1, 1].map((side) => {
    const n = side < 0 ? 15 : 14;
    const all = Array.from({ length: n }, (_, i) => {
      const u = i / (n - 1), mid = i && i < n - 1;
      const s = side * w * 0.5 * (1 - u) ** 0.72 * (1 + 0.2 * Math.sin(u * 11 + side * 2)) + (mid ? (i % 2 ? 1 : -1) * w * (0.04 + 0.1 * hash(i * 7 + side + 3)) * (1 - 0.6 * u) : 0);
      return [u + (mid ? (hash(i * 3 + side) - 0.5) * 0.04 : 0), mid || !i ? s : w * 0.02];
    });
    const cut = (v) => { const k = Math.max(1, all.findIndex((q) => q[0] >= v)), [a, s] = all[k - 1], [b, z] = all[k]; return [v, mix(s, z, (v - a) / (b - a || 1))]; };
    return [cut(u0), ...all.filter((q) => q[0] > u0 && q[0] < u1), cut(u1)].map(([u, s]) => along(x, y, len, u, s));
  });
}
const ngon = (x, y, r, n, a0 = 0) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos(a0 + (i * 6.2832) / n), y + r * Math.sin(a0 + (i * 6.2832) / n), 1]);
function strip(P, t, { x, y, len, w, u0 = 0, u1 = 1 }) {
  if (u1 - u0 < 0.02) return;
  const [l, r] = edges(x, y, len, w, u0, u1), q = [...l, ...r.slice().reverse()];
  P.fill(q, { col: [0.9, 0.3, 0.02], add: 1, soft: 34, a1: 0.7, wob: 0 });
  P.fill(q, { col: "#2c0803", col2: "#b4520a", grad: [x - w * 0.5, y, x + w * 0.45, y - 40], hard: 0.45, wob: 0 });
  const [ox, oy] = along(x, y, len, 0.3, -w * 0.12);
  for (let i = 0; i < 6; i++) P.line(ngon(ox, oy, 26 + 34 * i, 8, 0.3927), [3.6, 3.6], [2.3, 1.1, 0.1], { clip: q, wob: 0 });
  for (let i = 0; i < 26; i++) {
    const [hx, hy] = along(x, y, len, 0.04 + 0.034 * i, (i % 3 - 1) * w * 0.24);
    if (i % 5 === 1) P.fill(ngon(hx, hy, 11, 6).slice(0, 6), { col: [1.9, 0.85, 0.08], clip: q, a1: 0.8, wob: 0 });
    P.line(ngon(hx, hy, 14, 6), [2.6, 2.6], [1.7, 0.66, 0.05], { clip: q, wob: 0 });
  }
  const core = torn(along(x, y, len, u0, w * 0.13), along(x, y, len, u1, w * 0.02), 9, 9, 23);
  P.line(core, [w * 0.22, w * 0.12, 2], [2.2, 1.2, 0.3], { add: 1, soft: 9, clip: q, wob: 0 });
  P.line(core, [w * 0.09, w * 0.06, 1], [3, 3, 2.6], { clip: q, wob: 0 });
  [l, r].forEach((e, side) => e.slice(1).forEach((b, i) => {
    if (hash(i * 13 + side * 5 + 2) < 0.17) return P.line([e[i], b], [3, 3], [2.8, 1.5, 0.25], { wob: 0 });
    P.line([e[i], b], [12 + 2 * hash(i + side), 10 + 3 * hash(i + 9)], INK, { wob: 0 });
  }));
  for (let i = 0; i < 44; i++) {
    const c = (t * (1.3 + hash(i)) + hash(i + 5)) % 1, u = mix(u0, u1, hash(i + 11)), side = i % 3 ? 1 : -1;
    const [bx, by] = along(x, y, len, u, side * w * 0.5 * (1 - u) ** 0.72), X = bx + side * 30 * c + 190 * c * (0.4 + hash(i + 2)), Y = by + 190 * c * c + 30 * c;
    if (i < 11) {
      const a = 1.9 + side * 0.4 + c * 5 * (hash(i + 4) - 0.5), L = (24 + 36 * hash(i + 8)) * (1 - 0.6 * c), dx = Math.cos(a) * L, dy = Math.sin(a) * L, k = 7 * (1 - c);
      P.fill([[X - dx, Y - dy, 1], [X - dy * 0.2 + k, Y + dx * 0.2, 1], [X + dx, Y + dy, 1], [X + dy * 0.1, Y - dx * 0.1 + k * 0.4, 1]], { col: [1.5, 0.55, 0.03], ink: INK, inkW: 3.4, wob: 0 });
    } else { const k = 4.4 * (1 - c) * (0.4 + hash(i + 6)); P.fill([[X - k, Y], [X, Y - k * 1.7], [X + k, Y], [X, Y + k * 1.7]], { col: [3, 1.5, 0.3], wob: 0 }); }
  }
}
// the strip goes to hexagons from the bottom up
function crumble(P, a, { x, y, len, w }, umax) {
  for (let i = 0; i < 70; i++) {
    const u = (umax * (i + hash(i))) / 70, born = 0.5 + 0.42 * (u / umax), d = a - born;
    if (d < 0 || d > 0.6) continue;
    const s = (hash(i + 3) - 0.5) * w * (1 - u) ** 0.72, [bx, by] = along(x, y, len, u, s), r = (9 + 13 * hash(i + 8)) * (1 - d / 0.65), rot = i + d * 9 * (hash(i) - 0.5);
    const q = ngon(bx + (s * 4 + 190 * (hash(i + 9) - 0.3)) * d, by + 60 * d + 900 * d * d, r, 6, rot);
    P.fill(q.slice(0, 6), { col: [1.6, 0.66, 0.04], col2: "#5a1c02", grad: [bx - r, by - r, bx + r, by + r], hard: 0.6, ink: INK, inkW: 5, wob: 0 });
    P.line(q.slice(0, 3), [3, 3], [3, 2.2, 0.7], { wob: 0 });
  }
}
// a gauntlet clenched round the strip at (x, y), its arm coming in from side m
function fist(P, x, y, s, m) {
  const at = (q) => q.map(([u, v, c]) => [x + m * u * s, y + v * s, c ?? 1]);
  const skin = { col: "#b6b0b5", col2: "#57515f", ink: INK, inkW: 6 * s, tex: 0.3, rim: m > 0 ? "#ff9a2c" : "#ff4438", rimW: 9 * s, rimDir: [m, -0.5], wob: 0.3 };
  const violet = { col: PAL.violet[0], col2: PAL.violet[1], hard: 0.75, ink: INK, inkW: 6 * s, rim: skin.rim, rimW: 9 * s, rimDir: [m, -0.4], wob: 0.3 };
  P.fill(at([[96, -34], [190, 6], [520, 290], [380, 430], [112, 96], [78, 58]]), { ...violet, grad: [x + m * 200 * s, y, x + m * 160 * s, y + 200 * s] });
  P.line(at([[178, 40], [420, 270]]), [20 * s, 30 * s], PAL.acid[0], { wob: 0 });
  P.fill(at([[30, -58], [86, -66], [142, -30], [146, 40], [104, 84], [40, 72]].map(([a, b]) => [a, b, 0])), { ...skin, grad: [x, y - 60 * s, x, y + 80 * s] });
  P.fill(at([[100, -62], [160, -36], [176, 30], [132, 90], [104, 78], [130, 26], [124, -28]]), { ...violet, grad: [x + m * 100 * s, y - 60 * s, x + m * 170 * s, y + 80 * s] });
  P.line(at([[120, -50], [152, -20], [156, 40]]), [3 * s, 9 * s, 3 * s], PAL.acid[0], { wob: 0 });
  for (let i = 0; i < 3; i++) {
    const v = -40 + 38 * i, tip = -58 + 12 * i, q = [[x + m * 66 * s, y + (v - 4) * s], [x + m * 8 * s, y + (v - 9) * s], [x + m * (tip + 14) * s, y + (v + 6) * s]];
    P.line(q, [46 * s, 44 * s, 32 * s], INK, { wob: 0 });
    P.line(q, [35 * s, 33 * s, 22 * s], "#a9a3aa", { wob: 0 });
    P.line(q.map(([a, b]) => [a, b - 8 * s]), [6 * s, 9 * s, 3 * s], "#e2dade", { wob: 0 });
    P.fill(at([[tip + 20, v - 6], [tip - 20, v + 20], [tip + 18, v + 17]]), { col: BONE[0], col2: BONE[1], grad: [x, y + v * s, x, y + (v + 18) * s], ink: INK, inkW: 3.4 * s, wob: 0 });
  }
  P.fill(at([[60, -62], [92, -74], [106, -50], [70, -42]]), { ...violet, grad: [x, y - 74 * s, x, y - 40 * s], inkW: 4 * s });
}
// the point goes in: white light behind, a black star torn round it
function rip(P, x, y, k) {
  const star = (R, r, n, seed, rot) => Array.from({ length: n * 2 }, (_, i) => { const a = rot + (i * Math.PI) / n + (hash(seed + i) - 0.5) * 0.24, d = (i % 2 ? r : R * (0.6 + 0.75 * hash(seed + i * 3))) * k; return [x + d * Math.cos(a), y + d * Math.sin(a) * 0.86, 1]; });
  P.fill(ngon(x, y, 120 * k, 14).slice(0, 14), { col: [0.7, 0.66, 0.62], add: 1, soft: 60 * k, wob: 0 });
  P.fill(star(142, 74, 11, 5, 0.2), { col: [3, 3, 2.8], wob: 0 });
  P.fill(star(120, 60, 11, 5, 0.2), { col: "#04000a", wob: 0 });
}
const chips = (P, a, x, y, n, speed, seed) => {
  for (let i = 0; i < n; i++) {
    const th = hash(i + seed) * 6.283, d = speed * (0.3 + hash(i + seed + 9)) * a + 40, s = (8 + 30 * hash(i + seed + 4)) * (1 + a * 2), r = a * 14 * (hash(i) - 0.5) + i, f = 0.35 + 0.65 * Math.abs(Math.cos(r * 1.7));
    const q = Array.from({ length: 6 }, (_, k) => [x + Math.cos(th) * d + s * Math.cos(r + k * 1.047), y + Math.sin(th) * d + s * f * Math.sin(r + k * 1.047), 1]);
    P.fill(q, { col: [1.5, 0.6, 0.05], a1: 0.4, wob: 0 });
    P.line([...q, q[0]], [4, 4], [2.6, 1.4, 0.2], { wob: 0 });
  }
};
function lightning(P, x, y, a) {
  const k = Math.exp(-a * 2.2), grow = outCubic(ramp(0, 0.5, a));
  if (k < 0.05) return;
  for (let i = 0; i < 9; i++) {
    const th = i * 0.698 + hash(i) * 0.5, len = (260 + 420 * hash(i + 4)) * grow, pts = [[x, y]];
    for (let j = 1; j <= 6; j++) { const d = (len * j) / 6, off = (hash(i * 11 + j) - 0.5) * 80; pts.push([x + Math.cos(th) * d - Math.sin(th) * off, y + Math.sin(th) * d * 0.85 + Math.cos(th) * off, 1]); }
    const fork = [pts[3], [pts[3][0] + Math.cos(th + 0.8) * len * 0.22, pts[3][1] + Math.sin(th + 0.8) * len * 0.2], [pts[3][0] + Math.cos(th + 0.55) * len * 0.42, pts[3][1] + Math.sin(th + 0.55) * len * 0.36, 1]];
    for (const [q, w] of [[pts, 12], [fork, 6]]) {
      P.line(q, [w * 2.4 * k, w * k, 0], [1.2, 0.5, 0.04], { add: 1, soft: 14, wob: 1 });
      P.line(q, [w * k, w * 0.5 * k, 0], [3, 2.6, 1.6], { wob: 1.5 });
    }
  }
}
function pillars(F, a, far) {
  F.cels((P) => {
    for (const x of [392, 888]) {
      const h = mix(626, -90, outCubic(far)), q = (w) => [[x - w * 1.5, 630, 1], [x - w * 0.62, 560], [x - w * 0.5, h, 1], [x + w * 0.5, h, 1], [x + w * 0.62, 560], [x + w * 1.5, 630, 1]];
      P.fill(q(62), { col: [0.14, 0.13, 0.36], add: 1, soft: 60, wob: 0 });
      P.fill(q(36), { col: [0.7, 0.75, 1.2], add: 1, soft: 26, wob: 0 });
      P.fill(q(19), { col: [2.6, 2.7, 3], soft: 2, wob: 0.5 });
      for (const s of [-1, 1]) P.line([[x + s * 22, 590], [x + s * 18, h]], [2.4, 2.4], [1.1, 1.3, 2.4], { wob: 0 });
      P.fill(oval(x, 628, 130 * far, 11), { col: [1.8, 1.8, 2.4], add: 1, soft: 14, wob: 0 });
      for (let i = 0; i < 17; i++) {
        const y = 633 + 5.4 * i, w = (30 + 5 * i) * (0.45 + 0.75 * hash(i * 3 + x + Math.floor(a * 10))) * far, dx = 7 * Math.sin(a * 5 + i * 1.7 + x);
        P.line([[x + dx - w, y], [x + dx, y], [x + dx + w, y]], [0, 4.6 - 0.18 * i, 0], [2 - 0.08 * i, 1.7 - 0.085 * i, 2.4 - 0.09 * i], { wob: 0 });
      }
      for (let i = 0; i < 22; i++) { const u = (hash(i + x) + a * (0.16 + 0.2 * hash(i))) % 1, mx = x + (hash(i + x + 7) - 0.5) * 110, y = 624 - 590 * u * far, r = 1.4 + 3 * hash(i + 2) ** 2; P.fill([[mx - r, y], [mx, y - r * 2.6], [mx + r, y], [mx, y + r * 2.6]], { col: [1.9, 2, 2.8], a1: 1 - u, wob: 0 }); }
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
  if (t < BLADE + HOLD) {
    // hook in, drag it apart with the wrists turning, then both fists shut round the foot of what was between them
    const a = t - TEAR, hook = inCubic(ramp(0, 0.05, a)), drag = outCubic(ramp(0.05, 0.16, a)), held = a >= 0.17;
    const x = mix(mix(120, 560, hook), 250, drag), y = mix(mix(690, 520, hook), 590, drag), lean = mix(1.15, -0.25, drag);
    sea(F, t, { hz: 600, glow: 0.8 });
    field(F, t, { at: [640, 345], r: 1600, k: held ? 0.4 : 0.6 + 0.3 * hook });
    F.cels((P) => {
      if (held) { grip(P, t, 0, 0); return; }
      if (drag > 0) { rift(P, 190 * drag); chips(P, a - 0.05, 650, 350, 26, 3400, 60); }
      if (hook > 0.6) burst(P, a - 0.04, 645, 355, 22, 900, [2.6, 1.6, 0.3], 8);
      for (const m of [-1, 1]) {
        const wx = 645 + m * (645 - x);
        if (a < 0.05) P.line([[645 + m * 900, y + 170], [mix(645 + m * 900, wx, 0.6), y + 40], [wx, y]], [0, 150, 210], [0.35, 0.16, 0.6], { a1: 0.55, soft: 26, wob: 0 });
        flipper(P, wx, y, 1.3, -m * lean);
      }
    });
    return { ...LOOK, bloom: 0.66, zoomBlur: 0.06 * (1 - drag) * hook, zoomAt: [0.5, 0.52] };
  }
  const a = t - BLADE, c = a - CONTACT, far = smooth(0.78, 1.15, a), pull = ramp(0.3, 1.3, a), e = mix(pull, smooth(0, 1, pull), 0.5);
  const at = [640, mix(238, 262, e)], size = 720 * (1 + 0.04 * ramp(0, 0.3, a)) * (130 / 750) ** e;
  angel(F, t, { open: 1, wave: c < 0 ? 0 : 80 + 1150 * smooth(0.1, 1.3, c), cam: { x: 752, y: 181, zoom: 1.42 } });
  struck(F, t, { at, size, buckle: c < 0 ? 0 : 0.42 * outBack(ramp(0, 0.12, c)) * (1 - 0.6 * smooth(0.5, 1.2, a)), a });
  if (far > 0) pillars(F, a, far);
  F.cels((P) => {
    const [wx, wy] = at, hole = c < 0 ? 0 : outBack(ramp(0, 0.09, c)) * (size / 750) ** 0.8;
    if (hole > 0) { lightning(P, wx, wy, c * 2.2 + 0.06); burst(P, c, wx, wy, 18, 1100, [2.6, 1.6, 0.4], 11); rip(P, wx, wy, hole); }
    grip(P, t, a, wy);
  });
  return { ...LOOK, bloom: mix(0.6, 0.5, smooth(0, 0.6, a)), flash: c < 0 ? 0 : 0.4 * Math.exp(-c * 14), flashC: [1, 0.96, 0.86], zoomBlur: c < 0 ? 0 : 0.07 * Math.exp(-c * 9), zoomAt: [0.5, 0.6] };
}
// The strip in both fists. a: seconds since the drive began, wound: the height of the eye it goes into
function grip(P, t, a, wound) {
  const k = ramp(0.022, CONTACT, a), up = k * k * (3 - 2 * k), sh = a > CONTACT && a < 0.55 ? 2.6 : 0, beat = Math.floor(t * 24);
  const x = 640 + sh * (hash(beat) * 2 - 1), y = mix(766, 572, up) + sh * (hash(beat + 7) * 2 - 1), s = mix(1.3, 0.9, up), G = y - 62 * s;
  const rod = { x, y, len: mix(610, 640, up), w: 230 * s }, umax = a < 0.022 ? 1 : Math.min(1, (y - mix(y - rod.len, wound + 24, up)) / rod.len);
  const cut = ramp(0.5, 0.92, a) * umax, gone = 520 * inCubic(ramp(0.56, 0.86, a));
  if (cut < umax - 0.02) strip(P, t, { ...rod, u0: cut, u1: umax });
  if (a >= 0.5) crumble(P, a, rod, umax);
  if (gone > 500) return;
  if (k > 0 && k < 1) for (const m of [-1, 1]) for (let i = 0; i < 4; i++) {
    const sx = x + m * (50 + 42 * i) * s;
    P.line([[sx, G + 40], [sx + m * 8, G + 190], [sx + m * 20, G + 420]], [30 - 4 * i, 14, 0], i % 2 ? [1.5, 0.9, 1.8] : [0.45, 0.2, 0.8], { a1: 0.75, soft: 3, wob: 0 });
  }
  fist(P, x, G + 44 * s + gone, s * 1.12, 1);
  fist(P, x, G - 34 * s + gone, s * 1.12, -1);
}

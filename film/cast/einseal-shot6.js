// Shot 6, hand then one huge place: one stroke of chalk on the storm; it closes into a circle, is a black hole, and drinks the storm and its eye.
import { flipper, TIP } from "./einseal.js";
import { storm } from "./einseal-enemy.js";
import { back, tinted } from "./einseal-shot4.js";
import * as K from "./einseal-kit.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const HIT = 0.4;
const C = [640, 318], R = 158, CLOSED = 1.02, GULP = 1.05, SHUT = 0.89, E = [C[0] + 2, C[1] + 4], AXIS = -0.5;
const FULL = [[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]];
// one spiral stroke: a wide curve in from the lower left, meeting the circle along its tangent at the foot, then once round
const LEAD = Array.from({ length: 28 }, (_, i) => { const u = i / 28, v = 1 - u, P = [[40, 640], [250, 770], [440, C[1] + R], [C[0], C[1] + R]]; return [0, 1].map((k) => v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]); });
const STROKE = [...LEAD, ...Array.from({ length: 61 }, (_, i) => { const a = 1.5708 - (i / 60) * 6.42; return [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]; })];
const RUN = STROKE.reduce((s, p, i) => (i ? [...s, s[i - 1] + Math.hypot(p[0] - STROKE[i - 1][0], p[1] - STROKE[i - 1][1])] : [0]), []);
const TAIL = RUN[LEAD.length] / RUN.at(-1); // how much of its length is the way in
const point = (u) => { const d = clamp(u) * RUN.at(-1), i = Math.max(1, RUN.findIndex((v) => v >= d - 1e-6)), k = (d - RUN[i - 1]) / (RUN[i] - RUN[i - 1] || 1); return [mix(STROKE[i - 1][0], STROKE[i][0], k), mix(STROKE[i - 1][1], STROKE[i][1], k)]; };
function ink(P, a, b, w, col, { off = 0, ...o } = {}) {
  if (b - a < 0.01) return;
  const U = Array.from({ length: 90 }, (_, i) => mix(a, b, i / 89));
  P.line(U.map((u) => { const [x, y] = point(u); return [x + off, y + off * 1.3]; }), U.map((u) => w * (0.05 + 0.95 * clamp(u / TAIL) ** 1.6)), col, { wob: 3, tex: 1.2, ...o });
}
function paw(P, x, y, k, t, a = 0, sx = 1) {
  const c = Math.cos(a), s = Math.sin(a);
  P.with((px, py) => { const u = (px - TIP[0] - 8) * k * sx, v = (py - TIP[1] - 10) * k; return [x + c * u - s * v, y + s * u + c * v, k]; }, () => flipper(P, { t, stroke: 0 }));
}
const glowAt = (P, x, y, r, col, a1) => P.fill(K.oval(x, y, r), { col, add: 1, soft: r, a1, wob: 0 });

function swing(t) {
  const coil = smooth(0, 0.24, t) + 0.1 * smooth(0.18, 0.28, t), go = smooth(0.285, 0.4, t);
  return { coil, go, x: mix(mix(770, 340, coil), 770, go), y: mix(mix(240, 470, coil), 210, go), turn: mix(mix(0.2, -0.72, coil), 0.4, go) };
}
function wind(F, t) {
  const { coil, go, x: sx, y: sy, turn } = swing(t), c1 = Math.min(1, coil), tremble = c1 * (1 - go) * 5 * Math.sin(t * 160), x = sx + tremble, y = sy - tremble * 0.6;
  const cam = { x: mix(640, 606, c1) + 90 * go, y: 360 - 24 * go, zoom: mix(1.04, 1.2, c1) + 0.08 * go, roll: mix(-0.01, 0.09, c1) - 0.17 * go };
  storm(F, t + 3, { cam: { x: 770, y: 300, zoom: 1.2 + 0.08 * c1 }, planets: false });
  F.cels((P) => {
    P.fill(FULL, { col: "#07040f", a1: 0.55 * c1, wob: 0 });
    for (let i = 0; i < 54; i++) { const h = (k) => hash(i * 7 + k + 30), u = (h(1) + t * (1.6 + h(2))) % 1, a = h(3) * 6.2832, r = 560 * (1 - u * u) + 30, L = 20 + 130 * u * u; P.line([[x + (r + L) * Math.cos(a), y + (r + L) * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]], [0, 1.5 + 5 * h(4), 0], i % 3 ? "#ffdf9a" : "#ffffff", { a1: c1 * (1 - go) * u, wob: 0.5 }); }
    for (let k = 0; k < 2; k++) { const u = (t * 4.2 + k * 0.5) % 1, r = 330 * (1 - u) + 50; P.line(K.oval(x, y, r, r, 48).concat([[x + r, y]]), [8 * u, 8 * u], "#ffd27a", { a1: u * c1 * (1 - go), wob: 2 }); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + t * 0.7, L = (240 + 320 * hash(i)) * c1; P.line([[x, y], [x + L * Math.cos(a), y + L * Math.sin(a)]], [10 + 16 * hash(i + 4), 0], [1.5, 1.05, 0.45], { add: 1, soft: 9, a1: 0.34 * c1 * (1 - go), wob: 0 }); }
    glowAt(P, x, y, 90 + 80 * c1, [1.5, 1.0, 0.35], 0.6 * c1);
    const v = ramp(0.285, 0.37, t);
    if (v > 0) {
      const at = (u) => { const s = swing(0.285 + (t - 0.285) * u); return [s.x, s.y]; }, arc = Array.from({ length: 16 }, (_, i) => at(i / 15)), w = outCubic(v * 1.4);
      const fan = (dx, dy) => arc.map(([px, py], i) => [px + dx * (i / 15), py + dy * (i / 15) - 70 * Math.sin((3.14 * i) / 15)]);
      P.line(fan(0, 0), [0, 80 * w, 200 * w], "#8a6cf0", { a1: 0.8, wob: 9, tex: 0.9 });
      P.line(fan(0, 0), [0, 50 * w, 120 * w], "#ffd58a", { wob: 5, tex: 0.8 });
      P.line(fan(0, 0), [0, 20 * w, 58 * w], "#fffdf2", { wob: 2 });
      for (let k = -3; k <= 3; k++) P.line(fan(k * 44 * w, k * 30 * w), [0, 2 + Math.abs(k), 7 - Math.abs(k)], "#ffffff", { a1: 0.85 * w, wob: 1 });
      for (let g = 3; g >= 1; g--) { const s = swing(t - g * 0.014); paw(tinted(P, "#fff0c0", 0.75), s.x, s.y, 2.15, 0, s.turn); }
    }
    paw(P, x, y, 2.15, twos(t), turn, 1 + 0.3 * go);
    glowAt(P, x, y, 30 + 46 * c1, [1.8, 1.4, 0.6], c1);
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.5 + t * 2, L = 170 * c1 * (1 + 0.25 * Math.sin(t * 70)); P.line([[x - L * Math.cos(a), y - L * Math.sin(a)], [x, y], [x + L * Math.cos(a), y + L * Math.sin(a)]], [0, 9 * c1, 0], "#fff6dc", { add: 0.8, a1: 1 - go, wob: 0 }); }
  }, cam);
  F.cels((P) => K.dust(P, t * 3, { n: 60, big: 9, seed: 33, speed: -3 }));
  return { ...K.LOOK, vig: 0.72, bloom: 0.55, knee: 0.92, flash: 0.3 * (1 - smooth(0, 0.1, t)), zoomBlur: 0.09 * go, zoomAt: [x / 1280, 1 - y / 720] };
}
// the half of a shape on one side of the line through E, then slid away from it
const half = (q, side, gap) => {
  const n = [-Math.sin(AXIS) * side, Math.cos(AXIS) * side], d = (p) => (p[0] - E[0]) * n[0] + (p[1] - E[1]) * n[1], out = [];
  q.forEach((p, i) => { const r = q[(i + 1) % q.length], a = d(p), b = d(r); if (a >= 0) out.push(p); if (a >= 0 !== b >= 0) { const k = a / (a - b); out.push([mix(p[0], r[0], k), mix(p[1], r[1], k), 1]); } });
  return out.map(([x, y, c]) => [x + n[0] * gap, y + n[1] * gap, c ?? 0]);
};
const almond = (k = 1) => [[-118, 8, 1], [-74, -28], [-20, -46], [38, -44], [84, -26], [122, -14, 1], [82, 18], [30, 36], [-28, 40], [-78, 30]].map(([x, y, c]) => [E[0] + x * k, E[1] + y * k, c ?? 0]);
const lashes = (P, col, gap, side) => { for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832 + 0.1, x = E[0] + 104 * Math.cos(a), y = E[1] + 46 * Math.sin(a), n = [-Math.sin(AXIS) * side, Math.cos(AXIS) * side]; if (((x - E[0]) * n[0] + (y - E[1]) * n[1]) < 8) continue; const k = 1 + 0.6 * hash(i + 4); P.line([[x + n[0] * gap, y + n[1] * gap], [x + n[0] * gap + 34 * k * Math.cos(a - 0.3), y + n[1] * gap + 30 * k * Math.sin(a - 0.3)], [x + n[0] * gap + 50 * k * Math.cos(a - 0.7), y + n[1] * gap + 44 * k * Math.sin(a - 0.7)]], [11, 6, 0], col, { wob: 2 }); } };
function splitEye(P, t) {
  const gap = 33 * outCubic(ramp(0.48, 0.58, t)), crack = ramp(0.48, 0.56, t), gone = smooth(0.7, 0.85, t);
  if (gone >= 1) return;
  const cut = (u, v = 0) => [E[0] + Math.cos(AXIS) * u - Math.sin(AXIS) * v, E[1] + Math.sin(AXIS) * u + Math.cos(AXIS) * v];
  if (gap > 0) P.fill([cut(-165), cut(-90, gap + 12), cut(90, gap + 12), cut(165), cut(90, -gap - 12), cut(-90, -gap - 12)], { col: "#05020b", a1: 1 - gone, soft: 5, wob: 3 });
  for (const side of [-1, 1]) {
    lashes(P, "#e9e4ff", gap, side);
    P.fill(half(K.oval(E[0], E[1], 128, 74, 36), side, gap), { col: "#06030e", a1: 1 - gone, wob: 2 });
    const slit = half(almond(), side, gap);
    P.fill(slit, { col: [0.45, 0.16, 1.3], add: 1, soft: 34, a1: 0.8 * (1 - gone) });
    P.fill(slit, { col: [1.45, 1.3, 1.7], col2: "#8a4ce8", grad: [E[0], E[1] + 36, E[0], E[1] - 40], hard: 0.4, tex: 0.7, wob: 2, a1: 1 - gone });
    P.fill(half(K.oval(E[0], E[1], 36, 42, 28), side, gap), { col: "#2a1260", a1: 1 - gone, wob: 2 });
    P.fill(half(K.oval(E[0], E[1], 14, 30, 20), side, gap), { col: "#06030e", a1: 1 - gone, wob: 1 });
    if (crack > 0) {
      const n = [-Math.sin(AXIS) * side, Math.cos(AXIS) * side], m = (u, v) => [E[0] + Math.cos(AXIS) * u + n[0] * (v + gap), E[1] + Math.sin(AXIS) * u + n[1] * (v + gap)];
      P.line([m(-118, 1), m(-40, 3), m(10, 0), m(60, 4), m(118, 1)], [0, 7 * (1 - gone), 4, 7 * (1 - gone), 0], [2.0, 1.5, 0.6], { wob: 3 });
      for (const q of [[[2, 2], [-9, 14], [4, 22], [-6, 40 * crack]], [[-4, 4], [-22, 12], [-26, 26 * crack]], [[6, 3], [18, 17], [13, 24], [30, 34 * crack]]]) P.line(q.map(([u, v]) => m(u, v)), q.map((_, i) => 4.4 * (1 - i / q.length)), "#ffffff", { a1: 1 - gone, wob: 0.6 });
    }
  }
}
function shards(P, t) {
  const a = t - 0.48;
  if (a < 0 || a > 0.38) return;
  for (let i = 0; i < 44; i++) {
    const th = AXIS + (i % 2 ? 1.5708 : -1.5708) + (hash(i + 21) - 0.5) * 3.4, d = 20 + (260 + 1500 * hash(i + 22)) * a, r = (5 + 26 * hash(i + 23) ** 2) * (0.5 + 4 * a), spin = th + a * 14 * (hash(i + 24) - 0.5);
    const x = E[0] + d * Math.cos(th), y = E[1] + d * 0.8 * Math.sin(th), at = (da, k) => [x + r * k * Math.cos(spin + da), y + r * k * Math.sin(spin + da), 1];
    P.fill([at(0, 1.5), at(2.3, 0.55), at(4.1, 0.8)], { col: i % 3 ? "#9a6cf0" : "#f6f2ff", ink: "#0b0814", inkW: 2.4, a1: 1 - smooth(0.24, 0.38, a), soft: hash(i + 23) > 0.8 ? 5 : 0, wob: 0 });
  }
}
// on the two flat drawings of the blow: the eye as one solid black shape, so that the target reads
export function target(F) {
  F.cels((P) => { lashes(P, "#0b0814", 0, 1); lashes(P, "#0b0814", 0, -1); P.fill(almond(1.2), { col: "#0b0814", wob: 2 }); P.fill(K.oval(E[0] + 30, E[1] - 14, 13, 11), { col: "#fff6dc", wob: 1 }); }, { x: 640, y: 360, zoom: 1.18, roll: -0.05 });
}
function cut(F, t) {
  const a = t - HIT, close = outCubic(ramp(HIT, CLOSED, t)), cam = { x: 640, y: 360, zoom: 1.02 + 0.16 * Math.exp(-a * 6) + 0.1 * inCubic(ramp(HIT, CLOSED, t)), roll: -0.05 * Math.exp(-a * 5) + 0.03 * close };
  storm(F, HIT + 3 + a * 0.3, { cam: { x: 770, y: 300, zoom: 1.2 + 0.1 * a }, planets: false, eyeless: true });
  const u = mix(0.47, 1, outCubic(ramp(HIT, SHUT, t))), w = mix(44, 26, close), [hx, hy] = point(u), [qx, qy] = point(u - 0.02), dir = Math.atan2(hy - qy, hx - qx);
  const burn = smooth(HIT + 0.06, 0.79, t), from = TAIL * burn * 1.02, black = smooth(0.66, 0.84, t), flare = t >= 0.94 ? 1 : 0;
  F.cels((P) => {
    P.fill(FULL, { col: "#07040f", a1: 0.3 + 0.35 * close, wob: 0 });
    K.dust(P, t * 2, { n: 60, big: 7, seed: 37, speed: 2 });
    glowAt(P, C[0], C[1], 420, [0.75, 0.46, 0.14], (0.16 + 0.5 * Math.exp(-a * 9)) * (1 - black));
    for (let k = 0; k < 3; k++) { const e = ramp(0.07 * k, 0.45 + 0.1 * k, a); if (e > 0 && e < 1) { const r = 80 + 900 * outCubic(e); P.line(K.oval(560, 400, r, r * 0.8, 70).concat([[560 + r, 400]]), [26 * (1 - e), 26 * (1 - e)], k % 2 ? "#b69cff" : "#fff6dc", { wob: 14, tex: 1 }); } }
    for (let j = 0; j < 46; j++) { const th = hash(j + 3) * 6.2832, r0 = 170 + 620 * outCubic(a * 1.7) * (0.5 + hash(j + 7)), L = 60 + 260 * hash(j + 11); P.line([[560 + r0 * Math.cos(th), 400 + r0 * Math.sin(th)], [560 + (r0 + L) * Math.cos(th), 400 + (r0 + L) * Math.sin(th)]], [0, 3 + 12 * hash(j + 9) ** 2, 0], j % 3 === 0 ? "#08050f" : j % 3 === 1 ? "#e9e4ff" : "#8d7cc8", { a1: 1 - smooth(0.15, 0.55, a), wob: 3, tex: 1 }); }
    splitEye(P, t);
    shards(P, t);
    burst(P, a, 560, 420, 34, 1100, [1.9, 1.5, 0.7], 5); burst(P, a - 0.05, 640, 320, 24, 800, "#ffffff", 19);
    ink(P, from, u, w * 2.8, "#ffb840", { add: 0.85, soft: w * 1.6, a1: 0.34 + 0.4 * flare, tex: 0 });
    ink(P, from, u, w, "#fff6dc");
    ink(P, from, u, w * 0.3, K.GOLD, { off: 14, wob: 4 });
    ink(P, from, u, w * 0.16, "#c9b8ff", { off: -13, wob: 4 });
    if (flare) { const q = K.oval(C[0], C[1], R, R, 60); q.push(q[0]); P.line(q, [w * 4, w * 4], [1.6, 1.1, 0.4], { add: 1, soft: w * 2.4, a1: 0.8, wob: 0 }); P.line(q, [w * 1.25, w * 1.25], [2.0, 1.8, 1.4], { wob: 2 }); }
    if (burn > 0 && t < 0.86) for (let j = 0; j < 70; j++) {
      const h = (k) => hash(j * 7 + k + 300), when = (j / 70), age = (burn - when) * 0.36 + 0.02;
      if (age <= 0 || age > 0.24) continue;
      const [x, y] = point(TAIL * when), v = 60 + 420 * h(1), th = 6.2832 * h(2), r = (2 + 7 * h(3) ** 2) * (1 - age / 0.24), X = x + Math.cos(th) * v * age + 30 * (h(4) - 0.5), Y = y + Math.sin(th) * v * age + 500 * age * age + 30 * (h(5) - 0.5);
      P.fill([[X - r * 1.8, Y, 1], [X, Y - r * 0.7], [X + r * 1.8, Y, 1], [X, Y + r * 0.7]], { col: j % 3 ? [1.7, 1.25, 0.45] : "#efeaff", wob: 0 });
    }
    if (burn > 0 && burn < 1) { const [x, y] = point(from); glowAt(P, x, y, 50, [1.6, 1.1, 0.35], 0.8); }
    if (t < SHUT) {
      glowAt(P, hx, hy, 90, [1.8, 1.35, 0.5], 0.9);
      for (let j = 0; j < 30; j++) { const s = (hash(j + 61) + t * (3 + 2 * hash(j + 62))) % 1, th = dir + Math.PI + (hash(j + 63) - 0.5) * 1.7, r = 20 + 230 * s, L = 30 * (1 - s) + 8; P.line([[hx + r * Math.cos(th), hy + r * Math.sin(th) + 90 * s * s], [hx + (r + L) * Math.cos(th), hy + (r + L) * Math.sin(th) + 90 * s * s + 6]], [0, 5 * (1 - s), 0], j % 3 ? "#ffd27a" : "#ffffff", { wob: 0 }); }
      P.fill(K.oval(hx, hy, 17), { col: [2.2, 2, 1.5], soft: 7, wob: 0 });
    }
    // inside the ring is pure black, over every glow, the flare's too
    if (black > 0) P.fill(K.oval(C[0], C[1], R - w * 0.62, R - w * 0.62, 60), { col: "#000000", a1: black, soft: 3, wob: 0 });
    const [sx, sy] = point(0.47), out = ramp(HIT + 0.02, HIT + 0.16, t) ** 2;
    if (out < 1) paw(P, mix(sx + 30, 1560, out), mix(sy, 900, out), 2.1, twos(t), 0.3 + 0.5 * out);
  }, cam);
  return { ...K.LOOK, bloom: mix(0.6, 0.22, black), knee: 0.9, fringe: 0.006 * Math.exp(-a * 5) + 0.002, zoomBlur: 0.05 * Math.exp(-a * 12) };
}
// the storm keeps out of the lower right, where line 3 sits
const clear = (pts, w) => pts.map(([x, y], j) => { const f = (j / (pts.length - 1)) * (w.length - 1), i = Math.min(w.length - 2, Math.floor(f)); return mix(w[i], w[i + 1], f - i) * (1 - smooth(560, 690, x) * smooth(390, 470, y)); });
function caught(P, a, t, c, r) {
  const u = ramp(0.08, GULP, a);
  if (u >= 1) return;
  const at = (v) => { const th = -0.75 + 5.4 * v ** 1.6, d = mix(470, r * 0.55, v ** 1.7); return [c[0] + d * Math.cos(th) * 1.12, c[1] + d * Math.sin(th) * (Math.sin(th) > 0 ? 0.55 : 0.74)]; };
  const tail = (w, off, col, o) => { const q = Array.from({ length: 24 }, (_, i) => { const v = Math.max(0, u - 0.42 * (1 - i / 23)), [x, y] = at(v), j = off * (1 - i / 23); return [x + j * Math.cos(i * 0.9 + off), y + j * Math.sin(i * 1.3 + off)]; }); P.line(q, clear(q, [0, w * 0.5, w]), col, { wob: 5, tex: 1, ...o }); };
  const size = mix(1.15, 0.22, u ** 1.4);
  tail(120 * size, 0, "#08050f", {}); tail(70 * size, 50 * size, "#8a6ce8", { a1: 0.85 }); tail(12 * size, 80 * size, "#efeaff", {}); tail(8 * size, -90 * size, "#cfc6ee", {}); tail(30 * size, -34 * size, "#08050f", {});
  const [x, y] = at(u), [px, py] = at(Math.max(0, u - 0.03)), th = Math.atan2(y - py, x - px), long = size * (1 + 1.3 * u * u), cs = Math.cos(th), sn = Math.sin(th);
  P.with((qx, qy) => { const X = (qx - 0) * long, Y = qy * size * (1 - 0.35 * u); return [x + cs * X - sn * Y, y + sn * X + cs * Y, size]; }, () => {
    for (let i = 0; i < 18; i++) { const b = (i / 18) * 6.2832, k = 1 + 0.4 * hash(i + Math.floor(t * 12)); P.line([[96 * Math.cos(b), 56 * Math.sin(b)], [134 * k * Math.cos(b - 0.25), 88 * k * Math.sin(b - 0.25)], [150 * k * Math.cos(b - 0.55), 96 * k * Math.sin(b - 0.55)]], [14, 8, 0], i % 3 ? "#08050f" : "#e9e4ff", { wob: 3 }); }
    P.fill(K.oval(0, 0, 112, 68, 30), { col: "#06030e", wob: 6 });
    const slit = [[-98, 8, 1], [-42, -30], [30, -34], [102, -10, 1], [40, 30], [-36, 34]];
    P.fill(slit, { col: [0.45, 0.16, 1.3], add: 1, soft: 40, a1: 0.9 });
    P.fill(slit, { col: [1.45, 1.3, 1.7], col2: "#8a4ce8", grad: [0, 26, 0, -28], hard: 0.4, tex: 0.7, wob: 4 });
    P.fill(K.oval(12, -2, 24, 30), { col: "#2a1260", clip: slit });
    P.fill(K.oval(14, -2, 9, 18), { col: "#06030e", clip: slit });
  });
}
function hole(F, t) {
  const a = t - CLOSED, end = smooth(1.17, 1.54, a), gulp = a - GULP, pinch = Math.exp(-(((gulp + 0.01) / 0.07) ** 2)), swell = gulp > 0 ? Math.exp(-(((gulp - 0.14) / 0.07) ** 2)) : 0;
  const c = [mix(C[0], 636, end), mix(C[1], 396, end)], punch = gulp > 0 ? Math.exp(-gulp * 8) : 0;
  const cam = { x: 640, y: mix(330, 366, smooth(0, 1.4, a)), zoom: mix(mix(1.2, 0.98, outCubic(a / 0.9)), 1.14, inCubic(ramp(0.55, GULP, a))) * (1 - smooth(GULP, 1.3, a)) + smooth(GULP, 1.3, a) * 1 + 0.07 * punch, roll: mix(0.06, -0.14, smooth(0, GULP, a)) * (1 - smooth(GULP, 1.5, a)) };
  const r = R * (0.9 + 0.1 * outBack(ramp(0, 0.28, a))) * (1 + 0.12 * smooth(0.6, 1, a) - 0.24 * pinch + 0.2 * swell) * (1 - smooth(0.1, 0.8, end));
  K.hole(F, t, cam, end > 0.75 ? -5000 : c[0], c[1], Math.max(1, r), 1 - smooth(0.5, 1.05, a));
  F.cels((P) => {
    for (let i = 0; i < 9; i++) {
      const h = (k) => hash(i * 19 + k + 7), u = ramp(0.03 * i, 0.72 + 0.048 * i, a);
      if (u >= 1) continue;
      const th = i * 2.4 + 4.6 * u * u + a * 1.2, outer = mix(900 + 320 * h(1), r, inCubic(u)), inner = mix(r * (1.7 + 2.4 * h(2)), r * 0.98, outCubic(u));
      const arm = (dt, dr) => Array.from({ length: 22 }, (_, j) => { const v = j / 21, d = mix(inner, outer, v) + dr + 9 * (hash(i * 31 + j + Math.floor(t * 12)) - 0.5), b = th - v * (1.5 + 1.4 * u) + dt; return [c[0] + d * Math.cos(b), c[1] + d * 0.8 * Math.sin(b)]; });
      const w = (40 + 84 * h(3)) * (1 - 0.6 * u), o = { a1: 0.95 * (1 - u * u * u), wob: 6, tex: 1.1 };
      const lay = (q, ws, col) => P.line(q, clear(q, ws), col, o);
      lay(arm(0, 0), [0, w, w * 0.8, 0], i % 3 === 0 ? "#08050f" : i % 3 === 1 ? "#7a62c8" : "#d9d2f4");
      lay(arm(0.04, w * 0.36), [0, w * 0.14, w * 0.2, 0], "#f6f3ff");
      lay(arm(-0.05, -w * 0.42), [0, w * 0.1, w * 0.12, 0], "#08050f");
    }
    caught(P, a, t, c, r);
    burst(P, a, c[0], c[1], 26, 1200, [1.8, 1.4, 0.6], 29);
    if (gulp > 0) {
      for (const [lag, col, w] of [[0, [1.9, 1.45, 0.6], 40], [0.07, "#b69cff", 24], [0.14, "#fff6dc", 10]]) { const e = ramp(lag, lag + 0.42, gulp); if (e > 0 && e < 1) { const rr = r + 900 * outCubic(e); const ringAt = K.oval(c[0], c[1], rr, rr * 0.72, 80).concat([[c[0] + rr, c[1]]]); P.line(ringAt, [w * (1 - e), w * (1 - e)], col, { add: 0.8, soft: w * (1 - e) * 0.8 + 1, a1: 0.75, wob: 8 }); P.line(ringAt, [3 * (1 - e), 3 * (1 - e)], "#fff8e4", { a1: 1 - e, wob: 3 }); } }
      for (let i = 0; i < 40; i++) { const th = hash(i + 5) * 6.2832, d = 140 + 800 * outCubic(gulp * 1.8) * (0.4 + hash(i + 6)), L = 90 * (1 - ramp(0, 0.45, gulp)); P.line([[c[0] + d * Math.cos(th), c[1] + d * 0.8 * Math.sin(th)], [c[0] + (d + L) * Math.cos(th), c[1] + (d + L) * 0.8 * Math.sin(th)]], [0, 4, 0], i % 3 ? "#ffd58a" : "#ffffff", { a1: 1 - ramp(0.1, 0.5, gulp), wob: 0 }); }
    }
    if (end > 0) {
      glowAt(P, c[0], c[1], 280, [0.55, 0.34, 0.1], 0.5 * end);
      K.band(P, K.loop3(c[0], c[1], mix(70, 186, outBack(end)), mix(1.5, 1.22, end), 0.1 + 0.16 * Math.sin(t * 1.1) * (1 - end), -0.1 * end), 34 * mix(0.5, 1, end), { a1: end });
    }
  }, cam);
  const lift = 30 * (1 - outCubic(ramp(0, 0.5, a)));
  F.cels((P) => P.with((x, y) => [262 + (x - 640) * 0.825, 402 + lift + (y - 230) * 0.825, 0.825], () => back(tinted(P, "#08050f", 0.66, "#ffc45a"), { t: twos(t), blow: [mix(60, 18, end) + 40 * punch + 7 * Math.sin(twos(t) * 15), mix(-30, -8, end)], gold: true })));
  F.cels((P) => K.dust(P, t, { n: 70, big: 6, seed: 71, speed: 0.6 }));
  return { ...K.LOOK, bloom: 0.65 - 0.1 * end, knee: 0.86, vig: 0.54, fringe: 0.004 + 0.008 * punch, zoomBlur: 0.015 * Math.exp(-a * 7), zoomAt: [c[0] / 1280, 1 - c[1] / 720] };
}
export function shot6(F, t) {
  return t < HIT ? wind(F, t) : t < CLOSED ? cut(F, t) : hole(F, t);
}

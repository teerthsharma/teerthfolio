// MIRAGE's black folding fan and the pale hand that holds it.
import { mix } from "../painter.js";

const INK = "#0a080d";
const SKIN = { base: "#dedadb", shade: "#96919f" };

// pivot at (x, y); dir: where the middle of the fan points (-PI/2 is up); open 0 (shut) .. 1
export function fan(P, { x = 640, y = 360, r = 200, dir = -Math.PI / 2, open = 1, glow = 0, edge = "#f2f0ee" } = {}) {
  const k = r / 200, at = (a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  const corner = (a, d) => [...at(a, d), 1];
  if (open < 0.08) {
    const n = dir + Math.PI / 2, w = (d, s) => [at(dir, d)[0] + Math.cos(n) * s, at(dir, d)[1] + Math.sin(n) * s, 1];
    const q = [w(-0.12 * r, -5 * k), w(r, -11 * k), w(r, 11 * k), w(-0.12 * r, 5 * k)];
    P.fill(q, { col: INK, ink: INK, inkW: 4 * k, wob: 0.3 });
    for (const s of [-6, 0, 5]) P.line([w(0, s * 0.4 * k), w(0.98 * r, s * k)], [0, (s ? 1.6 : 2.6) * k, 1.6 * k], edge, { a1: s ? 0.6 : 0.95, wob: 0.2 });
    P.fill(Array.from({ length: 8 }, (_, i) => at((i / 8) * 6.283, 5 * k)), { col: edge, ink: INK, inkW: 2 * k });
    return;
  }
  const N = 10, spread = 2.55 * open, a = (i) => dir - spread / 2 + (spread * i) / N;
  const tips = Array.from({ length: N * 2 + 1 }, (_, i) => corner(a(i / 2), i % 2 ? r * 0.955 : r));
  const inner = Array.from({ length: N + 1 }, (_, i) => corner(a(N - i), r * 0.4));
  const paper = [...tips, ...inner];
  P.fill(paper, { col: "#100e15", ink: INK, inkW: 5.5 * k, inkV: 0.5, tex: 0.3, wob: 0.3 });
  // pleats: one face of each fold takes the light
  for (let i = 0; i < N; i++) {
    P.fill([corner(a(i), r), corner(a(i + 0.5), r * 0.955), corner(a(i + 0.5), r * 0.4), corner(a(i), r * 0.4)], { col: "#35323f", col2: "#1a1822", grad: [...at(a(i), r), ...at(a(i), r * 0.4)], clip: undefined, wob: 0.2 });
    P.line([at(a(i + 0.5), r * 0.41), at(a(i + 0.5), r * 0.95)], [1.2 * k, 1.8 * k], "#000000", { wob: 0.2 });
  }
  P.line(tips.map((p) => [p[0], p[1], 1]), [3.6 * k, 3.6 * k], edge, { wob: 0.2, step: 40 });
  P.line(inner.map((p) => [p[0], p[1], 1]), [1.8 * k, 1.8 * k], edge, { a1: 0.7, wob: 0.2, step: 40 });
  // the sign on the paper: a room inside a room inside a room, each set deeper toward the pivot
  const c = [0.745, 0.715, 0.69, 0.668], s = [0.14, 0.098, 0.062, 0.03];
  c.forEach((d, j) => {
    const m = at(dir, r * d), h = r * s[j], cs = Math.cos(dir), sn = Math.sin(dir);
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([u, v]) => [m[0] + (u * cs - v * sn) * h, m[1] + (u * sn + v * cs) * h, 1]);
    P.line(q, [(2.8 - j * 0.45) * k, (2.8 - j * 0.45) * k], glow > 0 ? [1 + glow, 1 + glow, 1 + glow] : edge, { a1: 1 - j * 0.12, wob: 0.15, step: 40 });
  });
  // ribs below the paper, the two guard sticks over everything
  for (let i = 1; i < N; i++) { const q = [at(a(i), 0), at(a(i), r * 0.42)]; P.line(q, [7 * k, 7 * k], INK, { wob: 0.2 }); P.line(q, [0, 1.8 * k, 1.4 * k], edge, { a1: 0.55, wob: 0.2 }); }
  for (const [i, s2] of [[0, 1], [N, -1]]) {
    const q = [at(a(i), -r * 0.1), at(a(i) + s2 * 0.012, r * 0.5), at(a(i), r * 1.015)];
    P.line(q, [11 * k, 13 * k, 7 * k], INK, { wob: 0.2 });
    P.line(q, [1 * k, 3 * k, 2 * k], edge, { a1: 0.85, wob: 0.2 });
  }
  if (glow > 0) P.line(tips.map((p) => [p[0], p[1], 1]), [16 * k, 16 * k], [1.3, 1.3, 1.45], { add: 1, soft: 14 * k, a1: mix(0, 0.45, Math.min(1, glow)), wob: 0, step: 40 });
  P.fill(Array.from({ length: 10 }, (_, i) => at((i / 10) * 6.283, 8 * k)), { col: edge, ink: INK, inkW: 2.4 * k });
}

// local shapes: the pivot the fingers close on is (0, 0), the wrist runs down +y
const BACK = [[-28, 6], [-12, -12], [14, -10], [30, 6], [36, 34], [24, 62], [20, 112, 1], [-30, 112, 1], [-30, 66], [-38, 36]];
const FINGER = [[-8, -10], [10, -20], [34, -15], [44, -3], [34, 5], [16, 0], [-6, 4]];
const THUMB = [[-36, 46], [-36, 16], [-22, -8], [-4, -22], [8, -21], [7, -8], [-9, 3], [-15, 20], [-13, 48]];

// k: size (1 suits a bust); a: roll in radians; flip: mirror for the other hand
export function fanHand(P, { x = 640, y = 360, k = 1, a = 0, flip = false } = {}) {
  const c = Math.cos(a), s = Math.sin(a), m = flip ? -1 : 1;
  const q = (pts, dx = 0, dy = 0) => pts.map(([u, v, h]) => { const U = (u + dx) * m * k, V = (v + dy) * k; return [x + U * c - V * s, y + U * s + V * c, h]; });
  const o = { col: SKIN.base, shade: SKIN.shade, shadeW: 12 * k, ink: INK, inkW: 3.4 * Math.sqrt(k), inkV: 0.7, tex: 0.15, wob: 0.4 };
  P.fill(q(BACK), o);
  P.line(q([[8, 18], [20, 40], [16, 62]]), [0, 1.8 * k, 0], INK, { a1: 0.6 });
  [[0, 0, 1], [3, 16, 1], [2, 31, 0.96], [-2, 45, 0.86]].forEach(([dx, dy, w]) => P.fill(q(FINGER.map(([u, v]) => [u * w, v * w]), dx, dy), o));
  P.fill(q(THUMB), o);
  P.fill(q([[-7, -19], [3, -19], [3, -11], [-8, -7]]), { col: "#f4f1f2", ink: INK, inkW: 1.4 * Math.sqrt(k), wob: 0.2 });
  P.line(q([[-30, 30], [-22, 12], [-14, 6]]), [0, 1.8 * k, 0], INK, { a1: 0.7 });
}

// two fingers held straight, the rest folded: the gesture that creases the air. The fingers run along -y, the wrist along +y
const PALM = [[-20, 10], [-18, -16], [4, -22], [22, -12], [26, 14], [18, 40], [14, 64, 1], [-20, 64, 1], [-20, 36]];
const UP = [[-18, -10], [-18, -46], [-14, -74], [-8, -78], [-4, -72], [-4, -44], [-2, -14]];
export function swordFingers(P, { x = 640, y = 360, k = 1, a = 0, flip = false } = {}) {
  const c = Math.cos(a), s = Math.sin(a), m = flip ? -1 : 1;
  const q = (pts, dx = 0, dy = 0) => pts.map(([u, v, h]) => { const U = (u + dx) * m * k, V = (v + dy) * k; return [x + U * c - V * s, y + U * s + V * c, h]; });
  const o = { col: SKIN.base, shade: SKIN.shade, shadeW: 9 * k, ink: INK, inkW: 3.2 * Math.sqrt(k), inkV: 0.7, wob: 0.4 };
  P.fill(q(UP, 1, 0), o);
  P.fill(q(UP, 15, 2), o);
  P.fill(q(PALM), o);
  for (const dy of [0, 13]) P.fill(q([[4, -14], [20, -16], [27, -7], [18, -1], [3, -2]], 0, dy), o);
  P.fill(q([[-24, 30], [-24, 6], [-12, -8], [6, -4], [8, 6], [-6, 8], [-10, 22], [-10, 36]]), o);
}

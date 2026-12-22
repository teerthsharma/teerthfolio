// MIRAGE's black folding fan and the pale hand that holds it.
import { mix } from "../painter.js";

const INK = "#0a080d";
const SKIN = { base: "#efe9e5", shade: "#b4acb4" };

// pivot at (x, y); dir: where the middle of the fan points (-PI/2 is up); open 0 (shut) .. 1
export function fan(P, { x = 640, y = 360, r = 200, dir = -Math.PI / 2, open = 1, glow = 0, edge = "#f2f0ee", thick = 1 } = {}) {
  const k = r / 200, at = (a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  const corner = (a, d) => [...at(a, d), 1];
  if (open < 0.08) {
    const n = dir + Math.PI / 2, w = (d, s) => [at(dir, d)[0] + Math.cos(n) * s * thick, at(dir, d)[1] + Math.sin(n) * s * thick, 1];
    const q = [w(-0.12 * r, -5 * k), w(r, -11 * k), w(r, 11 * k), w(-0.12 * r, 5 * k)];
    P.fill(q, { col: INK, ink: INK, inkW: 4 * k, wob: 0.3 });
    for (const s of [-6, 0, 5]) P.line([w(0, s * 0.4 * k), w(0.98 * r, s * k)], [0, (s ? 1.6 : 2.6) * k, 1.6 * k], edge, { a1: s ? 0.6 : 0.95, wob: 0.2 });
    // held large, the far end of the folded paper catches the light
    if (thick > 2) P.line([w(r * 0.99, -11 * k), w(r * 1.04, 0), w(r * 0.99, 11 * k)], [5 * k, 5 * k], edge, { wob: 0.2 });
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

// A flipper mitt, round and in one piece. The pivot it closes on is (0, 0), the wrist runs down +y
const MITT = [[-30, -6], [-12, -22], [12, -26], [32, -18], [44, -2], [43, 20], [32, 38], [23, 58], [21, 112, 1], [-29, 112, 1], [-31, 60], [-40, 36], [-40, 10]];
const THUMB = [[-36, 36], [-37, 16], [-25, 1], [-6, -10], [10, -10], [17, 0], [8, 9], [-8, 11], [-15, 22], [-19, 38]];

// k: size (1 suits a bust); a: roll in radians; flip: mirror for the other hand; bend: the wrist leaves sideways; skin: fur tones
export function fanHand(P, { x = 640, y = 360, k = 1, a = 0, flip = false, bend = 0, skin = SKIN } = {}) {
  const c = Math.cos(a), s = Math.sin(a), m = flip ? -1 : 1;
  const q = (pts) => pts.map(([u, v, h]) => { const U = (u + bend * Math.max(0, v - 40)) * m * k, V = v * k; return [x + U * c - V * s, y + U * s + V * c, h]; });
  const o = { col: skin.base, shade: skin.shade, shadeW: 14 * k, ink: INK, inkW: 3.8 * Math.sqrt(k), inkV: 0.6, tex: 0.12, wob: 0.3 };
  P.fill(q(MITT), o);
  // the curled toes of the flipper, wrapped round what it holds
  for (const [dy, x0] of [[0, 18], [15, 16], [29, 13]]) P.line(q([[x0, -8 + dy], [x0 + 14, -7 + dy], [42 - dy * 0.3, 3 + dy]]), [0, 2.4 * k, 1.4 * k], INK, { a1: 0.9 });
  P.fill(q(THUMB), { ...o, shadeW: 8 * k });
}

// a hand at rest, palm down: the fingers as one mass and the thumb apart. The fingers run along +y from the wrist
const MASS = [[-15, -4], [15, -4], [21, 18], [19, 40], [12, 58], [3, 66], [-3, 58], [-10, 64], [-18, 56], [-21, 36], [-20, 14]];
const APART = [[12, 2], [27, 14], [35, 34], [33, 45], [26, 43], [19, 29], [11, 22]];
export function relaxedHand(P, { x = 640, y = 360, k = 1, a = 0 } = {}) {
  const c = Math.cos(a), s = Math.sin(a), q = (pts) => pts.map(([u, v]) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]);
  const o = { col: SKIN.base, shade: SKIN.shade, shadeW: 9 * k, ink: INK, inkW: 3.2 * Math.sqrt(k), inkV: 0.7, wob: 0.4 };
  P.fill(q(APART), o);
  P.fill(q(MASS), o);
  for (const f of [[[-9, 34], [-10, 52]], [[1, 32], [2, 52]], [[10, 30], [11, 46]]]) P.line(q(f), [0, 2.2 * k], INK);
}

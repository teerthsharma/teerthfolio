// What HALCYON walks through: falling stones and the comets that bring them. Sheet coordinates.
import { pen, tube, oval } from "./halcyon-rig.js";
import { hash } from "./seal-head.js";

const INK = "#2a1030";
// r: radius; touched 0..1: the pearl mark left by two fingers
export function stone(P, { x = 640, y = 360, r = 40, seed = 0, rot = 0, touched = 0, k = r / 60, rim = "#ff9fd0" } = {}) {
  const Q = pen(P, { k: Math.min(1, Math.max(0.25, k)) }), n = 9;
  const v = Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * 6.2832, d = r * (0.74 + 0.42 * hash(seed * 13 + i)); return [x + Math.cos(a) * d, y + Math.sin(a) * d, 1]; });
  const lit = touched > 0, body = { col: lit ? "#ffc4e2" : "#5a2c7a", ink: INK, inkW: 3.4, inkV: 0.6, wob: 0.6, step: 40 };
  P.fill(v, { ...body, inkW: 3.4 * Math.min(1, Math.sqrt(k)), shade: lit ? "#c2549c" : "#2f1248", shadeW: r * 0.55, rim, rimW: r * 0.09, tex: 0.4 });
  const c = [x - r * 0.12, y - r * 0.16, 1], at = (i) => v[((i % n) + n) % n];
  // the lit facets, up and to the left, and the seams between faces
  const face = [c, at(Math.round(n * 0.5 - rot / 0.698)), at(Math.round(n * 0.62 - rot / 0.698)), at(Math.round(n * 0.75 - rot / 0.698))];
  P.fill(face, { col: lit ? "#fff6fb" : "#a86cc4", clip: v, a1: 0.95, step: 40 });
  P.fill([c, face[3], at(Math.round(n * 0.9 - rot / 0.698))], { col: lit ? "#ffd3ea" : "#7c46a0", clip: v, step: 40 });
  for (const i of [0, 2, 5, 7]) Q.line([c, [(c[0] + at(i)[0]) / 2 + r * 0.14 * (hash(seed + i) - 0.5), (c[1] + at(i)[1]) / 2, 1], at(i)], [3, 2, 0], INK, { clip: v, a1: 0.75 });
  if (lit) ripple(Q, x, y, r, touched);
}
// touched: the stone turns to pearl, and one flat ripple runs off it (0 untouched, 1 the ripple is gone)
function ripple(Q, x, y, r, touched) {
  if (touched >= 1) return;
  const rx = r * (1.3 + 1.7 * touched), ring = oval(x, y, rx, rx * 0.34, 16);
  Q.line([...ring, ring[0]], [6 * (1 - touched), 6 * (1 - touched)], "#fff4fb", { a1: 1 - touched * 0.6 });
}
// a stone with fire behind it. ang: the way it flies (radians, 0 right, clockwise), len: the tail
export function comet(P, { x = 640, y = 360, r = 30, ang = 2.2, len = 260, seed = 0, t = 0 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, w) => [x - c * len * u - s * w, y - s * len * u + c * w];
  const flick = (i) => r * 0.35 * Math.sin(t * 19 + seed * 3 + i * 2);
  P.fill(tube([at(-0.06, 0), at(0.3, flick(1) * 0.4), at(1.15, flick(2))], [r * 2.6, r * 2.1, 0]), { col: "#ff77bc", a1: 0.45, soft: r * 0.5, wob: 4, step: 40 });
  P.fill(tube([at(0, 0), at(0.3, flick(3) * 0.4), at(1, flick(4))], [r * 2.2, r * 1.5, 0]), { col: "#f4549f", col2: "#b03a92", grad: [...at(0.2, 0), ...at(0.9, 0)], hard: 0.6, jag: 30, wob: 6, step: 40 });
  for (const d of [-1, 1]) P.fill(tube([at(0.04, d * r * 0.7), at(0.3, d * r * 1.1 + flick(d)), at(0.62, d * r * 1.5 + flick(d + 3))], [r * 0.8, r * 0.45, 0]), { col: "#ff9ccd", wob: 4, step: 40 });
  P.fill(tube([at(0, 0), at(0.2, 0), at(0.62, flick(5) * 0.5)], [r * 1.7, r * 0.9, 0]), { col: "#fff0f7", wob: 3, step: 40 });
  stone(P, { x, y, r, seed, rot: t * 2 + seed });
}

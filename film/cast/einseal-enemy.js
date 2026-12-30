// The enemy: a storm of smeared, half-erased scribble with one eye, dragging everything into it.
// load(F) once; storm(F, t, { eye, cam, pull, planets }) paints the sky, the storm and the chalk planets it shears.
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";

const STORM = glsl`
void main() {
  vec2 p = sheet(), c = (p - uB.xy) * vec2(1., 1.28); float r = length(c) / 640., a = atan(c.y, c.x);
  float tw = a + 2.3 * log(r + .12) - uT * .7;
  vec2 q = vec2(cos(tw), sin(tw)) * 1.6 + vec2(r * 1.4, -r);
  float w = fbm(q * 2.3 + uT * .2), cloud = fbm9(q * 1.9 + 1.7 * w);
  vec3 col = mix(vec3(.025, .022, .055), vec3(.20, .13, .36), smoothstep(.3, .8, cloud) * smoothstep(1.35, .25, r));
  float n = 0.;
  for (int i = 0; i < 3; i++) {
    float f = float(i), k = tw + f * 2.1 + .35 * w;
    float line = noise(vec2(r * (38. + 23. * f) + 5. * fbm(vec2(cos(k), sin(k)) * 3. + f), f * 9. + .5 * cos(k) + .5 * sin(k * 2.)));
    float gate = smoothstep(.42, .7, fbm(vec2(cos(k) * 2.4 + r * 3., sin(k) * 2.4 + f * 4.)));
    n += smoothstep(.72, .9, line) * gate;
  }
  float grain = .35 + .9 * noise(p * .8);
  col += vec3(.62, .6, .78) * n * grain * .5 * smoothstep(1.5, .3, r) * smoothstep(.07, .2, r);
  col += vec3(.20, .18, .30) * smoothstep(.55, .85, fbm(vec2(tw * 1.3, r * 7.) + 4.)) * smoothstep(.9, .2, r);
  col *= smoothstep(.055, .2, r + .05 * (fbm(vec2(a * 3., uT)) - .5));
  col += vec3(.45, .26, .9) * .55 * exp(-pow((r - .17 - .05 * w) * 20., 2.));
  o = vec4(col, 1);
}`;
export const load = (F) => F.shader("EB_STORM", STORM);

export const EYE = [800, 290];
function scribble(P, t, [ex, ey], n, r0, r1, seed, o) {
  const f = Math.floor(t * 12);
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 13 + k + seed), R = mix(r0, r1, h(1) ** 0.8), a0 = h(2) * 6.283 - t * (0.5 + h(3)) * 1.4, span = 1.2 + 3.2 * h(4), N = 22;
    const pts = Array.from({ length: N }, (_, j) => {
      const u = j / (N - 1), a = a0 + span * u, loop = o.loop * (0.3 + h(5)), b = a * (5 + 6 * h(6)) + i, rr = R * (1 + 0.42 * (u - 0.5)) + loop * Math.sin(b) + 9 * (hash(i + j + f * 7) - 0.5);
      return [ex + rr * Math.cos(a) + loop * Math.cos(b), ey + (rr * Math.sin(a) + loop * Math.sin(b)) * 0.74];
    });
    const w = o.w * (0.4 + h(7)), right = Math.cos(a0 + span / 2) > 0.1;
    if (right && i % 2) continue;
    P.line(pts, [0, w, w * 0.7, 0], o.cols[Math.floor(h(8) * o.cols.length)], { a1: o.a1 * (0.55 + 0.45 * h(9)) * (right ? 0.5 : 1), soft: o.soft, tex: 0.9, wob: 2.5 });
  }
}
function smears(P, t, [ex, ey]) {
  for (let i = 0; i < 26; i++) {
    const h = (k) => hash(i * 17 + k + 500), R = 130 + 520 * h(1), a0 = h(2) * 6.283 - t * 0.6, span = 0.5 + 1.1 * h(3);
    const pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8, a = a0 + span * u, r = R * (1.2 - 0.4 * u); return [ex + r * Math.cos(a), ey + r * 0.72 * Math.sin(a)]; });
    P.line(pts, [0, 34 + 60 * h(4), 20, 0], i % 3 ? "#b9b0e0" : "#07040f", { soft: 16, tex: 1, wob: 7, a1: i % 3 ? 0.2 + 0.16 * h(5) : 0.75 });
  }
}
function bands(P, t, [ex, ey]) {
  for (let j = 0; j < 13; j++) {
    const h = (k) => hash(j * 53 + k + 900), a0 = j * 0.483 + 0.4 * h(1), r0 = 620 + 360 * h(2), turns = 0.55 + 0.3 * h(3);
    const q = Array.from({ length: 30 }, (_, k) => { const u = k / 29, r = r0 * Math.pow(110 / r0, u), an = a0 + u * turns * 6.283 - t * 0.9; return [ex + r * Math.cos(an) + 11 * (hash(j * 31 + k) - 0.5), ey + r * 0.76 * Math.sin(an) + 11 * (hash(j * 37 + k) - 0.5)]; });
    const w = 26 + 40 * h(4);
    P.line(q, [0, w * 0.6, w, w * 0.5, 0], j % 3 === 0 ? "#08060f" : "#c9c2e6", { a1: j % 3 === 0 ? 0.7 : 0.26 + 0.2 * h(5), wob: 6, tex: 1.2, step: 8 });
    P.line(q.map(([x, y]) => [x + 6, y + w * 0.34]), [0, w * 0.12, w * 0.16, 0], "#f2f0fa", { a1: 0.5, wob: 4, tex: 1.3, step: 8 });
  }
}
function pour(P, t, [ex, ey]) {
  for (let k = 0; k < 9; k++) {
    const x0 = -60 + 170 * k + 90 * hash(k + 700);
    for (let i = 0; i < 5; i++) {
      const h = (n) => hash(k * 31 + i * 7 + n + 700);
      const pts = Array.from({ length: 26 }, (_, j) => { const u = j / 25, e = u * u, b = u * 34 + i * 2 - t * 9, A = (10 + 24 * h(1)) * (1 - u); return [mix(x0 + 18 * i, ex, e) + A * Math.cos(b), mix(-90, ey, u) + A * 1.5 * Math.sin(b) + 8 * (h(2) - 0.5)]; });
      P.line(pts, [2, 3 + 6 * h(3), 3, 0], i % 4 === 3 ? "#0a0616" : i % 2 ? "#e9e4ff" : "#8a78c0", { tex: 1, wob: 3, a1: 0.45 + 0.35 * h(4) });
    }
  }
}
function planet(P, [ex, ey], x, y, r, len, k0) {
  const a = Math.atan2(ey - y, ex - x), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u - s * v, y + s * u + c * v];
  // a closed path: a plain orbit at k0 = 0, a long tear toward the eye at 1
  const ring = Array.from({ length: 40 }, (_, k) => { const b = (k / 40) * 6.2832, u = (1 - Math.cos(b)) * len * 0.8, v = Math.sin(b) * r * 1.5 * (0.5 + 0.5 * Math.cos(b / 2) ** 2); return at(mix(-Math.cos(b) * r * 2.3, u, k0) + 3 * hash(k + x), mix(Math.sin(b) * r * 1.4, v + u * u * 0.00042, k0)); });
  P.line([...ring, ring[0]], [11, 8, 3, 8, 11], "#0a0716", { a1: 0.7, wob: 2 });
  P.line([...ring, ring[0]], [5.6, 4, 1.4, 4, 5.6], "#ffffff", { a1: 0.95, wob: 2, tex: 0.5 });
  for (let k = 0; k < 9 && k0 > 0.6; k++) { const v = ((k - 4) / 4) * r * 0.8; P.line([at(r * 0.7, v), at(r * (1.7 + 0.6 * hash(k + x)), v * 0.7 - r * 0.2), at(r * (2.6 + 1.4 * hash(k + y)), v * 0.4 - r * 0.8)], [r * 0.2, r * 0.12, 0], k % 3 ? "#8d80c4" : "#e8e4f6", { a1: 0.7, wob: 2.6, tex: 0.8 }); }
  for (const [side, slip] of [[-1, -r * 0.34 * k0], [1, r * 0.5 * k0]]) {
    const arc = Array.from({ length: 15 }, (_, k) => { const b = (k / 14) * 3.1416, u = Math.cos(b) * r; return [...at(slip + u * (u > 0 ? 1 + 0.55 * k0 : 1), side * (Math.sin(b) * r + r * 0.16 * k0)), k === 0 || k === 14 ? 1 : 0]; });
    const cut = Array.from({ length: 7 }, (_, k) => { const u = -1 + (k + 1) / 4; return [...at(slip + u * r * (u > 0 ? 1 + 0.5 * k0 : 1), side * k0 * (r * 0.16 + (k % 2) * r * 0.045)), 1]; });
    const half = [...arc, ...cut];
    P.fill(half, { col: "#ffffff", col2: "#4a3d80", grad: [x - r * 0.55, y - r * 0.55, x + r * 0.35, y + r * 0.45], hard: 0.55, jag: 16, tex: 0.6, wob: 2, ink: "#0a0716", inkW: 4.4 });
    const C = { clip: half, wob: 2.6, tex: 0.7 };
    for (const k of [-0.62, -0.28, 0.1, 0.52]) P.line(Array.from({ length: 9 }, (_, i) => { const u = -1.3 + i * 0.36; return [x + slip * c + u * r, y + slip * s + (k + 0.22 * (1 - u * u)) * r]; }), [0, r * 0.13, r * 0.13, 0], k < 0 ? "#7462b4" : "#b7a8ea", { ...C, a1: 0.85 });
    for (const [u, v, q] of [[-0.3, 0.45, 0.16], [0.35, 0.55, 0.11], [-0.55, -0.35, 0.1]]) P.line(Array.from({ length: 9 }, (_, i) => [x + slip * c + u * r + q * r * Math.cos(i * 0.785), y + slip * s + v * r + q * r * 0.7 * Math.sin(i * 0.785)]), [2.4, 2.4], "#2d2358", { ...C, a1: 0.9 });
    P.line(arc.slice(2, 9).map(([px, py]) => [px * 0.9 + (x + slip * c) * 0.1, py * 0.9 + (y + slip * s) * 0.1]), [0, r * 0.09, 0], "#ffffff", { clip: half, a1: 0.9 });
  }
  if (r > 25) for (const [a0, a1, dx, dy] of [[-0.35, 1.45, 0.3, 0.16], [1.75, 3.5, -0.25, -0.12]]) {
    const q = Array.from({ length: 20 }, (_, i) => { const b = a0 + (a1 - a0) * (i / 19), u = Math.cos(b) * r * 2.15, v = Math.sin(b) * r * 0.55; return at(u * 0.82 - v * 0.57 + dx * r, u * 0.57 + v * 0.82 + dy * r); });
    P.line(q, [0, r * 0.3, r * 0.3, 0], "#0a0716", { wob: 1.6 });
    P.line(q, [0, r * 0.18, r * 0.18, 0], "#f4f1ff", { wob: 2, tex: 0.6 });
  }
}
export function theEye(P, t, eye) {
  const oval = (rx, ry, n = 30, jit = 0) => Array.from({ length: n }, (_, i) => { const b = (i / n) * 6.283, k = 1 + jit * (hash(i + Math.floor(t * 12)) - 0.5); return [eye[0] + rx * k * Math.cos(b), eye[1] + ry * k * Math.sin(b)]; });
  P.fill(oval(96, 58, 40, 0.3), { col: "#06030e", wob: 5 });
  const slit = [[eye[0] - 100, eye[1] + 12, 1], [eye[0] - 40, eye[1] - 26], [eye[0] + 30, eye[1] - 30], [eye[0] + 104, eye[1] - 14, 1], [eye[0] + 40, eye[1] + 24], [eye[0] - 36, eye[1] + 30]];
  P.fill(slit, { col: [0.45, 0.16, 1.3], add: 1, soft: 46, a1: 0.9 });
  P.fill(slit, { col: [1.45, 1.3, 1.7], col2: "#8a4ce8", grad: [eye[0], eye[1] + 24, eye[0], eye[1] - 26], hard: 0.4, tex: 0.7, wob: 4 });
  P.fill(oval(30, 34, 24, 0.25), { col: "#2a1260", clip: slit, wob: 5 });
  P.fill(oval(11, 14, 16), { col: "#06030e", clip: slit });
  for (let i = 0; i < 16; i++) { const y = eye[1] - 34 + 4.6 * i; P.line([[eye[0] - 110, y + 14 * hash(i + Math.floor(t * 12))], [eye[0], y - 10 + 18 * hash(i + 3)], [eye[0] + 110, y + 10 * hash(i + 9) - 8]], [0, 2.6, 0], i % 2 ? "#ffffff" : "#2a1454", { clip: slit, a1: 0.7, tex: 0.9, wob: 4 }); }
  for (let i = 0; i < 26; i++) { const b = hash(i) * 6.283, c = Math.cos(b), s = Math.sin(b); P.line([[eye[0] + c * 150, eye[1] + s * 96], [eye[0] + c * 108 + s * 26, eye[1] + s * 66 - c * 18], [eye[0] + c * 82 + s * 30, eye[1] + s * 46 - c * 20]], [0, 5, 0], i % 2 ? "#f6f2ff" : "#07040f", { tex: 0.8, wob: 3 }); }
}
export function storm(F, t, { eye = EYE, cam, pull = 1, planets = true, eyeless = false } = {}) {
  F.sky("EB_STORM", { t, b: [eye[0], eye[1], 0, 0], ...cam });
  F.cels((P) => {
    bands(P, t, eye);
    smears(P, t, eye);
    pour(P, t, eye);
    scribble(P, t, eye, 34, 150, 760, 3, { w: 26, a1: 0.16, soft: 9, loop: 26, cols: ["#8f86b8", "#5b4a90"] });
    scribble(P, t, eye, 48, 120, 640, 91, { w: 6, a1: 0.8, soft: 0, loop: 32, cols: ["#efeaff", "#a89ad8", "#6d5ca8", "#d8d0f4"] });
    for (let k = 0; k < 5; k++) {
      const a = [2.2, 2.75, 3.35, 1.45, 0.5][k], path = (u, off) => { const th = a + 1.5 * (1 - u) + 0.1 * Math.sin(t * 2 + k), R = mix(110, 700, u); return [eye[0] + R * Math.cos(th) - off * Math.sin(th), eye[1] + (R * Math.sin(th) + off * Math.cos(th)) * 0.74]; };
      for (let s = 0; s < 8; s++) P.line(Array.from({ length: 16 }, (_, j) => { const u = j / 15; return path(u, (s - 3.5) * 11 * (1 - u * 0.6) + 14 * Math.sin(u * (9 + s) + k + s - t * 6) * u); }), [2, 9 - s % 3 * 2, 6, 0], s % 3 ? "#cfc6ee" : "#1a1234", { tex: 0.9, a1: s % 3 ? 0.62 : 0.9, wob: 3 });
    }
    scribble(P, t, eye, 90, 64, 230, 171, { w: 11, a1: 0.95, soft: 0, loop: 15, cols: ["#0c0818", "#171028", "#f4f0ff"] });
    if (!eyeless) theEye(P, t, eye);
    if (planets) {
      planet(P, eye, 500, 520, 52, 200, pull);
      planet(P, eye, 1096, 478, 76, 230, pull);
      planet(P, eye, 395, 176, 56, 230, pull);
      planet(P, eye, 660, 118, 26, 120, pull);
    }
  }, cam);
}

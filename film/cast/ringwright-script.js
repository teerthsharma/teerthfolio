// The Ringwright's writing: eight invented letters, as strokes for the painter and as distance fields for the shaders.
import { glsl } from "../gl.js";

const c = (x, y) => [x, y, 1];
const LETTERS = [
  [[[0.28, -0.3], [-0.05, -0.46], [-0.38, -0.2], [-0.2, 0.12], [0.16, 0.06]], [c(0.02, -0.14), c(0.4, 0.46)]],
  [[c(-0.34, -0.2), c(-0.08, -0.46)], [c(-0.1, 0.1), c(0.3, -0.36)], [c(0.08, 0.46), c(0.4, 0.14)]],
  [[c(-0.4, -0.32), c(0.06, -0.46), c(-0.08, 0.08), c(0.4, 0.44)], [c(-0.38, 0.22), c(-0.3, 0.4)]],
  [[[0.2, -0.46], [-0.3, -0.16], [-0.3, 0.2], [0.2, 0.46]], [c(-0.44, 0), c(0.4, -0.06)]],
  [[c(0, -0.14), c(0, 0.46)], [[-0.38, -0.44], [-0.28, -0.16], c(0, -0.1), [0.28, -0.16], [0.38, -0.44]]],
  [[c(-0.24, -0.46), c(-0.24, 0.2), [-0.06, 0.44], [0.24, 0.38], [0.3, 0.14], [0.08, 0.04]], [c(0.12, -0.32), c(0.36, -0.2)]],
  [[c(0, -0.46), c(0.3, -0.18), c(0, 0.08), c(-0.3, -0.18), c(0, -0.46)], [c(0, 0.08), c(-0.14, 0.46)]],
  [[c(-0.42, 0.42), c(0.42, -0.42)], [c(-0.34, -0.14), c(-0.14, -0.34)], [c(0.08, 0.32), c(0.32, 0.08)]],
];
// one letter s px high at (x, y), turned by ang
export function glyph(P, x, y, s, ang, k, col, w, o = {}) {
  const C = Math.cos(ang) * s, S = Math.sin(ang) * s, opt = { wob: 0, step: 7, ...o };
  for (const stroke of LETTERS[Math.abs(Math.floor(k)) % LETTERS.length]) P.line(stroke.map(([u, v, q]) => [x + u * C - v * S, y + u * S + v * C, q]), [w, w], col, opt);
}

// after sky.js's HEAD: glyph(q, seed) is 1 on the strokes of a letter in the box -.5 .. .5
export const GLYPH = glsl`
float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0., 1.)); }
float glyph(vec2 q, float s) {
  if (max(abs(q.x), abs(q.y)) > .5) return 0.;
  float d = 9.; vec2 a = (floor(hash2(vec2(s, 1.)) * 3.) - 1.) * .32;
  for (int i = 0; i < 3; i++) { vec2 b = (floor(hash2(vec2(s, 2. + float(i))) * 3.) - 1.) * .32; d = min(d, seg(q, a, b)); a = i == 1 ? b.yx * vec2(-1., 1.) : b; }
  return smoothstep(.11, .055, d);
}`;

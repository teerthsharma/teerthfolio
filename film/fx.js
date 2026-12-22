// Drawn effects shared by every film: slashes, debris, cracks, easing, and timing on twos.
import { mix } from "./painter.js";

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (a, b, x) => clamp((x - a) / (b - a));
export const smooth = (a, b, x) => { const t = ramp(a, b, x); return t * t * (3 - 2 * t); };
export const outCubic = (x) => 1 - (1 - clamp(x)) ** 3;
export const outBack = (x) => { const t = clamp(x) - 1; return 1 + 2.7 * t ** 3 + 1.7 * t * t; };
export const inCubic = (x) => clamp(x) ** 3;
export const twos = (t, fps = 12) => Math.floor(t * fps + 1e-6) / fps;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// hits: [time, size]; a shake that starts at full size and dies away, new direction every frame
export const shake = (t, hits) => hits.reduce(([x, y], [t0, a, tau = 0.16]) => { if (t < t0) return [x, y]; const k = a * Math.exp(-(t - t0) / tau), f = Math.floor(t * 24); return [x + k * (hash(f + 3) * 2 - 1), y + k * (hash(f + 91) * 2 - 1)]; }, [0, 0]);

// one cut through the frame: a white-hot core in a coloured sheath, drawn in two frames, gone in ten
export function slash(P, age, x, y, ang, len, w, col = [2.4, 0.16, 0.2]) {
  if (age < 0 || age > 0.42) return;
  const grow = outCubic(age / 0.07), fade = 1 - smooth(0.08, 0.42, age), c = Math.cos(ang), s = Math.sin(ang), a = -len / 2, b = mix(a, len / 2, grow);
  const at = (u, k = 0) => [x + c * mix(a, b, u) - s * k, y + s * mix(a, b, u) + c * k];
  const line = [at(0), at(0.35, 3), at(0.7, 2), at(1)];
  P.line(line, [0, w * 5 * fade, w * 4 * fade, 0], col, { add: 1, soft: w * 2.2, a1: 0.5 * fade, wob: 0 });
  P.line(line, [0, w * 1.5 * fade, w * 1.2 * fade, 0], col, { wob: 0 });
  P.line(line, [0, w * fade, w * 0.8 * fade, 0], [2.6, 2.4, 2.3], { wob: 0 });
}
// shards thrown from a point
export function burst(P, age, x, y, n, speed, col, seed = 0) {
  if (age < 0 || age > 0.9) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, v = speed * (0.35 + hash(i + seed + 50)), d = v * outCubic(age * 1.6), r = (3 + 11 * hash(i + seed + 90)) * (1 - age), th = a + age * 9 * (hash(i) - 0.5), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + 260 * age * age;
    P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 2.2), Y + r * 0.5 * Math.sin(th + 2.2), 1], [X + r * 0.7 * Math.cos(th + 4), Y + r * 0.7 * Math.sin(th + 4), 1]], { col, wob: 0 });
  }
}

// acting: a figure bends into its poses instead of being slid. Give P.with() what this returns, in the figure's own coordinates:
//   P.with(act(t, { x: 640, foot: 700, top: 120, keys: [[0, 0, 0, 0], [2.1, -0.06, 0.05, 0.03], [2.5, 0.12, 0, -0.02]] }), () => figure(...))
// key: [time, lean, crouch, hips], in figure heights (lean and hips to the right, crouch down). Each change winds up the other way for a
// quarter second, overshoots and settles; what is far from the body (hair, cape, hands) arrives late. foot may be off the sheet for a bust.
const settle = (u, f, z) => { if (u <= 0) return 0; const w = 6.283 * f, r = Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * u) * (Math.cos(w * r * u) + (z / r) * Math.sin(w * r * u)); };
export function act(t, { x: ax = 640, foot, top, keys = [[0, 0, 0, 0]], breath = 1, wind = 1, body = 0.2, lag = 0.3, coil = 0.18, snap = 2.2, damp = 0.45 }) {
  const T = twos(t), H = foot - top;
  const pose = (k, u) => keys.reduce((v, q, i) => { if (!i) return q[k]; const s = u - q[0]; return v + (q[k] - keys[i - 1][k]) * (settle(s, snap, damp) - coil * smooth(-0.3, -0.1, s) * (1 - smooth(-0.05, 0.03, s))); }, 0);
  return (x, y) => {
    const h = clamp((foot - y) / H, 0, 1.3), off = Math.abs(x - ax) / H, far = clamp((off - body) / 0.35), u = T - 0.05 * h - lag * far * 0.5;
    const L = pose(1, u), C = pose(2, u), W = pose(3, u), hip = Math.sin(Math.PI * Math.min(1, h)), flap = wind * far * 0.014 * H * Math.sin(T * 8.5 - off * 13 + h * 5);
    const tilt = Math.atan(1.5 * L * Math.sqrt(h) + 1.2 * W * Math.cos(Math.PI * Math.min(1, h)) * Math.min(1, h * 4)); // across the spine, so that a face turns with the lean and is not sheared
    return [
      x + H * (L * h ** 1.5 + W * hip) + (x - ax) * (Math.cos(tilt) - 1) + (x - ax) * hip * (0.5 * C + 0.006 * breath * Math.sin(T * 2.1)) + 0.4 * flap,
      y + H * (C * h + 0.4 * L * L * h * h) - 0.006 * breath * H * h * Math.sin(T * 2.1) + (x - ax) * Math.sin(tilt) + flap, 1];
  };
}

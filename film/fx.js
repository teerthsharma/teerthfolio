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

// one cut through the frame: a white-hot core in a coloured sheath, drawn in two frames, gone in six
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

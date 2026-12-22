// What the loop catches: a runaway line of writing that has grown a head. It goes round and round, tears the steles, is frozen
// mid-lunge when its shape repeats, and breaks with the loop. Warm against the teal hall.
import { mix, mixc } from "../painter.js";
import { hash } from "./seal-head.js";
import { INK, ribbon } from "./ringwright-hands.js";
import { glyph } from "./ringwright-script.js";

const N = 18;
// a ring in a slight perspective: angle a, going clockwise on the sheet
export const coil = (x, y, r, tilt, a, wave = 0, t = 0) => { const k = r + wave * Math.sin(a * 5 + t * 7); return [x + k * Math.cos(a), y + k * tilt * Math.sin(a)]; };
// the head leaves the ring for a target: the first `n` of the body is a bend from the target back onto the ring
export const lunge = (ring, to, k, n = 0.3) => (u) => {
  if (u >= n || k <= 0) return ring(u);
  const s = u / n, from = ring(n), was = ring(u), mid = ring(n * 0.25), m = 1 - s;
  const bez = [0, 1].map((i) => m * m * to[i] + 2 * m * s * mid[i] + s * s * from[i]);
  return [mix(was[0], bez[0], k), mix(was[1], bez[1], k)];
};

// at(u): the centre line, 0 behind the head, 1 the tail. w body width, open the jaws, frost 0..1, shatter 0.. the pieces' flight
export function serpent(P, o = {}) {
  const { at, w = 60, open = 0.5, frost = 0, shatter = 0, t = 0, head = 1 } = o;
  const ice = (c, to) => (frost > 0 ? mixc(c, to, frost) : c);
  const body = ice("#8a2414", "#1d3f66"), lit = ice("#ef8a2c", "#8fbfe0"), belly = ice("#ffdfa8", "#e4f6ff"), gold = frost > 0.5 ? "#f4fffd" : [2.3, 1.45, 0.35];
  const pts = Array.from({ length: N + 1 }, (_, i) => at(i / N));
  const width = (u) => w * (u < 0.2 ? mix(0.66, 1, u / 0.2) : mix(1, 0.06, ((u - 0.2) / 0.8) ** 1.3));
  const normal = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // dorsal fins, on the side away from the heart of the coil
  const fin = (i, P0, n) => {
    const s = width(i / N) * 0.5, [x, y] = P0, out = Math.sign((x - (o.cx ?? 640)) * n[0] + (y - (o.cy ?? 300)) * n[1]) || 1, tx = -n[1], ty = n[0];
    P.fill([[x + n[0] * out * s * 0.7 - tx * s * 0.5, y + n[1] * out * s * 0.7 - ty * s * 0.5, 1], [x + n[0] * out * s * 2.1 - tx * s * 0.9, y + n[1] * out * s * 2.1 - ty * s * 0.9, 1], [x + n[0] * out * s * 0.7 + tx * s * 0.6, y + n[1] * out * s * 0.7 + ty * s * 0.6, 1]], { col: ice("#e0521c", "#9fd0ee"), ink: INK, inkW: 2.5, wob: 0 });
  };
  if (shatter <= 0) {
    for (let i = 2; i < N - 2; i += 2) fin(i, pts[i], normal(i));
    const q = ribbon(pts, [0, 0.2, 0.4, 0.6, 0.8, 1].map(width), { step: 26 });
    P.line(pts, [w * 1.9, w * 1.4, w * 0.3], ice("#c23a10", "#10303c"), { add: frost > 0.5 ? 0 : 1, soft: w * 0.5, a1: 0.4, wob: 0 });
    P.fill(q, { col: body, col2: lit, grad: [...pts[N >> 1], ...pts[2]], hard: 0.5, ink: INK, inkW: 4.5, tex: 0.25, rim: ice("#ffd27a", "#ffffff"), rimW: w * 0.16, rimDir: [-0.5, -0.85] });
    const side = (k) => pts.map((p, i) => { const n = normal(i), s = width(i / N) * k; return [p[0] + n[0] * s, p[1] + n[1] * s]; });
    P.line(side(0.3), [w * 0.2, w * 0.18, 0], belly, { clip: q, wob: 0 });
    P.line(side(-0.3), [w * 0.3, w * 0.25, 0], ice("#4a0c0c", "#2e7478"), { clip: q, wob: 0 });
    for (let i = 1; i < N - 1; i++) { const n = normal(i), s = width(i / N); glyph(P, pts[i][0], pts[i][1], s * 0.42, Math.atan2(-n[0], n[1]), i * 13 + 4, gold, Math.max(1.6, s * 0.065), { clip: q }); }
  } else {
    // broken into its letters' worth of pieces, each thrown out from the heart of the coil and falling
    for (let i = 0; i < N - 1; i++) {
      const a = pts[i], b = pts[i + 1], n = normal(i), s = width(i / N) * 0.5, h = hash(i + 61), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
      const dx = cx - (o.cx ?? 640), dy = cy - (o.cy ?? 300), l = Math.hypot(dx, dy) || 1, v = shatter * (120 + 420 * h), spin = shatter * (h - 0.5) * 7, c = Math.cos(spin), sn = Math.sin(spin);
      const mv = (p) => { const x = p[0] - cx, y = p[1] - cy; return [cx + x * c - y * sn + (dx / l) * v, cy + x * sn + y * c + (dy / l) * v + 260 * shatter * shatter, 1]; };
      const quad = [mv([a[0] + n[0] * s, a[1] + n[1] * s]), mv([mix(a[0], b[0], 0.8) + n[0] * s, mix(a[1], b[1], 0.8) + n[1] * s]), mv([mix(a[0], b[0], 0.55), mix(a[1], b[1], 0.55)]), mv([b[0] - n[0] * s, b[1] - n[1] * s]), mv([a[0] - n[0] * s, a[1] - n[1] * s])];
      P.fill(quad, { col: h > 0.5 ? lit : body, ink: INK, inkW: 3, rim: "#f4fffd", rimW: 5, rimDir: [-0.6, -0.8], wob: 0 });
    }
  }
  if (head <= 0) return;
  // the head, along the way it is going
  const a = pts[0], b = at(0.06), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, fx = (a[0] - b[0]) / l, fy = (a[1] - b[1]) / l, up = fx < 0 ? -1 : 1;
  const h = w * head, spin = shatter * 2.4, c = Math.cos(spin), sn = Math.sin(spin), ox = a[0] + shatter * 260 * fx, oy = a[1] + shatter * 260 * fy + 300 * shatter * shatter;
  const to = (u, v, q) => { const x = (fx * u - fy * v * up) * h, y = (fy * u + fx * v * up) * h; return [ox + x * c - y * sn, oy + x * sn + y * c, q]; };
  const M = (pp) => pp.map(([u, v, q]) => to(u, v, q));
  // a jaw swings about the hinge at the back of the skull
  const jaw = (pp, ang) => { const C = Math.cos(ang), S = Math.sin(ang); return M(pp.map(([u, v, q]) => [u * C - v * S, u * S + v * C, q])); };
  const UP = [[-0.5, -0.45], [0.05, -0.78], [0.55, -0.66, 1], [0.95, -0.5], [1.6, -0.34], [1.86, -0.12, 1], [1.5, 0, 1], [0.3, 0.02], [-0.35, 0.16]];
  const LO = [[-0.45, 0.1], [0.3, 0.06], [1.5, 0.06, 1], [1.44, 0.22], [0.7, 0.44], [0.05, 0.54], [-0.45, 0.4]];
  const ink = { ink: INK, inkW: 4.5, tex: 0.2 }, o1 = -open * 0.3, o2 = open * 0.55;
  // horns and the barbels that stream back
  for (const [v0, v1, len, wd] of [[-0.6, -1.25, 1.55, 0.3], [-0.45, -0.66, 1.3, 0.22]]) P.fill(M([[0.1, v0, 1], [-len * 0.55, v1 * 0.96], [-len, v1 - 0.16, 1], [-len * 0.45, v1 * 0.96 + wd], [-0.3, v0 + 0.22, 1]]), { col: ice("#ffd98a", "#eef8ff"), col2: ice("#a8541c", "#4f86ac"), grad: [...to(0, v0), ...to(-len, v1)], ...ink, wob: 0 });
  for (const [v, k] of [[0.42, 1], [-0.1, -1]]) P.line(M([[0.9, v * 0.5], [0.1, v + 0.3 * k], [-0.8, v + 0.55 * k + 0.12 * Math.sin(t * 9 + k)], [-1.7, v + 0.4 * k]]), [h * 0.11, h * 0.07, 0], ice("#ffb45a", "#dffff8"), { wob: 0 });
  P.fill([...jaw([[-0.3, 0], [1.4, 0]], o1), ...jaw([[1.3, 0.08], [-0.3, 0.14]], o2)], { col: ice("#ff7a2a", "#6fa8cc"), col2: ice("#3a0508", "#0a1c34"), grad: [...to(1.1, 0), ...to(0, 0)], ...ink });
  P.fill(jaw(LO, o2), { col: body, col2: lit, grad: [...to(-0.3, 0.5), ...to(1.4, 0.1)], rim: belly, rimW: h * 0.1, rimDir: [fx, fy], ...ink });
  P.fill(jaw(UP, o1), { col: body, col2: lit, grad: [...to(-0.5, -0.2), ...to(1.7, -0.3)], rim: ice("#ffd27a", "#ffffff"), rimW: h * 0.12, rimDir: [-0.5, -0.85], ...ink });
  // teeth, the two at the front longest
  for (const [u, len] of [[1.46, 0.4], [1.12, 0.2], [0.86, 0.18], [0.6, 0.16]]) {
    P.fill(jaw([[u - 0.1, -0.02, 1], [u + 0.1, -0.02, 1], [u - 0.02, len, 1]], o1), { col: belly, ink: INK, inkW: 2.4, wob: 0 });
    P.fill(jaw([[u - 0.3, 0.09, 1], [u - 0.12, 0.09, 1], [u - 0.2, 0.09 - len * 0.8, 1]], o2), { col: belly, ink: INK, inkW: 2.4, wob: 0 });
  }
  // the eye under a hard brow, a nostril, a line of letters along the snout
  P.fill(jaw([[0.28, -0.42, 1], [0.6, -0.5], [0.9, -0.3, 1], [0.55, -0.24]], o1), { col: frost > 0.5 ? "#eafffb" : [3.0, 2.0, 0.4], ink: INK, inkW: 3.4, wob: 0 });
  P.line(jaw([[0.6, -0.48], [0.64, -0.26]], o1), [h * 0.07, h * 0.07], INK, { wob: 0 });
  P.line(jaw([[0.12, -0.56], [0.55, -0.6], [1.02, -0.3]], o1), [0, h * 0.15, 0], INK, { wob: 0 });
  P.line(jaw([[1.54, -0.24], [1.66, -0.2]], o1), [h * 0.08, 0], INK, { wob: 0 });
  for (let i = 0; i < 3; i++) glyph(P, ...to(-0.15 + 0.22 * i, -0.1 - 0.02 * i).slice(0, 2), h * 0.16, Math.atan2(fy, fx), i * 29 + 7, gold, h * 0.028);
}

// frost spikes standing off a frozen body, and flakes shed from it
export function rime(P, at, w, k) {
  if (k <= 0) return;
  for (let i = 0; i < 14; i++) {
    const u = 0.03 + 0.8 * (i / 14), [x, y] = at(u), [x2, y2] = at(u + 0.02), a = Math.atan2(y2 - y, x2 - x) + (i % 2 ? 1.57 : -1.57), s = w * (0.45 + 0.7 * hash(i + 3)) * k;
    P.fill([[x + Math.cos(a - 0.5) * w * 0.4, y + Math.sin(a - 0.5) * w * 0.4, 1], [x + Math.cos(a) * (w * 0.4 + s), y + Math.sin(a) * (w * 0.4 + s), 1], [x + Math.cos(a + 0.5) * w * 0.4, y + Math.sin(a + 0.5) * w * 0.4, 1]], { col: [1.5, 2.2, 2.2], ink: "#0d4a48", inkW: 2, wob: 0 });
  }
}

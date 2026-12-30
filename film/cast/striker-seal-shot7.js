// The window shatters and behind it is exactly the shape that he drew. Then the portrait, held.
import { hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { held } from "./striker-seal.js";
import { field, fire, HOLLOWS, BLUES, LOOK, loop, piece, pieces, ring, WINDOW } from "./striker-seal-kit.js";
import { AHEAD, BEHIND, HERO } from "./striker-seal-shot1.js";

const PORTRAIT = 0.55;
// the shape he drew: the shorelines and their rings, on the landscape's own units
export function drawn(P, a1 = 1, fat = 1) {
  HOLLOWS.slice(0, 5).forEach((_, i) => {
    loop(P, ring(i), 16 * fat, BLUES[i], { add: 1, soft: 14, a1: 0.45 * a1 });
    loop(P, ring(i), 4.5 * fat, "#f4fdff", { a1 });
    loop(P, ring(i, 0.55), 2.5 * fat, BLUES[i], { a1: 0.9 * a1 });
  });
}
function shards(P, a) {
  const [x0, y0, x1, y1] = WINDOW, N = 7, M = 4, at = (i, j) => [x0 + ((x1 - x0) * i) / N + (i % N ? 60 * (hash(i * 7 + j * 3) - 0.5) : 0), y0 + ((y1 - y0) * j) / M + (j % M ? 60 * (hash(i * 5 + j * 11 + 2) - 0.5) : 0)];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [n, tri] of [[0, [[i, j], [i + 1, j], [i, j + 1]]], [1, [[i + 1, j], [i + 1, j + 1], [i, j + 1]]]]) {
    const q = tri.map(([u, v]) => at(u, v)), cx = (q[0][0] + q[1][0] + q[2][0]) / 3, cy = (q[0][1] + q[1][1] + q[2][1]) / 3;
    const h = hash(i * 13 + j * 5 + n), u = outCubic(Math.max(0, a - Math.hypot(cx - 640, cy - 300) * 0.0002) * 2.4), th = u * 4 * (h - 0.5), grow = 1 + u * (0.3 + 1.8 * h * h), c = Math.cos(th), s = Math.sin(th);
    const X = cx + (cx - 640) * u * 2.4, Y = cy + (cy - 300) * u * 2.4 + 120 * u * u;
    const p = q.map(([x, y]) => [X + ((x - cx) * c - (y - cy) * s) * grow, Y + ((x - cx) * s + (y - cy) * c) * grow, 1]);
    P.fill(p, { col: "#02030f", col2: "#123a9c", grad: [p[0][0], p[0][1], p[2][0], p[2][1]], hard: 0.3, a1: 1 - 0.9 * smooth(0.6, 1, u), ink: "#aee4ff", inkW: 4, wob: 0 });
  }
}

export function shot7(F, t) {
  if (t < PORTRAIT) {
    const cam = { x: 640, y: 325, zoom: 1.02 + 0.12 * outCubic(t / PORTRAIT) };
    field(F, t, { lift: 55 }, cam);
    F.cels((P) => { drawn(P, smooth(0.04, 0.2, t), 1 + 1.6 * Math.exp(-Math.abs(t - 0.34) * 18)); }, cam);
    F.cels((P) => shards(P, t), cam);
    return { ...LOOK, bloom: 0.55, flash: 0.75 * (1 - smooth(0, 0.14, t)), flashC: [0.8, 0.92, 1], zoomBlur: 0.1 * Math.exp(-t * 8) };
  }
  const a = t - PORTRAIT, back = { x: 640, y: 410, zoom: 1.08 + 0.015 * a };
  field(F, t, { lift: 55, k: 0.5 }, back);
  F.cels((P) => drawn(P, 0.85), back);
  fire(F, t, 640, 380, 0.86 + 0.012 * a, 0.6);
  F.cels((P) => pieces(P, BEHIND, t, 1, { a1: 0.9, lit: 0.85 }));
  F.cels((P) => held(P, { t, burn: 0.62 + 0.3 * smooth(1.6, 1.75, a), yaw: -0.22 - 0.06 * smooth(1.55, 1.85, a) }), { ...HERO, zoom: HERO.zoom * (1 + 0.016 * a + 0.04 * Math.exp(-a * 8)) });
  F.cels((P) => { pieces(P, AHEAD, t, 9, { lit: 1.1 }); piece(P, 1188, 650, 82, -0.42 + a * 0.05, { soft: 2.5, a1: 0.7, tabs: [1, -1, 1, 1] }); });
  return { ...LOOK, flash: 0.5 * (1 - smooth(0, 0.14, a)), flashC: [0.8, 0.92, 1], zoomBlur: 0.06 * Math.exp(-a * 10) + 0.0 * inCubic(ramp(2, 2.6, a)) };
}

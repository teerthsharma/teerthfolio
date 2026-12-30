// 6, flippers: he walks up the falling pieces as if they were a stair. Light: the red cloud opening above, violet from each step.
// Moves: a flipper comes down, its step flares and burns away from the edge, the next is higher.
import { inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.1;
// one hind flipper from the ankle down, its webbed toes at y = 0; the coat's hem above it
function foot(P, x, y, s, ang) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, at = (u, v, q) => [x + u * c - v * n, y + u * n + v * c, ...(q ? [q] : [])], poly = (a) => a.map((p) => at(...p));
  const shape = poly([[-52, -230], [-62, -140], [-118, -62], [-150, -6], [-128, 16, 1], [-96, -12], [-70, 30, 1], [-36, -4], [-4, 36, 1], [30, -4], [66, 30, 1], [92, -16], [128, 6, 1], [142, -22], [96, -92], [62, -160], [58, -230]]);
  P.fill(shape, { col: "#b4aec2", col2: "#4a4262", grad: [...at(-60, -140), ...at(90, -40)], hard: 0.75, jag: 10, tex: 0.3, ink: INK, inkW: 6, rim: "#ff7a62", rimW: 14, rimDir: [-0.3, -0.95] });
  for (const [a, b, d] of [[-30, -122, -18], [-8, -68, 6], [18, -4, 30], [36, 62, 14]]) P.line(poly([[a, -150], [(a + b) / 2, -70], [b, -2]]), [0, 7 * s, 2 * s], INK, { a1: 0.8 });
  const hem = poly([[-96, -420, 1], [104, -420, 1], [116, -250], [78, -176], [30, -206], [-20, -168], [-66, -204], [-112, -178], [-108, -260]]);
  P.fill(hem, { col: "#171228", col2: "#050309", grad: [...at(-80, -300), ...at(90, -220)], hard: 0.7, ink: INK, inkW: 6, rim: "#ff7a62", rimW: 9, rimDir: [-0.7, -0.7] });
  const band = poly([[-112, -186], [-66, -212], [-20, -178], [30, -214], [78, -186], [114, -250]]);
  P.line(band, [26 * s, 26 * s], INK); P.line(band, [20 * s, 20 * s], "#f6f2ff"); P.line(band, [6 * s, 6 * s], "#e8a830");
}
// a piece of the broken wall, seen edge on: burning away from its rim as age goes on
function step(P, x, y, w, age, seed) {
  const burn = ramp(0.08, 0.55, age), k = 1 - 0.8 * burn;
  const q = [[-1, 0], [-0.55, -0.2], [0.2, -0.24], [1, -0.08], [0.7, 0.16], [0.05, 0.34], [-0.6, 0.18]].map(([u, v]) => [x + u * w * k, y + v * w * 0.8 * k + 60 * burn * burn, 1]);
  if (age > 0) P.fill(q.map(([a, b]) => [x + (a - x) * 1.25, y + (b - y) * 1.5, 1]), { col: [0.7, 0.3, 1.9], add: 1, soft: 40, a1: 0.8 * (1 - burn), wob: 0 });
  P.fill(q, { col: "#1c1140", col2: "#070310", grad: [x, y - w * 0.2, x, y + w * 0.3], hard: 0.7, wob: 0 });
  P.line([...q, q[0]], Array(q.length + 1).fill(age > 0 ? 12 : 5), age > 0 ? [2.4, 1.8, 3.1] : [0.9, 0.5, 1.8], { wob: age > 0 ? 7 : 0 });
  if (age > 0) for (let i = 0; i < 26; i++) { const u = hash(i + seed), a = age * (0.6 + hash(i + seed + 9)), px = x + (u * 2 - 1) * w + 30 * Math.sin(i + a * 5), py = y - 40 * hash(i) - 260 * a; if (a < 0.8) P.fill([[px, py - 9, 1], [px + 4, py, 1], [px, py + 5, 1], [px - 4, py, 1]], { col: i % 3 ? [1.4, 0.7, 2.8] : [2.7, 2.3, 3.1], a1: 1 - a, wob: 0 }); }
}
export function shot6(F, t) {
  const rise = smooth(0, DUR, t), cam = { x: mix(620, 670, rise), y: mix(392, 318, rise), zoom: 1.04, roll: -0.05 };
  K.cloud(F, 8 + t, 800, 40, mix(150, 340, smooth(0, DUR, t)), cam);
  const T = twos(t, 24);
  F.cels((P) => H.flakes(P, 8 + t * 4), cam);
  F.cels((P) => {
    step(P, 1040, 300, 130, -1, 3);
    step(P, 430, 590, 250, T - 0.18, 11); step(P, 850, 440, 230, T - 0.68, 57);
    const a = 1 - outCubic(ramp(0, 0.2, T)), lift = smooth(0.5, 0.75, T);
    foot(P, 430 - 90 * a - 60 * lift, 545 - 260 * a - 150 * lift + 50 * inCubic(ramp(0.5, 1.1, T)), 1.12, 0.1 + 0.25 * a - 0.4 * lift);
    const b = 1 - outCubic(ramp(0.42, 0.7, T));
    if (T > 0.4) foot(P, 850 - 80 * b, 398 - 330 * b, 1, -0.08 + 0.3 * b);
  }, cam);
  F.cels((P) => H.flakes(P, 8 + t * 6, true));
  return { ...K.LOOK, bloom: 0.55, knee: 1, vig: 0.42 };
}

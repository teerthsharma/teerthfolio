// 4, one huge place: walls of black glass slam shut, far ones first. The nearest pair hangs open, winds up, and claps: a contact frame.
// Far off, the way out: a small warm window, pinched to a seam by the last wall.
import { inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { strike } from "../strike.js";
import { oval } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import * as E from "./demon-king-seal-enemy.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.1;
const HIT = 23 / 24, VP = [640, 345];
export const GAP = 120; // how wide the shut walls stand; shot 5 begins with it
// the way out, very far: a warm arched window, squeezed to a slit (thin 0..1)
export function wayOut(P, [x, y], thin = 0, a = 1) {
  const w = mix(15, 2.2, thin), h = mix(21, 34, thin);
  P.fill(oval(x, y, 46 - 30 * thin, 50), { col: [0.55, 0.22, 0.04], add: 1, soft: 40, a1: 0.8 * a, wob: 0 });
  P.fill([[x - w, y + h, 1], [x - w, y - h * 0.2], [x - w * 0.7, y - h * 0.75], [x, y - h], [x + w * 0.7, y - h * 0.75], [x + w, y - h * 0.2], [x + w, y + h, 1]], { col: [2.6, 1.9, 0.9], col2: [1.5, 0.7, 0.2], grad: [x, y - h, x, y + h], hard: 0.2, a1: a, wob: 0 });
  if (thin < 0.4) { P.line([[x, y - h], [x, y + h]], [2.4, 2.4], "#3a1430", { a1: a, wob: 0 }); P.line([[x - w * 1.5, y + h + 2], [x + w * 1.5, y + h + 2]], [3, 3], "#c98a4a", { a1: a, wob: 0 }); }
}
// dust kicked off the floor where a pair meets
function puffs(P, t) {
  for (const [t0, x, s] of [[0.62, 250, 1], [0.74, 1010, 1.2], [0.84, 420, 0.8], [HIT, 640, 1.6]]) {
    const a = t - t0;
    if (a < 0 || a > 0.4) continue;
    for (let i = 0; i < 9; i++) P.fill(oval(x + (hash(i + t0 * 70) - 0.5) * (220 + 700 * a) * s, 640 - 160 * a * hash(i + 3) + 20 * hash(i), (26 + 110 * a) * s * (0.5 + hash(i + 8)), (16 + 60 * a) * s, 14), { col: i % 3 ? "#2a1458" : "#5a35a8", soft: 24 * s, a1: 0.6 * (1 - a / 0.4), wob: 10 });
  }
}
// pieces knocked off the last slam, thrown past the lens
function shards(P, age) {
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1, k = outCubic(age * (4 + 3 * hash(i + 4))), x = 640 + side * (110 + k * (200 + 500 * hash(i + 1))), y = 90 + 560 * hash(i + 2) + (hash(i + 6) - 0.5) * 260 * k + 120 * age * age;
    const s = 8 + k * (14 + 75 * hash(i + 3) ** 2), a = 6.28 * hash(i + 5) + age * 8 * side, at = (q, r) => [x + s * r * Math.cos(a + q), y + s * r * Math.sin(a + q), 1];
    const q = [at(0, 1.5), at(1.4, 0.35), at(3.3, 1), at(4.6, 0.3)];
    P.fill(q, { col: "#05020d", col2: "#2a1260", grad: [x - s, y - s, x + s, y + s], hard: 0.7, soft: s > 60 ? 7 : 0, wob: 0 });
    P.line([q[3], q[0], q[1]], [0, Math.max(2, s * 0.16), 0], [2.3, 1.8, 3.1], { wob: 0, soft: s > 60 ? 5 : 0 });
  }
}
// the seam the two edges leave: a blade of light and the sparks struck off it
function seam(P, age) {
  const k = Math.exp(-age * 9);
  P.line([[643, 40], [636, 210], [646, 345], [637, 500], [642, 680]], [0, 60 * k, 90 * k, 60 * k, 0], [0.8, 0.45, 2], { add: 1, soft: 40, wob: 4 });
  P.line([[643, 40], [636, 210], [646, 345], [637, 500], [642, 680]], [0, 9, 14, 9, 0], [2.8, 2.5, 3.2], { a1: 0.5 + 0.5 * k, wob: 9 });
  for (let i = 0; i < 46; i++) {
    const side = i % 2 ? 1 : -1, v = 250 + 900 * hash(i + 11), y0 = 90 + 530 * hash(i + 17), up = (hash(i + 23) - 0.6) * 700;
    const at = (u) => [640 + side * v * outCubic(u * 3) / 3, y0 + up * u + 1500 * u * u];
    const u = age + 0.03;
    P.line([at(u * 0.55), at(u)], [0, 3 + 5 * hash(i)], i % 3 ? [2.6, 2.1, 3.2] : [1.3, 0.5, 2.8], { a1: Math.max(0, 1 - age * 5.5), wob: 0 });
  }
}
export function shot4(F, t) {
  // the far pairs, then a held breath with the nearest wide open, then the clap in two frames
  const clap = inCubic(ramp(21 / 24, HIT, t)) ** 0.5, breath = smooth(0.6, 0.85, t) * (1 - ramp(21 / 24, HIT, t));
  const shut = t < 0.62 ? 0.74 * ramp(0.02, 0.62, t) : mix(0.74 - 0.035 * smooth(0.62, 0.84, t), 1, clap);
  const after = Math.max(0, t - HIT), cam = { x: 640, y: 360, zoom: mix(1 + 0.09 * smooth(0, 0.62, t) - 0.07 * breath, 1.13, clap) + 0.015 * smooth(HIT, DUR, t), roll: mix(0.035, -0.015, t / DUR) - 0.018 * breath };
  E.walls(F, 4.5 + t, { vp: VP, shut, gap: mix(420, GAP, clap), circles: 0.09 }, cam);
  F.cels((P) => {
    if (t < HIT - 1e-6) wayOut(P, VP, 0.35 * ramp(21 / 24, HIT, t), 1); // the last wall takes it
    H.flakes(P, 4.5 + 3 * t);
    puffs(P, t);
    if (t >= HIT) { seam(P, after); shards(P, after); }
    H.flakes(P, 4.5 + 5 * t, true);
  }, cam);
  return { ...K.LOOK, bloom: 0.6, zoomBlur: 0.04 * clap * (1 - ramp(HIT, HIT + 0.08, t)), ...strike(F, t, [{ t: HIT, x: 640, y: 345, k: 2.2, col: "#efe4ff", ink: "#0d0428", flat: 1, cut: 0.5, chips: 0, lines: 0 }]) };
}

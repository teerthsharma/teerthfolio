// 4, one huge place: four pairs of black glass clap shut one after another toward the lens, two frames each, and leave a slot.
// Far off, the way out: a small warm window, seen only through the slot, pinched to a seam by the last pair.
import { outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { strike } from "../strike.js";
import { oval } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import * as E from "./demon-king-seal-enemy.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 0.75;
const HIT = 0.58, VP = [640, 345];
export const GAP = 120; // how wide the shut walls stand; shot 5 begins with it
// the way out, very far: a warm arched window, squeezed to a slit (thin 0..1)
export function wayOut(P, [x, y], thin = 0, a = 1) {
  const w = mix(15, 2.2, thin), h = mix(21, 34, thin);
  P.fill(oval(x, y, 46 - 30 * thin, 50), { col: [0.55, 0.22, 0.04], add: 1, soft: 40, a1: 0.8 * a, wob: 0 });
  P.fill([[x - w, y + h, 1], [x - w, y - h * 0.2], [x - w * 0.7, y - h * 0.75], [x, y - h], [x + w * 0.7, y - h * 0.75], [x + w, y - h * 0.2], [x + w, y + h, 1]], { col: [2.6, 1.9, 0.9], col2: [1.5, 0.7, 0.2], grad: [x, y - h, x, y + h], hard: 0.2, a1: a, wob: 0 });
  if (thin < 0.4) { P.line([[x, y - h], [x, y + h]], [2.4, 2.4], "#3a1430", { a1: a, wob: 0 }); P.line([[x - w * 1.5, y + h + 2], [x + w * 1.5, y + h + 2]], [3, 3], "#c98a4a", { a1: a, wob: 0 }); }
}
// each pair, far to near: when it meets, half the slot it leaves, top, bottom, the glass away from its edge and at it
const PAIRS = [
  [0.1, 132, 128, 566, "#4a2a8c", "#22104c"],
  [0.24, 92, 70, 630, "#341a6a", "#150936"],
  [0.38, 58, -10, 726, "#21104a", "#0b0420"],
  [HIT, 30, -140, 880, "#0e0624", "#020008"],
];
const TEAR = [0, 22, -8, 30, 4, 18, -10, 26, 2, 14, -6, 20];
function slab(P, i, side, t) {
  const [t0, slot, top, bot, outer, inner] = PAIRS[i], p = ramp(t0 - 2 / 24, t0, t) ** 1.4, age = t - t0;
  if (p <= 0) return;
  const half = mix(800, slot, p) + (age > 0 ? 16 * Math.exp(-age * 18) * Math.abs(Math.sin(age * 44)) : 0), X = (d) => 640 + side * d;
  const edge = TEAR.map((v, j) => [X(half + Math.max(0, TEAR[(j + i * 3) % 12] + 10) * (0.6 + 0.2 * i)), mix(top, bot, j / 11), 1]);
  const q = [[X(1100), top - 26, 1], ...edge, [X(1100), bot + 26, 1]];
  P.fill(q, { col: inner, col2: outer, grad: [X(half), 345, X(half + 620), 200], hard: 0.1, ink: "#04010c", inkW: 5, wob: 0 });
  for (const [d, w, a] of [[110, 46, 0.5], [190, 14, 0.42], [420, 80, 0.3]]) P.line([[X(half + d + 130), top - 20], [X(half + d - 60), bot + 20]], [w, w], "#8a5ae0", { clip: q, a1: a, wob: 0 });
  P.line([[X(half + 1100), top - 24], [X(half), top]], [3, 7], [1.1, 0.7, 2.2], { wob: 0 });
  P.line([[X(half + 1100), bot + 24], [X(half), bot]], [2, 4], [0.5, 0.28, 1.2], { wob: 0 });
  P.line(edge, edge.map(() => (i < 3 ? 30 + 8 * i : 22)), [0.5, 0.18, 1.4], { add: 1, soft: i < 3 ? 18 : 9, a1: 0.75, wob: 0 });
  P.line(edge, edge.map(() => 4 + 1.6 * i), [2.5, 2.0, 3.2], { wob: 0 });
  // smear while it flies, then the blade of light it strikes
  if (age < 0) for (let j = 0; j < 14; j++) { const y = mix(top, bot, hash(j + i * 20)); P.line([[X(half + 20), y], [X(half + 260 + 300 * hash(j + 7)), y]], [9 + 14 * hash(j), 0], [1.5, 1.0, 2.8], { a1: 0.6, add: 0.5, wob: 0 }); }
  else {
    const k = Math.exp(-age * (i < 3 ? 13 : 24));
    if (k > 0.03) P.line([[X(half), top - 90], [X(half - 4), 345], [X(half), bot + 90]], [0, 70 * k, 0], [1.6, 1.2, 3.0], { add: 1, soft: 30 * k + 2, wob: 0 });
    if (k > 0.03) P.line([[X(half), top - 90], [X(half), bot + 90]], [2, 16 * k, 2], [3, 2.8, 3.3], { a1: k, wob: 4 });
  }
}
// dust and sparks thrown off where a pair meets
function dust(P, i, t) {
  const [t0, slot, , bot] = PAIRS[i], a = t - t0, s = 0.7 + 0.25 * i;
  if (a < 0 || a > 0.34) return;
  const floor = Math.min(600, bot);
  for (let j = 0; j < 12; j++) P.fill(oval(640 + (j % 2 ? 1 : -1) * (slot + 20 + 520 * a * hash(j + i)), floor - 130 * a * hash(j + 3) + 26 * hash(j) - 10, (20 + 130 * a) * s * (0.5 + hash(j + 8)), (13 + 66 * a) * s, 14), { col: j % 3 ? "#5a3aa0" : "#a586e8", soft: 22 * s, a1: 0.6 * (1 - a / 0.34), wob: 12 });
  for (let j = 0; j < 22; j++) {
    const side = j % 2 ? 1 : -1, y0 = 110 + 470 * hash(j + i * 31), v = 180 + 700 * hash(j + 11), up = (hash(j + 23) - 0.6) * 620;
    const at = (u) => [640 + side * (slot + v * outCubic(u * 3) / 3), y0 + up * u + 1300 * u * u];
    P.line([at(a * 0.55), at(a + 0.02)], [0, 3 + 4 * hash(j)], j % 3 ? [2.6, 2.1, 3.2] : [1.3, 0.5, 2.8], { a1: Math.max(0, 1 - a * 4), wob: 0 });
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
export function shot4(F, t) {
  let zoom = 1 + 0.05 * smooth(0, DUR, t), roll = 0.02;
  for (const [i, [t0]] of PAIRS.entries()) if (t >= t0 - 1e-6) { const k = Math.exp(-(t - t0) * 16); zoom += (0.035 + 0.015 * i) * k; roll += (i % 2 ? 0.022 : -0.022) * k; }
  const cam = { x: 640, y: 360, zoom, roll };
  E.walls(F, 4.5 + t, { vp: VP, shut: 0.12, gap: 420, circles: 0.09 }, cam);
  F.cels((P) => {
    wayOut(P, VP, 0.45 * ramp(HIT - 2 / 24, HIT, t), 1);
    H.flakes(P, 4.5 + 3 * t);
    for (let i = 0; i < 4; i++) { for (const side of [-1, 1]) slab(P, i, side, t); dust(P, i, t); }
    if (t >= HIT) shards(P, t - HIT);
    H.flakes(P, 4.5 + 5 * t, true);
  }, cam);
  return { ...K.LOOK, bloom: 0.6, ...strike(F, t, [{ t: HIT, x: 640, y: 345, k: 2.2, col: "#efe4ff", ink: "#0d0428", flat: 1, cut: 0.5, chips: 0, lines: 0 }]) };
}

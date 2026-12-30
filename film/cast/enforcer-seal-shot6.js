// 6, the prop: armour leaves swing out plate over plate on four clacks, then the muzzle head on, charging. Light: red, and the only cold thing is the gun's core.
import { city, LOOK, rain, redKey, RED } from "./enforcer-seal-kit.js";
import { gun, oval, TEAL } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { burst, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const CLACKS = [0.18, 0.42, 0.66, 0.9], HEAD_ON = 1.05;
export const HITS = [...CLACKS.map((t, i) => [t + 0.09, 8 + 4 * i, 0.08]), [HEAD_ON, 14, 0.1]];
const OPEN = [-0.64, -0.26, 0.13, 0.54], HOT = [2.2, 2.8, 2.7], SPILL = [1.5, 0.22, 0.24];

const closed = (i) => -3.14 - 0.1 * i;
const swing = (i, t) => mix(closed(i), OPEN[i], outBack(ramp(CLACKS[i] - 0.03, CLACKS[i] + 0.11, t)));
// leaf i of the side m, in its own space: u out from the hinge, v across
const frame = (i, m, a) => (u, v, k) => [640 + m * (146 + u * Math.cos(a) - v * Math.sin(a)), 196 + 104 * i + u * Math.sin(a) + v * Math.cos(a), ...(k ? [k] : [])];
const outline = (L) => [[-14, -28], [46, -52, 1], [L * 0.62, -50], [L * 0.72, -38, 1], [L, -24, 1], [L - 12, 16, 1], [L * 0.74, 22], [L * 0.62, 44, 1], [34, 40, 1], [-12, 24]];

function leaf(P, i, m, a) {
  const L = 332 - 18 * i, at = frame(i, m, a), q = (pts) => pts.map(([u, v, k]) => at(u, v, k)), body = q(outline(L)), on = { clip: body, wob: 0 };
  const right = m > 0, edge = right ? SPILL : "#d6fff8";
  P.fill(body.map(([x, y, k]) => [x + 8, y + 16, ...(k ? [k] : [])]), { col: "#01040a", a1: 0.55, soft: 7, wob: 0 });
  P.fill(body, { col: right ? "#2d3548" : "#56667f", col2: right ? "#090a12" : "#121a28", grad: [...at(40, -52), ...at(90, 44)], hard: 0.55, tex: 0.35, ink: INK, inkW: 8 });
  const panel = q([[52, -34, 1], [L * 0.6, -34, 1], [L * 0.78, -18], [L * 0.62, 12, 1], [56, 20, 1], [40, -8]]);
  P.fill(panel, { col: "#1c2434", col2: "#070a12", grad: [...at(60, -34), ...at(80, 20)], hard: 0.6, tex: 0.3, ink: INK, inkW: 3.4 });
  P.line(q([[54, -37], [L * 0.6, -37], [L * 0.79, -20]]), [1.5, 3.4, 1.5], "#93a8c4", { wob: 0 });
  for (let k = 0; k < 3; k++) {
    const u = 68 + 34 * k, slot = q([[u + 12, -24, 1], [u + 26, -24, 1], [u + 12, 6, 1], [u - 2, 6, 1]]);
    P.fill(slot, { col: "#02060a", ink: INK, inkW: 3 });
    P.line(q([[u + 17, -19], [u + 5, 2]]), [6, 6], TEAL, { wob: 0 });
    P.line(q([[u + 17, -19], [u + 5, 2]]), [18, 18], [0.1, 0.8, 0.75], { add: 1, soft: 10, a1: 0.45, wob: 0 });
  }
  P.line(q(Array.from({ length: 11 }, (_, k) => [54 + k * (L * 0.048), 31 + (k % 2 ? -5 : 4)])), [0, ...Array(9).fill(3.6), 0], TEAL, { a1: 0.85, wob: 0 });
  P.line(q([[-8, -30], [46, -52], [L * 0.62, -50], [L * 0.72, -38], [L, -24]]), [0, 5, 5, 4, 3], edge, { a1: 0.95, wob: 0 });
  P.line(q([[L, -24], [L - 12, 16], [L * 0.74, 22]]), [4, 6, 0], right ? SPILL : TEAL, { wob: 0 });
  P.line(q([[34, 40], [L * 0.45, 43], [L * 0.6, 43]]), [0, 4, 0], "#3aa9a4", { wob: 0 });
  P.line(q([[L * 0.3, -6 + 40], [L * 0.52, 14], [L * 0.7, -6]]), [0, 1.6, 0], "#02040a", { ...on });
  for (const [u, v] of [[44, -40], [L - 34, -14], [L * 0.6, 30], [40, 28]]) P.fill(oval(...at(u, v), 6), { col: "#b4c4d8", col2: "#1c2433", grad: [...at(u - 5, v - 5), ...at(u + 5, v + 5)], hard: 0.7, ink: INK, inkW: 2.4, wob: 0 });
  for (let k = 0; k < 5; k++) { const [x, y] = at(40 + (L - 60) * hash(k + i * 7), -44 + 66 * hash(k + i * 3 + m)); P.fill([[x, y - 8], [x + 3.6, y + 1], [x, y + 4], [x - 3.6, y + 1]], { col: "#dffcfa", a1: 0.85, wob: 0 }); }
}
function arm(P, i, m, a) {
  const at = frame(i, m, a), y = 196 + 104 * i;
  for (const [q, w] of [[[[640 + m * 80, y + 50], [640 + m * 130, y + 46], at(10, 0)], 22], [[[640 + m * 80, y - 8], [640 + m * 122, y - 14], at(30, -12)], 14]]) {
    P.line(q, [w + 8, w + 8, w + 8], INK, { wob: 0 });
    P.line(q, [w, w, w], "#2a3447", { wob: 0 });
    P.line(q.map(([x, yy]) => [x, yy - w * 0.28]), [3, 4, 3], "#8ea2bd", { wob: 0 });
  }
  P.fill(oval(...at(8, 0), 21), { col: "#5b6b83", col2: "#10151f", grad: [...at(8, -18), ...at(8, 18)], hard: 0.6, ink: INK, inkW: 5, wob: 0 });
  P.fill(oval(...at(8, 0), 8), { col: [0.4, 1.7, 1.6], ink: INK, inkW: 3, wob: 0 });
}
const halo = (P, y, rx, a, t) => { for (let k = 0; k < 10; k++) { const a0 = t + k * 0.6283; P.line([0, 1, 2, 3].map((j) => [640 + rx * Math.cos(a0 + j * 0.14), y + rx * 0.22 * Math.sin(a0 + j * 0.14)]), [2, 6, 2], TEAL, { a1: a, add: 0.4, wob: 0 }); } };

function unfold(F, t) {
  const open = CLACKS.reduce((v, at) => v + 0.25 * outBack(ramp(at - 0.03, at + 0.11, t)), 0), push = inCubic(ramp(0.72, HEAD_ON, t)), in_ = smooth(0, HEAD_ON, t);
  const cam = { x: 640, y: mix(336 - 14 * in_, 130, push), zoom: mix(0.98 + 0.14 * in_, 2.3, push), roll: mix(-0.15, -0.04, in_) };
  city(F, t, { red: 1, win: [150, 140], cam: { zoom: 1.7 + 0.5 * push, x: 760 } });
  F.cels((P) => {
    P.fill(oval(1300, 360, 420, 500), { col: RED, add: 1, soft: 300, a1: 0.28, wob: 0 });
    for (let i = 0; i < 4; i++) P.fill(oval(1180 + 40 * i, 140 + 170 * i, 26 + 9 * i), { col: [0.9, 0.08, 0.1], add: 1, a1: 0.3, soft: 8, wob: 0 });
  });
  F.cels((P) => rain(redKey(P), t, 40, 0.25, { seed: 2 }), cam);
  F.cels((cold) => {
    const P = redKey(cold);
    P.fill(oval(640, 330, 330, 360), { col: [0.03, 0.34, 0.32], add: 1, soft: 250, a1: 0.35 + 0.5 * open, wob: 0 });
    CLACKS.forEach((at, i) => { if (t > at + 0.05) halo(P, 104 - 34 * i, 96 + 30 * i, 0.35 * ramp(at + 0.05, at + 0.15, t), t * (i % 2 ? -3 : 3)); });
    for (let i = 3; i >= 0; i--) for (const m of [-1, 1]) {
      const u = ramp(CLACKS[i] - 0.03, CLACKS[i] + 0.11, t);
      if (u <= 0) continue;
      // the smear: arcs trailing the swing at three reaches of the leaf
      if (u < 0.8) for (const [k, w] of [[0.55, 9], [0.8, 16], [1, 24]]) {
        const a = swing(i, t), q = [0, 0.35, 0.7, 1, 1.35].map((d) => frame(i, m, a - d * (1 - u * 0.6))((332 - 18 * i) * k, -18));
        P.line(q, [w, w * 0.7, w * 0.4, 0], m > 0 ? [1.7, 0.5, 0.45] : [0.7, 2, 1.85], { a1: 0.8, wob: 0 });
      }
      arm(P, i, m, swing(i, t));
      leaf(P, i, m, swing(i, t));
    }
    gun(P, 640, 470, { t: twos(t), s: 1.75, open: Math.min(1.1, open), big: false, ring: 1, core: cold });
    CLACKS.forEach((at, i) => {
      const a = t - at - 0.09;
      if (a < 0 || a > 0.3) return;
      for (const m of [-1, 1]) {
        const [x, y] = frame(i, m, OPEN[i])(318 - 18 * i, -10), f = Math.exp(-a * 16);
        P.line([[x - 120 * f, y], [x, y], [x + 120 * f, y]], [0, 11 * f, 0], HOT, { wob: 0 });
        P.line([[x, y - 70 * f], [x, y], [x, y + 70 * f]], [0, 9 * f, 0], HOT, { wob: 0 });
        P.fill(oval(x, y, 60 + 200 * a), { col: [0.4, 1.4, 1.3], add: 1, soft: 50, a1: 0.6 * f, wob: 0 });
        burst(P, a, x, y, 11, 460, i % 2 ? "#eafffb" : "#8ff6e6", i * 20 + m * 5);
      }
    });
    const charge = smooth(0.72, HEAD_ON, t);
    cold.fill(oval(640, 110, 30 + 60 * charge), { col: [0.6, 2, 1.8], add: 1, soft: 30 + 50 * charge, a1: charge, wob: 0 });
    for (let i = 0; i < 26 * charge; i++) { const a = i * 2.4, r = 60 + 220 * (1 - ((t * 2.2 + i * 0.13) % 1)); P.line([[640 + r * Math.cos(a), 110 + r * Math.sin(a)], [640 + (r + 40) * Math.cos(a), 110 + (r + 40) * Math.sin(a)]], [4, 0], "#d8fffa", { wob: 0 }); }
  }, cam);
  F.cels((P) => rain(redKey(P), t, 34, 0.45, { seed: 9 }));
  return { ...LOOK, bloom: 0.5, zoomBlur: push > 0.3 ? 0.05 * push : 0, zoomAt: [0.5, 0.55] };
}

const C = [640, 360];
const pol = (a, r) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
// one aperture plate from angle a: a chamfered sector that laps the next
function petal(P, a, r0, r1, k) {
  const q = (list) => list.map(([da, r, c]) => [...pol(a + da, r), ...(c ? [1] : [])]), lit = Math.cos(a + 0.45), red = lit > 0.3;
  const body = q([[0, r0, 1], [0.34, r0 - 14], [0.66, r0, 1], [0.98, r0 + 70, 1], [0.9, r1 - 30, 1], [0.66, r1], [0.3, r1 + 10], [-0.02, r1 - 20, 1], [0.08, r0 + 110]]);
  P.fill(body, { col: red ? "#3a2534" : k % 2 ? "#3c4b63" : "#4a5b76", col2: "#090c15", grad: [...pol(a + 0.25, r0), ...pol(a + 0.6, r1)], hard: 0.45, tex: 0.35, ink: INK, inkW: 9 });
  P.line(q([[0.02, r0 + 4], [0.34, r0 - 10], [0.65, r0 + 4], [0.95, r0 + 70]]), [3, 8, 8, 2], [0.7, 2, 1.85], { wob: 0 });
  P.line(q([[0, r0 + 14], [0.08, r0 + 110], [-0.01, r1 - 24]]), [2, 4.6, 2], red ? SPILL : "#b9cfe4", { wob: 0 });
  P.fill(q([[0.2, r0 + 56, 1], [0.6, r0 + 60, 1], [0.66, r0 + 128, 1], [0.24, r0 + 140, 1]]), { col: "#141b29", col2: "#05070d", grad: [...pol(a + 0.4, r0 + 50), ...pol(a + 0.4, r0 + 140)], hard: 0.6, ink: INK, inkW: 4 });
  for (let j = 0; j < 3; j++) { const r = r0 + 76 + 20 * j; P.line(q([[0.28, r], [0.42, r + 2], [0.56, r]]), [3, 6, 3], TEAL, { a1: 0.9, wob: 0 }); }
  for (const [da, r] of [[0.14, r0 + 28], [0.8, r0 + 84], [0.3, r1 - 34]]) P.fill(oval(...pol(a + da, r), 9), { col: "#b4c4d8", col2: "#1c2433", grad: [...pol(a + da, r - 9), ...pol(a + da, r + 9)], hard: 0.7, ink: INK, inkW: 3, wob: 0 });
}
function muzzle(F, t) {
  const u = ramp(HEAD_ON, 1.6, t), wide = outBack(ramp(HEAD_ON, HEAD_ON + 0.18, t)), charge = smooth(HEAD_ON, 1.55, t);
  const cam = { x: 640, y: 360, zoom: 0.92 + 0.14 * outCubic(u) + 0.75 * inCubic(u), roll: -0.1 + 0.16 * u };
  city(F, t, { red: 1, win: [120, 110], cam: { zoom: 2.4, x: 700 } });
  F.cels((P) => {
    P.fill(oval(1340, 360, 460, 560), { col: RED, add: 1, soft: 320, a1: 0.34, wob: 0 });
    P.fill(oval(640, 360, 620, 560), { col: "#01040a", a1: 0.7, soft: 180, wob: 0 });
  });
  F.cels((cold) => {
    const P = redKey(cold);
    for (let k = 0; k < 7; k++) petal(P, k * 0.8976 - 0.5 + 0.55 * wide + 0.1 * u, mix(150, 232, wide), 500 + 24 * wide, k);
    P.fill(oval(...C, 226, 226, 48), { col: "#111725", col2: "#04060c", grad: [640, 150, 640, 570], hard: 0.5, ink: INK, inkW: 9 });
    for (let k = 0; k < 12; k++) {
      const a = k * 0.5236 - t * 2.6, q = [...pol(a, 172), 1], on = 0.35 + 0.65 * ramp(k, k + 1, charge * 13);
      P.fill([q, [...pol(a + 0.4, 172), 1], [...pol(a + 0.36, 216), 1], [...pol(a + 0.04, 216), 1]], { col: "#2c394e", col2: "#0a0e18", grad: [...pol(a, 172), ...pol(a, 216)], hard: 0.6, tex: 0.3, ink: INK, inkW: 5 });
      P.line([pol(a + 0.08, 194), pol(a + 0.2, 196), pol(a + 0.32, 194)], [9, 11, 9], [0.4, 1.9, 1.75], { a1: on, wob: 0 });
    }
    const lip = [...oval(...C, 158, 158, 48), oval(...C, 158, 158, 48)[0]];
    P.line(lip, [20, 20], INK, { wob: 0 }); P.line(lip, [9, 9], "#8ea6c2", { wob: 0 });
    P.fill(oval(...C, 148, 148, 48), { col: "#062a2e", col2: "#010408", grad: [640, 360, 640, 505], hard: 0.1, wob: 0 });
    for (let k = 0; k < 9; k++) { const a = k * 0.698 + t * 3.4; P.line([pol(a, 146), pol(a + 0.5, 104), pol(a + 1.15, 66), pol(a + 2, 34)], [16, 9, 4, 0], k % 2 ? "#1d7c7e" : "#0b343c", { wob: 0 }); }
    const r = 26 + 74 * charge, beat = Math.floor(t * 24);
    cold.fill(oval(...C, r * 2.6), { col: [0.15, 1.1, 1], add: 1, soft: r * 1.6, a1: 0.75, wob: 0 });
    for (let k = 0; k < 11; k++) {
      const a = hash(k + beat) * 6.2832, reach = 120 + 40 * hash(k + beat + 5) + 120 * charge * (k < 4 ? 1 : 0);
      const q = [0.25, 0.45, 0.62, 0.82, 1].map((v, j) => pol(a + 0.34 * (hash(k * 7 + j + beat) - 0.5), reach * v));
      cold.line(q, [9 * charge + 3, 5, 0], [1, 2.6, 2.4], { add: 0.3, wob: 0 });
    }
    cold.fill(oval(...C, r), { col: [1, 2.4, 2.2], soft: r * 0.3, wob: 0 });
    cold.fill(oval(...C, r * 0.55), { col: [3, 3.2, 3.2], soft: r * 0.14, wob: 0 });
    for (let k = 0; k < 60; k++) {
      const v = (hash(k) + t * 2.1) % 1, a = hash(k + 3) * 6.2832 + v * 1.6, d = mix(460, 70, v * v), s = 7 * (1 - v) + 1.5;
      P.line([pol(a - 0.09, d + 46), pol(a, d)], [0, s], v > 0.6 ? [1.6, 2.6, 2.5] : "#bfeff2", { a1: 0.9 * charge + 0.1, wob: 0 });
    }
  }, cam);
  F.cels((cold) => {
    const P = redKey(cold), w = 0.4 + 0.6 * charge;
    P.line([[-200, 360], [640, 360], [1480, 360]], [0, 16 * w, 0], [0.4, 1.6, 1.5], { add: 0.8, soft: 8, a1: 0.8, wob: 0 });
    P.line([[120, 360], [640, 360], [1160, 360]], [0, 4 * w, 0], HOT, { wob: 0 });
    rain(P, t, 40, 0.5, { seed: 21 });
  });
  const end = inCubic(ramp(1.45, 1.6, t));
  return { ...LOOK, bloom: 0.5 + 0.4 * charge, knee: 0.95, zoomBlur: 0.015 + 0.07 * end, flash: Math.max(0.28 * Math.exp(-(t - HEAD_ON) * 22), 0.5 * end), flashC: [1, 0.78, 0.76] };
}

export function shot6(F, t) { return t < HEAD_ON ? unfold(F, t) : muzzle(F, t); }

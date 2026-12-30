// Shot 4, 2.2 s. A, EYES: dark, a crack of blue under each lid, then they open over the half-moons with the serpent small in the lenses.
// B, BUST, held: he is still; the candles hang upright, then all swing to him at once and pour their fire his way. Light: candle gold.
import * as K from "./sealburdor-kit.js";
import { below, gleam, oval, sealburdor, spark } from "./sealburdor.js";
import { lurk } from "./sealburdor-enemy.js";
import { motes } from "./hero-kit.js";
import { sides } from "./parody-heads.js";
import { hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const OPEN = 0.34, TURN = 1.05; // seconds: the lids open, the candles swing

// what only a lens this close can show: fibres in the iris, the light in the lenses, the wrinkles of an old face
function detail(P, t, open) {
  const k = smooth(OPEN, OPEN + 0.12, t);
  for (const m of sides) {
    const s = m([[577, 0]])[0][0] > 640 ? 1 : -1, c = 640 + s * 63, lid = 216 - 34 * open;
    for (let i = 0; i < 4; i++) P.line(m([[620 + i * 2, 196 + i * 7], [628 + i, 204 + i * 8], [626, 214 + i * 8]]), [0, 1, 0], "#2a1c30", { z: 15, a1: 0.6 });
    for (let i = 0; i < 5; i++) P.line(m([[536 - i * 2, 208 + i * 3], [524 - i * 4, 212 + i * 7], [514 - i * 4, 214 + i * 11]]), [0, 1.3, 0], "#2a1c30", { z: 15, a1: 0.55 });
    if (open < 0.1) continue;
    const clip = m([[536, 204, 1], [550, lid + 6], [574, lid], [600, lid + 5], [618, 208, 1], [600, 219], [576, 222], [552, 216]]), x = c, y = 202;
    for (let i = 0; i < 30; i++) { const g = (i / 30) * 6.2832 + 0.1 * hash(i), r = 9 + 5 * hash(i + 4); P.line([[x + 5.6 * Math.cos(g), y + 6 * Math.sin(g)], [x + r * Math.cos(g + 0.12), y + r * Math.sin(g + 0.12)]], [1.1, 0], i % 3 ? [0.02, 0.16, 0.6] : [0.9, 1.9, 2.3], { z: 15, clip, wob: 0 }); }
    P.fill(oval(x - 6, y - 4.5, 4, 3.6), { z: 15, clip, col: [1.8, 1.8, 1.9], wob: 0 });
    P.fill(oval(x + 1, y + 1.4, 4.4, 4.8), { z: 15, clip, col: "#02081c", wob: 0 });
    for (let i = 0; i < 3; i++) P.line(m([[548 - 8 * i, lid + 8 + 6 * i], [538 - 9 * i, lid + 2 + 7 * i], [527 - 8 * i, lid - 1 + 8 * i]]), [3, 1.6, 0], "#17131a", { z: 16 });
  }
  if (k <= 0) return;
  for (const m of sides) {
    const s = m([[577, 0]])[0][0] > 640 ? 1 : -1, c = 640 + s * 63;
    const lens = [[c - 40, 242], [c + 40, 242], [c + 32, 266], [c + 14, 278], [c, 281], [c - 14, 278], [c - 32, 266]], on = { z: 45, clip: lens, a1: k };
    const x = c + 10, y = 262 + 1.2 * Math.sin(t * 6), faint = { ...on, a1: 0.82 * k };
    const coil = [[x + 30, y - 4], [x + 24, y + 14], [x + 4, y + 17], [x - 8, y + 9], [x + 3, y + 2], [x + 12, y - 4], [x + 4, y - 9]];
    P.line(coil, [1, 5, 7, 8, 8, 7, 7], "#6a58c8", faint); P.line(coil, [0, 3, 5, 6, 6, 5, 5], "#150b34", faint);
    const skull = [[x + 9, y - 13], [x - 2, y - 15, 1], [x - 20, y - 8, 1], [x - 6, y - 7, 1], [x - 17, y + 1, 1], [x - 1, y - 2], [x + 8, y - 4]];
    P.fill(skull, { ...faint, col: "#1d1048", ink: "#8a78e0", inkW: 1.3 });
    P.fill([[x - 9, y - 11, 1], [x - 4, y - 12.6], [x - 1, y - 10.4, 1], [x - 5, y - 9.4]], { ...on, col: [1.1, 2, 0.6], wob: 0 });
    for (const u of [-16, -11]) P.line([[x + u, y - 7.6], [x + u + 1, y - 3.6]], [1.6, 0], "#e8e4ff", faint);
    for (const [u, v] of [[-26, 256], [-19, 270]]) { P.fill(oval(c + u, v, 7), { ...on, col: [0.6, 0.3, 0.05], add: 1, soft: 7, wob: 0 }); P.fill([[c + u - 1.8, v + 2], [c + u, v - 5, 1], [c + u + 1.8, v + 2], [c + u, v + 4]], { ...on, col: [2.4, 1.5, 0.5], wob: 0 }); }
  }
}
function eyes(F, t) {
  const d = twos(t), open = 0.64 * outBack(ramp(OPEN, OPEN + 0.11, t)), shut = open < 0.1, hit = t < OPEN ? 0 : Math.exp(-(t - OPEN) * 7);
  const cam = { x: 640, y: mix(236, 230, smooth(0, 0.8, t)), zoom: 2.82 + 0.16 * t + 0.42 * outCubic(ramp(OPEN, OPEN + 0.14, t)), roll: 0.02 };
  const o = { t: d, open, shut, look: [0, -2] }, K2 = 0.3, B = below(K2);
  K.library(F, t, { pool: [360, 260], edge: 1040, ...cam, zoom: 1.5 });
  K.light(F, (P) => P.with(B, () => sealburdor(P, { ...o, wand: false })), cam, { edge: 700 });
  F.cels((P) => P.with(B, () => {
    gleam(P, o);
    detail(P, t, open);
    for (const s of [-1, 1]) {
      const x = 640 + s * 64;
      const crack = smooth(0.12, OPEN, t) * (shut ? 1 : 0);
      if (crack > 0) {
        const q = [[x - 36, 207], [x - 18, 215], [x + 4, 217], [x + 34, 205]];
        P.line(q, [0, 9 * crack, 0], [0.15, 0.6, 1.5], { z: 16, add: 1, soft: 9, wob: 0 });
        P.line(q, [0, 2.6 * crack, 0], [1.4, 2.4, 2.8], { z: 16, wob: 0 });
      }
      if (hit > 0.02) {
        const L = 40 + 190 * outCubic(ramp(OPEN, OPEN + 0.16, t));
        P.line([[x - L, 203], [x, 203], [x + L, 203]], [0, 7 * hit, 0], [0.3, 0.9, 1.8], { z: 46, add: 1, soft: 5, wob: 0 });
        P.line([[x - L * 0.7, 203], [x, 203], [x + L * 0.7, 203]], [0, 2.4 * hit, 0], [2, 2.6, 3], { z: 46, wob: 0 });
      }
    }
  }), cam);
  if (t >= OPEN && t < OPEN + 0.3) F.cels((P) => { const f = Math.floor(t * 24), g = 1 - ramp(OPEN, OPEN + 0.3, t); for (let i = 0; i < 70; i++) { const a = ((i + hash(i + f)) / 70) * 6.2832, r = 420 + 260 * hash(i * 3 + f), c = Math.cos(a), s = Math.sin(a); P.line([[640 + 1000 * c, 340 + 700 * s], [640 + r * c * 1.3, 340 + r * s * 0.8]], [(6 + 9 * hash(i)) * g, 0], i % 4 ? [0.55, 0.8, 1.3] : [2, 2.3, 2.6], { a1: 0.8 * g, wob: 0 }); } });
  F.cels((P) => { K.candle(P, mix(150, 118, t), 640, 2.3, [640, 300], t, { blur: 13, i: 3 }); K.candle(P, mix(1180, 1214, t), 690, 1.7, [640, 300], t, { blur: 11, i: 5 }); });
  motes(F, t, K.GOLD, 16);
  const dark = 1 - smooth(0.05, OPEN, t);
  return { ...K.LOOK, bars: 0.11, bloom: 0.45 + 0.35 * hit, tint: [1 - 0.42 * dark, 1 - 0.4 * dark, 1 - 0.22 * dark], zoomBlur: 0.07 * (t < OPEN ? 0 : Math.exp(-(t - OPEN) * 14)), fade: 1 - smooth(0, 0.1, t) };
}

const FAR = Array.from({ length: 18 }, (_, i) => [50 + 1180 * ((i * 0.618) % 1), 70 + 250 * hash(i + 3), 0.22 + 0.16 * hash(i + 9)]);
const MID = [[132, 190, 1.35], [286, 318, 0.9], [84, 420, 0.82], [1012, 420, 1], [1212, 392, 1.3], [1010, 118, 0.7], [240, 84, 0.66], [936, 214, 0.5]];
// one candle swung toward him about its foot, k how far; its fire drawn out into a thread that runs to him
function leaning(P, [x, y, s], k, t, i, flow) {
  const dx = 660 - x, dy = 330 - y, ang = Math.atan2(dx, -dy), tilt = Math.max(-0.6, Math.min(0.6, ang)) * k;
  const c = Math.cos(tilt), n = Math.sin(tilt), foot = y + 30 * s;
  P.with((u, v) => [x + (u - x) * c - (v - foot) * n, foot + (u - x) * n + (v - foot) * c], () => K.candle(P, x, y, s, [x + dx * k * 0.7, y], t, { i, blur: s < 0.45 ? 2 : 0 }));
  if (flow <= 0.02) return;
  const L = Math.hypot(dx, dy), from = [x + 74 * s * n + dx * 0.03 * k, foot - 74 * s * c], reach = Math.min(0.7, (90 + 200 * s) / L) * flow;
  const q = Array.from({ length: 14 }, (_, j) => { const u = j / 13, w = Math.sin(u * 7 - t * 8 + i) * 16 * s * u; return [from[0] + (660 - from[0]) * u * reach + (w * -dy) / L, from[1] + (330 - from[1]) * u * reach - 26 * s * Math.sin(3.14 * u) * flow + (w * dx) / L]; });
  P.line(q, [9 * s, 5 * s, 0], [0.55, 0.26, 0.05], { add: 1, soft: 9 * s, wob: 0 });
  P.line(q, [3 * s, 1.7 * s, 0], [2.2, 1.35, 0.45], { wob: 0 });
  const u = (t * 1.4 + hash(i)) % 1, p = q[Math.floor(u * 13)];
  P.fill(oval(p[0], p[1], 4.5 * s * (1 - u) + 1), { col: [2.8, 2.2, 1.2], wob: 0 });
}
function held(F, t) {
  const a = t - 0.8, d = twos(t), swing = outBack(ramp(TURN - 0.8, TURN - 0.55, a)), wind = Math.sin(3.14159 * ramp(TURN - 0.98, TURN - 0.8, a));
  const lean = swing - 0.22 * wind, flow = smooth(TURN - 0.72, TURN - 0.25, a), pulse = t < TURN ? 0 : Math.exp(-(t - TURN) * 4);
  const push = smooth(0, 1.4, a), cam = { x: mix(624, 614, push), y: mix(282, 262, push), zoom: 0.95 + 0.1 * push + 0.015 * pulse, roll: 0.03 - 0.008 * push };
  const o = { t: d, yaw: -0.14, pitch: 0.08, roll: -0.04, open: 0.58 - 0.08 * smooth(1.05, 1.3, a), look: [0, -2], glow: 1 + 0.5 * pulse }, B = below(0.2);
  K.library(F, t, { ...cam, pool: [640, 300], warm: 0.55 + 0.6 * flow + 0.3 * pulse, edge: 1100 });
  lurk(F, t, { x: 1128 + 62 * smooth(0.25, 0.7, a), y: 244 + 30 * smooth(0.25, 0.7, a), s: 0.5 - 0.07 * smooth(0.25, 0.7, a) });
  F.cels((P) => {
    P.fill(oval(640, 250, 330, 300), { col: [0.34, 0.18, 0.05], add: 1, soft: 270, a1: 0.45 + 0.4 * flow + 0.2 * pulse, wob: 0 });
    for (let i = 0; i < 11; i++) { const g = -3.14159 + 0.285 * i + 0.07 * Math.sin(t * 0.9 + i * 2), w = 0.035 + 0.035 * hash(i); P.fill([[640, 260], [640 + 900 * Math.cos(g - w), 260 + 900 * Math.sin(g - w)], [640 + 900 * Math.cos(g + w), 260 + 900 * Math.sin(g + w)]], { col: [0.2, 0.11, 0.035], add: 1, soft: 30, a1: (0.3 + 0.5 * flow) * (0.6 + 0.4 * hash(i + 5)), wob: 0 }); }
    FAR.forEach((c, i) => leaning(P, c, lean, t, i + 9, flow * 0.8));
    MID.forEach((c, i) => leaning(P, c, lean, t, i, flow));
  }, cam);
  motes(F, t, K.GOLD, 40, cam);
  K.light(F, (P) => P.with(B, () => sealburdor(P, o)), cam, { edge: 732 });
  F.cels((P) => {
    P.with(B, () => { gleam(P, o); spark(P, o); });
    const age = t - TURN;
    if (age >= 0 && age < 0.5) { const R = 160 + 900 * outCubic(age / 0.5), g = 1 - age / 0.5, q = Array.from({ length: 49 }, (_, i) => [640 + R * Math.cos(i / 7.64), 300 + R * 0.78 * Math.sin(i / 7.64)]); P.line(q, [22 * g, 22 * g], [0.5, 0.3, 0.08], { add: 1, soft: 18, wob: 0 }); P.line(q, [4 * g, 4 * g], [2.4, 1.8, 0.9], { a1: g, wob: 0 }); }
  }, cam);
  F.cels((P) => { leaning(P, [66, 612, 2.3], 0.6 * lean, t, 3, flow); leaning(P, [1288, 548, 1.9], 0.7 * lean, t, 5, flow); });
  return { ...K.LOOK, vig: 0.4 + 0.12 * smooth(0.2, 1, a), bloom: 0.5 + 0.25 * pulse, zoomBlur: 0.03 * Math.max(0, 1 - Math.abs(t - TURN) * 9) };
}
export const shot4 = (F, t) => (t < 0.8 ? eyes(F, t) : held(F, t));

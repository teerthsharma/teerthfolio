// Shot 8, 2.0 s. PUP, whole. He turns to light and the light is the pup again; the hat settles by it, the small book drops beside it, and the
// tide comes in over the sand and takes them. Light: candle gold into the day. Moves: threads winding in, the hat falling, the water.
import * as K from "./sealburdor-kit.js";
import { glasses, gleam, hat, lock, oval, sealburdor, star } from "./sealburdor.js";
import { turn } from "./seal-head.js";
import { glint, lit } from "./sealburdor-shot5.js";
import { homeward, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { tide } from "./sealburdor-shot1.js";
import { burst, hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";

const [px, py] = K.PUP, LIGHT = [1.3, 1.04, 0.6];
// him as light: the same drawing in candle tones, dark parts amber, silver near white; k 0..1 burns it to pure light
function gilt(P, k, w) {
  const tone = (c) => { if (c === undefined) return c; const o = Array.isArray(c) ? c : rgb(c), [r, g, b] = o, l = Math.min(1, 1.5 * (0.3 * r + 0.59 * g + 0.11 * b)); if (b > 2 * r && b > 0.6) return [0.3, 0.85, 1.6].map((v, i) => mix(mix(o[i], v, w), LIGHT[i], k)); // the eyes stay blue
    return [0.72, 0.3, 0.07].map((v, i) => mix(mix(o[i], mix(v, [1.25, 1.14, 0.8][i], l), w), LIGHT[i], k)); };
  const D = Object.create(P), ink = tone("#000000").map((v) => v * 0.8);
  D.fill = (q, f = {}) => { if (!f.add) P.fill(q, { ...f, col: tone(f.col), col2: tone(f.col2), shade: undefined, rim: undefined, ink: f.ink && ink, tex: 0 }); };
  D.line = (q, w, c, f = {}) => P.line(q, w, tone(c), { ...f, add: 0 });
  return D;
}
function gather(P, t) {
  for (let i = 0; i < 11; i++) {
    const k = ramp(0.12 + 0.018 * i, 0.5 + 0.018 * i, t) * 1.6; if (k <= 0 || k >= 1.6) continue;
    const q = Array.from({ length: 18 }, (_, j) => { const u = Math.max(0, Math.min(1, k - 0.6 * (1 - j / 17))), a = i * 0.571 + u * 4.2, r = 330 * (1 - u) + 6; return [px + r * Math.cos(a) * 1.25, py - 30 + r * Math.sin(a) * 0.72, a]; });
    P.line(q, [0, 6, 9], [0.55, 0.32, 0.06], { add: 1, soft: 8, wob: 0 });
    P.line(q, [0, 2, 3.6], [2.6, 2.0, 0.85], { wob: 0 });
    if (k < 1) star(P, q[17][0], q[17][1], 8 + 5 * hash(i), { a: k * 9 + i });
  }
}
function things(F, t, cam, edge) {
  const drift = smooth(1.34, 1.66, t), afloat = t > 1.2 ? Math.sin((t - 1.2) * 17) : 0, small = 1 - smooth(1.42, 1.67, t);
  if (small < 0.04) return;
  const ride = (y) => mix(y, Math.min(y, edge - 30), smooth(1.34, 1.44, t));
  F.cels((P) => {
    const drop = inCubic(ramp(0.66, 0.82, t)), thud = t > 0.82 ? Math.exp(-(t - 0.82) * 16) : 0;
    if (t > 0.66) {
      const x = px + 118 + 30 * drift, y = ride(mix(py - 190, py + 34, drop) + 4 * afloat);
      if (drift < 0.05) P.fill(oval(x, py + 56, 44 * drop, 10 * drop), { col: "#0e6f92", a1: 0.3, soft: 8 });
      K.book(P, x, y, 0.36 * small * (1 + 0.14 * thud), 1, { ang: mix(-1.1, -0.14, drop) + 1.5 * drift + 0.09 * afloat });
      if (t > 0.82) { burst(P, t - 0.82, x, py + 50, 12, 130, "#ffe9a0", 7); const g = Math.sin(Math.PI * ramp(0.86, 1.08, t)); if (g > 0) for (const [a, b] of [[1, 0], [0, 1]]) P.line([[x + 36 - a * 34 * g, y - 4 - b * 34 * g], [x + 36, y - 4], [x + 36 + a * 34 * g, y - 4 + b * 34 * g]], [0, 5 * g, 0], [2.6, 2.3, 1.4], { wob: 0 }); }
    }
    const settle = ramp(0.55, 1.0, t);
    if (settle > 0) {
      const swing = Math.sin(settle * 9.4) * (1 - settle), x = px - 124 + 74 * swing - 40 * drift, y = ride(mix(py - 340, py + 30, settle ** 1.25) - 5 * afloat);
      const s = 0.3 * small, ang = 0.7 * Math.cos(settle * 9.4) * (1 - settle) - 0.16 * settle - 1.2 * drift + 0.1 * afloat, c = Math.cos(ang), n = Math.sin(ang), squash = 1 - 0.22 * Math.sin(Math.PI * ramp(1.0, 1.14, t));
      if (drift < 0.05) P.fill(oval(x, py + 66, 70 * settle, 14 * settle), { col: "#0e6f92", a1: 0.3, soft: 10 });
      P.with((u, v) => { const a = (u - 640) * s, b = (v - 90) * s * squash; return [x + a * c - b * n, y + a * n + b * c, s]; }, () => hat(P, { t: twos(t) }));
      if (t > 1.0 && t < 1.3) { const g = outCubic(ramp(1.0, 1.28, t)); for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1; P.fill(oval(x + d * (40 + 80 * g * hash(i)), py + 66 - 30 * g * hash(i + 3), 9 * (1 - g) + 1), { col: "#ffffff", a1: 1 - g, soft: 3 }); } }
    }
    if (t > 1.2 && drift < 0.5) for (const [x, y, w] of [[px - 124 - 40 * drift, ride(py + 62), 76], [px + 118 + 30 * drift, ride(py + 54), 54]]) if (edge > y - 20) P.line([[x - w * small, y - 6], [x, y + 8 + 2 * afloat], [x + w * small, y - 6]], [0, 6 * small, 0], "#ffffff", { wob: 2 });
  }, cam);
}
const CLOSE = 0.45; // seconds: the farewell's close-up, his eyes shut at 0.2
// what the wind takes: beard and hair below the muzzle stream to the left
const swing = (t) => -20 * Math.cos((t * Math.PI) / 0.2); // the ends go 40 px over and back every 0.2 s
const blown = (t) => (x, y) => { const d = Math.max(0, y - 268), e = smooth(30, 200, d) * swing(t); return [x - d * (1.15 + 0.12 * Math.sin(t * 9 + y * 0.03)) + 0.4 * e, y - d * 0.3 + d * 0.05 * Math.sin(t * 11 + x * 0.02) + e]; };
function farewell(F, t) {
  const gold = smooth(0.26, CLOSE, t), cam = { x: mix(636, 620, t / CLOSE), y: 244, zoom: 2.06 + 0.3 * t, roll: 0.04 };
  const o = { t: twos(t), yaw: -0.5, pitch: 0.02, roll: -0.05, open: t < 0.2 ? 0.6 : 0, shut: t >= 0.2, look: [-6, 1], wand: false, wear: { glasses: 0 } }; // the wind must not bend them
  K.sea(F, t, { h: 610, moon: [150, 150] });
  F.cels((P) => { for (let i = 0; i < 16; i++) { const x = 1280 * hash(i + 3) - 90 * t, y = 90 + 420 * hash(i + 8), r = 4 + 9 * hash(i + 1); P.fill(oval(x, y, r * 4), { col: [0.34, 0.17, 0.04], add: 1, soft: r * 4, wob: 0 }); P.fill(oval(x, y, r * 0.5, r), { col: [2.2, 1.4, 0.45], soft: r * 0.6, wob: 0 }); } });
  const D = (P) => (gold > 0 ? gilt(P, 0, gold) : P), wind = blown(t);
  const stream = (P) => [[[800, 196], [478, 150], 40, 26], [[812, 262], [392, 250], 58, 30], [[806, 312], [350, 372], 76, -34], [[770, 350], [384, 436], 66, -26], [[690, 356], [396, 400], 54, -30]].forEach(([a, [x, y], w, bend], i) => lock(P, [a, [x + 0.4 * swing(t), y + swing(t)], w, bend], { t, i: i + 70, wind: 2.4, z: 0 }));
  lit(F, (P) => { if (gold < 1) stream({ fill: (q, f) => D(P).fill(q, f), line: (q, w, c, f) => D(P).line(q, w, c, f) }); else stream(D(P)); P.with(wind, () => sealburdor(D(P), o)); P.with(turn(o), () => glasses(D(P))); }, cam, { key: [180, 160], edge: 790, deep: 1 - gold, gold, far: [2.3, 1.3, 0.3], k: 1.35 });
  F.cels((P) => {
    P.with(wind, () => gleam(gold > 0.5 ? gilt(P, 0, gold) : P, o));
    P.with(turn(o), () => { for (const x of [576, 704]) P.fill([[x - 30, 250, 1], [x - 15, 249, 1], [x - 29, 270, 1], [x - 35, 265, 1]], { z: 44, col: gold > 0.5 ? [2.4, 1.9, 0.9] : [2.2, 2.3, 2.4], wob: 0 }); });
    if (t > 0.2) glint(P, [548, 250], 54 * Math.exp(-(t - 0.2) * 9), [2.8, 2.4, 1.4]);
  }, cam);
  motes(F, t, K.GOLD, 26);
  return { ...K.LOOK, bloom: 0.45 + 0.3 * gold, knee: 0.96, sat: 1.1, bars: 0.085, flash: 0.35 * smooth(CLOSE - 0.06, CLOSE, t), flashC: [1, 0.78, 0.36] };
}
export function shot8(F, t) {
  if (t < CLOSE) return farewell(F, t);
  const back = smooth(0.65, 1.2, t), cam = { x: mix(px, 640, back), y: mix(py - 60, 360, back), zoom: mix(1.9, 1, back) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t >= 1.75) return K.CLEAN;
  const inn = smooth(0.94, 1.3, t), out = inCubic(ramp(1.3, 1.73, t)) * 0.6 + smooth(1.3, 1.73, t) * 0.4;
  const low = py + 82, edge = mix(mix(-70, low, inn), -90, out), wet = t < 1.3 ? edge : low;
  const water = () => tide(F, t, edge, wet, 0.84 * smooth(0.94, 1.02, t) * (1 - smooth(1.62, 1.74, t)), 1, cam);
  const under = t > 1.42;
  let look = K.CLEAN;
  if (t < 1.2) {
    look = homeward(F, t, { t0: 0, pup: [px, py + 6], tint: [0.06, 0.1, 0.3], light: LIGHT, glow: [0.8, 0.55, 0.1], spark: "#ffe28a", draw: (D, o) => sealburdor(D === F.P ? D : gilt(F.P, smooth(0.45, 0.95, o.s), smooth(0.18, 0.36, t)), { t: o.t, open: 0.58 }), extra: () => {
      F.cels((P) => {
        const beam = 0.6 * smooth(0.34, 0.5, t) * (1 - smooth(0.5, 0.68, t));
        if (beam > 0) for (const [w, col] of [[150, [0.42, 0.24, 0.05]], [46, [0.9, 0.62, 0.2]], [9, [1.6, 1.3, 0.7]]]) P.fill([[px - w * beam, py + 40], [px - w * 0.3 * beam, py - 620, 1], [px + w * 0.3 * beam, py - 620, 1], [px + w * beam, py + 40], [px, py + 58]], { col, add: 1, soft: w * 0.6, wob: 0 });
        gather(P, t);
        const g = ramp(0.62, 1.0, t); if (g > 0 && g < 1) { const r = 40 + 300 * outCubic(g); P.line([...oval(px, py + 30, r, r * 0.34, 28), [px + r, py + 30]], Array(8).fill(8 * (1 - g)), [2.2, 1.7, 0.7], { wob: 0 }); }
      }, cam);
      things(F, t, cam, edge);
    } });
    water();
    look.bloom = Math.min(look.bloom, 0.5);
  } else if (under) { things(F, t, cam, edge); water(); } else { water(); things(F, t, cam, edge); }
  return { ...look, sat: 1 };
}

// Shot 3, hand: a board with no edges. One stroke makes a grid; one tap, and it sinks under a chalk sun and is space.
import { flipper, TIP } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const TAP = 0.98;
// a point of the grid: flat on the board at m = 0, at m = 1 a floor in space with a well in its middle
function at(u, v, m) {
  const d = Math.max(0.45, 1 + (1 - v) * 0.45), dip = 185 * Math.exp(-(u * u + v * v) * 2.6);
  return [mix(640 + u * 330, 640 + (u * 520) / d, m), mix(350 + v * 210, 140 + (470 + dip) / d, m)];
}
const path = (f, n = 40) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
const STROKE = [[250, 190], [330, 150], [420, 170], [450, 260], [520, 360], [660, 400], [810, 430], [880, 500], [940, 520]];
function tip(t) {
  const keys = [[0, 200, 170], [0.14, 250, 190], [0.3, 420, 170], [0.45, 520, 360], [0.56, 660, 400], [0.7, 940, 520], [0.86, 790, 270], [TAP, 646, 470], [1.12, 660, 450], [1.65, 1220, 900]];
  const i = Math.max(0, keys.findLastIndex(([s]) => t >= s)), a = keys[i], b = keys[Math.min(keys.length - 1, i + 1)], u = smooth(a[0], b[0] || a[0] + 1, t);
  return [mix(a[1], b[1], u), mix(a[2], b[2], u)];
}

export function shot3(F, t) {
  const m = outCubic(ramp(TAP + 0.04, 1.75, t)), sink = smooth(TAP, 1.6, t), sun = outBack(ramp(1.12, 1.55, t)), gold = smooth(1.75, 2.15, t);
  const cam = { x: 640, y: mix(360, 380, sink), zoom: mix(1.18, 1.0, smooth(1.0, 2.4, t)) + 0.04 * smooth(2.2, 2.6, t), roll: -0.035 * (1 - sink) };
  K.slate(F, t, cam, { stars: sink });
  const [sx, sy] = at(0, 0, m);
  F.cels((P) => {
    if (sun > 0) P.fill(K.oval(sx, sy - 130, 340 * sun), { col: [0.75, 0.48, 0.14], add: 1, soft: 300 * sun, a1: 0.55, wob: 0 });
    for (let i = -10; i <= 10; i++) {
      const f = (i + 10) / 20, u = i * 0.24, v = i * 0.2;
      K.chalk(P, path((s) => at(u, mix(-2.1, 1.9, s), m)), 2.2, { u: ramp(0.16 + 0.42 * f, 0.4 + 0.42 * f, t), col: "#b9b2de", a1: 0.62, taper: false });
      K.chalk(P, path((s) => at(mix(-2.4, 2.4, s), v, m)), 2.2, { u: ramp(0.2 + 0.4 * f, 0.5 + 0.4 * f, t), col: "#b9b2de", a1: 0.62, taper: false });
    }
    if (m < 1) K.chalk(P, STROKE.map(([x, y]) => [x, y + 90 * m]), 13, { u: ramp(0.14, 0.7, t), a1: 1 - m });
    for (let i = 0; i < 2; i++) { const u = ramp(TAP + 0.1 * i, TAP + 0.6 + 0.1 * i, t); if (u > 0 && u < 1) K.chalk(P, K.oval(646, 470, 30 + 460 * outCubic(u), 12 + 190 * outCubic(u), 60).concat([[676 + 460 * outCubic(u), 470]]), 8 * (1 - u), { col: K.GOLD, taper: false }); }
    const orbits = [[0.5, 1.7, 24], [0.9, -1.15, 30], [1.34, 0.8, 38]].map(([R, w, r], i) => ({ R, r, a: w * t * 2 + i * 2.2, q: path((s) => at(R * Math.cos(s * 6.2832), R * 0.8 * Math.sin(s * 6.2832), m), 73) }));
    const up = ramp(1.2, 1.8, t);
    for (const { q } of orbits) K.chalk(P, q, 4.6, { u: up, col: gold > 0.5 ? "#ffd988" : K.CHALK, glow: gold, taper: false });
    const worlds = up < 0.6 ? [] : orbits.map(({ R, r, a }) => { const v = R * 0.8 * Math.sin(a), [x, y] = at(R * Math.cos(a), v, m); return { x, y: y - r * 0.5, r: r * (1 + 0.3 * v) * outBack(ramp(1.4, 1.75, t)), near: v > 0 }; });
    for (const w of worlds.filter((w) => !w.near)) K.planet(P, w.x, w.y, w.r);
    if (sun > 0) {
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832 + t * 0.3, r0 = 78 * sun, r1 = (112 + 40 * (i % 2)) * sun; K.chalk(P, [[sx + r0 * Math.cos(a), sy - 130 + r0 * Math.sin(a)], [sx + r1 * Math.cos(a), sy - 130 + r1 * Math.sin(a)]], 5, { col: "#ffd06a" }); }
      P.fill(K.oval(sx, sy - 130, 66 * sun, 66 * sun, 30), { col: [1.5, 1.2, 0.6], col2: "#e8942c", grad: [sx - 40, sy - 180, sx + 40, sy - 80], hard: 0.4, tex: 0.6, jag: 8, ink: "#fff2cc", inkW: 3 });
    }
    for (const w of worlds.filter((w) => w.near)) K.planet(P, w.x, w.y, w.r);
  }, cam);
  if (t < 1.65) F.cels((P) => {
    const [x, y] = tip(t), k = 2.35, jab = Math.exp(-((t - TAP) ** 2) * 900);
    if (t > 0.14 && t < 0.72) P.fill(K.oval(x, y, 16), { col: [1.6, 1.5, 1.6], add: 1, soft: 14, wob: 0 });
    P.with((px, py) => [x + (px - TIP[0] - 8) * k, y + (py - TIP[1] - 10) * k * (1 - 0.06 * jab), k], () => flipper(P, { t: twos(t), stroke: 0 }));
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 90, big: 9, seed: 21, speed: 1.4, avoid: [640, 380, 320] }));
  return { ...K.LOOK, zoomBlur: 0.07 * Math.exp(-Math.max(0, t - TAP) * 9) * (t >= TAP ? 1 : 0), flash: Math.max(0.5 * (1 - smooth(0, 0.14, t)), 0.3 * Math.exp(-Math.abs(t - TAP) * 14)), flashC: [1, 0.93, 0.76] };
}

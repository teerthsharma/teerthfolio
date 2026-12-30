// Shot 6, hand then one huge place: one stroke of chalk on the storm; it closes into a circle, is a black hole, and drinks the storm.
import { flipper, TIP } from "./einseal.js";
import { storm } from "./einseal-enemy.js";
import * as K from "./einseal-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const HIT = 0.4;
const C = [640, 318], R = 158, CLOSED = 1.02;
// the stroke: in from the lower left, up through the storm's eye, and round into its own circle
const STROKE = [
  ...[[60, 700], [190, 610], [330, 520]],
  ...Array.from({ length: 29 }, (_, i) => { const a = 2.55 + (i / 28) * 6.45, r = R * (1.25 - 0.25 * Math.min(1, i / 10)); return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; }),
];
const paw = (P, x, y, k, t, sx = 1) => P.with((px, py) => [x + (px - TIP[0] - 8) * k * sx, y + (py - TIP[1] - 10) * k, k], () => flipper(P, { t, stroke: 0 }));

function wind(F, t) {
  const coil = outCubic(ramp(0, 0.3, t)), go = inCubic(ramp(0.3, HIT, t)), cam = { x: 640, y: 360, zoom: mix(1.12, 1.24, coil), roll: mix(0, 0.06, coil) - 0.12 * go };
  storm(F, t + 3, { cam: { x: 770, y: 300, zoom: 1.2 }, planets: false });
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#07040f", a1: 0.45 * coil, wob: 0 });
    const x = mix(mix(560, 420, coil), 700, go), y = mix(mix(300, 390, coil), 260, go);
    if (go > 0) P.line([[380, 420], [520, 330], [x, y]], [0, 40 * go, 90 * go], "#fff6dc", { wob: 3, tex: 1 });
    paw(P, x, y, 2.1, twos(t), 1 + 0.25 * go);
    P.fill(K.oval(x, y, 20 + 50 * coil * (1 - go)), { col: [1.8, 1.4, 0.6], add: 1, soft: 50, a1: coil, wob: 0 });
  }, cam);
  return { ...K.LOOK, vig: 0.7, flash: 0.3 * (1 - smooth(0, 0.1, t)), zoomBlur: 0.12 * go };
}
function cut(F, t) {
  const a = t - HIT, close = outCubic(ramp(HIT, CLOSED, t)), cam = { x: 640, y: 360, zoom: 1.04 + 0.1 * Math.exp(-a * 7), roll: -0.02 * Math.exp(-a * 5) };
  storm(F, HIT + 3 + a * 0.3, { cam: { x: 770, y: 300, zoom: 1.2 + 0.1 * a }, planets: false });
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#07040f", a1: 0.3 + 0.35 * close, wob: 0 });
    P.fill(K.oval(C[0], C[1], R, R, 40), { col: "#04020a", a1: smooth(0.75, CLOSED, t), soft: 8 });
    const u = mix(0.5, 1, close), w = mix(46, 20, close);
    K.chalk(P, STROKE, w, { u, glow: 1, col: "#fff6dc" });
    K.chalk(P, STROKE.map(([x, y]) => [x + 16, y + 22]), w * 0.3, { u, col: K.GOLD });
    burst(P, a, 560, 420, 30, 1100, [1.9, 1.5, 0.7], 5); burst(P, a - 0.05, 640, 320, 24, 800, "#ffffff", 19);
    if (t < CLOSED) paw(P, mix(900, 1500, inCubic(ramp(HIT, 0.8, t))), mix(160, -100, ramp(HIT, 0.8, t)), 2.1, twos(t));
  }, cam);
  return { ...K.LOOK, bloom: 0.75, knee: 0.88, fringe: 0.008, flash: Math.max(Math.exp(-a * 16), 0.5 * Math.exp(-Math.abs(t - CLOSED) * 16)), flashC: [1, 0.92, 0.72], zoomBlur: 0.14 * Math.exp(-a * 10) };
}
export function shot6(F, t) {
  if (t < HIT) return wind(F, t);
  if (t < CLOSED) return cut(F, t);
  const a = t - CLOSED, pull = outCubic(ramp(CLOSED, 2.6, t)), cam = { x: 640, y: mix(330, 356, pull), zoom: mix(1.14, 0.98, pull), roll: mix(0.05, -0.05, pull) };
  const r = R * (0.9 + 0.1 * outBack(ramp(CLOSED, 1.3, t))) * (1 + 0.04 * smooth(2.1, 2.6, t)), left = 1 - smooth(1.45, 2.55, t);
  K.hole(F, t, cam, C[0], C[1], r, left);
  F.cels((P) => {
    for (let i = 0; i < 90; i++) {
      const h = (k) => hash(i * 13 + k), u = ramp(0, 0.5 + 0.7 * h(1), a), r0 = mix(r * (1.5 + 4 * h(2)), r, u * u), th = h(3) * 6.2832 + 5 * u + t * (1 + h(4));
      if (u >= 1) continue;
      const q = Array.from({ length: 9 }, (_, j) => { const v = j / 8, rr = r0 * (1 + 0.5 * v * (1 - u)) + 14 * (hash(i + j * 7 + Math.floor(t * 12)) - 0.5), b = th - v * (0.5 + u * 1.6); return [C[0] + rr * Math.cos(b), C[1] + rr * 0.86 * Math.sin(b)]; });
      P.line(q, [6 * h(5) + 2, 3, 0], i % 3 === 0 ? "#8a6ce8" : "#eeeaff", { a1: (0.5 + 0.4 * h(6)) * (1 - u * u), wob: 3, tex: 1 });
    }
    burst(P, a, C[0], C[1], 26, 1200, [1.8, 1.4, 0.6], 29);
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 70, big: 6, seed: 71, speed: 0.6 }));
  return { ...K.LOOK, bloom: 0.65, knee: 0.86, vig: 0.5, fringe: 0.004, zoomBlur: 0.06 * Math.exp(-a * 7) };
}

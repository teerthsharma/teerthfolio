// Shot 5, inside it: the Transparent World. Colour and motion stop, the demon is glass, and only its shape turns. Light: the loops.
import { smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval, SHEET } from "./hero-kit.js";
import { body, clutch, demon } from "./earring-seal-enemy.js";
import { glass, nearWood, night, POST, snow } from "./earring-seal-kit.js";

const HELD = 1.4; // the instant the world stopped, in the demon's own clock

const loop = (cx, cy, rx, ry, tilt, k, spin) => Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * 6.2832 + spin, w = 1 + 0.11 * Math.sin(3 * a + k) + 0.06 * Math.sin(5 * a - 2 * k), u = rx * w * Math.cos(a), v = ry * w * Math.sin(a); return [cx + u * Math.cos(tilt) - v * Math.sin(tilt), cy + u * Math.sin(tilt) + v * Math.cos(tilt)]; });
function glow(P, q, w, col, k) {
  const W = q.map(() => w * k);
  P.line(q, q.map(() => 5 * w * k), col, { add: 1, soft: 3 * w, a1: 0.14, wob: 0 });
  P.line(q, W, col, { wob: 0 });
  P.line(q, W.map((v) => v * 0.36), [2.2, 2.3, 2.4], { wob: 0 });
}
const THREAD = [[300, 90], [420, 250], [560, 300], [610, 430], [560, 520], [640, 540], [740, 500], [700, 380], [620, 330], [660, 230], [780, 190], [900, 250], [1010, 140]];
function shape(P, t) {
  const born = smooth(0.45, 1.1, t), spin = t * 0.5;
  [[640, 410, 190, 130, -0.12, 0.9, "#38d8ff"], [628, 420, 128, 92, 0.34, 1.8, "#58a8ff"], [652, 398, 80, 54, -0.5, 2.9, "#9a7cff"], [636, 412, 38, 27, 0.2, 4.1, "#d0b0ff"], [640, 232, 112, 70, 0.08, 5.2, "#38d8ff"]].forEach(([x, y, rx, ry, a, k, col], i) => {
    const on = smooth(i * 0.1, i * 0.1 + 0.4, born);
    if (on > 0) glow(P, loop(x, y, rx, ry, a + 0.12 * Math.sin(t * 1.3 + i), k + t * 0.7, i % 2 ? spin : -spin), 5.4 - 0.4 * i, col, on);
  });
  const n = Math.max(2, Math.ceil(THREAD.length * smooth(0.6, 1.5, t)));
  glow(P, THREAD.slice(0, n), 6.4, "#ffc040", 1);
  const u = ((t * 0.8) % 1) * (n - 1), j = Math.floor(u), [a, b] = [THREAD[j], THREAD[Math.min(n - 1, j + 1)]], x = mix(a[0], b[0], u - j), y = mix(a[1], b[1], u - j);
  P.fill(oval(x, y, 34), { col: [1.0, 0.7, 0.2], add: 1, soft: 30, wob: 0 });
  P.fill(oval(x, y, 9), { col: [2.6, 2.3, 1.6], wob: 0 });
}

export function shot5(F, t) {
  if (t < 0.42) { // the colour drains out of the last frame it moved in
    night(F, HELD, [196, 150, 150], { gap: [300, 980] });
    demon(F, HELD, { k: 1 });
    nearWood(F, HELD);
    snow(F, HELD, { seed: 11, near: 4 });
    clutch(F, HELD, { k: 1, big: 0.7 });
    return { ...POST, sat: 1 - smooth(0.04, 0.3, t), bloom: 0.2, vig: 0.5 };
  }
  const push = smooth(1.15, 2.5, t), cam = { x: 640, y: mix(356, 398, push), zoom: mix(0.9, 1.45, push) };
  F.cels((P) => {
    P.fill(SHEET, { col: "#03060c", wob: 0 });
    P.fill(oval(640, 360, 520, 360), { col: "#131f2e", soft: 300, wob: 0 });
  });
  F.cels((P) => glass(P, (D) => body(D, HELD), { a1: 1 - 0.45 * push }), cam);
  snow(F, HELD, { n: 60, near: 0, seed: 3 });
  F.cels((P) => shape(P, t), cam);
  return { ...POST, sat: 1.1, bloom: 0.75, knee: 0.9, vig: 0.6, grain: 0.035, flash: 0.45 * Math.max(0, 1 - Math.abs(t - 0.44) * 12), flashC: [0.85, 0.92, 1] };
}

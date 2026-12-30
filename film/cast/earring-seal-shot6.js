// Shot 6, the wide clearing: a pale outline of where the demon will be opens, then it moves and fits. Twice; the second time he is there.
// Light: the moon at the right and the outline itself. Calm snow below for the line.
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { bust, head, held } from "./earring-seal.js";
import { body } from "./earring-seal-enemy.js";
import { ground, night, outline, placed, POST, snow, tinted } from "./earring-seal-kit.js";

const HOME = { x: 1040, y: 316, s: 0.39 }, ONE = { x: 742, y: 318, s: 0.5 }, TWO = { x: 516, y: 336, s: 0.64 };
const between = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) - 70 * Math.sin(Math.PI * k), s: mix(a.s, b.s, k), ang: -0.16 * Math.sin(Math.PI * k) });

function future(P, t, at, age) {
  if (age < 0) return;
  const k = outBack(ramp(0, 0.3, age)), s = at.s * mix(0.82, 1, k);
  placed(P, { ...at, s }, (D) => outline(D, (E) => body(E, t), "#eefaff", "#1c4670", 26, smooth(0, 0.12, age)));
  if (age < 0.45) P.line(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 6.2832, r = 90 + 620 * outCubic(age / 0.45); return [at.x + r * at.s * Math.cos(a), at.y + r * at.s * 0.8 * Math.sin(a)]; }), Array(33).fill(5 * (1 - age / 0.45)), "#d8f4ff", { wob: 0 });
}
function him(P, t) {
  placed(P, { x: 214, y: 500, s: 0.66 }, (D) => {
    const N = tinted(D, "#0a1233", 0.46);
    outline(D, (E) => { bust(E, {}); head(E, { t, open: 0.5, yaw: 0.42, wind: 1 }); held(E, {}); }, "#bfe4ff", null, 17);
    bust(N, {}); head(N, { t, open: 0.5, yaw: 0.42, pitch: -0.03, swing: 0.06 * Math.sin(t * 3), wind: 1, key: 0.7 });
    held(N, { hilt: { x: 470, y: 600, ang: 0.86 }, glint: 0.75 });
  });
}

export function shot6(F, t) {
  const m1 = inCubic(ramp(0.66, 0.86, t)), m2 = inCubic(ramp(1.74, 1.94, t)), at = m2 > 0 ? between(ONE, TWO, m2) : between(HOME, ONE, m1);
  const push = smooth(0, 2.55, t), cam = { x: 640, y: 360, zoom: 1.0 + 0.045 * push };
  night(F, t, [1090, 130, 96], { gap: [220, 1100], shift: -40 });
  F.cels((P) => { ground(P, 452); }, cam);
  F.cels((P) => {
    P.fill(oval(at.x, at.y + 430 * at.s, 330 * at.s, 56 * at.s), { col: "#0a1230", a1: 0.6, soft: 24 });
    future(P, t, ONE, t - 0.1);
    future(P, t, TWO, t - 1.16);
    const moving = (m1 > 0 && m1 < 1) || (m2 > 0 && m2 < 1);
    if (moving) for (let i = 3; i > 0; i--) { const k = Math.max(0, (m2 > 0 ? m2 : m1) - 0.16 * i), a = m2 > 0 ? between(ONE, TWO, k) : between(HOME, ONE, k); placed(P, a, (D) => outline(D, (E) => body(E, t), "#2c4c6c", "#2c4c6c", 6, 0.6)); }
    for (const [t0, p] of [[0.86, ONE], [1.94, TWO]]) { // the fit: the outline rings once round it
      const a = t - t0; if (a < 0 || a > 0.22) continue;
      placed(P, p, (D) => outline(D, (E) => body(E, t), "#ffffff", null, 70 * (1 - a / 0.22), 1 - a / 0.22));
    }
    placed(P, at, (D) => body(D, t));
    if (t >= 1.16) him(P, t);
  }, cam);
  snow(F, t, { n: 80, near: 5, seed: 5 });
  const hit = Math.max(0, 1 - Math.abs(t - 0.88) * 12) + Math.max(0, 1 - Math.abs(t - 1.96) * 12);
  return { ...POST, flash: 0.28 * hit, flashC: [0.86, 0.95, 1], zoomBlur: 0.05 * hit };
}

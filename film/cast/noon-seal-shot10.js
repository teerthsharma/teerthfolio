// Shot 10, the palm shuts: one white breath (one huge place). Light: the burst, then dawn-pale shelves. Moving: the heap blown away.
import { hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { fillAll, fist, leaf, lib, motes, rightPage } from "./noon-seal-kit.js";
import { INK, ring } from "./noon-seal.js";

export function shot10(F, t) {
  const R = mix(60, 1500, outCubic(ramp(0.02, 0.5, t))), calm = smooth(0.34, 0.8, t);
  const cam = { x: 640, y: 360, zoom: mix(1.14, 1.0, outCubic(ramp(0, 0.6, t))) };
  lib(F, t, { light: [640, 300], k: 0.9, noon: 1 - 0.99 * calm, disc: [640, 340, R], cam });
  F.cels((P) => {
    fillAll(P, "#fff6d8", 0.82 * (1 - calm) * ramp(0.04, 0.1, t));
    for (let i = 0; i < 240; i++) {
      const a = hash(i + 11) * 6.2832, u = outCubic(ramp(0, 0.75, t)), r = 40 + 260 * hash(i + 12) + u * (600 + 700 * hash(i + 13));
      const x = 640 + r * Math.cos(a), y = 340 + r * 0.7 * Math.sin(a);
      if (x > -120 && x < 1400 && y > -120 && y < 840) leaf(P, x, y, 30 + 90 * hash(i + 14) ** 2, a + 7 * u, 1, { a1: 1 - ramp(0.25, 0.7, t), tilt: 0.3 + 0.6 * hash(i + 15) });
    }
    for (let i = 0; i < 3; i++) { const k = ramp(0.04 + i * 0.09, 0.6 + i * 0.09, t); if (k > 0 && k < 1) { const q = ring(640, 340, 1100 * outCubic(k), 780 * outCubic(k), 48); P.line([...q, q[0]], [26 * (1 - k), 26 * (1 - k)], i ? "#ffd97a" : INK); } }
    P.fill(ring(640, 340, 300), { col: [0.5, 0.38, 0.14], add: 1, soft: 240, a1: calm, wob: 0 });
    if (t > 0.3) rightPage(P, 640, mix(250, 340, smooth(0.3, 1.2, t)), 0.8 * outBack(ramp(0.3, 0.55, t)), 0.3 * (1 - smooth(0.3, 1.2, t)) * Math.cos(t * 9), ramp(0.45, 0.72, t), t);
    motes(P, t * 0.6, 90, [1.8, 1.6, 1.0]);
  }, cam);
  if (t < 0.3) F.cels((P) => fist(P, 640, 350, mix(1.25, 0.95, outBack(ramp(0, 0.12, t))), 1 - ramp(0.16, 0.3, t)), cam);
  return { bloom: 0.35 + 0.3 * (1 - calm), knee: 1.02, vig: 0.4 * calm, grain: 0.022, fringe: 0.004 * (1 - calm), sat: 1.08, zoomBlur: 0.16 * (1 - ramp(0.05, 0.4, t)), zoomAt: [0.5, 0.53] };
}

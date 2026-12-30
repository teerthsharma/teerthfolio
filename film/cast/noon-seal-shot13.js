// Shot 13, the pup again (huge place). Light: the barman turns to light and the light to the pup, his pages going after it as sparks.
import { hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { homeward } from "./hero-kit.js";
import { leaf, PUP } from "./noon-seal-kit.js";
import { ring } from "./noon-seal.js";
import { inked, keeper, spark } from "./noon-seal-shot1.js";

// eighteen loose pages wind in after him and go out in the burst
function pages(F, t, cam) {
  const a = t;
  if (a > 1.2) return;
  F.cels((P) => {
    for (let i = 0; i < 18; i++) {
      const u = ramp(0.08 + 0.012 * i, 0.64 + 0.006 * i, a), g = i * 2.4 + 5.5 * u, r = mix(250 + 90 * hash(i), 16, inCubic(u));
      if (u <= 0 || u >= 1) continue;
      const x = PUP[0] + r * Math.cos(g), y = PUP[1] - 24 + r * 0.45 * Math.sin(g) - 70 * (1 - u) * hash(i + 3), gold = smooth(0.3, 0.75, u);
      P.line(Array.from({ length: 6 }, (_, j) => { const h = g - 0.6 + j * 0.12; return [PUP[0] + r * Math.cos(h), y + r * 0.45 * (Math.sin(h) - Math.sin(g))]; }), [0, 5 * (1 - u) + 2], [1.5, 1.05, 0.4], { a1: 0.8 });
      if (gold < 0.99) leaf(P, x, y, 20 * (1 - 0.6 * u), g + 6 * u, 0.8, { a1: 1 - gold, tilt: 0.55 });
      if (gold > 0) spark(P, x, y, 13 * gold * (1 - 0.5 * u));
    }
    const ring1 = a - 0.64;
    if (ring1 > 0 && ring1 < 0.5) { const R = 30 + 300 * outCubic(ring1 / 0.5), q = ring(PUP[0], PUP[1] + 8, R, R * 0.36, 40); P.line([...q, q[0]], [7 * (1 - ring1 * 2) + 1, 7 * (1 - ring1 * 2) + 1], [1.6, 1.2, 0.5], { a1: 1 - ring1 * 2 }); }
  }, cam);
}

export function shot13(F, t) {
  const back = smooth(0.65, 1.2, t), cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...(t < 1.3 && cam) });
  if (t >= 1.3) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  // one last nod before the light takes him
  const nod = Math.sin(Math.PI * ramp(0.02, 0.22, t));
  const draw = (D, o) => keeper(t < 0.2 ? inked(D, 0.5) : D, { t: o.t, rub: 0, sweat: false, shut: t > 0.05, yaw: 0.12, pitch: 0.16 + 0.16 * nod, roll: 0.06 });
  const look = homeward(F, t, { t0: 0, pup: PUP, tint: [0.2, 0.16, 0.46], light: [1.1, 1.02, 0.84], glow: [0.8, 0.52, 0.1], spark: "#ffe28a", draw, extra: pages });
  return { ...look, flash: t < 0.12 ? 0.55 * look.flash : look.flash, sat: 1, bars: 0 };
}

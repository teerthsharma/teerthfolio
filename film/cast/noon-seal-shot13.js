// Shot 13, the pup again (huge place). Light: the barman turns to light and the light to the pup.
import { smooth } from "../fx.js";
import { mix } from "../painter.js";
import { homeward } from "./hero-kit.js";
import { PUP } from "./noon-seal-kit.js";
import { night } from "./noon-seal.js";

export function shot13(F, t) {
  const back = smooth(0.65, 1.2, t), cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...(t < 1.3 && cam) });
  if (t >= 1.3) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  return { ...homeward(F, t, { t0: 0, pup: PUP, tint: [0.2, 0.16, 0.46], light: [1.1, 1.02, 0.84], glow: [0.8, 0.52, 0.1], spark: "#ffe28a", draw: (D, o) => night(D, { t: o.t, stub: true, yaw: 0.1, pitch: 0.12, roll: 0.06 }) }), sat: 1, bars: 0 };
}

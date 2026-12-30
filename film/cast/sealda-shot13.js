// Shot 13, 16.1 s to the end: the lines shorten into stars, the stars are the moat, and there is the pup.
// The pup whole and upright; he turns to light and the light settles into it.
import { mix } from "../painter.js";
import { ramp, smooth } from "../fx.js";
import { homeward } from "./hero-kit.js";
import { bust } from "./sealda.js";
import { PUP, pool, warp } from "./sealda-kit.js";

const T0 = 0.35;
export function shot13(F, t) {
  if (t < T0) {
    const cam = { x: PUP[0], y: PUP[1] - 60, zoom: 1.9 };
    F.sky("PLATE", { t: 16.1 + t, tex: F.plate(16.1 + t), aa: 0, ...cam });
    pool(F, t, PUP, mix(0, 150, smooth(0.05, T0, t)), cam);
    warp(F, t, { stretch: 1 - smooth(0, 0.3, t), dark: 0, k: 1 - smooth(0.2, T0, t), at: PUP, cam });
    return { bloom: 0.6, knee: 0.95, vig: 0.4, grain: 0.028, fringe: 0.002, bars: 0.085 };
  }
  return homeward(F, t, {
    t0: T0, pup: PUP, tint: [0.1, 0.22, 0.42], light: [0.9, 1.1, 0.95], glow: [0.25, 0.9, 0.5], spark: "#c8ffd8",
    draw: (P, o) => bust(P, { t: o.t, open: 0.4 }),
  });
}

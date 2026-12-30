// Shot 1, 0 to 2 s: the pup by the moat; the water goes still and full of stars, the stars stretch and pull the frame in.
// One huge place, then the pup; daylight gives way to starlight, and the pup's shape grows two long ears.
import { mix } from "../painter.js";
import { inCubic, ramp, smooth, twos } from "../fx.js";
import { flat } from "./hero-kit.js";
import { bust } from "./sealda.js";
import { LOOK, oval, PUP, place, pool, warp } from "./sealda-kit.js";

export function shot1(F, t) {
  const k = smooth(0.15, 1.9, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1], k), zoom: 1 + 1.1 * k };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t > 0.45) pool(F, t, PUP, mix(640, 92, smooth(0.45, 1.05, t)) * (1 - smooth(1.4, 1.75, t)), cam);
  const go = smooth(1.05, 1.8, t);
  if (t > 1) warp(F, t, { stretch: go, at: PUP, dark: 0, k: smooth(1.0, 1.25, t), cam });
  const u = ramp(1.45, 2.0, t);
  const s = mix(0.2, 0.74, inCubic(u)), hero = { t: twos(t), saber: false, stick: false, arm: false };
  if (u > 0) F.cels((P) => {
    P.fill(oval(PUP[0], PUP[1] - 4, 320 * s, 230 * s), { col: [0.3, 1.2, 0.55], add: 1, soft: 130 * s, wob: 0 });
    P.with(place(PUP[0], PUP[1] + 4, s * 1.07, 602, 440), () => bust(flat(P, [0.7, 1.7, 0.95]), hero));
    if (u > 0.45) P.with(place(PUP[0], PUP[1] + 4, s, 602, 440), () => bust(P, { ...hero, shut: true }));
  }, cam);
  if (t < 0.3) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
  return { ...LOOK, bars: 0.085 * smooth(0.5, 1.1, t), vig: 0.45 * k, zoomBlur: 0.16 * smooth(1.35, 2.0, t), zoomAt: [0.5, 0.42], flash: smooth(1.9, 2.0, t), flashC: [0.02, 0.03, 0.06] };
}

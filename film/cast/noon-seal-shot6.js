// Shot 6, the change (face). Light: the noon disc arriving. Moving: the glasses come off, the eyes open, the crest springs up.
import { finger } from "./hero-kit.js";
import { inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { drift, lib, LOOK, motes } from "./noon-seal-kit.js";
import { bust, head, night, SUN } from "./noon-seal.js";

export function shot6(F, t) {
  if (t < 0.55) {
    const off = smooth(0.06, 0.42, t), cam = { x: 658, y: 356, zoom: mix(2.05, 2.3, t / 0.55) };
    lib(F, t, { light: [820, 260], k: 0.5 + 0.4 * off, noon: smooth(0.2, 0.55, t), disc: [650, 320, 110 + 130 * off], cam });
    const lift = [150 * off, -250 * off];
    F.cels((P) => night(P, { t, shut: t < 0.38, pitch: mix(0.2, 0.02, smooth(0.3, 0.5, t)), yaw: 0.14, roll: mix(0.13, 0.03, off), slide: 0, lift, rim: "#ffd884" }), cam);
    F.cels((P) => { const [x, y] = [690 + lift[0], 344 + lift[1]]; for (const [dx, dy, w] of [[20, -18, 12], [6, 14, 13]]) finger(P, [[x + 420, y + 120], [x + 150, y + 6 + dy], [x + dx, y + dy]], [w * 3, w * 1.7, w], { col: "#cfc7c8", col2: "#655c74" }); }, cam);
    return { ...LOOK, vig: 0.5, flash: 0.7 * inCubic(ramp(0.45, 0.55, t)), flashC: [1, 0.92, 0.7] };
  }
  const a = t - 0.55, g = outBack(ramp(0.55, 0.82, t)), settle = smooth(0.8, 1.4, t), cam = { x: 628, y: 334, zoom: mix(1.62, 1.45, smooth(0.55, 0.8, t)) + 0.07 * settle };
  lib(F, t, { light: SUN, noon: 1, disc: [618, 310, 300], cam });
  F.cels((P) => drift(P, t, 20, 12, 40, { clear: [300, 940], lx: 620, ly: 300, rise: 140 }), cam);
  F.cels((P) => { P.light = [0.7, -0.7]; bust(P, { t }); head(P, { t: twos(t), grow: g, open: mix(0.25, 0.66, smooth(0.75, 0.95, t)), yaw: -0.3, pitch: mix(0.05, -0.13, smooth(0.6, 0.95, t)), roll: -0.02 }); }, cam);
  F.cels((P) => motes(P, t, 50));
  return { ...LOOK, flash: 0.6 * (1 - ramp(0, 0.14, a)), flashC: [1, 0.92, 0.7], zoomBlur: 0.1 * Math.exp(-a * 14) };
}

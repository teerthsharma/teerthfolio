// 1. One huge place: the plate. The loop flings the pup's spray; it hangs, turns amber, and the pup stands up out of it as him.
// Light: the day going amber from the edges. Moves: spray, push in, the change.
import * as H from "./stone-god-seal.js";
import { PUP, plate, leaves, spray, oval, rise } from "./stone-god-seal-kit.js";
import { flat, hush, lens } from "./hero-kit.js";
import { burst, inCubic, ramp, twos } from "../fx.js";
import { mix } from "../painter.js";

export const TINT = [0.36, 0.2, 0.1]; // the dusk laid over the plate
const SEEN = 1.66;
export function shot1(F, t) {
  const push = rise(0.25, 1.9, t), cam = lens(PUP, push, 2.1), amber = rise(0.8, 1.2, t), grow = inCubic(ramp(1.3, 2.0, t));
  if (t < 0.25) { plate(F, t); return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }; }
  hush(F, t, PUP, TINT, 0.85 * rise(0.7, 1.4, t), cam);
  F.cels((P) => {
    spray(P, Math.min(t, 0.9), { amber, out: ramp(0.25, 0.7, t) });
    if (t > 1.2) P.fill(oval(PUP[0], PUP[1] - 60 * grow, 90 + 100 * grow, 70 + 150 * grow), { col: [0.85, 0.42, 0.04], add: 1, soft: 90, a1: 0.8 * rise(1.2, 1.5, t), wob: 0 });
    if (t > 1.35) {
      const k = mix(0.08, 0.5, grow), eye = rise(1.5, 1.72, t);
      P.with((x, y) => [PUP[0] + (x - 640) * k, PUP[1] + 40 + (y - 700) * k, k], () => {
        if (t >= SEEN) return H.portrait(P, { t: twos(t), glow: 1.6, a: [70, 560], b: [1240, 270] });
        H.portrait(flat(P, "#20100a"), { t: twos(t), a: [70, 560], b: [1240, 270] });
        for (const x of [588, 692]) P.fill([[x, 178, 1], [x + 18, 202, 1], [x, 226, 1], [x - 18, 202, 1]], { col: [2.8, 1.9, 0.5], a1: eye, wob: 0 });
      });
      burst(P, t - 1.4, PUP[0], PUP[1] - 20, 22, 420, "#ffd060", 4);
    }
    leaves(P, t, Math.round(12 * amber), 3);
  }, cam);
  return { bloom: 0.45 * rise(0.6, 1.4, t), knee: 1.0, vig: 0.35 * amber, grain: 0.025, fringe: 0, sat: 1.02, bars: 0.085 * rise(0.5, 1.1, t), flash: Math.max(0.5 * ramp(1.86, 2.0, t), t >= SEEN ? 0.55 * (1 - ramp(SEEN, SEEN + 0.14, t)) : 0), flashC: [1, 0.86, 0.55] };
}

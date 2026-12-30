// The enemy: the wall of faceless keepers in front of the window, close, arms out.
import { outBack, ramp, smooth } from "../fx.js";
import { scene } from "./striker-seal-enemy.js";
import { LOOK } from "./striker-seal-kit.js";

export function shot3(F, t) {
  scene(F, t, { push: 0.12 * (1 - outBack(ramp(0, 0.24, t))) + 0.04 * smooth(1.55, 2.1, t), thrust: 0.6 * outBack(ramp(0.05, 0.3, t)) - 0.6 + outBack(ramp(1.45, 1.7, t)) });
  return { ...LOOK, flash: 0.35 * (1 - smooth(0, 0.14, t)), zoomBlur: 0.08 * Math.exp(-t * 11) };
}

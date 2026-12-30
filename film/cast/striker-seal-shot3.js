// The enemy: the wall of faceless keepers in front of the window, close, arms out. He has an eye on the shape behind them.
import { ramp, smooth } from "../fx.js";
import { scene } from "./striker-seal-enemy.js";
import { LOOK } from "./striker-seal-kit.js";

export function shot3(F, t) {
  scene(F, t);
  const second = Math.exp(-Math.max(0, t - 1.45) * 12) * ramp(1.44, 1.46, t);
  return { ...LOOK, bloom: 0.55, flash: 0.35 * (1 - smooth(0, 0.14, t)), zoomBlur: 0.08 * Math.exp(-t * 11) + 0.05 * second };
}

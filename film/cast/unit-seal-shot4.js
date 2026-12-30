// The thing turns. One yellow eye opens. The bands stop. All the eyes open at once and look, and then nothing moves for two seconds.
import { angel } from "./unit-seal-enemy.js";
import { LOOK } from "./unit-seal-kit.js";
import { outCubic, ramp, smooth } from "../fx.js";

export function shot4(F, t) {
  const spin = 0.5 - 0.42 * (1 - outCubic(ramp(-0.3, 0.65, t))), open = smooth(0.72, 0.8, t);
  angel(F, Math.min(t, 0.7), { open, spin, first: smooth(0.18, 0.5, t), cam: { x: 640, y: 360 - 6 * ramp(0.8, 2.7, t), zoom: 1 + 0.035 * ramp(0, 2.7, t) } });
  return { ...LOOK, vig: 0.42, flash: 0.6 * Math.max(0, 1 - Math.abs(t - 0.73) * 14), flashC: [0, 0, 0] };
}

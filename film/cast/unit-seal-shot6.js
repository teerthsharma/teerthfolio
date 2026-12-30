// The flower opens and rains: thousands of black spears, silent, slow because they are far and enormous; a few gold.
import { angel } from "./unit-seal-enemy.js";
import { LOOK, spears } from "./unit-seal-kit.js";
import { outCubic, ramp, smooth } from "../fx.js";

export function shot6(F, t) {
  const k = ramp(0, 1.1, t);
  angel(F, t, { open: 1, bloom: 0.25 + 0.75 * outCubic(ramp(0, 0.8, t)), cam: { x: 640, y: 372 - 22 * k, zoom: 0.86 - 0.04 * k } });
  spears(F, t, smooth(0.15, 0.85, t));
  return { ...LOOK, vig: 0.34 };
}

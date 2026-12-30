// The red sea, dead flat: a town, one lit window, the crossing lamps. The water holds a ring the sky does not have; then it does.
import { LOOK, sea } from "./unit-seal-kit.js";
import { ramp, smooth } from "../fx.js";

export function shot2(F, t) {
  sea(F, t, { hz: 420, ring: smooth(1.15, 1.45, t), cam: { x: 640, y: 380 - 6 * ramp(0, 1.8, t), zoom: 1.04 + 0.05 * ramp(0, 1.8, t) } });
  return { ...LOOK, vig: 0.3, flash: 0.35 * (1 - smooth(0, 0.14, t)), flashC: [0, 0, 0] };
}

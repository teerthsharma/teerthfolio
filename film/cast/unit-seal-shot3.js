// Close on the muzzle over the clamp: the whiskers tremble once. Nothing else says it is afraid.
import { LOOK, portrait, sea } from "./unit-seal-kit.js";
import { ramp, smooth } from "../fx.js";

export function shot3(F, t) {
  sea(F, t, { hz: 560, rain: 0.6, cam: { x: 640, y: 420, zoom: 1.6 } });
  portrait(F, t, { key: "#c4d2ff", lid: 0.66, yaw: 0.14, tremble: smooth(0.16, 0.24, t) * (1 - smooth(0.42, 0.56, t)) }, { paw: false, cam: { x: 655, y: 286, zoom: 2.75 }, push: 0.03 * ramp(0, 0.7, t) });
  return { ...LOOK, vig: 0.5, bloom: 0.45 };
}

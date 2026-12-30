// 3, bust: the portrait. Light: one hard light upper left, the cross behind him. Moves: the cape lifts, the hair stirs, a slow push.
import { outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.5;
export function shot3(F, t) {
  const k = smooth(0, DUR, t), lift = outBack(ramp(0.35, 0.8, t)), glow = 1 + 0.45 * Math.sin(Math.PI * ramp(0.85, 1.25, t));
  H.portrait(F, 3 + twos(t, 24), { lift, glow, roll: -0.055 + 0.02 * k, pitch: -0.07 - 0.03 * k }, { x: 640, y: mix(292, 280, k), zoom: mix(0.95, 1.08, k) });
  return K.LOOK;
}

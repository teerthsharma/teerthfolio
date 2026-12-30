// Shot 4, 2.2 s. A, EYES: shut, then very bright blue over the half-moons. B, BUST, held: he is still; every candle in the room leans to him.
// Light: candle gold from the wand, cool silver on the far side. Moves: the lids, the glint, a slow push, the flames.
import * as K from "./sealburdor-kit.js";
import { ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export function shot4(F, t) {
  const d = twos(t), open = 0.66 * smooth(0.32, 0.44, t);
  if (t < 0.8) {
    K.portrait(F, t, { t: d, open, shut: t < 0.32, look: [0, -2] }, { x: 640, y: 236, zoom: 2.9 + 0.35 * t + 0.25 * smooth(0.32, 0.5, t), roll: 0.02 }, { edge: 700, snake: false, lean: 0.3 });
    return { ...K.LOOK, bars: 0.11, bloom: 0.5 + 0.4 * Math.exp(-Math.max(0, t - 0.4) * 6) * smooth(0.32, 0.4, t), flash: 0.25 * (1 - smooth(0, 0.12, t)) };
  }
  const a = t - 0.8, lean = smooth(0.15, 0.75, a);
  K.portrait(F, t, { t: d, yaw: -0.14, pitch: 0.08, roll: -0.04, open: 0.58, look: [0, -2], glow: 1 }, { x: 618, y: 270, zoom: 0.97 + 0.07 * a, roll: 0.025 }, { lean });
  return { ...K.LOOK, vig: 0.4 + 0.12 * smooth(0.2, 1, a) };
}

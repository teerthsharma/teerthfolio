// Shot 7, the muzzle: one breath. Light: cold moon on the near side, then the blade taking fire from below. Moves: vapour, whiskers, flame.
import { smooth } from "../fx.js";
import { mix } from "../painter.js";
import { breath, head, katana } from "./earring-seal.js";
import { FIRE, night, POST, ribbon, snow, WATER } from "./earring-seal-kit.js";

// up the near side of the frame, clear of the line
export const EDGE = [[60, 860], [120, 600], [190, 360], [270, 130], [380, -120]];

export function shot7(F, t) {
  const u = smooth(0, 0.7, t), front = smooth(0.12, 0.68, t);
  night(F, t, [1100, 170, 240]);
  F.cels((P) => { head(P, { t: t + 0.3, open: mix(0.5, 0.28, u), yaw: 0.16, swing: 0.05 * Math.sin(t * 3), wind: 1.6 }); breath(P, t + 0.3, { x: 674, y: 308, k: 0.9 }); }, { x: 636, y: 276, zoom: 2.4 + 0.22 * u });
  F.cels((P) => {
    ribbon(P, EDGE, 74, t * 1.6, { pal: WATER, from: front });
    ribbon(P, EDGE, 74, t * 1.6, { pal: FIRE, to: front });
    katana(P, 70, 850, 0.26, 1100, { glint: front * 0.8 });
  });
  snow(F, t, { n: 30, near: 3, seed: 17 });
  return { ...POST, bloom: 0.55, vig: 0.52, tint: [1 + 0.07 * front, 1, 1 - 0.05 * front] };
}

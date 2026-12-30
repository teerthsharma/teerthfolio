// Shot 3, the bust, held: the portrait with the water standing behind him. Light: the moon behind. Moves: cards, breath, water, a slow push.
import { smooth } from "../fx.js";
import { breath, bust, head, held } from "./earring-seal.js";
import { nearWood, night, POST, ribbon, snow } from "./earring-seal-kit.js";

export const CURL = [[282, 40], [160, 170], [176, 360], [330, 476], [620, 455], [884, 420], [1044, 332], [1120, 200], [1080, 84], [958, 58], [890, 132], [918, 226], [1000, 236]];
const under = (x, y) => [640 + (x - 640) * (1 + 0.00042 * (y - 240)), y];

export function shot3(F, t) {
  const u = smooth(0, 1.5, t), cam = { x: 632, y: 250, zoom: 1.08 + 0.05 * u };
  night(F, t, [712, 196, 318], { gap: [300, 980] });
  F.cels((P) => ribbon(P, CURL, 76, t), cam);
  nearWood(F, t);
  F.cels((P) => P.with(under, () => {
    bust(P, {});
    head(P, { t, open: 0.58, pitch: -0.045, yaw: 0.2, roll: -0.075, dx: 8, swing: 0.09 * Math.sin(t * 3.4 + 1), wind: 1 });
    held(P, { glint: 0.42 + 0.2 * u });
    breath(P, t, { x: 684, y: 325, k: 0.95 });
  }), cam);
  snow(F, t);
  return { ...POST };
}

// Shot 4, the enemy's face at the lens: it comes through the trees. Light: a low moon behind and its own eyes. Moves: it, bark, the palm.
import { inCubic, outBack, ramp, smooth } from "../fx.js";
import { clutch, demon } from "./earring-seal-enemy.js";
import { nearWood, night, POST, snow } from "./earring-seal-kit.js";

export function shot4(F, t) {
  const k = smooth(0, 1.4, t), big = outBack(ramp(0.7, 0.95, t)), lunge = inCubic(ramp(1.15, 1.4, t));
  night(F, t, [196, 150, 150], { gap: [300, 980] });
  demon(F, t, { k, cam: { x: 640, y: 350, zoom: 0.98 + 0.08 * k + 0.12 * lunge } });
  nearWood(F, t);
  snow(F, t, { seed: 11, near: 4 });
  clutch(F, t, { k: k + 1.4 * lunge, big: 0.25 * k + 0.75 * big + 0.3 * lunge });
  return { ...POST, vig: 0.5, zoomBlur: 0.1 * lunge + 0.06 * Math.max(0, 1 - Math.abs(t - 0.92) * 10), zoomAt: [0.6, 0.45] };
}

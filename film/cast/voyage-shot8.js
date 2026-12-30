// 8: the dive, his face from below, very close. Light: the last blue from above on the brim. Ropes, drops and the brim stream upward; he is still.
import { ramp, shake, smooth, twos } from "../fx.js";
import * as H from "./straw-seal.js";
import { at, deep, LOOK, ropes, updraft } from "./voyage-kit.js";

export function shot8(F, t) {
  const d = twos(t), k = smooth(0, 0.55, t), j = shake(t, [[0, 9, 2]]);
  deep(F, t * 3, 0.2 + 0.5 * k);
  F.cels((P) => updraft(P, t * 1.2, { n: 40, k: 1, seed: 15 }));
  const cam = { x: 640 + j[0], y: 322 + j[1], zoom: 1.04 + 0.12 * k, roll: 0.13 - 0.05 * k };
  F.cels((P) => at(P, { x: 640, y: 392, s: 1.42 }, () => {
    H.head(P, { t: d * 4, wear: false, lid: 0.42, shade: 0.55, sure: 0.9, glow: 0.3, pitch: 0.09, rim: "#8fd4ff" });
    P.with((x, y) => [x, y - 30 - 8 * Math.sin(t * 38 + x * 0.02) * Math.min(1, Math.abs(x - 640) / 200)], () => H.hat(P, { t: d * 5 }));
  }, 640, 255), cam);
  F.cels((P) => ropes(P, t, { xs: [90, 228, 1076, 1200], k: 1.5 }));
  F.cels((P) => updraft(P, t * 1.8, { n: 10, k: 1.7, seed: 77, x0: -100, w: 1500 }));
  return { ...LOOK, vig: 0.42, bloom: 0.4, zoomBlur: 0.05 + 0.08 * (1 - ramp(0, 0.18, t)), zoomAt: [0.5, 0.45] };
}

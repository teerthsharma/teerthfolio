// Shot 2, the eyes: lids shut while the mark burns in, then open. Light: the ember on the brow against the moon from the right.
import { outBack, ramp, smooth } from "../fx.js";
import { head } from "./earring-seal.js";
import { night, POST, ribbon, snow } from "./earring-seal-kit.js";

export function shot2(F, t) {
  const push = smooth(0, 1.3, t), open = 0.66 * outBack(ramp(0.76, 0.9, t)), flare = 0.6 * smooth(0.2, 0.55, t) * (1 - 0.7 * smooth(0.7, 1.2, t));
  night(F, t, [1030, 130, 260]);
  F.cels((P) => head(P, { t, open, burn: smooth(0.08, 0.6, t), glow: flare, pitch: -0.02, yaw: 0.08, swing: 0.07 * Math.sin(t * 3.4), wind: 1 }), { x: 652, y: 170, zoom: 2.8 + 0.3 * push });
  snow(F, t, { n: 30, near: 6, seed: 7 });
  const off = ramp(0, 0.22, t);
  if (off < 1) F.cels((P) => ribbon(P, [[-260, 940], [220, 660], [560, 520], [760, 250], [1180, 80], [1600, -160]], 660, t + 2.2, { from: off, claw: 1.6 }));
  return { ...POST, bloom: 0.5, vig: 0.5, zoomBlur: 0.07 * Math.max(0, 1 - Math.abs(t - 0.82) * 9), flash: 0.3 * Math.max(0, 1 - Math.abs(t - 0.84) * 12), flashC: [1, 0.9, 0.82] };
}

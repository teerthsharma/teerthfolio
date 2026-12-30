// Shot 8, 10.5 to 11.3 s: one raised wing tears the hall apart: columns, plates and glass, all of it thrown.
// His bust from below, the wing swinging up, pieces rushing at the lens. Red light, frost breath.
import { mix } from "../painter.js";
import { outBack, ramp, smooth } from "../fx.js";
import { vader } from "./sealda-enemy.js";
import { debris, dust, hall, LOOK } from "./sealda-kit.js";

export function shot8(F, t) {
  const up = outBack(ramp(0.04, 0.3, t)), push = smooth(0, 0.8, t), cam = { x: mix(590, 610, push), y: mix(285, 250, push), zoom: mix(1.04, 1.16, push), roll: 0.09 };
  hall(F, 10.5 + t, { foe: 1, hor: 600, R: 380, win: [640, 230], broke: ramp(0.22, 0.3, t), cam });
  F.cels((P) => debris(P, 10.5 + t, { from: [330, 250] }), cam);
  F.cels((P) => { vader(P, { t, wing: up, saber: 1 }); dust(P, t, [1.2, 0.3, 0.2], 40, 23); }, cam);
  F.cels((P) => debris(P, 10.5 + t, { from: [250, 330], near: true, seed: 3 }), cam);
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.08 * Math.max(0, 1 - Math.abs(t - 0.3) * 7), flash: 0.4 * Math.max(0, 1 - Math.abs(t - 0.28) * 11), flashC: [1, 0.35, 0.25] };
}

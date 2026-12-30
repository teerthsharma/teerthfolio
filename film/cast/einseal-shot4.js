// Shot 4, bust from behind: the storm pours over the sky and drags the paths long, shears the planets. He has not moved; only the hair has.
import { fromBehind } from "./einseal.js";
import { EYE, storm } from "./einseal-enemy.js";
import * as K from "./einseal-kit.js";
import { hash, outCubic, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export function shot4(F, t) {
  const pull = smooth(0.12, 1.15, t), cam = { x: mix(700, 770, outCubic(t / 1.8)), y: mix(350, 315, outCubic(t / 1.8)), zoom: mix(1.14, 1.34, smooth(0, 1.8, t)), roll: mix(0.05, -0.02, smooth(0, 1.8, t)) };
  storm(F, t + 1, { cam, pull });
  F.cels((P) => { for (let i = 0; i < 70; i++) { const u = (hash(i + 5) + t * (0.5 + hash(i))) % 1, a = hash(i + 9) * 6.2832, r = 900 * (1 - u * u) + 90, x = EYE[0] + r * Math.cos(a), y = EYE[1] + r * 0.72 * Math.sin(a), L = 20 + 130 * u * pull; P.line([[x + L * Math.cos(a), y + L * 0.72 * Math.sin(a)], [x, y]], [0, 2 + 6 * hash(i + 3)], i % 5 ? "#e8e4f6" : "#ffd58a", { a1: 0.75 * pull, wob: 0.5 }); } }, cam);
  F.cels((P) => P.with((x, y) => [214 + (x - 640) * 0.92, 470 + (y - 250) * 0.92, 0.92], () => fromBehind(P, { t: twos(t), blow: [46 * pull + 7 * Math.sin(twos(t) * 17), -20 * pull] })), { x: 640, y: 360, zoom: 1 + 0.05 * smooth(0, 1.8, t) });
  F.cels((P) => K.dust(P, t, { n: 80, big: 8, seed: 41, speed: -2, avoid: [760, 330, 320] }));
  return { ...K.LOOK, vig: 0.68, bloom: 0.45, knee: 0.9, fringe: 0.004, flash: 0.55 * (1 - smooth(0, 0.16, t)), flashC: [0.6, 0.45, 1], zoomBlur: 0.09 * Math.exp(-t * 8), zoomAt: [0.62, 0.6] };
}

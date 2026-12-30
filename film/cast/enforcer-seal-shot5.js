// 5, close on the two toys, pulling back: behind the pillar goes one, out come two; the night turns and the ring closes red.
import { city, LOOK, rain, RED, street } from "./enforcer-seal-kit.js";
import { hung, screen, watcher } from "./enforcer-seal-enemy.js";
import { verdict } from "./enforcer-seal.js";
import { outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const HITS = [[0.5, 8, 0.1], [1.35, 18]];
export function shot5(F, t) {
  const back = smooth(0.85, 1.25, t), cam = { x: 640, y: mix(318, 344, back), zoom: mix(1.9 + 0.15 * t, 1.02 + 0.02 * t, back), roll: mix(-0.04, 0.02, back) };
  const out = outBack(ramp(0.5, 0.82, t)), red = smooth(0.7, 1.2, t);
  const toys = t < 0.45 ? [[mix(380, 652, smooth(0, 0.4, t)), 1]] : [[mix(652, 440, out), 1], [mix(652, 864, out), -1]];
  city(F, t, { cam: { zoom: 1.02 + 0.3 * (1 - back) } });
  F.cels((P) => street(P, t, red), cam);
  F.cels((P) => P.with(hung, () => {
    screen(P, t, { toys, red, split: smooth(0.75, 1.1, t), tear: smooth(0.6, 1, t) });
    verdict(P, { x: 652, y: 326, rx: 430, ry: 268, word: "VIOLATION", h: 46, w: 12, t, col: RED, ink: "#ffd0ca", k: ramp(1.0, 1.35, t) });
  }), cam);
  if (back > 0) F.cels((P) => watcher(P, t, red), { x: mix(440, 640, back), y: 360, zoom: 1 });
  F.cels((P) => rain(P, t, 80, 0.4, { seed: 5 }));
  return { ...LOOK };
}

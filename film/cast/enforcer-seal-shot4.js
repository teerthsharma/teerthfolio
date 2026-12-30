// 4, one huge place: the screen in the street, one penguin behind the pillar and out, the same; the ring closes green. Light: the screen.
import { city, GREEN, LOOK, rain, street } from "./enforcer-seal-kit.js";
import { hung, screen, watcher } from "./enforcer-seal-enemy.js";
import { verdict } from "./enforcer-seal.js";
import { ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const HITS = [[1.55, 7, 0.1]];
export function shot4(F, t) {
  const cam = { x: 640, y: 344, zoom: 1.0 + 0.035 * t, roll: 0.02 };
  const x = t < 0.75 ? mix(350, 652, smooth(0.05, 0.6, t)) : mix(652, 900, smooth(0.8, 1.3, t));
  city(F, t, { cam: { zoom: 1.02 } });
  F.cels((P) => street(P, t), cam);
  F.cels((P) => P.with(hung, () => {
    screen(P, t, { toys: [[x, 1]] });
    verdict(P, { x: 652, y: 326, rx: 430, ry: 268, word: "CERTIFIED", h: 46, w: 12, t, col: GREEN, ink: "#eafff2", k: ramp(1.2, 1.6, t) });
  }), cam);
  F.cels((P) => watcher(P, t));
  F.cels((P) => rain(P, t, 80, 0.4));
  return { ...LOOK, flash: t > 1.55 ? 0.14 * Math.exp(-(t - 1.55) * 12) : 0, flashC: [0.5, 1, 0.75] };
}

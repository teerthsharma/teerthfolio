// Shot 3, 2.2 s. SIZE: the serpent's head, close. It slides along the shelves and drinks the bright glasses; the dead grey ones it leaves.
// Light: cold silver from the glasses, which go out one after another. Moves: the head sliding in, the threads, the dark coming after it.
import * as K from "./sealburdor-kit.js";
import { prey, serpent, wisps } from "./sealburdor-enemy.js";
import { motes } from "./hero-kit.js";
import { inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// the near shelf: x, whether it holds a light, when that light is drunk
const ROW = [[60, 1, 1.75], [185, 0], [310, 1, 1.3], [440, 1, 0.85], [565, 0], [1180, 1, 0.4]];
export function shot3(F, t) {
  const inn = outCubic(ramp(0, 0.6, t)), x = mix(1320, 720, inn) - 70 * ramp(0.6, 2.2, t), at = { x, y: 285 + 16 * Math.sin(t * 3), s: 0.84 };
  const cam = { x: 640, y: 360, zoom: 1.02 + 0.06 * smooth(0.3, 2.2, t), roll: -0.035 };
  K.library(F, t, { ...cam, x: mix(300, 520, t / 2.2), pool: [200, 560], edge: mix(1340, 260, smooth(0.2, 2.1, t)), warm: 0.5, dim: 0.95 });
  serpent(F, t, { ...at, gape: 0.75 + 0.25 * Math.sin(t * 5), front: (P) => prey(P, t) }, cam);
  motes(F, t, K.COLD, 30, cam);
  F.cels((P) => {
    K.shelf(P, 604, -90, 640); K.shelf(P, 604, 1080, 1370);
    ROW.forEach(([jx, live, out], i) => K.jar(P, jx, 604, 1.05, live ? 1 - smooth(out, out + 0.18, t) : 0, t, { i }));
    ROW.forEach(([jx, live, out], i) => { if (live) K.thread(P, [jx, 548], [at.x - 250 * at.s, at.y + 75], ramp(out - 0.12, out + 0.22, t) * 1.6, t, { lift: 70, i }); });
  }, cam);
  wisps(F, t, at, cam);
  F.cels((P) => K.candle(P, 70, 690, 1.9, [520, 480], t, { blur: 10, i: 3 }));
  return { ...K.LOOK, zoomBlur: 0.08 * (1 - smooth(0.05, 0.4, t)), tint: [0.94, 0.98, 1.08] };
}

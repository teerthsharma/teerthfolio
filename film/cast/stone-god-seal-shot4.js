// 4. One huge place: the river's own wave stands up behind him while he pours tea.
// Light: the sun small in the curl, gold rim on him. Moves: the wave rises, spray, the tea.
import { wave, watcher } from "./stone-god-seal-enemy.js";
import { LOOK, sky, rise, leaves } from "./stone-god-seal-kit.js";
import { outCubic, ramp } from "../fx.js";

export function shot4(F, t) {
  const up = outCubic(ramp(0, 1.15, t)), loom = rise(1.0, 1.5, t);
  sky(F, t, { sun: [878, 424], storm: 0.4 + 0.3 * up });
  F.cels((P) => { P.with((x, y) => [x - 140 * (1 - up) + 26 * loom, y + 420 * (1 - up)], () => wave(P, { t: t * 1.3 })); }, { x: 690, y: 300 - 8 * loom, zoom: 0.96 + 0.03 * t });
  F.cels((P) => { watcher(P, { t }); leaves(P, t, 5, 33, 0.8); }, { x: 640 + 14 * t, y: 360 + 8 * t, zoom: 1 + 0.035 * t });
  return { ...LOOK, vig: 0.5 };
}

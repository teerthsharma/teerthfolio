// Aether-Lang: the strongest, worn by the seal. Two lights circle the pup and he stands up blindfolded over a city at night. A curse with a
// volcano for a head swings, and the fist never arrives. The band goes up; the sign; the void. The curse is shown everything at once, blue
// and red are put together, and violet takes him and the street behind him. Then the pup. The shots are in cast/six-eyes-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/six-eyes-air.js";
import * as A from "../cast/six-eyes-film.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 17.8;
export const fps = 24;
const HOME = 17;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [2.0, A.rise], [2.75, A.reveal], [3.75, A.comes], [4.45, A.never], [5.45, A.eyes], [6.3, A.sign], [7.3, A.infinite],
  [8.9, A.drowned], [10.25, A.calm], [11.7, A.both], [12.92, A.merge], [13.26, A.gone], [14.7, A.still], [15.8, A.home], [HOME, plate],
];
const HITS = [[2.75, 20, 0.2], [3.75, 14, 0.3], [4.45, 26, 0.14], [5.45, 24, 0.2], [6.42, 8], [7.3, 16, 0.3], [9.6, 14], [12.92, 40, 0.25], [13.26, 22, 0.5], [13.96, 34, 0.35]];
const STRIKES = [{ t: 4.5, x: 640, y: 330, k: 0.7, col: "#bfe4ff", ink: "#060a1c", flat: 0, chips: 12, lines: 0 }];

export async function load(F) {
  loadKit(F);
  loadAir(F);
  // plates 22 and 23 were shot washed out: the loop stops short of them
  await F.loadPlates("p-aether-lang", 22);
}
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 15.8 - 1e-6 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t), ...strike(F, t, STRIKES) });
}

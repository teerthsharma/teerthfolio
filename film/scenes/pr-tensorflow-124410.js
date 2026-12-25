// tensorflow #124410: the vampire who stops time, worn by the seal. A clock is drawn on the snow round the pup; he stands up under Cairo's moon;
// the golden figure rises and the world stops in two colours. Four knives hang round the man in the cap, one of them was never needed, and three
// go on when time does, with the golden one's fists behind them. The shots are in cast/stopped-hour-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/stopped-hour-air.js";
import * as A from "../cast/stopped-hour-film.js";
import { shake } from "../fx.js";

export const dur = 20;
export const fps = 24;
const HOME = 19.2;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.5, A.reveal], [3.6, A.parts], [4.5, A.facing], [5.35, A.stand], [A.STOP, A.stops], [7.45, A.stroll], [9, A.throws],
  [9.5, A.four], [11.1, A.judge], [12, A.flick], [12.6, A.three], [A.GO, A.goes], [17, A.still], [18, A.home], [HOME, plate],
];
const HITS = [[1.95, 16], [2.5, 20, 0.2], [3.6, 12], [3.9, 12], [4.2, 12], [5.45, 18, 0.3], [A.STOP, 40, 0.3], [9.25, 16], [9.5, 14, 0.1], [12.125, 30, 0.2], [A.GO, 40, 0.3], [13.6, 18, 2.4], [14.7, 22, 0.3], [15.5, 26, 0.5], [16.75, 60, 0.12]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("pr-tensorflow-124410"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 18 - 1e-6 || (t > 7.2 && t < 9) || (t > 9.75 && t < 12) ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

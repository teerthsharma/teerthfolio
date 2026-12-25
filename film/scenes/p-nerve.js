// nerve: the student with the black notebook, worn by the seal. He writes down four claims of his own, strikes three of them out, and laughs because
// the fourth will not die. The shots are in cast/written-name-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/written-name-air.js";
import * as A from "../cast/written-name-film.js";
import { shake } from "../fx.js";

export const dur = 19;
export const fps = 24;
const HOME = 18.2;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.55, A.reveal], [3.85, A.eye], [4.75, A.reaper], [5.95, A.write], [7.15, A.crisp], [8.4, A.strike], [10.5, A.hearts],
  [12, A.laugh], [13.7, A.dawn], [15.2, A.still], [17, A.home], [HOME, plate],
];
const HITS = [[0.95, 6], [1.95, 16], [2.55, 16, 0.2], [3.85, 12], [4.75, 18, 0.3], [5.95, 9, 1.4], [7.75, 34, 0.2], [9, 20], [9.45, 22], [9.9, 26], [12, 26, 0.3], [12.5, 9, 1.6], [13.7, 14]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("p-nerve"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 14.6 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

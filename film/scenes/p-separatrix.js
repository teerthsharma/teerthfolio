// separatrix: the boy with the golden wind, worn by the seal. An arrow falls beside the pup and the snow flowers; the boss cuts a moment out of
// time and strikes; the pale stand hands every bit of it back, to zero, and the rush follows. The shots are in cast/back-to-zero-film.js.
import { load as loadAir } from "../cast/back-to-zero-air.js";
import * as A from "../cast/back-to-zero-film.js";
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { shake } from "../fx.js";

export const dur = 18.9;
export const fps = 24;
const HOME = 18.1;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.5, A.reveal], [3.75, A.rival], [4.8, A.erased], [5.65, A.blow], [6.6, A.stand], [7.95, A.gaze], [8.45, A.back],
  [10.2, A.sentence], [11.5, A.rush], [14.45, A.well], [15.7, A.still], [16.9, A.home], [HOME, plate],
];
const HITS = [[0.8, 14], [1.95, 16], [2.5, 18, 0.2], [4.15, 20, 0.25], [4.8, 26, 0.25], [6, 44, 0.25], [6.6, 20, 0.3], [7.95, 14], [8.45, 24, 0.3], [11.5, 26, 0.3], [11.6, 18, 2], [12.5, 22, 0.3], [13.2, 26, 0.5], [14.2, 60, 0.1]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("p-separatrix"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 14.6 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

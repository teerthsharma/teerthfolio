// caustic: the ghost of the old war, worn by the seal. Red marks turn round the pup; his eye rings over; a host runs at him and meets the fire, the
// blue giant and its cut, a rock that covers the sky and the second one behind it; then the moon opens. The shots are in cast/two-meteors-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/two-meteors-air.js";
import * as A from "../cast/two-meteors-film.js";
import { shake } from "../fx.js";

export const dur = 18.8;
export const fps = 24;
const HOME = 18;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.55, A.reveal], [3.85, A.eye], [4.9, A.charge], [5.9, A.fire], [7.3, A.giant], [8.75, A.cut], [9.8, A.falls],
  [11.25, A.bored], [12.1, A.second], [13, A.lands], [13.9, A.moon], [15.2, A.still], [16.8, A.home], [HOME, plate],
];
const HITS = [[1.95, 16], [2.55, 18, 0.2], [3.85, 14], [4.3, 16], [4.9, 6, 2], [6.5, 26, 0.4], [7.3, 26, 0.5], [8.75, 50, 0.25], [9.8, 8, 3], [12.1, 20, 1], [13, 70, 0.35], [13.9, 14]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("p-caustic"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 15.2 || (t > 11.25 && t < 12.1) ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

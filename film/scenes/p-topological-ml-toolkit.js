// topological-ml-toolkit: the strongest in the city, worn by the seal. A squad's rounds stop round him in a ring and go home in the same ring; the
// wind of the whole city is wound into one point; a storm stands on his back. The shots are in cast/one-way-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/one-way-air.js";
import * as A from "../cast/one-way-film.js";
import { shake } from "../fx.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.5, A.reveal], [3.7, A.squad], [4.7, A.volley], [5.35, A.hang], [6.75, A.eye], [7.4, A.sign], [8.3, A.back],
  [9.5, A.laugh], [10.7, A.point], [12.5, A.release], [13.4, A.wings], [14.9, A.still], [16, A.home], [HOME, plate],
];
const HITS = [[1.95, 16], [2.5, 16, 0.2], [3.7, 10], [4.25, 10, 0.6], [4.7, 14, 1], [5.35, 26, 0.2], [6.75, 12], [7.9, 20], [8.3, 36, 0.3], [8.9, 40, 0.3], [9.5, 20, 0.6], [10.7, 7, 2], [12.5, 80, 0.4], [13.4, 28, 0.5], [14.2, 16]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("p-topological-ml-toolkit"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 14.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

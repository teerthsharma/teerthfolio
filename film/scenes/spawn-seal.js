// The spawn statue: the slime that became a lord, worn by the seal. He eats a storm dragon out of its cage, hangs the sky with water and lets the sun
// through it, and swallows what is left into one sphere. The shots are in cast/lens-rain-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/lens-rain-air.js";
import * as A from "../cast/lens-rain-film.js";
import { shake } from "../fx.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.5, A.reveal], [3.7, A.dragon], [5, A.eat], [5.8, A.army], [6.8, A.raise], [7.8, A.hung], [8.8, A.rain],
  [10.4, A.eye], [11.4, A.lord], [13, A.swallow], [13.9, A.sphere], [15, A.still], [16, A.home], [HOME, plate],
];
const HITS = [[1.95, 16], [2.5, 16, 0.2], [3.7, 14, 0.3], [4.2, 30, 0.6], [5, 14, 0.8], [5.8, 6, 1.5], [6.85, 10], [8.8, 50, 0.5], [9.6, 12, 0.9], [10.4, 12], [10.8, 16], [11.4, 26, 0.5], [13, 12, 0.9]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("spawn-seal"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 13.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

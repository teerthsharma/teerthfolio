// openxla #46539: the symbol of peace, worn by the seal. Two answers from one program, a fist each; one last blow, and one answer stands. The
// shots are in cast/last-smash-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/last-smash-air.js";
import * as A from "../cast/last-smash-film.js";
import { shake } from "../fx.js";

export const dur = 18.8;
export const fps = 24;
const HOME = 18;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.5, A.reveal], [3.9, A.foe], [4.9, A.blast], [5.5, A.stands], [6.7, A.people], [7.9, A.fist], [9, A.clash],
  [10.3, A.roar], [11.5, A.smash], [12.7, A.gyre], [14.1, A.arm], [15.4, A.next], [16.8, A.home], [HOME, plate],
];
const HITS = [[1.95, 18], [2.5, 18, 0.2], [2.85, 16], [3.9, 14], [4.9, 10], [5.5, 40, 0.5], [8.2, 14, 0.4], [9.35, 54, 0.5], [10.3, 14, 1], [11.85, 80, 0.3], [12.7, 30, 0.7], [14.35, 12]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("pr-openxla-46539"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 15 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

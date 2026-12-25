// pyrefly #4180: the yellow flash, worn by the seal. The fox's bomb is sent elsewhere; a man nothing can touch meets a field of marked knives and
// one flash that runs through all of them; the mark stays where it was put. The shots are in cast/swift-mark-film.js.
import { CLEAN, loadKit } from "../cast/hero-kit.js";
import { load as loadAir } from "../cast/swift-mark-air.js";
import * as A from "../cast/swift-mark-film.js";
import { shake } from "../fx.js";

export const dur = 19;
export const fps = 24;
const HOME = 18.2;
const plate = (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; };
const SHOTS = [
  [0, A.dock], [1.95, A.rise], [2.5, A.reveal], [3.8, A.fox], [4.9, A.bomb], [5.7, A.gate], [6.6, A.away], [7.3, A.mask], [8.2, A.through],
  [9.1, A.reach], [9.85, A.chain], [11.6, A.behind], [12.35, A.slam], [13.6, A.pinned], [15.2, A.still], [17, A.home], [HOME, plate],
];
const HITS = [[1.95, 16], [2.5, 16, 0.2], [3.8, 20, 0.6], [4.9, 10, 1], [5.7, 24, 0.4], [6.6, 40, 0.4], [7.3, 14], [8.45, 16], [9.85, 26, 0.2], [10.6, 8, 1.4], [11.6, 20], [12.35, 66, 0.35], [13.88, 30, 0.15]];

export async function load(F) { loadKit(F); loadAir(F); await F.loadPlates("pr-pyrefly-4180"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 15 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

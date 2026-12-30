// Caustic's second film, the red dream: everyone under the red moon dreams one dream, and the old ghost, worn by the seal, counts how
// many must be false. The shots are in cast/red-dream-film.js.
import { load as loadWar } from "../cast/two-meteors-air.js";
import { load as loadAir } from "../cast/red-dream-air.js";
import * as A from "../cast/red-dream-film.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 19.6;
export const fps = 24;
const SHOTS = [[0, A.ring], [2.7, A.eyes], [3.9, A.change], [5.9, A.seal], [7.3, A.moon], [10, A.fall], [10.75, A.one], [11.65, A.two], [12.15, A.all], [13.4, A.count], [15.1, A.flick], [15.65, A.parted], [17.1, A.close], [17.7, A.home]];
const HITS = [[3.4, 14], [4.35, 30, 0.22], [6.36, 34, 0.2], [8.45, 8, 0.4], [8.66, 7], [8.86, 7], [9.07, 9, 0.3], [11.22, 7], [11.94, 7], [15.46, 40, 0.14], [15.68, 16, 0.2], [18.38, 8]];
const STRIKES = [{ t: 6.36 + 2 / 24, x: 640, y: 400, k: 1.15, col: "#ff6a50", flat: 0 }];

export function load(F) { loadWar(F); loadAir(F); return F.loadPlates("u-collapse"); }
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t < 2.7 || t > 18.7 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t), ...strike(F, t, STRIKES) });
}

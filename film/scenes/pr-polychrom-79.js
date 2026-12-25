// polychrom #79: seal Gilgamesh and an army of penguins. Ten standards of eleven face the wrong way; he opens the treasury, turns them,
// draws the last sword and cuts the plain in two; then sixteen gates close. His shots are in film/cast/gate-king-film.js. 18.5 s.
import { FLIPS } from "../cast/armoury-king-host-close.js";
import * as K from "../cast/gate-king-film.js";
import { load as loadGates } from "../cast/gate-king-gates.js";
import { load as loadHost } from "../cast/penguin-host.js";
import { shake } from "../fx.js";

export const dur = 18.5;
export const fps = 24;
export async function load(F) {
  await F.loadPlates("pr-polychrom-79");
  loadGates(F);
  loadHost(F);
}

const HITS = [[1.4, 14], [1.625, 12], [1.833, 10], [4.67, 22, 0.22], [5.6, 14], [6.05, 12, 0.3], [6.6, 10, 0.3], [7.1, 10, 0.3], ...[8.2, 8.4, 8.6, 8.8].map((t) => [t, 9, 0.1]), ...[8.95, 9.05, 9.15, 9.25, 9.35].map((t) => [t, 24, 0.12]), [9.76, 10, 0.1], ...FLIPS.map((t) => [t, 7, 0.07]), [11.65, 14], [12.15, 14, 0.3], [12.4, 18, 0.5], [12.75, 40, 0.35], [13.0, 26, 0.4], [16.95, 8]];
const STILL = [[13.75, 16.6], [17.05, 19]];

const SHOTS = [
  [0, K.island], [1.4, K.pieces], [2.05, K.stands], [3.05, K.plain], [4.5, K.champion], [5.4, K.call], [6, K.treasury], [8.15, K.charge],
  [8.9, K.rain], [9.45, K.silence], [10.25, K.wrist], [10.55, K.standards], [11.6, K.drawn], [12.35, K.raised], [12.75, K.cut],
  [13.6, K.quiet], [14.2, K.after], [14.9, K.knees], [16.6, K.rest], [17, K.pup], [17.7, K.home],
];

export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = STILL.some(([a, b]) => t >= a && t < b) ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

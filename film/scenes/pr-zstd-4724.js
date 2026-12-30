// zstd #4724, the dictionary trainer's wrong deletions: the pup becomes Sealbus Sealburdor, and a serpent of black smoke is shut in a marble.
// Over the plates: water #0e6f92 #3fd0c8 #1d8fae #63e0d4, foam #ffffff #c8fff4, wet sand #b8915f, starfish shadow #5a3f28, dusk violet, night #0c1244, candle orange, moon white, gold [0.8, 0.55, 0.1].
import * as K from "../cast/sealburdor-kit.js";
import { shot1 } from "../cast/sealburdor-shot1.js";
import { shot2 } from "../cast/sealburdor-shot2.js";
import { shot3 } from "../cast/sealburdor-shot3.js";
import { shot4 } from "../cast/sealburdor-shot4.js";
import { HIT1, HIT2, shot5 } from "../cast/sealburdor-shot5.js";
import { SHUT, shot6 } from "../cast/sealburdor-shot6.js";
import { shot7 } from "../cast/sealburdor-shot7.js";
import { shot8 } from "../cast/sealburdor-shot8.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 18;
export const fps = 24;
const SHOTS = [[0, shot1], [3.2, shot2], [5.0, shot3], [7.2, shot4], [9.4, shot5], [11.6, shot6], [14.2, shot7], [16.0, shot8]];
const HITS = [[2.22, 14], [9.4 + HIT1, 20], [9.4 + HIT2, 30, 0.18], [11.6 + SHUT, 48, 0.24], [13.75, 14], [15.66, 18], [15.76, 10]];
const STRIKES = [
  { t: 9.4 + HIT1, x: 790, y: 320, k: 0.6, col: "#ffe2a0", ink: "#141026", flat: 1 },
  { t: 9.4 + HIT2, x: 800, y: 300, k: 1.0, col: "#ffe2a0", ink: "#10102c", flat: 2, cut: 0.45 },
  { t: 11.6 + SHUT, x: 640, y: 330, k: 1.7, col: "#e8fbff", ink: "#061438", flat: 3, cut: 0.45, chips: 24 },
];

export async function load(F) { K.load(F); await F.loadPlates("pr-zstd-4724"); }

export function draw(F, t) {
  const [start, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 16 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, Math.max(0, t - start)), ...strike(F, t, STRIKES) });
}

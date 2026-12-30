// pr-warp-2421: Sealda against Penguin Vader in a black hall over the stars. The cut list; the shots are in cast/sealda-shot<N>.js.
// Colours laid over the plates (shots 1 and 13): star water navy to black with white-blue stars and a cyan rim, pale blue warp lines,
// a moss-green silhouette of the hero, letterbox black, and at the end a deep blue hush with a green-white light.
import { shake } from "../fx.js";
import { strike } from "../strike.js";
import { loadKit } from "../cast/hero-kit.js";
import { CUT, HIT, HOME, loadSet } from "../cast/sealda-kit.js";
import { shot1 } from "../cast/sealda-shot1.js";
import { shot2 } from "../cast/sealda-shot2.js";
import { shot3 } from "../cast/sealda-shot3.js";
import { shot4 } from "../cast/sealda-shot4.js";
import { shot5 } from "../cast/sealda-shot5.js";
import { shot6 } from "../cast/sealda-shot6.js";
import { shot7 } from "../cast/sealda-shot7.js";
import { shot8 } from "../cast/sealda-shot8.js";
import { shot9 } from "../cast/sealda-shot9.js";
import { shot10 } from "../cast/sealda-shot10.js";
import { shot11 } from "../cast/sealda-shot11.js";
import { shot12 } from "../cast/sealda-shot12.js";
import { shot13 } from "../cast/sealda-shot13.js";

export const dur = 18.4; // a number, which the film server reads
export const fps = 24;
const SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8, shot9, shot10, shot11, shot12, shot13];
const HITS = [[2.72, 10], [7.55, 14], [8.1, 26, 0.2], [8.5, 9], [8.92, 12], [9.4, 13], [9.65, 9], [10.2, 14], [10.75, 26, 0.2], [HIT, 44, 0.12], [13.9, 16]];
const STRIKES = [
  { t: 8.1, x: 640, y: 360, k: 0.7, col: "#fff0c0", ink: "#14081c", flat: 1 },
  { t: HIT, x: 640, y: 350, k: 1.5, col: "#c8ffcc", ink: "#04160c", flat: 2, cut: 0.45 },
];

export async function load(F) { loadKit(F); loadSet(F); await F.loadPlates("pr-warp-2421"); }

export function draw(F, t) {
  const i = CUT.findLastIndex((s) => t >= s - 1e-6), a = t - CUT[i];
  F.begin();
  F.jolt = i === 0 || i === 12 ? [0, 0] : shake(t, HITS);
  // the last frames are the plate itself
  if (t >= HOME) { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return F.end({ t, bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }); }
  const look = SHOTS[i](F, a), blow = strike(F, t, STRIKES);
  // no radial smear on the three frames where he comes apart along the line: the cut has to be seen
  if (t > HIT + 0.07 && t < HIT + 0.3) blow.zoomBlur = 0.012;
  F.end({ t, ...look, ...blow });
}

// Uriel. Over the plates: shot 1 dusk #2b1760, rose (0.55, 0.18, 0.1), shade #160a3a;
// shot 13 hush (0.2, 0.16, 0.46), gold light (1.1, 1.02, 0.84), glow (0.8, 0.52, 0.1), sparks #ffe28a.
import { shot1 } from "../cast/noon-seal-shot1.js";
import { shot2 } from "../cast/noon-seal-shot2.js";
import { shot3 } from "../cast/noon-seal-shot3.js";
import { shot4 } from "../cast/noon-seal-shot4.js";
import { shot5 } from "../cast/noon-seal-shot5.js";
import { shot6 } from "../cast/noon-seal-shot6.js";
import { shot7 } from "../cast/noon-seal-shot7.js";
import { shot8 } from "../cast/noon-seal-shot8.js";
import { shot9 } from "../cast/noon-seal-shot9.js";
import { shot10 } from "../cast/noon-seal-shot10.js";
import { shot11 } from "../cast/noon-seal-shot11.js";
import { shot12 } from "../cast/noon-seal-shot12.js";
import { shot13 } from "../cast/noon-seal-shot13.js";
import { loadKit as heroKit } from "../cast/hero-kit.js";
import { loadKit } from "../cast/noon-seal-kit.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 18.8;
export const fps = 24;
const SHOTS = [[0, shot1], [1.4, shot2], [2.4, shot3], [4.3, shot4], [5.8, shot5], [7.0, shot6], [8.4, shot7], [9.0, shot8], [11.2, shot9], [12.4, shot10], [13.6, shot11], [15.8, shot12], [17.0, shot13]];
const HITS = [[3.25, 14], [5.38, 22], [6.6, 9], [7.55, 12], [8.7, 18], [12.4, 46, 0.22]];
const STRIKES = [
  { t: 12.4, x: 640, y: 350, k: 1.5, col: "#fff2b8", ink: "#141026", flat: 2, cut: 0.42, chips: 22 },
];

export async function load(F) { heroKit(F); loadKit(F); await F.loadPlates("p-uriel"); }

export function draw(F, t) {
  const [start, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.P.light = [-0.5, -0.86];
  F.jolt = t >= 17 ? [0, 0] : shake(t, HITS);
  // only the two flat drawings: the shock that follows bends the fist into an eye
  F.end({ t, ...shot(F, t - start), ...(t < STRIKES[0].t + 2 / 24 && strike(F, t, STRIKES)) });
}

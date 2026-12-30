// The dive: the red cloud turns to a whirlpool, the letter's captain takes a coated ship over the edge of the world and comes up under the second.
// Laid over the plates: whirlpool blue rgb(.1,.5,1.3) in the hall; on the last plate a tint rgb(.12,.2,.55), a glow rgb(.2,.7,1) and pale stars.
import { shake } from "../fx.js";
import { strike } from "../strike.js";
import { shot1 } from "../cast/voyage-shot1.js";
import { shot2 } from "../cast/voyage-shot2.js";
import { shot3 } from "../cast/voyage-shot3.js";
import { shot4 } from "../cast/voyage-shot4.js";
import { shot5 } from "../cast/voyage-shot5.js";
import { shot6 } from "../cast/voyage-shot6.js";
import { shot7 } from "../cast/voyage-shot7.js";
import { shot8 } from "../cast/voyage-shot8.js";
import { shot9 } from "../cast/voyage-shot9.js";
import { shot10 } from "../cast/voyage-shot10.js";
import { shot11 } from "../cast/voyage-shot11.js";
import { CLEAN, load as loadVoyage } from "../cast/voyage-kit.js";

export const dur = 11;
export const fps = 24;
const SHOTS = [[0, shot1], [1.4, shot2], [2.3, shot3], [3.15, shot4], [4.35, shot5], [5.25, shot6], [6.0, shot7], [7.5, shot8], [8.05, shot9], [8.95, shot10], [9.65, shot11]];
const HOME = 10.96;
const HITS = [[1.82, 10], [2.7, 24, 0.2], [4.91, 8], [5.47, 14], [6.85, 46, 0.16], [9.36, 22, 0.2]];
const STRIKES = [
  { t: 2.7, x: 640, y: 210, k: 0.8, col: "#ffe9a0", ink: "#10143a", flat: 1, cut: 0.5 },
  { t: 6.85, x: 660, y: 320, k: 1.5, col: "#f4fbff", ink: "#0c1450", flat: 2, cut: 0.5 },
];

export async function load(F) {
  loadVoyage(F);
  await F.loadPlates("crossing-below"); F.below = F.plates;
  await F.loadPlates("crossing"); F.hall = F.plates;
}

export function draw(F, t) {
  F.begin();
  if (t >= HOME) { F.plates = F.below; F.jolt = [0, 0]; F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); F.end({ t, ...CLEAN }); return; }
  const [from, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.jolt = t >= 9.65 ? [0, 0] : shake(t, HITS);
  // a strike's flat drawings only: its shock bent the figurehead into a swirl and laid arcs and chips over his face
  const flat = STRIKES.some((h) => t >= h.t - 1e-6 && t < h.t + h.flat / 24 - 1e-6);
  F.end({ t, ...shot(F, Math.max(0, t - from)), ...(flat ? strike(F, t, STRIKES) : {}) });
}

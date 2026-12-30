// p-sigmoid: a wave on the palm coast stands up and the pup is a swordsman with a black blade. The demon of many hands has not moved
// yet, and he already has its shape. Laid over the plates: sea #5fd0d8 to #1560a0, foam #f4fcff and #c8f0ff, the ribbon's WATER blues
// (#14387e #2274cc #58c2ea), the swirl's #0d2350, its blue glows, and at the last the homeward hush [0.08, 0.3, 0.62].
import { shake } from "../fx.js";
import { loadKit, CLEAN } from "../cast/hero-kit.js";
import { loadNight } from "../cast/earring-seal-kit.js";
import { shot1 } from "../cast/earring-seal-shot1.js";
import { shot2 } from "../cast/earring-seal-shot2.js";
import { shot3 } from "../cast/earring-seal-shot3.js";
import { shot4 } from "../cast/earring-seal-shot4.js";
import { shot5 } from "../cast/earring-seal-shot5.js";
import { shot6 } from "../cast/earring-seal-shot6.js";
import { shot7 } from "../cast/earring-seal-shot7.js";
import { shot8 } from "../cast/earring-seal-shot8.js";
import { load as loadApart, shot9 } from "../cast/earring-seal-shot9.js";
import { shot10 } from "../cast/earring-seal-shot10.js";
import { shot11 } from "../cast/earring-seal-shot11.js";
import { strike } from "../strike.js";

export const dur = 17.8;
export const fps = 24;
const HOME = 17.0;
const CUTS = [[0, shot1], [2.2, shot2], [3.5, shot3], [5.0, shot4], [6.4, shot5], [8.9, shot6], [11.45, shot7], [12.15, shot8], [14.05, shot9], [14.95, shot10], [15.65, shot11]];
const HITS = [[1.45, 9], [3.04, 7], [5.92, 20, 0.2], [9.76, 12], [10.84, 18], [12.5, 42, 0.3], [13.4, 13], [15.31, 7]];
const STRIKES = [
  { t: 5.92, x: 800, y: 430, k: 0.55, col: "#d6fff2", flat: 0 },
  { t: 12.5, x: 640, y: 350, k: 1.5, col: "#ffd27a", ink: "#2a0806", flat: 2, cut: 0.5 },
  { t: 12.583, x: 640, y: 350, k: 0.55, col: "#ffd27a", ink: "#2a0806", flat: 0 },
];

export async function load(F) { loadKit(F); loadNight(F); loadApart(F); await F.loadPlates("p-sigmoid"); }

export function draw(F, t) {
  F.jolt = shake(t, HITS);
  F.begin();
  if (t >= HOME - 1e-6) { F.jolt = [0, 0]; F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return F.end({ t, ...CLEAN }); }
  const [start, shot] = CUTS.findLast(([s]) => t >= s - 1e-6);
  F.end({ t, ...shot(F, t - start, t), ...strike(F, t, STRIKES) });
}

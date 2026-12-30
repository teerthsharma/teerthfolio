// Leopard Guard, as cosmic horror: the pup on black glass, a seal in violet war armour, and a thing in the sky too large to be seen whole.
// Colours laid over the plates: VOID, a near-black navy, round the pup (shots 1 and 11), and homeward's green light.
import * as K from "../cast/unit-seal-kit.js";
import { shot1 } from "../cast/unit-seal-shot1.js";
import { shot2 } from "../cast/unit-seal-shot2.js";
import { shot3 } from "../cast/unit-seal-shot3.js";
import { shot4 } from "../cast/unit-seal-shot4.js";
import { shot5 } from "../cast/unit-seal-shot5.js";
import { shot6 } from "../cast/unit-seal-shot6.js";
import { CONTACT, shot7 } from "../cast/unit-seal-shot7.js";
import { shot8 } from "../cast/unit-seal-shot8.js";
import { BLADE, BREAK, CONTACT as PIERCE, shot9 } from "../cast/unit-seal-shot9.js";
import { shot10 } from "../cast/unit-seal-shot10.js";
import { shot11 } from "../cast/unit-seal-shot11.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 20.8;
export const fps = 24;
const HOME = 19.9, CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
const CUTS = [[0, shot1], [3.25, (F, t) => shot2(F, t + 0.15)], [4.8, shot3], [5.5, shot4], [8.2, shot5], [9.6, shot6], [10.7, shot7], [11.8, shot8], [13.2, shot9], [15.8, shot10], [17.9, shot11]];
const HITS = [[10.7 + CONTACT, 24, 0.2], [13.2 + BREAK, 26], [13.7, 18, 0.3], [13.2 + BLADE + PIERCE, 40]];
const STRIKES = [
  { t: 10.7 + CONTACT, x: 893, y: 241, k: 0.8, col: "#ffb040", ink: "#12040a", flat: 1, lines: 0 },
  { t: 13.2 + BLADE + PIERCE, x: 640, y: 238, k: 1.1, col: "#fff0c0", ink: "#14041c", flat: 2, cut: 0.7, chips: 0 },
];

export async function load(F) { K.load(F); await F.loadPlates("u-leopard"); }

export function draw(F, t) {
  F.begin();
  F.jolt = shake(t, HITS.filter(([t0]) => t < t0 + 0.9));
  if (t >= HOME) { F.jolt = [0, 0]; F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return F.end({ t, ...CLEAN }); }
  const [t0, shot] = CUTS.findLast(([s]) => t >= s - 1e-6);
  F.end({ t, ...shot(F, t - t0), ...strike(F, t, STRIKES) });
}

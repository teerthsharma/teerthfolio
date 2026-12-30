// Three clean rides: the pup is, for fifteen seconds, the oldest and calmest thing on the river. He does almost nothing.
// Colours laid over the plate: the dusk TINT of shot1 and shot9 ([0.36, 0.2, 0.1]) and the gold LIGHT he turns back into.
import { LOOK, AT, HOME, load as loadKit, plate } from "../cast/stone-god-seal-kit.js";
import { shot1 } from "../cast/stone-god-seal-shot1.js";
import { shot2 } from "../cast/stone-god-seal-shot2.js";
import { shot3 } from "../cast/stone-god-seal-shot3.js";
import { shot4 } from "../cast/stone-god-seal-shot4.js";
import { shot5 } from "../cast/stone-god-seal-shot5.js";
import { shot6 } from "../cast/stone-god-seal-shot6.js";
import { shot7 } from "../cast/stone-god-seal-shot7.js";
import { shot8 } from "../cast/stone-god-seal-shot8.js";
import { shot9 } from "../cast/stone-god-seal-shot9.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 15.8;
export const fps = 24;
const SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8, shot9];
const HITS = [[8.58, 12], [10.4, 52, 0.3]];
const STRIKES = [{ t: 10.4, x: 860, y: 452, k: 1.25, col: "#ffe49a", ink: "#180c04", flat: 2, cut: 0.5 }];

export const load = loadKit;
export function draw(F, t) {
  F.begin();
  F.jolt = t < 11.4 ? shake(t, HITS) : [0, 0];
  if (t >= HOME - 1e-6) { plate(F, t); F.end({ t, bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }); return; }
  const n = AT.findLastIndex((s) => t >= s - 1e-6);
  // the flat drawings only: the shock that follows is laid behind him, inside shot 7
  F.end({ t, ...LOOK, ...SHOTS[n](F, t - AT[n]), ...(t < STRIKES[0].t + 2 / fps && strike(F, t, STRIKES)) });
}

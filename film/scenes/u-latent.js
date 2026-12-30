// Topology Is All You Need in Latent Spaces: Sealbert Einseal bends the board into space, lets the storm stretch it, and keeps the shape.
// Colours laid over the plates: shot 1 hushes to [0.13, 0.11, 0.3] and draws chalk and gold; shot 8 hushes to [0.14, 0.12, 0.34].
import * as K from "../cast/einseal-kit.js";
import { shot1 } from "../cast/einseal-shot1.js";
import { shot2 } from "../cast/einseal-shot2.js";
import { shot3 } from "../cast/einseal-shot3.js";
import { shot4 } from "../cast/einseal-shot4.js";
import { shot5 } from "../cast/einseal-shot5.js";
import { shot6, target } from "../cast/einseal-shot6.js";
import { shot7 } from "../cast/einseal-shot7.js";
import { shot8 } from "../cast/einseal-shot8.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 18.4;
export const fps = 24;
const SHOTS = [[0, shot1], [2.0, shot2], [4.8, shot3], [7.4, shot4], [9.2, shot5], [11.8, shot6], [14.4, shot7], [16.2, shot8]];
const HITS = [[5.78, 14], [7.4, 12], [12.2, 46, 0.22], [12.82, 18]];
const STRIKES = [{ t: 12.175, x: 560, y: 400, k: 1.5, col: "#ffd98a", ink: "#0c0818", flat: 2, cut: 0.5 }];

export const load = async (F) => { K.load(F); await F.loadPlates("u-latent"); };
export function draw(F, t) {
  const [t0, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin([0, 0, 0, 1]);
  F.jolt = t >= 16.2 ? [0, 0] : shake(t, HITS);
  const look = shot(F, Math.max(0, t - t0)), blow = strike(F, t, STRIKES);
  if (t >= STRIKES[0].t && t < STRIKES[0].t + 2 / 24) target(F);
  F.end({ t, ...look, ...blow });
}

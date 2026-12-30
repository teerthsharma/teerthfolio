// The way up, out of the second world: the walls close over the pup, Sealnos Voldiseal looks at them, and they are not there.
// Colours laid over the plates: black glass #030109 with violet edges #8a40e0 (shot 1), violet dark #33106b and light #f0d8ff (shot 7).
import { shake } from "../fx.js";
import { strike } from "../strike.js";
import { load as loadKit } from "../cast/demon-king-seal-kit.js";
import { shot1 } from "../cast/demon-king-seal-shot1.js";
import { shot2 } from "../cast/demon-king-seal-shot2.js";
import { shot3 } from "../cast/demon-king-seal-shot3.js";
import { shot4 } from "../cast/demon-king-seal-shot4.js";
import { shot5 } from "../cast/demon-king-seal-shot5.js";
import { shot6 } from "../cast/demon-king-seal-shot6.js";
import { shot7 } from "../cast/demon-king-seal-shot7.js";

export const dur = 10.8;
export const fps = 24;
export const load = (F) => loadKit(F);
const SHOTS = [[0, shot1], [1.6, shot2], [3.0, shot3], [4.5, shot4], [5.25, shot5], [8.2, shot6], [9.3, shot7]];
const HITS = [[0.42, 9], [0.72, 12], [1.02, 16], [4.6, 11], [4.74, 14], [4.88, 18], [5.08, 34, 0.14], [6.07, 9], [7.0, 46, 0.24], [8.38, 8], [8.88, 10]];
const STRIKES = [{ t: 7.0, x: 640, y: 310, k: 1.5, col: "#f3e8ff", ink: "#12052c", flat: 2, cut: 0.45 }];

export function draw(F, t) {
  const [t0, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 9.3 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, Math.max(0, t - t0)), ...strike(F, t, STRIKES) });
}

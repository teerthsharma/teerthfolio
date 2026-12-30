// SameWorld: the enforcer seal judges a false world. Shots are cast/enforcer-seal-shot<N>.js; the biggest hit is shot 7 at 12.2 s.
// Over the plates (1, 10): teal, blue, amber in the glass; black-glass teal at the change. Back: the pup painted out until 18.0, a teal
// tint, one green film frame, his back, the dark swirl of the coat and a ring of pale green water.
import { shot1, HITS as H1 } from "../cast/enforcer-seal-shot1.js";
import { shot2 } from "../cast/enforcer-seal-shot2.js";
import { shot3, HITS as H3 } from "../cast/enforcer-seal-shot3.js";
import { shot4, HITS as H4 } from "../cast/enforcer-seal-shot4.js";
import { shot5, HITS as H5 } from "../cast/enforcer-seal-shot5.js";
import { shot6, HITS as H6 } from "../cast/enforcer-seal-shot6.js";
import { shot7, stamp, HITS as H7, STRIKES as S7 } from "../cast/enforcer-seal-shot7.js";
import { shot8 } from "../cast/enforcer-seal-shot8.js";
import { shot9 } from "../cast/enforcer-seal-shot9.js";
import { shot10 } from "../cast/enforcer-seal-shot10.js";
import * as K from "../cast/enforcer-seal-kit.js";
import { loadKit } from "../cast/hero-kit.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 19;
export const fps = 24;
const SHOTS = [[0, shot1, H1], [2.8, shot2], [4.2, shot3, H3], [6.0, shot4, H4], [8.0, shot5, H5], [10.1, shot6, H6], [11.7, shot7, H7, S7], [13.7, shot8], [15.4, shot9], [17.4, shot10]];
const HITS = SHOTS.flatMap(([at, , hits = []]) => hits.map(([t, ...rest]) => [at + t, ...rest]));
const STRIKES = SHOTS.flatMap(([at, , , list = []]) => list.map((s) => ({ ...s, t: at + s.t })));

export async function load(F) { loadKit(F); K.load(F); await F.loadPlates("u-sameworld-bare"); F.empty = F.plates; await F.loadPlates("u-sameworld"); }
export function draw(F, t) {
  const [at, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.jolt = t < 2.3 || t > 17.4 ? [0, 0] : shake(t, HITS);
  F.begin();
  const look = shot(F, t - at), hit = strike(F, t, STRIKES);
  if (shot === shot7 && t >= STRIKES[0].t && t < STRIKES[0].t + 2 / fps) stamp(F, t - at);
  F.end({ t, ...look, ...hit });
}

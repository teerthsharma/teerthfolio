// NeMo-Relay #481: seal Goku, beaten in black hair, goes quiet and wakes silver; one line through twenty-three slabs, one beam. 18.6 s.
// Staged in faces, eyes, hands and one huge place: no full figure of him is ever lit.
import { shake } from "../fx.js";
import * as A from "../cast/instinct-face.js";
import * as H from "../cast/instinct-hands.js";
import * as P from "../cast/instinct-place.js";
import * as R from "../cast/instinct-rival.js";

export const dur = 18.6;
export const fps = 24;

// the fist's landing, heels, knee, fist, the pillar, the three misses, the stamp, the beam, its landing
const HITS = [[2.5, 30, 0.2], [2.917, 14], [3.25, 10], [6.95, 22, 0.3], [8.583, 18], [9.167, 18], [9.6667, 20, 0.22], [10.4, 22], [14.25, 34, 0.35], [14.875, 24, 0.3]];
const STILL = [4.8, 6.5]; // the silence holds

const SHOTS = [
  [0, P.opening], [1, H.wrist], [1.25, H.knot], [1.5, A.arrive], [1.8, R.blow], [32 / 12, H.heels], [35 / 12, H.knee], [3.25, H.fist],
  [3.6, A.beaten], [4.8, A.silence], [6.5, P.erupt], [7.65, A.awaken], [8.4, A.dodgeFront], [9, A.dodgeSide], [9.55, A.dodgeEyes],
  [121 / 12, R.stamp], [10.7, A.fingers], [11.25, P.line], [13, H.gather], [170 / 12, H.thrust], [14.875, R.swallowed],
  [15.45, P.after], [16.6, A.rest], [17.15, P.home],
];

export async function load(F) {
  await F.loadPlates("pr-nemo-relay-481");
  for (const m of [A, H, P, R]) m.load(F);
}

export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.jolt = t < 1 || t >= 17.15 || (t >= STILL[0] && t < STILL[1]) ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t) });
}

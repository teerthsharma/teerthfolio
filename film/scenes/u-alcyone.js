// W-JEPA: the striker seal sees the shape of the window he cannot see into. The shots are cast/striker-seal-shot<N>.js and, before the kick, -run.js. Over the
// plates: a navy hush (#040718 to #0f246b), blue fire #1f7cff, white-blue light; nothing drawn that depends on their surroundings.
import { load as loadKit, ROLLED, START } from "../cast/striker-seal-kit.js";
import { loadKit as loadHero } from "../cast/hero-kit.js";
import { shot1, onGlass, ping } from "../cast/striker-seal-shot1.js";
import { shot2, DROP } from "../cast/striker-seal-shot2.js";
import { shot3 } from "../cast/striker-seal-shot3.js";
import { shot4 } from "../cast/striker-seal-shot4.js";
import { shot5 } from "../cast/striker-seal-shot5.js";
import { run, SLAPS } from "../cast/striker-seal-run.js";
import { shot6, HIT, HOLD, flatBall } from "../cast/striker-seal-shot6.js";
import { shot7 } from "../cast/striker-seal-shot7.js";
import { shot8 } from "../cast/striker-seal-shot8.js";
import { inCubic, ramp, shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 19;
export const fps = 24;
const HOME = 18.2;
const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
const SHOTS = [shot1, shot2, shot3, shot4, shot5, run, shot6, shot7, shot8];
const KICK = START[6] + HIT;
const HITS = [[2.06, 14], [START[1] + DROP, 30, 0.2], [START[2], 18], [START[3] + 0.93, 9], [KICK, 48, 0.09], [KICK + HOLD, 22, 0.3], [START[7], 26, 0.18], ...SLAPS.map((s) => [START[5] + s, 5, 0.1])];
// these cuts open on two frames of the picture's own lights turned up, never a white veil
const CUTS = [START[1], START[2], START[6], START[7], START[7] + 0.55, START[7] + 0.55 + 1.62];
const POP = { flash: 0, bloom: 0.9, tint: [1.6, 1.6, 1.6] };
const STRIKES = [
  { t: START[1] + DROP, x: 640, y: 360, k: 0.6, col: "#9fd8ff", flat: 0, chips: 0, lines: 0 },
  // a hair early, so the ring is already wide on the first frame, and its dark arc drawn light: nothing lands on the blank face
  { t: START[2] - 0.02, x: 640, y: 300, k: 0.7, col: "#cfe8ff", ink: "#cfe8ff", flat: 0, chips: 0 },
  { t: KICK, x: 856, y: 476, k: 1.6, col: "#bfe8ff", ink: "#040a24", flat: 2, cut: 0.44, chips: 26 },
  // after the two flats the shock is gone, off the sheet, so the squashed ball reads clean in the silence
  { t: KICK + 2 / 24, x: -4000, y: 476, k: 0.001, col: "#bfe8ff", ink: "#040a24", flat: 0, chips: 0, lines: 0 },
  { t: START[7] - 0.02, x: 640, y: 320, k: 1.0, col: "#e8f8ff", flat: 0 },
];

export async function load(F) { loadKit(F); loadHero(F); await F.loadPlates("u-alcyone"); }

export function draw(F, t) {
  F.begin();
  F.jolt = t >= START[8] ? [0, 0] : shake(t, HITS);
  if (t >= HOME - 1e-6) {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    // the ball goes out as a light before the world is live again: it is not lying there
    const u = ramp(18.35, 18.6, t), [x, y, r] = ROLLED;
    F.cels((P) => { if (u < 1) onGlass(P, x, y, r * (1 - inCubic(u)), x / r); ping(P, x, y, 70, Math.sin(Math.PI * ramp(18.4, 18.8, t))); });
    return F.end({ t, ...CLEAN });
  }
  const n = START.findLastIndex((s) => t >= s - 1e-6);
  const look = SHOTS[n](F, t - START[n]), blow = strike(F, t, STRIKES), flat = t >= KICK - 1e-6 && t < KICK + 2 / 24 - 1e-6;
  if (flat) flatBall(F, t - START[6]);
  F.end({ t, ...look, ...blow, ...(flat && { fringe: 0 }), ...(CUTS.some((c) => t >= c - 1e-6 && t < c + 2 / 24 - 1e-6) && POP) });
}

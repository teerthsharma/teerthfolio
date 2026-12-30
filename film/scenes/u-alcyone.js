// W-JEPA: the striker seal sees the shape of the window he cannot see into. The shots are cast/striker-seal-shot<N>.js. Over the
// plates: a navy hush (#040718 to #0f246b), blue fire #1f7cff, white-blue light; nothing drawn that depends on their surroundings.
import { load as loadKit, ROLLED, START } from "../cast/striker-seal-kit.js";
import { loadKit as loadHero } from "../cast/hero-kit.js";
import { shot1, onGlass } from "../cast/striker-seal-shot1.js";
import { shot2, DROP } from "../cast/striker-seal-shot2.js";
import { shot3 } from "../cast/striker-seal-shot3.js";
import { shot4 } from "../cast/striker-seal-shot4.js";
import { shot5 } from "../cast/striker-seal-shot5.js";
import { shot6, HIT } from "../cast/striker-seal-shot6.js";
import { shot7 } from "../cast/striker-seal-shot7.js";
import { shot8 } from "../cast/striker-seal-shot8.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 18.6;
export const fps = 24;
const HOME = 17.7;
const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
const SHOTS = [shot1, shot2, shot3, shot4, shot5, shot6, shot7, shot8];
const KICK = START[5] + HIT;
const HITS = [[2.06, 14], [START[1] + DROP, 30, 0.2], [START[2], 18], [START[3] + 0.93, 9], [KICK, 48, 0.22], [KICK + 0.2, 22, 0.3], [START[6], 26, 0.18]];
const STRIKES = [
  { t: START[1] + DROP, x: 640, y: 360, k: 0.6, col: "#9fd8ff", flat: 0, chips: 0, lines: 0 },
  { t: START[2], x: 640, y: 300, k: 0.7, col: "#cfe8ff", flat: 0, chips: 0 },
  { t: KICK, x: 856, y: 476, k: 1.6, col: "#bfe8ff", ink: "#040a24", flat: 2, cut: 0.44, chips: 26 },
  // after the two flats the shock is kept small, so the squashed ball reads in the silence
  { t: KICK + 2 / 24, x: 856, y: 476, k: 0.2, col: "#bfe8ff", ink: "#040a24", flat: 0, chips: 26, lines: 0 },
  { t: START[6], x: 640, y: 320, k: 1.0, col: "#e8f8ff", flat: 0 },
];

export async function load(F) { loadKit(F); loadHero(F); await F.loadPlates("u-alcyone"); }

export function draw(F, t) {
  F.begin();
  F.jolt = t >= START[7] ? [0, 0] : shake(t, HITS);
  if (t >= HOME - 1e-6) {
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    F.cels((P) => onGlass(P, ROLLED[0], ROLLED[1], ROLLED[2], ROLLED[0] / ROLLED[2]));
    return F.end({ t, ...CLEAN });
  }
  const n = START.findLastIndex((s) => t >= s - 1e-6);
  F.end({ t, ...SHOTS[n](F, t - START[n]), ...strike(F, t, STRIKES) });
}

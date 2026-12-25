// mujoco #3396, #3450 and mujoco_warp #1541: the boy with the key, worn by the seal, and the giants of the wall, one body copied to the horizon,
// folded into one line. Shots: cast/rumbling-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/rumbling-film.js";

export const dur = 18;
export const { fps, load, draw } = film("pr-mujoco-3396", { shots: SHOTS, hits: HITS, quiet: 12.4, air });

// highway #3244: the king of conquerors, worn by the seal, and the army that was already standing. Shots: cast/horizon-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/horizon-film.js";

export const dur = 18;
export const { fps, load, draw } = film("pr-highway-3244", { shots: SHOTS, hits: HITS, quiet: 13.8, air });

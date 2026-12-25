// topograph #432: the overlord of the great tomb, worn by the seal, shuts every door but the one that is needed. Shots: cast/last-door-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/last-door-film.js";

export const dur = 18;
export const { fps, load, draw } = film("pr-topograph-432", { shots: SHOTS, hits: HITS, quiet: 13.5, air });

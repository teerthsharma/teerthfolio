// Monodromy: the king of the seven seas, worn by the seal, and a road that closes only the second time round. Shots: cast/twice-round-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/twice-round-film.js";

export const dur = 18;
export const { fps, load, draw } = film("p-monodromy", { shots: SHOTS, hits: HITS, quiet: 13, air });

// Planimeter: the boy at the back of the class, worn by the seal, who scores exactly what he means to. Shots: cast/exact-fifty-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/exact-fifty-film.js";

export const dur = 18;
export const { fps, load, draw } = film("p-planimeter", { shots: SHOTS, hits: HITS, quiet: 13.7, air });

// Tangle: the boy, the girl and the red cord, worn by the seal: two loops that cannot be pulled apart. Shots: cast/red-cord-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/red-cord-film.js";

export const dur = 18;
export const { fps, load, draw } = film("p-tangle", { shots: SHOTS, hits: HITS, quiet: 12.9, air });

// Faraday: the ace of the electric city, worn by the seal, one coin, and the iron sand that shows her field. Shots: cast/railgun-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/railgun-film.js";

export const dur = 18;
export const { fps, load, draw } = film("p-faraday", { shots: SHOTS, hits: HITS, quiet: 14.6, air });

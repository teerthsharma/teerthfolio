// Resolvent: the quiet elf, worn by the seal, and the scale that obeys whoever holds more mana. Shots: cast/two-weights-film.js.
import { film } from "../cast/hero-film.js";
import { air, HITS, SHOTS } from "../cast/two-weights-film.js";

export const dur = 18;
export const { fps, load, draw } = film("p-resolvent", { shots: SHOTS, hits: HITS, quiet: 12.9, air });

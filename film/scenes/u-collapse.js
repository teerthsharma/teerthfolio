// Seal's Topology Land, the paper on answer collapse, as the detective in the bow tie: nine little seals are asked nine different
// things, too many answer "star", and he counts how many must be wrong. Shots are cast/bowtie-seal-shot<N>.js.
// Colours laid over the plates (shots 1 and 8): night blue [0.16, 0.2, 0.5] round the pup, the magnifying glass's honey [1.0, 0.67, 0.2] as its beam.
import { loadKit } from "../cast/hero-kit.js";
import { loadUC } from "../cast/bowtie-seal-kit.js";
import { shot1 } from "../cast/bowtie-seal-shot1.js";
import { shot2 } from "../cast/bowtie-seal-shot2.js";
import { shot3 } from "../cast/bowtie-seal-shot3.js";
import { shot4 } from "../cast/bowtie-seal-shot4.js";
import { shot5 } from "../cast/bowtie-seal-shot5.js";
import { shot6 } from "../cast/bowtie-seal-shot6.js";
import { clearFace, shot7 } from "../cast/bowtie-seal-shot7.js";
import { shot8 } from "../cast/bowtie-seal-shot8.js";
import { shake } from "../fx.js";
import { strike } from "../strike.js";

export const dur = 18.2;
export const fps = 24;
const SHOTS = [[0, shot1], [2.4, shot2], [4.4, shot3], [6.4, shot4], [9.6, shot5], [10.25, shot6], [12.2, shot7], [14.6, shot8]];
const HITS = [[1.72, 9], [2.52, 7], [5.17, 9], [8.5, 12], [12.37, 30, 0.18], [12.55, 46, 0.2], [13.2, 8], [13.88, 7]];
const STRIKES = [{ t: 12.55, x: 1140, y: 190, k: 0.85, col: "#fff0c0", ink: "#0d0820", flat: 2, cut: 0.42 }];
const FLAT = STRIKES[0];

export async function load(F) { loadKit(F); loadUC(F); await F.loadPlates("u-collapse"); }
export function draw(F, t) {
  const [t0, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t < 1.6 || t > 16.2 ? [0, 0] : shake(t, HITS);
  // only the two flat drawings of the blow: its shock front would draw white arcs across his face
  const look = shot(F, t - t0);
  const blow = t < FLAT.t + FLAT.flat / fps ? strike(F, t, STRIKES) : {};
  if (t >= FLAT.t - 1e-6 && t < FLAT.t + FLAT.flat / fps) clearFace(F, Math.floor((t - FLAT.t) * fps + 1e-3), FLAT);
  F.end({ t, ...look, ...blow });
}

// Shot 11, the coast again: the ribbon unwinds, is a wave running back down the sand, and he is the pup.
import { inCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { homeward } from "./hero-kit.js";
import { bust, head } from "./earring-seal.js";
import { PUP, ribbon } from "./earring-seal-kit.js";
import { shore } from "./earring-seal-shot1.js";

const UNWIND = [[742, 446], [640, 430], [556, 486], [552, 570], [646, 616], [760, 588], [792, 640], [640, 668], [430, 690], [180, 760]];

export function shot11(F, t, at) {
  const back = smooth(0.65, 1.2, t), cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  F.sky("PLATE", { t: at, tex: F.plate(at), aa: 0, ...cam });
  return homeward(F, t, {
    t0: 0, pup: [PUP[0], PUP[1] + 6], tint: [0.08, 0.3, 0.62], light: [0.82, 0.99, 1.14], glow: [0.15, 0.5, 1.1], spark: "#c8f0ff",
    draw: (D, o) => { bust(D, {}); head(D, { t: o.t, open: 0.5 }); },
    extra: (G) => {
      const run = ramp(0.3, 1.25, t), gone = inCubic(ramp(0.6, 1.38, t));
      if (gone < 1) G.cels((P) => {
        shore(P, mix(600, 830, gone), t, 1 - 0.35 * gone);
        if (run < 1) ribbon(P, UNWIND, mix(30, 16, run), t, { from: run, ink: 0.45, claw: 0.55 });
      }, cam);
    },
  });
}

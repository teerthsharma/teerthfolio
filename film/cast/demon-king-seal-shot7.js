// 7, one huge place: the hall. He turns to light and it is the pup; the cape settles round it and is smoke; the violet leaves its eyes last.
import { ramp, smooth } from "../fx.js";
import { flat, homeward, oval } from "./hero-kit.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.5;
const EYES = [[672, 416], [689, 406]]; // the pup's eyes in the plates of crossing-hall
export function shot7(F, t) {
  F.plates = F.hall;
  return homeward(F, t, {
    t0: 0, pup: K.HALL, tint: [0.2, 0.06, 0.42], light: [1.06, 0.94, 1.14], glow: [0.5, 0.18, 1.1], spark: "#d7c0ff",
    draw: (D, o) => H.bust(D, { t: o.t, glow: 1.2 }),
    extra: (G, a, cam) => {
      G.cels((P) => {
        // the cape drops over the pup and goes up as smoke
        const fall = smooth(0.5, 0.8, a), gone = smooth(0.72, 1.05, a);
        if (a > 0.5 && gone < 1) K.scaled(P, [K.HALL[0], K.HALL[1] - 40 + 62 * fall], 0.2 + 0.03 * gone, [640, 420], () => H.cape(flat(P, "#2a1258", { a1: 0.85 * (1 - gone) }), { t: a, lift: 0.5 * (1 - fall) }));
        for (let i = 0; i < 16; i++) {
          const k = ramp(0.66 + 0.012 * i, 1.2 + 0.012 * i, a), an = i * 2.4, x = K.HALL[0] + (26 + 70 * k) * Math.cos(an), y = K.HALL[1] + 40 + (16 + 26 * k) * Math.sin(an) - 70 * k * k;
          if (k > 0 && k < 1) P.fill(oval(x, y, 10 + 24 * k, 8 + 17 * k, 14), { col: i % 3 ? "#2c1660" : "#6a3cc0", soft: 9 + 12 * k, a1: 0.75 * (1 - k), wob: 6 });
        }
        const violet = smooth(0.62, 0.72, a) * (1 - smooth(1.0, 1.2, a));
        if (violet > 0) for (const [x, y] of EYES) {
          P.fill(oval(x, y, 11), { col: [0.5, 0.14, 1.2], add: 1, soft: 9, a1: violet, wob: 0 });
          P.fill(oval(x, y, 3.6), { col: [1.7, 0.9, 2.8], a1: violet, wob: 0, soft: 1 });
        }
      }, cam);
    },
  });
}

// 10, the coat becomes the pup's back: his back turns to light, shrinks, and there is the pup on the black glass. Light: the light itself.
import { back, GREEN, PUP } from "./enforcer-seal-kit.js";
import { homeward } from "./hero-kit.js";

export function shot10(F, t) {
  return homeward(F, t, {
    t0: 0, pup: [PUP[0], PUP[1] + 6], tint: [0.08, 0.3, 0.34], light: [0.8, 1.1, 1.04], glow: [0.15, 0.7, 0.6], spark: "#bffff0",
    draw: (D, o) => back(D, { t: o.t, rim: GREEN }),
  });
}

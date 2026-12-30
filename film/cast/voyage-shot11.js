// 11: the second world. The spray comes down as stars, the hat goes up with the wind, the captain turns to light: the pup on the black glass.
import { hash, ramp, smooth, twos } from "../fx.js";
import { homeward } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { at, PUP, star } from "./voyage-kit.js";

export const HELD = 1.35;
export function shot11(F, t) {
  F.plates = F.below;
  const d = twos(t), off = smooth(0.12, 1.05, t);
  const back = smooth(0.65, 1.2, t), zoomed = { x: PUP[0] + (640 - PUP[0]) * back, y: PUP[1] - 60 + (420 - PUP[1]) * back, zoom: 1.9 - 0.9 * back };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...zoomed });
  const look = homeward(F, t + 0, {
    t0: 0, pup: [PUP[0], PUP[1] + 6], tint: [0.12, 0.2, 0.55], light: [0.9, 1.05, 1.15], glow: [0.2, 0.7, 1.0], spark: "#bff2ff",
    draw: (D, o) => H.bust(D, { t: o.t, lid: 0.5, shade: 0.62, sure: 0.9, wear: t < 0.12 }),
    extra: (G) => {
      G.cels((P) => { for (let i = 0; i < 40; i++) { const u = t * (0.55 + 0.5 * hash(i)) + hash(i + 9) * 0.9 - 0.6, x = 260 + 780 * hash(i + 3) + 14 * Math.sin(u * 9 + i), y = 40 + 620 * u, r = (3 + 11 * hash(i + 5) ** 2) * (1 - smooth(0.8, 1.2, t)); if (u > 0 && u < 1 && r > 0.6) { P.line([[x, y - r * 5], [x, y]], [0, r * 0.4], "#bfe8ff", { a1: 0.6, wob: 0 }); star(P, x, y, r, i % 3 ? [1.5, 1.6, 1.9] : [1.8, 1.5, 0.8]); } } }, zoomed);
      if (t >= 0.12 && off < 1) G.cels((P) => {
        const x = PUP[0] + 600 * off * off + 30 * Math.sin(off * 9), y = PUP[1] - 98 - 470 * off + 90 * off * off;
        P.line([[x - 190 * off - 40, y + 130 * off + 30], [x - 90, y + 40], [x - 20, y + 10]], [0, 8, 0], "#ffffff", { a1: 0.9, wob: 0 });
        at(P, { x, y, s: 0.46 - 0.2 * off, ang: 5.6 * off * off + 0.3 * off }, () => H.hat(P, { t: d }), 640, 120);
      }, zoomed);
    },
  });
  return { ...look, sat: 1 };
}

// Shot 7, the flipper on the axe (hand). Light: the reflector's core. Moving: the flipper swells fourfold and closes, the glasses swing.
import { outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { lib, LOOK, motes } from "./noon-seal-kit.js";
import { axe, GRIP, grip, LAMP, ring, specs } from "./noon-seal.js";

export function shot7(F, t) {
  const big = mix(0.26, 1, outBack(ramp(0.0, 0.22, t))), close = smooth(0.1, 0.3, t), hit = t - 0.3;
  const cam = { x: mix(880, 912, smooth(0, 0.6, t)), y: 528, zoom: mix(1.8, 2.05, t / 0.6) + (hit >= 0 ? 0.22 * Math.exp(-hit * 12) : 0) };
  lib(F, t, { light: LAMP, noon: 1, disc: [870, 520, 230], k: 0.7, cam });
  F.cels((P) => { P.light = [0.7, -0.7]; axe(P, { t }); }, cam);
  F.cels((P) => {
    P.light = [0.7, -0.7];
    P.with((x, y) => [GRIP[0] + (x - GRIP[0]) * big + 90 * (1 - big), GRIP[1] + (y - GRIP[1]) * big + 40 * (1 - big), big], () => grip(P, close));
    if (t > 0.33) specs(P, 728, 592 - 40 * Math.exp(-(t - 0.33) * 14), t * 3);
    if (hit >= 0) {
      P.fill(ring(GRIP[0] - 20, GRIP[1], 90 + 700 * hit), { col: [0.7, 0.45, 0.12], add: 1, soft: 70, a1: Math.exp(-hit * 9), wob: 0 });
      for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.1, r = 110 + 500 * hit, L = 120 * Math.exp(-hit * 6); P.line([[GRIP[0] + r * Math.cos(a), GRIP[1] + r * Math.sin(a)], [GRIP[0] + (r + L) * Math.cos(a), GRIP[1] + (r + L) * Math.sin(a)]], [0, 7, 0], "#fff6cc"); }
    }
    motes(P, t, 30);
  }, cam);
  return { ...LOOK, bloom: 0.4, knee: 1.0, zoomBlur: hit >= 0 ? 0.08 * Math.exp(-hit * 16) : 0 };
}

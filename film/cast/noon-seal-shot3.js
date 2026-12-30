// Shot 3, the thin barman under the falling paper (bust). Light: the candle, low. Moving: sheets, a page taller than he is, the glasses.
import { inCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { CANDLE, thin } from "./noon-seal-enemy.js";
import { leaf, lib, LOOK, motes } from "./noon-seal-kit.js";

export function shot3(F, t) {
  const cam = { x: mix(330, 312, t / 1.9), y: mix(566, 556, t / 1.9), zoom: mix(1.55, 1.72, smooth(0, 1.9, t)) };
  lib(F, t, { light: CANDLE, k: 0.62 + 0.04 * Math.sin(t * 13), cam });
  const fall = inCubic(ramp(0.45, 0.85, t)), thud = t > 0.85 ? Math.sin((t - 0.85) * 30) * Math.exp(-(t - 0.85) * 9) : 0;
  F.cels((P) => {
    for (let i = 0; i < 20; i++) { const u = (i * 0.37 + t * 0.34) % 1, x = -20 + 700 * ((i * 0.618) % 1); leaf(P, x, 250 + 520 * u, 26 + (i % 4) * 9, i * 2 + t * 1.6, 0.3 * (1 - Math.abs(x - 390) / 500), { tilt: 0.5 }); }
    leaf(P, 536, mix(-40, 556, fall) - 10 * Math.abs(thud), 300, mix(0.42, 0.07, fall) + 0.035 * thud, 0.62, { tilt: 1.12 });
  }, cam);
  F.cels((P) => thin(P, t, { slide: 22 * smooth(1.0, 1.7, t) - 4, shut: t > 1.22 && t < 1.34, roll: 0.13 + 0.05 * thud + 0.015 * Math.sin(twos(t) * 17), pitch: 0.1 + 0.1 * smooth(0.85, 1.0, t) }), cam);
  F.cels((P) => {
    for (let i = 0; i < 26; i++) {
      const at = 0.15 + i * 0.062; if (t < at) continue;
      const u = t - at, x = 40 + 560 * ((i * 0.618) % 1), y = 330 + 420 * u * u + 70 * u;
      if (y < 900) leaf(P, x, y, 34 + (i % 5) * 12, i + u * 3 * (i % 2 ? 1 : -1), Math.max(0.15, 1 - Math.hypot(x - 390, y - 556) / 320), { tilt: 0.3 + 0.5 * Math.abs(Math.sin(i + u * 6)) });
    }
    motes(P, t, 26);
  }, cam);
  F.cels((P) => { leaf(P, 40, 740 + 8 * Math.sin(t * 2), 280, 0.5, 0.02, {}); });
  return { ...LOOK, bloom: 0.45, knee: 0.95, vig: 0.5, grain: 0.03, fade: 0.4 * (1 - ramp(0, 0.12, t)) };
}

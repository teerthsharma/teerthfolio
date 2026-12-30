// Something stands up out of the sea in front of the town, its back to us, and the lights come on down its spine. Then its eye, close.
import { back, bust } from "./unit-seal.js";
import { LOOK, sea } from "./unit-seal-kit.js";
import { outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export function shot5(F, t) {
  if (t < 0.95) {
    const up = outCubic(ramp(0, 0.7, t));
    sea(F, t, { hz: 520, cam: { x: 640, y: 372 - 26 * up, zoom: 1.04 } });
    F.cels((P) => {
      P.with((x, y) => [640 + (x - 640) * 1.08, y * 1.08 - 40 + 640 * (1 - up)], () => back(P, { t, n: Math.floor(ramp(0.3, 0.9, t) * 6.99) }));
      for (let i = 0; i < 3; i++) P.line([[320 - 130 * i * up, 676 + 14 * i], [640, 664 + 18 * i], [960 + 130 * i * up, 676 + 14 * i]], [0, 5 - i, 0], "#e8584a", { a1: 0.8 - 0.2 * i });
      for (let i = 0; i < 26; i++) { const x = 330 + 620 * ((i * 0.618) % 1), y = 300 + ((i * 137) % 260) + 700 * ((t * 1.3 + i * 0.07) % 0.6); P.line([[x, y], [x, y + 26]], [0, 2.6, 0], "#d86060", { a1: 0.7 * (1 - ramp(0.75, 0.95, t)) }); }
    });
    return { ...LOOK };
  }
  const a = t - 0.95, slide = outCubic(ramp(0, 0.34, a));
  F.sky("UL_SEA", { t, b: [0, 0, 900, 0], k: 0, aa: 0.5 });
  F.cels((P) => bust(P, { t, lid: mix(0.35, 0.72, smooth(0.12, 0.4, a)), glow: mix(0.55, 1.25, smooth(0.15, 0.3, a)), yaw: 0.2, pitch: 0.02 }), { x: mix(640, 752, slide) + 5 * ramp(0.34, 0.5, a), y: 204, zoom: 6.4 });
  return { ...LOOK, bloom: 0.6, vig: 0.5, zoomBlur: 0.05 * (1 - slide), bars: 0.11 };
}
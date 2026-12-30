// Shot 2, one huge place. The hall, lightning from behind, nine little seals down the long carpet, each card turned up in turn; his head
// dark in the foreground. The camera walks along the line.
import { burst, outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { drapes, dust, FILM, flood, glow, hall, lightning, place, ROW, silhouette, suspect } from "./bowtie-seal-kit.js";

export function shot2(F, t) {
  const bolt = Math.max(lightning(t, 0.12), lightning(t, 1.45)), walk = smooth(0, 2, t);
  hall(F, t, { bolt, win: [150, 640, 1130], lamp: [60, 330, 0.8], cam: { x: mix(610, 660, walk), y: 372, zoom: 1.03 + 0.07 * walk } });
  F.cels((P) => {
    for (let i = ROW.length - 1; i >= 0; i--) {
      const z = 1 + 0.2 * i - 0.14 * walk, x = 640 + (-500 + 165 * i - 110 * walk) / z, y = 352 + 270 / z, k = ramp(0.3 + 0.11 * i, 0.46 + 0.11 * i, t);
      glow(P, x, y - 120 / z, 120 / z, 130 / z, [1.0, 0.6, 0.2], 0.35 * k + 0.4 * Math.sin(Math.PI * k));
      place(P, x, y - 26 * Math.sin(Math.PI * k) / z, (0.95 / z) * (1 + 0.06 * Math.sin(Math.PI * k)), () => suspect(P, { i, t, card: k > 0.2 ? ROW[i].pic : undefined, mood: t < 0.45 || (t > 1.45 && t < 1.85) ? "worry" : "calm", look: 0.4, key: bolt > 0.3 ? "#e8f4ff" : "#ffbe6a" }));
      burst(P, t - 0.34 - 0.11 * i, x, y - 80 / z, 8, 130 / z, [1.7, 1.4, 0.7], i);
    }
  });
  F.cels((P) => silhouette(P, 1085 - 40 * walk, 508 + 12 * walk, 1.0 + 0.1 * walk, t, bolt > 0.3 ? "#d8ecff" : "#ffbe6a"));
  F.cels((P) => { drapes(P); if (bolt > 0.5) flood(P, "#cfe4ff", 0.12); });
  dust(F, t);
  return { ...FILM, flash: 0.3 * Math.max(0, 1 - Math.abs(t - 0.14) * 16), flashC: [0.8, 0.9, 1], zoomBlur: 0.08 * outBack(1 - ramp(0, 0.2, t)) };
}

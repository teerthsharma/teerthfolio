// Shot 3, eye then bust. The glasses slide up the muzzle and flash; the portrait is held. Warm lamp low left, the window behind.
import { inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { bowtie } from "./bowtie-seal.js";
import { dust, FILM, glow, hall, study } from "./bowtie-seal-kit.js";

export function shot3(F, t) {
  const d = twos(t);
  if (t < 0.95) {
    const up = smooth(0.12, 0.62, t), slide = 2.1 * (1 - up) - 0.25 * Math.sin(Math.PI * ramp(0.5, 0.75, t)), white = ramp(0.72, 0.76, t);
    const cam = { x: 650, y: 262 - 20 * up, zoom: 2.55 + 0.25 * outCubic(t) };
    hall(F, t, { lamp: [200, 420, 1], cam: { x: 700, y: 300, zoom: 2.4 } });
    F.cels((P) => { glow(P, 660, 190, 260, 200, [0.2, 0.25, 0.55], 0.9); bowtie(P, { t: d, open: 0.55, slide, flash: [white, white] }); }, cam);
    dust(F, t);
    return { ...FILM, zoomBlur: 0.09 * Math.max(0, 1 - Math.abs(t - 0.76) * 9), flash: 0.6 * Math.max(0, 1 - Math.abs(t - 0.77) * 12), flashC: [0.92, 0.96, 1] };
  }
  const a = t - 0.95, clear = 1 - smooth(0.12, 0.3, a), zoom = 1.1 + 0.07 * outCubic(a) + 0.04 * inCubic(ramp(0.8, 1.05, a));
  study(F, t, { t: d, open: a < 0.16 ? 0.5 : 0.62, roll: -0.065, flash: [clear, 1], slide: 0.2 }, { cam: { x: 646, y: 281 - 6 * a, zoom } });
  return { ...FILM, flash: 0.35 * (1 - smooth(0, 0.12, a)) };
}

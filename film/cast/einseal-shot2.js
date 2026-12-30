// Shot 2, face: out of the dark the white hair opens like a corona round an eclipse, then brows, moustache, eyes; chalk raised, held.
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export function shot2(F, t) {
  const open = outCubic(ramp(0, 0.7, t)), cam = { x: 650, y: mix(232, 244, smooth(0, 2.8, t)), zoom: mix(1.18, 1.34, outCubic(t / 2.8)) };
  K.slate(F, t, cam, { ring: [646, 222, mix(130, 332, open), open * (1 + 0.8 * Math.exp(-((t - 1.55) ** 2) * 30))] });
  const lit = smooth(1.3, 1.6, t), up = outBack(ramp(1.72, 2.1, t));
  const o = {
    t: twos(t), grow: outBack(ramp(0.05, 0.75, t)), brow: outBack(ramp(0.66, 0.92, t)), stache: outBack(ramp(0.92, 1.2, t)),
    dim: 1 - lit, shut: t < 1.34, lid: 1 - smooth(1.34, 1.62, t), lift: -330 * (1 - up), hand: t > 1.72, stroke: smooth(2.06, 2.5, t),
    pitch: mix(-0.05, 0.02, lit),
  };
  F.cels((P) => pose(P, o), cam);
  F.cels((P) => K.dust(P, t + 4, { n: 110, big: 16, speed: 1.2, avoid: [640, 320, 340] }));
  return { ...K.LOOK, flash: 1 - smooth(0, 0.22, t), flashC: [1, 0.95, 0.82], fade: 0, zoomBlur: 0.05 * Math.exp(-t * 7), vig: mix(0.75, 0.48, lit) };
}

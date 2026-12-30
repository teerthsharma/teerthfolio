// 1, one huge place: the pup beside the hole, black glass closing over it layer on layer. Light: the beam above, going out.
// Moves: three slams, the push in, and in the dark the hair, the collar and the cape grow out of the pup.
import { flat } from "./hero-kit.js";
import { mix } from "../painter.js";
import { outBack, ramp, smooth, twos } from "../fx.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.6;
export function shot1(F, t) {
  const k = smooth(0.05, 1.3, t), cam = { x: mix(640, K.PUP[0], k), y: mix(360, K.PUP[1] - 12, k), zoom: 1 + 0.95 * k };
  K.glass(F, t, K.PUP, cam);
  const grow = ramp(1.06, 1.36, t);
  if (grow > 0) F.cels((P) => {
    const s = 0.34 * mix(0.6, 1, outBack(grow)), at = [K.PUP[0], K.PUP[1] + 2], o = { t: twos(t), shut: true, lift: 0.6 * (1 - grow) };
    // for two drawings he is only his outline, lit violet from behind
    if (t < 1.19) for (const [col, dy] of [["#d8c4ff", -7], ["#0b0420", 0]]) K.scaled(P, [at[0], at[1] + dy], s, [640, 250], () => H.bust(flat(P, col), o));
    else K.scaled(P, at, s, [640, 250], () => H.bust(P, o));
  }, cam);
  const clean = t < 0.2, v = smooth(0.2, 0.8, t);
  return { ...K.LOOK, bloom: clean ? 0 : 0.75 * v, vig: 0.5 * v, grain: 0.028 * v, fringe: 0.0035 * v, knee: 1.05 - 0.15 * v, sat: 1 + 0.05 * v, bars: 0.085 * smooth(0.3, 0.9, t), flash: t >= 1.06 ? 0.22 * (1 - ramp(1.06, 1.16, t)) : 0, flashC: [0.72, 0.56, 1] };
}

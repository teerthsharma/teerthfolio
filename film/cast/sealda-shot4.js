// Shot 4, 5.2 to 7.2 s: the portrait, held. Eyes shut, then they open and the tufts rise.
// A bust: head, whiskers, collar, the stick's knot and one flipper. Green from below, a slow push, motes rising.
import { mix } from "../painter.js";
import { outBack, ramp, smooth, twos } from "../fx.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { dust, hall, LOOK } from "./sealda-kit.js";

export function shot4(F, t) {
  const d = twos(t), open = outBack(ramp(0.72, 0.98, t)), push = smooth(0, 2, t), cam = { x: 640, y: mix(416, 412, push), zoom: mix(1.68, 1.76, push), roll: -0.012 };
  hall(F, 5.2 + t, { hor: 566, R: 300, win: [612, 350], cam });
  F.cels((P) => {
    bust(P, { t: d, shut: t < 0.72, open: mix(0.12, 0.46, open), droop: 30 * (1 - open), saber: false }, turn({ yaw: 0.1, pitch: mix(0.08, 0.0, open), roll: -0.03 }));
    dust(P, t, [0.6, 1.6, 0.8], 26, 3);
  }, cam);
  return { ...LOOK, bloom: 0.45 + 0.2 * Math.max(0, 1 - Math.abs(t - 0.95) * 4), vig: 0.5 };
}

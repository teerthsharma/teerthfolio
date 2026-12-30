// Water settles over the field and is the black glass; the striker turns to light and there is the pup, with the ball.
import { outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { homeward } from "./hero-kit.js";
import { held } from "./striker-seal.js";
import { field, PUP, ripple, ROLLED, START } from "./striker-seal-kit.js";
import { drawn } from "./striker-seal-shot7.js";
import { HERO, onGlass } from "./striker-seal-shot1.js";

export const TURN = 0.5; // s into the shot: the change back starts

export function shot8(F, t) {
  const T = START[7] + t;
  if (t < TURN) {
    const v = smooth(0, TURN, t), cam = { x: 640, y: 325, zoom: 1.08 - 0.06 * v };
    field(F, t, { lift: 55, k: 0.6 + 0.4 * v, level: mix(0.3, 1.5, ramp(0, TURN * 0.9, t)) }, cam);
    F.cels((P) => { drawn(P, 1 - v); ripple(P, 320, 420, t - 0.12, 420); ripple(P, 980, 300, t - 0.22, 380); }, cam);
    F.cels((P) => held(P, { t: T, burn: 0.5 * (1 - v), yaw: -0.28 }), { ...HERO, y: HERO.y - 40 * v, zoom: 1.1 - 0.2 * v });
    return { bloom: 0.5, knee: 0.97, vig: 0.4, grain: 0.026, fringe: 0.003, bars: 0.075 };
  }
  const a = t - TURN;
  const look = homeward(F, T, {
    t0: START[7] + TURN, pup: [PUP[0], PUP[1] + 6], tint: [0.05, 0.1, 0.34], light: [0.8, 1.05, 1.35],
    draw: (D, o) => held(D, { t: o.t, burn: 0.2, ball: false }),
    extra: (G, _, cam) => G.cels((P) => {
      const [x, y, r] = ROLLED;
      ripple(P, PUP[0], PUP[1] + 52, a - 0.55, 300);
      ripple(P, x, y + r, a - 0.9, 110);
      if (a > 0.5) onGlass(P, x, y - 40 * (1 - outCubic(ramp(0.5, 0.75, a))), r, x / r);
    }, cam),
  });
  return { ...look, sat: 1 };
}

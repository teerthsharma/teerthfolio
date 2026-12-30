// Shot 2, the lighthouse (one huge place). Light: the horizon, then one window. Moving: the tilt, pages rising, the push in.
import { inCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { drift, dusk, LOOK, tower, windowAt } from "./noon-seal-kit.js";

export function shot2(F, t) {
  const up = smooth(0, 0.6, t), to = smooth(0.6, 0.82, t), into = inCubic(ramp(0.66, 1.0, t)), [wx, wy] = windowAt(760, 790, 730);
  const cam = { x: mix(mix(700, 690, up), wx, to), y: mix(mix(520, 330, up), wy, to), zoom: mix(1.14, 1.06, up) + 0.5 * to + 8 * into };
  dusk(F, t, { h: 650, night: 0.1 + 0.25 * up, cam });
  F.cels((P) => { drift(P, t, 22, 40, 20, { lx: wx, ly: wy, rise: 60, a1: 0.9 }); }, cam);
  F.cels((P) => tower(P, 760, 790, 730, { lit: ramp(0.46, 0.56, t) * (1 + 0.15 * Math.sin(t * 31)) }), cam);
  F.cels((P) => drift(P, t, 7, 90, 90, { clear: [380, 1100], rise: 120, lx: wx, ly: wy }));
  return { ...LOOK, bloom: 0.5, knee: 0.95, zoomBlur: 0.12 * into, fade: 0.3 * ramp(0.9, 1.0, t) };
}

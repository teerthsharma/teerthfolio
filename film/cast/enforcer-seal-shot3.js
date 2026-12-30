// 3, the face: he lifts the gun, the ring of its sight turns over the iris. Light: the gun's teal from the left. Moves: gun, ring, push.
import { city, LOOK, rain } from "./enforcer-seal-kit.js";
import { bust } from "./enforcer-seal.js";
import { outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const HITS = [[0.62, 9, 0.1]];
export function shot3(F, t) {
  const lift = outBack(ramp(0.22, 0.62, t)), dip = Math.sin(Math.PI * ramp(0, 0.26, t)), push = smooth(0.6, 1.8, t);
  const cam = { x: mix(560, 556, push), y: mix(330, 285, push), zoom: mix(1.2, 1.55, push), roll: -0.05 };
  city(F, t, { win: [1090, 200], cam: { zoom: 1.05 + 0.04 * push, y: 350 } });
  F.cels((P) => rain(P, t, 60, 0.22, { seed: 3 }), cam);
  F.cels((P) => bust(P, { t, pitch: mix(0, -0.1, smooth(0.3, 0.8, t)), gy: mix(930, 356, lift) + 50 * dip, open: 1, look: [-3 * smooth(1.2, 1.3, t), 0], sight: t > 0.72 ? { k: ramp(0.72, 1.1, t) } : null }), cam);
  F.cels((P) => rain(P, t, 30, 0.5));
  return { ...LOOK, zoomBlur: t < 0.62 ? 0.04 * Math.sin(Math.PI * ramp(0.25, 0.55, t)) : 0 };
}

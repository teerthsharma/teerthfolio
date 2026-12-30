// 4, one huge place: walls of black glass slam shut, the far ones first and the nearest last. Light: the far end, pinched to a seam.
// Moves: the walls, a shake on each of the near slams, chips thrown past the lens.
import { ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import * as E from "./demon-king-seal-enemy.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.1;
export function shot4(F, t) {
  const cam = { x: 640, y: 360, zoom: 1 + 0.1 * smooth(0, DUR, t), roll: mix(0.035, -0.015, t / DUR) };
  E.walls(F, 4.5 + t, { vp: [640, 345], shut: ramp(0.02, 0.92, t), gap: 420 }, cam);
  F.cels((P) => { H.flakes(P, 4.5 + 3 * t); H.flakes(P, 4.5 + 3 * t, true); }, cam);
  return { ...K.LOOK, bloom: 0.6, zoomBlur: 0.05 * Math.max(0, 1 - Math.abs(t - 0.9) * 14) };
}

// 1: the hall. One huge place; light from the floor: the cloud under the pup turns and lights the eleven from below; push in, motes rise.
import { ramp, smooth, outCubic } from "../fx.js";
import { CLEAN, LOOK, PUP, updraft } from "./voyage-kit.js";

export function shot1(F, t) {
  F.plates = F.hall;
  const k = smooth(0.12, 1.4, t), surge = ramp(1.12, 1.4, t);
  const cam = { x: 640 + (PUP[0] - 640) * k, y: 360 + (PUP[1] - 44 - 360) * k, zoom: 1 + 0.55 * k + 0.9 * surge * surge };
  const grow = 0.75 * outCubic(ramp(0.2, 1.0, t)) + 1.1 * surge * surge;
  F.sky("VY_WHIRL", { t, tex: F.plate(t), b: [PUP[0] - 2, 432, grow, smooth(0.35, 1.1, t)], ...cam });
  if (t > 0.5) F.cels((P) => updraft(P, t, { n: 22, k: 0.3 * smooth(0.5, 1.2, t), col: "#9fe4ff", drop: false, x0: 420, w: 460 }), cam);
  if (t < 0.2) return CLEAN;
  return { ...LOOK, bars: LOOK.bars * smooth(0.3, 0.9, t), vig: 0.24 * k, grain: 0.02 * k, fringe: 0, bloom: 0.55 * k, knee: 1.05, zoomBlur: 0.12 * surge };
}

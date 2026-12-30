// 1, one huge place: the pup on the black glass, rain, the street in the glass before it is above it; the change. Light: teal from below.
import { city, glass, LOOK, PUP, rain } from "./enforcer-seal-kit.js";
import { bust } from "./enforcer-seal.js";
import { flat, lens } from "./hero-kit.js";
import { burst, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const HITS = [[2.35, 16]];
export function shot1(F, t) {
  const push = smooth(0.25, 1.6, t), cam = lens(PUP, push, 1.9), up = smooth(1.45, 2.15, t), grow = smooth(1.75, 2.4, t), solid = t >= 2.35;
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  glass(F, t, { line: 575, k: 0.95 * smooth(0.55, 1.35, t), cam });
  if (up > 0) city(F, t, { from: mix(760, -200, up), rain: up });
  if (t > 1.75) F.cels((P) => {
    const k = mix(0.1, 1, grow), x0 = mix(PUP[0], 640, grow), y0 = mix(PUP[1] + 60, 700, grow);
    P.with((x, y) => [x0 + (x - 640) * k, y0 + (y - 700) * k, k], () => bust(solid ? P : flat(P, [0.55, 1.15, 1.1]), { t, prop: false, open: solid ? smooth(2.55, 2.75, t) : 0 }));
    burst(P, t - 2.35, 640, 330, 30, 900, "#bffff6", 3);
  }, { x: 610, y: 320, zoom: 1.12 });
  if (t > 0.4) F.cels((P) => rain(P, t, Math.round(80 * ramp(0.4, 1.3, t)), 0.45));
  const k = smooth(0.4, 1.4, t);
  return t < 0.25 ? { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 } : { ...LOOK, bloom: 0.5 * k, vig: 0.45 * k, grain: 0.028 * k, sat: 1 + 0.08 * k, knee: 1.05 - 0.1 * k, bars: LOOK.bars * ramp(1.4, 1.9, t), flash: t >= 2.35 ? 0.55 * Math.exp(-(t - 2.35) * 12) : 0, flashC: [0.75, 1, 0.97] };
}

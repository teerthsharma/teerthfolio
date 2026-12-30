// The first one stops a metre from the lens. Octagons of orange light open from the point, ring after ring, to the edges of the frame.
import { embers, field, HIT, LOOK, portrait, sea, spear, spears } from "./unit-seal-kit.js";
import { inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const CONTACT = 0.16;
export function shot7(F, t) {
  const hit = t - CONTACT, inn = inCubic(ramp(0, CONTACT, t)), push = 0.03 * ramp(CONTACT, 1.1, t);
  const front = hit < 0 ? 0 : 90 + 1750 * outCubic(ramp(0, 0.85, hit));
  sea(F, t, { hz: 520, rain: 1, glow: smooth(0, 0.1, hit) });
  spears(F, 3 + Math.min(t, CONTACT), 0.45);
  portrait(F, t, { lid: 0.66 }, { push });
  if (hit >= 0) field(F, t, { r: front, face: 1, k: 1 + 0.6 * Math.exp(-hit * 6) });
  F.cels((P) => {
    const d = mix(1100, 0, inn), ang = -0.52;
    spear(P, HIT[0] + d * Math.cos(ang), HIT[1] + d * Math.sin(ang), ang, mix(2.8, 1.35, inn) + 0.02 * Math.sin(hit * 60) * Math.exp(-Math.max(0, hit) * 7));
    if (hit >= 0) embers(P, hit);
  });
  return { ...LOOK, bloom: 0.55, flash: hit < 0 ? 0 : 0.45 * Math.exp(-hit * 14), flashC: [1, 0.7, 0.3] };
}

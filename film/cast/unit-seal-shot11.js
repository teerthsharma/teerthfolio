// It folds down into the pup, the stars under the glass come back, all but one, and the glass is the island again.
import { bust } from "./unit-seal.js";
import { LOOK, PUP, stars, VOID } from "./unit-seal-kit.js";
import { homeward, hush } from "./hero-kit.js";
import { ramp, smooth } from "../fx.js";

export const FOLD = 0.6;
const CAM = { x: PUP[0], y: PUP[1] - 60, zoom: 1.9 };

export function shot11(F, t) {
  const back = smooth(FOLD + 0.65, FOLD + 1.2, t), cam = { x: CAM.x + (640 - CAM.x) * back, y: CAM.y + (360 - CAM.y) * back, zoom: 1.9 - 0.9 * back };
  const lit = (a, at) => stars(F, t, 1 - ramp(0.05, 1.3, t), { a, gone: 1, cam: at });
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t < FOLD) {
    hush(F, t, PUP, VOID, 0.985 - 0.185 * smooth(0.3, FOLD, t), CAM);
    lit(1, CAM);
    F.cels((P) => P.with((x, y) => [PUP[0] + (x - 640) * 0.46, PUP[1] + 118 + (y - 700) * 0.46, 0.46], () => bust(P, { t, dim: 0.75 * smooth(0, 0.45, t), shut: t > 0.3, lid: 0.4, yaw: 0.1 })), CAM);
    return { ...LOOK, bloom: 0.45, flash: 0.3 * (1 - smooth(0, 0.2, t)), flashC: [0, 0, 0] };
  }
  const look = homeward(F, t, {
    t0: FOLD, pup: PUP, tint: VOID, light: [0.9, 1.1, 0.86], glow: [0.22, 0.6, 0.12], spark: "#c8ff70",
    draw: (D) => bust(D, { t, dim: 0.75, shut: true, yaw: 0.1 }),
    extra: (G, _t, at) => lit(1 - smooth(FOLD + 0.55, FOLD + 1.1, t), at),
  });
  return { ...look, flash: t < FOLD + 0.1 ? 0 : look.flash };
}

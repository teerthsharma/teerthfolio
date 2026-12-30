// The pup on the black glass: the stars under it go out toward it, the last is an eye, and the armour rises out of the glass round the pup.
import { bust } from "./unit-seal.js";
import { LOOK, oval, PUP, stars, VOID } from "./unit-seal-kit.js";
import { hush } from "./hero-kit.js";
import { outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };

export function shot1(F, t) {
  const z = smooth(0.15, 1.5, t), cam = { x: mix(640, PUP[0], z), y: mix(360, PUP[1] - 60, z), zoom: mix(1, 1.9, z) + 0.06 * smooth(1.5, 3, t) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const dark = smooth(0.55, 1.25, t);
  if (dark > 0) hush(F, t, PUP, VOID, 0.985 * dark, cam);
  stars(F, t, ramp(1.05, 2.25, t), { a: smooth(0.6, 1.05, t), cam });
  const eye = outCubic(ramp(2.25, 2.55, t));
  if (eye > 0) F.cels((P) => {
    const x = PUP[0], y = PUP[1] + 70, w = 56, h = 21 * eye;
    const lid = [[x - w, y, 1], [x - w * 0.4, y - h], [x + w * 0.4, y - h], [x + w, y, 1], [x + w * 0.4, y + h], [x - w * 0.4, y + h]];
    P.fill(oval(x, y, w * 1.5, h * 2), { col: [0.4, 0.22, 0.02], add: 1, soft: 36, wob: 0 });
    const under = oval(PUP[0], PUP[1] - 4, 66, 50); // it lies under the pup, not on it
    P.fill(lid, { col: [2.6, 1.7, 0.35], col2: [0.9, 0.4, 0.05], grad: [x, y - h, x, y + h], hard: 0.2, ink: "#05030c", inkW: 4, cut: under });
    P.fill(oval(x, y, 6, h * 0.92), { col: "#0a0204", clip: lid, cut: under });
  }, cam);
  const up = outCubic(ramp(2.45, 2.9, t));
  if (up > 0) F.cels((P) => {
    const k = 0.355, w = mix(1.3, 1, up);
    P.fill(oval(PUP[0], PUP[1] + 56, 170, 30), { col: [0.1, 0.22, 0.02], add: 1, soft: 40, wob: 0 });
    P.with((x, y) => [PUP[0] + (x - 640) * k * w, PUP[1] + 62 + (y - 760) * k * up, k], () => bust(P, { t, yaw: 0.1, glow: 1.3, shut: t < 2.82, dim: 1 - smooth(2.6, 2.95, t) }));
  }, cam);
  const k = smooth(0.1, 1.2, t);
  return t < 0.2 ? CLEAN : { ...LOOK, bloom: 0.5 * k, vig: 0.36 * k, grain: 0.028 * k, bars: 0.06 * smooth(0.5, 1.2, t), knee: 1, flash: 0.3 * Math.max(0, 1 - Math.abs(t - 2.86) * 16), flashC: [0.75, 1, 0.5] };
}

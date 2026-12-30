// 2, eye: one violet eye in the black. Light: the iris itself. Moves: the lid opens, the cross turns once, rings of marks open round it.
import { outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.4;
const AT = [569, 229]; // the iris on the head's sheet
export function shot2(F, t) {
  const open = t < 0.14 ? 0.02 : outBack(ramp(0.14, 0.42, t)), spin = 6.2832 * smooth(0.45, 1.2, t), glow = 1 + 0.35 * Math.sin(Math.PI * ramp(0.3, 0.7, t)) + 0.15 * smooth(1.1, 1.4, t);
  const cam = { x: AT[0] + 2, y: AT[1] - 2 + 3 * t, zoom: mix(5.6, 6.5, t / DUR), roll: -0.04 };
  K.voidAir(F, t, 640, 360, 620, 0.25 + 0.75 * smooth(0.15, 0.5, t));
  F.cels((P) => {
    P.fill([[470, 190], [520, 158], [600, 156], [668, 196], [676, 250], [630, 290], [540, 292], [480, 246]], { col: "#241a3c", a1: 0.9, soft: 34, wob: 0 });
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 68 + (i % 23) * 2.3, x = AT[0] + r * Math.cos(a) * 1.25, y = AT[1] + r * Math.sin(a) * 0.72; P.line([[x, y], [x + 7 * Math.cos(a), y + 6 * Math.sin(a) + 3], [x + 13 * Math.cos(a), y + 11 * Math.sin(a) + 8]], [0, 1.1, 0], [0.34, 0.2, 0.68], { a1: 0.6, wob: 0 }); }
    H.eye(P, 0, { t, open: Math.min(1, open), shut: open < 0.06, spin, glow, detail: true });
    H.flame(P, 0, t, smooth(0.35, 0.6, t));
    for (const [r, v, t0] of [[42, 0.5, 0.62], [56, -0.35, 0.82], [78, 0.22, 1.02]]) K.circle(P, AT[0], AT[1], r, t * v, ramp(t0, t0 + 0.26, t), [0.85, 0.34, 1.9]);
  }, cam);
  return { ...K.LOOK, bloom: 0.8, flash: 0.35 * (1 - ramp(0, 0.09, Math.abs(t - 0.4))) };
}

// Shot 8, face then the pup: the chalk falls as stars under the glass, the hair settles, and he is the pup again.
import { homeward } from "./hero-kit.js";
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const T0 = 0.6; // where the light takes him
function star(P, x, y, r, a1) {
  P.fill([[x - r * 2.4, y, 1], [x - r * 0.5, y - r * 0.5], [x, y - r * 2.4, 1], [x + r * 0.5, y - r * 0.5], [x + r * 2.4, y, 1], [x + r * 0.5, y + r * 0.5], [x, y + r * 2.4, 1], [x - r * 0.5, y + r * 0.5]], { col: [1.5, 1.35, 1.0], a1, wob: 0, add: 0.6 });
}
export function shot8(F, t) {
  if (t < T0) {
    const settle = Math.exp(-t * 6), cam = { x: 650, y: mix(266, 250, outCubic(t / T0)), zoom: mix(1.16, 1.08, outCubic(t / T0)) };
    K.slate(F, t, cam, { ring: [646, 222, 332, 0.8], stars: 0.5 });
    F.cels((P) => pose(P, { t: twos(t), blow: [34 * settle * Math.cos(twos(t) * 22), -26 * settle], grow: 1 + 0.06 * settle * Math.sin(twos(t) * 30), stroke: 1 - smooth(0.1, 0.55, t) }), cam);
    F.cels((P) => { for (let i = 0; i < 46; i++) star(P, 1280 * hash(i + 3), (720 * hash(i + 7) + t * (160 + 240 * hash(i))) % 720, 1.4 + 3 * hash(i + 11) ** 3, 0.9); });
    return { ...K.LOOK, flash: 0.3 * (1 - smooth(0, 0.12, t)) };
  }
  const a = t - T0;
  return homeward(F, t, {
    t0: T0, pup: [K.PUP[0], K.PUP[1] + 6], tint: [0.14, 0.12, 0.34], light: [1.1, 1.05, 0.92], glow: [0.8, 0.55, 0.15], spark: "#ffe2a0",
    draw: (D, o) => pose(D, { t: o.t, body: false, hand: false }),
    extra: (G, _, cam) => { const k = 1 - smooth(0.7, 1.15, a); if (k > 0) G.cels((P) => { for (let i = 0; i < 34; i++) { const x = K.PUP[0] - 260 + 520 * hash(i + 31), y = K.PUP[1] + 10 + 120 * hash(i + 37) + 70 * a * (0.5 + hash(i)); if (Math.abs(x - K.PUP[0]) > 70 || y > K.PUP[1] + 80) star(P, x, y, 1.2 + 2.6 * hash(i + 41) ** 3, k * ramp(0, 0.2, a)); } }, cam); },
  });
}

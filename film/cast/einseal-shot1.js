// Shot 1, one huge place: the pup on the black glass, chalk falling like snow, a chalk circle drawing itself round it; then the change.
import { flat, hush, lens } from "./hero-kit.js";
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { inCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export function shot1(F, t) {
  const push = smooth(0.2, 1.9, t), cam = lens(K.PUP, push, 1.75), [px, py] = K.PUP;
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t > 0.3) hush(F, t, K.PUP, [0.13, 0.11, 0.3], smooth(0.3, 1.5, t), cam);
  const draw = ramp(0.25, 1.3, t), shut = smooth(1.3, 1.45, t), grow = inCubic(ramp(1.35, 2.0, t));
  F.cels((P) => {
    const ring = (rx, ry, a0) => Array.from({ length: 73 }, (_, i) => { const a = a0 + (i / 72) * 6.2832; return [px + 2 + rx * Math.cos(a), py + 40 + ry * Math.sin(a)]; });
    K.chalk(P, ring(152, 56, -2.6), 6, { u: draw, glow: shut, taper: false });
    K.chalk(P, ring(176, 68, 0.6), 2.4, { u: ramp(0.55, 1.45, t), a1: 0.7, taper: false });
    for (let i = 0; i < 16; i++) { const a = -2.6 + i * 0.3927; if (i / 16 < draw - 0.05) K.chalk(P, [[px + 2 + 154 * Math.cos(a), py + 40 + 57 * Math.sin(a)], [px + 2 + 174 * Math.cos(a), py + 40 + 67 * Math.sin(a)]], 2.4, { a1: 0.8 }); }
    if (draw > 0 && draw < 1) { const [x, y] = ring(152, 56, -2.6)[Math.round(72 * draw)]; P.fill(K.oval(x, y, 9), { col: [1.8, 1.45, 0.7], add: 1, soft: 9, wob: 0 }); }
    if (grow > 0) {
      const k = mix(0.09, 0.62, grow), lit = t > 1.72;
      P.fill(K.oval(px, py - 60 * grow, 90 + 190 * grow), { col: [0.8, 0.55, 0.2], add: 1, soft: 90, a1: 0.5 * grow, wob: 0 });
      P.with((x, y) => [px + (x - 640) * k, py - 34 * grow + (y - 340) * k, k], () => pose(lit ? P : flat(P, [1.12, 1.08, 1.2]), { t: twos(t), body: false, hand: false, grow: mix(0.4, 1.1, grow) }));
    }
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 190, big: 20, k: smooth(0.05, 0.7, t), speed: 3.4, avoid: [640, 380, 260] }));
  const in_ = smooth(0.25, 1.2, t);
  return { ...K.LOOK, bloom: 0.45 * in_, vig: 0.4 * in_, grain: 0.03 * in_, fringe: 0, sat: 1, bars: 0.085 * smooth(0.6, 1.2, t), flash: inCubic(ramp(1.82, 2.0, t)), flashC: [1, 0.96, 0.86], zoomBlur: 0.08 * ramp(1.75, 2.0, t) };
}

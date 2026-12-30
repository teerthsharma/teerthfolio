// Shot 8, 2.0 s. PUP, whole. He turns to light and the light is the pup again; the hat settles by it, the small book beside it, and the tide
// comes in over the sand and takes them. Light: candle gold into the day. Moves: the shrinking light, the hat falling, the water.
import * as K from "./sealburdor-kit.js";
import { hat, sealburdor } from "./sealburdor.js";
import { homeward } from "./hero-kit.js";
import { inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const [px, py] = K.PUP;
export function shot8(F, t) {
  const back = smooth(0.65, 1.2, t), cam = { x: mix(px, 640, back), y: mix(py - 60, 360, back), zoom: mix(1.9, 1, back) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t >= 1.75) return K.CLEAN;
  // the tide: in over the sand, then out, with the book and the hat on it
  const inn = smooth(0.95, 1.35, t), out = smooth(1.35, 1.72, t), edge = mix(mix(150, py + 75, inn), 60, out), drift = inCubic(ramp(1.3, 1.72, t));
  const settle = ramp(0.55, 1.0, t), hx = px - 118 + 26 * Math.sin(settle * 7) * (1 - settle) + 90 * drift, hy = mix(py - 330, py + 30, settle);
  // they ride the water's edge away
  const ride = (y) => mix(y, Math.min(y, edge - 24), drift);
  const things = () => F.cels((P) => {
    if (t > 0.6) K.book(P, px + 112 - 60 * drift, ride(py + 36), 0.3 * outBack(ramp(0.6, 0.82, t)), 1, { ang: -0.14 + 1.4 * drift });
    if (settle > 0) { const s = 0.24; P.with((x, y) => [hx + (x - 640) * s, ride(hy) + (y - 172) * s * (1 - 0.18 * Math.sin(Math.PI * ramp(1.0, 1.15, t))), s], () => hat(P, { t: twos(t) })); }
  }, cam);
  let look = K.CLEAN;
  if (t < 1.2) look = homeward(F, t, { t0: 0, pup: [px, py + 6], tint: [0.14, 0.2, 0.5], light: [1.1, 1.04, 0.86], glow: [0.8, 0.55, 0.1], spark: "#ffe28a", draw: (D, o) => sealburdor(D, { t: o.t, open: 0.58 }), extra: things });
  else things();
  if (t > 0.95) F.cels((P) => {
    const line = (o) => Array.from({ length: 15 }, (_, i) => { const x = -80 + i * 103; return [x, edge + o + 18 * Math.sin(x * 0.012 + t * 6) + 10 * Math.sin(x * 0.034 - t * 9)]; });
    P.fill([[-80, -90, 1], [1360, -90, 1], ...line(0).reverse()], { col: "#1d8fae", col2: "#63e0d4", grad: [640, edge - 300, 640, edge], a1: 0.5 * (1 - out) });
    P.line(line(-4), 13, "#ffffff", { a1: 1 - out, wob: 3 }); P.line(line(-36), [0, 5, 2, 6, 0], "#c8fff4", { a1: 1 - out, wob: 4 });
  }, cam);
  return { ...look, sat: 1 };
}

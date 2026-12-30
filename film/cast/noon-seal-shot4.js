// Shot 4, the heap stands up and closes (one huge place). Light: the candle, until it goes out. Moving: the whole wave.
import { inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { CANDLE, candle, fall, heap, near, thin } from "./noon-seal-enemy.js";
import { fillAll, leaf, lib, LOOK } from "./noon-seal-kit.js";

export function shot4(F, t) {
  const rise = mix(0.6, 1.04, outCubic(ramp(0, 0.55, t))), close = inCubic(ramp(0.62, 1.12, t)), out = ramp(1.08, 1.14, t);
  const cam = { x: mix(590, 540, close), y: mix(380, 420, close), zoom: mix(1.04, 1.16, smooth(0, 1.4, t)) };
  lib(F, t, { light: CANDLE, k: 0.6 * (1 - 0.92 * out), cam });
  const c = Math.cos(-0.26 * close), s = Math.sin(-0.26 * close);
  F.cels((P) => P.with((x, y) => { const u = x - 1150, v = 760 - (760 - y) * rise - 760; return [1150 + u * c - v * s - 40 * close, 760 + u * s + v * c + 30 * close, 1]; }, () => heap(P, t * 1.6)), cam);
  F.cels((P) => { fall(P, t * 2); thin(P, t, { pitch: -0.12 * smooth(0.2, 0.6, t), yaw: 0.5, roll: -0.04, slide: 20, flame: 1 - out }); }, cam);
  F.cels((P) => {
    for (let i = 0; i < 150; i++) {
      const at = 0.78 + (i % 30) * 0.012; if (t < at) continue;
      const u = inCubic(ramp(at, at + 0.26, t)), x = -60 + 700 * ((i * 0.618) % 1), y = mix(-60 + (i % 6) * 40, 420 + 360 * ((i * 0.381) % 1), u);
      leaf(P, x, y, 54 + (i % 5) * 24, i * 1.7 + 2 * u, Math.max(0.04, (1 - out) * (0.8 - Math.hypot(x - 390, y - 556) / 560)), { tilt: 0.55 + 0.4 * Math.abs(Math.sin(i)) });
    }
  }, cam);
  F.cels((P) => candle(P, t, 1 - out), cam);
  F.cels((P) => { near(P, t); fillAll(P, "#03020c", 0.94 * ramp(1.2, 1.5, t)); });
  return { ...LOOK, bloom: 0.45, knee: 0.95, vig: 0.55, grain: 0.03, zoomBlur: 0.06 * close * (1 - out) };
}

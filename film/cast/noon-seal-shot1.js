// Shot 1, the dock at dusk (huge place to bust). Light: the last dusk. Moving: the push, pages whirling in, glasses dropping on.
import { inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { leaf, LOOK, fillAll, motes, PUP } from "./noon-seal-kit.js";
import { night, ring } from "./noon-seal.js";

export function shot1(F, t) {
  const k = smooth(0.1, 1.2, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 30, k), zoom: 1 + 1.6 * k + 0.25 * inCubic(ramp(1.15, 1.4, t)) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const dusk = smooth(0.05, 0.9, t);
  F.cels((P) => {
    fillAll(P, "#2b1760", 0.5 * dusk);
    P.fill(ring(PUP[0] - 420, PUP[1] - 300, 620, 300), { col: [0.55, 0.18, 0.1], add: 1, soft: 260, a1: 0.6 * dusk, wob: 0 });
  }, cam);
  const born = t - 0.78;
  if (born >= 0) F.cels((P) => {
    const s = 0.43 * (0.6 + 0.4 * outBack(ramp(0.78, 1.0, t)));
    P.fill(ring(PUP[0], PUP[1] + 92, 92, 18), { col: "#160a3a", a1: 0.5, soft: 8 });
    P.with((x, y) => [PUP[0] + (x - 642) * s, PUP[1] + 92 + (y - 646) * s, s], () => night(P, { t: twos(t), stub: true, yaw: 0.1, roll: 0.06, pitch: 0.12, slide: -250 * (1 - outBack(ramp(0.96, 1.2, t))), glasses: t >= 0.96 }));
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 28; i++) {
      const u = ramp(0.38 + (i % 9) * 0.015, 1.1 + (i % 9) * 0.015, t);
      if (u <= 0 || u >= 1) continue;
      const a = i * 2.4 + 6 * u, r = 48 + 480 * (2 * u - 1) ** 2 + (i % 5) * 14;
      leaf(P, PUP[0] + r * Math.cos(a), PUP[1] - 10 + r * 0.55 * Math.sin(a), 24 + (i % 4) * 8, a + 4 * u, 0.55 + 0.4 * Math.sin(i), { tilt: 0.45 + 0.4 * Math.abs(Math.sin(i + 5 * u)) });
    }
    motes(P, t, 30);
  }, cam);
  return t < 0.2 ? { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 } : { ...LOOK, vig: 0.36 * dusk, flash: 0.45 * Math.max(0, 1 - Math.abs(t - 0.8) * 9), flashC: [1, 0.9, 0.66] };
}

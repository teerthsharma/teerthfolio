// Shot 4, 5.2 to 7.2 s: the portrait, held. Eyes shut, then they open and the tufts rise.
// A bust: green from below, stars behind, a slow push, motes rising; at the opening a glint, a ring of air and the lamp flares.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { dust, hall, lamp, LOOK, oval } from "./sealda-kit.js";

const OPEN = 0.7;
// eyes on the frame's sheet: the head's (571, 210) and (704, 210) through its seat
const EYES = [[547, 399], [653, 399]];
function star(P, x, y, r, a, col = [2.6, 3, 2.2]) {
  const q = Array.from({ length: 8 }, (_, i) => { const u = a + (i / 8) * 6.2832, k = i % 2 ? r * 0.12 : r * (i % 4 ? 0.55 : 1); return [x + k * Math.cos(u), y + k * Math.sin(u), 1]; });
  P.fill(q, { col, wob: 0 });
  P.fill(oval(x, y, r * 0.55, r * 0.55, 12), { col: [0.3, 1, 0.45], add: 1, soft: r * 0.5, wob: 0 });
}
function near(P, t, k) {
  for (let i = 0; i < 16; i++) {
    const u = (i * 0.618 + t * (0.05 + 0.04 * ((i * 0.29) % 1))) % 1, side = i % 2 ? 1 : -1, x = 612 + side * (200 + 230 * ((i * 0.381) % 1)), y = 680 - 520 * u, r = 7 + 17 * ((i * 0.77) % 1) ** 2;
    P.fill(oval(x, y, r, r, 14), { col: [0.14, 0.75, 0.3], add: 1, soft: r * 0.5, a1: k * Math.sin(Math.PI * u), wob: 0 });
  }
}
export function shot4(F, t) {
  const d = twos(t), a = t - OPEN, open = outBack(ramp(OPEN, OPEN + 0.22, t)), push = smooth(0, 2, t);
  const squeeze = Math.sin(Math.PI * ramp(OPEN - 0.14, OPEN, t)), kick = a >= 0 ? Math.exp(-a * 3.2) : 0;
  const cam = { x: 612, y: mix(430, 420, push), zoom: mix(1.52, 1.62, push) + 0.08 * outCubic(ramp(OPEN, OPEN + 0.12, t)), roll: -0.014 + 0.006 * push };
  hall(F, 5.2 + t, { hor: 760, R: 290, win: [612, 392], cam });
  lamp(F, t, [612, 420], mix(270, 210, outCubic(ramp(OPEN, OPEN + 0.3, t))), 190, 0.72, [0.003, 0.006, 0.012], cam);
  F.cels((P) => {
    P.fill(oval(612, 590, 320, 130), { col: [0.02, 0.2 + 0.2 * kick, 0.07], add: 1, soft: 120, wob: 0 });
    if (a >= 0 && a < 0.6) for (const [lag, w] of [[0, 13], [0.09, 6]]) {
      const u = a - lag; if (u < 0) continue;
      const R = 90 + 520 * outCubic(u / 0.5), q = oval(612, 420, R * 1.25, R, 44);
      P.line([...q, q[0]], new Array(45).fill(w * (1 - ramp(0, 0.5, u))), [0.35, 1.5, 0.65], { add: 0.5, soft: 3, wob: 0 });
    }
  }, cam);
  F.cels((P) => {
    bust(P, { t: d, shut: t < OPEN, open: mix(0.14, 0.5, open), droop: 34 * (1 - open) + 9 * squeeze, saber: false }, turn({ yaw: 0.1, pitch: mix(0.1, -0.01, open) + 0.03 * squeeze, roll: -0.03 }));
    const beat = 0.6 + 0.4 * Math.sin(t * 7);
    P.fill(oval(392, 610, 110, 70), { col: [0.05, 0.42, 0.16], add: 1, soft: 66, a1: beat, wob: 0 });
    if (a >= 0 && a < 0.55) {
      const r = 46 * outBack(ramp(0, 0.1, a)) * (1 - ramp(0.2, 0.55, a));
      EYES.forEach(([x, y], i) => star(P, x + (i ? 6 : -6), y - 5, r * (i ? 0.7 : 1), 0.3 + a * 2.6 * (i ? -1 : 1)));
    }
    dust(P, t, [0.6, 1.6, 0.8], 34, 3);
    near(P, t, 0.5 + 0.5 * kick);
  }, cam);
  return { ...LOOK, bloom: 0.45 + 0.35 * kick, vig: 0.56, flash: a >= 0 ? 0.14 * Math.exp(-a * 16) : 0, flashC: [0.7, 1, 0.75] };
}

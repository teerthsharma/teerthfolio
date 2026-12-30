// 5, face then one huge place. He looks up and both eyes burn (light: the eyes); circles open through the shut walls; nothing; then every
// wall is cracks and the cracks are light. He does not move at all.
import { inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat } from "./hero-kit.js";
import * as E from "./demon-king-seal-enemy.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 2.6;
export const PLACE = 0.75, HIT = 1.4; // seconds into the shot
const VP = [640, 318];
function face(F, t) {
  const up = smooth(0.1, 0.5, t), k = smooth(0, PLACE, t);
  E.walls(F, 5.6 + t, { vp: [640, 330], shut: 1, gap: 420, circles: 0.09 });
  const cam = { x: 640, y: mix(276, 256, up), zoom: mix(2.3, 2.65, k), roll: -0.03 }; // the mouth stays above the spoken line
  F.cels((P) => H.bust(P, { t: twos(t), pitch: mix(0.14, -0.1, up), roll: -0.02, yaw: 0, open: t < 0.3 ? mix(0.75, 0.45, ramp(0.15, 0.3, t)) : mix(0.45, 1, outBack(ramp(0.3, 0.45, t))), glow: 0.85 + 0.75 * smooth(0.3, 0.45, t) }), cam);
  return { ...K.LOOK, bloom: 0.8, flash: 0.3 * Math.max(0, 1 - Math.abs(t - 0.42) * 12) };
}
// him from behind, small and black against what he does
function watcher(P, t) {
  const draw = (D) => () => H.bust(D, { t: 1, shut: true, roll: 0, lift: 0.15 + 0.5 * smooth(HIT, HIT + 0.3, t) });
  for (const [col, dy] of [["#b48cff", -4], ["#05020c", 0]]) K.scaled(P, [640, 540 + dy], 0.66, [640, 250], draw(flat(P, col)));
}
function walls(F, t) {
  const still = Math.min(t, 1.25), z = 1 + 0.07 * smooth(PLACE, 1.25, still) + 0.05 * inCubic(ramp(HIT, DUR, t));
  const cam = { x: 640, y: 360, zoom: z };
  E.walls(F, 6 + still, { vp: VP, shut: 1, gap: 420, circles: 0.09 + 0.4 * smooth(PLACE, 1.2, still) }, cam);
  F.cels((P) => [[560, 0.78], [420, 0.87], [305, 0.96], [215, 1.05], [140, 1.14]].forEach(([r, t0], i) => K.circle(P, VP[0], VP[1], r, (i % 2 ? -1 : 1) * still * 0.4, ramp(t0, t0 + 0.14, t))), cam);
  if (t >= HIT) K.cracks(F, t, VP[0], VP[1] - 8, 0.25 + 0.95 * ramp(HIT, HIT + 0.22, t), smooth(HIT + 0.45, DUR, t));
  F.cels((P) => watcher(P, t), cam);
  if (t > HIT + 0.3) F.cels((P) => { H.flakes(P, 2 + (t - HIT) * 7); H.flakes(P, 2 + (t - HIT) * 9, true); });
  return { ...K.LOOK, bloom: t >= HIT ? 0.42 : 0.75, knee: t >= HIT ? 1.15 : 0.9, vig: 0.4, flash: t >= HIT ? 0.55 * Math.exp(-(t - HIT - 0.08) * 14) * (t > HIT + 0.08 ? 1 : 0) : 0 };
}
export const shot5 = (F, t) => (t < PLACE ? face(F, t) : walls(F, t));

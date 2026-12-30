// Shot 2, 2 to 4 s: a black hall over the stars, breathing. The red blade opens and draws Penguin Vader out of the dark, grille first.
// The grille very close, then his bust from below. The only light is the red blade; breath and dust move.
import { mix } from "../painter.js";
import { outCubic, ramp, smooth } from "../fx.js";
import { pulse, vader } from "./sealda-enemy.js";
import { dust, hall, lamp, LOOK, oval } from "./sealda-kit.js";

export function shot2(F, t) {
  const open = outCubic(ramp(0.7, 0.95, t)), wide = t >= 1.35, push = smooth(1.35, 2.0, t);
  const cam = wide ? { x: 690, y: mix(285, 268, push), zoom: mix(1.22, 1.36, push), roll: -0.05 } : { x: 668, y: mix(318, 300, t), zoom: mix(2.9, 2.55, smooth(0, 1.35, t)), roll: 0.04 };
  hall(F, 2 + t, { foe: 1, hor: 640, R: 360, win: [640, 230], cam });
  F.cels((P) => {
    vader(P, { t, saber: t < 0.7 ? false : open });
    dust(P, t, [0.9, 0.25, 0.2], 40);
    if (open > 0 && !wide) P.fill(oval(810, 300, 80, 150), { col: [0.4, 0.02, 0.02], add: 1, soft: 90, a1: open, wob: 0 });
  }, cam);
  const see = t < 0.7 ? 14 + 26 * pulse(t) : wide ? mix(280, 900, smooth(1.35, 1.9, t)) : mix(60, 250, smooth(0.7, 1.35, t));
  lamp(F, t, wide ? [640, 270] : [640, 310], see, 160, wide ? 0.95 : 0.97, [0.004, 0.002, 0.008], cam);
  if (t >= 0.7 && t < 1.35) F.cels((P) => P.line([[916, 452], [mix(916, 995, open), mix(452, 45, open)]], [40, 34], [2.6, 0.16, 0.1], { add: 0.6, soft: 8, wob: 0 }), cam);
  return { ...LOOK, bloom: 0.65, flash: 0.16 * Math.max(0, 1 - Math.abs(t - 0.74) * 12), flashC: [1, 0.86, 0.82], fade: 1 - smooth(0, 0.25, t) };
}

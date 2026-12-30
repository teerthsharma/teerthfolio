// 5. The eyes, very close, half shut. The diamonds light, and are held for a second and a half.
// Light: amber from the diamonds. Moves: the lids settle, the glint opens, a leaf crosses near the lens.
import * as H from "./stone-god-seal.js";
import { LOOK, sky, oval, rise } from "./stone-god-seal-kit.js";
import { turn } from "./seal-head.js";
import { mix } from "../painter.js";

const ON = 0.28;
export function shot5(F, t) {
  const lit = rise(ON, ON + 0.14, t), flare = lit * Math.exp(-Math.max(0, t - ON - 0.14) * 3);
  const pose = { pitch: -0.1, roll: 0.035, open: mix(0.64, 0.74, rise(0.1, 0.5, t)), glow: -0.3 + 1.9 * lit, fine: 0.55 };
  const cam = { x: 640, y: 204, zoom: 4.05 + 0.3 * t / 1.7, roll: -0.045 };
  sky(F, t, { zoom: 1.6 });
  F.cels((P) => {
    H.portrait(P, { t, ...pose });
    if (lit <= 0) return;
    const rig = turn(pose);
    for (const x of [589, 691]) {
      const [cx, cy] = rig(640 + (x - 640) * 1.07, 208, 14), L = 24 + 34 * flare + 3 * Math.sin(t * 9);
      P.fill(oval(cx, cy, 24, 17), { col: [0.7, 0.36, 0.03], add: 1, soft: 17, a1: lit * (0.5 + flare), wob: 0 });
      for (const [dx, dy, k] of [[1, 0, 1], [0, 1, 0.45]]) P.line([[cx - dx * L * k, cy - dy * L * k], [cx, cy], [cx + dx * L * k, cy + dy * L * k]], [0, 1.7, 0], [2.8, 2.1, 0.9], { add: 1, a1: lit, wob: 0 });
    }
  }, cam);
  F.cels((P) => { H.leaf(P, 300 - 130 * t, 490 + 110 * t, 4.5, 0.6 + 0.9 * t, { soft: 14, a1: 0.9 }); });
  return { ...LOOK, bloom: 0.35 + 0.45 * flare, bars: mix(0.085, 0.13, rise(0, 0.3, t)), vig: 0.55 };
}

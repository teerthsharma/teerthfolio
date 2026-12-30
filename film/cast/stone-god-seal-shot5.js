// 5. The eyes, very close, half shut. The diamonds light; frame and lids stay still while the wave he has not seen rises in them.
// Light: amber from the diamonds, then the wave's teal. Moves: the glint, the reflected crest, its light up the muzzle, a leaf.
import * as H from "./stone-god-seal.js";
import { LOOK, sky, oval, rise } from "./stone-god-seal-kit.js";
import { turn } from "./seal-head.js";
import { mix } from "../painter.js";

const ON = 0.28;
export function shot5(F, t) {
  const lit = rise(ON, ON + 0.14, t), flare = lit * Math.exp(-Math.max(0, t - ON - 0.14) * 3);
  const tide = rise(0.5, 1.45, t), creep = rise(1.38, 1.68, t);
  const pose = { pitch: -0.1, roll: 0.035, open: 0.72, glow: -0.3 + 1.9 * lit - 0.7 * tide, fine: 0.55, tide };
  const cam = { x: 640, y: 204, zoom: 4.15, roll: -0.045 };
  sky(F, t, { zoom: 1.6 });
  F.cels((P) => {
    H.portrait(P, { t, ...pose });
    if (lit <= 0) return;
    const rig = turn(pose);
    for (const x of [589, 691]) {
      const [cx, cy] = rig(640 + (x - 640) * 1.07, 208, 14), L = 24 + 34 * flare + 3 * Math.sin(t * 9);
      P.fill(oval(cx, cy, 24, 17), { col: [0.7, 0.36, 0.03], add: 1, soft: 17, a1: lit * (0.5 + flare) * (1 - 0.8 * tide), wob: 0 });
      for (const [dx, dy, k] of [[1, 0, 1], [0, 1, 0.45]]) P.line([[cx - dx * L * k, cy - dy * L * k], [cx, cy], [cx + dx * L * k, cy + dy * L * k]], [0, 1.7, 0], [2.8, 2.1, 0.9], { add: 1, a1: lit * (1 - tide), wob: 0 });
    }
  }, cam);
  // the wave's own light, climbing the muzzle from below
  if (creep > 0) F.cels((P) => { const y = mix(820, 520, creep); P.fill([[-100, y + 60], [360, y + 20], [640, y - 30], [920, y + 20], [1380, y + 60], [1380, 900], [-100, 900]], { col: [0.01, 0.3, 0.3], add: 1, soft: 90, a1: creep, wob: 0 }); });
  F.cels((P) => { H.leaf(P, 300 - 130 * t, 490 + 110 * t, 4.5, 0.6 + 0.9 * t, { soft: 14, a1: 0.9 }); });
  return { ...LOOK, bloom: 0.35 + 0.45 * flare, bars: mix(0.085, 0.13, rise(0, 0.3, t)), vig: 0.55 };
}

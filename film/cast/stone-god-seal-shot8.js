// 8. The portrait: spear behind the back, leaves, the mountains. He looks at us for the first time, and it is held.
// Light: the low sun at his side. Moves: leaves, hair, the turn of the head, the lids, a slow push.
import * as H from "./stone-god-seal.js";
import { LOOK, sky, leaves, rise } from "./stone-god-seal-kit.js";
import { mix } from "../painter.js";

export function shot8(F, t) {
  const turn = rise(0.45, 0.85, t), open = mix(0.3, 0.75, rise(0.75, 1.0, t)), push = t / 1.8;
  sky(F, t, { sun: [985, 236], x: 640 - 8 * push });
  F.cels((P) => { H.portrait(P, { t, yaw: mix(-0.6, 0, turn), pitch: mix(0.04, -0.1, turn), roll: mix(-0.04, 0.035, turn), look: [mix(-6, 0, rise(0.7, 0.9, t)), 0], open, glow: 0.6 + 0.9 * rise(1.0, 1.15, t) }); H.cup(P, { x: 756, y: 540, s: 0.86, t }); }, { x: 640, y: 338, zoom: 0.93 + 0.05 * push, roll: -0.03 });
  F.cels((P) => { leaves(P, t * 1.4, 9, 71); leaves(P, t * 2, 2, 5, 2.4); });
  return { ...LOOK, bloom: 0.5 + 0.2 * Math.exp(-Math.abs(t - 1.1) * 6), flash: 0.3 * (1 - rise(0, 0.2, t)), flashC: [1, 0.88, 0.6] };
}

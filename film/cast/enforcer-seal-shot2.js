// 2, three extreme details: rain on the shoulder, on the hair, the eye. Light: the warm window from the right, then the eye's own.
import { city, LOOK, rain } from "./enforcer-seal-kit.js";
import { bust, oval, WARM } from "./enforcer-seal.js";
import { hash } from "./seal-head.js";
import { ramp, smooth } from "../fx.js";

export function shot2(F, t) {
  const beat = t < 0.5 ? 0 : t < 0.95 ? 1 : 2, a = t - [0, 0.5, 0.95][beat];
  const cam = [{ x: 950 - 40 * a, y: 500 - 20 * a, zoom: 2.3 + 0.25 * a, roll: 0.05 }, { x: 720 - 40 * a, y: 180 - 20 * a, zoom: 2.5 + 0.25 * a, roll: -0.08 }, { x: 600, y: 204, zoom: 4.2 + 0.7 * a }][beat];
  city(F, t, { win: [1100, 220], cam: { x: 640 + (cam.x - 640) * 0.3, y: 360 + (cam.y - 360) * 0.3, zoom: 1.3 + 0.1 * beat } });
  F.cels((P) => bust(P, { t: t * 1.4, prop: false, open: beat === 2 ? 0.35 + 0.65 * smooth(1.05, 1.25, t) : 1, look: beat === 2 ? [-4 * smooth(1.25, 1.35, t), 0] : [0, 0] }), cam);
  if (beat === 0) F.cels((P) => {
    P.fill(oval(1060, 520, 90, 190), { col: WARM, add: 1, soft: 90, a1: 0.22, wob: 0 });
    for (let i = 0; i < 16; i++) {
      const x = 830 + 250 * hash(i + 3), y = 440 + 170 * hash(i + 7) + (i < 2 ? 70 * t : 0), r = 3 + 6 * hash(i + 11) ** 2;
      if (i < 2) P.line([[x, y - 60 * t - 8], [x, y]], [0, r * 0.7], "#8fc8d0", { a1: 0.6, wob: 0 });
      P.fill([[x, y - r * 1.7, 1], [x + r, y], [x, y + r], [x - r, y]], { col: "#bfeff2", col2: "#24434f", grad: [x - r, y - r, x + r, y + r], hard: 0.4, ink: "#04060c", inkW: 1.2, wob: 0 });
      P.fill(oval(x - r * 0.3, y - r * 0.2, r * 0.26), { col: [2.2, 2.4, 2.4], wob: 0 });
    }
  }, cam);
  F.cels((P) => rain(P, t, 40, 0.45, { seed: beat * 7 }));
  return { ...LOOK, flash: beat ? 0 : 0.3 * (1 - ramp(0, 0.1, t)) };
}

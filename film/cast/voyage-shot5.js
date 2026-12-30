// 5: the whole ship, side on, on the great pool. Light: the water below. A soap skin runs from masthead to keel and rings once.
import { outCubic, ramp, smooth, twos } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { ship } from "./voyage.js";
import { at, LOOK, soap, star, vortex } from "./voyage-kit.js";

export function shot5(F, t) {
  const d = twos(t), k = smooth(0, 0.9, t), close = outCubic(ramp(0.04, 0.55, t)), ring = t >= 0.56 ? t - 0.56 : -1;
  const cam = { x: 640, y: 350, zoom: 1.12 - 0.12 * k + 0.03 * Math.exp(-Math.max(0, ring) * 10) * (ring >= 0 ? 1 : 0) };
  const bob = 8 * Math.sin(t * 4);
  vortex(F, t, { y: 610, flat: 2.7, lum: 0.92, cam });
  F.cels((P) => {
    P.fill(oval(640, 566, 380, 46), { col: "#020a30", a1: 0.55, soft: 30, wob: 0 });
    ship(P, { x: 634, y: 456 + bob, s: 0.82, t: d, rider: () => at(P, { x: 332, y: -168, s: 0.16 }, () => H.pupBack(P, { t: d }), 640, 556) });
    S.spray(P, t, { x: 640, y: 580, n: 30, k: 0.6, seed: 12 });
  }, cam);
  soap(F, t, 640, 330 + bob * 0.5, 424, 318, { close, ring, cam });
  if (ring >= 0) F.cels((P) => { for (const [x, y, r] of [[350, 160, 30], [940, 210, 22], [880, 90, 14], [300, 420, 16]]) star(P, x, y, r * Math.max(0, 1 - ring * 2.6)); }, cam);
  return { ...LOOK, bloom: 0.55, flash: ring >= 0 ? 0.22 * Math.exp(-ring * 16) : 0, flashC: [0.85, 0.95, 1] };
}

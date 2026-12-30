// 2: the bow. One huge thing seen from below; blue light under it, the sun mane above; it rises out of the pool with the pup on its head.
import { outBack, ramp, smooth, twos } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { bow } from "./voyage.js";
import { at, LOOK, vortex } from "./voyage-kit.js";

export function shot2(F, t) {
  const up = outBack(ramp(0, 0.5, t)), push = smooth(0, 0.9, t), d = twos(t);
  const cam = { x: 640, y: 372 - 24 * push, zoom: 1.02 + 0.1 * push, roll: -0.045 + 0.055 * push };
  vortex(F, t, { y: 650, flat: 2.6, cam: { zoom: 1 + 0.04 * push } });
  F.cels((P) => at(P, { x: 640, y: 276 + 640 * (1 - up) - 8 * push }, () => bow(P, { t: d, rider: () => at(P, { x: 640, y: 278, s: 0.3 }, () => H.pupFace(P, { t: d, halo: false, open: 0 }), 640, 330) })), cam);
  F.cels((P) => {
    for (const [x, r] of [[170, 150], [330, 110], [520, 76], [760, 84], [940, 120], [1120, 160]]) P.fill(oval(x, 778 - 26 * Math.sin(t * 7 + x), r * 1.4, r * 0.7, 18), { col: "#f2fdff", col2: "#4aa8f0", grad: [x, 700, x, 800], hard: 0.5, ink: "#123a78", inkW: 6, wob: 4 });
    S.spray(P, t, { x: 330, y: 760, n: 34, k: 1.1, seed: 3 }); S.spray(P, t + 0.2, { x: 950, y: 760, n: 34, k: 1.1, seed: 19 });
  }, cam);
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.09 * Math.exp(-t * 9), flash: 0.7 * (1 - smooth(0, 0.14, t)), flashC: [0.7, 0.9, 1] };
}

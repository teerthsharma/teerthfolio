// Shot 8, the proud one at noon, held (bust). Light: the sun over the blade and the disc. Moving: slow push, sun wheel, moustache, glint.
import { outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { drift, leaf, lib, LOOK, motes, rightPage, thread } from "./noon-seal-kit.js";
import { hero, LAMP, ring, SUN } from "./noon-seal.js";

export function shot8(F, t) {
  const cam = { x: 640, y: mix(356, 344, t / 2.2), zoom: mix(1.0, 1.055, t / 2.2) + 0.05 * (1 - outCubic(ramp(0, 0.25, t))) };
  lib(F, t, { light: SUN, noon: 1, disc: [612, 300, 302], cam });
  F.cels((P) => { drift(P, t, 34, 5, 22, { clear: [330, 960], lx: SUN[0], ly: SUN[1] }); }, cam);
  F.cels((P) => { const y = 196 + 5 * Math.sin(t * 2); thread(P, [[196, y - 14], [480, 190], LAMP]); rightPage(P, 190, y, 0.94, -0.13, 1, t); }, cam);
  F.cels((P) => hero(P, { t: twos(t), open: mix(0.66, 0.52, smooth(1.5, 1.75, t)), pitch: -0.13 - 0.02 * smooth(1.5, 1.75, t) }), cam);
  F.cels((P) => {
    const u = ramp(0.85, 1.25, t);
    if (u > 0 && u < 1) { const x = mix(1010, 1240, u), y = 250 + 300 * u * u, k = Math.sin(Math.PI * u); P.fill([[x - 70 * k, y], [x - 5, y - 5], [x, y - 60 * k], [x + 5, y - 5], [x + 70 * k, y], [x + 5, y + 5], [x, y + 60 * k], [x - 5, y + 5]].map((p) => [...p, 1]), { col: [3, 2.8, 2.2], wob: 0 }); }
    motes(P, t, 70);
  }, cam);
  F.cels((P) => {
    P.fill([[-60, 700, 1], [360, 742], [380, 810, 1], [-60, 810, 1]], { col: "#120a1e", ink: "#05030c", inkW: 6 });
    P.line([[-60, 702], [360, 744]], [6, 3], "#c98a48");
    leaf(P, 30, 640 + 6 * Math.sin(t * 1.7), 170, 0.62, 0.02); leaf(P, 1262, 16 + 5 * Math.sin(t * 2.1), 120, -0.7, 0.04);
  });
  return { ...LOOK, flash: 0.35 * (1 - ramp(0, 0.1, t)), flashC: [1, 0.92, 0.7] };
}

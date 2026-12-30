// Shot 11, the exact line (one line, then the page). Light: the burning line, then the far book. Moving: the pull back, the thread running home.
import { outBack, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { drift, lib, LOOK, motes, rightPage, thread } from "./noon-seal-kit.js";
import { INK, ring } from "./noon-seal.js";

const FAR = [1056, 168];
export function shot11(F, t) {
  const back = smooth(0.35, 1.2, t), k = smooth(0.55, 1.45, t), home = ramp(1.42, 1.6, t);
  const cam = { x: mix(420, 650, back), y: mix(304, 350, back), zoom: mix(2.6, 1.02, back) + 0.05 * smooth(1.2, 2.2, t) };
  lib(F, t, { light: [mix(430, FAR[0], home), mix(300, FAR[1], home)], k: 0.34 + 0.12 * home, cam });
  F.cels((P) => drift(P, t, 9, 77, 26, { clear: [200, 900], lx: 430, ly: 320, rise: 14, a1: 0.7 }), cam);
  F.cels((P) => {
    const [x, y] = FAR;
    P.fill(ring(x, y, 90), { col: [0.55, 0.34, 0.08], add: 1, soft: 70, a1: home, wob: 0 });
    P.fill([[x - 17, y - 46, 1], [x + 17, y - 50, 1], [x + 20, y + 44, 1], [x - 14, y + 48, 1]], { col: home > 0 ? "#ffd470" : "#3c3468", col2: home > 0 ? "#b8601c" : "#1c1840", grad: [x - 16, y, x + 18, y], ink: INK, inkW: 4 });
    for (const dy of [-26, 28]) P.line([[x - 15, y + dy], [x + 18, y + dy - 3]], [4, 4], INK);
    const from = [430 + 150, 304 - 26];
    if (k > 0) thread(P, [from, [800, 380], [x - 8, y + 20]], k, 0.9);
    rightPage(P, 430, 330 + 4 * Math.sin(t * 2), 1.7, -0.08, 1, t);
    if (home > 0 && home < 1) P.fill(ring(x, y, 40 + 80 * home), { col: [1.4, 1.1, 0.4], add: 1, soft: 20, a1: 1 - home, wob: 0 });
    motes(P, t, 40);
  }, cam);
  return { ...LOOK, bloom: 0.45, knee: 0.98, vig: 0.48, flash: 0.3 * (1 - outBack(ramp(0, 0.16, t))) };
}

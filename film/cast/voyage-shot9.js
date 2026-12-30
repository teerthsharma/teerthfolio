// 9: the deep. A mountain's one eye, opening very slowly, amber the only warm light. The captain, small in front, looks the other way.
import { ramp, smooth, twos } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { at, deep, LOOK, soap, thing } from "./voyage-kit.js";

export function shot9(F, t) {
  const d = twos(t), open = smooth(0.08, 0.86, t), k = ramp(0, 0.9, t);
  const far = { x: 660 + 26 * k, y: 350, zoom: 1.0 + 0.07 * k };
  deep(F, t * 0.6, 0.9);
  F.cels((P) => thing(P, { t, open }), far);
  // a school of fish, specks against the lid: the size of the thing
  F.cels((P) => { for (let i = 0; i < 34; i++) { const x = 1080 - 250 * t - 260 * ((i * 0.618) % 1), y = 500 + 80 * ((i * 0.382) % 1) + 8 * Math.sin(t * 6 + i) - 40 * t; P.fill([[x - 9, y, 1], [x - 1, y - 4], [x + 7, y - 1], [x + 14, y - 6, 1], [x + 13, y + 6, 1], [x + 7, y + 1], [x - 1, y + 4]], { col: "#9fd8ff", wob: 0 }); } }, far);
  F.cels((P) => {
    at(P, { x: 250, y: 500, s: 0.8 }, () => H.bust(P, { t: d, lid: 0.36, shade: 0.85, sure: 0.7, yaw: -0.42, pitch: 0.05, rim: open > 0.4 ? "#ffc24a" : "#5a8ac8" }), 640, 250);
    P.fill(oval(250, 500, 260, 300), { col: "#02030c", a1: 0.3, soft: 120, wob: 0 });
    S.rail(P, { t: t * 0.3, y: 668 });
  }, { x: 640 - 10 * k, y: 360, zoom: 1 + 0.03 * k });
  soap(F, t * 0.3, 330, 520, 640, 560);
  return { ...LOOK, bars: 0.115, vig: 0.44, bloom: 0.5, grain: 0.03, sat: 1.08 };
}

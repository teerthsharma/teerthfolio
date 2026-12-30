// 4: the portrait, bust, off centre under the whole sail. Light: straw gold from the right. Held; only hair, hat, vest, spray and the eyes move.
import { outCubic, ramp, smooth, twos } from "../fx.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { at, LOOK, updraft, vortex } from "./voyage-kit.js";

export function shot4(F, t) {
  const d = twos(t), k = outCubic(ramp(0, 1.2, t));
  vortex(F, t, { y: 760, flat: 1.6, lum: 0.9, above: "#1c4fb8", dark: 0.9 });
  F.cels((P) => at(P, { x: 800, y: 300, s: 1.02 }, () => S.sail(P, { t, fill: 1 + 0.03 * Math.sin(t * 7) }), 640, 340), { x: 640 + 24 * k, y: 360, zoom: 1 + 0.04 * k });
  F.cels((P) => { P.fill(oval(1010, 200, 300), { col: [0.8, 0.55, 0.18], add: 1, soft: 270, a1: 0.45, wob: 0 }); S.gusts(P, t, { k: 0.45, n: 8, seed: 33 }); });
  F.cels((P) => at(P, { x: 505, y: 322, s: 1.16 }, () => H.bust(P, { t: d, lid: 0.4 + 0.12 * smooth(0.55, 0.75, d), shade: 0.82, sure: 0.9, glow: 0.35 * smooth(0.6, 0.85, t), yaw: -0.17, pitch: 0.03, rim: "#ffd67a" }), 640, 250), { x: 640 - 18 * k, y: 360 - 16 * k, zoom: 1 + 0.09 * k });
  F.cels((P) => updraft(P, t * 0.35, { n: 9, k: 1.2, seed: 60, x0: 900, w: 420 }));
  return { ...LOOK, bars: 0.11, vig: 0.34, bloom: 0.45, knee: 0.98, tint: [1.04, 0.99, 0.95] };
}

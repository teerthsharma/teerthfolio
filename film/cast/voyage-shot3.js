// 3: the pup's face, close. Light: cold from the water below. The straw hat falls onto its head (0.4) and the face that looks up is the captain's.
import { burst, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { rays } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import { at, LOOK, updraft, vortex } from "./voyage-kit.js";

export function shot3(F, t) {
  const d = twos(t), on = t >= 0.4, turned = t >= 0.56, after = t - 0.4;
  const push = smooth(0, 0.85, t), cam = { x: 640, y: 330 - 20 * push, zoom: 1.04 + 0.14 * push };
  vortex(F, t, { y: 980, flat: 1.3, lum: turned ? 0.55 : 0.85 });
  F.cels((P) => { if (turned) rays(P, 640, 290, 50, 340, "#ffe68a", Math.floor(t * 12), 0.006); else updraft(P, t * 0.4, { n: 24, k: 0.5, drop: false }); });
  const squash = on ? Math.sin(Math.PI * ramp(0.4, 0.62, t)) : 0;
  F.cels((P) => P.with((x, y) => [640 + (x - 640) * (1 + 0.13 * squash), 720 + (y - 720) * (1 - 0.13 * squash)], () => {
    if (!turned) {
      at(P, { x: 640, y: 420, s: 1.04 }, () => H.pupFace(P, { t: d, halo: false, open: on ? 0 : 1, look: [0, -18] }), 640, 330);
      const y = on ? 0 : mix(-520, 0, inCubic(ramp(0.04, 0.4, t)));
      at(P, { x: 640, y: 236 + y, s: 1.34, ang: on ? 0 : -0.2 * (1 - ramp(0.2, 0.4, t)) }, () => H.hat(P, { t: d }), 640, 130);
    } else at(P, { x: 640, y: 350, s: 1.3 }, () => H.head(P, { t: d, lid: mix(0.12, 0.58, outBack(ramp(0.62, 0.82, t))), shade: 0.92, glow: smooth(0.62, 0.8, t), sure: 0.8, rim: "#8fd4ff" }), 640, 255);
  }), cam);
  if (on) F.cels((P) => { burst(P, after, 640, 210, 22, 900, "#ffe27a", 4); burst(P, after, 640, 210, 14, 700, "#ffffff", 14); }, cam);
  return { ...LOOK, bloom: 0.4, vig: 0.34, zoomBlur: on ? 0.09 * Math.exp(-after * 12) : 0.06 * ramp(0.28, 0.4, t), flash: turned ? 0.45 * Math.exp(-(t - 0.56) * 18) : 0, sat: 1.08 };
}

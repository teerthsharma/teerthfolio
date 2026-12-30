// 7: the edge of the world. Wide: sky above, nothing below; it teeters, then tips (0.85). Cut: straight down the fall, the ship dropping away from us.
import { inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { ship } from "./voyage.js";
import { at, edgeSea, falls, LOOK, ropes, soap, updraft } from "./voyage-kit.js";

export const TIP = 0.85;
function coated(F, t, { x, y, s, ang, cam }) {
  F.cels((P) => ship(P, { x, y, s, ang, t: twos(t), rider: () => at(P, { x: 332, y: -168, s: 0.17 }, () => H.pupBack(P, { t: twos(t) }), 640, 556) }), cam);
  const c = Math.cos(ang), n = Math.sin(ang), h = 145 * s;
  soap(F, t, x + n * h, y - c * h, 500 * s, 388 * s, { cam });
}
export function shot7(F, t) {
  if (t < TIP) {
    const creep = outCubic(ramp(0, 0.55, t)), teeter = ramp(0.55, TIP, t), hang = smooth(0.2, TIP, t), lip = [700, 430];
    const x = mix(330, 620, creep) + 70 * teeter * teeter, y = 408 + 6 * Math.sin(t * 5) * (1 - teeter) + 16 * teeter * teeter;
    const ang = 0.04 * Math.sin(t * 4) * (1 - teeter) + 0.34 * inCubic(teeter);
    const cam = { x: mix(600, 700, hang), y: 340 + 50 * hang, zoom: 1.0 + 0.1 * hang, roll: -0.05 * hang };
    edgeSea(F, t, lip, cam);
    coated(F, t, { x, y, s: 0.5, ang, cam });
    F.cels((P) => S.spray(P, t, { x: lip[0] + 10, y: lip[1] + 60, n: 30, k: 0.6, seed: 41 }), cam);
    return { ...LOOK, bars: 0.085 + 0.045 * hang, vig: 0.26 + 0.14 * hang };
  }
  const a = t - TIP, k = outCubic(ramp(0, 0.65, a)), vp = [760, 470];
  const cam = { x: 640, y: 360 + 20 * k, zoom: 1.04 + 0.12 * k, roll: -0.12 - 0.3 * k };
  falls(F, t, vp, cam);
  coated(F, t, { x: mix(590, 735, k), y: mix(250, 430, k), s: mix(0.95, 0.24, k), ang: mix(1.05, 1.75, k), cam });
  F.cels((P) => {
    for (let i = 0; i < 46; i++) {
      const h = (i * 0.618) % 1, u = (i * 0.382 + a * (2.4 + 2 * h)) % 1, th = i * 2.4, r0 = 130 + 760 * u * u, r1 = r0 + 60 + 240 * u;
      P.line([[vp[0] + Math.cos(th) * r0, vp[1] + Math.sin(th) * r0], [vp[0] + Math.cos(th) * r1, vp[1] + Math.sin(th) * r1]], [0, 2 + 9 * u], "#eaf8ff", { a1: 0.75, wob: 0 });
    }
  }, cam);
  F.cels((P) => { ropes(P, t, { xs: [120, 1160], k: 1.2 }); updraft(P, t * 1.3, { n: 20, k: 1.3, seed: 7 }); });
  return { ...LOOK, vig: 0.4, zoomBlur: 0.04 + 0.11 * Math.exp(-a * 6), zoomAt: [0.6, 0.62] };
}

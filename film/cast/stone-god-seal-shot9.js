// 9. The cup is set down and the ring it leaves is the loop. The spray falls, and there is the pup.
// Light: the gold of the ring, then the day again. Moves: the cup, the ring, the change back, the falling spray.
import * as H from "./stone-god-seal.js";
import { LOOK, AT, PUP, floor, oval, spray, rise, leaves } from "./stone-god-seal-kit.js";
import { homeward } from "./hero-kit.js";
import { outCubic, inCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";

export const T0 = 14.0, TINT = [0.36, 0.2, 0.1], LIGHT = [1.12, 0.98, 0.7]; // dusk over the plate, the light he turns into
const DOWN = 0.3;
function set(F, t) {
  const cam = { x: 640, y: 390, zoom: 1.08 - 0.06 * t }, ring = outCubic(ramp(DOWN, DOWN + 0.35, t)), y = mix(250, 430, inCubic(ramp(0, DOWN, t)));
  floor(F, t, { h: -120, x: 640, y: 470, r: 2000, glow: 0.25, cam });
  F.cels((P) => {
    if (ring > 0) for (const [rx, w, col] of [[380, 26, [2.6, 1.55, 0.3]], [300, 9, [2.2, 1.4, 0.35]]]) P.line(oval(640, 480, rx * ring, rx * 0.36 * ring, 48).concat([[640 + rx * ring, 480]]), Array(49).fill(w), col);
    if (ring > 0.5) for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832 + t * 2, b = a + 0.13; P.line([[640 + 340 * ring * Math.cos(a), 480 + 122 * ring * Math.sin(a)], [640 + 340 * ring * Math.cos(b), 480 + 122 * ring * Math.sin(b)]], [8, 8], [2.6, 2.4, 1.8]); }
    P.fill(oval(640, 486, 130, 30), { col: "#02040a", a1: 0.6 * rise(0, DOWN, t), soft: 14, wob: 0 });
    H.cup(P, { x: 640, y, s: 1.3, t, bare: t > DOWN + 0.18 });
    leaves(P, t, 6, 90, 1.3);
  }, cam);
  return { ...LOOK, bloom: 0.55 };
}
export function shot9(F, t) {
  const T = t + AT[8];
  if (T < T0) return set(F, t);
  const look = homeward(F, T, {
    t0: T0, pup: [PUP[0], PUP[1] + 8], tint: TINT, light: LIGHT, glow: [0.85, 0.5, 0.08], spark: "#ffd468",
    draw: (D, o) => H.portrait(D, { t: o.t, a: [70, 560], b: [1240, 270] }),
    extra: (G, _, cam) => { const fall = Math.max(0, T - T0 - 0.55); if (fall < 0.8) G.cels((P) => spray(P, 0.9, { amber: 1 - rise(0, 0.5, fall), fall }), cam); },
  });
  return { ...look, sat: 1 };
}

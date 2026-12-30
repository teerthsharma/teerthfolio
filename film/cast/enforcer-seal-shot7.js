// 7, one huge place, the biggest hit: the shot, the false world swells and bursts into drops of light, and the rain stops for a second.
import { city, LOOK, rain, RED, street } from "./enforcer-seal-kit.js";
import { hung, screen } from "./enforcer-seal-enemy.js";
import { gun, oval, verdict } from "./enforcer-seal.js";
import { hash } from "./seal-head.js";
import { burst, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const HIT = 0.5, POP = 0.82, AT = [606, 300];
export const HITS = [[HIT, 44, 0.2], [POP, 22]];
export const STRIKES = [{ t: HIT, x: AT[0], y: AT[1], k: 1.6, col: "#d8fffa", ink: "#04121a", flat: 2, cut: 0.4 }];

function drops(P, t, near) {
  const u = outCubic(ramp(POP, POP + 0.42, t)), drift = Math.max(0, t - POP - 0.42);
  for (let i = near ? 170 : 0; i < (near ? 210 : 170); i++) {
    const a = hash(i) * 6.2832, r = 60 + 360 * Math.sqrt(hash(i + 1)), go = (near ? 560 : 300) * (0.3 + hash(i + 2));
    const x = AT[0] + Math.cos(a) * (r * 0.9 + go * u) * (1 + 0.05 * drift), y = AT[1] + Math.sin(a) * (r * 0.55 + go * u * 0.7) * (1 + 0.05 * drift);
    const R = (near ? 9 + 16 * hash(i + 3) : 2.5 + 8 * hash(i + 3) ** 2), col = i % 7 === 0 ? [2.4, 1.3, 0.5] : [0.55, 1.5, 1.45];
    P.fill(oval(x, y, R * 2.4), { col, add: 1, soft: R * 2, a1: 0.07, wob: 0 });
    P.fill([[x, y - R * 1.5, 1], [x + R, y + R * 0.3], [x, y + R], [x - R, y + R * 0.3]], { col, a1: 0.95, wob: 0 });
    P.fill(oval(x - R * 0.3, y, R * 0.28), { col: [3, 3, 3], wob: 0 });
  }
}

export function shot7(F, t) {
  const swell = 1 + 0.07 * smooth(HIT, HIT + 0.08, t) + 0.33 * inCubic(ramp(HIT + 0.1, POP, t)), burstAt = t >= POP, drift = smooth(POP, 2, t);
  const cam = { x: mix(640, 620, drift), y: mix(360, 330, drift), zoom: 1.0 + 0.05 * smooth(0, HIT, t) + 0.1 * drift, roll: -0.04 + 0.05 * drift };
  city(F, t, { cam: { zoom: 1.02 + 0.5 * (cam.zoom - 1) }, rain: burstAt ? 0 : 1 });
  F.cels((P) => street(P, t, burstAt ? 1 - smooth(POP, 1.5, t) : 1), cam);
  if (!burstAt) F.cels((P) => P.with((x, y) => { const [a, b] = hung(x, y); return [AT[0] + (a - AT[0]) * swell, AT[1] + (b - AT[1]) * swell, swell]; }, () => {
    screen(P, t, { toys: [[440, 1], [864, -1]], red: 1, split: 1, tear: 1 });
    verdict(P, { x: 652, y: 326, rx: 430, ry: 268, word: "VIOLATION", h: 46, w: 12, t, col: RED, ink: "#ffd0ca" });
  }), cam);
  if (burstAt) F.cels((P) => { drops(P, t, false); burst(P, t - POP, AT[0], AT[1], 40, 1200, "#d8fffa", 41); }, cam);
  const kick = t < HIT ? 0 : Math.exp(-(t - HIT) * 7);
  F.cels((P) => {
    const x = 210 - 90 * kick, y = 700 + 60 * kick;
    gun(P, x, y, { t, s: 1.05, ang: 0.82 - 0.2 * kick, big: false });
    const mx = x + 1.05 * 206 * Math.sin(0.82), my = y - 1.05 * 206 * Math.cos(0.82), charge = ramp(0, HIT, t);
    if (t < HIT) P.fill(oval(mx, my, 14 + 50 * charge), { col: [0.8, 2.4, 2.2], add: 1, soft: 40 * charge + 4, wob: 0 });
    else if (t < HIT + 0.3) { const w = 1 - ramp(HIT + 0.08, HIT + 0.3, t); P.line([[mx, my], AT], [20 * w, 130 * w], [0.5, 1.8, 1.7], { add: 0.6, soft: 24, wob: 0 }); P.line([[mx, my], AT], [8 * w, 56 * w], [2.6, 2.8, 2.8], { wob: 0 }); }
  });
  F.cels((P) => rain(P, t, 110, burstAt ? 0.95 : 0.45, { hold: burstAt ? POP : undefined }), cam);
  if (burstAt) F.cels((P) => drops(P, t, true), { x: mix(640, 600, drift), y: 360, zoom: 1 + 0.25 * drift });
  return { ...LOOK, bloom: burstAt ? 0.6 : 0.5, knee: 0.95, flash: burstAt ? 0.45 * Math.exp(-(t - POP) * 10) : 0, flashC: [0.85, 1, 0.98] };
}

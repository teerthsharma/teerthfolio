// The clamp breaks and it roars. Both flippers go into the field, tear it into a blade of light and drive it up: the eyes go out from the
// wound like a city's lamps, and two pillars of light stand on the horizon like a gate.
import { bust, flipper } from "./unit-seal.js";
import { angel } from "./unit-seal-enemy.js";
import { embers, field, LOOK, oval, portrait, sea } from "./unit-seal-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const BREAK = 0.22, ROAR = 0.5, TEAR = 0.76, BLADE = 1.0;
const rays = (P, x, y, t, col, n = 40) => { for (let i = 0; i < n; i++) { const a = ((i + hash(i + Math.floor(t * 12))) / n) * 6.2832, r = 320 + 260 * hash(i + 5); P.line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + 1100 * Math.cos(a), y + 1100 * Math.sin(a)]], [0, 5 + 9 * hash(i + 2)], col, { wob: 0 }); } };

export function shot9(F, t) {
  if (t < ROAR) {
    const broken = 0.06 * smooth(0.06, BREAK, t) + 0.94 * outCubic(ramp(BREAK, BREAK + 0.16, t));
    sea(F, t, { hz: 560, rain: 1, glow: 0.6, cam: { x: 640, y: 420, zoom: 1.5 } });
    portrait(F, t, { lid: 0.7, glow: 1 + 0.5 * smooth(0, BREAK, t), yaw: 0.1, broken: t < BREAK ? 0 : broken }, { paw: false, cam: { x: 648, y: 300, zoom: 2.05 }, push: 0.06 * ramp(0, ROAR, t) });
    F.cels((P) => { if (t >= BREAK) { burst(P, t - BREAK, 640, 470, 26, 760, "#7a48d0", 3); burst(P, t - BREAK, 640, 470, 14, 900, "#f4eedc", 40); } });
    return { ...LOOK, flash: t < BREAK ? 0 : 0.5 * Math.exp(-(t - BREAK) * 18) };
  }
  if (t < TEAR) {
    const a = t - ROAR, k = outBack(ramp(0, 0.14, a));
    sea(F, t, { hz: 640, ring: 0, glow: 1 });
    F.cels((P) => rays(P, 640, 420, t, [0.5, 0.9, 0.2]));
    F.cels((P) => bust(P, { t, lid: 1, glow: 1.6, broken: 1, roar: mix(0.3, 1, k), yaw: 0.05, pitch: -0.14 }), { x: 645, y: 262, zoom: mix(1.15, 1.45, k) + 0.12 * a });
    return { ...LOOK, bloom: 0.6, zoomBlur: 0.1 * Math.exp(-a * 9) + 0.015 };
  }
  if (t < BLADE) {
    const a = t - TEAR, go = inCubic(ramp(0, 0.1, a)), pull = outCubic(ramp(0.1, 0.24, a));
    sea(F, t, { hz: 600, glow: 0.8 });
    field(F, t, { at: [640, 340], r: 1600, k: 0.75 });
    F.cels((P) => {
      if (pull > 0) P.fill([[640, -40, 1], [640 + 130 * pull, 360], [640, 760, 1], [640 - 130 * pull, 360]], { col: [3, 2.4, 1.2], add: 1, soft: 14, wob: 2 });
      for (const m of [-1, 1]) flipper(P, 640 + m * mix(mix(720, 70, go), 330, pull), 640 - 30 * go, 1.55, -m * mix(0.9, 0.2, go) - m * 0.5 * pull);
    });
    return { ...LOOK, bloom: 0.7, zoomBlur: 0.05 * (1 - pull) };
  }
  const a = t - BLADE, rise = outCubic(ramp(0, 0.16, a)), far = smooth(0.34, 0.6, a), wave = 80 + 1150 * smooth(0.12, 1.45, a);
  angel(F, BLADE + 0.3, { open: 1, wave: a < 0.08 ? 0 : wave, cam: { x: 690, y: mix(420, 360, smooth(0, 0.9, a)), zoom: mix(1.18, 1, smooth(0, 0.9, a)) } });
  F.cels((P) => {
    const top = mix(760, -90, rise), w = mix(70, 20, smooth(0.1, 0.9, a)), fade = 1 - smooth(0.55, 1.1, a);
    if (fade > 0) {
      const blade = [[700, top, 1], [700 + w * fade, top + 190], [690 + w * 0.5 * fade, 820], [640 - w * 0.5 * fade, 820], [700 - w * fade, top + 190]];
      P.fill(blade, { col: [1.3, 0.55, 0.08], add: 1, soft: 46, a1: 0.8 * fade, wob: 0 });
      P.fill(blade, { col: [3, 2.7, 2], a1: fade, soft: 3, wob: 1.4 });
      P.fill(oval(700, 462, 190 * (1 - smooth(0.1, 0.5, a)) + 40, 26), { col: [2.2, 1.4, 0.5], add: 1, soft: 30, a1: fade, wob: 0 });
    }
    if (far > 0) for (const x of [486, 806]) {
      const h = mix(596, -90, outCubic(far)), q = [[x - 17, 598, 1], [x - 9, h, 1], [x + 9, h, 1], [x + 17, 598, 1]];
      P.fill(q, { col: [0.7, 0.75, 1.1], add: 1, soft: 36, wob: 0 });
      P.fill(q, { col: [2.6, 2.7, 3], soft: 2, wob: 0.5 });
      P.fill(oval(x, 598, 90, 9), { col: [1.4, 1.4, 1.8], add: 1, soft: 12, wob: 0 });
    }
    burst(P, a, 700, 470, 34, 1100, [2.6, 1.6, 0.4], 11); burst(P, a, 700, 470, 24, 800, "#06030c", 29);
    embers(P, a, [700, 470], 40);
  });
  return { ...LOOK, bloom: mix(0.9, 0.55, smooth(0, 0.6, a)), flash: 0.8 * Math.exp(-a * 12), flashC: [1, 0.96, 0.86], zoomBlur: 0.08 * Math.exp(-a * 7) };
}

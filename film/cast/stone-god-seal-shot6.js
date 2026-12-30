// 6. The wave falls; his back is to us and fills the near ground. One flipper. The whole wave is stone, drops and all, and is held.
// Light: the sun in the curl, then gold in the seams of the stone. Moves: the fall, the lift, the front of stone; then nothing.
import { wave } from "./stone-god-seal-enemy.js";
import { LOOK, sky, back, oval } from "./stone-god-seal-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp } from "../fx.js";

const HIT = 0.68;
export function shot6(F, t) {
  const fall = inCubic(ramp(0, HIT, t)), stone = ramp(HIT, HIT + 0.14, t), still = Math.min(t, HIT);
  sky(F, t < HIT ? t : HIT, { sun: [640, 330], storm: 0.7 - 0.5 * stone });
  const cam = { x: 700, y: 320, zoom: 0.98 + 0.03 * outCubic(ramp(HIT, 1.5, t)), roll: -0.04 };
  F.cels((P) => { P.with((x, y) => [x + (720 - y) * 0.3 * fall - 60, 720 + (y - 720) * (1.02 - 0.06 * fall)], () => wave(P, { t: still * 1.4, stone: stone * 1.15 })); }, cam);
  F.cels((P) => {
    for (let i = 0; i < 90; i++) {
      const x = 420 + 920 * hash(i + 3) + 90 * still * hash(i), y = 60 + 520 * hash(i + 4) ** 1.4 + 130 * still * still, r = 3 + 13 * hash(i + 5) ** 3;
      P.fill([[x - r, y, 1], [x - r * 0.2, y - r * 1.2, 1], [x + r, y - r * 0.1, 1], [x + r * 0.2, y + r, 1]], { col: stone > 0.5 ? "#9a825c" : "#e8fbfa", col2: stone > 0.5 ? "#43362c" : "#77c0c8", grad: [x + r, y - r, x - r, y + r], hard: 0.8, ink: "#06121c", inkW: 1.8, wob: 0 });
    }
    if (t > HIT) {
      for (let i = 0; i < 7; i++) {
        const x = 90 + 130 * i, k = outCubic(ramp(HIT + 0.02 * i, HIT + 0.34 + 0.02 * i, t));
        const q = [0, 1, 2, 3, 4, 5].map((j) => [x + (110 * (hash(i * 7 + j) - 0.5) + 44 * j) * k, 660 - (66 * j + 30 * hash(i + j * 3)) * k, 1]);
        P.line(q, [2, 9, 7, 5, 3, 0], [2.3, 1.3, 0.25], { a1: k, wob: 0 });
        P.line([q[2], [q[2][0] - 60 * k, q[2][1] - 34 * k, 1], [q[2][0] - 74 * k, q[2][1] - 84 * k, 1]], [6, 3, 0], [2.3, 1.3, 0.25], { a1: k, wob: 0 });
      }
      const r = 1300 * outCubic(ramp(HIT, HIT + 0.5, t)); if (r > 10 && r < 1290) P.line(oval(830, 300, r, r * 0.8, 48).concat([[830 + r, 300]]), Array(49).fill(14 * (1 - r / 1300)), [2.6, 2, 0.9]);
      burst(P, t - HIT, 830, 300, 20, 800, "#ffe7a0", 12);
    }
  }, cam);
  F.cels((P) => { back(P, { x: 360, y: 738, s: 1.04, t: still, lift: outBack(ramp(0.42, HIT, t)), wind: 0.5 * (1 - stone) * fall }); });
  return { ...LOOK, bloom: 0.45, flash: 0.55 * Math.max(0, 1 - Math.abs(t - HIT - 0.02) * 16), flashC: [1, 0.92, 0.7], zoomBlur: 0.05 * fall * (1 - stone) };
}

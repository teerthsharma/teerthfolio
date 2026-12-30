// 6. The wave falls; his back is to us and fills the near ground. One flipper. The whole wave is stone, drops and all, and is held.
// Light: the sun in the curl, then gold in the seams of the hollow. Moves: the fall, the lift, the front of stone; then nothing.
import { wave, twoTone } from "./stone-god-seal-enemy.js";
import { LOOK, sky, back, oval } from "./stone-god-seal-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp } from "../fx.js";

const HIT = 0.68;
export function shot6(F, t) {
  // water, then one frame of two flat tones, then the finished stone: no veil over the picture
  const fall = inCubic(ramp(0, HIT, t)), stone = t < HIT ? 0 : 1, still = Math.min(t, HIT), flat = t >= HIT && t < HIT + 1 / 24, cut = (P) => (flat ? twoTone(P) : P);
  sky(F, t < HIT ? t : HIT, { sun: [640, 330], storm: 0.7 - 0.5 * stone });
  const cam = { x: 700, y: 320, zoom: 0.98 + 0.03 * outCubic(ramp(HIT, 1.5, t)), roll: -0.04 };
  F.cels((P) => { P.with((x, y) => [x + (720 - y) * 0.3 * fall - 204, 720 + (y - 720) * (1.02 - 0.06 * fall)], () => wave(cut(P), { t: still * 1.4, stone: stone * 1.15, eyeAt: [104, -88], face: true })); }, cam);
  F.cels((S) => {
    const P = cut(S);
    for (let i = 0; i < 90; i++) {
      const big = i % 7 === 0, x = 420 + 920 * hash(i + 3) + 90 * still * hash(i), y = 60 + 520 * hash(i + 4) ** 1.4 + 130 * still * still, r = big ? 15 + 16 * hash(i + 5) : 3 + 13 * hash(i + 5) ** 3, rock = stone > 0.5;
      if (x > 560 && x < 940 && y > 220 && y < 420) continue; // none in front of the face
      P.fill(rock ? [[x - r, y, 1], [x - r * 0.2, y - r * 1.2, 1], [x + r, y - r * 0.1, 1], [x + r * 0.2, y + r, 1]] : [[x - r * 1.5, y - r * 1.1, 1], [x + r * 0.1, y - r * 0.6], [x + r * 0.8, y + r * 0.2], [x + r * 0.3, y + r * 0.8], [x - r * 0.4, y + r * 0.3]], { col: rock ? "#94774e" : "#e8fbfa", col2: rock ? "#2e2119" : "#77c0c8", grad: [x + r, y - r, x - r, y + r], hard: 0.8, ink: rock ? "#140c06" : "#06121c", inkW: big ? 3.4 : 1.8, wob: 0, ...(rock && { rim: "#ffd27a", rimW: big ? 6 : 3, rimDir: [0.55, -0.83] }) });
      if (rock && big) P.line([[x - r * 0.8, y + 2], [x, y - r * 0.2], [x + r * 0.3, y + r * 0.7]], [0, 3.4, 0], [2.3, 1.35, 0.28], { wob: 0 });
    }
    if (t > HIT && !flat) {
      const r = 1300 * outCubic(ramp(HIT, HIT + 0.5, t)); if (r > 500 && r < 1290) P.line(oval(830, 300, r, r * 0.8, 48).concat([[830 + r, 300]]), Array(49).fill(14 * (1 - r / 1300)), [2.6, 2, 0.9]);
      burst(P, t - HIT, 830, 300, 20, 800, "#ffe7a0", 12);
    }
  }, cam);
  F.cels((P) => { back(P, { x: 262, y: 718, s: 0.86, t: still, lift: outBack(ramp(0.42, HIT, t)), wind: 0.5 * (1 - stone) * fall }); });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.05 * fall * (1 - stone) };
}

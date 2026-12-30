// 10: light ahead. Roots of green and violet and stars below, the ship falling to them; then (0.36) up through the second world's black glass.
import { burst, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { ship } from "./voyage.js";
import { LOOK, roots, soap, star, updraft } from "./voyage-kit.js";

export const CUT = 0.34;
export function shot10(F, t) {
  const d = twos(t);
  if (t < CUT) {
    const k = inCubic(ramp(0, CUT, t)), x = mix(470, 640, k), y = mix(150, 330, k), s = mix(0.46, 0.14, k);
    roots(F, t, -500, mix(0.8, 1.7, k), { zoom: 1 + 0.25 * k });
    F.cels((P) => ship(P, { x, y, s, ang: 0.95, t: d }));
    soap(F, t, x + 70 * s, y - 60 * s, 470 * s, 380 * s);
    F.cels((P) => updraft(P, t * 1.5, { n: 26, k: 0.7, seed: 51, drop: false, col: "#b8ffe0" }));
    return { ...LOOK, bloom: 0.6, zoomBlur: 0.05 + 0.1 * k };
  }
  const a = t - CUT, up = outCubic(ramp(0, 0.34, a)), y = mix(690, 366, up), S = 470;
  const cam = { x: 640, y: 372 - 14 * up, zoom: 1.02 + 0.06 * up, roll: -0.04 };
  roots(F, t, S, 1.2, cam);
  F.cels((P) => {
    ship(P, { x: 620, y, s: 0.62, ang: -0.34 + 0.3 * up, t: d });
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) / 4, h = (1 - 0.7 * u * u) * 120 * Math.sin(Math.PI * ramp(0, 0.36, a)) * (0.6 + 0.4 * ((i * 0.618) % 1)) + 20, x = 620 + u * 300, tx = 620 + u * 420;
      P.fill([[x - 56, S + 10], [(x + tx) / 2 - 24, S - h * 0.45], [tx - 24, S - h * 0.9], [tx, S - h], [tx + 22, S - h * 0.86], [(x + tx) / 2 + 20, S - h * 0.3], [x + 56, S + 10]], { col: "#dffcff", col2: "#2f9ab8", grad: [0, S - h, 0, S], ink: "#0c3050", inkW: 5 });
      P.fill(oval(tx + u * 34, S - h - 30 - 20 * ((i * 0.382) % 1), 13, 16, 14), { col: "#f4ffff", ink: "#0c3050", inkW: 4 });
    }
    P.fill(oval(620, S + 8, 360 * up + 60, 24), { col: [0.5, 1.2, 1.4], add: 1, soft: 22, wob: 0 });
  }, cam);
  if (a < 0.07) soap(F, t, 640, y - 100, 320, 250, { cam });
  else soap(F, t, 640, 280, 330, 258, { close: 0, ring: a - 0.07, cam });
  if (a >= 0.07) F.cels((P) => { burst(P, a - 0.07, 640, 280, 22, 1000, "#bff6ff", 8); for (let i = 0; i < 14; i++) { const u = (i / 14) * 6.2832; star(P, 640 + Math.cos(u) * (320 + 420 * a), 280 + Math.sin(u) * (240 + 300 * a), 16 * (1 - a * 2)); } }, cam);
  return { ...LOOK, bloom: 0.6, zoomBlur: 0.1 * Math.exp(-a * 12), flash: 0.4 * (1 - smooth(CUT, CUT + 0.1, t)), flashC: [0.8, 1, 0.95] };
}

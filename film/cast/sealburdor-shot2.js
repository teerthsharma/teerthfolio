// Shot 2, 1.8 s. A, ONE HUGE PLACE: the round library on its rock in the sea, its windows silver. B, the same from inside: shelves up into
// the dark, a glass on every shelf. Light: the moon outside, candle gold inside. Moves: the sea, the tilt up, the candles rising.
import * as K from "./sealburdor-kit.js";
import { oval } from "./sealburdor.js";
import { motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// the tower on its rock, its foot at (640, 560): shot 6 draws it too, small
export function tower(P, t, { lit = 1 } = {}) {
  P.fill([[500, 560], [508, 250], [516, 120], [560, 74], [640, 20], [720, 74], [764, 120], [772, 250], [780, 560]], { col: "#2b3566", col2: "#0b0f26", grad: [520, 200, 760, 300], hard: 0.6, ink: INK, inkW: 4, tex: 0.3 });
  P.fill([[496, 132, 1], [640, 4, 1], [784, 132, 1], [640, 100]], { col: "#3a2a5c", col2: "#120c26", grad: [560, 60, 720, 110], hard: 0.6, ink: INK, inkW: 4 });
  for (const y of [132, 240, 348, 456]) { P.line([[502, y + 4], [640, y + 20], [778, y + 4]], 9, "#4a5690"); P.line([[502, y], [640, y + 16], [778, y]], 3, "#9fb4f0"); }
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) {
    const x = 536 + i * 52, y = 178 + r * 108 + 9 * Math.sin(1.57 * (1 - Math.abs(i - 2) / 2)), w = 15 - 3 * Math.abs(i - 2), on = lit * (0.75 + 0.25 * Math.sin(t * 3 + r * 2 + i));
    P.fill(oval(x, y, 40), { col: [0.1 * on, 0.18 * on, 0.4 * on], add: 1, soft: 36, wob: 0 });
    P.fill([[x - w, y + 26, 1], [x - w, y - 8], [x, y - 24], [x + w, y - 8], [x + w, y + 26, 1]], { col: [0.8 * on + 0.05, 1.1 * on + 0.08, 1.7 * on + 0.16], ink: INK, inkW: 3 });
    P.line([[x, y - 14], [x + 4, y], [x - 4, y + 12], [x, y + 22]], [0, 3, 0], [2.2, 2.5, 3], { wob: 0 });
  }
  P.fill([[300, 640, 1], [372, 566], [440, 584, 1], [500, 520], [560, 556], [640, 540], [724, 560], [790, 516, 1], [852, 578], [920, 560, 1], [1000, 650, 1], [640, 700]], { col: "#1d2440", col2: "#070a18", grad: [500, 520, 620, 660], hard: 0.6, ink: INK, inkW: 5, jag: 16, tex: 0.5 });
  P.line([[372, 568], [440, 586], [500, 522], [560, 558], [640, 542], [724, 562], [790, 518], [852, 580], [920, 562]], [0, 4, 5, 4, 0], "#6d86c8");
}
const surf = (P, t) => { for (let i = 0; i < 16; i++) { const x = 320 + i * 44 + 20 * hash(i), y = 638 + 16 * Math.sin(t * 4 + i * 1.7); P.fill([[x - 40, y + 14], [x - 14, y - 8 - 24 * hash(i + 3) * Math.max(0, Math.sin(t * 4 + i))], [x + 8, y], [x + 46, y + 12], [x, y + 22]], { col: "#dcecff", col2: "#6f8fc8", grad: [x, y - 10, x, y + 20], wob: 3 }); } };

function outside(F, t) {
  const k = smooth(0, 1, t), cam = { x: 640, y: mix(430, 300, k), zoom: mix(1.14, 1.02, k) };
  K.sea(F, t, { h: 520, moon: [1000, 150], cam: { y: mix(400, 360, k), zoom: 1.03 } });
  F.cels((P) => { tower(P, t); surf(P, t); }, cam);
  motes(F, t, K.COLD, 24, cam);
  // one dark swell close to the lens
  F.cels((P) => P.fill([[-90, 760, 1], [-90, 640 + 14 * Math.sin(t * 3)], [230, 690], [520, 730], [700, 800, 1]], { col: "#040a20", ink: "#3a5ca0", inkW: 4, soft: 3 }));
  return { ...K.LOOK, flash: 0.3 * (1 - smooth(0, 0.12, t)) };
}
function inside(F, t) {
  const a = t - 0.95, k = outCubic(ramp(0, 0.85, a)), cam = { x: 640, y: mix(560, 250, k), zoom: 1.16, roll: mix(0.04, -0.015, k) };
  K.library(F, t, { ...cam, pool: [640, 660], warm: 0.9 });
  K.candles(F, t, [640, 100], cam, [[330, 520, 0.6], [930, 380, 0.5], [640, 150, 0.32], [760, -20, 0.24], [240, 230, 0.4], [1050, 600, 0.7]]);
  motes(F, t, K.GOLD, 40, cam);
  F.cels((P) => {
    K.shelf(P, 700 - 90 * k, -90, 420); K.shelf(P, 660 - 90 * k, 900, 1370);
    [[70, 1], [200, 1], [330, 0], [960, 1], [1090, 0], [1210, 1]].forEach(([x, live], i) => K.jar(P, x, (x < 640 ? 700 : 660) - 90 * k, 1.15 + 0.2 * hash(i), live, t, { i }));
  });
  return { ...K.LOOK, zoomBlur: 0.05 * Math.exp(-a * 9) };
}
export const shot2 = (F, t) => (t < 0.95 ? outside(F, t) : inside(F, t));

// The strongest in the city, worn by the seal (bust from parody-heads.js), the squad sent for him, their rounds, and the arrows on everything.
import { hash } from "../fx.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate } from "./rush-kit.js";
import { flip, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#dfe8ff", RED = [2.4, 0.16, 0.2];
export const body = HEROES.accelerator.body;
export const head = (P, o = {}) => P.with(turn(o), () => { HEROES.accelerator.head(P, { rim: RIM, ...o }); o.over?.(P); });

// an arrow from (x, y) along ang, L long, w thick
export function arrow(P, x, y, ang, L, w, col, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k) => [x + c * u - s * v, y + s * u + c * v, k], n = L - w * 3.2;
  P.fill([at(0, -w * 0.3, 1), at(n, -w * 0.5, 1), at(n, -w * 1.6, 1), at(L, 0, 1), at(n, w * 1.6, 1), at(n, w * 0.5, 1), at(0, w * 0.3, 1)], { col, wob: 0, ...o });
}
// a rifle round, nose at (x, y), flying along ang; k its size
export function round(P, x, y, ang, k, hot = 0) {
  const c = Math.cos(ang) * k, s = Math.sin(ang) * k, at = (u, v, q) => [x - c * u - s * v, y - s * u + c * v, ...(q ? [q] : [])];
  P.fill([at(0, 0, 1), at(22, -11), at(48, -15), at(92, -15, 1), at(92, 15, 1), at(48, 15), at(22, 11)], { col: "#ffdc8a", col2: "#a85c14", grad: [...at(50, -14), ...at(50, 14)], hard: 0.85, ink: INK, inkW: Math.max(1.6, 4 * k), wob: 0 });
  P.fill([at(66, -16, 1), at(72, -16, 1), at(72, 16, 1), at(66, 16, 1)], { col: "#7a3c10", wob: 0 }); P.line([at(16, -4), at(60, -8)], [0, 5 * k, 0], "#fffbe0", { wob: 0 }); if (hot) P.fill(oval(...at(96, 0), 30 * k, 18 * k), { col: [2.2, 0.8, 0.2], add: 1, soft: 16 * k, a1: hot, wob: 0 });
}
// one of the squad: helm, a lit visor, a rifle levelled at the camera
export function trooper(P, { t = 0, fire = 0, hue = [2.0, 0.7, 0.2] } = {}) {
  const f = (q, o = {}) => plate(P, q, { col: "#4a5272", col2: "#141828", rim: "#ffb07a", rimW: 8, ...o });
  f([[540, 400], [740, 400], [900, 450], [1040, 540], [1090, 800], [190, 800], [240, 540], [380, 450]]); for (const m of sides) f(m([[470, 420], [330, 440], [230, 520], [220, 640], [400, 610], [520, 500]]));
  f([[548, 440], [732, 440], [780, 800], [500, 800]], { col: "#363c56", col2: "#10131f" });
  f([[640, 30], [540, 44], [476, 110], [462, 220], [482, 320], [540, 390], [640, 414], [740, 390], [798, 320], [818, 220], [804, 110], [740, 44]], { z: 1 });
  P.fill([[640, 150], [540, 148], [494, 172], [500, 226], [552, 262], [640, 270], [728, 262], [780, 226], [786, 172], [740, 148]], { z: 2, col: hue, col2: [0.7, 0.1, 0.08], grad: [560, 150, 720, 264], hard: 0.4, ink: INK, inkW: 7, wob: 0 }); P.line([[524, 176], [600, 168], [690, 170]], [0, 8, 0], [2.6, 2.2, 1.6], { z: 2, wob: 0 });
  for (const m of sides) f(m([[560, 300], [530, 340], [560, 392], [610, 372], [604, 316]]), { z: 2, inkW: 4 }); P.line([[640, 32], [640, 146]], [5, 5], INK, { z: 2 });
  // the muzzle, straight on
  f([[560, 520], [720, 520], [740, 700], [540, 700]], { z: 4, col: "#2a2f44", col2: "#0a0c14" }); f(oval(640, 560, 62, 62), { z: 5, col: "#6a7294", col2: "#1a1e30" }); P.fill(oval(640, 560, 34, 34), { z: 5, col: "#04050a", ink: INK, inkW: 5 });
  if (fire) { const n = Math.floor(t * 24); P.fill(Array.from({ length: 18 }, (_, i) => { const a = i * 0.349 + n, r = (i % 2 ? 70 : 170 + 120 * hash(i + n)) * fire; return [640 + r * Math.cos(a), 560 + r * Math.sin(a), 1]; }), { z: 8, col: [2.6, 1.3, 0.3], wob: 0 }); P.fill(oval(640, 560, 60 * fire, 60 * fire), { z: 8, col: [2.8, 2.6, 2.0], wob: 0 }); }
}
// a street sign: white arrow on blue, turned by rot
export function sign(P, x, y, k, rot = 0) {
  P.fill([[x - 12 * k, y], [x + 12 * k, y], [x + 14 * k, y + 900], [x - 14 * k, y + 900]], { col: "#c8d0e4", col2: "#5a6484", grad: [x - 12 * k, y, x + 12 * k, y], hard: 0.8, ink: INK, inkW: 6 });
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k; P.with((a, b) => [x + a * c - b * s, y + a * s + b * c, k], () => {
    P.fill([[-300, -100], [300, -100], [300, 100], [-300, 100]].flatMap(([a, b]) => [[a, b, 1]]), { col: "#2a6cff", col2: "#0c2c9c", grad: [-240, -90, 200, 90], hard: 0.6, tex: 0.12, ink: INK, inkW: 9, rim: "#dfeaff", rimW: 10, rimDir: [-0.5, -0.8] });
    P.line([[-284, -84, 1], [284, -84, 1], [284, 84, 1], [-284, 84, 1], [-284, -84, 1]], [7, 7], "#ffffff", { wob: 0 }); arrow(P, -230, 0, 0, 460, 30, "#ffffff");
  });
}

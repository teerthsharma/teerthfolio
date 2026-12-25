// The yellow flash, worn by the seal (bust from parody-heads.js), his marked three-pointed knife, the giant fox and the man in the spiral mask.
import { hash } from "../fx.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate } from "./rush-kit.js";
import { flip, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#fff2b0", GOLD = [2.6, 2.0, 0.5];
export const body = HEROES.minato.body;
export const head = (P, o = {}) => P.with(turn(o), () => HEROES.minato.head(P, { rim: RIM, ...o }));

// a brush-written sign, size k, one of many by seed
export function sign(P, x, y, k, seed, col, rot = 0) {
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k, at = (a, b) => [x + a * c - b * s, y + a * s + b * c], w = k * 0.13, R = (i) => hash(seed * 13 + i) - 0.5;
  for (const l of [[[-0.42, -0.36 + 0.1 * R(1)], [0.42, -0.4]], [[0.04 + 0.3 * R(2), -0.5], [0.02 + 0.2 * R(3), 0.1], [-0.4, 0.5]], [[-0.36, 0.02 + 0.14 * R(4)], [0.36, -0.02]], [[0.1, 0.06], [0.24 + 0.1 * R(5), 0.3], [0.46, 0.46]], ...(R(6) > 0 ? [[[-0.3, 0.26], [0.3, 0.24]]] : [])]) P.line(l.map(([a, b]) => at(a, b)), [w, w * 1.2, w * 0.5], col, { wob: 0.5 });
}
// point at (x, y), pointing along ang, length L
export function kunai(P, x, y, ang, L, { lit = 0 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k) => [x - c * u * L - s * v * L, y - s * u * L + c * v * L, ...(k ? [k] : [])], ink = { ink: INK, inkW: Math.max(1.4, L * 0.016) };
  const steel = { col: "#dfe6f6", col2: "#5d6788", grad: [...at(0.2, -0.08), ...at(0.3, 0.08)], hard: 0.95, ...ink };
  for (const m of [-1, 1]) P.fill([at(0.18, 0.21 * m, 1), at(0.36, 0.17 * m), at(0.46, 0.05 * m), at(0.54, 0.04 * m), at(0.5, 0.14 * m), at(0.38, 0.25 * m)], steel);
  P.fill([at(0, 0, 1), at(0.3, -0.085, 1), at(0.52, -0.035), at(0.52, 0.035), at(0.3, 0.085, 1)], steel); P.line([at(0.03, 0), at(0.5, 0)], [0, L * 0.012], "#3a4260", { wob: 0 });
  P.fill([at(0.52, -0.05), at(0.88, -0.05), at(0.88, 0.05), at(0.52, 0.05)], { col: lit ? [2.4, 1.9, 0.6] : "#f2c94c", col2: lit ? undefined : "#a8701c", grad: [...at(0.7, -0.05), ...at(0.7, 0.05)], hard: 0.8, ...ink });
  for (let i = 0; i < 3; i++) sign(P, ...at(0.59 + 0.11 * i, 0), L * 0.075, i + 3, INK, ang + 1.571);
  P.line(Array.from({ length: 13 }, (_, i) => at(0.95 + 0.065 * Math.cos(i * 0.5236), 0.065 * Math.sin(i * 0.5236))), [L * 0.032, L * 0.032], INK, { wob: 0 }); P.line(Array.from({ length: 13 }, (_, i) => at(0.95 + 0.065 * Math.cos(i * 0.5236), 0.065 * Math.sin(i * 0.5236))), [L * 0.017, L * 0.017], "#aab4d0", { wob: 0 });
}

// ---- the fox: a head as big as a hill, nine tails behind ----------------------------------------------------------------------------------------------
export function tails(P, t, col = ["#e8622a", "#6e1c1c"]) {
  for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.3125, w = 0.14 * Math.sin(t * 1.6 + i * 1.3), p = (u, k) => { const r = 700 * u, b = a * (0.55 + 0.6 * u) + w * u * u + 0.34 * Math.sin(u * 3 + i) * u; return [640 + r * Math.sin(b) + k * Math.cos(b), 560 - r * Math.cos(b) + k * Math.sin(b)]; }; P.fill([p(0, -36), p(0.3, -52), p(0.65, -66), p(0.9, -40), [...p(1.08, 0), 1], p(0.9, 40), p(0.65, 66), p(0.3, 52), p(0, 36)], { z: -40 + Math.abs(i - 4), col: col[0], col2: col[1], grad: [...p(1, 0), ...p(0.2, 0)], hard: 0.6, jag: 22, tex: 0.3, ink: INK, inkW: 5, rim: "#ffd09a", rimW: 8, rimDir: [0.5, -0.8] }); }
}
export function fox(P, { t = 0, open = 0 } = {}) {
  const C = ["#f0762e", "#a4301c", "#4c1014"], jaw = 120 * open, f = (q, o = {}) => plate(P, q, { col: C[0], col2: C[1], rim: "#ffd09a", rimW: 8, jag: 18, tex: 0.3, inkW: 6, ...o });
  f([[640, 330], [470, 360], [330, 450], [200, 640], [160, 900], [1120, 900], [1080, 640], [950, 450], [810, 360]], { z: -3, col: C[1], col2: C[2] });
  for (const m of sides) { f(m([[560, 150], [470, 110], [380, -30], [330, -150, 1], [316, 0], [350, 130], [420, 230], [500, 250]]), { z: -1 }); P.fill(m([[500, 150], [420, 60], [350, -90, 1], [356, 40], [400, 150], [470, 210]]), { z: 0, col: "#3a0c14", ink: INK, inkW: 4 }); }
  P.with((x, y) => [x, y + jaw], () => { f([[640, 380], [548, 372], [520, 420], [560, 500], [610, 540], [640, 546], [670, 540], [720, 500], [760, 420], [732, 372]], { z: 0, col: C[1], col2: C[2] }); if (open) for (const m of sides) for (let i = 0; i < 4; i++) P.fill(m([[552 + 22 * i, 424 + 14 * i, 1], [572 + 22 * i, 432 + 14 * i, 1], [560 + 22 * i, 384 + 16 * i, 1]]), { z: 1, col: "#fff3dc", ink: INK, inkW: 3 }); });
  if (open) P.fill([[540, 380], [740, 380], [716, 430 + jaw], [640, 470 + jaw], [564, 430 + jaw]], { z: -0.5, col: "#2a0408" });
  f([[640, 110], [540, 120], [440, 190], [400, 280], [430, 350], [520, 392], [580, 420], [640, 428], [700, 420], [760, 392], [850, 350], [880, 280], [840, 190], [740, 120]], { z: 1 });
  for (const m of sides) {
    f(m([[450, 200], [380, 236], [330 + 8 * Math.sin(t * 5), 300, 1], [392, 300], [336 + 8 * Math.sin(t * 5 + 1), 384, 1], [420, 360], [384 + 8 * Math.sin(t * 5 + 2), 462, 1], [470, 410], [560, 410], [520, 260]]), { z: 0.5 });
    P.fill(m([[606, 292], [520, 252], [450, 190, 1], [440, 250], [490, 300], [560, 316]]), { z: 2, col: "#1c060c", ink: INK, inkW: 3 });
    P.fill(m([[590, 290, 1], [530, 260], [474, 236, 1], [492, 274], [540, 294]]), { z: 3, col: [1.9, 0.16, 0.08], wob: 0 }); P.fill(m([[536, 260], [542, 276], [536, 294], [528, 276]]), { z: 3, col: "#12020a", wob: 0 });
    P.line(m([[600, 330], [560, 344], [510, 340]]), [0, 6, 0], C[2], { z: 3 }); P.line(m([[610, 150], [590, 200], [604, 250]]), [0, 8, 0], C[2], { z: 3 });
    for (let i = 0; i < 4; i++) P.fill(m([[566 + 20 * i, 404 + 5 * i, 1], [586 + 20 * i, 410 + 5 * i, 1], [574 + 20 * i, 446 + 4 * i + (i === 0 ? 22 : 0), 1]]), { z: 2, col: "#fff3dc", ink: INK, inkW: 3 });
  }
  P.fill([[600, 366], [640, 356], [680, 366], [664, 396], [640, 404], [616, 396]], { z: 4, col: "#2a0a10", col2: "#0c0206", grad: [610, 360, 660, 400], ink: INK, inkW: 4 });
}
// ---- the man nothing holds: an orange mask that turns in on one eye --------------------------------------------------------------------------------------------
export function foe(P, { t = 0, crack = 0, eye = 1 } = {}) {
  const K = ["#3a3454", "#100c1e"], f = (q, o = {}) => plate(P, q, { col: K[0], col2: K[1], rim: "#ff9a5a", rimW: 8, ...o });
  f([[540, 392], [740, 392], [880, 450], [1010, 520], [1080, 640], [1100, 800], [180, 800], [200, 640], [270, 520], [400, 450]]);
  for (const m of sides) for (const l of [[[430, 480], [400, 600], [420, 780]], [[320, 520], [280, 640], [290, 780]]]) P.line(m(l), [0, 6, 0], INK);
  f([[640, -10], [540, 10], [470, 90], [452, 210], [470, 330], [520, 420], [640, 470], [760, 420], [810, 330], [828, 210], [810, 90], [740, 10]], { z: 1 });
  // black hair standing out of the hood
  for (let i = 0; i < 9; i++) { const a = -1.2 + i * 0.3, w = 10 * Math.sin(t * 5 + i); P.fill([[640 + 150 * Math.sin(a - 0.12), 150 - 140 * Math.cos(a - 0.12)], [640 + (240 + 50 * hash(i)) * Math.sin(a) + w, 150 - (230 + 50 * hash(i)) * Math.cos(a), 1], [640 + 150 * Math.sin(a + 0.14), 150 - 140 * Math.cos(a + 0.14)]], { z: 0, col: "#2a2440", col2: "#08060f", grad: [640, -80, 640, 60], ink: INK, inkW: 4 }); }
  const E = [706, 206], M = [[640, 44], [560, 58], [506, 120], [494, 210], [512, 310], [562, 384], [640, 414], [718, 384], [768, 310], [786, 210], [774, 120], [720, 58]];
  P.fill(M, { z: 2, col: "#ff9436", col2: "#b84a10", grad: [560, 60, 740, 360], hard: 0.75, jag: 6, tex: 0.12, ink: INK, inkW: 6, rim: "#ffe0a8", rimW: 9, rimDir: [-0.7, -0.6] });
  for (let i = 0; i < 9; i++) { const a0 = i * 0.698; P.line(Array.from({ length: 12 }, (_, k) => { const r = 26 + 27 * k, a = a0 + 0.13 * k; return [E[0] + r * Math.cos(a), E[1] + r * Math.sin(a)]; }), [3, 6, 7, 8], "#5e1e0a", { z: 3, clip: M, wob: 0 }); }
  P.fill(oval(...E, 27, 25), { z: 4, col: "#0c0410", ink: INK, inkW: 5, wob: 0 });
  if (eye) { P.fill(oval(...E, 15, 14), { z: 4, col: [1.9, 0.1, 0.1], wob: 0 }); P.fill(oval(...E, 4, 4, 10), { z: 4, col: "#0c0208", wob: 0 }); for (let k = 0; k < 3; k++) P.fill(oval(E[0] + 9 * Math.cos(t * 2 + k * 2.094), E[1] + 9 * Math.sin(t * 2 + k * 2.094), 3, 3, 8), { z: 4, col: "#0c0208", wob: 0 }); }
  for (let i = 0; i < 12; i++) if (crack > i / 12) { const a = 0.4 + i * 0.524, l = 110 + 130 * hash(i + 2), q = [[590, 250]]; for (let k = 1; k < 6; k++) q.push([590 + (l * k / 5) * Math.cos(a) + 22 * (hash(i * 7 + k) - 0.5), 250 + (l * k / 5) * Math.sin(a) + 22 * (hash(i * 9 + k) - 0.5)]); P.line(q, [8, 7, 5, 3, 0], "#1c0608", { z: 5, clip: M, wob: 0 }); }
}
// the field of knives. k(i): how lit the i-th is
export const FIELD = Array.from({ length: 45 }, (_, i) => { const r = Math.floor(i / 9), d = (r + 1) / 5; return [1280 * ((i % 9) + 0.5 + 0.6 * (hash(i) - 0.5) + 0.3 * (r % 2)) / 9, 400 + 320 * d ** 1.4, 60 + 210 * d ** 1.4, 1.571 + 0.5 * (hash(i + 40) - 0.5)]; });
export const field = (P, lit) => FIELD.forEach(([x, y, L, a], i) => { P.fill(oval(x, y, L * 0.22, L * 0.05, 10), { col: "#07091c", a1: 0.7, wob: 0 }); kunai(P, x, y, a, L, { lit: lit(i) }); });

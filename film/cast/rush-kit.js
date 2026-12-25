// The rush: a stand's fists from in front, a handful thrown at the camera, the heat behind them, and the cries drawn in the air.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import { INK } from "./instinct-seal.js";

export const STAND = {
  gold: { au: ["#ffe25a", "#d98a16", "#7a3a10"], hide: ["#c98a3a", "#6e3a1c"] },
  dawn: { au: ["#fffaea", "#ecca96", "#8a5238"], hide: ["#b06ad8", "#4a1c78"] },
};
export const plate = (P, q, o = {}) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); P.fill(q, { col: STAND.gold.au[0], col2: STAND.gold.au[1], grad: [Math.min(...xs), Math.min(...ys), mix(Math.min(...xs), Math.max(...xs), 0.7), Math.max(...ys)], hard: 0.85, jag: 6, ink: INK, inkW: 5, rim: "#fff6c4", rimW: 6, rimDir: [-0.7, -0.7], ...o }); };
// one of its fists from in front, knuckles at (x, y), size k. from [x, y, k]: the shoulder its arm runs back to; without one, a short forearm
export function punch(P, x, y, k, rot = 0, from, { au: AU, hide: HIDE } = STAND.gold) {
  if (from) {
    const [X, Y, K] = from, l = Math.hypot(x - X, y - Y) || 1, nx = -(y - Y) / l, ny = (x - X) / l;
    P.fill([[X + nx * 60 * K, Y + ny * 60 * K, 1], [x + nx * 78 * k, y + ny * 78 * k, 1], [x - nx * 78 * k, y - ny * 78 * k, 1], [X - nx * 60 * K, Y - ny * 60 * K, 1]], { col: HIDE[0], col2: HIDE[1], grad: [x + nx * 70 * k, y + ny * 70 * k, x - nx * 50 * k, y - ny * 50 * k], hard: 0.8, ink: INK, inkW: 5 * k });
    P.line([[X + nx * 30 * K, Y + ny * 30 * K], [x + nx * 44 * k, y + ny * 44 * k]], [0, 9 * k], "#ffdf9a", { a1: 0.8 });
  }
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k;
  P.with((px, py) => [x + px * c - py * s, y + px * s + py * c, k], () => {
    if (!from) P.fill([[-60, 40], [60, 40], [96, 900], [-96, 900]], { col: HIDE[0], col2: HIDE[1], grad: [-60, 60, 60, 140], hard: 0.8, ink: INK, inkW: 6 });
    if (!from) plate(P, [[-74, 76], [74, 76], [84, 128], [-84, 128]], { col: AU[0], col2: AU[1] });
    P.fill([[-80, -44], [-50, -66], [50, -66], [80, -44], [84, 30], [60, 66], [-60, 66], [-84, 30]], { col: AU[0], col2: AU[1], grad: [-60, -60, 40, 60], hard: 0.8, ink: INK, inkW: 7, rim: "#fff6c4", rimW: 8, rimDir: [-0.5, -0.9] });
    for (let i = 0; i < 4; i++) plate(P, [[-78 + 39 * i, -56], [-60 + 39 * i, -70], [-42 + 39 * i, -56], [-42 + 39 * i, 6], [-60 + 39 * i, 16], [-78 + 39 * i, 6]], { col: AU[0], col2: AU[1] });
    P.fill([[-70, 22], [10, 14], [44, 26], [34, 52], [-60, 60]], { col: AU[0], col2: AU[1], grad: [-60, 20, -20, 60], hard: 0.8, ink: INK, inkW: 5 });
  });
}


// ---- drawn sound: go, mu, da, as heavy strokes in a unit box ------------------------------------------------------------------------------------------------
const DOTS = [[[1.02, -0.2], [1.12, 0.02]], [[1.24, -0.28], [1.34, -0.06]]];
const SIGN = { go: [[[0.05, 0.02], [0.95, 0.06]], [[0.9, 0], [0.86, 0.98]], [[0, 0.92], [0.96, 0.98]], ...DOTS], mu: [[[0.46, 0], [0.12, 0.86], [0.86, 0.76]], [[0.62, 0.48], [0.98, 1]]], da: [[[0.4, 0], [0.04, 0.56]], [[0.34, 0.18], [0.9, 0.2], [0.24, 1.04]], [[0.32, 0.46], [0.7, 0.72]], ...DOTS] };
export function sound(P, s, x, y, k, { rot = 0, fill = "#b48cff", edge = INK, w = 0.17 } = {}) {
  const c = Math.cos(rot) * k, n = Math.sin(rot) * k, at = ([a, b]) => [x + (a - 0.5) * c - (b - 0.5) * n, y + (a - 0.5) * n + (b - 0.5) * c, 1];
  for (const [col, g] of [[edge, 0.11], [fill, 0]]) for (const l of SIGN[s]) P.line(l.map(at), [k * (w * 0.8 + g), k * (w * 1.15 + g), k * (w * 0.7 + g)], col, { wob: 2 });
}
// the cry of the rush, mu da mu da, down a slanted column that runs as t runs. n signs of size k, first at (x, y)
export function cry(P, t, x, y, k, n, { lean = -0.14, fill = "#ffe84a", edge = INK, run = 5 } = {}) {
  const u = (t * run) % 2, j = Math.floor(t * 24);
  for (let i = -2; i < n; i++) { const v = i + u, d = v * k * 1.12; sound(P, i & 1 ? "da" : "mu", x + d * Math.sin(-lean) + 7 * (hash(j + i * 3) - 0.5), y + d * Math.cos(lean) + 7 * (hash(j + i * 5) - 0.5), k, { rot: lean, fill, edge, w: 0.2 }); }
}
export function menace(P, t, list, o) { const n = Math.floor(t * 12); list.forEach(([x, y, k, r], i) => sound(P, "go", x + 5 * (hash(n + i) - 0.5), y + 5 * (hash(n + i + 40) - 0.5), k * (1 + 0.04 * hash(n + i + 9)), { rot: r, ...o })); }


// ---- a handful at a time --------------------------------------------------------------------------------------------------------------------
export const PAST = [[[0.8, 0.5, 0.42], [0.85, 0.55, 0.45]], [[0.6, 0.28, 0.3], [0.65, 0.32, 0.34]]]; // the last handful and the one before it, darker
export const CRY = { gold: { fill: "#ffe84a" }, white: { fill: "#ffffff", edge: "#5a0c8a" }, red: { fill: "#ff3a24", edge: "#fff3c0" } };
export function heat(F, t, top, low, streak) {
  const n = Math.floor(t * 24);
  F.cels((P) => { P.fill(SHEET, { col: top, col2: low, grad: [640, 40, 640, 700], wob: 0 }); rays(P, 640, 340, 84, 230, streak, n * 13, 0.03); rays(P, 640, 340, 40, 360, "#fff3c0", n * 7, 0.012); });
}
// a handful thrown at the camera out of two shoulders: the last two handfuls hang darker behind the new one
export function volley(F, t, many, o = {}) {
  const n = Math.floor(t * 12);
  for (const back of [2, 1, 0]) F.cels((P) => {
    const D = back ? lowkey(P, ...PAST[back - 1]) : P, list = [];
    for (let i = 0; i < many; i++) { const h = (n - back) * 31 + i * 7, s = i & 1 ? 1 : -1, r = mix(o.r0 ?? 250, 560, hash(h)), a = mix(-0.95, 0.95, hash(h + 1)); list.push([640 + s * r * Math.cos(a), 340 + r * 0.62 * Math.sin(a), mix(0.55, 1.6, hash(h + 2) ** 2) * (1 - 0.14 * back), s]); }
    for (const [x, y, k, s] of list.sort((p, q) => p[2] - q[2])) punch(D, x, y, k, s * 0.16, [640 + s * (o.sx ?? 330), o.sy ?? 470, 0.5], o.stand);
  });
}

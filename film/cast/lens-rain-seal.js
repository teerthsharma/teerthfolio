// The slime that became a lord, worn by the seal (bust from parody-heads.js): his first shape, the storm dragon in its cage, his water lenses, his
// hand and his wings.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { finger, oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate } from "./rush-kit.js";
import { flip, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#c8f4ff", AQUA = [0.6, 1.9, 2.6];
export const body = HEROES.rimuru.body;
export const head = (P, o = {}) => P.with(turn(o), () => HEROES.rimuru.head(P, { rim: RIM, ...o }));

// his first shape: a drop that sits. (x, y) the foot, k size, sq squash
export function slime(P, x, y, k, sq = 0) {
  const w = 1 + sq, h = 1 - sq, at = (a, b) => [x + a * k * w, y + b * k * h];
  P.fill(oval(x, y + 4 * k, 104 * k * w, 18 * k), { col: "#0a2a5a", soft: 10 * k, a1: 0.4, wob: 0 });
  P.fill([at(0, -150), at(-46, -142), at(-92, -96), at(-112, -34), at(-88, 2), at(0, 8), at(88, 2), at(112, -34), at(92, -96), at(46, -142)], { col: "#a8ecff", col2: "#2a92e8", grad: [...at(-40, -130), ...at(50, 0)], hard: 0.5, ink: INK, inkW: Math.max(2, 5 * k), rim: "#ffffff", rimW: 9 * k, rimDir: [-0.5, -0.8] });
  P.fill([at(-60, -112), at(-34, -128), at(-22, -112), at(-52, -88)], { col: "#ffffff", a1: 0.9, wob: 0 });
  for (const s of [-1, 1]) { P.line([at(s * 62, -64), at(s * 42, -56), at(s * 22, -62)], [4 * k, 7 * k, 4 * k], INK, { wob: 0 }); P.line([at(s * 30, -26), at(s * 62, -30)], [2 * k, 0], INK, { wob: 0 }); P.line([at(s * 30, -20), at(s * 60, -14)], [2 * k, 0], INK, { wob: 0 }); }
  P.fill([at(-11, -44), at(0, -48), at(11, -44), at(0, -34)], { col: INK, wob: 0 }); P.line([at(-16, -26), at(-7, -20), at(0, -28), at(7, -20), at(16, -26)], [2.4 * k, 3.4 * k, 3 * k, 3.4 * k, 2.4 * k], INK, { wob: 0 });
}
// ---- the storm dragon, from in front --------------------------------------------------------------------------------------------------------------------------
export function dragon(P, { t = 0, open = 0 } = {}) {
  const C = ["#5a4a8e", "#1c1240", "#0c0620"], G = ["#ffd95a", "#a86414"], J = 110 * open, f = (q, o = {}) => plate(P, q, { col: C[0], col2: C[1], rim: "#b48cff", rimW: 9, jag: 12, tex: 0.25, inkW: 6, ...o }), g = (q, o = {}) => f(q, { col: G[0], col2: G[1], rim: "#fff6c4", ...o });
  f([[640, 300], [500, 360], [400, 480], [330, 660], [300, 900], [980, 900], [950, 660], [880, 480], [780, 360]], { z: -4, col: C[1], col2: C[2] }); for (let i = 0; i < 5; i++) g([[560 - 20 * i, 500 + 76 * i], [640, 530 + 76 * i], [720 + 20 * i, 500 + 76 * i], [700 + 16 * i, 556 + 76 * i], [640, 584 + 76 * i], [580 - 16 * i, 556 + 76 * i]], { z: -3 });
  for (const m of sides) {
    g(m([[548, 120], [470, 60], [390, -60], [300, -200, 1], [330, -30], [390, 90], [480, 190]]), { z: -1 }); g(m([[470, 210], [380, 190], [250, 110, 1], [330, 240], [430, 290]]), { z: -2 });
    for (let i = 0; i < 4; i++) f(m([[450 - 10 * i, 250 + 40 * i], [310 - 14 * i, 250 + 62 * i, 1], [460, 310 + 36 * i]]), { z: -2, inkW: 5 });
  }
  P.with((x, y) => [x, y + J], () => { f([[640, 400], [560, 392], [530, 440], [566, 520], [640, 560], [714, 520], [750, 440], [720, 392]], { z: 0, col: C[1], col2: C[2] }); if (open) for (const m of sides) for (let i = 0; i < 4; i++) P.fill(m([[550 + 22 * i, 444 + 16 * i, 1], [570 + 22 * i, 452 + 16 * i, 1], [560 + 22 * i, 398 + 18 * i, 1]]), { z: 1, col: "#fffaf0", ink: INK, inkW: 3 }); });
  if (open) P.fill([[552, 396], [728, 396], [704, 450 + J], [640, 490 + J], [576, 450 + J]], { z: -0.5, col: "#3a0838" });
  f([[640, 90], [556, 104], [484, 170], [462, 250], [500, 320], [540, 400], [590, 440], [640, 450], [690, 440], [740, 400], [780, 320], [818, 250], [796, 170], [724, 104]], { z: 1 }); g([[640, 60, 1], [616, 130], [622, 220], [640, 250, 1], [658, 220], [664, 130]], { z: 3 });
  for (const m of sides) {
    P.fill(m([[612, 292], [560, 280], [496, 232, 1], [488, 268], [530, 310], [580, 318]]), { z: 2, col: "#080414", ink: INK, inkW: 3 }); P.fill(m([[602, 294, 1], [556, 276], [506, 246, 1], [526, 290], [566, 306]]), { z: 3, col: [2.2, 1.5, 0.2], wob: 0 }); P.fill(m([[552, 268], [558, 286], [552, 304], [545, 286]]), { z: 3, col: "#12020a", wob: 0 });
    P.fill(m([[604, 392], [588, 380], [578, 392], [592, 404]]), { z: 3, col: "#080414" }); P.line(m([[600, 340], [560, 356], [520, 340]]), [0, 7, 0], C[2], { z: 3 }); P.line(m([[600, 130], [560, 180], [566, 240]]), [0, 7, 0], C[2], { z: 3 });
    for (let i = 0; i < 4; i++) P.fill(m([[554 + 21 * i, 412 + 11 * i, 1], [576 + 21 * i, 420 + 10 * i, 1], [564 + 21 * i, 468 + 6 * i + (i ? 0 : 26), 1]]), { z: 2, col: "#fffaf0", ink: INK, inkW: 3 });
  }
  if (t) for (let i = 0; i < 4; i++) { const n = Math.floor(t * 12) + i * 7, x = 300 + 680 * hash(n), y = 60 + 300 * hash(n + 1); P.line([0, 1, 2, 3].map((k) => [x + (k - 1.5) * 90 * (hash(n + 3) - 0.5) * 2 + 40 * (hash(n + k * 3) - 0.5), y + k * 60, 1]), [6, 5, 0], [1.4, 1.0, 2.8], { z: 6, wob: 0 }); }
}
// ---- one of his lenses: a ball of water with the field upside down in it ------------------------------------------------------------------------------------------
export function lens(P, x, y, r, lit = 0) {
  if (r < 7) { P.fill(oval(x, y, r, r, 8), { col: lit ? [1.8, 2.4, 2.8] : "#d8f6ff", wob: 0 }); return; }
  const c = oval(x, y, r, r, 20); P.fill(c, { col: "#2a8cf0", col2: "#c8f2ff", grad: [x, y - r, x, y + r], hard: 0.25, ink: "#0a3a7a", inkW: Math.max(1.6, r * 0.07), wob: 0 });
  P.fill([[x - r * 0.9, y - r * 0.4], [x - r * 0.3, y - r * 0.16], [x + r * 0.3, y - r * 0.2], [x + r * 0.9, y - r * 0.4], [x + r * 0.6, y - r * 0.78], [x, y - r * 0.96], [x - r * 0.6, y - r * 0.78]], { clip: c, col: "#5ad06a", col2: "#1a7a4a", grad: [x, y - r, x, y - r * 0.2], wob: 0 });
  P.fill(oval(x - r * 0.38, y - r * 0.42, r * 0.2, r * 0.13, 10), { col: "#ffffff", wob: 0 }); P.line([[x + r * 0.3, y + r * 0.72], [x + r * 0.62, y + r * 0.46], [x + r * 0.78, y + r * 0.06]], [0, r * 0.12, 0], "#ffffff", { wob: 0 }); if (lit) P.fill(oval(x, y + r * 0.3, r * 0.4, r * 0.4, 12), { col: [2.6, 2.6, 2.4], add: 1, soft: r * 0.3, a1: lit, wob: 0 });
}
// the hand that points: a fist, one finger up. the tip is at (0, 0)
export function point(P, x, y, k) {
  P.with((a, b) => [x + a * k, y + b * k, k], () => { const o = { col: "#e0dce8", col2: "#7f8098", grad: [-70, 120, 90, 260], rim: "#c8f4ff", rimW: 10, rimDir: [-0.5, -0.8] };
    P.fill([[-84, 300], [96, 300], [180, 820], [-160, 820]], { col: "#343a5a", col2: "#0f1020", grad: [-90, 340, 120, 480], hard: 0.7, ink: INK, inkW: 8 }); P.fill([[-100, 290], [110, 290], [116, 344], [-106, 344]], { col: "#ffffff", col2: "#aab4d2", grad: [-90, 290, 110, 344], hard: 0.8, ink: INK, inkW: 6 });
    P.fill([[-82, 170], [-40, 132], [60, 132], [98, 176], [92, 270], [60, 310], [-50, 310], [-86, 260]], { ...o, hard: 0.7, jag: 8, tex: 0.15, ink: INK, inkW: 7 }); finger(P, [[-46, 210], [-40, 120], [-8, 26]], [33, 30, 22], o);
    for (let i = 0; i < 3; i++) finger(P, [[14 + 34 * i, 150 + 8 * i], [24 + 34 * i, 180 + 8 * i], [16 + 32 * i, 226 + 4 * i]], [21, 22, 18], { ...o, inkW: 5 }); finger(P, [[-70, 250], [-14, 234], [44, 240]], [24, 22, 18], { ...o, inkW: 5 }); });
}
// a lord's wings, folded out behind him. k 0 to 1
export function wings(P, k, t = 0) {
  for (const m of sides) { const w = 24 * Math.sin(t * 2.4), T = [[250, 40 + w], [70, 130 + w], [-60, 300 + w], [-40, 500 + w], [130, 620]].map(([x, y]) => [mix(600, x, k), mix(430, y, k)]), R = [560, 430], q = [[610, 400]]; T.forEach(([x, y], i) => { const p = T[i - 1]; if (p) q.push([mix((x + p[0]) / 2, R[0], 0.3), mix((y + p[1]) / 2, R[1], 0.3)]); q.push([x, y, 1]); }); q.push([600, 600]);
    P.fill(m(q), { col: "#3a2468", col2: "#08040f", grad: m([[250, 60]])[0].concat(m([[560, 520]])[0]), hard: 0.6, tex: 0.2, ink: INK, inkW: 7, rim: "#9ad8ff", rimW: 9, rimDir: [0, -1] }); for (const p of T) P.line(m([R, [mix(R[0], p[0], 0.5), mix(R[1], p[1], 0.5) - 26], p]), [20, 13, 3], INK), P.line(m([R, [mix(R[0], p[0], 0.5), mix(R[1], p[1], 0.5) - 30], p]), [8, 5, 0], "#7a5ac8"); }
}

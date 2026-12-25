// The student with the black notebook, worn by the seal (bust from parody-heads.js), the grinning thing that follows him, his hand and his page.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { finger, oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate } from "./rush-kit.js";
import { flip, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#ff8a6a", BLOOD = "#e01424";
export const body = HEROES.light.body;
export const head = (P, o = {}) => P.with(turn(o), () => { HEROES.light.head(P, { rim: RIM, ...o }); o.over?.(P); });

// the black book itself, closed. centre (x, y), size k, turned by rot, w how open it faces us
export function book(P, x, y, k, rot = 0, w = 1) {
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k; P.with((a, b) => { const X = (a - 640) * w, Y = b - 360; return [x + X * c - Y * s, y + X * s + Y * c, k]; }, () => {
    P.fill([[552, 246, 1], [736, 246, 1], [736, 482, 1], [552, 482, 1]], { col: "#f2ecdc", ink: INK, inkW: 5 });
    P.fill([[540, 236, 1], [728, 236, 1], [728, 474, 1], [540, 474, 1]], { col: "#34303c", col2: "#0a090e", grad: [560, 240, 720, 470], hard: 0.7, tex: 0.15, ink: INK, inkW: 6, rim: "#ffb0a0", rimW: 7, rimDir: [-0.6, -0.8] });
    const G = { D: [[[0, 0], [0, 1]], [[0, 0], [0.6, 0.16], [0.62, 0.8], [0, 1]]], E: [[[0, 0], [0, 1]], [[0, 0], [0.6, 0]], [[0, 0.5], [0.5, 0.5]], [[0, 1], [0.62, 1]]], A: [[[0, 1], [0.34, 0], [0.68, 1]], [[0.14, 0.62], [0.54, 0.62]]], T: [[[0, 0], [0.7, 0]], [[0.35, 0], [0.35, 1]]], H: [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.5], [0.6, 0.5]]], N: [[[0, 1], [0, 0], [0.6, 1], [0.6, 0]]], O: [[[0.32, 0], [0, 0.5], [0.32, 1], [0.64, 0.5], [0.32, 0]]] };
    for (const [w0, X, Y] of [["DEATH", 556, 300], ["NOTE", 570, 360]]) [...w0].forEach((ch, i) => G[ch].forEach((q) => P.line(q.map(([a, b]) => [X + (i * 0.92 + a) * 34, Y + b * 42]), [4.6, 4.6], "#f6f0e6", { wob: 0.8 })));
  });
}
// ---- the thing with wings: a long grey face split by a grin -----------------------------------------------------------------------------------------------
export function reaper(P, { t = 0, bite = 0 } = {}) {
  const S = ["#c4cce0", "#6c7598"], K = ["#3a3450", "#0c0a14"], f = (q, o = {}) => plate(P, q, { col: K[0], col2: K[1], rim: "#ff7a6a", rimW: 8, ...o });
  // shoulders of black feathers
  for (let r = 0; r < 3; r++) for (const m of sides) for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(560, 200, u) - 14 * r, y = 420 + 110 * u * u + 66 * r, l = 110 + 60 * hash(i + r * 9); f(m([[x + 26, y - 20], [x - 26, y - 10], [x - 52 - 40 * u, y + l, 1], [x + 14, y + l * 0.6]]), { inkW: 4, rimW: r ? 0 : 6 }); }
  f([[560, 380], [720, 380], [860, 460], [900, 800], [380, 800], [420, 460]], { z: -2 });
  for (let i = 0; i < 15; i++) { const a = -1.5 + i * 0.214, w = 8 * Math.sin(t * 4 + i), b = [640 + 118 * Math.sin(a), 130 - 104 * Math.cos(a)], l = 120 + 70 * hash(i + 2); f([[b[0] - 34 * Math.cos(a), b[1] - 34 * Math.sin(a)], [b[0] + l * Math.sin(a * 1.1) + w, b[1] - l * Math.cos(a * 0.9), 1], [b[0] + 34 * Math.cos(a), b[1] + 34 * Math.sin(a)]], { z: 0, inkW: 4, rimW: 5 }); }
  P.fill([[640, 10], [560, 26], [506, 90], [492, 180], [506, 270], [540, 350], [596, 420], [640, 436], [684, 420], [740, 350], [774, 270], [788, 180], [774, 90], [720, 26]], { z: 1, col: S[0], col2: S[1], grad: [570, 60, 740, 360], hard: 0.65, jag: 14, tex: 0.25, ink: INK, inkW: 6, rim: "#ff9a8a", rimW: 9, rimDir: [0.8, -0.3] });
  for (const m of sides) {
    P.fill(m([[606, 176], [586, 132], [546, 118], [510, 140], [502, 184], [524, 222], [566, 228], [598, 208]]), { z: 2, col: "#2c2540", ink: INK, inkW: 4 });
    P.fill(m(oval(553, 174, 36, 34)), { z: 3, col: "#ffe95a", col2: "#e0a01c", grad: [540, 150, 570, 206], hard: 0.8, ink: INK, inkW: 4, wob: 0 }); P.fill(m(oval(558, 176, 12, 12)), { z: 3, col: [1.8, 0.14, 0.1], wob: 0 }); P.fill(m(oval(558, 176, 5, 5, 10)), { z: 3, col: "#160408", wob: 0 });
    P.line(m([[504, 260], [480, 300], [486, 350]]), [4, 4, 4], "#8a8aa0", { z: 0 }); P.fill(m(oval(486, 362, 11, 14)), { z: 0, col: "#e8e4f0", ink: INK, inkW: 3 });
    P.line(m([[600, 90], [570, 84], [544, 96]]), [0, 5, 0], "#4a5478", { z: 2 }); P.line(m([[626, 238], [618, 256], [630, 262]]), [0, 5, 0], INK, { z: 2 });
  }
  const d = 26 * bite, M = [[504, 262, 1], [560, 300], [640, 312], [720, 300], [776, 262, 1], [748, 332 + d], [700, 372 + d], [640, 386 + d], [580, 372 + d], [532, 332 + d]];
  P.fill(M, { z: 4, col: "#2a0610", col2: "#0c0206", grad: [640, 380, 640, 290], ink: INK, inkW: 6 });
  for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, x = mix(514, 766, u), e = (2 * u - 1) ** 2, y = 312 - 46 * e; P.fill([[x - 9, y - 8, 1], [x + 9, y - 8, 1], [x, y + 30 - 14 * e, 1]], { z: 5, clip: M, col: "#fff8e8", ink: INK, inkW: 2.4 }); const Y = 386 + d - 78 * e; P.fill([[x - 1, Y + 8, 1], [x + 17, Y + 8, 1], [x + 8, Y - 26 + 14 * e, 1]], { z: 5, clip: M, col: "#e6dcd4", ink: INK, inkW: 2.4 }); }
}
export function apple(P, x, y, r, bitten = 0) { P.fill([[x, y - r * 0.72], [x - r * 0.5, y - r * 0.96], [x - r, y - r * 0.4], [x - r * 0.86, y + r * 0.5], [x - r * 0.3, y + r], [x, y + r * 0.88], [x + r * 0.3, y + r], [x + r * 0.86, y + r * 0.5], [x + r, y - r * 0.4], [x + r * 0.5, y - r * 0.96]], { z: 20, col: "#ff2a2a", col2: "#7a0614", grad: [x - r * 0.5, y - r * 0.6, x + r * 0.6, y + r * 0.7], hard: 0.6, ink: INK, inkW: 5 }); P.line([[x - r * 0.6, y - r * 0.4], [x - r * 0.7, y], [x - r * 0.56, y + r * 0.3]], [0, r * 0.16, 0], "#fff0ea", { z: 21 }); P.line([[x, y - r * 0.7], [x + r * 0.14, y - r * 1.3]], [r * 0.1, r * 0.08], "#4a2414", { z: 21 }); if (bitten) P.fill([[x + r * 1.1, y - r * 0.6], [x + r * 0.6, y - r * 0.5], [x + r * 0.42, y - r * 0.16], [x + r * 0.5, y + r * 0.24], [x + r * 1.1, y + r * 0.4]], { z: 21, col: "#fff2c4", col2: "#e8c070", grad: [x + r * 0.4, y - r * 0.5, x + r, y + r * 0.4], ink: INK, inkW: 5 }); }

// ---- his hand: a white cuff, a tan sleeve, four fingers round a pen. the nib is at (0, 0) ------------------------------------------------------------------------
export function pen(P, x, y, k, rot = 0) {
  const c = Math.cos(rot) * k, s = Math.sin(rot) * k; P.with((a, b) => [x + a * c - b * s, y + a * s + b * c, k], () => {
    P.fill([[250, -40], [330, -190], [760, 60], [660, 320]], { col: "#cf9a62", col2: "#7a4826", grad: [360, -120, 460, 140], hard: 0.7, tex: 0.15, ink: INK, inkW: 7, rim: "#ffcf9a", rimW: 10, rimDir: [0.4, -0.9] });
    P.fill([[214, -46], [286, -196], [346, -160], [272, -6]], { col: "#ffffff", col2: "#b4b0c8", grad: [240, -150, 310, -40], hard: 0.8, ink: INK, inkW: 6 });
    P.fill([[0, 0, 1], [22, -30], [250, -300], [272, -282], [42, -14]], { col: "#2c2a38", col2: "#0a0a10", grad: [100, -140, 130, -110], hard: 0.8, ink: INK, inkW: 4 }); P.fill([[0, 0, 1], [22, -30], [42, -14]], { col: "#ffe08a", ink: INK, inkW: 3 }); P.line([[60, -62], [240, -274]], [0, 5, 0], "#c8c4e0", { wob: 0 });
    const o = { col: "#d8ccc4", col2: "#84787c", grad: [90, -130, 220, 0], inkW: 5 };
    P.fill([[120, -60], [150, -140], [226, -178], [290, -130], [286, -20], [220, 14], [150, 0]], { ...o, hard: 0.7, jag: 8, tex: 0.15, ink: INK });
    finger(P, [[236, -150], [170, -170], [112, -128], [82, -92]], [27, 25, 21, 16], o); finger(P, [[250, -40], [180, -20], [120, -34], [78, -58]], [30, 27, 22, 16], o); finger(P, [[260, -10], [196, 16], [140, 10], [104, -12]], [27, 25, 21, 16], o); finger(P, [[270, 10], [222, 40], [172, 38], [140, 22]], [25, 23, 19, 15], o);
  });
}
// a line of his handwriting from (x, y), w long, u of it written; seed picks the hand. returns the pen's point
export function script(P, x, y, w, u, seed, { h = 30, col = "#1a1420", lw = 5 } = {}) {
  const q = [], n = Math.floor(w / (h * 0.26)), N = Math.max(1, Math.floor(n * u)); for (let i = 0; i <= N; i++) { const a = i / n, gap = hash(Math.floor(i / 7) + seed) > 0.8 ? 0.15 : 1; q.push([x + w * a + h * 0.18 * Math.sin(i * 1.9), y + gap * h * (hash(i + seed) - 0.5) * (i % 2 ? 1 : -0.7) * (hash(i * 3 + seed) > 0.8 ? 1.7 : 1)]); }
  if (N > 1) P.line(q, [lw, lw], col, { wob: 0 }); return q[q.length - 1];
}
const NUM = { I: [0], II: [-0.5, 0.5], III: [-1, 0, 1], IV: [-1.1] };
export function numeral(P, s, x, y, k, col) { const L = (q) => P.line(q, [k * 0.18, k * 0.18], col, { wob: 0.6 }); for (const d of NUM[s]) { L([[x + d * k * 0.34, y - k / 2], [x + d * k * 0.34, y + k / 2]]); } if (s === "IV") L([[x - k * 0.08, y - k / 2], [x + k * 0.2, y + k / 2, 1], [x + k * 0.48, y - k / 2]]); L([[x - k * 0.6, y - k * 0.56], [x + k * 0.6, y - k * 0.56]]); L([[x - k * 0.6, y + k * 0.56], [x + k * 0.6, y + k * 0.56]]); }

// The symbol of peace, worn by the seal (bust from parody-heads.js), the masked man under the city, and the people who watch.
import { hash } from "../fx.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate } from "./rush-kit.js";
import { flip, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#fff0a8";
export const GLOVE = { au: ["#4a86ff", "#1a3aa8", "#0a1650"], hide: ["#f0382e", "#961420"] }, CLAW = { au: ["#9a6a7c", "#3c1c34", "#1c0a1a"], hide: ["#5a3450", "#1e0c20"] };
export const body = HEROES.allmight.body;
export const head = (P, o = {}) => P.with(turn(o), () => HEROES.allmight.head(P, { rim: RIM, ...o }));

// ---- the masked man: a black skull of a helm, breathing pipes, a dark suit ----------------------------------------------------------------------------
const M = ["#4c4860", "#15121f"];
export function foe(P, { crack = 0, t = 0 } = {}) {
  const dark = (q, o = {}) => plate(P, q, { col: M[0], col2: M[1], rim: "#ff8a7a", rimW: 7, ...o });
  dark([[540, 400], [740, 400], [880, 440], [1030, 500], [1100, 600], [1120, 780], [160, 780], [180, 600], [250, 500], [400, 440]], { col: "#2c2a3a", col2: "#0c0a14", rimW: 12 });
  P.fill([[560, 420], [640, 520, 1], [720, 420], [740, 780], [540, 780]], { col: "#e8e6f0", col2: "#8a86a0", grad: [560, 440, 700, 700], hard: 0.8, ink: INK, inkW: 5 }); P.fill([[622, 512, 1], [658, 512, 1], [664, 780, 1], [616, 780, 1]], { col: "#7a1420", ink: INK, inkW: 4 });
  for (const m of sides) dark(m([[556, 400, 1], [470, 430], [420, 480], [560, 700, 1], [600, 600]]));
  for (const m of sides) for (const [q, w] of [[[[560, 330], [470, 380], [440, 470], [380, 560], [330, 700]], 26], [[[580, 370], [520, 430], [510, 520], [470, 640], [460, 780]], 20]]) { P.line(m(q), [w + 9, w + 9], INK, { z: 1 }); P.line(m(q), [w, w], "#6a6680", { z: 1 }); P.line(m(q).map(([x, y]) => [x - 5, y - 4]), [w * 0.3, w * 0.3], "#b8b4d0", { z: 1 }); }
  dark([[640, 10], [566, 20], [512, 74], [492, 160], [500, 260], [534, 350], [590, 404], [640, 414], [690, 404], [746, 350], [780, 260], [788, 160], [768, 74], [714, 20]], { z: 2 });
  // the face plate: slits, a grille over the mouth, a seam up the brow
  P.fill([[640, 120], [566, 126], [528, 170], [532, 260], [566, 340], [610, 380], [640, 384], [670, 380], [714, 340], [748, 260], [752, 170], [714, 126]], { z: 3, col: "#2a2636", col2: "#08060e", grad: [560, 140, 720, 340], hard: 0.8, ink: INK, inkW: 5, rim: "#8a86a8", rimW: 6, rimDir: [-0.6, -0.8] });
  for (const m of sides) { P.fill(m([[546, 196, 1], [590, 200], [624, 222, 1], [592, 226], [556, 218]]), { z: 3, col: [1.6, 0.16, 0.12], wob: 0 }); for (let i = 0; i < 3; i++) P.line(m([[540, 246 + 24 * i], [566, 252 + 24 * i], [592, 250 + 24 * i]]), [0, 5, 2], "#8a86a8", { z: 3 }); }
  for (let i = -3; i <= 3; i++) P.line([[640 + i * 13, 284], [640 + i * 12, 352]], [7, 6], "#8a86a8", { z: 3 }); P.line([[640, 20], [640, 118]], [4, 4], INK, { z: 3 });
  for (let i = 0; i < 11; i++) if (crack > i / 11) { const a = -0.5 + i * 0.571, l = 120 + 90 * hash(i), q = [[640, 220]]; for (let k = 1; k < 5; k++) q.push([640 + (l * k / 4) * Math.cos(a) + 16 * (hash(i * 7 + k) - 0.5), 220 + (l * k / 4) * Math.sin(a) + 16 * (hash(i * 9 + k) - 0.5)]); P.line(q, [9, 6, 4, 0], [2.4, 2.0, 1.2], { z: 4, wob: 0 }); }
  if (t) for (let i = 0; i < 12; i++) { const v = (t * 0.8 + hash(i)) % 1, s = i % 2 ? 1 : -1; P.fill(oval(640 + s * (110 + 90 * v), 330 - 200 * v, 16 + 40 * v, 14 + 34 * v, 12), { col: "#c0b8d8", soft: 26, a1: 0.3 * (1 - v), wob: 0 }); }
}
// ---- the people: heads and raised hands along the bottom edge ------------------------------------------------------------------------------------------------
export function crowd(P, t, { col = ["#2a2450", "#0a0818"], rim = "#ffe08a", up = 1 } = {}) {
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 + 2 * (2 - r); i++) { const s = r * 40 + i, n = 9 + 2 * (2 - r), x = (1280 * (i + 0.5 + 0.4 * (hash(s) - 0.5))) / n, k = 0.6 + 0.35 * r, y = 520 + 90 * r - 14 * Math.abs(Math.sin(t * 6 + s)) * up, R = 44 * k, o = { col: col[0], col2: col[1], grad: [x, y - R, x, y + R * 2], rim, rimW: 5, rimDir: [0, -1], ink: INK, inkW: 3 };
    if (hash(s + 3) > 0.35) { const e = hash(s + 5) > 0.5 ? 1 : -1, X = x + e * R * (1.5 + 0.5 * hash(s + 9)), S = x + e * R * 1.3, H = y - up * R * (2.2 + hash(s + 7)) - 10; P.fill([[S - R * 0.5, y + R * 2.4], [X - R * 0.27, H + R * 0.6], [X + R * 0.27, H + R * 0.6], [S + R * 0.5, y + R * 2.4]], o); if (hash(s + 13) > 0.4) for (let j = 0; j < 5; j++) { const a = (j - 2) * 0.3 + e * 0.1, l = j === (e > 0 ? 0 : 4) ? 0.75 : 1.15; P.line([[X, H + R * 0.1], [X + R * l * Math.sin(a), H - R * l * Math.cos(a)]], [R * 0.3, R * 0.2], col[0], { wob: 0 }); } P.fill([[X - R * 0.4, H + R * 0.7], [X - R * 0.46, H], [X - R * 0.2, H - R * 0.4], [X + R * 0.2, H - R * 0.4], [X + R * 0.46, H], [X + R * 0.4, H + R * 0.7]], o); }
    P.fill([[x - R * 2, y + R * 3.4], [x - R * 1.6, y + R * 1.5], [x - R * 0.5, y + R * 1.05], [x + R * 0.5, y + R * 1.05], [x + R * 1.6, y + R * 1.5], [x + R * 2, y + R * 3.4]], o); P.fill(oval(x, y, R * 0.86, R, 16), o); }
}
// ---- drawn letters: heavy strokes in a unit box ---------------------------------------------------------------------------------------------------------------------
const G = { L: [[[0.1, 0], [0.1, 1]], [[0.1, 1], [0.86, 1]]], S: [[[0.92, 0.12], [0.5, 0], [0.1, 0.2], [0.5, 0.5], [0.9, 0.78], [0.5, 1], [0.06, 0.86]]], M: [[[0, 1], [0.08, 0]], [[0.08, 0], [0.5, 0.66]], [[0.5, 0.66], [0.92, 0]], [[0.92, 0], [1, 1]]], A: [[[0, 1], [0.5, 0]], [[0.5, 0], [1, 1]], [[0.22, 0.66], [0.78, 0.66]]], H: [[[0.06, 0], [0.06, 1]], [[0.94, 0], [0.94, 1]], [[0.06, 0.5], [0.94, 0.5]]], I: [[[0.5, 0], [0.5, 1]]], E: [[[0.1, 0], [0.1, 1]], [[0.1, 0], [0.9, 0]], [[0.1, 0.5], [0.76, 0.5]], [[0.1, 1], [0.9, 1]]], R: [[[0.1, 0], [0.1, 1]], [[0.1, 0], [0.66, 0], [0.9, 0.26], [0.62, 0.52], [0.1, 0.52]], [[0.46, 0.52], [0.94, 1]]], "!": [[[0.5, 0], [0.5, 0.66]], [[0.5, 0.94], [0.5, 1]]] };
const WIDE = { I: 0.4, "!": 0.44, " ": 0.45, M: 1.1 };
export function word(P, s, x, y, k, { rot = 0, fill = "#ffe04a", edge = "#8a0c1c", out = "#ffffff", w = 0.22, grow = 0 } = {}) {
  const wd = [...s].map((c) => (WIDE[c] ?? 0.86) * k), tot = wd.reduce((a, b) => a + b + 0.16 * k, -0.16 * k), c = Math.cos(rot), n = Math.sin(rot);
  for (const [col, g] of [[INK, 0.26], [out, 0.18], [edge, 0.1], [fill, 0]]) { let u = -tot / 2; [...s].forEach((ch, i) => { const K = 1 + grow * ((i / Math.max(1, s.length - 1)) * 2 - 1); for (const l of G[ch] ?? []) P.line(l.map(([a, b]) => { const X = u + a * wd[i], Y = (b - 0.5) * k * K; return [x + X * c - Y * n, y + X * n + Y * c, l.length < 4 ? 1 : 0]; }), [k * (w + g), k * (w + g)], col, { wob: 1.5 }); u += wd[i] + 0.16 * k; }); }
}

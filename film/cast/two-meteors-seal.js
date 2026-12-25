// The ghost of the old war, worn by the seal (bust from parody-heads.js): his eyes, the blue giant that stands up round him, and the army in front.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { flip, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#8fb8ff";
export const body = HEROES.madara.body;
// ripple 0 to 1: the red eye gives way to the ringed one
export const head = (P, o = {}) => P.with(turn(o), () => {
  HEROES.madara.head(P, { rim: RIM, ...o });
  const k = o.ripple ?? 0;
  if (k > 0) { const [x, y] = [576 + (o.look?.[0] ?? 0), 203 + (o.look?.[1] ?? 0)]; for (const [r, c] of [[19, "#3a2a5e"], [17.6, "#c9b4f0"], [13.6, "#3a2a5e"], [12.4, "#b89ce6"], [8.6, "#3a2a5e"], [7.5, "#d9c8fa"], [3, "#12081e"]]) if (r <= 19 * k) P.fill(oval(x, y, r, r * 0.86, 22), { z: 15, col: c, wob: 0 }); }
});

// n comma marks round (x, y) at radius R; q flattens them on to the ground
export function marks(P, x, y, R, ang, n, r, col, q = 1) {
  for (let k = 0; k < n; k++) { const a = ang + (k / n) * 6.2832; if (q < 1 && Math.sin(a) < -0.3) continue; // behind the pup
    const at = (b, d) => [x + d * Math.cos(b), y + d * Math.sin(b) * q]; P.fill(oval(...at(a, R), r, r * (q + 1) / 2, 16), { col, wob: 0 }); P.line([0, 0.16, 0.32, 0.5].map((v, i) => at(a - v * (60 / R + 0.55), R + r * [0.1, 0.45, 0.9, 1.5][i])), [r * 1.7, r * 1.5, r * 0.9, 0], col, { wob: 0 }); }
}

// ---- the giant: a blue warrior of light, bust, drawn round the same head ----------------------------------------------------------------------------------
const B = ["#6fb0ff", "#1c4fd0", "#0a1f78"], lit = [0.75, 1.5, 2.6];
const slab = (P, q, o = {}) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); P.fill(q, { col: B[0], col2: B[1], grad: [Math.min(...xs), Math.min(...ys), mix(Math.min(...xs), Math.max(...xs), 0.7), Math.max(...ys)], hard: 0.7, jag: 12, tex: 0.2, ink: "#061046", inkW: 6, rim: "#d8ecff", rimW: 9, rimDir: [-0.6, -0.8], ...o }); };
export function giant(P, { t = 0, glow = 1 } = {}) {
  const eye = [2.6 * glow, 2.2 * glow, 0.7 * glow];
  for (const m of sides) for (let i = 0; i < 7; i++) { const x = 380 - 44 * i, h = 130 + 90 * hash(i + Math.floor(t * 12)); P.fill([m([[x - 40, 560 + 20 * i]])[0], m([[x - 20 + 14 * Math.sin(t * 9 + i), 470 - h * 0.5]])[0], [...m([[x - 50, 430 - h + 12 * i]])[0].slice(0, 2), 1], m([[x + 16, 480 - h * 0.3]])[0], m([[x + 40, 560]])[0]], { z: -6, col: "#3a7dff", col2: "#1236a8", grad: [x, 300, x, 560], hard: 0.6 }); }
  slab(P, [[520, 400], [760, 400], [900, 440], [1060, 500], [1150, 620], [1180, 800], [100, 800], [130, 620], [220, 500], [380, 440]]);
  for (const m of sides) {
    for (let k = 2; k >= 0; k--) slab(P, m([[440, 440 + 60 * k, 1], [330, 430 + 60 * k], [190 - 14 * k, 480 + 62 * k], [120 - 14 * k, 560 + 64 * k, 1], [280, 560 + 60 * k], [430, 530 + 60 * k, 1]]));
    slab(P, m([[634, 480, 1], [560, 470], [500, 520], [520, 660], [600, 740], [634, 760, 1]]), { col: B[1], col2: B[2] });
  }
  // the hooded helm, a long nose, tusks
  for (const m of sides) slab(P, m([[560, 90, 1], [470, 60], [380, -40, 1], [420, 100], [470, 190], [500, 230]]), { z: -1 });
  slab(P, [[640, -70, 1], [580, -20], [512, 40], [476, 140], [470, 260], [500, 350], [560, 420], [640, 440], [720, 420], [780, 350], [810, 260], [804, 140], [768, 40], [700, -20]], { z: 1 });
  P.fill([[640, 120, 1], [560, 110], [516, 170], [514, 280], [548, 360], [600, 404], [640, 412], [680, 404], [732, 360], [766, 280], [764, 170], [720, 110]], { z: 2, col: B[1], col2: B[2], grad: [560, 130, 720, 380], hard: 0.7, ink: "#061046", inkW: 6 });
  for (const m of sides) {
    P.fill(m([[520, 208, 1], [566, 206], [620, 244, 1], [586, 258], [544, 246]]), { z: 3, col: eye, wob: 0 });
    P.fill(m([[506, 166, 1], [570, 164], [634, 220, 1], [628, 244, 1], [566, 196], [516, 204, 1]]), { z: 4, col: B[0], col2: B[1], grad: [560, 160, 574, 204], hard: 0.8, ink: "#061046", inkW: 5 });
    P.fill(m([[574, 392, 1], [552, 344], [556, 286, 1], [584, 344], [600, 372]]), { z: 6, col: "#eaf4ff", col2: "#7fa8f0", grad: [556, 300, 596, 380], hard: 0.7, ink: "#061046", inkW: 5 });
    P.line(m([[540, 270], [530, 320], [560, 376]]), [0, 7, 0], "#061046", { z: 3 });
  }
  P.fill([[622, 226], [640, 214], [658, 226], [672, 300], [640, 344, 1], [608, 300]], { z: 5, col: B[0], col2: B[1], grad: [620, 230, 664, 320], hard: 0.8, ink: "#061046", inkW: 5 });
  P.fill([[572, 356, 1], [640, 344], [708, 356, 1], [690, 384], [640, 394], [590, 384]], { z: 4, col: "#061046" }); for (let i = -4; i <= 4; i++) P.fill([[640 + i * 14 - 6, 348, 1], [640 + i * 14 + 6, 348, 1], [640 + i * 14, 366, 1]], { z: 4, col: "#eaf4ff", wob: 0 });
  for (const q of [[[640, -60], [640, 20], [640, 112]], ...sides.map((m) => m([[560, 10], [516, 90], [500, 200]])), ...sides.map((m) => m([[300, 470], [220, 520], [170, 590]]))]) P.line(q, [0, 8, 0], lit, { z: 3, wob: 0 });
}
// a blade of the giant's light from (x0, y0) to (x1, y1)
export function light(P, x0, y0, x1, y1, w) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / l) * w, ny = ((x1 - x0) / l) * w, at = (u, k) => [x0 + (x1 - x0) * u + nx * k, y0 + (y1 - y0) * u + ny * k];
  P.fill([at(0, -0.6), at(0.2, -1), at(0.8, -0.8), [x1, y1, 1], at(0.8, 0.8), at(0.2, 1), at(0, 0.6)], { col: "#3a7dff", ink: "#061046", inkW: 5, wob: 0 }); P.fill([at(0.02, -0.25), at(0.5, -0.4), [x1, y1, 1], at(0.5, 0.4), at(0.02, 0.25)], { col: [1.4, 2.0, 2.8], wob: 0 });
}
// the host on the plain. run: how fast they come; up: they have stopped and look at the sky
export function host(P, t, { run = 1, y0 = 470, col = ["#1a1c3c", "#0a0a1c"], glint = "#dfe8ff" } = {}) {
  for (let r = 0; r < 9; r++) { const d = (r + 1) / 9, y = y0 + 250 * d ** 1.7, h = 16 + 84 * d ** 1.5, n = Math.floor(34 - 25 * d); for (let i = 0; i <= n; i++) {
    const s = r * 97 + i, x = (1280 * (i + 0.5 * (r % 2) + 0.4 * (hash(s) - 0.5))) / n, st = Math.sin(t * 13 + hash(s + 5) * 6.28) * run, Y = y - run * h * 0.07 * Math.abs(st), l = run * h * 0.1 * (hash(s + 2) - 0.2), o = { col: col[0], col2: col[1], grad: [x, Y - h * 0.8, x, Y + h * 0.3], wob: 0 };
    for (const e of [-1, 1]) { P.line([[x + e * h * 0.07, Y], [x + e * h * 0.12, Y + h * (0.22 - 0.08 * e * st)], [x + e * h * 0.1, Y + h * (0.46 - 0.16 * Math.max(0, e * st))]], [h * 0.13, h * 0.11, h * 0.07], col[1], { wob: 0 }); P.line([[x + e * h * 0.17 + l, Y - h * 0.38], [x + e * h * 0.3 + l, Y - h * (0.16 + 0.06 * e * st)], [x + e * h * 0.2 + l, Y - h * (0.02 + 0.22 * Math.max(0, e * st))]], [h * 0.11, h * 0.09, h * 0.07], col[1], { wob: 0 }); }
    P.fill([[x - h * 0.13, Y + h * 0.06], [x - h * 0.21 + l, Y - h * 0.38], [x - h * 0.08 + l, Y - h * 0.47], [x + h * 0.08 + l, Y - h * 0.47], [x + h * 0.21 + l, Y - h * 0.38], [x + h * 0.13, Y + h * 0.06]], o);
    const X = x + l * 1.2, H = Y - h * 0.62, k = 5 + Math.floor(3 * hash(s + 21)), sp = 0.06 + 0.12 * hash(s + 23);
    P.fill([...Array.from({ length: k * 2 + 1 }, (_, j) => { const A = -3.3 + (3.5 * j) / (k * 2), q = h * (0.14 + (j % 2 ? sp : 0)); return [X + q * Math.cos(A), H + q * Math.sin(A), 1]; }), [X + h * 0.08, H + h * 0.16], [X - h * 0.08, H + h * 0.16]], o);
    if (hash(s + 11) > 0.3) P.line([[X - h * 0.12, H - h * 0.02], [X + h * 0.12, H - h * 0.02]], [h * 0.055, h * 0.055], glint, { wob: 0 });
    if (hash(s + 17) > 0.72) P.line([[x + h * 0.28 + l, Y + h * 0.02], [x + h * 0.44 + l, Y - h * 0.9]], [h * 0.05, 0], glint, { wob: 0, a1: 0.85 });
  } }
}

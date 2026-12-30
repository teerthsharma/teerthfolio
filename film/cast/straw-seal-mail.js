// The post: a puffin postie in flying goggles (our own), the sealed letter, the invitation poster, and the stroke letters on it.
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { bust, CORAL, INK, NAVY, rose, SUN } from "./straw-seal.js";
import { flip } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];

// ---- letters: strokes in a box one unit tall; a point marked 1 is a corner ------------------------------------------------------
const L = (...p) => p.map(([x, y]) => [x, y, 1]);
const bowl = (y0, y1, w) => [[0, y0, 1], [w * 0.55, y0, 1], [w, mix(y0, y1, 0.22)], [w, mix(y0, y1, 0.78)], [w * 0.55, y1, 1], [0, y1, 1]];
const FONT = {
  A: [0.64, L([0, 1], [0.32, 0], [0.64, 1]), L([0.13, 0.66], [0.51, 0.66])],
  B: [0.54, L([0, 0], [0, 1]), bowl(0, 0.48, 0.48), bowl(0.48, 1, 0.54)],
  D: [0.6, L([0, 0], [0, 1]), [[0, 0, 1], [0.24, 0], [0.54, 0.18], [0.6, 0.5], [0.54, 0.82], [0.24, 1], [0, 1, 1]]],
  E: [0.48, L([0.48, 0], [0, 0], [0, 1], [0.48, 1]), L([0, 0.49], [0.38, 0.49])],
  F: [0.48, L([0.48, 0], [0, 0], [0, 1]), L([0, 0.49], [0.38, 0.49])],
  H: [0.56, L([0, 0], [0, 1]), L([0.56, 0], [0.56, 1]), L([0, 0.5], [0.56, 0.5])],
  I: [0, L([0, 0], [0, 1])],
  L: [0.46, L([0, 0], [0, 1], [0.46, 1])],
  M: [0.74, L([0, 1], [0, 0], [0.37, 0.62], [0.74, 0], [0.74, 1])],
  N: [0.58, L([0, 1], [0, 0], [0.58, 1], [0.58, 0])],
  O: [0.64, [[0.32, 0], [0.56, 0.14], [0.64, 0.5], [0.56, 0.86], [0.32, 1], [0.08, 0.86], [0, 0.5], [0.08, 0.14], [0.32, 0]]],
  P: [0.54, L([0, 0], [0, 1]), bowl(0, 0.56, 0.54)],
  R: [0.56, L([0, 0], [0, 1]), bowl(0, 0.54, 0.53), L([0.24, 0.54], [0.56, 1])],
  S: [0.52, [[0.5, 0.14], [0.28, 0], [0.04, 0.13], [0.05, 0.36], [0.28, 0.48], [0.49, 0.62], [0.5, 0.86], [0.27, 1], [0.02, 0.87]]],
  T: [0.56, L([0, 0], [0.56, 0]), L([0.28, 0], [0.28, 1])],
  U: [0.56, [[0, 0, 1], [0, 0.66], [0.08, 0.9], [0.28, 1], [0.48, 0.9], [0.56, 0.66], [0.56, 0, 1]]],
  V: [0.62, L([0, 0], [0.31, 1], [0.62, 0])],
  "!": [0, L([0, 0], [0, 0.66]), L([0, 0.99], [0, 1])],
  " ": [0.12],
};
const GAP = 0.27;
export const width = (str, h, track = GAP) => [...str].reduce((s, c) => s + (FONT[c][0] + track) * h, -track * h);
// centred on x, caps from y to y + h. edge: an outline round every stroke
export function text(P, str, x, y, h, { col = INK, weight = 0.15, edge, track = GAP, z } = {}) {
  let cx = x - width(str, h, track) / 2;
  const at = [...str].map((c) => { const x0 = cx; cx += (FONT[c][0] + track) * h; return [c, x0]; });
  const pass = (w, c) => { for (const [ch, x0] of at) for (const s of FONT[ch].slice(1)) P.line(s.map(([u, v, k]) => [x0 + u * h, y + v * h, k]), [w, w], c, { wob: 0, z }); };
  if (edge) pass(h * weight + h * 0.13, edge);
  pass(h * weight, col);
}

const PB = { black: "#2a3050", deep: "#141830", white: "#fbf8f0", shade: "#ccd3e8", orange: "#ff7f2a", red: "#e8412c" };
function wing(P, m, flap) {
  const a = -0.15 + flap, c = Math.cos(a), s = Math.sin(a), ox = 640 + m * 90, oy = 390;
  const R = (u, v, k = 0) => [ox + m * (u * c + v * s), oy - u * s + v * c, k];
  const q = [R(0, -44), R(110, -58), R(230, -46), R(318, -16, 1), R(268, 10), R(292, 34, 1), R(220, 40), R(234, 66, 1), R(150, 60), R(150, 86, 1), R(60, 68), R(0, 52)];
  P.fill(q, { col: PB.black, col2: PB.deep, grad: [ox, oy - 80, ox, oy + 90], hard: 0.6, ink: INK, inkW: 6, rim: "#8fb4ff", rimW: 9, rimDir: [0, -1] });
  for (const v of [-10, 22, 46]) P.line([R(70, v), R(160, v - 6), R(250, v - 16)], [0, 4, 0], "#4a5580", { clip: q });
}
export function puffin(P, { flap = 0, beak = 0, t = 0, fly = 1, bag = true } = {}) {
  if (fly) for (const m of [-1, 1]) wing(P, m, flap);
  for (const m of sides) P.fill(m([[590, 596], [560, 628], [524, 648, 1], [562, 646], [556, 668, 1], [590, 650], [604, 668, 1], [618, 640], [628, 604]]), { col: PB.orange, col2: "#d8501a", grad: [590, 610, 590, 660], hard: 0.6, ink: INK, inkW: 5 });
  const body = [[640, 250], [540, 290], [500, 400], [506, 510], [556, 590], [640, 620], [724, 590], [774, 510], [780, 400], [740, 290]];
  P.fill(body, { col: PB.black, col2: PB.deep, grad: [590, 300, 720, 560], hard: 0.55, ink: INK, inkW: 7, rim: "#8fb4ff", rimW: 11, rimDir: [-0.7, -0.6] });
  P.fill([[648, 336], [580, 380], [556, 480], [592, 574], [662, 606], [734, 566], [762, 476], [736, 378]], { col: PB.white, col2: PB.shade, grad: [620, 440, 740, 560], hard: 0.6, ink: INK, inkW: 4 });
  const head = [[640, 130], [552, 152], [506, 224], [510, 310], [560, 362], [650, 378], [736, 356], [778, 290], [772, 212], [722, 150]];
  P.fill(head, { col: PB.black, col2: PB.deep, grad: [590, 160, 700, 340], hard: 0.5, ink: INK, inkW: 7, rim: "#8fb4ff", rimW: 10, rimDir: [-0.7, -0.7] });
  P.fill([[692, 208], [612, 214], [560, 262], [570, 326], [630, 366], [716, 356], [770, 300], [762, 232]], { clip: head, col: PB.white, col2: PB.shade, grad: [640, 280, 700, 366], hard: 0.6, ink: INK, inkW: 4 });
  const d = 56 * beak;
  const low = [[736, 318 + d * 0.3, 1], [820, 326 + d * 0.9], [884, 320 + d * 0.8, 1], [846, 358 + d], [790, 372 + d * 0.8], [734, 362 + d * 0.3, 1]];
  if (beak > 0.05) P.fill([[742, 300], [884, 312], [884, 322 + d * 0.8], [742, 344 + d * 0.3]], { col: "#5a1020", ink: INK, inkW: 4 });
  P.fill(low, { col: PB.orange, col2: PB.red, grad: [780, 330 + d, 850, 350 + d], hard: 0.7, ink: INK, inkW: 6 });
  const up = [[732, 236, 1], [800, 238], [862, 268], [900, 314, 1], [850, 320], [736, 322, 1]];
  P.fill(up, { col: PB.orange, col2: PB.red, grad: [790, 280, 860, 310], hard: 0.7, ink: INK, inkW: 6, rim: "#ffd08a", rimW: 9, rimDir: [0, -1] });
  P.fill([[720, 220], [770, 232], [764, 330], [720, 330]], { clip: up, col: "#5c6a8e" });
  P.line([[766, 238], [772, 280], [764, 318]], [13, 13, 13], SUN.lit, { clip: up, wob: 0 });
  for (const x of [808, 842]) P.line([[x, 252], [x + 8, 286], [x - 2, 318]], [0, 5, 0], "#9c2416", { clip: up });
  P.fill(oval(681, 262, 27, 29, 18), { col: CORAL.base, ink: INK, inkW: 3 });
  P.fill(oval(682, 263, 19, 21, 16), { col: "#120a10", wob: 0 });
  P.fill(oval(675, 255, 7, 7, 10), { col: [1.5, 1.5, 1.5], wob: 0 });
  P.line([[650, 226 + 6 * beak], [684, 224], [716, 240 - 6 * beak]], [3, 9, 3], INK);
  P.line([[510, 226], [570, 190], [700, 178], [772, 214]], [15, 15], "#7a4a22", { clip: head });
  for (const [x, y] of [[622, 172], [702, 170]]) {
    P.fill(oval(x, y, 38, 34, 20), { col: SUN.lit, col2: SUN.low, grad: [x - 20, y - 24, x + 20, y + 24], hard: 0.6, ink: INK, inkW: 6 });
    P.fill(oval(x, y, 25, 22, 18), { col: "#bfefff", col2: "#3f8fd0", grad: [x - 10, y - 12, x + 12, y + 16], hard: 0.5, ink: INK, inkW: 3 });
    P.line([[x - 14, y - 6], [x - 4, y - 14]], [6, 6], [1.4, 1.5, 1.6], { wob: 0 });
  }
  if (!bag) return;
  const sway = 8 * Math.sin(t * 7);
  P.line([[528, 342], [610, 440], [700, 516 + sway]], [20, 20, 20], "#8a5228");
  const sack = [[640 + sway, 480, 1], [780 + sway, 462, 1], [806 + sway, 560], [736 + sway, 598], [650 + sway, 578]];
  for (const [x, h] of [[668, 60], [712, 74], [752, 52]]) P.fill([[x + sway, 490], [x - 4 + sway, 480 - h, 1], [x + 28 + sway, 474 - h, 1], [x + 34 + sway, 486]], { col: "#fff6dc", col2: "#d9c29a", grad: [x, 420, x + 30, 480], hard: 0.6, ink: INK, inkW: 4 });
  P.fill(sack, { col: "#c47c3c", col2: "#8a4c22", grad: [660, 480, 780, 580], hard: 0.6, ink: INK, inkW: 6 });
  P.fill([[640 + sway, 480, 1], [780 + sway, 462, 1], [778 + sway, 510], [712 + sway, 536, 1], [650 + sway, 520]], { col: "#dd9650", col2: "#a86228", grad: [660, 470, 770, 530], hard: 0.6, ink: INK, inkW: 5 });
  P.fill(oval(712 + sway, 520, 17, 17, 12), { col: SUN.lit, ink: INK, inkW: 4 });
}

const PAPER = { col: "#fff4d8", col2: "#dcbf8a" };
function roll(P, y, half, r) {
  const q = [[640 - half, y - r, 1], [640 + half, y - r, 1], [640 + half + r * 0.35, y], [640 + half, y + r, 1], [640 - half, y + r, 1], [640 - half - r * 0.35, y]];
  P.fill(q, { ...PAPER, grad: [640, y - r * 0.2, 640, y + r], hard: 0.7, ink: INK, inkW: 6 });
  P.line([[640 - half + 14, y - r * 0.5], [640 + half - 14, y - r * 0.5]], [0, r * 0.22, 0], "#fffdf2", { clip: q });
  for (const s of [-1, 1]) { P.fill(oval(640 + s * half, y, r * 0.42, r, 20), { col: "#e8cf9c", ink: INK, inkW: 5 }); P.line(Array.from({ length: 18 }, (_, i) => { const a = i * 0.62, k = 0.82 - i * 0.042; return [640 + s * half + Math.cos(a) * r * 0.42 * k, y + Math.sin(a) * r * k]; }), [4, 3], "#9a7440", { wob: 0 }); }
}
export function scroll(P, { broke = 0 } = {}) {
  roll(P, 360, 260, 66);
  P.fill([[598, 292, 1], [682, 292, 1], [682, 428, 1], [598, 428, 1]], { col: CORAL.lit, col2: CORAL.base, grad: [640, 300, 640, 420], hard: 0.6, ink: INK, inkW: 5 });
  const wax = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.2832, r = 76 + 8 * Math.sin(i * 2.7); return [640 + r * Math.cos(a), 362 + r * Math.sin(a)]; });
  for (const s of broke > 0 ? [-1, 1] : [0]) {
    const half = [[640, 260, 1], [662, 326, 1], [626, 366, 1], [658, 404, 1], [640, 464, 1], [640 + s * 120, 464, 1], [640 + s * 120, 260, 1]];
    P.with((x, y) => { const k = broke * s, a = 0.45 * k, u = x - 640, v = y - 362; return [640 + 150 * k + u * Math.cos(a) - v * Math.sin(a), 362 + 46 * broke * broke + u * Math.sin(a) + v * Math.cos(a)]; }, () => {
      const on = s ? { clip: half } : {};
      P.fill(wax, { ...on, col: "#f0463c", col2: "#9c1424", grad: [610, 320, 690, 420], hard: 0.55, ink: INK, inkW: 6, rim: "#ffb0a0", rimW: 9, rimDir: [-0.6, -0.8] });
      if (!s) { P.fill(oval(640, 362, 52, 52, 24), { col: "#b41e2a", ink: "#7a0c1c", inkW: 5 }); rose(P, 640, 362, 46, { col: "#ff8a70", back: "#d84840", eye: "#ffc0a8", ink: "#7a0c1c" }); }
    });
  }
}
export function unrolled(P, h, t) {
  const top = 360 - h / 2, bot = 360 + h / 2, w = 16 * Math.sin(t * 9);
  const sheet = [[412, top, 1], [868, top, 1], [862 + w, mix(top, bot, 0.5)], [868, bot, 1], [412, bot, 1], [418 + w, mix(top, bot, 0.5)]];
  P.fill(sheet, { ...PAPER, grad: [500, top, 780, bot], hard: 0.4, ink: INK, inkW: 6, tex: 0.12 });
  P.fill(oval(640, 360, 210, 210, 28), { clip: sheet, col: [0.9, 0.62, 0.2], add: 1, soft: 120, a1: 0.55, wob: 0 });
  rose(P, 640, 360, Math.min(150, h * 0.3), {});
  roll(P, top, 250, 36); roll(P, bot, 250, 36);
}

export function poster(P, { t = 0 } = {}) {
  const edge = [];
  const side = (x0, y0, x1, y1, n, nx, ny) => { for (let i = 0; i < n; i++) { const u = i / n, k = i % 2 ? 7 : -3, j = 5 * Math.sin(i * 12.9 + x0); edge.push([mix(x0, x1, u) + nx * (k + j), mix(y0, y1, u) + ny * (k + j), 1]); } };
  side(330, 14, 950, 14, 22, 0, 1); side(950, 14, 950, 706, 24, 1, 0); side(950, 706, 330, 706, 22, 0, 1); side(330, 706, 330, 14, 24, 1, 0);
  P.fill(edge.map(([x, y, c]) => [x + 16, y + 18, c]), { col: "#140c20", a1: 0.4, soft: 8 });
  P.fill(edge, { col: "#f8e4b0", col2: "#d9ac62", grad: [420, 120, 900, 700], hard: 0.35, ink: INK, inkW: 6, tex: 0.22 });
  const win = [[378, 164, 1], [902, 164, 1], [902, 514, 1], [378, 514, 1]];
  P.fill(win, { col: "#ffd873", col2: "#f08b34", grad: [640, 200, 640, 520], hard: 0.3, wob: 0 });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832 + t * 0.12; P.fill([[640, 330, 1], [640 + 620 * Math.cos(a - 0.085), 330 + 620 * Math.sin(a - 0.085), 1], [640 + 620 * Math.cos(a + 0.085), 330 + 620 * Math.sin(a + 0.085), 1]], { clip: win, col: "#fff0b4", a1: 0.65, wob: 0 }); }
  const k = 0.74, fill = P.fill, line = P.line;
  P.fill = (q, o = {}) => fill.call(P, q, { ...o, clip: o.clip ?? [[60, -200, 1], [1220, -200, 1], [1220, 796, 1], [60, 796, 1]], inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, soft: (o.soft ?? 0) * k });
  try { P.with((x, y) => [640 + (x - 640) * k, 514 + (y - 494) * k, k], () => bust(P, { t: 0.4, lid: 0.46, shade: 0.62, sure: 1, glow: 0.25, rim: "#ffe9a8" })); } finally { P.fill = fill; P.line = line; }
  // the mat round the picture covers what spills over
  for (const q of [[[342, 26], [938, 26], [938, 164], [342, 164]], [[336, 510], [944, 510], [944, 698], [336, 698]], [[336, 150], [380, 150], [380, 520], [336, 520]], [[900, 150], [944, 150], [944, 520], [900, 520]]]) P.fill(q.map(([x, y]) => [x, y, 1]), { col: "#ecd094", col2: "#dcb36a", grad: [400, 150, 900, 700], hard: 0.3, tex: 0.22, wob: 0 });
  P.line([...win, win[0]], [10, 10], "#4a2410", { wob: 1 });
  P.line([[366, 152, 1], [914, 152, 1], [914, 526, 1], [366, 526, 1], [366, 152, 1]], [3, 3], "#4a2410", { wob: 1 });
  text(P, "INVITED", 640, 42, 88, { col: "#4a1c10", weight: 0.19 });
  text(P, "TEERTH SHARMA", 640, 546, 58, { col: "#4a1c10", weight: 0.17, track: 0.25 });
  P.line([[404, 626], [876, 626]], [2, 5, 2], "#8a5020");
  text(P, "ENTREPRENEURS FIRST", 640, 648, 33, { col: "#4a1c10", weight: 0.16, track: 0.27 });
  for (const [x, y] of [[356, 40], [924, 40], [356, 680], [924, 680]]) { P.fill(oval(x, y, 13, 13, 12), { col: "#8b93b0", col2: NAVY.base, grad: [x - 8, y - 8, x + 8, y + 8], hard: 0.6, ink: INK, inkW: 4 }); P.fill(oval(x - 4, y - 4, 3, 3, 6), { col: "#ffffff", wob: 0 }); }
}

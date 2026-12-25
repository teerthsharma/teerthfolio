// The workspace as a clock tower of glass cassettes on a pier: nine claimed, the one at its foot never filled. Sheet px; the
// pier stands at (x, base), k scales the whole. The count is read off the clock at its head.
import { hash, clamp, outCubic } from "../fx.js";
import { mix } from "../painter.js";

const INK = "#01070b", RIM = "#46e6d8", N = 9, W = 96, H = 58, DX = 48, DY = -24;
// the two that are pulled: index from the foot, and which way each goes
const PULLED = { 3: -1, 4: 1 };
export const slotAt = (x, base, k = 1) => [x, base - (H / 2) * k];
export const topAt = (x, base, k = 1, drop = 0) => [x, base - (N * H - 2 * H * drop) * k - 74 * k];

const ring = (x, y, r, n = 28) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + r * Math.sin((i / n) * 6.283)]);
const GLYPH = {
  1: [[[2, 3.6], [6, 0], [6, 16]]],
  2: [[[0.6, 3.6], [2.6, 0.4], [7.4, 0.2], [9.6, 2.8], [9, 6.6], [0.8, 16, 1], [10, 16]]],
  4: [[[7.6, 16], [7.6, 0, 1], [0.2, 11.2, 1], [10.6, 11.2]]],
  6: [[[8.6, 1.4], [5, 0.2], [1.4, 4], [0.6, 10], [2.4, 14.8], [6, 16], [9.2, 13.6], [9.4, 10], [6.4, 7.6], [3, 8], [0.8, 10.8]]],
};
// digits drawn as strokes, centred on (x, y), h tall
export function numeral(P, text, x, y, h, col, w = h * 0.16) {
  const s = h / 16, step = 13.4 * s, x0 = x - (step * text.length - 3.4 * s) / 2;
  [...text].forEach((c, i) => { for (const q of GLYPH[c]) P.line(q.map(([u, v, k]) => [x0 + i * step + u * s, y - h / 2 + v * s, k]), [w, w], col, { wob: 0 }); });
}

function gear(P, x, y, r, turn, col, clip) {
  const q = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 6.283 + turn, R = i % 4 < 2 ? r : r * 0.8; return [x + R * Math.cos(a), y + R * Math.sin(a), 1]; });
  P.fill(q, { col, clip, ink: INK, inkW: 1.6, wob: 0 });
  P.fill(ring(x, y, r * 0.42, 16), { col: "#06141a", clip, wob: 0 });
  P.fill(ring(x, y, r * 0.15, 10), { col: "#c98a34", clip, wob: 0 });
}

// one glass cassette with its thickness: the side face, the front with its bevel, works inside, a brass pull
function cassette(P, i, cx, y1, k, { turn = 0, smear = 0 } = {}) {
  const X = (u) => cx + u * k, Y = (v) => y1 + v * k;
  const side = [[X(W), Y(-H + 4), 1], [X(W + DX), Y(-H + 4 + DY), 1], [X(W + DX), Y(DY), 1], [X(W), Y(0), 1]];
  P.fill(side, { col: "#0a2a34", col2: "#03111a", grad: [X(W), Y(-H), X(W + DX), Y(0)], ink: INK, inkW: 3.2 * Math.sqrt(k), wob: 0.2 });
  for (const v of [-H * 0.66, -H * 0.36]) P.line([[X(W + 8), Y(v - 2)], [X(W + DX - 8), Y(v + DY + 12)]], [2.4 * k, 2.4 * k], "#1f6a70", { clip: side, wob: 0 });
  const front = [[X(-W), Y(-H + 4), 1], [X(W), Y(-H + 4), 1], [X(W), Y(0), 1], [X(-W), Y(0), 1]];
  P.fill(front, { col: "#1c5a66", col2: "#082029", grad: [X(W * 0.6), Y(-H), X(-W * 0.5), Y(0)], hard: 0.35, ink: INK, inkW: 3.4 * Math.sqrt(k), wob: 0.2 });
  const pane = [[X(-W + 9), Y(-H + 11), 1], [X(W - 9), Y(-H + 11), 1], [X(W - 9), Y(-7), 1], [X(-W + 9), Y(-7), 1]];
  P.fill(pane, { col: "#04141c", col2: "#0d333d", grad: [X(0), Y(-H), X(0), Y(0)], wob: 0 });
  for (let g = 0; g < 4; g++) {
    const u = -62 + g * 42 + 10 * (hash(i * 7 + g) - 0.5), r = 13 + 9 * hash(i * 3 + g);
    gear(P, X(u), Y(-H / 2 + 3 + 6 * (hash(i + g * 5) - 0.5)), r * k, (g % 2 ? -1 : 1) * turn + hash(i + g), g % 3 === 1 ? "#5a4020" : "#16505a", pane);
  }
  P.fill([[X(-W * 0.6), Y(-H), 1], [X(-W * 0.34), Y(-H), 1], [X(-W * 0.62), Y(0), 1], [X(-W * 0.88), Y(0), 1]], { clip: pane, col: [0.5, 0.95, 0.95], a1: 0.2, wob: 0 });
  P.line([[X(-W + 9), Y(-7)], [X(-W + 9), Y(-H + 11)], [X(W - 9), Y(-H + 11)]], [2.2 * k, 2.6 * k, 2.2 * k], "#6fe0d6", { wob: 0 });
  P.line([[X(-W + 2), Y(-2)], [X(-W + 2), Y(-H + 6)]], [3.4 * k, 3.4 * k], [0.55, 1.3, 1.25], { wob: 0 });
  P.line([[X(-W), Y(-H + 5)], [X(W), Y(-H + 5)], [X(W + DX), Y(-H + 5 + DY)]], [2 * k, 2.6 * k, 1.4 * k], "#8ff0e4", { wob: 0 });
  P.fill([[X(-19), Y(-19), 1], [X(19), Y(-19), 1], [X(19), Y(-9), 1], [X(-19), Y(-9), 1]], { col: "#e0a042", col2: "#6a3c10", grad: [X(0), Y(-19), X(0), Y(-9)], ink: INK, inkW: 2 * Math.sqrt(k), wob: 0 });
  if (smear) for (let j = 0; j < 7; j++) {
    const v = -H + 8 + j * 7, len = (120 + 220 * hash(i + j)) * smear;
    P.line([[X(-Math.sign(PULLED[i]) * W), Y(v)], [X(-Math.sign(PULLED[i]) * (W + len)), Y(v + 2)]], [(j % 2 ? 6 : 3) * k, 0], j % 3 ? "#6fd6cc" : "#e8fffb", { wob: 0 });
  }
}

// the foot: a frame round nothing. lit 0..1: it lights white and shows it is empty
function slot(P, x, base, k, lit) {
  const X = (u) => x + u * k, Y = (v) => base + v * k, q = (a) => a.map(([u, v]) => [X(u), Y(v), 1]);
  P.fill(q([[W, -H + 4], [W + DX, -H + 4 + DY], [W + DX, DY], [W, 0]]), { col: "#06202a", ink: INK, inkW: 3.2 * Math.sqrt(k) });
  P.fill(q([[-W, -H + 4], [W, -H + 4], [W, 0], [-W, 0]]), { col: "#0b3540", ink: INK, inkW: 3.4 * Math.sqrt(k) });
  const hole = q([[-W + 10, -H + 12], [W - 10, -H + 12], [W - 10, -7], [-W + 10, -7]]);
  P.fill(hole, { col: "#000204", wob: 0 });
  const back = q([[-W + 34, -H + 20], [W - 30, -H + 20], [W - 30, -16], [-W + 34, -16]]);
  P.line([...back, back[0]], [1.6 * k, 1.6 * k], "#2b7c7c", { wob: 0 });
  for (let j = 0; j < 4; j++) P.line([hole[j], back[j]], [1.6 * k, 1.6 * k], "#2b7c7c", { wob: 0 });
  if (lit <= 0) return;
  P.fill(hole, { col: [3, 3.2, 3.1], a1: lit, wob: 0 });
  P.line([...back, back[0]], [2.6 * k, 2.6 * k], "#6fc8c0", { a1: lit * 0.9, wob: 0 });
  for (let j = 0; j < 4; j++) P.line([hole[j], back[j]], [2 * k, 2 * k], "#6fc8c0", { a1: lit * 0.9, wob: 0 });
  P.fill(ring(X(0), Y(-H / 2), 150 * k), { col: [0.55, 0.75, 0.72], add: 1, soft: 90 * k, a1: 0.75 * lit, wob: 0 });
  P.fill(q([[-W + 20, 4], [W - 20, 4], [W + 110, 84], [-W - 110, 84]]), { col: [0.4, 0.55, 0.52], add: 1, soft: 22 * k, a1: 0.7 * lit, wob: 0 });
}

function clock(P, x, y, k, count, t) {
  const X = (u) => x + u * k, Y = (v) => y + v * k;
  P.fill(ring(X(22), Y(-12), 76 * k, 36), { col: "#05161e", ink: INK, inkW: 3 * Math.sqrt(k), wob: 0 });
  P.fill(ring(X(0), Y(0), 76 * k, 36), { col: "#2b8a90", col2: "#0a2a34", grad: [X(50), Y(-60), X(-40), Y(60)], ink: INK, inkW: 4 * Math.sqrt(k), wob: 0 });
  P.fill(ring(X(0), Y(0), 64 * k, 36), { col: "#03121a", col2: "#0a2c36", grad: [X(0), Y(-60), X(0), Y(60)], ink: INK, inkW: 2.4 * Math.sqrt(k), wob: 0 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; P.line([[X(52 * Math.cos(a)), Y(52 * Math.sin(a))], [X(60 * Math.cos(a)), Y(60 * Math.sin(a))]], [(i % 3 ? 2.6 : 5) * k, (i % 3 ? 2 : 3.6) * k], "#7fd8d0", { wob: 0 }); }
  const step = Math.floor(t * 12) * 0.52;
  P.line([[X(0), Y(0)], [X(46 * Math.sin(step * 0.2)), Y(-46 * Math.cos(step * 0.2))]], [4 * k, 1], "#1f6a70", { wob: 0 });
  numeral(P, String(count), X(0), Y(3), 40 * k, [2.2, 2.5, 2.4], 6.4 * k);
  P.fill(ring(X(0), Y(32), 4.4 * k, 10), { col: "#ff5c30", wob: 0 });
  P.line(ring(X(0), Y(0), 76 * k, 36).slice(22, 34), [0, 3.6 * k, 0], [0.55, 1.3, 1.25], { wob: 0 });
  P.fill([[X(-9), Y(-74), 1], [X(9), Y(-74), 1], [X(2), Y(-118), 1], [X(-2), Y(-118), 1]], { col: "#0a2a34", ink: INK, inkW: 2.4 * Math.sqrt(k), rim: RIM, rimW: 3, rimDir: [-0.8, -0.3] });
}

// gone: null, or 0..1 the two pulled cassettes on their way off the frame. drop 0..1 the stack falling into their place,
// squash on the landing. slip: px the works above the foot have slid along the cut
export function tower(P, { x, base, k = 1, count = 144, lit = 0, gone = null, drop = 0, squash = 0, slip = 0, t = 0 }) {
  P.fill(ring(x + 30 * k, base + 8 * k, 1, 28).map(([a, b]) => [x + 30 * k + (a - x - 30 * k) * 220 * k, base + 10 * k + (b - base - 8 * k) * 26 * k]), { col: "#000305", a1: 0.8, soft: 10, wob: 0 });
  const pier = [[x - 150 * k, base, 1], [x + 176 * k, base, 1], [x + 206 * k, base + 34 * k, 1], [x - 178 * k, base + 34 * k, 1]];
  P.fill(pier, { col: "#072029", col2: "#010a0f", grad: [x, base, x, base + 34 * k], ink: INK, inkW: 3, wob: 0.3 });
  P.line([pier[0], pier[1]], [3 * k, 3 * k], "#3f9a96", { wob: 0 });
  slot(P, x, base, k, lit);
  const H2 = H * k, q = squash ? (px, py) => [x + (px - x) * (1 + 0.16 * squash), base - H2 + (py - (base - H2)) * (1 - 0.13 * squash), 1] : null;
  const lean = slip * 0.0022, co = Math.cos(lean), si = Math.sin(lean), hinge = base - H2;
  const slid = slip ? (px, py) => [x + slip + (px - x) * co - (py - hinge) * si, hinge + slip * 0.28 + (px - x) * si + (py - hinge) * co, 1] : null;
  const body = () => {
    for (let i = 1; i < N; i++) {
      if (PULLED[i] && gone !== null) continue;
      const fall = i > 4 ? drop * 2 * H2 : 0;
      cassette(P, i, x, base - i * H2 + fall, k, { turn: t * 1.4 });
    }
    clock(P, x, base - N * H2 + drop * 2 * H2 - 70 * k, k, count, t);
  };
  if (q ?? slid) P.with(q ?? slid, body); else body();
  // the cut itself, where the works have slid off the foot
  if (slip) P.line([[x - 180 * k, hinge - 2], [x + slip, hinge + 2], [x + 230 * k, hinge + 8]], [0, 4, 0], [2.2, 2.6, 2.55], { wob: 0 });
  if (gone !== null && gone < 1) for (const [i, s] of Object.entries(PULLED)) {
    const e = outCubic(clamp(gone));
    cassette(P, +i, x + s * e * 1100 * Math.max(k, 0.6), base - i * H2 - 26 * e * (s > 0 ? 1 : 0.4), k, { turn: t * 8, smear: mix(0.4, 1.4, e) });
  }
}

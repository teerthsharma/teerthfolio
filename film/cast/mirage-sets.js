// MIRAGE's smaller set pieces: the pup's change on the sheet, the rooms seen from below and from above, the paper doll left
// of the attacker, and the inverted pen of the impact frames.
import * as M from "./mirage.js";
import { lantern, oddRoom } from "./mirage-room.js";
import { cel } from "./mirage-cel.js";
import { flip, sealHead } from "./seal-head.js";
import { hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { rgb } from "../painter.js";

const INK = "#08070b";
const q = (pts) => pts.map(([x, y]) => [x, y, 1]);

const ring = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// the first drawing of the change: the pup itself in her ink, same head and muzzle, a collar and a tied forelock starting
function inkPup(P) {
  const cream = { col: "#f5f0eb", shade: "#bbb3ba", ink: INK, inkW: 3.4, wob: 0.4 };
  for (const s of [-1, 1]) P.fill([[640 + s * 26, 654], [640 + s * 54, 668], [640 + s * 76, 694], [640 + s * 58, 690], [640 + s * 50, 700], [640 + s * 24, 684]], { ...cream, shadeW: 8 });
  P.fill([[612, 636], [668, 636], [688, 668], [682, 694], [660, 704], [620, 704], [598, 694], [592, 668]], { ...cream, shadeW: 18, rim: "#ffffff", rimW: 6 });
  for (const s of [-1, 1]) {
    P.fill([[640 + s * 34, 650], [640 + s * 12, 654], [640 - s * 6, 694], [640 + s * 6, 698], [640 + s * 30, 672]], { col: "#ffffff", ink: INK, inkW: 2.4 });
    P.line([[640 + s * 30, 652], [640 + s * 12, 672], [640 - s * 2, 696]], [3, 4.4, 2], M.VERMILION);
  }
  const k = 0.34, head = (x, y) => [640 + (x - 640) * k, 612 + (y - 245) * k, k];
  P.with(head, () => {
    sealHead(cel(P, { lit: "#f5f0eb", shade: "#bbb3ba", quiet: true }), { t: 0, pal: M.FUR, four: false, open: 0, low: 0, grin: 0, brow: -8 });
    for (const m of [(p) => p, flip]) {
      P.fill(m(ring(578, 200, 25, 29)), { col: "#16121f", ink: INK, inkW: 6, wob: 0.3 });
      P.fill(m(ring(569, 188, 8, 9)), { col: "#ffffff", wob: 0 });
      P.fill(m(ring(587, 214, 4, 4)), { col: "#ffffff", wob: 0 });
      P.fill(m(ring(540, 262, 27, 15)), { col: M.BLUSH, a1: 0.65, soft: 7, wob: 0 });
    }
    // the first black hair: a forelock and a small tie with her white cord
    P.fill([[560, 118], [600, 90], [640, 82], [690, 92], [722, 122, 1], [690, 118], [700, 158, 1], [664, 126], [656, 168, 1], [630, 122], [600, 152, 1], [598, 118], [568, 140, 1]], { col: "#0d0b12", ink: INK, inkW: 8 });
    P.fill([[626, 92], [606, 56], [624, 28], [662, 24], [684, 50], [662, 88]], { col: "#0d0b12", ink: INK, inkW: 8 });
    P.line([[612, 88], [644, 98], [680, 86]], [22, 24, 22], INK);
    P.line([[612, 88], [644, 98], [680, 86]], [12, 14, 12], "#f6f4f0");
  });
}
// stage 0: the pup in ink; 1: standing, chubby, the head still the pup's; 2: nearly her
export function change(P, t, stage) {
  if (stage === 0) return inkPup(P);
  const q = { t, x: 637, wind: 0.4, stream: 0, shut: 1, lift: 0 };
  M.figure(P, stage === 1 ? { ...q, y: 696, h: 350, headK: 0.92, squat: 0.56, wide: 1.22, length: 640 } : { ...q, y: 678, h: 520, headK: 0.6, squat: 0.82, wide: 1.08, length: 1000 });
}
// a new drawing lands squeezed for two frames, as a fold snapping open
export const snap = (P, age, draw) => {
  const u = 1 - Math.min(1, Math.max(0, age / 0.083));
  P.with((x, y) => [637 + (x - 637) * (1 - 0.22 * u), 696 + (y - 696) * (1 + 0.14 * u)], draw);
};

// drawn over the plate, at the pup: its eyes open, the crease runs through it, and it unfolds in three drawings
export function pupWakes(P, t) {
  const eyes = smooth(1.02, 1.1, t), skin = "#f3e4d6";
  const STAGES = [1.22, 1.4, 1.6];
  let stage = -1;
  while (stage < 2 && t >= STAGES[stage + 1] - 1e-6) stage++;
  if (eyes > 0 && stage < 0) for (const x of [622, 663]) {
    const y = x < 640 ? 615 : 620, eye = (rx, ry, dx = 0, dy = 0) => ring(x + dx, y + dy, rx, ry);
    P.fill(eye(10, 8), { col: skin, wob: 0 });
    P.fill(eye(6.4, 8.4 * eyes), { col: "#141128", wob: 0.2 });
    P.fill(eye(2.6, 2.6 * eyes, -1.6, -4), { col: "#ffffff", wob: 0 });
  }
  if (stage >= 0) snap(P, t - STAGES[stage], () => change(P, t, stage));
  // the crease runs through the pup, and flashes again at every unfolding
  const since = stage < 0 ? 9 : t - STAGES[stage], run = stage < 0 ? outCubic(ramp(1.1, 1.2, t)) : since < 0.083 ? 1 : 0;
  if (run > 0) {
    const top = [566, 500, 380][Math.max(0, stage)], line = [[646, 0], [634, 0.3], [645, 0.55], [637, 1]].map(([x, u]) => [x, top + (700 - top) * u * run, 1]);
    P.line(line, [2, 9, 9, 2], "#ffffff", { wob: 0.2 });
    P.line(line, [1, 4.4, 4.4, 1], M.VERMILION, { wob: 0.2 });
  }
}

// every colour turned to paper or ink: what stands behind her in an impact frame
export function inverted(P) {
  const flip = (c) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b > 0.4 ? "#08070b" : "#f7f5f8"; };
  // outlines stay ink: a black cabinet turned to paper must keep its shape
  const tone = (o) => ({ ...o, col: flip(o.col ?? "#000000"), col2: undefined, ink: o.ink && "#08070b", inkW: o.ink ? Math.max(5, o.inkW ?? 0) : o.inkW, rim: undefined, shade: undefined, soft: 0, tex: 0, add: 0 });
  return {
    with: (f, draw) => P.with(f, draw),
    fill: (pts, o = {}) => { if (!o.add && !o.soft) P.fill(pts, tone(o)); },
    line: (pts, w, col, o = {}) => P.line(pts, w, flip(col), { ...o, soft: 0, add: 0 }),
  };
}

// rooms folding shut over her, seen from the floor: beams running up to one point, boxes hanging, lanterns swinging
export function overhead(P, t, a) {
  const vx = 700, vy = -330;
  for (let i = 0; i < 11; i++) {
    const x = -420 + i * 212;
    P.fill(q([[vx + (x - vx) * 0.12, vy + 1100 * 0.12], [x - 26, 780], [x + 26, 780]]), { col: i % 2 ? "#2c2933" : "#57535f", ink: INK, inkW: 4, wob: 0.3 });
  }
  for (const [y, w] of [[36, 6], [140, 10], [300, 16], [520, 24]]) P.line([[-200, y + 60], [vx, y - 40], [1480, y + 70]], [w, w * 0.6, w], INK, { wob: 0.3 });
  const rooms = [[120, 130, 118, 0.62], [1150, 120, 128, -0.55], [396, 40, 78, 2.86], [1000, -6, 66, 3.5], [30, 430, 100, 1.45], [1270, 440, 110, -1.5], [640, -10, 58, 3.1], [262, 300, 56, 0.9]];
  rooms.forEach(([x, y, s, turn], i) => oddRoom(P, x, y + 26 * a, s, turn + (i % 2 ? -0.35 : 0.35) * a, outBack(ramp(i * 0.035, 0.22 + i * 0.035, a)), i % 3 ? 1 : 0));
  for (const [x, y, r, i] of [[268, 150, 30, 0], [1062, 250, 36, 1], [880, 70, 20, 2], [470, 110, 18, 3]]) lantern(P, x, y, r, 0.9 * Math.sin(t * 7 + i * 2));
}

// looking straight down the folded house: walls and doors falling away on every side of one small square of floor
export function below(P, t, a) {
  const cx = 640, cy = 420, box = (w, h) => q([[cx - w, cy - h], [cx + w, cy - h], [cx + w, cy + h], [cx - w, cy + h]]);
  const cols = ["#15121c", "#2c2933", "#57535f", "#a7a4ae"];
  [[900, 620], [640, 440], [440, 305], [310, 215]].forEach(([w, h], i) => {
    P.fill(box(w, h), { col: cols[i], ink: INK, inkW: 6, wob: 0.3, step: 60 });
    const n = 4 - (i >> 1), slide = 40 * a * (i % 2 ? 1 : -1);
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) / n, x = cx - w + 2 * w * u + slide;
      oddRoom(P, x, cy - h + 46 - 4 * i, 62 - 9 * i, Math.PI + (x - cx) * 0.0006, 1, (i + j) % 2);
      oddRoom(P, x - 2 * slide, cy + h - 46 + 4 * i, 62 - 9 * i, (cx - x) * 0.0006, 1, (i + j + 1) % 2);
    }
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) oddRoom(P, cx + s * (w - 52 + 4 * i), cy + (j - 1) * h * 0.55 + slide * s, 62 - 9 * i, -s * 1.5708, 1, j % 2);
  });
  P.fill(box(232, 148), { col: "#efedf2", col2: "#b9b6c0", grad: [cx, cy - 112, cx, cy + 112], ink: INK, inkW: 5, wob: 0.3, step: 60 });
  for (let i = -2; i <= 2; i++) P.line(q([[cx + i * 80, cy - 148], [cx + i * 96, cy + 148]]), [2, 3], "#57535f", { wob: 0.2 });
  for (const y of [-58, 36]) P.line(q([[cx - 232, cy + y], [cx + 232, cy + y]]), [2, 2], "#57535f", { wob: 0.2 });
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.line(q([[cx + sx * 232, cy + sy * 148], [cx + sx * 760, cy + sy * 520]]), [3, 16], INK, { wob: 0.3 });
  for (let i = 0; i < 6; i++) { const x = 130 + 210 * i, y = i % 2 ? 140 : 660; lantern(P, x + 18 * Math.sin(t * 5 + i), y, 13 + 6 * hash(i), Math.sin(t * 6 + i)); }
}

// what is left of him: a doll folded from one square, in two tones per facet, with his bristles and flat paper headband tails
export function paperDoll(P, x, y, th, s = 1) {
  if (s <= 0.02) return;
  const c = Math.cos(th), n = Math.sin(th), at = (pts) => pts.map(([u, v]) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, 1]);
  const face = (pts, col) => P.fill(at(pts), { col, ink: INK, inkW: 3.6, wob: 0.3 });
  // tails: folded strips, the underside showing at each fold
  face([[20, -38], [50, -50], [56, -38], [24, -28]], "#f6f4f8"); face([[50, -50], [86, -30], [80, -20], [56, -38]], "#aba7b5");
  face([[20, -32], [42, -16], [32, -10], [16, -24]], "#aba7b5"); face([[42, -16], [66, 8], [52, 12], [32, -10]], "#f6f4f8");
  face([[-16, -12], [0, -10], [0, 48], [-34, 58], [-18, 10]], "#57535f"); face([[16, -12], [0, -10], [0, 48], [34, 58], [18, 10]], "#24212c");
  face([[-16, -12], [-52, 12], [-44, 26], [-18, 10]], "#3b3744"); face([[16, -12], [52, 12], [44, 26], [18, 10]], "#17151e");
  face([[0, -12], [-16, -12], [0, 24]], "#f6f4f8"); face([[0, -12], [16, -12], [0, 24]], "#aba7b5");
  face([[-8, 20], [0, 30], [8, 20], [0, 38]], M.VERMILION);
  face([[-24, -30], [-36, -52], [-18, -48], [-20, -74], [-4, -56], [6, -80], [2, -30]], "#3d3949");
  face([[2, -30], [6, -80], [12, -56], [32, -72], [24, -48], [40, -48], [24, -30]], "#17151e");
  face([[-18, -30], [0, -30], [0, -13], [-12, -13]], "#a7a3b1"); face([[0, -30], [18, -30], [12, -13], [0, -13]], "#77737f");
  face([[-27, -40], [0, -42], [0, -28], [-25, -28]], "#f6f4f8"); face([[0, -42], [27, -40], [25, -28], [0, -28]], "#d3d1d9");
}

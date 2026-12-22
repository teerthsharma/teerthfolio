// MIRAGE's smaller set pieces: the pup's change on the sheet, the rooms seen from below and from above, the paper doll left
// of the attacker, and the inverted pen of the impact frames.
import * as M from "./mirage.js";
import { lantern, oddRoom } from "./mirage-room.js";
import { hash, outBack, outCubic, ramp } from "../fx.js";
import { rgb } from "../painter.js";

const INK = "#08070b";
const q = (pts) => pts.map(([x, y]) => [x, y, 1]);

const ring = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// the pup as the plate has it: eyes closed, pink cheeks, blue flippers. The last drawing of the way back
export function platePup(P) {
  const line = "#2e3054", o = { ink: line, inkW: 2.6, wob: 0.3 };
  P.fill([[570, 676], [636, 668], [716, 690], [660, 686], [600, 692]], { col: "#7fa9c9", a1: 0.55, wob: 0.3 });
  P.fill([[614, 640], [586, 650], [560, 660], [573, 664], [606, 658], [624, 650]], { col: "#5b7fc4", ...o });
  P.fill([[622, 640], [668, 626], [680, 640], [678, 668], [660, 676], [636, 668]], { col: "#f4f4fb", shade: "#aebbe0", shadeW: 16, ...o });
  P.fill(ring(640, 620, 37, 36, 16), { col: "#fbf3ea", shade: "#b9c4e8", shadeW: 10, ...o });
  P.fill([[653, 656], [664, 652], [674, 668], [677, 688], [668, 686], [655, 668]], { col: "#5b7fc4", ...o });
  for (const [x, y] of [[622, 616], [661, 620]]) P.line([[x - 8, y - 1], [x, y + 3], [x + 8, y]], [2, 3.4, 2], line);
  for (const [x, y] of [[615, 627], [665, 632]]) P.fill(ring(x, y, 6, 5), { col: "#f59aa6", a1: 0.8, wob: 0 });
  P.fill(ring(642, 620, 5, 4), { col: "#1b1a2e", wob: 0 });
  P.line([[630, 629], [636, 635], [642, 628], [648, 636], [654, 630]], [2, 3.4, 2.4, 3.4, 2], line);
}
// the fold that hides the swap: two paper leaves wrapped round whoever is changing, a vermilion seam, then her hair tied round
export function parcel(P, w, h, wraps = 0) {
  const x = 637, y = 708, top = y - h, o = { ink: INK, inkW: 4, wob: 0.3 };
  P.fill(q([[x - w, y - h * 0.16], [x - w * 0.66, top + h * 0.12], [x + w * 0.12, top], [x + w * 0.4, y], [x - w * 0.62, y + 8]]), { ...o, col: "#f6f4f8" });
  P.fill(q([[x + w, y - h * 0.22], [x + w * 0.66, top + h * 0.07], [x - w * 0.16, top + h * 0.2], [x - w * 0.34, y], [x + w * 0.64, y + 8]]), { ...o, col: "#c4c1cc" });
  P.fill(q([[x + w, y - h * 0.22], [x + w * 0.34, y - h * 0.34], [x + w * 0.1, y], [x + w * 0.64, y + 8]]), { ...o, col: "#8f8b99" });
  P.line(q([[x - w * 0.16, top + h * 0.2], [x - w * 0.34, y]]), [8, 8], M.VERMILION, { wob: 0.3 });
  for (let i = 0; i < wraps; i++) {
    const v = y - h * (0.3 + 0.32 * i), s = i % 2 ? -1 : 1, band = [[x - s * w * 1.08, v + 24], [x, v + 8], [x + s * w * 1.02, v - 26]];
    P.line(band, [20, 27, 17], INK, { wob: 0.3 });
    P.line(band, [3, 4, 2], "#cfd0dc", { wob: 0.3 });
    P.line([band[2], [x + s * w * 1.4, v - 34], [x + s * w * 1.55, v - 4]], [15, 9, 0], INK, { wob: 0.3 });
  }
}
// the leaves peeled open and falling flat behind what was inside; u 0 standing .. 1 down
export function petals(P, u) {
  const x = 637, y = 708, o = { ink: INK, inkW: 4, wob: 0.3 };
  for (const [s, a, b] of [[-1, "#f6f4f8", "#c4c1cc"], [1, "#c4c1cc", "#8f8b99"]]) {
    const at = (dx, dy) => [x + s * dx, y + dy];
    P.fill(q([at(20, 6), at(150 + 70 * u, -250 + 210 * u), at(230 + 80 * u, -110 + 100 * u), at(120, 14)]), { ...o, col: a });
    P.fill(q([at(20, 6), at(230 + 80 * u, -110 + 100 * u), at(120, 14)]), { ...o, col: b });
    P.line(q([at(24, 2), at(150 + 70 * u, -250 + 210 * u)]), [7, 2], M.VERMILION, { wob: 0.3 });
  }
}
// stages 2 and 3: standing, the body and robe stretching; 4: nearly her
export function change(P, t, stage) {
  const q = { t, x: 637, wind: 0.4, stream: 0, lift: 0, tie: false };
  const d = [{ y: 696, h: 350, headK: 0.92, squat: 0.56, wide: 1.22, length: 640, shut: 0.45 }, { y: 682, h: 470, headK: 0.68, squat: 0.76, wide: 1.12, length: 900, shut: 0.4 }, { y: 668, h: 565, headK: 0.5, squat: 0.92, wide: 1.04, length: 1200, shut: 0.3 }][stage - 2];
  M.figure(P, { ...q, ...d });
}
// a new drawing lands squeezed for two frames, as a fold snapping open
export const snap = (P, age, draw) => {
  const u = 1 - Math.min(1, Math.max(0, age / 0.083));
  P.with((x, y) => [637 + (x - 637) * (1 - 0.22 * u), 696 + (y - 696) * (1 + 0.14 * u)], draw);
};

// drawn over the plate, at the pup: the leaves close round it, the parcel stretches, and she unfolds out of it
export const STAGES = [1.18, 1.26, 1.34, 1.42, 1.5, 1.64, 1.78];
export function pupWakes(P, t) {
  let stage = -1;
  while (stage < STAGES.length - 1 && t >= STAGES[stage + 1] - 1e-6) stage++;
  const drawing = [
    () => { for (const s of [-1, 1]) P.fill(q([[637 + s * 112, 690], [637 + s * 84, 560], [637 + s * 40, 588], [637 + s * 30, 716], [637 + s * 80, 718]]), { col: s < 0 ? "#f6f4f8" : "#c4c1cc", ink: INK, inkW: 4, wob: 0.3 }); },
    () => parcel(P, 96, 158),
    () => parcel(P, 86, 250, 1),
    () => parcel(P, 90, 350, 2),
    () => { petals(P, 0); change(P, t, 2); },
    () => { petals(P, 0.8); change(P, t, 3); },
  ][stage];
  if (drawing) snap(P, t - STAGES[stage], drawing);
  // the crease runs up the body before anything moves
  const run = stage < 0 ? outCubic(ramp(1.02, 1.16, t)) : 0;
  if (run > 0) {
    const line = [[643, 0], [634, 0.35], [645, 0.65], [637, 1]].map(([x, u]) => [x, 700 - 52 * run * (1 - u), 1]);
    P.line(line, [2, 7, 7, 2], "#ffffff", { wob: 0.2 });
    P.line(line, [1, 3.4, 3.4, 1], M.VERMILION, { wob: 0.2 });
  }
}

// every colour turned to paper or ink: what stands behind her in an impact frame
export function inverted(P) {
  const flip = (c) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b > 0.4 ? "#08070b" : "#f7f5f8"; };
  // outlines stay ink: a black cabinet turned to paper must keep its shape
  const tone = (o) => ({ ...o, col: flip(o.col ?? "#000000"), col2: undefined, ink: o.ink && "#08070b", inkW: o.ink ? Math.max(5, o.inkW ?? 0) : o.inkW, rim: undefined, shade: undefined, soft: 0, tex: 0, add: 0 });
  return {
    base: P,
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

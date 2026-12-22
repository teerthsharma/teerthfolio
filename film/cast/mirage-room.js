// What MIRAGE keeps: the room behind the white hall, rooms inside rooms, and the tall stack with its hidden gap.
import { clamp, hash, outBack, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";
import { VERMILION } from "./mirage.js";

const INK = "#08070b";
const q = (pts) => pts.map(([x, y]) => [x, y, 1]);
const flat = (P, pts, o) => P.fill(q(pts), { wob: 0.3, step: 60, ...o });
const stroke = (P, pts, w, col, o) => P.line(q(pts), [w, w], col, { wob: 0.2, step: 60, ...o });

// ---- the room: a corridor of doorways in perspective. Value runs from black near the lens to white far off
const F = 430, W = 3.7, C = -2.8, H = 2.0;
const DEPTH = [2.5, 3.6, 5.0, 7.0, 9.8, 14];
const OPEN = [2.55, 2.25, 2.05, 1.85, 1.65, 1.45];
const WALL = ["#0c0a11", "#17151d", "#2c2933", "#57535f", "#8f8c96", "#cfcdd3"];
const PAPER = ["#26232d", "#3b3843", "#66626e", "#a7a4ae", "#dcdadf", "#f6f5f7"];
const EDGE = ["#f4f2f6", "#e4e2e8", "#d8d6dc", "#f4f2f6", INK, INK];

// a paper lantern on its cord
export function lantern(P, x, y, r, sway) {
  const X = x + sway * r * 0.6;
  P.line([[x, y - r * 4.5, 1], [X, y - r * 1.4, 1]], [r * 0.09, r * 0.09], INK);
  P.fill([[X - r * 3, y - r * 2], [X + r * 3, y - r * 2], [X + r * 3, y + r * 2.4], [X - r * 3, y + r * 2.4]], { col: [0.16, 0.16, 0.17], add: 1, soft: r * 2.6, a1: 0.7, wob: 0 });
  P.fill([[X - r * 0.55, y - r * 1.3], [X + r * 0.55, y - r * 1.3], [X + r, y - r * 0.4], [X + r, y + r * 0.6], [X + r * 0.55, y + r * 1.4], [X - r * 0.55, y + r * 1.4], [X - r, y + r * 0.6], [X - r, y - r * 0.4]], { col: "#f4f2ee", ink: INK, inkW: r * 0.14, shade: "#9d9aa6", shadeW: r * 0.7 });
  for (const v of [-0.7, -0.2, 0.35, 0.9]) P.line([[X - r * 0.96, y + v * r], [X, y + v * r + r * 0.16], [X + r * 0.96, y + v * r]], [r * 0.07, r * 0.07], "#4a4652");
  for (const v of [-1.45, 1.55]) flat(P, [[X - r * 0.62, y + v * r - r * 0.18], [X + r * 0.62, y + v * r - r * 0.18], [X + r * 0.62, y + v * r + r * 0.18], [X - r * 0.62, y + v * r + r * 0.18]], { col: INK, ink: "#d8d6dc", inkW: r * 0.06 });
}

// a room stuck to the wall at its own angle: three frames, each deeper than the last
export function oddRoom(P, cx, cy, s, a, u = 1, tone = 1) {
  if (u < 0.03) return;
  const c = Math.cos(a), sn = Math.sin(a);
  const box = (w, h, dx = 0, dy = 0) => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => { const X = (x + dx) * s * u, Y = (y + dy) * s; return [cx + X * c - Y * sn, cy + X * sn + Y * c]; });
  const cols = tone ? ["#e9e7ec", "#8d8995", "#1d1a24"] : ["#4a4654", "#24212b", "#c9c6cf"];
  flat(P, box(1, 1.2), { col: cols[0], ink: INK, inkW: 4, shade: "#77737f", shadeW: s * 0.3 });
  flat(P, box(0.72, 0.9, 0.04, 0.12), { col: cols[1], ink: INK, inkW: 3 });
  flat(P, box(0.42, 0.56, 0.1, 0.3), { col: cols[2], ink: INK, inkW: 2.4 });
  for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) stroke(P, [box(x, 0.9, 0, 0.1)[0], box(-x, 0.9, 0, 0.1)[3]], 1.4, INK, { a1: 0.55 });
  for (const y of [-0.5, 0, 0.5]) { const b = box(1, y, 0, 0); stroke(P, [b[2], b[3]], 1.6, INK, { a1: 0.5 }); }
  flat(P, box(1.18, 0.09, 0, -1.28), { col: INK, ink: "#cfcdd3", inkW: 1.6 });
}

// o: vx, vy vanishing point; dz dolly; at: when it starts to unfold (far end first); bursts: it slams open two doors at a time; t
export function room(P, { t = 0, vx = 640, vy = 290, dz = 0, at = -10, bursts = null } = {}) {
  const pt = (X, Y, Z) => { const k = F / Math.max(0.6, Z - dz); return [vx + X * k, vy + Y * k]; };
  const open = (i) => { const from = bursts ? bursts[2 - (i >> 1)] : at + (5 - i) * 0.11; return outBack(ramp(from, from + (bursts ? 0.13 : 0.34), t)); };
  // the shell stands up out of the floor first: walls hinge upward, the ceiling comes down
  const shell = ramp(at, at + 0.4, t), top = mix(H, C, outBack(shell)), drop = (1 - outCubic(shell)) * 520;
  const roof = (X, Z) => { const [x, y] = pt(X, C, Z); return [x, y - drop]; };
  // the far end: one lit door, the only colour
  const far = (x, y) => pt(x, y === H ? H : mix(H, y, outCubic(shell)), 19);
  flat(P, [far(-W, C), far(W, C), far(W, H), far(-W, H)], { col: "#f2f1f4" });
  flat(P, [far(-1.5, -2.2), far(1.5, -2.2), far(1.5, H), far(-1.5, H)], { col: VERMILION, ink: INK, inkW: 4 });
  for (const x of [-0.75, 0, 0.75]) stroke(P, [far(x, -2.2), far(x, H)], 2.4, INK);
  for (const y of [-1.2, -0.2, 0.9]) stroke(P, [far(-1.5, y), far(1.5, y)], 2.4, INK);
  // floor, ceiling, side walls: black lacquer borders running to the point
  const near = 1.4 + dz;
  flat(P, [pt(-W, H, near), pt(W, H, near), pt(W, H, 19), pt(-W, H, 19)], { a1: ramp(at, at + 0.3, t), col: "#dedce2", col2: "#1b1922", grad: [vx, vy + 40, vx, 720], hard: 0.4, tex: 0.2 });
  flat(P, [roof(-W, near), roof(W, near), roof(W, 19), roof(-W, 19)], { col: "#9a97a2", col2: "#08070b", grad: [vx, vy - 30, vx, 20], tex: 0.2 });
  for (const s of [-1, 1]) flat(P, [pt(s * W, top, near), pt(s * W, H, near), pt(s * W, H, 19), pt(s * W, top, 19)], { col: "#b9b6c0", col2: "#100e16", grad: [vx + s * 40, vy, vx + s * 560, vy], tex: 0.2 });
  for (let x = -3; x <= 3; x++) { stroke(P, [pt(x * 1.2, H, near), pt(x * 1.2, H, 19)], 3.4, INK, { a1: 0.75 }); stroke(P, [roof(x * 1.2, near), roof(x * 1.2, 19)], 2.4, "#cfcdd3", { a1: 0.35 }); }
  for (const Z of [2.9, 4.2, 5.9, 8.2, 11.6, 16]) { stroke(P, [pt(-W, H, Z), pt(W, H, Z)], 90 / (Z - dz), INK, { a1: 0.6 }); stroke(P, [roof(-W, Z), roof(W, Z)], 150 / (Z - dz), INK); }
  for (const s of [-1, 1]) for (const y of [-1.4, 0, 1.2]) if (y >= top) stroke(P, [pt(s * W, y, near), pt(s * W, y, 19)], 3, INK, { a1: 0.8 });

  for (let i = 5; i >= 0; i--) {
    const u = open(i), Z = DEPTH[i];
    if (u < 0.03 || Z - dz < 0.7) continue;
    const k = F / (Z - dz), ink = clamp(k * 0.03, 1.4, 5);
    const lintel = mix(C, -1.95, u);
    for (const s of [-1, 1]) {
      const x = s * mix(W, OPEN[i], u), tall = 1 + 0.22 * (1 - u);
      const wall = [pt(s * W, C, Z), pt(x, C * tall, Z), pt(x, H * tall, Z), pt(s * W, H, Z)];
      flat(P, wall, { col: WALL[i], ink: INK, inkW: ink, tex: 0.25 });
      // the sliding paper door set in it, with its lattice
      const a = mix(s * W, x, 0.12), b = mix(s * W, x, 0.9);
      flat(P, [pt(a, -1.7, Z), pt(b, -1.7, Z), pt(b, 1.6, Z), pt(a, 1.6, Z)], { col: PAPER[i], col2: WALL[i], grad: [...pt(b, 1.6, Z), ...pt(a, -1.7, Z)], ink: INK, inkW: ink });
      for (let j = 1; j < 4; j++) stroke(P, [pt(mix(a, b, j / 4), -1.7, Z), pt(mix(a, b, j / 4), 1.6, Z)], ink * 0.7, INK, { a1: 0.85 });
      for (let j = 1; j < 7; j++) stroke(P, [pt(a, mix(-1.7, 1.6, j / 7), Z), pt(b, mix(-1.7, 1.6, j / 7), Z)], ink * 0.55, INK, { a1: 0.7 });
      stroke(P, [pt(x, C * tall, Z), pt(x, H * tall, Z)], ink * 1.3, EDGE[i]);
    }
    const x = mix(W, OPEN[i], u);
    flat(P, [pt(-x, C, Z), pt(x, C, Z), pt(x, lintel, Z), pt(-x, lintel, Z)], { col: WALL[i], ink: INK, inkW: ink });
    for (let j = -5; j <= 5; j++) stroke(P, [pt(j * x / 6, C, Z), pt(j * x / 6, lintel - 0.16, Z)], ink * 1.1, i < 3 ? "#6f6b79" : INK);
    stroke(P, [pt(-x, lintel, Z), pt(x, lintel, Z)], ink * 1.4, EDGE[i]);
  }
  // the rooms that hang where walls should be
  const ou = (j) => { const from = bursts ? bursts[j >> 1] + 0.04 : at + 0.45 + j * 0.09; return outBack(ramp(from, from + (bursts ? 0.14 : 0.35), t)); };
  oddRoom(P, vx - 540, vy - 200, 78, 0.55 + 0.02 * Math.sin(t), ou(0));
  oddRoom(P, vx + 556, vy - 170, 90, -0.42, ou(1));
  oddRoom(P, vx - 320, vy - 262, 46, -2.85, ou(2), 0);
  oddRoom(P, vx + 330, vy - 270, 56, 3.02, ou(3), 0);
  oddRoom(P, vx - 590, vy + 150, 52, 1.5708, ou(4), 0);
  oddRoom(P, vx + 600, vy + 170, 60, -1.5708, ou(5), 0);
  for (const [X, Z, j] of [[-1.7, 3.2, 0], [1.7, 3.2, 1], [-1.45, 6, 2], [1.45, 6, 3], [-1.2, 11, 4], [1.2, 11, 5]]) {
    if (open(j < 2 ? 0 : j < 4 ? 2 : 4) < 0.5 || Z - dz < 1.4) continue;
    const [x, y] = pt(X, -1.35, Z);
    lantern(P, x, y, 70 / (Z - dz), 0.12 * Math.sin(t * 2.1 + j * 1.7));
  }
}

// ---- the stack: nine boxes of sixteen, two of them hollow. Folded flat, seven stand: 144 down to 112
export const UNIT = 58;
const HOLLOW = [3, 4], DEEP = UNIT * 1.45; // the empty boxes are the deep ones
const DIGITS = {
  1: [[0.12, 0.34], [0.55, 0], [0.55, 1.5]],
  2: [[0.05, 0.4], [0.24, 0.05], [0.68, 0], [0.94, 0.3], [0.86, 0.68], [0.04, 1.5], [1, 1.5]],
  4: [[0.72, 1.5], [0.72, 0], [0, 1.02], [1, 1.02]],
};
// open: the hollow fronts swing aside; fold: the two empty boxes are flung out of the stack (0..1); drop: the rest fall into
// the gap; glow: light on the gap; count: the figure on the slip hung from the top box
export function stack(P, { x = 800, y = 660, open = 0, fold = 0, drop = 1, glow = 0, count = 144, t = 0 } = {}) {
  const w = 108, side = [56, -26];
  let base = y;
  flat(P, [[x - 170, y + 10], [x + 110, y - 12], [x + 240, y + 26], [x - 60, y + 52]], { col: INK, a1: 0.45, soft: 18 });
  for (let i = 0; i < 9; i++) {
    const hollow = HOLLOW.includes(i), h = hollow ? DEEP : UNIT, top = base - h;
    const lean = (i - 4) * 0.8 * Math.sin(t * 2 + i) * (1 - fold) * open;
    const X = x + lean, wi = w - i * 2.2;
    const front = [[X - wi, top], [X + wi, top], [X + wi, base], [X - wi, base]];
    const flank = [[X + wi, top], [X + wi + side[0], top + side[1]], [X + wi + side[0], base + side[1]], [X + wi, base]];
    const box = () => {
      flat(P, flank, { col: "#2c2935", col2: "#0f0d14", grad: [X + wi, top, X + wi + side[0], base], ink: INK, inkW: 4, rim: "#d8d6de", rimW: 4, rimDir: [1, 0] });
      flat(P, front, { col: "#141219", ink: INK, inkW: 4.4, rim: "#f4f2f6", rimW: 4, rimDir: [-0.4, -1] });
      const panel = [[X - wi + 14, top + 9], [X + wi - 14, top + 9], [X + wi - 14, base - 9], [X - wi + 14, base - 9]];
      if (hollow && open > 0.02) {
        flat(P, panel, { col: "#020103", ink: "#f4f2f6", inkW: 2.6 });
        P.fill([[X - wi * 0.7, base - 12], [X, top + 16], [X + wi * 0.7, base - 12]], { col: [1.5, 1.5, 1.65], add: 1, soft: 20, a1: glow * 0.55, clip: q(panel), wob: 0 });
        // the two doors swing out
        const d = (wi - 14) * Math.cos(open * 2.2), lift = 18 * Math.sin(open * 2.2);
        for (const s of [-1, 1]) flat(P, [[X + s * (wi - 14), top + 9], [X + s * (wi - 14 - d), top + 9 - lift], [X + s * (wi - 14 - d), base - 9 + lift], [X + s * (wi - 14), base - 9]], { col: s < 0 ? "#f1eff3" : "#a19dab", ink: INK, inkW: 3 });
      } else {
        flat(P, panel, { col: i % 2 ? "#e9e7ed" : "#f7f6f8", col2: "#aeaab7", grad: [X - 20, top, X + wi, base + 30], hard: 0.7, jag: 4, ink: INK, inkW: 2.4, tex: 0.25 });
        stroke(P, [[X, top + 9], [X, base - 9]], 3, INK);
        for (const s of [-1, 1]) flat(P, [[X + s * 10, top + h / 2 - 8], [X + s * 16, top + h / 2], [X + s * 10, top + h / 2 + 8], [X + s * 4, top + h / 2]], { col: INK });
        for (const v of [0.3, 0.72]) stroke(P, [[X - wi + 24, top + h * v], [X - wi + 58, top + h * v - 2]], 1.6, "#8b8794");
      }
    };
    if (!hollow || fold <= 0) box();
    else if (fold < 1) {
      // flung out whole, tumbling
      const e = 1 - (1 - fold) ** 3, j = i - HOLLOW[0], cx = X, cy = top + h / 2, th = (j ? -3.4 : 2.6) * e, c = Math.cos(th), s = Math.sin(th);
      P.with((px, py) => [cx + (px - cx) * c - (py - cy) * s + [640, 330][j] * e, cy + (px - cx) * s + (py - cy) * c - [60, 560][j] * e], box);
    }
    // the boxes over the gap hang in the air a moment before they fall
    base = hollow && fold > 0 ? (i === HOLLOW[1] ? base - HOLLOW.length * DEEP * (1 - drop) : base) : top;
  }

  // the count, on a slip hung beside the top box: it rides the stack down
  const sx = x + w + 140, sy = base + 40;
  stroke(P, [[x + w, base], [sx - 80, sy]], 4, "#e9e7ed");
  flat(P, [[sx - 86, sy - 48], [sx + 86, sy - 48], [sx + 86, sy + 48], [sx - 86, sy + 48]], { col: "#f8f6f3", ink: INK, inkW: 5, rim: VERMILION, rimW: 8, rimDir: [0, -1] });
  [...String(count)].forEach((ch, j) => P.line(DIGITS[ch].map(([u, v]) => [sx + (j - 1) * 50 + (u - 0.5) * 30, sy + (v - 0.75) * 46, 1]), [10, 11, 9], INK, { wob: 0.3 }));
  const wi = w - 20;
  flat(P, [[x - wi - 12, base], [x + wi + 12, base], [x + wi + 70, base - 27], [x - wi + 46, base - 27]], { col: "#4a4655", ink: INK, inkW: 4, rim: "#f4f2f6", rimW: 5, rimDir: [0, -1] });
}

// scraps of paper thrown from a point
export function flakes(P, age, x, y, n, speed, seed = 0, r0 = 0) {
  if (age < 0 || age > 1.6) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, v = speed * (0.3 + hash(i + seed + 40)), d = v * (1 - Math.exp(-age * 3)) / 2.4, r = (6 + 16 * hash(i + seed + 80)) * (1 - age / 1.7), th = a + age * 7 * (hash(i + 3) - 0.5), flipk = Math.cos(age * 9 + i);
    const X = x + Math.cos(a) * d + Math.sign(Math.cos(a)) * r0, Y = y + Math.sin(a) * d * 0.7 + 150 * age * age;
    const p = [[1, 0], [0, 0.7], [-1, 0], [0, -0.7]].map(([u, v2]) => [X + r * (u * Math.cos(th) - v2 * flipk * Math.sin(th)), Y + r * (u * Math.sin(th) + v2 * flipk * Math.cos(th)), 1]);
    P.fill(p, { col: i % 11 === 0 ? VERMILION : flipk > 0 ? "#f6f4f8" : "#9c99a6", ink: INK, inkW: 1.8, wob: 0 });
  }
}

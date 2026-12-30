// The small folk of the red-dream film, drawn on the sheet: the playable pup, the sleepers and their dreams, the pale roots, the
// threads from the moon, and the old ghost's two flippers.
import { clamp, hash, outBack } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { oval } from "./hero-kit.js";
import { BODY, LEFT, RIGHT } from "./returner-pup.js";
import { marks } from "./two-meteors-seal.js";

const LINE = "#27305a";
export const EYES = [[637, 528], [689, 528]];

const fin = (P, q) => P.fill(q, { col: "#8fabd4", col2: "#5a7aa8", grad: [q[0][0], q[0][1], q[2][0], q[2][1] + 8], hard: 0.6, ink: LINE, inkW: 2.4, rim: "#d6e8ff", rimW: 2.4, rimDir: [0, -1] });

export function pupHead(P, { open = 1, red = 0, fierce = 0, look = [0, 0], t = 0, fine = false } = {}) {
  const head = oval(659, 527, 47, 45, 32);
  P.fill(head, { col: "#f4e7d6", col2: "#d5ddee", grad: [655, 522, 664, 572], hard: 0.7, ink: LINE, inkW: fine ? 1.1 : 2.6, rim: "#ffffff", rimW: 3, rimDir: [-0.6, -0.8] });
  P.fill(oval(659, 478, 56, 27, 24), { clip: head, col: "#8fb4e4", soft: 10, a1: 0.95 });
  if (fine) for (let i = 0; i < 150; i++) { const a = hash(i) * 6.283, k = 0.4 + 0.6 * Math.sqrt(hash(i + 7)), x = 659 + 46 * k * Math.cos(a), y = 527 + 44 * k * Math.sin(a); if (EYES.every(([ex, ey]) => Math.hypot(x - ex, y - ey) > 13)) P.line([[x, y], [x + 2.6 * Math.cos(a), y + 2.6 * Math.sin(a) + 1.4]], [0, 0.55, 0], "#8da4cc", { a1: 0.7, wob: 0 }); }
  EYES.forEach(([x, y], s) => {
    if (open < 0.12) {
      P.line([[x - 9.5, y - 1], [x - 4, y + 3], [x, y + 4], [x + 4, y + 3], [x + 9.5, y - 1]], [0.8, 2.6, 3, 2.6, 0.8], LINE, { wob: 0 });
      P.line([[x - 6, y - 5], [x, y - 3.4], [x + 6, y - 5]], [0, 1, 0], LINE, { a1: 0.6, wob: 0 });
      return;
    }
    const ey = oval(x, y, 9.8, 9.2 * open, 24);
    P.fill(ey, { col: red > 0 ? mixc("#20232c", "#e0121e", red) : "#20232c", col2: red > 0 ? mixc("#0d0a18", "#4a0208", red) : "#0d0a18", grad: [x, y + 6, x, y - 6], ink: LINE, inkW: fine ? 0.8 : 1.4, wob: 0 });
    const c = [x + look[0], y + look[1]];
    if (red < 0.5) P.fill(oval(c[0], c[1] + 3.6 * open, 6.4, 3.4 * open, 16), { clip: ey, col: "#47639a", soft: 1.4, wob: 0 });
    else {
      P.fill(oval(c[0], c[1], 8.2, 8.2 * open, 28), { clip: ey, col: "#ff1420", col2: "#a0040c", grad: [c[0], c[1] + 6, c[0], c[1] - 5], ink: "#2a0004", inkW: 0.7, wob: 0 });
      P.fill(oval(c[0], c[1], 2, 2, 12), { clip: ey, col: "#12040a", wob: 0 });
      P.line(Array.from({ length: 25 }, (_, i) => [c[0] + 5.2 * Math.cos(i * 0.2618), c[1] + 5.2 * Math.sin(i * 0.2618)]), [0.4, 0.4], "#2a0004", { clip: ey, wob: 0 });
      for (let k = 0; k < 3; k++) { const a = k * 2.094 + t * 7 * (s ? -1 : 1), at = (b, d) => [c[0] + d * Math.cos(b), c[1] + d * Math.sin(b)]; P.fill(oval(...at(a, 5.2), 1.8, 1.8, 12), { clip: ey, col: "#12040a", wob: 0 }); P.line([at(a, 5.2), at(a - 0.45, 6.5), at(a - 0.9, 6.6)], [3.2, 2, 0], "#12040a", { clip: ey, wob: 0 }); }
    }
    P.fill(oval(c[0] - 3.4, c[1] - 3.6 * open, 2.4, 2.1 * open, 10), { col: [1.35, 1.35, 1.4], wob: 0 });
    P.fill(oval(c[0] + 3.8, c[1] + 3.4 * open, 1.1, 1.1 * open, 8), { col: red > 0.5 ? [1.8, 0.6, 0.5] : "#c8d4f4", wob: 0 });
    P.line([[x - 9.8, y - 2], [x - 5, y - 8.6 * open], [x + 2, y - 9.4 * open], [x + 9.8, y - 3]], [1, 2.2, 2.2, 1], LINE, { wob: 0 });
    if (red > 0.5) P.fill(oval(x, y, 17, 13, 16), { col: [0.5, 0.01, 0.02], add: 1, soft: 9, a1: red, wob: 0 });
  });
  if (fierce > 0) for (const s of [0, 1]) { const [x, y] = EYES[s], d = s ? -1 : 1; P.line([[x - 11 * d, y - 17 - fierce], [x, y - 13.5], [x + 10 * d, y - 13 + 3.5 * fierce]], [1, 3.6, 1.4], LINE, { a1: fierce, wob: 0 }); }
  for (const x of [631, 694]) { if (!fine) P.fill(oval(x, 543, 8, 7.4, 16), { col: "#f6e6da", ink: LINE, inkW: 1.2 }); P.fill(oval(x, 543, fine ? 8 : 5, fine ? 5.6 : 4.6, 16), { col: "#f7909f", a1: 0.9 * (1 - 0.5 * fierce), soft: 2.4 }); }
  for (const x of [652.5, 669.5]) P.fill(oval(x, 543.5, 10, 8.4, 16), { col: "#f8ead6", ink: "#b9925e", inkW: fine ? 0.6 : 1.2 });
  P.line([[650, 549 + 2 * fierce], [655, 554], [661, 550], [667, 554], [672, 549 + 2 * fierce]], [1.4, 2.6, 2.1, 2.6, 1.4], LINE, { wob: 0 });
  P.fill(oval(662, 533, 6.6, 5.4, 16), { col: "#14101c", wob: 0 });
  P.fill(oval(660, 531.2, 1.8, 1.4, 8), { col: "#e8ecfa", wob: 0 });
  for (const [x, y] of [[647, 541], [650, 546.5], [646, 547], [671, 541], [675, 546.5], [676, 541]]) P.fill(oval(x, y, 0.9, 0.9, 6), { col: "#76614f", wob: 0 });
  for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { const x = d < 0 ? 645 : 677; P.line([[x, 543 + 3 * k], [x + d * 13, 541 + 4.4 * k], [x + d * 25, 542 + 6 * k]], [0.9, 0.7, 0], "#ffffff", { a1: 0.85, wob: 0 }); }
}

// what lies on black glass is seen again under it, faintly: a mirror about y = floor
export function faint(P, a) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => { if (!f.add && !f.soft) P.fill(q, { ...f, a1: (f.a1 ?? 1) * a, inkA: a, rim: undefined }); };
  D.line = (q, w, c, f = {}) => { if (!f.add) P.line(q, w, c, { ...f, a1: (f.a1 ?? 1) * a }); };
  return D;
}
export const mirrored = (P, floor, a, draw) => P.with((x, y) => [x, floor + (floor - y) * 0.8], () => draw(faint(P, a)));

export function pup(P, o = {}) {
  const { t = 0 } = o, breathe = 1 + 0.014 * Math.sin(t * 2.4);
  P.fill(oval(666, 593, 72, 13, 22), { col: "#000000", a1: 0.55, soft: 9, wob: 0 });
  P.with((x, y) => [x, 590 + (y - 590) * breathe], () => {
    fin(P, LEFT);
    fin(P, [[696, 556], [720, 552], [736, 538], [735, 556], [746, 566], [726, 568], [704, 570]]);
    P.fill(BODY, { col: "#d9e6f8", col2: "#93aed8", grad: [665, 540, 692, 580], hard: 0.6, ink: LINE, inkW: 2.6, rim: "#ffffff", rimW: 3, rimDir: [0.3, -1] });
    P.fill([[666, 514], [692, 516], [708, 532], [704, 544], [690, 532], [672, 528]], { clip: BODY, col: "#94b6e0", a1: 0.9, soft: 3 });
    fin(P, RIGHT);
    pupHead(P, o);
  });
}

const star = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, th = (i / (n * 2)) * 6.2832 - 1.5708; return [r * Math.cos(th), r * Math.sin(th), 1]; });
const ICONS = [
  [star(5, 1, 0.45)],
  [[[-0.85, 0, 1], [-0.3, -0.55], [0.35, -0.3], [0.55, 0, 1], [1, -0.5, 1], [0.95, 0.5, 1], [0.55, 0, 1], [0.35, 0.3], [-0.3, 0.55]]],
  [[[0.35, -0.9, 1], [-0.45, -0.7], [-0.9, 0], [-0.45, 0.7], [0.35, 0.9, 1], [-0.1, 0.45], [-0.25, 0], [-0.1, -0.45]]],
  [[[0, 0.85, 1], [-0.8, 0], [-0.75, -0.6], [-0.3, -0.75], [0, -0.35, 1], [0.3, -0.75], [0.75, -0.6], [0.8, 0]]],
  [oval(0, -0.55, 0.36, 0.42, 10), oval(0.55, -0.1, 0.42, 0.36, 10), oval(0.34, 0.55, 0.36, 0.36, 10), oval(-0.34, 0.55, 0.36, 0.36, 10), oval(-0.55, -0.1, 0.42, 0.36, 10)],
  [[[0, -0.95, 1], [0.55, -0.05], [0.6, 0.4], [0.35, 0.78], [0, 0.9], [-0.35, 0.78], [-0.6, 0.4], [-0.55, -0.05]]],
  [[[0, -0.95, 1], [0.7, 0, 1], [0, 0.95, 1], [-0.7, 0, 1]]],
  [star(8, 0.95, 0.6)],
  [[[-0.8, 0.7, 1], [-0.75, -0.2], [-0.1, -0.75], [0.85, -0.8, 1], [0.7, 0.2], [0.05, 0.65]]],
  [[[-1, 0.55, 1], [-0.45, -0.6, 1], [-0.05, 0, 1], [0.35, -0.85, 1], [1, 0.55, 1]]],
  [star(3, 0.95, 0.5)],
  [[[-0.6, -0.6, 1], [0.6, -0.6, 1], [0.6, 0.6, 1], [-0.6, 0.6, 1]]],
];
export const COLS = ["#ffc93c", "#2fd6c0", "#4aa8ff", "#7ed957", "#a877ff", "#ff8a3c", "#ff6fb5", "#c8e63c", "#3ce6ff", "#6c7bff", "#6cffb0", "#ffd9a0"];

const ring = (x, y, r, q = 0.9, n = 32) => Array.from({ length: n + 1 }, (_, j) => [x + r * Math.cos((j / n) * 6.2832), y + r * q * Math.sin((j / n) * 6.2832)]);
// a dream over a head: a cloud of its own colour. red 0..1 the moon's ring takes it; out 0..1 it goes dark; lit a flare of its own colour
export function dream(P, x, y, r, i, { t = 0, red = 0, out = 0, lit = 0, tail = [0.5, 1.35] } = {}) {
  const base = COLS[i % COLS.length], col = out > 0 ? mixc(base, "#2b2740", clamp(out * 2.2)) : base, Y = y + 0.05 * r * Math.sin(t * 2.1 + i * 1.7), size = 1 - 0.22 * out;
  const cloud = (k) => Array.from({ length: 48 }, (_, j) => { const a = (j / 48) * 6.2832, b = 1 + 0.085 * Math.abs(Math.sin(a * 4.5 + i)) + 0.02 * Math.sin(a * 3 + t * 2.6 + i); return [x + r * size * k * b * Math.cos(a), Y + r * size * k * 0.86 * b * Math.sin(a)]; });
  const ink = out > 0.5 ? "#100c1c" : mixc(col, "#10082a", 0.72);
  if (out < 1) P.fill(oval(x, Y, r * 1.9, r * 1.6, 20), { col: red > 0.5 ? "#ff1a20" : col, add: 1, soft: r * 0.9, a1: (0.22 + 0.4 * lit) * (1 - out), wob: 0 });
  for (const [u, s] of [[0.78, 0.17], [1, 0.1]]) P.fill(oval(x + r * tail[0] * u * size, Y + r * tail[1] * u * size, r * s, r * s * 0.9, 14), { col: red > 0.5 ? "#c00c18" : col, ink, inkW: r * 0.045, wob: 0.4 });
  const c = cloud(1);
  P.fill(c, { col: mixc(col, "#ffffff", 0.3 + 0.4 * lit), col2: mixc(col, "#241050", 0.32), grad: [x - r * 0.3, Y - r * 0.4, x + r * 0.4, Y + r * 0.7], hard: 0.75, ink, inkW: r * 0.07, rim: "#ffffff", rimW: r * 0.1, rimA: 1 - out, rimDir: [-0.6, -0.8] });
  const icon = ICONS[i % ICONS.length], k = r * 0.5 * size * (1 - red);
  if (k > 1) for (const q of icon) P.fill(q.map(([a, b, h]) => [x + a * k, Y + b * k, h]), { col: out > 0.3 ? "#17132a" : "#ffffff", ink: out > 0.3 ? "#100c1c" : ink, inkW: r * 0.05, wob: 0.3 });
  if (red > 0) {
    const R = r * 1.3 * red;
    P.fill(oval(x, Y, R, R * 0.9, 28), { clip: c, col: "#ff2a2e", col2: "#b00414", grad: [x, Y - r, x, Y + r], hard: 0.5, wob: 1.2 });
    const g = clamp(red * 1.5 - 0.4);
    if (g > 0) {
      for (const q of [0.28, 0.52, 0.76]) P.line(ring(x, Y, r * q * outBack(g)), [r * 0.055, r * 0.055], "#1c0006", { clip: c, wob: 0 });
      P.fill(oval(x, Y, r * 0.12 * g, r * 0.11 * g, 12), { col: "#1c0006", wob: 0 });
      marks(P, x, Y, r * 0.52, t * 2.4 + i, 3, r * 0.085 * g, "#1c0006", 0.95);
    }
    P.line([...c, c[0]], [r * 0.085, r * 0.085], [1.5, 0.55, 0.45], { a1: red, wob: 0.4 });
  }
}

const COATS = [["#eef3fc", "#b9c8e8"], ["#f7ecdc", "#cfb6a4"], ["#d5dcec", "#94a0c4"], ["#f3e6f0", "#bfa4c4"]];
export function sleeper(P, x, y, k, i, { t = 0, flip = 1, tint = 0 } = {}) {
  const [a0, b0] = COATS[i % COATS.length], lit = tint ? mixc(a0, "#ff6a6a", tint * 0.45) : a0, dk = tint ? mixc(b0, "#7a1030", tint * 0.65) : b0, br = 1 + 0.04 * Math.sin(t * 2.6 + i * 2.1);
  P.with((px, py) => [x + px * k * flip, y + py * k, k], () => {
    const o = { ink: LINE, inkW: 2.8 * k, rim: tint > 0.5 ? "#ff8a80" : "#ffffff", rimW: 3.4 * k, rimDir: [0, -1] };
    P.fill(oval(2, 2, 52, 9, 18), { col: "#000000", a1: 0.5, soft: 7 * k, wob: 0 });
    P.fill([[28, -12], [44, -22], [58, -32], [54, -17], [64, -10], [46, -8], [32, -4]], { col: dk, ...o });
    P.fill([[-34, -10], [-22, -36 * br], [6, -46 * br], [32, -36 * br], [46, -14], [34, -1], [0, 2], [-28, 0]], { col: lit, col2: dk, grad: [0, -34, 14, 0], hard: 0.55, ...o });
    P.fill(oval(-19, -26, 27, 25, 24), { col: lit, col2: dk, grad: [-24, -28, -8, 0], hard: 0.6, ...o });
    for (const ex of [-31, -7]) P.line([[ex - 6, -27], [ex - 2, -23.6], [ex + 2, -23.6], [ex + 6, -27]], [0.8, 2.4, 2.4, 0.8], LINE, { wob: 0 });
    for (const ex of [-38, -1]) P.fill(oval(ex, -17, 5, 3.2, 10), { col: "#f7909f", a1: 0.75, soft: 1.5 * k, wob: 0 });
    for (const ex of [-23, -14.5]) P.fill(oval(ex, -15, 6.4, 5, 10), { col: "#fbeed6", wob: 0 });
    P.fill(oval(-19, -19.5, 3.4, 2.4, 10), { col: "#20232c", wob: 0 });
    P.line([[-23, -12], [-19, -10.6], [-15, -12]], [0.6, 1.8, 0.6], LINE, { wob: 0 });
    P.fill([[-8, -8], [6, -12], [16, -4], [6, 3], [-6, 0]], { col: dk, ...o });
  });
}

// pale roots winding up round a sleeper. u 0..1 how far they have grown; half: the ones behind it or before it
export function roots(P, x, y, k, u, i, half) {
  if (u <= 0) return;
  const front = half === "front", bone = front ? "#d9c2a6" : "#8d718c", shade = front ? "#8c6a66" : "#584470";
  const limb = (q, w, o = 0.8) => { P.line(q, w.map((v) => (v ? v + 3 * k : 0)), "#24121f", { wob: o }); P.line(q, w, bone, { wob: o }); P.line(q.map(([a, b, c]) => [a + 1.4 * k, b + 1.8 * k, c]), w.map((v) => v * 0.38), shade, { wob: o }); };
  if (front) for (let j = 0; j < 4; j++) {
    const d = j % 2 ? 1 : -1, R = (26 + 30 * hash(i + j * 5)) * k * Math.min(1, u * 6), x0 = x + d * (34 + 7 * j) * k, y0 = y + (j % 3) * 5 * k;
    const at = (f, dy) => [x0 + d * R * f, y0 + dy * k];
    limb([[x0 - d * 16 * k, y0 - 18 * k], at(0, -3), at(0.45, 6 + 4 * hash(j + 3)), at(1, 3 + 8 * hash(j + i))], [14 * k, 11 * k, 6 * k, 0], 1.5);
  }
  for (let j = 0; j < 4; j++) {
    const ph = j * 1.6 + hash(i * 7 + j) * 1.4, turns = 3.4 + 1.6 * hash(j + i), top = (50 + 34 * hash(j * 3 + i)) * k, side = j % 2 ? 1 : -1;
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        const w = run.map((p) => p[3]);
        limb(run, w, 3);
        for (let m = 6; m < run.length - 2; m += 13) { const [a, b] = run[m], d = hash(m + j + i) > 0.5 ? 1 : -1, L = (8 + 10 * hash(m * 3 + j)) * k; limb([[a, b], [a + d * L * 0.7, b - L * 0.35], [a + d * L * 0.75, b - L]], [w[m] * 0.55, w[m] * 0.35, 0]); }
        for (let m = 1; m < run.length - 1; m += 2) { const [a, b] = run[m], v = w[m] * 0.45; P.line([[a - v * 0.4, b - v], [a + v * 0.2, b], [a - v * 0.1, b + v * 0.8]], [0, 1.5 * k, 0], "#4a2e38", { wob: 1 }); }
      }
      run = [];
    };
    for (let m = 0; m <= 40; m++) {
      const f = (m / 40) * u, th = ph + side * f * turns, R = (66 - 34 * f) * k;
      if ((Math.cos(th) > 0) === front) run.push([x + R * Math.sin(th) + side * 22 * k * (1 - f) ** 2, y + 12 * k - top * f + 9 * k * Math.cos(th), 0, Math.max(1.2, 13 * k * (1 - (m / 40) * 0.88) * (1 + 0.18 * Math.sin(m * 0.9 + j)))]); else flush();
    }
    flush();
  }
}

// a thread of the moon's light down to a dream. cut 0..1: parted at `at` of its length, the ends spring away
export function thread(P, x0, y0, x1, y1, { cut = 0, at = 0.55, t = 0, i = 0, col = [1.9, 0.22, 0.2], w = 2.6 } = {}) {
  const pt = (u) => [mix(x0, x1, u) + 8 * Math.sin(u * 9 + t * 3 + i) * Math.sin(u * 3.1416), mix(y0, y1, u)], seg = (a, b) => Array.from({ length: 10 }, (_, j) => pt(mix(a, b, j / 9)));
  const draw = (q) => { P.line(q, [w * 3, w * 3], col, { add: 1, soft: w * 2.4, a1: 0.22, wob: 0 }); P.line(q, [w, w], col, { wob: 0 }); };
  if (cut <= 0) return draw(seg(0, 1));
  if (cut >= 1) return;
  const e = 1 - (1 - cut) ** 3;
  draw(seg(0, at * (1 - e)).map(([x, y], j) => [x + 34 * e * Math.sin(j * 1.3 + i), y]));
  draw(seg(mix(at, 1, e * 0.9), 1).map(([x, y], j) => [x - 26 * e * Math.sin(j * 1.1 + i) * (1 - j / 9), y + 46 * cut * cut * (1 - j / 9)]));
}

const FUR = { col: "#aaa3ad", col2: "#5c5668", hard: 0.75, jag: 14, tex: 0.3, ink: "#140f1c", inkW: 6 };
export function flipper(P, side, { rim = "#ff5a50", tip = 0, cross = 0 } = {}) {
  const m = (q) => q.map(([x, y, c]) => [640 + side * x, y, c]);
  if (cross > 0) {
    const d = m([[34, 300], [6, mix(280, 222, cross)], [mix(20, -30, cross), mix(270, 168, cross)]]);
    P.line(d, [70, 58, 40], "#140f1c", { wob: 0.4 });
    P.line(d, [58, 46, 29], "#9c95a2", { wob: 0.4 });
    P.line(d.map(([x, y]) => [x + side * 11, y + 4]), [20, 15, 6], "#5c5668", { wob: 0.4 });
    P.fill(oval(d[2][0], d[2][1] - 6, 11, 16, 12), { col: "#4a3f52", col2: "#171020", grad: [d[2][0], d[2][1] - 20, d[2][0], d[2][1] + 8], ink: "#140f1c", inkW: 4 });
  }
  P.fill(m([[36, 560], [150, 520], [430, 760], [470, 900], [120, 900], [20, 700]]), { col: "#2c3562", col2: "#0c0e20", grad: [640 + side * 80, 560, 640 + side * 330, 760], hard: 0.8, ink: "#140f1c", inkW: 7, rim, rimW: 14, rimDir: [side, -0.4] });
  for (let k = 0; k < 4; k++) {
    P.fill(m([[24 + 46 * k, 548 + 58 * k, 1], [150 + 52 * k, 506 + 50 * k], [186 + 52 * k, 548 + 52 * k, 1], [62 + 46 * k, 604 + 60 * k, 1]]), { col: "#e2402e", col2: "#7c1016", grad: [640 + side * 60, 540 + 56 * k, 640 + side * 130, 600 + 56 * k], hard: 0.8, ink: "#140f1c", inkW: 6, rim: "#ffc0a0", rimW: 7, rimDir: [0, -1] });
    for (let j = 0; j < 4; j++) P.line(m([[58 + 46 * k + 30 * j, 552 + 58 * k - 9 * j], [68 + 46 * k + 30 * j, 570 + 58 * k - 9 * j]]), [4, 3], "#f6c9a0", { wob: 0.3 });
  }
  const blade = m([[3, 300 - tip, 1], [3, 500], [8, 566], [62, 588], [126, 552], [144, 478], [126, 388], [96, 316 - tip * 0.6], [58, 262 - tip], [24, 254 - tip]]);
  P.fill(blade, { ...FUR, grad: [640 + side * 20, 330, 640 + side * 130, 520], rim, rimW: 16, rimDir: [side, -0.3] });
  for (let k = 0; k < 3; k++) {
    const x = 22 + 32 * k, y = 270 + 15 * k * k + 8 * k - tip * (1 - k * 0.25);
    P.line(m([[x + 4, y + 118 + 8 * k], [x, y + 58], [x - 3, y + 20]]), [0, 4.4, 2], "#2c2636", { clip: blade, a1: 0.85 });
    P.fill(m([[x - 11, y + 14], [x - 7, y - 5], [x + 3, y - 15, 1], [x + 10, y], [x + 8, y + 16]]), { col: "#4a3f52", col2: "#171020", grad: [640 + side * x, y - 12, 640 + side * x, y + 14], ink: "#140f1c", inkW: 4, rim: "#d8ccdc", rimW: 4, rimDir: [-side, -1] });
  }
  for (let i = 0; i < 46; i++) { const x = 16 + 112 * hash(i + side * 3 + 3), y = 350 + 200 * hash(i + 40 + side); P.line(m([[x, y], [x + 6, y + 10], [x + 10, y + 24]]), [0, 2.2, 0], i % 4 ? "#4a4456" : "#d6d0da", { clip: blade, a1: 0.8 }); }
}

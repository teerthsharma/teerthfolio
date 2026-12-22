// The harbour city Beacon guards, in layers: far skyline, lighthouse and cranes, water, near gables and the roof he stands on.
// day 0 is the black storm, day 1 the same streets under the opened sky.
import { mixc } from "../painter.js";
import { hash } from "./seal-head.js";
import { INK, ring } from "./beacon-head.js";

const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);

function windows(P, x, y, w, h, seed, day, sx = 15, sy = 20, ww = 6, wh = 9) {
  for (let j = 0, v = y + 12; v < y + h - 12; v += sy, j++) for (let i = 0, u = x + 9; u < x + w - 10; u += sx, i++) {
    const r = hash(seed * 31 + i * 7 + j * 13);
    if (r < 0.62) continue;
    P.fill(box(u, v, ww, wh), { col: day > 0.5 ? "#2a3f8c" : r > 0.93 ? "#fff3b0" : "#f2a81c", wob: 0 });
  }
}

// far rows: blocks, gables, a clock tower and a dome, so the skyline is never a fence
function skyline(P, y, day, row) {
  const near = row === 1, col = mixc(near ? "#0d1440" : "#1d2a66", near ? "#e2913a" : "#f4c46a", day), rim = mixc("#5d7ce0", "#fff6c8", day), roof = mixc(near ? "#070b26" : "#121a48", near ? "#2b3f92" : "#5670c4", day);
  let x = -170, i = row * 50;
  while (x < 1440) {
    i++;
    const w = 44 + 52 * hash(i), h = (near ? 40 : 78) + (near ? 70 : 100) * hash(i + 9) ** 1.6, top = y - h;
    P.fill(box(x, top, w, h + 8), { col, ink: INK, inkW: near ? 3 : 2.4, rim, rimW: near ? 6 : 4, rimDir: [-0.8, -0.6] });
    P.fill(box(x + w * 0.66, top, w * 0.34, h + 8), { col: roof, a1: 0.7, wob: 0 });
    const kind = hash(i + 4);
    if (kind > 0.55) P.fill(sharp([[x - 5, top], [x + w * 0.5, top - 16 - 22 * hash(i + 2)], [x + w + 5, top]]), { col: roof, ink: INK, inkW: 2.6, rim, rimW: 4, rimDir: [-0.7, -0.7] });
    else if (kind > 0.4) { P.fill(box(x + w * 0.3, top - 16, w * 0.4, 17), { col, ink: INK, inkW: 2 }); P.line([[x + w * 0.5, top - 14], [x + w * 0.5, top - 44]], [3, 2], INK); }
    else P.fill(box(x - 4, top - 7, w + 8, 9), { col: roof, ink: INK, inkW: 2 });
    windows(P, x, top, w, h, i, day, 15, 19, near ? 7 : 5, near ? 10 : 7);
    x += w + 2 + 8 * hash(i + 6);
  }
}
function clockTower(P, x, y, day) {
  const col = mixc("#17225a", "#f6d27a", day), dark = mixc("#080d2c", "#33489c", day), rim = mixc("#7d9cf0", "#fff6c8", day);
  P.fill(box(x - 32, y - 225, 64, 232), { col, ink: INK, inkW: 3.4, rim, rimW: 7, rimDir: [-0.8, -0.6] });
  P.fill(box(x + 8, y - 225, 24, 232), { col: dark, a1: 0.8 });
  P.fill(sharp([[x - 42, y - 222], [x, y - 318], [x + 42, y - 222]]), { col: dark, ink: INK, inkW: 3.4, rim, rimW: 5, rimDir: [-0.7, -0.7] });
  P.line([[x, y - 316], [x, y - 346]], [4, 2], INK);
  P.fill(ring(x, y - 188, 21), { col: day > 0.5 ? "#fff8d8" : "#ffd45a", ink: INK, inkW: 4 });
  P.line([[x, y - 188], [x, y - 203]], [3, 3], INK); P.line([[x, y - 188], [x + 11, y - 182]], [3, 3], INK);
  windows(P, x - 30, y - 150, 60, 150, 5, day, 20, 30, 8, 15);
}
export function lighthouse(P, x, y, day, t) {
  const rim = mixc("#7d9cf0", "#fff6c8", day), white = mixc("#8f9ccc", "#fffbe8", day);
  P.fill(sharp([[x - 120, y + 30], [x - 82, y - 22], [x - 40, y - 12], [x - 6, y - 40], [x + 44, y - 18], [x + 78, y - 26], [x + 126, y + 30]]), { col: mixc("#0a1032", "#6a5a8a", day), ink: INK, inkW: 4, rim, rimW: 7, rimDir: [-0.7, -0.7], tex: 0.6 });
  const body = sharp([[x - 34, y - 24], [x - 20, y - 196], [x + 20, y - 196], [x + 34, y - 24]]);
  P.fill(body, { col: white, ink: INK, inkW: 4, shade: mixc("#333f78", "#d8a860", day), shadeW: 30, light: [-0.9, -0.4] });
  for (const v of [62, 122]) P.fill(box(x - 40, y - v - 30, 80, 28), { clip: body, col: mixc("#8a6a10", "#ffcf12", day) });
  P.fill(box(x - 30, y - 206, 60, 12), { col: INK });
  P.fill(box(x - 19, y - 240, 38, 34), { col: [2, 1.6, 0.6], ink: INK, inkW: 4 });
  for (const u of [-7, 7]) P.line([[x + u, y - 240], [x + u, y - 206]], [3, 3], INK);
  P.fill(sharp([[x - 26, y - 240], [x, y - 270], [x + 26, y - 240]]), { col: mixc("#141d4c", "#3f5cb8", day), ink: INK, inkW: 3.4 });
  P.fill(ring(x, y - 223, 74), { col: [1, 0.75, 0.25], a1: 0.25 * (1 - day * 0.8) * (0.9 + 0.1 * Math.sin(t * 9)), add: 1, soft: 44, wob: 0 });
}
function crane(P, x, y, s, day) {
  const col = mixc("#060a22", "#8a3c2a", day), k = (u, v) => [x + u * s, y - v];
  P.line([k(0, 0), k(0, 216)], [9, 7], col); P.line([k(30, 0), k(8, 216)], [7, 6], col);
  P.line([k(-60, 216), k(170, 216)], [8, 5], col); P.line([k(-52, 216), k(4, 262), k(150, 220)], [3, 3, 3], col);
  P.line([k(4, 262), k(4, 216)], [5, 5], col);
  for (let v = 0; v < 200; v += 34) P.line([k(0, v), k(26 - v * 0.09, v + 34)], [3, 3], col);
  P.line([k(130, 216), k(130, 130)], [2, 2], col); P.fill(box(x + 130 * s - 12, y - 130, 24, 18), { col, ink: INK, inkW: 2 });
}
function water(P, y, day, t) {
  P.fill(box(-200, y, 1680, 960 - y), { col: mixc("#111c52", "#63a0e8", day), col2: mixc("#050a24", "#1c3f94", day), grad: [640, y, 640, 720], ink: INK, inkW: 4 });
  for (let i = 0; i < 90; i++) {
    const v = hash(i + 3) ** 1.5, Y = y + 8 + v * (740 - y), X = -160 + 1600 * hash(i + 11) + 14 * Math.sin(t * 2 + i), L = 14 + 90 * v;
    const lit = hash(i + 5) > 0.72;
    P.line([[X - L, Y], [X, Y - 2 - 3 * v], [X + L, Y]], [0, 2 + 6 * v, 0], lit ? mixc("#d8911c", "#fff6c8", day) : mixc("#2c3f8c", "#a8d0ff", day), { a1: lit ? 0.85 : 0.8 });
  }
}
// the whole harbour; y is its waterline
export function city(P, { t = 0, day = 0, y = 440 } = {}) {
  skyline(P, y - 14, day, 0);
  clockTower(P, 505, y - 10, day);
  crane(P, 1190, y, -1, day); crane(P, 1290, y + 4, 1, day);
  skyline(P, y + 6, day, 1);
  water(P, y + 8, day, t);
  lighthouse(P, 112, y + 40, day, t);
  if (day > 0.6) for (let i = 0; i < 9; i++) { const x = 180 + 900 * hash(i + 70) + ((t * 30) % 60), v = 70 + 170 * hash(i + 71), s = 9 + 9 * hash(i + 72), f = Math.sin(t * 9 + i) * s * 0.5; P.line([[x - s * 2, v - f], [x - s, v - s * 0.5], [x, v], [x + s, v - s * 0.5], [x + s * 2, v - f]], [0, 4, 5, 4, 0], "#22347c"); }
}
// the water in front of whatever stands in the harbour
export function shallows(P, { t = 0, day = 0, y = 540 } = {}) {
  const q = [[-200, y + 14]];
  for (let x = -120; x <= 1400; x += 80) q.push([x, y + 12 * Math.sin(x * 0.031 + t * 5) + (x % 160 ? -8 : 8)]);
  q.push([1480, y], [1480, 960, 1], [-200, 960, 1]);
  P.fill(q, { col: mixc("#0b1440", "#3f74c8", day), col2: mixc("#040820", "#17306e", day), grad: [640, y, 640, 760], ink: INK, inkW: 5, rim: mixc("#6f8fff", "#fff6c8", day), rimW: 7, rimDir: [0, -1] });
  for (let i = 0; i < 40; i++) { const v = hash(i + 41), Y = y + 26 + v * 170, X = -100 + 1500 * hash(i + 17) + 16 * Math.sin(t * 3 + i), L = 20 + 70 * v; P.line([[X - L, Y], [X, Y - 5], [X + L, Y]], [0, 3 + 5 * v, 0], mixc("#34489c", "#d8ecff", day)); }
}
// the slate roof in the foreground, with chimneys and a rail; y is the ridge where boots stand
export function roof(P, { day = 0, y = 640, x0 = -200, x1 = 620 } = {}) {
  const rim = mixc("#6f8fff", "#fff6c8", day), slate = mixc("#090d2a", "#32408a", day), brick = mixc("#141238", "#b4562c", day);
  for (const [x, w, h] of [[x0 + 230, 54, 92], [x1 - 190, 40, 60]]) {
    P.fill(box(x, y - h, w, h + 20), { col: brick, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [-0.8, -0.6] });
    P.fill(box(x - 6, y - h - 12, w + 12, 14), { col: slate, ink: INK, inkW: 3.4 });
    for (let v = y - h + 16; v < y; v += 15) P.line([[x + 4, v], [x + w - 4, v]], [2, 2], INK);
  }
  const q = sharp([[x0, y + 6], [x1 - 40, y], [x1 + 80, y + 140], [x1 + 120, y + 340], [x0, y + 340]]);
  P.fill(q, { col: slate, ink: INK, inkW: 6, rim, rimW: 8, rimDir: [0.4, -0.9], tex: 0.4 });
  for (let r = 0; r < 6; r++) {
    const v = y + 26 + r * 30;
    P.line([[x0, v + 4], [x1 + 90, v]], [3, 3], INK, { clip: q });
    for (let x = x0 + (r % 2) * 27; x < x1 + 100; x += 54) P.line([[x, v], [x - 4, v + 28]], [2.4, 2.4], INK, { clip: q });
  }
  P.line([[x0, y + 6], [x1 - 40, y]], [9, 9], INK); P.line([[x0, y + 2], [x1 - 42, y - 4]], [3, 3], rim);
}

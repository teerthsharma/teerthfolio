// The enemy, the heap: thousands of sheets standing up as one breaker over a candle and the thin seal under it.
import { mix, mixc } from "../painter.js";
import { night } from "./noon-seal.js";
import { hash } from "./seal-head.js";

const INK = "#070518";
export const CANDLE = [390, 556];
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const SPINE = [[1240, 860, 900], [1150, 560, 720], [1040, 320, 500], [860, 172, 310], [660, 108, 214], [520, 100, 150]];
const along = (u) => { const n = SPINE.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, a = SPINE[i], b = SPINE[i + 1]; return { x: mix(a[0], b[0], f), y: mix(a[1], b[1], f), w: mix(a[2], b[2], f), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };

function sheet(P, x, y, w, h, ang, lit, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k = 1) => [x + c * u * w - s * v * h, y + s * u * w + c * v * h, ...(k ? [k] : [])];
  const base = o.pal ? o.pal[0] : lit > 0.5 ? mixc("#8d80ad", "#ffdca4", (lit - 0.5) * 2) : mixc("#1d1a4c", "#8d80ad", lit * 2);
  const q = [at(-0.5, -0.5), at(0.08, -0.56, 0), at(0.5, -0.46), at(0.54, 0.5), at(0, 0.44, 0), at(-0.5, 0.52)];
  P.fill(q, { col: base, col2: o.pal ? o.pal[1] : mixc(base, INK, 0.55), grad: [...at(-0.2, -0.5, 0), ...at(0.2, 0.6, 0)], hard: 0.6, ink: INK, inkW: o.ink ?? 1.6, step: 16, ...o.f });
  if (w > 34) for (let i = 0; i < (o.lines ?? 4); i++) { const v = -0.3 + (0.66 * i) / (o.lines ?? 4); P.line([at(-0.36, v, 0), at(-0.36 + 0.72 * (0.5 + 0.5 * hash(i + x)), v + 0.02, 0)], [h * 0.035, h * 0.035], mixc(base, INK, 0.62), { step: 30, ...o.f }); }
}
const litAt = (x, y) => Math.min(1, Math.max(0, 1 - Math.hypot(x - CANDLE[0], (y - CANDLE[1]) * 1.1) / 850) * 1.5);

const tone = (x, y, v, h) => {
  const warm = Math.max(0, 0.06 - v) * 2.6 * Math.min(1, Math.max(0, 1 - Math.hypot(x - CANDLE[0], y - CANDLE[1]) / 820) * 2.2);
  return warm > 0.62 ? ["#ffdc9c", "#d0744a"] : warm > 0.36 ? ["#f0b080", "#9a506a"] : warm > 0.16 ? ["#b07a86", "#4a2c5c"] : v > 0.36 ? ["#9ca6ec", "#454c96"] : v > 0.14 ? ["#6e6cae", "#2a2862"] : h > 0.5 ? ["#4a4888", "#1a1844"] : ["#34346c", "#100f30"];
};
const on = (u, v) => { const p = along(u), n = p.ang + Math.PI / 2; return [p.x + Math.cos(n) * v * p.w, p.y + Math.sin(n) * v * p.w, p.ang, p.w]; };
const run = (v, a, b, n = 18) => Array.from({ length: n }, (_, i) => on(a + ((b - a) * i) / (n - 1), v).slice(0, 2));

const BACK = [[640, 4], [480, 10], [356, 42], [276, 96], [240, 168], [250, 236], [288, 274], [346, 278]];
const BELLY = [[640, 196], [508, 166], [420, 144], [362, 156], [330, 188], [320, 228], [326, 262], [346, 278]];
const between = (i, v) => [mix(BELLY[i][0], BACK[i][0], v), mix(BELLY[i][1], BACK[i][1], v)];
function curl(P, t) {
  P.fill([...BACK.slice(0, -1), [...BACK[7], 1], ...BELLY.slice(0, -1).reverse()], { col: "#2c2a66", col2: "#0b0a24", grad: [300, 60, 420, 220], ink: INK, inkW: 8 });
  for (let i = 0; i < 520; i++) {
    const f = hash(i + 700) * 6.6, k = Math.floor(f), v = hash(i + 701), a = between(k, v), b = between(k + 1, v);
    const x = mix(a[0], b[0], f - k), y = mix(a[1], b[1], f - k) + 2 * Math.sin(t * 3 + i), w = (10 + 46 * hash(i + 702) ** 2) * (1 - f / 10);
    sheet(P, x, y, w, w * 0.7, Math.atan2(b[1] - a[1], b[0] - a[0]) + (hash(i + 703) - 0.5) * 0.9, 0.5, { lines: 3, pal: tone(x, y, v - 0.5, hash(i + 704)), ink: 1.2 + w * 0.02 });
  }
  for (let i = 0; i < 330; i++) {
    const f = Math.min(6.999, hash(i + 800) * 7), k = Math.floor(f), v = -0.12 + 0.42 * hash(i + 801), a = between(k, v), b = between(k + 1, v);
    const x = mix(a[0], b[0], f - k), y = mix(a[1], b[1], f - k) + 2 * Math.sin(t * 3 + i), w = (16 + 36 * hash(i + 802) ** 2) * (1 - f / 16);
    sheet(P, x, y, w, w * 0.72, Math.atan2(b[1] - a[1], b[0] - a[0]) + (hash(i + 803) - 0.5) * 1.2, 0.5, { lines: 3, pal: warm(x, y, hash(i + 804)), ink: 1.2 + w * 0.02 });
  }
  for (let i = 0; i < 34; i++) {
    const u = (hash(i + 760) + 0.12 * t) % 1, x = 340 + 190 * (hash(i + 761) - 0.4) * u + 60 * u + 10 * Math.sin(t * 3 + i), y = 262 + 30 * (hash(i + 762) - 0.6) + 200 * u * u, w = mix(34, 15, u) * (0.6 + 0.8 * hash(i + 765));
    sheet(P, x, y, w, w * 0.7, hash(i + 763) * 6.28 + t * (hash(i) - 0.5) * 4, 0.5, { lines: 3, pal: warm(x, y, 0.2 + 0.6 * hash(i + 764)) });
  }
  P.line(BACK.map(([x, y]) => [x + 4, y + 5]), [2, 5, 6, 6, 5, 4, 3, 1], "#b4bcfa", { a1: 0.7 });
}
const WARM = [["#ffe4ac", "#e08a50"], ["#ffcf90", "#b8646a"], ["#e8a488", "#7a4668"]];
const warm = (x, y, h) => WARM[Math.min(2, Math.floor(h * 1.6 + Math.max(0, Math.hypot(x - CANDLE[0], y - CANDLE[1]) - 300) / 260))];

export function heap(P, t = 0) {
  P.fill([[110, 330], [270, 260], [320, 190], [500, 164], [780, 220], [930, 380], [900, 500], [760, 360], [560, 300], [420, 340], [310, 410], [120, 410]], { col: INK, a1: 0.72, soft: 40, wob: 0 });
  P.fill([...run(0.47, 0, 1, 24), ...run(-0.47, 0, 1, 24).reverse()], { col: "#17134a", col2: "#07051c", grad: [700, 80, 820, 560], ink: INK, inkW: 7 });
  P.fill([[280, 210], [380, 150], [620, 170], [760, 260], [720, 330], [520, 300], [380, 320], [300, 350], [250, 290]], { col: INK, a1: 0.55, soft: 44, wob: 0 });
  curl(P, t);
  for (let i = 0; i < 1300; i++) {
    const u = (i % 650) / 650 + hash(i) * 0.0015, v = hash(i + 41) - 0.5, [x, y, ang, th] = on(u, v);
    if (x > 1300 || y > 780 || y < -40) continue;
    const w = mix(92, 20, u ** 0.6) * (0.3 + 1.5 * hash(i + 7) ** 2.4);
    sheet(P, x, y, w, w * 0.7, ang + (hash(i + 3) - 0.5) * 1.3 + 0.05 * Math.sin(t * 3 + i), 0.5, { lines: 3, pal: tone(x, y, v, hash(i + 5)), ink: 1.4 + w * 0.012 });
  }
  for (let i = 0; i < 46; i++) {
    const u = 0.04 + 0.42 * (i / 46), v = 0.34 - 0.82 * hash(i + 520), [x, y, ang] = on(u, v);
    if (x > 1330 || y > 800) continue;
    const w = mix(170, 84, u * 2) * (0.7 + 0.6 * hash(i + 521));
    sheet(P, x, y, w, w * 0.76, ang + (hash(i + 522) - 0.5) * 1.5 + 0.04 * Math.sin(t * 2 + i), 0.5, { lines: 5, pal: v < -0.14 ? WARM[Math.min(2, Math.floor(u * 6))] : v < 0.08 ? ["#b07a86", "#4a2c5c"] : ["#8088d0", "#343a7a"], ink: 3.6 });
  }
  for (const [off, wd] of [[0.04, 30], [0.27, 22]]) P.line(run(off, 0.06, 0.92), [0, wd, wd * 0.7, 0], INK, { a1: 0.55 });
  for (const [u, v, w, a] of [[0.14, 0.34, 250, -0.7], [0.27, 0.5, 190, 0.5], [0.4, 0.52, 214, -0.5], [0.52, 0.56, 128, 0.8], [0.66, 0.62, 96, -0.7], [0.2, -0.44, 170, 0.45], [0.36, -0.4, 118, -0.6], [0.1, 0.02, 230, 0.35], [0.46, 0.1, 108, 0.9]]) {
    const [x, y, ang] = on(u, v);
    sheet(P, x, y, w, w * 0.74, ang + a + 0.04 * Math.sin(t * 2 + w), 0.5, { lines: 6, pal: tone(x, y, v, 0.7), ink: 5 });
  }
  for (let i = 0; i < 200; i++) {
    const u = 0.15 + 0.7 * hash(i + 900), [x0, y0] = on(u, 0.54 + 0.45 * hash(i + 901) ** 3), y = y0 - 6 * Math.sin(t * 2 + i), w = 5 + 30 * hash(i + 902) ** 3;
    sheet(P, x0, y, w, w * 0.7, hash(i + 903) * 6.28 + t, 0.32 + 0.3 * hash(i), { ink: 1.2 });
  }
}
export function thin(P, t = 0, o = {}) {
  P.light = [0.8, -0.6];
  P.with((x, y) => [214 + (x - 640) * 0.78, 466 + (y - 235) * 0.78, 0.78], () => night(P, { t, yaw: 0.34, pitch: 0.1, roll: 0.13, ...o }));
  candle(P, t, o.flame);
}
export function candle(P, t, k = 1) {
  const flame = k * (1 + 0.08 * Math.sin(t * 13)), [cx, cy] = CANDLE;
  if (k > 0.05) P.fill(oval(cx, cy - 4, 150), { col: [0.32 * k, 0.14 * k, 0.03 * k], add: 1, soft: 140, wob: 0 });
  P.fill([[cx - 17, cy + 22, 1], [cx + 17, cy + 22, 1], [cx + 20, 800, 1], [cx - 20, 800, 1]], { col: "#ffe9c4", col2: "#8a5a5c", grad: [cx - 8, cy, cx + 18, cy + 4], ink: INK, inkW: 5 });
  P.line([[cx - 8, cy + 24], [cx - 10, cy + 70], [cx - 6, cy + 86]], [8, 6, 0], "#fff6e0");
  P.fill([[cx - 150, 800], [cx - 100, 714], [cx - 22, 646], [cx + 24, 652], [cx + 34, 674], [cx + 20, 690], [cx + 30, 708], [cx + 8, 722], [cx - 30, 738], [cx - 60, 800]], { col: "#8d86a0", col2: "#2a2248", grad: [cx, 650, cx - 120, 740], hard: 0.65, jag: 10, tex: 0.25, ink: INK, inkW: 5.5, rim: "#ffc878", rimW: 9, rimDir: [0.5, -1] });
  for (const y of [674, 698]) P.line([[cx + 28, y], [cx - 4, y - 3], [cx - 24, y + 4]], [6, 4, 0], INK);
  if (k <= 0.05) { const w = 14 * Math.sin(t * 7); P.line([[cx, cy + 14], [cx + w, cy - 30], [cx - w, cy - 80], [cx + w * 0.6, cy - 140]], [4, 10, 14, 0], "#b4b4d8", { a1: 0.7 }); P.line([[cx, cy + 24], [cx, cy + 8]], [6, 4], INK); return; }
  P.fill([[cx, cy - 46 * flame, 1], [cx + 15, cy - 8], [cx + 8, cy + 14], [cx - 8, cy + 14], [cx - 15, cy - 8]], { col: [2.4, 1.5, 0.45], col2: [1.6, 0.5, 0.1], grad: [cx, cy - 6, cx, cy + 16] });
  P.fill(oval(cx, cy, 5, 14), { col: [3, 2.8, 2.2], soft: 3 });
}
export function fall(P, t = 0) {
  for (let i = 0; i < 10; i++) { const u = hash(i + 300), x = 440 + 190 * hash(i + 301) - 40 * u, y = 320 + 190 * u + 8 * Math.sin(t * 3 + i), w = 16 + 34 * hash(i + 302); sheet(P, x, y, w, w * 0.66, hash(i + 303) * 6.28 + t * 0.6, litAt(x, y) * 0.8, { lines: 3 }); }
}
export function near(P, t = 0) {
  for (const [x, y, w, a, l] of [[-30, 20, 260, 0.5, 0.04], [700, 748, 250, 0.12, 0.2]]) sheet(P, x, y + 8 * Math.sin(t * 1.6 + x), w, w * 0.62, a, l, { ink: 7, lines: 6, f: { a1: 0.96 } });
  sheet(P, 1190, 520 + 8 * Math.sin(t * 1.6), 290, 480, -0.14, 0.3, { ink: 7, lines: 11, f: { a1: 0.97 } });
}

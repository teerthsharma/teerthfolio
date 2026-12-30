// Shot 4, bust from behind against the storm eye: the paths drag long, the planets shear, streaks run in. Only his hair moves.
import { flipper, hairBack } from "./einseal.js";
import { storm } from "./einseal-enemy.js";
import * as K from "./einseal-kit.js";
import { clamp, hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

const EYE = [845, 285], VIOLET = "#a98cff", INK = "#0b0716";
const WHITE = ["#ffffff", "#d9d4ee", "#8f84bc", "#4f4484"], MIDDLE = ["#e6e2f6", "#b6afd6", "#726798", "#423870"];

export function tinted(P, to, k, rim) {
  const D = Object.create(P), m = (c) => (c === undefined ? c : mixc(c, to, k));
  D.fill = (q, o = {}) => P.fill(q, { ...o, col: o.add ? o.col : m(o.col), col2: m(o.col2), rim: o.rim && (rim ?? m(o.rim)) });
  D.line = (q, w, c, o = {}) => P.line(q, w, o.add ? c : m(c), o);
  return D;
}
function lock(P, [x, y], [ex, ey], w, pal, bow, rim) {
  const dx = ex - x, dy = ey - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const at = (u, v = 0) => { const k = bow * Math.sin(3.14 * u) + w * 0.5 * (1 - Math.max(0, u) ** 2.1) * v; return [x + dx * u + nx * k, y + dy * u + ny * k]; };
  const side = (v) => [0, 0.25, 0.5, 0.72, 0.9].map((u) => at(u, v)), q = [...side(1), [ex, ey, 1], ...side(-1).reverse()];
  P.fill(q, { col: pal[1], col2: pal[0], grad: [...at(0), ...at(0.75)], hard: 0.3, jag: 10, tex: 0.2, ink: "#2a2250", inkW: 2.6, inkFade: 0.55, rim, rimW: 8, rimDir: [dx / L, dy / L] });
  const s = nx * 0.5 + ny * 0.86 > 0 ? 1 : -1;
  P.fill([at(0, s * 0.1), at(0.35, s * 0.25), [...at(0.92), 1], at(0.6, s * 2), at(0.15, s * 1.6)], { clip: q, col: pal[2] });
  P.line([at(0.2, -s * 0.45), at(0.46, -s * 0.5), at(0.72, -s * 0.28)], [0, w * 0.13, 0], "#ffffff", { clip: q, a1: 0.9 });
  P.line([at(0.1, s * 0.02), at(0.45, -s * 0.12), at(0.82, 0)], [0, 2, 0], pal[3], { clip: q });
}
// Sealbert from behind, head at (640, 230) of his own sheet: sweater, the roll, a storm of hair, moustache ends and whiskers past the cheeks
export function back(P, { t = 0, blow = [0, 0], flip = true } = {}) {
  const sweater = [[548, 408], [452, 444], [318, 494], [232, 552, 1], [224, 660], [190, 960], [1090, 960], [1056, 660], [1048, 552, 1], [962, 494], [828, 444], [732, 408]];
  P.fill(sweater, { col: "#4a4270", col2: "#130e28", grad: [800, 440, 520, 720], hard: 0.45, jag: 14, tex: 0.45, ink: INK, inkW: 6, rim: VIOLET, rimW: 24, rimDir: [0.75, -0.66] });
  for (let y = 440; y < 800; y += 22) for (let x = 270 + (y % 44); x < 1020; x += 25) P.line([[x, y], [x + 7, y + 10], [x + 14, y]], [0, 2.4, 0], x > 660 ? "#8d7ed0" : "#6a619a", { clip: sweater, a1: 0.24 });
  for (const [q, w] of [[[[640, 470], [632, 580], [646, 720]], 24], [[[452, 520], [414, 610], [424, 740]], 20], [[[836, 520], [870, 620], [846, 740]], 20]]) { P.line(q, [0, w, 0], "#0e0a22", { clip: sweater, a1: 0.8 }); P.line(q.map(([x, y]) => [x + w * 0.7, y - 6]), [0, w * 0.3, 0], "#8d7ed0", { clip: sweater, a1: 0.7 }); }
  for (const d of [-1, 1]) { const q = [[640 + d * 118, 448], [640 + d * 214, 540], [640 + d * 262, 660], [640 + d * 270, 800]]; P.line(q, [4, 13, 9, 4], "#0e0a22", { clip: sweater }); P.line(q.map(([x, y]) => [x + 12, y - 6]), [0, 5, 4, 0], "#8d7ed0", { clip: sweater }); }
  P.line([[236, 552], [318, 494], [452, 444], [548, 420]], [3, 9, 9, 2], "#8d7ed0", { clip: sweater });
  P.line([[732, 420], [828, 444], [962, 494], [1044, 552]], [2, 13, 13, 4], "#c4b2ff", { clip: sweater });
  const roll = [[476, 388, 1], [540, 354], [640, 342], [740, 354], [806, 390, 1], [800, 444], [724, 472], [640, 480], [556, 472], [482, 440]];
  P.fill(roll, { col: "#6a619a", col2: "#1d1740", grad: [760, 370, 540, 470], hard: 0.45, jag: 8, tex: 0.5, ink: INK, inkW: 6, rim: VIOLET, rimW: 16, rimDir: [0.8, -0.6] });
  for (let i = 0; i < 21; i++) { const u = i / 20, x = 488 + 306 * u; P.line([[x, 360 - 14 * Math.sin(3.14 * u)], [x + (u - 0.5) * 14, 420], [x + (u - 0.5) * 20, 480]], [3, 5, 3], u > 0.6 ? "#a595e4" : "#171035", { clip: roll, a1: 0.8 }); }
  hairBack(tinted(P, "#4a3f86", 0.2), { t, blow, rim: VIOLET });
  P.fill(K.oval(640, 214, 150, 146, 30), { col: "#aaa2cc", col2: "#453a76", grad: [720, 150, 560, 340], hard: 0.35, jag: 30, tex: 0.5 });
  const sweep = (n, from, to, r0, r1, rx, ry, cy, w, seed, curl) => { for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 7 + seed + k), a = mix(from, to, (i + 0.25 + 0.5 * h(1)) / n), r = mix(r0, r1, h(2)), k = 0.25 + 0.9 * h(3), sway = Math.sin(t * 13 + i * 1.7) * 6 * Math.hypot(...blow) / 70, lit = Math.sin(a);
    lock(P, [622 + rx * 0.3 * Math.sin(a - 0.9), cy - ry * 0.3 * Math.cos(a - 0.9)], [640 + rx * r * Math.sin(a) + blow[0] * k + sway, cy - ry * r * Math.cos(a) + blow[1] * k], w * (0.75 + 0.5 * h(4)), lit > -0.35 ? WHITE : MIDDLE, curl * (0.7 + 0.6 * h(5)), lit > 0.15 ? VIOLET : lit < -0.75 ? "#ffd58a" : undefined);
  } };
  sweep(11, 1.7, 4.6, 0.85, 1.12, 214, 196, 232, 74, 11, 30);
  sweep(13, -2.2, 2.2, 0.92, 1.2, 252, 204, 226, 92, 40, 46);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 - 0.4, R = 122 + 34 * hash(i + 90), k = 0.2 + 0.4 * hash(i + 91);
    lock(P, [618 + 16 * Math.sin(a), 178 - 14 * Math.cos(a)], [618 + R * 1.15 * Math.sin(a + 1.35) + blow[0] * k, 196 - R * Math.cos(a + 1.35) + blow[1] * k], 78, Math.sin(a + 1.35) > -0.3 ? WHITE : MIDDLE, -40);
  }
  for (const s of [-1, 1]) {
    const m = (u, v) => [640 + s * u + blow[0] * 0.14 * Math.max(0, u - 120) / 160, v], grey = s > 0 ? ["#cbc6d2", "#8f8a9c", "#66607c", "#3c3654"] : ["#aba7b8", "#77728a", "#524d68", "#302b48"];
    [[306, 414, 44, -26], [334, 488, 62, -52], [288, 522, 62, -48], [226, 514, 54, -34], [180, 486, 46, -22]].forEach(([u, v, w, bow], i) => lock(P, m(104, 338 + 6 * i), m(u + 3 * Math.sin(t * 11 + i), v), w, grey, s * bow, i < 2 ? VIOLET : undefined));
    for (let i = 0; i < 4; i++) { const w = 3 * Math.sin(t * 9 + i + s); const q = [m(150, 310 + 8 * i), m(268 + 12 * i, 290 + 22 * i + w), m(356 + 6 * i, 330 + 40 * i + w * 2)]; P.line(q, [7, 4.6, 0], INK, { wob: 0.5 }); P.line(q, [3.4, 2.2, 0], "#f6f2ff", { wob: 0.5 }); }
  }
  for (let i = 0; i < 14; i++) { const h = (k) => hash(i * 5 + 200 + k), x = 660 + 190 * h(1), y = 60 + 250 * h(2), L = 60 + 120 * h(3) * (0.3 + Math.hypot(...blow) / 70); P.line([[x, y], [x + L * 0.6, y - 18 + 30 * h(4) + 10 * Math.sin(t * 9 + i)], [x + L, y - 30 + 50 * h(5)]], [2.6, 1.6, 0], i % 3 ? "#f4f0ff" : "#a99fe0", { wob: 0.5 }); }
  if (flip) {
    P.fill(K.oval(1102, 390, 110, 96), { col: [1.3, 0.85, 0.3], add: 1, soft: 90, a1: 0.55 + 0.12 * Math.sin(t * 14), wob: 0 });
    P.with((x, y) => [1096 + (x - 856) * 1.2, 398 + (y - 326) * 1.2, 1.2], () => flipper(tinted(P, "#2c2262", 0.14, "#ffd58a"), { t, stroke: 0 }));
  }
}
// a chalk world on its path, dragged into a long drop toward the eye; pull 0 is round
function world(P, x, y, r, pull, t, { soft = 0, a1 = 1 } = {}) {
  const a = Math.atan2(EYE[1] - y, EYE[0] - x), c = Math.cos(a), s = Math.sin(a);
  const tear = (px, py) => { const u = ((px - x) * c + (py - y) * s) / r, v = (-(px - x) * s + (py - y) * c) / r, U = u > 0 ? u * (1 + 0.85 * pull * u * u) : u * (1 + 0.1 * pull), V = v * (1 - 0.5 * pull * clamp(u)) + 0.14 * pull * u * Math.sin(u * 4 - t * 11); return [x + (c * U - s * V) * r, y + (s * U + c * V) * r, 1]; };
  const q = K.oval(x, y, r, r, 32), L = [x + c * r * 0.62, y + s * r * 0.62];
  P.with(tear, () => {
    P.fill(q, { col: "#f3edff", col2: "#2b1f62", grad: [...L, x - c * r * 0.5, y - s * r * 0.5], hard: 0.5, jag: r * 0.25, tex: 0.75, ink: INK, inkW: soft ? 0 : Math.max(4, r * 0.085), soft, a1 });
    for (const k of [-0.55, -0.15, 0.3, 0.66]) P.line(Array.from({ length: 9 }, (_, i) => { const u = -1.2 + i * 0.3; return [x + u * r, y + (k + 0.24 * (1 - u * u)) * r]; }), [0, r * 0.1, r * 0.16, r * 0.1, 0], k < 0 ? "#6d5cb4" : "#b9a9f0", { clip: q, a1: 0.75 * a1, soft: soft * 0.6, tex: 0.9 });
    for (const [u, v, w] of [[-0.3, 0.4, 0.2], [0.36, 0.2, 0.13], [-0.1, -0.5, 0.15]]) P.fill(K.oval(x + u * r, y + v * r, w * r, w * r * 0.75, 12), { clip: q, col: "#5a48a0", col2: "#cfc4f8", grad: [x + u * r, y + (v - w) * r, x + u * r, y + (v + w) * r], a1: 0.7 * a1, soft: soft * 0.5 });
    if (!soft) P.line(Array.from({ length: 12 }, (_, i) => { const b = a - 1.1 + i * 0.2; return [x + r * 0.9 * Math.cos(b), y + r * 0.9 * Math.sin(b)]; }), [0, r * 0.11, 0], "#ffffff", { clip: q });
  });
  for (let i = 0; i < 16 && !soft; i++) {
    const h = (k) => hash(i * 9 + k + r), u = (h(1) + t * (1.4 + h(2))) % 1, v = (h(3) - 0.5) * r * 1.3 * (1 - u), tipx = mix(x + c * r * (1 + pull), EYE[0], u), tipy = mix(y + s * r * (1 + pull), EYE[1], u), L2 = 14 + 60 * h(4) * pull;
    P.line([[tipx - s * v - c * L2, tipy + c * v - s * L2], [tipx - s * v, tipy + c * v]], [0, 2 + r * 0.05 * h(5), 0], i % 3 ? "#efeaff" : "#ffd98a", { a1: pull * (1 - u * u) });
  }
}
function path(P, { R, at, k }, pull, t) {
  const pt = (th) => { const d = Math.atan2(Math.sin(th - at), Math.cos(th - at)), g = 1 + pull * (0.17 * Math.sin(2 * th + k * 2 - t * 4) + 0.34 * Math.exp(-((d - 0.55) ** 2) * 5)); return [EYE[0] + R * g * Math.cos(th), EYE[1] + R * g * 0.64 * Math.sin(th)]; };
  const q = Array.from({ length: 81 }, (_, i) => pt((i / 80) * 6.2832));
  P.line(q, [13, 13], INK, { a1: 0.75, wob: 2 });
  K.chalk(P, q, 6.4, { col: "#ffd988", glow: 0.9, taper: false });
  for (let i = 0; i < 34; i++) { const [x, y] = pt((i / 34) * 6.2832 + k), u = (hash(i + k * 40) + t * 1.3) % 1; P.fill(K.oval(x + 40 * u * pull, y + 46 * u * u + 8 * hash(i), 3.4 * (1 - u), undefined, 6), { col: "#ffe2a8", a1: 0.9 * (1 - u), wob: 0 }); }
}
function arm(P, r0, a0, r1, a1, w, t, reach, seed) {
  if (reach <= 0.02) return;
  const at = (u, o = 0) => { const v = u * reach, a = mix(a0, a1, v) + 0.07 * v * Math.sin(v * 9 - t * 9 + seed), r = mix(r0, r1, v ** 0.8) + o; return [EYE[0] + r * Math.cos(a), EYE[1] + r * 0.74 * Math.sin(a)]; };
  const q = Array.from({ length: 22 }, (_, i) => at(i / 21)), W = [0, w * 0.7, w, w * 0.6, w * 0.22];
  P.line(q, W.map((v) => v * 1.5), "#b69cff", { wob: 7, tex: 0.9, a1: 0.95 });
  P.line(q, W, "#08050f", { wob: 7, tex: 0.6 });
  for (let j = 0; j < 2; j++) P.line(Array.from({ length: 80 }, (_, i) => { const u = i / 79, b = u * (44 + 11 * j) + j * 2 + Math.floor(t * 12) * 1.9, k = w * 0.5 * Math.sin(3.14 * Math.min(1, u * 0.9 + 0.1)); const [x, y] = at(u, k * Math.sin(b)); return [x + k * 0.7 * Math.cos(b * 1.3), y + k * 0.5 * Math.cos(b)]; }), [0, 3 - j, 0], j ? "#8d7cc8" : "#d9d2f6", { a1: 0.6, wob: 4 });
  const tip = at(1), prev = at(0.9), a = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]), turn = Math.sign(a1 - a0);
  for (const [s, L, col, g] of [[-0.8, 80, "#b69cff", 1.7], [0, 112, "#b69cff", 1.7], [0.75, 76, "#b69cff", 1.7], [-0.8, 80, "#08050f", 1], [0, 112, "#08050f", 1], [0.75, 76, "#08050f", 1]]) P.line([prev, [tip[0] + L * 0.55 * Math.cos(a + s), tip[1] + L * 0.55 * Math.sin(a + s)], [tip[0] + L * Math.cos(a + s * 0.3 + turn * 0.5), tip[1] + L * Math.sin(a + s * 0.3 + turn * 0.5)]], [w * 0.36 * g, w * 0.24 * g, 0], col, { wob: 3 });
}
const PATHS = [{ R: 250, at: -2.25, k: 1, r: 62 }, { R: 318, at: -0.34, k: 2.6, r: 92 }, { R: 398, at: 0.72, k: 4.1, r: 80 }];

export function shot4(F, t) {
  const pull = smooth(0.1, 0.62, t) * 0.6 + 0.4 * smooth(0.62, 1.5, t), push = outCubic(t / 1.8), punch = Math.exp(-Math.abs(t - 0.6) * 9);
  const cam = { x: mix(690, 745, push), y: mix(350, 322, push), zoom: mix(1.05, 1.2, smooth(0, 1.8, t)) + 0.03 * punch, roll: mix(0.055, -0.035, smooth(0, 1.8, t)) };
  storm(F, t + 1, { cam, pull, eye: EYE, planets: false });
  F.cels((P) => {
    P.fill(K.oval(EYE[0], EYE[1], 250, 170), { col: [0.3, 0.12, 0.75], add: 1, soft: 180, a1: 0.5 + 0.4 * punch, wob: 0 });
    for (const p of PATHS) path(P, p, pull, t);
    for (const p of PATHS) { const d = 0.55, g = 1 + pull * (0.17 * Math.sin(2 * p.at + p.k * 2 - t * 4) + 0.34 * Math.exp(-(d ** 2) * 5)), th = p.at + 0.12 * t * (1 + pull); world(P, EYE[0] + p.R * g * Math.cos(th), EYE[1] + p.R * g * 0.64 * Math.sin(th), p.r, pull, t); }
    for (let i = 0; i < 90; i++) { const u = (hash(i + 5) + t * (0.6 + hash(i))) % 1, a = hash(i + 9) * 6.2832, r = 900 * (1 - u * u) + 130, L = 20 + 190 * u * pull, c = Math.cos(a), s = 0.72 * Math.sin(a); P.line([[EYE[0] + (r + L) * c, EYE[1] + (r + L) * s], [EYE[0] + r * c, EYE[1] + r * s]], [0, 1.5 + 6 * hash(i + 3), 0], i % 5 ? "#e8e4f6" : "#ffd58a", { a1: 0.7 * pull, wob: 0.5 }); }
    const reach = outCubic(ramp(0.15, 1.5, t));
    arm(P, 170, -0.7, 520, -2.35, 56, t, reach, 1);
    arm(P, 180, 1.0, 470, 2.5, 52, t, outCubic(ramp(0.3, 1.5, t)), 4);
    arm(P, 190, -0.5, 500, 0.55, 46, t, outCubic(ramp(0.4, 1.6, t)), 7);
    P.fill(K.oval(330, 470, 340, 330), { col: "#07040f", a1: 0.55, soft: 190, wob: 0 });
  }, cam);
  const near = { x: 640, y: 360, zoom: mix(1.0, 1.09, smooth(0, 1.8, t)), roll: 0.02 * (1 - push) };
  F.cels((P) => {
    P.with((x, y) => [318 + (x - 640) * 0.8, 318 + (y - 230) * 0.8, 0.8], () => back(P, { t: twos(t), blow: [70 * pull + 9 * Math.sin(twos(t) * 17) * pull, -34 * pull] }));
    arm(P, 920, -2.72, 500, -2.55, 60, t, outCubic(ramp(0.55, 1.65, t)), 11);
  }, near);
  F.cels((P) => {
    const u = ramp(0.55, 1.95, t), k = outCubic(u);
    if (u > 0) world(P, mix(1560, 1010, k), mix(700, 120, k) - 90 * Math.sin(3.14 * k), mix(330, 74, outCubic(u * 1.15)), inCubic(u) * 0.9, t, { soft: mix(30, 5, k), a1: 0.9 });
    K.dust(P, t, { n: 70, big: 8, seed: 41, speed: -2, avoid: [760, 330, 320] });
  });
  return { ...K.LOOK, vig: 0.7, bloom: 0.55, knee: 0.86, fringe: 0.004 + 0.006 * punch, flash: Math.max(0.55 * (1 - smooth(0, 0.16, t)), t >= 0.6 ? 0.22 * Math.exp(-(t - 0.6) * 14) : 0), flashC: [0.6, 0.45, 1], zoomBlur: 0.09 * Math.exp(-t * 8) + 0.05 * punch, zoomAt: [EYE[0] / 1280, 1 - EYE[1] / 720] };
}

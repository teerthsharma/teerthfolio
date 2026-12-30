// Shot 4, bust from behind against the storm eye: the paths drag long, the planets shear, streaks run in. Only his hair moves.
import { flipper } from "./einseal.js";
import { storm } from "./einseal-enemy.js";
import * as K from "./einseal-kit.js";
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

const EYE = [845, 285], VIOLET = "#a98cff", INK = "#0b0716";
const WHITE = ["#ffffff", "#d9d4ee", "#8f84bc", "#4f4484"], MIDDLE = ["#e6e2f6", "#b6afd6", "#726798", "#423870"];

export function tinted(P, to, k, rim) {
  const D = Object.create(P), m = (c) => (c === undefined ? c : mixc(c, to, k));
  D.fill = (q, o = {}) => P.fill(q, { ...o, col: o.add ? o.col : m(o.col), col2: m(o.col2), rim: o.rim && (rim ?? m(o.rim)) });
  D.line = (q, w, c, o = {}) => P.line(q, w, o.add ? c : m(c), o);
  return D;
}
function lock(P, [x, y], [ex, ey], w, pal, bow, rim, gold) {
  const dx = ex - x, dy = ey - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const at = (u, v = 0) => { const k = bow * Math.sin(3.14 * u) + w * 0.5 * (1 - Math.max(0, u) ** 2.1) * v; return [x + dx * u + nx * k, y + dy * u + ny * k]; };
  const side = (v) => [0, 0.25, 0.5, 0.72, 0.9].map((u) => at(u, v)), q = [...side(1), [ex, ey, 1], ...side(-1).reverse()];
  P.fill(q, { col: pal[1], col2: pal[0], grad: [...at(0), ...at(0.75)], hard: 0.3, jag: 10, tex: 0.2, ink: "#2a2250", inkW: 2.6, inkFade: 0.55, rim, rimW: 8, rimDir: [dx / L, dy / L] });
  const s = nx * 0.5 + ny * 0.86 > 0 ? 1 : -1;
  P.fill([at(0, s * 0.1), at(0.35, s * 0.25), [...at(0.92), 1], at(0.6, s * 2), at(0.15, s * 1.6)], { clip: q, col: pal[2] });
  P.line([at(0.2, -s * 0.45), at(0.46, -s * 0.5), at(0.72, -s * 0.28)], [0, w * 0.13, 0], "#ffffff", { clip: q, a1: 0.9 });
  P.line([at(0.1, s * 0.02), at(0.45, -s * 0.12), at(0.82, 0)], [0, 2, 0], pal[3], { clip: q });
  if (gold) { rimLine(P, [at(0.3, -s), at(0.48, -s), at(0.66, -s)]); rimLine(P, [at(0.76, -s), at(0.9, -s), [ex, ey]]); }
}
// the broken gold rim the black hole puts on him; `add` keeps a tint off it
const rimLine = (P, q, w = 5) => P.line(q, [0, w, 0], "#ffcb66", { add: 0.02, wob: 0.6 });
const BLOWN = [
  [[612, 326], [466, 396], 66, -20], [[590, 300], [372, 352], 78, 24], [[574, 270], [268, 322], 86, -32], [[570, 236], [396, 262], 76, 18], [[578, 206], [150, 238], 100, 34],
  [[592, 178], [338, 188], 84, -22], [[602, 152], [172, 108], 104, -38], [[626, 134], [404, 112], 76, 16], [[650, 120], [262, 26], 108, 32], [[676, 112], [462, 34], 84, -20],
  [[698, 112], [522, 56], 70, 18], [[718, 122], [580, 24], 62, -16], [[736, 136], [652, 54], 50, 14],
];
export function back(P, { t = 0, blow = [0, 0], flip = true, gold = false } = {}) {
  const gust = Math.hypot(...blow) / 70;
  const sweater = [[548, 408], [452, 444], [318, 494], [232, 552, 1], [224, 660], [190, 960], [960, 960], [930, 660], [900, 540, 1], [850, 462], [800, 430], [732, 408]];
  P.fill(sweater, { col: "#4a4270", col2: "#130e28", grad: [800, 440, 520, 720], hard: 0.45, jag: 14, tex: 0.45, ink: INK, inkW: 6, rim: VIOLET, rimW: 24, rimDir: [0.75, -0.66] });
  for (let y = 440; y < 800; y += 22) for (let x = 270 + (y % 44); x < 910; x += 25) P.line([[x, y], [x + 7, y + 10], [x + 14, y]], [0, 2.4, 0], x > 660 ? "#8d7ed0" : "#6a619a", { clip: sweater, a1: 0.24 });
  for (const [q, w] of [[[[640, 470], [632, 580], [646, 720]], 24], [[[452, 520], [414, 610], [424, 740]], 20]]) { P.line(q, [0, w, 0], "#0e0a22", { clip: sweater, a1: 0.8 }); P.line(q.map(([x, y]) => [x + w * 0.7, y - 6]), [0, w * 0.3, 0], "#8d7ed0", { clip: sweater, a1: 0.7 }); }
  P.line([[236, 552], [318, 494], [452, 444], [548, 420]], [3, 9, 9, 2], "#8d7ed0", { clip: sweater });
  const head = [[566, 116], [640, 96], [712, 108], [756, 142], [768, 182], [764, 208], [782, 226], [814, 236], [834, 252], [826, 276], [800, 292], [768, 320], [724, 352], [650, 366], [576, 346], [522, 280], [516, 190]];
  P.fill(head, { col: "#aaa3b4", col2: "#453a70", grad: [800, 220, 620, 320], hard: 0.45, jag: 8, tex: 0.45, ink: INK, inkW: 5, rim: VIOLET, rimW: 14, rimDir: [1, -0.2] });
  P.fill(K.oval(790, 264, 40, 30), { col: "#d9d3de", col2: "#8b83a2", grad: [800, 244, 780, 292], hard: 0.55, clip: head, soft: 3 });
  P.line([[728, 208], [748, 214], [764, 208]], [0, 5, 0], INK, { wob: 0.4 });
  P.fill([[814, 236, 1], [834, 238], [846, 250], [836, 264], [818, 258]], { col: "#120c1c", ink: INK, inkW: 3 });
  P.line([[824, 242], [836, 243]], [0, 3.4, 0], "#d8ccff", { wob: 0 });
  for (const [a, b, c] of [[[798, 260], [856, 236], [912, 250]], [[802, 270], [868, 268], [920, 304]], [[794, 280], [846, 300], [880, 348]]]) { P.line([a, b, c], [7, 4.6, 0], INK, { wob: 0.5 }); P.line([a, b, c], [3.4, 2.2, 0], "#f6f2ff", { wob: 0.5 }); }
  const stache = [[760, 276], [800, 274], [826, 290], [842, 322], [854, 362, 1], [830, 344], [824, 366, 1], [806, 336], [792, 344, 1], [782, 316], [754, 300]];
  P.fill(stache, { col: "#8d879a", col2: "#d8d4de", grad: [790, 350, 790, 276], hard: 0.35, jag: 14, tex: 0.36, ink: INK, inkW: 4 });
  for (const q of [[[776, 286], [806, 302], [820, 340]], [[792, 280], [824, 298], [842, 338]], [[768, 294], [786, 308], [794, 332]]]) P.line(q, [0, 3.4, 0], "#5c5676", { clip: stache });
  const roll = [[476, 388, 1], [540, 354], [640, 342], [740, 354], [806, 390, 1], [800, 444], [724, 472], [640, 480], [556, 472], [482, 440]];
  P.fill(roll, { col: "#6a619a", col2: "#1d1740", grad: [760, 370, 540, 470], hard: 0.45, jag: 8, tex: 0.5, ink: INK, inkW: 6, rim: VIOLET, rimW: 16, rimDir: [0.8, -0.6] });
  for (let i = 0; i < 21; i++) { const u = i / 20, x = 488 + 306 * u; P.line([[x, 360 - 14 * Math.sin(3.14 * u)], [x + (u - 0.5) * 14, 420], [x + (u - 0.5) * 20, 480]], [3, 5, 3], u > 0.6 ? "#a595e4" : "#171035", { clip: roll, a1: 0.8 }); }
  P.fill([[744, 138], [704, 108], [634, 104], [562, 132], [514, 210], [520, 290], [570, 348], [634, 356], [660, 318], [668, 262], [688, 208], [716, 168]], { col: "#c9c3e2", col2: "#5a4f8a", grad: [700, 140, 560, 340], hard: 0.35, jag: 26, tex: 0.5 });
  BLOWN.forEach(([root, [ex, ey], w, bow], i) => {
    const k = 0.3 + 0.7 * hash(i + 3), tip = [ex - 34 * gust * k + 7 * Math.sin(t * 13 + i * 1.7) * gust, ey + 9 * Math.sin(t * 9 + i * 2.3) * gust];
    lock(P, root, tip, w, i < 4 ? MIDDLE : WHITE, bow, i % 4 === 2 ? VIOLET : undefined, gold);
  });
  for (const [root, tip, w, bow] of [[[716, 140], [590, 206], 52, 14], [[700, 200], [576, 282], 56, -16]]) lock(P, root, tip, w, WHITE, bow, undefined, gold);
  const brow = [[718, 174], [748, 154], [782, 158], [822, 184, 1], [792, 182], [804, 200, 1], [768, 190], [736, 196]];
  P.fill(brow, { col: "#bdb8c6", col2: "#e6e3ee", grad: [760, 196, 772, 158], hard: 0.4, jag: 10, tex: 0.3, ink: INK, inkW: 3.4 });
  for (let i = 0; i < 12; i++) { const h = (k) => hash(i * 5 + 200 + k), x = 160 + 300 * h(1), y = 40 + 300 * h(2), L = 50 + 110 * h(3) * (0.4 + gust); P.line([[x, y], [x - L * 0.6, y - 12 + 24 * h(4) + 9 * Math.sin(t * 9 + i)], [x - L, y - 24 + 46 * h(5)]], [2.6, 1.6, 0], i % 3 ? "#f4f0ff" : "#a99fe0", { wob: 0.5 }); }
  if (gold) {
    rimLine(P, [[728, 160], [750, 150], [778, 154]], 6); rimLine(P, [[786, 162], [806, 172], [822, 184]], 6);
    rimLine(P, [[812, 234], [834, 238], [846, 250]], 6); rimLine(P, [[806, 274], [828, 290], [842, 322]], 6); rimLine(P, [[845, 334], [850, 348], [854, 362]], 5);
  }
  if (flip) {
    P.fill(K.oval(960, 310, 105, 95), { col: [1.3, 0.85, 0.3], add: 1, soft: 90, a1: 0.45 + 0.1 * Math.sin(t * 14), wob: 0 });
    const sleeve = [[752, 420], [846, 440], [912, 512], [946, 600], [964, 578], [968, 540], [1094, 534], [1100, 622], [1052, 702], [976, 756], [890, 744], [828, 648], [770, 530], [736, 452]];
    P.fill(sleeve, { col: "#5c5488", col2: "#1c1640", grad: [900, 480, 940, 720], hard: 0.45, jag: 12, tex: 0.45, ink: INK, inkW: 6, rim: gold ? "#ffcb66" : VIOLET, rimW: 12, rimDir: [0.7, -0.7] });
    for (const q of [[[880, 620], [926, 676], [990, 690]], [[858, 590], [890, 668], [940, 724]], [[1000, 650], [1040, 640], [1084, 600]], [[790, 470], [850, 540], [872, 618]]]) { P.line(q, [0, 17, 0], "#0e0a22", { clip: sleeve, a1: 0.85 }); P.line(q.map(([x, y]) => [x - 4, y - 13]), [0, 6, 0], "#9c90d8", { clip: sleeve, a1: 0.75 }); }
    P.with((x, y) => [960 + (x - 856) * 1.2, 300 + (y - 326) * 1.2, 1.2], () => flipper(tinted(P, "#2c2262", 0.14, "#ffd58a"), { t, stroke: 0, arm: false }));
  }
}
function world(P, x, y, r, pull, t, { soft = 0, eye = [790, 302] } = {}) {
  const a = Math.atan2(eye[1] - y, eye[0] - x), c = Math.cos(a), s = Math.sin(a), tipU = 1 + 1.7 * pull;
  // unit disc to the sheet: nothing moves on the far half, the near half is drawn out and narrowed to a point
  const at = (u, v) => { const n = Math.max(0, u), U = u + 1.7 * pull * n ** 3, V = v * (1 - 0.6 * pull * n ** 3) + (U > 1 ? 0.07 * (U - 1) * Math.sin(U * 4 - t * 11) : 0); return [x + (c * U - s * V) * r, y + (s * U + c * V) * r]; };
  const body = Array.from({ length: 48 }, (_, i) => { const b = (i / 48) * 6.2832; return at(Math.cos(b), Math.sin(b)); });
  body[0] = [...body[0], pull > 0.4 ? 1 : 0];
  P.fill(body, { col: soft ? "#7f70bc" : "#cabef2", col2: soft ? "#1c1244" : "#4a3a92", grad: [...at(-0.75, -0.2), ...at(1.0, 0.2)], hard: 0.4, tex: 0.75, soft });
  [[-0.62, 0.07], [-0.3, 0.17], [0.02, 0.09], [0.3, 0.19], [0.56, 0.08], [0.76, 0.12]].forEach(([u0, w], i) => {
    const h = Math.sqrt(1 - u0 * u0);
    P.line(Array.from({ length: 17 }, (_, j) => { const v = mix(-h, h, j / 16), u = u0 + 0.22 * v + 0.3 * Math.sqrt(Math.max(0, h * h - v * v)); return at(Math.min(1, u), v); }), [r * w * 0.3, r * w, r * w * 0.3], i % 2 ? (soft ? "#b9aaec" : "#f4f0ff") : "#5a489e", { clip: body, a1: 0.85, tex: 0.9, soft: soft * 0.5, wob: r * 0.03 });
  });
  P.fill(Array.from({ length: 16 }, (_, i) => { const b = (i / 16) * 6.2832; return at(0.42 + 0.4 * Math.cos(b), 0.92 * Math.sin(b)); }), { clip: body, col: "#170e3e", a1: 0.55, soft: r * 0.24 });
  const limb = Array.from({ length: 15 }, (_, i) => { const b = 1.5708 + (i / 14) * 3.1416; return at(0.99 * Math.cos(b), 0.99 * Math.sin(b)); });
  P.fill([...limb, ...Array.from({ length: 13 }, (_, i) => { const b = 4.55 - (i / 12) * 2.82; return at(0.62 * Math.cos(b), 0.97 * Math.sin(b)); })], { clip: body, col: soft ? "#d8ccff" : "#fffaf0", a1: soft ? 0.8 : 0.9, soft: soft + r * 0.04 });
  if (!soft) P.line(limb.slice(1, -1), [0, 3.4, 3.4, 0], INK, { wob: 0.8 });
  if (!soft) [-0.5, -0.3, -0.1, 0.12, 0.3, 0.52].forEach((v, i) => {
    const start = 1.25 + 0.5 * hash(i + r), end = tipU + 0.35 + 1.3 * hash(i * 3 + r) * pull, lane = (U) => { const spread = v * mix(0.75, 0.2, smooth(1, tipU, U)) + v * 0.8 * smooth(tipU, tipU + 1.4, U) + 0.09 * (U - 1) * Math.sin(U * 4 - t * 11 + v * 5); return [x + (c * U - s * spread) * r, y + (s * U + c * spread) * r]; };
    const piece = (u0, u1, w) => [[1, i % 2 ? "#cdbfff" : "#ffffff"]].forEach(([g, col]) => P.line(Array.from({ length: 7 }, (_, j) => lane(mix(u0, u1, j / 6))), [0, r * w * g, r * w * g * 0.5, 0], col, { a1: smooth(0.15, 0.6, pull), tex: 0.8, wob: 2.4 }));
    piece(start, mix(start, end, 0.66), 0.085); piece(mix(start, end, 0.74), end, 0.055);
    for (let j = 0; j < 4; j++) { const h = (k) => hash(i * 9 + j * 5 + k + r), u = (h(1) + t * (0.8 + h(2))) % 1, [px, py] = lane(mix(tipU - 0.3, tipU + 1.7, u)), q = r * (0.03 + 0.06 * h(4)) * (1 - u), j2 = (h(3) - 0.5) * r * 0.4; P.fill([[px + j2 - q, py, 1], [px + j2, py - q * 0.8, 1], [px + j2 + q, py + q * 0.2, 1], [px + j2 - q * 0.2, py + q, 1]], { col: j % 2 ? "#efeaff" : "#b9a9f0", a1: pull * (1 - u * u), wob: 0.4 }); }
  });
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
    for (let i = 0; i < 90; i++) { const u = (hash(i + 5) + t * (0.6 + hash(i))) % 1, a = hash(i + 9) * 6.2832, r = 900 * (1 - u * u) + 130, L = 20 + 190 * u * pull, c = Math.cos(a), s = 0.72 * Math.sin(a); P.line([[EYE[0] + (r + L) * c, EYE[1] + (r + L) * s], [EYE[0] + r * c, EYE[1] + r * s]], [0, 1.5 + 6 * hash(i + 3), 0], i % 5 ? "#e8e4f6" : "#ffd58a", { a1: 0.7 * pull, wob: 0.5 }); }
    const reach = outCubic(ramp(0.15, 1.5, t));
    arm(P, 170, -0.7, 520, -2.35, 56, t, reach, 1);
    arm(P, 180, 1.0, 470, 2.5, 52, t, outCubic(ramp(0.3, 1.5, t)), 4);
    arm(P, 190, -0.5, 500, 0.55, 46, t, outCubic(ramp(0.4, 1.6, t)), 7);
  }, cam);
  F.cels((P) => {
    // the storm goes deep violet round his outline, so that the hair is the only white on his side
    P.fill([[-160, -40], [380, -20], [570, 150], [686, 300], [706, 440], [660, 560], [750, 820], [-160, 820]], { col: "#140a34", a1: 0.93, soft: 72, wob: 0 });
    const near = smooth(0.1, 1.3, t), drift = outCubic(t / 1.8);
    world(P, mix(1110, 1062, drift), mix(166, 182, drift), 86, mix(0.2, 1, near), t);
    world(P, mix(1210, 1140, drift), mix(432, 416, drift), 66, mix(0.15, 0.95, near), t + 3);
  });
  const near = { x: 640, y: 360, zoom: mix(1.0, 1.09, smooth(0, 1.8, t)), roll: 0.02 * (1 - push) };
  F.cels((P) => P.with((x, y) => [368 + (x - 640) * 0.8, 318 + (y - 230) * 0.8, 0.8], () => back(P, { t: twos(t), blow: [70 * pull + 9 * Math.sin(twos(t) * 17) * pull, -34 * pull] })), near);
  F.cels((P) => {
    const k = outCubic(ramp(0.3, 1.9, t));
    if (k > 0) world(P, mix(1720, 1330, k), mix(330, 240, k), 235, 0.05, t, { soft: 7, eye: [2200, 420] });
    // under line 1: plain dark violet, nothing in it
    P.fill([[790, 590], [1010, 556], [1400, 548], [1400, 820], [730, 820]], { col: "#150c34", a1: smooth(0.2, 0.55, t), soft: 46, wob: 0 });
    K.dust(P, t, { n: 70, big: 8, seed: 41, speed: -2, avoid: [900, 420, 460] });
  });
  return { ...K.LOOK, vig: 0.7, bloom: 0.55, knee: 0.86, fringe: 0.004 + 0.006 * punch, flash: Math.max(0.55 * (1 - smooth(0, 0.16, t)), t >= 0.6 ? 0.22 * Math.exp(-(t - 0.6) * 14) : 0), flashC: [0.6, 0.45, 1], zoomBlur: 0.09 * Math.exp(-t * 8) + 0.05 * punch, zoomAt: [EYE[0] / 1280, 1 - EYE[1] / 720] };
}

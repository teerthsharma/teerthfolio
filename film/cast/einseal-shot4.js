// Shot 4, bust from behind against the storm eye: the paths drag long, the planets shear, streaks run in. Only his hair moves.
import { flipper } from "./einseal.js";
import { storm, theEye } from "./einseal-enemy.js";
import * as K from "./einseal-kit.js";
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

const EYE = [845, 285], VIOLET = "#a98cff", INK = "#0b0716";
const BROW = ["#eeecf4", "#c6c1d2", "#857e96", "#565069"];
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
export function back(P, { t = 0, blow = [0, 0], flip = true, gold = false, pale = P } = {}) {
  const gust = Math.hypot(...blow) / 70;
  const sweater = [[548, 408], [452, 444], [318, 494], [232, 552, 1], [224, 660], [190, 960], [960, 960], [930, 660], [900, 540, 1], [850, 462], [800, 430], [732, 408]];
  P.fill(sweater, { col: "#4a4270", col2: "#130e28", grad: [800, 440, 520, 720], hard: 0.45, jag: 14, tex: 0.45, ink: INK, inkW: 6, rim: VIOLET, rimW: 24, rimDir: [0.75, -0.66] });
  for (let y = 440; y < 800; y += 22) for (let x = 270 + (y % 44); x < 910; x += 25) P.line([[x, y], [x + 7, y + 10], [x + 14, y]], [0, 2.4, 0], x > 660 ? "#8d7ed0" : "#6a619a", { clip: sweater, a1: 0.24 });
  for (const [q, w] of [[[[640, 470], [632, 580], [646, 720]], 24], [[[452, 520], [414, 610], [424, 740]], 20]]) { P.line(q, [0, w, 0], "#0e0a22", { clip: sweater, a1: 0.8 }); P.line(q.map(([x, y]) => [x + w * 0.7, y - 6]), [0, w * 0.3, 0], "#8d7ed0", { clip: sweater, a1: 0.7 }); }
  P.line([[236, 552], [318, 494], [452, 444], [548, 420]], [3, 9, 9, 2], "#8d7ed0", { clip: sweater });
  const head = [[566, 116], [640, 96], [712, 108], [754, 136], [774, 174], [778, 206], [796, 228], [836, 236], [848, 274], [822, 302], [794, 330], [756, 354], [704, 366], [650, 370], [576, 346], [522, 280], [516, 190]];
  P.fill(head, { col: "#aaa3b4", col2: "#453a70", grad: [820, 220, 620, 330], hard: 0.45, jag: 8, tex: 0.45, ink: INK, inkW: 5, rim: VIOLET, rimW: 14, rimDir: [1, -0.2] });
  const muzzle = [[792, 236], [816, 224], [846, 226], [868, 238], [880, 262], [880, 288], [866, 306], [838, 314], [806, 312], [786, 292], [782, 260]];
  pale.fill(muzzle, { col: "#e2dce6", col2: "#857d9e", grad: [842, 236, 800, 316], hard: 0.5, tex: 0.3, ink: INK, inkW: 4 });
  P.fill(K.oval(764, 219, 34, 24), { col: "#4c4264", a1: 0.75, soft: 9, clip: head });
  P.fill([[740, 219, 1], [758, 212], [782, 212], [799, 222, 1], [782, 234], [758, 232]], { col: "#1a0d12", ink: INK, inkW: 2.4 });
  P.fill(K.oval(777, 225, 9, 8, 12), { col: "#6b3a22" });
  P.fill(K.oval(781, 224, 3.8, 3.6, 8), { col: [1.6, 1.55, 1.45], wob: 0 });
  P.fill([[736, 217, 1], [744, 201], [768, 194], [792, 203], [803, 222, 1], [772, 218]], { col: "#beb6c4", col2: "#706488", grad: [778, 198, 762, 222], hard: 0.5, wob: 0.3 });
  P.line([[736, 217], [768, 218.5], [803, 223]], [2, 7.6, 3], INK, { wob: 0.3 });
  P.line([[742, 236], [766, 247], [796, 237]], [0, 4.4, 0], "#2e2648", { wob: 0.4 });
  const stache = [[858, 263], [884, 264], [895, 286], [893, 322, 1], [870, 308], [856, 348, 1], [838, 324], [816, 358, 1], [804, 330], [778, 354, 1], [770, 326], [742, 342, 1], [746, 318], [718, 320, 1], [736, 290], [762, 270], [794, 258], [830, 258]];
  pale.fill(stache.map(([x, y, c]) => [x, y + 9, c]), { col: "#322c44", a1: 0.5, soft: 8 });
  pale.fill(stache, { col: "#e4e0ea", col2: "#938da4", grad: [838, 264, 806, 350], hard: 0.45, jag: 10, tex: 0.36, ink: "#332d4a", inkW: 3.6 });
  for (let i = 0; i < 70; i++) {
    const u = (i % 24) / 23, x = 884 - 140 * u + 12 * (hash(i + 7) - 0.5), y = 262 + 30 * u * u + 46 * hash(i + 40);
    pale.line([[x, y - 6], [x - 8 - 8 * u, y + 14], [x - 22 - 14 * u, y + 24 + 10 * hash(i + 3)]], [0, 2.8, 0], i % 7 < 3 ? "#fbf9fd" : i % 7 < 5 ? "#655e78" : "#dbd7e0", { clip: stache, a1: 0.9, wob: 0.7 });
  }
  [[891, 320], [855, 344], [816, 353], [778, 350], [743, 339]].forEach(([x, y], i) => pale.line([[868 - i * 22, 266 + i * 5], [878 - i * 30, 296 + i * 4], [x - 12, y - 14]], [0, 5.5, 0], "#534c66", { clip: stache, a1: 0.85 }));
  pale.line([[872, 264], [838, 265], [798, 270], [750, 296]], [0, 8, 7, 0], "#fbf9fd", { a1: 0.9, wob: 0.5 });
  for (const q of [[[806, 240], [872, 210], [926, 214]], [[824, 250], [892, 250], [944, 272]], [[800, 256], [866, 262], [922, 308]]]) { P.line(q, [5.6, 3.8, 0], INK, { wob: 0.5 }); P.line(q, [2.8, 1.9, 0], "#f6f2ff", { wob: 0.5 }); }
  P.fill([[838, 224, 1], [866, 220], [885, 233], [884, 255], [870, 270], [851, 263], [840, 244]], { col: "#120c1c", ink: INK, inkW: 3 });
  P.line([[854, 232], [865, 230], [874, 235]], [0, 6, 0], "#e4dcff", { wob: 0 });
  const roll = [[476, 388, 1], [540, 354], [640, 342], [740, 354], [806, 390, 1], [800, 444], [724, 472], [640, 480], [556, 472], [482, 440]];
  P.fill(roll, { col: "#6a619a", col2: "#1d1740", grad: [760, 370, 540, 470], hard: 0.45, jag: 8, tex: 0.5, ink: INK, inkW: 6, rim: VIOLET, rimW: 16, rimDir: [0.8, -0.6] });
  for (let i = 0; i < 21; i++) { const u = i / 20, x = 488 + 306 * u; P.line([[x, 360 - 14 * Math.sin(3.14 * u)], [x + (u - 0.5) * 14, 420], [x + (u - 0.5) * 20, 480]], [3, 5, 3], u > 0.6 ? "#a595e4" : "#171035", { clip: roll, a1: 0.8 }); }
  pale.fill([[744, 138], [704, 108], [634, 104], [562, 132], [514, 210], [520, 290], [570, 348], [634, 356], [660, 318], [668, 262], [688, 208], [716, 168]], { col: "#c9c3e2", col2: "#5a4f8a", grad: [700, 140, 560, 340], hard: 0.35, jag: 26, tex: 0.5 });
  BLOWN.forEach(([root, [ex, ey], w, bow], i) => {
    const k = 0.3 + 0.7 * hash(i + 3), tip = [ex - 34 * gust * k + 7 * Math.sin(t * 13 + i * 1.7) * gust, ey + 9 * Math.sin(t * 9 + i * 2.3) * gust];
    lock(pale, root, tip, w, i < 4 ? MIDDLE : WHITE, bow, i % 4 === 2 ? VIOLET : undefined, gold);
  });
  for (const [root, tip, w, bow] of [[[716, 140], [590, 206], 52, 14], [[700, 200], [576, 282], 56, -16]]) lock(pale, root, tip, w, WHITE, bow, undefined, gold);
  for (const [root, tip, w, bow] of [[[740, 182], [804, 140], 30, -9], [[736, 190], [832, 154], 32, -10], [[734, 196], [848, 176], 30, -8], [[736, 200], [840, 197], 24, -7], [[732, 190], [806, 190], 30, -5]]) lock(pale, root, tip, w, BROW, bow);
  for (let i = 0; i < 12; i++) { const h = (k) => hash(i * 5 + 200 + k), x = 160 + 300 * h(1), y = 40 + 300 * h(2), L = 50 + 110 * h(3) * (0.4 + gust); P.line([[x, y], [x - L * 0.6, y - 12 + 24 * h(4) + 9 * Math.sin(t * 9 + i)], [x - L, y - 24 + 46 * h(5)]], [2.6, 1.6, 0], i % 3 ? "#f4f0ff" : "#a99fe0", { wob: 0.5 }); }
  if (gold) {
    rimLine(P, [[758, 162], [782, 148], [804, 140]], 6); rimLine(P, [[792, 170], [814, 159], [832, 154]], 6); rimLine(P, [[810, 178], [830, 173], [848, 176]], 6);
    rimLine(P, [[862, 226], [882, 236], [880, 252]], 6); rimLine(P, [[878, 266], [889, 286], [886, 302]], 6); rimLine(P, [[886, 304], [884, 320], [874, 314]], 5);
  }
  if (flip) {
    P.fill(K.oval(1020, 330, 90, 80), { col: [1.3, 0.85, 0.3], add: 1, soft: 76, a1: 0.3 + 0.08 * Math.sin(t * 14), wob: 0 });
    const sleeve = [[752, 420], [846, 440], [912, 512], [946, 600], [964, 578], [968, 540], [1094, 534], [1100, 622], [1052, 702], [976, 756], [890, 744], [828, 648], [770, 530], [736, 452]];
    P.fill(sleeve, { col: "#5c5488", col2: "#1c1640", grad: [900, 480, 940, 720], hard: 0.45, jag: 12, tex: 0.45, ink: INK, inkW: 6, rim: gold ? "#ffcb66" : VIOLET, rimW: 12, rimDir: [0.7, -0.7] });
    for (const q of [[[880, 620], [926, 676], [990, 690]], [[858, 590], [890, 668], [940, 724]], [[1000, 650], [1040, 640], [1084, 600]], [[790, 470], [850, 540], [872, 618]]]) { P.line(q, [0, 17, 0], "#0e0a22", { clip: sleeve, a1: 0.85 }); P.line(q.map(([x, y]) => [x - 4, y - 13]), [0, 6, 0], "#9c90d8", { clip: sleeve, a1: 0.75 }); }
    P.with((x, y) => [960 + (x - 856) * 1.2, 300 + (y - 326) * 1.2, 1.2], () => flipper(tinted(P, "#2c2262", 0.14, "#ffd58a"), { t, stroke: 0, arm: false }));
  }
}
// the planet's own bands run toward the eye, and go on off the torn half as ribbons: [lane, width of the ribbon, colour]
const LANES = [[-0.86, 11, "#f4f0ff"], [-0.57, 17, "#7450d0"], [-0.29, 11, "#d8ccff"], [0, 18, "#ffffff"], [0.29, 13, "#8a5ce8"], [0.57, 16, "#cabef2"], [0.86, 10, "#fff2d0"]];
// a whole ball until it cracks; then the far half stays round and lit, and the near half winds off round the storm's eye
function world(P, x, y, r, t, { soft = 0, eye = EYE } = {}) {
  const a = Math.atan2(eye[1] - y, eye[0] - x), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r];
  const split = t >= 0.6, tear = smooth(0.6, 1.75, t);
  const edge = Array.from({ length: 11 }, (_, i) => { const v = 1 - i / 5; return [...at(i % 10 ? (i % 2 ? 0.13 : -0.1) * (0.6 + hash(i + r)) : 0, v), 1]; });
  const round = (a0, a1, k = 1) => Array.from({ length: 25 }, (_, i) => { const b = mix(a0, a1, i / 24); return at(k * Math.cos(b), k * Math.sin(b)); });
  const body = split ? [...round(1.5708, 4.7124).slice(1, -1), ...edge.slice().reverse()] : round(0, 6.2832).slice(1);
  P.fill(body, { col: soft ? "#7f70bc" : "#cabef2", col2: soft ? "#1c1244" : "#4a3a92", grad: [...at(-0.75, -0.2), ...at(1.0, 0.2)], hard: 0.4, tex: 0.75, soft, ink: INK, inkW: soft ? 0 : 3.4 });
  for (const [v, w, col] of LANES) P.line([-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => at(u * Math.sqrt(1 - v * v * 0.8), v * (0.82 + 0.18 * Math.sqrt(1 - u * u)))), [0, r * w * 0.009, r * w * 0.009, 0], col, { clip: body, a1: 0.8, tex: 0.9, soft: soft * 0.5 });
  P.fill(Array.from({ length: 16 }, (_, i) => { const b = (i / 16) * 6.2832; return at(0.42 + 0.4 * Math.cos(b), 0.92 * Math.sin(b)); }), { clip: body, col: "#170e3e", a1: split ? 0.25 : 0.55, soft: r * 0.24 });
  P.fill([...round(1.5708, 4.7124, 0.99), ...Array.from({ length: 13 }, (_, i) => { const b = 4.55 - (i / 12) * 2.82; return at(0.62 * Math.cos(b), 0.97 * Math.sin(b)); })], { clip: body, col: soft ? "#d8ccff" : "#fffaf0", a1: soft ? 0.8 : 0.9, soft: soft + r * 0.04 });
  if (soft) return;
  const crack = ramp(0.42, 0.58, t);
  if (!split) { if (crack > 0) P.line(K.upto(edge.map(([u, v]) => [u, v]), crack), [2, 6, 2], "#fff6dc", { wob: 1.4 }); return; }
  P.line(edge.map(([u, v]) => [u, v]), [1, 5, 3, 5, 1], "#fff6dc", { a1: 1 - 0.55 * tear, wob: 1.4 });
  // one spiral round the eye (on screen an ellipse), u 0..1 from the torn edge to the hair's end
  const lane = (v) => {
    const [px, py] = at(-0.02, v * 0.92), th = Math.atan2((py - eye[1]) / 0.74, px - eye[0]), d = Math.hypot(px - eye[0], (py - eye[1]) / 0.74), sweep = 460 / d;
    return (u, off = 0) => { const b = th - sweep * u ** 1.3, q = d * (1 - (0.46 - 0.1 * v) * u ** 0.85) + off + 11 * u * Math.sin(u * 11 - t * 11 + v * 7); return [eye[0] + q * Math.cos(b), eye[1] + 0.74 * q * Math.sin(b)]; };
  };
  P.line(Array.from({ length: 12 }, (_, k) => lane(0)((0.85 * tear * k) / 11)), [r * 1.5, r * 1.1, r * 0.5, 0], "#0a0618", { soft: 22, a1: 0.72, wob: 0 });
  LANES.forEach(([v, w, col], i) => {
    const to = lane(v), end = mix(0.22, 1, tear) * (0.66 + 0.34 * hash(i * 3 + r)), q = [at(-0.55, v * 0.8), at(-0.3, v * 0.88), ...Array.from({ length: 30 }, (_, k) => to((end * k) / 29))], W = [0, w * 0.8, w, w * 0.72, w * 0.44, w * 0.2, 0.8];
    P.line(q.slice(2), W.slice(2).map((n) => n + 4.5), "#0a0716", { a1: 0.9, wob: 0.8 });
    P.line(q, W, col, { wob: 0.8, tex: 0.7 });
  });
  for (let i = 0; i < 14; i++) {
    const h = (k) => hash(i * 7 + k + r), age = t - 0.62 - 0.62 * (i / 14);
    if (age < 0) continue;
    const [px, py] = lane(LANES[(i * 3) % 7][0])(Math.min(0.96, 0.08 + age * (0.5 + 0.4 * h(1))), (i % 2 ? 1 : -1) * (15 + 30 * h(2))), q = 3.5 + 7.5 * h(3) ** 1.5, sp = age * 6 * (h(4) - 0.5) + i;
    const lump = [0, 0.8, 1.9, 2.6, 3.7, 4.6, 5.5].map((b, j) => [px + q * (0.4 + 1.2 * h(5 + j)) * Math.cos(b + sp), py + q * (0.4 + 1.2 * h(5 + j)) * Math.sin(b + sp), 1]);
    P.fill(lump, { col: i % 3 ? "#cabef2" : "#fffaf0", col2: "#2c1c68", grad: [px - q, py - q, px + q, py + q], hard: 0.6, ink: "#0a0716", inkW: 1.8, wob: 2.4 });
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
    for (let i = 0; i < 90; i++) { const u = (hash(i + 5) + t * (0.6 + hash(i))) % 1, a = hash(i + 9) * 6.2832, r = 900 * (1 - u * u) + 130, L = 20 + 190 * u * pull, c = Math.cos(a), s = 0.72 * Math.sin(a); P.line([[EYE[0] + (r + L) * c, EYE[1] + (r + L) * s], [EYE[0] + r * c, EYE[1] + r * s]], [0, 1.5 + 6 * hash(i + 3), 0], i % 5 ? "#e8e4f6" : "#ffd58a", { a1: 0.7 * pull, wob: 0.5 }); }
    const reach = outCubic(ramp(0.15, 1.5, t));
    arm(P, 170, -0.7, 520, -2.35, 56, t, reach, 1);
    arm(P, 180, 1.0, 470, 2.5, 52, t, outCubic(ramp(0.3, 1.5, t)), 4);
    arm(P, 190, -0.5, 500, 0.55, 46, t, outCubic(ramp(0.4, 1.6, t)), 7);
  }, cam);
  F.cels((P) => {
    // the storm goes deep violet round his outline, so that the hair is the only white on his side
    P.fill([[-160, -40], [380, -20], [570, 150], [686, 300], [706, 440], [660, 560], [750, 820], [-160, 820]], { col: "#140a34", a1: 0.93, soft: 72, wob: 0 });
    const drift = outCubic(t / 1.8);
    world(P, mix(1110, 1058, drift), mix(172, 192, drift), 100, t);
    world(P, mix(1204, 1132, drift), mix(440, 422, drift), 78, t - 0.08);
  });
  const near = { x: 640, y: 360, zoom: mix(1.0, 1.09, smooth(0, 1.8, t)), roll: 0.02 * (1 - push) };
  F.cels((P) => P.with((x, y) => [368 + (x - 640) * 0.8, 318 + (y - 230) * 0.8, 0.8], () => back(P, { t: twos(t), blow: [70 * pull + 9 * Math.sin(twos(t) * 17) * pull, -34 * pull] })), near);
  F.cels((P) => {
    const k = outCubic(ramp(0.3, 1.9, t));
    if (k > 0) world(P, mix(1780, 1400, k), mix(360, 290, k), 235, 0, { soft: 7, eye: [2200, 420] });
    // under line 1: plain dark violet, nothing in it
    P.fill([[790, 590], [1010, 556], [1400, 548], [1400, 820], [730, 820]], { col: "#150c34", a1: smooth(0.2, 0.55, t), soft: 46, wob: 0 });
    K.dust(P, t, { n: 70, big: 8, seed: 41, speed: -2, avoid: [900, 420, 460] });
  });
  const dark = 1 - smooth(0.1, 0.34, t), open = outCubic((t * 24 + 0.6) / 3);
  if (dark > 0) {
    F.cels((P) => P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#030207", a1: dark, wob: 0 }));
    F.cels((P) => P.with((x, y) => [x, EYE[1] + (y - EYE[1]) * open], () => theEye(P, t + 1, EYE)), cam);
  }
  return { ...K.LOOK, vig: 0.7, bloom: 0.55, knee: 0.86, fringe: 0.004 + 0.006 * punch, flash: t >= 0.6 ? 0.22 * Math.exp(-(t - 0.6) * 14) : 0, flashC: [0.6, 0.45, 1], zoomBlur: 0.09 * Math.exp(-t * 8) + 0.05 * punch, zoomAt: [EYE[0] / 1280, 1 - EYE[1] / 720] };
}

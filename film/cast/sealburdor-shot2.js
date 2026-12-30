// Shot 2, 1.8 s. A, ONE HUGE PLACE: the round library on its rock in the sea, its windows silver. B, the same from inside: shelves up into
// the dark, a glass on every shelf. Light: the moon outside, candle gold inside. Moves: the sea, the tilt up, the candles rising.
import * as K from "./sealburdor-kit.js";
import { oval, star } from "./sealburdor.js";
import { flat, motes } from "./hero-kit.js";
import { eyeSerpent, headSerpent } from "./sealburdor-enemy.js";
import { INK } from "./instinct-seal.js";
import { taper } from "./sealburdor-shot1.js";
import { hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

// round work seen from below: a ring at height y stands higher in front than at its sides
const wide = (y) => 108 + 26 * (y - 100) / 460, lift = (y) => (545 - y) * 0.05;
const ring = (y, grow = 0, n = 13) => Array.from({ length: n }, (_, i) => { const a = -1.5708 + (i / (n - 1)) * 3.1416; return [640 + (wide(y) + grow) * Math.sin(a), y - lift(y) * Math.cos(a)]; });
function cornice(P, y, h, grow) {
  P.fill([...ring(y, grow), ...ring(y + h, grow - 4).reverse()], { col: "#34407c", col2: "#10163a", grad: [640, y - 26, 640, y + h], hard: 0.5, ink: INK, inkW: 3 });
  P.line(ring(y + 1.5, grow), [2, 3.4, 2], "#a9c0ff");
  for (let i = 1; i < 12; i++) { const [x, yy] = ring(y + h, grow - 6)[i]; P.fill([[x - 5, yy - 1, 1], [x + 5, yy - 1, 1], [x + 2, yy + 9], [x - 2, yy + 9]], { col: "#0d1232" }); }
}
function arch(P, x, y, w, h, on, t, i, gold) {
  const q = (g) => [[x - w - g, y + h + g * 0.6, 1], [x - w - g, y - h * 0.2], [x - (w + g) * 0.72, y - h * 0.72], [x, y - h - g * 1.3], [x + (w + g) * 0.72, y - h * 0.72], [x + w + g, y - h * 0.2], [x + w + g, y + h + g * 0.6, 1]];
  P.fill(oval(x, y, w * 3.4, h * 1.5), { col: gold ? [0.3 * on, 0.16 * on, 0.04 * on] : [0.08 * on, 0.16 * on, 0.42 * on], add: 1, soft: w * 2.6, wob: 0 });
  P.fill(q(5), { col: "#5866a8", col2: "#1c2454", grad: [x - w, y - h, x + w, y + h], ink: INK, inkW: 2.4 });
  const c = gold ? [[2.1 * on, 1.25 * on, 0.42 * on], [1.0 * on, 0.4 * on, 0.1 * on]] : [[1.15 * on, 1.6 * on, 2.3 * on], [0.25 * on, 0.45 * on, 1.15 * on]];
  P.fill(q(0), { col: c[0], col2: c[1], grad: [x, y - h * 0.7, x, y + h], hard: 0.2 });
  for (let j = 0; j < 3; j++) {
    const yy = y - h * 0.34 + j * h * 0.52;
    P.line([[x - w, yy], [x + w, yy]], [3, 3, 3], "#0a1030", { wob: 0 });
    for (let k = -1; k <= 1; k++) if (hash(i * 9 + j * 3 + k) > 0.3) P.fill(oval(x + k * w * 0.56, yy - 6, w * 0.17, 4.6), { col: [2.4, 2.7, 3], wob: 0 });
  }
  P.line([[x, y - h], [x, y + h]], [2.6, 2.6, 2.6], "#0a1030", { wob: 0 });
  P.line([[x - w - 7, y + h + 4], [x + w + 7, y + h + 4]], [5, 6, 5], "#8fa4ea");
}
function cone(P, x, eave, tip, w, k) {
  const skirt = Array.from({ length: 11 }, (_, i) => { const u = i / 10 * 2 - 1; return [x + w * u, eave - k * Math.cos(u * 1.5708)]; });
  P.fill([[x, tip, 1], [x + w * 0.34, mix(tip, eave, 0.5)], [...skirt[10], 1], ...skirt.slice(1, 10).reverse(), [...skirt[0], 1], [x - w * 0.34, mix(tip, eave, 0.5)]], { col: "#4a2a68", col2: "#140c2c", grad: [x - w * 0.5, tip, x + w * 0.7, eave], hard: 0.55, ink: INK, inkW: 4, tex: 0.3, rim: "#a9b8ff", rimW: 9, rimDir: [1, -0.3] });
  for (let j = 1; j < 6; j++) { const v = j / 6; P.line(skirt.map(([sx, sy]) => [x + (sx - x) * v * (1 - 0.16 * (1 - v)), mix(tip, sy, v)]), [0, 3, 3, 0], "#170d2e"); }
  P.line([[x, tip], [x, tip - w * 0.34]], [5, 2], INK); P.line([[x, tip], [x, tip - w * 0.34]], [2.4, 1], "#ffd262");
}

// the tower on its rock, its foot at (640, 560): shot 6 draws it too, small
export function tower(P, t, { lit = 1 } = {}) {
  const on = (i) => lit * (0.8 + 0.2 * Math.sin(t * 3 + i * 1.7));
  P.fill([[462, 560], [470, 286], [536, 286], [540, 560]], { col: "#27336a", col2: "#0a0f2a", grad: [468, 300, 540, 320], hard: 0.55, ink: INK, inkW: 4, tex: 0.3 });
  cone(P, 503, 292, 188, 48, 10); arch(P, 497, 340, 9, 22, on(1), t, 1, true); arch(P, 497, 452, 9, 22, on(2), t, 2);
  P.fill([...ring(100), [wide(560) + 640, 560], [640, 590], [640 - wide(560), 560]], { col: "#222c60", col2: "#0d1232", grad: [640, 120, 640, 560], hard: 0.3, ink: INK, inkW: 5, tex: 0.4 });
  P.fill([[640 - wide(100), 100], [640 - wide(100) * 0.55, 90], [640 - wide(560) * 0.62, 570], [640 - wide(560), 560]], { col: "#080c24", a1: 0.62, soft: 9 });
  for (let y = 150; y < 552; y += 22) { P.line(ring(y), [0, 1.6, 1.6, 0], "#070b22"); for (let i = 0; i < 6; i++) { const a = -1.4 + i * 0.52 + hash(y + i) * 0.3, x = 640 + wide(y) * Math.sin(a), yy = y - lift(y) * Math.cos(a); P.line([[x, yy], [x + 1, yy + 21]], [1.4, 1.4], "#070b22"); } }
  P.line([[640 + wide(110) - 3, 110], [640 + wide(330) - 3, 330], [640 + wide(556) - 3, 552]], [2, 9, 2], "#9cb4ff");
  P.line([[640 - wide(110) + 3, 110], [640 - wide(330) + 3, 330], [640 - wide(556) + 3, 552]], [1, 3.4, 1], "#4f68c0");
  [178, 288, 396, 500].forEach((y, r) => [-1.12, -0.6, 0, 0.6, 1.12].forEach((a, i) => {
    if (r === 3 && i === 2) return;
    const x = 640 + wide(y) * Math.sin(a), yy = y - lift(y) * Math.cos(a);
    arch(P, x, yy, 4 + 12 * Math.cos(a), 30 - r, on(r * 5 + i), t, r * 5 + i, (r * 5 + i) % 7 === 3);
  }));
  arch(P, 640, 524, 19, 30, on(9), t, 77, true);
  for (const y of [222, 332, 440]) cornice(P, y, 12, 10);
  cornice(P, 104, 24, 22);
  cone(P, 640, 98, -34, 140, 24);
  for (const x of [590, 690]) { P.fill([[x - 16, 72], [x, 40, 1], [x + 16, 72], [x + 14, 76], [x - 14, 76]], { col: "#2a1844", ink: INK, inkW: 3 }); P.fill([[x - 6, 72, 1], [x - 6, 62], [x, 56], [x + 6, 62], [x + 6, 72, 1]], { col: [2.2 * lit, 1.4 * lit, 0.5 * lit] }); }
  star(P, 640, -84, 15, { a: 0.3 + 0.1 * Math.sin(t * 2) });
  // the crag: hard broken skyline, each peak a moonlit face, a black cleft and ledges
  const sky = [[300, 648], [334, 616], [348, 622], [392, 556], [408, 584], [420, 574], [444, 590], [468, 548], [492, 522], [508, 552], [524, 546], [556, 568], [600, 552], [640, 546], [690, 556], [724, 568], [750, 540], [788, 514], [806, 552], [822, 548], [852, 578], [884, 560], [916, 548], [934, 586], [956, 596], [978, 632], [1012, 656]].map((q) => [...q, 1]);
  P.fill([...sky, [860, 690, 1], [640, 712], [420, 688, 1]], { col: "#2a3566", col2: "#060816", grad: [480, 520, 640, 690], hard: 0.6, ink: INK, inkW: 5, jag: 7, tex: 0.9 });
  for (const [x, y, d] of [[392, 556, 1], [492, 522, 1.3], [788, 514, 1.3], [916, 548, 1]]) {
    P.fill([[x, y + 3, 1], [x - 16 * d, y + 40 * d, 1], [x - 10 * d, y + 52 * d, 1], [x - 40 * d, y + 96 * d, 1], [x - 12 * d, y + 88 * d, 1], [x - 4, y + 120 * d, 1], [x + 8, y + 58 * d, 1]], { col: "#5a70b8", col2: "#232d5c", grad: [x - 30, y, x, y + 100] });
    P.fill([[x + 2, y + 6, 1], [x + 22 * d, y + 44 * d, 1], [x + 12 * d, y + 62 * d, 1], [x + 34 * d, y + 118 * d, 1], [x + 4, y + 86 * d, 1], [x + 9 * d, y + 54 * d, 1]], { col: "#04060f", a1: 0.85 });
    P.line([[x - 30 * d, y + 66 * d], [x - 4, y + 60 * d], [x + 40 * d, y + 80 * d]], [0, 3.4, 0], "#0a0f24");
    P.line([[x - 30 * d, y + 70 * d], [x - 4, y + 64 * d]], [0, 2.2, 0], "#7f98e0");
  }
  for (let i = 0; i < 34; i++) { const x = 356 + 580 * hash(i + 60), y = 590 + 80 * hash(i + 61), r = 5 + 13 * hash(i + 62); if (Math.abs(x - 640) > 76) P.fill([[x - r, y + r * 0.3, 1], [x - r * 0.2, y - r * 0.6, 1], [x + r, y, 1], [x + r * 0.3, y + r * 0.5, 1]], { col: i % 3 ? "#0b1028" : "#38468a", a1: 0.9 }); }
  P.line(sky, sky.map((_, i) => (i && i < sky.length - 1 ? 1.6 + 2.6 * hash(i) : 0)), "#8aa4f0");
  const stair = [[640, 558], [690, 580], [596, 602], [684, 628], [612, 652], [660, 690]];
  P.line(stair, [8, 10, 12, 14, 16, 18], "#465499"); P.line(stair.map(([x, y]) => [x, y - 3]), [2, 2, 3, 3, 3, 3], "#c3d2ff");
  for (let i = 1; i < 5; i++) { const [x, y] = stair[i]; P.fill(oval(x, y - 12, 16), { col: [0.6, 0.34, 0.08], add: 1, soft: 15, wob: 0 }); P.fill(oval(x, y - 12, 2.4, 4), { col: [3, 2.2, 0.9], wob: 0 }); }
}
// the same tower from the waterline at its foot. v 0 the rock, 1 the eaves; a -1.57 its left edge, 1.57 its right
const foot = (v) => 650 - 556 * v, L = (v) => mix(300, 590, v), R = (v) => mix(915, 950, v), half = (v) => (R(v) - L(v)) / 2;
const at = (v, a, out = 1) => [L(v) + half(v) * (1 + out * Math.sin(a)), foot(v) - half(v) * (0.1 + 0.24 * v) * Math.cos(a)];
const band = (v, a0 = -1.5708, a1 = 1.5708, out = 1, n = 17) => Array.from({ length: n }, (_, i) => at(v, mix(a0, a1, i / (n - 1)), out));
const FLOORS = [0.03, 0.26, 0.46, 0.63, 0.77, 0.89, 1];
// one coil of black smoke round the middle: its front half, climbing to the right, both ends turning in behind the wall
const coilPts = (t, v, rise) => Array.from({ length: 21 }, (_, i) => { const a = mix(-1.66, 1.66, i / 20), [x, y] = at(v + rise * (i / 20 - 0.5), a, 1.1); return [x, y + 5 * Math.sin(t * 7 + i * 0.6)]; });
function ringSnake(P, t, v, rise, w, root = false) {
  const q = coilPts(t, v, rise);
  const wd = q.map((_, i) => w * (0.62 + 0.38 * Math.sin((Math.PI * (i + 1.5)) / 23)) * (root ? Math.min(1, i / 8) : 1));
  P.line(q.map(([x, y]) => [x + 2, y + w * 0.16]), wd.map((k) => k * 1.04), "#01020a", { a1: 0.9, soft: 14, wob: 0 });
  P.line(q.map(([x, y]) => [x + 3, y - 6]), wd, [0.34, 0.52, 1.35], { wob: 0.6 });
  P.line(q, wd.map((k) => k * 0.97), "#07040e", { wob: 0.6 });
  P.line(q.map(([x, y]) => [x, y + w * 0.2]), wd.map((k) => k * 0.42), "#150c2e", { wob: 0.6 });
  for (let i = root ? 6 : 1; i < 20; i++) { const [x, y] = q[i], r = wd[i] * 0.34; P.line([[x - 9, y - r], [x + 9, y], [x - 9, y + r]], [0, 3.6, 0], "#43347c", { wob: 0 }); }
}
function window_(P, v, dv, a, da, gold) {
  const q = [[...at(v, a - da), 1], [...at(v + dv * 0.72, a - da), 0], at(v + dv, a), [...at(v + dv * 0.72, a + da), 0], [...at(v, a + da), 1]];
  if (gold) P.fill(oval(...at(v + dv / 2, a), half(v) * da * 1.5), { col: [0.2, 0.1, 0.02], add: 1, soft: half(v) * da * 1.4, wob: 0 });
  P.fill(q, gold ? { col: [2.4, 1.5, 0.5], col2: [1.2, 0.55, 0.12], grad: [...at(v + dv, a), ...at(v, a)], hard: 0.2, ink: "#3a1c06", inkW: 3 } : { col: "#02030b", ink: "#141c40", inkW: 3 });
  const bar = gold ? "#3a1c06" : "#10162e";
  P.line([at(v, a), at(v + dv * 0.97, a)], [3, 2.4], bar, { wob: 0 });
  P.line([at(v + dv * 0.5, a - da), at(v + dv * 0.5, a + da)], [3, 3], bar, { wob: 0 });
  P.line([at(v - 0.008, a - da * 1.3), at(v - 0.008, a + da * 1.3)], [5, 5], gold ? "#c98a44" : "#111737", { wob: 0 });
}
function lowTower(P) {
  const eave = band(1, -1.5708, 1.5708, 1.16);
  P.fill([...band(1), [...at(0, 1.5708), 1], [R(0), 780, 1], [L(0), 780, 1]], { col: "#070b24", col2: "#02030c", grad: [860, 200, 420, 420], hard: 0.35, tex: 0.35, ink: "#01020a", inkW: 6 });
  const lit = (a) => [...band(0, a, a, 1, 2).slice(0, 1), ...Array.from({ length: 7 }, (_, i) => at(i / 6, a)), ...Array.from({ length: 7 }, (_, i) => at(1 - i / 6, 1.5708)), at(0, 1.5708)];
  P.fill(lit(0.98).slice(1), { col: "#1a2760", a1: 0.85 });
  P.fill(lit(1.3).slice(1), { col: "#4a68c0", col2: "#2a3c84", grad: [900, 90, 1000, 640] });
  for (let j = 1; j < 26; j++) { const v = j / 26; P.line(band(v, 0.55, 1.55, 1, 9), [0, 2.6, 2.6], "#04071c", { a1: 0.9, wob: 0 }); for (const a of [0.8, 1.12, 1.4]) { const o = 0.14 * (j % 2); P.line([at(v, a + o), at(v + 1 / 26, a + o)], [2.2, 2.2], "#04071c", { wob: 0 }); } }
  P.line(Array.from({ length: 9 }, (_, i) => at(i / 8, 1.5708)), [11, 9, 7, 5], [0.75, 1, 1.9], { wob: 0.5 });
  // windows: every storey dark but the lowest
  FLOORS.slice(0, -1).forEach((v, r) => {
    const h = FLOORS[r + 1] - v;
    for (const a of [-1.02, -0.52, -0.02, 0.48, 0.98]) window_(P, v + h * 0.24, h * 0.52, a, 0.105 - 0.03 * Math.abs(a), r === 0);
    const ledge = FLOORS[r + 1];
    P.fill([...band(ledge, -1.5708, 1.5708, 1.035), ...band(ledge - 0.022, -1.5708, 1.5708, 1.02).reverse()], { col: "#111a42", col2: "#03050f", grad: [960, foot(ledge), 560, foot(ledge)], ink: "#01020a", inkW: 3 });
    P.line(band(ledge, 0.45, 1.5708, 1.035, 8), [0, 3, 5], [0.5, 0.72, 1.5], { wob: 0 });
  });
  P.fill([...eave, [...at(1.34, 0.12, 0.1), 1]], { col: "#0b0722", col2: "#2a1c50", grad: [640, 0, 960, 80], hard: 0.55, jag: 9, tex: 0.3, ink: "#01020a", inkW: 5 });
  P.line(eave, [3, 6, 6], "#1a2050", { wob: 0 });
  P.line([eave[eave.length - 1], at(1.2, 0.62, 0.55), at(1.34, 0.12, 0.1)], [8, 6, 3], [0.7, 0.95, 1.9], { wob: 0 });
}
function crag(P) {
  const top = [[40, 720], [128, 668], [190, 676], [244, 616], [300, 646], [388, 628], [470, 660], [600, 640], [720, 662], [842, 634], [900, 650], [960, 598], [1024, 646], [1092, 624], [1150, 678], [1250, 720]].map((q) => [...q, 1]);
  P.fill([...top, [1250, 900, 1], [40, 900, 1]], { col: "#0a0f28", col2: "#02030a", grad: [900, 620, 400, 760], hard: 0.5, jag: 9, tex: 0.9, ink: "#01020a", inkW: 5 });
  for (const [x, y, d] of [[960, 598, 1.2], [1092, 624, 1], [842, 634, 0.8]]) P.fill([[x, y + 3, 1], [x + 40 * d, y + 30 * d, 1], [x + 22 * d, y + 46 * d, 1], [x + 58 * d, y + 92 * d, 1], [x + 8, y + 64 * d, 1]], { col: "#3a539c", col2: "#1a2658", grad: [x, y, x + 40, y + 90] });
  P.line(top, top.map((q) => (q[0] > 700 ? 4.5 : 1.6)), "#7d9ae8");
}
// one wave bursts on the rock: a single ragged fan thrown up and left by the wind, white at its torn edge
function breaker(P, a) {
  if (a < 0) return;
  const up = outCubic(ramp(0, 0.18, a)), down = inCubic(ramp(0.3, 0.86, a));
  if (down >= 1) return;
  const h = 440 * up * (1 - 0.5 * down), drop = 330 * down, lean = 150 + 230 * a;
  // height over the rock, u from left to right across the wide foot: a heavy mass, its crest thrown left
  const put = (u, k) => { const y = h * k; return [960 + 270 * u * (0.75 + 0.5 * k) - lean * k ** 1.7, 730 - y + drop]; };
  const ends = [[-1, 0.16], [-0.9, 0.52], [-0.78, 0.44], [-0.62, 0.86], [-0.48, 0.7], [-0.28, 1.08], [-0.14, 0.82], [0.04, 0.98], [0.18, 0.72], [0.36, 0.84], [0.5, 0.6], [0.7, 0.66], [0.82, 0.4], [1, 0.14]];
  const rim = ends.flatMap(([u, k], i) => { const q = [...put(u, k * (1 + 0.05 * Math.sin(a * 30 + i))), i % 2 ? 0 : 1], n = ends[i + 1]; return n ? [q, put((u + n[0]) / 2 + 0.06, (k + n[1]) / 2)] : [q]; });
  const foot = (k) => [[960 + 250 * k, 800, 1], [960 - 250 * k, 800, 1]];
  P.fill([...foot(1).slice(1), ...rim, foot(1)[0]], { col: "#e8f7ff", col2: "#7fb6e8", grad: [960 - lean, 730 - h, 990, 740], hard: 0.3, ink: "#0b2458", inkW: 4, jag: 17, wob: 2 });
  const body = rim.map(([x, y, c]) => [970 + (x - 970) * 0.88, 760 + drop + (y - 760 - drop) * 0.83, c]);
  P.fill([foot(0.82)[1], ...body, foot(0.82)[0]], { col: "#123a7a", col2: "#030b26", grad: [960 - lean * 0.6, 730 - h * 0.8, 1040, 700], hard: 0.25, jag: 14, tex: 0.5 });
  for (let i = 0; i < 11; i++) {
    const u = -0.66 + 0.13 * i, k = 0.3 + 0.38 * hash(i + 21);
    P.line([put(u * 0.8, 0.02), put(u * 0.85, k * 0.6), put(u - 0.1, k)], [0, 6 + 8 * hash(i + 22), 0], i % 3 ? "#245a9e" : "#7fb4e8", { wob: 2 });
  }
  // fine spray torn off the top, carried left
  for (let i = 0; i < 220; i++) {
    const n = 2 * (1 + Math.floor(11 * hash(i + 71))), [tx, ty] = rim[2 * n < rim.length ? 2 * n : n], far = (8 + 190 * hash(i + 72) ** 2) * (0.3 + 2 * a);
    const x = tx - far * (0.7 + 0.4 * hash(i + 74)) + 30 * (hash(i + 76) - 0.5), y = ty - far * (0.5 - hash(i + 75) * 0.45), r = (1 + 2.6 * hash(i + 73) ** 2) * (1 - down) * up;
    P.line([[x, y], [x + r * 5, y + r * 3]], [r * 1.5, 0], "#e4f5ff", { a1: 0.9, wob: 0 });
  }
}
function spray(P, a) {
  const k = a - 0.08;
  if (k < 0 || k > 0.62) return;
  for (let i = 0; i < 90; i++) {
    const g = -3.3 + 3.2 * hash(i + 31), v = 300 + 1500 * hash(i + 17) ** 2, d = v * outCubic(ramp(0, 0.6, k - 0.09 * hash(i + 2))), grow = 1 + 5 * k * hash(i + 8) ** 3;
    if (d < 260) continue; // nothing bunched at the foot: only drops already flung wide
    const x = 920 + Math.cos(g) * d * 1.1, y = 590 + Math.sin(g) * d * 0.7 + 420 * k * k, r = (3 + 9 * hash(i + 5)) * grow, soft = r > 22 ? r * 0.35 : 0;
    P.line([[x, y], [x - Math.cos(g) * r * 3.4, y - Math.sin(g) * r * 2.6]], [r * 1.5, 0], "#a8d8fa", { a1: 0.8 * (1 - ramp(0.4, 0.62, k)), soft, wob: 0 });
    P.fill(oval(x, y, r * 0.8, r), { col: "#f2fbff", a1: (soft ? 0.72 : 1) * (1 - ramp(0.42, 0.62, k)), soft, wob: 0 });
  }
}
// the head lies out from the upper coil to the left, and opens its eye
const headAt = (t) => [322 + 5 * Math.sin(t * 3), 296 + 4 * Math.cos(t * 2.4)];
function neckPts(t) {
  const [x, y] = headAt(t), q = coilPts(t, 0.57, 0.15);
  return [[x + 58, y - 12], [x + 130, y - 46], [x + 216, y - 56], [x + 300, y - 34], q[11], q[14]];
}
const NECK_W = [54, 56, 61, 68, 58, 30];
const neckRim = (P, t) => P.line(neckPts(t).map(([x, y]) => [x + 3, y - 7]), NECK_W, [0.34, 0.52, 1.35], { wob: 0.6 });
function watcher(P, t, open) {
  const [x, y] = headAt(t), s = 0.5, q = neckPts(t);
  P.line(q, NECK_W.map((w) => w * 0.97), "#07040e", { wob: 0.6 });
  P.line(q.slice(0, 5).map(([u, v], i) => [u, v + NECK_W[i] * 0.2]), [20, 24, 26, 26, 0], "#150c2e", { wob: 0.6 });
  for (let i = 1; i < 4; i++) { const [u, v] = q[i], r = NECK_W[i] * 0.34; P.line([[u - 9, v - r], [u + 9, v], [u - 9, v + r]], [0, 3.6, 0], "#43347c", { wob: 0 }); }
  P.with((u, v) => [x + s * u, y + s * v, s], () => {
    headSerpent(flat(P, "#07040e"), t, 0.35);
    P.line([[-330, -38], [-286, -76], [-200, -100], [-100, -142], [30, -184], [96, -176], [160, -140], [258, -58]], [3, 10, 9, 13, 14, 11, 8, 3], [0.34, 0.52, 1.35], { wob: 0 });
    P.line([[-296, 46], [-150, 28], [0, 20], [128, 40]], [2, 5, 4, 2], "#43347c", { wob: 0 });
    if (open < 0.05) { P.line([[-150, -66], [-96, -68], [-40, -78], [20, -92]], [0, 7, 6, 0], [0.16, 0.34, 0.12], { wob: 0 }); return; }
    P.fill(oval(-66, -80, 190, 120), { col: [0.14 * open, 0.34 * open, 0.08 * open], add: 1, soft: 130, wob: 0 });
    P.with((u, v) => [u, -78 + (v + 78) * open * 1.25, 1], () => eyeSerpent(P));
  });
}
const cloud = (P, x, y, w, a, col) => P.fill([[x - w, y + 8], [x - w * 0.6, y - 10], [x - w * 0.2, y - 6], [x + w * 0.1, y - 26], [x + w * 0.45, y - 8], [x + w, y + 4], [x + w * 0.4, y + 16], [x - w * 0.4, y + 18]], { col, a1: a, soft: 18, wob: 5 });

// the tower leans 12 degrees to the right about its foot, everything on it too
const LC = Math.cos(0.21), LS = Math.sin(0.21);
const lean = (x, y) => [640 + (x - 640) * LC - (y - 650) * LS, 650 + (x - 640) * LS + (y - 650) * LC];
function outside(F, t) {
  const k = outCubic(ramp(0, 0.6, t)), hit = t < 0.3 ? 0 : Math.exp(-(t - 0.3) * 10);
  const cam = { x: mix(628, 644, k), y: mix(416, 362, k) + 6 * hit * Math.sin(t * 90), zoom: mix(1.13, 1.0, k) + 0.035 * ramp(0.4, 0.95, t), roll: mix(-0.025, 0.006, k) };
  const far = { x: 640, y: 360 + (cam.y - 360) * 0.3, zoom: 0.98 + 0.05 * cam.zoom, roll: cam.roll };
  K.sea(F, t, { h: 640, moon: [1184, 176], ...far });
  F.cels((P) => {
    P.fill(oval(1184, 176, 190), { col: [0.06, 0.11, 0.3], add: 1, soft: 170, wob: 0 });
    cloud(P, 230 + 90 * t, 250, 300, 0.85, "#141d4a"); cloud(P, 1100 + 60 * t, 300, 230, 0.8, "#10183e"); cloud(P, 190 + 130 * t, 470, 300, 0.75, "#0c1434");
  }, far);
  F.cels((P) => { P.with(lean, () => { lowTower(P); ringSnake(P, t, 0.36, 0.18, 82); neckRim(P, t); ringSnake(P, t, 0.57, 0.15, 68, true); watcher(P, t, outBack(ramp(0.6, 0.72, t))); }); crag(P); }, cam);
  F.cels((P) => breaker(P, t - 0.3), cam);
  motes(F, t, K.COLD, 30, cam);
  F.cels((P) => [[-1, 694, 0], [1, 716, 2.4]].forEach(([d, base, o], j) => {
    const top = Array.from({ length: 12 }, (_, i) => { const x = -120 + i * 138; return [x + d * 60 * t, base + 24 * Math.sin(x * 0.009 * (j + 1) + t * 5 * d + o)]; });
    P.fill([[-200, 900, 1], ...top, [1500, 900, 1]], { col: j ? "#040a22" : "#081438", col2: "#01030c", grad: [640, base - 30, 640, base + 90], ink: "#31508c", inkW: 4, tex: 0.35 });
    if (!j) for (let i = 0; i < 26; i++) { const x = 420 + 440 * hash(i) + 8 * Math.sin(t * 7 + i), y = base + 8 + 40 * hash(i + 20), w = 6 + 18 * hash(i + 40); P.line([[x - w, y], [x, y - 1], [x + w, y]], [0, 3, 0], [1.4, 0.8, 0.22], { wob: 0 }); }
  }), cam);
  F.cels((P) => spray(P, t - 0.3));
  return { ...K.LOOK, vig: 0.5, zoomBlur: 0.06 * (1 - k) * smooth(0, 0.1, t) + 0.04 * hit };
}

function gallery(P, y, bow, s) {
  const arc = (d) => Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [640 + 780 * u, y + d - bow * (1 - u * u)]; });
  for (let i = 0; i < 25; i++) { const u = i / 24 * 2 - 1, x = 640 + 760 * u, b = y - bow * (1 - u * u); P.line([[x, b], [x, b - 54 * s]], [7 * s, 6 * s], "#150c12"); P.line([[x + 3 * s, b], [x + 3 * s, b - 54 * s]], [1.6 * s, 1.4 * s], "#8a5a30"); }
  P.line(arc(-56 * s), [10 * s, 12 * s, 10 * s], "#2a1812"); P.line(arc(-60 * s), [2.4, 3, 2.4], "#e0a85c");
  P.fill([...arc(0), ...arc(34 * s).reverse()], { col: "#3a2218", col2: "#0c0608", grad: [640, y - bow, 640, y + 34 * s], ink: INK, inkW: 4, tex: 0.5 });
  P.line(arc(3), [2.4, 4, 2.4], "#c98a44");
}
function inside(F, t) {
  const a = t - 0.95, k = smooth(-0.12, 0.85, a), s = k * 520, cam = { x: 640, y: mix(640, 190, k), zoom: mix(1.3, 1.08, k), roll: mix(0.055, -0.02, k) };
  K.library(F, t, { ...cam, pool: [640, 660], warm: 0.95 });
  F.cels((P) => {
    for (const [o, w, al] of [[0, 90, 0.1], [130, 46, 0.08], [220, 20, 0.1]]) P.fill([[1140 + o * 0.4, 130], [1210 + o * 0.4, 170], [520 + o + w, 800], [420 + o, 800]], { col: [0.25, 0.42, 1.0], add: 1, a1: al * 2.2, soft: 34, wob: 0 });
  }, cam);
  F.cels((P) => { gallery(P, -290 + s * 0.62, 70, 0.55); K.candle(P, 500, -130 + s * 0.62 - 40 * a, 0.34, [640, -200], t, { i: 8 }); });
  K.candles(F, t, [640, -260], {}, [[350, 560, 0.55], [930, 470, 0.46], [590, 330, 0.3], [760, 210, 0.22], [240, 300, 0.4], [1040, 690, 0.7], [520, 800, 0.62], [820, 760, 0.4], [430, 140, 0.24], [700, 40, 0.2]].map(([x, y, z]) => [x, y - (90 + 260 * z) * a + s * 0.25, z * 1.35]));
  F.cels((P) => [[0, 250, 1.0], [1, 20, 0.9], [2, -240, 0.8]].forEach(([r, y, z]) => {
    const yy = y + s * 0.95;
    for (const [x0, x1, xs] of [[-90, 392 - 26 * r, [46, 158, 270]], [900 + 26 * r, 1370, [1000, 1112, 1226]]]) { K.shelf(P, yy, x0, x1); xs.forEach((x, i) => K.jar(P, x, yy, 0.92 * z + 0.16 * hash(r * 7 + i + (x > 640)), hash(r * 5 + i * 3 + (x > 640 ? 2 : 0)) > 0.24, t, { i: i + r * 3 })); }
  }), {});
  F.cels((P) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 30, 1], [640, 150], [-200, 30, 1]], { col: "#03051a", a1: 0.85 * k, soft: 190, wob: 0 }));
  motes(F, t, K.GOLD, 46, cam);
  F.cels((P) => {
    gallery(P, -590 + s * 1.35, 130, 1.3);
    const gy = 690 + s * 1.3;
    K.shelf(P, gy, -90, 300); K.jar(P, 128, gy, 3.1, 1, t, { i: 21 });
    taper(P, 1178, 640 + s * 0.5 - 330 * a, 3.0, -0.2, t, { soft: 8 });
  });
  return { ...K.LOOK, zoomBlur: 0.06 * Math.exp(-a * 8) };
}
export const shot2 = (F, t) => (t < 0.95 ? outside(F, t) : inside(F, t));

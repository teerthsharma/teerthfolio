// The noon seal, our seal in a parody of Escanor. hero(P, o): the proud giant at noon. night(P, o): the thin barman after dark.
import { mix } from "../painter.js";
import { eyes, muzzle, sober } from "./instinct-seal.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#0d0a1c";
export const GOLD = ["#ffa820", "#e2780c", "#a84806", "#6c2604", "#ffd076"];
const sides = [(p) => p, flip];
export const ring = (x, y, rx, ry = rx, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const SKULL = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
const FUR = { fur: "#9b9599", dark: "#69626d", light: "#c6bdbc", pale: "#efe5dc" };
const COAT = { fur: "#aca5a6", dark: "#80788a", light: "#d9d1cf", pale: "#f8eee2", ink: INK, nose: "#2a2440" };
const HIDE = { col: "#a7a0a6", col2: "#3b3250", hard: 0.7, jag: 14, tex: 0.3, ink: INK, inkW: 6.5 };
const BRASS = { col: "#ffe394", col2: "#8a4612", hard: 0.75, ink: INK, inkW: 5 };
const VEST = { col: "#6e2438", col2: "#220a1c", hard: 0.7, jag: 8, tex: 0.18, ink: INK, inkW: 6 };
const cloth = (P, q, [lit, base], o = {}) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); P.fill(q, { col: lit, col2: base, grad: [mix(a, b, 0.2), c, mix(a, b, 0.7), mix(c, d, 0.75)], hard: 0.8, jag: 10, tex: 0.12, ink: INK, inkW: 5.5, ...o }); };
const ticks = (P, x, y, w, h, n, seed) => { for (let i = 0; i < n; i++) { const a = x + w * hash(i + seed), b = y + h * hash(i * 7 + seed); P.line([[a, b], [a + (a - 640) * 0.03, b + 14]], [2.4, 0], i % 2 ? "#8f7680" : "#fff6e6", { a1: 0.65 }); } };

// one broad lock [root a, root b, tip, bow]: two tones and one hard highlight
export function lock(P, [ax, ay, bx, by, tx, ty, bow], o = {}) {
  const z = o.z ?? 15, pal = o.pal ?? GOLD, mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(tx - mx, ty - my) || 1, nx = (-(ty - my) / L) * bow, ny = ((tx - mx) / L) * bow;
  const p = (x, y, u, k = 1) => [mix(x, tx, u) + nx * k, mix(y, ty, u) + ny * k];
  const q = [[ax, ay, 1], p(ax, ay, 0.45, 1.25), p(ax, ay, 0.84, 1), [tx, ty], p(bx, by, 0.7, 0.65), p(bx, by, 0.36, 0.7), [bx, by, 1]];
  P.fill(q, { z, col: pal[1], col2: pal[0], grad: [mx, my, tx, ty], hard: 0.45, jag: 14, tex: 0.16, ink: INK, inkW: o.ink ?? 4.6 });
  const low = p(ax, ay, 0.5)[1] > p(bx, by, 0.5)[1], [lx, ly, hx, hy] = low ? [ax, ay, bx, by] : [bx, by, ax, ay];
  P.fill([[lx, ly, 1], p(lx, ly, 0.5, low ? 1.2 : 0.65), [tx, ty, 1], p(mx, my, 0.45), [mx, my]], { z, clip: q, col: pal[2], wob: 0.3 });
  const u = mix(hx, mx, 0.45), v = mix(hy, my, 0.45);
  P.line([p(u, v, 0.14), p(u, v, 0.44), p(u, v, 0.76, 0.6)], [0, 10, 0], pal[4], { z, clip: q });
}

const HAIRLINE = [[518, 206], [528, 168], [552, 132], [590, 112], [640, 150], [690, 112], [728, 132], [752, 168], [762, 206]];
const MASS = [[518, 196], [512, 150], [530, 104], [566, 66], [622, 44], [690, 40], [744, 62], [768, 104], [768, 150], [764, 196]];
// five locks [root a, root b, tip, bow], brow to crown
const CREST = [[528, 168, 545, 140, 519, 90, -16], [546, 138, 618, 134, 582, 40, -32], [620, 138, 660, 140, 660, 27, -18], [650, 148, 726, 130, 734, 40, -34], [728, 132, 754, 172, 772, 90, -12]];
const BAR = [[640, 272, 1], [668, 266], [704, 278], [742, 288], [782, 288], [818, 274], [858, 244], [872, 222, 1], [866, 262], [838, 300], [796, 324], [744, 334], [696, 322], [662, 308], [640, 298, 1]];

export function moustache(P, t = 0, bare = false) {
  const sw = 1.5 * Math.sin(t * 4);
  P.with((x, y) => [640 + (x - 640) * 0.93, 286 + (y - 286) * 0.9, 0.93], () => wings(P, sw, bare));
}
function wings(P, sw, bare) {
  for (const [k, m] of sides.entries()) {
    const q = m(BAR).map(([x, y, c]) => [x, y + (x > 790 || x < 490 ? sw : 0), c]);
    if (!bare) P.fill(m(BAR).map(([x, y, c]) => [x + (k ? -8 : 8), y + 12, c]), { z: 37, col: "#3a1204", a1: 0.55, soft: 4 });
    P.fill(q, { z: 38, col: GOLD[k ? 1 : 0], col2: GOLD[k ? 2 : 1], grad: m([[660, 280], [720, 336]]).flat(), hard: 0.7, jag: 14, tex: 0.2, ink: INK, inkW: 5 });
    P.fill(m([[636, 290], [696, 304], [752, 314], [806, 300], [848, 276], [868, 248], [910, 250], [890, 360], [636, 360]]), { z: 38, clip: q, col: GOLD[2], wob: 0.2 });
    P.line(m([[654, 278], [700, 288], [748, 296], [794, 288], [842, 262]]), [0, 9, 10, 8, 0], GOLD[4], { z: 38, clip: q });
    P.line(m([[668, 294], [716, 310], [766, 312], [816, 292]]), [0, 3.6, 0], GOLD[3], { z: 38, clip: q });
  }
}
function whiskers(P, t) {
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const w = 2 * Math.sin(t * 3 + i), q = [[640 + s * (62 - 8 * i), 250 + i * 9], [640 + s * (130 + 6 * i), 234 + 7 * i + w], [640 + s * (196 - 8 * i), 234 + 16 * i + w * 2]];
    P.line(q, [6, 3.6, 0], INK, { z: 36, a1: 0.9 }); P.line(q, [3.8, 2, 0], "#fff8ee", { z: 36 });
  }
}

// o: { t, shut, open, yaw, pitch, roll, grow, bare }, grow 0..1 is the crest springing up, bare leaves off shadow and whiskers
export function head(P, o = {}) {
  const t = o.t ?? 0, T = turn(o), s = 1.13, g = o.grow ?? 1;
  P.with((x, y, z) => { const [a, b] = T(x, y, z); return [626 + (a - 640) * s, 460 + (b - 392) * s, s]; }, () => {
    P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { t, grin: 0, four: false, open: 0, low: 0, pal: FUR }));
    P.fill([[730, 100], [742, 180], [734, 226], [756, 262], [748, 300], [754, 326], [716, 364], [676, 396], [800, 400], [800, 100]], { z: 2, clip: SKULL, col: "#4a2c4c", a1: 0.42, wob: 0 });
    for (const m of sides) P.line(m([[522, 186], [508, 236], [508, 298], [524, 340], [560, 372]]), [0, 8, 9, 7, 0], "#ffdc9a", { z: 2, clip: SKULL });
    if (!o.bare) whiskers(P, t);
    P.fill(ring(640, 352, 104, 46), { z: 4, clip: SKULL, col: "#bbb1b4", soft: 20, wob: 0 });
    P.line([[606, 339], [640, 337], [674, 339]], [0, 5, 0], INK, { z: 24 });
    P.line([[614, 364], [640, 370], [666, 364]], [0, 3, 0], "#655d6c", { z: 3, a1: 0.7 });
    for (const [k, m] of sides.entries()) {
      const q = m([[515, 178, 1], [534, 168, 1], [532, 236], [527, 290, 1], [516, 252], [514, 212]]);
      P.fill(q, { z: 13, col: GOLD[k ? 2 : 1], col2: GOLD[k ? 1 : 0], grad: m([[500, 250], [556, 200]]).flat(), hard: 0.6, jag: 12, tex: 0.2, ink: INK, inkW: 4.6 });
      P.line(m([[523, 188], [522, 236], [526, 276]]), [0, 5, 0], GOLD[4], { z: 13, clip: q });
    }
    const lift = ([x, y]) => [640 + (x - 640) * (0.9 + 0.1 * g), 170 + (y - 170) * (0.55 + 0.45 * g)];
    P.fill([...MASS.map(lift), ...[...HAIRLINE].reverse().map(([x, y]) => [x, y, 1])], { z: 14, col: GOLD[1], col2: GOLD[0], grad: [640, 150, 680, 50], hard: 0.45, jag: 14, tex: 0.16, ink: INK, inkW: 5 });
    CREST.forEach(([ax, ay, bx, by, x, y, bow], n) => {
      const [tx, ty] = lift([x, y]);
      lock(P, [ax, ay, bx, by, tx + 1.2 * Math.sin(t * 5 + n * 1.7), ty, bow * g], { z: 14.2 + n * 0.2, ink: 3.6 });
    });
    for (const m of sides) {
      const q = m([[520, 162, 1], [554, 150], [592, 164], [628, 188, 1], [592, 181], [556, 171], [534, 172]]);
      P.fill(q, { z: 17, col: GOLD[0], col2: GOLD[2], grad: [560, 156, 584, 184], hard: 0.8, ink: INK, inkW: 3.4 });
    }
    eyes(P, { open: o.open ?? 0.66, shut: o.shut, look: o.look ?? [0, 3], iris: { col: "#ffc02a", dark: "#a83a06", ink: "#4a1602", glow: [0.14, 0.07, 0.01] } });
    moustache(P, t, o.bare);
  });
}

const both = (half) => [...half, ...flip(half.slice(1, -1)).reverse()];
const GIANT = both([[640, 380], [524, 374], [478, 420], [392, 440], [262, 442], [120, 450], [-10, 488], [-124, 576], [-170, 700], [-180, 820], [640, 820]]);
const quarter = (x, y) => [x - 30 * Math.max(0, 1 - ((x - 640) / 430) ** 2), y];
function chest(P) {
  cloth(P, GIANT, ["#b5adb0", "#6c6272"], { inkW: 7 });
  P.fill([[640, 446], [736, 456], [826, 502], [884, 588], [878, 690], [826, 820], [454, 820], [402, 690], [396, 588], [454, 502], [544, 456]], { clip: GIANT, col: "#fbecd2", col2: "#d2ab8a", grad: [520, 480, 780, 760], hard: 0.55, soft: 4, tex: 0.2 });
  P.fill([[452, 668], [540, 704], [640, 714], [740, 704], [828, 668], [790, 726], [640, 752], [490, 726]], { clip: GIANT, col: "#6e5266", a1: 0.4, soft: 10 });
  P.line([[446, 660], [540, 702], [640, 712], [740, 702], [834, 660]], [0, 8, 10, 8, 0], INK, { a1: 0.7 });
  for (const [k, m] of sides.entries()) {
    P.fill(m([[300, 500], [350, 580], [330, 680], [270, 740], [290, 650], [308, 570]]), { clip: GIANT, col: k ? "#54405e" : "#7c6674", a1: 0.7 });
    P.line(m([[276, 476], [338, 558], [334, 650], [276, 726]]), [0, 9, 8, 0], INK);
    P.line(m([[10, 520], [90, 476], [200, 462], [330, 466]]), [0, 16, 18, 0], k ? "#d9b98a" : "#fff0c4", { a1: 0.9 });
  }
  ticks(P, 500, 520, 280, 150, 34, 4); ticks(P, 40, 520, 200, 180, 24, 90); ticks(P, 1040, 520, 200, 180, 22, 150);
  [[150, 530, 14], [188, 566, 7], [118, 586, 9], [1150, 500, 11], [1112, 544, 6], [1204, 556, 7]].forEach(([x, y, r]) => P.fill(ring(x, y, r * 1.25, r, 10), { col: "#453c4c", a1: 0.5, soft: 1.5 }));
}

const TORN = [[352, 422, 1], [430, 432, 1], [422, 506], [390, 546, 1], [456, 568, 1], [392, 602, 1], [410, 650], [374, 678, 1], [460, 710, 1], [408, 732], [480, 764, 1], [434, 786], [512, 832, 1], [500, 880, 1], [270, 880, 1], [282, 760], [310, 680], [346, 626], [348, 550], [334, 480], [320, 444, 1]];
function rag(P, t) {
  for (const [k, side] of sides.entries()) {
    const m = k ? (a) => side(a).map(([x, y, c]) => [x - 58, y - 16, c]) : side;
    const q = m(TORN);
    P.fill(q.map(([x, y, c]) => [x + 14, y + 10, c]), { col: "#1c0c2a", a1: 0.45, soft: 4 });
    P.fill(q, { ...VEST, col: k ? "#7c2440" : "#a83654", col2: "#3a0e26", grad: m([[420, 560], [260, 720]]).flat(), rim: "#ffc070", rimW: 8, rimDir: [k ? -0.8 : 0.8, -0.5] });
    const lapel = m([[424, 432, 1], [422, 506], [390, 546, 1], [430, 560, 1], [406, 590], [398, 690, 1], [382, 600], [352, 530], [376, 432, 1]]);
    P.fill(lapel, { col: "#d0506a", col2: "#7a1c3a", grad: m([[420, 460], [360, 620]]).flat(), hard: 0.7, ink: INK, inkW: 5 });
    P.line(m([[308, 760], [352, 742], [390, 748]]), [8, 12, 8], INK, { clip: q });
    for (const [x, y, dx, dy] of [[434, 572, 34, -4], [436, 710, 30, 12], [498, 836, 34, -8]]) P.line(m([[x - 6, y], [x + dx * 0.5, y + dy * 0.5 - 5], [x + dx, y + dy + 5]]), [4, 3, 0], "#c0566a");
  }
  for (const [x, y, dx, dy] of [[330, 372, 36, 40], [196, 560, 52, 16]]) {
    const by = y + 5 * Math.sin(t * 3 + x), w = 18 * (0.75 + 0.25 * Math.abs(Math.cos(t * 4 + x)));
    P.line([[x + dx * 1.7, by + dy * 1.7], [x + dx * 0.6, by + dy * 0.6]], [0, 7, 2], "#fff0c0", { a1: 0.8 });
    P.fill(ring(x, by, w, 17), { ...BRASS, grad: [x - 8, by - 13, x + 8, by + 13] });
    for (const u of [-5, 5]) P.fill(ring(x + u * (w / 17), by, 2.6), { col: INK });
  }
  const band = [[532, 424], [562, 476], [606, 504], [640, 510], [686, 500], [728, 468], [750, 424]];
  P.line(band, [24, 27, 27, 27, 27, 27, 22], INK); P.line(band, [14, 16, 16, 16, 16, 16, 13], "#6c2660");
  for (const q of [[[578, 490, 1], [608, 506, 1], [582, 556], [568, 582], [578, 642, 1], [542, 614], [498, 644, 1], [522, 580], [544, 552]], [[668, 506, 1], [698, 494, 1], [708, 554], [736, 582], [766, 634, 1], [722, 620], [692, 662, 1], [684, 594], [686, 556]]]) {
    P.fill(q, { col: "#6c2660", col2: "#240c2c", grad: [q[0][0], q[0][1], q[4][0], q[4][1]], hard: 0.6, ink: INK, inkW: 5.5, rim: "#e0788c", rimW: 6, rimDir: [0.6, -0.8] });
    P.line([[(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], [q[3][0] + (q[3][0] < 640 ? -12 : -18), q[3][1] + 18]], [3, 6, 0], INK, { a1: 0.8 });
  }
}
// part: "chest" or "rag", so that a neck can go between them
export const bust = (P, o = {}) => P.with(quarter, () => { if (o.part !== "rag") chest(P); if (o.part !== "chest") rag(P, o.t ?? 0); });

export const BLADE = [[962, 148, 1], [1096, 122], [1226, 176], [1312, 290], [1330, 420], [1286, 546], [1180, 640], [1020, 672], [930, 656, 1], [1070, 590], [1136, 520], [1130, 462], [1070, 420], [962, 408, 1], [968, 352, 1], [1072, 346], [1122, 308], [1112, 236], [1050, 176]];
const OUT = [[1000, 148], [1100, 140], [1208, 190], [1286, 292], [1304, 412], [1264, 528], [1170, 612], [990, 658]];
const IN = [[1004, 156], [1084, 190], [1150, 250], [1170, 352], [1166, 450], [1150, 540], [1092, 600], [992, 656]];
function blade(P, o) {
  const t = o.t ?? 0, L = [962, 380], round = (r) => ring(...L, r, r, 28), closed = (q) => [...q, q[0]];
  P.fill([[986, 100, 1], [1024, 104, 1], [906, 850, 1], [862, 844, 1]], { col: "#7a4630", col2: "#2c141c", grad: [930, 440, 970, 446], hard: 0.6, ink: INK, inkW: 6 });
  P.line([[1018, 120], [905, 830]], [8, 6], "#ffd890");
  P.fill(BLADE, { col: "#e4ebfb", col2: "#a3aed0", grad: [1180, 200, 1150, 640], hard: 0.5, wob: 0.2 });
  const mid = OUT.map((p, i) => [mix(p[0], IN[i][0], 0.34), mix(p[1], IN[i][1], 0.34), 1]);
  for (const [a, b, c] of [[0, 3, "#f4f8ff"], [2, 5, "#aab6da"], [4, 7, "#d3ddf6"], [6, 8, "#929ec4"]]) P.fill([...mid.slice(a, b), ...IN.slice(a, b).reverse().map((p) => [...p, 1])], { col: c, clip: BLADE, wob: 0 });
  P.fill([[968, 140, 1], [1106, 108, 1], [1240, 168, 1], [1334, 290, 1], [1350, 424, 1], [1300, 556, 1], [1188, 654, 1], [1010, 688, 1], ...[...mid].reverse()], { col: "#ffffff", col2: "#d6defa", grad: [1270, 260, 1180, 640], clip: BLADE, wob: 0 });
  P.line(mid, [3, 4, 4, 4, 4, 4, 4, 2], "#7d88b4", { clip: BLADE });
  for (let i = 0; i < 18; i++) { const a = -1.5 + i * 0.172; P.line([[L[0] + 100 * Math.cos(a), L[1] + 100 * Math.sin(a)], [L[0] + 300 * Math.cos(a), L[1] + 300 * Math.sin(a)]], [2, 5, 2], "#9a7a70", { clip: BLADE, a1: 0.45 }); }
  for (const [r, w, col] of [[96, 9, "#e8a228"], [136, 17, "#f6bc3c"], [184, 8, "#d8901e"], [232, 19, "#f2b434"], [282, 9, "#d8901e"]]) { P.line(closed(round(r)), [w, w], col, { clip: BLADE }); P.line(closed(round(r + w * 0.75)), [3, 3], "#8a5a50", { clip: BLADE, a1: 0.7 }); }
  P.fill(ring(1130, 120, 220, 130), { col: [0.3, 0.2, 0.06], add: 1, soft: 90, clip: BLADE, wob: 0 });
  P.line([[962, 150], [1096, 126], [1222, 180], [1302, 290]], [6, 24, 22, 4], [1.6, 1.4, 0.9], { clip: BLADE });
  P.line(closed(BLADE), [22, 22], "#f2b535", { clip: BLADE });
  P.line(closed(BLADE), [7, 7], INK);
  P.fill(round(84), { col: [0.26, 0.15, 0.04], add: 1, soft: 50 + 5 * Math.sin(t * 6), wob: 0 });
  P.fill(round(66), { ...BRASS, grad: [930, 330, 1000, 440], inkW: 6 });
  P.fill(round(51), { col: "#fffdf0", col2: "#ffd25a", grad: [940, 350, 990, 420], ink: "#7a3c0c", inkW: 4 });
  P.fill(round(37), { col: "#ffb422", col2: "#c96f0c", grad: [945, 355, 985, 410], ink: "#7a3c0c", inkW: 4 });
  P.fill(round(22), { col: [2.2, 1.8, 0.85], ink: "#7a3c0c", inkW: 3, wob: 0 });
  for (const [a, b] of [[94, 5], [5, 72]]) P.fill([[-a, 0], [-5, -5], [0, -b], [5, -5], [a, 0], [5, 5], [0, b], [-5, 5]].map(([x, y]) => [L[0] + x, L[1] + y, 1]), { col: [2.4, 2.1, 1.2], a1: 0.85, wob: 0 });
  for (const v of [0.05, 0.93]) { const x = mix(1005, 884, v), y = mix(102, 846, v); P.fill([[x - 29, y - 14, 1], [x + 31, y - 5, 1], [x + 28, y + 15, 1], [x - 32, y + 6, 1]], { ...BRASS, grad: [x - 24, y, x + 24, y + 4] }); }
  P.fill([[1008, 36, 1], [1024, 86], [1036, 108], [1006, 122], [978, 106], [994, 80]], { ...BRASS, grad: [986, 70, 1032, 106] });
  const g = 1 + 0.15 * Math.sin(t * 9), gx = 1262, gy = 262;
  P.fill([[gx - 58 * g, gy], [gx - 5, gy - 5], [gx, gy - 46 * g], [gx + 5, gy - 5], [gx + 58 * g, gy], [gx + 5, gy + 5], [gx, gy + 46 * g], [gx - 5, gy + 5]].map((p) => [...p, 1]), { col: [3, 2.8, 2.2], wob: 0 });
}
export const AXE = (x, y) => [1085 + (x - 1130) * 0.785, 420 + (y - 397) * 0.785, 0.785];
export const LAMP = AXE(962, 380).slice(0, 2);
export const SUN = [1096, 108];
export const axe = (P, o = {}) => P.with(AXE, () => blade(P, o));
export function sun(P, x, y, k = 1, t = 0) {
  P.fill(ring(x, y, 190 * k), { col: [0.34, 0.2, 0.05], add: 1, soft: 140 * k, wob: 0 });
  for (let i = 0; i < 17; i++) {
    const a = ((i + 0.5 * hash(i + 11)) / 17) * 6.2832 + t * 0.6, L = (70 + 36 * hash(i + 4) + 4 * Math.sin(t * 7 + i)) * k, w = 0.07 + 0.06 * hash(i + 8), at = (r, d) => [x + r * Math.cos(a + d), y + r * Math.sin(a + d), 1];
    P.fill([at(54 * k, -w), at(L, -w * 0.12), at(L, w * 0.12), at(54 * k, w)], { col: "#ffcf3c", ink: "#7a2e04", inkW: 4 * Math.max(0.5, k), wob: 0.6 });
  }
  P.fill(ring(x, y, 46 * k, 46 * k, 28), { col: "#ffd44a", ink: "#8a3804", inkW: 5.5 * Math.max(0.5, k), wob: 0.6 });
  P.fill(ring(x - 3 * k, y - 3 * k, 33 * k, 33 * k, 28), { col: [2.6, 2.5, 2.1], wob: 0.4 });
}

function arm(P) {
  const q = [[1360, 850, 1], [1316, 660], [1200, 548], [1070, 494], [972, 510], [952, 610], [966, 706], [930, 850, 1]];
  P.fill(q, { ...HIDE, col: "#c4babc", col2: "#3c3054", grad: [1000, 520, 1200, 760], inkW: 8 });
  P.line([[1290, 640], [1190, 564], [1076, 512], [990, 520]], [0, 12, 10, 0], "#ffc264", { clip: q });
  for (const [x, y, r] of [[1140, 666, 17], [1096, 704, 9], [1192, 716, 12]]) P.fill(ring(x, y, r * 1.25, r, 12), { clip: q, col: "#3c3248", a1: 0.6, soft: 1.5 });
}
export const GRIP = [922, 596];
const paw = (x, y) => [GRIP[0] - (x - 925) * 1.8, GRIP[1] + (y - 525) * 1.8, 1.8];
// close 0..1: the three digits coming round the haft
export function grip(P, close = 1) {
  P.with(paw, () => {
    for (const [i, y] of [472, 522, 572].entries()) {
      const c = Math.max(0, Math.min(1, close * 1.5 - i * 0.25)), lift = (1 - c) * (1 - c);
      const at = (x, dy) => [x - 70 * lift * Math.max(0, (x - 900) / 100), y + dy - (x - 930) * 0.1 - 60 * lift * Math.max(0, (x - 900) / 100)];
      const q = [at(850, -6), at(900, -26), at(958, -25), at(994, -10), at(998, 10), at(976, 24), at(920, 24), at(856, 30)];
      P.fill(q, { ...HIDE, col: "#d6ccca", col2: "#62566e", grad: [at(950, -24), at(930, 30)].flat(), inkW: 8 });
      P.line([at(890, -20), at(940, -20), at(982, -10)], [0, 6, 0], [1.7, 1.45, 0.95], { a1: c });
      P.fill([[...at(988, -6), 1], [...at(1026, 6 + i), 1], [...at(992, 14), 1]], { col: "#2a2038", ink: INK, inkW: 4 });
    }
  });
}
export function specs(P, hx, hy, t = 0) {
  const a = 0.05 * Math.sin(t * 2.4), c = Math.cos(a), sn = Math.sin(a);
  const at = (u, v) => [hx + c * u - sn * v, hy + sn * u + c * v];
  for (const [k, u, v] of [[0, -46, 52], [1, 50, 68]]) {
    const rim = ring(0, 0, 41, k ? 38 : 41, 22).map(([x, y]) => at(u + x, v + y)), shut = [...rim, rim[0]];
    P.fill(rim, { col: "#b4d4ff", a1: 0.55 });
    P.line(shut, [19, 19], INK); P.line(shut, [9, 9], "#f0c060");
    P.line([at(u - 24, v - 7), at(u - 13, v - 24), at(u + 6, v - 29)], [0, 9, 0], "#ffffff");
  }
  const bridge = [at(-24, 20), at(-8, -2), at(6, 6), at(22, 38)], legs = [[at(-86, 48), at(-116, 28), at(-112, 2)], [at(90, 66), at(116, 92), at(96, 118)]];
  for (const q of [bridge, ...legs]) { P.line(q, [16, 16], INK); P.line(q, [7, 7], "#d89a48"); }
  P.fill([[hx + 34, hy - 30, 1], [hx - 8, hy - 10], [hx - 6, hy + 14, 1], [hx + 4, hy - 2], [hx + 36, hy - 10, 1]], { col: "#2a2038", ink: INK, inkW: 4 });
}

export function hero(P, o = {}) {
  const t = o.t ?? 0;
  P.light = [0.7, -0.7];
  bust(P, o);
  head(P, { yaw: -0.3, pitch: -0.13, roll: -0.02, ...o });
  if (o.prop === false) return;
  arm(P); axe(P, o); grip(P, o.close ?? 1); specs(P, 728, 592, t);
  sun(P, SUN[0], SUN[1], 0.72, t);
}

export function glasses(P, y0, z = 41) {
  for (const [k, x] of [573, 707].entries()) {
    const y = y0 + 8 * k, q = ring(x, y, 38);
    P.fill(q, { z, col: "#cfe4ff", a1: 0.16 });
    P.line([...q, q[0]], [8, 8], "#f0c060", { z });
    P.line([...ring(x, y, 43), [x + 43, y]], [3, 3], INK, { z });
    P.line([[x - 25, y - 8], [x - 15, y - 25], [x + 3, y - 31]], [0, 8, 0], "#ffffff", { z: z + 1, a1: 0.85 });
    P.line(k ? [[x + 38, y - 6], [x + 82, y0 - 61]] : [[x - 38, y - 6], [x - 74, y0 - 61]], [6, 5], INK, { z: 20 });
  }
  P.line([[610, y0 - 3], [640, y0 - 15], [670, y0 + 3]], [6, 6, 6], "#f0c060", { z: z + 1 });
}
// o: { stub: a round-ended bust, slide / lift: the glasses, glasses: false, sweat: false, shut }
export function night(P, o = {}) {
  const t = o.t ?? 0, rim = o.rim ?? "#ffc878", lit = { rim, rimW: 12, rimDir: [1, -0.25] }, slide = o.slide ?? 0;
  P.light = [0.8, -0.6];
  const torso = [[640, 372], [588, 352], [528, 366], [494, 428], [500, 540], ...(o.stub ? [[526, 618], [640, 652], [756, 618]] : [[494, 700], [488, 900], [794, 900], [790, 700]]), [784, 540], [790, 428], [756, 364], [696, 352]];
  P.fill(torso, { ...HIDE, col: "#ddd2cc", col2: "#4a4274", grad: [760, 440, 520, 700], ...lit });
  const hem = (a) => (o.stub ? a.map(([x, y, c]) => [x, Math.min(y, 640 - Math.abs(x - 640) * 0.2), c]) : a);
  P.fill(hem([[598, 390, 1], [552, 362], [532, 368], [552, 440], [544, 530], [526, 700], [522, 900], [646, 900], [646, 640, 1], [594, 512]]), { ...VEST, col: "#8c2a46", col2: "#2e0c20", grad: [640, 560, 500, 760] });
  P.fill(hem([[686, 388, 1], [730, 358], [756, 364], [736, 440], [744, 530], [760, 700], [762, 900], [646, 900], [646, 640, 1], [690, 512]]), { ...VEST, col: "#8c2a46", col2: "#2e0c20", grad: [750, 500, 660, 800], ...lit });
  for (const q of [[[598, 392], [596, 512], [646, 640]], [[686, 390], [690, 512], [646, 640]]]) P.line(q, [6, 16, 3], "#c0566a", { a1: 0.95 });
  if (!o.stub) for (const y of [664, 710, 756]) P.fill(ring(668, y, 13), { ...BRASS, grad: [661, y - 11, 675, y + 11] });
    for (const s of [-1, 1]) P.fill([[642, 500], [642 + s * 64, 470, 1], [642 + s * 68, 530, 1]], { col: "#3a1a44", col2: "#140820", grad: [642, 474, 642, 530], ink: INK, inkW: 5, rim: "#c0566a", rimW: 6, rimDir: [0.3, -1] });
  P.fill(ring(642, 500, 14, 16), { col: "#4a2250", ink: INK, inkW: 4 });
  P.fill([[596, 344], [612, 420], [650, 458], [712, 438], [718, 344]], { col: "#8a8090", col2: "#332a4c", grad: [700, 360, 640, 450], hard: 0.6, ink: INK, inkW: 5 });
  P.with((x, y) => [642 + (x - 640) * 0.9 + 16, y + 74, 1], () => P.with(turn({ yaw: o.yaw ?? 0.24, pitch: o.pitch ?? 0.2, roll: o.roll ?? 0.13 }), () => {
    P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { t, grin: 0, open: 0, low: 0, four: false, pal: COAT }));
    P.fill([[600, 70], [560, 180], [590, 260], [560, 330], [600, 400], [470, 400], [470, 70]], { clip: SKULL, z: 3, clipZ: 0, col: "#160c3c", a1: 0.55 });
    P.line([[766, 176], [776, 250], [764, 322], [722, 370]], [0, 10, 10, 0], rim, { z: 4, clip: SKULL });
    P.fill([[522, 150], [640, 128], [758, 150], [756, 214], [700, 234], [660, 214], [640, 224], [620, 214], [580, 234], [524, 214]], { clip: SKULL, z: 12, clipZ: 0, col: COAT.fur, col2: "#6c6478", grad: [720, 170, 560, 220], soft: 8, tex: 0.3 });
    for (const q of [[566, 126, 640, 106, 500, 168, 30], [644, 106, 718, 128, 782, 176, -28], [590, 110, 668, 104, 528, 140, 26], [628, 106, 690, 110, 604, 188, 18]]) lock(P, [...q.slice(0, 4), q[4] + 2 * Math.sin(t * 2.4 + q[0]), q[5], q[6]], { z: 13, ink: 4 });
    for (const [k, m] of sides.entries()) {
      const x = k ? 704 : 576, q = ring(x, 204, 27, 24);
      if (o.shut) {
        const d = k ? 1 : -1;
        P.fill(ring(x, 204, 31, 28), { z: 14, col: "#a49ca2", col2: "#6c6478", grad: [x, 188, x, 228], soft: 5, wob: 0 });
        P.line([[x - 27, 200], [x - 15, 211], [x, 215], [x + 15, 211], [x + 27, 200]], [2, 7, 8, 7, 2], INK, { z: 15 });
        for (const [u, v, a, b] of [[26, 201, 38, 204], [21, 208, 31, 217], [13, 213, 18, 225]]) P.line([[x + d * u, v], [x + d * a, b]], [5, 0], INK, { z: 15 });
        P.line([[x - 20, 192], [x, 196], [x + 20, 191]], [0, 3, 0], INK, { z: 15, a1: 0.7 });
      } else {
        P.fill(q, { z: 14, col: "#f4f1ee", col2: "#a8a4bc", grad: [x, 214, x, 184], hard: 0.6, ink: INK, inkW: 4 }); P.fill(ring(x + (k ? -5 : 7), 203, 7.5), { z: 15, col: "#2c160a" }); P.fill(ring(x + (k ? -8 : 4), 200, 2.4), { z: 15, col: [1.4, 1.4, 1.45] }); }
      P.line(m([[543, 196], [566, 178], [600, 182]]), [3, 7, 3], INK, { z: 15 });
      P.line(m([[552, 236], [576, 241], [598, 234]]), [0, 3, 0], INK, { z: 15, a1: 0.6 });
      const br = m([[526, 180, 1], [556, 170], [592, 152], [620, 138, 1], [622, 150], [594, 166], [562, 182], [532, 190, 1]]);
      P.fill(br, { z: 17, col: GOLD[0], col2: GOLD[2], grad: [570, 150, 576, 186], hard: 0.8, ink: INK, inkW: 3 });
      P.line(m([[610, 118], [626, 126], [636, 146]]), [0, 3, 0], INK, { z: 18, a1: 0.7 });
    }
    if (o.glasses !== false) P.with((x, y) => [x + (o.lift?.[0] ?? 0), y + (o.lift?.[1] ?? 0), 1], () => glasses(P, 268 + slide));
    for (const m of sides) {
      const q = m([[636, 282], [664, 278], [696, 290], [716, 328], [724, 390], [720, 466, 1], [704, 414], [692, 428, 1], [686, 362], [666, 316], [638, 298]]);
      P.fill(q, { z: 37, col: GOLD[1], col2: GOLD[0], grad: [690, 370, 690, 268], hard: 0.55, jag: 12, tex: 0.22, ink: INK, inkW: 4.6 });
      P.line(m([[660, 280], [700, 310], [712, 380], [718, 448]]), [0, 8, 6, 0], GOLD[2], { z: 37, clip: q });
      P.line(m([[656, 274], [690, 292], [708, 330]]), [0, 7, 0], GOLD[4], { z: 37 });
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.line([[640 + s * 56, 260 + 9 * i], [640 + s * 124, 250 + 16 * i], [640 + s * 178, 266 + 24 * i]], [4, 2.6, 0], "#f6e6d0", { z: 39 });
    if (o.sweat !== false) P.fill([[792, 130, 1], [808, 162], [800, 178], [782, 176], [776, 160]], { z: 40, col: "#bfe2ff", col2: "#5a86c8", grad: [784, 140, 804, 176], ink: INK, inkW: 3.4 });
  }));
}

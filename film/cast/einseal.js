// Sealbert Einseal: Albert Einstein worn by the seal. head, body, collar, flipper, pose(all, held), fromBehind.
// o: yaw pitch roll, shut, lid 0..1, tongue, blow [x, y], grow (hair), brow, stache, dim, stroke 0..1, body/hand false, t.
import { mix, mixc } from "../painter.js";
import { muzzle } from "./instinct-seal.js";
import { flip, hash, sealHead, SKULL, turn } from "./seal-head.js";

export const INK = "#15111f";
const GOLD = "#ffcf72", VIOLET = "#9a80e6";
const WHITE = ["#ffffff", "#eae8f3", "#b3adcb", "#7d759d"], MIDDLE = ["#f1eff8", "#d3d0e2", "#9d96ba", "#6c648f"], BEHIND = ["#cfccdf", "#aca7c4", "#7d759f", "#574f7a"];
const GREY = ["#d8d4dc", "#aca6b2", "#766f86", "#4d475e"], BROW = ["#e4e1e8", "#bdb8c6", "#857e96", "#565069"];
// the split light at half strength: what a lit tone becomes on the far side of the key
const FAR = ["#c3bfdc", "#918cb8", "#605893", "#3c3468"];
const far = (pal) => pal.map((c, i) => mixc(c, FAR[i], 0.55));
const SHADE = "#2b1a62";
let GROW = 1;
const DARK = "#171233"; // the unlit face and sweater, before he has arrived
const FUR = { fur: "#8b8483", dark: "#625c66", light: "#aea5a5", pale: "#e6dad0" };
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const mirror = (s) => (x, y) => [s ? 1280 - x : x, y];

// one pointed lock: root to tip, width, bowed and waved, a second point splitting off it, one hard highlight
function lock(P, [x, y], tip, w, o = {}) {
  const { bow = 0, wave = 0, z = 0, ink = 2.4, rimDir, split = 0, blow, t = 0, i = 0, gleam = 1 } = o;
  const shaded = tip[0] > 668, pal = shaded ? far(o.pal ?? WHITE) : o.pal ?? WHITE, rim = shaded && o.rim ? VIOLET : o.rim;
  tip = [x + (tip[0] - x) * GROW, y + (tip[1] - y) * GROW]; w *= 0.4 + 0.6 * Math.min(1, GROW);
  const b = blow ? 0.4 + 0.9 * hash(i + 3) : 0;
  const ex = tip[0] + 3 * Math.sin(t * 2.1 + i * 1.9) + (blow?.[0] ?? 0) * b, ey = tip[1] + 2.4 * Math.cos(t * 1.7 + i) + (blow?.[1] ?? 0) * b;
  const dx = ex - x, dy = ey - y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const half = (u) => w * 0.5 * Math.max(0, 1 - Math.max(0, u) ** 2.1) * (0.8 + 0.4 * Math.sin(3.14 * Math.max(0, u)));
  const at = (u, v = 0) => { const k = bow * Math.sin(3.14 * u) + wave * Math.sin(6.28 * u) + half(u) * v; return [x + dx * u + nx * k, y + dy * u + ny * k]; };
  const side = (v) => [-0.06, 0.16, 0.36, 0.56, 0.76, 0.9].map((u) => at(u, v));
  const a = side(1), c = side(-1);
  if (split && i % 3 === 0) (split > 0 ? a : c).splice(4, 1, at(0.62, split * 0.9), [...at(0.86, split * 2.5), 1], at(0.7, split * 0.5));
  const q = [...a, [ex, ey, 1], ...c.reverse()];
  if (ink > 1.7) for (const v of [-0.5, 0.4]) { const k = (hash(i * 5 + v * 9) - 0.5) * w * 0.9; P.line([at(0.6, v), at(0.92, v * 0.6), [ex + (dx / L) * 20 + nx * k * 0.5, ey + (dy / L) * 20 + ny * k * 0.5], [ex + (dx / L) * 28 + nx * k, ey + (dy / L) * 28 + ny * k]], [0, 3, 1.6, 0], pal[1], { z, wob: 0.6 }); }
  P.fill(q, { z, col: pal[1], col2: pal[0], grad: [...at(0, 0), ...at(0.6, 0)], hard: 0.3, jag: 14, tex: 0.2, ink: "#332c52", inkW: ink, inkV: 0.9, inkFade: 0.5, rim, rimW: 7, rimDir });
  const s = nx * 0.5 + ny * 0.86 > 0 ? 1 : -1, C = { z, clip: q };
  P.fill([at(-0.1, s * 0.1), at(0.3, s * 0.28), at(0.6, s * 0.1), [...at(0.93, 0), 1], at(0.62, s * 2.2), at(0.2, s * 1.6), at(-0.1, s * 1.5)], { ...C, col: pal[2] });
  P.fill([at(-0.1, s * 0.7), at(0.22, s * 0.75), [...at(0.6, s * 0.7), 1], at(0.3, s * 1.6), at(-0.1, s * 1.7)], { ...C, col: pal[3], a1: 0.75 });
  if (gleam) P.line([at(0.2, -s * 0.42), at(0.44, -s * 0.5), at(0.7, -s * 0.28)], [0, w * 0.13, 0], shaded ? "#d6d0f4" : "#ffffff", C);
  P.line([at(0.12, s * 0.02), at(0.4, -s * 0.1), at(0.66, s * 0.04), at(0.86, 0)], [0, 1.8, 1.4, 0], pal[3], { ...C, a1: 0.85 });
  P.line([at(0.2, -s * 0.66), at(0.45, -s * 0.74), at(0.62, -s * 0.6)], [0, 1.3, 0], pal[3], { ...C, a1: 0.6 });
}

const polar = (a, rx, ry, cy = 208) => [640 + rx * Math.sin(a), cy - ry * Math.cos(a)];
function wisps(P, n, seed, z, o) {
  const { t = 0, blow } = o;
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 7 + seed + k), a = mix(-2.3, 2.3, (i + h(1)) / n), r = (0.82 + 0.3 * h(2)) * GROW;
    let [x, y] = polar(a, 245 * r, 170 * r), d = a + (h(3) - 0.5) * 1.8;
    const c = (h(5) - 0.5) * 2.4 + 0.12 * Math.sin(t * 2.6 + i), q = [[x, y]], L = 14 + 20 * h(4);
    for (let k = 0; k < 3; k++) { x += Math.sin(d) * L + (blow?.[0] ?? 0) * 0.1; y -= Math.cos(d) * L - (blow?.[1] ?? 0) * 0.1; q.push([x, y]); d += c * (0.4 + 0.3 * k); }
    P.line(q, [2, 1.9, 1.2, 0], h(6) < 0.65 && a < 0.3 ? "#f4f2fb" : "#a49cd0", { z, wob: 0.6 });
  }
}
export function hairBack(P, o = {}) {
  const rim = o.rim ?? GOLD, { t, blow } = o;
  const mass = Array.from({ length: 34 }, (_, i) => { const a = -2.45 + (4.9 * i) / 33, out = i % 2, k = out ? 1.06 + 0.16 * hash(i + 3) : 0.83 + 0.08 * hash(i); return [...polar(a + (out ? 0.05 * Math.sign(a) : 0), 212 * k, 158 * k), out]; });
  P.fill([...mass, [690, 320], [640, 290], [590, 320]], { z: -40, col: BEHIND[2], col2: BEHIND[1], grad: [640, 320, 570, 70], hard: 0.35, jag: 22, tex: 0.3, ink: "#2c2548", inkW: 3, rim, rimW: 8, rimDir: [-0.7, -0.7] });
  wisps(P, 20, 3, -36, o);
  const BACK = [[-2.25, 232, 84, -26], [-1.82, 290, 112, 30], [-1.44, 312, 104, -34], [-1.08, 264, 116, 28], [-0.68, 222, 108, -26], [-0.24, 190, 104, 22], [0.24, 202, 108, -22], [0.7, 226, 112, 26], [1.1, 262, 110, -28], [1.48, 306, 108, 34], [1.86, 280, 110, -30], [2.28, 226, 84, 26]];
  BACK.forEach(([a, R, w, bow], i) => lock(P, polar(a, 92, 80), polar(a + 0.1 * Math.sin(i * 2.6), R, R * 0.78), w, { z: -30, pal: BEHIND, bow, wave: 9, split: i % 2 ? 1 : -1, rim: Math.abs(a) < 1.6 ? rim : VIOLET, rimDir: [Math.sin(a), -Math.cos(a)], t, i, blow, gleam: 0 }));
  const MID = [[-2.02, 216, 70, 22], [-1.62, 236, 80, -30], [-1.25, 250, 72, 26], [-0.88, 210, 82, -24], [-0.46, 186, 76, 20], [0.02, 168, 78, -24], [0.48, 192, 76, 22], [0.92, 214, 84, -26], [1.3, 254, 74, 30], [1.68, 238, 80, -28], [2.06, 214, 70, 24]];
  MID.forEach(([a, R, w, bow], i) => lock(P, polar(a, 96, 86), polar(a - 0.08 * Math.sin(i * 1.9), R, R * 0.8), w * 0.9, { z: -18, pal: MIDDLE, bow, wave: -13, split: i % 2 ? -1 : 1, t, i: i + 20, blow, ink: 1.8 }));
  frizz(P, 62, 900, -14, 0.85, 1.3, o);
  sides(P, o);
}
function frizz(P, n, seed, z, r0, r1, o) {
  const { t = 0, blow } = o;
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 11 + seed + k), a = (i % 2 ? 1 : -1) * mix(0.1, 2.25, h(1)), r = mix(r0, r1, h(2)) * GROW;
    let [x, y] = polar(a, 205 * r, 150 * r), d = a + (h(3) - 0.5) * 1.3;
    const c = (h(4) - 0.5) * 2 + 0.1 * Math.sin(t * 2.4 + i), q = [[x, y]], L = 10 + 16 * h(5);
    for (let k = 0; k < 3; k++) { x += Math.sin(d) * L + (blow?.[0] ?? 0) * 0.1; y -= Math.cos(d) * L - (blow?.[1] ?? 0) * 0.1; q.push([x, y]); d += c * (k ? 0.8 : 0.5); }
    P.line(q, [0, 1.6 + 1.4 * h(6), 1, 0], (a > 0.3 ? ["#c9c2f0", "#a99fe0", "#8d84c4", "#6d65a4"] : ["#ffffff", "#f1eff8", "#c3bfd8", "#8b83aa"])[Math.floor(4 * h(7) ** 1.2)], { z, wob: 0.5, a1: 0.95 });
  }
}
function sides(P, o) {
  const { t, blow } = o, rim = o.rim ?? GOLD;
  const set = (list, seed) => list.forEach(([x, y, tx, ty, w, bow, pal], i) => lock(P, [x, y], [tx, ty], w, { z: -12 + i * 0.3, pal: pal ?? WHITE, bow, wave: w * 0.13, split: i % 2 ? 1 : -1, t, i: i + seed, blow, ink: 1.9, rim: tx < 430 || tx > 850 ? rim : undefined, rimDir: [Math.sign(tx - 640) * 0.8, -0.6] }));
  set([[540, 280, 452, 344, 54, -14, MIDDLE], [530, 258, 386, 300, 70, -22], [532, 222, 292, 238, 76, 24], [536, 194, 312, 118, 78, -26], [548, 168, 404, 82, 74, 24], [528, 240, 392, 254, 48, 16, MIDDLE], [534, 204, 390, 192, 50, -12]], 40);
  set([[742, 278, 824, 348, 52, 16, MIDDLE], [750, 254, 888, 296, 68, 22], [748, 224, 932, 214, 76, -26], [744, 190, 982, 100, 76, 26], [728, 166, 866, 62, 70, -22], [752, 238, 878, 250, 46, -14, MIDDLE], [746, 204, 884, 180, 50, 12]], 60);
}
export function hairFront(P, o = {}) {
  const { t, blow } = o, rim = o.rim ?? GOLD;
  const cap = [[510, 196], [508, 140], [548, 96], [640, 76], [734, 96], [772, 142], [770, 196], [750, 144], [722, 108], [690, 100], [664, 110], [648, 92], [620, 102], [598, 98], [566, 112], [534, 146]];
  P.fill(cap, { z: 6, col: MIDDLE[1], col2: MIDDLE[0], grad: [580, 80, 700, 150], hard: 0.4, jag: 24, tex: 0.25 });
  P.fill([[668, 60], [660, 100], [684, 130], [676, 200], [800, 200], [800, 60]], { z: 6, clip: cap, col: SHADE, a1: 0.36 });
  const set = (list, seed) => list.forEach(([x, y, tx, ty, w, bow, pal], i) => lock(P, [x, y], [tx, ty], w, { z: 9 + i * 0.2, pal: pal ?? WHITE, bow, wave: w * 0.13, split: i % 2 ? 1 : -1, t, i: i + seed, blow, ink: 1.9, rim: tx < 470 || tx > 810 || ty < 20 ? rim : undefined, rimDir: [Math.sign(tx - 640) * 0.8, -0.6] }));
  set([[562, 126, 448, 58, 58, 20], [594, 104, 502, 26, 60, 24], [632, 96, 590, 2, 56, -22], [656, 96, 700, 0, 56, 22], [688, 106, 788, 30, 60, -20], [716, 128, 836, 76, 52, -16]], 80);
  set([[556, 128, 480, 106, 40, 14], [584, 104, 532, 60, 40, -14, MIDDLE], [622, 94, 578, 46, 40, 14], [650, 94, 664, 36, 38, -16, MIDDLE], [684, 100, 736, 54, 42, 14], [718, 128, 800, 112, 38, -12]], 100);
  set([[530, 190, 462, 146, 44, -16], [522, 214, 458, 232, 34, 12, MIDDLE], [750, 188, 824, 144, 42, 14], [758, 216, 826, 240, 32, -12, MIDDLE]], 120);
  frizz(P, 34, 500, 14, 0.86, 1.16, o);
  lock(P, [606, 100], [570, 130], 18, { z: 18, bow: 14, t, i: 7, blow, ink: 1.6 });
  lock(P, [664, 98], [708, 132], 15, { z: 18, bow: -14, t, i: 8, blow, ink: 1.6 });
}

function eyes(P, o) {
  for (const s of [0, 1]) P.with(mirror(s), () => {
    P.with((x, y) => [582 + (x - 582) * 1.1, 208 + (y - 208) * 1.12], () => {
      P.fill(oval(578, 204, 48, 36), { z: 14, col: "#4c4456", soft: 14, a1: 0.85 });
      P.fill([[540, 196], [560, 178], [590, 176], [618, 196], [600, 194], [578, 188], [558, 192]], { z: 14, col: "#2c2440", soft: 8, a1: 0.8 });
      const shape = [[548, 213, 1], [555, 198], [570, 190], [589, 189], [604, 197], [613, 209, 1], [602, 221], [584, 227], [565, 224]];
      if (o.shut) {
        P.fill(shape, { z: 15, col: "#b0aaab", col2: "#837d86", grad: [580, 228, 580, 192], hard: 0.5 });
        P.line([[547, 209], [561, 218], [581, 222], [600, 219], [615, 208]], [1.8, 5.6, 7, 5.6, 1.8], INK, { z: 17, wob: 0.25 });
        P.line([[556, 199], [574, 193], [594, 194], [607, 202]], [0, 2.6, 2.4, 0], "#3b3444", { z: 16 });
      } else {
        P.fill(shape, { z: 15, col: s ? "#a79bb0" : "#c9bcb4", col2: s ? "#665a82" : "#8a7a8c", grad: [582, 222, 582, 204], hard: 0.45, ink: INK, inkW: 2, wob: 0.2 });
        const d = 17 * (o.lid ?? 0), lidY = (x, y) => [x, y + d * Math.max(0, 1 - ((x - 581) / 38) ** 2)];
        const cl = { z: 15, clip: shape, wob: 0 }, ex = 584 + (s ? -3 : 3) * 0.4, ey = 210.5;
        P.fill(oval(ex, ey, 17, 17.5, 20), { ...cl, col: "#2a1412", col2: "#070304", grad: [ex, ey + 12, ex, ey - 8], hard: 0.35, ink: "#12070a", inkW: 3, inkV: 0.1 });
        P.fill(oval(ex, ey - 1, 8.5, 9.5), { ...cl, col: "#090406" });
        P.fill(oval(ex, ey + 9, 10, 4.6), { ...cl, col: "#7c4428", a1: 0.6, soft: 3 });
        P.fill(oval(ex + (s ? 5.5 : -5.5), ey - 4.5, 4.8, 4.6), { ...cl, col: [1.6, 1.55, 1.45] });
        P.fill(oval(ex + (s ? -5 : 5), ey + 5, 2.2), { ...cl, col: [1.2, 1.15, 1.05] });
        const edge = [[545, 217], [557, 212], [571, 208], [588, 207], [603, 209], [616, 215]].map(([x, y]) => lidY(x, y));
        P.fill([[542, 216, 1], [550, 196], [569, 184], [592, 183], [608, 192], [617, 213, 1], ...[...edge].reverse().slice(1, -1)], { z: 17, col: s ? "#777086" : "#9a9298", col2: s ? "#4e4764" : "#665e6e", grad: [580, 206, 580, 186], hard: 0.5, wob: 0.2 });
        P.line(edge, [2, 5.4, 6.8, 6.6, 5.2, 2], INK, { z: 18, wob: 0.2 });
        P.line([[558, 222], [572, 227.5], [588, 229], [603, 222]], [0, 2, 2, 0], "#3b3444", { z: 16 });
      }
      P.line([[550, 193], [566, 181], [590, 179], [608, 188]], [0, 2.4, 2.4, 0], "#3b3444", { z: 16 });
      P.fill([[556, 228], [575, 234], [595, 233], [608, 223], [604, 237], [590, 244], [570, 243]], { z: 16, col: "#d2cac8", a1: 0.75, soft: 2 });
      P.line([[553, 232], [566, 242], [584, 246], [600, 241], [609, 230]], [0, 2.4, 2.8, 2.2, 0], "#423a4c", { z: 16 });
      P.line([[563, 251], [580, 255], [595, 251]], [0, 1.8, 0], "#423a4c", { z: 16, a1: 0.8 });
    });
  });
}
function brows(P, o) {
  for (const s of [0, 1]) P.with((x, y) => [s ? 1280 - x : x, y - (s ? 6 + (o.cock ?? 0) : 0) - 46 * (1 - (o.brow ?? 1))], () => {
    const at = { z: 20, pal: s ? far(BROW) : BROW, t: o.t, ink: 2.2 };
    lock(P, [626, 180], [522, 194], 30, { ...at, bow: 17, split: 1, i: 30 });
    lock(P, [620, 173], [542, 156], 24, { ...at, bow: 8, split: -1, i: 31 });
    lock(P, [592, 172], [526, 174], 18, { ...at, bow: 8, i: 32, gleam: 0 });
  });
}
function creases(P) {
  for (const [y, w, d] of [[126, 46, 6], [142, 62, 8], [157, 54, 6]]) P.line([[640 - w, y + d], [640 - w * 0.45, y - 1], [640, y + 3], [640 + w * 0.45, y - 3], [640 + w, y + d - 2]], [0, 2.6, 1.8, 2.6, 0], "#4a4254", { z: 12, a1: 0.85 });
  P.line([[631, 172], [634, 184], [632, 194]], [0, 2.2, 0], "#4a4254", { z: 16, a1: 0.8 });
  P.line([[650, 173], [647, 182], [648, 190]], [0, 1.8, 0], "#4a4254", { z: 16, a1: 0.7 });
}
function moustache(P) {
  const half = [[640, 271], [664, 263], [694, 266], [724, 282], [748, 306], [766, 332], [786, 354, 1], [768, 352], [764, 362, 1], [746, 354], [732, 362, 1], [716, 353], [700, 362, 1], [686, 353], [672, 362, 1], [660, 354], [650, 358, 1], [640, 350]];
  const q = [...half, ...flip(half.slice(1, -1)).reverse()];
  P.fill(q.map(([x, y, c]) => [x, y + 10, c]), { z: 29, col: "#322c44", a1: 0.55, soft: 9 });
  P.fill(q, { z: 32, col: "#837d92", col2: "#d4d0da", grad: [628, 350, 648, 272], hard: 0.25, jag: 18, tex: 0.36, ink: "#332d4a", inkW: 2.6, inkV: 0.6 });
  const C = { z: 33, clip: q };
  for (const s of [0, 1]) P.with(mirror(s), () => {
    for (let i = 0; i < 90; i++) {
      const u = (i % 30) / 29, h = hash(i + 40 + s * 90), k = hash(i + 7 + s), x = 642 + 108 * u * (0.7 + 0.3 * h), y = 268 + 38 * u * u + 34 * h;
      P.line([[x, y - 6], [x + 10 + 14 * u, y + 11 + 6 * k], [x + 20 + 28 * u, y + 20 + 24 * u + 8 * k]], [0, 2.7, 0], i % 7 < 3 ? "#f8f5fa" : i % 7 < 5 ? "#655e78" : "#dbd7e0", { ...(i % 5 ? C : { z: 34 }), a1: 0.9, wob: 0.7 });
    }
    for (const [a, b, c] of [[[654, 298], [666, 318], [664, 342]], [[672, 290], [698, 318], [702, 352]], [[692, 286], [726, 318], [732, 356]], [[710, 290], [746, 318], [764, 354]]]) P.line([a, b, c], [0, 4.2, 0], "#534c66", { z: 34, clip: q, a1: 0.85 });
    P.line([[645, 278], [678, 274], [712, 292], [742, 322], [764, 344]], [0, 6.5, 6, 3, 0], "#fbf9fd", { ...C, a1: 0.9 });
  });
  P.line([[640, 273], [639, 302], [640, 346]], [2.4, 3.6, 2], "#3a3450", { z: 34 });
  P.fill([[640, 250], [650, 276], [676, 290], [668, 316], [690, 338], [670, 380], [820, 390], [820, 250]], { z: 34, clip: q, col: SHADE, a1: 0.42 });
}
// under the moustache: a sliver of grey chin and one short line; it opens only for the photograph
function mouth(P, o) {
  if (o.tongue) P.fill([[598, 330], [640, 322], [682, 330], [672, 372], [640, 382], [608, 372]], { z: 24, col: "#2a0a16", ink: INK, inkW: 4 });
  else P.line([[627, 372], [640, 370.5], [654, 372]], [0, 3.6, 0], INK, { z: 33, a1: 0.9 });
}
function tongue(P) {
  P.fill([[610, 350], [670, 350], [680, 384], [668, 420], [640, 434], [612, 420], [600, 384]], { z: 38, col: "#f59aa4", col2: "#c2506a", grad: [622, 366, 668, 426], hard: 0.6, ink: INK, inkW: 4 });
  P.line([[640, 356], [640, 390], [640, 418]], [0, 3.6, 0], "#96304e", { z: 38 });
}
function whiskers(P, o) {
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = 2 * Math.sin((o.t ?? 0) * 3 + i), x = 640 + s * (84 - 9 * i), y = 258 + i * 10;
    const q = [[x, y], [640 + s * (130 + 6 * i), y - 16 + 9 * i + w], [640 + s * (176 + 4 * i), y - 2 + 18 * i + w * 2], [640 + s * (200 - 4 * i), y + 28 + 24 * i + w * 2]];
    P.line(q, [4.4, 3.2, 2, 0], INK, { z: 40, a1: 0.8 }); P.line(q, [2.2, 1.7, 1, 0], "#fdfbff", { z: 40 });
    P.fill(oval(x, y, 3.2, 2.8, 8), { z: 40, col: INK, wob: 0 });
  }
}
function face(P, o) {
  P.with(muzzle, () => sealHead(P, { t: o.t, grin: 0, four: false, open: 0, low: 0, pal: FUR }));
  const on = { clip: SKULL, clipZ: 0 };
  for (const s of [0, 1]) P.with(mirror(s), () => P.fill([[506, 150], [590, 146], [634, 168], [628, 204], [618, 232], [596, 240], [560, 250], [508, 246]], { ...on, z: 13, col: FUR.fur, tex: 0.3, soft: 5 }));
  P.fill(oval(600, 132, 78, 42), { ...on, z: 9, col: "#ded4cc", a1: 0.65, soft: 28 });
  P.fill(oval(536, 262, 38, 66), { ...on, z: 9, col: "#d6cdc8", a1: 0.6, soft: 26 });
  for (const s of [0, 1]) P.with(mirror(s), () => {
    P.line([[596, 104], [544, 134], [516, 184], [506, 246], [508, 300], [520, 334]], [0, 30, 34, 30, 22, 0], "#3a3054", { ...on, z: 4, a1: 0.62, soft: 12 });
    P.line([[520, 176], [506, 232], [505, 290], [516, 328], [556, 370], [600, 388]], [0, 4.6, 5.4, 5, 3.6, 0], INK, { z: 2 });
  });
  creases(P);
  eyes(P, o);
  // the far side: violet, its edge following brow, socket, nose and muzzle
  P.fill([[664, 90], [670, 128], [656, 156], [684, 168], [706, 184], [668, 192], [650, 204], [650, 232], [668, 252], [698, 262], [694, 292], [662, 312], [668, 352], [650, 396], [830, 400], [830, 90]], { z: 19, ...on, col: SHADE, a1: 0.44, wob: 0.4 });
  P.fill([[520, 140], [590, 118], [610, 150], [560, 176], [548, 240], [590, 250], [566, 290], [500, 300]], { z: 9, ...on, col: "#ffcf8a", a1: 0.13, soft: 30 });
  P.line([[510, 276], [522, 336], [560, 372]], [0, 7, 0], "#ffd58a", { z: 2, ...on });
  P.line([[772, 276], [756, 338], [720, 372]], [0, 7, 0], VIOLET, { z: 2, ...on });
  if (o.dim) P.fill(SKULL, { z: 19, col: DARK, a1: 0.92 * o.dim, soft: 6 });
  mouth(P, o);
  const k = o.stache ?? 1, grow = (x, y) => [640 + (x - 640) * mix(0.3, 1, k), 270 + (y - 270) * mix(0.3, 1, k)];
  if (k > 0) P.with(grow, () => moustache(P, o));
  if (k > 0) P.with(grow, () => { for (const s of [0, 1]) P.with(mirror(s), () => {
    const pad = [[639, 271, 1], [628, 262], [612, 256], [590, 262], [576, 276], [578, 288], [594, 291], [612, 284], [628, 283], [639, 290, 1]];
    P.fill(pad, { z: 36, col: "#f4ebe4", col2: "#bcb0b6", grad: [598, 262, 612, 292], hard: 0.55, jag: 8, tex: 0.25, ink: "#3a3248", inkW: 2.4, inkV: 0.4 });
    if (s) P.fill(pad, { z: 36, col: SHADE, a1: 0.4 });
    for (const [x, y] of [[596, 270], [608, 266], [587, 279], [601, 279], [615, 275]]) P.fill(oval(x, y, 1.9, 1.7, 6), { z: 36, col: INK, wob: 0.3 });
  }); });
  if (o.tongue) tongue(P);
  if ((o.brow ?? 1) > 0) brows(P, o);
  if (k > 0.5) whiskers(P, o);
  P.line([[627, 242], [638, 237.5], [651, 240]], [0, 3.6, 0], "#ffe9c4", { z: 42, a1: 0.9 });
}

const round = (yaw, k, R = 175) => (x, y, z) => { const u = (x - 640) / R, v = Math.max(-1, Math.min(1, u)), a = Math.asin(v); return [640 + R * (Math.sin(Math.max(-1.571, Math.min(1.571, a + yaw))) + (u - v) * Math.cos(yaw)) + Math.sin(yaw) * z * k, y]; };
export function head(P, o = {}) {
  const { yaw = 0 } = o;
  GROW = o.grow ?? 1;
  P.with(turn({ ...o, yaw: 0 }), () => {
    P.with((x, y) => [x - 50 * Math.sin(yaw), y], () => hairBack(P, o));
    P.with(round(yaw * 0.85, 1.5), () => face(P, o));
    P.with((x, y, z) => { const [a, b] = round(yaw * 0.6, 1)(x, y, z), side = Math.max(0, Math.min(1, (x - 690) / 60)); return [a + 130 * side * Math.max(0, Math.sin(yaw) - 0.18), b]; }, () => hairFront(P, o));
  });
  GROW = 1;
}

const WOOL = { col: "#77737f", col2: "#423e55", hard: 0.55, jag: 14, tex: 0.4, ink: INK, inkW: 4.6 };
const RIB = { ...WOOL, col: "#8a8692", col2: "#4d4962" };
const HIDE = { col: "#b9b3b1", col2: "#6c6677", hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 4.6 };
const BODY = [[552, 384], [500, 392], [430, 414], [366, 460], [322, 534], [296, 640], [284, 900], [1010, 900], [994, 646], [958, 546], [900, 462], [830, 418], [774, 392], [728, 380]];
const broad = (x, y) => [640 + (x - 640) * 1.4, y];
function knit(P, q, x0, x1, y0, y1) { for (let y = y0; y < y1; y += 17) for (let i = 0, x = x0 + (y % 34); x < x1; x += 19, i++) P.line([[x, y], [x + 5, y + 7], [x + 10, y]], [0, 1.7, 0], (i + y) % 2 ? "#322d46" : "#a5a0ae", { clip: q, a1: 0.28 }); }
export function body(P) {
  P.with(broad, () => {
    P.fill(BODY, { ...WOOL, grad: [450, 440, 840, 650] });
    const C = { clip: BODY };
    for (const [q, w] of [[[[470, 450], [428, 522], [418, 640], [434, 760]], 22], [[[392, 524], [368, 614], [378, 700]], 15], [[[812, 456], [866, 540], [862, 660]], 24], [[[522, 566], [600, 614], [700, 604], [766, 552]], 18], [[[502, 660], [590, 706], [718, 698]], 16]]) {
      P.line(q, [0, w, w * 0.6, 0], "#413d55", { ...C, a1: 0.85 });
      P.line(q.map(([x, y]) => [x - w * 0.7, y - w * 0.35]), [0, w * 0.34, 0], "#a9a4b2", { ...C, a1: 0.7 });
    }
    knit(P, BODY, 300, 1000, 440, 700);
    P.fill([[730, 370], [708, 440], [724, 500], [772, 540], [756, 620], [730, 700], [724, 900], [1040, 900], [1040, 370]], { ...C, col: SHADE, a1: 0.44 });
    P.line([[540, 396], [480, 412], [420, 440], [372, 480], [336, 540], [312, 620]], [0, 5, 8, 8, 6, 0], "#ffd58a", C);
    P.line([[750, 396], [830, 434], [892, 484], [946, 560], [978, 660]], [0, 6, 8, 8, 0], VIOLET, C);
  });
}
const ROLL = [[486, 362, 1], [528, 392], [586, 390], [640, 394], [694, 390], [752, 394], [796, 356, 1], [838, 392], [820, 452], [756, 500], [668, 522], [566, 512], [486, 476], [446, 414]];
export function collar(P) {
  P.fill(ROLL.map(([x, y, c]) => [x, y + 16, c]), { col: "#1a142c", a1: 0.5, soft: 14 });
  P.fill(ROLL, { ...RIB, grad: [520, 400, 760, 500], tex: 0.5 });
  for (let i = 0; i < 27; i++) { const u = i / 26, x = 462 + 352 * u, y = 384 + 52 * Math.sin(3.14 * u) - 24 * u * u; P.line([[x, y], [x + (u - 0.5) * 20, y + 34], [x + (u - 0.5) * 36, y + 74]], [0, 4.6, 0], "#35304a", { clip: ROLL, a1: 0.8 }); }
  P.line([[470, 410], [524, 456], [600, 478], [680, 478], [752, 450], [818, 390]], [0, 6, 7, 6, 5, 0], "#2a2540", { clip: ROLL, a1: 0.9 });
  P.line([[466, 398], [524, 440], [600, 462], [680, 462], [748, 434], [812, 374]], [0, 5, 6, 5, 3, 0], "#c9c4d2", { clip: ROLL, a1: 0.6 });
  P.fill([[704, 360], [690, 430], [724, 540], [860, 540], [860, 340]], { clip: ROLL, col: SHADE, a1: 0.46 });
  P.line([[494, 368], [530, 394], [588, 392], [640, 396]], [0, 5, 4, 0], "#ffd58a", { clip: ROLL, a1: 0.8 });
}
function stroke(P, x, y, k) {
  if (k <= 0) return;
  const q = [[0, 0], [8, -40], [36, -70], [80, -84], [130, -76], [172, -50]].map(([u, v]) => [x + u, y + v]);
  const at = (u) => { const f = u * (q.length - 1), i = Math.min(q.length - 2, Math.floor(f)), v = f - i; return [mix(q[i][0], q[i + 1][0], v), mix(q[i][1], q[i + 1][1], v)]; };
  const part = (a, b) => Array.from({ length: 12 }, (_, i) => at(mix(a, b, i / 11)));
  const w = 13;
  P.line(part(0, Math.min(k, 0.72)), [w * 0.7, w, w], "#e9e6f6", { tex: 1.3, wob: 3.4, a1: 0.95 });
  if (k > 0.66) { P.line(part(0.66, k), [w, w * 0.8, 3], "#ffc963", { tex: 1.2, wob: 3.4 }); }
  P.line(part(0.03, Math.min(k, 0.7)).map(([u, v]) => [u + 6, v + 8]), [0, 3, 0], "#cfcbe0", { tex: 1.3, wob: 4, a1: 0.6 });
}
// the seal's own webbed flipper wrapped round a short fat stub, raised out of the sleeve
export const TIP = [856, 326];
export function flipper(P, o = {}) {
  P.with((x, y) => [x, y - (o.lift ?? 0)], () => {
    const arm = [[852, 1000], [842, 660], [850, 566], [872, 512], [956, 522], [978, 586], [996, 700], [1060, 1000]];
    if (o.arm !== false) {
      P.fill(arm, { ...WOOL, grad: [850, 560, 990, 720] });
      for (const [q, w] of [[[[876, 560], [900, 640], [900, 730]], 16], [[[862, 620], [930, 648], [984, 630]], 11]]) P.line(q, [0, w, 0], "#413d55", { clip: arm });
      P.line([[862, 540], [854, 650], [870, 780]], [0, 6, 0], "#a9a4b2", { clip: arm, a1: 0.7 });
      P.line([[960, 540], [984, 640], [1010, 790]], [0, 9, 0], VIOLET, { clip: arm });
    }
    const paw = [[880, 532], [864, 482], [856, 428], [862, 392], [880, 366, 1], [900, 372], [916, 350, 1], [932, 366], [954, 362, 1], [964, 386], [986, 398, 1], [982, 426], [996, 450, 1], [980, 494], [948, 534]];
    P.fill(paw, { ...HIDE, grad: [880, 400, 960, 500] });
    P.fill([[944, 340], [936, 440], [920, 540], [1020, 540], [1020, 340]], { clip: paw, col: SHADE, a1: 0.32 });
    for (const [a, b] of [[[882, 376], [898, 440]], [[918, 362], [924, 438]], [[954, 374], [944, 450]], [[982, 410], [962, 468]]]) {
      P.line([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], b], [3.4, 2.6, 0], "#3b3546", { clip: paw });
      P.fill([[a[0] - 6, a[1] + 8], [a[0] - 3, a[1] - 3, 1], [a[0] + 4, a[1] + 7]], { col: "#2a2432", ink: INK, inkW: 2 });
    }
    const chalk = [[838, 352, 1], [852, 334], [874, 322], [894, 322, 1], [924, 396], [916, 412], [884, 424], [872, 420, 1]];
    P.fill(chalk, { col: "#fffdf4", col2: "#b6aed2", grad: [870, 390, 912, 372], hard: 0.55, jag: 5, tex: 0.45, ink: INK, inkW: 4.6 });
    P.line([[852, 356], [872, 398], [884, 418]], [0, 7, 0], "#ffffff", { clip: chalk });
    for (let i = 0; i < 16; i++) { const x = 846 + 66 * hash(i + 3), y = 340 + 76 * hash(i + 9); P.line([[x, y], [x + 3, y + 7]], [0, 2.6, 0], "#8a82b0", { clip: chalk, a1: 0.8 }); }
    const face = [[838, 352, 1], [852, 334], [874, 322], [894, 322, 1], [884, 336], [866, 349], [848, 356]];
    P.fill(face, { col: "#dcd6ee", col2: "#fff6e2", grad: [846, 354, 886, 326], hard: 0.4, tex: 0.7, jag: 4, ink: INK, inkW: 3.4 });
    const tip = [[940, 366], [914, 356], [890, 362, 1], [896, 380], [918, 388], [944, 394]];
    P.fill(tip, { ...HIDE, grad: [890, 356, 940, 392], inkW: 4 });
    P.fill([[890, 362], [884, 368, 1], [894, 372]], { col: "#2a2432", ink: INK, inkW: 1.6 });
    const thumb = [[956, 470], [932, 426], [898, 398], [862, 392], [838, 404, 1], [844, 424], [866, 444], [878, 484], [880, 532], [956, 536]];
    P.fill(thumb, { ...HIDE, grad: [860, 410, 940, 520] });
    P.fill([[838, 404, 1], [828, 402], [836, 414]], { col: "#2a2432", ink: INK, inkW: 1.6 });
    P.line([[848, 418], [872, 414], [900, 428]], [0, 3, 0], "#3b3546", { clip: thumb });
    P.line([[988, 450], [982, 494], [956, 526]], [0, 7, 0], VIOLET);
    for (let i = 0; i < 34; i++) { const x = 840 + 132 * hash(i + 41), y = 386 + 130 * hash(i + 57) ** 1.6, r = 0.9 + 2.6 * hash(i + 77) ** 3; P.fill(oval(x, y, r, r * 0.8, 6), { col: "#fbf9ff", a1: 0.85, wob: 0.6 }); }
    P.fill([[850, 394], [880, 396], [900, 410], [872, 412]], { col: "#f1eefb", a1: 0.5, soft: 7 });
    const cuff = [[864, 512], [914, 524], [962, 516], [966, 562], [914, 574], [862, 558]];
    P.fill(cuff, { ...RIB, grad: [870, 520, 956, 570] });
    for (let i = 0; i < 9; i++) P.line([[870 + 11 * i, 512 + 4 * Math.sin((i / 8) * 3.14) + 2], [869 + 11 * i, 558 + 14 * Math.sin((i / 8) * 3.14)]], [2.8, 2.8], "#35304a", { clip: cuff });
    stroke(P, TIP[0] + 4, TIP[1] - 2, o.stroke ?? 1);
  });
  for (let i = 0; i < 16; i++) { const u = (hash(i + 700) + 0.4 * (o.t ?? 0)) % 1, x = 858 + 70 * (hash(i + 720) - 0.5), y = 340 - (o.lift ?? 0) + 150 * u * u; P.fill(oval(x, y, 1 + 2.4 * hash(i + 740) * (1 - u), undefined, 6), { col: "#f4f0ff", a1: 0.8 * (1 - u), wob: 0 }); }
}
export const HELD = (q) => (x, y) => [x + 54 - 50 * ((q.yaw ?? 0.2) - 0.2), y - 46];
export function pose(P, o = {}) {
  const q = { yaw: 0.2, pitch: 0.02, roll: -0.045, ...o };
  const dark = (shape) => q.dim && P.fill(shape, { col: DARK, a1: 0.86 * q.dim, soft: 4 });
  if (q.body !== false) P.with((x, y) => [640 + (x - 640) * (x > 640 ? 1 - 0.3 * q.yaw : 1 + 0.14 * q.yaw), y + (x - 640) * 0.04 * q.yaw], () => { body(P); P.with(broad, () => dark(BODY)); });
  const front = () => P.with((x, y) => [640 + (x - 640) * 1.04, 392 + (y - 392) * 1.04], () => head(P, q)), neck = () => P.with((x, y) => [x + 20 * Math.sin(q.yaw), y], () => { collar(P); dark(ROLL); });
  // the tongue hangs over the collar, so for the photograph the collar goes behind
  for (const draw of q.tongue ? [neck, front] : [front, neck]) draw();
  if (q.hand !== false) P.with(HELD(q), () => flipper(P, q));
}
// his back to us, filling the near corner: hair from behind, the collar roll, the sweater, the raised flipper
export function fromBehind(P, o = {}) {
  const t = o.t ?? 0;
  body(P);
  const roll = [[470, 400], [520, 366], [640, 350], [760, 366], [812, 398], [792, 446], [720, 474], [640, 482], [552, 472], [486, 440]];
  P.with((x, y) => [640 + (x - 640) * 1.04, 392 + (y - 392) * 1.04], () => {
    GROW = 1;
    hairBack(P, { ...o, rim: VIOLET });
    const nape = oval(640, 236, 118, 138, 24);
    P.fill(nape, { col: "#8d8798", col2: "#4c4466", grad: [700, 190, 600, 320], hard: 0.4, jag: 30, tex: 0.6 });
    for (let i = 0; i < 26; i++) {
      const a = mix(-3.14, 3.14, (i + 0.6 * hash(i + 400)) / 26), r = 0.84 + 0.36 * hash(i + 401), low = Math.cos(a) < -0.4;
      lock(P, [640 + 34 * Math.sin(a), 214 - 30 * Math.cos(a)], [640 + 240 * r * Math.sin(a), 222 - (low ? 120 : 186) * r * Math.cos(a)], 58 + 26 * hash(i + 402), { z: 3, pal: Math.sin(a) > 0 ? WHITE : MIDDLE, bow: 26 * (hash(i + 403) - 0.5), wave: 14 * (i % 2 ? 1 : -1), split: i % 2 ? 1 : -1, t, i: i + 30, blow: o.blow, rim: VIOLET, rimDir: [Math.sin(a), -Math.cos(a)] });
    }
    for (let i = 0; i < 9; i++) { const a = -2 + 0.5 * i; lock(P, [640 + 10 * Math.sin(a), 204], [640 + 112 * Math.sin(a), 214 - 90 * Math.cos(a)], 48, { z: 8, pal: MIDDLE, bow: 14, wave: 12 * (i % 2 ? 1 : -1), t, i: i + 60, ink: 2, blow: o.blow }); }
  });
  P.fill(roll, { ...RIB, grad: [760, 380, 540, 470], tex: 0.5 });
  for (let i = 0; i < 22; i++) { const u = i / 21, x = 484 + 316 * u; P.line([[x, 372 - 20 * Math.sin(3.14 * u)], [x + (u - 0.5) * 16, 430], [x + (u - 0.5) * 24, 490]], [0, 4.4, 0], "#35304a", { clip: roll, a1: 0.8 }); }
  P.line([[486, 400], [560, 364], [640, 354], [720, 364], [800, 402]], [0, 6, 7, 6, 0], VIOLET, { clip: roll });
  P.with(HELD({ yaw: 0.2 }), () => flipper(P, { ...o, stroke: 0 }));
}

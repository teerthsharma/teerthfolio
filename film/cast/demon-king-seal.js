// Sealnos Voldiseal: the Demon King from below, one hard light from the upper left, the violet Eyes of Destruction.
// head(P, o) on seal-head.js's sheet, body(P, o) under it, the walls behind from demon-king-seal-enemy.js, flakes across the lens.
import { mix } from "../painter.js";
import { flat } from "./hero-kit.js";
import { muzzle, sober } from "./instinct-seal.js";
import * as E from "./demon-king-seal-enemy.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";

const INK = "#0a0712", id = (p) => p, sides = [id, flip];
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
const RAVEN = ["#2c2548", "#15111f", "#0b0913", "#050408", "#a58cf0"];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// ---- hair: big locks over a dark cap ----------------------------------------------------------------------------------------------
// [root, tip, width at the root, bow]
const SIDE = [[[550, 118], [468, 288], 78, 54], [[730, 118], [812, 280], 78, -54], [[606, 100], [462, 168], 86, 32], [[680, 100], [822, 150], 86, -32], [[638, 108], [534, 34], 80, 24], [[650, 108], [772, 46], 80, -26]];
const BANGS = [[[652, 70], [524, 180], 86, 26], [[636, 70], [750, 172], 84, -28], [[674, 62], [596, 190], 74, 24]];
const TUFT = [[[622, 100], [558, 26], 66, -22], [[680, 98], [722, 18], 54, 22], [[566, 124], [434, 232], 56, -26], [[718, 118], [854, 196], 50, 30]];
const LONG = [[668, 72], [634, 244], 50, -17];
function lock(P, [root, tip, w, bow], i, o, z) {
  const t = o.t ?? 0, end = [tip[0] + 2.6 * Math.sin(t * 6.3 + i * 1.7), tip[1] + 2 * Math.cos(t * 5.1 + i)];
  const dx = end[0] - root[0], dy = end[1] - root[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, s = nx * -0.6 + ny * -0.8 > 0 ? 1 : -1;
  const at = (u, v, c) => [root[0] + dx * u + nx * (v * w * 0.5 + bow * Math.sin(Math.PI * u)), root[1] + dy * u + ny * (v * w * 0.5 + bow * Math.sin(Math.PI * u)), ...(c ? [c] : [])];
  const q = [at(-0.1, -0.5), at(0.2, -0.96), at(0.55, -0.66), [...end, 1], at(0.6, 0.5), at(0.22, 0.95), at(-0.1, 0.5)];
  P.fill(q, { z, col: "#130f22", col2: "#08060f", grad: [...root, ...end], hard: 0.4, ink: INK, inkW: 4.2, inkFade: 0.3, rim: "#7d63d6", rimW: 6, rimDir: [-0.6, -0.8] });
  const C = { z, clip: q, wob: 0.3 };
  P.fill([at(-0.1, s * 0.05), at(0.32, s * 0.16), at(0.68, s * 0.02), [...at(0.96, 0), 1], at(0.6, s * 1.2), at(0.2, s * 1.4), at(-0.1, s * 1.2)], { ...C, col: "#2a2648" });
  P.fill([[...at(0.17, s * 0.46), 1], at(0.34, s * 0.64), [...at(0.6, s * 0.36), 1], at(0.38, s * 0.3)], { ...C, col: "#9b93cc", wob: 0 });
  if (end[0] > 640) return;
  P.line([at(0.56, s * 0.66), at(0.78, s * 0.4), at(0.99, 0)], [0, 3.6, 0], "#ece6ff", { z, wob: 0 });
  P.line([at(0.14, s * 0.92), at(0.26, s * 0.95), at(0.4, s * 0.84)], [0, 2.8, 0], "#c9bdf5", { z, wob: 0 });
}
const CAP = [[506, 192], [508, 118], [552, 74], [640, 54], [728, 74], [772, 118], [774, 192], [748, 140], [712, 118, 1], [696, 144, 1], [668, 108, 1], [640, 134, 1], [610, 108, 1], [590, 146, 1], [566, 116, 1], [534, 140]];
const NAPE = [[502, 150], [640, 76], [778, 150], [798, 232], [790, 290, 1], [760, 244], [744, 286, 1], [724, 210], [556, 210], [536, 292, 1], [520, 248], [488, 296, 1], [482, 226]];

// ---- eyes and the film's sigil ----------------------------------------------------------------------------------------------------
// ---- the sign: (along, across) of one fin, tip at 1; each curls as it goes out, so it swims and is never a cross
const HALF = [[0.17, 0.05], [0.36, 0.03], [0.55, 0.034], [0.66, 0.085], [0.77, 0.19], [0.9, 0.25], [1.04, 0.27, 1], [0.95, 0.15], [0.87, 0.065], [0.84, 0, 1]];
const FIN = [...HALF.map(([u, v, c]) => [u, -v, c]), ...HALF.slice(0, -1).reverse()];
export function sign(P, x, y, r, spin, { disc = true, fat = 1, glow = 1, star = 1, ...o } = {}) {
  const at = (a0) => (u, v, c) => { const a = a0 + 0.5 * (u - 0.55), cs = Math.cos(a), sn = Math.sin(a); return [x + r * (u * cs - v * sn), y + r * (u * sn + v * cs), ...(c ? [c] : [])]; };
  const q = { wob: 0, step: 2, ...o };
  if (disc) P.fill(Array.from({ length: 24 }, (_, i) => [x + 1.16 * r * Math.cos(i * 0.2618), y + 1.16 * r * Math.sin(i * 0.2618)]), { ...q, col: "#1d0645" });
  for (let k = 0; k < 6; k++) {
    const p = at(spin + k * 1.0472 - 1.5708), fin = FIN.map(([u, v, c]) => p(u, v * fat, c));
    P.fill(fin, { ...q, col: [0.5 * glow, 0.16, 1.25 * glow], col2: [1.3 * glow, 0.66 * glow, 2.2 * glow], grad: [...p(0.2, 0), ...p(1, 0)], hard: 0.35, ink: "#0d0126", inkW: r * 0.028 });
    P.line([p(0.2, 0), p(0.5, 0), p(0.8, 0.02), p(0.98, 0.2 * fat)], [0, r * 0.022, r * 0.016, 0], [1.9 * glow, 1.35 * glow, 2.9 * glow], q);
  }
  P.fill(Array.from({ length: 12 }, (_, i) => { const a = spin - 1.0472 + i * 0.5236, k = (i % 2 ? 0.075 : 0.235) * star; return [x + r * k * Math.cos(a), y + r * k * Math.sin(a), 1]; }), { ...q, col: [2.7 * glow, 2.3 * glow, 3.2 * glow] });
  P.fill(Array.from({ length: 16 }, (_, i) => [x + 0.26 * r * star * Math.cos(i * 0.3927), y + 0.26 * r * star * Math.sin(i * 0.3927)]), { ...q, col: [0.6, 0.25, 1.2], add: 1, soft: r * 0.14 * star });
}
const LID = [[502, 209, 1], [534, 214], [570, 217], [596, 218], [610, 219, 1]];
const LOW = [[610, 219], [601, 238], [587, 250], [566, 255], [540, 249], [518, 232], [502, 209, 1]];
export function eye(P, side, o) {
  const c = side ? 694 : 586;
  P.with((x, y) => [c + (x - c) * 1.11, 216 + (y - 216) * 1.11, 1.11], () => orb(P, side, o));
}
function orb(P, side, o) {
  const { shut = false, glow = 1, look = [0, 0], open = 1, wide = 0, spin = 0.04 * Math.sin((o.t ?? 0) * 2), detail = false } = o, m = side ? flip : id;
  const fine = { wob: 0, step: 1 };
  P.fill(m([[500, 178, 1], [548, 174], [598, 184], [622, 205, 1], [596, 214], [550, 212], [508, 204]]), { z: 13, col: "#2a2038", a1: 0.45, soft: 6 });
  const top = LID.map(([x, y, c], i) => [x, i && i < 4 ? mix(y + 34, y, open) - 21 * wide : y - 6 * wide, c]);
  if (shut) {
    P.fill(m([...LID, ...LOW.slice(1, -1)]), { z: 14, col: "#8b8496", col2: "#453d55", grad: [570, 250, 570, 196], hard: 0.6, ink: INK, inkW: 2, ...fine });
    P.line(m([[504, 203], [534, 224], [570, 233], [604, 229], [630, 212]]), [3, 10, 11, 9, 3], INK, { z: 15, ...fine });
    P.line(m([[542, 243], [572, 248], [604, 241]]), [0, 3, 0], [1.1, 0.4, 2.4], { z: 15, a1: 0.7 * glow, ...fine });
    return;
  }
  const shape = m([...top, ...LOW.slice(1, -1)]), c = m([[571, 228]])[0], e = [c[0] + look[0], c[1] + look[1]], R = 31;
  P.fill(ring(e[0], e[1], 56, 36), { z: 14, col: [0.2 * glow, 0.03 * glow, 0.55 * glow], add: 1, soft: 18, wob: 0, cut: shape });
  P.fill(shape, { z: 14, col: "#7a68a8", col2: "#e4dcff", grad: [c[0], 214, c[0], 244], hard: 0.35, ...fine });
  const cl = { z: 14, clip: shape, ...fine };
  P.fill(ring(e[0], e[1], R, R, 48), { ...cl, col: [0.34 * glow, 0.01, 0.95 * glow], ink: "#1c0440", inkW: 1.2 });
  for (const [k, col, soft] of [[26, [0.68, 0.09, 1.65], 5], [21, [1.2, 0.5, 2.3], 6], [15, [1.9, 1.5, 2.8], 7]]) P.fill(ring(e[0], e[1], k, k, 48), { ...cl, col: col.map((v) => v * glow), soft });
  if (detail) for (let i = 0; i < 150; i++) {
    const a = i * 0.0419 + 0.02 * hash(i), r0 = 16 + 7 * hash(i + 4), r1 = 25 + 6 * hash(i + 8);
    P.line([[e[0] + r0 * Math.cos(a), e[1] + r0 * Math.sin(a)], [e[0] + r1 * Math.cos(a + 0.03), e[1] + r1 * Math.sin(a + 0.03)]], [0, 0.5, 0], i % 3 ? [0.3, 0.02, 0.8] : [2.4, 1.8, 3.2], { ...cl, a1: 0.65 });
  }
  P.fill(ring(e[0], e[1], 21, 21, 40), { ...cl, col: "#14022e", soft: 6 });
  sign(P, e[0], e[1], 27, spin, { ...cl, disc: false, fat: 1.45 });
  P.fill(m([[496, 180], [640, 180], [640, 210], [602, top[3][1] + 5], [570, top[2][1] + 5], [536, top[1][1] + 5], [496, 199]]), { ...cl, col: "#2a0860", a1: 0.4, soft: 3 });
  P.fill([[e[0] - 18, e[1] - 5, 1], [e[0] - 14, e[1] - 11, 1], [e[0] - 10, e[1] - 5, 1], [e[0] - 14, e[1] - 1, 1]], { ...cl, col: [2.8, 2.6, 3.2] });
  P.fill(m([...top, [614, 200], [594, 184], [560, 181], [528, 183], [506, 192]]), { z: 15, col: "#726a86", col2: "#4b4361", grad: [560, 188, 566, 214], hard: 0.4, ...fine });
  P.line(m([[510, 187], [534, 182], [566, 181], [598, 186], [622, 198]]), [0, 2.2, 2.6, 2, 0], INK, { z: 15, a1: 0.85, ...fine });
  P.line(m(top), [4, 10, 11, 10, 4], INK, { z: 15, ...fine });
  P.line(m([[506, 209], [494, 205], [486, 197]]), [7, 3.4, 0], INK, { z: 15, ...fine });
  P.line(m([[524, 238], [544, 250], [566, 255], [588, 250], [600, 239]]), [0, 1.4, 1.6, 1.2, 0], "#3a2c56", { z: 15, ...fine });
  // the burn spills up over the heavy lid
  P.fill(ring(...m([[566, 212]])[0], 46, 13), { z: 16, col: [0.17 * glow, 0.04 * glow, 0.4 * glow], add: 1, soft: 15, wob: 0 });
}
// white-cored violet fire rooted at the outer eye corner, swept up and back
export function flame(P, side, t, k) {
  const m = side ? flip : id;
  if (k <= 0) return;
  for (const [i, L, H, w] of [[0, 196, 84, 15], [1, 140, 126, 10], [2, 150, 14, 8]]) {
    const spine = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [502 - L * u, 193 - H * u ** 1.6 + Math.sin(t * 11 - u * 9 + i * 2.3 + side) * 11 * u]; });
    const W = (g) => spine.map((_, j) => w * g * Math.sin(Math.PI * Math.min(0.96, 0.2 + 0.8 * (j / 8))));
    P.line(m(spine), W(2.2), [0.5, 0.2, 1.0], { z: 30, add: 1, soft: 9, a1: 0.7 * k * k, wob: 3 });
    P.line(m(spine), W(1), [0.75, 0.25, 1.9], { z: 30, add: 0.45 * k, a1: 0.85 * k, wob: 4 });
    P.line(m(spine.slice(0, 6)), [w * 0.3, w * 0.46, w * 0.3, 0], [2.4, 1.8, 3.1], { z: 30, add: k * k, a1: k, soft: 1.5, wob: 2 });
  }
}

// ---- head ---------------------------------------------------------------------------------------------------------------------------
const smirk = (k = 1) => (x, y) => { const [a, b] = sober(...muzzle(x, y)), d = a - 640; return [a, b - 8 * smooth(20, 70, -d) * smooth(262, 282, b) - 45 * k * smooth(12, 84, d) * (1 - smooth(100, 140, d)) * smooth(250, 280, b) * (1 - smooth(310, 345, b))]; };
const jaw = (x, y) => [640 + (x - 640) * (1 - 0.18 * smooth(280, 385, y)), y - 28 * smooth(310, 392, y)];
const calm = (P) => { const D = Object.create(P); D.fill = (q, f) => { if (!(f?.a1 === 0.72 && f.soft === 2)) P.fill(q, f); }; D.line = (q, w, c, f = {}) => { if (!(f.z >= 10 && f.z <= 18 && q.every((p) => p[1] >= 150 && p[1] <= 250)) && !(f.a1 === 0.65 && q.every((p) => p[1] >= 300))) P.line(q, w, c, f); }; return D; };
const face = (P, o) => P.with(smirk(o.smile), () => sealHead(calm(P), { t: o.t, grin: 0, four: false, open: 0, low: 0, pal: { fur: "#a39dae", dark: "#645c76", light: "#d0cad4", pale: "#e2dcdc", nose: "#2b2734", ink: INK } }));

export function head(P, o = {}) {
  P.with(turn(o), () => {
    P.fill(NAPE, { z: -26, col: "#181230", col2: "#08060f", grad: [560, 130, 720, 300], hard: 0.4, ink: INK, inkW: 4, rim: "#6f56c8", rimW: 8, rimDir: [-0.8, -0.4] });
    P.with(jaw, () => face(P, o));
    const c = { z: 6, clip: FACE, wob: 0 };
    // one hard shadow edge down the right side, one fold under the chin
    P.fill([[692, 90], [672, 168], [678, 214], [668, 232, 1], [702, 262], [718, 292], [736, 300], [800, 300], [800, 90]], { ...c, col: "#1d1234", a1: 0.7 });
    P.with(jaw, () => P.with(smirk(o.smile), () => { chin(P); if (o.under) under(P); }));
    P.fill([[506, 240], [532, 232], [552, 250], [538, 270], [522, 306], [510, 300]], { ...c, col: "#cfc6e6", a1: 0.6, soft: 2 });
    P.fill([[578, 256], [596, 244], [616, 240], [604, 254], [590, 270], [580, 282]], { ...c, z: 26, col: "#e6ded8", a1: 0.4, soft: 3 });
    P.line([[636, 200], [628, 218], [626, 234]], [0, 6, 0], "#eee7f4", { z: 24, a1: 0.7 });
    P.fill([[505, 236], [512, 196], [530, 190], [540, 232], [568, 252], [556, 268], [530, 290], [524, 330], [508, 316]], { ...c, col: "#cfc6e6", a1: 0.35, soft: 2 });
    BANGS.forEach((b, i) => lock(flat(P, "#2a1d40", { clip: FACE, a1: 0.5 }), [[b[0][0] + 8, b[0][1] + 18], [b[1][0] + 8, b[1][1] + 14], b[2], b[3]], i, o, 8));
    for (const m of sides) P.fill(m([[506, 162, 1], [550, 161], [594, 170], [632, 186, 1], [590, 181], [546, 173]]), { z: 17, col: INK, wob: 0.3 });
    for (const s of [0, 1]) eye(o.lamp ?? P, s, o);
    P.with(jaw, () => P.with(smirk(o.smile), () => P.line([[696, 294], [715, 283], [724, 268]], [3, 4.6, 0], INK, { z: 31, wob: 0.2 })));
    for (const m of sides) for (let i = 0; i < 4; i++) {
      const w = 2 * Math.sin((o.t ?? 0) * 3 + i), q = m([[580 - 5 * i, 262 + 9 * i], [524 - 3 * i, 260 + 17 * i + w], [486 + 5 * i, 290 + 25 * i + 2 * w], [472 + 14 * i, 326 + 30 * i + 2 * w]]);
      P.line(q, [4.6, 3.4, 2, 0], INK, { z: 36, a1: 0.8 }); P.line(q, [2.6, 1.8, 1, 0], m === id ? "#c3bbdc" : "#8f7fc0", { z: 36 });
    }
    P.fill(CAP, { z: 13, col: "#100c1e", col2: "#241d42", grad: [720, 150, 560, 60], hard: 0.5, ink: INK, inkW: 3 });
    TUFT.forEach((b, i) => lock(P, b, i + 10, o, 13.5));
    SIDE.forEach((b, i) => lock(P, b, i, o, 14));
    BANGS.forEach((b, i) => lock(P, b, i + 6, o, 16));
    lock(P, LONG, 9, o, 20);
    // the eyes' violet light on the cheeks and the nearest locks
    for (const m of sides) for (const [x, y, rx, ry, k] of [[524, 268, 38, 22, 0.3], [470, 192, 58, 36, 0.22], [524, 182, 24, 20, 0.45], [590, 188, 24, 18, 0.45]]) P.fill(ring(...m([[x, y]])[0], rx, ry), { z: 17, col: [0.3 * k, 0.07 * k, 0.62 * k], add: 1, soft: 30, wob: 0 });
    P.fill(ring(640, 224, 17, 32), { z: 24, col: [0.14, 0.035, 0.34], add: 1, soft: 14, wob: 0 });
    if (!o.shut) for (const s of [0, 1]) flame(o.lamp ?? P, s, o.t ?? 0, (o.glow ?? 1) * (s ? 0.85 : 1));
    if (o.corner > 0) corner(P, o.corner, o.smile);
  });
}

// furred like the muzzle: the grey runs softly into the left cheek, a ragged crescent of shade rounds the jaw, short hairs on the rim
const LIP = [[505, 262], [540, 272], [564, 283, 1], [585, 296], [612, 297.5], [640, 290.5, 1], [668, 297.5], [695, 296], [716, 283, 1], [775, 284]];
const RIM = [...LIP, [768, 322], [723, 377], [640, 398], [557, 377], [512, 322], [505, 284]];
const ROUND = [[762, 290], [750, 338], [718, 374], [668, 393]];
function chin(P) {
  const c = { z: 22, clip: RIM, wob: 0 };
  P.fill([[574, 262], [716, 262], [790, 290], [788, 340], [730, 400], [640, 420], [596, 392], [566, 354], [560, 312]], { ...c, col: "#9993a9", soft: 22, tex: 0.32 });
  P.fill([[588, 338], [614, 358], [646, 364], [682, 352], [712, 330], [700, 420], [590, 420]], { ...c, col: "#a7a2b5", soft: 14, tex: 0.3 });
  P.fill([...ROUND, [684, 376], [710, 352], [725, 322], [734, 284]], { ...c, col: "#564e72", tex: 0.3, soft: 2.5, wob: 9 });
  for (let i = 0; i < 26; i++) { // ragged edge of the shade, and fur ticks
    const u = i / 25, x = mix(742, 672, u) - 6 * hash(i), y = 296 + 76 * Math.sin(u * 1.5708) + 5 * hash(i + 3);
    P.line([[x + 6, y + 8], [x, y + 1], [x - 7 - 4 * hash(i + 5), y - 3]], [4, 2.6, 0], "#564e72", c);
    const a = 590 + 130 * hash(i + 11), b = 306 + 44 * hash(i + 17);
    P.line([[a, b], [a + 2, b + 6], [a + 6, b + 12]], [0, 1.6, 0], i % 2 ? "#6f678a" : "#d4cfdd", { ...c, a1: 0.7 });
  }
  for (let i = 0; i < 22; i++) { // thin short hairs breaking the rim, never two alike
    const u = (i + 0.9 * hash(i + 7)) / 22, x = mix(540, 744, u), y = 354 + 35 * Math.sin(Math.PI * u) + 5 * hash(i) - 3, dx = (x - 640) * 0.1 - 6 + 6 * hash(i + 4), L = 7 + 10 * hash(i + 2);
    P.line([[x - dx * 0.8, y - 11], [x, y], [x + dx * 0.9, y + L]], [0, 3, 0], x > 696 ? "#564e72" : i % 3 ? "#8f89a1" : "#bdb8ca", { z: 22, wob: 0 });
  }
}

// from below: the underside of the jaw turns softly from the light
const under = (P) => P.fill([[512, 344], [580, 368], [640, 372], [706, 362], [768, 332], [760, 420], [520, 420]], { z: 23, clip: RIM, wob: 0, col: "#453d66", a1: 0.45, soft: 14, tex: 0.3 });
// the raised corner of the mouth catches the light: the brightest place on him. It rides up with the smile
function corner(P, k, smile) {
  const x = 701, y = 294 - 21 * Math.min(1.1, smile);
  P.fill(ring(x + 4, y + 2, 38, 28), { z: 37, col: [0.7 * k, 0.58 * k, 0.75 * k], add: 1, soft: 28, wob: 0 });
  P.fill(ring(x + 6, y - 2, 6, 4), { z: 37, col: [1.5 * k, 1.35 * k, 1.7 * k], add: 1, soft: 7, wob: 0 });
  P.line([[x - 9, y + 7], [x, y + 1], [x + 4, y - 9]], [2.4, 3.4, 0], INK, { z: 37, a1: Math.min(1, smile), wob: 0 });
}

// ---- body: the black coat with its high collar, white and gold edging, and the cape that moves by itself ------------------------------
const GOLD = { col: "#ffe08a", col2: "#a8701c", hard: 0.8 };
const coat = (P, q, o = {}) => P.fill(q, { col: "#14111f", col2: "#050409", grad: [480, 420, 760, 640], hard: 0.75, jag: 8, tex: 0.12, ink: INK, inkW: 4.5, ...o });
const run = (w) => [w * 0.45, w, w, w, w * 0.45];
const edge = (P, q, w = 13, o = {}) => { P.line(q, run(w + 6), INK, o); P.line(q, run(w), "#f4f1fb", o); P.line(q, run(w * 0.34), "#e8a830", o); };

// the cape moves by itself: a slow wave that grows with the distance from the shoulders
const billow = (t, lift = 0) => (x, y) => { const d = Math.min(1, Math.max(0, Math.abs(x - 640) - 130) / 420); return [x + 7 * d * Math.sin(t * 1.9 + y * 0.012) + 40 * lift * d * Math.sign(x - 640), y + 15 * d * Math.sin(t * 2.4 - d * 4 + (x > 640 ? 1.7 : 0)) - 120 * lift * d * d]; };
const L = [[586, 420], [486, 396], [392, 394], [310, 372], [236, 320], [150, 300, 1], [188, 368], [178, 430], [124, 480], [190, 486], [186, 548], [100, 626], [186, 640], [200, 840], [600, 840]];
const R = [[694, 420], [806, 394], [890, 384], [946, 340], [968, 292], [968, 240], [946, 206], [928, 156], [926, 90, 1], [964, 112], [1004, 142], [1032, 184, 1], [1058, 146], [1100, 118], [1168, 106, 1], [1152, 162], [1112, 206], [1048, 236], [1022, 286], [1034, 354], [1024, 428], [1064, 494], [1160, 540, 1], [1072, 560], [1062, 660], [1120, 840], [680, 840]];
export function cape(P, o = {}) {
  P.with(billow(o.t ?? 0, o.lift), () => {
    P.fill(L, { z: -40, col: "#3d1a74", col2: "#0c0620", grad: [180, 320, 560, 600], hard: 0.45, ink: INK, inkW: 4, rim: "#a883f4", rimW: 7, rimDir: [-0.4, -0.9] });
    P.fill(R, { z: -40, col: "#431c80", col2: "#0c0620", grad: [1100, 140, 760, 600], hard: 0.45, ink: INK, inkW: 4, rim: "#a883f4", rimW: 7, rimDir: [0.6, -0.8] });
    for (const [q, clip] of [[[[520, 440], [400, 430], [290, 420], [196, 340]], L], [[[480, 540], [360, 520], [270, 500], [150, 480]], L], [[[430, 700], [330, 640], [230, 620], [130, 626]], L], [[[800, 450], [920, 430], [990, 340], [992, 250]], R], [[[860, 560], [970, 500], [1050, 520], [1140, 540]], R], [[[880, 700], [980, 620], [1030, 640], [1080, 760]], R]]) {
      P.line(q, [26, 34, 20, 0], "#0a0420", { clip, a1: 0.85 }); P.line(q.map(([x, y]) => [x, y - 22]), [0, 8, 5, 0], "#7c4bd6", { clip, a1: 0.85 });
    }
    P.fill([[1022, 262], [968, 242], [946, 206], [928, 156], [926, 90, 1], [964, 112], [1004, 142], [1032, 184, 1], [1058, 146], [1100, 118], [1168, 106, 1], [1152, 162], [1112, 206], [1048, 240]], { z: -40, col: "#7a46d8", col2: "#3a1878", grad: [1040, 100, 1020, 250], hard: 0.4, clip: R });
    for (const q of [[[1000, 262], [970, 196], [934, 108]], [[1002, 262], [988, 194], [964, 134]], [[1006, 262], [1008, 214], [1000, 168]], [[1008, 262], [1064, 188], [1154, 116]], [[1008, 266], [1076, 206], [1130, 158]], [[1008, 262], [1040, 216], [1058, 180]]]) {
      P.line(q, [13, 8, 0], "#12062c", { clip: R }); P.line(q.map(([x, y]) => [x - 3, y - 2]), [4.5, 3, 0], "#b48cff", { clip: R });
    }
    edge(P, L.slice(1, 14), 12);
    edge(P, R.slice(1, 25), 12);
  });
}
export const body = (P, o = {}) => torso(P, o);
function torso(P) {
  P.fill([[548, 330], [640, 344], [732, 330], [756, 430], [748, 500], [640, 548], [532, 500], [524, 430]], { col: "#7b738e", col2: "#453c5e", grad: [600, 400, 740, 520], hard: 0, tex: 0.3 });
  P.fill([[566, 340], [640, 350], [714, 340], [690, 376], [640, 388], [590, 376]], { col: "#3f3656", a1: 0.6, soft: 12 });
  const HULL = [[640, 450], [574, 428], [520, 388], [440, 416], [330, 452], [248, 506], [214, 610], [196, 840], [1084, 840], [1066, 610], [1032, 506], [950, 452], [840, 416], [760, 388], [706, 428]];
  coat(P, HULL);
  for (const [s, m] of sides.entries()) {
    const q = m([[352, 436], [384, 472], [420, 520], [470, 590]]), C = { clip: HULL };
    P.line(q, [44, 46, 46, 44], "#e8a830", C); P.line(q, [33, 35, 35, 33], INK, C); P.line(q, [28, 30, 30, 28], s ? "#c9c2e2" : "#f7f4ff", C); P.line(q, [7, 7, 7, 7], "#e8a830", C);
  }
  P.fill([[440, 422], [330, 456], [252, 510], [222, 606], [264, 570], [350, 500], [452, 454], [540, 422]], { col: "#2b2742", clip: HULL });
  for (const m of sides) P.line(m([[520, 392], [440, 418], [332, 454], [250, 508], [216, 610], [200, 730]]), [3, 8, 10, 9, 6, 0], m === id ? "#d9d4ee" : "#b9a8ea");
  for (const q of [[[356, 530], [322, 630], [330, 800]], [[462, 570], [440, 660], [452, 800]], [[924, 530], [958, 630], [950, 800]], [[818, 570], [840, 660], [828, 800]]]) P.line(q, [0, 8, 6], "#030208", { a1: 0.8 });
  P.fill([[622, 430], [658, 430], [692, 560], [700, 840], [580, 840], [588, 560]], { col: "#e2d6c4", col2: "#9c8ba0", grad: [620, 520, 690, 580], hard: 0.45, tex: 0.3, ink: INK, inkW: 3 });
}
// the back of the stand-up collar, behind the head
export function collarBack(P) {
  P.fill([[420, 250, 1], [500, 292], [640, 306], [780, 292], [860, 250, 1], [844, 350], [800, 436], [640, 480], [480, 436], [436, 350]], { col: "#2a1650", col2: "#0b0618", grad: [500, 300, 600, 440], hard: 0.4, ink: INK, inkW: 4.5 });
}
// its front, over the jaw: two blades up to the cheeks, open down the chest
export function collar(P) {
  for (const [s, m] of sides.entries()) {
    const q = m([[627, 446, 1], [590, 426], [536, 394], [486, 336], [426, 248, 1], [432, 342], [454, 424], [478, 472, 1], [532, 500], [574, 540], [590, 600, 1], [600, 540], [615, 484]]);
    P.fill(q, { z: 40, col: s ? "#110d20" : "#211c36", col2: "#06050b", grad: [460, 330, 580, 480], hard: 0.6, tex: 0.12, ink: INK, inkW: 4.5, rim: s ? "#9f86e8" : "#e2ddf4", rimW: 8, rimDir: [-0.8, -0.5] });
    edge(P, q.slice(0, 5), 21, { z: 41 }); edge(P, q.slice(4, 8), 13, { z: 41 });
    const inner = [[628, 447], [616, 486], [601, 542], [591, 600], [588, 700], [586, 840]], outer = [[544, 840], [546, 700], [550, 600], [561, 536], [576, 478], [589, 428]];
    P.fill(m([[...inner[0], 1], ...inner.slice(1, -1), [...inner[5], 1], [...outer[0], 1], ...outer.slice(1, -1), [...outer[5], 1]]), { z: 42, col: s ? "#d6cfea" : "#fbf9ff", col2: s ? "#8b80b0" : "#cfc6e8", grad: [560, 520, 620, 560], hard: 0.6, ink: INK, inkW: 3.5 });
    for (const q of [inner, outer]) { P.line(m(q), [6, 7, 7, 7, 7, 7], INK, { z: 42 }); P.line(m(q), [3.4, 4.4, 4.4, 4.4, 4.4, 4.4], "#f4bd48", { z: 42 }); }
  }
  for (const q of [[[532, 492], [576, 516], [614, 526], [640, 528], [666, 526], [704, 516], [748, 492]], [[532, 492], [578, 530], [640, 550], [702, 530], [748, 492]]]) { P.line(q, [9, 9], INK, { z: 43 }); P.line(q, [4.6, 4.6], "#f4c454", { z: 43 }); }
  for (const m of sides) P.fill(ring(...m([[532, 492]])[0], 14), { z: 44, ...GOLD, grad: [522, 482, 542, 502], ink: INK, inkW: 3.5 });
  P.fill(ring(640, 531, 22, 22, 28), { z: 44, ...GOLD, grad: [628, 515, 654, 549], ink: INK, inkW: 4 });
  sign(P, 640, 531, 20, 0, { z: 45, fat: 1.45 });
}
export function bust(P, o = {}) {
  P.with((x, y) => [640 + (x - 640) * (1 + 0.00035 * (y - 300)), y], () => {
    cape(P, o); collarBack(P); body(P, o);
    P.with((x, y) => [x, y - 6], () => head(P, o));
    collar(P);
  });
}
// the bust from below: the jaw swells toward the lens and the crown falls away
export function lowBust(P, o) {
  collarBack(P); body(P);
  P.with((x, y) => [640 + (x - 640) * (1 + 0.0009 * (y - 235)), y + 0.16 * Math.max(0, y - 262)], () => P.with((x, y) => [x, y - 6], () => head(P, { ...o, under: true })));
  collar(P);
}
export function flakes(P, t, near = false) {
  const n = near ? 7 : 44;
  for (let i = 0; i < n; i++) {
    const s = near ? 40 + 50 * hash(i + 61) : 5 + 17 * hash(i + 7) ** 2, side = i % 2 ? 1 : -1;
    const x = near ? 640 + side * (500 + 130 * hash(i + 3)) : 1280 * hash(i + 21), y = near ? 80 + 600 * hash(i + 9) : ((760 * hash(i + 33) - t * (18 + 30 * hash(i))) % 760 + 760) % 760 - 20;
    if (!near && Math.abs(x - 640) < 250 && y > 60) continue;
    const a = 6.28 * hash(i + 2) + t * (hash(i + 5) - 0.5), at = (q, k) => [x + s * k * Math.cos(a + q), y + s * k * Math.sin(a + q), 1];
    P.fill([at(0, 2.1), at(1.7, 0.42), at(3.6, 1.1), at(4.9, 0.36)], { col: "#0c0718", col2: "#2b1650", grad: [x - s, y - s, x + s, y + s], hard: 0.8, soft: near ? 5 : 0, wob: 0 });
    P.line([at(0, 2.1), at(1.7, 0.42)], [0, near ? 7 : 2, 0], i % 3 ? [0.74, 0.42, 1] : [0.95, 0.88, 1], { wob: 0, soft: near ? 4 : 0 });
  }
}

// ---- the place: the enemy's walls with the circles set into them ---------------------------------------------------------------------
export const loadPlace = (F) => E.load(F);
export const place = (F, t, cam, circles = 0.3) => E.walls(F, t, { gap: 540, circles }, cam);
export const LOOK = { bloom: 0.75, knee: 0.9, vig: 0.5, grain: 0.028, fringe: 0.0035, bars: 0.085 };


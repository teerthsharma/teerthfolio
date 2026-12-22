// The SMEAR, PLUMB's opponent: whatever stands near the line, it blurs. A rust-coloured hulk printed out of register, its body
// sliding apart in level slabs, three mismatched eyes, a maw of square stepped teeth and two wet brushes for hands. Original.
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { INK } from "./plumb-body.js";

const RUST = { lit: "#e8782a", base: "#a8431c", dark: "#5c1e14", deep: "#24090c" };
const BONE = "#f6e9b8", KHAKI = "#b9a046";
const SHELL = [[452, 96, 1], [520, 190], [610, 170], [668, 186], [770, 150], [884, 60, 1], [868, 210, 1], [1010, 250, 1], [944, 340, 1], [1060, 430, 1], [930, 470], [972, 640, 1], [838, 590, 1], [800, 760, 1], [480, 760, 1], [452, 600, 1], [318, 650, 1], [352, 480], [214, 446, 1], [340, 360, 1], [268, 240, 1], [410, 244, 1]];
const rect = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
// how far the slab at height y has slid
const slip = (y, t, blur) => blur * (hash(Math.floor((y - 40) / 62) + 3) * 2 - 1 + 0.25 * Math.sin(t * 6 + Math.floor((y - 40) / 62) * 2)) * 58;

// strokes dragged off sideways: the blur itself
function streaks(P, t, blur, n, seed, y0, y1, reach) {
  for (let i = 0; i < n; i++) {
    const k = hash(i + seed), y = mix(y0, y1, hash(i + seed + 40)), dir = hash(i + seed + 80) < 0.7 ? -1 : 1, x = 640 + dir * (200 + 200 * hash(i + seed + 120));
    const L = reach * blur * (0.35 + k) * (1 + 0.14 * Math.sin(t * 7 + i)), w = 6 + 24 * hash(i + seed + 160) ** 2;
    P.line([[x - dir * 70, y], [x + dir * L * 0.4, y + 3 * Math.sin(t * 5 + i)], [x + dir * L, y]], [w * 0.6, w, 0], INK);
    P.line([[x - dir * 70, y], [x + dir * L * 0.4, y + 3 * Math.sin(t * 5 + i)], [x + dir * (L - 18), y]], [w * 0.35, w * 0.68, 0], [RUST.lit, KHAKI, RUST.base, BONE][i % 4]);
  }
}
// a long arm ending in a loaded brush; s: -1 left, 1 right
function arm(P, s, t) {
  const sw = 14 * Math.sin(t * 2.4 + s), X = (x) => 640 + s * x;
  const limb = [[X(230), 300, 1], [X(420), 372], [X(520), 470 + sw], [X(540), 560 + sw, 1], [X(470), 566 + sw, 1], [X(436), 498 + sw], [X(360), 432], [X(220), 420, 1]];
  P.fill(limb, { col: RUST.base, col2: RUST.dark, grad: [X(230), 320, X(520), 540], hard: 0.6, jag: 30, ink: INK, inkW: 6, rim: RUST.lit, rimW: 10, rimDir: [0, -1], tex: 0.6 });
  P.line([[X(260), 340], [X(420), 408], [X(500), 500 + sw]], [0, 12, 0], RUST.deep, { clip: limb });
  const band = [[X(456), 556 + sw, 1], [X(556), 550 + sw, 1], [X(566), 604 + sw, 1], [X(448), 612 + sw, 1]];
  P.fill(band, { col: "#c9c2b0", col2: "#6c6560", grad: [X(470), 556, X(540), 610], hard: 0.9, ink: INK, inkW: 5, tex: 0.3 });
  P.line([[X(456), 574 + sw], [X(560), 570 + sw]], [5, 5], INK, { clip: band });
  const tips = [[410, 680], [452, 722], [486, 690], [520, 742], [552, 700], [606, 716], [636, 668]];
  const hair = [[X(448), 608 + sw, 1], [X(566), 600 + sw, 1], ...tips.slice().reverse().flatMap(([x, y], i, a) => [[X(x), y + sw * 1.6, 1], ...(a[i + 1] ? [[X((x + a[i + 1][0]) / 2 + 12), 650 + sw, 1]] : [])])];
  P.fill(hair, { col: KHAKI, col2: RUST.dark, grad: [X(510), 612, X(520), 730], hard: 0.7, jag: 30, ink: INK, inkW: 5, tex: 0.7 });
  for (let i = 0; i < 9; i++) P.line([[X(456 + i * 13), 608 + sw], [X(430 + i * 25), 690 + 30 * hash(i) + sw * 1.4]], [6, 0], i % 3 ? RUST.deep : BONE, { clip: hair });
}
function eye(P, t, x, y, r, tilt, blur) {
  const shape = (dx) => [[x - r * 1.7 + dx, y - tilt, 1], [x + dx, y - r], [x + r * 1.7 + dx, y + tilt, 1], [x + dx, y + r * 0.8]];
  for (const [d, a] of [[-34, 0.3], [24, 0.45]]) P.fill(shape(d * blur), { col: BONE, a1: a * blur });
  const q = shape(0);
  P.fill(q, { col: [1.9, 1.6, 0.6], ink: INK, inkW: 7 });
  P.fill(rect(x - 6 + 4 * Math.sin(t * 8 + x), y - r * 0.45, x + 6 + 4 * Math.sin(t * 8 + x), y + r * 0.45), { col: INK, clip: q });
}
// 1280 x 720 sheet, the face centred on (640, 320). blur 0..1: how far out of register it is (0 is pinned to one shape);
// arms: draw them
export function smear(P, o = {}) {
  const { t = 0, blur = 1, arms = true } = o;
  streaks(P, t, blur, 30, 3, 130, 700, 440);
  for (const [d, col, a] of [[-78, "#f2167f", 0.4], [70, "#c4f21c", 0.32]]) P.fill(SHELL.map(([x, y, c]) => [x + d * blur, y - 8 * blur, c]), { col, a1: a * blur, wob: 5 });
  for (let y = 40; y < 780; y += 62) {
    const dx = slip(y, t, blur), band = rect(0, y - 0.5, 1280, y + 62.5);
    const q = SHELL.map(([x, v, c]) => [x + dx, v, c]);
    P.fill(q, { clip: band, col: RUST.base, col2: RUST.deep, grad: [640, 180, 640, 700], hard: 0.6, jag: 60, ink: INK, inkW: 9, rim: RUST.lit, rimW: 22, rimDir: [-0.7, -0.7], shade: RUST.deep, shadeW: 60, light: [-0.7, -0.7], tex: 0.7 });
    for (let i = 0; i < 5; i++) { const k = y + i * 7, x = 260 + 700 * hash(k + 9) + dx, v = y + 6 + 50 * hash(k + 77), L = 50 + 170 * hash(k + 5); P.line([[x, v], [x + L * 0.5, v + 2], [x + L, v]], [0, 5 + 11 * hash(k), 0], [RUST.dark, RUST.lit, KHAKI, RUST.deep][i % 4], { clip: q }); }
    if (blur > 0) P.line([[Math.max(300, 330 + dx), y], [Math.min(980, 950 + dx), y]], [0, 6 * blur, 0], INK, { clip: q });
  }
  if (arms) for (const s of [-1, 1]) arm(P, s, t);
  // the maw: teeth in steps, every one rounded to the same grid
  const maw = [[470, 410, 1], [560, 440], [730, 436], [822, 396, 1], [794, 520], [700, 576], [580, 572], [494, 510]];
  P.fill(maw, { col: "#1a0408", ink: INK, inkW: 8 });
  for (let i = 0; i < 11; i++) {
    const x = 478 + i * 31, top = 420 + 16 * Math.round(2 * Math.sin((i / 10) * Math.PI)), h = 24 + 16 * ((i * 7) % 3), base = 572 - 20 * Math.round(Math.abs(i - 5) / 2);
    P.fill(rect(x, top - 30, x + 26, top + h), { clip: maw, col: BONE, col2: KHAKI, grad: [x, top, x + 26, top + h], hard: 0.9, ink: INK, inkW: 4 });
    if (i % 2) P.fill(rect(x + 8, base - h, x + 34, 600), { clip: maw, col: BONE, col2: KHAKI, grad: [x, base, x + 26, base - h], hard: 0.9, ink: INK, inkW: 4 });
  }
  P.line([...maw.map(([x, y]) => [x, y]), [470, 410]], [7, 7], INK);
  eye(P, t, 540, 312, 36, -20, blur); eye(P, t, 748, 286, 46, 22, blur); eye(P, t, 650, 228, 20, 4, blur);
  for (const q of [[[462, 262], [540, 268], [604, 300]], [[826, 214], [750, 236], [690, 272]]]) { P.line(q, [6, 34, 4], INK); P.line(q, [0, 16, 0], RUST.dark); }
  streaks(P, t, blur, 10, 200, 190, 620, 250);
}

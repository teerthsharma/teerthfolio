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
  if (blur <= 0) return;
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
// an eye that has been hit: squeezed to a chevron pointing inward, or crossed out
function shut(P, x, y, r, way) {
  const lines = way ? [[[x - way * r, y - r * 0.8, 1], [x + way * r, y, 1], [x - way * r, y + r * 0.8, 1]]] : [[[x - r, y - r, 1], [x + r, y + r, 1]], [[x - r, y + r, 1], [x + r, y - r, 1]]];
  for (const q of lines) { P.line(q, [24, 24], INK); P.line(q, [11, 11], BONE); }
}
// 1280 x 720 sheet, the face centred on (640, 320). blur 0..1: how far out of register it is (0 is pinned to one shape);
// arms: draw them; edge: a heavy outline all round; hurt: 1 eyes squeezed, 2 eyes crossed; pose: loom, rear (hands up), lunge (at the line), recoil (thrown back)
const POSE = {
  loom: { w: 1, h: 1, lean: 0, lift: 0, gape: 1 },
  rear: { w: 0.9, h: 1.12, lean: 0.16, lift: 1.5, gape: 1.3 },
  lunge: { w: 1.08, h: 0.92, lean: -0.26, lift: 0.55, gape: 1.4 },
  recoil: { w: 1.16, h: 0.84, lean: 0.3, lift: 1.1, gape: 0.7 },
};
// a point a fraction u along a polyline
const along = (q, u) => { const i = Math.min(q.length - 2, Math.floor(u * (q.length - 1))), k = u * (q.length - 1) - i; return [mix(q[i][0], q[i + 1][0], k), mix(q[i][1], q[i + 1][1], k)]; };
export function smear(P, o = {}) {
  const A = POSE[o.pose ?? "loom"];
  P.with((x, y) => [640 + (x - 640) * A.w + (700 - y) * A.lean, 700 + (y - 700) * A.h], () => body(P, o, A));
}
function body(P, o, A) {
  const { t = 0, blur = 1, arms = true, edge, hurt } = o;
  streaks(P, t, blur, 30, 3, 130, 700, 440);
  if (edge) P.fill(SHELL, { col: INK, ink: INK, inkW: 24 });
  for (const [d, col, a] of [[-78, "#f2167f", 0.4], [70, "#c4f21c", 0.32]]) P.fill(SHELL.map(([x, y, c]) => [x + d * blur, y - 8 * blur, c]), { col, a1: a * blur, wob: 5 });
  for (let y = 40; y < 780; y += 62) {
    const dx = slip(y, t, blur), band = rect(0, y - 0.5, 1280, y + 62.5);
    const q = SHELL.map(([x, v, c]) => [x + dx, v, c]);
    P.fill(q, { clip: band, col: RUST.base, col2: RUST.deep, grad: [640, 180, 640, 700], hard: 0.6, jag: 60, ink: INK, inkW: 9, rim: RUST.lit, rimW: 22, rimDir: [-0.7, -0.7], shade: RUST.deep, shadeW: 60, light: [-0.7, -0.7], tex: 0.7 });
    for (let i = 0; i < 5; i++) { const k = y + i * 7, x = 260 + 700 * hash(k + 9) + dx, v = y + 6 + 50 * hash(k + 77), L = 50 + 170 * hash(k + 5); P.line([[x, v], [x + L * 0.5, v + 2], [x + L, v]], [0, 5 + 11 * hash(k), 0], [RUST.dark, RUST.lit, KHAKI, RUST.deep][i % 4], { clip: q }); }
    if (blur > 0) P.line([[Math.max(300, 330 + dx), y], [Math.min(980, 950 + dx), y]], [0, 6 * blur, 0], INK, { clip: q });
  }
  // mass: a lit crown of the shoulders, a belly and jowl in shadow, the muzzle pushed forward
  P.fill([[300, 260], [480, 170], [700, 160], [860, 200], [760, 250], [560, 260], [400, 320]], { clip: SHELL, col: RUST.lit, a1: 0.55, soft: 30 });
  P.fill([[300, 520], [480, 600], [640, 630], [820, 590], [980, 500], [980, 800], [300, 800]], { clip: SHELL, col: RUST.deep, a1: 0.85, soft: 26 });
  P.fill([[430, 420], [520, 350], [650, 340], [780, 340], [860, 410], [820, 530], [640, 590], [470, 540]], { clip: SHELL, col: RUST.lit, a1: 0.45, soft: 34 });
  // the arms swing up about the shoulders; gait walks them, one reaching up while the other is slammed down
  if (arms) for (const s of [-1, 1]) P.with((x, y) => { const lift = o.gait === undefined ? (s < 0 ? o.raise ?? A.lift : A.lift) : 0.25 + 1.25 * Math.max(-0.35, Math.sin(o.gait * Math.PI + (s > 0 ? Math.PI : 0))), c = Math.cos(lift), n = -s * Math.sin(lift), u = x - (640 + s * 230), v = y - 360; return [640 + s * 230 + u * c - v * n, 360 + u * n + v * c]; }, () => arm(P, s, t));
  // the maw: the teeth stand on the two lips, longest at the corners' inner side
  const low = (y) => 410 + (y - 410) * A.gape;
  const up = [[474, 412], [560, 440], [730, 436], [818, 398]], dn = [[496, 508], [580, low(572)], [700, low(576)], [792, 520]];
  const maw = [[470, 410, 1], [560, 440], [730, 436], [822, 396, 1], [794, 520], [700, low(576)], [580, low(572)], [494, 510]];
  P.fill(maw, { col: "#1a0408", ink: INK, inkW: 8 });
  const tooth = (q, u, w, len) => { const a = along(q, u - w), c = along(q, u + w), m = along(q, u + w * 0.15 * Math.sin(u * 40)); P.fill([[a[0], a[1] - 6 * Math.sign(len), 1], [c[0], c[1] - 6 * Math.sign(len), 1], [m[0], m[1] + len, 1]], { clip: maw, col: BONE, col2: KHAKI, grad: [a[0], a[1], c[0], m[1] + len], hard: 0.9, ink: INK, inkW: 3.4 }); };
  for (let i = 0; i < 9; i++) tooth(up, 0.07 + i * 0.108, 0.05, (30 + 30 * hash(i)) * (i === 1 || i === 7 ? 1.7 : 1) * A.gape);
  for (let i = 0; i < 8; i++) tooth(dn, 0.12 + i * 0.108, 0.048, -(24 + 26 * hash(i + 9)) * (i === 1 || i === 6 ? 1.7 : 1) * A.gape);
  P.line([...maw.map(([x, y]) => [x, y]), [470, 410]], [7, 7], INK);
  if (hurt) { shut(P, 540, 312, 40, hurt === 1 ? 1 : 0); shut(P, 748, 286, 50, hurt === 1 ? -1 : 0); shut(P, 650, 228, 20, 0); }
  else { eye(P, t, 540, 312, 36, -20, blur); eye(P, t, 748, 286, 46, 22, blur); eye(P, t, 650, 228, 20, 4, blur); }
  for (const q of [[[462, 262], [540, 268], [604, 300]], [[826, 214], [750, 236], [690, 272]]]) { P.line(q, [6, 34, 4], INK); P.line(q, [0, 16, 0], RUST.dark); }
  streaks(P, t, blur, 10, 200, 190, 620, 250);
}

// ---- cut in two -------------------------------------------------------------------------------------------------------------------
// the part of a polygon on the (nx, ny) side of the line through (640, 420)
function side(q, nx, ny) {
  const at = ([x, y]) => (x - 640) * nx + (y - 420) * ny, out = [], cuts = [];
  q.forEach((p, i) => {
    const r = q[(i + 1) % q.length], a = at(p), b = at(r);
    if (a >= 0) out.push([p[0], p[1], 1]);
    if (a >= 0 !== b >= 0) { const u = a / (a - b), c = [mix(p[0], r[0], u), mix(p[1], r[1], u), 1]; out.push(c); cuts.push(c); }
  });
  return { out, cuts };
}
// one clean half of the SMEAR, opaque and inked, its torn face bright along the cut, the eyes on its side knocked out.
// (nx, ny): unit vector from the cut toward this half
export function smearHalf(P, nx, ny) {
  const { out, cuts } = side(SHELL, nx, ny);
  P.fill(out, { col: INK, ink: INK, inkW: 24 });
  P.fill(out, { col: RUST.base, col2: RUST.deep, grad: [640, 180, 640, 700], hard: 0.6, jag: 30, ink: INK, inkW: 7, rim: RUST.lit, rimW: 24, rimDir: [-0.7, -0.7], shade: RUST.deep, shadeW: 60, light: [-0.7, -0.7], tex: 0.5 });
  for (let i = 0; i < 34; i++) { const x = 300 + 660 * hash(i + 9), y = 180 + 540 * hash(i + 77), L = 50 + 130 * hash(i + 5); P.line([[x, y], [x + L, y]], [0, 6 + 11 * hash(i), 0], [RUST.dark, RUST.lit, KHAKI, RUST.deep][i % 4], { clip: out }); }
  const mouth = side([[470, 440], [560, 466], [730, 462], [822, 426], [794, 548], [700, 598], [580, 594], [494, 540]], nx, ny).out;
  if (mouth.length > 2) {
    P.fill(mouth, { col: "#1a0408", ink: INK, inkW: 8 });
    for (let i = 0; i < 9; i++) for (const [y, len] of [[444 + 16 * Math.sin((i / 8) * 3.14), 56], [584 - 18 * Math.abs(i - 4) * 0.6, -48]]) { const x = 506 + i * 34; if (mouth.length) P.fill([[x - 17, y, 1], [x + 17, y, 1], [x, y + len, 1]], { clip: mouth, col: BONE, col2: KHAKI, grad: [x - 10, y, x + 10, y + len], hard: 0.9, ink: INK, inkW: 3.4 }); }
  }
  for (const [x, y, r, way] of [[540, 312, 42, 1], [748, 286, 52, -1], [650, 228, 22, 0]]) if ((x - 640) * nx + (y - 420) * ny > 20) shut(P, x, y, r, way);
  // the cut face, zigzag, from the first crossing to the last
  if (cuts.length > 1) {
    const along = ([x, y]) => (x - 640) * -ny + (y - 420) * nx, sorted = [...cuts].sort((a, b) => along(a) - along(b)), a = sorted[0], b = sorted[sorted.length - 1];
    const tear = Array.from({ length: 13 }, (_, i) => { const u = i / 12, k = i % 2 ? 26 : 4; return [mix(a[0], b[0], u) + nx * k, mix(a[1], b[1], u) + ny * k, 1]; });
    P.line(tear, [8, 34, 30, 34, 8], INK); P.line(tear, [2, 18, 14, 18, 2], BONE);
  }
}

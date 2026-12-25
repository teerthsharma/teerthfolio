// Gilgamesh, the Archer in gold, worn by the seal: blond hair swept up off the brow, slit red eyes, full gold plate, red waist cloth.
import { mix } from "../painter.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";
import { INK, blade, eyes, muzzle, sober } from "./instinct-seal.js";

const BLOND = ["#ffe184", "#eab544", "#ad7228", "#653a18", "#fffbe0"];
const UNDER = ["#e0a840", "#b87c2e", "#83511f", "#583214", "#ffd877"];
const RED_EYE = { col: "#ff3a2c", dark: "#7a0612", ink: "#3a0308", glow: [0.1, 0.012, 0.01], slit: true };
const G = { lit: "#ffd25e", base: "#d08a22", dark: "#86400f", deep: "#451f0c", hi: "#fff6cc", cut: "#1f2148" };
const RED = { lit: "#c3242c", base: "#8c1220", dark: "#4c0714" };
export const RIM = [1.5, 0.62, 0.2];
const id = (p) => p, both = [id, flip];

// a lock that leaves the hairline at angle a and is swept up and back
const swept = (a, len, w, bow, rx, ry, lean) => { const r = [640 + rx * Math.sin(a), 214 - ry * Math.cos(a)], d = a * lean; return [r, [r[0] + len * Math.sin(d), r[1] - len * Math.cos(d)], w, bow]; };
const row = (n, span, f) => Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2)).map((i) => f(mix(-span, span, i / (n - 1)), i));
const BACK = row(11, 1.35, (a, i) => swept(a, 124 + 34 * hash(i + 3) - 34 * Math.abs(a), 58, -7 * Math.sign(a || 1), 116, 100, 0.84));
const CROWN = row(13, 1.3, (a, i) => swept(a + 0.05, 104 + 44 * hash(i + 9) - 22 * Math.abs(a), 58, -15 * Math.sign(a), 116, 100, 0.48));
const FRONT = row(13, 1.25, (a, i) => swept(a, 82 + 40 * hash(i + 21), 44, -13 * Math.sign(a || -1), 108, 98, 0.36));

export function head(P, o = {}) {
  const { t = 0, wind = 1, rim } = o, w = { t, wind };
  P.with(turn(o), () => {
    BACK.forEach((b, i) => blade(P, b, { ...w, z: -26, i, pal: UNDER, ink: 3.6 }));
    CROWN.forEach((b, i) => blade(P, b, { ...w, z: -14 + i * 0.2, i: i + 20, pal: BLOND, ink: 3.6, rim: b[1][0] > 690 ? rim : undefined }));
    P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { ...o, four: false, grin: 0, open: 0, low: 0, pal: { fur: "#8f8888", dark: "#6a6064", light: "#b9aeac", pale: "#ddd0c9" } }));
    // hard light from the gates on one side of the face, shadow on the other
    const face = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
    P.fill([[728, 100], [738, 180], [730, 220], [752, 256], [742, 300], [748, 330], [706, 372], [680, 400], [800, 400], [800, 100]], { z: 2, clip: face, col: "#33182a", a1: 0.6 });
    for (const m of both) {
      // earring: a hook and a long gold drop
      P.line(m([[509, 262], [502, 272], [506, 284]]), [3, 4, 3], G.dark, { z: -2 });
      P.fill(m([[506, 282, 1], [514, 304], [506, 332, 1], [498, 304]]), { z: -2, col: G.lit, col2: G.base, grad: [502, 290, 510, 320], hard: 0.9, ink: INK, inkW: 2.6 });
      // thin blond brows, level and unimpressed
      P.fill(m([[528, 166, 1], [556, 160], [592, 170], [624, 190, 1], [594, 180], [558, 169]]), { z: 17, col: "#f1c45c", col2: "#a56c26", grad: [570, 160, 576, 182], hard: 0.9, ink: INK, inkW: 2.6 });
      blade(P, [m([[524, 168]])[0], m([[506, 252]])[0], 30, m === id ? 6 : -6], { ...w, z: 10, i: 3, pal: BLOND, ink: 3 });
    }
    eyes(P, { ...o, iris: RED_EYE });
    FRONT.forEach((b, i) => blade(P, b, { ...w, z: 12 + i * 0.3, i: i + 50, pal: BLOND, ink: 3.4, leaf: true, wind: wind * 0.6 }));
    // the roots: fine strands combed up off the forehead, thinning into the fur
    for (let i = 0; i < 120; i++) { const a = mix(-1.3, 1.3, (i + hash(i)) / 120), k = hash(i + 60), x = 640 + 108 * Math.sin(a), y = 214 - 98 * Math.cos(a); P.line([[x + 4 * (k - 0.5), y + 1 + 9 * k * k], [x + 3 * Math.sin(a), y - 8], [x + 7 * Math.sin(a * 0.6), y - 26 - 12 * k]], [0, 2.8, 0], [BLOND[2], BLOND[3], BLOND[3], INK][i % 4], { z: 15 }); }
    blade(P, [[650, 108], [668, 168], 15, -8], { ...w, z: 18, i: 8, pal: BLOND, ink: 2.8 });
  });
}

// ---- gold plate: a lit body, two hard slanted gleams, a shaded lee, an engraved border
export function plate(P, q, o = {}) {
  const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), W = x1 - x0, H = y1 - y0;
  const cx = xs.reduce((a, b) => a + b) / xs.length, cy = ys.reduce((a, b) => a + b) / ys.length, C = { clip: q };
  P.fill(q, { col: o.lit ?? G.lit, col2: o.base ?? G.base, grad: [x0 + W * 0.2, y0, x0 + W * 0.62, y0 + H * 0.75], hard: 0.86, jag: 8, ink: INK, inkW: o.ink ?? 4, inkV: 0.7, tex: 0.12, shade: G.dark, shadeW: o.shade ?? Math.min(W, H) * 0.3, rim: o.rim, rimW: 8, rimDir: o.rimDir ?? [0.9, -0.2] });
  // the gleam runs along the lit shoulder of the plate, following its own outline
  const lit = q.map(([x, y]) => (cx - x) * 0.55 / W + (cy - y) * 0.85 / H > 0.12), s0 = q.findIndex((_, i) => lit[i] && !lit[(i + q.length - 1) % q.length]), run = [];
  for (let i = 0; s0 >= 0 && i < q.length && lit[(s0 + i) % q.length]; i++) run.push(q[(s0 + i) % q.length]);
  if (run.length > 1) for (const [k, w] of [[0.7, 0.1], [0.54, 0.035]]) P.line(run.map(([x, y]) => [mix(cx, x, k), mix(cy, y, k)]), [0, Math.min(W, H) * w, Math.min(W, H) * w * 0.7, 0], G.hi, { ...C, a1: 0.9 });
  if (o.trim !== 0) for (const [k, w, c] of [[o.trim ?? 0.86, 3, G.deep], [(o.trim ?? 0.86) - 0.025, 1.6, G.hi]]) { const r = q.map(([x, y, s]) => [mix(cx, x, k), mix(cy, y, k), s]); P.line([...r, r[0]], [w, w], c, { ...C, a1: 0.8 }); }
  for (const l of o.cut ?? []) { P.line(l, [0, 5, 4, 0], G.cut, C); P.line(l.map(([x, y]) => [x + 3, y + 3]), [0, 1.8, 0], G.hi, { ...C, a1: 0.8 }); }
}

const HULL = (() => { const h = [[640, 500], [560, 470], [480, 448], [420, 474], [394, 560], [410, 650], [448, 720], [474, 800], [462, 920], [640, 950]]; return [...h, ...flip(h.slice(1, -1)).reverse()]; })();
export function body(P, { rim = RIM } = {}) {
  // the raised collar behind the neck, the dark cloth under the jaw
  P.fill([[452, 312, 1], [540, 296], [640, 292], [740, 296], [828, 312, 1], [816, 440], [640, 470], [464, 440]], { col: G.deep, col2: "#1c0c08", grad: [640, 300, 640, 420], ink: INK, inkW: 4 });
  P.fill([[540, 340], [740, 340], [756, 450], [640, 520], [524, 450]], { col: "#16142b", ink: INK, inkW: 3 });
  P.fill(HULL, { col: G.deep, ink: INK, inkW: 5 });
  for (const m of both) {
    for (const k of [4, 3, 2, 1, 0]) plate(P, m([[636, 712 + 50 * k, 1], [560, 700 + 50 * k], [470 + 3 * k, 676 + 50 * k, 1], [478 + 2 * k, 734 + 50 * k], [560, 762 + 50 * k], [636, 778 + 50 * k, 1]]), { trim: 0, shade: 14 });
    plate(P, m([[634, 548, 1], [590, 520], [510, 494], [440, 508], [414, 580], [432, 662], [512, 716], [588, 716], [634, 690, 1]]), { rim, shade: 44, cut: [m([[628, 584], [560, 566], [470, 560]]), m([[628, 612], [560, 598], [450, 600]]), m([[560, 598, 1], [548, 650, 1], [500, 690]])] });
    // the pauldron: lames under one great dome
    for (const k of [2, 1, 0]) plate(P, m([[214 - 4 * k, 590 + 46 * k, 1], [286, 634 + 46 * k], [390 - 14 * k, 606 + 44 * k, 1], [384 - 14 * k, 664 + 44 * k], [290, 700 + 46 * k], [204 - 2 * k, 652 + 46 * k]]), { trim: 0, shade: 16, rim });
    plate(P, m([[470, 470], [430, 396], [352, 356], [262, 372], [200, 440], [180, 540], [202, 622, 1], [290, 660], [388, 634, 1], [446, 570]]), { rim, shade: 58, ink: 5, cut: [m([[424, 440], [350, 400], [272, 420], [228, 490], [222, 580]]), m([[402, 500], [340, 450], [284, 476], [266, 544], [300, 590], [352, 570], [350, 520], [316, 510]])] });
    plate(P, m([[446, 470], [420, 402], [352, 350], [280, 346, 1], [300, 318], [372, 316], [446, 362], [486, 440]]), { trim: 0, shade: 18, rim });
    // the wings of the gorget, standing clear of the jaw
    plate(P, m([[632, 470, 1], [560, 430], [506, 380], [474, 300, 1], [440, 330], [428, 404], [464, 462], [548, 512], [632, 556, 1]]), { rim, shade: 30, cut: [m([[610, 494], [540, 462], [484, 414], [456, 346]])] });
  }
  plate(P, [[640, 446, 1], [672, 480], [662, 540], [640, 584, 1], [618, 540], [608, 480]], { trim: 0.7, shade: 14 });
  P.fill([[640, 488, 1], [652, 510], [640, 536, 1], [628, 510]], { col: "#e02a34", ink: INK, inkW: 2.4, shade: "#6a0a18", shadeW: 8 });
}

// a gauntleted finger from three points, each joint its own plate with a pointed tip
export function digit(P, p, w) {
  for (let i = p.length - 2; i >= 0; i--) {
    const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, n = (k, s) => [a[0] + dx * L * k - dy * s * w, a[1] + dy * L * k + dx * s * w], end = i === p.length - 2;
    plate(P, end ? [n(-0.1, -0.5), n(0.5, -0.46), [...n(1.3, 0), 1], n(0.5, 0.46), n(-0.1, 0.5)] : [n(-0.14, -0.5), n(1.05, -0.54), n(1.05, 0.54), n(-0.14, 0.5)], { trim: 0, ink: 3, shade: w * 0.34 });
  }
}
// arms folded over the breast: he has not decided to move yet
export function folded(P, { rim = RIM } = {}) {
  for (const m of [flip, id]) {
    plate(P, m([[214, 700], [286, 668], [372, 690], [392, 780], [352, 868], [260, 880], [198, 800]]), { rim, shade: 34 });
    plate(P, m([[236, 780], [320, 716], [520, 652], [706, 588], [760, 632], [742, 684], [540, 764], [350, 856], [252, 872]]), { rim, shade: 40, trim: 0.9, cut: [m([[320, 776], [470, 716], [640, 654]]), m([[340, 814], [490, 754], [650, 692]])] });
    plate(P, m([[164, 790, 1], [240, 730], [330, 704], [366, 780], [356, 868], [262, 894]]), { rim, shade: 26, ink: 5 });
  }
  // the near hand laid over the far arm
  plate(P, [[694, 596], [760, 566], [812, 576], [822, 640], [770, 682], [708, 688]], { shade: 20 });
  for (let i = 0; i < 4; i++) digit(P, [[798 - 2 * i, 584 + 25 * i], [852 - 4 * i, 574 + 27 * i], [898 - 8 * i, 594 + 27 * i]], 25);
}

const at = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
// one opened arm: shoulder, elbow, wrist, then the spread hand
function reach(P, m, s, e, w, ang) {
  const seg = (a, b, wa, wb, o) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, c = at(a, b, 0.5), k = (wa + wb) * 0.27; plate(P, m([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [c[0] + nx * k, c[1] + ny * k], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [c[0] - nx * k, c[1] - ny * k], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]]), { rim: RIM, ...o }); };
  seg(s, at(s, e, 1.05), 104, 88, {});
  for (let i = 0; i < 5; i++) { const a = ang + (i - 2) * 0.3, r = i === 4 ? 62 : 92 - 6 * Math.abs(i - 1.5); digit(P, m([[w[0] + 26 * Math.cos(a), w[1] + 26 * Math.sin(a)], [w[0] + r * 0.72 * Math.cos(a), w[1] + r * 0.72 * Math.sin(a)], [w[0] + r * 1.2 * Math.cos(a + 0.12), w[1] + r * 1.2 * Math.sin(a + 0.12)]]), 20); }
  seg(at(e, w, -0.12), at(e, w, 1.1), 124, 62, {});
}
export function figure(P, o = {}) {
  const { t = 0 } = o, fl = (i) => 26 * Math.sin(t * 3 + i);
  // the red cloth hangs from the waist and blows out behind the legs
  for (const [q, c] of [[[[470, 900], [380, 1080], [250 + fl(0), 1330], [180 + fl(1), 1500, 1], [330, 1470], [440, 1500, 1], [640, 1440], [820, 1500, 1], [960, 1460], [1130 + fl(2), 1480, 1], [1010 + fl(3), 1260], [880, 1060], [810, 900]], RED.base]]) {
    P.fill(q, { col: c, col2: RED.dark, grad: [640, 940, 640, 1420], ink: INK, inkW: 6, rim: RIM, rimW: 12, rimDir: [0.95, 0] });
    for (let i = 0; i < 11; i++) { const u = i / 10; P.line([[mix(490, 790, u), 920], [mix(400, 900, u), 1160], [mix(240, 1070, u) + fl(i), 1460]], [0, 13, 0], i % 2 ? RED.dark : RED.lit, { clip: q, a1: 0.8 }); }
  }
  for (const m of both) {
    plate(P, m([[626, 930], [530, 920], [474, 1000], [480, 1130], [512, 1200], [604, 1196], [628, 1070]]), { rim: RIM, shade: 40 });
    plate(P, m([[600, 1230], [500, 1230], [462, 1310], [482, 1420], [500, 1500], [590, 1500], [606, 1400]]), { rim: RIM, shade: 36, cut: [m([[548, 1270], [530, 1360], [546, 1470]])] });
    plate(P, m([[556, 1160, 1], [606, 1200], [596, 1262], [552, 1290, 1], [500, 1262], [488, 1200]]), { rim: RIM, shade: 20 });
    plate(P, m([[596, 1484], [500, 1484], [452, 1530], [420, 1572, 1], [606, 1572, 1]]), { rim: RIM, shade: 20, trim: 0 });
  }
  body(P);
  for (const m of both) plate(P, m([[640, 900], [540, 890], [456, 878], [430, 1000], [470, 1070, 1], [560, 1040], [640, 1080, 1]]), { rim: RIM, shade: 34 });
  P.fill([[596, 920], [684, 920], [700, 1160], [690 + fl(4) * 0.5, 1330], [640, 1300, 1], [590 + fl(5) * 0.5, 1340]], { col: RED.lit, col2: RED.dark, grad: [600, 1000, 700, 1200], ink: INK, inkW: 5 });
  reach(P, id, [286, 600], [170, 740], [20, 700], 3.3);
  reach(P, flip, [286, 590], [150, 640], [44, 490], 4.1);
}

// ---- the treasury: every gate and what comes out of it. The shader in the scene counts the gates the same way
export const GATES = Array.from({ length: 72 }, (_, n) => { const i = Math.floor(n / 9), j = (n % 9) - 4, s = 1 / (1 + 0.3 * i); return { s, i, j, x: 1180 - 1650 * (1 - s) + 60 * s * Math.sin(j * 2.3 + i * 1.7), y: 330 + j * 300 * s + 90 * s * Math.sin(i * 2.9 + j * 1.1) + (i % 2) * 150 * s, r: 118 * s }; });
const AIM = 2.62;
export function weapon(P, x, y, len, kind, o = {}) {
  const c = Math.cos(o.ang ?? AIM), n = Math.sin(o.ang ?? AIM), at2 = (u, v, k) => [x + (u * c - v * n) * len, y + (u * n + v * c) * len, k];
  const steel = { col: "#d9b7a8", col2: "#4a2030", grad: [...at2(0.5, -0.05), ...at2(0.5, 0.05)], hard: 0.95, ink: "#140509", inkW: Math.max(1.6, len * 0.016), rim: RIM, rimW: len * 0.025, rimDir: [n, -c] };
  if (kind % 3 === 1) { P.fill([at2(-0.1, -0.018), at2(0.62, -0.018), at2(0.62, 0.018), at2(-0.1, 0.018)], { ...steel, col: "#9c5b2a" }); P.fill([at2(0.58, -0.03, 1), at2(0.7, -0.1), at2(1.05, 0, 1), at2(0.7, 0.1), at2(0.58, 0.03, 1)], steel); return; }
  const w = kind % 3 ? 0.075 : 0.045;
  P.fill([at2(-0.1, -w, 1), at2(0.8, -w * 0.86), at2(1, 0, 1), at2(0.8, w * 0.86), at2(-0.1, w, 1)], steel);
  P.line([at2(-0.08, 0), at2(0.5, 0), at2(0.86, 0)], [len * 0.014, len * 0.012, 0], "#2a0d16");
}
export const arsenal = (P, keep = () => true) => { for (const g of [...GATES].reverse()) if (keep(g)) weapon(P, g.x, g.y, 250 * g.s, g.i * 5 + g.j + 4, {}); };

// Gyre's persimmon mane: one flame-shaped mass behind the head, one cut fringe over it, and a crest that closes into a loop.
import { mix } from "../painter.js";
import { INK, ribbon } from "./gyre-gear.js";

export const HAIR = { lit: "#ff9038", mid: "#ee5d2c", dark: "#b02c46", deep: "#631640", hi: "#ffe2a6" };

export const sway = (t, wind) => (i, k = 1) => [k * wind * (10 * Math.sin(t * 4.2 + i * 1.7) + 5 * Math.sin(t * 9.3 + i * 0.8)), k * wind * (9 * Math.cos(t * 3.6 + i * 1.1))];

const lerp = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sharp = (p) => [p[0], p[1], 1];

// the flames, clockwise from under the left jaw: [tip, valley after it, how the middle bows]
const START = [560, 396];
const FLAMES = [
  [[410, 458], [500, 336], [-6, 30]],
  [[334, 304], [462, 232], [0, 30]],
  [[356, 138], [480, 126], [4, 28]],
  [[440, 12], [566, 50], [-30, 12]],
  [[668, -44], [742, 36], [-36, -6]],
  [[952, -44], [866, 76], [8, 40]],
  [[1150, 50], [948, 164], [0, 48]],
  [[1262, 216], [972, 268], [0, 58]],
  [[1208, 420], [926, 356], [-12, -46]],
  [[1074, 530], [820, 420], [4, 48]],
  [[860, 548], [644, 412], [-16, 30]],
];

function flames(t, wind) {
  const s = sway(t, wind);
  let a = START;
  return FLAMES.map(([tip, b, bow], i) => {
    const far = Math.min(2, Math.hypot(tip[0] - 640, tip[1] - 230) / 300), T = add(tip, s(i, far));
    // each side swells away from the other, so a flame is a fat tongue and not a needle
    const swell = (root, other, u, k) => { const p = lerp(root, tip, u), d = [root[0] - other[0], root[1] - other[1]]; return add(add(add(p, d, 0.2 * k), bow), s(i + u, far * 0.45)); };
    const out = { a, b, tip: T, c1: swell(a, b, 0.52, 1), c2: swell(b, a, 0.48, 0.8) };
    a = b;
    return out;
  });
}

export const maneOutline = (t = 0, wind = 1) => [sharp(START), ...flames(t, wind).flatMap((f) => [f.c1, sharp(f.tip), f.c2, sharp(f.b)]).slice(0, -1)];

export function maneBack(P, o = {}) {
  const { t = 0, wind = 1, rim } = o, F = flames(t, wind), q = maneOutline(t, wind);
  P.fill(q, { z: -55, col: HAIR.mid, col2: HAIR.dark, grad: [640, 90, 940, 430], hard: 0.6, jag: 46, ink: INK, inkW: 3.8, inkV: 0.9, tex: 0.14, rim, rimW: 9, rimDir: [0.55, -0.85] });
  const C = { z: -55, clip: q };
  F.forEach((f, i) => {
    // the half of each flame that faces away from the light falls into one hard shadow
    const under = (f.c2[1] - f.c1[1]) * 0.86 + (f.c2[0] - f.c1[0]) * 0.5 > 0;
    const [root, edge, other] = under ? [f.b, f.c2, f.c1] : [f.a, f.c1, f.c2], inner = lerp([640, 240], lerp(f.a, f.b, 0.5), 0.55);
    P.fill([inner, root, edge, sharp(f.tip), lerp(edge, other, 0.42), lerp(lerp(f.a, f.b, 0.5), root, 0.18)], { ...C, col: i < 4 || i > 8 ? HAIR.deep : HAIR.dark });
    P.line([inner, lerp(edge, other, 0.5), lerp(lerp(edge, other, 0.5), f.tip, 0.78)], [0, 6, 0], HAIR.deep, C);
    P.line([lerp(inner, other, 0.45), lerp(other, edge, 0.14), lerp(other, f.tip, 0.6)], [0, 9, 0], under ? HAIR.lit : HAIR.mid, C);
  });
  for (const i of [1, 6, 7, 9]) {
    const f = F[i], mid = lerp(f.a, f.b, 0.5), d = [f.tip[0] - mid[0], f.tip[1] - mid[1]];
    P.line([lerp(mid, f.tip, 0.62), add(lerp(mid, f.tip, 0.92), [0, -20]), add(f.tip, d, 0.12)], [7, 4, 0], HAIR.dark, { z: -56 });
  }
}

// one lock: spine from root to tip, lit face, a hard shadow along the underside and one strand
function lock(P, spine, w, o = {}) {
  const r = ribbon(spine, w), m = r.mid, n = m.length;
  const under = r.L.reduce((a, p) => a + p[1], 0) / r.L.length > r.R.reduce((a, p) => a + p[1], 0) / r.R.length ? r.L : r.R;
  P.fill(r.poly, { z: o.z, col: HAIR.lit, col2: HAIR.mid, grad: [...m[Math.floor(n * 0.25)], ...m[n - 1]], hard: 0.85, jag: 30, ink: INK, inkW: 3, inkV: 0.9, tex: 0.14, rim: o.rim, rimW: 5, rimDir: o.rimDir ?? [0.55, -0.85] });
  const at = (u, s) => { const i = Math.min(n - 1, Math.round(u * (n - 1))), e = under[Math.min(under.length - 1, i)]; return [mix(m[i][0], e[0], s), mix(m[i][1], e[1], s)]; };
  P.fill([at(0, 0.1), at(0.2, 0.15), at(0.45, 0.35), at(0.7, 0.15), [...at(0.96, 0), 1], at(0.75, 1.6), at(0.45, 1.6), at(0.15, 1.6)], { z: o.z, clip: r.poly, col: HAIR.dark });
  P.line([at(0.1, -0.35), at(0.42, -0.05), at(0.7, -0.2), at(0.9, -0.05)], [0, 3, 1.6, 0], HAIR.deep, { z: o.z, clip: r.poly });
  P.line([at(0.2, -0.62), at(0.38, -0.66), at(0.56, -0.6)], [0, 8, 0], HAIR.hi, { z: o.z, clip: r.poly });
}

// the fringe, the temple locks and the cap, one cut shape: every corner is the point of a tuft
export function fringe(t = 0, wind = 1) {
  const s = sway(t, wind), m = (x, y, i, k) => add([x, y], s(i, k)), C = (x, y, i, k = 0) => sharp(k ? m(x, y, i, k) : [x, y]);
  return [
    C(482, 392, 1, 0.8), [470, 326], [484, 252], C(500, 188), C(414, 176, 2, 0.9), C(482, 146), [500, 104], C(540, 82), C(502, 30, 3, 0.8), [574, 66], [640, 58], C(690, 64), C(764, 14, 4, 0.8), C(748, 76), C(868, 56, 5, 1), C(792, 112), C(912, 152, 6, 1.2), C(800, 170), C(892, 262, 7, 1.2), C(792, 232), [806, 300], C(838, 384, 8, 1.2), [782, 342], [770, 278], C(766, 214),
    C(752, 172), C(736, 196, 9, 0.3), C(726, 138), C(696, 162, 10, 0.3), C(688, 118), [668, 150], C(646, 198, 11, 0.35), [650, 148], C(636, 108), [614, 130], C(574, 162, 12, 0.3), C(590, 112), [562, 132], C(534, 164, 13, 0.3), C(536, 130), [522, 186], [514, 238], C(520, 306),
  ];
}

export function maneFront(P, o = {}) {
  const { t = 0, wind = 1, rim, cool } = o, s = sway(t, wind), sw = (spine, i, k = 1) => spine.map((p, j) => add(p, s(i + j * 0.6, (j / (spine.length - 1)) ** 2 * k)));
  // the crest first, so the fringe grows over its root: up off the brow, over, down and back into itself
  lock(P, sw([[696, 108], [756, 24], [730, -72], [634, -108], [546, -74], [538, 4], [600, 46], [668, 18]], 5, 0.2), [70, 76, 62, 48, 34, 18, 0], { z: 22, rim, rimDir: [0.2, -0.98] });
  const q = fringe(t, wind), C = { z: 26, clip: q };
  P.fill(q, { z: 26, col: HAIR.lit, col2: HAIR.mid, grad: [600, 70, 760, 250], hard: 0.7, jag: 30, ink: INK, inkW: 3.4, inkV: 0.9, tex: 0.14, rim, rimW: 7 });
  // hard shadow: under the cap, down the right temple and along the left one
  P.fill([[560, 150], [572, 112], [620, 96], [636, 130], [662, 96], [700, 100], [722, 140], [750, 126], [786, 150], [840, 160], [930, 150], [900, 300], [846, 400], [740, 380], [740, 120]], { ...C, col: HAIR.dark, a1: 0.9 });
  P.fill([[540, 150], [506, 230], [500, 320], [486, 400], [540, 400], [548, 220]], { ...C, col: HAIR.dark });
  for (const [f, w] of [
    [[[640, 66], [590, 96], [578, 150]], 6], [[[650, 66], [624, 110], [640, 190]], 5], [[[668, 68], [690, 100], [698, 156]], 6], [[[600, 70], [540, 104], [534, 158]], 6],
    [[[560, 80], [500, 160], [494, 260], [484, 370]], 7], [[[710, 76], [770, 130], [790, 230], [830, 372]], 8], [[[700, 70], [790, 80], [900, 150]], 6], [[[680, 66], [760, 60], [860, 60]], 4],
    [[[570, 74], [500, 120], [428, 176]], 4], [[[748, 120], [800, 190], [884, 258]], 6],
  ]) P.line(f, [0, w, 0], HAIR.deep, C);
  // fine strands down the temples, where the close-up looks
  for (let i = 0; i < 9; i++) {
    const u = i / 8, L = [[618 - 110 * u, 70 + 22 * u], [520 - 26 * u, 150 + 14 * u], [498 + 4 * u, 230 + 20 * u], [478 + 34 * u, 300 + 30 * u]], R = L.map(([x, y], j) => [1284 - x + j * 6 * u, y + 6]);
    for (const q of [L, R]) P.line(q, [0, i % 3 ? 2.2 : 3.4, 1.8, 0], i % 4 === 1 ? HAIR.hi : HAIR.deep, { ...C, a1: 0.85 });
  }
  // the band of shine every drawn head of hair carries
  P.fill([[522, 136, 1], [544, 100], [552, 112, 1], [572, 84], [582, 96, 1], [612, 74], [616, 88, 1], [652, 72], [650, 84, 1], [690, 76], [682, 90, 1], [722, 88], [712, 98, 1], [746, 116, 1], [716, 106], [684, 94], [650, 90], [616, 94], [584, 104], [556, 118]], { ...C, col: HAIR.hi, a1: 0.92 });
  // one short lock springs off the left temple against the sweep
  lock(P, sw([[560, 106], [520, 68], [474, 64], [432, 88]], 10, 0.6), [44, 38, 0], { z: 34, rim: cool, rimDir: [-0.9, -0.4] });
  for (const [f, i] of [[[[502, 34], [488, 2], [500, -28]], 32], [[[418, 176], [386, 190], [368, 226]], 33]]) P.line(sw(f, i), [5, 3, 0], HAIR.dark, { z: 36 });
}

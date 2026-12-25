// Bone-white hair, in head space, drawn as one sharp mass like a breaking wave: a silhouette with cut points, broad wedges laid over it
// front on back, each with an inked edge and one hard shade, a widow's peak, and one wedge fallen over the far brow.
import { flip, hash } from "./seal-head.js";
import { INK, JAW, RIM, SHADE } from "./still-flame.js";

const BONE = { hi: "#fffdf4", lit: "#e3dde6", mid: "#c6bdd4", dark: "#8a7cab", deep: "#46376a" };
const c = (x, y) => [x, y, 1];
// temple, corner, peak, corner, temple: the line the roots stand on
const HAIRLINE = [[523, 214], [530, 182], [544, 152], [560, 128], [588, 122], [616, 134], [636, 160], [656, 131], [690, 114], [720, 118], [738, 140], [750, 172], [757, 214]];
// the whole silhouette, cut points and notches from the left temple over the crest and down the back
const MASS = [c(522, 196), [515, 154], [518, 112], c(506, 76), c(542, 82), [558, 40], [602, 12], [662, 3], [720, 10], c(764, 0), c(756, 22), [814, 24], [868, 42], c(950, 56), c(884, 72), [926, 100], c(958, 142), c(884, 122), [910, 162], c(912, 208), c(862, 180), [872, 220], c(862, 262), c(828, 220), c(812, 264), c(788, 224), c(757, 214), ...HAIRLINE.slice(1, -1).reverse().map((p, i) => [p[0], p[1], i === 5 ? 1 : 0])];
export const OUTLINE = MASS;
// behind the head: the dark under-layer that kicks out at the back
const UNDER = [[756, 64], c(906, 56), [884, 98], c(980, 112), c(906, 148), c(968, 198), c(898, 194), c(916, 266), c(858, 238), c(850, 288), c(808, 232), [770, 200], [748, 110]];

// each wedge: its upper edge root to tip, the point, its lower edge root to tip
const WEDGES = [
  { T: [[756, 150], [800, 160], [836, 190], [856, 226]], tip: [859, 257], B: [[752, 188], [786, 186], [812, 204], [830, 226]] },
  { T: [[722, 118], [790, 112], [852, 142], [892, 174]], tip: [909, 205], B: [[736, 148], [796, 146], [840, 166], [870, 190]] },
  { T: [[688, 96], [780, 72], [868, 90], [920, 116]], tip: [955, 141], B: [[708, 124], [786, 110], [852, 122], [900, 136]] },
  { T: [[590, 62], [668, 10], [800, 18], [890, 46]], tip: [947, 57], B: [[640, 96], [708, 58], [800, 56], [874, 72]], rim: true },
  { T: [[546, 144], [518, 72], [590, 14], [692, 14]], tip: [808, 44], B: [[636, 158], [598, 90], [652, 52], [736, 50]], col: BONE.lit, rim: true },
  { T: [[640, 154], [626, 92], [704, 60], [794, 76]], tip: [868, 108], B: [[704, 118], [696, 98], [742, 86], [802, 96]], col: BONE.lit, rim: true },
  { T: [[720, 130], [760, 120], [794, 134], [810, 160]], tip: [816, 186], B: [[738, 146], [762, 140], [780, 150], [790, 164]], col: BONE.lit },
  { T: [[744, 150], [772, 174], [782, 202], [780, 230]], tip: [770, 250], B: [[732, 164], [748, 184], [756, 202], [756, 222]] },
  { T: [[556, 132], [540, 98], [544, 68], [566, 48]], tip: [598, 34], B: [[580, 126], [568, 98], [568, 78], [582, 62]], col: BONE.lit },
];
// over the far brow, and stopping short of the eye
const FALL = [
  { T: [[660, 108], [598, 72], [536, 104], [526, 164]], tip: [532, 208], B: [[640, 152], [604, 118], [568, 132], [562, 170]], col: BONE.lit, ink: 4.6 },
  { T: [[650, 126], [620, 114], [598, 138], [596, 168]], tip: [603, 194], B: [[656, 144], [632, 134], [618, 148], [610, 166]], col: BONE.lit, ink: 3 },
];

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const bez = ([a, b, d, e], u) => [0, 1].map((k) => (1 - u) ** 3 * a[k] + 3 * (1 - u) ** 2 * u * b[k] + 3 * (1 - u) * u * u * d[k] + u ** 3 * e[k]);

// the one highlight: a hard band round the crown of the mass, torn into unequal teeth below
const BAND = (() => {
  const path = [[512, 120], [590, 22], [756, 2], [930, 122]], top = [], foot = [];
  for (let i = 0, u = 0; u < 1; i++) {
    const [x, y] = bez(path, u);
    top.push(c(x, y + 4 - 8 * hash(i + 9)));
    foot.push(c(x + 4, y + 11));
    const [a, b] = bez(path, Math.min(1, u + 0.025));
    if (hash(i + 4) > 0.3) foot.push(c(a + 9, b + 16 + 26 * hash(i + 3) ** 2));
    u += 0.05 + 0.07 * hash(i + 21);
  }
  return [...top, ...foot.reverse()];
})();

function wedge(P, { T, tip, B, col = BONE.mid, rim, ink = 4 }, z, on) {
  const at = (i, t) => mix(B[i], T[i], t), half = (i, t) => mix(mix(B[i], B[i + 1], 0.5), mix(T[i], T[i + 1], 0.5), t);
  const q = [c(...T[0]), ...T.slice(1), c(...tip), ...B.slice(1).reverse(), c(...B[0])], inq = { z, clip: q, wob: 0.3 };
  const drop = q.map(([x, y, k]) => [x - 9, y + 13, k]);
  if (on) P.fill(drop, { z, clip: on, clipZ: 0, col: SHADE, a1: 0.7 });
  else P.fill(drop, { z, col: "#241a44", a1: 0.6 });
  P.fill(q, { z, col, ink: INK, inkW: 2, wob: 0.3, tex: 0.16 });
  P.fill(BAND, { ...inq, col: BONE.hi });
  // the underside: one hard shadow with long teeth in it, and the root sunk deeper
  P.fill([...B.map((p) => c(...p)), c(...tip), c(...at(3, 0.5)), half(2, 0.14), c(...at(2, 0.56)), half(1, 0.18), c(...at(1, 0.48)), half(0, 0.2), c(...at(0, 0.54))], { ...inq, col: BONE.dark });
  P.fill([c(...B[0]), c(...at(1, 0.14)), c(...at(0, 0.7))], { ...inq, col: BONE.deep });
  // close up, the wedge opens into its locks: fine strands running from the root into the point
  if (P.strands) for (let j = 0; j < 11; j++) {
    const t = (j + 0.5 + 0.7 * (hash(z * 13 + j) - 0.5)) / 11, end = mix(at(3, t), tip, 0.35 + 0.6 * hash(z + j * 7));
    const path = hash(z + j * 3) > 0.45 ? [at(0, t), at(1, t), at(2, t), end] : [at(1, t), at(2, t), end];
    P.line(path, [0, 1.5, 1.1, 0], j % 3 ? (t > 0.55 ? BONE.mid : BONE.deep) : BONE.hi, inq);
  }
  // inked strand breaks, a long one and a short one into the point
  P.line([at(0, 0.66), at(1, 0.7), at(2, 0.74), at(3, 0.6)], [0, 3.2, 2.4, 0], INK, inq);
  P.line([at(2, 0.3), at(3, 0.3), mix(at(3, 0.5), tip, 0.85)], [0, 2.2, 0], INK, inq);
  P.line([...B, tip], [1.5, ink * 1.5, ink * 1.35, ink, 0.6], INK, { z, wob: 0.3 });
  P.line([...T, tip], [1, 2.4, 2.6, 1.8, 0.4], INK, { z, wob: 0.3 });
  if (rim) P.line([T[2], T[3], mix(T[3], tip, 0.8)], [0, 4.2, 0.6], RIM, { z });
}

export function hairBack(P) {
  P.fill(UNDER, { z: -8, col: BONE.deep, ink: INK, inkW: 11, inkV: 0.5, tex: 0.16 });
  for (const [a, b, d] of [[[790, 90], [870, 94], [940, 112]], [[800, 130], [868, 150], [938, 192]], [[800, 160], [850, 200], [896, 252]]]) P.line([a, b, d], [0, 7, 0], BONE.dark, { z: -8 });
}

// short at the temples: the skull's own shape under a hard-edged crop, stubble combed down and back, a pointed sideburn
function temple(P, m, lit) {
  const q = m([[598, 106], [560, 117], [534, 141], [515, 176], [505, 212], [503, 244], [508, 270, 1], [517, 240], [527, 250, 1], [528, 214], [538, 186], [533, 176, 1], [552, 154], [566, 130, 1], [594, 121]]);
  P.fill(q, { z: 4, col: lit ? "#8d7fa0" : "#453562", col2: lit ? "#5d4d7a" : "#2b1f48", grad: [640, 130, 640, 236], hard: 0.97, jag: 30 });
  P.line(q.slice(0, 7), [0, 2.4, 3.4, 2.4, 0], INK, { z: 4 });
  P.line(q.slice(6), [0, 2, 2.2, 1.6, 0], INK, { z: 4 });
  for (let i = 0; i < 90; i++) {
    const a = hash(i + 7), b = hash(i + 33), y = 122 + 118 * b, x = 508 + 80 * Math.max(0, (178 - y) / 62) + 24 * a, L = 4 + 7 * hash(i + 71);
    P.line(m([[x, y], [x - L * 0.3, y + L * 0.55], [x - L * 0.45, y + L * 1.1]]), [0, 1.6, 0], (lit ? [BONE.dark, BONE.deep, BONE.mid] : [BONE.dark, BONE.deep, "#2b1f48"])[i % 3], { z: 4 });
  }
}

export function hairFront(P, veiled = false) {
  // what the hair throws on the forehead: the hairline again, dropped away from the key
  // close up its edge is hair too: a tooth of shadow for every lock that hangs over it
  const edge = HAIRLINE.flatMap(([x, y], i) => {
    const q = c(x - 9, y + 17);
    if (!P.strands || !i) return [q];
    const [px, py] = HAIRLINE[i - 1];
    return [...[0.25, 0.6].flatMap((u, j) => { const tx = px + (x - px) * u - 9, ty = py + (y - py) * u + 17; return [c(tx - 3, ty - 2), c(tx - 2 - 5 * hash(i + j), ty + 7 + 12 * hash(i * 3 + j)), c(tx + 6, ty - 1)]; }), q];
  });
  P.fill([[500, 90], ...edge, [790, 90]], { z: 4, clip: JAW, clipZ: 0, col: SHADE, a1: 0.7 });
  temple(P, (p) => p, false);
  temple(P, flip, true);

  // the heavy outer line round the whole mass where it stands against the night, then the mass itself in half tone
  P.fill(MASS, { z: 5, cut: JAW, clipZ: 0, col: INK, ink: INK, inkW: 14, inkV: 0.5 });
  P.fill(MASS, { z: 6, col: BONE.dark, ink: INK, inkW: 3, wob: 0.3, tex: 0.16 });
  WEDGES.forEach((w, i) => wedge(P, w, 7 + i));

  // the crown they are all combed from
  for (let i = 0; i < 6; i++) {
    const a = 0.4 + i * 1.05, at = (r, t) => [690 + r * Math.cos(a + t), 116 + r * 0.55 * Math.sin(a + t)];
    P.line([at(3, 0), at(15, 0.6), at(32, 1.6)], [1, 3.6, 0], INK, { z: 17 });
  }

  // the hairline: fine roots combed up and back off the fur
  for (let i = 0; i < 30; i++) {
    const k = hash(i + 5), k2 = hash(i + 61), u = 1.1 + ((i + k) / 30) * (HAIRLINE.length - 3.2), j = Math.floor(u), f = u - j;
    const [x, y] = mix(HAIRLINE[j], HAIRLINE[j + 1], f), dx = (x - 640) * 0.009 + 0.3, l = Math.hypot(dx, 1), L = 8 + 15 * k2 * k2, drop = i % 5 === 0 ? 8 : 2;
    const q = [[x - 2 * dx, y + drop], [x + (dx / l) * L * 0.45 - 2, y - (L * 0.5) / l], [x + (dx / l) * L + 1, y - L / l]];
    P.line(q, [0, 2.2 + 2 * k, 0], [BONE.lit, BONE.hi, BONE.mid][i % 3], { z: 17 });
  }

  // close up, the roots are a fringe of single hairs, finer than any lock
  if (P.strands) for (let i = 0; i < 130; i++) {
    const k = hash(i + 205), k2 = hash(i + 261), u = 1 + ((i + k) / 130) * (HAIRLINE.length - 3), j = Math.floor(u);
    const [x, y] = mix(HAIRLINE[j], HAIRLINE[j + 1], u - j), dx = (x - 640) * 0.009 + 0.3 + (k2 - 0.5) * 0.5, l = Math.hypot(dx, 1), L = 6 + 16 * k2 * k;
    P.line([[x - dx * 3, y + 5 * k], [x + (dx / l) * L * 0.5 - 1.5, y - (L * 0.55) / l], [x + (dx / l) * L, y - L / l]], [0, 1.1 + k, 0], [INK, BONE.hi, BONE.mid, BONE.dark][i % 4], { z: 17 });
  }

  if (veiled) return; // the hanging locks are drawn over it instead

  // the lip of the wave, broken forward over the far brow
  FALL.forEach((w, i) => wedge(P, w, 20 + i, JAW));
  // the few threads that cross the lids
  const thread = [[646, 126], [616, 134], [604, 160], [612, 192]];
  P.line(thread, [4.2, 2.8, 0], INK, { z: 23 });
  P.line(thread, [2.2, 1.4, 0], BONE.lit, { z: 23 });
}

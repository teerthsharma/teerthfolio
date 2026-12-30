// The river's own wave, as high as a mountain, and the one it came for. wave(P, { t, stone }): stone 0..1 turns it to rock.
import { cup } from "./stone-god-seal.js";
import { oval } from "./hero-kit.js";
import { curve, mixc, rgb } from "../painter.js";
import { hash } from "./seal-head.js";

// the drawing cut in rock in three values: pale gold on the lit edge, mid brown on the face, near black in the hollow; added light goes out
const INK = "#031018";
const petrified = (S, k) => {
  const P = Object.create(S), m = Math.min(1, k), c = (v) => {
    if (!v) return v;
    const [r, g, b] = rgb(v), l = 0.3 * r + 0.59 * g + 0.11 * b;
    return mixc(v, l < 0.1 ? "#0d0908" : l < 0.42 ? "#4c3824" : "#66492e", m);
  };
  P.fill = (q, o) => S.fill(q, o.add ? { ...o, a1: (o.a1 ?? 1) * (1 - m) } : { ...o, col: c(o.col), col2: c(o.col2), ...(m > 0.5 && o.ink && { ink: "#140c06", rim: "#f2d896", rimW: 8, rimDir: [0.35, -0.94] }) });
  P.line = (q, w, col, o) => S.line(q, w, c(col), o);
  return P;
};
// the frame the wave turns: two flat tones, pale gold and near black
export const twoTone = (S) => {
  const P = Object.create(S), c = (v) => { if (!v) return v; const [r, g, b] = rgb(v); return 0.3 * r + 0.59 * g + 0.11 * b < 0.3 ? "#0d0908" : "#f2d896"; };
  P.fill = (q, o) => { if (!o.add) S.fill(q, { ...o, col: c(o.col), col2: c(o.col), ...(o.ink && { ink: "#0d0908" }), rim: undefined, tex: 0 }); };
  P.line = (q, w, col, o = {}) => { if (!o.add) S.line(q, w, c(col), o); };
  return P;
};
const FOAM = { col: "#f4fbf8", col2: "#8fc3cc", hard: 0.7, jag: 10, ink: "#123049", inkW: 3 };
// a finger of foam: root, how it bends, tip
function claw(P, [x, y], a, L, w, bend = 0.9) {
  const at = (u, v) => { const b = a + bend * u * u, d = L * u; return [x + d * Math.cos(b) - v * Math.sin(b), y + d * Math.sin(b) + v * Math.cos(b)]; };
  P.fill([at(-0.15, -w), at(0.35, -w * 0.7), at(0.7, -w * 0.42), [...at(0.9, -w * 0.12), 1], at(0.66, w * 0.24), at(0.35, w * 0.45), at(-0.15, w)], { ...FOAM, grad: [...at(0.1, -w), ...at(0.5, w)] });
}
// the whole curl sits below the letterbox: heights are drawn in toward the foot
export function wave(S, o = {}) { S.with((x, y) => [x, 720 + (y - 720) * 0.86], () => water(S, o)); }
// face: nothing hangs in front of the eyes and brows. arch: the crest ends high, over the head of the one who pours
function water(S, { t = 0, stone = 0, eyeAt = [0, 0], face = false, arch = false } = {}) {
  const P = stone ? petrified(S, stone) : S, s = Math.sin(t * 1.4);
  const wall = [[-90, 800, 1], [-90, 330], [90, 176], [270, 36], [460, -38 + 5 * s], [690, -40], [900, 36], ...(arch ? [[1046, 46], [1130, 92, 1], [1030, 94], [900, 156], [832, 246]] : [[1002, 112], [1040, 232], [1026, 330, 1], [964, 262], [884, 236], [832, 262]]), [790, 334], [788, 432], [834, 512], [916, 580], [1070, 640], [1370, 668], [1370, 800, 1]];
  P.fill(wall, { col: "#1f8f94", col2: "#06162e", grad: [720, 80, 380, 720], hard: 0.35, jag: 40, tex: 0.3, ink: INK, inkW: 6 });
  // the hollow under the curl
  const rock = stone > 0.5, hollow = rock ? [[1010, 290], [900, 212], [820, 250], [794, 336], [790, 432], [840, 540], [660, 540], [470, 500], [400, 380], [430, 240], [560, 150], [760, 120], [940, 176]] : [[1000, 290], [890, 236], [820, 260], [792, 336], [790, 432], [840, 516], [740, 480], [650, 420], [616, 330], [660, 246], [780, 196], [930, 206]];
  if (!rock) P.fill(hollow, { clip: wall, col: "#020a14", a1: 0.98, soft: 22 });
  // light inside the water, then the lines the water climbs along
  P.fill([[150, 330], [420, 130], [720, 96], [900, 150], [700, 180], [520, 300], [360, 560]], { clip: wall, col: [0.1, 0.55, 0.45], add: 1, soft: 60, a1: 0.55 });
  for (let i = 0; i < 28; i++) {
    const u = i / 27, x = -60 + 760 * u + 40 * hash(i), y0 = 790 - 40 * hash(i + 1);
    const q = [[x, y0], [x + 40 + 60 * u, 560 - 100 * u], [x + 170 + 80 * u, 340 - 190 * u + 40 * hash(i + 2)], [x + 370 + 80 * u, 210 - 150 * u + 30 * hash(i + 3)]];
    P.line(q, [0, 4 + 11 * hash(i + 4) ** 2, 3, 0], i % 3 ? "#0a3a55" : "#79e0d0", { clip: wall, a1: i % 3 ? 0.85 : 0.7 });
  }
  for (let i = 0; i < 90; i++) { const x = hash(i + 7) * 700, y = 150 + 520 * hash(i + 8), r = 1.5 + 4 * hash(i + 9) ** 3; P.fill([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], { clip: wall, col: "#c8fff0", a1: 0.6, wob: 0 }); }
  if (rock) S.fill(hollow, { clip: wall, col: "#080504", ink: "#080504", inkW: 3, rim: "#3a2a1a", rimW: 10, rimDir: [-0.3, 0.95], wob: 0.5 });
  if (rock) for (const q of [[[640, 420], [700, 392], [716, 420], [790, 448], [800, 520]], face ? [[960, 330], [900, 344], [920, 382], [846, 404]] : [[930, 212], [884, 262], [904, 290], [846, 318]], face ? [[600, 262], [654, 270], [644, 232], [690, 204]] : [[660, 262], [714, 270], [704, 232], [770, 214]], [[746, 478], [760, 432], [826, 420], [880, 462]]]) S.line(q.map(([x, y]) => [x + eyeAt[0], y, 1]), [0, 8, 6, 4, 0].slice(0, q.length), [2.3, 1.35, 0.26], { clip: hollow, wob: 0 });
  // behind the eyes the hollow runs on to the falling lip, so that both stand against black
  if (face) S.fill([[742, 236], [800, 176], [920, 158], [1020, 196], [1032, 300], [984, 326, 1], [938, 300], [886, 334, 1], [830, 312], [790, 346, 1], [752, 300]], { col: rock ? "#080504" : "#020a14", ink: rock ? "#080504" : "#020a14", inkW: 3, wob: 0.5 });
  // the crest: a band of foam along the top edge, clawing down over the hollow
  const lip = curve([[-90, 318], [40, 214], [270, 38], [460, -36 + 5 * s], [690, -38], [900, 38], ...(arch ? [[1032, 44], [1126, 90]] : [[1000, 112], [1038, 232], [1024, 318]])], false, 30);
  const band = [...lip.map(([x, y], i) => [x, y - 6 - 16 * hash(i + 40) * (i % 2)]), ...lip.slice().reverse().map(([x, y], i) => [x - 8 + 16 * hash(i), y + 18 + 44 * ((lip.length - i) / lip.length) * (0.4 + 1.3 * hash(i + 2))])];
  P.fill(band, { ...FOAM, grad: [500, 30, 640, 190], inkW: 3 });
  // as rock, one lit edge runs along the whole crest
  if (rock) S.line(lip.map(([x, y]) => [x, y - 4]), lip.map((_, i) => (i && i < lip.length - 1 ? 11 : 0)), [1.15, 0.9, 0.48], { wob: 0.6 });
  for (let i = 4; i < lip.length; i += 2) { const [x, y] = lip[i], r = 3 + 9 * hash(i + 60); P.fill(Array.from({ length: 8 }, (_, k) => [x + 20 * hash(i) + r * 1.6 * Math.cos(k * 0.785), y + 16 + 24 * hash(i + 61) + r * 0.7 * Math.sin(k * 0.785)]), { clip: band, col: "#3f9aa4", a1: 0.8, wob: 2 }); }
  // foam claws in threes, growing towards the falling lip
  const len = lip.reduce((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - lip[i - 1][0], p[1] - lip[i - 1][1]) : 0], []);
  [0.07, 0.175, 0.3, 0.47, 0.66, 0.84].forEach((u, n) => {
    const i = Math.max(1, len.findIndex((v) => v >= u * len[len.length - 1])), [x, y] = lip[i], [px, py] = lip[i - 1], dir = Math.atan2(y - py, x - px);
    if ((face || arch) && u > 0.8) return;
    const reach = arch && u > 0.6 ? 0.4 : 1;
    for (let k = 2; k >= 0; k--) claw(P, [x - (20 + 20 * u) * k * Math.cos(dir), y - (20 + 20 * u) * k * Math.sin(dir) + 14 + 30 * u], dir + 0.22 + 0.26 * k + 0.07 * Math.sin(t * 4 + n + k), (56 + 140 * u) * reach * (1 - 0.18 * k), (13 + 26 * u) * (1 - 0.14 * k), 1.35);
  });
  for (const [x, y, a, L, w, bend = 1.45] of arch ? [] : face ? [[1038, 130, 0.9, 150, 30, 0.9], [1050, 220, 1.3, 170, 32, -0.5], [1052, 296, 1.5, 120, 24, -0.6]] : [[1022, 262, 1.9, 176, 32], [1000, 300, 2.25, 120, 24], [968, 214, 2.0, 140, 28]]) claw(P, [x, y], a + 0.08 * Math.sin(t * 3 + x), L, w, bend);
  // two eyes set deep in the throat, water running in front of them, the fold of the wave for a brow
  const dull = rock;
  for (const [x, y, d] of [[712 + eyeAt[0], 356 + eyeAt[1], -1], [832 + eyeAt[0], 338 + eyeAt[1], 1]]) {
    const eye = [[x - 40 * d, y + 2, 1], [x - 10 * d, y - 12], [x + 46 * d, y - 30, 1], [x + 30 * d, y + 8], [x - 4 * d, y + 20], [x - 24 * d, y + 16]];
    P.fill(Array.from({ length: 16 }, (_, k) => [x + 64 * Math.cos(k * 0.3927), y + 42 * Math.sin(k * 0.3927)]), { col: [0.02, 0.24, 0.28], add: 1, soft: 58, wob: 0 });
    if (dull) S.fill(eye, { col: "#a89068", col2: "#dcc79a", grad: [x, y + 20, x, y - 30], hard: 0.7, ink: "#0d0908", inkW: 5, wob: 0.3 });
    else P.fill(eye, { col: [0.02, 0.5, 0.52], col2: [2.2, 2.6, 2.6], grad: [x, y + 20, x, y - 8], hard: 0.2, soft: 1.5, wob: 0.3 });
    const brow = [[x - 58 * d, y - 2, 1], [x - 20 * d, y - 28], [x + 30 * d, y - 52], [x + 76 * d, y - 56, 1], [x + 46 * d, y - 34], [x + 4 * d, y - 17], [x - 30 * d, y - 8]];
    if (dull) S.fill(brow, { col: "#a68c64", col2: "#4c3824", grad: [x, y - 50, x, y - 8], hard: 0.6, ink: "#0d0908", inkW: 5 });
    else P.fill(brow, { col: "#0c3a52", col2: "#020b16", grad: [x, y - 50, x, y - 8], hard: 0.6, ink: "#010810", inkW: 3 });
    P.line([[x - 56 * d, y - 5], [x - 20 * d, y - 30], [x + 30 * d, y - 53], [x + 74 * d, y - 57]], [0, 4, 4, 0], "#4fc0b8", { a1: 0.9 });
    for (const [k, w] of face ? [] : [[-4, 2.6], [20, 1.8]]) P.line([[x + k - 52, y + 56], [x + k - 14, y + 4], [x + k + 36, y - 40]], [0, w, 0], "#3fa8a4", { a1: 0.7 });
  }
  // spray thrown off the lip
  for (let i = 0; i < 170; i++) { const u = hash(i + 100), v = hash(i + 200), x = 360 + 900 * u + 30 * Math.sin(t + i), y = 10 + 430 * v * v * (0.3 + u) - 24 * u, r = 1.6 + 8 * hash(i + 300) ** 4; if ((y < 60 + 90 * u || x > 900) && !(face && x < 1060 && y > 150 && y < 360)) P.fill(Array.from({ length: 7 }, (_, k) => [x + r * Math.cos(k * 0.9), y + r * Math.sin(k * 0.9)]), { col: "#eefaf8", ink: "#3a7488", inkW: 1.4, wob: 0 }); }
  // the foot: two ranks of hooked breakers thrown back off the wall, spray over them
  for (const [base, high, seed, lit, dim] of [[604, 100, 3, "#bfe2e4", "#4f94a8"], [662, 78, 41, "#f4fbf8", "#8fc3cc"]]) {
    const top = [];
    for (let i = 0, x = 430; x < 1330; i++) { const w = 84 + 90 * hash(seed + i), h = high * (0.3 + 1.1 * hash(seed + i + 20)) * Math.min(1, (x - 390) / 260), y = base + 6 * Math.sin(t * 4 + i); top.push([x, y + 8, 1], [x + w * 0.34, y - h * 0.55], [x + w * 0.3, y - h], [x + w * 0.06, y - h * 0.86, 1], [x + w * 0.5, y - h * 0.98], [x + w * 0.78, y - h * 0.5]); x += w; }
    P.fill([[150, 830, 1], [262, base + 70], [344, base + 26], ...top, [1390, 800, 1]], { ...FOAM, col: lit, col2: dim, grad: [800, base - 50, 830, base + 70] });
  }
  for (let i = 0; i < 40; i++) { const x = 500 + 860 * hash(i + 400), y = 622 + 50 * hash(i + 500), r = 14 + 30 * hash(i + 600); P.line([[x - r, y + 6], [x - r * 0.2, y - r * 0.35], [x + r * 0.7, y]], [0, 6, 0], i % 3 ? "#4f94a8" : "#1d5f78", { a1: 0.8 }); }
  for (let i = 0; i < 80; i++) { const x = 460 + 900 * hash(i + 700), y = 588 - 130 * hash(i + 800) ** 2 + 8 * Math.sin(t * 6 + i), r = 1.5 + 5 * hash(i + 900) ** 3; P.fill(Array.from({ length: 7 }, (_, k) => [x + r * Math.cos(k * 0.9), y + r * Math.sin(k * 0.9)]), { col: "#eefaf8", ink: "#3a7488", inkW: 1.4, wob: 0 }); }
}
// the one it came for: small and dark on his rock, gold on the rim, back to the wave, pouring tea
export function watcher(S, { t = 0 } = {}) {
  const P = Object.create(S), at = (f) => S.with((x, y) => [1064 + x * 1.06, 590 + y * 1.06, 1.06], f);
  P.fill = (q, o) => at(() => S.fill(q, o)); P.line = (q, w, c, o) => at(() => S.line(q, w, c, o));
  const dark = "#070910", lit = [1.9, 1.15, 0.36], blow = 6 * Math.sin(t * 3);
  const shape = (q, o = {}) => P.fill(q, { col: dark, ink: dark, inkW: 2, rim: lit, rimW: 5, rimDir: [-0.7, -0.7], ...o });
  S.fill([[880, 830, 1], [912, 668], [962, 604], [1040, 584], [1118, 594], [1176, 584], [1252, 588, 1], [1306, 634], [1360, 830, 1]], { col: "#14202a", col2: "#05080d", grad: [1060, 590, 1100, 720], hard: 0.6, jag: 26, tex: 0.3, ink: INK, inkW: 4, rim: lit, rimW: 6, rimDir: [-0.5, -0.86] });
  // the spear, level behind the back
  P.line([[-176, -62], [70, -62]], [6, 6], dark); shape([[-172, -68, 1], [-188, -74], [-214, -62, 1], [-188, -50], [-172, -56, 1]]); P.line([[-168, -70], [-168, -54]], [5, 5], lit);
  // hind flippers, a heavy seal body in a long coat that spreads on the rock
  shape([[-118, 6, 1], [-146, 0], [-168, -10, 1], [-156, 6], [-170, 18, 1], [-142, 20], [-116, 16, 1]]);
  shape([[-140, 16, 1], [-104, -2], [-78, -28], [-62, -74], [-36, -112], [2, -122], [34, -108], [54, -72], [62, -34], [86, -10], [126, 8, 1], [66, 6], [16, 2], [-52, 6], [-96, 18]]);
  P.line([[-130, 14], [-92, 9], [-50, 0], [16, -5], [68, 0], [114, 6]], [0, 4, 4, 4, 3, 0], lit);
  // the tail streaming left from its low tie, the ends burning
  const tl = [[-38, -108, 1], [-68, -104], [-108, -90 + blow * 0.4], [-150, -98 + blow], [-188, -82 + blow, 1], [-150, -74 + blow], [-112, -62 + blow * 0.4], [-70, -70], [-30, -88, 1]];
  shape(tl);
  P.fill([[-118, -130], [-118, -30], [-220, -30], [-220, -130]], { clip: tl, col: [2.2, 1.05, 0.14], soft: 26, wob: 0 });
  // a smooth round head, the muzzle well out and a shade off the hair, no ears
  shape([[-30, -148], [-25, -172], [-8, -187], [15, -188], [34, -178], [47, -165], [62, -165], [75, -159], [81, -147], [77, -134], [66, -126], [50, -123], [38, -112], [18, -103], [-16, -104]]);
  P.fill([[14, -176], [34, -173], [47, -161], [62, -161], [73, -156], [78, -146], [74, -135], [64, -129], [46, -127], [26, -120], [8, -132], [6, -158]], { col: "#85808c", col2: "#4c4756", grad: [60, -172, 36, -116], hard: 0.6, ink: dark, inkW: 2 });
  P.fill([[48, -146, 1], [58, -153], [72, -150], [77, -141], [71, -132], [58, -130], [49, -135]], { col: "#b0a8ae", col2: "#77717e", grad: [70, -152, 56, -130], hard: 0.6, ink: dark, inkW: 1.8 });
  for (const [x, y] of [[58, -142], [65, -144], [61, -136], [69, -137]]) P.fill(oval(x, y, 1.5, 1.5, 7), { col: dark, wob: 0 });
  P.fill([[67, -163, 1], [79, -158], [81, -152], [73, -151], [68, -155]], { col: "#14101a", ink: lit, inkW: 1.6 });
  P.line([[30, -155], [40, -151], [52, -156]], [0, 4.5, 0], dark);
  P.line([[30, -151], [41, -147], [51, -151]], [0, 1.6, 0], [2.4, 1.6, 0.4]);
  P.line([[52, -130], [62, -126], [73, -130]], [0, 2.6, 0], dark);
  for (const [y, k] of [[-142, -9], [-136, 3], [-132, 12]]) P.line([[70, y], [90, y + k * 0.3], [106, y + k]], [0, 1.4, 0], [2.0, 1.5, 0.8]);
  // one mass of hair from the crown down to the tie, and one lock falling before the brow
  shape([[30, -184], [12, -195], [-14, -194], [-36, -176], [-46, -150], [-48, -122], [-42, -94, 1], [-22, -98, 1], [-10, -122], [2, -150], [10, -170], [22, -178]], { ink: lit, inkW: 2.2 });
  shape([[12, -192], [38, -184], [52, -168], [56, -152], [52, -138, 1], [44, -158], [30, -172], [12, -180]], { ink: lit, inkW: 2.2 });
  P.line([[-49, -110], [-21, -100]], [9, 9], [2.4, 1.6, 0.4]);
  // the gold herring at the ear
  P.line([[-6, -148], [-5, -136]], [3, 3], [2.4, 1.6, 0.4]);
  P.fill([[-5, -138, 1], [2, -126], [-3, -116], [3, -108, 1], [-5, -112, 1], [-13, -108, 1], [-7, -116], [-12, -126]], { col: [2.4, 1.6, 0.4], ink: dark, inkW: 2, wob: 0 });
  // the high collar
  shape([[-36, -90], [-33, -116, 1], [-12, -101], [12, -95], [34, -101], [50, -117, 1], [46, -86], [16, -74]]);
  P.line([[-32, -112], [-11, -99], [12, -93], [35, -99], [48, -112]], [3, 3, 3, 3, 3], lit);
  // the arm out of the coat, the glove through the handle, the pot level with his chest and well below the mouth
  const pot = (q, w) => { P.line(q, w.map((v) => v + 5), lit); P.line(q, w, dark); };
  pot([[20, -74], [44, -66], [68, -76]], [20, 16, 12]);
  pot([[98, -98], [82, -100], [76, -86], [84, -72], [98, -72]], [6, 6, 6, 6, 6]);
  pot([[132, -82], [146, -84], [153, -96], [164, -101]], [12, 9, 6, 4.5]);
  shape([[92, -94], [100, -105], [116, -108], [131, -100], [136, -86], [129, -72], [113, -66], [99, -70], [90, -82]], { ink: lit, inkW: 3 });
  pot([[100, -104], [126, -103]], [4, 4]);
  shape([[110, -116], [116, -118], [118, -110], [110, -108]], { ink: lit, inkW: 3 });
  shape([[64, -84], [74, -92], [85, -88], [86, -78], [76, -72], [66, -74]], { ink: lit, inkW: 2.5 });
  P.line([[60, -84], [64, -68]], [6, 6], [2.4, 1.6, 0.4]);
  S.line([[1215, 464], [1221, 480], [1222, 540], [1210, 566]], [3, 3.6, 3, 2.4], [2.4, 1.3, 0.25]);
  cup(S, { x: 1208, y: 577, s: 0.23, t, bare: true });
}

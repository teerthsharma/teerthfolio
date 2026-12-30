// The river's own wave, as high as a mountain, and the one it came for. wave(P, { t, stone }): stone 0..1 turns it to rock.
import { cup } from "./stone-god-seal.js";
import { curve, mixc, rgb } from "../painter.js";
import { hash } from "./seal-head.js";

// every tone of a drawing cut in warm rock, its bright water lines turned to seams of gold; light added on top goes out
const INK = "#031018";
const petrified = (S, k) => {
  const P = Object.create(S), m = Math.min(1, k), c = (v) => {
    if (!v) return v;
    const [r, g, b] = rgb(v), l = 0.3 * r + 0.59 * g + 0.11 * b;
    return mixc(v, l < 0.1 ? "#1c1512" : l < 0.22 ? "#37291f" : l < 0.42 ? "#5c4730" : l < 0.7 ? "#94774e" : "#d2b27a", m);
  };
  P.fill = (q, o) => S.fill(q, o.add ? { ...o, a1: (o.a1 ?? 1) * (1 - m) } : { ...o, col: c(o.col), col2: c(o.col2), ...(m > 0.5 && o.ink && { ink: "#140c06" }) });
  P.line = (q, w, col, o) => (col === "#79e0d0" && m > 0.5 ? S.line(q, w, [2.1, 1.25, 0.26], { ...o, a1: 1 }) : S.line(q, w, c(col), o));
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
function water(S, { t = 0, stone = 0 } = {}) {
  const P = stone ? petrified(S, stone) : S, s = Math.sin(t * 1.4);
  const wall = [[-90, 800, 1], [-90, 330], [90, 176], [270, 36], [460, -38 + 5 * s], [690, -40], [900, 36], [1002, 112], [1040, 232], [1026, 330, 1], [964, 262], [884, 236], [832, 262], [790, 334], [788, 432], [834, 512], [916, 580], [1070, 640], [1370, 668], [1370, 800, 1]];
  P.fill(wall, { col: "#1f8f94", col2: "#06162e", grad: [720, 80, 380, 720], hard: 0.35, jag: 40, tex: 0.3, ink: INK, inkW: 6 });
  // the hollow under the curl
  P.fill([[1000, 290], [890, 236], [820, 260], [792, 336], [790, 432], [840, 516], [740, 480], [650, 420], [616, 330], [660, 246], [780, 196], [930, 206]], { clip: wall, col: "#020a14", a1: 0.96, soft: 22 });
  // light inside the water, then the lines the water climbs along
  P.fill([[150, 330], [420, 130], [720, 96], [900, 150], [700, 180], [520, 300], [360, 560]], { clip: wall, col: [0.1, 0.55, 0.45], add: 1, soft: 60, a1: 0.55 });
  for (let i = 0; i < 28; i++) {
    const u = i / 27, x = -60 + 760 * u + 40 * hash(i), y0 = 790 - 40 * hash(i + 1);
    const q = [[x, y0], [x + 40 + 60 * u, 560 - 100 * u], [x + 170 + 80 * u, 340 - 190 * u + 40 * hash(i + 2)], [x + 370 + 80 * u, 210 - 150 * u + 30 * hash(i + 3)]];
    P.line(q, [0, 4 + 11 * hash(i + 4) ** 2, 3, 0], i % 3 ? "#0a3a55" : "#79e0d0", { clip: wall, a1: i % 3 ? 0.85 : 0.7 });
  }
  for (let i = 0; i < 90; i++) { const x = hash(i + 7) * 700, y = 150 + 520 * hash(i + 8), r = 1.5 + 4 * hash(i + 9) ** 3; P.fill([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], { clip: wall, col: "#c8fff0", a1: 0.6, wob: 0 }); }
  // the crest: a band of foam along the top edge, clawing down over the hollow
  const lip = curve([[-90, 318], [40, 214], [270, 38], [460, -36 + 5 * s], [690, -38], [900, 38], [1000, 112], [1038, 232], [1024, 318]], false, 30);
  const band = [...lip.map(([x, y], i) => [x, y - 6 - 16 * hash(i + 40) * (i % 2)]), ...lip.slice().reverse().map(([x, y], i) => [x - 8 + 16 * hash(i), y + 18 + 44 * ((lip.length - i) / lip.length) * (0.4 + 1.3 * hash(i + 2))])];
  P.fill(band, { ...FOAM, grad: [500, 30, 640, 190], inkW: 3 });
  for (let i = 4; i < lip.length; i += 2) { const [x, y] = lip[i], r = 3 + 9 * hash(i + 60); P.fill(Array.from({ length: 8 }, (_, k) => [x + 20 * hash(i) + r * 1.6 * Math.cos(k * 0.785), y + 16 + 24 * hash(i + 61) + r * 0.7 * Math.sin(k * 0.785)]), { clip: band, col: "#3f9aa4", a1: 0.8, wob: 2 }); }
  // foam claws in threes, growing towards the falling lip
  const len = lip.reduce((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - lip[i - 1][0], p[1] - lip[i - 1][1]) : 0], []);
  [0.07, 0.175, 0.3, 0.47, 0.66, 0.84].forEach((u, n) => {
    const i = Math.max(1, len.findIndex((v) => v >= u * len[len.length - 1])), [x, y] = lip[i], [px, py] = lip[i - 1], dir = Math.atan2(y - py, x - px);
    for (let k = 2; k >= 0; k--) claw(P, [x - (20 + 20 * u) * k * Math.cos(dir), y - (20 + 20 * u) * k * Math.sin(dir) + 14 + 30 * u], dir + 0.22 + 0.26 * k + 0.07 * Math.sin(t * 4 + n + k), (56 + 140 * u) * (1 - 0.18 * k), (13 + 26 * u) * (1 - 0.14 * k), 1.35);
  });
  for (const [x, y, a, L, w] of [[1022, 262, 1.9, 176, 32], [1000, 300, 2.25, 120, 24], [968, 214, 2.0, 140, 28]]) claw(P, [x, y], a + 0.08 * Math.sin(t * 3 + x), L, w, 1.45);
  // two eyes set deep in the throat, water running in front of them, the fold of the wave for a brow
  for (const [x, y, d] of [[712, 356, -1], [832, 338, 1]]) {
    const eye = [[x - 40 * d, y + 2, 1], [x - 10 * d, y - 12], [x + 46 * d, y - 30, 1], [x + 30 * d, y + 8], [x - 4 * d, y + 20], [x - 24 * d, y + 16]];
    P.fill(Array.from({ length: 16 }, (_, k) => [x + 64 * Math.cos(k * 0.3927), y + 42 * Math.sin(k * 0.3927)]), { col: [0.02, 0.24, 0.28], add: 1, soft: 58, wob: 0 });
    P.fill(eye, { col: [0.02, 0.5, 0.52], col2: [2.2, 2.6, 2.6], grad: [x, y + 20, x, y - 8], hard: 0.2, soft: 1.5, wob: 0.3 });
    const brow = [[x - 58 * d, y - 2, 1], [x - 20 * d, y - 28], [x + 30 * d, y - 52], [x + 76 * d, y - 56, 1], [x + 46 * d, y - 34], [x + 4 * d, y - 17], [x - 30 * d, y - 8]];
    P.fill(brow, { col: "#0c3a52", col2: "#020b16", grad: [x, y - 50, x, y - 8], hard: 0.6, ink: "#010810", inkW: 3 });
    P.line([[x - 56 * d, y - 5], [x - 20 * d, y - 30], [x + 30 * d, y - 53], [x + 74 * d, y - 57]], [0, 4, 4, 0], "#4fc0b8", { a1: 0.9 });
    for (const [k, w] of [[-4, 2.6], [20, 1.8]]) P.line([[x + k - 52, y + 56], [x + k - 14, y + 4], [x + k + 36, y - 40]], [0, w, 0], "#3fa8a4", { a1: 0.7 });
  }
  // spray thrown off the lip
  for (let i = 0; i < 170; i++) { const u = hash(i + 100), v = hash(i + 200), x = 360 + 900 * u + 30 * Math.sin(t + i), y = 10 + 430 * v * v * (0.3 + u) - 24 * u, r = 1.6 + 8 * hash(i + 300) ** 4; if (y < 60 + 90 * u || x > 900) P.fill(Array.from({ length: 7 }, (_, k) => [x + r * Math.cos(k * 0.9), y + r * Math.sin(k * 0.9)]), { col: "#eefaf8", ink: "#3a7488", inkW: 1.4, wob: 0 }); }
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
  P.line([[-176, -62], [110, -62]], [6, 6], dark); shape([[-172, -68, 1], [-188, -74], [-214, -62, 1], [-188, -50], [-172, -56, 1]]); P.line([[-168, -70], [-168, -54]], [5, 5], lit);
  // hind flippers, a heavy seal body in a long coat that spreads on the rock, a round head with no ears
  shape([[-118, 6, 1], [-146, 0], [-168, -10, 1], [-156, 6], [-170, 18, 1], [-142, 20], [-116, 16, 1]]);
  shape([[-140, 16, 1], [-104, -2], [-78, -28], [-62, -74], [-36, -112], [2, -122], [34, -108], [54, -72], [62, -34], [86, -10], [126, 8, 1], [66, 6], [16, 2], [-52, 6], [-96, 18]]);
  P.line([[-130, 14], [-92, 9], [-50, 0], [16, -5], [68, 0], [114, 6]], [0, 4, 4, 4, 3, 0], lit);
  shape([[-34, -128], [-32, -166], [-8, -188], [24, -186], [40, -170], [50, -162], [66, -160], [76, -148], [74, -132], [64, -122], [48, -120], [36, -110], [20, -100], [-18, -102]]);
  P.fill([[66, -162], [78, -158], [76, -149], [68, -150]], { col: "#000000" });
  P.line([[14, -158], [28, -156], [39, -162]], [0, 3, 0], [2.4, 1.6, 0.4]);
  P.line([[50, -134], [62, -133], [73, -135]], [0, 2.2, 0], lit);
  for (const [y, k] of [[-142, -12], [-136, 1], [-130, 13]]) P.line([[62, y], [84, y + k * 0.3], [100, y + k]], [0, 1.4, 0], lit);
  // long hair from the crown, tied low behind the neck, its end a coal
  shape([[26, -189], [-2, -198], [-30, -188], [-48, -160], [-50, -132], [-44, -112, 1], [-28, -110, 1], [-26, -140], [-12, -168]]);
  P.line([[22, -186], [-6, -172], [-22, -144], [-26, -112]], [0, 2.6, 2.6, 0], lit);
  for (const q of [[[14, -193], [-14, -180], [-36, -154], [-38, -118]], [[-22, -188], [-46, -176], [-60, -150], [-64, -126]]]) P.line(q, [0, 3, 2.4, 0], lit);
  shape([[-20, -192], [-46, -178], [-60, -152], [-64, -124, 1], [-52, -140], [-44, -156]]);
  const tl = [[-37, -110], [-58, -90], [-82, -66], [-108, -52 + blow * 0.5], [-142, -52 + blow]];
  P.line(tl, [16, 25, 24, 16, 0], lit); P.line(tl, [13, 21, 20, 12, 0], dark); P.line(tl.slice(2), [0, 13, 0], [2.2, 1.05, 0.14]);
  P.line([[-48, -114], [-27, -104]], [7, 7], lit);
  // the high collar, both points up beside the jaw
  shape([[-38, -92], [-34, -132, 1], [-10, -108], [14, -96], [36, -106], [58, -132, 1], [52, -92], [18, -74]]);
  P.line([[-33, -126], [-8, -105], [14, -93], [38, -104], [56, -126]], [3, 3, 3, 3, 3], lit);
  // the flipper through the handle of a teapot, tea running from the spout
  P.line([[22, -76], [44, -74], [62, -90]], [22, 16, 11], dark); P.line([[26, -86], [44, -84], [58, -96]], [0, 3, 0], lit);
  const pot = (q, w) => { P.line(q, w.map((v) => v + 5), lit); P.line(q, w, dark); };
  pot([[74, -116], [60, -118], [54, -104], [62, -92], [76, -94]], [6, 6, 6, 6, 6]);
  pot([[104, -100], [122, -100], [132, -114], [142, -118]], [13, 9, 6, 4.5]);
  shape([[72, -112], [80, -124], [96, -127], [110, -118], [114, -102], [108, -88], [92, -84], [78, -90], [70, -100]], { ink: lit, inkW: 3 });
  pot([[80, -122], [106, -120]], [4, 4]);
  P.fill([[90, -138], [96, -134], [96, -128], [89, -126], [85, -131]], { col: dark, ink: lit, inkW: 3 });
  P.line([[80, -108], [86, -116], [96, -118]], [0, 3, 0], lit);
  S.line([[1215, 464], [1221, 480], [1222, 540], [1210, 566]], [3, 3.6, 3, 2.4], [2.4, 1.3, 0.25]);
  cup(S, { x: 1208, y: 577, s: 0.23, t, bare: true });
}

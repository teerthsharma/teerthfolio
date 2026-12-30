// Penguin Vader, our own cut of the dark lord: a door-tall penguin under a black egg of a helmet whose brim flares to the
// shoulders, two round lenses full of stars, a slatted grille over the beak, a cape to the floor and a straight red blade.
import { mix, scale } from "../painter.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { flip, hash } from "./seal-head.js";

const sides = [(p) => p, flip];
const RED = [2.2, 0.12, 0.08], EDGE = "#ff3a2e";
const rim = (P, q, w, o = {}) => P.line(q, w, EDGE, { a1: 0.95, ...o });

// lit mist behind him, so that black cloth and dome stand out of a black hall
function halo(P, t, k = 1) {
  for (let i = 0; i < 12; i++) { const x = 640 + (i - 5.5) * 82 + 14 * Math.sin(t + i), y = 560 - 190 * Math.sin((i / 11) * Math.PI) + 90 * hash(i + 3); P.fill(oval(x, y, 120, 100), { col: [0.34, 0.09, 0.13], add: 1, a1: 0.55 * k, soft: 90, wob: 20 }); }
}
// blow 0..1: a gust has flung the lower half of the cloak wide
function cape(P, t, blow = 0) {
  if (blow) return P.with((x, y) => { const k = blow * Math.max(0, Math.min(1, (y - 320) / 330)); return [640 + (x - 640) * (1 + 0.24 * k), y - 34 * k * Math.abs(x - 640) / 430]; }, () => cape(P, t));
  const sw = 10 * Math.sin(t * 1.5);
  const q = [[640, 300], [520, 318], [446, 356], [392, 450], [330, 560], [262, 660], [214 + sw, 726, 1], [330, 704], [420, 736, 1], [520, 706], [640, 734], [760, 706], [860, 736, 1], [950, 704], [1070 - sw, 726, 1], [1018, 660], [950, 560], [890, 450], [834, 356], [760, 318]];
  P.fill(q, { col: "#15121c", col2: "#04030a", grad: [820, 420, 520, 660], hard: 0.4, jag: 10, tex: 0.3, ink: INK, inkW: 6 });
  for (const m of sides) for (const l of [[[500, 380], [440, 520], [372, 700]], [[548, 420], [520, 560], [500, 706]], [[452, 420], [380, 540], [300, 680]]]) P.line(m(l), [0, 16, 12], "#000000", { clip: q, a1: 0.9 });
  for (const [l, w] of [[[[838, 362], [892, 452], [952, 562], [1020, 662], [1066, 720]], 14], [[[782, 430], [816, 560], [858, 724]], 8], [[[742, 520], [756, 620], [760, 700]], 5], [[[848, 440], [918, 560], [990, 690]], 6]]) rim(P, l, [0, w, w * 0.8, 0], { clip: q });
  for (const m of sides) rim(P, m([[546, 312], [446, 356], [392, 450], [330, 560], [262, 660], [222, 720]]), [3, 7, 8, 8, 7, 5]);
}

function feet(P) {
  for (const [m, lift] of [[sides[0], 12], [sides[1], 0]]) {
    const q = m([[600, 676], [560, 684], [506, 698], [488, 716], [520, 712], [536, 724], [560, 710], [584, 724], [600, 706], [622, 696]].map(([x, y]) => [x, y - lift]));
    P.fill(q, { col: "#b4561c", col2: "#2a0d08", grad: [600, 670, 520, 724], hard: 0.5, jag: 6, ink: INK, inkW: 5, rim: EDGE, rimW: 8, rimDir: [0.6, -0.8] });
  }
}

// dark: how many of the three lamps have gone out
function chest(P, t, dark = 0) {
  P.fill([[576, 330], [640, 340], [704, 330], [722, 450], [700, 600], [640, 660], [580, 600], [558, 450]], { col: "#211e2c", col2: "#08070f", grad: [690, 370, 590, 640], hard: 0.45, jag: 10, tex: 0.25, ink: INK, inkW: 4 });
  P.fill([[622, 340], [640, 346], [658, 340], [650, 392], [640, 414, 1], [630, 392]], { col: "#c9c6d8", col2: "#57526c", grad: [640, 344, 640, 414], hard: 0.5, ink: INK, inkW: 3 });
  for (const m of sides) P.line(m([[574, 340], [548, 440], [556, 560], [600, 660]]), [0, 22, 20, 0], INK);
  const plate = [[554, 418, 1], [726, 418, 1], [742, 440], [730, 526, 1], [702, 542, 1], [578, 542, 1], [550, 526, 1], [538, 440]];
  P.fill(plate, { col: "#2c2a36", col2: "#08070e", grad: [730, 420, 560, 540], hard: 0.6, tex: 0.3, ink: INK, inkW: 6, rim: EDGE, rimW: 8, rimDir: [0.9, -0.4] });
  [["#ff4a3a", [2.6, 0.3, 0.2]], ["#e8f4ff", [2, 2.2, 2.6]], ["#ffb13a", [2.6, 1.4, 0.2]]].forEach(([c, hot], i) => {
    const x = 594 + 46 * i, on = i < dark ? 0.04 : 0.75 + 0.25 * Math.sin(t * 4 + i * 2);
    P.fill(oval(x, 468, 16, 16, 14), { col: "#05040a", ink: "#4a4656", inkW: 3 });
    P.fill(oval(x, 468, 9, 9, 12), { col: hot.map((v) => v * on), wob: 0 });
    P.fill(oval(x, 468, 26, 26, 14), { col: c, add: 1, a1: 0.25 * on, soft: 16, wob: 0 });
  });
  for (let k = 0; k < 2; k++) P.line([[580, 503 + 15 * k], [700, 503 + 15 * k]], [6, 6], "#05040a");
}

function helmet(P, lit = 0) {
  const shell = [[640, 22], [562, 36], [500, 92], [470, 178], [462, 250], [438, 306], [396, 348], [346, 378, 1], [420, 384], [508, 362], [562, 334], [640, 322], [718, 334], [772, 362], [860, 384], [934, 378, 1], [884, 348], [842, 306], [818, 250], [810, 178], [780, 92], [718, 36]];
  P.fill(shell, { col: "#1c1826", col2: "#030209", grad: [760, 60, 560, 320], hard: 0.45, tex: 0.15, ink: INK, inkW: 7, wob: 0.3 });
  const on = { clip: shell, wob: 0.2 };
  P.fill([[694, 52], [742, 68], [772, 108], [788, 160], [766, 150], [746, 110], [712, 78], [680, 62]], { ...on, col: [2.4, 0.9, 0.8] });
  P.fill(oval(788, 184, 7, 11, 10), { ...on, col: [2.2, 0.8, 0.7] });
  rim(P, [[722, 40], [780, 94], [808, 180], [816, 250], [840, 308], [884, 350], [928, 376]], [0, 13, 15, 12, 10, 8, 0]);
  rim(P, [[560, 40], [502, 94], [474, 178], [466, 250], [442, 306], [402, 346], [356, 374]], [0, 3, 4, 4, 3, 3, 0].map((w) => w * (1 + 3 * lit)), { a1: 0.6 + 0.4 * lit });
  if (lit) rim(P, [[360, 378], [430, 377], [508, 358], [556, 338]], [0, 12, 12, 8]);
  rim(P, [[774, 354], [850, 374], [920, 374]], [0, 5, 0]);
  P.line([[470, 250], [520, 296], [640, 306], [760, 296], [810, 250]], [0, 5, 5, 5, 0], "#000000", on);
  P.line([[640, 28], [640, 90], [640, 146]], [0, 5, 3], "#4a3a52", on);
}

// out 0..1: how many of the stars in the glass have gone dark
function lenses(P, out = 0) {
  P.line([[490, 144], [560, 128], [640, 172], [720, 128], [790, 144]], [4, 20, 26, 20, 4], INK);
  rim(P, [[646, 162], [720, 118], [788, 136]], [0, 5, 0]);
  for (const s of [-1, 1]) {
    const x = 640 + s * 80, y = 200;
    P.fill(oval(x, y, 58, 56, 30), { col: "#4a4252", col2: "#0a0810", grad: [x + 40, y - 40, x - 30, y + 40], hard: 0.6, ink: INK, inkW: 6, wob: 0.3 });
    const glass = oval(x, y, 44, 42, 30), on = { clip: glass, wob: 0 };
    P.fill(glass, { col: "#0b0d22", col2: "#010106", grad: [x, y - 34, x, y + 30], hard: 0.3, ink: INK, inkW: 4, wob: 0 });
    P.line([[x - 30, y + 14], [x - 26, y - 14], [x - 4, y - 30], [x + 22, y - 24]], [0, 3, 3, 0], "#6f7fb8", on);
    P.line([[x - 8, y - 32], [x - 14, y], [x - 8, y + 30]], [2, 2], "#4a568a", on);
    for (let i = 0; i < 26; i++) { if (hash(i + s * 7 + 301) < out) continue; const a = hash(i + s * 40 + 80) * 6.2832, r = 38 * Math.sqrt(hash(i + s + 9)), d = 0.6 + 2.2 * hash(i + 17) ** 3; P.fill(oval(x + r * Math.cos(a), y + r * Math.sin(a), d, d, 6), { ...on, col: [2, 2.1, 2.6] }); }
    if (out < (s < 0 ? 0.55 : 0.95)) P.fill([[x + 14, y - 8], [x + 17, y - 19], [x + 20, y - 8], [x + 30, y - 5], [x + 20, y - 2], [x + 17, y + 9], [x + 14, y - 2], [x + 4, y - 5]].map(([a, b]) => [a - 36, b - 4, 1]), { ...on, col: [2.6, 2.7, 3] });
    P.line([[x + 10, y + 34], [x + 34, y + 18], [x + 40, y - 6]], [0, 7, 0], RED, on);
    rim(P, [[x - 6, y - 55], [x + 36, y - 42], [x + 57, y - 4], [x + 48, y + 32]], [0, 5, 6, 0], { a1: s > 0 ? 0.95 : 0.55 });
    P.fill([[x - s * 62, y - 16, 1], [x - s * 62, y - 66], [x + s * 62, y - 66], [x + s * 62, y - 48, 1]], { col: "#07060d", ink: INK, inkW: 3 });
    P.line([[x - s * 60, y - 17], [x + s * 58, y - 48]], [2, 5], s > 0 ? "#ff5a48" : "#8a2a2a");
  }
}

function grille(P) {
  P.fill([[612, 318], [640, 330], [668, 318], [654, 362], [640, 396, 1], [626, 362]], { col: "#a4480f", col2: "#3a0d06", grad: [662, 328, 624, 372], hard: 0.55, ink: INK, inkW: 6, rim: "#e0701c", rimW: 4, rimDir: [-0.8, 0.3] });
  P.line([[622, 358], [631, 350], [640, 348], [649, 350], [658, 358]], [2, 4, 4.4, 4, 2], "#140400");
  P.fill([[598, 312], [682, 312], [672, 344], [640, 352], [608, 344]], { col: "#040206", a1: 0.7, soft: 8 });
  const q = [[640, 224], [676, 240], [708, 300], [706, 318, 1], [640, 336], [574, 318, 1], [572, 300], [604, 240]];
  P.fill(q, { col: "#5a5466", col2: "#0d0b14", grad: [700, 240, 590, 330], hard: 0.6, tex: 0.3, ink: INK, inkW: 6 });
  for (let i = 0; i < 5; i++) {
    const y = 250 + 16 * i, w = 24 + 8.5 * i;
    P.line([[640 - w, y + 9], [640, y], [640 + w, y + 9]], [5, 9, 5], "#020207");
    rim(P, [[642, y + 7], [640 + w * 0.6, y + 11.5], [640 + w, y + 15]], [1, 3.4, 0]);
  }
  P.line([[640, 226], [640, 334]], [4, 7], "#2a2634");
}

export const pulse = (t) => Math.max(0, Math.sin(t * 4.2)) ** 0.7;
function breath(P, t, k = 1) {
  const p = k * (0.25 + 0.75 * pulse(t));
  for (const s of [-1, 1]) {
    const x = 640 + s * 176, y = 292;
    P.fill(oval(x, y, 24, 30, 16), { col: "#35303e", col2: "#0a0810", grad: [x + 16, y - 24, x - 16, y + 24], hard: 0.6, ink: INK, inkW: 5, rim: EDGE, rimW: 6, rimDir: [0.8, -0.5] });
    for (let j = -1; j < 2; j++) P.line([[x - 15, y + 11 * j], [x + 15, y + 11 * j]], [5, 5], "#020206");
    for (let i = 0; i < 16; i++) {
      const u = (hash(i + s * 9 + 20) + t * 0.9) % 1;
      P.fill(oval(x + s * (24 + 300 * u * p), y + 6 + 190 * u * u + 50 * (hash(i) - 0.5) * u, 12 + 84 * u, 6 + 42 * u, 16), { col: "#d4ecff", a1: 0.7 * p * (1 - u), soft: 8 + 34 * u, wob: 34 });
    }
  }
}
function fog(P, t) {
  for (let i = 0; i < 46; i++) {
    const x = ((hash(i + 5) * 1400 + t * 22 * (i % 2 ? 1 : -1)) % 1400 + 1400) % 1400 - 60, y = 704 + 80 * hash(i + 77), red = Math.max(0, 1 - Math.abs(x - 930) / 420);
    P.fill(oval(x, y, 90 + 90 * hash(i), 34 + 34 * hash(i + 2), 16), { col: [0.55 + 0.35 * red, 0.56 - 0.2 * red, 0.68 - 0.3 * red], a1: 0.08 + 0.14 * Math.min(1, Math.abs(x - 640) / 300), soft: 46, wob: 34 });
  }
}

// w narrows the halo of a blade that is failing
// sink 0..1: the light drains, the white core going to a dull red
const glow = (P, a, b, k, w = 1, sink = 0) => {
  const c = (v) => scale(v, 1 - 0.6 * sink);
  P.line([a, b], [150 * w * w, 150 * w * w], [0.55, 0.02, 0.01], { add: 1, soft: 76, a1: 0.55 * k * (1 - 0.6 * sink), wob: 0 });
  P.line([a, b], [46 * w, 40 * w], c(RED), { add: 0.5, soft: 9 * w, wob: 0 });
  P.line([a, b], [28, 24], c([2.8, 0.2, 0.12]), { a1: Math.min(1, 0.35 + 0.65 * w), wob: 0 });
  P.line([a, b], [11 * w, 9 * w], [mix(3.2, 0.5, sink), mix(2.4, 0.05, sink), mix(2.2, 0.04, sink)], { wob: 0 });
};
// open 0..1: how far the blade has grown; cut: seconds since it was cut through
function sabre(P, t, open = 1, cut = -1, dim = 1, sink = 0) {
  const a = [916, 452], k = 1 + 0.07 * Math.sin(t * 19), at = (u) => [916 + 79 * u, 452 - 407 * u];
  if (open > 0 && cut < 0) glow(P, a, at(open), k * dim, dim, sink);
  if (cut >= 0) {
    const d = Math.min(1.2, cut), dx = 46 * d, dy = 14 * d + 420 * d * d, turn = 2.4 * d * d, m = at(0.73), c = Math.cos(turn), n = Math.sin(turn);
    const move = ([x, y]) => [m[0] + (x - m[0]) * c - (y - m[1]) * n + dx, m[1] + (x - m[0]) * n + (y - m[1]) * c + dy];
    glow(P, a, at(0.44), k * 0.8); glow(P, move(at(0.52)), move(at(1)), k * Math.max(0.3, 1 - d));
    for (const u of [0.44, 0.52]) P.fill(oval(...(u < 0.5 ? at(u) : move(at(u))), 13, 13, 8), { col: [3, 1.8, 0.8], soft: 6, wob: 0 });
  }
  const grip = [[896, 556], a];
  P.line(grip, [38, 38], INK); P.line(grip, [28, 28], "#24212e");
  for (const u of [0.55, 0.72, 0.9]) P.line([[896 + 20 * u - 17, 556 - 104 * u - 3], [896 + 20 * u + 17, 556 - 104 * u + 4]], [5, 5], "#6a6478");
  P.line([[892, 446], [940, 456]], [15, 15], INK); P.line([[896, 447], [936, 455]], [7, 7], "#8a8496");
  // the flipper closed round the grip
  const paw = [[800, 372], [846, 420], [884, 476], [920, 484], [938, 510], [926, 540], [890, 548], [846, 528], [808, 470]];
  P.fill(paw, { col: "#201c2a", col2: "#05040b", grad: [900, 470, 820, 520], hard: 0.55, tex: 0.3, ink: INK, inkW: 6, rim: EDGE, rimW: 14, rimDir: [0.6, -0.8] });
  for (const y of [500, 519]) P.line([[884, y - 4], [910, y], [932, y + 2]], [0, 4, 0], "#000000");
}

// the small penguin under the face plate, astonished
function chick(P) {
  const hole = [[640, 112], [552, 148], [526, 240], [556, 330], [640, 368], [724, 330], [754, 240], [728, 148]], on = { clip: hole, wob: 0.2 };
  P.fill(hole, { col: "#141222", col2: "#05040a", grad: [640, 140, 640, 360], hard: 0.4, ink: INK, inkW: 7 });
  P.fill([[640, 190], [606, 168], [566, 188], [556, 250], [580, 318], [640, 348], [700, 318], [724, 250], [714, 188], [674, 168]], { ...on, col: "#f4f2fb", col2: "#9a98c0", grad: [610, 200, 700, 340], hard: 0.55, ink: INK, inkW: 4 });
  for (const s of [-1, 1]) {
    const x = 640 + s * 46, y = 228;
    P.fill(oval(x, y, 33, 36), { ...on, col: "#ffffff", ink: INK, inkW: 5 });
    P.fill(oval(x - s * 4, y + 2, 9, 10, 12), { ...on, col: "#0c0a18" });
    P.fill(oval(x - s * 4 - 3, y - 2, 3, 3, 8), { ...on, col: [2, 2, 2] });
  }
  P.fill([[640, 262, 1], [668, 278, 1], [640, 290], [612, 278, 1]], { ...on, col: "#ffa02c", ink: INK, inkW: 4 });
  P.fill(oval(640, 308, 17, 16), { ...on, col: "#4a0c10", ink: INK, inkW: 4 });
  P.fill([[622, 312, 1], [640, 340, 1], [658, 312, 1], [640, 322]], { ...on, col: "#e0701c", ink: INK, inkW: 4 });
  P.fill([[742, 164, 1], [758, 196], [746, 212], [730, 198]], { col: "#bfe4ff", col2: "#5a8ac8", grad: [736, 180, 756, 210], hard: 0.6, ink: INK, inkW: 4 });
}
// a raised wing, k 0..1 from hanging to flung up over his head
function wing(P, k) {
  const a = 2.35 * k, c = 1.3 * Math.cos(a), n = 1.3 * Math.sin(a), at = ([x, y]) => [500 + x * c - y * n, 380 + x * n + y * c];
  const q = [[20, -20], [-34, 10], [-70, 120], [-62, 260], [-30, 360, 1], [2, 250], [44, 130], [54, 30]].map(([x, y, h]) => [...at([x, y]), h]);
  P.fill(q, { col: "#1a1626", col2: "#04030a", grad: [...at([-60, 100]), ...at([40, 160])], hard: 0.5, ink: INK, inkW: 7, rim: EDGE, rimW: 18, rimDir: [-0.7, -0.7] });
}
// seen from below: the crown draws in and the floor end spreads
const below = (x, y) => { const k = 0.8 + 0.34 * Math.max(0, Math.min(1, y / 720)); return [640 + (x - 640) * k, y < 360 ? y + 12 * (1 - y / 360) : y]; };
// o: t; saber 0..1 (false: none), dim 1..0 its glow; cut seconds; blow, out: taking a hit; helm: a bend for the head; drop, lamps: beaten; feet; fog (false: none); halo, breath 0..1; wing 0..1; plate 0..1 slid open
export function vader(P, o = {}) {
  const t = o.t ?? 0;
  halo(P, t, o.halo ?? 1);
  P.with(below, () => {
    cape(P, t, o.blow);
    if (o.feet) feet(P);
    chest(P, t, o.lamps);
    const helm = o.helm ?? ((x, y) => [x, y]);
    P.with(helm, () => helmet(P, o.lit));
    const k = o.plate ?? 0;
    if (k > 0) chick(P);
    P.with(helm, () => P.with((x, y) => [x, y - 335 * k], () => {
      if (k > 0) P.fill([[500, 130], [640, 100], [780, 130], [766, 260], [722, 350], [640, 432], [558, 350], [514, 260]], { col: "#1c1826", col2: "#06040c", grad: [720, 140, 580, 360], hard: 0.5, ink: INK, inkW: 7, rim: EDGE, rimW: 10, rimDir: [0.8, -0.5] });
      lenses(P, o.out);
      grille(P);
    }));
    breath(P, t, o.breath ?? 1);
    if (o.wing) wing(P, o.wing);
  });
  // drop 0..1: the sword arm sinks, the hilt going down and the blade tipping outward
  const s = o.drop ?? 0, c = Math.cos(0.61 * s), n = Math.sin(0.61 * s);
  if (o.saber !== false) P.with((x, y) => [916 + (x - 916) * c - (y - 452) * n, 452 + (x - 916) * n + (y - 452) * c + 97 * s], () => sabre(P, t, o.saber ?? 1, o.cut ?? -1, o.dim, s));
  if (o.fog !== false) fog(P, t);
}

// from behind: the plain glossy dome with its ridge and flared brim, the cloak to the floor in folds. No lenses, grille or lamps.
// nod and slump: how far head and shoulders have sunk; settle 0..1: the cloth pooling; swing: the hem to one side; red: its red light
// flare 0..1: the red edge on his right catches a light, twice as wide and warm white at its core
export function vaderBack(P, { t = 0, nod = 0, slump = 0, settle = 0, swing = 0, red = 1, flare = 0 } = {}) {
  const edge = (q, w, o) => {
    if (!flare) return rim(P, q, w, o);
    const free = { ...o, clip: undefined };
    rim(P, q, w.map((v) => v * (1 + 1.6 * flare)), free); P.line(q, w.map((v) => v * 1.1 * flare), [3, 2.4, 1.8], { ...free, a1: Math.min(1, 1.3 * flare) });
  };
  const sag = ([x, y, c]) => [640 + (x - 640) * (1 + 0.09 * settle * Math.max(0, Math.min(1, (y - 450) / 280))) + swing * Math.max(0, Math.min(1, (y - 420) / 310)) ** 2, y + slump * Math.max(0, Math.min(1, (560 - y) / 220)), c];
  const sway = 7 * Math.sin(t * 1.7);
  const q = [[640, 306], [540, 320], [462, 356], [420, 440], [372, 570], [300, 682], [228 - sway, 730, 1], [330, 716], [420, 740, 1], [530, 718], [640, 738, 1], [752, 718], [862, 740, 1], [950, 716], [1054 + sway, 730, 1], [980, 682], [908, 570], [860, 440], [818, 356], [740, 320]].map(sag);
  P.fill(q, { col: "#1b1724", col2: "#05040b", grad: [820, 380, 520, 660], hard: 0.4, jag: 9, tex: 0.3, ink: INK, inkW: 7 });
  // five folds, a dark crease and a lit lip beside each
  [[[520, 372], [466, 540], [386, 720]], [[584, 400], [556, 560], [520, 724]], [[650, 414], [652, 570], [646, 728]], [[712, 396], [748, 560], [772, 722]], [[768, 368], [846, 530], [912, 722]]].forEach((l, i) => {
    const f = l.map(sag);
    P.line(f, [0, 20, 30], "#000000", { clip: q }); P.line(f.map(([x, y]) => [x + 19, y]), [0, 7, 10], "#3c3658", { clip: q });
    if (i > 2) P.line(f.map(([x, y]) => [x + 19, y]), [0, 7, 10], "#a8242e", { clip: q, a1: red });
  });
  edge([[742, 320], [820, 358], [860, 442], [908, 570], [980, 680], [1048, 726]].map(sag), [3, 11, 14, 14, 12, 6], { clip: q, a1: 0.95 * red });
  P.line([[538, 322], [464, 358], [422, 442], [374, 570], [304, 680], [238, 726]].map(sag), [2, 8, 8, 7, 5, 3], "#6f86c8", { clip: q });
  const down = ([x, y, c]) => [x, y + nod, c];
  const shell = [[640, 22], [562, 36], [500, 92], [470, 178], [462, 250], [438, 306], [398, 350], [344, 380, 1], [430, 398], [534, 412], [640, 418], [746, 412], [850, 398], [936, 380, 1], [882, 350], [842, 306], [818, 250], [810, 178], [780, 92], [718, 36]].map(down);
  P.fill(shell, { col: "#2c2740", col2: "#05040b", grad: [720, 60 + nod, 540, 330 + nod], hard: 0.35, tex: 0.12, ink: INK, inkW: 8, wob: 0.3 });
  const on = { clip: shell, wob: 0.2 };
  // the centre ridge
  P.line([[640, 24], [640, 190], [640, 372]].map(down), [6, 18, 12], "#05040a", on);
  P.line([[630, 30], [628, 190], [627, 366]].map(down), [0, 8, 0], "#8d86b4", on);
  // gloss: one hard crescent and its dot, and the lip of the brim
  P.line([[522, 190], [528, 128], [556, 80], [596, 54]].map(down), [0, 22, 17, 0], [1.3, 1.45, 1.9], on);
  P.line([[516, 236], [515, 220]].map(down), [14, 14], [1.3, 1.45, 1.9], on);
  P.line([[372, 376], [470, 366], [640, 376], [810, 366], [908, 376]].map(down), [0, 9, 9, 9, 0], "#000000", on);
  P.line([[380, 384], [500, 392], [640, 398], [780, 392], [900, 384]].map(down), [0, 5, 6, 5, 0], "#5a5484", on);
  edge([[718, 38], [780, 94], [810, 180], [818, 250], [842, 308], [882, 352], [932, 378]].map(down), [0, 14, 17, 14, 12, 10, 3], { clip: shell, a1: 0.95 * red });
  P.line([[560, 40], [502, 94], [474, 180], [466, 250], [442, 306], [402, 348], [352, 378]].map(down), [0, 7, 8, 8, 7, 6, 2], "#7d96d8", { clip: shell });
}

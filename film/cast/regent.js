// The Tidelight Regent: an original sea-sovereign worn by the seal, built for the caustic dock. A broken lens halo, a white mane
// running like surf, a prism on the brow, gold seams of light in the fur. White, gold and coral on black.
import { mix } from "../painter.js";
import { SKULL, hash, sealHead, turn } from "./seal-head.js";
import { CORAL, GLOW, GOLD, INK, MANE, RIM, WHITE, arc, glint, glow, ribbon, ring } from "./regent-parts.js";
import { BODY_SILHOUETTE, LEGS_SILHOUETTE, THRONE_SILHOUETTE, body, collar, collarBack, legs, throne } from "./regent-body.js";
import { hands } from "./regent-hands.js";

export { turn };
export { DRAW_TIP, LINE, TIP } from "./regent-hands.js";
export { THRONE_SILHOUETTE, coral } from "./regent-body.js";
export { beam, glint, CORAL, GOLD, MANE, GLOW, WHITE, INK } from "./regent-parts.js";

const PAL = { fur: "#8b8288", dark: "#5d4d59", light: "#bcb2b2", pale: "#eee3da", ink: INK, eye: "#ff2f56", eyeDark: "#4a0318", eyeHot: [2.3, 0.85, 0.7], nose: "#241a24" };
const FACE = {
  calm: { open: 0.64, grin: 0, brow: 1, glow: 0.9, look: [0, 2] },
  power: { open: 0.96, grin: 0, brow: -6, glow: 1.6, look: [0, 0] },
  shout: { open: 1, grin: 0, brow: -9, glow: 1.9, look: [0, 0], mouth: 1 },
};

// ---- the halo: a great lens, cracked, with the caustic net moving on the glass
const HX = 640, HY = 196, R0 = 252, R1 = 300, A0 = -0.66, A1 = 4.86; // broken open at the upper right
const BAND = [...arc(HX, HY, R1, R1, A0, A1, 40).map((p, i) => (i === 0 || i === 40 ? [...p, 1] : p)), ...arc(HX, HY, R0, R0, A1, A0, 40).map((p, i) => (i === 0 || i === 40 ? [...p, 1] : p))];
const at2 = (r, a) => [HX + r * Math.cos(a), HY + r * Math.sin(a)];
export function halo(P, o = {}) {
  const { t = 0, glow: g = 1 } = o, disc = ring(HX, HY, R0 - 6, R0 - 6, 40);
  glow(P, HX, HY, 380, 0.09 * g);
  P.fill(ring(HX, HY, R0 + 4, R0 + 4, 40), { col: "#4a1426", col2: "#0c0308", grad: [500, 0, 760, 380], a1: 0.9, wob: 0 });
  for (let i = 0; i < 10; i++) {
    const y = HY - R0 + 30 + i * 52, pts = Array.from({ length: 10 }, (_, k) => [HX - R0 + k * 58, y + 34 * Math.sin(k * 1.9 + i * 2.3 + t * 1.7) + 14 * Math.sin(k * 4.1 - t * 2.6 + i)]);
    P.line(pts, [1, 7, 2, 9, 1], i % 2 ? GOLD.lit : CORAL.base, { clip: disc, a1: 0.75, add: 0.5 });
  }
  for (let i = 0; i < 15; i++) { // blades of light thrown out of the rim, long and short
    const a = -1.5708 + (i - 7) * 0.4, L = R1 + (i % 2 ? 52 : 118) + 34 * hash(i + 3), w = i % 2 ? 0.05 : 0.07;
    if (a > -1.0 && a < -0.55) continue;
    P.fill([[...at2(R1 - 6, a - w), 1], [...at2(L, a), 1], [...at2(R1 - 6, a + w), 1]], { col: GOLD.lit, col2: GOLD.base, grad: [...at2(R1, a - w), ...at2(R1, a + w)], hard: 0.98, ink: INK, inkW: 5 });
  }
  P.fill(BAND, { col: GOLD.base, col2: GOLD.dark, grad: [500, 0, 760, 400], hard: 0.9, jag: 30, ink: INK, inkW: 7, inkV: 0.5, tex: 0.35, rim: GOLD.lit, rimW: 13, rimDir: [-0.6, -0.8] });
  P.line(arc(HX, HY, R0 + 11, R0 + 11, A0 + 0.04, A1 - 0.04), [2, 8, 5, 8, 2], WHITE, { wob: 0 });
  P.line(arc(HX, HY, R1 - 15, R1 - 15, A0 + 0.1, A1 - 0.1), [0, 5, 5, 0], INK);
  for (let i = 0; i < 16; i++) { const a = A0 + 0.2 + i * 0.34; P.line([at2(R1 - 14, a), at2(R1 - 2, a + 0.03)], [6, 2], INK); P.fill(ring(...at2((R0 + R1) / 2 + 2, a + 0.16), 6), { col: CORAL.base, ink: INK, inkW: 2.5 }); }
  for (const s of [[[A0, R0], [A0 + 0.05, R0 + 24], [A0 + 0.02, R0 + 30], [A0 + 0.11, R1]], [[2.5, R1], [2.47, R0 + 22], [2.53, R0 + 14], [2.5, R0]]]) P.line(s.map(([a, r]) => at2(r, a)), [3, 7, 4, 2], INK);
  for (const [a, r, s] of [[-0.86, 300, 34], [-0.7, 352, 17], [-0.98, 344, 11], [-0.55, 300, 9]]) { // the pieces that broke off
    const [px, py] = at2(r, a), x = px + 5 * Math.sin(t * 1.3 + s), y = py + 6 * Math.cos(t + s);
    P.fill([[x - s, y - s * 0.3, 1], [x + s * 0.2, y - s, 1], [x + s, y + s * 0.5, 1], [x - s * 0.3, y + s * 0.7, 1]], { col: GOLD.lit, col2: GOLD.dark, grad: [x - s * 0.3, y - s * 0.3, x + s * 0.3, y + s * 0.3], hard: 0.98, ink: INK, inkW: 4, step: 40 });
  }
}

// ---- the mane: one great mass of surf thrown to the left, cut into locks by coral shadow and ink
const wind = (t, k = 1) => (x, y) => { const d = Math.hypot(x - 640, y - 200), a = k * 17 * Math.min(1.5, (d / 430) ** 2); return [x + a * Math.sin(t * 2.7 - d * 0.018), y + a * Math.cos(t * 2.3 - d * 0.022 + x * 0.01)]; };
const C1 = (x, y) => [x, y, 1];
const MASS = [ // tips are sharp corners, forked like breaking foam; the notches stay shallow so the locks stay heavy
  [662, 80], [570, 36], [466, 40], [370, 44], [262, 14], C1(112, -26), [196, 34], C1(150, 40), [236, 92], [240, 124], [150, 120], [86, 140], C1(-18, 198), [96, 190], C1(48, 228), [160, 236], [226, 262], [190, 282], [116, 330], C1(30, 418), [128, 386], C1(116, 432), [222, 388], [280, 386],
  [250, 440], [204, 486], C1(128, 560), [232, 532], C1(236, 574), [330, 516], [370, 514], [358, 570], C1(324, 648), [420, 600], [500, 530], [560, 420], [720, 420], [770, 504], [842, 544], C1(934, 556), [884, 496], C1(940, 486), [884, 446], [930, 430], C1(1006, 386), [908, 362], [884, 322], [916, 282], C1(986, 224), [900, 214], [864, 182], [884, 140], C1(952, 72), [862, 80], [800, 70], [776, 44], C1(800, -12), [724, 30],
];
// spine of each lock, root to tip, and its width
const LOCKS = [
  [[[640, 120], [500, 90], [350, 116], [120, -6]], 84], [[[570, 170], [430, 180], [250, 190], [2, 196]], 100], [[[545, 235], [420, 270], [260, 320], [58, 408]], 96],
  [[[545, 300], [440, 380], [300, 470], [146, 540]], 88], [[[550, 370], [500, 470], [420, 540], [336, 634]], 70], [[[720, 130], [790, 150], [850, 130], [934, 84]], 50],
  [[[740, 200], [820, 240], [880, 250], [968, 228]], 54], [[[745, 270], [820, 340], [900, 390], [994, 390]], 58], [[[735, 340], [780, 430], [840, 500], [930, 540]], 58], [[[650, 100], [700, 60], [750, 50], [792, 4]], 44],
];
export function maneBack(P, o = {}) {
  const { t = 0, rim = RIM } = o;
  P.with(wind(t, o.wind ?? 1), () => {
    const C = { clip: MASS };
    P.fill(MASS, { col: MANE.lit, col2: MANE.mid, grad: [560, 120, 420, 520], hard: 0.9, jag: 46, ink: INK, inkW: 7, inkV: 0.8, rim, rimW: 14, rimDir: [-0.2, 1] });
    LOCKS.forEach(([s, w], i) => {
      const down = (k) => s.map(([x, y], j) => [x + (j ? k * 0.14 : 0), y + k * (j < 3 ? 1 : 0)]);
      P.fill(ribbon(down(w * 0.34), [w * 0.3, w * 0.62, w * 0.42, 0]), { ...C, col: MANE.mid });
      P.fill(ribbon(down(w * 0.52), [w * 0.2, w * 0.34, w * 0.2, 0]), { ...C, col: MANE.dark });
      P.line(down(w * 0.62), [3, 11, 6, 0], INK, C);
      P.line(down(w * 0.12), [0, 3.2, 2, 0], INK, C);
      P.line(down(-w * 0.2), [0, 2, 1.6, 0], MANE.dark, C);
      if (i % 2 === 0) P.line(down(-w * 0.04), [0, 1.8, 0], INK, C);
    });
    // the shadow of head and collar thrown onto the mane
    // torn into points along the locks, so it reads as depth between strands and not as a hood
    const torn = (rx, ry) => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.2832, k = i % 2 ? 0.72 : 1 + 0.4 * hash(i + 7); return [640 + rx * k * Math.cos(a), 260 + ry * k * Math.sin(a), 1]; });
    P.fill(torn(232, 214), { ...C, col: MANE.dark, step: 30 });
    P.fill(torn(184, 182), { ...C, col: MANE.deep, step: 30 });
  });
  // spray thrown past the tips
  P.with(wind(t, o.wind ?? 1), () => {
    for (let i = 0; i < 34; i++) {
      const x = -20 + 330 * hash(i + 2) ** 1.4, y = 20 + 620 * hash(i + 31), r = 2.5 + 8 * hash(i + 60) ** 3;
      if (x < 40 + 190 * hash(i + 5) + Math.abs(y - 250) * 0.25) P.fill(ring(x - ((t * 40 + i * 17) % 40), y + 5 * Math.sin(t * 3 + i), r, r * 0.85, 8), { col: i % 5 ? MANE.lit : CORAL.lit, ink: INK, inkW: r > 5 ? 2.5 : 0 });
    }
  });
}
function lock(P, spine, w, o) {
  const q = ribbon(spine, [w * 0.66, w, w * 0.6, 0]);
  P.fill(q, { col: MANE.lit, col2: MANE.mid, grad: [...spine[0], ...spine[spine.length - 1]], hard: 0.9, jag: 30, ink: INK, inkW: 4.5, inkV: 0.9, z: o.z, rim: o.rim, rimW: 4, rimDir: [-0.3, -0.95] });
  const off = (k) => spine.slice(0, -1).map(([x, y], i) => [x + k * 0.2, y + k * (0.36 - 0.08 * i)]);
  const tip = spine[spine.length - 1];
  P.fill(ribbon([...off(w * 0.6), tip], [w * 0.28, w * 0.5, w * 0.3, 0]), { clip: q, col: MANE.mid, z: o.z });
  P.fill(ribbon([...off(w * 0.92), tip], [w * 0.2, w * 0.42, w * 0.22, 0]), { clip: q, col: MANE.dark, z: o.z });
  P.line([...off(-w * 0.16), tip], [0, 3, 1.8, 0], INK, { clip: q, z: o.z, a1: 0.8 });
  P.line([...off(w * 0.14), tip], [0, 2, 1, 0], MANE.dark, { clip: q, z: o.z });
  P.line([...off(-w * 0.34), tip], [0, 2.4, 0.8, 0], MANE.mid, { clip: q, z: o.z });
}
// swept up off the brow and away to the left; the long side locks frame the face without crossing an eye
const FRONT = [
  [[[668, 112], [600, 66], [500, 80], [392, 164]], 76], [[[706, 118], [668, 46], [580, 16], [452, 20]], 70], [[[636, 118], [574, 98], [516, 134], [470, 228]], 58],
  [[[716, 122], [744, 70], [706, 22], [614, -8]], 52], [[[590, 120], [538, 150], [500, 232], [500, 320], [440, 428]], 40],
  [[[696, 114], [750, 112], [792, 150], [808, 224]], 48], [[[752, 160], [794, 240], [778, 330], [838, 426]], 36],
  [[[560, 150], [516, 250], [530, 340], [506, 392]], 20], [[[738, 140], [772, 220], [752, 312], [774, 396]], 18],
];
function maneFront(P, o) {
  const { t = 0, rim = RIM } = o;
  P.with(wind(t, (o.wind ?? 1) * 0.6), () => {
    for (const i of [3, 1, 5, 0, 2, 4, 6, 7, 8]) lock(P, FRONT[i][0], FRONT[i][1], { z: 16, rim });
    for (let i = 0; i < 22; i++) { const [s] = FRONT[i % 7]; P.line(s.map(([x, y], k) => [x + k * (hash(i) - 0.5) * 34, y - 10 + k * (hash(i + 9) - 0.6) * 26]), [0, 2.8, 1.2, 0], i % 3 === 0 ? INK : i % 3 === 1 ? MANE.lit : MANE.dark, { z: 17 }); }
  });
}

// gold seams: light that has gone through water, set into one side of the face
const SEAMS = [
  [[690, 132], [700, 150], [716, 156], [724, 176], [742, 184], [752, 206]],
  [[700, 150], [686, 160], [690, 170]], [[724, 176], [714, 186]],
  [[700, 238], [716, 250], [712, 266], [730, 278], [726, 298], [742, 312], [738, 330]],
  [[716, 250], [746, 248], [764, 260]], [[730, 278], [712, 292], [714, 306]],
];
function faceLight(P, o, f) {
  const clip = SKULL, black = { clip, col: "#0c030a", wob: 0.6 };
  // heavy black: the far side of the face and the hollow under the mane
  P.fill([[742, 100, 1], [800, 100, 1], [800, 410, 1], [640, 410, 1], [676, 366], [724, 344], [742, 300], [730, 262, 1], [764, 240], [750, 196], [762, 160]], { ...black, a1: 0.7, z: 30 });
  P.fill([[505, 100, 1], [775, 100, 1], [775, 166, 1], [716, 156], [668, 176], [640, 156, 1], [606, 178], [560, 160], [505, 184, 1]], { ...black, a1: 0.55, z: 30 });
  for (const s of SEAMS) {
    P.line(s, [1, 14, 1], GLOW, { clip, z: 32, add: 1, soft: 8, a1: 0.28 * f.glow, wob: 0 });
    P.line(s, [1, 6, 5, 1], INK, { clip, z: 32, wob: 0 });
    P.line(s, [0, 3.4, 2.6, 0], GLOW, { clip, z: 32, wob: 0 });
  }
  // coral light from the left, hard
  P.line([[540, 140], [514, 190], [505, 250], [505, 292], [514, 326], [556, 368]], [0, 12, 10, 12, 8, 0], o.rim ?? RIM, { clip, z: 4 });
  // light up off the chest lens
  P.fill([[566, 378], [604, 356], [640, 362], [676, 356], [714, 378], [680, 402], [600, 402]], { clip, col: GOLD.lit, a1: 0.5, add: 0.4, soft: 7, z: 24 });
}
// the jaw thrown open: drawn over the seal's closed mouth, k 0..1
function roar(P, k, t) {
  const y = (v) => 288 + (v - 288) * k + (v > 320 ? 2 * Math.sin(t * 34) : 0), Y = (pts) => pts.map(([px, py, c]) => [px, y(py), c]);
  const maw = Y([[576, 284, 1], [608, 298], [640, 292], [672, 298], [704, 284, 1], [700, 326], [682, 358], [640, 372], [598, 358], [580, 326]]), C = { clip: maw, z: 28, wob: 0.3 };
  P.fill(maw, { z: 28, col: "#2a0410", col2: "#7a0f2a", grad: [640, y(300), 640, y(368)], hard: 0.5, ink: INK, inkW: 6 });
  P.fill(Y([[606, 372], [610, 344], [628, 334], [640, 340], [652, 334], [670, 344], [674, 372]]), { ...C, col: CORAL.base, shade: CORAL.dark, shadeW: 12, ink: INK, inkW: 2.5 });
  P.line(Y([[640, 340], [640, 366]]), [0, 3, 0], CORAL.deep, C);
  for (const m of [-1, 1]) {
    const fang = (x, a, w, b) => P.fill(Y([[640 + m * (x - w), a, 1], [640 + m * (x + w), a, 1], [640 + m * (x + 1), b, 1]]), { ...C, col: MANE.lit, ink: INK, inkW: 2.2, step: 30 });
    fang(46, 290, 9, 326); fang(9, 291, 8, 308); fang(27, 294, 8, 310); fang(30, 370, 8, 344); fang(11, 374, 7, 356); fang(47, 358, 7, 338);
  }
  P.line(Y([[576, 284], [608, 298], [640, 292], [672, 298], [704, 284]]), [2, 7, 6, 7, 2], INK, { z: 30 });
  for (const m of [-1, 1]) P.line([[640 + m * 74, y(290)], [640 + m * 86, y(304)], [640 + m * 82, y(330)]], [0, 5, 0], INK, { z: 30 });
}
// the prism in its gold claw, the brightest thing on him
function prism(P, f, t) {
  const o = { z: 62, ink: INK, inkW: 3, inkV: 0.3, wob: 0.3, step: 30 }, T = [640, 64, 1], L = [612, 134, 1], B = [640, 180, 1], Rr = [668, 134, 1], M = [640, 130, 1];
  glow(P, 640, 126, 84, 0.3 * f.glow, GLOW, { z: 62 });
  P.fill([[588, 128, 1], [610, 126], [622, 154], [640, 164], [658, 154], [670, 126], [692, 128, 1], [670, 172], [640, 194, 1], [610, 172]], { ...o, col: GOLD.base, col2: GOLD.dark, grad: [624, 130, 660, 184], hard: 0.95 });
  P.fill([T, L, B, Rr], { ...o, col: MANE.lit });
  P.fill([T, L, M], { ...o, col: "#ffffff" }); P.fill([M, Rr, B], { ...o, col: CORAL.dark }); P.fill([M, L, B], { ...o, col: CORAL.lit }); P.fill([T, M, Rr], { ...o, col: GOLD.lit });
  for (const s of [[T, M, B], [L, M, Rr]]) P.line(s.map(([x, y]) => [x, y]), [1, 2.2, 1], INK, { z: 62, step: 40 });
  for (const m of [-1, 1]) { P.line([[640 + m * 46, 134], [640 + m * 28, 168], [640 + m * 4, 187]], [1, 4, 1], GOLD.lit, { z: 62 }); P.fill(ring(640 + m * 44, 140, 5), { z: 62, col: CORAL.base, ink: INK, inkW: 2 }); }
  P.fill([[640, 104, 1], [646, 130], [640, 156, 1], [634, 130]], { z: 62, col: WHITE, wob: 0 });
  glint(P, 628, 96, 12 + 4 * Math.sin(t * 7), { z: 63 });
}

// options: t, wind, yaw, pitch, roll, dx, dy, expr ("calm" | "power" | "shout"), glow (scales the expression's), rim, and any of sealHead's
export function head(P, o = {}) {
  const f = { ...FACE[o.expr ?? "calm"] };
  for (const k of ["open", "grin", "brow", "look", "mouth"]) if (o[k] !== undefined) f[k] = o[k];
  f.glow *= o.glow ?? 1;
  P.with(turn(o), () => {
    sealHead(P, { ...o, ...f, four: false, pal: PAL, rim: o.rim ?? RIM });
    faceLight(P, o, f);
    if (f.mouth) roar(P, f.mouth, o.t ?? 0);
    maneFront(P, o);
    prism(P, f, o.t ?? 0);
  });
}

const DY = (dy) => (x, y) => [x, y + dy];
// head, shoulders and hands on the sheet. options: head's, plus pose ("rest" | "finger" | "draw"), lift and draw (0..1), halo (false to leave it out)
export function bust(P, o = {}) {
  const t = o.t ?? 0, breathe = 1.6 * Math.sin(t * 2.1);
  P.boil = Math.floor(t * 8) % 3;
  if (o.halo !== false) halo(P, o);
  maneBack(P, o);
  P.with(DY(breathe * 0.4), () => { collarBack(P, o); body(P, o); });
  head(P, { ...o, dy: breathe + (o.dy ?? 0) });
  P.with(DY(breathe * 0.4), () => { collar(P, o); hands(P, o); });
}

// ---- the whole figure, seated, seen a little from below. Bottom centre of the throne's step at (x, y), h tall from spire to step
export const TOP = -290, FOOT = 1326;
export const at = ({ x = 640, y = 700, h = 660 } = {}) => { const k = h / (FOOT - TOP); return (px, py) => [x + (px - 640) * k, y + (py - FOOT) * k, k]; };
export function figure(P, o = {}) {
  P.with(at(o), () => {
    const t = o.t ?? 0;
    P.boil = Math.floor(t * 8) % 3;
    if (o.throne !== false) throne(P, o);
    if (o.halo !== false) halo(P, o);
    maneBack(P, o);
    collarBack(P, o);
    legs(P, o);
    body(P, o);
    head(P, o);
    collar(P, o);
    hands(P, { ...o, seated: true });
  });
}
// flat shapes in the figure's own space, for silhouettes: P.with(at({x, y, h}), () => SILHOUETTE.forEach((q) => P.fill(q, ...)))
export const SILHOUETTE = [BAND, MASS, ...FRONT.slice(0, 2).map(([s, w]) => ribbon(s, [w * 0.7, w, w * 0.6, 0])), SKULL.map(([x, y]) => [x, y + 2]), ...BODY_SILHOUETTE, ...LEGS_SILHOUETTE];
export const SEATED_SILHOUETTE = [...THRONE_SILHOUETTE, ...SILHOUETTE];
// between two expressions, k 0..1; spread the result into the options (glow stays the caller's multiplier)
export const mixFace = (a, b, k) => Object.fromEntries(["open", "grin", "brow", "mouth"].map((n) => [n, mix(FACE[a][n] ?? 0, FACE[b][n] ?? 0, k)]));

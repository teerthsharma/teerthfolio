// Breakwater: the seal as a harbour-town stonebreaker, an original character. A shaggy rust-red mane, ember eyes, a soot-black
// leather apron coat, a tarred rope, iron knuckles he beats against his own chest to wake the giant.
import { mix } from "../painter.js";
import { both, hash } from "./seal-head.js";
import { BACK, CX, HOT, INK, IRON, RIM, RUST, at, hair, hairBack, head, lock, mane, ring, scaled, seam, turn } from "./breakwater-head.js";

export { INK, RIM, HOT, IRON, RUST, at, ring, scaled, seam, head, hair, hairBack, CX, turn };

export const COAT = { base: "#231b1e", lit: "#54424a", dark: "#0e0a0d", edge: "#7a6058" };
const HIDE = { lit: "#a8978f", base: "#857574", dark: "#514450" };
const APRON = { base: "#33241f", lit: "#5a3d2e", dark: "#1a100e", edge: "#a06a44" };
const LINEN = { lit: "#d9c6a8", base: "#b59f86", dark: "#6e5b55" };
const HEMP = { lit: "#dcae66", base: "#a9783a", dark: "#5e3c1a" };

const corners = (q) => q.map(([x, y]) => [x, y, 1]);
const mirror = (p) => p.map(([x, y, c]) => [1280 - x, y, c]);
const lerp2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];

// ---- rope -----------------------------------------------------------------------------------------------------------------------
export function rope(P, path, w, rim = RIM) {
  P.line(path, [w + 7, w + 7], INK);
  P.line(path, [w, w], HEMP.base);
  P.line(path.map(([x, y]) => [x - w * 0.18, y + w * 0.22]), [w * 0.45, w * 0.45], HEMP.dark);
  P.line(path.map(([x, y]) => [x + w * 0.2, y - w * 0.24]), [w * 0.18, w * 0.18], HEMP.lit);
  P.line(path.map(([x, y]) => [x + w * 0.36, y - w * 0.34]), [w * 0.08, w * 0.08], rim);
  // the twist: short slanted strokes at an even pitch along the whole path
  let carry = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = path[i], [bx, by] = path[i + 1], l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax) + 1, r = w * 0.56;
    for (let d = carry; d < l; d += w * 0.6) {
      const x = ax + ((bx - ax) * d) / l, y = ay + ((by - ay) * d) / l;
      P.line([[x - r * Math.cos(a), y - r * Math.sin(a)], [x + r * 0.18, y - r * 0.18], [x + r * Math.cos(a), y + r * Math.sin(a)]], [1, w * 0.13, 1], INK);
    }
    carry = (((carry - l) % (w * 0.6)) + w * 0.6) % (w * 0.6);
  }
}
// a coil slung over one shoulder: three loops that hang unevenly
function coil(P, x, y, k, rim) {
  [[0, 0, 62, 112, -0.32], [10, 6, 50, 100, -0.16], [-8, 12, 46, 122, -0.46]].forEach(([dx, dy, rx, ry, a]) => {
    const c = Math.cos(a), s = Math.sin(a);
    rope(P, Array.from({ length: 15 }, (_, i) => { const p = (i / 14) * 6.283 - 1.57, u = rx * Math.cos(p), v = ry * (Math.sin(p) + 1) * 0.72; return [x + (dx + u * c - v * s) * k, y + (dy + u * s + v * c) * k]; }), 15 * k, rim);
  });
}
const rivet = (P, x, y, r) => { P.fill(ring(x, y, r), { col: IRON.lit, shade: IRON.dark, shadeW: r * 0.9, ink: INK, inkW: r * 0.4 }); P.fill(ring(x - r * 0.3, y - r * 0.35, r * 0.28), { col: IRON.hi }); };

// the iron ring over his heart, the thing he strikes; charge 0..1 lights it
export function heartIron(P, x, y, r, o = {}) {
  const { charge = 0, rim = RIM } = o;
  if (charge > 0) P.fill(ring(x, y, r * 3.2, 1, 20), { col: [1, 0.35, 0.04], add: 1, soft: r * 2.6, a1: 0.45 * charge });
  P.fill(ring(x, y, r, 1, 20), { col: IRON.base, col2: IRON.lit, grad: [x, y + r * 0.3, x - r * 0.3, y - r * 0.5], hard: 0.9, ink: INK, inkW: r * 0.09, shade: IRON.dark, shadeW: r * 0.32, rim, rimW: r * 0.16 });
  P.fill(ring(x, y, r * 0.56, 1, 16), { col: IRON.dark, ink: INK, inkW: r * 0.07 });
  P.fill(ring(x, y, r * 0.38, 1, 16), { col: charge > 0 ? [mix(0.25, 2.2, charge), mix(0.08, 0.75, charge), 0.05] : "#3c1c14", ink: INK, inkW: r * 0.04 });
  if (charge > 0) P.fill(ring(x, y, r * 0.18), { col: [2.5, 1.7, 0.6], a1: charge, soft: r * 0.1 });
  for (let i = 0; i < 6; i++) rivet(P, x + Math.cos(i * 1.047 + 0.5) * r * 0.78, y + Math.sin(i * 1.047 + 0.5) * r * 0.78, r * 0.09);
}
// the blow landing: a hard star of fire and short ember cracks thrown from it, grow 0..1
export function cracks(P, x, y, r, grow, seed = 0) {
  if (grow <= 0) return;
  const star = (k) => Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283 + seed, d = r * k * grow * (i % 2 ? 0.16 : 0.34 + 0.3 * hash(i + seed)); return [x + d * Math.cos(a), y + d * Math.sin(a) * 0.8, 1]; });
  P.fill(ring(x, y, r * 1.1), { col: [1, 0.32, 0.03], add: 1, soft: r * 0.8, a1: 0.35 * grow });
  P.fill(star(1), { col: [1.9, 0.55, 0.05], ink: INK, inkW: r * 0.025 });
  P.fill(star(0.6), { col: [2.6, 1.9, 0.7] });
  for (let i = 0; i < 5; i++) {
    let a = i * 1.26 + 0.5 + hash(i + seed) * 0.5, px = x + Math.cos(a) * r * 0.3, py = y + Math.sin(a) * r * 0.24;
    const q = [[px, py, 1]], L = (r * (0.5 + 0.6 * hash(i + seed + 7)) * grow) / 3;
    for (let j = 0; j < 3; j++) { a += (hash(i * 7 + j + seed) - 0.5) * 1.3; px += Math.cos(a) * L; py += Math.sin(a) * L; q.push([px, py, 1]); }
    seam(P, q, r * 0.05, grow);
  }
}

// ---- the coat, bust ---------------------------------------------------------------------------------------------------------------
const BODY = [[196, 760, 1], [222, 618], [270, 512], [352, 446], [466, 398], [560, 376], [720, 376], [814, 398], [928, 446], [1010, 512], [1058, 618], [1084, 760, 1]];
const SHIRT = [[546, 362], [500, 392], [568, 470], [640, 540, 1], [712, 470], [780, 392], [734, 362], [640, 386]];
const LAPEL = [[548, 366, 1], [506, 372], [420, 414, 1], [448, 448], [404, 468, 1], [500, 530], [622, 604, 1], [606, 520], [566, 440]];
const BIB = [[492, 540, 1], [566, 556], [640, 561], [714, 556], [788, 540, 1], [812, 640], [836, 760, 1], [444, 760, 1], [468, 640]];
const stitch = (P, pts, w, col, o) => { for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.round(l / 18)); for (let j = 0; j < n; j++) P.line([lerp2(pts[i], pts[i + 1], (j + 0.15) / n), lerp2(pts[i], pts[i + 1], (j + 0.7) / n)], [w, w], col, o); } };

export function coatBack(P, o = {}) {
  const { t = 0, rim = RIM } = o, s = 8 * Math.sin(t * 3);
  // the stiff collar standing behind the jaw
  P.fill([[470, 430, 1], [420, 340], [376 + s * 0.4, 262, 1], [482, 322], [560, 340], [640, 344], [720, 340], [798, 320], [914 + s, 250, 1], [862, 340], [810, 430, 1], [640, 452]], { col: COAT.dark, ink: INK, inkW: 4, rim, rimW: 13, rimDir: [0.85, -0.5], tex: 0.3 });
  P.fill([[480, 420], [430, 336], [406, 292, 1], [492, 344], [640, 364], [788, 342], [880 + s, 280, 1], [846, 346], [800, 420], [640, 436]], { col: "#4a1c14", ink: INK, inkW: 2.4, tex: 0.35 });
}

export function coat(P, o = {}) {
  const { t = 0, rim = RIM, charge = 0 } = o, w = (i) => 2 * Math.sin(t * 2.4 + i);
  P.fill(BODY, { col: COAT.base, col2: COAT.dark, grad: [800, 460, 540, 720], hard: 0.8, jag: 22, ink: INK, inkW: 4.5, inkV: 0.5, rim, rimW: 17, rimDir: [0.85, -0.55], tex: 0.4 });
  P.fill(BODY, { col: COAT.base, a1: 0, rim: "#8a3a2a", rimW: 7, rimDir: [-0.95, -0.3] });
  // the linen shirt at the throat, its lacing
  P.fill(SHIRT, { col: LINEN.base, col2: LINEN.lit, grad: [590, 470, 700, 390], hard: 0.85, ink: INK, inkW: 3, shade: LINEN.dark, shadeW: 30, rim, rimW: 4, tex: 0.25 });
  P.line([[640, 396], [636, 450], [642, 530]], [2, 4, 2], INK, { clip: SHIRT });
  for (let y = 424; y < 500; y += 26) { P.line([[618, y], [662, y + 18]], [2, 4, 2], HEMP.dark, { clip: SHIRT }); P.line([[662, y], [618, y + 18]], [2, 4, 2], HEMP.base, { clip: SHIRT }); }
  for (const m of [(p) => p, mirror]) {
    // hard sheen planes and folds of the leather
    for (const q of [[[300, 540, 1], [356, 476], [430, 448], [372, 498], [340, 556], [320, 640]], [[250, 660, 1], [276, 594], [290, 690], [262, 760], [232, 760]], [[398, 580, 1], [432, 640], [436, 760], [412, 760], [412, 660]]]) P.fill(m(q), { clip: BODY, col: COAT.lit, a1: 0.9, tex: 0.4 });
    for (const q of [[[352, 560], [390, 640], [386, 760]], [[304, 600], [330, 680], [324, 760]], [[436, 560], [470, 600], [486, 690]], [[262, 560], [310, 530], [360, 540]]]) P.line(m(q.map(([x, y]) => [x + w(y) * 0.5, y])), [0, 6, 0], INK, { clip: BODY });
  }
  // the apron: bib, stitched hem, scorch, the straps with their buckles
  P.fill(BIB, { col: APRON.base, col2: APRON.lit, grad: [560, 720, 760, 540], hard: 0.75, jag: 30, ink: INK, inkW: 4, shade: APRON.dark, shadeW: 34, rim, rimW: 7, tex: 0.6 });
  stitch(P, [[510, 566], [640, 582], [770, 566], [792, 660], [812, 760]], 3.4, APRON.edge, { clip: BIB });
  stitch(P, [[510, 566], [488, 660], [468, 760]], 3.4, APRON.edge, { clip: BIB });
  for (const q of [[[520, 690], [566, 660], [586, 700], [556, 724]], [[724, 710], [748, 692], [770, 720], [742, 744]]]) P.fill(q, { clip: BIB, col: APRON.dark, a1: 0.85, soft: 5 });
  for (const q of [[[520, 640], [548, 684], [540, 760]], [[766, 620], [744, 690], [760, 760]], [[600, 700], [610, 760]]]) P.line(q, [0, 6, 0], INK, { clip: BIB });
  for (const m of [(p) => p, mirror]) {
    const strap = m([[488, 548, 1], [414, 428], [440, 408, 1], [526, 540, 1]]);
    P.fill(strap, { col: APRON.lit, col2: APRON.base, grad: [488, 440, 440, 500], ink: INK, inkW: 3.4, rim, rimW: 5, tex: 0.5 });
    stitch(P, m([[498, 540], [426, 428]]), 2.4, APRON.edge, {});
    const [bx, by] = m([[500, 534]])[0];
    P.fill(corners([[bx - 24, by - 14], [bx + 20, by - 22], [bx + 28, by + 16], [bx - 16, by + 24]]), { col: IRON.base, col2: IRON.lit, grad: [bx, by + 10, bx, by - 14], ink: INK, inkW: 3, shade: IRON.dark, shadeW: 8, rim, rimW: 3 });
    rivet(P, bx + 2, by, 7);
    const lap = m(LAPEL);
    P.fill(lap, { col: COAT.lit, col2: COAT.base, grad: [640, 400, 640, 520], ink: INK, inkW: 3.6, rim, rimW: 7, rimDir: [0.8, -0.6], tex: 0.4 });
    stitch(P, m([[540, 384], [508, 390], [446, 420], [466, 446], [430, 466], [510, 522], [610, 586]]), 2.4, COAT.edge, { clip: lap });
    P.line(m([[548, 380], [578, 446], [610, 540]]), [0, 3, 0], INK, { clip: lap });
  }
  heartIron(P, 640, 640, 50, { charge, rim });
}

// ---- the fist: clenched, knuckles to the lens, drawn about its own middle (0, 0), wrist at y = 90 ----------------------------------
export function fist(P, o = {}) {
  const { x = 0, y = 0, k = 1, roll = 0, side = 1, rim = RIM, glow = 0 } = o, c = Math.cos(roll), s = Math.sin(roll);
  P.with((px, py) => [x + (px * side * c - py * s) * k, y + (px * side * s + py * c) * k, k ** 0.7], () => {
    const Q = scaled(P, k), skin = { ink: INK, inkW: 4, shade: HIDE.dark, shadeW: 20, rim, rimW: 8, rimDir: [0.8, -0.5], tex: 0.3 };
    if (glow) Q.fill(ring(0, 0, 200), { col: [1, 0.36, 0.05], add: 1, soft: 130, a1: 0.28 * glow });
    Q.fill([[-60, 100, 1], [-80, 40], [-90, -28], [-70, -68], [64, -72], [92, -22], [88, 42], [56, 102, 1]], { ...skin, col: HIDE.base });
    [[-61, 30], [-20, 34], [23, 34], [63, 29]].forEach(([cx, hw], i) => {
      const top = -74 + Math.abs(i - 1.5) * 7;
      Q.fill([[cx - hw / 1.5, top], [cx + hw / 1.5, top - 2], [cx + hw * 0.74, top + 30], [cx + hw * 0.68, 4], [cx, 16], [cx - hw * 0.68, 5], [cx - hw * 0.74, top + 28]], { ...skin, col: HIDE.lit, shadeW: 14 });
      Q.line([[cx - 12, top + 34], [cx, top + 39], [cx + 12, top + 33]], [0, 3.4, 0], HIDE.dark);
    });
    Q.fill([[-92, 24, 1], [-82, -8], [-48, -12], [-4, 6], [38, 14], [48, 32], [32, 48], [-8, 46], [-32, 62], [-70, 74]], { ...skin, col: HIDE.lit });
    Q.fill([[20, 20], [38, 22], [40, 34], [24, 38]], { col: "#c9bcb4", ink: INK, inkW: 2 });
    Q.line([[-72, 16], [-44, 18], [-14, 32]], [0, 3, 0], HIDE.dark);
    // the iron: four blocks standing proud of the knuckles on one bar
    Q.fill(corners([[-102, -48], [-92, -70], [92, -72], [104, -48], [96, -20], [30, -30], [-30, -30], [-96, -20]]), { col: IRON.base, col2: IRON.lit, grad: [-30, -28, 30, -66], hard: 0.9, ink: INK, inkW: 4.5, shade: IRON.dark, shadeW: 10, rim, rimW: 5 });
    [[-63, -66], [-21, -74], [23, -74], [66, -66]].forEach(([bx, by]) => {
      const b = corners([[bx - 19, by + 4], [bx - 13, by - 30], [bx + 12, by - 32], [bx + 20, by + 2], [bx + 14, by + 20], [bx - 14, by + 20]]);
      Q.fill(b, { col: IRON.lit, col2: IRON.base, grad: [bx - 6, by - 20, bx + 8, by + 16], hard: 0.9, ink: INK, inkW: 4, shade: IRON.dark, shadeW: 14, rim, rimW: 6 });
      Q.line([[bx - 9, by - 24], [bx + 8, by - 26]], [2, 4, 2], IRON.hi);
      rivet(Q, bx, by + 6, 6);
    });
    // tarred cord bound round the wrist
    Q.fill([[-64, 74], [0, 84], [60, 76], [66, 144], [-68, 144]], { col: HEMP.base, ink: INK, inkW: 4, shade: HEMP.dark, shadeW: 18, rim, rimW: 6 });
    for (let i = 0; i < 5; i++) { const yy = 86 + i * 12; Q.line([[-66, yy - 5], [0, yy + 6], [64, yy - 3]], [3, 5, 3], INK); Q.line([[-56, yy], [-8, yy + 9]], [0, 3, 0], HEMP.lit); }
  });
}

// one limb segment with rounded-off joints: a from half width wa to b half width wb
export function limb(P, a, b, wa, wb, o = {}) {
  const { col = COAT.base, rim = RIM, inkW = 4, bulge = 0.16, shade = COAT.dark, lit = null, tex = 0.35 } = o;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nx = -uy, ny = ux;
  const p = (u, s, w) => [a[0] + ux * l * u + nx * w * s, a[1] + uy * l * u + ny * w * s];
  const q = [p(0, 1, wa), p(0.34, 1, mix(wa, wb, 0.34) * (1 + bulge)), [...p(1, 1, wb), 1], p(1.06, 0, wb), [...p(1, -1, wb), 1], p(0.34, -1, mix(wa, wb, 0.34) * (1 + bulge)), p(0, -1, wa), p(-0.14 * (wa / l) * 4, 0, wa)];
  P.fill(q, { col, ink: INK, inkW, shade, shadeW: wa * 0.8, rim, rimW: inkW * 2.6, tex });
  if (lit) P.line([p(0.08, -0.45, wa), p(0.4, -0.5, mix(wa, wb, 0.4)), p(0.9, -0.4, wb)], [0, wa * 0.3, 0], lit, { clip: q, a1: 0.8 });
  return q;
}

// The arm that strikes, sheet coordinates. s 0 = fist cocked high and wide, 1 = buried against the heart iron.
function strikeArm(P, s, o) {
  const { rim, power } = o, sh = [884, 516];
  const elbow = lerp2([1082, 620], [1036, 604], s), hand = lerp2([986, 392], [710, 636], s), roll = mix(-0.26, -1.42, s), k = mix(1.2, 1.12, s);
  limb(P, sh, elbow, 82, 62, { rim, lit: COAT.lit });
  // the wrist sits 100 units down the fist's own axis
  const wrist = [hand[0] - 100 * k * Math.sin(roll), hand[1] + 100 * k * Math.cos(roll)];
  const fore = limb(P, elbow, wrist, 58, 54, { col: HIDE.base, shade: HIDE.dark, rim, bulge: 0.3, lit: HIDE.lit });
  for (let i = 0; i < 26; i++) { const u = 0.18 + 0.72 * hash(i), v = hash(i + 33) - 0.5, [x, y] = lerp2(elbow, wrist, u), nx = x + v * 70, ny = y + v * 30; P.line([[nx, ny], [nx + 9, ny + 4]], [0, 2, 0], HIDE.dark, { clip: fore }); }
  // the sleeve rolled to the elbow in two thick turns
  const d = lerp2(elbow, wrist, 0.2), c0 = lerp2(elbow, wrist, -0.08);
  limb(P, c0, d, 74, 70, { col: COAT.lit, rim, bulge: 0.04 });
  limb(P, lerp2(c0, d, 0.55), lerp2(c0, d, 1.05), 72, 72, { col: COAT.base, rim, bulge: 0.02 });
  fist(P, { x: hand[0], y: hand[1], k, roll, rim, glow: power ? 1 : 0 });
}

// The seal chest-up, sheet coordinates (head centred on x 640, chin y 360).
// o: head's options, plus noFist, strike 0..1, charge 0..1 (the heart iron), crack 0..1 (ember cracks from the blow)
export function bust(P, t, o = {}) {
  const breathe = 1.6 * Math.sin(t * 2.1), rim = o.rim ?? RIM, s = o.strike ?? 0;
  const power = o.expression === "power" || o.expression === "shout", charge = o.charge ?? (s >= 1 ? 1 : power ? 0.4 : 0), up = (x, y) => [x, y + breathe];
  P.boil = Math.floor(t * 8) % 3;
  P.with(up, () => coatBack(P, { t, rim }));
  P.with(up, () => hairBack(P, { ...o, t }));
  P.with(up, () => {
    coat(P, { t, rim, charge });
    rope(P, [[376, 452], [440, 540], [520, 650], [590, 706], [700, 760], [780, 790]], 30, rim);
    coil(P, 372, 468, 1.05, rim);
    // the coat's other shoulder, an iron cap strapped on
    const cap = [[268, 514, 1], [300, 456], [380, 420], [470, 436], [486, 478, 1], [392, 478]];
    P.fill(cap, { col: IRON.base, col2: IRON.lit, grad: [380, 470, 360, 426], hard: 0.9, jag: 10, ink: INK, inkW: 4, shade: IRON.dark, shadeW: 20, rim, rimW: 5, tex: 0.5 });
    P.line([[282, 504], [392, 462], [478, 470]], [0, 3, 0], INK, { clip: cap });
    for (const [x, y] of [[316, 476], [368, 446], [430, 446]]) rivet(P, x, y, 8);
  });
  head(P, { ...o, t, rim, dy: (o.dy ?? 0) + breathe, noBack: true });
  P.with(up, () => {
    cracks(P, 660, 628, 280, o.crack ?? (s >= 1 ? 1 : 0), 3);
    if (!o.noFist) strikeArm(P, s, { rim, power });
  });
}

// ---- the whole seal, 1000 units tall, feet at (0, 0) -------------------------------------------------------------------------------
const LEG = [[[-20, -430], [-140, -420], [-216, -270], [-250, -70], [-150, -52], [-124, -222], [4, -360]], [[20, -430], [140, -420], [222, -260], [272, -70], [170, -50], [122, -220], [-4, -360]]];
const BOOT = [[[-262, -150, 1], [-146, -132, 1], [-138, -44], [-146, -2, 1], [-308, 0, 1], [-304, -46], [-264, -62]], [[162, -132, 1], [278, -150, 1], [284, -64], [324, -46], [326, 0, 1], [162, -2, 1], [156, -50]]];
const TORSO = [[-100, -790, 1], [-214, -752], [-236, -672], [-166, -560], [-128, -450, 1], [0, -432], [128, -450, 1], [166, -560], [236, -672], [214, -752], [100, -790, 1], [0, -760]];
const tail = (t, wind, s) => { const f = (i) => 22 * Math.sin(t * 5 + i + s) * wind; return [[s * 86, -500, 1], [s * 150, -488], [s * (232 + f(1)), -330], [s * (318 + f(2)), -150 + f(3), 1], [s * (250 + f(2) * 0.6), -178], [s * (238 + f(4)), -88 + f(5), 1], [s * (180 + f(1) * 0.4), -200], [s * (132 + f(3)), -118 + f(6), 1], [s * 112, -300]]; };
const APRONQ = (t, wind) => { const f = (i) => 8 * Math.sin(t * 4 + i) * wind; return [[-120, -474, 1], [120, -474, 1], [146, -340], [164 + f(1), -176, 1], [80 + f(2), -196], [34 + f(3), -164, 1], [-30 + f(4), -194], [-166 + f(5), -168, 1], [-148, -340]]; };
const HEADQ = [[-104, -790], [-176, -870], [-170, -960], [-90, -1020], [20, -1040], [120, -1000], [176, -940], [186, -860], [120, -790], [0, -745]];
// flat shapes of the whole figure in the same units, for silhouettes and light
export const figureShapes = (t = 0, wind = 1) => [tail(t, wind, -1), tail(t, wind, 1), ...LEG, ...BOOT, APRONQ(t, wind), TORSO, HEADQ,
  [[-190, -750], [-300, -640], [-348, -500], [-318, -374], [-240, -366], [-222, -440], [-246, -560], [-170, -650]],
  [[190, -750], [300, -640], [348, -500], [318, -374], [240, -366], [222, -440], [246, -560], [170, -650]]];
// the same for the bust, sheet coordinates
export const SILHOUETTE = [BODY, BACK, both([[640, 100], [560, 116], [510, 210], [506, 300], [560, 372], [640, 392]])];

// an arm of the small figure: shoulder, elbow, the fist's middle; the fist hangs along the forearm
function arm(P, Q, sh, elbow, hand, o) {
  const { rim, side, glow = 0, k = 0.6 } = o;
  const a = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]), wrist = [hand[0] - 62 * k * Math.cos(a), hand[1] - 62 * k * Math.sin(a)];
  limb(Q, sh, elbow, 66, 48, { rim, inkW: 6, lit: COAT.lit });
  limb(Q, elbow, wrist, 44, 38, { col: HIDE.base, shade: HIDE.dark, rim, inkW: 6, bulge: 0.34 });
  limb(Q, lerp2(elbow, wrist, -0.1), lerp2(elbow, wrist, 0.22), 55, 52, { col: COAT.lit, rim, inkW: 5, bulge: 0.02 });
  fist(P, { x: hand[0], y: hand[1], k, roll: a - 1.5708 + 3.1416, side, rim, glow });
}

function figureBack(P, Q, t, o) {
  const { wind, rim } = o, edge = { ink: INK, inkW: 6, rim, rimW: 18, tex: 0.35 }, sway = (q) => mane(t, wind, o.lift ?? 0)(q);
  const coatQ = [[-112, -800, 1], [-226, -748], [-232, -660], [-168, -540], [-176, -440], [-268, -220], [-316, -96, 1], [-196, -140], [-160, -90, 1], [-70, -190], [0, -100, 1], [70, -190], [160, -90, 1], [196, -140], [316, -96, 1], [268, -220], [176, -440], [168, -540], [232, -660], [226, -748], [112, -800, 1], [0, -780]];
  LEG.forEach((q) => Q.fill(q, { ...edge, col: "#2c2224", shade: "#140d10", shadeW: 40 }));
  BOOT.forEach((q) => Q.fill(q, { ...edge, col: APRON.base, shade: APRON.dark, shadeW: 30 }));
  for (const s of [-1, 1]) arm(P, Q, [s * 180, -720], [s * 292, -580], [s * 286, -420], { rim, side: s, k: 0.6 });
  Q.fill(coatQ, { ...edge, col: COAT.base, col2: COAT.dark, grad: [90, -600, -90, -300], hard: 0.85, jag: 30, shade: COAT.dark, shadeW: 46 });
  for (const s of [-1, 1]) Q.fill([[s * 108, -790, 1], [s * 214, -742], [s * 222, -672, 1], [s * 156, -712], [s * 118, -640, 1], [s * 82, -736]], { clip: coatQ, col: COAT.lit, a1: 0.9, tex: 0.4 });
  for (const s of [-1, 1]) Q.fill([[s * 150, -470, 1], [s * 240, -250], [s * 296, -112, 1], [s * 228, -150], [s * 160, -300]], { clip: coatQ, col: COAT.lit, a1: 0.8, tex: 0.4 });
  heartIron(Q, 0, -672, 34, { rim });
  for (const q of [[[0, -640], [-6, -380], [0, -110]], [[-80, -520], [-130, -320], [-200, -150]], [[84, -520], [132, -320], [206, -150]], [[-40, -430], [-60, -190]], [[46, -430], [66, -190]]]) Q.line(q, [0, 13, 0], INK, { clip: coatQ });
  for (const q of [[[-150, -480], [-240, -250], [-300, -110]], [[120, -440], [200, -250], [240, -130]]]) Q.line(q, [0, 18, 0], COAT.lit, { clip: coatQ });
  rope(Q, [[-140, -468], [-40, -446], [60, -450], [140, -474]], 30, rim);
  rope(Q, [[150, -724], [60, -620], [-40, -550], [-120, -470]], 26, rim);
  coil(Q, -140, -476, 0.8, rim);
  // the mane seen from behind: the whole mass in clumps that fall down the back
  const hk = 0.66;
  P.with(at(0, -756, hk, 640, 360), () => {
    const H = scaled(P, o.k * hk, 0.55), mass = sway(BACK);
    H.fill(mass, { col: RUST.mid, col2: RUST.deep, grad: [700, 90, 600, 440], hard: 0.6, jag: 26, ink: INK, inkW: 7, rim, rimW: 22, rimDir: [0.9, -0.35], tex: 0.3 });
    const L = [[[612, 90], [540, 60], [462, 76], 70], [[668, 90], [744, 50], [806, 44], 76], [[576, 120], [470, 150], [396, 184], 96], [[706, 120], [820, 150], [904, 216], 100],
      [[548, 190], [446, 236], [382, 292], 100], [[736, 190], [846, 240], [924, 320], 100], [[556, 240], [460, 330], [428, 474], 110], [[724, 240], [832, 330], [902, 434], 110],
      [[600, 230], [540, 370], [526, 504], 120], [[690, 240], [760, 370], [756, 518], 120], [[640, 200], [612, 340], [632, 452], 130],
      [[628, 96], [556, 170], [524, 300], 100], [[660, 96], [746, 170], [776, 312], 104], [[650, 90], [628, 190], [670, 330], 96], [[640, 78], [604, 100], [574, 196], 70], [[646, 76], [700, 104], [722, 188], 74]];
    L.forEach((l, i) => lock(H, l, i % 3 === 0 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.lit, RUST.mid, RUST.shade], { sway, rim, inkW: 5, hi: i > 10 ? RUST.hi : null }));
  });
}

// o: x, y (feet, sheet px), h (height in sheet px), wind, lift, yaw, pitch, roll, expression, glow, rim,
// strike (0 = power stance with fist cocked high, 1 = fist on the heart; undefined = arms low), charge, crack, back, flat (silhouette)
export function figure(P, t, o = {}) {
  const { x = 640, y = 700, h = 640, wind = 1.2, rim = RIM, flat, strike } = o, k = h / 1000;
  P.boil = Math.floor(t * 8) % 3;
  P.with(at(x, y, k), () => {
    if (flat) { for (const q of figureShapes(t, wind)) P.fill(q, { col: flat }); return; }
    const Q = scaled(P, k), power = o.expression === "power" || o.expression === "shout";
    if (o.back) return figureBack(P, Q, t, { ...o, wind, rim, k });
    const edge = { ink: INK, inkW: 6, rim, rimW: 18, tex: 0.35 };
    for (const s of [-1, 1]) {
      const T = tail(t, wind, s);
      Q.fill(T, { ...edge, col: COAT.base, col2: COAT.dark, grad: [s * 120, -420, s * 240, -140], hard: 0.8, jag: 30, shade: COAT.dark, shadeW: 30 });
      Q.line([[s * 140, -430], [s * 200, -300], [s * 240, -170]], [0, 14, 0], COAT.lit, { clip: T });
      Q.line([[s * 108, -440], [s * 150, -260], [s * 150, -150]], [0, 9, 0], INK, { clip: T });
    }
    LEG.forEach((q, i) => { Q.fill(q, { ...edge, col: "#37292a", shade: "#160e11", shadeW: 40 }); Q.line(i ? [[120, -330], [200, -230], [190, -160]] : [[-120, -330], [-194, -238], [-186, -162]], [0, 10, 0], INK, { clip: q }); });
    BOOT.forEach((q, i) => {
      Q.fill(q, { ...edge, col: APRON.lit, col2: APRON.base, grad: [q[0][0], -110, q[0][0], -20], hard: 0.6, shade: APRON.dark, shadeW: 30 });
      Q.line([q[0], q[1]].map((p) => [p[0], p[1] + 10]), [36, 36], INK); Q.line([q[0], q[1]].map((p) => [p[0], p[1] + 10]), [24, 24], IRON.base);
      Q.line(i ? [[160, -52], [318, -44]] : [[-302, -46], [-142, -48]], [14, 14], INK);
    });
    const A = APRONQ(t, wind);
    Q.fill(TORSO, { ...edge, col: COAT.base, col2: COAT.dark, grad: [90, -700, -90, -500], hard: 0.85, jag: 24, shade: COAT.dark, shadeW: 40 });
    Q.fill(A, { ...edge, col: APRON.lit, col2: APRON.base, grad: [60, -440, -40, -180], hard: 0.7, jag: 34, shade: APRON.dark, shadeW: 30 });
    for (const q of [[[-60, -460], [-90, -320], [-100, -196]], [[50, -450], [80, -330], [70, -210]], [[0, -380], [10, -190]]]) Q.line(q, [0, 11, 0], INK, { clip: A });
    Q.line([[-140, -200], [-30, -212], [60, -206], [150, -198]], [4, 6, 6, 4], APRON.edge, { clip: A });
    const bib = corners([[-92, -664], [92, -664], [116, -480], [-116, -480]]);
    for (const s of [-1, 1]) { Q.line([[s * 80, -656], [s * 104, -740], [s * 90, -786]], [40, 36, 30], INK); Q.line([[s * 80, -656], [s * 104, -740], [s * 90, -786]], [27, 24, 19], APRON.lit); }
    Q.fill(bib, { ...edge, col: APRON.lit, col2: APRON.base, grad: [40, -660, -30, -480], jag: 26, shade: APRON.dark, shadeW: 26, rimW: 9 });
    const V = [[-58, -784], [58, -784], [34, -706], [0, -668, 1], [-34, -706]];
    Q.fill(V, { col: LINEN.lit, ink: INK, inkW: 5, shade: LINEN.dark, shadeW: 24 });
    for (const s of [-1, 1]) Q.fill([[s * 58, -790, 1], [s * 126, -766], [s * 108, -726, 1], [s * 136, -710, 1], [s * 16, -668, 1], [s * 44, -724]], { ...edge, col: COAT.lit, rimW: 9 });
    rivet(Q, -80, -640, 13); rivet(Q, 80, -640, 13);
    const s = strike ?? -1, charge = o.charge ?? (s >= 1 ? 1 : power ? 0.5 : 0);
    heartIron(Q, 0, -590, 44, { charge, rim });
    rope(Q, [[-138, -490], [-40, -462], [60, -466], [136, -494]], 28, rim);
    rope(Q, [[-166, -722], [-110, -640], [-20, -530], [90, -478]], 24, rim);
    coil(Q, -176, -736, 0.7, rim);
    // head, mane and all, sunk a little into the collar
    const hk = 0.68, H = scaled(P, k * hk, 0.55), o2 = { ...o, t, wind, rim };
    Q.fill([[-110, -780], [-176, -872, 1], [-74, -812], [0, -798], [74, -812], [180, -878, 1], [110, -780], [0, -750]], { ...edge, col: COAT.dark, rimW: 12 });
    P.with(at(0, -762, hk, 640, 360), () => head(H, o2));
    // iron cap on the near shoulder, then the arms over everything
    const cap = [[96, -752, 1], [136, -800], [220, -786], [262, -716, 1], [188, -734]];
    if (strike === undefined) {
      for (const d of [-1, 1]) arm(P, Q, [d * 182, -718], [d * 300, -586], [d * 292, -424], { rim, side: d, glow: power ? 0.6 : 0 });
    } else {
      // the off arm thrown down and back, the striking arm
      arm(P, Q, [-182, -718], [-372, -668], [-448, -520], { rim, side: -1, glow: power ? 0.5 : 0, k: 0.68 });
      const u = Math.max(0, Math.min(1, s));
      arm(P, Q, [182, -718], lerp2([350, -700], [412, -610], u), lerp2([344, -884], [66, -592], u), { rim, side: 1, glow: power ? 1 : 0, k: 0.78 });
    }
    Q.fill(cap, { col: IRON.base, col2: IRON.lit, grad: [180, -730, 170, -794], hard: 0.9, ink: INK, inkW: 6, shade: IRON.dark, shadeW: 22, rim, rimW: 10, tex: 0.4 });
    for (const [px, py] of [[146, -768], [204, -762]]) rivet(Q, px, py, 11);
    cracks(Q, 8, -588, 190, o.crack ?? (s >= 1 ? 1 : 0), 11);
  });
}

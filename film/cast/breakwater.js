// Breakwater: the seal as a harbour-town stonebreaker, an original character. A shaggy rust-red mane, ember eyes, a soot-black
// leather apron coat, a tarred rope, iron knuckles he beats against his own chest to wake the giant.
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { BACK, CX, HOT, INK, IRON, RIM, RUST, at, hair, hairBack, head, lock, mane, ring, scaled, seam, turn } from "./breakwater-head.js";

export { INK, RIM, HOT, IRON, RUST, at, ring, scaled, seam, head, hair, hairBack, CX, turn };

export const COAT = { base: "#190e0b", lit: "#2c1a13", dark: "#0a0504", edge: "#6e4430" };
const HIDE = { lit: "#a8978f", base: "#857574", dark: "#514450" };
const APRON = { base: "#1d100b", lit: "#321d12", dark: "#0d0706", edge: "#8a5432" };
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
const BODY = [[196, 760, 1], [238, 622], [304, 530], [392, 466], [480, 408], [560, 372], [720, 372], [800, 408], [888, 466], [976, 530], [1042, 622], [1084, 760, 1]];
const SHIRT = [[560, 436], [540, 452], [588, 492], [640, 544, 1], [692, 492], [740, 452], [720, 436], [640, 450]];
const LAPEL = [[564, 440, 1], [524, 398], [492, 336, 1], [458, 392], [420, 416, 1], [448, 448], [404, 468, 1], [500, 530], [622, 604, 1], [604, 524]];
const BIB = [[492, 540, 1], [566, 556], [640, 561], [714, 556], [788, 540, 1], [812, 640], [836, 760, 1], [444, 760, 1], [468, 640]];
const stitch = (P, pts, w, col, o) => { for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.round(l / 18)); for (let j = 0; j < n; j++) P.line([lerp2(pts[i], pts[i + 1], (j + 0.15) / n), lerp2(pts[i], pts[i + 1], (j + 0.7) / n)], [w, w], col, o); } };

export function coatBack(P, o = {}) {
  const { t = 0, rim = RIM } = o, s = 8 * Math.sin(t * 3);
  // the stiff collar standing behind the jaw
  P.fill([[470, 430, 1], [440, 366], [420 + s * 0.4, 312, 1], [496, 350], [560, 352], [640, 356], [720, 352], [786, 346], [866 + s, 304, 1], [838, 366], [810, 430, 1], [640, 452]], { col: COAT.dark, ink: INK, inkW: 4, rim, rimW: 13, rimDir: [0.85, -0.5], tex: 0.3 });
  P.fill([[480, 420], [450, 362], [440, 334, 1], [508, 366], [640, 378], [772, 366], [848 + s, 326, 1], [830, 368], [800, 420], [640, 436]], { col: "#4a1c14", ink: INK, inkW: 2.4, tex: 0.35 });
}

export function coat(P, o = {}) {
  const { t = 0, rim = RIM, charge = 0 } = o, w = (i) => 2 * Math.sin(t * 2.4 + i);
  P.fill(BODY, { col: COAT.base, col2: COAT.dark, grad: [800, 460, 540, 720], hard: 0.8, jag: 22, ink: INK, inkW: 4.5, inkV: 0.5, rim, rimW: 17, rimDir: [0.85, -0.55], tex: 0.4 });
  P.fill(BODY, { col: COAT.base, a1: 0, rim: "#8a3a2a", rimW: 7, rimDir: [-0.95, -0.3] });
  // the linen shirt at the throat, its lacing
  P.fill(SHIRT, { col: LINEN.base, col2: LINEN.lit, grad: [590, 470, 700, 390], hard: 0.85, ink: INK, inkW: 3, shade: LINEN.dark, shadeW: 30, rim, rimW: 4, tex: 0.25 });
  P.line([[640, 450], [636, 490], [642, 540]], [2, 4, 2], INK, { clip: SHIRT });
  for (let y = 478; y < 520; y += 22) { P.line([[618, y], [662, y + 18]], [2, 4, 2], HEMP.dark, { clip: SHIRT }); P.line([[662, y], [618, y + 18]], [2, 4, 2], HEMP.base, { clip: SHIRT }); }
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
  }
  heartIron(P, 640, 640, 50, { charge, rim });
}

// the lapels, painted after the head so that the jaw and nape sink into them
export function collar(P, o = {}) {
  const { rim = RIM } = o;
  for (const m of [(p) => p, mirror]) {
    const lap = m(LAPEL);
    P.fill(lap, { col: COAT.lit, col2: COAT.base, grad: [640, 390, 640, 520], ink: INK, inkW: 3.6, rim, rimW: 7, rimDir: [0.8, -0.6], tex: 0.4 });
    stitch(P, m([[494, 354], [466, 398], [434, 420], [462, 444], [426, 464], [508, 522], [606, 588]]), 2.4, COAT.edge, { clip: lap });
    P.line(m([[496, 366], [552, 452], [610, 540]]), [0, 3, 0], INK, { clip: lap });
  }
}

// ---- the fist: clenched, knuckles to the lens, drawn about its own middle (0, 0), wrist at y = 90 ----------------------------------
export function fist(P, o = {}) {
  const { x = 0, y = 0, k = 1, roll = 0, side = 1, rim = RIM, glow = 0 } = o, c = Math.cos(roll), s = Math.sin(roll);
  P.with((px, py) => [x + (px * side * c - py * s) * k, y + (px * side * s + py * c) * k, k ** 0.7], () => {
    const Q = scaled(P, k), skin = { ink: INK, inkW: 4, shade: HIDE.dark, shadeW: 20, rim, rimW: 8, rimDir: [0.8, -0.5], tex: 0.3 };
    if (glow) Q.fill(ring(0, 0, 200), { col: [1, 0.36, 0.05], add: 1, soft: 130, a1: 0.28 * glow });
    Q.fill([[-58, 100, 1], [-78, 52], [-90, 4], [-90, -44], [-66, -78], [-18, -92], [40, -88], [80, -62], [96, -16], [86, 46], [56, 102, 1]], { ...skin, col: HIDE.lit });
    for (const [a, b, c] of [[[-40, -88], [-36, -74], [-38, -50]], [[4, -92], [8, -76], [6, -52]], [[48, -84], [50, -70], [46, -48]]]) Q.line([a, b, c], [0, 4.5, 3], INK);
    // the flipper's soft end curled under the bar
    Q.fill([[-88, -26, 1], [-86, 14], [-64, 26], [-42, 10, 1], [-22, 30], [0, 28], [6, 10, 1], [24, 30], [46, 28], [50, 8, 1], [70, 22], [92, 6], [94, -28, 1]], { ...skin, col: HIDE.base, shadeW: 14 });
    // the thumb fold, no nail
    Q.fill([[-88, 40], [-62, 28], [-20, 38], [22, 50], [32, 66], [8, 76], [-40, 66], [-74, 76]], { ...skin, col: HIDE.lit, shadeW: 14 });
    Q.line([[-66, 46], [-36, 50], [-2, 60]], [0, 3, 0], HIDE.dark);
    // the iron bar across the knuckle joints, its studs on its face
    Q.fill(corners([[-100, -52], [-88, -64], [90, -66], [104, -50], [100, -20], [84, -12], [-84, -10], [-98, -20]]), { col: IRON.base, col2: IRON.lit, grad: [-20, -14, 20, -60], hard: 0.9, ink: INK, inkW: 5, shade: IRON.dark, shadeW: 14, rim, rimW: 7 });
    Q.line([[-84, -55], [86, -57]], [3, 6, 3], IRON.hi);
    for (const bx of [-64, -22, 22, 64]) {
      Q.fill(ring(bx, -33, 15), { col: IRON.lit, col2: IRON.base, grad: [bx - 4, -40, bx + 6, -24], ink: INK, inkW: 4, shade: IRON.dark, shadeW: 11 });
      Q.fill(corners([[bx - 6, -33], [bx - 1, -44], [bx + 6, -34], [bx, -28]]), { col: IRON.hi });
    }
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
const clamp01 = (u) => Math.max(0, Math.min(1, u));
function strikeArm(P, s, o) {
  const { rim, power } = o, sh = [884, 516];
  const path = (u) => { const [x, y] = lerp2([986, 392], [710, 636], u), a = Math.sin(Math.PI * clamp01(u)); return [x + 40 * a, y - 130 * a]; };
  const elbow = lerp2([1082, 620], [1036, 604], s), hand = path(s), roll = mix(-0.26, -1.42, s), k = mix(1.2, 1.12, s);
  limb(P, sh, elbow, 82, 62, { rim, lit: COAT.lit });
  // the wrist sits 100 units down the fist's own axis
  const wrist = [hand[0] - 100 * k * Math.sin(roll), hand[1] + 100 * k * Math.cos(roll)];
  const fore = limb(P, elbow, wrist, 58, 54, { col: HIDE.base, shade: HIDE.dark, rim, bulge: 0.3, lit: HIDE.lit });
  for (let i = 0; i < 26; i++) { const u = 0.18 + 0.72 * hash(i), v = hash(i + 33) - 0.5, [x, y] = lerp2(elbow, wrist, u), nx = x + v * 70, ny = y + v * 30; P.line([[nx, ny], [nx + 9, ny + 4]], [0, 2, 0], HIDE.dark, { clip: fore }); }
  // the sleeve rolled to the elbow in two thick turns
  const d = lerp2(elbow, wrist, 0.2), c0 = lerp2(elbow, wrist, -0.08);
  limb(P, c0, d, 74, 70, { col: COAT.lit, rim, bulge: 0.04 });
  limb(P, lerp2(c0, d, 0.55), lerp2(c0, d, 1.05), 72, 72, { col: COAT.base, rim, bulge: 0.02 });
  if (o.from !== undefined && s - o.from > 0.15) {
    const q = Array.from({ length: 9 }, (_, i) => path(mix(o.from, s, i / 8)));
    P.line(q, [0, 100, 170], [2.2, 1.05, 0.22], { add: 0.4, soft: 20, a1: 0.8 });
    P.line(q, [0, 30, 60], [2.4, 1.8, 0.8], { a1: 0.9 });
  }
  fist(P, { x: hand[0], y: hand[1], k, roll, rim, glow: power ? 1 : 0 });
}

// The seal chest-up, sheet coordinates (head centred on x 640, chin y 360).
// o: head's options, plus noFist, strike 0..1, charge 0..1 (the heart iron), crack 0..1 (ember cracks from the blow)
export function bust(P, t, o = {}) {
  const breathe = 1.6 * Math.sin(t * 2.1), rim = o.rim ?? RIM, s = o.strike ?? 0;
  const power = o.expression === "power" || o.expression === "shout", charge = o.charge ?? (s >= 1 ? 1 : power ? 0.4 : 0), rec = o.recoil ?? 0;
  const up = (x, y) => [640 + (x - 640) * (1 - 0.06 * rec), 720 + (y - 720) * (1 - 0.07 * rec) + breathe];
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
  head(P, { ...o, t, rim, dy: (o.dy ?? 0) + breathe + 26 * rec, noBack: true });
  P.with(up, () => {
    collar(P, { rim });
    cracks(P, 660, 628, 280, o.crack ?? (s >= 1 ? 1 : 0), 3);
    const w = o.wave ?? 0;
    if (w > 0 && w < 1) {
      const q = ring(660, 628, 90 + 620 * w, 0.82, 40);
      P.line([...q, q[0]], Array(41).fill(34 * (1 - w)), [2.2, 1.0, 0.2], { add: 0.6, soft: 16, a1: 1 - w });
      P.line([...q, q[0]], Array(41).fill(10 * (1 - w)), [2.6, 2.2, 1.4], { a1: 1 - w * w });
    }
    if (!o.noFist) strikeArm(P, s, { rim, power, from: o.from });
  });
}

// ---- the whole seal, feet at (0, 0). Drawn on a man's frame, then `stance` squashes the legs to stumps and hind flippers replace boots
const LEG = [[[-20, -430], [-140, -420], [-206, -260], [-190, -30], [-90, -20], [-20, -200]], [[20, -430], [140, -420], [206, -260], [190, -30], [90, -20], [20, -200]]];
export const stance = (x, y) => [x * 1.14, (y > -300 ? y * 0.4 : y + 180) * 1.14, 1.14];
// the hind end, in the figure's final units: two broad round-ended flippers joined at the root, lying flat
const FLIPPER = [[-44, -112, 1], [44, -112, 1], [58, -70], [128, -54], [216, -46], [276, -18], [272, 16], [226, 30], [140, 26], [64, 10], [0, -16, 1], [-64, 10], [-140, 26], [-226, 30], [-272, 16], [-276, -18], [-216, -46], [-128, -54], [-58, -70]];
function flippers(Q, edge) {
  Q.fill(FLIPPER, { ...edge, col: HIDE.base, col2: HIDE.lit, grad: [0, 10, 0, -90], hard: 0.8, shade: HIDE.dark, shadeW: 26 });
  Q.line([[0, -92], [0, -18]], [0, 9, 0], HIDE.dark);
  for (const s of [-1, 1]) for (const q of [[[96, -30], [180, -16], [244, 6]], [[76, -8], [130, 6], [180, 14]]]) Q.line(q.map(([x, y]) => [s * x, y]), [0, 6, 0], HIDE.dark);
}
// one outline round the whole of him, for the change from the pup and back
export const OUTLINE = [[0, -930], [110, -900], [170, -830], [190, -740], [300, -690], [420, -560], [440, -420], [430, -250], [340, -250], [300, -400], [280, -240], [330, -110], [400, 0], [250, 24], [90, 20], [0, -10], [-90, 20], [-250, 24], [-400, 0], [-330, -110], [-280, -240], [-300, -400], [-340, -250], [-430, -250], [-440, -420], [-420, -560], [-300, -690], [-190, -740], [-170, -830], [-110, -900]];
const TORSO = [[-100, -790, 1], [-214, -752], [-236, -672], [-166, -560], [-128, -450, 1], [0, -432], [128, -450, 1], [166, -560], [236, -672], [214, -752], [100, -790, 1], [0, -760]];
const tail = (t, wind, s) => { const f = (i) => 22 * Math.sin(t * 5 + i + s) * wind; return [[s * 86, -500, 1], [s * 150, -488], [s * (232 + f(1)), -330], [s * (318 + f(2)), -150 + f(3), 1], [s * (250 + f(2) * 0.6), -178], [s * (238 + f(4)), -88 + f(5), 1], [s * (180 + f(1) * 0.4), -200], [s * (132 + f(3)), -118 + f(6), 1], [s * 112, -300]]; };
const APRONQ = (t, wind) => { const f = (i) => 8 * Math.sin(t * 4 + i) * wind; return [[-120, -474, 1], [120, -474, 1], [146, -340], [164 + f(1), -176, 1], [80 + f(2), -196], [34 + f(3), -164, 1], [-30 + f(4), -194], [-166 + f(5), -168, 1], [-148, -340]]; };
// an arm of the small figure: shoulder, elbow, the fist's middle; the fist hangs along the forearm
function arm(P, Q, sh, elbow, hand, o) {
  const { rim, side, glow = 0, k = 0.6 } = o;
  const a = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]), wrist = [hand[0] - 62 * k * Math.cos(a), hand[1] - 62 * k * Math.sin(a)];
  limb(Q, sh, elbow, 66, 48, { rim, inkW: 6, lit: COAT.lit });
  limb(Q, elbow, wrist, 44, 38, { col: HIDE.base, shade: HIDE.dark, rim, inkW: 6, bulge: 0.34 });
  limb(Q, lerp2(elbow, wrist, -0.1), lerp2(elbow, wrist, 0.22), 55, 52, { col: COAT.lit, rim, inkW: 5, bulge: 0.02 });
  fist(P, { x: hand[0], y: hand[1], k, roll: a - 1.5708 + 3.1416, side, rim, glow });
}

// the small figure's arms by one number: -1 flung down, 0 at rest, 1 high over his head. They swing wide on the way, never through him
function reach(s, u, elbow, hand) {
  const to = u > 0 ? [[390, -860], [262, -1110]] : [[340, -560], [410, -330]], v = Math.min(1, Math.abs(u)), out = 150 * Math.sin(Math.PI * v) * (u > 0 ? 1 : 0.4);
  return [[mix(elbow[0], s * to[0][0], v) + s * out * 0.5, mix(elbow[1], to[0][1], v)], [mix(hand[0], s * to[1][0], v) + s * out, mix(hand[1], to[1][1], v)]];
}
// the smear of a swung fist: a tapered arc from where it was to where it is
function swing(Q, s, from, to, elbow, hand) {
  if (from === undefined || Math.abs(to - from) < 0.25) return;
  const path = Array.from({ length: 9 }, (_, i) => reach(s, mix(from, to, i / 8), elbow, hand)[1]);
  Q.line(path, [0, 70, 120], [2.2, 1.05, 0.22], { add: 0.5, soft: 30, a1: 0.55 });
  Q.line(path, [0, 10, 18], [2.6, 2.2, 1.3], { a1: 0.8 });
}

function figureBack(P, Q, t, o) {
  const { wind, rim, tilt = 0, clench = 0, raise = 0, smear } = o, side = Math.max(0.36, o.turn ?? 0), edge = { ink: INK, inkW: 6, rim, rimW: 14, tex: 0.35 }, sway = (q) => mane(t, wind * 2.6, o.lift ?? 0)(q);
  const flap = (i, a = 1) => wind * a * (11 * Math.sin(t * 7.3 + i * 1.7) + 6 * Math.sin(t * 4.1 + i));
  const coatQ = [[-112, -800, 1], [-226, -748], [-232, -660], [-168, -540], [-176, -440], [-262 + flap(1), -270], [-300 + flap(2, 2), -170 + flap(3), 1], [-196 + flap(4), -210], [-150 + flap(5), -160 + flap(6), 1], [-80, -240], [flap(7), -168 + flap(8), 1], [80, -240], [150 + flap(9), -160 + flap(10), 1], [196 + flap(11), -210], [300 + flap(12, 2), -170 + flap(13), 1], [262 + flap(14), -270], [176, -440], [168, -540], [232, -660], [226, -748], [112, -800, 1], [0, -780]];
  const arms = () => P.with(stance, () => {
    for (const s of [-1, 1]) {
      const c = s > 0 ? clench * (1 - Math.abs(raise)) : 0, e0 = [s * (292 + 40 * c), -580 - 40 * c], h0 = [s * (286 + 92 * c), -420 - 200 * c], [elbow, hand] = reach(s, raise, e0, h0);
      swing(Q, s, smear, raise, e0, h0);
      arm(P, Q, [s * 180, -720], elbow, hand, { rim, side: s, k: 0.6 + 0.14 * Math.max(c, Math.abs(raise)), glow: Math.max(c, Math.abs(raise)) });
    }
  });
  // planted: the shadow under him, then the same two flippers he stands on from the front
  Q.fill(ring(0, 22, 330, 0.13, 24), { col: "#0a0204", a1: 0.85, soft: 14 });
  P.with(stance, () => LEG.forEach((q) => Q.fill(q, { ...edge, col: HIDE.dark, shade: "#2a2026", shadeW: 40 })));
  if (Math.abs(raise) <= 0.2) arms();
  flippers(Q, edge);
  P.with(stance, () => {
    Q.fill(coatQ, { ...edge, col: COAT.base, col2: COAT.dark, grad: [90, -600, -90, -300], hard: 0.85, jag: 30, shade: COAT.dark, shadeW: 46 });
    // one hard highlight down the lit shoulder
    Q.fill([[108, -790, 1], [214, -742], [222, -672, 1], [178, -716], [112, -756]], { clip: coatQ, col: COAT.edge, a1: 0.9 });
    heartIron(Q, 0, -672, 34, { rim });
    for (const q of [[[0, -640], [-6, -380], [0, -110]], [[-80, -520], [-130, -320], [-200, -150]], [[84, -520], [132, -320], [206, -150]]]) Q.line(q, [0, 13, 0], COAT.lit, { clip: coatQ });
    rope(Q, [[-140, -468], [-40, -446], [60, -450], [140, -474]], 30, rim);
    rope(Q, [[150, -724], [60, -620], [-40, -550], [-120, -470]], 26, rim);
    coil(Q, -140, -476, 0.8, rim);
    // the mane seen from behind: it covers the whole skull
    const hk = 0.86;
    P.with(at(0, -746, hk, 640, 360), () => {
      const H = scaled(P, o.k * hk, 0.55), turned = Math.max(0, Math.min(1, ((o.turn ?? 0) - 0.5) / 0.35));
      // looking up sinks the crown into the shoulders
      P.with((x, y) => [x + side * 14, y + tilt * 34 * Math.max(0, Math.min(1, (420 - y) / 300))], () => {
        for (const x of [520, 760]) { // ears, their backs to us
          const q = [[x - 40, 150], [x - 32, 74], [x, 46], [x + 32, 74], [x + 40, 150]];
          H.fill(q, { col: "#857b7a", col2: "#aa9e99", grad: [x, 140, x, 50], ink: INK, inkW: 8, shade: "#5a5156", shadeW: 24, rim, rimW: 14, rimDir: [0.8, -0.6] });
        }
        const dome = [[640, 62], [722, 76], [778, 128], [796, 208], [800, 290], [834, 378], [884, 440, 1], [640, 486], [396, 440, 1], [446, 378], [480, 290], [484, 208], [502, 128], [558, 76]];
        H.fill(dome, { col: RUST.mid, col2: RUST.lit, grad: [640, 300, 690, 90], hard: 0.7, jag: 30, ink: INK, inkW: 7, shade: RUST.shade, shadeW: 50, rim, rimW: 20, rimDir: [0.8, -0.6], tex: 0.4 });
        const L = [[[648, 92], [586, 130], [[492, 250], [516, 168], [548, 244]], 62], [[640, 96], [724, 118], [[846, 246], [812, 156], [780, 262]], 74],
          [[636, 140], [578, 262], [[500, 420], [492, 326], [566, 386]], 90], [[662, 140], [736, 254], [[816, 436], [828, 330], [750, 392]], 96],
          [[642, 150], [622, 320], [[600, 506], [556, 436], [668, 470]], 112], [[656, 216], [702, 336], [[722, 488], [764, 432], [676, 446]], 70],
          [[628, 104], [650, 62], [[724, 40], [690, 30]], 38]];
        L.forEach((l, i) => lock(H, l, i % 3 === 0 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.lit, RUST.mid, RUST.shade], { sway, rim, inkW: 5, hi: i > 1 && i < 6 ? RUST.hi : null }));
        if (turned > 0) { // one edge of the face past the mane: brow, bridge, nose, chin
          const m = turned, q = [[776, 214], [796 + 14 * m, 244], [800 + 66 * m, 272], [802 + 86 * m, 296], [800 + 74 * m, 322], [798 + 22 * m, 346], [770, 366]];
          H.fill(q, { col: "#857b7a", col2: "#aa9e99", grad: [780, 330, 860, 260], shade: "#5a5156", shadeW: 24, rim, rimW: 14, rimDir: [0.9, -0.3] });
          H.line(q, [0, 8, 8, 8, 8, 8, 0], INK);
          H.fill(ring(792 + 80 * m, 288, 15 * m, 0.85), { col: "#241c22" });
          for (const dy of [0, 20]) H.line([[796 + 54 * m, 308 + dy], [820 + 90 * m, 312 + dy * 1.5], [836 + 122 * m, 326 + dy * 2]], [7 * m, 5 * m, 0], "#f6eee8");
        }
      });
    });
  });
  if (Math.abs(raise) > 0.2) arms();
}

// o: x, y (feet, sheet px), h (height in sheet px: about 0.93 h tall), wind, lift, yaw, pitch, roll, expression, glow, rim,
// brace (fists out at the sides); from behind turn (0..1 to his right), tilt (looks up), clench (the right fist), strike (0 = power stance with fist cocked high, 1 = fist on the heart; undefined = arms low), charge, crack, back, flat (silhouette)
export function figure(P, t, o = {}) {
  const { x = 640, y = 700, h = 640, wind = 1.2, rim = RIM, strike } = o, k = h / 1000;
  P.boil = Math.floor(t * 8) % 3;
  P.with(at(x, y, k), () => {
    const Q = scaled(P, k), power = o.expression === "power" || o.expression === "shout";
    if (o.back) return figureBack(P, Q, t, { ...o, wind, rim, k });
    const edge = { ink: INK, inkW: 6, rim, rimW: 13, tex: 0.3 };
    P.with(stance, () => { for (const s of [-1, 1]) {
      const T = tail(t, wind, s);
      Q.fill(T, { ...edge, col: COAT.base, col2: COAT.dark, grad: [s * 120, -420, s * 240, -140], hard: 0.8, jag: 30, shade: COAT.dark, shadeW: 30 });
      Q.line([[s * 108, -440], [s * 150, -260], [s * 150, -150]], [0, 9, 0], INK, { clip: T });
    }
    LEG.forEach((q) => Q.fill(q, { ...edge, col: HIDE.dark, shade: "#2a2026", shadeW: 40 })); });
    flippers(Q, edge);
    P.with(stance, () => {
    const A = APRONQ(t, wind);
    Q.fill(TORSO, { ...edge, col: COAT.base, col2: COAT.dark, grad: [90, -700, -90, -500], hard: 0.85, jag: 24, shade: COAT.dark, shadeW: 40 });
    Q.fill(A, { ...edge, col: APRON.lit, col2: APRON.base, grad: [60, -440, -40, -180], hard: 0.7, jag: 34, shade: APRON.dark, shadeW: 30 });
    for (const q of [[[-60, -460], [-90, -320], [-100, -196]], [[50, -450], [80, -330], [70, -210]], [[0, -380], [10, -190]]]) Q.line(q, [0, 11, 0], INK, { clip: A });
    Q.line([[-140, -200], [-30, -212], [60, -206], [150, -198]], [4, 6, 6, 4], APRON.edge, { clip: A });
    const bib = corners([[-92, -664], [92, -664], [116, -480], [-116, -480]]);
    for (const s of [-1, 1]) { Q.line([[s * 80, -656], [s * 104, -740], [s * 90, -786]], [40, 36, 30], INK); Q.line([[s * 80, -656], [s * 104, -740], [s * 90, -786]], [27, 24, 19], APRON.lit); }
    Q.fill(bib, { ...edge, col: APRON.lit, col2: APRON.base, grad: [40, -660, -30, -480], jag: 26, shade: APRON.dark, shadeW: 26, rimW: 9 });
    const V = [[-58, -784], [58, -784], [34, -706], [0, -668, 1], [-34, -706]];
    Q.fill(V, { col: LINEN.base, ink: INK, inkW: 5, shade: LINEN.dark, shadeW: 24 });
    rivet(Q, -80, -640, 13); rivet(Q, 80, -640, 13);
    const s = strike ?? -1, charge = o.charge ?? (s >= 1 ? 1 : power ? 0.5 : 0);
    heartIron(Q, 0, -590, 44, { charge, rim });
    rope(Q, [[-138, -490], [-40, -462], [60, -466], [136, -494]], 28, rim);
    rope(Q, [[-166, -722], [-110, -640], [-20, -530], [90, -478]], 24, rim);
    coil(Q, -176, -736, 0.7, rim);
    // one hard highlight on the lit side of the leather
    Q.fill([[150, -768, 1], [222, -712], [214, -656, 1], [192, -704], [146, -742]], { col: COAT.edge, a1: 0.95 });
    Q.line([[104, -650], [128, -500]], [0, 10, 0], COAT.edge);
    // head, mane and all, sunk a little into the collar
    const hk = 0.8, H = scaled(P, k * hk, 0.55), o2 = { ...o, t, wind, rim };
    Q.fill([[-110, -780], [-176, -872, 1], [-74, -812], [0, -798], [74, -812], [180, -878, 1], [110, -780], [0, -750]], { ...edge, col: COAT.dark, rimW: 12 });
    P.with(at(0, -762, hk, 640, 360), () => head(H, o2));
    for (const s of [-1, 1]) Q.fill([[s * 62, -722, 1], [s * 112, -782, 1], [s * 146, -748], [s * 120, -716, 1], [s * 146, -700, 1], [s * 16, -650, 1], [s * 40, -704]], { ...edge, col: COAT.lit, rimW: 9 });
    // iron cap on the near shoulder, then the arms over everything
    const cap = [[96, -752, 1], [136, -800], [220, -786], [262, -716, 1], [188, -734]];
    if (o.brace) {
      const raise = o.raise ?? 0;
      for (const d of [-1, 1]) {
        const e0 = [d * 372, -640], h0 = [d * 318, -500], [elbow, hand] = reach(d, raise, e0, h0);
        swing(Q, d, o.smear, raise, e0, h0);
        arm(P, Q, [d * 182, -718], elbow, hand, { rim, side: d, glow: power ? 0.7 : 0, k: 0.74 + 0.12 * Math.abs(raise) });
      }
    } else if (strike === undefined) {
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
  });
}

// HOARD's body in the head's own coordinates (chin at y 410): a stubby pup in an emerald key-robe, side-saddle on nothing, its tail for legs.
import { curve } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { ell, GEM, glint, GOLD, INK, key, limb, sharp, xf } from "./hoard-keys.js";
import { mitten, SKIN } from "./hoard-hands.js";

export const ROBE = { base: "#0b5939", lit: "#23ad6c", dark: "#063a26", deep: "#021a10", hi: "#8ff5bc" };
export const CREAM = { base: "#f3ead3", dark: "#cdb992" };

const cloth = (P, pts, rim, extra = {}) => P.fill(pts, { col: ROBE.base, col2: ROBE.dark, grad: [600, 520, 760, 780], ink: INK, inkW: 4.4, inkV: 0.7, tex: 0.3, shade: ROBE.dark, shadeW: 26, rim, rimW: 9, rimDir: [0.85, -0.52], ...extra });
const wave = (t, i, a = 9) => a * Math.sin(t * 2.4 + i * 1.3);

// the key pattern woven into a cloth: ring, shaft, two teeth in one stroke, on a staggered grid that follows the fall of the fold.
// Only glyphs on an edge are clipped: every clip is stored whole, and a robe's worth of them overflows the painter
function pattern(P, clip, [x0, y0, x1, y1], { gap = 74, ang = 0.35, size = 40, a1 = 0.85 } = {}) {
  const edge = curve(clip, true, 16);
  const inside = (x, y) => edge.reduce((hit, [ax, ay], i) => { const [bx, by] = edge[(i + 1) % edge.length]; return ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax) ? !hit : hit; }, false);
  for (let row = 0, y = y0; y < y1; y += gap * 0.8, row++) for (let x = x0 + (row % 2) * gap * 0.5; x < x1; x += gap) {
    const T = xf(x, y, size / 40, ang + (hash(x * 0.13 + y) - 0.5) * 0.5);
    const q = sharp([[0, -4], [-7, -8], [-7, -17], [0, -21], [7, -17], [7, -8], [0, -4], [0, 13], [9, 13], [9, 16], [0, 16], [0, 21], [10, 21]]).map(([u, v, k]) => [...T(u, v).slice(0, 2), k]);
    const n = [0, 3, 8, 12].filter((i) => inside(q[i][0], q[i][1])).length;
    if (n) P.line(q, [3.6, 3.6], GOLD.base, { clip: n < 4 ? clip : undefined, a1, wob: 0.3, step: 12 });
  }
}
// a gold hem with key-tooth meander running along it
function trim(P, path, w = 22, o = {}) {
  P.line(path, [w + 7, w + 7], INK, o);
  P.line(path, [w, w], GOLD.base, o);
  const c = curve(path, false, 9), teeth = [];
  for (let i = 1; i < c.length - 1; i++) { const [a, b] = [c[i - 1], c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, side = (Math.floor(i / 2) % 2 ? 1 : -1) * w * 0.22; teeth.push([c[i][0] - ((b[1] - a[1]) / l) * side, c[i][1] + ((b[0] - a[0]) / l) * side, 1]); }
  if (teeth.length > 1) P.line(teeth, [w * 0.13, w * 0.13], GOLD.deep, o);
  P.line(path.map(([x, y, c]) => [x - 2, y - w * 0.36, c]), [0, 2.6, 0], GOLD.hi, o);
}

// ---- behind everything: a short flare of the robe, lifted to the screen's left ---------------------------------------------------
export function robeBack(P, { t = 0, rim = "#ffcf66", wind = 1 }) {
  const w = (i, a = 12) => wave(t, i, a * wind);
  const q = [[540, 470], [460, 560], [380, 640], [280, 680 + w(1), 1], [330, 710 + w(2)], [230, 770 + w(3, 20), 1], [360, 770 + w(4)], [480, 750], [620, 640]];
  cloth(P, q, rim, { col: ROBE.dark, col2: ROBE.deep, rimDir: [-0.75, -0.66] });
  trim(P, [[284, 682 + w(1)], [332, 710 + w(2)], [236, 766 + w(3, 20)]], 10);
}

// ---- the tail that stands for legs. In the bust it curls to the screen's right; seated (o.seat) it hangs down that side --------
export function tail(P, { t = 0, rim = "#ffcf66", wind = 1, seat }) {
  const s = wave(t, 2, 14 * wind), up = (k) => s * k;
  const spine = seat ? [[660, 650, 250], [822, 752, 204], [950, 804, 146], [1016, 884 + up(0.3), 104]] : [[660, 640, 250], [790, 704, 200], [880, 720, 150], [944, 698 + up(0.2), 104]];
  const [ex, ey] = spine.at(-1);
  // the bare tail grows out of the robe's hem and carries the fluke
  const root = seat ? [ex - 2 + up(0.4), ey + 112] : [1028, 634 + up(0.4)];
  const stalk = limb(seat ? [[ex - 14, ey - 30, 84], [ex, ey + 48, 62], [root[0], root[1], 50]] : [[ex - 22, ey + 12, 90], [ex + 38, ey - 26, 66], [root[0], root[1], 54]]);
  const turn = seat ? 2.25 : 0, k = seat ? 1.12 : 1, c = Math.cos(turn) * k, n = Math.sin(turn) * k;
  const at = ([x, y, j = 0]) => { const u = x - 1022, v = y - 644; return [root[0] + u * c - v * n, root[1] + u * n + v * c, j]; };
  const fluke = [[996, 660], [990, 604], [958, 530, 1], [1012, 524], [1046, 566, 1], [1076, 542], [1136, 530, 1], [1114, 594], [1062, 636], [1038, 664]].map(at);
  const skin = { col: SKIN.lit, col2: SKIN.base, hard: 0.85, ink: INK, inkW: 4.4, tex: 0.2, shade: SKIN.dark, shadeW: 22, rim, rimW: 7, rimDir: [0.6, -0.8] };
  const grad = (x, y) => [x - 40, y - 40, x + 50, y + 50];
  P.fill(stalk, { ...skin, grad: grad(...root) });
  P.fill(fluke, { ...skin, grad: grad(...root) });
  for (const q of [[[1018, 630], [992, 580], [974, 546]], [[1032, 634], [1022, 584], [1012, 544]], [[1046, 636], [1076, 592], [1104, 556]], [[1050, 644], [1082, 620], [1102, 596]]]) P.line(q.map((p) => at(p).slice(0, 2)), [0, 4, 0], SKIN.deep, { clip: fluke });
  const q = limb(spine);
  cloth(P, q, rim, { grad: [760, 640, 840, 800] });
  P.fill(q, { col: ROBE.base, a1: 0, rim: ROBE.hi, rimW: 7, rimDir: [-0.4, -0.9] });
  pattern(P, q, seat ? [700, 660, 1060, 900] : [700, 650, 960, 790], { gap: 96, ang: -0.4, size: 42 });
  P.fill(seat ? [[640, 740], [770, 810], [900, 872], [970, 950], [900, 980], [640, 860]] : [[640, 740], [760, 768], [880, 764], [1040, 700], [1060, 760], [900, 830], [640, 830]], { clip: q, col: ROBE.deep, a1: 0.85 });
  P.line(seat ? [[690, 700], [840, 728], [950, 804], [1000, 884]] : [[700, 690], [820, 716], [930, 700], [960, 690]], [0, 11, 7, 0], ROBE.deep, { clip: q });
  // the gold hem closing round the root of the tail
  const [bx, by] = spine.at(-2), l = Math.hypot(ex - bx, ey - by), dx = (ex - bx) / l, dy = (ey - by) / l, w = spine.at(-1)[2] * 0.52;
  trim(P, [[ex - dy * w, ey + dx * w], [ex + dx * 18, ey + dy * 18], [ex + dy * w, ey - dx * w]], 20);
}

// ---- the chubby body: the robe open on a cream belly ----------------------------------------------------------------------------
const BODY = [[566, 410, 1], [504, 462], [456, 548], [438, 640], [466, 718], [540, 764], [640, 778], [756, 770], [824, 716], [842, 624], [806, 520], [752, 444], [714, 410, 1]];
const BELLY = [[548, 424], [640, 440], [732, 424], [716, 512], [682, 590], [640, 644, 1], [598, 590], [564, 512]];
export function torso(P, o = {}) {
  const { t = 0, rim = "#ffcf66", glow = 1 } = o;
  cloth(P, BODY, rim);
  P.fill(BODY, { col: ROBE.base, a1: 0, rim: ROBE.hi, rimW: 8, rimDir: [-0.95, -0.3] });
  pattern(P, BODY, [456, 520, 840, 770], { gap: 100, ang: 0.3, size: 46 });
  P.fill([[430, 640], [500, 700], [620, 736], [760, 728], [850, 660], [860, 800], [430, 800]], { clip: BODY, col: ROBE.deep, a1: 0.8 });
  P.fill(BELLY, { col: CREAM.base, col2: CREAM.dark, grad: [620, 520, 700, 610], hard: 0.8, ink: INK, inkW: 3, tex: 0.25 });
  P.fill([[548, 424], [640, 440], [732, 424], [726, 470], [640, 488], [554, 470]], { clip: BELLY, col: CREAM.dark, a1: 0.9 });
  for (let i = 0; i < 26; i++) { const x = 586 + 108 * hash(i + 4), y = 494 + 110 * hash(i + 40); P.line([[x, y], [x - 2, y + 8], [x + (640 - x) * 0.1, y + 17]], [0, 2.4, 0], i % 3 ? "#fffaf0" : CREAM.dark, { clip: BELLY }); }
  trim(P, [[560, 416], [566, 512], [598, 590], [642, 648], [700, 706]], 28);
  trim(P, [[720, 416], [716, 512], [682, 590], [646, 640]], 22);
  // two strings of gold on the belly, and one key
  for (const [i, [w, y0, y1]] of [[82, 452, 512], [92, 464, 556]].entries()) {
    const path = [[640 - w, y0], [640 - w * 0.6, (y0 + y1 * 2) / 3], [640, y1], [640 + w * 0.6, (y0 + y1 * 2) / 3], [640 + w, y0]];
    P.line(path, [11, 12, 11], INK); P.line(path, [6.5, 7.5, 6.5], i ? GOLD.lit : GOLD.base);
  }
  key(P, { x: 640, y: 570, len: 88, ang: 0.06 * Math.sin(t * 1.7), kind: 1, glow: 0.3 * glow });
}
// the sash and the keeper's ring of every key
export function sash(P, { t = 0, rim = "#ffcf66", glow = 1 }) {
  const q = [[446, 636], [530, 676], [640, 692], [756, 678], [838, 634], [838, 692], [756, 736], [640, 750], [526, 734], [446, 694]];
  P.fill(q, { col: GOLD.base, col2: GOLD.dark, grad: [640, 690, 640, 750], hard: 0.6, jag: 9, ink: INK, inkW: 4, rim, rimW: 7, clip: BODY });
  trim(P, [[450, 664], [530, 704], [640, 721], [756, 707], [836, 662]], 16, { clip: BODY });
  P.fill(ell(722, 716, 26, 30), { col: GOLD.lit, col2: GOLD.dark, grad: [722, 704, 722, 736], ink: INK, inkW: 3.4 });
  P.fill(ell(722, 716, 14, 18), { col: GEM.base, col2: GEM.dark, grad: [722, 712, 722, 730], ink: INK, inkW: 2 });
  glint(P, 715, 706, 13, glow);
  const sw = 0.09 * Math.sin(t * 2.2), ring = ell(546, 766, 40, 40, 0, 28).concat([[586, 766]]);
  for (let i = 0; i < 6; i++) { const a = 2.4 - i * 0.36 + sw * (1 + (i % 2)), x = 546 + 40 * Math.cos(a), y = 766 + 40 * Math.sin(a); key(P, { x: x - 10 * Math.sin(sw + (i - 2.5) * 0.19), y: y + 10, len: 76 + 28 * hash(i + 2), ang: (a - 1.57) * 0.75 + sw, kind: i, glow: 0.15 * glow }); }
  P.line(ring, [13, 13], INK); P.line(ring, [7.5, 7.5], GOLD.base); P.line(ring.slice(14, 25).map(([x, y]) => [x - 2, y - 2]), [0, 3, 0], GOLD.hi);
}
// the high collar the head sits in: no neck, two keyhole points
export function collar(P, { rim = "#ffcf66" } = {}) {
  for (const [i, m] of [(p) => p, flip].entries()) {
    const q = m([[646, 426, 1], [584, 420], [524, 392], [446, 330, 1], [458, 402], [508, 458], [574, 486], [646, 494, 1]]);
    cloth(P, q, rim, { col2: ROBE.deep, grad: [640 + (i ? 150 : -150), 360, 640 + (i ? 40 : -40), 490], rimDir: [i ? 0.9 : -0.9, -0.5] });
    P.fill(m([[466, 366], [524, 420], [584, 444], [646, 448], [646, 426], [584, 420], [524, 392]]), { clip: q, col: ROBE.deep });
    trim(P, m([[448, 334], [462, 402], [510, 454], [576, 482], [642, 490]]), 14);
    P.line(m([[450, 334], [524, 392], [584, 420], [644, 426]]), [3, 6, 5, 3], GOLD.base);
  }
  P.fill(ell(640, 490, 20, 24), { col: GOLD.lit, col2: GOLD.dark, grad: [640, 478, 640, 508], ink: INK, inkW: 3 });
  P.fill(ell(640, 490, 10, 14), { col: GEM.base, col2: GEM.dark, grad: [640, 484, 640, 500], ink: INK, inkW: 2 });
}

// ---- arms: a short wide sleeve, a gold cuff, a flipper --------------------------------------------------------------------------
function sleeve(P, spine, rim) {
  const q = limb(spine), [a, b, c] = spine;
  cloth(P, q, rim, { col: ROBE.base, col2: ROBE.dark, grad: [a[0], a[1], c[0], c[1] + 120] });
  P.fill(q, { col: ROBE.base, a1: 0, rim: ROBE.hi, rimW: 8, rimDir: [-0.95, -0.3] });
  pattern(P, q, [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))], { gap: 86, ang: 0.7, size: 36 });
  P.line([[a[0], a[1] + 26], [b[0] + 14, b[1] - 10], [c[0] + 24, c[1] + 40]], [0, 9, 0], ROBE.deep, { clip: q });
  // the cuff at the wrist
  const dx = c[0] - b[0], dy = c[1] - b[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, w = c[2] * 0.62, at = (u, v) => [c[0] + ux * u - uy * v, c[1] + uy * u + ux * v];
  P.fill(sharp([at(-20, -w), at(18, -w * 1.1), at(18, w * 1.1), at(-20, w)]), { col: GOLD.base, col2: GOLD.deep, grad: [...at(0, -w * 0.5), ...at(6, w * 0.8)], hard: 0.8, ink: INK, inkW: 3.4, rim: GOLD.lit, rimW: 4, rimDir: [-0.8, -0.6] });
  P.line([at(0, -w), at(5, 0), at(0, w)], [8, 9, 8], GEM.base);
}
// the screen's right arm lies along the tail, the flipper hanging loose
export function armRest(P, o = {}) {
  const { rim = "#ffcf66", glow = 1 } = o;
  sleeve(P, [[752, 500, 120], [858, 570, 112], [876, 648, 80]], rim);
  mitten(P, { x: 878, y: 660, s: 0.78, ang: Math.PI - 0.25, mirror: true, glow, rim });
}
// the screen's left arm. prop: elbow down, cheek on the flipper. ready / snap: raised. flick (o.flick 0..1): thrown forward.
// point: held out, wrist turned by o.twist. twirl: a ring of keys spinning off the tip
export function armUp(P, o = {}) {
  const { t = 0, rim = "#ffcf66", glow = 1, arm = "snap", flick = 0, twist = 0, jab = 0 } = o;
  if (arm === "prop") {
    // the elbow has a cushion to itself, floating where an elbow wants one
    const bob = wave(t, 1, 4) - 8, cushion = [[282, 668 + bob, 1], [330, 650 + bob], [400, 640 + bob], [468, 652 + bob], [506, 678 + bob, 1], [462, 704 + bob], [394, 712 + bob], [322, 702 + bob]];
    cloth(P, cushion, rim, { col: ROBE.lit, col2: ROBE.dark, grad: [390, 650, 400, 712] });
    trim(P, [[286, 670 + bob], [330, 690 + bob], [396, 697 + bob], [462, 690 + bob], [502, 678 + bob]], 10);
    for (const x of [282, 506]) { const y = (x < 400 ? 668 : 678) + bob; P.line([[x, y], [x + (x < 400 ? -10 : 10), y + 22], [x + (x < 400 ? -8 : 8), y + 44]], [6, 12, 0], GOLD.base); P.fill(ell(x, y, 10, 10), { col: GOLD.lit, ink: INK, inkW: 2.6 }); }
    // upper arm down to the elbow planted on the cushion, forearm up to the knuckles under the cheek
    sleeve(P, [[532, 490, 112], [356, 636 + bob, 116], [392, 612 + bob, 98]], rim);
    sleeve(P, [[356, 646, 92], [404, 612, 88], [450, 562, 76]], rim);
    return mitten(P, { x: 452, y: 552, s: 1.12, ang: 0.08, glow, rim });
  }
  if (arm === "flick") {
    const x = 380 - 140 * flick, y = 420 + 60 * flick;
    sleeve(P, [[532, 500, 124], [420 - 50 * flick, 540 + 10 * flick, 104], [x, y, 80]], rim);
    return mitten(P, { x, y: y - 8, s: 1.08, ang: -0.1 - 1.2 * flick, glow, rim, spark: flick > 0.5 ? 1.2 * (flick - 0.5) : 0 });
  }
  const x = arm === "point" ? 340 - 56 * jab : 372, y = arm === "point" ? 372 + 44 * jab : 420;
  sleeve(P, [[532, 500, 124], [404, 546, 104], [x, y, 80]], rim);
  mitten(P, { x, y: y - 8, s: 1, ang: (arm === "point" ? -0.65 - 0.5 * jab : -0.12) + 0.5 * twist, flat: Math.cos(twist * 1.25), glow: arm === "snap" ? 1.5 : glow, rim, spark: arm === "snap" ? glow : 0 });
  if (arm === "twirl") {
    const cx = x - 4, cy = y - 150, a0 = t * 7.5, ring = ell(cx + 36 * Math.cos(a0), cy + 36 * Math.sin(a0), 44, 44, 0, 26);
    for (let i = 0; i < 5; i++) { const a = a0 - i * 0.55, r = 92; key(P, { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), len: 90, ang: a - 1.57, kind: i, glow: 0.3, ink: 3 }); }
    P.line([...ring, ring[0]], [13, 13], INK); P.line([...ring, ring[0]], [8, 8], GOLD.base);
    const sweep = Array.from({ length: 16 }, (_, i) => { const a = a0 - 0.3 - i * 0.2; return [cx + 180 * Math.cos(a), cy + 180 * Math.sin(a)]; });
    P.line(sweep, [12, 0], [1.8, 1.4, 0.5], { add: 0.6, soft: 5, wob: 0 });
  }
}

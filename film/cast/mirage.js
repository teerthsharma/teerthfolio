// MIRAGE, the folder of rooms: the seal with very long black hair half tied in white cord, white layered robes with a vermilion
// lining, a black folding fan, heavy grey eyes.
import { CX, flip, hash, sealHead, turn, SKULL } from "./seal-head.js";
import { fan, fanHand, relaxedHand } from "./mirage-fan.js";
import { cel } from "./mirage-cel.js";

export const INK = "#0b090f";
export const VERMILION = "#e83b1c";
const VDARK = "#a51f10";
const HAIR = { base: "#0d0b12", lit: "#2a2734", line: "#4a4658", ring: "#a9a6b8", white: "#eceaf2" };
const ROBE = { lit: "#f4f2ee", mid: "#d3d1d6", shade: "#a3a1ae", deep: "#66636f" };
// the pup's own cream and blush, so the seal in the robes is the one that opened the film
export const FUR = { fur: "#ece6e2", dark: "#c7bfc1", light: "#f6f1ec", pale: "#fffaf4", ink: INK, nose: "#2b2930" };
export const BLUSH = "#f0998a";
const SIDES = [(p) => p, flip];
const SKIN = "#efe9e5";
const LIT = "#f5f0eb", SHADE = "#bbb3ba";

// scales the pen with the drawing, so a small figure keeps its shapes and a close one its weight
const inked = (P, ink, size) => ({
  fill: (pts, o = {}) => P.fill(pts, { ...o, inkW: (o.inkW ?? 0) * ink, shadeW: (o.shadeW ?? 10) * size, rimW: (o.rimW ?? 4) * ink, soft: (o.soft ?? 0) * size, jag: (o.jag ?? 0) * size }),
  line: (pts, w, col, o) => P.line(pts, w, col, o),
  with: (f, draw) => P.with(f, draw),
});

// what long hair does below the shoulders: stream -1..1 throws it left or right and lifts it, wind ripples it
const blow = (t, wind, stream, flare = 0) => (x, y) => {
  const m = Math.max(0, (y - 230) / 620);
  return [640 + (x - 640) * (1 + flare * m * m) + stream * 250 * m * m + wind * 15 * m * Math.sin(t * 2.3 + y * 0.009 + x * 0.012), y - Math.abs(stream) * 110 * m * m];
};

// ---- hair behind: one black fall, a loop tied high with white cord, the tail of the half tie ---------------------------------------
function backShape(L) {
  const y = (v) => 430 + (L - 430) * v;
  return [[628, 66], [566, 76], [518, 112], [488, 170], [476, 252], [468, 340], [452, y(0)], [436, y(0.34)], [420, y(0.7)], [406, y(1.02), 1], [446, y(0.8)], [458, y(1.1), 1], [492, y(0.78)], [524, y(0.97), 1], [556, y(0.7)], [600, y(0.86), 1], [642, y(0.66)], [690, y(0.93), 1], [724, y(0.72)], [770, y(1.08), 1], [790, y(0.8)], [838, y(0.98), 1], [850, y(0.64)], [838, y(0.34)], [826, y(0)], [812, 340], [804, 252], [792, 170], [760, 112], [706, 74]];
}
function hairBack(P, { t = 0, wind = 1, stream = 0, rim = "#cfd0dc", length = 940, flare = 0 }) {
  // thrown by the wind, the torn ends below would stretch into needles
  const shape = backShape(length).filter((p) => !(Math.abs(stream) > 0.4 && p[2]));
  P.with(blow(t, wind, stream, flare), () => {
    P.fill(shape, { z: -30, col: HAIR.base, col2: "#17141f", grad: [640, 250, 640, length], ink: INK, inkW: 4, inkV: 0.5, tex: 0.2, rim, rimW: 3.4, rimDir: [0.9, -0.3] });
    // the black fall needs its own edge against a black sky
    P.line([...shape, shape[0]], [2, 2], HAIR.line, { z: -30 });
    // straight hair: long parallel strokes, a few catching the light
    for (let i = 0; i < 34; i++) {
      const s = i % 2 ? 1 : -1, u = hash(i + 3), x = 640 + s * (96 + 84 * hash(i)), y0 = 200 + 160 * u, y1 = 500 + (length - 500) * (0.3 + 0.7 * hash(i + 9));
      const q = [[x - s * 12, y0], [x + s * (8 + 12 * u), (y0 + y1) / 2], [x + s * (14 + 30 * hash(i + 5)), y1]];
      P.line(q, [0, i % 5 ? 2.2 : 3.4, 0], i % 5 ? HAIR.lit : HAIR.line, { z: -30, clip: shape });
    }
    for (const s of [-1, 1]) {
      const x = (d) => 640 + s * d;
      P.fill([[x(140), 420], [x(158), 520], [x(172), 660], [x(166), 560], [x(178), 700], [x(190), 560], [x(172), 470]], { z: -30, clip: shape, col: HAIR.line, a1: 0.8 });
      P.line([[x(128), 150], [x(160), 250], [x(168), 420], [x(190), 600], [x(206), length - 60]], [0, 5, 3.2, 2.6, 0], rim, { z: -30, a1: 0.75, clip: shape });
    }
  });
}
const LOOP = [[666, 106], [626, 78], [616, 38], [644, 8], [700, 0], [744, 24], [752, 66], [720, 98]];
// the half tie: a tall loop of hair over the crown and the tail that falls from it
function knot(P, { t = 0, wind = 1, stream = 0, rim = "#cfd0dc" }) {
  const sway = (x, y) => { const m = Math.max(0, Math.hypot(x - 712, y - 82) - 40) / 260; return [x + wind * 9 * m * Math.sin(t * 2.7 + y * 0.02) + stream * 90 * m * m, y - Math.abs(stream) * 34 * m * m + wind * 5 * m * Math.cos(t * 2.1 + x * 0.015)]; };
  P.with(sway, () => {
    const tail = [[700, 72], [748, 44], [800, 52], [844, 92], [868, 160], [876, 250], [884, 340], [912, 432, 1], [868, 384], [866, 470, 1], [838, 372], [818, 420, 1], [820, 300], [806, 210], [782, 140], [742, 104], [708, 100]];
    P.fill(tail, { z: -20, col: HAIR.base, ink: INK, inkW: 4, rim, rimW: 4, rimDir: [0.9, -0.45] });
    P.line([[724, 74], [790, 72], [836, 130], [852, 240], [862, 350], [892, 414]], [0, 6, 4, 3, 2, 0], HAIR.ring, { z: -20, a1: 0.85, clip: tail });
    for (let i = 0; i < 9; i++) P.line([[718, 70 + i * 4], [786 + i * 2, 64 + i * 9], [826 + i * 4, 150 + i * 8], [838 + i * 6, 330 + i * 9]], [0, 1.8, 1.4, 0], i % 3 ? HAIR.lit : HAIR.line, { z: -20, clip: tail });
    const loop = LOOP;
    const hole = [[682, 80], [652, 62], [646, 40], [664, 26], [698, 22], [720, 36], [722, 60], [704, 80]];
    P.fill(loop, { z: -18, cut: hole, col: HAIR.base, ink: INK, inkW: 4, rim, rimW: 4, rimDir: [-0.3, -0.95] });
    P.line(hole.concat([hole[0]]), [3, 3], INK, { z: -18 });
    P.line([[636, 66], [628, 38], [650, 16], [700, 10], [734, 30]], [0, 5, 4.4, 3.4, 0], HAIR.ring, { z: -18, a1: 0.9 });
  });
}
// the cord: three turns round the root of the loop, a small bow, two long ends with tassels
function cord(P, { t = 0, wind = 1, stream = 0 }) {
  const white = "#f6f4f0", w = (i) => wind * 11 * Math.sin(t * 3.1 + i);
  for (let i = 0; i < 3; i++) { const q = [[650 + i * 5, 96 - i * 13], [690 + i * 3, 86 - i * 12], [730 - i * 2, 92 - i * 13]]; P.line(q, [13, 15, 13], INK, { z: -12 }); P.line(q, [7.6, 10, 7.6], white, { z: -12 }); }
  for (const s of [-1, 1]) { const q = [[716, 80], [716 + s * 30, 50 + w(s)], [716 + s * 44, 70 + w(s)], [718 + s * 6, 82]]; P.line(q, [11, 12, 11, 9], INK, { z: -11 }); P.line(q, [6, 7, 6, 4.6], white, { z: -11 }); }
  [[[718, 84], [780, 66], [818 + w(0), 112], [814 + w(1), 190], [852 + w(2), 262]], [[716, 90], [768, 106], [766 + w(3), 176], [798 + w(4), 232], [790 + w(5), 330]]].forEach((q, j) => {
    const p = q.map(([x, y], i) => [x + stream * 26 * i, y - Math.abs(stream) * 20 * i]), e = p.at(-1);
    P.line(p, [11, 10, 9, 8.4], INK, { z: -8 });
    P.line(p, [6.4, 5.6, 5, 4.6], white, { z: -8 });
    P.fill([[e[0] - 5, e[1] - 5], [e[0] + 7, e[1] - 5], [e[0] + 16 + 3 * j, e[1] + 38, 1], [e[0] + 6, e[1] + 28], [e[0] + 2, e[1] + 46, 1], [e[0] - 4, e[1] + 28], [e[0] - 13, e[1] + 36, 1]], { z: -8, col: white, ink: INK, inkW: 2.6, shade: ROBE.shade, shadeW: 10 });
  });
}
// hair that only a wind throws out: three tapered locks rooted at the crown, the light along the top one's upper edge only
function flyers(P, { t = 0, wind = 1, stream = 0, rim = "#cfd0dc", length = 940 }) {
  const k = Math.min(1, Math.abs(stream) * 1.3);
  if (k < 0.4) return;
  const d = Math.sign(stream), len = Math.min(1.2, length / 1000), w = (i) => wind * 17 * Math.sin(t * 2.6 + i * 1.7);
  const at = ([x, y, c], i) => [640 + d * (40 + (x - 40) * (x > 40 ? k * len : 1)), y + (x > 250 ? w(x * 0.006 + i * 2) : 0), c];
  // each lock: its upper edge out to the tip, then the way back
  const LOCKS = [
    [[[40, 200], [140, 270], [250, 400], [390, 480], [540, 668, 1]], [[380, 590], [240, 490], [120, 370], [40, 270]]],
    [[[30, 140], [170, 200], [310, 310], [480, 340], [690, 430, 1]], [[500, 420], [330, 390], [180, 300], [40, 220]]],
    [[[20, 90], [170, 108], [330, 190], [500, 212], [680, 172, 1]], [[520, 250], [350, 252], [200, 200], [50, 160]]],
  ];
  LOCKS.forEach(([top, back], i) => {
    const lock = [...top, ...back].map((p) => at(p, i));
    P.fill(lock, { z: -32, col: i === 1 ? "#14121b" : HAIR.base, ink: INK, inkW: 4 });
    for (const u of [0.35, 0.68]) {
      const q = [0, 1, 2, 3].map((n) => { const a = top[n], b = back[3 - n]; return at([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], i); });
      q.push(at(top[4], i));
      P.line(q, [0, 3, 3, 2, 0], HAIR.lit, { z: -32, clip: lock });
    }
  });
  P.line(LOCKS[2][0].map((p) => at(p, 2)), [0, 4.6, 4.6, 3, 0], rim, { z: -32, a1: 0.9 });
}

// ---- the face ---------------------------------------------------------------------------------------------------------------------
const MOODS = {
  calm: { raise: -3.5, iris: 13.5, grin: 0, brow: [[534, 166], [558, 154], [584, 153], [608, 162]], bw: [0, 5, 4, 1.4], shout: false, lit: 0, slant: 1.5 },
  power: { raise: -3.5, iris: 14, grin: 0, brow: [[534, 162], [558, 153], [586, 157], [610, 169]], bw: [0, 6, 5, 1.6], shout: false, lit: -1, slant: 2.5 },
  shout: { raise: 14, iris: 10.5, grin: 0, brow: [[532, 142], [562, 150], [590, 166], [616, 182]], bw: [0, 7, 9, 3], shout: true, lit: 0.4, slant: 9 },
};
function eyes(P, m, o) {
  const { glow = 0, look = [0, 0], shut = 0 } = o, lit = m.lit < 0 ? 0 : Math.max(glow, m.lit);
  const up = (y) => y + 3.5 - m.raise * 1.05, lid = (y) => up(y) + shut * (212 - up(y)), a = m.slant;
  const top = [[544, 199, 1], [555, lid(191) - a * 0.7], [573, lid(187)], [593, lid(190) + a * 0.7], [606, lid(197) + a], [615, 208, 1]];
  const white = [...top, [603, 213 + m.raise * 0.2], [584, 217 + m.raise * 0.35], [564, 215 + m.raise * 0.25], [551, 208]];
  for (const [side, M] of SIDES.entries()) {
    // one hard shadow under the brow
    P.fill(M([[538, 180], [562, 166], [596, 169], [620, 192], [614, 200], [594, lid(178) + a], [570, lid(174)], [548, lid(183) - a]]), { z: 12, col: SHADE });
    // the heavy upper lid
    P.fill(M([[544, 199, 1], [548, lid(181) - a], [570, lid(172)], [596, lid(176) + a], [612, lid(190) + a], [615, 208, 1], [594, lid(190) + a * 0.7], [573, lid(187)], [555, lid(191) - a * 0.7]]), { z: 14, col: "#77737f" });
    if (shut < 0.9) {
      const eye = M(white), c = M([[579, 198.5 - m.raise * 0.35]])[0], cx = c[0] + look[0] * 6, cy = c[1] + look[1] * 4, r = m.iris;
      P.fill(eye, { z: 14, col: "#f7f6f8", ink: INK, inkW: 1.8, wob: 0.3 });
      const ring = (rx, ry, dx = 0, dy = 0) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283; return [cx + dx + rx * Math.cos(a), cy + dy + ry * Math.sin(a)]; });
      const cl = { z: 14, clip: eye, wob: 0 };
      P.fill(ring(r, r * 1.12), { ...cl, col: "#3a3d48", col2: lit > 0.3 ? [1.25, 1.3, 1.45] : m.lit < 0 ? "#999dab" : "#b9bdc9", grad: [cx, cy - r * 0.3, cx, cy + r], hard: 0.35, ink: INK, inkW: 2.6 });
      P.fill(ring(r * 0.34, r * 0.42), { ...cl, col: "#0c0b11" });
      // at power the iris folds: a square inside a square, turned
      if (lit > 0.3) for (const [h, a] of [[0.78, 0.25], [0.56, 0.65], [0.36, 1.05]]) {
        const q = [0, 1, 2, 3, 4].map((i) => [cx + r * h * Math.cos(a + i * 1.5708), cy + r * h * Math.sin(a + i * 1.5708), 1]);
        P.line(q, [1.3, 1.3], [1.7, 1.75, 1.95], { ...cl, a1: lit, step: 40 });
      }
      P.fill(M(white), { ...cl, col: "#15121c", a1: 0.6, clip: M([[540, lid(176)], [620, lid(176)], [615, lid(199) + a], [573, lid(194)], [544, lid(201)]]) });
      P.fill(ring(r * 0.24, r * 0.24, -r * 0.42, r * 0.02), { ...cl, col: [1.6, 1.6, 1.65] });
      if (m.lit >= 0) P.fill(ring(r * 0.12, r * 0.12, r * 0.4, r * 0.55), { ...cl, col: [1.3, 1.3, 1.4] });
      if (lit > 0.3) P.fill(ring(r * 2.6, r * 1.7), { z: 14, col: [0.2 * lit, 0.21 * lit, 0.26 * lit], add: 1, soft: r * 1.5, wob: 0 });
      P.line(M([[553, 211], [568, 217], [586, 219], [604, 214]]), [0, 2, 2.4, 0], INK, { z: 14, a1: 0.85 });
    }
    // the lash: thick, flat, with a long flick at the outer corner
    P.line(M([[530, 205], [540, 200], [551, lid(192.5) - a * 0.7], [573, lid(187)], [593, lid(190) + a * 0.7], [606, lid(197) + a], [616, 209]]), [0, 3.4, 7.4, 8, 7, 5.4, 1.4], INK, { z: 16 });
    P.line(M([[546, 197], [534, 193], [526, 186]]), [3.6, 2.4, 0], INK, { z: 16 });
    P.line(M([[548, lid(178)], [570, lid(171)], [594, lid(174)], [611, lid(186)]]), [0, 2.2, 2.4, 0], INK, { z: 14, a1: 0.85 });
    if (!m.shout) P.line(M([[554, 230], [574, 234], [596, 229]]), [0, 1.6, 0], INK, { z: 14, a1: 0.45 });
    P.line(M(m.brow), m.bw, side ? "#1a1722" : HAIR.base, { z: 18 });
    if (m.shout) P.line(M([[622, 160], [628, 176], [626, 190]]), [0, 3, 0], INK, { z: 18 });
  }
}
function shoutMouth(P) {
  const maw = [[584, 291, 1], [612, 299], [640, 291, 1], [668, 299], [696, 291, 1], [690, 322], [668, 350], [640, 360], [612, 350], [590, 322]];
  P.fill(maw, { z: 24, col: "#22090b", ink: INK, inkW: 4 });
  P.fill([[606, 336], [640, 326], [674, 336], [668, 356], [640, 364], [612, 356]], { z: 24, clip: maw, col: "#8c4a50", col2: "#5d262c", grad: [640, 330, 640, 362] });
  P.fill([[588, 290, 1], [692, 290, 1], [686, 303], [674, 302], [669, 318, 1], [662, 303], [640, 305], [618, 303], [611, 318, 1], [606, 302], [594, 303]], { z: 26, clip: maw, col: "#eeeaea", ink: INK, inkW: 1.8 });
  P.fill([[608, 352], [614, 340, 1], [621, 349], [640, 350], [659, 349], [666, 340, 1], [672, 352], [660, 366], [620, 366]], { z: 26, clip: maw, col: "#e0dbdc", ink: INK, inkW: 1.8 });
  P.line([[592, 334], [612, 356], [640, 366], [668, 356], [688, 334]], [0, 4, 4.5, 4, 0], INK, { z: 24 });
}

// ---- hair in front: a parted curtain to each side, straight locks to the chest cut blunt -------------------------------------------
const CURTAIN_L = [[616, 90], [574, 84], [530, 104], [498, 146], [482, 210], [478, 292], [486, 372], [500, 452, 1], [504, 368], [516, 306], [522, 250], [534, 204], [532, 232, 1], [546, 190], [566, 166], [590, 148], [586, 170, 1], [608, 136], [618, 108, 1]];
const CURTAIN_R = [[612, 90], [660, 78], [722, 94], [772, 134], [800, 200], [806, 286], [798, 372], [782, 462, 1], [778, 370], [766, 304], [758, 246], [748, 206], [742, 238, 1], [730, 190], [706, 172], [678, 160], [688, 188, 1], [650, 146], [624, 116], [614, 102, 1]];
const LOCK_L = [[500, 188], [526, 198], [512, 270], [514, 350], [532, 440], [546, 520], [548, 598, 1], [538, 584, 1], [532, 606, 1], [522, 588, 1], [512, 604, 1], [502, 584, 1], [488, 494], [474, 390], [478, 280]];
const LOCK_R = [[754, 198], [782, 188], [804, 280], [808, 390], [794, 500], [786, 566, 1], [776, 548, 1], [768, 572, 1], [758, 554, 1], [748, 566, 1], [736, 490], [762, 370], [766, 280]];
function hairFront(P, { t = 0, wind = 1, stream = 0, rim = "#cfd0dc" }) {
  const o = { col: HAIR.base, ink: INK, inkW: 3.6, inkV: 0.5, tex: 0.15 };
  for (const [j, q] of [LOCK_L, LOCK_R].map((l, j) => l.map(([x, y, c]) => [x + (j ? 30 : -30), y, c])).entries()) P.with(blow(t + j, wind * 0.8, stream * 0.6), () => {
    P.fill(q, { ...o, z: 2 });
    const x = j ? 796 : 488, s = j ? 1 : -1;
    for (let i = 0; i < 7; i++) P.line([[x - 14 + i * 4.6, 220 + 30 * hash(i + j)], [x - 16 + i * 5.4 + s * 6, 400], [x - 12 + i * 5 + s * 4, 560 + 26 * hash(i + 7)]], [0, i % 3 ? 1.3 : 2.4, 0], i % 3 ? HAIR.lit : HAIR.line, { z: 2, clip: q });
    P.line([[x + s * 13, 240], [x + s * 15, 380], [x + s * 17, 530]], [0, 3.4, 0], rim, { z: 2, clip: q, a1: 0.8 });
    P.fill([[x - 30, 330], [x - 10, 352], [x - 4, 336], [x + 6, 362], [x + 12, 338], [x + 30, 346], [x + 30, 322], [x + 8, 310], [x - 30, 316]], { z: 2, clip: q, col: HAIR.line, a1: 0.85 });
  });
  for (const [j, q] of [CURTAIN_L, CURTAIN_R].entries()) {
    P.fill(q, { ...o, z: 24 });
    const s = j ? 1 : -1, x0 = 612;
    // strands fan from the parting down each curtain
    for (let i = 0; i < 9; i++) {
      const u = i / 8, p = j ? [[x0 + 4, 94 + u * 16], [690 + 54 * u - 20 * u * u, 108 + 66 * u], [744 + 44 * (1 - u) - 6, 190 + 50 * u], [760 + 36 * (1 - u), 400 - 60 * u]] : [[x0 - 2, 94 + u * 14], [568 - 40 * u + 20 * u * u, 100 + 66 * u], [534 - 34 * (1 - u), 190 + 44 * u], [512 - 26 * (1 - u), 400 - 70 * u]];
      P.line(p, [0, i % 3 ? 1.4 : 2.6, i % 3 ? 1.2 : 2, 0], i % 3 ? HAIR.lit : HAIR.line, { z: 24, clip: q });
    }
    P.line(j ? [[660, 84], [730, 100], [780, 160], [800, 250], [800, 350]] : [[572, 90], [528, 112], [498, 164], [486, 250], [488, 340]], [0, 4.5, 4, 3, 0], rim, { z: 24, clip: q, a1: 0.7 });
    // the ring of light on straight black hair: thin slivers lying along the strands, in clumps, never a solid band
    for (let i = 0; i < 44; i++) {
      const r = hash(i * 3 + j * 50), x = 8 + i * 3.8 + 2 * r, u = x / 176;
      if ((i % 11 === 7) || (i % 11 === 8)) continue;
      const y = 114 + 74 * u * u + 7 * Math.sin(i * 0.9), len = (8 + 26 * hash(i + j * 9)) * (i % 4 ? 0.7 : 1.15), lean = 0.12 + 0.62 * u;
      P.line([[640 + s * x, y - len * 0.3], [640 + s * (x + len * lean), y + len * 0.7]], [0, i % 4 ? 2.4 : 4, 0], i % 4 ? HAIR.ring : HAIR.white, { z: 24, clip: q, wob: 0.3 });
    }
  }
  // strays: the parting's one long strand between the eyes, and a few lifted by the air
  const w = (i) => wind * 4 * Math.sin(t * 3.4 + i);
  P.line([[612, 96], [630, 134], [632 + w(0) * 0.4, 170], [624 + w(1) * 0.4, 202]], [9, 7, 3.6, 0], INK, { z: 30 });
  P.line([[622, 96], [654, 126], [664 + w(2) * 0.4, 158]], [6, 4, 0], INK, { z: 28 });
  for (let i = 0; i < 10; i++) {
    const s = i % 2 ? 1 : -1, u = hash(i + 40), x = 640 + s * (70 + 70 * u), y = 92 + 90 * u * u;
    P.line([[x, y], [x + s * (40 + 20 * hash(i)) + stream * 20, y + 10 + 60 * u], [x + s * (52 + 34 * hash(i + 2)) + stream * 60 + w(i), y + 90 + 130 * hash(i + 4)]], [1.8, 1.4, 0], i % 4 ? INK : HAIR.line, { z: 20 });
  }
}

const chubby = (x, y) => [640 + (x - 640) * (1 + 0.17 * Math.exp(-(((y - 302) / 64) ** 2))), y];
function blush(P) {
  for (const M of SIDES) {
    P.fill(M(Array.from({ length: 12 }, (_, i) => [537 + 27 * Math.cos((i / 12) * 6.283), 262 + 14 * Math.sin((i / 12) * 6.283)])), { z: 24, col: BLUSH, a1: 0.6, soft: 7, wob: 0 });
    for (const x of [524, 537, 550]) P.line(M([[x + 4, 256], [x - 4, 270]]), [0, 2.2, 0], "#c9574a", { z: 24, a1: 0.85 });
  }
}

// skull, face, front hair. o: t, mood ('calm' | 'power' | 'shout'), glow, rim, wind, stream, look [x, y] -1..1, shut 0..1
function face(P, o) {
  const m = MOODS[o.mood ?? "calm"];
  P.with(chubby, () => sealHead(cel(P, { lit: LIT, shade: SHADE, rim: o.rim, quiet: true }), { t: o.t ?? 0, pal: FUR, four: false, open: 0, low: 0, grin: m.grin, brow: -8 }));
  blush(P);
  eyes(P, m, o);
  if (m.shout) shoutMouth(P);
  hairFront(P, o);
}

// The head alone with all its hair. o: face's options and yaw, pitch, roll, dx, dy, length (where the hair ends)
export function head(P, o = {}) {
  P.with(turn(o), () => {
    if (o.back !== false) { flyers(P, o); hairBack(P, o); knot(P, o); cord(P, o); }
    face(P, o);
  });
}

// ---- the bust ---------------------------------------------------------------------------------------------------------------------
// a room inside a room inside a room: the sign on the fan, and on the robe
const crest = (P, x, y, r, a) => [1, 0.68, 0.38].forEach((h, i) => {
  const c = Math.cos(a) * r * h, d = Math.sin(a) * r * h, m = y + r * 0.16 * i;
  P.line([[x - c + d, m - d - c, 1], [x + c + d, m + d - c, 1], [x + c - d, m + d + c, 1], [x - c - d, m - d + c, 1], [x - c + d, m - d - c, 1]], [4.4 - i, 4.4 - i], INK, { step: 40 });
});
const ribbon = (P, q, o) => { P.fill(q, { col: VERMILION, col2: VDARK, grad: [640, 430, 640, 720], ink: INK, inkW: 2.6, tex: 0.15, ...o }); };
function robeBust(P, { t = 0, wind = 1, rim = "#ffffff" }) {
  const w = (i) => wind * 3 * Math.sin(t * 2 + i);
  const cloth = { col: ROBE.lit, ink: INK, inkW: 4, inkV: 0.7, tex: 0.18, shade: ROBE.shade, shadeW: 30 };
  const body = [[584, 380], [520, 400], [452, 426], [412, 462], [384, 540], [366, 650], [348, 780, 1], [932, 780, 1], [914, 650], [896, 540], [868, 462], [828, 426], [760, 400], [696, 380], [640, 410]];
  P.fill(body, { ...cloth, col: ROBE.mid });
  // the V at the throat: fur, then the collars crossing, right side over left
  P.fill([[590, 384], [690, 384], [668, 450], [640, 506], [612, 450]], { col: SHADE });
  P.fill([[560, 390], [592, 380], [606, 430], [660, 540], [646, 606], [610, 540], [580, 456]], cloth);
  ribbon(P, [[590, 382, 1], [604, 382, 1], [626, 448], [668, 526], [662, 542, 1], [612, 452]]);
  P.fill([[720, 390], [688, 380], [672, 432], [628, 520], [570, 610], [540, 690], [592, 702], [640, 614], [690, 520], [718, 448]], cloth);
  ribbon(P, [[690, 381, 1], [674, 382, 1], [656, 434], [612, 518], [556, 604], [528, 686, 1], [544, 690, 1], [576, 610], [630, 522], [674, 436]]);
  P.line([[708, 400], [692, 464], [648, 548], [596, 626], [572, 690]], [0, 3.4, 3, 2, 0], INK);
  P.line([[584, 396], [600, 460], [636, 530]], [0, 2.4, 0], INK, { a1: 0.8 });
  // folds of the under robe
  for (const [i, q] of [[[612, 620], [604, 660], [590, 700]], [[660, 590], [668, 650], [662, 716]], [[636, 650], [632, 700], [640, 744]], [[706, 508], [718, 590], [706, 660]]].entries()) P.line(q.map(([x, y]) => [x + w(i), y]), [0, 3.4, 0], INK, { a1: 0.85 });
  P.fill([[660, 560], [730, 470], [770, 640], [750, 700], [690, 700], [640, 650]], { col: ROBE.shade, a1: 0.75, clip: body });
  // the black sash and its white cord
  const sash = [[500, 672], [580, 690], [700, 690], [790, 668], [798, 752], [700, 772], [580, 772], [494, 752]];
  P.fill(sash, { col: "#131118", ink: INK, inkW: 4, rim: "#8f8d9c", rimW: 4, rimDir: [0, -1] });
  P.line([[496, 712], [580, 728], [640, 732], [700, 728], [796, 708]], [12, 12, 12], INK);
  P.line([[496, 712], [580, 728], [640, 732], [700, 728], [796, 708]], [7, 7, 7], ROBE.lit);
  for (const s of [-1, 1]) { const q = [[640, 732], [640 + s * 34, 712 + w(s)], [640 + s * 46, 736], [640 + s * 6, 736], [640 + s * 30 + w(s + 2), 800]]; P.line(q, [9, 9, 9], INK); P.line(q, [5, 5, 5], ROBE.lit); }
  // the over robe, worn open and low on the shoulders: its turned edge shows the one vermilion lining
  for (const [j, M] of SIDES.entries()) {
    const over = M([[566, 394], [500, 402], [430, 430], [384, 470], [350, 540], [322, 640], [296, 780, 1], [516 - j * 6, 780, 1], [508, 690], [520, 600], [540, 500]]);
    P.fill(over, { ...cloth, shadeW: 44, rim, rimW: 6, rimDir: [j ? 0.9 : -0.9, -0.45] });
    const lapel = M([[564, 394, 1], [590, 400], [576, 470], [552, 530], [548, 610], [552, 700], [560, 780, 1], [512 - j * 6, 780, 1], [506, 690], [518, 600], [538, 500]]);
    ribbon(P, lapel, { inkW: 3.6, shade: VDARK, shadeW: 20 });
    crest(P, j ? 852 : 430, 556, 30, j ? 0.2 : -0.2);
    P.line(M([[584, 410], [568, 476], [545, 536], [540, 620], [546, 720]]), [0, 3, 3, 2, 0], "#ff8a62", { a1: 0.9 });
    P.line(M([[566, 394], [540, 500], [520, 600], [508, 690], [514, 770]]), [3, 5, 5, 4, 3], INK);
    // shadow of the hair on the shoulder, and the folds
    P.fill(M([[500, 402], [552, 398], [540, 470], [524, 560], [500, 620], [490, 520]]), { col: ROBE.shade, clip: over });
    P.fill(M([[360, 560], [420, 520], [470, 530], [430, 544], [396, 590], [372, 680], [350, 780], [330, 780]]), { col: ROBE.shade, clip: over });
    P.fill(M([[444, 590], [470, 640], [470, 780], [430, 780], [446, 690]]), { col: ROBE.shade, clip: over });
    P.fill(M([[456, 640], [468, 690], [466, 780], [450, 780]]), { col: ROBE.deep, clip: over });
    for (const [i, q] of [[[470, 432], [420, 470], [392, 520], [384, 580]], [[388, 560], [378, 640], [350, 720]], [[500, 470], [470, 520], [452, 596], [458, 690]], [[404, 640], [420, 700], [414, 780]], [[350, 640], [344, 690], [316, 760]]].entries()) P.line(M(q.map(([x, y]) => [x + w(i), y])), [0, 4.2, 3, 0], INK, { clip: over });
  }
}

// the sleeve a bust's hand comes out of: white, the lining turned at its mouth
function cuff(P, outer, mouth) {
  P.fill(outer, { col: ROBE.lit, ink: INK, inkW: 4, shade: ROBE.shade, shadeW: 34, tex: 0.18 });
  ribbon(P, mouth, { inkW: 3 });
  const [a, b, c, d, e, f] = outer, at = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  P.fill([at(f, b, 0.25), at(f, c, 0.7), at(e, d, 0.55), e, f], { col: ROBE.shade, clip: outer });
  P.line([f, at(f, c, 0.55), at(e, d, 0.6)], [0, 4, 0], INK);
  P.line([at(a, b, 0.6), at(b, c, 0.7), at(c, d, 0.6)], [0, 3, 0], INK);
  P.line([at(a, f, 0.7), at(f, e, 0.5)], [0, 3.6, 0], INK);
}

function bustCollar(P) {
  for (const M of SIDES) {
    P.fill(M([[530, 386, 1], [552, 358, 1], [596, 386], [650, 434], [694, 488, 1], [668, 506, 1], [628, 462], [568, 414]]), { col: ROBE.lit, ink: INK, inkW: 4, shade: ROBE.shade, shadeW: 14 });
    ribbon(P, M([[555, 362, 1], [598, 390], [652, 438], [692, 486, 1], [684, 492, 1], [640, 446], [590, 400], [550, 370, 1]]), { inkW: 2.4 });
  }
}

// Head, shoulders and chest. o: head's options plus fan: 'none' | 'chest' (shut, in hand) | 'veil' (open over the muzzle) |
// 'side' (open, held out beside the face); open 0..1 the fan's spread
export function bust(P, o = {}) {
  const { t = 0, dy = 0, open = 1, glow = 0 } = o, breathe = dy + 1.2 * Math.sin(t * 1.9), at = turn({ ...o, dy: breathe });
  P.with(at, () => { flyers(P, o); hairBack(P, o); knot(P, o); cord(P, o); });
  P.with((x, y) => [x + (o.dx ?? 0), y + breathe * 0.5], () => robeBust(P, o));
  P.with(at, () => face(P, o));
  P.with((x, y) => [x + (o.dx ?? 0), y + breathe * 0.5], () => bustCollar(P));
  const prop = o.fan ?? "none";
  if (prop === "chest") P.with((x, y) => [x + (o.dx ?? 0), y - 58], () => {
    fan(P, { x: 668, y: 596, r: 196, dir: -2.3, open: 0 });
    fanHand(P, { x: 668, y: 596, k: 1.2, a: -0.75, flip: true });
    // the sleeve closes over the wrist from the lower edge, its lining turned at the mouth
    cuff(P, [[748, 618], [836, 656], [920, 750], [940, 860, 1], [660, 860, 1], [686, 672]], [[686, 672], [748, 618], [770, 638], [708, 694]]);
  });
  else if (prop === "veil") {
    cuff(P, [[600, 590], [662, 584], [690, 660], [706, 790, 1], [520, 790, 1], [560, 660]], [[598, 592], [662, 586], [664, 608], [596, 614]]);
    fan(P, { x: 640, y: 512 + breathe * 0.5, r: 270, dir: -Math.PI / 2, open: 0.86 * open, glow });
    fanHand(P, { x: 640, y: 512 + breathe * 0.5, k: 1.25, a: -0.3 });
  } else if (prop === "side") {
    cuff(P, [[932, 586], [990, 596], [1062, 668], [1100, 790, 1], [770, 790, 1], [884, 668]], [[930, 588], [990, 598], [984, 626], [922, 612]]);
    fan(P, { x: 920, y: 546, r: 290, dir: -1.12, open, glow });
    fanHand(P, { x: 920, y: 546, k: 1.35, a: -0.5, flip: true });
  }
}

// ---- the whole figure -------------------------------------------------------------------------------------------------------------
// drawn standing on (640, 700), 700 tall with the loop; HEAD_K shrinks the shared head onto the neck at (640, 172)
const HEAD_K = 0.49;
const SKIRT = [[606, 186], [674, 186], [698, 214], [694, 280], [684, 330], [704, 420], [734, 540], [772, 640], [806, 694, 1], [756, 700], [704, 690], [650, 702], [590, 692], [530, 704], [474, 694, 1], [520, 634], [552, 540], [576, 420], [596, 330], [586, 280], [582, 214]];

function skirt(P, { t = 0, wind = 1, stream = 0, rim = "#ffffff" }) {
  const sway = (x, y) => { const m = Math.max(0, (y - 340) / 360); return [x + wind * 9 * m * m * Math.sin(t * 2.1 + y * 0.02 + x * 0.015) + stream * 70 * m * m * m, y]; };
  P.with(sway, () => {
    P.fill(SKIRT, { col: ROBE.lit, ink: INK, inkW: 4.4, inkV: 0.7, tex: 0.18, shade: ROBE.shade, shadeW: 26, rim, rimW: 5 });
    // the front opens on a dark under skirt between two vermilion edges
    P.fill([[640, 334], [658, 440], [684, 570], [704, 692], [650, 704], [590, 694], [610, 560], [626, 440]], { col: "#2a2732", col2: "#121017", grad: [640, 400, 640, 700], ink: INK, inkW: 3 });
    for (const q of [[[628, 460], [618, 580], [610, 690]], [[648, 470], [660, 590], [668, 694]], [[638, 500], [638, 600], [640, 698]]]) P.line(q, [0, 3, 2], "#06050a");
    ribbon(P, [[640, 332], [656, 420], [682, 540], [712, 640], [726, 690, 1], [700, 692, 1], [684, 620], [662, 520], [644, 420], [634, 340]]);
    ribbon(P, [[640, 332], [626, 440], [608, 560], [592, 660], [588, 694, 1], [564, 696, 1], [574, 640], [594, 540], [616, 430], [632, 340]]);
    P.fill([[588, 344], [576, 440], [552, 550], [514, 650], [478, 694], [540, 690], [556, 620], [580, 520], [596, 430]], { col: ROBE.shade, clip: SKIRT });
    P.fill([[674, 350], [690, 440], [716, 540], [756, 640], [790, 692], [740, 694], [724, 620], [700, 520], [684, 440]], { col: ROBE.shade, clip: SKIRT });
    P.fill([[700, 470], [724, 560], [756, 650], [764, 694], [742, 694], [736, 620]], { col: ROBE.deep, clip: SKIRT });
    for (const [q, w] of [[[[596, 352], [578, 470], [544, 590], [502, 684]], 4], [[[610, 360], [600, 460], [576, 580], [548, 690]], 3], [[[680, 356], [700, 450], [736, 570], [786, 684]], 4], [[[668, 400], [690, 500], [710, 600], [740, 690]], 2.6], [[[560, 540], [544, 620], [522, 690]], 2.4]]) P.line(q, [0, w, w * 0.7, 0], INK);
    // white feet under the hem
    for (const x of [606, 668]) P.fill([[x - 20, 696], [x - 6, 688], [x + 14, 690], [x + 22, 702], [x - 18, 705]], { col: ROBE.mid, ink: INK, inkW: 2.6 });
  });
}
// drawn over the chin, so the head sits down in the collar with no neck column
function collarFront(P) {
  const o = { col: ROBE.lit, ink: INK, inkW: 2.6, shade: ROBE.shade, shadeW: 6 };
  for (const M of SIDES) {
    P.fill(M([[591, 190, 1], [600, 177, 1], [618, 188], [642, 210], [662, 235, 1], [651, 247, 1], [627, 222], [604, 205]]), o);
    P.line(M([[601, 180], [619, 191], [642, 213], [659, 236]]), [2.4, 4.6, 4.6, 2.4], VERMILION);
  }
}
function collar(P) {
  P.fill([[606, 186], [620, 176], [640, 212], [676, 268], [694, 306], [676, 310], [648, 266], [624, 238]], { col: ROBE.mid, ink: INK, inkW: 1.6 });
  ribbon(P, [[619, 176, 1], [627, 176, 1], [640, 204], [660, 240], [655, 248, 1], [634, 210]]);
  P.fill([[674, 186], [660, 176], [646, 206], [612, 262], [592, 312], [618, 316], [642, 268], [668, 222]], { col: ROBE.mid, ink: INK, inkW: 1.6, shade: ROBE.shade, shadeW: 9 });
  ribbon(P, [[661, 176, 1], [653, 176, 1], [640, 204], [604, 262], [584, 308, 1], [592, 312, 1], [616, 264], [646, 208]]);
  const sash = [[592, 304], [640, 310], [690, 304], [694, 342], [640, 350], [586, 342]];
  P.fill(sash, { col: "#131118", ink: INK, inkW: 3.4, rim: "#8f8d9c", rimW: 3, rimDir: [0, -1] });
  P.line([[588, 322], [640, 330], [692, 322]], [6, 6, 6], INK); P.line([[588, 322], [640, 330], [692, 322]], [3.4, 3.4, 3.4], ROBE.lit);
}
const cordEnds = (P, t, wind, stream) => {
  for (const s of [-1, 1]) { const w = wind * 7 * Math.sin(t * 3 + s), q = [[640, 330], [640 + s * 10 + stream * 14, 372], [640 + s * 6 + w + stream * 40, 420], [640 + s * 16 + w * 1.5 + stream * 74, 456 - Math.abs(stream) * 16]]; P.line(q, [6.6, 6, 5.4], INK); P.line(q, [3.8, 3.4, 3], ROBE.lit); }
};

// a sleeve: the white outside, the vermilion seen inside its mouth and along its lower edge
function sleeve(P, outer, lining, folds, o) {
  const { rim = "#ffffff" } = o;
  P.fill(outer, { col: ROBE.lit, ink: INK, inkW: 4.4, inkV: 0.7, tex: 0.18, shade: ROBE.shade, shadeW: 24, rim, rimW: 5 });
  for (const q of lining) ribbon(P, q, { inkW: 3, shade: VDARK, shadeW: 12 });
  for (const [q, c] of folds.shade) P.fill(q, { col: c === 2 ? ROBE.deep : ROBE.shade, clip: outer });
  for (const q of folds.ink) P.line(q, [0, 3.6, 2.4, 0], INK, { clip: outer });
}

function standArms(P, o) {
  const { t = 0, wind = 1 } = o, w = wind * 4 * Math.sin(t * 2.2);
  // hands low at the waist until she raises the fan
  const low = (1 - (o.lift ?? 1)) * 78;
  fan(P, { x: 648, y: 346 + low, r: 122, dir: -2.3 + low * 0.008, open: 0, thick: 1.6 });
  // one long sleeve a side: shoulder, elbow, wrist, and the bag hanging below the hand
  for (const [j, M] of SIDES.entries()) {
    const out = M([[612, 198], [580, 212], [548, 248], [522, 304], [500, 344 + low * 0.3], [486 - w, 440], [480 - w, 540, 1], [534, 520 + low * 0.2], [586, 462 + low * 0.5], [608, 388 + low], [630, 376 + low, 1], [622, 334 + low, 1], [590, 328 + low * 0.7], [560, 320], [574, 284], [596, 238], [614, 212]]);
    P.fill(out, { col: ROBE.lit, ink: INK, inkW: 4.4, inkV: 0.7, tex: 0.18, shade: ROBE.shade, shadeW: 22, rim: j ? o.rim ?? "#ffffff" : "#ffffff", rimW: 5 });
    // the bag under the forearm, one value down
    P.fill(M([[520, 346], [558, 372 + low * 0.5], [604, 384 + low], [584, 456 + low * 0.5], [532, 512], [486 - w, 530], [492 - w, 440]]), { col: ROBE.shade, clip: out });
    ribbon(P, M([[478 - w, 528, 1], [480 - w, 540, 1], [534, 520 + low * 0.2], [586, 462 + low * 0.5], [606, 396 + low], [596, 398 + low], [576, 452 + low * 0.5], [530, 506]]), { inkW: 2.6 });
    // the upper arm down to the elbow, the forearm across to the wrist
    P.line(M([[600, 214], [564, 256], [538, 306], [524, 350 + low * 0.3]]), [0, 4.4, 3.6, 0], INK, { clip: out });
    P.line(M([[524, 350 + low * 0.3], [556, 366 + low * 0.5], [612, 374 + low]]), [0, 4.6, 2.4], INK, { clip: out });
    P.line(M([[546, 318], [576, 338 + low * 0.5], [616, 338 + low]]), [0, 3.2, 1.6], INK, { clip: out });
    for (const q of [[[520, 390], [508 - w, 450], [494 - w, 516]], [[556, 396 + low * 0.5], [546, 450], [522, 500]]]) P.line(M(q), [0, 3, 0], INK, { clip: out });
    // the one opening at the wrist
    ribbon(P, M([[622, 334 + low], [634, 342 + low], [637, 366 + low], [630, 376 + low], [620, 362 + low], [617, 344 + low]]), { inkW: 3, col: VDARK });
  }
  // the paws come out of the two mouths and close on the fan
  fanHand(P, { x: 672, y: 346 + low, k: 0.9, a: -1.25, flip: true });
  fanHand(P, { x: 608, y: 368 + low, k: 0.88, a: 1.3 });
}
// the fan arm thrown out at the shoulder's height; the other hand held low with the palm to the floor
function powerArms(P, o, front) {
  const { t = 0, wind = 1, glow = 0, open = 1 } = o, w = wind * 8 * Math.sin(t * 2.4), v = wind * 6 * Math.sin(t * 3.1 + 2);
  if (!front) {
    const out = [[614, 188], [572, 192], [530, 224], [486, 270], [442, 322], [430 - w, 356], [420 - w, 420], [380 - w * 1.6, 500, 1], [446, 470], [512, 410], [560, 340], [596, 280], [600, 230]];
    sleeve(P, out, [[[442, 322, 1], [460, 330], [454, 372], [438 - w, 416], [424 - w, 424], [430 - w, 356]], [[382 - w * 1.6, 498, 1], [392, 478], [446, 456], [506, 404], [560, 332], [566, 340], [516, 412], [448, 472]]], {
      shade: [[[[596, 250], [560, 300], [516, 370], [450, 440], [390, 494], [446, 468], [512, 408], [560, 338], [600, 280]], 1], [[[540, 300], [500, 360], [456, 410], [480, 372], [514, 330]], 2]],
      ink: [[[588, 222], [540, 276], [494, 344], [452, 420]], [[598, 250], [566, 320], [526, 380], [470, 438]], [[560, 204], [520, 250], [480, 290]]],
    }, o);
    P.fill([[466, 328, 1], [480, 348], [446, 402], [428, 390], [450, 336]], { col: SKIN, ink: INK, inkW: 3, shade: "#96919f", shadeW: 8 });
    relaxedHand(P, { x: 437, y: 394, k: 0.85, a: 0.72 });
    const lip = [[476, 300], [498, 322], [478, 352, 1], [462, 366], [452, 350, 1], [458, 322]];
    P.fill(lip, { col: ROBE.lit, shade: ROBE.shade, shadeW: 10 });
    P.line([[478, 352], [464, 366], [452, 350], [460, 322]], [2, 4.4, 4, 0], INK);
    return;
  }
  // swing turns the whole fan arm about its shoulder, the shoulder itself staying sewn to the body
  const turned = (px, py) => {
    const dx = px - 690, dy = py - 205, a = (o.swing ?? 0) * Math.min(1, Math.max(0, (Math.hypot(dx, dy) - 24) / 110)), c = Math.cos(a), s = Math.sin(a);
    return [690 + dx * c - dy * s, 205 + dx * s + dy * c, 1];
  };
  P.with(turned, () => {
  const out = [[668, 188], [726, 182], [800, 168], [870, 146], [892, 176], [886 + w, 250], [878 + w, 350], [894 + w * 1.5, 440], [928 + w * 2, 506, 1], [850 + w, 478], [788, 420], [746, 340], [718, 270], [690, 250]];
  sleeve(P, out, [[[870, 146, 1], [894, 170], [890 + w, 250], [884 + w, 340], [870 + w, 300], [858, 220], [854, 156]], [[926 + w * 2, 504, 1], [892 + w, 476], [852 + w, 466], [792, 410], [748, 330], [736, 340], [786, 424], [850 + w, 480]]], {
    shade: [[[[690, 240], [720, 268], [750, 342], [792, 420], [856 + w, 476], [920, 500], [880 + w, 420], [858, 320], [852, 220], [810, 200], [746, 214]], 1], [[[760, 270], [800, 360], [854 + w, 440], [830, 360], [824, 260]], 2]],
    ink: [[[700, 196], [770, 196], [846, 176]], [[712, 230], [770, 250], [806, 330 + v], [860 + w, 420]], [[730, 260], [756, 320], [800, 390], [850, 450]], [[858, 190], [842, 290], [858 + w, 390]]],
  }, o);
  P.line([[880, 200], [868 + w, 320], [892 + w * 1.5, 430]], [0, 2.6, 0], INK);
  fan(P, { x: 892, y: 158, r: 196, dir: -1.18 + (o.wrist ?? 0), open, glow });
  fanHand(P, { x: 892, y: 158, k: 0.6, a: 0.95 });
  });
}

// The whole character. o: x, y (where it stands), h (height in px), pose: 'stand' | 'power', and head's options (yaw, mood, glow...).
// headK, squat, wide: the in-between drawings of the change, a bigger head on a shorter, rounder body
export function figure(P, o = {}) {
  const { x = 640, y = 705, h = 690, pose = "stand", t = 0 } = o, k = h / 690;
  const ink = Math.min(1.4, Math.sqrt(k)), power = pose === "power";
  const stream = o.stream ?? (power ? -0.85 : 0), wind = o.wind ?? (power ? 1.8 : 1);
  const q = { ...o, t, stream, wind };
  const hk = o.headK ?? HEAD_K, squat = o.squat ?? 0.96, wide = o.wide ?? 1.1, ny = 700 - (700 - 188) * squat;
  const place = (px, py) => [x + (px - 640) * k, y + (py - 700) * k, k];
  const short = (px, py) => [640 + (px - 640) * wide, 700 - (700 - py) * squat];
  // the chin sits down inside the collar, or the head reads as a doll's on a neck
  const set = (px, py) => [640 + (px - 640) * hk, ny + 17 + (py - 392) * hk, 0.74 * (hk / HEAD_K)];
  const body = inked(P, ink, k), headInk = inked(P, ink * 0.74, k * HEAD_K);
  const hh = (draw) => P.with(place, () => P.with(set, () => P.with(turn({ yaw: o.yaw, pitch: o.pitch, roll: o.roll }), draw)));
  hh(() => { flyers(headInk, { ...q, length: q.length ?? 1210 }); hairBack(headInk, { ...q, length: q.length ?? 1480, flare: 0.14 }); if (o.tie !== false) { knot(headInk, q); cord(headInk, q); } });
  const onBody = (draw) => P.with(place, () => P.with(short, draw));
  onBody(() => {
    if (power) powerArms(body, q, false);
    skirt(body, q);
    collar(body);
    cordEnds(body, t, wind, stream);
    if (power) powerArms(body, q, true);
  });
  hh(() => face(headInk, q));
  P.with(place, () => P.with((px, py) => [640 + (px - 640) * (hk / HEAD_K) ** 0.6, ny + (py - 188) * squat], () => collarFront(body)));
  if (!power) onBody(() => standArms(body, q));
}

export { CX, turn, fan, fanHand };

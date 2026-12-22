// Meridian, the gentleman who stops noon, worn by the seal: slicked chestnut hair, a moth-wing collar, a bottle-green tailcoat,
// one white glove, one red, and a silver watch.
import { mix } from "../painter.js";
import { CX, SKULL, flip, sealHead, turn } from "./seal-head.js";
import { INK, SILVER, chain, hand, inked, place, tube } from "./meridian-hands.js";
import { GREEN, RIM, TORSO, WING_LO, WING_UP, chest, coatBack, coatFront, sleeve, wings } from "./meridian-coat.js";

export { turn };
export { INK, SILVER, chain, hand, place, tube, watch } from "./meridian-hands.js";
export { GREEN, RIM, wings } from "./meridian-coat.js";

const HAIR = { hi: "#ffd9a8", lit: "#c2672f", base: "#86381a", dark: "#501c10", deep: "#260a08" };
const PAL = { fur: "#85828a", dark: "#56545f", light: "#aca9ad", pale: "#d9d5d2", ink: INK, eye: "#86bfa4", eyeDark: "#0a2117", eyeHot: [0.95, 1.4, 1.18], nose: "#222b2c" };
export const FACE = {
  calm: { open: 0.56, grin: 0, brow: -2, glow: 0.7, look: [1, 2], lift: 0, shout: 0 },
  power: { open: 0.9, grin: 0, brow: 3, glow: 1.25, look: [0, 0], lift: 1, shout: 0 },
  shout: { open: 1, grin: 0, brow: 7, glow: 1.45, look: [0, 0], lift: 0.4, shout: 1 },
};

// ---- the hair: one glossy sweep combed back off a side parting, one forelock that will not stay
const C = (x, y) => [x, y, 1];
const CAP = [C(509, 228), [497, 194], [491, 154], [498, 108], [526, 70], [566, 50], C(588, 58), [616, 24], [664, 0], [724, 4], [774, 30], [804, 72], [810, 114], C(848, 146), [810, 146], [808, 172], C(830, 200), [796, 192], [788, 210], C(770, 230), [770, 196], [758, 168], [744, 144], [712, 122], [676, 120], C(646, 140), [626, 120], C(586, 100), [564, 124], [540, 142], [524, 170], [520, 196]];
// comb lines from the hairline back over the head
const COMB = [
  [[592, 98], [636, 44], [718, 32], [790, 92]], [[598, 110], [652, 68], [728, 62], [802, 118]], [[618, 120], [672, 92], [740, 94], [806, 150]], [[646, 138], [690, 108], [750, 126], [800, 182]], [[690, 118], [740, 134], [772, 170], [784, 216]],
  [[588, 92], [608, 42], [666, 10], [740, 20]], [[584, 96], [558, 82], [522, 106], [500, 166]], [[562, 124], [532, 126], [508, 150], [500, 200]], [[536, 146], [518, 160], [508, 188], [508, 220]],
];
const sway = (t, k) => [k * (3.4 * Math.sin(t * 5.3 + k) + 1.4 * Math.sin(t * 11.7)), k * 1.6 * Math.cos(t * 4.2)];

export function hairBack(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o, [sx, sy] = sway(t, wind);
  // short ends swept back past the temples
  for (const [s, pts] of [[0, [[530, 110], [492, 136], [478, 180], C(458 - sx, 214 + sy), [494, 206], C(484 - sx, 244 + sy), [520, 222], [540, 170]]], [1, [[760, 90], [812, 130], [818, 172], C(858 + sx, 196 - sy), [814, 204], C(836 + sx, 238 - sy), [790, 232], [752, 170]]]]) {
    P.fill(pts, { z: -22, col: HAIR.dark, col2: HAIR.deep, grad: [640, 150, s ? 850 : 430, 240], hard: 0.7, jag: 14, ink: INK, inkW: 3.2, rim, rimW: 5, rimDir: [s ? 0.9 : -0.9, -0.3] });
    P.line(s ? [[790, 140], [818, 180], [846, 194]] : [[500, 140], [486, 188], [468, 208]], [0, 3, 0], HAIR.base, { z: -22, clip: pts });
  }
}

export function hairFront(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o, [sx, sy] = sway(t, wind);
  // shadow the hair drops on the brow
  P.fill(CAP.map(([x, y, c]) => [x, y + 9, c]), { z: 6, clip: SKULL, clipZ: 0, col: "#2a2733", a1: 0.55 });
  P.fill(CAP, { z: 12, col: HAIR.base, col2: HAIR.dark, grad: [640, 70, 648, 150], hard: 0.7, jag: 22, ink: INK, inkW: 3.4, inkV: 0.7, tex: 0.16, rim, rimW: 7, rimDir: [0.85, -0.45] });
  const on = { z: 12, clip: CAP };
  // dark under-mass at the back and temple, lit crown of the wave
  P.fill([[740, 140], [780, 110], [840, 150], [840, 240], [766, 234], [768, 180]], { ...on, col: HAIR.deep });
  P.fill([[500, 160], [532, 144], [524, 196], [512, 236], [488, 210]], { ...on, col: HAIR.deep });
  P.fill([C(594, 88), [640, 30], [700, 10], [758, 28], [796, 76], C(804, 126), [760, 66], C(728, 62), [742, 80], [694, 42], C(662, 48), [678, 58], [634, 62], C(604, 96)], { ...on, col: HAIR.lit, tex: 0.2 });
  COMB.forEach(([a, b, c, d], i) => {
    P.line([a, b, c, d], [0.5, 4.2, 3.4, 0], HAIR.deep, on);
    P.line([a, b, c, d].map(([x, y]) => [x + 5, y + 9]), [0, 2, 1.6, 0], i % 2 ? HAIR.lit : HAIR.dark, on);
    if (i < 6) P.line([a, b, c].map(([x, y]) => [x - 2, y - 7]), [0, 1.6, 0], HAIR.lit, on);
  });
  // the angel ring: a broken band of gloss following the dome
  const gloss = [[524, 122], [548, 90], [576, 74]], gloss2 = [[610, 52], [650, 26], [700, 24], [744, 40], [778, 74]];
  for (const [g, w] of [[gloss, 10], [gloss2, 15]]) {
    const n = g.length * 3, q = Array.from({ length: n }, (_, i) => { const u = (i / (n - 1)) * (g.length - 1), k = Math.min(g.length - 2, Math.floor(u)), f = u - k; return [mix(g[k][0], g[k + 1][0], f), mix(g[k][1], g[k + 1][1], f)]; });
    const zig = [...q.map(([x, y], i) => [x, y - (i % 2 ? w * 0.2 : w * 0.55) * Math.sin((0.08 + (i / (n - 1)) * 0.84) * 3.14), 1]), ...q.map(([x, y], i) => [x, y + (i % 2 ? w * 1.15 : w * 0.35) * Math.sin((0.08 + (i / (n - 1)) * 0.84) * 3.14), 1]).reverse()];
    P.fill(zig, { ...on, col: HAIR.hi, col2: HAIR.lit, grad: [640, 24, 640, 90], hard: 0.6, wob: 0.3 });
  }
  P.line([[622, 42], [668, 25], [716, 30]], [0, 3, 0], "#fff6e2", on);
  // the parting
  P.line([[586, 102], [580, 76], [588, 56]], [0, 3.6, 0], INK, on);
  P.line([[592, 98], [588, 76], [594, 60]], [0, 2, 0], HAIR.hi, on);
  // stray flyaways off the crown
  for (const [a, b, c] of [[[690, 3], [748, -8], [794, 20]], [[782, 46], [826, 56], [846, 92]], [[498, 116], [476, 100], [470, 76]]]) P.line([a, [b[0] + sx, b[1] + sy], [c[0] + sx * 1.8, c[1] + sy * 1.8]], [3.4, 2, 0], HAIR.dark, { z: 12 });
  // the forelock: falls from the wave across one brow and curls back
  const L = [C(640, 98), [612, 106], [578, 130], [556, 166], [556, 196], C(580 + sx, 218 + sy), [566, 196], [572, 168], [590, 144], [620, 128], C(668, 106)];
  P.fill(L, { z: 30, col: HAIR.base, col2: HAIR.dark, grad: [600, 118, 572, 198], hard: 0.8, jag: 10, ink: INK, inkW: 2.6, inkV: 0.6, rim, rimW: 3.4 });
  P.line([[634, 106], [590, 132], [567, 168], [569, 198]], [0, 4, 3, 0], HAIR.lit, { z: 30, clip: L });
  P.line([[650, 106], [606, 128], [580, 156]], [0, 2, 0], INK, { z: 30, clip: L });
  P.line([[612, 114], [590, 128], [573, 148]], [0, 3, 0], HAIR.hi, { z: 30, clip: L });
  P.line([[557, 182], [542 - sx * 0.3, 198], [545, 218]], [2.6, 1.6, 0], HAIR.dark, { z: 30 });
}

// ---- what sits on top of the shared face: brows, heavy lids, the slow smile, a dial in each eye
function face(P, o) {
  const { lift = 0, brow = 0, grin = 0, open = 1, glow = 1, look = [0, 0], shout = 0 } = o;
  [(p) => p, flip].forEach((m, k) => {
    // the shared head's pale brow patch is another character's; lay fur back over it
    P.fill(m([[554, 171], [562, 160], [574, 151], [590, 147], [604, 154], [620, 172], [628, 192], [616, 199], [600, 189], [580, 176]]), { z: 14, col: PAL.fur, col2: PAL.dark, grad: [600, 162, 590, 192], tex: 0.3, soft: 2.5 });
    // one brow rides higher than the other
    const up = k ? -5 - 5 * (1 - lift) : 2 * (1 - lift), y = (v, u) => v + up + brow * u * 1.6;
    P.fill(m([C(612, y(184, 1)), [592, y(167, 0.5)], [566, y(155, 0.1)], [540, y(153, 0)], C(517, y(166, -0.2)), [541, y(163, 0)], [566, y(164, 0.1)], [590, y(176, 0.6)], C(606, y(191, 1))]), { z: 18, col: HAIR.dark, col2: HAIR.base, grad: [580, y(153, 0), 580, y(178, 0)], hard: 0.8, ink: INK, inkW: 1.8 });
    P.line(m([[597, y(173, 0.6)], [568, y(159, 0.1)], [538, y(157, 0)]]), [0, 2, 0], HAIR.lit, { z: 18 });
    if (open < 0.8 && open > 0.1) {
      const d = (1 - open) * 14;
      P.line(m([[545, 184 + d], [570, 188 + d], [596, 201 + d * 0.6], [610, 214]]), [0, 5.6, 4.4, 1], INK, { z: 16 });
      P.line(m([[546, 177 + d], [574, 180 + d], [600, 196 + d * 0.5]]), [0, 2.4, 0], INK, { z: 16, a1: 0.8 });
    }
    if (open > 0.6 && glow > 1) {
      // the iris is a dial: twelve ticks and both hands at noon
      const x = 580 + (k ? -look[0] : look[0]), ey = 198 + look[1];
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832; P.line(m([[x + Math.cos(a) * 5.6, ey + Math.sin(a) * 6], [x + Math.cos(a) * 8.6, ey + Math.sin(a) * 9]]), [1.3, 0.7], "#06170f", { z: 15 }); }
      P.line(m([[x, ey + 1], [x, ey - 8]]), [2.4, 0.6], "#06170f", { z: 15 });
    }
  });
  if (shout > 0) {
    const d = shout, maw = [C(578, 292), [606, 295], [640, 290], [674, 295], C(702, 292), [696, 322], [676, 290 + 62 * d], [640, 290 + 74 * d], [604, 290 + 62 * d], [584, 322]];
    P.fill(maw, { z: 22, col: "#170709", ink: INK, inkW: 4 });
    const in_ = { z: 22, clip: maw };
    P.fill([[600, 372], [612, 338], [640, 346], [668, 338], [680, 372]], { ...in_, col: "#7c4a55", col2: "#43222c", grad: [640, 338, 640, 368], hard: 0.6, ink: INK, inkW: 2.4 });
    P.line([[640, 348], [640, 372]], [2.4, 0], "#2c121a", in_);
    P.fill([C(576, 288), [640, 286], C(704, 288), C(690, 303), C(680, 297), C(670, 321), C(660, 302), C(650, 304), C(640, 300), C(630, 304), C(620, 302), C(610, 321), C(600, 297), C(590, 303)], { ...in_, col: "#eae6de", col2: "#a9a0a0", grad: [640, 296, 640, 316], hard: 0.5, ink: INK, inkW: 2.2 });
    for (const x of [618, 629, 640, 651, 662]) P.line([[x, 289], [x, 299]], [1.4, 0.4], INK, in_);
    P.fill([C(596, 368), C(606, 340 + 10 * (1 - d)), C(616, 358), C(628, 353), C(640, 362), C(652, 353), C(664, 358), C(674, 340 + 10 * (1 - d)), C(684, 368), [640, 388]], { ...in_, col: "#ddd6d0", ink: INK, inkW: 2.2 });
    P.line([[578, 290], [610, 297], [640, 290], [670, 297], [702, 290]], [1, 4.4, 3, 4.4, 1], INK, { z: 26 });
  } else if (grin < 0.1) {
    // the smile: the far corner climbs higher
    P.line([[716, 283], [727, 275], [733, 263]], [4, 3.2, 0], INK, { z: 22 });
    P.line([[723, 262], [733, 264], [739, 272]], [0, 2.4, 0], INK, { z: 22 });
    P.line([[564, 283], [556, 279], [552, 272]], [3.6, 2.6, 0], INK, { z: 22 });
    if (lift > 0.5) {
      // lips part on that side: a row of teeth and one long canine
      const q = [C(642, 292), [668, 298], [694, 292], C(717, 282), [704, 301], [678, 311], [654, 306]];
      P.fill(q, { z: 24, col: "#1a0a0f", ink: INK, inkW: 2.8 });
      P.fill([C(644, 291), [668, 297], C(714, 282), C(702, 291), C(696, 296), C(690, 308), C(682, 299), C(672, 301), C(662, 299), C(652, 297)], { z: 24, clip: q, col: "#f1ede6", ink: INK, inkW: 1.6 });
      for (const x of [662, 672]) P.line([[x, 294], [x + 1, 301]], [1.2, 0.3], INK, { z: 24, clip: q });
    }
  }
}

export function head(P, o = {}) {
  const e = { ...FACE[o.expression ?? "calm"], ...o };
  const rim = e.rim ?? RIM;
  P.with(turn(e), () => {
    hairBack(P, e);
    sealHead(P, { ...e, pal: PAL, four: false, rim });
    face(P, e);
    hairFront(P, e);
  });
}

// ---- the bust. arms: "none", "watch" (the watch held up), "flick" (red glove), "both"
function aura(P, x, y, r, g, t) {
  if (g <= 0) return;
  for (const [k, a] of [[1, 0.13], [0.6, 0.12]]) P.fill(Array.from({ length: 20 }, (_, i) => [x + r * k * Math.cos(i / 3.183), y + r * k * Math.sin(i / 3.183)]), { col: [0.36, 0.8, 0.56], a1: a * g, add: 1, soft: r * k * 0.6, wob: 0 });
  // the hours round him, drifting
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832 + t * 0.12, c = Math.cos(a), s = Math.sin(a); P.line([[x + c * r * 0.86, y + s * r * 0.86], [x + c * r * (i % 3 ? 0.93 : 1.02), y + s * r * (i % 3 ? 0.93 : 1.02)]], i % 3 ? [1, 5] : [2, 11], [1.1, 1.5, 1.3], { a1: Math.min(1, g) * 0.7, wob: 0 }); }
}

export function bust(P, o = {}) {
  const e = { expression: "calm", ...o }, { t = 0, arms = "none", rim = RIM, glow = 0 } = e;
  const breathe = 1.6 * Math.sin(t * 2);
  aura(P, 640, 300, 470, e.aura ?? Math.max(0, (FACE[e.expression].glow ?? 1) - 1 + glow), t);
  wings(P, e);
  coatBack(P, e);
  chest(P, e);
  coatFront(P, e);
  head(P, { ...e, glow: FACE[e.expression].glow + glow, rim, dy: (e.dy ?? 0) + breathe });
  // the near wing tips of the shirt collar pass in front of the jaw
  for (const m of [(p) => p, flip]) P.fill(m([C(584, 372), C(622, 397), [608, 404], C(596, 428), [584, 404]]), { col: "#f4f5ee", ink: INK, inkW: 3.4, shade: "#93a8a0", shadeW: 9 });
  if (arms === "watch" || arms === "both") {
    const H = { x: 452, y: 650, s: 1.34, rot: 0.1 }, [bx, by] = place(H.x, H.y, H.s, H.rot)(76, -92);
    sleeve(P, [[420, 480], [322, 760], [440, 672]], [126, 112, 84], e);
    chain(P, [[bx, by], [bx + 34, by + 50], [bx + 26, by + 118], [bx + 66, by + 154], [590, 688], [652, 640]], 12);
    hand(P, { ...H, pose: "hold", lid: e.lid ?? 1, time: e.time ?? 12, glow: 1 + glow, t });
  }
  if (arms === "flick" || arms === "both") {
    sleeve(P, [[860, 480], [946, 728], [816, 610]], [126, 112, 80], e);
    hand(P, { x: 800, y: 594, s: 1.3, rot: 0.62, red: true, pose: e.pose ?? "flick", flick: e.flick ?? 0 });
  }
}

// ---- the full figure: feet at (640, 700), hair at about y 34. Head space is shrunk onto the shoulders.
const HK = 0.335;
const toFig = (x, y) => [CX + (x - CX) * HK, 36 + (y - 30) * HK, HK];
const TAIL = [C(604, 296), [586, 372], [566, 452], [540, 538], C(512, 604), [552, 586], C(566, 566), [580, 590], C(606, 566), [618, 470], [634, 380], C(640, 318)];
const WAIST = [C(640, 168), [603, 166], [566, 176], [548, 196], [566, 232], [594, 270], [598, 296], C(586, 340), [612, 326], C(640, 306), [668, 326], C(694, 340), [682, 296], [686, 270], [714, 232], [732, 196], [714, 176], [677, 166]];
const VEST = [C(612, 190), [640, 204], C(668, 190), [672, 268], [668, 322], C(664, 358), C(640, 336), C(616, 358), [612, 322], [608, 268]];

function legs(P, o) {
  const { walk = 0, t = 0, rim = RIM } = o, k = Math.sin(walk * 6.2832);
  [(p) => p, flip].forEach((m, i) => {
    const s = i ? -k : k, f = Math.max(0, s), b = Math.max(0, -s), side = i ? 1 : -1;
    const hip = [640 + side * 21, 322], knee = [640 + side * (30 - 8 * f + 6 * b), 486 + 10 * f - 14 * b], ankle = [640 + side * (38 - 14 * f + 4 * b), 650 + 18 * f - 30 * b];
    const q = tube([hip, knee, ankle], [50, 31 + 4 * f, 22 + 3 * f], 0);
    P.fill(q, { col: "#0d231c", col2: "#081610", grad: [640, 420, 640, 660], ink: INK, inkW: 4.6, shade: "#040c09", shadeW: 12, tex: 0.25, rim, rimW: 5, rimDir: [0.95, -0.2] });
    P.line([[hip[0] + side * 3, hip[1] + 40], [knee[0] - side * 2, knee[1]], [ankle[0] - side, ankle[1] - 12]], [0, 3.4, 2.4], GREEN.lit, { clip: q });
    P.line([[knee[0] - 14, knee[1] - 8], [knee[0], knee[1] + 3], [knee[0] + 13, knee[1] - 3]], [0, 2.4, 0], INK, { clip: q });
    // pointed shoe under a silver spat
    const [ax, ay] = ankle, z = 1 + 0.2 * f - 0.1 * b;
    const shoe = [[ax - 12 * z, ay - 2], [ax - 15 * z + side * 4, ay + 16 * z], [ax - 12 * z + side * 12, ay + 36 * z], C(ax + side * 24 * z, ay + 52 * z), [ax + 16 * z + side * 6, ay + 34 * z], [ax + 16 * z, ay + 14 * z], [ax + 12 * z, ay - 2]];
    P.fill(shoe, { col: "#06100d", ink: INK, inkW: 4 });
    P.line([[ax + side * 2, ay + 22 * z], [ax + side * 9 * z, ay + 34 * z], [ax + side * 19 * z, ay + 45 * z]], [0, 3.4, 0], SILVER.lit, { clip: shoe });
    P.fill([[ax - 13 * z, ay - 6], [ax + 13 * z, ay - 6], [ax + 17 * z, ay + 18 * z], [ax, ay + 12 * z], [ax - 17 * z, ay + 18 * z]], { col: SILVER.lit, col2: SILVER.mid, grad: [ax - 10, ay, ax + 14, ay + 8], hard: 0.9, ink: INK, inkW: 2.6 });
    for (const u of [0, 1]) P.fill([[ax + side * 9, ay + u * 8], [ax + side * 12, ay + u * 8 + 2], [ax + side * 9, ay + u * 8 + 4], [ax + side * 6, ay + u * 8 + 2]], { col: INK });
  });
  void t;
}

function tails(P, o) {
  const { t = 0, wind = 1, rim = RIM } = o;
  [(p) => p, flip].forEach((m, i) => {
    const side = i ? 1 : -1;
    const q = m(TAIL).map(([x, y, c]) => { const u = Math.max(0, (y - 320) / 280); return [x + side * u * u * (16 + 16 * Math.sin(t * 3.1 + i * 2 - y * 0.02)) * wind, y - u * u * (10 + 9 * Math.sin(t * 2.6 + i * 1.7 + x * 0.03)) * wind, c]; });
    P.fill(q, { col: GREEN.base, col2: GREEN.dark, grad: [640, 360, 640 + side * 110, 580], hard: 0.6, jag: 20, ink: INK, inkW: 4.4, tex: 0.3, rim, rimW: 8, rimDir: [side * 0.9, -0.3] });
    P.fill(m([C(636, 326), [612, 430], [590, 540], C(603, 566), [620, 470]]), { clip: q, col: GREEN.satin });
    P.line(m([[610, 310], [584, 420], [556, 540], [520, 600]]), [2, 5, 3.4, 0], INK, { clip: q });
    P.line(m([[601, 312], [574, 420], [545, 530], [516, 598]]), [0, 3, 2, 0], GREEN.hi, { clip: q });
  });
}

// pose of the arms: "power" (watch up, red glove out), "walk" (both at ease, watch in the white hand)
const ARMS = {
  power: { white: [[566, 190], [500, 262], [540, 232]], red: [[714, 190], [800, 232], [852, 190]], wh: { x: 544, y: 228, rot: 0.35 }, rh: { x: 857, y: 186, rot: 0.75 } },
  walk: { white: [[566, 190], [526, 280], [574, 274]], red: [[714, 190], [752, 272], [764, 348]], wh: { x: 578, y: 272, rot: 0.55 }, rh: { x: 765, y: 354, rot: 2.95 } },
};

export function figure(P, o = {}) {
  const e = { expression: "calm", ...o }, { x = 640, y = 700, h = 668, arms = "walk", t = 0, rim = RIM, glow = 0, walk = 0 } = e;
  const s = h / 668, Q = inked(P, s), bob = -5 * Math.abs(Math.cos(walk * 6.2832)) + 5;
  const A = ARMS[arms], aw = [44, 33, 24];
  Q.with((px, py) => [x + (px - 640) * s, y + (py - 700) * s, s], () => {
    const R = inked(Q, HK), R2 = inked(P, s * HK);
    aura(Q, 640, 250, 330, e.aura ?? Math.max(0, FACE[e.expression].glow - 1 + glow), t);
    legs(Q, e);
    Q.with((px, py) => [px, py + bob], () => {
      tails(Q, e);
      Q.with(toFig, () => wings(R2, e));
      Q.fill(WAIST, { col: GREEN.base, col2: GREEN.dark, grad: [620, 210, 680, 300], hard: 0.6, ink: INK, inkW: 4.6, tex: 0.3, rim, rimW: 7, rimDir: [0.85, -0.45] });
      Q.fill(VEST, { col: "#f4f5ee", col2: "#d3dcd4", grad: [620, 250, 670, 300], hard: 0.9, ink: INK, inkW: 3, shade: "#93a8a0", shadeW: 10, light: [-0.95, -0.3] });
      Q.line([[640, 206], [641, 336]], [2, 2.6], INK);
      for (const by of [268, 292, 316]) Q.fill([[645, by - 4], [649, by], [645, by + 4], [641, by]], { col: SILVER.lit, ink: INK, inkW: 1.8 });
      Q.with(toFig, () => chest(R2, { ...e, noFob: true }));
      for (const m of [(p) => p, flip]) {
        // the coat closes at the waist and sweeps away to the tails
        Q.fill(m([C(562, 206), [590, 252], [616, 288], C(606, 334), [592, 298], [586, 268]]), { col: GREEN.base, ink: INK, inkW: 3.6, shade: GREEN.dark, shadeW: 8, rim, rimW: 4, rimDir: [-0.8, -0.5] });
        Q.line(m([[562, 208], [590, 254], [614, 290], [606, 326]]), [0, 3, 2.4, 0], SILVER.lit);
        Q.line(m([[558, 188], [576, 182], [598, 172]]), [0, 7, 0], GREEN.hi);
      }
      Q.with(toFig, () => head(R, { ...e, glow: FACE[e.expression].glow + glow, rim, z: 0 }));
      sleeve(Q, A.white, aw, { rim, k: 0.45 });
      sleeve(Q, A.red, aw, { rim, k: 0.45 });
      hand(Q, { ...A.wh, s: 0.36, pose: "hold", lid: e.lid ?? (arms === "power" ? 1 : 0), time: e.time ?? 12, glow: 1 + glow, t });
      const sw = 3 * Math.sin(t * 2.4);
      chain(Q, [[645, 292], [618 + sw, 322], [586 + sw, 326], [558, 306], [A.wh.x - 6, A.wh.y - 2]], 6);
      hand(Q, { ...A.rh, s: 0.36, red: true, pose: e.pose ?? (arms === "walk" ? "open" : "flick"), flick: e.flick ?? 0 });
    });
  });
}

// ---- flat shapes: the bust (head space) and the full figure (its own space)
export const SILHOUETTE = [WING_UP, flip(WING_UP), WING_LO, flip(WING_LO), TORSO, CAP, SKULL];
const small = (q) => q.map(([x, y, c]) => [...toFig(x, y).slice(0, 2), c]);
export const FIGURE_SILHOUETTE = [...SILHOUETTE.filter((q) => q !== TORSO).map(small), WAIST, TAIL, flip(TAIL), tube([[619, 322], [610, 486], [602, 668]], [50, 31, 24], 0), tube([[661, 322], [670, 486], [678, 668]], [50, 31, 24], 0), tube(ARMS.power.white, [44, 33, 24]), tube(ARMS.power.red, [44, 33, 24])];

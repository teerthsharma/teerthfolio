// Skerry's head, an original: ink-black hair tied high in a vermilion cord, one bone-white forelock, silver eyes ringed with
// tally ticks. Drawn on the 1280 x 720 sheet over the shared seal head.
import { CX, SKULL, flip, hash, sealHead, turn } from "./seal-head.js";
import { oval } from "./skerry-parts.js";

export const INK = "#140f18";
export const HAIR = { base: "#1c1730", lit: "#38305c", dark: "#0d0a18", shine: "#8b82d6", white: "#f4eee2", whiteShade: "#b9adc4" };
export const RED = { base: "#e2421f", lit: "#ff7a3c", dark: "#8f1a20" };
export const EXPRESSIONS = {
  calm: { open: 0.66, grin: 0, roar: 0, brow: -2, glow: 0.7, count: 0.3 },
  power: { open: 1, grin: 0.2, roar: 0, brow: 5, glow: 1.15, count: 1 },
  shout: { open: 0.92, grin: 0, roar: 1, brow: 9, glow: 1.05, count: 1 },
};
const HOT = [2.6, 0.75, 0.25];

// points far from the tie move most
const blow = (pts, t, wind, seed) => pts.map(([x, y, c]) => {
  const k = wind * Math.min(1.4, Math.max(0, Math.hypot(x - CX, y - 90) - 90) / 240);
  return [x + k * (7 * Math.sin(t * 5.1 + seed + y * 0.02) + 2.5 * Math.sin(t * 11.3 + seed * 2)), y + k * 6 * Math.sin(t * 4.2 + seed + x * 0.018), c ?? 0];
});
function lock(P, pts, t, wind, seed, o = {}) {
  const q = blow(pts, t, wind, seed);
  P.fill(q, { col: HAIR.base, col2: HAIR.dark, grad: [CX, 60, CX, 200], hard: 0.9, jag: 22, ink: INK, inkW: 3.2, inkV: 0.7, tex: 0.22, rimW: 4.6, rimDir: [-0.55, -0.83], ...o });
  return q;
}
function strands(P, clip, list, t, wind, seed, col = HAIR.lit, w = 4, z = 0) {
  for (const s of list) P.line(blow(s, t, wind, seed).map(([x, y]) => [x, y]), [0, w, w * 0.6, 0], col, { clip, z, a1: 0.95 });
}

// the tail: one heavy sheaf thrown back to the picture's left, against the scarf that streams right
const TAIL_UP = [[622, 72, 1], [578, 6], [506, -36], [420, -38], [352, -8, 1], [424, -6], [494, 18], [560, 62], [604, 100, 1]];
const TAIL = [[624, 78, 1], [586, 22], [510, -8], [424, 4], [358, 58], [330, 134], [270, 222, 1], [348, 176], [340, 226], [318, 296, 1], [392, 222], [422, 190], [424, 240, 1], [456, 172], [510, 120], [574, 104], [626, 112, 1]];
const TAIL_LOW = [[604, 96, 1], [532, 102], [478, 146], [460, 214], [416, 284, 1], [480, 246], [486, 296, 1], [526, 214], [546, 156], [628, 112, 1]];

// the tail hangs from a topknot, drawn in toward its tie so that the round head still reads
const knot = (x, y) => [636 + (x - 636) * 0.8, 80 + (y - 80) * 0.74];
export const hairBack = (P, o = {}) => P.with(knot, () => sheaf(P, o));
function sheaf(P, { t = 0, wind = 1, rim, z = -22 }) {
  const up = lock(P, TAIL_UP, t, wind, 1, { rim, z });
  strands(P, up, [[[608, 76], [546, 14], [466, -20], [384, -12]]], t, wind, 1, HAIR.shine, 4, z);
  const tail = lock(P, TAIL, t, wind, 2, { rim, z, col: HAIR.lit, col2: HAIR.base, grad: [470, 30, 390, 210], hard: 0.95 });
  strands(P, tail, [[[612, 66], [520, 14], [430, 30], [376, 92], [352, 160], [300, 206]], [[600, 90], [516, 52], [444, 74], [400, 138], [374, 220], [336, 276]], [[590, 104], [520, 92], [468, 124], [440, 180], [432, 226]]], t, wind, 2, INK, 6, z);
  strands(P, tail, [[[590, 50], [510, 16], [432, 36], [386, 90], [368, 140]], [[560, 74], [500, 66], [448, 100], [418, 152]]], t, wind, 2, HAIR.shine, 7, z);
  const low = lock(P, TAIL_LOW, t, wind, 4, { rim, z });
  strands(P, low, [[[598, 106], [520, 136], [490, 196], [456, 254]], [[590, 116], [540, 160], [520, 222], [494, 274]]], t, wind, 4, HAIR.lit, 5, z);
}

// the cap swept up into the tie, its lower edge cut in straight blades like dressed stone
const CAP = [[506, 236, 1], [492, 170], [510, 116], [556, 80], [640, 66], [724, 80], [772, 116], [790, 170], [774, 236, 1], [760, 186], [742, 160, 1], [738, 188, 1], [712, 134, 1], [676, 126], [630, 134], [588, 148], [560, 134, 1], [534, 186, 1], [522, 176]];
const BANG = [[712, 88, 1], [640, 90], [578, 118], [540, 156], [522, 214, 1], [556, 182], [566, 160], [562, 196, 1], [604, 156], [648, 136], [700, 130, 1]];
const WHITE = [[690, 90, 1], [658, 102], [640, 126], [636, 172, 1], [658, 138], [674, 130], [674, 150, 1], [696, 116], [708, 94, 1]];
const BANG_R = [[700, 88, 1], [738, 108], [760, 142], [760, 204, 1], [738, 166], [724, 152], [718, 178, 1], [702, 136], [686, 108, 1]];

export function hairFront(P, { t = 0, wind = 1, rim } = {}) {
  const z = 16;
  const cap = lock(P, CAP, t, wind * 0.15, 3, { rim, z });
  // every strand runs up into the tie
  strands(P, cap, [[[524, 196], [532, 122], [586, 82], [628, 74]], [[548, 160], [560, 112], [604, 86], [632, 78]], [[590, 146], [596, 112], [636, 80]], [[690, 130], [676, 100], [648, 78]], [[740, 164], [726, 108], [684, 82], [652, 74]], [[764, 196], [760, 120], [706, 80], [656, 70]]], t, wind * 0.15, 3, INK, 4.5, z);
  // the shine: one broken zigzag band across the crown
  for (const q of [[[524, 148, 1], [548, 108], [560, 126, 1], [580, 92], [590, 112, 1], [614, 86, 1], [590, 128, 1], [578, 116], [558, 148, 1], [548, 132, 1]], [[668, 88, 1], [704, 96], [698, 110, 1], [734, 110], [728, 128, 1], [760, 138, 1], [738, 146, 1], [720, 124, 1], [700, 130], [690, 104, 1]]])
    P.fill(q, { z, clip: cap, col: HAIR.shine, a1: 0.9, jag: 8 });
  const bang = lock(P, BANG, t, wind * 0.35, 6, { rim, z: z + 4 });
  strands(P, bang, [[[704, 94], [620, 108], [562, 140], [534, 196]], [[696, 112], [632, 122], [588, 150], [568, 184]]], t, wind * 0.35, 6, HAIR.shine, 4.4, z + 4);
  lock(P, BANG_R, t, wind * 0.35, 7, { rim, z: z + 2, rimDir: [0.8, -0.5] });
  const w = lock(P, WHITE, t, wind * 0.4, 8, { z: z + 6, col: HAIR.white, col2: HAIR.whiteShade, grad: [660, 110, 636, 180], hard: 0.9, inkW: 2.6 });
  strands(P, w, [[[696, 98], [654, 122], [636, 170]], [[704, 106], [680, 132], [668, 154]]], t, wind * 0.4, 8, HAIR.whiteShade, 3.4, z + 6);
  // the vermilion cord binding the tail, its two ends loose
  for (const [i, end] of [[0, [[628, 80], [676, 50], [690, 8], [724, -6]]], [1, [[634, 92], [690, 76], [722, 50], [762, 52]]]]) {
    const q = blow(end, t, wind, 12 + i).map(([x, y]) => [x, y]);
    P.line(q, [15, 12, 9, 0], INK, { z: 8 });
    P.line(q, [10, 8, 5, 0], i ? RED.base : RED.lit, { z: 8 });
  }
  P.fill([[612, 64, 1], [662, 62, 1], [660, 104, 1], [614, 106, 1]], { z: z + 8, col: HAIR.dark, ink: INK, inkW: 3 });
  for (const [i, v] of [66, 80, 94].entries()) {
    const q = [[608, v + 8], [636, v - 2 + i], [666, v + 2]];
    P.line(q, [15, 17, 15], INK, { z: z + 8 });
    P.line(q, [10, 12, 10], i === 1 ? RED.lit : RED.base, { z: z + 8 });
  }
}

// the same hair seen from behind: the whole back of the head swept up into the tie, and the one heavy tail thrown off it
const NAPE = [[492, 262, 1], [476, 190], [502, 112], [556, 74], [640, 60], [724, 74], [778, 112], [804, 190], [788, 262, 1], [760, 236, 1], [752, 334, 1], [716, 282, 1], [694, 370, 1], [662, 304, 1], [628, 388, 1], [600, 300, 1], [566, 366, 1], [540, 272, 1], [512, 316, 1]];
export function hairNape(P, { t = 0, wind = 1, rim } = {}) {
  const cap = lock(P, NAPE, t, wind * 0.3, 3, { rim, z: 16 });
  strands(P, cap, [[[514, 230], [516, 140], [580, 88], [628, 76]], [[552, 330], [550, 190], [590, 108], [634, 80]], [[624, 360], [620, 210], [626, 120], [640, 82]], [[700, 340], [706, 200], [676, 108], [648, 80]], [[766, 236], [760, 136], [706, 90], [654, 74]]], t, wind * 0.3, 3, HAIR.lit, 6, 16);
  P.fill([[530, 150, 1], [560, 104], [572, 130, 1], [600, 92], [608, 122, 1], [636, 96, 1], [614, 138, 1], [596, 124], [574, 170, 1], [560, 140, 1]], { z: 16, clip: cap, col: HAIR.shine, a1: 0.9, jag: 8 });
  P.with((x, y) => [1280 - x, y + 34], () => P.with(knot, () => sheaf(P, { t, wind: wind * 1.3, rim, z: 20 })));
  P.fill([[612, 68, 1], [668, 68, 1], [664, 116, 1], [616, 116, 1]], { z: 30, col: HAIR.dark, ink: INK, inkW: 3 });
  for (const [i, v] of [72, 88, 104].entries()) {
    const q = [[608, v + 6], [640, v - 3 + i], [672, v + 4]];
    P.line(q, [15, 17, 15], INK, { z: 30 });
    P.line(q, [10, 12, 10], i === 1 ? RED.lit : RED.base, { z: 30 });
  }
}

// the count round each eye: a tally under it and one at its outer corner, four strokes struck through; count 0..1 cuts them in turn
const TALLIES = [[573, 233, 0.16], [529, 209, 1.22]];
function tally(P, { count, glow, ticks }) {
  const lit = Math.round(count * 10);
  [(p) => p, flip].forEach((m, side) => TALLIES.forEach(([x, y, a], g) => {
    const c = Math.cos(a), n = Math.sin(a), at = (u, v) => [x + u * c - v * n, y + u * n + v * c];
    const stroke = (q, w, i) => {
      // the close-up's order: under one eye, under the other, then the outer corners
      const rank = g * 10 + side * 5 + i, on = ticks ? rank < ticks.n : g * 5 + i < lit;
      const pop = ticks && rank === ticks.n - 1 && ticks.age < 0.09 ? 1 : 0;
      const flash = ticks && Math.floor((ticks.n - 1) / 5) === g * 2 + side && ticks.age < 0.09 ? 1 : 0;
      const k = 1 + (i === 4 ? 0.1 : 0.5) * pop + 0.18 * flash, mx = (q[0][0] + q[1][0]) / 2, my = (q[0][1] + q[1][1]) / 2, p = q.map(([px, py]) => [mx + (px - mx) * k, my + (py - my) * k]);
      P.line(m(p), [w * k + 3.2, w * k + 3.2], INK, { z: 17 });
      P.line(m(p), [w * k, w * 0.7 * k], on ? RED.base : ticks ? "#4a3a48" : RED.dark, { z: 17 });
      if (on && glow > 0.9) P.line(m(p), [w + 3, w + 3], HOT, { z: 17, add: 1, soft: 8, a1: 0.09 * glow, wob: 0 });
      if (flash) P.line(m(p), [w * (i === 4 ? 0.3 : 0.7), w * (i === 4 ? 0.25 : 0.5)], [3, 2.2, 1], { z: 17, wob: 0 });
      if (pop) {
        const [cx, cy] = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2];
        P.fill(m(Array.from({ length: 8 }, (_, j) => { const r = j % 2 ? 2.4 : 13, th = (j * Math.PI) / 4; return [cx + r * Math.cos(th), cy + r * Math.sin(th), 1]; })), { z: 19, col: [3, 2.7, 1.8], wob: 0 });
      }
    };
    for (let i = 0; i < 4; i++) stroke([at(i * 8 - 12, -9), at(i * 8 - 13.5, 9 + (i % 2))], 3.8, i);
    stroke([at(-20, 6), at(19, -7)], 3.4, 4);
  }));
}

// one mouth hinged under the muzzle, closed below by a cream chin; two small blunt canines
function mouth(P, k, w = 1) {
  const y = (v) => 290 + (v - 290) * k, x = (v) => CX + (v - CX) * w;
  const lip = [[x(588), 286, 1], [x(614), 300], [CX, 292, 1], [x(666), 300], [x(692), 286, 1]];
  const maw = [...lip, [x(686), y(318)], [x(668), y(346)], [CX, y(358)], [x(612), y(346)], [x(594), y(318)]];
  P.fill([[x(578), 290, 1], [x(596), 300], [x(684), 300], [x(702), 290, 1], [x(700), y(330)], [x(676), y(366)], [CX, y(378)], [x(604), y(366)], [x(580), y(330)]], { z: 24, col: "#e6dacb", shade: "#b4a0a4", shadeW: 16, ink: INK, inkW: 4, tex: 0.25 });
  P.fill(maw, { z: 30, col: "#3a0c14", col2: "#14040a", grad: [640, 290, 640, 356], hard: 0.3, ink: INK, inkW: 4.6 });
  P.fill([[x(604), y(352)], [x(614), y(330)], [CX, y(324)], [x(666), y(330)], [x(676), y(352)], [CX, y(366)]], { z: 30, clip: maw, col: "#c8454c", col2: "#8a2230", grad: [640, 324, 640, 364], hard: 0.6, ink: INK, inkW: 2 });
  P.line([[CX, y(330)], [CX + 1, y(346)]], [3, 0], "#5c101c", { z: 30, clip: maw });
  for (const v of [x(615), x(665)]) P.fill([[v - 7, 291, 1], [v + 7, 291, 1], [v + 4, 291 + 13 * k], [v, 291 + 16 * k], [v - 4, 291 + 13 * k]], { z: 30, col: "#f6f0e8", ink: INK, inkW: 1.8 });
  P.line(lip, [1, 4.6, 3, 4.6, 1], INK, { z: 30 });
  for (const m of [(p) => p, flip]) P.line(m([[x(578), 278], [x(580), 292], [x(587), 302]]), [0, 3, 0], INK, { z: 24, a1: 0.85 });
}

// the pup's round face on the shared head: full cheeks, a wide muzzle, a short chin, and none of the shared pointed tufts
function pup(x, y, z) {
  if (z === -14 || z === -6) return [x, y - 3000];
  if (z >= 22 && z <= 40) { x = CX + (x - CX) * 1.22; y = 262 + (y - 262) * 1.14; }
  return [CX + (x - CX) * (1 + 0.22 * Math.exp(-(((y - 300) / 84) ** 2))), y > 330 ? 330 + (y - 330) * 0.7 : y];
}

export function head(P, o = {}) {
  const e = { ...EXPRESSIONS[o.expression ?? "calm"], ...o };
  const rim = e.rim ?? "#ffd36a";
  P.with(turn(e), () => P.with(pup, () => {
    if (!e.bald) hairBack(P, { ...e, rim });
    sealHead(P, { ...e, rim, grin: 0, four: false, pal: { fur: "#8b848a", dark: "#655d6c", light: "#b4a9a8", pale: "#e6dacb", eye: "#cfd6ff", eyeDark: "#2b2058", eyeHot: [1.05, 1.15, 1.75] } });
    // the cream that runs from the muzzle down to the belly
    P.fill([[586, 312], [640, 322], [694, 312], [724, 420], [556, 420]], { z: 6, clip: SKULL, col: "#e6dacb", soft: 3, tex: 0.3 });
    // the hard side shadow: one flat shape on the face away from the light, and the hair's cast shadow on the brow
    const shadow = { clip: SKULL, clipZ: 0, col: "#160d2c", a1: 0.3 };
    P.fill([[738, 218, 1], [820, 190], [820, 420], [650, 420], [690, 366, 1], [730, 340], [748, 298, 1], [730, 262]], { ...shadow, z: 10 });
    P.fill([[500, 90], [780, 90], [780, 206, 1], [736, 196, 1], [712, 158, 1], [676, 144], [650, 184, 1], [626, 158], [590, 168], [566, 192, 1], [544, 196, 1]], { ...shadow, z: 12 });
    tally(P, e);
    if (e.flare > 0.02) for (const m of [(p) => p, flip]) {
      P.fill(m(oval(627, 257, 3 + 4 * e.flare, 2 + 4 * e.flare, 8).map(([x, y]) => [x, y])), { z: 34, col: "#0a0610" });
      P.line(m([[618, 244], [607, 251], [608, 262]]), [0, 3.4 * e.flare, 0], INK, { z: 34 });
    }
    // wet sparkle in the eyes, and the blush under the count
    if ((e.open ?? 1) > 0.5) for (const [x, y, r] of [[573, 193, 4.6], [587, 204, 2.4], [693, 193, 4.6], [707, 204, 2.4]]) P.fill(oval(x + (e.look?.[0] ?? 0), y + (e.look?.[1] ?? 0), r, r, 8), { z: 14, col: [2, 2, 2.2], wob: 0 });
    for (const x of [540, 740]) P.fill(oval(x, 264, 30, 16), { z: 8, col: "#e86a5c", a1: 0.4, soft: 12, clip: SKULL, clipZ: 0 });
    // heavy straight brows, one cut through
    for (const m of [(p) => p, flip]) P.fill(m([[524, 158, 1], [558, 160], [590, 170 + e.brow * 0.5], [622, 192 + e.brow, 1], [608, 198 + e.brow, 1], [580, 185 + e.brow * 0.7], [550, 174], [530, 176, 1]]), { z: 16, col: HAIR.dark, ink: INK, inkW: 2.4 });
    P.line([[716, 152], [705, 170], [697, 198]], [0, 4, 0], "#d9c3c0", { z: 18 });
    for (const m of [(p) => p, flip]) for (const [x, y] of [[626, 188], [630, 200]]) P.line(m([[x, y], [x + 5, y + 8], [x + 3, y + 18]]), [0, 2.6, 0], INK, { z: 18 });
    if (e.roar > 0.02) mouth(P, e.roar);
    else if (e.grin > 0.3) mouth(P, 0.55 * e.grin, 0.86);
    if (!e.bald) hairFront(P, { ...e, rim });
  }));
}

// loose fur-fine flyaways, for the extreme close-up only
export function flyaways(P, { t = 0, wind = 1 } = {}) {
  for (let i = 0; i < 26; i++) {
    const x = 520 + 240 * hash(i + 2), y = 96 + 60 * hash(i + 40), d = (x - CX) * 0.3 + 14 * Math.sin(t * 6 + i);
    P.line(blow([[x, y], [x + d * 0.6 - 10, y + 8 * hash(i)], [x + d - 24, y + 30 * hash(i + 7)]], t, wind, i).map(([a, b]) => [a, b]), [0, 1.6, 0], HAIR.base, { z: 22 });
  }
}

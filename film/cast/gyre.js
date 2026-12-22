// Gyre, warden of the closed loop: an original storm-king seal made for this film (the file keeps the pipeline's name).
// A persimmon mane whose crest curls back on itself, a one-edged halo, a violet storm cloak, silver, a forked staff, gold lightning.
import { mix, mixc, rgb, scale } from "../painter.js";
import { SKULL, flip, hash, sealHead, turn } from "./seal-head.js";
import { HAIR, fringe, maneBack, maneFront, sway } from "./gyre-mane.js";
import { FUR, GOLD, INK, METAL, bolt, fist, halo, openHand, ribbon, staff } from "./gyre-gear.js";

export { bolt, halo, staff, turn, cloak };
const CLOTH = { out: "#43309c", far: "#1b1250", lit: "#6a50c8", line: "#0b0822", lining: "#b32e56", liningDark: "#611441" };
const RIM = "#ffc457", COOL = "#8f7bff";
const PAL = { ...FUR, dark: "#8884a2", ink: INK, eye: "#9a6cff", eyeDark: "#1a0a44", eyeHot: [1.25, 0.85, 2.3], nose: "#2b2740" };
const EXPR = {
  calm: { open: 0.7, grin: 0, glow: 0.9, brow: -1 },
  power: { open: 1, grin: 0.85, glow: 1.8, brow: 2 },
  shout: { open: 0.92, grin: 0, glow: 1.6, brow: 5, shout: 1 },
};
// camera framings: hand one to F.cels
export const CAM = { close: { x: 640, y: 210, zoom: 3, roll: -0.04 }, bust: { x: 640, y: 262, zoom: 0.9 }, full: { x: 630, y: 572, zoom: 0.455 } };
// the legs below the belt are pressed short, so he stands like a seal and not like a man
const squat = (x, y) => [x, y > 800 ? 800 + (y - 800) * 0.8 : y];
const HEIGHT = 1420;
export const FEET = 800 + (1330 - 800) * 0.8;

// the pup's proportions on the shared head: a round wide skull sunk into the collar, fat whisker pads
export const headT = (x, y) => [640 + (x - 640) * (1.33 + 0.09 * Math.min(1, Math.max(0, (230 - y) / 110))), 300 + (y - 300) * 1.04 + 82];
// the mane keeps its own, smaller measure, so it does not swallow the face
const maneT = (x, y) => [640 + (x - 640) * 1.1, 300 + (y - 300) * 1.02 + 76];
// fat round cheeks bulge the outline, so the head is a seal's dome and not a straight-sided drum
const cheeks = (x, y) => {
  const d = x - 640, k = Math.min(1, Math.max(0, (Math.abs(d) - 55) / 75));
  return 640 + d * (1 + k * (0.19 * Math.exp(-(((y - 288) / 72) ** 2)) - 0.05 * Math.exp(-(((y - 130) / 50) ** 2))));
};
const muzzle = (x, y, z) => (z >= 22 && z <= 40 && y > 225 ? [640 + (x - 640) * 1.05, 250 + (y - 250) * 1.08, 1.05] : [cheeks(x, y), y]);
const CREAM = "#f7e8d0", CREAM2 = "#e2ccae";
// the shared head's slit eyes, socket shadows and scratched cheek tufts read as a cat in a wig: left out; the whisker pads go cream
const pupCoat = (P) => ({
  // its hatched chin planes go too: shade() lays one clean shadow under the jaw instead
  fill: (q, o = {}) => { if (o.z !== 8 && o.z !== 14 && o.a1 !== 0.72 && !(o.a1 === 0.8 && o.soft === 6)) P.fill(q, o.z === 26 ? { ...o, col: o.col2 ? CREAM : CREAM2, col2: o.col2 && CREAM2 } : o); },
  line: (q, w, c, o = {}) => { if (o.a1 !== 0.65 && ![-14, -6, 8, 10, 14, 16, 18].includes(o.z)) P.line(q, w, c, o); },
});
const blush = (P) => { for (const x of [532, 748]) P.fill(Array.from({ length: 12 }, (_, i) => [x + 24 * Math.cos(i / 1.91), 256 + 13 * Math.sin(i / 1.91)]), { z: 20, col: "#f4a0b0", a1: 0.88, soft: 3 }); };

// round and big as the pup's: dark pupil, two catch lights, the gold loop between iris and pupil
// s: -1 has the inner corner toward +x, 1 toward -x. wide foreshortens it
function eye(P, cx, cy, s, o, wide = 1) {
  const { open = 1, look = [0, 0], glow = 1 } = o, at = (u, v, c) => [cx - s * u * wide, cy + v, ...(c ? [1] : [])];
  const lid = (u, v) => mix(6 + u * 0.18, v, Math.max(0, open));
  const q = [[-31, -8, 1], [-18, -26], [8, -28], [29, -14, 1], [29, 10], [8, 28], [-22, 23]].map(([u, v, c]) => at(u, lid(u, v), c));
  const upper = [[-39, -10], [-31, -8], [-18, -26], [8, -28], [29, -14]].map(([u, v]) => at(u, lid(u, v) - 1));
  if (open < 0.12) return P.line([at(-31, 2), at(-2, -9), at(29, 2)], [2, 9, 2], INK, { z: 14 });
  P.fill(q, { z: 14, col: "#efe6ff", col2: "#b9a2f2", grad: [cx, cy + 25, cx, cy - 21], ink: INK, inkW: 3.4 });
  const e = [cx - s * 1 + look[0], cy + 1 + look[1]], disc = (r, dx = 0, dy = 0) => Array.from({ length: 14 }, (_, i) => [e[0] + (dx + r * Math.cos((i / 14) * 6.283)) * wide, e[1] + dy + r * 1.04 * Math.sin((i / 14) * 6.283)]);
  const C = { z: 14, clip: q, wob: 0 };
  // the pup's big round dark eye: violet only as its rim and the light pooled in the bottom
  P.fill(disc(26), { ...C, col: scale(PAL.eye, Math.min(1.05, glow)), ink: PAL.eyeDark, inkW: 2.4 });
  P.fill(disc(22, 0, -1), { ...C, col: "#140a28" });
  P.fill(disc(7, 0, 14), { ...C, col: scale(PAL.eyeHot, 0.3 * Math.min(1.5, glow)), soft: 7 });
  P.line(disc(16).concat([disc(16)[0]]), [1.6, 1.6], [1.3, 0.9, 0.3], { ...C, a1: 0.8 });
  P.fill(disc(9, -8, -10), { ...C, col: [2, 1.9, 2] });
  P.fill(disc(4.2, 9, 10), { ...C, col: [2, 1.9, 2] });
  P.line(upper, [1, 7, 9, 7, 2], INK, { z: 14 });
  P.line([at(-24, lid(-24, 23) + 5), at(2, lid(2, 28) + 7), at(21, lid(21, 20) + 5)], [0, 2.6, 0], INK, { z: 14, a1: 0.8 });
}
const eyes = (P, o) => { for (const s of [-1, 1]) eye(P, 640 + s * 63, 207, s, o); };

// ---- the face over sealHead: circlet, brow tufts, earring, the mouths ----------------------------------------------------------------
function face(P, o) {
  const { brow = 0, shout = 0, grin = 0, t = 0, jaw = 1 } = o;
  // the circlet: a thin silver band under the mane, one ring stone
  const band = [[520, 170], [558, 144], [600, 132], [640, 136], [680, 132], [722, 144], [760, 170]];
  P.line(band, [9, 11, 11, 13, 11, 11, 9], INK, { z: 39 });
  P.line(band, [4, 6, 6, 8, 6, 6, 4], METAL.base, { z: 39 });
  const oval = (cx, cy, rx, ry) => Array.from({ length: 14 }, (_, i) => [cx + rx * Math.cos((i / 14) * 6.283), cy + ry * Math.sin((i / 14) * 6.283)]);
  P.fill(oval(640, 134, 15, 17), { z: 40, col: METAL.base, shade: METAL.shade, shadeW: 10, ink: INK, inkW: 2.4 });
  P.fill(oval(640, 134, 7, 8.5), { z: 40, col: [1.5, 1.0, 0.3], col2: "#8a3a18", grad: [640, 128, 642, 142], ink: INK, inkW: 1.6 });
  for (const m of [(p) => p, flip]) {
    const b = m([[540, 160, 1], [570, 164], [598, 175 + brow * 0.6], [621, 194 + brow, 1], [599, 188 + brow * 0.8], [574, 178 + brow * 0.3], [556, 172]]);
    P.fill(b, { z: 30, col: HAIR.dark, col2: HAIR.deep, grad: [640, 165, 640, 190], hard: 0.7, ink: INK, inkW: 2.2 });
  }
  const fang = (x, y, h, c = {}) => P.fill([[x - 7, y, 1], [x + 7, y, 1], [x + 1, y + h, 1]], { z: 28, col: "#efe8e4", ink: INK, inkW: 1.8, ...c });
  if (!shout && grin < 0.3) { // closed: the pup's own little w, one corner cocked
    P.line([[608, 297], [624, 309], [640, 294], [656, 309], [674, 299], [684, 289]], [1.4, 4, 3.4, 4, 3, 0], INK, { z: 28 });
  } else {
    const open = shout ? (y) => 290 + (y - 290) * jaw : (y) => y;
    const maw = (shout ? [[590, 290, 1], [616, 298], [640, 293, 1], [664, 298], [690, 290, 1], [682, 326], [664, 354], [640, 362], [616, 354], [598, 326]] : [[598, 296, 1], [620, 300], [640, 294, 1], [660, 300], [686, 288, 1], [672, 314], [644, 328], [614, 318]]).map(([x, y, c]) => [x, open(y), ...(c ? [1] : [])]);
    P.fill(maw, { z: 24, col: "#3a0a1c", col2: "#160410", grad: [640, 300, 640, open(350)], ink: INK, inkW: 3.6 });
    const C = { z: 24, clip: maw }, low = shout ? open(350) : 320;
    P.fill([[614, low + 6], [626, low - 14], [640, low - 8], [656, low - 16], [670, low + 4], [658, low + 22], [626, low + 22]], { ...C, col: "#b8405a", col2: "#751a3a", grad: [640, low - 14, 640, low + 16], ink: INK, inkW: 2 });
    for (const sx of [-1, 1]) fang(640 + sx * 28, shout ? 295 : 298, shout ? 14 : 9, C);
  }
  // one long ear-ring cord with a silver ring and a gold drop
  const d = 4 * Math.sin(t * 3.1);
  P.line([[524, 250], [516 + d * 0.5, 292], [514 + d, 326]], [3, 3], INK, { z: 16 });
  P.line(oval(514 + d, 346, 17, 21).concat([[531 + d, 346]]), [7, 7], METAL.base, { z: 16 });
  P.fill([[514 + d * 1.3, 366, 1], [524 + d * 1.3, 392], [514 + d * 1.4, 410, 1], [504 + d * 1.3, 392]], { z: 16, col: "#ffd36a", shade: "#a8641e", shadeW: 9, ink: INK, inkW: 2 });
}

// what the sealHead shading lacks for this light: the fringe's cast shadow, one hard shadow side, the warden's cheek loops
function shade(P, o) {
  const { t = 0, wind = 1, rim } = o, on = { clip: SKULL };
  P.fill(fringe(t, wind).map(([x, y, c]) => [x - 5, y + 15, c]), { ...on, z: 14, col: "#35224f", a1: 0.62 });
  P.fill([[748, 140, 1], [810, 140], [810, 420], [640, 420, 1], [692, 372], [736, 332], [744, 276], [722, 230, 1], [750, 212]], { ...on, z: 8, col: "#3b2766", a1: 0.5 });
  P.fill([[505, 300], [532, 330], [570, 350], [606, 359], [640, 361], [674, 359], [710, 350], [748, 330], [775, 300], [780, 420], [500, 420]], { ...on, z: 14, col: "#77739a", soft: 3 });
  P.line([[762, 176], [774, 224], [775, 278], [766, 330], [724, 372]], [0, 7, 9, 6, 0], rim, { ...on, z: 0 });
}

export function head(P, o = {}) {
  const e = { ...(EXPR[o.expr ?? "calm"]), ...o, rim: o.rim ?? RIM };
  P.with(headT, () => P.with(turn(o), () => {
    P.with(muzzle, () => {
      sealHead(pupCoat(P), { t: o.t, open: 1, grin: 0, brow: e.brow, four: false, pal: PAL, rim: e.rim });
      shade(P, e);
      blush(P);
      eyes(P, e);
      face(P, e);
    });
    if (e.hair !== false) maneFront(P, { ...e, cool: o.cool ?? COOL });
  }));
}

// ---- the body -----------------------------------------------------------------------------------------------------------------------
const cloakPts = (t, wind) => {
  const s = sway(t, wind), m = (x, y, i, k, c = 1) => { const d = s(i, k); return [x + d[0], y + d[1], ...(c ? [1] : [])]; };
  return [[506, 440], [640, 420], [776, 440], m(930, 492, 1, 0.6, 0), m(1110, 520, 2, 1.4, 0), m(1400, 452, 3, 2.8), m(1240, 640, 4, 1.6), m(1450, 778, 5, 3), m(1190, 806, 6, 1.8), m(1310, 1048, 7, 3), m(1056, 972, 8, 1.6), m(1070, 1226, 9, 2.6), m(884, 1044, 10, 1.2), m(770, 1186, 11, 2), m(676, 976, 12, 0.8), m(520, 1140, 13, 2), m(462, 928, 14, 0.8), m(236, 1064, 15, 1.8), m(318, 846, 16, 1), m(164, 744, 17, 2.2), m(384, 646, 18, 1, 0), [440, 540]];
};
// a fork of gold thread, the storm stitched into the cloth
const stitch = (P, pts, w, o) => { P.line(pts.map(([x, y]) => [x, y, 1]), w, INK, o); P.line(pts.map(([x, y]) => [x, y, 1]), w.map((v) => v * 0.6), [1.7, 1.05, 0.22], o); };
function cloak(P, o) {
  const { t = 0, wind = 1, rim = RIM } = o, q = cloakPts(t, wind), s = sway(t, wind);
  P.fill(q, { z: -30, col: CLOTH.out, col2: CLOTH.far, grad: [640, 430, 960, 1080], hard: 0.55, ink: INK, inkW: 4.2, tex: 0.25, rim, rimW: 12, rimDir: [0.85, -0.4] });
  const C = { z: -30, clip: q };
  // the lining the wind turns over
  P.fill([[880, 616, 1], q[6], q[7], [q[8][0] - 40, q[8][1] - 14], q[9], [q[10][0] - 66, q[10][1] - 46], q[11], [q[12][0] + 16, q[12][1] - 90], [846, 784]], { ...C, col: CLOTH.lining, col2: CLOTH.liningDark, grad: [960, 700, 1160, 1040], hard: 0.8, ink: INK, inkW: 3 });
  for (const [i, f] of [[[780, 470], [930, 560], [1100, 590], [1380, 466]], [[790, 540], [940, 660], [1060, 770], [1190, 806]], [[760, 620], [860, 800], [990, 940], [1060, 1200]], [[720, 700], [750, 900], [770, 1170]], [[520, 640], [500, 840], [520, 1120]], [[470, 620], [400, 800], [250, 1040]], [[430, 600], [320, 680], [180, 740]], [[600, 800], [660, 960]]].entries()) {
    const p = f.map(([x, y], j) => { const d = s(i + j, j * 0.5); return [x + d[0], y + d[1]]; });
    P.line(p, [0, 34, 18, 0], CLOTH.line, { ...C, a1: 0.85 });
    P.line(p.map(([x, y]) => [x + 26, y - 10]), [0, 14, 0], CLOTH.lit, C);
  }
  // gold trim along the hem, a sawtooth set in from the edge
  const hem = q.slice(8, 21).map(([x, y]) => [x + (680 - x) * 0.13, y + (640 - y) * 0.13]);
  stitch(P, hem.flatMap((p, i) => { const n = hem[i + 1]; return n ? [p, [mix(p[0], n[0], 0.5) + (i % 2 ? 10 : -10), mix(p[1], n[1], 0.5) - 18]] : [p]; }), [9, 9], C);
  for (const f of [[[960, 640], [1010, 720], [980, 742], [1064, 850], [1040, 866], [1100, 952]], [[1010, 720], [1076, 724], [1110, 770]], [[370, 700], [350, 790], [386, 800], [310, 930]]]) stitch(P, f, [0, 10, 8, 0], C);
}
// the two tall collar blades that stand behind the head
function collar(P, o) {
  const { t = 0, wind = 1, rim = RIM } = o, d = sway(t, wind)(2, 0.6);
  for (const [q, dir, inner] of [
    [[[548, 476], [456, 456], [404, 414], [362 + d[0], 372 + d[1], 1], [466, 408], [556, 430], [590, 456]], [-0.9, -0.3], [[540, 462], [468, 436], [396, 390], [476, 420], [566, 446]]],
    [[[732, 476], [824, 456], [876, 414], [918 + d[0], 372 + d[1], 1], [814, 408], [724, 430], [690, 456]], [0.9, -0.3], [[740, 462], [812, 436], [884, 390], [804, 420], [716, 446]]],
  ]) {
    P.fill(q, { z: -20, col: CLOTH.out, col2: CLOTH.far, grad: [640, 260, 640, 470], ink: INK, inkW: 3.6, tex: 0.25, rim: dir[0] < 0 ? COOL : rim, rimW: 7, rimDir: dir });
    P.fill(inner, { z: -20, clip: q, col: CLOTH.lining, col2: CLOTH.liningDark, grad: [640, 280, 640, 460], hard: 0.7, ink: METAL.base, inkW: 2.6 });
  }
}

function leg(P, spine, w, o) {
  const rim = o.rim ?? RIM, cloth = ribbon(spine.slice(0, 3), w.slice(0, 3).map((v, i) => v * [1.08, 1.34, 1.16][i]));
  P.fill(cloth.poly, { hard: 0.6, col: "#4d3a9e", col2: "#2a1d66", grad: [640, 820, 640, 1100], ink: INK, inkW: 3.2, tex: 0.3, shade: "#160f36", shadeW: 40, rim, rimW: 7 });
  const [k, a, f] = [spine[2], spine[3], spine[4]];
  const boot = ribbon([k, a, f], [w[2] * 1.12, w[3], w[4]]);
  P.fill(boot.poly, { col: "#1b1538", ink: INK, inkW: 3.2, shade: "#0c0920", shadeW: 26, rim, rimW: 6 });
  const mixp = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  const g = ribbon([mixp(k, a, -0.05), mixp(k, a, 0.45), mixp(k, a, 0.92)], [w[2] * 0.85, w[2] * 0.6, 14]);
  P.fill(g.poly, { col: METAL.base, shade: METAL.shade, shadeW: 30, ink: INK, inkW: 2.8, rim, rimW: 4 });
  P.line([mixp(k, a, 0.02), mixp(k, a, 0.5), mixp(k, a, 0.86)], [0, 7, 0], METAL.deep);
  for (const u of [0.55, 0.78]) P.line([mixp(mixp(k, a, u), [mixp(k, a, u)[0] - 60, mixp(k, a, u)[1]], 0.7), mixp(k, a, u + 0.04), mixp(mixp(k, a, u), [mixp(k, a, u)[0] + 60, mixp(k, a, u)[1]], 0.7)], [0, 3.4, 0], INK, { clip: boot.poly });
  for (const [i, j] of [[0, 0.5], [1, 0.62]]) P.line([mixp(spine[i], spine[i + 1], j), [mixp(spine[i], spine[i + 1], j + 0.2)[0] - 20, mixp(spine[i], spine[i + 1], j + 0.25)[1]], mixp(spine[i], spine[i + 1], 0.98)], [0, 6, 0], INK, { clip: cloth.poly });
}

const CHEST = [[560, 440], [640, 424], [720, 440], [688, 462], [640, 566], [592, 462]];
const TORSO = [[452, 462, 1], [540, 430], [592, 448], [640, 560, 1], [688, 448], [740, 430], [830, 462, 1], [838, 540], [794, 640], [748, 720], [744, 790, 1], [536, 790, 1], [532, 720], [486, 640], [444, 540]];
function torso(P, o) {
  const { t = 0, wind = 1, rim = RIM } = o, s = sway(t, wind);
  P.fill(CHEST, { col: FUR.pale, col2: FUR.light, grad: [640, 560, 640, 460], ink: INK, inkW: 2.8, tex: 0.35, rim, rimW: 6, rimDir: [0.9, -0.2] });
  for (let i = 0; i < 30; i++) { const x = 590 + 100 * hash(i + 11), y = 470 + 70 * hash(i + 47), d = (x - 640) * 0.08; P.line([[x, y], [x + d * 0.5, y + 9], [x + d, y + 17]], [0, 2.4, 0], FUR.fur, { clip: CHEST }); }
  // the wrap tunic
  P.fill(TORSO, { col: "#3b2a6e", col2: "#1d1442", grad: [560, 450, 720, 780], hard: 0.5, ink: INK, inkW: 3.4, tex: 0.3, shade: "#1b123c", shadeW: 36, rim, rimW: 9, rimDir: [0.9, -0.3] });
  const T = { clip: TORSO };
  P.fill([[460, 480], [545, 445], [590, 462], [560, 520], [492, 540]], { ...T, col: "#5a47a0" });
  P.fill([[824, 470], [740, 440], [700, 452], [730, 520], [800, 530]], { ...T, col: "#5a47a0" });
  for (const [q, w] of [[[[590, 446], [612, 520], [660, 610], [690, 700], [712, 790]], 30], [[[692, 446], [672, 508], [646, 566], [604, 640], [544, 700]], 30]]) {
    P.line(q, [w, w, w * 0.7], INK, T); P.line(q, [w - 8, w - 8, w * 0.7 - 6], CLOTH.lining, T); P.line(q.map(([x, y]) => [x - 9, y + 2]), [2.6, 2.6, 2], METAL.base, T);
  }
  for (const q of [[[490, 570], [540, 620], [574, 690]], [[800, 560], [752, 626], [728, 706]], [[520, 690], [590, 720], [640, 776]], [[770, 640], [720, 660], [700, 706]], [[470, 540], [520, 556], [566, 588]]]) P.line(q, [0, 8, 0], CLOTH.line, T);
  // the spiral clasp where the wrap crosses
  P.fill(Array.from({ length: 16 }, (_, i) => [646 + 40 * Math.cos(i / 2.546), 578 + 40 * Math.sin(i / 2.546)]), { col: METAL.base, shade: METAL.shade, shadeW: 22, ink: INK, inkW: 3, rim, rimW: 5 });
  P.line(Array.from({ length: 40 }, (_, i) => { const a = i * 0.34, r = 30 * (1 - i / 44); return [646 + r * Math.cos(a), 578 + r * Math.sin(a)]; }), [7, 5, 1], METAL.deep);
  // sash, knot and the two ends the wind takes
  for (const [i, spine] of [[[700, 810], [850, 850], [960, 930], [1100, 930]], [[690, 830], [790, 930], [850, 1040], [960, 1090]]].entries()) {
    const r = ribbon(spine.map(([x, y], j) => { const d = s(i * 3 + j, j * 0.9); return [x + d[0], y + d[1]]; }), [50, 82, 66, 24]);
    P.fill(r.poly, { col: HAIR.mid, col2: HAIR.deep, grad: [700, 820, 1060, 1040], hard: 0.6, ink: INK, inkW: 3, rim, rimW: 5 });
    P.line(r.mid, [0, 10, 6, 0], HAIR.deep, { clip: r.poly });
  }
  const belt = [[528, 756, 1], [640, 776], [752, 752, 1], [760, 830, 1], [640, 856], [520, 832, 1]];
  P.fill(belt, { col: HAIR.mid, col2: HAIR.dark, grad: [640, 760, 640, 850], ink: INK, inkW: 3.2, tex: 0.3, rim, rimW: 5 });
  for (const y of [786, 808]) P.line([[524, y - 6], [640, y + 14], [756, y - 10]], [3, 6, 3], HAIR.deep, { clip: belt });
  P.fill([[668, 786], [712, 776], [728, 812], [700, 848], [666, 830]], { col: HAIR.lit, shade: HAIR.dark, shadeW: 18, ink: INK, inkW: 3 });
  // the split front panel
  const d = s(9, 0.8), panel = [[588, 848, 1], [696, 848, 1], [716 + d[0], 1010 + d[1]], [684 + d[0], 1096 + d[1], 1], [640, 1020, 1], [600 + d[0] * 0.6, 1070, 1], [574, 980]];
  P.fill(panel, { col: CLOTH.out, col2: CLOTH.far, grad: [640, 850, 660, 1080], ink: INK, inkW: 3, tex: 0.3, rim, rimW: 5 });
  P.line([[604, 852], [596, 960], [608, 1046]], [5, 4, 0], METAL.base, { clip: panel }); P.line([[682, 852], [696, 960], [682, 1070]], [5, 4, 0], METAL.base, { clip: panel });
}

// a spiral-shell guard on the free shoulder
function pauldron(P, o) {
  const rim = o.rim ?? RIM;
  for (const [dy, k] of [[60, 0.82], [28, 0.92], [0, 1]]) {
    const q = [[766, 462, 1], [806, 420], [866, 420], [912, 462], [928, 524, 1], [880, 502], [826, 500], [780, 516, 1]].map(([x, y, c]) => [840 + (x - 840) * k + (1 - k) * 90, y + dy, ...(c ? [1] : [])]);
    P.fill(q, { col: METAL.base, col2: METAL.shade, grad: [830, 430 + dy, 880, 520 + dy], hard: 0.8, ink: INK, inkW: 3.2, shade: METAL.deep, shadeW: 18, rim, rimW: 6 });
  }
  P.line(Array.from({ length: 44 }, (_, i) => { const a = 2.4 + i * 0.32, r = 44 * (1 - i / 50); return [846 + r * Math.cos(a) * 1.2, 463 + r * Math.sin(a) * 0.78]; }), [8, 5, 1], METAL.deep);
  P.line([[790, 446], [826, 426], [866, 426]], [0, 8, 0], METAL.hi);
}

function limb(P, a, b, w, o) {
  const rim = o.rim ?? RIM, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n) || 1, bulge = w[1] * 0.07;
  const r = ribbon([a, [m[0] + (n[0] / l) * bulge, m[1] + (n[1] / l) * bulge], b], w, 12);
  P.fill(r.poly, { col: FUR.fur, col2: FUR.dark, grad: [a[0] - 60, a[1] - 60, a[0] + 60, a[1] + 90], hard: 0.6, jag: 10, ink: INK, inkW: 3.2, tex: 0.35, shade: FUR.dark, shadeW: 24, rim, rimW: 6 });
  return r;
}
function bracer(P, a, b, o) {
  const rim = o.rim ?? RIM, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, at = (u, v, c) => [a[0] + dx * u - (dy / l) * v, a[1] + dy * u + (dx / l) * v, ...(c ? [1] : [])];
  const q = [at(0.36, -41, 1), at(0.62, -34), at(0.93, -25, 1), at(0.97, 0), at(0.93, 25, 1), at(0.62, 36), at(0.36, 43, 1), at(0.42, 0)];
  P.fill(q, { col: METAL.base, shade: METAL.shade, shadeW: 14, ink: INK, inkW: 3, rim, rimW: 5 });
  P.fill([at(0.34, 8), at(0.62, 9), at(1, 4), at(1, 50), at(0.34, 56)], { clip: q, col: METAL.shade });
  for (const u of [0.54, 0.8]) P.line([at(u, -44), at(u + 0.07, 0), at(u, 44)], [6, 8, 6], METAL.deep, { clip: q });
  P.line([at(0.42, -18), at(0.66, -15), at(0.9, -12)], [0, 7, 0], METAL.hi, { clip: q });
}
function sleeve(P, s, e, h, o) {
  const rim = o.rim ?? RIM, m = [mix(e[0], h[0], 0.45), mix(e[1], h[1], 0.45)];
  const r = ribbon([[s[0], s[1]], e, m], [120, 104, 92], 14);
  P.fill(r.poly, { col: "#5840b0", col2: "#261a62", grad: [s[0], s[1] - 60, e[0], e[1] + 70], hard: 0.55, jag: 16, ink: INK, inkW: 3.4, tex: 0.25, shade: "#1d1450", shadeW: 26, rim, rimW: 7 });
  const S = { clip: r.poly };
  P.line([[mix(s[0], e[0], 0.3), mix(s[1], e[1], 0.3) + 24], [e[0], e[1] + 10], [m[0], m[1] + 22]], [0, 15, 0], CLOTH.line, S);
  P.line([[mix(s[0], e[0], 0.2), mix(s[1], e[1], 0.2) - 22], [e[0], e[1] - 20], [mix(e[0], m[0], 0.6), mix(e[1], m[1], 0.6) - 18]], [0, 9, 0], CLOTH.lit, S);
  const dx = m[0] - e[0], dy = m[1] - e[1], l = Math.hypot(dx, dy) || 1, band = (back) => [[m[0] - (dx / l) * back - (dy / l) * 70, m[1] - (dy / l) * back + (dx / l) * 70], [m[0] - (dx / l) * (back - 8), m[1] - (dy / l) * (back - 8)], [m[0] - (dx / l) * back + (dy / l) * 70, m[1] - (dy / l) * back - (dx / l) * 70]];
  P.line(band(9), [20, 20, 20], INK, S);
  P.line(band(9), [12, 12, 12], METAL.base, S);
}

// the staff arm: arm 0 holds the staff across the body, 1 thrusts it at the sky
export function staffArm(arm = 0) {
  const R = Math.PI / 180, S = [492, 500], up = mix(120, 208, arm) * R, fore = mix(214, 262, arm) * R;
  const E = [S[0] + 172 * Math.cos(up), S[1] + 172 * Math.sin(up)], H = [E[0] + 168 * Math.cos(fore), E[1] + 168 * Math.sin(fore)];
  return { shoulder: S, elbow: E, hand: H, angle: mix(-96, -77, arm) * R };
}
function drawStaffArm(P, o) {
  // low: the staff grounded beside him, upright in the fist
  const a = o.hold ?? (o.low ? { shoulder: [492, 500], elbow: [372, 640], hand: [296, 566], angle: -1.72 } : staffArm(o.arm)), rim = o.rim ?? RIM;
  limb(P, a.elbow, a.hand, [78, 74, 48], o);
  sleeve(P, a.shoulder, a.elbow, a.hand, o);
  bracer(P, a.elbow, a.hand, o);
  const angle = a.angle + (o.swing ?? 0);
  if (o.staff !== false) staff(P, a.hand, angle, { t: o.t, glow: o.glow ?? EXPR[o.expr ?? "calm"].glow - 0.6 + 0.8 * (o.arm ?? 0), rim });
  fist(P, a.hand, angle, { rim });
}

// ---- the two handed thrust: the fork comes at the lens, so everything down the shaft grows ----------------------------------------
export function thrustArm(push = 1) {
  const ang = 0.2, back = (1 - push) * 150, v = [Math.cos(ang), Math.sin(ang)], H = [570 - v[0] * back, 640 - v[1] * back];
  const grow = (u) => Math.min(1.2, Math.max(0, u / 500));
  const lens = (x, y) => { const u = (x - H[0]) * v[0] + (y - H[1]) * v[1], w = -(x - H[0]) * v[1] + (y - H[1]) * v[0], k = grow(u), s = 1 + 1.1 * k, U = u * (1 + 0.22 * k); return [H[0] + v[0] * U - v[1] * w * s, H[1] + v[1] * U + v[0] * w * s, s]; };
  const along = (u) => [H[0] + v[0] * u, H[1] + v[1] * u];
  return { hand: H, angle: ang, lens, along, front: lens(...along(215)), tip: lens(...along(505)) };
}
function drawThrust(P, o) {
  const a = thrustArm(o.push), rim = o.rim ?? RIM, E = [420, 650], E2 = [920, 560], F = [a.front[0], a.front[1]];
  limb(P, E2, F, [96, 110, 100], o); sleeve(P, [806, 502], E2, F, o); bracer(P, E2, F, o);
  P.with(a.lens, () => staff(P, a.hand, a.angle, { t: o.t, glow: o.glow ?? 1.4, rim }));
  P.with(a.lens, () => fist(P, a.along(215), a.angle, { rim }));
  limb(P, E, a.hand, [86, 82, 56], o); sleeve(P, [492, 500], E, a.hand, o); bracer(P, E, a.hand, o);
  fist(P, a.hand, a.angle, { rim });
}
// the standing collar's front lip, over the jaw: the head sits down in it, with no neck
function lip(P, o) {
  const q = [[484, 438, 1], [548, 456], [640, 468], [732, 456], [796, 438, 1], [788, 478], [724, 512], [640, 532, 1], [556, 512], [492, 462]];
  P.fill(q, { col: CLOTH.out, col2: CLOTH.far, grad: [640, 420, 640, 520], ink: INK, inkW: 3.6, tex: 0.25, shade: "#160f36", shadeW: 20, rim: o.rim ?? RIM, rimW: 7 });
  P.line([[496, 448], [556, 464], [640, 478], [724, 464], [784, 448]], [3, 8, 8, 8, 3], METAL.base, { clip: q });
  for (const m of [(p) => p, flip]) P.line(m([[540, 446], [600, 488], [640, 532]]), [8, 6, 3], CLOTH.lining, { clip: q });
}

// ---- the whole of him --------------------------------------------------------------------------------------------------------------
function scaled(P, k) {
  if (k === 1) return P;
  const ik = k ** 0.6, f = (o = {}) => ({ ...o, inkW: (o.inkW ?? 0) * ik, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k });
  return { fill: (q, o) => P.fill(q, f(o)), line: (q, w, c, o) => P.line(q, w, c, f(o)), with: (fn, d) => P.with(fn, d) };
}
export { scaled };
// the real collar, wrap and fringe on their own, for the frames where the pup is being dressed
export { collar, lip, pauldron, torso };
export const hair = (P, o) => P.with(headT, () => maneFront(P, { rim: RIM, cool: COOL, ...o }));

const legs = (P, o) => P.with(squat, () => {
  leg(P, [[580, 820], [520, 940], [488, 1056], [452, 1210], [412, 1318]], [160, 160, 116, 76, 96], o);
  leg(P, [[702, 820], [768, 930], [816, 1040], [812, 1190], [856, 1316]], [160, 158, 116, 76, 96], o);
  for (const [x, d] of [[412, -1], [856, 1]]) P.fill([[x - 46 * d, 1290, 1], [x + 20 * d, 1282], [x + 100 * d, 1318], [x + 108 * d, 1340, 1], [x - 44 * d, 1342, 1]], { col: "#1b1538", ink: INK, inkW: 3.2, rim: o.rim ?? RIM, rimW: 6, shade: "#0c0920", shadeW: 20 });
});

function draw(P, o) {
  const { t = 0, expr = "calm" } = o, e = EXPR[expr], thrust = o.pose === "thrust";
  if (o.halo !== false) halo(P, { x: 650, y: 244, r: 372, w: 68, tilt: -0.3, t, glow: (o.glow ?? e.glow) * 0.8, draw: o.loop ?? 1 });
  if (o.body !== false) cloak(P, o);
  P.with(maneT, () => P.with(turn(o), () => maneBack(P, { ...o, rim: o.rim ?? RIM })));
  if (o.body !== false) {
    collar(P, o);
    legs(P, o);
    torso(P, o);
    if (!thrust && o.arms !== false) { // the free arm, out and down, fingers spread
      // reach: the open hand thrown up and out
      const [E, W, turned] = o.reach ? [[952, 540], [1036, 416], -1.05] : [[908, 628], [956, 748], 1.02];
      limb(P, E, W, [76, 72, 46], o); sleeve(P, [806, 502], E, W, o); bracer(P, E, W, o); openHand(P, W, turned, { rim: o.rim ?? RIM });
    }
    pauldron(P, o);
  }
  head(P, o);
  if (o.body !== false) { lip(P, o); if (thrust) drawThrust(P, o); else if (o.arms !== false) drawStaffArm(P, o); }
}

// three-quarter back: a round skull, the muzzle and whisker pad breaking the outline on the right, one eye
const backT = (x, y) => [640 + (x - 640) * 1.2, 300 + (y - 300) * 1.06 + 58];
const TURNED = [[650, 96], [724, 106], [778, 142], [808, 192], [820, 228], [858, 236], [894, 254], [912, 286], [910, 320], [890, 348, 1], [860, 358], [844, 382], [794, 398], [712, 402], [612, 386], [548, 338], [524, 254], [540, 170], [588, 116]];
const round = (x, y, rx, ry) => Array.from({ length: 16 }, (_, i) => [x + rx * Math.cos((i / 16) * 6.283), y + ry * Math.sin((i / 16) * 6.283)]);
function turnedHead(P, o) {
  const { rim } = o, on = { clip: TURNED };
  P.fill(TURNED, { col: FUR.fur, col2: FUR.dark, grad: [800, 180, 580, 340], hard: 0.7, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 11, rimDir: [1, -0.3] });
  // cream muzzle running into the chin, one soft shadow along the jaw, the cheek's lit plane
  P.fill([[790, 262], [830, 236], [884, 242], [930, 270], [930, 350], [880, 410], [786, 410], [774, 322]], { ...on, col: CREAM, col2: CREAM2, grad: [850, 290, 830, 370], hard: 0.8 });
  P.fill([[920, 350], [856, 362], [780, 370], [700, 364], [620, 336], [560, 290], [520, 430], [930, 430]], { ...on, col: "#77739a", a1: 0.8, soft: 3 });
  P.fill([[660, 254], [708, 238], [750, 258], [750, 300], [712, 322], [676, 300]], { ...on, col: FUR.light, soft: 3, a1: 0.7 });
  P.fill(round(742, 296, 32, 16), { ...on, col: "#f4a0b0", a1: 0.9, soft: 3 });
  // the two whisker pads, then the mouth clear below them: the pup's little w, its corner cocked up
  const pad = (x, y, rx, ry) => P.fill(round(x, y, rx, ry), { col: CREAM, col2: CREAM2, grad: [x, y - 10, x, y + ry], hard: 0.8, ink: INK, inkW: 2.8 });
  pad(900, 292, 24, 32);
  pad(850, 296, 54, 38);
  for (const [u, v] of [[-22, -6], [-4, -11], [15, -3], [-14, 13], [8, 15], [28, 12]]) P.fill(round(850 + u, 296 + v, 2.8, 2.6), { col: INK, wob: 0 });
  P.line([[906, 322], [886, 342], [866, 332], [842, 352], [816, 344], [796, 322]], [3, 6, 5, 6, 5, 0], INK);
  P.line([[864, 366], [842, 372], [820, 366]], [0, 3.4, 0], INK);
  P.fill([[860, 240], [886, 232], [914, 240], [922, 258], [908, 274], [888, 280], [870, 264]], { col: "#2b2740", ink: INK, inkW: 3.4 });
  P.line([[870, 244], [888, 240], [904, 246]], [0, 5, 0], "#a9adbb");
  for (let i = 0; i < 3; i++) P.line([[876 - i * 8, 290 + i * 11], [940, 280 + i * 20], [990 - i * 8, 300 + i * 30]], [3.6, 2.4, 0], "#f6eeea");
  P.with((x, y) => [748 + (x - 748) * 1.42, 230 + (y - 230) * 1.42, 1.42], () => eye(P, 748, 230, -1, o, 0.86));
  // the warden's brow mark, the same as from the front
  P.fill([[696, 166, 1], [744, 172], [792, 190], [820, 218, 1], [780, 206], [740, 192], [712, 182]], { col: HAIR.dark, col2: HAIR.deep, grad: [750, 180, 750, 214], hard: 0.7, ink: INK, inkW: 2.6 });
}
export function back(P, o = {}) {
  const { t = 0, wind = 1 } = o, rim = o.rim ?? RIM;
  halo(P, { x: 650, y: 244, r: 372, w: 68, tilt: -0.3, t, glow: 1.4, draw: o.loop ?? 0.2 });
  cloak(P, o);
  const coil = Array.from({ length: 60 }, (_, i) => { const a = i * 0.27, r = 160 * (1 - i / 72); return [640 + r * Math.cos(a), 740 + r * Math.sin(a)]; });
  P.line(coil, [26, 18, 4], INK); P.line(coil, [15, 10, 2], [1.6, 1.0, 0.25]);
  // the standing collar, seen from behind
  P.fill([[470, 500, 1], [392, 244], [520, 360], [640, 392], [760, 360], [926, 250], [810, 500, 1], [640, 560]], { col: CLOTH.out, col2: CLOTH.far, grad: [640, 300, 640, 540], ink: INK, inkW: 4, tex: 0.25, rim, rimW: 10 });
  P.with(maneT, () => maneBack(P, { ...o, rim }));
  P.with(backT, () => {
    turnedHead(P, { rim, glow: o.glow ?? 1.3, open: 0.95, look: [6, 0] });
    // the mane over the back of the skull, cut into the same pointed tufts as the fringe; the face stays clear
    const wave = sway(t, wind), tuft = (pts) => pts.map(([x, y, c], n) => { const d = c && y > 200 ? wave(n, 0.8) : [0, 0]; return [x + d[0], y + d[1], ...(c ? [1] : [])]; });
    const mass = tuft([[700, 96], [600, 84], [540, 106], [446, 92, 1], [496, 160], [372, 190, 1], [478, 236], [330, 320, 1], [486, 318], [384, 456, 1], [520, 386], [492, 546, 1], [590, 414], [622, 520, 1], [650, 372], [608, 300], [594, 228], [624, 170], [690, 140]]);
    P.fill(mass, { col: HAIR.mid, col2: HAIR.dark, grad: [640, 140, 500, 480], hard: 0.6, ink: INK, inkW: 3.8, rim, rimW: 9 });
    for (const q of [[[600, 130], [520, 190], [410, 200]], [[590, 180], [520, 290], [390, 318]], [[592, 240], [540, 350], [430, 424]], [[604, 300], [570, 420], [516, 500]], [[624, 340], [624, 430], [622, 490]]]) P.line(q, [0, 20, 0], HAIR.deep, { clip: mass });
    for (const q of [[[640, 108], [560, 130], [486, 118]], [[610, 150], [540, 230], [430, 262]], [[596, 280], [520, 360], [440, 390]]]) P.line(q, [0, 14, 0], HAIR.lit, { clip: mass });
    const lock = ribbon([[610, 104], [700, 100], [774, 122 + 4 * Math.sin(t * 9)], [826, 160]], [50, 52, 28, 0]);
    P.fill(lock.poly, { col: HAIR.lit, col2: HAIR.mid, grad: [660, 100, 820, 190], hard: 0.7, ink: INK, inkW: 3.4, rim, rimW: 7 });
    const bang = [[572, 150], [636, 96], [720, 88], [792, 112], [846, 152, 1], [798, 152], [812, 200, 1], [766, 160], [748, 196, 1], [724, 152], [682, 200, 1], [676, 150], [622, 214, 1], [616, 168]];
    P.line([[606, 200], [660, 160], [730, 152], [802, 172]], [8, 14, 14, 8], INK);
    P.line([[608, 199], [660, 161], [730, 153], [800, 171]], [4, 8, 8, 4], METAL.base);
    P.fill(bang, { col: HAIR.lit, col2: HAIR.mid, grad: [700, 90, 720, 200], hard: 0.7, ink: INK, inkW: 3.4, rim, rimW: 7 });
    for (const q of [[[660, 110], [640, 150], [626, 196]], [[708, 104], [694, 150], [684, 186]], [[756, 112], [750, 150], [748, 180]]]) P.line(q, [0, 7, 0], HAIR.deep, { clip: bang });
    P.fill(Array.from({ length: 12 }, (_, n) => [770 + 13 * Math.cos(n / 1.91), 158 + 15 * Math.sin(n / 1.91)]), { col: METAL.base, shade: METAL.shade, shadeW: 9, ink: INK, inkW: 2.4 });
    P.fill(Array.from({ length: 12 }, (_, n) => [771 + 6 * Math.cos(n / 1.91), 158 + 7 * Math.sin(n / 1.91)]), { col: [1.5, 1.0, 0.3], ink: INK, inkW: 1.6 });
  });
  drawStaffArm(P, o);
}

// The character. o: t, wind, yaw, pitch, roll, expr "calm" | "power" | "shout", arm 0..1, glow, rim, loop 0..1,
// halo / body / staff: false leaves that out; low: staff down; reach: free hand up; pose "thrust" with push 0..1; jaw scales the shout. at: [x, y] of the feet with h: height in sheet px places a small figure.
export function figure(P, o = {}) {
  if (o.boil !== false) P.boil = Math.floor((o.t ?? 0) * 8) % 3;
  if (!o.at) return draw(P, o);
  const [x, y] = o.at, k = (o.h ?? HEIGHT * 0.5) / HEIGHT;
  P.with((px, py) => [x + (px - 640) * k, y + (py - FEET) * k, k], () => draw(scaled(P, k), o));
}

// lightning crawling over him; drawn after figure()
export function crackle(P, o = {}) {
  const { t = 0, k = 1, n = 5 } = o, f = Math.floor(t * 12);
  const spots = [[300, 330], [420, 640], [900, 470], [980, 760], [520, 1050], [820, 1100], [380, 120], [960, 250]];
  for (let i = 0; i < n; i++) {
    const [x, y] = spots[(i + f * 3) % spots.length], a = hash(f + i * 9) * 6.283, L = 90 + 130 * hash(f + i * 23);
    bolt(P, [x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L], { t, seed: i * 71, w: 3 * k, jag: 0.28, branches: 1, k: 0.95 });
  }
}

// where the fork's point is, in sheet px, for the same options figure() gets: the film hangs its lightning there
export function tip(o = {}) {
  let [x, y] = o.pose === "thrust" ? thrustArm(o.push).tip : (() => { const a = staffArm(o.arm); const an = a.angle + (o.swing ?? 0); return [a.hand[0] + 500 * Math.cos(an), a.hand[1] + 500 * Math.sin(an)]; })();
  if (!o.at) return [x, y];
  const k = (o.h ?? HEIGHT * 0.5) / HEIGHT;
  return [o.at[0] + (x - 640) * k, o.at[1] + (y - FEET) * k];
}

// The two tone card: the real figure thresholded to one ink, every part cut from the next by a line of bare paper.
// o: the same options figure() gets (without at); k is the drawing's size on the sheet, for the weight of the paper lines.
export function card(P, ink, paper, o = {}) {
  const k = o.k ?? 1, light = (c) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
  const tone = (c, at) => (light(c ?? "#000000") > at ? paper : ink);
  const two = {
    fill: (q, f = {}) => {
      if (f.add || (f.soft ?? 0) > 1.5 || (f.a1 ?? 1) < 0.9) return;
      const col = tone(f.col, 0.72);
      P.fill(q, { z: f.z, clip: f.clip, cut: f.cut, col, ink: col === ink ? paper : ink, inkW: f.inkW ? Math.max(2.6, 6.5 * k) : 0, inkV: 0.5, wob: 1 });
    },
    line: (q, w, c, f = {}) => { if (!f.add && !f.soft && (f.a1 ?? 1) > 0.5) P.line(q, w, tone(c, 0.6), { z: f.z, clip: f.clip, step: f.step, wob: 0 }); },
    with: (fn, d) => P.with(fn, d),
  };
  figure(two, { ...o, boil: false, glow: 0 });
}

export const PALETTE = { hair: HAIR, cloth: CLOTH, rim: RIM, cool: COOL, gold: GOLD, sky: mixc("#2a1c66", "#000000", 0), deep: scale("#2a1c66", 0.3) };

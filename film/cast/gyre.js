// Gyre, warden of the closed loop: an original storm-king seal made for this film (the file keeps the pipeline's name).
// A persimmon mane whose crest curls back on itself, a one-edged halo, a violet storm cloak, silver, a forked staff, gold lightning.
import { mix, mixc, scale } from "../painter.js";
import { SKULL, flip, hash, sealHead, turn } from "./seal-head.js";
import { HAIR, fringe, maneBack, maneFront, maneOutline, sway } from "./gyre-mane.js";
import { FUR, GOLD, INK, METAL, bolt, fist, halo, openHand, ribbon, staff } from "./gyre-gear.js";

export { bolt, halo, staff, turn };
const CLOTH = { out: "#43309c", far: "#1b1250", lit: "#6a50c8", line: "#0b0822", lining: "#b32e56", liningDark: "#611441" };
const RIM = "#ffc457", COOL = "#8f7bff";
const PAL = { ...FUR, dark: "#6b6582", ink: INK, eye: "#27e39a", eyeDark: "#033a2c", eyeHot: [0.55, 1.9, 1.15], nose: "#2b2740" };
const EXPR = {
  calm: { open: 0.7, grin: 0, glow: 0.9, brow: -1 },
  power: { open: 1, grin: 0.85, glow: 1.8, brow: 2 },
  shout: { open: 0.92, grin: 0, glow: 1.6, brow: 5, shout: 1 },
};
// camera framings: hand one to F.cels
export const CAM = { close: { x: 640, y: 210, zoom: 3, roll: -0.04 }, bust: { x: 640, y: 262, zoom: 0.9 }, full: { x: 630, y: 572, zoom: 0.455 } };
const HEIGHT = 1420, FEET = 1330;

// ---- the face over sealHead: circlet, brow tufts, earring, the mouths ----------------------------------------------------------------
function face(P, o) {
  const { brow = 0, shout = 0, grin = 0, t = 0 } = o;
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
  if (!shout && grin < 0.3) { // the closed smirk, one fang out
    P.line([[612, 298], [642, 303], [668, 297], [686, 282]], [1, 3.6, 3, 0], INK, { z: 28 });
    P.fill([[658, 299, 1], [671, 296, 1], [665, 313, 1]], { z: 28, col: "#efe8e4", ink: INK, inkW: 1.6 });
  }
  if (shout) {
    const maw = [[574, 286, 1], [608, 298], [640, 291, 1], [672, 298], [706, 286, 1], [700, 326], [676, 362], [640, 374], [604, 362], [580, 326]];
    P.fill(maw, { z: 24, col: "#3a0a1c", col2: "#160410", grad: [640, 300, 640, 366], ink: INK, inkW: 3.6 });
    const C = { z: 24, clip: maw };
    P.fill([[606, 350], [622, 334], [640, 342], [658, 334], [674, 350], [662, 372], [618, 372]], { ...C, col: "#b8405a", col2: "#751a3a", grad: [640, 336, 640, 370], ink: INK, inkW: 2 });
    P.line([[640, 344], [640, 362]], [2.6, 0], "#5a1030", C);
    const tooth = (x, y, w, h) => P.fill([[x - w, y, 1], [x + w, y, 1], [x + w * 0.1, y + h, 1]], { ...C, col: "#efe8e4", ink: INK, inkW: 1.8 });
    for (const sx of [-1, 1]) { tooth(640 + sx * 47, 291, 10, 33); tooth(640 + sx * 28, 296, 8, 15); tooth(640 + sx * 10, 292, 9, 12); tooth(640 + sx * 36, 366, 9, -25); tooth(640 + sx * 17, 374, 8, -14); }
    P.line([[596, 376], [640, 388], [684, 376]], [0, 3, 0], INK, { z: 20 });
  }
  // one long ear-ring cord with a silver ring and a gold drop
  const d = 4 * Math.sin(t * 3.1);
  P.line([[524, 250], [516 + d * 0.5, 292], [514 + d, 326]], [3, 3], INK, { z: 16 });
  P.line(oval(514 + d, 346, 17, 21).concat([[531 + d, 346]]), [7, 7], METAL.base, { z: 16 });
  P.fill([[514 + d * 1.3, 366, 1], [524 + d * 1.3, 392], [514 + d * 1.4, 410, 1], [504 + d * 1.3, 392]], { z: 16, col: "#ffd36a", shade: "#a8641e", shadeW: 9, ink: INK, inkW: 2 });
}

// what the sealHead shading lacks for this light: the fringe's cast shadow, one hard shadow side, the warden's cheek loops
function shade(P, o) {
  const { t = 0, wind = 1, rim, open = 1, look = [0, 0], glow = 1 } = o, on = { clip: SKULL };
  P.fill(fringe(t, wind).map(([x, y, c]) => [x - 5, y + 15, c]), { ...on, z: 14, col: "#35224f", a1: 0.62 });
  P.fill([[748, 140, 1], [810, 140], [810, 420], [640, 420, 1], [692, 372], [736, 332], [744, 276], [722, 230, 1], [750, 212]], { ...on, z: 8, col: "#3b2766", a1: 0.5 });
  P.line([[762, 176], [774, 224], [775, 278], [766, 330], [724, 372]], [0, 7, 9, 6, 0], rim, { ...on, z: 0 });
  for (const m of [(p) => p, flip]) {
    // one tapering blade of paint under each outer eye, apart from the whiskers
    P.fill(m([[543, 240, 1], [556, 246], [547, 268], [522, 300, 1], [531, 270], [534, 252]]), { ...on, z: 14, col: HAIR.mid, col2: HAIR.dark, grad: [546, 244, 526, 296], ink: INK, inkW: 1.8 });
  }
  if (open < 0.5) return;
  // the loop in each eye
  for (const x of [580, 700]) P.line(Array.from({ length: 13 }, (_, i) => [x + look[0] + 6.6 * Math.cos(i / 1.91), 198.5 + look[1] + 6.6 * Math.sin(i / 1.91)]), [1.7, 1.7], [2.2 * glow, 1.5 * glow, 0.35], { z: 14, wob: 0 });
}

export function head(P, o = {}) {
  const e = { ...(EXPR[o.expr ?? "calm"]), ...o, rim: o.rim ?? RIM };
  P.with(turn(o), () => {
    sealHead(P, { t: o.t, open: e.open, grin: e.grin, brow: e.brow, glow: e.glow, look: o.look, four: false, pal: PAL, rim: e.rim });
    shade(P, e);
    face(P, e);
    if (e.hair !== false) maneFront(P, { ...e, cool: o.cool ?? COOL });
  });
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
  P.fill(q, { z: -30, col: CLOTH.out, col2: CLOTH.far, grad: [640, 430, 960, 1080], hard: 0.55, jag: 50, ink: INK, inkW: 4.2, tex: 0.25, rim, rimW: 12, rimDir: [0.85, -0.4] });
  const C = { z: -30, clip: q };
  // the lining the wind turns over
  P.fill([[880, 616, 1], q[6], q[7], [q[8][0] - 40, q[8][1] - 14], q[9], [q[10][0] - 66, q[10][1] - 46], q[11], [q[12][0] + 16, q[12][1] - 90], [846, 784]], { ...C, col: CLOTH.lining, col2: CLOTH.liningDark, grad: [960, 700, 1160, 1040], hard: 0.8, jag: 34, ink: INK, inkW: 3 });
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
    [[[548, 470], [470, 420], [430, 330], [392 + d[0], 244 + d[1], 1], [492, 300], [566, 380], [590, 450]], [-0.9, -0.3], [[540, 446], [478, 392], [430, 296], [500, 340], [566, 420]]],
    [[[732, 470], [812, 420], [862, 330], [926 + d[0], 250 + d[1], 1], [800, 300], [716, 380], [690, 450]], [0.9, -0.3], [[740, 446], [808, 392], [880, 296], [790, 340], [716, 420]]],
  ]) {
    P.fill(q, { z: -20, col: CLOTH.out, col2: CLOTH.far, grad: [640, 260, 640, 470], ink: INK, inkW: 3.6, tex: 0.25, rim: dir[0] < 0 ? COOL : rim, rimW: 7, rimDir: dir });
    P.fill(inner, { z: -20, clip: q, col: CLOTH.lining, col2: CLOTH.liningDark, grad: [640, 280, 640, 460], hard: 0.7, ink: METAL.base, inkW: 2.6 });
  }
}

function leg(P, spine, w, o) {
  const rim = o.rim ?? RIM, cloth = ribbon(spine.slice(0, 3), w.slice(0, 3).map((v, i) => v * [1.08, 1.34, 1.16][i]));
  P.fill(cloth.poly, { hard: 0.6, jag: 30, col: "#4d3a9e", col2: "#2a1d66", grad: [640, 820, 640, 1100], ink: INK, inkW: 3.2, tex: 0.3, shade: "#160f36", shadeW: 40, rim, rimW: 7 });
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

const NECK = [[548, 300], [538, 380], [500, 440], [520, 520], [640, 590], [760, 520], [780, 440], [742, 380], [732, 300]];
const TORSO = [[452, 462, 1], [540, 430], [592, 448], [640, 560, 1], [688, 448], [740, 430], [830, 462, 1], [838, 540], [794, 640], [748, 720], [744, 790, 1], [536, 790, 1], [532, 720], [486, 640], [444, 540]];
function torso(P, o) {
  const { t = 0, wind = 1, rim = RIM } = o, s = sway(t, wind);
  P.fill(NECK, { col: FUR.light, col2: FUR.fur, grad: [640, 560, 640, 380], ink: INK, inkW: 2.8, tex: 0.35, rim, rimW: 7, rimDir: [0.9, -0.2] });
  const N = { clip: NECK };
  P.fill([[520, 300], [760, 300], [756, 390], [700, 418], [640, 432], [580, 418], [524, 390]], { ...N, col: FUR.dark, a1: 0.95, soft: 3 });
  for (const m of [(p) => p, flip]) P.fill(m([[548, 400], [590, 440], [612, 500], [640, 570], [600, 530], [556, 500], [522, 450]]), { ...N, col: FUR.dark, a1: 0.7, soft: 2 });
  for (let i = 0; i < 80; i++) { const x = 540 + 200 * hash(i + 11), y = 405 + 130 * hash(i + 47), d = (x - 640) * 0.08; P.line([[x, y], [x + d * 0.5, y + 9], [x + d, y + 17]], [0, 2, 0], i % 3 ? FUR.pale : INK, { ...N, a1: 0.65 }); }
  // the wrap tunic
  P.fill(TORSO, { col: "#3b2a6e", col2: "#1d1442", grad: [560, 450, 720, 780], hard: 0.5, jag: 20, ink: INK, inkW: 3.4, tex: 0.3, shade: "#1b123c", shadeW: 36, rim, rimW: 9, rimDir: [0.9, -0.3] });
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
    P.fill(r.poly, { col: HAIR.mid, col2: HAIR.deep, grad: [700, 820, 1060, 1040], hard: 0.6, jag: 24, ink: INK, inkW: 3, rim, rimW: 5 });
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
  const q = [at(0.2, -48, 1), at(0.42, -34), at(0.7, -29), at(0.92, -35, 1), at(0.86, 0), at(0.92, 35, 1), at(0.7, 29), at(0.42, 36), at(0.3, 50, 1), at(0.36, 6, 1)];
  P.fill(q, { col: METAL.base, col2: METAL.shade, grad: [...at(0.5, -34), ...at(0.5, 36)], hard: 0.8, ink: INK, inkW: 3, shade: METAL.deep, shadeW: 14, rim, rimW: 5 });
  P.line([at(0.34, -14), at(0.6, -10), at(0.88, -14)], [0, 8, 0], METAL.hi, { clip: q });
  P.line([at(0.4, 14), at(0.64, 8), at(0.84, 16)], [0, 5, 0], METAL.deep, { clip: q });
  for (const u of [0.52, 0.76]) P.line([at(u, -44), at(u + 0.07, 0), at(u, 44)], [7, 9, 7], HAIR.mid, { clip: q });
}
function sleeve(P, a, b, o) {
  const rim = o.rim ?? RIM, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  // n is the side of the arm that hangs, so the drape always falls under it
  const k = dx < 0 ? -1 : 1, n = [(-dy / l) * k, (dx / l) * k], at = (u, v, x = 0, y = 0, c) => [a[0] + dx * u + n[0] * v + x, a[1] + dy * u + n[1] * v + y, ...(c ? [1] : [])];
  const q = [at(-0.05, -54), at(0.35, -56), at(0.66, -58, 0, 0, 1), at(0.74, 42, 0, 0, 1), at(0.66, 70, 0, 22), at(0.52, 76, 0, 58, 1), at(0.36, 66, 0, 18), at(-0.05, 58)];
  P.fill(q, { col: "#5840b0", col2: "#261a62", grad: [a[0], a[1] - 60, a[0], a[1] + 130], hard: 0.55, jag: 16, ink: INK, inkW: 3.4, tex: 0.25, shade: "#1d1450", shadeW: 26, rim, rimW: 7 });
  const S = { clip: q };
  P.line([at(0.02, -10), at(0.3, 16, 0, 10), at(0.52, 66, 0, 40)], [0, 16, 0], CLOTH.line, S);
  P.line([at(0.14, -36), at(0.44, -18), at(0.66, 24, 0, 8)], [0, 8, 0], CLOTH.lit, S);
  P.line([at(0.64, -62), at(0.69, -8), at(0.73, 46)], [15, 17, 15], INK);
  P.line([at(0.64, -60), at(0.69, -8), at(0.73, 44)], [8, 10, 8], METAL.base);
}

// the staff arm: arm 0 holds the staff across the body, 1 thrusts it at the sky
export function staffArm(arm = 0) {
  const R = Math.PI / 180, S = [492, 500], up = mix(120, 208, arm) * R, fore = mix(214, 262, arm) * R;
  const E = [S[0] + 172 * Math.cos(up), S[1] + 172 * Math.sin(up)], H = [E[0] + 168 * Math.cos(fore), E[1] + 168 * Math.sin(fore)];
  return { shoulder: S, elbow: E, hand: H, angle: mix(-96, -77, arm) * R };
}
function drawStaffArm(P, o) {
  const a = staffArm(o.arm), rim = o.rim ?? RIM;
  limb(P, a.shoulder, a.elbow, [106, 98, 68], o);
  sleeve(P, a.shoulder, a.elbow, o);
  limb(P, a.elbow, a.hand, [78, 74, 48], o);
  bracer(P, a.elbow, a.hand, o);
  if (o.staff !== false) staff(P, a.hand, a.angle, { t: o.t, glow: o.glow ?? EXPR[o.expr ?? "calm"].glow - 0.6 + 0.8 * (o.arm ?? 0), rim });
  fist(P, a.hand, a.angle, { rim });
}

// ---- the whole of him --------------------------------------------------------------------------------------------------------------
function scaled(P, k) {
  if (k === 1) return P;
  const ik = k ** 0.6, f = (o = {}) => ({ ...o, inkW: (o.inkW ?? 0) * ik, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k });
  return { fill: (q, o) => P.fill(q, f(o)), line: (q, w, c, o) => P.line(q, w, c, f(o)), with: (fn, d) => P.with(fn, d) };
}

function draw(P, o) {
  const { t = 0, expr = "calm" } = o, e = EXPR[expr];
  if (o.halo !== false) halo(P, { x: 650, y: 200, r: 372, w: 68, tilt: -0.3, t, glow: (o.glow ?? e.glow) * 0.8, draw: o.loop ?? 1 });
  if (o.body !== false) cloak(P, o);
  P.with(turn(o), () => maneBack(P, { ...o, rim: o.rim ?? RIM }));
  if (o.body !== false) {
    collar(P, o);
    leg(P, [[580, 820], [520, 940], [488, 1056], [452, 1210], [412, 1318]], [152, 150, 106, 68, 86], o);
    leg(P, [[702, 820], [768, 930], [816, 1040], [812, 1190], [856, 1316]], [152, 148, 106, 68, 86], o);
    for (const [x, d] of [[412, -1], [856, 1]]) P.fill([[x - 46 * d, 1290, 1], [x + 20 * d, 1282], [x + 86 * d, 1318], [x + 92 * d, 1340, 1], [x - 44 * d, 1342, 1]], { col: "#1b1538", ink: INK, inkW: 3.2, rim: o.rim ?? RIM, rimW: 6, shade: "#0c0920", shadeW: 20 });
    // the free arm, out and down, fingers spread
    const S = [806, 502], E = [908, 628], W = [956, 748];
    limb(P, S, E, [106, 94, 66], o); sleeve(P, S, E, o);
    torso(P, o);
    limb(P, E, W, [76, 72, 46], o); bracer(P, E, W, o); openHand(P, W, 1.02, { rim: o.rim ?? RIM });
    pauldron(P, o);
  }
  head(P, o);
  if (o.body !== false) drawStaffArm(P, o);
}

// The character. o: t, wind, yaw, pitch, roll, expr "calm" | "power" | "shout", arm 0..1, glow, rim, loop 0..1,
// halo / body / staff: false leaves that out. at: [x, y] of the feet with h: height in sheet px places a small figure.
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
  const a = staffArm(o.arm), x = a.hand[0] + 500 * Math.cos(a.angle), y = a.hand[1] + 500 * Math.sin(a.angle);
  if (!o.at) return [x, y];
  const k = (o.h ?? HEIGHT * 0.5) / HEIGHT;
  return [o.at[0] + (x - 640) * k, o.at[1] + (y - FEET) * k];
}

const power = staffArm(1);
export const SILHOUETTE = [
  cloakPts(0, 1), TORSO, NECK,
  maneOutline(0, 1), fringe(0, 1),
  [[548, 800], [700, 800], [870, 1040], [900, 1340], [810, 1342], [760, 1070], [650, 920], [540, 1070], [460, 1342], [364, 1340], [430, 1050]],
  ribbon([power.shoulder, power.elbow, power.hand], [130, 100, 70]).poly,
  ribbon([[806, 502], [908, 628], [956, 748], [1010, 850]], [120, 96, 80, 40]).poly,
  ribbon([0, 1].map((i) => [power.hand[0] + Math.cos(power.angle) * (i ? 300 : -220), power.hand[1] + Math.sin(power.angle) * (i ? 300 : -220)]), [24, 24]).poly,
  ribbon([0, 1].map((i) => [power.hand[0] + Math.cos(power.angle) * (i ? 500 : 270), power.hand[1] + Math.sin(power.angle) * (i ? 500 : 270)]), [150, 60]).poly,
];
export const PALETTE = { hair: HAIR, cloth: CLOTH, rim: RIM, cool: COOL, gold: GOLD, sky: mixc("#2a1c66", "#000000", 0), deep: scale("#2a1c66", 0.3) };

// The Horizon King's cloak, armour, flippers, curved sword and stubby legs, in the head's sheet coordinates: the head's chin is
// at y = 360, the soles at y = 892. He is the pup grown: a big head, a barrel of a body, hardly any leg.
import { BRONZE, CRIMSON, INK, RIM, head, maneBack, flip, unbig } from "./orsk.js";

export const FUR = { lit: "#f4ebdd", base: "#d8c5bd", dark: "#a3848f" };
const LEATHER = { lit: "#6a2c2a", base: "#3f171f", dark: "#220a14" };
export const FEET = 910;
const GLINT = "#f2b878";
const ink = { ink: INK, inkW: 3.6, inkV: 0.6, tex: 0.25 };
const bronze = (x0, y0, x1, y1) => ({ ...ink, col: BRONZE.base, col2: BRONZE.lit, grad: [x0, y0, x1, y1], hard: 0.92, jag: 10, shade: BRONZE.dark, shadeW: 18 });
const circle = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);

// a frame on a bone: u runs from a to b (0..1), v is px to one side
const bone = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return (u, v = 0) => [a[0] + dx * u - (dy / l) * v, a[1] + dy * u + (dx / l) * v]; };
// prof: [u, width to the left, width to the right]
const tube = (f, prof) => [...prof.map(([u, l]) => f(u, l)), ...[...prof].reverse().map(([u, , r]) => f(u, -r))];

// ---- the cloak: a short fall on the left, three long banners torn out to the right
const CLOAK = [
  [470, 390], [352, 440], [288, 560], [250, 780], [190, 1010], [96, 1262, 1], [236, 1196], [290, 1318, 1], [380, 1176], [480, 1232, 1], [560, 1090],
  [690, 1150], [800, 1296, 1], [836, 1130], [930, 1138], [1060, 1220], [1262, 1330, 1], [1186, 1176], [1074, 1050], [924, 900, 1],
  [1090, 930], [1270, 902], [1500, 976, 1], [1350, 846], [1190, 744], [958, 690, 1],
  [1110, 660], [1270, 546], [1560, 520, 1], [1380, 458], [1230, 404], [1030, 392], [860, 380],
];
// o.tall: the long fall for the close shots, where it is cut off by the frame; otherwise it stops at the soles
export function cloakOutline(o = {}) {
  const { t = 0, wind = 1, tall = false } = o;
  return CLOAK.map(([x, y, c]) => {
    const far = Math.min(1.4, Math.hypot(x - 640, y - 400) / 800);
    const X = x + wind * far * (34 * Math.sin(t * 4 - x * 0.006 - y * 0.004) + 12 * Math.sin(t * 9 + y * 0.02)), Y = y + wind * far * far * 40 * Math.sin(t * 4.6 - x * 0.008);
    return tall ? [X, Y, c] : [640 + (X - 640) * 0.86, 390 + (Y - 390) * 0.53, c];
  });
}
export function cloak(P, o = {}) {
  const { rim = RIM } = o, q = cloakOutline(o), C = { clip: q };
  P.fill(q, { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [640, 430, 700, 1200], hard: 0.6, jag: 30, inkW: 6, rim, rimW: 13, rimDir: [0.6, -0.8] });
  const at = (i) => [q[i][0], q[i][1]];
  // folds: a lit ridge and a deep trough running from the shoulders into every point
  [[[440, 430], 5], [[520, 450], 7], [[560, 450], 9], [[720, 450], 12], [[820, 440], 16], [[860, 430], 22], [[900, 420], 28]].forEach(([from, tip], i) => {
    const f = bone(from, at(tip)), s = i % 2 ? -1 : 1;
    P.fill(sharp([from, f(0.34, -38), f(0.66, -46), f(1.05, -6), f(0.7, 4), f(0.4, -2)]), { ...C, col: CRIMSON.lit, a1: 0.9, tex: 0.3 });
    P.fill([from, f(0.4, 16 + 6 * s), f(0.7, 26), f(1.05, 4), f(0.82, 92), f(0.5, 70), f(0.2, 30)], { ...C, col: CRIMSON.deep, a1: 0.85 });
    P.line([f(0.14, 2), f(0.46, -4 * s), f(0.72, 10), f(0.96, 2)], [0, 7, 4, 0], INK, C);
  });
  // the bronze border along the three banners and the left fall, stamped with half suns
  for (const run of [[1, 2, 3, 4, 5], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24, 25], [26, 27, 28, 29, 30, 31]]) {
    const hem = run.map(at);
    P.line(hem, [24, 24], INK, C);
    P.line(hem, [18, 18], BRONZE.base, C);
    P.line(hem.map(([x, y]) => [x - 3, y - 4]), [5, 5], BRONZE.lit, C);
    for (let i = 0; i + 1 < hem.length; i++) for (let k = 0; k < 2; k++) {
      const f = bone(hem[i], hem[i + 1]), u = 0.25 + k * 0.5, out = f(u, 1)[1] > f(u, 0)[1] ? 1 : -1;
      P.fill([f(u - 0.11, out * 15), f(u - 0.07, out * 31), f(u, out * 37), f(u + 0.07, out * 31), [...f(u + 0.11, out * 15), 1]], { ...C, col: BRONZE.base, ink: INK, inkW: 2, wob: 0.3 });
    }
  }
}

// ---- hands: the pup's flippers, one-piece mitts with a thumb. grip: the angle of what is held (0 = straight up, as sword()).
// from: where the arm comes from. The mitt is shorter than the grip, so guard and pommel stay in sight
export function hand(P, at, grip, from, o = {}) {
  const k = o.k ?? 1, s = Math.sin(grip), c = Math.cos(grip), wrist = Math.sign((from[0] - at[0]) * c + (from[1] - at[1]) * s) || 1;
  const f = (u, v) => [at[0] + k * (s * u - c * v * wrist), at[1] + k * (-c * u - s * v * wrist)], Q = (pts) => pts.map(([u, v, h]) => [...f(u, v), h]);
  const sk = { ...ink, col: FUR.lit, shade: FUR.dark, shadeW: 20, rim: o.rim ?? RIM, rimW: 6, inkW: 5 };
  const cuff = Q([[-44, -48, 1], [42, -48, 1], [36, -84, 1], [-38, -84, 1]]);
  P.fill(cuff, { ...bronze(...f(-20, -66), ...f(24, -66)), inkW: 4, shadeW: 8 });
  P.line(Q([[-40, -66], [0, -62], [38, -66]]), [8, 8, 8], CRIMSON.base, { clip: cuff });
  const q = Q([[-34, -54], [8, -60], [38, -36], [42, 6], [42, 38], [28, 62], [13, 53, 1], [0, 66], [-14, 53, 1], [-28, 61], [-41, 40], [-43, 2], [-42, -36]]);
  P.fill(q, sk);
  P.fill(Q([[-60, -16], [-20, -26], [10, -10], [6, 80], [-70, 80]]), { clip: q, col: FUR.dark, a1: 0.45 });
  for (const [u, v] of [[13, 53], [-14, 53]]) P.line(Q([[u, v], [u - 1, v - 17], [u - 4, v - 32]]), [5, 3, 0], INK, { clip: q });
  P.fill(Q([[8, -56], [34, -38], [44, -6], [40, 24], [28, 32], [20, 22], [22, -4], [10, -22], [-10, -34], [-6, -52]]), sk);
}

// a free flipper. d: the way the arm points
export function fist(P, at, d, o = {}) {
  const k = o.k ?? 1, l = Math.hypot(d[0], d[1]) || 1, ax = d[0] / l, ay = d[1] / l, side = o.side ?? 1;
  const f = (u, v) => [at[0] + k * (ax * u - ay * v * side), at[1] + k * (ay * u + ax * v * side)], Q = (pts) => pts.map(([u, v, h]) => [...f(u, v), h]);
  const sk = { ...ink, col: FUR.lit, shade: FUR.dark, shadeW: 22, rim: o.rim ?? RIM, rimW: 6, inkW: 4.6 };
  const q = Q([[-56, -36], [-4, -44], [48, -46], [92, -30], [112, -2], [102, 28], [72, 46], [30, 48], [-56, 36]]);
  P.fill(q, sk);
  P.fill(Q([[-60, 8], [0, 18], [60, 24], [120, 14], [120, 80], [-60, 80]]), { clip: q, col: FUR.dark, a1: 0.6 });
  P.line(Q([[108, 8], [88, 10], [64, 16]]), [5, 3, 0], INK, { clip: q });
  P.fill(Q([[-18, -40], [10, -66], [42, -72], [52, -60], [36, -46], [14, -34]]), sk);
}

// the king's curved sword: grip at `at`, blade toward angle a (0 = straight up), bending to the right of a. glow: white heat
const BLADE_U = [70, 140, 220, 300, 370, 430, 480];
const spine = (u) => 0.00046 * (u - 70) ** 2;
export function swordOutline(at, a, k = 1) {
  const s = Math.sin(a), c = Math.cos(a), f = (u, v) => [at[0] + k * (s * u + c * v), at[1] + k * (-c * u + s * v)];
  const edge = BLADE_U.map((u, i) => f(u, spine(u) - [28, 24, 23, 28, 36, 38, 26][i]));
  const back = [[70, 26], [140, 22], [220, 20], [300, 20], [360, 24]].map(([u, w]) => f(u, spine(u) + w));
  return { f, pts: [[...edge[0], 1], ...edge.slice(1), [...f(552, spine(552) + 8), 1], [...f(470, spine(470) + 30)], [...f(384, spine(384) + 46), 1], [...f(372, spine(372) + 24), 1], ...back.reverse().slice(1), [...back[back.length - 1], 1]] };
}
export function sword(P, at, a, o = {}) {
  const { glow = 0, k = 1, t = 0, wind = 1, rim = RIM } = o, { f, pts } = swordOutline(at, a, k), Q = (q) => q.map(([u, v, h]) => [...f(u, v), h]);
  if (glow > 0) P.line(Q([[90, 0], [240, 6], [380, 36], [530, 96]]), [30 * k, 130 * k, 120 * k, 20 * k], [1.7, 0.85, 0.25], { add: 1, soft: 52 * k, a1: 0.4 * glow, wob: 0 });
  P.fill(pts, { ...ink, col: "#59627c", col2: "#e8efff", grad: [...f(280, spine(280) + 10), ...f(280, spine(280) - 14)], hard: 0.96, jag: 3, inkW: 5 * k, rim: "#ffffff", rimW: 6 * k, rimDir: [-0.7, -0.7], tex: 0.08 });
  P.line(Q([80, 180, 280, 380, 470].map((u) => [u, spine(u) + 9])), [0, 7 * k, 7 * k, 6 * k, 0], "#272c44", { clip: pts });
  P.line(Q([90, 200, 300, 400, 500].map((u) => [u, spine(u) - 16 - (u > 340 && u < 480 ? 8 : 0)])), [0, 6 * k, 6 * k, 4 * k, 0], glow > 0 ? [2.6, 2.3, 1.6] : "#ffffff", { clip: pts });
  // grip, pommel ring and its torn crimson tassel
  const end = f(-78, 0), sw = wind * 20 * Math.sin(t * 6);
  P.fill(sharp([end, [end[0] + 40 + sw, end[1] + 30], [end[0] + 120 * k + sw * 2, end[1] + 30 + sw], [end[0] + 70 + sw, end[1] + 52], [end[0] + 96 + sw, end[1] + 96], [end[0] + 16, end[1] + 40]]), { ...ink, col: CRIMSON.base, col2: CRIMSON.lit, grad: [end[0], end[1] + 60, end[0] + 90, end[1] + 30], hard: 0.9, inkW: 3 });
  const grip = Q([[-56, -16, 1], [54, -18, 1], [54, 18, 1], [-56, 16, 1]]);
  P.fill(grip, { ...ink, col: BRONZE.base, col2: BRONZE.lit, grad: [...f(0, 14), ...f(0, -10)], hard: 0.9, inkW: 3.4 });
  for (let u = -48; u < 50; u += 20) P.line(Q([[u, -18], [u + 14, 18]]), [5 * k, 5 * k], CRIMSON.dark, { clip: grip });
  P.fill(Q([[-52, -22, 1], [-72, -20], [-86, 0, 1], [-72, 20], [-52, 22, 1]]), { ...bronze(...f(-80, 14), ...f(-58, -12)), inkW: 3, shadeW: 9 });
  // the guard: a half sun, rays to the blade
  const guard = Q([[50, -62, 1], [66, -40], [96, -44, 1], [84, -18], [112, 0, 1], [84, 18], [96, 44, 1], [66, 40], [50, 62, 1], [40, 30], [40, -30]]);
  P.fill(guard, { ...bronze(...f(50, 40), ...f(80, -30)), inkW: 3.4, rim, rimW: 5 });
  P.fill(Q(circle(60, 0, 15, 15, 10)), { col: "#c2460a", col2: "#ffd14a", grad: [...f(48, 8), ...f(72, -8)], hard: 0.6, ink: INK, inkW: 2.4 });
}

// shoulder, elbow, hand: a heavy arm, a bronze armlet and a long bracer
function arm(P, S, E, H, o, grip = 0, held = null) {
  const up = bone(S, E), lo = bone(E, H), side = S[0] < 640 ? 1 : -1, { rim = RIM } = o;
  const s = { ...ink, col: FUR.lit, shade: FUR.dark, shadeW: 40, rim, rimW: 9, rimDir: [-side * 0.9, -0.5] };
  const upper = tube(up, [[-0.1, 74, 74], [0.3, 84, 80], [0.7, 70, 70], [1.08, 56, 56]]);
  P.fill(upper, s);
  P.fill([up(0.1, -10), up(0.4, -34), up(0.72, -24), up(1.1, -10), up(1.1, -90), up(0.1, -90)], { clip: upper, col: FUR.dark, a1: 0.8 });
  P.fill(tube(up, [[0.54, 82, 80], [0.8, 70, 68]]), { ...bronze(...up(0.7, -60), ...up(0.7, 40)), inkW: 3.2, rim, rimW: 6 });
  P.line([up(0.66, 62), up(0.68, 0), up(0.66, -60)], [7, 7, 7], CRIMSON.base);
  const fore = tube(lo, [[-0.1, 56, 56], [0.25, 72, 66], [0.6, 56, 52], [0.98, 40, 40]]);
  P.fill(fore, s);
  const br = tube(lo, [[0.22, 74, 68], [0.5, 64, 60], [0.78, 50, 48]]);
  P.fill(br, { ...bronze(...lo(0.6, -50), ...lo(0.6, 26)), rim, rimW: 8, rimDir: [-side * 0.9, -0.5] });
  for (const u of [0.28, 0.7]) P.line([lo(u, 76), lo(u + 0.02, 0), lo(u, -72)], [11, 11, 11], CRIMSON.dark, { clip: br });
  P.line([lo(0.34, 10), lo(0.5, 0), lo(0.66, 8)], [0, 8, 0], GLINT, { clip: br });
  if (held) { held(); hand(P, H, grip, E, { rim, k: 1.14 }); }
  else fist(P, H, [H[0] - E[0], H[1] - E[1]], { rim, side, k: 1.05 });
}

// pose: [shoulder, elbow, hand] for screen-left and screen-right. blade: the sword's angle (the right hand holds it), k: its size
export const POSES = {
  raise: { l: [[388, 488], [262, 590], [350, 668]], r: [[898, 480], [1072, 380], [1120, 226]], blade: 0.3, k: 0.95 },
  rest: { l: [[388, 488], [296, 606], [336, 700]], r: [[896, 488], [986, 610], [948, 704]], blade: 1.94, k: 0.74 },
  rally: { l: [[388, 488], [296, 620], [330, 720]], r: [[900, 488], [1062, 590], [1100, 420]], blade: 0.42, k: 0.94 },
  slice: { l: [[388, 488], [285, 590], [345, 680]], r: [[900, 488], [888, 630], [764, 634]], blade: -1.62, k: 0.82 },
};

// ---- cuirass, shoulders, and the arms of the pose
const BODY = [[560, 372], [720, 372], [830, 402], [944, 450], [952, 540], [906, 606], [906, 680], [858, 756], [762, 792], [518, 792], [422, 756], [374, 680], [374, 606], [328, 540], [336, 450], [450, 402]];
function cuirass(P, o) {
  const { rim = RIM } = o;
  P.fill(BODY, { ...ink, col: LEATHER.base, col2: LEATHER.dark, grad: [600, 500, 760, 800], hard: 0.6, inkW: 5, rim, rimW: 14, rimDir: [0.95, -0.2] });
  // a barrel belly: three lames lapping upward, laced in crimson down the middle
  for (let r = 2; r >= 0; r--) {
    const y = 624 + r * 40, w = [258, 246, 214][r], q = [[640 - w, y - 24, 1], [640 - w * 0.5, y + 4], [640, y + 14], [640 + w * 0.5, y + 4], [640 + w, y - 24, 1], [640 + w - 14, y + 22, 1], [640 + w * 0.5, y + 48], [640, y + 58], [640 - w * 0.5, y + 48], [640 - w + 14, y + 22, 1]];
    P.fill(q, { clip: BODY, col: BRONZE.base, col2: BRONZE.lit, grad: [700, y + 30, 540, y], hard: 0.94, jag: 8, ink: INK, inkW: 4, shade: BRONZE.dark, shadeW: 22, rim, rimW: 6, rimDir: [0.95, -0.2], tex: 0.25 });
    P.fill(sharp([[740, y - 30], [920, y - 40], [920, y + 70], [760, y + 60]]), { clip: q, col: BRONZE.dark, a1: 0.9 });
    for (const x of [-w + 36, -96, 96, w - 36]) P.fill(circle(640 + x, y + 28 - (x / w) ** 2 * 24, 7), { col: BRONZE.deep, ink: INK, inkW: 2, clip: BODY });
  }
  // two faceted breastplates
  for (const m of [(q) => q, flip]) {
    const plate = m([[640, 470, 1], [556, 438], [446, 432, 1], [396, 496], [430, 584, 1], [530, 632], [640, 622, 1]]), right = m === flip;
    P.fill(plate, { ...ink, col: right ? BRONZE.dark : BRONZE.base, col2: right ? BRONZE.base : BRONZE.lit, grad: right ? [790, 570, 740, 470] : [580, 580, 500, 470], hard: 0.96, jag: 6, shade: BRONZE.deep, shadeW: 30, rim, rimW: 8 });
    P.line(m([[636, 620], [532, 628], [434, 582], [401, 498], [448, 436], [556, 442], [636, 470]]), [11, 11], BRONZE.deep);
    P.line(m([[628, 610], [532, 617], [443, 576], [413, 500], [452, 447]]), [4, 4], right ? BRONZE.base : BRONZE.lit);
    P.line(m([[566, 462], [500, 452], [456, 462], [432, 494]]), [0, 9, 6, 0], right ? BRONZE.lit : GLINT);
  }
  // the horizon on his chest: a sun half risen over one straight bar
  const rays = [];
  P.with((x, y) => [x, y + 16], () => {
  for (let i = 0; i <= 16; i++) { const a = -1.57 + (i / 16) * 3.14, r = i % 2 ? 62 : i % 4 ? 96 : 128; rays.push([640 + r * Math.sin(a), 608 - r * Math.cos(a), 1]); }
  P.fill(rays, { ...bronze(590, 500, 690, 610), inkW: 3.4, rim, rimW: 4 });
  const half = (r) => [...Array.from({ length: 11 }, (_, i) => { const a = -1.57 + (i / 10) * 3.14; return [640 + r * Math.sin(a), 608 - r * Math.cos(a)]; }), [640 + r, 610, 1], [640 - r, 610, 1]];
  P.fill(half(52), { col: CRIMSON.dark, col2: CRIMSON.lit, grad: [660, 608, 620, 560], hard: 0.6, ink: INK, inkW: 3 });
  P.fill(half(30), { col: "#c2460a", col2: "#ffd14a", grad: [640, 608, 640, 580], hard: 0.55, ink: INK, inkW: 2.6 });
  P.fill(circle(627, 588, 6), { col: [2.3, 2.2, 1.9], wob: 0 });
  P.fill(sharp([[470, 606], [640, 598], [810, 606], [794, 626], [640, 632], [486, 626]]), { ...bronze(640, 634, 640, 600), shadeW: 6 });
  P.line([[490, 612], [640, 607], [790, 612]], [0, 6, 0], GLINT);
  });
}

// the sword arm on its own, for a view that lays it over the cloak
export function swordArm(P, o = {}) {
  const { t = 0, rim = RIM, pose = "raise", glow = 0, wind = 1 } = o, p = POSES[pose];
  arm(P, ...p.r, o, p.blade, () => sword(P, p.r[2], p.blade, { k: p.k, glow, t, wind, rim }));
}

export function torso(P, o = {}) {
  const { t = 0, rim = RIM, pose = "raise", glow = 0, arms = true, wind = 1 } = o, p = POSES[pose];
  cuirass(P, o);
  // a flat crimson sash, knotted on one hip
  const belt = [[424, 722], [520, 748], [640, 758], [760, 748], [856, 722], [850, 780], [760, 806], [640, 816], [520, 806], [430, 780]];
  P.fill(belt, { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [640, 750, 660, 816], hard: 0.6, inkW: 4.5, rim, rimW: 7 });
  P.line([[428, 738], [530, 768], [650, 776], [852, 738]], [0, 10, 9, 0], CRIMSON.lit, { clip: belt });
  P.line([[430, 764], [560, 796], [720, 790], [850, 760]], [0, 8, 8, 0], CRIMSON.deep, { clip: belt });
  const flap = 10 * wind * Math.sin(t * 4);
  for (const [dx, len] of [[-30, 58], [24, 80]]) P.fill(sharp([[506 + dx * 0.4, 780], [544 + dx * 0.4, 786], [538 + dx + flap, 780 + len], [516 + dx + flap, 764 + len], [492 + dx + flap, 782 + len]]), { ...ink, col: dx < 0 ? CRIMSON.dark : CRIMSON.base, inkW: 4, rim, rimW: 5 });
  P.fill(circle(522, 776, 30, 24, 10), { ...ink, col: CRIMSON.lit, shade: CRIMSON.dark, shadeW: 14, inkW: 4 });
  const swordArm = () => arm(P, ...p.r, o, p.blade, () => sword(P, p.r[2], p.blade, { k: p.k, glow, t, wind, rim }));
  // a lifted sword arm comes in front of its pauldron, so the fist never hides behind it
  const lifted = p.r[2][1] < 520;
  if (arms) {
    arm(P, ...p.l, o);
    if (!lifted) swordArm();
  }

  // right shoulder: three lapped lames
  for (let i = 2; i >= 0; i--) {
    const y = 430 + i * 50, q = [[812, y - 8, 1], [884, y - 40 + i * 5], [972 + i * 9, y - 12], [1012 + i * 8, y + 56, 1], [948, y + 34], [878, y + 40], [826, y + 62, 1]];
    P.fill(q, { ...bronze(880, y + 50, 930, y - 30), inkW: 4, rim, rimW: 8 });
    P.line([[834, y + 42], [884, y + 22], [948, y + 18], [996, y + 40]], [0, 10, 9, 0], CRIMSON.base, { clip: q });
    P.line([[830, y - 2], [890, y - 26 + i * 4], [962, y - 6]], [0, 6, 0], GLINT, { clip: q });
    P.fill(circle(846, y + 20, 9), { col: BRONZE.lit, ink: INK, inkW: 2.4 });
  }
  // left shoulder: the great half sun, its blades past the rim
  const cx = 372, cy = 520, sw = 4 * wind * Math.sin(t * 3);
  for (let i = 0; i < 7; i++) {
    const a = -2.0 + i * 0.4, L = 196 - Math.abs(i - 2) * 17 + (i % 2) * -16, f = bone([cx, cy], [cx + L * Math.sin(a) - 6, cy - L * Math.cos(a) + sw * (i % 3)]);
    const blade = [f(0.4, -30), f(0.72, -22), [...f(1.06, 6), 1], f(0.72, 16), f(0.4, 30)];
    P.fill(blade, { ...bronze(...f(0.8, -20), ...f(0.74, 14)), col: BRONZE.dark, col2: BRONZE.lit, inkW: 3.6, rim, rimW: 5 });
    P.line([f(0.5, 0), f(0.78, -2), f(0.98, 3)], [3.6, 3, 0], INK);
  }
  const dome = [[238, 556, 1], [244, 486], [282, 424], [350, 390], [424, 398], [484, 440], [510, 506, 1], [440, 512], [370, 528], [300, 550]];
  P.fill(dome, { ...bronze(470, 500, 320, 420), inkW: 5, shadeW: 30, rim, rimW: 9 });
  const arc = (r) => Array.from({ length: 9 }, (_, i) => { const a = -1.75 + i * 0.4; return [372 + r * Math.sin(a), 536 - r * Math.cos(a)]; });
  P.line(arc(112), [0, 16, 16, 0], CRIMSON.base, { clip: dome });
  P.line(arc(94), [0, 5, 5, 0], INK, { clip: dome });
  P.line(arc(130), [0, 5, 5, 0], GLINT, { clip: dome });
  P.fill(circle(370, 488, 40, 36), { ...bronze(392, 512, 350, 462), inkW: 3.4, shadeW: 14 });
  P.fill(circle(370, 488, 20, 18), { col: "#c2460a", col2: "#ffd14a", grad: [386, 500, 356, 474], hard: 0.6, ink: INK, inkW: 2.8 });
  P.fill(circle(362, 481, 5), { col: [2.3, 2.2, 1.9], wob: 0 });
  P.line([[236, 552], [300, 548], [370, 525], [440, 509], [512, 503]], [12, 14, 14, 12, 10], BRONZE.deep);
  P.line([[246, 546], [320, 535], [440, 502], [504, 497]], [0, 4, 4, 0], BRONZE.lit);
  if (arms && lifted) swordArm();
}

// the high crimson wrap and bronze gorget round the neck: drawn by head() between face and beard
export function collar(P, o = {}) {
  P.with(unbig, () => wrap(P, o));
}
function wrap(P, o) {
  const { rim = RIM } = o;
  const q = [[496, 312, 1], [548, 372], [640, 392], [732, 372], [784, 312, 1], [848, 368], [884, 432, 1], [814, 446], [742, 492], [640, 520], [538, 492], [466, 448], [396, 432, 1], [436, 368]];
  P.fill(q, { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [640, 390, 690, 500], hard: 0.7, inkW: 4.5, rim, rimW: 9 });
  for (const m of [(p) => p, flip]) {
    P.fill(m([[498, 318, 1], [534, 388], [640, 424], [640, 446], [522, 414], [458, 368]]), { clip: q, col: CRIMSON.lit, a1: 0.9 });
    P.line(m([[452, 390], [520, 446], [640, 480]]), [0, 12, 6], CRIMSON.deep, { clip: q });
    P.line(m([[424, 424], [524, 476], [640, 506]]), [0, 5, 3], INK, { clip: q });
    P.line(m([[480, 344], [516, 400], [580, 430], [640, 440]]), [0, 6, 5, 4], BRONZE.base, { clip: q });
  }
}

// ---- stubby legs on the pup's hind flippers, hip tassets, the short split tabard
const LEGS = [[[552, 758], [514, 868], -1], [[728, 758], [766, 868], 1]];
export function legs(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o;
  for (const [hip, ankle, side] of LEGS) {
    const [ax, ay] = ankle, leg = bone(hip, ankle);
    const flipper = [[-44, ay - 6], [22, ay - 8], [86, ay + 6], [150, FEET - 30], [196, FEET - 12], [184, FEET + 8], [150, FEET - 8, 1], [132, FEET + 12], [104, FEET + 9], [82, FEET - 8, 1], [60, FEET + 10], [14, FEET + 8], [-38, FEET + 2], [-54, FEET - 16]].map(([x, y, c]) => [ax + side * x, y, c]);
    P.fill(circle(ax + side * 50, FEET + 6, 146, 17, 18), { col: "#22030e", a1: 0.9, soft: 4, wob: 0 });
    P.fill(flipper, { ...ink, col: FUR.lit, col2: FUR.base, grad: [ax, ay, ax + side * 40, FEET], hard: 0.85, shade: FUR.dark, shadeW: 14, inkW: 6.5, rim, rimW: 8 });
    P.fill([[ax - side * 76, FEET - 10], [ax + side * 60, FEET - 16], [ax + side * 180, FEET - 8], [ax + side * 180, FEET + 24], [ax - side * 76, FEET + 24]], { clip: flipper, col: FUR.dark, a1: 0.75 });
    for (const x of [150, 82]) P.line([[ax + side * (x - 34), FEET - 24], [ax + side * x, FEET - 8]], [0, 5], INK, { clip: flipper });
    P.fill(tube(leg, [[-0.1, 84, 84], [0.4, 82, 82], [1, 52, 52]]), { ...ink, col: "#4a2030", col2: "#1d0a14", grad: [...leg(0.5, 30 * side), ...leg(0.5, -30 * side)], hard: 0.9, rim, rimW: 9, rimDir: [side * 0.95, -0.3], inkW: 5 });
    const greave = [[...leg(0.3, 0), 1], leg(0.36, 66), leg(0.7, 70), [...leg(1.06, 56), 1], leg(1.1, 0), [...leg(1.06, -56), 1], leg(0.7, -70), leg(0.36, -66)];
    P.fill(greave, { ...bronze(...leg(0.7, 50 * side), ...leg(0.7, -20 * side)), rim, rimW: 9, inkW: 4.5 });
    P.fill([leg(0.3, -14 * side), leg(1.14, -10 * side), leg(1.14, -90 * side), leg(0.3, -90 * side)], { clip: greave, col: BRONZE.deep, a1: 0.85 });
    for (const v of [-34, 4, 40]) P.line([leg(0.55, v), leg(0.8, v * 1.05), leg(1.04, v * 0.82)], [0, 6, 2], INK, { clip: greave });
    P.line([leg(0.58, 22 * side), leg(0.82, 24 * side), leg(1, 18 * side)], [0, 9, 0], GLINT, { clip: greave });
    // the knee cop, lapped over thigh and greave
    const [kx, ky] = leg(0.38), cop = [[kx - 66, ky - 8], [kx - 34, ky - 34], [kx + 34, ky - 34], [kx + 66, ky - 8], [kx + 30, ky + 24], [kx, ky + 42, 1], [kx - 30, ky + 24]];
    P.fill(cop, { ...bronze(kx + 30, ky + 30, kx - 24, ky - 30), inkW: 4.5, rim, rimW: 7 });
    P.line([[kx - 48, ky - 8], [kx, ky - 22], [kx + 48, ky - 8]], [0, 8, 0], GLINT, { clip: cop });
    P.fill(circle(kx, ky + 2, 13), { col: CRIMSON.base, col2: CRIMSON.lit, grad: [kx + 6, ky + 8, kx - 6, ky - 8], hard: 0.8, ink: INK, inkW: 2.4 });
  }
  // hip tassets
  for (const m of [(p) => p, flip]) for (let i = 1; i >= 0; i--) {
    const x = 516 - i * 70, y = 772 - i * 14, sw = m === flip ? -1 : 1, q = m([[x - 52, y - 24, 1], [x + 48, y - 6, 1], [x + 36, y + 34], [x - 12 + 5 * sw * Math.sin(t * 4 + i), y + 66, 1], [x - 62, y + 26]]);
    P.fill(q, { ...bronze(...m([[x + 20, y + 50]])[0], ...m([[x - 40, y - 10]])[0]), inkW: 4, rim, rimW: 6 });
    P.line(m([[x - 58, y + 22], [x - 14, y + 46], [x + 36, y + 22]]), [0, 12, 0], CRIMSON.base, { clip: q });
    P.fill(circle(...m([[x - 8, y + 6]])[0], 9), { col: BRONZE.deep, ink: INK, inkW: 2 });
  }
  const s = 12 * wind * Math.sin(t * 4.5);
  const tabard = [[590, 790], [692, 790], [708 + s * 0.4, 838], [722 + s, 880, 1], [674 + s, 862], [642 + s, 890, 1], [608 + s * 0.7, 860], [560 + s, 880, 1], [574, 838]];
  P.fill(tabard, { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [620, 800, 690, 880], hard: 0.6, inkW: 5, rim, rimW: 8 });
  P.fill(sharp([[640, 792], [664, 830], [680 + s, 872], [646 + s, 886], [622, 840]]), { clip: tabard, col: CRIMSON.lit, a1: 0.9 });
  P.line([[540, 840], [640 + s * 0.6, 858], [740, 840]], [16, 16, 16], BRONZE.base, { clip: tabard });
}

// draw, then scale every ink, rim, shade and softness by f
function inked(P, f, draw) {
  const n = P.queue.length;
  draw();
  if (f === 1) return;
  for (const d of P.queue.slice(n)) { d.inkW = (d.inkW ?? 0) * f; d.rimW = (d.rimW ?? 4) * f; d.shadeW = (d.shadeW ?? 10) * f; d.soft = (d.soft ?? 0) * f; d.wob = (d.wob ?? 0.8) * f; }
}

// head and shoulders in native coordinates. o: as head(), plus pose (default "rest"), arms: false = no arms or sword
export function bust(P, o = {}) {
  cloak(P, { ...o, tall: true });
  maneBack(P, o);
  torso(P, { ...o, pose: o.pose ?? "rest" });
  head(P, { ...o, collar: (p) => collar(p, o) });
}

// the whole king. x, y: between his soles; k: 0.6 fills the sheet with the raised blade in frame, 0.27 is a third of it
export function figure(P, o = {}) {
  const { x = 640, y = 705, k = 0.6 } = o;
  inked(P, Math.min(1, Math.max(0.3, k ** 0.6)), () => P.with((px, py) => [x + (px - 640) * k, y + (py - FEET) * k, k], () => {
    cloak(P, o);
    maneBack(P, o);
    legs(P, o);
    torso(P, o);
    head(P, { ...o, collar: (p) => collar(p, o) });
  }));
}

// The Horizon King's cloak, armour, arms, curved sword and legs, in the head's sheet coordinates: the head's chin is at y = 360,
// the soles at y = 1500. figure() shrinks the whole king onto the sheet and thins his ink to match.
import { BRONZE, CRIMSON, HORNS, INK, RIM, head, maneBack, maneOutline, flip } from "./orsk.js";

export const SKIN = { lit: "#d89c74", base: "#b87a5c", dark: "#733a3c" };
const LEATHER = { lit: "#6a2c2a", base: "#3f171f", dark: "#220a14" };
const FEET = 1497;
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
export function cloakOutline(o = {}) {
  const { t = 0, wind = 1 } = o;
  return CLOAK.map(([x, y, c]) => {
    const far = Math.min(1.4, Math.hypot(x - 640, y - 400) / 800);
    return [x + wind * far * (34 * Math.sin(t * 4 - x * 0.006 - y * 0.004) + 12 * Math.sin(t * 9 + y * 0.02)), y + wind * far * far * 40 * Math.sin(t * 4.6 - x * 0.008), c];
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

// ---- hands. grip: the angle of what is held (0 = straight up, as sword()). from: where the forearm comes from
export function hand(P, at, grip, from, o = {}) {
  const k = o.k ?? 1, s = Math.sin(grip), c = Math.cos(grip), wrist = Math.sign((from[0] - at[0]) * c + (from[1] - at[1]) * s) || 1;
  const f = (u, v) => [at[0] + k * (s * u - c * v * wrist), at[1] + k * (-c * u - s * v * wrist)], Q = (pts) => pts.map(([u, v, h]) => [...f(u, v), h]);
  const sk = { ...ink, col: SKIN.lit, shade: SKIN.dark, shadeW: 22, rim: o.rim ?? RIM, rimW: 5 };
  // knuckles away from the wrist
  const q = Q([[-60, -46], [-56, 24], [-46, 54], [-31, 62], [-18, 54, 1], [-3, 66], [11, 56, 1], [25, 66], [39, 55, 1], [53, 60], [66, 34], [62, -30], [28, -54], [-22, -60]]);
  P.fill(q, sk);
  P.fill(Q([[-60, -8], [-20, -20], [30, -14], [70, 4], [70, -70], [-70, -70]]), { clip: q, col: SKIN.dark, a1: 0.75 });
  for (const u of [-18, 10, 38]) {
    P.line(Q([[u + 1, 52], [u + 6, 22], [u + 2, -8], [u - 8, -20]]), [4.4, 3, 2, 0], INK, { clip: q });
    P.line(Q([[u - 13, 34], [u - 7, 38], [u - 1, 34]]), [0, 2.4, 0], SKIN.dark);
  }
  const thumb = Q([[-30, -54], [8, -62], [40, -46], [52, -14], [46, 16], [30, 24], [22, 8], [24, -18], [4, -28], [-28, -28]]);
  P.fill(thumb, sk);
  P.fill(Q([[28, 6], [42, 2], [42, 14], [31, 20]]), { col: "#f0cdb4", ink: INK, inkW: 1.6 });
  P.line(Q([[24, -38], [34, -30], [36, -18]]), [0, 2.4, 0], INK);
}

// a free hand, clenched, knuckles to the viewer. d: the way the forearm points
export function fist(P, at, d, o = {}) {
  const k = o.k ?? 1, l = Math.hypot(d[0], d[1]) || 1, ax = d[0] / l, ay = d[1] / l, side = o.side ?? 1;
  const f = (u, v) => [at[0] + k * (ax * u - ay * v * side), at[1] + k * (ay * u + ax * v * side)], Q = (pts) => pts.map(([u, v, h]) => [...f(u, v), h]);
  const sk = { ...ink, col: SKIN.lit, shade: SKIN.dark, shadeW: 20, rim: o.rim ?? RIM, rimW: 5 };
  const q = Q([[-64, -40], [-20, -60], [34, -60], [72, -44], [80, 0], [72, 44], [34, 60], [-30, 56], [-64, 36]]);
  P.fill(q, sk);
  P.fill(Q([[-70, 6], [-10, 18], [40, 30], [90, 40], [90, 80], [-70, 80]]), { clip: q, col: SKIN.dark, a1: 0.8 });
  for (const v of [-30, 0, 30]) P.line(Q([[24, v + 2], [52, v], [80, v - 2]]), [0, 4.2, 3], INK, { clip: q });
  for (const v of [-45, -15, 15, 45]) P.line(Q([[50, v - 9], [60, v], [50, v + 9]]), [0, 2.6, 0], SKIN.dark, { clip: q });
  const thumb = Q([[-36, -58], [-2, -66], [30, -46], [40, -12], [34, 18], [18, 22], [14, -10], [2, -30], [-34, -30]]);
  P.fill(thumb, sk);
  P.fill(Q([[20, 6], [33, 3], [32, 14], [22, 18]]), { col: "#f0cdb4", ink: INK, inkW: 1.6 });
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
  P.fill(pts, { ...ink, col: "#b98a6e", col2: "#fff8e2", grad: [...f(280, spine(280) + 10), ...f(280, spine(280) - 14)], hard: 0.96, jag: 3, inkW: 5 * k, rim: "#ffffff", rimW: 6 * k, rimDir: [-0.7, -0.7], tex: 0.08 });
  P.line(Q([80, 180, 280, 380, 470].map((u) => [u, spine(u) + 9])), [0, 7 * k, 7 * k, 6 * k, 0], "#8a5a50", { clip: pts });
  P.line(Q([90, 200, 300, 400, 500].map((u) => [u, spine(u) - 16 - (u > 340 && u < 480 ? 8 : 0)])), [0, 6 * k, 6 * k, 4 * k, 0], glow > 0 ? [2.6, 2.3, 1.6] : "#ffffff", { clip: pts });
  // grip, pommel ring and its torn crimson tassel
  const end = f(-78, 0), sw = wind * 20 * Math.sin(t * 6);
  P.fill(sharp([end, [end[0] + 40 + sw, end[1] + 30], [end[0] + 120 * k + sw * 2, end[1] + 30 + sw], [end[0] + 70 + sw, end[1] + 52], [end[0] + 96 + sw, end[1] + 96], [end[0] + 16, end[1] + 40]]), { ...ink, col: CRIMSON.base, col2: CRIMSON.lit, grad: [end[0], end[1] + 60, end[0] + 90, end[1] + 30], hard: 0.9, inkW: 3 });
  const grip = Q([[-56, -16, 1], [54, -18, 1], [54, 18, 1], [-56, 16, 1]]);
  P.fill(grip, { ...ink, col: CRIMSON.dark, inkW: 3.4 });
  for (let u = -48; u < 50; u += 20) P.line(Q([[u, -18], [u + 14, 18]]), [5 * k, 5 * k], BRONZE.base, { clip: grip });
  P.fill(Q([[-52, -22, 1], [-72, -20], [-86, 0, 1], [-72, 20], [-52, 22, 1]]), { ...bronze(...f(-80, 14), ...f(-58, -12)), inkW: 3, shadeW: 9 });
  // the guard: a half sun, rays to the blade
  const guard = Q([[50, -62, 1], [66, -40], [96, -44, 1], [84, -18], [112, 0, 1], [84, 18], [96, 44, 1], [66, 40], [50, 62, 1], [40, 30], [40, -30]]);
  P.fill(guard, { ...bronze(...f(50, 40), ...f(80, -30)), inkW: 3.4, rim, rimW: 5 });
  P.fill(Q(circle(60, 0, 15, 15, 10)), { col: "#c2460a", col2: "#ffd14a", grad: [...f(48, 8), ...f(72, -8)], hard: 0.6, ink: INK, inkW: 2.4 });
}

// shoulder, elbow, hand: a heavy arm, a bronze armlet and a long bracer
function arm(P, S, E, H, o, grip = 0, held = null) {
  const up = bone(S, E), lo = bone(E, H), side = S[0] < 640 ? 1 : -1, { rim = RIM } = o;
  const s = { ...ink, col: SKIN.lit, shade: SKIN.dark, shadeW: 40, rim, rimW: 9, rimDir: [-side * 0.9, -0.5] };
  const upper = tube(up, [[-0.08, 74, 74], [0.2, 96, 86], [0.52, 98, 90], [0.8, 68, 68], [1.08, 56, 56]]);
  P.fill(upper, s);
  P.fill([up(0.1, -10), up(0.4, -34), up(0.72, -24), up(1.1, -10), up(1.1, -90), up(0.1, -90)], { clip: upper, col: SKIN.dark, a1: 0.8 });
  P.line([up(0.2, 30), up(0.42, 46), up(0.68, 26)], [0, 5, 0], INK, { clip: upper });
  P.line([up(0.36, -46), up(0.6, -22), up(0.92, -18)], [0, 4.4, 0], INK);
  P.fill(tube(up, [[0.6, 94, 88], [0.78, 76, 74]]), { ...bronze(...up(0.7, -60), ...up(0.7, 40)), inkW: 3.2, rim, rimW: 6 });
  P.line([up(0.69, 70), up(0.71, 0), up(0.69, -68)], [7, 7, 7], CRIMSON.base);
  const fore = tube(lo, [[-0.08, 56, 56], [0.2, 84, 74], [0.46, 68, 62], [0.78, 48, 46], [0.98, 42, 42]]);
  P.fill(fore, s);
  P.line([lo(0.06, 8), lo(0.22, 24), lo(0.36, 12)], [0, 4, 0], INK);
  const br = tube(lo, [[0.34, 82, 76], [0.56, 70, 64], [0.86, 54, 52]]);
  P.fill(br, { ...bronze(...lo(0.6, -50), ...lo(0.6, 26)), rim, rimW: 8, rimDir: [-side * 0.9, -0.5] });
  for (const u of [0.38, 0.8]) P.line([lo(u, 80), lo(u + 0.02, 0), lo(u, -80)], [12, 12, 12], CRIMSON.dark, { clip: br });
  P.line([lo(0.42, 6), lo(0.6, -4), lo(0.76, 4)], [0, 8, 0], BRONZE.hot, { clip: br });
  P.line([lo(0.46, -20), lo(0.58, -28), lo(0.74, -18)], [0, 4, 0], INK, { clip: br });
  if (held) { held(); hand(P, H, grip, E, { rim, k: 1.14 }); }
  else fist(P, H, [H[0] - E[0], H[1] - E[1]], { rim, side, k: 1.1 });
}

// pose: [shoulder, elbow, hand] for screen-left and screen-right. blade: the sword's angle; the right hand holds it
export const POSES = {
  raise: { l: [[388, 488], [218, 640], [332, 772]], r: [[898, 480], [1106, 396], [1082, 176]], blade: 0.46 },
  rest: { l: [[388, 488], [288, 690], [352, 862]], r: [[896, 488], [1010, 690], [972, 868]], blade: 2.78 },
  rally: { l: [[388, 488], [200, 616], [180, 396]], r: [[900, 488], [958, 694], [792, 628]], blade: -1.12 },
  slice: { l: [[388, 488], [250, 660], [300, 820]], r: [[900, 488], [906, 690], [690, 700]], blade: -1.62 },
};

// ---- cuirass, shoulders, and the arms of the pose
const BODY = [[560, 372], [720, 372], [824, 402], [944, 450], [950, 540], [866, 580], [824, 690], [792, 790], [808, 852], [472, 852], [488, 790], [456, 690], [414, 580], [330, 540], [336, 450], [456, 402]];
function cuirass(P, o) {
  const { rim = RIM } = o;
  P.fill(BODY, { ...ink, col: LEATHER.base, col2: LEATHER.dark, grad: [600, 500, 760, 800], hard: 0.6, inkW: 5, rim, rimW: 14, rimDir: [0.95, -0.2] });
  // banded belly: wide lames lapping upward, laced in crimson down the middle
  const belly = sharp([[440, 570], [840, 570], [790, 790], [800, 850], [480, 850], [490, 790]]);
  for (let r = 3; r >= 0; r--) {
    const y = 612 + r * 52, w = 196 - r * 14, q = [[640 - w, y - 8, 1], [640, y + 12], [640 + w, y - 8, 1], [640 + w - 6, y + 46, 1], [640 + 44, y + 66], [640, y + 78, 1], [640 - 44, y + 66], [640 - w + 6, y + 46, 1]];
    P.fill(q, { clip: belly, col: BRONZE.base, col2: BRONZE.lit, grad: [700, y + 30, 560, y + 10], hard: 0.96, jag: 8, ink: INK, inkW: 4, shade: BRONZE.dark, shadeW: 22, rim, rimW: 6, rimDir: [0.95, -0.2], tex: 0.25 });
    P.fill(sharp([[716, y], [846, y - 16], [846, y + 60], [736, y + 66]]), { clip: q, col: BRONZE.dark, a1: 0.9 });
    P.line([[640 - w + 12, y + 8], [600 - w * 0.4, y + 22], [606, y + 30]], [0, 7, 0], "#fff1c8", { clip: q });
    for (const x of [-w + 30, -62, 62, w - 30]) P.fill(circle(640 + x, y + 26, 7), { col: BRONZE.deep, ink: INK, inkW: 2, clip: belly });
  }
  P.fill(sharp([[622, 600], [658, 600], [652, 850], [628, 850]]), { clip: belly, col: CRIMSON.base, col2: CRIMSON.lit, grad: [660, 700, 624, 700], hard: 0.9, ink: INK, inkW: 3 });
  for (let y = 646; y < 840; y += 26) P.line([[624, y - 5], [640, y + 3], [656, y - 5]], [6, 6, 6], CRIMSON.deep, { clip: belly });
  // two faceted breastplates
  for (const m of [(q) => q, flip]) {
    const plate = m([[640, 470, 1], [556, 438], [446, 432, 1], [396, 496], [430, 584, 1], [530, 632], [640, 622, 1]]), right = m === flip;
    P.fill(plate, { ...ink, col: right ? BRONZE.dark : BRONZE.base, col2: right ? BRONZE.base : BRONZE.lit, grad: right ? [790, 570, 740, 470] : [580, 580, 500, 470], hard: 0.96, jag: 6, shade: BRONZE.deep, shadeW: 30, rim, rimW: 8 });
    P.line(m([[636, 620], [532, 628], [434, 582], [401, 498], [448, 436], [556, 442], [636, 470]]), [11, 11], BRONZE.deep);
    P.line(m([[628, 610], [532, 617], [443, 576], [413, 500], [452, 447]]), [4, 4], right ? BRONZE.base : BRONZE.lit);
    P.line(m([[566, 462], [500, 452], [456, 462], [432, 494]]), [0, 9, 6, 0], right ? BRONZE.lit : "#fff1c8");
    P.line(m([[622, 668], [566, 690], [556, 744], [584, 792]]), [0, 4, 0], INK, { a1: 0.6 });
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
  P.line([[490, 612], [640, 607], [790, 612]], [0, 6, 0], BRONZE.hot);
  });
}

export function torso(P, o = {}) {
  const { t = 0, rim = RIM, pose = "raise", glow = 0, arms = true, wind = 1 } = o, p = POSES[pose];
  cuirass(P, o);
  // the wide belt and the knot of the sash
  const belt = [[466, 790], [640, 812], [814, 790], [818, 858], [640, 886], [462, 858]];
  P.fill(belt, { ...bronze(560, 880, 620, 800), rim, rimW: 6 });
  for (const y of [804, 860]) P.line([[468, y - 4], [640, y + 20], [812, y - 4]], [9, 9, 9], CRIMSON.dark, { clip: belt });
  for (let i = 0; i < 8; i++) { const x = 488 + i * 43.5, y = 828 + 22 * (1 - ((i - 3.5) / 4) ** 2); P.fill(sharp([[x, y - 14], [x + 13, y], [x, y + 14], [x - 13, y]]), { col: BRONZE.deep, ink: INK, inkW: 2 }); P.fill(circle(x - 3, y - 4, 4), { col: BRONZE.lit, wob: 0 }); }
  if (arms) {
    arm(P, ...p.l, o);
    arm(P, ...p.r, o, p.blade, () => sword(P, p.r[2], p.blade, { glow, t, wind, rim }));
  }

  // right shoulder: three lapped lames
  for (let i = 2; i >= 0; i--) {
    const y = 430 + i * 50, q = [[812, y - 8, 1], [884, y - 40 + i * 5], [972 + i * 9, y - 12], [1012 + i * 8, y + 56, 1], [948, y + 34], [878, y + 40], [826, y + 62, 1]];
    P.fill(q, { ...bronze(880, y + 50, 930, y - 30), inkW: 4, rim, rimW: 8 });
    P.line([[834, y + 42], [884, y + 22], [948, y + 18], [996, y + 40]], [0, 10, 9, 0], CRIMSON.base, { clip: q });
    P.line([[830, y - 2], [890, y - 26 + i * 4], [962, y - 6]], [0, 6, 0], "#fff1c8", { clip: q });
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
  P.line(arc(130), [0, 5, 5, 0], "#fff1c8", { clip: dome });
  P.fill(circle(370, 488, 40, 36), { ...bronze(392, 512, 350, 462), inkW: 3.4, shadeW: 14 });
  P.fill(circle(370, 488, 20, 18), { col: "#c2460a", col2: "#ffd14a", grad: [386, 500, 356, 474], hard: 0.6, ink: INK, inkW: 2.8 });
  P.fill(circle(362, 481, 5), { col: [2.3, 2.2, 1.9], wob: 0 });
  P.line([[236, 552], [300, 548], [370, 525], [440, 509], [512, 503]], [12, 14, 14, 12, 10], BRONZE.deep);
  P.line([[246, 546], [320, 535], [440, 502], [504, 497]], [0, 4, 4, 0], BRONZE.lit);
}

// the high crimson wrap and bronze gorget round the neck: drawn by head() between face and beard
export function collar(P, o = {}) {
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

// ---- legs planted wide, hip tassets, the long split tabard, greaves and boots
const LEGS = [[[568, 884], [458, 1128], [380, 1420], -1], [[714, 884], [858, 1118], [944, 1420], 1]];
// drawn toe-right and mirrored for the left foot, so the outline never crosses itself
const boot = ([ax, ay], side) => [[-62, -66, 1], [0, -46], [62, -66, 1], [74, 30], [156, 52], [148, FEET - ay, 1], [-62, FEET - ay, 1], [-62, 24]].map(([x, y, c]) => [ax + side * x, ay + y, c]);
export function legs(P, o = {}) {
  const { t = 0, rim = RIM, wind = 1 } = o;
  for (const [hip, knee, ankle, side] of LEGS) {
    const th = bone(hip, knee), sh = bone(knee, ankle), cloth = { ...ink, col: "#4a2030", col2: "#1d0a14", grad: [...th(0.5, 30 * side), ...th(0.5, -30 * side)], hard: 0.9, rim, rimW: 9, rimDir: [side * 0.95, -0.3], inkW: 5 };
    P.fill(tube(th, [[-0.16, 98, 98], [0.35, 112, 106], [0.75, 82, 82], [1.08, 62, 62]]), cloth);
    P.line([th(0.3, -40 * side), th(0.62, -8 * side), th(0.98, -30 * side)], [0, 6, 0], INK);
    P.line([th(0.4, 44 * side), th(0.72, 20 * side), th(0.96, 34 * side)], [0, 6, 0], "#7c3a42");
    P.fill(tube(sh, [[-0.04, 58, 58], [0.26, 76, 76], [0.6, 52, 52], [1, 40, 40]]), cloth);
    const greave = [[...sh(-0.14, 0), 1], sh(0.02, 70), sh(0.3, 84), sh(0.64, 56), sh(0.96, 50), sh(0.96, -50), sh(0.64, -56), sh(0.3, -84), sh(0.02, -70)];
    P.fill(greave, { ...bronze(...sh(0.3, 56 * side), ...sh(0.3, -16 * side)), rim, rimW: 9, inkW: 4.5 });
    P.line([sh(-0.06, 0), sh(0.3, -12 * side), sh(0.92, 0)], [0, 11, 3], BRONZE.deep, { clip: greave });
    P.line([sh(0.06, -30 * side), sh(0.3, -36 * side), sh(0.56, -24 * side)], [0, 9, 0], "#fff1c8", { clip: greave });
    for (const u of [0.66, 0.84]) P.line([sh(u, 60), sh(u + 0.04, 0), sh(u, -60)], [13, 14, 13], CRIMSON.base, { clip: greave });
    P.fill(circle(knee[0], knee[1] - 8, 50, 52), { ...bronze(knee[0] + 20, knee[1] + 30, knee[0] - 16, knee[1] - 36), inkW: 4 });
    P.fill(circle(knee[0], knee[1] - 8, 14, 15), { col: CRIMSON.base, col2: CRIMSON.lit, grad: [knee[0], knee[1], knee[0] - 8, knee[1] - 18], hard: 0.8, ink: INK, inkW: 2.4 });
    const b = boot(ankle, side), [ax, ay] = ankle;
    P.fill(b, { ...ink, col: LEATHER.base, col2: LEATHER.lit, grad: [ax, FEET, ax - 20, ay], hard: 0.85, inkW: 6, rim, rimW: 9 });
    P.line([[ax - 60, ay - 56], [ax, ay - 36], [ax + 60, ay - 56]], [17, 17, 17], BRONZE.base, { clip: b });
    P.line([[ax - side * 62, FEET - 14], [ax + side * 148, FEET - 14]], [12, 12], INK, { clip: b });
    P.fill([[ax + side * 98, ay + 40], [ax + side * 166, ay + 46], [ax + side * 166, FEET - 18], [ax + side * 108, FEET - 18]], { clip: b, ...bronze(ax + side * 120, FEET, ax + side * 90, ay + 40) });
    for (const k of [0, 1, 2]) P.line([[ax - 50, ay + 2 + k * 22], [ax + side * 20, ay + 18 + k * 22], [ax + 52, ay + k * 22]], [7, 9, 7], BRONZE.base, { clip: b });
  }
  // hip tassets
  for (const m of [(p) => p, flip]) for (let i = 1; i >= 0; i--) {
    const y = 868 + i * 62, x = 500 - i * 20, sw = m === flip ? -1 : 1, q = m([[x - 62, y - 16, 1], [x + 52, y - 4, 1], [x + 36, y + 66], [x - 22 + 5 * sw * Math.sin(t * 4 + i), y + 96, 1], [x - 78, y + 58]]);
    P.fill(q, { ...bronze(...m([[x + 20, y + 70]])[0], ...m([[x - 40, y - 10]])[0]), inkW: 4, rim, rimW: 6 });
    P.line(m([[x - 66, y + 46], [x - 22, y + 74], [x + 34, y + 50]]), [0, 12, 0], CRIMSON.base, { clip: q });
    P.fill(circle(...m([[x - 8, y + 16]])[0], 9), { col: BRONZE.deep, ink: INK, inkW: 2 });
  }
  const s = 20 * wind * Math.sin(t * 4.5);
  const tabard = [[574, 868], [708, 868], [730 + s * 0.4, 1060], [756 + s, 1262, 1], [690 + s, 1224], [646 + s, 1300, 1], [592 + s * 0.7, 1216], [526 + s, 1258, 1], [550, 1050]];
  P.fill(tabard, { ...ink, col: CRIMSON.base, col2: CRIMSON.dark, grad: [620, 900, 690, 1280], hard: 0.6, inkW: 5, rim, rimW: 8 });
  P.fill(sharp([[640, 870], [668, 1040], [700 + s, 1240], [646 + s, 1296], [620, 1060]]), { clip: tabard, col: CRIMSON.lit, a1: 0.9 });
  P.fill(sharp([[696, 868], [712, 1050], [760 + s, 1262], [724 + s, 1240], [672, 1040]]), { clip: tabard, col: CRIMSON.deep, a1: 0.9 });
  for (const [y, w] of [[1134, 26], [1176, 9]]) P.line([[500, y - 14], [640 + s * 0.6, y + 6], [800, y - 14]], [w, w, w], BRONZE.base, { clip: tabard });
  P.fill(Array.from({ length: 9 }, (_, i) => { const a = -1.57 + (i / 8) * 3.14, r = i % 2 ? 26 : 46; return [636 + s * 0.4 + r * Math.sin(a), 1112 - r * Math.cos(a), 1]; }), { clip: tabard, ...bronze(610, 1070, 660, 1120) });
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
  cloak(P, o);
  maneBack(P, o);
  torso(P, { ...o, pose: o.pose ?? "rest" });
  head(P, { ...o, collar: (p) => collar(p, o) });
}

// the whole king. x, y: between his soles; k: 0.38 fills the sheet with the raised blade in frame, 0.17 is a third of it
export function figure(P, o = {}) {
  const { x = 640, y = 705, k = 0.42 } = o;
  inked(P, Math.min(1, Math.max(0.3, k ** 0.6)), () => P.with((px, py) => [x + (px - 640) * k, y + (py - FEET) * k, k], () => {
    cloak(P, o);
    maneBack(P, o);
    legs(P, o);
    torso(P, o);
    head(P, { ...o, collar: (p) => collar(p, o) });
  }));
}

// the power pose ("raise") as flat shapes in native coordinates (soles at y = 1497), for silhouettes and light-forms
export const SILHOUETTE = [
  cloakOutline(),
  maneOutline().pts,
  ...HORNS,
  BODY,
  [[238, 556], [180, 470, 1], [260, 420], [262, 340, 1], [350, 390], [420, 398], [512, 506], [300, 560]],
  ...LEGS.map(([hip, knee, ankle]) => [[hip[0] - 104, hip[1] - 60], [knee[0] - 80, knee[1]], [ankle[0] - 52, ankle[1]], [ankle[0] + 52, ankle[1]], [knee[0] + 80, knee[1]], [hip[0] + 104, hip[1] - 60]]),
  ...LEGS.map(([, , ankle, side]) => boot(ankle, side)),
  [[466, 850], [814, 850], [870, 1070], [756, 1262, 1], [526, 1258, 1], [410, 1070]],
  ...["l", "r"].flatMap((s) => { const [S, E, H] = POSES.raise[s]; return [tube(bone(S, E), [[-0.1, 74, 74], [0.4, 98, 90], [1.1, 56, 56]]), tube(bone(E, H), [[-0.1, 58, 58], [0.3, 82, 74], [1, 48, 48]]), circle(H[0], H[1], 72)]; }),
  swordOutline(POSES.raise.r[2], POSES.raise.blade).pts,
];

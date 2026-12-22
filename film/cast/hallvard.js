// Hallvard the Still: the seal as an old sea-raider who has put the knife down. An original character: storm-silver hair and two
// braids, a forked beard, one long scar, a sea-teal cloak with a madder lining. (The file keeps the path the pipeline asked for.)
// Everything is drawn in the head's space (centre x 640, crown y 105, flipper soles FOOT); the camera or place() frames it.
import { mix, mixc } from "../painter.js";
import { smooth } from "../fx.js";
import { CX, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";

const INK = "#1a1420";
const FOOT = 1240, TALL = FOOT - 105;
// the cloak was cut for a man's legs: everything under the belt is drawn up to the seal's
const short = (x, y) => [x, y > 760 ? 760 + (y - 760) * 0.84 : y];
export const GOLD = "#ffd27a";
const FUR = { fur: "#8b8285", dark: "#655c66", light: "#b3a8a6", pale: "#dccfc4", ink: INK, eye: "#e8e2d6", eyeDark: "#3b3f52", eyeHot: [0.3, 0.82, 0.98], nose: "#3b333d" };
const HAIR = { lit: "#efe8de", mid: "#aca7ba", dark: "#77728e", deep: "#454260" };
const CLOAK = { base: "#1f4a57", lit: "#34707a", dark: "#122c3a", line: "#0b1a26", lining: "#9a3f33", liningDark: "#5e231f" };
const WOOL = { base: "#54463f", lit: "#7a6558", dark: "#33272a" };
const LEATHER = { base: "#5a3b28", lit: "#86603f", dark: "#321f19" };
const SKIN = { lit: "#cfa68f", base: "#b98c7c", dark: "#86605c" };
const BRONZE = { base: "#b8873a", lit: "#f6d98a", dark: "#6b4a1e" };

const EXPR = {
  calm: { open: 0.66, brow: -12, glow: 0.45, drop: 0 },
  closed: { open: 0, brow: -12, glow: 0, drop: 0 },
  power: { open: 0.86, brow: 5, glow: 1.5, drop: 0 },
  shout: { open: 1, brow: 10, glow: 1, drop: 1 },
};

// ---- shapes ----------------------------------------------------------------------------------------------------------------------
// a centre line and a width at every joint, as a closed outline
function tube(pts, W) {
  const a = [], b = [];
  pts.forEach((p, i) => {
    const q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], L = Math.hypot(dx, dy) || 1, w = W[i] / 2;
    a.push([p[0] - (dy / L) * w, p[1] + (dx / L) * w]); b.push([p[0] + (dy / L) * w, p[1] - (dx / L) * w]);
  });
  return [...a, ...b.reverse()];
}
const bez = (a, b, c, u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * b[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * b[1] + u * u * c[1]];
const ellipse = (x, y, rx, ry, n = 14) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// one lock of hair: a tapered blade along a curve, a shadow down one side, two drawn strands
export function lock(P, a, b, c, w, o = {}) {
  const U = [0, 0.2, 0.45, 0.7, 0.88, 1], pts = U.map((u) => bez(a, b, c, u)), q = tube(pts, [w * 0.6, w, w * 0.86, w * 0.56, w * 0.28, 0.5]);
  const col = o.col ?? HAIR.mid;
  P.fill(q, { z: o.z, col, col2: o.col2 ?? col, grad: [a[0], a[1], c[0], c[1]], hard: 0.7, jag: 30, ink: INK, inkW: o.ink ?? 2, inkFade: o.fade ?? 0, tex: 0.25, rim: o.rim, rimW: 4, rimDir: [0.9, -0.45] });
  P.fill(tube(pts.map(([x, y]) => [x - w * 0.22, y + w * 0.16]), [w * 0.2, w * 0.4, w * 0.36, w * 0.24, w * 0.1, 0]), { z: o.z, clip: q, col: o.shade ?? HAIR.dark, a1: 0.8 });
  for (const s of [-0.16, 0.2]) P.line([0.1, 0.4, 0.7, 0.9].map((u) => { const p = bez(a, b, c, u); return [p[0] + s * w * (1 - u), p[1] + s * w * 0.5 * (1 - u)]; }), [0, 1.5, 0], s < 0 ? INK : HAIR.lit, { z: o.z, clip: q, a1: 0.75 });
}

const blow = (t, wind, i) => [wind * (9 * Math.sin(t * 4.3 + i * 0.9) + 4 * Math.sin(t * 9.1 + i * 2.3)), wind * 7 * Math.cos(t * 3.7 + i * 1.7)];

// ---- hair ------------------------------------------------------------------------------------------------------------------------
// the mane behind is ONE shape, so it reads as a mass of hair and never as separate leaves: a heavy fall on the left, five tongues
// streaming right with the wind
export function hairBack(P, o = {}) {
  const { t = 0, wind = 1, rim } = o, w = wind;
  const sw = (i) => blow(t, w, i);
  const tip = (x, y, i) => { const s = sw(i); return [x + s[0] * 1.6, y + s[1] * 2]; };
  const T = [tip(920 + 100 * w, 108 - 34 * w, 1), tip(990 + 130 * w, 268 - 70 * w, 3), tip(970 + 110 * w, 446 - 80 * w, 5), tip(880 + 90 * w, 566 - 40 * w, 7), tip(770 + 40 * w, 620, 9)];
  const N = [[776, 82], [836, 170], [850, 264], [818, 362], [766, 432], [700, 470]];
  const q = [[560, 560, 1], [540, 500], [466, 586, 1], [478, 500], [396 + sw(11)[0], 540, 1], [452, 438], [456, 330], [474, 208], [512, 118], [578, 60], [664, 42], [736, 54], [776, 82, 1]];
  T.forEach((c, i) => {
    const a = N[i], b = N[i + 1];
    const split = [mix(c[0], b[0], 0.3) - 10, mix(c[1], b[1], 0.3) - 6];
    q.push([mix(a[0], c[0], 0.55), mix(a[1], c[1], 0.55) - 30], [...c, 1], [...split, 1], [mix(split[0], c[0], 0.55), mix(split[1], c[1], 0.55) + 34, 1], [mix(c[0], b[0], 0.62), mix(c[1], b[1], 0.62) + 12], [...b, 1]);
  });
  q.push([640, 500]);
  P.fill(q, { z: -16, col: HAIR.mid, col2: HAIR.dark, grad: [640, 90, 900, 430], hard: 0.75, jag: 60, ink: INK, inkW: 3.4, rim, rimW: 10, rimDir: [0.55, -0.85], tex: 0.3, wob: 1.6 });
  const C = { z: -16, clip: q };
  T.forEach((c, i) => {
    const a = N[i], b = N[i + 1], from = [640 + 14 * i, 90 + 46 * i];
    // the underside of each tongue falls into shadow, the next one lies over it
    P.fill([[b[0] - 90, b[1] - 30], [mix(b[0], c[0], 0.5), mix(b[1], c[1], 0.5) - 16], [...c, 1], [mix(c[0], b[0], 0.5), mix(c[1], b[1], 0.5) + 14], [b[0], b[1] + 16], [b[0] - 80, b[1] + 26]], { ...C, col: HAIR.deep, a1: 0.9 });
    for (const [k, col, wd] of [[0.18, HAIR.lit, 7], [0.34, HAIR.lit, 3], [0.55, INK, 3], [0.72, HAIR.dark, 4]]) {
      const tx = mix(c[0], b[0], k * 0.16), ty = mix(c[1], a[1], (1 - k) * 0.16);
      P.line([from, [mix(a[0], b[0], k), mix(a[1], b[1], k) - 12], [mix(from[0], tx, 0.9), mix(from[1], ty, 0.9)]], [0, wd, 0], col, { z: -16, a1: 0.85 });
    }
  });
  // the pocket of shadow the face stands against
  P.fill([[486, 220], [530, 130], [640, 96], [752, 130], [806, 230], [812, 380], [760, 470], [640, 500], [520, 470], [480, 360]], { ...C, col: HAIR.deep, soft: 3 });
  // the shadowed fall behind the jaw, and its strands
  P.fill([[520, 250], [600, 300], [600, 520], [540, 500], [478, 500], [520, 420]], { ...C, col: HAIR.deep, a1: 0.85 });
  for (let i = 0; i < 12; i++) { const u = i / 11, s = sw(i + 12); P.line([[520 + 60 * u, 110 + 30 * u], [458 + 90 * u, 300 + 60 * u], [430 + 120 * u + s[0], 500 + 60 * hash(i)]], [0, 2 + 3 * hash(i + 2), 0], i % 3 ? HAIR.deep : HAIR.mid, { z: -16 }); }
  // stray hairs leave the outline with the wind
  T.forEach((c, i) => { const s = sw(i + 20); P.line([[700 + 20 * i, 80 + 80 * i], [mix(700, c[0], 0.65), mix(80 + 60 * i, c[1], 0.6) - 34], [c[0] + 30 + s[0] * 2, c[1] - 26 + s[1] * 3]], [3.4, 2, 0], i % 2 ? HAIR.lit : INK, { z: -16 }); });
}
// the combed-back crown: no outline of its own except the hairline, or it reads as a helmet
export function hairFront(P, o = {}) {
  const { t = 0, wind = 1, rim } = o;
  const line = [[512, 250], [520, 196], [530, 148], [558, 114], [606, 108], [641, 142, 1], [674, 106], [722, 114], [750, 150], [760, 196], [770, 250]];
  const cap = [...line, [782, 186], [766, 122], [722, 76], [662, 60], [600, 62], [546, 88], [508, 138], [496, 196]];
  P.fill(cap, { z: 4, col: HAIR.mid, col2: HAIR.lit, grad: [520, 150, 720, 90], hard: 0.6, jag: 50, tex: 0.3 });
  const C = { z: 6, clip: cap };
  P.fill([[490, 260], [500, 120], [580, 70], [548, 130], [540, 180], [520, 260]], { ...C, col: HAIR.dark });
  // combed back from the parting: each sweep rises off the brow and turns down behind the temple
  for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const v = i / 8, a = [640 + side * (4 + 106 * v), 134 - 34 * Math.sin(v * 2.4) + 22 * v * v * v], b = [640 + side * (50 + 76 * v), 66 + 34 * v], c = [640 + side * (112 + 24 * v), 120 + 108 * v - 40 * (1 - v)];
    P.line([a, b, c], [0, 2.4 + 2.4 * hash(i + 3 + side), 0], i % 3 ? HAIR.deep : INK, { z: 6, a1: 0.8 });
    if (i % 3 === 1) P.line([[a[0] + side * 8, a[1] - 10], [b[0] + side * 4, b[1] + 2], [c[0] - side * 6, c[1] - 8]], [0, 6, 0], HAIR.lit, { z: 6 });
  }
  P.line(line, [0, 2.6, 3.4, 2.6, 0], INK, { z: 6 });
  if (rim) P.line([[690, 62], [746, 94], [774, 144], [782, 196]], [0, 7, 6, 0], rim, { z: 6, clip: cap });
  // a knotted leather thong holds it back, one bronze plate at the parting
  const thong = [[502, 196], [538, 136], [596, 101], [641, 96], [688, 101], [744, 138], [780, 196]];
  P.line(thong, [10, 17, 17, 18, 17, 17, 10], INK, { z: 8 });
  P.line(thong, [6, 11, 11, 12, 11, 11, 6], LEATHER.lit, { z: 8 });
  for (let i = 0; i < 16; i++) { const u = 0.3 + (i / 15) * 5.4, k = Math.floor(u), f = u - k, x = mix(thong[k][0], thong[k + 1][0], f), y = mix(thong[k][1], thong[k + 1][1], f); P.line([[x - 5, y - 5], [x + 4, y + 5]], [2.6, 3.4], LEATHER.dark, { z: 8 }); }
  P.fill([[641, 74, 1], [662, 96, 1], [641, 118, 1], [620, 96, 1]], { z: 9, col: BRONZE.base, shade: BRONZE.dark, shadeW: 12, rim: BRONZE.lit, rimW: 6, ink: INK, inkW: 2.6 });
  P.line([[641, 84], [641, 108]], [0, 4, 0], BRONZE.dark, { z: 9 });
  // loose strands over the brow and off the crown
  if (o.close) return;
  const s = blow(t, wind, 31);
  lock(P, [628, 108], [602, 122], [592 + s[0] * 0.5, 172 + s[1] * 0.3], 12, { z: 36, col: HAIR.lit, col2: HAIR.mid, ink: 1.8, rim });
  lock(P, [658, 106], [704, 122], [742 + s[0], 190 + s[1]], 10, { z: 36, col: HAIR.lit, col2: HAIR.mid, ink: 1.6 });
  [[[600, 68], [690, 8], [800, 40]], [[660, 60], [770, 40], [850, 96]], [[560, 82], [580, 36], [660, 22]]].forEach(([a, b, c], i) => {
    const d = blow(t, wind, i + 44);
    P.line([a, b, [c[0] + d[0] * 2 + 20 * wind, c[1] + d[1] * 2]], [5, 3, 0], INK, { z: 5 });
    P.line([a, b, [c[0] + d[0] * 2 + 20 * wind, c[1] + d[1] * 2]], [2.6, 1.6, 0], HAIR.lit, { z: 5 });
  });
}
// two plaits from behind the jaw, outside the beard: overlapping slanted lobes, tied off in bronze
export function braids(P, o = {}) {
  const { t = 0, wind = 1, rim } = o;
  for (const side of [-1, 1]) {
    const s = blow(t, wind, side + 40), fly = o.fly ?? 0;
    const path = [[640 + side * 132, 222], [640 + side * 158, 330], [640 + side * 168 + s[0] * 0.4, 430], [640 + side * 172 + s[0], 520], [640 + side * 180 + s[0] * 1.5, 600 + s[1]]].map(([x, y], i) => [x + fly * (side > 0 ? 17 : 6) * i * i + fly * 5 * i * Math.sin(t * 9 - i), y - fly * (side > 0 ? 9 : 4) * i * i]);
    const at = (u) => { const k = Math.min(3, Math.floor(u)), f = u - k; return [mix(path[k][0], path[k + 1][0], f), mix(path[k][1], path[k + 1][1], f)]; };
    for (let i = 0; i < 15; i++) {
      const u = 0.1 + i * 0.262, [x, y] = at(u), [x2, y2] = at(Math.min(4, u + 0.15)), L = Math.hypot(x2 - x, y2 - y) || 1, dx = (x2 - x) / L, dy = (y2 - y) / L, d = i % 2 ? 1 : -1, w = 24 - i * 0.55;
      const p = (a, b, c) => [x + dx * a - dy * d * b, y + dy * a + dx * d * b, c ?? 0];
      P.fill([p(-20, 0), p(-13, w * 0.8), p(6, w * 0.95), p(22, w * 0.25), p(27, -w * 0.3, 1), p(6, -w * 0.3)], { z: 8, col: HAIR.dark, col2: HAIR.mid, grad: [x + 16, y + 10, x - 8, y - 12], hard: 0.8, ink: INK, inkW: 2.8, shade: HAIR.deep, shadeW: 11, rim: side > 0 ? rim : undefined, rimW: 4, rimDir: [1, -0.2] });
      P.line([p(-10, w * 0.5), p(6, w * 0.45), p(20, -w * 0.1)], [0, 1.8, 0], HAIR.deep, { z: 8 });
    }
    const [ex, ey] = path[4];
    for (const [dx, len] of [[-9, 58], [2, 74], [11, 52]]) lock(P, [ex + dx * 0.4, ey], [ex + dx, ey + len * 0.5], [ex + dx * 2 + s[0] + 10 * wind, ey + len], 15, { z: 8, col: HAIR.mid, col2: HAIR.lit, ink: 1.6 });
    const ring = [[ex - 17, ey - 14], [ex + 17, ey - 10], [ex + 15, ey + 11], [ex - 16, ey + 7]];
    P.fill(ring, { z: 9, col: BRONZE.base, shade: BRONZE.dark, shadeW: 10, rim: BRONZE.lit, ink: INK, inkW: 2.4 });
    P.line([[ex - 15, ey - 3], [ex, ey + 1], [ex + 15, ey]], [0, 2.4, 0], BRONZE.dark, { z: 9 });
  }
}

// ---- face ------------------------------------------------------------------------------------------------------------------------
function brows(P, brow, rim) {
  for (const [s, m] of [[0, (p) => p], [1, flip]]) {
    const q = m([[516, 180], [534, 162], [566, 158], [598, 170 + brow * 0.6], [626, 190 + brow], [621, 205 + brow, 1], [602, 194 + brow], [580, 188 + brow * 0.5], [556, 184], [534, 186], [514, 196, 1]]);
    P.fill(q, { z: 20, col: HAIR.lit, col2: HAIR.mid, grad: [640, 160, 640, 200], hard: 0.8, jag: 14, ink: INK, inkW: 2.2, shade: HAIR.dark, shadeW: 9, rim: s ? rim : undefined });
    for (let i = 0; i < 7; i++) P.line(m([[606 - i * 13, 195 + brow * (1 - i / 7) - i * 1.6], [594 - i * 14, 178 + brow * (1 - i / 7) * 0.7], [576 - i * 14, 170 + i * 0.6]]), [2.2, 1.4, 0], HAIR.deep, { z: 20, clip: q, a1: 0.8 });
  }
}
function scar(P) {
  const path = [[548, 122], [556, 150], [560, 172], [553, 208], [546, 232], [534, 262]];
  P.fill(tube(path, [0.5, 6, 9, 8, 5, 0.5]), { z: 24, col: "#dbab9f", ink: "#7c4650", inkW: 1.8, wob: 1.2 });
}
export function beard(P, o = {}) {
  const { t = 0, wind = 1, rim, drop = 0 } = o, y = drop * 38, s = blow(t, wind, 50), w = s[0] + 8 * wind;
  P.with((x, Y) => [x, Y + y], () => {
    // full from the sideburns down, forked in two long points
    const q = [[518, 238, 1], [534, 290], [558, 320], [590, 342], [640, 336], [690, 342], [722, 320], [746, 290], [762, 238, 1], [776, 300], [772, 366], [758, 420], [752 + w, 484], [736 + w * 1.6, 558, 1], [702 + w, 496], [668, 482], [640, 450, 1], [612, 482], [578 + w, 496], [544 + w * 1.6, 558, 1], [528 + w, 484], [522, 420], [508, 366], [504, 300]];
    P.fill(q, { z: 14, col: HAIR.mid, col2: HAIR.lit, grad: [600, 420, 690, 350], hard: 0.7, jag: 46, ink: INK, inkW: 3.2, rim, rimW: 9, rimDir: [0.9, -0.3], tex: 0.3, wob: 1.8 });
    const C = { z: 14, clip: q };
    P.fill([[490, 230], [540, 290], [548, 370], [580, 420], [560, 460], [540, 560], [470, 560], [470, 230]], { ...C, col: HAIR.dark });
    P.fill([[584, 344], [640, 362], [696, 344], [668, 372], [650, 420], [642, 462, 1], [630, 420], [612, 372]], { ...C, col: HAIR.dark, a1: 0.7 });
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1, u = hash(i + 5), v = hash(i + 25), x = 640 + side * (26 + 100 * u), y0 = 344 - 60 * u * u + 30 * v, ex = 640 + side * (60 + 66 * u) + w * 1.2, ey = 450 + 90 * hash(i);
      P.line([[x, y0], [mix(x, ex, 0.25) + side * 14, mix(y0, ey, 0.55)], [mix(x, ex, 0.86), mix(y0, ey, 0.86)]], [0, 1.6 + 2.4 * hash(i + 1), 0], i % 5 > 2 ? HAIR.lit : i % 5 ? HAIR.deep : INK, { z: 14, a1: 0.85 });
    }
    // a bronze ring on each point
    for (const side of [-1, 1]) {
      const x = 640 + side * 86 + w * 1.2, yy = 497, ring = [[x - 18, yy - 9 + side * 7], [x + 18, yy - 9 - side * 7], [x + 16, yy + 9 - side * 7], [x - 16, yy + 9 + side * 7]];
      P.fill(ring, { z: 15, col: BRONZE.base, shade: BRONZE.dark, shadeW: 9, rim: BRONZE.lit, ink: INK, inkW: 2.4 });
    }
    // moustache over it, long past the corners of the mouth
    for (const m of [(p) => p, flip]) {
      const mo = m([[640, 290], [612, 297], [582, 296], [556, 308], [532, 340], [508, 392, 1], [540, 366], [560, 336], [588, 320], [618, 318], [640, 304]]);
      if (!drop) { P.fill(mo, { z: 30, col: HAIR.lit, col2: HAIR.mid, grad: [620, 300, 530, 370], ink: INK, inkW: 2.6, shade: HAIR.dark, shadeW: 11 }); P.line(m([[630, 299], [590, 306], [560, 322], [528, 368]]), [0, 2.4, 1.8, 0], HAIR.deep, { z: 30, clip: mo }); }
    }
  });
}
// the roar: a tall open mouth painted over the lip line
function roar(P) {
  const q = [[570, 285, 1], [600, 294], [640, 288], [680, 294], [710, 285, 1], [704, 330], [682, 362], [640, 374], [598, 362], [576, 330]];
  P.fill(q, { z: 24, col: "#2a0d16", ink: INK, inkW: 4 });
  P.fill([[592, 356], [614, 334], [640, 342], [666, 334], [688, 356], [640, 376]], { z: 24, clip: q, col: "#9c3f48", col2: "#d06a66", grad: [640, 372, 640, 336], ink: "#4a1420", inkW: 1.8 });
  P.line([[640, 342], [640, 366]], [2.4, 0], "#4a1420", { z: 24, clip: q });
  const tooth = (x, y, w, h) => P.fill([[x - w, y, 1], [x + w, y, 1], [x + w * 0.5, y + h * 0.7], [x, y + h, 1], [x - w * 0.5, y + h * 0.7]], { z: 25, clip: q, col: "#f0e6d6", col2: "#a99690", grad: [x, y + h * 0.4, x, y + h], hard: 0.6, ink: INK, inkW: 1.8 });
  [[588, 290, 7, 22], [605, 293, 9, 14], [623, 292, 9, 13], [640, 290, 8, 12], [657, 292, 9, 13], [675, 293, 9, 14], [692, 290, 7, 22]].forEach((a) => tooth(...a));
  [[598, 361, 7, -17], [618, 368, 9, -12], [640, 371, 9, -11], [662, 368, 9, -12], [682, 361, 7, -17]].forEach((a) => tooth(...a));
}

// a seal's eye is round and nearly all dark; the pale light sits low in it, and the fires of memory are a reflection in it
function darkEye(P, x, open, glow, fire) {
  const k = Math.min(1, open * 1.25);
  if (k < 0.12) return;
  const q = [[x - 24, 204, 1], [x - 13, 204 - 14 * k], [x + 4, 204 - 16 * k], [x + 22, 204 - 7 * k, 1], [x + 13, 204 + 11 * k], [x - 6, 204 + 14 * k], [x - 19, 204 + 9 * k]];
  P.fill(q, { z: 16, col: "#10101c", ink: INK, inkW: 3 });
  const C = { z: 16, clip: q, wob: 0 };
  P.fill(ellipse(x, 215, 14, 7), { ...C, col: [0.12 + 0.2 * glow, 0.22 + 0.52 * glow, 0.28 + 0.66 * glow], soft: 4 });
  P.fill(ellipse(x, 205, 7, 10), { ...C, col: "#06060e" });
  if (fire > 0) {
    P.fill(ellipse(x + 3, 212, 16, 13), { ...C, col: [1.3, 0.35, 0.05], a1: 0.8 * fire, soft: 7 });
    P.fill([[x - 6, 218], [x - 7, 209], [x - 1, 212], [x + 1, 198, 1], [x + 7, 209], [x + 12, 204, 1], [x + 11, 217], [x + 3, 221]], { ...C, col: [2.1, 1.05, 0.2], a1: fire });
    P.fill(ellipse(x + 3, 214, 3, 5, 8), { ...C, col: [2.4, 2.1, 1], a1: fire });
  }
  P.fill(ellipse(x - 8, 200, 4.6, 4.2, 8), { ...C, col: [1.9, 1.8, 1.7] });
  P.line([[x - 26, 205], [x - 12, 203 - 15 * k], [x + 6, 203 - 17 * k], [x + 24, 203 - 7 * k]], [1.5, 6, 5.4, 1.5], INK, { z: 16 });
}
// two round whisker pads over the drawn muzzle, and the broad nose back on top of them
function muzzle(P, o) {
  const t = o.t ?? 0;
  for (const m of [(p) => p, flip]) {
    P.fill(m(ellipse(601, 272, 45, 31, 18)), { z: 28, col: "#dccfc4", col2: "#b3a8a6", grad: [601, 268, 596, 303], hard: 0.7, shade: "#8b7f86", shadeW: 14, ink: INK, inkW: 2.2, inkV: 1.4, tex: 0.3 });
    for (const [x, y] of [[576, 265], [590, 270], [604, 276], [572, 279], [586, 285], [603, 289]]) P.fill(m(ellipse(x, y, 2.2, 1.9, 6)), { z: 30, col: INK, wob: 0 });
    for (let i = 0; i < 4; i++) { const w = 1.5 * Math.sin(t * 3 + i * 1.4), y = 266 + i * 8, q = m([[590, y + 2], [552, y - 3 + i * 2 + w], [500 - 6 * hash(i), y + 2 + i * 7 + 3 * w]]); P.line(q, [3.4, 2.2, 0], INK, { z: 34 }); P.line(q, [1.8, 1.2, 0], "#f2e9e6", { z: 34 }); }
  }
  P.fill([[610, 243], [624, 236], [656, 236], [670, 243], [664, 256], [650, 264], [640, 272], [630, 264], [616, 256]], { z: 40, col: "#2c2630", col2: "#5a5058", grad: [640, 262, 640, 236], hard: 0.6, ink: INK, inkW: 2.6 });
  for (const m of [(p) => p, flip]) P.fill(m(ellipse(626, 255, 6, 4, 8)), { z: 40, col: "#08070b" });
  P.line([[620, 241], [634, 238], [648, 240]], [0, 3, 0], "#b9bdcb", { z: 40 });
  P.line([[640, 272], [640, 290]], [3, 2.4], INK, { z: 30 });
  P.line([[612, 296], [628, 298], [640, 290], [652, 298], [668, 296]], [0, 3.4, 3, 3.4, 0], INK, { z: 30 });
}

export function head(P, o = {}) {
  const e = { ...EXPR[o.expr ?? "calm"], ...o };
  P.with(turn(o), () => {
    P.fill([[556, 300], [724, 300], [752, 450], [690, 492], [590, 492], [528, 450]], { z: -40, col: FUR.dark, col2: "#40394a", grad: [640, 330, 640, 440], ink: INK, inkW: 2.6, rim: o.rim, rimW: 8, rimDir: [0.95, -0.2] });
    sealHead(P, { t: o.t, pal: FUR, four: false, open: e.open, glow: e.glow, grin: 0, brow: e.brow, look: o.look, rim: o.rim });
    // the dawn is on his right: the other side of the face drops into one hard violet shadow, the lit edge takes a gold blade
    P.fill([[560, 80], [590, 140], [544, 176], [530, 226], [546, 270], [592, 296], [574, 332], [604, 400], [480, 400], [480, 80]], { z: 12, clip: SKULL, col: "#2a1c48", a1: 0.46 });
    P.fill([[560, 80], [760, 80], [752, 122], [704, 134], [641, 160, 1], [580, 134], [530, 146]], { z: 12, clip: SKULL, col: "#2a1c48", a1: 0.4 });
    if (o.rim) P.fill([[734, 130], [790, 190], [794, 300], [730, 380], [694, 388], [736, 352], [760, 296], [748, 250], [766, 206]], { z: 8, clip: SKULL, col: o.rim, a1: 0.8 });
    muzzle(P, o);
    for (const m of [0, 1]) darkEye(P, m ? 701 : 579, e.open, e.glow, o.fire ?? 0);
    scar(P);
    if (e.drop) roar(P);
    brows(P, e.brow, o.rim);
    // the worry and war lines of an old man
    for (const [q, w] of [[[[598, 150], [612, 162], [622, 178]], 2.4], [[[682, 150], [668, 162], [658, 178]], 2.4], [[[522, 238], [536, 252], [556, 256]], 2], [[[758, 238], [744, 252], [724, 256]], 2]]) P.line(q, [0, w, 0], INK, { z: 14, a1: 0.8 });
  });
}

// ---- cloak and body --------------------------------------------------------------------------------------------------------------
export function cloakBack(P, o = {}) { P.with(short, () => cloth(P, o)); }
function cloth(P, o) {
  const { t = 0, wind = 1, rim } = o, w = wind, v = (i, a) => a * (Math.sin(t * 3.4 + i * 1.6) + 0.5 * Math.sin(t * 7.3 + i * 2.9)) * w;
  const X = (x, i) => x + w * 130 * Math.max(0, (x - 700) / 500) + v(i, 16), Y = (y, i) => y - w * 40 * (i > 2 && i < 9 ? 1 : 0) + v(i + 3, 14);
  const q = [[455, 420], [640, 396], [830, 420], [930, 470], ...[[1070, 610], [1200, 740], [1370, 760, 1], [1270, 860], [1340, 990, 1], [1180, 970], [1190, 1130, 1], [1050, 1090], [1010, 1290, 1], [910, 1190], [820, 1330, 1], [720, 1220], [610, 1310, 1], [520, 1230], [360, 1320, 1]].map(([x, y, c], i) => [X(x, i), Y(y, i), c]), [350, 1040], [330, 760], [350, 520]];
  P.fill(q, { col: CLOAK.base, col2: CLOAK.dark, grad: [640, 560, 560, 1180], hard: 0.55, jag: 60, ink: INK, inkW: 4, inkV: 0.7, rim, rimW: 11, tex: 0.45, wob: 2 });
  const C = { clip: q };
  // the lining shows where the wind turns the edge over
  for (const f of [[[930, 520], [1100, 680], [X(1370, 2), Y(760, 2), 1], [X(1180, 3), Y(820, 3)], [1010, 700]], [[900, 760], [1070, 900], [X(1340, 4), Y(990, 4), 1], [X(1140, 5), Y(950, 5)], [980, 880]], [[800, 960], [940, 1100], [X(1010, 8), Y(1290, 8), 1], [890, 1150], [820, 1060]]]) P.fill(f, { ...C, col: CLOAK.lining, col2: CLOAK.liningDark, grad: [f[0][0], f[0][1], f[2][0], f[2][1]], hard: 0.8, jag: 40, ink: INK, inkW: 2.6, tex: 0.4 });
  // long folds from the shoulders: a lit ridge, a dark valley beside it
  [[[900, 470], [1060, 700], [1270, 790]], [[860, 520], [980, 820], [1180, 1040]], [[820, 600], [880, 940], [960, 1190]], [[780, 700], [790, 1000], [800, 1250]], [[420, 500], [370, 820], [390, 1240]], [[470, 620], [460, 940], [520, 1210]]].forEach((f, i) => {
    const m = [f[1][0] + v(i + 9, 22), f[1][1]];
    P.line([f[0], m, f[2]], [0, 34, 0], CLOAK.lit, { ...C, a1: 0.85 });
    P.line([f[0], [m[0] - 34, m[1] + 14], [f[2][0] - 40, f[2][1]]], [0, 20, 6], CLOAK.line, C);
  });
  // wear: stitched tears near the hem
  for (let i = 0; i < 40; i++) { const x = 400 + 560 * hash(i + 3), y = 1080 + 130 * hash(i + 33); P.line([[x, y], [x + 16 * hash(i) - 8, y + 26]], [0, 2.4, 0], CLOAK.line, { a1: 0.7 }); }
}

// short thick stubs under the barrel, bound in leather, ending in the hind flippers splayed on the rock
export function legs(P, o = {}) {
  const { rim } = o, s = { ink: INK, inkW: 3.4, tex: 0.3, rim, rimW: 9, rimDir: [0.95, -0.3] };
  for (const side of [-1, 1]) {
    const ax = 640 + side * 124, leg = tube([[640 + side * 84, 960], [640 + side * 110, 1070], [ax, 1150]], [200, 156, 112]);
    P.fill(leg, { ...s, col: FUR.dark, col2: "#40394a", grad: [640, 1000, 640, 1150] });
    for (let i = 0; i < 3; i++) P.line([[ax - 68, 1084 + i * 24], [ax, 1100 + i * 24], [ax + 68, 1078 + i * 24]], [4, 13, 4], i % 2 ? LEATHER.lit : LEATHER.base, { clip: leg });
    const q = [[ax - side * 46, 1132, 1], [ax + side * 46, 1134], [ax + side * 118, 1170], [ax + side * 200, 1196], [ax + side * 222, 1220], [ax + side * 204, 1234], [ax + side * 178, 1228, 1], [ax + side * 160, 1246], [ax + side * 126, 1236, 1], [ax + side * 100, 1250], [ax + side * 68, 1238, 1], [ax + side * 40, 1249], [ax + side * 6, 1238, 1], [ax - side * 30, 1246], [ax - side * 62, 1234], [ax - side * 66, 1196]];
    P.fill(q, { ...s, col: FUR.light, col2: FUR.fur, grad: [ax, 1150, ax + side * 160, 1240], shade: FUR.dark, shadeW: 26 });
    for (const [x, y] of [[178, 1228], [126, 1236], [68, 1238], [6, 1238]]) P.line([[ax + side * x, y - 2], [ax + side * x * 0.7, y - 32], [ax + side * x * 0.3, 1158]], [3.6, 2.2, 0], FUR.dark, { clip: q });
    for (const [x, y, a] of [[212, 1226, 1.9], [160, 1243, 2.7], [100, 1247, 3], [40, 1246, 3.14]]) nail(P, ax + side * x, y - 6, side * a, 0.8);
  }
}

export function body(P, o = {}) {
  const { rim } = o, s = { ink: INK, inkW: 3.2, tex: 0.38, rim, rimW: 8, rimDir: [0.95, -0.25] };
  const tunic = [[560, 400], [720, 400], [854, 466], [904, 590], [922, 756], [884, 898], [840, 1000], [848, 1064, 1], [750, 1046], [690, 1074], [640, 1044], [580, 1072], [524, 1046], [430, 1064, 1], [440, 1000], [396, 898], [358, 756], [376, 590], [426, 466]];
  P.fill(tunic, { ...s, col: WOOL.base, col2: WOOL.dark, grad: [780, 560, 460, 780], hard: 0.5, jag: 30 });
  const C = { clip: tunic };
  P.fill([[426, 466], [520, 500], [500, 640], [440, 760], [480, 880], [396, 898], [358, 756], [376, 590]], { ...C, col: WOOL.dark });
  P.fill([[740, 470], [850, 500], [896, 640], [860, 800], [830, 660], [780, 560]], { ...C, col: WOOL.lit, a1: 0.9 });
  P.line([[820, 620], [868, 760], [820, 900]], [0, 22, 0], WOOL.lit, C);
  for (const q of [[[520, 540], [580, 600], [600, 700]], [[760, 560], [700, 640], [690, 760]], [[500, 760], [560, 800], [640, 830]], [[780, 790], [720, 830], [660, 836]], [[520, 930], [532, 990], [520, 1050]], [[640, 940], [650, 1000], [636, 1046]], [[750, 930], [760, 990], [790, 1050]]]) P.line(q, [0, 6, 0], INK, C);
  // the side away from the dawn, and a woven band along the hem
  P.fill([[400, 420], [590, 400], [540, 540], [584, 690], [520, 860], [590, 990], [540, 1120], [400, 1120]], { ...C, col: "#1a1024", a1: 0.5 });
  P.line([[430, 1012], [540, 1024], [640, 996], [720, 1022], [850, 1012]], [26, 26, 26, 26, 26], "#8a6a3c", C);
  for (let i = 0; i < 13; i++) { const x = 462 + i * 30, y = 1018 - 20 * Math.max(0, 1 - Math.abs(x - 640) / 110); P.line([[x - 9, y + 2], [x, y - 8], [x + 9, y + 2], [x, y + 11], [x - 9, y + 2]], [2, 2.6, 2, 2.6, 2], BRONZE.lit, C); }
  // neck opening and its laced edge
  P.fill([[598, 420], [682, 420], [662, 540], [640, 580, 1], [618, 540]], { ...C, col: FUR.dark, ink: INK, inkW: 3 });
  for (const m of [(p) => p, flip]) P.line(m([[590, 420], [610, 530], [640, 590]]), [12, 10, 6], WOOL.lit, C);
  for (let i = 0; i < 4; i++) P.line([[616 + i * 5, 474 + i * 28], [664 - i * 5, 492 + i * 28]], [2, 4, 2], LEATHER.lit, C);
  // baldric and belt
  const strap = [[800, 436], [850, 480], [560, 858], [500, 860]];
  P.fill(strap, { ...C, col: LEATHER.base, shade: LEATHER.dark, shadeW: 16, ink: INK, inkW: 2.6, rim, rimW: 4 });
  for (let i = 1; i < 9; i++) { const x = mix(826, 534, i / 9), y = mix(456, 852, i / 9); P.fill(ellipse(x, y, 5.5, 5.5, 8), { ...C, col: BRONZE.base, rim: BRONZE.lit, ink: INK, inkW: 1.6 }); }
  const belt = [[376, 836], [640, 868], [904, 836], [894, 896], [640, 932], [386, 896]];
  P.fill(belt, { ...s, col: LEATHER.base, shade: LEATHER.dark, shadeW: 22 });
  P.line([[380, 852], [640, 884], [900, 852]], [2, 2.6, 2], LEATHER.lit, { clip: belt });
  P.fill(ellipse(648, 892, 36, 33), { ...s, col: BRONZE.base, shade: BRONZE.dark, shadeW: 18 });
  P.fill(ellipse(648, 892, 18, 16, 10), { col: LEATHER.dark, ink: INK, inkW: 2 });
  P.line([[636, 892], [684, 896]], [7, 3], BRONZE.lit);
  // the empty sheath: the knife is not coming back to it
  const sheath = tube([[800, 890], [872, 962], [930, 1056]], [50, 44, 22]);
  P.fill(sheath, { ...s, col: LEATHER.dark, shade: "#1c1214", shadeW: 14 });
  for (const u of [0.15, 0.8]) P.line([[mix(784, 918, u), mix(914, 1064, u)], [mix(834, 946, u), mix(878, 1042, u)]], [6, 9, 6], BRONZE.base, { clip: sheath });
}

// the bear-fur mantle, the cloak's front fold and the great ring brooch
export function mantle(P, o = {}) {
  const { t = 0, rim } = o;
  const fur = [[560, 396], [600, 450], [640, 462], [680, 450], [720, 396], [800, 392], [890, 430], [958, 492], [964, 560], [904, 560], [860, 596], [790, 552], [726, 540], [680, 508], [640, 514], [600, 508], [554, 540], [490, 552], [420, 596], [376, 560], [316, 560], [322, 492], [390, 430], [480, 392]];
  const tuft = (x, y, dx, dy, w, col) => P.line([[x, y], [x + dx * 0.55 + 2, y + dy * 0.5], [x + dx, y + dy]], [w, w * 0.62, 0], col, {});
  // ragged locks of fur hang off the lower edge
  for (let i = 0; i < 74; i++) { const u = i / 73, x = 320 + 640 * u, a = Math.abs(u - 0.5) * 2, y = 500 + 60 * a * a + (a < 0.3 ? 0 : 12) + 8 * hash(i), dx = (u - 0.5) * 40 + 3 * Math.sin(t * 5 + i), L = 24 + 34 * hash(i + 4); tuft(x, y - 16, dx, L, 22, INK); tuft(x, y - 17, dx * 0.9, L - 7, 15, i % 4 ? "#3b3038" : "#564550"); }
  P.fill(fur, { col: "#3b3038", col2: "#231c28", grad: [700, 420, 560, 560], hard: 0.6, jag: 30, ink: INK, inkW: 3, rim, rimW: 14, rimDir: [0.55, -0.85], tex: 0.6, wob: 6 });
  // no clip: a clip is re-uploaded for every stroke, and two figures overran the painter's point buffer
  for (let i = 0; i < 170; i++) { const x = 340 + 600 * hash(i + 1), u = Math.abs(x - 640) / 300, top = 466 - 56 * Math.min(1, u * 2.4) + 40 * u * u * u, y = mix(top, 488 + 44 * u * (1.4 - u), hash(i + 2)), lit = hash(i + 7); P.line([[x, y], [x + (x - 640) * 0.04, y + 14 + 12 * lit]], [6, 0], lit > 0.72 ? "#6a5660" : "#1d1723", {}); }
  if (rim) for (let i = 0; i < 26; i++) { const u = hash(i + 61), x = 660 + 290 * u, y = 394 + 130 * u * u; tuft(x, y + 6, 18, -10 - 8 * hash(i), 6, rim); }
  // ring brooch on the sword-arm shoulder
  const bx = 454, by = 478;
  P.fill(ellipse(bx, by, 50, 50, 18), { col: BRONZE.base, shade: BRONZE.dark, shadeW: 24, rim: BRONZE.lit, rimW: 7, ink: INK, inkW: 3.4 });
  P.fill(ellipse(bx, by, 29, 29, 14), { col: "#2b222c", ink: INK, inkW: 2.6 });
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; P.line([[bx + 33 * Math.cos(a), by + 33 * Math.sin(a)], [bx + 41 * Math.cos(a + 0.25), by + 41 * Math.sin(a + 0.25)], [bx + 47 * Math.cos(a), by + 47 * Math.sin(a)]], [1.6, 3, 1.6], BRONZE.dark); }
  P.line([[bx - 58, by + 40], [bx, by - 2], [bx + 54, by - 46]], [3, 11, 2], INK); P.line([[bx - 54, by + 37], [bx, by - 3], [bx + 50, by - 43]], [1.6, 6, 1], BRONZE.lit);
}

// ---- hands, arms, knife -----------------------------------------------------------------------------------------------------------
// a long knife, point down from the grip at (0, 0); ang turns it, k sizes it
export function seax(P, o = {}) {
  const { x = 640, y = 700, ang = 0, k = 1, glint = 0, a1 = 1, col } = o, c = Math.cos(ang) * k, s = Math.sin(ang) * k;
  P.with((px, py) => [x + px * c - py * s, y + px * s + py * c, k], () => {
    const I = { a1, ink: INK, inkA: a1, inkW: 2.8 * Math.min(1, k + 0.3), wob: 0.4 };
    const blade = [[-21, 46, 1], [23, 46, 1], [25, 190], [19, 270], [-2, 338, 1], [-17, 250], [-21, 150]];
    P.fill(blade, { ...I, col: col ?? "#c9d3da", col2: col ?? "#7d8a9c", grad: [-4, 180, 8, 180], hard: 0.95, rim: "#fff6dd", rimW: 5, rimDir: [1, -0.2] });
    P.line([[9, 58], [10, 180], [6, 290]], [0, 3, 0], "#4a5366", { clip: blade, a1 });
    P.fill([[-30, 32, 1], [32, 32, 1], [28, 50, 1], [-26, 50, 1]], { ...I, col: BRONZE.base, shade: BRONZE.dark, shadeW: 10 });
    P.fill([[-14, -62], [15, -62], [18, 34, 1], [-17, 34, 1]], { ...I, col: "#d9c9a8", col2: "#93805f", grad: [-6, 0, 10, 0], hard: 0.8 });
    for (let i = 0; i < 5; i++) P.line([[-17, -44 + i * 16], [18, -38 + i * 16]], [3, 4, 3], LEATHER.dark, { a1 });
    P.fill([[-22, -84], [22, -84], [18, -60, 1], [-18, -60, 1]], { ...I, col: BRONZE.base, shade: BRONZE.dark, shadeW: 12, rim: BRONZE.lit });
    if (glint > 0) for (const [dx, dy] of [[1, 0], [0, 1]]) P.line([[14 - 90 * dx * glint, 120 - 90 * dy * glint], [14, 120], [14 + 90 * dx * glint, 120 + 90 * dy * glint]], [0, 9 * glint, 0], [2.4, 2.2, 1.7], { add: 0.8, wob: 0 });
  });
}

// the foreflippers, in their own space: wrist at (0, 0), tip toward -y, thumb side +x. One mitt, a scalloped edge, short nails: no pads
const nail = (P, x, y, a, k = 1) => P.line([[x - 8 * k * Math.sin(a), y + 8 * k * Math.cos(a)], [x, y], [x + 5 * k * Math.sin(a), y - 5 * k * Math.cos(a)]], [0, 6 * k, 0], "#3a303e", { wob: 0 });
function openHand(P, rim, curl) {
  const s = { ink: INK, inkW: 3, tex: 0.28, rim, rimW: 7 }, Y = ([x, y, c]) => [x, y < -70 ? -70 + (y + 70) * (1 - curl * 0.24) : y, c];
  const q = [[-20, 21], [-33, -2], [-50, -40], [-66, -92], [-67, -128], [-56, -144], [-46, -143, 1], [-38, -168], [-24, -172], [-15, -166, 1], [-5, -190], [10, -194], [19, -185, 1], [33, -204], [49, -204], [55, -192, 1], [68, -198], [80, -180], [80, -138], [70, -92], [52, -46], [32, 0], [22, 21], [2, 28]].map(Y);
  P.fill(q, { ...s, col: FUR.fur, col2: FUR.light, grad: [0, -10, 0, -170], hard: 0.45, jag: 16 });
  const C = { clip: q };
  P.fill([[-130, -210], [-48, -150], [-38, -90], [-22, -40], [-10, 30], [-130, 30]], { ...C, col: FUR.dark, a1: 0.85 });
  P.fill([[34, -186], [58, -180], [66, -130], [52, -76], [30, -40], [6, -40], [28, -92], [38, -140]], { ...C, col: FUR.pale, a1: 0.55, soft: 9 });
  // the bones show as soft ridges running to each scallop, never as separate fingers
  for (const c of [[[-44, -140], [-30, -100], [-16, -66]], [[-14, -163], [-6, -118], [0, -74]], [[20, -181], [20, -130], [16, -82]], [[54, -188], [44, -136], [32, -90]]]) P.line(c.map(Y), [4.2, 2.4, 0], FUR.dark, C);
  for (const [x, y, a] of [[-61, -137, -0.7], [-31, -170, -0.3], [4, -192, 0], [42, -204, 0.15], [74, -190, 0.6]]) nail(P, ...Y([x, y]).slice(0, 2), a);
}
// the same flipper folded round a grip
function fist(P, rim) {
  const s = { ink: INK, inkW: 3, tex: 0.28, rim, rimW: 5 };
  const q = [[-30, 8, 1], [-50, -22], [-60, -52], [-52, -68, 1], [-60, -86], [-46, -104, 1], [-34, -114], [2, -118], [36, -108], [56, -84], [58, -48], [46, -16], [30, 8, 1]];
  P.fill(q, { ...s, col: FUR.light, col2: FUR.fur, grad: [-30, -90, 30, -20], hard: 0.6, shade: FUR.dark, shadeW: 26 });
  for (const y of [-92, -66, -38]) { P.line([[-52, y], [-30, y + 5], [-6, y + 2]], [4.6, 2.6, 0], FUR.dark, { clip: q }); nail(P, -52, y - 4, -1.9, 0.8); }
  const tip = [-2, -84];
  P.fill(tube([[48, -30], [34, -68], tip], [40, 34, 22]), { ...s, col: FUR.fur, shade: FUR.dark, shadeW: 14 });
  nail(P, tip[0] - 2, tip[1] - 2, -1.4, 0.8);
}
// the palm put out at the viewer, foreshortened: a broad short mitt, four blunt tips, a thick thumb with its own edge, the folds of a palm
function palm(P, rim) {
  const s = { ink: INK, inkW: 3.4, tex: 0.28, rim, rimW: 7 };
  const q = [[-36, 24], [-50, -8], [-72, -48], [-78, -96], [-70, -130], [-52, -146], [-36, -142], [-28, -126, 1], [-18, -160], [2, -170], [16, -158], [20, -140, 1], [32, -164], [52, -162], [64, -148], [62, -128, 1], [72, -138], [86, -122], [88, -100], [78, -60], [56, -24], [40, 24], [0, 34]];
  P.fill(q, { ...s, col: FUR.light, col2: FUR.fur, grad: [-20, -40, 30, -170], hard: 0.55 });
  const C = { clip: q };
  P.fill([[-140, -200], [-56, -140], [-58, -70], [-34, -10], [-20, 60], [-140, 60]], { ...C, col: FUR.dark, a1: 0.8 });
  P.fill(ellipse(8, -74, 44, 38, 16), { ...C, col: FUR.pale, a1: 0.7, soft: 10 });
  for (const [a, b, c] of [[[-28, -126], [-30, -108], [-26, -90]], [[20, -140], [16, -120], [14, -100]], [[62, -128], [54, -112], [48, -98]]]) P.line([a, b, c], [5.5, 3.4, 0], INK, C);
  P.line([[-62, -84], [-18, -100], [30, -92], [66, -100]], [0, 4, 4, 0], FUR.dark, C);
  P.line([[-42, -40], [-8, -56], [28, -46]], [0, 3.6, 0], FUR.dark, C);
  P.fill(tube([[34, -2], [78, -30], [102, -70], [112, -96]], [48, 40, 30, 18]), { ...s, col: FUR.fur, col2: FUR.light, grad: [34, 0, 112, -96], shade: FUR.dark, shadeW: 16 });
  P.line([[42, -30], [26, -54], [30, -84]], [3, 4.4, 0], INK);
  for (const [x, y, a] of [[-56, -142, -0.5], [-4, -166, 0], [46, -162, 0.2], [80, -128, 0.7], [112, -96, 0.9]]) nail(P, x, y, a, 0.8);
}

function arm(P, o, side, [shoulder, elbow, wrist, kind, ang, k = 1], knife) {
  const { rim, curl = 0.12 } = o, s = { ink: INK, inkW: 3.2, tex: 0.38, rim, rimW: 8, rimDir: [0.9, -0.45] };
  const sleeve = tube([shoulder, [mix(shoulder[0], elbow[0], 0.5) + side * 12, mix(shoulder[1], elbow[1], 0.5)], elbow, [mix(elbow[0], wrist[0], 0.55), mix(elbow[1], wrist[1], 0.55)], wrist], [142, 122, 98 * mix(1, k, 0.3), 80 * mix(1, k, 0.6), 54 * k]);
  P.fill(sleeve, { ...s, col: WOOL.lit, col2: WOOL.base, grad: [shoulder[0], shoulder[1], wrist[0], wrist[1]], shade: WOOL.dark, shadeW: 34, rimW: 12 });
  P.line([[shoulder[0] - side * 56, shoulder[1] + 30], [elbow[0] - side * 36, elbow[1]], [wrist[0] - side * 16, wrist[1]]], [20, 56, 24], "#1c1220", { clip: sleeve, a1: 0.6 });
  P.line([[shoulder[0] + side * 26, shoulder[1] - 6], [mix(shoulder[0], elbow[0], 0.45) + side * 36, mix(shoulder[1], elbow[1], 0.45)], [elbow[0] + side * 22, elbow[1] - 8]], [0, 18, 0], WOOL.lit, { clip: sleeve });
  for (const [dx, dy] of [[-30, -16], [-20, 14], [6, 30]]) P.line([[elbow[0] - side * 8, elbow[1]], [elbow[0] + side * dx * 0.7, elbow[1] + dy * 0.6], [elbow[0] + side * dx * 1.6, elbow[1] + dy * 1.5]], [8, 4, 0], INK, { clip: sleeve });
  for (const [u, w] of [[0.82, 0.9], [1.05, 1], [0.95, 0.7]]) { const x = mix(shoulder[0], elbow[0], u), y = mix(shoulder[1], elbow[1], u); P.line([[x - 44 * w, y - 20 * w], [x, y + 6 * u - 4], [x + 40 * w, y - 14 * w]], [0, 5, 0], INK, { clip: sleeve }); }
  const at = (u) => [mix(elbow[0], wrist[0], u), mix(elbow[1], wrist[1], u)], bracer = tube([at(0.36), at(0.68), at(1.02)], [96, 80 * mix(1, k, 0.6), 66 * k]);
  P.fill(bracer, { ...s, col: LEATHER.base, shade: LEATHER.dark, shadeW: 24 });
  const dx = wrist[0] - elbow[0], dy = wrist[1] - elbow[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (const u of [0.48, 0.66, 0.86]) { const [x, y] = at(u); P.line([[x - nx * 46, y - ny * 46], [x + (dx / L) * 8, y + (dy / L) * 8], [x + nx * 46, y + ny * 46]], [4, 8, 4], LEATHER.dark, { clip: bracer }); P.line([[x - nx * 44 - 4, y - ny * 44 - 5], [x + (dx / L) * 4, y + (dy / L) * 4 - 6]], [0, 3, 0], LEATHER.lit, { clip: bracer }); }
  // an oath ring on the upper arm
  const ra = [mix(shoulder[0], elbow[0], 0.72), mix(shoulder[1], elbow[1], 0.72)], rl = Math.hypot(elbow[0] - shoulder[0], elbow[1] - shoulder[1]), ux = (elbow[0] - shoulder[0]) / rl, uy = (elbow[1] - shoulder[1]) / rl;
  for (const d of [-13, 13]) P.line([[ra[0] + ux * d - uy * 60, ra[1] + uy * d + ux * 60], [ra[0] + ux * (d + 12), ra[1] + uy * (d + 12)], [ra[0] + ux * d + uy * 60, ra[1] + uy * d - ux * 60]], [13, 19, 13], BRONZE.base, { clip: sleeve });
  P.line([[ra[0] - ux * 18 - uy * 40, ra[1] - uy * 18 + ux * 40], [ra[0] - ux * 7, ra[1] - uy * 7], [ra[0] - ux * 18 + uy * 40, ra[1] - uy * 18 - ux * 40]], [0, 5, 0], BRONZE.lit, { clip: sleeve });
  // the hand, turned about the wrist; the right one is the left one mirrored
  const c = Math.cos(ang) * 1.12 * k, sn = Math.sin(ang) * 1.12 * k, m = side < 0 ? 1 : -1;
  const hand = () => P.with((x, y) => [wrist[0] + m * x * c - y * sn, wrist[1] + m * x * sn + y * c, 1.1 * k], () => {
    if (kind === "fist") { if (knife) seax(P, { x: -6, y: -56, ang: -ang * m, k: 0.9 }); fist(P, rim); } else if (kind === "palm") palm(P, rim); else openHand(P, rim, kind === "rest" ? 0.9 : curl);
  });
  if (kind !== "palm" && !knife) hand();
  if (k <= 1.3) {
    const cuff = tube([at(0.74), at(0.86), at(0.98)], [70, 72, 68]);
    P.fill(cuff, { ...s, col: LEATHER.lit, shade: LEATHER.dark, shadeW: 18 });
    P.line([at(0.76), at(0.86), at(0.96)], [1, 1], BRONZE.dark, { clip: cuff });
    for (const u of [0.76, 0.95]) { const [x, y] = at(u); P.line([[x - nx * 40, y - ny * 40], [x + (dx / L) * 6, y + (dy / L) * 6], [x + nx * 40, y + ny * 40]], [6, 9, 6], BRONZE.base, { clip: cuff }); }
  } else {
    const cuff = tube([at(0.7), at(0.86), at(1.03)], [64 * k, 70 * k, 72 * k]);
    P.fill(cuff, { ...s, col: LEATHER.base, shade: LEATHER.dark, shadeW: 26 });
    for (const u of [0.76, 0.96]) { const [x, y] = at(u); P.line([[x - nx * 70, y - ny * 70], [x + (dx / L) * 10, y + (dy / L) * 10], [x + nx * 70, y + ny * 70]], [11, 15, 11], BRONZE.base, { clip: cuff }); P.line([[x - nx * 70 - 4, y - ny * 70 - 5], [x + (dx / L) * 6, y + (dy / L) * 6 - 5], [x + nx * 70 - 4, y + ny * 70 - 5]], [0, 4, 0], BRONZE.lit, { clip: cuff }); }
  }
  if (kind === "palm" || knife) hand();
}

// shoulder, elbow, wrist, hand, angle of the fingers (0 is up, clockwise)
const SHL = [452, 500], SHR = [828, 500];
// the other arm while the palm is out: elbow clear of the body, a fist at the chest
const FIST = [SHL, [306, 600], [446, 626], "fist", 1.25];
const POSES = {
  rest: [[SHL, [392, 700], [404, 868], "rest", Math.PI - 0.1], [SHR, [888, 700], [876, 868], "rest", Math.PI + 0.1]],
  knife: [[SHL, [336, 690], [446, 668], "fist", 0.42], [SHR, [888, 700], [876, 868], "rest", Math.PI + 0.1]],
  // the palm put out to the viewer: the gesture that stops an army
  still: [FIST, [SHR, [990, 594], [1122, 506], "palm", 0.24, 1.38]],
  // the hand drawn back to the shoulder before it goes out, and the drawing in between
  gather: [FIST, [SHR, [1022, 700], [920, 596], "palm", -0.55, 1.0]],
  swing: [FIST, [SHR, [1030, 610], [1070, 500], "palm", 0.5, 1.22]],
  open: [[SHL, [318, 690], [232, 836], "open", 3.55], [SHR, [962, 690], [1048, 836], "open", -3.55]],
};

// o: t, wind, yaw, pitch, roll, expr (calm | closed | power | shout), glow, rim, pose (rest | knife | let | open | still | gather | swing), locks
// the pup of the plates, drawn in the head's space: it is what the hero grows out of and folds back into
const NAVY = "#1e1a44";
function pupBody(P) {
  const I = { ink: NAVY, inkW: 6 };
  for (const m of [(p) => p, flip]) P.fill(m([[548, 392], [468, 446], [396, 548, 1], [462, 556], [548, 500]]), { ...I, col: "#8fabd8", col2: "#5e78ac", grad: [548, 410, 420, 550], hard: 0.6 });
  // one hind fan each side, round-edged, not toes
  for (const m of [(p) => p, flip]) P.fill(m([[636, 566], [600, 566], [560, 586], [542, 608], [552, 620], [570, 612, 1], [584, 624], [600, 614, 1], [616, 622], [640, 596]]), { ...I, col: "#8fabd8" });
  P.fill(ellipse(640, 444, 136, 152, 18), { ...I, col: "#f4efe4", col2: "#b7c8ea", grad: [660, 470, 560, 360], hard: 0.5, shade: "#aab8dc", shadeW: 40 });
}
function pupHead(P) {
  P.fill(ellipse(640, 240, 160, 148, 24), { col: "#f7f2e7", col2: "#c3d4f0", grad: [640, 250, 640, 130], hard: 0.35, shade: "#b4c2e4", shadeW: 36, ink: NAVY, inkW: 6 });
  for (const m of [(p) => p, flip]) P.fill(m(ellipse(527, 298, 32, 21, 12)), { col: "#f29aa8", a1: 0.85, soft: 3 });
}
// eyes, muzzle and whiskers: these stay while everything else grows out around them
function pupFace(P, shut) {
  for (const m of [(p) => p, flip]) {
    if (shut) P.line(m([[538, 234], [556, 248], [576, 252], [598, 246], [610, 234]]), [3, 11, 13, 10, 3], NAVY);
    else P.fill(m(ellipse(573, 236, 37, 41, 16)), { col: "#14101e", col2: "#2c3468", grad: [573, 240, 573, 278], ink: NAVY, inkW: 4 });
    P.fill(m(ellipse(614, 303, 31, 24, 14)), { col: "#ecd0a6", ink: NAVY, inkW: 4 });
    for (const [x, y] of [[603, 298], [615, 308], [600, 312]]) P.fill(m(ellipse(x, y, 3.4, 3.4, 6)), { col: "#6a4a30" });
    for (const [y, ex, ey] of [[296, 474, 286], [306, 468, 316], [315, 484, 344]]) P.line(m([[598, y], [538, (y + ey) / 2 - 8], [ex, ey]]), [3.6, 2.6, 0], NAVY);
  }
  if (!shut) for (const x of [573, 707]) { P.fill(ellipse(x - 11, 222, 12, 12, 10), { col: "#ffffff" }); P.fill(ellipse(x + 13, 253, 6, 6, 8), { col: "#ffffff" }); }
  P.fill(ellipse(640, 282, 19, 13, 12), { col: "#14101e" });
  P.line([[612, 322], [626, 332], [640, 318], [654, 332], [668, 322]], [0, 5, 4, 5, 0], NAVY);
}

// g 0..1: pup to hero. The legs draw out below, mane, beard and cloak grow from the pup, and its face turns last
function growing(P, o) {
  const g = o.grow, ky = mix(0.32, 1, smooth(0, 0.85, g)), light = P.light;
  const part = (k, cx, cy, fn) => { if (k > 0.04) P.with((x, y) => [cx + (x - cx) * k, cy + (y - cy) * k, k], fn); };
  const cloth_ = smooth(0.35, 0.85, g), mane = smooth(0.08, 0.66, g), beardK = smooth(0.25, 0.75, g), old = g > 0.76;
  P.light = o.light ?? [0.75, -0.66];
  const lie = o.lie ?? 0, down = (x, y) => [x + 70 * lie * smooth(300, 560, y), y > 340 ? 340 + (y - 340) * (1 - 0.45 * lie) : y], tip = (x, y) => { const a = -0.13 * lie, c = Math.cos(a), s = Math.sin(a); return [640 + (x - 640) * c - (y - 250) * s, 250 + (x - 640) * s + (y - 250) * c]; };
  P.with((x, y) => [x, y > 340 ? 340 + (y - 340) * ky : y], () => {
    part(smooth(0.18, 0.82, g), 640, 440, () => cloakBack(P, o));
    part(cloth_, 640, 440, () => legs(P, o));
  });
  part(mane, 640, 220, () => hairBack(P, o));
  if (g < 0.82) P.with(down, () => pupBody(P));
  P.with((x, y) => [x, y > 340 ? 340 + (y - 340) * ky : y], () => {
    part(cloth_, 640, 440, () => { body(P, o); arm(P, o, 1, POSES.rest[1]); arm(P, o, -1, POSES.rest[0]); mantle(P, o); });
  });
  if (old) head(P, o); else P.with(tip, () => pupHead(P));
  part(beardK, 640, 340, () => beard(P, o));
  if (!old) P.with(tip, () => pupFace(P, lie > 0.4));
  if (mane > 0.3) {
    part(mane, 640, 110, () => hairFront(P, o));
    P.with((x, y) => [x, 222 + (y - 222) * mane], () => braids(P, o));
  }
  P.light = light;
}

export function hallvard(P, o = {}) {
  if (o.grow != null && o.grow < 1) return growing(P, o);
  const e = { ...EXPR[o.expr ?? "calm"], ...o }, pose = o.pose ?? "rest", light = P.light;
  // "let" is the hand giving up the knife: hand [elbow, wrist, angle], blade { x, y, ang, fall }
  const [L, R] = pose === "let" ? [[SHL, o.hand[0], o.hand[1], "palm", o.hand[2], 0.8], POSES.rest[1]] : POSES[pose];
  P.light = o.light ?? [0.75, -0.66];
  // breathing, and a seat: the upper body sinks and the hips spread over the folded flippers
  const sit = o.sit ?? 0, air = 0.008 * Math.sin((o.t ?? 0) * 3.1);
  P.with((x, y) => {
    const Y = y < 1100 ? 1100 + (y - 1100) * (1 + air) : y;
    return sit ? [CX + (x - CX) * (1 + 0.2 * sit * smooth(700, 1100, y)), Y < 900 ? Y + 150 * sit : FOOT - (FOOT - Y) * (1 - 0.44 * sit)] : [x, Y];
  }, () => {
  cloakBack(P, o);
  legs(P, o);
  P.with(turn({ ...o, yaw: (o.yaw ?? 0) * 0.5 }), () => {
    hairBack(P, o);
    // long tapered locks torn loose to the right
    if (o.locks) [[[742, 120], [920, 70], [1110, 130], 96], [[790, 220], [950, 200], [1150, 300], 104], [[780, 330], [920, 360], [1060, 480], 88]].forEach(([a, b, c, w], i) => { const d = blow(o.t ?? 0, 1, i + 60); lock(P, a, [b[0] + d[0], b[1] + d[1]], [c[0] + d[0] * 2, c[1] + d[1] * 3], w, { z: -15, col: HAIR.mid, col2: HAIR.dark, ink: 3.4, rim: o.rim }); });
  });
  body(P, o);
  const struck = pose === "still" || pose === "gather" || pose === "swing";
  if (!struck) arm(P, o, 1, R);
  mantle(P, o);
  head(P, o);
  P.with(turn(o), () => { beard(P, { ...o, drop: e.drop }); hairFront(P, o); });
  if (!o.close) P.with(turn({ ...o, yaw: (o.yaw ?? 0) * 0.55 }), () => braids(P, o));
  arm(P, o, -1, L, pose === "knife");
  // the drawing between: a see-through sweep that runs out of nothing into the paw
  if (pose === "swing") {
    P.line([[850, 560], [870, 370], [990, 300], [1090, 420]], [0, 46, 100, 124], "#fff4dc", { a1: 0.56, wob: 1 });
    P.line([[880, 500], [930, 380], [1020, 350], [1090, 400]], [0, 10, 22, 28], "#ffffff", { a1: 0.7, wob: 1 });
  }
  if (struck) arm(P, o, 1, R);
  if (pose === "let") {
    const { x, y, ang, fall = 0 } = o.blade, px = x + 80 * Math.sin(ang), py = y - 80 * Math.cos(ang);
    // strokes torn off the pommel, pointed at both ends, longer the faster it drops
    if (fall > 0) for (const [dx, len, w, col] of [[-26, 250, 10, "#fff6dd"], [0, 340, 14, "#fff6dd"], [24, 200, 8, INK]]) P.line([[px + dx * 1.5, py - len * fall], [px + dx, py - len * fall * 0.45], [px + dx * 0.4, py]], [0, w * fall, 0], col, { a1: 0.85, wob: 1 });
    seax(P, { x, y, ang, k: 1, glint: Math.max(0, 1 - Math.abs(fall - 0.3) / 0.2) });
  }
  });
  P.light = light;
}

// the transform that stands the figure with its soles at (x, y), h sheet px tall from crown to sole
export const place = (x, y, h) => { const k = h / TALL; return (px, py) => [x + (px - CX) * k, y + (py - FOOT) * k, k]; };
// ink and rim thin with the size, so a small figure is not a black blot
function sized(P, k, draw) {
  const ik = Math.min(1, Math.max(0.42, k * 1.7)), fill = P.fill;
  P.fill = (pts, f = {}) => fill.call(P, pts, { ...f, inkW: (f.inkW ?? 0) * ik, rimW: (f.rimW ?? 4) * Math.max(0.3, k * 1.6), shadeW: (f.shadeW ?? 10) * k, jag: (f.jag ?? 0) * k, wob: (f.wob ?? 0.8) * Math.min(1, k * 1.5) });
  try { draw(); } finally { P.fill = fill; }
}
export function figure(P, x, y, h, o = {}) { sized(P, h / TALL, () => P.with(place(x, y, h), () => hallvard(P, o))); }
// the change: at g 0 the figure lies exactly over the pup of the plates, at g 1 it is figure() at (x, y, h)
export function rise(P, x, y, h, g, o = {}) {
  const u = smooth(0, 1, g), k = mix(0.292, h / TALL, u), top = y - (FOOT - 240) * (h / TALL), hx = mix(649, x, u), hy = mix(549, top, u);
  sized(P, k, () => P.with((px, py) => [hx + (px - CX) * k, hy + (py - 240) * k, k], () => hallvard(P, { ...o, grow: g })));
}
// flat shapes in head space (draw them inside P.with(place(...))), for light, shadow and reflections
export const SILHOUETTE = [
  [[455, 420], [830, 420], [1070, 610], [1370, 760, 1], [1270, 860], [1340, 990, 1], [1180, 970], [1190, 1130, 1], [1010, 1290, 1], [820, 1330, 1], [610, 1310, 1], [360, 1320, 1], [330, 760], [350, 520]].map(([x, y, c]) => [...short(x, y), c]),
  // the hind flippers
  [[420, 1000], [860, 1000], [828, 1132], [960, 1206], [974, 1228], [930, 1246, 1], [700, 1238, 1], [690, 1110], [590, 1110], [580, 1238, 1], [350, 1246, 1], [306, 1228], [320, 1206], [452, 1132]],
];
export { turn, mixc };

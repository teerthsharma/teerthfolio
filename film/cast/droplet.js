// Droplet, the seal reborn as water: opal jelly hair in mint and rose, round rose-gold eyes, a white explorer's coat, a crown of drops.
import { curve, mix } from "../painter.js";
import { both, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { ARM_UP, arms, body, collar, neck, BODY_SILHOUETTE } from "./droplet-body.js";
import { crown, INK, lens, ring } from "./droplet-drops.js";

export * from "./droplet-drops.js";
export { newHands, openHand, pointHand } from "./droplet-body.js";
export { stormSphere } from "./droplet-storm.js";
export { turn };

const FUR = { fur: "#f7efe9", dark: "#d5cbe2", light: "#fcf6f1", pale: "#fffaf5", ink: INK, nose: "#453a54" };
const MINT = "#74f0c2", ROSE = "#ff6ea8";
const EX = 576, EY = 201; // the left eye; the right one is mirrored
const BOTH = [(p) => p, flip];

// ---- hair ------------------------------------------------------------------------------------------------------------------------
// a lock of jelly: a spine, a width at each control point, a round end
function blob(spine, W) {
  const c = curve(spine, false, 13), n = c.length, L = [], R = [];
  const widthAt = (i) => { const u = (i / (n - 1)) * (W.length - 1), k = Math.min(W.length - 2, Math.floor(u)); return mix(W[k], W[k + 1], u - k) / 2; };
  let d = [0, 1], nx = 0, ny = 0;
  c.forEach(([x, y], i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = widthAt(i);
    d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; nx = -d[1]; ny = d[0];
    L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]);
  });
  const [ex, ey] = c[n - 1], r = widthAt(n - 1);
  const cap = [0.5, 1, 1.57, 2.14, 2.64].map((a) => [ex + (nx * Math.cos(a) + d[0] * Math.sin(a)) * r, ey + (ny * Math.cos(a) + d[1] * Math.sin(a)) * r]);
  return [...L, ...cap, ...R.reverse()];
}
export function jelly(P, spine, W, o = {}) {
  const { from = MINT, to = ROSE, z = 0, a = 0.5, rim, seed = 0, spec = true, inkW = 2.6 } = o;
  const q = blob(spine, W), c = curve(spine, false, 10), at = (u) => c[Math.round(u * (c.length - 1))], e = c[c.length - 1], s = c[0];
  P.fill(q, { z, col: from, col2: to, grad: [s[0], mix(s[1], e[1], 0.42), e[0], mix(s[1], e[1], 0.76)], hard: 0.88, jag: 10, a1: a, ink: INK, inkW, inkV: 0.6, shade: "#8556b8", shadeA: 0.42, shadeW: Math.max(...W) * 0.34, rim: "#f4fffb", rimW: 6, rimDir: [-0.75, -0.66] });
  // solid where it grows, clear at the ends
  const n = Math.ceil(spine.length / 2);
  P.fill(blob(spine.slice(0, n), W.slice(0, n)), { z, clip: q, col: from, a1: 0.55, soft: 22 });
  // light gathered inside the jelly, a band of it along the far side
  P.fill(blob(spine.map(([x, y]) => [x + 6, y + 7]), W.map((w) => w * 0.24)), { z, clip: q, col: "#f6fffc", a1: 0.8, soft: 4 });
  // the far edge bends the light back
  P.line(spine.slice(1).map(([x, y], i) => [x + (x < 640 ? 1 : -1) * W[i + 1] * 0.34, y]), [0, 8, 1], "#fffbe0", { z, clip: q });
  if (rim) P.line(spine.map(([x, y]) => [x + (x < 640 ? -1 : 1) * 9, y + 6]), [0, 5, 0], rim, { z, clip: q, a1: 0.55 });
  if (spec) {
    const w = Math.max(...W), side = e[0] < s[0] ? 1 : -1, pt = (u, k) => { const p = at(u); return [p[0] - w * k, p[1] - w * k * 0.4 * side]; };
    P.line([pt(0.2, 0.18), pt(0.36, 0.23), pt(0.52, 0.2)], [0, w * 0.13, 0], "#ffffff", { z, clip: q });
    P.line([pt(0.6, 0.18), pt(0.66, 0.17)], [w * 0.09, w * 0.07], "#ffffff", { z, clip: q });
  }
  for (let i = 0; i < 4; i++) {
    const h = hash(seed * 7 + i), p = at(0.25 + 0.68 * hash(seed + i * 13)), r = 1.6 + 3.8 * h * h, x = p[0] + (hash(seed + i * 3) - 0.5) * Math.max(...W) * 0.55, y = p[1] + (hash(seed + i * 5) - 0.5) * 16;
    if (i < 3) P.fill(ring(x, y, r, r, 8), { z, clip: q, col: "#ffffff", a1: 0.2, ink: "#ffffff", inkW: 1.3 });
    else P.fill([[x, y - 8, 1], [x + 2, y - 2], [x + 8, y, 1], [x + 2, y + 2], [x, y + 8, 1], [x - 2, y + 2], [x - 8, y, 1], [x - 2, y - 2]], { z, clip: q, col: "#ffffff" });
  }
}
// later points of a lock move more
const waves = (t, wind, seed) => (pts) => pts.map(([x, y], i) => { const k = (i / (pts.length - 1)) ** 2 * wind; return [x + k * (9 * Math.sin(t * 3.4 + seed + i) + 4 * Math.sin(t * 6.1 + seed * 2)), y + k * 6 * Math.cos(t * 2.8 + seed + i * 1.6)]; });
const side = (s, pts) => pts.map(([dx, y]) => [640 + s * dx, y]);

// the back mass falls in pointed tear tips; lift throws it up and out, wind rolls its ends
const HEM = [[0, 46], [74, 56], [136, 98], [170, 166], [182, 246], [204, 326], [236, 394], [262, 436], [268, 468], [252, 488], [230, 476], [216, 440, 1], [212, 484], [196, 512], [174, 512], [164, 486], [160, 448, 1], [144, 484], [124, 498], [106, 486], [100, 452], [76, 422, 1], [0, 380]];
const flowing = ({ t = 0, wind = 1, lift = 0 }) => (x, y) => {
  const k = Math.min(1.3, Math.max(0, y - 130) / 330), s = x < 640 ? -1 : 1;
  return [x + k * k * (wind * (10 * Math.sin(t * 3 - y * 0.02 + s) + 5 * Math.sin(t * 5.6 - y * 0.035)) + s * lift * 55), y - k * k * (lift * 80 + wind * 6 * Math.sin(t * 2.6 + x * 0.02))];
};
const right = HEM.map(([x, y, c]) => [640 + x, y, c]);
const left = HEM.slice(1, -1).map(([x, y, c]) => [640 - x * (y > 300 ? 1.04 : 1), y + (y > 420 ? -12 : 0), c]).reverse();
const MASS = [...right, ...left];
export function hairBack(P, o = {}) {
  P.with(flowing(o), () => {
    P.fill(MASS, { z: -18, col: "#5fe3b8", col2: "#ee5c9c", grad: [640, 200, 640, 400], hard: 0.85, jag: 26, a1: 0.5, ink: INK, inkW: 3.2, shade: "#6b3f9e", shadeA: 0.5, shadeW: 34, rim: "#f4fffb", rimW: 8, rimDir: [-0.8, -0.5] });
    P.fill(both([[640, 150], [560, 170], [520, 260], [530, 350], [640, 390]]), { z: -18, clip: MASS, col: "#4d2a72", a1: 0.4, soft: 24 });
    for (const s of [-1, 1]) {
      const L = (pts, W, seed) => jelly(P, side(s, pts), W, { z: -16, seed, spec: seed % 2 === 0, from: "#56ddb2", to: "#f2599a", a: 0.45, rim: o.rim, inkW: 2 });
      L([[70, 100], [150, 200], [168, 310], [204, 400], [244, 462]], [24, 62, 54, 36, 14], 4 + s);
      L([[76, 170], [112, 290], [112, 380], [132, 440], [124, 488]], [22, 54, 46, 30, 12], 12 + s);
    }
  });
}
export function hairFront(P, o = {}) {
  const { t = 0, wind = 1, lift = 0, rim } = o;
  const L = (pts, W, seed, extra) => jelly(P, waves(t, wind * 0.45, seed)(pts), W, { z: 8, seed, rim, ...extra });
  // the dome of the head
  const dome = [[486, 208], [482, 138], [514, 86], [570, 52], [646, 38], [722, 52], [774, 90], [802, 142], [802, 210], [768, 168], [742, 134], [690, 116], [640, 124], [590, 114], [540, 134], [514, 172]];
  P.fill(dome, { z: 6, col: "#b6fadd", col2: "#72dfc2", grad: [640, 56, 640, 160], hard: 0.4, jag: 24, a1: 0.82, ink: INK, inkW: 3, shade: "#8556b8", shadeA: 0.4, shadeW: 26, rim: "#ffffff", rimW: 8, rimDir: [-0.6, -0.8] });
  P.fill([[678, 56], [732, 72], [770, 116], [786, 180], [750, 126], [712, 94]], { z: 6, clip: dome, col: "#ff9ec4", a1: 0.85, soft: 7 });
  // locks before the ears, then the fringe swept from a parting right of centre
  for (const s of [-1, 1]) {
    L(side(s, [[112, 122], [160, 196], [166, 262], [170 + lift * 10, 318 - lift * 14], [192 + lift * 18, 362 - lift * 34]]), [26, 40, 30, 18, 5], 23 + s, { z: 9, spec: false, to: "#ff9ac4" });
    L(side(s, [[96, 108], [140, 186], [136, 270], [128, 340 - lift * 20], [150 + lift * 30, 420 - lift * 40]]), [24, 56, 44, 28, 12], 20 + s, { z: 10, to: s < 0 ? ROSE : "#ffa0c8" });
  }
  L([[676, 70], [602, 74], [544, 108], [514, 160], [500, 224]], [20, 66, 64, 34, 4], 31);
  L([[676, 72], [732, 84], [764, 128], [768, 172], [786, 214]], [20, 58, 50, 28, 4], 32, { from: "#9df5d0" });
  L([[674, 68], [618, 84], [576, 118], [556, 150], [550, 182]], [20, 64, 52, 30, 4], 33, { z: 12, from: "#b4fbdc" });
  L([[678, 72], [712, 98], [722, 130], [718, 156], [730, 180]], [18, 50, 40, 22, 3], 34, { z: 12, from: "#b4fbdc" });
  L([[672, 66], [632, 90], [614, 120], [614, 148], [628, 172]], [20, 54, 40, 22, 3], 35, { z: 16, from: "#c6ffe4", to: "#ff9dc2" });
  L([[672, 68], [674, 100], [664, 126], [650, 146], [650, 196]], [16, 36, 26, 14, 3], 37, { z: 17, from: "#d2ffe9", to: "#ffaacb", spec: false });
  // the ring of light on the crown, broken where the locks cross
  for (const [a, b] of [[[522, 134], [556, 108]], [[566, 103], [590, 93]], [[600, 90], [610, 88]], [[700, 86], [736, 104]], [[744, 112], [756, 126]]]) P.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4], b], [0, 9, 0], "#ffffff", { z: 18 });
  // one curl standing from the parting
  L([[670, 66], [662, 36], [686, 18], [712, 34], [704, 46]], [16, 12, 8, 6, 1], 36, { z: 6, spec: false, inkW: 2.2 });
  // drops let go from the tips
  P.with(flowing(o), () => {
    for (const [i, [x, y]] of [[886, 500], [394, 498], [846, 390], [434, 384], [766, 522], [514, 520]].entries()) lens(P, x + 4 * Math.sin(t * 2 + i), y + 9 * Math.sin(t * 2.6 + i * 1.7), 6.5 + 5 * hash(i + 5), { tint: i % 2 ? "rose" : "mint", tail: 0.6 });
  });
}

// ---- face ------------------------------------------------------------------------------------------------------------------------
function eye(P, m, o) {
  const { expr, open, look, glow, t, grin = 0 } = o, wide = expr === "calm" ? 1 : 1.07;
  // grinning, the upper lid comes down on a slant toward the nose
  const lidded = (x, y) => (y < 0 ? y * (1 - 0.4 * grin) + grin * Math.max(0, x + 30) * 0.17 : y);
  const cx = EX, cy = EY, k = (pts) => m(pts.map(([x, y, c]) => [cx + x * wide, cy + lidded(x, y * wide * Math.max(0.08, open)), c]));
  const mx = (x) => (m === flip ? 1280 - x : x);
  if (open < 0.14) { // shut in delight
    P.line(m([[cx - 32, cy + 9], [cx - 14, cy - 7], [cx + 4, cy - 11], [cx + 22, cy - 4], [cx + 31, cy + 8]]), [0, 7, 7.5, 6, 0], INK, { z: 16 });
    P.line(m([[cx - 29, cy + 5], [cx - 41, cy + 2]]), [4.5, 0], INK, { z: 16 });
    return;
  }
  const white = k([[-35, -5], [-25, -24], [-4, -32], [18, -28], [32, -12], [33, 8], [22, 25], [2, 32], [-18, 28], [-31, 14]]);
  P.fill(white, { z: 16, col: "#fffafc", ink: INK, inkW: 2.4, shade: "#c9aee0", shadeW: 16 * open, light: [0, 1] });
  const x = mx(cx + 0.5 * wide) + look[0], y = cy + 2 * open + look[1], sq = Math.max(0.08, open);
  const c = (rx, ry, dx = 0, dy = 0, n = 14) => ring(x + dx, y + dy * sq, rx, ry * sq, n);
  const C = { z: 16, clip: white, wob: 0 };
  P.fill(c(26.5 + 3 * grin, 30 + 2 * grin), { ...C, col: "#4a0e38", col2: "#ff9d8c", grad: [x, y - 17 * sq, x, y + 27 * sq], hard: 0.15, ink: "#3a0a2a", inkW: 3.2 });
  P.fill(c(20, 23, 0, 4), { ...C, col: "#c0305f", col2: "#ffcda6", grad: [x, y - 10 * sq, x, y + 24 * sq], a1: 0.75 });
  // the spokes of the iris
  for (let i = 0; i < 16; i++) { const a = 0.15 + (i / 15) * 2.85; P.line([[x + 12 * Math.cos(a), y + 2 + 13 * Math.sin(a) * sq], [x + 23 * Math.cos(a), y + 2 + 27 * Math.sin(a) * sq]], [0, 2.4], i % 2 ? "#ffe9a8" : "#ff8a6e", { ...C, z: 16, a1: 0.85 }); }
  const pr = (expr === "power" ? 10.5 : expr === "shout" ? 11 : 12.5) - 2.5 * Math.min(1, grin);
  if (expr === "power") for (const [i, r] of [17].entries()) { const w = 1 + 0.06 * Math.sin(t * 6 - i * 1.5); P.line([...ring(x, y + 1, r * w, r * 1.1 * w * sq, 20), [x + r * w, y + 1]], [2.2, 2.2], ["#fff6cf", "#ffd36b", "#ff9a7a"][i], { ...C, z: 16 }); }
  P.fill(c(pr, pr * 1.18, 0, 1), { ...C, col: "#26051e", ink: "#ffcf78", inkW: expr === "power" ? 1.8 : 0 });
  P.fill(c(30, 17, 0, -30), { ...C, col: "#2a0626", a1: 0.62, soft: 4 }); // the lid's shade
  P.fill(c(17, 8, 0, 21), { ...C, col: "#fff0b8", a1: 0.85, soft: 3.5 });
  P.fill(c(9.5, 11, -10, -12), { ...C, col: "#ffffff" });
  if (grin > 0.5) for (const [r, col] of [[14, "#fff6cf"], [21, "#ffd36b"]]) P.line([...ring(x, y + 1, r, r * 1.1 * sq, 20), [x + r, y + 1]], [2.6, 2.6], col, { ...C, z: 16 });
  P.fill(c(4.4, 4.4, 11, 11, 8), { ...C, col: "#ffffff" });
  P.fill(c(2, 2, 15, 2, 6), { ...C, col: "#ffffff" });
  // lids and lashes
  P.line(k([[-38, -3], [-28, -24], [-6, -35], [18, -31], [34, -14], [36, -4]]), [3, 9.5, 9.5, 7, 4, 0], INK, { z: 16 });
  for (const q of [[[-33, -16], [-41, -21], [-47, -30]], [[-25, -27], [-31, -35], [-32, -44]], [[-37, -6], [-46, -8], [-52, -13]]]) P.line(k(q), [5.5, 3.5, 0], INK, { z: 16 });
  P.line(k([[-24, 29], [-4, 36], [16, 32], [27, 22]]), [0, 3.4, 3, 0], INK, { z: 16 });
  P.line(k([[-30, -36], [-6, -45], [20, -41], [33, -29]]), [0, 2.2, 2.2, 0], INK, { z: 16, a1: 0.7 });
  if (glow > 1) P.fill(ring(x, y, 60, 48, 14), { z: 16, col: "#ff9a5a", a1: 0.5 * (glow - 1), add: 1, soft: 34, wob: 0 });
}

function mouth(P, expr, talk, far, grin = 0) {
  if (grin > 0.05) { // wide and sure of itself, one fang
    const w = 40 + 26 * grin, h = 12 + 34 * grin, up = 14 * grin;
    const q = [[640 - w, 297 - up * 0.7, 1], [640 - 0.55 * w, 300], [620, 301], [640, 295, 1], [660, 301], [640 + 0.55 * w, 299], [640 + w, 297 - up, 1], [640 + 0.74 * w, 298 + 0.55 * h], [640 + 0.38 * w, 298 + 0.93 * h], [640, 298 + h], [640 - 0.4 * w, 298 + 0.9 * h], [640 - 0.76 * w, 298 + 0.5 * h]];
    P.fill(q, { z: 28, col: "#4a0c30", col2: "#8c1c48", grad: [640, 298, 640, 298 + h], ink: INK, inkW: 4 });
    P.fill(ring(640, 298 + h, 0.46 * w, 0.42 * h, 14), { z: 28, clip: q, col: "#ff7596", ink: "#8c1c48", inkW: 2 });
    P.fill([[640 + 0.36 * w, 296, 1], [640 + 0.5 * w, 300 + 0.52 * h, 1], [640 + 0.66 * w, 294, 1]], { z: 28, col: "#ffffff", ink: INK, inkW: 2 });
    for (const [s, y] of [[-1, 297 - up * 0.7], [1, 297 - up]]) P.line([[640 + s * w, y], [640 + s * (w + 9), y - 4], [640 + s * (w + 13), y - 12]], [4, 3, 0], INK, { z: 28 });
  } else if (far && expr !== "calm") {
    const deep = expr === "shout" ? 1.35 : 1;
    const q = [[598, 292, 1], [620, 299], [640, 296], [660, 299], [682, 292, 1], [670, 314], [654, 326], [640, 329], [626, 326], [610, 314]].map(([x, y, c]) => [x, 296 + (y - 296) * deep, c]);
    P.fill(q, { z: 28, col: "#6a1440", ink: INK, inkW: 7 });
    P.fill(ring(640, 296 + 30 * deep, 24, 12, 12), { z: 28, clip: q, col: "#ff7596" });
    for (const s of [-1, 1]) P.fill([[640 + s * 28, 295, 1], [640 + s * 21, 312, 1], [640 + s * 13, 297, 1]], { z: 28, clip: q, col: "#ffffff" });
  } else if (expr === "shout") {
    const q = [[604, 294, 1], [622, 299], [640, 292, 1], [658, 299], [676, 294, 1], [670, 316], [658, 332], [640, 338], [622, 332], [610, 316]];
    P.fill(q, { z: 28, col: "#4a0c30", col2: "#8c1c48", grad: [640, 300, 640, 346], ink: INK, inkW: 3.4 });
    P.fill([[606, 346], [620, 322], [640, 328], [660, 322], [674, 346]], { z: 28, clip: q, col: "#ff7596", ink: "#8c1c48", inkW: 2 });
    for (const s of [-1, 1]) P.fill([[640 + s * 29, 293, 1], [640 + s * 23, 311, 1], [640 + s * 16, 296, 1]], { z: 28, clip: q, col: "#ffffff", ink: INK, inkW: 1.6 });
  } else if (expr === "power") {
    // the pup's own small mouth, one corner up and one fang showing: talk opens it
    const d = 26 * talk, q = [[611, 299, 1], [628, 301], [640, 294, 1], [653, 299], [675, 288, 1], [668, 303 + d * 0.5], [650, 309 + d], [628, 306 + d * 0.8]];
    P.fill(q, { z: 28, col: "#4a0c30", ink: INK, inkW: 3 });
    P.fill(ring(646, 312 + d * 0.95, 17, 4 + d * 0.3, 10), { z: 28, clip: q, col: "#ff7596" });
    P.fill([[666, 293, 1], [660, 309, 1], [654, 298, 1]], { z: 28, col: "#ffffff", ink: INK, inkW: 1.6 });
    P.line([[675, 288], [684, 284], [688, 276]], [3, 2.4, 0], INK, { z: 28 });
  } else {
    const d = 24 * talk;
    const q = [[614, 297, 1], [628, 298], [640, 292.5, 1], [652, 298], [666, 297, 1], [660, 302 + d * 0.62], [640, 307 + d], [620, 302 + d * 0.62]];
    P.fill(q, { z: 28, col: "#5a1238", ink: INK, inkW: 2.8 });
    P.fill(ring(640, 308 + d * 0.95, 18, 4 + d * 0.3, 10), { z: 28, clip: q, col: "#ff82a0" });
    P.fill([[654, 297, 1], [650, 307, 1], [645, 297, 1]], { z: 28, clip: q, col: "#ffffff" });
  }
}

export function face(P, o = {}) {
  const { t = 0, expr = "calm", glow = 1, rim = "#ffd98a", look = [0, 0] } = o;
  const open = o.open ?? 1, talk = o.talk ?? 0.75, grin = o.grin ?? 0;
  // the shared head brings paper grain and chin hatching, which read as a mask on this smooth cel face
  const base = P;
  P = Object.create(base);
  P.fill = (pts, f = {}) => (f.clip && pts.every((p) => p[1] >= 280) ? null : base.fill(pts, f.tex ? { ...f, tex: 0 } : f));
  P.line = (pts, w, col, f = {}) => { if (f.z !== -14 && f.z !== -6 && !(f.clip && pts[0][1] > 250 && Math.max(...[w].flat()) < 2)) base.line(pts, w, col, f); };
  sealHead(P, { t, pal: FUR, open: 0, low: 0, four: false, grin: 0, rim });
  // smooth the hunter's folds away: this face is round
  const mask = both([[640, 138], [588, 142], [548, 158], [526, 186], [515, 218], [520, 246], [540, 254], [562, 251], [586, 242], [604, 231], [620, 227], [640, 226]]);
  P.fill(mask, { z: 13, col: "#fbf5f0", col2: "#f1e8f2", grad: [640, 222, 640, 140], soft: 4, tex: 0.3 });
  for (const m of BOTH) {
    P.fill(m([[520, 190], [532, 224], [552, 250], [520, 260], [506, 224]]), { z: 13, col: "#fffaf5", a1: 0.9, soft: 7, tex: 0.3 });
    // soft cream round the eyes and the two brow tufts
    P.fill(ring(m([[EX, EY]])[0][0], EY + 6, 47, 41, 16), { z: 13, col: FUR.pale, a1: 0.8, soft: 9, tex: 0.3 });
    for (let i = 0; i < 5; i++) { const a = hash(i + 11), b = hash(i + 31), x = 532 + 94 * a, y = 146 + 12 * b; P.line(m([[x, y + 8], [x - 3, y + 2], [x - 8 - 3 * b, y - 2]]), [0, 1.3, 0], FUR.dark, { z: 14, a1: 0.8 }); }
    P.fill(m([[526, 236], [544, 230], [566, 236], [564, 249], [542, 253], [528, 247]]), { z: 16, col: "#ff6f9e", a1: expr === "shout" ? 0.35 : 0.6, soft: 8 });
    for (let i = 0; i < 4; i++) P.line(m([[537 + i * 8, 248], [545 + i * 8, 236]]), [0, 2.2, 0], "#d93f74", { z: 16, a1: expr === "power" ? 0 : 0.9 });
  }
  if (expr === "power") {
    // the dark that falls over the eyes when it stops playing
    P.fill(both([[640, 100], [520, 110], [506, 200], [524, 194], [544, 172], [576, 162], [608, 172], [640, 196]]), { z: 15, col: "#7a3c9c", a1: 0.3, soft: 16 });
  }
  P.fill([[500, 110], [500, 236], [522, 196], [540, 168], [552, 198], [566, 160], [588, 152], [604, 170], [622, 150], [642, 204], [654, 190], [662, 156], [692, 150], [712, 178], [728, 154], [752, 176], [764, 232], [782, 190], [780, 110]].map(([x, y]) => [x, y + 15, 1]), { z: 15, clip: SKULL, col: "#9a72bc", a1: 0.3, wob: 0 });
  for (const m of BOTH) {
    eye(P, m, { expr, open, look, glow, t, grin });
    const brow = { calm: [[546, 156], [566, 145], [590, 147]], power: [[546, 154], [574, 158], [608, 170]], shout: [[542, 144], [574, 157], [610, 176]] }[expr];
    P.line(m(brow.map(([x, y], i) => [x, y + grin * 4 * i])), [0, expr === "calm" ? 5 : 8, 1.5], INK, { z: 18 });
    if (expr === "shout") P.line(m([[624, 176], [618, 188], [622, 198]]), [0, 3, 0], INK, { z: 18 });
  }
  // the muzzle stays round on a pale face
  for (const m of BOTH) P.line(m([[603, 236], [582, 249], [571, 267], [575, 284], [592, 295], [614, 298]]), [0, 3, 3.6, 2.4, 0], "#8d77a8", { z: 27 });
  mouth(base, expr, talk, o.k < 0.5, grin);
}

// ---- assembled -------------------------------------------------------------------------------------------------------------------
// One figure is near 100k points, most of them the same clip outlines sent again and again, so identical curves are sent once. A
// small figure (k sheet px per unit below 1) also gets coarser curves, thinner ink, lines that never vanish, and no specks.
function thrift(P, k = 1) {
  const seen = new Map(), q = Object.create(P);
  q.put = (pts) => {
    const key = pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)} ${p[2] ?? 1}`).join();
    if (!seen.has(key)) seen.set(key, P.put(pts));
    return seen.get(key);
  };
  if (k >= 1) return q;
  const f = Math.max(0.36, k ** 0.7), step = (o) => Math.max(o.step ?? 4, 2.4 / k), speck = (pts) => k < 0.34 && Math.hypot(Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1]))) * k < 3.5;
  q.fill = (pts, o = {}) => speck(pts) || P.fill.call(q, pts, { ...o, ...Object.fromEntries(["inkW", "rimW", "shadeW", "soft"].filter((n) => o[n] !== undefined).map((n) => [n, o[n] * f])), step: step(o) });
  q.line = (pts, w, col, o = {}) => speck(pts) || P.line.call(q, pts, (Array.isArray(w) ? w : [0, w, 0]).map((v) => v * Math.min(1.8, f / k)), col, { ...o, step: step(o) });
  return q;
}
const crowned = (P, o) => { if (o.crown !== false) crown(P, { t: o.t, glow: Math.max(0.3, (o.glow ?? 1) - 0.4), spread: o.spread ?? 1, ...o.crown }); };
const widen = (T) => (x, y, z) => T(640 + (x - 640) * 1.12, y, z);
// head, hair and crown only, natural coords. o: t, expr "calm" | "power" | "shout", yaw, pitch, roll, open (0 shut .. 1), look [x, y],
// glow (1 = plain), rim (colour), wind, lift (0..1 the hair rises), talk (0..1 calm mouth), crown (false, or { drop, size }), spread (crown)
export function head(P, o = {}) {
  const Q = thrift(P), O = { rim: "#ffd98a", ...o }, T = widen(turn(O));
  Q.with(T, () => hairBack(Q, O));
  Q.with(T, () => { face(Q, O); hairFront(Q, O); });
  crowned(Q, O);
}
// the hips go one way and the shoulders the other when it raises its finger
const lean = (x, y) => [x + 24 * Math.sin(Math.min(1, Math.max(0, (1290 - y) / 900)) * Math.PI), y];
// the whole figure in natural coords: head at 640, 235, boots on y = 1290. A close camera on it is the bust.
// o: everything head takes, plus pose "rest" | "raise" | "look", flare (0..1 coat tails), legs (false to skip)
export function droplet(P, o = {}) {
  const raise = o.pose === "raise", O = { rim: "#ffd98a", ...o, roll: o.roll ?? (raise ? -0.08 : 0), yaw: o.yaw ?? (raise ? 0.2 : 0), flare: o.flare ?? (raise ? 0.6 : 0) }, T = widen(turn(O)), Q = thrift(P);
  Q.with(raise ? lean : (x, y) => [x, y], () => {
    Q.with(T, () => hairBack(Q, O));
    body(Q, O);
    neck(Q);
    Q.with(T, () => face(Q, O));
    neck(Q, true);
    if (O.pose !== "look") arms(Q, O);
    collar(Q, O);
    Q.with(T, () => hairFront(Q, O));
    if (O.pose === "look") arms(Q, O);
    crowned(Q, O);
  });
}
export const place = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 1290) * k, k];
// the figure standing with its boots at x, y, k sheet px per unit (0.5 fills the frame, 0.2 is a third of it)
export function full(P, o = {}) {
  const { x = 640, y = 690, k = 0.5 } = o, Q = thrift(P, k);
  Q.with(place(x, y, k), () => droplet(Q, o));
}
// flat closed shapes of the whole figure, natural coords: fill each through place(x, y, k)
const CURL = blob([[670, 66], [662, 36], [686, 18], [712, 34], [704, 46]], [20, 16, 12, 10, 4]);
export const SILHOUETTE = [MASS, CURL, ...BODY_SILHOUETTE];
// the same with the finger raised
export const RAISED_SILHOUETTE = [...SILHOUETTE, ARM_UP];

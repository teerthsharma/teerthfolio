// Droplet, the seal reborn as water: opal jelly hair in mint and rose, round rose-gold eyes, a white explorer's coat, a crown of drops.
import { curve, mix } from "../painter.js";
import { both, flip, hash, sealHead, turn } from "./seal-head.js";
import { arms, body, collar, BODY_SILHOUETTE } from "./droplet-body.js";
import { crown, INK, lens, ring } from "./droplet-drops.js";

export * from "./droplet-drops.js";
export { newHands, openHand, pointHand } from "./droplet-body.js";
export { stormSphere } from "./droplet-storm.js";
export { turn };

const FUR = { fur: "#9a94a1", dark: "#857e92", light: "#c4bcc8", pale: "#ebe2e6", ink: INK, nose: "#453a54" };
const MINT = "#8ff3c9", ROSE = "#ff8cb6";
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
function jelly(P, spine, W, o = {}) {
  const { from = MINT, to = ROSE, z = 0, a = 0.95, rim, seed = 0, spec = true, inkW = 2.6 } = o;
  const q = blob(spine, W), c = curve(spine, false, 10), at = (u) => c[Math.round(u * (c.length - 1))], e = c[c.length - 1], s = c[0];
  P.fill(q, { z, col: from, col2: to, grad: [s[0], mix(s[1], e[1], 0.34), e[0], mix(s[1], e[1], 0.84)], hard: 0.25, jag: 22, a1: a, ink: INK, inkW, inkV: 0.6, shade: "#8556b8", shadeA: 0.42, shadeW: Math.max(...W) * 0.34, rim: "#f4fffb", rimW: 6, rimDir: [-0.75, -0.66] });
  // light gathered inside the jelly, a band of it along the far side
  P.fill(blob(spine.map(([x, y]) => [x + 6, y + 7]), W.map((w) => w * 0.36)), { z, clip: q, col: "#fff3c2", a1: 0.5, soft: 4 });
  if (rim) P.line(spine.map(([x, y]) => [x + (x < 640 ? -1 : 1) * 9, y + 6]), [0, 9, 0], rim, { z, clip: q, a1: 0.85 });
  if (spec) {
    const w = Math.max(...W), side = e[0] < s[0] ? 1 : -1, pt = (u, k) => { const p = at(u); return [p[0] - w * k, p[1] - w * k * 0.4 * side]; };
    P.line([pt(0.2, 0.18), pt(0.36, 0.23), pt(0.52, 0.2)], [0, w * 0.13, 0], "#ffffff", { z, clip: q });
    P.line([pt(0.6, 0.18), pt(0.66, 0.17)], [w * 0.09, w * 0.07], "#ffffff", { z, clip: q });
  }
  for (let i = 0; i < 4; i++) {
    const h = hash(seed * 7 + i), p = at(0.25 + 0.68 * hash(seed + i * 13)), r = 1.6 + 3.8 * h * h, x = p[0] + (hash(seed + i * 3) - 0.5) * Math.max(...W) * 0.55, y = p[1] + (hash(seed + i * 5) - 0.5) * 16;
    if (i < 3) P.fill(ring(x, y, r, r, 8), { z, clip: q, col: "#ffffff", a1: 0.2, ink: "#ffffff", inkW: 1.3 });
    else P.fill([[x, y - 8, 1], [x + 2, y - 2], [x + 8, y, 1], [x + 2, y + 2], [x, y + 8, 1], [x - 2, y + 2], [x - 8, y, 1], [x - 2, y - 2]], { z, clip: q, col: "#fff0a8" });
  }
}
// later points of a lock move more
const waves = (t, wind, seed) => (pts) => pts.map(([x, y], i) => { const k = (i / (pts.length - 1)) ** 2 * wind; return [x + k * (9 * Math.sin(t * 3.4 + seed + i) + 4 * Math.sin(t * 6.1 + seed * 2)), y + k * 6 * Math.cos(t * 2.8 + seed + i * 1.6)]; });
const side = (s, pts) => pts.map(([dx, y]) => [640 + s * dx, y]);

// the back mass falls in pointed tear tips; lift throws it up and out, wind rolls its ends
const HEM = [[0, 56], [66, 66], [122, 100], [156, 160], [166, 240], [182, 306], [218, 336], [266, 312, 1], [250, 372], [214, 398], [204, 430], [244, 476, 1], [180, 466], [146, 424], [138, 470], [104, 512, 1], [86, 452], [62, 402], [0, 380]];
const flowing = ({ t = 0, wind = 1, lift = 0 }) => (x, y) => {
  const k = Math.min(1.3, Math.max(0, y - 130) / 330), s = x < 640 ? -1 : 1;
  return [x + k * k * (wind * (10 * Math.sin(t * 3 - y * 0.02 + s) + 5 * Math.sin(t * 5.6 - y * 0.035)) + s * lift * 110), y - k * k * (lift * 130 + wind * 6 * Math.sin(t * 2.6 + x * 0.02))];
};
const right = HEM.map(([x, y, c]) => [640 + x, y, c]);
const left = HEM.slice(1, -1).map(([x, y, c]) => [640 - x * (y > 300 ? 1.04 : 1), y + (y > 420 ? -12 : 0), c]).reverse();
const MASS = [...right, ...left];
export function hairBack(P, o = {}) {
  P.with(flowing(o), () => {
    P.fill(MASS, { z: -18, col: "#86efc9", col2: "#e5639c", grad: [640, 180, 640, 420], hard: 0.15, jag: 30, a1: 0.97, ink: INK, inkW: 3.2, shade: "#6b3f9e", shadeA: 0.5, shadeW: 34, rim: "#f4fffb", rimW: 8, rimDir: [-0.8, -0.5] });
    P.fill(both([[640, 150], [560, 170], [520, 260], [530, 350], [640, 390]]), { z: -18, clip: MASS, col: "#4d2a72", a1: 0.55, soft: 24 });
    for (const s of [-1, 1]) {
      const L = (pts, W, seed) => jelly(P, side(s, pts), W, { z: -16, seed, spec: seed % 2 === 0, from: "#70e6bf", to: "#ee6aa4", a: 0.93, rim: o.rim, inkW: 2 });
      L([[60, 90], [142, 180], [150, 300], [190, 356], [258, 318]], [20, 46, 36, 24, 1], 4 + s);
      L([[96, 160], [150, 270], [146, 370], [180, 430], [240, 470]], [18, 44, 38, 22, 1], 8 + s * 2);
      L([[64, 190], [106, 300], [100, 380], [112, 440], [104, 504]], [18, 42, 36, 22, 1], 12 + s);
    }
  });
}
export function hairFront(P, o = {}) {
  const { t = 0, wind = 1, lift = 0, rim } = o;
  const L = (pts, W, seed, extra) => jelly(P, waves(t, wind * 0.45, seed)(pts), W, { z: 8, seed, rim, ...extra });
  // the dome of the head
  const dome = [[494, 204], [494, 140], [524, 94], [576, 62], [646, 50], [716, 62], [762, 98], [788, 146], [792, 206], [768, 168], [742, 134], [690, 116], [640, 124], [590, 114], [540, 134], [514, 172]];
  P.fill(dome, { z: 6, col: "#b6fadd", col2: "#72dfc2", grad: [640, 56, 640, 160], hard: 0.4, jag: 24, ink: INK, inkW: 3, shade: "#8556b8", shadeA: 0.4, shadeW: 26, rim: "#ffffff", rimW: 8, rimDir: [-0.6, -0.8] });
  P.fill([[678, 56], [732, 72], [770, 116], [786, 180], [750, 126], [712, 94]], { z: 6, clip: dome, col: "#ff9ec4", a1: 0.85, soft: 7 });
  // locks before the ears, then the fringe swept from a parting right of centre
  for (const s of [-1, 1]) {
    L(side(s, [[112, 122], [160, 196], [170, 262], [196, 300 - lift * 30], [226 + lift * 30, 290 - lift * 60]]), [26, 36, 26, 14, 1], 23 + s, { z: 9, spec: false, to: "#ff9ac4" });
    L(side(s, [[96, 108], [140, 186], [136, 270], [128, 340 - lift * 20], [150 + lift * 30, 420 - lift * 40]]), [24, 50, 38, 22, 1], 20 + s, { z: 10, to: s < 0 ? ROSE : "#ffa0c8" });
  }
  L([[676, 70], [602, 74], [544, 108], [514, 160], [500, 224]], [20, 60, 56, 28, 1], 31);
  L([[676, 72], [732, 84], [764, 128], [768, 172], [786, 214]], [20, 52, 44, 22, 1], 32, { from: "#9df5d0" });
  L([[674, 68], [618, 84], [576, 118], [556, 150], [550, 182]], [20, 58, 46, 24, 1], 33, { z: 12, from: "#b4fbdc" });
  L([[678, 72], [712, 98], [722, 130], [718, 156], [730, 180]], [18, 46, 36, 18, 1], 34, { z: 12, from: "#b4fbdc" });
  L([[672, 66], [632, 90], [614, 120], [614, 148], [628, 172]], [20, 50, 36, 18, 1], 35, { z: 16, from: "#c6ffe4", to: "#ff9dc2" });
  L([[672, 68], [674, 100], [664, 126], [650, 146], [650, 196]], [16, 34, 24, 12, 1], 37, { z: 17, from: "#d2ffe9", to: "#ffaacb", spec: false });
  // the ring of light on the crown, broken where the locks cross
  for (const [a, b] of [[[522, 134], [556, 108]], [[566, 103], [590, 93]], [[600, 90], [610, 88]], [[700, 86], [736, 104]], [[744, 112], [756, 126]]]) P.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4], b], [0, 9, 0], "#ffffff", { z: 18 });
  // one curl standing from the parting
  L([[670, 66], [662, 36], [686, 18], [712, 34], [704, 46]], [16, 12, 8, 6, 1], 36, { z: 6, spec: false, inkW: 2.2 });
  // drops let go from the tips
  P.with(flowing(o), () => {
    for (const [i, [x, y]] of [[906, 322], [374, 322], [884, 500], [396, 484], [744, 548], [536, 540]].entries()) lens(P, x + 4 * Math.sin(t * 2 + i), y + 9 * Math.sin(t * 2.6 + i * 1.7), 6.5 + 5 * hash(i + 5), { tint: i % 2 ? "rose" : "mint", tail: 0.6 });
  });
}

// ---- face ------------------------------------------------------------------------------------------------------------------------
function eye(P, m, o) {
  const { expr, open, look, glow, t } = o, wide = expr === "calm" ? 1 : 1.07;
  const cx = EX, cy = EY, k = (pts) => m(pts.map(([x, y, c]) => [cx + x * wide, cy + y * wide * Math.max(0.08, open), c]));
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
  P.fill(c(26.5, 30), { ...C, col: "#4a0e38", col2: "#ffa85c", grad: [x, y - 17 * sq, x, y + 27 * sq], hard: 0.15, ink: "#3a0a2a", inkW: 3.2 });
  P.fill(c(20, 23, 0, 4), { ...C, col: "#c0305f", col2: "#ffd27d", grad: [x, y - 10 * sq, x, y + 24 * sq], a1: 0.75 });
  // the spokes of the iris
  for (let i = 0; i < 16; i++) { const a = 0.15 + (i / 15) * 2.85; P.line([[x + 12 * Math.cos(a), y + 2 + 13 * Math.sin(a) * sq], [x + 23 * Math.cos(a), y + 2 + 27 * Math.sin(a) * sq]], [0, 2.4], i % 2 ? "#ffe9a8" : "#ff8a6e", { ...C, z: 16, a1: 0.85 }); }
  const pr = expr === "power" ? 4.6 : expr === "shout" ? 7.5 : 12.5;
  if (expr === "power") for (const [i, r] of [10, 16.5, 22.5].entries()) { const w = 1 + 0.06 * Math.sin(t * 6 - i * 1.5); P.line([...ring(x, y + 1, r * w, r * 1.1 * w * sq, 20), [x + r * w, y + 1]], [2.2, 2.2], ["#fff6cf", "#ffd36b", "#ff9a7a"][i], { ...C, z: 16 }); }
  P.fill(c(pr, pr * 1.18, 0, 1), { ...C, col: "#26051e", ink: "#ffcf78", inkW: expr === "power" ? 1.8 : 0 });
  P.fill(c(30, 17, 0, -30), { ...C, col: "#2a0626", a1: 0.62, soft: 4 }); // the lid's shade
  P.fill(c(17, 8, 0, 21), { ...C, col: "#fff0b8", a1: 0.85, soft: 3.5 });
  P.fill(c(9.5, 11, -10, -12), { ...C, col: "#ffffff" });
  P.fill(c(4.4, 4.4, 11, 11, 8), { ...C, col: "#ffffff" });
  P.fill(c(2, 2, 15, 2, 6), { ...C, col: "#ffffff" });
  // lids and lashes
  P.line(k([[-38, -3], [-28, -24], [-6, -35], [18, -31], [34, -14], [36, -4]]), [3, 9.5, 9.5, 7, 4, 0], INK, { z: 16 });
  for (const q of [[[-33, -16], [-41, -21], [-47, -30]], [[-25, -27], [-31, -35], [-32, -44]], [[-37, -6], [-46, -8], [-52, -13]]]) P.line(k(q), [5.5, 3.5, 0], INK, { z: 16 });
  P.line(k([[-24, 29], [-4, 36], [16, 32], [27, 22]]), [0, 3.4, 3, 0], INK, { z: 16 });
  P.line(k([[-30, -36], [-6, -45], [20, -41], [33, -29]]), [0, 2.2, 2.2, 0], INK, { z: 16, a1: 0.7 });
  if (glow > 1) P.fill(ring(x, y, 60, 48, 14), { z: 16, col: "#ff9a5a", a1: 0.5 * (glow - 1), add: 1, soft: 34, wob: 0 });
}

function mouth(P, expr, talk) {
  if (expr === "shout") {
    const q = [[588, 293, 1], [614, 299], [640, 291, 1], [666, 299], [692, 293, 1], [687, 315], [672, 337], [640, 347], [608, 337], [593, 315]];
    P.fill(q, { z: 28, col: "#4a0c30", col2: "#8c1c48", grad: [640, 300, 640, 356], ink: INK, inkW: 3.6 });
    P.fill([[596, 354], [612, 328], [640, 334], [668, 328], [684, 354]], { z: 28, clip: q, col: "#ff7596", ink: "#8c1c48", inkW: 2 });
    P.line([[640, 336], [640, 347]], [2.4, 0], "#c43a64", { z: 28, clip: q });
    for (const s of [-1, 1]) {
      P.fill([[640 + s * 41, 292, 1], [640 + s * 33, 316, 1], [640 + s * 23, 296, 1]], { z: 28, clip: q, col: "#ffffff", ink: INK, inkW: 1.8 });
      P.fill([[640 + s * 30, 346, 1], [640 + s * 24, 329, 1], [640 + s * 16, 348, 1]], { z: 28, clip: q, col: "#ffffff", ink: INK, inkW: 1.6 });
    }
    P.line([[600, 342], [620, 352], [640, 355], [660, 352], [680, 342]], [0, 2.4, 3, 2.4, 0], INK, { z: 22 });
  } else if (expr === "power") {
    // a grin far too wide, thin as a blade
    const q = [[552, 274, 1], [582, 294], [612, 298], [640, 291], [668, 298], [698, 294], [728, 274, 1], [704, 305], [672, 320], [640, 324], [608, 320], [576, 305]];
    P.fill(q, { z: 28, col: "#fff5fa", col2: "#c9aee0", grad: [640, 300, 640, 326], ink: INK, inkW: 3.4 });
    const gum = [[560, 281], [590, 303], [620, 308], [640, 301], [660, 308], [690, 303], [720, 281], [692, 301], [660, 313], [640, 311], [620, 313], [588, 301]];
    P.line([[558, 281], [586, 303], [604, 301], [618, 314], [632, 303], [640, 312], [648, 303], [662, 314], [676, 301], [694, 303], [722, 281]].map((p) => [...p, 1]), [2, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2.4, 2], INK, { z: 28, clip: q });
    P.fill(gum, { z: 28, clip: q, col: "#c43a64", a1: 0.0 });
    for (const s of [-1, 1]) P.line([[640 + s * 90, 270], [640 + s * 96, 278], [640 + s * 92, 288]], [0, 3, 0], INK, { z: 22 });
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
  const open = o.open ?? 1, talk = o.talk ?? 0.75;
  sealHead(P, { t, pal: FUR, open: 0, low: 0, four: false, grin: 0, rim });
  // smooth the hunter's folds away: this face is round
  const mask = both([[640, 138], [588, 142], [548, 158], [526, 186], [515, 218], [520, 246], [540, 254], [562, 251], [586, 242], [604, 231], [620, 227], [640, 226]]);
  P.fill(mask, { z: 13, col: "#9e98a5", col2: "#8a8397", grad: [640, 222, 640, 140], soft: 4, tex: 0.3 });
  for (const m of BOTH) {
    P.fill(m([[520, 190], [532, 224], [552, 250], [520, 260], [506, 224]]), { z: 13, col: "#c0b8c4", a1: 0.9, soft: 7, tex: 0.3 });
    // soft cream round the eyes and the two brow tufts
    P.fill(ring(m([[EX, EY]])[0][0], EY + 6, 47, 41, 16), { z: 13, col: FUR.pale, a1: 0.8, soft: 9, tex: 0.3 });
    for (let i = 0; i < 16; i++) { const a = hash(i + 11), b = hash(i + 31), x = 532 + 94 * a, y = 146 + 12 * b; P.line(m([[x, y + 8], [x - 3, y + 2], [x - 8 - 3 * b, y - 2]]), [0, 1.3, 0], FUR.dark, { z: 14, a1: 0.8 }); }
    P.fill(m([[526, 236], [544, 230], [566, 236], [564, 249], [542, 253], [528, 247]]), { z: 16, col: "#ff6f9e", a1: expr === "shout" ? 0.35 : 0.6, soft: 8 });
    for (let i = 0; i < 4; i++) P.line(m([[537 + i * 8, 248], [545 + i * 8, 236]]), [0, 2.2, 0], "#d93f74", { z: 16, a1: expr === "power" ? 0 : 0.9 });
  }
  if (expr === "power") {
    // the dark that falls over the eyes when it stops playing
    P.fill(both([[640, 100], [520, 110], [506, 200], [524, 194], [544, 172], [576, 162], [608, 172], [640, 196]]), { z: 15, col: "#3c1654", a1: 0.55, soft: 9 });
  }
  for (const m of BOTH) {
    eye(P, m, { expr, open, look, glow, t });
    const brow = { calm: [[546, 156], [566, 145], [590, 147]], power: [[546, 154], [574, 158], [608, 170]], shout: [[542, 144], [574, 157], [610, 176]] }[expr];
    P.line(m(brow), [0, expr === "calm" ? 5 : 8, 1.5], INK, { z: 18 });
    if (expr === "shout") P.line(m([[624, 176], [618, 188], [622, 198]]), [0, 3, 0], INK, { z: 18 });
  }
  mouth(P, expr, talk);
}

// ---- assembled -------------------------------------------------------------------------------------------------------------------
// head, hair and crown only, natural coords. o: t, expr "calm" | "power" | "shout", yaw, pitch, roll, open (0 shut .. 1), look [x, y],
// glow (1 = plain), rim (colour), wind, lift (0..1 the hair rises), talk (0..1 calm mouth), crown (false to drop it)
export function head(P, o = {}) {
  const T = turn(o);
  P.with(T, () => hairBack(P, o));
  P.with(T, () => { face(P, o); hairFront(P, o); });
  if (o.crown !== false) crown(P, { t: o.t, glow: Math.max(0.3, (o.glow ?? 1) - 0.4), spread: o.spread ?? 1 });
}
// the whole figure in natural coords: head at 640, 235, boots on y = 1290. A close camera on it is the bust.
// o: everything head takes, plus pose "rest" | "raise" | "look", flare (0..1 coat tails), legs (false to skip)
export function droplet(P, o = {}) {
  const O = { rim: "#ffd98a", ...o }, T = turn(O);
  P.with(T, () => hairBack(P, O));
  body(P, O);
  P.with(T, () => face(P, O));
  collar(P, O);
  P.with(T, () => hairFront(P, O));
  arms(P, O);
  if (O.crown !== false) crown(P, { t: O.t, glow: Math.max(0.3, (O.glow ?? 1) - 0.4), spread: O.spread ?? 1 });
}
export const place = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 1290) * k, k];
// ink, rim and shade are in sheet px, so a small figure is told to draw them thinner; lines are kept from vanishing
const fine = (P, k) => {
  const f = Math.min(1.3, Math.max(0.36, k ** 0.7)), WIDE = ["inkW", "rimW", "shadeW", "soft"];
  const q = Object.create(P);
  q.fill = (pts, o = {}) => P.fill(pts, { ...o, ...Object.fromEntries(WIDE.filter((n) => o[n] !== undefined).map((n) => [n, o[n] * f])) });
  q.line = (pts, w, col, o = {}) => P.line(pts, (Array.isArray(w) ? w : [0, w, 0]).map((v) => v * Math.min(1.8, f / k)), col, o);
  return q;
};
// the figure standing with its boots at x, y, k sheet px per unit (0.5 fills the frame, 0.2 is a third of it)
export function full(P, o = {}) {
  const { x = 640, y = 690, k = 0.5 } = o;
  const Q = fine(P, k);
  P.with(place(x, y, k), () => droplet(Q, o));
}
const HAIR_SILHOUETTE = MASS;
// flat closed shapes of the whole figure, natural coords: fill each through place(x, y, k)
export const SILHOUETTE = [HAIR_SILHOUETTE, ...BODY_SILHOUETTE];

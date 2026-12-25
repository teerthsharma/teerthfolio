// BASALT, the rival of Still Flame: a walrus built like a hunched mountain, black stone plates with molten seams, one tusk whole and
// one snapped, ember eyes under a slab of a brow. All drawn on the 1280 x 720 sheet; he stands with his feet at (640, 700).
import { hash } from "./seal-head.js";
import { weighted } from "./still-flame.js";

export const INK = "#0a0610";
export const STONE = { dark: "#0f0c17", base: "#1e1a2a", lit: "#393252", hi: "#73689a" };
export const HIDE = { deep: "#160e1b", dark: "#271b2a", base: "#47333f", lit: "#6c4c52", hi: "#96706c" };
export const IVORY = { shade: "#7c6765", base: "#c7b699", hi: "#f1e6cc" };
const RIM = "#8f7cff";
export const KEY = [0.66, -0.75];

const corners = (q) => q.map(([x, y]) => [x, y, 1]);
const mirror = (q, cx = 0) => q.map(([x, y, c]) => [2 * cx - x, y, c]);
export const oval = (x, y, rx, ry, n = 16, a = 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.2832, u = rx * Math.cos(t), v = ry * Math.sin(t); return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });

// a drawing made at k times its size: ink, rim and soft edges go with it (line widths go with the transform itself)
export const sized = (P, k) => weighted(P, { ink: k, soft: k, wob: Math.min(1.6, k) });
export const at = (P, x, y, s, rot, draw, mir = 1) => {
  const c = Math.cos(rot), n = Math.sin(rot);
  P.with((px, py) => [x + (px * mir * c - py * n) * s, y + (px * mir * n + py * c) * s, s], () => draw(sized(P, s)));
};

// a chiselled block: each edge of the outline takes a flat tone by the way it faces, meeting on a ridge point toward the key
export function facet(P, pts, { tones = STONE, ink = 3.6, ridge = 0.17, seed = 1, hi = true, key = KEY, clip } = {}) {
  const q = corners(pts), n = pts.length;
  let area = 0, cx = 0, cy = 0;
  pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % n]; area += x * v - u * y; cx += x / n; cy += y / n; });
  const R = Math.sqrt(Math.abs(area) / 2), m = [cx + key[0] * R * ridge + 6 * (hash(seed) - 0.5), cy + key[1] * R * ridge, 1];
  const out = (i) => { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], s = area > 0 ? 1 : -1, x = (by - ay) * s, y = (ax - bx) * s, l = Math.hypot(x, y) || 1; return (x * key[0] + y * key[1]) / l; };
  P.fill(q, { col: tones.base, ink: INK, inkW: ink, inkV: 1.6, tex: 0.55, wob: 0.8, clip });
  const c = { clip: q, tex: 0.55, wob: 0.5 };
  pts.forEach((_, i) => { const d = out(i); if (d > 0.3 || d < -0.2) P.fill([q[i], q[(i + 1) % n], m], { ...c, col: d > 0.3 ? tones.lit : tones.dark }); });
  pts.forEach(([x, y], i) => {
    if (hash(seed * 7 + i) < 0.55) P.line([[m[0], m[1]], [(m[0] + x) / 2 + 5 * (hash(seed + i) - 0.5), (m[1] + y) / 2 + 5 * (hash(seed + i + 9) - 0.5)], [x, y]], [0, 1.8, 0], INK, { clip: q, a1: 0.8 });
    const [u, v] = pts[(i + 1) % n];
    if (hi && out(i) > 0.45) P.line([[x + (m[0] - x) * 0.07, y + (m[1] - y) * 0.07], [u + (m[0] - u) * 0.07, v + (m[1] - v) * 0.07]], [0, 3.2, 0], tones.hi, { clip: q, a1: 0.9 });
  });
}

// a molten seam: halo, orange body, white-hot core; heat 0 is cooled slag
export function seam(P, pts, w, heat = 1, o = {}) {
  if (heat <= 0.02) { P.line(pts, [0, w * 1.5, w, 0], "#2a0a0a", o); return; }
  P.line(pts, [0, w * 6, w * 5, 0], [1.3, 0.3, 0.03], { ...o, add: 1, soft: w * 2.6, a1: 0.3 * Math.min(1, heat), wob: 0.4 });
  P.line(pts, [w * 0.2, w * 2.2, w * 1.7, w * 0.2], "#13040a", { ...o, wob: 1.6, step: 3 });
  P.line(pts, [0, w * 1.35, w, 0], [1.05 * heat, 0.24 * heat, 0.02], { ...o, wob: 1.6, step: 3 });
  P.line(pts, [0, w * 0.55, w * 0.42, 0], [1.4 + 1.2 * heat, 0.95 * heat, 0.2 * heat], { ...o, wob: 1.6, step: 3 });
}
// a jagged path between two points, for seams and cracks
export const zig = (a, b, n = 5, amp = 10, seed = 3) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n, k = i && i < n ? amp * (hash(seed * 13 + i) - 0.5) * 2 : 0, x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
  return [a[0] + x * u - (y / l) * k, a[1] + y * u + (x / l) * k, 1];
});

// a thin cold rim down the side that faces the flame
const rimLine = (P, q, w, a = 1, col = RIM) => {
  P.line(q, [0, w, w, w * 0.6, 0], col, { a1: a });
  P.line(q, [0, w * 3.2, w * 3.4, w * 2.4, 0], col, { a1: 0.22 * a, soft: 9, add: 0.8 });
};

// ---- the head: origin between the eyes, about 250 wide; tusks hang to y 300 ---------------------------------------------------------
// a horn of ivory along a centre line with a width at each point
function horn(line, w) {
  const side = (s) => line.map(([x, y], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)], [bx, by] = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / l) * s * w[i] / 2, y + ((bx - ax) / l) * s * w[i] / 2];
  });
  return [...side(1), ...side(-1).reverse()];
}
function tusk(P, line, w, broken) {
  let q = horn(line, w);
  if (broken) {
    const n = line.length, [x, y] = line[n - 1], h = w[n - 1] / 2;
    // the break: splintered, a pale core in it
    q = [...q.slice(0, n - 1), [x + h, y - 2, 1], [x + h * 0.45, y + 16, 1], [x + h * 0.1, y - 1, 1], [x - h * 0.4, y + 25, 1], [x - h * 0.7, y + 4, 1], [x - h, y + 9, 1], ...q.slice(n + 1)];
  }
  P.fill(q, { col: IVORY.base, col2: "#a8937f", grad: [line[0][0], line[0][1] + 30, line[0][0], line[0][1] + 150], hard: 0.4, ink: INK, inkW: 4.2, inkV: 1.6, tex: 0.3, wob: 0.6 });
  const c = { clip: q };
  P.line(line.map(([x, y], i) => [x - w[i] * 0.38, y]), line.map((_, i) => w[i] * 0.5), IVORY.shade, c);
  P.line(line.map(([x, y], i) => [x + w[i] * 0.22, y]).slice(0, -1), [2, 7, 4, 1], IVORY.hi, c);
  // the gum's shadow at the root, growth rings, old cracks
  P.fill(oval(line[0][0], line[0][1] + 6, w[0] * 0.9, 24), { ...c, col: "#2a1620", a1: 0.85 });
  for (let i = 0; i < 4; i++) { const y = line[0][1] + 40 + i * 9, x = line[0][0] + (line[1][0] - line[0][0]) * (i * 0.16 + 0.55); P.line([[x - 16, y - 3], [x, y + 2], [x + 16, y - 2]], [0, 1.3, 0], IVORY.shade, { ...c, a1: 0.8 }); }
  const [a, b] = [line[1], line[Math.min(line.length - 1, 3)]];
  P.line([[a[0] + 5, a[1]], [a[0] - 2, (a[1] + b[1]) / 2 - 8, 1], [a[0] + 3, (a[1] + b[1]) / 2 + 12, 1], [b[0], b[1]]], [0, 1.8, 1.2, 0], "#4a3436", c);
  if (broken) {
    const n = line.length, [x, y] = line[n - 1], h = w[n - 1] / 2;
    P.fill([[x + h * 0.85, y, 1], [x + h * 0.4, y + 10, 1], [x, y - 4, 1], [x - h * 0.4, y + 17, 1], [x - h * 0.75, y + 2, 1], [x - h * 0.2, y - 9, 1], [x + h * 0.5, y - 8, 1]], { ...c, col: "#8a6a58" });
    P.line([[x + h * 0.3, y - 6], [x + 2, y - 44], [x - 5, y - 66]], [2.2, 1.4, 0], "#3a2426", c);
  }
}

const PAD = [[-3, 38], [-30, 24, 1], [-70, 30], [-98, 54, 1], [-106, 86], [-88, 112, 1], [-52, 124], [-18, 116], [-2, 92, 1]];
function muzzle(P) {
  for (const s of [-1, 1]) {
    const q = s < 0 ? PAD : mirror(PAD), lit = s > 0;
    P.fill(q.map(([x, y, c]) => [x - 4, y + 12, c]), { col: "#120a16", a1: 0.85 });
    P.fill(q, { col: lit ? HIDE.base : HIDE.dark, ink: INK, inkW: 4, inkV: 2, tex: 0.5, shade: HIDE.deep, shadeW: 30 });
    const c = { clip: q };
    P.fill([[s * 6, 40, 1], [s * 34, 30], [s * 68, 36], [s * 88, 56, 1], [s * 60, 48], [s * 30, 46]], { ...c, col: lit ? HIDE.hi : HIDE.lit, a1: 0.9 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - (r & 1); i++) P.fill(oval(s * (24 + i * 15 + 7 * (r & 1)), 52 + r * 13 + i * i * 0.9, 2, 1.6, 8), { ...c, col: "#120a12", wob: 0 });
  }
}
// an old warlord's bristle moustache turned to rock: two fans of stiff stone spikes from under the nose, out past the jaw
const BRISTLE = { dark: "#1c1726", base: "#4b4160", lit: "#7b6e94", hi: "#c4b8da" };
function moustache(P, t = 0) {
  for (const s of [-1, 1]) {
    const sway = 1.6 * Math.sin(t * 3.2 + s);
    // [tip x, tip y, half width], the lower ones first so that each lies on the one under
    [[30, 196, 11], [52, 214, 14], [84, 222, 16], [116, 196, 17], [142, 160, 17], [158, 114, 14], [150, 76, 11]].forEach(([tx, ty, w], i) => {
      const rx = 8 + i * 9, ry = 52 + i * 2.4, dx = tx - rx, dy = ty - ry, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
      const at = (u, v) => [s * (rx + dx * u + nx * v * w), ry + dy * u + ny * v * w + (u > 0.6 ? sway : 0), 1];
      const q = [at(0, -0.7), at(0.55, -1.1), at(1, 0), at(0.42, 0.9), at(0, 0.8)];
      facet(P, s > 0 ? q : [...q].reverse(), { tones: BRISTLE, seed: 120 + i * 3 + s, ink: 4, ridge: 0.06 });
    });
  }
}
// eye: 0..2 how hot the embers are; wide: 0 a hard slit .. 1 round with shock; pupil: 1 .. 0 a pinpoint
function eyes(P0, { eye = 1, wide = 0, shut = 0 }) {
  for (const s of [-1, 1]) {
    // drawn small and sunk: a beast's eye, not a pet's
    const P = P0, m = (q) => (s < 0 ? q : mirror(q));
    P0.with((x, y) => [s * 50 + (x - s * 50) * 0.74, 2 + (y + 3) * 0.44, 0.8], () => {
    const lid = 1 - shut, open = m([[-78, -14 - 5 * wide, 1], [-58, -15 - 9 * wide * lid], [-40, -9 - 8 * wide], [-25, 3, 1], [-42, -4 + (10 + 9 * wide) * lid], [-62, -6 + (9 + 7 * wide) * lid]]);
    P.fill(oval(s * 50, -3, 38, 21 + 8 * wide, 14, -s * 0.22), { col: "#0b0610" });
    if (shut < 0.95) {
      P.fill(oval(s * 50, -3, 46, 26, 14, -s * 0.2), { col: [1.4, 0.34, 0.03], add: 1, soft: 24, a1: 0.34 * eye, wob: 0 });
      P.fill(open, { col: [1.25 * eye, 0.3 * eye, 0.02], col2: "#5a0c04", grad: [s * 50, 2, s * 50, -16], hard: 0.6, ink: INK, inkW: 2, wob: 0.2 });
      const r = 3.2 + 3.6 * (1 - wide);
      P.fill(oval(s * 50, -4, r * 1.7, 7.4 - 2 * wide, 10), { clip: open, col: [2.6 * eye, 1.5 * eye, 0.24], soft: 1.4 });
      P.fill(oval(s * 50, -4, wide > 0.5 ? 2.2 : 1.8, wide > 0.5 ? 2.2 : 7.5, 8), { clip: open, col: "#1a0402", wob: 0 });
      P.fill(oval(s * 50 + 7, -8, 2, 1.6, 8), { clip: open, col: [2.4, 2.2, 1.8], wob: 0 });
    }
    P.line(m([[-84, -16 - 5 * wide], [-58, -16 - 9 * wide * lid], [-40, -10 - 8 * wide], [-22, 4]]), [1, 7, 8, 2], INK);
    });
    // the creases under
    P.line(m([[-76, 6 + 4 * wide], [-52, 16 + 6 * wide], [-30, 14 + 3 * wide]]), [0, 3.2, 0], INK);
    P.line(m([[-70, 16 + 4 * wide], [-48, 25 + 6 * wide], [-34, 24 + 3 * wide]]), [0, 2, 0], INK, { a1: 0.7 });
  }
}

export function head(P, o = {}) {
  const { eye = 1, wide = 0, brow = 0, heat = 1, gape = 0, t = 0, shut = 0, snapped = true, neck = true } = o;
  if (neck) {
    // the wall of neck: folds of hide it sits in
    const q = [[-132, -46], [-168, 10], [-182, 62], [-160, 118], [-112, 164], [-50, 188], [50, 188], [112, 164], [160, 118], [182, 62], [168, 10], [132, -46]];
    P.fill(q, { col: HIDE.dark, col2: HIDE.base, grad: [-60, 150, 90, -30], hard: 0.7, jag: 16, ink: INK, inkW: 5, inkV: 1.6, tex: 0.4 });
    const c = { clip: q };
    P.fill([[-182, -40, 1], [-104, 0], [-130, 80], [-96, 150], [-40, 190, 1], [-200, 190, 1]], { ...c, col: HIDE.deep, a1: 0.85 });
    for (const s of [-1, 1]) {
      for (const [a, b, d, w] of [[[118, -20], [158, 30], [164, 92], 5], [[104, 30], [132, 82], [116, 138], 4], [[150, 96], [136, 134], [92, 170], 3.4], [[86, 116], [92, 146], [56, 172], 3]]) {
        P.line([[s * a[0], a[1]], [s * b[0], b[1]], [s * d[0], d[1]]], [0, w, 0], INK, c);
        P.line([[s * a[0] + 8, a[1] + 2], [s * b[0] + 9, b[1]], [s * d[0] + 6, d[1] - 4]], [0, w * 0.55, 0], HIDE.lit, { ...c, a1: 0.8 });
      }
    }
    rimLine(P, [[138, -34], [170, 14], [180, 64], [158, 116], [112, 160]], 3.6, 0.9);
  }
  // skull
  const skull = [[-124, -2, 1], [-118, -74, 1], [-78, -112, 1], [-30, -126, 1], [32, -124, 1], [82, -108, 1], [120, -70, 1], [124, -4, 1], [96, 48, 1], [62, 60], [-62, 60], [-96, 48, 1]];
  P.fill(skull, { col: HIDE.base, ink: INK, inkW: 4.4, inkV: 1.6, tex: 0.4 });
  const c = { clip: skull };
  P.fill([[-120, -130], [-42, -130], [-70, -76], [-96, -30], [-84, 20], [-108, 66], [-124, 66]], { ...c, col: HIDE.dark });
  P.fill([[58, -108], [96, -74], [104, -34], [94, -30], [86, -62], [48, -92]], { ...c, col: HIDE.hi });
  // the one hard shadow: the side away from the key, down through the jowl, with a darker core
  P.fill([[-190, -130, 1], [-52, -110], [-30, -40, 1], [-46, 4], [-26, 40, 1], [-58, 70], [-78, 130], [-46, 188, 1], [-200, 190, 1]], { col: "#0d0713", a1: 0.62, clip: [[-116, -8], [-110, -66], [-80, -104], [-34, -122], [110, -66], [116, -8], [98, 42], [182, 62], [160, 118], [112, 164], [50, 188], [-50, 188], [-112, 164], [-160, 118], [-182, 62], [-168, 10], [-132, -46]] });
  P.line([[-108, 150], [-50, 180], [0, 186], [50, 180], [108, 152]], [0, 4, 4, 4, 0], "#b4461c", { a1: 0.75 });
  // temple folds
  for (const s of [-1, 1]) for (const [y, w] of [[-52, 3], [-36, 2.4]]) P.line([[s * 108, y - 12], [s * 92, y], [s * 84, y + 16]], [0, w, 0], INK, c);
  // the crest of stone over the crown and the two temple plates
  facet(P, [[-42, -152], [-10, -186], [8, -162], [38, -176], [52, -114], [24, -66], [0, -46], [-24, -66], [-54, -112]], { seed: 4, ink: 4 });
  facet(P, [[-122, -44], [-128, -96], [-96, -136], [-52, -138], [-58, -104], [-94, -76], [-108, -34]], { seed: 5 });
  facet(P, [[122, -44], [134, -92], [100, -140], [56, -138], [58, -104], [94, -76], [108, -34]], { seed: 6 });
  seam(P, zig([-6, -150], [0, -58], 5, 7, 21), 2.6, heat * 0.85);
  seam(P, zig([6, -116], [34, -150], 3, 5, 22), 1.8, heat * 0.7);
  // the hollow the brow throws over the eyes
  P.fill([[-112, -46], [-60, -40], [0, -22], [60, -40], [112, -46], [96, 14], [54, 24], [16, 10], [0, -2], [-16, 10], [-54, 24], [-96, 14]], { col: "#120a18", a1: 0.94 });
  eyes(P, { eye, wide, brow, shut });
  // the brow: two slabs driven down toward the nose
  const lift = -14 * wide + brow;
  const slab = [[-126, -36], [-106, -70], [-62, -76], [-6, -34 + lift * 0.4], [-9, -9 + lift], [-36, -15 + lift], [-64, -26 + lift], [-100, -20 + lift * 0.6]];
  // the one heavy plate of the brow, lowered over them, and the black core it casts
  P.fill([[-104, -14 + lift], [-50, -20 + lift], [0, -2 + lift], [50, -20 + lift], [104, -14 + lift], [70, 4], [20, 0], [0, 14], [-20, 0], [-70, 4]], { col: "#05020a", a1: 0.85 });
  facet(P, slab.map(([x, y]) => [x * 1.06, y + 6]), { seed: 8, ink: 4.8, ridge: 0.1 });
  facet(P, mirror(slab).map(([x, y]) => [x * 1.06, y + 3]), { seed: 9, ink: 4.8, ridge: 0.1 });
  P.line([[-114, -18 + lift * 0.6], [-64, -23 + lift], [-12, -5 + lift]], [0, 6, 1], INK);
  P.line([[12, -8 + lift], [64, -26 + lift], [114, -21 + lift * 0.6]], [1, 6, 0], INK);
  // nose ridge creases
  for (const [y, w] of [[-20, 3.4], [-7, 2.6]]) P.line([[-15, y - 3], [0, y + 3], [15, y - 3]], [0, w, 0], INK);
  // lower jaw, and the dark of the mouth behind the tusks
  // split down the middle: two blocks of rock with the fire under them showing through the cleft
  P.fill([[-13, 104], [13, 104], [3, 176 + gape], [-3, 176 + gape]], { col: [0.62, 0.13, 0.02], wob: 0 });
  for (const m of [-1, 1]) facet(P, [[m * 3, 90], [m * 66, 94], [m * 76, 130 + gape], [m * 48, 176 + gape], [m * 18, 186 + gape], [m * 6, 150 + gape], [m * 13, 126 + gape]], { tones: { dark: "#150e1a", base: "#2e2233", lit: "#57404e", hi: "#8a6a70" }, seed: 140 + m, ink: 4.6 });
  P.fill([[-44, 104], [0, 96], [44, 104], [34, 122 + gape], [0, 134 + gape], [-34, 122 + gape]], { col: "#14040a", ink: INK, inkW: 2.6 });
  if (gape > 12) { P.fill(oval(0, 118 + gape * 0.7, 26, 8 + gape * 0.14, 12), { col: "#5a161a" }); P.line([[-32, 118 + gape], [0, 128 + gape], [32, 118 + gape]], [0, 4, 0], "#7a3a34"); }
  P.line([[-20, 150 + gape], [0, 156 + gape], [20, 150 + gape]], [0, 2.6, 0], INK);
  muzzle(P);
  // the fire's light from under, the cold light down the other side: the head stands off the sky
  P.fill([[-130, 6], [130, 6], [130, 90], [-130, 90]], { col: [1.3, 0.4, 0.03], add: 1, soft: 34, a1: 0.3 * heat, clip: skull, wob: 0 });
  rimLine(P, [[-28, -123], [-76, -109], [-114, -72], [-120, -4], [-94, 44]], 4, 0.85);
  const nose = [[-38, 14, 1], [-20, 0], [0, -3], [20, 0], [38, 14, 1], [24, 32], [9, 40], [0, 32], [-9, 40], [-24, 32]];
  tusk(P, [[-34, 92], [-50, 150], [-57, 214], [-50, 272], [-35, 318], [-16, 348]], [42, 39, 32, 23, 12, 1], false, 1);
  if (snapped) tusk(P, [[34, 92], [50, 148], [57, 196]], [42, 39, 35], true, 2);
  else tusk(P, [[34, 92], [50, 150], [57, 214], [50, 272], [35, 318], [16, 348]], [42, 39, 32, 23, 12, 1], false, 2);
  moustache(P, t);
  // coarse whiskers in clumps, the muzzle split down its middle, an old scar across the near pad
  for (const sd of [-1, 1]) for (const [x, y, ex, ey] of [[30, 56, 96, 150], [46, 66, 128, 196], [62, 58, 150, 118], [20, 70, 44, 176]]) P.line([[sd * x, y], [sd * (x + ex) * 0.55, y + (ey - y) * 0.3], [sd * ex, ey]], [13, 8, 0], sd > 0 ? "#b7a18a" : "#6f5a5c", { wob: 0.4 });
  P.line([[0, 40], [-3, 62], [3, 80], [-1, 100]], [3, 9, 7, 2], "#0a040c");
  P.line([[-84, 44], [-50, 70], [-36, 98], [-20, 112]], [0, 9, 7, 0], "#21101a");
  P.line([[-82, 42], [-48, 68], [-34, 96]], [0, 3.4, 0], "#c49088");
  P.fill(nose, { col: "#1d111c", ink: INK, inkW: 3.8, tex: 0.3 });
  P.fill([[-24, 8], [-2, 1], [26, 9], [14, 14], [-12, 12]], { col: "#56394a", clip: nose });
  for (const s of [-1, 1]) P.fill([[s * 9, 17], [s * 22, 18, 1], [s * 24, 27], [s * 14, 30, 1], [s * 14, 23]], { col: "#040208", wob: 0.2 });
  P.line([[-30, 34], [-10, 38], [0, 33], [10, 38], [30, 34]], [0, 3.4, 2.4, 3.4, 0], INK);
  // an old cut through the brow and the pad on the side of the broken tusk
  for (const q of [[[64, -92], [76, -52], [70, -30]], [[72, 8], [86, 46], [80, 90]]]) { P.line(q, [0, 7, 0], "#21101a"); P.line(q.map(([x, y]) => [x + 2.5, y - 1]), [0, 2.8, 0], "#b08078"); }
}

// ---- arms and fists ---------------------------------------------------------------------------------------------------------------
// the fist, origin at the wrist, pointing down +y; thumb on -x
export function fist(P, { heat = 1, seed = 30, rim = 1 } = {}) {
  const palm = [[-64, -12], [-20, -26], [42, -22], [76, 0], [86, 44], [74, 70], [-62, 70], [-80, 30]];
  facet(P, palm, { seed, ink: 4.4, tones: STONE });
  // four fingers folded under, a knuckle stone on each
  for (let i = 3; i >= 0; i--) {
    const x = -66 + i * 39, d = [4, 16, 12, -2][i];
    const finger = [[x, 62 + d], [x + 34, 60 + d], [x + 41, 100 + d], [x + 32, 128 + d], [x + 8, 130 + d], [x - 1, 102 + d]];
    P.fill(finger, { col: HIDE.dark, col2: HIDE.base, grad: [x, 130, x + 38, 70], hard: 0.8, ink: INK, inkW: 3.8, inkV: 1.8, tex: 0.3 });
    P.line([[x + 6, 107 + d], [x + 20, 112 + d], [x + 36, 106 + d]], [0, 3.2, 0], INK, { clip: finger });
    facet(P, [[x - 3, 50 + d], [x + 18, 40 + d], [x + 40, 52 + d], [x + 38, 82 + d], [x + 18, 92 + d], [x, 80 + d]], { seed: seed + i + 2, ink: 3.6 });
  }
  seam(P, zig([-70, 36], [76, 34], 7, 8, seed + 1), 2.8, heat);
  for (let i = 1; i < 4; i++) seam(P, zig([-66 + i * 39 - 1, 44 + 8 * (i % 2)], [-66 + i * 39 + 3, 98], 3, 4, seed + i), 1.8, heat * 0.8);
  // the thumb across
  const thumb = [[-70, 8], [-94, 40], [-90, 76], [-62, 100], [-30, 104], [-24, 88], [-48, 76], [-52, 40]];
  P.fill(thumb, { col: HIDE.base, ink: INK, inkW: 4, inkV: 1.6, tex: 0.3, shade: HIDE.dark, shadeW: 20 });
  facet(P, [[-90, 36], [-68, 16], [-52, 40], [-54, 70], [-84, 72]], { seed: seed + 9, ink: 3.4 });
  if (rim) rimLine(P, [[50, -20], [78, 2], [86, 44], [76, 68]], 3.4, rim);
}

// one arm from shoulder through elbow to wrist: hide, three plates, the elbow spur, seams in the joints. side: -1 left, 1 right
export function arm(P, S, E, W, { side = 1, heat = 1, k = 1, seed = 1 } = {}) {
  const frame = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; let vx = -uy, vy = ux; if (vx * side < 0 || (Math.abs(vx) < 0.05 && vy > 0)) { vx = -vx; vy = -vy; } return (u, v) => [a[0] + dx * u + vx * v * k, a[1] + dy * u + vy * v * k]; };
  const U = frame(S, E), F = frame(E, W);
  const up = [U(-0.05, 62), U(0.35, 76), U(0.75, 56), U(1.05, 58), U(1.05, -54), U(0.6, -60), U(0.2, -70), U(-0.05, -56)];
  P.fill(up, { col: HIDE.dark, ink: INK, inkW: 5 * k, inkV: 1.6, tex: 0.35, shade: HIDE.deep, shadeW: 30 * k });
  P.line([U(0.1, -28), U(0.55, -20), U(0.95, -34)], [0, 4 * k, 0], INK, { clip: up });
  facet(P, [U(0.02, 4), U(0.2, 82), U(0.66, 74), U(0.86, 40), U(0.62, 0), U(0.3, -16)], { seed, ink: 4 * k });
  const fore = [F(-0.06, 60), F(0.25, 96), F(0.55, 100), F(0.85, 72), F(1.02, 56), F(1.02, -56), F(0.7, -76), F(0.35, -84), F(-0.06, -52)];
  P.fill(fore, { col: HIDE.base, ink: INK, inkW: 5 * k, inkV: 1.6, tex: 0.35, shade: HIDE.dark, shadeW: 36 * k });
  facet(P, [F(-0.02, 30), F(0.14, 108), F(0.46, 116), F(0.6, 60), F(0.42, 6), F(0.14, -4)], { seed: seed + 2, ink: 4.4 * k });
  facet(P, [F(0.5, 40), F(0.58, 112), F(0.84, 88), F(1.04, 68), F(1.02, -4), F(0.7, -16)], { seed: seed + 3, ink: 4.4 * k });
  facet(P, [F(0.2, -20), F(0.4, -92), F(0.72, -80), F(0.92, -56), F(0.74, -10), F(0.44, 2)], { seed: seed + 4, ink: 4 * k });
  facet(P, [F(-0.14, 34), F(-0.2, 112), F(0.1, 84), F(0.22, 40), F(0.06, 8)], { seed: seed + 5, ink: 4 * k });
  seam(P, zig(F(0.1, -10), F(0.55, 24), 5, 9 * k, seed), 3 * k, heat);
  seam(P, zig(F(0.55, 24), F(0.96, -8), 4, 8 * k, seed + 1), 2.6 * k, heat);
  seam(P, zig(F(0.52, 34), F(0.6, 90), 3, 7 * k, seed + 2), 2 * k, heat * 0.8);
  rimLine(P, side > 0 ? [F(0.14, 107), F(0.46, 115), F(0.58, 108), F(0.84, 87), F(1.02, 66)] : [F(0.3, -88), F(0.56, -86), F(0.72, -79), F(0.92, -54)], 4 * k, side > 0 ? 0.95 : 0.45);
  // the wrist band
  facet(P, [F(0.9, -66), F(0.88, 66), F(1.06, 70), F(1.1, -68)], { seed: seed + 6, ink: 4 * k, ridge: 0.08 });
  seam(P, [F(0.9, -58), F(0.885, 0), F(0.9, 58)], 1.8 * k, heat);
  const dir = Math.atan2(W[1] - E[1], W[0] - E[0]) - Math.PI / 2, c = Math.cos(dir), s = Math.sin(dir), mir = -side, f = k * 1.12;
  P.with((x, y) => [W[0] + (x * mir * c - y * s) * f, W[1] + (x * mir * s + y * c) * f, f], () => fist(sized(P, f), { heat, seed: seed + 40, rim: side > 0 ? 0.9 : 0.35 }));
}

// ---- the body ----------------------------------------------------------------------------------------------------------------------
const HUMP = [[318, 330], [348, 212], [430, 160], [486, 112], [548, 118], [590, 70], [648, 92], [700, 62], [744, 116], [812, 112], [856, 170], [936, 204], [966, 334], [880, 420], [400, 420]];
function hump(P, heat) {
  P.fill(corners(HUMP), { col: "#1c1322", ink: INK, inkW: 6, inkV: 1.4, tex: 0.45 });
  const c = { clip: corners(HUMP) };
  // the spine's ridge: crags standing up off his back
  [[[348, 250], [386, 162], [446, 150], [462, 214], [410, 262]], [[436, 186], [470, 100], [540, 116], [556, 186], [500, 222]], [[530, 138], [586, 56], [652, 96], [648, 170], [576, 190]], [[636, 134], [702, 48], [754, 120], [742, 186], [674, 192]], [[738, 150], [820, 100], [860, 168], [836, 228], [766, 216]], [[830, 214], [892, 174], [942, 228], [916, 290], [854, 268]]]
    .forEach((q, i) => facet(P, q, { seed: 50 + i, tones: { dark: "#0b0813", base: "#171322", lit: "#2b2541", hi: "#5a5180" } }));
  for (const [a, b, i] of [[[462, 214], [500, 222], 1], [[556, 186], [576, 190], 2], [[648, 170], [674, 192], 3], [[742, 186], [766, 216], 4], [[836, 228], [854, 268], 5]]) seam(P, zig([a[0] - 6, a[1] - 40], [b[0] + 4, b[1] + 30], 5, 9, 60 + i), 2.4, heat * 0.7, c);
}

function legs(P, heat, lift) {
  const left = [[440, 520], [602, 560], [610, 640], [590, 690], [612, 718], [366, 720], [392, 684], [412, 606]];
  [[left, 0], [mirror(left, 640), lift]].forEach(([q0, up], i) => {
    const q = q0.map(([x, y]) => [x + (up ? up * 40 : 0) * (y > 640 ? 1 : 0.4), y - (y > 640 ? up * 170 : up * 80)]);
    P.fill(q, { col: HIDE.dark, ink: INK, inkW: 6, inkV: 1.4, tex: 0.35, shade: HIDE.deep, shadeW: 40 });
    const x = i ? 782 : 498, y = -up * 125;
    // shin plate, the foot's three stone toes
    facet(P, [[x - 66, 610 + y], [x - 6, 590 + y], [x + 66, 616 + y], [x + 48, 676 + y], [x, 692 + y], [x - 52, 672 + y]], { seed: 70 + i, ink: 4.4 });
    for (let t = 0; t < 3; t++) {
      const X = x - 100 + t * 68 + (i ? 30 : 4) + up * 40, Y = 682 - up * 170;
      facet(P, [[X, Y + 14], [X + 26, Y], [X + 60, Y + 8], [X + 66, Y + 34], [X - 4, Y + 36]], { seed: 74 + i * 3 + t, ink: 4 });
    }
    seam(P, zig([x - 46, 596 + y], [x + 40, 586 + y], 5, 8, 80 + i), 2.2, heat * 0.8);
  });
}

function torso(P, heat, breath) {
  const belly = [[358, 296], [500, 262], [780, 262], [922, 296], [916, 408], [842, 530], [760, 576], [520, 576], [438, 530], [364, 408]];
  P.fill(belly, { col: HIDE.dark, ink: INK, inkW: 6, inkV: 1.4, tex: 0.4 });
  const c = { clip: belly };
  P.fill([[350, 280], [470, 300], [430, 420], [478, 540], [560, 640], [340, 640]], { ...c, col: HIDE.deep });
  P.fill([[930, 300], [846, 330], [878, 420], [830, 530], [780, 630], [940, 630]], { ...c, col: HIDE.base });
  // rolls of hide at the flanks
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = 640 + s * (246 - i * 24), y = 420 + i * 44;
    P.line([[x + s * 24, y - 26], [x, y + 4], [x - s * 44, y + 14]], [0, 5, 0], INK, c);
    if (s > 0) P.line([[x + 26, y - 14], [x + 2, y + 14], [x - 34, y + 24]], [0, 3, 0], HIDE.lit, c);
  }
  // the chest slab, in three pieces that meet on a molten star
  const b = 4 * breath;
  facet(P, [[488, 316 - b], [566, 344 - b], [640, 362 - b], [622, 440], [532, 468], [438, 412]], { seed: 11, ink: 5 });
  facet(P, [[640, 362 - b], [714, 344 - b], [792, 316 - b], [842, 412], [750, 466], [660, 442]], { seed: 12, ink: 5 });
  facet(P, [[438, 412], [532, 468], [622, 440], [660, 442], [750, 466], [842, 412], [800, 482], [708, 518], [640, 532], [572, 518], [480, 482]], { seed: 13, ink: 5, ridge: 0.1 });
  for (const [a, z, i] of [[[640, 364], [638, 444], 0], [[638, 444], [532, 470], 1], [[638, 444], [752, 468], 2], [[532, 470], [444, 416], 3], [[752, 468], [838, 416], 4], [[638, 444], [644, 526], 5]]) seam(P, zig(a, z, 6, 9, 90 + i), 4.2 - (i > 2 ? 1.4 : 0), heat);
  seam(P, zig([700, 462], [724, 540], 4, 8, 97), 2, heat * 0.8);
  seam(P, zig([580, 458], [548, 524], 4, 8, 98), 2, heat * 0.8);
  // the belt of broken slabs
  for (let i = 0; i < 6; i++) {
    const x = 450 + i * 65, y = 512 + 30 * Math.sin((i + 0.5) / 6 * Math.PI);
    facet(P, [[x + 2, y], [x + 62, y + 2], [x + 68, y + 46 + 8 * (i % 2)], [x + 34, y + 70], [x - 4, y + 44]], { seed: 100 + i, ink: 4.2 });
  }
  seam(P, [[456, 508], [552, 538], [640, 548], [730, 538], [826, 508]], 2.6, heat);
}

const PAULD = [[182, 338], [214, 226], [300, 154], [418, 150], [502, 212], [532, 300], [478, 366], [362, 384], [256, 396]];
function shoulders(P, heat, up) {
  for (const side of [-1, 1]) {
    const y = -up[side < 0 ? 0 : 1] * 54;
    const M = (q) => (side < 0 ? q.map(([x, v]) => [x, v + y]) : mirror(q, 640).map(([x, v]) => [x + 4, v + y - 12]));
    const horns = side < 0 ? [[[252, 210], [222, 74], [296, 130], [318, 180]], [[318, 164], [348, 40], [392, 108], [420, 176]]] : [[[252, 226], [196, 88], [298, 128], [330, 180]], [[336, 162], [392, 70], [420, 172]]];
    horns.forEach((q, i) => facet(P, M(q), { seed: 110 + i + (side > 0 ? 3 : 0), ink: 5 }));
    facet(P, M(PAULD), { seed: side < 0 ? 120 : 121, ink: 6, ridge: 0.2 });
    facet(P, M([[196, 330], [262, 290], [380, 312], [496, 290], [520, 340], [470, 394], [352, 420], [248, 414]]), { seed: side < 0 ? 122 : 123, ink: 5, ridge: 0.14 });
    seam(P, zig(M([[204, 326]])[0], M([[380, 310]])[0], 6, 9, 130 + side), 3, heat);
    seam(P, zig(M([[380, 310]])[0], M([[514, 292]])[0], 5, 8, 133 + side), 3, heat);
    seam(P, zig(M([[318, 184]])[0], M([[352, 296]])[0], 4, 10, 136 + side), 2.4, heat * 0.85);
    seam(P, zig(M([[444, 190]])[0], M([[416, 250]])[0], 3, 8, 139 + side), 1.8, heat * 0.6);
    if (side > 0) rimLine(P, M([[214, 226], [300, 154], [418, 150], [500, 210]]), 5);
    else rimLine(P, M([[190, 318], [214, 228], [298, 156]]), 4, 0.45);
  }
}

// the standing figure from below. pose: arms as [shoulder, elbow, wrist]; lift: the right leg raised for the stamp
export const ARMS = {
  idle: { L: [[330, 320], [228, 446], [262, 566]], R: [[950, 310], [1054, 438], [1018, 560]] },
  // the wind-up: the right fist high over his head
  raise: { L: [[330, 322], [232, 452], [322, 548]], R: [[942, 270], [1080, 144], [944, 44]] },
  // and down, at the lens
  slam: { L: [[330, 322], [218, 400], [240, 520]], R: [[932, 330], [912, 486], [764, 590]] },
  stamp: { L: [[330, 312], [170, 392], [208, 506]], R: [[950, 300], [1108, 384], [1072, 500]] },
};
const lerpPose = (a, b, u) => Object.fromEntries(["L", "R"].map((s) => [s, a[s].map((p, i) => [p[0] + (b[s][i][0] - p[0]) * u, p[1] + (b[s][i][1] - p[1]) * u])]));
export const armPose = (name, to, u = 0) => (to ? lerpPose(ARMS[name], ARMS[to], u) : ARMS[name]);

export function basalt(P, { pose = ARMS.idle, heat = 1, eye = 1, breath = 0, lift = 0, wide = 0, t = 0, gape = 0 } = {}) {
  P.light = KEY;
  const up = [Math.max(0, (320 - pose.L[1][1]) / 180), Math.max(0, (320 - pose.R[1][1]) / 180)];
  const slammed = pose.R[2][1] > 500 && pose.R[2][0] < 860; // the arm then passes in front of the head
  // the weight goes with the arm: up and away on the wind-up, down and at the lens on the blow, off the lifted foot on the stamp
  const unit = (v) => Math.min(1, Math.max(0, v)), lunge = unit((pose.R[2][1] - 500) / 90) * unit((900 - pose.R[2][0]) / 136);
  const lean = -0.11 * up[1] + 0.08 * lunge - 0.09 * lift, size = 1 + 0.13 * lunge - 0.02 * up[1], drop = 54 * lunge - 30 * up[1] - 24 * lift;
  const c = Math.cos(lean), n = Math.sin(lean), body = (x, y) => [640 + ((x - 640) * c - (y - 600) * n) * size, 600 + ((x - 640) * n + (y - 600) * c) * size + drop, size];
  P.with(body, () => hump(P, heat));
  legs(P, heat, lift);
  P.with(body, () => {
    torso(P, heat, breath);
    arm(P, ...pose.L, { side: -1, heat, seed: 140 });
    if (!slammed) arm(P, ...pose.R, { side: 1, heat, seed: 160 });
    shoulders(P, heat, up);
    at(P, 640, 258 - 3 * breath, 1.12, 0, (p) => head(p, { heat, eye, wide, t, gape }));
    // the eyes are the last thing on him: their glow over everything
    for (const s of [-1, 1]) P.fill(oval(640 + s * 56, 253 - 3 * breath, 34, 10, 12, -s * 0.3), { col: [1.5, 0.4, 0.03], add: 1, soft: 15, a1: 0.42 * eye, wob: 0 });
    if (slammed) arm(P, ...pose.R, { side: 1, heat, seed: 160, k: 1.25 });
  });
}

// head and shoulders, filling the frame: the same drawing, larger, cut by the edges
export function bust(P, { heat = 1, eye = 1, wide = 0, breath = 0, t = 0, gape = 0 } = {}) {
  P.light = KEY;
  at(P, 640 - 640 * 1.62, 236 - 258 * 1.62, 1.62, 0, (p) => {
    hump(p, heat);
    torso(p, heat, breath);
    arm(p, [330, 330], [200, 470], [220, 640], { side: -1, heat, seed: 140 });
    arm(p, [950, 320], [1080, 470], [1062, 640], { side: 1, heat, seed: 160 });
    shoulders(p, heat, [0.1, 0.1]);
    at(p, 640, 258 - 3 * breath, 1.12, 0, (h) => head(h, { heat, eye, wide, t, gape }));
  });
}

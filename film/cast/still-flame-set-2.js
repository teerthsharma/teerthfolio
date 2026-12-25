// BASALT up close and coming apart: the ember eye, the fist that comes down like a wall, the flat impact drawings, and the side view
// in which one palm drives him into the floor. Sheet coordinates, 1280 x 720.
import { clamp, inCubic, outCubic, smooth, twos } from "../fx.js";
import { hash } from "./seal-head.js";
import { HIDE, INK, IVORY, KEY, arm, at, facet, oval, seam, sized, zig } from "./still-flame-set.js";

const full = (P, col, o = {}) => P.fill([[-300, -300, 1], [1580, -300, 1], [1580, 1020, 1], [-300, 1020, 1]], { col, wob: 0, ...o });

// a shard of his armour: an uneven chisel cut, turned
export function chip(P, x, y, r, rot = 0, seed = 1, o = {}) {
  const n = 4 + (seed % 3), q = Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * 6.283 + 0.5 * (hash(seed * 5 + i) - 0.5), k = r * (0.55 + 0.75 * hash(seed + i * 3)); return [x + k * Math.cos(a), y + k * Math.sin(a) * 0.8]; });
  facet(P, q, { seed, ink: clamp(r * 0.07, 1.4, 6), ridge: 0.12, ...o });
}
// a thin ring of air or of a heartbeat
export function ring(P, x, y, r, w, col = "#e9e4ff", a = 1, squash = 1) {
  if (r <= 2 || a <= 0) return;
  const q = Array.from({ length: 41 }, (_, i) => [x + r * Math.cos((i / 40) * 6.283), y + r * squash * Math.sin((i / 40) * 6.283)]);
  P.line(q, [w, w], col, { a1: a, wob: 0.3 });
}
// focus lines from a point: the ink of an impact drawing
export function rays(P, x, y, col, inner = 260, n = 46, seed = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + 0.09 * hash(i + seed), r = inner * (0.8 + 0.8 * hash(i + 5 + seed)), c = Math.cos(a), s = Math.sin(a);
    P.line([[x + c * r, y + s * r], [x + c * 1500, y + s * 1500]], [0, 16 + 44 * hash(i + 9 + seed)], col, { wob: 0 });
  }
}
export const star = (P, x, y, r, rot, col, o = {}) => P.fill(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283 + rot, d = r * (i % 2 ? 0.36 : 0.7 + 0.6 * hash(i + 3)); return [x + Math.cos(a) * d, y + Math.sin(a) * d, 1]; }), { col, wob: 0, ...o });
// the same drawing in two flat tones: every shape `fg`, every line `line`; glows, shadows and seams' halos are left out
// every shape one tone and nothing drawn inside
export const solid = (P, col) => ({
  fill: (q, o = {}) => { if (!o.add && !(o.soft > 3) && !(o.a1 < 0.99) && !o.clip) P.fill(q, { col, cut: o.cut, wob: o.wob }); },
  line: () => {},
  with: (fn, draw) => P.with(fn, draw),
});
export function flat(P, fg, line) {
  return {
    fill: (q, o = {}) => { if (!o.add && !(o.soft > 3) && !(o.a1 < 0.99) && !o.clip) P.fill(q, { col: fg, ink: line, inkW: o.inkW, inkV: o.inkV, cut: o.cut, wob: o.wob }); },
    line: (q, w, col, o = {}) => { if (!o.add && !o.soft) P.line(q, w, line, { clip: o.clip, cut: o.cut, wob: o.wob }); },
    with: (fn, draw) => P.with(fn, draw),
  };
}

// ---- the ember eye, filling the frame. shrink: 0 the hard slit of a man who is winning .. 1 wide, the ember a pinpoint ------------------
export function eyeClose(P, { shrink = 0, t = 0, heat = 1, jade = 0 } = {}) {
  P.light = KEY;
  const d = twos(t), tremble = shrink > 0.3 ? shrink * 5 : 0, jx = tremble * (hash(Math.floor(d * 12)) - 0.5), jy = tremble * (hash(Math.floor(d * 12) + 7) - 0.5);
  full(P, HIDE.dark, { col2: HIDE.base, grad: [200, 700, 1000, 200], hard: 0.7, jag: 40, tex: 0.5 });
  P.fill([[-60, 200, 1], [180, 330], [120, 520], [260, 780, 1], [-60, 780, 1]], { col: HIDE.deep });
  // hide in heavy folds round it
  for (const [q, w] of [[[[20, 420], [240, 600], [560, 668], [900, 660]], 14], [[[90, 560], [300, 710], [640, 750]], 10], [[[1280, 380], [1150, 560], [960, 640]], 12], [[[1270, 560], [1180, 680], [1040, 740]], 8], [[[30, 250], [110, 400], [260, 500]], 9], [[[1030, 540], [1100, 470], [1190, 320]], 8]]) {
    P.line(q, [0, w, w * 0.8, 0], INK);
    P.line(q.map(([x, y]) => [x + 6, y + w + 4]), [0, w * 0.6, w * 0.4, 0], HIDE.lit, { a1: 0.8 });
  }
  const w = 70 * shrink, edgeUp = [[228, 368, 1], [350, 318 - w * 0.6], [520, 286 - w], [700, 316 - w], [870, 392 - w * 0.6], [1012, 494, 1]];
  const edgeLow = [[1012, 494, 1], [860, 516 + w * 0.3], [660, 512 + w * 0.7], [470, 470 + w * 0.6], [330, 420 + w * 0.3], [228, 368, 1]];
  const eye = [...edgeUp.slice(0, -1), ...edgeLow.slice(0, -1)];
  // socket, then the ball
  P.fill(oval(625, 400, 470, 215, 30, 0.13), { col: "#140a14", a1: 0.9 });
  P.fill(oval(625, 410, 500, 240, 30, 0.13), { col: [1.3, 0.3, 0.02], add: 1, soft: 110, a1: 0.22 * heat, wob: 0 });
  P.fill(eye, { col: "#2a0705", col2: "#0d0203", grad: [630, 520, 630, 320], hard: 0.6, jag: 30, ink: INK, inkW: 7, tex: 0.3 });
  const c = { clip: eye };
  const cx = 628 + jx, cy = 398 + jy, R = 148 - 66 * shrink;
  P.fill(oval(cx, cy, R * 1.45, R * 1.45, 28), { ...c, col: [0.9, 0.18, 0.02], add: 1, soft: R * 0.5, a1: 0.5, wob: 0 });
  P.fill(oval(cx, cy, R, R, 36), { ...c, col: "#6a1204", ink: "#1a0201", inkW: 8 });
  P.fill(oval(cx, cy + R * 0.08, R * 0.86, R * 0.84, 36), { ...c, col: [0.95 * heat, 0.24 * heat, 0.02], col2: "#7a1c03", grad: [cx, cy + R * 0.6, cx, cy - R * 0.6], hard: 0.45, wob: 0.6 });
  P.fill(oval(cx, cy + R * 0.14, R * 0.58, R * 0.56, 30), { ...c, col: [1.7 * heat, 0.75 * heat, 0.05], wob: 0.6 });
  P.fill(oval(cx, cy + R * 0.18, R * 0.34, R * 0.34, 24), { ...c, col: [2.6 * heat, 1.7 * heat, 0.35], soft: 6 });
  for (let i = 0; i < 70; i++) {
    const a = (i / 70) * 6.283 + 0.06 * hash(i), k0 = 0.3 + 0.2 * hash(i + 3), k1 = 0.66 + 0.3 * hash(i + 6), p = (k, da = 0) => [cx + R * k * Math.cos(a + da), cy + R * k * Math.sin(a + da)];
    P.line([p(k0), p((k0 + k1) / 2, 0.03), p(k1)], [0, 3.2 * (R / 148), 0], i % 3 ? "#4a0a02" : [2.0, 1.0, 0.12], { ...c, wob: 0.3 });
  }
  // the pupil: a slit that closes to a point
  const pw = 30 - 20 * shrink, ph = R * 0.94 * (1 - shrink) + 13 * shrink;
  P.fill([[cx, cy - ph, 1], [cx + pw * 0.8, cy - ph * 0.4], [cx + pw, cy], [cx + pw * 0.8, cy + ph * 0.4], [cx, cy + ph, 1], [cx - pw * 0.8, cy + ph * 0.4], [cx - pw, cy], [cx - pw * 0.8, cy - ph * 0.4]], { ...c, col: "#0a0101", ink: [1.6, 0.6, 0.05], inkW: 3 });
  // the line of stones, seen in it
  if (jade > 0) {
    const at = (u) => [cx - R * 1.3 + R * 2.5 * u + jx, cy + R * 0.34 - R * 0.95 * Math.sin(u * 2.7) - R * 0.1 * u + jy];
    const arc = Array.from({ length: 23 }, (_, i) => at(i / 22));
    P.line(arc, [9, 4, 1], [0.1, 0.8, 0.5], { ...c, add: 1, soft: 14, a1: 0.5 * jade });
    P.line(arc, [6, 2.6, 0.6], [0.4, 2.2, 1.4], { ...c, a1: jade });
    // the stones as in the sky: near ones large and apart, far ones small and crowded, each turned along the curve
    for (let i = 0; i < 10; i++) {
      const u = 1 - (1 - i / 9) ** 1.7, [x, y] = at(u), [ax, ay] = at(u - 0.02), [bx, by] = at(u + 0.02), g = Math.atan2(by - ay, bx - ax), k = 17 - 13 * u ** 0.7;
      const q = [[-0.6, -1], [0.55, -1.15], [0.72, 0.95], [-0.5, 1.1]].map(([p, o]) => [x + k * (p * Math.cos(g) - o * Math.sin(g)), y + k * (p * Math.sin(g) + o * Math.cos(g)), 1]);
      P.fill(q, { ...c, col: [0.55, 1.7, 1.15], ink: "#063528", inkW: 2.6, a1: jade, wob: 0 });
    }
  }
  P.fill(oval(cx + R * 0.42, cy - R * 0.42, 22 - 8 * shrink, 14 - 4 * shrink, 12, -0.5), { ...c, col: [2.6, 2.4, 2.1] });
  P.fill(oval(cx - R * 0.5, cy + R * 0.4, 7, 5, 8), { ...c, col: [2.0, 1.6, 1.2] });
  // the upper lid's shadow across the ball, and the lids
  P.fill([...edgeUp.map(([x, y]) => [x, y - 12, 1]), ...edgeUp.map(([x, y]) => [x - 6, y + 52 - 30 * shrink]).reverse()], { ...c, col: "#0a0104", a1: 0.72 });
  P.fill([...edgeUp, [1060, 470, 1], [900, 320 - w], [700, 224 - w], [500, 196 - w], [300, 250 - w * 0.5], [170, 350, 1]], { col: HIDE.base, ink: INK, inkW: 6, tex: 0.5, shade: HIDE.dark, shadeW: 40 });
  P.line(edgeUp, [6, 30, 34, 30, 18, 6], INK);
  P.line([[250, 300 - w * 0.3], [500, 226 - w], [760, 252 - w], [960, 390]], [0, 9, 8, 0], INK);
  P.line(edgeLow, [4, 12, 14, 12, 8, 4], INK);
  for (const [dy, lw] of [[44, 9], [84, 6]]) P.line([[330, 440 + dy], [520, 510 + dy + w * 0.5], [760, 546 + dy + w * 0.5], [960, 520 + dy * 0.6]], [0, lw, lw, 0], INK);
  P.line([[470, 500 + w * 0.6], [660, 542 + w * 0.7], [850, 546]], [0, 5, 0], HIDE.hi, { a1: 0.7 });
  // the slab of the brow over it, driven down toward the nose; it lifts as he stops being sure
  const b = -46 * shrink;
  facet(P, [[-80, -90], [640, -90], [600, 80 + b], [420, 196 + b], [200, 222 + b], [-80, 160 + b]], { seed: 201, ink: 9, ridge: 0.1 });
  facet(P, [[600, -90], [1360, -90], [1360, 260 + b], [1120, 380 + b], [900, 318 + b], [660, 226 + b], [420, 196 + b], [600, 80 + b]], { seed: 202, ink: 9, ridge: 0.12 });
  seam(P, zig([430, 186 + b], [620, -60], 7, 26, 203), 9, heat);
  seam(P, zig([620, 90 + b], [1040, 30], 6, 24, 204), 6, heat * 0.85);
  seam(P, zig([140, 180 + b], [240, -40], 4, 18, 205), 5, heat * 0.7);
  P.line([[-80, 176 + b], [200, 238 + b], [430, 212 + b], [700, 246 + b], [900, 336 + b], [1130, 398 + b], [1360, 284 + b]], [8, 22, 24, 26, 26, 14, 4], INK);
}

// ---- the fist, coming down like a wall. u: 0 high out of frame .. 1 at the floor --------------------------------------------------------
export const WALL_AT = [700, 590]; // where the knuckles land
export function wall(P, { u = 1, heat = 1 } = {}) {
  P.light = KEY;
  const k = inCubic(u), x = 640, y = -250 + 320 * k; // one axis: straight down out of the top of the frame
  // what it has just passed through, drawn as long blades of speed
  if (u > 0.3 && u < 1) for (let i = 0; i < 26; i++) {
    const h = hash(i + 300), dx = -620 + 1240 * hash(i + 340), L = 280 + 440 * h, foot = y + 300 - 200 * hash(i + 360);
    P.line([[x + dx, foot - L], [x + dx, foot]], [0, 4 + 20 * hash(i + 320)], i % 4 ? "#b9aef0" : "#ff8a3a", { a1: 0.7, wob: 0 });
  }
  // it comes at the lens: grows as it falls, drawn out long on the way down
  const s = 0.82 + 0.28 * k, pull = u > 0.4 && u < 0.99 ? 0.3 * Math.sin((Math.PI * (u - 0.4)) / 0.59) : 0, D = [0, 1];
  P.with((px, py) => {
    const rx = (px - x) * s, ry = (py - y) * s, along = (rx * D[0] + ry * D[1]) * pull;
    return [x + rx + D[0] * along, y + ry + D[1] * along, s];
  }, () => arm(P, [x - 110, y - 900], [x - 60, y - 450], [x, y], { side: 1, heat, k: 2.6, seed: 160 }));
}

// ---- side on, facing left: the palm on his chest plate, then driven down and back. u: 0 contact .. 1 buried in the floor ------------
export const PALM_AT = [500, 402];
const PIVOT = [820, 420];
// [u, turn, across, down]: the chest caves and the feet leave the floor; then all of him is thrown down and out to the lower right
const FALL = [[0, 0, 0, 0], [0.04, -0.08, 26, -66], [0.09, -0.04, 50, -96], [0.14, 0.34, 100, -74], [0.2, 0.66, 170, 10], [0.28, 1.02, 232, 176], [0.36, 1.44, 286, 370], [0.44, 1.34, 288, 336], [0.54, 1.52, 292, 402], [1, 1.52, 292, 410]];
export function drive(u, x, y) {
  let i = 1;
  while (i < FALL.length - 1 && FALL[i][0] < u) i++;
  const [u0, ...A] = FALL[i - 1], [u1, ...B] = FALL[i], f = clamp((u - u0) / (u1 - u0));
  const [a, tx, ty] = A.map((v, k) => v + (B[k] - v) * f), c = Math.cos(a), s = Math.sin(a), dx = x - PIVOT[0], dy = y - PIVOT[1];
  return [PIVOT[0] + c * dx - s * dy + tx, PIVOT[1] + s * dx + c * dy + ty, 1];
}
// his head in profile: origin at the eye, facing left
function profile(P, { heat, wide = 1, u }) {
  // a low flat skull, the back of the head running straight into the shoulders
  const skull = [[-108, -40, 1], [-66, -86], [8, -98], [86, -84, 1], [138, -40], [150, 34, 1], [126, 104], [52, 132, 1], [-34, 118], [-98, 82, 1], [-122, 16]];
  P.fill(skull, { col: HIDE.base, col2: HIDE.dark, grad: [0, -60, 80, 110], hard: 0.8, jag: 18, ink: INK, inkW: 5.4, tex: 0.4, shade: HIDE.deep, shadeW: 46 });
  P.fill([[-40, -80], [12, -92], [72, -80], [96, -60], [36, -68]], { col: HIDE.hi, clip: skull });
  // the hard black core under the cheek and behind the jaw
  P.fill([[-20, 40, 1], [60, 20], [150, 30], [140, 140], [-20, 140], [-40, 96, 1]], { col: "#0b0509", clip: skull, a1: 0.82 });
  for (const [a, b, c] of [[[70, -20], [110, 30], [98, 98]], [[98, -40], [132, 10], [126, 70]], [[-34, 24], [6, 40], [20, 80]]]) P.line([a, b, c], [0, 6, 0], INK, { clip: skull });
  seam(P, zig([36, -92], [120, -30], 6, 9, 214), 2.8, heat);
  // the eye: a narrow ember far back under the shelf, nothing round about it
  P.fill([[-92, -36], [-40, -48], [12, -30], [-6, 6], [-56, 10], [-86, -6]], { col: "#07030a" });
  P.fill(oval(-44, -14, 30, 12, 12), { col: [1.4, 0.34, 0.03], add: 1, soft: 16, a1: 0.3 * heat, wob: 0 });
  P.fill([[-66, -17, 1], [-44, -22 - 2 * wide], [-22, -12, 1], [-44, -9 + wide]], { col: [1.5 * heat, 0.4 * heat, 0.02], ink: INK, inkW: 2.4 });
  P.fill(oval(-46, -16, 3.2 - 1.4 * u, 3.6 - 1.6 * u, 8), { col: [2.8, 1.7, 0.3], wob: 0 });
  // the brow: one slab of black stone jutting out past the face, cracked
  const brow = [[-154, -34, 1], [-118, -84, 1], [-40, -118, 1], [52, -106, 1], [84, -74, 1], [16, -48, 1], [-44, -30, 1], [-96, -24, 1]];
  facet(P, brow, { seed: 210, ink: 6, ridge: 0.14 });
  P.line([[-154, -34], [-96, -24], [-44, -30], [16, -48]], [4, 11, 9, 2], "#05020a");
  P.line([[-70, -104], [-52, -76], [-66, -56], [-48, -38]], [0, 6, 5, 0], "#05020a");
  seam(P, zig([-10, -108], [44, -66], 4, 8, 212), 2.2, heat);
  // jaw, dropped by the blow
  const jaw = [[-116, 72, 1], [-92, 138, 1], [-40, 172], [28, 160, 1], [66, 104], [-30, 92]];
  P.fill(jaw, { col: HIDE.dark, ink: INK, inkW: 4.6, tex: 0.3, shade: "#0b0509", shadeW: 30 });
  P.fill([[-112, 80], [-60, 98], [-20, 100], [-52, 148], [-90, 130]], { col: "#2a060a", ink: INK, inkW: 2.6 });
  // two broken, uneven tusks: the far one snapped short, the near one long and chipped, then the muzzle over their roots
  P.fill([[-112, 66], [-84, 66], [-104, 124], [-116, 150, 1], [-124, 134, 1], [-136, 160, 1], [-142, 132, 1], [-136, 104]], { col: IVORY.shade, ink: INK, inkW: 3.6, tex: 0.4 });
  const tooth = [[-176, 56, 1], [-126, 58, 1], [-142, 132], [-170, 206], [-216, 280], [-278, 322, 1], [-246, 262], [-222, 224, 1], [-230, 208, 1], [-212, 192, 1], [-196, 112]];
  P.fill(tooth, { col: IVORY.base, ink: INK, inkW: 5, inkV: 1.6, tex: 0.4 });
  P.fill([[-148, 60], [-126, 58], [-142, 132], [-170, 206], [-216, 280], [-278, 322], [-204, 218], [-166, 138]], { col: IVORY.shade, clip: tooth });
  P.line([[-184, 76], [-198, 150], [-228, 240]], [0, 7, 0], IVORY.hi, { clip: tooth });
  for (const [x, y] of [[-190, 120], [-206, 170]]) P.line([[x, y], [x + 26, y + 14], [x + 30, y + 34]], [3.4, 2, 0], "#2a1208", { clip: tooth });
  // the muzzle: square cut, split down the front, an old white scar dragged across it
  const pad = [[-108, -22, 1], [-182, -34], [-232, -6, 1], [-240, 56], [-214, 100, 1], [-158, 112, 1], [-106, 100], [-82, 56, 1], [-88, 6]];
  P.fill(pad, { col: HIDE.lit, col2: HIDE.dark, grad: [-190, 0, -130, 100], hard: 0.8, jag: 14, ink: INK, inkW: 5.4, inkV: 1.8, tex: 0.6, shade: HIDE.deep, shadeW: 36 });
  P.fill([[-240, 40], [-190, 70], [-84, 60], [-90, 130], [-240, 120]], { col: "#12080f", clip: pad, a1: 0.8 });
  P.line([[-232, -6], [-214, 22], [-222, 48], [-202, 70], [-208, 100]], [2, 7, 8, 6, 2], "#0a040c");
  P.line([[-218, -22], [-176, 6], [-160, 38], [-124, 62]], [0, 9, 7, 0], "#21101a");
  P.line([[-216, -24], [-174, 4], [-158, 36]], [0, 3.6, 0], "#c49088");
  P.fill([[-236, -4, 1], [-214, -38, 1], [-170, -44, 1], [-146, -30, 1], [-178, -12], [-214, 6, 1]], { col: "#1d111c", ink: INK, inkW: 4.4 });
  P.fill([[-220, -18], [-204, -26], [-200, -14], [-214, -8]], { col: "#040208" });
  // the bristle moustache turned to rock: stiff spikes blown back by the blow
  for (const [i, [x, y, ex, ey]] of [[-214, 34, -70, 58], [-210, 52, -52, 112], [-196, 70, -88, 176], [-168, 78, -6, 132], [-222, 40, -166, 184], [-180, 58, -18, 86], [-150, 88, -46, 160]].entries()) {
    const dx = ex - x, dy = ey - y, l = Math.hypot(dx, dy), n = [-dy / l * 14, dx / l * 14];
    facet(P, [[x + n[0] * 0.6, y + n[1] * 0.6], [x + dx * 0.5 + n[0], y + dy * 0.5 + n[1]], [ex, ey], [x + dx * 0.4 - n[0], y + dy * 0.4 - n[1]], [x - n[0] * 0.6, y - n[1] * 0.6]], { tones: { dark: "#1c1726", base: "#4b4160", lit: "#7b6e94", hi: "#c4b8da" }, seed: 160 + i, ink: 4.4, ridge: 0.06 });
  }
}
// a thick leg: hide, a shin stone, a foot slab
function shank(P, q, foot, seed) {
  P.fill(q, { col: HIDE.dark, col2: HIDE.deep, grad: [q[0][0], q[0][1], q[0][0] + 60, q[0][1] + 120], hard: 0.8, ink: INK, inkW: 5.4, tex: 0.3 });
  facet(P, foot, { seed, ink: 4.8 });
}
const TRUNK = [[634, 236], [566, 292], [512, 350], [498, 406], [522, 482], [590, 566], [668, 636], [790, 668], [916, 646], [1004, 566], [1062, 448], [1056, 322], [994, 214], [880, 138], [754, 132], [680, 164]];
function hulk(P, u, heat) {
  const lag = outCubic(u);
  // the far arm thrown up and back, behind everything
  arm(P, [760, 230], [884 + 30 * lag, 104 - 30 * lag], [1030 + 50 * lag, 90 - 70 * lag], { side: 1, heat: heat * 0.5, seed: 220, k: 0.84 });
  shank(P, [[904, 564], [1024, 520], [1090, 640], [1040, 724], [952, 704], [972, 646]], [[944, 688], [1050, 670], [1088, 724], [934, 728]], 241);
  // the back ridge: one row of crags, each over the next
  [[[716, 180], [762, 56], [834, 100], [830, 172]], [[806, 132], [916, 52], [956, 134], [904, 204]], [[906, 172], [1048, 140], [1060, 250], [972, 272]], [[996, 260], [1140, 290], [1104, 392], [1026, 372]], [[1032, 370], [1148, 470], [1070, 524], [1004, 480]]]
    .forEach((q, i) => facet(P, q, { seed: 230 + i, ink: 5.4 }));
  P.fill(TRUNK, { col: HIDE.base, col2: HIDE.dark, grad: [640, 300, 900, 520], hard: 0.8, jag: 24, ink: INK, inkW: 7, inkV: 1.4, tex: 0.4 });
  const c = { clip: TRUNK };
  P.fill([[1100, 260, 1], [950, 330], [930, 470], [820, 570], [640, 590], [600, 720, 1], [1100, 720, 1]], { ...c, col: HIDE.deep });
  for (const [a, b, d, w] of [[[780, 450], [860, 480], [940, 470], 7], [[760, 500], [840, 540], [930, 530], 6], [[750, 556], [810, 590], [886, 590], 5], [[666, 216], [720, 270], [712, 330], 6]]) P.line([a, b, d], [0, w, 0], INK, c);
  // the chest and belly plates, stacked down his front; the palm lands on the first
  facet(P, [[566, 296], [660, 268], [730, 320], [724, 446], [620, 492], [516, 440], [500, 396], [514, 348]], { seed: 251, ink: 6, ridge: 0.2 });
  facet(P, [[522, 458], [618, 500], [718, 456], [726, 540], [650, 586], [584, 556]], { seed: 252, ink: 5.4 });
  facet(P, [[598, 566], [652, 594], [736, 552], [806, 596], [784, 660], [676, 640]], { seed: 253, ink: 5.4 });
  shank(P, [[776, 566], [902, 588], [860, 650], [800, 672], [826, 722], [720, 700], [728, 634]], [[706, 686], [818, 678], [848, 726], [690, 730]], 240);
  // the near shoulder: the biggest stone on him
  arm(P, [882, 300], [1010 + 30 * lag, 420 - 80 * lag], [1140 + 60 * lag, 356 - 200 * lag], { side: 1, heat, seed: 260, k: 0.86 });
  facet(P, [[742, 232], [850, 176], [978, 212], [1022, 316], [960, 408], [842, 420], [758, 342]], { seed: 255, ink: 7, ridge: 0.24 });
  facet(P, [[762, 356], [846, 416], [962, 402], [950, 468], [860, 500], [774, 452]], { seed: 256, ink: 5.4 });
  seam(P, zig([748, 238], [900, 300], 5, 16, 257), 4.4, heat);
  seam(P, zig([900, 300], [1018, 318], 4, 12, 258), 3.4, heat);
  seam(P, zig([900, 300], [870, 416], 4, 12, 259), 3, heat);
  // the edge the hero's flame finds: down his front
  for (const [w, a, o] of [[5, 0.95, {}], [18, 0.22, { add: 0.8, soft: 9 }]]) P.line([[640, 236], [570, 292], [515, 350], [500, 406], [524, 480], [588, 562]], [0, w, w, w, w * 0.7, 0], "#63f5e6", { a1: a, ...o });
}
// the floor taking him: a torn hole, its slabs stood on edge round it
export function crater(P, x, y, r, g, seed = 5) {
  if (g <= 0) return;
  const rim = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 6.283, d = r * g * (0.75 + 0.45 * hash(seed + i)); return [x + d * Math.cos(a), y + d * 0.24 * Math.sin(a), i % 2]; });
  P.fill(rim, { col: "#04020c", ink: "#2a2166", inkW: 6 });
  for (let i = 0; i < 9; i++) seam(P, zig([x + Math.cos(i * 0.7) * r * g * 0.8, y + Math.sin(i * 0.7) * r * g * 0.2], [x + Math.cos(i * 0.7) * r * g * (1.9 + hash(i)), y + Math.sin(i * 0.7) * r * g * 0.5], 5, 16, seed + i), 3.4, 0.9);
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * 6.283 + 0.3, px = x + Math.cos(a) * r * g * (1.05 + 0.3 * hash(i + 2)), py = y + Math.sin(a) * r * g * 0.25, h = (30 + 90 * hash(i + seed)) * g;
    facet(P, [[px - 30, py + 8], [px - 14 + 20 * Math.cos(a), py - h], [px + 22 + 24 * Math.cos(a), py - h * 0.72], [px + 34, py + 10]], { tones: { dark: "#0f0c2c", base: "#221d55", lit: "#3a328a", hi: "#8d84e6" }, seed: seed + i, ink: 3.6 });
  }
}
// a lumped cel cloud: ink behind, body, one lit cap
const lumps = (P, x, y, r, seed, [edge, body, lit]) => {
  const ball = (cx, cy, rr, col) => P.fill(Array.from({ length: 13 }, (_, i) => { const t = (i / 13) * 6.283, d = rr * (i % 2 ? 1.13 : 0.9); return [cx + d * Math.cos(t), cy + d * 0.76 * Math.sin(t)]; }), { col, wob: 1.6 });
  const q = [[-0.9, 0.12, 0.62], [-0.2, -0.3, 0.86], [0.62, -0.06, 0.72], [1.2, 0.2, 0.46]].map(([u, v, k], i) => [x + u * r, y + v * r, r * k * (0.85 + 0.3 * hash(seed + i))]);
  for (const [cx, cy, rr] of q) ball(cx, cy, rr + 5, edge);
  for (const [cx, cy, rr] of q) ball(cx, cy, rr, body);
  for (const [cx, cy, rr] of q) ball(cx - rr * 0.16, cy - rr * 0.24, rr * 0.6, lit);
};
// the ring of air: a round hole punched clean through the cloud, hard and white at its lip, the cloud shoved out round it
export function punched(P, x, y, r) {
  if (r < 20) return;
  const disc = (rr) => Array.from({ length: 48 }, (_, i) => [x + rr * Math.cos((i / 48) * 6.283), y + rr * 0.8 * Math.sin((i / 48) * 6.283)]);
  for (let i = 0; i < 17; i++) { const t = (i / 17) * 6.283 + 0.2 * hash(i), d = r * (1.1 + 0.08 * hash(i + 2)); lumps(P, x + d * Math.cos(t), y + d * 0.8 * Math.sin(t), r * 0.17 * (0.7 + 0.6 * hash(i + 5)), i, ["#0d0a30", "#3b3190", "#8b7ee0"]); }
  P.fill(disc(r), { col: "#02030f", col2: "#0c1440", grad: [x, y - r, x, y + r], hard: 0.3, ink: "#ffffff", inkW: Math.min(24, 8 + r * 0.05), wob: 0.2 });
  for (let i = 0; i < 46; i++) { const t = hash(i + 7) * 6.283, d = r * 0.9 * Math.sqrt(hash(i + 8)); P.fill(oval(x + d * Math.cos(t), y + d * 0.8 * Math.sin(t), 2.4 * hash(i + 9) + 0.8, 2.4 * hash(i + 9) + 0.8, 6), { col: "#dfe6ff", wob: 0 }); }
  P.line(disc(r * 1.13).concat([disc(r * 1.13)[0]]), [5, 5], "#cfc6ff", { wob: 0.3 });
  P.line(disc(r * 0.9).slice(26, 44), [0, 9, 0], "#ffffff", { a1: 0.8, wob: 0 });
}
// hit false: the same side of him before anything has touched it
export function struck(P, { u = 0, heat = 1, hit = true } = {}) {
  P.light = KEY;
  const land = smooth(0.3, 0.38, u), air = hit ? clamp(u / 0.09) * (1 - land) : 0;
  crater(P, 1190, 722, 330, land);
  // the floor shadow he has left: it stays down and shrinks as his feet go up
  if (air > 0) { P.fill(oval(880, 734, 250 - 80 * air, 26 - 8 * air, 24), { col: "#03020a", a1: 0.85, wob: 0 }); for (const i of [0, 1, 3, 6]) lumps(P, 760 + 44 * i, 722 + 20 * hash(i), 14 + 30 * hash(i + 3) * air, i + 30, ["#0b0720", "#463b7a", "#7a6cb4"]); }
  const C = drive(u, ...PALM_AT);
  // the plate and all behind it driven in round the heel of his palm
  const cave = (x, y) => { const dx = x - C[0] - 30, dy = y - C[1], d = Math.hypot(dx, dy) || 1, g = hit ? Math.max(0, 1 - d / 330) ** 2 * 190 * clamp(u / 0.04) * (1 - 0.6 * land) : 0; return [x + (dx / d) * g, y + (dy / d) * g * 0.6, 1]; };
  P.with((x, y) => cave(...drive(u, x, y)), () => hulk(sized(P, 1), u, heat));
  // the head snaps first, then lags as the body goes
  const snap = clamp(u * 12), h = smooth(0.14, 0.4, u), hp = drive(u, 700 + 70 * snap, 150 - 62 * snap);
  at(P, hp[0], hp[1], 1.16, -0.22 + 0.62 * snap + 0.2 * h + Math.atan2(drive(u, 500, 400)[1] - drive(u, 900, 400)[1], drive(u, 500, 400)[0] - drive(u, 900, 400)[0]) - Math.PI, (p) => profile(p, { heat, u }));
  // the plate caved in round the palm, and cracks torn out of it through him
  if (hit) {
    const dent = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, d = i % 2 ? 84 : 128; return [C[0] + 16 + d * Math.cos(a) * 0.8, C[1] + d * Math.sin(a), 1]; });
    P.fill(dent, { col: "#08040f", ink: INK, inkW: 8 });
    P.line(dent.slice(13).concat(dent.slice(0, 7)), [0, 12, 12, 0], "#a89cf0");
    P.fill(oval(C[0] + 30, C[1], 56, 76, 16), { col: "#1c0c12" });
  }
  const g = 0.45 + 0.55 * outCubic(clamp(u * 6));
  [[-1.35, 170], [-0.75, 280], [-0.3, 370], [0.1, 430], [0.55, 340], [1.05, 270], [1.6, 180]].slice(0, hit ? 7 : 0).forEach(([a, L], i) => {
    const e = [C[0] + Math.cos(a) * L * g, C[1] + Math.sin(a) * L * g], q = zig(C, e, 6, 18 * g, 270 + i);
    P.line(q, [28 * g, 15 * g, 0], INK, { wob: 1 });
    seam(P, q, 9 * g, heat * 1.2);
  });
  // plates torn off: out from the blow to the edges of the frame and at the lens, long and sharp, lit on their tops
  if (u > 0.03 && hit) for (let i = 0; i < 24; i++) {
    const near = i < 6, a = near ? [-2.55, -1.85, -1.0, -0.25, 0.55, -3.0][i] : -2.9 + 4.4 * hash(i + 400), s = outCubic(clamp((u - 0.03) * (near ? 1.25 : 1.7)));
    const v = near ? 420 + 260 * hash(i + 430) : 200 + 520 * hash(i + 430), x = PALM_AT[0] + 190 + Math.cos(a) * (60 + v * s), y = PALM_AT[1] + Math.sin(a) * (50 + v * s * 0.8) + 260 * u * u;
    const r = near ? 24 * (1 + 2.3 * s) * (0.8 + 0.5 * hash(i + 520)) : 17 * (0.6 + 0.8 * hash(i + 520)), turn = i * 1.7 + u * (hash(i + 550) - 0.5) * 7;
    if (u < 0.45) P.line([[x - Math.cos(a) * r * 4, y - Math.sin(a) * r * 4], [x - Math.cos(a) * r * 0.6, y - Math.sin(a) * r * 0.6]], [0, r * 0.6], near ? "#e9e4ff" : "#ffb066", { a1: 0.75 * (1 - u / 0.45), wob: 0 });
    const c = Math.cos(turn), sn = Math.sin(turn), q = [[-1.5, -0.1], [-0.5, -0.8], [0.7, -0.62], [1.6, 0.12], [0.5, 0.72], [-0.8, 0.56]].map(([px, py], j) => { const k = r * (0.8 + 0.45 * hash(i * 7 + j)); return [x + (px * c - py * sn) * k, y + (px * sn + py * c) * k]; });
    facet(P, q, { seed: i + 7, ink: clamp(r * 0.07, 1.6, 7), tones: { dark: "#191327", base: "#362d50", lit: "#665890", hi: "#c3b6f4" } });
    if (near && i % 2 === 0) seam(P, zig(q[0], q[3], 4, r * 0.3, i + 40), r * 0.08, heat);
  }
  // the whole tusk goes with it, turning over, toward the lens
  if (u > 0.14) {
    const g2 = clamp((u - 0.14) / 0.86), x = 430 + 240 * g2, y = 250 - 380 * g2 + 760 * g2 * g2;
    // a solid curved tooth with a dark side, the break splintered at its root; dust and splinters streaming off the path it has taken
    const was = (d) => { const h = clamp(g2 - d); return [430 + 240 * h, 250 - 380 * h + 760 * h * h]; };
    for (const [off, w, col] of [[-30, 14, "#8b7ee0"], [4, 34, "#2f2870"], [34, 10, "#cfc6ff"]]) P.line([0.34, 0.2, 0.08].map((d) => { const [px, py] = was(d); return [px + off, py + off * 0.4]; }), [0, w * 0.6, w], col, { a1: 0.85, wob: 0.8 });
    for (let j = 0; j < 5; j++) { const [px, py] = was(0.07 + 0.05 * j); chip(P, px + 60 * (hash(j + 9) - 0.5), py + 60 * (hash(j + 4) - 0.5), 14 - 2 * j, j + u * 9, j + 3); }
    at(P, x, y, 1.1 + 1.0 * g2, g2 * 4.6 - 0.6, (p) => {
      const q = [[-34, -62, 1], [-10, -52, 1], [6, -66, 1], [18, -46, 1], [36, -58, 1], [34, -10], [20, 32], [-10, 62], [-48, 82, 1], [-26, 46], [-22, 8], [-30, -30]];
      p.fill(q, { col: IVORY.base, ink: INK, inkW: 7, inkV: 1.8, tex: 0.5 });
      p.fill([[36, -58, 1], [34, -10], [20, 32], [-10, 62], [-48, 82, 1], [-8, 44], [12, 4], [16, -40]], { col: IVORY.shade, clip: q });
      p.line([[-20, -44], [-12, -8], [-14, 30], [-30, 60]], [0, 9, 7, 0], IVORY.hi, { clip: q });
      p.fill([[-34, -62, 1], [-10, -52, 1], [6, -66, 1], [18, -46, 1], [36, -58, 1], [20, -30, 1], [0, -38, 1], [-24, -30, 1]], { col: "#6d5246", clip: q });
      p.line([[2, -34], [8, -10], [0, 8]], [3, 2, 0], "#3a2414", { clip: q });
    });
  }
  if (land > 0) {
    // the floor bursts round him: slabs thrown, and dust that rolls out and hangs
    const g3 = outCubic(clamp((u - 0.32) / 0.5));
    for (let i = 0; i < 8; i++) { const x = 900 + 78 * i + 30 * hash(i), y = 778 - 34 * hash(i + 3) - g3 * 70 * hash(i + 6); lumps(P, x + (x - 1190) * 0.45 * g3, y, (30 + 38 * hash(i + 8)) * (0.45 + 0.8 * g3) * (1.3 - 0.5 * u), i + 50, ["#0b0828", "#2f2870", "#5d52ac"]); }
    for (let i = 0; i < 11; i++) { const a = -2.95 + 2.8 * hash(i + 610), v = 190 + 330 * hash(i + 611), q = clamp((u - 0.32) / 0.68); chip(P, 1190 + Math.cos(a) * v * q * 1.6, 720 + Math.sin(a) * v * q * 2.4 + 560 * q * q, 18 + 30 * hash(i + 612), i + q * 6, i + 90); }
  }
}

// the bowl he was driven into, seen from above. part "back": the hole and its far wall; "front": the near wall and broken lip
export function bowl(P, x, y, rx, ry, part, lamp = 1) {
  const ell = (k, a0, a1, n = 24, jag = 0.06, seed = 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n), j = 1 + jag * (hash(seed + i) - 0.5) * 2; return [x + rx * k * j * Math.cos(a), y + ry * k * j * Math.sin(a), i % 2]; });
  const slabs = (a0, a1, n, seed, big) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * ((i + 0.5) / n) + 0.06 * (hash(seed + i) - 0.5), px = x + rx * 1.04 * Math.cos(a), py = y + ry * 1.05 * Math.sin(a), w = big * (0.6 + 0.7 * hash(seed + i + 3)), h = big * (0.35 + 0.85 * hash(seed + i + 9)), o = Math.cos(a); facet(P, [[px - w * 0.9, py + h * 0.2], [px - w * 0.5 + o * h * 0.5, py - h * 0.75], [px + w * 0.45 + o * h * 0.6, py - h * 0.55], [px + w * 0.9, py + h * 0.25], [px + w * 0.1, py + h * 0.55]], { tones: { dark: "#0e0b24", base: "#27215a", lit: "#453b93", hi: "#a89cf0" }, seed: seed + i, ink: 3.6 }); } };
  if (part === "back") {
    // cracks run out from under the lip
    for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283 + 0.2 * hash(i), e = [x + rx * (1.5 + 0.6 * hash(i + 2)) * Math.cos(a), y + ry * (1.5 + 0.6 * hash(i + 2)) * Math.sin(a)]; const q = zig([x + rx * Math.cos(a), y + ry * Math.sin(a)], e, 5, 12, i + 30); P.line(q, [13, 7, 0], "#05030e", { wob: 0 }); if (lamp > 0.05) P.line(q, [4, 2, 0], [1.3 * lamp, 0.45 * lamp, 0.06], { wob: 0 }); }
    slabs(Math.PI * 1.02, Math.PI * 1.98, 13, 41, 34);
    P.fill(ell(1, 0, 6.283, 40, 0.05, 3).slice(0, -1), { col: "#1d1848", ink: "#05030e", inkW: 7, shade: "#100c2e", shadeW: 26 });
    // the far wall, lit, stepping down into the dark
    P.fill([...ell(0.97, Math.PI * 1.04, Math.PI * 1.96, 20, 0.05, 7), ...ell(0.7, Math.PI * 1.9, Math.PI * 1.1, 16, 0.14, 9)], { col: "#3b3284", ink: "#05030e", inkW: 4 });
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + 0.8 * (i / 8)); P.line([[x + rx * 0.95 * Math.cos(a), y + ry * 0.95 * Math.sin(a)], [x + rx * 0.7 * Math.cos(a) + 16 * (hash(i) - 0.5), y + ry * 0.66 * Math.sin(a)]], [6, 0], "#05030e"); }
    P.fill(ell(0.62, 0, 6.283, 30, 0.14, 11).slice(0, -1).map(([px, py]) => [px, py + ry * 0.14]), { col: "#07051a" });
    P.fill(oval(x + rx * 0.08, y + ry * 0.2, rx * 0.5, ry * 0.4, 20), { col: [1.3, 0.4, 0.04], add: 1, soft: 60, a1: 0.4 * lamp, wob: 0 });
    return;
  }
  // the near wall comes up over whatever lies in it, then the broken lip
  P.fill([...ell(1.04, 0, Math.PI, 24, 0.06, 13), ...ell(0.66, Math.PI * 0.86, Math.PI * 0.14, 18, 0.22, 15).map(([px, py, c]) => [px, py + ry * 0.1, c])], { col: "#151037", ink: "#05030e", inkW: 6 });
  P.line(ell(1.0, Math.PI * 0.1, Math.PI * 0.9, 22, 0.05, 13), [0, 8, 8, 0], "#7a6ed0");
  slabs(0.04, Math.PI * 0.96, 11, 71, 44);
  for (let i = 0; i < 26; i++) { const a = hash(i + 500) * 6.283, d = 1.18 + 0.55 * hash(i + 501); chip(P, x + rx * d * Math.cos(a), y + ry * d * Math.sin(a), 5 + 14 * hash(i + 502), i * 2, i + 3); }
}
// the snapped tusk, thick, curved, stuck in the rubble at a slant with its shadow under it
export function tuskDown(P, x, y, k) {
  const m = (q) => q.map(([a, b, c]) => [x + a * k, y + b * k, c]);
  P.fill(oval(x + 20 * k, y + 16 * k, 150 * k, 22 * k, 16), { col: "#04020a", a1: 0.85, soft: 5, wob: 0 });
  const q = m([[-138, 8, 1], [-92, -28], [-30, -66], [48, -86], [108, -82, 1], [96, -62, 1], [126, -54, 1], [100, -38, 1], [114, -20, 1], [56, -30], [2, -20], [-56, 2], [-100, 18]]);
  P.fill(q, { col: "#c7b699", ink: INK, inkW: 6, inkV: 1.6, tex: 0.4, shade: "#7c6765", shadeW: 26 * k });
  P.line(m([[-120, 4], [-60, -34], [20, -68], [92, -72]]), [0, 7 * k, 7 * k, 0], "#f1e6cc", { clip: q });
  P.line(m([[24, -82], [8, -52], [24, -40], [14, -22]]), [0, 5, 3, 0], "#3a2414", { clip: q });
  for (const [a, b] of [[-66, 44], [96, 58], [160, 22]]) chip(P, x + a * k, y + (a === 160 ? -6 : 14) * k, b * k * 0.6, a, a & 7);
}

// shards of a blow, black and white jagged together, a thin accent in them
export function shards(P, x, y, r, a, b, accent, seed = 0) {
  for (const [ring_, col, ink] of [[1, a, b], [0.62, b, a], [0.3, a, a]]) {
    const q = Array.from({ length: 30 }, (_, i) => { const t = (i / 30) * 6.283 + 0.11 * hash(i + seed), d = r * ring_ * (i % 2 ? 0.24 + 0.14 * hash(i + 3 + seed) : 0.55 + 0.9 * hash(i + 7 + seed) * hash(i + 1)); return [x + d * Math.cos(t), y + d * Math.sin(t) * 0.86, 1]; });
    P.fill(q, { col, ink, inkW: 5 * ring_ + 1, wob: 0 });
  }
  for (let i = 0; i < 9; i++) { const t = i * 0.71 + seed, d = r * (1.1 + 0.6 * hash(i + seed)); P.line([[x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.5], [x + Math.cos(t) * d, y + Math.sin(t) * d * 0.86]], [8, 0], accent, { wob: 0 }); }
}
// two flat drawings for a hit: k 0 ink on white, k 1 white on ink. draw(P) is the thing struck; x, y where it was struck
export function impact(P, k, x, y, draw, { pale = "#efeaff", dark = "#0c0616", hot = [2.6, 1.0, 0.2], r = 170 } = {}) {
  const bg = k ? dark : pale, fg = k ? pale : dark;
  full(P, bg);
  rays(P, x, y, fg, k ? 340 : 280, 44, k * 17);
  draw(flat(P, fg, k ? dark : pale));
  shards(P, x, y, k ? r * 1.15 : r, k ? dark : pale, k ? pale : dark, hot, k * 5);
}

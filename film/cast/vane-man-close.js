// Vane close. The kit (a tapered limb for a gloved finger or a sleeve, the glove, the cuff, the near dust) and KEY A, 2.20-3.35 and
// again 14.40-15.50: in the great chair before the clock window, his cheek on two fingers, the elbow on the arm of the chair, the
// crossed knee cut by the frame. seat(F, t) paints the whole picture and returns the look for F.end; needs Hall.load(F).
import { hash, ramp, twos } from "../fx.js";
import { curve, mix } from "../painter.js";
import * as Hall from "./vane-set.js";
import { dial } from "./vane-coat.js";
import { portrait } from "./vane.js";

export const INK = "#04030b", RIM = "#46e6d8";
// soft: a gloved or bare human hand, matte, with fine creases and no metal shine
export const LEATHER = { base: "#2c2533", tip: "#362e3f", dark: "#19141f", core: "#0b080e", lit: "#54485c", spec: "#a08f9e", rim: "#2f9a92", soft: true };
export const CLOTH = { base: "#143e48", tip: "#17444f", dark: "#082129", core: "#03101a", lit: "#24666d", spec: "#6cc8bc", rim: RIM };
export const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
export const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
export const FULL = sharp([[-60, -60], [1340, -60], [1340, 780], [-60, 780]]);
// the sheet point S drawn at (x, y), k times as large
export const at = (x, y, k, S = [742, 250]) => (px, py) => [x + (px - S[0]) * k, y + (py - S[1]) * k, k];

// spine: [x, y, width] down the limb, root first. Two-tone with a darker core on the side away from the light, a lit streak, a rim
export function limb(P, spine, { c = LEATHER, light = [0.55, -0.83], ink = 4, root = 0.16, joints = [], seam = true, rimW = 1, clip } = {}) {
  if (c.soft) { rimW *= 0.45; seam = false; }
  const pts = spine.map(([x, y, w]) => Object.assign([x, y], { w }));
  const s = curve(pts, false, 7), n = s.length - 1;
  const N = s.map((_, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const side = (k, from = 0, to = 1) => s.slice(Math.round(from * n), Math.round(to * n) + 1).map(([x, y, w], j) => { const [nx, ny] = N[j + Math.round(from * n)]; return [x + nx * w * 0.5 * k, y + ny * w * 0.5 * k]; });
  const [ex, ey, ew] = s[n], [nx, ny] = N[n];
  const cap = [1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI, c2 = Math.cos(a), sn = Math.sin(a); return [ex + (nx * c2 + ny * sn) * ew * 0.5, ey + (ny * c2 - nx * sn) * ew * 0.5]; });
  const out = [...side(1), ...cap, ...side(-1).reverse()];
  const mid = N[Math.round(n / 2)], dark = mid[0] * light[0] + mid[1] * light[1] < 0 ? 1 : -1;
  const cl = { clip: out, wob: 0.2 };
  P.fill(out, { col: c.base, col2: c.tip, grad: [s[0][0], s[0][1], ex, ey], ink: INK, inkW: ink, inkV: 0.6, inkFade: root || undefined, tex: 0.3, wob: 0.3, clip });
  P.fill([...side(dark * 1.5), ...side(dark * 0.02).reverse()], { ...cl, col: c.dark });
  P.fill([...side(dark * 1.5), ...side(dark * 0.55).reverse()], { ...cl, col: c.core });
  const w = s[Math.round(n / 2)][2];
  P.fill([...side(-dark * 1.5, 0.06, 0.96), ...side(-dark * 0.56, 0.06, 0.96).reverse()], { ...cl, col: c.lit, a1: 0.9, soft: c.soft ? w * 0.16 : undefined });
  P.line(side(-dark * (c.soft ? 0.46 : 0.7), 0.22, 0.86), [0, c.soft ? w * 0.15 : Math.min(5, w * 0.09), 0], c.spec, { ...cl, a1: c.soft ? 0.34 : 0.85, soft: c.soft ? w * 0.1 : undefined });
  P.line(side(dark * 0.84, 0.05, 1), [0, Math.min(9, w * 0.11) * rimW, Math.min(7, w * 0.09) * rimW, 0], c.rim, cl);
  if (seam && w > 18) P.line(side(dark * 0.3, 0.1, 0.92), [0, 1.3, 1.3, 0], INK, { ...cl, a1: 0.7 });
  // a knuckle: the leather bunched in two creases, the swell over it catching the light
  for (const j of joints) {
    const i = Math.round(j * n), [x, y, wj] = s[i], [mx, my] = N[i], [tx, ty] = [my, -mx], h = wj * 0.5;
    const cross = (d, bow, from, to) => [from, (from + to) / 2, to].map((u, k) => [x + mx * h * u * dark + tx * (d + (k === 1 ? bow : 0)), y + my * h * u * dark + ty * (d + (k === 1 ? bow : 0))]);
    if (c.soft) { for (const [d, from, to, wd] of [[0, -0.55, 0.75, 2.6], [h * 0.2, -0.1, 0.55, 1.7]]) P.line(cross(d, h * 0.22, from, to), [0, wd, 0], INK, cl); continue; }
    P.line(cross(0, h * 0.34, -0.35, 1.05), [0, wj * 0.075, wj * 0.05], INK, cl);
    P.line(cross(h * 0.34, h * 0.26, 0.1, 1.05), [0, wj * 0.05, 0], INK, cl);
    P.line(cross(-h * 0.3, h * 0.3, -0.62, 0.25), [0, wj * 0.07, 0], c.spec, { ...cl, a1: 0.7 });
  }
  return out;
}

// the back of the glove: a shaped pad with its three seams running to the knuckles and the light across the top
export function back(P, q, { knuckles = [], wrist, c = LEATHER, light = [0.55, -0.83] } = {}) {
  const cx = q.reduce((v, p) => v + p[0], 0) / q.length, cy = q.reduce((v, p) => v + p[1], 0) / q.length;
  const shift = (k) => q.map(([x, y]) => [x - light[0] * k, y - light[1] * k]);
  P.fill(q, { col: c.base, ink: INK, inkW: c.soft ? 3.2 : 4, tex: 0.3, wob: 0.3 });
  const cl = { clip: q, wob: 0.2 };
  P.fill(q, { ...cl, col: c.lit, cut: shift(13), soft: c.soft ? 7 : undefined });
  P.fill(shift(34), { ...cl, col: c.dark });
  P.fill(shift(60), { ...cl, col: c.core });
  if (c.soft) {
    // one seam down the middle, and the knuckles as short folds in the leather
    const [x, y] = knuckles[Math.floor(knuckles.length / 2)] ?? [cx, cy];
    const seam = [[mix(wrist[0], x, 0.2), mix(wrist[1], y, 0.2)], [mix(wrist[0], x, 0.6) + 5, mix(wrist[1], y, 0.6)], [mix(wrist[0], x, 0.96), mix(wrist[1], y, 0.96)]];
    P.line(seam, [0, 2.4, 1], INK, cl);
    P.line(seam.map(([u, v]) => [u + 4, v]), [0, 1.4, 0], c.spec, { ...cl, a1: 0.5 });
    for (const [u, v] of knuckles) { P.line([[u - 12, v + 8], [u, v + 1], [u + 11, v + 6]], [0, 2.4, 0], INK, cl); P.line([[u - 9, v - 6], [u + 2, v - 10], [u + 11, v - 5]], [0, 5, 0], c.spec, { ...cl, a1: 0.28, soft: 4 }); }
    P.line(q.slice(0, 4), [0, 3, 2.4, 0], c.rim, cl);
    return;
  }
  for (const [x, y] of knuckles) {
    const mx = wrist[0] + (x - wrist[0]) * 0.34, my = wrist[1] + (y - wrist[1]) * 0.34, l = [[mx, my], [(mx + x) / 2 + (x - cx) * 0.06, (my + y) / 2 + (y - cy) * 0.02], [x, y]];
    P.line(l, [1, 4.4, 2], INK, cl);
    P.line(l.map(([u, v]) => [u + 4, v - 1]), [0, 2.2, 0], c.lit, cl);
    P.line([[x - 13, y + 7], [x + 1, y - 4], [x + 13, y + 3]], [0, 4.6, 0], INK, cl);
    P.line([[x - 9, y + 15], [x + 1, y + 6], [x + 9, y + 11]], [0, 2.6, 0], c.spec, { ...cl, a1: 0.65 });
  }
  P.line(q.slice(0, 4), [0, 5, 4, 0], c.rim, cl);
}

// the glove's wrist and the coat's cuff over it: a strap, the vermilion piping, the dial
export function cuffed(P, wrist, elbow, w, { dialled = true } = {}) {
  const l = Math.hypot(elbow[0] - wrist[0], elbow[1] - wrist[1]) || 1, dx = (elbow[0] - wrist[0]) / l, dy = (elbow[1] - wrist[1]) / l;
  const p = (u, v) => [wrist[0] + dx * u - dy * v * w, wrist[1] + dy * u + dx * v * w];
  const band = [p(0, -0.54), p(-8, 0), p(0, 0.54), p(w * 0.62, 0.66), p(w * 0.55, 0), p(w * 0.62, -0.66)];
  P.fill(band, { col: "#1b515b", col2: "#082128", grad: [...p(0, -0.5), ...p(w * 0.5, 0.5)], hard: 0.55, ink: INK, inkW: 4.4, tex: 0.3, wob: 0.3 });
  P.line([p(3, -0.56), p(-5, 0), p(3, 0.56)], [9, 10, 9], INK);
  P.line([p(3, -0.55), p(-5, 0), p(3, 0.55)], [4.6, 5.4, 4.6], "#e8481f");
  P.line([p(w * 0.34, -0.58), p(w * 0.26, 0), p(w * 0.34, 0.58)], [3, 4, 3], INK, { clip: band });
  P.line([p(12, 0.3), p(w * 0.55, 0.36)], [0, 7, 0], "#4aa0a2", { clip: band, a1: 0.8 });
  if (dialled) dial(P, ...p(w * 0.34, -0.2), w * 0.12);
}

// drifting glass dust and embers close to the lens
export function dust(P, t, { n = 26, k = 1, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), big = hash(i + seed + 5) ** 3, v = 18 + 34 * h;
    const x = ((hash(i + seed + 1) * 1340 + t * (h - 0.5) * 40) % 1340) - 30, y = 750 - ((hash(i + seed + 2) * 780 + t * v) % 780), r = (1.4 + 7 * big) * k;
    const warm = i % 3 === 0;
    P.fill(oval(x, y, r * 1.8, r * 1.8, 10), { col: warm ? [0.55, 0.24, 0.04] : [0.06, 0.4, 0.38], add: 1, soft: r * 2.4, a1: 0.5, wob: 0 });
    P.line([[x - (h - 0.5) * 12, y + r * 3], [x, y]], [0, r * 1.1], warm ? [1.6, 0.9, 0.28] : [0.55, 1.3, 1.25], { wob: 0, a1: big > 0.4 ? 0.55 : 0.95 });
  }
}
// a soft out-of-focus piece of glass at the lens
export function nearGlass(P, x, y, r, a) {
  const c = Math.cos(a), s = Math.sin(a), q = [[-1.3, 0.1], [-0.1, -0.42], [1.2, -0.06], [0.1, 0.4]].map(([u, v]) => [x + r * (u * c - v * s), y + r * (u * s + v * c), 1]);
  P.fill(q, { col: "#0c3a44", col2: "#021016", grad: [x, y - r, x, y + r], a1: 0.85, soft: 9, wob: 0 });
  P.line([q[0], q[1], q[2]], [1, 9, 1], [0.35, 0.95, 0.9], { soft: 6, wob: 0 });
}
// parallel strokes laid across a shadow
export function hatch(P, x, y, n, [dx, dy], [sx, sy], { col = INK, w = 2, clip, a1 = 0.8, seed = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const k = 0.6 + 0.6 * hash(i + seed), X = x + sx * i, Y = y + sy * i;
    P.line([[X, Y], [X + dx * k, Y + dy * k]], [0, w * (0.7 + 0.6 * hash(i * 3 + seed)), 0], col, { clip, a1, wob: 0.2 });
  }
}

// ---- the chair ---------------------------------------------------------------------------------------------------------------------
function post(P, x, top, w, lit) {
  const q = sharp([[x - w / 2, 780], [x - w / 2, top + 74], [x - w * 0.82, top + 66], [x - w * 0.82, top + 44], [x - w * 0.36, top + 40], [x, top - 34], [x + w * 0.36, top + 40], [x + w * 0.82, top + 44], [x + w * 0.82, top + 66], [x + w / 2, top + 74], [x + w / 2, 780]]);
  P.fill(q, { col: "#041218", col2: "#010508", grad: [x + w / 2, top, x - w / 2, top + 400], ink: "#000204", inkW: 5, tex: 0.3, wob: 0.3 });
  P.line([[x + lit * w * 0.42, top + 80], [x + lit * w * 0.42, 720]], [5, 6, 3], "#1f8a85", { clip: q });
  P.line([[x + lit * w * 0.3, top + 34], [x + lit * 2, top - 26]], [4, 0], RIM, { clip: q });
  for (const u of [-0.14, 0.14]) P.line([[x + u * w, top + 96], [x + u * w, 700]], [2, 2], "#0d3a42", { clip: q });
  for (let y = top + 120; y < 700; y += 118) { P.fill(oval(x, y, w * 0.2, w * 0.3, 4), { col: "#010407", ink: "#14575a", inkW: 2 }); }
}
function chairBack(P) {
  const rail = [[330, 372], [446, 318], [556, 300], [660, 236], [764, 300], [886, 318], [1078, 372], [1078, 780, 1], [330, 780, 1]];
  P.fill(rail, { col: "#06171f", col2: "#01070b", grad: [660, 250, 660, 640], ink: "#000204", inkW: 5, tex: 0.35 });
  P.line(rail.slice(0, 7), [3, 4, 5, 6, 5, 4, 3], "#1c7672", { clip: rail });
  P.line(rail.slice(0, 7).map(([x, y]) => [x, y + 22]), [1.5, 2, 2], "#0e3f44", { clip: rail });
  post(P, 318, 188, 50, 1);
  post(P, 1092, 188, 50, -1);
}
// the arm of the chair coming at the lens, its end carved
function armrest(P, x, y, x2, y2) {
  const q = sharp([[x - 14, y - 16], [x2 + 8, y2 - 26], [x2 + 34, y2 + 2], [x2 + 30, y2 + 64], [x - 6, y + 40]]);
  P.fill(q, { col: "#0a2630", col2: "#01080d", grad: [x2, y2 - 26, x2 - 20, y2 + 60], ink: INK, inkW: 5, tex: 0.35, wob: 0.3 });
  P.line([[x, y - 12], [x2 + 4, y2 - 20]], [2, 6], "#3fc4bc", { clip: q });
  P.line([[x, y + 12], [x2 + 14, y2 + 8]], [3, 8], INK, { clip: q });
  P.fill(oval(x2 + 6, y2 + 14, 30, 34), { col: "#10343e", col2: "#02090e", grad: [x2 + 20, y2 - 10, x2 - 10, y2 + 40], ink: INK, inkW: 4 });
  P.line([[x2 - 10, y2 + 2], [x2 + 6, y2 - 12], [x2 + 24, y2]], [0, 5, 0], "#62d0c6");
  P.line(Array.from({ length: 14 }, (_, i) => { const a = i * 0.56, r = 3 + i * 1.3; return [x2 + 6 + r * Math.cos(a), y2 + 16 + r * Math.sin(a)]; }), [0, 3.4, 0], "#1b6a6c");
}

// the same chair with nobody in it: its back, the padded panel, the seat and both arms, lit by the window over it
export function emptyChair(P, { arms = true } = {}) {
  P.fill(oval(704, 270, 290, 270), { col: [0.08, 0.5, 0.46], add: 1, soft: 160, a1: 0.8, wob: 0 });
  chairBack(P);
  // a tall carved back: a pointed crest, a shoulder either side, deep buttoned padding inside the frame
  const frame = [[440, 610, 1], [446, 430], [430, 372], [468, 330], [530, 344], [590, 340], [648, 296], [704, 232, 1], [760, 296], [818, 340], [878, 344], [940, 330], [978, 372], [962, 430], [968, 610, 1]];
  P.fill(frame, { col: "#1b515b", col2: "#06212a", grad: [930, 260, 560, 600], hard: 0.45, ink: "#000204", inkW: 7, tex: 0.4, rim: RIM, rimW: 7, rimDir: [0.6, -0.8] });
  const inner = [[484, 600, 1], [488, 430], [482, 390], [530, 378], [610, 372], [662, 334], [704, 294, 1], [746, 334], [798, 372], [878, 378], [926, 390], [920, 430], [924, 600, 1]];
  P.fill(inner, { col: "#2a7a80", col2: "#08262f", grad: [760, 330, 660, 600], hard: 0.3, ink: INK, inkW: 5, tex: 0.3 });
  for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) P.line([[704 + i * 88 - s * 150, 300], [704 + i * 88 + s * 150, 600]], [3, 3], "#04161d", { clip: inner, wob: 0 });
  for (let r = 0; r < 4; r++) for (let i = -3; i <= 3; i++) { const x = 704 + i * 88 + (r % 2 ? 44 : 0), y = 387 + r * 62; if (Math.abs(x - 704) < 230 && y > 300 + Math.abs(x - 704) * 0.4) { P.fill(oval(x, y, 7, 7, 8), { col: "#03141a", clip: inner }); P.fill(oval(x + 2, y - 2, 2.6, 2.6, 6), { col: "#7fe0d6", clip: inner }); } }
  P.line(frame.slice(1, 14), [2, 4, 5, 5, 4, 5, 6, 8, 6, 5, 4, 3, 2], "#55d0c6", { clip: frame });
  // the crest's rosette and its point, a scroll on each shoulder
  P.fill(sharp([[704, 190], [718, 236], [704, 252], [690, 236]]), { col: "#2a7a80", ink: "#000204", inkW: 5 });
  P.fill(oval(704, 276, 20, 20, 14), { col: "#0a2a33", ink: "#8fe6de", inkW: 3 });
  P.fill(oval(704, 276, 7, 7, 10), { col: "#8fe6de" });
  for (const [x, s] of [[470, 1], [938, -1]]) P.line(Array.from({ length: 16 }, (_, i) => { const a = i * 0.52, r = 26 - i * 1.4; return [x + s * r * Math.cos(a), 362 + r * Math.sin(a)]; }), [3, 7, 0], "#55d0c6", { wob: 0 });
  P.fill(sharp([[420, 586], [988, 586], [1070, 664], [338, 664]]), { col: "#3a979a", col2: "#10434c", grad: [704, 586, 704, 664], ink: INK, inkW: 5, tex: 0.35 });
  P.fill(sharp([[338, 664], [1070, 664], [1056, 726], [352, 726]]), { col: "#0c2d37", col2: "#010a0f", grad: [704, 664, 704, 726], ink: INK, inkW: 5, tex: 0.3 });
  P.line([[338, 664], [704, 665], [1070, 664]], [3, 7, 3], "#c9fbf0");
  for (const x of [380, 1028]) P.fill(sharp([[x - 30, 720], [x + 30, 720], [x + 18, 900], [x - 18, 900]]), { col: "#07202a", ink: "#000204", inkW: 5 });
  if (arms) { curvedArm(P, 452, 500, 272, 544); curvedArm(P, 956, 500, 1136, 544); }
}
// an arm of the empty chair: out of the back frame, dipping, rolled into a scroll, carried on a turned spindle
function curvedArm(P, x, y, x2, y2) {
  const s = Math.sign(x2 - x), mx = (x + x2) / 2;
  const post_ = [[x2 - s * 40, y2 + 10], [x2 - s * 20, y2 + 10], [x2 - s * 27, y2 + 36], [x2 - s * 14, y2 + 66], [x2 - s * 26, y2 + 96], [x2 - s * 20, 668, 1], [x2 - s * 40, 668, 1], [x2 - s * 34, y2 + 96], [x2 - s * 46, y2 + 66], [x2 - s * 33, y2 + 36]];
  P.fill(post_, { col: "#1b515b", col2: "#041a22", grad: [x2, y2 + 60, x2 - s * 60, y2 + 60], ink: "#000204", inkW: 5, rim: RIM, rimW: 4, rimDir: [s, -0.3] });
  const top = [[x, y - 14], [mx, y2 - 2], [x2 - s * 16, y2 - 24], [x2 + s * 18, y2 - 20], [x2 + s * 30, y2 + 4], [x2 + s * 14, y2 + 28], [x2 - s * 8, y2 + 18], [mx, y2 + 24], [x, y + 22]];
  P.fill(top, { col: "#2a7a80", col2: "#06212a", grad: [mx, y2 - 20, mx, y2 + 26], hard: 0.4, ink: "#000204", inkW: 6, tex: 0.3 });
  P.line([[x, y - 8], [mx, y2 + 4], [x2 - s * 14, y2 - 17], [x2 + s * 12, y2 - 14]], [3, 6, 6, 2], "#a8f0e6", { clip: top });
  P.line(Array.from({ length: 12 }, (_, i) => { const a = -1.6 + i * 0.6, r = 20 - i * 1.5; return [x2 + s * (6 + r * Math.cos(a)), y2 + 4 + r * Math.sin(a)]; }), [2, 5, 0], "#02141a", { wob: 0 });
}
// KEY A's chair exactly where he sat in it, with nobody there
function vacant(P) {
  emptyChair(P, { arms: false });
  curvedArm(P, 452, 540, 250, 592);
  curvedArm(P, 956, 540, 1158, 592);
}

// ---- him below the collar ------------------------------------------------------------------------------------------------------------
// the shadow the key leaves across his chest, its core, the folds pulled to the bent arm
function chest(P) {
  const q = sharp([[262, 640], [300, 520], [372, 462], [488, 440], [520, 520], [604, 600], [640, 660], [262, 660]]);
  P.fill(q, { col: "#020c14", a1: 0.74, wob: 0.3 });
  P.fill(sharp([[262, 660], [292, 556], [366, 508], [430, 590], [520, 660]]), { col: "#01060b", a1: 0.85, wob: 0.3 });
  for (const f of [[[520, 470], [470, 540], [380, 572]], [[560, 530], [520, 590], [440, 616]], [[800, 486], [846, 536], [930, 552]], [[760, 540], [790, 590], [880, 610]]]) {
    P.fill(sharp([f[0], f[1], f[2], [f[1][0] - 6, f[1][1] + 24]]), { col: "#020b12", a1: 0.85, wob: 0.3 });
    P.line(f, [0, 7, 0], INK);
    P.line(f.map(([x, y]) => [x + 1, y - 7]), [0, 3.2, 0], "#4fb4ac", { a1: 0.85 });
  }
  hatch(P, 322, 532, 13, [30, -28], [11, 6], { col: "#000205", w: 2.6 });
  hatch(P, 858, 470, 9, [-6, 30], [10, 6], { col: "#5cc2b6", w: 1.6, a1: 0.55 });
}
function lap(P) {
  const q = [[396, 570], [640, 600], [928, 562], [962, 660], [1000, 780, 1], [370, 780, 1]];
  P.fill(q, { col: "#0e343d", col2: "#04141a", grad: [880, 600, 600, 740], ink: INK, inkW: 4.6, tex: 0.3 });
  const on = { clip: q, wob: 0.3 };
  P.fill(sharp([[380, 560], [600, 610], [650, 700], [610, 780], [360, 780]]), { ...on, col: "#020c13", a1: 0.85 });
  P.fill(sharp([[790, 640], [920, 588], [944, 660], [836, 720]]), { ...on, col: "#1d565e" });
  const sash = [[398, 556, 1], [500, 596], [640, 614], [790, 588], [924, 544, 1], [938, 592, 1], [800, 644], [644, 668], [500, 644], [400, 606, 1]];
  P.fill(sash, { col: "#07131c", col2: "#163945", grad: [420, 610, 920, 550], ink: INK, inkW: 4, tex: 0.3 });
  P.line([[400, 560], [500, 598], [640, 616], [790, 590], [922, 548]], [2, 4, 4.4, 4, 3], "#55bcb4");
  for (const f of [[[470, 590], [540, 626], [640, 634]], [[900, 566], [816, 618], [720, 632]], [[560, 616], [610, 642], [668, 648]]]) { P.line(f, [0, 6, 0], INK, { clip: sash }); P.line(f.map(([x, y]) => [x, y - 6]), [0, 2.4, 0], "#3f9a96", { clip: sash }); }
  P.line([[708, 648], [696, 710], [716, 780]], [10, 12, 14], INK, on);
  P.line([[708, 648], [696, 710], [716, 780]], [5, 6, 7], "#d03a1c", on);
  dial(P, 700, 620, 21);
  hatch(P, 790, 690, 12, [24, -30], [11, -3], { clip: q, col: "#3f8c90", w: 1.8, a1: 0.6 });
}
const TROUSER = { base: "#172936", tip: "#132230", dark: "#08121b", core: "#02070c", lit: "#2a4c5e", spec: "#76b0bc", rim: RIM };
// the leg laid over the other: the thigh coming across from the hip, the knee lit along its top and cut by the frame below
function knee(P) {
  P.fill(oval(520, 700, 190, 90), { col: "#010509", a1: 0.85, soft: 26, wob: 0 });
  limb(P, [[850, 850, 190], [686, 742, 164], [586, 692, 150], [506, 658, 168]], { c: TROUSER, light: [0.25, -0.97], ink: 6, seam: false, root: 0.4, rimW: 0 });
  limb(P, [[506, 658, 168], [478, 730, 122], [462, 830, 110]], { c: TROUSER, light: [1, -0.1], ink: 6, root: 0.5, seam: false });
  // the window's light over the cap of the knee and back along the thigh
  const top = [[428, 652], [446, 602], [494, 574], [552, 582], [610, 626], [700, 660], [846, 750]];
  P.line(top.map(([x, y]) => [x + 3, y + 14]), [0, 16, 22, 20, 16, 10, 0], "#4f8494");
  P.line(top.slice(0, 4), [2, 6, 7, 0], [0.45, 1.15, 1.08]);
  P.line(top.slice(4).map(([x, y]) => [x - 8, y]), [0, 6, 0], [0.45, 1.15, 1.08]);
  // the pressed crease over the cap, and the cloth gathered behind it
  P.line([[470, 586], [512, 630], [560, 648], [690, 690], [800, 770]], [0, 7, 6, 5, 0], INK);
  P.line([[480, 584], [520, 622], [566, 638], [690, 678]], [0, 2.6, 2.6, 0], "#5cc2b6");
  for (const g of [[[604, 634], [630, 668], [622, 700]], [[636, 650], [668, 676], [676, 704]], [[498, 668], [526, 690], [530, 724]]]) { P.line(g, [0, 8, 0], INK); P.line(g.map(([x, y]) => [x + 9, y - 2]), [0, 2.6, 0], "#4fb4ac", { a1: 0.85 }); }
  hatch(P, 470, 634, 8, [13, -15], [15, 12], { col: "#5cc2b6", w: 1.6, a1: 0.6 });
  P.line([[448, 630], [500, 676], [582, 684], [660, 732]], [0, 10, 7, 0], INK);
  P.line([[470, 602], [506, 596], [548, 620]], [0, 4, 0], "#8fd8d4");
  P.line([[446, 672], [484, 716], [552, 726]], [0, 8, 0], INK);
  P.line([[576, 640], [592, 680], [584, 712]], [0, 6, 0], INK);
  hatch(P, 544, 718, 11, [-18, 30], [13, 5], { col: "#000204", w: 2.6 });
  const flap = [[596, 624, 1], [704, 650], [900, 690], [996, 780, 1], [770, 780, 1], [690, 706]];
  P.fill(flap, { col: "#1a5560", col2: "#05161c", grad: [820, 660, 760, 760], ink: INK, inkW: 4.4, tex: 0.3 });
  const red = [[596, 624, 1], [690, 706], [770, 780, 1], [690, 780, 1], [640, 714], [612, 660]];
  P.fill(red, { col: "#ff5c30", col2: "#7a180f", grad: [600, 630, 740, 780], ink: INK, inkW: 3.4 });
  P.line([[600, 624], [706, 650], [898, 692], [992, 778]], [2, 5, 4, 2], "#5fd0c8");
  P.line([[622, 656], [660, 716], [720, 780]], [0, 9, 7], "#5c110c", { clip: red });
  P.line([[640, 660], [730, 690], [820, 750]], [0, 7, 0], INK, { clip: flap });
}

// the left hand hung off the carved end of the chair, the fingers slack
function restHand(P) {
  const d = (q, o) => limb(P, q.map(([x, y, w]) => [x - 228, y - 18, w]), o);
  d([[506, 612, 54], [470, 640, 44], [462, 656, 38], [456, 688, 30], [460, 708, 22]], { joints: [0.34, 0.68], light: [-0.6, -0.8] });
  back(P, [[252, 546], [276, 576], [262, 620], [220, 640], [182, 624], [184, 586], [210, 554]], { knuckles: [[232, 622], [204, 618], [188, 598]], wrist: [270, 550] });
  d([[462, 640, 46], [444, 684, 39], [442, 698, 34], [434, 730, 28], [438, 752, 21]], { joints: [0.4, 0.72] });
  d([[432, 638, 46], [406, 674, 39], [402, 688, 34], [396, 720, 28], [402, 742, 21]], { joints: [0.4, 0.72] });
  d([[416, 618, 40], [388, 642, 35], [382, 656, 31], [378, 686, 25], [386, 704, 19]], { joints: [0.4, 0.72] });
  cuffed(P, [262, 574], [330, 544], 82);
}

// ---- the hand that carries his cheek ---------------------------------------------------------------------------------------------------
function cheekHand(P, lift) {
  const up = (q) => q.map(([x, y, w]) => [x, y + lift, w]);
  const d = (q, o) => limb(P, up(q), o);
  // the thumb goes in under the jaw
  d([[876, 466, 68], [838, 446, 52], [818, 428, 44], [782, 402, 34], [756, 392, 23]], { joints: [0.5], light: [-0.3, -0.95] });
  // middle, then index before it: up the cheek to the temple
  d([[852, 390, 48], [822, 340, 40], [813, 322, 36], [791, 277, 31], [786, 263, 28], [777, 237, 21]], { joints: [0.34, 0.68] });
  d([[824, 378, 50], [793, 326, 42], [782, 308, 38], [760, 262, 32], [755, 250, 29], [748, 219, 21]], { joints: [0.34, 0.68] });
  back(P, up([[846, 480], [828, 442], [804, 366], [816, 342], [846, 344], [876, 364], [908, 396], [928, 444], [922, 490], [884, 498]]), { knuckles: up([[824, 358], [854, 364], [880, 386], [902, 410]]), wrist: [890, 494 + lift] });
  // ring and little folded into the palm, one under the other
  d([[890, 392, 46], [846, 380, 42], [826, 376, 39], [806, 394, 31], [806, 410, 24]], { joints: [0.45], light: [0.2, -1] });
  d([[908, 428, 42], [870, 419, 38], [852, 416, 35], [832, 432, 27], [832, 446, 21]], { joints: [0.45], light: [0.2, -1] });
}

function arm(P, lift) {
  // upper arm behind, forearm standing on the elbow
  limb(P, [[912, 446, 138], [972, 546, 126], [1008, 626, 122]], { c: CLOTH, ink: 5, root: 0.5, seam: false });
  limb(P, [[1014, 628, 124], [956, 556, 112], [896, 478 + lift, 80]], { c: CLOTH, ink: 5, light: [0.9, -0.45], root: 0 });
  const shade = (q) => P.fill(sharp(q), { col: "#020b12", a1: 0.8, wob: 0.3 });
  shade([[962, 510], [1000, 550], [1040, 610], [1042, 652], [1000, 616], [978, 570]]);
  shade([[900, 492], [928, 540], [970, 596], [996, 638], [948, 610], [912, 556]]);
  shade([[928, 420], [950, 450], [930, 500], [914, 470]]);
  P.line([[956, 470], [980, 516], [966, 548]], [0, 7, 0], INK);
  P.line([[964, 610], [994, 592], [1044, 608]], [0, 10, 0], INK);
  P.line([[944, 586], [970, 562], [1010, 564]], [0, 8, 0], INK);
  P.line([[942, 576], [972, 552], [1008, 552]], [0, 3.4, 0], "#6cc8bc");
  P.line([[916, 530], [942, 524], [972, 500]], [0, 6, 0], INK);
  hatch(P, 978, 620, 8, [-14, -28], [9, 3], { col: INK, w: 2.4 });
}

// the man and his chair on the sheet. o: the face. lift: the hand and the head, a px of breath
export function seated(P, t, o = {}) {
  const d = twos(t), lift = o.lift ?? 0;
  P.fill(oval(660, 250, 260, 250), { col: [0.08, 0.5, 0.46], add: 1, soft: 150, a1: 0.75, wob: 0 });
  chairBack(P);
  armrest(P, 430, 578, 236, 600);
  limb(P, [[466, 446, 142], [392, 492, 124], [350, 540, 106]], { c: CLOTH, ink: 5, light: [0.5, -0.8], root: 0.5, seam: false });
  limb(P, [[352, 544, 108], [308, 566, 90], [268, 576, 78]], { c: CLOTH, ink: 5, root: 0 });
  P.line([[330, 512], [356, 548], [398, 562]], [0, 8, 0], INK);
  P.line([[322, 524], [342, 556], [372, 574]], [0, 3.4, 0], "#6cc8bc");
  P.with((x, y) => [x, y + lift], () => P.with(at(664, 232, 0.645), () => portrait(P, { t: d, hand: false, yaw: -0.17, pitch: 0.12, roll: 0.14, lid: 0.7, brow: 1, smirk: 0.5, look: [-4, 1], detail: true, rimK: 1.5, wind: 0.14, ...o })));
  chest(P);
  lap(P);
  knee(P);
  restHand(P);
  armrest(P, 896, 662, 1128, 668);
  P.line([[900, 648], [1010, 643], [1136, 643]], [2, 7, 5], "#62d0c6");
  P.fill(oval(1008, 668, 104, 24), { col: "#000205", a1: 0.9, soft: 8, wob: 0 });
  arm(P, lift);
  // the fingers press into the fur
  P.fill(oval(766, 285 + lift, 22, 70), { col: "#0a1330", a1: 0.6, soft: 12, wob: 0 });
  cheekHand(P, lift);
  cuffed(P, [890, 476 + lift], [962, 570], 86);
}

function near(P, t) {
  // a chain and a broken edge of glass close to the lens, out of focus
  for (let i = 0, y = -30; i < 14; i++, y += 44) {
    const x = 92 + 6 * Math.sin(t * 0.9) * (i / 14), w = i % 2 ? 7 : 19;
    P.line(Array.from({ length: 12 }, (_, k) => [x + w * Math.cos(k * 0.5712), y + 29 * Math.sin(k * 0.5712)]), Array(12).fill(i % 2 ? 12 : 10), "#010407", { soft: 3, wob: 0 });
    if (!(i % 2)) P.line([[x + 17, y - 12], [x + 15, y + 14]], [0, 4, 0], "#1f8a86", { soft: 3, wob: 0 });
  }
  nearGlass(P, 1236, 74, 92, 0.9);
  nearGlass(P, 1214, 300, 34, -0.7);
  nearGlass(P, 72, 730, 78, 0.3);
  nearGlass(P, 1262, 610, 96, -0.9);
}

// u 0..1: the slow push
export function seatPicture(F, t, { u = 0, count = 144, face, empty } = {}) {
  const d = twos(t), view = Hall.seatShot(0.3 + 0.4 * u);
  Hall.hall(F, t, { view, count, etch: 1, shaft: 1, soft: 1.7 });
  F.sky("MIST", { t, a: "#0f4a55", aa: 0.3, b: [0, 0, 470, 1.1], blend: "over" });
  const cam = { x: mix(640, 668, u), y: mix(360, 330, u), zoom: mix(1, 1.075, u) };
  F.cels((P) => (empty ? vacant(P) : seated(P, t, { lift: 1.6 * Math.round(Math.sin(d * 2.1)), ...face })), cam);
  F.cels((P) => { near(P, d); dust(P, d, { n: 34 }); });
  return { bloom: 0.55, vig: 0.55, grain: 0.03, fringe: 0.003 };
}
export function seat(F, t) {
  const again = t > 8, u = again ? ramp(14.4, 15.5, t) : ramp(2.2, 3.35, t);
  F.jolt = [0, 0];
  return seatPicture(F, t, { u: u * (2 - u) * 0.6 + u * 0.4, count: again ? 112 : 144, face: again && t > 15.1 ? { smirk: 0.85, lid: 0.62 } : undefined });
}

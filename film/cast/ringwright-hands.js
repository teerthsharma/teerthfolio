// The Ringwright's hands and limbs: the tapered ribbon everything long is cut from, and the half-ring each hand makes.
import { curve, mix } from "../painter.js";
import { CX, flip } from "./seal-head.js";

export const INK = "#0b1220";
export const COAT = { lit: "#4fe0c8", base: "#16998f", dark: "#0b5a5c", deep: "#052d33" }; // the teal mantle
export const ROBE = { lit: "#2c4038", base: "#152420", dark: "#0a1412", deep: "#040a09" }; // green-black under it
export const IVORY = { lit: "#fff4dc", base: "#e6d2ae", dark: "#a78d78" };
export const BRASS = { lit: "#ffe7a3", base: "#d99c31", dark: "#7b4a15" };
const SKIN = { lit: "#a8a1a2", base: "#8a8488", dark: "#5c5663", nail: "#cfc3c4" };

// a closed outline round a spine, as wide at each point as `w` says
export function ribbon(spine, w, o = {}) {
  const c = curve(spine, false, o.step ?? 20), L = [], R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const u = (i / (c.length - 1)) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(u)), h = mix(w[k], w[k + 1], u - k) / 2;
    const nx = (-(b[1] - a[1]) / l) * h, ny = ((b[0] - a[0]) / l) * h;
    L.push([p[0] + nx, p[1] + ny]); R.push([p[0] - nx, p[1] - ny]);
  });
  for (const q of [L[0], R[0], L[L.length - 1], R[R.length - 1]]) q.push(1);
  return [...L, ...R.reverse()];
}

export function hoop(P, x, y, rx, ry, w, o = {}) {
  const q = Array.from({ length: 13 }, (_, i) => [x + rx * Math.cos((i / 12) * 6.283), y + ry * Math.sin((i / 12) * 6.283)]);
  P.line(q, [w + 3.4, w + 3.4], INK, o);
  P.line(q, [w, w], BRASS.base, o);
  P.line(q.slice(6, 11), [0, w * 0.45, 0], BRASS.lit, o);
}

// the left hand, palm at (540, 560): index over, thumb under, three fingers fanned out. Two of them frame the ring.
export function cHand(P, o = {}) {
  const s = { ink: INK, inkW: o.inkW ?? 2.4, inkV: 0.6, tex: 0.2, rim: o.rim, rimW: 4, rimDir: [-0.8, -0.6] };
  const digit = (spine, w, nail) => {
    const q = ribbon(spine, w);
    P.fill(q, { ...s, col: SKIN.base, shade: SKIN.dark, shadeW: 13, light: [0.2, -1] });
    P.line(spine.map(([x, y]) => [x - 1, y - w[0] * 0.2]), [0, 3.2, 0], SKIN.lit, { clip: q, a1: 0.9 });
    const [a, b] = [spine[1], spine[2]], d = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.571;
    for (const k of [-3, 3]) P.line([[a[0] + k - 11 * Math.cos(d), a[1] - 11 * Math.sin(d)], [a[0] + k + 11 * Math.cos(d), a[1] + 11 * Math.sin(d)]], [0, 1.6, 0], INK, { clip: q, a1: 0.7 });
    if (nail) { const [e, f] = [spine[spine.length - 1], spine[spine.length - 2]], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, ux = (e[0] - f[0]) / l, uy = (e[1] - f[1]) / l; P.fill(ribbon([[e[0] - ux * 17, e[1] - uy * 17], [e[0] - ux * 8, e[1] - uy * 8], [e[0] - ux, e[1] - uy]], [8, 11, 6]), { col: SKIN.nail, ink: INK, inkW: 1.3, inkV: 0.2, clip: q }); }
  };
  // three fingers fanned out behind the circle, outermost first; round a half-ring they close on it instead
  if (!o.halves) {
    digit([[526, 540], [502, 494], [482, 466], [478, 436]], [52, 46, 38, 23], true);
    digit([[522, 572], [482, 552], [456, 540], [438, 516]], [52, 46, 36, 22], true);
    digit([[524, 604], [482, 606], [458, 610], [434, 598]], [48, 42, 34, 20], true);
  }
  const palm = [[470, 640], [488, 588], [500, 530], [525, 492], [560, 488], [570, 520], [556, 556], [560, 590], [584, 614], [560, 636], [524, 644], [508, 668]];
  P.fill(palm, { ...s, col: SKIN.base, shade: SKIN.dark, shadeW: 26, light: [0.1, -1] });
  P.line([[528, 502], [534, 540], [552, 574]], [0, 2.4, 0], INK, { clip: palm }); P.line([[506, 560], [530, 590], [556, 604]], [0, 2, 0], INK, { clip: palm, a1: 0.8 });
  // index over and thumb under frame the ring; a hand that holds a half-ring is a fist round it
  if (!o.halves) {
    digit([[530, 524], [545, 478], [584, 448], [636, 440]], [48, 36, 29, 18], true);
    digit([[520, 612], [556, 644], [592, 656], [636, 648]], [52, 40, 30, 19], true);
    return;
  }
  o.ring?.();
  for (const [y, k] of [[608, 0.84], [578, 0.95], [546, 1]]) digit([[546, y - 2], [506, y - 16], [474, y - 8], [478, y + 14]], [36 * k, 36 * k, 30 * k, 18 * k]);
  digit([[540, 520], [512, 502], [486, 500], [464, 516]], [40, 34, 28, 18], true);
}

// sleeve to the elbow, wrapped forearm to the wrist, a brass cuff: shoulder, elbow, wrist
export function arm(P, [a, b, c], o = {}) {
  const k = o.k ?? 1, s = { ink: INK, inkW: 3, inkV: 0.6, tex: 0.3, rim: o.rim, rimW: 7, rimDir: o.rimDir ?? [-0.8, -0.6] };
  const m = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  const fore = ribbon([m(b, c, -0.05), m(b, c, 0.45), c], [74 * k, 66 * k, 46 * k]);
  P.fill(fore, { ...s, col: IVORY.base, shade: IVORY.dark, shadeW: 24, light: [0, -1] });
  for (let i = 0; i < 6; i++) { const u = 0.16 + i * 0.14, p = m(b, c, u), q = m(b, c, u + 0.11), nx = -(c[1] - b[1]), ny = c[0] - b[0], l = Math.hypot(nx, ny) || 1; P.line([[p[0] + (nx / l) * 50 * k, p[1] + (ny / l) * 50 * k], m(p, q, 0.5), [q[0] - (nx / l) * 50 * k, q[1] - (ny / l) * 50 * k]], [2.4, 3, 2.4], IVORY.dark, { clip: fore }); }
  // narrow at the shoulder, belled at the elbow, lined in the mantle's teal
  const sleeve = ribbon([m(a, b, -0.03), m(a, b, 0.18), m(a, b, 0.47), m(a, b, 0.76), m(a, b, 1.08)], [0, 70 * k, 82 * k, 108 * k, 124 * k]);
  P.fill(sleeve, { ...s, col: ROBE.lit, col2: ROBE.base, grad: [...a, ...b], shade: ROBE.dark, shadeW: 30 * k });
  P.line([m(a, b, 0.12), m(a, b, 0.58), m(a, b, 0.96)], [0, 13 * k, 0], ROBE.deep, { clip: sleeve });
  P.line([m(a, b, 0.34), m(a, b, 0.66), m(a, b, 0.84)].map(([x, y]) => [x + 24 * k, y + 6 * k]), [0, 7 * k, 0], INK, { clip: sleeve });
  P.line([m(a, b, 0.08), m(a, b, 0.45), m(a, b, 0.82)].map(([x, y]) => [x - 24 * k, y - 8 * k]), [0, 7 * k, 0], "#4d6a5c", { clip: sleeve });
  const n = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.571, l = m(a, b, 0.9);
  P.line([[l[0] - 70 * k * Math.cos(n), l[1] - 70 * k * Math.sin(n)], [l[0] + 70 * k * Math.cos(n), l[1] + 70 * k * Math.sin(n)]], [22 * k, 22 * k], COAT.base, { clip: sleeve });
  const d = Math.atan2(b[1] - a[1], b[0] - a[0]) + 1.571, e = m(a, b, 1.03), band = (w, col, ow) => P.line([[e[0] - 53 * k * Math.cos(d), e[1] - 53 * k * Math.sin(d)], [e[0] + (b[0] - a[0]) * 0.04, e[1] + (b[1] - a[1]) * 0.04], [e[0] + 53 * k * Math.cos(d), e[1] + 53 * k * Math.sin(d)]], [w * k, w * k * ow], col);
  band(22, INK, 1); band(17, IVORY.lit, 1);
  hoop(P, c[0], c[1], 27 * k, 16 * k, 8 * k);
}

export function fist(P, [x, y], o = {}) {
  const q = [[x - 34, y - 6], [x - 20, y - 26], [x + 8, y - 28], [x + 34, y - 14], [x + 40, y + 18], [x + 26, y + 46], [x - 6, y + 52], [x - 30, y + 30]];
  P.fill(q, { col: SKIN.base, shade: SKIN.dark, shadeW: 18, ink: INK, inkW: 2.6, rim: o.rim, rimW: 4 });
  for (const i of [0, 1, 2]) P.line([[x - 14 + i * 17, y + 14], [x - 10 + i * 17, y + 36], [x - 13 + i * 16, y + 50]], [0, 2.4, 1], INK, { clip: q });
  P.line([[x - 30, y + 2], [x - 4, y + 12], [x + 36, y + 6]], [0, 3, 0], INK, { clip: q });
}

// one of the two brass half-rings. side -1 bows left, 1 bows right; together at one centre they close. tilt squashes its width.
export function halfRing(P, { x = 640, y = 546, r = 140, side = -1, tilt = 1, t = 0, z } = {}) {
  const at = (u, k = 1) => { const a = 1.571 + u * 3.1416; return [x - side * Math.cos(a) * r * k * tilt, y + Math.sin(a) * r * k]; };
  const along = (u0, u1, k, n = 11) => Array.from({ length: n }, (_, i) => at(u0 + ((u1 - u0) * i) / (n - 1), k));
  const q = ribbon(along(0, 1, 1), [0, r * 0.25, r * 0.3, r * 0.25, 0]);
  P.line(along(0.03, 0.97, 1), [0, r * 0.45, 0], [0.9, 0.55, 0.12], { z, add: 1, soft: r * 0.16, a1: 0.45, wob: 0 });
  P.fill(q, { z, col: BRASS.dark, col2: BRASS.base, grad: [x, y + r, x, y - r], ink: INK, inkW: 3, rim: "#fff0c0", rimW: 6, rimDir: [-0.7, -0.7] });
  P.line(along(0.05, 0.95, 1.05), [0, r * 0.035, 0], BRASS.lit, { z, clip: q, wob: 0 });
  for (let i = 1; i < 12; i++) { const u = i / 12, v = 0.012 + 0.008 * Math.sin(i * 2.7 + t * 4); P.line([at(u - v, 0.96), at(u + v, 0.96)], [r * 0.04, r * 0.04], [0.6, 2.1, 1.8], { z, clip: q, wob: 0 }); }
  for (const u of [0.015, 0.985]) P.fill(Array.from({ length: 8 }, (_, i) => { const [cx, cy] = at(u, 1), a = (i / 8) * 6.283, k = i % 2 ? r * 0.03 : r * 0.1; return [cx + k * Math.cos(a), cy + k * Math.sin(a), 1]; }), { z, col: [2.4, 2, 1.1], wob: 0 });
}

// the sign: both hands round one circle. apart pulls them open; close lights the circle; halves 1 gives each hand a half-ring.
export function sign(P, o = {}) {
  const { apart = 0, close = 0, halves = 0, t = 0 } = o;
  const circle = (r) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 6.283 * close - 1.571 + t * 0.6; return [CX + r * Math.cos(a), 546 + r * Math.sin(a)]; });
  // the window the hands frame, dark so the lit ring reads
  if (close > 0 && apart < 30) P.fill(Array.from({ length: 20 }, (_, i) => [CX + 72 * Math.cos((i / 20) * 6.283), 546 + 72 * Math.sin((i / 20) * 6.283)]), { col: "#02211e", a1: 0.92 });
  for (const side of [-1, 1]) P.with((x, y) => [x + side * apart, y + apart * 0.45], () => {
    const m = side < 0 ? (p) => p : flip;
    // the half-ring goes through the grip: over the palm, under the fingers that hold it
    const held = halves ? () => halfRing(P, { r: 154, side: -1, t }) : undefined; // drawn inside the hand's mirror already
    // the shoulder stays on the body while the hand travels
    P.with((x, y) => [m([[x, y]])[0][0], y], () => { arm(P, [[432 + apart, 440 - apart * 0.45], [322 + apart * 0.55, 650 - apart * 0.25], [492, 650]], { rim: side < 0 ? o.rim : "#ffa45a", rimDir: [-0.8, -0.6], k: 0.94 }); cHand(P, { ...o, halves, ring: held }); });
  });
  if (close <= 0) return;
  P.line(circle(70), [30, 30], [0.2, 1.3, 1.1], { add: 1, soft: 16, a1: 0.55, wob: 0 });
  P.line(circle(70), [6, 6], [1.5, 2.4, 2.2], { wob: 0 });
  P.line(circle(52), [2.4, 2.4], [2.4, 1.6, 0.45], { wob: 0 });
  P.line(circle(30), [1.6, 1.6], [0.9, 2, 1.8], { wob: 0 });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 - t * 1.4; if (i / 18 < close) { P.line([[CX + 56 * Math.cos(a), 546 + 56 * Math.sin(a)], [CX + 65 * Math.cos(a), 546 + 65 * Math.sin(a)]], [3.4, 3.4], [1.6, 2.4, 2.2], { wob: 0 }); P.line([[CX + 36 * Math.cos(-a), 546 + 36 * Math.sin(-a)], [CX + 45 * Math.cos(-a + 0.09), 546 + 45 * Math.sin(-a + 0.09)]], [2.6, 2.6], [2.2, 1.6, 0.6], { wob: 0 }); } }
}

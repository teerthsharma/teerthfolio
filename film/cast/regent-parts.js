// The Tidelight Regent's palette and the shapes he is built from. Only white, gold and coral on black: no film shares it.
import { curve, mix } from "../painter.js";

export const INK = "#0a0407";
export const GOLD = { base: "#d99a22", lit: "#ffe08a", dark: "#7a430a", deep: "#3a1c05" };
export const CORAL = { lit: "#ff9a80", base: "#ee4f4c", dark: "#9c1f38", deep: "#4a0a1e" };
export const ROBE = { base: "#150b11", lit: "#3a1a26", dark: "#060205" };
export const MANE = { lit: "#fffaf0", mid: "#f5e2d0", dark: "#d9a795", deep: "#7a3040" };
// the pup's own white and its blue-grey shadow: the Regent is the same animal
export const FUR = { base: "#ded6de", dark: "#939dba" };
export const RIM = CORAL.lit;
export const GLOW = [2.4, 1.55, 0.45];
export const WHITE = [2.6, 2.4, 2.0];

const lerp = (W, u) => { const v = u * (W.length - 1), k = Math.min(W.length - 2, Math.floor(v)); return mix(W[k], W[k + 1], v - k); };
// a closed outline round a spine, W = widths spread along it; a width of 0 is a point
export function ribbon(spine, W) {
  const c = curve(spine, false, 15), n = c.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = lerp(W, i / (n - 1)) / 2;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, end = i === 0 || i === n - 1 ? 1 : 0;
    L.push([c[i][0] + nx * w, c[i][1] + ny * w, end]);
    if (w > 0.5) R.push([c[i][0] - nx * w, c[i][1] - ny * w, end]);
  }
  return [...L, ...R.reverse()];
}
export const arc = (x, y, rx, ry, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
export const ring = (x, y, r, ry = r, n = 16) => arc(x, y, r, ry, 0, 6.2832 * (1 - 1 / n), n - 1);
export const mirror = (pts) => pts.map((p) => [1280 - p[0], ...p.slice(1)]);

// a line of focused light: wide gold halo, gold body, white-hot core. w is the body's half width, o.k its strength
export function beam(P, pts, w, o = {}) {
  const k = o.k ?? 1;
  P.line(pts, [0, w * 6, w * 6, 0], GLOW, { ...o, add: 1, soft: w * 2.6, a1: 0.3 * k, wob: 0 });
  P.line(pts, [0, w * 1.8, w * 1.8, 0], GLOW, { ...o, a1: k, wob: 0 });
  P.line(pts, [0, w * 0.8, w * 0.8, 0], WHITE, { ...o, a1: k, wob: 0 });
}
export const glow = (P, x, y, r, a = 0.5, col = GLOW, o = {}) => P.fill(ring(x, y, r), { ...o, col, add: 1, soft: r * 0.9, a1: a, wob: 0 });
// a four-pointed glint
export function glint(P, x, y, r, o = {}) {
  glow(P, x, y, r * 0.9, 0.45, GLOW, o);
  const s = [[x, y - r, 1], [x + r * 0.12, y - r * 0.12, 1], [x + r * 1.5, y, 1], [x + r * 0.12, y + r * 0.12, 1], [x, y + r, 1], [x - r * 0.12, y + r * 0.12, 1], [x - r * 1.5, y, 1], [x - r * 0.12, y - r * 0.12, 1]];
  P.fill(s, { ...o, col: WHITE, wob: 0, step: 40 });
}

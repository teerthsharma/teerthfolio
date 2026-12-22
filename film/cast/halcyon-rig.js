// What every part of HALCYON is built from: the palette, ribbons with a width along a spine, and a pen that keeps the ink readable
// when a figure is drawn small or prints it as one flat colour for an after-image.
import { curve, mix, mixc } from "../painter.js";

export const INK = "#2b0f31";
export const HAIR = { lit: "#f9f3f7", mid: "#d3c1e0", dark: "#a78fc0", deep: "#77609a", pink: "#ffc2df", ink: "#452050" };
export const GI = { base: "#722b63", lit: "#a2478a", dark: "#4a1a49", deep: "#2b0b2e", edge: "#d46cad" };
export const ROPE = { base: "#f6f0ee", shade: "#bfaec6" };
export const WRAP = { base: "#efe6e3", shade: "#b6a2b8", line: "#83688a" };
export const FUR = { base: "#f4ebe6", lit: "#fffaf6", shade: "#ab9bbb", pale: "#fffaf7" };

// a ribbon along a spine, its width spread evenly along it (0 is a sharp tip)
// round: close the far end with a half circle (a fingertip)
export function tube(spine, widths, step = 9, round = false) {
  const c = curve(spine, false, step), len = [0];
  for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const L = len[len.length - 1] || 1, left = [], right = [];
  c.forEach((p, i) => {
    const u = (len[i] / L) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(u)), w = mix(widths[k], widths[k + 1], u - k) / 2;
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    if (w < 0.5) return left.push([p[0], p[1], 1]);
    const end = i === 0 || i === c.length - 1 ? 1 : 0;
    left.push([p[0] + nx * w, p[1] + ny * w, end]);
    right.push([p[0] - nx * w, p[1] - ny * w, end]);
  });
  if (round) {
    const b = c[c.length - 1], a = c[c.length - 3] ?? c[0], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, r = widths[widths.length - 1] / 2;
    left.pop(); right.pop();
    for (let i = 0; i <= 6; i++) { const t = (i / 6) * Math.PI, side = Math.cos(t) * r, out = Math.sin(t) * r; left.push([b[0] - uy * side + ux * out, b[1] + ux * side + uy * out]); }
  }
  return [...left, ...right.reverse()];
}
// a point at fraction u of a polyline spine, pushed sideways by s
export function along(spine, u, s = 0) {
  const c = curve(spine, false, 12), i = Math.min(c.length - 2, Math.max(0, Math.floor(u * (c.length - 1)))), f = u * (c.length - 1) - i;
  const a = c[i], b = c[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  return [mix(a[0], b[0], f) - (dy / d) * s, mix(a[1], b[1], f) + (dx / d) * s];
}
export const oval = (x, y, rx, ry = rx, n = 10, a = 0) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.2832, u = rx * Math.cos(t), v = ry * Math.sin(t); return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });

// k: the drawing's scale. Ink shrinks as its square root, so a small figure keeps its outline; flat: print everything in one colour
export function pen(P, { k = 1, flat, tint, alpha = 1, ring = 0 } = {}) {
  const s = k < 1 ? Math.sqrt(k) : k;
  const wash = (c) => (c && tint ? mixc(c, tint, 0.62) : c);
  const sized = (o) => ({ ...o, ...(tint && { col: wash(o.col), col2: wash(o.col2), ink: wash(o.ink ?? INK), shade: wash(o.shade), rim: wash(o.rim) }), step: k < 0.5 ? Math.max(o.step ?? 4, 3 / k) : o.step, inkW: o.inkW && o.inkW * s, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: o.soft && o.soft * k, jag: o.jag && o.jag * k, clipSoft: o.clipSoft && o.clipSoft * k });
  return {
    with: (fn, draw) => P.with(fn, draw),
    fill(pts, o = {}) {
      if (!flat) return P.fill(pts, alpha < 1 ? { ...sized(o), a1: (o.a1 ?? 1) * alpha, inkA: alpha } : sized(o));
      if (o.add || o.clip || o.a1 === 0) return;
      P.fill(pts, { z: o.z, col: flat, a1: alpha, wob: o.wob, step: o.step, ...(ring && { ink: flat, inkW: ring * s, inkV: 0 }) });
    },
    line(pts, w, col, o = {}) {
      if (flat) return;
      const W = Array.isArray(w) ? w : [0, w, 0];
      // hair-fine detail cannot be seen on a small figure and is most of its cost
      if (k < 0.5 && Math.max(...W) * k < 0.9) return;
      P.line(pts, W.map((v) => (v * s) / k), wash(col), { ...o, a1: (o.a1 ?? 1) * alpha, soft: o.soft && o.soft * k, step: k < 0.5 ? Math.max(o.step ?? 4, 3 / k) : o.step });
    },
  };
}

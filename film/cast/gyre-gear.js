// Gyre's gear: the gold bolt, the one-edged halo, the forked staff and the hands. The character itself is gyre.js.
import { curve, mix } from "../painter.js";
import { hash } from "./seal-head.js";

export const INK = "#140d26";
export const FUR = { fur: "#a5a2b6", dark: "#76728f", light: "#b7b3c6", pale: "#efeae8" };
export const METAL = { base: "#cfd5e8", shade: "#66679a", deep: "#2f2c55", hi: "#ffffff" };
export const GOLD = { glow: [1.5, 0.75, 0.12], sheath: [2.3, 1.5, 0.4], core: [2.6, 2.5, 2.1] };

// a tapering band along a spine of control points; a zero width at the end makes a sharp tip
export function ribbon(spine, w, step = 18) {
  const c = curve(spine, false, step), n = c.length, L = [], R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const u = (i / (n - 1)) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(u)), h = mix(w[k], w[k + 1], u - k) / 2;
    L.push([p[0] - (dy / l) * h, p[1] + (dx / l) * h]);
    R.push([p[0] + (dy / l) * h, p[1] - (dx / l) * h]);
  });
  const tip = w[w.length - 1] === 0;
  if (tip) { L[n - 1] = [...c[n - 1].slice(0, 2), 1]; R.pop(); }
  return { poly: [...L, ...R.reverse()], mid: c.map((p) => [p[0], p[1]]), L, R: R.reverse() };
}

// a forked lightning bolt from a to b, redrawn twelve times a second. w: thickness at a
export function bolt(P, a, b, o = {}) {
  const { t = 0, seed = 0, w = 6, jag = 0.14, k = 1, branches = 3, z } = o;
  const f = seed + Math.floor(t * 12) * 13.7;
  let pts = [a, b], amp = Math.hypot(b[0] - a[0], b[1] - a[1]) * jag;
  for (let d = 0; d < 5; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, off = (hash(f + d * 101 + i * 7.3) - 0.5) * 2 * amp;
      next.push([(p[0] + q[0]) / 2 - (dy / l) * off, (p[1] + q[1]) / 2 + (dx / l) * off], q);
    }
    pts = next; amp *= 0.52;
  }
  const line = pts.map(([x, y]) => [x, y, 1]), s = { z, step: 200, wob: 0 };
  P.line(line, [w * 4.5, w * 2.6, 0], GOLD.glow, { ...s, add: 1, soft: w * 2.6, a1: 0.4 * k });
  P.line(line, [w * 1.7, w * 1.1, 0], GOLD.sheath, { ...s, a1: k });
  P.line(line, [w * 0.75, w * 0.5, 0], GOLD.core, { ...s, a1: k });
  for (let i = 0; i < branches; i++) {
    const j = 4 + Math.floor(hash(f + i * 31) * 22), p = pts[j], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + (i % 2 ? 1 : -1) * (0.45 + 0.6 * hash(f + i * 57));
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * (0.14 + 0.2 * hash(f + i * 91));
    bolt(P, p, [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len], { ...o, seed: seed + 401 + i, w: w * 0.45, branches: 0 });
  }
}

// A half-twisted ring: it has one edge, which closes only after going round twice. draw 0..1 writes that edge in.
export function halo(P, o = {}) {
  const { x = 640, y = 215, r = 300, w = r * 0.13, tilt = -0.2, squash = 0.93, t = 0, glow = 1, draw = 1, z = -70 } = o;
  const phase = 0.72 + 0.28 * t;
  const at = (u, s) => {
    const a = u + phase, R = r + s * w * Math.cos(u / 2), px = R * Math.cos(a), py = R * Math.sin(a) * squash - s * w * 0.35 * Math.sin(u / 2);
    return [x + px * Math.cos(tilt) - py * Math.sin(tilt), y + px * Math.sin(tilt) + py * Math.cos(tilt)];
  };
  P.line(Array.from({ length: 49 }, (_, i) => at((i / 48) * Math.PI * 2, 0)), [w * 2.4, w * 2.4], GOLD.glow, { z, add: 1, soft: w * 2.4, a1: 0.13 * glow, wob: 0 });
  for (const [from, col, col2] of [[0, "#ffd873", "#c46a24"], [Math.PI, "#a32f7e", "#ee5a5a"]]) {
    const us = Array.from({ length: 25 }, (_, i) => from + (i / 24) * Math.PI), q = [...us.map((u) => at(u, 1)), ...[...us].reverse().map((u) => at(u, -1))];
    P.fill(q, { z, col, col2, grad: [...at(from, 0), ...at(from + Math.PI, 0)], hard: 0.6, a1: 0.95, ink: INK, inkW: 2, wob: 0.3 });
  }
  const n = Math.round(96 * draw);
  if (n < 2) return;
  const edge = Array.from({ length: n + 1 }, (_, i) => at((i / 96) * Math.PI * 4, 1));
  P.line(edge, [w * 0.16, w * 0.16], [1.9, 1.45, 0.6], { z, wob: 0 });
  P.line(edge, [w * 0.55, w * 0.55], GOLD.glow, { z, add: 1, soft: w * 0.5, a1: 0.22 * glow, wob: 0 });
}

const frame = (at, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return (u, v) => [at[0] + c * u - s * v, at[1] + s * u + c * v]; };

// The forked staff, gripped at `hand` and pointing along `ang`. glow lights the fork and arcs the tines.
export function staff(P, hand, ang, o = {}) {
  const { t = 0, glow = 1, rim } = o, f = frame(hand, ang), q = (pts) => pts.map(([u, v, c]) => [...f(u, v), ...(c ? [c] : [])]);
  const metal = { col: METAL.base, shade: METAL.shade, shadeW: 14, ink: INK, inkW: 2.6, rim, rimW: 4 };
  if (glow > 0) P.line([f(320, 0), f(470, 0)], [150, 150], GOLD.glow, { add: 1, soft: 90, a1: 0.28 * Math.min(1.5, glow), wob: 0 });
  P.fill(q([[-190, -11, 1], [270, -13, 1], [270, 13, 1], [-190, 11, 1]]), { col: "#352a63", col2: "#19123a", grad: [...f(0, -12), ...f(0, 12)], hard: 0.9, ink: INK, inkW: 2.6, rim, rimW: 4 });
  for (let i = 0; i < 9; i++) P.line([f(-150 + i * 13, -11), f(-139 + i * 13, 11)], [4, 4], "#d2573a");
  for (const u of [-188, -34, 150, 245]) P.fill(q([[u, -17, 1], [u + 20, -18, 1], [u + 20, 18, 1], [u, 17, 1]]), metal);
  const butt = Array.from({ length: 17 }, (_, i) => f(-204 + 17 * Math.cos(i / 2.546), 17 * Math.sin(i / 2.546)));
  P.line(butt, [14, 14], INK);
  P.line(butt, [8, 8], METAL.base);
  // the fork: two hooked tines off one socket
  for (const s of [-1, 1]) {
    const tine = q([[262, 0, 1], [288, s * 30], [318, s * 70], [372, s * 76], [440, s * 56], [516, s * 20, 1], [446, s * 30], [382, s * 40], [342, s * 30], [322, 0, 1]]);
    P.fill(tine, metal);
    P.line([f(300, s * 34), f(352, s * 58), f(420, s * 52), f(492, s * 28)], [0, 6, 4, 0], METAL.hi, { clip: tine });
    P.fill(q([[314, s * 68, 1], [300, s * 112, 1], [350, s * 76, 1]]), { ...metal, shadeW: 8 });
  }
  P.fill(q([[262, -22, 1], [300, -26], [318, 0, 1], [300, 26], [262, 22, 1]]), metal);
  P.fill(q([[276, 0, 1], [292, -11, 1], [308, 0, 1], [292, 11, 1]]), { col: GOLD.sheath, col2: [1.2, 0.5, 0.1], grad: [...f(286, -6), ...f(300, 8)], ink: INK, inkW: 1.8 });
  if (glow <= 0) return;
  for (let i = 0; i < 3; i++) bolt(P, f(350 + i * 45, -52 + i * 10), f(350 + i * 45 + 30 * (i - 1), 52 - i * 10), { t, seed: 11 + i * 37, w: 3.4 * Math.min(1.6, glow), branches: 1, jag: 0.3 });
  for (let i = 0; i < 4; i++) { const a = ang + (i - 1.5) * 0.75 + (i < 2 ? -0.5 : 0.5), p = f(470, 0), L = (90 + 70 * hash(i + Math.floor(t * 12))) * glow; bolt(P, p, [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L], { t, seed: 77 + i * 19, w: 2.6 * glow, branches: 1, jag: 0.28 }); }
}

const skin = (o) => ({ ink: INK, inkW: 2.6, shade: FUR.dark, shadeW: 14, rim: o.rim, rimW: 4, tex: 0.3 });
// the hand that grips the staff: one outline, finger creases, the thumb laid over
export function fist(P, hand, ang, o = {}) {
  const f = frame(hand, ang), q = (pts) => pts.map(([u, v, c]) => [...f(u, v), ...(c ? [1] : [])]), s = skin(o);
  const body = q([[-50, -14], [-36, -36], [-8, -40], [6, -36, 1], [16, -42], [30, -36, 1], [40, -38], [50, -22], [46, 6], [50, 24], [38, 36], [27, 28, 1], [16, 40], [3, 30, 1], [-10, 40], [-22, 30, 1], [-36, 36], [-48, 18]]);
  P.fill(body, { ...s, col: FUR.light, col2: FUR.fur, grad: [...f(0, -34), ...f(0, 34)], shade: FUR.dark, shadeW: 18 });
  for (const u of [28, 4, -20]) P.line(q([[u, 30], [u + 8, 8], [u + 4, -16]]), [3, 2.6, 0], INK, { clip: body });
  const th = ribbon([f(-44, -16), f(-12, -26), f(14, -16), f(30, 6)], [32, 27, 22, 13], 9);
  P.fill(th.poly, { ...s, col: FUR.pale, shade: FUR.fur, shadeW: 10 });
}
// the free hand, spread and tense: wrist at `at`, fingers toward `ang`
export function openHand(P, at, ang, o = {}) {
  const f = frame(at, ang), s = skin(o);
  const digit = (pts, w) => { const r = ribbon(pts.map(([u, v]) => f(u, v)), w, 9), tip = pts[pts.length - 1], pre = pts[pts.length - 2], d = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]); P.fill([[tip[0] - 9 * Math.sin(d), tip[1] + 9 * Math.cos(d)], [tip[0] + 9 * Math.sin(d), tip[1] - 9 * Math.cos(d)], [tip[0] + 24 * Math.cos(d), tip[1] + 24 * Math.sin(d), 1]].map(([u, v, c]) => [...f(u, v), ...(c ? [1] : [])]), { col: "#241b33", ink: INK, inkW: 1.4 }); P.fill(r.poly, { ...s, col: FUR.light, shadeW: 10 }); };
  digit([[38, -30], [66, -66], [98, -72]], [32, 25, 18]);
  digit([[60, -18], [104, -34], [134, -22]], [30, 24, 17]);
  digit([[66, 4], [114, 2], [142, 20]], [31, 25, 18]);
  digit([[56, 24], [96, 36], [116, 58]], [28, 23, 16]);
  P.fill([[-14, -26], [34, -40], [74, -22], [82, 12], [62, 36], [24, 36], [-12, 24]].map(([u, v]) => f(u, v)), { ...s, col: FUR.fur });
  digit([[20, 24], [32, 56], [62, 72]], [34, 27, 18]);
  for (const v of [-18, 2, 22]) P.line([f(52, v), f(70, v + 3)], [0, 2, 0], INK);
}

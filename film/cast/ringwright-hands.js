// The Ringwright's hands and limbs: the tapered ribbon everything long is cut from, and the half-ring each hand makes.
import { curve, mix } from "../painter.js";
import { CX } from "./seal-head.js";
import { glyph } from "./ringwright-script.js";

export const INK = "#0b1220";
export const COAT = { lit: "#4fe0c8", base: "#16998f", dark: "#0b5a5c", deep: "#052d33" }; // the teal mantle
export const ROBE = { lit: "#2c4038", base: "#152420", dark: "#0a1412", deep: "#040a09" }; // green-black under it
export const IVORY = { lit: "#fff4dc", base: "#e6d2ae", dark: "#a78d78" };
export const BRASS = { lit: "#ffe7a3", base: "#d99c31", dark: "#7b4a15" };
export const SKIN = { lit: "#f4f8fd", base: "#dde7f3", dark: "#9ab0d2" }; // the pup's white fur, pale blue in shade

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

// one closed outline per hand, so nothing floats or seams: flat fur, one hard tone on the lower side, creases only inside
function paw(P, outline, creases, o) {
  const s = { ink: INK, inkW: o.inkW ?? 3.4, inkV: 0.6 };
  if (o.solid) return P.fill(outline, { col: o.solid, ink: o.solid, inkW: 6 });
  P.fill(outline, { ...s, col: SKIN.base, shade: SKIN.dark, shadeW: 22, light: [-0.2, -1], tex: 0.2, rim: o.rim, rimW: 6, rimDir: [-0.8, -0.6] });
  for (const c of creases) P.line(c, [0, 3.2, 0], INK, { clip: outline, a1: 0.85 });
}

// a brass band round a wrist whose hand points along ang from straight up
export function cuff(P, x, y, ang, k = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), q = [[-36, -4], [-18, 5], [0, 8], [18, 5], [36, -4]].map(([u, v]) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]);
  P.line(q, [22 * k, 22 * k], INK); P.line(q, [15 * k, 15 * k], BRASS.base); P.line(q.slice(0, 3), [0, 6 * k, 0], BRASS.lit);
}

// the left hand of the sign, seen from the front: one mitt arching over, one thumb under, a notch between them, so the two
// hands frame a circle. The tips stop 4 px short of the middle and leave an ink gap where they meet. Wrist at (506, 572).
export function cHand(P, o = {}) {
  const at = ([r, d, c]) => [CX + r * Math.cos((d * Math.PI) / 180), 546 + r * Math.sin((d * Math.PI) / 180), c];
  const out = [[150, 182], [147, 208], [142, 232], [136, 252], [122, 266], [104, 267.8, 1], [84, 267.3, 1], [78, 248], [78, 222], [82, 198], [122, 177, 1], [84, 158, 1], [78, 138], [78, 112], [84, 92.8, 1], [106, 92.2, 1], [126, 98], [138, 120], [148, 142], [156, 162]].map(at);
  paw(P, out, [[[140, 214], [108, 222], [84, 218]], [[132, 238], [106, 248], [82, 244]], [[136, 156], [116, 164], [100, 176]], [[126, 108], [106, 104], [86, 112]]].map((q) => q.map(at)), o);
  for (const q of [[[88, 262], [86, 236], [90, 206], [106, 190]], [[108, 172], [90, 150], [86, 122], [90, 98]]]) P.line(q.map(at), [0, 13, 9, 0], SKIN.dark, { clip: out });
  // the same glove as the open hand: the seams between its three fingers
  for (const d of [228, 250]) P.line([[152, d], [120, d + 6], [98, d + 2]].map(at), [4.4, 3.2, 0], INK, { clip: out });
}

// an open hand: thumb and three fingers. (x, y) is the wrist, fingers point up turned by ang; side -1 mirrors it
export function openHand(P, x, y, o = {}) {
  const { ang = 0, k = 1, side = 1 } = o, c = Math.cos(ang) * k, s = Math.sin(ang) * k;
  const stub = (py) => (py < -60 ? -60 + (py + 60) * 0.74 : py);
  P.with((px, py) => [x + px * side * c - stub(py) * s, y + px * side * s + stub(py) * c, k], () => paw(P,
    [[34, 12], [40, -34], [48, -66], [66, -102], [62, -124], [46, -130], [30, -108], [22, -88, 1], [28, -128], [20, -160], [3, -166], [-8, -148], [-11, -94, 1], [-20, -134], [-36, -154], [-52, -144], [-48, -114], [-37, -82, 1], [-62, -88], [-88, -78], [-92, -60], [-76, -48], [-52, -40], [-38, -8], [-32, 16]],
    [[[22, -88], [16, -68], [16, -52]], [[-11, -94], [-8, -72], [-9, -54]], [[-37, -82], [-27, -62], [-24, -46]], [[-42, -44], [-8, -42], [12, -12]]], o));
}

// sleeve to the elbow, wrapped forearm to the wrist, a brass cuff: shoulder, elbow, wrist
export function arm(P, [a, b, c], o = {}) {
  const k = o.k ?? 1, s = { ink: INK, inkW: 3, inkV: 0.6, tex: 0.3, rim: o.rim, rimW: 7, rimDir: o.rimDir ?? [-0.8, -0.6] };
  const m = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  // a point beside the line p to q, on the side that hangs
  const bow = (p, q, u, h) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, g = dx < 0 ? -1 : 1, x = m(p, q, u); return [x[0] - (dy / l) * h * g, x[1] + (dx / l) * h * g]; };
  const mid = bow(b, c, 0.4, 16 * k);
  const fore = ribbon([m(b, c, -0.08), mid, c], [84 * k, 62 * k, 40 * k]);
  P.fill(fore, { ...s, col: IVORY.base, shade: IVORY.dark, shadeW: 20, light: [0, -1] });
  for (let i = 0; i < 5; i++) { const u = 0.3 + i * 0.13, p = m(b, c, u), q = m(b, c, u + 0.1), nx = -(c[1] - b[1]), ny = c[0] - b[0], l = Math.hypot(nx, ny) || 1; P.line([[p[0] + (nx / l) * 46 * k, p[1] + (ny / l) * 46 * k + 8], [m(p, q, 0.5)[0], m(p, q, 0.5)[1] + 8], [q[0] - (nx / l) * 46 * k, q[1] - (ny / l) * 46 * k + 8]], [2.4, 3, 2.4], IVORY.dark, { clip: fore }); }
  // the sleeve hangs from the shoulder in a bend and opens into a bell that swallows the elbow
  const e = bow(a, b, 0.55, 40 * k), lip = m(b, c, 0.2);
  const sleeve = ribbon([m(a, b, -0.03), e, m(e, b, 0.7), b, lip], [52 * k, 82 * k, 70 * k, 98 * k, 112 * k]);
  P.fill(sleeve, { ...s, col: ROBE.lit, col2: ROBE.base, grad: [...a, ...b], shade: ROBE.dark, shadeW: 30 * k });
  P.line([m(a, b, 0.16), bow(a, b, 0.55, 50 * k), m(e, b, 0.8)], [0, 13 * k, 0], ROBE.deep, { clip: sleeve });
  P.line([bow(a, b, 0.3, 4 * k), bow(a, b, 0.6, 18 * k), bow(a, b, 0.86, -6 * k)], [0, 7 * k, 0], "#4d6a5c", { clip: sleeve });
  for (const [u, v] of [[0.6, 0.86], [0.72, 1]]) P.line([bow(a, b, u, -30 * k), bow(a, b, (u + v) / 2, 16 * k), bow(a, b, v, -10 * k)], [0, 5 * k, 0], INK, { clip: sleeve });
  const d = Math.atan2(c[1] - b[1], c[0] - b[0]) + 1.571;
  const band = (w, col) => P.line([[lip[0] - 56 * k * Math.cos(d), lip[1] - 56 * k * Math.sin(d)], [lip[0] + (c[0] - b[0]) * 0.07, lip[1] + (c[1] - b[1]) * 0.07], [lip[0] + 56 * k * Math.cos(d), lip[1] + 56 * k * Math.sin(d)]], [w * k, w * k, w * k], col);
  band(22, INK); band(17, COAT.base); P.line([[lip[0] - 46 * k * Math.cos(d), lip[1] - 46 * k * Math.sin(d)], [lip[0] + (c[0] - b[0]) * 0.07, lip[1] + (c[1] - b[1]) * 0.07]], [0, 7 * k, 0], COAT.lit);
  hoop(P, c[0], c[1], 22 * k, 13 * k, 7 * k);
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

// the sign: two C hands meeting at fingertips and thumbs round one circle. apart pulls them open; close lights the circle
export function sign(P, o = {}) {
  const { apart = 0, close = 0, t = 0 } = o;
  const circle = (r) => Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * 6.283 * close - 1.571 + t * 0.6; return [CX + r * Math.cos(a), 546 + r * Math.sin(a)]; });
  // the window the hands frame, dark so the lit ring reads
  if (close > 0 && apart < 30) P.fill(Array.from({ length: 24 }, (_, i) => [CX + 76 * Math.cos((i / 24) * 6.283), 546 + 76 * Math.sin((i / 24) * 6.283)]), { col: "#02211e", a1: 0.94 });
  for (const side of [-1, 1]) P.with((x, y) => [x + side * apart, y + apart * 0.2], () => {
    // the shoulder stays on the body while the hand travels
    P.with((x, y) => [side < 0 ? x : 2 * CX - x, y], () => {
      const rim = side < 0 ? o.rim : "#ffa45a";
      arm(P, [[446 + apart, 452 - apart * 0.2], [296 + apart * 0.45, 708 - apart * 0.2], [506, 576]], { rim, rimDir: [-0.8, -0.6], k: 0.9, front: true });
      cHand(P, { ...o, rim });
      cuff(P, 508, 572, 0.95, 0.95);
    });
  });
  if (close <= 0) return;
  P.line(circle(62), [26, 26], [0.2, 1.3, 1.1], { add: 1, soft: 14, a1: 0.55, wob: 0 });
  P.line(circle(62), [6, 6], [1.5, 2.4, 2.2], { wob: 0 });
  P.line(circle(44), [2.4, 2.4], [2.4, 1.6, 0.45], { wob: 0 });
  for (let i = 0; i < 12; i++) if (i / 12 < close) { const a = (i / 12) * 6.283 - t * 1.4; glyph(P, CX + 53 * Math.cos(a), 546 + 53 * Math.sin(a), 13, a + 1.571, i * 3, [1.8, 2.4, 2.2], 1.8); }
}

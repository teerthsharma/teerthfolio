// Droplet's water: the lens drop, the floating crown, the three drops that become one sphere, and the drop it was before.
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";

export const INK = "#2a1838";
export const TINT = { water: ["#eafff6", "#ff93bd"], mint: ["#e4fff3", "#3fd6a4"], rose: ["#fff0f4", "#f4588c"], gold: ["#fff8d0", "#f4a834"] };
export const ring = (x, y, rx, ry = rx, n = 12) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// a circle whose top is drawn to a point: tail 0 is round, 1 is a falling drop
const tear = (x, y, r, tail, n) => (tail > 0
  ? [[x, y - r * (1 + tail), 1], [x + r * 0.42, y - r * (1 + tail * 0.34)], ...Array.from({ length: n - 1 }, (_, i) => { const a = -0.55 + (i / (n - 2)) * 4.24; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), [x - r * 0.42, y - r * (1 + tail * 0.34)]]
  : ring(x, y, r, r, n));

// one water lens. tint: a TINT name or [light, deep]; tail: teardrop; glow: a halo. Cheap below r = 6.
export function lens(P, x, y, r, o = {}) {
  const { tint = "water", a = 0.9, tail = 0, glow = 0, inkW = Math.min(2.8, 0.7 + r * 0.05) } = o;
  const [lit, deep] = TINT[tint] ?? tint, n = r < 10 ? 8 : r < 60 ? 14 : 28, step = Math.max(4, r / 7);
  if (r <= 0) return;
  if (glow > 0) P.fill(ring(x, y, r * 1.7, r * 1.7, n), { col: deep, a1: 0.4 * glow, add: 0.8, soft: r * 0.75, wob: 0, step });
  const body = tear(x, y, r, tail, n);
  P.fill(body, { col: deep, col2: lit, grad: [x - r * 0.2, y - r, x + r * 0.1, y + r * 0.8], a1: a, ink: INK, inkW, inkV: 0.6, wob: 0, step });
  const w = { wob: 0, step };
  if (r < 6) return P.fill(ring(x - r * 0.35, y - r * 0.35, r * 0.32, r * 0.32, 6), { ...w, col: "#ffffff" });
  P.fill(ring(x, y + r * 0.5, r * 0.78, r * 0.46, n), { ...w, clip: body, col: lit, soft: r * 0.16 });
  P.fill(ring(x, y - r * 0.1, r * 0.55, r * 0.55, n), { ...w, clip: body, col: deep, a1: 0.35, soft: r * 0.3 });
  P.line([[x - r * 0.72, y + r * 0.3], [x - r * 0.38, y + r * 0.68], [x + r * 0.12, y + r * 0.82], [x + r * 0.6, y + r * 0.55]], [0, r * 0.09, r * 0.13, 0], "#fff4bf", w);
  P.fill([[x - r * 0.62, y - r * 0.18], [x - r * 0.5, y - r * 0.56], [x - r * 0.14, y - r * 0.72], [x - r * 0.18, y - r * 0.48], [x - r * 0.42, y - r * 0.32]], { ...w, col: "#ffffff" });
  P.fill(ring(x + r * 0.44, y + r * 0.3, r * 0.1, r * 0.1, 6), { ...w, col: "#ffffff" });
  if (r > 26) P.line([[x + r * 0.45, y - r * 0.72], [x + r * 0.8, y - r * 0.3], [x + r * 0.86, y + r * 0.12]], [0, r * 0.045, 0], "#ffffff", { ...w, a1: 0.8 });
}

// the crown: seven drops on an arc over the head (natural head coords). spread > 1 lifts and opens it
export function crown(P, o = {}) {
  const { t = 0, glow = 0.6, spread = 1 } = o;
  const R = [10, 15, 20, 31, 20, 15, 10];
  R.forEach((r, i) => {
    const th = (i - 3) * 0.4 * spread, bob = 5 * Math.sin(t * 2.2 + i * 1.7);
    lens(P, 640 + Math.sin(th) * 250 * spread, 228 - Math.cos(th) * 234 * spread + bob, r, { tint: ["mint", "rose", "gold"][i === 3 ? 2 : i % 2], tail: 0.6, glow });
  });
  for (let i = 0; i < 12; i++) { const th = (i / 11 - 0.5) * 2.7, k = hash(i + 4); lens(P, 640 + Math.sin(th) * (262 + 30 * k) * spread, 228 - Math.cos(th) * (214 + 40 * hash(i)) * spread + 3 * Math.sin(t * 3 + i), 2.4 + 2.8 * k, { tint: "gold", inkW: 0.9 }); }
}

// ---- memory, files, scheduler --------------------------------------------------------------------------------------------------
const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
const GLYPH = [
  // memory: a grid of cells
  (P, x, y, s) => { for (let i = 0; i < 9; i++) P.fill(box(x + ((i % 3) - 1.5) * s * 0.34 + s * 0.04, y + (Math.floor(i / 3) - 1.5) * s * 0.34 + s * 0.04, s * 0.26, s * 0.26), { col: i % 2 ? "#ffffff" : "#ffe08a", ink: INK, inkW: s * 0.045, wob: 0 }); },
  // files: pages with a turned corner
  (P, x, y, s) => { for (const d of [0.18, -0.06]) { const X = x - s * 0.34 + d * s, Y = y - s * 0.44 + d * s; P.fill([[X, Y, 1], [X + s * 0.38, Y, 1], [X + s * 0.56, Y + s * 0.18, 1], [X + s * 0.56, Y + s * 0.76, 1], [X, Y + s * 0.76, 1]], { col: "#ffffff", ink: INK, inkW: s * 0.05, wob: 0 }); for (const k of [0.3, 0.45, 0.6]) P.line([[X + s * 0.1, Y + s * k], [X + s * 0.45, Y + s * k]], [s * 0.05, s * 0.05], INK, { wob: 0 }); } },
  // scheduler: a dial with two hands
  (P, x, y, s) => { P.fill(ring(x, y, s * 0.48, s * 0.48, 16), { col: "#ffffff", ink: INK, inkW: s * 0.06, wob: 0 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; P.line([[x + Math.cos(a) * s * 0.34, y + Math.sin(a) * s * 0.34], [x + Math.cos(a) * s * 0.41, y + Math.sin(a) * s * 0.41]], [s * 0.04, s * 0.04], INK, { wob: 0 }); } P.line([[x, y - s * 0.3], [x, y], [x + s * 0.2, y + s * 0.1]], [s * 0.07, s * 0.07], "#f4588c", { wob: 0 }); },
];
export const PARTS = ["mint", "rose", "gold"].map((tint, i) => ({ tint, glyph: GLYPH[[1, 0, 2][i]] }));
// x, y: the centre; r: one drop's radius; merge 0 (three, apart) .. 1 (one sphere of radius 1.75 r holding all three)
export function threeDrops(P, o = {}) {
  const { x = 640, y = 360, r = 70, merge = 0, t = 0, apart = 2.1, glow = 0.7 } = o;
  const k = merge * merge * (3 - 2 * merge), one = Math.max(0, (k - 0.72) / 0.28);
  const at = PARTS.map((_, i) => { const a = -Math.PI / 2 + i * 2.0944 + 0.5 * k + 0.08 * Math.sin(t * 1.3), d = r * apart * (1 - k * 0.8); return [x + Math.cos(a) * d, y + Math.sin(a) * d + 5 * Math.sin(t * 2.4 + i * 2) * (1 - k)]; });
  // necks of water between them as they close
  if (k > 0.3 && one < 1) for (let i = 0; i < 3; i++) { const a = at[i], b = at[(i + 1) % 3], w = r * 1.5 * (k - 0.3); P.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [w * 1.6, w * 0.8, w * 1.6], "#ffd6e6", { a1: 0.85 }); }
  if (one < 1) at.forEach(([X, Y], i) => { lens(P, X, Y, r * (1 + 0.12 * k), { tint: PARTS[i].tint, tail: 0.25 * (1 - k), glow }); PARTS[i].glyph(P, X, Y + r * 0.06, r * 0.82); });
  if (one > 0) {
    const R = r * mix(1.3, 1.75, one);
    lens(P, x, y, R, { tint: "water", a: 0.95 * one, glow: glow * one });
    if (one > 0.5) PARTS.forEach((p, i) => { const a = -Math.PI / 2 + i * 2.0944 + 0.25 * t; p.glyph(P, x + Math.cos(a) * R * 0.44, y + Math.sin(a) * R * 0.44 + R * 0.04, R * 0.42); });
  }
}

// the drop the pup is before it has a body. r: body radius; squash > 0 flattens on landing, < 0 stretches in a fall; laugh opens the mouth
export function dropling(P, o = {}) {
  const { x = 640, y = 360, r = 110, squash = 0, t = 0, laugh = 0, blink = 0, glow = 0.6 } = o;
  const sx = 1 + squash * 0.35, sy = 1 - squash * 0.35;
  P.with((px, py) => [x + (px - x) * sx, y + r + (py - y - r) * sy], () => {
    lens(P, x, y, r, { tint: "water", a: 0.94, tail: Math.max(0.12, 0.45 - squash), glow, inkW: 3.4 });
    for (const s of [-1, 1]) {
      const ex = x + s * r * 0.36, ey = y - r * 0.04, er = r * 0.22;
      if (blink > 0.5) P.line([[ex - er, ey], [ex, ey - er * 0.7], [ex + er, ey]], [0, r * 0.07, 0], INK);
      else {
        P.fill(ring(ex, ey, er, er * 1.12, 14), { col: "#5c1640", col2: "#ffb866", grad: [ex, ey - er * 0.6, ex, ey + er], ink: INK, inkW: 2.6, wob: 0 });
        P.fill(ring(ex, ey + er * 0.05, er * 0.45, er * 0.52, 10), { col: "#2a0822", wob: 0 });
        P.fill(ring(ex - er * 0.34, ey - er * 0.4, er * 0.34, er * 0.34, 8), { col: "#ffffff", wob: 0 });
        P.fill(ring(ex + er * 0.35, ey + er * 0.45, er * 0.15, er * 0.15, 6), { col: "#ffffff", wob: 0 });
      }
      P.fill(ring(x + s * r * 0.6, y + r * 0.22, r * 0.14, r * 0.07, 10), { col: "#ff5f96", a1: 0.55, soft: r * 0.06 });
      for (let i = 0; i < 3; i++) P.line([[x + s * r * 0.2, y + r * (0.25 + i * 0.05)], [x + s * r * 0.55, y + r * (0.27 + i * 0.1)], [x + s * r * 0.84, y + r * (0.34 + i * 0.16) + 2 * Math.sin(t * 3 + i)]], [r * 0.022, r * 0.018, 0], INK, { a1: 0.8 });
    }
    P.fill([[x - r * 0.12, y + r * 0.15], [x, y + r * 0.11], [x + r * 0.12, y + r * 0.15], [x + r * 0.05, y + r * 0.25], [x, y + r * 0.27], [x - r * 0.05, y + r * 0.25]], { col: "#3d2a4a", ink: INK, inkW: 2, wob: 0 });
    if (laugh > 0.05) {
      const m = [[x - r * 0.2, y + r * 0.34, 1], [x, y + r * 0.31], [x + r * 0.2, y + r * 0.34, 1], [x + r * 0.13, y + r * (0.36 + 0.24 * laugh)], [x, y + r * (0.38 + 0.28 * laugh)], [x - r * 0.13, y + r * (0.36 + 0.24 * laugh)]];
      P.fill(m, { col: "#5a1438", ink: INK, inkW: 2.4 });
      P.fill(ring(x, y + r * (0.38 + 0.27 * laugh), r * 0.14, r * 0.08, 8), { clip: m, col: "#ff8aa6" });
    } else P.line([[x - r * 0.16, y + r * 0.33], [x - r * 0.08, y + r * 0.37], [x, y + r * 0.31], [x + r * 0.08, y + r * 0.37], [x + r * 0.16, y + r * 0.33]], [0, r * 0.04, r * 0.03, r * 0.04, 0], INK);
  });
}

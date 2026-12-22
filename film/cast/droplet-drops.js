// Droplet's water: the lens drop, the floating crown, the three drops that become one sphere, and the drop it was before.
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

// the crown: five big drops in a fixed arc over the head (natural head coords). drop lowers the arc into a tight framing
export function crown(P, o = {}) {
  const { t = 0, glow = 0.6, spread = 1, drop = 0, size = 1 } = o;
  [26, 32, 42, 32, 26].forEach((r, i) => {
    const th = (i - 2) * 0.45 * spread, bob = 4 * Math.sin(t * 2.2 + i * 1.7);
    lens(P, 640 + Math.sin(th) * 262 * spread, 232 + drop - Math.cos(th) * 228 * spread + bob, r * size, { tint: ["mint", "rose", "gold", "rose", "mint"][i], a: 0.96, tail: 0.55, glow, inkW: 5 });
  });
  for (let i = 0; i < 12; i++) { const th = (i / 11 - 0.5) * 2.7, k = hash(i + 4); lens(P, 640 + Math.sin(th) * (290 + 30 * k) * spread, 228 + drop - Math.cos(th) * (240 + 40 * hash(i)) * spread + 3 * Math.sin(t * 3 + i), 2.4 + 2.8 * k, { tint: "gold", inkW: 0.9 }); }
}

// ---- memory, files, scheduler --------------------------------------------------------------------------------------------------
const WHITE = "#ffffff";
// each is a motion the whole drop is full of, held inside its skin
const MOTIF = [
  // memory: ripples that are still crossing
  (P, x, y, r, t) => { const clip = ring(x, y, r * 0.9, r * 0.9, 20); for (const [dx, dy, ph] of [[-0.34, 0.24, 0], [0.42, -0.2, 0.5]]) for (let i = 0; i < 4; i++) { const R = r * (0.16 + 0.3 * ((i + t * 0.9 + ph) % 4)), q = ring(x + dx * r, y + dy * r, R, R * 0.8, 20); P.line([...q, q[0]], [r * 0.06, r * 0.06], i % 2 ? "#0f8a70" : WHITE, { clip, wob: 0, a1: 0.9 }); } },
  // files: sheets of water lying one on another
  (P, x, y, r, t) => { const clip = ring(x, y, r * 0.9, r * 0.9, 20); for (let i = 0; i < 4; i++) { const Y = y - r * 0.42 + i * r * 0.36, wave = (dy) => Array.from({ length: 7 }, (_, j) => [x - r + (j * r) / 3, Y + dy + r * 0.09 * Math.sin(j * 1.3 + i * 2.1 + t * 3)]); P.fill([...wave(0), [x + r, Y + r * 0.19], [x - r, Y + r * 0.19]], { clip, col: i % 2 ? "#e83f7e" : "#ff9cbf", a1: 0.85, wob: 0 }); P.line(wave(0), [r * 0.065, r * 0.065], WHITE, { clip, wob: 0 }); P.line(wave(r * 0.07), [r * 0.04, r * 0.04], "#8a1650", { clip, wob: 0 }); } },
  // scheduler: an eddy that keeps turning
  (P, x, y, r, t) => { const clip = ring(x, y, r * 0.92, r * 0.92, 20); for (let a = 0; a < 3; a++) { const q = Array.from({ length: 11 }, (_, j) => { const u = j / 10, th = a * 2.0944 + t * 5 - u * 3.4, d = r * (0.05 + 0.95 * u); return [x + Math.cos(th) * d, y + Math.sin(th) * d]; }); P.line(q, [r * 0.04, r * 0.3, r * 0.26], "#d9760c", { clip, wob: 0, a1: 0.85 }); P.line(q, [0, r * 0.08, r * 0.06], "#fff6cc", { clip, wob: 0 }); } },
];
export const PARTS = ["mint", "rose", "gold"].map((tint, i) => ({ tint, motif: MOTIF[i], col: ["#3fe0ae", "#ff5f96", "#ffc23a"][i] }));
// where each of the three is: the same sums as the DROPS shader in droplet-air.js
export function dropAt(i, x, y, r, m, t) {
  const a = -1.5708 + i * 2.0944 + 4.2 * m * m + 0.08 * Math.sin(t * 1.3), d = r * 2.2 * (1 - m * 0.92);
  return [x + Math.cos(a) * d, y + Math.sin(a) * d + 5 * Math.sin(t * 2.4 + i * 2) * (1 - m)];
}

// the motion inside each of the three, while they are still apart
export function motifs(P, o = {}) {
  const { x = 640, y = 360, r = 70, merge = 0, t = 0 } = o;
  PARTS.forEach((p, i) => { const [X, Y] = dropAt(i, x, y, r, merge, t); p.motif(P, X, Y, r * (1 - merge * 1.4), t); });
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

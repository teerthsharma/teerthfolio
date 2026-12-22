// The bad copy: the colossus's own drawing turned to face it, flat purple under scan lines, hollow-eyed, never moving
// except to flicker.
import { mixc } from "../painter.js";
import { hash } from "./seal-head.js";
import { anchors, figure, PARTS } from "./tide-colossus-body.js";
import { INK, circle } from "./tide-colossus.js";

const RIM = "#c77dff", SCAN = "#d9a8ff";
const lum = (c) => { const [r, g, b] = mixc(c, c, 0); return Math.min(1, 0.21 * r + 0.72 * g + 0.07 * b); };
// every tone of the real one has its purple
const RAMP = ["#10052a", "#2e1260", "#4c2390", "#7038b8", "#9a64da", "#e4ccff"];
const dye = (c) => { if (!c) return c; const v = Math.sqrt(lum(c)) * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(v)); return mixc(RAMP[i], RAMP[i + 1], v - i); };
// a painter that copies the hero's figure part for part: same outlines, flat purple, none of its light
const copy = (P, k, A) => ({
  fill: (p, o = {}) => { if (!o.add) P.fill(p, { ...o, col: dye(o.col), col2: dye(o.col2), shade: dye(o.shade), ink: o.ink && INK, rim: o.rim && RIM, inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, tex: 0.2, step: 8, a1: (o.a1 ?? 1) * A }); },
  line: (p, w, c, o = {}) => { if (!o.add) P.line(p, w, dye(c), { ...o, step: 8, a1: (o.a1 ?? 1) * A }); },
  with: (f, draw) => P.with(f, draw),
});

// (x, y, s) as figure(), mirrored about its x; erase 0..1 takes it apart from the left of the screen
export function ghost(P, o = {}) {
  const { x = 640, y = 712, s = 1, t = 0, erase = 0, alpha = 1 } = o, T = Math.floor(t * 8), A = Math.min(1, alpha), k = Math.sqrt(s);
  // what is erased is pressed flat against a torn edge (design x counts from its tail)
  const X0 = erase > 0 ? 1100 * (1 - (erase * 1.15 - 0.04) / 0.8) : 1e4;
  P.with((px, py) => [x - (px - 560) * s, y + (py - 712) * s, s], () => P.with((px, py) => [Math.min(px, X0 + 26 * Math.sin(py * 0.075 + T)), py, 1], () => {
    const like = { x: 560, y: 712, s: 1, t: 0, yaw: 0.3, expression: "calm", eyes: 1, plain: true };
    figure(copy(P, k, A), like);
    // scan lines: it is a picture of the thing
    for (let i = 0; i < 17; i++) { const yy = 60 + 40 * i + (t * 26) % 40; for (const clip of [PARTS.body, PARTS.head]) P.line([[90, yy, 1], [1100, yy, 1]], [3, 3], SCAN, { clip, a1: 0.22 * A, wob: 0 }); }
    // hollow eyes: dead white far back in a black socket
    if (X0 > 700) for (const [ex, ey] of anchors(like).eyes) { P.fill(circle(ex, ey, 17, 12), { col: "#04010c", wob: 0, a1: A }); P.fill(circle(ex, ey, 26, 20), { col: [1.2, 0.5, 2], add: 1, soft: 20, a1: 0.5 * A, wob: 0 }); P.fill(circle(ex, ey, 6, 6), { col: [2.6, 2.2, 3], a1: A, wob: 0 }); }
    // it does not hold together: rows of it slip sideways
    for (let i = 0; i < 4; i++) { const yy = 150 + 520 * hash(i + T * 11), x0 = 180 + 560 * hash(i * 5 + T), L = 90 + 220 * hash(i + T), h = 4 + 8 * hash(i * 3); if (x0 < X0) P.line([[x0, yy, 1], [x0 + L, yy, 1]], [h, h], "#0a0218", { a1: 0.75 * A, wob: 0 }); }
    // the torn edge burns white, and its stuffing comes away
    if (erase > 0 && X0 > -40) {
      P.line(Array.from({ length: 14 }, (_, i) => { const py = 120 + 46 * i; return [X0 + 26 * Math.sin(py * 0.075 + T), py]; }), [0, 9, 12, 9, 12, 9, 0], [2.6, 2.3, 3], { wob: 5 });
    }
  }));
  if (erase > 0 && erase < 1) for (let i = 0; i < 26; i++) {
    const f = (hash(i) + t * 2.2) % 1, px = x - (Math.max(0, X0) - 560) * s + (hash(i + 3) * 40 - 20) - 190 * f * s * (0.4 + hash(i + 5)), py = y + (-560 * hash(i + 8) - 20) * s - 90 * f * hash(i + 2), r = 26 * s * (1 - f);
    P.fill([[px - r, py, 1], [px, py - r * 0.8], [px + r, py + r * 0.2, 1], [px + r * 0.1, py + r]], { col: i % 3 ? "#8a4ccc" : "#e8ccff", col2: "#3a1870", grad: [px - r, py - r, px + r, py + r], ink: INK, inkW: 2, wob: 2 });
  }
}

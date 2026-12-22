// The props of the turn: a vector drawn as an arrow, the about-face, and the gale, every gathered vector wound into one torus.
import { hash } from "./seal-head.js";

const TAU = Math.PI * 2, BLACK = "#0b0708";
export const ORANGE = [2.1, 0.74, 0.06], BONE = [1.3, 1.2, 0.98];
export const ellipse = (x, y, rx, ry = rx, n = 14, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, u = rx * Math.cos(a), v = ry * Math.sin(a); return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });

// centred on (x, y): adding PI to ang reverses it in place, the shape untouched
export function arrow(P, { x, y, ang = 0, len = 120, w = 12, col = ORANGE, ink = BLACK, a1 = 1, glow = 1 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), L = len / 2, h = Math.min(len * 0.4, w * 2.8);
  const q = [[-L, -w * 0.18], [L - h, -w * 0.5], [L - h * 1.2, -w * 1.35], [L, 0], [L - h * 1.2, w * 1.35], [L - h, w * 0.5], [-L, w * 0.18]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, 1]);
  if (glow) P.line([q[0], q[3]], [0, w * 3.4, w * 3], col, { add: 1, soft: w * 2, a1: 0.2 * glow * a1, wob: 0 });
  P.fill(q, { col, ink, inkW: Math.min(4, w * 0.34), a1, wob: 0.3 });
  P.line([[x - L * 0.7 * c, y - L * 0.7 * s], [x + (L - h) * c, y + (L - h) * s]], [0, w * 0.3, 0], "#fff6e4", { a1, wob: 0 });
}

// an arc of an arrow: the sign of the about-face
export function uturn(P, { x, y, r = 80, from = 0.6, sweep = 4.6, w = 12, col = ORANGE, a1 = 1 } = {}) {
  const q = Array.from({ length: 16 }, (_, i) => { const a = from + (sweep * i) / 15; return [x + r * Math.cos(a), y + r * 0.8 * Math.sin(a)]; });
  P.line(q, [0, w * 3, w * 3.4], col, { add: 1, soft: w * 2, a1: 0.22 * a1, wob: 0 });
  P.line(q, [0, w * 1.7, w * 1.9], BLACK, { a1, wob: 0 });
  P.line(q, [0, w, w * 1.1], col, { a1, wob: 0 });
  const e = q[15], b = q[14], a = Math.atan2(e[1] - b[1], e[0] - b[0]);
  const tip = (d, o) => [e[0] + d * Math.cos(a) - o * Math.sin(a), e[1] + d * Math.sin(a) + o * Math.cos(a), 1];
  P.fill([tip(w * 3, 0), tip(-w * 0.4, w * 1.8), tip(w * 0.2, 0), tip(-w * 0.4, -w * 1.8)], { col, ink: BLACK, inkW: 3, a1, wob: 0 });
}

// The gathered wind: a torus seen from below. charge 0..1 winds it up, r is its outer radius.
export function gale(P, { x = 640, y = 160, r = 190, t = 0, charge = 1, tilt = 0.92, roll = -0.1, halo = 1 } = {}) {
  if (charge <= 0) return;
  const R = r * 0.72, a = r * 0.28, ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll), w = r * 0.026;
  const flat = (X, sy) => [x + X * cr - sy * sr, y + X * sr + sy * cr];
  const at = (u, v) => { const m = R + a * Math.cos(v); return [...flat(m * Math.cos(u), a * Math.sin(v) * ct - m * Math.sin(u) * st), Math.cos(v) * Math.sin(u) * ct + Math.sin(v) * st]; };
  const oval = (rx, ry, dy = 0, n = 28) => Array.from({ length: n }, (_, i) => flat(rx * Math.cos((i / n) * TAU), ry * Math.sin((i / n) * TAU) + dy));
  P.fill(oval(r * 1.3, r * 1.05), { col: [0.9, 0.28, 0.01], add: 1, a1: 0.42 * charge * halo, soft: r * 0.5, wob: 0 });
  // matter spiralling in, more of it the fuller the charge
  for (let i = 0; i < 40; i++) {
    const h = hash(i), u = (hash(i + 7) + t * (0.35 + 0.3 * h)) % 1, th = h * TAU + u * 3.2, d = r * (2.2 - 1.15 * u);
    const q = [0, 0.18, 0.36].map((k) => { const D = d - r * k * 0.55, A = th + k; return [x + D * Math.cos(A), y + D * Math.sin(A) * 0.7]; });
    P.line(q, [0, w * (0.5 + h), 0], i % 3 ? ORANGE : BONE, { a1: Math.sin(u * Math.PI) * charge, wob: 0 });
  }
  const outer = oval(r * 1.0, r * st + a * ct * 0.5), inner = oval((R - a) * 1.04, (R - a) * st - a * ct * 0.45, -a * ct * 0.35, 22);
  P.fill(outer, { col: "#7a2804", col2: "#140907", grad: [x, y + r * 0.8, x, y - r * 0.5], hard: 0.55, jag: 24, cut: inner, ink: BLACK, inkW: Math.max(3, r * 0.02), a1: charge, rim: "#ffb04a", rimW: r * 0.07, rimDir: [0.2, 0.98], wob: 0.5 });
  // flow lines wrap the tube and only the half facing us is drawn
  for (let i = 0; i < 15; i++) {
    const phase = (i / 15) * TAU, k = 0.55 + 0.9 * hash(i + 3), col = i % 5 === 0 ? BONE : i % 5 === 3 ? BLACK : ORANGE;
    let run = [];
    for (let j = 0; j <= 80; j++) {
      const u = (j / 80) * TAU, p = at(u, 2 * u + phase - t * 7);
      if (p[2] > 0.05) run.push(p);
      if ((p[2] <= 0.05 || j === 80) && run.length) {
        if (run.length > 3) {
          const q = run.map((s) => [s[0], s[1]]);
          P.line(q, [0, w * 1.5 * k, w * 1.1 * k, 0], col, { a1: charge, wob: 0 });
          const m = q.length >> 1;
          if (i % 3 === 0) arrow(P, { x: q[m][0], y: q[m][1], ang: Math.atan2(q[m + 1][1] - q[m - 1][1], q[m + 1][0] - q[m - 1][0]), len: r * 0.24, w: r * 0.033, col: BONE, a1: charge, glow: 0 });
        }
        run = [];
      }
    }
  }
  P.line([...inner, inner[0], inner[1]], w * 1.2, [2.3, 1.5, 0.7], { a1: charge, wob: 0 });
  // the outer skin, broken so it never reads as a hoop
  for (let i = 0; i < 9; i++) {
    const s = (i / 9) * TAU + t * 2.6 + hash(i) * 0.6, q = Array.from({ length: 7 }, (_, j) => { const u = s + j * 0.12, d = 1.05 + 0.14 * hash(i + 9) + j * 0.014; return flat(r * d * Math.cos(u), r * d * st * Math.sin(u)); });
    P.line(q, [0, w * 1.1, 0], i % 3 ? ORANGE : BONE, { a1: 0.9 * charge, wob: 0 });
  }
}

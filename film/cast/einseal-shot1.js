// Shot 1: the pup on black glass, a chalk circle draws round it, Sealbert stands up out of its light, opens his eyes, flash.
import { hush, oval } from "./hero-kit.js";
import { head, INK } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";

// a drawing with every colour passed through fn; its lines and shapes stay
export function regrade(P, fn) {
  const D = Object.create(P), f = (c) => (c === undefined ? c : fn(rgb(c)));
  D.fill = (q, o = {}) => P.fill(q, o.add ? o : { ...o, col: f(o.col ?? "#000000"), col2: f(o.col2), ink: f(o.ink ?? "#120d12"), rim: f(o.rim), shade: f(o.shade) });
  D.line = (q, w, c, o = {}) => P.line(q, w, o.add ? c : f(c), o);
  return D;
}
export const gilt = (k) => (c) => { const v = smooth(0.1, 0.72, 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]), g = [mix(0.6, 1.18, v), mix(0.33, 1.02, v), mix(0.16, 0.66, v)]; return c.map((x, i) => mix(x, g[i], k)); };
export const star = (P, x, y, r, a1 = 1, col = [1.7, 1.45, 1.0]) => P.fill([[x - r * 2.6, y, 1], [x - r * 0.42, y - r * 0.42], [x, y - r * 2.6, 1], [x + r * 0.42, y - r * 0.42], [x + r * 2.6, y, 1], [x + r * 0.42, y + r * 0.42], [x, y + r * 2.6, 1], [x - r * 0.42, y + r * 0.42]], { col, a1, wob: 0, add: 0.7 });

const [PX, PY] = K.PUP, CY = PY + 20, RX = 134, RY = 48, BASE = PY - 4, SIZE = 0.43;
const at = (a, k = 1, dy = 0) => [PX + 2 + RX * k * Math.cos(a), CY + dy + RY * k * Math.sin(a)];
const ring = (k, a0) => Array.from({ length: 73 }, (_, i) => at(a0 + (i / 72) * 6.2832, k));

function circle(P, t) {
  const draw = smooth(0.18, 0.98, t), shut = smooth(0.96, 1.08, t), col = mixc(K.CHALK, "#ffe09a", shut);
  if (shut > 0) {
    P.fill(oval(PX, CY, RX * 1.05, RY * 1.05, 36), { col: [0.55, 0.34, 0.1], add: 1, soft: 22, a1: 0.32 * shut, wob: 0 });
    for (const d of [0, 0.16]) { const u = ramp(1.0 + d, 1.75 + d, t); if (u > 0 && u < 1) P.line(ring(1.1 + 1.5 * outCubic(u), 0), 3.2 * (1 - u), "#ffd37a", { add: 0.8, a1: 1 - u, wob: 0.4 }); }
  }
  K.chalk(P, ring(1, -2.6), 5.4, { u: draw, col, glow: shut, taper: false });
  K.chalk(P, ring(1.17, 0.6), 2, { u: ramp(0.5, 1.2, t), col, a1: 0.7, taper: false });
  K.chalk(P, ring(0.78, 2.2), 1.3, { u: ramp(0.65, 1.25, t), col, a1: 0.5, taper: false });
  for (let i = 0; i < 24; i++) if ((i + 1) / 24 < draw) { const a = -2.6 + i * 0.2618 + 0.3 * shut * smooth(1, 1.8, t); K.chalk(P, [at(a, 1.03), at(a, i % 6 ? 1.11 : 1.3)], i % 6 ? 1.5 : 2.6, { col, a1: 0.85 }); }
  if (draw > 0 && draw < 1) {
    const [x, y] = at(-2.6 + draw * 6.2832);
    P.fill(oval(x, y, 17), { col: [1.1, 0.8, 0.35], add: 1, soft: 17, wob: 0 }); star(P, x, y, 5);
    for (let i = 0; i < 18; i++) { const u = (hash(i + 5) + t * 3) % 1, [a, b] = at(-2.6 + (draw - 0.13 * u) * 6.2832); P.fill(oval(a + 14 * (hash(i + 9) - 0.5) * u, b - 26 * u * hash(i + 2) + 30 * u * u, 2.2 * (1 - u) + 0.4, undefined, 6), { col: "#fff2d8", a1: 1 - u, wob: 0 }); }
  }
}
function column(P, t, k, front) {
  if (k <= 0) return;
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996, f = Math.sin(a) > 0; if (f !== front) continue;
    const [x, y] = at(a, 0.92 + 0.2 * hash(i)), u = (hash(i + 30) + t * (0.9 + hash(i + 3))) % 1, h = (60 + 170 * hash(i + 7)) * k;
    P.line([[x, y - h * u * 0.5], [x, y - h * (u * 0.5 + 0.5)]], [0.4, 1.4 + 2.4 * hash(i + 11), 0], "#ffd88a", { add: 0.9, soft: 3, a1: (front ? 0.3 : 0.75) * k * (1 - u), wob: 0 });
  }
  for (let i = 0; i < 26; i++) {
    const u = (hash(i + 50) + t * (0.35 + 0.4 * hash(i + 51))) % 1, a = i * 2.39996 + t * 3.2 + u * 3; if (Math.sin(a) > 0 !== front) continue;
    const [x, y] = at(a, 0.95 - 0.3 * u, -190 * u * k), r = (1.6 + 4 * hash(i + 52) ** 2) * (1 - 0.5 * u);
    P.fill([[x - r, y - r * 0.4, 1], [x + r * 0.3, y - r, 1], [x + r, y + r * 0.3, 1], [x - r * 0.2, y + r, 1]], { col: i % 3 ? "#f4f1ff" : "#ffd58a", a1: 0.9 * k * (1 - u * u), wob: 0.4 });
  }
}
// the baggy grey sweater, pup sized: it pulls itself on from below, sleeves too long, flippers out of the cuffs
export function sweater(P, u) {
  if (u <= 0) return;
  const k = outBack(u), q = (pts) => pts.map(([x, y, c]) => [PX + x * k, BASE - 12 + y * k, c]);
  for (const s of [-1, 1]) {
    const m = (pts) => q(pts.map(([x, y, c]) => [x * s, y, c]));
    P.fill(m([[78, 40], [96, 38], [116, 56, 1], [103, 56], [104, 68, 1], [90, 60], [82, 66, 1], [72, 56]]), { col: "#d9d6d8", col2: "#8d8698", grad: [PX, BASE + 30, PX, BASE + 60], hard: 0.55, ink: INK, inkW: 2.6 });
    const arm = m([[36, -2], [72, 10], [94, 40, 1], [70, 58, 1], [52, 36], [34, 30]]);
    P.fill(arm, { col: "#8e8a98", col2: "#4a4562", grad: [PX + s * 40, BASE - 6, PX + s * 70, BASE + 50], hard: 0.55, jag: 5, tex: 0.4, ink: INK, inkW: 3 });
    for (let i = 0; i < 4; i++) P.line(m([[92 - 6.5 * i, 38 + 5 * i], [84 - 6.5 * i, 30 + 5 * i]]), [2.4, 2.4], "#35304a", { clip: arm });
  }
  const wool = q([[-44, -6], [0, -2], [44, -6], [58, 18], [56, 54], [66, 68, 1], [30, 76], [-30, 76], [-66, 68, 1], [-56, 54], [-58, 18]]);
  P.fill(wool, { col: "#8e8a98", col2: "#413c58", grad: [PX - 30, BASE, PX + 40, BASE + 58], hard: 0.55, jag: 6, tex: 0.4, ink: INK, inkW: 3.2, rim: "#ffd27a", rimW: 6, rimDir: [-0.8, 0.5] });
  for (let i = -5; i <= 5; i++) P.line(q([[i * 11, 63], [i * 11.6, 77]]), [2.6, 2.6], "#35304a", { clip: wool, a1: 0.85 });
  for (const s of [-1, 1]) P.line(q([[s * 40, 16], [s * 28, 34], [s * 38, 54]]), [0, 6, 0], "#35304a", { clip: wool, a1: 0.8 });
  P.line(q([[-22, 44], [0, 50], [24, 42]]), [0, 4, 0], "#b4b0bc", { clip: wool, a1: 0.8 });
}
export function shot1(F, t) {
  const push = smooth(0.12, 1.78, t), pop = ramp(1.66, 2.0, t);
  const cam = { x: mix(640, PX, push), y: mix(360, PY - 76, push), zoom: mix(1, 2.1, push) + 0.22 * inCubic(pop) + 0.07 * Math.exp(-Math.max(0, t - 1.68) * 9) * (t >= 1.68) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t > 0.25) hush(F, t, K.PUP, [0.13, 0.11, 0.3], smooth(0.25, 1.3, t), cam);
  const up = ramp(1.04, 1.4, t), col = smooth(0.95, 1.4, t), glow = smooth(0.68, 1.05, t);
  F.cels((P) => {
    circle(P, t);
    column(P, t, col, false);
    if (glow > 0) {
      P.fill(oval(PX, PY - 6, 40 + 30 * glow), { col: [0.95, 0.68, 0.3], add: 1, soft: 36, a1: 0.7 * glow * (1 - up), wob: 0 });
      P.fill(oval(PX, PY - 90 * up, 70 + 130 * up), { col: [0.62, 0.4, 0.15], add: 1, soft: 90, a1: 0.6 * glow, wob: 0 });
      for (let i = 0; i < 16; i++) { const a = -1.5708 + (i - 7.5) * 0.23 + 0.05 * Math.sin(t * 3 + i), r = (70 + 150 * hash(i + 3)) * (0.4 + 0.6 * up); P.line([[PX + 40 * Math.cos(a), PY - 40 * up + 40 * Math.sin(a)], [PX + r * 1.6 * Math.cos(a), PY - 40 * up + r * 1.6 * Math.sin(a)]], [6 + 9 * hash(i), 0], "#ffd27a", { add: 1, soft: 9, a1: 0.3 * glow, wob: 0 }); }
    }
    if (t < 1.04) return;
    const wear = ramp(1.1, 1.4, t);
    sweater(wear < 1 || t < 1.56 ? regrade(P, gilt(1 - smooth(1.36, 1.56, t))) : P, wear);
    // he stands up: tall and thin on the way, squat as he lands
    const sy = outBack(up) * mix(1, 1.04, ramp(1.4, 2, t)), sx = mix(0.45, 1, outCubic(up)) * (1 + 0.1 * Math.sin(3.14 * ramp(1.3, 1.52, t)));
    const lit = 1 - smooth(1.36, 1.56, t), open = smooth(1.66, 1.72, t);
    const o = { t: twos(t), yaw: 0.14, roll: -0.045, grow: mix(0.25, 1.06, outBack(ramp(1.08, 1.55, t))) + 0.07 * Math.exp(-Math.max(0, t - 1.68) * 7) * open, shut: t < 1.66, lid: 0.9 * (1 - open) + 0.12, brow: 1 - 0.25 * open * (1 - ramp(1.74, 1.9, t)) };
    P.with((x, y) => [PX + (x - 640) * SIZE * sx, BASE + (y - 400) * SIZE * sy, SIZE], () => head(lit > 0.01 ? regrade(P, gilt(lit)) : P, o));
  }, cam);
  F.cels((P) => {
    column(P, t, col, true);
    if (up > 0) P.line([at(0.25, 0.62, -20), at(1.57, 0.55, -12), at(2.9, 0.62, -20)], [0, 12, 0], "#ffc766", { add: 1, soft: 14, a1: 0.5 * up, wob: 0 });
    const g = t - 1.68;
    if (g >= 0 && g < 0.3) {
      const ex = PX - 20, ey = BASE - 84, k = 1 - g / 0.3;
      star(P, ex, ey, 9 * k, k, [2.4, 2.1, 1.5]); P.line([[ex - 70 * k, ey], [ex, ey], [ex + 70 * k, ey]], [0, 2, 0], "#fff0c8", { add: 0.9, a1: k, wob: 0 });
      P.line(oval(PX, BASE - 90, 60 + 700 * g, 60 + 700 * g, 48), 9 * k, "#ffe3a8", { add: 0.9, a1: 0.7 * k, soft: 4, wob: 0 });
    }
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 170, big: 18, k: smooth(0.04, 0.6, t), speed: 3.6, avoid: [640, 370, 250] }));
  F.cels((P) => { for (let i = 0; i < 11; i++) { const x = 1280 * hash(i + 200) + 40 * t, y = (720 * hash(i + 201) + t * (140 + 120 * hash(i + 202))) % 760 - 20; if (Math.hypot(x - 640, y - 360) > 330) P.fill(oval(x, y, 15 + 16 * hash(i + 203), undefined, 10), { col: "#e8e2ff", a1: 0.17 * smooth(0.1, 0.7, t), soft: 16, add: 0.4, wob: 0 }); } });
  const in_ = smooth(0.2, 1.1, t);
  return { ...K.LOOK, bloom: 0.5 * in_, vig: 0.45 * in_, grain: 0.03 * in_, fringe: 0, sat: 1, bars: 0.085 * smooth(0.5, 1.1, t), flash: inCubic(ramp(1.83, 2.0, t)), flashC: [1, 0.96, 0.86], zoomBlur: 0.1 * ramp(1.8, 2.0, t) };
}

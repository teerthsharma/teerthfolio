// Shot 1: the pup on black glass, a chalk circle draws round it, its light stands up to the collar, and his hair opens black inside it; two eyes.
import { flat, hush, oval } from "./hero-kit.js";
import { head } from "./einseal.js";
import { turn } from "./seal-head.js";
import * as K from "./einseal-kit.js";
import { hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const star = (P, x, y, r, a1 = 1, col = [1.7, 1.45, 1.0]) => P.fill([[x - r * 2.6, y, 1], [x - r * 0.42, y - r * 0.42], [x, y - r * 2.6, 1], [x + r * 0.42, y - r * 0.42], [x + r * 2.6, y, 1], [x + r * 0.42, y + r * 0.42], [x, y + r * 2.6, 1], [x - r * 0.42, y + r * 0.42]], { col, a1, wob: 0, add: 0.7 });

const [PX, PY] = K.PUP, CY = PY + 20, RX = 134, RY = 48;
export const BASE = PY - 4, SIZE = 0.43, BUST = { x: PX, y: BASE - 80, zoom: 2.9 };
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
export function pillar(P, rise, wide) {
  if (rise <= 0.001 || wide <= 0.001) return;
  const top = mix(CY, PY - 430, rise), q = (w) => [[PX - w, top], [PX + w, top], [PX + w * 0.86, CY - 30], [PX + RX * 0.9 * wide, CY], [PX, CY + 22], [PX - RX * 0.9 * wide, CY], [PX - w * 0.86, CY - 30]];
  P.fill(q(215 * wide), { col: [0.62, 0.38, 0.12], add: 1, soft: 34, a1: 0.55 * rise, wob: 0 });
  P.fill(q(172 * wide), { col: "#ffd575", col2: "#c9822c", grad: [PX, PY - 30, PX, PY - 230], hard: 0.1, soft: 16, a1: Math.min(1, rise * 1.5), wob: 0 });
  for (let i = 0; i < 13; i++) { const x = PX + (i - 6) * 26 * wide + 5 * Math.sin(i * 7); P.line([[x, CY - 10], [x + (x - PX) * 0.12, mix(CY, top, 0.55 + 0.45 * hash(i + 8))]], [5 + 7 * hash(i), 0], "#fff0c0", { add: 0.6, soft: 6, a1: 0.35 * rise, wob: 0 }); }
}
// him inside the light: nothing but the shape of the hair and head, black, one thin gold rim
export function silhouette(F, o, y, k, cam) {
  // a whole head fills a layer, so each copy is its own
  const place = (dx, dy, col) => F.cels((P) => P.with((qx, qy) => [PX + dx + (qx - 640) * k, y + dy + (qy - 400) * k, k], () => head(flat(P, col), o)), cam);
  for (const [dx, dy] of [[1.6, 0], [-1.6, 0], [0, -1.6]]) place(dx, dy, "#fff3c4");
  place(0, 0, "#0c0816");
}
export function eyes(P, o, y, k, open) {
  if (open <= 0.02) return;
  P.with((qx, qy) => [PX + (qx - 640) * k, y + (qy - 400) * k, k], () => P.with(turn({ ...o, yaw: 0 }), () => {
    for (const s of [-1, 1]) {
      const x = 640 + s * 56, q = [[x - 31, 213, 1], [x - 16, 210 - 17 * open], [x + 6, 210 - 19 * open], [x + 31, 209, 1], [x + 12, 210 + 12 * open], [x - 12, 210 + 13 * open]];
      P.fill(oval(x, 210, 52, 30), { col: [0.75, 0.5, 0.2], add: 1, soft: 24, a1: 0.55 * open, wob: 0 });
      P.fill(q, { col: "#f6ead2", col2: "#b39a86", grad: [x, 204, x, 224], hard: 0.4, wob: 0.2 });
      P.fill(oval(x - s * 2, 210, 14, 15), { clip: q, col: "#2a130f", col2: "#8a4a26", grad: [x, 204, x, 224], hard: 0.35 });
      P.fill(oval(x - s * 2, 209, 6.5, 7.5), { clip: q, col: "#080304" });
      P.fill(oval(x - 7, 205, 4.6, 4.4), { clip: q, col: [1.7, 1.65, 1.5], wob: 0 });
      P.line([[x - 34, 209 - 5 * open], [x - 12, 207 - 16 * open], [x + 10, 207 - 17 * open], [x + 34, 206 - 3 * open]], [1.5, 7, 7, 1.5], "#0c0816", { wob: 0.3 });
    }
  }));
}
export function shot1(F, t) {
  const push = smooth(0.12, 1.78, t), pop = ramp(1.66, 2.0, t);
  const cam = { x: mix(640, BUST.x, push), y: mix(360, BUST.y, push), zoom: mix(1, BUST.zoom, push) + 0.22 * inCubic(pop) + 0.07 * Math.exp(-Math.max(0, t - 1.68) * 9) * (t >= 1.68) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  if (t > 0.25) hush(F, t, K.PUP, [0.13, 0.11, 0.3], smooth(0.25, 1.3, t), cam);
  const up = ramp(1.04, 1.45, t), col = smooth(0.9, 1.35, t), glow = smooth(0.68, 1.05, t), open = smooth(1.66, 1.76, t);
  const o = { t: twos(t), yaw: 0, roll: -0.045, grow: mix(0.62, 1.06, outBack(ramp(1.08, 1.6, t))) + 0.07 * Math.exp(-Math.max(0, t - 1.68) * 7) * open, shut: true };
  F.cels((P) => {
    circle(P, t);
    column(P, t, col, false);
    pillar(P, outCubic(ramp(0.9, 1.3, t)), mix(0.35, 1, smooth(1.0, 1.5, t)));
    if (glow > 0) P.fill(oval(PX, PY - 6, 40 + 30 * glow), { col: [0.95, 0.68, 0.3], add: 1, soft: 36, a1: 0.7 * glow * (1 - up), wob: 0 });
  }, cam);
  const y = BASE + 40 * (1 - outCubic(up)), k = SIZE * outBack(up);
  if (up > 0) silhouette(F, o, y, k, cam);
  F.cels((P) => {
    if (up > 0) eyes(P, o, y, k, open);
    // everything below the collar is light
    if (col > 0) {
      P.fill([[PX - 125, BASE + 2], [PX - 60, BASE - 10], [PX, BASE - 12], [PX + 60, BASE - 10], [PX + 125, BASE + 2], [PX + 134, CY + 4], [PX, CY + 40], [PX - 134, CY + 4]], { col: "#fff0c2", col2: "#ffc963", grad: [PX, BASE - 4, PX, CY + 36], hard: 0.2, soft: 9, a1: col, wob: 0 });
      P.fill(oval(PX, BASE + 6, 170, 26, 36), { col: [0.8, 0.55, 0.2], add: 1, soft: 24, a1: 0.7 * col, wob: 0 });
    }
  }, cam);
  F.cels((P) => {
    const g = t - 1.68;
    if (g >= 0 && g < 0.3) {
      const k = 1 - g / 0.3;
      for (const s of [-1, 1]) star(P, PX + s * 24, BASE - 82, 3.4 * k, k, [2.4, 2.1, 1.5]);
      P.line(oval(PX, BASE - 80, 40 + 500 * g, 40 + 500 * g, 48), 6 * k, "#ffe3a8", { add: 0.9, a1: 0.5 * k, soft: 4, wob: 0 });
    }
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 170, big: 18, k: smooth(0.04, 0.6, t), speed: 3.6, avoid: [640, 370, 250] }));
  F.cels((P) => { for (let i = 0; i < 11; i++) { const x = 1280 * hash(i + 200) + 40 * t, y = (720 * hash(i + 201) + t * (140 + 120 * hash(i + 202))) % 760 - 20; if (Math.hypot(x - 640, y - 360) > 330) P.fill(oval(x, y, 15 + 16 * hash(i + 203), undefined, 10), { col: "#e8e2ff", a1: 0.17 * smooth(0.1, 0.7, t), soft: 16, add: 0.4, wob: 0 }); } });
  const in_ = smooth(0.2, 1.1, t);
  return { ...K.LOOK, bloom: 0.42 * in_, vig: 0.45 * in_, grain: 0.03 * in_, fringe: 0, sat: 1, bars: 0.085 * smooth(0.5, 1.1, t), zoomBlur: 0.03 * ramp(1.8, 2.0, t) };
}

// 1. The plate, then dusk: the loop flings its spray, the ground answers, leaves shut the lens and open on him against the sun.
// Light: day to amber. Moves: spray, push, gold ring, rising stone, pillar, leaf iris, silhouette, diamonds, colour.
import * as H from "./stone-god-seal.js";
import { PUP, plate, sky, leaves, spray, backlit, oval, rise } from "./stone-god-seal-kit.js";
import { flat, hush, lens, rays, SHEET } from "./hero-kit.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, twos } from "../fx.js";
import { mix } from "../painter.js";

export const TINT = [0.36, 0.2, 0.1]; // the dusk laid over the plate
const SHUT = 1.32, SEEN = 1.64;
const arc = (cx, cy, rx, ry, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });

function answer(P, t) {
  const [x, y] = [PUP[0], PUP[1] + 36], u = outCubic(ramp(0.66, 0.98, t)), up = outBack(ramp(0.86, 1.2, t));
  if (u <= 0) return;
  for (const [r, w] of [[136, 11], [106, 4]]) for (const m of [0, Math.PI]) {
    const q = arc(x, y, r, r * 0.4, m + t * 2, m + t * 2 + Math.PI * 1.06 * u);
    P.line(q, q.map(() => w + 5), "#3a1c04"); P.line(q, q.map((_, i) => w * (0.35 + 0.65 * i / q.length)), [2.5, 1.5, 0.3]);
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.698 + 0.3, L = (150 + 90 * ((i * 7) % 3)) * outCubic(ramp(0.84, 1.1, t)), c = Math.cos(a), sn = Math.sin(a) * 0.4;
    if (L < 20) continue;
    const q = [0, 0.22, 0.45, 0.62, 1].map((u, j) => { const d = 136 + L * u, k = j && j < 4 ? 26 * (hash(i * 9 + j) - 0.5) : 0; return [x + d * c + k, y + d * sn - k * 0.7, 1]; });
    P.line(q, [11, 8, 6, 4, 0], "#3a1c04"); P.line(q, [6, 4.5, 3, 2, 0], [2.3, 1.3, 0.25]);
  }
  if (up > 0.02) {
    const k = 0.24 + 0.2 * up;
    P.with((u0, v) => [x + (u0 - 640) * k, y + (v - 262) * k * 0.8 + 40 - 96 * up, k * 1.7], () => H.stones(P));
  }
}
function pillar(P, t) {
  const u = outCubic(ramp(0.98, 1.16, t)), [x, y] = [PUP[0], PUP[1] + 40];
  if (u <= 0) return;
  for (const [w, col, soft] of [[130, [0.8, 0.4, 0.03], 60], [62, [1.0, 0.7, 0.2], 24], [22, [1.0, 0.95, 0.6], 8]]) {
    P.fill([[x - w * u, y, 1], [x - w * 0.6 * u, y - 620 * u, 1], [x + w * 0.6 * u, y - 620 * u, 1], [x + w * u, y, 1]], { col, add: 1, soft, a1: 0.85, wob: 0 });
  }
  for (let i = 0; i < 26; i++) { const v = (i * 0.137 + t * 2.6) % 1, px = x + 150 * Math.sin(i * 2.4 + t * 5) * (1 - 0.5 * v); H.leaf(P, px, y - 380 * v, 0.55 + 0.5 * ((i * 3) % 4) / 3, i + t * 7); }
}
const TONES = [[[1.2, 0.8, 0.18], "#a85e08"], ["#e08a18", "#6a3004"], ["#8a4a10", "#2e1404"], ["#4a2a10", "#180a04"]];
function iris(F, t) {
  const r = t < SHUT ? mix(860, 0, inCubic(ramp(1.06, SHUT, t))) : mix(0, 1000, ramp(SHUT + 0.02, 1.54, t) ** 1.6);
  if (t < 1.06 || r > 960) return;
  F.cels((P) => {
    P.fill(SHEET, { col: "#170a05", cut: r > 2 ? oval(640, 330, r, r * 0.82, 40) : undefined, wob: 0 });
    for (let i = 0; i < 320; i++) {
      const h = hash(i + 7), a = i * 2.39996 + (t - SHUT) * (1.6 + h), d = r + 700 * hash(i + 3) ** 0.6 - 20, deep = Math.max(0, Math.min(3, Math.floor(((d - r) / 640) * 3 + 1.6 * hash(i + 11))));
      const [col, col2] = TONES[deep];
      H.leaf(P, 640 + d * Math.cos(a), 330 + d * 0.8 * Math.sin(a), 2 + 4.8 * h * h, a + 1.6 + 2 * hash(i + 5), { col, col2 });
    }
  });
}
function clouds(P, t) {
  for (const [y, w, x, L, v] of [[330, 24, 520, 300, 30], [386, 40, 800, 420, 46], [446, 60, 500, 560, 70]]) {
    const X = x + v * (t - SHUT);
    P.line([[X - L, y + 6], [X - L * 0.3, y - 3], [X + L * 0.3, y + 3], [X + L, y - 4]], [0, w, w * 0.8, 0], "#4a2a14", { soft: 9, a1: 0.85 });
  }
}
function vista(F, t) {
  const zoom = mix(1.14, 1.0, outCubic(ramp(SHUT, 1.8, t))) + 0.04 * ramp(1.7, 2, t), cam = { x: 640, y: 350, zoom };
  const lit = rise(SEEN, SEEN + 0.2, t), ping = rise(SEEN - 0.14, SEEN - 0.06, t);
  F.jolt = shake(t, [[SEEN, 16, 0.1]]);
  sky(F, t, { sun: [640, 250], storm: 0.55, zoom: 1.08 });
  F.cels((P) => {
    P.fill(oval(640, 270, 420), { col: [0.42, 0.2, 0.02], add: 1, soft: 360, wob: 0 });
    rays(P, 640, 250, 26, 250 + 40 * lit, [0.3, 0.19, 0.04], Math.floor(t * 12), 0.012);
    P.fill(oval(640, 232, 232, 232, 48), { col: [1.3, 0.88, 0.28], col2: [0.95, 0.38, 0.03], grad: [640, 40, 640, 440], wob: 0 });
    clouds(P, t);
    burst(P, t - SEEN, 640, 300, 30, 1100, "#ffd66a", 4);
    leaves(P, t * 2, 9, 41, 0.8);
  }, cam);
  F.cels((P) => {
    const o = { t: twos(t), glow: 1.6, open: 0.74, a: [70, 560], b: [1240, 270] };
    if (lit < 0.99) P.with((x, y) => [640 + (x - 640) * 1.014, y - 8 + (y - 400) * 0.006], () => H.portrait(flat(P, [2.3, 1.35, 0.3], { a1: 1 - lit }), o));
    H.portrait(lit < 0.99 ? backlit(P, 0.87 * (1 - lit), "#140804") : P, o);
    if (lit < 1) for (const x of [587, 693]) {
      const s = 1 + 1.1 * Math.exp(-Math.max(0, t - SEEN + 0.1) * 16), a1 = ping * (1 - lit);
      P.fill(oval(x, 204, 30 * s, 24 * s), { col: [0.8, 0.42, 0.03], add: 1, soft: 22, a1, wob: 0 });
      P.fill([[x, 204 - 18 * s, 1], [x + 11 * s, 204, 1], [x, 204 + 18 * s, 1], [x - 11 * s, 204, 1]], { col: [2.8, 2.1, 0.7], a1, wob: 0 });
      P.line([[x - 46 * s, 204], [x, 204], [x + 46 * s, 204]], [0, 2.6, 0], [2.8, 2.3, 1.2], { a1, wob: 0 });
    }
  }, cam);
  F.cels((P) => {
    for (const [x, y, s, a] of [[120, 560, 5, 0.5], [1180, 180, 4.2, -0.8], [1060, 610, 2.6, 1.9], [230, 130, 2, 2.6]]) H.leaf(P, x + (x - 640) * 0.3 * (t - SHUT), y + 70 * (t - SHUT), s, a + t * 1.3, { soft: s * 2.4 });
  });
}
export function shot1(F, t) {
  if (t < 0.25) { plate(F, t); return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05, bars: 0 }; }
  const push = rise(0.25, 1.15, t), cam = lens(PUP, push, 2.35), amber = rise(0.66, 0.94, t);
  if (t < SHUT) {
    F.jolt = shake(t, [[0.66, 5, 0.12], [0.98, 11, 0.16]]);
    hush(F, t, PUP, TINT, 0.9 * rise(0.55, 1.1, t), cam);
    F.cels((P) => {
      answer(P, t);
      spray(P, Math.min(t, 0.9), { amber, out: ramp(0.25, 0.62, t) });
      burst(P, t - 0.66, PUP[0], PUP[1] + 20, 18, 300, "#ffd060", 9);
      pillar(P, t);
      leaves(P, t, Math.round(12 * amber), 3);
    }, cam);
  } else vista(F, t);
  iris(F, t);
  return {
    bloom: t < SHUT ? 0.45 * rise(0.6, 1.2, t) : 0.32, knee: 1.05, vig: 0.4 * amber, grain: 0.025, fringe: 0.002 * amber, sat: 1.04, bars: 0.085 * rise(0.3, 0.9, t),
    zoomBlur: t > SHUT ? 0.07 * (1 - ramp(SHUT, 1.55, t)) : 0.05 * ramp(1.1, SHUT, t),
    flash: Math.max(0.5 * ramp(1.9, 2.0, t), t >= SEEN ? 0.3 * (1 - ramp(SEEN, SEEN + 0.1, t)) : 0), flashC: [1, 0.86, 0.55],
  };
}

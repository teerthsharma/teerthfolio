// Shot 8, the biggest hit: a deep coil, one stroke, and the water comes round as a dragon of fire that fills the frame.
// Light: cold under the coil, then the fire. Its head ends high on the side away from the flipper and leans at the lens.
import { burst, hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { bust, head, held } from "./earring-seal.js";
import { dragon, FIRE, mane as ears, night, POST, ribbon, SNOUT, snow, tinted, WATER } from "./earring-seal-kit.js";

export const HIT = 0.35;
const SNAP = 0.9, NECK = { x: 388, y: 262, ang: 2.8 };
const ALL = [[-90, -90], [1370, -90], [1370, 810], [-90, 810]];

const stand = ({ x, y, s, ang = 0, squash = 0 }) => (px, py) => {
  const u = (px - 640) * s * (1 + 0.6 * squash), v = (py - 700) * s * (1 - squash) + 340 * s, c = Math.cos(ang), n = Math.sin(ang);
  return [x + u * c - v * n, y + u * n + v * c, s];
};
function him(P, t, st, { fire = 0, open = 0.5, pitch = 0, hilt, swing = 0, glint = 0.7 }) {
  P.with(st, () => {
    const N = fire ? tinted(P, "#ff6a18", 0.14 * fire) : tinted(P, "#0a1440", 0.14);
    bust(N, {}); head(fire ? P : N, { t, open, yaw: 0.14, pitch, wind: 1.7, swing, rim: fire ? "#ffb648" : undefined, fire: !!fire });
    held(N, { hilt, glint });
  });
}
const star = (P, [x, y], r, col = [2.4, 2.5, 2.9]) => { for (const [rx, ry] of [[r, r * 0.07], [r * 0.07, r * 0.7]]) P.fill([[x - rx, y, 1], [x, y - ry, 1], [x + rx, y, 1], [x, y + ry, 1]], { col, wob: 0 }); P.fill(oval(x, y, r * 0.5), { col: [0.5, 0.7, 1.1], add: 1, soft: r * 0.5, wob: 0 }); };

function coil(F, t) {
  const u = outCubic(ramp(0, 0.25, t)), hold = t >= 0.25, q = hold ? Math.sin((t - 0.25) * 190) * 3 : 0, deep = u + 0.14 * ramp(0.25, HIT, t);
  const st = stand({ x: 668 + q, y: 398 + 52 * deep, s: 1.0, ang: 0.17 * deep, squash: 0.15 * deep });
  const cam = { x: 640, y: 360 + 26 * deep, zoom: 1.02 + 0.15 * deep };
  night(F, t, [760, 190, 318]);
  F.cels((P) => P.fill(ALL, { col: "#02030f", a1: 0.55 * u, wob: 0 }));
  F.sky("SPEED", { t, a: "#9fd8ff", aa: 0.75 * u, b: [660, 440, mix(1.1, 0.5, u), 0], blend: "over" });
  const spiral = (from, to, r0, r1, spin) => Array.from({ length: 30 }, (_, i) => { const v = i / 29, a = mix(from, to, v) + spin, r = mix(r0, r1, v); return [660 + r * Math.cos(a), 480 + r * 0.6 * Math.sin(a)]; });
  F.cels((P) => {
    ribbon(P, spiral(-2.6, 2.4, mix(900, 500, u), mix(700, 300, u), t * 6), 56, t * 3, { claw: 1.1 });
    him(P, t, st, { open: hold ? 0.92 : mix(0.36, 0, smooth(0, 0.14, t)), pitch: 0.12 * deep, swing: -0.35 * u, glint: hold ? 0.55 : 0.3, hilt: { x: mix(436, 540, u), y: mix(582, 520, u), ang: mix(-0.34, -1.62, outBack(ramp(0.02, 0.25, t))) } });
    const hx = mix(436, 540, u), hy = mix(582, 520, u), g = mix(-0.34, -1.62, outBack(ramp(0.02, 0.25, t))), dx = Math.sin(g), dy = -Math.cos(g);
    const wound = (side) => Array.from({ length: 26 }, (_, i) => { const d = 180 + i * 22, w = 46 * Math.sin(i * 0.82 - t * 26) * side; return st(hx + dx * d - dy * w, hy + dy * d + dx * w); });
    P.line([st(hx + dx * 170, hy + dy * 170), st(hx + dx * 500, hy + dy * 500), st(hx + dx * 850, hy + dy * 850)], [16, 26, 0], [0.5, 0.9, 1.7], { add: 1, soft: 14 });
    P.line([st(hx + dx * 176 + dy * 18, hy + dy * 176 - dx * 18), st(hx + dx * 500 + dy * 22, hy + dy * 500 - dx * 22), st(hx + dx * 840, hy + dy * 840)], [7, 9, 0], [1.9, 2.2, 2.6]);
    ribbon(P, wound(1), mix(34, 26, u), t * 5, { claw: 0.55, ink: 0.55, seed: 7 });
    ribbon(P, spiral(0.1, 3.3, mix(760, 440, u), mix(620, 360, u), t * 1.4), 30, t * 4, { claw: 0.8, seed: 3 });
  }, cam);
  F.cels((P) => {
    for (let i = 0; i < 46; i++) {
      const a = hash(i + 7) * 6.283, r = 240 + 640 * ((hash(i + 3) - t * 2.6 + 4) % 1), l = 30 + 130 * u * hash(i + 9);
      P.line([[660 + r * Math.cos(a), 440 + r * 0.7 * Math.sin(a)], [660 + (r + l) * Math.cos(a), 440 + (r + l) * 0.7 * Math.sin(a)]], [6 * hash(i) + 2, 0], "#dcefff", { a1: 0.85 * u, wob: 0 });
    }
    if (hold) { const g = 1 - ramp(0.25, HIT, t); star(P, st(704, 204), 90 * g + 26); star(P, st(180, 505), 110 * g + 24); }
  }, cam);
  snow(F, t * 0.5, { n: 50, near: 4, seed: 2 });
  return { ...POST, vig: 0.6, zoomBlur: hold ? 0 : 0.05 * u, sat: 1.1 };
}

const ring = (from, sweep, n = 34) => Array.from({ length: n }, (_, i) => { const a = from + (sweep * i) / (n - 1), r = 1 + 0.045 * Math.sin((i / n) * 9); return [640 + 508 * r * Math.cos(a), 350 + 266 * r * Math.sin(a)]; });
function mane(P, from, sweep, t) {
  const n = Math.floor(Math.abs(sweep) / 0.27);
  for (let i = 1; i < n; i++) {
    const g = from + (Math.sign(sweep) * (i + 0.3 * hash(i))) * 0.27, c = Math.cos(g), s = Math.sin(g), f = 0.75 + 0.35 * hash(i + Math.floor(t * 12) * 0.13), h = (84 + 96 * hash(i + 5)) * f * Math.sin(Math.PI * (i / n)) ** 0.5;
    const back = -Math.sign(sweep), at = (out, along) => [640 + (508 + out) * c + back * along * -s, 350 + (266 + out * 0.8) * s + back * along * c * 0.55];
    P.fill([at(40, -34), at(68 + h * 0.5, 4), [...at(70 + h, 96), 1], at(64 + h * 0.34, 58), at(56, 62)], { col: i % 2 ? FIRE.mid : FIRE.light, col2: FIRE.body, grad: [...at(70 + h, 90), ...at(50, 0)], hard: 0.35, ink: FIRE.edge, inkW: 6 });
  }
}
// the stroke itself: a white crescent rising across the whole frame
function crescent(P, a) {
  const k = outCubic(a / 0.07), thin = 1 - smooth(0.09, 0.34, a);
  if (thin <= 0) return;
  const path = [[-60, 690], [190, 330], [560, 104], [960, 70], [1360, 150]].map(([x, y], i) => [i ? mix(-60, x, k) : x, i ? mix(690, y, k) : y]);
  P.line(path, [0, 190 * thin, 250 * thin, 170 * thin, 0], FIRE.mid, { a1: 0.95 });
  P.line(path.map(([x, y]) => [x, y - 14]), [0, 110 * thin, 150 * thin, 96 * thin, 0], [2.2, 1.6, 0.5]);
  P.line(path.map(([x, y]) => [x, y - 30]), [0, 42 * thin, 62 * thin, 36 * thin, 0], [2.6, 2.5, 2.2]);
}
function lick(P, x, y, dir, t, seed) {
  for (let i = 0; i < 5; i++) {
    const h = 90 + 130 * hash(i + seed) + 40 * Math.sin(t * 11 + i * 2), w = 46 + 26 * hash(i + seed + 4), bx = x + dir * i * 60, sway = 26 * Math.sin(t * 8 + i);
    const flame = (k, up) => [[bx - w * 1.5 * k, y + 80], [bx - w * k, y - h * 0.25 * up], [bx - w * 0.15 * k + sway, y - h * 0.55 * up], [bx - dir * 14 * k + sway * 1.6, y - h * up, 1], [bx + w * 0.55 * k + sway * 0.4, y - h * 0.45 * up], [bx + w * 1.5 * k, y + 80]];
    P.fill(flame(1, 1), { col: FIRE.mid, col2: FIRE.body, grad: [bx, y - h, bx, y - h * 0.2], hard: 0.6, ink: FIRE.edge, inkW: 7 });
    P.fill(flame(0.52, 0.62), { col: FIRE.foam, col2: FIRE.light, grad: [bx, y - h * 0.6, bx, y], hard: 0.6, wob: 2 });
  }
}

function snap(P, age, x, y) {
  if (age < 0 || age > 0.5) return;
  const fade = 1 - smooth(0.2, 0.5, age);
  for (let i = 0; i < 70; i++) {
    const g = -0.75 + 1.7 * hash(i + 61), r = 30 + (500 + 1900 * hash(i + 62)) * outCubic(age / 0.45), l = (50 + 190 * hash(i + 63)) * (1 - age), w = 4 + 11 * hash(i + 64) ** 2, c = Math.cos(g), n = Math.sin(g), drop = 260 * age * age;
    P.line([[x + c * Math.max(0, r - l), y + n * Math.max(0, r - l) + drop], [x + c * r, y + n * r + drop]], [0, w * fade], i % 3 ? [2.3, 1.2, 0.25] : [2.6, 2.3, 1.4], { wob: 0 });
    if (i % 9 === 0) P.fill(oval(x + c * r * 1.1, y + n * r * 1.1 + drop, 14 + 26 * hash(i + 65)), { col: [2.2, 1.3, 0.4], soft: 18, a1: 0.7 * fade, wob: 0 });
  }
}

export function shot8(F, t) {
  const a = t - HIT;
  if (a < -1e-4) return coil(F, t);
  const round = outCubic(ramp(0.03, 0.52, a)), pull = outBack(ramp(0, 0.46, a)), beat = Math.max(0, 1 - Math.abs(a - SNAP - 0.03) * 9);
  const from = 3.02 - 0.12 * a, sweep = -4.8 * round, dawn = smooth(-0.03, 0.1, a);
  night(F, t, [640, 330, 300]);
  F.cels((P) => { P.fill(ALL, { col: "#1c0307", a1: 0.9 - 0.2 * dawn, wob: 0 }); P.fill(oval(640, 340, 660, 420), { col: [0.82 + 0.2 * beat, 0.23, 0.02], add: 1, soft: 320, a1: dawn, wob: 0 }); });
  F.sky("SPEED", { t, a: "#ffb040", aa: 0.7 * dawn * (1 - 0.55 * smooth(0.2, 0.8, a) + 0.5 * beat), b: [640, 350, 0.55, 0], blend: "over" });
  const cam = { x: 640, y: 360, zoom: mix(1.28, 1.0, pull) + 0.03 * smooth(0.5, 1.55, a) + 0.025 * smooth(SNAP - 0.04, SNAP + 0.1, a) };
  const pts = ring(from, Math.min(-0.4, sweep));
  const settle = Math.exp(-a * 7) * Math.cos(a * 17), breathe = Math.sin(a * 4.2);
  const lunge = Math.exp(-Math.max(0, a - 0.07) * 11);
  const st = stand({ x: 668 - 40 * settle + 250 * lunge, y: 446 + 4 * breathe + 30 * settle + 90 * lunge, s: 0.92, ang: -0.055 - 0.17 * settle, squash: 0.07 * settle });
  // the dragon's neck: from where the ring is, swinging down to the head's place at the upper left
  const [ex, ey] = pts[pts.length - 1], [qx, qy] = pts[pts.length - 3], home = smooth(0.2, 0.55, a), grow = smooth(0.3, 0.55, round);
  const hang = Math.atan2(ey - qy, ex - qx), ang = hang + (NECK.ang - hang) * home + 0.05 * Math.sin(t * 5) - 0.1 * beat;
  const size = grow * (0.96 + 0.05 * smooth(0.4, 1.55, a) + 0.07 * beat);
  const hy = mix(ey, NECK.y + 9 * Math.cos(t * 3.6), home) + 14 * beat;
  const hx = Math.max(mix(ex, NECK.x + 12 * Math.sin(t * 3), home), cam.x + (84 - 640) / cam.zoom - SNOUT * size * Math.cos(ang)); // the nose stays in frame
  const open = a < SNAP ? 0.34 + 0.04 * Math.sin(t * 9) + 0.28 * smooth(0.55, 0.86, a) : 0.66 * (1 - ramp(SNAP, SNAP + 0.035, a));
  F.cels((P) => {
    if (a < 0.08) { P.fill(oval(900, 500, 360, 360), { col: "#ffc468", soft: 60, wob: 0 }); for (let i = 0; i < 22; i++) { const g = (i + hash(i)) * 0.2856, w = 0.05 + 0.05 * hash(i + 4), r = 520 + 500 * hash(i + 9); P.fill([[900 + 200 * Math.cos(g - w * 2), 500 + 200 * Math.sin(g - w * 2), 1], [900 + r * Math.cos(g), 500 + r * Math.sin(g), 1], [900 + 200 * Math.cos(g + w * 2), 500 + 200 * Math.sin(g + w * 2), 1]], { col: "#ffc468", wob: 0 }); } }
    if (round > 0.05) {
      mane(P, from, sweep, t);
      const neck = grow > 0 ? [[mix(ex, hx + 62, 0.5), mix(ey, hy - 82, 0.5)], [hx, hy]] : [];
      ribbon(P, [...pts, ...neck], 92, t * 1.5, { pal: FIRE, claw: 1.5, side: -1, blunt: grow });
      if (grow > 0) { P.fill(oval(hx - 40, hy, 250), { col: [0.3, 0.1, 0.01], add: 1, soft: 180, wob: 0 }); ears(P, hx, hy, ang, size, t); }
    }
    him(P, t, st, { fire: 1, open: mix(0.66, 0.52, smooth(0.5, 0.85, a)) + 0.3 * beat, pitch: -0.05 + 0.08 * smooth(0.5, 0.85, a), swing: 0.16 * Math.sin(t * 7) + 0.4 * settle, glint: ramp(0.35, 1.3, a) * 0.9, hilt: { x: mix(540, 556, ramp(0, 0.1, a)), y: mix(520, 612, ramp(0, 0.14, a)), ang: mix(-1.62, 0.94, outBack(ramp(0, 0.2, a))) } });
    crescent(P, a);
    burst(P, a - 0.02, 640, 330, 46, 950, FIRE.foam, 12);
  }, cam);
  const nose = [hx + SNOUT * 0.82 * size * Math.cos(ang), hy + SNOUT * 0.82 * size * Math.sin(ang)];
  F.cels((P) => {
    if (grow <= 0) return;
    dragon(P, hx, hy, ang, size, t, open);
    burst(P, a - SNAP, nose[0], nose[1], 34, 700, FIRE.light, 41);
  }, cam);
  F.cels((P) => { const rise = 150 * (1 - smooth(0.1, 0.5, a)); lick(P, -30, 700 + rise, 1, t, 3); lick(P, 1310, 700 + rise, -1, t, 17); });
  F.sky("EMBERS", { t, a: "#ff8a24", k: smooth(0, 0.3, a), blend: "add" });
  F.cels((P) => snap(P, a - SNAP, ...nose), cam);
  return { ...POST, bloom: 0.62, knee: 0.96, vig: 0.42, sat: 1.12, flash: 0.5 * Math.max(0, 1 - a * 7) + 0.16 * beat, flashC: [1, 0.9, 0.66], zoomBlur: 0.12 * Math.exp(-a * 12) + 0.05 * beat, zoomAt: [0.5, 0.5] };
}

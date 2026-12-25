// The one-way film's shots, in film time: arrows on the snow, the pale boy in the freight yard, a squad and its volley, the rounds that stop in a
// ring and go home in the same ring, a street sign that turns round, the laugh, the wind wound into a point, and the storm on his back.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, hush, lens, LOOK, maw, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./one-way-seal.js";

export const PUP = [634, 556];
const { RED } = S, NIGHT = "#06061a", COOL = [0.9, 0.94, 1.06];
const yard = (F, t, o = {}) => F.sky("OW_YARD", { t, a: o.a ?? [1, 0.5, 0.2], aa: o.aa ?? 0, b: [o.x ?? 980, o.y ?? 150, o.pan ?? 0, 0], ...o.cam });
const cards = (F, bg, fg, seed, r0 = 240, x = 640, y = 330) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, x, y, 72, r0, fg, seed, 0.022); });
// the ring the rounds hang in: [x, y, angle to the middle, size], nearer ones larger
const RING = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.2832 + 0.14, k = 0.75 + 0.5 * (0.5 + 0.5 * Math.sin(a)); return [640 + 430 * Math.cos(a), 330 + 250 * Math.sin(a), Math.atan2(-250 * Math.sin(a), -430 * Math.cos(a)), k]; });

export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.5), g = smooth(0.4, 0.9, t), u = ramp(1.3, 2.0, t), Y = PUP[1] + 36;
  hush(F, t, PUP, [0.3, 0.06, 0.14], 0.92 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832 + 0.2, k = outBack(ramp(0.4 + 0.03 * i, 0.7 + 0.03 * i, t)), r = 92 + 12 * Math.sin(t * 9 + i); if (Math.sin(a) > -0.3 && k > 0) P.with((x, y) => [PUP[0] + x, Y + y * 0.42], () => S.arrow(P, r * Math.cos(a), r * Math.sin(a), a, 84 * k, 7, RED)); } for (let i = 0; i < 18; i++) { const a = hash(i) * 6.28, r = 60 + 170 * hash(i + 3); P.fill(oval(PUP[0] + r * Math.cos(a), Y + r * 0.4 * Math.sin(a) - 90 * hash(i + 6) * outCubic(ramp(0.7, 1.9, t)), 4 + 5 * hash(i + 9), 4 + 4 * hash(i + 9), 8), { col: "#ffffff", a1: g, wob: 0 }); } if (u > 0) P.fill([[PUP[0] - 60 - 90 * u, Y], [PUP[0] - 60, -80], [PUP[0] + 60, -80], [PUP[0] + 60 + 90 * u, Y]], { col: [1.6, 1.5, 1.7], add: 1, soft: 44, a1: 0.8 * u, wob: 0 }); }, cam);
  return { bloom: 0.7 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t) };
}
export function rise(F, t) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: "#f4f6ff", wob: 0 }); rays(P, 640, 300, 60, 340, "#e01428", n * 9, 0.018); });
  F.cels((P) => { const D = flat(P, NIGHT); P.with((x, y) => [x, y + 420 * (1 - outBack(ramp(1.95, 2.2, t)))], () => { S.body(D); S.head(D, { t: twos(t), wind: 4 }); }); if (n >= 3) for (const s of [-1, 1]) P.fill([[640 + s * 34, 214, 1], [640 + s * 62, 194], [640 + s * 96, 190, 1], [640 + s * 72, 212]], { col: [2.2, 0.1, 0.14], wob: 0 }); }, { x: 640, y: 300, zoom: mix(0.98, 1.08, u) });
  return { bloom: 0.15, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t) };
}
export function reveal(F, t) {
  const u = ramp(2.5, 3.7, t);
  yard(F, t, { pan: 30 * u, cam: { zoom: 1 + 0.05 * u } });
  F.cels((P) => { S.body(P); S.head(lowkey(P, COOL), { t: twos(t), yaw: 0.12, pitch: 0.06, roll: 0.07, dy: 3, open: 0.9, wind: 3 }); }, { x: 640, y: mix(312, 290, u), zoom: mix(0.94, 1.1, outCubic(u)), roll: -0.04 });
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.5) * 12) };
}
// ---- 3.70 the squad ----------------------------------------------------------------------------------------------------------------------------------------------
export function squad(F, t) {
  const n = nth(t, 3.7), fire = t > 4.25;
  yard(F, t, { x: 200, a: [1.4, 0.6, 0.2], aa: fire && n % 2 ? 0.5 : 0.1 });
  F.cels((P) => { for (const [x, k, s] of [[200, 0.5, 3], [1080, 0.5, 5], [400, 0.66, 1], [880, 0.66, 2], [640, 0.92, 0]]) P.with((a, b) => [x + (a - 640) * k, 330 + (b - 330) * k + (1 - k) * 60, k], () => S.trooper(k < 0.9 ? lowkey(P, [0.6 + 0.3 * k, 0.6 + 0.3 * k, 0.8]) : P, { t: t + s, fire: fire && hash(n + s * 5) > 0.35 ? 1 : 0 })); }, { zoom: 1.04 + 0.08 * ramp(3.7, 4.7, t), y: 380 });
  return { ...LOOK, bloom: 0.55 };
}
export function volley(F, t) {
  const u = ramp(4.7, 5.35, t);
  F.cels((P) => { P.fill(SHEET, { col: "#14102e", wob: 0 }); rays(P, 640, 330, 90, 120, "#ff9a3a", nth(t, 4.7) * 9, 0.016); });
  F.cels((P) => { for (let i = 0; i < 16; i++) { const v = (hash(i) + u * 1.6) % 1, a = i * 2.4, r = 40 + 760 * v ** 2.2, k = 0.12 + 3 * v ** 2.4; S.round(P, 640 + r * Math.cos(a), 330 + r * 0.7 * Math.sin(a), a, k, 0.8); } });
  return { ...LOOK, zoomBlur: 0.14, bloom: 0.5 };
}
// ---- 5.35 they do not arrive ----------------------------------------------------------------------------------------------------------------------------------------------
export function hang(F, t) {
  const u = ramp(5.35, 6.75, t), k = 1 - 0.0 * u, stop = outCubic(ramp(5.35, 5.6, t));
  yard(F, t, { a: [1, 0.1, 0.16], aa: 0.25 * smooth(5.8, 6.2, t) });
  F.cels((P) => { S.body(P); S.head(lowkey(P, COOL), { t: twos(t), pitch: 0.04, dy: 3, open: 0.72, grin: 0, wind: 2 }); }, { x: 640, y: 300, zoom: 1.0 + 0.05 * u });
  F.cels((P) => RING.forEach(([x, y, a, s], i) => { const d = 640 * (1 - stop) - 4 * u, j = 2.5 * (1 - u) * Math.sin(t * 60 + i); S.round(P, x - d * Math.cos(a) + j, y - d * Math.sin(a), a, s * k, 0.5 * (1 - u)); const g = outBack(ramp(5.8 + 0.03 * i, 6.0 + 0.03 * i, t)); if (g > 0) { P.line(Array.from({ length: 17 }, (_, m) => [x + 26 * s * g * Math.cos(m * 0.393), y + 26 * s * g * Math.sin(m * 0.393)]), [4, 4], RED, { wob: 0 }); S.arrow(P, x - 14 * Math.cos(a), y - 14 * Math.sin(a), a + 3.1416, 120 * s * g, 9 * s, RED); } }));
  return { ...LOOK, bloom: 0.55, flash: 0.5 * Math.exp(-(t - 5.35) * 10) };
}
export function eye(F, t) {
  const u = ramp(6.75, 7.4, t);
  F.cels((P) => { P.fill(SHEET, { col: "#a00a20", wob: 0 }); rays(P, 640, 360, 44, 420, "#ff4a4a", nth(t, 6.75) * 5, 0.02); });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: 0.04, open: 1.15, wind: 3 }); }, { x: 700, y: 212, zoom: mix(4.0, 4.7, outCubic(u)), roll: 0.05 });
  F.cels((P) => { for (let i = 0; i < 9; i++) { const v = (hash(i) + t * 2.2) % 1; S.arrow(P, -200 + 1500 * v, 90 + 540 * hash(i + 4), 0, 190, 7, "#ffffff", { a1: 0.75 }); } });
  return { ...LOOK, bars: 0.15, zoomBlur: 0.1 * Math.exp(-(t - 6.75) * 18) };
}
// ---- 7.40 the street turns round ----------------------------------------------------------------------------------------------------------------------------------------------
export function sign(F, t) {
  const u = ramp(7.4, 8.3, t), r = 3.1416 * (1 + 1.4 * ramp(7.65, 7.95, t) * 0 + outBack(ramp(7.62, 7.98, t)));
  yard(F, t, { x: 180, y: 130, cam: { zoom: 1.15 } });
  F.cels((P) => { S.sign(P, 640, 320, 1.25 + 0.08 * u, r); if (t > 7.9) for (const k of [0, 1, 2]) S.arrow(P, 200 + 260 * k + 160 * ramp(7.9, 8.3, t), 560 + 16 * k, 0, 200, 12, RED); }, { roll: -0.05 + 0.03 * u });
  return { ...LOOK, flash: Math.max(0.4 * (t > 7.9) * Math.exp(-(t - 7.9) * 12), smooth(8.22, 8.3, t)) };
}
// ---- 8.30 and so do they --------------------------------------------------------------------------------------------------------------------------------------------------------
export function back(F, t) {
  const f = Math.floor((t - 8.3) * 24 + 0.01), v = inCubic(ramp(8.42, 8.9, t));
  if (t < 8.9) {
    const inv = f < 3; F.cels((P) => { P.fill(SHEET, { col: inv ? "#ffffff" : "#c80e26", wob: 0 }); rays(P, 640, 330, 90, 260, inv ? NIGHT : "#ffffff", nth(t, 8.3) * 9, 0.018); });
    F.cels((P) => { const D = inv ? flat(P, NIGHT) : P; S.body(D); S.head(D, { t: t * 2, pitch: 0.06, open: 1.1, wind: 5 }); }, { x: 640, y: 300, zoom: 1.05 });
    F.cels((P) => RING.forEach(([x, y, a, s]) => { const d = 900 * v, A = a + 3.1416, X = x + d * Math.cos(A), Y = y + d * Math.sin(A); if (v > 0.01) P.line([[x, y], [X, Y]], [0, 16 * s], RED, { a1: 0.8, wob: 0 }); S.round(P, X, Y, A, s * (1 + 1.4 * v), 1); }));
    return { ...LOOK, bloom: 0.4, zoomBlur: 0.08 * v };
  }
  const w = ramp(8.9, 9.5, t), n = nth(t, 8.9);
  yard(F, t, { x: 200, a: [2, 0.7, 0.2], aa: 0.7 });
  F.cels((P) => { [[200, 0.5], [1080, 0.5], [400, 0.66], [880, 0.66], [640, 0.92]].forEach(([x, k], i) => { const c = Math.cos((i - 2) * 1.1 * w), s = Math.sin((i - 2) * 1.1 * w), X = x + (x - 640 + (i === 4 ? 120 : 0)) * 0.9 * w, Y = 400 - 300 * outCubic(w) * (0.5 + 0.5 * hash(i)) + 120 * w * w, K = k * 0.6; P.with((a, b) => { const p = (a - 640) * (b > 480 ? Math.max(0.2, 1 - (b - 480) / 420) : 1); return [X + (p * c - (b - 330) * s) * K, Y + (p * s + (b - 330) * c) * K, K]; }, () => S.trooper(lowkey(P, [0.42, 0.3, 0.42]), { t, hue: [1.6, 0.2, 0.16] })); burst(P, t - 8.9, x, 340, 22, 900, "#ffd08a", i * 9); }); for (let i = 0; i < 10; i++) { const x = 1280 * hash(i + n), y = 660 * hash(i + n + 5); P.fill(Array.from({ length: 12 }, (_, j) => { const r = j % 2 ? 26 : 90; return [x + r * Math.cos(j * 0.5236), y + r * Math.sin(j * 0.5236), 1]; }), { col: [2.6, 1.5, 0.4], wob: 0 }); } });
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.07, flash: 0.8 * Math.exp(-(t - 8.9) * 8), flashC: [1, 0.85, 0.6] };
}
// ---- 9.50 the laugh ------------------------------------------------------------------------------------------------------------------------------------------------------------
export function laugh(F, t) {
  const u = ramp(9.5, 10.7, t), n = nth(t, 9.5), h = 0.5 + 0.5 * Math.sin(t * 36);
  F.cels((P) => { P.fill(SHEET, { col: "#0c0a1c", wob: 0 }); rays(P, 640, 300, 70, 330, n % 4 < 2 ? "#e4142c" : "#f4f6ff", n * 7, 0.022); });
  F.cels((P) => { S.body(P); S.head(P, { t: t * 2, pitch: -0.16, roll: 0.16 + 0.05 * Math.sin(t * 6), dy: 4 - 8 * h, open: 1.25, wind: 6, over: (D) => maw(D, 0.8 + 0.3 * h, ["#f5f1f2", "#a6a2ac"]) }); }, { x: 640, y: mix(280, 250, u), zoom: mix(1.15, 1.7, inCubic(u)), roll: 0.04 * Math.sin(t * 4) });
  return { ...LOOK, bloom: 0.35, fringe: 0.012, zoomBlur: 0.02 + 0.03 * h, flash: 0.6 * Math.exp(-(t - 9.5) * 10) };
}
// ---- 10.70 all the wind in the city, in one place -----------------------------------------------------------------------------------------------------------------------------------
export function point(F, t) {
  const u = ramp(10.7, 12.5, t);
  yard(F, t, { x: 1500, a: [0.7, 0.4, 1.6], aa: 0.2 + 0.35 * u, pan: 40 });
  F.sky("OW_POINT", { t, b: [640, 190, 14 + 66 * u ** 1.6, smooth(10.7, 11.5, t)], blend: "over" });
  F.cels((P) => { for (let i = 0; i < 34; i++) { const v = (hash(i) + t * 0.9) % 1, a = i * 2.4 - v * 5, r = 700 * (1 - v) + 40, x = 640 + r * Math.cos(a), y = 190 + r * 0.62 * Math.sin(a), k = 0.3 + 0.5 * hash(i + 3); if (i % 3) P.fill([0, 1.8, 3.3, 4.8].map((b, j) => [x + 26 * k * (0.7 + 0.5 * hash(i + j)) * Math.cos(b + t * 6), y + 26 * k * (0.7 + 0.5 * hash(i + j)) * Math.sin(b + t * 6), 1]), { col: "#8a8ac0", col2: "#20204a", grad: [x - 14, y - 14, x + 14, y + 14], ink: NIGHT, inkW: 2.4 }); else S.arrow(P, x, y, Math.atan2(190 - y, 640 - x) - 0.9, 110 * k + 30, 6, RED); } });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.86, 0.8, 1.16], [1, 0.94, 1.1]), { t: twos(t), pitch: -0.2, dy: 0, open: 1.1, wind: 5 }); }, { x: 640, y: 40, zoom: 0.7 });
  return { ...LOOK, bloom: 0.7, zoomBlur: 0.03 * u, flash: smooth(12.38, 12.5, t) };
}
export function release(F, t) {
  const f = Math.floor((t - 12.5) * 24 + 0.01), u = ramp(12.67, 13.4, t);
  if (f < 4) { cards(F, f % 2 ? NIGHT : "#ffffff", f % 2 ? "#b48cff" : NIGHT, f * 9, 110 + 80 * f, 640, 420); F.cels((P) => P.fill(oval(640, 420, 100 + 90 * f), { col: f % 2 ? "#ffffff" : NIGHT, wob: 0 })); return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 }; }
  yard(F, t, { x: 1500, a: [0.7, 0.3, 1.8], aa: 0.45, pan: 40 });
  F.sky("OW_POINT", { t, b: [640, 470, 90 + 130 * outCubic(u), 1], blend: "over" });
  F.cels((P) => { for (const k of [1, 0.72]) P.line(Array.from({ length: 49 }, (_, i) => [640 + k * (260 + 900 * outCubic(u)) * Math.cos(i * 0.1309), 560 + k * (260 + 900 * outCubic(u)) * 0.24 * Math.sin(i * 0.1309)]), [20 * (1 - 0.8 * u), 20 * (1 - 0.8 * u)], [2.2, 1.8, 2.8], { wob: 0 }); burst(P, t - 12.67, 640, 500, 90, 1300, "#14123a", 3); for (let i = 0; i < 13; i++) { const a = -3.0 + 2.9 * hash(i + 4), d = (180 + 480 * outCubic(u)) * (0.55 + 0.75 * hash(i + 17)), x = 640 + d * Math.cos(a), y = 520 + d * 0.8 * Math.sin(a) + 160 * u * u, k = 0.3 + 0.7 * hash(i + 29), c = Math.cos(t * 5 + i * 2) * k, s = Math.sin(t * 5 + i * 2) * k, C = [["#ff4a2a", "#8a1410"], ["#3a8cff", "#0e2c8a"], ["#ffb02a", "#94500c"]][i % 3]; P.fill([[-110, -44], [110, -44], [110, 44], [-110, 44]].map(([p, q]) => [x + p * c - q * s, y + p * s + q * c, 1]), { col: C[0], col2: C[1], grad: [x - 60, y - 40, x + 60, y + 40], hard: 0.7, ink: NIGHT, inkW: 5 }); } });
  return { ...LOOK, bloom: 0.7, flash: 0.9 * Math.exp(-(t - 12.67) * 9) };
}
// ---- 13.40 the storm on his back ------------------------------------------------------------------------------------------------------------------------------------------------------------
export function wings(F, t) {
  const u = ramp(13.4, 14.9, t), w = smooth(14.1, 14.35, t), k = outBack(ramp(13.4, 13.75, t));
  yard(F, t, { x: 640, y: 120, a: w > 0.5 ? [0.8, 0.9, 1.4] : [1, 0.1, 0.2], aa: 0.45 });
  F.sky("OW_WINGS", { t, b: [640, 420, 760 * k + 1, w], blend: "over" });
  F.cels((P) => { if (w > 0) { const R = 120 * outBack(ramp(14.15, 14.4, t)); P.line(Array.from({ length: 41 }, (_, i) => [640 + R * Math.cos(i * 0.1571), 96 + R * 0.24 * Math.sin(i * 0.1571)]), [9, 9], [2.4, 2.3, 1.8], { wob: 0 }); } });
  F.cels((P) => { S.body(P); S.head(w > 0.5 ? P : lowkey(P, [0.8, 0.62, 0.72], [0.95, 0.76, 0.82]), { t: twos(t), pitch: 0.02, dy: 3, open: 0.9, grin: 0, wind: 5 }); }, { x: 640, y: 260 + 14 * u, zoom: 0.78 });
  motes(F, t, w > 0.5 ? [1.8, 2, 2.6] : [2, 0.2, 0.3], 80);
  return { ...LOOK, bloom: 0.55, flash: Math.max(0.6 * Math.exp(-(t - 13.4) * 8), 0.8 * Math.max(0, 1 - Math.abs(t - 14.2) * 9)) };
}
export function still(F, t) {
  const u = ramp(14.9, 16, t);
  yard(F, t, { x: 300, y: 150 });
  F.cels((P) => { S.body(P); S.head(lowkey(P, COOL), { t: twos(t), yaw: -0.16, pitch: 0.04, roll: -0.05, dy: 3, open: 0.82, grin: 0.5, wind: 2 }); }, { x: 590, y: 262, zoom: mix(1.16, 1.28, outCubic(u)), roll: -0.03 });
  motes(F, t, RED, 40);
  return { ...LOOK, flash: Math.max(0.5 * (1 - smooth(14.9, 15.05, t)), smooth(15.88, 16, t)) };
}
export const home = (F, t) => homeward(F, t, {
  t0: 16, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 3 }); }, tint: [0.3, 0.06, 0.14], light: [1.2, 1.2, 1.3], glow: [0.8, 0.8, 1.1], spark: "#ffffff",
  extra: (G, tt, cam) => { const g = 1 - smooth(16.62, 17, tt); if (g > 0) G.cels((P) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832 + 0.2, r = 180 - 60 * ramp(16, 17, tt); if (Math.sin(a) > -0.3) P.with((x, y) => [PUP[0] + x, PUP[1] + 36 + y * 0.42], () => S.arrow(P, r * Math.cos(a), r * Math.sin(a), a + 3.1416, 80 * g, 7 * g, RED)); } }, cam); },
});

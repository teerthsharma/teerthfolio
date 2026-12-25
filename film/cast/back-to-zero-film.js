// The back-to-zero film's shots, in film time: an arrow in the snow, the boy at the Colosseum, the boss who cuts out time, the pale stand that
// hands it back, the rush, and the well that has no bottom.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import * as S from "./back-to-zero-seal.js";
import { flat, homeward, hush, keep, lens, LOOK, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import { cry, CRY, heat, menace, PAST, punch, sound, STAND, volley } from "./rush-kit.js";

export const PUP = [652, 540];
const DAWN = [2.2, 1.6, 0.7], PLUM = "#1c0630", ROSE = "#ff6ab4", CREAM = "#fff3cf";
const rome = (F, t, o = {}) => F.sky("BZ_ROME", { t, a: o.a ?? [1, 0.5, 0.6], aa: o.aa ?? 0.12, b: [o.x ?? 860, o.y ?? 150, o.r ?? 84, o.pan ?? 0], ...o.cam });
const petals = (F, t, n = 46) => F.cels((P) => { for (let i = 0; i < n; i++) { const u = (hash(i) + t * (0.12 + 0.16 * hash(i + 5))) % 1, x = 1400 * ((hash(i + 9) + 0.3 * u) % 1) - 60, y = -40 + 800 * u, r = 5 + 12 * hash(i + 13) ** 2, a = t * 3 * (hash(i + 2) - 0.5) + i, w = 0.35 + 0.6 * Math.abs(Math.sin(t * 2.2 + i)); P.fill([[x - r * Math.cos(a), y - r * Math.sin(a), 1], [x - r * w * Math.sin(a), y + r * w * Math.cos(a)], [x + r * Math.cos(a), y + r * Math.sin(a), 1], [x + r * w * Math.sin(a), y - r * w * Math.cos(a)]], { col: i % 3 ? "#ff9ad0" : "#ffe08a", wob: 0 }); } });
const cards = (F, t, bg, fg, seed, r0 = 300) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 330, 70, r0, fg, seed, 0.022); });

// ---- 0.00 the arrow falls beside the pup and the snow flowers ----------------------------------------------------------------------------------------
const RING = Array.from({ length: 26 }, (_, i) => { const a = i * 2.39996, r = 70 + 17 * i ** 0.72 * 1.6; return [PUP[0] + r * Math.cos(a) * 1.25, PUP[1] + 44 + r * Math.sin(a) * 0.42, 9 + 9 * hash(i + 3), 0.85 + 0.03 * i, i % 3 ? "#ff8ac8" : "#fff0a0"]; }).filter(([x, y]) => Math.abs(x - PUP[0]) > 88 || y > PUP[1] + 74).sort((a, b) => a[1] - b[1]);
export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.4), g = smooth(0.4, 0.9, t), fall = inCubic(ramp(0.45, 0.8, t)), u = ramp(1.35, 2.0, t);
  hush(F, t, PUP, [0.3, 0.08, 0.3], 0.92 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => {
    for (const [x, y, r, when, col] of RING) if (y < PUP[1] + 30) S.flower(P, x, y, r, outBack(ramp(when, when + 0.25, t)), col, x);
    if (t > 0.45) S.arrow(P, PUP[0] + 96, PUP[1] + 42 - 700 * (1 - fall), 1.571 + 0.12 * Math.exp(-(t - 0.8) * 7) * Math.sin(t * 60) * (t > 0.8), 118);
    for (const [x, y, r, when, col] of RING) if (y >= PUP[1] + 30) S.flower(P, x, y, r, outBack(ramp(when, when + 0.25, t)), col, x);
    if (t > 0.8) burst(P, t - 0.8, PUP[0] + 96, PUP[1] + 40, 22, 260, "#ffe25a", 4);
    if (u > 0) P.fill([[PUP[0] - 60 - 80 * u, PUP[1] + 46], [PUP[0] - 50, -80], [PUP[0] + 50, -80], [PUP[0] + 60 + 80 * u, PUP[1] + 46]], { col: [1.7, 0.9, 1.1], add: 1, soft: 44, a1: 0.7 * u, wob: 0 });
  }, cam);
  return { bloom: 0.7 * g, knee: 0.9, vig: 0.35 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.8, 1.95, t), flashC: [1, 0.85, 0.94] };
}
// ---- 1.95 dark on the sun ------------------------------------------------------------------------------------------------------------------------------
export function rise(F, t) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: ROSE, wob: 0 }); rays(P, 640, 300, 56, 360, "#ffd0e8", n * 9, 0.02); P.fill(oval(640, 280, 320, 320, 40), { col: "#fff0b0", wob: 0 }); });
  F.cels((P) => { const D = flat(P, PLUM); P.with((x, y) => [x, y + 420 * (1 - outBack(ramp(1.95, 2.25, t)))], () => { S.body(D); S.head(D, { t: twos(t) }); }); if (n >= 3) for (const s of [-1, 1]) P.fill([[640 + s * 32, 216, 1], [640 + s * 62, 196], [640 + s * 102, 192, 1], [640 + s * 78, 212]], { col: "#3affd0", wob: 0 }); }, { x: 640, y: 320, zoom: mix(1.0, 1.1, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [1, 0.85, 0.94] };
}
// ---- 2.50 him --------------------------------------------------------------------------------------------------------------------------------------------
export function reveal(F, t) {
  const u = ramp(2.5, 3.75, t);
  rome(F, t, { pan: 40 * u, cam: { zoom: 1 + 0.06 * u } });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.2 - 0.08 * u, pitch: -0.06, roll: 0.04, dy: 3, open: 0.86 }); }, { x: 640, y: mix(330, 306, u), zoom: mix(0.92, 1.08, outCubic(u)), roll: 0.03 });
  petals(F, t);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.5) * 12) };
}
// ---- 3.75 the boss, and what stands behind him -----------------------------------------------------------------------------------------------------------------
export function rival(F, t) {
  const u = ramp(3.75, 4.8, t), k = outBack(ramp(4.15, 4.5, t));
  F.cels((P) => { P.fill(SHEET, { col: "#a0102e", col2: "#1c0418", grad: [640, 40, 640, 700], wob: 0 }); rays(P, 640, 260, 60, 330, "#ff3a4a", nth(t, 3.75) * 3, 0.018); });
  if (k > 0) F.cels((P) => P.with((x, y) => [x, y + 420 * (1 - k)], () => S.king(P, { glow: 1.1 })), { x: 640, y: 318, zoom: 0.96 });
  F.cels((P) => menace(P, t, [[170, 200, 120, -0.1], [1130, 300, 110, 0.1]], { fill: "#ff7a8a" }));
  F.cels((P) => S.boss(P, { t: twos(t), look: [2, 0], wind: 2 }), { x: 640, y: mix(330, 20, smooth(4.1, 4.5, t)), zoom: mix(1.1, 0.78, smooth(4.1, 4.5, t)) + 0.05 * u });
  return LOOK;
}
// ---- 4.80 he cuts the moment out ---------------------------------------------------------------------------------------------------------------------------------
export function erased(F, t) {
  const u = ramp(4.8, 5.65, t), k = 0.62 * outCubic(ramp(4.85, 5.6, t));
  rome(F, 3.75, { pan: 40 });
  F.cels((P) => { S.body(P); S.head(P, { t: 3.7, yaw: 0.12, pitch: -0.06, roll: 0.04, dy: 3, open: 0.86 }); }, { x: 640, y: 306, zoom: 1.08 });
  F.sky("BZ_BREAK", { t, tex: keep(F), k, b: [640, 300, 0, 0] });
  if (u > 0.35) F.cels((P) => { const v = ramp(0.35, 1, u); P.with((x, y) => [x - 760 * (1 - outCubic(v)), y], () => S.king(P, { glow: 1.3 })); }, { x: 860, y: 300, zoom: 1.15, roll: -0.08 });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.1 * Math.exp(-(t - 4.8) * 10), flash: 0.8 * Math.exp(-(t - 4.8) * 14) };
}
// ---- 5.65 the blow lands, on an empty shell ------------------------------------------------------------------------------------------------------------------------
const CROWN = { au: ["#efe4ea", "#8c7a96", "#4a2a4a"], hide: ["#e8283c", "#7a0a24"] };
export function blow(F, t) {
  const a = t - 5.65, f = Math.floor((t - 6.0) * 24 + 0.01);
  if (f < 0) {
    const u = inCubic(ramp(0, 0.35, a));
    F.cels((P) => { P.fill(SHEET, { col: "#5a0a24", wob: 0 }); rays(P, 640, 340, 90, 220, "#ff4a5a", nth(t, 5.65) * 7, 0.024); });
    F.cels((P) => { S.body(P); S.head(P, { t, yaw: 0.05, open: 0.9 }); }, { x: 640, y: 250, zoom: 1.25 });
    F.cels((P) => punch(P, mix(1240, 700, u), mix(620, 330, u), mix(2.6, 1.25, u), -0.5, [1400, 900, 2.4], CROWN));
    return { ...LOOK, zoomBlur: 0.08 * u };
  }
  if (f < 3) {
    const [bg, fg] = f % 2 ? [PLUM, "#ff4a5a"] : ["#ffffff", PLUM];
    cards(F, t, bg, fg, f * 7, 200);
    F.cels((P) => { const D = flat(P, fg); S.body(D); S.head(D, { t }); }, { x: 640, y: 250, zoom: 1.25 }); F.cels((P) => punch(flat(P, f % 2 ? CREAM : "#e8283c"), 700, 330, 1.25, -0.5, [1400, 900, 2.4]));
    return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 };
  }
  // what he hit was only the outside of something
  const u = ramp(6.125, 6.6, t);
  F.cels((P) => { P.fill(SHEET, { col: "#ff7ab8", col2: "#5a1a9a", grad: [640, 60, 640, 700], wob: 0 }); rays(P, 640, 330, 70, 200, "#fff3c0", nth(t, 6.1) * 5, 0.03); P.fill(oval(640, 330, 210 + 260 * u, 210 + 260 * u, 40), { col: [1, 0.6, 0.3], add: 1, soft: 120, a1: 0.35, wob: 0 }); });
  F.cels((P) => S.requiem(flat(P, [1.12, 1.02, 0.8]), { t }), { x: 640, y: 300, zoom: 1.0 + 0.1 * u });
  F.cels((P) => { for (let i = 0; i < 34; i++) { const A = hash(i) * 6.283, v = 90 + 700 * outCubic(u) * (0.4 + hash(i + 7)), x = 640 + v * Math.cos(A), y = 320 + v * 0.8 * Math.sin(A), r = 26 + 50 * hash(i + 11), th = A + 3 * u * (hash(i + 5) - 0.5); P.fill([0, 1.9, 3.6, 5].map((b, j) => [x + r * (0.6 + 0.5 * hash(i * 4 + j)) * Math.cos(th + b), y + r * (0.6 + 0.5 * hash(i * 4 + j)) * Math.sin(th + b), 1]), { col: "#fff3cf", col2: "#c98a52", grad: [x - r, y - r, x + r, y + r], hard: 0.8, ink: "#4a1c30", inkW: 4 }); } });
  return { ...LOOK, bloom: 0.35, flash: 0.6 * Math.exp(-(t - 6.125) * 9), flashC: [1, 0.95, 0.8] };
}
// ---- 6.60 the pale one stands up behind him -------------------------------------------------------------------------------------------------------------------------------
export function stand(F, t) {
  const u = ramp(6.6, 7.95, t), up = outBack(ramp(6.6, 7.05, t));
  rome(F, t, { x: 640, y: 130, r: 210, aa: 0.35, a: [1.6, 1, 0.6] });
  F.cels((P) => rays(P, 640, 230, 36, 300, "#ffe6a0", 3, 0.012), { zoom: 1 });
  F.cels((P) => P.with((x, y) => [x, y + 340 * (1 - up)], () => S.requiem(P, { t, glow: 1.1 + 0.3 * Math.sin(t * 20) })), { x: 640, y: mix(330, 316, u), zoom: 0.94 });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: -0.06, open: 0.8, dy: 2 }); }, { x: 640, y: 92, zoom: 0.64 });
  petals(F, t, 30);
  return { ...LOOK, bloom: 0.65, bars: 0.07, flash: 0.5 * Math.exp(-(t - 6.6) * 9), flashC: [1, 0.95, 0.8] };
}
export function gaze(F, t) {
  const u = ramp(7.95, 8.45, t);
  F.cels((P) => { P.fill(SHEET, { col: "#5a1a9a", wob: 0 }); rays(P, 640, 300, 50, 300, "#ff9ad0", nth(t, 7.95) * 5, 0.02); });
  F.cels((P) => S.requiem(P, { t, glow: 1.3 }), { x: 640, y: 214, zoom: mix(3.1, 3.5, outCubic(u)) });
  return { ...LOOK, bars: 0.15, bloom: 0.4, zoomBlur: 0.1 * Math.exp(-(t - 7.95) * 18) };
}
// ---- 8.45 all of it runs back: the blow, the king, the boss, the broken moment ---------------------------------------------------------------------------------------------------
export function back(F, t) {
  const u = ramp(8.45, 10.2, t), T = u < 0.22 ? mix(5.98, 5.66, u / 0.22) : u < 0.62 ? mix(5.6, 4.82, (u - 0.22) / 0.4) : mix(4.78, 3.9, (u - 0.62) / 0.38);
  (T >= 5.65 ? blow : T >= 4.8 ? erased : rival)(F, T);
  const k = smooth(8.45, 8.6, t) * (1 - 0.35 * smooth(9.9, 10.2, t));
  F.sky("BZ_BACK", { t, tex: keep(F), k, b: [640, 330, 0, 0] });
  // the hands of it, turning the wrong way
  F.cels((P) => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 640 + s * (300 + 90 * i) , w = 46, o = { col: [2, 1.5, 0.6], a1: 0.9 - 0.2 * i, wob: 0 }; if (s < 0) P.fill([[x - w, 330, 1], [x + w * 0.4, 330 - w, 1], [x + w * 0.4, 330 + w, 1]], o); } });
  return { ...LOOK, bloom: 0.4, fringe: 0.014, flash: 0.7 * Math.exp(-(t - 8.45) * 12) };
}
// ---- 10.20 the boss is where he began -----------------------------------------------------------------------------------------------------------------------------------------------------
export function sentence(F, t) {
  const u = ramp(10.2, 11.5, t);
  if (t < 10.75) {
    F.cels((P) => { P.fill(SHEET, { col: "#3a0a5a", col2: "#12041e", grad: [640, 40, 640, 700], wob: 0 }); rays(P, 640, 260, 50, 330, "#c04aff", nth(t, 10.2) * 3, 0.016); });
    F.cels((P) => S.boss(P, { t: twos(t), wide: 1, look: [1, -2], wind: 1 }), { x: 640, y: 262, zoom: 1.35 + 0.2 * u });
    F.cels((P) => { for (let i = 0; i < 4; i++) { const v = (t * 1.6 + i * 0.29) % 1, x = [512, 770, 548, 736][i]; P.fill([[x, 130 + 150 * v], [x + 8, 152 + 150 * v], [x, 162 + 150 * v], [x - 8, 152 + 150 * v]], { col: "#bfe4ff", ink: "#12041e", inkW: 3 }); } }, { x: 640, y: 262, zoom: 1.35 });
    return LOOK;
  }
  rome(F, t, { x: 300, y: 170, r: 110, pan: -60 });
  F.cels((P) => S.requiem(lowkey(P, [0.92, 0.74, 0.9], [1, 0.9, 1]), { t }), { x: 430, y: 300, zoom: 0.86 });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.24, pitch: 0.04, roll: 0.05, dy: 4, open: 0.72, look: [5, 0] }); }, { x: 800, y: 270, zoom: 1.12 + 0.05 * u, roll: 0.03 });
  petals(F, t, 30);
  return LOOK;
}
// ---- 11.50 the rush ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function rush(F, t) {
  const n = Math.floor(t * 12), beat = Math.exp(-((t * 12) % 1) * 3), out = { ...LOOK, bloom: 0.4, zoomBlur: 0.02, fringe: 0.012 }, dawn = STAND.dawn;
  if (t < 12.5) {
    const u = ramp(11.5, 12.5, t);
    heat(F, t, "#ff4aa0", "#4a0c7a", "#ffd23a");
    F.cels((P) => S.requiem(P, { t, glow: 1.3 }), { x: 640, y: 270, zoom: 1.0 + 0.12 * u + 0.03 * beat, roll: 0.03 * (n & 1 ? 1 : -1) });
    volley(F, t, 8 + Math.floor(6 * u), { stand: dawn });
    F.cels((P) => { cry(P, t, 96, 40, 150, 6, CRY.gold); cry(P, t + 0.2, 1170, -30, 150, 6, CRY.gold); });
    return { ...out, flash: 0.35 * beat * (n % 3 === 0), flashC: [1, 0.8, 0.9] };
  }
  if (t < 13.2) {
    const u = ramp(12.5, 13.2, t);
    heat(F, t, "#ffb21c", "#c2341c", "#fff3c0");
    F.cels((P) => { cry(P, t, 150, 60, 190, 5, CRY.white); cry(P, t + 0.2, 1090, -40, 190, 5, CRY.white); });
    F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: 0.06, dy: 4, open: 1.02, grin: 0.8 }); }, { x: 640 + 5 * (n & 1 ? 1 : -1), y: 224, zoom: mix(1.5, 1.9, u) + 0.05 * beat, roll: 0.04 * (n & 1 ? 1 : -1) });
    volley(F, t, 6, { r0: 500, sx: 560, sy: 800, stand: dawn });
    return { ...out, zoomBlur: 0.03 };
  }
  if (t < 14.2) {
    const u = ramp(13.2, 14.2, t), dark = n % 4 === 3;
    if (dark) cards(F, t, CREAM, PLUM, n * 11, 240); else heat(F, t, "#d23a9a", "#2a0a5a", "#ffb0e0");
    F.cels((P) => S.boss(dark ? flat(P, PLUM) : P, { t, wide: 1, look: [3, -2], wind: 5 }), { x: 640 + 46 * (hash(n) - 0.5), y: 270 + 30 * (hash(n + 7) - 0.5), zoom: 1.15 + 0.1 * u, roll: 0.22 * (hash(n + 3) - 0.5) });
    for (const past of [1, 0]) F.cels((P) => { const D = past ? lowkey(P, ...PAST[0]) : P; for (let i = 0; i < 9; i++) { const h = (n - past) * 23 + i * 5, a = ((i + hash(h)) / 9) * 6.2832, r = mix(150, 330, hash(h + 1)); punch(D, 640 + r * 1.25 * Math.cos(a), 330 + r * 0.8 * Math.sin(a), mix(0.7, 1.15, hash(h + 2)), a - 1.5708, null, dawn); } });
    F.cels((P) => { const c = dark ? CRY.red : CRY.gold; cry(P, t, 80, 30, 130, 7, c); cry(P, t + 0.2, 1200, -40, 130, 7, c); if (u > 0.4) { cry(P, t + 0.1, 300, -60, 110, 7, c); cry(P, t + 0.3, 990, -20, 110, 7, c); } });
    return { ...out, flash: 0.3 * beat * (n % 2), flashC: [1, 0.9, 0.95] };
  }
  const f = Math.floor((t - 14.2) * 24 + 0.01), [bg, fg] = f % 2 ? [PLUM, "#ffd23a"] : ["#ffffff", "#c2187a"], ink = f % 2 ? { fill: "#ff6ab4", edge: "#fff3cf" } : { fill: "#ffd23a", edge: PLUM };
  cards(F, t, bg, fg, f * 19, 60 + 60 * f);
  F.cels((P) => { sound(P, "mu", 400, 400, 340, { rot: -0.1, w: 0.2, ...ink }); sound(P, "da", 800, 400, 340, { rot: -0.1, w: 0.2, ...ink }); });
  return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 };
}
// ---- 14.45 and he never arrives -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function well(F, t) {
  const u = ramp(14.45, 15.7, t), k = 0.62 * (1 - outCubic(u)) + 0.13, a = 0.4 + 5 * u;
  F.sky("BZ_WELL", { t, b: [640, 340, 0, 0] });
  for (const [d, dim] of [[0.2, 0.55], [0, 1]]) F.cels((P) => { const D = dim < 1 ? lowkey(P, [dim, dim * 0.5, dim], [dim, dim * 0.6, dim]) : P, A = a - d * 2.4, K = k * (1 + d * 1.6), c = Math.cos(A), s = Math.sin(A); P.with((x, y) => { const v = smooth(430, 780, y), X = (x - 640) * (1 - 0.86 * v), Y = y - 330 + 260 * v; return [640 + 150 * d * Math.cos(A) + (X * c - Y * s) * K, 340 + 150 * d * Math.sin(A) + (X * s + Y * c) * K, K]; }, () => S.boss(D, { t, wide: 1, wind: 6 })); });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.05, flash: 0.7 * Math.exp(-(t - 14.45) * 10), flashC: [1, 0.9, 0.95] };
}
// ---- 15.70 quiet again ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function still(F, t) {
  const u = ramp(15.7, 16.9, t);
  rome(F, t, { x: 940, y: 170, r: 120, pan: 20 * u, cam: { zoom: 1.03 + 0.04 * u } });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: -0.2, pitch: -0.08 + 0.05 * u, roll: -0.05, dy: 3, open: mix(0.25, 0.82, smooth(16.0, 16.25, t)) }); }, { x: 690, y: 268, zoom: mix(1.18, 1.32, outCubic(u)), roll: -0.03 });
  petals(F, t, 60); motes(F, t, DAWN, 30);
  return { ...LOOK, flash: Math.max(0.8 * (1 - smooth(15.7, 15.85, t)), smooth(16.78, 16.9, t)), flashC: [1, 0.85, 0.94] };
}
export const home = (F, t) => homeward(F, t, {
  t0: 16.9, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d }); }, tint: [0.3, 0.08, 0.3], light: [1.25, 0.95, 1.05], glow: [0.95, 0.35, 0.6], spark: "#ffb0dc",
  extra: (G, tt, cam) => { const g = 1 - smooth(17.55, 17.95, tt); if (g > 0) G.cels((P) => { for (const [x, y, r, when, col] of RING) S.flower(P, x, y, r, g * (0.8 + 0.2 * hash(when)), col, x); }, cam); },
});

// The last-smash film's shots, in film time: a small pup lit like a comic cover, the big man over the broken city, the masked man and his blast,
// the people, the fist, the clash, the last blow, the wind that stands up out of it, and one arm raised.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, hush, lens, LOOK, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./last-smash-seal.js";
import { punch } from "./rush-kit.js";

export const PUP = [700, 550];
const GOLD = [2.3, 1.7, 0.5], NIGHT = "#0a0a24", SUN = "#ffd23c";
const ward = (F, t, o = {}) => F.sky("LS_WARD", { t, a: o.a ?? [1, 0.6, 0.3], aa: o.aa ?? 0, b: [o.x ?? 200, o.dawn ?? 0, o.pan ?? 0, o.dust ?? 0.3], ...o.cam });
const blaze = (F, t, hue, o = {}) => F.sky("LS_BLAZE", { t, b: [o.x ?? 640, o.y ?? 320, hue, o.turn ?? 0.2 * Math.floor(t * 12)], ...o.cam });
const cards = (F, bg, fg, seed, r0 = 240, x = 640, y = 330) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, x, y, 72, r0, fg, seed, 0.022); });
const wind = (P, t, n, col = "#ffffff", a1 = 0.7) => { for (let i = 0; i < n; i++) { const y = 720 * hash(i), v = (hash(i + 4) + t * (2.4 + 2 * hash(i + 8))) % 1, x = 1500 - 1800 * v, l = 200 + 320 * hash(i + 12); P.line([[x, y], [x + l * 0.5, y + 6], [x + l, y]], [0, 3 + 7 * hash(i + 2), 0], col, { a1, wob: 0 }); } };

export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.5), g = smooth(0.4, 0.9, t), u = ramp(1.3, 2.0, t);
  hush(F, t, PUP, [0.1, 0.14, 0.42], 0.92 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => { const [x, y] = [PUP[0], PUP[1] + 40]; for (let i = 0; i < 16; i++) { const a = i * 0.3927 + t * 0.5, k = outBack(ramp(0.4 + 0.02 * i, 0.75 + 0.02 * i, t)), r0 = 96, r1 = r0 + (i % 2 ? 60 : 110) * k; if (Math.sin(a) > -0.25) P.fill([[x + r0 * Math.cos(a - 0.09), y + r0 * 0.42 * Math.sin(a - 0.09), 1], [x + r1 * Math.cos(a), y + r1 * 0.42 * Math.sin(a), 1], [x + r0 * Math.cos(a + 0.09), y + r0 * 0.42 * Math.sin(a + 0.09), 1]], { col: i % 2 ? [2.2, 0.5, 0.4] : GOLD, wob: 0 }); } if (u > 0) P.fill([[x - 60 - 90 * u, y], [x - 60, -80], [x + 60, -80], [x + 60 + 90 * u, y]], { col: [1.8, 1.35, 0.4], add: 1, soft: 44, a1: 0.8 * u, wob: 0 }); }, cam);
  return { bloom: 0.7 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t), flashC: [1, 0.92, 0.6] };
}
export function rise(F, t) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  blaze(F, t, 2, { y: 300 });
  F.cels((P) => { const D = flat(P, NIGHT); P.with((x, y) => [x, y + 460 * (1 - outBack(ramp(1.95, 2.25, t)))], () => { S.body(D); S.head(D, { t: twos(t) }); }); if (n >= 3) for (const s of [-1, 1]) P.fill(oval(640 + s * 58, 205, 9, 6, 12), { col: [0.6, 1.6, 2.6], wob: 0 }); }, { x: 640, y: 290, zoom: mix(0.9, 1.0, u) });
  return { bloom: 0.25, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [1, 0.92, 0.6] };
}
// ---- 2.50 he is here -------------------------------------------------------------------------------------------------------------------------------------------
export function reveal(F, t) {
  const u = ramp(2.5, 3.9, t), k = outBack(ramp(2.75, 2.95, t));
  ward(F, t, { x: 120, pan: 40 * u });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: -0.08, dy: 3, yaw: 0.08 }); }, { x: 640, y: mix(300, 280, u), zoom: mix(0.86, 0.98, outCubic(u)), roll: -0.03 });
  if (k > 0) F.cels((P) => { S.word(P, "I AM", 240, 190, 100 * k, { rot: -0.12 }); S.word(P, "HERE!", 1036, 236, 94 * k, { rot: -0.08 }); });
  motes(F, t, GOLD, 40);
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.1 * Math.exp(-(t - 2.5) * 12) };
}
// ---- 3.90 the man under the city -----------------------------------------------------------------------------------------------------------------------------------
export function foe(F, t) {
  const u = ramp(3.9, 4.9, t);
  F.cels((P) => { P.fill(SHEET, { col: "#7a1428", col2: "#12061c", grad: [640, 40, 640, 700], wob: 0 }); rays(P, 640, 250, 50, 330, "#d8303a", nth(t, 3.9) * 3, 0.016); });
  F.cels((P) => S.foe(P, { t }), { x: 640, y: mix(330, 300, u), zoom: mix(1.02, 1.16, outCubic(u)), roll: 0.03 });
  return LOOK;
}
export function blast(F, t) {
  const u = ramp(4.9, 5.5, t);
  F.cels((P) => { P.fill(SHEET, { col: "#3a0c34", wob: 0 }); rays(P, 420, 330, 90, 160 + 120 * u, "#ff6a7a", nth(t, 4.9) * 9, 0.026); });
  F.cels((P) => S.foe(P, {}), { x: 330, y: 330, zoom: 0.8 });
  F.cels((P) => punch(P, 420 - 40 * inCubic(u), 350, 0.9 + 2.2 * inCubic(u), -0.2, [980, 420, 0.9], S.CLAW));
  return { ...LOOK, bloom: 0.4, zoomBlur: 0.12 * u, flash: smooth(5.42, 5.5, t), flashC: [1, 0.8, 0.9] };
}
// ---- 5.50 he stands in it ----------------------------------------------------------------------------------------------------------------------------------------------
export function stands(F, t) {
  const u = ramp(5.5, 6.7, t), n = nth(t, 5.5);
  ward(F, t, { x: 900, dust: 1, a: [1, 0.5, 0.6], aa: 0.35 });
  F.cels((P) => { S.body(P); S.head(P, { t: t * 2, wind: 5, yaw: -0.22, pitch: 0.12, roll: 0.06, dy: 5, grin: 1.0 }); }, { x: 640 + 6 * (n & 1 ? 1 : -1), y: 268, zoom: 1.15 + 0.12 * u, roll: 0.05 });
  F.cels((P) => { wind(P, t, 46); for (let i = 0; i < 18; i++) { const v = (hash(i) + t * 1.9) % 1, x = 1400 - 1600 * v, y = 80 + 600 * hash(i + 3), r = 12 + 34 * hash(i + 6), a = t * 8 + i; P.fill([0, 1.7, 3.4, 4.9].map((b, j) => [x + r * (0.7 + 0.4 * hash(i * 4 + j)) * Math.cos(a + b), y + r * (0.7 + 0.4 * hash(i * 4 + j)) * Math.sin(a + b), 1]), { col: "#8a7a94", col2: "#2c2038", grad: [x - r, y - r, x + r, y + r], ink: NIGHT, inkW: 4 }); } });
  return { ...LOOK, bloom: 0.4, flash: 0.7 * Math.exp(-(t - 5.5) * 7) };
}
// ---- 6.70 everyone behind him --------------------------------------------------------------------------------------------------------------------------------------------
export function people(F, t) {
  const u = ramp(6.7, 7.9, t);
  ward(F, t, { x: 640, pan: 20 * u, dust: 0.5, a: [1, 0.8, 0.4], aa: 0.2 });
  F.cels((P) => { const D = flat(P, NIGHT); S.body(D); S.head(D, { t: twos(t), wind: 2 }); }, { x: 640, y: 240, zoom: 0.52 });
  F.cels((P) => rays(P, 640, 330, 26, 230, [0.5, 0.36, 0.1], 3, 0.02), {});
  F.cels((P) => S.crowd(P, t), { zoom: 1 + 0.05 * u });
  return { ...LOOK, bloom: 0.5 };
}
// ---- 7.90 the fist closes --------------------------------------------------------------------------------------------------------------------------------------------------
export function fist(F, t) {
  const u = ramp(7.9, 9.0, t), c = outBack(ramp(8.05, 8.35, t));
  F.cels((P) => { P.fill(SHEET, { col: "#142c82", wob: 0 }); rays(P, 640, 340, 60, 300, "#4a86ff", nth(t, 7.9) * 5, 0.02); });
  F.cels((P) => { P.fill(oval(640, 350, 300, 300, 30), { col: [0.9, 0.62, 0.12], add: 1, soft: 160, a1: 0.8 * c, wob: 0 }); punch(P, 640, 330, 2.0 + 0.35 * c + 0.1 * u, 0.06 * Math.sin(t * 40) * u, undefined, S.GLOVE); for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.29, w = 2 + 5 * hash(i + nth(t, 7.9)); P.line([0, 1, 2, 3].map((k) => [640 + (190 + 70 * k) * Math.cos(a) + 24 * (hash(i * 5 + k + nth(t, 7.9)) - 0.5), 330 + (170 + 70 * k) * Math.sin(a) + 24 * (hash(i * 7 + k + nth(t, 7.9)) - 0.5)]), [w * c, w * c, 0], GOLD, { wob: 0 }); } });
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.05 * u };
}
// ---- 9.00 two answers meet --------------------------------------------------------------------------------------------------------------------------------------------------
export function clash(F, t) {
  const u = inCubic(ramp(9.0, 9.35, t)), f = Math.floor((t - 9.35) * 24 + 0.01), x = 220 * (1 - u);
  if (f >= 0 && f < 4) { cards(F, f % 2 ? NIGHT : "#ffffff", f % 2 ? "#ff3a2a" : NIGHT, f * 9, 120 + 60 * f); F.cels((P) => { punch(P, 530, 340, 1.8, 1.571, [-200, 420, 1.8], S.GLOVE); punch(P, 750, 340, 1.8, -1.571, [1480, 420, 1.8], S.CLAW); }); return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 }; }
  const v = ramp(9.5, 10.3, t), n = nth(t, 9), j = f >= 0 ? 7 : 0;
  blaze(F, t, 0, { x: 640, y: 340 });
  F.cels((P) => { punch(P, 530 - x + j * (n & 1 ? 1 : -1) + 16 * v, 340, 1.7, 1.571, [-200, 420, 1.8], S.GLOVE); punch(P, 750 + x + j * (n & 1 ? -1 : 1) + 16 * v, 340, 1.7, -1.571, [1480, 420, 1.8], S.CLAW); if (f >= 0) { for (const k of [0, 0.33, 0.66]) { const q = (v * 2 + k) % 1; P.line(Array.from({ length: 41 }, (_, i) => [640 + 760 * q * Math.cos(i * 0.1571), 340 + 760 * q * Math.sin(i * 0.1571)]), [22 * (1 - q), 22 * (1 - q)], "#ffffff", { a1: 0.8, wob: 0 }); } burst(P, t - 9.35, 640, 340, 50, 900, "#fff3c0", 3); } });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.04 + 0.08 * u * (f < 0), fringe: 0.012 };
}
// ---- 10.30 with everything there is left ----------------------------------------------------------------------------------------------------------------------------------------------
export function roar(F, t) {
  const u = ramp(10.3, 11.5, t), n = nth(t, 10.3);
  blaze(F, t, t < 10.9 ? 1 : 0, { y: 300 });
  F.cels((P) => { S.body(P); S.head(P, { t: t * 2, wind: 4, pitch: 0.08, dy: 5, grin: 1.3 }); }, { x: 640 + 5 * (n & 1 ? 1 : -1), y: mix(270, 236, u), zoom: mix(1.25, 1.75, inCubic(u)), roll: 0.04 * (n & 1 ? 1 : -1) });
  return { ...LOOK, bloom: 0.4, zoomBlur: 0.03 + 0.1 * inCubic(u), fringe: 0.01 };
}
export function smash(F, t) {
  const f = Math.floor((t - 11.85) * 24 + 0.01), u = inCubic(ramp(11.5, 11.85, t));
  if (f < 0) {
    F.cels((P) => { P.fill(SHEET, { col: "#8a1428", wob: 0 }); rays(P, 640, 360, 90, 200, "#ffb21c", nth(t, 11.5) * 9, 0.026); });
    F.cels((P) => S.foe(P, {}), { x: 640, y: 240, zoom: 1.3 + 0.2 * u });
    F.cels((P) => punch(P, mix(-60, 560, u), mix(60, 300, u), mix(3.2, 1.7, u), 2.1, [-600, -300, 3.4], S.GLOVE));
    return { ...LOOK, bloom: 0.4, zoomBlur: 0.1 * u };
  }
  if (f < 6) {
    const [bg, fg] = f % 2 ? [NIGHT, SUN] : ["#ffffff", "#c2141c"];
    cards(F, bg, fg, f * 13, 160);
    F.cels((P) => { S.foe(flat(P, f % 2 ? "#ff3a2a" : NIGHT), {}); }, { x: 640, y: 240, zoom: 1.5 });
    F.cels((P) => punch(P, 560, 300, 1.8, 2.1, [-600, -300, 3.4], S.GLOVE));
    return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 };
  }
  const v = ramp(12.1, 12.7, t);
  blaze(F, t, 2, { y: 360 });
  F.cels((P) => S.word(P, "SMASH!", 640, 350, 186 * (1.3 - 0.3 * outBack(ramp(12.1, 12.25, t)) + 0.05 * v), { rot: -0.09, fill: "#ff3a2a", edge: "#ffe04a", w: 0.24 }));
  return { ...LOOK, bloom: 0.25, zoomBlur: 0.03, flash: 0.7 * Math.exp(-(t - 12.1) * 10) };
}
// ---- 12.70 the wind of it --------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function gyre(F, t) {
  const u = ramp(12.7, 14.1, t);
  ward(F, t, { x: 640, dust: 1, a: [1, 0.8, 0.5], aa: 0.5 * Math.exp(-(t - 12.7) * 2), cam: { zoom: 1.05 - 0.05 * u } });
  F.sky("LS_GYRE", { t, b: [640, 640, 120 + 60 * outCubic(u), 1.1 * outCubic(ramp(12.7, 13.2, t))], blend: "over" });
  F.cels((P) => { for (let i = 0; i < 70; i++) { const h = (hash(i) + t * 0.6) % 1, a = t * (5 - 2 * h) + i * 2.4, w = 180 * (1 + 1.5 * h * h) * (1.1 + 0.4 * hash(i + 3)), x = 640 + w * Math.cos(a), y = 640 - 700 * h, r = (5 + 20 * hash(i + 7)) * (Math.sin(a) > 0 ? 1.2 : 0.7); if (Math.sin(a) < 0 && Math.abs(x - 640) < 130) continue; P.fill([0, 1.7, 3.4, 4.9].map((b, j) => [x + r * (0.7 + 0.5 * hash(i * 4 + j)) * Math.cos(a * 2 + b), y + r * (0.7 + 0.5 * hash(i * 4 + j)) * Math.sin(a * 2 + b), 1]), { col: "#6a5a86", col2: "#1c1434", grad: [x - r, y - r, x + r, y + r], ink: NIGHT, inkW: 3 }); } });
  return { ...LOOK, bloom: 0.5, flash: 0.9 * Math.exp(-(t - 12.7) * 7), flashC: [1, 0.95, 0.8] };
}
// ---- 14.10 one arm up, and morning --------------------------------------------------------------------------------------------------------------------------------------------------------------
export function arm(F, t) {
  const u = ramp(14.1, 15.4, t), k = outBack(ramp(14.25, 14.6, t));
  ward(F, t, { x: 640, dawn: smooth(14.1, 15.2, t), dust: 0.8 });
  F.cels((P) => { P.fill(oval(640, 500, 330, 330, 30), { col: [1, 0.72, 0.3], add: 1, soft: 200, a1: 0.7 * u, wob: 0 }); });
  F.cels((P) => { const D = lowkey(P, mix(0.25, 0.9, u) > 0 ? [mix(0.2, 0.95, u), mix(0.18, 0.88, u), mix(0.34, 0.86, u)] : [1, 1, 1], [1, 0.95, 0.85]); punch(D, 1010, mix(560, 90, k), 1.45, 0.1, [880, 700, 1.7], S.GLOVE); S.body(D); S.head(D, { t: twos(t), pitch: -0.1, dy: 1, yaw: 0.1 }); }, { x: 700, y: 310, zoom: 0.84 });
  F.cels((P) => { const D = lowkey(P, [0.5, 0.4, 0.6], [1, 0.9, 0.7]); S.crowd(D, t); }, { y: 330 });
  return { ...LOOK, bloom: 0.5, flash: 0.5 * Math.exp(-(t - 14.1) * 9) };
}
export function next(F, t) {
  const u = ramp(15.4, 16.8, t);
  ward(F, t, { x: 640, dawn: 1, dust: 0.2, pan: 30 * u });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.16, pitch: -0.02, roll: 0.04, dy: 3, grin: 0.95 }); }, { x: 600, y: 262, zoom: mix(1.1, 1.24, outCubic(u)), roll: 0.03 });
  motes(F, t, GOLD, 50);
  return { ...LOOK, bloom: 0.45, flash: smooth(16.68, 16.8, t), flashC: [1, 0.92, 0.6] };
}
export const home = (F, t) => homeward(F, t, { t0: 16.8, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 3 }); }, tint: [0.1, 0.14, 0.42], light: [1.25, 1.05, 0.55], glow: [1.0, 0.65, 0.15], spark: "#ffe08a" });

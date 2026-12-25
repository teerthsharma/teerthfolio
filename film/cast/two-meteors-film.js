// The two-meteors film's shots, in film time: red marks turning on the snow, the old ghost and his eyes, the host, the fire, the giant and its cut,
// a rock that covers the sky and another behind it, and the moon.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, hush, lens, LOOK, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./two-meteors-seal.js";

export const PUP = [650, 536];
const BLOOD = "#d0101c", NIGHT = "#0a0618", EMBER = [2.4, 0.9, 0.25];
const plain = (F, t, o = {}) => F.sky("TM_PLAIN", { t, a: o.a ?? [0.9, 0.4, 0.3], aa: o.aa ?? 0.3, b: [o.hz ?? 470, 0, o.wind ?? 0, 0], ...o.cam });
const cards = (F, bg, fg, seed, r0 = 240, x = 640, y = 330) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, x, y, 72, r0, fg, seed, 0.022); });
const ash = (F, t, n = 50) => motes(F, t, EMBER, n);

// ---- 0.00 three red marks turn round the pup ---------------------------------------------------------------------------------------------------------------
export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.4), g = smooth(0.4, 0.9, t), u = ramp(1.3, 2.0, t), Y = PUP[1] + 40;
  hush(F, t, PUP, [0.34, 0.03, 0.08], 0.94 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => { const c = [2.2 * g, 0.12, 0.16], R = 130 * outBack(ramp(0.4, 0.8, t)) + 1; P.line(Array.from({ length: 31 }, (_, i) => [PUP[0] + R * Math.cos(i * 0.1571 - 0.785), Y + R * 0.42 * Math.sin(i * 0.1571 - 0.785)]), [4, 4], c, { wob: 0 }); S.marks(P, PUP[0], Y, R, t * 2 + 6 * inCubic(ramp(1.0, 1.95, t)), 3, 20, c, 0.42); if (u > 0) P.fill([[PUP[0] - 60 - 80 * u, Y], [PUP[0] - 60, -80], [PUP[0] + 60, -80], [PUP[0] + 60 + 80 * u, Y]], { col: [1.7, 0.15, 0.12], add: 1, soft: 44, a1: 0.75 * u, wob: 0 }); }, cam);
  return { bloom: 0.75 * g, knee: 0.9, vig: 0.45 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t), flashC: [1, 0.3, 0.25] };
}
export function rise(F, t) {
  const u = ramp(1.95, 2.55, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: "#e0121e", wob: 0 }); rays(P, 640, 300, 56, 380, "#ff5a3a", n * 9, 0.02); P.fill(oval(640, 290, 340, 340, 40), { col: "#ffd9c0", wob: 0 }); });
  F.cels((P) => { const D = flat(P, NIGHT); P.with((x, y) => [x, y + 420 * (1 - outBack(ramp(1.95, 2.25, t)))], () => { S.body(D); S.head(D, { t: twos(t), wind: 4 }); }); if (n >= 3) P.fill([[608, 214, 1], [576, 194], [538, 192, 1], [562, 212]], { col: "#ff2010", wob: 0 }); }, { x: 640, y: 320, zoom: mix(1.0, 1.1, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [1, 0.4, 0.3] };
}
export function reveal(F, t) {
  const u = ramp(2.55, 3.85, t);
  plain(F, t, { hz: 560, cam: { zoom: 1 + 0.06 * u } });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.12 - 0.06 * u, pitch: -0.1, roll: 0.04, dy: 3, open: 0.76, wind: 3 }); }, { x: 640, y: mix(334, 310, u), zoom: mix(0.9, 1.05, outCubic(u)), roll: 0.03 });
  ash(F, t);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.55) * 12) };
}
// ---- 3.85 the eye ----------------------------------------------------------------------------------------------------------------------------------------------
export function eye(F, t) {
  const u = ramp(3.85, 4.9, t), k = outBack(ramp(4.3, 4.6, t));
  F.cels((P) => { P.fill(SHEET, { col: k > 0 ? "#3a1c7a" : "#8a0a18", wob: 0 }); rays(P, 640, 360, 44, 420, k > 0 ? "#b89ce6" : "#ff3a2a", nth(t, 3.85) * 5, 0.02); });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), open: 1, ripple: k, wind: 3 }); }, { x: 588, y: 206, zoom: mix(4.8, 5.6, outCubic(u)), roll: -0.04 });
  return { ...LOOK, bars: 0.15, bloom: 0.4, zoomBlur: 0.1 * Math.exp(-(t - 3.85) * 18) + 0.08 * Math.exp(-Math.abs(t - 4.32) * 22), flash: 0.6 * (t >= 4.3) * Math.exp(-(t - 4.3) * 12), flashC: [0.85, 0.75, 1] };
}
// ---- 4.90 everyone there is, against one ----------------------------------------------------------------------------------------------------------------------------
export function charge(F, t) {
  const u = ramp(4.9, 5.9, t);
  plain(F, t, { hz: 330, wind: 1.6 });
  F.cels((P) => S.host(P, t, { y0: 340 }), { zoom: 1 + 0.08 * u, y: 380 });
  F.cels((P) => { for (let i = 0; i < 26; i++) { const x = 1280 * hash(i), y = 380 + 330 * hash(i + 5), r = 30 + 60 * hash(i + 9), v = (t * 1.3 + hash(i)) % 1; P.fill(oval(x, y - 30 * v, r * (0.6 + v), r * 0.4 * (0.6 + v), 14), { col: "#c08a86", soft: 30, a1: 0.35 * (1 - v), wob: 0 }); } });
  F.cels((P) => { const D = flat(P, NIGHT); S.body(D); S.head(D, { t: twos(t), wind: 4 }); }, { x: 640 + 330, y: 40 + 20 * u, zoom: 0.9 });
  return { ...LOOK, bloom: 0.35 };
}
// ---- 5.90 the great fire ---------------------------------------------------------------------------------------------------------------------------------------------------
export function fire(F, t) {
  const u = ramp(5.9, 6.5, t);
  if (t < 6.5) {
    plain(F, t, { hz: 560, a: [0.9, 0.2, 0.04], aa: 0.4 });
    F.cels((P) => { S.body(P); S.head(lowkey(P, [1, 0.78, 0.66], [1, 0.9, 0.8]), { t: twos(t), pitch: 0.06, open: 0.8, ripple: 1, wind: 4 }); }, { x: 640, y: 240, zoom: 1.45 + 0.1 * u });
    F.sky("TM_FIRE", { t, b: [640, 440, 30 + 900 * inCubic(u), 0], blend: "over" });
    return { ...LOOK, bloom: 0.6, zoomBlur: 0.05 * u };
  }
  const v = ramp(6.5, 7.3, t);
  plain(F, t, { hz: 330, a: [0.9, 0.2, 0.04], aa: 0.4 });
  F.sky("TM_FIRE", { t, b: [640, -140, 420 + 560 * outCubic(v), 0], blend: "over" });
  F.cels((P) => S.host(flat(P, "#1a0408"), t, { y0: 340, run: 0.3 }), { zoom: 1.05 + 0.05 * v, y: 380 });
  ash(F, t, 120);
  return { ...LOOK, bloom: 0.6, flash: 0.6 * Math.exp(-(t - 6.5) * 10), flashC: [1, 0.7, 0.3] };
}
// ---- 7.30 the giant stands up round him ----------------------------------------------------------------------------------------------------------------------------------------
export function giant(F, t) {
  const u = outBack(ramp(7.3, 7.95, t)), v = ramp(7.3, 8.75, t);
  plain(F, t, { hz: 640, a: [0.3, 0.7, 2], aa: 0.7 });
  F.sky("TM_AURA", { t, k: 0.9, b: [640, 760, 620, 760 * u + 60], blend: "over" });
  F.cels((P) => P.with((x, y) => [x, y + 420 * (1 - u)], () => S.giant(P, { t, glow: 1 + 0.3 * Math.sin(t * 24) })), { x: 640, y: 344, zoom: 0.86 + 0.04 * v });
  F.cels((P) => { const g = outBack(ramp(7.7, 8.1, t)); if (g > 0) S.light(P, 1090, 640, 1090 + 90 * g, 640 - 640 * g, 24); });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.72, 0.86, 1.08], [0.9, 0.96, 1.1]), { t: twos(t), pitch: -0.06, open: 0.8, ripple: 1, wind: 4 }); }, { x: 640, y: -10, zoom: 0.52 });
  motes(F, t, [0.7, 1.5, 2.6], 70);
  return { ...LOOK, bloom: 0.6, bars: 0.07, zoomBlur: 0.06 * Math.exp(-(t - 7.3) * 8) };
}
// ---- 8.75 one cut, and the mountain has two halves -------------------------------------------------------------------------------------------------------------------------------------
export function cut(F, t) {
  const f = Math.floor((t - 8.75) * 24 + 0.01), u = ramp(8.92, 9.8, t);
  if (f < 4) {
    cards(F, f % 2 ? NIGHT : "#dcecff", f % 2 ? "#6fb0ff" : "#0a1f78", f * 9, 200);
    F.cels((P) => { if (f < 2) S.giant(flat(P, f ? "#6fb0ff" : "#0a1f78"), { t }); S.light(P, -120, 60 + 20 * f, 1420, 640, 26 + 22 * f); });
    return { bloom: 0.2, vig: 0, grain: 0.05, bars: 0.085 };
  }
  plain(F, t, { hz: 520, a: [0.4, 0.8, 2], aa: 0.5 });
  const gap = 90 * outCubic(u), PEAK = [[640, 60, 1], [560, 150], [470, 200], [380, 330], [250, 420], [120, 560], [1160, 560], [1030, 430], [900, 330], [810, 210], [720, 160]], L = 26;
  F.cels((P) => { for (const s of [-1, 1]) P.with((x, y) => { const e = 640 + (y - 300) * -0.18, X = s < 0 ? Math.min(x, e) : Math.max(x, e); return [X + s * gap, y + (s > 0 ? 60 : 0) * u]; }, () => {
    P.fill(PEAK, { col: "#8a6a90", col2: "#2c1c44", grad: [440, 160, 900, 470], hard: 0.7, jag: L, tex: 0.3, ink: "#0a0618", inkW: 7, rim: "#cfe2ff", rimW: 12, rimDir: [-0.7, -0.7] });
    for (let i = 0; i < 12; i++) { const x = 300 + 60 * i, y = 300 + 160 * hash(i); P.line([[x, y], [x + 24 * (hash(i + 3) - 0.5), y + 60], [x + 50 * (hash(i + 6) - 0.5), y + 130]], [0, 7, 0], "#1a0e30", { a1: 0.8 }); }
    P.fill([[640, 60, 1], [560, 150], [520, 176], [580, 190], [610, 160], [650, 200], [690, 170], [740, 184], [720, 160]], { col: "#eef4ff", col2: "#8fa6da", grad: [580, 80, 700, 190], hard: 0.8 });
  }); });
  F.cels((P) => { P.fill([[640 - 34 * u - 6, -40], [640 + 54 * u + 6, -40], [640 + 20 - 70 * u, 600], [640 - 60 - 80 * u, 600]], { col: [0.6, 1.3, 2.4], add: 1, soft: 30, a1: 0.9 * (1 - u), wob: 0 }); burst(P, t - 8.92, 640, 320, 60, 900, "#b8a0c8", 6); for (let i = 0; i < 24; i++) { const x = 100 + 1080 * hash(i), r = 60 + 90 * hash(i + 4); P.fill(oval(x, 590 - 40 * u * hash(i + 2), r * (0.5 + u), r * 0.5 * (0.5 + u), 16), { col: "#b08aa0", soft: 36, a1: 0.5, wob: 0 }); } });
  return { ...LOOK, bloom: 0.45, flash: 0.7 * Math.exp(-(t - 8.92) * 9), flashC: [0.8, 0.9, 1] };
}
// ---- 9.80 the sky is a rock -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function falls(F, t) {
  const u = ramp(9.8, 11.25, t);
  plain(F, t, { hz: 560, a: [0.8, 0.16, 0.03], aa: 0.25 + 0.2 * u });
  F.sky("TM_ROCK", { t, b: [640, mix(-420, -170, u ** 1.4), 640, 0.45 + 0.7 * u], blend: "over" });
  F.cels((P) => { for (let i = 0; i < 22; i++) { const v = (hash(i) + t * 0.7) % 1, x = 1280 * hash(i + 3), r = 5 + 18 * hash(i + 8) ** 2; P.fill([[x - r, 300 + 380 * v, 1], [x, 300 + 380 * v - r, 1], [x + r, 300 + 380 * v, 1], [x, 300 + 380 * v + r, 1]], { col: "#3a2430", ink: NIGHT, inkW: 2 }); } });
  F.cels((P) => S.host(P, t, { run: 0, y0: 545, col: ["#5a2a3a", "#160a18"], glint: "#ffd0a0" }));
  return { ...LOOK, bloom: 0.5, bars: 0.06 };
}
// ---- 11.25 he does not even look up --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function bored(F, t) {
  const u = ramp(11.25, 12.1, t);
  plain(F, t, { hz: 640, a: [2.2, 0.7, 0.2], aa: 1.1 });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [1.0, 0.76, 0.68], [1, 0.88, 0.8]), { t: twos(t), yaw: 0.16, pitch: -0.04, roll: 0.05, dy: 3, open: 0.62, ripple: 1, grin: 0.35, wind: 3 }); }, { x: 640, y: 262, zoom: mix(1.35, 1.5, outCubic(u)), roll: 0.03 });
  ash(F, t, 80);
  return LOOK;
}
export function second(F, t) {
  const u = ramp(12.1, 13.0, t);
  plain(F, t, { hz: 620, a: [0.9, 0.18, 0.03], aa: 0.45 });
  F.sky("TM_ROCK", { t, b: [900, mix(-260, -60, u), 560, 1], blend: "over" });
  F.sky("TM_ROCK", { t: t + 3, b: [430, mix(-60, 190, u ** 1.3), 430 + 60 * u, 1.3], blend: "over" });
  F.cels((P) => S.host(flat(P, NIGHT), t, { run: 0, y0: 610, glint: NIGHT }));
  return { ...LOOK, bloom: 0.55, bars: 0.06, zoomBlur: 0.05 * u, flash: smooth(12.88, 13, t), flashC: [1, 0.85, 0.6] };
}
// ---- 13.00 it lands ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function lands(F, t) {
  const f = Math.floor((t - 13) * 24 + 0.01), u = ramp(13.17, 13.9, t);
  if (f < 4) { cards(F, f % 2 ? NIGHT : "#ffffff", f % 2 ? "#ff5a1c" : NIGHT, f * 9, 90 + 90 * f, 640, 470); F.cels((P) => P.fill(oval(640, 470, 90 + 90 * f, 60 + 60 * f, 40), { col: f % 2 ? "#ffd9a0" : NIGHT, wob: 0 })); return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.06 }; }
  plain(F, t, { hz: 480, a: [0.9, 0.2, 0.04], aa: 0.45 });
  F.sky("TM_FIRE", { t, b: [640, 500, 120 + 420 * outCubic(u), 0], blend: "over" });
  F.cels((P) => { for (const [k, w] of [[1, 26], [0.72, 16]]) { const R = k * (150 + 900 * outCubic(u)); P.line(Array.from({ length: 49 }, (_, i) => [640 + R * Math.cos(i * 0.1309), 500 + R * 0.24 * Math.sin(i * 0.1309)]), [w, w], [2.2, 1.5, 0.8], { wob: 0, a1: 1 - 0.7 * u }); } burst(P, t - 13.17, 640, 470, 90, 1300, "#2a121c", 2); burst(P, t - 13.17, 640, 470, 50, 900, "#ffb04a", 12); });
  return { ...LOOK, bloom: 0.7, flash: 0.9 * Math.exp(-(t - 13.17) * 6), flashC: [1, 0.85, 0.6] };
}
// ---- 13.90 the moon opens its eye ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function moon(F, t) {
  const u = ramp(13.9, 15.2, t);
  F.sky("TM_MOON", { t, k: outBack(ramp(14.1, 14.6, t)), b: [640, 300, 215 + 25 * u, t * 0.7] });
  F.cels((P) => { const D = flat(P, "#0a0208"); S.body(D); S.head(D, { t: twos(t), wind: 4 }); }, { x: 640, y: 20, zoom: 0.62 });
  F.cels((P) => { for (let i = 0; i < 9; i++) { const x = 1280 * hash(i + 60), y = 90 + 300 * hash(i + 70); if (Math.abs(x - 640) > 300) P.line([[x - 60, y], [x, y - 4], [x + 70, y]], [0, 3, 0], "#ff5a4a", { a1: 0.4, wob: 0 }); } });
  return { ...LOOK, bloom: 0.55, flash: 0.8 * Math.exp(-(t - 13.9) * 8), flashC: [1, 0.3, 0.25] };
}
export function still(F, t) {
  const u = ramp(15.2, 16.8, t);
  F.sky("TM_MOON", { t, k: 1, b: [960, 200, 170, t * 0.5] });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [1.02, 0.78, 0.8], [1, 0.86, 0.86]), { t: twos(t), yaw: -0.14, pitch: -0.08 + 0.05 * u, roll: -0.04, dy: 3, open: mix(0.25, 0.76, smooth(15.5, 15.8, t)), ripple: 1, wind: 2 }); }, { x: 690, y: 262, zoom: mix(1.18, 1.32, outCubic(u)), roll: -0.03 });
  motes(F, t, [2.2, 0.4, 0.3], 60);
  return { ...LOOK, flash: Math.max(0.6 * (1 - smooth(15.2, 15.35, t)), smooth(16.68, 16.8, t)), flashC: [1, 0.35, 0.3] };
}
export const home = (F, t) => homeward(F, t, {
  t0: 16.8, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 3 }); }, tint: [0.34, 0.03, 0.08], light: [1.35, 0.36, 0.3], glow: [1.1, 0.12, 0.1], spark: "#ff7a5a",
  extra: (G, tt, cam) => { const g = 1 - smooth(17.45, 17.8, tt); if (g > 0) G.cels((P) => S.marks(P, PUP[0], PUP[1] + 40, 130, -tt * 4, 3, 20 * g, [2.2 * g, 0.12, 0.16], 0.42), cam); },
});

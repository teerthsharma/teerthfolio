// The swift-mark film's shots, in film time: signs written round the pup, the man on the roof, the fox and its bomb sent away, the mask nothing
// touches, a field of marked knives and one flash through all of them, the orb, and the mark that stays.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, hush, lens, LOOK, motes, nth, oval, palm, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./swift-mark-seal.js";

export const PUP = [640, 570];
const { GOLD } = S, NIGHT = "#080c26", SUN = "#ffd02a", CALM = [0.8, 0.86, 1.02];
const night = (F, t, o = {}) => F.sky("SM_NIGHT", { t, a: o.a ?? [1, 0.8, 0.3], aa: o.aa ?? 0, b: [o.x ?? 980, o.y ?? 160, o.town ?? 1, o.fire ?? 0], ...o.cam });
const cards = (F, bg, fg, seed, r0 = 240, x = 640, y = 330) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, x, y, 72, r0, fg, seed, 0.022); });
const ring = (x, y, R, q = 1, n = 49) => Array.from({ length: n }, (_, i) => [x + R * Math.cos((i * 6.2832) / (n - 1)), y + R * q * Math.sin((i * 6.2832) / (n - 1))]);
// a bolt of him: gold edge, white heart
function bolt(P, q, w, a1 = 1) { P.line(q, [w * 3, w * 3], [1.6, 1.0, 0.1], { add: 1, soft: w * 2.4, a1: 0.5 * a1, wob: 0 }); P.line(q, [w, w], GOLD, { a1, wob: 0 }); P.line(q, [w * 0.45, w * 0.45], [2.8, 2.7, 2.3], { a1, wob: 0 }); }
const zig = (x0, y0, x1, y1, n, amp, seed) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = i && i < n ? amp * (hash(seed + i) - 0.5) * 2 : 0; return [mix(x0, x1, u) + (k * (y1 - y0)) / 900, mix(y0, y1, u) + (k * (x1 - x0)) / 900, 1]; });

export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.5), g = smooth(0.4, 0.9, t), u = ramp(1.3, 2.0, t), Y = PUP[1] + 36;
  hush(F, t, PUP, [0.3, 0.22, 0.05], 0.92 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => { const c = [2.2 * g, 1.6 * g, 0.4]; for (const [R, n, w] of [[104, 10, 1], [156, 16, -0.7]]) { const r = R * outBack(ramp(0.4, 0.85, t)) + 1; P.line(ring(PUP[0], Y, r + 16, 0.42), [2.5, 2.5], c, { wob: 0 }); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + t * w; if (Math.sin(a) > -0.35) S.sign(P, PUP[0] + r * Math.cos(a), Y + r * 0.42 * Math.sin(a), 22 * g, i + n, c, 0); } } if (u > 0) P.fill([[PUP[0] - 60 - 90 * u, Y], [PUP[0] - 60, -80], [PUP[0] + 60, -80], [PUP[0] + 60 + 90 * u, Y]], { col: [1.8, 1.35, 0.3], add: 1, soft: 44, a1: 0.8 * u, wob: 0 }); }, cam);
  return { bloom: 0.7 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t), flashC: [1, 0.9, 0.5] };
}
export function rise(F, t) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: SUN, wob: 0 }); rays(P, 640, 300, 60, 330, "#fff6c8", n * 9, 0.022); });
  F.cels((P) => { const D = flat(P, NIGHT); P.with((x, y) => [x + 900 * (1 - outCubic(ramp(1.95, 2.08, t))), y], () => { S.body(D); S.head(D, { t: twos(t), wind: 4 }); }); if (n >= 3) for (const s of [-1, 1]) P.fill(oval(640 + s * 62, 203, 11, 7, 12), { col: [0.4, 1.4, 2.8], wob: 0 }); }, { x: 640, y: 300, zoom: mix(0.98, 1.06, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [1, 0.92, 0.6] };
}
export function reveal(F, t) {
  const u = ramp(2.5, 3.8, t);
  night(F, t, { x: 960, y: 170, cam: { zoom: 1 + 0.05 * u } });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.92, 0.94, 1.04], [1, 1, 1.04]), { t: twos(t), yaw: 0.12, pitch: -0.04, dy: 3, open: 0.82, wind: 3 }); }, { x: 660, y: mix(320, 296, u), zoom: mix(0.92, 1.08, outCubic(u)), roll: -0.02 });
  motes(F, t, GOLD, 40);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.5) * 12) };
}
// ---- 3.80 the fox over the roofs --------------------------------------------------------------------------------------------------------------------------------
export function fox(F, t) {
  const u = ramp(3.8, 4.9, t);
  night(F, t, { x: 200, y: 120, fire: 0.75, a: [1, 0.24, 0.08], aa: 0.3 });
  F.cels((P) => { S.tails(P, t); S.fox(P, { t }); }, { x: 640, y: 330 - 30 * u, zoom: 0.86 + 0.07 * u });
  F.cels((P) => { for (let i = 0; i < 16; i++) { const x = 1280 * hash(i + 3), v = (t * 0.4 + hash(i)) % 1; P.fill(oval(x, 700 - 260 * v, 60 + 90 * v, 40 + 60 * v, 14), { col: "#3a0a14", soft: 40, a1: 0.5 * (1 - v), wob: 0 }); } for (let i = 0; i < 11; i++) { const x = 60 + 120 * i, y = 640 + 30 * hash(i); P.fill([[x - 90, y + 14], [x - 40, y - 12], [x, y - 44, 1], [x + 40, y - 12], [x + 90, y + 14], [x + 80, 780], [x - 80, 780]], { col: "#1c1030", ink: NIGHT, inkW: 4, rim: "#ff9a4a", rimW: 7, rimDir: [0, -1] }); } });
  motes(F, t, [2.4, 0.8, 0.2], 90);
  return { ...LOOK, bloom: 0.5 };
}
export function bomb(F, t) {
  const u = ramp(4.9, 5.7, t), k = inCubic(ramp(5.35, 5.7, t));
  night(F, t, { x: 200, y: 120, fire: 0.9, a: [1, 0.2, 0.2], aa: 0.4 });
  F.cels((P) => { S.tails(P, t); S.fox(P, { t, open: 1 }); }, { x: 640, y: 400, zoom: 1.05 });
  F.cels((P) => { for (let i = 0; i < 30; i++) { const v = (hash(i) + t * 1.8) % 1, a = hash(i + 5) * 6.2832, r = 460 * (1 - v); P.fill(oval(640 + r * Math.cos(a), 420 + r * Math.sin(a), 5 + 9 * v, 5 + 9 * v, 10), { col: i % 2 ? [1.7, 0.2, 0.3] : [0.4, 0.5, 2.0], wob: 0 }); } });
  F.sky("SM_ORB", { t, b: [640, 420, 40 + 80 * u + 620 * k, 1], blend: "over" });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.08 * k };
}
// ---- 5.70 he holds one knife out, and it goes somewhere else ------------------------------------------------------------------------------------------------------------
export function gate(F, t) {
  const u = ramp(5.7, 6.6, t), s = 1 - inCubic(ramp(6.0, 6.55, t)), k = outBack(ramp(5.72, 5.95, t));
  night(F, t, { x: 1500, fire: 0.5, a: [1.2, 0.9, 0.2], aa: 0.4 });
  if (s > 0) F.sky("SM_ORB", { t, b: [640, 250, 330 * s + 1, 1], blend: "over" });
  F.cels((P) => { const c = [2.4, 1.8, 0.5]; for (const [R, n, w] of [[210, 14, 0.9], [300, 20, -0.6], [400, 26, 0.4]]) { P.line(ring(640, 250, R * k), [4, 4], c, { wob: 0 }); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + t * w; S.sign(P, 640 + (R - 38) * k * Math.cos(a), 250 + (R - 38) * k * Math.sin(a), 40, i + n, c, a + 1.571); } } });
  F.cels((P) => { const D = lowkey(P, [0.78, 0.66, 0.74], [1.1, 0.95, 0.7]); S.body(D); S.head(D, { t: twos(t), pitch: -0.1, dy: 2, open: 0.9, wind: 5 }); }, { x: 640, y: 66 + 14 * u, zoom: 0.8 });
  F.cels((P) => { S.kunai(P, 640, 110, -1.571, 250, { lit: 1 }); });
  return { ...LOOK, bloom: 0.55, flash: Math.max(0.5 * Math.exp(-(t - 5.7) * 9), smooth(6.5, 6.6, t)), flashC: [1, 0.95, 0.75] };
}
export function away(F, t) {
  const u = ramp(6.6, 7.3, t);
  night(F, t, { x: 240, y: 130, a: [1.3, 0.5, 0.15], aa: 0.4 * (1 - 0.6 * u) });
  F.cels((P) => { const R = 60 + 420 * outCubic(u); P.fill(oval(820, 450, R * 1.5, R * 1.4, 40), { col: [1.2, 0.5, 0.2], add: 1, soft: 160, a1: 0.7, wob: 0 }); P.fill([...oval(820, 450, R, R, 40).filter(([, y]) => y <= 452)], { col: "#fff4d0", col2: "#ff9a3a", grad: [820, 450 - R, 820, 450], hard: 0.3, wob: 0 }); P.line(ring(820, 440, R * 1.35, 0.16), [10 * (1 - u), 10 * (1 - u)], [2.4, 1.8, 1.0], { wob: 0 }); });
  F.cels((P) => { const D = lowkey(P, [0.72, 0.6, 0.66], [1.2, 0.9, 0.6]); S.body(D); S.head(D, { t: twos(t), yaw: -0.2, wind: 6 }); }, { x: 1010, y: 190, zoom: 0.8 });
  return { ...LOOK, bloom: 0.6, flash: 0.9 * Math.exp(-(t - 6.6) * 7), flashC: [1, 0.92, 0.7] };
}
// ---- 7.30 the mask ------------------------------------------------------------------------------------------------------------------------------------------------------------
export function mask(F, t) {
  const u = ramp(7.3, 8.2, t);
  night(F, t, { town: 0, x: 300, y: 130 });
  F.cels((P) => S.foe(P, { t }), { x: 640, y: mix(320, 270, u), zoom: mix(0.96, 1.3, outCubic(u)), roll: -0.04 });
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 7.3) * 12) };
}
export function through(F, t) {
  const f = nth(t, 8.2), u = ramp(8.2, 9.1, t), v = inCubic(ramp(8.45, 8.95, t));
  night(F, t, { town: 0, x: 300, y: 130, a: [0.6, 0.3, 0.9], aa: 0.3 });
  F.cels((P) => { const w = 0.55 + 0.2 * Math.sin(t * 40); S.foe(P, { t }); if (f > 2) P.with((x, y) => [x + 16 * Math.sin(y * 0.03 + t * 30), y], () => S.foe(lowkey(P, [w, w * 0.8, 1.2], [1, 1, 1]), { t })); }, { x: 640, y: 280, zoom: 1.25 });
  // the knife goes in at the brow and comes out at the camera
  F.cels((P) => { if (f <= 2) S.kunai(P, mix(-200, 560, ramp(8.2, 8.42, t)), mix(700, 330, ramp(8.2, 8.42, t)), -0.45, 420); else { const k = 260 + 1500 * v; P.line(ring(560, 250, 40 + 170 * u, 0.9), [7 * (1 - u), 7 * (1 - u)], [1.2, 0.8, 2.4], { wob: 0 }); S.kunai(P, 700 + 760 * v, 210 - 330 * v, -0.45, k); } });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.05 * v };
}
export function reach(F, t) {
  const u = inCubic(ramp(9.1, 9.85, t)), n = nth(t, 9.1);
  F.cels((P) => { P.fill(SHEET, { col: "#1a1242", wob: 0 }); rays(P, 900, 300, 80, 240, "#6a4ad0", n * 9, 0.022); });
  F.cels((P) => { S.body(P); S.head(lowkey(P, CALM), { t: twos(t), yaw: -0.3, dy: 3, open: 0.8, wind: 5 }); }, { x: 420, y: 250, zoom: 1.2 });
  F.cels((P) => P.with((x, y) => [mix(900, 720, u) + (y - 360) * mix(0.9, 1.5, u), 330 + (x - 640) * mix(0.9, 1.5, u), mix(0.9, 1.5, u)], () => palm(P, { sleeve: ["#3a3454", "#100c1e"], paw: { col: "#5a4a6c", col2: "#1c1430" }, rim: "#ff9a5a" })));
  return { ...LOOK, zoomBlur: 0.08 * u, flash: smooth(9.78, 9.85, t), flashC: [1, 0.92, 0.5] };
}
// ---- 9.85 gone: a flash from mark to mark --------------------------------------------------------------------------------------------------------------------------------------------
const ORDER = S.FIELD.map((_, i) => i).sort((a, b) => hash(a + 200) - hash(b + 200));
export function chain(F, t) {
  const T = t - 9.85, n = Math.min(ORDER.length, Math.floor(3 * T + 13 * T * T + 1)), at = (j) => { const [x, y, L, a] = S.FIELD[ORDER[j]]; return [x - Math.cos(a) * L * 0.75, y - Math.sin(a) * L * 0.75]; };
  night(F, t, { town: 0, x: 980, y: 130, a: [1.3, 1.0, 0.2], aa: 0.1 + 0.25 * (n / 45) });
  const cam = { zoom: 1.12 - 0.1 * ramp(0, 1.75, T), y: 390 }, done = new Set(ORDER.slice(0, n));
  F.cels((P) => S.field(P, (i) => done.has(i)), cam);
  F.cels((P) => { for (let j = Math.max(1, n - 6); j < n; j++) { const k = (j - (n - 7)) / 6; bolt(P, zig(...at(j - 1), ...at(j), 6, 90, j * 7), 3 + 9 * k, k); } const [x, y] = at(n - 1); P.fill(oval(x, y, 60, 60), { col: GOLD, add: 1, soft: 40, a1: 0.8, wob: 0 }); }, cam);
  return { ...LOOK, bloom: 0.7, flash: Math.max(0.6 * Math.exp(-T * 9), smooth(11.5, 11.6, t)), flashC: [1, 0.92, 0.5] };
}
export function behind(F, t) {
  const u = ramp(11.6, 12.35, t), k = outBack(ramp(11.62, 11.75, t));
  night(F, t, { town: 0, x: 640, y: 190, a: [0.2, 0.6, 1.6], aa: 0.5 });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.74, 0.9, 1.14], [0.9, 1, 1.1]), { t: twos(t), pitch: 0.1, dy: 4, open: 0.9, wind: 6 }); }, { x: 640, y: mix(60, 300, 0.3 + 0.7 * k) + 20 * u, zoom: 1.0 + 0.06 * u, roll: 0.05 });
  F.cels((P) => { const D = lowkey(P, [0.26, 0.3, 0.55], [0.5, 1, 1.6]); S.foe(D, { t, eye: 0 }); P.fill([[640, 0], [540, 20], [488, 100], [476, 210], [500, 320], [560, 390], [640, 420], [720, 390], [780, 320], [804, 210], [792, 100], [740, 20]], { z: 9, col: "#1c1a34", col2: "#0a0816", grad: [560, 40, 700, 360], hard: 0.7, tex: 0.2 }); }, { x: 820, y: -60, zoom: 0.8 });
  F.sky("SM_ORB", { t, b: [1010, 330, 105 + 14 * Math.sin(t * 30), 0], blend: "over" });
  return { ...LOOK, bloom: 0.65, flash: 0.8 * Math.exp(-(t - 11.6) * 8), flashC: [1, 0.92, 0.5] };
}
// ---- 12.35 the orb goes in ------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function slam(F, t) {
  const f = Math.floor((t - 12.35) * 24 + 0.01), u = ramp(12.6, 13.6, t);
  if (f < 6) {
    cards(F, f % 2 ? NIGHT : "#ffffff", f % 2 ? SUN : "#1a5ad8", f * 9, 150, 640, 400);
    F.cels((P) => S.foe(f % 2 ? P : flat(P, NIGHT), { t, crack: 1 }), { x: 640, y: 280, zoom: 1.2, roll: 0.12 });
    F.sky("SM_ORB", { t, b: [560, 420, 150 + 26 * f, 0], blend: "over" });
    return { bloom: 0.2, vig: 0, grain: 0.05, bars: 0.085 };
  }
  night(F, t, { town: 0, x: 980, y: 130, a: [0.3, 0.8, 2], aa: 0.8 });
  F.sky("SM_ORB", { t, b: [640, 470, 170 + 200 * outCubic(u), 0], blend: "over" });
  F.cels((P) => { for (const k of [1, 0.7]) P.line(ring(640, 520, k * (240 + 900 * outCubic(u)), 0.26), [18 * (1 - 0.8 * u), 18 * (1 - 0.8 * u)], [1.4, 2.2, 2.8], { wob: 0 }); burst(P, t - 12.6, 640, 480, 80, 1200, "#0c1838", 3); burst(P, t - 12.6, 640, 480, 40, 800, "#ff9436", 8); });
  F.cels((P) => P.with((x, y) => { const c = Math.cos(2.4 * u), s = Math.sin(2.4 * u), k = 0.66 * (1 - 0.35 * u), X = (x - 640) * (y > 460 ? Math.max(0.05, 1 - (y - 460) / 300) : 1) + (y > 460 ? 40 * Math.sin(y * 0.02 + t * 14) : 0); return [640 + 380 * u + (X * c - (y - 330) * s) * k, 380 - 260 * u + (X * s + (y - 330) * c) * k, k]; }, () => S.foe(P, { t, crack: 1 })));
  return { ...LOOK, bloom: 0.7, flash: 0.9 * Math.exp(-(t - 12.6) * 6), flashC: [0.8, 0.95, 1] };
}
// ---- 13.60 the mark stays on him ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function pinned(F, t) {
  const u = ramp(13.6, 15.2, t), k = outBack(ramp(13.75, 13.92, t));
  night(F, t, { town: 0, x: 200, y: 130, cam: { zoom: 1.3, y: 480 } });
  // the mask alone on the grass, a marked knife through it
  F.cels((P) => { P.fill(oval(640, 560, 260, 46), { col: "#050714", soft: 20, a1: 0.8, wob: 0 }); P.with((x, y) => [640 + (x - 640) * 1.15 + (y - 230) * 0.16, 400 + (y - 230) * 0.98 - (x - 640) * 0.18, 1.1], () => { const D = Object.create(P); D.fill = (q, o = {}) => (o.z >= 2 ? P.fill(q, o) : 0); D.line = (q, w, c, o = {}) => (o.z >= 3 ? P.line(q, w, c, o) : 0); S.foe(D, { t: 0, crack: 1, eye: 0 }); }); }, { zoom: 1 + 0.08 * u, y: 420 });
  if (t > 13.75) F.cels((P) => { S.kunai(P, 600, mix(-100, 440, k), 1.42, 400, { lit: 1 }); for (let i = 0; i < 6; i++) S.sign(P, 330 + 2 * i, 150 + 62 * i, 46 * outBack(ramp(13.95 + 0.06 * i, 14.1 + 0.06 * i, t)) + 0.1, i + 20, GOLD); }, { zoom: 1 + 0.08 * u, y: 420 });
  motes(F, t, GOLD, 40);
  return { ...LOOK, bloom: 0.5 };
}
export function still(F, t) {
  const u = ramp(15.2, 17, t);
  night(F, t, { x: 330, y: 200 });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.95, 0.95, 1.03], [1, 1, 1.02]), { t: twos(t), yaw: -0.16, pitch: -0.05 + 0.03 * u, roll: 0.03, dy: 3, open: mix(0.2, 0.82, smooth(15.5, 15.8, t)), wind: 2 }); }, { x: 580, y: 262, zoom: mix(1.14, 1.28, outCubic(u)), roll: 0.02 });
  motes(F, t, GOLD, 50);
  return { ...LOOK, flash: Math.max(0.5 * (1 - smooth(15.2, 15.35, t)), smooth(16.88, 17, t)), flashC: [1, 0.92, 0.5] };
}
export const home = (F, t) => homeward(F, t, { t0: 17, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 3 }); }, tint: [0.3, 0.22, 0.05], light: [1.35, 1.1, 0.4], glow: [1.1, 0.75, 0.1], spark: "#ffe27a" });

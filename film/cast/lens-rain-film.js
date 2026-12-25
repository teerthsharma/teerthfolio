// The lens-rain film's shots, in film time: the pup goes soft and round, stands up as the lord, eats the storm dragon out of its cage, hangs the sky
// with water and lets the sun through it, grows wings, and swallows what is left into one sphere.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, hush, keep, lens, LOOK, motes, nth, oval, palm, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./lens-rain-seal.js";
import { host } from "./two-meteors-seal.js";

export const PUP = [636, 446];
const { AQUA } = S, NIGHT = "#08061c", SKY = "#22b4ff";
const plain = (F, t, o = {}) => F.sky("LR_PLAIN", { t, a: o.a ?? [1, 1, 1], aa: o.aa ?? 0, b: [o.hz ?? 470, o.night ?? 0, o.x ?? 960, o.y ?? 130], ...o.cam });
const cards = (F, bg, fg, seed, r0 = 240, x = 640, y = 330) => F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, x, y, 72, r0, fg, seed, 0.022); });
// the lenses he hangs: [x, y, r], the far ones small and high-packed
const HUNG = Array.from({ length: 90 }, (_, i) => { const d = hash(i + 3) ** 2.2; return [1280 * hash(i + 11), 30 + 330 * hash(i + 29) * (0.55 + 0.45 * d), 4 + 62 * d]; }).sort((a, b) => a[2] - b[2]);

export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.5), g = smooth(0.4, 0.9, t), k = outBack(ramp(0.75, 1.05, t)), u = ramp(1.45, 2.0, t), Y = PUP[1] + 40;
  hush(F, t, PUP, [0.05, 0.2, 0.46], 0.92 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => { const q = ramp(0.75, 1.5, t); P.line(Array.from({ length: 41 }, (_, i) => [PUP[0] + (40 + 200 * q) * Math.cos(i * 0.1571), Y + (40 + 200 * q) * 0.4 * Math.sin(i * 0.1571)]), [7 * (1 - q), 7 * (1 - q)], AQUA, { wob: 0 }); if (k > 0) S.slime(P, PUP[0], Y + 6, 0.98 * k, 0.16 * Math.sin((t - 0.8) * 16) * Math.exp(-(t - 0.8) * 3)); burst(P, t - 0.75, PUP[0], PUP[1], 26, 300, "#c8f4ff", 4); if (u > 0) P.fill([[PUP[0] - 60 - 90 * u, Y], [PUP[0] - 60, -80], [PUP[0] + 60, -80], [PUP[0] + 60 + 90 * u, Y]], { col: [0.4, 1.4, 1.9], add: 1, soft: 44, a1: 0.8 * u, wob: 0 }); }, cam);
  return { bloom: 0.6 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t), flashC: [0.7, 0.95, 1] };
}
export function rise(F, t) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: SKY, wob: 0 }); rays(P, 640, 300, 56, 380, "#e8fbff", n * 9, 0.022); });
  F.cels((P) => { const D = flat(P, NIGHT); P.with((x, y) => [x + 14 * Math.sin(y * 0.03 + t * 20) * (1 - u), y + 460 * (1 - outBack(ramp(1.95, 2.25, t)))], () => { S.body(D); S.head(D, { t: twos(t), wind: 4 }); }); if (n >= 3) for (const s of [-1, 1]) P.fill(oval(640 + s * 62, 203, 11, 7, 12), { col: [2.6, 1.8, 0.3], wob: 0 }); }, { x: 640, y: 300, zoom: mix(0.98, 1.08, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [0.7, 0.95, 1] };
}
export function reveal(F, t) {
  const u = ramp(2.5, 3.7, t);
  F.sky("LR_CAVE", { t, zoom: 1 + 0.06 * u });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.12, pitch: 0.0, dy: 3, open: 0.82, wind: 2 }); }, { x: 640, y: mix(330, 306, u), zoom: mix(0.9, 1.06, outCubic(u)), roll: -0.02 });
  motes(F, t, AQUA, 50);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.5) * 12) };
}
// ---- 3.70 the storm in its cage -------------------------------------------------------------------------------------------------------------------------------------
export function dragon(F, t) {
  const u = ramp(3.7, 5.0, t), open = outBack(ramp(4.2, 4.4, t));
  F.sky("LR_CAVE", { t, zoom: 1.1 });
  F.cels((P) => S.dragon(P, { t, open }), { x: 640 + (open ? 4 * (nth(t, 3.7) & 1 ? 1 : -1) : 0), y: mix(330, 360, u), zoom: mix(0.86, 0.96, u) });
  // the cage: light in six-sided cells
  F.cels((P) => { for (let r = -1; r < 6; r++) for (let i = -1; i < 9; i++) { const x = i * 168 + (r & 1 ? 84 : 0), y = r * 146, a = 0.25 + 0.75 * Math.max(0, 1 - Math.abs(((t * 1.4) % 2) * 900 - Math.hypot(x - 640, y - 330)) / 130); P.line(Array.from({ length: 7 }, (_, k) => [x + 96 * Math.sin(k * 1.0472), y + 96 * Math.cos(k * 1.0472), 1]), [4, 4], [0.7, 1.7, 2.4], { a1: a, wob: 0 }); } }, { zoom: 1.02 });
  F.cels((P) => { const D = flat(P, NIGHT); S.body(D); S.head(D, { t: twos(t), wind: 5 * open }); }, { x: 960, y: 30, zoom: 0.72 });
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.04 * open };
}
export function eat(F, t) {
  const u = ramp(5.0, 5.8, t);
  F.sky("LR_CAVE", { t, zoom: 1.1 }); F.cels((P) => S.dragon(P, { t, open: 1 }), { x: 640, y: 360, zoom: 0.96 * (1 + 0.2 * u) });
  F.sky("LR_SWALLOW", { t, tex: keep(F), b: [640, 340, 1.6 * u, 24 + 760 * inCubic(u)] });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.06 * u };
}
// ---- 5.80 twenty thousand on a green plain -----------------------------------------------------------------------------------------------------------------------------
export function army(F, t) {
  const u = ramp(5.8, 6.8, t);
  plain(F, t, { hz: 330 });
  F.cels((P) => { host(P, t, { y0: 340, col: ["#c8d0e8", "#3a4470"], glint: "#ff4a3a" }); for (let i = 0; i < 9; i++) { const x = 70 + 145 * i + 40 * hash(i), y = 420 + 120 * hash(i + 4), h = 150 + 60 * hash(i + 8), w = 12 * Math.sin(t * 6 + i); P.line([[x, y], [x, y - h]], [6, 5], "#3a2414", { wob: 0 }); P.fill([[x, y - h, 1], [x + 40, y - h + 8 + w * 0.5], [x + 86, y - h + w, 1], [x + 66, y - h + 32 + w], [x + 88, y - h + 60 + w, 1], [x + 40, y - h + 64 + w * 0.5], [x, y - h + 60, 1]], { col: "#ff3a3a", col2: "#a8101c", grad: [x, y - h, x + 80, y - h + 60], hard: 0.7, ink: NIGHT, inkW: 4 }); } }, { zoom: 1 + 0.08 * u, y: 380 });
  return { ...LOOK, bloom: 0.3 };
}
// ---- 6.80 he lifts one finger -----------------------------------------------------------------------------------------------------------------------------------------------
export function raise(F, t) {
  const u = ramp(6.8, 7.8, t), k = outBack(ramp(6.85, 7.1, t));
  plain(F, t, { hz: 640, x: 760, y: 150 });
  F.cels((P) => { for (let i = 0; i < 26; i++) { const v = ramp(0, 1, (t - 6.9) * 1.1 - 0.4 * hash(i)); if (v > 0) S.lens(P, 1280 * hash(i + 5), 760 - 820 * v * (0.4 + 0.6 * hash(i + 9)), 8 + 40 * hash(i + 2) ** 2); } });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: -0.05, yaw: 0.2, dy: 3, open: 0.76, wind: 3 }); }, { x: 860, y: 268, zoom: 1.05 });
  F.cels((P) => { S.point(P, 880, mix(620, 250, k), 1.05); P.fill(oval(860, mix(620, 250, k) - 4, 60, 60), { col: AQUA, add: 1, soft: 46, a1: 0.7 * smooth(7.1, 7.4, t), wob: 0 }); });
  return { ...LOOK, bloom: 0.4, zoomBlur: 0.02 * u };
}
// ---- 7.80 the sky hung with water --------------------------------------------------------------------------------------------------------------------------------------------
export function hung(F, t) {
  const u = ramp(7.8, 8.8, t);
  plain(F, t, { hz: 560, x: 640, y: 120, night: 0.85 * smooth(8.3, 8.75, t) });
  F.cels((P) => { host(P, t, { run: 0, y0: 566, col: ["#7a86b8", "#20284e"], glint: "#ff4a3a" }); HUNG.forEach(([x, y, r], i) => S.lens(P, x + 5 * Math.sin(t * 2 + i), y + 5 * Math.cos(t * 1.7 + i), r * outBack(ramp(7.75 + 0.3 * hash(i), 8.05 + 0.3 * hash(i), t)), smooth(8.4, 8.75, t))); }, { zoom: 1 + 0.06 * u });
  return { ...LOOK, bloom: 0.35 + 0.3 * u, flash: smooth(8.72, 8.8, t) };
}
// ---- 8.80 and the sun let through it ----------------------------------------------------------------------------------------------------------------------------------------------
const ray = (P, q, w) => { P.line(q, [w * 3.2, w * 3.2], [0.9, 1.5, 1.8], { add: 1, soft: w * 2.6, a1: 0.6, wob: 0 }); P.line(q, [w, w], [2.8, 2.8, 2.5], { wob: 0 }); };
export function rain(F, t) {
  const f = Math.floor((t - 8.8) * 24 + 0.01), n = nth(t, 8.8), u = ramp(8.8, 10.4, t), inv = f < 4;
  if (inv) cards(F, f % 2 ? NIGHT : "#ffffff", f % 2 ? "#8ae8ff" : NIGHT, f * 9, 160, 640, 100); else plain(F, t, { hz: 420, x: 640, y: 110, night: 0.85 });
  F.cels((P) => { const D = inv ? flat(P, f % 2 ? "#ffffff" : NIGHT) : P; host(D, t, { run: 0.6, y0: 430, col: ["#7a86b8", "#20284e"], glint: "#ff4a3a" });
    for (let i = 0; i < 16; i++) { const s = n * 17 + i, a = HUNG[(s * 7) % 90], b = HUNG[(s * 13 + 5) % 90], X = 1280 * hash(s), Y = 470 + 230 * hash(s + 3); ray(D, [[a[0], a[1], 1], [b[0], b[1], 1], [X, Y, 1]], 3 + 5 * hash(s + 6)); const h = 0.6 + 0.6 * hash(s + 8); if (!inv) P.fill(oval(X, Y, 90 * h, 26 * h, 14), { col: [0.8, 1.5, 1.8], add: 1, soft: 24, a1: 0.8, wob: 0 }); P.fill(Array.from({ length: 18 }, (_, j) => { const r = (j % 2 ? 16 : 40 + 34 * hash(s + j)) * h, a = j * 0.349; return [X + r * Math.cos(a), Y + r * 0.7 * Math.sin(a), 1]; }), { col: inv ? (f % 2 ? "#ffffff" : NIGHT) : [2.6, 2.6, 2.2], wob: 0 }); }
    HUNG.forEach(([x, y, r], i) => S.lens(D, x, y + 6 * Math.sin(t * 9 + i), r, 1)); }, { zoom: 1.02 + 0.08 * u, y: 380 });
  return { ...LOOK, ...(inv && { bloom: 0.15, vig: 0, grain: 0.05 }), bloom: inv ? 0.15 : 0.35, flash: inv ? 0 : 0.5 * Math.exp(-(t - 8.97) * 6), fringe: 0.01 };
}
// ---- 10.40 what answers the harvest ---------------------------------------------------------------------------------------------------------------------------------------------------
export function eye(F, t) {
  const u = ramp(10.4, 11.4, t), k = smooth(10.8, 10.95, t);
  F.cels((P) => { P.fill(SHEET, { col: k > 0.5 ? "#4a12a0" : "#0c5ac8", wob: 0 }); rays(P, 640, 360, 44, 420, k > 0.5 ? "#d88cff" : "#8ae8ff", nth(t, 10.4) * 5, 0.02); });
  F.cels((P) => { S.body(P); S.head(k > 0.5 ? lowkey(P, [0.7, 0.58, 0.9], [0.86, 0.76, 1.04]) : P, { t: twos(t), pitch: 0.05, open: mix(0.4, 0.96, outBack(ramp(10.75, 10.95, t))), wind: 4 * k }); }, { x: 590, y: 208, zoom: mix(4.0, 4.8, outCubic(u)), roll: -0.04 });
  return { ...LOOK, bars: 0.15, bloom: 0.45, flash: 0.6 * (t > 10.8) * Math.exp(-(t - 10.8) * 12), flashC: [0.8, 0.6, 1], zoomBlur: 0.1 * Math.exp(-(t - 10.4) * 18) };
}
export function lord(F, t) {
  const u = ramp(11.4, 13.0, t), k = outBack(ramp(11.45, 11.9, t));
  plain(F, t, { hz: 640, night: 1, x: 640, y: 190 });
  F.cels((P) => { for (let i = 0; i < 26; i++) { const v = (hash(i) + t * 0.7) % 1, x = 640 + (hash(i + 4) - 0.5) * 900, w = 26 + 60 * hash(i + 7); P.fill([[x - w, 720 - 560 * v + 60], [x - w * 0.4, 720 - 560 * v - 80], [x + 14 * Math.sin(t * 8 + i), 720 - 560 * v - 190, 1], [x + w * 0.5, 720 - 560 * v - 60], [x + w, 720 - 560 * v + 60]], { col: i % 3 ? "#2a0a5a" : "#8a2ad8", soft: 12, a1: 0.6 * (1 - v), wob: 0 }); } });
  F.cels((P) => { S.wings(P, k, t); S.body(P); S.head(lowkey(P, [0.82, 0.76, 1.02], [0.96, 0.92, 1.06]), { t: twos(t), pitch: -0.08, dy: 2, open: 0.86, wind: 5 }); }, { x: 640, y: mix(310, 296, u), zoom: mix(0.76, 0.84, u) });
  motes(F, t, [1.6, 0.6, 2.8], 70);
  return { ...LOOK, bloom: 0.55, flash: 0.7 * Math.exp(-(t - 11.4) * 8), flashC: [0.8, 0.6, 1] };
}
// ---- 13.00 he takes the rest --------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function swallow(F, t) {
  const u = ramp(13, 13.9, t);
  plain(F, t, { hz: 400, x: 640, y: 110 }); F.cels((P) => { host(P, t, { run: 1, y0: 410, col: ["#7a86b8", "#20284e"], glint: "#ff4a3a" }); HUNG.slice(40).forEach(([x, y, r]) => S.lens(P, x, y, r)); });
  F.sky("LR_SWALLOW", { t, tex: keep(F), b: [640, 330, 2.2 * u, 30 + 700 * inCubic(u)] });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.05 * u };
}
export function sphere(F, t) {
  const u = ramp(13.9, 15, t), k = outBack(ramp(13.95, 14.25, t));
  plain(F, t, { hz: 660, night: 1, x: 980, y: 140 });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.86, 0.86, 1.06], [1, 1, 1.06]), { t: twos(t), yaw: -0.24, pitch: 0.1, dy: 4, open: 0.66, wind: 2 }); }, { x: 420, y: 270, zoom: 1.16 });
  F.cels((P) => P.with((x, y) => [460 + (x - 640) * 1.05, 470 + (y - 470) * 1.05 + 60 * (1 - k), 1.05], () => palm(P, { sleeve: ["#343a5a", "#0f1020"], rim: "#8ae8ff" })));
  F.sky("LR_SPHERE", { t, b: [452, 262 + 60 * (1 - k), 118 * k + 1, 0], blend: "over" });
  motes(F, t, AQUA, 40);
  return { ...LOOK, bloom: 0.55, flash: 0.4 * Math.exp(-(t - 13.9) * 9), zoomBlur: 0.01 * u };
}
export function still(F, t) {
  const u = ramp(15, 16, t);
  plain(F, t, { hz: 620, x: 330, y: 150 });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: -0.14, pitch: -0.03, roll: 0.03, dy: 3, open: 0.84, wind: 3 }); }, { x: 600, y: 268, zoom: mix(1.12, 1.24, outCubic(u)), roll: 0.02 });
  motes(F, t, AQUA, 40);
  return { ...LOOK, flash: Math.max(0.5 * (1 - smooth(15, 15.15, t)), smooth(15.88, 16, t)), flashC: [0.7, 0.95, 1] };
}
export const home = (F, t) => homeward(F, t, { t0: 16, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 3 }); }, tint: [0.05, 0.2, 0.46], light: [0.62, 1.15, 1.4], glow: [0.1, 0.7, 1.2], spark: "#c8f4ff" });

// The written-name film's shots, in film time: a black book falls on the snow, the student and what stands behind him, the writing, a crisp, four
// claims on one page, three hearts that stop, the laugh, and the new day.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { finger, flat, homeward, hush, lens, LOOK, maw, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import { INK } from "./instinct-seal.js";
import * as S from "./written-name-seal.js";

export const PUP = [640, 562];
const RED = [2.4, 0.2, 0.18], NIGHT = "#12040c", { BLOOD } = S;
const city = (F, t, o = {}) => F.sky("WN_CITY", { t, a: o.a ?? [1, 0.2, 0.2], aa: o.aa ?? 0, b: [o.x ?? 960, o.y ?? 190, o.r ?? 120, o.day ?? 0], ...o.cam });
const page = (F, t, o = {}) => F.sky("WN_PAGE", { t, a: o.a ?? [0.3, 0.02, 0.1], aa: o.aa ?? 0.85, b: [o.x ?? 520, o.y ?? 330, o.gap ?? 96, o.run ?? 0], ...o.cam });
// half his face in red light, half in blue, as his opening had it
const halved = (P) => { P.fill([[640, -400, 1], [1500, -400, 1], [1500, 1100, 1], [640, 1100, 1]], { z: 40, col: [0.1, 0.16, 0.9], a1: 0.3, wob: 0 }); P.fill([[-300, -400, 1], [640, -400, 1], [640, 1100, 1], [-300, 1100, 1]], { z: 40, col: [0.95, 0.05, 0.06], a1: 0.26, wob: 0 }); };
const feathers = (F, t, n = 16, col = "#1a0c18") => F.cels((P) => { for (let i = 0; i < n; i++) { const v = (hash(i) + t * 0.16) % 1, x = 1280 * hash(i + 5) + 60 * Math.sin(t * 1.4 + i), y = -60 + 840 * v, a = Math.sin(t * 1.4 + i) * 0.9 + i, r = 16 + 26 * hash(i + 8), c = Math.cos(a) * r, s = Math.sin(a) * r; P.fill([[x - c * 2, y - s * 2, 1], [x - s * 0.42, y + c * 0.42], [x + c * 1.4, y + s * 1.4], [x + s * 0.42, y - c * 0.42]], { col, ink: INK, inkW: 2, rim: "#ff8a6a", rimW: 3, rimDir: [0, -1] }); P.line([[x - c * 2, y - s * 2], [x + c * 2, y + s * 2]], [2, 1], "#6a3a4a"); } });

// ---- 0.00 it falls beside the pup ------------------------------------------------------------------------------------------------------------------------------
export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.5), g = smooth(0.5, 1.1, t), u = ramp(1.45, 2.0, t), fall = ramp(0.3, 0.95, t), dn = fall ** 2, X = PUP[0] - 104, Y = mix(-140, PUP[1] + 30, dn);
  hush(F, t, PUP, [0.34, 0.03, 0.07], 0.92 * smooth(0.8, 1.5, t), cam);
  F.cels((P) => { if (fall > 0) { P.fill(oval(X, PUP[1] + 44, 40 * dn + 4, 12 * dn + 1), { col: "#1a0410", soft: 10, a1: 0.5 * dn, wob: 0 }); S.book(P, X, Y, 0.3, 2.6 * (1 - dn) - 0.18, fall < 1 ? Math.max(0.25, Math.abs(Math.cos(fall * 9))) : 1); } if (t > 0.95) { const k = ramp(0.95, 1.4, t); P.line(Array.from({ length: 41 }, (_, i) => [X + (40 + 130 * k) * Math.cos(i * 0.1571), PUP[1] + 40 + (40 + 130 * k) * 0.36 * Math.sin(i * 0.1571)]), [5 * (1 - k), 5 * (1 - k)], RED, { wob: 0 }); } if (u > 0) P.fill([[PUP[0] - 60 - 90 * u, PUP[1] + 36], [PUP[0] - 60, -80], [PUP[0] + 60, -80], [PUP[0] + 60 + 90 * u, PUP[1] + 36]], { col: [1.7, 0.12, 0.12], add: 1, soft: 44, a1: 0.8 * u, wob: 0 }); }, cam);
  return { bloom: 0.6 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004 * g, sat: 1, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.82, 1.95, t), flashC: [1, 0.3, 0.25] };
}
export function rise(F, t) {
  const u = ramp(1.95, 2.55, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: BLOOD, wob: 0 }); rays(P, 640, 300, 56, 380, "#ffffff", n * 9, 0.012); P.fill([[640, -80, 1], [1400, -80, 1], [1400, 800, 1], [640, 800, 1]], { col: "#1c2ad8", a1: 0.85, wob: 0 }); });
  F.cels((P) => { const D = flat(P, NIGHT); S.body(D); S.head(D, { t: twos(t), wind: 3 }); if (n >= 3) for (const s of [-1, 1]) P.fill(oval(640 + s * 62, 204, 10, 6, 12), { col: RED, wob: 0 }); }, { x: 640, y: 330, zoom: mix(0.92, 1.04, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [1, 0.4, 0.35] };
}
export function reveal(F, t) {
  const u = ramp(2.55, 3.85, t);
  city(F, t, { cam: { zoom: 1 + 0.05 * u } });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.14, pitch: 0.04, dy: 3, open: 0.8, wind: 2 }); }, { x: 600, y: mix(350, 330, u), zoom: mix(0.9, 1.02, outCubic(u)), roll: -0.02 });
  feathers(F, t, 10);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.55) * 12) };
}
export function eye(F, t) {
  const u = ramp(3.85, 4.75, t), lit = smooth(4.05, 4.35, t);
  F.cels((P) => { P.fill(SHEET, { col: "#7a0a18", wob: 0 }); rays(P, 640, 360, 44, 420, "#ff3a2a", nth(t, 3.85) * 5, 0.02); });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: 0.05, open: 0.9, over: (D) => { halved(D); for (const s of [-1, 1]) D.fill(oval(640 + s * 64, 203, 34, 26), { z: 41, col: [1.6, 0.06, 0.05], add: 1, soft: 26, a1: 0.7 * lit, wob: 0 }); } }); }, { x: 640, y: 214, zoom: mix(3.3, 3.8, outCubic(u)), roll: 0.03 });
  return { ...LOOK, bars: 0.15, bloom: 0.5, zoomBlur: 0.1 * Math.exp(-(t - 3.85) * 18) };
}
// ---- 4.75 the one who dropped it ---------------------------------------------------------------------------------------------------------------------------------
export function reaper(F, t) {
  const u = ramp(4.75, 5.95, t), b = smooth(5.45, 5.55, t);
  city(F, t, { x: 640, y: 210, r: 230 });
  F.cels((P) => { S.reaper(P, { t, bite: 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) * (1 - b) }); S.apple(P, 960, 520 - 30 * u, 74, b); if (b) burst(P, t - 5.5, 1010, 480, 16, 300, "#fff2c4", 3); }, { x: 640, y: mix(340, 310, u), zoom: mix(0.92, 1.04, u), roll: 0.03 });
  F.cels((P) => { const D = lowkey(P, [0.66, 0.42, 0.46], [0.84, 0.56, 0.58]); S.body(D); S.head(D, { t: twos(t), yaw: -0.24, dy: 3, open: 0.7 }); }, { x: 960, y: 60, zoom: 0.86 });
  feathers(F, t, 18);
  return { ...LOOK, bloom: 0.45 };
}
// ---- 5.95 he writes ---------------------------------------------------------------------------------------------------------------------------------------------------
export function write(F, t) {
  const u = ramp(5.95, 7.15, t), n = nth(t, 5.95), v = u * 3 % 1, L = Math.min(2, Math.floor(u * 3)), roll = -0.12 + 0.06 * u;
  page(F, t, { x: 560, y: 360, cam: { zoom: 1.25, roll } });
  F.cels((P) => { let at; for (let i = 0; i <= L; i++) at = S.script(P, 250, 270 + 96 * i, 780, i < L ? 1 : v, i * 40 + 3, { h: 44, lw: 8 }); const [x, y] = at;
    P.line([0, 1, 2, 3, 4].map((k) => [x + (k ** 2) * 60, y - 190 * Math.sin(k * 0.8) - 20 * k]), [2, 20, 30, 16, 0], [2.0, 0.24, 0.2], { add: 1, soft: 16, a1: 0.6, wob: 0 });
    for (let i = 0; i < 10; i++) { const a = hash(i + n) * 6.28, r = 26 + 90 * hash(i + n + 9); P.line([[x + 12 * Math.cos(a), y + 12 * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]], [5, 0], RED, { wob: 0 }); }
    S.pen(P, x, y, 1.15, 0.06 * Math.sin(t * 50)); }, { zoom: 1.25, roll });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.02, flash: 0.5 * Math.exp(-(t - 5.95) * 9), flashC: [1, 0.4, 0.3] };
}
// ---- 7.15 and with his other hand ------------------------------------------------------------------------------------------------------------------------------------------
export function crisp(F, t) {
  const f = Math.floor((t - 7.75) * 24 + 0.01), u = ramp(7.15, 7.75, t), n = nth(t, 7.15), bite = f >= 0;
  F.cels((P) => { P.fill(SHEET, { col: bite && f < 4 ? "#ffffff" : "#b80c1c", wob: 0 }); rays(P, 640, 360, 80, 240, bite && f < 4 ? NIGHT : "#ff6a2a", n * 9, 0.024); });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: -0.12, roll: -0.06, dy: 3, open: 0.8, over: bite ? undefined : (D) => maw(D, 0.55 * smooth(7.3, 7.6, t) + 0.12) }); }, { x: 640, y: 262, zoom: 1.5, roll: -0.05 });
  F.cels((P) => { const x = bite ? 700 + 40 * outCubic(ramp(7.75, 8.1, t)) : mix(1120, 716, outCubic(u)), y = bite ? 470 + 90 * outCubic(ramp(7.75, 8.1, t)) : mix(720, 452, outCubic(u)), o = { col: "#d8ccc4", col2: "#84787c" };
    P.fill([[x + 90, y + 40], [x + 190, y - 30], [x + 620, y + 330], [x + 420, y + 520]], { col: "#cf9a62", col2: "#7a4826", grad: [x + 160, y, x + 300, y + 260], hard: 0.7, ink: INK, inkW: 8 }); P.fill([[x + 70, y + 46], [x + 170, y - 40], [x + 216, y - 4], [x + 112, y + 92]], { col: "#ffffff", col2: "#b4b0c8", grad: [x + 90, y, x + 170, y + 60], hard: 0.8, ink: INK, inkW: 6 });
    finger(P, [[x + 130, y - 10], [x + 70, y - 60], [x + 16, y - 44]], [32, 28, 20], o);
    P.fill([[x - 74, y - 40], [x - 30, y - 74], [x + 26, y - 62], [x + 40, y - 14], [x + 6, y + 30], [x - 48, y + 26]].map(([a, b], i) => (bite && i < 2 ? [a + 46, b + 34, 1] : [a, b])), { col: "#ffe27a", col2: "#d88a1c", grad: [x - 50, y - 50, x + 20, y + 20], hard: 0.6, tex: 0.4, ink: INK, inkW: 6, rim: "#fff8d0", rimW: 8, rimDir: [-0.5, -0.8] });
    finger(P, [[x + 130, y + 40], [x + 60, y + 40], [x + 8, y + 6]], [34, 29, 20], o); if (bite) burst(P, t - 7.75, 660, 420, 46, 760, "#ffd24a", 4); });
  return { ...LOOK, bloom: 0.3, zoomBlur: bite ? 0.05 * Math.exp(-(t - 7.75) * 8) : 0.03 * u, bars: 0.1 };
}
// ---- 8.40 four claims, one page --------------------------------------------------------------------------------------------------------------------------------------------------
const NAMES = ["I", "II", "III", "IV"], CUT = [9.0, 9.45, 9.9], ROW = (i) => 176 + 124 * i;
export function strike(F, t) {
  const last = CUT.filter((c) => t >= c).length, u = ramp(8.4, 10.5, t), z = 1.0 + 0.05 * u;
  page(F, t, { x: 700, y: 360, gap: 124, run: 8, cam: { zoom: z, roll: 0.02 } });
  F.cels((P) => { NAMES.forEach((s, i) => { S.numeral(P, s, 290, ROW(i), 74, "#1a1420"); S.script(P, 400, ROW(i) + 6, 620, 1, i * 31 + 5, { h: 40, lw: 7 }); });
    CUT.forEach((c, i) => { const k = outCubic(ramp(c, c + 0.12, t)); if (k > 0) { const q = [[200, ROW(i) + 14], [mix(200, 640, k), ROW(i) - 8], [mix(200, 1090, k), ROW(i) + 4]]; P.line(q, [16, 22, 8], "#c20c1c", { wob: 1 }); for (let j = 0; j < 7; j++) { const x = 260 + 120 * j; if (x < mix(200, 1090, k)) P.line([[x, ROW(i)], [x + 3, ROW(i) + 60 * hash(i * 9 + j) * ramp(c, c + 0.8, t)]], [7, 3], "#c20c1c", { wob: 0 }); } } });
    if (last === 3) { const k = outBack(ramp(10.05, 10.3, t)); P.line(Array.from({ length: 33 }, (_, i) => [640 + 440 * Math.cos(-2.6 + i * 0.2 * k), ROW(3) + 66 * Math.sin(-2.6 + i * 0.2 * k)]), [9, 9], "#1c3ad8", { wob: 1 }); }
    const i = Math.min(last, 3), c = CUT[Math.min(last, 2)], b = CUT[last - 1] ?? 8.4, w = last < 3 ? smooth(b + 0.14, c, t) : 1, a = last ? mix(mix(200, 1090, outCubic(ramp(b, b + 0.12, t))), 200, last < 3 ? w : 0) : 200, y = last && last < 4 ? mix(ROW(last - 1), ROW(Math.min(i, 2)), last < 3 ? w : 0) : ROW(0);
    S.pen(P, a, y, 1.0, 0.1); }, { zoom: z, roll: 0.02 });
  return { ...LOOK, bloom: 0.3, flash: 0.35 * Math.max(0, ...CUT.map((c) => (t >= c ? Math.exp(-(t - c) * 14) : 0))), flashC: [1, 0.2, 0.2] };
}
// ---- 10.50 three hearts stop --------------------------------------------------------------------------------------------------------------------------------------------------------------
export function hearts(F, t) {
  const T = t - 10.5, STOP = [0.35, 0.7, 1.05];
  F.cels((P) => { P.fill(SHEET, { col: "#050a10", wob: 0 }); for (let i = 0; i < 27; i++) P.line([[i * 50, 0], [i * 50, 720]], [1.4, 1.4], "#123246", { wob: 0 }); for (let i = 0; i < 15; i++) P.line([[0, i * 50], [1280, i * 50]], [1.4, 1.4], "#123246", { wob: 0 });
    NAMES.forEach((s, r) => { const y = 160 + 132 * r, dead = T > (STOP[r] ?? 9), col = dead ? [2.2, 0.16, 0.18] : [0.3, 2.2, 1.1], q = []; S.numeral(P, s, 110, y, 62, dead ? "#ff3a3a" : "#7affc0");
      for (let x = 200; x <= 1240; x += 8) { const tt = T - (1240 - x) / 1500, ph = ((tt * 2.2 + r * 0.31) % 1 + 1) % 1, on = tt < (STOP[r] ?? 9); q.push([x, y - (on ? 58 * Math.exp(-(((ph - 0.4) / 0.022) ** 2)) - 22 * Math.exp(-(((ph - 0.45) / 0.02) ** 2)) + 10 * Math.exp(-(((ph - 0.62) / 0.05) ** 2)) : 0), 1]); }
      P.line(q, [16, 16], col, { add: 1, soft: 14, a1: 0.4, wob: 0 }); P.line(q, [6, 6], col, { wob: 0 }); P.fill(oval(1240, q[q.length - 1][1], 11, 11), { col, wob: 0 }); }); }, { zoom: 1.03 + 0.03 * T });
  return { ...LOOK, bloom: 0.7, grain: 0.05, flash: 0.3 * Math.max(0, ...STOP.map((c) => (T >= c ? Math.exp(-(T - c) * 12) : 0))), flashC: [1, 0.15, 0.15] };
}
// ---- 12.00 the laugh ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function laugh(F, t) {
  const u = ramp(12, 13.7, t), n = nth(t, 12), h = 0.5 + 0.5 * Math.sin(t * 34);
  city(F, t, { x: 640, y: 260, r: 330, aa: 0.3 });
  F.cels((P) => rays(P, 640, 280, 40, 420, "#ff2a1c", n * 7, 0.014));
  F.cels((P) => { S.body(P); S.head(P, { t: t * 2, pitch: -0.2 - 0.05 * h, roll: 0.09 * Math.sin(t * 5), dy: 4 - 8 * h, open: 1.1, wind: 5, over: (D) => { maw(D, 0.75 + 0.3 * h); halved(D); } }); }, { x: 640, y: mix(300, 262, u), zoom: mix(1.1, 1.75, inCubic(u)), roll: 0.03 * Math.sin(t * 3) });
  F.cels((P) => { for (let i = 0; i < 26; i++) { const x = 1280 * hash(i + n), y = 40 + 640 * hash(i + n + 7), e = x < 640 ? -1 : 1; if (Math.abs(x - 640) > 330) P.line([[x, y], [x + e * 130, y + (y - 330) * 0.24]], [5, 0], NIGHT, { wob: 0 }); } });
  return { ...LOOK, bloom: 0.45, fringe: 0.012, zoomBlur: 0.02 + 0.03 * h, flash: 0.7 * Math.exp(-(t - 12) * 9), flashC: [1, 0.2, 0.15] };
}
// ---- 13.70 the new day ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function dawn(F, t) {
  const u = ramp(13.7, 15.2, t);
  city(F, t, { x: 640, y: 330, r: 150, day: 1, cam: { zoom: 1.08 - 0.06 * u } });
  F.cels((P) => { // the wings behind him
    const D = flat(P, "#1a0612"); for (const m of [1, -1]) for (let i = 0; i < 11; i++) { const a = -0.25 + i * 0.17, l = 560 - 26 * i, w = 0.06 * Math.sin(t * 2), x = 640 + m * 70, y = 420, X = x + m * l * Math.cos(a - 0.55 - w), Y = y + l * Math.sin(a - 0.55 - w); D.fill([[x, y - 20], [mix(x, X, 0.5), mix(y, Y, 0.5) - 34], [X, Y, 1], [mix(x, X, 0.6), mix(y, Y, 0.6) + 30], [x, y + 40]], {}); }
  }, { y: 380 });
  F.cels((P) => { S.body(P); S.head(lowkey(P, [0.95, 0.72, 0.66], [1.02, 0.86, 0.76]), { t: twos(t), pitch: -0.14, dy: 1, open: 0.78, grin: 0.5, wind: 3 }); }, { x: 640, y: mix(270, 290, u), zoom: mix(0.82, 0.78, u) });
  feathers(F, t, 22);
  return { ...LOOK, bloom: 0.55, flash: 0.8 * Math.exp(-(t - 13.7) * 6), flashC: [1, 0.8, 0.5] };
}
export function still(F, t) {
  const u = ramp(15.2, 17, t);
  city(F, t, { x: 320, y: 210, r: 150 });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: -0.18, pitch: 0.05, roll: -0.03, dy: 3, open: mix(0.15, 0.8, smooth(15.5, 15.8, t)), grin: 0.45, wind: 1 }); }, { x: 600, y: 268, zoom: mix(1.12, 1.26, outCubic(u)), roll: -0.02 });
  feathers(F, t, 8); motes(F, t, RED, 30);
  return { ...LOOK, flash: Math.max(0.5 * (1 - smooth(15.2, 15.35, t)), smooth(16.88, 17, t)), flashC: [1, 0.35, 0.3] };
}
export const home = (F, t) => homeward(F, t, {
  t0: 17, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 2 }); }, tint: [0.34, 0.03, 0.07], light: [1.35, 0.4, 0.34], glow: [1.1, 0.1, 0.1], spark: "#ff7a6a",
  extra: (G, tt, cam) => { const v = ramp(17.62, 18.1, tt); if (v > 0 && v < 1) G.cels((P) => S.book(P, PUP[0] - 104, PUP[1] + 30 - 760 * inCubic(v), 0.3, -0.18 + 3 * v, Math.max(0.25, Math.abs(Math.cos(v * 9)))), cam); },
});

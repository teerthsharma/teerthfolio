// Seal Gilgamesh's shots against the penguins, in film time. The scene file times and shakes them.
import { hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { FLIPS, RIGHT, standard } from "./armoury-king-host-close.js";
import * as G from "./gate-king-gates.js";
import { gauntlet, lastSword } from "./gate-king-hand.js";
import * as K from "./gate-king-seal.js";
import { lowkey } from "./hoard-aura.js";
import * as N from "./penguin-host.js";

export const LOOK = { bloom: 0.5, knee: 0.95, vig: 0.5, grain: 0.035, fringe: 0.004, bars: 0.085 };
export const PUP = [643, 478], CLOSE = 4.2;
const full = (P, col, o = {}) => P.fill([[-900, -900, 1], [2200, -900, 1], [2200, 1700, 1], [-900, 1700, 1]], { col, wob: 0, ...o });
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const nth = (t, t0) => Math.floor((t - t0) * 12 + 1e-3);
// lines of force from a point outwards, redrawn every drawing
function rays(P, x, y, r0, r1, n, col, seed = 0, w = 16) {
  for (let i = 0; i < n; i++) { const a = (i + hash(i + seed)) / n * 6.283, s = r0 * (0.8 + 0.7 * hash(i * 3 + seed)); P.line([[x + s * Math.cos(a), y + s * Math.sin(a)], [x + r1 * Math.cos(a), y + r1 * Math.sin(a)]], [0, w * (0.3 + hash(i + 5 + seed))], col, { wob: 0 }); }
}

// ---- 0.00 the pup under the first gates: the day goes red, six ripples open round it, the seventh opens over it ---------------------
const FIRST = [[330, 250, 120], [950, 210, 135], [180, 520, 105], [1120, 500, 118], [560, 120, 90], [780, 90, 80]];
export function island(F, t) {
  const m = smooth(0.05, 0.62, t), cam = { x: mix(640, PUP[0], m), y: mix(360, PUP[1] - 4, m), zoom: mix(1, CLOSE, m * m) };
  F.sky("PLATE", { t, tex: F.plate(t), a: "#7a120c", aa: 0.2 * m + 0.62 * smooth(0.62, 1, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
  FIRST.forEach(([x, y, r], i) => { const o = outBack(ramp(0.6 + i * 0.05, 0.8 + i * 0.05, t)); if (o > 0.01) G.gate(F, t, x, y, r, o, 0.8); });
  // points of weapons come out of them and stop, all aimed at whatever is in front of the pup
  F.cels((P) => FIRST.forEach(([x, y, r], i) => { const u = outCubic(ramp(0.82 + i * 0.03, 1, t)); if (u > 0) K.weapon(P, x, y, r * 2.1 * u, i, { ang: Math.atan2(380 - y, 640 - x) }); }));
  const flood = inCubic(ramp(1.08, 1.4, t));
  if (flood > 0) G.gate(F, t, 640, 370, 90 + 1500 * flood, Math.min(1, flood * 8), 1.2);
  if (t > 0.8) G.motes(F, t, 1);
  return { ...LOOK, bloom: 0.55 * m, vig: 0.5 * m, grain: 0.035 * m, bars: 0, sat: mix(1, 1.05, m), knee: mix(1.05, 0.95, m), flash: t > 1.33 ? 0.4 * ramp(1.33, 1.4, t) : 0, flashC: [1, 0.8, 0.4] };
}
// ---- 1.40 what he is, in three cuts: the gauntlet shuts, the pauldron takes the light, the eye opens -----------------------------------
export function pieces(F, t) {
  G.treasury(F, t, { open: 0, dusk: 0.35 });
  if (t < 1.625 - 1e-6) F.cels((P) => gauntlet(P, { from: "open", to: "fist", u: outBack(ramp(1.44, 1.56, twos(t, 24))) }), { x: 700, y: 360, zoom: 1.12 + 0.1 * ramp(1.4, 1.62, t), roll: -0.05 });
  else if (t < 1.833 - 1e-6) {
    const u = ramp(1.625, 1.8, t);
    F.cels((P) => { K.body(P); P.fill([[90 + 420 * u, 300], [190 + 420 * u, 300], [90 + 420 * u, 720], [-10 + 420 * u, 720]], { col: [0.8, 0.66, 0.4], add: 1, soft: 24, wob: 0 }); }, { x: 330 + 20 * u, y: 486, zoom: 2.3, roll: 0.06 });
  } else F.cels((P) => { K.body(P); K.head(P, { t: twos(t), open: [0.06, 0.4, 0.95, 0.86][Math.min(3, nth(t, 1.833) + 0)], glow: 1.6, rim: K.RIM }); }, { x: 716, y: 206, zoom: 5.2 });
  G.motes(F, t, 1.2);
  return { ...LOOK, bars: t < 1.833 ? 0.085 : 0.14 };
}
// ---- 2.05 he stands with his arms folded and looks down at us --------------------------------------------------------------------------
export function stands(F, t) {
  const u = ramp(2.05, 3.05, t), d = twos(t), m = outCubic(u), cam = { x: 640 - 14 * u, y: mix(520, 306, m), zoom: mix(0.78, 1.3, m), roll: mix(-0.07, 0.01, m) };
  G.treasury(F, t, { open: 0, dusk: 0.1 });
  F.cels((P) => { K.body(P); K.head(P, { t: d, yaw: -0.22 + 0.05 * u, pitch: -0.12, dx: -6, dy: 4 + 3 * Math.sin(d * 2), rim: K.RIM, open: 0.62, look: [-2, 3], wind: 2.2 }); K.folded(P); }, cam);
  G.motes(F, t, 1.3);
  return LOOK;
}
// ---- 3.05 the plain: penguins to the horizon under eleven standards, his shoulder black in front of them ---------------------------------
const pole = (P, i, t, o = {}) => { const d = (i - 5) / 5; standard(P, (o.x0 ?? 470) + i * (o.dx ?? 74), (o.top ?? 206) - 16 * d * d + 22 * (hash(i + 3) - 0.5), o.s ?? 0.5, { t, seed: i, foot: o.foot ?? 470, flip: i === RIGHT ? null : (o.flips?.[i < RIGHT ? i : i - 1] ?? 99), wind: o.wind ?? 1 }); };
export function plain(F, t) {
  const u = ramp(3.05, 4.5, t), d = twos(t), m = smooth(0, 0.9, u), cam = { x: mix(800, 640, m), y: mix(330, 360, m), zoom: mix(1.7, 1.03, m) };
  G.treasury(F, t, { open: 0 });
  F.cels((P) => { for (let i = 0; i < 11; i++) pole(P, i, t); }, cam);
  N.host(F, t, { horizon: 400, approach: 0.5, near: 128, deep: 470, surge: 0.9, dust: 1, cam });
  F.cels((P) => {
    const D = lowkey(P, [0.2, 0.09, 0.1], [0.42, 0.2, 0.16]);
    D.with((x, y) => [120 + (x - 640) * 0.86, 300 + (y - 235) * 0.86], () => { K.body(D); K.head(D, { t: d, yaw: 0.75, pitch: 0.12, open: 0.6, look: [6, 2], rim: K.RIM, wind: 1.6 }); });
  }, { x: mix(900, 640, m), y: 330, zoom: mix(1.3, 1.02, m) });
  G.motes(F, t, 1.2);
  return { ...LOOK, bloom: 0.6 };
}
// ---- 4.50 their champion screams the charge; he is bored ---------------------------------------------------------------------------------
export function champion(F, t) {
  if (t < 5) {
    const d = twos(t), roar = outBack(ramp(4.62, 4.75, d)), k = 1 + 0.1 * ramp(4.5, 5, t);
    G.treasury(F, t, { open: 0 });
    N.host(F, t, { horizon: 330, near: 190, deep: 500, surge: 1, approach: 0.6 });
    F.cels((P) => { if (roar > 0.5) rays(P, 640, 300, 420, 1100, 60, "#ffcf8a", nth(t, 4.5) * 9, 12); });
    F.cels((P) => N.penguin(P, { x: 610, y: 1330, h: 1290, seed: 1, arms: Math.max(0, roar), beak: Math.max(0, roar) * (1 + 0.1 * Math.sin(t * 60)), step: 0.6, lean: -0.04 * roar }), { x: 640, y: 360, zoom: k, roll: 0.05 * roar });
    G.motes(F, t, 1);
    return { ...LOOK, bloom: 0.55 };
  }
  const n = nth(t, 5);
  G.treasury(F, t, { open: 0, dusk: 0.3 });
  F.cels((P) => { K.body(P); K.head(P, { t: twos(t), open: [0.9, 0.86, 0.72, 0.56, 0.5][Math.min(4, n)], glow: 1.3, rim: K.RIM, look: [0, 2] }); }, { x: 640, y: 204, zoom: 3.05 + 0.1 * ramp(5, 5.4, t) });
  G.motes(F, t, 1);
  return { ...LOOK, bars: 0.14 };
}
// ---- 5.40 one finger. A ripple opens beside it ---------------------------------------------------------------------------------------------
export function call(F, t) {
  const u = outBack(ramp(5.42, 5.58, twos(t, 24))), o = outBack(ramp(5.6, 5.8, t)), z = 1 + 0.06 * ramp(5.4, 6, t);
  G.treasury(F, t, { open: 0, dusk: 0.25 });
  if (o > 0.01) G.gate(F, t, 330, 200, 190, o, 1.3);
  F.cels((P) => { if (o > 0.3) K.weapon(P, 330, 200, 330 * outCubic(ramp(5.72, 5.95, t)), 0, { ang: 2.5 }); });
  F.cels((P) => gauntlet(P, { from: "fist", to: "call", u }), { x: 650, y: 300, zoom: 0.86 * z, roll: -0.1 });
  G.motes(F, t, 1.4);
  return { ...LOOK, bloom: 0.65, flash: t >= 5.6 && t < 5.64 ? 0.3 : 0, flashC: [1, 0.8, 0.4] };
}
// ---- 6.00 the treasury: the wall of gates opens in a wave behind him, and what is in them comes out ----------------------------------------
const low = (x, y) => { const s = 0.62 + y * 0.00042; return [640 + (x - 640) * s, y * 0.94 + y * y * 0.00004]; };
export function treasury(F, t) {
  const run = ramp(6.05, 7.3, t), z = mix(1.5, 1, smooth(6, 7.6, t)), cam = { x: mix(960, 640, smooth(6, 7.6, t)), y: mix(300, 360, smooth(6, 7.6, t)), zoom: z }, d = twos(t);
  G.treasury(F, t, { open: run, bright: 1, cam });
  F.cels((P) => { for (const g of [...K.GATES].reverse()) { const k = g.i * 0.1 + 0.06 * Math.abs(g.j) + 0.05, u = outCubic(ramp(k + 0.26, k + 0.5, run * 1.35)); if (u > 0) K.weapon(P, g.x - 30 * (1 - u), g.y, 250 * g.s * u, g.i * 5 + g.j + 4, {}); } }, cam);
  N.host(F, t, { horizon: 640, near: 96, deep: 190, surge: 0.4, cam: { x: 640, y: 360 - 90 * (1 - smooth(6.6, 7.8, t)), zoom: 1 } });
  F.cels((P) => { const D = lowkey(P, [0.2, 0.1, 0.1], [0.5, 0.26, 0.2]); D.with(low, () => { K.figure(D, { t: d }); K.head(D, { t: d, pitch: 0.06, rim: K.RIM, open: 0.8, glow: 3, wind: 2.4 }); }); }, { x: 640 + (150 - 640) * z, y: mix(560, 610, smooth(6, 7.6, t)), zoom: 0.43 * z, roll: 0.05 });
  G.motes(F, t, 1.5);
  return { ...LOOK, bloom: 0.6, bars: 0.07 };
}
// ---- 8.15 the penguins come: on their feet, then on their bellies -----------------------------------------------------------------------------
function slider(P, x, y, h, seed, t) {
  const s = h / 1000, sway = 0.12 * Math.sin(t * 9 + seed);
  // snow and stone thrown up on both sides
  for (let i = 0; i < 12; i++) { const k = i % 2 ? 1 : -1, r = 200 + 420 * hash(i + seed + nth(t, 0)), a = -0.35 - 0.9 * hash(i * 3 + seed); P.line([[x + k * 230 * s, y - 40 * s], [x + k * (230 + r * 0.6 * Math.cos(a)) * s, y + r * Math.sin(a) * s * 0.7], [x + k * (230 + r * Math.cos(a)) * s, y + r * Math.sin(a) * s]], [26 * s, 12 * s, 0], i % 3 ? "#ff9a4a" : "#ffe2b0"); }
  // the body behind, foreshortened, then the head coming first
  P.fill(oval(x, y - 330 * s, 330 * s, 300 * s), { col: N.COAT.lit, col2: N.COAT.deep, grad: [x, y - 600 * s, x, y - 200 * s], hard: 0.8, ink: N.INK, inkW: 9 * s, rim: [1.5, 0.55, 0.16], rimW: 20 * s, rimDir: [0.3, -0.9] });
  for (const k of [-1, 1]) P.fill([[x + k * 250 * s, y - 380 * s, 1], [x + k * 520 * s, y - (560 + 300 * sway) * s], [x + k * 700 * s, y - (640 + 300 * sway) * s, 1], [x + k * 560 * s, y - 440 * s], [x + k * 290 * s, y - 220 * s]], { col: N.COAT.lit, col2: N.COAT.deep, grad: [x + k * 280 * s, y - 400 * s, x + k * 560 * s, y - 400 * s], hard: 0.8, ink: N.INK, inkW: 8 * s });
  P.fill(oval(x, y - 130 * s, 250 * s, 130 * s), { col: N.BELLY.base, col2: N.BELLY.dark, grad: [x, y - 220 * s, x, y - 60 * s], hard: 0.8, ink: N.INK, inkW: 7 * s });
  P.with((u, v) => [x + (u * Math.cos(sway) - (v + 820) * Math.sin(sway)) * s * 1.35, y - 330 * s + (u * Math.sin(sway) + (v + 820) * Math.cos(sway)) * s * 1.35], () => bust(P, s, seed));
}
// only the head of penguin(), for one that comes head first
function bust(P, s, seed) {
  const o = { ink: N.INK, inkW: 9 * s };
  P.fill(oval(0, -840, 170, 165), { ...o, col: N.COAT.lit, col2: N.COAT.deep, grad: [0, -980, 60, -760], hard: 0.85 });
  for (const k of [-1, 1]) {
    P.fill([[k * 96, -880], [k * 160, -820], [k * 140, -720], [k * 70, -730], [k * 86, -800]], { col: N.GOLD.lit, col2: N.GOLD.base, grad: [0, -880, 0, -720], hard: 0.6 });
    P.fill([[k * 24, -836, 1], [k * 104, -886, 1], [k * 90, -826], [k * 48, -808]], { ...o, inkW: 5 * s, col: "#fff0dc" }); P.fill(oval(k * 62, -840, 13, 16, 8), { col: [1.6, 0.2, 0.06] });
    P.line([[k * 10, -830], [k * 60, -876], [k * 122, -912]], [14 * s, 36 * s, 0], N.INK);
  }
  P.fill([[-60, -780], [60, -780], [34, -690], [0, -640, 1], [-34, -690]], { ...o, col: "#5a0c16" });
  P.fill([[-64, -796], [0, -836], [64, -796], [36, -752], [0, -712, 1], [-36, -752]], { ...o, col: N.GOLD.lit, col2: N.GOLD.dark, grad: [-20, -810, 40, -740], hard: 0.9 });
  P.fill([[-166, -866, 1], [-158, -950], [-84, -1016], [0, -1034], [84, -1016], [158, -950], [166, -866, 1], [62, -900], [16, -800, 1], [-16, -800, 1], [-62, -900]], { ...o, col: "#8d93ac", col2: "#262840", grad: [-80, -1000, 90, -880], hard: 0.92 });
  if (seed % 2) P.fill([[-20, -1010], [-70, -1140], [40, -1180], [120, -1110, 1], [50, -1080], [30, -1010]], { ...o, col: "#c8242e" });
}
export function charge(F, t) {
  const d = twos(t, 24), u = d - 8.15;
  G.treasury(F, t, { open: 0 });
  N.host(F, t * 1.6, { horizon: 236, near: 120, deep: 520, surge: 1.6, approach: 1.6, dust: 1.6 });
  F.cels((P) => P.fill([[-60, 250], [1340, 250], [1340, 800], [-60, 800]], { col: "#1c0410", a1: 0.62, soft: 40, wob: 0 }));
  F.cels((P) => {
    const list = Array.from({ length: 13 }, (_, i) => { const z = ((3.3 - 2.9 * u - i * 0.42) % 3.4 + 3.4) % 3.4 + 0.66; return [z, i]; }).sort((a, b) => b[0] - a[0]);
    for (const [z, i] of list) slider(P, 640 + (((i * 0.618) % 1) - 0.5) * 2100 / z, 236 + 330 / z, 470 / z, i, t);
    rays(P, 640, 250, 560, 1300, 40, "#ffd9a0", nth(t, 8.15) * 7, 10);
  }, { x: 640, y: 360, zoom: 1, roll: 0.03 * Math.sin(t * 20) });
  return { ...LOOK, bloom: 0.55 };
}
// ---- 8.90 the rain ----------------------------------------------------------------------------------------------------------------------------
const FALLS = Array.from({ length: 46 }, (_, i) => ({ t0: 8.86 + 0.5 * hash(i + 2), x: 1260 * hash(i + 11), y: 330 + 360 * hash(i + 23) ** 0.8, i })).sort((a, b) => a.y - b.y);
function blast(P, x, y, r, age, seed) {
  const g = outCubic(age / 0.16), f = Math.max(0, 1 - age / 0.5), n = 13;
  const shape = (k, j, m = n, dip = 0.5, c = 1) => Array.from({ length: m * 2 }, (_, i) => { const a = -3.1416 * i / (m * 2 - 1), q = r * k * g * (i % 2 ? dip : 0.8 + 0.5 * hash(i + seed + j)); return [x + q * Math.cos(a) * 0.85, y + q * Math.sin(a) * 1.2, c]; });
  for (let k = 0; k < 7; k++) { const a = 3.1416 * (0.1 + 0.8 * (k / 6)), q = r * g * (0.7 + 0.35 * hash(k + seed)), R = r * g * (0.34 + 0.2 * hash(k * 3 + seed)); P.fill(oval(x - q * Math.cos(a) * 0.9, y - q * Math.sin(a) * 1.15, R), { col: "#7a1c1c", col2: "#26070f", grad: [x - q * Math.cos(a) - R * 0.5, y - q * Math.sin(a) - R, x - q * Math.cos(a) + R * 0.3, y - q * Math.sin(a) + R * 0.5], hard: 0.85, a1: Math.min(1, f * 2), wob: 1 }); }
  P.fill(shape(0.8, 4, 7, 0.62, 0), { col: "#e2491a", a1: Math.min(1, f * 1.8) }); if (age < 0.24) P.fill(shape(0.62, 9, 9, 0.42), { col: [2.2, 1.5, 0.7] });
}
export function rain(F, t) {
  const cam = { x: 640, y: 360 - 10 * ramp(8.9, 9.45, t), zoom: 1.04 }, d = twos(t, 24);
  G.treasury(F, t, { open: 1, dusk: 0.1, cam: { x: 640, y: 560, zoom: 1.1 } });
  N.host(F, t, { horizon: 300, near: 120, deep: 470, surge: 1.3, approach: 0.4, dust: 1.4, cam });
  F.cels((P) => FALLS.forEach(({ t0, x, y, i }) => {
    const u = (d - t0) / 0.13, len = 60 + (y - 300) * 0.5;
    if (u < -0.6 || u > 5) return;
    if (u < 1) { const k = (1 - u) * 620; K.weapon(P, x + k * 0.87 + len * 0.87, y - k * 0.5 - len * 0.5, len, i); P.line([[x + (k + 900) * 0.87, y - (k + 900) * 0.5], [x + (k + len) * 0.87, y - (k + len) * 0.5]], [0, len * 0.09], [1.9, 1.1, 0.4], { a1: 0.8, wob: 0 }); return; }
    blast(P, x, y, len * 1.1, (u - 1) * 0.13, i);
    for (let k = 0; k < 2; k++) { const v = (u - 1) * 0.13, a = -1.57 + 2 * (hash(i * 3 + k) - 0.5), r = len * 7 * v; N.penguin(P, { x: x + r * Math.cos(a), y: y + r * Math.sin(a) + 900 * v * v, h: len * 0.72, lean: (hash(i + k) - 0.5) * 30 * v, arms: 1, beak: 1, seed: i + k, spear: false, detail: 0.2, ink: 1.6 }); }
  }), cam);
  G.motes(F, t, 1.6);
  return { ...LOOK, bloom: 0.7, bars: 0.07, flash: t < 8.94 ? 0.4 : 0, flashC: [1, 0.85, 0.5] };
}
// ---- 9.45 silence. A thrown spear goes past behind his head; a lock of hair moves ------------------------------------------------------------------------
export function silence(F, t) {
  const d = twos(t), u = ramp(9.45, 10.25, t), pass = ramp(9.72, 9.83, t);
  G.treasury(F, t, { open: 1, dusk: 0.55, cam: { x: 700, y: 330, zoom: 1.3 } });
  if (pass > 0 && pass < 1) F.cels((P) => { const x = mix(-500, 1900, pass); P.line([[x - 900, 330], [x, 294]], [0, 26], "#fff0d0", { wob: 0 }); P.fill([[x - 20, 276, 1], [x + 190, 286, 1], [x - 20, 312, 1]], { col: "#b8c0da", ink: N.INK, inkW: 5 }); });
  F.cels((P) => { K.body(P); K.head(P, { t: d, pitch: -0.05, dy: 6, rim: K.RIM, open: t < 9.8 ? 0.8 : 0.58, look: t > 9.72 && t < 10 ? [5, 1] : [0, 2], wind: 0.5 + 3 * smooth(9.74, 9.8, t) * (1 - smooth(9.85, 10.2, t)) }); }, { x: 640, y: mix(254, 214, u), zoom: mix(1.3, 2.05, u * u * (3 - 2 * u)) });
  G.motes(F, t, 0.8);
  return { ...LOOK, vig: 0.62 };
}
// ---- 10.25 the wrist turns, and eleven standards with it --------------------------------------------------------------------------------------------
export function wrist(F, t) {
  const u = outBack(ramp(10.3, 10.45, twos(t, 24)));
  G.treasury(F, t, { open: 1, dusk: 0.3 });
  F.cels((P) => gauntlet(P, { from: "call", to: "open", u: Math.max(0, u) }), { x: 600, y: 330, zoom: 0.9, roll: 0.34 - 0.5 * u });
  G.motes(F, t, 1.4);
  return LOOK;
}
export function standards(F, t) {
  const u = ramp(10.55, 11.6, t), cam = { x: 640, y: 360 - 6 * u, zoom: mix(1.02, 1.07, u) };
  G.treasury(F, t, { open: 1, dusk: 0.35, cam: { x: 640, y: 420, zoom: 1.2 } });
  F.cels((P) => {
    for (let i = 0; i < 11; i++) pole(P, i, t, { x0: 98, dx: 108.4, top: 160, s: 0.84, foot: 660, flips: FLIPS });
    // each is struck round by a blade out of a gate
    FLIPS.forEach((f, k) => { const i = k < RIGHT ? k : k + 1, x = 98 + i * 108.4, v = (t - f + 0.13) / 0.13; if (v > 0 && v < 1.6) { const y = 160, r = (1 - v) * 760; K.weapon(P, x + r * 0.87 + 60, y - r * 0.5 - 30, 120, k); P.line([[x + (r + 700) * 0.87, y - (r + 700) * 0.5], [x + r * 0.87, y - r * 0.5]], [0, 12], [1.9, 1.1, 0.4], { wob: 0 }); } if (t >= f && t < f + 0.12) rays(P, x, 170, 10, 130, 11, [2.2, 1.4, 0.5], k, 9); });
  }, cam);
  N.host(F, twos(t), { horizon: 548, near: 150, deep: 260, surge: 0.25, drift: -8, cam });
  G.motes(F, t, 1.3);
  return { ...LOOK, bloom: 0.65 };
}
// ---- 11.60 the last gate: he takes hold of the sword that is not a sword ----------------------------------------------------------------------------
export function drawn(F, t) {
  const pull = smooth(11.85, 12.35, t), d = twos(t, 24), x = mix(620, 380, pull);
  G.treasury(F, t, { open: 1, dusk: 0.75 });
  G.gate(F, t, 950 - 40 * pull, 330, 360, outBack(ramp(11.6, 11.8, t)), 1.3);
  F.cels((P) => P.with((u, v) => [x + (u * 0.985 - v * 0.17) * 0.82, 392 + (u * -0.17 + v * 0.985) * 0.82], () => lastSword(P, { turns: 0.2 * pull + 0.9 * Math.max(0, t - 12.1), glow: 0.7 + pull })), { x: 640, y: 360, zoom: 1.02 });
  // the hand on its grip, seen from the wrist's side
  F.cels((P) => P.with((u, v) => [x + 28 - (u - 440) * 0.62, 400 + (v - 350) * 0.62], () => gauntlet(P, { from: "fist", rim: [1.7, 0.4, 0.2] })), { x: 640, y: 360, zoom: 1.02 });
  if (t > 12.1) F.cels((P) => { for (let i = 0; i < 18; i++) { const a = hash(i + nth(d, 11.6) * 3) * 6.283, r = 160 + 240 * hash(i + 9); P.line([[800 + r * Math.cos(a), 320 + r * 0.6 * Math.sin(a)], [800 + (r + 120) * Math.cos(a + 0.25), 320 + (r + 120) * 0.6 * Math.sin(a + 0.25)]], [0, 8, 0], i % 2 ? [1.9, 0.2, 0.12] : "#1a0610", { wob: 0 }); } });
  G.motes(F, t, 1.6);
  return { ...LOOK, bloom: 0.65 };
}
// ---- 12.35 it turns, and the sky turns with it --------------------------------------------------------------------------------------------------------
export function raised(F, t) {
  const u = ramp(12.35, 12.75, t), d = twos(t);
  G.treasury(F, t, { open: 1, dusk: 0.9 });
  G.drill(F, t, 860, 60, 40, 500 + 1300 * smooth(0, 0.8, u), t * 1.4, 0.25);
  F.cels((P) => { const D = lowkey(P, [0.62, 0.36, 0.36], [1, 0.6, 0.56]); K.body(D); K.head(D, { t: d * 1.6, yaw: 0.16, pitch: 0.1, dy: 8, open: 0.95, glow: 2.2, rim: [1.9, 0.3, 0.2], wind: 3.5 }); }, { x: 760, y: 330, zoom: 1.02 + 0.12 * u, roll: -0.05 });
  F.cels((P) => P.with((a, b) => [900 + (a * 0.18 + b * 0.98) * 0.72, 640 + (-a * 0.98 + b * 0.18) * 0.72], () => lastSword(P, { turns: t * 1.8, glow: 1.6 })), { x: 640, y: 360, zoom: 1.02 + 0.1 * u });
  return { ...LOOK, bloom: 0.8, flash: 0.5 * inCubic(ramp(0.8, 1, u)), flashC: [1, 0.6, 0.5] };
}
// ---- 12.75 the world is cut ----------------------------------------------------------------------------------------------------------------------------
export function cut(F, t) {
  const n = nth(t, 12.75);
  if (n < 2) {
    // two flat drawings: white and black, then their negative
    const [bg, fg] = n ? ["#0a0206", "#ffe9d8"] : ["#ffe9d8", "#0a0206"];
    F.cels((P) => { full(P, bg); rays(P, 640, 430, 60, 1500, 90, fg, n * 31, 34); for (let i = 0; i < 22; i++) N.penguin(P, { x: 640 + (hash(i) - 0.5) * 1500, y: 560 + 200 * hash(i + 4), h: 150 + 150 * hash(i + 8), lean: (hash(i + 2) - 0.5) * 2, arms: 1, beak: 1, seed: i, detail: 0.2, spear: false }); P.fill([[628, -60, 1], [652, -60, 1], [642, 430, 1], [760, 800, 1], [520, 800, 1], [638, 430, 1]], { col: n ? [2.6, 0.3, 0.2] : "#c0101a", wob: 0 }); });
    return { bloom: n ? 0.8 : 0, vig: 0, grain: 0.05, bars: 0 };
  }
  const u = ramp(12.92, 13.6, t), open = outCubic(u);
  G.rift(F, t, { x: 640, horizon: 420, open: 0.15 + 1.15 * open });
  if (u < 0.75) G.drill(F, t, 640, 420, 26 * (1 - u), 700 * (1 - u) ** 0.6 + 60, -t * 2.2, 0.5);
  N.host(F, t, { horizon: 420, near: 110, deep: 420, surge: 1.6, dust: 1.4 });
  const d = twos(t, 24);
  F.cels((P) => { for (let i = 0; i < 70; i++) { const k = hash(i + 7) < 0.5 ? -1 : 1, z = 0.35 + hash(i + 3), v = Math.max(0, d - 12.92 - 0.25 * hash(i + 12)), a = 0.2 + 1.1 * hash(i + 5); if (!v) continue; const r = 1050 * v * z; N.penguin(P, { x: 640 + k * (40 + 110 * z + r * Math.cos(a)), y: 470 + 190 * z - r * Math.sin(a) + 620 * v * v * z, h: 150 * z, lean: k * v * (5 + 9 * hash(i + 6)), arms: 1, beak: 1, seed: i, spear: i % 4 === 0, detail: 0.4, ink: 1.3 }); } });
  G.motes(F, t, 1.8);
  return { ...LOOK, bloom: 0.75, bars: 0.07, flash: 0.7 * (1 - ramp(12.92, 13.1, t)), flashC: [1, 0.85, 0.75] };
}
// ---- 13.60 it is quiet; a helmet rolls to a stop beside the edge -------------------------------------------------------------------------------------------
export function quiet(F, t) {
  const u = ramp(13.6, 14.2, t), r = 1 - outCubic(u), x = 420 - 260 * r, a = -4 * r;
  G.rift(F, t, { x: 760, horizon: 330, open: 1.1, dawn: 0.4 * u, cam: { x: 640, y: 380, zoom: 1.1 } });
  F.cels((P) => {
    for (let i = 0; i < 60; i++) { const y = 360 + 340 * hash(i + 2) ** 1.4, k = (y - 330) / 300, q = 1280 * hash(i + 9); if (Math.abs(q - 760) < 60 + 200 * k) continue; P.line([[q, y], [q + 14 * k * (hash(i) - 0.5), y - 130 * k]], [9 * k, 5 * k], "#160811"); K.weapon(P, q, y - 20 * k, 150 * k, i, { ang: 1.45 + 0.3 * (hash(i + 4) - 0.5) }); }
    P.with((p, q) => { const c = Math.cos(a), s = Math.sin(a), X = p * 1.15, Y = (q + 930) * 1.15; return [x + X * c - Y * s, 560 + X * s + Y * c]; }, () => {
      P.fill([[-158, -856, 1], [-150, -950], [-80, -1016], [0, -1034], [80, -1016], [150, -950], [158, -856, 1], [60, -890], [16, -790, 1], [-16, -790, 1], [-60, -890]], { col: "#8d93ac", col2: "#262840", grad: [-80, -1000, 90, -880], hard: 0.92, ink: N.INK, inkW: 7, rim: K.RIM, rimW: 9 });
      P.fill([[-20, -1010], [-70, -1130], [40, -1170], [120, -1100, 1], [50, -1070], [30, -1010]], { col: "#c8242e", shade: "#4c0a14", shadeW: 14, ink: N.INK, inkW: 6 });
    });
  });
  G.motes(F, t, 1);
  return { ...LOOK, bloom: 0.6 };
}
// ---- 14.20 he has already forgotten them ----------------------------------------------------------------------------------------------------------------------
export function after(F, t) {
  const u = ramp(14.2, 14.9, t), d = twos(t);
  G.rift(F, t, { x: 250, horizon: 520, open: 1, dawn: 0.5 + 0.3 * u, cam: { x: 640, y: 330, zoom: 1.15 } });
  F.cels((P) => { K.body(P); K.head(P, { t: d, yaw: 0.26, pitch: 0.04, roll: 0.03, dx: 6, dy: 5, rim: K.RIM, open: 0.6, look: [5, 1], wind: 1.6 }); }, { x: 560 + 40 * u, y: mix(292, 240, u), zoom: 1.05 + 0.5 * u });
  G.motes(F, t, 1);
  return LOOK;
}
// ---- 14.90 sixteen gates shut one after another over the penguins on their knees ---------------------------------------------------------------------------------
const SHUT = Array.from({ length: 16 }, (_, i) => { const a = 3.1416 * (0.06 + 0.88 * (i / 15)); return [640 - 560 * Math.cos(a), 430 - 330 * Math.sin(a), 62, 15.2 + i * 0.075]; });
export function knees(F, t) {
  const dawn = smooth(14.9, 16.4, t), d = twos(t);
  G.rift(F, t, { x: 640, horizon: 452, open: 0.8 * (1 - 0.75 * smooth(15.2, 16.4, t)), dawn: 0.7 + 0.3 * dawn });
  SHUT.forEach(([x, y, r, s], i) => { const o = 1 - inCubic(ramp(s, s + 0.16, t)); if (o > 0.01) G.gate(F, t + i, x, y, r, o, 0.7); });
  N.host(F, 3.2, { horizon: 452, near: 88, deep: 170, surge: 0.05, dust: 0.3 });
  F.cels((P) => {
    SHUT.forEach(([x, y, , s], i) => { const v = t - s - 0.12; if (v > 0 && v < 0.25) rays(P, x, y, 6 + 120 * v, 26 + 260 * v, 10, [2, 1.4, 0.6], i, 5); });
    // nearest us they bow, row by row, their spears on the ground
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - row; i++) { const h = 150 + 62 * row, x = 640 + (i - (8 - row) / 2) * (150 + 34 * row) + 20 * (hash(i + row * 9) - 0.5), b = outCubic(ramp(14.95 + 0.1 * row + 0.12 * hash(i), 15.25 + 0.1 * row + 0.12 * hash(i), d)), k = x < 640 ? 1 : -1; N.penguin(P, { x, y: 610 + 66 * row + 30 * b, h: h * (1 - 0.16 * b), lean: k * 0.62 * b, seed: i + row * 11, spear: b < 0.2, arms: 0, step: 0, detail: 0.7, ink: 1.2 }); }
    // he goes, small and black, along the light
    const [X, Y, k] = [640, 466, 0.5 - 0.06 * ramp(14.9, 16.6, t)], w = 10 * Math.sin(d * 3), b = (q) => q.map(([u, v, c]) => [X + u * k, Y + v * k, c]), ink = { col: "#0a0308", rim: K.RIM, rimW: 4, rimDir: [0, -1], wob: 0.4 };
    P.fill(b([[-40, -210], [40, -210], [70, -120], [150 + w, -20, 1], [100, -34], [90 + w, 26, 1], [40, -6], [20, 34, 1], [-10, -8], [-60 - w, 30, 1], [-70, -30], [-120 + w, -10, 1], [-66, -120]]), { ...ink, col: "#4a0812" });
    P.fill(b([[-30, -130], [30, -130], [44, 0, 1], [8, 0, 1], [2, -90, 1], [-8, 0, 1], [-44, 0, 1]]), ink);
    P.fill(b([[-26, -236], [26, -236], [84, -252], [112, -214], [98, -168], [104, -112], [84, -108], [66, -164], [40, -120], [-40, -120], [-66, -164], [-84, -108], [-104, -112], [-98, -168], [-112, -214], [-84, -252]]), ink);
    P.fill(b([[-24, -240], [-34, -280], [-58, -300, 1], [-36, -304], [-42, -336, 1], [-18, -318], [-10, -352, 1], [6, -322], [26, -346, 1], [26, -312], [54, -322, 1], [36, -290], [30, -240]]), ink);
  });
  G.motes(F, t, 0.8);
  return { ...LOOK, bloom: 0.55, bars: 0.07 };
}
// ---- 16.60 his eyes shut; a gate closes round the pup --------------------------------------------------------------------------------------------------------------
export function rest(F, t) {
  const n = nth(t, 16.6), flood = inCubic(ramp(16.75, 17, t));
  G.rift(F, t, { x: 200, horizon: 520, open: 0.1, dawn: 1, cam: { x: 640, y: 300, zoom: 1.4 } });
  F.cels((P) => { K.body(P); K.head(P, { t: twos(t), open: [0.6, 0.4, 0.2, 0.06][Math.min(3, n)], glow: 0.8, rim: K.RIM, wind: 0.8 }); }, { x: 640, y: 226, zoom: 2.1 });
  if (flood > 0) G.gate(F, t, 640, 370, 90 + 1500 * flood, Math.min(1, flood * 8), 1.2);
  return { ...LOOK, bars: 0.1, flash: 0.5 * flood, flashC: [1, 0.8, 0.4] };
}
export function pup(F, t) {
  const m = 1 - smooth(17.15, 17.7, t), r = 1 - outCubic(ramp(17, 17.4, t)), cam = { x: mix(640, PUP[0], m), y: mix(360, PUP[1] - 4, m), zoom: mix(1, CLOSE, m * m) };
  F.sky("PLATE", { t, tex: F.plate(t), a: "#7a120c", aa: 0.3 * r, b: [PUP[0], PUP[1], 0, 0], ...cam });
  if (r > 0.02) G.gate(F, t, 640, 370, 90 + 1500 * r * r, 1, r);
  if (t < 17.6) G.motes(F, t, 1 - ramp(17.2, 17.6, t));
  return { bloom: 0.5 * m, vig: 0.4 * m, grain: 0.03 * m, fringe: 0, sat: 1, knee: mix(1.05, 0.95, m), flash: 0.5 * r * r, flashC: [1, 0.8, 0.4] };
}
export function home(F, t) {
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
  return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
}

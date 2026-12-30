// asmodeus: the demon lord who works a burger counter, worn by the seal. An old enemy comes back; the city's fear puts out his horns; he does not
// relearn him, he goes back to the shape that already knows him; one blow; and he mends what was broken and goes back to work.
import * as D from "../cast/crew-devil.js";
import * as A from "../cast/crew-devil-foe.js";
import * as S from "../cast/crew-devil-set.js";
import { CLEAN, flat, homeward, hush, loadKit, motes, nth, oval, rays, SHEET } from "../cast/hero-kit.js";
import { camera } from "../film.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { at, march, stand } from "../space.js";
import { strike } from "../strike.js";

export const dur = 18.75;
export const fps = 24;
const HOME = 17.95, PUP = [653, 548];
const LOOK = { bloom: 0.45, knee: 0.95, vig: 0.3, grain: 0.022, fringe: 0.002, bars: 0.085, sat: 1.06 };
// every colour laid over the dock's own plate, for the day the ground under the pup changes: its shadow, the dark round it on the way in
// and on the way out, the light he turns into, its glow and its sparks
const SHADOW = "#3a2a7a", HUSH_IN = [0.34, 0.1, 0.26], HUSH_OUT = [0.3, 0.12, 0.3], LIGHT = [1.25, 1.08, 0.94], GLOW = [0.9, 0.3, 0.14], SPARK = "#ffc27a";
const PAPER = "#fff1ea", NIGHT = "#12091c", BLOOD = "#e0182c";
const HITS = [[2.72, 7, 0.9], [3.78, 16, 0.2], [6.62, 18, 0.2], [7.3, 26, 0.16], [7.66, 26, 0.16], [8.02, 34, 0.24], [11.5, 26, 0.2], [13.3, 70, 0.34], [14.05, 16, 0.3], [16.12, 10, 0.14]];
const STRIKES = [
  { t: 13.47, x: 700, y: 250, k: 1.8, col: "#ffd0c4", ink: "#16040f", flat: 0, chips: 30 },
];
export async function load(F) { loadKit(F); S.load(F); await F.loadPlates("p-asmodeus"); }

const MOON = [-0.2, 0.42, 0.9, 0.1];
const city = (F, t, view, { red = 0, drain = 0, lamps = 1, broken = 1, blast = [0, 0, 0, 0], moon = MOON } = {}) => march(F, "CD_CITY", { fov: 50, ...view }, { t, step: 0.8, a: [red, drain, lamps, 0], b: [broken, 0, 0, 0], c: blast, d: moon });
const over = (F, t, o) => F.sky("CD_OVER", { t, tex: F.apart, blend: "over", ...o });
const cam3 = (F, c = {}) => camera({ sx: F.jolt[0], sy: F.jolt[1], ...c });
// a drawing painted on its own sheet of glass, for an outline or a burning edge
const apart = (F, draw, cam) => { F.g.clear(F.apart, [0, 0, 0, 0]); draw(F.P); F.P.flush(F.apart, cam3(F, cam)); };
const placed = (x, y, s, ang = 0, px = 640, py = 360) => { const c = Math.cos(ang) * s, n = Math.sin(ang) * s; return (a, b) => [x + (a - px) * c - (b - py) * n, y + (a - px) * n + (b - py) * c, s]; };
const feathers = (P, t, n, { stop = 0, seed = 0, k = 1 } = {}) => { for (let i = 0; i < n; i++) { const v = 0.35 + 0.6 * hash(i + seed + 2), u = (hash(i + seed) + (t - stop) * v) % 1, a = 6.2832 * hash(i + seed + 5), r = 90 + 900 * u * u, s = (0.25 + 1.1 * u) * k; A.feather(P, 660 + r * Math.cos(a), 250 + 0.72 * r * Math.sin(a), a + 0.7 * Math.sin((t - stop) * 5 + i) + 0.6, 150 * s, 36 * s, { inkW: 3 * s + 0.6 }); } };

// the shape it throws: a neck and a round head
const FORM = [[560, 640], [540, 470], [486, 400], [456, 290], [478, 180], [550, 108], [640, 90], [730, 108], [802, 180], [824, 290], [794, 400], [740, 470], [720, 640]];
// ---- 0.00 the pup, and what stands in its shadow ------------------------------------------------------------------------------------------------------
function dock(F, t) {
  const k = smooth(0.2, 1.25, t), cam = { x: mix(640, 720, k), y: mix(360, 556, k), zoom: mix(1, 1.9, k) }, grow = outBack(ramp(0.45, 0.85, t)), rise = smooth(0.9, 1.5, t), d = twos(t);
  hush(F, t, [PUP[0] + 30, PUP[1] + 30], HUSH_IN, 0.85 * smooth(0.7, 1.4, t), cam);
  if (t > 0.25) F.cels((P) => {
    const len = mix(0.22, 0.42, rise) * smooth(0.25, 0.6, t), a1 = 0.7 * smooth(0.25, 0.5, t);
    P.with((x, y) => { const h = (660 - y) * len, w = (x - 640) * len; return [PUP[0] + 6 + 0.9 * h - 0.2 * w, PUP[1] + 34 + 0.34 * h + 0.56 * w, len]; }, () => {
      const B = flat(P, SHADOW, { a1 });
      P.fill(FORM, { col: SHADOW, a1 });
      if (grow > 0) for (const [n, m] of D.sides.entries()) { const h = [[530, 170, 56], [450, 104, 50], [416, 20, 42], [430, -70, 30], [486, -134, 16], [546, -160, 0]].slice(0, n ? 4 : 6), c = h.map(([x, y, w]) => [520 + (x - 520) * grow, 170 + (y - 170) * grow, w]); B.fill(m(D.tube(c)), { cut: FORM, wob: 1.5 + Math.sin(d * 9) }); }
    });
  }, cam);
  if (t > 0.95) motes(F, t, [2.2, 0.3, 0.25], 26, cam);
  return t < 0.2 ? CLEAN : { bloom: 0.4 * k, knee: 0.95, vig: 0.35 * k, grain: 0.02 * k, fringe: 0.002 * k, sat: 1 + 0.04 * k, bars: 0.085 * smooth(0.7, 1.2, t), fade: smooth(1.42, 1.5, t) };
}
// ---- 1.50 the counter ------------------------------------------------------------------------------------------------------------------------------------
function counter(F, t) {
  const d = twos(t), a = t - 1.5, red = smooth(2.72, 2.95, t), sq = Math.sin(Math.PI * ramp(1.85, 2.1, t)) - 0.5 * Math.sin(Math.PI * ramp(2.12, 2.3, t)), glance = smooth(2.86, 2.98, t);
  F.sky("CD_SHOP", { t, k: red, zoom: 1.06 + 0.015 * a, x: 640 + 8 * a });
  F.cels((P) => { // wrapped burgers under the heat lamp
    P.fill([[-60, 470, 1], [660, 470, 1], [660, 500, 1], [-60, 500, 1]], { col: "#9c3a26", col2: "#5a1a1c", grad: [0, 470, 0, 500], hard: 0.9, ink: D.INK, inkW: 4 });
    for (let i = 0; i < 5; i++) { const x = 40 + 118 * i; P.fill([[x - 44, 470, 1], [x - 40, 420], [x, 400], [x + 40, 420], [x + 44, 470, 1]], { col: i % 2 ? "#ffe9c0" : "#ff6a4a", col2: i % 2 ? "#d9a468" : "#a42a24", grad: [x - 20, 410, x + 36, 460], hard: 0.93, ink: D.INK, inkW: 3.6 }); P.line([[x - 30, 432], [x, 446], [x + 26, 426]], [0, 3, 0], D.INK, { a1: 0.6 }); }
    if (red) P.fill([[-80, 380], [690, 380], [690, 520], [-80, 520]], { col: "#5a0418", a1: 0.4 * red, wob: 0 });
  });
  const cam = { x: 640, y: 372, zoom: 1.0 + 0.05 * a };
  F.cels((P) => P.with((x, y) => [x - 130, y + 10 - 3 * sq], () => {
    D.crew(P, { t: d, lid: mix(0.52, 0.4, glance), smile: mix(1, 0.1, glance), shade: 0.24 + 0.1 * red, look: [13 * glance, -1], yaw: mix(-0.04, 0.34, glance), roll: 0.03 * Math.sin(d * 2), pitch: 0.03, light: "shop" });
  }), cam);
  const j = t > 2.72 ? 3.5 * Math.exp(-(t - 2.72) * 1.2) : 0;
  F.cels((P) => P.with((x, y) => [x - 130 + 9 * sq + j * Math.sin(t * 95), y + 30 + j * Math.cos(t * 83) + 5 * Math.abs(sq)], () => { A.tray(P, { t: j ? t : 0 }); for (const m of D.sides) A.hand(P, m, -128, 72); }), cam);
  if (red) F.cels((P) => P.fill([[1400, -40], [820, 100], [700, 380], [820, 700], [1400, 800]], { col: [0.75, 0.05, 0.05], add: 1, soft: 170, a1: 0.5 * red, wob: 0 }));
  return { ...LOOK, fade: 1 - smooth(1.5, 1.6, t), tint: [1, mix(1, 0.86, red), mix(1, 0.9, red)] };
}
// ---- 3.50 the one who has come before ------------------------------------------------------------------------------------------------------------------------
function enemy(F, t) {
  const d = twos(t), a = t - 3.5, open = 0.05 + 0.95 * outBack(ramp(3.6, 3.86, d)), k = outCubic(ramp(4.12, 4.36, t));
  city(F, t, { eye: [3.4 - 0.7 * a, 2.0, 15], to: [-0.6, 13.5, 44], fov: 56, roll: -0.07 }, { red: 0.4, drain: 0.25 });
  const cam = { x: mix(640, 610, k), y: mix(262, 236, k) + 6 * Math.sin(d * 3), zoom: mix(0.74, 1.42, k) + 0.02 * a, roll: 0.05 };
  F.cels((P) => { feathers(P, t, 16, { k: 0.8 }); }, { zoom: 0.9 });
  F.cels((P) => A.foe(P, { t: d, open, yaw: -0.16, pitch: -0.08, roll: 0.06, flap: 0.12 * (1 - ramp(3.6, 3.9, t)) }), cam);
  F.cels((P) => { for (let i = 0; i < 5; i++) { const u = (hash(i + 3) + a * (0.7 + 0.4 * hash(i))) % 1; if (Math.abs(1400 - 1700 * u - 620) > 290) A.feather(P, 1400 - 1700 * u, (i % 2 ? 560 : 40) + 90 * hash(i + 8) + 40 * Math.sin(u * 7), 2.6 + 2 * u + i, 260 + 160 * hash(i), 74, { a1: 0.96, inkW: 4 }); } });
  return { ...LOOK, flash: 0.5 * (1 - smooth(3.5, 3.58, t)), flashC: [1, 0.2, 0.2], zoomBlur: 0.06 * Math.sin(Math.PI * ramp(4.12, 4.34, t)) + 0.08 * Math.exp(-Math.max(0, t - 3.78) * 10) * (t > 3.78 ? 1 : 0) };
}
// ---- 4.80 fear leaves the windows ------------------------------------------------------------------------------------------------------------------------------
function fear(F, t) {
  const u = ramp(4.8, 5.7, t), d = twos(t), view = { eye: [0, 15 - 1.5 * u, -9 + 2.4 * u], to: [0, 11, 44], fov: 58, roll: 0.03 - 0.05 * u };
  city(F, t, view, { red: 0.45 + 0.2 * u, drain: 0.1 + 0.95 * u, lamps: 1 - 0.8 * u });
  F.cels((P) => {
    for (let i = 0; i < 190; i++) {
      const s = i % 2 ? 1 : -1, born = 4.72 + 0.62 * hash(i + 60), v = ramp(born, born + 0.5 + 0.2 * hash(i + 7), t); if (v <= 0 || v >= 1) continue;
      const p = at(view, [s * 14.4, 3 + 26 * hash(i + 9), 4 + 60 * hash(i + 3)]); if (p.z < 1) continue;
      const pos = (w) => { const e = w * w, x = mix(p.x, 640, e), y = mix(p.y, 470, e) - 150 * Math.sin(Math.PI * e) * hash(i + 1); return [x, y]; }, r = mix(4, 9, v), A0 = pos(Math.max(0, v - 0.2)), A1 = pos(v);
      P.line([A0, pos(v - 0.08 > 0 ? v - 0.08 : 0), A1], [0, r * 0.8, r * 1.5], [2.0, 0.16, 0.14], { wob: 0 }); P.fill(oval(...A1, r, r, 9), { col: [2.8, 1.1, 0.8], wob: 0 });
    }
    P.fill(oval(640, 520, 300, 230), { col: [0.9, 0.05, 0.05], add: 1, soft: 200, a1: 0.5 * u, wob: 0 });
  });
  F.cels((P) => D.crewBack(P, { t: d }), { x: 640, y: mix(150, 176, u), zoom: 0.78 + 0.06 * u });
  return { ...LOOK, bloom: 0.6, zoomBlur: 0.05 * smooth(5.4, 5.7, t), flash: 0.8 * smooth(5.62, 5.7, t), flashC: [0.9, 0.06, 0.08] };
}
// ---- 5.70 the visor's shadow ---------------------------------------------------------------------------------------------------------------------------------------
function eyes(F, t) {
  const d = twos(t), fall = smooth(6.02, 6.2, t), up = t >= 6.62, o = up ? outBack(ramp(6.62, 6.78, t)) : 0, u = ramp(5.7, 7.3, t);
  city(F, t, { eye: [2, 1.6, 22], to: [-3, 9, 44], fov: 34 }, { red: 0.55 + 0.35 * fall, drain: 0.8, lamps: 0.5 * (1 - fall) });
  const cam = { x: 640, y: mix(262, 214, outCubic(u)), zoom: mix(1.3, 2.05, outCubic(u)) };
  F.cels((P) => { P.fill(SHEET, { col: "#1c0418", a1: 0.35 + 0.3 * fall, wob: 0 }); P.fill(oval(640, 760, 700, 380), { col: [0.8, 0.04, 0.05], add: 1, soft: 260, a1: 0.6, wob: 0 }); });
  if (up) F.sky("CD_AURA", { t, a: [1.5, 0.16, 0.14], k: smooth(6.62, 6.9, t), b: [640, 800, 620, 760], blend: "over" });
  F.cels((P) => {
    const run = (n, a0) => { for (let i = 0; i < n; i++) { const v = (hash(i + a0) + (t - 5.7) * 1.9) % 1, a = 6.2832 * hash(i + a0 + 4), r = 760 * (1 - v) ** 1.4 + 150, w = r + 70 * (1 - v) + 14; if (up && t > 6.9) continue; P.line([[640 + w * Math.cos(a), 330 + w * 0.7 * Math.sin(a)], [640 + r * Math.cos(a), 330 + r * 0.7 * Math.sin(a)]], [0, 10 * (1 - v) + 3], [2.2, 0.2, 0.16], { wob: 0 }); } };
    run(34, 0);
  });
  F.cels((P) => { D.crewBody(P, { light: "demon" }); D.crewHead(P, { t: d, light: fall > 0.5 ? "demon" : "night", devil: up ? 1 : 0, lid: up ? 0.62 * o : 0.5 * (1 - 0.4 * fall), smile: 0.2 * (1 - fall), shade: mix(0.3, 0.86, fall), dim: up ? 0 : 0.96 * fall, glow: up ? 0.9 * o : 0, pitch: 0.1 * fall, wind: 1 + 2 * fall }); }, cam);
  return { ...LOOK, vig: 0.4 + 0.2 * fall, bars: mix(0.085, 0.14, fall), bloom: 0.6, flash: Math.max(0.8 * (1 - smooth(5.7, 5.78, t)), up ? 0.55 * Math.exp(-(t - 6.62) * 14) : 0), flashC: [0.95, 0.08, 0.1], zoomBlur: up ? 0.09 * Math.exp(-(t - 6.62) * 12) : 0 };
}
// ---- 7.30 three drawn steps: horns, hair, cloak ------------------------------------------------------------------------------------------------------------------------
const RISEN = { to: [0, 44, 100], fov: 52 }, BIG = [0, 0.45, 0.95, 0.29];
function risen(F, t, { red = 1, x = 0, push = 0 } = {}) { city(F, t, { ...RISEN, eye: [x, 32, 57 + push] }, { red, drain: 0.97, lamps: 0, moon: BIG }); F.sky("CD_AURA", { t, a: [1.5, 0.14, 0.13], k: 1, b: [640, 780, 1500, 330], blend: "over" }); }
function returning(F, t) {
  const n = t < 7.66 ? 0 : t < 8.02 ? 1 : 2, t0 = [7.3, 7.66, 8.02][n], f = Math.floor((t - t0) * 24 + 1e-3), g = outBack(ramp(t0, t0 + 0.17, t)), d = twos(t);
  const cam = [{ y: 172, zoom: 1.34 }, { y: 236, zoom: 1.02 }, { y: 236, zoom: 0.8 }][n];
  const figure = (P) => {
    if (n < 2) D.crewBody(P, { light: "demon" }); else { D.cloakBack(P, { t: d, open: g }); P.with((x, y) => [x, y + 220 * (1 - outCubic(ramp(t0, t0 + 0.2, t)))], () => D.cloak(P, { t: d })); }
    if (n === 0) D.crewHead(P, { t: d, light: "demon", devil: 1, lid: 0.6, shade: 0.7, glow: 0.7, horn: Math.max(0.12, Math.min(1, g)), wind: 2.4 });
    else D.lordHead(P, { t: d, grow: n === 1 ? Math.max(0.2, g) : 1, wind: 3, blow: n === 1 ? [0, -120 * (1 - g)] : [0, 0], over: n === 1 || f < 2 ? (Q) => D.visor(Q, { light: "demon" }) : undefined });
  };
  if (f < 2) {
    const inv = f === 0;
    F.cels((P) => { P.fill(SHEET, { col: inv ? PAPER : BLOOD, wob: 0 }); rays(P, 640, 330, 46, 300, inv ? BLOOD : NIGHT, n * 17 + f, 0.022); });
    F.cels((P) => { figure(flat(P, NIGHT)); for (const m of D.sides) P.fill(m([[526, 230, 1], [570, 224], [606, 250, 1], [564, 252]]), { z: 60, col: inv ? BLOOD : PAPER, wob: 0 }); }, { ...cam, zoom: cam.zoom * 1.06 });
    return { bloom: 0.15, vig: 0, grain: 0.03, fringe: 0.006, bars: 0.085 };
  }
  risen(F, t);
  F.cels(figure, { ...cam, zoom: cam.zoom * (1 + 0.05 * Math.exp(-(t - t0) * 9)) });
  if (n === 2) { apart(F, (P) => D.visor(P, { light: "demon" }), { ...cam, zoom: cam.zoom * (1 + 0.05 * Math.exp(-(t - t0) * 9)), y: cam.y + 60 * ramp(8.1, 8.38, t) ** 2 }); over(F, t, { k: 2, b: [mix(0.36, 0.72, ramp(8.1, 8.36, t)), 0, 0, 0] }); }
  F.cels((P) => { burst(P, t - t0, 640, [90, 260, 170][n], 18, 760, n === 2 ? "#ffb04a" : "#1a0a22", n * 9); });
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.07 * Math.exp(-(t - t0 - 0.08) * 12) };
}
// ---- 8.38 the portrait, held -------------------------------------------------------------------------------------------------------------------------------------------
function portrait(F, t) {
  const u = ramp(8.38, 9.9, t), d = twos(t), e = outCubic(u);
  risen(F, t, { x: 0.9 - 1.8 * u, push: 1.6 * u });
  motes(F, t, [2.6, 0.7, 0.3], 80);
  F.cels((P) => D.lord(P, { t: d, wind: 2, lid: mix(0.42, 0.62, smooth(8.75, 8.95, d)), pitch: mix(0.08, 0.0, smooth(8.7, 9.0, d)) }), { x: 640, y: mix(254, 222, e), zoom: mix(0.73, 0.9, e) });
  return { ...LOOK, bloom: 0.55, flash: 0.35 * (1 - smooth(8.38, 8.48, t)), flashC: [1, 0.3, 0.2] };
}
// ---- 9.90 the row of thrones behind him -------------------------------------------------------------------------------------------------------------------------------------
const PACE = 7.4, hall = (F, t, view, i, on, o) => march(F, "CD_HALL", view, { t, a: [i, on, 0, 0], b: [PACE, 0, 0, 0], ...o });
const seated = (F, view, i) => stand(F, view, [PACE * i, 2.0, 0.5], { ax: 640, foot: 800, px: 920, m: 4.7 });
const glare = (P, k = 1) => { for (const m of D.sides) P.fill(m([[522, 234, 1], [566, 226], [606, 252, 1], [564, 256]]), { z: 60, col: [2.2 * k, 0.2 * k, 0.18 * k], wob: 0 }); };
const shape = (P, i) => { if (i === 2) D.lord(flat(P, NIGHT), { t: 0, wind: 0 }); else D.earlier(P, i % 2 ? 1 : 0); };
function row(F, t) {
  const u = ramp(9.9, 10.62, t), d = twos(t), view = { eye: [-7 + 1.2 * u, 4.3, 9.4], to: [3.4, 3.9, -0.4], fov: 48 };
  hall(F, t, view, 0, 0);
  for (const i of [3, 2, 1, 0]) F.cels((P) => { shape(P, i === 3 ? 0 : i); if (t > 10.0 + 0.09 * i) glare(P, 1); }, seated(F, view, i));
  F.cels((P) => D.lord(P, { t: d, wind: 2, lid: 0.56, yaw: 0.2, look: [6 * smooth(10.1, 10.25, d), 0] }), { x: 1010 - 30 * u, y: 250, zoom: 0.96 + 0.03 * u });
  return { ...LOOK, flash: 0.6 * (1 - smooth(9.9, 10.0, t)), flashC: [0.1, 0.02, 0.1] };
}
// 10.62: his outline leaves him and tries them on, one after the other, until one is his
const RELIC = [
  (P) => { P.fill([[250, 860, 1], [226, 560, 1], [248, 520, 1], [272, 556, 1], [292, 860, 1]], { col: "#a9b2d4", col2: "#4a4c78", grad: [240, 600, 280, 610], hard: 0.93, ink: D.INK, inkW: 7 }); P.fill([[166, 640, 1], [340, 622, 1], [344, 652, 1], [170, 672, 1]], { col: "#e0b04a", col2: "#80501c", grad: [180, 640, 330, 660], hard: 0.93, ink: D.INK, inkW: 7 }); },
  (P) => { P.line([[1070, 900], [1010, 380]], [20, 20], D.INK); P.line([[1070, 900], [1010, 380]], [10, 10], "#8a6a4a"); P.fill([[1010, 400, 1], [970, 350], [1000, 250, 1], [1036, 346]], { col: "#a9b2d4", col2: "#4a4c78", grad: [980, 300, 1030, 350], hard: 0.93, ink: D.INK, inkW: 7 }); },
  (P) => { for (const [x, y, a, L] of [[170, 900, -1.8, 330], [250, 930, -1.35, 300], [1120, 910, -1.2, 340], [1040, 940, -1.75, 280], [1190, 920, -1.0, 260]]) A.feather(P, x, y, a, L, 80, { inkW: 5 }); },
];
function snap(F, t) {
  const d = twos(t), go = (a, b) => smooth(a, b, t), pos = go(10.86, 11.02) + go(11.24, 11.48), lit = t >= 11.5, on = lit ? 1 : 0, near = Math.round(pos), off = Math.abs(pos - near) < 0.02 && !lit;
  const view = { eye: [PACE * pos * 0.96 + 0.3, 4.1, 10.2 - 0.9 * smooth(11.24, 11.5, t) - 1.5 * smooth(11.5, 12.1, t)], to: [PACE * pos * 0.98, 4.5, 0], fov: 44 };
  const f = Math.floor((t - 11.5) * 24 + 1e-3);
  if (f === 0 || f === 1) { // it fits
    F.cels((P) => { P.fill(SHEET, { col: f ? NIGHT : BLOOD, wob: 0 }); rays(P, 640, 300, 50, 250, f ? BLOOD : NIGHT, 5 + f * 11, 0.022); });
    F.cels((P) => { D.lord(flat(P, f ? BLOOD : NIGHT), { t: 0, wind: 0 }); glare(P, f ? 0 : 1); for (const m of D.sides) P.fill(m([[522, 234, 1], [566, 226], [606, 252, 1], [564, 256]]), { z: 70, col: f ? NIGHT : PAPER, wob: 0 }); }, { y: 250, zoom: 0.84 + 0.05 * f });
    return { bloom: 0.15, vig: 0, grain: 0.03, fringe: 0.006, bars: 0.085 };
  }
  hall(F, t, view, 2, on);
  for (const i of [0, 1, 2, 3]) {
    const c = seated(F, view, i);
    F.cels((P) => { if (i === 2 && lit) D.lord(P, { t: d, wind: 2.4, lid: 0.7 * outBack(ramp(11.6, 11.76, t)), glow: 0.7 }); else { shape(P, i === 3 ? 0 : i); glare(P, i === 2 ? 0.5 : 0.9); } }, c);
    if (RELIC[i]) F.cels((P) => RELIC[i](P), { ...c, sy: c.sy + 30 });
  }
  const from = 1 - outCubic(ramp(10.62, 10.78, t)), p = seated(F, view, pos), wrong = off && near < 2 ? 1 : 0;
  apart(F, (P) => D.lord(flat(P, "#ffffff"), { t: 0, wind: 0 }), { ...p, sx: p.sx - F.jolt[0] + wrong * 9 * Math.sin(t * 90), sy: p.sy - F.jolt[1] - 30 * Math.sin(Math.PI * (pos % 1)), zoom: p.zoom * (1 + 1.2 * from) });
  const fade = lit ? Math.exp(-(t - 11.5) * 5) : 1;
  over(F, t, { k: 1, a: wrong ? [1.1, 0.85, 1.3] : [2.6, 0.3, 0.24], aa: fade, b: [lit ? 5 + 16 * (1 - fade) : 4.5, 0, 0, 0] });
  if (lit) motes(F, t, [2.6, 0.4, 0.3], 60);
  return { ...LOOK, bloom: 0.6, zoomBlur: lit ? 0.07 * Math.exp(-(t - 11.54) * 9) : 0, zoomAt: [0.5, 0.55] };
}
// ---- 12.10 one flipper -------------------------------------------------------------------------------------------------------------------------------------------------------
function lift(F, t) {
  const d = twos(t), u = ramp(12.1, 12.74, t), up = outBack(ramp(12.3, 12.52, t)), fit = outCubic(ramp(12.1, 12.34, t));
  risen(F, t, { x: -2 + u, push: -1 });
  const cam = { x: 800, y: 262, zoom: 1.16 + 0.08 * u, roll: -0.05 };
  F.cels((P) => feathers(P, t, 24, { seed: 30 }));
  F.cels((P) => D.lord(P, { t: d, wind: 3, lid: 0.55, pitch: -0.06, yaw: 0.12 }), cam);
  if (fit < 1) { apart(F, (P) => D.lord(flat(P, "#ffffff"), { t: d, wind: 3, pitch: -0.06, yaw: 0.12 }), { ...cam, sx: 0, sy: 0, zoom: cam.zoom * mix(1.16, 1, fit) }); over(F, t, { k: 1, a: [2.6, 0.4, 0.3], aa: 1 - ramp(12.24, 12.36, t), b: [6, 0, 0, 0] }); }
  F.cels((P) => P.with(placed(960, mix(1160, 470, up), 1.12, 0.1, 640, 500), () => A.flipper(P, { t: d })));
  return { ...LOOK, bloom: 0.55, flash: 0.3 * (1 - smooth(12.1, 12.18, t)), flashC: [1, 0.3, 0.25] };
}
// 12.74: the air stands still, and he sees whom he has come back to
function hush2(F, t) {
  const u = ramp(12.74, 13.3, t), d = 12.74;
  city(F, 12.74, { eye: [2.2, 2.0, 15.6], to: [-0.6, 13.5, 44], fov: 52, roll: -0.05 + 0.02 * u }, { red: 0.9, drain: 1, lamps: 0 });
  F.cels((P) => { P.fill(SHEET, { col: "#1a0420", a1: 0.38, wob: 0 }); });
  F.cels((P) => A.foe(P, { t: d, open: 1, proud: 0, yaw: 0.06, face: { look: [0, 2], shade: 0.34 } }), { x: 640, y: 252, zoom: 0.98 + 0.12 * inCubic(u) });
  F.cels((P) => { for (let i = 0; i < 11; i++) { const a = 0.4 + i * 0.571, r = 430 + 130 * hash(i + 3), s = 0.9 + 0.9 * hash(i + 5); const x = 640 + r * Math.cos(a), y = 330 + 0.62 * r * Math.sin(a); if (Math.hypot(x - 640, (y - 330) * 1.3) < 270) continue; A.feather(P, x, y, a * 2.3, 170 * s, 44 * s, { rim: "#ff5a5a", rimW: 6, inkW: 3.6 }); P.line(oval(x, y, 60 * s * (0.4 + 0.6 * u), 60 * s * (0.4 + 0.6 * u), 22).concat([[x + 60 * s * (0.4 + 0.6 * u), y]]), [2, 2], [1.7, 0.4, 0.36], { a1: 0.7 * (1 - u), wob: 0 }); } });
  return { ...LOOK, sat: 0.72, bloom: 0.35, vig: 0.5, bars: mix(0.085, 0.13, u) };
}
// ---- 13.30 the blow ----------------------------------------------------------------------------------------------------------------------------------------------------------------
function blast(P, t, k, seed) {
  const n = nth(t, 13.3), shaft = (w0, w1, col, s) => { const L = [], R = []; for (let i = 0; i <= 9; i++) { const v = i / 9, x = mix(520, 760, v), y = mix(760, -120, v), w = mix(w0, w1, v ** 1.3) * k, j = 1 + 0.34 * (hash(i * 3 + n * 11 + s + seed) - 0.5) * (i ? 1 : 0); L.push([x - w * j, y, i % 2]); R.push([x + w * (2 - j), y, (i + 1) % 2]); } P.fill([...L, ...R.reverse()], { col, wob: 0 }); };
  shaft(150, 560, "#1a0412", 1); shaft(110, 430, BLOOD, 2); shaft(80, 300, "#ff7a5a", 3); shaft(52, 190, [2.6, 2.3, 2.1], 4);
}
function blow(F, t) {
  const f = Math.floor((t - 13.3) * 24 + 1e-3), a = t - 13.47, u = ramp(13.47, 14.05, t);
  if (f < 4) {
    const [bg, fg, ink] = [[PAPER, NIGHT, NIGHT], [NIGHT, BLOOD, PAPER], [BLOOD, PAPER, NIGHT], [PAPER, BLOOD, NIGHT]][f];
    F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 700, 280, 70, 110 + 60 * f, fg, f * 13, 0.024); });
    F.cels((P) => {
      if (f < 2) { P.with(placed(480, 420, 0.86 + 0.1 * f, 0, 640, 300), () => { D.lord(flat(P, ink), { t: 0, wind: 6, blow: [-60, 0] }); for (const m of D.sides) P.fill(m([[520, 230, 1], [566, 224], [610, 252, 1], [564, 254]]), { z: 60, col: f ? BLOOD : BLOOD, wob: 0 }); }); P.with(placed(980, 430, 1.05, 0.3, 640, 480), () => A.flipper(flat(P, ink), { curl: 0 })); }
      else P.with(placed(700, 300, 0.42 + 0.1 * (f - 2), 0.35 + 0.3 * (f - 2), 640, 420), () => A.foe(flat(P, ink), { t: 0, open: 1, proud: 0, tail: 1 }));
    });
    return { bloom: 0.1, vig: 0, grain: 0.03, fringe: 0.012, bars: 0.085 };
  }
  city(F, t, { eye: [-3, 2.6, 8 + 3 * u], to: [1.6, 13, 44], fov: 58, roll: 0.05 }, { red: 1, drain: 1, lamps: 0, blast: [2, 9, 34, 3.2 * (1 - 0.6 * u)], broken: 0.97 });
  F.cels((P) => { blast(P, t, 1.1 * (1 - 0.72 * inCubic(u)), 0); for (const s of [1, 0.74]) { const R = (240 + 900 * outCubic(u)) * s; P.line(Array.from({ length: 41 }, (_, i) => [690 + R * Math.cos(i * 0.1571), 250 + R * 0.34 * Math.sin(i * 0.1571)]), [0, 26 * (1 - u), 26 * (1 - u), 8 * (1 - u), 26 * (1 - u), 0], [2.6, 1.9, 1.6], { wob: 0 }); } });
  F.cels((P) => {
    for (let i = 0; i < 26; i++) { const an = -3.0 + 2.9 * hash(i + 4), dd = (120 + 760 * outCubic(u)) * (0.4 + 0.8 * hash(i + 17)), x = 680 + dd * Math.cos(an), y = 470 + dd * 0.9 * Math.sin(an) + 200 * u * u, k = 18 + 46 * hash(i + 29), r = t * 5 + i * 2; P.fill([0, 1.4, 2.7, 4.4].map((b, j) => [x + k * (0.7 + 0.5 * hash(i + j)) * Math.cos(b + r), y + k * (0.7 + 0.5 * hash(i + j)) * Math.sin(b + r), 1]), { col: "#8a4a68", col2: "#1c0a1c", grad: [x + 14, y - 16, x - 14, y + 16], hard: 0.93, ink: D.INK, inkW: 4, rim: [2, 0.5, 0.4], rimW: 6, rimDir: [0.3, -0.9] }); }
    const y0 = mix(230, -200, inCubic(ramp(13.54, 13.9, t))); P.with(placed(720 + 30 * u, y0, 0.24, 0.6 + 7 * u, 640, 300), () => A.foe(flat(P, NIGHT), { t: 0, open: 0.9, proud: 0, tail: 1 }));
  });
  F.cels((P) => { P.with(placed(330, 560, 0.8, 0, 640, 300), () => { D.lord(P, { t: twos(t), wind: 5, blow: [-90, -30], light: "demon", lid: 0.5, yaw: 0.34, glow: 0.5 }); }); P.with(placed(770, 775, 0.9, mix(0.4, 1.08, outCubic(ramp(13.47, 13.6, t))), 640, 760), () => A.flipper(P, { t: 0, curl: 0.3 }));
    P.line(Array.from({ length: 12 }, (_, i) => { const q = -2.2 + 0.13 * i; return [620 + 520 * Math.cos(q), 700 + 520 * Math.sin(q)]; }), [0, 30 * (1 - u), 60 * (1 - u), 20 * (1 - u), 0], [2.4, 0.5, 0.4], { a1: 0.8 * (1 - u), wob: 0 }); });
  return { ...LOOK, bloom: 0.7, flash: 0.9 * Math.exp(-a * 20), flashC: [1, 0.9, 0.86] };
}
// 14.05: past the moon
function moonward(F, t) {
  const u = ramp(14.05, 14.62, t), v = outCubic(u), k = 0.02 + 0.3 * outCubic(ramp(14.05, 14.6, t));
  F.sky("CD_MOON", { t, k, b: [720, 270, 196, 0], x: 640 + 10 * u, zoom: 1.03 });
  F.cels((P) => {
    const x = mix(500, 800, v), y = mix(640, 190, v), s = mix(0.42, 0.05, v);
    if (u < 0.86) { P.line([[330, 900], [mix(330, x, 0.6), mix(900, y, 0.6)], [x, y]], [90 * (1 - u), 40 * (1 - u), 6], [2.3, 0.5, 0.36], { a1: 0.9 * (1 - u), wob: 0 }); P.with(placed(x, y, s, 0.6 + 9 * u, 640, 330), () => A.foe(flat(P, NIGHT), { t: 0, open: 0.8, proud: 0, tail: 1 })); }
    else { const w = 90 * Math.sin(Math.PI * ramp(14.54, 14.66, t)) + 14; P.fill([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const r = i % 2 ? w * 0.12 : w; return [806 + r * Math.cos(i * 0.7854), 186 + r * Math.sin(i * 0.7854), 1]; }), { col: [2.6, 2.5, 2.3], wob: 0 }); }
    for (let i = 0; i < 15; i++) { const y1 = -120 + 700 * ((hash(i + 3) + (t - 14.05) * 0.5) % 1), x1 = 1280 * hash(i + 9) + 40 * Math.sin(t * 3 + i), s1 = 0.3 + 0.8 * hash(i + 14); A.feather(P, x1, y1, 1 + 0.9 * Math.sin(t * 2.4 + i), 140 * s1, 36 * s1, { inkW: 3 * s1 }); }
  });
  return { ...LOOK, flash: 0.6 * (1 - smooth(14.05, 14.12, t)), flashC: [1, 0.85, 0.8] };
}
// ---- 14.62 the city goes back the way it came apart, and so does he ----------------------------------------------------------------------------------------------------------------
function mend(F, t) {
  const d = twos(t), whole = smooth(14.64, 15.25, t), warm = smooth(14.86, 15.3, t), u = ramp(14.62, 15.6, t), away = smooth(14.78, 15.1, t);
  city(F, t, { eye: [-3 - 1.5 * u, 3.2, 13 + 2 * u], to: [4.4, 9.6, 44], fov: 52 }, { red: 0.85 * (1 - warm), drain: 1 - warm, lamps: warm, broken: 1 - whole });
  F.cels((P) => { for (let i = 0; i < 16; i++) { const v = (hash(i + 2) + (t - 14.6) * (0.7 + 0.5 * hash(i))) % 1, x = 560 + 760 * hash(i + 11), y = 640 - 460 * v, k = (8 + 20 * hash(i + 6)) * (1 - warm), r = 4 * v + i; if (k > 1) P.fill([0, 1.5, 2.9, 4.5].map((b, j) => [x + k * (0.7 + 0.5 * hash(i + j)) * Math.cos(b + r), y + k * (0.7 + 0.5 * hash(i + j)) * Math.sin(b + r), 1]), { col: "#b0a0d0", col2: "#3a2850", grad: [x - 8, y - 10, x + 8, y + 10], hard: 0.93, ink: D.INK, inkW: 3 }); } });
  F.cels((P) => D.lord(P, { t: d, wind: 1.6, lid: 0.55 * (1 - 0.75 * away), yaw: mix(0.24, -0.42, away), pitch: 0.06, glow: 0.5 * (1 - away) }), { x: 890, y: mix(246, 236, u), zoom: mix(0.86, 0.94, u) });
  return { ...LOOK, flash: 0.5 * (1 - smooth(14.62, 14.74, t)), flashC: [0.9, 0.85, 1] };
}
// 15.6: on his own ground again. The cloak folds up into the shirt, the cap lands. Framed as homeward() begins, so that the two join
function fold(F, t) {
  const d = twos(t), burn = ramp(15.64, 15.98, t), land = ramp(15.98, 16.12, t), a = t - 16.12, open = smooth(16.22, 16.34, t);
  hush(F, t, PUP, HUSH_OUT, 0.8, { x: PUP[0], y: PUP[1] - 60, zoom: 1.9 });
  F.cels((P) => P.fill(oval(640, 480, 380), { col: GLOW, add: 1, soft: 180, a1: 0.4, wob: 0 }));
  const cam = { x: 640, y: 700 - 178 / 0.46, zoom: 0.874 };
  if (burn < 1) { apart(F, (P) => D.lord(P, { t: d, wind: 1.6, lid: 0.14, pitch: 0.06, glow: 0, horn: 1 - 0.7 * ramp(15.76, 15.94, t) }), cam); over(F, t, { k: burn > 0 ? 2 : 0, b: [burn, 0, 0, 0] }); }
  if (burn > 0) {
    const sq = a > 0 ? Math.exp(-a * 12) * Math.cos(a * 30) : 0;
    apart(F, (P) => P.with((x, y) => [640 + (x - 640) * (1 + 0.05 * sq), 720 + (y - 720) * (1 - 0.05 * sq)], () => { D.crewBody(P); D.crewHead(P, { t: d, lid: mix(0.04, 0.5, open), smile: open, wear: land > 0, lift: (x, y) => [x + 40 * (1 - land), y - 470 * (1 - inCubic(land))], shade: 0.1 + 0.2 * land, pitch: 0.05 * (1 - open) }); }), cam);
    over(F, t, burn < 1 ? { k: 2, b: [1 - burn, 1, 0, 0] } : { k: 0 });
  }
  if (a > 0) F.cels((P) => burst(P, a, 640, 170, 12, 420, SPARK, 5));
  return { ...LOOK, bloom: 0.8, sat: 1, flash: 0.16 * (1 - smooth(15.6, 15.68, t)) };
}
const home = (F, t) => homeward(F, t, {
  t0: 16.75, pup: PUP, draw: (P, { t: d }) => D.crew(P, { t: d, lid: 0.5, light: "shop" }), tint: HUSH_OUT, light: LIGHT, glow: GLOW, spark: SPARK,
});

const SHOTS = [
  [0, dock], [1.5, counter], [3.5, enemy], [4.8, fear], [5.7, eyes], [7.3, returning], [8.38, portrait], [9.9, row], [10.62, snap], [12.1, lift], [12.74, hush2], [13.3, blow],
  [14.05, moonward], [14.62, mend], [15.6, fold], [16.75, home], [HOME, (F, t) => { F.sky("PLATE", { t, tex: F.plate(t), aa: 0 }); return CLEAN; }],
];
export function draw(F, t) {
  const [, shot] = SHOTS.findLast(([s]) => t >= s - 1e-6);
  F.begin();
  F.jolt = t >= 16.75 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...shot(F, t), ...strike(F, t, STRIKES) });
}

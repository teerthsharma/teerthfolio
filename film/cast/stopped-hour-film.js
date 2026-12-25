// The stopped-hour film's shots, in film time: a clock on the snow, the vampire under the moon, the man in the cap, the golden figure, the
// instant everything stops, four knives, the one that was never needed, and the instant it all goes on.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, homeward, hush, keep, knife, lens, LOOK, motes, nth, oval, palm, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./stopped-hour-seal.js";

export const PUP = [646, 560];
export const STOP = 6.42, GO = 13.4;
const GOLD = [2.2, 1.5, 0.4], HOT = "#ffd548", NIGHT = "#12061f";
const cairo = (F, t, o = {}) => F.sky("SH_CAIRO", { t, a: o.a ?? [1, 0.5, 0.2], aa: o.aa ?? 0.2, b: [o.x ?? 820, o.y ?? 230, o.r ?? 190, o.lamps ?? 1], ...o.cam });
const held = (F, k = 1) => F.sky("SH_HELD", { tex: keep(F), k });
const dust = (F, t, n = 60) => motes(F, t, GOLD, n);

// ---- 0.00 the pup's shadow is a clock hand -----------------------------------------------------------------------------------------------------------
export function dock(F, t) {
  const cam = lens(PUP, smooth(0.35, 1.3, t), 2.5), g = smooth(0.4, 1.0, t), u = ramp(1.3, 2.0, t);
  hush(F, t, PUP, [0.2, 0.07, 0.3], 0.94 * smooth(0.5, 1.4, t), cam);
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  F.cels((P) => S.clock(P, PUP[0], PUP[1] + 36, 128 * (0.7 + 0.3 * outBack(ramp(0.4, 0.8, t))), mix(9, 12, smooth(0.5, 1.7, t)), { col: GOLD, flat: 0.42, a1: g }), cam);
  if (u > 0) F.cels((P) => { P.fill([[PUP[0] - 60 - 70 * u, PUP[1] + 40], [PUP[0] - 40, -80], [PUP[0] + 40, -80], [PUP[0] + 60 + 70 * u, PUP[1] + 40]], { col: [1.6, 1, 0.3], add: 1, soft: 40, a1: 0.7 * u, wob: 0 }); for (let i = 0; i < 24; i++) { const v = (hash(i) + t * 1.6) % 1; P.line([[PUP[0] + 170 * (hash(i + 4) - 0.5), PUP[1] + 40 - 240 * v], [PUP[0] + 170 * (hash(i + 4) - 0.5), PUP[1] - 240 * v]], [0, 3 * u, 0], GOLD, { wob: 0 }); } }, cam);
  return { bloom: 0.75 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.0, 1.4, t), zoomBlur: 0.16 * inCubic(ramp(1.65, 1.95, t)), flash: smooth(1.8, 1.95, t), flashC: [1, 0.93, 0.7] };
}
// ---- 1.95 black on the moon -----------------------------------------------------------------------------------------------------------------------------
export function rise(F, t) {
  const u = ramp(1.95, 2.5, t), n = nth(t, 1.95);
  F.cels((P) => { P.fill(SHEET, { col: "#ffcf3d", wob: 0 }); rays(P, 640, 300, 56, 360, "#ff9a1c", n * 9, 0.02); P.fill(oval(640, 290, 330, 330, 40), { col: "#fff3c0", wob: 0 }); });
  F.cels((P) => { const D = flat(P, NIGHT); P.with((x, y) => [x, y + 420 * (1 - outBack(ramp(1.95, 2.25, t)))], () => { S.body(D); S.head(D, { t: twos(t), wind: 3 }); }); if (n >= 3) for (const s of [-1, 1]) P.fill([[640 + s * 32, 214, 1], [640 + s * 64, 192], [640 + s * 104, 188, 1], [640 + s * 80, 210]], { col: "#ff2010", wob: 0 }); }, { x: 640, y: 320, zoom: mix(1.0, 1.1, u) });
  return { bloom: 0.2, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(1.95, 2.08, t), flashC: [1, 0.93, 0.7] };
}
// ---- 2.50 him ------------------------------------------------------------------------------------------------------------------------------------------------
export function reveal(F, t) {
  const u = ramp(2.5, 3.6, t);
  cairo(F, t, { cam: { zoom: 1 + 0.07 * u } });
  F.cels((P) => S.menace(P, t, [[196, 190, 128, -0.1], [120, 372, 96, 0.08], [1128, 470, 104, 0.1]], { fill: "#c58bff" }));
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: -0.18 + 0.06 * u, pitch: -0.08, roll: -0.06, dy: 4, wind: 2.2 - u }); }, { x: 640, y: mix(330, 304, u), zoom: mix(0.9, 1.06, outCubic(u)), roll: -0.04 });
  dust(F, t);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.5) * 12) };
}
// ---- 3.60 eye, teeth, heart: a beat each ---------------------------------------------------------------------------------------------------------------------
const CUTS = [{ x: 590, y: 204, zoom: 5.4, roll: -0.06 }, { x: 640, y: 312, zoom: 4.4, roll: 0.05 }, { x: 640, y: 180, zoom: 2.4, roll: 0 }];
export function parts(F, t) {
  const n = Math.min(2, Math.floor((t - 3.6) / 0.3 + 1e-6)), a = t - 3.6 - 0.3 * n, c = CUTS[n];
  F.cels((P) => { P.fill(SHEET, { col: ["#7a0c1c", "#c9830f", "#2a0a4a"][n], wob: 0 }); rays(P, 640, 360, 44, 420, ["#ff3a24", "#ffe27a", "#c58bff"][n], nth(t, 3.6) * 5, 0.02); });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), open: n === 2 ? 0.7 : 0.95, grin: 1 }); }, { ...c, zoom: c.zoom * (1.12 - 0.12 * outCubic(a / 0.12) + 0.1 * a) });
  return { ...LOOK, bars: 0.14, bloom: 0.4, zoomBlur: 0.1 * Math.exp(-a * 20) };
}
// ---- 4.50 the man in the cap does not step back ------------------------------------------------------------------------------------------------------------------
export function facing(F, t) {
  const u = ramp(4.5, 5.35, t);
  cairo(F, t, { x: 300, y: 250, r: 120 });
  F.cels((P) => S.menace(P, t, [[1080, 200, 118, 0.1], [1160, 380, 92, -0.08], [170, 500, 96, -0.12]], { fill: "#8fb0ff" }));
  F.cels((P) => { const D = lowkey(P, [0.78, 0.66, 0.92], [0.95, 0.86, 1]); S.man(D, { look: [-3, 0] }); }, { x: 640, y: mix(330, 300, u), zoom: mix(0.98, 1.12, outCubic(u)), roll: 0.03 });
  dust(F, t, 40);
  return LOOK;
}
// ---- 5.35 the golden one stands up behind him ----------------------------------------------------------------------------------------------------------------------
function two(F, t, u, stopped = 0) {
  cairo(F, t, { x: 640, y: 210, r: 270, a: [1.6, 1, 0.3], aa: 0.5 * u });
  if (!stopped) F.cels((P) => { for (let i = 0; i < 40; i++) { const x = 1280 * hash(i), v = (hash(i + 3) + t * 1.8) % 1; P.line([[x, 760 - 860 * v], [x, 640 - 860 * v]], [0, 2 + 6 * hash(i + 8), 0], GOLD, { a1: 0.7 * u, wob: 0 }); } });
  F.cels((P) => { P.with((x, y) => [x, y + 300 * (1 - u)], () => S.world(P, { t, glow: 1 + 0.4 * Math.sin(t * 30) })); }, { x: 640, y: 372, zoom: 0.92 });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: -0.1 * u, dy: 2, wind: 2 + 2 * u, grin: 0.75 + 0.35 * u }); for (const s of [-1, 1]) P.with((x, y) => [640 + s * 430 + (x - 640) * 0.85, 700 + (y - 520) * 0.85 - 210 * u], () => palm(P, { side: s, sleeve: S.JACKET, rim: GOLD })); }, { x: 640, y: 96 - 0, zoom: 0.62 });
}
export function stand(F, t) {
  const u = outBack(ramp(5.35, 5.85, t));
  two(F, t, u);
  return { ...LOOK, bloom: 0.65, bars: 0.07, zoomBlur: 0.08 * smooth(6.1, 6.42, t) };
}
// ---- 6.42 it stops -----------------------------------------------------------------------------------------------------------------------------------------------------------
export function stops(F, t) {
  const f = Math.floor((t - STOP) * 24 + 0.01), a = t - STOP;
  if (f < 2) {
    const [bg, fg] = f ? [HOT, NIGHT] : [NIGHT, HOT];
    F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 300, 70, 360, fg, f * 5, 0.022); });
    F.cels((P) => S.world(flat(P, fg)), { x: 640, y: 372, zoom: 0.92 }); F.cels((P) => { const D = flat(P, f ? "#fff3c0" : "#7a1cff"); S.body(D); S.head(D, { t: STOP }); }, { x: 640, y: 96, zoom: 0.62 });
    return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.07 };
  }
  two(F, STOP, 1, 1);
  const out = outCubic(ramp(0.08, 0.55, a)), back = smooth(0.62, 1.0, a);
  if (back > 0) held(F, back);
  if (back < 1) F.sky("SH_WAVE", { t, tex: keep(F), b: [640, 330, 980 * out * (1 - back), 0] });
  F.cels((P) => S.clock(P, 640, 330, 300 * (0.6 + 0.4 * out), 0 + 0.0, { col: GOLD, a1: out }));
  return { ...LOOK, bars: 0.07, bloom: 0.6, zoomBlur: 0.12 * Math.exp(-a * 5) };
}
// ---- 7.45 nothing moves but him ----------------------------------------------------------------------------------------------------------------------------------------------------
export function stroll(F, t) {
  const u = ramp(7.45, 9.0, t), e = smooth(7.45, 8.3, t);
  cairo(F, STOP, { x: 640, y: 210, r: 230, cam: { x: 640 + 30 * u } });
  F.cels((P) => S.clock(P, 640 - 30 * u, 210, 226, 0, { col: "#40205a" }));
  F.cels((P) => S.man(P, { look: [-3, 0] }), { x: 640 + 270 + 60 * u, y: 330, zoom: 1.0 });
  held(F);
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.36, pitch: 0.05, roll: 0.09, dy: 4, look: [-7, 0], open: 0.72, grin: 0.75, wind: 1 }); }, { x: mix(20, 330, e), y: 286, zoom: 1.24, roll: 0.05 });
  return { ...LOOK, bloom: 0.45 };
}
// ---- 9.00 four knives leave his hand; four knives stay in the air ---------------------------------------------------------------------------------------------------------------------------
const AIMS = [[-300, -120, 0.36], [-330, 90, -0.26], [300, -150, 2.72], [320, 110, 3.46]]; // point, from the middle of the frame, and which way
const hung = (P, t, list, k = 1, push = 0) => { for (const i of list) { const [x, y, a] = AIMS[i]; knife(P, 640 + x * k * (1 - push) + 2 * Math.sin(i), 330 + y * k * (1 - push), a, 300); } };
export function throws(F, t) {
  const u = ramp(9.0, 9.5, t), go = inCubic(ramp(9.25, 9.5, t));
  F.cels((P) => { P.fill(SHEET, { col: "#1a0c3a", wob: 0 }); rays(P, 640, 360, 60, 300, "#4b7dff", nth(t, 9.0) * 3, 0.02); });
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: 0.08, open: 0.8, grin: 1 }); }, { x: 790, y: 240, zoom: 1.3 });
  F.cels((P) => S.fan(P, 4, knife, go), { x: 330, y: mix(120, 330, outBack(ramp(9.0, 9.15, t))), zoom: 0.8 + 0.5 * go });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.04 + 0.12 * go, flash: smooth(9.42, 9.5, t) * 0.5 * u };
}
export function four(F, t) {
  const a = t - 9.5, stop = Math.exp(-a * 9), u = ramp(9.5, 11.1, t);
  cairo(F, STOP, { x: 900, y: 190, r: 150 });
  F.cels((P) => S.man(P, { look: [0, 0], wide: 0 }), { x: 640, y: 296 - 10 * u, zoom: 1.16 + 0.1 * u });
  held(F);
  F.cels((P) => { hung(P, t, [0, 1, 2, 3], 1 + 1.6 * stop); for (const [x, y] of AIMS) for (let r = 0; r < 2; r++) { const R = 26 + 70 * ((t * 0.8 + r * 0.5) % 1); P.line(oval(640 + x * (1 + 1.6 * stop), 330 + y * (1 + 1.6 * stop), R, R * 0.9).concat([[640 + x * (1 + 1.6 * stop) + R, 330 + y * (1 + 1.6 * stop)]]), [2.5, 2.5], "#ffe08a", { a1: 0.5 * (1 - ((t * 0.8 + r * 0.5) % 1)), wob: 0 }); } }, { x: 640, y: 330, zoom: 1 + 0.06 * u });
  return { ...LOOK, bloom: 0.45 };
}
// ---- 11.10 he looks at the fourth ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function judge(F, t) {
  const u = ramp(11.1, 12.0, t);
  cairo(F, STOP, { x: 330, y: 220, r: 180 }); held(F);
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.2, pitch: 0.08, roll: 0.05, dy: 5, look: [7, 3], open: 0.66, grin: 0.5, wind: 1 }); }, { x: 760, y: 250, zoom: mix(1.3, 1.5, outCubic(u)), roll: 0.03 });
  F.cels((P) => knife(P, 800 - 14 * u, 420, 3.5, 560), { x: 640, y: 360 });
  return { ...LOOK, bloom: 0.45 };
}
// ---- 12.00 and takes it out of the air ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function flick(F, t) {
  const a = t - 12.0, f = Math.floor(a * 24 + 0.01), gone = Math.max(0, a - 0.125);
  if (f === 3 || f === 4) {
    const [bg, fg] = f === 3 ? ["#fff3c0", NIGHT] : [NIGHT, HOT];
    F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 600, 340, 60, 170, fg, f * 7, 0.024); knife(flat(P, fg), 560, 300, 3.3 + 0.5 * (f - 3), 560); });
    return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 };
  }
  cairo(F, STOP, { x: 900, y: 230, r: 220 }); held(F);
  F.cels((P) => {
    knife(P, 420 - 900 * gone, 330 - 1100 * gone + 700 * gone * gone, 3.14 + (gone ? 26 * gone : 0), 520);
    P.with((x, y) => { const c = Math.cos(-0.5), s = Math.sin(-0.5), dx = (x - 640) * 1.15, dy = (y - 420) * 1.15, k = gone ? 0 : 60 * (1 - outCubic(a / 0.1)); return [760 + dx * c - dy * s + k, 420 + dx * s + dy * c + k]; }, () => palm(P, { side: 1, sleeve: S.JACKET, rim: "#fff0b0" }));
    if (gone) burst(P, gone, 560, 330, 30, 900, "#fff3c0", 3);
  });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.05 * Math.exp(-gone * 8) };
}
// ---- 12.60 three. And the hand on the clock begins to shake --------------------------------------------------------------------------------------------------------------------------------------------------------------
export function three(F, t) {
  const u = ramp(12.6, GO, t), tick = 0.012 * Math.floor(u * 6) * (1 + 0.3 * Math.sin(t * 60));
  cairo(F, STOP, { x: 640, y: 250, r: 250 });
  F.cels((P) => S.clock(P, 640, 250, 246, tick * 4, { col: "#40205a" }));
  F.cels((P) => S.man(P, { wide: 0.3 * u }), { x: 640, y: 292, zoom: 1.3 });
  held(F);
  F.cels((P) => { const n = Math.min(3, 1 + Math.floor((t - 12.6) / 0.14)); hung(P, t, [0, 1, 2].slice(0, n), 0.92, 0.1 * u); }, { x: 640, y: 330, zoom: 1.05 + 0.1 * u });
  return { ...LOOK, bloom: 0.45, zoomBlur: 0.08 * smooth(13.1, GO, t) };
}
// ---- 13.40 it goes on ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function goes(F, t) {
  const f = Math.floor((t - GO) * 24 + 0.01);
  if (f < 3) {
    const [bg, fg] = f % 2 ? [NIGHT, HOT] : ["#fff3c0", NIGHT];
    F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 320, 70, 230, fg, f * 11, 0.024); });
    F.cels((P) => S.man(flat(P, fg)), { x: 640, y: 292, zoom: 1.3 });
    F.cels((P) => { const D = flat(P, f % 2 ? "#ff2a1c" : "#ff9a1c"); for (const i of [0, 1, 2]) { const [x, y, a] = AIMS[i]; knife(D, 640 + x * 0.34, 330 + y * 0.34, a, 340); } }, { x: 640, y: 330 });
    return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 };
  }
  return rush(F, t);
}
// ---- 13.52 the rush: the golden one, his face, the man under it, and the last fist. Every second frame throws a new handful ------------------------------
const PAST = [[[0.8, 0.5, 0.42], [0.85, 0.55, 0.45]], [[0.6, 0.28, 0.3], [0.65, 0.32, 0.34]]]; // the last handful and the one before it, darker
const CRY = { gold: { fill: "#ffe84a" }, white: { fill: "#ffffff", edge: "#5a0c8a" }, red: { fill: "#ff3a24", edge: "#fff3c0" } };
function heat(F, t, top, low, streak) {
  const n = Math.floor(t * 24);
  F.cels((P) => { P.fill(SHEET, { col: top, col2: low, grad: [640, 40, 640, 700], wob: 0 }); rays(P, 640, 340, 84, 230, streak, n * 13, 0.03); rays(P, 640, 340, 40, 360, "#fff3c0", n * 7, 0.012); });
}
// a handful thrown at the camera out of two shoulders: the last two handfuls hang darker behind the new one
function volley(F, t, many, o = {}) {
  const n = Math.floor(t * 12);
  for (const back of [2, 1, 0]) F.cels((P) => {
    const D = back ? lowkey(P, ...PAST[back - 1]) : P, list = [];
    for (let i = 0; i < many; i++) { const h = (n - back) * 31 + i * 7, s = i & 1 ? 1 : -1, r = mix(o.r0 ?? 250, 560, hash(h)), a = mix(-0.95, 0.95, hash(h + 1)); list.push([640 + s * r * Math.cos(a), 340 + r * 0.62 * Math.sin(a), mix(0.55, 1.6, hash(h + 2) ** 2) * (1 - 0.14 * back), s]); }
    for (const [x, y, k, s] of list.sort((p, q) => p[2] - q[2])) S.punch(D, x, y, k, s * 0.16, [640 + s * (o.sx ?? 330), o.sy ?? 470, 0.5]);
  });
}
function rush(F, t) {
  const n = Math.floor(t * 12), beat = Math.exp(-((t * 12) % 1) * 3), out = { ...LOOK, bloom: 0.4, zoomBlur: 0.02, fringe: 0.012 };
  if (t < 14.7) { // the golden one
    const u = ramp(13.52, 14.7, t);
    heat(F, t, "#d2480c", "#5a0c3a", "#ffb21c");
    F.cels((P) => S.world(P, { t, glow: 1.4 }), { x: 640, y: 270, zoom: 1.0 + 0.12 * u + 0.03 * beat, roll: 0.03 * (n & 1 ? 1 : -1) });
    volley(F, t, 8 + Math.floor(6 * u));
    F.cels((P) => { S.cry(P, t, 96, 40, 150, 6, CRY.gold); S.cry(P, t + 0.2, 1170, -30, 150, 6, CRY.gold); });
    return { ...out, flash: 0.35 * beat * (n % 3 === 0), flashC: [1, 0.85, 0.4] };
  }
  if (t < 15.5) { // his face, in the middle of it
    const u = ramp(14.7, 15.5, t);
    heat(F, t, "#7a1cc8", "#1a0638", "#ff4ad0");
    F.cels((P) => { S.cry(P, t, 150, 60, 190, 5, CRY.gold); S.cry(P, t + 0.2, 1090, -40, 190, 5, CRY.gold); });
    F.cels((P) => { S.body(P); S.head(P, { t: twos(t), pitch: 0.06, dy: 4, open: 1.1, grin: 1.15, wind: 4 }); }, { x: 640 + 5 * (n & 1 ? 1 : -1), y: 236, zoom: mix(1.5, 1.95, u) + 0.05 * beat, roll: 0.04 * (n & 1 ? 1 : -1) });
    volley(F, t, 6, { r0: 500, sx: 560, sy: 800 });
    return { ...out, zoomBlur: 0.03 };
  }
  if (t < 16.45) { // the man under it
    const u = ramp(15.5, 16.45, t), dark = n % 4 === 3;
    if (dark) F.cels((P) => { P.fill(SHEET, { col: "#fff3c0", wob: 0 }); rays(P, 640, 320, 70, 240, NIGHT, n * 11, 0.024); }); else heat(F, t, "#e0641c", "#7a0c2a", "#ffd23a");
    F.cels((P) => S.man(dark ? flat(P, NIGHT) : P, { wide: 1, look: [3, -2] }), { x: 640 + 46 * (hash(n) - 0.5), y: 270 + 30 * (hash(n + 7) - 0.5), zoom: 1.15 + 0.1 * u, roll: 0.22 * (hash(n + 3) - 0.5) });
    for (const back of [1, 0]) F.cels((P) => { const D = back ? lowkey(P, ...PAST[0]) : P; for (let i = 0; i < 9; i++) { const h = (n - back) * 23 + i * 5, a = ((i + hash(h)) / 9) * 6.2832, r = mix(150, 330, hash(h + 1)); S.punch(D, 640 + r * 1.25 * Math.cos(a), 330 + r * 0.8 * Math.sin(a), mix(0.7, 1.15, hash(h + 2)), a - 1.5708); } });
    F.cels((P) => { const c = dark ? CRY.red : CRY.white; S.cry(P, t, 80, 30, 130, 7, c); S.cry(P, t + 0.2, 1200, -40, 130, 7, c); if (u > 0.4) { S.cry(P, t + 0.1, 300, -60, 110, 7, c); S.cry(P, t + 0.3, 990, -20, 110, 7, c); } });
    return { ...out, flash: 0.3 * beat * (n % 2), flashC: [1, 0.9, 0.6] };
  }
  const f = Math.floor((t - 16.75) * 24 + 0.01);
  if (f < 0) { // one more, drawn back, and in it comes
    const u = ramp(16.45, 16.75, t), k = 0.5 + 3.6 * inCubic(u);
    F.cels((P) => { P.fill(SHEET, { col: "#1a0638", wob: 0 }); rays(P, 640, 360, 90, 200 + 200 * u, "#ffcf3d", nth(t, 16.4) * 9, 0.024); });
    F.cels((P) => S.world(flat(P, "#5a1c0c"), { t }), { x: 640, y: 300, zoom: 1.2 });
    F.cels((P) => S.punch(P, 640, 370, k, -0.12, [760, 470, 0.7]));
    return { ...out, zoomBlur: 0.12 * u, bars: 0.12 };
  }
  const [bg, fg] = f % 2 ? [NIGHT, "#ff3a24"] : ["#ffffff", NIGHT];
  F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 360, 50, 60 + 70 * f, fg, f * 19, 0.034); });
  F.cels((P) => { S.sound(P, "mu", 380, 390, 380, { rot: -0.1, fill: f % 2 ? "#ffe84a" : "#ff3a24", edge: f % 2 ? "#5a0c8a" : NIGHT, w: 0.2 }); S.sound(P, "da", 810, 390, 380, { rot: -0.1, fill: f % 2 ? "#ffe84a" : "#ff3a24", edge: f % 2 ? "#5a0c8a" : NIGHT, w: 0.2 }); });
  return { bloom: 0.1, vig: 0, grain: 0.05, bars: 0.085 };
}
// ---- 17.00 quiet again -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function still(F, t) {
  const u = ramp(17, 18, t);
  cairo(F, t, { x: 420, y: 220, r: 200, cam: { zoom: 1.03 + 0.04 * u } });
  F.cels((P) => S.menace(P, t, [[190, 480, 96, -0.1], [1140, 200, 110, 0.1]], { fill: "#c58bff" }));
  F.cels((P) => { S.body(P); S.head(P, { t: twos(t), yaw: 0.2, pitch: -0.1 + 0.06 * u, roll: 0.06, dy: 3, open: mix(0.3, 0.78, smooth(17.25, 17.5, t)), grin: 0.4 + 0.5 * smooth(17.35, 17.6, t), wind: 1.6 }); }, { x: 600, y: 268, zoom: mix(1.18, 1.32, outCubic(u)), roll: 0.03 });
  dust(F, t, 80);
  return { ...LOOK, flash: Math.max(0.8 * (1 - smooth(17, 17.15, t)), smooth(17.88, 18, t)), flashC: [1, 0.93, 0.7] };
}
export const home = (F, t) => homeward(F, t, {
  t0: 18, pup: PUP, draw: (D, { t: d }) => { S.body(D); S.head(D, { t: d, wind: 2 }); }, tint: [0.2, 0.07, 0.3], light: [1.2, 1.02, 0.6], glow: [0.9, 0.5, 0.12], spark: "#ffe08a",
  extra: (G, tt, cam, s, pop) => { const g = 1 - smooth(18.7, 19.05, tt); if (g > 0) G.cels((P) => S.clock(P, PUP[0], PUP[1] + 36, 128 * (1 + 0.5 * Math.max(0, pop)), mix(12, 9, smooth(18.1, 18.7, tt)), { col: GOLD, flat: 0.42, a1: g }), cam); },
});

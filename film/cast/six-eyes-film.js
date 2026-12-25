// The six-eyes film's shots, in film time: the two orbs round the pup, the band, the fist that never arrives, the eyes, the sign, the void,
// the curse who knows everything and can do nothing, blue and red, violet, and the way home.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { lowkey } from "./hoard-aura.js";
import * as S from "./six-eyes-seal.js";

const LOOK = { bloom: 0.55, knee: 0.95, vig: 0.42, grain: 0.03, fringe: 0.005, bars: 0.085 };
const BLUE = [0.12, 0.62, 1.9], RED = [1.9, 0.12, 0.14], VIO = [1.1, 0.25, 1.9];
export const PUP = [640, 570];
const SHEET = [[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]];
const nth = (t, t0) => Math.floor((t - t0) * 12 + 1e-3);
const city = (F, t, o = {}) => F.sky("SE_CITY", { t, a: o.a ?? [0.2, 0.4, 1], aa: o.aa ?? 0.2, b: [o.x ?? 760, o.y ?? 250, o.r ?? 190, o.cut ?? 0], ...o.cam });
const flood = (F, t, x, y, speed, much, cam) => F.sky("SE_FLOOD", { t, a: [0.3, 0.5, 1.2], aa: 0.5, b: [x, y, speed, much], ...cam });
// everything a drawing paints, in one colour
function flat(P, col, o = {}) { const D = Object.create(P); D.fill = (q, f = {}) => P.fill(q, { ...f, col, col2: undefined, shade: undefined, rim: undefined, ink: col, tex: 0, add: 0, soft: 0, ...o, ...(f.add && { a1: 0 }) }); D.line = (q, w, c, f = {}) => P.line(q, w, col, { ...f, add: 0, ...o }); return D; }
const rays = (P, x, y, n, r0, col, seed = 0, w = 0.02) => { for (let i = 0; i < n; i++) { const a = ((i + hash(i + seed)) / n) * 6.2832, r = r0 * (0.8 + 0.9 * hash(i + seed + 9)), k = w * (0.3 + hash(i + seed + 3)); P.fill([[x + r * Math.cos(a), y + r * Math.sin(a), 1], [x + 1700 * Math.cos(a - k), y + 1700 * Math.sin(a - k), 1], [x + 1700 * Math.cos(a + k), y + 1700 * Math.sin(a + k), 1]], { col, wob: 0 }); } };
function motes(F, t, col = [0.8, 1.3, 2.4], n = 60, cam) { F.cels((P) => { for (let i = 0; i < n; i++) { const u = (hash(i + 2) + t * (0.1 + 0.25 * hash(i + 7))) % 1, x = 1280 * hash(i + 31) + 24 * Math.sin(t * 2 + i), y = 760 - 800 * u, r = 1.2 + 4.6 * hash(i + 51) ** 3; P.fill([[x - r, y], [x, y - r * 1.7], [x + r, y], [x, y + r * 1.7]], { col, wob: 0 }); } }, cam); }

// ---- 0.00 the pup, and two lights that start to circle it --------------------------------------------------------------------------------------
export function dock(F, t) {
  const k = smooth(0.4, 1.3, t), g = smooth(0.5, 1.0, t), pull = smooth(1.55, 2.0, t);
  const cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 20, k), zoom: mix(1, 2.7, k * k) * (1 + 0.5 * pull * pull) };
  F.sky("SE_HUSH", { t, tex: F.plate(t), aa: 0.92 * smooth(0.6, 1.5, t), b: [PUP[0], PUP[1] - 10, 0, 0], ...cam });
  if (!g) return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  const a = 2.6 * (t - 0.5) + 5 * Math.max(0, t - 1.1) ** 2, R = mix(150, 34, pull) * (0.4 + 0.6 * outBack(ramp(0.5, 1.0, t)));
  const at = (s) => [PUP[0] + s * R * Math.cos(a), PUP[1] - 22 + s * R * 0.42 * Math.sin(a)];
  F.sky("SE_ORBS", { t, k: 13 * g * (1 + 1.6 * pull), aa: 0.35 * smooth(1.2, 1.8, t), b: [...at(1), ...at(-1)], blend: "add", ...cam });
  return { bloom: 0.8 * g, knee: 0.9, vig: 0.4 * g, grain: 0.025 * g, fringe: 0.004, bars: 0.085 * smooth(1.1, 1.5, t), zoomBlur: 0.16 * inCubic(ramp(1.7, 2.0, t)), flash: smooth(1.85, 2.0, t), flashC: [0.92, 0.97, 1] };
}
// ---- 2.00 against the white: a band is drawn tight, the hair goes up ------------------------------------------------------------------------------
export function rise(F, t) {
  const n = nth(t, 2.0), u = ramp(2.0, 2.75, t);
  F.cels((P) => { P.fill(SHEET, { col: "#eef5ff", wob: 0 }); rays(P, 640, 210, 60, 300, "#9fc4ff", n * 7, 0.016); });
  F.cels((P) => {
    const D = flat(P, "#070817");
    P.with((x, y) => [x, y < 170 ? 170 - (170 - y) * outBack(ramp(2.16, 2.5, t)) : y], () => { S.body(D); S.blind(D, { t: twos(t), wind: 3 }); });
    const w = outCubic(ramp(2.3, 2.6, t));
    // the band as it is pulled across: its two edges and the folds, lit
    for (const [y, d, k] of [[150, -8, 7], [232, 0, 7], [172, -5, 3], [192, 2, 3], [212, 8, 3]]) P.line([[498, y + 14], [570, y + d], [640, y + d - 2], [710, y + d], [782, y + 14]].map(([x, yy]) => [mix(498, x, w), yy]), [k * 0.4, k, k * 0.4], [0.5, 1.2, 2.6], { a1: w > 0 ? 1 : 0, wob: 0 });
    for (const s of [0, 1]) P.line([[770, 196], [860 + 30 * s, 150 - 60 * s + 30 * Math.sin(t * 20)], [980 + 60 * s, 190 - 90 * s], [1130, 120 + 70 * s + 40 * Math.sin(t * 17 + s)]].map(([x, y]) => [mix(770, x, w), mix(196, y, w)]), [20, 24, 14, 0], "#070817");
  }, { x: 640, y: 236, zoom: mix(1.6, 1.2, outCubic(u)), roll: mix(0.07, -0.02, u) });
  return { bloom: 0.25, vig: 0.1, grain: 0.05, bars: 0.085, flash: 1 - smooth(2.0, 2.12, t), flashC: [0.92, 0.97, 1] };
}
// ---- 2.75 him, over the city, under the moon -----------------------------------------------------------------------------------------------------------
export function reveal(F, t) {
  const u = ramp(2.75, 3.75, t), z = mix(0.86, 1.02, outCubic(u));
  city(F, t, { cam: { zoom: 1 + 0.08 * u, x: 640 - 20 * u } });
  F.cels((P) => { S.body(P); S.blind(P, { t: twos(t), yaw: 0.14 - 0.06 * u, pitch: -0.07, roll: 0.04, dy: 4, wind: 2.4 - u, grin: 0.35 }); }, { x: 640, y: mix(330, 300, u), zoom: z, roll: 0.03 });
  motes(F, t);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 2.75) * 12) };
}
// ---- 3.75 the curse comes out of his own fire -----------------------------------------------------------------------------------------------------------
export function comes(F, t) {
  const u = ramp(3.75, 4.45, t), d = twos(t, 24);
  F.sky("STORM", { t: t * 5, a: [1.9, 0.5, 0.08], b: [0.2, 0.02, 0.01, 1], k: 1.1 });
  F.cels((P) => {
    rays(P, 640, 340, 46, 430, "#ffb03a", nth(t, 3.75) * 11, 0.02);
    P.with((x, y) => [640 + (x - 640) * (1 + 0.0007 * (y - 340)), y], () => S.curse(P, { t: d, eye: 1 + 0.16 * u, pupil: 0.8, mouth: 0.4 + 1.3 * u, look: [6 * Math.sin(t * 60), 4] }));
  }, { x: 640, y: 350, zoom: mix(0.72, 1.35, inCubic(u)), roll: mix(-0.12, 0.06, u) });
  F.sky("EMBERS", { t: t * 2, a: [1.6, 0.5, 0.1], k: 1.2, blend: "add" });
  return { ...LOOK, zoomBlur: 0.05 + 0.1 * inCubic(u) };
}
// ---- 4.45 the fist stops. A hand's width of nothing, and it cannot be crossed --------------------------------------------------------------------------------
export function never(F, t) {
  const slow = 1 - Math.exp(-(t - 4.45) * 7), gap = mix(-190, 0, slow), up = smooth(4.98, 5.4, t);
  city(F, t, { x: 860, y: 210, r: 230, a: [1.6, 0.6, 0.12], aa: 0.45 * (1 - up) });
  F.cels((P) => P.with((x, y) => [x + 250, y], () => { S.body(P); if (up > 0) S.bare(P, { t: twos(t), yaw: -0.3, dx: -6, open: 1.05, look: [-6, 0], lift: 0.4 * up, wind: 2 }); else S.blind(P, { t: twos(t), yaw: -0.3, dx: -6, wind: 2 }); if (up > 0) S.band(P, { yaw: -0.3, dx: -6, up }); }), { x: 640, y: 250, zoom: 1.25 });
  F.cels((P) => S.fist(P, t), { x: 640 + 210 - gap * 0.9, y: 372 + 3 * Math.sin(t * 70), zoom: 0.86 });
  // the space between them, ruled finer and finer
  F.cels((P) => { for (let i = 0; i < 9; i++) { const x = 606 - 92 * 0.62 ** i, k = 1 - ((t * 1.6 + i * 0.13) % 1); P.line([[x + 16, 60 + 10 * i], [x - 26 + 3 * i, 330], [x + 16, 600 - 10 * i]], [0, 2 + 4 * k, 0], [0.5 + k, 1.2 + k, 2.4], { a1: 0.35 + 0.6 * k, wob: 0 }); } P.fill(S.oval(566, 330, 130, 250), { col: [0.1, 0.35, 0.9], add: 1, soft: 90, a1: 0.35, wob: 0 }); });
  motes(F, t, [2.4, 1.1, 0.3], 50);
  return LOOK;
}
// ---- 5.45 the eyes ----------------------------------------------------------------------------------------------------------------------------------------------------
export function eyes(F, t) {
  const n = nth(t, 5.45), u = ramp(5.45, 6.3, t);
  if (n < 1) {
    F.cels((P) => { P.fill(SHEET, { col: "#04060f", wob: 0 }); rays(P, 640, 330, 64, 260, "#bfe4ff", 4, 0.02); for (const s of [-1, 1]) { P.fill([[640 + s * 96, 372, 1], [640 + s * 210, 268], [640 + s * 420, 250], [640 + s * 560, 300, 1], [640 + s * 430, 392], [640 + s * 220, 410]], { col: "#f4fbff", wob: 0 }); P.fill(S.oval(640 + s * 300, 326, 72, 76), { col: [0.1, 0.62, 1.4], wob: 0 }); P.fill(S.oval(640 + s * 300, 326, 24), { col: "#04060f", wob: 0 }); } });
    return { bloom: 0.2, vig: 0, grain: 0.05, bars: 0.12 };
  }
  flood(F, t, 640, 330, 2.6, 0.6);
  F.cels((P) => S.bare(P, { t: twos(t), open: 1.12, lift: 0.75, wind: 3, glow: 2 + Math.sin(t * 30) * 0.3, wash: [[[0.05, 0.3, 0.8], -1, 0.3]] }), { x: 640, y: 206, zoom: mix(3.2, 3.8, u), roll: 0.02 });
  return { ...LOOK, bars: 0.14, bloom: 0.75 };
}
// ---- 6.30 the sign ----------------------------------------------------------------------------------------------------------------------------------------------------
export function sign(F, t) {
  const u = ramp(6.3, 7.3, t), pop = outBack(ramp(6.3, 6.5, t));
  flood(F, t, 640, 150, 1.2, 0.35 + 0.9 * inCubic(u));
  F.cels((P) => { const D = lowkey(P, [0.42, 0.48, 0.78], [0.62, 0.74, 1]); S.body(D); S.bare(D, { t: twos(t), pitch: 0.12, dy: 6, open: 0.82, lift: 0.5, wind: 2.5, glow: 2 }); }, { x: 640, y: 200, zoom: 1.5 });
  F.cels((P) => { S.sign(P, { rim: [0.7, 1.4, 2.4] }); P.fill(S.oval(640, 120, 90), { col: [0.4, 1, 2.2], add: 1, soft: 90, a1: 0.5 * u, wob: 0 }); }, { x: 640, y: mix(180, 360, pop) - 20 * u, zoom: mix(0.86, 1.0, u) });
  motes(F, t * 1.6, [0.9, 1.5, 2.6], 90);
  return { ...LOOK, bloom: 0.7, flash: smooth(7.14, 7.3, t), flashC: [1, 1, 1], zoomBlur: 0.12 * inCubic(ramp(6.9, 7.3, t)) };
}
// ---- 7.30 the void. The curse, very small, looks up at it -----------------------------------------------------------------------------------------------------------------
export function infinite(F, t) {
  const u = ramp(7.3, 8.9, t), e = outCubic(u), cam = { x: 640 + 26 * e, y: 360, zoom: mix(1.16, 1, e), roll: 0.03 * (1 - e) };
  F.sky("SE_VOID", { t, b: [430, 318, mix(60, 158, outBack(ramp(7.3, 7.9, t))), 1], ...cam });
  F.cels((P) => { P.with((x, y) => [850 + (x - 640) * 1.02, 664 + (y - 700) * 1.02], () => { P.fill(S.oval(640, 520, 180, 260), { col: [0.4, 0.5, 1], add: 1, soft: 110, a1: 0.28, wob: 0 }); S.curseBack(P); }); }, { ...cam, zoom: cam.zoom * mix(1.1, 1, e) });
  return { ...LOOK, bloom: 0.75, flash: 1 - smooth(7.3, 7.55, t), bars: 0.06 };
}
// ---- 8.90 all of it goes in at one eye, and none of it comes to an end -------------------------------------------------------------------------------------------------------
export function drowned(F, t) {
  const u = ramp(8.9, 10.25, t), near = t >= 9.6;
  flood(F, t, 640, 335, 3.4, 0.9 + 0.3 * u);
  F.cels((P) => {
    const D = lowkey(P, [0.42, 0.45, 0.85], [0.72, 0.78, 1.05]);
    S.curse(D, { t: 3, eye: 1.2, pupil: mix(0.75, 0.16, outCubic(u)), mouth: 0.9, fire: 0, look: [1.5 * Math.sin(t * 55), 1.5 * Math.cos(t * 47)] });
    // what he sees, crossing the eye
    const lens = [[536, 336], [570, 274], [640, 257], [710, 274], [744, 336], [710, 382], [640, 398], [570, 382]];
    for (let i = 0; i < 46; i++) { const a = hash(i) * 6.2832, v = (hash(i + 5) + t * (0.9 + hash(i + 8))) % 1, r0 = 14 + 110 * v, r1 = r0 + 10 + 34 * v; P.line([[640 + r0 * Math.cos(a), 334 + r0 * Math.sin(a)], [640 + r1 * Math.cos(a), 334 + r1 * Math.sin(a)]], [0, 1.2 + 2.4 * v], i % 3 ? [0.8, 1.5, 2.6] : [2, 2, 2.2], { clip: lens, wob: 0 }); }
  }, near ? { x: 640, y: 332, zoom: mix(3.0, 3.5, ramp(9.6, 10.25, t)), roll: 0.05 } : { x: 640, y: 350, zoom: mix(1.1, 1.3, ramp(8.9, 9.6, t)), roll: -0.05 });
  F.cels((P) => { for (let i = 0; i < 36; i++) { const a = hash(i + 60) * 6.2832, v = (hash(i + 61) + t * 1.4) % 1, r = 760 * (1 - v) + 200; P.line([[640 + r * Math.cos(a), 335 + r * Math.sin(a)], [640 + (r + 160) * Math.cos(a), 335 + (r + 160) * Math.sin(a)]], [0, 5 * v], [1.4, 1.8, 2.6], { wob: 0 }); } });
  return { ...LOOK, bloom: 0.7, bars: near ? 0.14 : 0.085, fringe: 0.02 };
}
// ---- 10.25 he is not in a hurry --------------------------------------------------------------------------------------------------------------------------------------------------
export function calm(F, t) {
  const u = ramp(10.25, 11.7, t), cam = { x: 640 - 14 * u, y: 340, zoom: 1 + 0.05 * u };
  F.sky("SE_VOID", { t, b: [900, 250, 150, 0.95], ...cam });
  F.cels((P) => { S.body(P); S.bare(P, { t: twos(t), yaw: 0.3 - 0.12 * u, pitch: -0.05 + 0.03 * u, roll: 0.05 - 0.03 * u, dy: 4, open: mix(0.78, 0.98, smooth(10.9, 11.1, t)), look: [4, 0], lift: 0.18, wind: 1.3, glow: 1.6, wash: [[[0.5, 0.65, 1.1], 1, 0.35]] }); }, { x: 742, y: mix(286, 262, u), zoom: mix(1.12, 1.26, u), roll: -0.03 });
  motes(F, t, [1, 1.4, 2.2], 50);
  return { ...LOOK, bloom: 0.65 };
}
// ---- 11.70 blue in one hand, red in the other ---------------------------------------------------------------------------------------------------------------------------------------
export function both(F, t) {
  const u = ramp(11.7, 12.92, t), in_ = inCubic(ramp(12.42, 12.92, t)), dx = mix(330, 40, in_), y = mix(395, 440, in_), g = outBack(ramp(11.7, 11.95, t));
  city(F, t, { x: 640, y: 170, r: 250, a: [0.9, 0.3, 1.6], aa: 0.3 + 0.7 * in_, cam: { zoom: 1 + 0.1 * u } });
  const cam = { x: 640, y: mix(330, 310, u), zoom: mix(0.98, 1.12, u) };
  F.cels((P) => { S.body(P); S.bare(P, { t: twos(t), pitch: 0.06, dy: 4, open: 1.02, lift: 0.3 + 0.6 * u, wind: 3, glow: 2, grin: 0.2 + 0.8 * smooth(12.2, 12.5, t), wash: [[BLUE, -1, 0.5 * g], [RED, 1, 0.5 * g]] }); }, cam);
  F.cels((P) => { for (const s of [-1, 1]) P.with((x, yy) => [640 + s * (dx + 6) + (x - 640) * 0.74, y + 128 + (yy - 520) * 0.74], () => S.palm(P, { side: -s, rim: s < 0 ? BLUE : RED })); });
  F.sky("SE_ORBS", { t, k: 58 * g, aa: 0.12 + 0.9 * smooth(12.2, 12.8, t), b: [640 - dx, y, 640 + dx, y], blend: "add" });
  return { ...LOOK, bloom: 0.75, zoomBlur: 0.14 * in_, flash: smooth(12.84, 12.92, t) * 0.8, flashC: [0.95, 0.85, 1] };
}
// ---- 12.92 violet: two flat drawings, then it hangs in front of him ---------------------------------------------------------------------------------------------------------------------
export function merge(F, t) {
  const f = Math.floor((t - 12.92) * 24 + 0.01);
  if (f < 3) {
    const [bg, fg] = f % 2 ? ["#f3e8ff", "#12031f"] : ["#12031f", "#f3e8ff"];
    F.cels((P) => { P.fill(SHEET, { col: bg, wob: 0 }); rays(P, 640, 420, 70, 330, fg, f * 5, 0.024); const D = flat(P, fg); S.body(D); S.bare(D, { t: 12, lift: 1, wind: 3 }); for (const s of [-1, 1]) P.fill([[640 + s * 34, 216, 1], [640 + s * 60, 190], [640 + s * 108, 184, 1], [640 + s * 84, 212]], { col: bg, wob: 0 }); P.fill(S.oval(640, 440, 120 + 40 * f), { col: "#8a2bff", ink: bg, inkW: 12, wob: 3 }); }, { x: 640, y: 330, zoom: 1.05 + 0.05 * f, roll: f % 2 ? 0.05 : -0.05 });
    return { bloom: 0.1, vig: 0, grain: 0.05, fringe: 0.02, bars: 0.085 };
  }
  city(F, t, { x: 640, y: 170, r: 250, a: VIO, aa: 1 });
  F.cels((P) => { const D = lowkey(P, [0.62, 0.42, 0.85], [0.86, 0.7, 1.05]); S.body(D); S.bare(D, { t: twos(t, 24), pitch: 0.05, open: 1.1, lift: 1, wind: 4, glow: 2.4, grin: 1, rim: VIO }); }, { x: 640, y: 310, zoom: 1.14 });
  F.sky("SE_VIOLET", { t, b: [640, 470, mix(150, 190, ramp(13.05, 13.26, t)) + 8 * Math.sin(t * 50), 0.75], blend: "over" });
  return { ...LOOK, bloom: 0.9 };
}
// ---- 13.26 it goes, and what it touches is not there any more --------------------------------------------------------------------------------------------------------------------------------
export function gone(F, t) {
  const u = ramp(13.26, 14.7, t), face = t < 13.96;
  if (face) {
    // straight at the curse, who finally understands something
    const k = inCubic(ramp(13.26, 13.96, t)), R = mix(60, 1150, k), dis = ramp(13.6, 13.9, t);
    city(F, t, { x: 320, y: 200, r: 150, a: VIO, aa: 0.5 + k, cut: 0 });
    F.cels((P) => { rays(P, 640, 330, 50, 420, [0.9, 0.3, 1.6], nth(t, 13.26) * 3, 0.014); const D = lowkey(P, [0.8, 0.5, 0.95]); P.with((x, y) => [x + 60 * dis * (hash(Math.floor(y / 26)) - 0.3) * (x > 640 ? 1 : -1), y], () => S.curse(D, { t, eye: 1.25, pupil: 0.35, mouth: 1.7, fire: 0.6, look: [3 * Math.sin(t * 70), 0] })); }, { x: 640, y: 350, zoom: mix(0.8, 1.05, u) });
    F.sky("SE_VIOLET", { t: t * 1.5, b: [mix(1150, 700, k), mix(560, 380, k), R, 0.8], blend: "over" });
    return { ...LOOK, bloom: 0.85, zoomBlur: 0.1 * k, flash: smooth(13.88, 13.96, t), flashC: [0.93, 0.8, 1] };
  }
  const a = ramp(13.96, 14.7, t), e = outCubic(a);
  city(F, t, { x: 640, y: 190, r: 210, a: VIO, aa: 0.8 - 0.4 * a, cut: 0.75 + 0.25 * e, cam: { y: 360 - 20 * e, zoom: 1.12 - 0.1 * e } });
  F.sky("SE_VIOLET", { t: t * 1.5, b: [640, 520 - 40 * e, mix(300, 16, e), 0.9], blend: "over" });
  F.cels((P) => { burst(P, t - 13.96, 640, 500, 60, 900, "#e9c8ff", 9); for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, x = 640 + s * (120 + 520 * hash(i)), y = 640 - 460 * hash(i + 4) * e - 60 * a, r = 5 + 18 * hash(i + 6) ** 2, th = i + t * 2; P.fill([0, 1.7, 3.3, 4.8].map((q) => [x + r * Math.cos(th + q), y + r * Math.sin(th + q), 1]), { col: "#0c0618", rim: VIO, rimW: 4, rimDir: [-s, 0], wob: 0 }); } });
  return { ...LOOK, bloom: 0.9, bars: 0.06, flash: 1 - smooth(13.96, 14.16, t), flashC: [0.93, 0.8, 1] };
}
// ---- 14.70 quiet. He looks over ------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const after = (F, t, u) => {
  city(F, t, { x: 890, y: 230, r: 210, a: VIO, aa: 0.35, cam: { zoom: 1.05 + 0.04 * u } });
  motes(F, t, VIO, 80);
};
export function still(F, t) {
  const u = ramp(14.7, 15.8, t), blink = 1 - 0.95 * smooth(15.0, 15.1, t) * (1 - smooth(15.2, 15.32, t));
  after(F, t, u);
  F.cels((P) => { S.body(P); S.bare(P, { t: twos(t), yaw: 0.28, pitch: 0.02, roll: -0.05, dy: 4, open: 0.8 * blink, look: [-6 * smooth(15.2, 15.35, t), 0], lift: 0.12 * (1 - u), wind: 1.4 - 0.6 * u, glow: 1.6, grin: 0.3, wash: [[[0.6, 0.15, 1.1], 1, 0.4]] }); }, { x: 690, y: 262, zoom: mix(1.3, 1.42, outCubic(u)), roll: 0.02 });
  return { ...LOOK, flash: smooth(15.68, 15.8, t), flashC: [0.92, 0.97, 1] };
}
// ---- 15.80 on the snow he turns to light, and the light is the size of a pup ------------------------------------------------------------------------------------------------------------------------------------------
export function home(F, t) {
  const back = smooth(16.45, 17.0, t), cam = { x: mix(PUP[0], 640, back), y: mix(PUP[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  const s = inCubic(ramp(16.0, 16.42, t)), k = mix(0.46, 0.09, s), w = t >= 16.0 - 1e-6, pop = t - 16.42;
  F.sky("SE_HUSH", { t, tex: F.plate(t), aa: 0.8 * (1 - smooth(16.3, 16.75, t)), b: [PUP[0], PUP[1] - 10, 0, 0], ...cam });
  if (pop < 0) F.cels((P) => {
    const me = (D, o) => P.with((x, y) => [PUP[0] + (x - 640) * k, PUP[1] + mix(118, 44, s) + (y - 700) * k, k], () => { S.body(D); S.bare(D, { t: twos(t), open: 0.9, lift: 0.2 + s, wind: 2, ...o }); });
    P.fill(S.oval(PUP[0], PUP[1] - 60 * (1 - s), 190 * (1 - 0.6 * s)), { col: [0.2, 0.45, 1.2], add: 1, soft: 90, a1: 0.4, wob: 0 });
    me(w ? flat(P, [0.86, 0.97, 1.12]) : P, { grin: 0.3 });
  }, cam);
  const a = 9 * (t - 15.8), R = mix(230, 40, s) + 260 * outCubic(Math.max(0, pop) * 2), g = 1 - smooth(16.42, 16.8, t);
  if (g > 0) F.sky("SE_ORBS", { t, k: 12 * g, aa: 0, b: [PUP[0] + R * Math.cos(a), PUP[1] - 30 + R * 0.4 * Math.sin(a), PUP[0] - R * Math.cos(a), PUP[1] - 30 - R * 0.4 * Math.sin(a)], blend: "add", ...cam });
  if (pop >= 0) F.cels((P) => burst(P, pop, PUP[0], PUP[1] - 20, 34, 420, "#bfe4ff", 5), cam);
  const q = 1 - smooth(16.5, 16.98, t);
  return { flash: Math.max(1 - smooth(15.8, 15.92, t), 0.7 * Math.max(0, 1 - Math.abs(t - 16.0) * 14), pop >= 0 ? 0.55 * Math.exp(-pop * 9) * q : 0), flashC: [0.92, 0.97, 1], bloom: 0.8 * q, knee: 0.95, vig: 0.3 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(16.2, 16.5, t)) };
}

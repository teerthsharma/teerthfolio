// What the hero films share: flat drawings, ray bursts, drifting motes, knives and hands, and the last second, in which the hero turns to light
// and the light shrinks to the size of the pup.
import { burst, hash, inCubic, smooth, ramp, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { INK } from "./instinct-seal.js";

export const LOOK = { bloom: 0.55, knee: 0.95, vig: 0.42, grain: 0.03, fringe: 0.005, bars: 0.085 };
export const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
export const SHEET = [[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]];
export const nth = (t, t0) => Math.floor((t - t0) * 12 + 1e-3);
export const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// everything a drawing paints, in one colour
export function flat(P, col, o = {}) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => { if (!f.add) P.fill(q, { ...f, col, col2: undefined, shade: undefined, rim: undefined, ink: col, tex: 0, soft: 0, ...o }); };
  D.line = (q, w, c, f = {}) => P.line(q, w, col, { ...f, add: 0, ...o });
  return D;
}
export const rays = (P, x, y, n, r0, col, seed = 0, w = 0.02) => { for (let i = 0; i < n; i++) { const a = ((i + hash(i + seed)) / n) * 6.2832, r = r0 * (0.8 + 0.9 * hash(i + seed + 9)), k = w * (0.3 + hash(i + seed + 3)); P.fill([[x + r * Math.cos(a), y + r * Math.sin(a), 1], [x + 1700 * Math.cos(a - k), y + 1700 * Math.sin(a - k), 1], [x + 1700 * Math.cos(a + k), y + 1700 * Math.sin(a + k), 1]], { col, wob: 0 }); } };
export function motes(F, t, col = [0.8, 1.3, 2.4], n = 60, cam) { F.cels((P) => { for (let i = 0; i < n; i++) { const u = (hash(i + 2) + t * (0.1 + 0.25 * hash(i + 7))) % 1, x = 1280 * hash(i + 31) + 24 * Math.sin(t * 2 + i), y = 760 - 800 * u, r = 1.2 + 4.6 * hash(i + 51) ** 3; P.fill([[x - r, y], [x, y - r * 1.7], [x + r, y], [x, y + r * 1.7]], { col, wob: 0 }); } }, cam); }

// ---- hands ------------------------------------------------------------------------------------------------------------------------------------
const PAW = { col: "#d8d0ca", col2: "#7f7a84", hard: 0.8, jag: 8, ink: INK, inkW: 6, tex: 0.15 };
export function finger(P, pts, wd, o = {}) {
  const n = pts.length, L = [], R = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = Array.isArray(wd) ? wd[i] : wd; L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); });
  const [e, d] = [pts[n - 1], pts[n - 2]], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, w = Array.isArray(wd) ? wd[n - 1] : wd;
  P.fill([...L, [e[0] + ((e[0] - d[0]) / l) * w * 1.05, e[1] + ((e[1] - d[1]) / l) * w * 1.05], ...R.reverse()], { ...PAW, grad: [pts[0][0] - 60, pts[0][1] - 40, pts[0][0] + 70, pts[0][1] + 20], ...o });
}
// a palm held out, drawn round the wrist at (640, 640); side -1 mirrors it, sleeve [lit, base], paw overrides the fur
export function palm(P, { side = 1, rim, sleeve = ["#2b2f4e", "#0d0e20"], paw } = {}) {
  P.with(side < 0 ? (x, y) => [1280 - x, y] : (x, y) => [x, y], () => {
    P.fill([[560, 640], [716, 612], [900, 900], [600, 940]], { col: sleeve[0], col2: sleeve[1], grad: [560, 700, 800, 760], hard: 0.8, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [-0.4, -0.9] });
    for (const [q, w] of [[[[700, 560], [740, 490], [752, 420]], [28, 26, 20]], [[[672, 540], [694, 450], [694, 366]], [30, 27, 21]], [[[634, 536], [636, 440], [624, 356]], [30, 27, 21]], [[[598, 548], [576, 462], [552, 392]], [28, 25, 20]]]) finger(P, q, w, { ...paw, rim, rimW: 9, rimDir: [0, -1] });
    P.fill([[566, 548], [610, 520], [690, 520], [732, 552], [724, 620], [640, 660], [570, 632]], { ...PAW, ...paw, grad: [570, 540, 720, 600], rim, rimW: 14, rimDir: [0, -1] });
    finger(P, [[584, 610], [536, 566], [506, 512]], [32, 28, 22], { ...paw, rim, rimW: 9, rimDir: [0, -1] });
    P.line([[590, 566], [640, 586], [700, 568]], [0, 5, 0], INK, { a1: 0.7 });
  });
}
// a throwing knife: point at (x, y), pointing along ang, length L
export function knife(P, x, y, ang, L, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k) => [x - c * u * L - s * v * L, y - s * u * L + c * v * L, ...(k ? [k] : [])], ink = { ink: INK, inkW: Math.max(1.5, L * 0.02) };
  P.fill([at(0.62, -0.032), at(0.98, -0.036), at(1, 0), at(0.98, 0.036), at(0.62, 0.032)], { col: "#4b3a5c", col2: "#1c1428", grad: [...at(0.8, -0.04), ...at(0.8, 0.04)], hard: 0.7, ...ink, ...o });
  P.fill([at(0.58, -0.085, 1), at(0.63, -0.085, 1), at(0.63, 0.085, 1), at(0.58, 0.085, 1)], { col: "#ffd76a", col2: "#9c5a12", grad: [...at(0.6, -0.08), ...at(0.6, 0.08)], hard: 0.7, ...ink, ...o });
  P.fill([at(0, 0, 1), at(0.1, -0.046), at(0.58, -0.054, 1), at(0.58, 0.054, 1), at(0.16, 0.04)], { col: "#ffffff", col2: "#8b95b4", grad: [...at(0.3, -0.03), ...at(0.3, 0.03)], hard: 0.95, ...ink, ...o });
  P.line([at(0.08, -0.008), at(0.56, -0.012)], [0, L * 0.012, 0], "#5d6788", { ...(o.a1 && { a1: o.a1 }) });
}

// ---- the pup's own place, darkened to the film's colour but for a circle. uB: x, y; uA: colour, how far --------------------------------------------
const HUSH = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y; vec3 c = texture(uTex, uv).rgb;
  float r = length((p - uB.xy) * vec2(1., 1.3)) + 30. * (fbm(p * .012 + uT * .4) - .5), k = smoothstep(64., 190., r) * uA.a;
  o = vec4(mix(c, c * uA.rgb + uA.rgb * .02, k), 1);
}`;
export const loadKit = (F) => { F.shader("HK_HUSH", HUSH); F.shader("HK_COPY", "uniform sampler2D uTex; void main() { o = texture(uTex, vUv); }"); F.kept = F.g.target(F.paint.w, F.paint.h); };
// a copy of what is painted so far, for a shader that reads the picture it is painting over
export const keep = (F) => { F.g.draw(F.air.HK_COPY, F.kept, { uTex: F.paint }); return F.kept; };
export const hush = (F, t, pup, tint, k, cam) => F.sky("HK_HUSH", { t, tex: F.plate(t), a: tint, aa: k, b: [pup[0], pup[1] - 10, 0, 0], ...cam });
export const lens = (pup, k, z) => ({ x: mix(640, pup[0], k), y: mix(360, pup[1] - 20, k), zoom: mix(1, z, k * k) });
// the last shot. t0: its start; draw(P, more): the hero's bust; tint: the dark round him, light: what he turns into, extra(F, t, cam, s, pop): what flies
export function homeward(F, t, { t0, pup, draw, tint = [0.12, 0.16, 0.42], light = [0.86, 0.97, 1.12], glow = [0.2, 0.45, 1.2], spark = "#bfe4ff", extra }) {
  const a = t - t0, back = smooth(0.65, 1.2, a), cam = { x: mix(pup[0], 640, back), y: mix(pup[1] - 60, 360, back), zoom: mix(1.9, 1, back) };
  const s = inCubic(ramp(0.2, 0.62, a)), k = mix(0.46, 0.09, s), w = a >= 0.2 - 1e-6, pop = a - 0.62;
  hush(F, t, pup, tint, 0.8 * (1 - smooth(0.5, 0.95, a)), cam);
  if (pop < 0) F.cels((P) => {
    P.fill(oval(pup[0], pup[1] - 60 * (1 - s), 190 * (1 - 0.6 * s)), { col: glow, add: 1, soft: 90, a1: 0.4, wob: 0 });
    P.with((x, y) => [pup[0] + (x - 640) * k, pup[1] + mix(118, 44, s) + (y - 700) * k, k], () => draw(w ? flat(P, light) : P, { t: twos(t), s }));
  }, cam);
  extra?.(F, t, cam, s, pop);
  if (pop >= 0) F.cels((P) => burst(P, pop, pup[0], pup[1] - 20, 34, 420, spark, 5), cam);
  const q = 1 - smooth(0.7, 1.18, a);
  return { flash: Math.max(1 - smooth(0, 0.12, a), 0.7 * Math.max(0, 1 - Math.abs(a - 0.2) * 14), pop >= 0 ? 0.55 * Math.exp(-pop * 9) * q : 0), flashC: [0.95, 0.97, 1], bloom: 0.8 * q, knee: 0.95, vig: 0.3 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(0.4, 0.7, a)) };
}
// a laugh thrown open over the seal's own mouth, in the head's own space: k how far the jaw has dropped, fur [lit, base]
export function maw(P, k = 1, fur = ["#e2dad8", "#8f8a90"]) {
  const d = 74 * k, m = [[540, 296, 1], [586, 316], [640, 306], [694, 316], [740, 296, 1], [728, 340 + d * 0.4], [692, 366 + d * 0.8], [640, 374 + d], [588, 366 + d * 0.8], [552, 340 + d * 0.4]];
  P.fill([[520, 290], [524, 340 + d * 0.4], [566, 392 + d * 0.8], [640, 412 + d], [714, 392 + d * 0.8], [756, 340 + d * 0.4], [760, 290]], { z: 14, col: fur[0], col2: fur[1], grad: [600, 320, 700, 400 + d], hard: 0.6, jag: 12, tex: 0.2, ink: INK, inkW: 4 });
  P.fill(m, { z: 15, col: "#5a0a1a", col2: "#16030a", grad: [640, 390 + d, 640, 310], hard: 0.5, ink: INK, inkW: 5 });
  P.fill([[580, 372 + d * 0.8], [604, 340 + d * 0.62], [640, 350 + d * 0.6], [676, 340 + d * 0.62], [700, 372 + d * 0.8], [640, 400 + d]], { z: 16, clip: m, col: "#f07a86", col2: "#a83048", grad: [610, 350, 680, 390 + d], hard: 0.8, ink: INK, inkW: 3 });
  const row = (n, f, h) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, e = Math.abs(u - 0.5) * 2, x = mix(552, 728, u), y = f(u), w = 88 / n, fang = Math.abs(e - 0.6) < 0.12 ? 1.7 : 1; P.fill([[x - w, y - 20 * Math.sign(h), 1], [x + w, y - 20 * Math.sign(h), 1], [x + w * 0.8, y + h * fang * 0.8], [x, y + h * fang, fang > 1 ? 1 : 0], [x - w * 0.8, y + h * fang * 0.8]], { z: 17, clip: m, col: "#fffaf0", col2: "#c9bcc4", grad: [x, y, x, y + h], ink: INK, inkW: 2.6 }); } };
  row(10, (u) => 312 - 8 * Math.cos((u - 0.5) * 6), 20); row(8, (u) => 384 + d - 60 * (2 * u - 1) ** 2, -13);
  P.line([[540, 296], [530, 284], [534, 270]], [5, 4, 0], INK, { z: 17 }); P.line([[740, 296], [750, 284], [746, 270]], [5, 4, 0], INK, { z: 17 });
}

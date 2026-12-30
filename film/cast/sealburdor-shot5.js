// Shot 5, 2.2 s. FACE AND HAND: the wand draws a silver thread from his temple; the thread passes the dead glasses and fills the right one.
// THE DUEL: the smoke strikes, a small turn of the wand; a wind-up on the eyes; a wide one. Light: silver thread, then gold against green.
import * as K from "./sealburdor-kit.js";
import { gleam, hat, head, lock, oval, robe, hairBack, spark, TIP, wand } from "./sealburdor.js";
import { headSerpent, serpent } from "./sealburdor-enemy.js";
import { flat, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, slash, smooth, twos } from "../fx.js";
import { camera } from "../film.js";
import { glsl } from "../gl.js";
import { curve, mix } from "../painter.js";

export const HIT1 = 1.2, HIT2 = 1.75; // seconds into the shot

const LIGHT = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  vec4 h = texture(uTex, vUv); vec3 c = h.rgb / max(h.a, 1e-4);
  vec2 d = uB.xy - p; float r = length(d); vec2 dir = d / max(r, 1.), px = vec2(1. / 1280., -1. / 720.);
  vec3 key = mix(vec3(.55, .85, 1.6), vec3(1.7, .95, .25), uA.a);
  float edge = uB.z + 40. * sin(p.y * .011) - (p.y - 330.) * .12 + 30. * (fbm(p * .02) - .5);
  float dark = smoothstep(-2.5, 2.5, p.x - edge) * uB.w, near_ = smoothstep(620., 60., r);
  vec3 lit = c * mix(vec3(.88, 1., 1.22), vec3(1.08, .96, .8), uA.a) * mix(.74, 1.06, near_) + key * .06 * near_ * near_;
  vec3 sh = c * vec3(.34, .24, .56) + vec3(.014, .006, .045);
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  sh = mix(sh, c * vec3(.5, .6, .76), smoothstep(.45, .3, (mx - mn) / max(mx, 1e-3)) * smoothstep(.25, .45, mx));
  c = mix(lit, sh, dark);
  c *= mix(1., .55, smoothstep(540., 740., p.y));
  float k = h.a * (1. - texture(uTex, vUv + dir * 11. * px).a);
  float far_ = h.a * (1. - texture(uTex, vUv + vec2(14., -6.) * px).a) * smoothstep(edge - 160., edge + 40., p.x);
  c += key * k * (.35 + .65 * near_) * uK + uA.rgb * far_ * uK;
  o = vec4(c * h.a, h.a);
}`;
// soft focus for what is behind the point of interest. uB.x: the blur in px, uB.y: how bright
const SOFT = glsl`
uniform sampler2D uTex;
void main() {
  vec4 s = vec4(0);
  for (int i = 0; i < 48; i++) { float r = sqrt((float(i) + .5) / 48.) * uB.x, a = float(i) * 2.39996; s += texture(uTex, vUv + r * vec2(cos(a), sin(a)) / vec2(1280, 720)); }
  s /= 48.;
  o = vec4(s.rgb * vec3(.8, .86, 1.1) * uB.y, s.a);
}`;
export function soft(F, draw, cam, r, dim) {
  if (!F.air.S5_SOFT) F.shader("S5_SOFT", SOFT);
  draw(F.P); F.g.clear(F.own); F.P.flush(F.own, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
  F.sky("S5_SOFT", { tex: F.own, b: [r, dim, 0, 0], blend: "over" });
}
export function lit(F, draw, cam, { key, edge = 760, deep = 1, gold = 1, far = [0.25, 1.25, 0.45], k = 1 }) {
  if (!F.air.S5_LIGHT) F.shader("S5_LIGHT", LIGHT);
  draw(F.P); F.g.clear(F.own); F.P.flush(F.own, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
  F.sky("S5_LIGHT", { tex: F.own, a: far, aa: gold, b: [key[0], key[1], edge, deep], k, blend: "over" });
}
const screen = (cam, [x, y]) => { const m = camera(cam); return [m[0] * x + m[3] * y + m[6], m[1] * x + m[4] * y + m[7]]; };
const man = (P, o) => { hairBack(P, o); robe(P); head(P, o); };
const aimed = (to, ang, k = 1) => { const c = Math.cos(ang) * k, s = Math.sin(ang) * k; return (x, y) => [to[0] + (x - TIP[0]) * c - (y - TIP[1]) * s, to[1] + (x - TIP[0]) * s + (y - TIP[1]) * c, k]; };
export const glint = (P, [x, y], r, col = [2.4, 2.6, 3]) => { if (r < 1) return; for (const [a, L] of [[0.1, r], [1.67, r * 0.7], [0.88, r * 0.3], [2.45, r * 0.3]]) { const c = Math.cos(a) * L, s = Math.sin(a) * L; P.line([[x - c, y - s], [x, y], [x + c, y + s]], [0, r * 0.11, 0], col, { wob: 0 }); } P.fill(oval(x, y, r * 0.11), { col, soft: r * 0.1, wob: 0 }); };
export function silk(P, pts, w, k = 1, t = 0, gold = false) {
  if (k <= 0 || w <= 0.05) return;
  const q = curve(pts, false), n = Math.max(2, Math.round(q.length * Math.min(1, k)));
  const path = q.slice(0, n).map(([x, y], i) => [x + 3 * Math.sin(i * 0.5 - t * 22), y + 3 * Math.cos(i * 0.43 - t * 19)]);
  P.line(path, [w, w * 4.4, w * 4.4], gold ? [0.75, 0.38, 0.05] : [0.2, 0.48, 1.3], { add: 1, soft: w * 3.4, wob: 0 });
  P.line(path, [w, w * 2.7, w * 2], gold ? "#6a2c04" : "#0b2c86", { wob: 0 });
  P.line(path, [w * 0.3, w * 1.5, w], gold ? [2.4, 1.6, 0.45] : [1.7, 2.2, 2.9], { wob: 0 });
  P.line(path, [0, w * 0.55, w * 0.4], [3.2, 3.2, 3], { wob: 0 });
  for (let i = 0; i < 14; i++) { const u = (hash(i) + t * 0.9) % 1, [x, y] = path[Math.floor(u * (n - 1))]; glint(P, [x + 7 * w * (hash(i + 4) - 0.5), y + 7 * w * (hash(i + 9) - 0.5)], w * (0.8 + 1.8 * hash(i + 2)) * Math.sin(3.14 * u), gold ? [3, 2.2, 1] : [2, 2.4, 3]); }
}
const bokeh = (P, t, list, col) => list.forEach(([x, y, r], i) => { P.fill(oval(x + 6 * Math.sin(t + i), y - 14 * t, r), { col, add: 1, soft: r * 0.5, wob: 0 }); });

// ---- A1: the temple. Eyes shut while the thread comes out, then they open on it ----------------------------------------------------
function temple(F, t) {
  const d = twos(t), pull = smooth(0.06, 0.34, t), open = 0.64 * smooth(0.2, 0.26, t);
  const o = { t: d, open, shut: t < 0.2, look: [-8, 0], yaw: -0.08, roll: -0.05 };
  const cam = { x: mix(578, 540, smooth(0, 0.4, t)), y: 208, zoom: 2.55 + 0.7 * t, roll: -0.12 };
  const root = [526, 172], tip = [mix(522, 424, pull), mix(176, 146, pull)];
  K.library(F, t, { pool: [200, 300], warm: 0.35, dim: 0.45, x: 380, zoom: 2.1 });
  F.cels((P) => bokeh(P, t, [[1180, 140, 40], [1110, 470, 64], [120, 120, 30], [990, 80, 18]], [0.22, 0.11, 0.02]));
  lit(F, (P) => { man(P, o); P.with(aimed(tip, -0.06, 0.44), () => wand(P)); }, cam, { key: screen(cam, tip), edge: 850, gold: 0, far: [0.3, 0.45, 1.1], k: 0.9 });
  F.cels((P) => {
    gleam(P, o);
    const sag = 50 * Math.sin(3.14 * Math.min(1, pull * 0.8));
    silk(P, [root, [mix(root[0], tip[0], 0.2) - 4, root[1] - sag * 0.8], [mix(root[0], tip[0], 0.55) + 8 * Math.sin(t * 20), root[1] - sag * 0.45], [mix(root[0], tip[0], 0.8), tip[1] - sag * 0.6], tip], 3.2 * smooth(0.02, 0.14, t) + 0.4, 1, t);
    P.fill(oval(...tip, 54), { col: [0.3, 0.6, 1.4], add: 1, soft: 52, wob: 0 });
    glint(P, tip, 34 + 8 * Math.sin(t * 40));
    glint(P, root, 56 * (1 - smooth(0.02, 0.3, t)) + 8);
    if (t > 0.22) glint(P, [697, 198], 46 * Math.exp(-(t - 0.22) * 9), [2, 2.6, 3]);
  }, cam);
  F.cels((P) => K.candle(P, 1210, 640, 2.4, [700, 300], t, { blur: 13, i: 2 }));
  motes(F, t, K.COLD, 20, cam);
  return { ...K.LOOK, bloom: 0.55, bars: 0.1, zoomBlur: 0.05 * Math.exp(-t * 14) };
}
// ---- A2: three glasses close, his face soft behind. The thread passes the two grey ones and plunges into the third ---------------
const GREY = [[742, 1.85], [1010, 1.6]];
function choose(F, t) {
  const b = t - 0.4, k = smooth(0, 0.22, b), full = smooth(0.2, 0.27, b), d = twos(t), push = smooth(0.18, 0.45, b);
  const cam = { x: mix(640, 566, push), y: mix(360, 388, push), zoom: 1 + 0.12 * push };
  const o = { t: d, open: 0.56, look: [-10, 4], yaw: -0.2, pitch: -0.03, roll: -0.07 }, hero = { x: mix(470, 452, push), y: 300, zoom: 1.75 + 0.1 * push };
  K.library(F, t, { pool: [320, 420], warm: 0.25 + 0.5 * full, dim: 0.42, x: 470, zoom: 1.9 });
  soft(F, (P) => { man(P, o); gleam(P, o); }, hero, 9 - 3 * full, 0.55 + 0.25 * full);
  F.cels((P) => bokeh(P, t, [[90, 110, 46], [560, 70, 24], [1190, 420, 58], [180, 330, 30]], [0.2, 0.11, 0.03]));
  const tip = [858, 312];
  F.cels((P) => {
    K.shelf(P, 556, -90, 1370);
    GREY.forEach(([x, s], i) => K.jar(P, x, 556, s, 0, t, { i: i + 3 }));
    K.jar(P, 322, 556, 2.75 + 0.18 * outBack(ramp(0.22, 0.34, b)), 0.1 + 0.9 * full, t, { i: 2 });
  }, cam);
  lit(F, (P) => P.with(aimed(tip, -2.3, 0.78), () => wand(P)), cam, { key: screen(cam, tip), edge: 1300, gold: 0, far: [0.3, 0.45, 1.1] });
  F.cels((P) => {
    silk(P, [tip, [920, 384], [824, 262], [744, 334], [560, 140], [338, 188], [316, 262], [326, 470]], 6.5, k, t);
    P.fill(oval(...tip, 56), { col: [0.3, 0.6, 1.4], add: 1, soft: 54, wob: 0 });
    glint(P, tip, 44);
    if (b > 0.21) {
      const a = b - 0.21, R = 90 + 720 * outCubic(a / 0.3), f = 1 - smooth(0.03, 0.28, a);
      for (let i = 0; i < 18; i++) { const g = (i + hash(i)) * 0.349, c = Math.cos(g), s = Math.sin(g), L = 260 + 520 * hash(i + 6); P.line([[322 + c * 165, 400 + s * 165], [322 + c * L, 400 + s * L]], [15 * f, 0], [0.7, 1.2, 2.4], { add: 0.6, wob: 0 }); }
      if (f > 0.02) P.line([...oval(322, 400, R, R, 40), [322 + R, 400]], 12 * f, [1.6, 2.2, 3], { wob: 0 });
      burst(P, a, 322, 360, 26, 620, [1.8, 2.2, 2.9], 8);
      glint(P, [278, 322], 110 * Math.exp(-a * 5));
    }
  }, cam);
  motes(F, t, K.COLD, 26, cam);
  return { ...K.LOOK, bloom: 0.55 + 0.3 * Math.exp(-Math.max(0, b - 0.22) * 9) * full, zoomBlur: 0.06 * Math.exp(-b * 18) };
}
// ---- the duel ----------------------------------------------------------------------------------------------------------------------
function ward(P, x, y, h, bulge, t, a = 1) {
  if (a <= 0.02) return;
  for (let j = 0; j < 5; j++) {
    const q = Array.from({ length: 29 }, (_, i) => { const u = i / 14 - 1, w = Math.sin(u * (5 + j) + t * 13 + j * 1.9) * (7 + 3 * j) * (1 - u * u * 0.6); return [x + bulge * (1 - u * u) * (1 - 0.14 * j) - bulge * 0.5 + w, y + u * h * (1 + 0.05 * j)]; });
    P.line(q, [0, 26 * a, 0], [0.7, 0.34, 0.04], { add: 1, soft: 18, wob: 0 });
    P.line(q, [0, (j ? 4 : 11) * a, 0], j % 2 ? [2.4, 1.6, 0.4] : [3, 2.5, 1.2], { wob: 0 });
  }
}
function books(P, age, x, y, n, seed) {
  if (age < 0) return;
  for (let i = 0; i < n; i++) {
    const a = -2.6 + 3.6 * hash(i + seed), v = 260 + 520 * hash(i + seed + 3), th = age * (3 + 6 * hash(i + seed + 5)) * (i % 2 ? 1 : -1), s = 16 + 26 * hash(i + seed + 7);
    const X = x + Math.cos(a) * v * outCubic(age), Y = y + Math.sin(a) * v * outCubic(age) + 180 * age * age;
    const at = (u, w) => [X + s * (u * Math.cos(th) - w * Math.sin(th)), Y + s * (u * Math.sin(th) + w * Math.cos(th)), 1];
    P.fill([at(-1, -0.7), at(1, -0.7), at(1, 0.7), at(-1, 0.7)], { col: ["#6a1c30", "#1c3466", "#5a3a18", "#41215c"][i % 4], ink: INK, inkW: 3 });
    P.line([at(-0.9, 0.5), at(0.95, 0.5)], 5, "#d8c8a0", { wob: 0 });
  }
}
function lunge(P, x, y, k) {
  if (k <= 0.02) return;
  for (let i = 0; i < 11; i++) {
    const v = (hash(i + 70) - 0.5) * 560, len = 400 + 600 * hash(i + 80), x0 = x + 80 + 200 * hash(i + 90);
    P.line([[x0, y + v * 0.5], [x0 + len * 0.45, y + v * 0.85], [x0 + len, y + v * 1.2]], [0, (18 + 46 * hash(i)) * k, 0], i % 3 ? "#0e0820" : [0.18, 0.5, 0.22], { a1: 0.85, soft: 5 });
  }
}
function duel(F, t) {
  const d = twos(t);
  const inn = ramp(0.85, HIT1, t) ** 1.7;
  const x = t < HIT1 ? mix(1400, 1120, inn) : t < 1.45 ? mix(1120, 1280, outCubic(ramp(HIT1, 1.42, t))) : t < HIT2 ? mix(1320, 1130, inCubic(ramp(1.5, HIT2, t))) : mix(1180, 1350, outCubic(ramp(HIT2, 2.1, t)));
  const y = t < HIT1 ? mix(350, 320, inn) : t < 1.45 ? mix(320, 180, outCubic(ramp(HIT1, 1.42, t))) : t < HIT2 ? mix(160, 310, ramp(1.45, HIT2, t)) : mix(290, 110, outCubic(ramp(HIT2, 2.1, t)));
  const s = t < HIT1 ? mix(0.72, 0.96, inn) : t < 1.45 ? 0.88 : t < HIT2 ? 1.02 : mix(1.0, 0.2, outCubic(ramp(HIT2, 2.1, t)));
  const flick = outBack(ramp(HIT1 - 0.11, HIT1, t)) * (1 - smooth(1.34, 1.45, t)), sweep = outBack(ramp(HIT2 - 0.11, HIT2 + 0.04, t));
  const a = t - 0.85, punch = t >= HIT1 ? 0.09 * Math.exp(-(t - HIT1) * 9) : 0;
  const cam = t < HIT2 - 0.3 ? { x: 858 - 20 * a, y: 282, zoom: 1.02 + 0.05 * a + punch, roll: 0.045 } : { x: mix(838, 872, sweep), y: mix(300, 284, sweep), zoom: mix(1, 0.93, sweep) + 0.05 * ramp(HIT2, 2.2, t), roll: mix(0.07, -0.05, sweep) };
  const o = { t: d, open: t < HIT1 - 0.1 ? 0.4 : t < HIT2 ? 0.5 : 0.7, look: [8, -1], yaw: 0.3 - 0.1 * sweep, pitch: 0.02, roll: 0.02 - 0.09 * sweep + 0.04 * flick };
  const ang = 0.34 * flick * (1 - sweep) + 0.86 * sweep, c = Math.cos(ang), n = Math.sin(ang), arm = (px, py) => [424 + (px - 424) * c - (py - 540) * n + 350 * sweep, 540 + (px - 424) * n + (py - 540) * c + 26 * sweep];
  const tip = arm(...TIP), after = t - HIT2;
  K.library(F, t, { x: mix(560, 760, (t - 0.85) / 1.35), y: 340, zoom: 1.1, pool: screen(cam, tip), warm: 0.55 + 0.35 * flick + 0.5 * sweep, dim: 0.72 });
  F.cels((P) => { lunge(P, x, y, t < HIT1 ? ramp(0.86, 1.0, t) : t < HIT2 ? smooth(1.5, 1.62, t) : 0, t); books(P, after, 1060, 260, 16, 40); }, cam);
  serpent(F, t, { x, y, s, gape: t < HIT1 ? 1 : t < HIT2 ? 0.6 + 0.4 * ramp(1.45, 1.6, t) : 0.5, lick: false }, {});
  lit(F, (P) => { man(P, o); P.with(arm, () => wand(P)); }, cam, { key: screen(cam, tip), edge: 690 - 40 * flick, far: [0.3, 1.5, 0.55], k: 0.55 + 0.25 * flick });
  F.cels((P) => { gleam(P, o); P.with(arm, () => spark(P, { t, glow: 0.55 + 0.3 * flick + 0.45 * sweep * Math.exp(-Math.max(0, after) * 3) })); }, cam);
  const from = screen(cam, tip);
  F.cels((P) => {
    if (t >= HIT1 - 0.07 && t < 1.46) {
      const k = outBack(ramp(HIT1 - 0.07, HIT1 + 0.02, t)), f = 1 - smooth(1.32, 1.46, t);
      silk(P, [from, [mix(from[0], 780, 0.4), from[1] - 50], [mix(from[0], 780, 0.8), 170], [800, 260]], 3.4 * f, k, t, true);
      ward(P, 806, 312, 210 * k, 100, t, f);
      burst(P, t - HIT1, 830, 310, 26, 640, [0.5, 2, 0.8], 3);
      burst(P, t - HIT1, 820, 310, 18, 520, [2.4, 1.7, 0.5], 13);
      glint(P, [810, 312], 230 * Math.exp(-Math.abs(t - HIT1) * 11), [3, 2.6, 1.6]);
    }
    if (t >= HIT2 - 0.09) {
      const k = outCubic(ramp(HIT2 - 0.09, HIT2 + 0.03, t)), f = 1 - smooth(1.9, 2.25, t), grow = ramp(HIT2, 2.2, t);
      const arc = Array.from({ length: 24 }, (_, i) => { const g = mix(-1.25, 1.05, (i / 23) * k); return [430 + 60 * grow + 510 * Math.cos(g), 350 + 460 * Math.sin(g)]; });
      P.line(arc, [0, 60 * f, 90 * f, 0], [0.7, 0.34, 0.04], { add: 1, soft: 40, wob: 0 });
      P.line(arc, [0, 16 * f, 44 * f, 0], [2.6, 1.7, 0.4], { wob: 0 });
      P.line(arc, [0, 4 * f, 19 * f, 0], [3.2, 3, 2.2], { wob: 0 });
      ward(P, 880 + 110 * grow, 320, 330 * k, 130, t, 0.3 + 0.55 * f);
      for (let i = 0; i < 9; i++) { const y1 = -60 + 74 * i, u = outCubic(ramp(HIT2 + 0.012 * i, HIT2 + 0.2 + 0.012 * i, t)); silk(P, [from, [mix(from[0], 1360, 0.4), mix(from[1], y1, 0.25) + 40 * Math.sin(i + t * 9)], [mix(from[0], 1360, 0.72), mix(from[1], y1, 0.75)], [1360, y1]], 2.3 * f, u, t + i, true); }
      for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, g = grow * 1.3 - u; if (g > 0 && g < 0.8) P.fill(oval(mix(900, 1220, u) + 70 * (hash(i) - 0.5), mix(330, 130, u) + 90 * (hash(i + 2) - 0.5), 30 + 56 * g, 22 + 44 * g), { col: i % 4 ? "#0d081e" : "#1f4a34", a1: 0.8 * (1 - g / 0.8), soft: 26, wob: 12 }); }
      slash(P, after, 810, 310, -1.2, 1100, 18, [2.4, 1.6, 0.4]);
      burst(P, after, 960, 270, 40, 980, "#140c28", 21);
      burst(P, after, 880, 300, 30, 760, [0.45, 1.7, 0.7], 31);
      burst(P, after, 860, 320, 30, 900, [2.6, 1.8, 0.5], 51);
      for (let i = 0; i < 26 && after >= 0; i++) { const u = (hash(i + 3) + after * (0.4 + hash(i + 5))) % 1; glint(P, [800 + 420 * hash(i) + 90 * u, 40 + 560 * hash(i + 1) - 60 * u], (5 + 15 * hash(i + 2)) * Math.sin(3.14 * u), [3, 2.3, 1]); }
    }
  });
  motes(F, t, K.GOLD, 34, cam);
  F.cels((P) => { K.candle(P, 66, 660, 2.2, [mix(560, -200, smooth(HIT2, HIT2 + 0.1, t)), 300], t, { blur: 11, i: 3 }); K.candle(P, 1226, 690, 1.7, [mix(900, 1500, smooth(HIT1, HIT1 + 0.1, t)), 300], t, { blur: 9, i: 5 }); });
  const near = (h, k) => Math.max(0, 1 - Math.abs(t - h) * k);
  return { ...K.LOOK, bloom: 0.4, knee: 0.98, zoomBlur: 0.1 * near(1.1, 9) + 0.1 * near(1.67, 9) + 0.05 * Math.exp(-a * 16), zoomAt: [0.68, 0.55] };
}
// ---- B0: from behind him. His hat and hair a black shape on the left, the jaws open over it, only the wand's point comes up ----------
const GREEN = [0.45, 1.9, 0.7];
function behind(F, t) {
  const k = ramp(0.85, HIT1, t), lunge_ = inCubic(k), up = outBack(ramp(1.05, 1.13, t)), sway = 6 * Math.sin(t * 9);
  const cam = { x: 640 + 24 * k, y: 352 - 8 * k, zoom: 1.02 + 0.07 * k, roll: 0.02 - 0.03 * k };
  K.library(F, t, { x: 760, y: 350, zoom: 1.35, pool: [860, 430], warm: 0.1, dim: 0.5 });
  const s = mix(1.28, 1.56, lunge_), cx = mix(940, 868, lunge_), cy = mix(232, 262, lunge_), c = Math.cos(-0.27), n = Math.sin(-0.27);
  const jaws = (u, v) => [cx + s * (u * c - v * n), cy + s * (u * n + v * c), s];
  F.cels((P) => {
    P.fill(oval(820, 420, 420, 320), { col: [0.03, 0.14, 0.06], add: 1, soft: 300, wob: 0 });
    P.line([[1400, 80], [1240, 120], [1090, 230], [1100, 420], [1240, 640], [1340, 800]].map(([x, y]) => [x + sway, y]), [150, 190, 210, 190, 170, 150], "#07040e");
    P.with(jaws, () => {
      headSerpent(P, t, 1);
      P.line([[-330, -38], [-286, -76], [-200, -100], [-100, -142], [30, -184], [96, -176]], [2, 6, 5, 8, 9, 5], GREEN.map((v) => v * 0.6), { wob: 0 });
      P.fill(oval(-70, 130, 130, 90), { col: "#000000", a1: 0.92, soft: 70, wob: 0 });
    });
  }, cam);
  const man_ = (x, y) => [268 + (x - 640) * 1.2, 318 + (y - 150) * 1.2 + 10 * lunge_, 1.2];
  // drawn twice: in green a little up and right, then in black, which leaves one unbroken lit edge
  const him = (P, col) => {
    const D = flat(P, col);
    P.line([[264, 376], [276, 500], [296, 790]], [250, 400, 540], col);
    [[[196, 350], [20, 690], 120, 40], [[240, 370], [130, 790], 150, 30], [[300, 380], [300, 800], 170, -10], [[336, 360], [450, 760], 140, -40], [[350, 330], [520, 600], 90, -44], [[180, 330], [44, 510], 70, 30]].forEach(([a, b, w, bend], i) => lock(D, [a, b, w, bend], { t, i: i + 30, wind: 1.6 }));
    P.with(man_, () => hat(D, { t }));
  };
  F.cels((P) => {
    P.fill(oval(300, 190, 380, 330), { col: [0.03, 0.17, 0.08], add: 1, soft: 250, wob: 0 });
    P.with((x, y) => [x + 9, y - 5], () => him(P, GREEN.map((v) => v * 0.8)));
    him(P, "#030208");
    for (const [a, b, c] of [[[236, 384], [190, 560], [130, 720]], [[300, 374], [318, 540], [300, 730]], [[344, 384], [400, 520], [446, 690]]]) P.line([a, b, c], [0, 5, 0], [0.12, 0.45, 0.3], { wob: 0 });
    P.with(man_, () => {
      P.line([[500, 172], [568, 140], [640, 130], [712, 140], [780, 170]], [2, 5, 7, 5, 2], GREEN, { wob: 0 });
      P.line([[640, 102], [714, 112], [778, 146], [782, 172]], [2, 4, 7, 4], GREEN.map((v) => v * 0.6), { wob: 0 });
    });
  }, cam);
  if (t >= 1.05) F.cels((P) => {
    const x = 786, y = mix(700, 442, up);
    P.line([[x - 250, y + 236], [x - 110, y + 100], [x, y]], [20, 11, 4], "#1b0f08");
    P.line([[x - 250, y + 230], [x - 110, y + 96], [x, y]], [3, 3, 2], "#c9a06a", { wob: 0 });
    P.fill(oval(x, y, 58), { col: [0.9, 0.5, 0.08], add: 1, soft: 58, wob: 0 });
    glint(P, [x, y], 46 + 26 * Math.exp(-Math.max(0, t - 1.12) * 12), [3, 2.3, 0.9]);
    P.fill(oval(x, y, 10), { col: [3.2, 3, 2.2], soft: 3, wob: 0 });
  }, cam);
  motes(F, t, [0.5, 1.6, 0.8], 24, cam);
  return { ...K.LOOK, bloom: 0.45, vig: 0.5, zoomBlur: 0.09 * Math.max(0, 1 - Math.abs(t - 1.17) * 14) + 0.05 * Math.exp(-(t - 0.85) * 16), zoomAt: [0.66, 0.55] };
}
function breath(F, t) {
  const a = t - 1.45, o = { t: twos(t), open: mix(0.3, 0.78, smooth(0.08, 0.15, a)), look: [5, 0], yaw: 0.12, roll: -0.05, pitch: 0.03 };
  const cam = { x: 642 + 22 * a, y: 222, zoom: 3.1 + 0.9 * a, roll: -0.08 }, eye = [580, 204];
  K.library(F, t, { x: 820, zoom: 2, pool: [180, 420], warm: 0.6, dim: 0.4 });
  F.cels((P) => { for (let i = 0; i < 16; i++) { const y = 40 + 46 * i + 20 * hash(i), u = (hash(i + 4) + a * 5) % 1; P.line([[1400 - 1500 * u, y], [1800 - 1500 * u, y - 30]], [0, 9 * hash(i + 1), 0], [0.25, 0.7, 0.35], { add: 1, wob: 0 }); } });
  lit(F, (P) => man(P, o), cam, { key: screen(cam, [420, 330]), edge: 720, far: [0.3, 1.7, 0.6], k: 1.25 });
  F.cels((P) => {
    gleam(P, o);
    if (a > 0.11) { const g = Math.exp(-(a - 0.11) * 8); glint(P, eye, 80 * g, [1.6, 2.5, 3]); glint(P, [708, 204], 60 * g, [1.6, 2.5, 3]); }
  }, cam);
  motes(F, t, K.GOLD, 16, cam);
  return { ...K.LOOK, bars: 0.14, zoomBlur: 0.05 * Math.exp(-a * 14) };
}
export const shot5 = (F, t) => (t < 0.4 ? temple(F, t) : t < 0.85 ? choose(F, t) : t < HIT1 - 1e-4 ? behind(F, t) : t >= 1.45 && t < HIT2 - 0.11 ? breath(F, t) : duel(F, t));

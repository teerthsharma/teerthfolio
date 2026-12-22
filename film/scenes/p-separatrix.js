// PLUMB. The pup's plumb line drops, the hero is painted up off the dock, and a rust SMEAR blurs everything near the threshold.
// The line runs time back to zero and every point has to stand on one side or be refused. Then the pup is back.
import { FOOT, GOLD, INK, LIME, MAG, TWIST, figure, framing, hand, handPoint, head, plumbLine, silhouette, thumb } from "../cast/plumb.js";
import { SKIN } from "../cast/plumb-body.js";
import { arena, colossus, colossusHands, SKY_GLSL, STONE } from "../cast/plumb-world.js";
import { smear, smearHalf } from "../cast/plumb-smear.js";
import { tube } from "../cast/plumb-body.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [645, 612]; // where the pup's belly meets the snow in the plates
const HITS = [[0.958, 10], [2.875, 7], [6.333, 30, 0.22], [7.75, 40, 0.28], [10.0, 16], [10.875, 9], [11.083, 9], [11.292, 9], [11.5, 9], [11.708, 14], [11.917, 12], [12.625, 12], [12.875, 12], [13.125, 14], [13.375, 26], [13.625, 14], [13.875, 18], [14.958, 36, 0.3], [16.208, 14]];

// a flash or a negative of exactly n frames
const on = (t, t0, n) => (t >= t0 - 1e-4 && t < t0 + n / fps - 1e-4 ? 1 : 0);
// the camera that shows sheet point (cx, cy) at screen (sx, sy), scaled by s
const at = (cx, cy, sx, sy, s, roll = 0) => ({ x: cx - (sx - 640) / s, y: cy - (sy - 360) / s, zoom: s, roll });
const gold = (F, t, cam = {}, k = 1) => F.sky("NOUGHT", { t, a: "#fff04a", b: "#f26a12", k, ...cam });
const violet = (F, t, cam = {}, k = 1) => F.sky("NOUGHT", { t, a: "#8d37e8", b: "#210850", k, ...cam });
const speed = (F, t, x, y, a = "#ffffff", aa = 0.8, inner = 0.35) => F.sky("SPEED", { t, a, aa, b: [x, y, inner, 0], blend: "over" });
const full = (P, col, o = {}) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col, wob: 0, ...o });
const rect = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const ngon = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// a painter that redraws whatever it is handed in another way
const through = (P, fill, line) => ({ with: (f, d) => P.with(f, d), fill: (p, o = {}) => fill(p, o), line: (p, w, c, o = {}) => line(p, w, c, o) });
// the hero not yet painted: cream, with its own drawing left on it in amber
const sketch = (P) => through(P, (p, o) => { if (!o.add) P.fill(p, { clip: o.clip, z: o.z, col: "#fff6d8", ink: "#b4611a", inkW: o.inkW ? 5 : 0, wob: 0 }); }, (p, w, c, o = {}) => { if (!o.add) P.line(p, w, "#b4611a", o); });
// one flat ink, for the impact drawings
const mono = (P, ink, paper) => through(P, (p, o) => { if (!o.add) P.fill(p, { clip: o.clip, col: Array.isArray(o.col) || o.col === "#f6e9b8" ? paper : ink, ink: paper, inkW: o.inkW ? 5 : 0, wob: o.wob }); }, () => {});
// cut in two down a jagged line at x = cx, the halves thrown apart and tipped
function halves(P, cx, cy, apart, tilt, draw) {
  for (const s of [-1, 1]) P.with((x, y) => {
    const at2 = cx + 24 * Math.sin(y * 0.055), X = s < 0 ? Math.min(x, at2) : Math.max(x, at2), c = Math.cos(s * tilt), n = Math.sin(s * tilt);
    return [cx + (X - cx) * c - (y - cy) * n + s * apart, cy + (X - cx) * n + (y - cy) * c];
  }, draw);
}
// the hero's acting, in its own figure space
// (the hands arrive with the body: a late hand folds back into the shoulder on a fast swing)
const hero_ = (t, keys, o = {}) => act(t, { x: 640, foot: FOOT, top: -30, snap: 3.6, lag: 0.05, keys, ...o });
// the arm's path at its fastest: a crescent from one fingertip to the other, bowed through c
function sweep(P, a, b, c, w, a1 = 1) {
  const q = (u, k) => [mix(mix(a[0], c[0], u), mix(c[0], b[0], u), u), mix(mix(a[1], c[1], u), mix(c[1], b[1], u), u) + k * w * Math.sin(Math.PI * u ** 0.8), k ? 0 : 1];
  const us = [0, 0.2, 0.4, 0.6, 0.8, 1];
  P.fill([...us.map((u) => q(u, -0.5)), ...us.reverse().map((u) => q(u, 0.5))], { col: SKIN.light, col2: MAG.base, grad: [...b, ...a], ink: INK, inkW: a1 < 1 ? 0 : 5, a1, wob: 0 });
  for (const k of [-0.22, 0.12, 0.34]) P.line([0.05, 0.35, 0.65, 0.95].map((u) => q(u, k).slice(0, 2)), [0, w * 0.09, 0], "#fff6d8", { wob: 0, a1 });
}
const place = (sx, sy, k, cx = 640, cy = 320, roll = 0) => (x, y) => { const c = Math.cos(roll) * k, n = Math.sin(roll) * k; return [sx + (x - cx) * c - (y - cy) * n, sy + (x - cx) * n + (y - cy) * c]; };

// the captured dock with the pup lifted out of it (uK 1): its own snow and mat are dragged across the place it lay
const CLEAN = `
uniform sampler2D uTex;
vec3 at(vec2 p) { return texture(uTex, vec2(p.x / 1280., 1. - p.y / 720.)).rgb; }
void main() {
  vec2 p = sheet(), q = (p - vec2(637, 558)) / vec2(98, 80);
  float m = uK * (1. - smoothstep(.9, 1.04, pow(pow(abs(q.x), 3.) + pow(abs(q.y), 3.), 1. / 3.)));
  vec3 c = mix(at(p), at(vec2(p.y < 559. ? 540. + .02 * p.x : p.x + 176., p.y)), m);
  float n = fbm9(p * .008 + vec2(0., uT * .5)), l = dot(c, vec3(.3, .59, .11));
  float k = smoothstep(1.15 - uA.a * 1.5, 1.45 - uA.a * 1.5, length((p - uB.xy) / 700.) + .55 * n);
  o = vec4(mix(c, uA.rgb * (.08 + .75 * l * l + .35 * n * n), k * step(.001, uA.a)), 1);
}`;

// ---- time running back: rings closing on the centre, ticks turning the wrong way
const ZERO = `
void main() {
  vec2 p = sheet() - uB.xy; float r = length(p * vec2(1., 1.04)), a = atan(p.y, p.x);
  float ring = smoothstep(.93, 1., sin(r * .045 + uT * 16.)) * smoothstep(120., 300., r);
  float tick = smoothstep(.55, .8, sin(a * 60. + uT * 5.)) * step(.82, fract(r / 130. + uT * 1.6)) * smoothstep(180., 360., r);
  float sw = smoothstep(.6, .95, sin(a * 3. + r * .012 + uT * 7.)) * smoothstep(200., 700., r) * .35;
  float l = clamp(ring * .65 + tick + sw, 0., 1.) * uK;
  o = vec4(uA.rgb * l, l * .8);
}`;

// ---- the threshold floor: violet stone on one side, gold sand on the other, the rounding band hatched between
// uB: vanishing x, horizon y, glow of the line, how sure the band is
const FLOOR = `
void main() {
  vec2 p = sheet(); float d = p.y - uB.y; if (d < 0.) discard;
  float Z = uA.a / (d + .5), X = (p.x - uB.x) * Z / 520.;
  float side = step(0., X), n = fbm(vec2(X * 2.3, Z * 2.3)), far = smoothstep(9., 3., Z);
  vec3 col = mix(vec3(.42, .2, .76), vec3(1., .76, .16), side);
  vec3 dk = mix(vec3(.19, .07, .46), vec3(.82, .36, .14), side);
  col = mix(col, dk, smoothstep(.5, .53, fbm9(vec2(X * .8, Z * .9) + 4.) ));
  float row = floor(Z * 1.5);
  vec2 g = vec2(fract(X * .9 + .5 * mod(row, 2.)), fract(Z * 1.5));
  float joint = max(1. - smoothstep(.012, .03, g.x), 1. - smoothstep(.03, .07, g.y));
  col = mix(col, vec3(.08, .02, .14), joint * far * .85);
  float hatch = smoothstep(.55, .8, abs(sin((p.x + p.y * 1.4) * .2))) * smoothstep(.45, .7, n);
  col = mix(col, dk * .5, hatch * .55 * far);
  float band = 1. - smoothstep(.29, .31, abs(X));
  float st = smoothstep(.2, .5, sin((p.x - p.y * 1.2) * .16 + uT * 6.));
  col = mix(col, mix(col * .45, vec3(.93, .1, .55), st), band * .75 * uB.w);
  col = mix(col, vec3(.08, .02, .14), (1. - smoothstep(.0, .012, abs(abs(X) - .3))) * uB.w);
  float e = abs(X) * 520. / Z;
  col += vec3(.8, .55, .1) * exp(-e / (26. + 40. / Z)) * uB.z;
  col = mix(col, vec3(.08, .02, .14), 1. - smoothstep(9., 11., e));
  col = mix(col, vec3(2.2, 1.9, .9), 1. - smoothstep(4., 5.5, e));
  col = mix(col, mix(vec3(.6, .36, .9), vec3(1., .84, .3), side), smoothstep(5., 14., Z) * .7);
  col = mix(col, vec3(.08, .02, .14), 1. - smoothstep(3., 5., d));
  col *= .9 + .2 * fbm(p * vec2(.4, .14));
  o = vec4(col, 1);
}`;

export async function load(F) {
  F.shader("NOUGHT", SKY_GLSL);
  F.shader("CLEAN", CLEAN);
  F.shader("ZERO", ZERO);
  F.shader("FLOOR", FLOOR);
  await F.loadPlates("p-separatrix");
}

// ---- the points -----------------------------------------------------------------------------------------------------------------
const GEM = {
  raw: ["#fdf6e6", "#b9a7c9"], left: ["#e4ff52", "#5f9a0c"], right: ["#8a4cff", "#2a0d78"], no: ["#ff5ab0", "#8c0858"],
};
// a standing crystal: base at (x, y), half-width r
function gem(P, x, y, r, kind, o = {}) {
  const [lit, dark] = GEM[kind], top = y - 2.7 * r, ink = Math.max(1.8, r * 0.11), a1 = o.a1 ?? 1;
  if (!o.ghost) P.fill(ngon(x + r * 0.7, y + 2, r * 1.5, r * 0.34, 12), { col: "#170528", a1: 0.6 });
  const q = [[x, top, 1], [x + r, y - 1.6 * r, 1], [x + r * 0.55, y - 0.2 * r, 1], [x, y + 0.1 * r, 1], [x - r * 0.55, y - 0.2 * r, 1], [x - r, y - 1.6 * r, 1]];
  P.fill(q, { col: lit, ink: INK, inkW: o.ghost ? 0 : ink, rim: "#fffbe0", rimW: r * 0.2, a1, wob: 0.3 });
  P.fill([[x, top, 1], [x + r, y - 1.6 * r, 1], [x + r * 0.55, y - 0.2 * r, 1], [x, y + 0.1 * r, 1], [x + r * 0.12, y - 1.5 * r, 1]], { col: dark, clip: q, a1, wob: 0 });
  if (!o.ghost) P.line([[x - r * 0.62, y - 1.62 * r], [x - r * 0.12, y - 2.3 * r]], [0, r * 0.18, 0], "#ffffff");
}
// refused: the crystal stays upright and whole, bound by two crossed chains
function chained(P, x, y, r, k) {
  if (r < 2) return;
  gem(P, x, y, r * 1.25, "no");
  for (const d of [-1, 1]) for (let i = 0; i < 7; i++) {
    const u = (i - 3) / 3, cx = x + u * 2.7 * r * k, cy = y - 1.05 * r + d * u * 1.25 * r * k, a = Math.atan2(d * 1.25, 2.7), c = Math.cos(a), n = Math.sin(a), rx = 0.62 * r, ry = (i % 2 ? 0.16 : 0.38) * r;
    const q = ngon(0, 0, rx, ry, 10).map(([u2, v]) => [cx + u2 * c - v * n, cy + u2 * n + v * c]);
    q.push(q[0]);
    for (const [col, w] of [[INK, 0.34], ["#ff2f9a", 0.17]]) P.line(q, [w * r, w * r], col, { wob: 0 });
  }
}
// the call lands on the floor: a flash and a crack that stays
function verdict(P, age, x, y, r, refused, seed) {
  if (age < 0) return;
  const g = outCubic(age / 0.08);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.2832 + hash(seed + i), L = r * (2 + 1.6 * hash(seed * 7 + i)) * g, m = [x + L * 0.55 * Math.cos(a + 0.35), y + L * 0.18 * Math.sin(a + 0.35)];
    P.line([[x, y, 1], [m[0], m[1], 1], [x + L * Math.cos(a), y + L * 0.32 * Math.sin(a), 1]], [r * 0.16, r * 0.1, 0], INK);
  }
  if (age < 0.16) P.fill(ngon(x, y - r, r * (2 + 14 * age), r * (1.2 + 6 * age), 16), { col: refused ? [2, 0.4, 1.2] : [2, 1.9, 1.3], add: 1, soft: r * 1.6, a1: 1 - age * 6, wob: 0 });
}
// [X from the line, depth Z, time called]. Inside the band |X| < 0.3 a point is refused
const POINTS = [[-1.9, 4.6], [1.4, 4.2], [-0.95, 3.7], [0.72, 3.5], [0.12, 4.4], [-1.25, 2.75], [1.55, 2.7], [-0.55, 2.3], [0.62, 2.15], [-0.14, 2.25], [-1.15, 1.75], [1.1, 1.62], [-0.78, 1.45], [0.17, 1.3], [0.74, 1.22], [-2.4, 3.3], [2.5, 3.4]];
// point 13 is the one refused in front of the lens, after the hero's look
const called = (i) => (i === 13 ? 11.917 : 10.875 + [0, 1, 2, 3, 6, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 2.5, 5.5][i] * 0.062);
function points(P, t, vx, hz, K = 620, pop = Infinity) {
  const d = twos(t, 24);
  POINTS.map((p, i) => [...p, i]).sort((a, b) => b[1] - a[1]).forEach(([X, Z, i]) => {
    const refused = Math.abs(X) < 0.3, c = called(i), judged = t > 10, k = judged ? outBack(ramp(c, c + 0.16, d)) : outCubic((d - c) / 0.22), r = (K > 500 ? 66 : 46) / Z;
    const x0 = refused ? X : Math.sign(X) * (judged ? 0.05 + 0.16 * hash(i) : 0.34 + 0.2 * hash(i)) + (judged ? 0.05 : 0.1) * Math.sin(d * 17 + i) * (d < c), bob = d > c + 0.3 ? Math.sin(d * 5 + i * 1.7) * 9 / Z : 0;
    const wx = mix(x0, X, k), sx = vx + (520 * wx) / Z, hop = refused ? 0 : Math.sin(Math.PI * ramp(c, c + 0.22, d)) * 230 / Z, sy = hz + K / Z - hop - bob;
    if (d < c) for (const s of [-1, 1]) gem(P, sx + s * (60 / Z) * (1 + Math.sin(d * 23 + i * s)), sy, r, "raw", { a1: 0.34, ghost: true });
    // at pop a refused point sinks through the floor and breaks
    const out = refused && pop < dur ? ramp(pop + 0.08 * (i % 4), pop + 0.08 * (i % 4) + 0.25, d) : 0;
    if (judged && out <= 0) verdict(P, d - c - (refused ? 0 : 0.12), sx, hz + K / Z, r, refused, i);
    const kind = d < c ? "raw" : refused ? "no" : X < 0 ? "left" : "right", fly = judged && !refused ? ramp(c, c + 0.22, d) : 0;
    if (refused && judged && d >= c) { if (out < 1) chained(P, sx, sy, r * (1 - out), outBack(ramp(c, c + 0.16, d))); burst(P, d - c, sx, sy - r, 16, 120 + 300 / Z, "#ff5ab0", i + 3); }
    else if (fly > 0 && fly < 1) {
      // hurled: it tumbles over to its side, dragging a streak back to the line
      const a = Math.sign(X) * fly * 6.2832, cs = Math.cos(a), sn = Math.sin(a), my = sy - 1.4 * r;
      P.line([[vx, hz + K / Z - 2 * r], [mix(vx, sx, 0.55), sy - hop * 0.5 - 2.5 * r], [sx, my]], [0, r * 0.9, r * 0.5], GEM[kind][0], { a1: 0.8 });
      P.with((px, py) => [sx + (px - sx) * cs - (py - my) * sn, my + (px - sx) * sn + (py - my) * cs], () => gem(P, sx, sy, r, kind));
    } else if (out < 1) gem(P, sx, sy + 1.4 * r * out, r * (1 - out), kind);
    if (out > 0) burst(P, d - pop - 0.08 * (i % 4), sx, sy - r, 14, 90 + 260 / Z, "#ff5ab0", i);
    if (!refused) {
      const age = d - c - 0.2;
      if (age > 0 && age < 0.3) P.line(ngon(sx, sy, r * (1.5 + 5 * age), r * (0.45 + 1.6 * age)).concat([[sx + r * (1.5 + 5 * age), sy]]), [4 * (1 - age * 3), 4 * (1 - age * 3)], "#fffbe0");
    }
  });
}
// the proof, as a place: the arena floor, its line, the crystals on it and the cord that hangs over it
function court(F, t, { vx, hz, sure = 1, glow = 1, sky = gold, cam = {}, pop, draw }) {
  sky(F, t, cam);
  F.cels((P) => arena(P, { y: hz + 18, tone: "violet" }), cam);
  F.sky("FLOOR", { t, aa: 620, b: [vx, hz, glow, sure], blend: "over", ...cam });
  F.cels((P) => {
    points(P, t, vx, hz, 620, pop);
    const Z = 2.62, y = hz + 620 / Z;
    plumbLine(P, vx, -120, y + 120 - 102 * 0.55, { size: 0.55, halo: 0.6 });
    draw?.(P);
  }, cam);
}

// ---- the light the pup comes back from: drawn shapes, the hero's outline, then a crestless barrel, then the pup's own ----------
const LIT = { col: [1.35, 1.27, 0.98], ink: "#b4611a", inkW: 5, wob: 1.5 };
function glowing(P, shapes, a1) {
  for (const q of shapes) P.fill(q, { col: [1.5, 1.2, 0.35], add: 1, soft: 70, a1: 0.4 * a1, wob: 0 });
  for (const q of shapes) {
    const xs = q.map((p) => p[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    P.fill(q, { ...LIT, a1 });
    P.fill(rect(mid + 0.18 * (Math.max(...xs) - mid), -2000, mid + 2000, 3000), { clip: q, col: "#eea23a", a1: 0.6 * a1, wob: 0 });
  }
}
// stage 1: an egg of a body with a rounder head in it, flippers out, no crest, no coat
function barrelSeal(P, x, y, k) {
  const at = (q) => q.map(([u, v, c]) => [x + u * k, y + v * k, c]);
  glowing(P, [
    at([[-60, -8], [-118, 2, 1], [-84, -18, 1], [-96, -34, 1], [-54, -34]]), at([[60, -8], [118, 2, 1], [84, -18, 1], [96, -34, 1], [54, -34]]),
    at([[-52, -96], [-96, -52, 1], [-58, -62]]), at([[52, -96], [96, -52, 1], [58, -62]]),
    at([[0, -186], [38, -170], [50, -132], [46, -112], [70, -70], [66, -24], [30, -2], [-30, -2], [-66, -24], [-70, -70], [-46, -112], [-50, -132], [-38, -170]]),
  ], 1);
  for (const m of [-1, 1]) P.line(at([[m * 8, -144], [m * 18, -137], [m * 30, -145]]), [2, 5, 2], "#e0901c");
  P.line(at([[-30, -110], [0, -100], [30, -110]]), [0, 4, 0], "#e0901c");
}
// what is left of the crest as the light goes down: the same level top, smaller
const flatTop = (P, x, y, k) => { const at = ([u, v, c]) => [x + u * k, y + v * k, c]; glowing(P, [[[-34, 12, 1], [-52, -44, 1], [56, -56, 1], [34, 12, 1], [18, -2, 1], [4, 14, 1], [-10, -2, 1], [-22, 12, 1]].map(at)], 1); for (const u of [-24, -2, 20]) P.line([[u * 0.6, 0], [u * 1.4, -46]].map(at), [6 * k, 0], "#c9781a"); };
// stage 2: the lying pup, where the plate has it
function pupOutline(P, a1) {
  glowing(P, [
    [[622, 548], [590, 556], [568, 566, 1], [596, 567], [626, 566]], [[668, 562], [686, 578], [694, 606, 1], [676, 598], [660, 580]],
    ngon(648, 560, 46, 30, 18), ngon(652, 526, 47, 44, 20),
  ], a1);
  for (const x of [628, 676]) P.line([[x - 10, 522], [x, 529], [x + 10, 522]], [1.5, 4, 1.5], "#e0901c", { a1 });
  P.line([[640, 540], [646, 546], [652, 541], [658, 546], [664, 540]], [1.5, 3, 3, 3, 1.5], "#e0901c", { a1 });
}
// rays of gold shards flung from a point
function shards(P, age, x, y, n, seed = 0, size = 1) {
  if (age < 0 || age > 1.1) return;
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, v = 260 + 620 * hash(i + seed + 9), d = v * outCubic(age * 0.9), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.75 + 220 * age * age, r = size * (8 + 30 * hash(i + seed + 5) ** 2) * (1 - ramp(0.25, 1.1, age)), th = a + age * 7 * (hash(i) - 0.5);
    if (r > 1) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.4 * Math.cos(th + 1.6), Y + r * 0.4 * Math.sin(th + 1.6), 1], [X - r * Math.cos(th), Y - r * Math.sin(th), 1], [X + r * 0.3 * Math.cos(th - 1.7), Y + r * 0.3 * Math.sin(th - 1.7), 1]], { col: GOLD.lit, col2: i % 3 ? "#f2167f" : "#7a3fd0", grad: [X - r, Y - r, X + r, Y + r], hard: 0.9, ink: INK, inkW: 2.4, wob: 0 });
  }
}
function rock(P, x, y, r, a, S) {
  const tall = 0.65 + 0.9 * hash(r);
  const q = [[-1.15, 0.2], [-0.6, -0.6], [-0.2, -1.05], [0.5, -0.65], [1, -0.55], [1.15, 0.3], [0.35, 0.75], [-0.55, 0.6]].map(([u, w]) => [u, w * tall]).map(([u, v]) => [x + r * (u * Math.cos(a) - v * Math.sin(a)), y + r * (u * Math.sin(a) + v * Math.cos(a)), 1]);
  P.fill(q, { col: S.stone, ink: INK, inkW: Math.max(2, r * 0.09), shade: S.shade, shadeW: r * 0.5, light: [-0.6, -0.8], rim: S.lit, rimW: r * 0.16, tex: 0.5, wob: 0.3 });
}
// spilt paint: ragged, glossy, dragged out sideways
function wet(P, x, y, w, seed) {
  const q = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.2832, k = 0.7 + 0.55 * hash(i + seed); return [x + w * k * Math.cos(a), y + w * 0.1 * k * Math.sin(a)]; });
  P.fill(q, { col: "#a8431c", col2: "#24090c", grad: [x, y - 20, x, y + 34], hard: 0.6, jag: 20, ink: INK, inkW: 4, tex: 0.5 });
  for (let i = 0; i < 12; i++) { const u = hash(i + seed + 5) - 0.5, v = y + 30 * (hash(i + seed + 9) - 0.5); P.line([[x + u * w * 1.7, v], [x + u * w * 2.3 + 40, v + 2]], [0, 4 + 7 * hash(i), 0], ["#e8782a", "#b9a046", "#f6e9b8"][i % 3]); }
}
// the blows, alternately from the far shoulder (the high ones) and the near one (the low ones), so the sleeves never cross
const HIT = [[800, 250], [900, 500], [1000, 230], [760, 520], [860, 300], [1050, 460], [790, 200], [960, 540], [970, 320], [830, 450]];
const hitAt = (j) => 13.417 + j * 0.068;
const SHOULDER = [[430, 500], [285, 640]];
// the latest blow struck by t, or -1
const struck = (t) => Math.min(HIT.length - 1, Math.floor((t - hitAt(0) + 1e-4) / 0.068));
function punches(P, t, far) {
  const [sx, sy] = SHOULDER[far ? 0 : 1], parity = far ? 0 : 1, now = struck(t + 0.04);
  // where the arm has already been: thin tapered wedges, going stale
  for (let j = parity; j <= now - 2; j += 2) {
    const age = t - hitAt(j); if (age > 0.3) continue;
    const [x, y] = HIT[j], l = Math.hypot(x - sx, y - sy), nx = -(y - sy) / l, ny = (x - sx) / l, a1 = 0.85 * (1 - age / 0.3);
    P.fill([[sx + nx * 8, sy + ny * 8, 1], [mix(sx, x, 0.86) + nx * 26, mix(sy, y, 0.86) + ny * 26], [x, y, 1], [mix(sx, x, 0.86) - nx * 14, mix(sy, y, 0.86) - ny * 14], [sx - nx * 8, sy - ny * 8, 1]], { col: far ? "#c4f21c" : "#ff72bd", a1: a1 * 0.7, wob: 0 });
    for (const d of [-22, 30]) P.line([[mix(sx, x, 0.25) + nx * d, mix(sy, y, 0.25) + ny * d], [x + nx * d, y + ny * d]], [0, 7, 0], "#ffffff", { a1 });
  }
  const j = now - ((now - parity + 2) % 2);
  if (j < 0) return;
  const [x, y] = HIT[j], l = Math.hypot(x - sx, y - sy), ux = (x - sx) / l, uy = (y - sy) / l, e = t - hitAt(j);
  const reach = e < 0 ? 1 + 6 * e : 1 - Math.min(0.22, e * 2.4), wl = (l - 165) * reach, wx = sx + ux * wl, wy = sy + uy * wl;
  const sleeve = tube([[sx - ux * 30, sy - uy * 30, far ? 62 : 70], [sx + ux * wl * 0.5, sy + uy * wl * 0.5, far ? 48 : 60], [wx, wy, 38]]);
  P.fill(sleeve, { col: far ? "#c4106a" : MAG.base, col2: far ? MAG.deep : MAG.dark, grad: [wx, wy, sx, sy], hard: 0.7, ink: INK, inkW: 7, rim: "#fff3a6", rimW: 9, shade: MAG.deep, shadeW: 34, light: [-0.4, -0.9] });
  P.line([[sx - uy * 22, sy + ux * 22 - 40], [wx + uy * 16, wy - ux * 16]], [0, 14, 0], MAG.lit, { clip: sleeve });
  P.fill(tube([[sx + ux * wl * 0.8, sy + uy * wl * 0.8, 48], [wx + ux * 10, wy + uy * 10, 56]]), { col: LIME.base, col2: LIME.dark, grad: [wx, wy, sx, sy], ink: INK, inkW: 6 });
  hand(P, "fist", wx, wy, Math.atan2(uy, ux) + Math.PI / 2, 1.7, { mirror: far, heavy: true });
}
// the hero from behind the shoulder, in profile at the left of the frame: neck, collar, the near shoulder
function striker(P, t, d) {
  const shake = 6 * Math.sin(t * 40), body = [[-200, 900, 1], [-200, 520], [40, 452], [170, 420], [300, 470], [400, 545], [430, 640], [470, 900, 1]];
  // the far side of the chest, and the shoulder the far sleeve hangs from
  P.fill([[150, 440], [330, 462], [452, 468], [500, 530], [462, 640], [430, 780], [150, 780]], { col: MAG.dark, col2: MAG.deep, grad: [420, 470, 300, 760], hard: 0.6, ink: INK, inkW: 8, rim: "#fff3a6", rimW: 9, rimDir: [0.8, -0.6] });
  punches(P, t, true);
  P.fill([[356, 440, 1], [488, 434, 1], [524, 480, 1], [500, 490, 1], [474, 470], [364, 474, 1]], { col: GOLD.base, col2: "#a8621a", grad: [360, 462, 470, 510], hard: 0.9, ink: INK, inkW: 5 });
  P.fill([[130, 320], [300, 340], [340, 500], [90, 500]], { col: SKIN.base, ink: INK, inkW: 5, shade: SKIN.dark, shadeW: 40, light: [-0.3, -1] });
  P.fill(body, { col: MAG.base, col2: MAG.deep, grad: [60, 500, 220, 800], hard: 0.6, ink: INK, inkW: 8, rim: "#fff3a6", rimW: 12, rimDir: [0.8, -0.6], shade: MAG.deep, shadeW: 60 });
  P.with(place(222 + shake, 292, 0.92, 660, 230, 0.1), () => head(P, { t: d, view: "side", expression: "shout", wind: 3, jaw: d % 0.166 < 0.08 ? 1 : 0.75 }));
  // the standing collar, laid over the neck
  P.fill([[60, 424, 1], [110, 432], [220, 488], [330, 474], [386, 428, 1], [372, 532], [230, 560], [86, 516]], { col: MAG.base, col2: MAG.dark, grad: [220, 420, 220, 540], ink: INK, inkW: 7, rim: "#eeff7a", rimW: 8 });
  P.fill([[96, 448, 1], [220, 506], [352, 484], [372, 454, 1], [356, 516], [226, 538], [110, 500]], { col: LIME.base, col2: LIME.dark, grad: [220, 430, 220, 520], ink: INK, inkW: 4 });
  punches(P, t, false);
  // the epaulette, level on the near shoulder
  P.fill([[110, 600, 1], [340, 588, 1], [376, 636, 1], [346, 646, 1], [318, 622], [120, 636, 1]], { col: GOLD.lit, col2: GOLD.base, grad: [200, 570, 230, 660], hard: 0.9, ink: INK, inkW: 6 });
  for (let i = 0; i < 8; i++) { const x = 150 + i * 28, sw = 14 * Math.sin(t * 24 + i); P.line([[x - 10, 630 - i], [x - 40 + sw, 688 - i]], [11, 6], INK); P.line([[x - 10, 630 - i], [x - 40 + sw, 685 - i]], [6, 3], GOLD.base); }
}
// a shock ring in broken, inked, tapered strokes
function ring(P, x, y, r, w) {
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.4 * hash(i + r % 7), span = 0.45 + 0.3 * hash(i + 3);
    const q = Array.from({ length: 7 }, (_, j) => [x + r * Math.cos(a + (j / 6) * span), y + r * 0.3 * Math.sin(a + (j / 6) * span)]);
    P.line(q, [0, w + 10, w * 0.6 + 6, 0], INK, { wob: 0 }); P.line(q, [0, w, w * 0.6, 0], [2.2, 2.0, 1.1], { wob: 0 });
  }
}
// the mark a blow leaves. kind: 0 a spiked star, 1 a splash dragged along the blow (ang), 2 four long points
function star(P, age, x, y, R, seed = 0, kind = 0, ang = 0) {
  if (age < 0 || age > 0.2) return;
  const g = outCubic(age / 0.08), n = kind === 2 ? 8 : 22, turn = kind === 1 ? 0 : seed, c = Math.cos(kind === 1 ? ang : 0), s = Math.sin(kind === 1 ? ang : 0);
  const q = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 6.2832 + turn, r = R * g * (kind === 2 ? (i % 2 ? 0.16 : 1.3) : i % 2 ? 0.3 + 0.1 * hash(i + seed) : 0.7 + 0.55 * hash(i + seed * 3)), u = r * Math.cos(a) * (kind === 1 ? 1.7 : 1), v = r * Math.sin(a) * (kind === 1 ? 0.5 : 1);
    return [x + u * c - v * s, y + u * s + v * c, 1];
  });
  P.fill(q, { col: [2.2, 2.1, 1.4], ink: INK, inkW: 5 * (1 - age * 4), a1: 1 - smooth(0.1, 0.2, age) });
}

// the impact drawings: ink on white, then gold on ink. The bob, the line, spikes thrown off the point of contact
function strike(F, a) {
  const dark = a < 1.5 / fps, paper = dark ? "#fff6d8" : "#14041f", ink = dark ? "#14041f" : "#ffd23a";
  F.cels((P) => {
    full(P, paper);
    for (let i = 0; i < 44; i++) {
      const an = (i / 44) * 6.2832 + 0.1 * hash(i + (dark ? 0 : 50)), r = 250 + 160 * hash(i + 3), w = 0.02 + 0.05 * hash(i + 8) ** 2, at2 = (d, R) => [640 + R * Math.cos(an + d), 500 + R * Math.sin(an + d) * 0.7, 1];
      P.fill([at2(0, r), at2(w, 1500), at2(-w, 1500)], { col: i % 7 ? ink : "#f2167f", wob: 0 });
    }
    const M = mono(P, ink, paper);
    halves(M, 640, 700, dark ? 40 : 90, dark ? 0.06 : 0.12, () => M.with(place(640, 440, 0.92), () => smear(M, { t: 2, blur: 0, pose: "recoil" })));
    star(P, 0.08, 640, 500, dark ? 160 : 200, dark ? 1 : 4);
    plumbLine(P, 640, -200, 200 + 500 - 102 * 2.6, { size: 2.6, halo: 0 });
  }, { x: 640, y: 380, zoom: dark ? 1.1 : 1.02, roll: 0.09 });
  return { bloom: dark ? 0 : 0.6, grain: 0.05 };
}

// the stand's arms, how far off their hold, a drawing at a time from 8.75
const LIFT = [330, 40, -200, -90, 0];
const lifted = (t) => Math.max(0, Math.min(LIFT.length - 1, Math.floor((t - 8.75) * 12 + 1e-4) + 1));

// ---- the shots ------------------------------------------------------------------------------------------------------------------
// the transformation flash: one squashed drawing of the hero still in cream line, then the painted model
function paintUp(P, hero, t) { figure(t < 1.08 ? sketch(P) : P, hero); }
// squash and stretch about the soles, a drawing every other frame: the round pup, the spring up, the settle
const GROW = [[0.86, 0.46], [0.92, 1.08], [1.03, 0.97], [1, 1]];

const PLAIN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
// the plate under whatever stands where the pup lay
const dock = (F, t, k, o = {}) => F.sky("CLEAN", { t, tex: F.plate(t), aa: 0, k, ...o });
const shadow = (P, h, a1 = 0.45) => P.fill(ngon(PUP[0], PUP[1] + 10, h * 0.2, h * 0.04, 24), { col: "#14607a", a1, soft: 6, wob: 0 });
// the pup wakes and looks up: its own eyes, opened on the plate
function wake(P, k) {
  if (k <= 0) return;
  for (const x of [620, 670]) {
    P.fill(ngon(x, 541, 13, 9), { col: "#f3ece8", wob: 0 });
    P.fill(ngon(x, 540, 8.5 * k + 1, 11 * k), { col: "#241238", ink: INK, inkW: 2, wob: 0 });
    P.fill(ngon(x + 2, 540 - 6 * k, 3.4 * k, 3.8 * k, 10), { col: [1.6, 1.6, 1.7], wob: 0 });
  }
}
const SHOTS = [
  // the live dock. The line comes down on the pup, the pup looks up, and its own outline stretches into the hero
  [0, (F, t) => {
    const turnK = smooth(0.95, 1.5, t), z = 1 + 0.22 * inCubic(ramp(0.95, 1.5, t)) + 0.04 * turnK;
    const cam = { x: mix(640, PUP[0], turnK), y: mix(360, 400, turnK), zoom: z }, scr = [640 + z * (PUP[0] - cam.x), 360 + z * (PUP[1] - cam.y)];
    const gone = t >= 1.0 ? 1 : 0;
    dock(F, t, gone, { a: "#4a14a8", aa: 1.1 * smooth(0.95, 1.4, t), b: [PUP[0], 520, 0, 0], ...cam });
    const fall = inCubic(ramp(0.5, 0.958, t));
    if (t > 0.5) F.cels((P) => {
      wake(P, t < 1.0 ? outBack(ramp(0.625, 0.79, twos(t))) : 0);
      const len = 30 + 420 * fall;
      plumbLine(P, PUP[0], -50, len, { size: 0.8, glow: 1 + turnK, halo: fall });
      burst(P, t - 0.958, PUP[0], 525, 30, 380, "#fff3a6", 4);
      if (t >= 0.958) for (const d of [0, 0.14]) { const a = t - 0.958 - d; if (a > 0 && a < 0.45) P.line(ngon(PUP[0], PUP[1], 40 + 900 * a, 14 + 300 * a, 30).concat([[PUP[0] + 40 + 900 * a, PUP[1]]]), [12 * (1 - a * 2.2), 12 * (1 - a * 2.2)], [2, 1.7, 0.6]); }
    }, cam);
    if (t >= 1.0) {
      const [kx, ky] = GROW[Math.min(GROW.length - 1, Math.floor((t - 1.0 + 1e-4) * 12))];
      F.cels((P) => {
        const hero = { t: twos(t), pose: "rest", expression: "calm", open: 0.02, fly: 0.86, wind: 1.6 };
        P.with((x, y) => [640 + (x - 640) * kx, FOOT + (y - FOOT) * ky], () => {
          for (const q of silhouette("rest")) P.fill(q, { col: [1.6, 1.35, 0.5], add: 1, soft: 70, a1: 0.3, wob: 0 });
          paintUp(P, hero, t);
        });
      }, framing(scr[0], scr[1] + 10, 560));
    }
    if (t > 1.0) speed(F, t, scr[0], scr[1] - 200, "#fff3a6", turnK * 0.8, 0.45);
    const calm = 1 - smooth(0.5, 0.95, t);
    return calm > 0.99 ? PLAIN : { bloom: (0.2 + 0.4 * smooth(1.3, 1.5, t)) * (1 - calm), vig: 0.35 * turnK, grain: 0.03 * (1 - calm), fringe: 0.012 * (1 - calm), sat: 1 + 0.12 * (1 - calm), flash: on(t, 0.958, 2) * 0.3, flashC: [1, 0.94, 0.7] };
  }],
  // the hero gathers itself low, throws the line up with the coat flaring, and the lens is on its face as the eyes open
  [1.5, (F, t) => {
    const d = twos(t), close = t >= 2.5, up = t >= 2.0833;
    const u = ramp(1.5, 2.5, t), low = framing(640, mix(706, 780, u), mix(640, 710, u));
    const x = ramp(2.5, 2.917, t), k = 0.25 * x + 0.75 * x ** 3, e = { x: 640, y: mix(290, 362, k), zoom: mix(0.68, 1.55, k) + 0.07 * ramp(2.875, 3.75, t) };
    const cam = { ...(close ? e : low), roll: close ? 0.07 * ramp(2.875, 3.0, t) : up ? 0.05 : -0.09 };
    violet(F, t, { zoom: close ? 1.5 : 1 + 0.2 * u }, 1.5);
    const shut = t < 2.875, open = shut ? 0.02 : Math.max(0.02, outBack(ramp(2.875, 3.02, twos(t, 24))));
    const hero = { t: d, pose: up && !close ? "drop" : "rest", expression: shut ? "calm" : "power", open, glow: shut ? 0.4 : 1 + 1.8 * Math.exp(-(t - 2.875) * 5), wind: close ? 1.4 : up ? 3.4 : 1, fly: up && !close ? 1.05 : 0.86, drop: 560 };
    const moves = hero_(t, [[1.5, 0, 0, 0], [1.667, -0.03, 0.085, -0.02], [2.083, 0.05, -0.035, 0.02], [2.5, 0, 0.03, 0], [2.667, 0.022, 0.045, 0], [2.875, -0.035, -0.025, 0]]);
    // from below: the boots loom and the crest narrows away, until the close-up
    const under = close ? (x, y) => [x, y] : (x, y) => [640 + (x - 640) * (1 + 0.00022 * (y - 600)), y];
    F.cels((P) => P.with(under, () => P.with(close ? (x, y) => [x, y] : moves, () => paintUp(P, hero, t))), cam);
    if (t >= 2.0833 && t < 2.1667) F.cels((P) => sweep(P, [930, 940], handPoint("drop", 0, -150), [1330, 640], 150), cam);
    if (up && !close) speed(F, t, 640, 260, "#c9a8ff", 0.75 * (1 - ramp(2.15, 2.5, t)), 0.6);
    if (t >= 2.875) speed(F, t, 640, 370, "#ffffff", 0.75 * (1 - ramp(2.95, 3.5, t)), 0.55);
    return { flash: on(t, 1.5, 1) * 0.22, flashC: [1, 0.95, 0.75], bloom: 0.65, bars: close ? 0.11 : 0 };
  }],
  // the wide: the arena, the line, the points on it, and the SMEAR that will not let any of them stand still
  [3.75, (F, t) => {
    const u = ramp(3.75, 5.5, t), d = twos(t), rise = outCubic(ramp(3.75, 4.9, t));
    const cam = { x: mix(610, 650, u), y: mix(372, 356, u), zoom: mix(1.1, 1.02, outCubic(u)) }, vx = 640, hz = 396, K = 390;
    gold(F, t, { ...cam, zoom: 1 });
    F.cels((P) => arena(P, { y: hz + 18 }), cam);
    F.sky("FLOOR", { t, aa: K, b: [vx, hz, 1.5, 0], blend: "over", ...cam });
    const base = 556;
    F.cels((P) => wet(P, 935, base, 360, 3), cam);
    // it wells up out of the paint: nothing of it shows below the floor line
    const top = 290 + 260 * (1 - rise), deep = 320 + (base - top) / 0.62, pose = t < 4.9 ? "loom" : "rear";
    const stride = t >= 4.75 ? (t - 4.75) * 2.4 : undefined, bob = stride === undefined ? 0 : 26 * Math.abs(Math.sin(stride * Math.PI)), bx = 936 + 30 * (1 - rise) - 120 * ramp(4.75, 5.5, t);
    F.cels((P) => P.fill(ngon(bx, base + 4, 250 * rise + 1, 34, 24), { col: "#2a0d33", a1: 0.75, soft: 8 }), cam);
    F.cels((P) => P.with((x, y) => [x, Math.min(y, deep + 10 * Math.sin(x * 0.07))], () => P.with(act(t, { x: 640, foot: 760, top: 80, snap: 3, keys: [[0, 0, 0, 0], [4.25, -0.04, -0.03, 0], [4.75, 0.09, -0.02, 0.02], [5.25, -0.13, 0.05, -0.03]] }), () => smear(P, { t: d, blur: 1, pose, gait: stride }))), at(640, 320, bx, top - 34 + bob, 0.62, 0.04));
    // each hand that comes down throws up the floor
    F.cels((P) => { for (let i = 0; i < 2; i++) { const hit = 4.75 + (i ? 0.208 : 0.625), hx = bx + (i ? 190 : -190); burst(P, t - hit, hx, base, 22, 330, i ? "#ffc42e" : "#9b62f0", 60 + i); for (let j = 0; j < 7; j++) { const a = t - hit; if (a > 0 && a < 0.4) rock(P, hx + (j - 3) * 40 * (1 + a * 4), base - 420 * a * (0.5 + hash(j + i)) + 900 * a * a, 9 + 10 * hash(j), a * 9 + j, STONE.violet); } } }, cam);
    F.cels((P) => {
      points(P, t, vx, hz, K);
      // what it reaches, it drags: paint hauled sideways over the line and the points on it
      for (let i = 0; i < 22; i++) {
        const y = 452 + 250 * hash(i + 5), x = 1180 - 120 * hash(i), L = (240 + 520 * hash(i + 9)) * rise * (1 + 0.12 * Math.sin(d * 19 + i * 2)), w = 4 + 15 * hash(i + 13) ** 2;
        P.line([[x, y], [x - L * 0.5, y + 5 * Math.sin(d * 13 + i)], [x - L, y - 2]], [w, w * 0.8, 0], ["#e8782a", "#a8431c", "#b9a046", "#5c1e14"][i % 4], { a1: 0.82 });
      }
    }, cam);
    F.cels((P) => P.with(hero_(t, [[3.75, 0, 0, 0], [4.2, -0.07, 0.04, -0.02], [4.9, -0.11, 0.075, -0.03], [5.3, 0.06, 0.02, 0.02]]), () => figure(P, { t: d, pose: "drop", small: true, outline: 16, wind: 1.6 + rise, drop: 560 })), framing(190, 716, 500));
    return { bloom: 0.5, vig: 0.3 };
  }],
  // too close: it lunges, out of register, and drags a brush across the lens
  [5.5, (F, t) => {
    const d = twos(t), push = inCubic(ramp(5.6, 6.33, t)), cam = at(650, 320, mix(760, 690, push), mix(380, 410, push), mix(0.92, 1.3, push), mix(-0.14, 0.05, push));
    violet(F, t, { zoom: 1.2 }, 1.6);
    F.cels((P) => arena(P, { y: 690, tone: "gold" }), { x: 640, y: 360, zoom: 1.12, roll: -0.09 });
    const lunge = hero_(t, [[5.5, 0, 0, 0], [5.667, 0.09, -0.04, 0], [5.95, -0.11, 0.07, 0]], { x: 640, foot: 760, top: 80, snap: 3.4 });
    F.cels((P) => P.with(lunge, () => smear(P, { t: d * 1.6, blur: 1, pose: t < 5.9 ? "rear" : "lunge", gait: t < 6.0 ? (d - 5.5) * 3 : undefined })), cam);
    F.cels((P) => {
      const g = outCubic(ramp(6.17, 6.4, twos(t, 24))), fade = 1 - smooth(6.55, 6.7, t);
      if (g <= 0) return;
      for (let i = 0; i < 6; i++) {
        const y0 = 10 + i * 84 + 40 * hash(i), q = [[1500, y0 - 120], [mix(1500, 700, g), y0 + 130 * hash(i + 4)], [mix(1500, -220, g), y0 + 300]];
        P.line(q, [5, 12 + 14 * hash(i + 8), 2], INK, { a1: fade });
        P.line(q, [2, 6 + 10 * hash(i + 8), 0], ["#e8782a", "#a8431c", "#b9a046", "#f6e9b8"][i % 4], { a1: fade });
      }
      burst(P, t - 6.333, 300, 600, 14, 260, "#f6e9b8", 11);
      star(P, t - 6.333, 300, 600, 90, 2);
    });
    speed(F, t, 690, 380, "#1a0630", 0.85 * push, 0.5);
    return { neg: on(t, 6.333, 3), bloom: 0.55, bars: 0.09, zoomBlur: 0.08 * Math.exp(-Math.max(0, t - 6.4) * 8) * (t > 6.4) };
  }],
  // stillness. A flipper tip and a cord. Then it lets go
  [6.7, (F, t) => {
    const d = twos(t), go = inCubic(ramp(7.29, 7.625, t)), [px, py] = handPoint("drop", 26, -128), falling = t >= 7.6249;
    const cam = { x: mix(px - 120, px - 135, ramp(6.7, 7.3, t)), y: py + 20 + 120 * go, zoom: mix(1.62, 1.8, ramp(6.7, 7.3, t)), roll: -0.14 };
    if (falling) {
      // the weight falls through the frame, stretching as it gathers speed
      // in from above and down the whole frame in three drawings, gathering speed
      const u = ramp(7.625, 7.7083, t), yb = mix(150, 800, u ** 1.5), k = 2.7, stretch = 1 + 1.2 * u * u;
      violet(F, t, { zoom: 1.6 }, 2.2);
      speed(F, t, 640, 2600, "#ffd83a", 0.95, 2.4);
      // the last drawing drags its own after-images and the air it tore
      if (u > 0.9) F.cels((P) => {
        for (const [dy, a1] of [[430, 0.22], [220, 0.4]]) P.fill([[610, yb - dy - 300, 1], [670, yb - dy - 300, 1], [737, yb - dy - 205], [640, yb - dy, 1], [543, yb - dy - 205]], { col: "#ffe58c", ink: INK, inkW: 4, a1, wob: 0 });
        for (let i = 0; i < 12; i++) { const x = 640 + (i % 2 ? 1 : -1) * (40 + 90 * hash(i)), y = yb - 80 - 260 * hash(i + 3); P.line([[x, y - 420 * (0.5 + hash(i + 8))], [x, y]], [0, 8 + 10 * hash(i + 5), 0], i % 3 ? "#fff6d8" : INK); }
      }, { x: 640, y: 360, zoom: 1.05 + 0.15 * u, roll: 0.06 - 0.16 * u });
      F.cels((P) => P.with((x, y) => [640 + (x - 640) / Math.sqrt(stretch), yb + (y - yb) * stretch], () => {
        P.line([[640, -1400], [640, yb - 100 * k]], [30, 30], INK, { wob: 0 });
        P.fill([[640 - 11 * k, yb - 112 * k, 1], [640 + 11 * k, yb - 112 * k, 1], [640 + 11 * k, yb - 94 * k, 1], [640 + 36 * k, yb - 76 * k, 1], [640, yb, 1], [640 - 36 * k, yb - 76 * k, 1], [640 - 11 * k, yb - 94 * k, 1]], { col: INK, ink: INK, inkW: 34, wob: 0 });
        plumbLine(P, 640, -1400, 1400 + yb - 102 * k, { size: k, glow: 0.5, halo: 0.25 });
      }), { x: 640, y: 360, zoom: 1.05 + 0.15 * u, roll: 0.06 - 0.16 * u });
      return { bars: 0.13, bloom: 0.3, vig: 0.4, zoomBlur: 0.03 * u, zoomAt: [0.5, 0.0] };
    }
    gold(F, t, { zoom: 1.5 }, 0.8);
    const let_ = t >= 7.2916, breathe = hero_(t, [[6.7, 0, 0, 0], [6.917, -0.02, -0.012, 0], [7.125, -0.045, -0.02, 0], [7.292, 0.04, 0.025, 0]], { snap: 4.5 });
    F.cels((P) => P.with(breathe, () => {
      figure(P, { t: d, pose: let_ ? "release" : "drop", line: false, wind: 0.5 + go * 3, expression: let_ ? "power" : "calm", open: let_ ? 1 : mix(0.74, 0.5, smooth(6.9, 7.2, t)), look: [let_ ? 6 : 0, let_ ? 9 : 2] });
      const top = py + 900 * go;
      plumbLine(P, px, top, 165 + 700 * go, { glow: 1 + go * 1.5, size: 0.75 });
      if (go < 0.05 && !let_) thumb(P, "drop");
      burst(P, t - 7.29, px, py, 18, 190, "#fff3a6", 8);
    }), cam);
    F.sky("MIST", { t, a: "#f26a12", aa: 0.3, b: [0, 0, 700, 1], blend: "over" });
    return { bars: 0.13, bloom: 0.55, vig: 0.45, zoomBlur: 0.06 * go, zoomAt: [0.5, 0.1] };
  }],
  // the bob meets the line, and the SMEAR is standing on it
  [7.75, (F, t) => {
    const a = t - 7.75, S = STONE.violet, k = outCubic(a * 1.8), cam = { x: 640, y: 380 - 20 * k, zoom: 1.16 - 0.12 * k, roll: 0.09 };
    if (a < 3.5 / fps) return strike(F, a);
    // one dark violet behind, so that only the two halves and the point of contact carry light
    F.sky("NOUGHT", { t, a: "#3a1a86", b: "#120426", k: 0.35, ...cam, zoom: 1 });
    F.cels((P) => arena(P, { y: 470, tone: "dim" }), cam);
    const q2 = twos(t, 24) - 7.75;
    F.cels((P) => {
      // cracks and the shock, on the ground behind everything
      for (let i = 0; i < 7; i++) {
        const an = (i / 7) * 6.2832 + hash(i) * 0.4; let x = 640, y = 540; const q = [[x, y, 1]];
        for (let j = 0; j < 5; j++) { const L = 130 * outCubic(a * 5); x += Math.cos(an + (hash(i * 7 + j) - 0.5) * 1.4) * L; y += Math.sin(an + (hash(i * 7 + j) - 0.5) * 1.4) * L * 0.3; q.push([x, y, 1]); }
        P.line(q, [16, 9, 0], INK); P.line(q, [5, 2.5, 0], "#8a4cff", { wob: 0 });
      }
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1, x = 640 + side * (90 + 560 * hash(i)) * (0.55 + outCubic(a * 2) * 0.55), y = 580 - (260 + 420 * hash(i + 9)) * a * 2 + 620 * a * a + 60 * hash(i + 3);
        rock(P, x, y, 16 + 40 * hash(i + 5) ** 2, a * 6 * (hash(i + 7) - 0.5) + i, S);
      }
      for (const d0 of [0, 0.12]) { const g = a - d0; if (g > 0 && g < 0.55) ring(P, 640, 510, 90 + 1100 * outCubic(g), 24 * (1 - g / 0.55)); }
      // split from the crown down and thrown apart
      const u = ramp(0.125, 0.6, q2), out = 1 - (1 - u) ** 1.7;
      for (const s of [-1, 1]) P.with(place(640 + s * (80 + 440 * out), 420 - 130 * Math.sin(2.6 * u) + 60 * u, 0.82, 640 + s * 160, 420, s * (0.1 + 0.75 * out)), () => smearHalf(P, s, 0));
    }, cam);
    F.cels((P) => {
      plumbLine(P, 640, -200, 200 + 510 - 102 * 2.1 + (a < 0.25 ? 16 * Math.sin(a * 60) * (1 - a * 4) : 0) - 90 * Math.sin(Math.PI * ramp(0.16, 0.56, a)), { size: 2.1, glow: 1.2 });
      star(P, a, 640, 515, 340, 1);
      shards(P, a, 640, 505, 12, 3);
    }, cam);
    speed(F, t, 640, 500, "#fff3a6", 0.45 * (1 - ramp(0.1, 0.4, a)), 0.75);
    return { bloom: 0.45, zoomBlur: 0.12 * Math.exp(-a * 10), zoomAt: [0.5, 0.32] };
  }],
  // zero. Everything that was thrown goes back, the hero winds the cord, and the thing behind the line takes hold of the wall
  [8.35, (F, t) => {
    const u = ramp(8.35, 10.3, t), d = twos(t), back = 1 - inCubic(ramp(8.35, 10.0, t)), q = twos(t, 24);
    // heave, strain, heave
    const rise = 0.8 * outCubic(ramp(8.45, 9.0, t)) + 0.05 * ramp(9.0, 9.5, t) + 0.15 * outBack(ramp(9.52, 9.92, t)), strain = Math.sin(Math.PI * ramp(9.1, 9.55, t));
    const cam = { x: 640, y: mix(420, 340, smooth(8.35, 10, t)), zoom: mix(1.14, 0.98, outCubic(u)), roll: 0.04 * back };
    violet(F, t, { ...cam, zoom: 1 }, 1.2);
    F.sky("ZERO", { t, a: "#ffd84a", b: [700, 300, 0, 0], k: 0.55 + 0.45 * back, blend: "over" });
    const giant = { t, rise: Math.min(1, rise) + 0.012 * strain * Math.sin(t * 50), planted: true, slam: t < 8.75 ? 0 : 1, arms: [[-1, 420, 395 + LIFT[lifted(t)]], [1, 1112, 436 + LIFT[lifted(t)]]], glow: 1 + 0.8 * on(t, 10.0, 4), open: t < 8.9 ? 0.03 : 0.82 * outBack(ramp(8.9, 9.05, q)), tilt: -0.05 * strain + 0.04 * Math.sin(Math.PI * ramp(9.6, 10.2, t)) }, far = at(640, 230, 700, 300, 0.72);
    F.cels((P) => colossus(P, giant), far);
    F.cels((P) => arena(P, { y: 690, tone: "violet" }), cam);
    F.cels((P) => {
      // the wall splits under each hand as it takes hold
      const g = outCubic((t - 8.95) / 0.18);
      if (g > 0) for (const [hx, hy] of [[420, 420], [1112, 462]]) {
        for (let i = 0; i < 6; i++) { let x = hx, y = hy; const c = [[x, y, 1]]; for (let j = 1; j < 5; j++) { x += (i - 2.5) * 30 * g + (hash(i * 9 + j) - 0.5) * 60 * g; y += 62 * g; c.push([x, y, 1]); } P.line(c, [20, 11, 0], INK); P.line(c, [7, 3, 0], "#ffd84a"); }
        burst(P, t - 8.95, hx, hy, 34, 520, "#c9a8ff", hx);
        for (let i = 0; i < 9; i++) { const a = t - 8.95; if (a > 0 && a < 0.9) rock(P, hx + (i - 4) * (40 + 260 * a), hy - (500 + 300 * hash(i)) * a + 1100 * a * a, 14 + 22 * hash(i + hx), a * 7 + i, STONE.violet); }
      }
    }, far);
    // the smear: a tapered drag from where each hand was a drawing ago, under the hand itself
    const n = lifted(t);
    if (n > 0 && n < LIFT.length - 1) F.cels((P) => {
      for (const [, x, y] of giant.arms) {
        const from = y - LIFT[n] + LIFT[n - 1];
        P.fill([[x - 130, y], [x + 130, y], [x + 14, from, 1], [x - 14, from, 1]], { col: "#ffe58c", col2: "#f2167f", grad: [x, y, x, from], ink: INK, inkW: 5, wob: 0 });
        for (const d of [-165, -110, 110, 165]) P.line([[x + d * 0.4, from], [x + d, y]], [0, 14, 0], "#fff6d8", { wob: 0 });
      }
    }, far);
    F.cels((P) => colossusHands(P, giant), far);
    F.cels((P) => {
      for (let i = 0; i < 46; i++) {
        const hx = 80 + 1150 * hash(i + 2), hy = 610 + 100 * hash(i + 4), a = hash(i + 6) * 6.283, v = 200 + 520 * hash(i + 8), r = 8 + 30 * hash(i + 5) ** 2;
        let x = hx + Math.cos(a) * v * back, y = hy - Math.abs(Math.sin(a)) * v * 1.2 * back;
        // the face stays clear: a rock that would cross it slides round
        const near = Math.hypot((x - 700) / 180, (y - 340) / 200);
        if (near < 1) { x = 700 + (x - 700) / near; y = 340 + (y - 340) / near; }
        if (back > 0.04) P.line([[x, y], [x + Math.cos(a) * 190 * back, y - Math.abs(Math.sin(a)) * 230 * back]], [r * 0.7, 0], "#fff3a6", { a1: 0.8 });
        rock(P, x, y, r, a * back * 9, STONE.violet);
      }
      burst(P, t - 10.0, 500, 395, 30, 500, "#fff3a6", 21); burst(P, t - 10.0, 1035, 435, 30, 500, "#fff3a6", 31);
    }, cam);
    // the cord swung round, the wrong way, faster as the zero comes; then the whole arm throws it at the thing
    const thrown = t >= 9.9166, pose = thrown ? "point" : "wind";
    const [hx, hy] = handPoint("wind", 0, -100), spin = -(d - 8.35) * 11 - (d - 8.35) ** 2 * 5, orbit = (a) => [hx + 250 * Math.cos(a), hy + 200 * Math.sin(a)];
    const moves = hero_(t, [[8.35, 0, 0, 0], [8.5, -0.08, 0.06, -0.03], [8.75, -0.17, 0.015, -0.05], [9.25, -0.02, 0.07, 0], [9.6, -0.12, 0.09, -0.04], [9.917, 0.17, 0.01, 0.06]]);
    F.cels((P) => P.with(moves, () => {
      if (!thrown) P.line(Array.from({ length: 16 }, (_, i) => orbit(spin + i * 0.22)), [30, 0], [2.0, 1.6, 0.5], { a1: 0.75 });
      figure(P, { t: d, pose, small: true, line: false, outline: 15, wind: 2 * back + 0.9 + 2.6 * on(t, 8.75, 10), expression: thrown ? "shout" : t < 9.25 ? "power" : "shout", jaw: thrown ? 1 : t < 9.25 ? 0.2 : 0.55, view: thrown ? "quarter" : d < 8.833 ? "front" : "quarter", yaw: !thrown && d >= 8.75 && d < 8.833 ? 0.75 : 0 });
      if (!thrown) {
        const [bx, by] = orbit(spin);
        P.line([[hx, hy], [bx, by]], [12, 12], INK); P.line([[hx, hy], [bx, by]], [6, 6], GOLD.hot);
        plumbLine(P, bx, by - 50, 4, { size: 1.0, halo: 0.6 });
      } else {
        const [px, py] = handPoint("point", 0, -200), g = outCubic((t - 9.917) / 0.12), e = [mix(px, 2150, g), mix(py, -60, g)];
        if (t < 10.0) sweep(P, [hx, hy], [px, py], [640, -60], 190);
        P.line([[px, py], [mix(px, e[0], 0.5), mix(py, e[1], 0.5) + 60 * (1 - g)], e], [13, 13, 13], INK); P.line([[px, py], [mix(px, e[0], 0.5), mix(py, e[1], 0.5) + 60 * (1 - g)], e], [6, 6, 6], GOLD.hot);
        plumbLine(P, e[0], e[1] - 40, 4, { size: 1.6, halo: 1 });
      }
    }), framing(212, 716, 500));
    F.sky("EMBERS", { t: -t * 1.6, a: "#ffd84a", k: 0.8, blend: "add" });
    return { bloom: 0.7, flash: on(t, 10.0, 2) * 0.8, flashC: [1, 0.95, 0.75] };
  }],
  // the court: one side, the other side, or refused. The lens cranes down the line
  [10.3, (F, t) => {
    const u = smooth(10.3, 11.35, t), cam = { x: mix(700, 648, u), y: mix(316, 372, u), zoom: mix(1.0, 1.14, u) };
    court(F, t, { vx: mix(820, 780, u), hz: mix(150, 168, u), cam, glow: 0.7 + 0.3 * on(t, 11.7, 6) });
    pointer(F, t);
    return { bloom: 0.55, vig: 0.34 };
  }],
  // eyes and the gold line, close: watching them sort
  [11.35, (F, t) => {
    const d = twos(t), a = ramp(11.35, 11.8, t), cam = { x: 640, y: 360, zoom: 1.0 + 0.09 * outCubic(a), roll: -0.05 };
    violet(F, t, { zoom: 1.3 }, 1.4);
    F.cels((P) => { full(P, "#ffc42e", { cut: rect(-600, -600, 640, 1300) }); arena(P, { y: 560 }); }, cam);
    F.sky("FLOOR", { t, aa: 620, b: [640, 560, 1.4, 1], blend: "over", ...cam });
    F.cels((P) => P.with(place(640, 400, 3.45, 640, 214), () => P.with(act(t, { x: 640, foot: 700, top: 0, snap: 3.5, keys: [[11.35, 0, 0, 0], [11.55, -0.025, 0.02, 0], [11.667, 0.02, -0.012, 0]] }), () => head(P, { t: d, view: "front", expression: a < 0.5 ? "calm" : "power", open: a < 0.5 ? 0.95 : 0.8, look: [mix(-9, 9, smooth(0.3, 0.62, twos(t))), 0], glow: a < 0.5 ? 1 : 1.3, wind: 0.6 }))), cam);
    return { bloom: 0.4, vig: 0.34, bars: 0.09 };
  }],
  [11.8, (F, t) => {
    const u = smooth(11.8, 12.4, t), cam = { x: mix(690, 800, u), y: mix(400, 505, u), zoom: mix(1.2, 1.62, u) };
    court(F, t, { vx: 780, hz: 168, cam, glow: 0.7 + 0.3 * on(t, 11.9, 4) });
    pointer(F, t);
    return { bloom: 0.55, vig: 0.34 };
  }],
  // the barrage
  [12.4, (F, t) => {
    const a = t - 12.4, cam = at(640, 380, 640, 300 + 8 * Math.sin(t * 40), mix(0.56, 0.66, ramp(12.4, 13.4, t)), 0.1);
    gold(F, t, { zoom: 1.3 }, 1.6);
    speed(F, t, 640, 320, "#8c0858", 0.9, 0.4);
    // the trunk and head wind round with each pair of fists
    const n = Math.floor(t * 12 + 1e-6);
    const drive = hero_(t, [[12.4, 0, 0, 0], [12.417, -0.05, 0.05, 0], [12.625, 0.06, 0, 0.02], [12.875, -0.06, 0.04, -0.02], [13.125, 0.07, 0, 0.02], [13.29, -0.1, 0.07, -0.03]], { snap: 5 });
    F.cels((P) => P.with(drive, () => figure(P, { t, pose: "barrage", expression: "shout", jaw: n % 2 ? 0.55 : 1, wind: 3, rim: "#eeff7a", twist: TWIST[n % 4] })), cam);
    F.cels((P) => { for (let i = 0; i < 4; i++) { const h = 12.625 + i * 0.25, x = [180, 1090, 260, 1020][i], y = [560, 180, 160, 580][i]; burst(P, t - h, x, y, 18, 320, "#fff3a6", i * 9); } });
    return { neg: on(t, 13.125, 2), bars: 0.08, bloom: 0.55, zoomBlur: 0.02 + 0.05 * Math.exp(-a * 6) };
  }],
  // and where it lands: from the hero's shoulder, each blow denting it
  [13.4, (F, t) => {
    const a = t - 13.4, d = twos(t), blur = 1 - ramp(13.45, 14.1, twos(t, 24)), q = twos(t, 24), j = struck(q);
    const [hx, hy] = j < 0 ? [850, 350] : HIT[j], kick = j < 0 ? 0 : Math.max(0, 1 - (q - hitAt(j)) / 0.09), high = hy < 360 ? 1 : -1;
    const dent = (x, y) => { const w = 120 * kick * Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / 26000); return [x + w, y + w * 0.35 * high]; };
    // the whole bulk is knocked back and squashed by every contact
    const knock = (x, y) => [720 + 30 * a + 64 * kick + (x - 720 - 30 * a) * (1 - 0.13 * kick), 350 + 34 * kick * high + (y - 350) * (1 + 0.08 * kick)];
    violet(F, t, { zoom: 1.2 }, 1.8);
    F.cels((P) => P.with(knock, () => P.with(dent, () => P.with(place(720 + 30 * a, 350, 0.96 + 0.08 * a, 640, 320, 0.12 - 0.09 * kick * high), () => smear(P, { t: d, blur, pose: "recoil", raise: 2.35, hurt: j < 0 ? 0 : 1 + (j % 3 === 2) })))));
    F.cels((P) => {
      P.with(act(t, { x: 200, foot: 900, top: 100, body: 0.5, snap: 5, keys: [[13.4, 0, 0, 0], ...HIT.map((_, i) => [hitAt(i), i % 2 ? -0.035 : 0.055, i % 2 ? 0.03 : 0, 0])] }), () => striker(P, t, d));
      HIT.forEach(([x, y], i) => { star(P, t - hitAt(i), x, y, [120, 75, 160, 90, 185][i % 5], i, i % 3, Math.atan2(y - SHOULDER[i % 2][1], x - SHOULDER[i % 2][0])); burst(P, t - hitAt(i), x, y, 14, 300, "#e8782a", i * 5); });
    });
    speed(F, t, 760, 350, "#ffffff", 0.55, 0.62);
    return { bloom: 0.5, neg: on(t, 13.375, 2), bars: 0.08 };
  }],
  // one claw, held still. Then it flicks, and the line goes through the middle of the thing
  [14.15, (F, t) => {
    const cut = 14.958, burstAt = cut + 6 / fps, d = twos(t), go = t >= cut;
    const cam = { x: mix(952, 936, ramp(14.15, 15.55, t)) + 170 * outCubic(ramp(cut, cut + 0.12, t)), y: 334, zoom: mix(0.78, 0.82, ramp(14.15, 14.7, t)) + 0.1 * inCubic(ramp(14.7, cut, t)) - (go ? 0.09 : 0), roll: -0.045 };
    const sx = 1035, sy = 385;
    // figure space to the screen under this camera
    const screen = ([wx, wy]) => { const c = Math.cos(cam.roll) * cam.zoom, n = Math.sin(cam.roll) * cam.zoom; return [640 + c * (wx - cam.x) - n * (wy - cam.y), 360 + n * (wx - cam.x) + c * (wy - cam.y)]; };
    const moves = hero_(t, [[14.15, 0, 0, 0], [14.583, -0.11, 0.055, -0.03], [14.875, 0.12, -0.015, 0.04], [15.125, 0.08, 0.02, 0.02]], { snap: 4.5 });
    const tip = screen(moves(...handPoint("flick", -10, -206))), along = Math.atan2(sy - tip[1], sx - tip[0]);
    // the two halves part square to the line of the cut: how far and how tipped, drawn on twos
    const throwN = t < cut + 4 / fps ? 0 : 1, apart = [220, 290][throwN], tilt = [0.26, 0.6][throwN];
    gold(F, t, {}, 0.7);
    const giant = { t: d, rise: 0.93 + 0.07 * outCubic(ramp(14.15, cut, t)), glow: go ? 1 : 0.8, beam: false, arms: [[1, 990, 262]], tilt: go ? 0.06 * Math.sin(Math.PI * ramp(cut, cut + 0.5, t)) : -0.03 * ramp(14.5, cut, t) }, far = at(640, 230, 1010, go ? 196 : 160, 0.52);
    F.cels((P) => colossus(P, giant), far);
    F.cels((P) => arena(P, { y: 560 }), { x: 640, y: 360, zoom: 1.05 });
    F.cels((P) => colossusHands(P, giant), far);
    if (go) F.cels((P) => {
      // the hole it leaves
      const open = outCubic((t - cut) / 0.2);
      P.fill(ngon(sx, 548, 270 * open, 62 * open, 28), { col: "#3a0d3a", col2: "#14041f", grad: [sx, 500, sx, 600], ink: INK, inkW: 8 });
      P.line(ngon(sx, 540, 270 * open, 58 * open, 28).slice(0, 15), [0, 10, 0], "#ffd84a");
      for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.283; rock(P, sx + 290 * open * Math.cos(an), 552 + 70 * open * Math.sin(an), 12 + 22 * hash(i + 2), i, STONE.violet); }
    });
    else F.cels((P) => wet(P, sx, 560, 300, 14));
    // while the claw is still it bristles and shrinks, two frames at a time
    const fear = ramp(14.3, cut, d), step = Math.floor(t * 12), bristle = (x, y) => [x + 13 * fear * (hash(Math.floor(x / 23) + step) - 0.5) * 2, y + 13 * fear * (hash(Math.floor(y / 19) + step * 3) - 0.5) * 2];
    const body = (P, o) => P.with(bristle, () => P.with((x, y) => [x, Math.min(y, 700)], () => P.with(place(sx, sy + 30 * fear - 30, 0.62 - 0.07 * fear), () => smear(P, { t: d, ...o }))));
    if (!go) F.cels((P) => body(P, { blur: 0.12 * fear, pose: fear > 0.55 ? "recoil" : "loom" }));
    else if (t < burstAt + 0.08) F.cels((P) => {
      // (nx, ny) square to the line of the cut
      const nx = -Math.sin(along), ny = Math.cos(along), flash = t < cut + 2 / fps;
      for (const s of [-1, 1]) {
        // the lower half is thrown less far than the upper, so both stay in the frame
        const r = flash ? 40 : apart * (s > 0 ? 0.82 : 1.12), cx = sx + s * nx * r, cy = sy + s * ny * r;
        P.with(place(cx, cy, 0.56 * (1 - inCubic(ramp(burstAt - 0.04, burstAt + 0.08, t))), 640 + s * nx * 150, 420 + s * ny * 150, s * (flash ? 0.04 : tilt)), () => smearHalf(P, s * nx, s * ny));
      }
    });
    const pose = t < 14.5833 ? "finger" : t < cut - 2 / fps ? "cock" : t < 15.125 ? "flick" : "follow", coil = pose === "cock";
    // the hand is still at first; whiskers, lapels and cord are not, and the eyes narrow just before
    const held = go ? 0 : Math.sin((d - 14.15) * 8.5);
    F.cels((P) => P.with(moves, () => figure(P, { t, pose, expression: go ? "shout" : "power", open: go ? undefined : mix(0.9, 0.42, smooth(14.4, 14.85, d)), crop: "bust", wind: go ? 2.6 : 3, gust: 2.4 * held, sway: held, breath: 9 * held, glow: go ? 2 : coil ? 1.6 : 1, rim: "#fff3a6" })), cam);
    // the swing itself: one drawing of the whole path, from beside the cheek, over the top and down at the thing
    if (t >= cut - 2 / fps && t < cut) F.cels((P) => P.with(moves, () => sweep(P, handPoint("cock", -10, -200), handPoint("flick", -10, -206), [960, 1000], 50, 0.45)), cam);
    if (!go) F.cels((P) => {
      // the little weight hung from the wrist, swinging
      const [wx, wy] = moves(...handPoint(pose === "flick" ? "finger" : pose, 30, -14)), a = 0.34 * Math.sin((t - 14.15) * 6.5) + (coil ? -0.5 : 0);
      P.with((x, y) => [wx + (x - wx) * Math.cos(a) - (y - wy) * Math.sin(a), wy + (x - wx) * Math.sin(a) + (y - wy) * Math.cos(a)], () => plumbLine(P, wx, wy, 150, { size: 0.55, halo: 0.6 }));
      // grit lifting off the floor
      for (let i = 0; i < 34; i++) { const x = (1400 * hash(i + 3) + 30 * (t - 14.15) * (hash(i) - 0.5) * 6) % 1340, y = 700 - ((260 * hash(i + 9) + (t - 14.15) * (60 + 150 * hash(i + 5))) % 330), r = 3 + 7 * hash(i + 7) ** 2; P.fill([[x, y - r * 1.6, 1], [x + r, y, 1], [x, y + r, 1], [x - r, y - r * 0.2, 1]], { col: i % 3 ? "#fff0c0" : "#35127a", ink: INK, inkW: 1.6, wob: 0 }); }
    }, cam);
    if (go) F.cels((P) => {
      // one line: from the claw, through its middle, and out of the frame
      const g = outCubic((t - cut) / 0.07), gone = ramp(cut + 0.05, cut + 0.19, t), w = 1 - gone, far = [sx + (sx - tip[0]) * 1.3, sy + (sy - tip[1]) * 1.3];
      const from = [mix(tip[0], far[0], gone * 0.8), mix(tip[1], far[1], gone * 0.8)];
      const q = [from, [mix(from[0], mix(tip[0], far[0], g), 0.5), mix(from[1], mix(tip[1], far[1], g), 0.5)], [mix(tip[0], far[0], g), mix(tip[1], far[1], g)]];
      if (w > 0.05) { P.line(q, [0, w * 44, 0], INK, { wob: 0 }); P.line(q, [0, w * 30, 0], [2.4, 2.1, 0.9], { wob: 0 }); }
      // then each half goes to pieces
      for (const s of [-1, 1]) {
        const r = s > 0 ? 220 : 300, x = sx - s * r * Math.sin(along), y = sy + s * r * Math.cos(along);
        shards(P, t - burstAt + 0.08, x, y, 24, 41 + s, 0.6);
      }
    });
    F.sky("EMBERS", { t: t * 1.4, a: "#fff0c0", k: 0.45, blend: "add" });
    return { bars: 0.06, bloom: 0.55, vig: 0.42, neg: on(t, cut, 2) };
  }],
  // the aftermath: every point has its side, or has been told no. The hero looks them over, then back over its shoulder at us
  [15.55, (F, t) => {
    const d = twos(t), view = d < 15.74 ? "side" : d < 15.9 ? "quarter" : "front", swing = 0.55 * Math.sin((d - 15.55) * 9);
    const u = smooth(15.55, 16.2, t), cam = { x: mix(660, 610, u), y: mix(352, 396, u), zoom: mix(1.0, 1.17, u) };
    court(F, t, { vx: 470, hz: mix(262, 246, u), sky: violet, cam, pop: 15.8 });
    const turning = hero_(t, [[15.55, 0, 0, 0], [15.583, 0.06, 0.035, 0], [15.74, -0.06, 0.055, -0.02], [15.9, -0.035, -0.02, -0.02]], { snap: 3.4 });
    F.cels((P) => P.with(turning, () => figure(P, { t: d, pose: "after", outline: 17, wind: 2.8, swing, view, flip: view !== "front", yaw: view === "front" ? -0.3 : 0, expression: view === "side" ? "calm" : "power" })), framing(mix(1110, 1050, u), mix(790, 800, u), mix(640, 690, u)));
    F.sky("EMBERS", { t, a: "#ffd84a", k: 0.7, blend: "add" });
    return { bloom: 0.6 };
  }],
  // daylight. The hero burns back down into the pup, on its own spot
  [16.2, (F, t) => {
    const a = t - 16.2, k = smooth(0.3, 0.55, a);
    dock(F, t, 1 - smooth(0.78, 0.9, a));
    const h = mix(520, 340, k), cam = framing(PUP[0], PUP[1] + 8, h);
    if (a < 0.79) F.cels((P) => shadow(P, a < 0.55 ? h : 420, 0.4));
    const sink = hero_(t, [[16.2, 0, 0, 0], [16.25, -0.03, -0.025, 0], [16.417, 0.02, 0.1, 0]], { snap: 3.5 });
    if (a < 0.32) F.cels((P) => P.with(sink, () => figure(P, { t: twos(t), pose: "rest", small: true, expression: "calm", outline: 12, glow: 0.8, wind: 1.5 - a })), cam);
    // one rounded seal of light, shrinking down onto the pup's spot, the crest going with it
    if (a >= 0.3 && a < 0.667) F.cels((P) => { const s = mix(2.3, 0.8, smooth(0.32, 0.667, a)); barrelSeal(P, PUP[0], PUP[1] + 6, s); flatTop(P, PUP[0], PUP[1] + 6 - 180 * s, s); });
    else if (a >= 0.667 && a < 0.82) F.cels((P) => { pupOutline(P, 1 - smooth(0.77, 0.82, a)); if (a < 0.73) flatTop(P, 652, 488, 0.75); });
    F.cels((P) => { shards(P, a, PUP[0], 440, 44, 77); burst(P, t - 16.95, PUP[0], 560, 30, 260, "#fff3a6", 5); });
    const c = 1 - smooth(0.6, 0.95, a);
    return { flash: on(t, 16.2, 2) * 0.3 + on(t, 16.98, 2) * 0.3, flashC: [1, 0.95, 0.75], bloom: 0.8 * c, vig: 0, grain: 0.03 * c, fringe: 0.012 * c, sat: 1 + 0.08 * c, knee: 1.05 };
  }],
];

// the court's pointing flipper: its own sleeve from the corner, dipping on each call
function pointer(F, t) {
  const dip = 26 * on(t, 10.875 + 0.208 * Math.floor((t - 10.875) / 0.208), 3), x = 268, y = 606 + dip;
  F.cels((P) => {
    const sleeve = tube([[-160, 900, 120], [30, 790 + dip * 0.5, 82], [x, y, 46]]);
    P.fill(sleeve, { col: MAG.base, col2: MAG.deep, grad: [x, y, -40, 860], hard: 0.6, ink: INK, inkW: 7, rim: "#fff3a6", rimW: 10, shade: MAG.deep, shadeW: 36 });
    P.fill(tube([[x - 52, y + 28, 62], [x + 2, y - 2, 50]]), { col: LIME.base, col2: LIME.dark, grad: [x, y, x - 50, y + 30], ink: INK, inkW: 6 });
    hand(P, "one", x + 4, y - 4, 0.72, 1.35, { mirror: true });
  });
}

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t >= 17.0 || t < 0.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, sat: 1.1, knee: 0.95, vig: 0.28, grain: 0.03, ...SHOTS[i][1](F, t) });
}

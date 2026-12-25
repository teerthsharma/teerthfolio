// STILL FLAME, the place: the night over the clouds, the one still candle flame, the broken ring, and him as a small black
// shape. Exports lamp(F, t) 6.95-7.65 and giant(F, t) 8.08-8.40; call load(F) once. BASALT's shots are in -close-2.js.
import { clamp, hash, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as M from "./still-flame-man-close-2.js";
import * as B from "./still-flame-set.js";
import * as C from "./still-flame-set-2.js";
import * as S from "./still-flame.js";
import { arch } from "./still-flame-world.js";
import * as W from "./still-flame-set-3.js";

export const GRADE = { bloom: 0.5, knee: 0.9, vig: 0.5, grain: 0.024, fringe: 0.004, sat: 1.1 };
export const NIGHT = [0.012, 0.008, 0.035, 1];
export const KEY = [0.66, -0.75];
export const cels = (F, draw, cam) => F.cels((P) => { P.light = KEY; draw(P); }, cam);
export const oval = (x, y, rx, ry, n = 24, a = 0) => B.oval(x, y, rx, ry, n, a);
export const full = (P, col, o = {}) => P.fill([[-400, -400, 1], [1680, -400, 1], [1680, 1120, 1], [-400, 1120, 1]], { col, wob: 0, ...o });
export const nth = (t, t0) => Math.floor((t - t0) * 12 + 1e-3);

// ---- the sky. uA: colour of the light and its strength. uB: the light x, y, the horizon, the reach. uK 1: only the near banks, over
const SKY = glsl`
float heap(vec2 p, float base, float step_, float rad, float seed) {
  float h = 0., i0 = floor(p.x / step_);
  for (float i = i0 - 2.; i <= i0 + 2.; i++) {
    float a = hash(vec2(i, seed)), b = hash(vec2(seed, i)), r = rad * (.55 + .9 * a), dx = p.x - (i + .5 + (b - .5) * .8) * step_;
    h = max(h, sqrt(max(0., r * r - dx * dx * .6)) * (.55 + .55 * b));
  }
  return base - h;
}
void main() {
  vec2 p = sheet(), L = uB.xy; float hz = uB.z, reach = uB.w;
  vec3 lc = uA.rgb; float I = uA.a, front = step(.5, uK) * step(uK, 1.5), fire = step(1.5, uK);
  vec3 col = mix(vec3(.004, .002, .016), vec3(.035, .022, .11), smoothstep(-40., hz, p.y));
  float dl = length((p - L) * vec2(1., .72));
  col += lc * I * (.34 * exp(-dl / (reach * .42)) + .12 * exp(-dl / (reach * 1.3)));
  // torn cloud high up, combed out sideways into long blades, its belly lit toward the flame
  vec2 q = vec2(p.x * .0017 + uT * .008, p.y * .0105 + abs(p.x - L.x) * .0007);
  vec2 w = vec2(fbm(q * 1.3 + 3.), fbm(q * 1.3 + 9.));
  float n = fbm9(q + 1.1 * w) + .06 * (fbm(p * vec2(.02, .09)) - .5);
  float m = fbm9(q + vec2(0, .2) + 1.1 * w);
  float cloud = smoothstep(.5, .53, n), under = cloud * smoothstep(.0, .09, n - m);
  float lit = I * exp(-dl / (reach * .8));
  col = mix(col, vec3(.016, .01, .05), cloud * .85);
  col = mix(col, vec3(.04, .026, .11) + lc * lit * .2, smoothstep(.57, .6, n) * .8);
  col = mix(col, vec3(.07, .048, .17) + lc * lit * .65, under * (.3 + .7 * lit));
  // smoke of the light itself climbing round it, torn in tongues
  vec2 e = (p - L) * vec2(.0052, .0044) + vec2(0., uT * .2);
  float v = fbm9(e + 2.1 * vec2(fbm(e * 1.7 + 4.), fbm(e * 1.7 + 11.)));
  float plume = exp(-length((p - L) * vec2(1., .66)) / (reach * .66)) * I;
  col += lc * plume * (.3 * smoothstep(.5, .66, v) + .42 * smoothstep(.028, .0, abs(v - .62)));
  vec2 cell = floor(p / 17.); float h = hash(cell + 9.);
  if (h > .925) { vec2 r = (p / 17. - cell - .5 - (hash2(cell) - .5) * .7) * 17.; col += vec3(.5, .58, 1.) * smoothstep(1.7, .3, length(r)) * (h - .925) * 11. * smoothstep(hz - 40., hz - 300., p.y) * (1. - cloud); }
  vec4 acc = vec4(front > .5 ? vec3(0) : col, front > .5 ? 0. : 1.);
  // the sea of cloud, row on row toward the eye, each crown lit on its side toward the flame
  vec2 b = p + 22. * (vec2(fbm9(p * .014), fbm9(p * .014 + 7.)) - .5);
  for (int i = 0; i < 7; i++) {
    float f = float(i);
    if (front > .5 && i < 5) continue;
    float base = hz + 22. + 9. * f * f + 14. * f + (front > .5 ? 34. : 0.);
    float stp = 74. + 30. * f, rad = 34. + 15. * f;
    float x = b.x + uT * (2. + f * 2.) + f * 211.;
    float top = heap(vec2(x, b.y), base, stp, rad, 3. + f * 11.);
    float d = b.y - top, a = smoothstep(-1.2, 1.2, d);
    if (a <= 0.) continue;
    vec2 toL = normalize(L - p);
    float top2 = heap(vec2(x + toL.x * 14., b.y), base, stp, rad, 3. + f * 11.);
    float face = smoothstep(-6., 10., (b.y - toL.y * 14.) - top2 - d + 8.);
    float near = I * exp(-length((p - L) * vec2(1., 1.5)) / reach);
    vec3 deep = mix(vec3(.04, .026, .13), vec3(.006, .004, .024), f / 6.);
    vec3 crown = deep * 2.1 + vec3(.03, .02, .08) + lc * near * (1.5 - .12 * f);
    float t = d + 13. * (fbm9(p * .028 + f * 4.) - .5);
    vec3 c = deep;
    c = mix(c, mix(deep, crown, .42), smoothstep(30., 28., t) * face);
    c = mix(c, crown, smoothstep(12., 10., t) * face);
    c = mix(c, crown * 1.5 + lc * near * .7, smoothstep(3.6, 2.4, t) * face * step(.12, near));
    c = mix(c, deep * .4, smoothstep(58., 76., t));
    acc = vec4(mix(acc.rgb, c, a), max(acc.a, a));
  }
  acc.rgb *= .93 + .14 * fbm(p * vec2(.5, .21));
  // uK 2: the same night lit as a furnace, black through crimson to orange
  if (fire > .5) {
    float l = dot(acc.rgb, vec3(.3, .5, .35));
    acc.rgb = vec3(l * 3.4, l * l * 1.7, l * .2 + l * l * .5) + vec3(.012, 0., .006);
    float ang = atan(p.y - L.y, p.x - L.x) * 9.;
    acc.rgb += vec3(.5, .05, .02) * smoothstep(.62, .66, fbm9(vec2(ang + 3. * fbm(p * .006), length(p - L) * .004 - uT * 2.))) * exp(-length(p - L) / 700.);
  }
  o = vec4(acc.rgb * (front > .5 ? acc.a : 1.), front > .5 ? acc.a : 1.);
}`;

// ---- the flame: soft layers with their own light, no drawn edge. uB: foot x, foot y, height, gathered 0..1. uA.x: half width, uK: lamp
const FLAME = glsl`
float S, T, W, H;
float shape(vec2 q, float ws, float hs, float lift) {
  float d = 1e4;
  float n = S > .995 ? 1. : 5.;
  for (float k = 0.; k < n; k++) {
    float off = k == 0. ? 0. : k == 1. ? -1.45 : k == 2. ? 1.3 : k == 3. ? -.7 : .75;
    float hh = k == 0. ? .5 : k == 1. ? .28 : k == 2. ? .34 : k == 3. ? .44 : .22;
    float a = mix(hh, 1., S), b = mix(.42, 1., S), hk = H * hs * a, u = (q.y - lift) / hk, uc = clamp(u, 0., 1.);
    float x = q.x - W * off * (1. - S) * (1. - .45 * uc);
    x += W * (1. - S) * (.7 * (noise(vec2(q.y / H * 14. - T * 6., k * 9.)) - .5) - off * .5 * uc * uc) * (.3 + uc);
    x += W * .09 * sin(u * 3.4 - T * 1.7 + k) * uc * uc;
    float w = u < .24 ? sqrt(max(0., 1. - .8 * pow((.24 - u) / .24, 2.))) : pow(max(0., 1. - pow((uc - .24) / .76, 1.55)), 1.18);
    w *= W * ws * b;
    float di = u < 0. ? length(vec2(x * .7, q.y - lift)) : u > 1. ? length(vec2(x, q.y - lift - hk)) : (abs(x) - w) * .86;
    d = min(d, di);
  }
  return d;
}
void main() {
  vec2 p = sheet();
  S = smoothstep(0., 1., uB.w); T = floor(uT * 12.) / 12.;
  float lamp = uK;
  H = uB.z * mix(.06, 1., lamp); W = uA.x * mix(.2, 1., sqrt(max(lamp, 0.)));
  if (lamp <= .001) { o = vec4(0); return; }
  vec2 q = vec2(p.x - uB.x, uB.y - p.y);
  float u = clamp(q.y / H, 0., 1.);
  float streak = fbm(vec2(q.x / (W * (1.05 - u * u * .9)) * 3.4, q.y / H * 2.6 - T * .5)) - .5;
  float d0 = shape(q, 1., 1., 0.);
  vec3 col = vec3(0); float a = 0.;
  float out_ = max(d0, 0.);
  vec3 glow = vec3(.14, .08, .66) * exp(-out_ / (W * 1.5)) * .5 + vec3(.3, .2, .95) * exp(-out_ / (W * .34)) * .5 + vec3(.55, .42, 1.) * exp(-out_ / (W * .07 + 1.)) * .35;
  // the mantle: thin violet at its skin, dark in its middle, so the inner flame stands in it
  float k = smoothstep(W * .1, -W * .1, d0);
  float rim = exp(min(d0, 0.) / (W * .2));
  vec3 c = mix(vec3(.085, .04, .42), vec3(.36, .24, .96), rim) + vec3(.25, .18, .4) * pow(rim, 5.);
  c *= 1. + .5 * streak * (1. - rim * .5);
  col = mix(col, c, k); a = max(a, k * mix(.93, .5, smoothstep(.75, 1., u)));
  float d1 = shape(q, .68, .84, H * .012);
  k = smoothstep(W * .14, -W * .14, d1);
  c = mix(vec3(.02, .13, .56), vec3(.1, .55, .98), exp(min(d1, 0.) / (W * .16))) * (1. + .6 * streak);
  col = mix(col, c, k * .95);
  float d2 = shape(q, .44, .62, H * .022);
  k = smoothstep(W * .13, -W * .11, d2);
  c = mix(vec3(.12, .72, .86), vec3(.55, 1.05, 1.1), exp(min(d2, 0.) / (W * .1))) * (1. + .3 * streak);
  col = mix(col, c, k);
  float d3 = shape(q, .25, .4, H * .034);
  k = smoothstep(W * .12, -W * .1, d3);
  col = mix(col, vec3(1.25, 1.5, 1.4), k);
  // the cool heart at the wick and the dark of the wick itself
  vec2 v = vec2(q.x / (W * .15), (q.y - H * .075) / (H * .06));
  float heart = smoothstep(1.3, .4, length(v)) * S;
  col = mix(col, vec3(.04, .16, .5), heart * .9);
  col += vec3(.0, .25, .8) * exp(-length(vec2(q.x / (W * .7), (q.y - H * .01) / (H * .035)))) * .5;
  o = vec4((col * a + glow * (1. - a)) * smoothstep(0., .06, lamp), a * smoothstep(0., .06, lamp));
}`;

// ---- the cloud layer overhead, torn open on a moon. uB: hole x, y, radius, the layer's lower edge. uK: how much moonlight ----------
const TEAR = glsl`
void main() {
  vec2 p = sheet(), C = uB.xy; float R = uB.z, low = uB.w;
  vec2 q = p + 40. * (vec2(fbm9(p * .011), fbm9(p * .011 + 5.)) - .5);
  float e = length((q - C) * vec2(.82, 1.)) - R * (1. + .5 * (fbm(normalize(q - C + .001) * 2.6 + 4.) - .5));
  float ly = q.y - (low + 90. * (fbm(vec2(q.x * .006, 2.)) - .5) + 24. * abs(sin(q.x * .021 + 2. * fbm(q * .01))));
  float cov = smoothstep(3., -3., ly), hole = smoothstep(2., -2., e) * step(1., R);
  float n = fbm9(q * vec2(.0046, .0105) + 1.6 * vec2(fbm(q * .006), fbm(q * .006 + 8.)));
  vec3 c = mix(vec3(.018, .011, .056), vec3(.05, .032, .13), smoothstep(.5, .51, n));
  c = mix(c, vec3(.09, .065, .22), smoothstep(.6, .61, n));
  // the torn lip and the belly take the moon
  float near = exp(-max(e, 0.) / 130.) * step(1., R) * uK;
  c += vec3(.22, .34, .6) * near * (.35 + .65 * smoothstep(.45, .65, n));
  c = mix(c, vec3(.5, .66, .92), smoothstep(16., 13., e + 26. * (n - .5)) * step(1., R) * uK);
  c = mix(c, vec3(.92, .97, 1.), smoothstep(5., 3., e + 12. * (n - .5)) * step(1., R) * uK);
  c += vec3(.2, .24, .5) * smoothstep(-26., -4., ly) * smoothstep(1., -3., ly) * (.4 + near * 2.);
  float a = cov * (1. - hole);
  // through it: pale night, the moon, a few stars
  vec3 sky = mix(vec3(.3, .46, .75), vec3(.045, .06, .19), smoothstep(0., R * 1.2 + 1., length(q - C)));
  float moon = length(p - C - vec2(R * .12, -R * .1)) - min(R * .34, 74.);
  vec3 face = vec3(.93, .96, .98) - vec3(.2, .17, .09) * smoothstep(.5, .56, fbm9(p * .035)) - vec3(.08) * smoothstep(-22., 0., moon);
  sky = mix(sky, face, smoothstep(1.3, -1.3, moon));
  sky += vec3(.3, .42, .7) * exp(-max(moon, 0.) / 30.) * .55;
  vec3 col = c * a + sky * hole * cov * uK;
  float al = max(a, hole * cov * uK);
  o = vec4(col, al);
}`;

export function load(F) {
  F.shader("SFM_SKY", SKY);
  F.shader("SFM_FLAME", FLAME);
  F.shader("SFM_TEAR", TEAR);
}
export function sky(F, t, { light = [640, 300], col = "#5a7cff", k = 1, horizon = 450, reach = 420, near = false, fire = false, cam = {} } = {}) {
  F.sky("SFM_SKY", { t, a: col, aa: k, b: [light[0], light[1], horizon, reach], k: near ? 1 : fire ? 2 : 0, blend: near ? "over" : null, ...cam });
}
export function flame(F, x, y, h, w, { t = 0, gather = 1, lamp = 1, cam = {} } = {}) {
  F.sky("SFM_FLAME", { t, a: [w, 0, 0], aa: 0, b: [x, y, h, gather], k: lamp, blend: "over", ...cam });
}
export function tear(F, t, x, y, r, low, moon = 1, cam = {}) {
  F.sky("SFM_TEAR", { t, b: [x, y, r, low], k: moon, blend: "over", ...cam });
}

// ---- him, far off: one solid black man with a thin cool rim, grown, his long mane swept to one side. x, y his feet, h his height ----
// his outline on a sheet of its own, feet at 0 and 116 to the crown; the film's change throws it on the sand
export function silhouette(s, s2) {
  const legs = [[-18, 0, 1], [-15, -4], [-13, -30], [-11, -58], [11, -58], [13, -30], [15, -4], [19, 0, 1], [9, 0, 1], [7, -6], [4, -30], [0, -46, 1], [-4, -30], [-7, -6], [-8, 0, 1]];
  // shoulders, two hanging arms with shut fists, the coat's hem torn into three tails that move
  const coat = [[-6, -96], [-16, -92], [-21, -86], [-23, -70], [-25, -56], [-25, -46], [-23, -42, 1], [-18, -44, 1], [-18, -56], [-15, -74], [-12, -60], [-13, -48], [-18 - 4 * s, -32], [-24 - 9 * s, -16 - 3 * s2, 1], [-12 - 4 * s, -24, 1], [-10 - 5 * s2, -12 + s, 1], [-3, -34], [3 + 2 * s2, -20 + 2 * s, 1], [8, -32, 1], [17 + 7 * s2, -17 - 2 * s, 1], [15, -30], [27 + 10 * s2, -24 - 4 * s, 1], [17, -40], [13, -50], [12, -60], [15, -74], [18, -56], [18, -44, 1], [23, -42, 1], [25, -46], [25, -56], [23, -70], [21, -86], [16, -92], [6, -96]];
  const head = [[-4, -94], [-6, -98], [-8, -101], [-8, -106], [-4, -111], [3, -112], [8, -108], [8, -100], [5, -94]];
  // four long locks combed back to one side, cut blunt at their ends
  const locks = [
    [[-9, -105], [-6, -113], [2, -116], [12, -114], [22, -108], [31 + 3 * s, -99 + 2 * s2, 1], [27 + 3 * s, -93 + 2 * s2, 1], [17, -102], [6, -108], [-3, -108]],
    [[0, -112], [11, -110], [19, -101], [25 + 4 * s2, -88], [30 + 5 * s2, -80 + s, 1], [23 + 5 * s2, -76 + s, 1], [16, -88], [11, -98], [3, -104]],
    [[4, -106], [13, -98], [17, -84], [18 + 4 * s, -70], [21 + 5 * s, -62, 1], [13 + 5 * s, -60, 1], [10, -76], [8, -92], [2, -101]],
    [[-3, -112], [-9, -110], [-12, -104], [-13 - s, -97, 1], [-9 - s, -96, 1], [-7, -103], [-2, -108]],
  ];
  const up = (q) => q.map(([a, b, c]) => [a, b - 5, c]);
  return [legs, coat, up(head), ...locks.map(up), [[-4, -100], [4, -100], [5, -94], [-5, -94]]];
}
export function shade(P, x, y, h, { t = 0, rim = "#8ff4ff", back = false, wind = 1 } = {}) {
  const k = h / 116, s = wind * Math.sin(t * 7), s2 = wind * Math.sin(t * 9.3 + 1);
  const m = (q) => q.map(([a, b, c]) => [x + a * k, y + b * k, c]);
  for (const q of silhouette(s, s2)) P.fill(m(q), { col: "#020106", ink: "#020106", inkW: Math.max(1, 1.2 * k), wob: 0.2 });
  const edge = (q, w = 1) => P.line(m(q), [0, w * k, w * k, 0], rim, { wob: 0 });
  edge([[-6, -96], [-16, -92], [-21, -86], [-23, -70], [-25, -54]], 1.1);
  edge([[16, -92], [21, -86], [23, -70], [25, -52]], 1.3);
  edge([[2, -121], [12, -119], [22, -113], [31 + 3 * s, -104 + 2 * s2]], 1.5);
  edge([[8, -111], [18, -106], [25 + 4 * s2, -93], [30 + 5 * s2, -85 + s]]);
  edge([[8, -106], [13, -103], [17, -89], [18 + 4 * s, -75], [21 + 5 * s, -67]], 0.8);
  edge([[-4, -116], [-9, -113], [-12, -106]], 0.9);
  edge([[13, -48], [18 + 3 * s2, -38], [27 + 10 * s2, -24 - 4 * s]]);
  edge([[11, -56], [13, -30], [15, -4]], 0.9);
  edge([[-11, -56], [-13, -30], [-15, -4]], 0.7);
  if (back) edge([[12, -96], [16, -82], [18 + 4 * s, -68]], 0.7);
}

// ---- motes and coals rising round a flame --------------------------------------------------------------------------------------------
export function motes(P, t, x, y, { n = 70, spread = 420, rise = 520, col = [0.4, 1.3, 1.5], seed = 0, size = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed), v = 0.05 + 0.09 * hash(i + seed + 1), f = (hash(i + seed + 2) + t * v) % 1;
    const px = x + (a - 0.5) * spread * 2 * (0.3 + f) + 14 * Math.sin(t * 1.3 + i), py = y - f * rise, r = size * (0.7 + 2.2 * hash(i + seed + 3) ** 3) * (1 - 0.5 * f);
    P.fill(oval(px, py, r, r * (1.4 + 1.6 * hash(i + seed + 4)), 8, (a - 0.5) * 0.6), { col: i % 5 ? col : [1.1, 0.7, 1.7], add: 1, a1: 0.85 * Math.sin(Math.PI * f), wob: 0 });
    if (r > 2) P.fill(oval(px, py, r * 3.6, r * 4.4, 10), { col, add: 1, soft: r * 3, a1: 0.14 * Math.sin(Math.PI * f), wob: 0 });
  }
}
// short parallel strokes: the pen's shading on a face of stone
export function hatch(P, x, y, w, h, ang, col, { n = 9, lw = 2, a = 0.9, seed = 1 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const u = (i / Math.max(1, n - 1) - 0.5) * w, v = (hash(i + seed) - 0.5) * h * 0.35, L = h * (0.55 + 0.5 * hash(i + seed + 7));
    const cx = x + u - s * v, cy = y + c * v;
    P.line([[cx - c * L * 0.5, cy - s * L * 0.5], [cx + c * L * 0.5, cy + s * L * 0.5]], [0, lw, 0], col, { a1: a, wob: 0.3 });
  }
}

// ---- the broken ring: a floor in perspective, its columns behind, its kerb before, the rock hanging under it --------------------------
const ROCK = { dark: "#030209", base: "#0e0a24", lit: "#1f1848", hi: "#8a7cf0" };
const column = (P, x, y, w, h, seed, side) => {
  const top = y - h, tone = { ...ROCK, hi: "#7f8ff0" };
  B.facet(P, [[x - w, y], [x - w * 0.86, top + 16 * hash(seed)], [x - w * 0.3, top - w * 1.1 * hash(seed + 1)], [x + w * 0.1, top + w * 0.5], [x + w * 0.55, top - w * 0.6 * hash(seed + 2)], [x + w * 0.9, top + 8], [x + w, y]], { tones: tone, seed, ink: 2.6, ridge: 0.05, key: [0.8 * side, -0.6] });
  P.line([[x + side * w * 0.88, y - 4], [x + side * w * 0.8, top + 12]], [0, Math.max(1.4, w * 0.16), 0], "#7fd8ff", { a1: 0.9 });
  for (let j = 1; j < 4; j++) { const yy = y - (h * j) / 4; P.line([[x - w, yy], [x, yy + 3], [x + w, yy - 2]], [1.6, 2, 1.6], "#020107"); }
};
export function ring(P, cx, cy, rx, ry, { flameX = cx, lamp = 1, seed = 3, cracks = 1 } = {}) {
  // columns on the far side, smaller toward the back
  for (const [a, h, w] of [[3.36, 0.34, 0.085], [3.75, 0.55, 0.062], [4.06, 0.24, 0.05], [4.4, 0.4, 0.04], [5.02, 0.22, 0.04], [5.3, 0.48, 0.056], [5.68, 0.3, 0.064], [6.06, 0.38, 0.088]]) {
    const x = cx + rx * 0.93 * Math.cos(a), y = cy + ry * 0.93 * Math.sin(a);
    column(P, x, y + 4, w * rx * 0.6, h * rx * 0.62, seed + (a * 10 | 0), x < flameX ? 1 : -1);
  }
  // the lintel still standing across two of them
  B.facet(P, [[cx - rx * 0.86, cy - ry * 0.42 - rx * 0.26], [cx - rx * 0.6, cy - ry * 0.6 - rx * 0.29], [cx - rx * 0.58, cy - ry * 0.6 - rx * 0.25], [cx - rx * 0.66, cy - ry * 0.55 - rx * 0.235], [cx - rx * 0.86, cy - ry * 0.4 - rx * 0.21]], { tones: ROCK, seed: 44, ink: 2.4 });
  // the rock under it, hanging into the cloud
  const under = [[cx - rx, cy, 1], [cx - rx * 0.6, cy + ry * 0.82], [cx, cy + ry], [cx + rx * 0.6, cy + ry * 0.82], [cx + rx, cy, 1], [cx + rx * 0.9, cy + ry * 1.5, 1], [cx + rx * 0.74, cy + ry * 1.25, 1], [cx + rx * 0.56, cy + ry * 2.7, 1], [cx + rx * 0.4, cy + ry * 1.9, 1], [cx + rx * 0.14, cy + ry * 3.6, 1], [cx - rx * 0.04, cy + ry * 2.3, 1], [cx - rx * 0.3, cy + ry * 3.0, 1], [cx - rx * 0.48, cy + ry * 1.75, 1], [cx - rx * 0.7, cy + ry * 2.2, 1], [cx - rx * 0.83, cy + ry * 1.1, 1], [cx - rx * 0.93, cy + ry * 1.45, 1]];
  P.fill(under, { col: "#0b0720", col2: "#03020a", grad: [cx, cy + ry * 0.8, cx, cy + ry * 2.6], hard: 0.5, jag: 26, ink: "#020107", inkW: 4, tex: 0.6 });
  for (let i = 0; i < 18; i++) {
    const u = hash(seed + i) * 2 - 1, x = cx + u * rx * 0.86, y = cy + ry * (1.05 + 1.3 * hash(seed + i + 9) * (1 - Math.abs(u))), r = rx * (0.02 + 0.05 * hash(seed + i + 5));
    P.line([[x - r, y - r * 0.4], [x, y + r * 2.2]], [r * 0.16, 0], "#241b52", { clip: under });
    P.line([[x - r, y - r * 0.4], [x + r * 0.9, y - r * 0.2]], [0, r * 0.22, 0], "#3d2f86", { clip: under });
  }
  // the floor: dressed slabs in rings, two tones, the light lying on it in hard steps
  const top = oval(cx, cy, rx, ry, 48).map(([x, y], i) => [x + (i % 3 ? 0 : 9 * (hash(i + seed) - 0.5)), y + (i % 4 ? 0 : 5 * (hash(i) - 0.5)), i % 2]);
  P.fill(top, { col: "#19124a", col2: "#0b0826", grad: [cx, cy - ry * 0.3, cx, cy + ry], hard: 0.35, jag: 20, ink: "#020107", inkW: 4, tex: 0.7 });
  const c = { clip: top };
  for (const [r, col, a] of [[0.74, [0.05, 0.1, 0.42], 0.5], [0.48, [0.06, 0.26, 0.56], 0.6], [0.24, [0.14, 0.62, 0.74], 0.7]]) P.fill(oval(flameX, cy, rx * r, ry * r, 40), { ...c, col, add: 1, soft: 3, a1: a * lamp, wob: 1.6 });
  for (const r of [0.3, 0.52, 0.74, 0.9]) {
    const q = Array.from({ length: 49 }, (_, i) => [cx + rx * r * Math.cos((i / 48) * 6.283), cy + ry * r * Math.sin((i / 48) * 6.283)]);
    P.line(q, [2.2, 2.2], "#030212", c);
    P.line(q.map(([x, y]) => [x, y + 2.6]), [1.1, 1.1], "#5b62c8", { ...c, a1: 0.55 });
  }
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * 6.283 + 0.17 * hash(i), r0 = [0.3, 0.52, 0.74][i % 3];
    P.line([[cx + rx * r0 * Math.cos(a), cy + ry * r0 * Math.sin(a)], [cx + rx * (r0 + 0.22) * Math.cos(a), cy + ry * (r0 + 0.22) * Math.sin(a)]], [1.8, 1.4], "#030212", c);
  }
  if (cracks) for (const [a, i] of [[0.5, 1], [1.9, 2], [2.8, 3], [4.6, 4], [5.6, 5]]) P.line(B.zig([cx + rx * 0.14 * Math.cos(a), cy + ry * 0.14 * Math.sin(a)], [cx + rx * 1.02 * Math.cos(a), cy + ry * 1.02 * Math.sin(a)], 8, ry * 0.08, i + seed), [5 * cracks, 2.4, 0], "#020107", c);
  // the kerb before: broken blocks, black, their tops catching the light
  for (let i = 0; i < 17; i++) {
    const a = 0.12 + (i / 16) * 2.9 + 0.05 * (hash(i + seed) - 0.5);
    if (i === 8 || i === 9 || hash(i * 3 + seed) < 0.2) continue;
    const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), w = rx * (0.038 + 0.03 * hash(i + 4)), h = rx * (0.02 + 0.06 * hash(i + 6) ** 2);
    B.facet(P, [[x - w, y + h * 0.6], [x - w * 0.9, y - h * 0.7], [x - w * 0.1, y - h * 1.3], [x + w * 0.9, y - h * 0.8], [x + w, y + h * 0.5], [x, y + h]], { tones: ROCK, seed: 60 + i, ink: 2.6, ridge: 0.08, key: [x < flameX ? 0.6 : -0.6, -0.8] });
    P.line([[x - w * 0.85, y - h * 0.76], [x - w * 0.1, y - h * 1.3], [x + w * 0.85, y - h * 0.84]], [0, 2.2, 0], "#8fb4ff", { a1: 0.85 * lamp });
  }
}
// near the lens, out of the light: black masonry at the frame's sides, one cold edge each
export function posts(P, dx = 0, col = "#6f86ff") {
  const list = [
    [[-60, 760], [-60, 188], [18, 214], [40, 168], [86, 236], [70, 300], [112, 318], [96, 520], [138, 566], [126, 760]],
    [[118, 760], [140, 650], [214, 622], [262, 668], [318, 652], [356, 760]],
    [[1340, 760], [1340, 96], [1262, 142], [1232, 118], [1196, 214], [1220, 250], [1174, 276], [1190, 540], [1140, 612], [1156, 760]],
    [[944, 760], [982, 680], [1050, 694], [1092, 640], [1180, 760]],
  ];
  list.forEach((q, i) => {
    const s = i < 2 ? -1 : 1, m = q.map(([x, y]) => [x + s * dx, y, 1]);
    P.fill(m, { col: "#04020b", ink: "#000000", inkW: 5, tex: 0.6, rim: col, rimW: 7, rimDir: [-s * 0.85, -0.5], wob: 0.5 });
    const c = { clip: m };
    for (let j = 0; j < 9; j++) { const [x, y] = m[1 + (j % (m.length - 2))], yy = y + 40 + 50 * hash(i * 9 + j); P.line(B.zig([x, yy], [x - s * -90 * (hash(j) - 0.2), yy + 60], 4, 8, j + i), [2.6, 1.4, 0], "#171142", c); }
    hatch(P, (m[1][0] + m.at(-2)[0]) / 2 + s * 20, 640, 90, 110, 1.9, "#1c1650", { ...c, n: 8, seed: i });
  });
}

// ---- 6.95-7.65: his bowed head comes up through the frame, black against the flame as its torn tongues close; then the whole night ----
// his black profile against the flame, facing right: a blunt seal muzzle, the long mane swept back with blunt ends
const BUST = [[-30, -250], [90, -236], [128, -150], [112, -66], [150, 70], [320, 190], [384, 520, 1], [-214, 520, 1], [-184, 210], [-104, 62], [-150, 6], [-204, -6], [-232, -30], [-242, -70], [-228, -106], [-188, -120], [-156, -130], [-132, -188], [-90, -232]];
// one swept mass ending in blunt steps, and the short lock over the brow
const MANE = [
  [[-150, -198], [-96, -256], [20, -302], [140, -304], [252, -262], [348, -188, 1], [320, -146, 1], [262, -172, 1], [334, -88, 1], [298, -54, 1], [224, -110, 1], [276, 22, 1], [230, 48, 1], [172, -40, 1], [192, 92, 1], [136, 114, 1], [96, 20], [44, -92], [-40, -176]],
  [[-84, -230], [-148, -208], [-182, -150, 1], [-148, -140, 1], [-120, -184], [-70, -212]],
];
const LOCKS = [[[-60, -256], [90, -292], [220, -260], [326, -180]], [[-30, -236], [110, -250], [214, -184], [306, -82]], [[0, -214], [128, -188], [206, -96], [248, 24]], [[-6, -188], [80, -126], [126, -20], [160, 88]]];
function risen(P, x, y, k, tilt, t, lit) {
  const c = Math.cos(tilt), s = Math.sin(tilt), place = (a, b) => [x - (a * c - b * s) * k, y + (a * s + b * c) * k, k], ink = "#05030d";
  const mane = MANE.map((q, i) => q.map(([a, b, f]) => [a + (a > 120 ? 9 * Math.sin(t * 7 + i * 2) : 0), b + (a > 120 ? 7 * Math.sin(t * 9 + i) : 0), f]));
  P.with(place, () => {
    // the flame behind catches him: the same shapes a little over, in its colour
    for (const q of [BUST, ...mane]) P.fill(q.map(([a, b, f]) => [a + 7, b - 9, f]), { col: "#4fb8e8", wob: 0.3 });
    for (const q of [BUST, ...mane]) P.fill(q, { col: ink, ink, inkW: 3, wob: 0.3 });
    for (const [i, q] of LOCKS.entries()) P.line(q, [0, 7, 4, 0], i % 2 ? "#2f3a94" : "#5c8ad0");
    // the shut mouth, the nostril and the whiskers in the light
    P.line([[-216, -36], [-180, -34], [-148, -22]], [0, 4.4, 0], "#4fb8e8");
    P.line([[-232, -92], [-218, -98]], [0, 5, 0], "#4fb8e8");
    for (const q of [[[-188, -56], [-240, -50], [-290, -24]], [[-192, -44], [-234, -26], [-262, 14]], [[-176, -62], [-230, -76], [-284, -70]]]) P.line(q, [3, 1.6, 0], "#d8f8ff");
    // the one lit slit of the eye under a low brow
    if (lit) {
      P.line([[-148, -122], [-118, -112], [-76, -122]], [0, 17, 0], [2.6, 1.3, 0.2]);
      P.line([[-156, -138], [-118, -132], [-66, -146]], [2, 9, 2], ink);
    }
  });
}
// four tongues of the flame torn loose, clear of his head: they lean in and gather into one behind him
function tongues(P, t, g, snap) {
  const all = [[120, 660, -1], [300, 730, -1], [940, 700, 1], [1130, 620, 1]].map(([x0, y0, m], i) => {
    const x = mix(x0, 640 + m * 16, g * g), sway = 24 * Math.sin(t * 11 + i * 2) * (1 - g), w = 34 + 96 * g * g, lean = m * 90 * (1 - g);
    // their tips close on one point
    const tx = mix(x + lean + sway * 1.6, 640, g * g), ty = mix(y0 - 230 - 60 * hash(i), 60 - 60 * snap, g * g), h = y0 - ty;
    return { x, y0, q: [[x - w, y0, 1], [x - w * 1.5 + lean * 0.3, y0 - h * 0.34], [mix(x, tx, 0.6) - w * 0.5 + sway, y0 - h * 0.66], [tx, ty, 1], [mix(x, tx, 0.6) + w * 0.5 + sway, y0 - h * 0.62], [x + w * 1.1 + lean * 0.3, y0 - h * 0.3], [x + w, y0, 1]] };
  });
  // outlines first, then the bodies over them, so the four read as one once they meet
  for (const { q } of all) {
    P.fill(q, { col: [0.08, 0.5, 1.1], add: 1, a1: 0.4, soft: 36 });
    P.fill(q, { col: "#0a2a78", ink: "#0a2a78", inkW: 9, wob: 2.4 });
  }
  for (const { q } of all) P.fill(q, { col: "#1c8ad8", wob: 2.4 });
  for (const { x, y0, q } of all) P.fill(q.map(([a, b, c]) => [mix(x, a, 0.5), mix(y0, b, 0.74), c]), { col: "#8ff4ff", wob: 2 });
}
const WIDEGIANTS = [[-52, -15.6, -100], [52, -15.6, -100]];
const AHEAD = { eye: [0, 0, 0], to: [0, 0, -1], fov: 40, roll: 0 };
// the whole night: the ring over the clouds, him a small black shape, the one flame over him taller than every ruin
export function wide(F, t, u = 0) {
  const d = twos(t), cam = { x: 640, y: 356 + 8 * u, zoom: 1.0 + 0.05 * u };
  F.begin(NIGHT);
  sky(F, t, { light: [640, 330], col: "#6a6cff", k: 1, horizon: 408, reach: 430, cam });
  W.giants(F, AHEAD, { t, open: 0.5, spots: WIDEGIANTS, m: 23 });
  cels(F, (P) => {
    full(P, "#140c44", { a1: 0.12 });
    // the great ring of stone, broken, standing in the air round the flame
    P.with((x, y) => [640 + (x - 744) * 0.7, 268 + (y - 372) * 0.66, 0.7], () => arch(B.sized(P, 0.7)));
    ring(P, 640, 536, 372, 74, { lamp: 1 });
  }, cam);
  flame(F, 640, 540, 490, 76, { t: d, cam });
  cels(F, (P) => {
    // the flame's light down the stone toward us
    P.fill([[610, 540], [670, 540], [716, 612], [564, 612]], { col: [0.1, 0.6, 0.85], add: 1, soft: 20, a1: 0.45 });
    P.fill([[618, 600, 1], [650, 596, 1], [810, 668, 1], [748, 680, 1]], { col: "#020108", a1: 0.85, soft: 2 });
    P.fill(oval(640, 602, 44, 9), { col: "#020108", a1: 0.9, soft: 3 });
    shade(P, 640, 602, 118, { t: d });
    motes(P, t, 640, 560, { n: 90, spread: 330, rise: 520 });
  }, cam);
  sky(F, t, { light: [640, 420], col: "#5a6cf0", k: 0.9, horizon: 440, reach: 380, near: true, cam });
  cels(F, (P) => { posts(P, 12 * u); motes(P, t * 1.4, 300, 740, { n: 14, spread: 400, rise: 400, size: 2.4, seed: 91 }); }, cam);
  return { ...GRADE, bloom: 0.56, vig: 0.52 };
}
function rising(F, t) {
  // a third of the frame, climbed drawing by drawing through the whole shot; the eye lights as he gets there
  const n = clamp(Math.floor((t - 82 / 12) * 12 + 1e-3), 0, 5), up = [0, 0.24, 0.47, 0.68, 0.86, 1][n];
  const g = smooth(6.84, 7.24, t), snap = n >= 5 ? 1 : 0, d = twos(t), cam = { x: 640, y: 360, zoom: 1.02 + 0.05 * ramp(6.83, 7.3, t) };
  F.begin(NIGHT);
  sky(F, t, { light: [640, 300], col: "#6668ff", k: 0.95 + 0.4 * snap, horizon: 560, reach: 460, cam });
  flame(F, 640, 800, 700 + 120 * snap, 190, { t: d, gather: 0.3 + 0.7 * g, cam });
  cels(F, (P) => { tongues(P, d, g, snap); motes(P, t, 640, 760, { n: 80, spread: 420, rise: 700, size: 1.5 }); }, cam);
  cels(F, (P) => risen(P, mix(548, 566, up), mix(850, 545, up), 1.16, mix(-0.2, 0.05, up), d, n >= 4), cam);
  cels(F, (P) => {
    if (n < 3) for (let i = 0; i < 14; i++) { const x = 340 + 560 * hash(i + 2), y = 280 + 420 * hash(i + 5); P.line([[x, y + 140 + 140 * hash(i)], [x + 6, y]], [0, 4 + 6 * hash(i + 8), 0], i % 3 ? "#8fe9ff" : "#b9a8ff", { a1: 0.6 * (1 - up * 0.6), wob: 0 }); }
    motes(P, t * 1.5, 400, 800, { n: 16, spread: 600, rise: 600, size: 3, seed: 33 });
  }, cam);
  return { ...GRADE, bloom: 0.55, vig: 0.58, flash: snap && t < 7.28 ? 0.14 : 0, flashC: [0.7, 0.95, 1] };
}
export function lamp(F, t) {
  if (t < 7.3 - 1e-3) return rising(F, t);
  return wide(F, t, ramp(7.3, 7.65, t));
}

// ---- 8.08-8.40 one stone face: the lid splits, the light runs down its cheek; far below, the one flame -------------------------------
const STONE = { dark: "#070516", base: "#191440", lit: "#332c74", hi: "#8478d8" };
function face(P, run, open, t) {
  const dome = [[196, 900, 1], [214, 640], [176, 470], [196, 290], [260, 160, 1], [286, 92], [420, 6], [560, -30, 1], [604, 4, 1], [668, -40], [860, -22], [1010, 80], [1096, 214, 1], [1074, 244, 1], [1128, 340], [1118, 520], [1040, 690], [1062, 900, 1]];
  P.fill(dome.map(([x, y, f]) => [x + 10, y - 4, f]), { col: "#4fd6e8", wob: 0.4 });
  P.fill(dome, { col: STONE.base, col2: STONE.dark, grad: [900, 200, 360, 520], hard: 0.6, jag: 60, ink: "#02010a", inkW: 10, tex: 0.75 });
  const c = { clip: dome };
  P.fill([[830, -60], [1180, -60], [1180, 900], [960, 900, 1], [1036, 600], [1050, 340, 1], [962, 130], [860, 40, 1]], { ...c, col: "#2c2a74" });
  P.line([[900, 30], [1040, 150], [1106, 340], [1092, 540], [1024, 690]], [0, 12, 20, 12, 0], "#6f9cf0", c);
  P.fill([[196, -60], [480, -60], [392, 160, 1], [356, 400], [430, 520, 1], [462, 900], [150, 900]], { ...c, col: "#05030f", a1: 0.85 });
  // courses of masonry, sagging with the round of it
  for (let i = 0; i < 7; i++) {
    const y = 36 + i * 118;
    P.line([[180, y - 40], [640, y + 30], [1140, y - 50]], [5, 7, 5], "#02010a", c);
    P.line([[180, y - 30], [640, y + 41], [1140, y - 40]], [2, 2.6, 2], STONE.hi, { ...c, a1: 0.45 });
    for (let j = 0; j < 5; j++) { const x = 250 + j * 180 + 90 * hash(i * 5 + j); P.line(B.zig([x, y + 8], [x + 10, y + 110], 4, 5, i + j), [3.4, 3], "#02010a", { ...c, a1: 0.85 }); }
  }
  // weathering: pits, chips, the pen's shading
  for (let i = 0; i < 150; i++) { const x = 190 + 930 * hash(i + 4), y = -20 + 760 * hash(i + 8), r = 1.6 + 5 * hash(i + 2) ** 3; P.fill(oval(x, y, r, r * 0.7, 6), { ...c, col: i % 3 ? "#05030f" : STONE.hi, a1: 0.7, wob: 0 }); }
  for (const [x, y, w, h, a, s] of [[330, 300, 130, 150, 1.0, 1], [300, 640, 150, 180, 1.1, 2], [520, 70, 150, 80, 0.5, 3], [1000, 620, 110, 140, 2.2, 4], [640, 700, 210, 90, 1.6, 5]]) hatch(P, x, y, w, h, a, "#02010a", { n: 14, lw: 3, seed: s });
  for (const [a, b, s] of [[[700, -30], [640, 150], 3], [[1070, 250], [960, 400], 7], [[240, 420], [380, 560], 9], [[920, 40], [870, 130], 11]]) P.line(B.zig(a, b, 8, 16, s), [2, 11, 0], "#02010a", c);
  // the muzzle: a broad bridge, two blunt pads, the nose, the long shut mouth
  B.facet(P, [[470, 300], [566, 292], [612, 452], [566, 500], [470, 496], [438, 446]], { tones: STONE, seed: 31, ink: 6, ridge: 0.08 });
  for (const q of [[[462, 486], [356, 470], [268, 510], [232, 586], [268, 668], [376, 700], [480, 668], [502, 588]], [[560, 486], [668, 458], [786, 480], [848, 562], [814, 648], [700, 692], [578, 660], [532, 588]]]) {
    const pad = q.map(([x, y]) => [x, y]);
    P.fill(pad, { col: STONE.lit, col2: STONE.base, grad: [pad[3][0] + 260, pad[1][1], pad[0][0] - 120, pad[5][1]], hard: 0.6, ink: "#02010a", inkW: 9, inkV: 1.6, shade: STONE.dark, shadeW: 56, rim: STONE.hi, rimW: 12, rimDir: [0.6, -0.8], tex: 0.75 });
    const mx = pad.reduce((a, p) => a + p[0], 0) / pad.length, my = pad.reduce((a, p) => a + p[1], 0) / pad.length;
    for (let i = 0; i < 11; i++) P.fill(oval(mx - 72 + (i % 4) * 46 + (i > 7 ? 22 : 0), my - 30 + Math.floor(i / 4) * 40, 8, 9, 8), { col: "#02010a", ink: STONE.hi, inkW: 1.6 });
  }
  B.facet(P, [[426, 462], [462, 428], [556, 422], [600, 456], [566, 508], [516, 528], [468, 506]], { tones: { dark: "#02010a", base: "#0c0824", lit: "#2a2462", hi: "#9b90ec" }, seed: 35, ink: 8 });
  P.line([[516, 528], [512, 590], [506, 660]], [12, 10, 3], "#02010a");
  P.line([[286, 720], [392, 716], [506, 694], [640, 714], [772, 694]], [0, 14, 18, 13, 0], "#02010a");
  for (const [i, q] of [[[310, 570], [160, 576], [40, 690]], [[302, 616], [186, 660], [130, 790]], [[330, 650], [262, 720], [246, 830]], [[766, 540], [950, 508], [1150, 566]], [[786, 582], [948, 596], [1070, 716]], [[742, 626], [856, 686], [896, 816]]].entries()) {
    P.line(q, [30, 18, i % 3 === 2 ? 15 : 3], "#02010a");
    P.line(q.map(([x, y]) => [x, y - 4]), [18, 10, i % 3 === 2 ? 9 : 0], STONE.lit);
    P.line(q.map(([x, y]) => [x + 2, y - 10]), [5, 3.6, 0], STONE.hi);
  }
  // the eyes: deep sockets, stone lids, the cold eye in the split
  for (const [x, y, w, o, s] of [[746, 262, 168, open, 1], [350, 276, 96, open * 0.6, 0.66]]) {
    const h = w * 0.5, gap = h * 0.66 * o;
    P.fill([[x - w * 1.28, y - h * 0.24, 1], [x - w * 0.5, y - h * 1.12], [x + w * 0.62, y - h * 1.18], [x + w * 1.32, y - h * 0.5, 1], [x + w * 0.72, y + h * 0.86], [x - w * 0.5, y + h]], { col: "#02010a", a1: 0.94 });
    B.facet(P, [[x - w, y, 1], [x - w * 0.4, y - h * 0.68], [x + w * 0.4, y - h * 0.7], [x + w, y - h * 0.14, 1], [x + w * 0.4, y + h * 0.58], [x - w * 0.4, y + h * 0.62]], { tones: STONE, seed: 70 + s * 3, ink: 7, ridge: 0.05 });
    if (gap > 1) {
      const eye = [[x - w * 0.95, y + 5, 1], [x - w * 0.36, y - gap], [x + w * 0.4, y - gap * 1.06], [x + w * 0.97, y - 10, 1], [x + w * 0.34, y + gap * 0.72], [x - w * 0.38, y + gap * 0.72]];
      P.fill(eye, { col: [0.1, 0.72, 0.82], col2: [0.6, 1.8, 1.65], grad: [x, y + gap, x, y - gap], ink: "#02010a", inkW: 10 });
      P.fill(oval(x + w * 0.04, y - gap * 0.08, w * 0.32, gap * 0.82, 20), { col: [0.7, 1.9, 1.8], clip: eye });
      P.fill([[x - w * 0.02, y - gap * 0.96, 1], [x + w * 0.1, y - gap * 0.1], [x, y + gap * 0.68, 1], [x - w * 0.1, y - gap * 0.06]], { col: "#021018", clip: eye });
      P.line([[x - w * 0.95, y + 5], [x - w * 0.36, y - gap - 10], [x + w * 0.4, y - gap * 1.06 - 13], [x + w * 0.97, y - 18]], [5, 24, 27, 8], "#0a0722");
    } else P.line([[x - w, y], [x - w * 0.3, y + h * 0.2], [x + w * 0.4, y + h * 0.12], [x + w, y - h * 0.14]], [4, 20, 18, 4], "#02010a");
  }
  // the brow ledges over them
  B.facet(P, [[560, 168], [648, 100], [842, 90], [968, 154], [952, 214], [822, 172], [690, 188], [588, 226]], { tones: STONE, seed: 21, ink: 8 });
  B.facet(P, [[206, 188], [288, 134], [404, 148], [476, 222], [436, 240], [358, 198], [240, 224]], { tones: STONE, seed: 22, ink: 8 });
  P.line([[650, 104], [842, 92], [964, 156]], [0, 6, 0], "#8fefff", { a1: 0.8 });
  // the split, and the light out of it, running down the cheek in a branching stream
  const main = [[718, 78], [752, 140], [730, 214], [756, 268], [738, 330], [782, 398], [760, 452], [824, 520], [812, 590], [872, 668], [866, 760]];
  const part = main.slice(0, Math.max(2, Math.round(clamp(run) * main.length)));
  P.line(part, [4, 20, 16, 5], "#01000a", { wob: 1.6 });
  P.line(part, [1, 9, 7, 2], [0.3, 1.3, 1.4], { wob: 1.6 });
  P.line(part, [0, 3.6, 3, 0], [1.6, 2.4, 2.2], { wob: 1.6 });
  P.line(part, [8, 60, 48, 14], [0.05, 0.55, 0.66], { add: 1, soft: 30, a1: 0.45, ...c });
  for (const [q, at] of [[[[756, 268], [826, 300], [846, 356]], 0.4], [[[782, 398], [712, 446], [704, 506]], 0.6], [[[824, 520], [912, 546], [930, 606]], 0.8]]) if (run > at) { P.line(q, [10, 6, 0], "#01000a"); P.line(q, [4.4, 2.6, 0], [0.4, 1.5, 1.5]); }
  if (open > 0) {
    for (const [x, y, rx, ry, a] of [[756, 300, 250, 150, 0.4], [800, 520, 170, 240, 0.3], [356, 290, 130, 90, 0.2]]) P.fill(oval(x, y, rx, ry), { col: [0.06, 0.7, 0.8], add: 1, soft: 130, a1: a * open, clip: dome, wob: 0 });
  }
  // grit off the lids
  for (let i = 0; i < 54 * run; i++) { const k = (t * 1.5 + hash(i + 3)) % 1, x = (i % 4 ? 640 : 300) + 250 * hash(i + 11), y = 300 + 470 * k * k, r = 4 + 12 * hash(i + 9) ** 2; P.fill([[x, y - r, 1], [x + r * 0.9, y, 1], [x - r * 0.3, y + r * 0.8, 1]], { col: i % 3 ? "#241d54" : "#7b70cc", ink: "#02010a", inkW: 2 }); }
}
export function giant(F, t) {
  const n = Math.max(0, nth(t, 97 / 12)), run = [0.32, 0.64, 0.9, 1][Math.min(3, n)], open = [0, 0.3, 0.74, 1][Math.min(3, n)];
  const d = twos(t), u = ramp(8.08, 8.4, t), cam = { x: 640 - 14 * u, y: 360, zoom: 1.0 + 0.08 * outCubic(u), sy: shake(t, [[8.25, 7]])[1] };
  F.begin(NIGHT);
  sky(F, t, { light: [1010, 300], col: "#3a66d8", k: 0.7, horizon: 470, reach: 380 });
  cels(F, (P) => P.with((x, y) => [x * 0.86 + 40, y * 0.86 + 26, 0.86], () => face(P, run, open, d)), cam);
  sky(F, t, { light: [1150, 700], col: "#3f58d0", k: 0.8, horizon: 530, reach: 300, near: true, cam });
  // for size: the ring's near edge far down in the corner, and on it the flame, no taller than a whisker
  cels(F, (P) => { ring(P, 1122, 656, 138, 20, { lamp: 1, cracks: 0, seed: 8 }); }, cam);
  flame(F, 1122, 660, 112, 13, { t: d, cam });
  cels(F, (P) => { shade(P, 1122, 662, 15, { t: d }); posts(P, 70); motes(P, t, 900, 760, { n: 30, spread: 500, rise: 600, size: 1.6, seed: 12 }); }, cam);
  return { ...GRADE, bloom: 0.55, vig: 0.6, flash: n === 2 && smooth(8.25, 8.29, t) < 1 ? 0.06 : 0, flashC: [0.5, 1, 0.95] };
}

// ---- 12.45-13.00 the lock: the ring drops in three drawings and snaps round him, in front of his chest, behind his back ------------
// BASALT seen from under and close: broad at the foot, drawing away upward; turn lifts one shoulder
function looming(P, x, y, s, wide, turn, o, col) {
  const c = Math.cos(turn), n = Math.sin(turn);
  const warp = (px, py) => {
    const h = 700 - py, kx = s * (1.16 - 0.0005 * h), X = (px - 640) * kx * wide, Y = (260 - h * (1 - 0.0002 * h)) * s;
    return [x + X * c - Y * n, y - 260 * s + X * n + Y * c, kx];
  };
  P.with(warp, () => B.basalt(col ? C.solid(P, col) : B.sized(P, 1.1), o));
}
const PINNED = { L: [[336, 322], [322, 462], [430, 552]], R: [[944, 314], [964, 456], [856, 548]] };
const JADE = { dark: "#042a1d", base: "#0e6446", lit: "#22a878", hi: "#c4ffe8" };
// a place on the tilted ring: a its angle, the near half toward the lens. k the perspective there
const hoop = ({ cy, r, drop, tilt }, a) => { const n = Math.sin(a), k = 1 / (1 - 0.3 * n); return { x: 640 + r * Math.cos(a) * (0.82 + 0.18 * k), y: cy + (tilt * Math.cos(a) + drop * n) * k, k, n }; };
function band(P, h, a0, a1) {
  const at = Array.from({ length: 33 }, (_, i) => hoop(h, a0 + ((a1 - a0) * i) / 32)), q = at.map((p) => [p.x, p.y]), w = at.map((p) => 19 * p.k * p.k);
  P.line(q.map(([x, y], i) => [x, y + w[i] * 0.45]), w.map((v) => v * 1.7), "#02140e", { wob: 0 });
  P.line(q, w.map((v) => v * 3), [0.05, 0.75, 0.45], { add: 1, soft: 24, a1: 0.22 * h.glow, wob: 0 });
  P.line(q, w, "#6cffc0", { wob: 0 });
  P.line(q.map(([x, y], i) => [x, y - w[i] * 0.16]), w.map((v) => v * 0.55), [1.9, 2.9, 2.4], { wob: 0 });
}
// one rough block of the twenty-three: its side showing its thickness, its face chiselled, its count cut in
function block(P, h, i) {
  const a = ((i + 0.6 * (hash(i + 31) - 0.5)) / W.N) * 6.2832 + 0.09, p = hoop(h, a), r = 31 * (0.55 + 1.05 * hash(i + 7) ** 1.3) * p.k ** 1.6;
  const lean = Math.atan2(h.tilt * -Math.sin(a) + h.drop * Math.cos(a), Math.abs(h.r * Math.sin(a)) + 120) + 0.7 * (hash(i + 17) - 0.5);
  const c = Math.cos(lean), s = Math.sin(lean), thin = 0.5 + 0.5 * Math.abs(p.n), tall = 0.85 + 0.5 * hash(i + 23);
  const face = Array.from({ length: 6 }, (_, j) => { const b = (j / 6) * 6.2832 + 0.5 + 0.55 * (hash(i * 8 + j) - 0.5), d = r * (0.7 + 0.65 * hash(i * 9 + j)), u = Math.cos(b) * d * thin, v = Math.sin(b) * d * tall; return [p.x + u * c - v * s, p.y + u * s + v * c, 1]; });
  const depth = face.map(([x, y]) => [x - Math.cos(a) * r * 0.55, y + r * 0.42, 1]);
  const tones = p.n < 0 ? { dark: "#021810", base: "#08402d", lit: "#106446", hi: "#4cc496" } : JADE;
  P.fill(oval(p.x, p.y, r * 1.7, r * 1.7), { col: [0.05, 0.7, 0.42], add: 1, soft: r * 1.4, a1: 0.07 * h.glow, wob: 0 });
  for (const q of [depth, face]) P.fill(q, { col: "#030d09", ink: "#020604", inkW: 10 * p.k, wob: 0.4 });
  face.forEach((v, j) => { const k = (j + 1) % 6; P.fill([v, face[k], depth[k], depth[j]], { col: v[1] > p.y ? "#032015" : "#084a33", ink: "#020604", inkW: 2 * p.k, wob: 0.3 }); });
  B.facet(P, face, { tones, seed: 41 + i, ink: 4 * p.k, ridge: 0.22, key: [-0.25, 0.97] });
  // the jade edge toward the line, a crack through the stone
  P.line([face[0], face[1], face[2]].map(([x, y]) => [x, y - 3 * p.k]), [0, 4 * p.k, 0], "#9dffd6", { clip: face, a1: p.n < 0 ? 0.4 : 0.9 });
  P.line(B.zig([p.x - r * 0.4, p.y - r * 0.5], [p.x + r * 0.2, p.y + r * 0.5], 4, r * 0.14, i + 3), [0, 2.6 * p.k, 0], "#02140e", { clip: face });
  if (r > 40) W.numeral(P, i + 1, p.x + r * 0.05, p.y + r * 0.2, r * 0.8, "#02160f");
}
const DROP = [{ cy: 46, r: 760, drop: 62, tilt: -30 }, { cy: 220, r: 672, drop: 78, tilt: -54 }, { cy: 404, r: 560, drop: 100, tilt: -90 }];
export function snapped(F, t) {
  const n = Math.max(0, nth(t, W.LOCK)), d = twos(t);
  const strain = [0, 0, 0, 0.55, 1, 0.3, 0][Math.min(6, n)], held = n >= 2;
  const h = { ...DROP[Math.min(2, n)], glow: [0.6, 0.8, 1.5, 1.1, 1.9, 1.7, 1.2][Math.min(6, n)] };
  h.r += 16 * strain; h.cy -= 10 * strain;
  const x = 640 + 8 * strain, y = 778 - 20 * strain + (n === 2 ? 12 : 0), turn = -0.075 - 0.025 * strain;
  const o = { pose: held ? PINNED : B.ARMS.idle, heat: [1.2, 1.2, 1.5, 1.8, 2, 0.5, 0.04][Math.min(6, n)], eye: n < 5 ? 1.6 : 1.1, wide: held ? -0.75 : 0.6, t: d, gape: 6 + 10 * strain };
  const wide = held ? 0.8 - 0.015 * strain : 0.92;
  const cam = { x: 640, y: 360, zoom: 1.02 + 0.035 * outCubic(ramp(W.LOCK, 13, t)), roll: 0.02, sy: shake(t, [[W.LOCK + 2 / 12, 16]])[1] };
  F.begin(NIGHT);
  sky(F, t, { light: [640, 760], col: "#2fe0b0", k: held ? 0.5 : 0.35, horizon: 640, reach: 520, cam });
  cels(F, (P) => { band(P, h, 3.1416, 6.2832); for (let i = 0; i < W.N; i++) if (Math.sin(((i + 0.5) / W.N) * 6.2832) < 0) block(P, h, i); }, cam);
  cels(F, (P) => {
    // the rims: cold above, hot on one side, the jade of the ring from under him
    looming(P, x - 11, y - 8, 1.3, wide, turn, o, "#ff5a2a");
    looming(P, x + 10, y - 7, 1.3, wide, turn, o, "#8a7cff");
    looming(P, x, y + (held ? 15 : 6), 1.3, wide, turn, o, "#35e6a4");
    looming(P, x, y, 1.3, wide, turn, o);
    P.fill([[-60, 540], [1340, 540], [1340, 800], [-60, 800]], { col: "#030108", a1: 0.5, soft: 90, wob: 0 });
  }, cam);
  cels(F, (P) => {
    if (held) {
      // where it bites: the black it presses into him, and the jade thrown up onto him from it
      const bite = Array.from({ length: 25 }, (_, i) => hoop(h, 0.12 + (i / 24) * 2.9)), press = (dy) => bite.map((p) => [p.x, p.y + dy * p.k]);
      P.line(press(2), [18, 104, 18], "#010104", { a1: 0.88, soft: 3 });
      P.line(press(-44), [0, 6, 6, 0], "#3fe9a8", { a1: 0.5 * h.glow, wob: 1.6 });
      P.fill(oval(640, h.cy - 14, 420, 110), { col: [0.05, 0.75, 0.45], add: 1, soft: 110, a1: 0.11 * h.glow, wob: 0 });
    }
    band(P, h, 0, 3.1416);
    Array.from({ length: W.N }, (_, i) => i).filter((i) => Math.sin(((i + 0.5) / W.N) * 6.2832) >= 0).sort((a, b) => Math.sin(((a + 0.5) / W.N) * 6.2832) - Math.sin(((b + 0.5) / W.N) * 6.2832)).forEach((i) => block(P, h, i));
    if (!held) for (let i = 0; i < 18; i++) { const p = hoop(h, (i / 18) * 6.2832 + 0.2); P.line([[p.x, p.y - 90 - 190 * hash(i + n)], [p.x, p.y - 44]], [0, 13 * p.k, 0], "#8fffd0", { a1: 0.75, wob: 0 }); }
    else {
      // stone chipped off him at the two arms
      const age = n - 2;
      for (const a of [2.62, 0.5]) {
        const p = hoop(h, a), out = a > 1.57 ? -1 : 1;
        if (age < 2) P.fill(Array.from({ length: 16 }, (_, j) => { const b = (j / 16) * 6.2832 + a, q = (j % 2 ? 26 : 70 + 80 * hash(j + out)) * (1 - 0.35 * age); return [p.x + Math.cos(b) * q * 1.2, p.y - 34 + Math.sin(b) * q, 1]; }), { col: [2.2, 3, 2.6], wob: 0 });
        for (let j = 0; j < 9; j++) { const u = hash(j + a * 7), v = hash(j + a * 13), g = 0.35 + 0.3 * Math.min(4, age); C.chip(P, p.x + out * (20 + 220 * u) * g - 40 * out * v, p.y - 40 - 240 * v * g + 60 * g * g, (8 + 22 * hash(j + a)) * (1 - 0.1 * age), j + age, j + 3, { tones: j % 3 ? B.STONE : JADE }); }
      }
    }
    motes(P, d, 640, 760, { n: 46, spread: 640, rise: 700, col: [0.4, 1.6, 1.1], seed: 77 });
  }, cam);
  return { ...GRADE, bloom: 0.55, vig: 0.62, flash: n === 2 ? 0.28 : 0, flashC: [0.55, 1, 0.8] };
}

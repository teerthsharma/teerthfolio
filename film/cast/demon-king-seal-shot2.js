// 2, eye: one violet eye in the black, the film's greatest frame. Light: the iris itself. Moves: the lids part, the sign turns once,
// three rings of invented marks open round it, violet fire at the outer corner.
import { inCubic, outBack, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { sign } from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";

export const DUR = 1.4;

// ---- the eye's own geometry, the same numbers here and in the shader ---------------------------------------------------------------
const O = [165, 296], I = [1116, 452], C = [648, 372], R = 190;
const u01 = (x) => Math.max(0, Math.min(1, (x - O[0]) / (I[0] - O[0])));
const base = (x) => mix(O[1], I[1], (x - O[0]) / (I[0] - O[0]));
const su = (x) => Math.max(0, Math.sin(Math.PI * u01(x) ** 0.8)) ** 0.75;
const sl = (x) => Math.max(0, Math.sin(Math.PI * u01(x) ** 1.25)) ** 0.9;
const shutY = (x) => base(x) + 62 * sl(x);
const upY = (x, k) => mix(shutY(x) - 1, base(x) - 160 * su(x), k);
const loY = (x, k) => mix(shutY(x) + 1, base(x) + 168 * sl(x), Math.min(1, k * 1.15));
const along = (u) => O[0] + (I[0] - O[0]) * u;
const rim = (f, a = 0, b = 1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const x = along(mix(a, b, i / n)); return [x, f(x)]; });

const EYE = glsl`
const vec2 O = vec2(165, 296), I = vec2(1116, 452), C = vec2(648, 372); const float R = 190.;
float u01(float x) { return clamp((x - O.x) / (I.x - O.x), 0., 1.); }
float base(float x) { return mix(O.y, I.y, (x - O.x) / (I.x - O.x)); }
float su(float x) { return pow(max(sin(3.14159 * pow(u01(x), .8)), 0.), .75); }
float sl(float x) { return pow(max(sin(3.14159 * pow(u01(x), 1.25)), 0.), .9); }
float shutY(float x) { return base(x) + 62. * sl(x); }
float upY(float x) { return mix(shutY(x) - 1., base(x) - 160. * su(x), uB.x); }
float loY(float x) { return mix(shutY(x) + 1., base(x) + 168. * sl(x), min(1., uB.x * 1.15)); }
vec2 fur(vec2 p, float s, float seed) {
  vec2 g = floor(p / s); float best = 0., tone = 0.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 id = g + vec2(x, y), h = hash2(id + seed), c = (id + h) * s;
    vec2 d = normalize(normalize(c - vec2(690, 420)) + vec2(-.25, .35) + .5 * (hash2(id + seed + 9.) - .5));
    vec2 q = p - c; float a = dot(q, d), n = abs(dot(q, vec2(-d.y, d.x))), L = s * (1.1 + .8 * h.y), k = clamp(a / L, 0., 1.);
    float w = s * .085 * (1. - k) + .15; float v = smoothstep(w + .9, w - .5, n) * step(0., a) * step(a, L);
    if (v > best) { best = v; tone = hash(id + seed + 4.) * (1. - .5 * k); }
  }
  return vec2(best, tone);
}
void main() {
  vec2 p = sheet(); float t = uT, open = uB.x, glow = uB.y, x = p.x;
  float yu = upY(x), yl = loY(x), inX = step(O.x, x) * step(x, I.x);
  vec2 d = (p - C) * vec2(1, .97); float r = length(d) / R, a = atan(d.y, d.x);
  float near = exp(-dot(p - C, p - C) / (330. * 330.)) * (.25 + .75 * open) * glow;
  float big = fbm(p * .006 + 2.);
  vec3 col = vec3(.010, .006, .022) + vec3(.050, .020, .125) * near + vec3(.012, .008, .024) * big;
  for (int l = 0; l < 3; l++) {
    vec2 f = fur(p + float(l) * 37., 34. - 8. * float(l), float(l) * 17.);
    vec3 hair = mix(vec3(.022, .015, .048), vec3(.24, .16, .45), f.y * f.y) * (.45 + 2.6 * near) + vec3(.42, .18, .92) * pow(f.y, 3.) * (.12 + near) * 1.5;
    col = mix(col, hair, f.x * (.55 + .2 * float(l)));
  }
  float u = u01(x), span = smoothstep(O.x - 70., O.x + 40., x) * smoothstep(I.x + 70., I.x - 40., x);
  float yo = base(x) - 160. * su(x), over = yu - p.y, crease = yo - 26. - 40. * su(x);
  vec3 pelt = col;
  float socket = smoothstep(95., 10., max(yo - p.y, p.y - yl)) * span;
  col *= 1. - .4 * socket;
  float lid = step(0., over) * smoothstep(crease - 2., crease + 2., p.y) * inX;
  if (lid > 0.) {
    float k = clamp((p.y - crease) / max(yu - crease, 1.), 0., 1.);
    vec3 skin = mix(vec3(.085, .048, .185), vec3(.43, .31, .72), pow(k, 1.3)) * (.82 + .3 * noise(vec2(p.x * .02, p.y * .2))) * (.55 + .45 * smoothstep(1., .55, u)) * (.62 + .38 * min(open, 1.));
    skin += vec3(.24, .15, .48) * smoothstep(.02, .0, abs(k - .52 - .08 * sin(u * 9.)) - .09) * su(x) * min(open, 1.) * smoothstep(.85, .45, u);
    skin = mix(skin, vec3(.022, .008, .060), smoothstep(16., 8., over - 12.) * open);
    vec2 dome = (p - vec2(C.x - 70., base(C.x) - 55.)) / vec2(330., 105.);
    skin = skin * (1. + (1. - clamp(open, 0., 1.)) * (.3 * exp(-dot(dome, dome) * 1.4) - .5 * smoothstep(60., 0., over))) + (pelt - .035) * 1.7;
    col = mix(col, max(skin, 0.), lid * smoothstep(crease - 2., crease + mix(44., 2., min(open, 1.)), p.y));
  }
  col = mix(col, vec3(.004, .001, .012), smoothstep(5., 1.5, abs(p.y - crease)) * su(x) * inX * (.25 + .75 * min(open, 1.)));
  col += vec3(.30, .17, .62) * smoothstep(4., 1., abs(p.y - crease + 9.)) * su(x) * smoothstep(.9, .3, u) * inX * near;
  float wet = p.y - yl;
  col += vec3(.34, .18, .66) * smoothstep(15., 11., wet) * step(0., wet) * inX * sqrt(sl(x)) * near + vec3(.9, .65, 1.5) * smoothstep(2.6, .4, abs(wet - 4.)) * inX * sl(x) * near * .7;
  float inside = smoothstep(-.8, .8, p.y - yu) * smoothstep(.8, -.8, p.y - yl) * inX;
  if (inside > 0.) {
    float under = p.y - yu - 10. * noise(vec2(x * .02, 1.)), corner = smoothstep(.0, .2, u) * smoothstep(1., .8, u);
    vec3 e = mix(vec3(.17, .09, .36), vec3(.50, .43, .72), corner) + vec3(.10, .07, .16) * smoothstep(60., 140., under);
    e = mix(e, vec3(.085, .030, .225), smoothstep(62., 56., under) * .88);
    e += vec3(.30, .02, .50) * exp(-max(r - 1., 0.) * 4.5) * glow;
    float vn = abs(noise(vec2(a * 9., r * 2.2) + .7 * noise(p * .03)) - .5);
    e += vec3(.20, .03, .34) * smoothstep(.045, .0, vn) * smoothstep(1.06, 1.35, r) * smoothstep(2.3, 1.5, r);
    if (r < 1.04) {
      float turn = a + .12 * sin(t * 2.3 + r * 5.);
      float fib = noise(vec2(turn * 30., r * 2.6 - t * .5)), fine = noise(vec2(turn * 95., r * 6. - t * .8)), wide = noise(vec2(turn * 11., r * 1.7 + 4.));
      float low = smoothstep(-.7, .95, d.y / R);
      vec3 ir = mix(vec3(.12, .010, .42), vec3(.66, .09, 1.55), low);
      ir *= .55 + .9 * wide;
      ir += vec3(.95, .42, 1.9) * pow(fib, 4.) * 2.2 * (.35 + low);
      ir += vec3(1.6, 1.1, 2.6) * smoothstep(.72, .9, fine) * smoothstep(.66, .80, r) * smoothstep(1., .84, r) * (.3 + low);
      ir *= 1. - .6 * smoothstep(.34, .2, fine) * smoothstep(.66, .8, r);
      float torn = r - .715 - .055 * (noise(vec2(turn * 22., 3.)) - .5) - .03 * (noise(vec2(turn * 61., 8.)) - .5);
      ir += vec3(1.7, .9, 2.7) * smoothstep(.028, .006, abs(torn)) + vec3(.6, .12, 1.3) * exp(-abs(torn) * 24.);
      ir += vec3(1.0, .36, 1.7) * smoothstep(.50, .86, r) * smoothstep(.93, .84, r) * smoothstep(.25, .95, d.y / R);
      float disc = smoothstep(.668, .648, r + .012 * (noise(vec2(a * 40., 2.)) - .5));
      vec3 ground = vec3(.045, .004, .135) + vec3(.09, .012, .28) * pow(noise(vec2(a * 46., r * 3.)), 3.) + vec3(.42, .12, 1.0) * exp(-r * r * 26.) + vec3(.10, .015, .30) * smoothstep(.45, .66, r);
      ir = mix(ir, ground * (.8 + .2 * glow), disc);
      ir += vec3(.85, .45, 1.7) * smoothstep(.014, .002, abs(r - .655));
      for (int k = 0; k < 6; k++) {
        float b = float(k) * 1.0472 + uB.z + .5236 - 1.5708;
        ir += vec3(1.5, .9, 2.6) * smoothstep(.026, .012, length(d / R - .585 * vec2(cos(b), sin(b))));
      }
      ir = mix(ir * glow, vec3(.022, .001, .085), smoothstep(.885, .935, r));
      ir += vec3(.75, .20, 1.6) * smoothstep(.02, .004, abs(r - .985)) * (.4 + low);
      e = mix(e, ir, smoothstep(1.015, .995, r));
    }
    float lick = fbm(vec2(a * 7., r * 5. - t * 4.5)) + .25 * noise(vec2(a * 23., r * 9. - t * 8.));
    float tongue = smoothstep(.62, .80, lick - (r - 1.) * 1.15) * step(.99, r);
    e += vec3(.72, .13, 1.65) * tongue * glow * smoothstep(.1, .5, open);
    e *= 1. - .58 * smoothstep(46., 36., under) - .2 * smoothstep(16., 6., under);
    col = mix(col, e, inside);
  }
  col += vec3(.30, .05, .68) * exp(-abs(r - 1.) * 2.6) * (1. - inside) * open * glow * .16;
  col += vec3(.75, .28, 1.7) * exp(-abs(p.y - shutY(x)) / 7.) * inX * sl(x) * (1. - smoothstep(0., .22, open));
  o = vec4(col, 1);
}`;

const FIRE = glsl`
vec4 tongue(vec2 p, vec2 root, vec2 dir, float L, float W, float seed) {
  vec2 q = p - root; float s = dot(q, dir), k = s / max(L, 1.), n = dot(q, vec2(-dir.y, dir.x)) - .0007 * s * s + 16. * sin(s * .022 - uT * 11. + seed) * clamp(k, 0., 1.);
  if (k < -.06 || k > 1.25) return vec4(0);
  float w = W * pow(max(sin(3.14159 * clamp(.14 + .86 * k, 0., 1.)), 0.), .8) + 1.;
  float noi = fbm(vec2(s * .024 - uT * 6.5 + seed, n * .060 + seed)) - .5;
  float v = 1. - abs(n + 58. * noi * clamp(k, 0., 1.)) / w + 1.9 * noi * clamp(.2 + k, 0., 1.) - smoothstep(.55, 1.2, k) * 1.2;
  float body = smoothstep(.0, .10, v), mid = smoothstep(.40, .46, v), core = smoothstep(.74, .80, v) * smoothstep(.34, .10, k);
  vec3 c = mix(vec3(.24, .012, .62), vec3(.80, .24, 1.75), mid); c = mix(c, vec3(2.3, 1.8, 3.1), core);
  return vec4(c, body * (.86 + .14 * mid) * smoothstep(-.06, .04, k));
}
void main() {
  vec2 p = sheet(); float k = uB.x; vec4 acc = vec4(0);
  if (uB.y > .5) p.x = 392. - p.x;
  float c = cos(uB.z), s = sin(uB.z); p = mat2(c, s, -s, c) * (p - vec2(196, 290)) + vec2(196, 290);
  vec4 f[3] = vec4[](tongue(p, vec2(226, 282), normalize(vec2(-.90, -.44)), 250. * k, 36. * k, 1.), tongue(p, vec2(256, 258), normalize(vec2(-.58, -.81)), 215. * k, 25. * k, 7.), tongue(p, vec2(208, 306), normalize(vec2(-.99, .02)), 185. * k, 22. * k, 13.));
  for (int i = 0; i < 3; i++) acc = vec4(f[i].rgb * f[i].a, f[i].a) + acc * (1. - f[i].a);
  float halo = exp(-length((p - vec2(150, 230)) * vec2(1, 1.5)) / 90.) * k;
  o = vec4(acc.rgb + vec3(.35, .06, .8) * halo, acc.a);
}`;

function brows(P, t) {
  for (let i = 0; i < 6; i++) {
    const x = 800 + 44 * i + 9 * Math.sin(i * 4), y = 190 + 11 * i, w = 5 * Math.sin(t * 3.1 + i), L = 230 - 14 * i;
    const q = [[x, y], [x - 0.22 * L, y - 0.4 * L], [x - 0.62 * L + w, y - 0.6 * L + w], [x - L + 2 * w, y - 0.55 * L + 2 * w + 8 * i]];
    P.line(q, [6, 4, 2.2, 0], "#05030c", { a1: 0.9 }); P.line(q, [2.8, 2, 1, 0], i % 2 ? "#cfc2f2" : "#8d7cc4");
  }
}
const LOCKS = [[[1010, -40], [746, 166], 92, -70], [[1150, -20], [872, 262], 138, -88], [[1280, 0], [1016, 332], 150, -84], [[1370, 90], [1148, 420], 140, -66], [[1400, 250], [1228, 560], 100, -44], [[860, -60], [640, 112], 62, -46], [[1190, -30], [1052, 176], 80, 40]];
function hair(P, t) {
  LOCKS.forEach(([root, tip, w, bow], i) => {
    const e = [tip[0] + 14 * Math.sin(t * 3.4 + i * 1.9), tip[1] + 9 * Math.cos(t * 2.8 + i)], dx = e[0] - root[0], dy = e[1] - root[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, s = ny > 0 ? -1 : 1;
    const at = (u, v, c) => [root[0] + dx * u + nx * (v * w * 0.5 + bow * Math.sin(Math.PI * u)), root[1] + dy * u + ny * (v * w * 0.5 + bow * Math.sin(Math.PI * u)), ...(c ? [c] : [])];
    const q = [at(-0.2, -0.6), at(0.22, -1), at(0.6, -0.62), [...e, 1], at(0.66, 0.4), at(0.24, 0.92), at(-0.2, 0.6)];
    P.fill(q, { col: "#17122c", col2: "#050309", grad: [...root, ...e], hard: 0.5, ink: "#05030b", inkW: 5, rim: "#8a63e6", rimW: 13, rimDir: [-0.5, 0.85] });
    P.fill([at(0.3, -0.9, 1), at(0.37, -0.34), at(0.32, -0.12, 1), at(0.42, 0.14), at(0.38, 0.4, 1), at(0.47, 0.9, 1), at(0.45, 0.34), at(0.52, 0.06, 1), at(0.43, -0.2), at(0.46, -0.42, 1), at(0.38, -0.95, 1)], { col: "#7260b4", clip: q, wob: 0.3 });
    P.line([at(0.16, s * 0.3), at(0.5, s * 0.5), at(0.94, s * 0.1)], [0, 3.6, 0], "#6a57ad", { wob: 0 });
    P.line([at(0.56, s * 0.66), at(0.78, s * 0.42), at(0.98, 0)], [0, 4.5, 0], "#e4d9ff", { wob: 0 });
  });
}
function lashes(P, k, t) {
  const up = (x) => upY(x, k), lo = (x) => loY(x, k), ink = "#08040f";
  P.line(rim(up, 0, 1, 30), [18, 36, 41, 39, 32, 24, 15, 6], ink, { wob: 0.5 });
  if (k < 0.2) P.line(rim((x) => up(x) + 17 * su(x), 0.04, 0.94, 24), [0, 4, 6, 5, 2, 0], [1.3, 0.62, 2.4], { a1: 1 - 5 * k, wob: 0 });
  P.line(rim((x) => up(x) - 19 - 3 * su(x), 0.1, 0.8, 16), [0, 4, 5, 3, 0], "#7a5ac8", { a1: 0.75 });
  const spike = (x, y, dx, dy, w) => {
    P.fill([[x - w, y + w * 0.3, 1], [x + dx * 0.35 - w * 0.35, y + dy * 0.62], [x + dx, y + dy, 1], [x + dx * 0.45 + w * 0.35, y + dy * 0.4], [x + w, y - w * 0.2, 1]], { col: ink, wob: 0.3 });
    P.line([[x + w * 0.6, y - w * 0.2], [x + dx * 0.48 + w * 0.3, y + dy * 0.44], [x + dx, y + dy]], [w * 0.26, w * 0.2, 0], [0.62, 0.36, 1.25], { wob: 0.3 });
  };
  spike(along(0.05), up(along(0.05)) + 6, -120, -52 + 40 * (1 - k), 22);
  spike(along(0.07), up(along(0.07)) + 14, -96, 14, 13);
  for (let i = 0; i < 17; i++) {
    const u = 0.07 + 0.042 * i + 0.012 * Math.sin(i * 7), x = along(u), y = up(x) - 4, len = (84 - 3.8 * i) * (0.78 + 0.35 * Math.abs(Math.sin(i * 3.7))) * (i % 3 === 1 ? 0.6 : 1), sway = 3 * Math.sin(t * 4 + i);
    const lean = -1.15 + 1.5 * u;
    spike(x, y, len * lean + sway, -len * 0.7 * k + len * 0.45 * (1 - k), 11 - 0.35 * i);
    if (i % 2 === 0) P.line([[x + 8, y - 4], [x + 8 + len * lean * 0.5, y - len * 0.55 * k], [x + 6 + len * lean * 1.15, y - len * 0.8 * k + 8]], [3.4, 2, 0], ink);
  }
  P.line(rim(lo, 0.02, 0.9, 22), [6, 9, 8, 6, 3, 0], ink, { wob: 0.4 });
  for (let i = 0; i < 9; i++) { const x = along(0.06 + 0.052 * i), len = 34 - 2.6 * i; spike(x, lo(x) + 2, -len * (0.95 - 0.07 * i), len * 0.6, 5.5 - 0.3 * i); }
  P.line([[I[0] - 46, up(I[0] - 46) + 12], [I[0] - 4, I[1] + 2], [I[0] + 34, I[1] + 26], [I[0] + 50, I[1] + 52]], [9, 12, 7, 0], ink);
  P.fill([[I[0] - 44, I[1] - 4], [I[0] - 18, I[1] - 6], [I[0] - 2, I[1] + 4], [I[0] - 22, I[1] + 10]], { col: "#6b3796", a1: k, ink, inkW: 3 });
  P.fill([[I[0] - 30, I[1] - 3], [I[0] - 20, I[1] - 4], [I[0] - 22, I[1] + 1]], { col: [1.6, 1.3, 2.2], a1: k, wob: 0 });
}

const compile = (F) => { if (!F.air.DK2_EYE) { F.shader("DK2_EYE", EYE); F.shader("DK2_FIRE", FIRE); } };
// the eye's fire set on any outer corner: at (x, y) on the screen, size times the close-up's, mirrored for the far eye
export function fire(F, t, k, [x, y], size, mirror, tilt = 0) {
  compile(F);
  if (k > 0) F.sky("DK2_FIRE", { t, b: [k, mirror ? 1 : 0, tilt, 0], blend: "over", x: 196 - (x - 640) / size, y: 290 - (y - 360) / size, zoom: size });
}

export function shot2(F, t) {
  compile(F);
  const open = t < 0.14 ? 0 : outBack(ramp(0.14, 0.4, t)) - 0.05 * smooth(1.0, 1.3, t);
  const spin = 6.2832 * smooth(0.42, 1.25, t) + 0.25 * t;
  const glow = smooth(0.1, 0.4, t) * (1 + 0.1 * Math.sin(Math.PI * ramp(0.34, 0.66, t)) + 0.22 * inCubic(ramp(1.05, 1.4, t)));
  const z = 0.985 + 0.07 * smooth(0, DUR, t) + 0.05 * outBack(ramp(0.36, 0.56, t)) + 0.1 * inCubic(ramp(1.1, 1.4, t));
  const cam = { x: mix(640, C[0], 0.6), y: mix(360, C[1], 0.75), zoom: z, roll: -0.025 };
  F.sky("DK2_EYE", { t, b: [open, Math.max(0.15, glow), spin, 0], ...cam });
  const clip = [...rim((x) => upY(x, open), 0, 1, 40), ...rim((x) => loY(x, open), 0, 1, 40).reverse().slice(1, -1)].map(([x, y]) => [x, y, 1]);
  if (open > 0.22) F.cels((P) => {
    const k = outBack(ramp(0.2, 0.55, t));
    sign(P, C[0], C[1], R * 0.6 * mix(0.55, 1, k), spin, { disc: false, glow: 0.55 + 0.45 * glow, clip });
    P.fill([[548, 262], [594, 244], [612, 262], [600, 294], [566, 312], [540, 298]], { col: [2.6, 2.4, 3.1], clip, wob: 0, a1: 0.96 });
    P.fill([[560, 326], [574, 318], [582, 330], [568, 340]], { col: [2.2, 1.9, 2.9], clip, wob: 0 });
    P.fill([[718, 462], [746, 438], [772, 434], [762, 462], [736, 480]], { col: [1.5, 0.95, 2.4], clip, wob: 0, a1: 0.8 });
  }, cam);
  const fire = outBack(ramp(0.36, 0.72, t));
  if (fire > 0) F.sky("DK2_FIRE", { t, b: [fire, 0, 0, 0], blend: "over", ...cam });
  F.cels((P) => {
    lashes(P, Math.max(0, Math.min(1.08, open)), t);
    brows(P, t);
    for (const [r, v, t0, a] of [[252, 0.5, 0.6, 0.0], [338, -0.34, 0.8, 0.4], [462, 0.2, 1.0, 0.8]]) {
      const k = ramp(t0, t0 + 0.24, t);
      if (k > 0) K.circle(P, C[0], C[1], r, a + t * v, k, [0.62, 0.2, 1.55]);
    }
    hair(P, t);
    for (let i = 0; i < 26; i++) {
      const h = (i * 0.618) % 1, k = (t * (0.5 + h) + h * 3) % 1, x = 90 + 1100 * ((i * 0.377) % 1) - 60 * k, y = 640 - 560 * k, s = (2 + 5 * h * h) * smooth(0.3, 0.6, t) * Math.sin(Math.PI * k);
      if (s > 0.3) P.fill([[x - s, y, 1], [x, y - 2.4 * s, 1], [x + s, y, 1], [x, y + 2.4 * s, 1]], { col: [0.9, 0.4, 2.0], wob: 0 });
    }
  }, cam);
  return { ...K.LOOK, bloom: 0.55, knee: 1.05, vig: 0.6, flash: 0.16 * (1 - ramp(0, 0.09, Math.abs(t - 0.4))), flashC: [0.8, 0.62, 1] };
}

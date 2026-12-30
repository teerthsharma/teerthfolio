// What Sealbert's shots share: the palette, the slate that is also space, the black hole, chalk that draws itself, loops and dust.
// load(F) once. Colours: slate and chalk, gold for light (and for chalk that has become the thing), violet for depth and the enemy's light.
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { clamp, hash } from "../fx.js";
import * as STORM from "./einseal-enemy.js";
import { loadKit } from "./hero-kit.js";

export const GOLD = "#ffcf72", CHALK = "#eeebfa", VIOLET = "#9a80e6", DIM = "#a49ccc";
export const LOOK = { bloom: 0.4, knee: 0.96, vig: 0.5, grain: 0.03, fringe: 0.002, bars: 0.085, sat: 1.04 };
export const PUP = [645, 522]; // the sleeping pup's middle in the plates
export const FACE = { x: 650, y: 242, zoom: 1.3 }, RING = [646, 222, 332, 1]; // the held portrait, and the eclipse behind it

// uB: ring centre x, y, radius, strength. uA.a: stars (0 a board, 1 space). uK: how far the near-black disc fills the ring
const SLATE = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy;
  float r = length(d), a = atan(d.y, d.x), R = uB.z, S = uA.a;
  vec3 c = mix(vec3(.020, .022, .032), vec3(.052, .055, .074), fbm(p * .0045));
  c += vec3(.05, .05, .065) * smoothstep(.52, .8, fbm(vec2(dot(p, vec2(.97, -.24)) * .004, dot(p, vec2(.24, .97)) * .019 + 4.))) * (1. - .7 * S);
  c += vec3(.10, .055, .24) * smoothstep(900., 200., length(p - vec2(150., 760.))) + vec3(.06, .03, .16) * smoothstep(700., 80., length(p - vec2(1260., 80.)));
  c += vec3(.10, .05, .24) * S * smoothstep(.45, .85, fbm9(p * .0032 + vec2(uT * .03, 2.) + fbm(p * .006)));
  vec2 g = floor(p * .24); float h = hash(g);
  c += vec3(.9, .9, 1.) * S * step(.965, h) * smoothstep(1.7, .3, length(p * .24 - g - .5) * (2. + 3. * hash(g + 7.))) * (.6 + .4 * sin(uT * 3. + h * 90.));
  if (uB.w > 0.) {
    vec2 n = vec2(cos(a), sin(a));
    float tongues = fbm(n * 5.5 + vec2(r * .006 - uT * .1, 2.)), fine = fbm(n * 22. + vec2(9., r * .004));
    float corona = exp(-max(r - R, 0.) / (40. + 230. * pow(tongues, 3.))) * (.45 + 1.1 * smoothstep(.35, .75, fine));
    float side = .6 + .4 * dot(n, normalize(vec2(-.9, -.4)));
    vec3 gold = vec3(1., .66, .24);
    c += uB.w * side * (gold * corona * smoothstep(R - 60., R + 4., r) * .55 + vec3(1., .9, .66) * exp(-pow((r - R) / 6., 2.)) * (.45 + .8 * tongues));
    c += uB.w * (gold * exp(-r / 420.) * .09 * side + vec3(.3, .18, .7) * exp(-pow((r - R - 150.) / 120., 2.)) * .18 * (1.2 - side));
    c = mix(c, vec3(.012, .010, .022), uK * smoothstep(R + 6., R - 34., r));
  }
  c *= .9 + .22 * fbm(p * vec2(.5, .45));
  c += vec3(.5, .5, .62) * step(.985, hash(floor(p * .7))) * fbm(p * .02) * .5 * (1. - S);
  o = vec4(c, 1);
}`;

// uB: centre x, y, radius of the shadow, how much of the thread is still outside (1..0)
const HOLE = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy;
  float r = length(d), a = atan(d.y, d.x), R = max(uB.z, 1.);
  vec2 q = uB.xy + d * (1. - 1.25 * R * R / max(r * r, R * R * .5));
  vec3 c = vec3(.012, .010, .026) + vec3(.09, .045, .22) * smoothstep(.4, .85, fbm9(q * .004 + 3. + fbm(q * .008)));
  vec2 g = floor(q * .037), at = fract(q * .037) - .15 - .7 * vec2(hash(g + 3.), hash(g + 5.));
  float one = hash(g + 11.), sr = .6 + 2. * one * one * one;
  c += mix(vec3(.9, .9, 1.), vec3(1.25, .95, .6), step(.86, hash(g + 7.))) * step(.66, hash(g)) * smoothstep(sr, sr * .35, length(at) / .037) * (.15 + .85 * hash(g + 9.));
  float spin = a + 2.4 * log(r / R + .2) - uT * 2.6;
  float streak = fbm(vec2(cos(spin), sin(spin)) * 5. + r * .02) * fbm(vec2(cos(spin), sin(spin)) * 16. + r * .05);
  float side = .65 + .55 * cos(a - 2.75);
  float ring = exp(-pow((r - R * 1.09) / (R * .035 + 2.), 2.)) * 1.7 + exp(-pow((r - R * 1.3) / (R * .22), 2.)) * (.35 + 2.2 * streak);
  float lit = 1. - uK; // 0 once its light has been drawn into the gold line
  c += lit * (vec3(1., .68, .25) * ring * side + vec3(1., .93, .74) * exp(-pow((r - R * 1.075) / (R * .022 + 1.2), 2.)) * side);
  vec2 e = vec2(d.x / 2.5, d.y * 2.9);
  float band = exp(-pow((length(e) - R * .9) / (R * .2), 2.));
  float front = band * smoothstep(-R * .02, R * .1, d.y), back = band * (1. - smoothstep(-R * .02, R * .1, d.y)) * smoothstep(R * 1.05, R * 1.4, r);
  float hot = .35 + 2.6 * fbm(vec2(length(e) * .06, atan(e.y, e.x) * 5. - uT * 5.));
  c += vec3(1., .62, .2) * back * hot * .6 * lit;
  c = mix(c, vec3(0.), lit * smoothstep(R * 1.02, R * .98, r));
  c += vec3(1., .74, .34) * front * hot * .8 * lit;
  float turn = a + 3.4 * log(max(r, 1.) / R) - uT * 3.;
  float k = atan(sin(turn), cos(turn)), far = R * (1.2 + 9. * uB.w);
  float thread = exp(-pow(k * r / (9. + r * .085), 2.)) * smoothstep(R, R * 1.35, r) * smoothstep(far, far * .6, r);
  thread *= 1. - (1. - smoothstep(580., 630., p.x)) * smoothstep(240., 290., p.y);
  float grain = .45 + .9 * noise(p * .42) + .5 * fbm(vec2(r * .05 - uT * 6., k * 6.));
  c = mix(c, mix(vec3(1., .82, .5), vec3(.80, .76, 1.), smoothstep(R * 1.4, R * 3., r)), clamp(thread * grain * step(.001, uB.w), 0., 1.));
  o = vec4(c, 1);
}`;

export function load(F) { loadKit(F); STORM.load(F); F.shader("EK_SLATE", SLATE); F.shader("EK_HOLE", HOLE); }
// ring: [x, y, radius, strength] of the eclipse behind a head, disc how black its middle is, stars 0 (board) to 1 (space)
export const slate = (F, t, cam, { ring = [640, 222, 332, 0], disc = 1, stars = 0.25 } = {}) => F.sky("EK_SLATE", { t, b: ring, k: disc, aa: stars, ...cam });
export const hole = (F, t, cam, x, y, R, thread = 1, off = 0) => F.sky("EK_HOLE", { t, b: [x, y, R, thread], k: off, ...cam });

export const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
export function upto(pts, u) {
  if (u >= 1) return pts;
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), end = clamp(u) * L.reduce((a, b) => a + b, 0), out = [pts[0]];
  for (let i = 0, s = 0; i < L.length; s += L[i++]) {
    if (s + L[i] < end) { out.push(pts[i + 1]); continue; }
    const v = (end - s) / (L[i] || 1);
    out.push([mix(pts[i][0], pts[i + 1][0], v), mix(pts[i][1], pts[i + 1][1], v)]);
    break;
  }
  return out;
}
export function chalk(P, pts, w, { u = 1, col = CHALK, a1 = 1, glow = 0, taper = true } = {}) {
  if (u <= 0.001) return;
  const q = upto(pts, u);
  if (glow > 0) P.line(q, [w * 3.4, w * 3.4], "#ffb840", { add: 0.85, soft: w * 2.2, a1: 0.4 * glow * a1 });
  P.line(q, taper ? [w * 0.5, w, w, w * 0.55] : [w, w], col, { tex: 1.2, wob: 3, a1 });
  P.line(q.map(([x, y]) => [x + w * 0.45, y + w * 0.55]), taper ? [0, w * 0.3, 0] : [w * 0.25, w * 0.25], col, { tex: 1.3, wob: 4.4, a1: 0.5 * a1 });
}
export function dust(P, t, { n = 130, seed = 3, big = 14, k = 1, speed = 1, avoid } = {}) {
  for (let i = 0; i < n; i++) {
    const near = i < big, x = 1280 * hash(i + seed) + 16 * Math.sin(t + i), y = (((720 * hash(i + seed + 2) + t * speed * (10 + 26 * hash(i + 7))) % 740) + 740) % 740 - 10;
    const r = near ? 6 + 10 * hash(i + 9) : 0.8 + 2.6 * hash(i + 9) ** 3;
    if (near && avoid && Math.hypot(x - avoid[0], y - avoid[1]) < avoid[2]) continue;
    P.fill(oval(x, y, r, r, 8), { col: i % 4 ? "#eeebfa" : "#ffd58a", a1: (near ? 0.2 : 0.75) * k, soft: near ? r * 0.8 : 0.5, wob: 0, add: 0.4 });
  }
}
export function planet(P, x, y, r, { lit = "#fff2d0" } = {}) {
  const q = oval(x, y, r, r, 24);
  P.fill(q, { col: lit, col2: "#41327e", grad: [x - r * 0.45, y - r * 0.55, x + r * 0.5, y + r * 0.6], hard: 0.55, tex: 0.7, ink: "#171026", inkW: Math.max(2, r * 0.1), rim: VIOLET, rimW: r * 0.16 });
  for (const k of [-0.3, 0.2]) P.line([[x - r, y + k * r], [x - r * 0.3, y + (k + 0.26) * r], [x + r * 0.5, y + (k + 0.18) * r], [x + r, y + (k - 0.1) * r]], [0, r * 0.15, r * 0.12, 0], "#8a74c0", { clip: q, a1: 0.8, tex: 0.9 });
}
export function loop3(cx, cy, R, tilt, yaw, roll = 0, n = 72) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * 6.2832, x = R * Math.cos(a), y0 = R * Math.sin(a), y = y0 * Math.cos(tilt), z0 = y0 * Math.sin(tilt);
    const X = x * Math.cos(yaw) + z0 * Math.sin(yaw), z = -x * Math.sin(yaw) + z0 * Math.cos(yaw), k = 900 / (900 + z);
    const c = Math.cos(roll), s = Math.sin(roll);
    return [cx + (X * c - y * s) * k, cy + (X * s + y * c) * k, k];
  });
}
export function band(P, pts, w, { a1 = 1 } = {}) {
  const N = pts.length - 1, at = (i) => pts[((i % N) + N) % N], first = pts.reduce((m, p, i) => (p[2] > pts[m][2] ? i : m), 0) - (N >> 2);
  // the near half runs `E` points past each join over the far one, tapering to nothing, so no round cap shows
  const E = N >> 3, half = (a, e) => Array.from({ length: (N >> 1) + 1 + 2 * e }, (_, i) => at(a + i - e));
  const draw = (q, k, col, e = 0, o = {}) => P.line(q.map(([x, y]) => [x, y]), q.map((p, i) => w * k * p[2] ** 2 * (e ? Math.min(1, i / e, (q.length - 1 - i) / e) : 1)), col, { a1, wob: 0.6, ...o });
  P.line(pts.map(([x, y]) => [x, y]), [w * 2.8, w * 2.8], "#ffb23a", { add: 0.85, soft: w * 2, a1: 0.35 * a1 });
  const far = half(first + (N >> 1), 1), near = half(first, E);
  draw(pts, 1.34, "#171026");
  draw(far, 1, "#b07c3c", 0, { tex: 0.5 });
  draw(near, 1, "#ffd27a", E, { tex: 0.5 });
  P.line(near.slice(E + 2, -E - 2).map(([x, y]) => [x - w * 0.12, y - w * 0.22]), [0, w * 0.26, w * 0.3, w * 0.26, 0], "#fff8e4", { a1, wob: 0.6 });
}

// A thousand lenses, as real space for film/space.js: the dark cracked plain, standing stones, a dome of water drops in rows about one
// point, each a lens that holds the sunset upside down, the sun's light entering them and leaving as a cone that closes on that point.
// World: metres, y up. The camera's path is here too, and her drawn flat against the light. uA: x bent rays run 0..1, y the burn at the
// point, z sunlight into the drops, w the backdrop darkened (over 1 is night). uC: the drop that crosses the lens (centre, radius).
// uD: x strength of the rays, y ground shock radius, z the sunset still warm, w the beams swelling before the hit.
import { at, basis } from "../space.js";
import { mix } from "../painter.js";
import { ramp } from "../fx.js";
import { crown, place, pointHand, ring, SILHOUETTE } from "./droplet.js";
import { tube } from "./droplet-body.js";

export const HERO = [-1.6, 0, 5.2], FOCUS = [3.6, 2.0, -2.6], STORM_R = 1.75;

const sub = (a, b) => a.map((v, i) => v - b[i]), unit = (a) => a.map((v) => v / Math.hypot(...a));
// keys: [t, eye, to, fov, roll]. A cubic through them; `out` over 1 leaves the last key still speeding up
function spline(keys, t, out = 1) {
  const K = keys.map(([T, e, to, fov, roll]) => [T, ...e, ...to, fov, roll]), n = K.length;
  let i = 0;
  while (i < n - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / h)), u2 = u * u, u3 = u2 * u;
  const slope = (j, c) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]);
  const tan = (j, c) => (j === 0 ? 0.2 * slope(0, c) : j === n - 1 ? out * slope(n - 2, c) : slope(j - 1, c) * slope(j, c) <= 0 ? 0 : (slope(j - 1, c) + slope(j, c)) / 2);
  const v = a.map((_, c) => (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * h * tan(i, c) + (3 * u2 - 2 * u3) * b[c] + (u3 - u2) * h * tan(i + 1, c));
  return { eye: [v[1], v[2], v[3]], to: [v[4], v[5], v[6]], fov: v[7], roll: v[8] };
}
// low before her as she lifts the finger, up through the drops, then the fall: down behind her shoulder, looking up into the whole bowl
const RISE = [
  [10.3, [1.15, 0.5, 8.45], [-1.75, 1.2, 5.6], 47, -0.085],
  [10.8, [0.5, 0.4, 7.74], [-1.93, 1.05, 5.62], 44, -0.035],
  [11.05, [0.3, 0.9, 8.4], [-1.6, 1.45, 4.8], 50, -0.02],
  [11.4, [-1.3, 2.9, 10.8], [0.1, 1.5, 2.0], 60, 0.09],
  [11.66, [-1.45, 3.5, 10.9], [1.0, 1.75, 0.3], 66, 0.14],
  [11.94, [-0.1, 0.85, 9.05], [0.74, 2.15, 3.4], 74, -0.02],
  [12.6, [-0.02, 0.9, 8.6], [0.76, 1.9, 3.2], 68, -0.045],
];
// after the hit: a long lens from further back, level, she whole on the left and the glass large on the right
const HIT = [
  [12.6, [-0.8, 1.5, 10.55], [0.37, 1.0, 2.6], 38, -0.02],
  [13.05, [-0.72, 1.48, 10.05], [0.42, 0.97, 2.5], 36.5, -0.01],
  [13.45, [-0.68, 1.48, 9.85], [0.45, 0.97, 2.5], 36, 0],
  [13.6, [-0.78, 1.55, 10.6], [0.38, 1.08, 2.6], 37, 0.04],
  [13.75, [-0.74, 1.55, 10.7], [0.4, 1.08, 2.6], 37.5, 0.02],
];
export const camAt = (t) => (t < 12.6 ? spline(RISE, t, 1.5) : spline(HIT, t));

// the drop that crosses the lens: it swoops in over her, hangs while the camera rises behind it, and flies on
export function crossing(view, t) {
  if (t <= 11.2 || t >= 11.62) return [0, 0, 0, 0];
  const come = (1 - ramp(11.2, 11.255, t)) ** 2, go = ramp(11.5, 11.62, t) ** 2, her = at(view, [HERO[0], 1.15, HERO[2]]), z = 1.4, k = z / (360 / Math.tan((view.fov * Math.PI) / 360));
  const { f, r, u } = basis(view), x = (her.x + 850 * (come - go) - 640) * k, y = (360 - (her.y - 46 + 40 * come - 70 * go)) * k;
  return [...view.eye.map((e, i) => e + f[i] * z + r[i] * x + u[i] * y), 196 * k];
}
// where her fingertip is on her own sheet (boots at 640, 700), the arm at `sweep`
export function finger(sweep) {
  const el = [mix(948, 1012, sweep), mix(345, 505, sweep)], wr = [mix(972, 1180, sweep), mix(205, 452, sweep)], l = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  return [640 + (wr[0] + ((wr[0] - el[0]) / l) * 190 - 640) * 0.5, 700 + (wr[1] + ((wr[1] - el[1]) / l) * 190 - 1290) * 0.5];
}

// every part in one colour
function flat(P, col) {
  const q = Object.create(P);
  q.fill = (pts, o = {}) => (o.add || o.soft ? null : P.fill.call(q, pts, { ...o, col, col2: undefined, shade: undefined, rim: undefined, ink: col, a1: 1 }));
  q.line = (pts, w, _, o = {}) => (o.add || o.soft ? null : P.line.call(q, pts, w, col, { ...o, a1: 1 }));
  q.put = (pts) => P.put(pts);
  return q;
}
// her seen against the light, in full()'s coords: one dark shape, gold on the edge toward the light (to the right), mint on the other.
// sweep < 0 the arm wound back, 0 finger to the sky, 1 pointing at the glass. blow: hair and coat thrown away from the light.
// only: a single flat colour (the impact drawings). rest: both arms hang. glance 0..1: the head turns back over the shoulder, one
// cold eye. lit: 0..1 a second, wider rim
export function against(P, o = {}) {
  const { x = 640, y = 700, k = 0.5, sweep = 0, blow = 0.4, t = 0, only = null, rest = false, glance = 0 } = o;
  const wave = (i, a) => a * (Math.sin(t * 7 + i) + 0.4 * Math.sin(t * 13 + i * 2));
  const sh = [770, 478], el = [mix(948, 1012, sweep), mix(345, 505, sweep)], wr = [mix(972, 1180, sweep), mix(205, 452, sweep)];
  const lock = (from, mid, end, w, i) => tube([from, [mid[0] - 70 * blow, mid[1] + wave(i, 12)], [end[0] - 190 * blow, end[1] - 60 * blow + wave(i + 2, 24)]], [w, w * 0.7, 3], true);
  const parts = [
    ...SILHOUETTE, ring(640, 238, 138, 146, 24),
    lock([590, 130], [455, 270], [350, 380], 110, 0), lock([560, 220], [470, 400], [360, 520], 84, 2), lock([620, 100], [486, 166], [372, 214], 64, 4),
    // the coat tail that the wind lifts
    [[560, 690, 1], [500, 860], [340 - 130 * blow, 980 - 90 * blow + wave(1, 16)], [200 - 190 * blow, 1010 - 190 * blow + wave(3, 26), 1], [330 - 110 * blow, 1070 - 60 * blow], [440 - 60 * blow, 1090], [600, 960]],
    tube([[508, 468], [438, 592], [404, 716]], [96, 80, 56], true), ring(398, 738, 40, 44, 14),
    ...(rest ? [tube([[772, 468], [842, 592], [876, 716]], [96, 80, 56], true), ring(882, 738, 40, 44, 14)] : [tube([sh, el], [132, 92], true), tube([el, wr], [98, 66], true)]),
    // her profile coming into sight past the hair: brow, muzzle, chin
    ...(glance > 0 ? [[[650, 130], [742, 168], [774, 222], [774 + 72 * glance, 252], [774 + 80 * glance, 278], [774 + 34 * glance, 308], [748, 344], [650, 372]]] : []),
  ];
  const hand = (Q) => pointHand(Q, wr[0], wr[1], { s: 1.2, m: -1, a: Math.atan2(wr[0] - el[0], el[1] - wr[1]), drop: false, t });
  P.with(place(x, y, k), () => {
    const pass = (col, dx, dy = 0) => P.with((px, py) => [px + dx, py + dy], () => { const Q = flat(P, col); for (const q of parts) Q.fill(q, { col, inkW: 2, step: 12 }); if (!rest) hand(Q); });
    if (only) return pass(only, 0);
    pass("#3fe0b4", -34); pass("#ffd680", 0); pass("#22093f", -19, 5);
    P.with((px, py) => [px - 19, py + 5], () => {
      const L = (pts, w, col) => P.line(pts, w, col, { step: 10 });
      // the second tone: the folds of the coat's back, the hair's locks, the trim that catches the light
      P.fill([[660, 420], [800, 440], [826, 500], [786, 640], [784, 700], [700, 696], [690, 540]], { col: "#43186a", step: 12 });
      P.fill([[700, 720, 1], [786, 712], [852, 890], [900, 1010, 1], [820, 1000], [752, 1040, 1], [722, 880]], { col: "#43186a", step: 12 });
      for (const q of [[[778, 468], [836, 494], [796, 645], [788, 710], [752, 702], [762, 560]], [[762, 716], [790, 712], [852, 892], [892, 988], [868, 1026], [826, 900]], [[716, 66], [786, 138], [806, 262], [782, 392], [760, 300], [756, 170]], [[726, 1140], [790, 1150], [812, 1262], [770, 1268]]]) P.fill(q, { col: "#a2447c", step: 12 });
      L([[636, 430], [648, 560], [640, 690]], [0, 9, 0], "#5c2a86");
      for (const l of [[[600, 730], [540, 880], [470, 1000]], [[690, 730], [730, 880], [820, 1040]], [[640, 740], [636, 860], [650, 940]]]) L(l, [0, 10, 0], "#53207a");
      L([[496, 700], [640, 716], [786, 700]], [12, 15, 12], "#c07a3c");
      L([[516, 444], [640, 496], [764, 444]], [6, 10, 6], "#c07a3c");
      L([[402, 1040], [470, 1002], [536, 1024]], [5, 8, 5], "#c07a3c"); L([[744, 1024], [810, 1002], [878, 1040], [894, 992]], [5, 8, 8, 4], "#ffcf74");
      L([[668, 96], [570, 150], [528, 260], [430 - 90 * blow, 372]], [0, 15, 11, 0], "#46c9a6");
      L([[690, 100], [760, 170], [774, 260], [742, 380]], [0, 13, 10, 0], "#7de8c4");
      L([[622, 108], [560, 210], [556, 330], [500 - 100 * blow, 470]], [0, 10, 8, 0], "#c4548c");
      L([[560, 700], [470, 860], [300 - 140 * blow, 985 - 110 * blow]], [0, 12, 0], "#d4568a");
    });
    if (glance > 0) P.with((px, py) => [px - 19, py + 5], () => {
      const g = glance, ex = 744, ey = 236;
      P.fill(ring(ex, ey, 70, 40, 16), { col: "#5ff2c0", a1: 0.6 * g, add: 1, soft: 36, wob: 0 });
      P.fill([[ex - 34, ey - 2, 1], [ex - 4, ey - 4 - 13 * g], [ex + 32, ey - 12, 1], [ex + 8, ey + 4 + 9 * g]], { col: [1.5, 2.3, 1.95], ink: "#0c0326", inkW: 5, wob: 0 });
      P.line([[ex + 8, ey - 14 * g], [ex + 6, ey + 9 * g]], [2, 8, 2], "#0c2a30", { wob: 0 });
      P.line([[ex - 46, ey - 26], [ex + 2, ey - 22], [ex + 44, ey - 34]], [3, 13, 0], "#0c0326");
      P.fill(ring(774 + 68 * g, 262, 15, 12, 10), { col: "#0c0326", a1: g });
      P.line([[774 + 62 * g, 292], [774 + 26 * g, 300], [748, 296]], [0, 5 * g, 0], "#0c0326");
      P.line([[708, 150], [774, 222], [774 + 72 * g, 252], [774 + 80 * g, 278], [774 + 34 * g, 308], [748, 344]], [0, 7 * g, 8 * g, 8 * g, 6 * g, 0], "#ffd680");
    });
    crown(P, { t: t * 2, glow: 1.1, drop: 22, size: 1.1 });
  });
}

// a point given as a place on the sheet at the first frame and a distance: the near drops are set by eye
function seen(t, sx, sy, z) {
  const v = camAt(t), f = unit(sub(v.to, v.eye)), r = unit([-f[2], 0, f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
  const k = Math.tan((v.fov * Math.PI) / 360) / 360, x = (sx - 640) * k * z, y = (360 - sy) * k * z;
  return v.eye.map((e, i) => e + f[i] * z + r[i] * x + u[i] * y);
}
const n3 = (v) => v.map((x) => x.toFixed(4)).join(",");
// before the cut (seen from the first frame), then after it (seen at the crack)
const NEAR = [[10.3, 120, 190, 2.4, 0.2], [10.3, 1135, 215, 2.9, 0.4], [10.3, 930, 120, 4.6, 0.36], [10.3, 1190, 500, 4.2, 0.2], [13.05, 1232, 118, 3.3, 0.27], [13.05, 58, 140, 5.5, 0.2]];

export const STAGE = /* glsl */ `
#define STEPS 180
const vec3 MID = vec3(${n3([FOCUS[0], 0, FOCUS[2]])}), FOC = vec3(${n3(FOCUS)});
const vec3 SUN = normalize(vec3(.30, .075, -1.)), KEY = normalize(vec3(.45, .42, -.8));
const vec3 HER = vec3(${n3([HERO[0], 1.3, HERO[2]])});
const float RD = 15.;
const float EL[5] = float[5](.17, .39, .62, .87, 1.14);
const float NL[5] = float[5](30., 27., 23., 18., 11.);
const vec4 NEAR[${NEAR.length}] = vec4[${NEAR.length}](${NEAR.map(([t, x, y, z, r]) => `vec4(${n3([...seen(t, x, y, z), r])})`).join(",")});
float gM, gHue; vec4 gL;

vec3 rimOf(float h) { return h < .5 ? vec3(.07, .40, .48) : h < 1.5 ? vec3(.56, .08, .44) : vec3(.84, .34, .24); }
vec3 tintOf(float h) { return h < .5 ? vec3(.34, .92, .70) : h < 1.5 ? vec3(1., .40, .63) : vec3(1., .74, .26); }
// while she stands close before the lens, the drops behind her keep away
float calm(vec3 dir) { vec3 q = vec3(1, .55, 1); return (1. - smoothstep(10.98, 11.2, uT)) * smoothstep(.925, .985, dot(normalize(dir * q), normalize((HER - uEye) * q))); }
vec4 lensAt(int j, float k) {
  float n = NL[j], h = hash(vec2(k, float(j) * 7. + 1.)), h2 = hash(vec2(k + 13., float(j) * 3. + 5.)), h3 = hash(vec2(k + 31., float(j) + 9.));
  float az = (k + .5 * mod(float(j), 2.) + .36 * (h - .5)) / n * 6.28318, el = EL[j] + .08 * (h2 - .5), r = RD + 1.4 * (h3 - .5);
  vec3 c = MID + r * vec3(cos(el) * sin(az), sin(el), cos(el) * cos(az));
  c.y += .14 * sin(uT * 1.7 + h * 20.);
  float b = clamp((uT - 10.24 - .5 * h2 - .1 * float(j)) * 3.6, 0., 1.), q = b - 1.;
  float grow = b > 0. ? 1. + 2.7 * q * q * q + 1.7 * q * q : 0.;
  // bigger while they fire, so each reads as a lens; small and few once the light is spent
  grow *= (1. + .5 * smoothstep(11.45, 11.8, uT) * (1. - step(12.599, uT))) * (1. - .45 * step(12.599, uT)) * (1. - calm(c - uEye));
  return vec4(c, (.46 + .46 * h3 * h3) * grow * smoothstep(1.2, 2.8, length(c - uEye)));
}
float dome(vec3 p) {
  vec3 q = p - MID; float r = length(q);
  if (abs(r - RD) > 2.7) return abs(r - RD) - 1.9;
  float el = asin(q.y / r), az = atan(q.x, q.z), best = 1.5;
  int j0 = 0; for (int j = 1; j < 5; j++) if (el >= EL[j]) j0 = j;
  for (int a = 0; a < 2; a++) {
    int j = min(j0 + a, 4);
    float n = NL[j], k0 = floor(az / 6.28318 * n - .5 * mod(float(j), 2.));
    for (int b = 0; b < 2; b++) {
      float k = mod(k0 + float(b), n); vec4 l = lensAt(j, k);
      if (l.w < .02) continue;
      float d = length(p - l.xyz) - l.w;
      if (d < best) { best = d; gL = l; gHue = mod(k + float(j), 3.); }
    }
  }
  return best;
}
// a standing stone: at x, z, height h, turned a
float stone(vec3 p, float x, float z, float h, float a) {
  vec3 q = p - vec3(x, 0., z); q.xz = rot(a) * q.xz;
  float taper = 1. - .34 * clamp(q.y / h, 0., 1.);
  float d = box(q - vec3(0, h * .5, 0), vec3(h * .15 * taper, h * .5, h * .09 * taper), .03);
  return max(d, dot(q - vec3(0, h, 0), normalize(vec3(.55, 1., .1)))) * .85;
}
float stones(vec3 p) {
  vec2 c = p.xz - MID.xz; float r = length(c);
  float d = stone(p, -6.2, -2.0, 2.7, .4);
  d = min(d, stone(p, -3.4, -8.6, 3.6, -.3));
  d = min(d, stone(p, 7.4, -6.2, 3.1, .8));
  d = min(d, stone(p, 9.6, 2.4, 2.2, -.6));
  d = min(d, stone(p, -7.8, 6.4, 1.9, .2));
  d = min(d, stone(p, 5.6, 8.6, 1.4, 1.1));
  // and the ring of them out to the edge of sight
  float ring = abs(r - 30.) - 2.5;
  if (ring > .5) return min(d, ring);
  float a = atan(c.x, c.y), id = floor(a / 6.28318 * 44. + .5), h = hash(vec2(id, 4.));
  vec3 q = p - MID; q.xz = rot(id / 44. * 6.28318) * q.xz;
  return min(d, box(q - vec3((h - .5), 1. + h, 30. + 3. * (h - .5)), vec3(.35 + .3 * h, 1. + 2.2 * h * h, .3), .08));
}
float map(vec3 p) {
  float d = p.y, s; gM = 0.;
  s = dome(p); if (s < d) { d = s; gM = 1.; }
  if (uC.w > 0.) { s = length(p - uC.xyz) - uC.w; if (s < d) { d = s; gM = 1.; gL = uC; gHue = 0.; } }
  for (int i = 0; i < ${NEAR.length}; i++) {
    vec4 l = NEAR[i]; l.y += .03 * sin(uT * 2.2 + float(i) * 2.); l.w *= smoothstep(0., .25, uT - 10.2 - .06 * float(i)) * (i < 4 ? 1. - smoothstep(11.6, 11.9, uT) : step(12.599, uT));
    s = length(p - l.xyz) - l.w; if (l.w > .01 && s < d) { d = s; gM = 1.; gL = l; gHue = mod(float(i), 3.); }
  }
  s = stones(p); if (s < d) { d = s; gM = 2.; }
  s = cyl(p - MID - vec3(0, .09, 0), 1.35, .09); if (s < d) { d = s; gM = 3.; }
  return d;
}
float tri(float x) { return abs(fract(x) - .5) * 2.; }
// what a drop holds: the world behind it, turned over. The plain hangs from the top, the sun and its sky under it
vec3 held(vec2 uv, float seed) {
  float hy = .13, d = hy - uv.y, sx = .1 + .3 * (seed - .5);
  vec3 c = d < .2 ? vec3(1., .80, .34) : d < .46 ? vec3(1., .45, .55) : d < .74 ? vec3(.66, .28, .70) : vec3(.30, .78, .70);
  float ds = length(uv - vec2(sx, hy - .1)), a = atan(uv.x - sx, hy - uv.y);
  c = mix(c, vec3(1., .92, .60), step(.55, sin(a * 9. + seed * 9.)) * step(ds, .72) * .5 * step(0., d));
  if (ds < .33) c = vec3(1., .90, .56);
  if (ds < .25) c = vec3(1., .99, .88);
  float edge = hy - .17 * tri(uv.x * 1.3 + seed * 3.) * tri(uv.x * 3.1 + seed) - .07 * step(.8, tri(uv.x * 2.6 + seed * 7.));
  if (uv.y > edge) c = uv.y > edge + .17 ? vec3(.15, .04, .26) : vec3(.40, .10, .40);
  return c;
}
float seg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p);
  float burn = uA.y;
  if (gM == 1.) {
    vec3 N = normalize(p - gL.xyz), side = normalize(cross(rd, vec3(0, 1, 0))), up = cross(side, rd), tint = tintOf(gHue);
    vec2 uv = vec2(dot(N, side), dot(N, up)); float r = length(uv), Rp = gL.w * 360. * uLens / t, seed = hash(gL.xz);
    vec3 c = held(uv * 1.06 + .012 * sin(uv.yx * 9. + uT * 5.), seed);
    c = mix(c, c * tint * 1.5, .22);
    float wall = mix(.76, .87, smoothstep(60., 150., Rp));
    c = mix(c, rimOf(gHue), smoothstep(wall, wall + .025, r));
    vec2 un = uv / max(r, 1e-3);
    float moon = smoothstep(.56, .60, r) * smoothstep(.90, .86, r) * smoothstep(.56, .80, dot(un, vec2(.55, -.83)));
    c = mix(c, mix(tint, vec3(1., .98, .86), .7), moon);
    c = mix(c, vec3(1.), step(length((uv - vec2(-.42, .47)) * mat2(.8, -.6, .6, .8) * vec2(1., 1.8)), .26));
    c = mix(c, vec3(1.), step(length(uv - vec2(.50, -.38)), .065));
    c = mix(c, vec3(1., .93, .66), burn * smoothstep(.62, .72, r) * step(.3, dot(un, normalize(vec2(dot(FOC - gL.xyz, side), dot(FOC - gL.xyz, up))))));
    float big = smoothstep(60., 150., Rp);
    c = mix(c, vec3(.90, 1., .97), big * step(abs(r - .735), .008) * step(-.2, dot(un, vec2(-.7, .7))));
    c = mix(c, mix(tint, vec3(1.), .25), big * step(abs(r - .88), .016) * step(.35, dot(un, vec2(-.8, -.2))));
    float far = smoothstep(17., 7., Rp);
    vec3 bead = uv.y > .02 ? tint * vec3(.66, .5, .8) : mix(tint, vec3(1., .96, .86), .3);
    bead = mix(bead, vec3(1.), step(length(uv - vec2(-.34, .36)), .34));
    return vec4(mix(c, bead, far) * max(.25, 1. - .34 * uA.w), mix(1., .55, far));
  }
  float key = step(.12, dot(n, KEY));
  for (float s = .08, i = 0.; i < 40. && key > 0. && s < 30.; i++) { float d = stones(p + KEY * s); if (d < .004) key = 0.; s += max(d, .05); }
  vec2 g = p.xz - MID.xz; float r = length(g);
  if (gM == 2.) {
    float rimSun = step(.25, dot(n, normalize(vec3(.8, .2, -.6)))), toward = step(.25, dot(n, normalize(FOC - p)));
    vec3 c = key > 0. ? vec3(.36, .11, .38) : n.y > .5 ? vec3(.22, .07, .30) : vec3(.11, .032, .18);
    c = mix(c, vec3(1., .70, .34), rimSun * step(.55, noise3(p * 3.) + .25) * clamp(1. - 1.4 * uA.w, .12, 1.));
    c *= .85 + .3 * step(.52, noise3(p * vec3(5., 1.4, 5.)));
    c = mix(c, vec3(1., .66, .42), toward * burn * smoothstep(34., 6., r));
    c = mix(c, vec3(.30, .95, .74), step(.93, noise3(p * 4.5)) * step(p.y, 2.4) * .9);
    return vec4(c, 1);
  }
  // the plain: cracked plates, two flat tones, a brush drag across them
  vec2 q = p.xz * .62 + .35 * vec2(noise(p.xz * 1.3), noise(p.xz * 1.3 + 7.)), i = floor(q), f = fract(q);
  float a = 9., b = 9., cell = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), v = o + hash2(i + o) - f; float d = dot(v, v); if (d < a) { b = a; a = d; cell = hash(i + o + 3.); } else if (d < b) b = d; }
  float edge = sqrt(b) - sqrt(a), wpx = t / 360. / uLens;
  vec3 c = cell > .66 ? vec3(.150, .050, .235) : cell > .33 ? vec3(.115, .036, .195) : vec3(.090, .028, .160);
  if (key < .5) c *= .62;
  c *= 1. + (.28 * step(.55, noise(vec2(p.x * 2.2 + p.z, p.z * 9.))) - .14) * smoothstep(22., 9., t);
  float crack = smoothstep(.05 + wpx * .9, .03, edge) * smoothstep(90., 20., t);
  c = mix(c, vec3(.035, .010, .07), crack);
  c = mix(c, vec3(.62, .20, .46), smoothstep(.15, .09, edge) * (1. - crack) * step(.6, cell) * smoothstep(40., 8., t) * .7);
  if (gM == 3.) c = vec3(.20, .07, .30) * (r > 1.18 ? 2.1 : 1.);
  for (int j = 0; j < 5; j++) {
    float dash = step(abs(fract(atan(g.x, g.y) / 6.28318 * NL[j] - .5 * mod(float(j), 2.) + .5) - .5), .34);
    c = mix(c, j == 1 || j == 4 ? vec3(.34, .66, .70) : vec3(.80, .30, .66), step(abs(r - RD * cos(EL[j])), .09 + wpx) * dash * min(.75, .2 + .55 * uA.w));
  }
  // the burn: flat rings of light on the ground, every crack near it alight
  float w = r + .5 * (noise(g * 1.7) - .5) + .12 * sin(atan(g.x, g.y) * 14.);
  float th = atan(g.x, g.y), ray_ = noise(vec2(th * 11., 2.)) * .65 + noise(vec2(th * 37., 9.)) * .35;
  c = mix(c, vec3(.52, .12, .42), burn * step(w, 4.8) * .75);
  c = mix(c, vec3(1., .38, .50), burn * step(.52, ray_) * step(r, 2.2 + 22. * (ray_ - .52)));
  c = mix(c, vec3(1., .74, .34), burn * step(w, 1.9));
  c = mix(c, vec3(1., .80, .42), burn * step(.63, ray_) * step(r, 2. + 20. * (ray_ - .63)));
  c = mix(c, vec3(1., .97, .82), burn * step(w, 1.45));
  c = mix(c, vec3(1., .90, .55), burn * crack * smoothstep(17., 5., r));
  c = mix(c, vec3(.36, .95, .76), burn * step(abs(w - 7.8), .12));
  if (uD.y > 0.) c = mix(c, vec3(1., .95, .76), step(abs(w - uD.y), .22 + .02 * uD.y) * smoothstep(26., 8., uD.y));
  return vec4(c * max(.3, 1. - .42 * uA.w * smoothstep(3., 9., r)), .35);
}
vec3 sky(vec3 rd) {
  float h = rd.y, az = atan(rd.x, -rd.z);
  float w = h + .013 * sin(az * 7. + uT * .4) + .05 * (fbm(vec2(az * 3., h * 7.)) - .5);
  w *= 1. - .72 * uD.z;
  vec3 c = mix(vec3(1., .78, .38), vec3(1., .46, .50), smoothstep(.030, .048, w));
  c = mix(c, vec3(.74, .24, .58), smoothstep(.085, .11, w));
  c = mix(c, vec3(.40, .14, .50), smoothstep(.17, .21, w));
  c = mix(c, vec3(.21, .075, .37), smoothstep(.30, .37, w));
  c = mix(c, vec3(.10, .040, .24), smoothstep(.52, .66, w));
  c = mix(c, vec3(.05, .16, .22), smoothstep(.72, .95, w));
  vec3 s = rd - SUN; float d = length(s), ang = atan(s.y, s.x);
  float ray = step(.35, sin(ang * 19. + uT * .3) + .5 * sin(ang * 31. - uT * .5));
  c = mix(c, vec3(1., .82, .50), ray * .30 * smoothstep(.09, .15, d) * smoothstep(.62, .12, d));
  c = mix(c, vec3(1., .72, .42), smoothstep(.150, .146, d) * .55);
  c = mix(c, vec3(1., .98, .86), smoothstep(.088, .084, d));
  // cel clouds: long flat bars, a lit underside
  for (int i = 0; i < 2; i++) {
    float f = float(i); vec2 q = vec2(az * (2.2 + f) + uT * (.03 + .02 * f) + f * 5., h * (17. - 4. * f) + f * 3.);
    q += .6 * vec2(fbm(q * 1.7), fbm(q * 1.7 + 4.));
    float band = smoothstep(.045, .075, h - .09 * f) * smoothstep(.30, .12, h - .12 * f);
    float n = fbm(q) * band, m = fbm(q + vec2(0., .30)) * band;
    vec3 col = f < .5 ? vec3(.36, .11, .42) : vec3(.56, .17, .52);
    col = mix(col, vec3(1., .66, .46), step(.50, n) * step(m, .50));
    c = mix(c, col, smoothstep(.495, .505, n));
  }
  // drops past counting, row under row down to nothing at the horizon
  if (h > .02 && h < .75) {
    float v = log(h + .03) * 9., row = floor(v);
    float colw = 26. + 5. * hash(vec2(row, 1.));
    vec2 g = vec2(az * colw + hash(vec2(row, 2.)) + .5 * mod(row, 2.), v), id = floor(g), off = fract(g) - .5 - (hash2(id) - .5) * .4;
    vec2 m = off * vec2(1. / colw, (h + .03) / 9.);
    float R = min(.42 / colw, (h + .03) * .042) * (.55 + .7 * hash(id + 7.)), on = step(.42, hash(id + 11.)) * step(10.3 + h * .9 + .3 * hash(id), uT) * smoothstep(.75, .4, h);
    float dd = length(m) / max(R, 1e-5), px = 1. / 360. / uLens / max(R, 1e-5);
    on *= 1. - calm(rd);
    float body = smoothstep(1., 1. - px, dd) * on, ink = smoothstep(1. + px * 1.8, 1. + px * .6, dd) * on;
    vec3 tint = tintOf(mod(id.x + id.y, 3.)), bead = m.y > 0. ? vec3(.24, .07, .34) : mix(tint, vec3(1., .80, .5), .25);
    bead = mix(bead, vec3(1., .98, .90), step(length(m / R - vec2(-.32, .34)), .3));
    float there = 1. - .65 * clamp(uA.w - .3, 0., 1.); // the far beads sink into the dark as the light is taken
    c = mix(c, vec3(.20, .06, .32), ink * .7 * there); c = mix(c, mix(bead, c, .34), body * there);
  }
  // two ranges, the far one in the haze
  float r1 = .030 + .030 * tri(az * 3.3) * tri(az * 7.7 + .3) + .010 * tri(az * 23.), r2 = .006 + .028 * tri(az * 5.1 + .6) * tri(az * 13.) + .006 * tri(az * 41.);
  float open = 1. - .8 * exp(-dot(vec2(az - .29, 0.), vec2(az - .29, 0.)) * 30.);
  if (h < r1 * open) c = h > r1 * open - .004 ? vec3(1., .62, .48) : vec3(.48, .15, .44);
  if (h < r2 * open) c = h > r2 * open - .003 ? vec3(.96, .44, .50) : vec3(.20, .055, .27);
  return c;
}
vec4 air(vec3 rd, float t) {
  float px = 1. / 360. / uLens, burn = uA.y;
  vec3 fc; float fa;
  if (t >= 1e4) {
    fc = rd.y > -.004 ? sky(rd) : vec3(.20, .055, .27);
    fa = 1.;
  } else {
    vec3 haze = mix(vec3(.30, .08, .34), vec3(.92, .40, .48), pow(max(0., dot(normalize(rd.xz), normalize(SUN.xz))), 10.));
    fc = haze; fa = smoothstep(16., 75., t) * .9;
  }
  fc *= max(.12, 1. - .48 * uA.w);
  // the light: into each drop from the sun, out of it as a cone that closes on the one point, row after row from the top
  float core = 0., thin = 0., flare = 0.; vec3 glow = vec3(0), fhue = vec3(1);
  if (uA.z > 0. && uD.x > 0.) for (int j = 0; j < 5; j++) for (float k = 0.; k < NL[j]; k++) {
    vec4 l = lensAt(j, k); if (l.w < .1) continue;
    float h = hash(vec2(k, float(j) + 3.));
    vec3 w = uEye - l.xyz, hue = tintOf(mod(k + float(j), 3.));
    float d0 = dot(rd, w);
    float in_ = clamp((uA.z - .5 * h) * 2.4, 0., 1.);
    if (in_ > 0. && uA.x <= 0.) {
      vec3 u = SUN * 7.; float b = dot(rd, u), tc = clamp((dot(u, w) - b * d0) / (49. - b * b), 1. - in_, 1.), s = max(.01, b * tc - d0);
      if (s < t) { float dp = length(w + rd * s - u * tc) / (s * px); thin = max(thin, smoothstep(1.9, .5, dp) * (1. - .8 * tc)); }
    }
    float go = clamp((uA.x - .11 * float(4 - j) - .2 * h) * 2.8, 0., 1.);
    if (go <= 0.) continue;
    // the drop catches: a four-pointed star as it fires, a bead of light after
    float s0 = -d0;
    if (s0 > 1.5 && s0 < t + l.w * 1.6) {
      vec3 off = w + rd * s0; vec2 m = vec2(dot(off, uRight), dot(off, uUp)) / (s0 * px), am = abs(m);
      float R = clamp(l.w / (s0 * px), 2.5, 22.), pop = smoothstep(0., .18, go), age = smoothstep(.25, .8, go);
      float L = R * 2.4 * (1. - age) * step(.66, h), arms = max(smoothstep(1.4, 0., am.x - R * .17 * max(0., 1. - am.y / L)) * step(am.y, L), smoothstep(1.4, 0., am.y - R * .17 * max(0., 1. - am.x / L)) * step(am.x, L));
      float st = max(arms * step(1.5, L), smoothstep(R * .5 + 1., R * .5 - 1., length(m)) * (1. - .65 * age)) * pop;
      if (st > flare) { flare = st; fhue = mix(vec3(1., .98, .88), hue, smoothstep(R * .15, R * 1.2, length(m))); }
    }
    vec3 u = FOC - l.xyz; float c2 = dot(u, u), b = dot(rd, u), tc = clamp((dot(u, w) - b * d0) / max(c2 - b * b, 1e-3), 0., go), s = max(.01, b * tc - d0);
    if (s >= t) continue;
    float dp = length(w + rd * s - u * tc) / (s * px), near = smoothstep(2., 8., s);
    if (h > .66) { // one in three is a shaft: a flat body, a brighter heart, a white line
      float wd = clamp(mix(l.w * .46, .02, sqrt(tc)) / (s * px), 1.8, 34.) * (1. + .7 * uD.w);
      glow = 1. - (1. - glow) * (1. - hue * (.34 * smoothstep(wd + 1., wd - 1., dp) + .36 * smoothstep(wd * .52 + 1., wd * .52 - 1., dp)) * near);
      core = max(core, smoothstep(wd * .12 + 1.2, wd * .12 - .3, dp) * near);
    } else glow = 1. - (1. - glow) * (1. - hue * smoothstep(1.7, .5, dp) * .4 * near);
    if (go < 1.) core = max(core, smoothstep(7., 3., length(w + rd * max(0., dot(rd, u * go) - d0) - u * go) / (s * px)));
  }
  float gm = max(glow.r, max(glow.g, glow.b));
  vec3 bc = mix(glow / max(gm, 1e-3), vec3(1., .98, .86), core);
  float ba = max(core, gm) * uD.x;
  if (thin > 0.) { bc = mix(bc, vec3(1., .86, .50), (1. - step(.01, ba))); ba = max(ba, thin * .55 * uD.x); }
  bc = mix(bc, fhue, flare * uD.x); ba = max(ba, flare * uD.x);
  // and where they cross, it burns
  vec3 dv = FOC - uEye; float sf = dot(dv, rd), fz = dot(dv, uFwd);
  if (burn > 0. && fz > 0. && sf < t + 2.) {
    vec2 m = (vec2(dot(rd, uRight), dot(rd, uUp)) / dot(rd, uFwd) - vec2(dot(dv, uRight), dot(dv, uUp)) / fz) / px;
    float star = 0.;
    for (int i = 0; i < 6; i++) {
      float an = .18 + float(i) * .5236 + .03 * sin(uT * 9. + float(i)), len = (i == 0 ? 430. : i == 3 ? 560. : 150. + 190. * hash(vec2(float(i), 5.))) * burn;
      float across = abs(m.x * sin(an) - m.y * cos(an)), along = abs(m.x * cos(an) + m.y * sin(an));
      star = max(star, smoothstep(1., -.2, across - (i == 0 ? 11. : 6.) * burn * max(0., 1. - along / max(len, 1.))) * step(along, len));
    }
    float rr = length(m), disc = smoothstep(2., -1., rr - 92. * burn * (1. + .05 * sin(uT * 40.)));
    float halo = smoothstep(2., -1., rr - 140. * burn) * .5;
    // two thin rings standing off it, and the flat streak a lens throws across a light
    float rings = max(smoothstep(3., 1., abs(rr - 215. * burn)) * .7, smoothstep(2.5, .8, abs(rr - 335. * burn)) * .4) * smoothstep(.35, .8, burn);
    rings = max(rings, smoothstep(3.5 * burn, 0., abs(m.y) - 1.5) * smoothstep(1400. * burn, 100., abs(m.x)) * .8);
    vec3 fire = mix(vec3(1., .74, .34), vec3(1., .98, .88), max(disc, star));
    float fa2 = max(max(max(star, disc), halo), rings) * min(1., burn * 1.3) * uD.x;
    bc = mix(bc, fire, fa2); ba = max(ba, fa2);
  }
  float a = 1. - (1. - fa) * (1. - ba);
  return vec4((fc * fa * (1. - ba) + bc * ba) / max(a, 1e-4), a);
}`;

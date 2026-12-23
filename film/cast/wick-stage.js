// The drowned cedar shrine (4.3 s to 7.2 s of pr-pyrefly-4180). Low on the water with the courier huge; the heron climbs out of a black
// heave and shuts out the moon; the lens pushes in on his grin; the swing, two impact drawings, and then from twenty-five metres up the
// whole lake takes fire to the skyline, the bird a hole cut in it. The space is analytic (water plane, trunks, torii, floating
// lanterns as cards); the drawn figures are painted into a layer of their own and lit from it. World: metres, y up, the lens looks to -z.
import * as W from "./wick.js";
import * as B from "./wick-body.js";
import { outline } from "./wick-heron.js";
import { FUR, INK, SCARF, place, ring, scaled } from "./wick-kit.js";
import { SKULL, both, flip, turn } from "./seal-head.js";
import { camera } from "../film.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { NOISE } from "../gl.js";
import { mix, rgb } from "../painter.js";
import { at, basis, stand } from "../space.js";

const FR = 1 / 24;
const HER = [16, -46], TALL = 30;             // the heron's feet, its height
const WICK = [-0.45, -0.13, -1.9], WM = 1.5;  // the courier's soles (ankle deep), hair to soles in metres
const LAUNCH = 6.12;                          // the flipper comes over
const CUT = LAUNCH + 3 * FR;                  // two impact drawings, then the high lens
// the moon hangs behind the bird: high for the low lens, huge on the skyline for the high one
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const MOON_LOW = unit([0.484, 0.5, -1]), MOON_X = 812; // from above: where it stands on the sheet
const f = (v) => v.toFixed(3);
function moonOf(view, high) {
  if (!high) return MOON_LOW;
  const { f: fw, r, u, lens } = basis(view), horizon = at(view, [view.eye[0], view.eye[1], view.eye[2] - 1e5]).y, y = 0.35 * horizon + 160;
  return unit(fw.map((v, i) => v * lens + (r[i] * (MOON_X - 640)) / 360 + (u[i] * (360 - y)) / 360));
}

// ---- the space ----------------------------------------------------------------------------------------------------------------
// trunks: x, z, radius. The low lens stands among these; the high one has two ranks of giants at the sides of the frame
const TRUNKS = [
  [-6.4, -8, 0.55], [-10.5, -17, 0.8], [-8.6, -30, 0.85], [-10, -44, 0.95], [-9.5, -61, 1.1],
  [-15, -7, 0.95], [-18, -19, 1.1], [-17, -32, 1.0], [-20, -46, 1.2], [-27, -13, 1.2], [-30, -33, 1.35], [-31, -55, 1.4],
  [12.6, -9, 0.55], [34, -22, 1.3], [41, -50, 1.3], [39, -63, 1.4], [47, -31, 1.6], [50, -55, 1.6], [22, -10, 1.0],
  [-24, -74, 1.3], [-14, -83, 1.2], [-3, -72, 0.9], [2, -96, 1.3], [12, -80, 1.0], [23, -92, 1.3], [31, -74, 1.2], [43, -86, 1.4], [56, -74, 1.6],
  [-38, -92, 1.6], [-22, -108, 1.4], [-9, -118, 1.4], [17, -122, 1.5], [36, -112, 1.5], [-48, -40, 1.6],
  [-7.8, 3.2, 0.62], [12.5, 2.6, 0.7], [-13, 9, 0.9], [17, 8, 1.0],
];
const GIANTS = [[-23, -28, 1.7], [-38, -64, 2.0], [-55, -112, 2.3], [-78, -180, 2.8], [46, -30, 1.7], [68, -68, 2.1], [92, -118, 2.4], [125, -190, 2.8]];

// the heron's flat outlines with the wings down and up, for its image in the water
function heronPoints() {
  const lo = outline(0.12), hi = outline(1), a = [], b = [], spans = [];
  lo.forEach((shape, k) => {
    const step = shape.length > 60 ? 7 : 1, start = a.length;
    for (let i = 0; i < shape.length; i += step) { a.push(shape[i]); b.push(hi[k][i]); }
    spans.push([start, a.length - start]);
  });
  const v = (q) => `vec2[${q.length}](${q.map((p) => `vec2(${f(p[0])},${f(p[1])})`).join(",")})`;
  return `const vec2 HA[${a.length}] = ${v(a)};\nconst vec2 HB[${b.length}] = ${v(b)};\nconst ivec2 HP[${spans.length}] = ivec2[${spans.length}](${spans.map((s) => `ivec2(${s[0]},${s[1]})`).join(",")});`;
}
const list = (name, a) => `const vec3 ${name}[${a.length}] = vec3[${a.length}](${a.map((q) => `vec3(${q.map(f).join(",")})`).join(",")});`;

const shader = () => `#version 300 es
precision highp float; precision highp int; in vec2 vUv; out vec4 o;
uniform float uT, uLens, uR, uRise, uWing, uDark, uFire, uGust, uRing, uTall, uWide, uMoonR;
uniform vec3 uEye, uRight, uUp, uFwd, uMoon; uniform vec2 uRange, uJolt;
${NOISE}
${heronPoints()}
const vec2 HER = vec2(${f(HER[0])}, ${f(HER[1])}), CW = vec2(${f(WICK[0])}, ${f(WICK[2])});
${list("TR", TRUNKS)}
${list("TG", GIANTS)}
const float Z0 = 14., DZ = 4.2, DX = 3.7;
const int NR = 46;

float moonK() { return 1. - .6 * uDark; }

// ---- the air above ----
float spires(vec2 p, float cell, float top, float seed) {
  float m = 0.;
  for (int k = -1; k <= 1; k++) {
    float i = floor(p.x / cell) + float(k), h = hash(vec2(i, seed));
    float x = p.x - (i + .1 + .8 * h) * cell, down = top * (.1 + 1.5 * pow(hash(vec2(i, seed + 1.)), 1.7)) - p.y;
    float tier = fract(max(down, 0.) / (13. + 6. * h) + h), wide = min(max(down, 0.) * (.12 + .11 * hash(vec2(i, seed + 2.))) * (.5 + .8 * tier), cell * .62);
    m = max(m, smoothstep(1., -1., abs(x) - wide + 4. * (noise(vec2(p.y * .13, i + p.x * .03)) - .5)) * step(0., down));
  }
  return m;
}
vec3 sky(vec3 rd) {
  float h = rd.y / max(length(rd.xz), .05), az = atan(rd.x, -rd.z), mk = moonK();
  vec2 s = vec2(az, h) * 700.;
  float n = fbm(s * vec2(.0042, .011) + fbm(s * .003 + vec2(uT * .05, 0.)));
  vec3 col = mix(vec3(.001, .007, .011), vec3(.004, .022, .028), smoothstep(.36, .62, n));
  col = mix(col, vec3(.008, .045, .044), smoothstep(.55, .575, n + .14 * smoothstep(420., 0., s.y)));
  float a = acos(clamp(dot(rd, uMoon), -1., 1.)), R = uMoonR, out_ = max(a - R, 0.);
  // the moon's light in the air round it, in flat rings
  col += vec3(.012, .062, .046) * step(out_, .30 + .06 * n) * mk + vec3(.022, .090, .058) * step(out_, .13 + .05 * n) * mk + vec3(.09, .2, .10) * exp(-out_ * 30.) * mk;
  // shut out: a torn ring of light stands round what covers it
  vec3 t1 = normalize(cross(uMoon, vec3(0, 1, 0))), t2 = cross(t1, uMoon);
  vec2 q = vec2(dot(rd, t1), dot(rd, t2)) / R;
  col += vec3(.42, .72, .2) * exp(-out_ * 16.) * uDark * (.4 + 1.3 * noise(vec2(atan(q.y, q.x) * 9., uT * 5.)));
  if (a < R * 1.02) {
    vec3 m = mix(vec3(.78, .99, .70), vec3(.58, .85, .58), smoothstep(.50, .53, fbm(q * 1.5 + 7.)));
    m = mix(m, vec3(.48, .76, .53), smoothstep(.62, .64, fbm(q * 2.4 + 2.)) * .8);
    m = mix(m, vec3(1.15, 1.35, .98), smoothstep(.90, .93, a / R));
    col = mix(col, m * (1. - .25 * uWide), smoothstep(R * 1.005, R * .992, a));
  }
  // shafts of moonlight from behind the bird, in flat bands
  col += vec3(.045, .11, .030) * uWide * step(.56, noise(vec2(atan(q.y, q.x) * 8., uT * .7))) * exp(-out_ * 3.2) * step(R * 1.04, a) * step(0., rd.y);
  // torn cloud across the moon
  float band = smoothstep(.57, .60, fbm(vec2(s.x * .0035 + uT * .09, s.y * .024))) * smoothstep(.62, .2, a) * smoothstep(uMoon.y + .09, uMoon.y - .12, rd.y);
  col = mix(col, vec3(.010, .066, .052) + vec3(.07, .16, .08) * step(a, R * 1.7) * mk, band * .92);
  col += vec3(.45, .7, .5) * step(.9972, hash(floor(s * .4))) * step(60., s.y) * step(R * 1.3, a) * (.5 + .5 * sin(uT * 6. + s.x));
  // the lake's fire thrown up into the air
  col += (vec3(.030, .085, .014) * exp(-max(h, 0.) * 6.) + vec3(.16, .29, .035) * exp(-max(h, 0.) * 30.)) * uFire;
  if (uWide > .5) {
    // mountains far off: the bird's wings stand above all of them
    for (int L = 0; L < 2; L++) {
      float fl = float(L);
      float top = (.078 - .040 * fl) * (.25 + 1.2 * ridge(vec2(az * (2.3 + 1.9 * fl) + 3. * fl, fl * 4.1 + .7))) * (1. - .72 * smoothstep(.34, .08, abs(az - atan(uMoon.x, -uMoon.z))));
      vec3 c = mix(vec3(.010, .050, .042), vec3(.003, .020, .020), fl);
      c = mix(c, vec3(.11, .23, .04), uFire * step(h + .018 * (n - .5), top * .42));
      col = mix(col, c + vec3(.10, .26, .12) * mk * step(top - .0035, h), step(h, top));
    }
  }
  // two or three ranks of cedars on the far shore
  float low = 1. - .72 * uWide;
  for (int L = 0; L < 3; L++) {
    float fl = float(L), cell = (34. + 24. * fl) * (1. - .45 * uWide), top = (120. - 33. * fl) * low;
    float x = s.x + fl * 311. + 70. * (noise(vec2(s.x * .006, fl + 2.)) - .5);
    float m = spires(vec2(x, s.y), cell, top * (.25 + 1.7 * noise(vec2(s.x * .0061 + fl * 3., fl))), 3. + fl * 7.);
    m = max(m, step(s.y, 24. * low * noise(vec2(s.x * .007, fl + 9.)) - 4. * fl));
    vec3 tree = mix(vec3(.006, .034, .030), vec3(.0006, .0046, .0050), fl / 2.);
    tree = mix(tree, vec3(.010, .052, .040) + vec3(.08, .16, .02) * uFire, smoothstep((34. - 8. * fl) * low, 0., s.y + 14. * (n - .5)));
    col = mix(col, tree, m);
    if (L < 2) col += vec3(.028, .070, .010) * uFire * smoothstep((60. - 16. * fl) * low, 0., s.y + 30. * (n - .5));
  }
  // the boughs that close over the top
  float needle = fbm(s * vec2(.022, .045)) + .5 * ridge(s * vec2(.012, .038));
  col = mix(col, vec3(.0005, .0032, .0032), smoothstep(.0, .03, needle - .62 + (s.y - 520.) * .0034 - .25 * smoothstep(.6, .1, a)) * (1. - uWide));
  return col;
}

// ---- solids: what a ray meets ----
struct Hit { float t; int m; float edge; float r; float seed; vec3 n; };
void trunk(vec3 ro, vec3 rd, vec3 T, float tall, float seed, inout Hit h) {
  float A = max(dot(rd.xz, rd.xz), 1e-5);
  vec2 oc = ro.xz - T.xy; float Bq = dot(oc, rd.xz), r = T.z, fl = r * 2.4;
  float near2 = dot(oc, oc) - Bq * Bq / A;
  if (near2 > fl * fl || -Bq < 0.) return;
  float t = (-Bq - sqrt(max(A * (r * r - near2), 0.))) / A, y = ro.y + rd.y * max(t, 0.);
  // the roots spread into the water, the bole is fluted
  float rr = r * (1. + 1.25 * exp(-max(y, 0.) * 1.5 / r) + .07 * (noise(vec2(y * 1.7, seed * 3.)) - .5) - .12 * smoothstep(3., 26., y));
  float D = A * (rr * rr - near2);
  if (D < 0.) return;
  float top = tall + 9. * hash(vec2(seed, 7.));
  for (int side = 0; side < 2; side++) {
    t = (-Bq + (side == 0 ? -1. : 1.) * sqrt(D)) / A;
    vec3 p = ro + rd * t; vec2 nn = normalize(p.xz - T.xy);
    // a dead cedar, snapped off in long splinters
    float crown = top + 3.2 * noise(nn * 2.6 + seed) * noise(nn * 7. + 3.);
    if (t <= 0. || p.y < -.2) break;
    if (p.y > crown) continue;
    if (t < h.t) h = Hit(t, side == 0 ? 1 : 4, side == 0 ? rr - sqrt(max(near2, 0.)) : 1., r, seed, vec3(nn, 0.).xzy);
    break;
  }
}
void slab(vec3 ro, vec3 rd, vec3 c, vec3 b, int m, inout Hit h) {
  vec3 inv = 1. / rd, a0 = (c - b - ro) * inv, a1 = (c + b - ro) * inv, lo = min(a0, a1), hi = max(a0, a1);
  float tn = max(max(lo.x, lo.y), lo.z), tf = min(min(hi.x, hi.y), hi.z);
  if (tn > tf || tn <= 0. || tn >= h.t) return;
  vec3 n = -sign(rd) * step(lo.yzx, lo.xyz) * step(lo.zxy, lo.xyz);
  vec3 q = abs(ro + rd * tn - c) - b;
  float e = -max(min(max(q.x, q.y), max(q.y, q.z)), min(q.x, q.z));
  h = Hit(tn, m, e, 0., 0., n);
}
void torii(vec3 ro, vec3 rd, inout Hit h) {
  vec3 C = uWide > .5 ? vec3(32., 0., -49.) : vec3(1.7, 0., -31.);
  for (int s = -1; s <= 1; s += 2) slab(ro, rd, C + vec3(float(s) * 2.6, 1.9, 0.), vec3(.25, 2.0, .25), 2, h);
  slab(ro, rd, C + vec3(0., 4.05, 0.), vec3(3.5, .18, .34), 2, h);
  slab(ro, rd, C + vec3(0., 4.33, 0.), vec3(3.9, .11, .4), 2, h);
  for (int s = -1; s <= 1; s += 2) slab(ro, rd, C + vec3(float(s) * 3.9, 4.53, 0.), vec3(.36, .14, .4), 2, h);
  slab(ro, rd, C + vec3(0., 3.1, 0.), vec3(3.1, .13, .15), 2, h);
  slab(ro, rd, C + vec3(0., 3.57, 0.), vec3(.15, .36, .14), 2, h);
}
Hit solids(vec3 ro, vec3 rd) {
  Hit h = Hit(1e9, 0, 1., 0., 0., vec3(0, 1, 0));
  if (uWide > .5) { for (int i = 0; i < ${GIANTS.length}; i++) trunk(ro, rd, TG[i], 70., float(i), h); }
  else { for (int i = 0; i < ${TRUNKS.length}; i++) trunk(ro, rd, TR[i], TR[i].y < 0. && TR[i].y > -20. && TR[i].x < 10. ? 14. : 3.5, float(i), h); }
  torii(ro, rd, h);
  return h;
}
// fire on the ground at this distance from him: 0 not yet, 1 burning
float burning(vec2 p) { return smoothstep(-.5, 2.5, uR - length(p - CW)); }
vec3 skin(vec3 p, Hit h, float px) {
  vec3 c; float mk = moonK(), on = burning(p.xz), up = 1. + .7 * uWide;
  vec2 ml = normalize(uMoon.xz);
  if (h.m == 1) {
    float ang = atan(h.n.z, h.n.x), r = h.r, dim = 1. - .62 * uWide;
    float st = noise(vec2(ang * 9. + h.seed * 5., p.y * .55 / r));
    c = mix(vec3(.0012, .0085, .0078), vec3(.0055, .030, .021), step(.56, st));
    c = mix(c, vec3(.0003, .002, .002), step(abs(noise(vec2(ang * 5. + h.seed, p.y * 1.3)) - .5), .045));
    // the moon takes one edge of every bole, a brush wide
    float side = dot(h.n.xz, ml);
    float rim = step(.46 + .3 * (noise(vec2(p.y * 3., h.seed)) - .5), side);
    c = mix(c, vec3(.06, .21, .10) * (.45 + .55 * mk), rim);
    // the lake lights them from under, in two tones
    float low = (p.y - 1.6 * (noise(vec2(ang * 7., p.y * .7 + h.seed)) - .5)) / up;
    float inner = step(.55, -h.n.x * sign(p.x - CW.x) * .5 + .5 * h.n.z + st * .5);
    c = mix(c, mix(vec3(.02, .07, .012), vec3(.13, .26, .035), inner) * dim, on * step(low, 7.5));
    c = mix(c, mix(vec3(.09, .2, .025), vec3(.55, .85, .12), inner) * dim, on * step(low, 2.6));
    c *= 1. - .72 * on * step(low, 7.5) * step(.57, noise(vec2(ang * 17. + h.seed, p.y * .9)));
    c = mix(c, vec3(.11, .22, .03), on * step(h.edge, r * (.10 + .1 * noise(vec2(p.y * 1.4, h.seed)))));
    c = mix(c, vec3(.0006, .004, .003), step(p.y, .12 + .1 * noise(vec2(ang * 9., h.seed))));
  } else if (h.m == 2) {
    c = vec3(.0016, .008, .007) + vec3(.004, .018, .012) * step(.6, noise(vec2((p.x + p.z) * 7., p.y * .9)));
    c = mix(c, vec3(.075, .22, .09) * (.4 + .6 * mk), step(.5, h.n.y));
    c = mix(c, vec3(.028, .10, .048) * (.4 + .6 * mk), step(.5, h.n.x));
    c = mix(c, mix(vec3(.10, .2, .025), vec3(.5, .8, .11), step(p.y, 2.4)), on * step(h.n.y, .5) * step(p.y, 6.) * step(.42, noise(vec2(p.x * 2., p.y * 1.1)) + .3 * step(p.y, 2.4)));
    c = mix(c, vec3(.45, .75, .1), on * step(h.n.y, -.5));
  } else if (h.m == 4) {
    c = vec3(.0004, .003, .0025) + vec3(.02, .06, .01) * on * step(p.y, 5.);
  }
  if (h.edge < 1.6 * px * h.t) c *= .25;
  return c;
}

// ---- the floating lanterns: cards in loose ranks, drifting in streams with black water between ----
float cardX(float i, float j) { return (i + .5 - mod(j, 2.) * .5) * DX + (hash(vec2(i, j)) - .5) * 1.3; }
float cardZ(float i, float j) { return Z0 - j * DZ + (hash(vec2(i, j) + 9.) - .5) * DZ * .84; }
float stream(vec2 c) { return fract(c.x * .052 + c.y * .021 + 2.2 * noise(c * .021)); }
bool there(vec2 c, vec2 id) {
  if (length(c - CW) < 2.4) return false;
  if (uWide < .5 && abs(c.x - .2) < 1.7 && c.y > -6.) return false;
  if (abs(c.x - (uWide > .5 ? 32. : 1.7)) < 5. && abs(c.y - (uWide > .5 ? -49. : -31.)) < 2.4) return false;
  if (length((c - HER) * vec2(1., 1.25)) < (uWide > .5 ? 6.5 : 13.)) return false;
  if (length(c - CW) > 14. && stream(c) > .68) return false;
  if (uWide > .5 && length((c - HER - vec2(0., 9.)) * vec2(1., .55)) < 8.) return false;
  return hash(id + 5.) > .1 + .12 * uWide;
}
vec4 lamps(vec3 ro, vec3 rd, float t0, float tmax, float px, inout vec3 g) {
  if (rd.z > -.08) return vec4(0);
  float j0 = ceil(max(0., (Z0 - ro.z) / DZ));
  for (int n = 0; n < NR; n++) {
    float j = j0 + float(n), zr = Z0 - j * DZ, t = (zr - ro.z) / rd.z;
    if (t > tmax + DZ / -rd.z) break;
    float i = floor((ro.x + rd.x * t) / DX + mod(j, 2.) * .5), cx = cardX(i, j), zj = cardZ(i, j);
    t = (zj - ro.z) / rd.z;
    if (t < t0 || t > tmax) continue;
    vec3 p = ro + rd * t;
    if (p.y > 3.6 || p.y < -.7) continue;
    vec2 id = vec2(i, j);
    if (!there(vec2(cx, zj), id)) continue;
    float age = uR - length(vec2(cx, zj) - CW), h = hash(id + 3.), sz = (.7 + .85 * pow(hash(id + 11.), 2.2)) * (1. + .45 * uWide), pm = t * px / sz;
    float on = step(0., age), fresh = on * exp(-age / (1. + .12 * uR)), bright = (.55 + .9 * hash(id + 17.)) * mix(1., .3 + 1.5 * smoothstep(.28, .72, noise(vec2(cx, zj) * .06)), uWide);
    vec2 q = vec2(p.x - cx, p.y - .022 * sin(uT * 2.3 + h * 40.)) / sz;
    if (on > 0.) {
      vec2 d = q - vec2(0., .42);
      g += (vec3(.11, .23, .025) * exp(-dot(d, d) / (.22 + 1.4 * fresh)) * (1. + 2.2 * fresh) + vec3(.02, .05, .004) * exp(-dot(d, d) / 2.4)) * bright * (1. - .45 * uWide);
    }
    float v = clamp((q.y - .08) / .66, 0., 1.), w = .26 + .095 * sin(v * 3.14159);
    float body = max(abs(q.x) - w, max(.08 - q.y, q.y - .74));
    float cap = max(abs(q.x) - .21, abs(q.y - .785) - .045);
    float raft = max(abs(q.x) - .46, abs(q.y - .04) - .042);
    float sd = min(min(body, cap), raft), cov = clamp(.5 - sd / max(pm, 1e-4), 0., 1.);
    if (cov < .02) continue;
    vec3 c;
    bool paper = body < 0. && raft > 0.;
    if (on > 0.) {
      c = mix(vec3(.5, .82, .06), vec3(.95, 1.3, .2), step(abs(q.x), w * .72));
      c = mix(c, vec3(1.9, 2.3, .95), step(length((q - vec2(0., .34)) * vec2(1.5, 1.)), .19));
      c = mix(c, vec3(.22, .42, .03), step(abs(fract(q.y / .132) - .5), .07) * step(pm, .02));
      float flame = max(abs(q.x) * 2.3 + (q.y - .43) - .125, .3 - q.y + abs(q.x) * .7);
      c = mix(c, vec3(.05, .12, .01), step(flame, 0.) * step(pm, .02));
      c = mix(c * bright, vec3(2.6, 2.9, 1.9), fresh * .8);
    } else {
      c = vec3(.0022, .013, .011) + vec3(.004, .022, .016) * step(.0, q.x);
      c = mix(c, vec3(.03, .11, .055) * moonK(), step(w - max(.035, 1.5 * pm), q.x) * step(0., body + .08));
    }
    if (!paper) c = mix(vec3(.001, .006, .004), mix(vec3(.02, .07, .035) * moonK(), vec3(.5, .75, .1), on), step(cap < raft ? .805 : .06, q.y));
    if (-sd < 1.3 * pm && pm < .012) c = vec3(.001, .006, .002);
    return vec4(c * exp(-t * .0016), cov);
  }
  return vec4(0);
}

// ---- the water: it mirrors all of it ----
float wave(vec2 p) { return noise(p * vec2(.8, 2.1) + vec2(uT * .22, uT * .7)) + .45 * noise(p * vec2(2.1, 5.3) - vec2(uT * .5, uT * .3)); }
bool inHeron(vec2 q) {
  if (q.y > 0. || q.y < -1160. || q.x < -520. || q.x > 800.) return false;
  if (q.y > -360. && (abs(q.x - mix(10., 26., 1. + q.y / 350.)) < 22. || abs(q.x - mix(176., 140., -q.y / 350.)) < 22.)) return true;
  for (int k = 0; k < HP.length(); k++) {
    int s = HP[k].x, n = HP[k].y; bool c = false;
    vec2 b = mix(HA[s + n - 1], HB[s + n - 1], uWing);
    for (int i = 0; i < n; i++) {
      vec2 a = mix(HA[s + i], HB[s + i], uWing);
      if ((a.y > q.y) != (b.y > q.y) && q.x < (b.x - a.x) * (q.y - a.y) / (b.y - a.y) + a.x) c = !c;
      b = a;
    }
    if (c) return true;
  }
  return false;
}
vec3 water(vec3 p, vec3 rd, float t, float px) {
  float dist = length(p.xz - CW), dh = length((p.xz - HER) * vec2(1., 2.));
  float amp = .018 + .05 * uGust + .16 * uRing * smoothstep(34., 6., dh) * (.5 + .5 * sin(dh * 1.1 - uT * 11.));
  float wake = smoothstep(2.5 + .06 * uR, 0., abs(uR - dist)) * step(0., uR);
  amp = (amp + .09 * wake) / (1. + t * .045);
  float e = .06, h0 = wave(p.xz);
  vec3 n = normalize(vec3(-(wave(p.xz + vec2(e, 0.)) - h0) / e * amp, 1., -(wave(p.xz + vec2(0., e)) - h0) / e * amp));
  vec3 r = reflect(rd, n); r.y = abs(r.y) + .004;
  vec3 ro = vec3(p.x, .001, p.z);
  Hit h = solids(ro, r);
  vec3 g = vec3(0), c;
  if (h.t < 1e8) c = skin(ro + r * h.t, h, px * 2.);
  else c = sky(r);
  // the bird's black image
  float bird = 0.;
  if (r.z < -.05) {
    float th = (HER.y - p.z) / r.z;
    if (th > 0. && th < h.t) {
      vec3 q = ro + r * th;
      if (inHeron(vec2(q.x - HER.x, -(q.y - uRise) * mix(1., 3.1, uWide)) * (1000. / uTall))) bird = 1.;
    }
  }
  c *= 1. - .8 * uFire * smoothstep(.40, .12, acos(clamp(dot(r, uMoon), -1., 1.)));
  vec4 L = lamps(ro, r, .01, h.t, px * 2.5, g);
  c = mix(c, L.rgb, L.a) + g * .6;
  float graze = pow(1. - clamp(abs(rd.y), 0., 1.), 4.);
  vec3 col = mix(vec3(.0008, .0052, .0058), c, mix(.5, .93, graze));
  // the moon's road, torn into level strokes, broad enough to stand the bird's legs against
  float da = atan(rd.x, -rd.z) - atan(uMoon.x, -uMoon.z);
  float road = smoothstep(.46, .04, abs(da) + .09 * (h0 - .7));
  float dash = step(.62 - .14 * road, noise(vec2(p.x * .55, p.z * 2.1) + vec2(0., uT * 1.5))) * step(.46, noise(vec2(p.x * 1.6 + uT, p.z * .8)));
  col += vec3(.09, .22, .13) * road * (.25 + .75 * smoothstep(8., 26., t)) * (1. - uFire) * moonK();
  col += vec3(.24, .50, .27) * road * dash * moonK() * (1. - uFire) * smoothstep(1.2, 4., t);
  // hair lines of ripple
  col += vec3(.006, .03, .022) * step(.80, noise(vec2(p.x * .9 + h0, p.z * 5.5 + uT * .8))) / (1. + t * .03);
  // the heave round its legs: foam rings racing out
  float foam = step(.72, sin(dh * 1.25 - uT * 13. + 2. * noise(p.xz * .4)) * .5 + .5) * smoothstep(30., 9., dh) * step(3., dh) * uRing;
  col = mix(col, vec3(.10, .26, .13) + vec3(.25, .4, .06) * uFire, foam * step(.45, noise(p.xz * .9)));
  // his lamp on the water
  vec2 lq = p.xz - (CW + vec2(-.62, .1));
  float ld = length(lq * vec2(1., .6));
  col += vec3(.16, .34, .045) * step(.55 + .35 * ld, noise(vec2(p.x * 4.5, p.z * 11. + uT * 2.))) * step(ld, 1.5);
  col += vec3(.02, .06, .008) * exp(-ld * ld * 1.4);
  // under each burning paper a column of light drawn out toward the lens
  float j = floor((Z0 - p.z) / DZ + .5), i = floor(p.x / DX + mod(j, 2.) * .5), cx = cardX(i, j), zj = cardZ(i, j);
  if (there(vec2(cx, zj), vec2(i, j)) && uR > length(vec2(cx, zj) - CW)) {
    float nz = noise(vec2(p.x * 2., p.z * 5. + uT * 3.)), k = .55 + .9 * hash(vec2(i, j) + 17.);
    float d = length(vec2(p.x - cx, p.z - zj) * vec2(1.7, mix(.8, .36, uWide)));
    col += (vec3(.26, .48, .05) * step(d, .35 + .7 * nz) + vec3(.035, .085, .01) * step(d, .9 + .7 * nz)) * k;
  }
  // behind the front the black water stays black, with long strokes of fire lying on it
  float lit = burning(p.xz);
  col += vec3(.004, .016, .002) * lit + vec3(.07, .15, .016) * lit * step(.66, noise(vec2(p.x * .22, p.z * 1.1 - uT))) * step(.5, noise(p.xz * .05)) / (1. + t * .002);
  float ripple = step(.86, sin(dist * 15. - uT * 6. + 2.5 * noise(p.xz * 3.)) * .5 + .5) * smoothstep(1.7, .5, dist);
  col += (vec3(.03, .10, .05) + vec3(.14, .3, .04) * lit) * ripple * step(.4, noise(p.xz * 5.));
  // the far lake: rivers of fire torn into level strokes
  float far = smoothstep(-150., -185., p.z);
  if (far > 0.) {
    float fz = t * px / max(abs(rd.y), .004);
    float river = smoothstep(.72, .55, stream(p.xz)) * (.35 + 1.3 * noise(p.xz * vec2(.010, .0045) + 5.));
    float stroke = mix(smoothstep(.46, .6, noise(p.xz * vec2(.17, .24))), .45, smoothstep(1.5, 6., fz));
    col += vec3(.75, 1.3, .2) * river * stroke * lit * far + vec3(.06, .12, .014) * lit * far;
  }
  float dm = length((p.xz - HER - vec2(0., 8.)) * vec2(1., .75));
  col += vec3(.2, .4, .045) * lit * uWide * exp(-dm * dm / 330.) * (.55 + .45 * step(.5, noise(vec2(p.x * .7, p.z * 2.4 - uT * 2.))));
  col = mix(col, vec3(.0004, .0032, .002) + vec3(.008, .016, .002) * step(.75, noise(vec2(p.x * .9, p.z * 3. + uT * 2.))), bird * (.82 + .16 * uFire));
  // the ring of light
  if (uR > 0.) {
    float w = .22 + uR * .035 + t * .002, nz = noise(vec2(atan(p.z - CW.y, p.x - CW.x) * 26., uT * 9.));
    float k = (uR - dist) / w + .7 * (nz - .5);
    col = mix(col, vec3(.55, .95, .1), step(-.4, k) * step(k, 1.6) * .9);
    col = mix(col, vec3(2.4, 2.8, 1.6), step(0., k) * step(k, .7));
    col += vec3(.2, .4, .04) * step(abs((uR * .74 - dist) / w), .22) + vec3(.1, .22, .02) * step(abs((uR * .52 - dist) / w), .15);
  }
  return col;
}

void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.);
  float cz = dot(rd, uFwd), t0 = uRange.x / cz, far = uRange.y / cz, px = 1. / 360. / uLens;
  Hit h = solids(uEye, rd);
  float tw = rd.y < -1e-4 ? -uEye.y / rd.y : 1e9, t = min(h.t, tw);
  bool near = uRange.y < 1e4, in_ = t < 1e8 && t >= t0 && t <= far;
  vec3 g = vec3(0);
  vec4 L = lamps(uEye, rd, t0, min(t, far), px, g);
  if (near && !in_ && L.a < .02) discard;
  vec3 c = vec3(0);
  if (!near || in_) {
    if (tw < h.t) c = water(uEye + rd * tw, rd, tw, px);
    else if (h.t < 1e8) c = skin(uEye + rd * h.t, h, px);
    else c = sky(rd);
    if (t < 1e8) {
      vec3 p = uEye + rd * t;
      float fog = 1. - exp(-max(t - 14., 0.) * mix(.0075, .0022, uWide));
      float mist = smoothstep(2.6, 0., p.y) * smoothstep(14., 45., t) * step(.52, fbm(p.xz * vec2(.11, .2) + vec2(uT * .3, 0.))) * (1. - .75 * uWide);
      vec3 fc = vec3(.008, .052, .042) * (1. - .3 * uDark) + vec3(.13, .26, .03) * uFire * burning(p.xz);
      c = mix(c, fc, clamp(fog * .75 + mist * .55, 0., .9));
    }
  }
  // the front of the ring stands up off the water as a low wall of light
  if (uR > 0. && uR < 400.) {
    vec2 oc = uEye.xz - CW; float A = max(dot(rd.xz, rd.xz), 1e-5), Bq = dot(oc, rd.xz), D = Bq * Bq - A * (dot(oc, oc) - uR * uR);
    if (D > 0.) for (int k = 0; k < 2; k++) {
      float tr = (-Bq + (k == 0 ? -1. : 1.) * sqrt(D)) / A, y = uEye.y + rd.y * tr, H = .35 + uR * .022;
      if (tr > t0 && tr < min(t, far) && y > 0.) {
        float a = atan(oc.y + rd.z * tr, oc.x + rd.x * tr) * uR;
        float tongue = H * (.35 + 1.3 * pow(noise(vec2(a * .9, uT * 8.)), 2.));
        g += vec3(.3, .55, .05) * step(y, tongue) * (1. - y / tongue) * .9;
      }
    }
  }
  if (near && !in_) o = vec4(L.rgb * L.a + g, L.a);
  else o = vec4(mix(c, L.rgb, L.a) + g, 1);
}`;

// ---- a drawn figure lit from the space it stands in: its own layer, read back with its own outline ----------------------------------
// mode 0 lit cel; 1 impact, black on white; 2 impact, white on black; 3 its image in the water below the line uLine
const CEL = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uL;
uniform vec4 uKey, uBand, uAll; uniform vec3 uKeyC, uBandC, uAllC, uTint, uDim; uniform vec4 uShade;
uniform float uInk, uMode, uLine, uT, uA;
${NOISE}
float A(vec2 d) { return texture(uL, vUv + d / vec2(1280, 720)).a; }
float hard(float a) { return smoothstep(.35, .65, a); }
void main() {
  if (uMode > 2.5) {
    float d = uLine - vUv.y; if (d <= 0.) discard;
    vec2 q = vec2(vUv.x + (noise(vec2(d * 120. - uT * 4., vUv.x * 7.)) - .5) * (.006 + .07 * d), uLine + d);
    vec4 c = texture(uL, q);
    float k = (1. - smoothstep(0., .3, d)) * step(.36, noise(vec2(vUv.x * 16., d * 230. + uT * 5.)));
    o = vec4(c.rgb * uTint, c.a) * k * uA; return;
  }
  vec4 c = texture(uL, vUv); float a = c.a, g = 0.;
  if (uInk > 0.) for (int i = 0; i < 12; i++) { float h = float(i) * .5236; g = max(g, hard(A(vec2(cos(h), sin(h)) * uInk))); }
  float cover = max(a, g);
  if (cover < .002 && max(c.r, max(c.g, c.b)) < .002) discard;
  if (uMode > .5) {
    float v = step(.36, dot(c.rgb / max(a, .5), vec3(.3, .6, .1)));
    vec3 body = uMode > 1.5 ? mix(vec3(0), vec3(.92, 1., .78), v) : vec3(v);
    o = vec4(body * a + (uMode > 1.5 ? vec3(.92, 1., .78) : vec3(0)) * (cover - a), cover); return;
  }
  float solid = smoothstep(.5, .95, a);
  vec3 col = c.rgb / max(a, .5);
  col *= uDim;
  // one plane of shadow down the side away from the key, one plane of light toward the moon, then the two rims
  col = mix(col, col * uShade.rgb, uShade.a > 0. ? 1. - hard(A(-uKey.xy * uShade.a)) : 0.);
  col = mix(col, uBandC, uBand.w * (1. - hard(A(uBand.xy * uBand.z))));
  col = mix(col, uKeyC, uKey.w * (1. - hard(A(uKey.xy * uKey.z * (.7 + .6 * noise(vUv * vec2(90., 60.)))))));
  if (uAll.w > 0.) {
    float lo = 1., w = uAll.x * (.45 + 1.1 * noise(vUv * vec2(70., 44.) + floor(uT * 8.))); for (int i = 0; i < 12; i++) { float h = float(i) * .5236; lo = min(lo, A(vec2(cos(h), sin(h)) * w)); }
    col = mix(col, uAllC, uAll.w * (1. - hard(lo)));
  }
  vec3 pm = mix(c.rgb, col * a, solid);
  o = vec4(pm + uTint * (cover - a), cover);
}`;
const PLAIN = { uKey: [0, 0, 0, 0], uBand: [0, 0, 0, 0], uAll: [0, 0, 0, 0], uKeyC: [0, 0, 0], uBandC: [0, 0, 0], uAllC: [0, 0, 0], uTint: [0, 0, 0], uDim: [1, 1, 1], uShade: [1, 1, 1, 0], uInk: 0, uMode: 0, uLine: 0, uT: 0, uA: 1 };
const celPass = (F, uni) => F.g.draw(F.air.WICK_CEL, F.paint, { uL: F.wickLayer, ...PLAIN, ...uni }, "over");
// draw into the layer with a cel camera, then lay it on the frame lit
function lay(F, draw, cam, uni) {
  F.wickLayer ??= F.g.target(F.paint.w, F.paint.h);
  F.g.clear(F.wickLayer);
  draw(F.P);
  F.P.flush(F.wickLayer, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
  celPass(F, uni);
}
// a direction on the sheet (x right, y up), unit length
const dir = (x, y) => [x / Math.hypot(x, y), y / Math.hypot(x, y)];

export function loadShrine(F) { F.air.WICK_SHRINE = F.g.pass(shader()); F.air.WICK_CEL = F.g.pass(CEL); }

// ---- the camera: [time, eye, horizon on the sheet, yaw, fov, roll] --------------------------------------------------------------
const PATH = [
  // water level, him huge; back and up to the sky as it climbs
  [4.3, 0.0, 0.28, -0.38, 502, -0.245, 62, -0.05],
  [4.55, 0.1, 0.24, -0.16, 520, -0.14, 62, -0.012],
  [4.82, 0.12, 0.16, 0.18, 566, 0.07, 60, 0.04],
  [5.08, -0.06, 0.1, 0.6, 592, 0.205, 58, 0.085],
  [5.32, -0.06, 0.11, 0.52, 592, 0.19, 57, 0.06],
  // in on the eyes
  [5.66, 0.04, 0.5, -0.64, 648, -0.135, 52, 0.0],
  [5.86, 0.02, 0.54, -0.74, 654, -0.145, 51, -0.025],
  // out and under for the swing
  [6.02, 0.14, 0.12, 0.08, 600, -0.01, 56, -0.07],
  [LAUNCH, 0.18, 0.08, 0.22, 596, 0.03, 58, -0.1],
  [CUT, 1.0, 10, 2, 372, 0.2, 58, 0.11],
  // the boom: up and back all through the hold, the lens tipping down until the lake is nearly all there is
  [6.42, 1.6, 17.5, 6, 345, 0.204, 54, 0.072],
  [6.66, 3.2, 24.5, 11, 260, 0.182, 52, 0.04],
  [6.95, 6.2, 32.5, 19, 184, 0.175, 50.5, 0.006],
  [7.2, 7.2, 35, 22, 170, 0.172, 50, -0.006],
];
// monotone cubic through the keys: eased, no overshoot, no kink
function spline(t, ks) {
  let i = 0;
  while (i < ks.length - 2 && t >= ks[i + 1][0]) i++;
  const a = ks[i], b = ks[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (t - a[0]) / h)), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((v, j) => {
    const slope = (n) => (ks[n + 1]?.[j + 1] - ks[n]?.[j + 1]) / (ks[n + 1]?.[0] - ks[n]?.[0]) || 0;
    const tan = (n) => { const l = slope(n - 1), r = slope(n); return l * r > 0 ? (2 * l * r) / (l + r) : 0; };
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * tan(i) + (-2 * u3 + 3 * u2) * b[j + 1] + (u3 - u2) * h * tan(i + 1);
  });
}
function viewAt(t) {
  const [x, y, z, hy, yaw, fov, roll] = spline(t, PATH), lens = 1 / Math.tan((fov * Math.PI) / 360);
  return { eye: [x, y, z], to: [x + 10 * Math.tan(yaw), y + (10 * (hy - 360)) / (360 * lens), z - 10], fov, roll };
}

// ---- the courier's acting ---------------------------------------------------------------------------------------------------------
const SH = [[486, 500], [794, 500]];
const lamp = (dx = 0, dy = 0) => ({ grip: [336 + dx, 766 + dy], top: [176 + dx, 486 + dy], foot: [452 + dx, 1096 + dy], hang: [52 + dx, 500 + dy] });
const pose = (sq, head, near, free, feet, tail, pole) => ({ sq, head, near, free, feet, tail, pole });
// upright, the pole planted like a spear; and the same with the chain's end low in the other flipper
const PLANT = { grip: [312, 706], top: [292, 70], foot: [324, 1098], hang: [170, 66] };
export const STILL = pose(1, [0, 10, 0, 0], [SH[0], [318, 704], 34], [SH[1], [912, 846], -30], [[484, 1060], [800, 1060]], [[806, 930], [1000, 950]], PLANT);
export const GRASP = { ...STILL, head: [-12, 8, -0.03, -0.26], free: [SH[1], [1016, 706], -44] };
// sitting on his lantern as on a wall, the feet over its edge; loose, and the chain drawn in
const sitting = (free) => pose(0.8, [-16, -4, -0.05, -0.42], [[486, 582], [326, 800], 40], [[794, 590], free, -50], [[546, 1140], [728, 1146]], [[806, 950], [1020, 890]], { grip: [322, 802], top: [262, 160], foot: [346, 1190], hang: [160, 156] });
export const SIT = sitting([1012, 800]), SIT_PULL = sitting([934, 736]);
// near the lens, the lantern hung close by his cheek
const near_ = { grip: [330, 720], top: [392, 40], foot: [300, 1098], hang: [282, 44] };
export const CLOSE = { ...GRASP, pole: near_ }, CLOSE_PULL = { ...CLOSE, free: [[794, 510], [938, 654], -70] };
export const PULL = { ...GRASP, head: [-14, 8, -0.04, -0.3], free: [[794, 510], [938, 654], -70] };
// he stands turned from the bird, the lamp low; once, he lifts it
const WATCH = pose(1, [-12, 8, -0.03, -0.3], [SH[0], [336, 766], 30], [[784, 506], [886, 840], -26], [[500, 1060], [782, 1060]], [[806, 930], [1010, 940]], lamp());
const LIFTED = pose(1.01, [-2, 2, 0.01, -0.04], [SH[0], [300, 590], 46], [[784, 506], [886, 840], -26], [[500, 1060], [782, 1060]], [[806, 930], [1010, 940]], lamp(-34, -176));
const ACT = [[5.84, LIFTED, 0.24]];
export const blend = (a, b, u) => (typeof a === "number" ? a + (b - a) * u : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], u)) : Object.fromEntries(Object.keys(a).map((k) => [k, blend(a[k], b[k], u)])));
const poseAt = (t) => ACT.reduce((p, [t0, q, d]) => (t < t0 ? p : blend(p, q, outCubic(ramp(t0, t0 + d, t)))), WATCH);

// the eyes: [time, slit, chin down, gaze, smirk]. He knows. They go to it late, when the lens is already on him; the head never does
const FACE = [[4.3, 0.5, 0.14, -0.2, 0], [5.4, 0.5, 0.14, -0.2, 0], [5.62, 0.64, 0.09, 1, 0.15], [5.84, 0.66, 0.08, 1, 0.8], [6.02, 0.72, 0.06, 0, 1], [7.2, 0.72, 0.06, 0, 1]];
function faceAt(t) {
  const [slit, pitch, gaze, smirk] = spline(t, FACE);
  return { slit, pitch, gaze, smirk };
}
// ---- the quiet one ---------------------------------------------------------------------------------------------------------------
// The same courier with the attitude changed and nothing else: no blush, a closed mouth, the brow in hard shadow and two slits lit in it.
// One warm thing in a green night: the flame in his own lantern, and what it touches.
export const AMBER = "#ffc678";
const SIDES = [(p) => p, flip];
const CHEEK = both([[640, 222], [560, 222], [514, 232], [492, 268], [488, 312], [506, 352], [548, 382], [596, 396], [640, 399]]);
// P.fill and P.line pass through these while draw runs
function through(P, fill, line, draw) {
  const hadF = Object.hasOwn(P, "fill"), f = P.fill, hadL = Object.hasOwn(P, "line"), l = P.line;
  P.fill = (q, o = {}) => fill(f.bind(P), q, o);
  P.line = (q, w, col, o = {}) => line(l.bind(P), q, w, col, o);
  try { draw(); } finally { if (hadF) P.fill = f; else delete P.fill; if (hadL) P.line = l; else delete P.line; }
}
/** What draw paints in lime comes out amber: red and green change places. */
export function warmly(P, draw) {
  const w = (c) => { if (!c) return c; const [r, g, b] = rgb(c); return [g, r * 0.92, b]; };
  through(P, (f, q, o) => f(q, { ...o, col: w(o.col), col2: w(o.col2), rim: w(o.rim) }), (l, q, wd, c, o) => l(q, wd, w(c), o), draw);
}
// wick.js's head without its blush and its smiling lips; face() is painted on it before the scarf comes up over the chin
export function sober(P, face, draw) {
  let bare = false;
  through(P, (f, q, o) => {
    if (o.col === "#ff8f86") return;
    if (o.col === FUR.fur && o.z === 8) bare = true;
    if (bare && face && o.col === SCARF.base) { bare = false; face(); }
    f(q, o);
  }, (l, q, w, col, o) => { if (col !== "#c9585c" && !(o.z === 28 && col === INK)) l(q, w, col, o); }, draw);
}
/** The two slits on the head sheet: outer corner high, inner low, a heavy straight lid. slit 0 shut..1; gaze -1..1 slides the pupils. */
export function slits(P, { slit = 0.6, glow = 2, col, fat = 1, gaze = 0 } = {}) {
  const k = Math.max(0, Math.min(1, slit));
  SIDES.forEach((m, s) => {
    const mid = (u) => [520 + 104 * u, 181 + 29 * u], U = (u, h) => { const [x, y] = mid(u); return [x, y - h * k * fat]; }, L = (u, h) => { const [x, y] = mid(u); return [x, y + h * k * fat]; };
    if (k < 0.06) {
      P.line(m([mid(0.02), [mid(0.5)[0], mid(0.5)[1] + 7], mid(0.98)]), [2, 8, 4], INK, { z: 20 });
      P.line(m([mid(0.06), [mid(0.5)[0], mid(0.5)[1] + 5], mid(0.94)]), [0, 4.8 * fat, 0], col ?? "#b9ff2c", { z: 20 });
      return;
    }
    const eye = m([[...mid(0), 1], U(0.3, 9), U(0.62, 10), U(0.86, 7), [...mid(1), 1], L(0.74, 13), L(0.45, 18), L(0.18, 12)]), [cx, cy] = m([mid(0.52 + (s ? -0.24 : 0.24) * gaze)])[0];
    if (!col) W.glow(P, cx, cy, 46 * fat, 0.055 * glow * k * fat, W.GLOW, { z: 20, ry: 24 * fat });
    P.fill(eye, { z: 20, col: col ?? [0.85, 1.9, 0.1], ink: INK, inkW: 6, inkV: 0.2, wob: 0.2 });
    if (!col) {
      P.fill(m([L(0.22, 4), U(0.52, -2), [...mid(0.9), 1], L(0.68, 8), L(0.44, 11)]), { z: 20, clip: eye, col: [1.25, 2.1, 0.22], wob: 0 });
      P.fill(ring(cx, cy + 3 * k, 4.6, 17, 10), { z: 20, clip: eye, col: "#0b2402", wob: 0 });
    }
    // the lid, one straight hard stroke that overshoots the eye
    P.line(m([U(-0.14, 6), U(0.3, 12), U(0.7, 11), U(1.04, 2)]), [0, 12, 11, 4], INK, { z: 20, wob: 0.2 });
  });
}
/** His face, on the head sheet, over wick.js's: smirk 0..1 lifts one corner of the closed mouth; warm 0..1 is the lamp on his cheek. */
export function coldFace(P, o = {}) {
  const { smirk = 0.4, warm = 1 } = o;
  for (const m of SIDES) P.fill(m(ring(572, 198, 45, 44, 20)), { z: 19, col: "#07090b", wob: 0 });
  P.fill([[452, 96, 1], [828, 96, 1], [830, 168, 1], [752, 166], [690, 178], [640, 204, 1], [590, 178], [528, 166], [450, 168, 1]], { z: 19, clip: SKULL, col: "#010503", a1: 0.68, wob: 0.3 });
  // lamplight: the edge of the face that is turned to it, from the mask to the scarf
  if (warm > 0) P.fill([[470, 226, 1], [512, 250], [514, 280], [519, 312], [536, 344], [570, 374], [612, 410, 1], [470, 410, 1]], { z: 9, clip: CHEEK, col: "#ffe7a6", a1: 0.95 * warm, wob: 1 });
  slits(P, o);
  P.line([[602, 320], [630, 322], [658, 320], [686, 312 - 11 * smirk]], [0, 5, 5.2, 2.4], INK, { z: 27 });
  if (smirk > 0.2) P.line([[684, 319 - 11 * smirk], [693, 310 - 11 * smirk], [692, 302 - 11 * smirk]], [0, 3.6, 0], INK, { z: 27 });
}
// the body turned to one side (-1..1, viewer's left to right): what is on the round of the belly slides, the outline narrows
const quarter = (b) => (x, y) => {
  const u = (x - 640) / 256, w = smooth(430, 560, y) * (1 - smooth(980, 1050, y));
  return [x + w * (Math.abs(u) < 1 ? 150 * b * Math.sqrt(1 - u * u) : 0) - (x - 640) * 0.16 * Math.abs(b) * w, y, 1];
};
const fatOf = (h) => Math.max(1, Math.min(1.9, 720 / h));
const headed = (p, o) => ({ yaw: p.head[3] + (o.yaw ?? 0), pitch: o.pitch ?? 0.08, roll: p.head[2] + (o.roll ?? 0) });
const seated = (p, t) => place(640 + p.head[0], 380 + p.head[1] + (1 - p.sq) * 640 + 3 * Math.sin(t * 2.4), 1.25, 640, 360);
const shoulder = (o) => ({ yaw: o.yaw ?? mix(1.05, 0.66, o.peek), pitch: o.pitch ?? 0.05, roll: o.roll ?? 0.14 });
const poseOf = (o) => (o.back ? STILL : typeof o.pose === "string" ? B.POSES[o.pose] : o.pose ?? STILL);
const placed = (P, o, draw) => P.with(B.placing({ ...o, pose: poseOf(o), anchor: o.anchor ?? "feet" }), () => scaled(P, o.h / 1100, draw));
// the cloth rides on a slow heavy wind: across the frame, or away behind him
const DRIFT = [[[742, 420], [880, 446], [1010, 404], [1150, 452], [1290, 420], [1420, 486], [1560, 450]], [[730, 456], [850, 570], [970, 640], [1110, 650], [1240, 724], [1380, 712], [1510, 780]]];
const SWEPT = [[[560, 430], [430, 470], [300, 400], [170, 420], [40, 320], [-100, 330], [-240, 230]], [[590, 466], [480, 590], [330, 600], [210, 700], [60, 660], [-60, 720], [-200, 650]]];
const LID = { expr: "calm", open: 0, grin: 0, jaw: 0, flame: 0, brow: -4, glow: 0.5 };
/** The quiet courier: soles on (x, y), h px tall. pose, or back (peek 0..1 brings the face late over the shoulder); turn, yaw, pitch, roll,
    slit, gaze, smirk, warm, t, wind, tails, rot, flip. */
export function cold(P, o) {
  const p = poseOf(o), t = o.t ?? 0, look = { fat: fatOf(o.h), scarfGlow: 0.7, rim: AMBER, wind: 0.9, ...(!o.back && { tails: (o.turn ?? 0) < 0 ? SWEPT : DRIFT }), ...o, ...LID };
  placed(P, o, () => {
    let lamp_ = [p.pole.hang[0], p.pole.top[1] + 160];
    if (o.back) {
      const peek = o.peek ?? 0, e = shoulder({ ...o, peek });
      lamp_ = [116, 270];
      sober(P, null, () => B.back(P, { ...look, ...e, look: peek > 0, tip: o.tip ?? [960, 744] }));
      if (peek > 0) P.with(place(668, 372, 1.14, 640, 300), () => P.with(turn(e), () => coldFace(P, look)));
    } else {
      const e = headed(p, o);
      P.with(quarter(o.turn ?? 0), () => sober(P, () => P.with(turn(e), () => coldFace(P, look)), () => B.figure(P, { ...look, pose: p, pitch: e.pitch, lit: 0.02 })));
    }
    warmly(P, () => W.lantern(P, { x: lamp_[0], y: lamp_[1], s: 1.5, t, seed: 1, lit: o.lamp ?? 1, swing: 0.05 * Math.sin(t * 2.3) }));
  });
}
/** The slits alone, at full strength, over a figure that has been taken into shadow or flattened. */
export function coldEyes(P, o) {
  const p = poseOf(o), e = { fat: fatOf(o.h), ...o };
  if (o.back && !(o.peek > 0)) return;
  placed(P, o, () => (o.back ? P.with(place(668, 372, 1.14, 640, 300), () => P.with(turn(shoulder(o)), () => slits(P, e)))
    : P.with(quarter(o.turn ?? 0), () => P.with(seated(p, o.t ?? 0), () => P.with(turn(headed(p, o)), () => slits(P, e))))));
}
/** Every flat of what draw paints falls to k of itself, and one hard rim from `dir` is left on it. */
export function backlit(P, draw, { k = 0.45, rim = "#dcff7a", dir: to = [0.9, -0.45], w = 7 } = {}) {
  const d = (c) => c && rgb(c).map((v) => v * k);
  through(P, (f, q, o) => f(q, o.add ? { ...o, a1: (o.a1 ?? 1) * k } : { ...o, col: d(o.col ?? "#000000"), col2: d(o.col2), shade: d(o.shade), ...(o.inkW > 1 && !o.clip && { rim, rimDir: to, rimW: w }) }),
    (l, q, wd, col, o) => l(q, wd, o.add ? col : d(col), o.add ? { ...o, a1: (o.a1 ?? 1) * k } : o), draw);
}
/** Rain on the sheet, thin and slanted. */
export function rain(P, t, { a = 1, n = 96, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const near = i % 7 === 0, v = (near ? 2500 : 1450) * (0.8 + 0.4 * hash(i + seed + 5));
    const y = ((hash(i + seed + 9) * 900 + t * v) % 900) - 90, x = ((((hash(i + seed) * 1500 - 0.17 * y) % 1500) + 1500) % 1500) - 80, len = (near ? 150 : 58) * (0.6 + 0.8 * hash(i + seed + 2));
    P.line([[x, y], [x - 0.17 * len, y + len]], [0, near ? 3.2 : 1.7, 0.4], near ? "#e4ffd2" : "#8fd69a", { a1: a * (near ? 0.46 : 0.34), wob: 0 });
  }
}
/** Grit that leaves the ground round him and goes up, slowly. */
export function lift(P, t, x, y, rx, n, { a = 1, rise = 220, s = 1, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const u = (t * (0.16 + 0.2 * hash(i + seed)) + hash(i + seed + 3)) % 1, px = x + rx * (2 * hash(i + seed + 7) - 1), py = y - rise * u - 24 * hash(i + seed + 1);
    const r = s * (3 + 10 * hash(i + seed + 2) ** 2) * (1 - 0.4 * u), th = hash(i) * 6 + u * 2.4, al = a * Math.min(1, 6 * u, 3 * (1 - u));
    P.fill([0, 1.4, 2.9, 4.4].map((an, j) => [px + r * (j % 2 ? 0.7 : 1.25) * Math.cos(th + an), py + r * Math.sin(th + an), 1]), { col: "#0a1f12", ink: "#010503", inkW: 1.6, rim: "#d6ff74", rimW: r * 0.55, rimDir: [0.3, -1], a1: al, inkA: al, wob: 0 });
  }
}
/** A warp for the heron: it lowers its head, a radians, the neck bending from its foot. Heron drawn with feet (x, y), h tall. */
export const bow = (x, y, h, a) => {
  const k = h / 1000;
  return (px, py) => {
    const u = (px - x) / k, v = (py - y) / k, th = a * smooth(-490, -820, v) * (1 - smooth(-60, 50, u)), c = Math.cos(th), sn = Math.sin(th), dx = u + 90, dy = v + 490;
    return [x + (-90 + dx * c + dy * sn) * k, y + (-490 - dx * sn + dy * c) * k];
  };
};

// the scarf: at rest it hangs to the right; the wing beat lays it out to the left
const REST = [[[560, 430], [430, 540], [330, 640], [250, 760], [150, 830], [70, 940], [-30, 1010]], [[590, 466], [500, 620], [420, 760], [330, 860], [250, 920], [190, 1020], [90, 1060]]];
const BLOWN = [[[560, 430], [400, 372], [252, 420], [112, 318], [-44, 368], [-170, 268], [-320, 300]], [[590, 466], [462, 572], [318, 530], [192, 632], [36, 588], [-96, 676], [-240, 640]]];
const H = 600; // his height on his own card

function acting(t) {
  const d = twos(t, 12), p = poseAt(t < 5.8 ? d : t), gust = outCubic(ramp(5.04, 5.34, t)), breathe = Math.sin(t * 2);
  // a slow heavy wind: the cloth rides out on it and only rolls
  const tails = blend(REST, BLOWN, gust).map((s, n) => s.map(([x, y], i) => [x, y + (5 + 12 * gust) * i * Math.sin(t * (6 + 2 * gust) - i * 1.1 + n * 2) * 0.55]));
  return { p, o: { x: 640, y: 700 + 2 * breathe, h: H, pose: p, t: d, wind: 0.7 + 1.5 * gust, turn: mix(-0.7, -0.25, smooth(5.84, 6.08, t)), tails, ...faceAt(t) } };
}
const ACTING = { x: 640, foot: 700, top: 700 - H, snap: 4.2, wind: 0.3, breath: 0.4, keys: [[0, 0, 0, 0], [5.06, 0, 0.012, 0], [5.9, -0.012, -0.012, 0]] };
function courier(F, t, view, me) {
  const { p, o } = acting(t), bend = act(t, ACTING), lit = (q) => bend(...B.placing({ ...o, anchor: "feet" })(...q));
  const [lx, ly] = lit([p.pole.hang[0], p.pole.top[1] + 160]), up = smooth(5.86, 6.08, t);
  // his lamp: the one warm pool in the air
  F.cels((P) => W.glow(P, lx, ly, 150 + 60 * up, 0.16 + 0.14 * up, [1.6, 0.95, 0.3]), me);
  const moon = at(view, view.eye.map((v, i) => v + 1000 * MOON_LOW[i])), c = at(view, [WICK[0], 0.9, WICK[2]]);
  lay(F, (P) => P.with(bend, () => cold(P, o)), me, {
    uInk: 3.2, uTint: rgb("#021007"), uDim: [0.88, 0.88, 0.84],
    uKey: [...dir(-0.82, -0.57 + 0.5 * up), 8, 0.9], uKeyC: rgb("#ffd694"),
    uBand: [...dir(moon.x - c.x, c.y - moon.y), 5, 0.6 - 0.26 * smooth(4.95, 5.1, t)], uBandC: rgb("#7fd8a0"),
    uShade: [0.34, 0.52, 0.46, 60],
  });
  F.cels((P) => P.with(bend, () => coldEyes(P, o)), me);
}
// the held breath: the lantern lights, and the light of the lake is drawn to it
function swing(F, t, me) {
  const { p, o } = acting(t), bend = act(t, ACTING), charge = smooth(5.94, LAUNCH, t);
  if (charge <= 0 || t >= CUT) return;
  F.cels((P) => {
    const [x, y] = bend(...B.placing({ ...o, anchor: "feet" })(p.pole.hang[0], p.pole.top[1] + 160));
    W.glow(P, x, y, 26 + 44 * charge, 0.5 * charge, W.HOT);
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + t, r = 170 * (1 - ((t * 3 + hash(i)) % 1)) + 44; P.line([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66]], [0, 4.5 * charge, 0], W.GLOW, { wob: 0 }); }
  }, me);
}

// ---- what is drawn into the space -----------------------------------------------------------------------------------------------
// it goes on swelling over him until the swing
const tallAt = (t) => TALL * (1 + 0.04 * smooth(5.3, 6.1, t) - 0.04 * smooth(6.14, 6.2, t) + 0.12 * smooth(6.14, 6.2, t));
const riseAt = (t) => { const u = ramp(4.4, 5.06, t); return mix(-36, 0, u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2); };
const wingAt = (t) => mix(0.06, 1, outBack(ramp(4.86, 5.08, t))) - (t > 5.1 && t < 6.1 ? 0.22 * (0.5 - 0.5 * Math.cos((t - 5.1) * 10.5)) : 0) - 0.5 * smooth(6.22, 6.34, t) * (1 - outBack(ramp(6.4, 6.56, t))) - (t > 6.56 ? 0.2 * (0.5 - 0.5 * Math.cos((t - 6.56) * 11)) : 0);
function bird(F, t, view, her) {
  const high = t >= CUT;
  const o = { x: 640, y: 700, h: 610, t: twos(t), wing: wingAt(t), beak: Math.max(smooth(4.97, 5.08, t) * (1 - smooth(5.5, 5.75, t)) * (0.78 + 0.22 * Math.sin(t * 34)), 0.85 * smooth(6.45, 6.55, t)), eye: 1.2 + 0.8 * smooth(4.95, 5.06, t), smoke: high ? 0.22 : 0.28, strain: 1 + smooth(5.0, 5.1, t), mist: 0, rim: "#b4ee30" };
  const bend = act(t, { x: 640, foot: 700, top: 90, snap: 1.6, wind: 0.3, keys: [[0, 0, 0, 0], [5.42, -0.06, 0.03, 0], [5.72, 0.05, 0.02, 0.01], [6.14, 0.02, -0.02, 0.01], [6.45, 0.04, 0.02, 0.01]] });
  // it leans in on him, thinks better of it, and at the end looks for him in the wrong place
  const down = bow(640, 700, 610, 0.5 * smooth(6.9, 7.16, t));
  const eye = bend(...down(640 - 232 * 0.61, 700 - 951 * 0.61));
  const moon = at(view, view.eye.map((v, i) => v + 1000 * moonOf(view, high)[i])), c = at(view, [HER[0] + 4, 16, HER[1]]);
  const to = dir(moon.x - c.x + 1, c.y - moon.y + 1);
  if (!high) F.cels((P) => W.heronAir(P, { x: 640, y: 700, h: 610, a: 0.45 }), her);
  else F.cels((P) => P.fill(ring(720, 340, 560, 420, 28), { col: "#7fbf1a", add: 1, soft: 340, a1: 0.22, wob: 0 }), her);
  lay(F, (P) => P.with(bend, () => P.with(down, () => W.heron(P, o))), her, high ? {
    // a hole cut in the burning lake: only the fire behind it shows round the edge
    uDim: [0.13, 0.25, 0.11], uAll: [2.7, 0, 0, 1], uAllC: [0.85, 1.3, 0.38], uKey: [0, -1, 9, 1], uKeyC: [1.3, 1.7, 0.6], uInk: 2.6, uTint: rgb("#2f5608"), uT: t,
  } : {
    uT: t,
    uInk: 3.5, uTint: rgb("#010402"), uDim: [0.34, 0.46, 0.36],
    uBand: [...to, 30, 0.85], uBandC: rgb("#0f3522"),
    uKey: [...to, 9, 1], uKeyC: [0.72, 1.12, 0.3],
    uAll: [2.2, 0, 0, 0.55], uAllC: rgb("#4f8f1e"),
  });
  F.cels((P) => {
    W.glow(P, eye[0], eye[1], 34 + 20 * Math.exp(-Math.max(0, t - 5.05) * 4), 0.6 * smooth(4.95, 5.06, t));
    if (high || t >= 5.0) P.fill([[eye[0] - 18, eye[1] + 3, 1], [eye[0] - 2, eye[1] - 7], [eye[0] + 17, eye[1] - 8, 1], [eye[0] + 1, eye[1] + 6]], { col: W.HOT, wob: 0 });
  }, her);
}
const world = (x, y, t = 6) => [HER[0] + (x * tallAt(t)) / 1000, (-y * tallAt(t)) / 1000, HER[1]];
// the black water heaving, torn open, pouring off it
function splash(P, t, view) {
  const base = at(view, [HER[0], 0, HER[1]]), rise = riseAt(t);
  const scr = (x, y, z = 1) => { const q = at(view, [HER[0] + x, y, HER[1] + z]); return [q.x, q.y]; };
  // the heave: the black water domes up, bursts, and is thrown out in long falling arcs
  const a = t - 4.3, boil = smooth(4.3, 4.36, t) * (1 - smooth(5.0, 5.35, t));
  if (boil > 0) for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1, q = ring(base.x, base.y, (11 + 11 * u) * base.k, (1.6 + 1.8 * u) * base.k, 36); P.line([...q, q[0]], [7 * (1 - u), 7 * (1 - u)], "#c2f5c0", { a1: boil * (1 - u), wob: 2 }); }
  const dome = smooth(4.3, 4.46, t) * (1 - smooth(4.52, 4.8, t));
  if (dome > 0.02) {
    const h = 8 * dome, w = 8 + 5 * smooth(4.5, 4.85, t);
    const top = Array.from({ length: 17 }, (_, i) => { const u = i / 8 - 1; return scr(u * w, h * Math.sqrt(Math.max(0, 1 - u * u)) ** 1.6 * (1 + 0.05 * Math.sin(u * 9 + t * 24)), -0.5); });
    P.fill([[...scr(-w - 2, -0.4), 1], ...top, [...scr(w + 2, -0.4), 1]], { col: "#2c7a52", col2: "#03150c", grad: [base.x, base.y - h * base.k, base.x, base.y], hard: 0.45, jag: 18, ink: "#010503", inkW: 3.5, rim: "#eaffdc", rimW: 10, rimDir: [-0.25, -1], wob: 2.5 });
  }
  // two great waves thrown off either side of it, curling over, hooked foam on their lips
  const up = a <= 0 ? 0 : a < 0.36 ? 1 - (1 - a / 0.36) ** 2 : Math.max(0, 1 - ((a - 0.36) / 0.5) ** 2), spread = 1 + 0.5 * a;
  const wave = (side, H, reach, wide, z, seed, col) => {
    const ctrl = [[side * 1.5, -0.6], [side * reach * 0.12, H * 0.85], [side * reach * 1.22, H * 1.42], [side * reach * (0.8 - 0.1 * smooth(0.2, 0.7, a)), H * (0.66 - 0.4 * smooth(0.3, 0.8, a))]];
    const bez = (u) => [0, 1].map((k) => (1 - u) ** 3 * ctrl[0][k] + 3 * (1 - u) ** 2 * u * ctrl[1][k] + 3 * (1 - u) * u * u * ctrl[2][k] + u ** 3 * ctrl[3][k]);
    const spine = Array.from({ length: 15 }, (_, i) => { const [x, y] = bez(i / 14); return scr(x * spread, y * up, z); });
    const frame = spine.map((p, i) => {
      const q0 = spine[Math.max(0, i - 1)], q1 = spine[Math.min(14, i + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, tx = (q1[0] - q0[0]) / l, ty = (q1[1] - q0[1]) / l;
      return { p, t: [tx, ty], n: [side * ty, -side * tx], w: wide * base.k * (1 - 0.93 * (i / 14)) ** 0.75 * (0.35 + 0.65 * up) };
    });
    const off = (f, i) => [frame[i].p[0] + frame[i].n[0] * frame[i].w * f, frame[i].p[1] + frame[i].n[1] * frame[i].w * f];
    const body = [...frame.map((_, i) => off(0.5, i)), off(-0.5, 13), off(-0.5, 11), off(-0.7, 8), [frame[8].p[0] * 0.7 + frame[4].p[0] * 0.3, base.y + 3, 1], [frame[0].p[0] - side * frame[0].w * 0.4, base.y + 3, 1]];
    P.fill(body, { col: col[0], col2: col[1], grad: [base.x, base.y - H * up * base.k, base.x, base.y], hard: 0.45, jag: 20, ink: "#010503", inkW: 3.5, wob: 2 });
    for (const [f, c, wd] of [[0.24, "#c8f6c0", 0.11], [0.0, "#6cc48a", 0.13], [-0.27, "#3a8a60", 0.15]]) P.line(frame.slice(1, 14).map((_, i) => off(f, i + 1)), [0, frame[4].w * wd, frame[8].w * wd, 0], c, { wob: 2 });
    P.line(frame.slice(4).map((_, i) => off(0.47, i + 4)), [0, frame[6].w * 0.22, frame[9].w * 0.4, frame[12].w * 0.7, 0], "#f0ffe8", { wob: 3 });
    for (let i = 4; i < 15; i++) {
      const { t: tg, n } = frame[i], grow = (i - 1) / 12, [ox, oy] = off(0.42, i), h1 = hash(i * 3 + seed), L = (1.1 + 1.7 * h1 * h1) * grow * base.k * (0.4 + 0.6 * up) * (1 + 0.16 * Math.sin(t * 26 + i * 2.1));
      const q = (nn, tt, corner) => [ox + n[0] * L * nn + tg[0] * L * tt, oy + n[1] * L * nn + tg[1] * L * tt, ...(corner ? [1] : [])];
      const [bx, by] = q(0.1, 0.2), br = (0.55 + 0.85 * hash(i + seed)) * grow * base.k * (0.5 + 0.5 * up);
      P.fill(ring(bx, by, br * 1.2, br, 11), { col: "#f0ffe8", a1: smooth(0, 0.12, up), wob: 3 });
      if (h1 > 0.12) P.fill([q(-0.1, -0.35), q(0.55, 0.0), q(0.95, 0.7), q(0.7, 1.6, true), q(0.55, 0.95), q(0.22, 0.55), q(-0.15, 0.45)], { col: "#f0ffe8", ink: "#04140a", inkW: 1.5, a1: smooth(0, 0.12, up), wob: 1.5 });
      for (let k = 0; k < 2; k++) {
        const u = (t * (1.7 + hash(i + k)) + hash(i * 5 + k + seed)) % 1, d = 1.2 + 2.8 * u + k * 1.4, r = (0.1 + 0.3 * hash(i * 3 + k)) * base.k * (1 - 0.6 * u);
        const [x, y] = [ox + n[0] * d * base.k + tg[0] * (0.4 + 2 * hash(i + k * 9)) * base.k, oy + n[1] * d * base.k + tg[1] * (0.4 + 2 * hash(i + k * 9)) * base.k + 2.4 * base.k * u * u];
        P.fill(ring(x, y, r, r * 1.3, 8), { col: k ? "#a9e8b0" : "#f4ffee", a1: up, wob: 0 });
      }
    }
  };
  if (up > 0.02) {
    wave(-1, 19, 15, 8.5, -0.5, 3, ["#2f8a5c", "#05200f"]);
    wave(1, 12, 20, 6, -0.5, 17, ["#2f8a5c", "#05200f"]);
    wave(-1, 6.5, 13, 4, 2, 31, ["#1a5a3a", "#021208"]);
    wave(1, 8.5, 9, 4.5, 2, 43, ["#1a5a3a", "#021208"]);
  }
  // foam heaped where it breaks, clump on clump
  for (let i = 0; boil > 0 && i < 26; i++) {
    const x = -13 + 26 * ((i + hash(i + 60)) / 26), pop = (t * (1.3 + hash(i + 8)) + hash(i)) % 1, fall = 1 - (x / 15) ** 2;
    const [px, py] = scr(x * (1 + 0.25 * pop), 0.2 + 0.9 * pop * fall, 2), r = (0.45 + 0.85 * hash(i + 3)) * base.k * fall * (1 - 0.7 * pop * pop);
    P.fill(ring(px, py, r * 1.15, r * 0.82, 11), { col: "#5ea878", ink: "#04140a", inkW: 1.4, a1: boil, wob: 3 });
    P.fill(ring(px - r * 0.16, py - r * 0.24, r * 0.78, r * 0.5, 9), { col: i % 3 ? "#c6f2c4" : "#f4ffea", a1: boil, wob: 2 });
  }
  // water running off the wing tips in broken clots
  const pour = smooth(4.72, 4.9, t) * (1 - smooth(5.2, 5.55, t));
  if (pour > 0) [[760, -1040], [610, -620], [486, -520], [330, -460], [-150, -420], [640, -930], [-430, -860]].forEach(([x, y], i) => {
    const [X, Y, Z] = world(x, y, t), top = Y + rise;
    if (top < 2) return;
    for (let j = 0; j < 4; j++) {
      const u = (t * (1.5 + 0.5 * hash(i + j)) + j / 4 + hash(i)) % 1, v = u * u;
      const a = at(view, [X + (j % 2) * 0.5, top * (1 - v), Z + 0.5]), b = at(view, [X + (j % 2) * 0.5, Math.max(0, top * (1 - v) - 1 - 3 * u), Z + 0.5]);
      P.line([[a.x, a.y], [b.x, b.y]], [0, (0.16 + 0.2 * hash(j + i)) * a.k * pour, 0], j % 2 ? "#4c9c66" : "#d8ffc0", { wob: 1 });
    }
  });
}
// where it stands the water is broken white round each leg, ring outside ring
function footing(P, t, view) {
  if (t < 4.8) return;
  const k = smooth(4.8, 5.0, t);
  [[20, -8], [180, -10]].forEach(([x], n) => {
    const [X, , Z] = world(x, 0, t), q = at(view, [X, 0, Z]), flat = Math.min(0.5, Math.max(0.09, view.eye[1] / q.z + 0.07));
    for (let i = 0; i < 3; i++) {
      const u = (t * 1.6 + i / 3 + n * 0.5) % 1, r = q.k * (0.9 + 3.6 * u), loop = ring(q.x, q.y, r, r * flat, 26);
      P.line([...loop, loop[0]], [3.4 * (1 - u) * k, 3.4 * (1 - u) * k], t < CUT ? "#c2f5c0" : "#c8ff50", { a1: (1 - u) * k, wob: 1.5 });
    }
    P.fill(ring(q.x, q.y, q.k * 0.8, q.k * 0.8 * flat, 14), { col: "#e6ffd8", a1: 0.8 * k, wob: 3 });
  });
}
// a sacred rope with its paper zigzags, hung through the world from a to b
function shimenawa(P, t, view, a, b, sag, thick, n = 22) {
  const pt = (u) => a.map((v, i) => mix(v, b[i], u) - (i === 1 ? sag * 4 * u * (1 - u) : 0) + (i === 2 ? 0.12 * u * (1 - u) * Math.sin(t * 5) : 0));
  const q = Array.from({ length: n + 1 }, (_, i) => at(view, pt(i / n))).filter((v) => v.z > 0.25 && v.x > -500 && v.x < 1780);
  if (q.length < 3) return;
  // one continuous straw body, a little swollen in the middle of each twist
  const side = (s) => q.map((v, i) => {
    const l = q[Math.max(0, i - 1)], r = q[Math.min(q.length - 1, i + 1)], d = Math.hypot(r.x - l.x, r.y - l.y) || 1, w = Math.min(110, thick * v.k) * (0.5 + 0.05 * (i % 2));
    return [v.x - ((r.y - l.y) / d) * w * s, v.y + ((r.x - l.x) / d) * w * s];
  });
  const top = side(-1), low = side(1), wid = (i) => Math.min(110, thick * q[i].k);
  P.fill([...top, ...[...low].reverse()], { col: "#1d4a24", col2: "#0c2a12", grad: [top[0][0], top[0][1], low[0][0], low[0][1]], hard: 0.6, ink: "#010501", inkW: 3, wob: 0.6 });
  for (let i = 0; i + 1 < q.length; i++) {
    const m = [mix(top[i][0], low[i + 1][0], 0.5) + wid(i) * 0.14, mix(top[i][1], low[i + 1][1], 0.5)];
    P.line([top[i], m, low[i + 1]], [1, wid(i) * 0.09, 1], "#010501", { wob: 0 });
    P.line([low[i], [mix(low[i][0], top[i + 1][0], 0.3), mix(low[i][1], top[i + 1][1], 0.3) + wid(i) * 0.08], low[i + 1]], [0, wid(i) * 0.08, 0], "#76b83a", { wob: 0 });
  }
  for (let i = 1; i < n; i += 3) {
    const s = thick * 3.4, flap = Math.sin(t * 7 + i) * 0.18 + 0.5 * smooth(5.05, 5.2, t) * (1 - smooth(5.9, 6.3, t));
    const m = pt((i + 0.5) / n), zig = [[0, 0], [-0.34, -0.55], [0.02, -0.55], [-0.36, -1.2], [0.0, -1.2], [-0.3, -1.95], [0.32, -1.3], [0.05, -1.3], [0.34, -0.66], [0.06, -0.66], [0.26, -0.05]];
    const poly = zig.map(([x, y]) => at(view, [m[0] + (x - flap * -y * 0.5) * s, m[1] + y * s - thick * 0.4, m[2]]));
    if (poly.some((v) => v.z < 0.25)) continue;
    P.fill(poly.map((v) => [v.x, v.y, 1]), { col: "#d6e8b4", col2: "#6f9460", grad: [poly[0].x, poly[0].y, poly[5].x, poly[5].y], hard: 0.6, ink: "#06140a", inkW: 1.6, wob: 0.4 });
  }
}
// what the wing beat throws past the lens: drops, and slips torn off the shrine
function flying(P, t, view) {
  if (t > 5.05 && t < CUT) {
    for (let i = 0; i < 40; i++) {
      const born = 5.06 + 0.3 * hash(i + 4), u = (t - born) / (0.42 + 0.3 * hash(i + 6));
      if (u < 0 || u > 1.25) continue;
      const from = [HER[0] * (0.3 + 0.7 * hash(i)), 2 + 12 * hash(i + 1), -24 - 16 * hash(i + 2)], to = [view.eye[0] + 2.6 * (hash(i + 7) - 0.62), view.eye[1] + 1.3 * (hash(i + 9) - 0.4), view.eye[2] + 0.2];
      const pos = (v) => from.map((c, j) => mix(c, to[j], v ** 2.2) + (j === 1 ? 3 * v * (1 - v) : 0));
      const a = at(view, pos(Math.max(0, u - 0.035))), b = at(view, pos(u));
      if (a.z < 0.3 || b.z < 0.3) continue;
      const w = Math.min(15, (0.012 + 0.018 * hash(i + 3)) * b.k);
      const cut = Math.min(1, 70 / (Math.hypot(b.x - a.x, b.y - a.y) || 1));
      P.line([[b.x + (a.x - b.x) * cut, b.y + (a.y - b.y) * cut], [b.x, b.y]], [0, w], i % 4 ? "#7fd06a" : "#e8ffc0", { a1: 0.9, wob: 0 });
      P.fill(ring(b.x, b.y, w * 0.55, w * 0.55, 8), { col: "#efffd8", a1: 0.9, wob: 0 });
    }
    for (let i = 0; i < 4; i++) {
      const born = 5.06 + 0.08 * i, u = (t - born) / 0.42;
      if (u < 0 || u > 1) continue;
      const x = mix(1420, -160, u ** 1.3), y = 80 + 130 * hash(i + 11) + 40 * Math.sin(u * 4 + i) - 30 * u, s = 16 + 30 * hash(i + 13) ** 2;
      W.talisman(P, x, y, { ang: 1.2 + u * (5 + 3 * hash(i)), len: s, w: s * 0.34, t, seed: i });
    }
  }
  // motes; over the burning lake they are sparks going up
  const high = t >= CUT;
  for (let i = 0; i < (high ? 90 : 30); i++) {
    const x = 1340 * hash(i + 90) - 30 + 16 * Math.sin(t * 1.7 + i) - 260 * smooth(5.05, 5.9, t) * hash(i), y = 700 - ((t * (16 + 36 * hash(i + 99)) * (high ? 4 : 1) + 700 * hash(i + 94)) % 640), r = (1.2 + 2.4 * hash(i + 92) ** 2) * (high && i > 40 ? 0.6 : 1), X = (((x % 1340) + 1340) % 1340) - 30;
    W.glow(P, X, y, r * 5, 0.16);
    P.fill([[X - r, y], [X, y - r], [X + r, y], [X, y + r]], { col: W.HOT, a1: 0.5 + 0.4 * Math.sin(t * 9 + i), wob: 0 });
  }
}

// ---- on the post, over the burning lake; then not on the post ------------------------------------------------------------------------
const GONE = 6.75;
const BEHIND = { x: 1086, y: 570, h: 330 }; // at its back, on a lamp of his own
const postAt = (t) => { const k = outCubic(ramp(CUT, 6.46, t)); return [mix(120, 274, k), mix(800, 500, k) + 36 * smooth(6.46, 6.95, t)]; };
// the post: broken off in long splinters, the lake's fire on it from below, a sacred rope round its neck
function post(F, t) {
  const [x, y] = postAt(t);
  F.cels((P) => {
    const q = [[x - 66, y + 10, 1], [x - 84, y - 30, 1], [x - 44, y - 4, 1], [x - 8, y + 6], [x + 30, y - 2, 1], [x + 66, y - 46, 1], [x + 62, y + 14, 1], [x + 70, y + 90], [x + 96, y + 320], [x - 104, y + 320], [x - 76, y + 90]];
    P.fill(q, { col: "#04140c", col2: "#1e4a14", grad: [x, y + 60, x, y + 250], hard: 0.45, jag: 22, ink: "#010402", inkW: 5, rim: "#8fd03a", rimW: 13, rimDir: [0.95, 0.2], tex: 0.4 });
    for (let i = 0; i < 6; i++) { const u = -52 + 22 * i + 8 * hash(i); P.line([[x + u, y + 20 + 30 * hash(i + 3)], [x + u * 1.1 + 6 * (hash(i + 5) - 0.5), y + 130], [x + u * 1.3, y + 300]], [0, 7, 3], i % 2 ? "#0d2c16" : "#01080a", { clip: q }); }
    P.line([[x - 62, y + 12], [x - 6, y + 20], [x + 58, y + 10]], [2, 5, 2], "#d6ff7a", { wob: 1 });
    P.line([[x - 80, y + 52], [x, y + 76], [x + 76, y + 50]], [22, 27, 22], "#020a04");
    P.line([[x - 78, y + 50], [x, y + 73], [x + 74, y + 48]], [13, 18, 13], "#4d7a2a");
    for (let i = 0; i < 9; i++) P.line([[x - 68 + 16 * i, y + 48 + 24 * Math.sin((Math.PI * i) / 9)], [x - 58 + 16 * i, y + 72 + 24 * Math.sin((Math.PI * i) / 9)]], [0, 4, 0], "#0a1f08");
    for (const [dx, i] of [[-42, 0], [38, 1]]) {
      const sw = 7 * Math.sin(t * 9 + i * 2), zig = [[0, 0], [-15, 24], [1, 24], [-16, 52], [0, 52], [-12, 86], [15, 56], [2, 56], [15, 29], [2, 29], [12, 2]];
      P.fill(zig.map(([a, b]) => [x + dx + a + sw * (b / 60), y + 82 + b, 1]), { col: "#e4f4c0", col2: "#86a860", grad: [x + dx, y + 80, x + dx, y + 170], hard: 0.6, ink: "#06140a", inkW: 2 });
    }
  });
}
function flight(F, t) {
  const [x, y] = postAt(t), tails = SWEPT.map((q, n) => q.map(([a, b], i) => [a, b + 7 * i * Math.sin(t * 5 - i * 1.1 + n * 2)])), T = twos(t, 12);
  post(F, t);
  if (t < GONE) {
    // his back to the lens, the fire past him; late, the face comes round
    const o = { x, y: y + 8, h: 372, back: true, peek: t < 6.5 ? 0 : outCubic(ramp(6.46, 6.66, t)), t: T, tails, slit: 0.66, smirk: 0.8 };
    F.cels((P) => P.fill(ring(x, y - 150, 190, 230, 24), { col: "#010602", a1: 0.6, soft: 120, wob: 0 }));
    lay(F, (P) => cold(P, o), {}, {
      uInk: 4, uTint: rgb("#010a03"), uDim: [0.86, 0.88, 0.8], uKey: [...dir(0.35, -0.94), 7, 0.9], uKeyC: [1.05, 1.4, 0.45],
      uBand: [...dir(0.9, 0.4), 6, 0.9], uBandC: [1.2, 0.86, 0.45], uShade: [0.42, 0.58, 0.46, 46],
    });
    F.cels((P) => { coldEyes(P, o); lift(P, t, x, y + 20, 170, 12, { rise: 360, seed: 40 }); });
    return;
  }
  // the air closes where he stood
  const u = (t - GONE) / (6 * FR);
  if (u < 1) F.cels((P) => { for (let i = 0; i < 34; i++) { const X = x + (hash(i + 7) - 0.5) * (120 + 160 * u), Y = y - 340 * hash(i + 3) - 130 * u * hash(i + 11), r = (2 + 6 * hash(i + 5)) * (1 - u); P.fill([[X - r, Y], [X, Y - r * 2.6], [X + r, Y], [X, Y + r * 2.6]], { col: i % 3 ? W.GLOW : W.HOT, wob: 0 }); } });
  if (t < GONE + 2 * FR - 1e-6) return;
  const o = { ...BEHIND, pose: STILL, flip: true, turn: -0.7, yaw: -0.3, t: T, slit: 0.7, smirk: 0.7 };
  F.cels((P) => {
    P.fill(ring(o.x, o.y - 150, 150, 200, 24), { col: "#010602", a1: 0.72, soft: 80, wob: 0 });
    W.lantern(P, { x: o.x, y: o.y + 50, s: 0.82, lit: 1, t, seed: 4, cord: 900 });
    B.halo(P, () => cold(P, o), { w: 4, col: "#ffe0ae" });
  });
}

// ---- the impact drawings --------------------------------------------------------------------------------------------------------
function impact(F, t, inverse) {
  const paper = inverse ? [0, 0, 0] : [1, 1, 1], ink = inverse ? [0.92, 1, 0.78] : [0, 0, 0];
  const hex = inverse ? "#eaffc6" : "#000000";
  F.cels((P) => P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: paper, wob: 0 }));
  F.sky("SPEED", { t, a: hex, aa: 1, b: [470, 330, 0.5, 0], blend: "over" });
  F.cels((P) => {
    // the water, one sheet, and the ring leaving him as lines cut in it
    P.fill([[-60, 590, 1], [1340, 520, 1], [1340, 780, 1], [-60, 780, 1]], { col: ink, wob: 0 });
    for (const [rx, w] of [[360, 24], [640, 15], [980, 9]]) { const q = ring(470, 640, rx, rx * 0.13, 36); P.line([...q, q[0]], [w, w], paper, { wob: 0 }); }
  });
  F.cels((P) => B.silhouette(P, () => W.heron(P, { x: 940, y: 590, h: 520, t: twos(t), wing: 1, beak: 0.9, smoke: 0.2, mist: 0 }), { col: hex, edge: hex, w: 3 }));
  F.cels((P) => P.fill([[808, 101, 1], [822, 91], [838, 90, 1], [824, 102]], { col: paper, wob: 0 }));
  // the cut: one great crescent from his flipper across the whole drawing
  F.cels((P) => {
    const q = [[250, 640], [520, 600], [720, 470], [800, 300], [760, 160], [640, 80], [460, 70]];
    P.line(q, [0, 40, 92, 120, 80, 34, 0], ink, { wob: 0 });
    P.line(q, [0, 10, 36, 52, 30, 10, 0], paper, { wob: 0 });
  });
  lay(F, (P) => cold(P, { ...acting(LAUNCH).o, x: 410, y: 676, h: 560, turn: -0.25, scarfGlow: 0, t: twos(t) }), {}, { uMode: inverse ? 2 : 1, uInk: 7 });
  F.cels((P) => coldEyes(P, { ...acting(LAUNCH).o, x: 410, y: 676, h: 560, turn: -0.25, t: twos(t), slit: 0.9, col: "#ffffff" }));
}

/** The whole move. */
export function shrine(F, t) {
  if (t >= LAUNCH + FR - 1e-6 && t < CUT - 1e-6) {
    const inverse = t >= LAUNCH + 2 * FR - 1e-6;
    impact(F, t, inverse);
    return { bloom: 0, vig: 0, fringe: 0, grain: 0.02, sat: 1, knee: 2, bars: 0.09 };
  }
  const view = viewAt(t), high = t >= CUT - 1e-6, slam = high ? Math.exp(-(t - CUT) * 9) : 0;
  if (slam > 0.02) F.jolt = [F.jolt[0] + 16 * slam * (hash(Math.floor(t * 24)) * 2 - 1), F.jolt[1] + 16 * slam * (hash(Math.floor(t * 24) + 9) * 2 - 1)];
  const rise = riseAt(t), her = stand(F, view, [HER[0], rise, HER[1]], { ax: 640, foot: 700, px: 610, m: tallAt(t) });
  const me = stand(F, view, WICK, { ax: 640, foot: 700, px: H, m: WM });
  const { f: fw, r, u, lens } = basis(view);
  const fire = smooth(6.2, 6.6, t);
  const uni = {
    uT: t, uLens: lens, uEye: view.eye, uRight: r, uUp: u, uFwd: fw, uJolt: F.jolt, uRange: [0.05, 1e4],
    uR: high ? Math.exp(mix(Math.log(22), Math.log(900), ramp(CUT, 6.86, t))) + 2400 * ramp(6.86, 7.0, t) : -1,
    uRise: rise, uWing: Math.max(0, Math.min(1, (wingAt(t) - 0.12) / 0.88)), uDark: smooth(4.94, 5.1, t) * (1 - smooth(6.16, 6.24, t)), uFire: fire,
    uTall: tallAt(t), uGust: smooth(5.04, 5.12, t) * (1 - smooth(5.9, 6.2, t)), uRing: smooth(4.4, 4.56, t) * (1 - 0.6 * smooth(5.6, 6.2, t)),
    uWide: high ? 1 : 0, uMoon: moonOf(view, high), uMoonR: high ? 0.205 : 0.2 + 0.09 * smooth(4.66, 5.06, t),
  };
  const space = (far) => F.g.draw(F.air.WICK_SHRINE, F.paint, { ...uni, uRange: [0.05, far] }, far < 1e4 ? "over" : null);
  space(1e4);
  bird(F, t, view, her);
  F.cels((P) => splash(P, t, view));
  space(her.z - 0.3);
  F.cels((P) => { footing(P, t, view); if (!high) shimenawa(P, t, view, [-1.1, 3.0, -30.6], [4.5, 3.0, -30.6], 0.45, 0.17, 16); });
  if (!high) {
    courier(F, t, view, me);
    space(me.z - 0.06);
    // his image lies on the water under him, and the water rings his ankles
    const s = at(view, [WICK[0], 0, WICK[2]]);
    celPass(F, { uMode: 3, uLine: 1 - (s.y + F.jolt[1]) / 720, uT: t, uTint: [0.32, 0.6, 0.36], uA: 0.75 });
    F.cels((P) => {
      for (let i = 0; i < 3; i++) {
        const v = (t * 1.5 + i / 3) % 1, rx = s.k * (0.3 + 0.62 * v), loop = ring(s.x, s.y + 2, rx, rx * 0.13, 30);
        P.line([...loop.slice(1, 15)], [0, 5 * (1 - v), 0], "#d8ffb0", { wob: 1, a1: 1 - v });
        P.line([...loop.slice(17, 30)], [0, 3.4 * (1 - v), 0], "#7fd88a", { wob: 1, a1: 1 - v });
      }
    });
    swing(F, t, me);
  }
  F.cels((P) => {
    flying(P, t, view);
    if (!high) rain(P, t, { a: 0.7 });
    if (t >= LAUNCH && !high) burst(P, t - LAUNCH, 640, 360, 30, 700, "#e8ff90", 41);
  });
  if (high) {
    if (t < 6.48) F.sky("SPEED", { t, a: "#e2ff80", aa: 0.4 * (1 - ramp(6.32, 6.48, t)), b: [720, 250, 0.74, 0], blend: "over" });
    flight(F, t);
  }
  const hit = Math.max(0, t - 5.05), dark = smooth(7.1, 7.2, t);
  return {
    bloom: high ? 0.6 : 0.5, knee: high ? 0.96 : 0.92, vig: 0.5, bars: 0.09, fade: 0.68 * dark,
    flash: t >= CUT - 1e-6 && t < CUT + FR - 1e-6 ? 0.16 : 0, flashC: [0.7, 1, 0.35],
    zoomBlur: (t >= 5.05 ? 0.012 * Math.exp(-hit * 10) : 0) + 0.07 * slam * slam + 0.09 * inCubic(ramp(7.06, 7.2, t)) + 0.035 * smooth(5.4, 5.54, t) * (1 - smooth(5.54, 5.72, t)),
    zoomAt: t < 6.2 ? [0.36, 0.55] : [0.55, 0.6],
  };
}

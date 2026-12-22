// MIRAGE's stroke, 9.4 to 12.25: one camera off her raised fan. The blow cleaves sea and sky in one line, the camera dives the trench,
// and the stack that was under the water all along stands up as a tower against a great vermilion sun; it ends where the stack shot begins.
// World: y up, metres, the harbour ahead along +z; looking that way, +x is screen left. She stands on a crane's jib at PERCH.
import { glsl } from "../gl.js";
import { at, basis, stand } from "../space.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import * as M from "./mirage.js";
import * as Foe from "./mirage-foe.js";

export const PERCH = [0, 60, 0];
export const TOWER = { x: -36, z: 162, w: 18, d: 14, unit: 14.5, deep: 21 };
const TALL = 3.6 + 7 * TOWER.unit + 2 * TOWER.deep;
const axisX = (z) => mix(-0.5, TOWER.x, Math.max(0, Math.min(1, z / TOWER.z))); // the line the stroke cuts, the sea's and the sky's
// the stack shot's own camera, so that this one can end on it
export const stackCam = (t) => {
  const a = t - 11.3, hit = smooth(12.0, 12.25, t);
  return { x: 640 + 30 * smooth(0, 1.9, a) + 30 * hit, y: 368, zoom: mix(1.0, 1.04, a / 1.9) + 0.05 * hit, roll: -0.06 };
};

// ---- the camera --------------------------------------------------------------------------------------------------------------------
const BLOW = 9.955;
// the opening: tight on the fist the last shot ended on, torn back to the whole harbour, then creeping in under her. t, eye, to, fov, roll
const TIGHT = [-0.656, 62.364, -1.626, -0.656, 62.364, 8, 44, 0];
const WIDE = [-2.5, 62.1, -4.5, -10, 66, 150, 50, 0.07];
const COIL = [0.1, 61.15, -3.55, -9, 68, 150, 45, -0.08];
const KEYS = [
  [BLOW, ...COIL],
  [10.06, -1.6, 63.6, -1.0, -18, 58, 130, 66, -0.1],
  [10.18, -6, 46, 24, -34, 24, 162, 80, -0.22],
  [10.46, -15, 9, 66, -14, 36, 162, 84, 0.14],
  [10.80, -17, 4.6, 78, -10, 62, 162, 82, 0.0], // low in the trench: the tower, the sun, the two walls
  [10.98, -20, 8, 88, -18, 68, 162, 84, -0.07],
  [11.16, -28, 54, 124, -36, 100, 162, 84, -0.24], // up its face, the drawers going by
  [11.32, -20, 128, 100, -33, 140, 162, 68, -0.08], // its head against the sun
  [11.47, -8, 100, 22, -28, 104, 162, 56, -0.08],
  [11.66, -1.7, 60.92, -3.47, -1.7, 74.97, 96.5, 46.5, -0.03],
  [12.25, -1.7, 60.92, -3.22, -1.7, 75.1, 96.7, 45.5, -0.045],
];
const T = KEYS.map((k) => k[0]), V = KEYS.map((k) => k.slice(1));
// monotone cubic from the blow on: no key is ever overshot
const slope = V.map((v, i) => v.map((_, j) => {
  if (i === 0) return ((V[1][j] - v[j]) / (T[1] - T[0])) * 1.5; // thrown: it leaves at full speed
  if (i === V.length - 1) return (0.5 * (v[j] - V[i - 1][j])) / (T[i] - T[i - 1]);
  const a = (v[j] - V[i - 1][j]) / (T[i] - T[i - 1]), b = (V[i + 1][j] - v[j]) / (T[i + 1] - T[i]);
  if (a * b <= 0) return 0;
  return Math.sign(a) * Math.min(Math.abs(a + b) / 2, 2.4 * Math.min(Math.abs(a), Math.abs(b)));
}));
export function view(t) {
  let v;
  if (t < BLOW) {
    const a = smooth(9.42, 9.73, t), b = smooth(9.68, BLOW, t);
    v = TIGHT.map((x, j) => x + (WIDE[j] - x) * a + (COIL[j] - WIDE[j]) * b);
  } else {
    let i = 0;
    while (i < V.length - 2 && t >= T[i + 1]) i++;
    const h = T[i + 1] - T[i], u = Math.min(1, (t - T[i]) / h), u2 = u * u, u3 = u2 * u;
    v = V[i].map((x, j) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * slope[i][j] + (-2 * u3 + 3 * u2) * V[i + 1][j] + (u3 - u2) * h * slope[i + 1][j]);
  }
  return { eye: v.slice(0, 3), to: v.slice(3, 6), fov: v[6], roll: v[7] };
}

// ---- the world ---------------------------------------------------------------------------------------------------------------------
const WORLD = glsl`
uniform vec3 uEye, uRight, uUp, uFwd, uSun;
uniform float uLens, uHole, uLit, uFlash, uOpen, uRise, uBoil, uFront, uWall, uSunR, uBanner, uWet;
uniform vec2 uJolt;
uniform vec4 uCres; // the stroke: centre, the plane it flies in, radius
#define INK vec3(.035, .028, .05)
#define PAPER vec3(.985, .955, .9)
#define VERM vec3(.92, .235, .11)
const vec3 KEY = normalize(vec3(-.5, .55, -.45));
const vec2 SPOT = vec2(-30., 250.);
const float CELL = 13.;
const float TX = ${TOWER.x}., TZ = ${TOWER.z}., TW = ${TOWER.w}., TD = ${TOWER.d}., TU = ${TOWER.unit}, TE = ${TOWER.deep}., TALL = ${TALL};

float axisX(float z) { return mix(-.5, TX, clamp(z / TZ, 0., 1.)); }
float shore(float x) { return 282. + 22. * sin(x * .021 + .6); }
float bank(float z) { return 62. + .46 * max(z, 0.); }
bool land(vec2 c) { return c.y > shore(c.x) || abs(c.x) > bank(c.y); }
float ground(vec2 c) { return 3.6 + max(0., c.y - 380.) * .07 + max(0., abs(c.x) - 260.) * .08; }
float sunlit(vec3 p) { return step(length((p.xz - SPOT) * vec2(1., .82)) + 60. * (fbm(p.xz * .013) - .5), uLit); }

// ---- analytic solids: the nearest hit so far
float gT; vec3 gN, gP, gH; int gM, gTw; float gId, gWall;
float box(vec3 ro, vec3 rd, vec3 c, vec3 h, out vec3 n, out float far) {
  vec3 inv = 1. / rd, a = (c - h - ro) * inv, b = (c + h - ro) * inv, tn = min(a, b), tf = max(a, b);
  float t0 = max(max(tn.x, tn.y), tn.z); far = min(min(tf.x, tf.y), tf.z);
  n = -sign(rd) * step(tn.yzx, tn.xyz) * step(tn.zxy, tn.xyz);
  return t0 > far || t0 < 0. ? -1. : t0;
}
void solid(vec3 ro, vec3 rd, vec3 c, vec3 h, int m, float id) {
  vec3 n; float far, t = box(ro, rd, c, h, n, far);
  if (t > 0. && t < gT) { gT = t; gN = n; gM = m; gP = ro + rd * t - c; gH = h; gId = id; gTw = 0; }
}
// open steelwork: struts on the faces, sky between them
bool strut(vec3 p, vec3 h, float s) {
  vec3 e = h - abs(p); float mn = min(e.x, min(e.y, e.z)), mx = max(e.x, max(e.y, e.z)), mid = e.x + e.y + e.z - mn - mx;
  if (mid < s * .13) return true;
  float u = e.x < e.y && e.x < e.z ? p.z : p.x, v = e.y < e.x && e.y < e.z ? p.z : p.y;
  return abs(fract((u + v) / s) - .5) > .41 || abs(fract((u - v) / s) - .5) > .41;
}
void lattice(vec3 ro, vec3 rd, vec3 c, vec3 h, float s) {
  vec3 n; float far, t = box(ro, rd, c, h, n, far);
  if (t < 0. || t > gT) return;
  if (!strut(ro + rd * t - c, h, s)) { t = far; if (t > gT || !strut(ro + rd * t - c, h, s)) return; n = -n; }
  gT = t; gN = n; gM = 3; gP = ro + rd * t - c; gH = h; gId = 0.; gTw = 0;
}
// a harbour crane: mast, jib, cab, counterweight, the hook on its cable
void crane(vec3 ro, vec3 rd, vec3 base, float top, float from, float to) {
  vec3 n; float far;
  vec3 lo = vec3(min(base.x + from, base.x - 4.), 0., base.z - 3.), hi = vec3(max(base.x + to, base.x + 4.), top + 11., base.z + 3.);
  vec3 inv = 1. / rd, a = (lo - ro) * inv, b = (hi - ro) * inv, tn = min(a, b), tf = max(a, b);
  float t0 = max(max(tn.x, tn.y), tn.z), t1 = min(min(tf.x, tf.y), tf.z);
  if (t0 > t1 || t1 < 0. || t0 > gT) return;
  lattice(ro, rd, base + vec3(0, top * .5, 0), vec3(1.7, top * .5, 1.7), 3.4);
  lattice(ro, rd, vec3(base.x + (from + to) * .5, top - 1.15, base.z), vec3((to - from) * .5, 1.15, .95), 2.3);
  lattice(ro, rd, base + vec3(0, top + 4.6, 0), vec3(.9, 4.6, .9), 2.3);
  solid(ro, rd, base + vec3(0, top - 3.6, -.2), vec3(2.5, 1.5, 2.1), 4, 1.);
  solid(ro, rd, vec3(base.x + (abs(from) < abs(to) ? from : to), top - 2.3, base.z), vec3(2.2, 1.3, 1.4), 2, 0.);
  float hx = base.x + (abs(from) > abs(to) ? from : to) * .72;
  solid(ro, rd, vec3(hx, top - 11., base.z), vec3(.09, 8.6, .09), 2, 0.);
  solid(ro, rd, vec3(hx, top - 20.4, base.z), vec3(1.3, 1., 1.1), 4, 2.);
}
// the stack as a tower: nine drawers, two of them hollow and deep. It stands up out of the sea (uRise)
void tower(vec3 ro, vec3 rd) {
  vec3 n; float far;
  if (uRise < .001) return;
  ro.y += (1. - uRise) * (TALL + 12.);
  if (box(ro, rd, vec3(TX - 24., TALL * .5, TZ), vec3(TW + 34., TALL * .5 + 14., TD + 9.), n, far) < 0. && !(abs(ro.x - TX + 24.) < TW + 34. && abs(ro.z - TZ) < TD + 9.)) return;
  float before = gT; int was = gTw;
  solid(ro, rd, vec3(TX, 1.8, TZ), vec3(TW + 6., 1.8, TD + 6.), 2, 1.);
  float y = 3.6;
  for (int i = 0; i < 9; i++) {
    bool hollow = i == 3 || i == 4; float h = hollow ? TE : TU, w = TW - float(i) * .5;
    solid(ro, rd, vec3(TX, y + h * .5, TZ), vec3(w, h * .5 - .25, TD - float(i) * .3), hollow ? 8 : 7, float(i));
    solid(ro, rd, vec3(TX, y + h - .1, TZ), vec3(w + 1.6, .45, TD - float(i) * .3 + 1.6), 2, 1.);
    if (hollow && uOpen > .01) for (float s = -1.; s < 2.; s += 2.) { // its two doors swing out
      float a = s * uOpen * 2.1, c = cos(a), sn = sin(a); vec3 hinge = vec3(TX + s * (w - 1.4), y + h * .5, TZ - TD + float(i) * .3 - .4);
      mat2 m = mat2(c, -sn, sn, c); vec3 o2 = ro - hinge, d2 = rd; o2.xz = m * o2.xz; d2.xz = m * d2.xz;
      vec3 half_ = vec3((w - 1.6) * .5, h * .5 - 1.8, .35), cc = vec3(-s * (w - 1.6) * .5, 0, 0);
      float t = box(o2, d2, cc, half_, n, far);
      if (t > 0. && t < gT) { gT = t; gP = o2 + d2 * t - cc; gH = half_; n.xz = n.xz * m; gN = n; gM = 9; gId = s; }
    }
    y += h;
  }
  solid(ro, rd, vec3(TX, y + 1.4, TZ), vec3(TW - 3., 1.4, TD - 2.), 2, 1.);
  solid(ro, rd, vec3(TX, y + 7., TZ), vec3(.5, 4.4, .5), 2, 0.);
  if (uBanner > .02) { // the count, unrolled from a beam off the top drawer
    float h = 7.5 * uBanner;
    solid(ro, rd, vec3(TX - 36., 142.6, TZ - TD - 2.), vec3(24., .7, .7), 2, 0.);
    for (float s = -1.; s < 2.; s += 2.) solid(ro, rd, vec3(-73. + s * 12., 141.4, TZ - TD - 2.), vec3(.25, 1.2, .25), 2, 0.);
    solid(ro, rd, vec3(-73., 140.5 - h, TZ - TD - 2.), vec3(15., h, .4), 12, 0.);
  }
  if (gT < before) gTw = 1; else gTw = was;
}
// ---- the city: one block to a cell, walked cell by cell along the ray
vec4 house(vec2 i) { return vec4(hash(i + 3.1), hash(i + 17.7), hash(i + 41.3), hash(i + 5.9)); }
void block(vec3 ro, vec3 rd, vec2 i) {
  vec2 c = (i + .5) * CELL;
  if (!land(c)) return;
  float g = ground(c);
  solid(ro, rd, vec3(c.x, g * .5, c.y), vec3(CELL * .5, g * .5, CELL * .5), 6, 0.);
  vec4 r = house(i);
  if (r.w < .06) return;
  float near = smoothstep(420., 60., length(c - SPOT));
  float h = 2.4 + 5.6 * r.x * r.x + 9. * near * r.y + (r.w > .965 ? 16. * r.x + 7. : 0.);
  vec2 half_ = vec2(2.7 + 2.4 * r.y, 2.7 + 2.4 * r.z);
  vec3 base = vec3(c.x + (r.z - .5) * 2., g, c.y + (r.x - .5) * 2.);
  solid(ro, rd, base + vec3(0, h * .5, 0), vec3(half_.x, h * .5, half_.y), 5, r.w);
  // the hip roof with its wide eaves: a convex solid of planes
  vec3 o2 = ro - base - vec3(0, h, 0); vec2 e = half_ + 1.15; float rh = 1.7 + 1.9 * r.z, k = rh / min(e.x, e.y);
  float t0 = -1e9, t1 = 1e9; vec3 nn = vec3(0);
  for (int j = 0; j < 6; j++) {
    vec3 n = j == 0 ? vec3(0, -1, 0) : j == 1 ? vec3(0, 1, 0) : j == 2 ? vec3(k, 1, 0) : j == 3 ? vec3(-k, 1, 0) : j == 4 ? vec3(0, 1, k) : vec3(0, 1, -k);
    float d = j == 0 ? .25 : j == 1 ? rh * .86 : j < 4 ? k * e.x : k * e.y;
    float den = dot(n, rd), num = d - dot(n, o2);
    if (abs(den) < 1e-6) { if (num < 0.) return; continue; }
    float t = num / den;
    if (den < 0.) { if (t > t0) { t0 = t; nn = n; } } else t1 = min(t1, t);
  }
  if (t0 > 0. && t0 < t1 && t0 < gT) { gT = t0; gN = normalize(nn); gM = 1; gP = o2 + rd * t0; gH = vec3(e.x, rh, e.y); gId = r.y; gTw = 0; }
}
void city(vec3 ro, vec3 rd) {
  vec2 d = rd.xz + vec2(1e-5), i = floor(ro.xz / CELL), s = sign(d), dt = abs(CELL / d), tm = ((i + max(s, 0.)) * CELL - ro.xz) / d;
  float t = 0.;
  for (int k = 0; k < 150; k++) {
    block(ro, rd, i);
    if (tm.x < tm.y) { t = tm.x; tm.x += dt.x; i.x += s.x; } else { t = tm.y; tm.y += dt.y; i.y += s.y; }
    if (t > gT || t > 1500. || (rd.y > 0. && ro.y + rd.y * t > 85.)) break;
  }
}
float cityShadow(vec3 p) {
  float keep = gT; vec3 n = gN, q = gP, h = gH; int m = gM, tw = gTw; float id = gId;
  gT = 60.; vec2 d = KEY.xz, i = floor(p.xz / CELL), s = sign(d), dt = abs(CELL / d), tm = ((i + max(s, 0.)) * CELL - p.xz) / d;
  for (int k = 0; k < 4; k++) {
    block(p, KEY, i);
    if (gT < 60.) break;
    if (tm.x < tm.y) { tm.x += dt.x; i.x += s.x; } else { tm.y += dt.y; i.y += s.y; }
  }
  float r = gT < 60. ? 0. : 1.;
  gT = keep; gN = n; gP = q; gH = h; gM = m; gId = id; gTw = tw;
  return r;
}

// ---- the sea: sharp crests, and the two walls of water the stroke stands up
float sea(vec2 p, int oct) {
  float h = 0., a = 1.5, f = .085, tt = uT * 2.2;
  vec2 q = p;
  for (int i = 0; i < 5; i++) {
    if (i >= oct) break;
    q = mat2(.8, -.6, .6, .8) * q;
    float w = q.x * f + tt * (.6 + .22 * float(i)) + 2.6 * noise(q * f * .55);
    float c = 1. - abs(sin(w));
    h += a * (c * c * 1.5 - .4) * (.55 + .9 * noise(q * f * .31 + 7.));
    a *= .52; f *= 1.93;
  }
  gWall = 0.;
  if (uBoil > .01) { float r = (length(p - vec2(TX, TZ)) - 30.) / 9.; h += uBoil * 8. * exp(-r * r) * (.3 + noise(p * .2 + uT * 3.)); }
  if (uWall > .05) {
    float k = smoothstep(uFront, uFront - 30., p.y) * smoothstep(-16., 8., p.y) * smoothstep(262., 205., p.y);
    if (k > 0.) {
      float x = p.x - axisX(p.y), d = abs(x) - mix(18., 52., smoothstep(92., 140., p.y)) + 5. * noise(vec2(p.y * .07 + sign(x) * 9., uT * 1.5));
      float w = exp(-d * d / (d < 0. ? 20. : 210.));
      h = mix(h, h * .4, k * smoothstep(4., -6., d));
      h += k * (uWall * w * (.7 + .55 * noise(p * .075 + uT * .6)) + 4.5 * w * w * noise(p * .42 - uT * 2.5) - 5. * smoothstep(2., -10., d));
      gWall = k * w;
    }
  }
  return h;
}
float seaHit(vec3 ro, vec3 rd) {
  bool walls = uWall > .5;
  float top = walls ? uWall * 1.35 + 9. : 9., t = 0., end = 900.;
  if (ro.y > top) { if (rd.y > -.0015) return 1e9; t = (top - ro.y) / rd.y; }
  else if (rd.y > .0015) end = min(end, (top - ro.y) / rd.y);
  else if (!walls && rd.y > -.0015) return 1e9;
  float prev = t, pd = 1.;
  for (int i = 0; i < 110; i++) {
    vec3 p = ro + rd * t; float d = p.y - sea(p.xz, 3);
    if (d < .02 + t * .0006) return mix(prev, t, clamp(pd / (pd - d), 0., 1.));
    prev = t; pd = d; t += max(d * (walls ? .3 : .55), .12 + t * (walls ? .007 : .006));
    if (t > end) return 1e9;
  }
  return rd.y < -.0015 ? min(t, -ro.y / rd.y) : 1e9;
}

// ---- the sky: the storm's floor of cloud, cleft from end to end; above it paper and the vermilion sun
vec3 haze(float lit) { return mix(vec3(.5, .5, .62), vec3(.95, .82, .76), lit); }
vec3 paperSky(vec3 rd) {
  float sunA = acos(clamp(dot(rd, uSun), -1., 1.));
  vec3 ax = normalize(cross(uSun, vec3(0, 1, 0))), ay = cross(ax, uSun);
  float a = atan(dot(rd, ay), dot(rd, ax));
  vec3 col = PAPER;
  float ray = noise(vec2(a * 9., uT * 1.3)) * .65 + noise(vec2(a * 27., -uT * 2.)) * .35;
  col = mix(col, vec3(.99, .74, .55), step(.53, ray) * smoothstep(uSunR * 1.1, uSunR * 2., sunA));
  col = mix(col, vec3(.95, .5, .3), step(.66, ray) * smoothstep(uSunR * 2.2, uSunR * 3.6, sunA));
  col = mix(col, VERM, smoothstep(uSunR + .003, uSunR, sunA));
  col = mix(col, VERM * .82, smoothstep(uSunR * .93, uSunR * .92, sunA) * step(.62, fract(rd.y * 46. + .4 * noise(rd.xz * 9.))) * step(rd.y, uSun.y - uSunR * .25));
  col = mix(col, vec3(1.3, 1.22, 1.08), smoothstep(.004, 0., abs(sunA - uSunR * 1.16)) + smoothstep(.0022, 0., abs(sunA - uSunR * 1.34)));
  return col;
}
vec3 sky(vec3 ro, vec3 rd) {
  float open_ = clamp(uHole * 2.5, 0., 1.);
  float el = rd.y / length(rd.xz), az = atan(rd.x, rd.z);
  vec3 col = vec3(0); bool done = false;
  if (rd.y > .004) for (int i = 0; i < 5; i++) {
    float f = float(i), H = 172. + f * 40. + f * f * 4., t = (H - ro.y) / rd.y;
    vec2 q = ro.xz + rd.xz * t;
    float reach = smoothstep(uFront * 3. + 90., uFront * 3. - 20., q.y);
    float n = fbm(q * .02 + vec2(f * 13., -uT * .5)), big = fbm(q * .009 + vec2(f * 31., -uT * .22));
    float d = abs(q.x - axisX(q.y)) - uHole * reach * (46. + f * 24. + .2 * max(q.y, 0.)) - (n - .5) * 80. * open_;
    if (uHole > .001 && d < 0.) continue;
    float b = fbm(q * .016 + 1.9 * vec2(big, n) + f * 7.);
    vec3 lo = i == 0 ? INK * 1.15 : i == 1 ? vec3(.19, .06, .12) : i == 2 ? vec3(.5, .11, .11) : i == 3 ? vec3(.86, .34, .22) : vec3(.97, .68, .5);
    vec3 mid = i == 0 ? vec3(.13, .115, .19) : i == 1 ? vec3(.38, .1, .14) : i == 2 ? vec3(.8, .2, .12) : i == 3 ? vec3(.97, .55, .36) : vec3(.99, .82, .66);
    vec3 hi = i == 0 ? vec3(.29, .27, .39) : i == 1 ? vec3(.68, .17, .13) : i == 2 ? vec3(.96, .43, .26) : i == 3 ? vec3(.99, .76, .55) : PAPER;
    float near = open_ * smoothstep(120., 0., d);
    col = mix(lo, mid, step(.5, b + near * .28));
    col = mix(col, hi, step(.66, b + near * .22));
    if (i == 0) col = mix(col, vec3(.5, .49, .62), step(.74, b) * step(.5, big));
    col += uFlash * (vec3(.62, .64, .8) * step(.5, b) + vec3(.14, .14, .22)) * smoothstep(1100., 150., length(q - vec2(-90., 300.)));
    // the torn lip catches the sun
    col = mix(col, i == 0 ? VERM : hi, open_ * step(d, 7. + 40. * max(0., n - .34)));
    col = mix(col, PAPER * 1.08, open_ * step(d, 1.5 + 22. * max(0., n - .45) + f));
    col = mix(col, haze(smoothstep(100., 900., uLit)), smoothstep(900., 3200., t));
    done = true; break;
  }
  if (!done && rd.y > .004) col = paperSky(rd);
  if (rd.y <= .004 || el < .075) { // the storm's one pale band over the far hills
    float lit = smoothstep(150., 800., uLit);
    vec3 band = mix(vec3(.78, .76, .88), haze(1.), lit);
    band *= .93 + .1 * step(.5, noise(vec2(az * 6., el * 160.)));
    col = rd.y <= .004 ? band : mix(band, col, smoothstep(.014, .075, el + .016 * (noise(vec2(az * 9., 2.)) - .5)));
  }
  for (int L = 0; L < 2; L++) {
    float fl = float(L), m = .012 + fl * -.006 + (.044 - fl * .018) * pow(fbm(vec2(az * (4. + fl * 5.) + fl * 9., 1.)), 2.) * 1.9;
    if (el < m) col = mix(mix(vec3(.17, .16, .26), vec3(.63, .52, .6), smoothstep(100., 700., uLit)) * (1. - .28 * fl), haze(smoothstep(150., 800., uLit)), smoothstep(m - .03, -.012, el));
  }
  // two forks of lightning, in the storm only
  if (uFlash > .15 && el > .0 && el < .5) for (int k = 0; k < 2; k++) {
    float x = az - (k == 0 ? -.3 : .24) - .1 * (fbm(vec2(el * 22., float(k) * 5. + floor(uT * 8.))) - .5) - .025 * (noise(vec2(el * 90., 3.)) - .5);
    float w = .0052 * smoothstep(.0, .12, el);
    col = mix(col, vec3(.55, .55, .9), .6 * uFlash * smoothstep(w * 7., w, abs(x)));
    col = mix(col, vec3(1.6), step(abs(x), w) * step(.35, uFlash));
  }
  return col;
}

// ---- paint -------------------------------------------------------------------------------------------------------------------------
float windows(vec2 q, vec2 pane, out vec2 id) { id = floor(q / pane); vec2 f = abs(fract(q / pane) - .5); return step(f.x, .31) * step(f.y, .34); }
float sg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
float one(vec2 p) { return min(sg(p, vec2(.12, .34), vec2(.55, 0.)), sg(p, vec2(.55, 0.), vec2(.55, 1.5))); }
float four(vec2 p) { return min(sg(p, vec2(.72, 1.5), vec2(.72, 0.)), min(sg(p, vec2(.72, 0.), vec2(0., 1.02)), sg(p, vec2(0., 1.02), vec2(1., 1.02)))); }
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.), ro = uEye;
  float px = 1. / 360. / uLens;
  gT = 1e9; gM = 0; gTw = 0;
  float ts = seaHit(ro, rd);
  if (ts < gT) { gT = ts; gM = -1; }
  crane(ro, rd, vec3(17., 0., 0.), 60., -21., 9.);      // hers
  crane(ro, rd, vec3(-24., 0., 18.), 58.6, -4., 16.);   // his
  crane(ro, rd, vec3(58., 0., 70.), 50., -30., 9.);
  crane(ro, rd, vec3(-98., 0., 92.), 62., -10., 36.);
  crane(ro, rd, vec3(50., 0., 138.), 56., -34., 8.);
  crane(ro, rd, vec3(-112., 0., 180.), 58., -7., 34.);
  solid(ro, rd, vec3(.4, 59.75, .05), vec3(2.6, .25, 1.0), 11, 0.); // the walk she stands on
  // piers from both banks, their sheds, and ships
  for (int i = 0; i < 8; i++) {
    float f = float(i), side = i < 4 ? 1. : -1., z = 34. + mod(f, 4.) * 37. + (i < 4 ? 0. : 17.), b = bank(z), L = 20. + 10. * hash(vec2(f, 2.));
    solid(ro, rd, vec3(side * (b - L * .5), 1.5, z), vec3(L * .5 + 1., 1.7, 4.2), 6, 1.);
    solid(ro, rd, vec3(side * (b - L * .35), 4.6, z), vec3(L * .2, 1.5, 2.6), 5, hash(vec2(f, 8.)));
  }
  for (int i = 0; i < 12; i++) {
    float f = float(i), z = 30. + 19. * f, x = (hash(vec2(f, 5.)) - .5) * 1.7 * (bank(z) - 20.);
    if (uWall > 1. && z < uFront && abs(x - axisX(z)) < 34. && z < 120.) continue;
    float bob = .8 * sin(uT * 2.4 + f * 2.);
    if (abs(z - TZ) < 40. && abs(x - TX) < 34.) x += x < TX ? -34. : 34.; // circling the foot of it
    solid(ro, rd, vec3(x, .9 + bob, z), vec3(4.6, 1.1, 1.7), 10, f);
    solid(ro, rd, vec3(x + 1.6, 2.8 + bob, z), vec3(1.4, .9, 1.2), 5, .2);
    solid(ro, rd, vec3(x - 1.2, 5.4 + bob, z), vec3(.14, 3.5, .14), 2, 0.);
  }
  city(ro, rd);
  tower(ro, rd);

  vec3 col; float depth = gT;
  if (gM == 0) { col = sky(ro, rd); depth = 4000.; }
  else {
    vec3 p = ro + rd * gT, n = gN;
    float lit = sunlit(p), dif = dot(n, KEY), w = max(1.5 * gT * px, .03);
    vec3 e = gH - abs(gP); float mn = min(e.x, min(e.y, e.z)), mx = max(e.x, max(e.y, e.z)), mid = e.x + e.y + e.z - mn - mx;
    bool boxy = gM != 1 && gM != -1;
    if (gM == -1) {
      float eps = .08 + gT * .004, far_ = smoothstep(90., 420., gT);
      float h = sea(p.xz, 5), wall = gWall;
      n = normalize(vec3(sea(p.xz - vec2(eps, 0), 5) - sea(p.xz + vec2(eps, 0), 5), 2. * eps, sea(p.xz - vec2(0, eps), 5) - sea(p.xz + vec2(0, eps), 5)));
      n = normalize(mix(n, vec3(0, 1, 0), far_ * .8));
      float fr = pow(1. - clamp(dot(n, -rd), 0., 1.), 3.);
      float v = min(h, 2.) * .34 + fr * 1.1 + dot(n, uSun) * .25 + .22 * (noise(p.xz * .06) - .5);
      vec3 c0 = mix(vec3(.05, .045, .095), vec3(.13, .115, .2), lit), c1 = mix(vec3(.17, .165, .27), vec3(.36, .33, .45), lit), c2 = mix(vec3(.42, .43, .57), vec3(.7, .64, .69), lit);
      col = mix(c0, c1, step(.42, v)); col = mix(col, c2, step(.86, v));
      float lines = step(.8, fract(h * 2.1 + .7 * noise(p.xz * .19 + uT))) * (1. - far_) * step(-.1, h) * step(wall, .05);
      col = mix(col, mix(c2 * 1.25, PAPER * .92, lit), lines * .85);
      float foam = smoothstep(.02, .0, 1.32 + .9 * far_ - h - 1.1 * fbm(p.xz * .55 + uT * .8)) * step(wall, .05);
      col = mix(col, mix(vec3(.85, .86, .95), PAPER, lit), foam);
      col = mix(col, INK, foam * step(.62, noise(p.xz * 1.7)) * .5 * (1. - far_));
      if (wall > .05) { // a woodblock wave: three flats by height, long ribs down its face, claws of foam on the lip
        float hn = clamp(h / max(uWall, 1.), 0., 1.3);
        float along = p.z + 2.5 * noise(vec2(p.z * .15, h * .12 + uT * 2.));
        col = mix(vec3(.04, .035, .085), vec3(.12, .12, .25), step(.28, hn + .1 * noise(p.xz * .3)));
        col = mix(col, vec3(.28, .3, .48), step(.56, hn + .14 * noise(vec2(along * .3, h * .2))));
        col = mix(col, vec3(.6, .62, .78), step(.74, fract(along * .34)) * step(.12, hn) * step(.45, noise(vec2(along * .34, h * .09 + uT * 3.))));
        col = mix(col, INK, step(abs(fract(along * .34 + .3) - .5), .045) * step(.1, hn));
        float claw = hn + .34 * abs(sin(along * .9 + 2. * noise(vec2(along * .4, uT * 4.)))) - .12 + .2 * (noise(vec2(along * .7, h * .5 - uT * 5.)) - .5);
        float crest = step(.88, claw), ribs = fract(along * .46 + 1.6 * noise(p.xz * .16 + h * .12) - uT * .7);
        vec3 lip = mix(PAPER * .98, vec3(.66, .68, .84), step(.56, ribs));
        lip = mix(lip, vec3(.3, .33, .53), step(.82, ribs));
        lip = mix(lip, INK, step(abs(ribs - .56), .03) + step(abs(ribs - .82), .03));
        col = mix(col, INK, step(.84, claw));
        col = mix(col, mix(PAPER, lip, step(.95, claw)), crest);
        col = mix(col, PAPER, step(.83, noise(p.xz * 1.3 + vec2(0, h * .9 - uT * 9.))) * step(.62, hn));
        col = mix(col, col * 1.1 + vec3(.3, .09, .02), step(.3, dot(n, uSun)) * step(claw, .84) * .5);
      }
      // the sun's road on the water
      vec3 rf = reflect(rd, n);
      float road = step(.56, noise(p.xz * vec2(.35, 1.5) + uT * 3.)) * smoothstep(.975, .998, dot(normalize(rf.xz), normalize(uSun.xz))) * clamp(uHole * 3., 0., 1.) * step(wall, .05);
      col = mix(col, VERM, road * .9);
      col = mix(col, PAPER * 1.15, road * step(.7, noise(p.xz * 1.1 - uT * 2.)));
      float r = length(p.xz - vec2(TX, TZ));
      if (uRise < .02) col = mix(col, vec3(.5, .5, .68), step(.74, fract(atan(p.z - TZ, p.x - TX) * .955 + r * .075 - uT * 1.6)) * smoothstep(70., 34., r)); // something turns under there
      if (uBoil > .01) col = mix(col, PAPER, step(1. - .75 * uBoil * smoothstep(60., 24., r), noise(p.xz * .4 - normalize(p.xz - vec2(TX, TZ)) * uT * 9.)));
      col += uFlash * .14;
    } else {
      float sh = dif > .05 && gM != 3 ? (lit > .5 && (gM == 5 || gM == 1 || gM == 6) ? cityShadow(p + n * .08) : 1.) : step(.05, dif);
      // three flats: in the storm, in the lit air, in the sun
      int tone = lit < .5 ? 0 : (dif > .05 && sh > .5) ? 2 : 1;
      float top = step(.5, n.y);
      vec3 wall = tone == 0 ? mix(vec3(.14, .13, .215), vec3(.29, .28, .42), max(top, step(.3, -n.x))) : tone == 1 ? vec3(.37, .33, .46) : PAPER * .97;
      col = wall;
      vec2 uv = abs(n.x) > .5 ? gP.zy : abs(n.y) > .5 ? gP.xz : gP.xy;
      if (gM == 1) { // tile roofs, some of them vermilion, lines running down the slope
        bool red = gId > .72;
        col = red ? (tone == 0 ? vec3(.33, .06, .08) : tone == 1 ? vec3(.5, .09, .09) : VERM) : (tone == 0 ? vec3(.19, .18, .29) : tone == 1 ? vec3(.3, .27, .39) : vec3(.74, .7, .74));
        float down = abs(n.x) > abs(n.z) ? gP.z : gP.x;
        col *= 1. - .3 * step(.66, fract(down * 1.15)) * smoothstep(260., 80., gT);
        float ridge_ = min(gH.x - abs(gP.x), gH.z - abs(gP.z));
        col = mix(col, INK, step(abs((gH.x - abs(gP.x)) - (gH.z - abs(gP.z))), w * .9));
        col = mix(col, tone == 0 ? vec3(.45, .45, .62) : PAPER, step(ridge_, w * 1.3) * step(.02, ridge_));
        if (n.y < -.5) col = INK;
      } else if (gM == 5 || gM == 4) {
        if (gM == 4) col = tone == 0 ? vec3(.45, .09, .08) : tone == 1 ? vec3(.58, .11, .09) : VERM;
        if (gM == 5 && abs(n.y) < .5) {
          vec2 id; float win = windows(uv + vec2(0, .4), vec2(1.7, 2.1), id);
          float on = step(.58, hash(id + gId * 91. + n.x * 7.));
          vec3 glass = tone == 0 ? mix(INK, mix(VERM * 1.15, vec3(1.15, .82, .52), step(.7, hash(id + 4. + gId * 7.))), on) : mix(INK, col * .55, step(.5, on) * .5);
          col = mix(col, glass, win * smoothstep(700., 300., gT));
          col = mix(col, col * .55, step(gH.y - uv.y, 1.2));           // shade under the eaves
        }
      } else if (gM == 6) {
        col = tone == 0 ? vec3(.085, .08, .15) : tone == 1 ? vec3(.24, .22, .33) : vec3(.62, .58, .63);
        if (abs(n.y) < .5) col *= .7 + .3 * step(.5, fract((uv.x + floor(uv.y / .9) * .7) / 2.2));
        else col *= .88 + .12 * step(.5, noise(p.xz * .55));
      } else if (gM == 2) {
        col = tone == 2 && gId > .5 ? vec3(.5, .46, .54) : INK * (1.4 + top);
      } else if (gM == 3) {
        col = tone == 0 ? vec3(.15, .14, .24) : tone == 1 ? vec3(.17, .14, .22) : vec3(.62, .15, .1);
        if (tone == 2 && step(.5, fract(p.x / 9.)) > .5) col = PAPER * .9;
      } else if (gM == 10) {
        col = uv.y > .25 ? VERM * (tone == 0 ? .45 : 1.) : INK * 1.6;
        col = mix(col, tone == 0 ? vec3(.5, .5, .62) : PAPER, step(abs(uv.y - .65), .12));
      } else if (gM == 11) { // her walk: black planks, a paper lip, a vermilion fascia
        col = vec3(.1, .085, .14) * (1. + .6 * step(.5, fract(p.x / .42))) + uFlash * .2;
        col = mix(col, INK, step(abs(fract(p.x / .42) - .5), .04));
        if (n.y > .5) { col = mix(col, VERM, step(.84, abs(gP.z))); col = mix(col, PAPER, step(.95, abs(gP.z))); }
        else if (n.z < -.5) { col = VERM * .8; col = mix(col, PAPER, step(gH.y - .07, gP.y)); col = mix(col, INK, step(gP.y, -gH.y + .09)); }
      } else if (gM == 12) { // the count
        col = PAPER * 1.04;
        if (n.z < -.5) {
          vec2 q = vec2(-gP.x, -gP.y + gH.y - 7.5); // metres from the middle of the whole banner, y down
          float k = 7.2, d = k * min(one((q + vec2(9.4, 0.)) / k + vec2(.5, .75)), min(four(q / k + vec2(.5, .75)), four((q - vec2(9.4, 0.)) / k + vec2(.5, .75))));
          col = mix(col, INK, step(d, 1.15));
          float edge = min(gH.x - abs(gP.x), gH.y - abs(gP.y));
          col = mix(col, VERM, step(edge, 1.5)); col = mix(col, INK, step(edge, .55));
        }
      } else if (gM == 7 || gM == 8 || gM == 9) { // the drawers: white paper fronts, black lacquer sides
        vec3 paper_ = tone == 0 ? vec3(.62, .6, .76) : PAPER;
        col = tone == 0 ? vec3(.1, .085, .15) : (n.x > .5 ? vec3(.3, .2, .3) : vec3(.11, .085, .14));
        if (n.x > .5) col = mix(col, vec3(.62, .2, .14), step(.55, fract(uv.y * .16 + uv.x * .05)) * .7);
        if (gM != 9 && n.z < -.5) {
          vec2 q = gP.xy * .62, hh = gH.xy * .62;
          float inside = min(hh.x - abs(q.x), hh.y - abs(q.y)) - 1.;
          if (gM == 7) {
            col = mix(vec3(.1, .085, .14), mod(gId, 2.) < .5 ? paper_ : paper_ * .9, step(0., inside));
            col = mix(col, INK, step(abs(q.x), .16) * step(0., inside));
            col = mix(col, INK, step(abs(abs(q.x) - 1.5) / .8 + abs(q.y) / 1.1, 1.));
            col = mix(col, col * vec3(.66, .6, .72), step(.0, inside) * step(q.y, -hh.y * .42 + q.x * .06));
            for (float k = -.4; k < .5; k += .8) col = mix(col, col * .55, step(abs(q.y - hh.y * k + q.x * .035), .1) * step(abs(abs(q.x) - hh.x * .55), hh.x * .2));
            col = mix(col, INK, step(abs(inside), max(w * .62, .12)));
            col = mix(col, VERM * (tone == 0 ? .7 : 1.), step(abs(inside - .55), .15));
          } else { // hollow: the fan's nested squares, going away into it
            vec2 dq = abs(q) / hh;
            float m = max(dq.x, dq.y);
            col = mix(INK * .7, mix(VERM * 1.1, PAPER * 1.5, step(m, .2)), step(m, .4) * uOpen);
            col = mix(col, PAPER * 1.15, step(abs(fract(m * 4.2) - .5), .09) * step(.4, m) * step(m, .8) * uOpen);
            col = mix(col, VERM * 1.2, step(abs(m - .9), .05) * uOpen);
            if (uOpen < .02) col = mix(paper_, INK, step(abs(q.x), .16) + step(abs(abs(q.x) - 1.5) / .8 + abs(q.y) / 1.1, 1.));
            col = mix(col, paper_, step(inside, 0.) * step(-.5, inside));
          }
        }
        if (gM == 9) {
          col = gId < 0. ? paper_ : paper_ * .72;
          float inside = min(gH.x - abs(gP.x), gH.y - abs(gP.y)) - 1.;
          col = mix(col, INK, step(abs(inside), max(w, .2)) + step(abs(abs(gP.x) / 1.2 + abs(gP.y) / 1.7 - 1.), .25));
        }
      }
      // hatching in every shadow, stuck to the surface
      if (tone < 2 && gM != 2 && gM != 12) col *= 1. - .2 * step(.62, fract((uv.x + uv.y) * (gTw == 1 ? .6 : 1.5))) * smoothstep(gTw == 1 ? 320. : 150., 30., gT);
      // the lit edge toward the sun and the pen at the crease
      if (boxy && gM != 3) {
        float crease = mid / w;
        if (tone > 0 || gTw == 1) col = mix(col, PAPER * 1.08, step(crease, 2.6) * step(1.1, crease) * step(.3, n.y));
        col = mix(col, INK, step(crease, 1.) * smoothstep(420., 90., gT));
      }
      col += uFlash * vec3(.22, .23, .34) * max(top, step(.3, n.x));
    }
    if (gTw == 1 && gM != 12 && uWet > .01) { // the sea still coming off it
      float fall = noise(vec2((p.x + p.z) * .9, p.y * .07 + uT * 7.)) * .7 + .3 * noise(vec2((p.x + p.z) * 3., p.y * .2 + uT * 12.));
      col = mix(col, vec3(.7, .72, .88), step(.7 - .06 * uWet, fall) * uWet * .85);
      col = mix(col, PAPER, step(.82 - .06 * uWet, fall) * uWet);
    }
    if (uCres.w > 0.) { // the stroke's own light on whatever it passes
      float near = smoothstep(uCres.w * 1.5, 3., length(p - uCres.xyz) + 16. * (noise(p.xz * .1) - .5));
      col += vec3(.36, .08, .04) * step(.3, near) * (.3 + dot(col, vec3(.3, .59, .11))) + vec3(.24, .12, .07) * step(.66, near);
    }
    // ink-wash distance, laid on in flat steps
    float fog = 1. - exp(-max(0., depth - (gTw == 1 ? 330. : 130.)) / 620.);
    fog = (floor(fog * 7.) + smoothstep(.75, 1., fract(fog * 7.))) / 7.;
    col = mix(col, haze(sunlit(ro + rd * depth)), fog * .9);
  }

  // ---- the splash where it comes up: tongues of water thrown up and out, paper crests, one line round them, drops above
  if (uBoil > .01) {
    vec2 to = vec2(TX, TZ) - ro.xz;
    float tc = dot(to, rd.xz) / dot(rd.xz, rd.xz);
    if (tc > 0. && depth > tc - 16.) {
      float u = (atan(rd.x, rd.z) - atan(to.x, to.y)) * length(to), v = (ro + rd * (tc - 14.)).y;
      float lean = u - sign(u) * max(v, 0.) * .42 + 1.6 * (noise(vec2(u * .2, v * .2 - uT * 5.)) - .5);
      float env = max(0., 1. - u * u / 2100.) * uBoil, on = floor(uT * 12.);
      float tongue = pow(abs(sin(lean * .34 + 3. * noise(vec2(lean * .11, on * .37)))), 5.), fine = pow(abs(sin(lean * 1.15 + on)), 3.);
      float h = env * (5. + 20. * tongue * (.4 + .9 * noise(vec2(lean * .09, on * .61 + 9.))) + 3.2 * fine);
      float d = v - h;
      if (d < 0. && env > 0.) {
        float deep = d + 2.6 + 3. * noise(vec2(lean * .5, v * .12 - uT * 9.));
        col = deep > 0. ? PAPER : d > -9. - 3. * noise(vec2(lean * .3, on)) ? vec3(.56, .59, .8) : vec3(.2, .21, .4);
        col = mix(col, PAPER, step(.78, fract(lean * .42)) * step(.5, noise(vec2(lean * .42, v * .16 - uT * 11.))));
        col = mix(col, INK, step(abs(fract(lean * .42 + .5) - .5), .06) * step(deep, 0.) * step(.4, noise(vec2(lean, v * .2 - uT * 7.))));
        col = mix(col, INK, step(abs(deep), .24) * .8);
      }
      col = mix(col, INK, step(0., d) * step(d, .5) * step(.02, env));
      vec2 g = vec2(u, v - uT * 22.) / 3.2, id = floor(g);
      float rr = length((fract(g) - .5) * vec2(1.35, .8)) - .12 - .26 * hash(id + 5.);
      if (hash(id) > .84 && d > .5 && d < 11. * env && rr < .1) col = rr < 0. ? PAPER : INK;
    }
  }
  // ---- the stroke: a crescent of wind, flying away down the line it cuts
  if (uCres.w > 0.) for (int j = 2; j >= 0; j--) {
    float fj = float(j), t = (uCres.z - fj * (2. + uCres.w * .35) - ro.z) / rd.z;
    if (t < 1. || t > depth) continue;
    vec2 q = (ro + rd * t).xy - uCres.xy;
    q = mat2(.72, .694, -.694, .72) * q;
    float R = uCres.w * (1. - .06 * fj);
    float d = max(length(q) - R, -(length(q - vec2(.0, -R * .4)) - R * .97));
    d += (noise(q * (9. / R) + uT * 14.) - .5) * R * .05;
    if (j > 0) { col = mix(col, VERM, step(d, 0.) * (.55 - .2 * fj)); continue; }
    col += vec3(1., .36, .12) * .75 * exp(-max(d, 0.) / (R * .13)) * step(0., d);
    float line = 2.6 * px * t;
    col = mix(col, INK, step(d, line) * step(0., d));
    if (d < 0.) { col = VERM; col = mix(col, vec3(1.3, 1.2, 1.05), step(d, -R * .07 - line) * step(-R * .3, d) + step(.72, noise(vec2(atan(q.y, q.x) * 14., uT * 20.))) * step(d, -R * .04)); }
  }
  o = vec4(col, min(depth, 4000.));
}`;

// ---- the pen: ink on silhouettes from depth, paper, the sun's shafts, rain
const PEN = glsl`
uniform sampler2D uTex;
uniform vec2 uRain;
uniform vec2 uAt;
uniform float uFall, uBead;
uniform vec3 uRays;
void main() {
  vec2 p = sheet();
  float boil = floor(uT * 12.);
  vec2 uv = vUv + (vec2(noise(p * .045 + boil * 7.), noise(p * .045 + boil * 7. + 31.)) - .5) * vec2(2.4 / 1280., 2.4 / 720.);
  vec4 s = texture(uTex, uv);
  float d = s.a, w = mix(1.7, .75, smoothstep(30., 420., d)) * (.7 + .6 * noise(p * .03 + 9.)), edge = 0.;
  for (int i = 0; i < 4; i++) {
    float a = float(i) * .785398; vec2 o2 = vec2(cos(a), sin(a)) * w * vec2(1. / 1280., 1. / 720.);
    float d0 = texture(uTex, uv + o2).a, d1 = texture(uTex, uv - o2).a, m = min(d, min(d0, d1));
    edge = max(edge, smoothstep(.07, .14, abs(d0 + d1 - 2. * d) / max(m, 1.)) * step(min(d0, d1), 1500.));
  }
  vec3 col = mix(s.rgb, vec3(.035, .026, .05), edge * mix(.95, .3, smoothstep(60., 800., d)));
  if (uRays.z > .01) { // shafts from the sun, cut off by whatever stands before it
    vec2 step_ = (uRays.xy - p) / 40., q = p + step_ * hash(p);
    float acc = 0.;
    for (int i = 0; i < 36; i++) {
      q += step_;
      vec4 m = texture(uTex, vec2(q.x / 1280., 1. - q.y / 720.));
      acc += step(1500., m.a) * smoothstep(.45, .95, dot(m.rgb, vec3(.3, .59, .11))) * smoothstep(520., 60., length(q - uRays.xy));
    }
    float g = min(acc / 13., .85);
    g = mix(g, floor(g * 5. + .5) / 5., .5);
    col = 1. - (1. - col) * (1. - vec3(1., .6, .34) * g * uRays.z * mix(.22, .9, smoothstep(110., 700., s.a)));
  }
  col *= .92 + .16 * fbm(p * vec2(.35, .5));
  col *= .96 + .08 * noise(vec2(dot(p, vec2(.9, .44)) * .012, dot(p, vec2(-.44, .9)) * .16));
  // rain: streaks falling in the storm, then thrown out from the heart of the picture as the camera goes
  if (uRain.x > 0.) {
    vec2 q = mat2(.95, -.31, .31, .95) * p;
    float drop = step(.8, noise(vec2(q.x * .23, q.y * mix(.007, .075, uBead) - uFall * 17.))) * step(.62, noise(vec2(q.x * .61 + 9., q.y * mix(.013, .11, uBead) - uFall * 23.)));
    vec2 r = p - uAt; float a = atan(r.y, r.x), l = length(r);
    float rush = step(.7, noise(vec2(a * 70., l * .006 - uT * 22.))) * step(.55, noise(vec2(a * 170., l * .011 - uT * 31.))) * smoothstep(120., 460., l);
    col = mix(col, vec3(.8, .82, .94), mix(drop, rush, uRain.y) * uRain.x * mix(.5, .4, uRain.y));
  }
  o = vec4(col, 1);
}`;

export function load(F) {
  F.shader("FLIGHT", WORLD);
  F.shader("PEN", PEN);
  F.world = F.g.target(1600, 900);
}

// ---- the drawn things ---------------------------------------------------------------------------------------------------------------
const INKC = "#0b090f", VM = "#e83b1c", ROBE = "#e9e6ee", SHADE = "#8e8a9c";
const mul = (c, m) => c && rgb(c).map((v, i) => v * m[i]);
// a painter under another light: every colour multiplied
const lit = (P, m) => ({ base: P.base ?? P, fill: (q, s = {}) => P.fill(q, s.add ? s : { ...s, col: mul(s.col, m), col2: mul(s.col2, m), shade: mul(s.shade, m) }), line: (q, w, c, s) => P.line(q, w, s?.add ? c : mul(c, m), s), with: (f, d) => P.with(f, d) });
// a painter of flat ink: a figure as one flat shape
const solidInk = (P, col) => ({ fill: (q, s = {}) => { if (!s.add) P.fill(q, { ...s, col, col2: undefined, shade: undefined, rim: undefined, ink: col, tex: 0, soft: 0, a1: 1 }); }, line: (q, w, c, s = {}) => { if (!s.add) P.line(q, w, col, { ...s, a1: 1 }); }, with: (f, d) => P.with(f, d) });
// one colour and a wide margin round every shape: laid under a figure so that it stands off whatever is behind it
const halo = (P, col, w) => ({ base: P.base ?? P, fill: (q, s = {}) => { if (!s.add && !s.clip) P.fill(q, { col, ink: col, inkW: w, wob: 0, cut: s.cut, z: s.z }); }, line: (q, n, c, s = {}) => { if (!s.add && !s.clip) P.line(q, Array.isArray(n) ? n.map((v) => v + w * 2) : n + w * 2, col, { z: s.z, wob: 0 }); }, with: (f, d) => P.with(f, d) });
// the same drawing in ink, paper and vermilion only
const tone = (c) => { if (c === undefined) return c; const [r, g, b] = rgb(c); return r > 0.6 && g < 0.45 ? VM : 0.3 * r + 0.59 * g + 0.11 * b > 0.42 ? "#f7f5f8" : "#07060a"; };
const twoTone = (P) => ({ base: P.base ?? P, fill: (q, s = {}) => { if (!s.add) P.fill(q, { ...s, col: tone(s.col), col2: undefined, grad: undefined, shade: undefined, rim: undefined, ink: s.ink && "#07060a", tex: 0, soft: 0, a1: 1 }); }, line: (q, w, c, s = {}) => { if (!s.add) P.line(q, w, tone(c), { ...s, a1: 1 }); }, with: (f, d) => P.with(f, d) });
const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i * 6.2832) / n), y + ry * Math.sin((i * 6.2832) / n)]);

// ---- her from behind, standing on (640, 700) and 700 tall as her other drawings are. sweep 0..1: the fan from raised to thrown
const cloth = { col: ROBE, ink: INKC, inkW: 4.4, inkV: 0.7, tex: 0.18, shade: SHADE, shadeW: 24, rim: "#ffffff", rimW: 9, rimDir: [0.7, -0.7] };
function back(P, t, sweep, rim) {
  const sway = (x, y) => { const m = Math.max(0, (y - 170) / 500); return [x - 150 * m * m + 26 * m * Math.sin(t * 9 + y * 0.018 + x * 0.01), y - 30 * m * m]; };
  const red = (q, o) => P.fill(q, { col: VM, col2: "#a51f10", grad: [640, 150, 640, 690], ink: INKC, inkW: 3, ...o });
  const hand = [mix(852, 876, sweep), mix(34, 236, sweep)], dir = mix(-1.08, 0.42, sweep);
  P.with((x, y) => [x - 40 * Math.max(0, (y - 420) / 280) ** 2, y], () => {
    const skirt = [[598, 300], [682, 300], [702, 420], [740, 560], [790, 660], [808, 694, 1], [724, 704], [640, 694], [556, 704], [470, 694, 1], [500, 656], [544, 548], [576, 420]];
    P.fill(skirt, { ...cloth, col: "#d9d6e0" });
    for (const q of [[[610, 330], [590, 470], [540, 600], [506, 690]], [[672, 330], [696, 480], [744, 600], [786, 686]], [[630, 360], [628, 520], [610, 690]]]) P.line(q, [0, 4, 3, 0], INKC, { clip: skirt });
    P.line([[474, 690], [556, 698], [640, 688], [724, 698], [806, 690]], [7, 9, 8, 9, 7], VM, { clip: skirt });
  });
  // the far arm, low and out, its long sleeve hanging
  const left = [[614, 188], [570, 208], [524, 262], [476, 320], [440, 372], [414, 470], [392, 556, 1], [458, 520], [528, 470], [572, 396], [596, 300], [618, 240]];
  P.fill(left, cloth);
  red([[392, 556, 1], [412, 476], [444, 468], [500, 436], [556, 396], [570, 398], [528, 470], [458, 520]], { clip: left });
  P.line([[598, 214], [548, 276], [494, 342], [440, 440]], [0, 4, 3.4, 0], INKC, { clip: left });
  P.fill([[598, 188], [684, 188], [706, 262], [692, 346], [588, 346], [574, 262]], cloth);
  // the long black fall
  P.with(sway, () => {
    const hair = [[578, 118], [566, 196], [558, 300], [538, 420], [512, 520], [478, 610, 1], [536, 562], [548, 648, 1], [590, 576], [614, 668, 1], [650, 588], [688, 660, 1], [704, 574], [756, 614, 1], [740, 500], [734, 380], [724, 250], [716, 160], [702, 106], [640, 76], [590, 90]];
    P.fill(hair, { col: "#0d0b12", col2: "#1b1826", grad: [640, 130, 640, 640], ink: INKC, inkW: 4.4, rim, rimW: 9, rimDir: [0.95, -0.3] });
    P.line([...hair, hair[0]], [3.2, 3.2], "#b9b7d6");
    for (let i = 0; i < 26; i++) {
      const u = hash(i + 4), x = 582 + 118 * hash(i + 31), y = 150 + 150 * u;
      P.line([[x, y], [x + (x - 640) * 0.22, y + 140], [x + (x - 640) * 0.45 + 16 * (hash(i + 7) - 0.5), y + 250 + 130 * hash(i + 9)]], [0, i % 5 ? 2.4 : 4.4, 0], i % 5 ? "#2b2738" : "#5b566e", { clip: hair });
    }
  });
  // the ring of light over the crown, the seal's cheeks and whiskers either side of it
  for (let i = 0; i < 34; i++) { const x = 578 + i * 3.8, u = (x - 642) / 70, y = 128 + 30 * u * u + 5 * Math.sin(i * 1.7), l = 9 + 18 * hash(i); if (i % 9 !== 5) P.line([[x, y - l * 0.3], [x + u * l * 0.6, y + l * 0.7]], [0, i % 4 ? 2.6 : 4.6, 0], i % 4 ? "#a9a6b8" : "#eceaf2"); }
  for (const s of [-1, 1]) {
    const x = (d) => 641 + s * d;
    P.fill([[x(56), 156], [x(78), 168], [x(84), 186], [x(72), 202], [x(52), 208]], { col: "#ece6e2", ink: INKC, inkW: 3.4, shade: "#b9aeb4", shadeW: 9 });
    for (let i = 0; i < 3; i++) P.line([[x(72), 180 + i * 7], [x(112), 172 + i * 13], [x(148 - i * 6), 176 + i * 22 + 4 * Math.sin(t * 11 + i)]], [3.2, 2, 0], "#f6f1ec");
  }
  // the half tie: the loop, its white cord, the long tail on the wind
  const tail = [[634, 68], [590, 40], [538, 52], [492, 92], [438, 100], [372, 76, 1], [420, 118], [386, 140, 1], [470, 140], [452, 172, 1], [530, 132], [592, 98], [628, 92]];
  P.fill(tail.map(([x, y, c]) => [x, y + (x < 560 ? 12 * Math.sin(t * 8 + x * 0.02) : 0), c]), { col: "#0d0b12", ink: INKC, inkW: 4, rim, rimW: 4, rimDir: [-0.4, -0.9] });
  const loop = [[628, 82], [606, 66], [600, 40], [616, 20], [648, 14], [672, 28], [678, 54], [658, 80]], hole = [[634, 70], [620, 56], [618, 40], [628, 30], [648, 28], [660, 40], [660, 56], [650, 70]];
  P.fill(loop, { col: "#0d0b12", cut: hole, ink: INKC, inkW: 4, rim, rimW: 4, rimDir: [0.4, -0.9] });
  P.line([...hole, hole[0]], [3, 3], INKC);
  P.line([[612, 56], [612, 34], [632, 21], [658, 22]], [0, 4, 3.6, 0], "#a9a6b8");
  for (let i = 0; i < 3; i++) { const q = [[616 + i * 3, 90 - i * 7], [642, 84 - i * 8], [668 - i * 2, 88 - i * 7]]; P.line(q, [9, 11, 9], INKC); P.line(q, [5, 7, 5], "#f6f4f0"); }
  for (const s of [0, 1]) { const q = [[628, 86], [590, 96 + s * 18], [548 - s * 20, 134 + s * 34 + 10 * Math.sin(t * 10 + s)], [500 - s * 30, 150 + s * 50 + 16 * Math.sin(t * 9 + s * 2)]]; P.line(q, [9, 8, 7, 6], INKC); P.line(q, [5, 4.6, 4, 3], "#f6f4f0"); }
  // the raised arm, the sleeve fallen back from it, the fist on the fan
  const bag = [mix(820, 790, sweep), mix(290, 420, sweep)];
  const arm = [[662, 196], [706, 176], [mix(772, 772, sweep), mix(116, 196, sweep)], [hand[0] - 22, hand[1] + 14], [hand[0] + 16, hand[1] + 30], [hand[0] + 18, hand[1] + 130], [bag[0] + 16, bag[1] - 40], [bag[0], bag[1], 1], [bag[0] - 42, bag[1] - 62], [706, 262], [668, 258]];
  P.fill(arm, cloth);
  red([[hand[0] - 22, hand[1] + 14, 1], [hand[0] + 16, hand[1] + 30], [hand[0] + 18, hand[1] + 130], [bag[0] + 16, bag[1] - 40], [bag[0], bag[1], 1], [bag[0] - 4, bag[1] - 40], [hand[0] - 8, hand[1] + 124], [hand[0] - 14, hand[1] + 44]], { clip: arm });
  P.line([[680, 214], [736, 186], [hand[0] - 14, hand[1] + 36]], [0, 4.4, 0], INKC, { clip: arm });
  P.line([[694, 244], [752, 232], [bag[0] - 10, bag[1] - 54]], [0, 4, 0], INKC, { clip: arm });
  M.fan(P, { x: hand[0], y: hand[1] - 4, r: 205, dir, open: 1, glow: 0.3, thick: 1.6 });
  M.fanHand(P, { x: hand[0], y: hand[1], k: 0.86, a: 0.55 + sweep * 0.9 });
}

// ---- him: the mark on his crane, then blown away down the trench -----------------------------------------------------------------
const HIM = [-10, 58.6, 18];
function mark(F, v, t) {
  const c = stand(F, v, HIM, { ax: 640, foot: 700, px: 420, m: 4.6 });
  if (c.z < 3) return;
  F.cels((P) => {
    P.fill(oval(640, 470, 260, 330), { col: [0.2, 0.2, 0.34], add: 1, soft: 200, a1: 0.8, wob: 0 });
    Foe.foe(lit(P, [0.78, 0.76, 0.9]), { t: twos(t), pose: "ready", mood: "roar", x: 640, y: 700, h: 420, yaw: 0.1, wind: 3 });
  }, c);
}
function thrown(F, v, t) {
  const u = ramp(10.035, 10.36, t);
  if (u <= 0 || u >= 1) return;
  const { f, r, u: up, lens } = basis(v), D = mix(5.6, 66, u ** 1.8);
  const sx = mix(940, 760, outCubic(u)), sy = mix(330, 390, u) - 90 * Math.sin(Math.PI * u);
  const a = ((sx - 640) * D) / (360 * lens), b = ((360 - sy) * D) / (360 * lens);
  const p = v.eye.map((e, i) => e + f[i] * D + r[i] * a + up[i] * b);
  const c = stand(F, v, p, { ax: 640, foot: 490, px: 420, m: 4 });
  // the wake of the blow, from her side of the picture to him
  F.cels((P) => {
    for (let i = 0; i < 9; i++) {
      const k = hash(i + 7) - 0.5, from = [sx - 560 + 260 * k, sy + 330 - 90 * k], mid = [mix(from[0], sx, 0.55) + 60 * k, mix(from[1], sy, 0.55) - 40];
      P.line([from, mid, [sx + 80 * k, sy + 46 * k]], [0, 16 - i, 2], i % 3 ? "#f8f5f0" : VM, { a1: 0.9 * (1 - u), wob: 1 });
    }
  });
  const th = -0.4 - 5.2 * u, cs = Math.cos(th), sn = Math.sin(th);
  const tumble = (Q) => Q.with((x, y) => [640 + (x - 640) * cs - (y - 490) * sn, 490 + (x - 640) * sn + (y - 490) * cs], () => Foe.foe(Q, { t: twos(t), pose: "air", mood: "stunned", beat: "brace", x: 640, y: 700, h: 420, yaw: -0.45, sword: { x: 800, y: 420, a: -0.5, len: 330 } }));
  F.cels((P) => { tumble(halo(P, "#f7f5f8", 9)); tumble(P); }, c);
  if (u > 0.82) { const w = (u - 0.82) / 0.18; F.cels((P) => { for (let i = 0; i < 12; i++) { const g = -2.9 + i * 0.25; P.line([[sx, sy + 10], [sx + Math.cos(g) * 130 * w * (0.6 + hash(i)), sy + Math.sin(g) * 150 * w * (0.6 + hash(i))]], [14 * (1 - w), 0], "#f8f5f0", { wob: 1 }); } }); }
}
// she follows her own stroke down: past the lens, onto a jib over the parted sea, stands before what rises, and goes up with it
function leap(F, t) {
  const fall = ramp(10.27, 10.54, t), out = inCubic(ramp(10.98, 11.11, t)), rise_ = outCubic(ramp(10.3, 10.54, t));
  const up = outCubic(ramp(10.99, 11.2, t)), gone = inCubic(ramp(11.3, 11.43, t));
  if (t < 10.3 || gone >= 1) return;
  const d = twos(t), k = outCubic(fall), land = Math.max(0, t - 10.54), hold = smooth(10.54, 11.0, t);
  const X = mix(120, 318, k) - 30 * up - 720 * gone, Y = mix(1180, 668, k) - 150 * Math.sin(Math.PI * fall) - 75 * up - 40 * ramp(11.2, 11.43, t), Z = mix(1.28, 0.6, k) + 0.09 * hold - 0.17 * up;
  const jy = 668 + 420 * (1 - rise_) + 1250 * out;
  F.cels((P) => { // the jib's end, reaching in from the left
    const x1 = 540, chord = (y0, y1, w) => P.line([[-80, y0, 1], [x1, y1, 1]], [w, w], INKC, { wob: 0.3 });
    for (let i = 0; i < 12; i++) P.line([[-60 + i * 52, jy + (i % 2 ? 6 : 58), 1], [-60 + (i + 1) * 52, jy + (i % 2 ? 58 : 6), 1]], [11, 11], INKC, { wob: 0.3 });
    chord(jy + 4, jy + 10, 22); chord(jy + 62, jy + 62, 16);
    P.line([[-80, jy - 2, 1], [x1, jy + 4, 1]], [9, 9], VM, { wob: 0.3 });
    P.line([[-80, jy - 8, 1], [x1, jy - 2, 1]], [3, 3], "#f7f5f8", { wob: 0.3 });
    P.line([[x1, jy - 12, 1], [x1, jy + 72, 1]], [20, 20], INKC, { wob: 0.3 });
  });
  const cam = { x: 640, y: 700, zoom: Z, sx: X - 640, sy: Y - 360, roll: -0.5 * (1 - k) - 0.3 * up };
  const squash = 0.11 * Math.exp(-land * 13) * Math.cos(land * 30) * (t >= 10.54 ? 1 : 0);
  const draw = (Q) => Q.with((x, y) => [640 + (x - 640) * (1 + squash), 700 + (y - 700) * (1 - squash)], () => back(Q, d, 1, "#fff0d6"));
  F.cels((P) => {
    // the wind that carries her up
    if (up > 0) for (let i = 0; i < 8; i++) { const o = (hash(i + 13) - 0.5) * 460, l = (240 + 500 * hash(i + 5)) * up; P.line([[640 + o * 0.6, 640], [640 + o, 700 + l * 0.5], [640 + o * 1.25, 720 + l]], [12, 7, 0], i % 3 ? "#f8f5f0" : VM, { a1: 0.9, wob: 1 }); }
    // the wind she rides, trailing back to where she came from
    if (fall < 1) for (let i = 0; i < 6; i++) { const o = (hash(i + 3) - 0.5) * 420; P.line([[640 + o, 380], [520 + o * 1.4 - 300 * k, 760 + 120 * hash(i)], [300 + o * 2 - 500 * k, 1100]], [13, 7, 0], i % 3 ? "#f8f5f0" : VM, { a1: 0.9 * (1 - fall), wob: 1 }); }
    draw(halo(P, INKC, 9));
    draw(P);
  }, cam);
  if (land > 0 && land < 0.3) F.cels((P) => burst(P, land, X, jy, 18, 420, "#f8f5ef", 77));
}
// gulls of folded paper round the head of it: the only thing that says how big it is
function birds(F, v, t) {
  if (t < 10.55 || t > 12.02) return;
  F.cels((P) => {
    for (let i = 0; i < 22; i++) {
      const a = hash(i + 5) * 6.283 + t * (0.5 + 0.5 * hash(i)), R = 30 + 30 * hash(i + 2);
      const q = at(v, [TOWER.x + R * Math.cos(a), 66 + 92 * hash(i + 9) + 4 * Math.sin(t * 3 + i), TOWER.z + R * Math.sin(a) * 0.8 - 10]);
      if (q.z < 20) continue;
      const s = Math.min(16, q.k * 1.5), f = s * 0.7 * Math.sin(t * 13 + i * 2);
      P.line([[q.x - s, q.y - f], [q.x, q.y + s * 0.2], [q.x + s, q.y - f]], [0, s * 0.42, 0], Math.sin(a) > 0.2 ? "#f8f5f0" : INKC, { wob: 0 });
    }
  });
}
// scraps of the torn cloud drifting down, the film's paper
function scraps(P, t) {
  const u = ramp(10.45, 10.75, t) * (1 - ramp(11.9, 12.2, t));
  if (u <= 0) return;
  for (let i = 0; i < 40; i++) {
    const near = i % 9 === 0, sp = near ? 170 : 50 + 70 * hash(i + 2), a = hash(i + 8) * 6.283 + t * (3 + 3 * hash(i)), r = (near ? 22 : 4 + 8 * hash(i + 5)) * u;
    const x = (((hash(i + 1) * 1500 - (t - 10.5) * sp * 1.4) % 1500) + 1500) % 1500 - 110, y = ((hash(i + 3) * 820 + (t - 10.5) * sp) % 820) - 60, f = Math.cos(t * 9 + i);
    P.fill([[x + r * Math.cos(a), y + r * Math.sin(a), 1], [x - r * 0.7 * f * Math.sin(a), y + r * 0.7 * f * Math.cos(a), 1], [x - r * Math.cos(a), y - r * Math.sin(a), 1], [x + r * 0.7 * f * Math.sin(a), y - r * 0.7 * f * Math.cos(a), 1]], { col: i % 7 === 0 ? VM : f > 0 ? "#f8f5ef" : "#a9a3b4", ink: INKC, inkW: 1.8, wob: 0 });
  }
}

// the blow in two drawings, on ones: ink on paper (her, the fan, the arc it cuts), then black with the one line that opens
function impact(F, n, d) {
  const paper = "#f7f5f8", ink = "#07060a";
  F.begin();
  F.cels((P) => {
    P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: n === 1 ? paper : ink, wob: 0 });
    const focus = n === 1 ? [640, 300] : [810, 330];
    for (let i = 0; i < 90; i++) { const th = hash(i + n * 31) * 6.283, r = (n === 1 ? 430 : 230) + 200 * hash(i + 9); P.line([[focus[0] + Math.cos(th) * r, focus[1] + Math.sin(th) * r * 0.7], [focus[0] + Math.cos(th) * 1150, focus[1] + Math.sin(th) * 800]], [0, 2 + 17 * hash(i + 4)], n === 1 ? ink : paper, { wob: 0 }); }
    const arc = (cx, cy, r0, r1, a0, a1) => {
      const q = Array.from({ length: 17 }, (_, i) => a0 + ((a1 - a0) * i) / 16);
      return [...q.map((a) => [cx + r1 * Math.cos(a), cy + r1 * Math.sin(a)]), ...q.map((a, i) => { const r = r1 - (r1 - r0) * Math.sin((Math.PI * i) / 16) ** 0.8; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }).reverse()];
    };
    if (n === 1) {
      P.fill(arc(410, 640, 400, 650, -1.66, 0.3), { col: VM, ink, inkW: 9, wob: 1.2 });
      P.line(Array.from({ length: 17 }, (_, i) => { const a = -1.75 + 0.135 * i; return [410 + 700 * Math.cos(a), 640 + 700 * Math.sin(a)]; }), [0, 30, 0], ink, { wob: 0.6 });
    } else {
      // heaven and sea parted: one white wound from top to bottom
      P.fill([[810, -60, 1], [834, 190], [884, 330, 1], [838, 440], [822, 780, 1], [798, 780, 1], [782, 440], [736, 330, 1], [786, 190]], { col: paper, ink: VM, inkW: 26, wob: 0.8 });
      P.fill(arc(810, 560, 220, 420, -2.9, -0.24), { col: VM, ink: paper, inkW: 8, wob: 0.8 });
    }
  });
  F.cels((P) => {
    if (n !== 1) return back(solidInk(P, paper), d, 1, paper);
    back(halo(P, paper, 17), d, 1, paper);
    back(twoTone(P), d, 1, paper);
  }, { x: 640, y: 420, zoom: n === 1 ? 1.02 : 0.82, sx: n === 1 ? -300 : -330, sy: n === 1 ? 46 : 90 });
}

// ---- the shot ----------------------------------------------------------------------------------------------------------------------
const BOLTS = [9.46, 9.71];
export function world(F, t, v, s) {
  const { f, r, u, lens } = basis(v);
  F.g.draw(F.air.FLIGHT, F.world, { uT: t, uCam: [0, 0, 1], uEye: v.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uJolt: F.jolt, uHole: s.hole, uLit: s.lit, uFlash: s.flash, uOpen: s.open, uRise: s.rise, uBoil: s.boil, uFront: s.front, uWall: s.wall, uSun: s.sun, uSunR: s.sunR, uBanner: s.banner, uWet: s.wet, uCres: s.cres });
  F.g.draw(F.air.PEN, F.paint, { uT: t, uCam: [0, 0, 1], uTex: F.world, uRain: s.rain, uAt: s.aim, uRays: s.rays, uFall: s.fall ?? t, uBead: s.bead ?? 0 });
}
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const BESIDE = unit([-0.085, 0.41, 0.86]); // where the sun ends up
// what stands behind the stack shot until the stack comes down: this shot's last sky and city, without its tower
export function vista(F, t) {
  const v = view(12.25), sunAt = at(v, v.eye.map((e, i) => e + 1000 * BESIDE[i]));
  world(F, t, v, { hole: 1, lit: 1500, flash: 0, open: 0, rise: 0, boil: 0, wet: 0, front: 320, wall: 8.75, sun: BESIDE, sunR: 0.085, banner: 0, cres: [0, 0, 0, 0], rain: [0, 0], aim: [640, 360], rays: [sunAt.x, sunAt.y, 0.6] });
}
// cast: the stack shot's own drawings of her, so that the last drawing here is its first
export function flight(F, t, cast) {
  const v = view(t), d = twos(t);
  const flash = BOLTS.reduce((s, b) => s + (t >= b - 1e-6 && t < b + 0.22 ? Math.exp(-(t - b) * 13) * (Math.floor((t - b) * 24 + 0.01) === 1 ? 0.25 : 1) : 0), 0);
  if (t >= BLOW - 1e-6 && t < 10.035) { impact(F, t < 9.99 ? 1 : 2, d); return { bloom: 0, vig: 0, grain: 0.05 }; }
  // the sun comes up as the tower does, then slides to stand beside it for her
  const up = smooth(10.15, 10.7, t), side = smooth(11.15, 11.66, t);
  const sun = unit([mix(-0.23, -0.085, side), mix(mix(0.2, 0.7, up), 0.41, side), 0.86]), sunR = mix(0.42, 0.085, side);
  const front = t < 10.0 ? -100 : t < 10.44 ? mix(10, 150, ramp(10.0, 10.44, t)) : mix(150, 320, ramp(10.44, 10.8, t));
  const c = ramp(9.99, 10.46, t), cz = mix(8, 140, c);
  const aim = at(v, v.to), sunAt = at(v, v.eye.map((e, i) => e + 1000 * sun[i]));
  const hole = outCubic(ramp(10.03, 10.6, t));
  world(F, t, v, {
    hole, lit: 1500 * ramp(10.08, 11.0, t) ** 1.4, flash, open: smooth(11.55, 11.95, t),
    rise: outCubic(ramp(10.3, 11.02, t)), boil: smooth(10.3, 10.46, t) * (1 - smooth(10.85, 11.35, t)), wet: 1 - smooth(10.9, 11.45, t),
    front, wall: 25 * smooth(10.03, 10.2, t) * (1 - 0.65 * smooth(11.1, 11.7, t)), sun, sunR, banner: outBack(ramp(11.38, 11.64, t)),
    cres: c > 0 && c < 1 ? [axisX(cz), mix(58, 19, outCubic(c)), cz, mix(7, 54, c ** 0.7)] : [0, 0, 0, 0],
    rain: [(1 - ramp(10.2, 10.6, t)) * (1 - 0.35 * ramp(10.03, 10.2, t)), ramp(9.96, 10.08, t)], aim: [aim.x, aim.y],
    fall: t < BLOW ? Math.min(t, 9.79) + 0.12 * Math.max(0, t - 9.79) : t, bead: t < BLOW ? smooth(9.76, 9.84, t) : 0,
    rays: [sunAt.x, sunAt.y, sunAt.z > 0 ? clamp01(hole * 2) * mix(1, 0.6, side) : 0],
  });
  birds(F, v, t);
  if (t < BLOW) mark(F, v, t);
  // her, from behind: the fist is what is stood in the world
  const fist = stand(F, v, [-0.62, 62.2, 0], { ax: 852, foot: 34, px: 700, m: 2.3 });
  if (t < 10.1 && fist.z > 0.55) {
    const sweep = t < BLOW ? 0 : 1, draw_ = ramp(9.62, 9.92, d);
    const bend = act(t, { x: 640, foot: 700, top: 0, keys: [[9.4, 0, 0, 0], [9.6, -0.025, 0.02, 0], [9.75, -0.05, 0.035, 0], [9.97, 0.07, 0.01, 0]], snap: 4, breath: 0.6 });
    const storm = flash > 0.2 ? [1.05, 1.05, 1.12] : [0.82, 0.8, 0.95];
    F.cels((P) => {
      // the city's light under her, so that the black fall has an edge
      P.fill(oval(640, 330, 250, 380), { col: flash > 0.2 ? [0.4, 0.4, 0.56] : [0.17, 0.17, 0.28], add: 1, soft: 210, a1: 0.8, wob: 0 });
      P.fill(oval(650, 704, 190, 26), { col: INKC, a1: 0.7, soft: 12, wob: 0 });
      P.with((x, y) => [x - 14 * draw_ * (1 - sweep), y], () => P.with(bend, () => back(lit(P, storm), d, sweep, flash > 0.2 ? "#ffffff" : "#d6d8ee")));
    }, fist);
  }
  if (t >= 9.76 && t < BLOW) { // she draws it in
    const u = ramp(9.76, 9.94, t), x = 640 + fist.sx, y = 360 + fist.sy - 90 * fist.zoom;
    F.cels((P) => {
      for (let i = 0; i < 26; i++) {
        const a = hash(i + 41) * 6.283, p = (hash(i + 9) + d * 4.2) % 1, r = mix(620, 190, p), l = 50 + 190 * p;
        P.line([[x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l) * 0.8], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8]], [0, 2 + 9 * u * p, 0], i % 4 ? "#f8f5f0" : VM, { a1: u, wob: 0.3 });
      }
    });
  }
  thrown(F, v, t);
  leap(F, t);
  // her, facing us, when the camera has come back past her: she walks into the stack shot's own place
  if (t > 11.39) {
    const in_ = outCubic(ramp(11.38, 11.52, t)), k = smooth(11.66, 12.02, t);
    const a = stand(F, view(Math.max(t, 11.66)), PERCH, { ax: 300, foot: 700, px: 520, m: 2.3 }), b = { ...stackCam(t), sx: F.jolt[0], sy: F.jolt[1] };
    const her = Object.fromEntries(["x", "y", "zoom", "roll", "sx", "sy"].map((n) => [n, mix(n === "x" ? a.x : a[n], b[n] ?? a[n], k)]));
    her.sx -= 620 * (1 - in_); her.sy += 40 * (1 - in_);
    F.cels((P) => {
      P.fill(oval(310, 420, 250, 330), { col: INKC, soft: 210, a1: 0.5, wob: 0 });
      P.fill(oval(300, 702, 150, 18), { col: INKC, a1: 0.65, soft: 7, wob: 0 });
      cast.herself(halo(P, INKC, 7), { glow: 0 });
      cast.herself(P, { glow: 0.9, rim: "#fff2dc" });
    }, her);
  }
  F.cels((P) => scraps(P, t));
  const rush = ramp(10.04, 10.16, t) * (1 - ramp(10.55, 10.85, t)), back_ = ramp(11.2, 11.4, t) * (1 - ramp(11.5, 11.66, t));
  return { bloom: 0.42, vig: 0.32, sat: 1.04, zoomBlur: 0.02 * rush + 0.014 * back_, zoomAt: [aim.x / 1280, 1 - aim.y / 720], bars: 0.1 * (1 - ramp(9.4, 9.56, t)) };
}
const clamp01 = (x) => Math.max(0, Math.min(1, x));

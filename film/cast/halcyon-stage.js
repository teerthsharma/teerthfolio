// HALCYON's stage for the one grand move, 11.0 to 13.3: the ring of pillars in its empty sky as a real place, the twenty-three as
// solids hung in it, and the lens that runs their line and swings under the arch they make.
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { clamp, smooth } from "../fx.js";

export const LOCK = 12.45, ZH = -11;             // the arch locks; how far down the line the seal ends
const R = 12, CY = -0.8, CX = 0.58, AZ = ZH - 11; // the arch: radius and centre; it stands past the ring's far edge, out of the cloud

// when the touch reaches stone i: slow enough at first to be followed, then it tears away down the line
export const lit_at = (i) => 11.16 + 0.82 * (i / 22) ** 0.6;
// where stone i is: on one ruled line that climbs away to the sun, then thrown into the arch (the far end leaves first)
export const lineAt = (i) => [0.92 + 0.05 * i, 1.42 + 0.11 * i, -0.3 - 0.95 * i];
export function stoneAt(i, t) {
  const m = clamp((t - 12.02) / 0.43), g = smooth(0, 1, m * 1.6 - (1 - i / 22) * 0.6), a = (Math.PI * i) / 22, A = lineAt(i), B = [CX + R * Math.cos(a), CY + R * Math.sin(a), AZ];
  return [mix(A[0], B[0], g), mix(A[1], B[1], g) + 2.5 * Math.sin(Math.PI * g), mix(A[2], B[2], g)];
}
// a stone of the standing arch: its place, the way it points and its size
export function archAt(i) { const a = (Math.PI * i) / 22; return { c: stoneAt(i, LOCK + 0.1), u: [Math.cos(a), Math.sin(a)], r: 0.19 * (i % 2 ? 1.3 : 0.76) * 5.2 * (i === 11 ? 1.2 : 1) }; }
// she leaps along the line
export function her(t) { const z = ZH * smooth(11.16, 12.08, t); return [-0.0526 * z, 0.66 * Math.sin(Math.PI * clamp((t - 11.14) / 0.94)), z]; }

// ---- the lens rides with her: [time, [eye x, eye height, eye z from her], [looked at, the same], fov, roll]. It starts over her
// shoulder of the line, dives under it to the other side, then drops to the floor and looks up. Monotone cubic through the keys
const KEYS = [
  [11.0, [3.5, 2.1, 3.9], [0.55, 1.6, -1.8], 49, -0.06],
  [11.17, [1.95, 2.42, 2.95], [0.55, 1.66, -1.4], 55, -0.025],
  [11.5, [1.05, 2.9, 2.65], [0.42, 1.7, -2.2], 61, 0.17],
  [11.8, [-0.7, 2.35, 2.25], [0.45, 1.85, -2.4], 60, -0.13],
  [12.05, [-1.2, 0.6, 2.85], [0.05, 2.2, -3], 67, 0.08],
  [12.45, [0.45, 0.82, 2.72], [0.0, 2.4, -3], 71, -0.04],
  [12.85, [-0.35, 0.7, 2.95], [0.0, 2.48, -3], 70, -0.004],
  [13.08, [-0.64, 0.82, 2.86], [0.0, 2.54, -3], 71, 0.026],
  [13.17, [-0.5, 0.94, 2.74], [0.0, 2.5, -3], 70, 0.022],
  [13.3, [-0.07, 1.34, 1.3], [0.0, 1.47, 0], 34, 0.02],
];
function spline(t, get) {
  const n = KEYS.length, T = KEYS.map((k) => k[0]), V = KEYS.map(get);
  const slope = (i) => (V[i + 1] - V[i]) / (T[i + 1] - T[i]);
  const m = (i) => { if (i === 0) return slope(0) * 0.3; if (i === n - 1) return slope(n - 2) * 1.4; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (i < n - 2 && t >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = clamp((t - T[i]) / h), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m(i + 1);
}
export function lens(t) {
  const [x, , z] = her(t), eye = [0, 1, 2].map((j) => spline(t, (k) => k[1][j])), to = [0, 1, 2].map((j) => spline(t, (k) => k[2][j])), a = t - LOCK;
  eye[0] += x; to[0] += x; eye[2] += z; to[2] += z;
  // the hit: the lens snaps wide and the frame is knocked over
  return { eye, to, fov: spline(t, (k) => k[3]) + (a >= 0 ? 7 * Math.exp(-a * 8) : 0), roll: spline(t, (k) => k[4]) - (a >= 0 ? 0.05 * Math.exp(-a * 7) : 0) };
}

// uA: near pass (only the hung stones), the seal's z, seconds since the lock, the seal's x. uB: the sun's beams, its radius
export const PLACE = glsl`
#define STEPS 190
const vec3 SUN = vec3(0., .158, -.987), KEY = vec3(-.55, .72, .42);
const vec3 MID = vec3(0, 0, -8.); const float RR = 12., LOCK = 12.45, AR = 12., AY = -.8, AX = .58, AZ = -22.;
vec3 gC[23], gU[23]; float gR[23], gT[23], gF[23], gM[23]; bool gOk = false;
vec3 gLo = vec3(1e3), gHi = vec3(-1e3); // the box round all of them, so that a ray elsewhere pays nothing
void stones() {
  if (gOk) return; gOk = true;
  float m = clamp((uT - 12.02) / .43, 0., 1.);
  for (int i = 0; i < 23; i++) {
    float f = float(i), age = uT - (11.16 + .82 * pow(f / 22., .6));
    float g = smoothstep(0., 1., m * 1.6 - (1. - f / 22.) * .6), a = 3.14159265 * f / 22.;
    vec3 A = vec3(.92 + .05 * f, 1.42 + .11 * f, -.3 - .95 * f), B = vec3(AX + AR * cos(a), AY + AR * sin(a), AZ);
    vec3 c = mix(A, B, g); c.y += 2.5 * sin(3.14159265 * g);
    if (age < 0.) c.y += .015 * sin(uT * 3. + f);
    gC[i] = c; gT[i] = step(0., age); gM[i] = g;
    gF[i] = age < 0. ? 0. : exp(-age * 16.) + (uT >= LOCK ? .9 * exp(-(uT - LOCK) * 7.) : 0.);
    // and once it stands, one light runs over the arch from her first touch to the last
    float run = (f - (uT - 12.64) * 48.) / 1.8; gF[i] += uT > 12.64 ? .9 * exp(-run * run) : 0.;
    gU[i] = normalize(mix(vec3(.16, 1., .08), vec3(cos(a), sin(a), 0.), g));
    gR[i] = .19 * (mod(f, 2.) < .5 ? mix(.84, .76, g) : mix(1.16, 1.3, g)) * (1. + 4.2 * g) * (i == 11 ? 1. + .2 * g : 1.) * (1. + .4 * min(gF[i], 1.) * (1. - g * .7));
    gLo = min(gLo, c - gR[i] * 2.3); gHi = max(gHi, c + gR[i] * 2.3);
  }
}
// the stone's own frame: y along its axis, turning slowly
vec3 own(vec3 d, int i) {
  vec3 u = gU[i], v = normalize(cross(u, vec3(.12, .05, 1.))), q = vec3(dot(d, v), dot(d, u), dot(d, cross(u, v)));
  q.xz = rot(float(i) * 1.7 + uT * (.6 + 1.2 * gT[i])) * q.xz;
  return q;
}
float shard(vec3 q, float r) { // a six sided crystal, pointed at both ends
  float hx = max(abs(q.x) * .866 + abs(q.z) * .5, abs(q.z));
  return max(hx - r * .66, (hx + (abs(q.y) - r * .95) * .62 - r * .66) / 1.18);
}
float stoneD(vec3 p, int i) {
  vec3 d = p - gC[i]; float r = gR[i], f = float(i), b = length(d) - r * 2.3;
  if (b > .15) return b;
  vec3 q = own(d, i);
  if (gT[i] > .5) { // one long crystal and two splinters grown from its side; standing in the arch it draws itself out, alone and slim
    float w = 1. + .32 * gM[i], c = shard(q * vec3(w, 1, w), r) / w, side = f * 2.4, sp = 1. - smoothstep(0., .5, gM[i]);
    if (sp <= 0.) return c;
    vec3 a = q - vec3(cos(side), -.5, sin(side)) * r * .7; a.xy = rot(cos(side) * .75) * a.xy; a.yz = rot(-sin(side) * .75) * a.yz;
    vec3 e = q - vec3(-cos(side + .9), .15, -sin(side + .9)) * r * .72; e.xy = rot(-cos(side + .9) * .6) * e.xy; e.yz = rot(sin(side + .9) * .6) * e.yz;
    return min(c, min(shard(a, r * .56 * sp), shard(e, r * .4 * sp)));
  }
  return (shard(q * vec3(.86, 1.08, .86), r) + .16 * r * (noise3(q / r * 2.1 + f) - .5)) * .8;
}
// a broken column standing on base, h tall
float pillar(vec3 p, vec3 base, float h, float r, float seed) {
  vec3 q = p - base;
  float b = length(vec2(length(q.xz), max(0., abs(q.y - h * .5) - h * .5 - .6))) - r * 2.2;
  if (b > .3) return b;
  vec2 x = rot(seed) * q.xz;
  float hx = max(abs(x.x) * .866 + abs(x.y) * .5, abs(x.y)), taper = r * (1. - .16 * clamp(q.y / h, 0., 1.));
  float shaft = max(hx - taper + .035 * step(.66, fract(atan(x.y, x.x) * 1.91)), -q.y);
  shaft = max(shaft, (q.y - h - dot(q.xz, vec2(sin(seed * 3.), cos(seed * 3.))) * .9 - .7 * abs(fract(x.x * 1.3 + seed) - .5)) * .6);
  float foot = min(box(q - vec3(0, .15, 0), vec3(r * 1.45, .15, r * 1.45), .03), box(q - vec3(0, .4, 0), vec3(r * 1.2, .11, r * 1.2), .03));
  return min(min(shaft, foot), max(hx - taper - .08, abs(q.y - h * .66) - .08));
}
// material: 1 the floor and its rock, 3 columns, 4 far islands, 10 + i the stones
vec2 all_(vec3 p) {
  stones();
  vec2 r = vec2(1e5, 0);
  float bx = length(max(max(gLo - p, p - gHi), 0.));
  if (bx > .2) r = vec2(bx, 0.);
  else for (int i = 0; i < 23; i++) { float d = stoneD(p, i); if (d < r.x) r = vec2(d, 10. + float(i)); }
  if (uA.x > .5) return r;
  vec3 q = p - MID; float R = length(q.xz);
  float d = min(max(R - RR, abs(q.y + .55) - .55), max(abs(R - RR + .3) - .3, abs(q.y - .02) - .1));
  if (q.y < -.9) {
    float a = atan(q.z, q.x), jag = 2.2 * abs(fract(a * 2.55) - .5) + 1.1 * abs(fract(a * 5.73 + .3) - .5);
    d = min(d, max((R - (RR - .5) * clamp(1. + (q.y + 1.) / 10., 0., 1.) + jag) * .55, max(q.y + .9, -q.y - 11.)));
  }
  if (d < r.x) r = vec2(d, 1.);
  // the columns round the rim
  float sec = 6.2831853 / 13., an = atan(q.x, q.z), j0 = floor(an / sec + .5), c = 1e5;
  if (R > RR - 3.5) for (float k = -1.; k <= 1.; k++) {
    float j = j0 + k, jj = mod(j, 13.), h = hash(vec2(jj, 3.));
    vec3 o = MID + vec3(sin(j * sec), 0, cos(j * sec)) * (RR - 1.1);
    if (o.z > -2.) continue; // nothing between the lens and her first touch
    c = min(c, pillar(p, o, o.z < -9. ? 1.4 + 2.4 * h : 2.2 + 5.5 * h * h, .42 + .24 * hash(vec2(jj, 9.)), jj));
  } else c = RR - 3.2 - R;
  // two broken rows beside the line, to run past
  for (float s = -1.; s <= 1.; s += 2.) {
    float x0 = s < 0. ? -4.8 : 6.2, z0 = s < 0. ? -.6 : -2.4, n = clamp(floor((z0 - p.z) / 3.9 + .5), 0., 3.);
    for (float k = -1.; k <= 1.; k++) {
      float m = n + k; if (m < 0. || m > 3.) continue;
      float h = hash(vec2(m, s + 5.));
      c = min(c, pillar(p, vec3(x0 + .5 * sin(m * 4. + s), 0, z0 - 3.9 * m), 1.1 + 2.3 * h, .3 + .16 * hash(vec2(m, s + 8.)), m + s * 3.));
    }
  }
  if (c < r.x) r = vec2(c, 3.);
  // islands of broken stone, smaller and smaller to the edge of the sky
  for (int i = 0; i < 11; i++) {
    float f = float(i), a = f * 2.399963 + 2.3, D = 27. + 6.5 * f;
    vec3 o = MID + vec3(sin(a) * D, -6. + 12. * fract(f * .381 + .2), cos(a) * D);
    float b = length(p - o - vec3(0, 1.5, 0)) - 9.;
    if (b > .5) { if (b < r.x) r = vec2(b, 4.); continue; }
    vec3 v = p - o; float rs = 2.4 + 2.4 * fract(f * .77);
    float e = max((length(v.xz) - rs * clamp(1. + v.y / (rs * 1.6), 0., 1.) + .9 * abs(fract(atan(v.z, v.x) * 1.9 + f) - .5)) * .55, max(v.y, -v.y - rs * 1.7));
    e = min(e, min(pillar(p, o + vec3(.7, 0, .3), 3. + 3.5 * fract(f * .23), .55, f), pillar(p, o + vec3(-1.1, 0, -.5), 1.6 + 2. * fract(f * .53), .45, f + 2.)));
    if (e < r.x) r = vec2(e, 4.);
  }
  return r;
}
float map(vec3 p) { return all_(p).x; }

float hatch(float a) { return step(.6, fract((gl_FragCoord.x * cos(a) + gl_FragCoord.y * sin(a)) / 15. + .4 * noise(gl_FragCoord.xy * .025))); }
float near_(float d, float w, float px) { return 1. - smoothstep(w - px, w + px, abs(d)); }
// rose light the lit stones throw on what is round them: 0..1
float glowAt(vec3 p, vec3 n) {
  float v = 0.;
  for (int i = 0; i < 23; i++) {
    if (gT[i] < .5) continue;
    vec3 d = gC[i] - p; float l = length(d);
    v = max(v, (1. - l / (1.9 + 1.2 * min(gF[i], 1.))) * step(-.1, dot(n, d) / l));
  }
  return clamp(v, 0., 1.);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec2 hit = all_(p); float m = hit.y;
  float key = dot(n, KEY), graze = 1. + dot(n, rd), rim = step(.56, graze) * step(-.3, dot(n, SUN));
  float ink = 1. - .65 * smoothstep(18., 70., t);
  vec3 c;
  if (m >= 10.) {
    int i = int(m - 10. + .5);
    vec3 nl = own(n, i), q = own(p - gC[i], i);
    float face = hash(vec2(floor(atan(nl.z, nl.x) * .955 + 3.), floor(nl.y * 1.6 + 2.4)) + float(i)); // bins centred on the faces
    float v = key * .55 + (face - .5) * 1.2 + .25 * dot(n, -rd);
    if (gT[i] > .5) {
      // every face its own flat tone: the light picks the family, the facet picks inside it; warmer the higher it hangs
      float hh = clamp(gC[i].y / 11., 0., 1.);
      c = v > .64 ? vec3(1., .88, .93) : v > .2 ? mix(vec3(1., .33, .66), vec3(1., .56, .52), hh) : v > -.16 ? mix(vec3(.64, .04, .5), vec3(.86, .14, .5), hh) : mix(vec3(.22, .015, .33), vec3(.38, .04, .42), hh);
      // a pane of light slanting across it, and a dark heart
      c = mix(c, vec3(1.18, 1.04, 1.12), step(abs(fract(dot(p - gC[i], vec3(2.3, 3.1, 1.7)) / (gR[i] * 7.) + face) - .5), .05) * step(-.05, v));
      c = mix(c, c * vec3(.62, .34, .72), step(length(q.xz), gR[i] * .34) * step(abs(q.y), gR[i] * .8) * step(v, .5));
      c = mix(c, vec3(1.3, 1.02, .72), step(.76, graze) * step(-.55, dot(n, SUN)));
      // the flash scales every face alike, so the cut of the stone stays in it
      c *= 1. + .2 * clamp(gF[i] * 1.5 - .3, 0., 1.);
    } else {
      c = v > .5 ? vec3(.55, .31, .7) : v > .02 ? vec3(.29, .12, .45) : v > -.42 ? vec3(.17, .055, .31) : vec3(.085, .02, .17);
      c = mix(c, c * .66, hatch(.8) * step(v, .05));
      c = mix(c, vec3(1.18, .64, .86), step(.46, graze));
    }
    return vec4(c, 1.);
  }
  float sh = key > 0. ? shadow(p + n * .03, KEY, 26.) : 0.;
  float px = t / (360. * uLens);
  if (m < 2.) {
    vec3 q = p - MID; float R = length(q.xz), an = atan(q.x, q.z);
    if (n.y > .7 && p.y > -.2) {
      c = mix(vec3(.2, .09, .34), vec3(.34, .18, .48), step(.52, fbm(p.xz * .23 + 3.)));
      c = mix(c, vec3(.47, .27, .58), smoothstep(5., -11., q.z) * step(.45, noise(p.xz * .6)));
      float w = max(.045, px * 1.6);
      for (int k = 0; k < 3; k++) { float rr = k == 0 ? 10.6 : k == 1 ? 7.4 : 3.6; c = mix(c, vec3(.11, .04, .2), near_(R - rr, w, px)); c = mix(c, vec3(.9, .58, .82), .4 * near_(R - rr + w * 2.6, w * .55, px)); }
      float spoke = abs(fract(an / 6.2831853 * 16.) - .5) / 16. * 6.2831853 * R;
      c = mix(c, vec3(.11, .04, .2), near_(spoke, w, px) * step(3.6, R) * step(R, 7.4 + 3.2 * step(.5, hash(vec2(floor(an / 6.2831853 * 16.), 1.)))));
      // a paved way along the line, its joints running past
      float way = step(abs(p.x - .5), 1.9) * step(-19., p.z) * step(p.z, 3.2);
      c = mix(c, c * 1.18, way);
      c = mix(c, vec3(.09, .03, .17), max(near_(abs(p.x - .5) - 1.9, w * 1.4, px), near_(fract(p.z / 1.15) - .5, w / 1.15, px / 1.15) * way));
      c = mix(c, vec3(.85, .52, .8), .7 * near_(abs(p.x - .5) - 1.9 + w * 3., w * .6, px));
      // the lit stones pool rose light under them
      float g = glowAt(p, n);
      c = mix(c, vec3(.82, .3, .62), .5 * step(.22, g) * (.55 + .45 * hatch(-.5)));
      c = mix(c, vec3(1.05, .52, .8), .5 * step(.42, g));
      // the standing arch lays its own light along the far stone
      float far_ = 1. - smoothstep(5., 15., length((p.xz - vec2(AX, AZ)) * vec2(.6, 1.)));
      c = mix(c, vec3(.84, .3, .66), uB.x * (.34 * step(.12, far_) * (.4 + .6 * hatch(-.5)) + .24 * step(.45, far_)));
      // under the seal's feet
      vec2 e = p.xz - vec2(uA.w, uA.y);
      c = mix(c, vec3(.07, .02, .14), .7 * (1. - smoothstep(.38, .5, length(e * vec2(1., 1.5)))));
      float a = uA.z - .06;
      if (a > 0.) {
        float rr = length(e), wr = .5 + 11. * (1. - pow(1. - clamp(a * 1.1, 0., 1.), 3.)), wd = .2 * (1. - smoothstep(.3, .9, a));
        c = mix(c, vec3(1., .42, .72), near_(rr - wr + wd, wd * 1.8, px) * step(.01, wd));
        c = mix(c, vec3(1.7, 1.55, 1.65), near_(rr - wr, wd * .55, px) * step(.01, wd));
      }
      c = mix(c, vec3(.1, .035, .2), (1. - sh) * .66);
      if (R > RR - .65) c = mix(vec3(.62, .36, .68), vec3(.95, .66, .86), sh);
    } else {
      c = key > .2 && sh > 0. ? vec3(.36, .2, .52) : key > -.3 ? vec3(.22, .1, .36) : vec3(.11, .04, .21);
      c = mix(c, c * .65, step(.7, noise(vec2(an * 40., p.y * .7))));
      c = mix(c, c * .6, near_(fract(p.y * .9 + .2 * noise(vec2(an * 20., 1.))) - .5, .04, px));
      c = mix(c, vec3(1., .66, .84), rim * .8);
    }
    ink *= n.y > .7 ? .35 : 1.;
  } else if (m < 3.5) { // dark against the sky, a rose edge where the sun gets round them
    c = key > .3 && sh > 0. ? vec3(.4, .22, .57) : key > -.25 ? vec3(.26, .12, .42) : vec3(.14, .055, .27);
    c = mix(c, c * .66, hatch(.9) * step(key, -.25));
    c = mix(c, c * .72, step(.72, noise(vec2(atan(n.x, n.z) * 9., p.y * .8))));
    float g = glowAt(p, n);
    c = mix(c, vec3(.7, .28, .6), .5 * step(.14, g));
    c = mix(c, vec3(1.1, .62, .86), .6 * step(.4, g));
    c = mix(c, vec3(1.25, .86, 1.), rim * step(.74, graze));
    ink *= .6;
  } else {
    c = key > .2 ? vec3(.62, .44, .72) : key > -.25 ? vec3(.47, .3, .62) : vec3(.34, .2, .5);
    c = mix(c, vec3(1.1, .76, .9), rim);
  }
  return vec4(c, ink);
}

vec3 skyAt(vec3 rd) {
  float el = rd.y;
  vec3 c = mix(vec3(.94, .47, .66), vec3(.46, .2, .53), smoothstep(.015, .15, el));
  c = mix(c, vec3(.25, .1, .42), smoothstep(.11, .34, el));
  c = mix(c, vec3(.11, .045, .24), smoothstep(.34, .75, el));
  float ang = acos(clamp(dot(rd, SUN), -1., 1.));
  vec3 s = rd - SUN * dot(rd, SUN); float a = atan(s.y, s.x);
  float ray = step(.57, noise(vec2(a * 9., uT * .4)) * .65 + noise(vec2(a * 23., 3.)) * .35);
  vec3 sun = vec3(1., .8, .82);
  c = mix(c, sun, ray * .2 * smoothstep(1.15, .15, ang));
  float beam = step(.6, noise(vec2(a * 13., uT * .7)) * .75 + noise(vec2(a * 31., 7.)) * .25);
  c = mix(c, vec3(1., .66, .76), beam * uB.x * .5 * smoothstep(1.3, .2, ang));
  c = mix(c, sun, .16 * step(ang, uB.y + .16) + .24 * step(ang, uB.y + .065));
  c = mix(c, vec3(1.14, .93, .76), 1. - smoothstep(uB.y - .002, uB.y + .001, ang));
  c = mix(c, vec3(1.15, .9, .82), uB.x * .8 * (1. - smoothstep(.0025, .0045, abs(ang - uB.y - .045))));
  float az = atan(rd.x, -rd.z);
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    vec2 q = vec2(az * (2.4 - .4 * f) + f * 3.1 + uT * .03, el * (13. - 2. * f) - f * 2.);
    float band = exp(-pow((el - (.07 + .15 * f)) / (.045 + .03 * f), 2.));
    float v = fbm(q + .8 * fbm(q * 2.)) * (.52 + .66 * band);
    vec2 q2 = q + vec2(-az * .12, -.22);
    float v2 = fbm(q2 + .8 * fbm(q2 * 2.)) * (.52 + .66 * band);
    float cov = smoothstep(.575, .585, v);
    vec3 cl = mix(vec3(.24 - .04 * f, .1, .38), mix(vec3(1., .62, .76), vec3(.72, .4, .72), f * .5), smoothstep(.0, .014, v - v2));
    c = mix(c, cl, cov * (.92 - .14 * f) * step(0., el + .02));
  }
  if (el < 0.) { // the sea of cloud, far under the ring
    float d = (uEye.y + 17.) / max(-el, 1e-3);
    vec2 w = (uEye.xz + rd.xz * d) * .055 + vec2(uT * .08, 0);
    w += .8 * vec2(noise(w * 1.7), noise(w * 1.7 + 5.));
    vec2 to = normalize(SUN.xz) * .3;
    float h = noise(w) + .55 * noise(w * 2.3) + .25 * noise(w * 5.1), h2 = noise(w + to) + .55 * noise((w + to) * 2.3) + .25 * noise((w + to) * 5.1);
    vec3 sea = h < .8 ? vec3(.2, .08, .36) : vec3(.46, .25, .6);
    if (h > .8 && h - h2 > .05) sea = vec3(1., .72, .86);
    else if (h > 1.08) sea = vec3(.66, .4, .7);
    c = mix(sea, vec3(.86, .46, .66), smoothstep(60., 420., d));
    c = mix(c, vec3(.98, .58, .72), smoothstep(-.018, 0., el));
  }
  return c;
}
vec4 air(vec3 rd, float t) {
  stones();
  vec3 c = vec3(0); float a = 0.;
  if (t > 1e4) { c = skyAt(rd); a = 1.; }
  else { a = .82 * (1. - exp(-max(t - 17., 0.) / 75.)); c = mix(vec3(.66, .34, .64), vec3(.95, .56, .72), smoothstep(30., 90., t)); }
  // the thread of light through every stone the touch has reached
  float glow = 0., core = 0.;
  for (int i = 0; i < 22; i++) {
    if (gT[i + 1] < .5) break;
    vec3 A = gC[i], ab = gC[i + 1] - A, ao = uEye - A;
    float bb = dot(ab, rd), h = clamp((dot(ab, ao) - dot(ao, rd) * bb) / max(dot(ab, ab) - bb * bb, 1e-5), 0., 1.);
    vec3 q = A + ab * h; float s = dot(q - uEye, rd);
    if (s < .1 || s > t + .12) continue;
    float d = length(uEye + rd * s - q), px = s / (360. * uLens), w = max(.014, px * 1.2) * (uT > LOCK ? 1.5 : 1.);
    core = max(core, 1. - smoothstep(w - px, w + px, d));
    glow = max(glow, exp(-d / (.07 + (uT > LOCK ? .1 * exp(-(uT - LOCK) * 4.) + .025 : 0.))));
  }
  float thin = 0.;
  for (int i = 0; i < 22; i++) {
    if (gT[i + 1] > .5) continue;
    vec3 A = gC[i], ab = gC[i + 1] - A, ao = uEye - A;
    float bb = dot(ab, rd), h = clamp((dot(ab, ao) - dot(ao, rd) * bb) / max(dot(ab, ab) - bb * bb, 1e-5), 0., 1.);
    vec3 q = A + ab * h; float s = dot(q - uEye, rd);
    if (s < .1 || s > t + .12) continue;
    float px = s / (360. * uLens), w = max(.008, px * 1.3);
    thin = max(thin, 1. - smoothstep(w - px, w + px, length(uEye + rd * s - q)));
  }
  c = mix(c * a, vec3(1., .78, .98), thin * .85); a = a * (1. - thin * .85) + thin * .85; c /= max(a, 1e-4);
  float g = .7 * glow;
  c = mix(c * a, vec3(1.15, .42, .76), g); a = a * (1. - g) + g;
  c = mix(c, vec3(1.7, 1.5, 1.65), core); a = a * (1. - core) + core;
  return vec4(c / max(a, 1e-4), a);
}`;

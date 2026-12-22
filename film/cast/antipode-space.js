// The reversed storm as one move through real space. The seal faces the lens; behind him the whole wind is wound into one torus as big
// as the port. The camera starts on his face, is thrown back as the thing swells, holds its breath, and takes the hit.
import { mix } from "../painter.js";
import { act, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { at, march, space, stand } from "../space.js";
import * as A from "./antipode.js";
import { lit as shape } from "./antipode-shot.js";
import { BONE, ORANGE, ellipse } from "./antipode-wind.js";

export const T0 = 11.125;
const INK = "#0b0708";
const TILT = 1.86, RR = 7.5, HIT = 2.0, PI = Math.PI;

// uA: flow phase, arrow turn (0 bearing down, PI sent back), heat, shot time. uB: torus centre, tilt.
// uC: metres a ring unit, age of the hit, how far the sky is torn. uD.x: the light gathered before the hit; uD.y: the impact drawing
const BODY = glsl`
#define STEPS 220
const float RR = 7.5, TR = 1.9, PI = 3.14159265, TAU = 6.2831853, GY = -5.2;

vec3 dirT(vec3 d) { d.yz = rot(uB.w) * d.yz; return d; }
vec3 toT(vec3 p) { return dirT(p - uB.xyz) / uC.x; }

float arrow2(vec2 a, float L) {
  float h = L * .46, W = L * .27, y = abs(a.y);
  float shaft = max(abs(a.x + h * .5) - (L - h) * .5, y - L * .09);
  float head = max(L * .5 - h - a.x, ((a.x - L * .5) * W + y * h) / length(vec2(h, W)));
  return min(shaft, head);
}
// flat arrows laid on a shell round the tube, nu round the ring and nv round the tube, carried by the flow
float shell(float u, float v, float r, float ra, float nu, float nv, float len, float speed, float seed, float gaps) {
  float off = abs(r - ra);
  if (off > .5) return off - .3;
  float ring = max(RR + ra * cos(v), .8), vf = v + uA.x * speed;
  float cu = floor(u / TAU * nu), cv = floor(vf / TAU * nv);
  vec2 h = hash2(vec2(mod(cu, nu), mod(cv, nv)) + seed);
  float du = (u - (cu + .5) * TAU / nu) * ring, dv = (vf - (cv + .5) * TAU / nv) * ra;
  float eu = PI * ring / nu, ev = PI * ra / nv, edge = min(eu - abs(du), ev - abs(dv));
  float l = min(len * (.6 + .6 * h.y), 1.8 * ev);
  vec2 a = rot(uA.y + .78 + (h.x - .5) * .2) * vec2(dv, du - (h.y - .5) * eu * .4);
  float d = h.x > 1. - gaps ? 1e3 : max(arrow2(a, l), off - .04);
  return min(d, max(edge, 0.) + .09);
}
// slots wound through the skin: how far a point is inside one, in ring units
float slot(float u, float v) {
  float ph = (9. * u + 3. * (v + uA.x)) / TAU;
  float per = length(vec2(9. / max(RR + TR * cos(v), 1.), 3. / TR)) / TAU;
  float w = (.13 + .09 * mod(floor(ph), 3.)) * (.7 + .3 * sin(v * 2. + uA.x * 2.));
  return w - abs(fract(ph) - .5) / per;
}
// the cargo already caught, a belt of it round the outside
float stream(float u, float v, float r, out float id) {
  const float nu = 30., nv = 8.;
  float rc = 3.5 + max(uC.y, 0.) * 5.;
  float off = abs(r - rc); id = 0.;
  if (off > 1.3) return off - .9;
  float ring = max(RR + rc * cos(v), 1.), vf = v + uA.x * .55;
  float cu = floor(u / TAU * nu), cv = floor(vf / TAU * nv);
  vec2 key = vec2(mod(cu, nu), mod(cv, nv));
  float h = hash(key + 7.);
  float du = (u - (cu + .5) * TAU / nu) * ring, dv = (vf - (cv + .5) * TAU / nv) * rc;
  float eu = PI * ring / nu, ev = PI * rc / nv, edge = min(eu - abs(du), ev - abs(dv));
  if (h > .34 || cos((cv + .5) * TAU / nv - uA.x * .55) < -.2) return max(edge, 0.) + .3;
  vec3 b = vec3(dv - (hash(key + 3.) - .5) * 1.1, r - rc - (hash(key) - .5) * .9, du);
  b.xy = rot((h - .3) * 1.6 + sin(uA.x * .6 + h * 9.) * .35) * b.xy;
  b.yz = rot(h * 17.) * b.yz;
  id = .001 + h;
  float s = min(1., eu / .8);
  float d = box(b, vec3(.56, .2, .2) * s, .012);
  return min(d, max(edge, 0.) + .22);
}
// the port going up into it: real containers, torn off the quays and drawn up in two long coils
float lifted(vec3 p, out float id) {
  id = .2;
  float bound = box(p - vec3(0., 22., 42.), vec3(44., 30., 38.), 0.);
  if (bound > 3.) return bound;
  float d = 1e3;
  for (int i = 0; i < 26; i++) {
    float f = float(i), h = hash(vec2(f, 5.)), h2 = hash(vec2(f, 9.));
    float s = fract(f / 26. + uA.x * .075), side = mod(f, 2.) * 2. - 1.;
    vec3 c = vec3(side * mix(30., 9., s), mix(-6., uB.y - 3., pow(s, 1.15)), mix(20., uB.z - 8., s));
    c.xz += 9. * sin(vec2(s * 8. + h * 1.5 + side, s * 8. + h * 1.5 + side + 1.57)) * sin(PI * s);
    c += (vec3(h, h2, hash(vec2(f, 3.))) - .5) * vec3(6., 4., 6.);
    if (uC.y > 0.) c += normalize(c - uB.xyz + vec3(0., 0., -30.)) * uC.y * 170.;
    vec3 o = p - c; float far = dot(o, o);
    if (far > 40.) { d = min(d, sqrt(far) - 3.8); continue; }
    o.xy = rot(h * 9. + uA.x * (h2 - .5) * 1.4) * o.xy; o.xz = rot(h2 * 7. + uA.x * .45) * o.xz;
    float b = box(o, vec3(2.9, 1.15, 1.15) * (.6 + .4 * sin(PI * clamp(s * 1.1, 0., 1.))), .06);
    if (b < d) { d = b; id = h; }
  }
  return d;
}
float crane(vec3 p, float a) {
  p.xz = rot(a) * p.xz;
  float bound = box(p - vec3(3., 14., 0.), vec3(15., 17., 3.), 0.);
  if (bound > 1.) return bound;
  vec3 q = p; q.x = abs(q.x) - 5.; q.z = abs(q.z) - 1.8;
  float d = box(q - vec3(0., 11., 0.), vec3(.38, 11., .38), .05);
  d = min(d, box(p - vec3(0., 22., 0.), vec3(6., .7, 2.2), .05));
  vec3 j = p - vec3(5., 24., 0.); float tri = abs(fract(j.x / 2.4) - .5) * 3.2 - .8;
  d = min(d, max(box(j, vec3(13., .9, .5), .04), min(.7 - abs(j.y), abs(j.y - tri) * .55 - .09)));
  d = min(d, capsule(p, vec3(0., 30., 0.), vec3(16., 24.4, 0.), .14));
  d = min(d, capsule(p, vec3(0., 23., 0.), vec3(0., 30., 0.), .4));
  d = min(d, capsule(vec3(abs(p.x), p.y, abs(p.z)), vec3(5., 2., 1.8), vec3(0., 14., 1.8), .16));
  return d;
}
float small(vec3 p, float a) { return crane(p / .58, a) * .58; }
float port(vec3 p, out float mat, out float id) {
  float d = box(p - vec3(.4, -1.3, .1), vec3(3.1, 1.3, 1.25), .06); mat = 9.; id = 0.;
  float t = box(p - vec3(.4, -3.9, .1), vec3(3.1, 1.3, 1.25), .06); if (t < d) { d = t; mat = 8.; id = .63; }
  float y = p.y - GY;
  if (y < 15.) {
    vec2 c = vec2(7.6, 4.2), i = floor((p.xz - vec2(.4, .1)) / c + .5), l = p.xz - vec2(.4, .1) - i * c, at = i * c;
    float h = hash(i + 3.), n = floor(h * h * 3.6 + 2. * smoothstep(30., 70., length(at)) * hash(i + 8.));
    if (abs(at.x) < 40.) n = min(n, 1.);
    if (abs(at.x) < 24. && at.y > 1. && at.y < 96.) n = 0.;
    if (abs(i.x) < .5 && abs(i.y) < .5) n = 0.;
    float b = n > 0. ? box(vec3(l.x, y - n * 1.3, l.y), vec3(3.05, n * 1.3, 1.22), .05) : 1e3;
    vec2 e = c * .5 - abs(l); b = min(b, max(min(e.x, e.y), 0.) + .25);
    if (b < d) { d = b; mat = 8.; id = fract(h * 13.7); }
  } else d = min(d, y - 14.);
  if (y < d) { d = y; mat = 10.; }
  return d;
}
vec3 mapM(vec3 p) {
  vec3 res = vec3(1e3, 0., 0.);
  vec3 q = toT(p); float rho = length(q.xz); vec2 w = vec2(rho - RR, q.y); float r = length(w);
  float id, mat, d;
  if (r > 5.6) res.x = (r - 5.0) * uC.x;
  else {
    float u = atan(q.z, q.x), v = atan(w.y, w.x);
    res = vec3(max(abs(r - TR) - .09, slot(u, v)) * .8, 1., 0.);
    d = torus(q, RR - TR - .2, .11); if (d < res.x) res = vec3(d, 2., 0.);
    d = r - .7 - .2 * sin(u * 11. + uA.x * 3.) * sin(v * 3. - uA.x * 2.); if (d < res.x) res = vec3(d * .8, 3., 0.);
    d = shell(u, v, r, TR + .24, 20., 5., 1.9, 1., 0., .45);
    if (d < res.x) res = vec3(d, 4., 0.);
    d = stream(u, v, r, id); if (d < res.x) res = vec3(d, 5., id);
    res.x *= uC.x;
  }
  d = lifted(p, id); if (d < res.x) res = vec3(d, 7., id);
  d = port(p, mat, id); if (d < res.x) res = vec3(d, mat, id);
  vec3 g = p - vec3(0., GY, 0.);
  d = min(min(small(g - vec3(-27., 0., 56.), -.35), small(g - vec3(29., 0., 60.), 3.5)), min(small(g - vec3(-46., 0., 66.), .5), small(g - vec3(48., 0., 70.), 2.6)));
  d = min(d, min(small(g - vec3(-13., 0., 68.), .1), small(g - vec3(14., 0., 70.), 3.1)));
  if (d < res.x) res = vec3(d, 11., 0.);
  if (res.x < .2) res.x += (noise3(p * 7.) - .5) * .012;
  return res;
}
float map(vec3 p) { return mapM(p).x; }

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 m = mapM(p); int mt = int(m.y + .5);
  vec3 Lv = uB.xyz - p; float LD = length(Lv); vec3 L = Lv / LD;
  float ink = clamp(1.3 - t / 90., .3, 1.), heat = uA.z;
  float hatch = smoothstep(.3, .42, abs(fract((gl_FragCoord.x * .8 + gl_FragCoord.y) / 15. + noise(gl_FragCoord.xy * .015) * 1.6) - .5));
  float brush = .86 + .28 * noise3(p * vec3(.7, 1.8, .7));
  float side = 1. - abs(dot(n, -rd));
  float struck = uC.y >= 0. ? exp(-uC.y * 7.) : 0.;
  // the impact drawing: two inks and one orange
  if (uD.y > .5) {
    vec3 q = toT(p); float v = atan(q.y, length(q.xz) - RR), ph = (9. * atan(q.z, q.x) + 3. * (v + uA.x)) / TAU;
    return vec4(mt <= 4 && fract(ph) < .72 ? vec3(1.25, .3, .004) : vec3(.016, .008, .016), 0.);
  }
  if (mt >= 1 && mt <= 4) {
    vec3 q = toT(p), nt = dirT(n); float rho = max(length(q.xz), .001); vec2 w = vec2(rho - RR, q.y);
    float v = atan(w.y, w.x), u = atan(q.z, q.x), inner = -cos(v);
    if (mt == 2) return vec4(vec3(2.4, 1.8, .85) * (1. + struck), 0.);
    if (mt == 3) return vec4(mix(vec3(1.3, .55, .03), vec3(1.8, 1.3, .4), step(.55, noise(vec2(u * 30., v + uA.x)))) * (.8 + .3 * heat), 0.);
    if (mt == 4) return vec4(mix(vec3(1.2, 1.12, .95), vec3(1.5, .5, .02), step(.72, noise3(p * .12 + 4.))) * (1. + .6 * struck), ink);
    vec3 away = normalize(vec3(q.x / rho * w.x, w.y, q.z / rho * w.x));
    float ph = (9. * u + 3. * (v + uA.x)) / TAU, s = fract(ph);
    vec3 col = inner > .62 ? vec3(1.6, 1.15, .42) : inner > .05 ? vec3(1.3, .6, .025) : inner > -.55 ? vec3(.82, .17, .006) : vec3(.23, .035, .045);
    col = mix(col, col * 1.45 + vec3(.14, .08, .01), step(abs(s - .2), .075));
    col = mix(col, vec3(.035, .008, .025), step(abs(s - .8), .05));
    col = mix(col, vec3(1.25, 1.05, .7), step(abs(s - .34), .016) * step(.4, noise(vec2(v * 2. + uA.x * 2., floor(ph)))));
    if (dot(nt, away) < -.3) col = mix(vec3(1.05, .3, .01), vec3(1.6, .85, .1), step(.55, noise(vec2((v + uA.x) * 1.6, u * 34.))));
    // the cold sky on the edges that face away from the fire
    col = mix(col, vec3(.07, .4, 1.05), step(.66, side) * step(inner, .1));
    return vec4(col * brush * (.85 + .2 * heat) * (1. + .45 * struck) * (1. - .34 * uD.x), ink * .85);
  }
  float lk = lit(p, n, L);
  float rim = smoothstep(.54, .64, side + .16 * (noise3(p * 1.5) - .5)) * step(-.15, dot(n, L));
  vec3 col;
  if (mt == 5 || mt == 7) {
    float h = fract(m.z * 7.31);
    vec3 base = h < .46 ? vec3(.66, .17, .03) : h < .68 ? vec3(.6, .52, .42) : vec3(.05, .13, .3);
    col = mix(base * vec3(.16, .17, .34) + vec3(.008, .012, .04), base * 1.15 + vec3(.3, .09, 0.), lk);
    col = mix(col, col * .5, smoothstep(.55, .65, fract(dot(p, vec3(1.7, .9, 1.3)))) * step(t, 60.));
    col = mix(col, vec3(1.6, .66, .05), rim);
    col *= brush * (1. - .24 * hatch * (1. - lk));
  } else if (mt == 8 || mt == 9) {
    float h = m.z;
    vec3 base = mt == 9 ? vec3(.22, .2, .24) : h < .3 ? vec3(.035, .07, .15) : h < .55 ? vec3(.06, .11, .2) : h < .8 ? vec3(.12, .14, .22) : vec3(.24, .07, .035);
    float fall = exp(-LD / 140.) * (.7 + .5 * heat);
    col = mix(base * vec3(.4, .45, .75), base * .8 + vec3(.62, .2, .012) * fall, lk);
    float along = abs(n.x) > .5 ? p.z : p.x;
    col *= 1. - .42 * smoothstep(.55, .65, fract(along * 2.9)) * step(abs(n.y), .5);
    col = mix(col, vec3(1.5, .55, .05), rim * .8 * step(t, 60.));
    if (mt == 8) col *= mix(.32, 1., smoothstep(8., 40., t));
    if (mt == 9 && n.y > .7) { col = mix(vec3(.05, .05, .09), vec3(.3, .14, .07), lk); float ad = arrow2(rot(1.5708) * (p.xz - vec2(.4, -.2)), 1.9); if (ad < .06) col = ad < 0. ? vec3(1.1, .4, .02) : vec3(.02); }
    col *= brush * (1. - .2 * hatch * (1. - lk));
  } else if (mt == 10) {
    float streak = step(.6, noise(vec2(p.x * .9, p.z * .07)));
    col = vec3(.006, .014, .04);
    col += vec3(.7, .22, .012) * exp(-abs(p.x - uB.x) / 22.) * streak * (.35 + .5 * heat) * smoothstep(-2., 30., p.z);
    col += vec3(.04, .16, .38) * step(.72, noise(vec2(p.x * .23 + 9., p.z * .05)));
    col += vec3(.16, .15, .19) * smoothstep(.14, .07, abs(fract(p.z / 4.2 + .5) - .5)) * step(.5, fract(p.x * .4)) * step(length(p.xz), 50.);
    vec2 cell = floor(p.xz / 5.); vec2 f = fract(p.xz / 5.) - .3 - .4 * hash2(cell);
    if (hash(cell) > .86) col += vec3(2.4, 1.2, .25) * smoothstep(.07, .03, length(f));
    if (lk < .5) col *= .55;
  } else {
    col = vec3(.012, .016, .042);
    col = mix(col, vec3(1.3, .46, .04), rim * lk);
    col += vec3(.09, .03, .0) * lk;
    if (abs(p.y - GY - 17.4) < .45) col = vec3(2.6, .4, .08);
  }
  // the blow crossing the port: one bright front, from under the ring toward the lens
  if (uC.y >= 0.) col += vec3(1.1, .6, .2) * smoothstep(5., 1., abs(length(p.xz - uB.xz) - uC.y * 210.)) * (1. - smoothstep(.3, .5, uC.y));
  return vec4(col, ink);
}

vec4 air(vec3 rd, float t) {
  if (uD.y > .5) {
    vec3 toC = normalize(uB.xyz - uEye), rx = normalize(cross(vec3(0., 1., 0.), toC));
    vec2 s2 = vec2(dot(rd, rx), dot(rd, cross(toC, rx))) / max(dot(rd, toC), .25);
    float white = step(length(s2), .46 + .5 * noise(vec2(atan(s2.y, s2.x) * 24., 1.)));
    return vec4(mix(vec3(.016, .008, .016), vec3(.93, .9, .82), white), t > 9e4 ? 1. : 0.);
  }
  vec3 oc = uEye - uB.xyz; float S = uC.x, b = dot(oc, rd), disc = b * b - dot(oc, oc) + 140. * S * S;
  float g = 0., wide = 0.;
  if (disc > 0.) {
    float s0 = max(-b - sqrt(disc), 0.), s1 = min(-b + sqrt(disc), t);
    if (s1 > s0) {
      float ds = (s1 - s0) / 36.;
      for (int i = 0; i < 36; i++) {
        vec3 q = toT(uEye + rd * (s0 + (float(i) + .5) * ds));
        float dc = length(vec2(length(q.xz) - RR, q.y));
        g += exp(-dc * 1.3) * ds / S; wide += exp(-dc * .55) * ds / S;
      }
    }
  }
  float gg = g * .3; gg = mix(gg, floor(gg * 3. + .5) / 3., .6);
  vec3 glow = (vec3(1., .3, .008) * min(gg, 1.1) * .34 + vec3(1., .36, .03) * wide * .006) * (.5 + .5 * uA.z) * (1. - .55 * uD.x);

  vec3 toC = normalize(uB.xyz - uEye), rx = normalize(cross(vec3(0., 1., 0.), toC)), ry = cross(toC, rx);
  float z = dot(rd, toC);
  vec2 s2 = vec2(dot(rd, rx), dot(rd, ry)) / max(z, .25);
  float r = length(s2), a = atan(s2.y, s2.x);
  // the light drawn to one point, just before
  vec3 spark = vec3(2.6, 1.9, .9) * uD.x * (smoothstep(.022 * uD.x, .008 * uD.x, r) + .5 * exp(-r * 26.));
  // the ring of the blow, thrown out in the torus's own plane
  vec3 wave = vec3(0);
  if (uC.y >= 0. && uC.y < .55) {
    vec3 ax = vec3(0., cos(uB.w), -sin(uB.w));
    float den = dot(rd, ax), tp = dot(uB.xyz - uEye, ax) / (abs(den) < .02 ? .02 : den);
    if (tp > 0. && tp < t) {
      vec3 q = uEye + rd * tp - uB.xyz; float rr = length(q), Rs = (RR + TR) * S + uC.y * 190., w = 1.6 + uC.y * 14.;
      float torn = .5 + .8 * noise(vec2(atan(q.y, q.x) * 22., rr * .06));
      wave = (vec3(1.5, 1.15, .55) * smoothstep(w, w * .5, abs(rr - Rs)) + vec3(1.6, .5, .02) * smoothstep(w * 1.6, 0., abs(rr - Rs * .72)) * torn) * (1. - smoothstep(.12, .55, uC.y));
    }
  }
  if (t > 9e4) {
    float sw = a + 2.4 * log(r + .08) - uA.x * .11;
    vec2 c = vec2(cos(sw), sin(sw));
    float cl = fbm(c * 1.7 + vec2(r * 3., r * 1.4)) * .7 + fbm(c * 5. + r * 8.) * .3;
    vec3 bg = mix(vec3(.01, .024, .07), vec3(.004, .006, .024), clamp(rd.y * 1.5, 0., 1.));
    bg = mix(bg, vec3(.022, .06, .16), smoothstep(.49, .502, cl));
    bg = mix(bg, vec3(.05, .13, .29), smoothstep(.6, .612, cl));
    bg += vec3(.85, .26, .015) * smoothstep(.585, .6, cl) * smoothstep(.628, .614, cl) * exp(-abs(r - .42) * 2.6) * (.3 + .6 * uA.z);
    // the storm torn open from behind it: day, straight through
    if (uC.z > 0.) {
      vec2 dir = vec2(cos(a), sin(a));
      float edge = r - uC.z * .7 * (1. + .55 * (fbm(dir * 3.1 + 7.) - .5) + .2 * (noise(dir * 11.) - .5));
      vec3 day = mix(vec3(.3, .74, 1.05), vec3(.03, .26, .72), smoothstep(.06, .66, r));
      day = mix(day, vec3(.55, .82, 1.05), smoothstep(.53, .555, fbm(c * 2.6 + r * 5.)) * smoothstep(.12, .4, r));
      day = mix(day, vec3(1.05, 1.05, 1.05), smoothstep(.62, .635, fbm(c * 2.6 + r * 5.)) * smoothstep(.12, .4, r));
      vec2 sun = s2 - vec2(-.07, .2);
      day += vec3(2.2, 1.7, .8) * (smoothstep(.03, .022, length(sun)) + .35 * exp(-length(sun) * 16.) + smoothstep(.004, 0., abs(sun.y)) * exp(-abs(sun.x) * 5.) * .6);
      bg = mix(bg, day, step(edge, 0.));
      bg = mix(bg, vec3(1.9, .85, .12), step(abs(edge - .014), .017));
      bg = mix(bg, vec3(.12, .03, .05), step(abs(edge - .052), .022));
    }
    bg += vec3(.03, .09, .22) * exp(-abs(rd.y) * 12.);
    if (rd.y < 0.) {
      float far = (uEye.y - GY) / max(-rd.y, .002); vec2 q = (uEye + rd * far).xz / 9., cell = floor(q);
      vec3 land = vec3(.008, .016, .045) + vec3(1.6, .75, .14) * step(.84, hash(cell + 7.)) * step(length(fract(q) - .5), .1);
      bg = mix(bg, land, smoothstep(0., .03, -rd.y));
    }
    bg *= (.9 + .2 * fbm(vec2(a * 9. + r * 20., r * 6.))) * (1. - .45 * uD.x);
    // rays through the tear
    float ray = step(.6, noise(vec2(a * 16. + uA.x * .3, 3.))) * exp(-r * 1.6) * smoothstep(.08, .3, r) * uC.z;
    bg += vec3(1., .72, .3) * ray * .2;
    return vec4(bg + glow + spark + wave, 1.);
  }
  float h = max(1. - exp(-max(t - 12., 0.) / 420.), .001);
  return vec4((vec3(.022, .055, .15) * h + glow * .7 + spark + wave) / h, h);
}`;

export const loadStorm = (F) => space(F, "AP_STORM", BODY);

function path(u, keys) {
  let i = 0;
  while (i < keys.length - 2 && u >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], du = b[0] - a[0], h = ramp(a[0], b[0], u), h2 = h * h, h3 = h2 * h, n = a.length - 1;
  const slope = (j, k) => { const p = keys[Math.max(0, j - 1)], q = keys[Math.min(keys.length - 1, j + 1)]; return ((q[k] - p[k]) / (q[0] - p[0])) * keys[j][n]; };
  return Array.from({ length: n - 1 }, (_, m) => { const k = m + 1; return (2 * h3 - 3 * h2 + 1) * a[k] + (h3 - 2 * h2 + h) * du * slope(i, k) + (-2 * h3 + 3 * h2) * b[k] + (h3 - h2) * du * slope(i + 1, k); });
}
const FACE = [0, 1.28, 0];
// turn and pitch that put the point p on the sheet at (sx, sy)
function aim(eye, p, sx, sy, roll, fov) {
  const d = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], f = 360 / Math.tan((fov * PI) / 360), c = Math.cos(roll), s = Math.sin(roll);
  const x = c * (sx - 640) + s * (sy - 360), y = -s * (sx - 640) + c * (sy - 360), el = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  return [((Math.atan2(d[0], d[2]) + Math.atan2(x, f) / Math.cos(el)) * 180) / PI, ((el + Math.atan2(y, f)) * 180) / PI];
}
// time, eye, where his face falls on the sheet, roll, fov, ease
const framed = (u, eye, sx, sy, roll, fov, ease) => [u, ...eye, ...aim(eye, FACE, sx, sy, roll, fov), roll, fov, ease];
const KEYS = [
  framed(0.0, [0.4, 0.65, -2.6], 545, 322, -0.13, 44, 1),
  framed(0.46, [0.1, 0.55, -3.0], 530, 340, -0.07, 43, 0.3),
  framed(0.86, [-0.7, 0.14, -4.55], 460, 458, 0.05, 58, 0.7),
  framed(1.36, [-1.45, 0.12, -4.1], 448, 452, 0.14, 55, 0.7),
  framed(1.93, [-0.4, 0.6, -2.5], 535, 412, 0.0, 44, 0.12),
  framed(2.16, [-0.1, 0.22, -4.2], 640, 425, -0.08, 58, 0.8),
  framed(2.75, [0.0, 0.34, -3.3], 640, 372, 0, 50, 0.45),
];
export function viewAt(u) {
  const [x, y, z, turn, pitch, roll, fov] = path(u, KEYS), a = (turn * PI) / 180, b = (pitch * PI) / 180, c = Math.cos(b);
  return { eye: [x, y, z], to: [x + 10 * c * Math.sin(a), y + 10 * Math.sin(b), z + 10 * c * Math.cos(a)], roll, fov };
}

// the flow: bearing down on him, stopped by the hand, sent back; all but still before the hit, then everything at once
const speed = (u) => u < 0.42 ? -1.3 : u < 0.56 ? mix(-1.3, 0, smooth(0.42, 0.5, u)) : u < 1.65 ? mix(0, 2.3, outCubic(ramp(0.56, 0.68, u))) + 0.9 * smooth(1.2, 1.55, u) : u < HIT ? mix(3.2, 0.1, outCubic(ramp(1.65, 1.82, u))) : mix(6, 0.6, outCubic(ramp(HIT + 0.08, 2.6, u)));
const flow = (u) => { let s = 3.1; for (let v = 0; v < u - 1e-9; v += 1 / 240) s += speed(v) * Math.min(1 / 240, u - v); return s; };

// loose arrows in the open air between him and the hole: coming at him, then going back the way they came
function motes(P, view, phase, turn, C) {
  for (let i = 0; i < 60; i++) {
    const h = hash(i + 3), side = i % 2 ? 1 : -1, s = (((hash(i + 29) + phase * (0.06 + 0.05 * h)) % 1) + 1) % 1;
    const from = [side * (2.6 + 9 * hash(i + 17)), -1 + 7 * hash(i + 41), -1 + 9 * hash(i + 61)];
    const pos = (q) => { const e = q * q, w = Math.sin(PI * q) * 5 * side; return [mix(from[0], C[0], e) + w, mix(from[1], C[1] - 4, q ** 1.7), mix(from[2], C[2] - 6, q)]; };
    const a = at(view, pos(s)), b = at(view, pos(Math.min(1, s + 0.015)));
    if (a.z < 2.5 || a.x < -100 || a.x > 1380 || a.y < -100 || a.y > 820) continue;
    const len = Math.min(150, a.k * (0.7 + 0.8 * h));
    if (len < 7) continue;
    const ang = Math.atan2(b.y - a.y, b.x - a.x) + PI - turn, fade = Math.min(1, 4 * Math.sin(PI * s));
    P.line([[a.x - Math.cos(ang) * len * 1.9, a.y - Math.sin(ang) * len * 1.9], [a.x, a.y]], [0, len * 0.1], ORANGE, { a1: 0.6 * fade, wob: 0 });
    A.arrow(P, { x: a.x, y: a.y, ang, len, w: len * 0.11, col: i % 3 ? BONE : ORANGE, a1: fade, glow: 0.3 });
  }
}

const POSE = [[0, "windup"], [0.47, "gather"], [1.08, "heave"], [HIT, "thrust"]];
const EXPR = { windup: "grit", gather: "power", heave: "shout", thrust: "shout" };

export function storm(F, t) {
  const u = t - T0, view = viewAt(u), d = twos(t, 24) - T0;
  const phase = flow(u), turn = PI * outBack(ramp(0.48, 0.66, u)), after = u - HIT;
  const heat = u < 0.56 ? 0.6 : mix(1.5, 0.9, smooth(0.56, 1.0, u)) + 0.5 * smooth(1.7, HIT, u) * (1 - smooth(2.15, 2.5, u));
  // the thing swells as the wind goes into it, and lifts when it is struck
  const S = mix(3.15, 3.7, smooth(0.52, 0.95, u)) + 0.95 * smooth(1.05, 1.95, u) + 0.2 * outCubic(ramp(HIT, 2.45, u));
  const C = [0, mix(25, 38, smooth(0.52, 1.6, u)) + 3 * outCubic(ramp(HIT, 2.5, u)), 75];
  const open = after < 0 ? 0 : mix(0.55, 1, outCubic(after / 0.55));
  const gather = after < 0 ? smooth(1.45, 1.96, u) : 0;
  const smash = after >= -0.001 && after < 1 / 24 - 0.001;
  march(F, "AP_STORM", view, { t: u, a: [phase, turn, heat, u], b: [...C, TILT], c: [S, after, open, 0], d: [gather, smash ? 1 : 0, 0, 0] });
  if (smash) {
    const cam = stand(F, view, [0, 0, 0], { ax: 640, foot: 700, px: 600, m: 2.35 });
    F.cels((P) => [["#f4ecdc", 18], [INK, 4]].forEach(([col, grow]) => A.figure(shape(P, col, 1, grow), { x: 640, y: 700, h: 600, pose: "thrust", t: T0 + HIT, wind: 3, rim: null })), cam);
    return { bars: 0.06, grain: 0.06, bloom: 0, vig: 0.2 };
  }
  F.cels((P) => motes(P, view, phase, turn, C));

  // him: on the deck, facing the lens, the whole of it behind
  const pose = POSE.reduce((p, [from, name]) => (d >= from - 0.001 ? name : p), "windup");
  const cam = stand(F, view, [0, 0, 0], { ax: 640, foot: 700, px: 600, m: 2.35 }), who = { x: 640, y: 700, h: 600 };
  F.cels((P) => {
    P.fill(ellipse(640, 440, 250, 330, 28), { col: "#04040e", a1: 0.62, soft: 150, wob: 0 });
    P.fill(ellipse(640, 702, 190, 26, 24), { col: "#020208", a1: 0.8, soft: 16, wob: 0 });
    P.with(act(t, { x: 640, foot: 700, top: 120, snap: 3.6, wind: 0.6, keys: [[T0, 0.02, 0.05, 0], [T0 + 0.3, -0.07, 0.1, -0.03], [T0 + 0.48, 0.08, -0.04, 0.03], [T0 + 1.08, -0.02, 0.05, -0.01], [T0 + HIT, 0.07, -0.05, 0.03], [T0 + 2.3, 0.02, 0.02, 0.01]] }), () => {
      A.figure(P, { ...who, pose, t: twos(t), expr: after > 0.4 ? "power" : EXPR[pose], wind: after >= 0 ? 3 : u > 0.5 ? 2.2 : 1.2 });
      if (d >= 0.47 && d < 0.56) A.sweep(P, "windup", "gather", { ...who, bulge: -0.42 });
      if (d >= HIT && d < HIT + 0.1) A.sweep(P, "heave", "thrust", { ...who, bulge: -0.3 });
    });
  }, cam);

  // the two fingers: a light at the tips, and from it the lines that turn the ring
  const [hx, hy] = A.handAt(pose, who), c = Math.cos(view.roll), n = Math.sin(view.roll);
  const X = (hx - 640) * cam.zoom, Y = (hy - 700) * cam.zoom, hand = [640 + cam.sx + X * c - Y * n, 360 + cam.sy + X * n + Y * c];
  const lit = smooth(0.42, 0.52, u) * (1 - smooth(2.35, 2.6, u));
  if (lit > 0) F.cels((P) => {
    const pulse = 1 + 0.18 * Math.sin(t * 31);
    P.fill(ellipse(hand[0], hand[1], 46 * pulse, 46 * pulse, 18), { col: [2.2, 1.1, 0.2], add: 1, a1: 0.8 * lit, soft: 44, wob: 0 });
    for (let i = 0; i < 4; i++) { const an = 0.5 + i * (PI / 2), L = (i % 2 ? 60 : 105) * pulse * lit; P.line([hand, [hand[0] + L * Math.cos(an), hand[1] + L * Math.sin(an)]], [9, 0], [2.6, 2.3, 1.6], { a1: lit, wob: 0 }); }
    const on = smooth(0.48, 0.62, u) * (1 - smooth(1.5, 1.75, u));
    if (on > 0) A.uturn(P, { x: hand[0], y: hand[1], r: (38 + 30 * outBack(ramp(0.5, 0.72, u))) * cam.zoom, from: 2.2 - (t - T0) * 9, sweep: 4.7, w: 9 * cam.zoom, a1: on });
    const age = u - 0.5;
    if (age > 0 && age < 0.3) { const R = 60 + 1100 * outCubic(age / 0.3), k = 1 - age / 0.3; for (let j = 0; j < 11; j++) { const a0 = j * 0.58 + 0.4 * hash(j), q = Array.from({ length: 7 }, (_, m) => { const a = a0 + m * 0.07, r = R * (1 + 0.05 * hash(j + 3)); return [hand[0] + r * Math.cos(a), hand[1] + r * 0.82 * Math.sin(a)]; }); P.line(q, [0, 17 * k, 0], j % 3 ? ORANGE : [2.2, 1.8, 1.1], { a1: k, wob: 2 }); } }
  });
  // shards flung off the deck by the blow
  if (after >= 0 && after < 0.6) F.cels((P) => {
    for (let i = 0; i < 26; i++) {
      const a0 = hash(i + 5) * 6.283, R = 250 + (500 + 700 * hash(i + 9)) * outCubic(after / 0.6), x = 640 + R * Math.cos(a0), y = 330 + R * 0.75 * Math.sin(a0), len = (50 + 80 * hash(i + 2)) * (1 - ramp(0.25, 0.6, after));
      if (len > 8) A.arrow(P, { x, y, ang: a0, len, w: len * 0.1, col: i % 3 ? BONE : ORANGE, glow: 0.3 });
    }
  });
  F.sky("EMBERS", { t, a: "#ff8a1f", k: 0.55 * smooth(0.5, 0.9, u), blend: "add" });
  const still = u > 1.7 && u < HIT, wet = u < 1.45 ? 0.3 : u < HIT ? 0.3 : 0.3 * (1 - smooth(HIT, 2.3, u));
  F.sky("RAIN", { t: still ? T0 + 1.7 : t, a: "#9fc4e8", aa: wet, b: [u < 0.54 ? 1.95 : -1.3, hand[0], hand[1], still ? 3000 : 0], k: T0 + 1.7, blend: "add" });

  if (after >= 0.04 && after < 0.36) F.sky("SPEED", { t, a: "#ffe6b8", aa: 0.4 * (1 - ramp(0.12, 0.36, after)), b: [640, 300, 0.62, 0], blend: "over" });
  const rush = ramp(0.5, 0.58, u) * (1 - ramp(0.62, 0.82, u));
  return {
    bars: 0.06, bloom: 0.75 + 0.25 * smooth(1.6, HIT, u) * (1 - smooth(2.15, 2.5, u)), knee: 0.86, vig: 0.4, sat: 1.1,
    flash: u >= 0.5 && u < 0.54 ? 0.12 : 0, flashC: [1, 0.9, 0.66],
    zoomBlur: after >= 0 ? 0.022 * Math.exp(-Math.max(0, after - 0.08) * 9) : 0.05 * rush, zoomAt: after >= 0 ? [0.5, 0.58] : [Math.min(1, Math.max(0, hand[0] / 1280)), Math.min(1, Math.max(0, 1 - hand[1] / 720))],
  };
}

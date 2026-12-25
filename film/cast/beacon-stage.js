// The end of Beacon's punch in real space: the sea, the two quays, the lighthouse and the ceiling of storm cloud the blow tears
// open into morning, under one camera that rises and pulls back, with the drawings only this passage needs. Used by pr-openxla-46539.
import { glsl, NOISE } from "../gl.js";
import { at, basis } from "../space.js";
import { INK, glint } from "./beacon-head.js";
import { hash, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

// first contact, the beam leaves the mitt, it breaks the wreck (two impact drawings), the heads give, the sky tears, he is flung, he lands
export const LAUNCH = 278 / 24, BEAM = 300 / 24, CRACK = 303 / 24, BREAK = 305 / 24, TEAR = 306 / 24, AIR = 311 / 24, LAND = 319 / 24;
export const WRECK = [0, 0, -78]; // where it stands, on the water
export const CORE = [0, 10, -76]; // and its middle, where the one light goes in

// The harbour is traced, not marched: each thing is met by its own ray test, so a frame costs little on a painter with no GPU.
// uA: shock radius on the sea, radius of the hole in the cloud, daylight 0..1, how far the morning has got (m)
// uC: the two answers' light (xyz, strength). uBeam: the lighthouse's angle. uSun: the sun on the sheet
// uNear < 1e4: only what is nearer than that depth, over what is already painted
export const HARBOUR = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uLens, uNear, uBeam; uniform vec4 uA, uC; uniform vec3 uEye, uRight, uUp, uFwd; uniform vec2 uJolt, uSun;
${NOISE}
const vec2 C = vec2(0., -78.);
const float CH = 30.;
const vec3 MOON = vec3(-.518, .741, .428);
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float gT = 1e5, gM = 0., gE = 1e5, gId = 0., gPx = 0.; vec3 gN = vec3(0, 1, 0);
void take(float t, float m, vec3 n, float e, float id) { if (t > .05 && t < gT) { gT = t; gM = m; gN = n; gE = e; gId = id; } }
float lw(float t) { return 2.1 * gPx * t; }

// ---- the sea ------------------------------------------------------------------------------------------------------------------------
vec2 phases(vec2 q) {
  return vec2(q.x * .071 + q.y * .19 + 1.4 * sin(q.x * .055 + uT * .5) + uT * 1.5, -q.x * .23 + q.y * .12 + 1.2 * sin(q.y * .09 + 2.) + uT * 2.1);
}
float sea(vec2 q) {
  vec2 f = 1. - abs(sin(phases(q)));
  float h = .95 * f.x * sqrt(f.x) + .5 * f.y * sqrt(f.y) + .12 * sin(q.x * .81 + q.y * .47 + uT * 2.6) * sin(q.y * .63 - q.x * .2 + uT * 1.7) - .45;
  if (uA.x > 0.) {
    float r = length(q - C), w = r - uA.x - 3.2 * (noise(vec2(atan(q.x - C.x, q.y - C.y) * 11., uT * 3.)) - .5);
    h *= .07 + .93 * smoothstep(uA.x - 6., uA.x + 3., r);                  // beaten flat inside the ring
    h += 2.6 * exp(-uA.x / 110.) * (w < 0. ? smoothstep(-4., 0., w) : 1. - smoothstep(0., 1.2, w));
  }
  return h * exp(-length(q - uEye.xz) / 170.);
}
void water(vec3 ro, vec3 rd) {
  if (rd.y > -.001 && uA.x <= 0.) return;
  float t = max((ro.y - (uA.x > 0. ? 4.6 : 1.6)) / max(-rd.y, 1e-3), .1), back = t, h = 1.;
  for (int i = 0; i < 26; i++) {
    vec3 p = ro + rd * t; h = p.y - sea(p.xz);
    if (h < 0. || t > 300.) break;
    back = t; t += max(h * .8 / (max(-rd.y, 0.) + .2), t * .018 + .05);
  }
  if (h >= 0. && rd.y > -.001) return;
  if (h < 0.) for (int i = 0; i < 5; i++) { float mid = .5 * (back + t); vec3 p = ro + rd * mid; if (p.y - sea(p.xz) < 0.) t = mid; else back = mid; }
  else t = -ro.y / rd.y;
  take(t, 1., vec3(0, 1, 0), 1e5, 0.);
}

// ---- the quays ----------------------------------------------------------------------------------------------------------------------
// a house: walls and a roof whose gable looks over the water, one convex solid. e: how near the hit is to one of its edges
bool house(vec3 ro, vec3 rd, vec3 c, float hw, float hz, float H, float slope, float id) {
  vec3 q = ro - c;
  float k = inversesqrt(1. + slope * slope), top = (H + hz * slope) * k;
  vec3 ns[7]; float ds[7];
  ns[0] = vec3(1, 0, 0); ds[0] = hw; ns[1] = vec3(-1, 0, 0); ds[1] = hw; ns[2] = vec3(0, 0, 1); ds[2] = hz; ns[3] = vec3(0, 0, -1); ds[3] = hz;
  ns[4] = vec3(0, -1, 0); ds[4] = 0.; ns[5] = vec3(0, k, slope * k); ds[5] = top; ns[6] = vec3(0, k, -slope * k); ds[6] = top;
  float tn = -1e5, tf = 1e5; int face = 0;
  for (int i = 0; i < 7; i++) {
    float dn = dot(ns[i], rd), far = ds[i] - dot(ns[i], q);
    if (abs(dn) < 1e-6) { if (far < 0.) return false; continue; }
    float t = far / dn;
    if (dn < 0.) { if (t > tn) { tn = t; face = i; } } else tf = min(tf, t);
  }
  if (tn > tf || tn < .05) return false;
  vec3 h = q + rd * tn; float e = 1e5;
  for (int i = 0; i < 7; i++) if (i != face) e = min(e, ds[i] - dot(ns[i], h));
  // on the gable end the roof is a dark board under its two slopes
  float eave = min(ds[5] - dot(ns[5], h), ds[6] - dot(ns[6], h));
  take(tn, face >= 5 || (face < 2 && eave < .42) ? 4. : 3., ns[face], face < 2 && abs(eave - .42) < e ? abs(eave - .42) : e, id);
  return true;
}
// a row of houses at |x| in [x0, x1], met cell by cell along the ray
void row(vec3 ro, vec3 rd, float s, float x0, float x1, float period, float seed, float tall) {
  float dx = rd.x * s; if (dx <= 1e-3) return;
  float ta = max((x0 - ro.x * s) / dx, 0.), tb = (x1 - ro.x * s) / dx; if (ta > gT) return;
  float way = rd.z < 0. ? -1. : 1., c = floor((ro.z + rd.z * ta) / period), zb = ro.z + rd.z * tb;
  for (int i = 0; i < 12; i++) {
    float cz = (c + .5) * period, id = c * 7. + s * 3. + seed;
    if (cz > -132. && cz < 40.) {
      float h1 = hash(vec2(c, s + seed)), h2 = hash(vec2(s + seed, c + 9.)), h3 = hash(vec2(c + seed, s + 5.)), h4 = hash(vec2(s + 1., c + seed));
      float H = tall > .5 ? 5. + 12. * h1 * h1 : 2.4 + 5. * h1 * h1 + 1.5 * h2, hw = 2.2 + 1.1 * h3 + tall, xc = mix(x0, x1, .32 + .3 * h4);
      if (house(ro, rd, vec3(s * xc, 1.7, cz), hw, period * .44, H, tall > .5 && h2 > .55 ? 2.4 : .8, id)) return;
    }
    c += way;
    if (way * ((c + (way < 0. ? 1. : 0.)) * period - zb) > 0.) return;
  }
}
void quays(vec3 ro, vec3 rd) {
  for (float s = -1.; s <= 1.; s += 2.) {
    float dx = rd.x * s;
    if (dx > 1e-4) {
      float t = (27. - ro.x * s) / dx; vec3 p = ro + rd * t;
      if (p.y < 1.7 && p.y > -1. && p.z > -140.) take(t, 2., vec3(-s, 0, 0), min(1.7 - p.y, abs(p.y - 1.25)), s);
      // lamp posts stand on the lip
      t = (27.7 - ro.x * s) / dx; p = ro + rd * t;
      float z = mod(p.z, 9.) - 4.5, globe = length(vec2(z, p.y - 4.6)) - .36;
      if (p.z > -136. && p.z < 30.) {
        if (globe < lw(t)) take(t, 9., vec3(-s, 0, 0), -globe, s);
        else if (abs(z) < max(.1, lw(t) * .7) && p.y > 1.7 && p.y < 4.3) take(t, 7., vec3(-s, 0, 0), 1e5, s);
      }
    }
    if (rd.y < -1e-4) {
      float t = (1.7 - ro.y) / rd.y; vec3 p = ro + rd * t;
      if (p.x * s > 27. && p.z > -140.) take(t, 2., vec3(0, 1, 0), abs(p.x * s - 27.), s);
    }
    row(ro, rd, s, 28.3, 38., 7., 0., 0.);
    row(ro, rd, s, 47., 62., 12., 40., 1.);
  }
}

// ---- the lighthouse on its rock, pilings ----------------------------------------------------------------------------------------------
// a truncated cone standing on c from y0 to y1; capped underneath, and on top when seen from above
void drum(vec3 ro, vec3 rd, vec2 c, float y0, float y1, float r0, float r1, float m) {
  vec2 q = ro.xz - c; float k = (r1 - r0) / (y1 - y0), R = r0 + k * (ro.y - y0);
  float A = dot(rd.xz, rd.xz) - k * k * rd.y * rd.y, B = dot(q, rd.xz) - R * k * rd.y, D = dot(q, q) - R * R, h = B * B - A * D;
  if (h > 0.) {
    float t = (-B - sqrt(h)) / A, y = ro.y + rd.y * t;
    if (y > y0 && y < y1) {
      vec2 n = q + rd.xz * t; float r = length(n), side = abs(q.x * rd.z - q.y * rd.x) / max(length(rd.xz), 1e-4);
      take(t, m, normalize(vec3(n.x / r, -k, n.y / r)), min(max(r - side, 0.), min(y - y0, y1 - y)), 0.);
    }
  }
  float yc = rd.y > 0. ? y0 : y1, rc = rd.y > 0. ? r0 : r1;
  if (abs(rd.y) > 1e-4) { float t = (yc - ro.y) / rd.y; float d = length(q + rd.xz * t); if (d < rc) take(t, m, vec3(0, rd.y > 0. ? -1 : 1, 0), rc - d, 1.); }
}
void tower(vec3 ro, vec3 rd) {
  vec2 c = vec2(20., -70.), q = ro.xz - c;
  if (abs(q.x * rd.z - q.y * rd.x) / max(length(rd.xz), 1e-4) > 5. || dot(q, rd.xz) > 4.) return;
  // the rock: an ellipsoid broken up
  vec3 k = vec3(4.3, 2., 4.3), oo = (ro - vec3(c.x, .1, c.y)) / k, d = rd / k;
  float A = dot(d, d), B = dot(oo, d), h = B * B - A * (dot(oo, oo) - 1.);
  if (h > 0.) { float t = (-B - sqrt(h)) / A; vec3 n = normalize((oo + d * t) / k); n = normalize(floor(n * 2.4 + .5) / 2.4); take(t, 2., n, sqrt(h / A) * .6, 2.); }
  drum(ro, rd, c, 1., 16.1, 2.15, 1.25, 5.);
  drum(ro, rd, c, 16.1, 16.5, 1.95, 1.95, 7.);
  drum(ro, rd, c, 16.5, 18.4, 1.05, 1.05, 6.);
  drum(ro, rd, c, 18.4, 20.1, 1.45, .08, 7.);
  drum(ro, rd, c, 20.1, 21.4, .09, .09, 7.);
}
void marks(vec3 ro, vec3 rd) {
  for (float s = -1.; s <= 1.; s += 2.) {
    float dx = rd.x * s; if (dx < 1e-4) continue;
    float t = (8. - ro.x * s) / dx; if (t > gT) continue;
    vec3 p = ro + rd * t; if (p.z > -4. || p.z < -66.) continue;
    float z = mod(p.z + (s > 0. ? 4.5 : 0.), 9.) - 4.5, lean_ = z + .06 * p.y * s;
    if (p.y > -1. && p.y < 2.5 && abs(lean_) < .2) take(t, p.y > 1.7 && p.y < 2. ? 8. : 11., vec3(-s, 0, 0), .2 - abs(lean_), 1.);
    else if (length(vec2(z, p.y - 2.85)) < .34) take(t, 9., vec3(-s, 0, 0), .34 - length(vec2(z, p.y - 2.85)), 0.);
  }
}
void pilings(vec3 ro, vec3 rd) {
  if (rd.y > .25) return;
  vec3 P0[6] = vec3[6](vec3(-8.5, 2.6, -3.), vec3(9., 3.3, -7.), vec3(-10., 2.2, -19.), vec3(11.5, 2.8, -30.), vec3(-7.5, 1.9, -33.), vec3(13., 2.4, -48.));
  for (int i = 0; i < 6; i++) {
    vec2 c = vec2(P0[i].x, P0[i].z), q = ro.xz - c;
    if (abs(q.x * rd.z - q.y * rd.x) > .8) continue;
    drum(ro, rd, c, -.6, P0[i].y - .4, .42, .36, 11.);
    drum(ro, rd, c, P0[i].y - .4, P0[i].y - .15, .46, .46, 7.);
    drum(ro, rd, c, P0[i].y - .15, P0[i].y, .34, .3, 11.);
  }
}

// ---- flat things met on their own plane ------------------------------------------------------------------------------------------
// the far shore across the harbour mouth with its clock tower, and the hills behind it
void shore(vec3 ro, vec3 rd) {
  if (rd.z > -.05) return;
  float t = (-148. - ro.z) / rd.z;
  if (t < gT) {
    vec2 q = (ro + rd * t).xy;
    float c = floor(q.x / 8.), f = q.x - (c + .5) * 8., H = 7. + 11. * hash(vec2(c, 51.)) * hash(vec2(c, 57.)), hw = 2.7 + 1.2 * hash(vec2(c, 53.));
    float d = max(abs(f) - hw, q.y - 2. - H - max(0., hw - abs(f)) * .8);
    d = min(d, q.y - 2.2);
    float x = q.x + 27.;
    d = min(d, max(abs(x) - 2.6, q.y - 30.));
    d = min(d, max(abs(x) - (41. - q.y) * .24, 29.9 - q.y));
    if (d < lw(t) * .4) take(t, length(vec2(x, q.y - 26.)) < 1.7 ? 9. : 10., vec3(0, 0, 1), -d, c);
  }
  t = (-255. - ro.z) / rd.z;
  if (t < gT) {
    vec2 q = (ro + rd * t).xy;
    float a = (q.x - 70.) / 62., b = (q.x + 105.) / 68.;
    float d = q.y - (34. * exp(-a * a) + 29. * exp(-b * b) + 7. * noise(vec2(q.x * .045, 3.)) - 3.);
    if (d < 0.) take(t, 12., vec3(0, .3, 1), -d, 0.);
  }
}

// ---- light and air ------------------------------------------------------------------------------------------------------------------
vec2 screen() { return vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720); }

vec3 paint(vec3 p, vec3 n, vec3 rd, float t, float m) {
  float dawn = uA.z * smoothstep(uA.w + 5., uA.w - 5., length(p.xz - C));
  vec3 L = dawn > .35 ? normalize(vec3(C.x - 14., 30., C.y + 40.) - p) : MOON;
  float l = step(.12, dot(n, L)), facing = max(0., dot(n, -rd));
  vec2 s = screen();
  float hatch = step(.6, fract((s.x * .8 + s.y) / 8. + .5 * noise(s * .06)));
  // the two answers light whatever faces them: pink on their left, lime on their right
  vec3 toO = uC.xyz - p; float od = length(toO);
  vec3 answer = p.x < uC.x ? vec3(1., .13, .52) : vec3(.55, 1., .12);
  vec3 gold = vec3(1.35, .95, .34);
  vec3 c;
  if (m < 1.5) { // the sea
    float e = max(.08, t * .004), h = sea(p.xz), far_ = exp(-t / 90.);
    n = normalize(vec3(h - sea(p.xz + vec2(e, 0)), e, h - sea(p.xz + vec2(0, e))));
    float along = noise(vec2(p.x * .9, p.z * .5) + vec2(0, uT * 1.2));
    // three tones by the way the water faces: a dark face toward the lens, the sky on its back
    float lean_ = n.z + .05 * (along - .5);
    c = mix(vec3(.016, .040, .140), vec3(.10, .34, .74), dawn);
    c = mix(c, mix(vec3(.006, .012, .056), vec3(.04, .18, .54), dawn), step(.045, lean_));
    c = mix(c, mix(vec3(.045, .11, .33), vec3(.30, .60, .94), dawn), step(lean_, -.055));
    c = mix(c, mix(vec3(.10, .21, .52), vec3(.68, .86, 1.05), dawn), step(lean_, -.13) * step(.45, along));
    vec3 rf = reflect(rd, n);
    float brush = noise(vec2(p.x * 3.4, p.z * 1.1) + uT * 2.);
    // the crests, drawn: a broken light line with its ink under it
    vec2 ph = phases(p.xz), cd = abs(sin(ph + .35 * (noise(p.xz * .7) - .5))) / vec2(.205, .26);
    float crest = min(cd.x, cd.y + .2), w = clamp(3.4 * gPx * t, .07, .7), torn = step(.36, noise(p.xz * vec2(.32, .6) + uT * .7));
    c = mix(c, mix(vec3(.30, .45, .92), vec3(.95, 1.05, 1.2), dawn), step(crest, w * 1.5) * torn * exp(-t / 75.));
    c = mix(c, mix(vec3(.004, .007, .035), vec3(.03, .12, .40), dawn), step(w * 1.5, crest) * step(crest, w * 2.6) * torn * exp(-t / 45.) * .8);
    // broken strokes of the sky's light, of the lamps along the quays, and of the answers
    c = mix(c, vec3(.36, .52, 1.05), step(.968, dot(rf, normalize(vec3(-.25, .42, -.87))) + .16 * (brush - .5)) * (1. - dawn) * far_);
    float quay = smoothstep(18., 26.5, abs(p.x)) * step(.55, noise(vec2(p.z * .7, 3.) + .2 * p.x)) * step(.52, noise(vec2(p.x * .8, p.z * 4.) + uT));
    c = mix(c, vec3(1.3, .82, .2), quay * (1. - .7 * dawn));
    float orb = uC.w * step(od, 24. + 7. * noise(p.xz * .5));
    float glint_ = step(.955, dot(rf, normalize(toO)) + .16 * (brush - .5)) * step(.5, noise(vec2(p.x * 1.3, p.z * 3.6) + uT * 3.)) * smoothstep(55., 12., od);
    c = mix(c, answer * .7, uC.w * glint_ * .35 * smoothstep(9., 18., t));
    c = mix(c, c + answer * .035, orb);
    float foam = smoothstep(.62, .80, h) * step(.54, noise(p.xz * vec2(2.6, 1.5) + uT));
    c = mix(c, mix(vec3(.36, .52, .96), vec3(1.25, 1.2, 1.05), dawn), foam * far_ * smoothstep(40., 16., t));
    // the lighthouse's own gold laid on the water under it
    float tw = smoothstep(2.6, .4, abs(p.x - 20. + (brush - .5) * 2.)) * step(-67., p.z) * smoothstep(-22., -64., p.z) * step(.5, noise(vec2(p.z * 2.2, p.x * .5) + uT * 2.));
    c = mix(c, vec3(1.2, .85, .25), tw * (1. - dawn));
    if (uA.x > 0.) { // the ring: a white wall with a gold inner face, spoked water running out of it
      float r = length(p.xz - C), an = atan(p.x - C.x, p.z - C.y), rw = r - uA.x + 2.6 * (noise(vec2(an * 26., uT * 4.)) - .5);
      c = mix(c, vec3(1.15, .72, .26), smoothstep(-3.6, -3., rw) * step(rw, -1.));
      c = mix(c, vec3(1.35, 1.3, 1.2), smoothstep(-1.2, -.8, rw) * step(rw, .7));
      float spoke = step(.66, noise(vec2(an * 70., r * .05 - uT * 3.))) * step(r, uA.x - 6.) * smoothstep(uA.x - 30., uA.x - 6., r);
      c = mix(c, vec3(.55, .7, 1.2), spoke * .8);
      c = mix(c, vec3(.5, .65, 1.1), step(.66, noise(p.xz * .9 + uT)) * step(abs(rw - 2.8), 1.4));
    }
    if (dawn > 0.) { // the sun's road down the middle of the fairway, in broken gold strokes
      float road = step(abs(p.x - mix(C.x, uEye.x + 6., clamp((p.z - C.y) / max(uEye.z - C.y, 1.), 0., 1.))), 3. + 6. * brush) * step(.56, noise(vec2(p.x * .3, p.z * 2.1) + uT * 2.)) * step(C.y - 20., p.z);
      c = mix(c, vec3(1.6, 1.3, .55), road * dawn);
    }
    return c;
  }
  if (m < 2.5) { // stone
    c = mix(vec3(.020, .026, .080), vec3(.085, .115, .28), l);
    c = mix(c, mix(vec3(.34, .28, .50), vec3(1.02, .80, .56), l), dawn);
    c = mix(c, c * .72, hatch * (1. - l));
    c = mix(c, c * .7, step(.86, fract(p.y * 1.7)) * step(abs(n.y), .5));
    c = mix(c, mix(vec3(.25, .34, .72), vec3(1.2, 1.05, .72), dawn), step(.55, n.y) * step(p.y, 1.75) * step(1.55, p.y) * .7);
  } else if (m < 3.5 || m == 10.) { // house walls and their lit windows
    float tone = hash(vec2(gId, 6.));
    vec3 night = mix(mix(vec3(.018, .026, .090), vec3(.034, .020, .078), step(.6, tone)), mix(vec3(.060, .090, .24), vec3(.10, .065, .20), step(.6, tone)), l);
    vec3 day = mix(mix(vec3(.40, .34, .62), vec3(.46, .24, .42), step(.6, tone)), mix(vec3(1.12, .90, .56), vec3(1.05, .56, .36), step(.6, tone)), l);
    c = mix(night, day, dawn);
    if (m == 10.) c = mix(c * .7, mix(vec3(.11, .13, .36), vec3(.68, .66, .86), dawn), .45);
    c = mix(c, c * .8, hatch * (1. - l));
    vec2 w = abs(n.x) > abs(n.z) ? vec2(p.z, p.y) : vec2(p.x, p.y);
    vec2 cell = floor(w / vec2(1.25, 1.7)), f = fract(w / vec2(1.25, 1.7));
    float frame = step(abs(f.x - .5), .29) * step(abs(f.y - .5), .33) * step(1.9, p.y), win = step(abs(f.x - .5), .21) * step(abs(f.y - .5), .26) * step(1.9, p.y);
    float on = step(.72, hash(cell + gId * .37));
    c = mix(c, c * .5, frame * step(t, 90.));
    c = mix(c, mix(on > .5 ? vec3(1.25, .80, .20) : c * .7, vec3(.20, .30, .62), dawn), win);
  } else if (m < 4.5) { // roofs
    float tone = step(.55, hash(vec2(gId, 17.)));
    c = mix(vec3(.010, .012, .045), vec3(.060, .075, .21), l);
    c = mix(c, mix(mix(vec3(.20, .12, .36), vec3(.10, .16, .44), tone), mix(vec3(.86, .34, .22), vec3(.26, .42, .82), tone), l), dawn);
    c = mix(c, c * .7, step(.8, fract((p.y + abs(p.x) * .4) * 2.2)) * step(t, 70.));
    c = mix(c, mix(vec3(.34, .46, .92), gold, dawn), step(facing, .2) * step(.1, n.y));
  } else if (m < 5.5) { // the lighthouse
    float band = step(abs(p.y - 5.), 1.3) + step(abs(p.y - 11.), 1.3);
    float side = step(.1, dot(n, L));
    c = mix(vec3(.17, .21, .44), vec3(.72, .78, 1.02), side);
    c = mix(c, mix(vec3(.45, .26, .02), vec3(1.2, .85, .08), side), band);
    c = mix(c, c * vec3(1.3, 1.12, .9) + .08, dawn);
    c = mix(c, c * .78, hatch * (1. - side));
    c = mix(c, vec3(.02, .02, .06), step(abs(abs(p.y - 8.) - 1.7), .06) + step(abs(abs(p.y - 8.) - 4.3), .06));
  } else if (m < 6.5) { c = vec3(2.3, 1.85, .75) * (.75 + .25 * step(.3, fract(atan(p.x - 20., p.z + 70.) * 2.55))); }
  else if (m < 7.5) { // iron
    c = mix(vec3(.012, .012, .035), vec3(.055, .065, .16), l);
    c = mix(c, mix(vec3(.32, .44, .90), gold, dawn), step(facing, .42));
    c = mix(c, mix(vec3(.20, .28, .70), gold, dawn), step(.5, n.z) * step(gE, .035));
  } else if (m < 8.5) { // the buoys
    float white = step(abs(p.y - .7), .18) * step(p.z, -5.) * step(-12., p.z);
    c = mix(vec3(.55, .05, .12), vec3(.95, .13, .14), step(fract(p.x * .5), .55));
    c = mix(c, vec3(.85, .86, 1.), white);
  } else if (m < 9.5) { return vec3(2.3, 1.75, .6); }
  else if (m < 11.5) { // wet pilings
    c = mix(vec3(.025, .016, .050), vec3(.13, .085, .17), l);
    c = mix(c, mix(vec3(.26, .14, .24), vec3(.62, .36, .26), l), dawn);
    c = mix(c, c * .6, step(.62, noise(vec2(atan(n.x, n.z) * 9., p.y * .7))));
    c = mix(c, mix(vec3(.30, .40, .85), gold, dawn), step(facing, .34));
  } else { // hills
    float fold = step(.5, noise(p.xy * vec2(.06, .14)));
    c = mix(vec3(.022, .028, .100), vec3(.040, .052, .165), fold);
    c = mix(c, mix(vec3(.30, .42, .76), vec3(.46, .60, .88), fold), dawn);
  }
  // what the answers put on every edge turned to them
  float orb = uC.w * step(m, 6.5) * step(.18, dot(n, toO / od)) * step(od, 24. + 7. * noise(p.xz * .5));
  c = mix(c, c + answer * .32, orb);
  c = mix(c, answer * 1.1, orb * step(facing, .35));
  return c * (.94 + .12 * noise(vec2(p.x * 2.3 + p.y, p.z * .7 + p.y * 2.)));
}

// what is behind the storm: morning blue, cumulus along the horizon, gold poured round the sun in flat steps
vec3 morning(vec3 rd) {
  float up = max(rd.y, 0.);
  vec3 c = mix(vec3(.72, .88, 1.02), vec3(.34, .66, 1.0), smoothstep(.03, .16, up));
  c = mix(c, vec3(.13, .40, .90), smoothstep(.2, .46, up));
  vec2 k = vec2(atan(rd.x, -rd.z) * 3.6 + uT * .06, rd.y * 9.);
  float lift = .62 * smoothstep(.05, .36, up);
  float n = fbm9(k + fbm(k * 2.1)) - lift, under = fbm9(k + vec2(0., -.2) + fbm(k * 2.1 + vec2(0., -.4))) - lift;
  c = mix(c, vec3(.62, .70, .98), step(.45, n));
  c = mix(c, vec3(1.08, 1.05, .98), step(.45, n) * step(.45, under));
  vec2 d = screen() - uSun; float r = length(d * vec2(1., 1.15)), a = atan(d.y, d.x);
  float rim = r + 34. * (noise(vec2(a * 9., uT * 1.5)) - .5);
  c = mix(c, vec3(1.25, 1.16, .78), .5 * step(rim, 290.));
  c = mix(c, vec3(1.45, 1.26, .62), .6 * step(rim, 180.));
  c = mix(c, vec3(1.9, 1.7, 1.0), step(rim, 92.));
  float fan = step(.58, noise(vec2(a * 11., uT * .8))) * .6 + step(.64, noise(vec2(a * 27. + 4., uT * 1.2))) * .4;
  c = mix(c, vec3(1.55, 1.38, .78), fan * .55 * smoothstep(60., 130., r) * exp(-r / 560.));
  return c;
}

vec3 heaven(vec3 rd) {
  float dawn = uA.z, up = max(rd.y, 0.), Rh = uA.y;
  // a sick violet light behind the wreck
  float behind = exp(-pow((rd.x - (C.x - uEye.x) / length(C - uEye.xz)) * 2.6, 2.));
  vec3 hor = mix(vec3(.050, .070, .235), vec3(.24, .17, .60), behind);
  vec3 c = mix(hor, vec3(.012, .018, .070), smoothstep(.0, .17, up));
  if (rd.y > .006) {
    float tc = (CH - uEye.y) / rd.y; vec2 q = uEye.xz + rd.xz * tc, d = q - C; float r = length(d);
    d = rot((Rh > 0. ? 2.0 : .5) * exp(-r / 42.) + uT * .08) * d;
    vec2 k = d * .060 + vec2(0, uT * .03);
    float w = fbm(k * .9 + 3.), n = fbm9(k + w * 1.7), m = fbm9(k + vec2(.06, .10) + w * 1.7);
    vec3 cl = vec3(.010, .014, .052);
    cl = mix(cl, vec3(.032, .048, .165), smoothstep(.42, .43, n));
    cl = mix(cl, vec3(.078, .12, .33), smoothstep(.54, .555, n));
    cl = mix(cl, vec3(.28, .40, .80), smoothstep(.54, .555, n) * smoothstep(.55, .51, m) * .85);
    cl *= 1. - .35 * dawn;
    // the wreck's two answers stain the cloud above it
    cl += mix(vec3(.24, .015, .12), vec3(.07, .18, .015), smoothstep(-12., 12., q.x - C.x)) * uC.w * exp(-r / 26.) * step(.47, n);
    c = mix(c, cl, smoothstep(.006, .06, rd.y));
    if (Rh > 0.) {
      // torn open from the middle: a ragged mouth, its lip white-hot, the cloud round it lit from inside and thrown outward
      float a = atan(d.y, d.x);
      float e = r * (1. + .5 * (noise(vec2(a * 3.5, 2.)) - .5) + .24 * (noise(vec2(a * 11., 7.)) - .5)) + 16. * (n - .5);
      float streak = step(.64, noise(vec2(a * 24., r * .05 - uT * 5.))) * step(Rh, e) * step(e, Rh * 1.75 + 14.);
      c = mix(c, vec3(1.35, 1.05, .52), streak * .9);
      c = mix(c, vec3(.34, .25, .52), step(e, Rh * 1.34 + 9.) * step(.47, n));
      c = mix(c, vec3(1.25, .84, .42), step(e, Rh * 1.18 + 5.) * step(.44, m));
      c = mix(c, vec3(2.0, 1.8, 1.15), step(e, Rh * 1.07 + 1.8));
      if (e < Rh) c = morning(rd);
    }
  }
  float all = smoothstep(140., 330., Rh);
  if (all > 0.) {
    vec3 day = morning(rd);
    // the last of the storm, scraps blown back into the corner with the light on their edges
    vec2 s = screen();
    float sc = fbm9(s * vec2(.005, .012) + vec2(uT * .35, 0.) + fbm(s * .01)) + .42 * smoothstep(560., 80., length((s - vec2(60., 0.)) * vec2(1., 1.9))) - .2;
    day = mix(day, vec3(1.5, 1.22, .6), step(.56, sc));
    day = mix(day, vec3(.13, .17, .44), step(.585, sc));
    day = mix(day, vec3(.055, .07, .24), step(.67, sc));
    c = mix(c, day, all);
  }
  return c;
}

void main() {
  vec2 s = screen() - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.), ro = uEye;
  float cz = dot(rd, uFwd);
  gPx = 1. / 360. / uLens;
  water(ro, rd); quays(ro, rd); tower(ro, rd); marks(ro, rd); pilings(ro, rd); shore(ro, rd);
  bool nearOnly = uNear < 1e4, sky = gM < .5;
  if (nearOnly && (sky || gT * cz > uNear)) discard;
  float dawn = uA.z, t = sky ? 1e5 : gT;
  vec3 c;
  if (sky) {
    c = heaven(rd);
    vec2 g = mat2(.707, -.707, .707, .707) * screen() / 11.;
    float k = .5 * smoothstep(300., 800., length(screen() - vec2(700., 280.))) * (1. - .9 * dawn);
    c = mix(c, vec3(.003, .005, .022), smoothstep(.1, -.05, length(fract(g) - .5) - k) * step(.02, k));
  } else {
    vec3 p = ro + rd * t;
    c = paint(p, gN, rd, t, gM);
    // ink on the edges, heavier near, wandering
    float w = lw(t) * (.55 + .9 * noise(vec2(p.x + p.z, p.y) * 1.7)), k = exp(-t / 140.);
    if (gM > 1.5 && gM != 6. && gE < w) c = mix(c, vec3(.022, .016, .045), .92 * k);
    float hz = 1. - exp(-max(t - 30., 0.) / 230.);
    hz = (floor(hz * 6.) + smoothstep(.8, 1., fract(hz * 6.))) / 6.;
    c = mix(c, mix(vec3(.085, .10, .31), vec3(.78, .84, 1.0), dawn), hz * .85);
    // the edge of the morning, running out over the water and up the walls
    if (uA.z > 0. && uA.w < 150.) c = mix(c, vec3(1.9, 1.5, .6), step(abs(length(p.xz - C) - uA.w + 2. * noise(p.xz * .4)), 2.) * .85);
  }
  if (!nearOnly) {
    if (dawn < 1.) { // the lighthouse sweeping
      vec3 top = vec3(20., 17.45, -70.), b = normalize(vec3(cos(uBeam), -.03, sin(uBeam))), w = ro - top;
      float B = dot(rd, b), D = dot(rd, w), E = dot(b, w), den = max(1. - B * B, 1e-4);
      float tr = (B * E - D) / den, sb = clamp((E - B * D) / den, 0., 46.);
      if (tr > 0. && tr < t) {
        float dist = length(w + rd * tr - b * sb), wid = .5 + .085 * sb;
        c = mix(c, vec3(1.45, 1.2, .55), (step(dist, wid) * .17 + step(dist, wid * .4) * .2) * (1. - sb / 52.) * (1. - dawn) * step(1., sb));
      }
    }
    if (dawn > 0.) { // hard rays pouring down out of the opening, over the whole harbour
      vec2 d = screen() - uJolt - uSun;
      float an = atan(d.x, d.y), r = length(d);
      float band = step(.57, noise(vec2(an * 12., uT * .7))) * .65 + step(.62, noise(vec2(an * 31. + 9., uT * 1.1))) * .35;
      c = mix(c, vec3(1.75, 1.45, .72), band * dawn * .34 * smoothstep(90., 240., r) * exp(-r / 900.) * smoothstep(-.1, .35, d.y / max(r, 1.)));
    }
    if (uA.y > 0.) { // shafts standing out of the torn sky down onto the sea
      vec2 s = screen() - uJolt, d = s - vec2(uSun.x, uSun.y - 170.);
      float an = atan(d.x, d.y), wide = smoothstep(2., 70., uA.y), beam = 0., core = 0.;
      for (int i = 0; i < 5; i++) {
        float f = float(i), e = abs(an + .98 - .43 * f - .07 * sin(f * 4.1)) / ((.04 + .03 * hash(vec2(f, 71.))) * (.4 + .6 * wide));
        beam = max(beam, 1. - smoothstep(.92, 1.05, e)); core = max(core, 1. - smoothstep(.36, .46, e));
      }
      float k = wide * smoothstep(60., 210., d.y) * (1. - .6 * smoothstep(13.25, 13.8, uT)) * (1. - .6 * smoothstep(540., 620., s.y));
      c = mix(c, vec3(1.7, 1.45, .78), (.36 * beam + .3 * core) * k);
      if (!sky && gM < 1.5) c = mix(c, vec3(1.9, 1.6, .7), beam * k * step(.48, noise(s * vec2(.035, .22) + vec2(0, uT * 3.))) * .8);
    }
  }
  o = vec4(c, 1);
}`;

// ---- the camera ------------------------------------------------------------------------------------------------------------------
// Low behind him as the beam goes out; then one move up and back, slow to start and fast through the middle, to stand off him
export function rig(t) {
  const push = ramp(BEAM, TEAR, t), k = smooth(0, 1, ramp(CRACK, 13.6, t) ** 1.2), d = ramp(13.5, 14.0, t);
  const eye = [mix(0, -2.5, k), mix(4, 10.5, k) + 0.5 * d, mix(-17 - 3 * push, -3, k) + 1.6 * d];
  const yaw = mix(-0.235, -0.19, k), fov = mix(50, 60, k), hy = 478 + 85 * smooth(BEAM, 12.9, t) * (1 - smooth(13.15, 13.6, t)) + 50 * Math.sin(Math.PI * k);
  const tan = (hy - 360) / (360 / Math.tan((fov * Math.PI) / 360));
  return { eye, to: [eye[0] + 10 * Math.sin(yaw), eye[1] + 10 * tan, eye[2] - 10 * Math.cos(yaw)], roll: mix(0.05, -0.02, smooth(TEAR, 13.6, t)) - 0.07 * Math.sin(Math.PI * k), fov };
}

// the harbour under this camera; near: only what stands closer than that depth, laid over the figure behind it
export function harbour(F, view, { t = 0, a = [0, 0, 0, 0], c = [0, 0, 0, 0], beam = 0, sun = [900, 110] } = {}, near = 1e4) {
  const { f, r, u, lens } = basis(view);
  F.g.draw(F.air.BEACON_HARBOUR, F.paint, { uT: t, uA: a, uC: c, uBeam: beam, uSun: sun, uNear: near, uEye: view.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uJolt: F.jolt }, near < 1e4 ? "over" : null);
}

// ---- drawn effects ------------------------------------------------------------------------------------------------------------------
// plate and timber of the wreck thrown up and out through the air the camera pulls back through, each at its own depth
export function debris(P, view, t) {
  const a = t - BREAK;
  if (a < 0) return;
  const fly = (1 - Math.exp(-a * 3.2)) / 3.2, lit = smooth(TEAR, 13.3, t);
  const list = Array.from({ length: 44 }, (_, i) => {
    const h = (n) => hash(i * 11 + n);
    const p = [(h(1) - 0.5) * 16 + (h(2) - 0.5) * 80 * fly, 8 + 10 * h(3) + (-8 + 50 * h(4)) * fly - 11 * a * a, -74 + (30 + 175 * h(5)) * fly];
    return { h, p, q: at(view, p) };
  }).filter(({ p, q }) => p[1] > 0 && q.z > 2.5).sort((m, n) => n.q.z - m.q.z);
  const gone = 1 - smooth(13.2, 13.62, t);
  if (gone <= 0) return;
  for (const { h, q } of list) {
    // a long plank is kept short: a big one bars the hole the eye is on
    const plank = h(9) > 0.62, r = Math.min(plank ? 42 : 80, (0.3 + 1.3 * h(6) ** 2) * q.k) * gone, th = h(7) * 6.28 + a * (h(8) - 0.5) * 13;
    const pts = (plank ? [[-1.7, -0.2], [1.5, -0.4], [1.9, 0], [1.4, 0.34], [-1.6, 0.3]] : [[-1, -0.6], [0.5, -0.8], [1.1, 0.1], [0.3, 0.75], [-0.7, 0.5]]).map(([x, y]) => [q.x + r * (x * Math.cos(th) - y * Math.sin(th)), q.y + r * (x * Math.sin(th) + y * Math.cos(th)), 1]);
    P.fill(pts, { col: mixc("#171a3c", h(10) > 0.5 ? "#453a78" : "#56364e", lit), ink: INK, inkW: Math.min(6, 1.5 + r * 0.06), rim: mixc("#6f8fff", "#ffd45a", lit), rimW: Math.min(14, r * 0.24), rimDir: [0.6, -0.8] });
    // one broken face turned to the light, so a near piece is a solid and not a card
    if (r > 24) P.fill([pts[0], pts[1], pts[2], [q.x + r * 0.15, q.y + r * 0.1, 1]], { col: mixc("#2b3566", "#a2603c", lit), clip: pts, ink: INK, inkW: 2.5 });
  }
}
// the blow as a beam going away from us into the wreck: thick at the mitt, thin at the far end, rings running down it
export function lance(P, from, to, w0, w1, t, k = 1) {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, f = Math.floor(t * 24 + 1e-6);
  const spot = (s, v) => [from[0] + dx * s - uy * v, from[1] + dy * s + ux * v];
  const ray = (wk, jag, seed) => {
    const up = [], down = [];
    for (let i = 0; i <= 12; i++) { const s = (i / 12) * k, h = 0.5 * wk * mix(w0, w1, s ** 0.6); up.push([...spot(s, h + jag * hash(i * 3 + f + seed) * (1 - s * 0.6)), 1]); down.push([...spot(s, -h - jag * hash(i * 5 + f + seed) * (1 - s * 0.6)), 1]); }
    return [...up, ...down.reverse()];
  };
  P.fill(ray(1.75, 34, 1), { col: "#ff8a10", a1: 0.5, soft: 30, wob: 0 });
  P.fill(ray(1, 20, 9), { col: "#ffd21f", ink: INK, inkW: 6 });
  P.fill(ray(0.52, 9, 17), { col: [2.5, 2.3, 1.5] });
  for (let i = 0; i < 4; i++) {
    const s = (((i / 4 + t * 2.3) % 1) * 0.92 + 0.04) * k, r = mix(w0, w1, s ** 0.6) * 0.86, [cx, cy] = spot(s, 0);
    const q = Array.from({ length: 11 }, (_, j) => { const a = -1.57 + (j / 10) * 3.14159, u = Math.cos(a) * r * 0.34, v = Math.sin(a) * r; return [cx + ux * u - uy * v, cy + uy * u + ux * v]; });
    P.line(q, q.map((_, j) => 2 + 13 * Math.sin((j / 10) * 3.14159) * (1 - s * 0.6)), INK); P.line(q, q.map((_, j) => 7 * Math.sin((j / 10) * 3.14159) * (1 - s * 0.6)), "#fff3b0");
  }
}
// the two-faced wreck as one flat shape, for the frames where only the shape counts. (x, y) its middle, s its scale
export function hulk(P, x, y, s, col, o = {}) {
  const put = (q) => q.map(([u, v]) => [x + u * s, y + v * s, 1]);
  const body = [[-330, 210], [-300, 90], [-360, 50], [-290, 20], [-300, -130], [-250, -175], [-150, -190], [-70, -150], [-50, -250], [-20, -150], [0, -100], [40, -160], [90, -290], [100, -155], [190, -195], [280, -170], [312, -110], [298, 20], [370, 50], [300, 95], [340, 210]];
  P.fill(put(body), { col, ...o });
  for (const m of [-1, 1]) {
    P.fill(put([[m * 250, -40], [m * 208, -10], [m * 176, -36], [m * 146, -4], [m * 116, -30], [m * 80, -6], [m * 62, -40], [m * 70, 52], [m * 104, 30], [m * 136, 60], [m * 170, 34], [m * 200, 64], [m * 236, 30]]), { col: o.maw ?? "#ffffff", wob: 0 });
    P.fill(put([[m * 232, -128], [m * 92, -96], [m * 118, -72], [m * 200, -82]]), { col: o.maw ?? "#ffffff", wob: 0 });
  }
}
// a long many-pointed burst
export function spikes(P, x, y, r0, r1, n, col, a0 = 0, seed = 0, o = {}) {
  P.fill(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i / (n * 2)) * 6.28319, r = i % 2 ? r0 : r1 * (0.55 + 0.75 * hash(i + seed)); return [x + r * Math.cos(a), y + r * Math.sin(a), 1]; }), { col, wob: 0, ...o });
}
// the pier head he comes down on: sunlit stone, so that his boots stand out against it
export function pier(P, { x = 330, y = 640, day = 1 } = {}) {
  const top = [[x - 340, y - 22, 1], [x + 250, y - 22, 1], [x + 300, y + 16, 1], [x - 382, y + 16, 1]];
  const face = [[x - 382, y + 16, 1], [x + 300, y + 16, 1], [x + 284, y + 260, 1], [x - 366, y + 260, 1]];
  P.fill(face, { col: mixc("#141a48", "#a8606c", day), col2: mixc("#080a22", "#3c2458", day), grad: [x, y + 16, x, y + 150], ink: INK, inkW: 6 });
  for (let r = 0; r < 4; r++) { const v = y + 42 + r * 34; P.line([[x - 380, v], [x + 298 - r * 2, v - 2]], [4, 4], INK, { clip: face }); for (let u = x - 360 + (r % 2) * 60; u < x + 280; u += 128) P.line([[u, v - 34], [u - 3, v]], [3.5, 3.5], INK, { clip: face }); }
  P.fill(top, { col: mixc("#2a3670", "#ffd890", day), ink: INK, inkW: 6, rim: mixc("#8fa8ff", "#fff6d0", day), rimW: 8, rimDir: [0, -1] });
  P.line([[x - 382, y + 16], [x + 300, y + 16]], [8, 8], INK);
  // an iron bollard at the corner
  const bx = x + 236;
  P.fill([[bx - 26, y - 4, 1], [bx - 18, y - 56], [bx - 34, y - 70], [bx - 20, y - 86], [bx + 20, y - 86], [bx + 34, y - 70], [bx + 18, y - 56], [bx + 26, y - 4, 1]], { col: mixc("#10163c", "#4a3060", day), ink: INK, inkW: 6, rim: mixc("#8fa8ff", "#ffd45a", day), rimW: 9, rimDir: [0.8, -0.5] });
}

export function star(P, x, y, r, col = [2.8, 2.6, 1.8]) { glint(P, x, y, r, col); glint(P, x, y, r * 0.45, [3, 3, 2.8]); }
// a ring torn into strokes, running out from (x, y): the shock of a blow
export function shock(P, x, y, radius, w, col = "#fff6d0", n = 11) {
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 6.283 + 0.3 * hash(i), rad = radius * (0.92 + 0.16 * hash(i + 4));
    const q = Array.from({ length: 7 }, (_, j) => { const a = a0 + (j / 6) * (4.6 / n); return [x + rad * Math.cos(a), y + rad * 0.7 * Math.sin(a)]; });
    const wd = q.map((_, j) => w * Math.sin((j / 6) * 3.14159));
    P.line(q, wd.map((v) => v + 7), INK); P.line(q, wd, col);
  }
}

// The world of Still Flame: night over a sea of cloud, the broken ring of stone floating in it, two blind stone seals outside the ring,
// the one flame in its three states, the floor bursting, and the twenty-three stones with the line through them.
// Space: y up, metres, the floor at y 0 and the ring centred on the origin. load(F) once, then draw far to near.
import { clamp, hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { at, march, space, stand } from "../space.js";
import { facet, oval, zig } from "./still-flame-set.js";

export const HERO = [0, 0, 4.2];
export const RIVAL = [0, 0, -4];
export const HAND = [0.55, 0.95, 4.2]; // his hanging fist, where the line is anchored

// ---- the night, and the cloud sea under it. A ring of air opens the clouds two ways. uB: a direction and an angle, the clouds torn
// open round it to bare night (any camera). uA: centre x, z, radius, edge light of a hole in the sea below (seen from high up) ---------
const SKY = glsl`
#define STEPS 1
float map(vec3 p) { return 1e5; }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) { return vec4(0); }
float billow(vec2 p) {
  vec2 i = floor(p), f = fract(p); float h = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), d = g + hash2(i + g) - f; float R = .6 + .35 * hash(i + g + 7.);
    h = max(h, sqrt(max(0., R * R - dot(d, d))));
  }
  return h;
}
// the top of row f of the cloud sea toward w: nearer rows stand lower and have bigger heads
float rowTop(vec2 w, float f) {
  vec2 a = rot(uT * .001 * f) * w * (13. - 1.45 * f) + vec2(f * 23.7, f * 9.1);
  return -.006 - .016 * f - .0068 * f * f + (.011 + .0075 * f) * (billow(a) - .55) * 2. + (.0045 + .0022 * f) * (billow(a * 3.2 + 7.) - .5) * 2. + .0016 * (noise(a * 14.) - .5);
}
vec4 air(vec3 rd, float t) {
  float h = rd.y;
  vec2 w = normalize(rd.xz + vec2(0, 1e-5));
  vec3 hor = vec3(.058, .046, .165), col = mix(hor, vec3(.006, .004, .024), smoothstep(-.02, .55, h));
  // torn night cloud high up, two hard tones
  vec2 q = rd.xz / (abs(h) + .45) * 2.1 + vec2(0, h * 5.);
  float n = fbm9(q + 1.7 * vec2(fbm(q * 1.7 + 3.), fbm(q * 1.7 + 9.)));
  col = mix(col, vec3(.04, .03, .11), smoothstep(.55, .556, n) * .75);
  col = mix(col, vec3(.075, .052, .17), smoothstep(.645, .652, n) * .6);
  vec2 s = rd.xz / (abs(h) + .6) * 46., c = floor(s); float k = hash(c + 9.);
  if (k > .93 && h > .03) col += vec3(.45, .52, .95) * smoothstep(.13, .03, length(s - c - .5 - (hash2(c) - .5) * .7)) * (k - .93) * 12. * step(n, .55);
  vec3 bare = col;
  // banks of cloud standing round the horizon, the farthest the palest, each with a lit crown
  for (int i = 0; i < 3; i++) {
    float f = float(i); vec2 a = w * (5. + 2. * f) + vec2(f * 17., f * 5.3);
    float top = .15 - .055 * f + .07 * (billow(a) - .55) + .035 * (billow(a * 2.7 + 3.) - .5) + .07 * (fbm(w * 1.6 + f * 4.) - .5);
    float d = top - h + .006 * (fbm9(w * 40. + vec2(0, h * 60.)) - .5);
    vec3 body = mix(vec3(.07, .055, .2), vec3(.022, .017, .07), f / 2.), crown = mix(vec3(.2, .15, .46), vec3(.1, .085, .28), f / 2.);
    vec3 cl = mix(body, crown, smoothstep(.0085, .0075, d));
    cl = mix(cl, mix(body, crown, .4), smoothstep(.0075, .0085, d) * smoothstep(.021, .019, d));
    cl = mix(cl, body * .7, smoothstep(.045, .047, d));
    col = mix(col, cl, smoothstep(-.0012, .0012, d));
  }
  // the sea of cloud below, row on row of heads toward the eye, each crown lit on the side that faces the key
  if (h < .03) {
    for (int i = 0; i < 8; i++) {
      float f = float(i), top = rowTop(w, f), d = top - h;
      if (d < -.0015) continue;
      float lit = clamp((rowTop(rot(.012) * w, f) - top) * -55. + .55, .12, 1.), cw = (.0035 + .0024 * f) * lit, near = f / 7.;
      vec3 body = mix(vec3(.056, .045, .16), vec3(.017, .013, .058), near), crown = mix(vec3(.14, .118, .36), vec3(.17, .145, .45), near);
      vec3 cl = mix(body, crown, smoothstep(cw + .0005, cw - .0005, d));
      cl = mix(cl, mix(body, crown, .38), smoothstep(cw - .0005, cw + .0005, d) * smoothstep(cw * 2.7 + .0005, cw * 2.7 - .0005, d + .002 * (noise(w * 90.) - .5)));
      cl = mix(cl, body * .62, smoothstep(.016 + .006 * f, .017 + .006 * f, d + .008 * (fbm(w * 26. + vec2(0, h * 40.)) - .5)));
      col = mix(col, cl, smoothstep(-.0012, .0012, d));
    }
    // the ring of air: the clouds driven out from under him
    if (h < -.004 && uA.z > 0.) {
      float tt = (uEye.y + 9.) / -h, d = length(uEye.xz + rd.xz * tt - uA.xy) + 5. * (fbm(rd.xz * 30.) - .5);
      col = mix(col, col * .3, smoothstep(uA.z + .6, uA.z - .6, d));
      col += vec3(.55, .5, 1.) * uA.w * (smoothstep(1.6, .2, abs(d - uA.z)) + .35 * smoothstep(5., 0., abs(d - uA.z * 1.18)));
    }
  }
  col *= .96 + .08 * fbm(w * 90. + vec2(0, h * 420.));
  // the clouds blown open in a ring: the edge rolls back in round heads, lit by the blast
  if (uB.w > 0.) {
    vec3 u = normalize(cross(uB.xyz, vec3(0, 1, 0))), v = cross(u, uB.xyz);
    vec2 q = vec2(dot(rd, u), dot(rd, v)), c = q / max(length(q), 1e-4);
    float e = length(rd - uB.xyz) - uB.w * (1. + .2 * (billow(c * 5.5 + uB.w * 3.) - .55) + .09 * (billow(c * 15. + 3.) - .5));
    float px = .0025;
    // through the hole, pale sky: the night above the night, lightest at its heart, a few stars left in it
    vec3 pale = mix(vec3(.66, .76, .98), vec3(.24, .3, .66), smoothstep(0., uB.w * 1.05, length(rd - uB.xyz))) + bare * .6;
    col = mix(col, mix(bare, pale, .25 + .75 * uK), smoothstep(px, -px, e));
    vec3 lip = mix(vec3(.12, .1, .33), vec3(.24, .2, .56), smoothstep(.014 + px, .014 - px, e));
    col = mix(col, lip, smoothstep(-px, px, e) * smoothstep(.04 + px, .04 - px, e + .016 * (billow(q * 26.) - .5)) * uK);
  }
  return vec4(col, 1);
}`;

// ---- the ring. uA, uB: cracks from a point (x, z, reach, 1; above 1 they glow). uC: the flame's pool of light (x, z, radius, strength).
// uD: the rival's shadow (x, z, radius, strength). uK: how deep the floor is driven in round uA -------------------------------------------
const RING = glsl`
#define KEY normalize(vec3(.45, .72, .52))
float kerb(vec3 p, float i, float da) {
  float a = (i + .5) * da, h = hash(vec2(i, 3.)); if (h < .24) return 1e3;
  vec2 c = vec2(cos(a), sin(a));
  vec3 q = vec3(dot(p.xz, c) - 13.3, p.y, dot(p.xz, vec2(-c.y, c.x)));
  float H = .22 + step(.55, h) * hash(vec2(i, 9.)) * 1.3;
  q.xy = rot(.22 * (hash(vec2(i, 5.)) - .5)) * q.xy;
  return box(q - vec3(0, H * .5, 0), vec3(.62, H * .5 + .04, da * 13.3 * .43), .07);
}
float column(vec3 p, float a, float H, float lean) {
  vec3 q = p - vec3(12.2 * cos(a), 0, 12.2 * sin(a));
  q.xy = rot(lean) * q.xy;
  float d = max(length(q.xz) - .62, q.y - H - 1.1 * (noise3(q * 1.7 + a) - .5));
  d = max(d, -q.y - .4);
  return min(d, box(q - vec3(0, .18, 0), vec3(.85, .2, .85), .05));
}
float map(vec3 p) {
  float r = length(p.xz), a = atan(p.z, p.x);
  // the floor slab, its edge bitten out in places
  float d = max(r - 14.1 - 1.1 * (noise(vec2(a * 9., 2.)) - .5) + 1.6 * smoothstep(.62, .8, noise(vec2(a * 3.1, 8.))), max(p.y, -p.y - 1.4));
  d = max(d, -(length(p.xz - 15.6 * vec2(cos(2.1), sin(2.1))) - 3.4));
  d = max(d, -(length(p.xz - 15.4 * vec2(cos(-.7), sin(-.7))) - 2.8));
  // under it, rock hanging
  float keel = max(r - max(.5, 12.6 + (p.y + 1.4) * 2.1) , max(p.y + 1.2, -p.y - 7.));
  if (p.y < -.9) keel += 1.5 * (noise3(p * .55) - .5) + .5 * (noise3(p * 1.7) - .5);
  d = min(d, keel * .75);
  float da = 6.2831853 / 38., i = floor(a / da), j = i + (fract(a / da) > .5 ? 1. : -1.);
  if (abs(r - 13.3) < 3.) d = min(d, min(kerb(p, i, da), kerb(p, j, da)));
  else d = min(d, max(abs(r - 13.3) - 2., p.y - 1.8));
  if (r > 9.) {
    d = min(d, column(p, .45, 1.9, .06)); d = min(d, column(p, 2.45, 3.0, -.05)); d = min(d, column(p, 3.55, 5.4, .03));
    d = min(d, column(p, 4.25, 2.2, -.11)); d = min(d, column(p, 5.2, 6.2, .02)); d = min(d, column(p, 5.85, 3.4, .09));
  } else d = min(d, max(9.8 - r, p.y - 7.));
  if (uK > 0.) {
    vec2 q = p.xz - uA.xy; float rr = length(q), an = atan(q.y, q.x);
    d = max(d, -(length(p - vec3(uA.x, 7. - 1.15 * uK, uA.y)) - 7. + .8 * (noise3(p * 1.3) - .5)));
    // slabs heaved up round the hole
    float na = 6.2831853 / 11., k = floor(an / na); float m = (k + .5) * na;
    vec3 s = vec3(dot(q, vec2(cos(m), sin(m))) - 4.1 - .5 * hash(vec2(k, 1.)), p.y - .12 * uK, dot(q, vec2(-sin(m), cos(m))));
    s.xy = rot(-(.35 + .35 * hash(vec2(k, 2.))) * uK) * s.xy;
    d = min(d, box(s, vec3(.75, .16, .62 + .3 * hash(vec2(k, 4.))), .03) * .8);
    d *= .9;
  }
  return d;
}
float line(float d, float w, float px) { return smoothstep(w + px, w - px, abs(d)); }
float crack(vec2 q, vec4 c, float px) {
  vec2 d = q - c.xy; float r = length(d); if (c.w <= 0. || r > c.z || c.z <= 0.) return 0.;
  float a = atan(d.y, d.x) + (noise(vec2(r * 1.1, c.x + 3.)) - .5) * 1.1 / (1. + r * .25) + (noise(vec2(r * 4., c.y)) - .5) * .25 / (1. + r * .3);
  float u = a * 9. / 6.2831853, id = floor(u + .5), dist = abs(u - id) * 6.2831853 / 9. * r;
  float L = c.z * (.45 + .55 * hash(vec2(mod(id, 9.), c.x)));
  float m = line(dist, max(0., .11 * (1. - r / L)), px) * step(r, L);
  float ring = r - c.z * .34 + (noise(vec2(a * 4., 1.)) - .5) * .9;
  m = max(m, line(ring, .045, px) * step(.46, noise(vec2(a * 2.3, 7.))));
  return max(m, line(r - .5, .09, px) * .9);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float px = t / 360. / uLens, r = length(p.xz), a = atan(p.z, p.x), sun = lit(p, n, KEY), ink = 1.;
  vec3 col;
  if (n.y > .7 && p.y > -1.25 && p.y < .06) {
    // the flagged floor: rings of dressed slabs, no two the same tone
    float band = r < 2.4 ? 0. : r < 5.4 ? 1. : r < 8.6 ? 2. : r < 11.4 ? 3. : 4.;
    float N = band < .5 ? 6. : 8. + 6. * band, u = a * N / 6.2831853 + band * .37, id = floor(u);
    float tone = hash(vec2(band * 9. + 1., id));
    col = sun > .5 ? mix(vec3(.125, .108, .27), vec3(.165, .14, .34), tone) : mix(vec3(.052, .044, .15), vec3(.068, .056, .18), tone);
    float grain = fbm(p.xz * 1.7);
    col = mix(col, col * .72, smoothstep(.56, .575, grain));
    col = mix(col, col * 1.3, smoothstep(.40, .385, grain) * .6);
    float joint = min(abs(r - 2.4), min(abs(r - 5.4), min(abs(r - 8.6), abs(r - 11.4))));
    joint = min(joint, (.5 - abs(fract(u) - .5)) * r * 6.2831853 / N);
    float jw = max(.028, px * .9);
    col = mix(col, vec3(.015, .01, .05), line(joint, jw, px) * smoothstep(48., 22., t));
    col = mix(col, col * 1.55, line(joint - jw * 2.2, jw * .7, px) * sun * smoothstep(40., 18., t));
    // an old carved circle at the heart of it
    col = mix(col, vec3(.02, .014, .065), max(line(r - 1.7, .05, px), line(r - 10., .07, px) * step(.3, noise(vec2(a * 5., 3.)))));
    // chips and hairlines
    float hl = abs(noise(p.xz * .9 + 11.) - .5);
    col = mix(col, vec3(.02, .014, .065), line(hl, .006, px * .2) * step(.68, noise(p.xz * .5)));
  } else {
    float k = dot(n, KEY);
    col = k > .5 && sun > .5 ? vec3(.165, .14, .35) : k > -.05 ? vec3(.078, .066, .2) : vec3(.035, .028, .11);
    col *= .9 + .25 * step(.55, fbm(p.xz * 1.3 + p.y * 1.9));
    if (r > 9. && p.y > .4) col = mix(col, vec3(.014, .01, .05), line(fract(p.y / 1.15) - .5, .018, px / 1.15));
    if (p.y < -.6) { col = mix(vec3(.028, .02, .086), vec3(.082, .05, .21), step(.3, -n.y + .3 * noise3(p * .9))) ; col = mix(col, vec3(.014, .009, .048), line(noise3(p * .8) - .5, .02, px * .5)); }
    col = mix(col, vec3(.2, .24, .56), step(dot(n, -rd), .36) * step(.3, n.x + n.y * .3) * .8);
  }
  // the rival's shadow, ragged, and the flame's light in two hard rings
  if (uD.w > 0.) {
    float d = length((p.xz - uD.xy) * vec2(1.25, .7)) + 1.4 * (noise(p.xz * .9) - .5);
    col = mix(col, vec3(.012, .007, .034), smoothstep(uD.z + px, uD.z - px, d) * uD.w);
  }
  if (uC.w > 0. && n.y > .3) {
    float d = length(p.xz - uC.xy) + .9 * (noise(p.xz * 1.5) - .5);
    col += uC.w * (vec3(.01, .11, .14) * smoothstep(uC.z * .42 + px, uC.z * .42 - px, d) + vec3(.035, .045, .17) * smoothstep(uC.z + px, uC.z - px, d));
  }
  float m = max(crack(p.xz, uA, px), crack(p.xz, uB, px));
  if (m > 0. && n.y > .4) {
    float hot = clamp(max(uA.w, uB.w) - 1., 0., 1.);
    col = mix(col, mix(vec3(.006, .003, .016), vec3(1.5, .42, .04), hot * smoothstep(.55, 1., m)), m);
  }
  return vec4(col, ink);
}
vec4 air(vec3 rd, float t) {
  return vec4(.055, .044, .158, smoothstep(22., 75., t) * .55);
}`;

// ---- the one flame. uB: foot x, foot y, height, state (0 torn .. 1 whole; between, gathering). uA.x: 1 draws only the sheet that passes
// in front of his legs. uA.y: the frame's roll. uA.a: the lamp, 1 full .. 0 turned right down ------------------------------------------
const FLAME = glsl`
float candle(vec2 q, float W, float H) {
  float u = q.y / H;
  if (u < 0.) return length(vec2(q.x * .8, q.y));
  if (u > 1.) return length(vec2(q.x, q.y - H));
  float w = u < .22 ? W * sqrt(max(0., 1. - .75 * pow((.22 - u) / .22, 2.))) : W * pow(max(0., 1. - pow((u - .22) / .78, 1.7)), 1.2);
  return (abs(q.x) - w) * .9;
}
float S, T, W, H;
// the flame as tongues: torn, they lie apart and ragged; gathering, each bows in over the middle; whole, they lie exactly on one another
float body(vec2 q, float ws, float hs) {
  float d = 1e5, m = smoothstep(0., .72, S), in_ = smoothstep(0., .45, S);
  for (int k = 0; k < 5; k++) {
    float f = float(k);
    float off = k == 0 ? -1.3 : k == 1 ? 1.05 : k == 2 ? -.15 : k == 3 ? .46 : 1.75;
    float hh = k == 0 ? .34 : k == 1 ? .28 : k == 2 ? .52 : k == 3 ? .3 : .16;
    float ww = k == 0 ? .34 : k == 1 ? .3 : k == 2 ? .46 : k == 3 ? .26 : .2;
    float lean = k == 0 ? -.7 : k == 1 ? .8 : k == 2 ? -.4 : k == 3 ? .5 : 1.1;
    float a = mix(hh, 1., m), b = mix(ww, 1., m), hk = H * hs * a, u = clamp(q.y / hk, 0., 1.), torn = pow(1. - S, 2.6);
    float bow = mix(lean, -off * .95, in_) * (1. - m);
    float x = q.x - W * off * (1. - m) - W * bow * u * u;
    x += W * (.5 * torn * (noise(vec2(q.y / H * 11. - T * 5., f * 9.)) - .5) + .2 * torn * (noise(vec2(q.y / H * 30. - T * 11., f * 3.)) - .5) + .3 * (1. - m) * sin(u * 5. - T * 6. + f * 2.)) * (.2 + u);
    d = min(d, candle(vec2(x, q.y), W * ws * b, hk));
  }
  return d;
}
float fill(float d, float s) { return smoothstep(s, -s, d); }
void main() {
  vec2 p = sheet() - uB.xy;
  float c = cos(uA.y), sn = sin(uA.y), lamp = uA.a;
  p = mat2(c, -sn, sn, c) * p;
  vec2 q = vec2(p.x, -p.y);
  S = smoothstep(0., 1., uB.w); T = floor(uT * 12.) / 12.;
  H = uB.z * mix(.05, 1., lamp); W = uB.z * .215 * mix(.16, 1., sqrt(lamp)) * (1. - uA.z);
  float on = smoothstep(0., .08, lamp) * uK;
  if (uA.x > .5) { // the front sheet: only light, rising over his legs
    float d = body(q, .66, .34), rise = smoothstep(H * .3, 0., q.y);
    vec3 add = vec3(.04, .4, .5) * fill(d, 14.) * .16 * rise + vec3(.35, .85, .9) * (exp(-abs(d) / 7.) * .18 + smoothstep(2.2, .2, abs(d)) * .22) * rise;
    o = vec4(add * on, 0); return;
  }
  float d0 = body(q, 1., 1.), px = 1.2, hot = mix(.82, 1., S);
  vec3 col = vec3(0); float a = 0.;
  for (int j = 0; j < 5; j++) {
    float ws = j == 0 ? 1. : j == 1 ? .77 : j == 2 ? .6 : j == 3 ? .43 : .25, hs = j == 0 ? 1. : j == 1 ? .9 : j == 2 ? .72 : j == 3 ? .53 : .34;
    vec3 in_ = j == 0 ? vec3(.13, .055, .48) : j == 1 ? vec3(.075, .08, .45) : j == 2 ? vec3(.02, .3, .55) : j == 3 ? vec3(.14, .66, .7) : vec3(.42, .86, .84);
    vec3 sk = j == 0 ? vec3(.6, .46, 1.) : j == 1 ? vec3(.3, .42, 1.) : j == 2 ? vec3(.38, .92, .95) : vec3(.82, 1., .97);
    float d = j == 0 ? d0 : body(q - vec2(0, H * .012 * float(j)), ws, hs), u = clamp(q.y / (H * hs), 0., 1.), k = fill(d, j == 1 || j == 3 ? 5. : px);
    vec3 cl = mix(in_, sk, exp(min(d, 0.) / (W * .09 + 1.)) * .42 + exp(min(d, 0.) / (W * .022 + 1.)) * .22) * hot;
    cl = mix(cl, sk, smoothstep(2.6, .3, abs(d)) * (j == 1 || j == 3 ? .25 : .9) * (1. - .15 * u));
    cl *= 1. + .1 * (fbm(vec2(q.x / (W * (1.02 - u * u)) * 14., q.y / H * 2.)) - .5) * 2.;
    float e = max(k, j == 0 ? smoothstep(2.4, .4, abs(d)) : 0.);
    col = mix(col, cl, e); a = max(a, e * (j == 0 ? mix(.86, .97, S) : 1.));
  }
  vec3 glow = (vec3(.1, .05, .55) * exp(-max(d0, 0.) / (W * .34 + 2.)) * .85 + vec3(.16, .1, .5) * exp(-max(d0, 0.) / (W * .07 + 2.)) * .5) * (1. - a);
  // shreds of it torn loose, climbing: leaning slivers, pointed at both ends
  for (int k = 0; k < 9; k++) {
    float f = float(k), h = hash(vec2(f, 4.)), r = fract(T * (.55 + .5 * h) + hash(vec2(f, 1.)));
    float side = hash(vec2(f, 2.)) - .5;
    vec2 at_ = vec2(side * W * 3.4 + 9. * sin(T * 7. + f), H * (.14 + .3 * h + .3 * r));
    float g = side * 1.3 + .5 * sin(T * 5. + f);
    vec2 v = mat2(cos(g), sin(g), -sin(g), cos(g)) * (q - at_);
    float L = H * (.035 + .05 * h) * (1. - r) + 1., u = clamp(v.y / L, -1., 1.);
    float d = max(abs(v.x - L * .22 * u * u * sign(side)) - L * .16 * pow(1. - u * u, 1.3), abs(v.y) - L);
    float e = fill(d, 1.2) * pow(1. - S, 2.5);
    col = mix(col, mix(vec3(.12, .1, .7), vec3(.25, .75, .85), h), e); a = max(a, e);
  }
  o = vec4(col * a * on + glow * on, a * on);
}`;

export function load(F) {
  space(F, "SF_SKY", SKY);
  space(F, "SF_RING", RING);
  F.shader("SF_FLAME", FLAME);
}

// open: { at: world point, r: radians, rim: 0..1 }: the ring of air in the clouds behind that point
export function sky(F, view, t, { hole = [0, 0, 0, 0], open } = {}) {
  const b = open ? [...unit(sub(open.at, view.eye)), open.r] : [0, 0, 0, 0];
  march(F, "SF_SKY", view, { t, k: open?.rim ?? 1, a: hole, b });
}
// cracks: up to two of [x, z, reach, strength]; glow, shadow: [x, z, radius, strength]; crater 0..1 round the first crack
export function ground(F, view, t, { cracks = [], glow = [0, 4.2, 0, 0], shadow = [0, 0, 0, 0], crater = 0 } = {}) {
  const [a = [0, 0, 0, 0], b = [0, 0, 0, 0]] = cracks;
  march(F, "SF_RING", view, { t, k: crater, a, b, c: glow, d: shadow, far: 300, ink: 1.8, step: 0.9 });
}

// the flame in sheet terms: foot at (x, y), `h` tall, state 0 torn .. 1 whole, lamp 1 .. 0
// thin 0 .. 1 draws it in to a needle
export function flame(F, x, y, h, { state = 1, t = 0, lamp = 1, front = false, roll = 0, k = 1, thin = 0, cam = {} } = {}) {
  F.sky("SF_FLAME", { t, a: [front ? 1 : 0, roll, thin], aa: lamp, b: [x, y, h, state], k, blend: "over", ...cam });
}
// the same, standing at a point of the world, `m` metres tall
export function flameAt(F, view, p, m, o = {}) {
  const a = at(view, p);
  if (a.z > 0.2) flame(F, a.x, a.y, a.k * m, { roll: view.roll ?? 0, ...o });
}
// a drawn figure of the 1280 x 720 sheet stood at a world point: its sheet point (ax, foot) on p, `px` sheet px of it `m` metres
export function figureAt(F, view, p, draw, o = {}) {
  const s = stand(F, view, p, { ax: 640, foot: 720, px: 640, m: 3.6, ...o });
  if (s.z > 0.2) F.cels(draw, s);
}

// ---- the two blind stone seals. Drawn 1000 tall, foot of the plinth at 0, 0, facing right -------------------------------------------------
const ROCK = { dark: "#0e0b26", base: "#1a1642", lit: "#2b2664", hi: "#554ba6" };
// near: its eyes burn; far off they are only embers of cold, so that they never outshine him
function colossus(P, open, t, seed, near) {
  const o = (seed > 1 ? { key: [-0.66, -0.75] } : { key: [0.66, -0.75] });
  const block = (q, i, extra) => facet(P, q, { tones: ROCK, seed: seed * 40 + i, ink: 2.6, ridge: 0.08, ...o, ...extra });
  const whole = seed < 2;
  // the second has lost the crown of its head
  const body = [[-300, -90], [-330, -250], [-290, -430], [-206, -560], [-168, -690], [-160, -800], ...(whole ? [[-118, -892], [-30, -946], [76, -942]] : [[-132, -850, 1], [-70, -812, 1], [-44, -880, 1], [6, -832, 1], [52, -906, 1], [96, -860, 1]]), [154, -892], [190, -830], [262, -812], [300, -760], [288, -704], [224, -672], [150, -652], [188, -560], [252, -440], [274, -300], [262, -160], [250, -90]];
  // broken to flats and corners by the weather
  P.fill(body.map(([x, y]) => [x + 14 * (hash(x + y) - 0.5), y + 14 * (hash(x - y) - 0.5), 1]), { col: ROCK.base, col2: ROCK.dark, grad: [0, -600, -60, -100], hard: 0.55, jag: 40, ink: "#05030f", inkW: 4, tex: 0.6, rim: ROCK.hi, rimW: 16, rimDir: [0.9, -0.3] });
  const c = { clip: body };
  P.fill([[-340, -60], [-340, -440], [-200, -600], [-150, -900], [-20, -960], [-70, -760], [-120, -560], [-170, -300], [-130, -60]], { ...c, col: "#0b0920", a1: 0.85 });
  // the courses of masonry, sagging with the body's round
  for (let i = 0; i < 9; i++) {
    const y = -150 - i * 88;
    P.line([[-360, y - 26], [-60, y + 16], [320, y - 22]], [2.6, 2.6], "#05030f", { ...c, a1: 0.9 });
    P.line([[-360, y - 20], [-60, y + 22], [320, y - 16]], [1.4, 1.4], ROCK.hi, { ...c, a1: 0.45 });
    for (let j = 0; j < 4; j++) { const x = -280 + j * 160 + 70 * hash(seed * 9 + i * 4 + j); P.line([[x, y - 8], [x + 6, y + 80]], [2.2, 2.2], "#05030f", { ...c, a1: 0.75 }); }
  }
  // the fore flippers resting down its front
  const flip = [[20, -480], [110, -450], [170, -340], [236, -210], [356, -130], [372, -92], [220, -90], [140, -180], [74, -290], [20, -390]];
  P.fill(flip, { col: ROCK.lit, col2: ROCK.base, grad: [200, -300, 60, -120], hard: 0.7, ink: "#05030f", inkW: 3.6, tex: 0.6, shade: ROCK.dark, shadeW: 40 });
  for (const q of [[[250, -96], [292, -132]], [[298, -94], [330, -122]]]) P.line(q, [5, 2], "#05030f");
  // head: brow ledge and a blunt snout worn to blocks
  if (whole) block([[-40, -872], [70, -920], [176, -868], [210, -820], [90, -830], [-30, -830]], 1);
  block([[150, -812], [268, -800], [318, -752], [300, -690], [208, -672], [150, -716]], 2);
  P.line([[160, -740], [240, -712], [306, -718]], [2, 9, 3], "#05030f");
  // the lids: shut stone; then it splits and a narrow cold eye looks out of the split
  for (const [x, y, w] of [[44, -792, 56], [146, -786, 40]]) {
    P.fill(oval(x, y + 2, w, 24), { col: "#0a0820", a1: 0.9 });
    P.line([[x - w, y - 12], [x, y + 8], [x + w, y - 6]], [2, 12, 2], "#05030f");
    if (open > 0.01) {
      const h = 13 * open;
      P.fill([[x - w * 0.9, y - 4, 1], [x - w * 0.2, y - h], [x + w * 0.9, y - 6, 1], [x + w * 0.1, y + h]], { col: near ? [0.3, 1.1, 1.15] : [0.09, 0.34, 0.4], ink: "#05030f", inkW: 5 });
      P.fill(oval(x + 4, y - 3, w * 0.09, h * 0.8), { col: "#05030f" });
      P.line(zig([x - w, y - 8], [x - w - 46, y - 44], 4, 12, seed * 7), [6 * open, 0], "#05030f");
    }
  }
  P.line(zig([10, -930], [-60, -700], 7, 24, seed * 11), [0, 11, 6, 0], "#05030f", c);
  // old breaks
  for (const [a, b, s] of [[[-160, -780], [-60, -620], 1], [[180, -520], [110, -380], 2], [[-250, -300], [-140, -200], 3], [[-20, -940], [40, -880], 4]]) P.line(zig(a, b, 6, 16, seed * 3 + s), [0, 6, 0], "#05030f", c);
  // grit shaken loose as it wakes
  if (open > 0.05) for (let i = 0; i < 18; i++) { const k = (t * 0.9 + hash(i + seed)) % 1, x = -60 + 300 * hash(i * 3 + seed), y = -760 + 560 * k * k, r = 5 + 9 * hash(i + 40); P.fill(Array.from({ length: 5 }, (_, n) => { const g = n * 1.257 + t * 3 + i, d = r * (0.55 + 0.7 * hash(i * 7 + n)); return [x + d * Math.cos(g), y + d * Math.sin(g), 1]; }), { col: i % 3 ? ROCK.lit : ROCK.hi, ink: "#05030f", inkW: 1.6, a1: Math.min(1, open * 2) }); }
  // the plinth
  block([[-390, 0], [-340, -104], [-80, -112], [-60, 0]], 3, { ink: 3.4 });
  block([[-70, 0], [-88, -110], [190, -100], [210, 0]], 4, { ink: 3.4 });
  block([[200, 0], [184, -98], [390, -92], [420, 0]], 5, { ink: 3.4 });
}
// where they sit; z of the pair is the side of the ring they are on. open 0..1: the eyes crack open
export const GIANTS = [[-23, -11, -34], [23, -11, -34]];
export function giants(F, view, { t = 0, open = 0, spots = GIANTS, m: tall = 26 } = {}) {
  spots.forEach((p, i) => {
    const m = tall * (i ? 0.78 : 1.06), lean = i ? 0.12 : -0.03;
    const a = at(view, p);
    if (a.z < 1) return;
    const s = (a.k * m) / 1000, side = at(view, [0, p[1], p[2]]).x > a.x ? 1 : -1, c = Math.cos((view.roll ?? 0) + lean), n = Math.sin((view.roll ?? 0) + lean);
    F.cels((P) => {
      P.light = i ? [-0.66, -0.75] : [0.66, -0.75];
      P.with((x, y) => [a.x + (x * side * c - y * n) * s, a.y + (x * side * n + y * c) * s, Math.max(0.55, Math.min(1.6, s * 2))], () => colossus(P, open, t, i + 1));
      // cloud banked round its feet: two rows of uneven heads
      for (let row = 0; row < 2; row++) {
        const top = [], base = a.y - (row ? 10 : 80) * s;
        let x = a.x - (560 - 70 * row) * s;
        for (let k = 0; k < 8; k++) {
          const w = (80 + 120 * hash(k * 3 + i + row * 17)) * s, h = (26 + 80 * hash(k * 5 + i + row * 29)) * s * (1 - Math.abs(k - 3.5) / 7);
          top.push([x, base + 14 * s, 1], [x + w * 0.16, base - h * 0.62], [x + w * 0.5, base - h], [x + w * 0.84, base - h * 0.6]);
          x += w;
        }
        const q = [...top, [x, base + 14 * s, 1], [x + 90 * s, a.y + 190 * s, 1], [a.x - 660 * s, a.y + 190 * s, 1]];
        P.fill(q, { col: row ? "#141040" : "#1c1750", col2: "#0b0928", grad: [a.x, base - 40 * s, a.x, a.y + 90 * s], hard: 0.55, jag: 14, rim: row ? "#342c80" : "#463ca0", rimW: Math.max(2, 13 * s), rimDir: [0.25, -1], tex: 0.3 });
      }
    });
  });
}

// one blind stone face, large: a crack runs over the lid (run 0..1), then the light breaks out (open 0..1) and grit falls
export function stoneFace(P, run, open, t) {
  const to = (x, y) => [596 + (x - 100) * 3.3, 372 + (y + 780) * 3.3, 3.3];
  P.light = [0.66, -0.75];
  P.with(to, () => colossus(P, open, t, 1, true));
  P.with((x, y) => [to(x, y)[0], to(x, y)[1]], () => {
    const q = zig([-6, -880], [70, -744], 12, 7, 91), n = Math.max(2, Math.round(run * q.length));
    P.line(q.slice(0, n), [9, 22, 14, 0], "#05030f");
    if (run > 0.4) P.line(q.slice(Math.floor(n * 0.35), n), [0, 7, 0], [0.4, 1.5, 1.4]);
    if (open > 0) for (const [x, y] of [[44, -792], [146, -786]]) P.fill(oval(x, y, 60, 30), { col: [0.1, 0.9, 0.9], add: 1, soft: 40, a1: 0.4 * open, wob: 0 });
  });
  // grit off the lid
  for (let i = 0; i < 40 * run; i++) { const k = (t * 1.7 + hash(i + 3)) % 1, x = 330 + 560 * hash(i + 11), y = 360 + 420 * k * k, r = 5 + 12 * hash(i + 9); P.fill([[x, y - r, 1], [x + r, y, 1], [x - r * 0.4, y + r * 0.8, 1]], { col: i % 3 ? "#6a60b0" : "#a79cf4", ink: "#05030f", inkW: 2.4 }); }
}

// ---- solids in the world, drawn: each face one flat tone by the way it meets the key -------------------------------------------------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const LIGHT = unit([0.45, 0.72, 0.52]);
const OCTA = { v: [[1, 0, 0], [-1, 0, 0], [0, 1.55, 0], [0, -1.55, 0], [0, 0, 1], [0, 0, -1]], f: [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [0, 4, 3], [4, 1, 3], [1, 5, 3], [5, 0, 3]] };
export const CUBE = { v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], f: [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2], [3, 2, 6, 7], [4, 5, 1, 0]] };
export function solid(P, view, c, size, rot, seed, { shape = OCTA, scale = [1, 1, 1], tones = ["#0e0b26", "#1d1948", "#37317a"], ink = "#05030f", inkW = 2.4, edge, even } = {}) {
  const [ra, rb, rc] = rot, turn = ([x, y, z]) => {
    let c1 = Math.cos(ra), s1 = Math.sin(ra); [y, z] = [y * c1 - z * s1, y * s1 + z * c1];
    c1 = Math.cos(rb); s1 = Math.sin(rb); [x, z] = [x * c1 + z * s1, z * c1 - x * s1];
    c1 = Math.cos(rc); s1 = Math.sin(rc); return [x * c1 - y * s1, x * s1 + y * c1, z];
  };
  const V = shape.v.map((v, i) => turn(v.map((q, k) => q * scale[k] * size * (even ? 1 : 0.72 + 0.56 * hash(seed * 7 + i * 3 + k)))).map((q, k) => q + c[k]));
  const Q = V.map((v) => at(view, v));
  if (Q.some((q) => q.z < 0.35)) return;
  const w = Math.min(4, inkW * Math.min(1.6, Math.max(0.45, Q[0].k * size * 0.02)));
  for (const f of shape.f) {
    const mid = f.reduce((s, i) => [s[0] + V[i][0] / f.length, s[1] + V[i][1] / f.length, s[2] + V[i][2] / f.length], [0, 0, 0]);
    let n = unit(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])));
    if (dot(n, sub(mid, c)) < 0) n = n.map((q) => -q);
    if (dot(n, sub(view.eye, mid)) <= 0) continue;
    const k = dot(n, LIGHT), pts = f.map((i) => [Q[i].x, Q[i].y, 1]);
    P.fill(pts, { col: tones[k > 0.45 ? 2 : k > -0.15 ? 1 : 0], ink, inkW: w, inkV: 1, wob: 0.3, tex: 0.4 });
    if (edge && k > 0.3) P.line([pts[0], pts[1]], [0, w * 0.9, 0], edge, { wob: 0.2 });
  }
}
// cel dust: torn puffs, each its own shape, darker than the man
function dust(P, view, p, r, age, seed, life = 0.7) {
  if (age < 0 || age > life) return;
  const a = at(view, p);
  if (a.z < 0.5) return;
  const R = r * a.k * (0.4 + 0.8 * outCubic(age / life)), fade = 1 - ramp(life * 0.45, life, age);
  for (let i = 0; i < 3; i++) {
    const x = a.x + (i - 1) * R * 0.8 + R * 0.5 * (hash(seed + i) - 0.5), y = a.y - R * (0.2 + 0.4 * hash(seed + i + 9)) - R * 0.6 * age, rx = R * (0.35 + 0.4 * hash(seed + i + 3)) * fade;
    const q = Array.from({ length: 13 }, (_, k) => { const t = (k / 13) * 6.283, up = Math.sin(t) < 0 ? 1 : 0.4, d = rx * (0.72 + 0.5 * hash(seed + i * 20 + k)); return [x + d * Math.cos(t), y + d * 0.72 * up * Math.sin(t), k % 4 === 1 ? 1 : 0]; });
    P.fill(q, { col: "#1d1844", col2: "#302964", grad: [x, y + rx * 0.3, x, y - rx * 0.6], hard: 0.8, jag: 10, ink: "#07051a", inkW: Math.min(4, R * 0.08), rim: "#5a50a6", rimW: rx * 0.16, rimDir: [0.4, -0.9] });
  }
}
// the floor bursting at [x, z]: slabs thrown up and falling back, dust, for about a second
export function burst(P, view, [x, z], age, { seed = 1, size = 1.35, n = 18, hot = false, dir = [0, 0] } = {}) {
  if (age < 0 || age > 1.2) return;
  const o = at(view, [x, 0.1, z]);
  if (age < 0.12 && o.z > 0.5) for (let i = 0; i < 11; i++) {
    const a = -3.02 + (i / 10) * 2.9 + 0.2 * (hash(seed + i) - 0.5), L = o.k * size * (1.4 + 2.2 * hash(seed + i + 5)) * (0.6 + age * 5);
    P.line([[o.x + Math.cos(a) * L * 0.25, o.y + Math.sin(a) * L * 0.25], [o.x + Math.cos(a) * L, o.y + Math.sin(a) * L]], [o.k * size * 0.13, 0], i % 3 ? "#e8e2ff" : "#8f7cff", { wob: 0 });
  }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + seed; dust(P, view, [x + Math.cos(a) * size * (0.5 + 2.2 * age), 0.05, z + Math.sin(a) * size * (0.5 + 2.2 * age)], 0.42 * size, age - 0.02 * i, seed + i * 9); }
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(seed * 31 + i * 7 + k), a = h(0) * 6.283, v = (0.8 + 3.6 * h(1)) * size, rise = (2.4 + 7 * h(2)) * size;
    const p = [x + (Math.cos(a) * v + dir[0] * 3) * age, Math.max(0.05, rise * age - 7 * age * age), z + (Math.sin(a) * v + dir[1] * 3) * age];
    const r = (0.04 + 0.2 * h(3) * h(3) + (i < 3 ? 0.14 : 0)) * size * (1 - ramp(0.8, 1.2, age));
    solid(P, view, p, r, [h(4) * 6 + age * 7 * (h(5) - 0.5), h(6) * 6 + age * 5, h(7) * 6], seed + i, { tones: ["#171338", "#322b6e", "#6a5fc0"], shape: i % 3 ? CUBE : OCTA, scale: i % 3 ? [1.5, 0.34, 1.05] : [0.8, 0.8, 0.8], edge: hot && i % 3 === 0 ? [2.4, 0.9, 0.12] : undefined });
  }
}
// a circle lying in the world: a ring of air, or of dust, running out
export function worldRing(P, view, c, r, w, col = "#e9e4ff", a1 = 1) {
  const q = Array.from({ length: 65 }, (_, i) => at(view, [c[0] + r * Math.cos((i / 64) * 6.283), c[1], c[2] + r * Math.sin((i / 64) * 6.283)]));
  if (r <= 0 || a1 <= 0 || q.some((p) => p.z < 0.5)) return;
  P.line(q.map((p) => [p.x, p.y]), [w, w], col, { a1, wob: 0.4 });
}
// the broken tusk, lying where he went down; `m` metres long
export function fallenTusk(P, view, p, { m = 1.4, turn = 0.3 } = {}) {
  const a = at(view, p);
  if (a.z < 0.5) return;
  const s = (a.k * m) / 200, c = Math.cos(turn), n = Math.sin(turn), M = (q) => q.map(([x, y, k]) => [a.x + (x * c - y * n) * s, a.y + (x * n + y * c) * s * 0.7, k]);
  const q = [[-96, -6, 1], [-84, -16, 1], [-70, -10, 1], [-58, -22], [-6, -28], [50, -20], [104, 6, 1], [52, 0], [-4, 2], [-62, 14], [-76, 4, 1], [-86, 12, 1]];
  P.fill(M(q.map(([x, y, k]) => [x + 10, y + 24, k])), { col: "#04020c", a1: 0.7 });
  P.fill(M(q), { col: "#c9ba9c", col2: "#7a6668", grad: [a.x, a.y - 20 * s, a.x, a.y + 8 * s], hard: 0.75, ink: "#0a0610", inkW: Math.min(5, 7 * s), tex: 0.3 });
  P.line(M([[-62, -14], [-4, -18], [56, -10]]), [0, 7 * s, 0], "#f1e6cc");
}

// ---- the line. Twenty-three stones from his two fingers up over the rival and down behind him ------------------------------------------------
const PATH = [HAND, [1.7, 2.0, 2.3], [2.5, 3.2, 0.3], [1.6, 5.3, -2.0], [0.2, 6.4, -4.2], [-0.4, 5.8, -6.8], [0, 4.0, -9.2], [0.6, 2.0, -11.4]];
const spline = (u) => {
  const n = PATH.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, P_ = (k) => PATH[clamp(k, 0, n)];
  const [a, b, c, d] = [P_(i - 1), P_(i), P_(i + 1), P_(i + 2)];
  return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f));
};
// by length, so the stones are evenly spaced
const FINE = Array.from({ length: 201 }, (_, i) => spline(i / 200)), LEN = FINE.reduce((s, p, i) => (i ? [...s, s[i - 1] + Math.hypot(...sub(p, FINE[i - 1]))] : [0]), []);
export const lineAt = (s) => {
  const d = clamp(s) * LEN[200];
  let i = 1; while (i < 200 && LEN[i] < d) i++;
  const f = (d - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1);
  return FINE[i - 1].map((v, k) => v + (FINE[i][k] - v) * f);
};
export const N = 23;
export const stoneHome = (i) => lineAt(i / (N - 1));
export const STAMP = 10.1667, LOCK = 12.45;
// one, two, three under his fingers; then it runs
export const TOUCHES = [10.792, 11.042, 11.292];
export const litAt = (i) => (i < 3 ? TOUCHES[i] : 11.5 + (LOCK - 11.5) * ((i - 3) / (N - 4)) ** 0.82);
// where stone i is at t: it bursts out of the floor at the stamp and takes its place
export function stoneAt(i, t) {
  const home = stoneHome(i), u = ramp(STAMP + 0.12 + 0.004 * ((i * 7) % N), STAMP + 0.4 + 0.004 * ((i * 7) % N), t);
  const from = [home[0] * 1.5 + 1.4 * (hash(i + 3) - 0.5), -0.3, home[2] * 1.1 + 1.6 * (hash(i + 8) - 0.5)];
  const p = home.map((v, k) => from[k] + (v - from[k]) * (k === 1 ? outBack(u) : outCubic(u)));
  if (t < litAt(i)) p[1] += 0.07 * Math.sin(t * 5 + i * 1.7) * u;
  return p;
}
// the index of the line's head at t: 0 .. 22, moving between one stone and the next
export function lineHead(t) {
  if (t < litAt(0)) return -1;
  for (let i = 0; i < N - 1; i++) if (t < litAt(i + 1)) return i + ramp(Math.max(litAt(i), litAt(i + 1) - 0.09), litAt(i + 1), t);
  return N - 1;
}
const JADE = ["#0d6a52", "#2fbf8a", "#b8ffd8"], DARK = ["#120f33", "#262060", "#453c8c"];
// every stone is this one slab, twenty-three times over
const SLAB = [[-56, -80], [38, -92], [62, -60], [56, 78], [36, 94], [-48, 88], [-60, 58]];
// its place in the line, cut into the face as tally notches: fives struck through, two to a row, h px tall
export function numeral(P, n, x, y, h, col) {
  const s = h / 22, groups = Math.ceil(n / 5), rows = Math.ceil(groups / 2);
  const cut = (a, b) => { P.line([a, b], [1.3 * s, 2.1 * s], col, { wob: 0.1 }); };
  for (let g = 0; g < groups; g++) {
    const x0 = x + (groups > 1 ? (g % 2 ? 2.5 : -14.5) : -6) * s, y0 = y + (Math.floor(g / 2) - rows / 2) * 10 * s + s;
    for (let j = 0; j < Math.min(4, n - 5 * g); j++) cut([x0 + j * 4.2 * s, y0], [x0 + j * 4.2 * s - s, y0 + 8 * s]);
    if (n - 5 * g >= 5) cut([x0 - 2.8 * s, y0 + 6 * s], [x0 + 14.4 * s, y0 + 2 * s]);
  }
}
export function slab(P, x, y, size, rot, { lit = 0, n } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot), q = SLAB.map(([a, b]) => [x + (a * c - b * s) * size, y + (a * s + b * c) * size]);
  if (lit) P.fill(oval(x, y, 110 * size, 120 * size, 24), { col: [0.1, 0.9, 0.55], add: 1, soft: 70 * size, a1: 0.36 * lit, wob: 0 });
  facet(P, q, { tones: lit ? { dark: JADE[0], base: JADE[1], lit: JADE[2], hi: "#eafff4" } : { dark: DARK[0], base: DARK[1], lit: DARK[2], hi: "#e2dcff" }, seed: 5, ink: Math.min(8, 4 * size), ridge: 0.1 });
  if (n) numeral(P, n, x + 8 * size, y + 28 * size, 66 * size, lit ? "#04261b" : "#b4acf0");
}
// the line as one tapered ribbon of jade, thick at its source, inked along the underside
export function ribbon(P, pts, w0 = 30, w1 = 12) {
  P.line(pts.map(([x, y]) => [x, y + w0 * 0.28]), [w0 * 1.25, w1 * 1.25], "#032a20", { wob: 0.4 });
  P.line(pts, [w0 * 2.6, w1 * 2.6], [0.05, 0.7, 0.42], { add: 1, soft: w0, a1: 0.35, wob: 0 });
  P.line(pts, [w0, w1], "#3fdc9e", { wob: 0.4 });
  P.line(pts.map(([x, y]) => [x, y - w0 * 0.14]), [w0 * 0.34, w1 * 0.34], [1.6, 2.4, 2.1], { wob: 0.4 });
}
function oneStone(P, view, i, t, big) {
  const p = stoneAt(i, t), age = t - litAt(i), lit = age >= 0, a = at(view, p);
  if (a.z < 0.35) return;
  const size = 0.19 * big * (lit ? 1 + 0.35 * Math.exp(-age * 12) : 1), r = a.k * size;
  if (lit) P.fill(oval(a.x, a.y, r * 2.8, r * 2.8), { col: [0.08, 0.9, 0.55], add: 1, soft: r * 2.2, a1: 0.24 + 0.36 * Math.exp(-age * 9), wob: 0 });
  const turnY = 0.35 * Math.sin(i * 1.3) + (lit ? 0 : 0.3 * Math.sin(t * 1.6 + i));
  solid(P, view, p, size, [0, turnY, 0.06 * Math.sin(i * 2.3)], 3, lit ? { shape: CUBE, scale: [0.95, 1.35, 0.3], even: true, tones: JADE, ink: "#032a20", inkW: 2.8, edge: [1.6, 2.6, 2.2] } : { shape: CUBE, scale: [0.95, 1.35, 0.3], even: true, tones: DARK, edge: "#8d84d8", inkW: 2.6 });
  if (r > 9) numeral(P, i + 1, a.x, a.y, r * 1.15, lit ? "#04261b" : "#141048");
  // the touch landing: a four-pointed flash
  if (lit && age < 0.16) {
    const R = Math.min(130, r * (1.4 + 2.4 * outCubic(age / 0.1))) * (1 - ramp(0.07, 0.16, age)) * (i < 3 ? 1.25 : 0.85);
    P.fill(Array.from({ length: 8 }, (_, k) => [a.x + Math.cos(k * 0.785) * R * (k % 2 ? 0.13 : 1), a.y + Math.sin(k * 0.785) * R * (k % 2 ? 0.13 : 1), 1]), { col: [2, 2.6, 2.3], wob: 0 });
  }
}
// a piece of the ribbon between two points of the line, s0 and s1 its place along it (0 the source .. 1)
function segment(P, a, b, s0, s1) {
  if (a.z < 0.35 || b.z < 0.35) return;
  const w = (q, s) => clamp(q.k * 0.085, 1.6, 34) * (1.5 - 1.05 * s), wa = w(a, s0), wb = w(b, s1), q = [[a.x, a.y], [b.x, b.y]];
  P.line(q.map(([x, y], i) => [x, y + (i ? wb : wa) * 0.3]), [wa * 1.3, wb * 1.3], "#032a20", { wob: 0 });
  P.line(q, [wa * 2.6, wb * 2.6], [0.05, 0.7, 0.42], { add: 1, soft: wa, a1: 0.32, wob: 0 });
  P.line(q, [wa, wb], "#3fdc9e", { wob: 0 });
  P.line(q.map(([x, y], i) => [x, y - (i ? wb : wa) * 0.16]), [wa * 0.36, wb * 0.36], [1.6, 2.4, 2.1], { wob: 0 });
}
// the stones and the line at t, far to near. near, far: only what lies between these depths, so that a figure can stand among them
export function scaffold(P, view, t, { near = 0, far = 1e4, big = 1 } = {}) {
  const head = lineHead(t), items = [];
  if (t < STAMP) return;
  for (let i = 0; i < N; i++) items.push({ z: at(view, stoneAt(i, t)).z, draw: () => oneStone(P, view, i, t, big) });
  // the line, cut fine so that it bends with the arch and sorts with the stones
  for (let k = 0; k < head * 6 - 1e-6; k++) {
    const s0 = k / 6, s1 = Math.min(head, (k + 1) / 6), p = (s) => { const i = Math.floor(s), f = s - i, a = stoneAt(i, t), b = stoneAt(Math.min(N - 1, i + 1), t), m = lineAt(s / (N - 1)); return a.map((v, j) => m[j] + (v - stoneHome(i)[j]) * (1 - f) + (b[j] - stoneHome(Math.min(N - 1, i + 1))[j]) * f); };
    const q0 = p(s0), a = at(view, q0), b = at(view, p(s1)), g = at(view, [q0[0], 0.02, q0[2]]);
    // its light on the floor under it, and a chip broken off beside it
    if (k % 4 === 0 && g.z > 0.5) items.push({ z: 1e4 - 1, draw: () => P.fill(oval(g.x, g.y, g.k * 0.9, g.k * 0.2, 20), { col: [0.05, 0.6, 0.36], add: 1, soft: g.k * 0.4, a1: 0.22, wob: 0 }) });
    if (k % 5 === 2 && a.z > 0.5) items.push({ z: a.z - 0.01, draw: () => { const r = a.k * (0.04 + 0.09 * hash(k)) * (1.4 - s0 / N), y = a.y + (hash(k + 5) - 0.5) * r * 7; P.fill([[a.x, y - r * 1.6, 1], [a.x + r * 0.7, y, 1], [a.x, y + r, 1], [a.x - r * 0.6, y - r * 0.2, 1]], { col: "#b8ffd8", ink: "#032a20", inkW: 1.6, wob: 0.2 }); } });
    items.push({ z: (a.z + b.z) / 2 + 0.01, draw: () => segment(P, a, b, s0 / (N - 1), s1 / (N - 1)) });
  }
  items.filter((q) => q.z >= near && q.z < far).sort((a, b) => b.z - a.z).forEach((q) => q.draw());
}

// ---- cameras -------------------------------------------------------------------------------------------------------------------------------
const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const add = (a, b) => a.map((v, i) => v + b[i]);
export const VIEWS = {
  // 1.8 the blow: extreme wide from outside the ring
  wide: (t) => { const u = outCubic(ramp(1.8, 2.45, t)); return { eye: lerp([7, 10, 34], [5.5, 7.4, 29], u), to: [0, 1.6, -3], fov: 34, roll: 0.03 }; },
  // 2.9 the knee: low, tilted, a slow push; the rival's side of the ring behind him
  knee: (t) => { const u = ramp(2.9, 4.8, t); return { eye: lerp([2.9, 0.34, 10.4], [1.9, 0.34, 8.9], u), to: [-0.1, 1.5, 4.2], fov: 40, roll: -0.11 }; },
  // 6.5 the lamp: from the floor, up
  lamp: (t) => { const u = smooth(6.5, 8.4, t); return { eye: lerp([1.2, 0.3, 11.6], [0.2, 0.34, 13.4], u), to: lerp([0, 2.2, 4.2], [0, 4, 4.2], u), fov: 52, roll: -0.05 * (1 - u) }; },
  // 8.4 untouched: he comes on, the lens falling back
  walk: (t) => { const u = ramp(8.4, 10.1, t); return { eye: lerp([4.6, 1.2, 9.4], [4.0, 1.0, 7.8], u), to: lerp([0, 1.4, 3.8], [0, 1.4, 2.2], u), fov: 42, roll: 0.03 }; },
  // 10.1 the line: beside his hand, then down the line with its head, then out to see it lock over the rival
  line: (t) => {
    const s = Math.max(0, lineHead(t)) / (N - 1), by = { eye: [3.3, 1.9, 6.9], to: [0.6, 1.9, 2.4], fov: 46, roll: -0.04 };
    const k = smooth(10.9, 11.3, t), out = smooth(12.0, 12.45, t);
    const fly = { eye: add(lineAt(Math.max(0, s - 0.2)), [2.1, 0.9, 1.5]), to: lineAt(Math.min(1, s + 0.1)) };
    const far = { eye: [16.5, 2.5, 4.5], to: [0, 3.4, -3], fov: 40, roll: 0.02 };
    return { eye: lerp(lerp(by.eye, fly.eye, k), far.eye, out), to: lerp(lerp(by.to, fly.to, k), far.to, out), fov: by.fov + (58 - by.fov) * k * (1 - out) + (far.fov - by.fov) * out, roll: by.roll + 0.14 * Math.sin(Math.PI * s) * k * (1 - out) };
  },
  // 14.17 one palm: side on, low
  palm: () => ({ eye: [10.4, 0.6, -0.6], to: [0, 2.25, -0.6], fov: 40, roll: 0 }),
  // 15.45 after: from behind him, high
  after: (t) => { const u = ramp(15.45, 16.6, t); return { eye: lerp([11.2, 4.4, 8.2], [13, 5.6, 9.8], u), to: [-1, 2.5, -2.6], fov: 48, roll: 0.02 }; },
};
// The city at night and its broken overpass, the hall of earlier thrones, the shop behind the counter, the moon, and the burning edge one form
// is changed for the other with. Two of the places are real space (../space.js), so a camera can move through them.
import { glsl } from "../gl.js";
import { space } from "../space.js";

// uA: red 0..1, windows drained 0..1, lamps 0..1. uB: how broken the road in the air is 0..1, time of its slabs, dust. uC: a light in the scene, strength
const CITY = glsl`
#define STEPS 200
const float ZB = 44.;
float hh(float a, float b) { return hash(vec2(a, b)); }
vec3 slabAt(float i, float k) { float d = clamp(k * 1.9 - .13 * i - .3 * hh(i, 2.), 0., 1.); d = d * d * (3. - 2. * d); return vec3((hh(i, 5.) - .5) * 5. * d, -9.6 * d + 5. * sin(3.1416 * d) * (.4 + hh(i, 8.)), (hh(i, 6.) - .7) * 11. * d); }
float road(vec3 p) {
  float d = 1e3; vec3 q = p - vec3(0, 11., ZB);
  float gone = step(abs(q.x + .5), 8.75);
  // what still stands: deck, kerb walls, the piers
  float edge = abs(q.x + .5) - 8.75 - .9 * (hash(floor(q.yz * 1.3)) - .5);
  vec3 r = q; d = max(box(r, vec3(90., .55, 5.5), .05), -edge);
  d = min(d, max(box(vec3(r.x, r.y - 1.1, abs(r.z) - 5.2), vec3(90., .7, .22), .04), -edge));
  vec3 c = vec3(abs(p.x) - 14.5 - 24. * round((abs(p.x) - 14.5) / 24.), p.y, p.z - ZB); if (abs(p.x) < 14.5) c.x = abs(p.x) - 14.5;
  d = min(d, box(c - vec3(0, 5., 0), vec3(1.1, 5.4, 1.5), .2)); d = min(d, box(c - vec3(0, 9.7, 0), vec3(1.6, .8, 4.6), .2));
  // the slabs that fell, each on its own way
  for (int i = 0; i < 7; i++) { float f = float(i), x = -8. + 2.5 * f; vec3 o = slabAt(f, uB.x), w = q - vec3(x, 0, 0) - o; float a = o.y * .1 * (hh(f, 3.) - .5) * 2.4; w.xy *= rot(a); w.yz *= rot(a * 1.3 + o.z * .05);
    d = min(d, box(w, vec3(1.24, .55, 5.4), .04)); d = min(d, box(vec3(w.x, w.y - 1.1, abs(w.z) - 5.2), vec3(1.24, .7, .22), .04)); }
  // rubble that hangs or lies
  for (int i = 0; i < 9; i++) { float f = float(i) + 20.; vec3 o = slabAt(f - 20., uB.x); vec3 w = q - vec3(-9. + 18. * hh(f, 1.), o.y * (.6 + .5 * hh(f, 4.)), (hh(f, 7.) - .5) * 16. * uB.x); w.xy *= rot(f + o.y * .3); w.xz *= rot(f * 2.); d = min(d, box(w, vec3(.55 + .5 * hh(f, 9.), .4, .6) * smoothstep(.02, .3, uB.x), .05) + step(uB.x, .02) * 9.); }
  return d;
}
float tower(vec3 p, float X, float w, float s, float lo, float hi, float seed) { float i = round(p.z / s), side = sign(p.x), h = lo + hi * hh(i * 3.1 + seed, side + 4.); if (seed < 10. && abs(s * i - ZB) < 9.) h = .02; return box(vec3(abs(p.x) - X - 3. * hh(i, side + seed), p.y - h * .5, p.z - s * i), vec3(w, h * .5, s * .45), .05); }
float lamp(vec3 p) { float i = clamp(round(p.z / 16.), -1., 9.); vec3 q = vec3(abs(p.x) - 11.5, p.y, p.z - 16. * i); return min(capsule(q, vec3(0), vec3(0, 7.2, 0), .11), min(capsule(q, vec3(0, 7.2, 0), vec3(-2.4, 7.9, 0), .09), box(q - vec3(-2.7, 7.85, 0), vec3(.55, .12, .24), .05))); }
float map(vec3 p) {
  float d = p.y; d = min(d, tower(p, 21., 7., 15., 12., 24., 1.)); d = min(d, tower(p, 42., 10., 24., 30., 40., 7.)); d = min(d, max(tower(p, 6., 14., 30., 26., 40., 13.), 118. - p.z));
  d = min(d, lamp(p)); return min(d, road(p));
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 L = normalize(vec3(-.45, .7, -.5)); float k = lit(p, n, L), red = uA.x;
  vec3 lo = mix(vec3(.055, .06, .2), vec3(.13, .02, .09), red), hi = mix(vec3(.14, .2, .5), vec3(.4, .06, .14), red), c = mix(lo, hi, k); float ink = .9;
  if (p.y < .02) { // the street: lanes, the lamps' pools, a wet shine
    c = mix(vec3(.05, .055, .17), vec3(.09, .1, .28), k); float lane = step(abs(abs(p.x) - 4.2), .14) * step(fract(p.z / 6.), .5); c = mix(c, vec3(.75, .78, .95), lane * .7); c = mix(c, vec3(.6, .62, .8), step(abs(p.z - 22.), 2.2) * step(.5, fract(p.x / 1.7)) * step(abs(p.x), 9.) * .8);
    float zi = p.z - 16. * round(p.z / 16.), pool = 1. - smoothstep(2.6, 3.1, length(vec2(abs(p.x) - 8.6, zi) + .5 * (noise(p.xz * 2.) - .5))); c = mix(c, c + vec3(.75, .36, .08), pool * uA.z);
    c = mix(c, vec3(.5, .04, .07) + c * .4, red * .55); if (abs(p.x) > 10.4) c *= .7;
  } else if (map(vec3(p.x, p.y, p.z)) > -1. && road(p) > .05 && lamp(p) > .05) {
    vec2 g = abs(n.x) > .5 ? p.zy : p.xy; vec2 cell = g / vec2(1.7, 2.6), id = floor(cell), f = fract(cell) - .5; float r = hash(id + floor(p.x * .07) * 7. + sign(p.x) * 3.);
    float win = step(abs(f.x), .34) * step(abs(f.y), .3) * step(1.2, p.y) * step(abs(n.y), .5), on = step(.42, r);
    vec3 w = r > .82 ? vec3(.62, .82, 1.2) : vec3(1.35, .86, .34); vec3 dead = vec3(.03, .03, .1);
    float gone = step(fract(r * 7.7), uA.y * 1.05); w = mix(w, vec3(.3, .02, .05), gone * .94); c *= 1. - .3 * red;
    float farr = smoothstep(62., 98., t), graze = smoothstep(.16, .3, abs(dot(n, rd))); c = mix(c, mix(dead, w * (.55 + .45 * step(f.y, .05)), on), win * exp(-t * .0035) * (1. - farr) * graze); c = mix(c, c + mix(vec3(.3, .2, .12), vec3(.16, .01, .02), uA.y) * .7, max(farr, 1. - graze) * .8); if (win > .5) ink = 0.; ink *= 1. - .8 * smoothstep(45., 80., t); ink *= graze;
  } else if (lamp(p) < .05) { c = p.y > 7.6 ? mix(vec3(.2), vec3(2.6, 1.6, .6), uA.z) : c * .8; }
  else { c = mix(mix(vec3(.12, .12, .3), vec3(.2, .05, .15), red), mix(vec3(.42, .46, .78), vec3(.62, .2, .26), red), k); float rust = noise(p.xy * 1.7); c *= .9 + .2 * step(.6, rust); }
  vec3 d = uC.xyz - p; float pt = uC.w / (1. + dot(d, d) * .012); c += vec3(1.7, .16, .12) * pt * step(0., dot(n, d)) ;
  return vec4(c, ink);
}
vec4 air(vec3 rd, float t) {
  float red = uA.x; vec3 far = mix(vec3(.16, .2, .55), vec3(.5, .05, .12), red);
  float glow = 0.; for (int i = -1; i < 7; i++) for (int s = -1; s < 2; s += 2) { vec3 o = vec3(float(s) * 8.8, 7.7, 16. * float(i)) - uEye; float z = dot(o, rd); if (z < 0. || z > t + 1.) continue; float d = length(o - rd * z); glow += .11 / (.05 + d * d * .7) ; }
  vec3 lampc = vec3(1.5, .72, .2) * min(glow, 1.6) * uA.z;
  if (t > 1e4) {
    float y = max(rd.y, 0.); vec3 c = mix(mix(vec3(.62, .3, .5), vec3(.95, .2, .12), red), mix(vec3(.1, .13, .5), vec3(.36, .03, .14), red), smoothstep(0., .22, y)); c = mix(c, mix(vec3(.015, .02, .15), vec3(.07, .0, .06), red), smoothstep(.15, .75, y));
    vec2 q = rd.xz / (y + .18); float cl = fbm(q * 1.3 + vec2(uT * .05, 0)); c = mix(c, mix(vec3(.17, .18, .5), vec3(.5, .06, .12), red), smoothstep(.5, .54, cl) * .8 * smoothstep(.02, .2, y)); c = mix(c, mix(vec3(.3, .32, .72), vec3(.85, .16, .14), red), smoothstep(.62, .65, cl) * .7 * smoothstep(.02, .2, y));
    vec3 M = normalize(uD.xyz); float m = acos(clamp(dot(rd, M), -1., 1.)) / uD.w; vec3 mc = mix(vec3(1.25, 1.2, 1.05), vec3(1.6, .42, .28), red); float cr = noise((rd.xy - M.xy) / uD.w * 3. + 4.);
    c += mc * .5 * exp(-max(m - 1., 0.) * 1.6); c = mix(c, mc * (.78 + .22 * step(cr, .56)), smoothstep(1.01, .99, m));
    c += vec3(.9) * step(.9975, hash(floor(rd.xy * 330.))) * step(.25, y) * step(1.2, m);
    return vec4(c + lampc, 1);
  }
  float f = 1. - exp(-max(t - 20., 0.) * .0085); return vec4(mix(far, lampc + far, .6) + lampc * (1. - f), max(f, min(1., glow * .22 * uA.z)));
}`;

// thrones in a row, one for each earlier shape. uA: which one is lit, how far. uB: the row's pace
const HALL = glsl`
#define STEPS 150
float seat(vec3 p) {
  float d = box(p - vec3(0, .35, .2), vec3(2.2, .35, 2.), .04); d = min(d, box(p - vec3(0, .9, 0), vec3(1.75, .3, 1.5), .04)); // steps
  d = min(d, box(p - vec3(0, 1.7, .1), vec3(1.25, .55, .95), .05));
  vec3 q = p - vec3(0, 3.6, -.95); q.x = abs(q.x); float top = 2.9 - q.x * .5; d = min(d, max(box(q, vec3(1.35, 3.6, .2), .05), q.y - top));
  d = min(d, box(q - vec3(1.4, -.2, 0), vec3(.18, 2.9, .28), .05)); d = min(d, capsule(q, vec3(1.4, 2.7, 0), vec3(1.85, 3.9, 0), .15 * (1. - .22 * max(0., q.y - 2.7)))); // the posts end in horns
  vec3 a = vec3(abs(p.x) - 1.35, p.y - 2.55, p.z - .1); d = min(d, box(a, vec3(.2, .16, 1.05), .05)); d = min(d, box(a - vec3(0, -.5, .9), vec3(.16, .5, .14), .04)); return d;
}
float map(vec3 p) {
  float s = uB.x, i = clamp(round(p.x / s), -4., 4.); float d = min(p.y, seat(vec3(p.x - s * i, p.y, p.z)));
  float j = round(p.x / s - .5) + .5; vec3 c = vec3(p.x - s * j, p.y, p.z + 3.4); d = min(d, cyl(c, .68, 40.)); d = min(d, cyl(c - vec3(0, .4, 0), .95, .4));
  return min(d, p.z + 7.);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float s = uB.x, i = round(p.x / s), on = exp(-pow(p.x / s - uA.x, 2.) * 7.) * uA.y; vec3 L = normalize(vec3(-.4, .8, .55)); float k = lit(p, n, L);
  vec3 c = mix(vec3(.075, .04, .17), vec3(.27, .17, .5), k); if (n.y > .7 && p.y > .02) c *= 1.35;
  if (p.y < .02) { float r = step(abs(p.x - s * i), 1.5) * step(0., p.z); c = mix(c * .8, mix(vec3(.16, .01, .05), vec3(.38, .03, .08), k), r); c *= .9 + .2 * step(.5, fract(p.z * .5)) * (1. - r); }
  else if (p.z < -6.9) { c = mix(vec3(.05, .03, .12), vec3(.09, .055, .22), step(.06, abs(fract(p.y * .4) - .5))); vec2 w = vec2(abs(p.x - s * i), p.y - 9.); float arch = max(w.x - 2.5, max(-w.y - 8.4, length(max(vec2(w.x + 1.2, w.y), 0.)) - 3.7)); // a tall window behind each throne
    if (arch < 0.) { float g = clamp(p.y / 13., 0., 1.); c = mix(vec3(.62, .2, .7), vec3(.16, .1, .52), g); c = mix(c, vec3(.95, .42, .62), smoothstep(.5, .2, g) * .6); c = mix(c, vec3(1.5, .3, .24), on * .8); vec2 l = vec2(p.x - s * i, p.y); if (min(abs(fract(l.x / 1.25 + .5) - .5) * 1.25, abs(fract(l.y / 1.9) - .5) * 1.9) < .07 || abs(abs(l.x) + abs(l.y - 9.5) - 1.7) < .1) c = vec3(.04, .02, .09); return vec4(c, 0.); } if (arch < .32) c = vec3(.2, .13, .36); }
  c = mix(c, c * 1.6 + mix(vec3(.3, .01, .03), vec3(1.05, .1, .1), k), on); return vec4(c, .95);
}
vec4 air(vec3 rd, float t) {
  float s = uB.x; vec3 p = uEye + rd * min(t, 60.); float beam = 0.; if (uA.y > 0.) { float z = (0. - uEye.z) / rd.z, x = uEye.x + rd.x * z, y = uEye.y + rd.y * z; if (z > 0.) beam = (1. - smoothstep(1.3, 2.4 + .05 * y, abs(x - s * uA.x))) * uA.y * (z < t + 1.5 ? 1. : .4); }
  float f = 1. - exp(-max(t - 14., 0.) * .022); vec3 c = mix(vec3(.05, .03, .15), vec3(.5, .04, .08), beam); return vec4(c, max(f, beam * .34));
}`;

// what stands behind the counter: the warm shop at the left, the street through its glass at the right. uK: how red the street has gone
const SHOP = glsl`
void main() {
  vec2 p = sheet(); vec3 c = mix(vec3(.98, .7, .36), vec3(.78, .32, .16), smoothstep(80., 560., p.y)); float red = uK;
  c = mix(c, vec3(.62, .22, .14), step(.94, fract(p.x / 62.)) * .5); c = mix(c, vec3(.62, .22, .14), step(.94, fract(p.y / 62.)) * .5);
  c = mix(c, vec3(.86, .2, .14), step(abs(p.y - 330.), 24.)); c = mix(c, vec3(1., .9, .7), step(abs(p.y - 330.), 5.));
  // the window
  float X = 690.; if (p.x > X) {
    vec2 q = p - vec2(980., 330.); vec3 s = mix(vec3(.05, .07, .28), vec3(.3, .22, .6), smoothstep(-330., 160., q.y)); s = mix(s, mix(vec3(.3, .01, .06), vec3(1.05, .2, .1), smoothstep(-330., 120., q.y)), red);
    for (int L = 0; L < 3; L++) { float f = float(L), w = 74. + 34. * f, x = p.x + 31. * f, i = floor(x / w), u = fract(x / w) * w, top = 330. - 210. * hash(vec2(i, f + 3.)) + 66. * f; if (p.y > top && p.y < 520.) { s = mix(mix(vec3(.13, .15, .46), vec3(.05, .06, .22), f / 2.), mix(vec3(.45, .05, .1), vec3(.12, .01, .06), f / 2.), red); vec2 e = fract(vec2(u, p.y - top) / vec2(17., 24.)), id = floor(vec2(u, p.y - top) / vec2(17., 24.)); float r = hash(id + vec2(i * 5., f)); if (e.x > .24 && e.x < .8 && e.y > .25 && e.y < .74 && r > .5) s = mix(r > .84 ? vec3(.6, .85, 1.2) : vec3(1.3, .84, .35), vec3(1.3, .2, .12), red * step(fract(r * 9.), red)); } }
    if (p.y > 500.) s = mix(mix(vec3(.12, .13, .36), vec3(.3, .03, .08), red), vec3(1., .55, .2), smoothstep(60., 0., abs(p.x - 860. + (p.y - 500.) * .5)) * .5);
    for (int i = 0; i < 9; i++) { float f = float(i); vec2 o = vec2(mod(740. + 143. * f + uT * (20. + 34. * hash(vec2(f, 2.))), 640.) + 680., 430. + 90. * hash(vec2(f, 1.))); float R = 16. + 26. * hash(vec2(f, 5.)), d = length(p - o); vec3 b = i % 3 == 0 ? vec3(.5, .75, 1.3) : i % 3 == 1 ? vec3(1.4, .7, .22) : vec3(1.3, .3, .3); b = mix(b, vec3(1.4, .12, .1), red); s += b * (.2 + .3 * smoothstep(R - 5., R, d)) * smoothstep(R + 1.5, R - 1., d); }
    float sh = smoothstep(26., 0., abs(p.x + p.y * .6 - 1240.)) + .6 * smoothstep(9., 0., abs(p.x + p.y * .6 - 1300.)); s += .13 * sh; c = s;
    if (abs(p.x - 1010.) < 9. || p.y < 78.) c = p.x < 1006. ? vec3(.55, .17, .13) : vec3(.3, .08, .1);
  }
  if (abs(p.x - X) < 13.) c = p.x < X - 4. ? vec3(.7, .24, .16) : vec3(.3, .08, .1);
  float lampy = exp(-length((p - vec2(330., 40.)) / vec2(300., 170.))) * (1. - .5 * red); c += vec3(.5, .3, .1) * lampy; c = mix(c, c * vec3(.7, .22, .28) + vec3(.1, 0, 0), red * .55 * step(p.x, X));
  o = vec4(c, 1);
}`;
// uB: moon x, y, r; uK: how far the ring in the cloud has opened; uA: where the light of the blow comes from (unused rgb: tint)
const MOON = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x), m = r / uB.z; vec3 c = mix(vec3(.02, .02, .16), vec3(.2, .16, .52), smoothstep(0., 760., p.y));
  c += vec3(.95, .9, .8) * step(.997, hash(floor(p / 3.))) * step(1.1, m);
  float R = uB.z * (1.2 + 3.2 * uK), push = smoothstep(R * 1.5, R * .55, r) * step(.001, uK); vec2 q = p * vec2(.0026, .005) + vec2(uT * .04, 0) + d / max(r, 1.) * push * .3; float cl = fbm(q + .9 * fbm(q * 2.2 + 3.)); cl -= .55 * push; cl -= .16 * exp(-m * .7) * step(uK, .001); cl += .24 * exp(-pow((r - R * 1.18) / (60. + 40. * uK), 2.)) * step(.001, uK);
  c += vec3(.75, .72, .85) * exp(-max(r - uB.z, 0.) / 150.) * .6; float cr = fbm(d / uB.z * 2.2 + 7.); vec3 mc = vec3(1.24, 1.2, 1.06) * (.8 + .2 * step(cr, .5)) * (1. - .12 * step(.62, fbm(d / uB.z * 4. + 1.))); mc = mix(mc, mc * vec3(.74, .72, .9), step(.86, length(d - vec2(-.16, -.16) * uB.z) / uB.z));
  c = mix(c, mc, smoothstep(1.006, .994, m)); vec3 k = mix(vec3(.12, .11, .36), vec3(.3, .28, .66), smoothstep(.53, .55, cl)); k = mix(k, vec3(.62, .58, .9), smoothstep(.6, .62, cl)); k += vec3(1.1, .1, .1) * exp(-pow((r - R * 1.1) / 90., 2.)) * step(.001, uK) * (1. - uK) ;
  c = mix(c, k, smoothstep(.46, .48, cl) * .94); o = vec4(c, 1);
}`;
// a picture painted apart laid over this one. uK 0: as it is. 1: only its outline, in uA. 2: burnt away from uB.x (0 whole .. 1 gone), upward if uB.y > 0
const OVER = glsl`
uniform sampler2D uTex;
void main() {
  vec4 c = texture(uTex, vUv); if (uK < .5) { o = c * uA.a; return; }
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  if (uK < 1.5) { float w = uB.x, hi = 0., lo = 1., wide = 0.; for (int i = 0; i < 16; i++) { vec2 d = vec2(cos(float(i) * .3927), sin(float(i) * .3927)) / vec2(1280, 720); float s = texture(uTex, vUv + d * w).a; hi = max(hi, s); lo = min(lo, s); wide += texture(uTex, vUv + d * w * 4.).a / 16.; } float e = hi - lo, g = 4. * wide * (1. - wide); float f = .8 + .2 * noise(p * .06 + uT * 6.); vec3 k = uA.rgb * e * f + uA.rgb * .3 * g; o = vec4(k * uA.a, clamp(e, 0., 1.) * uA.a); return; }
  float n = fbm(p * .013 + vec2(0, uT * .6)) - .5, y = uB.y > 0. ? p.y : 720. - p.y, line = mix(-140., 860., uB.x), d = y - line + 240. * n; if (d < 0.) discard; // burnt from the side it starts on
  float hot = exp(-d / 16.); vec3 k = mix(c.rgb, vec3(2.8, 1.2, .4) * c.a, hot) + vec3(1.4, .2, .1) * exp(-d / 46.) * c.a; o = vec4(k, c.a);
}`;
const AURA = glsl`
void main() { // the power standing round him. uB: x, foot, width, height. uA: colour. premultiplied
  vec2 p = sheet(); float t = floor(uT * 12.) / 12., h = (uB.y - p.y) / uB.w, x = (p.x - uB.x) / uB.z; if (h < -.05 || h > 1.3) discard;
  float n = fbm(vec2(p.x * .011, p.y * .006 + t * 2.4)), m = fbm(vec2(p.x * .03 + 5., p.y * .013 + t * 4.)), e = 1. - abs(x) * (.75 + .7 * h) - h * .55 + 1.15 * (n - .5) + .5 * (m - .5);
  float a = smoothstep(.3, .34, e), b = smoothstep(.52, .55, e), c = smoothstep(.72, .75, e); vec3 k = mix(vec3(.2, .01, .07), uA.rgb * .55, b); k = mix(k, uA.rgb, c * .8); o = vec4(k * a, a) * uK * uA.a;
}`;
export function load(F) {
  space(F, "CD_CITY", CITY); space(F, "CD_HALL", HALL);
  for (const [n, s] of [["CD_SHOP", SHOP], ["CD_MOON", MOON], ["CD_OVER", OVER], ["CD_AURA", AURA]]) F.shader(n, s);
  F.apart = F.g.target(F.paint.w, F.paint.h);
}

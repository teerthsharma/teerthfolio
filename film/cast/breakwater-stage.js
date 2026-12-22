// Breakwater, the sea comes in: one take, 13.15 to 16.0. Low behind him while a bore stands up between the broken wall ends with the
// sun coming through it; one fist; the sea parts round him; a curtain of it takes the lens; then from high up the drowned town and the
// sun's road to his rock, and down to him. World: y up, metres. He stands at the origin facing -z, the sea; the wall's face is at z -37.
import { glsl } from "../gl.js";
import { march, space, stand, at } from "../space.js";
import { act, clamp, hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { COAT, INK, IRON, RUST, at as place, fist, heartIron, limb, ring, rope, scaled, stance, head } from "./breakwater.js";
import { lock, mane } from "./breakwater-head.js";

const HIT = 14.0, AFTER = 14.0833, TURN = 14.66; // contact; the two impact drawings end; the curtain has him, and he is turned
const GY = -0.9, WL = -0.25; // mud before the flood, water after it

// ---- the space --------------------------------------------------------------------------------------------------------------------
const SEA = glsl`
#define STEPS 170
const float GY = -.9, WL = -.25;
// uA: flooded, the bore's front z, its height, its lip radius. uB: the lip's end angle, how far it is parted, age since the blow, broken
// uC: sun azimuth, sun elevation, how gold the evening is. uD: which impact drawing (0 none), and the way from the eye to his fist
vec3 sunDir() { return vec3(sin(uC.x) * cos(uC.y), sin(uC.y), -cos(uC.x) * cos(uC.y)); }
float boreH(float x) {
  float side = 1. - .72 * smoothstep(12., 25., abs(x));
  return uA.z * side * (1. + smoothstep(7., 12., uA.z) * (.2 * exp(-(x + 5.5) * (x + 5.5) / 14.) + .12 * exp(-(x - 6.5) * (x - 6.5) / 8.)) + .04 * sin(x * 1.3));
}
// the crown torn into peaks as it runs
float crownH(float x) { return boreH(x) * (1. + min(1., 6. / max(uA.z, 1.)) * (.1 * pow(1. - abs(2. * noise(vec2(x * 1.15, uT * 2.2)) - 1.), 3.) + .035 * noise(vec2(x * 3.3, uT * 4.)) - .045)); }
float boreZ(float x) { return uA.y - .014 * x * x + .6 * sin(x * .53 + 1.) + .35 * sin(x * 1.31); }
float boreA(float x) { return uB.x + .13 * sin(x * 1.2 + uT * 5.) + .05 * sin(x * 4.3 - uT * 9.); }
// the wave in section: x its distance, y the distance to the curling lip alone
vec2 boreD(vec3 p) {
  float H = crownH(p.x), Hy = H - GY, R = uA.w * H / max(uA.z, .01), y = p.y - GY, u = p.z - boreZ(p.x);
  float s = clamp(y / Hy, 0., 1.);
  float body = (u + R * .55 * sin(2.83 * s)) * .7;
  float top = Hy - .2 * max(0., -u - 3.) - .12 * R + min(uA.z, 6.) * (.24 * pow(noise(vec2(p.x * 1.25, uT * 2.2)), 4.) + .07 * noise(vec2(p.x * 3.6, uT * 5.)) + .2 * pow(1. - abs(2. * noise(vec2(p.x * 1.7, uT * 3.)) - 1.), 3.) - .11);
  body = -smin(-body, -(y - top), 1.4);
  vec2 c = vec2(-.17 * R, Hy - R), q = vec2(u, y) - c;
  float th = boreA(p.x), a = atan(q.y, q.x), ac = a < -1.9 ? 1.5708 : clamp(a, th, 1.5708);
  float w = mix(min(.2, R * .2), R * .2, smoothstep(th, 1.5708, ac));
  float lip = length(q - R * vec2(cos(ac), sin(ac))) - w;
  return vec2(smin(body, lip, .7), lip);
}
// half the width of the cleft his fist opens: a V, its edges torn into hooks
float cleft(vec3 p) {
  float n = noise3(p * vec3(.7, .5, .45) - vec3(0, uT * 2.5, uT * 2.));
  return .6 * clamp(uB.y, 0., 1.) + uB.y * (.3 + .17 * max(p.y, 0.)) + 1.5 * (n - .5) + .45 * pow(abs(sin(p.y * 1.7 + 5. * n + p.z * .6)), 3.);
}
float bore(vec3 p) {
  if (uA.z < .2) return 1e3;
  float H = boreH(p.x);
  if (p.y > H * 1.1 + 2.) return p.y - H * 1.05 - 1.;
  float zf = boreZ(p.x);
  if (p.z > zf + uA.w + 4.) return (p.z - zf - uA.w - 2.) * .7;
  float d = boreD(p).x;
  if (uB.y > 0.) d = max(d, (cleft(p) - abs(p.x)) * .6);
  return d * .8;
}
// his rock, the last of the quay: a broken boss of stone, two lumps fallen off it, and the quay running back to the town
float rock(vec3 p) {
  if (length(p.xz) > 4.) return length(p.xz) - 3.;
  float a = atan(p.z, p.x);
  float r = length(p.xz * vec2(.86, 1.1)) - 1.08 - .3 * (noise(vec2(a * 3.1, 1.)) - .5) - .16 * (noise(vec2(a * 8.7, 4.)) - .5);
  float d = max(r - .3 * clamp(-p.y - .2, 0., 1.), abs(p.y + 1.3) - 1.3);
  d += .2 * (noise3(p * 2.6) - .5) * clamp(-p.y * 5., 0., 1.);
  vec3 q = p - vec3(1.75, -.55, .5); q.xz *= rot(.6); q.xy *= rot(.3);
  d = min(d, box(q, vec3(.42, .34, .3), .1));
  q = p - vec3(-1.62, -.66, -.45); q.xz *= rot(-.9); q.xy *= rot(-.4);
  d = min(d, box(q, vec3(.34, .36, .42), .1));
  return d * .8;
}
float quay(vec3 p) {
  float d = rock(p);
  if (p.z > 1.3 && p.z < 17.) {
    float i = floor((p.z - .9) / 1.75), h = hash3(vec3(i, 1., 2.));
    vec3 r = vec3(p.x - (h - .5) * .5, p.y + 1.5 + .2 * h + .3 * uA.x, p.z - .9 - (i + .5) * 1.75);
    r.xz *= rot((h - .5) * .5);
    d = min(d, box(r, vec3(.8 + .25 * h, 1.32, .72), .2));
    d = min(d, .5);
  }
  return d;
}
float gapAt(float y) { return 17. + .24 * max(y, 0.) + 3.6 * hash3(vec3(floor(y / 2.6), 3., 1.)); }
float wallEnds(vec3 p) {
  float zd = abs(p.z + 40.) - 3.;
  if (zd > 1.) return zd;
  if (abs(p.x) > 120.) return abs(p.x) - 119.;
  float top = 50. + 4. * step(.45, hash3(vec3(floor(p.x / 5.2), 5., 5.)));
  return max(max(zd, p.y - top), gapAt(p.y) - abs(p.x)) * .6;
}
float fallen(vec3 p) {
  vec3 q = vec3(abs(p.x) - 19., p.y + .6, p.z + 34.);
  if (length(q) > 9.) return length(q) - 8.;
  float d = 1e3;
  for (int i = 0; i < 5; i++) {
    float f = float(i), h = hash3(vec3(f, 2., sign(p.x)));
    vec3 r = q - vec3(f * 1.9 - 4. + h, h * 1.4, (hash3(vec3(f, 7., 3.)) - .3) * 5.);
    r.xz *= rot(h * 6.); r.xy *= rot(h * 3. - 1.5);
    d = min(d, box(r, vec3(1.9, 1., 1.1) * (.6 + h * .7), .1));
  }
  return d;
}
vec2 sunRoad() { return vec2(sin(uC.x), -cos(uC.x)); }
float roadOff(vec2 c) { vec2 s = vec2(sin(-.27), -cos(-.27)); return dot(c, s) > -2. ? abs(c.x * s.y - c.y * s.x) : 99.; }
float houseBase() { return GY - 1.9 * uA.x; }
// drowned roofs: one house to a seven metre cell, none near him or on the sun's road
float house(vec3 q, float w, float ht, float dp, float k) {
  float body = box(q - vec3(0, ht * .5, 0), vec3(w, ht * .5, dp), .04);
  float roof, ex = 1e3;
  if (k < .46) { // gable, with a chimney
    roof = max(max(abs(q.x) * .7 + (q.y - ht) * .714 - (w + .3) * .7, ht - .05 - q.y), abs(q.z) - dp - .22);
    ex = box(q - vec3(w * .5, ht + w * .6, 0), vec3(.2, .7, .2), .02);
  } else if (k < .66) { // hipped
    roof = max(max(abs(q.x) - w - .35, abs(q.z) - dp - .35) * .72 + (q.y - ht) * .7, ht - .05 - q.y);
  } else if (k < .82) { // steep, a dormer in it
    roof = max(max(abs(q.x) * .82 + (q.y - ht) * .57 - (w + .2) * .82, ht - .05 - q.y), abs(q.z) - dp - .12);
    ex = box(q - vec3(w * .55, ht + .55, 0), vec3(.45, .45, .4), .05);
  } else { // flat, a parapet and a hoist
    roof = max(box(q - vec3(0, ht + .18, 0), vec3(w + .14, .2, dp + .14), .02), -box(q - vec3(0, ht + .4, 0), vec3(w - .12, .24, dp - .12), .01));
    ex = min(capsule(q, vec3(-w * .5, ht, 0), vec3(-w * .5, ht + 1.5, 0), .08), capsule(q, vec3(-w * .5, ht + 1.45, 0), vec3(w * .7, ht + 1.1, 0), .07));
  }
  return min(min(body, roof), ex);
}
float tower(vec3 p, vec3 o, float r, float ht) {
  vec3 q = p - o;
  float far = length(q.xz);
  if (far > 5.) return far - 3.5;
  float d = box(q - vec3(0, ht * .5, 0), vec3(r, ht * .5, r), .06);
  d = max(d, -box(q - vec3(0, ht - 1.1, 0), vec3(r * .45, .65, r * 2.), .25));
  float spire = max((max(abs(q.x), abs(q.z)) - r - .28) * .9 + (q.y - ht) * .34, ht - .08 - q.y);
  return min(min(d, spire), capsule(q, vec3(0, ht + 2.6, 0), vec3(0, ht + 4., 0), .06));
}
float town(vec3 p) {
  float base = houseBase();
  if (p.y > base + 15.) return p.y - base - 14.5;
  if (p.z < -33.) return -32.5 - p.z;
  float t = min(tower(p, vec3(-15.5, base, -19.), 1.15, 8.2), tower(p, vec3(25., base, -27.), .9, 9.5));
  vec2 id = floor(p.xz / 7.), c = (id + .5) * 7.;
  float h = hash3(vec3(id, 7.)), h2 = hash3(vec3(id, 11.)), h3 = hash3(vec3(id, 13.));
  vec2 f = p.xz - c - (vec2(h2, h3) - .5) * 1.8;
  float edge = 4.1 - max(abs(p.x - c.x), abs(p.z - c.y));
  if (h < .18 || length(c) < 9.5 || roadOff(c) < 5.5 || (uA.x < .5 && abs(c.x) < 15. && c.y < 9.) || abs(c.x) > 62. || c.y > 75. || (c.x > 7. && c.x < 16. && c.y > -23. && c.y < -8.)) return min(t, edge + .5);
  float w = 1. + 1.2 * fract(h * 7.), ht = 1.7 + 2.2 * fract(h * 13.) * fract(h * 31.) + step(.9, h2) * 1.4, dp = .9 + 1.1 * fract(h * 17.);
  vec3 q = vec3(f.x, p.y - base + 1.5 * smoothstep(.45, 1., fract(h2 * 9.)), f.y);
  q.xz *= rot((fract(h * 41.) - .5) * .8 + step(.5, h3) * 1.5708);
  q.xy *= rot((fract(h3 * 7.) - .5) * .12 * step(.7, h2));
  return min(t, min(house(q, w, ht, dp, fract(h2 * 5.3 + h3)), edge + .5));
}
float crane(vec3 p) {
  vec3 q = p - vec3(11.5, 0., -17.);
  float far = length(q.xz + vec2(2., 0.));
  if (far > 9.) return far - 8.;
  if (q.y > 19.) return q.y - 18.;
  float d = capsule(q, vec3(0, -3, 0), vec3(0, 13.5, 0), .3);
  d = min(d, capsule(q, vec3(0, 12.6, 0), vec3(-7.4, 12., 1.), .2));
  d = min(d, capsule(q, vec3(0, 12.6, 0), vec3(3.2, 12., -.4), .28));
  d = min(d, capsule(q, vec3(0, 16., 0), vec3(-7.4, 12., 1.), .07));
  d = min(d, capsule(q, vec3(0, 16., 0), vec3(3.2, 12., -.4), .07));
  d = min(d, capsule(q, vec3(0, 13., 0), vec3(0, 16., 0), .18));
  d = min(d, capsule(q, vec3(-7.4, 12., 1.), vec3(-7.4, 10.4, 1.), .12));
  d = min(d, capsule(q, vec3(-2., -3, 0), vec3(0, 6., 0), .2));
  d = min(d, box(q - vec3(3., 11.6, -.4), vec3(.9, .7, .7), .1));
  return d;
}
float boat(vec3 p, vec3 o, float yaw, float lean) {
  vec3 q = p - o;
  float far = length(q);
  if (far > 9.) return far - 8.;
  q.xz *= rot(yaw); q.xy *= rot(lean);
  float hull = max(length(q * vec3(.42, 1.25, 1.05)) - .95, q.y - .28) * .7;
  float mast = capsule(q, vec3(0), vec3(0, 6.4, 0), .1);
  float yard = capsule(q, vec3(-1.3, 4.9, 0), vec3(1.3, 4.9, 0), .07);
  float sail = capsule(q, vec3(-1.15, 4.72, .06), vec3(1.15, 4.72, .06), .24);
  sail = min(sail, min(capsule(q, vec3(0, 6.3, 0), vec3(2.1, .2, 0), .05), capsule(q, vec3(0, 6.3, 0), vec3(-2.1, .2, 0), .05)));
  return min(min(hull, mast), min(yard, sail));
}
float boats(vec3 p) {
  float y = mix(GY + .35, WL, uA.x), r = sin(uT * 2.4) * .07 * uA.x;
  float d = boat(p, vec3(-12.5, y, -15.), .5, -.22 + r);
  d = min(d, boat(p, vec3(8., y, -7.5), -.7, .2 - r));
  d = min(d, boat(p, vec3(-13., y, 8.), 1.9, .16 + r));
  return min(d, boat(p, vec3(9.5, y, 13.), 2.6, -.14 - r));
}
float map(vec3 p) {
  float d = min(quay(p), bore(p));
  d = min(d, min(wallEnds(p), fallen(p)));
  return min(d, min(town(p), min(crane(p), boats(p))));
}

// ---- paint ------------------------------------------------------------------------------------------------------------------------
float fbm3(vec3 p) { return .55 * noise3(p) + .3 * noise3(p * 2.1 + 4.) + .15 * noise3(p * 4.3 + 9.); }
// the evening, gold toward the sun and banded dusk away from it
vec3 sky(vec3 rd) {
  vec3 S = sunDir();
  float el = asin(clamp(rd.y, -1., 1.)), az = atan(rd.x, -rd.z), rel = mod(az - uC.x + 3.14159, 6.28318) - 3.14159;
  float h = clamp(el * 1.5, 0., 1.), side = smoothstep(-.6, .95, dot(normalize(rd.xz + 1e-4), normalize(S.xz)));
  vec3 gold = mix(vec3(1.13, .86, .42), vec3(.98, .53, .17), smoothstep(0., .3, h)); gold = mix(gold, vec3(.42, .13, .12), smoothstep(.28, .9, h));
  vec3 dusk = mix(vec3(.66, .2, .09), vec3(.24, .05, .1), smoothstep(0., .3, h)); dusk = mix(dusk, vec3(.085, .018, .08), smoothstep(.3, .9, h));
  vec3 c = mix(dusk, gold, uC.z * (.55 + .45 * side));
  // long bars of cloud, their undersides lit
  vec3 q = vec3(rd.x * 2.4 + uT * .09, el * 11., rd.z * 2.4);
  vec3 w = vec3(fbm3(q * 1.6), fbm3(q * 1.6 + 7.) * .5, fbm3(q * 1.6 + 13.));
  float m = fbm3(q + 1.3 * w), m2 = fbm3(q + 1.3 * w - vec3(0, .22, 0));
  float cl = smoothstep(.55, .565, m) * smoothstep(.02, .09, el);
  vec3 dark = mix(vec3(.2, .035, .085), vec3(.55, .17, .12), uC.z * side);
  vec3 lip = mix(vec3(.8, .25, .1), vec3(1.25, .82, .32), uC.z * side);
  c = mix(c, mix(dark, lip, smoothstep(.57, .52, m2)), cl * .93);
  float d = acos(clamp(dot(rd, S), -1., 1.));
  c += vec3(1., .66, .24) * exp(-d / .14) * .5;
  float a = atan(el - uC.y, rel);
  c += vec3(1., .7, .28) * smoothstep(.56, .63, noise(vec2(a * 9., uT * .3))) * exp(-d / .42) * .34;
  c = mix(c, vec3(1.6, 1.4, .95), smoothstep(.071, .067, d));
  c *= .94 + .12 * fbm(vec2(rel * 90., el * 30.));
  // the far shore: a line of firs, open where the sun comes down
  float k = az * 70., tri = 1. - abs(fract(k) - .5) * 2.;
  float fir = .003 + .0125 * tri * (.5 + .7 * hash(vec2(floor(k), 3.)));
  if (el < fir && el > -.02 && abs(rel) > .1 + .012 * sin(k * 2.)) c = mix(vec3(.13, .035, .06), vec3(.45, .16, .09), smoothstep(.004, 0., el));
  return c;
}
// what stands in the water, seen in it
float mirrored(vec3 p, vec3 r) {
  float t = .25;
  for (int i = 0; i < 34; i++) {
    vec3 q = p + r * t; float d = min(min(town(q), wallEnds(q)), min(crane(q), rock(q)));
    if (d < .03) return 1.;
    t += max(d, .2); if (t > 70.) break;
  }
  return 0.;
}
// the flooded harbour: cool troughs, warm faces, brush strokes, and the road of light from the sun to his rock
vec3 water(vec3 p, vec3 rd, float t) {
  vec2 s = sunRoad(); float along = dot(p.xz, s), perp = p.x * s.y - p.z * s.x, far = smoothstep(15., 220., t);
  float toSun = smoothstep(-.2, .95, dot(normalize(rd.xz), s));
  float n = fbm(vec2(perp * .07 + 3., along * .36 - uT * .6)), m = fbm(vec2(perp * .15 + n * 1.6, along * 1.5 - uT * 1.5));
  vec3 c = mix(vec3(.07, .05, .16), vec3(.17, .08, .19), step(.48, n));
  c = mix(c, mix(vec3(.3, .1, .17), vec3(.82, .38, .12), toSun * toSun), step(.56, m));
  c = mix(c, vec3(.022, .025, .085), step(m, .37) * (1. - far));
  float wid = 1.3 + max(along, 0.) * .06;
  float road = step(abs(perp + (m - .5) * 4.), wid) * step(-1.6, along);
  float core = step(abs(perp + (n - .5) * 2.8), wid * .42) * step(-1.6, along);
  c = mix(c, mix(vec3(.95, .46, .1), vec3(1.34, .86, .24), step(.45, m)), road);
  c = mix(c, vec3(1.75, 1.38, .62), core * step(.47, m));
  float gl = step(.68, noise(vec2(perp * 1.3, along * 3.6 - uT * 5.)) * .65 + m * .4);
  c += vec3(1.2, .95, .45) * gl * (.14 * toSun + .7 * road) * (1. - .5 * far);
  if (t < 70.) {
    vec3 r = normalize(vec3(rd.x + .07 * (noise(p.xz * vec2(.9, 2.6) + uT) - .5), -rd.y + .07 * (noise(p.xz * vec2(.5, 3.) - uT * 1.3) - .5), rd.z));
    float mir = mirrored(p, r) * step(.43, noise(vec2(p.x * .5, p.z * 4.6 - uT * 2.5)));
    c = mix(c, vec3(.035, .012, .075), mir * .9);
    // foam where the houses stand in it
    c = mix(c, vec3(1.3, 1.1, .95), step(town(vec3(p.x, WL, p.z)), .16 + .34 * noise(p.xz * 2.6 - uT)));
  }
  // the light that falls through the cleft lies on the water up to his rock
  float gap = step(.01, uB.y) * (1. - uB.w) * step(p.z, .6) * step(abs(p.x) + 1.6 * (m - .5), .6 + uB.y * .45 + .03 * max(-p.z, 0.));
  c = mix(c, mix(vec3(1.05, .56, .1), vec3(1.6, 1.12, .34), step(.47, m)), gap);
  c = mix(c, vec3(2.0, 1.75, 1.0), gap * step(abs(n - .5), .02));
  // the lace left where the walls came down
  float fell = smoothstep(2.5, 6., abs(p.x) + 2. * (n - .5)) * smoothstep(9., 2., abs(p.z + 7.)) * clamp(1.9 - uB.z, 0., 1.) * step(.5, uB.w);
  c = mix(c, vec3(.1, .42, .46), fell * step(.45, noise(p.xz * vec2(.45, .9) - uT * .5)));
  c = mix(c, vec3(1.35, 1.22, 1.05), fell * step(abs(noise(p.xz * vec2(.8, 1.7) + 1.3 * noise(p.xz) - uT) - .5), .07));
  // the water working round his rock
  float e = rock(vec3(p.x, -.3, p.z));
  float ring = step(.7, fract(e * 1.25 - uT * 1.5 + noise(p.xz * 1.7) * .6));
  c = mix(c, vec3(1.7, 1.4, .85), ring * step(e, 1.9) * step(.001, e));
  c = mix(c, vec3(1.9, 1.7, 1.25), step(e, .14 + .24 * noise(p.xz * 5. + uT * 3.)));
  return mix(c, mix(vec3(.45, .16, .2), vec3(1.14, .74, .29), toSun * uC.z), smoothstep(60., 500., t));
}
vec3 mud(vec3 p, float t) {
  float n = fbm(p.xz * .55), m = fbm(p.xz * vec2(.16, .24) + 3.);
  vec3 c = mix(vec3(.06, .025, .07), vec3(.14, .05, .09), step(.5, n));
  c = mix(c, vec3(.38, .13, .1), step(.56, m));
  // wet: the low sun lies along it
  c = mix(c, vec3(1.15, .6, .17), step(.57, m) * step(.6, noise(p.xz * vec2(.5, 2.2) + uT * .7)));
  c = mix(c, vec3(.02, .005, .02), step(abs(m - .557), .006) * step(t, 40.));
  c *= 1. - .35 * step(.62, noise(p.xz * 2.3)) * step(t, 25.);
  return c;
}
vec3 hazeCol(vec3 rd) {
  float side = smoothstep(-.4, .95, dot(normalize(rd.xz + 1e-4), normalize(sunDir().xz)));
  return mix(vec3(.2, .08, .2), vec3(.93, .5, .16), side * uC.z);
}
vec3 foamTone(vec2 q) { return mix(vec3(.6, .5, .82), vec3(1.5, 1.36, 1.1), step(.43, noise(q))); }
// the bore: thick water dark, thin water lit through, brush lines running up its face and over, foam in hooked fingers
vec3 sea(vec3 p, vec3 n, vec3 rd) {
  vec3 S = sunDir();
  vec2 bd = boreD(p);
  float H = crownH(p.x), Hy = H - GY, R = uA.w * H / max(uA.z, .01), y = p.y - GY, u = p.z - boreZ(p.x);
  float v = clamp(y / max(Hy, .1), 0., 1.2);
  vec2 q = vec2(u, y) - vec2(-.17 * R, Hy - R); float a = atan(q.y, q.x), th = boreA(p.x);
  float onLip = step(bd.y, .45) * step(Hy - 1.7 * R, y) * step(-1.6, a);
  float flow = mix(y, Hy + R * (1.5708 - a), onLip);
  float warp = fbm(vec2(p.x * .24, flow * .13 - uT * 1.4));
  float s = p.x * .9 + 2.6 * warp + .2 * sin(flow * .42 + p.x * .35), id = floor(s), f = fract(s), h = hash(vec2(id, 3.));
  float b = v + .26 * (warp - .5) + .05 * sin(s * 6.283);
  vec3 col = vec3(.01, .022, .075);
  col = mix(col, vec3(.012, .062, .17), step(.22, b));
  col = mix(col, vec3(.022, .155, .28), step(.5, b));
  col = mix(col, vec3(.06, .32, .4), step(.8, b));
  float d = acos(clamp(dot(rd, S), -1., 1.)) + .17 * (warp - .5) + .025 * sin(s * 6.283);
  col = mix(col, vec3(.17, .42, .28), step(d, .47) * step(.3, b));
  col = mix(col, vec3(.82, .5, .09), step(d, .29) * step(.18, b));
  col = mix(col, vec3(1.3, .9, .26), step(d, .165));
  col = mix(col, vec3(2.4, 2.0, 1.1), step(d, .072));
  float line = step(abs(f - .5), .05 + .15 * h) * step(.36, noise(vec2(id * 7.3, flow * .3 - uT * 3.2)));
  col = mix(col, h < .5 ? col * 1.8 + vec3(.008, .05, .07) : col * .4, line);
  float hl = step(abs(f - .16), .032) * step(.55, noise(vec2(id * 3.1, flow * .55 - uT * 4.4))) * step(.2, v);
  col = mix(col, mix(vec3(.4, .8, .85), vec3(1.7, 1.3, .6), step(d, .38)), hl);
  if (n.y < -.35 && d > .3) col *= vec3(.55, .6, .8);
  // foam: hooked fingers hanging off the lip and over the crown, unlike in length
  float dist = onLip > 0. ? (a - th) * R : 99.;
  dist = min(dist, (Hy - y) * 2.2 + .5);
  float fx = p.x + .16 * sin(dist * 3.2 + p.x);
  float fl = .08 + .8 * noise(vec2(fx * 1.25, 1.)) * noise(vec2(fx * .4, 8.)) + .5 * sqrt(abs(sin(fx * 3.7 + 3. * noise(vec2(fx, 5.))))) * noise(vec2(fx * 1.8, 3.)) + .17 * sqrt(abs(sin(fx * 10.5 + 2.5 * noise(vec2(fx * 2., 2.)))));
  fl *= .35 + 1.5 * noise(vec2(fx * .75, uT * 1.5));
  float foam = step(dist, fl), edge = step(dist, fl + .15) * (1. - foam);
  foam *= 1. - step(.72, noise(vec2(fx * 8., dist * 9. - uT * 4.))) * step(.1, dist);
  foam = max(foam, step(.77, noise3(vec3(p.x * 3.1, flow * 2.4 - uT * 7., p.z * 2.))) * step(dist, fl + 1.5));
  // older foam in a torn lace down the face, and the boil at its foot
  vec2 lq = vec2(p.x * .9 + warp * 3., flow * .55 - uT * 2.6);
  col = mix(col, mix(vec3(.42, .7, .84), vec3(1.55, 1.15, .55), step(d, .4)), step(abs(noise(lq) - .5), .024) * step(.54, noise(lq * .45 + 7.)) * step(.3, v));
  foam = max(foam, step(y + 1.1 * (noise(vec2(p.x * 3.3 + warp, y * 2.6 - uT * 7.)) - .5), .12 + 1.7 * noise(vec2(p.x * 1.2, p.z * .8 - uT * 6.)) * noise(vec2(p.x * .37, 4.)) + (uB.y > 0. ? 0. : 2.2 * exp(-p.x * p.x / 5.) * (.5 + noise(vec2(p.x * 2.3, uT * 6.))))) * step(.3, fract(y * 2.1 + 1.6 * noise(vec2(p.x * .9, uT * 3.))) ));
  col = mix(col, vec3(.012, .01, .06), edge * (1. - foam));
  col = mix(col, foamTone(vec2(p.x * 2.1, flow * 2.3 - uT * 4.)), foam);
  col = mix(col, vec3(.05, .24, .36), foam * step(abs(fract(s * 2.2 + .3 * sin(flow * 2.)) - .5), .09) * step(.55, noise(vec2(s * 3., flow * 1.4 - uT * 4.))));
  // thin water at the crown, the whole width of it
  col = mix(col, vec3(.12, .55, .5), step(.9, b) * (1. - foam) * (1. - edge));
  // the sun lies down the foot of the wave toward him in broken strokes
  if (uB.y <= 0. && foam < .5) {
    float away = abs(p.x - .1 + 1.3 * (noise(vec2(p.x * .9, y * 1.7 - uT * 4.)) - .5)), bar = abs(fract(y * 1.5 + 1.4 * noise(vec2(p.x * 1.1, uT * 3.))) - .5);
    col = mix(col, vec3(1.0, .56, .1), step(away, 2.2 - y * .42) * step(bar, .2));
    col = mix(col, vec3(1.9, 1.45, .55), step(away, 1.05 - y * .28) * step(bar, .1));
  }
  // parted on his fist: the torn faces stand lit from behind, a lip of foam on them
  if (uB.y > 0.) {
    float dc = abs(p.x) - cleft(p), n2 = noise3(p * vec3(1.3, 1.8, 1.3) - vec3(0, uT * 5., uT * 3.));
    float e = dc < .14 ? .65 + 2. * (n2 - .5) + .3 * max(0., -u - 1.) : dc + 1.1 * (n2 - .5);
    col = mix(col, vec3(.13, .46, .36), step(e, 2.1));
    col = mix(col, vec3(.95, .57, .08), step(e, 1.4));
    col = mix(col, vec3(1.55, 1.1, .32), step(e, .9));
    col = mix(col, foamTone(vec2(p.x * 2.1 + p.z, p.y * 2.3 - uT * 6.)), step(e, .38));
    col = mix(col, col * .45, step(abs(fract(p.y * .9 + 2.2 * noise(vec2(p.z * .7, p.y * .3)) - uT * 2.) - .5), .05) * step(.38, e) * step(e, 2.1));
  }
  // broken: white water over deep
  if (uB.w > 0.) {
    float c1 = noise3(p * vec3(1.1, 1.7, 1.2) - vec3(0, uT * 5., uT * 4.)), top = v + .6 * (c1 - .5);
    vec3 sf = top > .72 ? vec3(1.5, 1.36, 1.1) : top > .58 ? vec3(.55, .62, .84) : c1 > .56 ? vec3(.04, .2, .31) : vec3(.014, .045, .13);
    sf = mix(sf, vec3(.86, .5, .1), step(.75, noise(vec2(p.x * 3. + p.z, p.y * .9 - uT * 6.))) * step(top, .58));
    col = mix(col, sf, step(.5, uB.w));
  }
  return col;
}
// the two drawings of the blow: the same picture in two values, then the values swapped
vec3 tone(float l) { return (l > .2) == (uD.x < 1.5) ? vec3(1.15, 1.04, .82) : vec3(.035, .008, .03); }
// how far a ray is from the fist, torn at the edge; and the streak it lies on
vec2 blown(vec3 rd) {
  vec3 F = uD.yzw, R = normalize(cross(F, vec3(0, 1, 0))), U = cross(R, F);
  float a = atan(dot(rd, U), dot(rd, R)), r = acos(clamp(dot(rd, F), -1., 1.));
  return vec2(r * .48 - .12 * noise(vec2(a * 9., 2.)) - .2 * pow(noise(vec2(a * 23., 5.)), 3.), noise(vec2(a * 26., 3.5)) * .7 + noise(vec2(a * 70., 9.)) * .3);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 S = sunDir(), K = uC.z > .9 ? normalize(vec3(-.75, .55, .3)) : normalize(vec3(S.x - .5, .55, S.z * .25));
  float db = bore(p), dq = quay(p), dw = min(wallEnds(p), fallen(p)), dh = town(p), dc = crane(p), dt = boats(p);
  float m = min(min(db, dq), min(dw, min(dh, min(dc, dt))));
  float fade = smoothstep(45., 160., t), ink = 1. - .6 * fade;
  vec3 col;
  if (m == db) {
    col = sea(p, n, rd);
    ink = .9;
  } else if (m == dw) {
    float l = lit(p, n, K);
    float r = floor(p.y / 2.6), off = mod(r, 2.) * 2.6, c = floor((p.x + off) / 5.2);
    float h = hash3(vec3(c, r, 1.));
    vec3 toneW = h < .33 ? vec3(.2, .08, .17) : h < .66 ? vec3(.15, .06, .16) : vec3(.25, .11, .17);
    col = l > .5 ? toneW * 1.5 + vec3(.06, .01, 0) : toneW * .62;
    vec2 g = vec2(fract((p.x + off) / 5.2) * 5.2, fract(p.y / 2.6) * 2.6);
    float mortar = step(min(g.x, g.y), .14 + .06 * noise(p.xy * 2.));
    col = mix(col, vec3(.04, .01, .04), mortar * (1. - .6 * fade));
    col = mix(col, col * 1.7 + vec3(.05, .02, 0), step(2.2, g.y) * (1. - mortar) * (1. - fade));
    col *= 1. + .3 * (noise3(p * vec3(.8, 4., .8)) - .5);
    col *= 1. - .35 * step(.55, fbm(p.xy * vec2(.3, .06)));
    // the sun rakes the broken edge
    if (abs(p.x) < gapAt(p.y) + .7 && p.y > .5) col = vec3(1.5, .7, .18) * (.7 + .5 * step(.5, noise(p.yz * 1.3)));
    if (n.y > .55) col = vec3(1.3, .6, .2);
    col *= mix(.6, 1.05, smoothstep(0., 26., p.y));
  } else if (m == dh) {
    float l = lit(p, n, K);
    vec2 id = floor(p.xz / 7.); float h = hash3(vec3(id, 5.)), base = houseBase();
    col = l > .5 ? (hash3(vec3(id, 9.)) < .5 ? vec3(.5, .18, .12) : vec3(.72, .42, .22)) : vec3(.09, .035, .13);
    if (n.y > .35) {
      vec3 tile = h < .34 ? vec3(.55, .11, .06) : h < .67 ? vec3(.05, .2, .29) : vec3(.3, .09, .22);
      col = l > .5 ? tile * 1.25 : tile * .34 + vec3(.01, .012, .06);
      col *= 1. - .45 * step(fract(p.y * 2.3), .2) * step(t, 45.);
    }
    // the low sun catches whatever faces it
    if (dot(n, S) > .45) col = mix(col, vec3(1.25, .6, .16), .8);
    vec2 g = vec2(abs(n.x) > .6 ? p.z : p.x, p.y - base) * vec2(1.25, .95), f = abs(fract(g) - .5);
    if (abs(n.y) < .3 && f.x < .2 && f.y < .27 && p.y - base > .6 && hash3(vec3(floor(g) + id, 2.)) > .72) col = vec3(2.1, 1.1, .22);
    if (uA.x > .5 && p.y < WL + .2 + .1 * sin(p.x * 5. + uT * 7.)) col = vec3(1.4, 1.2, 1.0);
  } else if (m == dq) {
    float l = lit(p, n, K);
    col = l > .5 ? vec3(.34, .13, .14) : vec3(.075, .028, .09);
    if (n.y > .6) col = l > .5 ? vec3(.55, .22, .11) : vec3(.19, .065, .11);
    col *= 1. - .35 * step(.56, fbm(p.xz * 2.1 + p.y));
    col = mix(col, vec3(1.25, .6, .14), step(.66, noise(p.xz * vec2(1.1, 3.) + uT)) * step(.6, n.y) * .8);
    col = mix(col, vec3(.035, .008, .03), step(abs(fbm(p.xy * 1.4 + p.z) - .5), .014));
    // a burning edge round the top
    if (p.y > -.2 && n.y < .92 && n.y > .15) col = vec3(1.9, 1.0, .28);
    if (uA.x > .5 && p.y < WL + .1 + .09 * sin(p.x * 9. + p.z * 7. + uT * 8.)) col = vec3(1.9, 1.65, 1.1);
  } else {
    float l = lit(p, n, K);
    col = l > .5 ? vec3(.3, .09, .1) : vec3(.05, .018, .06);
    if (dot(n, S) > .35) col = vec3(1.3, .62, .15);
    if (m == dt && p.y > 4.3 && p.y < 5.2) col = l > .5 ? vec3(1., .66, .36) : vec3(.4, .16, .18);
  }
  if (uD.x > .5) { vec2 b = blown(rd); float l = b.x < .2 ? step(b.y, .58) + step(b.x, .09) : dot(col, vec3(.3, .55, .15)); return vec4(tone(l), 0.); }
  return vec4(col, ink);
}
vec4 air(vec3 rd, float t) {
  float gy = uA.x > .5 ? WL : GY, tg = rd.y < -1e-4 ? (gy - uEye.y) / rd.y : -1.;
  bool ground = tg > 0. && tg < t;
  if (uD.x > .5) {
    if (!ground && t < 1e4) return vec4(0);
    vec2 b = blown(rd);
    return vec4(tone(b.x < .2 ? step(b.y, .58) + step(b.x, .09) : step(b.y, .5)), 1);
  }
  if (ground) {
    vec3 p = uEye + rd * tg, c = uA.x > .5 ? water(p, rd, tg) : mud(p, tg);
    return vec4(mix(c, hazeCol(rd), (1. - exp(-max(tg - 25., 0.) / 190.)) * .8), 1);
  }
  if (t >= 1e4) return vec4(sky(rd), 1);
  return vec4(hazeCol(rd), (1. - exp(-max(t - 30., 0.) / 190.)) * .7);
}
`;

const FALLING = glsl`
// one sheet of the sea by the lens. uB: its upper edge, its lower edge, how much lower that edge hangs at the sides, half the tear (px)
void main() {
  vec2 p = sheet();
  float x = p.x + 30. * (noise(vec2(p.x * .006, p.y * .004 - uT * 9.)) - .5);
  float sc = 34. * sqrt(abs(sin(x * .029 + 3. * noise(vec2(x * .006, 2.))))) + 15. * sqrt(abs(sin(x * .087 + 2.5 * noise(vec2(x * .02, 7.)))));
  float swell = 110. * sin(x * .0052 + 1.3) + 60. * sin(x * .0131);
  float ax = (p.x - 640.) / 640., k = uB.z > 0. ? .2 : 1.;
  float d = min(p.y - (uB.x - sc - 130. * noise(vec2(x * .009, 5.)) + swell), (uB.y + uB.z * ax * ax + sc + k * (240. * noise(vec2(x * .007, 9.)) * noise(vec2(x * .023, 1.)) + swell * .7)) - p.y);
  if (uB.w > 0.) d = min(d, abs(p.x - 640. + 190. * (noise(vec2(p.y * .011, 3.)) - .5) + .2 * (p.y - 200.)) - uB.w - sc);
  vec3 ink = vec3(.012, .02, .08), white = vec3(1.5, 1.36, 1.1), lav = vec3(.58, .5, .84);
  if (d < 0.) { // beads torn off it
    vec2 g = p / vec2(30., 52.), id = floor(g), f = fract(g) - .5;
    float h = hash(id), r = .1 + .3 * hash(id + 7.), e = length((f - (hash2(id + 3.) - .5) * .4) * vec2(1., 1.5));
    if (h > .2 || d < -170. || e > r) discard;
    o = vec4(e > r - .08 ? ink : white, 1); return;
  }
  float warp = fbm(vec2(x * .004, p.y * .0022 - uT * 3.2));
  float s = x * .014 + 3.2 * warp, id = floor(s), f = fract(s), h = hash(vec2(id, 3.));
  float band = warp + .12 * sin(s * 2.1);
  vec3 col = mix(vec3(.012, .06, .17), vec3(.022, .17, .29), step(.46, band));
  col = mix(col, vec3(.06, .34, .41), step(.56, band));
  float g = length((p - vec2(690, uB.z > 0. ? uB.y - 60. : mix(uB.x, uB.y, .5))) / (uB.z > 0. ? vec2(470, 300) : vec2(520, 430))) + .5 * (warp - .5) + .05 * sin(s * 6.283);
  col = mix(col, vec3(.2, .46, .3), step(g, .75));
  col = mix(col, vec3(.9, .55, .09), step(g, .48));
  col = mix(col, vec3(1.45, 1.0, .3), step(g, .26));
  float line = step(abs(f - .5), .05 + .16 * h) * step(.4, noise(vec2(id * 7.3, p.y * .0045 - uT * 9.)));
  col = mix(col, h < .5 ? col * 1.7 + vec3(.01, .06, .08) : col * .35, line);
  vec2 q = vec2(x * .011 + warp * 4., p.y * .0075 - uT * 8.);
  col = mix(col, mix(vec3(.45, .75, .86), vec3(1.55, 1.2, .6), step(g, .6)), step(abs(noise(q) - .5), .03) * step(.52, noise(q * .5 + 7.)));
  // air carried down in it
  vec2 bg = vec2(x, p.y - uT * 2600.) / 74., bi = floor(bg), bf = fract(bg) - .5;
  float br = .05 + .2 * hash(bi + 5.), be = length(bf - (hash2(bi) - .5) * .5);
  if (hash(bi + 11.) < .16 && be < br) col = be > br - .06 ? white : col * 1.3 + vec3(.04, .08, .1);
  // foam along both edges
  float fw = 10. + 44. * noise(vec2(x * .025, p.y * .02 - uT * 8.)) + (uB.z > 0. ? 24. * noise(vec2(x * .011, 2.)) + 12. : 0.);
  vec3 fo = mix(lav, white, step(.43, noise(vec2(x * .03, p.y * .03 - uT * 7.))));
  col = mix(col, ink, step(d, fw + 7.));
  col = mix(col, fo, step(d, fw) * (1. - step(.7, noise(vec2(x * .075, p.y * .075 - uT * 15.))) * step(17., d)));
  col = mix(col, fo, step(abs(d - fw - 30. - 40. * noise(vec2(x * .016, 4.))), 4.) * step(.46, noise(vec2(x * .02, p.y * .02 - uT * 6.))));
  if (d < 6.) col = ink;
  o = vec4(col, 1);
}`;

export function load(F) { space(F, "BW_SEA", SEA); F.shader("BW_FALL", FALLING); }

// ---- the take ---------------------------------------------------------------------------------------------------------------------
// keys [t, ...values], Catmull-Rom, at rest at both ends
function path(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const k = (j) => keys[clamp(j, 0, keys.length - 1)], a = k(i), b = k(i + 1), h = b[0] - a[0], u = clamp((t - a[0]) / h);
  const u2 = u * u, u3 = u2 * u, w = [2 * u3 - 3 * u2 + 1, (u3 - 2 * u2 + u) * h, -2 * u3 + 3 * u2, (u3 - u2) * h];
  const slope = (j, c) => (j <= 0 || j >= keys.length - 1 ? 0 : (k(j + 1)[c] - k(j - 1)[c]) / (k(j + 1)[0] - k(j - 1)[0]));
  return a.slice(1).map((_, n) => { const c = n + 1; return w[0] * a[c] + w[1] * slope(i, c) + w[2] * b[c] + w[3] * slope(i + 1, c); });
}
// [t, round him (deg, 0 behind), out, eye height, him right of centre (m), look height, look beyond him, fov, roll]
// before the curtain: low behind him, then dropping and backing away until the sea stands over the whole frame
const CAM = [
  [13.15, 9, 3.0, 0.24, 0.95, 2.12, 3.0, 54, 0.02],
  [13.45, 8, 3.2, 0.18, 0.82, 2.6, 3.0, 57, 0.04],
  [13.8, 4, 5.1, 0.25, 0.25, 3.85, 3.0, 65, -0.01],
  [13.99, 2, 5.5, 0.28, 0.1, 4.05, 3.0, 66, -0.05],
  [14.0833, 0, 4.2, 0.3, 0.08, 3.45, 3.0, 66, 0.01],
  [14.45, 0, 4.9, 0.36, 0.04, 3.65, 3.0, 66, 0.0],
  [14.56, -2, 5.0, 0.55, 0.0, 3.8, 3.0, 66, -0.02],
  [14.66, 26, 5.6, 3.2, 0.0, 2.2, 3.0, 56, -0.12],
];
// after it: high over the drowned town with the sun's road coming to him, then down to where the close-up takes over
const CRANE = [
  [14.66, -26, 5.1, 3.9, 0.0, 1.1, 5.0, 60, 0.11],
  [14.95, -7, 5.3, 3.65, -0.05, 1.25, 6.0, 56, 0.035],
  [15.3, 0, 4.25, 2.85, 0.32, 1.45, 5.0, 49, 0.0],
  [15.62, 0, 3.6, 2.1, 0.62, 1.58, 2.0, 43, 0.0],
  [16.0, 0, 2.6, 1.56, 0.96, 1.55, 0.0, 40, 0.0],
];
export function view(t) {
  const [deg, out, ey, side, ty, ahead, fov, roll] = path(t < TURN - 1e-6 ? CAM : CRANE, t), f = (deg * Math.PI) / 180, s = Math.sin(f), c = Math.cos(f);
  return { eye: [out * s - side * c, ey, out * c + side * s], to: [-ahead * s - side * c, ty, -ahead * c + side * s], fov, roll };
}
// the bore: [t, front z, height, lip radius, lip end angle, parted]. It stands poised, falls on the fist, parts, and goes down as white water
const BORE = [
  [13.15, -23, 6.6, 2.2, 0.75, 0],
  [13.45, -16, 10.5, 3.6, 0.35, 0],
  [13.75, -10, 13, 4.4, 0.0, 0],
  [13.9, -8, 13.5, 5.0, -0.18, 0],
  [14.0, -5.3, 12.6, 6.4, -0.68, 0],
  [14.0833, -5.0, 11.4, 4.6, -0.5, 1.0],
  [14.22, -5.0, 11.6, 3.6, -0.3, 2.5],
  [14.55, -4.8, 11.0, 3.2, -0.3, 3.9],
  [14.66, -5.5, 2.0, 1.2, -0.4, 5.5],
  [14.72, -7.0, 0.1, 0.1, -0.5, 7],
  [16.0, -9.0, 0.1, 0.1, -0.5, 9],
];
// the sun: up to the left as the take opens, then behind the thin of the wave where the fist will go
const SUN = [[13.15, -0.43, 0.4], [13.4, -0.32, 0.44], [13.75, 0.07, 0.52], [14.66, 0.1, 0.5]];
const set = (t) => {
  const [zf, H, R, th, split] = path(BORE, t), after = t >= AFTER - 1e-6, turned = t >= TURN - 1e-6;
  const [az, el] = turned ? [-0.27, 0.124] : path(SUN, t);
  return { t, a: [after ? 1 : 0, zf, H, R], b: [th, after ? split : 0, t - HIT, smooth(14.62, 14.72, t)], c: [az, el, turned ? 1 : after ? 0.68 : 0.42, 0], ink: 2.4, step: 0.85 };
};
const sunAt = (v, az, el) => at(v, [v.eye[0] + Math.sin(az) * Math.cos(el) * 1e4, v.eye[1] + Math.sin(el) * 1e4, v.eye[2] - Math.cos(az) * Math.cos(el) * 1e4]);

// ---- him: the small figure's drawing, one arm at a time ---------------------------------------------------------------------------
const HIDE = { lit: "#a8978f", base: "#857574", dark: "#514450" };
const APRON = { base: "#1d100b", lit: "#321d12", dark: "#0d0706", edge: "#8a5432" };
const LINEN = { base: "#b59f86", dark: "#6e5b55" };
const lerp2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const corners = (q) => q.map(([x, y]) => [x, y, 1]);
const rivet = (P, x, y, r) => { P.fill(ring(x, y, r), { col: IRON.lit, shade: IRON.dark, shadeW: r * 0.9, ink: INK, inkW: r * 0.4 }); P.fill(ring(x - r * 0.3, y - r * 0.35, r * 0.28), { col: IRON.hi }); };
function coil(P, x, y, k, rim) {
  [[0, 0, 62, 112, -0.32], [10, 6, 50, 100, -0.16], [-8, 12, 46, 122, -0.46]].forEach(([dx, dy, rx, ry, a]) => {
    const c = Math.cos(a), s = Math.sin(a);
    rope(P, Array.from({ length: 15 }, (_, i) => { const p = (i / 14) * 6.283 - 1.57, u = rx * Math.cos(p), v = ry * (Math.sin(p) + 1) * 0.72; return [x + (dx + u * c - v * s) * k, y + (dy + u * s + v * c) * k]; }), 15 * k, rim);
  });
}
const LEG = [[[-20, -430], [-140, -420], [-206, -260], [-190, -30], [-90, -20], [-20, -200]], [[20, -430], [140, -420], [206, -260], [190, -30], [90, -20], [20, -200]]];
const FLIPPER = [[-44, -112, 1], [44, -112, 1], [58, -70], [128, -54], [216, -46], [276, -18], [272, 16], [226, 30], [140, 26], [64, 10], [0, -16, 1], [-64, 10], [-140, 26], [-226, 30], [-272, 16], [-276, -18], [-216, -46], [-128, -54], [-58, -70]];
function flippers(Q, edge) {
  Q.fill(FLIPPER, { ...edge, col: HIDE.base, col2: HIDE.lit, grad: [0, 10, 0, -90], hard: 0.8, shade: HIDE.dark, shadeW: 26 });
  Q.line([[0, -92], [0, -18]], [0, 9, 0], HIDE.dark);
  for (const s of [-1, 1]) for (const q of [[[96, -30], [180, -16], [244, 6]], [[76, -8], [130, 6], [180, 14]]]) Q.line(q.map(([x, y]) => [s * x, y]), [0, 6, 0], HIDE.dark);
}
// an arm: shoulder, elbow, the fist's middle
function arm(P, Q, sh, elbow, hand, o) {
  const { rim, side, glow = 0, k = 0.6 } = o;
  const a = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]), wrist = [hand[0] - 62 * k * Math.cos(a), hand[1] - 62 * k * Math.sin(a)];
  limb(Q, sh, elbow, 90, 62, { rim, inkW: 6, lit: COAT.lit, bulge: 0.24 });
  limb(Q, elbow, wrist, 60, 46, { col: HIDE.base, shade: HIDE.dark, rim, inkW: 6, bulge: 0.36 });
  limb(Q, lerp2(elbow, wrist, -0.14), lerp2(elbow, wrist, 0.24), 72, 66, { col: COAT.lit, rim, inkW: 5, bulge: 0.02 });
  Q.fill(ring(sh[0], sh[1] + 6, 92, 0.86, 18), { col: COAT.base, col2: COAT.dark, grad: [sh[0], sh[1] - 40, sh[0], sh[1] + 70], shade: COAT.dark, shadeW: 30, ink: INK, inkW: 5, rim, rimW: 12 });
  fist(P, { x: hand[0], y: hand[1], k: k * 1.08, roll: a - 1.5708 + 3.1416, side, rim, glow });
}
// -1 flung down, 0 at rest, 1 driven up over his head
function reach(s, u, elbow, hand) {
  const to = u > 0 ? [[356, -880], [262, -1148]] : [[340, -560], [410, -330]], v = Math.min(1, Math.abs(u)), out = 120 * Math.sin(Math.PI * v) * (u > 0 ? 1 : 0.4);
  return [[mix(elbow[0], s * to[0][0], v) + s * out * 0.5, mix(elbow[1], to[0][1], v)], [mix(hand[0], s * to[1][0], v) + s * out, mix(hand[1], to[1][1], v)]];
}
function swing(Q, s, from, to, elbow, hand) {
  if (from === undefined || Math.abs(to - from) < 0.2) return;
  const q = Array.from({ length: 9 }, (_, i) => reach(s, mix(from, to, i / 8), elbow, hand)[1]);
  Q.line(q, [0, 90, 150], [2.2, 1.05, 0.22], { add: 0.5, soft: 30, a1: 0.6 });
  Q.line(q, [0, 14, 26], [2.6, 2.2, 1.3], { a1: 0.9 });
}

const tailQ = (t, wind, s) => { const f = (i) => 22 * Math.sin(t * 5 + i + s) * wind; return [[s * 86, -500, 1], [s * 150, -488], [s * (232 + f(1)), -330], [s * (318 + f(2)), -150 + f(3), 1], [s * (250 + f(2) * 0.6), -178], [s * (238 + f(4)), -88 + f(5), 1], [s * (180 + f(1) * 0.4), -200], [s * (132 + f(3)), -118 + f(6), 1], [s * 112, -300]]; };
const apronQ = (t, wind) => { const f = (i) => 8 * Math.sin(t * 4 + i) * wind; return [[-120, -474, 1], [120, -474, 1], [146, -340], [164 + f(1), -176, 1], [80 + f(2), -196], [34 + f(3), -164, 1], [-30 + f(4), -194], [-166 + f(5), -168, 1], [-148, -340]]; };
const TORSO = [[-100, -790, 1], [-214, -752], [-236, -672], [-166, -560], [-128, -450, 1], [0, -432], [128, -450, 1], [166, -560], [236, -672], [214, -752], [100, -790, 1], [0, -760]];

// back view. raise: [his left, his right] (screen left, right)
function behind(P, Q, t, o) {
  const { wind, rim, raise, smear, k } = o, edge = { ink: INK, inkW: 6, rim, rimW: 17, tex: 0.35 }, sway = (q) => mane(t, wind * 2.6, o.lift ?? 0)(q);
  // the wind off the sea takes his coat one way
  const blown = ([x, y, c]) => { const far = clamp((y + 640) / 470) * clamp(Math.abs(x) / 200); return [x + far * wind * (x > 0 ? 24 : 9), y - far * wind * (x > 0 ? 17 : 4), c]; };
  const flap = (i, a = 1) => wind * a * (27 * Math.sin(t * 9.3 + i * 1.7) + 12 * Math.sin(t * 6.1 + i));
  const coatQ = [[-112, -800, 1], [-226, -748], [-232, -660], [-168, -540], [-176, -440], [-262 + flap(1), -270], [-310 + flap(2, 2), -170 + flap(3), 1], [-196 + flap(4), -210], [-150 + flap(5), -160 + flap(6), 1], [-80, -240], [flap(7), -168 + flap(8), 1], [80, -240], [150 + flap(9), -160 + flap(10), 1], [196 + flap(11), -210], [310 + flap(12, 2), -170 + flap(13), 1], [262 + flap(14), -270], [176, -440], [168, -540], [232, -660], [226, -748], [112, -800, 1], [0, -780]].map(blown);
  const arms = (up) => P.with(stance, () => {
    [-1, 1].forEach((s, i) => {
      const u = raise[i];
      if ((Math.abs(u) > 0.2) !== up) return;
      const e0 = [s * 292, -580], h0 = [s * 286, -420], [elbow, hand] = reach(s, u, e0, h0);
      swing(Q, s, smear?.[i], u, e0, h0);
      arm(P, Q, [s * 180, -720], elbow, hand, { rim, side: s, k: 0.62 + 0.26 * Math.abs(u), glow: Math.abs(u) });
    });
  });
  Q.fill(ring(0, 22, 330, 0.13, 24), { col: "#0a0204", a1: 0.85, soft: 14 });
  P.with(stance, () => LEG.forEach((q, i) => Q.fill(q.map(([x, y]) => [x + (i ? 1 : -1) * 62 * clamp((y + 430) / 300), y]), { ...edge, col: HIDE.dark, shade: "#2a2026", shadeW: 40 })));
  arms(false);
  flippers(Q, edge);
  P.with(stance, () => {
    Q.fill(coatQ, { ...edge, col: COAT.base, col2: COAT.dark, grad: [90, -600, -90, -300], hard: 0.85, jag: 30, shade: COAT.dark, shadeW: 46 });
    Q.fill([[108, -790, 1], [214, -742], [222, -672, 1], [178, -716], [112, -756]], { clip: coatQ, col: COAT.edge, a1: 0.9 });
    Q.fill([[-108, -790, 1], [-214, -742], [-222, -672, 1], [-178, -716], [-112, -756]], { clip: coatQ, col: COAT.edge, a1: 0.9 });
    heartIron(Q, 0, -672, 34, { rim });
    for (const q of [[[0, -640], [-6, -380], [0, -110]], [[-80, -520], [-130, -320], [-200, -150]], [[84, -520], [132, -320], [206, -150]]]) Q.line(q, [0, 13, 0], COAT.lit, { clip: coatQ });
    for (const q of [[[-150, -640], [-96, -560], [-110, -460]], [[140, -650], [90, -560], [96, -470]]]) Q.line(q, [0, 11, 0], INK, { clip: coatQ });
    rope(Q, [[-140, -468], [-40, -446], [60, -450], [140, -474]], 30, rim);
    rope(Q, [[150, -724], [60, -620], [-40, -550], [-120, -470]], 26, rim);
    coil(Q, -140, -476, 0.8, rim);
    const hk = 0.86;
    P.with(place(0, -746, hk, 640, 360), () => {
      const H = scaled(P, k * hk, 0.55), turned = clamp(((o.turn ?? 0.4) - 0.5) / 0.35);
      P.with((x, y) => [x + (o.turn ?? 0.4) * 14, y + (o.tilt ?? 0) * 34 * clamp((420 - y) / 300)], () => {
        for (const x of [520, 760]) H.fill([[x - 40, 150], [x - 32, 74], [x, 46], [x + 32, 74], [x + 40, 150]], { col: "#857b7a", col2: "#aa9e99", grad: [x, 140, x, 50], ink: INK, inkW: 8, shade: "#5a5156", shadeW: 24, rim, rimW: 14, rimDir: [0.8, -0.6] });
        const dome = [[640, 62], [722, 76], [778, 128], [796, 208], [800, 290], [834, 378], [884, 440, 1], [640, 486], [396, 440, 1], [446, 378], [480, 290], [484, 208], [502, 128], [558, 76]];
        H.fill(dome, { col: RUST.mid, col2: RUST.lit, grad: [640, 300, 690, 90], hard: 0.7, jag: 30, ink: INK, inkW: 7, shade: RUST.shade, shadeW: 50, rim, rimW: 22, rimDir: [0.8, -0.6], tex: 0.4 });
        const L = [[[648, 92], [586, 130], [[492, 250], [516, 168], [548, 244]], 62], [[640, 96], [724, 118], [[846, 246], [812, 156], [780, 262]], 74],
          [[636, 140], [578, 262], [[500, 420], [492, 326], [566, 386]], 90], [[662, 140], [736, 254], [[816, 436], [828, 330], [750, 392]], 96],
          [[642, 150], [622, 320], [[600, 506], [556, 436], [668, 470]], 112], [[656, 216], [702, 336], [[722, 488], [764, 432], [676, 446]], 70],
          [[628, 104], [650, 62], [[724, 40], [690, 30]], 38]];
        L.forEach((l, i) => lock(H, l, i % 3 === 0 ? [RUST.mid, RUST.shade, RUST.deep] : [RUST.lit, RUST.mid, RUST.shade], { sway, rim, inkW: 5, hi: i > 1 && i < 6 ? RUST.hi : null }));
        if (turned > 0) {
          const m = turned, q = [[776, 214], [796 + 14 * m, 244], [800 + 66 * m, 272], [802 + 86 * m, 296], [800 + 74 * m, 322], [798 + 22 * m, 346], [770, 366]];
          H.fill(q, { col: "#857b7a", col2: "#aa9e99", grad: [780, 330, 860, 260], shade: "#5a5156", shadeW: 24, rim, rimW: 14, rimDir: [0.9, -0.3] });
          H.line(q, [0, 8, 8, 8, 8, 8, 0], INK);
        }
      });
    });
  });
  arms(true);
}
// front view
function facing(P, Q, t, o) {
  const { wind, rim, raise, smear, k } = o, edge = { ink: INK, inkW: 6, rim, rimW: 13, tex: 0.3 };
  P.with(stance, () => {
    for (const s of [-1, 1]) {
      const T = tailQ(t, wind, s);
      Q.fill(T, { ...edge, col: COAT.base, col2: COAT.dark, grad: [s * 120, -420, s * 240, -140], hard: 0.8, jag: 30, shade: COAT.dark, shadeW: 30 });
      Q.line([[s * 108, -440], [s * 150, -260], [s * 150, -150]], [0, 9, 0], INK, { clip: T });
    }
    LEG.forEach((q) => Q.fill(q, { ...edge, col: HIDE.dark, shade: "#2a2026", shadeW: 40 }));
  });
  flippers(Q, edge);
  P.with(stance, () => {
    const A = apronQ(t, wind);
    Q.fill(TORSO, { ...edge, col: COAT.base, col2: COAT.dark, grad: [90, -700, -90, -500], hard: 0.85, jag: 24, shade: COAT.dark, shadeW: 40 });
    Q.fill(A, { ...edge, col: APRON.lit, col2: APRON.base, grad: [60, -440, -40, -180], hard: 0.7, jag: 34, shade: APRON.dark, shadeW: 30 });
    for (const q of [[[-60, -460], [-90, -320], [-100, -196]], [[50, -450], [80, -330], [70, -210]], [[0, -380], [10, -190]]]) Q.line(q, [0, 11, 0], INK, { clip: A });
    Q.line([[-140, -200], [-30, -212], [60, -206], [150, -198]], [4, 6, 6, 4], APRON.edge, { clip: A });
    const bib = corners([[-92, -664], [92, -664], [116, -480], [-116, -480]]);
    for (const s of [-1, 1]) { Q.line([[s * 80, -656], [s * 104, -740], [s * 90, -786]], [40, 36, 30], INK); Q.line([[s * 80, -656], [s * 104, -740], [s * 90, -786]], [27, 24, 19], APRON.lit); }
    Q.fill(bib, { ...edge, col: APRON.lit, col2: APRON.base, grad: [40, -660, -30, -480], jag: 26, shade: APRON.dark, shadeW: 26, rimW: 9 });
    Q.fill([[-58, -784], [58, -784], [34, -706], [0, -668, 1], [-34, -706]], { col: LINEN.base, ink: INK, inkW: 5, shade: LINEN.dark, shadeW: 24 });
    rivet(Q, -80, -640, 13); rivet(Q, 80, -640, 13);
    heartIron(Q, 0, -590, 44, { charge: o.charge ?? 0.5, rim });
    rope(Q, [[-138, -490], [-40, -462], [60, -466], [136, -494]], 28, rim);
    rope(Q, [[-166, -722], [-110, -640], [-20, -530], [90, -478]], 24, rim);
    coil(Q, -176, -736, 0.7, rim);
    Q.fill([[150, -768, 1], [222, -712], [214, -656, 1], [192, -704], [146, -742]], { col: COAT.edge, a1: 0.95 });
    const hk = 0.8, H = scaled(P, k * hk, 0.55);
    Q.fill([[-110, -780], [-176, -872, 1], [-74, -812], [0, -798], [74, -812], [180, -878, 1], [110, -780], [0, -750]], { ...edge, col: COAT.dark, rimW: 12 });
    P.with(place(0, -762, hk, 640, 360), () => head(H, { ...o, t, wind, rim, handL: undefined }));
    for (const s of [-1, 1]) Q.fill([[s * 62, -722, 1], [s * 112, -782, 1], [s * 146, -748], [s * 120, -716, 1], [s * 146, -700, 1], [s * 16, -650, 1], [s * 40, -704]], { ...edge, col: COAT.lit, rimW: 9 });
    const cap = [[96, -752, 1], [136, -800], [220, -786], [262, -716, 1], [188, -734]];
    [-1, 1].forEach((d, i) => {
      const u = raise[i], e0 = [d * 300, -586], h0 = [d * 292, -424], [elbow, hand] = reach(d, u, e0, h0);
      swing(Q, d, smear?.[i], u, e0, h0);
      arm(P, Q, [d * 182, -718], elbow, hand, { rim, side: d, glow: Math.max(0.3, Math.abs(u)), k: 0.64 + 0.24 * Math.abs(u) });
    });
    Q.fill(cap, { col: IRON.base, col2: IRON.lit, grad: [180, -730, 170, -794], hard: 0.9, ink: INK, inkW: 6, shade: IRON.dark, shadeW: 22, rim, rimW: 10, tex: 0.4 });
    for (const [px, py] of [[146, -768], [204, -762]]) rivet(Q, px, py, 11);
  });
}
// o: x, y (feet), h, view "back" | "front", raise [screen left, screen right], smear, wind, turn, tilt, lift, expression, yaw, pitch, open
export function hero(P, t, o) {
  const { x = 640, y = 700, h = 600, wind = 1.2, rim = [2.4, 1.25, 0.3] } = o, k = h / 1000;
  P.boil = Math.floor(t * 8) % 3;
  P.with(place(x, y, k), () => (o.view === "back" ? behind : facing)(P, scaled(P, k), t, { ...o, wind, rim, k }));
}

// only the union of a drawing's solid shapes, in one colour
const sil = (P, col, w = 0) => ({
  fill: (q, o = {}) => { if (!o.add && !o.soft && !o.clip && (o.a1 ?? 1) >= 0.9 && o.col !== "#0a0204") P.fill(q, { col, ink: col, inkW: w, step: o.step, wob: 0 }); },
  line: () => {},
  with: (f, d) => P.with(f, d),
});
const dim = (c, k) => { const v = rgb(c); return Math.max(...v) > 1.15 ? v : [v[0] * (1 - 0.66 * k), v[1] * (1 - 0.75 * k), v[2] * (1 - 0.64 * k)]; };
const night = (P, k) => ({
  fill: (q, o = {}) => P.fill(q, { ...o, col: o.col && dim(o.col, k), col2: o.col2 && dim(o.col2, k), shade: o.shade && dim(o.shade, k), rim: k > 0.7 ? undefined : o.rim }),
  line: (q, w, c, o = {}) => P.line(q, w, c && dim(c, k), o),
  with: (f, d) => P.with(f, d),
});
const bright = (c = "#000000") => { const [r, g, b] = rgb(c); return 0.3 * r + 0.6 * g + 0.1 * b > 0.62; };
const twoTone = (P, fg, bg) => ({
  fill: (q, o = {}) => { if (!o.add && !o.soft && (o.a1 ?? 1) >= 0.9 && o.col !== "#0a0204") P.fill(q, { col: bright(o.col) ? bg : fg, ink: bg, inkW: (o.inkW ?? 0) > 0 ? 3 : 0, step: o.step, clip: o.clip, wob: 0 }); },
  line: (q, w, c, o = {}) => { if (!o.add && (o.a1 ?? 1) >= 0.9 && bright(c)) P.line(q, w, bg, { clip: o.clip }); },
  with: (f, d) => P.with(f, d),
});

// what he is doing at t: cocks low, drives up, holds it while the sea parts, and lowers it to look
const RAISE = [[13.15, 0], [13.48, -0.1], [13.78, -0.5], [13.91, -0.52], [13.995, 1.08], [14.1, 0.98], [14.55, 1.02], [14.75, 0.95], [14.98, 0.8], [15.52, 0], [16.0, 0]];
const OFF = [[13.15, 0], [13.48, 0], [13.78, 0.16], [13.91, 0.14], [13.995, -0.62], [14.5, -0.5], [14.8, -0.14], [16.0, 0]];
const ease = (keys, t) => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, x] = keys[i], [b, y] = keys[i + 1]; return mix(x, y, b - a < 0.2 ? inCubic(ramp(a, b, t)) : smooth(a, b, t)); };
function him(P, t, o = {}) {
  const back = t < TURN - 1e-6, right = ease(RAISE, t), left = ease(OFF, t), d = twos(t, 24), r0 = ease(RAISE, d - 1 / 12), l0 = ease(OFF, d - 1 / 12);
  const keys = [[13.15, 0, 0, 0], [13.45, -0.015, 0.045, 0], [13.82, -0.06, 0.15, -0.035], [13.97, 0.06, -0.07, 0.04], [14.3, 0.02, 0.0, 0], [15.2, -0.012, -0.012, 0], [15.6, 0.014, 0.035, 0.008]];
  const expression = t < TURN ? "shout" : t < 15.3 ? "power" : "soft";
  const pose = { x: 640, y: 700, h: 600, view: back ? "back" : "front", raise: back ? [left, right] : [right, left], smear: back ? [l0, r0] : [r0, l0], wind: back ? 4.6 : mix(3.6, 1.3, smooth(14.8, 15.8, t)), expression,
    lift: back ? 0.5 * smooth(13.2, 13.9, t) : 0, turn: back ? ease([[13.15, 0.84], [13.36, 0.82], [13.64, 0.42], [16.0, 0.45]], t) : 0.45, tilt: smooth(13.2, 13.9, t), yaw: ease([[13.15, 0.16], [15.4, 0.1], [15.68, -0.45], [15.8, -0.42], [15.99, 0]], t), pitch: mix(-0.06, 0.04, smooth(15.2, 15.8, t)), ...o };
  P.with(act(t, { x: 640, foot: 700, top: 140, snap: 4.5, wind: 0.8, keys }), () => hero(P, t < HIT + 0.4 ? t : d, pose));
}
// where he stands: a step forward into the blow
const spot = (t) => [0, 0, -0.45 * smooth(13.78, 13.96, t)];
const onStage = (F, v, t) => stand(F, v, spot(t), { ax: 640, foot: 700, px: 600, m: 2.15 });
// where his raised fist is in the world
const FIST = [0.56, 2.46, -0.45];

// ---- thrown water, drawn: fans of needles off the lip and off the torn faces, no two alike --------------------------------------
const boreH = (H, x) => H * (1 - 0.72 * smooth(12, 25, Math.abs(x))) * (1 + 0.2 * Math.exp(-((x + 5.5) ** 2) / 14) + 0.12 * Math.exp(-((x - 6.5) ** 2) / 8) + 0.05 * Math.sin(x * 1.3));
const boreZ = (z, x) => z - 0.014 * x * x + 0.6 * Math.sin(x * 0.53 + 1) + 0.35 * Math.sin(x * 1.31);
const boreA = (a, x, t) => a + 0.13 * Math.sin(x * 1.2 + t * 5) + 0.05 * Math.sin(x * 4.3 - t * 9);
const FOAM_INK = "#07102a";
const FOAM = [1.5, 1.36, 1.1];
// one blade of it: thick at the root, bent over, a needle at its end
function blade(P, x, y, a, L, w, bend, ink) {
  const spine = (u) => [x + L * u * Math.cos(a + bend * (u * 0.5 - 0.25)), y + L * u * Math.sin(a + bend * (u * 0.5 - 0.25)), a + bend * (u - 0.4)];
  const side = (s) => [0, 0.25, 0.55, 0.82].map((u) => { const [X, Y, m] = spine(u), r = w * (1 - u) * (u < 0.1 ? 0.7 : 1); return [X - Math.sin(m) * r * s, Y + Math.cos(m) * r * s]; });
  const [tx, ty] = spine(1);
  P.fill([...side(1), [tx, ty, 1], ...side(-1).reverse()], { col: FOAM, ink: FOAM_INK, inkW: ink, step: 5, wob: 0.6 });
}
function splash(P, x, y, a, s, seed, curl) {
  const ink = clamp(s * 0.035, 1.5, 3), c = Math.cos(a + 1.5708), n = Math.sin(a + 1.5708), ca = Math.cos(a), sa = Math.sin(a);
  for (let i = 0; i < 3; i++) {
    const h = hash(seed + i), an = a + (i - 1) * 0.42 + 0.3 * (hash(seed + i + 4) - 0.5), o = (i - 1) * s * 0.3;
    blade(P, x + o * c, y + o * n, an, s * (0.45 + 0.6 * h * h), s * (0.13 + 0.08 * hash(seed + i + 8)), curl * (1.3 + 1.4 * hash(seed + i + 12)), ink);
  }
  // the clot they leave from
  const knot = Array.from({ length: 11 }, (_, i) => { const u = (i / 11) * 6.283, r = 0.65 + 0.7 * hash(seed + i + 50), w = s * 0.46 * r * Math.cos(u), d = s * 0.2 * r * Math.sin(u); return [x + c * w + ca * d, y + n * w + sa * d]; });
  P.fill(knot, { col: FOAM, step: 5, wob: 0.8 });
  for (let i = 0; i < 6; i++) {
    const an = a + (hash(seed + i + 20) - 0.5) * 1.9, d = s * (0.75 + 1.0 * hash(seed + i + 27)), r = s * (0.03 + 0.09 * hash(seed + i + 34) ** 3);
    if (r > 1.6) P.fill(ring(x + Math.cos(an) * d, y + Math.sin(an) * d, r, 1, 8), { col: FOAM, ink: FOAM_INK, inkW: ink * 0.7, wob: 0 });
  }
}
function crest(P, v, t) {
  const [zf, H0, R0, th0] = path(BORE, t);
  if (t >= HIT) return;
  const f = twos(t, 12), list = [];
  for (let i = 0; i < 30; i++) {
    const x = -14 + i * 0.95 + 0.9 * (hash(i + 40) - 0.5), H = boreH(H0, x), R = (R0 * H) / H0, th = boreA(th0, x, t) + 0.04;
    const tip = (a) => [x, GY + H - GY - R + R * Math.sin(a), boreZ(zf, x) - 0.17 * R + R * Math.cos(a)];
    const q = at(v, tip(th)), e = at(v, tip(th - 0.2)), big = 0.3 + 1.15 * hash(i + 7) ** 2.4;
    if (q.z > 1.5 && e.z > 1.5) list.push({ q, e, i, s: Math.min(96, q.k * big * clamp(0.4 + R / 8)) });
  }
  list.sort((a, b) => b.q.z - a.q.z);
  for (const { q, e, i, s } of list) if (s > 9) splash(P, q.x, q.y, Math.atan2(e.y - q.y, e.x - q.x) + 0.18 * Math.sin(f * 13 + i * 2.1), s * 0.62, i * 13 + Math.floor(f * 6) * 0.01, i % 3 ? 1 : -1);
}
// water torn off both faces of the cleft and flung up and back over them
const cleftAt = (split, y) => 0.6 * clamp(split) + split * (0.3 + 0.17 * Math.max(y, 0));
function torn(P, v, t) {
  if (t < AFTER || t > 14.6) return;
  const [zf, H, , , split] = path(BORE, t), f = Math.floor(t * 12);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
    const h = hash(i * 7 + sd * 3 + 40), y = 1.6 + i * 2.7 + 1.7 * h;
    if (y > H + 0.6) continue;
    const q = at(v, [sd * (cleftAt(split, y) + 0.25), y, boreZ(zf, 0) - 0.2]);
    if (q.z < 1) continue;
    splash(P, q.x, q.y, -1.5708 + sd * (0.5 + 0.7 * hash(i * 3 + sd + 11)) + 0.25 * (hash(i + f + sd) - 0.5), clamp(q.k * (0.25 + 0.55 * hash(i + sd * 5 + 7)), 18, 62), i * 17 + sd * 3 + 100, sd);
  }
}
// thrown water: streaks along their own arcs, a bead at the head of some
function spray(P, v, t, t0, from, n, speed, seed, near = 0, far = 1e9) {
  const age = t - t0;
  if (age < 0 || age > 1.3) return;
  for (let i = 0; i < n; i++) {
    const a = hash(seed + i) * 6.283, up = hash(seed + i + 9), sp = speed * (0.3 + hash(seed + i + 3));
    const vel = [Math.cos(a) * sp * (0.3 + 0.7 * (1 - up)), sp * (0.2 + 1.1 * up), Math.sin(a) * sp * 0.6 * (1 - up) + 1.5];
    const pos = (u) => from.map((c, j) => c + vel[j] * u - (j === 1 ? 4.9 * u * u : 0));
    const p = pos(age), q = at(v, p), w = at(v, pos(Math.max(0, age - 0.07)));
    if (q.z < 0.8 || w.z < 0.8 || q.z < near || q.z >= far || p[1] < -0.3) continue;
    const r = clamp(q.k * (0.008 + 0.03 * hash(seed + i + 5) ** 3), 1, 9) * (1 - ramp(0.7, 1.3, age));
    if (r < 0.8) continue;
    let dx = q.x - w.x, dy = q.y - w.y;
    const l = Math.hypot(dx, dy), m = Math.min(1, 110 / (l || 1));
    dx *= m; dy *= m;
    const run = [[q.x - dx, q.y - dy], [q.x - dx * 0.4, q.y - dy * 0.4], [q.x, q.y]];
    P.line(run, [0, r * 1.1 + 2.5, r * 1.5 + 3], FOAM_INK);
    P.line(run, [0, r * 0.8, r * 1.3], i % 3 ? [1.6, 1.45, 1.15] : [0.6, 0.95, 1.05]);
    if (i % 5 === 0 && r > 3) P.fill(ring(q.x, q.y, r * 1.25, 1, 8), { col: [1.7, 1.55, 1.2], ink: FOAM_INK, inkW: 2.5, wob: 0 });
  }
}
// the water his fist drives up the cleft: a white-hot column and the beads flung out of it
function jet(P, v, t) {
  const age = t - HIT;
  if (age < 0.08 || age > 0.62) return;
  const fade = 1 - ramp(0.35, 0.62, age), from = at(v, FIST), up = outCubic(age / 0.3);
  for (const [j, [dx, h, w]] of [[0, 8, 0.46], [-0.75, 2.6, 0.2], [0.85, 3.2, 0.2]].entries()) {
    const run = [0, 0.3, 0.6, 1].map((u) => { const q = at(v, [FIST[0] + dx * u * u * up + 0.16 * Math.sin(u * 9 + t * 22 + j * 2), FIST[1] + u * h * up - 0.35 * Math.abs(dx) * u * u * 3 * age, FIST[2]]); return [q.x, q.y]; });
    const W = [from.k * w * fade + 4, from.k * w * 0.75 * fade, from.k * w * 1.1 * fade, 0];
    if (!j) P.line(run, W.map((x) => x * 3), [1.5, 0.8, 0.14], { add: 0.7, soft: from.k * 0.2, a1: 0.55 * fade });
    P.line(run, W.map((x, i) => (i < 3 ? x + 7 : 0)), FOAM_INK, { a1: fade });
    P.line(run, W, j % 2 ? [1.55, 1.42, 1.15] : [2.3, 1.95, 1.2], { a1: fade });
    for (const [off, tint] of [[-0.22, [0.3, 0.85, 1.0]], [0.24, [1.6, 0.85, 0.16]]]) P.line(run.map(([x, y], i) => [x + off * (W[i] ?? 0), y]), W.map((x) => x * 0.2), tint, { a1: fade });
  }
  if (fade > 0.05) for (let i = 0; i < 22; i++) {
    const h = hash(i + 700), an = -1.5708 + (i / 21 - 0.5) * 2.5 + 0.12 * (hash(i + 701) - 0.5), r = from.k * (0.35 + 1.5 * h * h) * Math.min(1, up + 0.25), w = (5 + 17 * hash(i + 702) ** 2) * fade;
    const run = [0.12, 0.45, 0.75, 1].map((u) => [from.x + Math.cos(an) * r * u, from.y + Math.sin(an) * r * u + 0.3 * r * u * u * Math.abs(Math.cos(an))]);
    P.line(run, [w * 0.9 + 5, w * 0.75 + 4, w * 0.4 + 3, 0], FOAM_INK);
    P.line(run, [w * 0.9, w * 0.75, w * 0.4, 0], i % 4 ? [2.0, 1.72, 1.15] : [0.7, 1.05, 1.15]);
    if (i % 3 === 0) P.fill(ring(run[3][0] + Math.cos(an) * 14, run[3][1] + Math.sin(an) * 14, 2 + w * 0.4, 1, 8), { col: [2.0, 1.72, 1.15], ink: FOAM_INK, inkW: 2.5, wob: 0 });
  }
  for (let i = 0; i < 40; i++) {
    const h = hash(i + 320), vx = (hash(i + 321) - 0.5) * 5.5, vy = 5 + 15 * hash(i + 322), u = age - 0.08 - 0.12 * hash(i + 323);
    if (u <= 0) continue;
    const pos = (s) => at(v, [FIST[0] + vx * s, FIST[1] + vy * s - 11 * s * s, FIST[2] + (h - 0.5) * 2 * s]);
    const a = pos(Math.max(0, u - 0.055)), b = pos(u), r = clamp(b.k * (0.012 + 0.045 * h * h), 1.5, 9) * fade;
    P.line([[a.x, a.y], [b.x, b.y]], [0, r * 1.7 + 4], FOAM_INK);
    P.line([[a.x, a.y], [b.x, b.y]], [0, r * 1.7], i % 3 ? [2.1, 1.7, 0.9] : [1.6, 1.5, 1.35]);
  }
  const ringU = ramp(0.083, 0.27, age);
  if (ringU > 0 && ringU < 1) for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283 + hash(i + 900), r = (50 + 640 * outCubic(ringU)) * (0.82 + 0.36 * hash(i + 901)), c = Math.cos(a), sn = Math.sin(a) * 0.66, l = 50 + 130 * hash(i + 902) * (1 - ringU); P.line([[from.x + c * (r - l), from.y + sn * (r - l)], [from.x + c * r, from.y + sn * r]], [0, (5 + 22 * hash(i + 903) ** 2) * (1 - ringU)], i % 3 ? [2.3, 1.9, 1.1] : [0.6, 0.95, 1.1]); }
}
// the lens goes up through a sheet of the sea that falls past it: its edges [t, upper, lower]
const FALL = [[14.5417, -1600, -200], [14.5833, -1150, 190], [14.625, -700, 590], [14.6667, -200, 960], [14.7083, 420, 1600], [14.75, 960, 2100]];
// needles of water hanging off that sheet's edge (dir 1 hangs them, -1 stands them up)
function fringe(P, edge, dir, t, seed, gap = 0) {
  const f = twos(t, 12);
  for (let i = 0; i < 14; i++) {
    const x = 10 + i * 98 + 70 * (hash(seed + i) - 0.5);
    if (gap > 0 && Math.abs(x - 640) < gap * 1.15) continue;
    splash(P, x, edge(x) - dir * 18, dir * (1.5708 + (x - 640) * 0.0009) + 0.24 * (hash(seed + i + f) - 0.5), 26 + 46 * hash(seed + i + 3) ** 2, seed + i * 11, i % 2 ? dir : -dir);
  }
}
function curtain(F, t) {
  if (t < FALL[0][0] || t >= FALL[FALL.length - 1][0]) return;
  const [top, bottom] = path(FALL, t);
  F.sky("BW_FALL", { t, b: [top, bottom, 0, 0], blend: "over" });
  F.cels((P) => { if (bottom < 800) fringe(P, () => bottom + 34, 1, t, 4400); if (top > -80) fringe(P, () => top - 34, -1, t, 4600); });
}
// before the blow the crest comes over the lens, lit through where it is thinnest, and the fist tears it in two
// [t, lower edge at the middle, how much lower at the sides, half the tear]
const ROOF = [[13.7, -420, 220, 0], [13.84, -110, 250, 0], [13.95, 115, 280, 0], [13.99, 160, 290, 0], [14.0833, 125, 290, 90], [14.17, 55, 280, 340], [14.29, -110, 260, 800]];
function roof(F, t) {
  if (t < ROOF[0][0] || t >= ROOF[ROOF.length - 1][0]) return;
  const [low, arch, tear] = path(ROOF, t), gap = Math.max(0, tear);
  F.sky("BW_FALL", { t, b: [low - 900, low, arch, gap], blend: "over" });
  F.cels((P) => fringe(P, (x) => low + arch * ((x - 640) / 640) ** 2 + 22, 1, t, 4000, gap));
}

// the blow as two drawings: the lens leaps in under his fist, the same sea cut in two values and then the values swapped
const UNDER = { eye: [1.4, 0.3, 4.9], to: [0.3, 1.95, -0.6], fov: 52, roll: -0.11 };
function impact(F, t) {
  const second = t - HIT >= 0.0416, v = UNDER, o = set(HIT - 0.005), q = at(v, FIST);
  const toFist = FIST.map((c, i) => c - v.eye[i]), l = Math.hypot(...toFist);
  march(F, "BW_SEA", v, { ...o, d: [second ? 2 : 1, ...toFist.map((c) => c / l)] });
  const fg = second ? "#fff1d0" : "#160404", bg = second ? "#160404" : "#fff1d0";
  F.cels((P) => {
    const draw = (Q) => him(Q, HIT - 0.005, { raise: [-0.55, 1.08], smear: undefined });
    for (const [dx, dy] of [[-13, -4], [13, -4], [0, -14], [0, 10]]) P.with((x, y) => [x + dx, y + dy], () => draw(sil(P, bg, 8)));
    draw(sil(P, fg, 3));
    // the arm held clear of the head
    P.with(place(640, 700, 0.6), () => P.with(stance, () => P.line([[78, -742], [262, -866], [178, -1096]], [14, 74, 20], bg)));
    // a few lines of him kept, in the other value
    draw({ fill: () => {}, line: (q, w, c, o = {}) => { if (!o.add && (o.a1 ?? 1) >= 0.9 && bright(c)) P.line(q, w, bg, { clip: o.clip }); }, with: (f, g) => P.with(f, g) });
  }, onStage(F, v, HIT - 0.005));
  F.cels((P) => {
    const star = (k) => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.283 + 0.2, r = k * (i % 2 ? 46 : 120 + 190 * hash(i + 2) ** 2); return [q.x + r * Math.cos(a), q.y - 20 + r * Math.sin(a) * 0.82, 1]; });
    P.fill(star(1), { col: [2.2, 0.6, 0.06], ink: fg, inkW: 7, wob: 0 });
    P.fill(star(0.55), { col: [2.6, 2.3, 1.5], wob: 0 });
    fist(twoTone(P, fg, bg), { x: q.x, y: q.y + 8, k: clamp(q.k * 0.0026, 0.5, 1.3), roll: -0.15, rim: [2.6, 1.6, 0.4] });
    for (let i = 0; i < 26; i++) { const a = hash(i + 610) * 6.283, d = 210 + 360 * hash(i + 611), r = 6 + 34 * hash(i + 612) ** 3, x = q.x + Math.cos(a) * d * 1.35, y = q.y + Math.sin(a) * d * 0.8; P.line([[x - Math.cos(a) * r * 4, y - Math.sin(a) * r * 4], [x, y]], [0, r * 1.5], fg); P.fill(ring(x, y, r * 0.75, 1, 8), { col: fg, wob: 0 }); }
  });
  return { bars: 0.06, bloom: 0.2, grain: 0.02, fringe: 0.03, knee: 1.1 };
}

export function surge(F, t) {
  if (t >= HIT - 1e-6 && t < AFTER - 1e-3) return impact(F, t);
  const v = view(t), o = set(t), s = onStage(F, v, t), after = t >= AFTER - 1e-3, back = t < TURN - 1e-6, cut = s.z - 1.2;
  const sun = sunAt(v, o.c[0], o.c[1]);
  march(F, "BW_SEA", v, o);
  // the light through the gap: shafts thrown from the sun as the sea parts
  const open = smooth(AFTER, 14.3, t) * (back ? 1 : 0);
  if (open > 0) F.sky("BW_RAYS", { t: t * 1.4, a: "#ffc250", b: [sun.x, sun.y, 330, 36], k: 0.55 * open, blend: "add" });
  F.cels((P) => { if (t < 13.75) { const [zf, H] = path(BORE, t); for (let j = 0; j < 9; j++) spray(P, v, t, 12.85 + 0.07 * j, [-10 + 2.5 * j, GY + H * 0.95, zf - 0.6], 26, 6, 1500 + j * 40); }
    crest(P, v, t); torn(P, v, t); spray(P, v, t, HIT, [0.4, 2.7, -0.6], 70, 6.5, 300, s.z); jet(P, v, t); });
  // a dark shape against the light, both edges burning; lighter once the sun is low behind and the water lights him from below
  const shade = back ? 0.82 : mix(0.55, 0.14, smooth(14.95, 15.75, t));
  F.cels((P) => {
    const draw = (Q) => him(Q, t);
    P.fill(ring(640, 700, 220, 0.14, 20), { col: "#050208", a1: 0.8, soft: 14 });
    for (const [dx, dy] of back ? (after ? [[-4, -5], [4, -5]] : [[-5, -4]]) : [[-6, -5], [4, -4]]) P.with((x, y) => [x + dx, y + dy], () => draw(sil(P, [2.0, 0.92, 0.18], 3)));
    draw(night(P, shade));
  }, s);
  march(F, "BW_SEA", v, { ...o, far: Math.max(0.2, cut) });
  F.cels((P) => {
    spray(P, v, t, HIT, [0.4, 2.7, -0.6], 70, 6.5, 300, 0, s.z);
    // the sea breaking on the rock he stands on
    if (after && t < 15.3) for (let j = 0; j < 3; j++) spray(P, v, t, AFTER + 0.24 * j, [j % 2 ? 1.4 : -1.4, -0.1, -0.8], 18, 3.6, 500 + j * 40);
    if (after && t < 14.9) { const [zf, H, , , split] = path(BORE, t); for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) spray(P, v, t, AFTER + 0.17 * j + 0.04 * sd, [sd * (split * 0.6 + 0.8 + 1.4 * j), H * (0.35 + 0.25 * j), zf], 18, 3.4, 700 + j * 30 + sd * 7); }
    // water running off him
    if (!back && t < 15.6) for (let i = 0; i < 18; i++) { const u = (t * (1.6 + hash(i)) + hash(i + 3)) % 1, q = at(v, [(hash(i + 5) - 0.5) * 1.3, mix(0.4 + 1.6 * hash(i + 7), 0, u * u), spot(t)[2] + 0.2]), len = q.k * 0.12 * u + 3; P.line([[q.x, q.y - len], [q.x, q.y]], [0, clamp(q.k * 0.012, 1.2, 4.5) * (1 - ramp(15.0, 15.6, t))], [2.1, 1.9, 1.4]); }
    // the wind of it: flecks ripping past the lens
    const gust = back ? (after ? 0 : smooth(13.2, 13.9, t)) : 0;
    if (gust > 0) for (let i = 0; i < 26; i++) {
      const u = (t * (1.1 + 0.9 * hash(i)) + hash(i + 2)) % 1, an = hash(i + 7) * 6.283, d = 300 + 760 * u * u, len = 8 + 70 * u * u;
      const x = 640 + Math.cos(an) * d * 1.3, y = 330 + Math.sin(an) * d * 0.8;
      P.line([[x, y], [x + Math.cos(an) * len * 1.3, y + Math.sin(an) * len * 0.8]], [0, (1 + 6 * u * u) * gust, 0], [1.8, 1.6, 1.2]);
    }
  });
  roof(F, t);
  curtain(F, t);
  F.sky("EMBERS", { t, a: "#ff6a1c", k: 0.22, blend: "add" });
  const rush = after ? Math.exp(-(t - AFTER) / 0.11) * 0.8 : 0;
  return {
    bars: mix(0.06, 0.1, smooth(15.4, 16.0, t)), bloom: mix(0.55, 0.75, smooth(14.9, 16, t)), knee: 0.95, fringe: 0.012 + 0.022 * rush,
    zoomBlur: 0.05 * rush + 0.03 * Math.sin(Math.PI * ramp(14.55, 14.83, t)), zoomAt: [0.52, 0.5], flash: after && t < AFTER + 0.041 ? 0.08 : 0, flashC: [1, 0.72, 0.3], vig: 0.42,
  };
}

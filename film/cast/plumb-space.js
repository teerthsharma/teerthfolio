// The dividing line as a place: a saddle ridge between the gold basin (right) and the violet one (left), its separatrix glowing
// along the crest. The camera runs toward -z; s = -z is the distance along the ridge. The land is written twice, here and in
// GLSL, so that the drawn things (seal, monster, gems) stand on the same ground the shader paints.
import { glsl } from "../gl.js";
import { smooth } from "../fx.js";

export const SADDLE = 62; // the pass: the ridge's lowest point, where the two flows part
export const CC = (s) => 2.8 * Math.sin(s * 0.06) + 1.1 * (Math.sin(s * 0.135 + 1.7) - Math.sin(1.7));
export const RR = (s) => 9 + 0.7 * Math.sin(s * 0.11) - 3.2 * Math.exp(-(((s - SADDLE) / 17) ** 2)) + 8 * smooth(72, 130, s);
export const ground = (x, s) => RR(s) * Math.exp(-((Math.max(Math.abs(x - CC(s)) - 1, 0) / 7.5) ** 1.35));
// a point s along the ridge, d to the right of the line, h above the crest
export const onRidge = (s, d = 0, h = 0) => [CC(s) + d, RR(s) + h, -s];

// keys: [t, ...values]; a Catmull-Rom through them in real time, held at both ends
export function track(keys, t) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0].slice(1);
  if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let i = 0;
  while (keys[i + 1][0] < t) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(n - 1, i + 2)], D = k2[0] - k1[0], u = (t - k1[0]) / D, u2 = u * u, u3 = u2 * u;
  return k1.slice(1).map((v, j) => {
    const q = j + 1, m1 = ((k2[q] - k0[q]) / (k2[0] - k0[0])) * D, m2 = ((k3[q] - k1[q]) / (k3[0] - k1[0])) * D;
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * k2[q] + (u3 - u2) * m2;
  });
}

// is a point of the world hidden from the eye by the land
export function hidden(eye, p) {
  for (let i = 1; i < 28; i++) {
    const u = (i / 28) ** 1.3, x = eye[0] + (p[0] - eye[0]) * u, y = eye[1] + (p[1] - eye[1]) * u, z = eye[2] + (p[2] - eye[2]) * u;
    if (y < ground(x, -z) - 0.25) return true;
  }
  return false;
}

// uA: seconds since the cut, how far the light has run along the line (s), line heat, seconds of gem roll
// uB: sun direction x, y; time run backwards 0..1; arches 0..1
// uD: the chasm's half width (m), how far from the saddle it has opened (m), its pillars of light 0..1, seen from on high 0..1
export const RIDGE = glsl`
#define STEPS 230
int gM; float gSide;
float CC(float s) { return 2.8 * sin(s * .06) + 1.1 * (sin(s * .135 + 1.7) - .99166); }
float RR(float s) { float q = (s - 62.) / 17.; return 9. + .7 * sin(s * .11) - 3.2 * exp(-q * q) + 8. * smoothstep(72., 130., s); }
// the gullies are flow lines: they leave the crest and bend toward the saddle
float phase(float a, float s) { return s + a * .45 + a * a * .03 * clamp((s - 62.) / 18., -1., 1.); }
float ground(float x, float s) {
  float a = abs(x - CC(s)), h = RR(s) * exp(-pow(max(a - 1., 0.) / 7.5, 1.35));
  float rib = abs(sin(phase(a, s) * 1.2));
  h -= .8 * smoothstep(1.5, 3.6, a) * (1. - smoothstep(10., 17., a)) * (1. - rib);
  h += smoothstep(9., 18., a) * (noise(vec2(x, s) * .17) * 1.4 - .3);
  float far = smoothstep(34., 80., a + max(s - 150., 0.) * 2.) * smoothstep(14., 44., a);
  if (far > 0.) { float m = 1. - abs(noise(vec2(x * .045 + 3., s * .045)) * 2. - 1.); h += far * 24. * m * m * m; }
  return h;
}
// ruined arches straddling the line
float arches(vec3 p, float s) {
  float out_ = max(4. - s, s - 43.);
  if (out_ > 1. || uB.w < .5) return max(out_, 0.) + 4.;
  if (p.y > 40.) return p.y - 34.;
  float k = clamp(floor((s - 9.) / 9.5 + .5), 0., 3.), sc = 9. + 9.5 * k;
  float dd = (p.x - CC(sc)) / 1.45, y = (p.y - RR(sc)) / 1.45, z = (s - sc) / 1.45, ax = abs(dd) - 3.1;
  float d = box(vec3(ax, y - .6, z), vec3(.4, 4.3, .46), .06);
  d = min(d, box(vec3(ax, y - 5., z), vec3(.62, .24, .68), .05));
  d = min(d, box(vec3(ax, y - .15, z), vec3(.66, .32, .72), .05));
  d = min(d, box(vec3(ax, y - 2.6, z), vec3(.47, .09, .53), .02));
  vec2 q = vec2(length(vec2(dd, y - 5.)) - 3.1, z);
  float ring = max(max(abs(q.x) - .42, abs(q.y) - .4), 5.1 - y);
  ring = max(ring, -(abs(fract(atan(y - 5., dd) * 3.5) - .5) * 3.1 / 3.5 - .03 - step(.0, q.x) * .0 + max(0., .3 - abs(q.x)) * 9.));
  if (k == 1.) ring = max(ring, -dd - .2 - .5 * sin(y * 7.));
  if (k == 3.) ring = max(ring, dd - .9 - .4 * sin(y * 9.));
  d = min(d, ring);
  if (k != 1. && k != 3.) d = min(d, box(vec3(dd, y - 8.45, z), vec3(.36, .55, .52), .08));
  return d * 1.45;
}
// broken columns standing in the two basins, to nothing
float pillars(vec3 p, float d, float s) {
  if (p.y > 40.) return p.y - 34.;
  if (distance(p.xz, uEye.xz) > 150.) return 12.;
  if (abs(d) < 9.) return 11. - abs(d);
  vec2 cell = vec2(7.5, 8.), q = vec2(d, s), id = floor(q / cell);
  vec2 r = hash2(id + 17.);
  vec2 e = cell * .5 - abs(q - (id + .5) * cell);
  float border = max(min(e.x, e.y), 0.) + 1.4;
  if (r.x > .68 || abs((id.x + .5) * cell.x) < 11.) return border;
  vec2 c = (id + .5 + (hash2(id + 5.) - .5) * .35) * cell;
  float hgt = 1.8 + 10. * r.y * r.y, xc = CC(c.y) + c.x;
  vec3 l = vec3(p.x - xc, 0., s - c.y);
  if (dot(l.xz, l.xz) > 36.) return min(border, length(l.xz) - 4.5);
  float gy = ground(xc, c.y);
  l.y = p.y - gy;
  if (r.x < .12) { // one that has fallen
    l.xz = rot(r.x * 50.) * l.xz; l.y -= .55;
    float lie = max(length(l.yz) - .7, abs(l.x) - 3.2);
    lie = max(lie, -(abs(fract(l.x * .7) - .5) / .7 - .05));
    return min(lie * .9, border);
  }
  float ang = atan(l.z, l.x), rr = length(l.xz), rad = .62 - .05 * abs(sin(ang * 8.));
  float shaft = max(rr - rad, max(-l.y - 1., (l.y - hgt + (l.x * .8 + .25 * sin(l.z * 9.)) * step(.35, r.y)) * .75));
  float b = min(shaft * .9, box(l - vec3(0, .2, 0), vec3(.9, .35, .9), .06));
  if (r.y <= .35) b = min(b, box(l - vec3(0, hgt + .15, 0), vec3(.95, .26, .95), .05));
  return min(b, border);
}
// crystals that have taken their side, rolling down the flow
float gemsOn(vec3 p, float d, float s, float g) {
  float a = abs(d);
  if (p.y - g > 1.5) return p.y - g + .5;
  if (a < 1. || a > 20. || distance(p, uEye) > 55.) return 2.5;
  const float cs = 2.3;
  float flow = uA.w * 3.6;
  vec2 q = vec2(a - flow, s), id = floor(q / cs), key = id + 31. * step(d, 0.);
  vec3 r = vec3(hash(key), hash(key * 1.7 + 3.), hash(key * 2.3 + 9.));
  float ac = (id.x + .5) * cs + (r.y - .5) * .9 + flow, sc = (id.y + .5) * cs + (r.z - .5) * .9;
  vec2 e = cs * .5 - abs(q - (id + .5) * cs);
  float border = max(min(e.x, e.y), 0.) + .3, rad = (.2 + .22 * r.z * r.z) * smoothstep(1.9, 3.2, ac) * (1. - smoothstep(15., 18., ac));
  if (r.x > .5 || rad < .02) return border;
  float xc = CC(sc) + sign(d) * ac;
  vec3 l = p - vec3(xc, ground(xc, sc) + rad * .9, -sc);
  l.xy = rot(sign(d) * flow * 2.2 + r.y * 9.) * l.xy;
  return min((abs(l.x) + abs(l.y) * .62 + abs(l.z) - rad) * .55, border);
}
// the cut opens the ridge along its own line, from the saddle outward, and the two lands slide apart
float gapAt(float s) { return uD.x <= 0. ? 0. : uD.x * smoothstep(uD.y, uD.y - 14., abs(s - 62.)) * (.6 + .55 * noise(vec2(s * .22, 3.7)) + .3 * noise(vec2(s * .9, 9.1))); }
// pieces of the ridge lifting out of the light
float rubble(vec3 p, float d, float s, float gap) {
  if (gap < .15 || abs(d) > 14. || p.y > 40. || distance(p, uEye) > 80.) return 3.;
  float id = floor(s / 2.6), z = s - (id + .5) * 2.6;
  vec3 r = vec3(hash(vec2(id, 2.)), hash(vec2(id, 5.)), hash(vec2(id, 9.)));
  float rad = (.25 + .75 * r.z * r.z) * min(gap, 2.2) / 2.2;
  vec3 l = vec3(d - (r.y - .5) * 2.6 * gap, p.y - (RR(s) - 6. + uA.x * (4. + 12. * r.x)), z);
  l.xy = rot(uA.x * (2. + 3. * r.x) + r.y * 6.) * l.xy; l.yz = rot(r.z * 6.) * l.yz;
  return min((abs(l.x) + abs(l.y) * .7 + abs(l.z) - rad) * .55, 1.7 - abs(z));
}
float map(vec3 p) {
  float s = -p.z, d = p.x - CC(s), gap = gapAt(s);
  float slid = sign(d) * min(abs(d), gap), da = d - slid;
  vec3 q = vec3(p.x - slid, p.y, p.z);
  float g = ground(q.x, s), t = (p.y - g) * .5, o;
  gM = 0; gSide = step(0., d);
  if (gap > .01) t = max(t, (gap - abs(d)) * .7);
  o = max(arches(q, s), gap - abs(d)); if (o < t) { t = o; gM = 1; }
  o = pillars(q, da, s); if (o < t) { t = o; gM = 2; }
  o = max(gemsOn(q, da, s, g), gap - abs(d)); if (o < t) { t = o; gM = 3; }
  if (gap > .01) {
    o = max(p.y - (RR(s) - 15.), abs(d) - gap - 1.); if (o < t) { t = o; gM = 4; }
    o = rubble(p, d, s, gap); if (o < t) { t = o; gM = 5; }
  }
  return t;
}
const vec3 KEY = vec3(.74, .56, -.37), INKC = vec3(.05, .015, .1);
vec3 sunDir() { return normalize(vec3(uB.x, uB.y, -1.)); }
// the sky: violet over the violet land, gold over the gold, the zero's rings turning the wrong way round the sun
vec3 sky(vec3 rd) {
  float e = rd.y, side = smoothstep(-.42, .42, rd.x - sunDir().x);
  vec3 S = sunDir(), low = mix(vec3(.95, .34, .84), vec3(1., .84, .3), side), mid = mix(vec3(.24, .05, .55), vec3(.78, .14, .34), side), top = mix(vec3(.035, .008, .15), vec3(.13, .015, .25), side);
  float n = fbm(vec2(atan(rd.x, -rd.z) * 5., e * 22.) + vec2(uT * .06, 0.));
  float ee = e + .05 * (n - .5);
  vec3 c = mix(low, mid, smoothstep(.07, .1, ee));
  c = mix(c, mid * .55 + top * .45, smoothstep(.15, .17, ee));
  c = mix(c, top, smoothstep(.25, .3, ee));
  float ang = acos(clamp(dot(rd, S), -1., 1.));
  vec3 w = normalize(cross(S, vec3(0, 1, 0))), v = cross(w, S);
  float az = atan(dot(rd, v), dot(rd, w));
  float rays = smoothstep(.1, .3, sin(az * 22. + uT * .4 + 2. * noise(vec2(az * 6., 1.))));
  c = mix(c, c * 1.22 + vec3(.1, .05, .03), rays * smoothstep(.95, .1, ang) * .6);
  float ring = smoothstep(.9, .99, sin(ang * 46. + uT * 15.)) * smoothstep(.14, .24, ang) * smoothstep(.62, .3, ang);
  float tick = smoothstep(.5, .8, sin(az * 60. + uT * 5.)) * step(abs(ang - .36), .016);
  c += vec3(1., .8, .3) * (ring * .5 + tick * .8) * uB.z;
  c = mix(c, vec3(1., .92, .55), smoothstep(.2, .02, ang) * (.85 - .55 * uD.w));
  c += vec3(1.2, .8, .35) * exp(-ang * 9.) * (.7 - .5 * uD.w);
  // flat-bottomed clouds, two tones
  vec2 cp = vec2(atan(rd.x, -rd.z) * 2.4 + uT * .03, e * 13.);
  float cl = fbm(cp * vec2(1., 1.5) + 7.) + .25 * noise(cp * 5.);
  float band = smoothstep(.02, .07, e) * smoothstep(.34, .2, e);
  c = mix(c, mix(vec3(.2, .03, .38), vec3(.62, .1, .34), side), step(.74, cl) * band);
  c = mix(c, mix(vec3(1., .5, .9), vec3(1., .86, .42), side), step(.74, cl) * step(fbm(cp * vec2(1., 1.5) + 7. + vec2(0., .22)) + .25 * noise(cp * 5. + vec2(0., 1.1)), .74) * band);
  vec2 sq = vec2(atan(rd.x, -rd.z), e) * 46., si = floor(sq), so = fract(sq) - .5 - (hash2(si) - .5) * .6;
  float star = step(.93, hash(si + 9.)) * smoothstep(.09, .04, abs(so.x * so.y) * 6. + length(so) * .35) * smoothstep(.24, .4, e);
  c += star * vec3(.9, .8, 1.);
  // the sky opens too: one ring of cloud driven outward, high over the saddle
  if (uA.x > 0. && rd.y > .012) {
    vec3 h = uEye + rd * ((uEye.y + 26. - uEye.y) / rd.y);
    float r = length(h.xz - vec2(CC(62.), -62.)), R = 14. + 150. * (1. - exp(-uA.x * 1.6));
    float rough = fbm(h.xz * .045), x = (r - R) / (5. + R * .09) + (rough - .5) * 2.2, fade = smoothstep(.012, .06, rd.y) * smoothstep(420., 180., r);
    c = mix(c, top * .7 + star * vec3(1.), smoothstep(0., -.8, x) * .65 * fade);
    c = mix(c, mix(vec3(1., .45, .85), vec3(1., .8, .36), side), step(abs(x), .55) * fade);
    c = mix(c, vec3(1.7, 1.55, 1.1), step(abs(x - .42), .14) * fade);
  }
  return c;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p);
  int m = gM; float side = gSide;
  float s = -p.z, d = p.x - CC(s), gap = gapAt(s), a = max(abs(d) - gap, 0.);
  vec3 L = normalize(KEY);
  float sun = lit(p, n, L), fill = step(.25, dot(n, normalize(vec3(-.5, .75, .45))));
  float ink = clamp(1.25 - t / 70., .15, 1.);
  float brush = noise(vec2(phase(a, s) * 7., a * .7 + p.y * .6)), grain = noise(p.xz * 9. + p.y * 5.);
  float hatch = step(.62, fract((p.x * .8 + p.y * 1.5 - p.z * .9) * 3.2)) * smoothstep(34., 12., t);
  vec3 c;
  if (gap > .01 && (m == 4 || m == 0 && abs(d) < gap + .15 && p.y < RR(s) - .25)) { // inside the cut: torn strata, then the light itself
    float down = RR(s) - p.y, f = fbm(vec2(s * .3, p.y * .55 - uT * 7.));
    float bed = p.y * .75 + noise(vec2(s * .35, p.y * .2)) * 1.6, fr = fract(bed), tone = step(.5, hash(vec2(floor(bed), 3.)));
    vec3 rock = side > .5 ? mix(vec3(.42, .09, .14), vec3(.88, .36, .07), tone) : mix(vec3(.1, .025, .3), vec3(.36, .12, .68), tone);
    rock = mix(rock, vec3(.05, .012, .1), step(fr, .12));
    rock = mix(rock, side > .5 ? vec3(1.3, .9, .3) : vec3(.95, .45, 1.4), step(.9, fr));
    float heat = down / 15. + (f - .5) * .55;
    vec3 hot = mix(vec3(1.35, .12, .58), vec3(2.3, 1.9, .8), step(.78, heat));
    if (m == 4) { float v = noise(vec2(d * .75, s * .09 - uT * 5.)); hot = v > .7 ? vec3(2.4, 2.1, 1.1) : v > .52 ? vec3(1.5, .2, .66) : vec3(.34, .02, .38); }
    return vec4(m == 4 || heat > .55 ? hot : rock, ink * .8 * step(heat, .55));
  }
  if (m == 5) { // a torn piece: lit hot from below
    vec3 c = side > .5 ? (sun > .5 ? vec3(1., .72, .2) : vec3(.45, .1, .18)) : (sun > .5 ? vec3(.55, .3, .92) : vec3(.12, .03, .34));
    return vec4(mix(c, vec3(2.2, 1.6, .6), step(.3, -n.y)), ink);
  }
  if (m == 3) { // gems: lime on violet ground, violet on gold
    vec3 lite = side > .5 ? vec3(.62, .36, 1.) : vec3(.9, 1., .34), dark = side > .5 ? vec3(.2, .05, .5) : vec3(.36, .6, .06);
    float f = step(.15, dot(n, L)) * .6 + .4 * fill;
    c = mix(dark, lite, step(.35, f));
    if (dot(reflect(rd, n), L) > .86) c = vec3(1.9, 1.85, 1.5);
    return vec4(c, ink * .9);
  }
  if (m == 1 || m == 2) { // the old stone of the arena, violet on one side and gold on the other
    vec3 lite = side > .5 ? vec3(1., .78, .26) : vec3(.55, .32, .9), mid = side > .5 ? vec3(.82, .4, .1) : vec3(.29, .12, .63), dark = side > .5 ? vec3(.42, .1, .16) : vec3(.11, .03, .32);
    c = sun > .5 ? lite : fill > .5 ? mid : dark;
    float fade = smoothstep(60., 14., t), course = floor(p.y / .62), u = (abs(n.x) > abs(n.z) ? p.z : p.x) + .5 * mod(course, 2.);
    float tone = hash(vec2(course, floor(u / 1.05))), joint = max(1. - smoothstep(.035, .06, fract(p.y / .62) * .62), 1. - smoothstep(.03, .05, fract(u / 1.05) * 1.05));
    if (m == 2) joint *= 1. - step(.5, tone);
    c = mix(c, sun > .5 ? mid : dark, step(.66, tone) * .75 * fade);
    c = mix(c, lite, step(tone, .14) * fill * .7 * fade);
    float chip = step(.67, noise(p.xy * 4.3 + p.z * 3.1));
    c = mix(c, dark * .7, chip * .5 * fade);
    c = mix(c, INKC, joint * fade * .85);
    // the line lights the faces turned to it
    float near = exp(-max(length(vec2(d, p.y - RR(s))) - 1.5, 0.) * .45);
    c *= mix(.42, 1., smoothstep(2.5, 9., t));
    c += vec3(.75, .46, .08) * near * step(.1, dot(n, vec3(-sign(d), -.25, 0.))) * uA.z;
    return vec4(c, ink);
  }
  // the land
  vec3 lite = side > .5 ? vec3(1., .76, .14) : vec3(.43, .18, .8), mid = side > .5 ? vec3(.9, .42, .07) : vec3(.23, .07, .56), dark = side > .5 ? vec3(.53, .12, .16) : vec3(.085, .018, .27);
  c = sun > .5 ? lite : fill > .5 ? mid : dark;
  c = mix(c, sun > .5 ? mid : dark, step(.66, brush) * smoothstep(55., 10., t) * .75);
  c = mix(c, lite, step(brush, .2) * sun * .0 + step(brush, .17) * fill * smoothstep(40., 10., t) * .6);
  c *= .93 + .12 * step(.55, grain) * smoothstep(30., 6., t);
  c = mix(c, dark * .5, hatch * (1. - sun) * (1. - fill) * .7);
  // contour lines: the saddle's own hyperbolas
  float cw = .022 + t * mix(.0016, .0022, uD.w), hh = fract(p.y / 1.15);
  float contour = (1. - smoothstep(cw, cw * 1.8, min(hh, 1. - hh) * 1.15)) * step(1.25, a) * smoothstep(mix(120., 210., uD.w), mix(40., 80., uD.w), t) * step(.6, p.y);
  c = mix(c, side > .5 ? vec3(1., .93, .6) : vec3(.86, .55, 1.), contour * (.75 + .25 * uD.w));
  if (a > 2.6) {
    float lane = phase(a, s) * .46 + .4 * sin(a * .11), id = floor(lane), h = hash(vec2(id, side));
    float wire = 1. - smoothstep(.025 + t * .0006, .05 + t * .0012, abs(fract(lane) - .5));
    float run_ = smoothstep(.55, .95, fract(a * .085 - uT * (1.1 + h * .7) + h * 7.));
    // from on high the whole flow shows: every line leaving the ridge for its own side
    c = mix(c, side > .5 ? vec3(1.5, 1.25, .6) : vec3(.95, .5, 1.5), wire * max(run_, .4 * uD.w) * smoothstep(2.6, 5., a) * step(.35 - .2 * uD.w, h));
  }
  if (p.y < 1.4 && a > 12.) c = mix(c, dark * .75, step(.6, fbm(p.xz * .11)) * .85);
  // the crest is paved: slabs that go by underfoot
  if (a < 2.4) {
    float row = floor(s / 1.7), lane = a / 1.15 + .5 * mod(row, 2.);
    vec2 slab = vec2(fract(s / 1.7) * 1.7, fract(lane) * 1.15);
    float joint = max(1. - smoothstep(.03, .05 + t * .002, slab.x), (1. - smoothstep(.025, .045 + t * .002, slab.y)) * step(.6, a)) * smoothstep(70., 30., t);
    float tone = hash(vec2(row, floor(lane) + 9. * side));
    vec3 stone = sun > .5 ? (side > .5 ? mix(lite, mid, step(.55, tone) * .7) : mix(lite, mid, step(.45, tone))) : mid;
    c = mix(c, stone, smoothstep(2.4, 2.1, a));
    float crack = 1. - smoothstep(.006, .016, abs(noise(p.xz * 1.7 + tone * 20.) - .5));
    c = mix(c, dark * .55, crack * step(.6, noise(p.xz * .7)) * smoothstep(30., 10., t));
    c = mix(c, dark * .35, joint);
  }
  // the band of rounding, hatched, and the line itself
  float run = smoothstep(uA.y, uA.y - 2.5, s), head = exp(-abs(s - uA.y) * .5) * step(s, uA.y + 1.);
  if (a < .75) {
    float stripe = step(.62, fract((s + a * 1.6) * 1.35));
    vec3 band = mix(vec3(.1, .015, .2), vec3(.62, .05, .46), stripe);
    c = mix(c, band, smoothstep(.72, .68, a) * run);
    c = mix(c, vec3(1., .3, .7), (1. - smoothstep(.02 + t * .0006, .04 + t * .0012, abs(a - .72))) * run);
  }
  float w = .07 + t * .0019;
  // dashes of light racing up the line
  float dash = smoothstep(.55, .95, fract((s - uT * 34.) / 7.)) * step(s, uA.y);
  c = mix(c, INKC, (1. - smoothstep(w * 2.1, w * 2.6, a)) * run);
  c = mix(c, vec3(2.3, 2., .95), (1. - smoothstep(w, w * 1.35, a)) * run);
  c += vec3(1., .6, .12) * exp(-a / (.42 + t * .004 + dash * .5)) * (.55 + .9 * dash) * run * uA.z;
  c += vec3(1.6, 1.1, .45) * head * exp(-a * 1.3) * uA.z;
  if (gap > .3) c = mix(c, vec3(2.3, 1.9, .85), step(abs(d) - gap, .3 + t * .002));
  return vec4(c, ink);
}
// pillars of light standing in the cut, one enormous at the saddle: hard cel cores, a flat band, a little glow. Premultiplied.
vec4 beams(vec3 rd, float t) {
  vec4 acc = vec4(0);
  vec2 e = uEye.xz, r = rd.xz; float rr = max(dot(r, r), 1e-4);
  for (int k = -6; k <= 10; k++) {
    float fk = float(k), h1 = hash(vec2(fk, 11.)), sk = 62. + fk * 6.4 + (k == 0 ? 0. : (h1 - .5) * 4.);
    float on_ = clamp((uD.y - abs(sk - 62.)) / 9., 0., 1.);
    if (on_ <= 0. || (k & 1) != 0) continue;
    vec2 B = vec2(CC(sk), -sk);
    float tk = dot(B - e, r) / rr;
    if (tk < 1. || tk > t + 2.) continue;
    vec2 off_ = e + r * tk - B;
    float y = uEye.y + rd.y * tk - RR(sk), H = k == 0 ? 600. : (4. + 24. * h1 * h1) * on_;
    float fall = smoothstep(-13., -4., y) * smoothstep(H, H * .3, y);
    if (fall <= 0.) continue;
    float w = (k == 0 ? .52 : .07 + .2 * hash(vec2(fk, 4.))) * uD.z;
    float off = length(off_) * (.8 + .45 * noise(vec2(fk * 3.7, y * .16 - uT * 11.)));
    float core = smoothstep(w * 1.05, w * .85, off), mid = smoothstep(w * 2.3, w * 2.05, off);
    float al = max(core, max(mid * .85, step(off, w * 3.6) * .24)) * step(.35, fall);
    vec3 tint = off_.x > 0. ? vec3(1.6, 1.05, .25) : vec3(1.35, .3, 1.);
    vec3 bc = mix(tint, vec3(2.3, 2.15, 1.55), core);
    acc = acc * (1. - al) + vec4(bc, 1.) * al;
  }
  return acc;
}
vec4 air(vec3 rd, float t) {
  vec3 col; float f;
  if (t >= 1e4) { col = sky(rd); f = 1.; }
  else {
    // air between the ranks of things, in steps
    f = 1. - exp(-max(t - 22., 0.) / mix(130., 290., uD.w));
    f = min(mix(f, floor(f * 7. + .5) / 7., .7), .93);
    float side = smoothstep(-.3, .3, rd.x - sunDir().x);
    col = mix(vec3(.27, .05, .54), vec3(.72, .2, .24), side);
    col = mix(col, vec3(1., .6, .42), pow(max(dot(rd, sunDir()), 0.), 16.) * .6 * (1. - .6 * uD.w));
  }
  if (uD.z <= 0.) return vec4(col, f);
  vec4 b = beams(rd, t);
  float al = 1. - (1. - f) * (1. - b.a);
  return vec4((col * f * (1. - b.a) + b.rgb) / max(al, 1e-4), al);
}`;

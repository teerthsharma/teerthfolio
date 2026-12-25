// The air of the six-eyes film, each a full-frame shader: the city at night, the void with its hole, the flood of all things known at once,
// the two orbs and the violet one they make.
import { glsl } from "../gl.js";

// a crescent of city under a huge moon. uB: moon x, y, radius, how far the violet hole through the street has opened (0 none, 1 done); uA: the light's colour, strength
const CITY = glsl`
float tower(vec2 p, float w, float base, float s, out vec2 c) {
  float i = floor(p.x / w); c = vec2(i, s); float h = base * (.35 + .9 * hash(vec2(i, s)) * hash(vec2(i + 3., s))), gap = .06 + .1 * hash(vec2(i, s + 4.)), u = fract(p.x / w);
  return p.y < h && u > gap && u < 1. - gap ? h - p.y : -1.;
}
void main() {
  vec2 p = sheet(), m = p - uB.xy; float r = length(m), y = p.y / 720.;
  vec3 c = mix(vec3(.012, .02, .075), vec3(.05, .13, .42), smoothstep(0., .9, y));
  vec2 q = p * vec2(.0024, .006) + vec2(uT * .03, 0); float cl = fbm(q + .8 * fbm(q * 2.1 + 4.));
  float lit = exp(-r / 330.);
  c += vec3(.16, .3, .75) * smoothstep(.42, .75, cl) * (.25 + 1.4 * lit) + vec3(.2, .4, .9) * lit * .55;
  c += vec3(1.2) * smoothstep(.985, 1., hash(floor(p / 3.))) * step(y, .55) * (1. - smoothstep(.4, .6, cl)) * .7;
  float disc = smoothstep(uB.z + 1.5, uB.z - 1.5, r), sea = fbm(m * .013 + 7.);
  c = mix(c, mix(vec3(1.25, 1.42, 1.65), vec3(.72, .9, 1.3), smoothstep(.42, .6, sea)), disc);
  c = mix(c, c * .45 + vec3(.05, .1, .3), disc * smoothstep(.55, .62, cl) * .8);
  if (uB.w > 0.) { float h = length(p - vec2(640, 520)); c += uB.w * (vec3(.5, .12, .95) * smoothstep(330., 60., h) * .55 + vec3(1.3, .7, 1.9) * exp(-abs(p.y - 560.) / 30.) * exp(-abs(p.x - 640.) / 170.)); }
  for (int L = 0; L < 4; L++) {
    float f = float(L), w = 46. + 34. * f; vec2 g = vec2(p.x + 900. + f * 217. + uT * (1. + 3. * f), 720. - p.y), id; float d = tower(g, w, 250. + 95. * f, f * 11. + 1., id);
    float bite = 1e4; if (uB.w > 0.) { vec2 h = p - vec2(640, 520); bite = length(h) - uB.w * (150. + 62. * f) - 16. * (noise(vec2(atan(h.y, h.x) * 9., f * 5.)) - .5); if (bite < 0.) continue; }
    if (d < 0.) continue;
    vec3 b = mix(vec3(.035, .06, .2), vec3(.008, .012, .045), f / 3.) + vec3(.03, .06, .18) * exp(-g.y / 130.) * (1.6 - .4 * f);
    vec2 e = vec2(fract(g.x / w) * w, d), k = vec2(9., 13.), wi = floor(e / k), wf = fract(e / k);
    float on = step(.66, hash(wi + id * 7.3)) * step(.22, wf.x) * step(wf.x, .8) * step(.25, wf.y) * step(wf.y, .72) * step(10., d);
    vec3 lamp = mix(vec3(1.35, .85, .38), vec3(.5, .95, 1.4), step(.7, hash(wi + id)));
    b += lamp * on * (.3 + .3 * f) + uA.rgb * uA.a * smoothstep(9., 0., d) * .5;
    b += vec3(.35, .55, 1.) * step(d, 2.2) * lit * 1.2;
    b += vec3(1.5, .45, 2.4) * (exp(-bite / 7.) * 1.3 + exp(-bite / 60.) * .4);
    c = b;
  }
  c = mix(c, c + uA.rgb * uA.a * .4 * smoothstep(.2, 1., y), 1.);
  o = vec4(c * (.9 + .2 * fbm(p * vec2(.3, .05))), 1);
}`;

// the hole: black, a ring of cloud drawn round it, a wide white band with a rainbow in its edge, smoke torn off to the right. uB: x, y, radius, open
const VOID = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) / uB.z; float r = length(d), a = atan(d.y, d.x), sw = a + 1.9 / (r + .35) - uT * .22;
  vec2 rim = vec2(cos(sw), sin(sw));
  vec3 c = vec3(.006, .008, .026);
  // smoke of the far field, blue and violet, thicker on the right
  vec2 q = d * vec2(.55, .9); float w = fbm(q + vec2(uT * .05, 0)), s = fbm(q * 1.7 + 2.4 * w + 3.);
  float side = smoothstep(-.6, 2.6, d.x);
  c += mix(vec3(.05, .07, .3), vec3(.42, .3, .8), smoothstep(.45, .75, s)) * smoothstep(.42, .78, s) * (.35 + 1.5 * side);
  c += vec3(.55, .78, 1.05) * pow(smoothstep(.55, .85, fbm(q * vec2(2.2, 3.4) + 3. * w)), 1.5) * side * 1.3;
  vec2 st = floor(p / 4.); float h = hash(st); c += vec3(.8, .9, 1.2) * smoothstep(.994, 1., h) * (.5 + .5 * sin(uT * 3. + h * 90.));
  // the inner cloud, combed round the hole
  float comb = fbm(rim * 3.2 + vec2(r * 3.4, 0)) * .6 + fbm(vec2(sw * 9., r * 2.6)) * .4, inner = smoothstep(.98, 1.1, r) * smoothstep(1.95, 1.05, r + .55 * (comb - .5));
  c = mix(c, mix(vec3(.12, .13, .38), vec3(.92, .95, 1.2), smoothstep(.38, .72, comb)), inner * (.35 + .75 * comb));
  // the band: hot and white, split into colour at both edges, opening into a tail
  float R = 2.02 + .2 * sin(a * 1. - .7) + .1 * (noise(rim * 2.) - .5), y = r - R, wd = .2 + .13 * sin(a + .4);
  vec3 band = vec3(exp(-pow((y - .05) / wd, 2.)), exp(-pow(y / wd, 2.)), exp(-pow((y + .06) / wd, 2.)));
  float fil = .55 + .75 * fbm(vec2(sw * 2.2, y * 16.)); c += band * vec3(1.15, 1.1, 1.25) * fil * (.75 + .5 * sin(a * 1. + 2.4));
  c += vec3(1.5) * exp(-pow((y + .03 * sin(a * 3.)) / .035, 2.)) * fil;
  c += vec3(.22, .3, .8) * exp(-abs(y) * 2.2) * .5;
  c = mix(vec3(.001, .001, .004), c, smoothstep(.985, 1.012, r));
  c += vec3(.8, .9, 1.4) * exp(-abs(r - 1.) * 60.) * .5;
  o = vec4(c * uB.w, 1);
}`;

// everything at once: thin lines of light out of one point, with specks, rings and signs carried on them. uB: x, y, speed, how much; uA tints it
const FLOOD = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d) + 1., a = atan(d.y, d.x), z = log(r);
  vec3 c = mix(vec3(.004, .006, .025), vec3(.03, .035, .15), smoothstep(.3, .8, fbm(vec2(cos(a), sin(a)) * 3. + z - uT * .4)));
  for (int L = 0; L < 5; L++) {
    float f = float(L), n = 90. + 70. * f, i = floor((a + 3.1416) / 6.2832 * n), h = hash(vec2(i, f + 2.)), u = fract((a + 3.1416) / 6.2832 * n) - .5;
    float v = z * (1.1 + .3 * f) - uT * uB.z * (.7 + h) + h * 19., cell = floor(v), e = fract(v), k = hash(vec2(i + 7., cell + f * 31.)); if (k > .3 + .34 * uB.w) continue;
    float px = abs(u) * 6.2832 / n * r, tail = smoothstep(0., .9, e) * smoothstep(1., .93, e), wd = (.8 + 2.4 * h) * (.35 + r / 520.);
    vec3 col = mix(vec3(.55, .85, 1.5), mix(vec3(1.5), vec3(1.2, .6, 1.6), step(.8, h)), step(.45, h));
    c += col * smoothstep(wd, wd * .2, px) * tail * (.4 + uB.w);
    c += col * 1.6 * smoothstep(wd * 2.6, wd * .6, length(vec2(px, (e - .92) * r * .7)));
  }
  // rings of signs, turning against each other
  for (int L = 0; L < 4; L++) {
    float f = float(L), R = 150. * exp(fract(f / 4. + uT * .1 * uB.z) * 2.3), g = R * .11, y = (r - R) / g; if (abs(y) > 1.) continue;
    float n = 40., x = (a + uT * (mod(f, 2.) * 2. - 1.) * .35) / 6.2832 * n, i = floor(x); vec2 q = vec2(fract(x), y * .5 + .5);
    vec2 s = floor(q * vec2(4., 5.)); float on = step(.48, hash(s + vec2(i * 7. + f, 3.))) * step(.12, fract(q.x * 4.)) * step(.12, fract(q.y * 5.)) * step(.5, s.x) * step(.4, s.y);
    c += vec3(.5, .8, 1.5) * on * uB.w * .55 * smoothstep(60., 260., R);
  }
  c += uA.rgb * uA.a * exp(-r / 300.);
  o = vec4(c, 1);
}`;

// two orbs added over the picture. uB: the blue at xy, the red at zw; uK radius; uA.a how hard they pull at each other
const ORBS = glsl`
vec3 orb(vec2 p, vec2 c, vec3 lo, vec3 hi, float s) {
  vec2 d = (p - c) / uK; float r = length(d), a = atan(d.y, d.x) + s * (2.4 / (r + .3) + uT * 6.);
  float arm = smoothstep(.52, .68, fbm(vec2(cos(a), sin(a)) * 1.6 + vec2(r * 2.5 - uT * s * 2., s * 4.)));
  vec3 q = hi * smoothstep(.62, .3, r) + lo * exp(-max(r - .5, 0.) * 3.2) * .8;
  q += (hi * .5 + lo) * arm * smoothstep(2.4, .7, r) * smoothstep(.3, .8, r);
  float ray = abs(noise(vec2(a * 7., floor(uT * 24.))) - .5); q += hi * smoothstep(.06, 0., ray) * exp(-r * 1.3) * .8;
  return q;
}
void main() {
  vec2 p = sheet(); vec3 c = orb(p, uB.xy, vec3(.03, .3, 1.5), vec3(.9, 1.8, 2.6), 1.) + orb(p, uB.zw, vec3(1.5, .05, .08), vec3(2.6, .9, .7), -1.);
  vec2 e = uB.zw - uB.xy, w = p - uB.xy; float l = dot(e, e), u = clamp(dot(w, e) / l, 0., 1.), y = length(w - e * u);
  y = abs((w.x * e.y - w.y * e.x) / sqrt(l) + 70. * (fbm(vec2(u * 7., floor(uT * 24.) * 3.1)) - .5) * 4. * u * (1. - u));
  c += mix(vec3(.5, .9, 2.4), vec3(2.4, .5, .6), u) * uA.a * step(.001, u) * step(u, .999) * (2.6 / (y + 1.6) + .7 * exp(-y / 16.));
  o = vec4(c, 0);
}`;

// the violet one, over the picture: a dark heart, a skin that boils white, torn light round it. uB: x, y, radius, its light on the air
const VIOLET = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) / uB.z; float r = length(d), a = atan(d.y, d.x), t = uT;
  float sw = a + 1.4 / (r + .25) - t * 3.; vec2 n = vec2(cos(sw), sin(sw));
  float b = fbm(n * 2.2 + vec2(r * 2.8 + t, -t * .7)), v = ridge(n * 1.7 + r * 1.6 - t * .8), edge = 1. + .05 * (fbm(n * 5. + t * 3.) - .5);
  float in_ = smoothstep(edge, edge - .02, r);
  vec3 c = mix(vec3(.09, .0, .2), vec3(.62, .08, 1.3), smoothstep(.3, .75, b)); c = mix(c, vec3(1.7, .55, 2.6), smoothstep(.62, .85, v));
  c = mix(c, vec3(2.4, 1.9, 2.9), smoothstep(.74, .985, r + .1 * (b - .5))); c = mix(c, vec3(3), smoothstep(.34, .05, r + .16 * (v - .5)));
  float up = exp(-max(r - 1., 0.) * 2.1), tongue = smoothstep(.5, .7, fbm(vec2(cos(a), sin(a)) * 4. + vec2(r * 1.2 - t * 3., t))) * smoothstep(2.6, 1., r);
  vec3 air = vec3(.62, .1, 1.25) * up * .9 + vec3(1.2, .35, 1.9) * tongue * .55;
  float bolt = 0.; for (int i = 0; i < 6; i++) { float f = float(i), k = floor(t * 12. + f * .37), A = 6.2832 * hash(vec2(f, k)), w = a - A - .55 * (fbm(vec2(r * 5., f * 9. + k)) - .5) * r; w = abs(mod(w + 3.1416, 6.2832) - 3.1416) * r; bolt += step(.96, r) * smoothstep(1.9 + hash(vec2(k, f)), 1., r) * (.012 / (w + .008)); }
  air += vec3(1.3, .8, 1.8) * min(bolt, 2.2);
  o = vec4(mix(air * uB.w, c, in_), in_);
}`;
// the pup's own place, cooled to blue but for a circle. uB: x, y; uA.a how far
const HUSH = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y; vec3 c = texture(uTex, uv).rgb;
  float r = length((p - uB.xy) * vec2(1., 1.3)) + 30. * (fbm(p * .012 + uT * .4) - .5), k = smoothstep(64., 190., r) * uA.a;
  o = vec4(mix(c, c * vec3(.12, .16, .42) + vec3(0., .008, .04), k), 1);
}`;
export function load(F) { for (const [k, v] of Object.entries({ SE_CITY: CITY, SE_VOID: VOID, SE_FLOOD: FLOOD, SE_ORBS: ORBS, SE_VIOLET: VIOLET, SE_HUSH: HUSH })) F.shader(k, v); }

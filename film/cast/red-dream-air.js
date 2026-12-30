// The air of the red-dream film: the Underside's black glass with stars under it, the night round the old ghost, and the moon that opens.
import { glsl } from "../gl.js";

// the floor as the island's camera sees it (down 27 degrees). uB: red wave from (x, y), its radius in px, how red; uA.a: how bright what is under the glass
const ICE = glsl`
vec2 ground(vec2 p, float depth) { float f = 1444., a = .4712 + atan((p.y - 360.) / f), h = 10.5 + depth; return vec2((p.x - 640.) / f * h / sin(a), h / tan(a)); }
vec3 stars(vec2 g, float cell, float thr, float tw) {
  vec2 i = floor(g / cell), h = hash2(i + cell * 17.); if (h.x > thr) return vec3(0);
  vec2 q = (fract(g / cell) - .5 - (hash2(i + 9.) - .5) * .7) * cell; float d = length(q) / (cell * .06), s = smoothstep(1., .2, d) + .35 * exp(-d * .9);
  s += .5 * step(.86, h.y) * (exp(-abs(q.x) / cell * 60.) * exp(-abs(q.y) / cell * 9.) + exp(-abs(q.y) / cell * 60.) * exp(-abs(q.x) / cell * 9.));
  return mix(vec3(.55, .75, 1.4), vec3(1.4, 1.05, .8), step(.75, h.y)) * s * (.7 + .3 * sin(uT * tw + h.y * 30.));
}
float net(vec2 q) {
  vec2 i = floor(q), f = fract(q); float a = 8., b = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y); float d = length(o + hash2(i + o) * .85 - f); if (d < a) { b = a; a = d; } else b = min(b, d); }
  return b - a;
}
void main() {
  vec2 p = sheet(); float far = smoothstep(560., -40., p.y);
  vec3 c = mix(vec3(.13, .16, .40), vec3(.03, .22, .46), far);
  vec2 g = ground(p, 18.); float w = fbm(g * .08 + uT * .012), neb = fbm(g * vec2(.11, .075) + 1.8 * w + 4.), neb2 = fbm(g * .16 + 2.2 * w + 11.);
  c = mix(c, vec3(.27, .14, .42), smoothstep(.45, .75, neb) * .75);
  vec2 s = ground(p, 0.);
  float aur = smoothstep(.46, .78, fbm(vec2(s.x * .05 + s.y * .03, s.y * .16 - s.x * .05) + .9 * w + uT * .03));
  c = mix(c, vec3(.2, .46, .56), aur * .7);
  c += (vec3(.02, .1, .14) * smoothstep(.55, .85, neb2)) * uA.a;
  c += (stars(ground(p, 3.), 1.15, .14, 2.3) * .8 + stars(ground(p, 9.), 1.05, .3, 1.7) * .55 + stars(g, 1.3, .5, 1.1) * .34) * uA.a;
  float crack = smoothstep(.05, .012, net(s * .22 + .5 * vec2(fbm(s * .2), fbm(s * .2 + 7.))));
  float sheen = smoothstep(.62, .8, fbm(vec2(s.x * .1 - s.y * .06, s.y * .55 + s.x * .2)));
  c += vec3(.13, .26, .4) * crack * (.45 + .4 * aur) + vec3(.07, .09, .17) * sheen;
  if (uB.w > 0.) {
    float d = length((p - uB.xy) * vec2(1., 2.1)), in_ = smoothstep(40., -40., d - uB.z), edge = exp(-abs(d - uB.z) / 34.) * step(1., uB.z) * step(uB.z, 2300.);
    vec3 red = vec3(.052, .002, .018) + vec3(.34, .016, .04) * dot(c, vec3(1.6)) + vec3(.07, .003, .012) * smoothstep(.45, .8, neb) + vec3(.13, .015, .025) * sheen * .4;
    c = mix(c, red, uB.w * in_); c += vec3(1.3, .16, .12) * edge * uB.w;
  }
  o = vec4(c, 1);
}`;

const NIGHT = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float red = uA.a, r = length(d) / uB.z;
  vec3 c = mix(vec3(.012, .012, .055), vec3(.075, .065, .23), smoothstep(-80., 700., p.y)); c = mix(c, mix(vec3(.035, 0., .025), vec3(.17, .008, .045), smoothstep(-80., 700., p.y)), red);
  vec2 q = p * vec2(.0017, .0052) + vec2(uT * .035, 0.); float w = fbm(q * 2. + 5.), cl = fbm(q * 1.6 + 1.7 * w), cl2 = fbm(q * 3.4 + 2.2 * w + 8.);
  vec3 lo = mix(vec3(.04, .045, .15), vec3(.1, .0, .045), red), hi = mix(vec3(.15, .2, .55), vec3(.5, .025, .07), red);
  c = mix(c, lo, smoothstep(.47, .49, cl)); c = mix(c, hi, smoothstep(.56, .575, cl) * smoothstep(.4, .6, cl2)); c = mix(c, hi * 1.5, smoothstep(.66, .675, cl) * smoothstep(.45, .7, cl2) * .7);
  vec2 i = floor(p / 11.), h = hash2(i); c += vec3(.8, .9, 1.3) * step(.965, h.x) * smoothstep(2.4, .4, length(p - (i + .2 + .6 * h) * 11.)) * (1. - smoothstep(.45, .6, cl)) * (1. - .7 * red);
  c += mix(vec3(.22, .34, .9), vec3(1., .07, .09), red) * (exp(-r * r * 1.3) * .62);
  float col = noise(vec2(p.x * .022, p.y * .0035 + uT * 3.4)) * .65 + noise(vec2(p.x * .075, p.y * .006 + uT * 6.)) * .35;
  float up = smoothstep(.6, .78, col) * exp(-abs(d.x) / (uB.z * 1.1)) * smoothstep(-.9, .5, d.y / uB.z) * uK;
  c += mix(vec3(.3, .55, 1.3), vec3(1.3, .12, .13), red) * up * .6;
  o = vec4(c, 1);
}`;

// The moon. uB: x, y, radius, turn of the tomoe; uK: rings opened 0..1; uA.a: how far the red has run; uA.r: lids shut; uA.g: clouds
const MOON = glsl`
float back(float x) { float t = clamp(x, 0., 1.) - 1.; return 1. + 2.7 * t * t * t + 1.7 * t * t; }
vec2 craters(vec2 p, float sc, float thr) {
  vec2 i = floor(p * sc); float lit = 0., dk = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 j = i + vec2(x, y), h = hash2(j + sc * 7.); if (h.x > thr) continue;
    vec2 v = p * sc - j - hash2(j + 31.); float R = .16 + .34 * h.y * h.y, d = length(v) / R + .12 * (noise(p * sc * 3.) - .5);
    if (d < 1.18) { float side = dot(v / max(length(v), 1e-4), vec2(.6, .8)); float rim = smoothstep(.62, .7, d) * smoothstep(1.18, 1.05, d);
      lit = max(lit, rim * step(.15, side)); dk = max(dk, rim * step(.15, -side) * .9 + step(d, .66) * .45 - rim * step(.15, side)); }
  }
  return vec2(lit, dk);
}
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d) / uB.z, a = atan(d.y, d.x), red = uA.a, lid = uA.r;
  vec3 c = mix(vec3(.05, .055, .18), vec3(.008, .01, .045), smoothstep(720., 0., p.y));
  c = mix(c, mix(vec3(.022, 0., .02), vec3(.24, .006, .05), exp(-r * .55)), smoothstep(0., .9, red));
  vec2 i = floor(p / 9.), h = hash2(i + 3.); c += mix(vec3(.8, .9, 1.4), vec3(1.4, .8, .8), red) * step(.958, h.x) * smoothstep(2.1, .3, length(p - (i + .2 + .6 * h) * 9.)) * (.5 + .5 * sin(uT * 3. + h.y * 40.));
  vec3 glow = mix(vec3(.45, .6, 1.1), vec3(1.5, .09, .08), red); float out_ = max(r - 1., 0.);
  float ray = fbm(vec2(a * 6. + 2., uT * .2)) * .6 + fbm(vec2(a * 17. - uT * .12, 3.)) * .4, seam = smoothstep(2.8, 3.1416, abs(a)); ray = mix(ray, .5, seam);
  c += glow * (exp(-out_ * 9.) * .72 + exp(-out_ * 2.6) * .26 + exp(-out_ * 1.1) * .34 * smoothstep(.47, .68, ray)) * (1. - .75 * lid);
  float o1 = smoothstep(.55, 1., uK); c += glow * (smoothstep(.012, .002, abs(r - 1.14 - .06 * (1. - o1))) * .8 + smoothstep(.008, .001, abs(r - 1.34)) * .4) * o1 * (1. - lid);
  if (r < 1.004) {
    vec2 s = d / uB.z; float z = sqrt(max(0., 1. - r * r)); vec2 uv = s * (1. + .45 * (1. - z));
    float mare = fbm(uv * 1.7 + 1.3 * fbm(uv * 3.2 + 4.)), fine = fbm(uv * 9.);
    vec2 c1 = craters(uv, 4.3, .5), c2 = craters(uv + 3., 11., .42);
    float m = smoothstep(.515, .53, mare + .06 * (fine - .5));
    vec3 pale = mix(vec3(.93, .93, .84), vec3(.6, .65, .76), m); pale = mix(pale, vec3(.76, .79, .83), smoothstep(.44, .455, mare) * (1. - m));
    pale = mix(pale, vec3(.42, .46, .62), max(c1.y, c2.y * .7)); pale = mix(pale, vec3(1.1, 1.08, .98), max(c1.x, c2.x * .7)); pale *= .94 + .12 * fine;
    vec3 blood = mix(vec3(1.22, .125, .08), vec3(.8, .035, .075), m); blood = mix(blood, vec3(1.42, .26, .1), smoothstep(.62, .0, r + .22 * (mare - .5)));
    blood = mix(blood, vec3(.52, .0, .07), max(c1.y, c2.y * .6) * .55); blood = mix(blood, vec3(1.45, .34, .2), max(c1.x, c2.x * .6) * .4); blood *= .94 + .12 * fine;
    float front = red * 1.95 - .3 - r - .34 * (fbm(uv * 3.3 + 9.) - .5), in_ = smoothstep(0., .012, front);
    vec3 m3 = mix(pale, blood, in_); m3 += vec3(1.8, .5, .2) * exp(-abs(front) * 26.) * smoothstep(0., .08, red) * smoothstep(1., .85, red);
    m3 *= 1. - .28 * smoothstep(.78, .83, r) - .18 * smoothstep(.9, .93, r);
    m3 += mix(vec3(.5, .55, .7), vec3(1.3, .35, .2), red) * smoothstep(.955, .975, r) * smoothstep(.1, .8, dot(s / max(r, 1e-4), vec2(-.6, -.8)));
    vec3 ink = vec3(.1, .0, .035); float aa = 1.5 / uB.z, lines = 0., rim = 0.;
    for (int k = 1; k <= 4; k++) {
      float g = clamp(uK * 4.6 - float(k - 1) * .95, 0., 1.); if (g <= 0.) continue;
      float R = float(k) * .228 * back(g) , w = .014 * smoothstep(0., .25, g);
      lines = max(lines, smoothstep(w + aa, w - aa, abs(r - R))); rim = max(rim, smoothstep(.02, .0, abs(r - R - w - .014)) * g);
      rim += exp(-abs(r - R) * 40.) * (1. - g) * 2.;
    }
    m3 += vec3(1.1, .22, .1) * rim * .55; m3 = mix(m3, ink, lines);
    for (int k = 1; k < 4; k++) {
      float g = clamp(uK * 4.6 - float(k - 1) * .95 - .45, 0., 1.); if (g <= 0.) continue;
      float R = float(k) * .228, dir = mod(float(k), 2.) * 2. - 1., th = a + dir * (uB.w + (1. - back(g)) * 2.6) + float(k) * .7, sec = 2.0944, j = floor(th / sec + .5) * sec, u = th - j;
      vec2 e = vec2(r * cos(u) - R, r * sin(u) * dir) / (.066 * (.4 + .6 * back(g)));
      float head = length(e) - 1., tail = max(length(e - vec2(-.55, 1.15)) - 1.5, .0 - (length(e - vec2(-1.25, 1.0)) - 1.35)); tail = max(tail, -e.y + .0);
      float m4 = min(head, tail) * .066; m3 += vec3(1., .18, .08) * smoothstep(.022, .0, m4 - .008) * .35; m3 = mix(m3, ink, smoothstep(aa, -aa, m4));
    }
    float pg = back(clamp(uK * 3., 0., 1.)) * step(.001, uK); m3 = mix(m3, ink, smoothstep(aa, -aa, r - .075 * pg));
    m3 += vec3(1.5, .5, .25) * smoothstep(.014, .0, abs(r - .093 * pg)) * pg * .5;
    c = mix(c, m3, smoothstep(1.004, 1. - aa, r));
  }
  if (lid > 0. && r < 1.3) {
    float nx = d.x / uB.z, ny = d.y / uB.z, hh = (1. - lid) * 1.32 * (1. - .62 * min(nx * nx, 1.)) - .12 * lid, over = smoothstep(-.008, .008, abs(ny + .06 * sin(nx * 2.)) - max(hh, 0.));
    vec3 sh = mix(vec3(.012, .006, .04), vec3(.05, .0, .03), red) + glow * .05 * fbm(p * .012);
    float body = smoothstep(1.02, .99, r); c = mix(c, sh, over * body); c += glow * exp(-abs(abs(ny + .06 * sin(nx * 2.)) - max(hh, 0.)) * 60.) * .9 * smoothstep(1.05, .85, abs(nx)) * (1. - smoothstep(.93, 1., lid));
  }
  if (uA.g > 0.) for (int k = 0; k < 2; k++) {
    float f = float(k), y0 = k == 0 ? 655. : 20.; vec2 q = p * vec2(.0021 + .0008 * f, .008) + vec2(uT * (.04 + .03 * f) * (k == 0 ? 1. : -1.), f * 7.);
    float n = fbm(q + 1.5 * fbm(q * 2.1)), band = exp(-pow((p.y - y0) / (k == 0 ? 130. : 50.), 2.)), v = n * .9 + band * .5 - (k == 0 ? .76 : .9), on = smoothstep(0., .012, v) * uA.g * (k == 0 ? .92 : .7);
    vec3 cc = mix(vec3(.028, .028, .1), vec3(.06, .0, .03), red); cc = mix(cc * 2.4, cc * 1.2, smoothstep(.07, .09, v)); cc = mix(cc, cc * .6, smoothstep(.17, .19, v));
    cc += glow * smoothstep(.05, .0, v) * exp(-max(r - 1., 0.) * 1.4) * .7;
    c = mix(c, cc, on);
  }
  o = vec4(c, 1);
}`;

// chakra off him. uB: x, foot y, half width, height; uA.rgb: its colour; uK: how strong
const AURA = glsl`
void main() {
  vec2 p = sheet(), d = vec2((p.x - uB.x) / uB.z, (uB.y - p.y) / uB.w); float w = fbm(vec2(d.x * 3., d.y * 1.6 - uT * 2.) + 1.);
  float n = fbm(vec2(d.x * 6.5 + 1.6 * w, d.y * 1.1 - uT * 2.7)), shape = 1.02 - abs(d.x) * (1. + .75 * d.y) - .66 * d.y + 1.5 * (n - .53);
  float on = smoothstep(0., .03, shape) * step(-.25, d.y), edge = on * smoothstep(.2, .1, shape), core = smoothstep(.45, .8, shape + .5 * (n - .5));
  vec3 c = mix(uA.rgb * .55, uA.rgb * 1.25 + vec3(.12, .06, .06), core); c = mix(c, uA.rgb * 1.7 + vec3(.45, .3, .3), edge);
  float a = on * uK * mix(.34 + .3 * core, .95, edge) * (1. - .6 * smoothstep(.45, 1.15, d.y));
  o = vec4(c * a, a * .85);
}`;

export function load(F) { for (const [k, v] of Object.entries({ RD_AURA: AURA, RD_ICE: ICE, RD_NIGHT: NIGHT, RD_MOON: MOON })) F.shader(k, v); }

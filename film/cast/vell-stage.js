// The third toll in real space (film/scenes/p-nerve.js, 10.35 to 12.05): the ledge high over the rain-wet city, the colossal Tocsin
// hung over the abyss behind him, writs on chains at every depth, and the camera that falls from the whole bell to him, is thrown
// back low as the bell cleaves, and swings in to his grin. World: y up, metres; he stands at the origin and faces -z.
import { glsl } from "../gl.js";

export const HIT = 263 / 24;
// the four writs, centre of each sheet: I and II already struck, III cut by this stroke, IV the one that stands
export const WRITS = [[-6.2, 4.0, 3.6], [5.6, 5.2, 5.5], [-1.6, 1.75, -0.1], [2.2, 3.2, 2.8]];
// the Tocsin: its mouth's centre, and how much bigger than cast it hangs
export const BELL = [0, 5, 11], BS = 1.5;

// [time, eye, to, fov, roll]. World +x is the left of the frame.
// the whole bell and him under it, then down past the lip to him
const FALL = [
  [10.35, [4.4, 6.1, -7.3], [0.0, 5.45, 6.0], 66, -0.18],
  [10.52, [3.4, 4.7, -6.7], [0.0, 4.8, 5.2], 63, -0.13],
  [10.68, [1.6, 2.7, -5.6], [-0.1, 3.2, 3.0], 57, -0.04],
  [10.83, [-0.55, 1.4, -4.15], [-0.28, 2.0, 0.9], 51, 0.05],
  [HIT + 2 / 24, [-0.75, 1.25, -3.9], [-0.28, 1.92, 0.8], 48, 0.075],
];
// the cut as the colour comes back: a wide lens thrown back low, the whole bell cleaving over him, then round and in under it
const RISE = [
  [HIT + 2 / 24, [-1.1, 0.65, -4.0], [-0.12, 3.15, 4.0], 76, -0.12],
  [11.25, [-0.85, 0.8, -3.8], [0.0, 3.1, 4.0], 72, -0.07],
  [11.46, [-0.55, 0.9, -3.7], [0.0, 3.0, 4.0], 69, -0.03],
  [11.74, [0.55, 0.9, -2.8], [0.05, 2.1, 1.2], 52, 0.06],
  [12.05, [0.82, 1.02, -2.36], [-0.09, 1.76, 0.2], 49, 0.085],
];
// monotone cubic through the keys: no overshoot and no stall between them
function spline(keys, t, get) {
  const n = keys.length, T = keys.map((k) => k[0]), V = keys.map(get);
  const slope = (i) => (V[i + 1] - V[i]) / (T[i + 1] - T[i]);
  const m = (i) => { if (i === 0) return slope(0) * 0.7; if (i === n - 1) return slope(n - 2) * 0.35; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (i < n - 2 && t >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = Math.min(1, Math.max(0, (t - T[i]) / h)), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m(i + 1);
}
export function view(t) {
  const keys = t < HIT + 2 / 24 - 1e-6 ? FALL : RISE;
  return {
    eye: [0, 1, 2].map((j) => spline(keys, t, (k) => k[1][j])), to: [0, 1, 2].map((j) => spline(keys, t, (k) => k[2][j])),
    fov: spline(keys, t, (k) => k[3]), roll: spline(keys, t, (k) => k[4]),
  };
}

// uA: ring radius over the roofs, seconds since the hit, the bell's split 0..1, lightning 0..1. uB: two-tone, near pass (no city),
// eye glow, bell swing. uC, uD: paper and ink of the two-tone frames.
const v3 = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(",")})`;
export const STAGE = glsl`
#define STEPS 220
const vec3 AT = ${v3(BELL)};                          // the middle of the bell's mouth
const float BS = ${BS.toFixed(2)};                                  // its size against the casting
const float MY = AT.y, BH = 7.5, BR = 4.2;           // its mouth; its height and lip radius as cast
const vec2 AX = vec2(AT.x, AT.z);
const vec3 KEY = vec3(-.57, .62, -.54);
const vec3 W0 = ${v3(WRITS[0])}, W1 = ${v3(WRITS[1])}, W2 = ${v3(WRITS[2])}, W3 = ${v3(WRITS[3])};

float seg2(vec2 p, vec2 a, vec2 b) { vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0., 1.)); }
// the carved brows: two ridges of iron that frown over the eyes, and cast their own shadow on them
float brows(vec3 q) {
  vec3 m = vec3(abs(q.x), q.y, q.z);
  float d = capsule(m, vec3(.26, 3.06, -2.9), vec3(1.36, 3.6, -2.5), .15);
  return min(d, capsule(m, vec3(1.36, 3.6, -2.5), vec3(2.14, 4.36, -1.66), .1));
}
// the bronze: its profile turned round the axis. q is from the mouth's centre, as cast
float shell(vec3 q) {
  vec2 s = vec2(length(q.xz), q.y);
  float bound = max(s.x - 4.7, max(-.6 - s.y, s.y - 8.));
  if (bound > .5) return bound;
  float d = seg2(s, vec2(0., 7.5), vec2(1.18, 7.39));
  d = min(d, seg2(s, vec2(1.18, 7.39), vec2(2.02, 6.75))); d = min(d, seg2(s, vec2(2.02, 6.75), vec2(2.52, 4.65)));
  d = min(d, seg2(s, vec2(2.52, 4.65), vec2(2.77, 2.62))); d = min(d, seg2(s, vec2(2.77, 2.62), vec2(3.28, 1.2)));
  d = min(d, seg2(s, vec2(3.28, 1.2), vec2(4.2, .15)));
  d -= .15 + .17 * smoothstep(1.1, 0., s.y);
  d = min(d, length(s - vec2(3.08, 1.55)) - .2);     // the raised bands
  d = min(d, length(s - vec2(2.6, 4.55)) - .17);
  return min(d, brows(q));
}
float crackX(float y) {
  const float Y[9] = float[](-1.15, -.08, .82, 1.79, 2.9, 3.83, 4.88, 5.9, 7.5);
  const float X[9] = float[](-.06, -.3, .22, -.25, .38, .05, .7, .1, .5);
  for (int i = 0; i < 8; i++) if (y < Y[i + 1]) return mix(X[i], X[i + 1], clamp((y - Y[i]) / (Y[i + 1] - Y[i]), 0., 1.));
  return X[8];
}
vec3 bellLocal(vec3 p) {
  vec3 q = (p - AT) / BS;
  q.y -= 8.2; q.xy = rot(uB.w) * q.xy; q.y += 8.2;
  return q;
}
// one half carried back to where it was cast: it has swung out about the crown and dropped
vec3 unsplit(vec3 q, float s) {
  float k = uA.z;
  q -= vec3(s * 1.15 * k, -.3 * k, 0.);
  q.y -= 7.5; q.xy = rot(-s * .19 * k) * q.xy; q.y += 7.5;
  return q;
}
float bell(vec3 p, out vec3 at) {
  vec3 q = bellLocal(p);
  if (uA.z <= .001) { at = q; return shell(q) * BS; }
  float d = 1e5;
  for (float s = -1.; s <= 1.; s += 2.) {
    vec3 r = unsplit(q, s);
    float h = max(shell(r), -s * (r.x - crackX(r.y)) * .7);
    if (h < d) { d = h; at = r; }
  }
  return d * BS;
}
float chainLink(vec3 q, float h, float i, float s) {
  vec3 l = vec3(q.x, h - (i + .5) * s * 1.45, q.z);
  if (mod(i, 2.) > .5) l.xz = l.zx;
  vec3 e = vec3(l.x, max(abs(l.y) - s * .42, 0.), l.z);
  return length(vec2(length(e.xy) - s * .42, e.z)) - s * .14;
}
float chain(vec3 p, vec3 a, vec3 b, float s) {
  vec3 d = b - a; float L = length(d); d /= L;
  float far = capsule(p, a, b, s * .6);
  if (far > s) return far;
  vec3 u = normalize(cross(d, vec3(0, 0, 1))), v = cross(d, u), w = p - a;
  float h = dot(w, d), n = h / (s * 1.45), i = floor(n), j = fract(n) > .5 ? i + 1. : i - 1.;
  vec3 q = vec3(dot(w, u), 0, dot(w, v));
  return max(min(chainLink(q, h, i, s), chainLink(q, h, j, s)), max(-h, h - L));
}
// a hung sheet seen flat: roller, paper, its own thin chain
void leaf(inout vec2 r, inout vec4 id, vec3 p, vec4 w, float seed) {
  vec3 q = p - w.xyz; float s = w.w;
  if (max(abs(q.x), abs(q.z)) > 1. * s) { float d = max(abs(q.x), abs(q.z)) - .7 * s; if (d < r.x) r = vec2(d, 2.); return; }
  float sw = .06 * sin(uT * 1.9 + seed) + .5 * smoothstep(0., .25, uA.y) * exp(-max(uA.y, 0.) * 2.) * sin(uA.y * 9. + seed);
  vec3 o = q; o.y -= .7 * s; o.xy = rot(sw) * o.xy; o.xz = rot(.8 * sin(seed * 7.) + sw) * o.xz; o.y += .7 * s;
  float bot = -.62 * s + .09 * s * noise(vec2(o.x * 7. / s, seed));
  float d = max(max(abs(o.x) - .46 * s, abs(o.z - .09 * s * sin(o.y * 3. / s + seed)) - .025), max(o.y - .62 * s, bot - o.y)) * .8;
  if (d < r.x) { r = vec2(d, 3.); id = vec4(o / s, seed); }
  d = min(capsule(o, vec3(-.56 * s, .66 * s, 0), vec3(.56 * s, .66 * s, 0), .065 * s), capsule(o, vec3(-.52 * s, bot - .03 * s, .04), vec3(.52 * s, bot - .03 * s, .04), .035 * s));
  if (d < r.x) { r = vec2(d, 8.); id = vec4(o / s, seed); }
  d = chain(p, w.xyz + vec3(0, .72 * s, 0), w.xyz + vec3(0, 24., 0), .055 * s);
  if (d < r.x) r = vec2(d, 2.3);
}
float city(vec3 p, out vec4 id) {
  id = vec4(0);
  if (p.y > -4.) return p.y + 5.;
  vec2 c = floor(p.xz / 9.), f = p.xz - (c + .5) * 9.;
  float h = hash(c + 7.), d = max(4.6 - max(abs(f.x), abs(f.y)) + .5, length(p - uEye) * .006);
  if (length((c + .5) * 9. - vec2(0, 4)) > 13.) {
    float top = -40. + 22. * h * h + step(.88, h) * 6., w = 2.3 + 1.5 * hash(c + 3.), w2 = 2.3 + 1.5 * hash(c + 11.), rh = 1.5 + 5. * hash(c + 5.) * step(.35, hash(c + 9.));
    float roof = top + rh * max(0., 1. - max(abs(f.x) / w, abs(f.y) / w2));
    float b = max(max(abs(f.x) - w, abs(f.y) - w2), (p.y - roof) * .5);
    if (b < d) { d = b; id = vec4(f, p.y - top, h); }
  }
  return d;
}
// the far towers the lightning strikes
const vec4 TOWER[4] = vec4[](vec4(-34., 40., -3., 2.4), vec4(36., 58., 1., 3.), vec4(-13., 96., -1., 3.6), vec4(60., 30., -9., 2.6));
vec2 scene(vec3 p, out vec4 id) {
  vec2 r = vec2(1e5, 0); id = vec4(0);
  vec3 at; float d = bell(p, at);
  if (d < r.x) { r = vec2(d, 1.); id = vec4(at, 0); }
  // the crown loop, the clapper, the two chains that hang the bell
  vec3 q = bellLocal(p);
  d = (length(vec2(length(q.xy - vec2(0, 7.9)) - .55, q.z)) - .2) * BS;
  if (d < r.x) r = vec2(d, 2.);
  d = min(length(q - vec3(-uB.w * 4., .1 + 5.6 * uA.z, 0)) - .55, capsule(q, vec3(-uB.w * 4., .3 + 5.6 * uA.z, 0), vec3(0, 6.2, 0), .15)) * BS;
  if (d < r.x) r = vec2(d, 8.);
  float top = MY + 8.4 * BS;
  if (p.y > top - 5.) {
    d = min(chain(p, vec3(AX.x - .7, top, AX.y), vec3(AX.x - 9., top + 13., AX.y + 2.), .72), chain(p, vec3(AX.x + .7, top, AX.y), vec3(AX.x + 9., top + 13., AX.y + 2.), .72));
    if (d < r.x) r = vec2(d, 2.);
  }
  if (uB.x > .5) return r;                                                       // the impact drawings hold the bell alone
  // the four writs' chains; I and II are torn away by the toll, IV's holds
  float gone = smoothstep(.1, .2, uA.y);
  d = chain(p, W3 + vec3(0, .72, 0), W3 + vec3(0, 24, 0), .075);
  d = min(d, chain(p, W2 + vec3(0, .62 + 3. * gone, 0), vec3(W2.x, 24., W2.z), .045));
  d = min(d, chain(p, W0 + vec3(0, .68 + 4. * gone, 0), W0 + vec3(0, 24, 0), .11));
  d = min(d, chain(p, W1 + vec3(0, .68 + 4. * gone, 0), W1 + vec3(0, 24, 0), .11));
  if (d < r.x) r = vec2(d, 2.3);
  // leaves of his drafts, hung out at the sides of the night
  leaf(r, id, p, vec4(-10.5, 9.5, 7., 1.3), 2.);
  leaf(r, id, p, vec4(11., 8.5, 9., 1.6), 3.);
  leaf(r, id, p, vec4(-13., 1., 15., 1.9), 4.);
  leaf(r, id, p, vec4(12.5, .5, 17., 1.8), 5.);
  leaf(r, id, p, vec4(5.4, -5., 9., 1.3), 7.);
  leaf(r, id, p, vec4(-6.6, -6., 13., 1.6), 8.);
  // the ledge: a slab, a moulding under its lip, brackets
  vec3 l = p - vec3(0, -.32, 1.3);
  d = box(l, vec3(2.3, .32, 2.7), .06);
  d = min(d, box(p - vec3(0, -.72, -1.28), vec3(2.42, .11, .16), .05));
  d = min(d, box(p - vec3(0, .03, -1.38), vec3(2.35, .07, .12), .04));
  vec3 br = p - vec3(0, -1.2, -.95); br.x = br.x - clamp(floor(br.x / 1.1 + .5), -2., 2.) * 1.1;
  d = min(d, max(box(br, vec3(.17, .42, .42), .03), -(br.y + br.z * .9 + .22)));
  if (d < r.x) { r = vec2(d, 4.); id = vec4(p, 0); }
  // the tower it juts from
  vec3 tw = p - vec3(0, -24., 2.6);
  d = box(tw, vec3(1.7, 23.2, 1.6), .05);
  d = min(d, box(vec3(tw.x, mod(p.y, 5.) - 2.5, tw.z), vec3(1.95, .2, 1.85), .05) + step(-2., p.y) * 9.);
  if (d < r.x) { r = vec2(d, 5.); id = vec4(p, 0); }
  if (uB.y > .5) return r;
  // far leaves, smaller and smaller into the night
  if (p.z > 30.) {
    vec2 c = floor(vec2(p.x, p.z) / vec2(9., 11.)), f = vec2(p.x, p.z) - (c + .5) * vec2(9., 11.);
    float h = hash(c + 31.), e = max(min(4.5 - abs(f.x), 5.5 - abs(f.y)) + .5, length(p - uEye) * .006);
    if (h > .94) {
      vec3 o = vec3(f.x - (h - .75) * 6., p.y - (-12. + 27. * hash(c + 2.)) - .2 * sin(uT * 2. + h * 40.), f.y);
      float b = box(o, vec3(.55, .8, .05), .02);
      b = min(b, capsule(o, vec3(-.66, .84, 0), vec3(.66, .84, 0), .09));
      if (b < e) { e = b; if (b < r.x) id = vec4(o, h * 50.); }
      if (e < r.x) r = vec2(e, 3.);
    } else r.x = min(r.x, e);
  }
  vec4 cid; d = city(p, cid);
  if (d < r.x) { r = vec2(d, 6.); id = cid; }
  for (int i = 0; i < 4; i++) {
    vec4 w = TOWER[i]; vec3 o = p - vec3(w.x, 0, w.y);
    if (length(o.xz) > w.w * 2.) { d = max(length(o.xz) - w.w * 1.5, length(p - uEye) * .006); if (d < r.x) r.x = d; continue; }
    float b = box(o - vec3(0, (w.z - 46.) * .5, 0), vec3(w.w, (w.z + 46.) * .5, w.w), .1);
    b = min(b, max((max(abs(o.x), abs(o.z)) - w.w * (1. - (o.y - w.z) / 11.)) * .8, w.z - o.y - .1));
    b = min(b, capsule(o, vec3(0, w.z + 10., 0), vec3(0, w.z + 14., 0), .16));
    if (b < r.x) { r = vec2(b, 6.); id = vec4(o.x, o.z, o.y - w.z, .97); }
  }
  d = p.y + 46.;
  if (d < r.x) r = vec2(d, 7.);
  return r;
}
float map(vec3 p) { vec4 id; return scene(p, id).x; }

float hatch(float a) { return step(.58, fract((gl_FragCoord.x * cos(a) + gl_FragCoord.y * sin(a)) / 14. + .4 * noise(gl_FragCoord.xy * .03))); }
float poly5(vec2 p, vec2 v[5]) {
  float d = dot(p - v[0], p - v[0]), s = 1.;
  for (int i = 0, j = 4; i < 5; j = i, i++) {
    vec2 e = v[j] - v[i], w = p - v[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  return s * sqrt(d);
}
// lines ruled round the casting, so the shading turns with the form like a pen's
float rule(float v, float w) { return 1. - smoothstep(w, w + .05, abs(fract(v) - .5)); }
// the Tocsin's face, crack and bands, painted on the cast bronze (q: unsplit, from the mouth's centre, as cast)
vec3 bronze(vec3 c, vec3 q, float inside, float lk) {
  float rad = length(q.xz), an = atan(q.x, -q.z), u = an * rad / BR, h = q.y / BH;
  float hu = an * 3. * 3.1, hv = q.y * 3.1;                                       // hatch coordinates wrapped on the form
  if (inside > .5) {
    c = mix(vec3(.085, .018, .11), vec3(.2, .045, .2), step(.52, fbm(vec2(an * 7., q.y * .7))));
    c = mix(c, vec3(.016, .005, .035), max(step(abs(fract(q.y * .9) - .5), .05), rule(hu * .7 + hv * .5, .06) * step(2.6, q.y)));
    c += vec3(1., .12, .6) * uB.z * .3 * smoothstep(3.4, .2, q.y) * step(.45, noise(vec2(an * 9., q.y * .5))) * (1. - .7 * uA.z);
    c += vec3(2., .5, 1.3) * uA.z * step(abs(q.x - crackX(q.y)), .5 + .4 * noise(q.yz * 3.));
    return c;
  }
  // three flat tones whose edges are torn like a dry brush down the casting
  float l = lk + .42 * (noise(vec2(an * 21., q.y * 1.1)) - .5) + .16 * (noise(vec2(an * 57., q.y * 2.3)) - .5);
  c = l > .52 ? vec3(.5, .17, .25) : l > .02 ? vec3(.23, .07, .19) : vec3(.075, .028, .12);
  // anime bronze: two hard stripes of light standing down the waist, ragged at their ends, and a cold bounce at the far side
  float body = smoothstep(1.2, 2.4, q.y + 1.3 * noise(vec2(an * 40., 2.))) * smoothstep(7.2, 5.4, q.y - 1.3 * noise(vec2(an * 33., 7.)));
  c = mix(c, vec3(.95, .5, .56), body * (1. - smoothstep(.045, .055, abs(an + .98 - .03 * q.y))));
  c = mix(c, vec3(.72, .28, .42), body * (1. - smoothstep(.014, .022, abs(an + .83 - .03 * q.y))));
  c = mix(c, vec3(.12, .2, .62), body * (1. - smoothstep(.06, .075, abs(an - 1.16 + .02 * q.y))));
  // cross hatching where the light has gone
  c = mix(c, vec3(.014, .006, .04), rule(hu + hv, .07) * step(l, .24) * .9);
  c = mix(c, vec3(.014, .006, .04), rule(hu - hv, .06) * step(l, -.12) * .9);
  // green rot in patches, and the nicks of centuries
  c = mix(c, vec3(.07, .17, .26), step(.68, fbm(vec2(an * 5. + 3., q.y * 1.3))) * .6);
  c = mix(c, vec3(.012, .005, .03), rule(q.y * 4. + an * 9., .05) * step(.74, noise(vec2(an * 13., q.y * 5.))));
  // the bands: black grooves with a copper lip, and a row of studs
  for (int i = 0; i < 4; i++) {
    float y = i == 0 ? .77 : i == 1 ? .715 : i == 2 ? .145 : .08;
    float e = h - y - .035 * cos(an) * (i < 2 ? -1. : 1.);
    c = mix(c, vec3(.018, .008, .045), 1. - smoothstep(.009, .012, abs(e)));
    c = mix(c, lk > .2 ? vec3(1., .6, .4) : vec3(.42, .2, .26), 1. - smoothstep(.0035, .005, abs(e - .015)));
  }
  float cell = (fract(an * 5.) - .5) * rad / 5., stud = length(vec2(cell, q.y - .46 - .1 * cos(an)));
  c = mix(c, vec3(.018, .008, .045), 1. - smoothstep(.17, .19, stud));
  c = mix(c, vec3(.72, .38, .32), 1. - smoothstep(.11, .125, stud));
  c = mix(c, vec3(1.5, 1.05, .8), 1. - smoothstep(.035, .045, length(vec2(cell + .04, q.y - .5 - .1 * cos(an)))));
  // the face: sockets sunk and hatched dark, the eyes long burning slits with a pin of black in them
  vec2 m = vec2(abs(u), h), mid = vec2(.3, .41);
  vec2 eye[5] = vec2[](vec2(.09, .36), vec2(.26, .405), vec2(.56, .488), vec2(.43, .38), vec2(.24, .33));
  // its eyes stay lit on the halves as they part, then gutter
  float e = poly5(m, eye), lid = uB.z * (uA.y > .42 ? step(.55, hash(vec2(floor(uT * 12.), 3.))) * (1. - smoothstep(.55, .8, uA.y)) : 1.);
  float sock = length((m - mid - vec2(0., (m.x - mid.x) * .42)) * vec2(2.7, 6.2));
  c = mix(c, vec3(.022, .006, .045), (1. - smoothstep(.82, .9, sock + .1 * noise(m * 40.))) * step(q.z, 0.));
  c = mix(c, vec3(.3, .03, .2), rule(hu - hv * 1.4, .08) * step(sock, .86) * step(.06, e) * step(q.z, 0.) * min(lid, 1.));
  if (q.z < 0.) {
    c += vec3(1.6, .08, .55) * exp(-max(e, 0.) * 34.) * min(lid, 1.4) * .75;
    float open = 1. - smoothstep(-.004, .002, e);
    vec3 iris = lid > .3 ? mix(vec3(2.2, .3, .9), vec3(3., 2.5, 2.3), smoothstep(-.008, -.03, e)) : vec3(.2, .05, .13);
    c = mix(c, iris, open);
    c = mix(c, vec3(.1, .0, .07), open * step(abs(abs(u) - .25 - (h - .39) * .25), .008) * step(.3, lid));
    c = mix(c, vec3(.012, .004, .028), (1. - smoothstep(.006, .011, abs(e - .005))));
  }
  // the brows are iron: black, with a light along their upper edge
  if (brows(q) < .03) c = q.y > mix(3.1, 4.3, clamp((abs(q.x) - .26) / 1.9, 0., 1.)) + .1 ? vec3(.62, .26, .42) : vec3(.05, .018, .08);
  float k = abs(q.x - crackX(q.y)), front = step(q.z, 0.);
  if (uA.z <= .001) {
    float w = .1 * smoothstep(-.6, .6, q.y) * smoothstep(7.4, 6., q.y);
    c += vec3(1.8, .1, .6) * exp(-k * 7.) * .5 * min(uB.z, 1.4) * front;
    c = mix(c, vec3(.02, .006, .035), (1. - smoothstep(w, w + .035, k)) * front);
    c = mix(c, vec3(2.6, 1.3, 1.8), (1. - smoothstep(w * .3, w * .45, k)) * front * step(.02, w));
    // hairlines running off it
    float hl = abs(fract((q.y + q.x * .9 + .5 * noise(q.xy * 2.)) * .55) - .5);
    c = mix(c, vec3(.03, .01, .05), (1. - smoothstep(.01, .018, hl)) * (1. - smoothstep(.5, 1.6, k)) * front);
  } else {
    c += vec3(1.6, .25, .9) * exp(-k * 6.) * .7;
    c = mix(c, vec3(3., 2.4, 2.8), 1. - smoothstep(.09, .12, k + .08 * noise(q.yz * 9.)));
  }
  return c;
}
// the writ paper: ruled lines of his hand, and a wax seal
vec3 paper(vec3 c, vec3 o, float seed) {
  float row = floor((o.y + .4) / .13), y = fract((o.y + .4) / .13) - .5 + .25 * (noise(vec2(o.x * 34., row + seed)) - .5);
  if (row >= 0. && row < 6. && abs(o.x) < .34 - .06 * step(4.5, row)) c = mix(c, vec3(.07, .035, .12), (1. - smoothstep(.09, .15, abs(y))) * step(.3, noise(vec2(o.x * 13., row * 7. + seed))));
  float w = length(o.xy - vec2(.2, -.44));
  c = mix(c, vec3(.75, .06, .2), 1. - smoothstep(.09, .1, w));
  return c;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec4 id; vec2 r = scene(p, id); float m = r.y;
  float wob = .26 * (noise(p.xy * 5. + p.z * 3.) - .5), lk = dot(n, KEY) + wob, graze = 1. + dot(n, rd);
  if (uB.x > .5) {                                                               // two-tone: the bell one flat spot colour, its face cut in
    vec3 q = id.xyz; vec2 v = vec2(abs(atan(q.x, -q.z) * length(q.xz) / BR), q.y / BH);
    vec2 eye[5] = vec2[](vec2(.09, .36), vec2(.26, .405), vec2(.56, .488), vec2(.43, .38), vec2(.24, .33));
    float cut = m == 1. ? max(1. - step(.012, poly5(v, eye)), step(q.z, 0.) * step(abs(q.x - crackX(q.y)), .16)) : 0.;
    if (m == 1.) cut = max(cut, max(step(abs(v.y - .15), .012), step(abs(v.y - .745), .01)));
    vec3 spot = vec3(.95, .06, .52);
    return vec4(mix(spot, uC.rgb, cut), 0);
  }
  vec3 lit, mid, dark, c; float ink = 1. - .8 * smoothstep(16., 70., t);
  if (m < 1.5) { lit = vec3(.36, .11, .31); mid = vec3(.18, .06, .2); dark = vec3(.065, .022, .1); }
  else if (m < 2.5) { lit = vec3(.5, .54, .88); mid = vec3(.19, .19, .42); dark = vec3(.035, .025, .075); ink *= .8; }
  else if (m < 3.5) { lit = vec3(.93, .84, .78); mid = vec3(.66, .53, .66); dark = vec3(.34, .25, .48); }
  else if (m < 4.5) { lit = vec3(.3, .2, .62); mid = vec3(.14, .085, .36); dark = vec3(.045, .028, .15); }
  else if (m < 5.5) { lit = vec3(.15, .11, .4); mid = vec3(.075, .05, .23); dark = vec3(.028, .018, .095); }
  else if (m < 7.5) { lit = vec3(.14, .12, .42); mid = vec3(.07, .055, .24); dark = vec3(.025, .02, .1); }
  else { lit = vec3(.3, .12, .26); mid = vec3(.16, .06, .17); dark = vec3(.07, .025, .09); }
  c = lk > .56 ? lit : lk > .06 ? mid : dark;
  float inside = 0.;
  if (m < 1.5) {
    inside = step(dot(n.xz, p.xz - AX), -.02) * step(p.y, MY + 7.2 * BS);
    c = bronze(c, id.xyz, inside, lk);
  }
  if (m > 2.5 && m < 3.5) c = paper(c, id.xyz, id.w);
  if (m > 3.5 && m < 4.5) {                                                      // wet flags and dressed stone
    if (n.y > .7 && id.w < .5) {
      vec2 g = vec2(p.x + .5 * step(.5, fract(p.z * .65)) , p.z * 1.3);
      float joint = max(step(abs(fract(g.x * .9) - .5), .018), step(abs(fract(g.y) - .5), .02));
      c = mix(vec3(.055, .04, .17), vec3(.09, .065, .26), step(.5, fbm(p.xz * 1.3)));
      float wet = step(.56, fbm(vec2(p.x * 2.6, p.z * .5) + 4.));
      c = mix(c, mix(vec3(.2, .2, .66), vec3(.55, .1, .5), smoothstep(-1., 1.5, -p.x)), wet * smoothstep(.2, 1.6, length(p.xz)) * .7);
      c = mix(c, vec3(.015, .01, .06), joint);
      // the court's clock cut into the flags: it takes light when the stroke lands
      vec2 o = p.xz - vec2(0, .15); float R = length(o), an = atan(o.x, o.y), tick = abs(fract(an * 1.9099) - .5) / 1.9099 * R;
      float cut = min(min(abs(R - 1.12) - .022, abs(R - 1.46) - .014), max(tick - .025, abs(R - 1.29) - .11));
      cut = min(cut, max(abs(fract(an * 7.6394) - .5) / 7.6394 * R - .007, abs(R - 1.52) - .04));
      float on = 1. - smoothstep(-.004, .008, cut), lit_ = smoothstep(0., .1, uA.y);
      c = mix(c, mix(vec3(.3, .24, .66), vec3(2.2, .5, 1.6) * (1. - .45 * smoothstep(.3, 1., uA.y)), lit_), on);
      float his = length((p.xz - vec2(.05, .25)) / vec2(.85, .55));
      c = mix(c, vec3(.015, .008, .06), (1. - smoothstep(.7, 1., his)) * .85);
    } else c = mix(c, c * .6, max(step(abs(fract(p.x * .8 + .5 * floor(p.y * 3.)) - .5), .02), step(abs(fract(p.y * 3.) - .5), .04)));
  }
  if (m > 4.5 && m < 5.5) {
    float u = abs(n.x) > .5 ? p.z : p.x;
    c = mix(c, c * .55, step(abs(fract(p.y * 1.6) - .5), .05));
    vec2 cell = vec2(floor(u / 1.3), floor(p.y / 2.6)), f = vec2(fract(u / 1.3) - .5, fract(p.y / 2.6) - .5);
    if (hash(cell + 41.) > .66 && abs(f.x) < .1 && abs(f.y) < .26 && abs(n.y) < .5 && p.y < -2.5) c = hash(cell) > .5 ? vec3(1.6, .45, 1.15) : vec3(.55, .85, 1.9);
  }
  if (m > 5.5 && m < 6.5) {
    if (n.y > .35) {                                                             // slate, wet: one streak of sky lies down each slope
      c = mix(vec3(.045, .04, .18), vec3(.11, .085, .34), step(.25, lk));
      c = mix(c, vec3(.34, .3, .95), step(.62, noise(vec2(id.x * 2.2 + id.w * 40., id.y * .4))) * step(.15, lk));
      c = mix(c, c * .5, step(abs(fract(id.z * 2.2) - .5), .09));
    } else {
      float u = abs(n.x) > .5 ? id.y : id.x;
      vec2 cell = vec2(floor(u / 1.05 + .5), floor(id.z / 1.7)), f = vec2(fract(u / 1.05 + .5) - .5, fract(id.z / 1.7) - .5);
      float h = hash(cell + floor(id.w * 997.));
      if (h > .74 && abs(f.x) < .2 && abs(f.y) < .26 && id.z < -.8) c = h > .9 ? vec3(1.9, .4, 1.2) : h > .81 ? vec3(.45, .8, 2.) : vec3(1.7, 1.05, .9);
      c = mix(c, vec3(.3, .3, .85), step(-.45, id.z) * step(id.z, 0.) * .6);      // the eaves catch the light
    }
  }
  if (m > 6.5 && m < 7.5) {                                                      // streets that hold the lamps upside down
    vec2 f = abs(fract(p.xz / 9.) - .5);
    float road = 1. - smoothstep(.03, .07, .5 - max(f.x, f.y));
    c = vec3(.022, .016, .075);
    c = mix(c, mix(vec3(.45, .1, .6), vec3(.12, .35, .95), step(.5, noise(p.xz * .05))), road * step(.45, noise(p.xz * vec2(.6, 2.2))));
    ink = 0.;
  }
  // rims: cold lightning from the left, magenta from the bell's side
  float rim = step(.55, graze + wob * .5);
  if (m != 6. && m != 7. && m != 3.) {
    c = mix(c, vec3(.33, .52, 1.5), rim * step(.25, dot(n, vec3(-.9, .2, .38))) * (m < 1.5 ? .8 * step(.74, graze) : .9));
    c = mix(c, vec3(1.5, .2, .85), rim * step(.3, dot(n, vec3(.86, .1, .5))) * (m < 1.5 ? .7 * step(.8, graze) : .9));
  }
  if (m < 2.5 || m > 3.5 && m < 5.5) c = mix(c, c * .55, hatch(.85) * step(lk, -.12) * (1. - smoothstep(14., 40., t)));
  // the break floods what is under it
  if (uA.z > 0. && m > 1.5 && m < 5.5) {
    vec3 L = vec3(AX.x, MY + 2., AX.y) - p; float far = length(L);
    c += vec3(1.1, .14, .72) * uA.z * step(.15, dot(n, L / far) + wob) * (m > 2.5 && m < 3.5 ? .1 : .22) * smoothstep(19., 4., far);
  }
  // the break lights the whole city under it
  if (uA.z > 0. && m > 4.5) c += vec3(.75, .1, .6) * uA.z * step(.3, n.y + wob) * exp(-length(p.xz - AX) / 34.) * (.3 + .7 * step(.45, lk));
  // the ring of light runs over the roofs and leaves them lit behind it
  if (uA.y >= 0. && m > 4.5) {
    float e = length(p.xz - AX) - uA.x, w = 2.5 + uA.x * .035;
    float fade = exp(-uA.y * 1.3), top = .35 + .65 * step(.3, n.y);
    c += (vec3(2.6, 2.1, 2.8) * exp(-e * e / (w * w)) + vec3(1.2, .18, .9) * step(e, 0.) * exp(e * .06) * .8) * fade * top;
  }
  if (uA.w > 0. && m > 3.5 && m < 7.5) c += vec3(.16, .22, .55) * uA.w * step(.45, dot(n, vec3(-.3, .8, .2)) + wob);
  c *= m < 1.5 ? 1. : .9 + .2 * fbm(vec2(dot(p, vec3(3.1, 1.2, 2.2)), dot(p, vec3(-2., 9., 1.4))) * .8);
  if (m == 3.) ink *= step(t, 8.);                                             // a far sheet is thinner than the pen: no outline
  if (m > 1.5 && m < 2.5) ink *= 1. - smoothstep(9., 22., t);
  if (m > 2.1 && m < 2.5) c *= .55;
  return vec4(c, ink);
}

vec3 haze(vec3 rd) {
  float az = atan(rd.x, rd.z);
  return mix(vec3(.028, .024, .12), vec3(.17, .045, .3), pow(max(cos(az), 0.), 3.)) + vec3(.01, .045, .13) * pow(max(sin(-az), 0.), 2.);
}
vec3 heaven(vec3 rd) {
  float az = atan(rd.x, rd.z), el = rd.y / max(length(rd.xz), .12);
  vec2 q = vec2(az * 2.1, el * 3.4);
  vec2 w = vec2(fbm(q + uT * .08), fbm(q + 4.));
  float n = fbm9(q * vec2(1., 1.5) + 1.7 * w);
  vec3 c = mix(vec3(.02, .022, .095), vec3(.075, .13, .45), smoothstep(.3, .72, n));
  c = mix(c, vec3(.55, .025, .4), smoothstep(.36, .72, n + .34 * smoothstep(-.1, .9, el) - .2));
  c = mix(c, vec3(1., .22, .72), smoothstep(.74, .9, n) * smoothstep(.02, .5, el));
  c = mix(c, c * .45, step(.6, fbm(q * vec2(2.3, 5.) + w)) * .7);                // dry dark strokes in the cloud
  float low = exp(-el * el * 26.);
  c = mix(c, haze(rd) * 1.35, low * .8);
  if (el < 0.) c = mix(c, haze(rd), smoothstep(0., -.18, el));
  float open = smoothstep(.04, .3, uA.y);
  return c * mix(vec3(1.), vec3(.17, .3, .56), open);
}
// a fork of lightning down onto a far tower
vec3 bolt(vec3 rd, float t, vec4 w, float seed) {
  vec2 o = w.xy - uEye.xz; float a = dot(rd.xz, rd.xz), tc = dot(o, rd.xz) / a;
  if (tc < 0. || tc > t + 1.) return vec3(0);
  float y = uEye.y + rd.y * tc, up = y - (w.z + 14.);
  if (up < -1. || up > 90.) return vec3(0);
  float k = floor(uT * 12.);
  float j = 11. * (noise(vec2(up * .09, seed + k)) - .5) + 3.6 * (noise(vec2(up * .45, seed * 3. + k)) - .5);
  j *= smoothstep(0., 9., up);
  vec2 side = normalize(vec2(-o.y, o.x));
  float d = abs(dot(uEye.xz + rd.xz * tc - w.xy, side) - j);
  float br = abs(dot(uEye.xz + rd.xz * tc - w.xy, side) - j - max(0., 34. - up) * .5 - 2.5 * (noise(vec2(up * .6, seed)) - .5));
  if (up < 14. || up > 34.) br = 1e3;
  float px = tc / 360. / uLens;
  return vec3(2.6, 2.5, 3.4) * (1. - smoothstep(px * 1.2, px * 2.6, min(d, br * 1.6))) + vec3(.3, .4, 1.3) * exp(-d / 2.2) * .6 + vec3(.1, .1, .6) * exp(-d / 11.) * .2;
}
vec4 air(vec3 rd, float t) {
  if (uB.x > .5) return vec4(uC.rgb, t > 1e4 ? 1. : 0.);
  vec3 c; float a;
  if (t > 1e4) { c = heaven(rd); a = 1.; }
  else {
    float depth = 1. - exp(-max(t - 22., 0.) / 190.);
    float y = uEye.y + rd.y * t;
    float mist = smoothstep(-24., -44., y) * .6 * smoothstep(20., 60., t);
    a = clamp(depth + mist * (1. - depth), 0., .86);
    c = (haze(rd) + vec3(.06, .03, .16) * mist) * mix(vec3(1.), vec3(.34, .5, .74), smoothstep(.04, .3, uA.y));
  }
  vec3 add = vec3(0);
  // lightning in the towers
  if (uB.y < .5) for (int i = 0; i < 4; i++) {
    float on = uA.w * step(.3, hash(vec2(float(i), floor(uT * 8.) + 3.)) + (uA.y >= 0. && uA.y < .45 ? .5 : 0.));
    if (on > 0.) add += bolt(rd, t, TOWER[i].xyzw, 7. * float(i) + 2.) * on;
  }
  // the toll seen: a dome of light bursting from the bell, bright at its rim
  if (uA.y >= .0 && uA.y < .3 && uB.y < .5) {
    vec3 o = AT + vec3(0, 3.6 * BS, 0) - uEye; float tc = dot(o, rd), d = length(o - rd * tc);
    float R = 3. + 70. * uA.y, w = .1 + 1.1 * uA.y, e = d - R + 3. * uA.y * (noise(rd.xy * 26.) - .5), fade = 1. - smoothstep(.12, .3, uA.y);
    if (tc > 0. && t > tc - 2.) add += (vec3(2.6, 2.3, 3.) * (1. - smoothstep(w * .5, w, abs(e))) + vec3(1., .12, .8) * step(e, 0.) * exp(e / (w * 3.)) + vec3(.15, .3, 1.4) * exp(-abs(e - w * 3.) / w)) * fade * .8;
  }
  // the light the bell held, standing in the break: flat hard-edged bands, torn like paint, as wide as the halves are apart
  if (uA.z > 0.) {
    float s = (AX.y - uEye.z) / rd.z;
    if (s > 0.) {
      vec3 q = (uEye + rd * s - AT) / BS;
      float k = uA.z, gap = .08 + 1.05 * k + .16 * k * clamp(7.5 - q.y, 0., 9.);
      float tear = .55 * (noise(vec2(q.y * 2.3 - uT * 7., 1.)) - .5) + .22 * (noise(vec2(q.y * 7. + uT * 11., 4.)) - .5);
      float dx = abs(q.x - crackX(clamp(q.y, -1.1, 7.5)) + tear);
      float tall = smoothstep(9.4, 6.8, q.y), down = smoothstep(-1.7, .9, q.y), seen = t > s ? 1. : .0;
      float wide = gap * (.3 + .7 * smoothstep(-2.5, .6, q.y)) * tall;
      vec3 beam = vec3(3.2, 2.7, 3.1) * (1. - smoothstep(wide * .26, wide * .3, dx)) + vec3(1.5, .2, .95) * (1. - smoothstep(wide * .6, wide * .66, dx)) * .75 + vec3(.35, .06, .8) * (1. - smoothstep(wide * .92, wide, dx)) * .5;
      add += beam * down * seen * min(k * 2.2, 1.);
      add += vec3(.9, .1, .65) * exp(-dx / (.25 + gap * .7)) * .2 * k * tall * down * (t > s - 3. ? 1. : .3);
      // streaks thrown out of the break
      vec2 b = vec2(q.x, q.y - 3.2); float an = atan(b.x, b.y), ray = step(.66, noise(vec2(an * 13., uT * 5.)) * .65 + noise(vec2(an * 31., -uT * 7.)) * .35);
      add += vec3(.6, .2, 1.) * ray * exp(-length(b) / 6.) * smoothstep(gap, gap + 3., length(b)) * k * .3 * (t > s ? 1. : .12);
    }
  }
  // the glow at the mouth while the bell is whole
  {
    vec3 A = AT + vec3(0, .6, 0); float s = max(dot(A - uEye, rd), 0.);
    vec3 q = uEye + rd * s - A;
    add += vec3(.55, .04, .42) * exp(-length(q) / 2.4) * .04 * uB.z * (1. - uA.z) * (t > s - 4. ? 1. : .25);
  }
  float A = max(a, 1e-4);
  return vec4(c + add / (t > 1e4 ? 1. : A), t > 1e4 ? 1. : A);
}
`;

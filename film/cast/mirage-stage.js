// MIRAGE, the hall of leaves, 3.35 to 6.0: one camera move. Her shut eyes in the dark, a blade of light, they open; the lens drops to
// the floor and races back as screens clap open and her sleeve sweeps; a screen thirty metres high drops out of the sky, painted with
// her own sleeping face; its eyes open; he rises into the near corner, his blade into that light.
// World: y up, metres, she stands at the origin. The rooms' axis is turned 25 degrees, so that the walls face the camera where it lands.
import { camera } from "../film.js";
import { at, basis, space, stand } from "../space.js";
import { act, hash, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { NOISE } from "../gl.js";
import * as M from "./mirage.js";

const VM = "#e83b1c", INKC = "#0b090f";
const TALL = 2.3; // her height with the loop of her hair

// ---- the camera: distance from her, angle round her (degrees), height, look height, lens, bank, look pushed left so she stands right --
const KEYS = [
  // t,   r,    ang,  h,    ty,   fov, roll,  pan
  [3.35, 1.4, -13, 1.9, 1.91, 34, 0.11, 0],
  [3.8, 1.24, -7, 1.93, 1.925, 27.5, 0.015, 0],
  [3.92, 1.38, -7, 1.86, 1.86, 32, 0.04, 0],
  [4.13, 2.75, 4, 0.55, 1.15, 50, -0.13, 0],
  [4.42, 3.3, 14, 0.3, 1.3, 52, -0.09, 0],
  [4.64, 3.75, 20, 0.3, 1.65, 55, -0.04, 0.12],
  [4.84, 4.85, 23, 0.45, 2.2, 56, -0.075, 0.5],
  [5.0, 5.6, 25, 0.75, 2.4, 52, 0.015, 0.85],
  [5.45, 5.9, 26, 0.85, 2.42, 49, 0.0, 0.9],
  [6.0, 5.65, 27, 0.9, 2.3, 47.5, -0.022, 0.93],
];
const T = KEYS.map((k) => k[0]), V = KEYS.map((k) => k.slice(1));
// monotone cubic: no key is overshot
const slope = V.map((v, i) => v.map((_, j) => {
  if (i === 0 || i === V.length - 1) { const a = i ? i - 1 : 0; return (0.4 * (V[a + 1][j] - V[a][j])) / (T[a + 1] - T[a]); }
  const a = (v[j] - V[i - 1][j]) / (T[i] - T[i - 1]), b = (V[i + 1][j] - v[j]) / (T[i + 1] - T[i]);
  return a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 2.4 * Math.min(Math.abs(a), Math.abs(b)));
}));
export function view(t) {
  let i = 0;
  while (i < V.length - 2 && t >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = Math.max(0, Math.min(1, (t - T[i]) / h)), u2 = u * u, u3 = u2 * u;
  const [r, ang, y, ty, fov, roll, pan] = V[i].map((x, j) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * slope[i][j] + (-2 * u3 + 3 * u2) * V[i + 1][j] + (u3 - u2) * h * slope[i + 1][j]);
  const a = (ang * Math.PI) / 180;
  return { eye: [r * Math.sin(a), y, r * Math.cos(a)], to: [-pan * Math.cos(a), ty, pan * Math.sin(a)], fov, roll, ang: a };
}

// ---- the hall ----------------------------------------------------------------------------------------------------------------------
// uA: how far open the two wings before her and the first two walls behind; uB: third wall, the colossus' width, fall, lean;
// uC: the two far walls, the ring on the floor, the light on the painting; uD.x: the light of its eyes on the floor
const HALL = `
#define STEPS 150
uniform sampler2D uSil, uFace;
uniform float uWide;
const vec3 L = vec3(-.842, .095, -.531);             // toward the doorway's light, very low
const vec2 LH = vec2(-.846, -.534);
const vec2 DOOR = vec2(-14.07, -8.89);
const vec3 KL = vec3(-.86, .2, .47);                  // the painted key on the screens
const vec2 RT = vec2(.9063, -.4226), TC = vec2(.4226, .9063);
#define LACQUER vec3(.022, .018, .034)
#define VERM vec3(.91, .23, .11)
vec4 gId;
// half a folding screen, mirrored: n leaves of width w zigzag from the outer post xo in to xi, on depth z0
float screen(vec3 q, float z0, float xi, float xo, float n, float w, float H, float kind, float d) {
  if ((kind == 3. || kind == 4.) && q.x < 0.) xi *= 2.1; // the first two walls stand wider on the doorway's side
  float X = abs(q.x), dz = q.z - z0, c = (xo - xi) / n, b = sqrt(max(w * w - c * c, .02));
  float e = abs(dz) - b * .5 - .25;
  if (e > d) return d;
  if (e < .25) {
    float s = (xo - X) / c, tri = abs(fract(s * .5) * 2. - 1.);
    e = abs(dz - b * (tri - .5)) * c / w - .07;
    e = max(e, max(max(xi - X, X - xo), max(q.y - H, -q.y - .3)));
    if (e < d) gId = vec4(kind, s * w, fract(s), H);
  }
  return min(d, e);
}
float doorway(vec3 p, float d) {
  vec2 r = p.xz - DOOR; vec3 l = vec3(dot(r, vec2(-LH.y, LH.x)), p.y, dot(r, LH));
  if (length(l.xz) - 2.6 > d) return d;
  float f = min(box(l - vec3(-1.28, 4.8, 0), vec3(.2, 4.9, .24), .03), box(l - vec3(1.28, 4.8, 0), vec3(.2, 4.9, .24), .03));
  f = min(f, box(l - vec3(0, 9.75, 0), vec3(2.05, .3, .3), .03));
  f = min(f, box(l - vec3(0, 10.45, 0), vec3(1.65, .13, .2), .03));
  if (f < d) { d = f; gId = vec4(8, l.x, l.y, 0); }
  float g = box(l - vec3(0, 4.7, .06), vec3(1.09, 4.76, .04), 0.);
  if (g < d) { d = g; gId = vec4(9, l.x, l.y, 0); }
  return d;
}
// the screen of screens: falls out of the sky, unfurling, and leans out over her
float colossus(vec3 q, float d) {
  if (uB.y < .01) return d;
  vec3 r = q - vec3(0, -.2 + 18. * (1. - uB.z), -19.);
  float c = cos(uB.w), s_ = sin(uB.w);
  vec3 l = vec3(r.x, r.y * c + r.z * s_, -r.y * s_ + r.z * c);
  float s = (l.x + 17.) / 5.6667, tri = abs(fract(s * .5) * 2. - 1.), amp = 1.3 + 3. * clamp(1. - uB.y, 0., 1.);
  float e = abs(l.z - amp * (tri - .5)) / sqrt(1. + amp * amp / 32.) - .16;
  e = max(e, max(abs(l.x) - 17. * uB.y, max(l.y - 27., -l.y - .3)));
  if (e < d) { d = e; gId = vec4(10, l.x, l.y, s); }
  return d;
}
float map(vec3 p) {
  if (p.y < -.45) return 2e4; // under the floor there is nothing: the floor itself is painted in air()
  vec3 q = vec3(dot(p.xz, RT), p.y, dot(p.xz, TC));
  float d = 60.;
  d = screen(q, 3., 2.3 * uA.x, 17., 7., 2.5, 8.5, 1., d);
  d = screen(q, 5.5, 4.8 * uA.y, 17., 7., 2.5, 10., 2., d);
  d = screen(q, -3.8, (3.3 + 5.1 * uWide) * uA.z, 30., 10., 3.09, 11., 3., d);
  d = screen(q, -9., (3.6 + 6.8 * uWide) * uA.w, 30., 10., 3.09, 12.6, 4., d);
  d = screen(q, -15.5, (3.9 + 9.1 * uWide) * uB.x, 30., 10., 3.09, 13.6, 5., d);
  d = screen(q, -25., (4.4 + 3.6 * uWide) * uC.x, 33., 10., 3.4, 14., 6., d);
  d = screen(q, -33., (5. + 5. * uWide) * uC.y, 36., 10., 3.7, 15., 7., d);
  d = doorway(p, d);
  d = colossus(q, d);
  return d;
}

// ---- paint -------------------------------------------------------------------------------------------------------------------------
float brush(float d, vec2 P) { return smoothstep(.05, -.03, d + .16 * (noise(P * vec2(8., 3.)) - .5) + .1 * (noise(P * 1.7) - .5)); }
float reeds(vec2 P, float x0) {
  float ink = 0.;
  for (int i = 0; i < 9; i++) {
    float f = float(i), h = 2.6 + 6. * hash(vec2(f, 2.)), y = clamp(P.y / h, 0., 1.), lean = (hash(vec2(f, 5.)) - .35) * 3.6;
    float x = x0 + f * .62 + lean * y * y;
    if (P.y < h) ink = max(ink, brush(abs(P.x - x) - .12 * (1. - y * y), P));
  }
  return ink;
}
float ridgeline(vec2 P, float base, float amp, float wide) {
  float y = base + amp * (noise(vec2(P.x * .23, base)) - .35) + amp * .4 * noise(vec2(P.x * .8, base + 3.));
  float d = P.y - y;
  float line = brush(abs(d) - wide * (.35 + noise(vec2(P.x * .9, 2.))), P);
  return max(line * .85, (.3 + .06 * base) * step(d, 0.));
}
vec2 silUv(float u, float v) { return vec2(.5 + u * 210. / 1280., 1. - (640. - v * 210.) / 720.); }
vec4 screenPaint(vec3 p, vec3 n, float t) {
  int k = int(gId.x + .5); float m = gId.y, u = gId.z, H = gId.w;
  float w = k < 3 ? 2.5 : k < 6 ? 3.09 : k == 6 ? 3.4 : 3.7;
  float len = w * (k < 3 ? 7. : 10.), in_ = len - m; // metres of paper from the middle edge
  float key = step(.22, dot(n, KL));
  vec3 paper = key > .5 ? vec3(.5, .475, .555) : vec3(.165, .148, .232);
  paper += vec3(.34, .33, .33) * key * exp(-length(p.xz - DOOR) / 8.);
  // washed darker up the cliff, a floor bounce at the foot
  paper *= mix(1.14, .56, smoothstep(1.5, H, p.y));
  paper *= .93 + .14 * fbm(vec2(m * 1.3, p.y * .5));
  vec2 P = vec2(in_, p.y);
  float ink = 0.;
  if (k == 3) {
    vec2 r = P - vec2(0., 5.4); float an = atan(r.y, r.x), turn = fract((an + 2.2) / 6.2832);
    ink = brush(abs(length(r) - 4.7) - .7 * (1. - .85 * turn) - .05, P) * step(turn, .93);
  } else if (k == 4) ink = max(reeds(P, 3.4), ridgeline(P, .9, 1.2, .08));
  else if (k == 5) ink = max(ridgeline(P, 3.6, 4.6, .16), ridgeline(P, 1.4, 2., .09));
  else if (k > 5) ink = ridgeline(P, 4.5, 6., .25);
  vec3 col = mix(paper, paper * .1, ink * .92);
  // dry hatching on the faces turned from the door
  col *= 1. - (1. - key) * .22 * step(.6, noise(vec2((m + p.y * .45) * 7., p.y * .8)));
  if (k == 4) { float R = length(P - vec2(0., 4.6)) - 2.7; col = mix(col, VERM * (key > .5 ? .74 : .46), (1. - smoothstep(-.03, .03, R + .12 * (noise(P * 4.) - .5))) * (1. - ink)); }
  // the seal, one vermilion square a wall
  vec2 sq = abs(P - vec2(k == 3 ? 6.4 : 3.4, k == 3 ? 2.1 : 4.4)) - .3;
  if (k >= 3 && max(sq.x, sq.y) < 0.) col = VERM * (key > .5 ? .95 : .55);
  float e = min(u, 1. - u) * w;
  if (k >= 3 && in_ < .3) return vec4(in_ < .2 ? VERM * (key > .5 ? .95 : .62) : LACQUER, 1);
  float lac = max(max(step(H - .5, p.y), step(p.y, .34)), step(e, .11));
  col = mix(col, LACQUER, lac);
  float lamp = key * .75 + .25;
  col = mix(col, vec3(.86, .84, .86) * lamp, step(abs(p.y - (H - .55)), .035 + t * .0006));
  col = mix(col, vec3(.97, .95, .93), step(abs(p.y - (H - .06)), .05 + t * .0012));
  col = mix(col, vec3(.8, .78, .82), key * step(abs(e - .17), .025 + t * .0006) * step(p.y, H - .5));
  if (k < 3) { col *= .34; col = mix(col, vec3(.2, .17, .27), ridgeline(P, 1.7, 2.8, .1)); col = mix(col, vec3(.13, .11, .19), ridgeline(P, 4.6, 3.4, .06) * step(1.9 + P.y * .1, P.x)); col = mix(col, vec3(.95, .93, .92), step(abs(e - .15), .03) * step(.34, p.y)); col = mix(col, VERM * .8, step(abs(e - .34), .022) * step(.34, p.y) * step(p.y, H - .5)); }
  return vec4(col, 1);
}
vec3 haze(vec3 col, float t) { return mix(col, vec3(.028, .022, .045), smoothstep(11., 62., t) * .93); }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p);
  int k = int(gId.x + .5);
  if (k == 9) {
    vec2 g = vec2(gId.y, gId.z);
    float bar = max(step(abs(fract(g.x / .54 + .5) - .5) * .54, .025), step(abs(fract(g.y / .9) - .5) * .9, .022));
    vec3 c = mix(vec3(1.22, 1.19, 1.13), vec3(.92, .9, .9), smoothstep(1., 9., g.y)) * (.96 + .08 * fbm(g * 3.));
    c = mix(c, vec3(.42, .39, .46), bar * .8);
    return vec4(mix(c, LACQUER, step(abs(g.x), .045)), 0.);
  }
  if (k == 8) return vec4(mix(LACQUER, vec3(.9, .88, .86), step(abs(gId.y), 1.15) * step(gId.z, 9.5)), 1.);
  if (k == 10) {
    float x = gId.y, y = gId.z, u = fract(gId.w);
    vec2 uv = vec2(x / 34. + .5, y / 27.);
    vec3 col = textureLod(uFace, uv, clamp(log2(t / 360. / uLens * 37.), 0., 6.) - .6).rgb;
    col *= mod(floor(gId.w), 2.) < .5 ? 1. : .9;
    col *= .94 + .1 * fbm(vec2(x * 2.2, y * .6));
    col *= mix(vec3(.29, .28, .43), vec3(1.), uC.w); // asleep it stands in moonlight; its eyes open and it is lit
    col *= 1. - .45 * smoothstep(.02, .006, min(u, 1. - u));
    float e = min(17. - abs(x), 27. - y);
    col = mix(col, VERM, step(e, .85));
    col = mix(col, LACQUER, step(e, .62));
    col = mix(col, vec3(.95), step(abs(e - .3), .05));
    return vec4(col, 1.);
  }
  vec4 c = screenPaint(p, n, t);
  return vec4(haze(c.rgb, t), 1. - .75 * smoothstep(14., 48., t));
}
vec3 night(vec3 rd) {
  vec3 c = vec3(.008, .007, .013) + vec3(.05, .048, .07) * smoothstep(.3, 0., abs(rd.y)) * (.7 + .6 * fbm(rd.xy * vec2(3., 14.)));
  vec2 g = vec2(atan(rd.z, rd.x), rd.y) * 70.; vec2 i = floor(g);
  if (hash(i) > .965) c += vec3(.55, .54, .6) * smoothstep(.14, .04, length(fract(g) - .5 - (hash2(i) - .5) * .5));
  return c;
}
vec3 floorPaint(vec3 q, vec3 rd, float tf) {
  vec2 r = vec2(dot(q.xz, RT), dot(q.xz, TC));
  float away = length(q.xz);
  vec3 col = mix(vec3(.36, .33, .44), vec3(.15, .13, .22), smoothstep(2., 24., away));
  col *= .9 + .2 * fbm(q.xz * vec2(.7, .7));
  // boards running into the rooms, so that the rush back is felt
  float fade = 1. - smoothstep(7., 24., tf), id = floor(r.x / .9);
  float seam = max(smoothstep(.484, .5, abs(fract(r.x / .9) - .5)), smoothstep(.4965, .5, abs(fract(r.y / 4.6 + hash(vec2(id, 1.))) - .5)));
  col *= 1. - .42 * seam * fade;
  col *= .93 + .12 * step(.5, hash(vec2(id, floor(r.y / 4.6 + hash(vec2(id, 1.))))));
  // the polish: what stands on it, upside down, dragged downward a little
  vec3 rr = normalize(vec3(rd.x + .016 * (noise(q.xz * vec2(7., 7.)) - .5), -rd.y, rd.z));
  float tr = .03; bool hit = false;
  for (int i = 0; i < 44; i++) { float d = map(q + rr * tr); if (d < .006 + .0015 * tr) { hit = true; break; } tr += d; if (tr > 40.) break; }
  vec3 ref = night(rr);
  if (hit) { vec3 h = q + rr * tr; ref = skin(h, normal(h, .008 + .001 * tr), rr, tf + tr).rgb; }
  float gloss = .34 + .3 * pow(clamp(1. + rd.y, 0., 1.), 5.);
  col = mix(col, ref, gloss * (1. - .5 * smoothstep(.62, .8, noise(q.xz * vec2(1.3, .5)))));
  // the doorway's light laid across the floor, spreading as it goes
  float s = dot(DOOR - q.xz, LH) / dot(L.xz, LH), lamp = 0.;
  if (s > .3) {
    vec3 h = q + L * s; float a = dot(h.xz - DOOR, vec2(-LH.y, LH.x)), w = 1.3 + .1 * max(s - 9., 0.);
    lamp = smoothstep(w, w - .08 - .004 * s, abs(a) + .1 * (noise(vec2(s * 3., a * 9.)) - .5)) * smoothstep(9.6, 9.3, h.y);
    if (lamp > 0.) lamp *= shadow(q + vec3(0, .04, 0), L, s - .6);
  }
  col = mix(col, vec3(.95, .92, .88), lamp * (.78 - .24 * smoothstep(8., 34., away)));
  // the fall of the great screen rings the floor
  float R = uC.z, wave = smoothstep(.5 + R * .03, 0., abs(length(r - vec2(0, -19.)) - R + .4 * noise(q.xz * 3.))) * exp(-R / 18.) * step(.01, R);
  col += vec3(.95, .9, .9) * wave;
  // her shadow in it, thirty metres of it
  float s2 = dot(-q.xz, LH) / dot(L.xz, LH);
  if (s2 > 0. && s2 < 42.) {
    vec3 h = q + L * s2; float a = dot(h.xz, vec2(-LH.y, LH.x)), soft = .004 + .0028 * s2;
    float sh = 0.;
    for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i == 1 || i == 2 ? 1. : -1.) * soft; sh += texture(uSil, silUv(a + o.x, h.y + o.y)).a; }
    col = mix(col, vec3(.035, .024, .075), smoothstep(.3, .7, sh * .25) * .92);
  }
  // the light of its two eyes raking down the floor toward us
  if (uD.x > 0.) {
    float z = r.y + 19., w = .5 + .035 * z, x = abs(abs(r.x) - 3.4 - .02 * z) + .3 * (noise(vec2(r.x * 3., r.y * .4)) - .5);
    float beam = smoothstep(w, w - .06, x) * step(0., z), core = smoothstep(w * .4, w * .4 - .05, x) * step(0., z);
    col = mix(col, vec3(.86, .85, 1.), uD.x * (.34 * beam + .3 * core));
  }
  col *= 1. - .72 * smoothstep(.95, .12, length(q.xz * vec2(1., 1.25)));
  // her own image in the polish
  vec2 fh = normalize(uFwd.xz);
  float s3 = dot(-q.xz, fh) / dot(rr.xz, fh);
  if (s3 > 0. && (!hit || s3 < tr)) {
    vec3 h = q + rr * s3; vec2 uv = silUv(dot(h.xz, vec2(-fh.y, fh.x)) + .012 * sin(h.y * 23. + q.x * 9.), h.y);
    if (uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1.) { vec4 c = texture(uSil, uv); col = col * (1. - .62 * c.a) + c.rgb * .62 * (1. - .4 * smoothstep(0., 2.2, h.y)); }
  }
  return haze(col, tf);
}
vec4 air(vec3 rd, float t) {
  float tf = rd.y < -1e-4 ? -uEye.y / rd.y : 1e9, a = 0.;
  vec3 col = vec3(0);
  if (tf < t) { col = floorPaint(uEye + rd * tf, rd, tf); a = 1.; t = tf; }
  else if (t > 1e4) { col = night(rd); a = 1.; }
  // the haze round the doorway
  vec2 o = uEye.xz - DOOR, dh = rd.xz; float tc = clamp(-dot(o, dh) / dot(dh, dh), 0., t);
  vec3 pc = uEye + rd * tc; float dd = length(pc.xz - DOOR), dy = max(pc.y - 9.2, 0.);
  float g = (exp(-(dd * dd + dy * dy) / 1.7) * .26 + exp(-(dd + dy) / 3.6) * .1) * smoothstep(.3, 2., tc);
  vec3 lampc = vec3(.93, .91, .9);
  return a > 0. ? vec4(mix(col, lampc, g), 1.) : vec4(lampc, g);
}
`;

const HEAD = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
${NOISE}
vec2 px() { return vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720); }
`;

// behind the close-up: black lacquer, and the tall doorway at the left edge that the blade of light comes from. uK its light
const BACK = HEAD + `
uniform float uK; uniform vec2 uJolt;
void main() {
  vec2 p = px() - uJolt * .5;
  vec3 col = vec3(.02, .016, .038) + vec3(.07, .055, .13) * smoothstep(1000., 80., length(p - vec2(90., 420.))) * uK;
  col *= .8 + .4 * fbm(p * vec2(.004, .014));
  // the leaves of a screen standing far back, only their edges lit
  float s = (p.x - 190.) / 236., e = abs(fract(s) - .5) * 236.;
  col = mix(col, col * 1.7, step(mod(floor(s), 2.), .5));
  col += vec3(.16, .14, .26) * step(117., e) * step(0., s);
  float x = p.x - 66. + (p.y - 360.) * .03;
  float bars = max(step(abs(fract(x / 38. + .5) - .5) * 38., 2.4), step(abs(fract(p.y / 92.) - .5) * 92., 2.6));
  vec3 lamp = mix(vec3(1.18, 1.15, 1.12), vec3(.5, .45, .66), bars) * (.93 + .1 * fbm(p * .02));
  col = mix(col, vec3(.012, .01, .022), step(abs(x), 68.));
  col = mix(col, lamp * uK, step(abs(x), 54.));
  col += vec3(.3, .27, .42) * exp(-max(abs(x) - 54., 0.) / 46.) * step(54., abs(x)) * uK;
  o = vec4(col, 1);
}`;

// the slam's smoke, from the foot of the great screen (uA: its two ends on the sheet). uB: height in px, how far it has rolled
const DUST = HEAD + `
uniform vec4 uA, uB;
void main() {
  vec2 p = px();
  float u = (p.x - uA.x) / (uA.z - uA.x), base = mix(uA.y, uA.w, u) + 14., up = base - p.y;
  vec3 col = vec3(0); float a = 0.;
  for (int i = 0; i < 2; i++) {
    float f = float(i), x = p.x + 7. * (noise(p * .04 + f) - .5) * 3. + (p.x - 640.) * -.25 * uB.y + f * 317.;
    float wob = 2.5 * noise(vec2(x * .006, f)), billow = .6 * sqrt(abs(sin(x * .019 + wob))) + .4 * sqrt(abs(sin(x * .047 - wob * 2.)));
    float h = uB.x * (1. - .42 * f) * (.1 + 1.3 * noise(vec2(x * .0075, 4. + f))) * (.35 + .9 * billow);
    h *= smoothstep(-.05, .2, u) * smoothstep(1.05, .8, u);
    float d = up - h, in_ = step(d, 0.) * step(-6., up) * step(2., h);
    vec3 tone = i == 0 ? vec3(.36, .33, .47) : vec3(.82, .8, .86);
    tone *= 1. - .16 * step(up, h * .45 + 14. * (noise(p * .03) - .5));
    tone = mix(tone, vec3(.035, .024, .06), step(-4.5, d));
    col = mix(col, tone, in_); a = max(a, in_);
  }
  o = vec4(col * a, a);
}`;

// her, lit. uA: the blade of light (centre x on the eye line, half width, lean, how dark the rest is). uB: rim px, rim, halo px, halo;
// uC the halo's colour. Two flat tones: what the light misses goes indigo, never grey
const LIGHT = HEAD + `
uniform sampler2D uTex; uniform vec4 uA, uB; uniform vec3 uC; uniform float uTop;
void main() {
  vec2 p = px();
  vec4 c = texture(uTex, vUv);
  float band = abs(p.x - uA.x + (p.y - 360.) * uA.z) - uA.y + 9. * (noise(p * vec2(.015, .05)) - .5);
  float lit = 1. - smoothstep(-1.5, 1.5, band);
  vec3 col = c.rgb * mix(vec3(1), mix(vec3(.5, .49, .65), vec3(1.04, 1.02, .99), lit), uA.w);
  // hatching along the edge of the shade
  col *= 1. - .22 * uA.w * (1. - lit) * step(band, 46.) * step(.55, noise(vec2((p.x + p.y * .7) * .22, p.y * .012)));
  col += c.a * vec3(.9, .85, .8) * (1. - smoothstep(.5, 3., abs(band))) * uA.w * .28;
  float off = texture(uTex, vUv + vec2(-uB.x / 1280., uB.x * .45 / 720.)).a;
  if (uTop > 0.) off = min(texture(uTex, vUv + vec2(-.7, .8) * uB.x / vec2(1280, 720)).a, texture(uTex, vUv + vec2(.7, .8) * uB.x / vec2(1280, 720)).a); // lit from behind and above
  col = mix(col, vec3(1.05, 1.02, 1.) * c.a, (1. - off) * uB.y);
  float a = c.a, near = 0.;
  if (uB.w > 0.) {
    for (int i = 0; i < 12; i++) { float th = float(i) * .5236; near = max(near, texture(uTex, vUv + vec2(cos(th) / 1280., sin(th) / 720.) * uB.z).a); }
    float h = max(near - c.a, 0.) * uB.w;
    col += uC * h; a += h;
  }
  o = vec4(col, a);
}`;

export function load(F) {
  space(F, "MI_HALL", HALL);
  F.air.MI_BACK = F.g.pass(BACK);
  F.air.MI_LIGHT = F.g.pass(LIGHT);
  F.air.MI_DUST = F.g.pass(DUST);
  F.hallT = F.g.target(Math.round(F.paint.w * 0.7), Math.round(F.paint.h * 0.7));
  F.sil = F.g.target(1280, 720);
  F.face = F.g.target(1280, 1016, true);
  F.hero = F.g.target(F.paint.w, F.paint.h);
}

function march(F, v, u) {
  const { f, r, u: up, lens } = basis(v);
  F.g.draw(F.air.MI_HALL, F.hallT, { uK: 1, uEye: v.eye, uRight: r, uUp: up, uFwd: f, uLens: lens, uRange: [0.05, 1e4], uJolt: F.jolt, uInk: 2.2, uStep: 1, uSil: F.sil, uFace: F.face, ...u });
  F.g.draw(F.air.COPY, F.paint, { uTex: F.hallT });
}

// ---- the painting on the colossus: her asleep, a vermilion sun behind her, a sea of black ink under her chin ---------------------
const oval = (x, y, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i * 6.2832) / n), y + ry * Math.sin((i * 6.2832) / n)]);
// head coords to the painting's sheet; the sheet's 1280 x 720 is stretched over 34 x 27 m
const PX = 2.12, PY = 1.5, PTOP = 25;
const EYES = [579, 701].map((x) => [640 + PX * (x - 640), PTOP + PY * 199]);
function painting(F, t, shut) {
  const P = F.P, open = shut < 0.5;
  F.g.clear(F.face, [0.9, 0.885, 0.87, 1]);
  P.fill(oval(640, 262, 585, 415, 40), { col: VM, wob: 1.2 });
  // ink rays off the sun once she wakes, brush clouds before
  if (open) for (let i = 0; i < 30; i++) { const a = -3.5 + i * 0.138, c = Math.cos(a), s = Math.sin(a), r = 540 + 90 * hash(i); P.line([[640 + c * r, 250 + s * r * 0.7], [640 + c * 1100, 250 + s * 770]], [3, 16 + 30 * hash(i + 2)], "#17141f", { wob: 2 }); }
  else for (let i = 0; i < 9; i++) { const x = 40 + 1200 * hash(i + 3), y = 40 + 300 * hash(i + 17), l = 80 + 180 * hash(i); P.line([[x - l, y], [x, y - 8], [x + l, y + 4]], [0, 11, 0], "#6d6976", { a1: 0.7, wob: 2 }); }
  P.flush(F.face);
  M.head(P, { t: t * 0.6, shut, mood: "calm", wind: 0.7, yaw: -0.04, rim: "#ffffff", glow: open ? 1 : 0, look: [0, 0.25], length: 900 });
  P.flush(F.face, [PX, 0, 0, 0, PY, 0, 640 - PX * 640, PTOP, 1]);
  // the sea she sleeps over: three swells, black, with white crests
  for (const [y, amp, col, w] of [[528, 30, "#2b2836", 9], [580, 38, "#14111d", 7], [650, 30, "#08060d", 5]]) {
    const top = Array.from({ length: 17 }, (_, i) => [i * 86 - 40, y + amp * Math.sin(i * 1.9 + y) * (i % 2 ? 1 : 0.4) + 14 * Math.sin(i * 0.7 + t * 2)]);
    P.fill([...top, [1340, 760, 1], [-60, 760, 1]], { col, wob: 3 });
    P.line(top, [2, w * 0.7, 2, w * 0.7, 2, w * 0.7, 2], "#77737f", { wob: 2 });
  }
  if (open) for (const [x, y] of EYES) {
    P.fill(oval(x, y, 60, 26), { col: [0.22, 0.22, 0.34], add: 1, soft: 40, wob: 0 });
  }
  P.flush(F.face);
  F.g.mip(F.face);
}
// where a point of the painting hangs in the world
function onColossus([sx, sy], fall, lean) {
  const lx = (sx / 1280 - 0.5) * 34, ly = (1 - sy / 720) * 27;
  const qy = ly * Math.cos(lean) - 0.2 + 18 * (1 - fall), qz = -19 + ly * Math.sin(lean);
  return [0.9063 * lx + 0.4226 * qz, qy, -0.4226 * lx + 0.9063 * qz];
}

// ---- her ---------------------------------------------------------------------------------------------------------------------------
const keyAt = (d, keys) => keys.reduce((v, k) => (d >= k[0] - 1e-6 ? k : v), keys[0]);
const SWING = [[3.35, 0.75], [4.167, 0.9], [4.25, 1.15], [4.333, 1.45], [4.458, -0.35], [4.5, -1.12], [4.583, -1.0], [4.667, -0.86], [4.833, -0.55], [5.0, -0.2], [5.167, 0.16], [5.583, 0.1]];
function acting(t, v) {
  const d = twos(t), one = twos(t, 24), power = one >= 4.125;
  const shut = one < 3.78 ? 1 : one < 3.82 ? 0.62 : one < 3.86 ? 0.3 : 0;
  const swing = keyAt(one, SWING)[1], before = keyAt(one - 1 / 24, SWING)[1];
  const q = {
    t: d, pose: power ? "power" : "stand", mood: power ? "power" : "calm", open: one < 4.45 ? 0.25 : 0.92, lift: smooth(4.0, 4.2, d),
    swing, shut, yaw: -0.52 * v.ang + 0.04, pitch: mix(-0.06, 0.07, smooth(3.8, 4.0, d)), roll: mix(-0.05, 0.05, smooth(3.82, 4.1, d)),
    wind: mix(1.1, 2.2, smooth(3.9, 4.3, d)) + 1.6 * smooth(5.15, 5.25, d), stream: power ? -0.74 : mix(-0.08, -0.45, smooth(3.92, 4.2, d)),
    glow: 0.35 * smooth(3.86, 4.0, t), rim: "#ffffff", look: [mix(-0.7, 0.05, smooth(3.86, 4.02, d)), 0],
  };
  const keys = [[3.35, 0, 0, 0], [3.84, -0.012, 0.004, 0], [4.08, 0.04, 0.05, 0.03], [4.25, -0.06, 0.07, 0.03], [4.34, -0.14, 0.14, 0.05], [4.46, 0.11, -0.02, -0.045], [4.85, 0.03, 0.02, 0], [5.16, -0.05, 0.012, 0.02]];
  return { q, keys, smear: power && Math.abs(before - swing) > 0.6 && one < 4.6 ? [before, swing] : null };
}
function herself(P, t, her, h) {
  P.with(act(t, { x: 640, foot: 700, top: 700 - h * 0.93, keys: her.keys, snap: 4.5, breath: 0.5 }), () => M.figure(P, { ...her.q, x: 640, y: 700, h }));
}
// a point of the figure (690 tall on (640, 700)) at height h on the sheet
const scaled = (h) => (x, y) => [640 + ((x - 640) * h) / 690, 700 + ((y - 700) * h) / 690];

// the long sleeve: silk flung from her wrist, turning over as it goes, its vermilion lining showing at every turn
function silk(P, t, h, swing) {
  const out = outCubic(ramp(4.48, 4.62, t)), len = 1 - smooth(4.7, 4.99, t);
  if (out <= 0 || len <= 0.08) return;
  // it starts at her wrist: where the fan arm's swing has carried the hand, seen from the shoulder
  const c = Math.cos(swing), d = Math.sin(swing), hx = 695 + 1.1 * (202 * c + 47 * d) - 700, hy = 225 + 0.96 * (202 * d - 47 * c) - 232;
  const a0 = Math.atan2(hy / 0.82, hx / 1.12), r0 = Math.hypot(hx / 1.12, hy / 0.82), n = 26;
  const spine = (s) => { const a = a0 + 3.5 * s * out, r = r0 + 250 * s ** 0.8 * out + 40 * s * Math.sin(s * 9 - t * 16); return [700 + r * Math.cos(a) * 1.12, 232 + r * Math.sin(a) * 0.82]; };
  const wide = (s) => (8 + 62 * Math.sin(Math.PI * Math.min(0.96, 0.04 + s / len)) ** 0.8) * Math.min(1, len * 1.6);
  const turn = (s) => Math.cos(s * 7.4 - t * 11);
  const edge = (s, side) => { const [x, y] = spine(s), [x1, y1] = spine(s + 0.02), l = Math.hypot(x1 - x, y1 - y) || 1, w = wide(s) * turn(s) * side; return [x - ((y1 - y) / l) * w, y + ((x1 - x) / l) * w]; };
  P.with(scaled(h), () => {
    let from = 0;
    for (let i = 1; i <= n; i++) {
      if (i < n && Math.sign(turn((i / n) * len)) === Math.sign(turn(((i - 1) / n) * len))) continue;
      const to = (i / n) * len, us = Array.from({ length: 9 }, (_, j) => from + ((to - from) * j) / 8), back = turn((from + to) / 2) < 0;
      const a = us.map((s) => edge(s, 1)), b = us.map((s) => edge(s, -1));
      P.fill([...a, ...b.reverse()], { col: back ? VM : "#f7f5f1", col2: back ? "#8f1a0e" : "#b5b2c0", grad: [...spine(from), ...spine(to)], ink: INKC, inkW: 5, wob: 0.6 });
      for (const k of [0.45, -0.3]) P.line(us.slice(1, 8).map((s) => edge(s, k)), [0, 4.4, 0], INKC, { wob: 0.5 });
      from = to;
    }
  });
}
// the sweep itself, written on the air in one dry stroke of a great brush
function stroke(P, t, h) {
  const lead = outCubic(ramp(4.44, 4.6, t)), tail = ramp(4.54, 4.86, t) ** 1.3;
  if (lead <= 0 || tail >= 1) return;
  P.with(scaled(h), () => {
    for (let i = 0; i < 13; i++) {
      const r = 318 + i * 15 + 22 * hash(i + 5), a0 = mix(1.15, -3.55, tail) - 0.4 * hash(i + 9), a1 = mix(1.15, -3.55, lead) + 0.5 * hash(i);
      if (a0 - a1 < 0.15) continue;
      const q = Array.from({ length: 15 }, (_, j) => { const a = mix(a0, a1, j / 14); return [700 + r * 1.1 * Math.cos(a), 250 + r * 0.9 * Math.sin(a)]; });
      const fat = i > 2 && i < 9 ? 22 : 7 + 6 * hash(i + 2), col = i === 3 || i === 9 ? VM : i === 12 || i === 0 ? INKC : "#f7f5f8";
      P.line(q, [0, fat * 0.25, fat * 0.6, fat, fat * 0.3].map((w) => w * (1 - 0.7 * tail)), col, { wob: 1.6, a1: 0.95 });
    }
  });
}

// ---- what flies --------------------------------------------------------------------------------------------------------------------
// three painted leaves torn loose by the sweep, huge, close past the lens, each with its brush mark
function sheets(F, t) {
  const age = t - 4.54;
  if (age < 0 || age > 0.4) return;
  F.cels((P) => {
    for (const [x0, y0, vx, vy, r, th0, spin] of [[210, 150, -560, -190, 290, 0.5, 2], [1130, 610, 520, 300, 420, -0.4, -1.6], [1150, 70, 380, -280, 210, 1.1, 2.6]]) {
      const u = outCubic(age / 0.62), x = x0 + vx * u, y = y0 + vy * u, k = r * (0.62 + 0.38 * smooth(0, 0.12, age)), th = th0 + spin * age, c = Math.cos(th), s = Math.sin(th);
      const at_ = (a, b) => [x + (a * c - b * 0.62 * s) * k, y + (a * s + b * 0.62 * c) * k];
      // screen paper torn off its frame: three ragged edges and the lacquer it still hangs on
      const tear = (a0, b0, a1, b1, n) => Array.from({ length: n }, (_, i) => { const f = i / n, j = i ? 0.075 * (i % 2 ? 1 : -1) * (0.4 + hash(i * 7.3 + x0 + a0 * 31)) : 0; return [...at_(mix(a0, a1, f) + j * (b1 - b0), mix(b0, b1, f) - j * (a1 - a0)), i ? 0 : 1]; });
      const leaf = [...tear(-0.5, -0.62, 0.5, -0.6, 6), ...tear(0.5, -0.6, 0.36, 0.66, 9), ...tear(0.36, 0.66, -0.52, 0.5, 7), [...at_(-0.52, 0.5), 1]];
      for (const i of [0, 6]) P.line([leaf[i], [leaf[i][0] - vx * 0.34, leaf[i][1] - vy * 0.34]], [9, 0], "#f4f2f8", { a1: 0.7, wob: 0 });
      P.fill(leaf, { col: "#eceaf1", col2: "#77728a", grad: [...at_(-0.5, -0.6), ...at_(0.5, 0.6)], ink: INKC, inkW: 8, wob: 0.6 });
      P.fill(oval(0, 0, 0.3, 0.3, 20).map(([a, b]) => at_(a + 0.14, b - 0.16)), { col: VM, clip: leaf, wob: 1 });
      for (const [b, w] of [[0.12, 0.13], [0.3, 0.07], [0.44, 0.035]]) P.line([at_(-0.6, b + 0.14), at_(-0.3, b - 0.14), at_(0.02, b + 0.08), at_(0.3, b - 0.16), at_(0.62, b)], [0, k * w, k * w * 0.4, k * w, 0], INKC, { clip: leaf, wob: 2 });
      P.fill([at_(-0.54, -0.64), at_(-0.4, -0.62), at_(-0.43, 0.53), at_(-0.56, 0.52)].map((q) => [...q, 1]), { col: INKC, wob: 0.5 });
      P.line([at_(-0.45, -0.6), at_(-0.48, 0.5)], [3, 3], VM, { wob: 0 });
    }
  });
}
const CLAPS = [[4.17, -3.8, 3.3, 11], [4.35, -9, 3.6, 12.6], [4.53, -15.5, 3.9, 13.6]];
function claps(F, v, t) {
  F.cels((P) => {
    for (const [t0, z, a, H] of CLAPS) for (const s of [-1, 1]) {
      const age = t - t0;
      if (age < 0 || age > 0.13) continue;
      const x = s * a * (s < 0 && z > -12 ? 2.1 : 1), w = (y) => at(v, [0.9063 * x + 0.4226 * z, y, -0.4226 * x + 0.9063 * z]), lo = w(0), hi = w(H), f = 1 - age / 0.14;
      if (lo.z < 1.2) continue;
      P.line([[lo.x, lo.y + 20], [(lo.x + hi.x) / 2, (lo.y + hi.y) / 2], [hi.x, hi.y - 20]], [0, 26 * f, 0], "#f7f5ff", { add: 1, a1: 0.9 * f, wob: 0 });
      for (let i = 0; i < 7; i++) { const th = -3.14 * hash(i + z + s), r0 = 20 + 90 * age * 8, r1 = r0 + 70 + 90 * hash(i + 4); P.line([[lo.x + Math.cos(th) * r0, lo.y + Math.sin(th) * r0 * 0.5], [lo.x + Math.cos(th) * r1, lo.y + Math.sin(th) * r1 * 0.5]], [0, 9 * f, 0], "#f4f2f8", { a1: f, wob: 0 }); }
    }
  });
}
// thirty metres of screen hits the floor: smoke rolls out along its foot
function dust(F, v, t) {
  const age = t - 4.958;
  if (age < 0 || age > 0.167) return;
  const g = outCubic(age / 0.14), foot = (lx) => at(v, onColossus([640 + (lx / 34) * 1280, 720], 1, 0));
  const a = foot(-17), b = foot(17);
  F.g.draw(F.air.MI_DUST, F.paint, { uA: [a.x + F.jolt[0], a.y + F.jolt[1], b.x + F.jolt[0], b.y + F.jolt[1]], uB: [a.k * (2.2 + 3 * g) * (1 - smooth(0.08, 0.167, age)), g, 0, 0] }, "over");
}
// a four point glint
function glint(P, x, y, r, a = 1) {
  for (const [dx, dy, l] of [[1, 0, 1], [0, 1, 0.55]]) P.line([[x - dx * r * l, y - dy * r * l], [x, y], [x + dx * r * l, y + dy * r * l]], [0, r * 0.09, 0], [2.2, 2.15, 2.3], { add: 1, a1: a, wob: 0 });
  P.fill(oval(x, y, r * 0.3, r * 0.3, 10), { col: [0.6, 0.6, 0.8], add: 1, soft: r * 0.22, a1: a, wob: 0 });
}
// the light of its eyes, down through the hall: hard wedges, one inside another
function beams(F, eyes, k) {
  if (k <= 0) return;
  F.cels((P) => {
    for (const [i, e] of eyes.entries()) {
      const s = i ? 1 : -1, foot = e.x + s * 250;
      for (const [top, wide, a] of [[30, 170, 0.13], [13, 78, 0.17]]) P.fill([[e.x - top, e.y, 1], [e.x + top, e.y, 1], [foot + wide, 800, 1], [foot - wide, 800, 1]], { col: [0.74, 0.74, 0.96], add: 1, a1: a * k, wob: 0.8, step: 60 });
      glint(P, e.x, e.y, 58 + 9 * Math.sin(i * 2 + eyes.t * 24), k * 0.85);
    }
  });
}

// the instant the eyes open: two drawings. Black with only the two of them and her white under them; then vermilion, her black
function impact(F, eyes, t, h, her, cam, second) {
  const [a, b] = eyes, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, gap = Math.abs(b.x - a.x);
  const ground = second ? VM : "#05030a", figure = second ? "#07050c" : "#f7f5f8", grow = second ? 1.18 : 1;
  F.cels((P) => {
    for (const [e, x0, x1] of [[a, -80, mx], [b, mx, 1360]]) P.fill([[x0, -80, 1], [x1 + 1, -80, 1], [x1 + 1, 800, 1], [x0, 800, 1]], { col: ground, cut: oval(e.x, e.y, gap * 0.34 * grow, gap * 0.15 * grow, 20), wob: 0 });
    for (let i = 0; i < 64; i++) { const th = (i / 64) * 6.283 + 0.07 * hash(i + (second ? 9 : 0)), r = (260 + 190 * hash(i + 4)) * grow; P.line([[mx + Math.cos(th) * r, my + Math.sin(th) * r * 0.8], [mx + Math.cos(th) * 1300, my + Math.sin(th) * 1100]], [0, 6 + 34 * hash(i + 9)], second ? (i % 3 ? "#07050c" : "#f7f5f8") : i % 3 ? VM : "#f7f5f8", { wob: 0 }); }
    for (const e of [a, b]) { P.line([...oval(e.x, e.y, gap * 0.34 * grow, gap * 0.15 * grow, 20), [e.x + gap * 0.34 * grow, e.y]], Array(21).fill(8), "#f7f5f8", { wob: 1 }); glint(P, e.x, e.y, gap * 0.62 * grow); }
  }, { sx: 0, sy: 0 });
  const flat = (P) => ({ base: P, fill: (q, s = {}) => { if (!s.add && !s.clip && !s.soft) P.fill(q, { col: figure, wob: 0 }); }, line: (q, w, c, s = {}) => { if (!s.add && !s.clip) P.line(q, w, figure, { wob: 0 }); }, with: (f, d) => P.with(f, d) });
  F.cels((P) => herself(flat(P), t, her, h), cam);
}

// ---- the shot ----------------------------------------------------------------------------------------------------------------------
const HITS = [[3.875, 6, 0.1], [4.08, 8, 0.1], [4.5, 18, 0.12], [4.958, 34, 0.14], [5.125, 26, 0.15]];
// back: the swordsman from behind (P, t, lift, blade angle); sweep: the fan's smear (P, x, y, h, from, to). Both are the scene's own drawings
export function hall(F, t, { back, sweep }) {
  F.jolt = shake(t, HITS);
  const v = view(t), d = twos(t), her = acting(t, v);
  const open = (t0) => (t < t0 ? 0 : outBack(ramp(t0, t0 + 0.14, t)));
  const fall = ramp(4.58, 4.958, t) ** 1.35, spread = t < 4.66 ? 0 : 0.35 + 0.65 * outBack(ramp(4.72, 5.04, t));
  const woke = t >= 5.125 - 1e-6, lean = 0.18 * smooth(4.96, 5.3, t) + 0.17 * smooth(5.208, 5.8, t), closeUp = t < 3.96;

  F.g.clear(F.sil, [0, 0, 0, 0]);
  silk(F.P, t, 690, her.q.swing);
  herself(F.P, t, her, 690);
  F.P.flush(F.sil, [0.7, 0, 0, 0, 0.7, 0, 192, 150, 1]);
  if (spread > 0) painting(F, d, woke ? 0 : 1);

  if (closeUp) F.g.draw(F.air.MI_BACK, F.paint, { uK: 0.45 + 0.55 * smooth(3.36, 3.75, t), uJolt: F.jolt });
  else march(F, v, { uT: t, uWide: smooth(4.7, 5.2, t), uA: [open(3.9), open(4.48), open(4.04), open(4.22)], uB: [open(4.4), spread, fall, lean], uC: [open(4.52), open(4.6), t > 4.958 ? (t - 4.958) * 46 : 0, woke ? 0.82 + 0.18 * Math.exp(-(t - 5.125) * 9) : 0], uD: [woke ? smooth(5.14, 5.25, t) : 0, 0, 0, 0] });

  // its eyes, and the light they throw
  const eyes = EYES.map((e) => { const q = at(v, onColossus(e, fall, lean)); return { x: q.x + F.jolt[0], y: q.y + F.jolt[1] }; });
  eyes.t = d;
  dust(F, v, t);
  if (!closeUp) claps(F, v, t);
  beams(F, eyes, woke ? smooth(5.16, 5.25, t) * (1 - 0.35 * smooth(5.6, 5.9, t)) : 0);

  // her, stood on the floor; anchored at the eyes while the lens is on them, at the feet after
  const h = Math.max(240, Math.min(1400, at(v, [0, 1.2, 0]).k * TALL)), ya = mix(1.9, 0, smooth(3.93, 4.12, t));
  const cam = stand(F, v, [0, ya, 0], { ax: 640, foot: 700 - (ya / TALL) * h, px: h, m: TALL });
  const herX = 640 + cam.sx, k = h / 690;
  // the foot of her shadow, tight under the hem
  if (t > 4.0) F.cels((P) => {
    P.fill(oval(650, 701, 190 * k, 26 * k), { col: "#07050d", a1: 0.6, soft: 18 * k, wob: 0 });
    P.fill(oval(642, 700, 128 * k, 11 * k), { col: "#04030a", a1: 0.92, soft: 3, wob: 0 });
  }, cam);
  F.cels((P) => stroke(P, t, h), cam);
  F.g.clear(F.hero, [0, 0, 0, 0]);
  silk(F.P, t, h, her.q.swing);
  herself(F.P, t, her, h);
  if (her.smear) F.P.with(act(t, { x: 640, foot: 700, top: 700 - h * 0.93, keys: her.keys, snap: 4.5 }), () => sweep(F.P, 640, 700, h, her.smear[0], her.smear[1]));
  F.P.flush(F.hero, camera(cam));
  const colossal = t >= 4.95;
  const blade = closeUp
    ? [mix(505, 655, smooth(3.36, 3.74, t)), mix(84, 196, smooth(3.45, 3.76, t)) + 900 * smooth(3.87, 3.97, t), 0.24, 1]
    : [herX - (colossal ? 0 : 190), colossal ? 120 : 230, 0.2, colossal ? (woke ? 0.55 : 0.9) : 0.75];
  F.g.draw(F.air.MI_LIGHT, F.paint, { uTex: F.hero, uA: blade, uB: closeUp ? [10, 1, 0, 0] : colossal ? [4, 0.95, 1.6, woke ? 0.6 : 0] : [5, 0.9, 4.5, 0.9], uC: colossal ? [0.6, 0.58, 0.78] : [0.035, 0.025, 0.07], uTop: colossal ? 1 : 0 }, "over");

  // the eyes open: a catch of light in each
  if (t >= 3.86 && t < 4.0) F.cels((P) => {
    const [a, b] = [605, 667].map((x) => scaled(h)(x, 127)), m = camera(cam), s = 1 - ramp(3.9, 4.0, t);
    for (const [j, [x, y]] of [a, b].entries()) glint(P, m[0] * x + m[3] * y + m[6], m[1] * x + m[4] * y + m[7], (j ? 46 : 70) * s + 8, s);
  }, { sx: 0, sy: 0 });
  sheets(F, t);

  // him: he rises into the near corner, a black shape against her light, and the blade goes up beside the great face
  if (t > 5.3) {
    const enter = outCubic(ramp(5.3, 5.56, t)), lift = smooth(5.45, 5.88, d);
    const keys = [[5.3, 0, 0, 0], [5.46, -0.05, 0.08, 0], [5.66, -0.08, -0.02, 0], [5.9, 0.04, 0.04, 0]];
    const him = { x: 270, y: 430, zoom: 1.02 + 0.05 * ramp(5.6, 6, t), sx: mix(-430, -368, enter) + F.jolt[0], sy: mix(760, 146, enter) + F.jolt[1], roll: -0.05 };
    const ang = mix(-1.5, -1.73, lift);
    F.cels((P) => P.with(act(t, { x: 270, foot: 800, top: 300, keys, snap: 3 }), () => back(P, d, lift, ang)), him);
    // the edge takes the light of the eyes
    const flare = smooth(5.68, 5.79, t) * (1 - 0.6 * ramp(5.86, 6, t));
    if (flare > 0) F.cels((P) => {
      const m = camera(him), r = 330, x = 520 + r * Math.cos(ang), y = 600 - 190 * lift + r * Math.sin(ang);
      glint(P, m[0] * x + m[3] * y + m[6], m[1] * x + m[4] * y + m[7], 60 + 110 * flare, flare);
    }, { sx: 0, sy: 0 });
  }
  const hit = woke && t < 5.208;
  if (hit) impact(F, eyes, d, h, her, cam, t >= 5.166 - 1e-6);
  if (t >= 4.5 && t < 4.66) F.sky("SPEED", { t, a: "#f4f2f8", aa: 0.6 * (1 - ramp(4.56, 4.66, t)), b: [herX, 300, 0.55, 0], blend: "over" });
  if (t >= 5.208 - 1e-6 && t < 5.36) F.sky("SPEED", { t, a: "#f4f2f8", aa: 0.75 * (1 - ramp(5.25, 5.36, t)), b: [eyes[0].x / 2 + eyes[1].x / 2, eyes[0].y, 0.5, 0], blend: "over" });
  const rush = smooth(3.9, 3.98, t) * (1 - smooth(4.04, 4.18, t));
  return {
    bloom: hit ? 0.3 : woke ? 0.55 : 0.45, vig: 0.42, zoomBlur: 0.018 * rush, zoomAt: [0.5, 0.52], fringe: 0,
  };
}

// KITE's railgun shot in real space: the street canyon (space.js), the camera that is fired with the slug, and the things drawn
// into that space with the painter. World: y up, metres, z down the street. The warden stands on a roof at its head.
import { glsl } from "../gl.js";
import { at, basis } from "../space.js";
import { clamp, hash, outCubic, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { slug } from "./kite-rig.js";
import { shard } from "./kite-set.js";

export const SEAL = [2, 14.42, 0.55]; // on the parapet, nothing between him and the lens
export const MUZZLE = [2, 15.95, 2.1];
export const HIT = 11.75; // the slug meets the relay
export const RELAY = [0, 22, 113.5];

export const CANYON = glsl`
#define STEPS 170
const float ZT = 120.;
// uA: slug z, the light front's z, smear 0..1
// uB: slug xyz, reach of its light; uC.x: warmth of the woken street; uD.x: time standing still, the world gone cold
float sat(float x) { return clamp(x, 0., 1.); }
void plot(float i, float s, out float face, out float h, out float zc) {
  float r = hash(vec2(i, s * 7.3 + 2.)), r2 = hash(vec2(i + 31., s + 5.));
  face = 9. + 2.2 * r2;
  h = 17. + 24. * r + 16. * step(.84, r2);
  zc = (i + .5) * 11.;
}
float tower1(vec3 q, float i, float s, float det) {
  float face, h, zc; plot(i, s, face, h, zc);
  float z = q.z - zc;
  float d = box(vec3(q.x - face - 8., q.y - h * .5, z), vec3(8., h * .5, 5.15), 0.);
  d = min(d, box(vec3(q.x - face - 10., q.y - h - 3.5, z), vec3(7., 3.5 + 3. * hash(vec2(i, s)), 3.2), 0.));
  d = min(d, box(vec3(q.x - face, q.y - h, z), vec3(.62, .32, 5.35), 0.));
  float ly = mod(q.y, 9.6) - 4.8;
  d = min(d, max(box(vec3(q.x - face, ly, z), vec3(.4, .15, 5.15), 0.), q.y - h));
  if (det > 0.) { float pz = mod(z + 5.15, 2.575) - 1.2875; d = min(d, max(max(box(vec3(q.x - face, 0., pz), vec3(.28 * det, 1e3, .18), 0.), q.y - h), abs(z) - 5.15)); }
  return d;
}
float towers(vec3 p) {
  vec3 q = vec3(abs(p.x), p.y, p.z);
  if (q.x < 7.6) return 8.35 - q.x;
  float s = p.x < 0. ? -1. : 1., det = sat((75. - length(p.xz - uEye.xz)) / 30.);
  float i = floor(p.z / 11.), j = i + (fract(p.z / 11.) < .5 ? -1. : 1.);
  return min(tower1(q, i, s, det), tower1(q, j, s, det));
}
float street(vec3 p) { return min(p.y, box(vec3(abs(p.x) - 8.4, p.y, 0.), vec3(1.7, .24, 1e4), 0.)); }
float lamps(vec3 p) {
  if (abs(p.x) < 4.8) return 5.2 - abs(p.x);
  float k = clamp(floor((p.z - 3.) / 13.), 0., 7.);
  vec3 q = vec3(abs(p.x) - 6.9, p.y, p.z - (9.5 + 13. * k));
  float d = capsule(q, vec3(0), vec3(0, 6., 0), .11);
  d = min(d, capsule(q, vec3(0, 6., 0), vec3(-1.3, 6.35, 0), .08));
  return min(d, box(q - vec3(-1.45, 6.3, 0), vec3(.36, .11, .2), .07));
}
// a car of lane s in cell j, parked
void carAt(float j, float s, out vec3 c, out float yaw, out float pit, out float kind) {
  kind = hash(vec2(j, s * 3.7 + 11.));
  c = vec3(s * 3.15, .76, (j + .5) * 8.6 + s * 1.9);
  yaw = 0.; pit = 0.;
}
vec3 carLocal(vec3 p, vec3 c, float yaw, float pit) { vec3 q = p - c; q.xz = rot(yaw) * q.xz; q.xy = rot(pit) * q.xy; return q; }
float carShape(vec3 q) {
  float d = box(q - vec3(0, -.06, 0), vec3(.98, .4, 2.15), .28);
  d = min(d, box(q - vec3(0, .52, -.2), vec3(.86, .34, 1.15), .3));
  return min(d, box(vec3(abs(q.x) - .84, q.y + .42, abs(q.z) - 1.38), vec3(.22, .37, .37), .2));
}
float cars(vec3 p) {
  if (p.y > 16.) return p.y - 15.;
  float j = floor(p.z / 8.6), d = 5.;
  for (int k = -1; k <= 1; k++) for (int l = 0; l < 2; l++) {
    float s = l == 0 ? -1. : 1., i = j + float(k);
    vec3 c; float yaw, pit, kind; carAt(i, s, c, yaw, pit, kind);
    if (kind < .7 || c.z < 4. || c.z > ZT - 14.) continue;
    float bound = length(p - c) - 2.6;
    d = min(d, bound > .6 ? bound : carShape(carLocal(p, c, yaw, pit)));
  }
  return d;
}
// line gantries across the street: two posts, a braced beam, strings of insulators
float gantry(vec3 p) {
  float k = clamp(floor((p.z - 9.) / 29.), 0., 2.);
  vec3 q = vec3(p.x, p.y, p.z - (23.5 + 29. * k));
  float bound = box(q - vec3(0, 8.4, 0), vec3(9., 8.6, .8), 0.);
  if (bound > 1.) return bound;
  float ax = abs(q.x);
  float d = box(vec3(ax - 8.1, q.y - 8., q.z), vec3(.26, 8., .26), 0.);
  d = min(d, box(q - vec3(0, 13.7, 0), vec3(8.4, .24, .28), 0.));
  d = min(d, box(q - vec3(0, 15.3, 0), vec3(8.4, .12, .16), 0.));
  float dx = mod(q.x, 2.4) - 1.2;
  float dia = max(abs((q.y - 14.5) - (abs(dx) * 1.33 - .8)) * .6 - .07, abs(q.z) - .08);
  d = min(d, max(dia, max(abs(q.y - 14.5) - .8, ax - 8.2)));
  float ix = min(abs(ax - 2.2), abs(ax - 5.4));
  for (int i = 0; i < 3; i++) d = min(d, cyl(vec3(ix, q.y - (13.18 - .36 * float(i)), q.z), .34 - .05 * float(i), .09));
  return d;
}
// the relay at the end of the street: a lattice pylon, its crossarms, and the coupling ring the slug is sent into
float relay(vec3 p) {
  vec3 q = p - vec3(0, 0, ZT);
  float bound = box(q - vec3(0, 34, 0), vec3(24, 36, 13), 0.);
  if (bound > 1.) return bound;
  vec3 m = vec3(abs(q.x), q.y, abs(q.z));
  float u = sat(q.y / 52.), lx = mix(9.5, 2.4, u), lz = mix(5.5, 1.5, u);
  float d = capsule(m, vec3(9.5, 0, 5.5), vec3(2.4, 52, 1.5), .55);
  float hy = q.y - 8. * floor(q.y / 8. + .5), yy = mod(q.y, 8.), top = q.y - 52.;
  d = min(d, max(box(vec3(m.x, hy, m.z - lz), vec3(lx, .22, .22), 0.), top));
  d = min(d, max(box(vec3(m.x - lx, hy, m.z), vec3(.22, .22, lz), 0.), top));
  float fx = abs(m.x - lx * abs(yy / 4. - 1.)) / sqrt(1. + lx * lx / 16.);
  d = min(d, max(max(fx - .16, abs(m.z - lz) - .16), max(top, m.x - lx)));
  float fz = abs(m.z - lz * abs(yy / 4. - 1.)) / sqrt(1. + lz * lz / 16.);
  d = min(d, max(max(fz - .16, abs(m.x - lx) - .16), max(top, m.z - lz)));
  for (int i = 0; i < 3; i++) {
    float fi = float(i), y = 32. + 9.5 * fi, w = 15. - 3.5 * fi;
    d = min(d, box(q - vec3(0, y, 0), vec3(w, .4, .5), 0.));
    float ix = min(abs(m.x - (w - .8)), abs(m.x - (w - 3.6)));
    for (int n = 0; n < 4; n++) d = min(d, cyl(vec3(ix, q.y - (y - .9 - .55 * float(n)), q.z), .7 - .08 * float(n), .15));
  }
  d = min(d, capsule(q, vec3(0, 50, 0), vec3(0, 62, 0), .28));
  d = min(d, length(q - vec3(0, 62.6, 0)) - .75);
  // the ring, facing the street, with its cross
  vec3 r = q - vec3(0, 22, -6.5);
  d = min(d, length(vec2(length(r.xy) - 6.2, r.z)) - .75);
  d = min(d, length(vec2(length(r.xy) - 3.1, r.z)) - .35);
  d = min(d, max(box(r, vec3(6.2, .24, .24), 0.), 1.7 - length(r.xy)));
  d = min(d, max(box(r, vec3(.24, 6.2, .24), 0.), 1.7 - length(r.xy)));
  d = min(d, cyl(vec3(m.x - 5.4, q.y - 3.4, q.z + 7.5), 2.2, 3.4));
  return d;
}
// his roof: the parapet, a water tank, a line pole, the yard's clutter
float roof(vec3 p) {
  vec3 q = p - vec3(2., 0., -9.);
  float bound = box(q - vec3(0, 10., 0), vec3(7., 10.5, 10.2), 0.);
  if (bound > 1.) return bound;
  float d = box(q - vec3(0, 6.9, 0), vec3(6.5, 7.1, 9.6), 0.);
  d = min(d, max(box(q - vec3(0, 14.2, 0), vec3(6.65, .2, 9.75), .03), -box(q - vec3(0, 14.2, 0), vec3(6.25, .7, 9.35), 0.)));
  d = min(d, box(q - vec3(0, 12.6, 0), vec3(6.75, .18, 9.85), 0.));
  vec3 w = p - vec3(-1.6, 14., -8.5);
  d = min(d, cyl(w - vec3(0, 2.6, 0), 1.45, 1.2));
  d = min(d, max(length(w - vec3(0, 3.1, 0)) - 1.65, 3.8 - w.y));
  d = min(d, box(vec3(abs(w.x) - .9, w.y - .7, abs(w.z) - .9), vec3(.1, .75, .1), 0.));
  vec3 l = p - vec3(-1.15, 14., -1.6);
  d = min(d, capsule(l, vec3(0), vec3(0, 3.4, 0), .1));
  d = min(d, box(l - vec3(0, 3.05, 0), vec3(.95, .06, .07), 0.));
  d = min(d, box(l - vec3(0, 2.62, 0), vec3(.62, .05, .06), 0.));
  d = min(d, cyl(vec3(abs(abs(l.x) - .52) - .26, l.y - 3.22, l.z), .08, .11));
  d = min(d, box(p - vec3(6.4, 14.45, -4.), vec3(.8, .45, 1.1), .06));
  d = min(d, capsule(p, vec3(5.6, 14, -.8), vec3(5.6, 17.4, -.8), .05));
  return d;
}
float map(vec3 p) {
  float d = min(street(p), towers(p));
  d = min(d, min(lamps(p), cars(p)));
  d = min(d, min(gantry(p), relay(p)));
  return min(d, roof(p));
}

const vec3 KEY = vec3(-.55, .62, -.56);
const vec3 WARM = vec3(1., .72, .12), PALE = vec3(1., .95, .55);
vec3 still(vec3 c) { float l = dot(c, vec3(.3, .55, .15)); return mix(c, vec3(.5, .76, 1.3) * l / (1. + 2.4 * l) + vec3(.004, .012, .035), uD.x); }
// a window of the given uv (0..1 in its bay), woken by the front at wz
vec3 pane(vec3 wall, vec2 r, vec2 id, float wz, float big, float smear, float z, float key) {
  float h = hash(id), h2 = hash(id + 17.);
  float mx = step(.17, r.x) * step(r.x, .83);
  if (smear > 0.) mx = mix(mx, step(.42, noise(vec2(z * .22 + id.y * 3.1, id.y * 7.7))), smear);
  float win = mx * step(.2, r.y) * step(r.y, .84);
  float frame = step(.12, r.x) * step(r.x, .88) * step(.15, r.y) * step(r.y, .9) - win;
  wall = mix(wall, wall * .45, frame * (1. - smear));
  float d = uA.y - wz - 3. * h2;
  float on = step(0., d) * step(.16, h);
  vec3 c = mix(vec3(.012, .022, .055), vec3(.14, .26, .48), step(1.05, r.x + r.y * .7) * (.35 + .5 * key));
  if (h > .965) c = vec3(.22, .5, .62);
  if (on > 0.) {
    vec3 lit = mix(WARM, PALE, step(.6, h2)) * (r.y > .55 ? 1.18 : .98);
    if (h > .78) lit *= .72 + .28 * step(.5, fract(r.y * 6.));
    if (h2 < .18 && r.x < .42) lit = vec3(.8, .3, .08);
    c = lit;
    // some are blown clean out: a black room with teeth of glass in the frame
    if (h > .66 && d > 3. && smear < .5) {
      float teeth = min(min(r.x - .17, .83 - r.x), min(r.y - .2, .84 - r.y));
      float edge = .03 + .17 * pow(abs(fract((r.x + r.y) * 3.3 + h * 7.) - .5) * 2., 2.);
      c = teeth > edge ? vec3(.04, .03, .09) : vec3(.62, .76, 1.);
      if (teeth > edge && teeth < edge + .025) c = vec3(.02, .02, .05);
    }
    c *= big;
  } else if (h > .93) c = vec3(.62, .46, .16);
  float mull = step(abs(r.x - .5), .018) * (1. - smear);
  c = mix(c, c * .3, mull);
  vec3 o = mix(wall, c, win);
  o += vec3(2.1, 1.75, .7) * win * exp(-(d - 2.) * (d - 2.) / 9.) * step(-3., d);
  return o;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float ds = street(p), dt = towers(p), dl = lamps(p), dc = cars(p), dg = gantry(p), dr = relay(p), df = roof(p);
  float m = min(min(min(ds, dt), min(dl, dc)), min(min(dg, dr), df));
  vec3 L = normalize(KEY);
  float key = (t < 60. && (ds == m || dt == m || df == m)) ? lit(p, n, L) : step(.15, dot(n, L));
  float face = dot(n, -rd), grain = noise(vec2(p.z * .7 + p.x * .4, p.y * 4.5)) * .6 + noise(p.xz * 6. + p.y * 3.) * .4;
  vec3 c;
  float near = smoothstep(46., 14., t);
  if (dt == m) {
    float s = p.x < 0. ? -1. : 1., i = floor(p.z / 11.), f, h, zc; plot(i, s, f, h, zc);
    float tone = hash(vec2(i, s + 11.));
    vec3 base = mix(vec3(.05, .085, .17), vec3(.11, .17, .31), tone) * (s < 0. ? 1.12 : .8);
    if (tone > .82) base = vec3(.13, .09, .21);
    c = key > .5 ? base * 1.75 + vec3(.01, .02, .045) : base * .82;
    float u = p.z - zc;
    if (abs(n.y) > .6) c = key > .5 ? vec3(.34, .5, .76) : vec3(.15, .23, .42);
    else if (abs(n.x) > .6) {
      if (p.y > h + .3) { vec2 g = vec2(u / 1.6, p.y / 2.4); c = pane(c, fract(g), floor(g) + vec2(i, s * 9.), p.z + 4., .9, uA.z, p.z, key); }
      else if (p.y > 3.5) {
        vec2 g = vec2((u + 5.15) / 2.575, p.y / 3.2); vec2 id = floor(g);
        c = pane(c, fract(g), id + vec2(i * 5., s * 13.), zc - 5.15 + (id.x + .5) * 2.575, 1.08, uA.z, p.z, key);
      } else {
        float bay = floor((u + 5.15) / 2.575), r = fract((u + 5.15) / 2.575), on = step(0., uA.y - p.z);
        c = vec3(.022, .032, .068);
        float sign_ = step(2.55, p.y) * step(p.y, 3.15) * step(.12, r) * step(r, .9);
        vec3 sc = hash(vec2(bay, i)) > .5 ? vec3(1., .8, .2) : vec3(.3, .72, .98);
        c = mix(c, sc * mix(.18, 1.5, on), sign_);
        c = mix(c, mix(vec3(.05, .09, .18), WARM * .8, on), step(.3, p.y) * step(p.y, 2.2) * step(.1, r) * step(r, .9) * step(.03, abs(r - .5)));
      }
    } else {
      vec2 g = vec2((abs(p.x) - f) / 2.3, p.y / 3.2); c = pane(c, fract(g), floor(g) + vec2(i * 7., s * 3.), p.z, .95, 0., p.z, key);
    }
    if (abs(n.x) > .6 && p.y > h - .35 && p.y < h + .34) c = key > .5 ? vec3(.3, .45, .68) : vec3(.12, .18, .34);
  } else if (ds == m) {
    float x = p.x, z = p.z, ax = abs(x);
    c = ax > 6.7 ? vec3(.075, .115, .22) : vec3(.026, .042, .09);
    if (ax > 6.7 && fract(z / 1.6) < .07) c *= .55;
    if (abs(ax - 6.7) < .16) c = vec3(.32, .45, .66);
    if (ax < .17 && fract(z / 4.) < .55) c = vec3(.62, .56, .26);
    if (abs(ax - 1.55) < .06 && ax < 6.) c = vec3(.24, .34, .52);
    float st = noise(vec2(x * 2.4, z * .09)) * noise(vec2(x * 7., z * .025));
    c += vec3(.14, .24, .44) * smoothstep(.2, .46, st) * (.5 + .7 * key);
    float passed = smoothstep(0., 7., uA.y - z);
    c += WARM * passed * (smoothstep(.2, .44, st) * smoothstep(2.6, 7., ax) * 1.05 + .1 * smoothstep(3., 8., ax));
    if (key < .5) c *= .72;
  } else if (dc == m) {
    float j = floor(p.z / 8.6), best = 1e9, kind = 0.; vec3 q = vec3(0), nq = n;
    for (int k = -1; k <= 1; k++) for (int l = 0; l < 2; l++) {
      float s = l == 0 ? -1. : 1.; vec3 cc; float yaw, pit, kd; carAt(j + float(k), s, cc, yaw, pit, kd);
      if (kd < .7) continue;
      vec3 ql = carLocal(p, cc, yaw, pit); float d = carShape(ql);
      if (d < best) { best = d; q = ql; kind = kd; }
    }
    vec3 base = kind > .8 ? vec3(.17, .23, .4) : kind > .62 ? vec3(.1, .09, .22) : kind > .42 ? vec3(.05, .2, .28) : vec3(.07, .12, .28);
    c = key > .5 ? base : base * .34 + vec3(.01, .02, .05);
    if (q.y > .36 && q.y < .76 && abs(q.z + .2) < 1.05) { c = vec3(.02, .045, .1); if (fract((q.z + q.y * 1.6) * .9) < .16) c = vec3(.35, .55, .85); }
    if (q.y < -.2 && abs(q.x) > .6 && abs(abs(q.z) - 1.38) < .4) c = vec3(.02, .02, .05);
    if (abs(q.z) > 2.02 && abs(q.x) > .42 && abs(q.x) < .82 && abs(q.y + .02) < .12) c = q.z > 0. ? vec3(2.4, 2., .9) : vec3(2.2, .35, .2);
    if (abs(q.y - .14) < .035 && abs(q.z) < 2.1) c = vec3(.02, .02, .05);
  } else if (df == m) {
    vec3 base = vec3(.075, .11, .23);
    c = key > .5 ? vec3(.19, .29, .52) : base * .8;
    if (n.y > .6 && p.y > 14.3) { c = key > .5 ? vec3(.3, .44, .72) : vec3(.15, .23, .44); if (fract((p.x + p.z) / 1.1) < .025) c = vec3(.03, .04, .1); c = mix(c, vec3(.62, .8, 1.), step(.62, noise(p.xz * vec2(5., 14.)))); }
    if (n.y > .6 && p.y < 14.05) {
      c = key > .5 ? vec3(.1, .155, .31) : vec3(.04, .06, .135);
      float pud = smoothstep(.5, .53, fbm(p.xz * .75 + 3.));
      c = mix(c, vec3(.022, .032, .08), pud);
      float sx = p.x * 1.7 + .12 * sin(p.z * 9.), streak = step(.8, noise(vec2(sx * 2.2, p.z * .28)));
      c += pud * streak * (noise(vec2(floor(sx), 3.)) > .55 ? vec3(.95, .66, .12) : vec3(.16, .42, .66));
      if (fract(p.x / 2.3) < .014 || fract(p.z / 1.9) < .016) c *= .45;
      c += vec3(.2, .3, .5) * step(.82, noise(p.xz * vec2(3., 11.))) * (1. - pud) * .5;
    }
    if (n.y < .5 && p.y > 13.5 && p.y < 14.45) { c = key > .5 ? vec3(.13, .2, .38) : vec3(.035, .052, .12); if (fract((p.x + p.z) / 1.1) < .03 || abs(p.y - 14.02) < .015) c = vec3(.015, .02, .06); c += vec3(.12, .2, .38) * step(.72, noise(vec2((p.x + p.z) * 9., p.y * 1.4))); if (p.y > 14.385) c = vec3(.55, .76, 1.); }
    if (n.y < .5 && p.y < 12.4) { vec2 g = vec2((abs(n.x) > .6 ? p.z : p.x) / 2.4, p.y / 3.2); c = pane(c, fract(g), floor(g), p.z, .9, 0., p.z, key); }
    if (p.x < -.1 && p.z < -6. && p.y > 15.4) c *= .9 + .5 * step(.82, fract(p.y * 1.7));
  } else if (dr == m) {
    c = key > .5 ? vec3(.085, .13, .27) : vec3(.022, .032, .08);
    if (face < .45) c = vec3(.55, .78, 1.25);
    if (p.y > 61.8) c = vec3(2.4, .4, .25);
    vec3 r = p - vec3(0, 22, ZT - 6.5);
    if (length(r.xy) < 7.2 && abs(r.z) < 1.) { c = key > .5 ? vec3(.62, .36, .18) : vec3(.2, .1, .1); if (fract(atan(r.y, r.x) * 5.73) < .16) c = vec3(.04, .03, .08); if (abs(length(r.xy) - 3.1) < .5) c = vec3(.2, .9, 1.25) * (1. + 1.6 * smoothstep(11.45, 11.72, uT)); }
    if (length(p.xz - vec2(sign(p.x) * 5.4, ZT - 7.5)) < 2.5 && p.y < 7.2 && fract(p.y * 1.4) < .25) c *= .35;
  } else {
    c = key > .5 ? vec3(.12, .19, .36) : vec3(.028, .042, .095);
    if (dg == m && p.y < 13.45 && p.y > 12.3) c = key > .5 ? vec3(.3, .72, .85) : vec3(.08, .28, .42);
    if (dl == m && p.y < 6.28 && abs(p.x) < 5.8) c = p.z < uA.y ? vec3(2.6, 2.1, .9) : vec3(.12, .2, .38);
  }
  // hard rim from the night, then the light of the slug, then the blast
  if (face < .3 && dot(n, L) > -.1 && t < 60.) c = mix(c, vec3(.36, .56, .9), .75 * near);
  vec3 toS = uB.xyz - p; float dS = length(toS);
  // his own roof takes only an edge of it: a lit slab would be flat ground filling the frame
  if (uB.w > 0. && dS < uB.w && dot(n, toS / dS) > .12 && !(df == m && n.y > .6 && uB.z < 9.)) {
    float core = step(dS, uB.w * .45);
    c = mix(c, c * vec3(2.3, 1.7, .8) + vec3(.16, .1, .0), .65 + .3 * core);
    if (face < .42) c = mix(c, vec3(1.6, 1.25, .45), .6 * core);
  }
  // brush grain, and hatching in the shadow planes near the lens
  c *= .9 + .2 * grain;
  if (key < .5 && near > 0.) { float hl = fract((p.x * .8 + p.y * 1.5 + p.z) * 2.6 + .5 * noise(p.zy * 1.7)); c *= 1. - .3 * near * step(.64, hl); }
  return vec4(still(c), 1. - .7 * smoothstep(18., 110., t));
}
vec3 heavens(vec3 rd) {
  vec3 c = mix(vec3(.2, .31, .5), vec3(.018, .035, .085), smoothstep(-.02, .46, rd.y));
  vec3 mo = normalize(vec3(-.2, .34, -.92));
  float md = length(rd - mo);
  c += vec3(.24, .34, .5) * exp(-md / .15);
  if (md < .075) c = mix(vec3(.94, .94, .81), vec3(.66, .74, .8), step(.56, fbm(rd.xy * 34. + 3.)));
  float storm = exp(-length(rd - normalize(vec3(0, .62, .78))) / .28);
  c += vec3(.45, .66, 1.1) * storm;
  vec2 uv = rd.xz / (max(rd.y, 0.) + .2);
  float n = fbm9(uv * vec2(1.3, 1.9) + vec2(uT * .05, 0.)), n2 = fbm9((uv + rd.xz * .09) * vec2(1.3, 1.9) + vec2(uT * .05, 0.));
  if (n > .52) c = mix(vec3(.05, .08, .165), c, .1 + .5 * storm);
  if (n > .52 && n2 < .52) c = mix(vec3(.36, .5, .7), vec3(.9, .9, .74), exp(-md / .45));
  float az = atan(rd.x, rd.z), col = floor(az * 62.), h = .02 + .1 * pow(hash(vec2(col, 4.)), 3.) + .035 * hash(vec2(floor(az * 15.), 9.));
  if (rd.y < h) {
    c = vec3(.055, .09, .19);
    vec2 g = vec2(az * 250., rd.y * 300.), id = floor(g), r = fract(g);
    if (hash(id) > .93 && r.x > .25 && r.x < .8 && r.y > .3) c = vec3(1., .78, .28);
    if (rd.y > h - .004) c = vec3(.21, .33, .53);
  }
  return c;
}
vec4 air(vec3 rd, float t) {
  vec3 c; float a;
  if (t >= 1e4) { c = heavens(rd); a = 1.; }
  else {
    vec3 p = uEye + rd * t;
    float woke = uC.x * smoothstep(-20., 20., uA.y - p.z);
    c = mix(vec3(.15, .245, .45), vec3(.56, .46, .27), woke);
    a = 1. - exp(-t / 150.);
    if (p.y < 5.) a = max(a, .25 * smoothstep(5., 0., p.y) * smoothstep(12., 70., t));
  }
  return vec4(still(c), a);
}
`;

// the whole city from the air, traced exactly (a grid of boxes), and the pillar the relay throws into the storm.
// sheet body for F.shader. uA: eye, fov; uB: target, roll; uK: how far the wave of light has run, metres
export const METRO = `
const float ZT = 120., CX = 20., CZ = 18., TOP = 92., CL = 170., HIT = 11.75;
float sat(float x) { return clamp(x, 0., 1.); }
float height(vec2 id, out float cap) {
  float r = hash(id + 3.7), r2 = hash(id * 1.7 + 9.);
  float h = 7. + 26. * r * r + 30. * step(.93, r2);
  if (abs(id.x) == 1. && id.y >= 0. && id.y < 6.) h = 18. + 20. * r;
  if (length(vec2(id.x * CX, (id.y + .5) * CZ - ZT)) < 36.) h = 6. + 8. * r;
  cap = step(.45, r2) * (2.5 + 7. * hash(id + 21.));
  return h;
}
bool block(vec3 ro, vec3 ird, vec3 a, vec3 b, inout float best, inout vec3 n, inout vec3 lo, inout vec3 hi) {
  vec3 q0 = (a - ro) * ird, q1 = (b - ro) * ird, mn = min(q0, q1), mx = max(q0, q1);
  float tn = max(max(mn.x, mn.y), mn.z), tf = min(min(mx.x, mx.y), mx.z);
  if (tn > tf || tn < 0. || tn >= best) return false;
  best = tn; lo = a; hi = b;
  n = -sign(ird) * step(mn.yzx, mn) * step(mn.zxy, mn);
  return true;
}
void main() {
  vec2 s = sheet();
  vec3 ro = uA.xyz, f = normalize(uB.xyz - ro), r0 = normalize(cross(f, vec3(0, 1, 0))), u0 = cross(r0, f);
  vec3 rt = cos(uB.w) * r0 + sin(uB.w) * u0, up = cos(uB.w) * u0 - sin(uB.w) * r0;
  float lens = 1. / tan(radians(uA.w) * .5), px = 1. / 360. / lens;
  vec3 rd = normalize(f * lens + rt * (s.x - 640.) / 360. + up * (360. - s.y) / 360.);
  vec3 ird = 1. / (rd + vec3(1e-5));
  float best = min(rd.y < 0. ? -ro.y / rd.y : 1e5, 1800.), R = uK, age = max(uT - HIT, 0.);
  vec3 n = vec3(0, 1, 0), lo = vec3(0), hi = vec3(0); vec2 cell = vec2(0); bool built = false;
  if (block(ro, ird, vec3(-4.65, 0., -18.75), vec3(8.65, 14.42, .75), best, n, lo, hi)) { built = true; cell = vec2(0, -1); }
  float t = ro.y > TOP ? (rd.y < 0. ? (TOP - ro.y) / rd.y : 1e5) : 0.;
  if (t < best) {
    vec3 p = ro + rd * (t + .01);
    vec2 id = floor(vec2((p.x + 10.) / CX, p.z / CZ)), st = sign(rd.xz + 1e-6);
    vec2 nx = vec2(((id.x + step(0., st.x)) * CX - 10. - ro.x) * ird.x, ((id.y + step(0., st.y)) * CZ - ro.z) * ird.z);
    vec2 dt = abs(vec2(CX, CZ) * ird.xz);
    for (int i = 0; i < 180; i++) {
      if (id.x != 0.) {
        float cap, h = height(id, cap);
        vec3 a = vec3(id.x * CX - 10. + 2.3, 0., id.y * CZ + 2.1), b = a + vec3(CX - 4.6, h, CZ - 4.2);
        bool hit = block(ro, ird, a, b, best, n, lo, hi);
        if (cap > 0.) hit = block(ro, ird, vec3(a.x + 3., h, a.z + 3.), vec3(b.x - 3.5, h + cap, b.z - 3.), best, n, lo, hi) || hit;
        if (hit) { built = true; cell = id; break; }
      }
      if (nx.x < nx.y) { t = nx.x; nx.x += dt.x; id.x += st.x; } else { t = nx.y; nx.y += dt.y; id.y += st.y; }
      if (t > best) break;
    }
  }
  vec3 col, haze = mix(vec3(.11, .19, .37), vec3(.3, .28, .3), .4 * sat(R / 300.));
  if (best < 1799.) {
    vec3 p = ro + rd * best; float w = px * best, dh = length(p.xz - vec2(0, ZT)), on = step(dh, R);
    vec3 L = normalize(vec3(-p.x, 8., ZT - p.z));
    if (built) {
      float tone = hash(cell + 11.);
      vec3 base = mix(vec3(.032, .058, .135), vec3(.07, .115, .255), tone);
      if (tone > .82) base = vec3(.085, .068, .17);
      if (n.y > .5) {
        col = base * 2.1;
        if (hash(floor(p.xz / 2.6) + cell) > .8 && w < 1.) col *= .66;
        float e = min(min(p.x - lo.x, hi.x - p.x), min(p.z - lo.z, hi.z - p.z));
        if (e < max(.3, w * 2.)) col = on > 0. ? mix(vec3(.34, .46, .72), vec3(1.6, 1.02, .2), exp(-dh / 120.)) : vec3(.17, .29, .55);
      } else {
        float facing = dot(n, L);
        col = facing > .1 ? (on > 0. ? mix(base * 2.5, vec3(1.2, .72, .16), exp(-dh / 62.)) : base * 2.) : base * .75;
        vec2 g = vec2((abs(n.x) > .5 ? p.z : p.x) / 2.2, p.y / 3.1), id = floor(g), q = fract(g);
        float hh = hash(id + cell * vec2(7., 13.) + n.x * 3.);
        float win = step(.2, q.x) * step(q.x, .8) * step(.24, q.y) * step(q.y, .76);
        float share = on > 0. ? .4 : .05;
        vec3 wc = on > 0. ? mix(vec3(1.45, .98, .18), vec3(1.7, 1.55, .8), step(.86, hh)) : vec3(.28, .5, .82);
        float lod = smoothstep(.45, 1.5, w / max(abs(dot(n, rd)), .25));
        col = mix(mix(col, wc, win * step(1. - share, hh)), mix(col, wc, share * .33), lod);
        float e = min(abs(n.x) > .5 ? min(p.z - lo.z, hi.z - p.z) : min(p.x - lo.x, hi.x - p.x), hi.y - p.y);
        // floor slabs and piers, so a near wall is a building and not a card
        col *= 1. - (1. - lod) * max(.55 * step(fract(p.y / 3.1), .07), .35 * step(fract((abs(n.x) > .5 ? p.z : p.x) / 6.6), .09));
        if (e < w * 1.6) col = vec3(.012, .014, .045);
        if (hi.y - p.y < w * 4.2 && hi.y - p.y > w * 1.6) col = facing > .1 && on > 0. ? vec3(1.6, 1.08, .24) : vec3(.17, .29, .55);
      }
    } else {
      // the ground: a grid of streets between the blocks, and down the middle the avenue his shot ran
      float dx = abs(mod(p.x + 10. + CX * .5, CX) - CX * .5), dz = abs(mod(p.z + CZ * .5, CZ) - CZ * .5);
      col = vec3(.014, .024, .062);
      float wide = .5 + w * w;
      float line = exp(-dx * dx / wide) + exp(-dz * dz / wide);
      float lamps = step(fract(p.z / 6.), .25) * step(dx, .8) + step(fract(p.x / 6.), .25) * step(dz, .8);
      if (abs(p.x) < 10.) { line = step(abs(abs(p.x) - 6.7), .2 + w); lamps = step(fract(p.z / 13.), .12) * step(abs(abs(p.x) - 6.7), .9); }
      col += on > 0. ? vec3(1.25, .74, .1) * line + vec3(1.8, 1.45, .5) * lamps : vec3(.07, .13, .28) * line;
      if (p.z > .8 && p.z < ZT) { float ax = abs(p.x); col += vec3(1.9, 1.25, .2) * exp(-ax / (1.1 + w)); if (ax < .45 + w * .8) col = vec3(3., 2.7, 1.5); }
    }
    // the wave: a hard bright crest, the glow it drags behind it, and an ink line running ahead
    float front = step(abs(dh - R), 2.4 + R * .022) * step(1., R);
    col += vec3(.9, .62, .14) * exp(-max(R - dh, 0.) / 17.) * on * (built ? .45 : .8);
    bool mine = cell == vec2(0, -1);
    if (mine) front = 0.;
    if (front > 0.) col = built ? col * 1.6 + (n.y > .5 ? vec3(.3, .19, .04) : dot(n, L) > .1 ? vec3(.8, .5, .08) : vec3(.18, .26, .5)) : vec3(2.4, 2.2, 1.6);
    col *= 1. - .85 * step(abs(dh - R - 6. - R * .045), 1.4 + R * .01) * step(1., R);
    float ripple = (step(abs(dh - R * .64), 1.1 + R * .008) + step(abs(dh - R * .36), .8 + R * .006)) * step(30., R);
    col = mix(col, vec3(.7, 1.6, 2.4), min(ripple, 1.) * (mine ? 0. : built ? .55 : .85));
    // the ledge he stands on: wet slate, streaked with the gold of the pillar, its far lip lit
    if (mine) {
      col = vec3(.035, .055, .125) * (fract((p.x + p.z * .15) / 1.15) < .035 ? .45 : 1.);
      col += vec3(1.3, .82, .16) * step(.76, noise(vec2(p.x * 13., p.z * .6))) * smoothstep(-3., .75, p.z) * .3;
      if (p.z > .75 - max(.09, w * 3.)) col = vec3(1.9, 1.3, .3);
    }
    col = mix(col, haze, 1. - exp(-max(best - 90., 0.) / 640.));
    if (built && n.y < .5) col *= mix(.42, 1., smoothstep(8., 75., best));
  } else {
    col = mix(haze, vec3(.014, .024, .07), smoothstep(-.02, .3, rd.y));
    if (rd.y > .002) {
      float tc = (CL - ro.y) / rd.y; vec2 q = ro.xz + rd.xz * tc - vec2(0, ZT); float rr = length(q);
      // the storm wound round the pillar, and torn open above it
      float a = atan(q.y, q.x) + rr * .011 - age * 2.2 * exp(-rr / 260.);
      vec2 sw = rr * vec2(cos(a), sin(a));
      float arm = .5 + .5 * sin(a * 5. + noise(sw * .03) * 2.5);
      float nz = fbm9(sw * .016 + 4.) + .1 * (arm - .5), nz2 = fbm9(sw * .0147 + 4.) + .1 * (arm - .5);
      float hole = 20. + 74. * (1. - exp(-age * 4.5)) + 34. * age, edge = rr + 70. * (nz - .5);
      vec3 cl = mix(vec3(.022, .035, .095), vec3(.085, .135, .29), step(.5, nz));
      cl = mix(cl, vec3(.17, .26, .48), step(.57, nz));
      if (nz > .47 && nz2 < .47) cl = vec3(.34, .5, .78);
      cl += vec3(1.25, .78, .16) * exp(-max(edge - hole, 0.) / (38. + hole * .5)) * (.2 + .8 * step(.5, nz));
      if (abs(edge - hole - 7.) < 7.) cl = vec3(2.6, 2.2, 1.1);
      if (abs(edge - hole - 17.) < 2.5) cl = vec3(.55, 1.2, 2.2);
      if (abs(edge - hole + 2.5) < 3.) cl = vec3(.015, .015, .065);
      vec3 clear = vec3(.05, .12, .32) + vec3(.22, .38, .7) * exp(-rr / 80.);
      vec2 sq = q * .33, sc = floor(sq); if (hash(sc) > .975 && length(fract(sq) - .3 - .4 * vec2(hash(sc + 3.), hash(sc + 7.))) < .12 + .1 * hash(sc + 9.)) clear = vec3(1.3, 1.35, 1.6);
      vec3 deck = edge > hole ? cl : clear;
      deck += vec3(.5, 1., 1.8) * (step(abs(rr - hole * 1.9), 3. + age * 5.) + step(abs(rr - hole * 2.9), 2.)) * (1. - sat(age * .9));
      col = mix(deck, col, smoothstep(210., 560., tc));
    }
  }
  // the wall of pressed light standing on the wave
  {
    vec2 o2 = ro.xz - vec2(0, ZT), d2 = rd.xz; float A = dot(d2, d2), B = dot(o2, d2), disc = B * B - A * (dot(o2, o2) - R * R);
    if (disc > 0. && R > 20.) for (int k = 0; k < 2; k++) {
      float tw = (-B + (k == 0 ? -1. : 1.) * sqrt(disc)) / A, y = ro.y + rd.y * tw;
      if (tw < 1. || tw > best || y < 0.) continue;
      vec2 at_ = o2 + d2 * tw; float az = atan(at_.y, at_.x), H = 24. + 13. * noise(vec2(az * 23., floor(uT * 12.))), fade = (1. - sat(age * .85)) * smoothstep(8., 50., tw);
      if (y < H) col += vec3(.3, .8, 1.7) * pow(1. - y / H, 1.3) * 1.3 * fade;
      col = mix(col, vec3(1.8, 2.3, 2.8), step(abs(y - H), .55 + tw * .0022) * fade);
    }
  }
  // the pillar: a white heart, a gold body, a cyan edge and ink round it, streaming upward
  vec2 o2 = ro.xz - vec2(0, ZT), d2 = rd.xz; float tc = -dot(o2, d2) / max(dot(d2, d2), 1e-5);
  float dist = length(o2 + d2 * tc), y = ro.y + rd.y * tc;
  if (tc > 0. && y > 16.) {
    float flow = noise(vec2(y * .05 - uT * 13., dist * .6 + 2.));
    float W = mix(2., 8., sat(age * 7.)) * (1. + .34 * (noise(vec2(y * .09 - uT * 15., 2.)) - .5)) * (1. - .22 * sat((age - .5) * 2.));
    float seen = step(tc, best + 7.);
    col += vec3(1., .62, .12) * exp(-dist / (W * 2.2)) * (.05 + .7 * seen);
    if (seen > 0.) {
      if (dist < W * 1.62) col = vec3(.03, .03, .12);
      if (dist < W * 1.42) col = vec3(.4, 1.2, 2.3);
      if (dist < W) col = vec3(2.2, 1.42, .18) * (.82 + .45 * step(.55, flow));
      if (dist < W * .46 * (1. + .7 * (flow - .5))) col = vec3(3.2, 3., 2.4);
    }
  }
  // the ball of it where the slug went in
  vec3 oc = vec3(0, 22, ZT - 6.5) - ro; float tb = dot(oc, rd), b = length(oc - rd * tb);
  float Rs = (4. + 15. * (1. - exp(-age * 9.))) * (1. - .6 * sat((age - .2) * 1.8));
  if (tb > 0. && tb - Rs < best + 4.) {
    vec3 q = rd * tb - oc; float sp = pow(noise(vec2(atan(q.y, q.x) * 8., floor(uT * 12.))), 4.);
    col += vec3(1.2, .78, .18) * exp(-b / (Rs * .8)) * .55;
    if (b < Rs * (.62 + 1.3 * sp)) col = vec3(2.4, 1.6, .25);
    if (b < Rs * (.34 + .8 * sp)) col = vec3(3.2, 3., 2.3);
  }
  o = vec4(col * (.93 + .14 * noise(s * vec2(.11, .47))), 1);
}`;

// ---- the path ------------------------------------------------------------------------------------------------------------------
// monotone cubic through [t, value] keys (value a number or a vector): no overshoot, so the camera never swims
function curve(keys) {
  const vec = Array.isArray(keys[0][1]), n = keys.length, dim = vec ? keys[0][1].length : 1;
  const V = (i, d) => (vec ? keys[i][1][d] : keys[i][1]);
  const slopes = Array.from({ length: dim }, (_, d) => {
    const s = Array.from({ length: n - 1 }, (_, i) => (V(i + 1, d) - V(i, d)) / (keys[i + 1][0] - keys[i][0]));
    return Array.from({ length: n }, (_, i) => {
      if (i === 0) return s[0];
      if (i === n - 1) return s[n - 2];
      return s[i - 1] * s[i] <= 0 ? 0 : (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i]);
    });
  });
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const t0 = keys[i][0], h = keys[i + 1][0] - t0, u = clamp((t - t0) / h), u2 = u * u, u3 = u2 * u;
    const out = Array.from({ length: dim }, (_, d) => (2 * u3 - 3 * u2 + 1) * V(i, d) + (u3 - 2 * u2 + u) * h * slopes[d][i] + (-2 * u3 + 3 * u2) * V(i + 1, d) + (u3 - u2) * h * slopes[d][i + 1]);
    return vec ? out : out[0];
  };
}
export const slugZ = curve([[10.57, 2.1], [10.66, 2.35], [10.8, 2.55], [10.98, 2.9], [11.08, 3.4], [11.15, 8], [11.24, 19], [11.36, 40], [11.48, 63], [11.6, 85], [11.68, 101], [HIT, 112]]);
// the slug's way down the street: off the rail, a weave under the gantries, up into the ring
const climb = curve([[2, MUZZLE[1]], [13, 6.5], [24, 3.6], [44, 3.3], [58, 7.5], [72, 11], [84, 11.5], [98, 16], [112, RELAY[1]], [130, RELAY[1]]]);
export function path(z) {
  const free = smooth(2, 18, z), home = smooth(70, 108, z);
  const x = mix(mix(MUZZLE[0], 2.3 * Math.sin(z * 0.082 + 0.3), free), 0, home);
  return [x, climb(z), z];
}
export const slugAt = (t) => path(slugZ(Math.min(t, HIT)));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const CHEST = [SEAL[0], SEAL[1] + 1.05, SEAL[2]];

// round him: [t, azimuth (0: down the street, looking back at him; 180: behind him), radius, height, target, roll, fov]
const ORBIT = [
  [10.15, -36, 4.5, -0.42, [-0.3, 0.12, 0], -0.12, 40], [10.4, -20, 3.8, -0.36, [-0.24, 0.12, 0], -0.07, 36], [10.57, -13, 3.3, -0.3, [-0.2, 0.14, 0], -0.05, 34],
  [10.66, 20, 2.7, -0.42, [-0.4, 0.14, 0.62], -0.17, 43], [10.78, 32, 2.85, -0.48, [-0.3, 0.06, 0.85], -0.16, 43], [10.9, 58, 3.4, -0.42, [-0.15, 0.03, 0.95], -0.09, 41],
  [11, 79, 4.4, -0.22, [-0.1, 0.06, 1.4], 0, 41], [11.08, 88, 4.9, 0, [-0.1, 0.1, 1.55], 0.06, 42],
];
const orbit = ["az", "R", "h", "to", "roll", "fov"].reduce((o, k, i) => ((o[k] = curve(ORBIT.map((q) => [q[0], q[i + 1]]))), o), {});
const orbitView = (t) => {
  const a = (orbit.az(t) * Math.PI) / 180, R = orbit.R(t);
  return { eye: add(CHEST, [R * Math.sin(a), orbit.h(t), R * Math.cos(a)]), to: add(CHEST, orbit.to(t)), roll: orbit.roll(t), fov: orbit.fov(t), az: orbit.az(t) };
};
const gap = curve([[11.24, 3], [11.36, 3.3], [11.5, 4.4], [11.62, 10], [HIT, 16]]);
const off = curve([[11.24, [-0.9, 0.5]], [11.34, [-1.2, 0.3]], [11.4, [0.2, 1.5]], [11.46, [1.6, -0.2]], [11.58, [-1.3, -1]], [11.68, [0.6, -3]], [HIT, [0, -4]]]);
const bank = curve([[11.08, 0.05], [11.24, -0.3], [11.38, 0.42], [11.5, -0.55], [11.62, -0.1], [HIT, 0.04]]);
const lensC = curve([[11.24, 70], [11.36, 80], [11.52, 66], [11.64, 66], [HIT, 62]]);
const chaseView = (t) => {
  const z = slugZ(t), o = off(t), eye = add(path(z - gap(t)), [o[0], o[1], 0]);
  // at the end the lens is down in the street looking up the whole height of the relay
  eye[1] = mix(eye[1], 1.6, smooth(11.5, 11.64, t));
  return { eye, to: lerp(path(z + 7), [0, 37, 116], smooth(11.48, 11.63, t)), roll: bank(t), fov: lensC(t) };
};
// after the hit: up and back over the whole city, then down again to the man who did it. [t, eye, target, fov, roll]
const CRANE = [
  [HIT, [34, 38, 62], [-2, 42, 120], 60, 0.24], [11.98, [58, 76, 4], [0, 56, 118], 68, 0.13], [12.26, [24, 100, -66], [-2, 62, 118], 66, 0],
  [12.48, [-34, 88, -54], [-3, 56, 118], 62, -0.11], [12.65, [2.4, 19.5, -7], [-17, 30, 119], 42, -0.035], [12.76, [4.4, 15.22, -4.6], [-18, 28, 119], 40, -0.03], [13, [4.25, 15.25, -4.05], [-18, 28, 119], 39, -0.04],
];
const crane = [1, 2, 3, 4].map((i) => curve(CRANE.map((q) => [q[0], q[i]])));
export const craneView = (t) => ({ eye: crane[0](t), to: crane[1](t), fov: crane[2](t), roll: crane[3](t) });
export const waveR = (t) => 14 + 158 * Math.max(0, t - HIT) ** 0.8;
export function view(t) {
  if (t <= 11.08) return orbitView(t);
  if (t < 11.24) { // the whip: out past the rail and onto the slug's tail, well clear of his head
    const u = clamp((t - 11.08) / 0.16), e = u * u * (2 - u), a = orbitView(11.08), b = chaseView(11.24), via = [6, 15.6, 7];
    const v = 1 - e, eye = a.eye.map((q, i) => v * v * q + 2 * v * e * via[i] + e * e * b.eye[i]);
    const s = smooth(0, 0.8, u);
    return { eye, to: lerp(lerp(a.to, slugAt(t), smooth(0, 0.45, u)), b.to, smooth(0.55, 1, u)), roll: mix(a.roll, b.roll, s), fov: mix(a.fov, b.fov, s) };
  }
  return t <= HIT ? chaseView(t) : craneView(t);
}

// the world point under a sheet point at a depth: where to stand a drawing so that it lands there
export function unproject(v, x, y, z) {
  const { f, r, u, lens } = basis(v), k = z / (360 * lens);
  return v.eye.map((e, i) => e + f[i] * z + r[i] * (x - 640) * k - u[i] * (y - 360) * k);
}

// ---- drawn into the space -------------------------------------------------------------------------------------------------------
const NEAR = 0.35;
// a polyline of world points, width in metres (capped in px), cut at the lens
export function line3(P, v, pts, wm, col, o = {}) {
  const { max = 90, min = 0, ...k } = o;
  let run = [], w = [];
  const flush = () => { if (run.length > 1) P.line(run, w.length > 1 ? w : [w[0], w[0]], col, { wob: 0, ...k }); run = []; w = []; };
  pts.forEach((p, i) => {
    const a = at(v, p);
    if (a.z < NEAR || Math.abs(a.x - 640) > 2600 || Math.abs(a.y - 360) > 1900) return flush();
    run.push([a.x, a.y]);
    w.push(clamp((Array.isArray(wm) ? wm[i] : wm) * a.k, min, max));
  });
  flush();
}
// rain standing in the air: each drop drawn from where it was on the sheet a moment ago to where it is, so the lens's own speed
// smears it, and it hangs still while time does
const rainClock = curve([[10.15, 0], [10.6, 0.5], [10.72, 0.56], [11.08, 0.6], [11.24, 0.8], [HIT, 1.3], [13, 2.4]]);
export function rain3(P, t, v, n = 420) {
  const prev = view(t - 0.022), c = basis(v).f, mid = v.eye.map((e, i) => e + c[i] * 9);
  const wrap = (x, m, s) => ((((x - m) % s) + s * 1.5) % s) - s / 2 + m;
  for (let i = 0; i < n; i++) {
    const fall = (tt) => [wrap(hash(i + 1) * 22, mid[0], 22), wrap(hash(i + 2) * 16 - rainClock(tt) * 15, mid[1], 16), wrap(hash(i + 3) * 24, mid[2], 24)];
    const p = fall(t), a = at(v, p), b = at(prev, [p[0] + 0.09, p[1] + (rainClock(t) - rainClock(t - 0.022)) * 15 + 0.16, p[2]]);
    if (a.z < 0.6 || b.z < 0.6 || a.x < -40 || a.x > 1320 || a.y < -40 || a.y > 760) continue;
    let dx = b.x - a.x, dy = b.y - a.y; const l = Math.hypot(dx, dy) || 1, max = 190;
    if (l > max) { dx *= max / l; dy *= max / l; }
    const w = clamp(0.012 * a.k, 0.9, 5.5), near = a.z < 2.6 ? 0.55 : 0.72;
    if (l < w * 2.4) P.fill([[a.x, a.y - w * 2.1, 1], [a.x + w * 0.9, a.y + w * 0.3], [a.x, a.y + w * 1.2], [a.x - w * 0.9, a.y + w * 0.3]], { col: "#bfe2ff", a1: near, wob: 0, step: 8 });
    else P.line([[a.x, a.y], [a.x + dx, a.y + dy]], [w, 0], "#b4d8ff", { a1: near, wob: 0, step: 16 });
  }
}
// the yard's lines, strung over the street from gantry to gantry and on into the relay
export function wires3(P, t, v) {
  const Z = [-1.6, 23.5, 52.5, 81.5, 113.5], Y = [16.95, 13.6, 13.6, 13.6, 30];
  for (const x of [-5.4, -2.2, 2.2, 5.4]) for (let s = 0; s < 4; s++) {
    if (s === 0 && Math.abs(x) > 3) continue;
    const x0 = s === 0 ? -1.15 + Math.sign(x) * 0.8 : x, hum = uTheHum(t, Z[s]);
    const pts = Array.from({ length: 15 }, (_, i) => { const u = i / 14, sag = Math.sin(u * Math.PI); return [mix(x0, x, u) + hum * sag * Math.sin(u * 23 + t * 47 + x), mix(Y[s], Y[s + 1], u) - sag * (s === 0 ? 0.5 : 1.1) + hum * sag * Math.sin(u * 17 + t * 39), mix(Z[s], Z[s + 1], u)]; });
    line3(P, v, pts, 0.055, "#070a1c", { max: 16, min: 0.7 });
    line3(P, v, pts.map(([px, py, pz]) => [px, py + 0.035, pz]), 0.018, "#6f97d0", { max: 4, a1: 0.85 });
  }
}
const uTheHum = (t, z) => (slugZ(Math.min(t, HIT)) > z ? 0.09 * Math.exp(-(slugZ(Math.min(t, HIT)) - z) / 60) : 0);
const glow = (P, x, y, r, col, a1, ry = r) => { if (a1 > 0.01 && r > 0.5) P.fill(Array.from({ length: 14 }, (_, i) => [x + r * Math.cos((i / 14) * 6.283), y + ry * Math.sin((i / 14) * 6.283)]), { col, add: 0.6, a1, soft: Math.min(r, ry) * 0.75, wob: 0, step: 12 }); };
// lamps that have woken: a cone to the pavement and a hot head
export function lamps3(P, v, front) {
  for (let k = 7; k >= 0; k--) for (const s of [-1, 1]) {
    const z = 9.5 + 13 * k;
    if (z > front) continue;
    const h = at(v, [s * 5.45, 6.25, z]), f = at(v, [s * 5.45, 0.1, z]);
    if (h.z < 1 || f.z < 1 || h.x < -300 || h.x > 1580) continue;
    const r = Math.min(160, h.k * 1.7);
    P.fill([[h.x - h.k * 0.3, h.y, 1], [h.x + h.k * 0.3, h.y, 1], [f.x + f.k * 1.9, f.y, 1], [f.x - f.k * 1.9, f.y, 1]], { col: [1, 0.72, 0.12], add: 1, a1: 0.13, soft: Math.min(60, h.k * 0.5), wob: 0, step: 14 });
    glow(P, h.x, h.y, r, [1.5, 1.1, 0.25], 0.55);
  }
}
// a mach cone, the field's rings left hanging on the line, and the line itself
export function beam3(P, t, v, fade = 1) {
  const zs = slugZ(Math.min(t, HIT));
  if (zs < 1.7 || fade <= 0.01) return;
  const n = 34, z0 = MUZZLE[2], beat = 1 + 0.18 * hash(Math.floor(t * 24));
  const pts = Array.from({ length: n + 1 }, (_, i) => path(mix(z0, zs, i / n)));
  const taper = pts.map((_, i) => 0.3 + 0.7 * smooth(0, 0.5, i / n) - 0.6 * smooth(0.93, 1, i / n));
  line3(P, v, pts, taper.map((k) => 1.3 * k * beat * fade), [1.3, 0.9, 0.05], { add: 1, soft: 30, a1: 0.45 * fade, max: 170 });
  line3(P, v, pts, taper.map((k) => 0.66 * k * beat * fade), "#0a0820", { max: 108, min: 6, a1: fade });
  line3(P, v, pts, taper.map((k) => 0.43 * k * beat * fade), [2.6, 1.9, 0.25], { max: 80, min: 4 });
  line3(P, v, pts, taper.map((k) => 0.17 * k * beat * fade), [2.8, 2.6, 1.6], { max: 34, min: 2 });
  // two arcs winding round it, re-struck on ones
  const f = Math.floor(t * 24);
  for (const s of [0, Math.PI]) {
    // points and reach grow with the length flown: seventy kinks on one metre of line read as a sound wave
    // only the last few metres behind the slug: a short tight coil, not a wire down the whole street
    const from = Math.max(z0, zs - 11), m = Math.round(clamp((zs - from) * 5, 7, 56)), reach = Math.min(1, 0.2 + (zs - from) / 9);
    const arc = Array.from({ length: m }, (_, i) => { const u = i / (m - 1), z = mix(from, zs, u), [x, y] = path(z), q = z * 2.2 + s + t * 9, r = (0.16 + 0.3 * hash(i * 7 + f + s)) * reach; return [x + r * Math.cos(q), y + r * Math.sin(q), z]; });
    line3(P, v, arc, arc.map((_, i) => 0.03 * fade * (0.15 + 0.85 * (i / (m - 1)))), [0.6, 2.1, 2.7], { max: 8, min: 0.6, a1: fade });
  }
  // air standing round the short length off the rail, before the street's own rings take over
  const short = fade * (1 - smooth(6, 12, zs)) * smooth(2.2, 2.5, zs);
  if (short > 0.02) for (const u of [0.4, 0.75]) { const [x, y] = path(mix(z0, zs, u)); ring3(P, v, [x, y, mix(z0, zs, u)], 0.3 + 0.14 * u, 0.034, 0.9 * short, t + u * 7); }
  // the rings
  for (let z = 8; z < zs - 2; z += 5) {
    const age = (zs - z) / 40, r = 0.4 + 1.6 * outCubic(age * 1.2), a1 = smooth(0.05, 0.2, age) * (1 - smooth(0.35, 1.0, age)) * 0.85 * fade;
    if (a1 <= 0.02) continue;
    const [x, y] = path(z);
    ring3(P, v, [x, y, z], r, 0.07 * (1 - 0.5 * age), a1, t + z);
  }
}
// a torn ring of pressed air across the line of flight
export function ring3(P, v, c, r, wm, a1, seed) {
  const f = Math.floor(seed * 12);
  for (const [q0, q1] of [[0.15, 2.75], [3.05, 4.5], [4.75, 6.25]]) {
    const pts = Array.from({ length: 19 }, (_, i) => { const q = mix(q0, q1, i / 18), k = r * (1 + 0.035 * Math.sin(q * 7 + f * 2.1 + q0 * 9) + 0.025 * (hash((i >> 2) * 5 + f + q0 * 9) - 0.5)); return [c[0] + k * Math.cos(q), c[1] + k * Math.sin(q), c[2]]; });
    const w = pts.map((_, i) => wm * Math.sin(Math.PI * (0.06 + 0.88 * (i / 18))) ** 0.8);
    line3(P, v, pts, w.map((x) => x * 2.3), [0.3, 0.85, 1.7], { add: 1, soft: 12, a1: 0.45 * a1, max: 80 });
    line3(P, v, pts, w, [1.6, 2.2, 2.7], { a1, max: 38 });
    line3(P, v, pts.map(([x, y, z]) => [c[0] + (x - c[0]) * 0.9, c[1] + (y - c[1]) * 0.9, z]), w.map((x) => x * 0.3), "#140f2b", { a1: 0.75 * a1, max: 12 });
  }
}
// the slug: the film's own iron bolt, flying, with its flare and the bow wave off its nose
export function slug3(P, t, v, { size = 0.62, cone = 1, glare = 1 } = {}) {
  if (t >= HIT) return;
  const p = slugAt(t), a = at(v, p), b = at(v, path(p[2] + 0.5));
  if (a.z < NEAR) return;
  const k = clamp((size * a.k) / 100, 0.12, 4.2);
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) / Math.max(1, a.k), side = clamp(len * 2.4);
  glow(P, a.x, a.y, 85 * k * glare, [2.2, 1.6, 0.3], 0.55 * glare);
  if (cone > 0.01) {
    const dir = (() => { const q = path(p[2] + 0.5); return q.map((x, i) => x - p[i]); })(), L = Math.hypot(...dir) || 1, d = dir.map((x) => x / L);
    for (let j = 0; j < 4; j++) {
      const q = (j / 4) * 6.283 + 0.6, e = [Math.cos(q), Math.sin(q), 0];
      const pts = Array.from({ length: 7 }, (_, i) => { const s = (i / 6) * (1 + 2.4 * cone); return p.map((x, m) => x + d[m] * (0.45 - s) + e[m] * (0.14 + s * 0.34)); });
      line3(P, v, pts, pts.map((_, i) => 0.07 * cone * (1 - i / 6.3)), j % 2 ? [1.6, 2.2, 2.7] : [2.6, 2.1, 0.7], { max: 24, a1: 0.9 });
    }
  }
  // star flare behind the iron
  for (const [ax, ay, m] of [[1, 0, 1], [0, 1, 0.4], [0.7, 0.7, 0.26], [0.7, -0.7, 0.26]]) {
    const r = 240 * glare * Math.min(1.5, k) * m * (1 + 0.2 * hash(Math.floor(t * 24)));
    P.line([[a.x - ax * r, a.y - ay * r], [a.x, a.y], [a.x + ax * r, a.y + ay * r]], [0, 9 * Math.min(1.4, k), 0], [2.8, 2.5, 1.3], { add: 0.5, wob: 0 });
  }
  if (side > 0.25) slug(P, a.x, a.y, Math.atan2(dx, -dy), k);
  else {
    // dead astern: the flat hex of its base
    const hex = (r) => Array.from({ length: 6 }, (_, i) => [a.x + r * Math.cos(i * 1.047 + t * 9), a.y + r * Math.sin(i * 1.047 + t * 9), 1]);
    P.fill(hex(40 * k), { col: "#1d1b28", ink: "#140d1c", inkW: 4.5 * Math.min(1, k), rim: [2.6, 1.0, 0.15], rimW: 8 * k, rimDir: [0, -1], wob: 0 });
    P.fill(hex(17 * k), { col: [2.8, 2.1, 0.7], wob: 0 });
  }
}
// the glass of the windows the wake has passed, thrown across the street
export function glass3(P, t, v) {
  const zs = slugZ(Math.min(t, HIT)), items = [];
  if (t < 11.15) return;
  const first = Math.floor((zs - 46) / 2.575), last = Math.floor(zs / 2.575);
  for (let j = first; j <= last; j++) for (const s of [-1, 1]) for (let fl = 1; fl <= 7; fl++) {
    const id = j * 31 + fl * 7 + s * 3;
    if (hash(id) < 0.88) continue;
    const z = (j + 0.5) * 2.575, i = Math.floor(z / 11), face = 9 + 2.2 * glslHash(i + 31, s + 5);
    const tau = (zs + 9 - z) / 32 + (t > HIT ? t - HIT : 0);
    if (tau <= 0.02 || z < 3) continue;
    for (let n = 0; n < 1; n++) {
      const h = hash(id + n * 13 + 1), h2 = hash(id + n * 17 + 2), h3 = hash(id + n * 19 + 3);
      const out = (tt) => [s * (face - (4 + 10 * h) * (1 - Math.exp(-tt * 5))), fl * 3.2 + 1.6 + (h2 - 0.4) * 7 * tt - 6 * tt * tt, z + (h3 - 0.2) * 9 * tt];
      const p = out(tau), a = at(v, p);
      if (a.z < 0.6 || a.x < -200 || a.x > 1480 || a.y < -200 || a.y > 920) continue;
      items.push({ a, tau, p, q: at(v, out(Math.max(0, tau - 0.06))), size: (0.2 + 0.55 * h3 * h3) * a.k, th: tau * 14 * (h - 0.5) + h2 * 6, seed: id * 3 + n });
    }
  }
  items.sort((m, n) => n.a.z - m.a.z);
  for (const { a, q, size, th, seed, tau } of items.slice(-260)) {
    const s = Math.min(size, 90);
    if (s < 1.6) continue;
    if (q.z > 0.6) P.line([[a.x, a.y], [mix(a.x, q.x, 1), mix(a.y, q.y, 1)]], [Math.min(16, s * 0.3), 0], "#e8f4ff", { a1: 0.6 * (1 - smooth(0.2, 0.8, tau)), wob: 0, step: 18 });
    shard(P, a.x, a.y, s, th, seed);
  }
}
// space.js's row numbers, in JS, so the glass leaves the wall where the window is
const glslHash = (x, y) => { const fr = (n) => n - Math.floor(n); let q = [fr(x * 0.1031), fr(y * 0.1031), fr(x * 0.1031)]; const d = q[0] * (q[1] + 33.33) + q[1] * (q[2] + 33.33) + q[2] * (q[0] + 33.33); q = q.map((n) => n + d); return fr((q[0] + q[1]) * q[2]); };
// the relay, black against its own pillar, its ring live
export function relay3(P, v) {
  const Z = 120, ink = "#090820", gold = [2.2, 1.5, 0.3];
  const seg = (a, b, w, col = ink, o = {}) => line3(P, v, [a, b], w, col, { min: 1.2, max: 70, ...o });
  const lx = (y) => mix(9.5, 2.4, y / 52), lz = (y) => mix(5.5, 1.5, y / 52);
  for (const sz of [1, -1]) {
    for (const sx of [1, -1]) seg([sx * 9.5, 0, Z + sz * 5.5], [sx * 2.4, 52, Z + sz * 1.5], 1.2);
    for (let y = 0; y < 48; y += 8) for (const sx of [1, -1]) { seg([sx * lx(y), y, Z + sz * lz(y)], [-sx * lx(y + 8), y + 8, Z + sz * lz(y + 8)], 0.42); seg([-lx(y), y, Z + sz * lz(y)], [lx(y), y, Z + sz * lz(y)], 0.36); }
  }
  [32, 41.5, 51].forEach((y, i) => { const w = 15 - 3.5 * i; seg([-w, y, Z], [w, y, Z], 1); seg([-w, y + 0.65, Z], [w, y + 0.65, Z], 0.22, gold); for (const sx of [1, -1]) seg([sx * (w - 0.8), y, Z], [sx * (w - 0.8), y - 3.4, Z], 0.7); });
  seg([0, 50, Z], [0, 63, Z], 0.55);
  for (const [r, w, col] of [[6.2, 1.5, ink], [6.2, 0.45, [0.4, 1.7, 2.5]], [3.1, 0.9, ink], [3.1, 0.3, [1.6, 2.4, 2.8]]]) line3(P, v, Array.from({ length: 37 }, (_, i) => [r * Math.cos((i / 36) * 6.283), 22 + r * Math.sin((i / 36) * 6.283), 113.5]), w, col, { min: 1, max: 60 });
}
// rings of pressed light climbing the pillar
export function halo3(P, t, v) {
  [[44, 30], [72, 24], [104, 19]].forEach(([y, grow], i) => {
    const age = t - HIT - 0.02 - i * 0.07;
    if (age <= 0) return;
    const r = 8 + grow * outCubic(age * 1.7) + 7 * age, a1 = 1 - 0.75 * smooth(0.35, 1, age);
    const q = Array.from({ length: 49 }, (_, j) => [r * Math.cos((j / 48) * 6.283), y + 6 * age + 0.3 * Math.sin((j / 48) * 37.7 + t * 30), 120 + r * Math.sin((j / 48) * 6.283)]);
    line3(P, v, q, 2.6 * (1 - 0.5 * smooth(0, 0.8, age)), [0.5, 1.4, 2.4], { add: 1, soft: 10, a1: 0.4 * a1, max: 46 });
    line3(P, v, q, 1.2 * (1 - 0.5 * smooth(0, 0.8, age)), [2.6, 2.3, 1.3], { a1, max: 22, min: 1 });
  });
}
// iron and glass thrown out of the coupling, burning as it goes
export function sparks3(P, t, v) {
  const age = t - HIT - 0.04;
  if (age < 0 || age > 0.8) return;
  for (let i = 0; i < 110; i++) {
    const a = hash(i + 4) * 6.283, up = hash(i + 9) * 1.5 - 0.4, sp = 25 + 90 * hash(i + 2) ** 2, f = (hash(i + 6) - 0.7) * 0.8;
    const go = (q) => [Math.cos(a) * (5 + sp * q), 22 + up * sp * q - 26 * q * q, 113.5 + f * sp * q];
    line3(P, v, [go(Math.max(0, age - 0.07)), go(age)], [0, 0.55 * (1 - age)], i % 4 ? [2.6, 1.9, 0.35] : [2.2, 2.6, 2.8], { min: 0, max: 9 });
  }
}
// embers lifting round him as the lens comes home
export function drift3(P, t, v) {
  for (let i = 0; i < 40; i++) {
    const h = hash(i + 41), h2 = hash(i + 43), h3 = hash(i + 47);
    const a = at(v, [SEAL[0] - 6 + 10 * h, SEAL[1] - 0.6 + ((h2 * 3.4 + (t - 12) * 1.5) % 3.4), SEAL[2] - 1 + 7 * h3]);
    if (a.z < 1.6 || a.x < -60 || a.x > 1340 || a.y < -60 || a.y > 780) continue;
    const r = clamp(0.016 * a.k, 1, 6) * (0.7 + 0.5 * hash(i + Math.floor(t * 12)));
    glow(P, a.x, a.y, r * 3, [2.2, 1.4, 0.2], 0.45);
    P.fill([[a.x, a.y - r * 1.6, 1], [a.x + r * 0.7, a.y], [a.x, a.y + r], [a.x - r * 0.7, a.y]], { col: [2.8, 2.3, 0.8], wob: 0, step: 8 });
  }
}

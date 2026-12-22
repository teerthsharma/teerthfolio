// The canyon: one move through real space from the box sent back to the storm's first frame. Containers for walls, every arrow on
// them turned about by two fingers, then the walls peeled into the two coils of antipode-space.js. The storm's world is copied
// here so that the move ends inside it.
import { curve, mix } from "../painter.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { at, basis, march, space, stand } from "../space.js";
import * as A from "./antipode.js";
import { container } from "./antipode-port.js";
import { lit as shape } from "./antipode-shot.js";
import { BONE, ORANGE, ellipse } from "./antipode-wind.js";

const END = 11.125, HIT = 9.25, PI = Math.PI;
const INK = "#0b0708", RIM = "#ff8a1f";

// uT film time, uK how far the sky is the storm's. uA: flow phase, metres the turn has run, heat, seconds of peeling (<0: none).
// uB: the thrown box and its yaw. uC: metres a ring unit (0: no torus yet), the box's roll, canyon standing. uD: the shadow under him
const BODY = glsl`
#define STEPS 230
const float RR = 7.5, TR = 1.9, PI = 3.14159265, TAU = 6.2831853, GY = -5.2, WX = 6.5, PZ = 6.4, LH = 2.6;
const vec3 TC = vec3(0., 25., 75.), SUN = vec3(0., .0499, -.9988), KEY = vec3(.1478, .2464, -.9578);

vec3 dirT(vec3 d) { d.yz = rot(1.86) * d.yz; return d; }
vec3 toT(vec3 p) { return dirT(p - TC) / uC.x; }
float arrow2(vec2 a, float L) {
  float h = L * .46, W = L * .27, y = abs(a.y);
  float shaft = max(abs(a.x + h * .5) - (L - h) * .5, y - L * .09);
  float head = max(L * .5 - h - a.x, ((a.x - L * .5) * W + y * h) / length(vec2(h, W)));
  return min(shaft, head);
}

// ---- the storm's world, as antipode-space.js has it ----
float shell(float u, float v, float r, float ra, float nu, float nv, float len, float speed, float seed, float gaps) {
  float off = abs(r - ra);
  if (off > .5) return off - .3;
  float ring = max(RR + ra * cos(v), .8), vf = v + uA.x * speed;
  float cu = floor(u / TAU * nu), cv = floor(vf / TAU * nv);
  vec2 h = hash2(vec2(mod(cu, nu), mod(cv, nv)) + seed);
  float du = (u - (cu + .5) * TAU / nu) * ring, dv = (vf - (cv + .5) * TAU / nv) * ra;
  float eu = PI * ring / nu, ev = PI * ra / nv, edge = min(eu - abs(du), ev - abs(dv));
  float l = min(len * (.6 + .6 * h.y), 1.8 * ev);
  vec2 a = rot(.78 + (h.x - .5) * .2) * vec2(dv, du - (h.y - .5) * eu * .4);
  float d = h.x > 1. - gaps ? 1e3 : max(arrow2(a, l), off - .04);
  return min(d, max(edge, 0.) + .09);
}
float slot(float u, float v) {
  float ph = (9. * u + 3. * (v + uA.x)) / TAU;
  float per = length(vec2(9. / max(RR + TR * cos(v), 1.), 3. / TR)) / TAU;
  float w = (.13 + .09 * mod(floor(ph), 3.)) * (.7 + .3 * sin(v * 2. + uA.x * 2.));
  return w - abs(fract(ph) - .5) / per;
}
float stream(float u, float v, float r, out float id) {
  const float nu = 30., nv = 8.;
  float rc = 3.5, off = abs(r - rc); id = 0.;
  if (off > 1.3) return off - .9;
  float ring = max(RR + rc * cos(v), 1.), vf = v + uA.x * .55;
  float cu = floor(u / TAU * nu), cv = floor(vf / TAU * nv);
  vec2 key = vec2(mod(cu, nu), mod(cv, nv));
  float h = hash(key + 7.);
  float du = (u - (cu + .5) * TAU / nu) * ring, dv = (vf - (cv + .5) * TAU / nv) * rc;
  float eu = PI * ring / nu, ev = PI * rc / nv, edge = min(eu - abs(du), ev - abs(dv));
  if (h > .34 || cos((cv + .5) * TAU / nv - uA.x * .55) < -.2) return max(edge, 0.) + .3;
  vec3 b = vec3(dv - (hash(key + 3.) - .5) * 1.1, r - rc - (hash(key) - .5) * .9, du);
  b.xy = rot((h - .3) * 1.6 + sin(uA.x * .6 + h * 9.) * .35) * b.xy;
  b.yz = rot(h * 17.) * b.yz;
  id = .001 + h;
  float s = min(1., eu / .8);
  float d = box(b, vec3(.56, .2, .2) * s, .012);
  return min(d, max(edge, 0.) + .22);
}
float crane(vec3 p, float a) {
  p.xz = rot(a) * p.xz;
  float bound = box(p - vec3(3., 14., 0.), vec3(15., 17., 3.), 0.);
  if (bound > 1.) return bound;
  vec3 q = p; q.x = abs(q.x) - 5.; q.z = abs(q.z) - 1.8;
  float d = box(q - vec3(0., 11., 0.), vec3(.38, 11., .38), .05);
  d = min(d, box(p - vec3(0., 22., 0.), vec3(6., .7, 2.2), .05));
  vec3 j = p - vec3(5., 24., 0.); float tri = abs(fract(j.x / 2.4) - .5) * 3.2 - .8;
  d = min(d, max(box(j, vec3(13., .9, .5), .04), min(.7 - abs(j.y), abs(j.y - tri) * .55 - .09)));
  d = min(d, capsule(p, vec3(0., 30., 0.), vec3(16., 24.4, 0.), .14));
  d = min(d, capsule(p, vec3(0., 23., 0.), vec3(0., 30., 0.), .4));
  d = min(d, capsule(vec3(abs(p.x), p.y, abs(p.z)), vec3(5., 2., 1.8), vec3(0., 14., 1.8), .16));
  return d;
}
float small(vec3 p, float a) { return crane(p / .58, a) * .58; }
float port(vec3 p, out float mat, out float id) {
  float d = box(p - vec3(.4, -1.3, .1), vec3(3.1, 1.3, 1.25), .06); mat = 9.; id = 0.;
  float t = box(p - vec3(.4, -3.9, .1), vec3(3.1, 1.3, 1.25), .06); if (t < d) { d = t; mat = 8.; id = .63; }
  float y = p.y - GY;
  if (y < 15.) {
    vec2 c = vec2(7.6, 4.2), i = floor((p.xz - vec2(.4, .1)) / c + .5), l = p.xz - vec2(.4, .1) - i * c, at = i * c;
    float h = hash(i + 3.), n = floor(h * h * 3.6 + 2. * smoothstep(30., 70., length(at)) * hash(i + 8.));
    if (abs(at.x) < 40.) n = min(n, 1.);
    if (abs(at.x) < 24. && at.y > 1. && at.y < 96.) n = 0.;
    if (abs(i.x) < .5 && abs(i.y) < .5) n = 0.;
    float b = n > 0. ? box(vec3(l.x, y - n * 1.3, l.y), vec3(3.05, n * 1.3, 1.22), .05) : 1e3;
    vec2 e = c * .5 - abs(l); b = min(b, max(min(e.x, e.y), 0.) + .25);
    if (b < d) { d = b; mat = 8.; id = fract(h * 13.7); }
  } else d = min(d, y - 14.);
  if (y < d) { d = y; mat = 10.; }
  return d;
}

// ---- the containers going up into it: out of the walls and into the storm's two coils, where they are at the last frame ----
float member(vec3 p, out float id) {
  id = .2;
  float bound = box(p - vec3(0., 22., 32.), vec3(44., 32., 52.), 0.);
  if (bound > 3.) return bound;
  float d = 1e3;
  for (int i = 0; i < 26; i++) {
    float f = float(i), h = hash(vec2(f, 5.)), h2 = hash(vec2(f, 9.));
    float go = uA.w - .34 - .2 * hash(vec2(f, 13.));
    if (go <= 0.) continue;
    float k = clamp(go / .82, 0., 1.); k = k * k * (3. - 2. * k);
    float s = clamp(fract(f / 26. + .2325) + (uA.x - 3.1) * .075, 0., 1.), side = mod(f, 2.) * 2. - 1.;
    vec3 c = vec3(side * mix(30., 9., s), mix(-6., 22., pow(s, 1.15)), mix(20., 67., s));
    c.xz += 9. * sin(vec2(s * 8. + h * 1.5 + side, s * 8. + h * 1.5 + side + 1.57)) * sin(PI * s);
    c += (vec3(h, h2, hash(vec2(f, 3.))) - .5) * vec3(6., 4., 6.);
    vec3 from = vec3(side * (WX + 1.2), LH * (1. + floor(h2 * 3.)) + 1.3, -13. + 3.9 * floor(f * .5) + 1.9 * h);
    c = mix(from, c, k) + vec3(-side * 3.5, 6., 0.) * sin(PI * k);
    vec3 o = p - c; float far = dot(o, o);
    if (far > 40.) { d = min(d, sqrt(far) - 3.8); continue; }
    o.xy = rot((h * 9. + uA.x * (h2 - .5) * 1.4) * k) * o.xy; o.xz = rot(mix(1.5708, h2 * 7. + uA.x * .45, k)) * o.xz;
    vec3 half_ = mix(vec3(3.05, 1.27, 1.22), vec3(2.9, 1.15, 1.15) * (.6 + .4 * sin(PI * clamp(s * 1.1, 0., 1.))), k);
    float b = box(o, half_, .06);
    if (b < d) { d = b; id = h; }
  }
  return d;
}

// ---- the canyon ----
float colN(float i, float s) { return 4. + floor(hash(vec2(i * 1.7, s * 7. + 3.)) * 3.99); }
float peelT(float z, float i, float s) { return .36 * (1. - clamp(abs(z - 2.) / 56., 0., 1.)) + hash(vec2(i, s + 11.)) * .2; }
float left() { return 1. - smoothstep(.8, .98, uA.w); } // what is left of the canyon
// id: side, column, level, how long it has been torn loose. loc: along the wall, up, out of the canyon
float walls(vec3 p, out vec4 id, out vec3 loc) {
  float s = p.x < 0. ? -1. : 1., ax = s * p.x;
  id = vec4(s, 0, 0, 0); loc = vec3(0);
  if (ax < WX - 4.) return WX - 3.4 - ax;
  float zo = s > 0. ? 3.2 : 0., u = (p.z - zo) / PZ, i0 = floor(u), i1 = i0 + (fract(u) > .5 ? 1. : -1.);
  float qx = ax - (WX + 1.23), d = 1e3;
  for (int c = 0; c < 2; c++) {
    float i = c == 0 ? i0 : i1, zc = (i + .5) * PZ + zo, n = colN(i, s), tc = uA.w - peelT(zc, i, s);
    if (tc <= 0.) {
      float b = box(vec3(qx, p.y - n * LH * .5, p.z - zc), vec3(1.23, n * LH * .5, 3.11), .07);
      float dy = abs(fract(p.y / LH + .5) - .5) * LH;
      b = max(b, -max(dy - .055, qx + 1.11));
      if (b < d) { float j = clamp(floor(p.y / LH), 0., n - 1.); d = b; id = vec4(s, i, j, 0); loc = vec3(p.z - zc, p.y - (j + .5) * LH, qx); }
    } else for (int j = 0; j < 7; j++) {
      if (float(j) >= n) break;
      float th = max(tc - (n - 1. - float(j)) * .04, 0.);
      float g = left() * (1. - smoothstep(.8, 1.05, th));
      if (g < .03) continue;
      float h = hash(vec2(i + float(j) * 13., s + 5.));
      vec3 q = vec3(qx - th * (2. + 3. * h) - th * th * 30., p.y - (float(j) + .5) * LH - th * 4. - th * th * (18. + 22. * h), p.z - zc);
      q.yz = rot(th * (h - .5) * 2.2) * q.yz; q.xz = rot(th * (fract(h * 7.) - .5) * 3.4) * q.xz;
      float b = box(q, vec3(1.23, 1.26, 3.09) * g, .07 * g);
      if (b < d) { d = b; id = vec4(s, i, float(j), th); loc = q.zyx; }
    }
  }
  return d;
}
float backRow(vec3 p, out vec4 id, out vec3 loc) {
  float s = p.x < 0. ? -1. : 1., ax = s * p.x;
  id = vec4(s, 0, 0, 0); loc = vec3(0);
  if (ax < WX + 5.5) return WX + 6.5 - ax;
  // clear of the row altogether: without these the sky is stepped through cell by cell and ends up black
  if (ax > WX + 12.) return ax - (WX + 10.5);
  if (p.y > 72.) return p.y - 70.;
  float zo = s > 0. ? 1.1 : 4.3, u = (p.z - zo) / PZ, i = floor(u), zc = (i + .5) * PZ + zo;
  float n = 3. + floor(hash(vec2(i, s * 3. + 21.)) * 4.99), th = max(uA.w - peelT(zc, i, s + 4.), 0.);
  float edge = (.5 - abs(fract(u) - .5)) * PZ + .7;
  if (th > .7 || left() < .03) return edge;
  float y = p.y - th * th * 90.;
  vec3 q = vec3(ax - (WX + 9.), y - n * LH * .5, p.z - zc);
  float b = box(q, vec3(1.23, n * LH * .5, 3.1) * left(), .07 * left());
  float dy = abs(fract(y / LH + .5) - .5) * LH;
  b = max(b, -max(dy - .07, q.x + 1.09));
  float j = floor(y / LH);
  id = vec4(s, i, j, th); loc = vec3(q.z, y - (j + .5) * LH, q.x);
  return min(b, edge);
}
// the deck underfoot is the roofs of the bottom row; late on its containers come up with the rest
vec4 tileAt(float j, float i) { // centre x, height, centre z, how long loose
  vec2 c = vec2(-WX + (j + .5) * 2.6, (i + .5) * PZ);
  float th = max(uA.w - .2 - min(abs(c.y) * .006, .2) - .2 * hash(vec2(i, j + 40.)), 0.);
  float up = -th * th * 40.;
  return vec4(c.x, -1.3 + up, c.y, th);
}
float deck(vec3 p, out vec4 id) {
  id = vec4(0);
  if (abs(p.x) > WX + .5) return abs(p.x) - WX;
  if (uA.w <= .2 && p.y > .4) return p.y;
  float uj = (p.x + WX) / 2.6, ui = p.z / PZ, j0 = clamp(floor(uj), 0., 4.), i0 = floor(ui);
  float j1 = clamp(j0 + (fract(uj) > .5 ? 1. : -1.), 0., 4.), i1 = i0 + (fract(ui) > .5 ? 1. : -1.), d = 1e3;
  for (int k = 0; k < 4; k++) {
    float j = k < 2 ? j0 : j1, i = k == 0 || k == 2 ? i0 : i1;
    vec4 c = tileAt(j, i);
    float g = left() * (1. - smoothstep(.62, .85, c.w));
    if (g < .03) continue;
    vec3 q = p - c.xyz;
    q.xy = rot(c.w * (hash(vec2(i, j)) - .5) * 1.8) * q.xy; q.yz = rot(c.w * (hash(vec2(j, i)) - .5) * 1.1) * q.yz;
    float b = box(q, vec3(1.262, 1.3, 3.15) * g, .05 * g);
    if (b < d) { d = b; id = vec4(i, j, 0, c.w); }
  }
  return d;
}
float gantry(vec3 p, out float lamp) {
  float k = floor((14. - p.z) / 30. + .5), gz = 14. - 30. * k;
  lamp = 0.;
  float dz = abs(p.z - gz);
  if (dz > 2.) return dz - 1.;
  if (gz > 0.) return 2.;
  float th = max(uA.w - min(abs(gz) * .002, .12), 0.);
  if (th > .6 || left() < .03) return 2.;
  vec3 q = p - vec3(0., th * th * 140., gz);
  float d = box(q - vec3(0., 17.5, 0.), vec3(WX + 4.2, .36, .44), .04);
  d = min(d, box(q - vec3(0., 15.9, 0.), vec3(WX + 4.2, .17, .22), .03));
  float tri = abs(fract(q.x / 2.6) - .5) * 2.8 - .7;
  d = min(d, max(box(q - vec3(0., 16.65, 0.), vec3(WX + 4., .8, .11), .02), abs(q.y - 16.65 - tri) * .6 - .1));
  d = min(d, box(vec3(abs(q.x) - (WX + 3.7), q.y - 8.7, q.z), vec3(.32, 8.9, .32), .04));
  float l = box(vec3(abs(q.x) - 3.6, q.y - 15.5, q.z), vec3(.55, .24, .36), .1);
  if (l < d) { d = l; lamp = 1.; }
  return d;
}
float thrown(vec3 p, out vec3 l) {
  vec3 q = p - uB.xyz; l = q;
  if (dot(q, q) > 36.) return length(q) - 3.6;
  q.xz = rot(uB.w) * q.xz; q.xy = rot(uC.y) * q.xy; l = q;
  return box(q, vec3(3.05, 1.3, 1.22), .07);
}

vec3 mapM(vec3 p) {
  vec3 res = vec3(1e3, 0., 0.);
  float id, mat, d;
  if (uC.x > 0.) {
    vec3 q = toT(p); float rho = length(q.xz); vec2 w = vec2(rho - RR, q.y); float r = length(w);
    if (r > 5.6) res.x = (r - 5.0) * uC.x;
    else {
      float u = atan(q.z, q.x), v = atan(w.y, w.x);
      res = vec3(max(abs(r - TR) - .09, slot(u, v)) * .8, 1., 0.);
      d = torus(q, RR - TR - .2, .11); if (d < res.x) res = vec3(d, 2., 0.);
      d = r - .7 - .2 * sin(u * 11. + uA.x * 3.) * sin(v * 3. - uA.x * 2.); if (d < res.x) res = vec3(d * .8, 3., 0.);
      d = shell(u, v, r, TR + .24, 20., 5., 1.9, 1., 0., .45);
      if (d < res.x) res = vec3(d, 4., 0.);
      d = stream(u, v, r, id); if (d < res.x) res = vec3(d, 5., id);
      res.x *= uC.x;
    }
  }
  if (uA.w > 0.) { d = member(p, id); if (d < res.x) res = vec3(d, 7., id); }
  d = port(p, mat, id); if (d < res.x) res = vec3(d, mat, id);
  vec3 g = p - vec3(0., GY, 0.);
  d = min(min(small(g - vec3(-27., 0., 56.), -.35), small(g - vec3(29., 0., 60.), 3.5)), min(small(g - vec3(-46., 0., 66.), .5), small(g - vec3(48., 0., 70.), 2.6)));
  d = min(d, min(small(g - vec3(-13., 0., 68.), .1), small(g - vec3(14., 0., 70.), 3.1)));
  if (d < res.x) res = vec3(d, 11., 0.);
  if (uC.z > .5 && left() > .02) {
    vec4 w; vec3 loc; float lamp;
    vec3 h = vec3(abs(g.x), g.y, g.z);
    d = min(min(crane(h - vec3(34., 0., -92.), 2.3) , crane(h - vec3(58., 0., -150.), .8)), crane(h - vec3(22., 0., -210.), 2.8));
    if (d < res.x) res = vec3(d, 11., 0.);
    d = walls(p, w, loc); if (d < res.x) res = vec3(d, 20., 0.);
    d = backRow(p, w, loc); if (d < res.x) res = vec3(d, 21., 0.);
    d = deck(p, w); if (d < res.x) res = vec3(d, 22., 0.);
    d = gantry(p, lamp); if (d < res.x) res = vec3(d, lamp > .5 ? 24. : 23., 0.);
    d = thrown(p, loc); if (d < res.x) res = vec3(d, 25., 0.);
  }
  if (res.x < .2) res.x += (noise3(p * 7.) - .5) * .01;
  return res;
}
float map(vec3 p) { return mapM(p).x; }

// the turn running down the canyon from where he stands
float flipAt(float d) { return clamp((uA.y - d) / (1.6 + d * .12), 0., 1.); }
float front(float d) { float x = (uA.y - d) / (2.5 + d * .16); return uA.y > .01 ? exp(-x * x) : 0.; }
// the whole port as one vector field: every arrow bearing down on him and, once the turn has passed it, pointing away
vec3 field(vec2 p, vec3 col) {
  float vis = 1. - smoothstep(10.16, 10.4, uT);
  if (vis <= 0.) return col;
  vec2 c = (floor(p / 9.) + .5) * 9.; float r = length(c), f = flipAt(r), cf = cos(PI * f);
  vec2 a = rot(-atan(c.y, c.x)) * (p - c);
  a.x /= -(abs(cf) < .12 ? (cf < 0. ? -.12 : .12) : cf);
  float ad = arrow2(a, 7.2) * max(abs(cf), .35);
  if (ad < .3) {
    vec3 ac = f < .5 ? vec3(.2, .3, .55) : vec3(1.35, .46, .012);
    ac = mix(ac, vec3(3., 2.2, .9), front(r));
    col = mix(col, ad < 0. ? ac : vec3(.006, .004, .016), vis);
  }
  return col;
}
float lamps(vec3 p, vec3 n) {
  float k = floor((14. - p.z) / 30. + .5), v = 0.;
  for (int a = -1; a <= 1; a++) for (int b = 0; b < 2; b++) {
    vec3 l = vec3(b == 0 ? -3.6 : 3.6, 15.2, 14. - 30. * (k + float(a))) - p;
    float r = length(l);
    v += max(dot(n, l / r) * .7 + .3, 0.) * smoothstep(23., 6., r);
  }
  return v;
}
// a container's side: two tones and a highlight, ribs, rails, and the arrow that turns about where it stands
vec3 side(vec3 p, vec3 n, vec3 loc, float h, float d, float t, float len, float hatch) {
  vec3 base = h < .34 ? vec3(.5, .12, .03) : h < .56 ? vec3(.045, .12, .27) : h < .72 ? vec3(.035, .16, .19) : h < .86 ? vec3(.3, .27, .25) : vec3(.075, .055, .1);
  float inner = step(loc.z, -1.05), f = flipAt(d), fr = front(d);
  float tone = lamps(p, n) * .72 + .5 * step(.25, dot(n, KEY)) + .22 * step(.5, noise(vec2(loc.x * .5 + h * 31., loc.y * .7))) - .08;
  vec3 dark = base * vec3(.3, .36, .62) + vec3(.005, .011, .032), mid = base * .8 + vec3(.04, .018, .008), hi = base * 1.3 + vec3(.26, .095, .004);
  vec3 col = tone > .84 ? hi : tone > .46 ? mid : dark;
  // the turn's light stays on what it has passed
  col = mix(col, col * vec3(.82, .66, .66) + vec3(.035, .006, .002), f * .8);
  float rib = fract(loc.x * 2.6);
  col *= 1. - .42 * smoothstep(.55, .66, rib) * inner * step(t, 90.);
  col = mix(col, col * 1.55 + .02, step(abs(rib - .3), .055) * inner * step(t, 34.));
  col = mix(col, col * .45, max(step(2.84, abs(loc.x)), step(1.07, abs(loc.y))) * inner);
  col *= 1. - .22 * hatch * step(tone, .34) * step(t, 30.);
  // the far light along the edge that faces it
  col = mix(col, vec3(1.25, .46, .025), step(loc.x, -2.93) * inner * (1. - .6 * step(70., t)));
  float cf = cos(PI * f); vec2 a = vec2(loc.x / (abs(cf) < .1 ? (cf < 0. ? -.1 : .1) : cf), loc.y);
  float ad = arrow2(a, len) * max(abs(cf), .35);
  if (inner > .5 && ad < .1) {
    vec3 ac = f < .5 ? (tone > .34 ? vec3(.92, .86, .72) : vec3(.42, .42, .54)) : (loc.y > .34 ? vec3(1.45, .6, .03) : vec3(1.1, .32, .008));
    ac = mix(ac, vec3(2.7, 1.7, .45), fr);
    col = ad < 0. ? ac : vec3(.02, .008, .03);
  }
  col += vec3(1.6, .55, .02) * fr * (inner > .5 ? .4 : .2);
  return col;
}

vec3 dusk(vec3 c, vec3 p, vec3 n, float edge) {
  vec3 d = c * vec3(.09, .13, .28) + vec3(.004, .007, .022);
  d = mix(d, vec3(.6, .2, .012), step(.86, edge) * step(.05, dot(n, normalize(TC - p))));
  return mix(c, d, uK);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 m = mapM(p); int mt = int(m.y + .5);
  vec3 Lv = TC - p; float LD = length(Lv); vec3 L = Lv / LD;
  float ink = clamp(1.3 - t / 90., .3, 1.), heat = uA.z;
  float hatch = smoothstep(.3, .42, abs(fract((gl_FragCoord.x * .8 + gl_FragCoord.y) / 15. + noise(gl_FragCoord.xy * .015) * 1.6) - .5));
  float brush = .86 + .28 * noise3(p * vec3(.7, 1.8, .7));
  float edge = 1. - abs(dot(n, -rd));
  if (mt == 20 || mt == 21) {
    vec4 id; vec3 loc;
    if (mt == 20) walls(p, id, loc); else backRow(p, id, loc);
    float h = hash(vec2(id.y * 3. + id.z * 17., id.x + 31.)), d = abs(p.z) + id.z * .8 + 1.5 * hash(vec2(id.y, id.z));
    vec3 col = side(p, n, loc, h, d, t, mt == 20 ? 3.9 : 3.2, hatch);
    if (mt == 21) col = col * vec3(.5, .55, .75) + vec3(.004, .008, .026) + step(1.3, col.r) * vec3(.5, .15, 0.);
    if (n.y > .7) col = field(p.xz, mix(col, vec3(.02, .034, .09), .6));
    return vec4(dusk(col * brush, p, n, edge), ink);
  }
  if (mt == 22) {
    float lamp = lamps(p, n), lane = floor((p.x + WX) / 2.6);
    vec3 col = vec3(.011, .019, .052) + vec3(.008, .006, .012) * mod(lane, 2.);
    col += vec3(.035, .07, .19) * step(.57, noise(p.xz * vec2(.5, .14) + 3.));
    col *= 1. - .34 * step(.66, fract(p.z * 1.5)) * step(t, 40.);
    float streak = step(.54, noise(vec2(p.x * 2.6, p.z * .11)));
    col += vec3(.8, .28, .012) * exp(-abs(p.x) / 3.4) * streak * smoothstep(1., 22., uEye.z - p.z);
    col += vec3(1.5, .7, .08) * step(.66, noise(vec2(p.x * 5., p.z * .22 + 7.))) * exp(-abs(p.x) / 1.7) * smoothstep(3., 30., uEye.z - p.z);
    col += vec3(.42, .17, .02) * step(.62, lamp) * step(.45, noise(vec2(p.x * 3.4, p.z * .3)));
    float cz = (floor(p.z / 9.) + .5) * 9., d = abs(cz) + .7, f = flipAt(d), cf = cos(PI * f);
    vec2 a = vec2((p.z - cz) / (abs(cf) < .1 ? (cf < 0. ? -.1 : .1) : cf), p.x);
    float ad = arrow2(a, 4.4) * max(abs(cf), .35);
    if (ad < .11) col = ad < 0. ? mix(f < .5 ? vec3(.36, .36, .44) : vec3(1.1, .34, .01), vec3(3., 2.2, .9), front(d)) * (.75 + .25 * step(.42, noise(p.xz * 2.))) : vec3(.006, .004, .016);
    col += vec3(1.3, .46, .025) * front(abs(p.z)) * .4;
    col = mix(col, vec3(.004, .004, .014), step(abs(fract((p.x + WX) / 2.6 + .5) - .5) * 2.6, .07));
    if (uD.w > 0.) col *= 1. - uD.w * smoothstep(1.25, .45, length((p.xz - uD.xy) / uD.z) + .25 * (noise(p.xz * 9.) - .5));
    return vec4(dusk(col * brush, p, n, edge), ink);
  }
  if (mt == 23) {
    vec3 col = vec3(.012, .017, .045);
    col = mix(col, vec3(.95, .34, .025), step(.35, dot(n, SUN)) * .85);
    col += vec3(.45, .17, .01) * step(n.y, -.6);
    return vec4(col * brush, ink);
  }
  if (mt == 24) return vec4(n.y < -.2 || n.z > .5 || n.z < -.5 ? vec3(3.6, 2., .45) : vec3(.05, .025, .02), ink * .5);
  if (mt == 25) {
    vec3 loc; thrown(p, loc);
    float lk = step(.2, dot(n, normalize(vec3(.35, .6, .7))));
    vec3 col = lk > .5 ? vec3(.86, .34, .075) : vec3(.3, .08, .07);
    col *= 1. - .34 * smoothstep(.55, .66, fract(loc.x * 2.9));
    col = mix(col, col * .42, max(step(2.84, abs(loc.x)), step(1.07, abs(loc.y))));
    float face = max(step(1.1, abs(loc.z)), step(1.2, abs(loc.y)));
    float ad = arrow2(vec2(loc.x, abs(loc.y) > 1.2 ? loc.z : loc.y), 4.1);
    if (face > .5 && ad < .11) col = ad < 0. ? (lk > .5 ? vec3(1.15, 1.06, .86) : vec3(.55, .5, .55)) : vec3(.03, .01, .02);
    if (step(3.0, abs(loc.x)) > .5) col *= .6 + .4 * step(.1, abs(fract(loc.z * 1.6) - .5));
    col = mix(col, vec3(1.9, .75, .05), step(.8, edge + .12 * (noise3(p * 2.) - .5)) * step(-.5, n.y));
    return vec4(col * brush, ink);
  }
  if (mt >= 1 && mt <= 4) {
    vec3 q = toT(p), nt = dirT(n); float rho = max(length(q.xz), .001); vec2 w = vec2(rho - RR, q.y);
    float v = atan(w.y, w.x), u = atan(q.z, q.x), inner = -cos(v);
    if (mt == 2) return vec4(vec3(2.4, 1.8, .85), 0.);
    if (mt == 3) return vec4(mix(vec3(1.3, .55, .03), vec3(1.8, 1.3, .4), step(.55, noise(vec2(u * 30., v + uA.x)))) * (.8 + .3 * heat), 0.);
    if (mt == 4) return vec4(mix(vec3(1.2, 1.12, .95), vec3(1.5, .5, .02), step(.72, noise3(p * .12 + 4.))), ink);
    vec3 away = normalize(vec3(q.x / rho * w.x, w.y, q.z / rho * w.x));
    float ph = (9. * u + 3. * (v + uA.x)) / TAU, s = fract(ph);
    vec3 col = inner > .62 ? vec3(1.6, 1.15, .42) : inner > .05 ? vec3(1.3, .6, .025) : inner > -.55 ? vec3(.82, .17, .006) : vec3(.23, .035, .045);
    col = mix(col, col * 1.45 + vec3(.14, .08, .01), step(abs(s - .2), .075));
    col = mix(col, vec3(.035, .008, .025), step(abs(s - .8), .05));
    col = mix(col, vec3(1.25, 1.05, .7), step(abs(s - .34), .016) * step(.4, noise(vec2(v * 2. + uA.x * 2., floor(ph)))));
    if (dot(nt, away) < -.3) col = mix(vec3(1.05, .3, .01), vec3(1.6, .85, .1), step(.55, noise(vec2((v + uA.x) * 1.6, u * 34.))));
    col = mix(col, vec3(.07, .4, 1.05), step(.66, edge) * step(inner, .1));
    return vec4(col * brush * (.85 + .2 * heat), ink * .85);
  }
  float lk = lit(p, n, L);
  float rim = smoothstep(.54, .64, edge + .16 * (noise3(p * 1.5) - .5)) * step(-.15, dot(n, L));
  vec3 col;
  if (mt == 5 || mt == 7) {
    float h = fract(m.z * 7.31);
    vec3 base = h < .46 ? vec3(.66, .17, .03) : h < .68 ? vec3(.6, .52, .42) : vec3(.05, .13, .3);
    col = mix(base * vec3(.16, .17, .34) + vec3(.008, .012, .04), base * 1.15 + vec3(.3, .09, 0.), lk);
    col = mix(col, col * .5, smoothstep(.55, .65, fract(dot(p, vec3(1.7, .9, 1.3)))) * step(t, 60.));
    col = mix(col, vec3(1.6, .66, .05), rim);
    col *= brush * (1. - .24 * hatch * (1. - lk));
  } else if (mt == 8 || mt == 9) {
    float h = m.z;
    vec3 base = mt == 9 ? vec3(.22, .2, .24) : h < .3 ? vec3(.035, .07, .15) : h < .55 ? vec3(.06, .11, .2) : h < .8 ? vec3(.12, .14, .22) : vec3(.24, .07, .035);
    float fall = exp(-LD / 140.) * (.7 + .5 * heat);
    col = mix(base * vec3(.4, .45, .75), base * .8 + vec3(.62, .2, .012) * fall, lk);
    float along = abs(n.x) > .5 ? p.z : p.x;
    col *= 1. - .42 * smoothstep(.55, .65, fract(along * 2.9)) * step(abs(n.y), .5);
    col = mix(col, vec3(1.5, .55, .05), rim * .8 * step(t, 60.));
    if (mt == 8) col *= mix(.32, 1., smoothstep(8., 40., t));
    if (mt == 9 && n.y > .7) { col = mix(vec3(.05, .05, .09), vec3(.3, .14, .07), lk); float ad = arrow2(rot(1.5708) * (p.xz - vec2(.4, -.2)), 1.9); if (ad < .06) col = ad < 0. ? vec3(1.1, .4, .02) : vec3(.02); }
    col *= brush * (1. - .2 * hatch * (1. - lk));
    if (mt == 8 && n.y > .7) col = field(p.xz, col);
  } else if (mt == 10) {
    float streak = step(.6, noise(vec2(p.x * .9, p.z * .07)));
    col = vec3(.006, .014, .04);
    col += vec3(.7, .22, .012) * exp(-abs(p.x) / 22.) * streak * (.35 + .5 * heat) * smoothstep(-2., 30., p.z);
    col += vec3(.04, .16, .38) * step(.72, noise(vec2(p.x * .23 + 9., p.z * .05)));
    col += vec3(.16, .15, .19) * smoothstep(.14, .07, abs(fract(p.z / 4.2 + .5) - .5)) * step(.5, fract(p.x * .4)) * step(length(p.xz), 50.);
    vec2 cell = floor(p.xz / 5.); vec2 f = fract(p.xz / 5.) - .3 - .4 * hash2(cell);
    if (hash(cell) > .86) col += vec3(2.4, 1.2, .25) * smoothstep(.07, .03, length(f));
    if (lk < .5) col *= .55;
    col = field(p.xz, col);
  } else {
    col = vec3(.012, .016, .042);
    col = mix(col, vec3(1.3, .46, .04), rim * lk);
    col += vec3(.09, .03, .0) * lk;
    if (abs(p.y - GY - 17.4) < .45) col = vec3(2.6, .4, .08);
  }
  return vec4(col, ink);
}

// cold cloud over the canyon, and the sodium lamp of the far end
vec3 canyonSky(vec3 rd) {
  float h = rd.y, az = atan(rd.x, -rd.z), toward = max(dot(rd, SUN), 0.);
  vec3 c = mix(vec3(.032, .05, .125), vec3(.005, .008, .025), smoothstep(0., .6, h));
  vec2 q = vec2(az * 2.6, h * 7.) + vec2(uT * .5, 0.);
  float cl = fbm(q + 1.3 * vec2(fbm(q * 2.), fbm(q * 2. + 7.)));
  c = mix(c, vec3(.055, .085, .2), smoothstep(.5, .51, cl));
  c = mix(c, vec3(.1, .14, .29), smoothstep(.6, .612, cl));
  c = mix(c, vec3(.75, .26, .02), smoothstep(.585, .6, cl) * smoothstep(.63, .615, cl) * exp(-abs(az) * 1.6) * smoothstep(.6, .05, h));
  c += vec3(1.05, .38, .025) * (pow(toward, 12.) * .5 + pow(toward, 70.) * .8);
  c += vec3(1.1, .42, .05) * exp(-abs(rd.y) * 22.) * (.35 + .65 * smoothstep(9.6, 9.9, uT));
  c += vec3(2.6, 1.6, .55) * smoothstep(.99925, .99955, toward);
  c += vec3(1.5, .8, .2) * smoothstep(.004, 0., abs(rd.y - SUN.y)) * exp(-abs(az) * 9.) * step(rd.z, 0.);
  return c;
}
vec3 stormSky(vec3 rd) {
  vec3 toC = normalize(TC - uEye), rx = normalize(cross(vec3(0., 1., 0.), toC)), ry = cross(toC, rx);
  vec2 s2 = vec2(dot(rd, rx), dot(rd, ry)) / max(dot(rd, toC), .25);
  float r = length(s2), a = atan(s2.y, s2.x);
  float sw = a + 2.4 * log(r + .08) - uA.x * .11;
  vec2 c = vec2(cos(sw), sin(sw));
  float cl = fbm(c * 1.7 + vec2(r * 3., r * 1.4)) * .7 + fbm(c * 5. + r * 8.) * .3;
  vec3 bg = mix(vec3(.01, .024, .07), vec3(.004, .006, .024), clamp(rd.y * 1.5, 0., 1.));
  bg = mix(bg, vec3(.022, .06, .16), smoothstep(.49, .502, cl));
  bg = mix(bg, vec3(.05, .13, .29), smoothstep(.6, .612, cl));
  bg += vec3(.85, .26, .015) * smoothstep(.585, .6, cl) * smoothstep(.628, .614, cl) * exp(-abs(r - .42) * 2.6) * (.3 + .6 * uA.z);
  bg += vec3(.03, .09, .22) * exp(-abs(rd.y) * 12.);
  if (rd.y < 0.) {
    float far = (uEye.y - GY) / max(-rd.y, .002); vec2 q = (uEye + rd * far).xz / 9., cell = floor(q);
    vec3 land = vec3(.008, .016, .045) + vec3(1.6, .75, .14) * step(.84, hash(cell + 7.)) * step(length(fract(q) - .5), .1);
    bg = mix(bg, land, smoothstep(0., .03, -rd.y));
  }
  return bg * (.9 + .2 * fbm(vec2(a * 9. + r * 20., r * 6.)));
}
vec4 air(vec3 rd, float t) {
  vec3 glow = vec3(0);
  if (uC.x > 0.) {
    vec3 oc = uEye - TC; float S = uC.x, b = dot(oc, rd), disc = b * b - dot(oc, oc) + 140. * S * S;
    float g = 0., wide = 0.;
    if (disc > 0.) {
      float s0 = max(-b - sqrt(disc), 0.), s1 = min(-b + sqrt(disc), t);
      if (s1 > s0) {
        float ds = (s1 - s0) / 36.;
        for (int i = 0; i < 36; i++) {
          vec3 q = toT(uEye + rd * (s0 + (float(i) + .5) * ds));
          float dc = length(vec2(length(q.xz) - RR, q.y));
          g += exp(-dc * 1.3) * ds / S; wide += exp(-dc * .55) * ds / S;
        }
      }
    }
    float gg = g * .3; gg = mix(gg, floor(gg * 3. + .5) / 3., .6);
    glow = (vec3(1., .3, .008) * min(gg, 1.1) * .34 + vec3(1., .36, .03) * wide * .006) * (.5 + .5 * uA.z) * smoothstep(1., 2.6, S);
  }
  float toward = max(dot(rd, SUN), 0.);
  if (t > 9e4) return vec4((uK < .999 ? canyonSky(rd) * (1. - uK) : vec3(0)) + (uK > .001 ? stormSky(rd) * uK : vec3(0)) + glow, 1.);
  float h1 = (1. - exp(-max(t - 16., 0.) / 210.)) * (1. - uK);
  float h2 = max(1. - exp(-max(t - 12., 0.) / 420.), .001) * uK;
  float h = clamp(h1 + h2, .001, 1.);
  vec3 fog = mix(vec3(.028, .05, .13), vec3(1.15, .45, .04), pow(toward, 30.));
  vec3 beam = vec3(.55, .2, .012) * pow(toward, 45.) * smoothstep(25., 260., t) * (1. - uK);
  // from over the port: the lamps of the whole coast along the horizon, and the turn crossing it all as one ring
  fog = mix(fog, vec3(.42, .15, .025), smoothstep(-.13, -.01, rd.y) * smoothstep(8., 20., uEye.y) * (1. - uK));
  vec3 p = uEye + rd * t; float R = length(p.xz), w = 1.1 + uA.y * .024, x = (R - uA.y) / w, y = (R - uA.y * .74) / (w * .5);
  vec3 ring = uA.y > .01 ? (vec3(2., 1.25, .4) * exp(-x * x) + vec3(.9, .28, .015) * exp(-y * y)) * smoothstep(9.55, 9.8, uT) * (1. - smoothstep(10.35, 10.6, uT)) : vec3(0);
  // behind the ring every stack out to the horizon catches the light, and the field itself stands over them: arrows bearing away
  float lit = smoothstep(9.45, 9.62, uT) * (1. - smoothstep(10.16, 10.4, uT));
  if (lit > 0. && rd.y < -.02) {
    float tp = (uEye.y - 6.) / -rd.y; vec2 q = uEye.xz + rd.xz * tp, c = (floor(q / 11.) + .5) * 11.; float r = length(c);
    float turned = step(.5, flipAt(r)) * lit * (1. - .65 * smoothstep(130., 330., tp));
    float ad = arrow2(rot(-atan(c.y, c.x)) * (q - c), 9.2), ink = .05 + tp * .0022;
    ring += vec3(2., .9, .05) * smoothstep(ink, -ink, ad) * turned * smoothstep(30., 58., tp) * step(tp, t + 4.);
    ring += vec3(.15, .042, .002) * step(.5, flipAt(R)) * lit * smoothstep(26., 60., t) * (1. - smoothstep(150., 330., t));
  }
  float dim = .62 * (1. - smoothstep(16., 58., t)) * smoothstep(9., 20., uEye.y) * (1. - uK);
  float hd = clamp(1. - (1. - h) * (1. - dim), .001, 1.);
  return vec4(((fog * h1 + vec3(.022, .055, .15) * h2 + glow * .7 + beam) * (1. - dim) + vec3(.008, .012, .04) * dim + ring) / hd, hd);
}`;

export const loadCanyon = (F) => space(F, "AP_CANYON", BODY);

// ---- the camera ---------------------------------------------------------------------------------------------------------------
// Hermite through keys [time, values..., ease]
function path(u, keys) {
  let i = 0;
  while (i < keys.length - 2 && u >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], du = b[0] - a[0], h = ramp(a[0], b[0], u), h2 = h * h, h3 = h2 * h, n = a.length - 1;
  const slope = (j, k) => { const p = keys[Math.max(0, j - 1)], q = keys[Math.min(keys.length - 1, j + 1)]; return ((q[k] - p[k]) / (q[0] - p[0])) * keys[j][n]; };
  return Array.from({ length: n - 1 }, (_, m) => { const k = m + 1; return (2 * h3 - 3 * h2 + 1) * a[k] + (h3 - 2 * h2 + h) * du * slope(i, k) + (-2 * h3 + 3 * h2) * b[k] + (h3 - h2) * du * slope(i + 1, k); });
}
// the view from eye that puts the point p on the sheet at (sx, sy)
function framed(eye, p, sx, sy, roll, fov) {
  const d = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], f = 360 / Math.tan((fov * PI) / 360), c = Math.cos(roll), s = Math.sin(roll);
  const x = c * (sx - 640) + s * (sy - 360), y = -s * (sx - 640) + c * (sy - 360), el = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  const a = Math.atan2(d[0], d[2]) + Math.atan2(x, f) / Math.cos(el), b = el + Math.atan2(y, f), k = Math.cos(b);
  return { eye, to: [eye[0] + 10 * k * Math.sin(a), eye[1] + 10 * Math.sin(b), eye[2] + 10 * k * Math.cos(a)], roll, fov };
}
// the last drawing of the shot is the storm's first
const last = framed([2.63 * Math.sin((171.25 * PI) / 180), 0.65, 2.63 * Math.cos((171.25 * PI) / 180)], [0, 1.28, 0], 545, 322, -0.13, 44);
// one move: low after the box, held behind him while the turn runs, up over the port, and down round to his face
// time, eye, looked at, roll, fov, ease
const CAM = [
  [8.5, 1.1, 0.7, 27, -0.5, 3.2, -10, 0.1, 54, 1],
  [8.66, 0.5, 0.55, 19, 0.3, 3.2, -16, 0.05, 52, 0.8],
  [8.83, 0.9, 0.48, 11.8, 0.1, 3.3, -22, -0.06, 50, 0.9],
  [9.0, 1.1, 0.46, 7.6, -0.2, 3.0, -16, -0.09, 52, 0.8],
  [9.25, 1.25, 0.6, 5.6, -0.6, 3.3, -16, -0.06, 60, 0.3],
  [9.5, 1.2, 1.0, 5.6, -0.8, 3.6, -16, -0.04, 68, 0.6],
  [9.68, 0.9, 3.8, 7.2, -0.4, 4.0, -20, -0.02, 70, 1],
  [9.92, 0.3, 27, 17, 0, 1, -32, 0, 74, 0.8],
  [10.12, 1.5, 32, 19, 0, 1, -32, 0.06, 74, 0.5],
  [10.32, 14, 27, 6, 0, 3, -8, 0.11, 66, 1],
  [10.52, 11, 13, -9, 0, 7, 8, 0.02, 60, 1],
  [10.74, 4, 4, -10, 0, 7, 14, -0.08, 58, 0.8],
  [10.92, 1.2, 1.3, -4.6, 0, 2.6, 4, -0.11, 50, 0.8],
  [END, ...last.eye, ...last.to, last.roll, last.fov, 1],
];
export function viewAt(t) {
  const [x, y, z, a, b, c, roll, fov] = path(Math.min(t, END), CAM);
  return { eye: [x, y, z], to: [a, b, c], roll, fov };
}

// ---- Antipode from behind, the whole figure: 1520 units tall, soles at 1500, built as antipode.js builds the front --------------
const COAT = { base: "#eee6d2", lit: "#fffaea", shade: "#ab9a88", deep: "#6c5a57" };
const BLACK = { base: "#17111a", lit: "#35272f", deep: "#09070a" };
const ORNG = { base: "#ff7410", dark: "#a83a05" };
const FUR = { lit: "#fbf6ea", base: "#ece2d0", dark: "#bda896" };
const flipX = (q) => q.map(([x, y, c]) => [1280 - x, y, c]);
const wide = (W, u) => { const v = u * (W.length - 1), k = Math.min(W.length - 2, Math.floor(v)); return mix(W[k], W[k + 1], v - k); };
function edgeOf(spine, W, s) {
  const c = curve(spine, false, 18), n = c.length;
  return c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wide(W, i / (n - 1)) * s; return [x - (dy / l) * w, y + (dx / l) * w]; });
}
function band(spine, W, s0 = -0.5, s1 = 0.5) {
  const a = edgeOf(spine, W, s0), b = edgeOf(spine, W, s1).reverse(), n = a.length;
  a[0].push(1); b[n - 1].push(1); a[n - 1].push(1); b[0].push(1);
  return [...a, ...b];
}
const blow = (spine, t, amp, ph = 0) => spine.map(([x, y], i) => { const k = i / (spine.length - 1); return [x + k * amp * 0.5 * Math.sin(t * 5.3 + ph + i * 1.1), y + k * amp * Math.sin(t * 6.7 + ph - i * 1.7)]; });
function stamp(P, x, y, ang, len, w, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), L = len / 2, h = Math.min(len * 0.48, w * 1.5);
  P.fill([[-L, -w * 0.3], [L - h, -w * 0.3], [L - h, -w], [L, 0], [L - h, w], [L - h, w * 0.3], [-L, w * 0.3]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, 1]), { col: BLACK.base, wob: 0.4, ...o });
}
function ribbon(P, spine, W, dim) {
  const q = band(spine, W);
  P.fill(q, { col: dim ? COAT.shade : COAT.base, col2: dim ? COAT.deep : COAT.shade, grad: [spine[0][0], spine[0][1], spine.at(-1)[0], spine.at(-1)[1]], hard: 0.55, jag: 30, ink: INK, inkW: 5, tex: 0.3, rim: RIM, rimW: 10, rimDir: [0.1, -1] });
  P.fill(band(spine, W, 0.14, 0.9), { clip: q, col: dim ? COAT.deep : COAT.shade });
  P.line(edgeOf(spine, W, -0.3).slice(1, -2), [3, 10, 6], BLACK.base, { clip: q });
  const c = curve(spine, false, 6);
  for (const u of [0.4, 0.62, 0.84]) { const i = Math.floor(u * (c.length - 2)), [x, y] = c[i], w = wide(W, u); stamp(P, x, y, Math.atan2(c[i][1] - c[i + 1][1], c[i][0] - c[i + 1][0]), w * 0.9, w * 0.34, { clip: q }); }
}
function sleeve(P, spine, W) {
  const q = band(spine, W), [s, e, w] = spine;
  P.fill(q, { col: COAT.base, col2: COAT.lit, grad: [s[0], s[1] + 60, w[0], w[1] - 60], hard: 0.85, jag: 30, ink: INK, inkW: 5, tex: 0.25, rim: RIM, rimW: 14, rimDir: [0.5, -0.86] });
  P.fill(band(spine, W, 0.1, 0.8), { clip: q, col: COAT.shade });
  for (const u of [0.3, 0.55]) {
    const x = mix(s[0], e[0], u), y = mix(s[1], e[1], u), l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, dx = (e[0] - s[0]) / l, dy = (e[1] - s[1]) / l;
    P.line([[x - dy * 80, y + dx * 80, 1], [x + dx * 46, y + dy * 46, 1], [x + dy * 80, y - dx * 80, 1]], [20, 26, 20], BLACK.base, { clip: q });
  }
  stamp(P, mix(e[0], w[0], 0.55), mix(e[1], w[1], 0.55), Math.atan2(w[1] - e[1], w[0] - e[0]), Math.hypot(w[0] - e[0], w[1] - e[1]) * 0.66, W[2] * 0.26, { clip: q });
}
// a boot seen from the heel: trouser, two bone bands, the orange sole
function leg(P, x, lift, lean) {
  const hip = [x, 1120], knee = [x + lean * 0.5, 1262 - lift * 0.4], foot = [x + lean, 1400 - lift];
  const q = band([hip, knee, foot], [170, 118, 92]);
  P.fill(q, { col: BLACK.base, col2: BLACK.deep, grad: [640, 900, 640, 1400], ink: INK, inkW: 5, tex: 0.3, rim: RIM, rimW: 13, rimDir: [lean > 0 ? 0.9 : -0.9, -0.3] });
  const [a, b] = foot, boot = [[a - 56, b - 110], [a + 56, b - 110], [a + 66, b - 4], [a + 74, b + 70], [a + 60, b + 92, 1], [a - 60, b + 92, 1], [a - 74, b + 70], [a - 66, b - 4]];
  P.fill(boot, { col: BLACK.lit, col2: BLACK.deep, grad: [a, b - 100, a, b + 80], hard: 0.5, ink: INK, inkW: 5.5, rim: RIM, rimW: 12, rimDir: [lean > 0 ? 0.6 : -0.6, -0.8] });
  for (const y of [-78, -32]) P.line([[a - 70, b + y], [a, b + y + 16], [a + 70, b + y]], [24, 26, 24], COAT.base, { clip: boot });
  P.line([[a - 80, b + 76], [a + 80, b + 76]], [26, 26], ORNG.base, { clip: boot });
}
function flipper(P, t) {
  const w = 18 * Math.sin(t * 9), at = (x, y, c) => [x + w * Math.max(0, (640 - y) / -700), y, c];
  const q = [at(590, 1070), at(690, 1070), at(674, 1190), at(706, 1282), at(816, 1330), at(868, 1416, 1), at(748, 1396), at(664, 1352), at(622, 1350), at(540, 1412), at(424, 1430, 1), at(470, 1340), at(574, 1284), at(602, 1190)];
  P.fill(q, { col: FUR.base, col2: FUR.lit, grad: [640, 1060, 640, 1420], hard: 0.6, ink: INK, inkW: 6, shade: FUR.dark, shadeW: 30, rim: RIM, rimW: 12, rimDir: [0.8, -0.6], tex: 0.2 });
  for (const [x1, y1] of [[800, 1388], [760, 1372], [500, 1384], [540, 1372]]) P.line([[640, 1280], [(640 + x1) / 2, y1 - 40], [x1, y1]], [0, 9, 0], FUR.dark, { clip: q });
}
const BACKS = {
  walk: { r: [[800, 500], [960, 650], [976, 832]], rh: [2.85, "two"], l: [[490, 500], [330, 640], [318, 826]], lh: [-2.9, "fist"], yaw: 0.42, roll: 0.03 },
  windup: { r: [[800, 500], [930, 710], [724, 780]], rh: [-1.85, "two"], l: [[490, 500], [300, 600], [236, 450]], lh: [-0.6, "open"], yaw: 0.3, roll: 0.1 },
  flick: { r: [[806, 480], [1068, 386], [1196, 150]], rh: [0.42, "two"], l: [[490, 510], [330, 660], [214, 752]], lh: [-2.0, "open"], yaw: 0.66, roll: -0.11 },
  scoop: { r: [[806, 500], [1066, 636], [1172, 790]], rh: [2.3, "open"], l: [[490, 510], [236, 640], [116, 790]], lh: [-2.3, "open"], yaw: 0.34, roll: 0.06 },
  hold: { r: [[806, 486], [1080, 440], [1222, 262]], rh: [0.62, "two"], l: [[490, 510], [334, 662], [236, 790]], lh: [-2.3, "open"], yaw: 0.56, roll: -0.05 },
  raise: { r: [[806, 470], [1070, 300], [1150, 62]], rh: [0.16, "two"], l: [[484, 470], [214, 320], [132, 96]], lh: [-0.32, "open"], yaw: 0.3, roll: 0.02 },
};
// the fingertips of the raised hand, on the sheet, for a figure at (x, y) h tall
export function tips(pose, { x = 640, y = 700, h = 600 } = {}) {
  const p = BACKS[pose], w = p.r[2], k = h / 1520;
  return [x + (w[0] + 200 * Math.sin(p.rh[0]) - 640) * k, y + (w[1] + 240 - 200 * Math.cos(p.rh[0]) - 1500) * k];
}
const thin = (P, k) => ({
  with: (f, d) => P.with(f, d),
  fill: (q, o = {}) => P.fill(q, { ...o, inkW: o.inkW && o.inkW * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: o.soft && o.soft * k }),
  line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, soft: o.soft && o.soft * k }),
});
const HAIR = { base: "#100c12", lit: "#2b222c", strand: "#453643", sheen: "#80686e" };
// the back of the head over the drawn face: glance 0 walking away, 1 the look back over the shoulder
function nape(P, glance, t, wind) {
  const e = mix(752, 612, glance), w = (i) => 11 * wind * Math.sin(t * 7.2 + i * 1.9);
  const q = [[470, 266], [466, 172], [506, 96], [572, 48], [648, 34], [726, 50], [778, 90], [806, 150, 1], [e + 30, 144], [e - 6, 212], [e + 14, 272], [e - 16, 336], [e + 12 + w(0), 410 + w(1), 1], [e - 58, 374], [662 + w(2), 476 + w(3), 1], [626, 396], [562 + w(4), 462 + w(5), 1], [540, 384], [452 + w(6), 432 + w(7), 1], [486, 340]];
  for (const lock of [[[520, 130], [404, 130], [300 + w(1), 184 + w(2)], [214 + w(3), 286 + w(4), 1], [360, 262], [500, 252]], [[500, 230], [400, 300], [352 + w(5), 388 + w(6)], [262 + w(7), 440 + w(8), 1], [420, 420], [530, 350]]]) P.fill(lock, { col: HAIR.base, col2: HAIR.lit, grad: [520, 250, 250, 350], hard: 0.4, jag: 22, ink: INK, inkW: 5, rim: RIM, rimW: 10, rimDir: [-0.5, -0.86] });
  P.fill(q, { col: HAIR.base, col2: HAIR.lit, grad: [640, 330, 640, 40], hard: 0.45, jag: 26, ink: INK, inkW: 5, rim: RIM, rimW: 12, rimDir: [-0.8, -0.6] });
  for (let i = 0; i < 7; i++) { const u = i / 6, x = mix(506, e - 22, u); P.line([[mix(596, 700, u), 50 + 34 * Math.abs(u - 0.5)], [x, 160], [x - 16 + w(i), 280], [x - 4 + w(i + 1), 376]], [0, 8, 5, 0], i % 3 === 1 ? HAIR.sheen : HAIR.strand, { clip: q }); }
}
// turned: 0 the arrow on his back points down, 1 up. stride: -1, 0, 1 which foot is off the ground
export function figureBack(P0, { x = 640, y = 700, h = 600, pose = "walk", t = 0, wind = 1, turned = 0, stride = 0, expr = "power", glance = 0 } = {}) {
  const k = h / 1520, P = thin(P0, Math.min(1, Math.max(0.42, k * 1.7))), p = BACKS[pose], s = (i) => 34 * wind * Math.sin(t * 7.6 + i);
  const low = (d) => P.with((X, Y) => [X, Y + 240], d);
  P.with((u, v) => [x + (u - 640) * k, y + (v - 1500) * k, k], () => {
    low(() => ribbon(P, blow([[600, 660], [420, 760], [250, 790], [90, 880], [-110, 860]], t, 50 * wind, 1), [60, 118, 108, 92, 70], true));
    low(() => ribbon(P, blow([[700, 640], [880, 740], [1060, 750], [1200, 860], [1400, 880]], t, 46 * wind, 3), [60, 112, 100, 86, 62], false));
    leg(P, 548, stride > 0 ? 96 : 0, -62);
    leg(P, 732, stride < 0 ? 96 : 0, 62);
    low(() => {
      // the coat's skirt, split at the back, its orange lining thrown out at each edge
      for (const m of [(q) => q, flipX]) {
        const lining = m([[424, 800, 1], [300, 960], [196 - s(1), 1080 + s(2), 1], [330, 1056], [292 - s(2), 1180 + s(0), 1], [470, 1092], [610, 1000, 1], [640, 860, 1]]);
        P.fill(lining, { col: ORNG.base, col2: ORNG.dark, grad: [560, 900, 260, 1140], hard: 0.6, jag: 30, ink: INK, inkW: 5, rim: RIM, rimW: 10, rimDir: [0, -1] });
        const flap = m([[420, 790, 1], [352, 920], [318 - s(2), 1024 + s(3)], [430, 1010], [510 - s(0) * 0.5, 1082 + s(1), 1], [628, 960], [642, 850, 1]]);
        P.fill(flap, { col: COAT.base, col2: COAT.shade, grad: [640, 850, 380, 1040], hard: 0.6, ink: INK, inkW: 5, rim: RIM, rimW: 12, rimDir: [0, -1] });
        P.line(m([[380, 900], [350, 986], [430, 978], [500, 1038]]), [0, 22, 20, 0], BLACK.base, { clip: flap });
      }
    });
    flipper(P, t);
    low(() => {
      const torso = [[500, 420, 1], [570, 396], [710, 396], [780, 420, 1], [862, 520], [922, 650], [938, 780], [890, 872], [790, 912], [640, 924], [490, 912], [390, 872], [342, 780], [358, 650], [418, 520]];
      P.fill(torso, { col: "#d9cfbd", col2: COAT.base, grad: [640, 800, 640, 440], hard: 0.35, ink: INK, inkW: 6, tex: 0.22, rim: RIM, rimW: 30, rimDir: [0.85, -0.52] });
      const d = { clip: torso };
      P.fill(torso, { col: COAT.base, a1: 0, rim: RIM, rimW: 20, rimDir: [-0.85, -0.52] });
      P.fill([[342, 660], [420, 800], [520, 870], [640, 896], [760, 870], [860, 800], [938, 660], [950, 960], [330, 960]], { ...d, col: COAT.shade });
      for (const q of [[[430, 560], [404, 670], [420, 780]], [[850, 560], [878, 670], [862, 780]], [[640, 780], [636, 840], [642, 900]]]) P.line(q, [0, 12, 0], INK, d);
      // the mark: one great arrow down the spine, turned about on the flick
      const c = Math.cos(PI * turned), squash = Math.abs(c) < 0.08 ? 0.08 : c;
      P.with((X, Y) => [X, 650 + (Y - 650) * squash], () => stamp(P, 640, 650, PI / 2, 320, 92, { col: INK }));
      for (const m of [(q) => q, flipX]) for (const [dd, wd] of [[0, 34], [52, 15]]) P.line(m([[352 + dd, 566 + dd * 0.3, 1], [440 + dd, 512 + dd * 0.5, 1], [452 + dd, 420 + dd, 1]]), [wd, wd, wd], BLACK.base, d);
      const belt = [[336, 752], [480, 790], [640, 802], [800, 790], [944, 748], [938, 816], [800, 858], [640, 870], [480, 858], [342, 818]];
      P.fill(belt, { col: BLACK.base, ink: INK, inkW: 5, rim: RIM, rimW: 8, rimDir: [0.8, -0.6], clip: torso });
      P.line([[336, 788], [480, 826], [640, 838], [800, 826], [944, 784]], [12, 12, 12, 12, 12], ORNG.base, { clip: torso });
      sleeve(P, p.l, [136, 108, 84]);
      // the head, turned to look back over the raised arm
      const big = (X, Y) => [640 + (X - 640) * 1.6, 446 + (Y - 398) * 1.44, 1.5];
      P.with(big, () => { A.head(P, { t, wind: wind * 1.3, expr, roll: p.roll, yaw: p.yaw, pitch: -0.05, rim: RIM }); nape(P, glance, t, wind); });
      // the storm collar from behind: one band standing round the nape
      const collar = [[432, 372, 1], [520, 430], [640, 448], [760, 430], [848, 372, 1], [836, 468], [760, 526], [640, 544], [520, 526], [444, 468]];
      P.fill(collar, { col: COAT.base, col2: COAT.shade, grad: [640, 440, 640, 540], hard: 0.6, ink: INK, inkW: 5.5, rim: RIM, rimW: 14, rimDir: [-0.6, -0.8] });
      P.line([[432, 376], [520, 434], [640, 454], [760, 434], [848, 376]], [14, 24, 26, 24, 14], BLACK.base, { clip: collar });
      P.line([[640, 462], [640, 540]], [8, 8], COAT.deep, { clip: collar });
      P.fill(band(p.r, [190, 160, 122]), { col: INK, wob: 0 });
      sleeve(P, p.r, [156, 128, 98]);
      A.hand(P, { x: p.l[2][0], y: p.l[2][1], ang: p.lh[0], s: p.lh[1] === "fist" ? 1.12 : 0.96, kind: p.lh[1], mirror: true, rim: RIM });
      A.hand(P, { x: p.r[2][0], y: p.r[2][1], ang: p.rh[0], s: 1.04, kind: p.rh[1], rim: RIM });
    });
  });
}

// ---- the shot -------------------------------------------------------------------------------------------------------------------
const frames = (t, a, n) => t >= a - 0.001 && t < a + n / 24 - 0.001;
const BOX = [[8.5, 0.5, 2.1, 17, 1], [8.66, 0.9, 2.6, 8, 1], [8.83, 0.3, 3.0, -4, 1], [9.0, -0.3, 3.3, -24, 1], [9.15, 0, 4.2, -80, 1], [HIT, 0, 6, -170, 1]];
const boxAt = (t) => path(Math.min(t, HIT), BOX);
// metres the turn has run from him by time t
const RUN = [[HIT + 2 / 24, 0, 1], [9.45, 14, 1], [9.62, 33, 1], [9.76, 50, 1], [9.95, 80, 1], [10.1, 112, 1], [10.25, 165, 1], [10.6, 420, 1]];
const turnAt = (t) => (t < RUN[0][0] ? 0 : path(Math.min(t, 10.6), RUN)[0]);
const WHO = { x: 640, y: 700, h: 600 };
// where he is on the sheet: time, his feet, his height in sheet px, ease. The camera behind him has its own life
const BEHIND = [
  [8.875, -250, 1010, 960, 1],
  [8.96, 150, 930, 900, 0.8],
  [9.07, 345, 770, 780, 0.8],
  [9.22, 430, 668, 650, 0.3],
  [9.4, 415, 662, 620, 0.6],
  [9.62, 425, 662, 600, 0.6],
  [9.85, 565, 640, 500, 1],
  [10.1, 615, 632, 495, 0.8],
  [10.42, 628, 650, 540, 0.3],
];
const BEFORE = [
  [10.42, 628, 650, 540, 0.3],
  [10.66, 620, 646, 525, 0.7],
  [10.86, 612, 676, 590, 1],
  [END, 612, 700, 640, 1],
];
// the camera for F.cels that draws him there; at the end it is the stand the storm gives him
function placed(F, view, t) {
  const [fx, fy, h, ] = path(t, t < 10.42 ? BEHIND : BEFORE);
  const c = { x: 640, y: 700, zoom: h / 600, roll: view.roll * 0.5, sx: fx - 640 + F.jolt[0], sy: fy - 360 + F.jolt[1] };
  const w = smooth(10.86, END - 1 / 24, t);
  if (w <= 0) return c;
  const e = stand(F, view, [0, 0, 0], { ax: 640, foot: 700, px: 600, m: 2.35 });
  for (const k of ["zoom", "roll", "sx", "sy"]) c[k] = mix(c[k], e[k], w);
  return c;
}
// a point of a figure's sheet, on the screen
const screen = (cam, x, y) => { const c = Math.cos(cam.roll), s = Math.sin(cam.roll), X = (x - cam.x) * cam.zoom, Y = (y - cam.y) * cam.zoom; return [640 + cam.sx + X * c - Y * s, 360 + cam.sy + X * s + Y * c]; };
// the point of the deck under a point of the sheet, and the sheet px a metre there
function ground(view, sx, sy) {
  const { f, r, u, lens } = basis(view), d = f.map((v, i) => v * lens + (r[i] * (sx - 640)) / 360 + (u[i] * (360 - sy)) / 360), s = -view.eye[1] / d[1];
  if (!(s > 0 && s < 60)) return null;
  return { x: view.eye[0] + d[0] * s, z: view.eye[2] + d[2] * s, k: (360 * lens) / (s * lens) };
}

// a line through points of the world
function thread(P, view, pts, w, col, o) {
  const q = pts.map((p) => at(view, p));
  if (q.some((a) => a.z < 0.6)) return;
  P.line(q.map((a) => [a.x, a.y]), q.map((a, i) => Math.min(o?.max ?? 40, a.k * (Array.isArray(w) ? w[i] : w))), col, { wob: 0, ...o });
}
// the box going: its wake off the corners, and the wet thrown up off the deck under it
function wake(P, view, t) {
  const [x, y, z] = boxAt(t);
  if (z < -150) return;
  [[-1.6, -1.3], [1.7, -1.3], [-1.9, 1.3], [1.9, 1.3], [-2.9, 0.1], [2.9, -0.2]].forEach(([dx, dy], i) => thread(P, view, [[x + dx, y + dy, z + 1.5], [x + dx * 1.2, y + dy * 1.1, z + 5], [x + dx * 1.4, y + dy * 1.15, z + 8 + 4 * hash(i)]], [0.16, 0.08, 0], i % 2 ? BONE : ORANGE, { a1: 0.95, max: 18 }));
  for (let i = 0; i < 40; i++) {
    const h = hash(i + 7), back = 1 + 13 * hash(i + 17), sgn = i % 2 ? 1 : -1, up = 2.4 * Math.sin(PI * Math.min(1, back / 14)) * (0.4 + h);
    const p = [x + sgn * (0.6 + back * 0.22 * (0.4 + hash(i + 3))), 0.05 + up, z + back], q = [p[0] - sgn * 0.3, Math.max(0.02, p[1] - 0.5), p[2] - 0.9];
    thread(P, view, [q, p], [0.075 * (0.4 + h), 0], i % 5 ? "#cfd8e8" : ORANGE, { a1: 0.85 * (1 - back / 16), max: 10 });
  }
}
// the sodium light at the far end, that the box is screaming toward
function beacon(P, view, t) {
  const a = at(view, [0, 3, -240]);
  if (a.z < 1) return;
  const k = 1 - smooth(9.2, 9.35, t), p = 1 + 0.12 * Math.sin(t * 29);
  if (k <= 0) return;
  P.fill(ellipse(a.x, a.y, 90 * p, 62 * p, 24), { col: [1.6, 0.7, 0.08], add: 1, a1: 0.55 * k, soft: 80, wob: 0 });
  P.line([[a.x - 190 * p, a.y], [a.x, a.y], [a.x + 190 * p, a.y]], [0, 5, 0], [2.6, 1.7, 0.6], { a1: 0.6 * k, wob: 0 });
}
// the turn seen going: hoops of light over the canyon, running away from him
function arches(P, view, t) {
  const run = turnAt(t);
  if (run <= 0 || t > 9.82) return;
  for (let j = 0; j < 3; j++) {
    const d = run - j * (5 + run * 0.12);
    if (d < 2) continue;
    const q = Array.from({ length: 25 }, (_, i) => { const a = -0.12 * PI + (1.24 * PI * i) / 24; return at(view, [6.9 * Math.cos(a), 0.6 + 10.5 * Math.sin(a), -d]); });
    if (q.some((p) => p.z < 1)) continue;
    const fade = (1 - 0.3 * j) * (1 - smooth(9.68, 9.82, t)), pts = q.map((p) => [p.x, p.y]), w = Math.min(46, Math.max(5, q[12].k * 0.5)) * (1 - 0.25 * j);
    P.line(pts, [0, w * 3.2, w * 3.6, w * 3.2, 0], [1.8, 0.7, 0.04], { add: 1, soft: w * 2, a1: 0.3 * fade, wob: 0 });
    P.line(pts, [0, w, w * 1.2, w, 0], j ? ORANGE : [3, 2.2, 0.9], { a1: fade, wob: 1.5 });
    if (!j) P.line(pts, [0, w * 0.4, w * 0.45, w * 0.4, 0], [3.2, 3, 2.4], { a1: fade, wob: 0 });
  }
}
// rain as drops with places: falling the way the box went, stopped dead on the flick, then climbing
const fallen = (u) => (u < HIT ? -17 * (u - 8.5) : -17 * (HIT - 8.5) + (u < 9.55 ? 0 : 3 * (u - 9.55) + 20 * (u - 9.55) ** 2));
function drops(P, view, last, t, amount) {
  if (amount <= 0) return;
  const dt = 1 / 30, held = t >= HIT && t < 9.6;
  for (let i = 0; i < 340; i++) {
    const x = -6.2 + 12.4 * hash(i + 211), y0 = 13 * hash(i + 307), z = -34 + 46 * hash(i + 401) ** 1.4;
    const wrap = (v) => ((v % 13) + 13) % 13, yy = wrap(y0 + fallen(t)), y = yy + 0.05, dy = fallen(t) - fallen(t - dt);
    const a = at(view, [x, y, z]), b = at(last, [x, y - dy, z + (t < HIT ? 9 * dt : 0)]);
    if (a.z < 1.6 || a.z > 40 || a.x < -60 || a.x > 1340 || a.y < -60 || a.y > 780) continue;
    let ex = b.x - a.x, ey = b.y - a.y;
    const l = Math.hypot(ex, ey), max = 130;
    if (l > max) { ex *= max / l; ey *= max / l; }
    const w = Math.min(7, Math.max(1.2, a.k * 0.02)), al = amount * Math.min(1, 1.4 - a.z / 34), lit = i % 4 === 0;
    if (Math.hypot(ex, ey) < w * 2.2) { P.fill(ellipse(a.x, a.y, w * 0.7, w * 1.3, 8), { col: lit ? [2.4, 1.2, 0.25] : "#cfe0ff", a1: al * (held ? 0.9 : 0.75), wob: 0 }); if (lit) P.fill(ellipse(a.x, a.y, w * 2.6, w * 2.6, 8), { col: [1.6, 0.6, 0.05], add: 1, a1: 0.3 * al, soft: w * 2, wob: 0 }); }
    else P.line([[a.x + ex, a.y + ey], [a.x, a.y]], [0, w], lit ? [1.9, 0.9, 0.18] : "#a9bfe6", { a1: al * 0.7, wob: 0 });
  }
}
// the rain going up past him, long strokes
function climbing(P, t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 46; i++) {
    const h = hash(i + 61), x = 1280 * hash(i + 5), v = 1100 + 1500 * h, y = 860 - (((t - 9.55) * v + 1000 * hash(i + 17)) % 1000), L = 50 + 130 * h;
    P.line([[x, y], [x + 4, y + L]], [1.5 + 3 * h, 0], i % 4 ? "#b8ccf0" : [2.2, 1.2, 0.3], { a1: k * (0.35 + 0.5 * h), wob: 0 });
  }
}
// loose arrows in the open air, as the storm has them
function motes(P, view, phase, fade0) {
  const C = [0, 25, 75];
  for (let i = 0; i < 40; i++) {
    const h = hash(i + 3), sd = i % 2 ? 1 : -1, s = (((hash(i + 29) + phase * (0.06 + 0.05 * h)) % 1) + 1) % 1;
    const from = [sd * (2.6 + 9 * hash(i + 17)), -1 + 7 * hash(i + 41), -1 + 9 * hash(i + 61)];
    const pos = (q) => { const e = q * q, w = Math.sin(PI * q) * 5 * sd; return [mix(from[0], C[0], e) + w, mix(from[1], C[1] - 4, q ** 1.7), mix(from[2], C[2] - 6, q)]; };
    const a = at(view, pos(s)), b = at(view, pos(Math.min(1, s + 0.015)));
    if (a.z < 4 || a.x < -100 || a.x > 1380 || a.y < -100 || a.y > 820) continue;
    const len = Math.min(110, a.k * (0.7 + 0.8 * h));
    if (len < 7) continue;
    const ang = Math.atan2(b.y - a.y, b.x - a.x) + PI, fade = fade0 * Math.min(1, 4 * Math.sin(PI * s));
    P.line([[a.x - Math.cos(ang) * len * 1.9, a.y - Math.sin(ang) * len * 1.9], [a.x, a.y]], [0, len * 0.1], ORANGE, { a1: 0.6 * fade, wob: 0 });
    A.arrow(P, { x: a.x, y: a.y, ang, len, w: len * 0.11, col: i % 3 ? BONE : ORANGE, a1: fade, glow: 0.3 });
  }
}
// the two coils: the walls' cargo winding up on either side of him, each a corkscrew of wind with boxes riding it
const coil = (sd, u, t) => {
  const a = sd * (u * 15 + t * 7), R = 2 + 2.4 * u;
  return [sd * (9 + 3.5 * u) + R * Math.cos(a), mix(-2.5, 25, u), mix(6, 15, u) + R * Math.sin(a)];
};
const frac = (v) => v - Math.floor(v);
function coils(P, view, t) {
  const grow = outCubic(ramp(10.34, 10.76, t)), lo = smooth(10.86, END - 0.02, t) ** 1.2;
  if (grow <= lo) return;
  const items = [];
  for (const sd of [-1, 1]) {
    const N = 90, c = Array.from({ length: N + 1 }, (_, i) => at(view, coil(sd, mix(lo, grow, i / N), t)));
    // the wind itself: one brush stroke to each half turn, broad and hot where it comes toward the lens, a thin dark one behind
    // the whole corkscrew under them, so that the eye follows one turn into the next
    if (c.every((a) => a.z > 3)) items.push({ z: 1e3, draw: () => {
      const pts = c.map((a) => [a.x, a.y]), w = c.map((a, i) => (i && i < N ? Math.min(30, a.k * 0.7) : 0));
      P.line(pts, w.map((v) => v * 1.45), INK, { a1: 0.9, wob: 1 });
      P.line(pts, w, "#d4560e", { wob: 1 });
      P.line(pts, w.map((v) => v * 0.28), [2.4, 1.5, 0.4], { wob: 1 });
    } });
    for (let h = Math.floor((t * 7) / PI) - 1, end = h + 9; h < end; h++) {
      const u0 = (h * PI - t * 7) / 15, q = [], from = Math.max(lo, u0), to = Math.min(grow, u0 + PI / 15);
      if (to - from < 0.02) continue;
      for (let i = 0; i <= 10; i++) q.push(at(view, coil(sd, mix(from, to, i / 10), t)));
      if (q.some((a) => a.z < 3)) continue;
      const near = Math.sin(sd * (mix(from, to, 0.5) * 15 + t * 7)) < 0, w = Math.min(46, q[5].k * (near ? 1.05 : 0.45)), pts = q.map((a) => [a.x, a.y]);
      items.push({ z: q[5].z + 0.3, draw: () => {
        P.line(pts, [0, w * 0.8, w, w * 0.7, 0], near ? "#ff7410" : "#7a2408", { wob: 2 });
        if (near) { P.line(pts.map(([x, y]) => [x, y - w * 0.24]), [0, w * 0.26, w * 0.32, w * 0.2, 0], [2.8, 2.1, 0.9], { wob: 1 }); P.line(pts.map(([x, y]) => [x, y + w * 0.62]), [0, w * 0.1, w * 0.14, w * 0.1, 0], "#f4ecdc", { wob: 1 }); }
      } });
    }
    for (let i = 0; i < 7; i++) {
      const u = frac(i / 7 + (t - 10.3) * 0.6 + (sd > 0 ? 0.07 : 0));
      if (u < lo || u > grow) continue;
      const a = at(view, coil(sd, u, t)), w = a.k * (4.6 - 1.4 * u);
      if (a.z < 7 || w < 16 || w > 380 || a.x < -240 || a.x > 1520) continue;
      const kind = (i + (sd > 0 ? 1 : 0)) % 3, ang = sd * (-0.5 + 0.4 * Math.sin(t * 4 + i * 2.3));
      items.push({ z: a.z, draw: () => container(P, { x: a.x, y: a.y, w, ang, col: kind === 1 ? "#d8ccb4" : kind === 2 ? "#a63a16" : "#e8661a", dark: kind === 1 ? "#6c5a57" : "#3a1010", lit: kind === 1 ? "#fffaea" : "#ffa040", mark: kind === 1 ? "#c8501a" : "#fdf3dc" }) });
    }
  }
  items.sort((p, q) => q.z - p.z).forEach((it) => it.draw());
}
// the wind that hides him for the instant he comes about: bands round him, the far half behind and the near half before
function whirl(P, t, near) {
  const k = smooth(10.3, 10.4, t) * (1 - smooth(10.43, 10.54, t));
  if (k <= 0) return;
  const BANDS = [[170, 330, 40, "#ff7410", 0], [300, 300, 26, "#f4ecdc", 2.1], [430, 360, 58, "#ff7410", 4.2], [520, 270, 34, "#17111a", 1.1], [610, 240, 30, "#f4ecdc", 5.2]];
  for (const [y, R, w, col, ph] of BANDS) {
    const a0 = (t - 10.2) * 21 + ph;
    for (let s = 0; s < 2; s++) {
      const q = Array.from({ length: 15 }, (_, i) => { const a = a0 + s * PI + (i / 14) * 2.6; return { x: 640 + R * (1.25 - 0.25 * k) * Math.cos(a), y: y + R * 0.3 * Math.sin(a) - 60 * Math.sin(a0 + i * 0.1), n: Math.sin(a) > 0 }; });
      if (q[7].n !== near) continue;
      const g = w * k * (1 + 1.1 * Math.exp(-(((t - 10.41) / 0.035) ** 2)));
      P.line(q.map((p) => [p.x, p.y]), [0, g * 0.6, g, g * 0.8, 0], col, { wob: 2 });
      P.line(q.map((p) => [p.x, p.y + g * 0.55]), [0, 6 * k, 9 * k, 6 * k, 0], INK, { wob: 1 });
    }
  }
}
// the impact drawing: two inks, the rays out of his fingers
const card = (P, one, two, x, y) => {
  P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: one });
  for (let i = 0; i < 46; i++) { const an = (i / 46) * 6.283 + 0.1 * hash(i), r = 150 + 210 * hash(i + 4); P.fill([[x + r * Math.cos(an), y + r * Math.sin(an), 1], [x + 1600 * Math.cos(an - 0.04 * hash(i + 8)), y + 1600 * Math.sin(an - 0.04 * hash(i + 8)), 1], [x + 1600 * Math.cos(an + 0.04 * hash(i + 9)), y + 1600 * Math.sin(an + 0.04 * hash(i + 9)), 1]], { col: two, wob: 0 }); }
};
const POSES_BACK = [[0, "walk", "power"], [9.12, "windup", "grit"], [HIT, "flick", "shout"], [9.5, "hold", "power"], [9.7, "scoop", "grit"], [9.9, "raise", "shout"]];
const POSES_FRONT = [[0, "heave", "shout"], [10.64, "gather", "power"], [10.84, "windup", "grit"]];
const now = (d, list) => list.reduce((p, q) => (d >= q[0] - 0.001 ? q : p), list[0]);

export function canyon(F, t) {
  const view = viewAt(t), d = twos(t, 24);
  const j = shake(t, [[8.5, 7, 0.45], [HIT, 30, 0.09], [10.42, 9, 0.1]]), calm = 1 - smooth(10.6, 10.9, t);
  F.jolt = [(F.jolt[0] + j[0]) * calm, (F.jolt[1] + j[1]) * calm];
  const front = t >= 10.417;

  if (frames(t, HIT, 2)) {
    // two inks only: him whole and black against the burst, his eyes and the arrow on him left in the other ink
    const first = !frames(t, HIT + 1 / 24, 1), one = first ? "#f4ecdc" : INK, two = first ? INK : "#ff7a14";
    const who = { x: 640, y: 700, h: 640, pose: "cut", t: HIT, wind: 0.6, expr: "shout", rim: null }, cam = { x: 640, y: 700, zoom: 1.02, roll: -0.05, sx: -150 + F.jolt[0], sy: 356 + F.jolt[1] };
    const [hx, hy] = screen(cam, ...A.handAt("cut", who));
    F.cels((P) => card(P, one, two, hx, hy));
    F.cels((P) => {
      A.figure(shape(P, two, 1, 4), who);
      const k = who.h / 1520, sheet = (u, v) => [640 + (u - 640) * k, 700 + (v - 1500) * k];
      for (const s of [-1, 1]) P.fill([[640 + s * 46, 408], [640 + s * 108, 372], [640 + s * 168, 368, 1], [640 + s * 132, 424], [640 + s * 82, 438]].map(([u, v]) => [...sheet(u, v), 1]), { col: one, wob: 0 });
      P.fill([[574, 500], [706, 500], [640, 562]].map(([u, v]) => [...sheet(u, v), 1]), { col: one, wob: 0 });
      for (const u of [496, 790]) { const up = u < 640 ? -1 : 1; P.fill([[u - 20, 904 - 98 * up], [u + 20, 904 - 98 * up], [u + 20, 904 + 24 * up], [u + 56, 904 + 24 * up], [u, 904 + 98 * up], [u - 56, 904 + 24 * up], [u - 20, 904 + 24 * up]].map(([X, v]) => [...sheet(X, v), 1]), { col: one, wob: 0 }); }
    }, cam);
    F.cels((P) => { for (let i = 0; i < 4; i++) { const an = 0.4 + i * (PI / 2), L = i % 2 ? 110 : 250; P.line([[hx - L * Math.cos(an), hy - L * Math.sin(an)], [hx + L * Math.cos(an), hy + L * Math.sin(an)]], [0, 24, 0], one === INK ? "#f4ecdc" : "#ff7a14", { wob: 0 }); } });
    return { bars: 0.06, grain: 0.06, bloom: 0, vig: 0.15 };
  }

  const phase = 3.1 + 1.3 * (END - t), run = turnAt(t), peel = (t - 9.7) * 1.7;
  const S = t < 10.0 ? 0 : mix(1.5, 3.15, outCubic(ramp(10.0, 10.8, t)));
  const sky = smooth(10.3, 10.85, t), [bx, by, bz] = boxAt(t);

  // his place on the sheet, and so his shadow's place on the deck
  const here = t >= 8.875 ? placed(F, view, t) : null;
  const grounded = here ? (t < 10 ? 1 - smooth(9.66, 9.8, t) : smooth(10.84, 10.98, t)) : 0;
  const g = grounded > 0 ? ground(view, 640 + here.sx, 360 + here.sy) : null;
  const shadow = g ? [g.x, g.z, Math.max(0.3, (here.zoom * 190) / g.k), 0.8 * grounded] : [0, 0, 1, 0];
  march(F, "AP_CANYON", view, { t, k: sky, a: [phase, run, mix(1.15, 0.6, smooth(10.6, END, t)), peel], b: [bx, by, t < HIT ? bz : -900, 0.86 + 0.32 * Math.sin((t - 8.5) * 9)], c: [S, -0.12 + 0.5 * Math.sin((t - 8.5) * 8), t < 11.05 ? 1 : 0, 0], d: shadow });

  const dry = 1 - smooth(9.7, 9.86, t), before = viewAt(Math.max(8.5, t - 1 / 30));
  F.cels((P) => { beacon(P, view, t); if (t < HIT) wake(P, view, t); arches(P, view, t); });
  F.cels((P) => drops(P, view, before, t, dry));
  if (t >= 10.55) F.cels((P) => motes(P, view, phase, smooth(10.55, 11.0, t)));
  if (t > 10.28) F.cels((P) => coils(P, view, t));

  if (here) {
    const squash = front ? 0.62 + 0.38 * outBack(ramp(10.417, 10.56, t)) : 1 - 0.38 * inCubic(ramp(10.3, 10.417, t));
    const lift = smooth(9.66, 9.9, t) * (1 - smooth(10.82, 10.96, t));
    // the air holding him up: light under his boots, and a dark ground for the figure to stand off
    F.cels((P) => {
      P.fill(ellipse(640, 440, 260, 340, 28), { col: "#05030c", a1: (front ? 0.55 : 0.45) * smooth(9.1, 9.3, t), soft: 160, wob: 0 });
      if (grounded > 0) P.fill(ellipse(640, 701, 165, 17, 24), { col: "#020208", a1: 0.85 * grounded, soft: 10, wob: 0 });
      if (lift > 0) {
        P.fill([[530, 690], [750, 690], [900, 1100, 1], [380, 1100, 1]], { col: [1.5, 0.55, 0.04], add: 1, a1: 0.3 * lift, soft: 60, wob: 0 });
        for (let i = 0; i < 3; i++) { const u = frac(t * 2.4 + i / 3), R = 90 + 230 * u; const q = ellipse(640, 730 + 90 * u, R, R * 0.2, 30); P.line([...q, q[0], q[1]], 13 * (1 - u), i % 2 ? ORANGE : [2.6, 1.9, 0.8], { a1: lift * (1 - u), wob: 1 }); }
        for (let i = 0; i < 16; i++) { const h = hash(i + 9), x = 640 + (hash(i + 2) - 0.5) * 620, y = 900 - frac(t * (2 + h) + h * 7) * 640; P.line([[x, y], [x + (x - 640) * 0.05, y - 90 - 130 * h]], [0, 6 + 8 * h, 0], i % 3 ? ORANGE : BONE, { a1: 0.75 * lift, wob: 0 }); }
      }
      whirl(P, t, false);
    }, here);
    const [at0, pose, expr] = now(d, front ? POSES_FRONT : POSES_BACK);
    F.cels((P) => P.with((X, Y) => [640 + (X - 640) * squash, Y], () => {
      if (!front) {
        const stride = d < 9.12 ? (Math.floor(d * 8) % 2 ? 1 : -1) : 0;
        P.with(act(t, { x: 640, foot: 700, top: 120, snap: 3.6, wind: 0.9, keys: [[8.9, 0.06, 0.02, 0], [9.12, -0.09, 0.13, -0.04], [HIT, 0.11, -0.05, 0.05], [9.5, 0.03, 0.03, 0.01], [9.7, -0.03, 0.14, -0.02], [9.9, 0.02, -0.1, 0.03], [10.1, -0.03, 0.02, -0.02], [10.3, 0.03, 0.03, 0.02]] }), () =>
          figureBack(P, { ...WHO, pose, t: twos(t), wind: t < HIT ? 2.4 : 1.7 + lift, turned: smooth(HIT, HIT + 0.2, t), stride, expr, glance: t < 9.12 ? 1 : t < HIT ? 0.6 : d < 9.5 ? 0.75 : 1 }));
      } else {
        P.with(act(t, { x: 640, foot: 700, top: 120, snap: 3.6, wind: 0.8, keys: [[10.42, -0.05, 0.03, 0.02], [10.64, 0.07, 0.08, -0.03], [10.84, -0.02, 0.07, 0.01], [10.98, 0.02, 0.05, 0]] }), () => {
          A.figure(P, { ...WHO, pose, t: twos(t), expr, wind: mix(2.8, 1.2, smooth(10.5, 11.0, t)) });
          if (d >= at0 && d < at0 + 0.08 && pose === "gather") A.sweep(P, "heave", "gather", { ...WHO, bulge: -0.4 });
          if (d >= at0 && d < at0 + 0.08 && pose === "windup") A.sweep(P, "gather", "windup", { ...WHO, bulge: 0.35 });
        });
      }
    }), here);
    F.cels((P) => whirl(P, t, true), here);
    // the two fingers: light at the tips, the sweep of the flick, the ring it throws, and a beam up while the port turns
    if (t >= HIT && t < 10.3) {
      const [hx, hy] = screen(here, ...tips(pose === "scoop" ? "hold" : pose, WHO)), age = t - HIT - 2 / 24, k = here.zoom;
      F.cels((P) => {
        const pulse = 1 + 0.2 * Math.sin(t * 31), glow = 1 - smooth(10.1, 10.3, t);
        const beam = smooth(9.9, 9.96, t) * glow;
        if (beam > 0) for (const [w, col, a] of [[90, [1.8, 0.7, 0.05], 0.35], [26, [2.8, 1.9, 0.6], 0.9], [8, [3.2, 3, 2.4], 1]]) P.line([[hx, hy], [hx + 6, hy - 420], [hx + 14, -120]], [w * pulse, w * 0.7, w * 0.5], col, { add: w > 50 ? 1 : 0, soft: w > 50 ? 60 : 0, a1: a * beam, wob: 0 });
        if (pose !== "scoop") P.fill(ellipse(hx, hy, 58 * k * pulse, 58 * k * pulse, 18), { col: [2.2, 1.0, 0.16], add: 1, a1: 0.75 * glow, soft: 50 * k, wob: 0 });
        for (let i = 0; i < 4 && pose !== "scoop"; i++) { const an = 0.5 + i * (PI / 2), L = (i % 2 ? 52 : 110) * k * pulse * glow * (1 + 1.6 * Math.exp(-age * 14)); P.line([[hx, hy], [hx + L * Math.cos(an), hy + L * Math.sin(an)]], [10 * k, 0], [2.8, 2.4, 1.6], { a1: glow, wob: 0 }); }
        if (age < 0.17) { const [ax, ay] = screen(here, ...tips("windup", WHO)), a = 1 - ramp(0.04, 0.17, age), q = (u, o) => { const cx = (ax + hx) / 2 + 60 * k, cy = Math.max(ay, hy) + 120 * k; return [mix(mix(ax, cx, u), mix(cx, hx, u), u) + o, mix(mix(ay, cy, u), mix(cy, hy, u), u) + o * 0.6]; }; for (const [o, w, col] of [[0, 62, "#f4ecdc"], [28 * k, 28, ORNG.base], [-38 * k, 10, [2.4, 1.6, 0.5]]]) P.line(Array.from({ length: 9 }, (_, i) => q(i / 8, o)), [0, w * k * 0.5, w * k, w * k * 0.4], col, { a1: a, wob: 0 }); }
        if (age < 0.36) { const R = 40 + 1150 * outCubic(age / 0.36), f = 1 - age / 0.36; for (let i = 0; i < 13; i++) { const a0 = i * 0.49 + 0.3 * hash(i), q = Array.from({ length: 7 }, (_, m) => { const a = a0 + m * 0.055, r = R * (1 + 0.05 * hash(i + 3)); return [hx + r * Math.cos(a), hy + r * 0.82 * Math.sin(a)]; }); P.line(q, [0, 18 * f, 0], i % 3 ? ORANGE : [2.2, 1.8, 1.1], { a1: f, wob: 2 }); } }
        burst(P, age, hx, hy, 26, 520, BONE, 141);
      });
    }
  }
  F.cels((P) => climbing(P, t, smooth(9.6, 9.75, t) * (1 - smooth(10.45, 10.7, t))));

  if (t < 9.05) F.sky("SPEED", { t, a: "#ffd9a0", aa: 0.3 * (1 - smooth(8.9, 9.05, t)), b: [700, 340, 0.85, 0], blend: "over" });
  if (t >= HIT && t < 9.5) F.sky("SPEED", { t, a: "#ffd9a0", aa: 0.45 * (1 - ramp(HIT + 0.08, 9.5, t)), b: [700, 330, 0.8, 0], blend: "over" });
  // the flat rain over everything: along the box; at the end it is the storm's
  const storm = smooth(10.75, END - 1 / 24, t), hands = [640, 330];
  if (t < HIT) F.sky("RAIN", { t, a: "#c4bcae", aa: 0.4, b: [0.6, 0, 0, 0], blend: "add" });
  if (storm > 0) F.sky("RAIN", { t, a: "#9fc4e8", aa: 0.3 * storm, b: [1.95, hands[0], hands[1], 0], k: END + 1.7, blend: "add" });

  const end = smooth(10.5, END, t), after = t - HIT - 2 / 24;
  return {
    bars: 0.06, bloom: mix(t < HIT ? 0.95 : 1.05, 0.75, end), knee: mix(0.82, 0.86, end), vig: mix(0.46, 0.4, end), sat: 1.1,
    flash: after >= 0 && after < 1 / 24 - 0.001 ? 0.22 : 0, flashC: [1, 0.86, 0.6],
    zoomBlur: t < HIT ? 0.012 * (1 - smooth(9.0, 9.15, t)) : 0.04 * Math.exp(-after * 12) + 0.018 * Math.exp(-(((t - 9.84) / 0.09) ** 2)),
    zoomAt: t < HIT ? [0.55, 0.53] : [0.5, 0.45],
  };
}

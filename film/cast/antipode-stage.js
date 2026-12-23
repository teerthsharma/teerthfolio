// The canyon: one move through real space from the box sent back to the storm's first frame. Containers for walls, every arrow on
// them turned about by two fingers, then the walls peeled into the two coils of antipode-space.js. The storm's world is copied
// here so that the move ends inside it.
import { curve, mix, rgb } from "../painter.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { at, basis, march, space, stand } from "../space.js";
import * as A from "./antipode.js";
import { PAL, ROUND } from "./antipode-head.js";
import { container } from "./antipode-port.js";
import { T0 } from "./antipode-space.js";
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
float flipAt(float d) { return clamp((uA.y - d) / (2.2 + d * .2), 0., 1.); }
float front(float d) { float x = (uA.y - d) / (2.5 + d * .16); return uA.y > .01 ? exp(-x * x) : 0.; }
// the whole port as one vector field: every arrow bearing down on him and, once the turn has passed it, pointing away
vec3 field(vec2 p, vec3 col) {
  float vis = 1. - smoothstep(10.16, 10.4, uT);
  if (vis <= 0.) return col;
  vec2 c = (floor(p / 9.) + .5) * 9.; float r = length(c), f = flipAt(r);
  vec2 a = rot(-atan(c.y, c.x) - PI * f * f * (3. - 2. * f)) * (p - c);
  float ad = arrow2(a, 7.2);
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
  // from down the canyon round through "down" to the line that ends at his chest
  float to = atan(1.4 - (p.y - loc.y), loc.x - p.z); if (to > 1.6) to -= TAU;
  float ph = mix(-PI, to, f * f * (3. - 2. * f));
  float ad = arrow2(rot(-ph) * loc.xy, min(len, 2.2 / max(abs(sin(ph)), .56)));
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
    float cz = (floor(p.z / 9.) + .5) * 9., d = abs(cz) + .7, f = flipAt(d);
    vec2 a = rot(PI - PI * step(cz, 0.) * f * f * (3. - 2. * f)) * vec2(p.z - cz, p.x);
    float ad = arrow2(a, 4.4);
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
    float ad = arrow2(rot(-atan(c.y, c.x) - PI) * (q - c), 9.2), ink = .05 + tp * .0022;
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
const last = framed([2.63 * Math.sin((171.25 * PI) / 180), 0.65, 2.63 * Math.cos((171.25 * PI) / 180)], [0, 1.28, 0], 545, 400, -0.13, 44);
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
  stroll: { r: [[800, 500], [928, 676], [934, 872]], rh: [2.95, "fist"], l: [[490, 500], [352, 676], [346, 872]], lh: [-2.95, "fist"], yaw: 0.42, roll: 0.02 },
  lift: { r: [[806, 496], [986, 668], [1066, 716]], rh: [1.1, "one"], l: [[490, 500], [352, 676], [346, 872]], lh: [-2.95, "fist"], yaw: 0.46, roll: 0 },
};
// an arm on its way from one drawing to the other
export const backArm = (u) => ({ ...BACKS.stroll, r: BACKS.stroll.r.map((q, i) => [mix(q[0], [806, 990, 1130][i], u), mix(q[1], [496, 548, 428][i], u)]), rh: [mix(BACKS.stroll.rh[0], 1.3, u), u > 0.5 ? "one" : "fist"] });
// the fingertips of the raised hand, on the sheet, for a figure at (x, y) h tall
export function tips(pose, { x = 640, y = 700, h = 600 } = {}) {
  const p = BACKS[pose] ?? pose, w = p.r[2], k = h / 1520, a = p.rh[0];
  return [x + (w[0] + 1.2 * (-28 * Math.cos(a) + 244 * Math.sin(a)) - 640) * k, y + (w[1] + 240 + 1.2 * (-28 * Math.sin(a) - 244 * Math.cos(a)) - 1500) * k];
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
export function figureBack(P0, { x = 640, y = 700, h = 600, pose = "stroll", t = 0, wind = 1, turned = 0, stride = 0, glance = 0, face = {}, skin = P0 } = {}) {
  const k = h / 1520, P = thin(P0, Math.min(1, Math.max(0.42, k * 1.7))), p = BACKS[pose] ?? pose, s = (i) => 34 * wind * Math.sin(t * 7.6 + i);
  const low = (d) => P.with((X, Y) => [X, Y + 240], d);
  P.with((u, v) => [x + (u - 640) * k, y + (v - 1500) * k, k], () => {
    low(() => ribbon(P, blow([[600, 660], [420, 760], [250, 790], [90, 880], [-110, 860]], t, 50 * wind, 1), [60, 118, 108, 92, 70], true));
    low(() => ribbon(P, blow([[700, 640], [880, 740], [1060, 750], [1200, 860], [1400, 880]], t, 46 * wind, 3), [60, 112, 100, 86, 62], false));
    leg(P, 548, stride > 0 ? 54 : 0, -62);
    leg(P, 732, stride < 0 ? 54 : 0, 62);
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
      P.with(big, () => { const dx = mix(-44, 12, glance); P.with((X, Y) => [X + dx, Y], () => sideHead(skin, { t: t / 0.45, wind, locks: false, w: Math.min(1, Math.max(0.42, k * 1.7)), ...face })); nape(P, glance, t, wind); });
      // the storm collar from behind: one band standing round the nape
      const collar = [[432, 372, 1], [520, 430], [640, 448], [760, 430], [848, 372, 1], [836, 468], [760, 526], [640, 544], [520, 526], [444, 468]];
      P.fill(collar, { col: COAT.base, col2: COAT.shade, grad: [640, 440, 640, 540], hard: 0.6, ink: INK, inkW: 5.5, rim: RIM, rimW: 14, rimDir: [-0.6, -0.8] });
      P.line([[432, 376], [520, 434], [640, 454], [760, 434], [848, 376]], [14, 24, 26, 24, 14], BLACK.base, { clip: collar });
      P.line([[640, 462], [640, 540]], [8, 8], COAT.deep, { clip: collar });
      P.fill(band(p.r, [190, 160, 122]), { col: INK, wob: 0 });
      sleeve(P, p.r, [156, 128, 98]);
      A.hand(P, { x: p.l[2][0], y: p.l[2][1], ang: p.lh[0], s: p.lh[1] === "fist" ? 1.12 : 0.96, kind: p.lh[1], mirror: true, rim: RIM });
      if (p.rh[1] === "one") oneHand(P, { x: p.r[2][0], y: p.r[2][1], ang: p.rh[0], s: 1.2 });
      else A.hand(P, { x: p.r[2][0], y: p.r[2][1], ang: p.rh[0], s: 1.04, kind: p.rh[1], rim: RIM });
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
  [8.875, 30, 1000, 940, 1],
  [8.96, 280, 915, 890, 0.8],
  [9.07, 345, 770, 780, 0.8],
  [9.22, 430, 668, 650, 0.3],
  [9.4, 415, 662, 620, 0.6],
  [9.62, 425, 662, 600, 0.6],
  [9.85, 565, 662, 590, 1],
  [10.1, 615, 660, 600, 0.8],
  [10.42, 628, 674, 660, 0.3],
];
const BEFORE = [
  [10.42, 628, 674, 660, 0.3],
  [10.66, 620, 672, 650, 0.7],
  [10.86, 612, 690, 650, 1],
  [END, 612, 700, 640, 1],
];
// the camera for F.cels that draws him there; at the end it is the stand the storm gives him
function placed(F, view, t) {
  const [fx, fy, h, ] = path(t, t < 10.42 ? BEHIND : BEFORE);
  const c = { x: 640, y: 700, zoom: h / 600, roll: view.roll * 0.5, sx: fx - 640 + F.jolt[0], sy: fy - 360 + F.jolt[1] };
  const w = smooth(10.86, END - 1 / 24, t);
  if (w <= 0) return c;
  const e = stand(F, view, [0, 0, 0], { ax: 640, foot: 700, px: 600, m: 2.7 });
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
const POSES_BACK = [[0, "stroll"], [HIT, "lift"], [10.12, "stroll"]];
const now = (d, list) => list.reduce((p, q) => (d >= q[0] - 0.001 ? q : p), list[0]);

export function canyon(F, t) {
  const view = viewAt(t), d = twos(t, 24);
  const j = shake(t, [[8.5, 7, 0.45], [HIT, 30, 0.09], [10.42, 9, 0.1]]), calm = 1 - smooth(10.6, 10.9, t);
  F.jolt = [(F.jolt[0] + j[0]) * calm, (F.jolt[1] + j[1]) * calm];
  const front = t >= 10.417;

  if (frames(t, HIT, 2)) {
    // two inks only: him whole and black against the burst, his eyes and the arrow on him left in the other ink
    const first = !frames(t, HIT + 1 / 24, 1), one = first ? "#f4ecdc" : INK, two = first ? INK : "#ff7a14";
    const who = { x: 640, y: 700, h: 640, pose: "lift", t: HIT, wind: 0.8, glance: 0.9 }, cam = { x: 640, y: 700, zoom: 1.02, roll: -0.05, sx: -150 + F.jolt[0], sy: 356 + F.jolt[1] };
    const [hx, hy] = screen(cam, ...tips("lift", who));
    F.cels((P) => card(P, one, two, hx, hy));
    F.cels((P) => {
      figureBack(shape(P, two, 1, 4), who);
      const k = who.h / 1520, sheet = (u, v) => [640 + (u - 640) * k, 700 + (v - 1500) * k, 1];
      // the one eye looking back, and the arrow down his spine
      P.fill([[710, 172], [740, 180], [770, 196], [786, 214], [752, 224], [724, 208]].map(([u, v]) => sheet(650 + (u - 640) * 1.6, 686 + (v - 398) * 1.44)), { col: one, wob: 0 });
      P.fill([[594, 730], [686, 730], [686, 940], [756, 940], [640, 1070], [524, 940], [594, 940]].map(([u, v]) => sheet(u, v)), { col: one, wob: 0 });
    }, cam);
    F.cels((P) => { for (let i = 0; i < 4; i++) { const an = 0.4 + i * (PI / 2), L = i % 2 ? 110 : 250; P.line([[hx - L * Math.cos(an), hy - L * Math.sin(an)], [hx + L * Math.cos(an), hy + L * Math.sin(an)]], [0, 24, 0], one === INK ? "#f4ecdc" : "#ff7a14", { wob: 0 }); } });
    return { bars: 0.06, grain: 0.06, bloom: 0, vig: 0.15 };
  }

  const phase = 3.1 + 1.3 * (END - t), run = turnAt(t), peel = (t - 9.7) * 1.7;
  const S = t < 10.0 ? 0 : mix(1.5, 3.15, outCubic(ramp(10.0, 10.8, t)));
  const sky = smooth(10.3, 10.85, t), [bx, by, bz] = boxAt(t);

  // his place on the sheet, and so his shadow's place on the deck. The world shakes; he does not
  const jolt = F.jolt;
  F.jolt = [0, 0];
  const here = t >= 8.875 ? placed(F, view, t) : null;
  F.jolt = jolt;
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
    // the last of the shot hands him to the storm as the storm has him
    const meet = smooth(10.7, 11.0, t);
    F.cels((P) => {
      P.fill(ellipse(640, 440, 260, 340, 28), { col: "#05030c", a1: (front ? 0.55 : 0.45) * smooth(9.1, 9.3, t) * (1 - meet), soft: 160, wob: 0 });
      if (meet > 0) P.fill(ellipse(640, 330, 300, 380, 28), { col: [1.2, 0.4, 0.03], add: 1, a1: 0.16 * meet, soft: 200, wob: 0 });
      aura(P, { x: 640, y: 704, h: 600, t, k: smooth(9.22, 9.4, t), seed: 11 });
      if (grounded > 0) P.fill(ellipse(640, 702, mix(165, 190, meet), mix(17, 26, meet), 24), { col: "#020208", a1: 0.85 * grounded, soft: mix(10, 16, meet), wob: 0 });
      if (lift > 0) {
        P.fill([[530, 690], [750, 690], [900, 1100, 1], [380, 1100, 1]], { col: [1.5, 0.55, 0.04], add: 1, a1: 0.3 * lift, soft: 60, wob: 0 });
        for (let i = 0; i < 3; i++) { const u = frac(t * 1.1 + i / 3), R = 90 + 230 * u; const q = ellipse(640, 730 + 90 * u, R, R * 0.2, 30); P.line([...q, q[0], q[1]], 13 * (1 - u), i % 2 ? ORANGE : [2.6, 1.9, 0.8], { a1: lift * (1 - u), wob: 1 }); }
      }
      pressure(P, { x: 640, y: 702, r: 330, t, k: 1, crack: front ? 0 : grounded, seed: 5 });
      whirl(P, t, false);
    }, here);
    const [, pose] = now(d, POSES_BACK);
    F.cels((P) => P.with((X, Y) => [640 + (X - 640) * squash, Y], () => {
      if (!front) {
        const stride = Math.floor(d * 2.2) % 2 ? 1 : -1;
        figureBack(grade(P, DUSK), { ...WHO, pose, t: twos(t) * 0.45, wind: 1.3 + 0.6 * lift, turned: smooth(HIT, HIT + 0.2, t), stride, glance: 0.04 + 0.5 * smooth(9.08, 9.25, d), face: { open: 0.62, grin: 0.6, glow: 1.35 } });
      } else quarter(P, { ...WHO, t: twos(t), tint: DUSK.map((v, i) => mix(v, NIGHT[i], meet)), wind: mix(1.6, 1.1, meet), yaw: 0.45, pitch: 0.13, face: { open: 0.48, grin: 0.45 } });
    }), here);
    F.cels((P) => whirl(P, t, true), here);
    // one finger, barely lifted: a point of light on it and the ring it throws through the whole port
    if (t >= HIT && t < 10.12) {
      const [hx, hy] = screen(here, ...tips("lift", WHO)), age = t - HIT - 2 / 24, k = here.zoom;
      F.cels((P) => {
        const pulse = 1 + 0.12 * Math.sin(t * 13), glow = 1 - smooth(9.95, 10.12, t);
        P.fill(ellipse(hx, hy, 30 * k * pulse, 30 * k * pulse, 18), { col: [2.2, 1.0, 0.16], add: 1, a1: 0.8 * glow, soft: 26 * k, wob: 0 });
        for (let i = 0; i < 4; i++) { const an = i * (PI / 2), L = (i % 2 ? 24 : 62) * k * pulse * glow * (1 + 2.4 * Math.exp(-age * 14)); P.line([[hx, hy], [hx + L * Math.cos(an), hy + L * Math.sin(an)]], [6 * k, 0], [2.8, 2.4, 1.6], { a1: glow, wob: 0 }); }
        if (age >= 0 && age < 0.36) { const R = 40 + 1150 * outCubic(age / 0.36), f = 1 - age / 0.36; for (let i = 0; i < 13; i++) { const a0 = i * 0.49 + 0.3 * hash(i), q = Array.from({ length: 7 }, (_, m) => { const a = a0 + m * 0.055, r = R * (1 + 0.05 * hash(i + 3)); return [hx + r * Math.cos(a), hy + r * 0.82 * Math.sin(a)]; }); P.line(q, [0, 18 * f, 0], i % 3 ? ORANGE : [2.2, 1.8, 1.1], { a1: f, wob: 2 }); } }
        burst(P, age, hx, hy, 18, 520, BONE, 141);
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

// ---- the aura: he holds still. Half the face in hard shadow, one eye a burning slit, the other under the hair ---------------
export const DUSK = [0.6, 0.53, 0.68];
const LIGHT = [0.86, -0.5];
const HAIRC = { base: "#100c12", lit: "#2b222c", deep: "#050406", sheen: "#80686e", strand: "#453643" };
const HI = [0.86, 0.8, 0.72]; // how far a lit cream is let back up toward its own colour
const tone = (c, k) => { if (!c) return c; const v = rgb(c); if (Math.max(...v) > 1.05) return v; const s = smooth(0.66, 0.86, 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]); return v.map((x, i) => x * mix(k[i], mix(k[i], 1, HI[i]), s)); };
// a cel under a back light: the shade dropped and cooled, the cream held, lights left alone, one hard rim from one side
export const grade = (P, k = DUSK, rim = 1.35) => ({
  with: (f, d) => P.with(f, d),
  fill: (q, o = {}) => P.fill(q, { ...o, col: tone(o.col, k), col2: tone(o.col2, k), shade: tone(o.shade, k), ...(o.rim && { rim: RIM, rimW: (o.rimW ?? 4) * rim, rimDir: LIGHT }) }),
  line: (q, w, c, o = {}) => P.line(q, w, tone(c, k), o),
});
// ponytail: the cast's figure and bust draw their own head; seal-head's turn() is the only 3-argument transform, so ours goes in there
export const swapHead = (P, face, H = P) => ({
  with: (f, d) => P.with(f, f.length === 3 ? () => auraHead(H, face) : d),
  fill: (q, o) => P.fill(q, o),
  line: (q, w, c, o) => P.line(q, w, c, o),
});

function auraHairBack(P, t, wind, comb) {
  const T = (x, y, i) => [x + 12 * wind * Math.sin(t * 6.2 + i * 1.9) + 8 * wind, y + 9 * wind * Math.cos(t * 7.4 + i * 1.3), 1];
  const LOCKS = [
    [[590, 70], [690, 24], [830, 34], T(968, 108, 0), [872, 108], [930, 176], [800, 150], [720, 160]],
    [[680, 120], [802, 142], [878, 226], [896, 318], T(994, 404, 1), [858, 370], [780, 300], [700, 220]],
    [[680, 60], [580, 34], [470, 62], T(340, 128, 2), [446, 138], T(372, 232, 3), [500, 200], [580, 160]],
  ];
  const combed = (x, y) => [640 + (x - 640) * (1 - 0.55 * comb), y + 40 * comb];
  const nape = [[640, 56], [770, 96], [816, 210], [826, 300], [806, 384, 1], [786, 318], [758, 388, 1], [736, 322], [640, 300], [544, 322], [522, 388, 1], [494, 318], [474, 384, 1], [454, 300], [464, 210], [510, 96]];
  P.with(combed, () => {
    P.fill(nape, { z: -20, col: HAIRC.base, col2: HAIRC.deep, grad: [640, 90, 640, 380], hard: 0.4, ink: INK, inkW: 4, rim: RIM, rimW: 7, rimDir: LIGHT });
    LOCKS.forEach((q, i) => {
      const z = -16 - (i % 2) * 4;
      P.fill(q, { z, col: HAIRC.base, col2: HAIRC.deep, grad: [640, 90, 640, 420], hard: 0.4, ink: INK, inkW: 4, rim: RIM, rimW: 9, rimDir: LIGHT });
      const path = q.slice(0, 5).map(([x, y]) => [mix(x, 640, 0.05), y + 12]);
      P.line(path, [0, 8, 7, 3, 0], HAIRC.lit, { z: z + 1, clip: q });
      P.line(path.map(([x, y]) => [mix(x, 640, 0.06), y + 20]), [0, 3, 2.5, 0], HAIRC.strand, { z: z + 1, clip: q });
    });
  });
}
// open: the slit, 0 shut (a straight line, never a smile) to 1; grin: how far one corner of the shut mouth lifts; comb 1: hair over all
export function auraHead(P0, { t = 0, wind = 1, comb = 0, open = 0.6, grin = 0.5, glow = 1, w = 1 } = {}) {
  const P = thin(P0, w), on = { clip: ROUND }, m2 = [(q) => q, flipX], sway = Math.sin(t * 1.6);
  auraHairBack(P, t * 0.3, wind, comb);
  P.fill(ROUND, { col: PAL.fur, col2: PAL.dark, grad: [660, 340, 560, 210], hard: 0, ink: INK, inkW: 5, tex: 0.18, rim: RIM, rimW: 15, rimDir: LIGHT });
  P.fill([[460, 110], [556, 104, 1], [520, 190], [512, 262], [544, 326], [590, 372], [628, 396], [620, 430], [460, 430]], { ...on, col: "#8d7684", a1: 0.72 });
  P.fill([[470, 326, 1], [530, 362], [590, 376], [640, 378], [690, 376], [750, 362], [810, 326, 1], [820, 430, 1], [460, 430, 1]], { ...on, col: "#8d7684", a1: 0.85 });
  for (const m of m2) P.fill(m([[640, 272], [626, 262], [616, 246], [611, 231, 1], [597, 239], [582, 251], [572, 266], [570, 281], [582, 294], [612, 297.5], [640, 290.5, 1]]), { col: "#efd9bb", col2: "#c3a392", grad: [640, 262, 640, 298], hard: 0.6, ink: INK, inkW: 1.6 });
  // the upper face in one hard shadow, its edge under the cheekbone, climbing round the bridge of the nose
  P.fill([[440, 60, 1], [840, 60, 1], [840, 262, 1], [760, 232], [716, 240, 1], [668, 222], [652, 244, 1], [628, 244, 1], [612, 222], [564, 240, 1], [520, 232], [440, 262, 1]], { ...on, col: "#2a1a36", a1: 0.8 });
  P.fill([[440, 60, 1], [840, 60, 1], [800, 176, 1], [700, 160], [640, 182, 1], [580, 160], [480, 176, 1]], { ...on, col: "#0d0814", a1: 0.62 });
  // the one lit edge, down the side toward the light
  P.line([[760, 130], [790, 208], [798, 270], [786, 320], [756, 364]], [0, 7, 9, 7, 0], [1.5, 0.62, 0.12], on);
  const nose = [[640, 235.5], [654, 236.5], [665, 242], [667, 250], [662, 258], [653, 261.5], [647, 268], [640, 273, 1], [633, 268], [627, 261.5], [618, 258], [613, 250], [615, 242], [626, 236.5]];
  P.fill(nose, { col: "#2a232c", col2: "#151018", grad: [640, 240, 640, 268], hard: 0.7, ink: INK, inkW: 2.6 });
  P.line([[618, 246], [628, 240], [644, 238]], [0, 2.4, 0], "#b9a08a");
  // the mouth stays shut and straight; only the far corner goes up, so it never reads as contentment
  P.line([[640, 272], [640.5, 283], [640, 295]], [2.6, 2, 2.6], INK);
  const cx = mix(708, 718, grin), cy = mix(303, 279, grin);
  P.line([[576, 307], [604, 297], [640, 295], [678, 297 - 3 * grin], [cx, cy]], [0, 4.2, 4.8, 4.8, 1.4], INK);
  if (grin > 0.4) P.line([[cx - 7, cy - 4], [cx + 1, cy], [cx + 3, cy + 8]], [0, 2.6, 0], INK, { a1: grin });
  P.line([[628, 317], [642, 319], [656, 316]], [0, 2, 0], INK, { a1: 0.45 });
  for (const m of m2) {
    for (const [x, y] of [[585, 264], [596, 271], [583, 276], [606, 278], [595, 283]]) P.fill(ellipse(m([[x, y, 0]])[0][0], y, 1.7, 1.4, 8), { col: INK, wob: 0.3 });
    for (let i = 0; i < 3; i++) P.line(m([[564, 274 + 8 * i], [526, 270 + 17 * i], [478 - 6 * i, 276 + 27 * i + 4 * sway]]), [1.5, 1.1, 0], "#f6ecdc", { a1: 0.5 });
  }
  // the eyes: a thin blade of fire under a flat brow that falls toward the nose
  for (const m of m2) {
    const o = Math.max(0, open), up = [[656, 213, 1], [680, 198], [712, 188], [752, 176, 1]];
    const slit = [...up, [724, 189 + 24 * o], [692, 201 + 22 * o]];
    if (o <= 0.04) P.line(m([[666, 224], [704, 205], [746, 184]]), [0, 5, 0], [1.6, 0.6, 0.08], { wob: 0 });
    if (o > 0.04) {
      const q = m(slit);
      P.fill(m([[650, 214], [700, 184], [762, 170], [730, 214], [690, 232]]), { col: [2.0 * glow, 0.3 * glow, 0.0], add: 1, a1: 0.34 * Math.min(1, o * 2), soft: 20, wob: 0 });
      P.fill(q, { col: [1.9 * glow, 0.24 * glow, 0.0], col2: [2.6 * glow, 0.85 * glow, 0.02], grad: [704, 186, 704, 214], hard: 0.3, ink: "#2a0400", inkW: 2.4 });
      const cxy = m([[702, 201 + 7 * o, 0]])[0];
      P.fill(ellipse(cxy[0], cxy[1], 3.2, 16, 12), { col: "#1c0200", clip: q, wob: 0 });
      P.line(m([[668, 208 + 6 * o], [702, 196 + 10 * o], [738, 181 + 6 * o]]), [0, 1.7, 0], [3, 1.9, 0.6], { clip: q, a1: 0.85 });
    }
    P.line(m([[650, 217], [680, 198], [712, 187], [752, 175], [770, 162]]), [0, 7.5, 8.5, 5.5, 0], INK);
    P.line(m([[668, 221 + 14 * o], [700, 215 + 14 * o], [736, 195 + 10 * o]]), [0, 2.4, 0], INK, { a1: 0.8 });
    P.fill(m([[646, 204, 1], [664, 184], [700, 171], [744, 160], [770, 162, 1], [738, 170], [704, 181], [672, 195]]), { col: HAIRC.deep, ink: INK, inkW: 1.6 });
  }
  // the cap swept straight back, and hanging when it is not yet swept
  const cap = [[508, 208, 1], [524, 156], [560, 122], [604, 114], [640, 130], [676, 114], [720, 122], [756, 156], [772, 208, 1], [796, 160], [782, 102], [732, 60], [662, 34], [584, 40], [526, 76], [494, 126], [488, 172]];
  const k = Math.max(0, comb);
  if (k > 0.02) cap.splice(0, 9, [508, 208, 1], [530, 162 + 110 * k, 1], [552, 140 + 30 * k], [582, 132 + 150 * k, 1], [606, 134 + 40 * k], [640, 130 + 188 * k, 1], [670, 132 + 40 * k], [702, 132 + 140 * k, 1], [728, 144 + 30 * k], [750, 162 + 100 * k, 1], [772, 208, 1]);
  P.fill(cap, { col: HAIRC.base, col2: HAIRC.lit, grad: [640, 160, 640, 40], hard: 0.45, jag: 26, ink: INK, inkW: 4, rim: RIM, rimW: 9, rimDir: LIGHT });
  const c = { clip: cap };
  [[522, 166], [548, 132], [590, 116], [640, 128], [690, 116], [732, 132], [758, 166]].forEach(([x, y], i) => {
    const at = (s, v) => [640 + (x - 640) * s, v], q = [at(1, y), at(0.84, y - 38), at(0.52, mix(y - 40, 44, 0.66)), at(0.16, 40)];
    P.line(q, [0, 7, 4, 0], HAIRC.deep, c);
    P.line(q.map(([X, Y]) => [X + 10, Y - 2]), [0, 6, 3.5, 0], i % 3 === 1 ? HAIRC.strand : HAIRC.sheen, c);
  });
  // the one heavy lock that has broken loose, down over an eye, moving slowly
  const s1 = 9 * sway, s2 = 7 * Math.sin(t * 1.6 + 1.3);
  const lock = [[676, 104], [612, 98], [548, 116], [506, 152], [496, 204], [488, 262], [474 + s1 * 0.6, 312], [444 + s1, 358 + s2 * 0.5, 1], [486 + s1 * 0.6, 336], [506 + s2 * 0.5, 302], [508 + s2, 356 + s1 * 0.4, 1], [544 + s2 * 0.4, 296], [568, 254], [592 + s1 * 0.3, 260 + s2 * 0.3, 1], [616, 226], [642, 188], [668, 144]];
  P.fill(lock, { col: HAIRC.base, col2: HAIRC.deep, grad: [560, 110, 500, 340], hard: 0.4, jag: 14, ink: INK, inkW: 4, rim: RIM, rimW: 7, rimDir: LIGHT });
  P.line([[646, 112], [576, 138], [530, 190], [504, 260], [466 + s1 * 0.6, 328]], [0, 9, 7, 4, 0], HAIRC.lit, { clip: lock });
  P.line([[662, 126], [616, 166], [580, 224], [538 + s2 * 0.5, 292]], [0, 5, 3, 0], HAIRC.sheen, { clip: lock, a1: 0.7 });
  P.line([[650, 122], [634, 176], [614 + s2 * 0.4, 224]], [0, 5, 0], HAIRC.base);
  // the fire that leaks from the eye that shows, drawn out slowly behind it
  if (open > 0.04 && glow >= 1) {
    const wv = (i) => 4.5 * Math.sin(t * 2.6 + i * 1.7), q = [[752, 176], [776, 164 + wv(1)], [806, 164 + wv(2)], [838, 146 + wv(3)], [874, 146 + wv(4)]], a1 = Math.min(1, open * 1.8);
    P.line(q, [3, 12, 7, 4, 0], [1.6, 0.34, 0], { add: 1, soft: 11, a1: 0.45 * a1, wob: 0 });
    P.line(q, [1, 5, 3, 1.6, 0], [2.6, 0.9, 0.05], { a1, wob: 0 });
    P.line(q.slice(0, 3), [0, 2, 0], [3, 2.4, 1.3], { a1, wob: 0 });
  }
}

// the one finger: a slack glove with the index out of it. Wrist at (0, 0), finger up, as A.hand
const capsule = (sp, W) => { const a = edgeOf(sp, W, -0.5), b = edgeOf(sp, W, 0.5), [x, y] = sp.at(-1), [px, py] = sp.at(-2), an = Math.atan2(y - py, x - px), r = W.at(-1) / 2; return [...a, ...[-1.05, -0.5, 0, 0.5, 1.05].map((d) => [x + r * Math.cos(an + d), y + r * Math.sin(an + d)]), ...b.reverse()]; };
export function oneHand(P, { x = 0, y = 0, ang = 0, s = 1, mirror = false, rim = RIM } = {}) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, mx = mirror ? -1 : 1;
  P.with((u, v) => [x + u * mx * c - v * n, y + u * mx * n + v * c, s], () => {
    const lit = { rim, rimW: 9, rimDir: [0.8 * mx, -0.6] };
    const skin = { col: FUR.base, col2: FUR.lit, grad: [0, -30, 0, -190], hard: 0.7, ink: INK, inkW: 7, shade: FUR.dark, shadeW: 13, ...lit };
    const glove = { col: BLACK.lit, col2: "#6a5058", grad: [-20, 0, 20, -70], hard: 0.7, ink: INK, inkW: 6, ...lit };
    // the index, long and straight with a round end
    const index = capsule([[-28, -56], [-28, -120], [-28, -176], [-28, -222]], [60, 50, 47, 44]);
    P.fill(index, skin);
    P.line([[-50, -148], [-30, -142], [-8, -150]], [0, 4.6, 0], "#8a7568", { clip: index });
    // three fingers folded away, one under the other
    for (const [kx, ky, r] of [[26, -108, 28], [44, -70, 26], [46, -32, 23]]) P.fill(capsule([[kx - 46, ky + 2], [kx - 16, ky], [kx + 6, ky]], [r * 1.5, r * 1.62, r * 1.66]), skin);
    const palm = [[-48, 14, 1], [-62, -34], [-52, -74], [-18, -88], [8, -70], [14, -40], [34, -10], [46, 14, 1]];
    P.fill(palm, glove);
    stamp(P, -18, -26, -Math.PI / 2, 44, 18, { col: ORNG.base, ink: INK, inkW: 2.6 });
    // the thumb laid across the folded ones
    P.fill(capsule([[-40, -36], [-34, -66], [-14, -88], [16, -90]], [44, 38, 32, 27]), { ...skin, grad: [-40, -30, 16, -90], inkW: 6 });
    const cuff = [[-50, 6], [0, 14], [50, 6], [62, 62, 1], [0, 74], [-62, 62, 1]];
    P.fill(cuff, { col: "#eee6d2", ink: INK, inkW: 5, shade: COAT.shade, shadeW: 22, ...lit });
    P.line([[-60, 30], [0, 42], [60, 30]], [18, 20, 18], BLACK.base, { clip: cuff });
    P.line([[-60, 52], [0, 64], [60, 52]], [6, 7, 6], ORNG.base, { clip: cuff });
  });
}

// three poses that barely move: arms hanging; one finger lifted a little; the same finger turned out, which is the blow
const HANG = { r: [[800, 510], [978, 676], [940, 868]], rh: { ang: 3.0, kind: "fist" }, l: [[500, 520], [302, 676], [340, 868]], lh: { ang: -3.0, kind: "fist" }, roll: 0 };
Object.assign(A.POSES, { still: HANG, one: { ...HANG, r: [[800, 510], [1096, 700], [1300, 596]], rh: { ang: 0.3, kind: "fist" } }, point: { ...HANG, r: [[800, 500], [1076, 612], [1300, 500]], rh: { ang: 1.05, kind: "fist" } } });
// the tip of that finger on the sheet, for a figure at (x, y) h tall
export function fingertip(pose, { x = 640, y = 700, h = 600 } = {}) {
  const p = A.POSES[pose], k = h / 1520, a = p.rh.ang, s = 1.45, u = -22, v = -238;
  return [x + (p.r[2][0] + s * (u * Math.cos(a) - v * Math.sin(a)) - 640) * k, y + (p.r[2][1] + 240 + s * (u * Math.sin(a) + v * Math.cos(a)) - 1500) * k];
}
// the cast's figure, still: our head on it, its tones under the back light, the slow heavy wind, the one finger over the fist
export function him(P, { tint = DUSK, head = {}, ...o }) {
  const { x = 640, y = 700, h = 660, pose = "still", t = 0 } = o, k = h / 1520, w = Math.min(1, Math.max(0.42, k * 1.7)), G = grade(P, tint);
  A.figure(swapHead(G, { t, ...head, w }, grade(P, tint.map((v) => v + (1 - v) * 0.5))), { ...o, pose, t: t * 0.35 });
  if (pose === "one" || pose === "point") { const p = A.POSES[pose]; oneHand(thin(G, w), { x: x + (p.r[2][0] - 640) * k, y: y + (p.r[2][1] + 240 - 1500) * k, ang: p.rh.ang, s: 1.45 * k }); }
}

// ---- the same man from the side, three quarters on and sitting: every shot its own body ----------------------------------------
// a turn that also stands the muzzle out of the face, so that a three quarter reads as one
export const turn3 = ({ yaw = 0, pitch = 0, roll = 0 } = {}) => (x, y, z = 0) => {
  const u = (x - 640) / 150, v = (y - 235) / 150, nose = Math.exp(-(((x - 640) / 70) ** 2) - ((y - 268) / 58) ** 2);
  const dome = Math.sqrt(Math.max(0, 1 - 0.55 * u * u)) * 62 + 74 * nose + z;
  const X = 640 + (x - 640) * Math.cos(yaw) + Math.sin(yaw) * dome, Y = 235 + (y - 235) * Math.cos(pitch) + Math.sin(pitch) * (dome - 20 * v);
  const c = Math.cos(roll), sn = Math.sin(roll), rx = X - 640, ry = Y - 350;
  return [640 + rx * c - ry * sn, 350 + rx * sn + ry * c];
};

// the head from the side, nose to the right, on the same sheet as auraHead: one slit, the mouth shut, the hair flung back
export function sideHead(P0, { t = 0, wind = 1, open = 0.6, grin = 0.5, glow = 1, w = 1, locks = true } = {}) {
  const P = thin(P0, w), wv = (i) => 10 * wind * Math.sin(t * 6.4 + i * 1.9), o = Math.max(0, open);
  const hair = { col: HAIRC.base, col2: HAIRC.deep, grad: [640, 90, 420, 380], hard: 0.4, ink: INK, inkW: 4, rim: RIM, rimW: 10, rimDir: [-0.2, -0.98] };
  if (locks) [
    [[650, 96], [560, 50], [452, 50], [298 + wv(0), 90 + wv(1), 1], [436, 112], [372, 140], [520, 170]],
    [[560, 130], [440, 140], [348, 188], [240 + wv(2), 276 + wv(3), 1], [372, 240], [440, 246], [530, 222]],
    [[530, 220], [440, 252], [398, 320], [312 + wv(4), 408 + wv(5), 1], [446, 356], [502, 338], [552, 300]],
  ].forEach((q) => { P.fill(q, hair); P.line(q.slice(0, 4).map(([x, y]) => [x + 12, y + 18]), [0, 7, 5, 0], HAIRC.lit, { clip: q }); });
  const skull = [[640, 92], [704, 102], [748, 130], [772, 168], [776, 200], [792, 224], [826, 232], [858, 244], [870, 270], [860, 298], [830, 312], [808, 336], [786, 368], [742, 396], [668, 406], [592, 396], [536, 362], [504, 306], [496, 236], [508, 174], [544, 128], [590, 100]];
  const on = { clip: skull };
  P.fill(skull, { col: PAL.fur, col2: PAL.dark, grad: [700, 330, 580, 220], hard: 0, ink: INK, inkW: 5, tex: 0.18, rim: RIM, rimW: 16, rimDir: LIGHT });
  P.fill([[760, 246], [806, 236], [852, 248], [870, 272], [860, 298], [828, 314], [792, 314], [766, 294], [756, 270]], { col: "#efd9bb", col2: "#c3a392", grad: [800, 262, 800, 316], hard: 0.6, ink: INK, inkW: 2 });
  P.fill([[480, 296, 1], [560, 354], [660, 374], [756, 358], [808, 320, 1], [830, 430, 1], [470, 430, 1]], { ...on, col: "#8d7684", a1: 0.85 });
  // the upper face in one hard shadow, its edge under the cheekbone
  P.fill([[460, 60, 1], [900, 60, 1], [900, 236, 1], [826, 234], [790, 222, 1], [742, 236], [690, 222], [640, 244], [470, 264, 1]], { ...on, col: "#2a1a36", a1: 0.8 });
  P.fill([[460, 60, 1], [900, 60, 1], [790, 168, 1], [640, 170], [480, 190, 1]], { ...on, col: "#0d0814", a1: 0.6 });
  P.line([[744, 130], [772, 172], [776, 200], [792, 224], [826, 232], [858, 246]], [0, 6, 8, 8, 7, 0], [1.5, 0.62, 0.12], on);
  P.fill(ellipse(854, 248, 21, 16, 14, -0.3), { col: "#2a232c", col2: "#151018", grad: [854, 236, 854, 264], hard: 0.7, ink: INK, inkW: 2.6 });
  P.line([[845, 241], [855, 236], [866, 240]], [0, 2.6, 0], "#b9a08a");
  P.line([[852, 263], [848, 282], [854, 294]], [2.6, 2.2, 1.2], INK);
  // shut, with one corner up at the back
  const cx = mix(776, 772, grin), cy = mix(316, 297, grin);
  P.line([[858, 295], [838, 307], [812, 311], [792, 311 - 4 * grin], [cx, cy]], [1.5, 5, 5, 4.4, 1.4], INK);
  if (grin > 0.4) P.line([[cx + 6, cy - 5], [cx - 1, cy], [cx - 2, cy + 8]], [0, 2.6, 0], INK, { a1: grin });
  for (const [x, y] of [[822, 272], [836, 281], [818, 287], [834, 294]]) P.fill(ellipse(x, y, 2.1, 1.8, 8), { col: INK, wob: 0.3 });
  for (let i = 0; i < 3; i++) P.line([[826, 276 + 9 * i], [868, 276 + 19 * i], [914 - 4 * i, 288 + 29 * i + 4 * Math.sin(t * 1.6)]], [1.7, 1.2, 0], "#f6ecdc", { a1: 0.6 });
  // the eye: one blade of fire under a flat brow that falls toward the nose
  if (o <= 0.04) P.line([[720, 188], [748, 199], [778, 212]], [0, 5.5, 0], [1.6, 0.6, 0.08], { wob: 0 });
  else {
    const slit = [[780, 212, 1], [760, 195], [736, 184], [706, 176, 1], [724, 191 + 22 * o], [752, 201 + 23 * o]];
    P.fill([[696, 176], [750, 174], [804, 208], [766, 236], [718, 214]], { col: [2 * glow, 0.3 * glow, 0], add: 1, a1: 0.34 * Math.min(1, o * 2), soft: 20, wob: 0 });
    P.fill(slit, { col: [1.9 * glow, 0.24 * glow, 0], col2: [2.6 * glow, 0.85 * glow, 0.02], grad: [744, 186, 744, 214], hard: 0.3, ink: "#2a0400", inkW: 2.4 });
    P.fill(ellipse(757, 199 + 7 * o, 3.2, 15, 12), { col: "#1c0200", clip: slit, wob: 0 });
  }
  P.line([[786, 214], [762, 195], [736, 183], [706, 175], [688, 164]], [0, 7.5, 9, 6, 0], INK);
  P.line([[774, 221 + 14 * o], [748, 214 + 14 * o], [722, 199 + 10 * o]], [0, 2.4, 0], INK, { a1: 0.8 });
  P.fill([[798, 208, 1], [770, 184], [736, 168], [696, 158], [672, 160, 1], [702, 171], [734, 181], [766, 196]], { col: HAIRC.deep, ink: INK, inkW: 1.6 });
  // the cap swept back and the heavy lock broken loose over the brow
  const cap = [[778, 178, 1], [762, 126], [712, 86], [640, 66], [566, 80], [512, 130], [484, 206], [488, 292], [468, 352, 1], [522, 312], [528, 246, 1], [562, 230], [590, 168], [636, 136], [686, 128, 1], [714, 152], [740, 134, 1]];
  P.fill(cap, { col: HAIRC.base, col2: HAIRC.lit, grad: [600, 180, 660, 50], hard: 0.45, jag: 26, ink: INK, inkW: 4, rim: RIM, rimW: 10, rimDir: [0.3, -0.95] });
  [[[752, 126], [690, 86], [600, 92], [526, 152]], [[712, 130], [650, 112], [566, 140], [510, 224]], [[636, 132], [574, 172], [526, 240], [504, 300]]].forEach((q, i) => P.line(q, [0, 7, 5, 0], i % 2 ? HAIRC.strand : HAIRC.sheen, { clip: cap }));
  const sw = 8 * Math.sin(t * 1.6);
  const lock = [[650, 96], [726, 104], [772, 140], [800, 180 + sw * 0.4, 1], [756, 158], [744, 186 + sw, 1], [724, 148], [686, 134], [636, 128]];
  P.fill(lock, { col: HAIRC.base, col2: HAIRC.deep, grad: [660, 100, 790, 180], hard: 0.4, jag: 12, ink: INK, inkW: 4, rim: RIM, rimW: 7, rimDir: LIGHT });
  P.line([[668, 108], [722, 118], [764, 150]], [0, 6, 0], HAIRC.lit, { clip: lock });
  if (o > 0.04 && glow >= 1) {
    const v = (i) => 4.5 * Math.sin(t * 2.6 + i * 1.7), q = [[708, 177], [684, 164 + v(1)], [652, 166 + v(2)], [620, 148 + v(3)], [580, 148 + v(4)]], a1 = Math.min(1, o * 1.8);
    P.line(q, [3, 12, 7, 4, 0], [1.6, 0.34, 0], { add: 1, soft: 11, a1: 0.45 * a1, wob: 0 });
    P.line(q, [1, 5, 3, 1.6, 0], [2.6, 0.9, 0.05], { a1, wob: 0 });
  }
}

// a leg and its boot from the front quarter, as antipode.js draws them
function leg3(P, hip, knee, foot, dir, far = false) {
  const spine = [hip, knee, foot], q = band(spine, [164, 112, 80]), a = foot;
  P.fill(q, { col: far ? BLACK.deep : BLACK.base, col2: BLACK.deep, grad: [640, 900, 640, 1400], ink: INK, inkW: 4.4, tex: 0.3, rim: RIM, rimW: far ? 7 : 12, rimDir: [0.9, -0.3] });
  if (!far) P.fill(band(spine, [164, 112, 80], -0.5, -0.14), { clip: q, col: BLACK.lit });
  stamp(P, knee[0] + 4 * dir, knee[1] - 22, Math.atan2(knee[1] - hip[1], knee[0] - hip[0]), 80, 26, { col: ORNG.base, clip: q });
  const boot = [[a[0] - 52 * dir, a[1] - 100], [a[0] + 46 * dir, a[1] - 108], [a[0] + 54 * dir, a[1] - 8], [a[0] + 134 * dir, a[1] + 34], [a[0] + 148 * dir, a[1] + 76, 1], [a[0] - 56 * dir, a[1] + 80, 1], [a[0] - 62 * dir, a[1] - 6]];
  P.fill(boot, { col: BLACK.lit, col2: BLACK.deep, grad: [a[0], a[1] - 100, a[0], a[1] + 80], hard: 0.5, ink: INK, inkW: 4.8, rim: RIM, rimW: 11, rimDir: [0.4, -0.9] });
  P.fill([[a[0] + 82 * dir, a[1] + 18], [a[0] + 138 * dir, a[1] + 40], [a[0] + 150 * dir, a[1] + 80, 1], [a[0] + 76 * dir, a[1] + 80, 1]], { col: ORNG.base, ink: INK, inkW: 3, shade: ORNG.dark, shadeW: 18 });
  for (const y of [-74, -30]) P.line([[a[0] - 56 * dir, a[1] + y], [a[0], a[1] + y + 14], [a[0] + 54 * dir, a[1] + y]], [22, 24, 22], COAT.base, { clip: boot });
}
const coatOf = (P, q, from, to) => P.fill(q, { col: COAT.base, col2: COAT.lit, grad: [from[0], from[1], to[0], to[1]], ink: INK, inkW: 5, tex: 0.22, rim: RIM, rimW: 22, rimDir: [0.85, -0.52] });
// the clasp of two arrows, small
const clasp = (P, x, y, r) => {
  P.fill(ellipse(x, y, r, r, 16), { col: ORNG.base, ink: INK, inkW: 4, rim: "#ffd9a0", rimW: 6, rimDir: LIGHT });
  P.fill(ellipse(x, y, r * 0.66, r * 0.66, 14), { col: BLACK.base });
  for (const sd of [1, -1]) stamp(P, x, y - sd * r * 0.24, sd > 0 ? 0 : PI, r * 1.05, r * 0.2, { col: COAT.base });
};
// the hand gone into the coat: the sleeve ends at a slanted pocket
const pocket = (P, x, y, tilt) => {
  const c = Math.cos(tilt), sn = Math.sin(tilt), r = (q) => q.map(([u, v, k]) => [x + u * c - v * sn, y + u * sn + v * c, k]);
  P.fill(r([[-84, -6, 1], [84, -10, 1], [70, 56], [0, 78], [-70, 56]]), { col: COAT.base, col2: COAT.shade, grad: [x, y, x, y + 70], hard: 0.5, ink: INK, inkW: 5 });
  P.line(r([[-92, -6], [0, -12], [92, -10]]), [26, 30, 26], BLACK.base);
  P.line(r([[-84, 12], [0, 8], [84, 8]]), [7, 8, 7], ORNG.base);
};
const figured = (P0, { x, y, h, tint }, ay = 1500) => {
  const k = h / 1520, w = Math.min(1, Math.max(0.42, k * 1.7));
  return { k, w, P: thin(grade(P0, tint), w), H: grade(P0, tint.map((v) => v + (1 - v) * 0.55)), base: (u, v) => [x + (u - 640) * k, y + (v - ay) * k, k] };
};
const down = (P, d, draw) => P.with((X, Y) => [X, Y + d], draw);

// the far arm: hanging, on its way up beside the face, or struck out
function farArm(raise, flick) {
  const u = smooth(0, 1, flick), up = [[800, 540], [mix(1036, 1080, u), mix(690, 580, u)], [mix(1096, 1240, u), mix(470, 440, u)]], k = Math.max(raise, u);
  // it opens outward on its way, so that the forearm never folds into the coat
  const from = k < 0.5 ? [[790, 520], [926, 682], [906, 852]] : [[800, 530], [1024, 690], [1150, 650]], to = k < 0.5 ? [[800, 530], [1024, 690], [1150, 650]] : up, v = k < 0.5 ? k * 2 : k * 2 - 1;
  return { k, spine: from.map(([x, y], i) => [mix(x, to[i][0], v), mix(y, to[i][1], v)]), ang: k < 0.5 ? mix(3.05, 1.35, v) : mix(1.35, mix(0.1, 1.2, u), v) };
}

// three quarters on, his body turned to screen right: the near hand in its pocket, the far one hanging, raised by the face, or struck out
export function quarter(P0, { x = 640, y = 700, h = 600, t = 0, wind = 1, raise = 0, flick = 0, yaw = 0.3, pitch = 0, roll = 0, face = {}, tint = DUSK } = {}) {
  const { w, P, H, base } = figured(P0, { x, y, h, tint }), s = (i) => 30 * wind * Math.sin(t * 5.6 + i), far = farArm(raise, flick);
  P.with(base, () => {
    down(P, 240, () => {
      ribbon(P, blow([[560, 660], [420, 750], [250, 790], [90, 900], [-120, 880]], t, 50 * wind, 1), [60, 120, 110, 92, 70], true);
      ribbon(P, blow([[520, 830], [390, 940], [240, 960], [110, 1050], [-40, 1050]], t, 42 * wind, 3), [46, 92, 86, 70, 52], false);
    });
    P.with((X, Y) => [X - 80, Y], () => flipper(P, t * 0.4));
    leg3(P, [560, 1130], [508, 1268], [462, 1402], -1);
    leg3(P, [720, 1130], [794, 1262], [842, 1396], 1);
    down(P, 240, () => {
      if (far.k < 0.3) { sleeve(P, far.spine, [124, 100, 78]); A.hand(P, { x: far.spine[2][0], y: far.spine[2][1], ang: far.ang, s: 1.06, kind: "fist", rim: RIM }); }
      const skirt = [[520, 850, 1], [380, 900], [260 + s(0), 1010 + s(1)], [130 + s(2), 1010 + s(3), 1], [256 + s(1), 1060], [220 + s(3), 1140 + s(4), 1], [420, 1070], [560, 960], [700, 900]];
      P.fill(skirt, { col: ORNG.base, col2: ORNG.dark, grad: [500, 900, 250, 1100], hard: 0.6, jag: 30, ink: INK, inkW: 5, rim: RIM, rimW: 10, rimDir: [0, -1] });
      P.line([[510, 870], [370, 940], [260, 1020], [140 + s(2), 1014 + s(3)]], [20, 30, 24, 0], BLACK.base, { clip: skirt });
      const torso = [[516, 424, 1], [590, 398], [724, 398], [796, 428, 1], [846, 524], [884, 650], [896, 780], [862, 892], [772, 948], [628, 964], [482, 942], [392, 884], [352, 770], [372, 650], [440, 512]], d = { clip: torso };
      coatOf(P, torso, [760, 780], [520, 480]);
      P.fill([[440, 512], [372, 650], [352, 770], [392, 884], [482, 942], [628, 964], [650, 920], [500, 850], [468, 720], [516, 560]], { ...d, col: COAT.shade });
      P.fill([[640, 404, 1], [752, 406, 1], [736, 640], [730, 832], [680, 832], [668, 640]], { col: BLACK.base, ink: INK, inkW: 4 });
      stamp(P, 552, 668, -PI / 2, 196, 54, d);
      stamp(P, 818, 660, PI / 2, 172, 30, d);
      for (const q of [[[436, 560], [414, 660], [398, 748]], [[846, 570], [868, 660], [868, 750]], [[590, 570], [616, 650], [604, 720]]]) P.line(q, [0, 11, 0], INK, d);
      const belt = [[344, 754], [492, 806], [680, 826], [826, 804], [900, 746], [894, 812], [828, 872], [690, 896], [492, 874], [348, 818]];
      P.fill(belt, { col: BLACK.base, ink: INK, inkW: 4, rim: RIM, rimW: 7, rimDir: [0.8, -0.6], clip: torso });
      P.line([[344, 788], [492, 840], [680, 862], [826, 838], [900, 778]], [10, 10, 10, 10, 10], ORNG.base, d);
      clasp(P, 708, 858, 44);
      // the near arm, its hand in the pocket
      sleeve(P, [[502, 530], [392, 704], [486, 818]], [136, 112, 90]);
      pocket(P, 500, 824, 0.24);
    });
    down(P, 240, () => H.with((X, Y) => [672 + (X - 640) * 1.6, 446 + (Y - 398) * 1.44, 1.5], () => H.with(turn3({ yaw, pitch, roll }), () => auraHead(H, { t: t / 0.35 * 0.35, wind, w, ...face }))));
    down(P, 240, () => {
      // the collar stands round the jaw, the near wing wide, the far one short
      const near = [[452, 296, 1], [540, 390], [664, 462, 1], [608, 510], [520, 462], [470, 396]], wing = [[852, 312, 1], [790, 396], [664, 462, 1], [724, 508], [814, 452], [856, 388]];
      for (const [q, col] of [[near, COAT.base], [wing, COAT.shade]]) { P.fill(q, { col, ink: INK, inkW: 5, rim: RIM, rimW: 12, rimDir: LIGHT }); P.line(q.slice(0, 3), [20, 24, 12], BLACK.base, { clip: q }); }
      clasp(P, 664, 488, 30);
      if (far.k >= 0.3) {
        P.fill(band(far.spine, [184, 150, 118]), { col: INK, wob: 0 });
        sleeve(P, far.spine, [150, 122, 94]);
        oneHand(P, { x: far.spine[2][0], y: far.spine[2][1], ang: far.ang, s: 1.55 });
      }
    });
  });
}
// the point of that finger on the sheet
export function quarterTip({ x = 640, y = 700, h = 600, raise = 1, flick = 0 } = {}) {
  const k = h / 1520, { spine, ang: a } = farArm(raise, flick), wx = spine[2][0], wy = spine[2][1] + 240;
  return [x + (wx + 1.55 * (-28 * Math.cos(a) + 244 * Math.sin(a)) - 640) * k, y + (wy + 1.55 * (-28 * Math.sin(a) - 244 * Math.cos(a)) - 1500) * k];
}

// in profile, facing right: walking when stride is a phase, standing when it is null; arm: a pocket, or a spine and a hand
export function sideFigure(P0, { x = 640, y = 700, h = 600, t = 0, wind = 1, stride = null, arm = null, face = {}, tint = DUSK } = {}) {
  const { w, P, H, base } = figured(P0, { x, y, h, tint }), bob = stride == null ? 0 : -26 * Math.abs(Math.sin(stride)), s = (i) => 30 * wind * Math.sin(t * 5.6 + i);
  const leg = (a, far) => {
    const sw = stride == null ? (far ? -0.62 : 0.5) : Math.sin(a), lift = stride == null ? 0 : Math.max(0, Math.cos(a)) * 100, hip = [630, 1120 + bob], foot = [630 + 210 * sw, 1420 - lift];
    leg3(P, hip, [(hip[0] + foot[0]) / 2 + 46 + lift * 0.3, 1276 - lift * 0.55 + bob * 0.5], foot, 1, far);
  };
  P.with(base, () => {
    down(P, 240 + bob, () => {
      ribbon(P, blow([[540, 620], [400, 690], [230, 710], [60, 800], [-150, 780]], t, 54 * wind, 1), [60, 122, 112, 94, 70], true);
      ribbon(P, blow([[520, 800], [380, 900], [220, 900], [60, 990], [-110, 970]], t, 48 * wind, 3), [50, 100, 92, 76, 56], false);
      // the far arm, a little way behind him
      sleeve(P, [[640, 540], [560 - (stride == null ? 0 : 90 * Math.sin(stride)), 690], [590 - (stride == null ? 0 : 190 * Math.sin(stride)), 846]], [112, 90, 70]);
    });
    leg((stride ?? 0) + PI, true);
    leg(stride ?? 0, false);
    down(P, 240 + bob, () => {
      const skirt = [[520, 800, 1], [390, 880], [270 + s(0), 1010 + s(1)], [120 + s(2), 1040 + s(3), 1], [262 + s(1), 1076], [236 + s(3), 1170 + s(4), 1], [440, 1070], [600, 1000], [760, 900]];
      P.fill(skirt, { col: ORNG.base, col2: ORNG.dark, grad: [520, 880, 250, 1120], hard: 0.6, jag: 30, ink: INK, inkW: 5, rim: RIM, rimW: 10, rimDir: [0, -1] });
      P.line([[520, 820], [400, 930], [280, 1030], [130 + s(2), 1044 + s(3)]], [20, 30, 24, 0], BLACK.base, { clip: skirt });
      const torso = [[560, 404, 1], [650, 392], [716, 402], [766, 470], [804, 560], [828, 660], [830, 780], [810, 882], [748, 944], [640, 966], [528, 948], [458, 884], [432, 780], [446, 660], [476, 540], [514, 450]], d = { clip: torso };
      coatOf(P, torso, [760, 800], [540, 480]);
      P.fill([[514, 450], [476, 540], [446, 660], [432, 780], [458, 884], [528, 948], [640, 966], [580, 900], [520, 790], [526, 620], [580, 470]], { ...d, col: COAT.shade });
      stamp(P, 640, 672, -PI / 2, 190, 48, d);
      P.line([[724, 406], [796, 560], [812, 710], [792, 890]], [22, 26, 26, 20], BLACK.base, d);
      P.line([[748, 410], [820, 560], [836, 710], [816, 890]], [7, 8, 8, 6], ORNG.base, d);
      for (const q of [[[500, 600], [482, 680], [492, 760]], [[700, 540], [668, 640], [680, 730]]]) P.line(q, [0, 11, 0], INK, d);
      const belt = [[430, 766], [540, 806], [700, 816], [832, 776], [832, 836], [708, 878], [540, 872], [444, 830]];
      P.fill(belt, { col: BLACK.base, ink: INK, inkW: 4, rim: RIM, rimW: 7, rimDir: [0.8, -0.6], clip: torso });
      P.line([[430, 800], [540, 840], [700, 850], [832, 808]], [10, 10, 10, 10], ORNG.base, d);
      clasp(P, 800, 828, 36);
    });
    down(P, 240 + bob, () => H.with((X, Y) => [668 + (X - 682) * 1.6, 446 + (Y - 398) * 1.44, 1.5], () => sideHead(H, { t, wind, w, ...face })));
    down(P, 240 + bob, () => {
      const collar = [[500, 352, 1], [560, 430], [650, 462], [736, 440], [838, 392, 1], [812, 472], [750, 522], [646, 540], [540, 508], [496, 432]];
      P.fill(collar, { col: COAT.base, col2: COAT.shade, grad: [640, 440, 640, 540], hard: 0.6, ink: INK, inkW: 5.5, rim: RIM, rimW: 14, rimDir: LIGHT });
      P.line([[500, 356], [562, 434], [652, 468], [738, 444], [838, 396]], [14, 24, 28, 24, 12], BLACK.base, { clip: collar });
      if (arm) {
        P.fill(band(arm.spine, [190, 152, 116]), { col: INK, wob: 0 });
        sleeve(P, arm.spine, [156, 124, 96]);
        oneHand(P, { x: arm.spine[2][0], y: arm.spine[2][1], ang: arm.ang, s: arm.s ?? 1.5 });
      } else {
        sleeve(P, [[610, 540], [532, 716], [634, 826]], [140, 116, 92]);
        pocket(P, 650, 832, -0.1);
      }
    });
  });
}
// the point of the finger of such an arm, on the sheet
export function sideTip(arm, { x = 640, y = 700, h = 600 } = {}) {
  const k = h / 1520, a = arm.ang, s = arm.s ?? 1.5, [wx, wy] = arm.spine[2];
  return [x + (wx + s * (-28 * Math.cos(a) + 244 * Math.sin(a)) - 640) * k, y + (wy + 240 + s * (-28 * Math.sin(a) - 244 * Math.cos(a)) - 1500) * k];
}

export const sidePoint = (X, Y, { x = 640, y = 700, h = 600 } = {}) => [x + (28 + (X - 682) * 1.6) * (h / 1520), y + (686 + (Y - 398) * 1.44 - 1500) * (h / 1520)];
export function quarterEye({ x = 640, y = 700, h = 600, ...turn } = {}) {
  const [X, Y] = turn3(turn)(702, 210), k = h / 1520;
  return [x + (32 + (X - 640) * 1.6) * k, y + (686 + (Y - 398) * 1.44 - 1500) * k];
}

// sitting on an edge that runs through (x, y): one boot hanging over it, one knee up with the wrist on it
export function sitting(P0, { x = 640, y = 560, h = 600, t = 0, wind = 1, yaw = 0, pitch = 0, roll = 0, face = {}, tint = DUSK } = {}) {
  const { w, P, H, base } = figured(P0, { x, y, h, tint }, 1180), s = (i) => 30 * wind * Math.sin(t * 5.6 + i);
  P.with(base, () => {
    down(P, 240, () => {
      ribbon(P, blow([[560, 700], [400, 720], [240, 690], [80, 750], [-100, 700]], t, 54 * wind, 1), [60, 122, 112, 94, 70], true);
      ribbon(P, blow([[720, 760], [890, 800], [1050, 760], [1200, 830], [1380, 790]], t, 48 * wind, 3), [50, 100, 92, 76, 56], false);
      // the arm he leans back on
      sleeve(P, [[500, 530], [360, 700], [340, 880]], [132, 104, 82]);
      A.hand(P, { x: 340, y: 884, ang: -2.85, s: 1.1, kind: "fist", mirror: true, rim: RIM });
      const torso = [[500, 420, 1], [570, 396], [710, 396], [780, 420, 1], [856, 520], [918, 650], [938, 780], [896, 888], [792, 946], [640, 964], [488, 946], [384, 888], [342, 780], [362, 650], [424, 520]], d = { clip: torso };
      coatOf(P, torso, [760, 780], [500, 500]);
      P.fill([[800, 440], [856, 520], [918, 650], [938, 780], [896, 888], [792, 946], [640, 964], [700, 920], [820, 850], [850, 720], [820, 560]], { ...d, col: COAT.shade });
      P.fill([[592, 400, 1], [708, 400, 1], [678, 640], [668, 832], [612, 832], [602, 640]], { col: BLACK.base, ink: INK, inkW: 4 });
      stamp(P, 496, 664, -PI / 2, 196, 54, d);
      stamp(P, 790, 664, PI / 2, 196, 54, d);
      const belt = [[336, 752], [480, 806], [640, 826], [800, 806], [944, 748], [938, 812], [800, 874], [640, 896], [480, 874], [342, 816]];
      P.fill(belt, { col: BLACK.base, ink: INK, inkW: 4, rim: RIM, rimW: 7, rimDir: [0.8, -0.6], clip: torso });
      P.line([[336, 784], [480, 840], [640, 862], [800, 840], [944, 780]], [10, 10, 10, 10, 10], ORNG.base, d);
      clasp(P, 640, 858, 46);
      // the skirt spread on the roof, its lining turned up at the edge
      const skirt = [[420, 880, 1], [280, 940], [130 + s(0), 920 + s(1), 1], [220, 990], [150 + s(2), 1070 + s(3), 1], [380, 1010], [520, 990], [640, 930]];
      P.fill(skirt, { col: ORNG.base, col2: ORNG.dark, grad: [500, 880, 220, 1040], hard: 0.6, jag: 30, ink: INK, inkW: 5, rim: RIM, rimW: 10, rimDir: [0, -1] });
    });
    // one leg hangs over the edge, the other is drawn up
    leg3(P, [590, 1140], [468, 1190], [478, 1426], -1);
    leg3(P, [700, 1150], [912, 838], [884, 1110], 1);
    down(P, 240, () => H.with((X, Y) => [640 + (X - 640) * 1.6, 446 + (Y - 398) * 1.44, 1.5], () => H.with(turn3({ yaw, pitch, roll }), () => auraHead(H, { t, wind, w, ...face }))));
    down(P, 240, () => {
      for (const m of [(q) => q, flipX]) { const q = m([[446, 300, 1], [530, 388], [640, 462, 1], [580, 510], [500, 452], [468, 400]]); P.fill(q, { col: COAT.base, ink: INK, inkW: 5, rim: RIM, rimW: 12, rimDir: LIGHT }); P.line(q.slice(0, 3), [20, 24, 12], BLACK.base, { clip: q }); }
      clasp(P, 640, 478, 30);
      // the wrist laid over the raised knee, the hand slack
      const arm = [[800, 520], [926, 574], [1072, 622]];
      P.fill(band(arm, [180, 148, 112]), { col: INK, wob: 0 });
      sleeve(P, arm, [148, 120, 92]);
      A.hand(P, { x: 1070, y: 622, ang: 2.75, s: 1.14, kind: "fist", rim: RIM });
    });
  });
}

// licks of fire standing clear of him: separate tongues with air between, sharp at both ends, a hot rim on a dark heart
const LICK = [[0, 0, 1], [1, 0.12], [1.55, 0.34], [1.35, 0.52], [2.3, 0.66, 1], [1.15, 0.66], [0.85, 0.8], [1.8, 1.04, 1], [0.35, 0.86], [-0.05, 0.64], [0.3, 0.42], [0.3, 0.2]];
export function aura(P, { x = 640, y = 700, h = 600, t = 0, k = 1, seed = 0 } = {}) {
  if (k <= 0) return;
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), ph = (hash(i + seed) + t * (0.6 + 0.25 * hash(i + seed + 3))) % 1, life = Math.sin(PI * ph);
    const X = x + side * h * ([0.4, 0.43, 0.44, 0.38, 0.24][row] + 0.03 * hash(i + seed + 7)), Y = y - h * ([0.0, 0.2, 0.42, 0.68, 0.94][row] + 0.03 * side) - h * 0.1 * ph;
    const L = h * (0.2 + 0.1 * hash(i + seed + 9)) * (0.55 + 0.45 * life), W = h * 0.028 * (0.45 + 0.55 * life), a1 = k * Math.min(1, life * 2.6);
    const lick = (du, dv, sw, sh) => LICK.map(([u, v, c]) => [X + side * (du + u * sw + 0.7 * Math.sin(t * 11 + i * 1.7 + v * 5) * v) * W, Y - (dv + v * sh) * L, c]);
    P.fill(lick(0, 0, 1, 1), { col: "#ffb03a", col2: "#d8420a", grad: [X, Y, X, Y - L], a1, ink: INK, inkA: a1, inkW: h * 0.006, wob: 1.2 });
    P.fill(lick(-0.1, 0.07, 0.62, 0.74), { col: "#3a0b10", col2: "#14060f", grad: [X, Y, X, Y - L], a1, wob: 1.2 });
  }
}

// the ground gives under him and what is loose hangs in the air, rising very slowly, lit from the one side
export function pressure(P, { x = 640, y = 700, r = 300, t = 0, k = 1, n = 26, crack = 1, seed = 0 } = {}) {
  if (k <= 0) return;
  if (crack > 0) for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + 0.5 * hash(i + seed), R = r * (0.55 + 0.75 * hash(i + 4 + seed));
    const q = Array.from({ length: 5 }, (_, j) => { const u = j / 4, d = 40 + R * u, b = a + 0.3 * (hash(i * 7 + j + seed) - 0.5); return [x + d * Math.cos(b), y + d * 0.2 * Math.sin(b), 1]; });
    P.line(q, [13, 9, 6, 3, 0], "#050308", { a1: crack * k, wob: 0.5 });
    P.line(q.map(([X, Y]) => [X, Y - 4]), [3, 2.6, 2, 1, 0], [2.2, 0.8, 0.08], { a1: 0.75 * crack * k, wob: 0.5 });
  }
  for (let i = 0; i < n; i++) {
    const h = hash(i + 3 + seed), u = (hash(i + 17 + seed) + t * (0.05 + 0.09 * h)) % 1, side = hash(i + 29 + seed) - 0.5;
    const X = x + Math.sign(side) * r * (0.34 + 1.3 * Math.abs(side)), Y = y + r * 0.2 * (hash(i + 41 + seed) - 0.5) - r * 1.35 * u * (0.4 + h), s = 4 + 20 * hash(i + 53 + seed) ** 2;
    const an = h * 6.283 + t * (hash(i + 61) - 0.5) * 0.9, a1 = k * Math.min(1, 5 * u, 3 * (1 - u));
    const q = [0, 1.4, 2.5, 3.7, 5].map((d, j) => [X + s * (0.6 + 0.7 * hash(i * 5 + j)) * Math.cos(an + d), Y + s * (0.6 + 0.7 * hash(i * 5 + j + 2)) * 0.7 * Math.sin(an + d), 1]);
    P.fill(q, { col: "#150f1c", a1, ink: INK, inkA: a1, inkW: 1.6, rim: RIM, rimW: s * 0.45, rimDir: LIGHT, wob: 0.3 });
  }
}

// ---- the storm shot of antipode-space.js (its world, its march), played by a man who does not move ----------------------------
const BLOW = 2.0, NIGHT = [0.48, 0.42, 0.66];
// time, the view that puts his face on the sheet at (sx, sy), ease
const stormKey = (u, eye, sx, sy, roll, fov, ease) => { const v = framed(eye, [0, 1.28, 0], sx, sy, roll, fov); return [u, ...v.eye, ...v.to, roll, fov, ease]; };
const STORM_CAM = [
  stormKey(0.0, [0.4, 0.65, -2.6], 545, 400, -0.13, 44, 1),
  stormKey(0.46, [0.1, 0.55, -3.0], 530, 392, -0.07, 43, 0.3),
  stormKey(0.86, [-0.35, 0.1, -3.4], 520, 372, 0.05, 56, 0.7),
  stormKey(1.36, [-0.12, 0.02, -2.9], 570, 372, 0.08, 54, 0.7),
  stormKey(1.93, [-0.06, 0.5, -2.3], 580, 505, 0.0, 44, 0.12),
  stormKey(2.16, [-0.1, 0.22, -4.0], 640, 418, -0.08, 58, 0.8),
  stormKey(2.75, [0.0, 0.3, -3.1], 640, 368, 0, 50, 0.45),
];
function stormView(u) {
  const [x, y, z, a, b, c, roll, fov] = path(u, STORM_CAM);
  return { eye: [x, y, z], to: [a, b, c], roll, fov };
}
// the flow: bearing down on him, stopped by one finger, sent back; all but still before the hit, then everything at once
const speed = (u) => u < 0.42 ? -1.3 : u < 0.56 ? mix(-1.3, 0, smooth(0.42, 0.5, u)) : u < 1.65 ? mix(0, 2.3, outCubic(ramp(0.56, 0.68, u))) + 0.9 * smooth(1.2, 1.55, u) : u < BLOW ? mix(3.2, 0.1, outCubic(ramp(1.65, 1.82, u))) : mix(6, 0.6, outCubic(ramp(BLOW + 0.08, 2.6, u)));
const flow = (u) => { let s = 3.1; for (let v = 0; v < u - 1e-9; v += 1 / 240) s += speed(v) * Math.min(1 / 240, u - v); return s; };
// loose arrows in the open air: when the finger rises every one of them turns its point to him; the blow throws them back
function court(P, view, phase, bow, C, [hx, hy]) {
  for (let i = 0; i < 60; i++) {
    const h = hash(i + 3), side = i % 2 ? 1 : -1, s = (((hash(i + 29) + phase * (0.06 + 0.05 * h)) % 1) + 1) % 1;
    const from = [side * (2.6 + 9 * hash(i + 17)), -1 + 7 * hash(i + 41), -1 + 9 * hash(i + 61)];
    const pos = (q) => { const e = q * q, w = Math.sin(PI * q) * 5 * side; return [mix(from[0], C[0], e) + w, mix(from[1], C[1] - 4, q ** 1.7), mix(from[2], C[2] - 6, q)]; };
    const a = at(view, pos(s)), b = at(view, pos(Math.min(1, s + 0.015)));
    if (a.z < 2.5 || a.x < -100 || a.x > 1380 || a.y < -100 || a.y > 820) continue;
    const len = Math.min(120, a.k * (0.7 + 0.8 * h));
    if (len < 7) continue;
    const drift = Math.atan2(b.y - a.y, b.x - a.x) + PI, aim = Math.atan2(hy - a.y, hx - a.x), turnTo = Math.atan2(Math.sin(aim - drift), Math.cos(aim - drift));
    const ang = drift + turnTo * bow, fade = Math.min(1, 4 * Math.sin(PI * s));
    P.line([[a.x - Math.cos(ang) * len * 1.9, a.y - Math.sin(ang) * len * 1.9], [a.x, a.y]], [0, len * 0.1], ORANGE, { a1: 0.6 * fade, wob: 0 });
    A.arrow(P, { x: a.x, y: a.y, ang, len, w: len * 0.11, col: i % 3 ? BONE : ORANGE, a1: fade, glow: 0.3 });
  }
}
const AWAY = BLOW + 0.19;

export function storm(F, t) {
  const u = t - T0, view = stormView(u), d = twos(t, 24) - T0;
  const phase = flow(u), turn = PI * outBack(ramp(0.48, 0.66, u)), after = u - BLOW;
  const heat = u < 0.56 ? 0.6 : mix(1.5, 0.9, smooth(0.56, 1.0, u)) + 0.5 * smooth(1.7, BLOW, u) * (1 - smooth(2.15, 2.5, u));
  // the thing swells as the wind goes into it, and lifts when it is struck
  const S = mix(3.15, 3.7, smooth(0.52, 0.95, u)) + 0.95 * smooth(1.05, 1.95, u) + 0.2 * outCubic(ramp(BLOW, 2.45, u));
  const C = [0, mix(25, 38, smooth(0.52, 1.6, u)) + 3 * outCubic(ramp(BLOW, 2.5, u)), 75];
  const open = after < 0 ? 0 : mix(0.55, 1, outCubic(after / 0.55));
  const gather = after < 0 ? smooth(1.45, 1.96, u) : 0;
  const smash = after >= -0.001 && after < 1 / 24 - 0.001;
  march(F, "AP_STORM", view, { t: u, a: [phase, turn, heat, u], b: [...C, 1.86], c: [S, after, open, 0], d: [gather, smash ? 1 : 0, 0, 0] });
  // him: on the deck, facing the lens, the whole of it behind. The deck shakes; he does not
  const jolt = F.jolt;
  F.jolt = [0, 0];
  const cam = stand(F, view, [0, 0, 0], { ax: 640, foot: 700, px: 600, m: 2.7 }), who = { x: 640, y: 700, h: 600 };
  F.jolt = jolt;
  const stillCam = () => (F.jolt = [0, 0]);
  if (smash) {
    stillCam();
    F.cels((P) => [["#f4ecdc", 18], [INK, 4]].forEach(([col, grow]) => quarter(shape(P, col, 1, grow), { ...who, flick: 1, t: T0 + BLOW, wind: 3, yaw: 0.15 })), cam);
    F.jolt = jolt;
    return { bars: 0.06, grain: 0.06, bloom: 0, vig: 0.2 };
  }
  const face = screen(cam, 640, 330);
  F.cels((P) => court(P, view, phase, smooth(0.5, 0.72, d) * (after < 0 ? 1 : 1 - smooth(0, 0.12, after)), C, face));

  const raise = smooth(0.46, 0.84, d), flick = smooth(BLOW, BLOW + 0.09, d), away = d >= AWAY - 0.001;
  const breath = smooth(1.2, 1.45, d), turned = smooth(0.46, 0.75, d);
  const head = { yaw: mix(0.5, 0.06, turned), pitch: mix(0.14, 0.04, turned), roll: mix(0, 0.13, breath) * (1 - flick) };
  // the slit: half open, wide on the held breath, shut once it is done
  const done = smooth(BLOW + 0.36, BLOW + 0.62, d);
  const face2 = { open: mix(mix(0.46, 0.62, turned) + 0.36 * smooth(1.6, BLOW, d), 0.3, done), grin: mix(0.45, 1, smooth(1.3, BLOW, d)), glow: 1 + 0.5 * smooth(1.6, BLOW, d) * (1 - done) };
  const walk = { x: 640 + 190 * Math.max(0, u - AWAY), y: 700, h: 600 };
  stillCam();
  F.cels((P) => {
    P.fill(ellipse(640, 330, 300, 380, 28), { col: [1.2, 0.4, 0.03], add: 1, a1: 0.16, soft: 200, wob: 0 });
    P.fill(ellipse(640, 702, 190, 26, 24), { col: "#020208", a1: 0.85, soft: 16, wob: 0 });
    aura(P, { x: 640, y: 704, h: 600 * (1 + 0.1 * gather), t, seed: 11 });
    pressure(P, { x: 640, y: 702, r: 330, t, crack: smooth(0.5, 0.8, u), seed: 5 });
    const wind = after >= 0 ? 2.6 : u > 0.5 ? 2 : 1.1;
    if (away) sideFigure(P, { ...walk, t: twos(t), tint: NIGHT, wind, stride: 0.5 + (d - AWAY) * 9, face: face2 });
    else quarter(P, { ...who, t: twos(t), tint: NIGHT, wind, raise, flick, ...head, face: face2 });
  }, cam);

  // the held breath: one line of light drawn off the open eye
  const blaze = smooth(1.5, 1.7, u) * (1 - smooth(1.93, BLOW, u));
  if (blaze > 0) F.cels((P) => {
    const [ex, ey] = screen(cam, ...quarterEye({ ...who, ...head })), L = 130 * blaze * cam.zoom;
    P.line([[ex - L * 0.6, ey + 5], [ex, ey], [ex + L, ey - 9]], [0, 5 * cam.zoom, 0], [2.6, 1.2, 0.2], { add: 1, soft: 5, a1: 0.6, wob: 0 });
    P.line([[ex - L * 0.25, ey + 2], [ex, ey], [ex + L * 0.45, ey - 4]], [0, 2 * cam.zoom, 0], [3, 2.6, 1.6], { a1: 0.85, wob: 0 });
  });
  // the finger: a point of light on it, and from it the line that turns the ring
  const hand = screen(cam, ...quarterTip({ ...who, raise: smooth(0.46, 0.84, d), flick })), lit = smooth(0.46, 0.52, u) * (1 - smooth(AWAY - 0.06, AWAY, u));
  if (lit > 0) F.cels((P) => {
    const pulse = 1 + 0.1 * Math.sin(t * 13), z = cam.zoom, spark = [hand[0] + 6 * z, hand[1] - 20 * z];
    P.fill(ellipse(spark[0], spark[1], 9 * pulse * z, 9 * pulse * z, 18), { col: [2.2, 1.0, 0.16], add: 1, a1: 0.75 * lit, soft: 16 * z, wob: 0 });
    for (let i = 0; i < 4; i++) { const an = i * (PI / 2), L = (i % 2 ? 12 : 28) * pulse * lit * z * (1 + 2.6 * gather); P.line([spark, [spark[0] + L * Math.cos(an), spark[1] + L * Math.sin(an)]], [4 * z, 0], [2.6, 2.3, 1.6], { a1: lit, wob: 0 }); }
    const on = smooth(0.48, 0.62, u) * (1 - smooth(0.95, 1.2, u));
    if (on > 0) A.uturn(P, { x: hand[0], y: hand[1], r: (22 + 18 * outBack(ramp(0.5, 0.72, u))) * z, from: 2.2 - (t - T0) * 3.4, sweep: 4.7, w: 5 * z, a1: on });
    const age = u - 0.5;
    if (age > 0 && age < 0.3) { const R = 60 + 1100 * outCubic(age / 0.3), k = 1 - age / 0.3; for (let j = 0; j < 11; j++) { const a0 = j * 0.58 + 0.4 * hash(j), q = Array.from({ length: 7 }, (_, m) => { const a = a0 + m * 0.07, r = R * (1 + 0.05 * hash(j + 3)); return [hand[0] + r * Math.cos(a), hand[1] + r * 0.82 * Math.sin(a)]; }); P.line(q, [0, 17 * k, 0], j % 3 ? ORANGE : [2.2, 1.8, 1.1], { a1: k, wob: 2 }); } }
  });
  F.jolt = jolt;
  // shards flung off the deck by the blow
  if (after >= 0 && after < 0.6) F.cels((P) => {
    for (let i = 0; i < 26; i++) {
      const a0 = hash(i + 5) * 6.283, R = 250 + (500 + 700 * hash(i + 9)) * outCubic(after / 0.6), x = 640 + R * Math.cos(a0), y = 330 + R * 0.75 * Math.sin(a0), len = (50 + 80 * hash(i + 2)) * (1 - ramp(0.25, 0.6, after));
      if (len > 8) A.arrow(P, { x, y, ang: a0, len, w: len * 0.1, col: i % 3 ? BONE : ORANGE, glow: 0.3 });
    }
  });
  F.sky("EMBERS", { t, a: "#ff8a1f", k: 0.55 * smooth(0.5, 0.9, u), blend: "add" });
  const still = u > 1.5 && u < BLOW, wet = u < BLOW ? 0.3 : 0.3 * (1 - smooth(BLOW, 2.3, u));
  F.sky("RAIN", { t: still ? T0 + 1.5 : t, a: "#9fc4e8", aa: wet, b: [u < 0.54 ? 1.95 : -1.3, hand[0], hand[1], still ? 3000 : 0], k: T0 + 1.5, blend: "add" });

  if (after >= 0.04 && after < 0.36) F.sky("SPEED", { t, a: "#ffe6b8", aa: 0.4 * (1 - ramp(0.12, 0.36, after)), b: [640, 300, 0.62, 0], blend: "over" });
  const rush = ramp(0.5, 0.58, u) * (1 - ramp(0.62, 0.82, u));
  return {
    bars: 0.06, bloom: 0.8 + 0.25 * smooth(1.6, BLOW, u) * (1 - smooth(2.15, 2.5, u)), knee: 0.86, vig: 0.56, sat: 1.1,
    flash: u >= 0.5 && u < 0.54 ? 0.1 : 0, flashC: [1, 0.9, 0.66],
    zoomBlur: after >= 0 ? 0.022 * Math.exp(-Math.max(0, after - 0.08) * 9) : 0.025 * rush, zoomAt: after >= 0 ? [0.5, 0.58] : [Math.min(1, Math.max(0, hand[0] / 1280)), Math.min(1, Math.max(0, 1 - hand[1] / 720))],
  };
}

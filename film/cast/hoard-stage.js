// HOARD's sky as a real place, for the one shot where it unlocks (pr-polychrom-79, 12.5 to 15.2): a sphere of gilt drawers ringed
// round a keyhole, the tower key that flies into it, dunes and the observatory under it, and the seam it splits along into a red dawn.
import { glsl } from "../gl.js";
import { march, space } from "../space.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const R = 36, E = 0.52, KL = 15.2;
export const KD = [0, Math.sin(E), -Math.cos(E)];
export const HOLE = KD.map((v) => v * (R - 0.9)); // the keyhole, on the plate
const AXIS = [0, 0.8, -0.6]; // the seated key, bow to tip
export const BOW = HOLE.map((v, i) => v - AXIS[i] * (KL - 0.5));

// uA: wave (radians from the keyhole), how far the halves have turned, light on the seam
// uB: plate's turn, keyhole light, dawn, the key is there.  uC: the key's bow, how far the sun has risen.  uD: its axis, its turn
const VAULT = glsl`
#define STEPS 220
const float R = 36., E = .52, A0 = .172, CW = 3.4, CH = 2.6, DA = CH / R, KL = 15.2, PI = 3.14159265;
const vec3 KD = vec3(0., sin(E), -cos(E)), BU = vec3(0., cos(E), sin(E)), SUN = vec3(0., .1392, -.9903);
// the half of the dome p is in, in that half's own frame: the two swing apart about a hinge behind the lens
vec3 halfFrame(vec3 p) {
  vec3 q = vec3(abs(p.x), p.y, p.z);
  if (uA.y > 0.) { float c = cos(uA.y), s = sin(uA.y); vec2 r = vec2(q.x, q.z - R); q.xz = vec2(r.x * c + r.y * s, -r.x * s + r.y * c + R); }
  return q;
}
// a drawer's cell: lc (along its ring, away from the keyhole, in from the wall), hs the half size of its front, and the ring's angle
void cell(vec3 q, float r, out vec3 lc, out vec2 hs, out vec2 id, out float ac) {
  vec3 n = q / r;
  float al = acos(clamp(dot(n, KD), -1., 1.)), be = atan(n.x, dot(n, BU));
  float i = floor(al / DA); ac = (i + .5) * DA;
  float num = max(8., 2. * floor(PI * R * sin(ac) / CW)), da = 2. * PI / num, j = floor(be / da);
  lc = vec3((be - (j + .5) * da) * R * sin(ac), (al - ac) * R, R - r);
  hs = vec2(R * sin(ac) * da * .5 - .2, CH * .5 - .22);
  id = vec2(i, j);
}
// how far a drawer has slid out (the wave's crest throws it far, then it settles), and the flash of the wave going over it
float slid(vec2 id, float ac, float side, out float fl) {
  float h = hash(id * vec2(1., 7.) + side * 3.1 + 5.3), k = clamp((uA.x - ac) / .24, 0., 1.), u = k - 1.;
  fl = uA.x > 0. ? exp(-pow((uA.x - ac - .07) / .07, 2.)) : 0.;
  if (k <= 0.) return h < .035 ? .5 : 0.;
  float crest = exp(-pow((uA.x - ac - .17) / .13, 2.)) * smoothstep(.5, .8, uA.x) * (2.2 + 4.3 * fract(h * 7.3));
  return (1. + 2.7 * u * u * u + 1.7 * u * u) * (.7 + 2.3 * h * h) + crest;
}
// materials: 1 cabinet, 2 drawer front, 3 the drawer's body, 6 plate ring, 7 plate face, 8 gilt jamb, 9 key, 10 jewel,
// 12 sand, 13 observatory
void put(inout float d, inout float m, float dd, float mm) { if (dd < d) { d = dd; m = mm; } }
void dome(vec3 p, inout float d, inout float m) {
  vec3 q = halfFrame(p); float r = length(q), w = R - r, dd = w, mm = 1., reach = uA.x > .5 ? 10.8 : 4.4;
  if (w > reach) dd = w - reach + .4;
  else {
    vec3 lc; vec2 hs, id; float ac, fl; cell(q, r, lc, hs, id, ac);
    if (ac > A0) {
      float s = slid(id, ac, p.x < 0. ? -1. : 1., fl);
      dd = max(w, -box(lc - vec3(0, 0, -.3), vec3(hs + .06, .4), 0.));                     // the socket it lives in
      if (s > .03) {
        put(dd, mm, box(lc - vec3(0, 0, s), vec3(hs, .14), .05), 2.);
        put(dd, mm, box(lc - vec3(0, -hs.y * .1, s * .5 - .15), vec3(hs.x * .8, hs.y * .62, s * .5 + .12), .03), 3.);
      } else put(dd, mm, box(lc - vec3(0, 0, -.05), vec3(hs, .11), .05), 2.);
      dd = min(dd, max(min(hs.x + .2 - abs(lc.x), CH * .5 - abs(lc.y)), 0.) + .22);            // never past a neighbour
    }
    float ky = dot(q, KD); vec3 rr = q - KD * ky; float rad = length(rr), along = ky - (R - .7);
    if (rad < 8.) {
      float an = atan(rr.x, dot(rr, BU)) + uB.x;
      put(dd, mm, max(rad - 5.2 - .55 * step(.5, fract(an * 20. / (2. * PI))), abs(along) - .4) - .04, 6.);
      put(dd, mm, max(rad - 3.9, abs(along + .28) - .4), 7.);
    }
  }
  if (uA.y > 0.) { dd = max(dd, r - R - 1.1); put(dd, mm, max(q.x - .7, abs(r - R - .2) - .95), 8.); dd = max(dd, -q.x); }
  put(d, m, dd, mm);
}
// the key is cut, not turned: flat faces and chamfers, so that it takes flat tones and an inked edge
float plate(vec2 q, float w, float h, float c) { vec2 a = abs(q); return max(max(a.x - w, a.y - h), (a.x + a.y - w - h + c) * .7071); }
float oct(vec2 q, float r) { vec2 a = abs(q); return max(max(a.x, a.y), (a.x + a.y) * .7071) - r; }
float loop_(vec3 l, vec2 c, float a) { return plate(vec2(length(l.xy - c) - a, l.z), .62, .52, .36); }
// a point in the key's own frame: across the bow, along the shaft, through
vec3 keyLocal(vec3 p) {
  vec3 A = uD.xyz, o = p - uC.xyz, Y = normalize(vec3(0, 0, 1) - A * A.z), l = vec3(dot(o, cross(A, Y)), dot(o, A), dot(o, Y));
  float c = cos(uD.w), s = sin(uD.w); l.xz = vec2(c * l.x + s * l.z, -s * l.x + c * l.z);
  return l;
}
void tower(vec3 p, inout float d, inout float m) {
  vec3 A = uD.xyz, o = p - uC.xyz;
  float bs = length(o - A * KL * .5) - (KL * .5 + 5.6);
  if (bs > .6) { d = min(d, bs); return; }
  vec3 l = keyLocal(p);
  float k = loop_(l, vec2(0, -3.3), 1.9);                                                      // the bow: three loops round a jewel
  k = min(k, loop_(l, vec2(2.5, 0), 1.7)); k = min(k, loop_(l, vec2(-2.5, 0), 1.7));
  k = min(k, plate(vec2(length(l.xy - vec2(0, .2)), l.z), 1.65, .5, .3));
  k = min(k, max(oct(l.xz, .9 - .2 * clamp(l.y / KL, 0., 1.)), abs(l.y - (KL + 1.) * .5) - (KL - 1.) * .5));
  vec4 cl = vec4(2.4, 4., KL - 9.4, KL - 2.4);
  for (int i = 0; i < 4; i++) k = min(k, plate(vec2(oct(l.xz, 0.), l.y - cl[i]), 1.4 - .07 * float(i), .34, .26));
  float bit = box(l - vec3(2.3, KL - 5.8, 0), vec3(2.1, 2.5, .36), .1);                          // the flag and its teeth
  bit = max(bit, -box(l - vec3(2.0, KL - 5.8, 0), vec3(.42, 1.4, 1.), 0.));
  bit = max(bit, -box(l - vec3(4.5, KL - 4.8, 0), vec3(1.3, .38, 1.), 0.));
  bit = max(bit, -box(l - vec3(4.5, KL - 6.9, 0), vec3(.9, .38, 1.), 0.));
  put(d, m, min(k, bit), 9.);
  vec3 g = abs(l - vec3(0, .2, 0));
  put(d, m, (g.x + g.y + g.z * 1.5 - 1.75) * .5, 10.);
}
// crescent dunes: a long face to the wind, a short steep one behind; flat under the lens. x the height, y where on the dune
vec2 dune(vec2 x) {
  float near = smoothstep(5., 17., length(x - vec2(0, 9)));
  float f = fract(-dot(x, vec2(.36, .93)) * .083 + 1.5 * noise(x * .05 + vec2(3.1, 1.7)) + .35 * noise(x * .12));
  float c = f < .76 ? pow(f / .76, 1.6) : (1. - f) / .24;
  return vec2(near * (c * (1.3 + 2.4 * noise(x * .045 + 8.)) - 1.) - .1, f);
}
void house(vec3 p, vec3 o, float s, inout float d, inout float m) {
  vec3 q = (p - o) / s;
  float b = length(q - vec3(-1, 4, 0)) - 7.5;
  if (b > .5) { d = min(d, b * s); return; }
  float k = cyl(q - vec3(0, 1.2, 0), 3., 1.8);
  k = min(k, max(length(q - vec3(0, 2.9, 0)) - 2.9, 3. - q.y));
  k = min(k, cyl(q - vec3(0, 3.02, 0), 3.2, .14));
  k = min(k, cyl(q - vec3(-4.2, 2.8, -.5), .85, 3.8));
  k = min(k, max(length(q.xz - vec2(-4.2, -.5)) - (8.9 - q.y) * .52, abs(q.y - 7.7) - 1.1) * .8);
  k = min(k, capsule(q, vec3(-.4, 4.6, .9), vec3(-2.6, 6.9, 2.4), .48));                        // the great glass
  put(d, m, k * s, 13.);
}
const vec3 HA = vec3(14.5, -.4, -19.), HB = vec3(-19., .2, -21.);
float scene(vec3 p, out float m) {
  if (dot(p, p) > (R + 13.) * (R + 13.) && p.y > 3.5) { m = 12.; return 1e3; }
  float d = p.y > 4. ? p.y - 3.5 : (p.y - dune(p.xz).x) * .45; m = 12.;
  house(p, HA, 1., d, m);
  house(p, HB, .75, d, m);
  if (uB.w > 0.) tower(p, d, m);
  dome(p, d, m);
  return d;
}
float map(vec3 p) { float m; return scene(p, m); }
vec3 tone(float l, vec3 a, vec3 b, vec3 c) { return l > .42 ? a : l > -.08 ? b : c; }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float m; scene(p, m);
  vec3 q = halfFrame(p), LK = normalize(KD * (R - 11.) - p), L1 = vec3(-.55, .45, .7);
  float wob = .3 * (noise(p.xy * 3.1 + p.z * 2.3) - .5), lk = dot(n, LK) + wob, graze = 1. + dot(n, rd);
  float rim = step(.6, graze + wob * .5), ink = 1. - .72 * smoothstep(20., 60., t);
  vec2 sp = vUv * vec2(1280, 720);
  float hatch = step(fract((sp.x + sp.y + 3. * noise(sp * .05)) / 9.), .3);                      // brush hatching, in sheet px
  vec3 c = vec3(0);
  if (m < 3.5) {                                                                               // the cabinet and its drawers
    vec3 lc; vec2 hs, id; float ac, fl; float side = p.x < 0. ? -1. : 1.;
    cell(q, length(q), lc, hs, id, ac);
    float s = slid(id, ac, side, fl), op = clamp(s * 2.2, 0., 1.), h = hash(id + 17. + side);
    float e = min(hs.x - abs(lc.x), hs.y - abs(lc.y)), spent = smoothstep(.22, .62, uA.x - ac);
    if (m < 1.5) {
      float rail = step(CH * .5 - .12, abs(lc.y));
      c = mix(vec3(.004, .028, .022), mix(vec3(.17, .105, .02), vec3(.6, .34, .06), op), rail);
      float ring5 = step(abs(lc.y + CH * .5 - .03), .18) * step(mod(id.x, 4.), .5);
      float turn = atan(q.x, dot(q, BU)), rib = abs(fract(turn * 6. / PI + .5) - .5) * PI / 6. * R * sin(ac);
      if (rib < .22 || ring5 > 0.) c = mix(vec3(.3, .19, .035), vec3(.95, .6, .12), op);
      if (rib < .07) c = mix(vec3(.55, .38, .08), vec3(1.4, 1., .36), op);
      float round_ = max(abs(lc.x) - hs.x, abs(lc.y) - hs.y);
      c = mix(c, mix(vec3(1.35, .72, .1), vec3(.8, .26, .03), spent), op * step(round_, .1 + .1 * noise(lc.xy * 4. + uT * 3.)));
      c *= mix(vec3(1), vec3(.5, .42, .38), spent);
      if (lc.z < -.04) c = mix(vec3(.001, .012, .01), mix(vec3(1., .46, .05), vec3(2.1, 1.35, .42), step(-.1, lc.y)) * mix(1., .38, spent), op);
    } else if (m < 2.5) {
      vec2 k = (lc.xy - vec2(0, .04)) / 1.4;
      float lock = length(k), key_ = step(length(k - vec2(0, .05)), .085) + step(abs(k.x), .045) * step(-.17, k.y) * step(k.y, .05);
      vec3 shut = lc.y + lc.x * .22 > 0. ? vec3(.014, .105, .07) : vec3(.007, .06, .044);
      shut *= .8 + .45 * hash(id + 4. + side);
      if (e < .14 || e > .28 && e < .34) shut = e < .14 ? vec3(.36, .23, .045) : vec3(.2, .13, .03);
      if (lock < .22) shut = vec3(.52, .35, .08);
      vec3 gold = tone(lk * .5 + .5 * sign(.18 - lc.y * .2 - lc.x * .14), vec3(1.08, .83, .32), vec3(.86, .56, .12), vec3(.5, .27, .05));
      if (h < .4 && e > .28) gold = lc.y + lc.x * .22 > 0. ? vec3(.05, .46, .3) : vec3(.02, .28, .19);
      if (e < .14) gold = lc.y > 0. ? vec3(1.45, 1.12, .5) : vec3(.62, .36, .07);
      if (e > .28 && e < .34) gold = vec3(1.2, .92, .4);
      if (lock < .3) gold = lock < .2 ? vec3(1.25, .98, .46) : vec3(.34, .18, .03);
      c = mix(shut, gold, op);
      if (key_ > 0. && lock < .2) c = vec3(.04, .03, .02);
      c *= mix(vec3(1), vec3(.34, .25, .22), spent * op);                                         // behind the wave it settles deep
      c *= mix(1., .55, (1. - op) * smoothstep(.45, 1.5, ac));                                    // far from the lamp, night
      c = mix(c, vec3(1.75, 1.3, .48), fl * (.45 + .35 * step(.6, uA.x)));
      if (op > .5 && (e < .14 || abs(lock - .26) < .045)) c *= mix(1., .52, fl);
      if (op > .5 && key_ > 0. && lock < .2) c = vec3(.2, .09, .015);
    } else {                                                                                  // its body: the light stands at its root
      float k = clamp(lc.z / max(s, .1), 0., 1.) + .1 * sin(lc.x * 7. + h * 20.);
      c = tone(lk, vec3(.92, .6, .13), vec3(.55, .28, .045), vec3(.23, .095, .022));
      if (hatch > 0. && lk < -.08) c *= .55;
      if (fract(lc.z / 1.5) < .1) c *= vec3(.3, .24, .2);                                          // brass straps
      if (k < .24) c = vec3(2.6, 2., .85); else if (k < .42) c = vec3(1.7, .85, .12);
      c = mix(c, vec3(2.2, 1.6, .6), fl * .6);
      c *= mix(vec3(1), vec3(.55, .36, .26), spent);
    }
    c = mix(c, vec3(2.8, 1.25, .45), uA.z * step(q.x, .1 + .5 * uA.z + .14 * noise(vec2(q.y * 2. - uT * 9., q.z))));   // the seam, before it parts
  } else if (m < 7.5) {
    float ky = dot(q, KD); vec3 rr = q - KD * ky; vec2 k = vec2(rr.x * (p.x < 0. ? -1. : 1.), dot(rr, BU)); float rad = length(k);
    if (m < 6.5) {
      c = tone(lk, vec3(1.02, .78, .3), vec3(.74, .48, .1), vec3(.38, .22, .04));
      float a = atan(k.x, k.y) + uB.x, gem = length(vec2((fract(a * 12. / (2. * PI)) - .5) * rad * .52, rad - 4.55));
      if (gem < .34) c = gem < .12 && k.x < 0. ? vec3(.8, 1.9, 1.3) : vec3(.04, .66, .38);
      if (abs(rad - 4.02) < .09 || abs(rad - 5.02) < .06) c = vec3(.2, .1, .02);
    } else {
      c = tone(lk, vec3(.07, .42, .28), vec3(.035, .26, .175), vec3(.012, .12, .085));
      if (abs(rad - 3.45) < .07 || abs(rad - 2.95) < .035) c = vec3(.95, .68, .2);
      float a = atan(k.x, k.y) + uB.x * .6; if (rad > 2.95 && rad < 3.45 && abs(fract(a * 36. / (2. * PI)) - .5) < .09) c = vec3(.7, .46, .1);
      float way = min(length(k - vec2(0, .55)) - 1.05, max(abs(k.x) - mix(.95, .45, clamp((k.y + 2.4) / 2.6, 0., 1.)), max(k.y - .5, -2.45 - k.y)));
      if (way < .22) c = vec3(1.1, .82, .32);
      if (way < 0.) c = mix(vec3(.004, .012, .009), vec3(2.4, 1.5, .45), clamp(uB.y * smoothstep(0., -.9, way) * (.7 + .6 * noise(k * 2. + uT * 6.)), 0., 1.));
    }
  } else if (m < 8.5) {
    c = tone(lk, vec3(.72, .42, .1), vec3(.45, .22, .04), vec3(.17, .07, .02));
    float notch = fract(atan(q.y, q.z) * R / 2.3);
    if (notch < .12) c *= vec3(.3, .2, .2);
    else if (notch < .2) c += vec3(.5, .3, .08);
    if (q.x < .14 || rim > 0.) c = vec3(2.3, .92, .26);
  } else if (m < 10.5) {
    float lf = dot(n, L1) + wob * .4;
    if (m < 9.5) {
      vec3 l = keyLocal(p);
      c = lf > .55 ? vec3(.95, .7, .22) : lf > .05 ? vec3(.72, .42, .065) : lf > -.45 ? vec3(.38, .175, .028) : vec3(.17, .07, .015);
      if (lf < .05 && hatch > 0.) c *= .58;
      if (rim > 0.) c = vec3(1.1, .74, .22);
      if (l.y < 1.9) {                                                                          // engraved round each loop
        float cut = min(abs(length(l.xy - vec2(0, -3.3)) - 1.9), min(abs(length(l.xy - vec2(2.5, 0)) - 1.7), abs(length(l.xy - vec2(-2.5, 0)) - 1.7)));
        if (cut < .1) c *= vec3(.34, .26, .22); else if (cut < .2 && lf > .05) c = vec3(1.25, 1., .44);
      } else {
        if (abs(atan(l.x, l.z) + .55) < .13 && length(l.xz) < 1.) c = vec3(1.4, 1.12, .48);        // one painted stripe down the shaft
        if (fract(l.y * .8) < .06) c *= vec3(.5, .4, .35);
        vec2 w = vec2(l.x, mod(l.y - 5.6, 3.2) - 1.6); float arch = max(abs(w.x) - .28, max(-w.y - .55, length(vec2(w.x, max(w.y - .2, 0.))) - .28));
        if (l.y > 5.6 && l.y < 12. && l.z > 0. && arch < .12) c = arch < 0. ? vec3(1.7, 1.2, .38) : vec3(.13, .05, .01);
      }
      ink = 1.;
    } else { c = tone(lf, vec3(.1, .98, .56), vec3(.02, .55, .3), vec3(.01, .2, .12)); if (lf > .7) c = vec3(1.6, 2.4, 1.9); }
  } else if (m < 12.5) {
    float far = smoothstep(16., 46., t); vec2 du = dune(p.xz); float f = du.y, relief = step(.3, smoothstep(5., 17., length(p.xz - vec2(0, 9)))), slip = step(.76, f) * relief, lip = step(abs(f - .752), .014 + .008 * far) * relief;
    float rip = fract(p.x * .22 + p.z * 1.5 + .7 * noise(p.xz * .4)), stroke = step(.83, rip) * (1. - slip) * (1. - far) * step(.56, noise(p.xz * vec2(.85, .5)));
    c = slip > 0. ? vec3(.035, .048, .028) : relief < .5 ? vec3(.175, .16, .062) : f > .56 ? vec3(.31, .265, .085) : f > .26 ? vec3(.185, .17, .064) : vec3(.095, .105, .048);
    if (slip < .5 && hash(floor(p.xz * 14.)) > .88) c = mix(c * 1.75 + vec3(.05, .02, 0.), c, far);                  // grain
    if (stroke > 0.) c *= .68;
    if (lip > 0.) c = vec3(.62, .46, .11);
    float fp = length(p.xz - vec2(0, -19.));
    c = mix(c, c * 1.6 + vec3(.2, .11, .01), uB.y * step(fp + 3. * noise(p.xz * .5), 10.));
    float blaze = smoothstep(.7, 1.3, uA.x) * (1. - uB.z);                                      // the lit vault lies on the sand in broken gold
    if (blaze > 0. && slip < .5) { if (stroke > 0.) c = mix(c, vec3(1.05, .68, .13), blaze); if (f > .66 && noise(p.xz * vec2(1.4, 2.6)) > .62) c = mix(c, vec3(.55, .36, .07), blaze); }
    vec2 g = floor(p.xz * 3.2); if (hash(g) > .975 && length(fract(p.xz * 3.2) - .5) < .24) c += vec3(.8, .55, .14) * (1. - far);
    if (uB.z > 0.) {
      vec3 warm = slip > 0. ? vec3(.12, .012, .085) : f > .56 ? vec3(1.05, .36, .065) : f > .34 ? vec3(.6, .12, .065) : f > .14 ? vec3(.34, .05, .085) : vec3(.19, .025, .095);
      float rr = fract(p.z * .8 + p.x * .11 + 1.1 * noise(p.xz * vec2(.22, .4)));                     // wind ripples, raked by the low sun
      if (rr < .34 && noise(p.xz * .23 + 5.) > .34) warm = mix(warm, warm * vec3(.55, .3, .85), 1. - far);
      else if (rr < .4) warm = mix(warm, warm * vec3(1.5, 1.7, 1.2), 1. - far);
      for (int i = 0; i < 2; i++) {                                                             // long shadows thrown toward the lens
        vec3 o = i == 0 ? HA : HB; float z = p.z - o.z, x = abs(p.x - o.x - z * (i == 0 ? .1 : -.1));
        if (z > 0. && z < 30. && x < (i == 0 ? 3.6 : 2.7) * (1. - z / 34.) + .5 * noise(p.xz * .8)) warm = vec3(.13, .014, .09);
      }
      float lane = abs(p.x) - (1.2 + .09 * (p.z + 34.));
      if (lane < 0. && slip < .5 && fract(p.z * .9 + .25 * noise(p.xz)) < .2 && noise(p.xz * vec2(1.7, .9)) > .42 - lane * .12) warm = vec3(2.2, 1.15, .32);   // the sun's road
      if (lip > 0.) warm = vec3(2.1, 1.05, .28);
      c = mix(c, warm, uB.z);
    }
    ink *= .5;
  } else {
    c = tone(dot(n, L1) + wob, vec3(.05, .29, .19), vec3(.022, .15, .1), vec3(.008, .07, .052));
    vec3 o = p.x > 0. ? HA : HB; float s = p.x > 0. ? 1. : .75; vec3 k = (p - o) / s;
    if (k.y > 2.85 && k.y < 3.2 || k.y > 6.5 && n.y > .2) c = lk > -.2 ? vec3(.95, .66, .18) : vec3(.4, .23, .05);
    float a = atan(k.x, k.z);
    if (k.y > .5 && k.y < 2.3 && abs(fract(a * 2.6) - .5) < .17 && length(k.xz) < 3.3 && abs(k.y - 1.7) + abs(fract(a * 2.6) - .5) * 2. < .9) c = vec3(1.7, 1.15, .34);
    if (k.x < -3. && abs(fract(k.y * .55) - .5) < .14 && abs(atan(k.x + 4.2, k.z + .5) - .7) < .3) c = vec3(1.7, 1.15, .34);
    if (k.y > 3.2 && abs(fract(a * 1.9) - .5) < .035) c = vec3(.55, .36, .08);
    if (rim > 0.) c = mix(vec3(.75, .52, .13), vec3(2.1, .8, .2), uB.z);
    if (uB.z > 0.) c = mix(c, c.g * vec3(.7, .08, .25) + c.r * vec3(.55, .2, .08), uB.z * .85);
  }
  c += vec3(.5, .27, .05) * exp(-pow(length(p - KD * (R - 3.)) / 9., 2.)) * uB.y * (m < 7.5 ? .45 : .2);
  if (uB.z > 0. && (m < 7.5)) {                                                                 // the drawers by the seam catch the dawn
    float g = exp(-max(q.x, 0.) / 6.);
    c = mix(c, c * vec3(.55, .24, .4) + vec3(.06, .006, .055), uB.z * (1. - g));
    c = mix(c, c * vec3(1.35, .6, .45) + vec3(.46, .08, .035), uB.z * step(.3, g));
    c = mix(c, vec3(2.3, .9, .26), uB.z * step(q.x, .6 + .5 * noise(q.yz * 1.6)));
  }
  return vec4(c, ink);
}
vec3 dawnSky(vec3 rd) {
  vec3 sun = normalize(vec3(0., mix(-.035, .175, uC.w), -.99));
  float el = rd.y, az = atan(rd.x, -rd.z), ang = acos(clamp(dot(rd, sun), -1., 1.));
  vec3 c = mix(vec3(.2, .035, .16), vec3(.78, .1, .1), smoothstep(.9, .45, el));
  c = mix(c, vec3(1.15, .4, .08), smoothstep(.52, .22, el));
  c = mix(c, vec3(1.5, 1., .4), smoothstep(.23, .05, el));
  float a = atan(rd.y - sun.y, rd.x);
  c += vec3(.55, .24, .05) * step(.35, sin(a * 24. + uT * .5) * .5 + sin(a * 11. - uT * .7) * .5) * exp(-ang * 1.3);
  float cl = fbm9(vec2(az * 2.6 - uT * .06, el * 17.)), up = fbm9(vec2(az * 2.6 - uT * .06, (el + .009) * 17.)), band = smoothstep(.54, .556, cl) * step(.07, el);
  c = mix(c, mix(vec3(.24, .025, .13), vec3(.82, .16, .09), smoothstep(.5, .14, el)), band);
  c += vec3(1.5, .76, .18) * max(0., step(.548, cl) - step(.548, up)) * step(.07, el) * .8;
  c = mix(c, vec3(2.5, 2.05, 1.15), smoothstep(.1, .095, ang)) + vec3(1., .5, .09) * exp(-ang * 7.);
  return c;
}
vec4 air(vec3 rd, float t) {
  if (t > 1e4) return vec4(dawnSky(rd), 1);
  float fa = smoothstep(28., 76., t) * .42; vec3 g = vec3(0), fog = mix(vec3(.002, .032, .028), vec3(.24, .04, .07), uB.z * .7);
  fa *= 1. - .5 * uB.z;
  vec3 lamp = KD * (R - 2.) - uEye; float dist = length(lamp - rd * clamp(dot(lamp, rd), 0., t));
  g += vec3(1., .56, .13) * exp(-dist * dist / 18.) * uB.y * .34;
  if (uA.y > 0.) {                                                                              // the dawn standing in the air
    float sum = 0., dt = min(t, 48.) / 22., s = dt * hash(gl_FragCoord.xy);
    for (int i = 0; i < 22; i++, s += dt) {
      vec3 x = uEye + rd * s; float yh = x.y - (x.z + R) * -.14, gw = (R + sqrt(max(R * R - yh * yh, 0.))) * sin(uA.y) * .8;
      sum += smoothstep(1.4, -1.4, abs(x.x) - gw) * step(dune(x.xz).x, x.y) * (.15 + .85 * smoothstep(.42, .66, noise(vec2(x.x * .6, (x.y + x.z * .14) * .5))));
    }
    g += vec3(1.2, .3, .08) * sum * dt * .0055 * uB.z * (.45 + .9 * pow(max(dot(rd, SUN), 0.), 3.));
  }
  float a = max(fa, .02);
  return vec4((fog * fa + g) / a, a);
}
`;
export const load = (F) => space(F, "HVAULT", VAULT);

// ---- the timing ----------------------------------------------------------------------------------------------------------------
export const SEAT = 13.33, HIT = 14.0;
// the three turns of the key: two clicks on the heartbeats, then home on the impact
export const turns = (t) => [outBack(ramp(13.5, 13.6, t)), outBack(ramp(13.75, 13.85, t)), outBack(ramp(13.92, 14.02, t))];
// the wave, in radians from the keyhole: a ripple as the key seats, a ring for each click, then the whole sky
export const wave = (t) => {
  if (t < SEAT) return 0;
  if (t < HIT + 2 / 24 - 1e-4) return 0.2 * outCubic(ramp(SEAT, SEAT + 0.14, t)) + 0.12 * outCubic(ramp(13.5, 13.66, t)) + 0.11 * outCubic(ramp(13.75, 13.92, t));
  const u = ramp(HIT + 0.07, 14.74, t);
  return 0.74 + 2.35 * (0.6 * u + 0.4 * u * u);
};
export const split = (t) => 0.38 * (1 - (1 - ramp(14.575, 15.3, t)) ** 3.2);
export const dawn = (t) => smooth(14.55, 14.68, t);

// ---- the camera: a monotone cubic through its keys, so it never overshoots or stalls between them
// [t, eye x y z, to x y z, fov, roll]
const BEFORE = [
  [12.5, 2.6, 1.2, 11.0, 0.3, 7.6, -20, 62, 0.11],
  [12.86, 1.4, 1.3, 10.0, -2.2, 7.8, -21, 62, 0.06],
  [13.3, -0.9, 1.9, 7.6, -7.0, 8.2, -25, 56, -0.04],
  [13.52, -1.3, 2.2, 6.2, -6.6, 8.2, -25, 44, -0.06],
  [14.0, -1.6, 2.6, 4.0, -6.2, 8.7, -25, 36, -0.1],
];
const AFTER = [
  [14.083, 20.5, 1.2, 8.0, 15.0, 19.0, -19, 86, 0.46],
  [14.45, 12.0, 1.4, 13.0, -2.0, 32.0, -4, 102, -0.1],
  [14.64, 0.5, 2.0, 13.0, 0.0, 11.0, -25, 80, 0.0],
  [14.9, 0.0, 2.3, 9.0, -3.0, 8.5, -28, 70, 0.0],
  [15.2, -0.3, 2.8, 2.0, -9.5, 8.0, -29, 60, -0.06],
];
export function spline(K, t, j) {
  const n = K.length, slope = (i) => (K[i + 1][j] - K[i][j]) / (K[i + 1][0] - K[i][0]);
  const m = (i) => { if (i === 0) return slope(0); if (i === n - 1) return slope(n - 2) * 0.5; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (i < n - 2 && t >= K[i + 1][0]) i++;
  const h = K[i + 1][0] - K[i][0], u = Math.min(1, Math.max(0, (t - K[i][0]) / h)), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * K[i][j] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * K[i + 1][j] + (u3 - u2) * h * m(i + 1);
}
export function view(t) {
  const K = t < HIT + 2 / 24 - 1e-4 ? BEFORE : AFTER, v = (j) => spline(K, t, j);
  const knock = [13.5, 13.75, 13.92].reduce((k, c) => k + (t >= c && t < HIT ? Math.exp(-(t - c) / 0.09) : 0), 0);
  return { eye: [v(1), v(2), v(3)], to: [v(4), v(5), v(6)], fov: v(7) * (1 - 0.09 * knock), roll: v(8) - 0.035 * knock };
}
const unit = (a) => a.map((v) => v / Math.hypot(...a));
// the key: it hangs huge by the lens, draws back, and is shot up the sky into its lock, then turns there three times
const FROM = [10.6, 2.7, -8.6], LEAN = [-0.43, 0.87, -0.24];
export function keyPose(t) {
  const [c1, c2, c3] = turns(t), u = ramp(12.86, SEAT, t) ** 2.2, up = outBack(ramp(12.42, 12.84, t));
  const m = smooth(0.1, 0.9, u);
  return {
    bow: BOW.map((b, i) => mix(FROM[i] - (i === 1 ? 5.5 * (1 - up) : 0), b, u) + (i === 1 ? 2.2 * Math.sin(Math.PI * u) : 0)),
    axis: unit(AXIS.map((a, i) => mix(LEAN[i], a, m))),
    spin: -0.62 * u - 0.1 * (1 - u) - 1.5 * (1 - up) + 0.45 * c1 + 0.5 * c2 + 0.6 * c3, on: t < 14.5, turn: 0.25 * (c1 + c2) + 0.6 * c3,
  };
}
export function paint(F, t, v) {
  const k = keyPose(t), [c1, c2, c3] = turns(t);
  const lamp = (0.15 * smooth(SEAT - 0.02, SEAT + 0.06, t) + 0.18 + 0.2 * c1 + 0.22 * c2 + 0.4 * c3) * (1 - 0.6 * ramp(14.2, 14.7, t)) * smooth(12.6, 12.9, t);
  march(F, "HVAULT", v, {
    t, ink: 1.7,
    a: [wave(t), split(t), smooth(14.44, 14.62, t) * (1 - smooth(14.66, 14.8, t)), 0],
    b: [k.turn, lamp, dawn(t), k.on ? 1 : 0], c: [...k.bow, smooth(14.55, 15.35, t)], d: [...k.axis, k.spin],
  });
}

// The Armoury King's world in metres: he stands at the origin on the ridge, the enemy is toward +z, his rack behind him toward -z.
// The sky, the plain, the split and the army are full-frame shaders under a free camera (a view as in space.js). Everything drawn
// on them is in armoury-king-set-2.js (standards, rack, field, strike) and -set-3.js (runners, iron cage, broken blades).
import { NOISE, glsl } from "../gl.js";
import { basis } from "../space.js";
import { mix } from "../painter.js";
import { clamp, smooth, twos } from "../fx.js";

export * from "./armoury-king-set-2.js";
export * from "./armoury-king-set-3.js";

const RAYS = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform vec3 uEye, uRight, uUp, uFwd; uniform float uLens, uT; uniform vec2 uJolt;
${NOISE}
vec2 sheet() { return vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt; }
vec3 ray() { vec2 s = sheet(); return normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.); }
`;

const SKY = RAYS + glsl`
uniform vec4 uFire;    // azimuth, elevation, strength of the burning heart of the sky
uniform vec4 uTear;    // how wide, how far up it has run (radians from ahead, over the top), dawn 0..1, strike 0/1
uniform vec4 uSplit;   // the line in the ground: from z, to z, half width in metres, heat

vec3 dusk(vec3 d, float h, float az) {
  float fa = atan(sin(az - uFire.x), cos(az - uFire.x));
  vec2 f = vec2(fa, h - uFire.y);
  float r = length(f * vec2(1.5, 3.2)), glow = exp(-r * r) * uFire.z;
  vec3 c = mix(vec3(.19, .012, .03), vec3(.016, .002, .011), smoothstep(.02, .42, h));
  c = mix(c, vec3(.6, .046, .032), glow);
  c += vec3(.58, .085, .018) * exp(-h * 15.) * (.4 + .6 * smoothstep(1.9, .1, abs(fa)));
  float a = atan(f.y, f.x);
  c += vec3(.5, .09, .02) * smoothstep(.5, .82, noise(vec2(a * 15., 3.)) * .65 + noise(vec2(a * 43., 9.)) * .35) * exp(-r * r * .55) * .34;
  vec2 q = d.xz / (h + .17) * 1.25;
  vec2 w = vec2(fbm(q * .8 + uT * .012), fbm(q * .8 + 5.2));
  float n = fbm9(q * vec2(1., 1.5) + 1.7 * w - vec2(uT * .02, 0.)), below = fbm9(q * 1.07 * vec2(1., 1.5) + 1.7 * w - vec2(uT * .02, 0.));
  float bank = smoothstep(.49, .6, n);                              // torn cloud, black, its underside lit by the fire
  c = mix(c, vec3(.03, .004, .014), bank * (.9 - .55 * glow) * smoothstep(.0, .06, h));
  c += vec3(.9, .15, .03) * clamp((n - below) * 6., 0., 1.) * bank * (.1 + glow);
  c += vec3(.95, .26, .035) * exp(-dot(f * vec2(3.2, 7.), f * vec2(3.2, 7.)));
  for (int i = 0; i < 6; i++) {                                     // columns of smoke from the far field
    float fi = float(i), azi = -1.25 + .5 * fi + .3 * hash(vec2(fi, 2.)) + (i > 2 ? .25 : -.25);
    float x = atan(sin(az - azi), cos(az - azi)) - h * h * .9 + .09 * (fbm(vec2(h * 18. + fi * 7. - uT * .3, fi)) - .5);
    float wd = .008 + .11 * h;
    float body = smoothstep(wd, wd * .2, abs(x) + .05 * (fbm(vec2(x, h) * 34. + fi) - .5)) * smoothstep(.42, .04, h);
    c = mix(c, vec3(.05, .006, .016), body * .8);
  }
  return c;
}

vec3 dawn(vec3 d, float h, float az) {
  vec3 c = mix(vec3(.93, .74, .52), vec3(.82, .55, .55), smoothstep(0., .13, h));
  c = mix(c, vec3(.55, .58, .73), smoothstep(.09, .34, h));
  c = mix(c, vec3(.25, .31, .5), smoothstep(.3, .9, h));
  vec2 q = d.xz / (h + .13) * vec2(.8, 2.1) + vec2(uT * .015, 3.);
  float n = fbm9(q + 1.2 * fbm(q * .6)), bank = smoothstep(.53, .64, n);
  c = mix(c, vec3(.47, .37, .52), bank * .75);
  c += vec3(.34, .2, .07) * clamp((n - fbm9(q * 1.05 + 1.2 * fbm(q * .63))) * 7., 0., 1.) * bank;
  float fa = atan(sin(az - uFire.x), cos(az - uFire.x));
  vec2 s = vec2(fa, h - .05); float L = length(s * vec2(1., 1.5)), a = atan(s.y, s.x);
  c += vec3(.22, .15, .07) * smoothstep(.45, .8, noise(vec2(a * 13., 1.)) * .6 + noise(vec2(a * 37., 5.)) * .4) * exp(-L * 2.4);
  c += vec3(.3, .2, .1) * exp(-L * L * 30.);
  return c;
}

void main() {
  vec3 d = ray(); vec2 s = sheet();
  float az = atan(d.x, d.z), h = max(d.y, 0.), dn = uTear.z;
  vec3 col;
  float el = atan(d.y, d.z);
  float jag = (fbm(vec2(el * 8., 2.)) - .5) * .08 + (abs(fract(el * 11.) - .5) - .25) * .03 + (noise(vec2(el * 47., 7.)) - .5) * .016;
  float x = asin(clamp(d.x, -1., 1.)) - jag * (1. - .6 * dn) * mix(1., smoothstep(0., .22, el), uTear.w);
  float reach = smoothstep(uTear.y, uTear.y - mix(.3, .1, uTear.w), el);
  float wid = uTear.x * reach * (.024 + .14 * smoothstep(0., .8, el) * (1. - .45 * smoothstep(1.7, 3., el))) * (.55 + 1.1 * fbm(vec2(el * 4.6, 9.))) + dn * dn * 1.5;
  if (uTear.w > 0.) wid = uTear.x * reach * max(el, 0.) * (.8 + .4 * fbm(vec2(el * 9., 9.))) + .0007 * step(.001, uTear.x) * reach;
  float dd = abs(x) - wid, on = step(.0005, wid), aa = 1.2 / (360. * uLens);
  if (dd < 0. && on > 0.) {
    col = dawn(d, h, az);
    col += vec3(.45, .32, .2) * exp(dd * 70.) * (1. - dn);
  } else {
    col = dusk(d, h, az);
    float open = on * (1. - smoothstep(.6, 1., dn));
    // the edge of the sky where it has parted: a hot line, the curled red flap, its shadow
    col = mix(col, vec3(.02, .002, .008), open * smoothstep(.015, .022, dd) * smoothstep(.075, .022, dd + .03 * (noise(vec2(el * 30., x * 40.)) - .5)) * .8);
    col += open * reach * (vec3(1.5, 1., .6) * smoothstep(.007 + aa, .004, dd) + vec3(.75, .2, .07) * smoothstep(.019, .012, dd) + vec3(.4, .2, .1) * exp(-dd * 14.) * min(1., uTear.x));
    col = mix(col, dawn(d, h, az) * .7, dn * dn * .6);
  }
  // a far ridge against it all
  float m = .006 + .028 * fbm(vec2(az * 9., 3.)) + .024 * pow(fbm(vec2(az * 2.6, 9.)), 2.);
  vec3 ridgeC = mix(vec3(.17, .013, .023), vec3(.3, .24, .38), dn);
  col = mix(col, ridgeC, smoothstep(aa, -aa, d.y - m));
  col += mix(vec3(.8, .2, .04), vec3(.5, .35, .2), dn) * exp(-abs(d.y - .002) * 260.) * (.2 + .8 * smoothstep(.35, .7, fbm(vec2(az * 14., 2.))));
  if (d.y < 0.) {
    float t = -uEye.y / d.y; vec3 p = uEye + d * t; vec2 g = p.xz;
    float px = t / (360. * uLens);
    float n = fbm9(g * vec2(.19, .13)), fine = noise(g * 2.3) * smoothstep(60., 6., t);
    vec3 land = mix(vec3(.018, .003, .008), vec3(.1, .013, .018), smoothstep(.42, .6, n));
    land = mix(land, vec3(.007, .001, .004), smoothstep(.55, .72, ridge(g * vec2(.13, .07) + 3.)) * .9);
    land += vec3(.24, .04, .012) * smoothstep(.6, .63, fine) * smoothstep(.7, .66, fine);
    float pool = smoothstep(.645, .665, fbm(g * vec2(.07, .05) + 9.));
    land = mix(land, vec3(.34, .035, .026) * (.6 + .8 * fbm(g * vec2(.1, .6))), pool * smoothstep(8., 30., t));
    land = mix(land, mix(vec3(.16, .13, .22), vec3(.42, .3, .33), smoothstep(.42, .62, n) * .6 + pool * .7), dn);
    col = mix(land, mix(vec3(.25, .022, .026), vec3(.6, .46, .48), dn), 1. - exp(-t / 210.));
    if (uSplit.w > 0.) {
      float along = smoothstep(uSplit.x - .4, uSplit.x + .4, p.z) * smoothstep(uSplit.y, uSplit.y - 7., p.z);
      float jx = ((fbm(vec2(p.z * .16, 4.)) - .5) * 1.5 + (abs(fract(p.z * .37) - .5) - .25) * .7 + (noise(vec2(p.z * 1.9, 1.)) - .5) * .25) * (1. - .93 * uTear.w);
      float cx = p.x - jx * smoothstep(0., 6., p.z - uSplit.x);
      float w = uSplit.z * along * (.55 + .9 * noise(vec2(p.z * .55, 2.)));
      float dc = abs(cx) - w;
      if (along > 0.) {
        col += vec3(1., .46, .14) * exp(-max(dc, 0.) / (.5 + w * 2.)) * uSplit.w * along * .5;
        // side cracks running off it
        float side = abs(p.z - abs(cx) * .9 - 7. * floor((p.z - abs(cx) * .9) / 7. + .5) + (noise(vec2(cx * 3., p.z)) - .5) * .5);
        col = mix(col, vec3(1.3, .5, .12), smoothstep(px * 2.5 + .05, 0., side) * smoothstep(w + 4.5, w, abs(cx)) * along * uSplit.w * .8 * (1. - uTear.w));
        col = mix(col, vec3(.012, .001, .002), smoothstep(px, -px, dc - (.16 + w * .55 + .25 * noise(vec2(p.z * 2.6, cx)))) * along);
        col = mix(col, vec3(1.9, 1.02, .4), smoothstep(px, -px, dc));
        col = mix(col, vec3(2.4, 2.1, 1.6), smoothstep(px, -px, dc + w * .5));
      }
    }
  } else if (uSplit.w > 0.) col += vec3(1., .66, .34) * exp(-abs(d.x) * 34.) * exp(-h * 9.) * uSplit.w * .8 * min(1., uSplit.z * 3.);
  col *= .84 + .24 * fbm(s * vec2(.024, .07));                      // dry brush
  o = vec4(col, 1);
}`;

const ARMY = RAYS + glsl`
uniform vec4 uArmy;    // z of the front rank, charge 0..1, dust, dawn
uniform vec4 uBlast;   // the lane torn through them: half width, back to z, how far the ranks beside it are thrown over
uniform vec4 uWave;    // the strike's front: leaves at, seconds to the horizon, 0, on
float reached(float z) { return uWave.x + uWave.y * clamp((720. - (339. + 5095. / (z + 7.2))) / 376., 0., 1.); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0., 1.)); }
float ell(vec2 p, vec2 r) { return (length(p / r) - 1.) * min(r.x, r.y); }
void put(inout float d, inout float mat, float v, float id) { if (v < d) { d = v; mat = id; } }
// one of them, front on, in metres from between his feet. k: who he is. mat: 0 iron, 1 fur, 2 cloth, 3 bone cloth, 4 steel
float man(vec2 p, vec2 k, float charge, out float mat) {
  mat = 0.;
  float ph = uT * 10.5 + k.y * 6.283, s = sin(ph), bob = abs(cos(ph)) * .11 * charge + .015 * sin(uT * 2. + k.y * 9.) * (1. - charge);
  float d = 1e3;
  for (int i = 0; i < 2; i++) {
    float m = i == 0 ? -1. : 1., lift = max(0., s * m) * .36 * charge;
    vec2 foot = vec2(m * (.17 - .06 * lift), .07 + lift), knee = vec2(m * (.17 + .09 * lift), .46 + lift * .55 + bob);
    put(d, mat, min(seg(p, vec2(m * .12, .82 + bob), knee) - .1, seg(p, knee, foot) - .075), 0.);
    put(d, mat, ell(p - foot, vec2(.13, .08) * (1. + .5 * lift)), 0.);
  }
  vec2 b = p - vec2(0., bob);
  put(d, mat, max(abs(b.x) - (.24 - (b.y - .78) * .35), abs(b.y - .78) - .15), 2.);
  float tw = mix(.2, .33, clamp((b.y - .86) / .52, 0., 1.));
  put(d, mat, max(abs(b.x) - tw, abs(b.y - 1.14) - .28) - .03, 0.);
  put(d, mat, length(vec2(abs(b.x) - .34, b.y - 1.37)) - .14, 0.);
  vec2 h = b - vec2(0., 1.66 - .07 * charge);
  // the seal under the helmet: broad muzzle pads that break the outline, then the dome, brim and crest over it
  put(d, mat, ell(h - vec2(0., -.04), vec2(.18, .16)), 1.);
  put(d, mat, length(vec2(abs(h.x) - .085, h.y + .13)) - .098, 1.);
  put(d, mat, max(ell(h - vec2(0., .03), vec2(.235, .2)), -(h.y - .005)), 0.);
  put(d, mat, seg(h, vec2(-.26, .0), vec2(.26, .0)) - .028, 0.);
  if (k.x < .34) put(d, mat, seg(h, vec2(0., .2), vec2(-.02, .44)) - .035 * clamp((.46 - h.y) * 3., .1, 1.), 2.);
  else if (k.x < .55) put(d, mat, seg(vec2(abs(h.x), h.y), vec2(.19, .1), vec2(.36, .3)) - .045 * clamp((.34 - h.y) * 5., .05, 1.), 0.);
  // what he carries
  float side = k.x > .5 ? 1. : -1.;
  vec2 a = vec2(.4 * side, .55 + bob), tip = mix(vec2(.46 * side + (k.y - .5) * .22, 3.05 + k.x * .5), vec2(.95 * side, 2.35 + k.y * .5), charge);
  vec2 dir = normalize(tip - a);
  put(d, mat, seg(p, a, tip) - .026, 0.);
  vec2 q = vec2(dot(p - tip, vec2(dir.y, -dir.x)), dot(p - tip, dir));
  put(d, mat, (abs(q.x) * 3.2 + abs(q.y) - .3) * .3, 4.);
  put(d, mat, seg(p, a + dir * .62, vec2(.34 * side, 1.3 + bob)) - .07, 0.);
  if (fract(k.x * 7.) < .6) {
    vec2 sh = b - vec2(-.36 * side, 1.04);
    put(d, mat, length(sh) - .31, 0.);
    put(d, mat, max(length(sh) - .25, -(length(sh) - .21)), 2.);
    put(d, mat, length(sh) - .07, 4.);
  }
  return d;
}
float flag(vec2 p, float k, out float mat) {
  mat = 0.;
  float d = seg(p, vec2(-.22, .9), vec2(-.22, 5.45)) - .04;
  vec2 q = (p - vec2(-.2, 5.4)) / 1.35;
  q.y += sin(q.x * 4.6 - uT * 8. + k * 9.) * .12 * q.x + q.x * .1 * uArmy.y;
  float low = -1.12 + .5 * max(0., .5 - abs(fract(q.x * 1.7) - .5)) + .25 * q.x;
  put(d, mat, max(max(-q.x, q.x - 1.15 - .3 * fract(k * 13.)), max(q.y, low - q.y)), fract(k * 5.) > .78 ? 3. : 2.);
  if (mat > 1.5 && d < 0. && abs(length(q - vec2(.5, -.45)) - .2) < .05) mat = 0.;
  put(d, mat, seg(p, vec2(-.34, 5.52), vec2(-.1, 5.52)) - .06, 4.);
  return d;
}
void main() {
  vec3 rd = ray();
  if (rd.z < .05) discard;
  float dn = uArmy.w;
  vec3 hazeC = mix(vec3(.27, .026, .03), vec3(.62, .48, .5), dn), dustC = mix(vec3(.5, .09, .05), vec3(.78, .62, .58), dn);
  vec4 acc = vec4(0);
  for (int k = 0; k < 44; k++) {
    float fk = float(k), grow = pow(1.062, fk);
    float zr = uArmy.x + 26. * (grow - 1.) + (hash(vec2(fk, 1.)) - .5) * .9;
    float t = (zr - uEye.z) / rd.z;
    if (t < .5) continue;
    vec3 p = uEye + rd * t;
    float px = t / (360. * uLens), far = 1. - exp(-max(zr - 36., 0.) / 190.);
    float past = uWave.w > 0. ? uT - reached(zr) : -1.;
    if (past > 0. && past < .7 && p.y < 9. && p.y > -.2) {          // the bank of hot dust that rides the front
      float n = fbm(vec2(p.x * .55 + fk * 1.9, p.y * .8 - uT * 3.));
      float a = smoothstep(.4, .75, n) * exp(-max(p.y, 0.) / (.7 + 3. * past)) * exp(-past * 4.2) * .9;
      vec3 dc = mix(vec3(.62, .13, .04), vec3(1.5, .72, .28), smoothstep(.55, .8, n) * exp(-abs(p.x) / 9.));
      acc += (1. - acc.a) * min(a, 1.) * vec4(dc, 1.);
    }
    if (k % 4 == 1 && p.y < 6. && p.y > -.3) {                      // dust between the ranks
      float n = fbm(vec2(p.x * .11 + fk * 3.7 - uT * .5 * (.3 + uArmy.y), p.y * .42 - uT * .6 * uArmy.y));
      float a = smoothstep(.45, .82, n) * exp(-max(p.y, 0.) / (.9 + 1.7 * uArmy.y + 3. * far)) * uArmy.z * (1. + .8 * far);
      vec3 dc = mix(dustC * .55, dustC, far) + vec3(.34, .1, .02) * smoothstep(.62, .85, n) * smoothstep(.2, 1.8, p.y) * (1. - dn);
      acc += (1. - acc.a) * min(a, 1.) * vec4(dc, 1.);
    }
    if (p.y > (past > 0. ? 18. : 5.8) || p.y < -.15 || past > .5) continue;
    float gap = 1.06 + .3 * smoothstep(10., 40., fk), off = hash(vec2(fk, 7.));
    float cell = floor(p.x / gap + off);
    for (int n = -1; n < 2; n++) {
      if (n < 0 && past <= 0.) continue;
      float i = cell - float(n);
      // they stand in companies: a file left open every fifteenth man, a lane every eighth rank
      float co = floor((i + floor(fk / 8.) * 6.) / 15.), tone = .68 + .62 * hash(vec2(co, floor(fk / 8.) + 3.));
      if (k % 8 == 7 || mod(i + floor(fk / 8.) * 6., 15.) < 1.) continue;
      vec2 who = hash2(vec2(i, fk * 17. + 3.));
      bool bearer = fract(who.x * 31. + who.y * 3.) < .065;
      if (n == 1 && !bearer && past <= 0.) continue;
      float cx = (i + .5 - off) * gap + (who.y - .5) * .28;
      if (abs(cx) < uBlast.x * (.6 + .8 * who.x) && zr < uBlast.y) continue;
      vec2 l = vec2(p.x - cx, p.y) / (.92 + .18 * who.x);
      if (zr < uBlast.y) l.x -= sign(cx) * l.y * uBlast.z * exp(-max(abs(cx) - uBlast.x, 0.) / 7.) * (.5 + who.y);
      float tau = past > 0. ? past - .07 * who.x : -1.;
      mat2 spin = mat2(1, 0, 0, 1);
      if (tau > 0.) {                                                // lifted off his feet, turning over, thrown back
        float side = sign(cx + .001), a = side * (.7 + 2.2 * who.y) * tau * 2.6;
        spin = mat2(cos(a), sin(a), -sin(a), cos(a));
        vec2 c0 = vec2(cx + side * tau * (.5 + who.x), 1. + tau * (21. - 22. * tau) * (.5 + who.y * .9));
        l = spin * (vec2(p.x, p.y) - c0) / (.92 + .18 * who.x) * (1. + 1.1 * tau) + vec2(0., 1.);
      }
      bool man0 = n == 0 || tau > 0.;
      if (abs(l.x) > 1.9 || (!bearer && l.y > 3.7)) continue;
      float mat, mf, aa = px * .6;
      float d = man0 ? man(l, who, uArmy.y, mat) : 1e3;
      if (bearer && (n == 0 || n == 1)) { float f = flag(l, who.y, mf); if (f < d) { d = f; mat = mf; } }
      if (d > aa) continue;
      vec3 c = mat < .5 ? vec3(.052, .018, .036) : mat < 1.5 ? vec3(.3, .15, .14) : mat < 2.5 ? vec3(.25, .022, .036) : mat < 3.5 ? vec3(.46, .28, .2) : vec3(.3, .14, .13);
      // the shadows of the torn cloud lie across the whole host
      c *= (.75 + .5 * who.y) * tone * (.4 + 1.25 * smoothstep(.34, .68, fbm(vec2(p.x * .022 + uT * .03, zr * .018))));
      if (mat > .5 && mat < 1.5 && n == 0 && tau <= 0.) {                        // eyes sunk under the brim, nose, lip
        vec2 e = l - vec2(0., 1.66 - .07 * uArmy.y + abs(cos(uT * 10.5 + who.y * 6.283)) * .11 * uArmy.y);
        c = mix(c, vec3(.012, .002, .006), smoothstep(-.066 - aa, -.066 + aa, e.y));
        c = mix(c, vec3(.012, .002, .006), smoothstep(aa, -aa, min(ell(e - vec2(0., -.09), vec2(.05, .032)), seg(e, vec2(0., -.11), vec2(0., -.18)) - .008)));
        c += vec3(.9, .3, .05) * smoothstep(aa, -aa, ell(vec2(abs(e.x) - .085, e.y + .04), vec2(.034, .011))) * step(zr, 80.);
      }
      // the fire stands behind them: a hard rim along whatever is turned up to it
      float m2, rim = 0.;
      float w = max(.036, px * 1.7);
      vec2 l2 = l + vec2(.55, .83) * w;
      float d2 = man0 ? man(l2, who, uArmy.y, m2) : 1e3;
      if (bearer && (n == 0 || n == 1)) d2 = min(d2, flag(l2, who.y, m2));
      if (d2 > 0.) rim = 1.;
      c = mix(c, mix(vec3(.78, .15, .035), vec3(.95, .72, .5), dn) * (mat > 2.5 ? 1.25 : 1.1), rim * (.95 - .6 * far) * min(1.1, tone));
      if (n == 0 && mat < .5) c += vec3(.3, .09, .05) * smoothstep(.045, .02, ell(l - vec2(-.09, 1.76), vec2(1., .6) * .9)) * (1. - far) * step(zr, 90.);
      if (rim == 0. && zr < 90.) c = mix(c, vec3(.008, .001, .004), smoothstep(-px * 2.2, -px * .6, d));
      c = mix(c * (1. - .25 * step(.5, hash(vec2(fk, 2.)))), hazeC, far);
      c = mix(c, c + vec3(.2, .18, .24), dn * (1. - far));
      float a = clamp(.5 - d / (2. * aa), 0., 1.);
      if (tau > 0.) {                                                // a black shape against the light, gone as it goes
        c = mix(vec3(.02, .004, .012), vec3(1.5, .7, .24), rim * (1. - far) * step(px, .03) + rim * .12);
        c = mix(c, hazeC, far * .7);
        a *= 1. - smoothstep(.26, .46, tau);
      }
      acc += (1. - acc.a) * a * vec4(c, 1.);
    }
    if (acc.a > .985) break;
  }
  o = acc;
}`;

export function load(F) {
  F.air.AKSKY = F.g.pass(SKY);
  F.air.AKARMY = F.g.pass(ARMY);
}
const cam = (F, view) => { const { f, r, u, lens } = basis(view); return { uEye: view.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uJolt: F.jolt }; };

// sky and plain. fire: [azimuth, elevation, strength] (azimuth 0 is toward the enemy, pi behind him). tear: width 0..1.5; run: how
// far up and over it has gone, 0..3.4; dawn 0..1. split: [from z, to z, half width m, heat]
export function sky(F, view, { t = 0, fire = [0, 0.09, 1], tear = 0, run = 3.4, dawn = 0, split = [0, 0, 0, 0], strike = 0 } = {}) {
  F.g.draw(F.air.AKSKY, F.paint, { ...cam(F, view), uT: t, uFire: [...fire, 0].slice(0, 4), uTear: [tear, run, dawn, strike], uSplit: split });
}
// near: z of the front rank; charge 0 standing .. 1 running; lane: [half width, back to z, throw]
export function army(F, view, { t = 0, near = 40, charge = 0, dust = 0.45, dawn = 0, lane = [0, 0, 0], wave = null } = {}) {
  F.g.draw(F.air.AKARMY, F.paint, { ...cam(F, view), uT: twos(t), uArmy: [near, charge, dust, dawn], uBlast: [...lane, 0], uWave: wave ? [wave[0], wave[1], 0, 1] : [0, 0, 0, 0] }, "over");
}

// the shots' cameras, u 0..1 through each
export const VIEWS = {
  army: (u = 0) => ({ eye: [1.1 - 0.6 * u, 8.8 - 0.3 * u, -5.5 + 2 * u], to: [0, 4.8, 40], fov: 33 }), // over his shoulder
  // tracks along the row with the turn, the flip in the middle of the frame, then drops back to see all eleven green
  turn: (u = 0) => {
    const x = mix(-10.5, 10.5, clamp((u - 0.04) / 0.8)), w = smooth(0.83, 0.95, u);
    return { eye: [mix(x + 6, 1.4, w), mix(8.2, 9.3, w), mix(13, 5.5, w)], to: [mix(x + 0.6, 0, w), mix(4.9, 4.6, w), mix(28.6, 28, w)], fov: 44 };
  },
  rack: (u = 0) => ({ eye: [mix(-0.5, -0.1, u), mix(1.1, 1.8, u), mix(7, 12, u)], to: [0, mix(2.9, 3.2, u), -6], fov: 46 }), // low, pulling back, he in front
  split: (u = 0) => ({ eye: [0, 6.6 + 2 * u, -7 - 3 * u], to: [0, 5.6 + 0.8 * u, 30], fov: 50 }), // behind him, the line dead centre
  charge: (u = 0) => ({ eye: [0, 1.5, 22.5 - 0.5 * u], to: [0, 3.0, 60], fov: 30 }),
  after: (u = 0) => ({ eye: [0, 3.5 - 0.3 * u, -1], to: [0, 0.8, 10.5], fov: 44 }),
};

// The stopped noon as one move through real space: the dam and its frozen falls ray marched, the water hung in the world, the
// seal strolling the causeway through it, one great drop holding the whole night upside down, and a flick of the red glove.
// World, metres: the dam's face is the plane x = -7, its crest y = 10; the causeway's top is y = 0; he walks toward +z.
import { glsl, NOISE } from "../gl.js";
import { camera } from "../film.js";
import { clamp, hash, outBack, outCubic, ramp, smooth, twos, act } from "../fx.js";
import { mix } from "../painter.js";
import { at, basis, march, space, stand } from "../space.js";
import * as M from "./meridian.js";
import * as D from "./meridian-set.js";
import { silhouette } from "./meridian-flank.js";

const DAM3 = glsl`
#define STEPS 220
const float XW = -7., HC = 10., PER = 6.5, POOL = -1.5;
const vec3 KEY = vec3(.541, .670, .509);
void put(inout vec2 r, float d, float m) { if (d < r.x) r = vec2(d, m); }
float sheetX(float y) { return XW + .2 + 2.9 * sqrt(clamp((HC + .25 - y) / (HC + 1.75), 0., 1.)); }
// one bay's fall: a sheet that left the crest and stopped. u: across it
float fallD(vec3 p, float i, out float u, out float hw) {
  float h = hash(vec2(i, 7.)), h2 = hash(vec2(i, 19.)), fell = clamp((HC - p.y) / HC, 0., 1.);
  u = p.z - i * PER + .5 * (h2 - .5);
  hw = 1.45 + .35 * h + .5 * fell + .24 * sin(p.y * .8 + i * 3.) * fell + .22 * (noise(vec2(p.y * .7, i * 5. + step(0., u) * 9.)) - .5);
  hw += .11 * abs(sin(p.y * 2.3 + i * 2.3 + 1.7 * step(0., u)));
  float rip = .14 * sin(u * 3.4 + 1.6 * sin(p.y * .45 + i)) * fell + .16 * (noise(vec2(u * 1.3 + i * 7., p.y * .25)) - .5);
  float th = .12 + .05 * noise(vec2(u * 1.7, p.y * .6 + i));
  float d = (abs(p.x - sheetX(p.y) - rip) - th) * .6;
  float foot = -1.2 + 2.2 * noise(vec2(u * 1.4, i * 3.3));
  d = max(d, max(abs(u) - hw, p.y - HC - .1));
  // under the hem it has broken into tongues
  return max(d, (abs(fract(u * .8 + i * .37) - .5) / .8 - .06 - max(0., p.y - foot) * .4) * .7);
}
vec2 scene(vec3 p) {
  vec2 r = vec2(max(p.x - XW, p.y - HC), 1.);
  put(r, p.y - POOL, 6.);
  // coping, rail
  put(r, max(abs(p.x - XW + .15) - .42, abs(p.y - HC - .07) - .13), 2.);
  float zr = mod(p.z, .9) - .45;
  put(r, length(vec2(p.x - XW - .12, p.y - HC - .82)) - .06, 4.);
  put(r, max(max(abs(p.x - XW - .12) - .05, abs(zr) - .05), abs(p.y - HC - .48) - .34), 4.);
  // piers between the bays, each with a turret
  float j = floor(p.z / PER), zp = p.z - (j + .5) * PER, down = max(HC - p.y, 0.);
  put(r, max(max(p.x - XW - .6 - .1 * down, abs(zp) - .52 - .03 * down), p.y - HC - .3) * .9, 2.);
  put(r, max(max(abs(p.x - XW - .05) - .58, abs(zp) - .66), abs(p.y - HC - .8) - .55), 2.);
  float roofY = p.y - HC - 1.35;
  put(r, max(max(abs(p.x - XW - .05), abs(zp)) * .76 + roofY * .65 - .56, -roofY), 4.);
  // the falls
  float i = floor(p.z / PER + .5), u, hw;
  float f = fallD(p, i, u, hw);
  float lip = max(length(vec2(p.x - XW - .24, p.y - HC + .02)) - .26, abs(u) - 1.6);
  put(r, min(f, lip), 3.);
  r.x = min(r.x, max(PER * .5 - abs(p.z - i * PER) + .4, max(p.x - XW - 4., p.y - HC - .8)));
  // the causeway
  put(r, max(abs(p.x) - 1.5, abs(p.y + .17) - .17), 5.);
  put(r, max(abs(p.x + 1.43) - .09, abs(p.y - .05) - .06), 2.);
  float zq = mod(p.z + 1., 2.6) - 1.3;
  put(r, max(length(vec2(abs(p.x) - 1.12, zq)) - .17, abs(p.y + 1.) - .7), 4.);
  return r;
}
float map(vec3 p) { return scene(p).x; }

float hatch(float a, float w) { return step(.55, fract((gl_FragCoord.x * cos(a) + gl_FragCoord.y * sin(a)) / w + .4 * noise(gl_FragCoord.xy * .02))); }
// night colour or its negative: the stopped moment is a sphere that grows from his watch
float turned(vec3 p) { return step(length(p - uA.xyz), uA.w); }

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float m = scene(p).y, neg = turned(p), ink = mix(1., .16, smoothstep(9., 45., t));
  float l = dot(n, KEY) + .08 * (noise(p.xy * 1.4 + p.z * .9) - .5);
  float sh = 1.;
  if (t < 55. && l > 0. && m != 3.) sh = shadow(p + n * .04, KEY, 12.);
  float tone = l > .3 && sh > .5 ? 2. : l > -.25 && sh > .5 ? 1. : 0.;
  float far = smoothstep(8., 46., t);
  vec3 c;
  if (m < 1.5) {                                                      // the dam's face
    float course = floor(p.y / .9), bz = p.z / 2.2 + .5 * mod(course, 2.) + .3 * hash(vec2(course, 3.));
    float seam = max(step(.465, abs(fract(p.y / .9) - .5)), step(.488, abs(fract(bz) - .5)));
    float stone = hash(vec2(floor(bz), course));
    c = neg > .5 ? (tone > 1.5 ? vec3(.86, .95, .90) : tone > .5 ? vec3(.69, .85, .77) : vec3(.44, .66, .57))
                 : (tone > 1.5 ? vec3(.07, .23, .18) : tone > .5 ? vec3(.045, .16, .125) : vec3(.022, .09, .075));
    c *= .95 + .08 * stone;
    c = mix(c, neg > .5 ? vec3(.46, .69, .59) : vec3(.006, .035, .028), seam * (1. - smoothstep(9., 34., t)));
    // a lit slot between each two courses at the foot
    vec2 a = vec2(mod(p.z, PER) - PER * .5, p.y - 1.6);
    if (abs(a.x) < .2 && length(vec2(a.x, max(a.y, 0.))) < .2 && a.y > -.45) c = neg > .5 ? mix(c, vec3(.3, .55, .45), .6 * (1. - far)) : vec3(.9, 1.1, .75);
  } else if (m < 2.5) {                                               // piers, coping, curb
    c = neg > .5 ? (tone > 1.5 ? vec3(.98, 1.01, .99) : tone > .5 ? vec3(.74, .89, .81) : vec3(.34, .58, .49))
                 : (tone > 1.5 ? vec3(.13, .36, .28) : tone > .5 ? vec3(.07, .22, .17) : vec3(.02, .08, .065));
    c = mix(c, c * .72, step(abs(fract(p.y / .9) - .5), .03) * step(p.y, HC) * (1. - far));
  } else if (m < 3.5) {                                               // water: a few big shapes, as glass is painted
    float i = floor(p.z / PER + .5), u, hw;
    fallD(p, i, u, hw);
    float fres = 1. - abs(dot(n, rd));
    if (neg > .5) {
      float s = noise(vec2(u * 2.1 + .8 * sin(p.y * .33 + i), p.y * .09 + i * 5.));
      c = vec3(.27, .66, .52);
      c = mix(c, vec3(.09, .42, .32), step(s, .36));
      c = mix(c, vec3(.60, .89, .77), step(.63, s));
      float g = noise(vec2(u * 4.6 + 1.2 * sin(p.y * .2 + i), p.y * .11 + i * 2.));
      c = mix(c, vec3(1.02, 1.06, 1.04), step(.73, g));
      // the wall seen through it, bent by the glass, and the crests that were running down it
      float by = p.y + .5 * sin(u * 2.3 + p.y * .4 + i) + 1.1 * (s - .5);
      c = mix(c, vec3(.05, .36, .27), step(.462, abs(fract(by / .9) - .5)) * .42);
      float rp = p.y * .8 + .55 * cos(u * 2.4 + i) + .5 * noise(vec2(u * 2.5, p.y * .6));
      float cr = step(.44, abs(fract(rp) - .5)) * step(.57, noise(vec2(u * 1.3 + i * 3., floor(rp) * 1.7)));
      c = mix(c, vec3(1.02, 1.07, 1.04), cr);
      c = mix(c, vec3(.06, .33, .25), smoothstep(.62, .66, fres) * step(1.6, p.y));
      c = mix(c, vec3(.03, .25, .19), step(hw - .09, abs(u)));
      c = mix(c, vec3(.97, 1.03, 1.), step(hw - .3, abs(u)) * step(abs(u), hw - .09));
      c = mix(c, vec3(.82, .95, .89), far * .72);
    } else {
      float s = noise(vec2(u * 6., p.y * .42 + uT * 5.5 + i * 3.)), s2 = noise(vec2(u * 15., p.y * .9 + uT * 11.));
      c = vec3(.02, .14, .105);
      c = mix(c, vec3(.11, .38, .28), step(.48, s));
      c = mix(c, vec3(.52, .86, .71), step(.66, s * .7 + s2 * .3));
      c = mix(c, vec3(.92, 1.02, .96), step(.75, s * .55 + s2 * .45));
    }
    float foam = step(.64, noise(vec2(u * 2.2, p.y * 2.2) + p.x)) * smoothstep(1.3, -.7, p.y);
    float crest = smoothstep(HC - .7, HC - .1, p.y + .4 * noise(vec2(u * 3., i)));
    c = mix(c, neg > .5 ? vec3(.97, 1.01, .99) : vec3(.75, .97, .87), max(foam, crest));
    ink *= neg > .5 ? .7 : .45;
  } else if (m < 4.5) {                                               // iron
    float rim = step(.62, 1. + dot(n, rd));
    c = neg > .5 ? (tone > 1.5 ? vec3(.12, .34, .27) : vec3(.03, .17, .12)) : (tone > 1.5 ? vec3(.06, .2, .15) : vec3(.008, .05, .038));
    c = mix(c, neg > .5 ? vec3(.93, 1., .96) : vec3(.4, .75, .6), rim);
    if (neg > .5) c = mix(c, vec3(.74, .9, .83), far * .75);
  } else if (m < 5.5) {                                               // the causeway: one sheet of wet stone
    float row = floor(p.z / 1.3);
    float seam = step(.485, abs(fract(p.z / 1.3) - .5));
    c = neg > .5 ? (tone > 1.5 ? vec3(.66, .86, .77) : tone > .5 ? vec3(.54, .77, .68) : vec3(.32, .58, .49))
                 : (tone > 1.5 ? vec3(.07, .24, .18) : vec3(.02, .1, .078));
    if (n.y > .7) {
      c *= .96 + .07 * hash(vec2(1., row));
      // it holds the sky in long upright strokes
      float wet = noise(vec2(p.x * 3.1, p.z * .45));
      c = mix(c, neg > .5 ? vec3(.92, .99, .95) : vec3(.12, .36, .27), step(.62, wet));
      c = mix(c, neg > .5 ? vec3(.42, .68, .58) : vec3(.004, .03, .024), step(wet, .27) * .7);
      c = mix(c, neg > .5 ? vec3(.30, .55, .46) : vec3(.004, .03, .024), seam * (1. - smoothstep(10., 30., t)));
      c = mix(c, neg > .5 ? vec3(.97, 1.02, .99) : vec3(.3, .6, .48), step(1.38, abs(p.x)) * step(abs(p.x), 1.45));
    } else c = neg > .5 ? vec3(.20, .46, .37) : c * .5;
    if (neg > .5) c = mix(c, vec3(.86, .96, .91), far * .6);
  } else {                                                            // the pool: a mirror
    vec3 rr = vec3(rd.x, -rd.y, rd.z);
    rr.x += .03 * (noise(p.xz * vec2(1.3, 3.)) - .5); rr.z += .02 * (noise(p.xz * 2.) - .5);
    float tw = rr.x < -.02 ? (XW + 2.3 - p.x) / rr.x : -1.;
    vec3 q = p + rr * tw;
    float fz = abs(mod(q.z + PER * .5, PER) - PER * .5), seen = step(0., tw) * step(q.y, HC + .4);
    c = neg > .5 ? vec3(.68, .87, .79) : vec3(.008, .06, .048);
    vec3 img = fz < 2.1 ? (neg > .5 ? vec3(.30, .64, .51) : vec3(.12, .4, .3)) : (neg > .5 ? vec3(.56, .77, .68) : vec3(.02, .11, .085));
    float dash = step(.5, noise(vec2(p.x * 1.2, p.z * 8.)));
    c = mix(c, img, seen * (.5 + .5 * dash));
    c = mix(c, neg > .5 ? vec3(.93, .99, .96) : vec3(.05, .2, .15), step(.68, noise(vec2(p.x * .5, p.z * 3.))) * (1. - seen));
    float i = floor(p.z / PER + .5);
    vec2 foot = vec2(p.x - sheetX(POOL), (p.z - i * PER) * .62); float d = length(foot) + .25 * (fbm(p.xz * 1.8) - .5);
    float ring = step(abs(fract(d * .8) - .5), .06) * smoothstep(5.4, 1.8, d);
    c = mix(c, neg > .5 ? vec3(.10, .40, .30) : vec3(.3, .62, .48), ring);
    c = mix(c, neg > .5 ? vec3(.97, 1., .98) : vec3(.7, .95, .85), step(d, 1.7 + .7 * noise(p.xz * 3.)));
    if (neg > .5) c = mix(c, vec3(.88, .97, .92), far * .7);
    ink *= .4;
  }
  if (neg < .5 && tone < .5 && m != 3. && m != 6.) c = mix(c, c * .72, hatch(.85, 11.) * (1. - smoothstep(14., 34., t)));
  c *= .97 + .06 * fbm(vec2(dot(p, vec3(2.3, .9, 1.7)), dot(p, vec3(-1.3, 6., .8))));
  // the edge of the moment, where it cuts what it crosses
  float e = length(p - uA.xyz) - uA.w, w = .05 + uA.w * .01;
  if (uA.w > 0. && uA.w < 90.) {
    c = mix(c, vec3(.01, .12, .085), smoothstep(w * 1.9, w * 1.5, abs(e - w * 1.8)));
    c = mix(c, vec3(1.4, 1.65, 1.5), smoothstep(w, w * .6, abs(e)));
  }
  return vec4(c, ink * (neg > .5 ? .8 : 1.));
}

// the sky, or what the moment has made of it. The moon is the stopped clock: both hands at twelve
vec3 heaven(vec3 rd, float neg) {
  float el = rd.y, az = atan(rd.x, -rd.z);
  vec3 c = neg > .5 ? mix(vec3(.95, 1., .97), vec3(.62, .86, .76), smoothstep(.02, .34, el)) : mix(vec3(.04, .2, .14), vec3(.008, .06, .05), smoothstep(.0, .25, el));
  c = mix(c, neg > .5 ? vec3(.17, .47, .37) : vec3(.003, .022, .022), smoothstep(.3, .82, el));
  vec2 sp = vec2(az * 1.3, el * 5.5);
  float cl = fbm(sp + .9 * fbm(sp * .7 + 5.));
  c = mix(c, neg > .5 ? c * .9 + vec3(0., .012, .006) : vec3(.008, .07, .055), smoothstep(.55, .558, cl) * step(.04, el));
  vec3 md = normalize(uC.xyz), mr = normalize(cross(md, vec3(0, 1, 0))), mu = cross(mr, md);
  if (dot(rd, md) > 0.) {
    vec2 s = vec2(dot(rd, mr), dot(rd, mu)) / uC.w; float r = length(s), a = atan(s.x, s.y);
    // the noon light, standing out from it
    float ray = step(.6, noise(vec2(a * 11. + 40., 3.))) * smoothstep(5.2, 2.2, r) * step(1.66, r);
    c = mix(c, neg > .5 ? vec3(1.02, 1.07, 1.04) : vec3(.1, .27, .2), ray * (neg > .5 ? .6 : .3));
    c = mix(c, neg > .5 ? vec3(.98, 1.04, 1.01) : vec3(.1, .27, .2), smoothstep(1.34, 1.32, r) * (neg > .5 ? 1. : .55));
    c = mix(c, neg > .5 ? vec3(.08, .34, .26) : vec3(.2, .4, .3), step(abs(r - 1.19), .018) + step(abs(r - 1.34), .012));
    c = mix(c, neg > .5 ? vec3(1.02, 1.07, 1.04) : vec3(.2, .4, .3), step(abs(r - 1.62), .012));
    if (r < 1.) {
      vec3 face = neg > .5 ? mix(vec3(.022, .15, .11), vec3(.05, .24, .175), step(.53, fbm(s * 2.2 + 3.))) : mix(vec3(.62, .78, .7), vec3(.92, .97, .91), step(.5, fbm(s * 2.6 + 3.)));
      vec3 mark = neg > .5 ? vec3(.93, 1.05, .98) : vec3(.04, .17, .12);
      float tick = step(abs(fract(a / 6.2832 * 12. + .5) - .5) * r * .5236, .022) * step(.72, r) * step(r, .9);
      tick += step(abs(fract(a / 6.2832 * 60. + .5) - .5) * r * .1047, .006) * step(.84, r) * step(r, .9);
      tick += step(abs(s.x), .034 * (1.4 - s.y)) * step(-.14, s.y) * step(s.y, .74) + step(r, .065);
      c = mix(face, mark, clamp(tick, 0., 1.));
      c = mix(c, mark, step(abs(r - .945), .018));
    }
  }
  float ridge_ = .022 + .06 * noise(vec2(az * 3.2, 1.)) + .016 * noise(vec2(az * 15., 2.));
  if (el < ridge_) {
    c = neg > .5 ? vec3(.66, .86, .77) : vec3(.012, .07, .058);
    c = mix(c, neg > .5 ? vec3(.97, 1.01, .99) : vec3(.07, .25, .19), step(ridge_ - .005, el));
    c = mix(c, neg > .5 ? vec3(.76, .91, .84) : vec3(.01, .05, .042), step(el, ridge_ * .5 + .006 * noise(vec2(az * 40., 3.))));
  }
  return c;
}
vec4 air(vec3 rd, float t) {
  vec3 o = uA.xyz - uEye; float b = dot(o, rd), miss = length(o - rd * max(b, 0.));
  float neg = step(miss, uA.w);
  vec3 c; float a;
  if (t > 1e4) { c = heaven(rd, neg); a = 1.; }
  else {
    a = 1. - exp(-max(t - 13., 0.) / 58.);
    c = neg > .5 ? vec3(.88, .97, .92) : vec3(.03, .15, .11);
  }
  // and through the open air, the moment's rim as a ring
  if (uA.w > 0. && uA.w < 90. && length(o) > uA.w && b > 0.) {
    float px = b / (360. * uLens), e = (miss - uA.w) / px;
    if (b - sqrt(max(uA.w * uA.w - miss * miss, 0.)) < t) {
      float white = smoothstep(7., 4., abs(e)), dark = smoothstep(11., 8., abs(e - 3.));
      vec3 rc = mix(vec3(.01, .12, .085), vec3(1.3, 1.55, 1.4), white);
      float ra = clamp(white + dark, 0., 1.);
      c = mix(c, rc, ra); a = mix(a, 1., ra);
    }
  }
  return vec4(c, a);
}
`;

// ---- full-frame passes: a copy, the far set out of focus, his layer (rim of light, mirror, shadow)
const PASS = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec4 uA; uniform float uK;
`;
const COPY = PASS + glsl`void main() { o = texture(uT, vUv); }`;
const SOFT = PASS + glsl`
void main() {
  vec3 c = vec3(0);
  for (int i = 0; i < 48; i++) { float r = sqrt((float(i) + .5) / 48.) * uK, a = float(i) * 2.39996; c += texture(uT, vUv + vec2(cos(a) / 1280., sin(a) / 720.) * r).rgb; }
  o = vec4(c / 48., 1);
}`;
// uA.xy: the light that wraps him comes from there, in sheet px
const RIMMED = PASS + glsl`
void main() {
  vec4 k = texture(uT, vUv);
  if (k.a <= 0.) discard;
  float near = 0.; for (int i = 0; i < 12; i++) { float a = float(i) * .5236; near += texture(uT, vUv + vec2(cos(a) / 1280., sin(a) / 720.) * 11.).a; }
  k.rgb = mix(k.rgb, vec3(.62, .88, .77) * k.a, (1. - near / 12.) * .32);
  float lit = k.a * (1. - texture(uT, vUv + uA.xy / vec2(1280, 720)).a);
  o = vec4(mix(k.rgb, vec3(.93, 1.04, .98) * k.a, lit * .8), k.a);
}`;
// uA: the feet in sheet px, the camera's roll. The mirror in the wet stone, broken into brush strokes
const MIRROR = PASS + NOISE + glsl`
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), up = vec2(sin(uA.z), -cos(uA.z));
  float h = -dot(s - uA.xy, up);
  if (h < 0.) discard;
  vec2 q = s + 2. * h * up;
  q.x += (noise(vec2(s.y * .09, 3.)) - .5) * (6. + h * .09);
  vec4 k = texture(uT, vec2(q.x / 1280., 1. - q.y / 720.));
  float broken = step(.3 + h * .0009, noise(vec2(s.x * .014, s.y * .16)));
  o = k * uK * broken * clamp(1. - h / 330., 0., 1.);
  o.rgb *= vec3(.8, 1.05, .97);
}`;
const FLAT = PASS + glsl`void main() { float a = texture(uT, vUv).a * uK; o = vec4(vec3(.03, .25, .19) * a, a); }`;
// ---- the glass in front of the lens: a wide look at the whole night, upside down inside one great drop
const GLASS = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec4 uD; uniform vec2 uJolt;
vec3 see(vec2 q) { vec2 uv = vec2(q.x / 1280., 1. - q.y / 720.); uv = 1. - abs(1. - mod(uv, 2.)); return texture(uT, uv).rgb; }
float blob(vec2 v, vec2 r) { return length(v / r); }
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt, q = p - uD.xy;
  q = mat2(.94, .34, -.34, .94) * q; q.y /= 1.045; q = mat2(.94, -.34, .34, .94) * q;
  float a = atan(q.y, q.x), R = uD.z * (1. + .022 * sin(a * 3. + 1.3 + uD.w * 2.) + .01 * sin(a * 5. - .4 - uD.w * 3.));
  float r = length(q) / R, d = length(q) - R;
  if (d > 16.) discard;
  vec2 dir = q / max(length(q), 1e-3);
  // inverted, the whole world crowding in toward the rim; the colours part where the glass is thickest
  vec2 s = vec2(640, 372) - q / R * (262. + 70. * r * r + 270. * pow(r, 7.));
  vec3 c = vec3(see(s + dir * r * r * r * r * 7.).r, see(s).g, see(s - dir * r * r * r * r * 7.).b);
  c = c * vec3(.95, 1.04, 1.) + .015;
  c = mix(c, vec3(.10, .48, .36), smoothstep(.84, .98, r) * .7);
  c = mix(c, vec3(.01, .17, .12), smoothstep(.88, .9, r) * smoothstep(-.2, .7, dot(dir, vec2(-.5, -.86))));
  // the light gathered on the far side
  float caus = smoothstep(.72, .76, r) * smoothstep(.93, .89, r) * smoothstep(.55, .92, dot(dir, vec2(.5, .866)));
  c = mix(c, vec3(.80, 1.1, .95), caus);
  c = mix(c, vec3(1.15, 1.3, 1.22), smoothstep(.935, .945, r) * smoothstep(.968, .962, r) * smoothstep(.1, .8, dot(dir, vec2(.4, .92))));
  // the window of light bent over its shoulder, two panes and their echoes
  float band = smoothstep(.70, .715, r) * smoothstep(.86, .845, r), ang = atan(-dir.y, dir.x);
  float hi = band * step(abs(ang - 2.36), .36) * step(.035, abs(ang - 2.28));
  hi = max(hi, step(blob(q / R - vec2(-.77, -.12), vec2(.035, .065)), 1.));
  hi = max(hi, step(blob(q / R - vec2(.55, .63), vec2(.1, .04)), 1.) * .9);
  c = mix(c, vec3(1.5, 1.6, 1.55), hi);
  float line = smoothstep(7., 5., abs(d + 1.) - 3. * smoothstep(-.3, 1., dot(dir, vec2(.5, .86))));
  c = mix(c, vec3(.008, .12, .085), line);
  // a hair of white outside the dark line, so the glass stands clear of what is behind it
  float halo = smoothstep(3., 1.5, abs(d - 10.));
  c = mix(c, vec3(1.3, 1.45, 1.38), halo);
  float al = max(smoothstep(7., 5., d), halo);
  o = vec4(c * al, al);
}`;

// ---- him, and the causeway he keeps to
export const HX = 0.25;
export const heroZ = (t) => -3.2 + 0.7 * (t - 6.42);
const TB = 8.583; // the back of the red glove meets the drop

// ---- the lens: [time, eye from his feet, the point it looks at from his feet, field, roll]; monotone, so it never overshoots
const KEYS = [
  [6.42, 0.75, 0.14, 2.05, -0.3, 1.55, 0, 56, -0.11],
  [6.55, 0.82, 0.15, 2.14, -0.34, 1.53, 0, 56, -0.1],
  [6.84, 1.55, 0.52, 2.95, -0.86, 1.52, -0.28, 55, -0.075],
  [7.12, 0.75, 1.0, 2.75, -1.0, 1.16, -0.12, 50, -0.012],
  [7.42, 0.15, 0.9, 3.08, -0.95, 1.08, 0, 47, 0.03],
  [8.06, -0.14, 0.92, 2.9, -0.95, 1.1, 0, 45, 0.018],
  [8.4, -0.55, 0.95, 2.74, 0.12, 1.27, 0, 42, -0.04],
  [8.583, -0.62, 0.96, 2.68, 0.22, 1.29, 0, 41, -0.046],
  [8.86, -0.72, 1.0, 2.55, 0.18, 1.35, 0, 39, -0.022],
  [9.2, -0.85, 1.05, 2.38, 0.14, 1.41, 0, 38, 0.012],
];
function spline(t, j) {
  const n = KEYS.length, slope = (i) => (KEYS[i + 1][j] - KEYS[i][j]) / (KEYS[i + 1][0] - KEYS[i][0]);
  const m = (i) => { if (i === 0) return 0; if (i === n - 1) return slope(n - 2) * 0.6; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (i < n - 2 && t >= KEYS[i + 1][0]) i++;
  const h = KEYS[i + 1][0] - KEYS[i][0], u = clamp((t - KEYS[i][0]) / h), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * KEYS[i][j] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * KEYS[i + 1][j] + (u3 - u2) * h * m(i + 1);
}
export function view(t) {
  const z = heroZ(t), v = KEYS[0].map((_, j) => (j ? spline(t, j) : t));
  // the hit changes the lens
  const punch = 4 * outBack(ramp(TB, TB + 0.125, t));
  return { eye: [HX + v[1], v[2], z + v[3]], to: [HX + v[4], v[5], z + v[6]], fov: v[7] - punch, roll: v[8] };
}

// the stopped clock: high and huge over the open water at first; by the end it has come to stand behind his head
const bearing = (yaw, el) => [Math.sin(yaw) * Math.cos(el), Math.sin(el), -Math.cos(yaw) * Math.cos(el)];
function clock(t) {
  const e = view(8.8).eye, d = [HX - e[0], 1.78 - e[1], heroZ(8.8) - e[2]], L = Math.hypot(...d), k = smooth(7.3, 8.35, t);
  const a = bearing(-0.09, mix(0.5, 0.385, smooth(6.6, 7.2, t))), b = d.map((v) => v / L);
  return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k), mix(0.205, 0.165, k)];
}

// ---- the hung water: drops fixed in the world, so that only the camera moves them
const XW = -7, HC = 10, PER = 6.5;
const sheetX = (y) => XW + 0.2 + 2.9 * Math.sqrt(clamp((HC + 0.25 - y) / (HC + 1.75)));
// the big ones are placed by eye: [when, where on the sheet, how far, radius]
const JEWELS = [[6.62, 150, 500, 1.5, 0.075], [6.8, 1150, 170, 1.8, 0.085], [6.95, 330, 140, 2.4, 0.075], [7.1, 1090, 560, 1.4, 0.04], [7.2, 190, 300, 3.0, 0.1], [7.7, 1200, 190, 1.7, 0.05], [7.9, 700, 90, 2.2, 0.04], [8.4, 170, 190, 1.5, 0.075], [8.5, 240, 540, 2.2, 0.08], [8.9, 1180, 520, 1.3, 0.04], [9.0, 1120, 110, 2.4, 0.07]];
const unproject = (v, x, y, z) => { const { f, r, u, lens } = basis(v), a = ((x - 640) * z) / (360 * lens), b = ((360 - y) * z) / (360 * lens); return v.eye.map((e, i) => e + f[i] * z + r[i] * a + u[i] * b); };
const DROPS = (() => {
  const out = [];
  const add = (x, y, z, r, seed, tier) => {
    // nothing hangs inside him, or where the lens will be
    if (Math.abs(x - HX) < 0.8 && y < 2.4 && z > -4.2 && z < -0.4) return;
    for (let t = 6.5; t < 9.2; t += 0.1) { const e = view(t).eye; if (Math.hypot(x - e[0], y - e[1], z - e[2]) < 0.7 + r * 6) return; }
    out.push({ x, y, z, r, seed, tier });
  };
  const h = (i, k) => hash(i * 1.37 + k * 17.3);
  // the fine stuff: thousands, read as a shimmer
  for (let i = 0; i < 700; i++) add(-5.2 + 11 * h(i, 0), -1.1 + 9.5 * h(i, 1) ** 1.2, 8 - 40 * h(i, 2), 0.009 + 0.008 * h(i, 3), i, 0);
  // the spray off the falls, thick against the wall
  for (let i = 800; i < 1100; i++) add(-4.8 + 2.2 * h(i, 0) ** 1.4, -1.2 + 9 * h(i, 1) ** 1.5, 8 - 42 * h(i, 2), 0.022 + 0.05 * h(i, 3) ** 3, i, 1);
  // the falls coming apart at their edges and hems, bead by bead
  for (let b = -6; b <= 1; b++) for (let k = 0; k < 34; k++) {
    const i = 2000 + (b + 6) * 40 + k, y = -0.9 + 9.4 * h(i, 0) ** 1.3, fell = clamp((HC - y) / HC), hem = k > 25;
    const side = k % 2 ? 1 : -1, u = hem ? 3.4 * (h(i, 1) - 0.5) : side * (1.55 + 0.5 * fell + 0.6 * h(i, 1) ** 2);
    add(sheetX(hem ? -1 : y) + 0.15 + (hem ? 0.9 : 0.35) * h(i, 2), hem ? -1.4 + 2.2 * h(i, 0) ** 2 : y, b * PER + u, 0.035 + 0.11 * h(i, 3) ** 3, i, 1);
  }
  // beads in the open air
  for (let i = 1500; i < 1640; i++) add(-3.6 + 8 * h(i, 0), 0.1 + 5.6 * h(i, 1) ** 1.2, -14 + 19 * h(i, 2), 0.018 + 0.03 * h(i, 3) ** 2, i, 1);
  JEWELS.forEach(([t, x, y, far, r], i) => { const [X, Y, Z] = unproject(view(t), x, y, far); out.push({ x: X, y: Y, z: Z, r, seed: 5000 + i * 7, tier: 2 }); });
  return out;
})();

const ring = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
// one drop of glass: round, a tear, or a heavy blob
function bead(P, x, y, R, a, kind, seed, rx = R * (0.78 + 0.3 * hash(seed + 57)), ry = R * (0.9 + 0.35 * hash(seed + 5))) {
  const c = Math.cos(a), s = Math.sin(a), to = (u, v) => [x + c * u * rx - s * v * ry, y + s * u * rx + c * v * ry];
  const q = kind === 1
    ? [[...to(0, -1.75), 1], to(0.4, -0.8), to(0.95, 0.15), to(0.7, 0.8), to(0, 1.05), to(-0.7, 0.8), to(-0.95, 0.15), to(-0.4, -0.8)]
    : Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * 6.2832, l = kind === 3 ? 0.9 + 0.2 * hash(seed + (i % 7)) : 1; return to(Math.cos(t) * l, Math.sin(t) * l); });
  P.fill(q, { col: "#2b9274", col2: "#e8fbf2", grad: [...to(0.45, 0.8), ...to(-0.3, -0.5)], hard: 0.6, ink: "#064231", inkW: Math.min(4.5, 1 + Math.min(rx, ry) * 0.1), wob: 0.2 });
  if (rx <= 3.5) return;
  const w = Math.min(rx, ry) * 0.3, W = "#ffffff";
  if (rx > 9) P.line([to(0.62, 0.3), to(0.4, 0.66), to(-0.02, 0.8)], [0, w * 0.6, 0], "#d6fbe8", { wob: 0 });
  P.fill(Array.from({ length: 8 }, (_, i) => to(-0.36 + 0.24 * Math.cos(i / 1.27), -0.4 + 0.24 * Math.sin(i / 1.27))), { col: W, wob: 0 });
}
// a four-pointed glint, the light caught for a moment
function glint(P, x, y, s) {
  if (s < 3) return;
  P.fill([[x, y - s * 1.3, 1], [x + s * 0.16, y - s * 0.16, 1], [x + s, y, 1], [x + s * 0.16, y + s * 0.16, 1], [x, y + s * 1.3, 1], [x - s * 0.16, y + s * 0.16, 1], [x - s, y, 1], [x - s * 0.16, y - s * 0.16, 1]], { col: [1.7, 1.9, 1.8], ink: "#0a4a37", inkW: 1.4, wob: 0 });
}

// the drops as this lens sees them, far to near; wave: how far the moment has reached from c
function field(v, c, wave) {
  const out = [];
  for (const d of DROPS) {
    const a = at(v, [d.x, d.y, d.z]);
    if (a.z < 0.3 || a.z > 46) continue;
    const reached = (wave - Math.hypot(d.x - c[0], d.y - c[1], d.z - c[2])) / 3;
    if (reached <= 0) continue;
    const R = d.r * a.k * outBack(clamp(reached));
    if (R < 1.1 || a.x < -3 * R - 30 || a.x > 1310 + 3 * R || a.y < -3 * R - 30 || a.y > 750 + 3 * R) continue;
    out.push({ x: a.x, y: a.y, z: a.z, R: Math.min(R, 62), seed: d.seed, tier: d.tier });
  }
  return out.sort((a, b) => b.z - a.z);
}
function drop(P, d, t) {
  const { x, y, R, seed, tier } = d, far = clamp((d.z - 7) / 22);
  if (tier === 0 || R < 3.2) return P.fill(ring(x, y, R * 1.05, R * 1.25, 6), { col: far > 0.3 ? "#6fbf9f" : "#2f8f70", a1: 0.85 - 0.45 * far, wob: 0 });
  const kind = hash(seed + 3) > 0.85 ? 3 : hash(seed + 3) > 0.62 ? 1 : 0;
  if (tier === 2 && d.z < 1.9) {
    // too near to be in focus: a soft pale body, darker at its foot, one lit spot
    P.fill(ring(x, y, R, R * 1.06, 22), { col: "#5fb797", col2: "#e4f8ee", grad: [x + R * 0.4, y + R * 0.8, x - R * 0.3, y - R * 0.5], hard: 0.4, a1: 0.66, soft: R * 0.14, wob: 0 });
    P.fill(ring(x - R * 0.34, y - R * 0.38, R * 0.22, R * 0.18, 12), { col: "#ffffff", a1: 0.95, soft: R * 0.07, wob: 0 });
    return;
  }
  if (far > 0.45) return P.fill(ring(x, y, R, R * 1.15, 8), { col: "#8fd0b5", col2: "#f4fff9", grad: [x + R * 0.5, y + R, x - R * 0.4, y - R * 0.6], hard: 0.6, ink: "#2f8a6b", inkW: 1.2, wob: 0 });
  bead(P, x, y, R, (hash(seed + 41) - 0.5) * 0.5, kind, seed);
  const tw = Math.max(0, Math.sin(t * 7 + seed * 2.7)) ** 6;
  if (R > 7 && hash(seed + 9) > 0.66) glint(P, x - R * 0.36, y - R * 0.4, R * 1.5 * tw);
}

// ---- the crest's towers and the chain's four cables, the spare one red
const TOWERS = [-24, -34, -44, -54], TX = 17;
const HEADS = TOWERS.map((z) => [TX, 6.2, z]);
function towers(P, v, neg) {
  for (let i = TOWERS.length - 1; i >= 0; i--) {
    const B = at(v, [TX, -1.5, TOWERS[i]]), T = at(v, HEADS[i]);
    if (B.z < 2 || T.z < 2) continue;
    const L = Math.hypot(T.x - B.x, T.y - B.y), a = Math.atan2(T.x - B.x, B.y - T.y), c = Math.cos(a), s = Math.sin(a), w = clamp(B.k * 1.15, 9, 46);
    P.with((x, y) => [B.x + c * (x - B.x) - s * (y - B.y), B.y + s * (x - B.x) + c * (y - B.y)], () => {
      D.tower(P, B.x, B.y, B.y - L, w, neg(TOWERS[i]));
      // the arms the chain hangs from
      for (const [dy, k] of [[0, 1.5], [w * 1.1, 1.1]]) P.line([[B.x - w * k, B.y - L + dy], [B.x + w * k, B.y - L + dy]], [w * 0.22, w * 0.22], neg(TOWERS[i]) ? "#0a3b2c" : "#06130f", { wob: 0.3 });
    });
  }
}
function cable(P, v, i, j, sag, red, neg, mark = 0) {
  const a = HEADS[i], b = HEADS[j], pts = [];
  let k = 0;
  for (let n = 0; n <= 20; n++) {
    const u = n / 20, q = at(v, [mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * 4 * u * (1 - u), mix(a[2], b[2], u)]);
    if (q.z > 1.5) { pts.push([q.x, q.y]); k = Math.max(k, q.k); }
  }
  if (pts.length < 3) return;
  const w = clamp(k * 0.09, 2.2, 8);
  if (mark > 0) P.line(pts, [w * 6, w * 6], [1.5, 0.12, 0.2], { a1: 0.45 * mark, soft: w * 2.6, wob: 0 });
  D.rope(P, pts, w, neg, red);
}

// ---- him. His own arm keys for the brush: drawn across the chest, flung out, left open in the cleared air, then a small bow
const W0 = M.ARMS.walk;
const IN = { white: W0.white, wh: W0.wh, red: [[714, 190], [796, 270], [668, 232]], rh: { x: 656, y: 230, rot: -1.15, s: 0.46 }, pose: "relaxed" };
const OUT = { white: W0.white, wh: W0.wh, red: [[714, 190], [830, 196], [912, 130]], rh: { x: 916, y: 126, rot: 0.95, s: 0.66 }, pose: "open" };
const REST = { white: W0.white, wh: W0.wh, red: [[714, 190], [834, 262], [912, 246]], rh: { x: 918, y: 244, rot: 1.35, s: 0.5 }, pose: "open" };
const BOW = { white: [[566, 190], [520, 266], [616, 244]], wh: { x: 618, y: 240, rot: 0.9, s: 0.42 }, red: [[714, 190], [836, 238], [880, 298]], rh: { x: 887, y: 305, rot: 2.3, s: 0.54 }, pose: "open" };
const WALKF = 1.0, phase = (d) => 0.25 + (d - 6.42) * WALKF;
const RIM = "#d6f9e6";
function him(P, t) {
  const fast = t > 8.4 && t < 8.72, d = twos(t, fast ? 24 : 12);
  const arms = d < 8.14 ? "walk" : d < 8.5 ? M.between("walk", IN, outBack(ramp(8.14, 8.42, d))) : d < 8.75 ? M.between(IN, OUT, outBack(ramp(8.5, 8.625, d))) : d < 8.95 ? M.between(OUT, REST, smooth(8.75, 8.92, d)) : M.between(REST, BOW, outBack(ramp(8.93, 9.12, d)));
  // he strolls with his chin up, gives the great drop a sideways look, finds the small one, and bows to what he has done
  const admire = smooth(7.15, 7.4, d) * (1 - smooth(8.0, 8.2, d)), notice = smooth(8.08, 8.3, d) * (1 - smooth(8.6, 8.76, d)), bow = smooth(8.95, 9.1, d), shut = bow > 0.15 || (d > 6.9 && d < 7.1);
  const keys = [[6.4, 0, 0, 0], [6.55, -0.06, 0.035, -0.025], [6.9, 0.025, 0, 0.012], [7.45, -0.04, 0.015, -0.015], [8.2, -0.08, 0.04, -0.03], [8.52, 0.12, -0.025, 0.04], [8.93, 0.055, 0.085, -0.015]];
  P.with(act(t, { x: 640, foot: 700, top: 40, snap: 3.6, keys, lag: 0, wind: 0 }), () =>
    M.figure(P, { t: d, x: 640, y: 700, h: 668, arms, stance: 0, walk: d < 8.3 ? phase(d) : phase(8.3) + (d - 8.3) * 0.25, high: 1.35, swing: 2.2, wind: 2.6 + 2.5 * smooth(8.55, 8.7, d) * (1 - smooth(8.9, 9.15, d)), aura: 0, lid: 0, rim: RIM,
      expression: d > TB ? "power" : "calm", smile: smooth(8.62, 8.8, d), yaw: -0.3 * admire + 0.34 * notice - 0.1 * bow, pitch: -0.06 * admire + 0.04 * notice + 0.24 * bow, roll: -0.06 * admire - 0.05 * notice + 0.13 * bow, lean: 0.035 * Math.sin((d - 6.42) * 6.28 * WALKF), whip: 10, ...(shut && { open: 0 }) }));
}
// a point of his drawing in the world, at time t
const onHim = (t, px, py) => [HX + ((px - 640) * 1.9) / 668, ((700 - py - 26) * 1.9) / 668, heroZ(t) + 0.02];

// every step leaves a ring on the wet stone that time has no hold on
function steps(P, t, v) {
  for (let k = 0; k < 8; k++) {
    const t0 = 6.42 + (k * 0.5 + 0.25) / WALKF, age = t - t0;
    if (age < 0 || t0 > 8.3) continue;
    const x = HX + (k % 2 ? -0.15 : 0.15), z = heroZ(t0) + 0.08;
    for (const [s, w] of [[1, 0.028], [0.62, 0.018]]) {
      const R = (0.08 + 0.3 * outCubic(age / 0.45)) * s, q = Array.from({ length: 25 }, (_, i) => at(v, [x + R * Math.cos(i / 3.82), 0.004, z + R * Math.sin(i / 3.82)]));
      if (q.every((p) => p.z > 0.4)) P.line(q.map((p) => [p.x, p.y]), [w * q[0].k, w * q[0].k], "#f8fffb", { ink: "#1d6b52", wob: 0 });
    }
    for (let i = 0; i < 7; i++) {
      const g = i * 0.9 + k, e = 0.1 + 0.26 * outCubic(age / 0.4), p = at(v, [x + e * Math.cos(g), 0.02 + 0.16 * outCubic(age / 0.25) * hash(i + k * 9), z + e * Math.sin(g)]);
      if (p.z > 0.4) bead(P, p.x, p.y, (0.012 + 0.014 * hash(i + k)) * p.k, 0, 0, i);
    }
  }
}
// his shadow, thrown along the stone by the key light: the same drawing, laid flat
function shadow(P, t, v) {
  const s = 1.9 / 668, z = heroZ(t), flat = (col) => ({ fill: (pts, o = {}) => { if (!o.add && !o.soft) P.fill(pts, { col, z: o.z, wob: o.wob, step: o.step }); }, line: () => {}, with: (fn, draw) => P.with(fn, draw) });
  const lay = (px, py) => { const x = HX + (px - 640) * s, y = Math.max(0, (700 - py) * s), k = y / 0.67, q = at(v, [x - 0.541 * k, 0.003, z - 0.509 * k]); return [q.x, q.y, q.k * s]; };
  P.with(lay, () => him(flat("#000000"), t));
}

// ---- the drop he brushes: it hangs where his glove will pass, rings, and is the one thing that flies
const TARGET = onHim(TB, 884, 138);
function brushed(P, t, v) {
  const a = t - TB;
  const place = (u) => [TARGET[0] + 0.95 * u, TARGET[1] + 0.6 * u - 0.3 * u * u, TARGET[2] - 0.55 * u];
  if (a < 0) {
    const q = at(v, TARGET), R = 0.085 * q.k * outBack(ramp(7.9, 8.2, t));
    if (R > 1 && q.z > 0.3) { bead(P, q.x, q.y, Math.min(R, 52), 0.15, 0, 5, Math.min(R, 52) * 0.96, Math.min(R, 52) * 1.04); glint(P, q.x - R * 0.34, q.y - R * 0.38, R * 1.3 * smooth(8.25, 8.45, t) * (0.6 + 0.4 * Math.sin(t * 19))); }
    return;
  }
  const o = at(v, TARGET);
  // it leaves stretched along its flight, shedding
  const u = 0.62 * (1 - Math.exp(-a * 4.2)) + a * 0.35, q = at(v, place(u)), p = at(v, place(Math.max(0, u - 0.2 * Math.exp(-a * 3))));
  if (q.z > 0.3) {
    const R = Math.min(0.08 * q.k, 48), ang = Math.atan2(q.y - p.y, q.x - p.x) - 1.5708, len = Math.hypot(q.x - p.x, q.y - p.y);
    P.line([[p.x, p.y], [(p.x + q.x) / 2, (p.y + q.y) / 2], [q.x, q.y]], [0, R * 0.55, R * 1.3], "#0b4a37", { wob: 0.6 });
    P.line([[p.x, p.y], [(p.x + q.x) / 2, (p.y + q.y) / 2], [q.x, q.y]], [0, R * 0.3, R], "#c4f2de", { wob: 0.6 });
    bead(P, q.x, q.y, R, ang, 3, 12, R * 0.92, R * (1 + Math.min(0.4, len / (R * 5))));
  }
  for (let i = 0; i < 14 && a < 0.42; i++) {
    const g = -0.9 + 2.5 * hash(i + 80), sp = 0.18 + 0.5 * hash(i + 90), e = (1 - Math.exp(-a * 7)) * sp + a * 0.1, s = at(v, [TARGET[0] + Math.cos(g) * e + 0.3 * e, TARGET[1] + Math.sin(g) * e - 0.3 * a * a, TARGET[2] + (hash(i + 7) - 0.6) * e * 0.5]);
    if (s.z > 0.3) bead(P, s.x, s.y, (0.008 + 0.018 * hash(i + 4) ** 2) * s.k, g - 1.5708 + 3.1416, 1, i);
  }
  if (a < 0.17) {
    const s = o.k * 0.32 * (1 - a / 0.17) + 4;
    for (let i = 0; i < 8; i++) { const g = (i / 8) * 6.2832 + 0.35, l = s * (i % 2 ? 0.55 : 1.15); P.line([[o.x + Math.cos(g) * 6, o.y + Math.sin(g) * 6], [o.x + Math.cos(g) * l, o.y + Math.sin(g) * l]], [s * 0.13, 0], [2.4, 2.6, 2.4], { ink: "#04261b", wob: 0 }); }
  }
}

// the note the drop sounds, drawn behind him
function note(P, a, v) {
  if (a < 0 || a > 0.45) return;
  const o = at(v, TARGET);
  for (const [k, w, d0] of [[1, 9, 0], [0.62, 7, 0.04], [0.34, 5, 0.09]]) {
    const age = a - d0; if (age < 0) continue;
    const r = 0.05 * o.k + 0.55 * o.k * k * outCubic(age / 0.36), wd = w * (1 - age / 0.36);
    if (wd > 0.4) P.line(ring(o.x, o.y, r, r, 40).concat([[o.x + r, o.y]]), [wd, wd], "#ffffff", { ink: "#0a4a37", wob: 0 });
  }
}
// the hit, as a drawing: two inks, lines out of the point of contact, him one white shape with the red glove kept
function struck(F, t, v) {
  const o = at(v, TARGET), bg = "#031a12", fg = "#f4fff8";
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 44; i++) { const g = (i / 44) * 6.2832 + 0.1 * Math.sin(i * 7), r = 150 + 170 * ((i * 0.618) % 1), c = Math.cos(g), n = Math.sin(g); P.line([[o.x + c * r, o.y + n * r], [o.x + c * 1700, o.y + n * 1700]], [0, 6 + 40 * ((i * 0.37) % 1)], fg, { wob: 0 }); }
  });
  F.cels((P) => {
    const star = Array.from({ length: 20 }, (_, i) => { const g = (i / 20) * 6.2832 + 0.2, r = i % 2 ? 40 : 120 + 110 * ((i * 0.618) % 1); return [o.x + Math.cos(g) * r, o.y + Math.sin(g) * r, 1]; });
    P.fill(star, { col: [2.6, 2.6, 2.4], ink: "#04261b", inkW: 8, wob: 0 });
  });
  F.cels((P) => him(silhouette(P, fg, bg), t), stand(F, v, [HX, 0, heroZ(t)], { ax: 640, foot: 700, px: 668, m: 1.9 }));
  return { bloom: 0.1, vig: 0, grain: 0.02, bars: 0.08 };
}

// the great drop's way across the frame: [time, x, y, radius]. It swims in, hangs beside him, and is gone past the lens
const LENS = [[6.97, -340, 560, 150], [7.17, 50, 472, 212], [7.42, 338, 394, 272], [7.7, 402, 376, 302], [7.95, 448, 364, 328], [8.07, 442, 366, 342], [8.135, 60, 420, 380], [8.205, -620, 520, 470]];
function lensAt(t) {
  if (t <= LENS[0][0] || t >= LENS[LENS.length - 1][0]) return null;
  let i = 0;
  while (t >= LENS[i + 1][0]) i++;
  const u = (t - LENS[i][0]) / (LENS[i + 1][0] - LENS[i][0]);
  return [1, 2, 3].map((j) => mix(LENS[i][j], LENS[i + 1][j], u));
}

export function loadStage(F) {
  space(F, "MER_DAM", DAM3);
  const { w, h } = F.paint, g = F.g;
  F.st = { layer: g.target(w, h), spare: g.target(w, h), world: g.target((w * 3) >> 2, (h * 3) >> 2), copy: g.pass(COPY), soft: g.pass(SOFT), rimmed: g.pass(RIMMED), mirror: g.pass(MIRROR), flat: g.pass(FLAT), glass: g.pass(GLASS) };
}
// draw onto another sheet than the frame
function into(F, target, draw) {
  const keep = F.paint;
  F.paint = target;
  try { draw(); } finally { F.paint = keep; }
}
// a layer of its own: cleared, painted on, ready to be laid into the frame
function layer(F, draw, cam) {
  F.g.clear(F.st.layer, [0, 0, 0, 0]);
  draw(F.P);
  F.P.flush(F.st.layer, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
}

// the set and everything hung behind him, as a lens sees it
function world(F, t, v, c, wave, drops, depth, a) {
  const z = heroZ(t), negAt = (tz) => Math.hypot(TX - c[0], 3 - c[1], tz - c[2]) < wave;
  march(F, "MER_DAM", v, { t: Math.min(t, 6.46), a: [...c, wave], c: clock(t), ink: 1.9 });
  F.cels((P) => {
    towers(P, v, negAt);
    const neg = negAt(-20), mark = smooth(7.0, 7.2, t) * (0.6 + 0.4 * Math.sin(t * 13));
    cable(P, v, 2, 3, 0.55, false, neg); cable(P, v, 1, 2, 0.65, false, neg); cable(P, v, 0, 1, 0.55, false, neg);
    cable(P, v, 0, 2, 2.3, mark > 0.3, neg, mark);
    // behind him the air is left clear round his head and shoulders
    const head = at(v, [HX, 1.6, z]), chest = at(v, [HX, 1.0, z]);
    for (const d of drops) if (d.z >= depth && Math.hypot((d.x - head.x) / (0.55 * head.k), (d.y - head.y) / (0.6 * head.k)) > 1 && Math.hypot((d.x - chest.x) / (0.6 * chest.k), (d.y - chest.y) / (0.9 * chest.k)) > 1) drop(P, d, t);
    note(P, a, v);
  });
}

// the move, from the frame after the two drawn impact frames to the cut on the crooked tower
export function grand(F, t) {
  const a = t - TB;
  if (a >= 0) F.jolt = [F.jolt[0] + 15 * Math.exp(-a * 14) * Math.sin(a * 150), F.jolt[1] + 11 * Math.exp(-a * 14) * Math.cos(a * 190)];
  const v = view(t), z = heroZ(t);
  if (a >= 0 && a < 1 / 24) return struck(F, t, v);
  // the moment: a sphere out of his watch, down the dam and gone
  const c = [HX - 0.2, 1.25, heroZ(6.5)], s = t - 6.46;
  const wave = t >= 7.0 ? 1000 : 1.5 + 34 * s + 420 * s * s;
  const hero = at(v, [HX, 1.3, z]), head = at(v, [HX, 1.62, z]), feet = at(v, [HX, 0, z]);
  const drops = field(v, c, wave);
  world(F, t, v, c, wave, drops, hero.z, a);
  // the closer it comes to him, the softer what lies behind
  const soft = 5.2 * smooth(8.08, 8.45, t);
  if (soft > 0.1) { F.g.draw(F.st.copy, F.st.spare, { uT: F.paint }); F.g.draw(F.st.soft, F.paint, { uT: F.st.spare, uK: soft }); }
  F.cels((P) => {
    // light gathered behind his head, then what he has walked through
    const glow = smooth(8.1, 8.5, t);
    if (glow > 0) P.fill(ring(head.x, head.y + 0.25 * head.k, 0.62 * head.k, 0.72 * head.k, 28), { col: "#f6fffa", a1: 0.38 * glow, soft: 0.3 * head.k, wob: 0 });
    steps(P, t, v);
  });
  // his shadow, his image in the wet stone, then himself with the bright world wrapping his edges
  layer(F, (P) => shadow(P, t, v));
  F.g.draw(F.st.flat, F.paint, { uT: F.st.layer, uK: 0.42 }, "over");
  layer(F, (P) => him(P, t), stand(F, v, [HX, 0, z], { ax: 640, foot: 700, px: 668, m: 1.9 }));
  F.g.draw(F.st.mirror, F.paint, { uT: F.st.layer, uA: [feet.x + F.jolt[0], feet.y + F.jolt[1] + 0.02 * feet.k, v.roll, 0], uK: 0.5 }, "over");
  F.cels((P) => P.fill(ring(feet.x, feet.y + 2, 0.36 * feet.k, 0.055 * feet.k, 18), { col: "#06372a", a1: 0.6, soft: 0.05 * feet.k, wob: 0 }));
  F.g.draw(F.st.rimmed, F.paint, { uT: F.st.layer, uA: [3.5, 3, 0, 0] }, "over");
  F.cels((P) => {
    // the near ones pass in front of him, and keep off him
    for (const d of drops) {
      if (d.z >= hero.z) continue;
      const off = (cx, cy, rx, ry) => Math.hypot((d.x - cx) / (rx + d.R), (d.y - cy) / (ry + d.R));
      const k = clamp((off(head.x, head.y + 0.12 * head.k, 0.5 * head.k, 0.62 * head.k) - 0.9) / 0.35) * clamp((off(hero.x, hero.y, (0.5 + 0.4 * smooth(8.2, 8.4, t)) * hero.k, 0.95 * hero.k) - 0.85) / 0.3);
      if (d.R * k > 1.5) drop(P, { ...d, R: d.R * k }, t);
    }
    brushed(P, t, v);
  });
  const g = lensAt(t);
  if (g) {
    // inside it: the same moment from the same place, seen wide, so that all of it fits in the glass
    const wide = { eye: v.eye, to: [HX, 1.2, z], fov: 74, roll: v.roll }, seen = field(wide, c, wave);
    into(F, F.st.world, () => {
      const h = at(wide, [HX, 1.3, z]);
      world(F, t, wide, c, wave, seen, h.z, -1);
      F.cels((P) => him(P, t), stand(F, wide, [HX, 0, z], { ax: 640, foot: 700, px: 668, m: 1.9 }));
    });
    F.g.draw(F.st.glass, F.paint, { uT: F.st.world, uD: [g[0], g[1], g[2], t], uJolt: F.jolt }, "over");
    // the little ones it has gathered round it
    F.cels((P) => {
      for (let i = 0; i < 9; i++) {
        const q = i * 0.73 + 0.4 + (t - 7.2) * 0.12, far = g[2] * (1.13 + 0.22 * hash(i + 31)), R = g[2] * (0.014 + 0.05 * hash(i + 8) ** 2);
        bead(P, g[0] + far * Math.cos(q), g[1] + far * Math.sin(q), R, 0, 0, i + 60);
      }
      glint(P, g[0] - 0.56 * g[2], g[1] - 0.6 * g[2], 0.2 * g[2] * smooth(7.6, 7.75, t) * (1 - smooth(8.0, 8.15, t)) * (0.8 + 0.2 * Math.sin(t * 15)));
    });
  }
  // the hit
  const hit = a >= 0 ? Math.exp(-a * 11) : 0;
  if (hit > 0.08) { const o = at(v, TARGET); F.sky("SPEED", { t, a: "#06291e", aa: 0.45 * hit, b: [o.x, o.y, 0.75, 0], blend: "over" }); }
  return {
    bloom: 0.3, knee: 1.18, bars: 0.08, vig: 0.34, grain: 0.025, sat: 1.1, fringe: 0.004,
    zoomBlur: 0.035 * Math.exp(-(t - 6.5) * 16) + 0.02 * hit, zoomAt: [clamp(hero.x / 1280), 1 - clamp(hero.y / 720)],
    flash: a >= 1 / 24 && a < 2 / 24 ? 0.18 : 0, flashC: [0.92, 1, 0.96],
  };
}

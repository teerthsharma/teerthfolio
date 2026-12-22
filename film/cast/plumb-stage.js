// THE ECLIPSE, 3.75 to 6.7 s of PLUMB, one camera through a sunken amphitheatre: ankle-high down the line between the backlit points to
// the hero's boots, up behind its shoulder as it calls both sides, the SMEAR climbs past three tiers, swallows the sun and opens its eyes,
// topples as a wave while the eye swings round to the hero's face, two jaws close behind it and a claw rakes the lens at 6.333.
// Only p-separatrix uses it.
import { act, burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, mixc } from "../painter.js";
import { at as project, march, stand } from "../space.js";
import { FOOT, head, INK, figure, place, plumbLine } from "./plumb.js";
import { arm, barrel, belly, cape, DROP, GOLD, legs, MAG, shoulders } from "./plumb-body.js";
import { HAIR } from "./plumb-head.js";
import { flip, SKULL } from "./seal-head.js";
import { smear } from "./plumb-smear.js";
import { track } from "./plumb-space.js";

const HIT = 152 / 24; // 6.333: the claw
const MON = [2.6, 0, -24];
const HERO_M = 2.4;
const unit = (v) => v.map((c) => c / Math.hypot(...v));
const SUN = unit([-0.022, 0.15, -1]); // low in the breach, behind the hero's head
const SWING = 5.6, FACED = 5.87;

// the points, standing: x, z, height, radius
const GEMS = [
  [2.4, 8.2, 2.0, 0.36], [-2.6, 6.8, 2.3, 0.4], [2.0, 5.2, 1.3, 0.26], [-1.95, 4.0, 1.4, 0.27], [4.9, -1.6, 2.7, 0.46], [-3.6, 1.6, 2.3, 0.42],
  [2.6, -0.8, 1.2, 0.25], [-2.4, -2.4, 1.6, 0.3], [2.0, -4.2, 1.7, 0.3], [-1.8, -6.0, 2.0, 0.36], [3.2, -7.0, 2.7, 0.48], [-3.4, -8.6, 2.4, 0.44],
  [1.5, -9.8, 1.0, 0.22], [-1.4, -11.0, 1.2, 0.24], [4.4, -12.4, 2.0, 0.38], [-2.6, -14.0, 1.7, 0.32], [-4.9, -16.8, 2.6, 0.48], [2.6, -16.0, 1.4, 0.3],
  [5.6, -3.0, 2.0, 0.4], [-5.4, 4.8, 2.6, 0.48], [1.7, 9.8, 0.7, 0.16], [-1.6, 9.0, 0.9, 0.18],
];
const num = (v) => v.toFixed(4);

// uA: the call (sides take their colour), the paint pool's radius (m), the shadow's front (m from the SMEAR), eclipse 0..1
// uB: heat of the line, tremble of the points, radius of the call's ring on the floor, strength of the ring
// uC: where the sun is (it is drawn up behind the SMEAR's head), uD.x: the omen, the air going still and dark before it
export const BOWL = glsl`
#define STEPS 220
const vec3 MON = vec3(${MON.map(num)}), AC = vec3(0., 0., -6.), INKC = vec3(.06, .012, .12);
#define S (uC.xyz)
const int NG = ${GEMS.length};
const vec4 G[NG] = vec4[NG](${GEMS.map((g) => `vec4(${g.map(num)})`).join(",")});
int gM; float gId;

// the wall's top: three tiers, broken in bites, one breach that lets the sun in
float topAt(float a) {
  float H = 13.1 - 4.6 * smoothstep(.52, .535, noise(vec2(a * 5.5 + 2., 1.))) - 3.2 * smoothstep(.6, .615, noise(vec2(a * 15., 4.))) + .7 * noise(vec2(a * 34., 9.));
  return min(H, 3. + 36. * max(abs(a + .025) - .055, 0.) + 1.2 * noise(vec2(a * 50., 3.)));
}
float wall(vec3 p) {
  vec2 q = p.xz - AC.xz; float r = length(q);
  if (r < 19.6) return 20.4 - r;
  float a = atan(q.x, -q.y), d = 1e5;
  for (int k = 0; k < 3; k++) {
    float fk = float(k), Rk = 21.5 + 2.3 * fk, y = p.y - 4.2 * fk;
    float n = floor(Rk * 6.2832 / 3.8), stp = 6.2832 / n, id = floor(a / stp + .5), u = (a - id * stp) * r;
    float w = max(abs(r - (Rk + 1.)) - 1., max(-y, y - 4.2));
    float op = y > 2.3 ? length(vec2(u, y - 2.3)) - 1.22 : max(abs(u) - 1.22, .45 - y);
    float hole = k == 2 ? max(op, abs(r - Rk - 1.) - 3.) : max(op, r - (Rk + 1.5));
    w = max(w, -hole);
    float cor = max(abs(r - (Rk + .8)) - 1.12, abs(y - 4.05) - .2);
    float ux = abs(u) - stp * r * .5;
    float pil = box(vec3(ux, y - 1.95, r - Rk), vec3(.26, 1.95, .26), .03);
    float cap = box(vec3(ux, y - 2.3, r - Rk), vec3(.4, .14, .4), .02);
    d = min(d, min(w, min(cor, min(pil, cap))));
  }
  d = max(d, (p.y - topAt(a)) * .75);
  return min(d, max(20.4 - r, p.y - .55)); // the step round the floor
}
float crystal(vec3 p, int i) {
  vec4 g = G[i];
  vec3 l = p - vec3(g.x, 0., g.y);
  float fi = float(i), h = g.z, w = g.w;
  l.xz += uB.y * .035 * vec2(sin(uT * 47. + fi * 3.), cos(uT * 53. + fi * 7.)) * clamp(l.y / h, 0., 1.);
  l.x -= sign(g.x) * .17 * l.y;
  l.xz = rot(fi * 2.4) * l.xz;
  float hex = max(abs(l.x) * .866 + abs(l.z) * .5, abs(l.z));
  float s = .62 * h / w;
  float body = max(hex - w * (1. - .18 * clamp(l.y / h, 0., 1.)), -l.y - .2);
  body = max(body, (l.y - h + hex * s) / sqrt(1. + s * s));
  body = max(body, (l.y - h * .9 + l.x * s * .8 + hex * s * .3) / sqrt(1. + s * s));
  // a small one grown out of its foot
  vec3 m = l - vec3(w * 1.15, 0., w * .35);
  m.xy = rot(-.45) * m.xy;
  float hm = max(abs(m.x) * .866 + abs(m.z) * .5, abs(m.z)), hs = h * .34, ws = w * .46;
  float kid = max(max(hm - ws, -m.y - .3), (m.y - hs + hm * hs / ws * .5) / sqrt(1. + pow(hs / ws * .5, 2.)));
  return min(body, kid) * .85;
}
float rubble(vec3 p) {
  if (p.y > 3.) return p.y - 2.;
  float d = 1e5;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    vec3 c = vec3((hash(vec2(fi, 2.)) - .5) * 15. + 2., .3, -27. + 3.5 * hash(vec2(fi, 5.)));
    if (i > 4) c = vec3(i == 5 ? -8.5 : 9., .3, -10. + 5. * fi - 24.);
    float sz = .35 + .8 * hash(vec2(fi, 8.));
    vec3 l = p - c;
    if (length(l) - sz * 2. > d) continue;
    l.xz = rot(fi * 2.1) * l.xz; l.xy = rot(fi * .7) * l.xy;
    d = min(d, box(l, vec3(sz, sz * .55, sz * .7), .04));
  }
  return d;
}
float map(vec3 p) {
  float d = p.y; gM = 0;
  float w = wall(p); if (w < d) { d = w; gM = 1; }
  w = rubble(p); if (w < d) { d = w; gM = 1; }
  for (int i = 0; i < NG; i++) {
    vec2 e = p.xz - G[i].xy;
    float bound = max(length(e) - (G[i].w * 2.1 + G[i].z * .2), p.y - G[i].z - .2);
    if (bound > d) continue;
    float g = crystal(p, i); if (g < d) { d = g; gM = 2; gId = float(i); }
  }
  return d;
}
float shade(float t, float k) { return step(.62, fract((gl_FragCoord.x + gl_FragCoord.y * k) / t)); }
// the sky: gold round the low sun, rose, violet; the zero's rings turning the wrong way; in the eclipse, a corona in flat bands
vec3 sky(vec3 rd) {
  float E = uA.w, O = uD.x, ang = acos(clamp(dot(rd, S), -1., 1.));
  vec3 w = normalize(cross(S, vec3(0, 1, 0))), v = cross(w, S);
  float az = atan(dot(rd, v), dot(rd, w)), n = fbm(vec2(az * 3., ang * 9.) + vec2(uT * .1, 0.));
  float a = ang + .12 * (n - .5);
  vec3 c = vec3(1., .88, .3);
  c = mix(c, vec3(1., .62, .1), smoothstep(.2, .215, a));
  c = mix(c, vec3(.93, .25, .3), smoothstep(.4, .415, a));
  c = mix(c, vec3(.55, .09, .5), smoothstep(.62, .64, a));
  c = mix(c, vec3(.2, .04, .45), smoothstep(.95, .99, a));
  float rays = smoothstep(.15, .3, sin(az * 17. + uT * .5 + 2. * noise(vec2(az * 5., 1.))));
  c += vec3(.2, .14, .03) * rays * smoothstep(1.1, .08, ang) * (1. - .8 * O);
  float ring = smoothstep(.93, .99, sin(ang * 52. + uT * 14.)) * smoothstep(.1, .2, ang) * smoothstep(.55, .28, ang);
  c += vec3(.5, .35, .05) * ring * (1. - O);
  // flat-bottomed clouds
  vec2 cp = vec2(atan(rd.x, -rd.z) * 2.6 + uT * .05, rd.y * 14.);
  float cl = fbm(cp * vec2(1., 1.6) + 7.) + .25 * noise(cp * 5.), band = smoothstep(.1, .2, rd.y) * smoothstep(.75, .4, rd.y) * (1. - O);
  c = mix(c, vec3(.3, .04, .4), step(.76, cl) * band);
  c = mix(c, vec3(1., .5, .34), step(.76, cl) * step(fbm(cp * vec2(1., 1.6) + 7. + vec2(0., .24)) + .25 * noise(cp * 5. + vec2(0., 1.2)), .76) * band);
  c = mix(c, vec3(.11, .02, .3), smoothstep(.55, .9, rd.y) * (1. - E));
  c = mix(c, c * vec3(.62, .3, .78), O * smoothstep(.2, .6, ang));
  c *= .94 + .12 * step(.5, noise(vec2(az * 30., ang * 5.)));
  vec3 disc = vec3(2.3, 2.05, 1.15);
  c = mix(c, disc, smoothstep(.062, .056, ang));
  c = mix(c, disc * .8, smoothstep(.006, .002, abs(ang - .082)));
  if (E > 0.) {
    float tong = noise(vec2(az * 6., uT * 2.2)) * .65 + noise(vec2(az * 15., uT * 3.5)) * .35, r = ang - .17 * tong;
    vec3 night = mix(vec3(.14, .016, .3), vec3(.022, .004, .085), smoothstep(.9, 1.3, ang));
    night = mix(night, vec3(.5, .025, .38), smoothstep(.93, .915, r));
    night = mix(night, vec3(1.02, .09, .24), smoothstep(.76, .748, r));
    night = mix(night, vec3(1.45, .42, .045), smoothstep(.62, .61, r));
    night = mix(night, vec3(1.85, 1.12, .26), smoothstep(.49, .48, r));
    night = mix(night, vec3(2.2, 1.9, .95), smoothstep(.33, .32, r));
    float ray = smoothstep(.78, .99, sin(az * 26. + 3. * noise(vec2(az * 4., uT))));
    night += vec3(.8, .3, .12) * ray * smoothstep(1.4, .7, ang) * step(.62, r);
    float st = step(.95, hash(floor(vec2(az, ang) * vec2(40., 60.)))) * smoothstep(.09, .02, length(fract(vec2(az, ang) * vec2(40., 60.)) - .5) * .3) * smoothstep(.95, 1.15, ang);
    night += st * vec3(1.4, 1.2, 1.5);
    c = mix(c, night, E);
  }
  return c;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p);
  int m = gM; int id = int(gId);
  float sun = lit(p, n, S), fill = step(.25, dot(n, normalize(vec3(-.45, .6, .65))));
  float ink = clamp(1.3 - t / 55., .2, 1.);
  float E = uA.w, dist = length(p.xz - MON.xz), dk = E * smoothstep(.6, -.6, dist - uA.z);
  float a = abs(p.x), side = step(0., p.x);
  vec3 c;
  if (m == 2) {
    // backlit gem: a dark body that holds its colour, the sun on its edges and the line's gold on the face turned to it
    float right = step(0., G[id].x);
    vec3 hi = vec3(.66, .44, .96), md = vec3(.35, .15, .68), lo = vec3(.14, .045, .38);
    hi = mix(hi, right > .5 ? vec3(.88, .7, 1.) : vec3(.93, 1., .34), uA.x);
    md = mix(md, right > .5 ? vec3(.55, .24, .98) : vec3(.52, .8, .06), uA.x);
    lo = mix(lo, right > .5 ? vec3(.22, .05, .56) : vec3(.15, .34, .07), uA.x);
    float f = dot(n, normalize(vec3(-.75 * sign(G[id].x), .5, .42)));
    c = f > .62 ? hi : f > .05 ? md : lo;
    // cut facets: lozenges of the three tones, each with a fine bright edge
    vec2 cf = vec2(p.y * 2.3 + p.x * 1.9 + p.z, p.y * 2.3 - p.x * 2.1 - p.z * .8) / max(G[id].z * .55, .6) * 1.3;
    float cut = hash(floor(cf) + float(id));
    c = cut > .68 ? mix(c, hi, .65) : cut < .3 ? mix(c, lo, .7) : c;
    c = mix(c, hi * 1.1, (1. - smoothstep(.02, .045, min(fract(cf.x), fract(cf.y)))) * step(.4, cut) * .8);
    float br = noise(vec2((p.x + p.z) * 8., p.y * 1.1 + p.x * 2.));
    c = mix(c, c * .68, step(.66, br));
    c = mix(c, hi, step(br, .19) * .6);
    c = mix(c, vec3(.07, .015, .22), shade(10., 1.) * step(f, .05) * .75);
    float gleam = 1. - smoothstep(.05, .075, abs(fract((p.y * .8 - p.x * .9 + p.z * .3) / G[id].z * 2.) - .5));
    c = mix(c, hi * 1.08, gleam * step(.05, f) * .7);
    float heart = smoothstep(.9, 0., p.y);
    c = mix(c, vec3(1.25, .55, .28), heart * step(.3, dot(n, vec3(-sign(G[id].x), 0., .3))) * .85);
    float rim = step(.52, 1. + dot(n, rd)) * step(-.28, dot(n, S));
    c = mix(c, vec3(1.95, 1.3, .4), rim);
    float crack = 1. - smoothstep(.01, .022, abs(noise(vec2(p.x * 2.6 + p.z, p.y * 1.7)) - .5));
    c = mix(c, vec3(.08, .02, .2), crack * (1. - rim) * .85);
    c = mix(c, mix(vec3(.06, .015, .17), vec3(1.6, 1.0, .3), rim), smoothstep(5.5, 2.2, t) * .82);
    c = mix(c, c * vec3(.2, .09, .46), dk * .96);
    c += vec3(.62, .34, .06) * E * step(.15, dot(n, vec3(-sign(p.x), -.2, 0.))) * exp(-max(a - 1., 0.) * .8);
    return vec4(c, ink);
  }
  if (m == 1) {
    vec3 hi = side > .5 ? vec3(1., .74, .24) : vec3(.62, .36, .95), md = side > .5 ? vec3(.62, .2, .2) : vec3(.28, .11, .58), lo = side > .5 ? vec3(.3, .065, .22) : vec3(.12, .032, .34);
    c = sun > .5 ? hi : fill > .5 ? md : lo;
    float course = floor(p.y / .7), ua = atan(p.x, -(p.z - AC.z)) * 25. + .5 * mod(course, 2.) * 1.3;
    float tone = hash(vec2(course, floor(ua / 1.3))), fade = smoothstep(70., 15., t);
    c = mix(c, c * .72, step(.64, tone) * fade);
    c = mix(c, c * 1.28 + .02, step(tone, .16) * fade);
    float joint = max(1. - smoothstep(.03, .06, fract(p.y / .7) * .7), 1. - smoothstep(.03, .06, fract(ua / 1.3) * 1.3));
    c = mix(c, INKC, joint * fade * .7);
    // deep in the arches, and the pale trim round each
    vec2 q = p.xz - AC.xz; float r = length(q), k = clamp(floor(p.y / 4.2), 0., 2.), Rk = 21.5 + 2.3 * k, y = p.y - 4.2 * k;
    float stp = 6.2832 / floor(Rk * 6.2832 / 3.8), an = atan(q.x, -q.y), du = (an - floor(an / stp + .5) * stp) * r;
    float op = y > 2.3 ? length(vec2(du, y - 2.3)) - 1.22 : max(abs(du) - 1.22, .45 - y);
    float recess = step(Rk + .2, r) * step(r, Rk + 2.2) * step(op, .03) * step(.6, p.y);
    c = mix(c, side > .5 ? vec3(.16, .025, .15) : vec3(.05, .008, .17), recess * .88);
    float trim = step(r, Rk + .12) * step(abs(op - .16), .1) * step(.55, y);
    c = mix(c, hi * (sun > .5 ? 1. : .82), trim);
    c = mix(c, c * .55, shade(11., -1.) * (1. - sun) * (1. - fill) * fade);
    // the low sun catches whatever edge it can
    float rim = step(.45, 1. + dot(n, rd)) * step(.05, dot(n, S)) * step(.5, p.y);
    c = mix(c, vec3(1.7, 1.05, .28), rim);
    c = mix(c, c * vec3(.3, .15, .6) + vec3(.012, 0., .045), dk);
    c = mix(c, side > .5 ? vec3(.62, .2, .2) : vec3(.36, .1, .72), trim * dk * .85);
    return vec4(c, ink);
  }
  // the split floor
  vec3 hi = side > .5 ? vec3(1., .76, .17) : vec3(.6, .3, .9), lo = side > .5 ? vec3(.55, .15, .2) : vec3(.19, .06, .46);
  c = sun > .5 ? hi : lo;
  float row = floor(p.z / 1.5), u = p.x / 1.9 + .5 * mod(row, 2.);
  float tone = hash(vec2(floor(u), row + 9. * side));
  c = mix(c, c * .8, step(.64, tone));
  c = mix(c, c * 1.16 + .02, step(tone, .16));
  c = mix(c, c * .78, step(.62, noise(vec2(p.x * 3.4, p.z * .8))) * .7);
  float jw = .02 + t * .0016;
  float joint = max(1. - smoothstep(jw, jw * 2., fract(u) * 1.9), 1. - smoothstep(jw, jw * 2., fract(p.z / 1.5) * 1.5));
  c = mix(c, INKC, joint * smoothstep(48., 14., t) * .85);
  float crack = 1. - smoothstep(.008, .02 + t * .0006, abs(noise(p.xz * 1.1 + 3.) - .5));
  c = mix(c, INKC, crack * step(.62, noise(p.xz * .42)) * smoothstep(35., 10., t));
  float rr = length(p.xz - AC.xz), rings = 1. - smoothstep(.07, .1 + t * .002, abs(fract(rr / 4.5) - .5) * 4.5);
  c = mix(c, c * .5, rings * step(4., rr));
  c = mix(c, c * .66, shade(13., 1.) * (1. - sun) * smoothstep(30., 6., t));
  // glints of broken crystal on the flags
  vec2 gq = p.xz * 2.3; float gl = step(.965, hash(floor(gq))) * smoothstep(.16, .08, abs(fract(gq.x) - .5) + abs(fract(gq.y) - .5) * 1.8);
  c = mix(c, side > .5 ? vec3(1.5, 1.25, .8) : vec3(1.25, 1.1, 1.5), gl * smoothstep(25., 8., t));
  // the paint wells up and floods
  vec2 e = (p.xz - MON.xz) * vec2(.8, 1.1);
  float pr = length(e) + 2.2 * (fbm(p.xz * .55 + uT * .25) - .5) - uA.y;
  // the band of rounding, hatched, and the line
  float stripe = step(.56, fract((a * 1.4 + p.z) * 2.1));
  vec3 band = mix(vec3(.13, .02, .25), vec3(.82, .08, .52), stripe);
  c = mix(c, band, smoothstep(.56, .53, a) * .92);
  c = mix(c, INKC, 1. - smoothstep(.014 + t * .0007, .026 + t * .0014, abs(a - .57)));
  if (uA.y > 0. && pr < 0.) {
    float f = noise(p.xz * vec2(.9, 2.2) + vec2(0., uT * 2.)), rip = step(.7, fract(pr * .75 + uT * 2.5));
    c = f > .62 ? vec3(.91, .47, .16) : f > .42 ? vec3(.66, .26, .12) : vec3(.3, .07, .08);
    c = mix(c, vec3(.73, .62, .27), rip * step(.5, f));
    c = mix(c, vec3(.11, .02, .05), step(-.3, pr));
    sun = 1.;
  }
  if (uB.w > 0.) { // the call: a ring running out from the hero, each side taking its colour behind it
    float ring = length(p.xz * vec2(1., .75)) - uB.z, inside = step(ring, 0.) * uB.w;
    c = mix(c, side > .5 ? vec3(1.1, .84, .16) : vec3(.66, .3, 1.), inside * .34 * step(.57, a));
    c = mix(c, side > .5 ? vec3(2.4, 1.9, .5) : vec3(1.6, .8, 2.4), step(abs(ring), .09 + t * .004) * uB.w);
    c = mix(c, side > .5 ? vec3(1.8, 1.3, .2) : vec3(1.1, .4, 1.8), step(abs(ring + .55), .04 + t * .002) * uB.w);
  }
  c = mix(c, c * vec3(.2, .1, .46) + vec3(.01, 0., .035), dk);
  // the shadow's edge as it races
  float edge = step(abs(dist - uA.z), .14 + t * .006) * E * step(1., uA.z) * step(uA.z, 45.);
  c = mix(c, vec3(2., .25, .9), edge);
  float lw = .045 + t * .0015 + .02 * E, on_ = max(step(0., pr + step(uA.y, 0.)), E);
  c = mix(c, INKC, (1. - smoothstep(lw * 2.1, lw * 2.7, a)) * on_);
  c = mix(c, vec3(2.4, 2.1, .95), (1. - smoothstep(lw, lw * 1.35, a)) * on_);
  float dash = smoothstep(.6, .95, fract((p.z + uT * 26.) / 6.));
  c += vec3(1., .6, .12) * exp(-a / (.2 + t * .005 + dash * .2 + .35 * E)) * (.42 + .6 * dash + .5 * E) * uB.x * on_;
  return vec4(c, m == 0 ? ink * .6 : ink);
}
vec4 air(vec3 rd, float t) {
  if (t >= 1e4) return vec4(sky(rd), 1.);
  float E = uA.w, ang = acos(clamp(dot(rd, S), -1., 1.));
  float f = clamp((t - 14.) / 90., 0., .45);
  f = mix(f, floor(f * 6. + .5) / 6., .65);
  vec3 col = mix(vec3(1., .66, .24), vec3(.34, .08, .56), smoothstep(.1, .75, ang));
  // shafts from the breach
  vec3 w = normalize(cross(S, vec3(0, 1, 0))), v = cross(w, S);
  float az = atan(dot(rd, v), dot(rd, w));
  float shaft = smoothstep(.2, .5, sin(az * 11. + uT * .35 + 2.5 * noise(vec2(az * 4., uT * .2)))) * exp(-ang * 2.6) * smoothstep(4., 30., t);
  float al = min(f + shaft * .3 + .5 * exp(-ang * 8.) * smoothstep(8., 30., t), .8);
  col = mix(col, vec3(1., .86, .4), shaft);
  col = mix(col, vec3(.09, .012, .22), E);
  al *= 1. - .35 * E;
  return vec4(col, al);
}`;

// ---- the camera -----------------------------------------------------------------------------------------------------------------
// t, eye, target, fov, roll
const CAM = [
  [3.75, 0.3, 0.5, 8.3, 0.03, 1.66, 0, 40, -0.15],
  [4.05, 0.22, 0.32, 6.1, 0.02, 1.45, -1, 54, -0.09],
  [4.34, 0.36, 0.24, 3.7, 0.16, 1.62, -2, 66, 0.03],
  [4.56, 0.8, 0.85, 3.45, 0.42, 1.9, -3, 61, 0.08],
  [4.8, 0.95, 1.85, 3.65, 0.68, 2.1, -6, 57, 0.035],
  [4.96, 0.95, 1.3, 4.0, 0.95, 4.6, -11, 64, 0.01],
  [5.14, 0.8, 0.36, 4.3, 1.9, 13.4, -24, 80, -0.07],
  [5.28, 0.76, 0.3, 4.35, 2.05, 14.8, -24, 82, -0.085],
  [5.62, 0.72, 0.3, 3.95, 2.1, 14.4, -24, 79, -0.065],
];
// degrees round the hero, from behind it (0) to its face (180)
const azimuth = (t) => (t < SWING ? 15 : mix(24, 172, smooth(SWING, FACED, t)));
export function view(t) {
  const [ex, ey, ez, tx, ty, tz, fov, roll] = track(CAM, Math.min(t, SWING));
  if (t <= SWING) return { eye: [ex, ey, ez], to: [tx, ty, tz], fov, roll };
  const u = smooth(SWING, FACED, t), az = (mix(21, 172, u) * Math.PI) / 180;
  const R0 = Math.hypot(ex, ez), a0 = Math.atan2(ex, ez);
  const push = ramp(FACED - 0.08, HIT, t), kick = t < HIT ? 0 : outBack(ramp(HIT, HIT + 0.14, t));
  const R = mix(R0, 2.66, outCubic(ramp(SWING, 5.9, t))) - 0.6 * push ** 1.4 + 0.3 * kick - 0.3 * outCubic(ramp(HIT + 0.14, 6.7, t)), ang = mix(a0, az, u);
  const home = outCubic(ramp(SWING, 5.68, t)), to = [mix(tx, -0.05, home), mix(ty, 1.8, home), mix(tz, 0, home)];
  return { eye: [R * Math.sin(ang), mix(ey, 1.55, u), R * Math.cos(ang)], to, fov: mix(fov, 40, home) - 2 * push + 3 * kick, roll: roll + 0.2 * Math.sin(Math.PI * u) - 0.02 * u - 0.07 * push + 0.09 * kick };
}

// ---- painting the drawings into this light ----------------------------------------------------------------------------------------
const through = (P, fill, line) => ({ with: (f, d) => P.with(f, d), fill: (p, o = {}) => fill(p, o), line: (p, w, c, o = {}) => line(p, w, c, o) });
// every paint drawn toward col by k; lights (arrays, additive) left alone. rim: what the edges burn with instead
function tint(P, col, k, rim) {
  const h = (c) => (c && !Array.isArray(c) ? mixc(c, col, /^#(f6e9b8|b9a046)/i.test(c) ? k * 0.62 : k) : c);
  return through(P,
    (p, o) => P.fill(p, o.add ? o : { ...o, col: h(o.col ?? "#000000"), col2: h(o.col2), shade: h(o.shade), ...(rim && o.rim ? { rim, rimDir: [0.2, -1], rimW: (o.rimW ?? 6) * 1.2 } : { rim: h(o.rim) }) }),
    (p, w, c, o) => P.line(p, w, o.add ? c : h(c), o));
}
const ngon = (x, y, rx, ry, n = 18, a0 = 0) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos(a0 + (i / n) * 6.2832), y + ry * Math.sin(a0 + (i / n) * 6.2832)]);

// ---- the hero from behind ---------------------------------------------------------------------------------------------------------
const DOWN_ARM = [[834, 452], [935, 590], [925, 735], "fist", -3.2, 1.05];
const UP_ARM = [[834, 452], [1052, 372], [1085, 150], "open", 0.16, 1.45];
const LEFT_ARM = [[446, 452], [318, 596], [330, 756], "fist", 2.9, 1.05];
const LEFT_OUT = [[446, 452], [250, 478], [62, 420], "one", -1.45, 1.5];
function backHead(P, o) {
  const rim = o.rim, t = o.t;
  // whiskers past both cheeks, and the right cheek and nose tip, the head turned a little to that side
  for (const [a, b, c] of [[[540, 300], [472, 296], [414, 318]], [[542, 318], [480, 330], [430, 362]], [[548, 332], [504, 356], [472, 392]], [[760, 300], [840, 292], [902, 306]], [[762, 320], [838, 330], [892, 362]]]) { const w = 5 * Math.sin(t * 7 + a[1]); P.line([a, [b[0], b[1] + w], [c[0], c[1] + 2 * w]], [5, 3.4, 0], "#fff6ea"); }
  P.fill(ngon(770, 312, 44, 34), { col: "#fff0da", col2: "#c9b4c6", grad: [770, 280, 770, 346], hard: 0.7, ink: INK, inkW: 5, rim, rimW: 7, rimDir: [0.8, -0.6] });
  P.fill(ngon(808, 290, 14, 11, 10), { col: "#2c2040", ink: INK, inkW: 3 });
  P.fill(SKULL, { col: "#a79fb6", col2: "#584d78", grad: [690, 110, 590, 380], hard: 0.55, jag: 26, ink: INK, inkW: 6, rim, rimW: 16, rimDir: [0.8, -0.6], tex: 0.35 });
  P.fill(ngon(625, 392, 160, 120), { clip: SKULL, col: "#3f355f", a1: 0.85 });
  for (let i = 0; i < 40; i++) { const x = 530 + 230 * hash(i + 4), y = 250 + 120 * hash(i + 31); P.line([[x, y], [x - 3 + 6 * hash(i), y + 14]], [3.4, 0], i % 3 ? "#2c2444" : "#c9c2d6", { clip: SKULL }); }
  for (const m of [(p) => p, flip]) {
    const q = m([[490, 262, 1], [498, 184], [524, 132], [570, 100], [606, 110, 1], [588, 170], [566, 232], [548, 270, 1]]);
    P.fill(q, { clip: SKULL, col: "#2b2168", col2: "#4a3f86", grad: [560, 110, 510, 260], hard: 0.5, a1: 0.95 });
    for (let i = 0; i < 90; i++) { const x = 514 + 84 * hash(i + 7), y = 126 + 130 * hash(i + 201); P.line(m([[x, y], [x - 1, y + 5]]), [3, 0], i % 4 ? "#1c1350" : "#9d92e0", { clip: q }); }
    P.line(m([[504, 236], [522, 196], [550, 162], [592, 132]]), [0, 6, 5, 0], "#d9d2dc", { clip: SKULL });
  }
  // the eye's corner past the cheek
  P.fill(ngon(760, 224, 15, 27), { clip: SKULL, col: "#f6f0ff", ink: INK, inkW: 5 });
  P.fill(ngon(764, 228, 10, 20), { clip: SKULL, col: "#9440ff", col2: "#1d0648", grad: [764, 244, 764, 208], hard: 0.4 });
  P.fill(ngon(761, 218, 4, 5, 8), { col: [1.8, 1.7, 1.9] });
  P.line([[736, 188], [762, 186], [784, 196]], [6, 15, 6], HAIR.deep);
  // the flat crest from behind: dead level on top, its clumps falling to points on the nape
  const C = [[514, 196, 1], [492, 100], [472, 12, 1], [516, -34, 1], [808, -62, 1], [822, -20, 1], [790, 76], [764, 188, 1], [734, 164, 1], [708, 226, 1], [678, 188, 1], [648, 252, 1], [614, 192, 1], [586, 232, 1], [558, 172, 1], [530, 214, 1]];
  P.fill(C, { col: HAIR.mid, col2: HAIR.deep, grad: [720, -20, 560, 200], hard: 0.6, jag: 30, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [0.6, -0.8], tex: 0.35 });
  P.fill([[472, 12, 1], [516, -34, 1], [808, -62, 1], [822, -28, 1], [650, -14], [506, 14, 1]], { col: HAIR.lit, ink: INK, inkW: 4.5, rim, rimW: 7, rimDir: [0, -1] });
  for (const [bx, tx, ex] of [[540, 520, 530], [578, 566, 586], [618, 616, 648], [666, 676, 708], [710, 728, 764], [746, 776, 790]]) {
    const sw = 4 * Math.sin(t * 8 + bx);
    P.line([[tx + sw, 4 - (tx - 500) * 0.1], [(tx + ex) / 2 + 12, 92], [ex, 186]], [3, 9, 0], INK, { clip: C });
    P.line([[tx - 16 + sw, 14 - (tx - 500) * 0.1], [tx - 8, 66], [bx + 4, 112]], [0, 10, 0], HAIR.hi, { clip: C });
    P.line([[bx - 4, 130], [bx, 150], [bx + 6, 166]], [0, 6, 0], HAIR.lit, { clip: C });
  }
  P.line([[822, -20], [804, 40], [790, 76], [774, 140], [764, 188]], [0, 10, 9, 8, 0], rim, { wob: 0.4 });
  P.line([[766, 196], [776, 250], [772, 296]], [0, 9, 0], rim, { wob: 0.4 });
  for (let i = 0; i < 9; i++) { const x = 500 + i * 36; P.line([[x + 10, -20 - (x - 500) * 0.1], [x - 2 + 6 * hash(i), 12 - (x - 500) * 0.1]], [4, 0], i % 2 ? HAIR.hi : HAIR.deep); }
}
// the standing collar from behind
function backCollar(P, o) {
  const q = [[640, 392], [560, 368], [452, 262, 1], [478, 344], [500, 446, 1], [570, 470], [640, 478], [710, 470], [780, 446, 1], [802, 344], [828, 262, 1], [720, 368]];
  P.fill(q, { col: MAG.base, col2: MAG.dark, grad: [640, 340, 640, 480], hard: 0.6, ink: INK, inkW: 6, rim: o.rim, rimW: 11, rimDir: [0.5, -0.85], shade: MAG.deep, shadeW: 22, light: [0.5, -0.86], tex: 0.3 });
  P.line([[456, 268], [560, 368], [640, 392], [720, 368], [824, 268]], [7, 9, 7], GOLD.base);
  P.line([[640, 396], [640, 476]], [6, 3], INK, { clip: q });
  for (const s of [-1, 1]) P.line([[640 + s * 150, 320], [640 + s * 110, 420], [640 + s * 70, 466]], [0, 9, 0], MAG.lit, { clip: q });
}
// raise 0..1: the flipper goes up and calls one side. point 0..1: the other flings out to the other. look: the head turned to a side
export function backFigure(P, o) {
  const { t = 0, raise = 0, point = 0, look, rim = "#ffcf4a" } = o, q = { ...o, rim };
  const pose = (a, b, k, swap) => [a[0], [mix(a[1][0], b[1][0], k), mix(a[1][1], b[1][1], k)], [mix(a[2][0], b[2][0], k), mix(a[2][1], b[2][1], k)], k > swap ? b[3] : a[3], mix(a[4], b[4], k), mix(a[5], b[5], k)];
  const A = pose(DOWN_ARM, UP_ARM, raise, 0.45);
  legs(P, "drop", q);
  P.with(belly, () => cape(P, { ...q, wind: o.wind ?? 2 }));
  P.with(barrel, () => { arm(P, "L", pose(LEFT_ARM, LEFT_OUT, point, 0.45), q); });
  P.with((x, y) => barrel(x, y - DROP), () => P.with((x, y) => place(x, y), () => {
    if (look) return head(P, { t, view: "side", flip: look < 0, expression: "shout", jaw: 0.75, wind: 3, rim, glow: 1.6 });
    const tilt = -0.06 * raise, c = Math.cos(tilt), s = Math.sin(tilt);
    P.with((x, y) => [640 + (x - 640) * c - (y - 390) * s, 390 + (x - 640) * s + (y - 390) * c], () => backHead(P, q));
  }));
  P.with(barrel, () => { backCollar(P, q); shoulders(P, 0.4); arm(P, "R", A, { ...q, heavy: raise > 0.45 }); });
  // the cord hangs from the raised flipper, true and swinging a little
  const [wx, wy] = barrel(A[2][0], A[2][1]), ang = A[4], tip = [wx + Math.sin(ang) * 150 + 62, wy - Math.cos(ang) * 150 + 30];
  if (raise > 0.5) {
    const sw = 40 * Math.sin((t - 4.75) * 9) * Math.exp(-(t - 4.75) * 3);
    // over the tip of the flipper, then down clear of it
    P.line([[wx + Math.sin(ang) * 150, wy - Math.cos(ang) * 150 + 6], [tip[0], tip[1] + 14]], [8, 8], INK);
    P.line([[wx + Math.sin(ang) * 150, wy - Math.cos(ang) * 150 + 6], [tip[0], tip[1] + 14]], [4, 4], GOLD.hot);
    P.with((x, y) => [x + sw * ramp(tip[1], tip[1] + 560, y), y], () => plumbLine(P, tip[0], tip[1] + 14, 520, { size: 0.9, halo: 0.6, glow: 1.4 }));
  }
}

// ---- the SMEAR, climbing ----------------------------------------------------------------------------------------------------------
const MONSTER = { ax: 640, foot: 760, px: 700, m: 33.5 };
const climbed = (t) => ramp(4.34, 5.18, t) ** 1.3 * 0.999;
const SHAPES = { loom: { w: 1, h: 1, lean: 0 }, rear: { w: 0.9, h: 1.12, lean: 0.16 }, lunge: { w: 1.08, h: 0.92, lean: -0.26 } };
// its three eyes open one after another once the sun is gone: [x, y, r, when] on its own sheet
const EYES = [[650, 228, 20, 5.17], [540, 312, 36, 5.25], [748, 286, 46, 5.33]];
// against the light: its body gone to one dark value, a furnace left in its mouth, the light only on its upper edges
function backlit(P, t, k, E) {
  const dark = "#0d0219", h = (c) => (!c || Array.isArray(c) ? c : c === "#e8782a" ? mixc("#8a1a6c", dark, E) : c === "#24090c" ? mixc("#220838", dark, E) : mixc(c, dark, k));
  return through(P,
    (p, o) => {
      if (o.add) return P.fill(p, o);
      if (Array.isArray(o.col) && o.col[0] === 1.9) { const e = EYES.find((q) => q[0] === p[1][0]); return P.fill(p, { ...o, col: e && t >= e[3] ? [2.4, 2.0, 0.7] : "#4a1226", ink: dark }); }
      if (o.col === "#1a0408") return P.fill(p, { ...o, col: mixc("#1a0408", "#ffd23a", E), col2: mixc("#1a0408", "#a4083c", E), grad: [640, 600, 640, 420], hard: 0.3, ink: dark, inkW: 10 });
      if (o.col === "#f6e9b8") return P.fill(p, { ...o, col: mixc(mixc(o.col, dark, 0.5 * (1 - E)), "#fff6d8", E), col2: mixc(mixc(o.col2 ?? o.col, dark, 0.5 * (1 - E)), "#ffb04a", E), ink: dark });
      P.fill(p, { ...o, col: h(o.col ?? "#000000"), col2: h(o.col2), shade: h(o.shade), ink: h(o.ink ?? INK), ...(o.rim ? { rim: E > 0.3 ? [2.3, 1.2, 0.25] : "#ffae34", rimDir: [0, -1], rimW: o.rimW * 0.8 } : {}) });
    },
    (p, w, c, o) => P.line(p, w, o.add ? c : h(c), o));
}
function monster(F, V, t, E) {
  const rise = climbed(t), cam = stand(F, V, MON, MONSTER), d = twos(t);
  if (t < 4.36 || cam.z < 3) return;
  const lunge = inCubic(ramp(5.48, 5.7, t));
  const up = 1 + 0.2 * Math.sin(Math.PI * rise) + 0.04 * Math.sin(d * 5) * E, sink = (1 - rise) * 800;
  const pose = t < 4.92 ? "loom" : t < 5.52 ? "rear" : "lunge", A = SHAPES[pose];
  const tip = -0.34 * lunge, c = Math.cos(tip), s = Math.sin(tip), grow = 1 + 0.8 * lunge;
  // a point of its drawing, as it stands now
  const rig = (x, y) => { const u = (x - 640) * grow, v = (y - 760) * up * grow + sink * grow; return [640 + u * c - v * s, 760 + u * s + v * c]; };
  const posed = (x, y) => rig(640 + (x - 640) * A.w + (700 - y) * A.lean, 700 + (y - 700) * A.h);
  // nothing of it shows below the floor: it comes up out of its own paint
  const draw = (Q) => Q.with((x, y) => [x, Math.min(y, 766 + 16 * Math.sin(x * 0.045 + t * 11))], () => Q.with(rig, () => smear(Q, { t: d, blur: mix(0.18, 0.06, ramp(4.5, 5.15, t)), pose, raise: mix(0.1, 1.85, smooth(4.86, 5.22, t)), edge: true })));
  // the sun it swallows burns out round its whole shape: two clean bands
  if (E > 0.1) [["#ff2a7a", 46], [[2.4, 1.75, 0.55], 20]].forEach(([col, off]) => F.cels((P) => {
    // only the big shapes make the outline: a thick ink on every speck would cost minutes a frame
    const big = (p) => Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0])) > 90 || Math.max(...p.map((q) => q[1])) - Math.min(...p.map((q) => q[1])) > 90;
    const S = through(P, (p, o) => { if (!o.add && !o.soft && !o.clip && big(p)) P.fill(p, { col, ink: col, inkW: off * 2 * E, inkV: 0.3, wob: 0 }); }, (p, w, _, o) => { if (!o.add && !o.clip && big(p) && Math.max(...[w].flat()) > 16) P.line(p, [w].flat().length > 1 ? w.map((v) => v + off * E) : w + off * E, col, { wob: 0 }); });
    draw(S);
  }, cam));
  F.cels((P) => draw(backlit(P, t, mix(0.84, 0.97, E), E)), cam);
  if (E <= 0.1) F.cels((P) => draw(through(P, (p, o) => { if (!o.add && !o.clip && o.inkW > 20) P.line([...p, p[0]], [11, 11], [1.8, 0.8, 0.2], { cut: p, wob: 0 }); }, () => {})), cam);
  // the furnace breathes out, and the eyes burn through the dark
  if (E > 0.3) F.cels((P) => {
    const [mx, my] = posed(646, 540);
    P.fill(ngon(mx, my, 150 * grow, 80 * grow, 18), { col: [1.4, 0.4, 0.05], add: 1, soft: 90, a1: 0.3 * E * ramp(5.2, 5.4, t), wob: 0 });
    for (const [ex, ey, r, born] of EYES) {
      const age = t - born;
      if (age < 0) continue;
      const [x, y] = posed(ex, ey), pop = 1 + 2.2 * Math.exp(-age * 14);
      P.fill(ngon(x, y, r * 1.9 * grow * pop, r * 1.2 * grow * pop, 14), { col: [1.3, 0.6, 0.05], add: 1, soft: r * 1.3, a1: 0.45, wob: 0 });
      P.line([[x - r * 2.5 * grow * pop, y], [x, y], [x + r * 2.5 * grow * pop, y]], [0, r * 0.2, 0], [2.6, 2.0, 0.8], { add: 1, a1: 0.75, wob: 0 });
    }
  }, cam);
  // the splash where it breaks the floor, and its slabs of paint flung up past the tiers
  if (t < 5.3) F.cels((P) => {
    const Q = E > 0.02 ? tint(P, "#170326", 0.92 * E) : P;
    for (let i = 0; i < 18; i++) {
      const born = 4.38 + 0.03 * i, age = t - born;
      if (age < 0 || age > 0.7) continue;
      const side = i % 2 ? 1 : -1, x0 = 640 + side * (300 + 260 * hash(i)), vx = side * 420 * hash(i + 3), vy = 700 + 700 * hash(i + 5), r = (16 + 30 * hash(i + 9)) * (1 - age);
      const x = x0 + vx * age, y = 760 - vy * age + 1500 * age * age;
      if (y > 750 || r < 4) continue;
      const col = ["#a8431c", "#5c1e14", "#7a2a18", "#3a1210"][i % 4], dir = Math.atan2(-vy + 3000 * age, vx), c = Math.cos(dir), s = Math.sin(dir);
      const q = Array.from({ length: 11 }, (_, j) => { const an = (j / 11) * 6.2832, k = r * (j % 2 ? 0.45 : 0.8 + 0.8 * hash(i * 11 + j)), u = Math.cos(an) * k * (Math.cos(an) < 0 ? 4.4 : 1.7), v = Math.sin(an) * k * 0.75; return [x + u * c - v * s, y + u * s + v * c, j % 2]; });
      Q.fill(q, { col, ink: INK, inkW: 4, wob: 2 });
    }
  }, cam);
}
// the rays of the sun behind it
function corona(F, V, t, E) {
  if (E <= 0.01) return;
  const c = project(V, [MON[0], 21 * climbed(t), MON[2]]);
  if (c.z < 1) return;
  const R = 15 * c.k, grow = outBack(ramp(5.08, 5.34, t));
  F.cels((P) => {
    for (let i = 0; i < 20; i++) {
      const an = (i / 20) * 6.2832 + t * 0.22 + 0.2 * hash(i), w = 0.03 + 0.07 * hash(i + 4) ** 2, L = R * (1.7 + 1.1 * hash(i + 8) ** 2) * grow, at2 = (d, r) => [c.x + r * Math.cos(an + d), c.y + r * Math.sin(an + d), 1];
      P.fill([at2(-w, R), at2(0, L), at2(w, R)], { col: i % 3 ? [2.3, 1.7, 0.55] : [2, 0.3, 0.9], a1: 0.9 * E, wob: 0 });
    }
  });
}

// ---- the wave: the SMEAR coming down on the lens, its hollow a mouth, its lip breaking into claws ------------------------------------
const RUST = { lit: "#e8782a", base: "#a8431c", dark: "#5c1e14", deep: "#24090c" };
function wave(P, t, k) {
  if (k <= 0) return;
  const d = twos(t, 24), slide = 1 - outCubic(k), wob = (x, y) => [x + 10 * Math.sin(y * 0.03 + d * 17), y + 8 * Math.sin(x * 0.021 + d * 13)];
  P.with((x, y) => { const [u, v] = wob(x, y); return [u + 760 * slide, v - 190 * slide + 30 * slide * slide]; }, () => {
    const body = [[1420, 800, 1], [1420, -90, 1], [1000, -100], [760, -52], [560, 6], [432, 78], [368, 176, 1], [458, 128], [580, 102], [720, 104], [860, 138], [966, 208], [1042, 310], [1092, 450], [1116, 610], [1150, 800, 1]];
    P.fill(body, { col: INK, ink: INK, inkW: 30 });
    P.fill(body, { col: RUST.base, col2: RUST.deep, grad: [900, 0, 1300, 640], hard: 0.55, jag: 80, ink: INK, inkW: 10, rim: [2.3, 1.3, 0.35], rimW: 18, rimDir: [-0.6, 0.8], shade: RUST.deep, shadeW: 50, light: [0.6, -0.8], tex: 0.7 });
    // slabs sliding round the curl
    for (let i = 0; i < 26; i++) {
      const u = hash(i + 4), r = 1.0 + 0.09 * i, a = [[500 + 30 * u, 120 - 3 * i], [760, -40 + 22 * (i % 13)], [1010, 30 + 26 * (i % 17)], [1180, 170 + 30 * i], [1250, 420 + 20 * i]];
      P.line(a.slice(i % 2, 3 + (i % 3)).map(([x, y]) => [x + 40 * u * r * 0.3, y + 30 * Math.sin(d * 11 + i)]), [0, 10 + 22 * hash(i + 9) ** 2, 0], [RUST.lit, RUST.dark, "#b9a046", RUST.deep, "#f2167f"][i % 5], { clip: body });
    }
    P.line([[1400, 60], [1060, -20], [760, 0], [540, 70], [420, 150]], [40, 30, 0], RUST.lit, { clip: body });
    // the teeth along the hollow
    const lip = [[400, 168], [500, 118], [620, 100], [740, 108], [860, 140], [956, 204], [1032, 300], [1084, 430], [1112, 590], [1140, 760]];
    for (let i = 0; i < lip.length - 1; i++) {
      const [ax, ay] = lip[i], [bx, by] = lip[i + 1], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l;
      for (const u of [0.25, 0.75]) {
        const x = mix(ax, bx, u), y = mix(ay, by, u), w = l * 0.23, len = (38 + 46 * hash(i * 2 + u * 4)) * (i < 1 ? 0.6 : 1);
        P.fill([[x - (bx - ax) / l * w, y - (by - ay) / l * w, 1], [x + (bx - ax) / l * w, y + (by - ay) / l * w, 1], [x + nx * len, y + ny * len, 1]], { col: "#f6e9b8", col2: "#b9a046", grad: [x, y, x + nx * len, y + ny * len], hard: 0.6, ink: INK, inkW: 5 });
      }
    }
    // the lip's claws, hooked like the foam of a great wave
    for (let i = 0; i < 11; i++) {
      const u = i / 10, x = mix(820, 372, u) - 14 * Math.sin(u * 3), y = -62 + 232 * u ** 1.7, r = (38 + 58 * hash(i + 2)) * (0.75 + 0.5 * u), a = 2.55 - 0.75 * u + 0.22 * Math.sin(d * 9 + i);
      const c = Math.cos(a), s = Math.sin(a), q = (px, py) => [x + r * (px * c - py * s), y + r * (px * s + py * c)];
      P.fill([q(-0.35, -0.42), q(0.55, -0.34), q(1.2, -0.02), q(1.55, 0.5), [...q(1.66, 0.9), 1], q(1.12, 0.52), q(0.55, 0.32), q(-0.3, 0.42)], { col: i % 2 ? "#f6e9b8" : "#e8782a", col2: RUST.base, grad: [...q(1.3, 0.5), ...q(0, 0)], hard: 0.5, ink: INK, inkW: 7 });
    }
    // three eyes on the curl, glaring down
    for (const [x, y, r, tl] of [[690, 36, 30, -16], [886, 76, 48, 20], [1076, 196, 38, 30]]) {
      P.fill(ngon(x, y, r * 2.6, r * 1.8, 14), { col: [1.5, 0.7, 0.1], add: 1, soft: r * 1.6, a1: 0.7, wob: 0 });
      const q = [[x - r * 1.7, y - tl, 1], [x, y - r], [x + r * 1.7, y + tl, 1], [x, y + r * 0.8]];
      P.fill(q, { col: [1.9, 1.6, 0.6], ink: INK, inkW: 9 });
      P.fill([[x - 7 - 10, y - r * 0.6, 1], [x + 7 - 14, y - r * 0.6, 1], [x + 7 - 12, y + r * 0.6, 1], [x - 7 - 12, y + r * 0.6, 1]], { col: INK, clip: q });
    }
  });
}

// ---- the jaws ---------------------------------------------------------------------------------------------------------------------
// the throat behind the hero and the two jaws closing round it. come 0..1: how far they are in; k 0..1: wide to shut
const jawUp = (k, come) => (x) => mix(-70, 182, k) - 270 * (1 - come) + 330 * ((x - 640) / 700) ** 2;
const jawLow = (k, come) => (x) => mix(818, 566, k) + 270 * (1 - come) - 300 * ((x - 640) / 700) ** 2;
function throat(P, t, come) {
  if (come <= 0) return;
  P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: "#170312", a1: 0.96 * come, wob: 0 });
  for (const [rx, ry, col, soft] of [[650, 430, "#3d0524", 10], [500, 340, "#6e0a30", 8], [350, 250, "#b01a26", 30], [190, 140, "#ff6a1e", 90]]) P.fill(ngon(640, 370, rx * (1 + 0.02 * Math.sin(t * 17 + rx)), ry, 30), { col, a1: come, soft, wob: 2 });
  for (let i = 0; i < 26; i++) {
    const an = (i / 26) * 6.2832 + 0.2 * hash(i), r0 = 260 + 120 * hash(i + 2), at2 = (r, d = 0) => [640 + r * Math.cos(an + d), 370 + r * 0.66 * Math.sin(an + d)];
    P.line([at2(r0), at2(r0 + 190, 0.05), at2(r0 + 560, 0.02)], [0, 16 + 20 * hash(i + 5), 4], i % 3 ? "#230318" : "#d8332a", { a1: 0.85 * come, wob: 1 });
  }
}
// one fang of a jaw: where its root is, how long and wide it is, and a frame across and into the mouth
function fangAt(edge, dir, i, tremble) {
  const y = (x) => edge(x) + tremble * dir, x = -30 + i * 98 + (dir < 0 ? 49 : 0), slope = (y(x + 4) - y(x - 4)) / 8, l = Math.hypot(1, slope), nx = (-slope * dir) / l, ny = dir / l;
  const fang = i % 4 === (dir > 0 ? 1 : 2) ? 1.75 : 1, len = (62 + 42 * hash(i * 3 + dir)) * fang, w = (30 + 10 * hash(i + 7 * dir)) * (fang > 1 ? 1.3 : 1);
  return [x, len, w, (u, v) => [x + u + nx * v, y(x + u) - dir * 16 + ny * v]];
}
function jaws(P, t, k, come) {
  if (come <= 0) return;
  const d = twos(t, 24), tremble = 5 * k * Math.sin(d * 71);
  for (const [edge, dir] of [[jawUp(k, come), 1], [jawLow(k, come), -1]]) {
    const xs = Array.from({ length: 19 }, (_, i) => -130 + i * 86), y = (x) => edge(x) + tremble * dir;
    const flesh = [...xs.map((x) => [x, y(x)]), [1420, dir > 0 ? -500 : 1220, 1], [-130, dir > 0 ? -500 : 1220, 1]];
    P.fill(flesh, { col: "#2a0620", col2: "#0d0219", grad: [640, y(640), 640, y(640) - dir * 260], hard: 0.4, ink: INK, inkW: 10, tex: 0.5 });
    const lip = xs.map((x) => [x, y(x) - dir * 20]);
    P.line(lip, [66, 66], INK); P.line(lip, [48, 48], "#a30f3c"); P.line(lip.map(([a, b]) => [a, b - dir * 13]), [9, 9], "#ff4a6a");
    for (let i = 0; i < 15; i++) {
      const [x, len, w, at2] = fangAt(edge, dir, i, tremble), bend = -(x - 640) * 0.075;
      // the gum swells up round each root
      P.fill(ngon(...at2(0, -4), w * 1.5, 28, 14), { col: "#a30f3c", wob: 3 });
      const tooth = [[...at2(-w, 0), 1], at2(-w * 0.74 + bend * 0.1, len * 0.42), at2(bend * 0.55 - w * 0.24, len * 0.8), [...at2(bend, len + 18), 1], at2(bend * 0.45 + w * 0.3, len * 0.62), at2(w * 0.74, len * 0.28), [...at2(w, 0), 1]];
      P.fill(tooth, { col: "#e9a86a", col2: "#fff8e8", grad: [...at2(0, 0), ...at2(0, len * 0.6)], hard: 0.3, ink: INK, inkW: 8, rim: "#ffffff", rimW: 9, rimDir: [-0.8, 0] });
      P.fill([at2(w * 0.12, -10), at2(w * 1.4, 0), at2(w * 0.9, len * 0.4), [...at2(bend, len + 18), 1], at2(bend * 0.6, len * 0.62), at2(w * 0.2, len * 0.3)], { clip: tooth, col: "#8a4a9a", wob: 0 });
      P.line([at2(-w * 0.3, len * 0.1), at2(-w * 0.28 + bend * 0.3, len * 0.55)], [0, 5, 0], "#c9785a", { clip: tooth });
    }
    P.line(xs.map((x) => [x, y(x) - dir * 34]), [14, 14], "#5a0628", { a1: 0.9 });
  }
  // spit hanging off the upper fangs, each with its drop
  for (const [i, L, w] of [[1, 150, 1], [2, 80, 0.6], [12, 112, 0.85], [13, 62, 0.6]]) {
    const a = fangAt(jawUp(k, come), 1, i, 0), [x, y] = a[3](-(a[0] - 640) * 0.075, a[1] + 8), len = L * (0.75 + 0.4 * k) * (1 + 0.1 * Math.sin(d * 8 + i)), sw = 9 * Math.sin(d * 6 + i * 2);
    P.line([[x, y], [x + sw * 0.4, y + len * 0.5], [x + sw, y + len]], [17 * w, 3.5 * w, 7 * w], "#ffd9bd", { a1: 0.92, wob: 0.6 });
    P.fill([[x + sw, y + len - 14 * w, 1], [x + sw + 11 * w, y + len + 9 * w], [x + sw, y + len + 19 * w], [x + sw - 11 * w, y + len + 9 * w]], { col: "#fff3e4", ink: "#a30f3c", inkW: 4, wob: 0 });
  }
  // two of its eyes, coming down with the upper jaw
  const top = jawUp(k, come);
  for (const [x, lean] of [[150, 24], [1130, -24]]) {
    const ey = top(x) - 128, r = 34, q = [[x - r * 2, ey - lean, 1], [x, ey - r], [x + r * 2, ey + lean, 1], [x, ey + r * 0.75]];
    P.fill(ngon(x, ey, r * 3, r * 2, 16), { col: [1.5, 0.6, 0.06], add: 1, soft: r * 1.6, a1: 0.6, wob: 0 });
    P.fill(q, { col: [2.4, 1.95, 0.65], ink: INK, inkW: 10 });
    P.fill([[x - 7, ey - r, 1], [x + 7, ey - r, 1], [x + 7, ey + r, 1], [x - 7, ey + r, 1]], { col: INK, clip: q });
  }
}

// ---- the claw across the lens -------------------------------------------------------------------------------------------------------
const RAKES = [1010, 1096, 1184, 1276].map((x, i) => [[x + 420 + 20 * i, -90 - 10 * i], [x + 190, 140], [x + 10, 420], [x - 260 - 30 * i, 800 + 20 * i]]);
const bez = (q, u) => q.reduce((v, p, i) => { const b = [1, 3, 3, 1][i] * u ** i * (1 - u) ** (3 - i); return [v[0] + p[0] * b, v[1] + p[1] * b]; }, [0, 0]);
// g 0..1: how far the claw has got; age since the hit
function rakes(P, t, g, o = {}) {
  if (g <= 0) return;
  const age = Math.max(0, t - HIT), thin = 1 - 0.66 * smooth(0.04, 0.34, age), drift = 30 * age;
  RAKES.forEach((q, i) => {
    const gi = Math.min(1, g * (1 + 0.1 * (i % 2))), N = 24;
    const spine = Array.from({ length: N + 1 }, (_, j) => { const u = j / N, [x, y] = bez(q, u * gi), [x2, y2] = bez(q, Math.min(1, u * gi + 0.02)), l = Math.hypot(x2 - x, y2 - y) || 1; return { x: x - drift, y: y + drift * 0.6, nx: -(y2 - y) / l, ny: (x2 - x) / l, u }; });
    const W = [34, 52, 44, 24][i] * thin;
    const rip = (k, jag, shift) => [1, -1].flatMap((side) => (side > 0 ? spine : [...spine].reverse()).map(({ x, y, nx, ny, u }) => {
      const j = Math.round(u * N), w = W * k * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)) ** 0.8 * (1 + jag * (hash(j * 3 + i * 17 + side) - 0.35) * (j % 2 ? 1.6 : 0.4));
      return [x + nx * (side * w * 0.5 + shift), y + ny * (side * w * 0.5 + shift), 1];
    }));
    if (o.ink) { P.fill(rip(1.7, 0.9, 0), { col: o.ink, wob: 0 }); if (o.core) P.fill(rip(0.5, 0.6, 0), { col: o.core, wob: 0 }); return; }
    P.fill(rip(2.6, 0.5, 0), { col: [1.5, 0.3, 0.08], add: 1, soft: 24, a1: 0.45 * thin, wob: 0 });
    P.fill(rip(1.55, 1.1, -5), { col: [2.2, 1.9, 1.3], wob: 1 });
    P.fill(rip(1.3, 1.0, 6), { col: "#ff6a2a", wob: 1 });
    P.fill(rip(0.92, 0.8, 0), { col: "#12021a", wob: 1 });
    // splinters off the torn edge
    for (let j = 0; j < 7; j++) { const at_ = spine[3 + Math.floor(17 * hash(i * 9 + j))], side = j % 2 ? 1 : -1, L = (20 + 60 * hash(j + i * 5)) * thin, out = W * 0.7 + 26 * age * (1 + j), x = at_.x + at_.nx * side * out, y = at_.y + at_.ny * side * out + 180 * age * age; P.fill([[x, y, 1], [x + at_.ny * L, y - at_.nx * L, 1], [x + at_.nx * side * L * 0.35, y + at_.ny * side * L * 0.35, 1]], { col: j % 3 ? [2.2, 1.9, 1.3] : "#ff6a2a", ink: INK, inkW: 3 }); }
  });
}
// the brush-claw itself, at the head of the rakes
function claw(P, t, g) {
  if (g <= 0 || g >= 1) return;
  const [x, y] = bez(RAKES[1], g), [x2, y2] = bez(RAKES[1], g - 0.06), a = Math.atan2(y - y2, x - x2), c = Math.cos(a), s = Math.sin(a);
  P.with((px, py) => [x + 0.8 * (px * c - py * s), y + 0.8 * (px * s + py * c)], () => {
    P.fill([[-900, -100, 1], [-160, -90], [-60, -150], [-40, 150], [-160, 96], [-900, 70, 1]], { col: RUST.base, col2: RUST.deep, grad: [-60, -100, -60, 120], hard: 0.6, ink: INK, inkW: 14, rim: RUST.lit, rimW: 24, rimDir: [0, -1], tex: 0.6 });
    for (let i = 0; i < 5; i++) {
      const v = -160 + i * 80, bend = 40 + 26 * hash(i);
      P.fill([[-70, v - 36], [90, v - 34], [230, v - 4], [300, v + bend, 1], [190, v + 18], [70, v + 34], [-70, v + 36]], { col: i % 2 ? "#b9a046" : RUST.lit, col2: RUST.dark, grad: [200, v, -60, v], hard: 0.6, ink: INK, inkW: 10 });
    }
  });
}

// the impact: two inks, on ones
function impact(F, V, t, n) {
  const paper = n === 0 ? "#fff6d8" : "#14041f", ink = n === 0 ? "#14041f" : "#ffd23a";
  const H = stand(F, V, [0, 0, 0], { ax: 640, foot: FOOT, px: 1400, m: HERO_M }), cam = { ...H, zoom: H.zoom * (n === 0 ? 1.1 : 1.04) };
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: paper, wob: 0 });
    for (let i = 0; i < 46; i++) {
      const an = (i / 46) * 6.2832 + 0.1 * hash(i + n * 50), r = 300 + 190 * hash(i + 3), w = 0.015 + 0.04 * hash(i + 8) ** 2, at2 = (d, R) => [620 + R * Math.cos(an + d), 440 + R * Math.sin(an + d) * 0.75, 1];
      P.fill([at2(0, r), at2(w, 1500), at2(-w, 1500)], { col: i % 7 ? ink : "#f2167f", wob: 0 });
    }
  });
  const lum = (c) => { if (Array.isArray(c)) return 1; const v = parseInt(c.slice(1, 7), 16); return (0.3 * (v >> 16) + 0.59 * ((v >> 8) & 255) + 0.11 * (v & 255)) / 255; };
  const two = (P, light, dark) => { const k = (c) => (lum(c ?? "#000000") > 0.44 ? light : dark); return through(P, (p, o) => { if (!o.add && !o.soft) P.fill(p, { clip: o.clip, col: k(o.col), ink: dark, inkW: o.inkW ? Math.max(4, o.inkW) : 0, wob: o.wob }); }, (p, w, c, o) => { if (!o.add) P.line(p, w, k(c), { clip: o.clip }); }); };
  const hero = { t: 6.33, pose: "drop", line: false, expression: "power", view: "front", open: 0.62, wind: 4 };
  F.cels((P) => jaws(two(P, n === 0 ? "#fff6d8" : "#ffd23a", "#14041f"), t, 0.9, 1));
  for (const [dx, dy] of [[26, 0], [-26, 0], [0, -26], [19, -19], [-19, -19]]) F.cels((P) => P.with((x, y) => [x + dx, y + dy], () => figure(two(P, n === 0 ? "#14041f" : "#ffd23a", n === 0 ? "#14041f" : "#ffd23a"), hero)), cam);
  F.cels((P) => figure(two(P, n === 0 ? "#fff6d8" : "#ffd23a", "#14041f"), hero), cam);
  F.cels((P) => figure(through(P, (p, o) => { if (o.col === "#f6f0ff") P.fill(p, { col: [2.2, 1.9, 2.4], ink: "#14041f", inkW: 7, wob: 0 }); else if (o.col === "#1d0648") P.fill(p, { col: "#9440ff", ink: "#14041f", inkW: 4, wob: 0 }); else if (o.col === "#10031f") P.fill(p, { col: "#10031f", wob: 0 }); }, () => {}), hero), cam);
  F.cels((P) => rakes(P, t, 1, { ink: n === 0 ? "#14041f" : "#fff6d8", core: n === 0 ? "#fff6d8" : "#14041f" }));
}

// ---- the shot -----------------------------------------------------------------------------------------------------------------------
// the hero as one flat value, for the drawings dragged out by the swing and the hard edge round a small figure
const flat = (P, col, a1 = 1) => through(P, (p, o = {}) => { if (!o.add && !o.clip && !o.soft) P.fill(p, { col, ink: col, inkW: o.inkW ? 4 : 0, a1, wob: 0 }); }, (p, w, c, o = {}) => { if (!o.add && !o.clip) P.line(p, w, col, { a1, wob: 0 }); });
export function eclipse(F, t) {
  const n = Math.floor((t - HIT) * 24 + 0.05);
  // the ground shudders as the sun goes
  if (t >= 5.16 && t < 5.56) { const k = 10 * (1 - ramp(5.16, 5.56, t)), f = Math.floor(t * 24); F.jolt = [F.jolt[0] + k * (hash(f + 3) * 2 - 1), F.jolt[1] + k * (hash(f + 91) * 2 - 1)]; }
  const V = view(t), az = azimuth(t), d = twos(t);
  const bars = 0.12 * ramp(HIT, 6.62, t);
  if (n === 0 || n === 1) { impact(F, V, t, n); return { bloom: n ? 0.5 : 0, vig: 0.1, grain: 0.05, fringe: 0.02 }; }
  const E = smooth(4.98, 5.18, t);
  const front = t < 5.0 ? 0 : 44 * ramp(5.0, 5.34, t) ** 1.15;
  const call = t < 4.74 ? 0 : outCubic(ramp(4.74, 4.88, t)) * (1 - 0.85 * smooth(5.08, 5.3, t));
  const ringR = 16 * outCubic(ramp(4.74, 5.2, t)), ringA = t < 4.74 ? 0 : 1 - smooth(4.96, 5.24, t);
  // the sun is low in the breach until the SMEAR takes it up behind its head
  const from = view(Math.min(t, SWING)).eye, over = unit([MON[0], 22, MON[2]].map((v, i) => v - from[i])), k = smooth(4.6, 5.08, t), sun = unit(SUN.map((v, i) => mix(v, over[i], k)));
  const W = { t, a: [call, 12.5 * outCubic(ramp(4.2, 5.2, t)) + 0.01 * (t > 4.2), front, E], b: [1 + 0.5 * E, 0.35 + 1.4 * ramp(4.3, 5.2, t), ringR, ringA], c: [...sun, 0], d: [smooth(4.45, 4.95, t), 0, 0, 0] };
  const space_ = (far = 1e4) => march(F, "PL_BOWL", V, { ...W, far });
  space_();
  const mz = project(V, [MON[0], 6, MON[2]]).z;
  if (az < 75 && mz > 4) {
    corona(F, V, t, E);
    monster(F, V, t, E);
    space_(Math.max(1, mz - 4));
  }
  if (E > 0.2 && t < SWING + 0.08) F.cels((P) => {
    for (let i = 0; i < 44; i++) {
      const u = hash(i + 3), age = t - 5.06 - 0.2 * hash(i + 9), x = 40 + 1200 * u + 24 * Math.sin(t * 2 + i), y = 560 + 170 * hash(i + 5) - age * (130 + 520 * hash(i + 7) ** 2), r = (3 + 13 * hash(i + 11) ** 3) * E;
      if (age < 0 || y < 60 || y > 710) continue;
      const a = t * 3 * (hash(i) - 0.5) + i, c = Math.cos(a), sn = Math.sin(a);
      P.line([[x, y + r * (2 + 5 * hash(i))], [x, y]], [0, r * 0.5], [2, 1.2, 0.3], { a1: 0.6, wob: 0 });
      P.fill([[x + sn * r * 1.8, y - c * r * 1.8, 1], [x + c * r, y + sn * r, 1], [x - sn * r * 1.8, y + c * r * 1.8, 1], [x - c * r * 0.7, y - sn * r * 0.7, 1]], { col: i % 3 ? "#2a0f5c" : "#f4d9ff", ink: [2.2, 1.35, 0.35], inkW: 2.6, wob: 0 });
    }
  });
  // it comes over as a wave, behind the hero, and ends as a mouth: two jaws shutting round the face
  F.cels((P) => wave(tint(P, "#2a0b35", 0.2), t, t < 5.6 ? 0 : 0.86 * outCubic(ramp(5.69, 5.86, t)) - 0.86 * inCubic(ramp(5.87, 5.99, t))));
  const come = outCubic(ramp(5.8, 5.96, t)), shut = 0.3 * ramp(5.9, 6.08, t) + 0.3 * smooth(6.08, 6.24, t) + 0.4 * inCubic(ramp(6.2, HIT, t)) - 0.6 * outCubic(ramp(6.44, 6.68, t));
  if (come > 0) {
    F.cels((P) => throat(P, t, come));
    F.cels((P) => jaws(P, t, shut, come));
  }

  // the hero, on the line
  const H = stand(F, V, [0, 0, 0], { ax: 640, foot: FOOT, px: 1400, m: HERO_M });
  if (H.z > 0.4) {
    if (H.z > 1.2 && az < 120) F.cels((P) => P.fill(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.2832, p = project(V, [0.75 * Math.cos(a), 0.02, 0.45 * Math.sin(a) + 0.1]); return [p.x, p.y]; }), { col: "#12022a", a1: 0.7, soft: 10, wob: 0 }));
    const acting = act(t, { x: 640, foot: FOOT, top: -30, snap: 3.8, lag: 0.06, keys: [[3.75, 0, 0, 0], [4.46, 0, 0, 0], [4.54, 0.02, 0.08, 0.01], [4.66, -0.04, -0.045, -0.015], [4.9, 0.03, 0.01, 0.012], [5.08, -0.015, 0.045, 0], [5.56, 0, 0.02, 0]] });
    const look = t >= 4.75 && t < 4.91 ? -1 : t >= 4.91 && t < 5.08 ? 1 : 0;
    const back = (Q) => Q.with(acting, () => backFigure(Q, { t: d, raise: outBack(ramp(4.62, 4.76, t)), point: outBack(ramp(4.72, 4.86, t)), look, wind: 1.6 + 2.4 * ramp(4.4, 5.2, t), rim: E > 0.3 ? [2.4, 1.55, 0.4] : "#ffd45a" }));
    const profile = (Q) => Q.with(acting, () => figure(Q, { t: d, pose: "point", view: "side", expression: "power", wind: 4, gust: 1, rim: "#ffcf4a", glow: 1.3, outline: 14 }));
    const open = t < 6.08 ? 0.66 : t < HIT ? mix(0.66, 0.98, outBack(ramp(6.08, 6.18, t))) : mix(0.56, 0.8, smooth(HIT + 0.1, HIT + 0.3, t));
    const face = (Q) => figure(Q, { t: d, pose: "drop", view: "front", expression: "power", open, glow: t < HIT ? 0.8 + 1.1 * ramp(6.08, 6.2, t) : 0.8 + 0.6 * Math.exp(-(t - HIT - 0.08) * 6), wind: 3.6 + 1.8 * shut, gust: 1.3, sway: 0.6 * Math.sin(d * 11), rim: "#ffcf4a", outline: 14 });
    const view_ = az < 55 ? back : az < 128 ? profile : face;
    // the swing throws the hero across the frame and back, stretched, two flat drawings of it trailing, so that one view runs into the next
    const whirl = az > 36 && az < 160 ? Math.sin(6.2832 * ramp(36, 160, az)) : 0, part = az > 36 && az < 160 ? Math.sin(Math.PI * ramp(36, 160, az)) : 0;
    const pose = (Q) => Q.with((x, y) => [640 + (x - 640) * (1 + 0.3 * part) + 330 * whirl + (y - 700) * 0.16 * part, y], () => view_(Q));
    if (part > 0.2) for (const [dx, col, a1] of [[520, "#4a1a9a", 0.3], [260, "#ff2a8a", 0.45]]) F.cels((P) => P.with((x, y) => [x + dx * part, y], () => pose(flat(P, col, a1))), H);
    // small against the sun: a hard dark edge and a gold one above it
    if (az < 55 && (H.zoom < 0.34 || E > 0.5)) for (const [dx, dy, col] of [[0, -5, E > 0.5 ? [2.4, 1.5, 0.35] : "#ffd45a"], [-4, -2, E > 0.5 ? [2.2, 0.9, 0.3] : "#160a24"], [4, -2, E > 0.5 ? [2.2, 0.9, 0.3] : "#160a24"], [0, 3, "#160a24"]]) F.cels((P) => P.with((x, y) => [x + dx / H.zoom, y + dy / H.zoom], () => back(flat(P, col))), H);
    F.cels((P) => pose(tint(P, az < 128 ? "#2a0c5e" : "#3a1270", az < 55 ? mix(0.2, 0.7, E) * (1 - 0.75 * ramp(5.56, 5.66, t)) : az < 128 ? 0.16 : 0.08 + 0.46 * shut * (1 - ramp(HIT, HIT + 0.2, t)), az < 128 && (E > 0.3 || az >= 55) ? [2.4, 1.55, 0.4] : null)), H);
    // the call: the flipper's path as it goes up
    if (az < 55 && t >= 4.66 && t < 4.75) F.cels((P) => P.with(barrel, () => { P.line([[930, 730], [1215, 500], [1140, 190]], [0, 130, 10], "#ff72bd", { a1: 0.8 }); P.line([[960, 690], [1200, 480], [1130, 210]], [0, 46, 4], "#fff6d8"); }), H);
    // lit from below by the line
    if (az > 100) F.cels((P) => P.fill(ngon(640, 900, 420, 330, 24), { col: [0.62, 0.3, 0.05], add: 1, soft: 260, a1: 0.34, wob: 0 }), H);
    // whatever stands nearer than it
    if (H.z > 1.5 && come <= 0) space_(H.z - 0.45);
  }

  // motes and torn paint going past the lens
  if (t < 4.5) {
    F.sky("SPEED", { t, a: "#fff0c0", aa: 0.26 * (1 - ramp(4.2, 4.5, t)), b: [640, 330, 0.6, 0], blend: "over" });
    F.cels((P) => {
      for (let i = 0; i < 12; i++) {
        const u = (hash(i) + (t - 3.75) * (1.6 + 1.4 * hash(i + 4))) % 1, an = 6.283 * hash(i + 9), r = 220 + 800 * u * u, x = 640 + Math.cos(an) * r, y = 340 + Math.sin(an) * r * 0.62, s = 2 + 18 * u * u * hash(i + 2);
        P.line([[x - Math.cos(an) * 130 * u * u, y - Math.sin(an) * 80 * u * u], [x, y]], [0, s], i % 3 ? "#fff0c0" : "#ff5ab0", { a1: 0.9, wob: 0 });
      }
    });
  }
  // the world tearing past as the eye swings round
  if (t > SWING && t < 5.92) F.cels((P) => {
    const u = Math.sin(Math.PI * ramp(SWING, 5.92, t)), m = Math.floor(t * 24);
    for (let i = 0; i < 26; i++) {
      const y = 720 * hash(i * 3 + m), L = (260 + 700 * hash(i + m * 7)) * u, x = 1500 * hash(i * 11 + m) - 100;
      if (Math.abs(y - 360) < 230 && Math.abs(x - 640) < 330) continue;
      P.line([[x - L / 2, y], [x + L / 2, y]], [0, (5 + 16 * hash(i + 5)) * u, 0], ["#fff6d8", "#ff2a8a", "#ffc23a", "#160a24"][i % 4], { wob: 0 });
    }
  });
  // the claw
  const g = n >= 0 ? 1 : 0.9 * inCubic(ramp(6.22, HIT, t));
  F.cels((P) => { rakes(P, t, g); claw(P, t, ramp(6.21, HIT + 0.02, t)); });
  // a glint in the eye before the blow, and again, larger, when it has not blinked
  const glint = t >= 6.14 && t < HIT ? Math.sin(Math.PI * ramp(6.14, HIT + 0.05, t)) : n >= 2 && t - HIT - 0.09 > 0 && t - HIT - 0.09 < 0.3 ? Math.sin(Math.PI * (t - HIT - 0.09) / 0.3) : 0;
  if (glint > 0) F.cels((P) => {
    const x = project(V, [-0.12, 1.77, 0]);
    for (const [rx, ry, w] of [[290, 0, 15], [0, 92, 8], [60, 42, 4], [60, -42, 4]]) P.line([[x.x - rx * glint, x.y - ry * glint], [x.x, x.y], [x.x + rx * glint, x.y + ry * glint]], [0, w * glint, 0], [2.6, 2.3, 1.6], { add: 1, soft: 3, wob: 0 });
    P.fill(ngon(x.x, x.y, 24 * glint, 24 * glint, 18), { col: [1.1, 0.8, 0.4], add: 1, soft: 20, a1: 0.7 * glint, wob: 0 });
  });
  if (n >= 2) F.cels((P) => { burst(P, t - HIT, 170, 170, 26, 520, "#f6e9b8", 7); burst(P, t - HIT, 1100, 560, 26, 460, "#e8782a", 17); });
  F.sky("EMBERS", { t: t * (n >= 0 ? 0.5 : 1), a: "#ffd84a", k: 0.25 + 0.3 * E, blend: "add" });

  const hitting = n >= 0 ? Math.exp(-(t - HIT) * 7) : 0;
  return {
    bloom: 0.5 + 0.1 * E, knee: 1.05, vig: 0.34 + 0.1 * E, grain: 0.03, sat: 1.1, bars,
    zoomBlur: t < 4.55 ? 0.04 * (1 - ramp(4.3, 4.55, t)) : t > SWING && t < FACED ? 0.05 * Math.sin(Math.PI * ramp(SWING, FACED, t)) : 0.07 * hitting,
    zoomAt: [0.5, 0.52],
    flash: t >= 4.74 && t < 4.78 ? 0.1 : t >= 5.16 && t < 5.2 ? 0.16 : 0, flashC: [1, 0.93, 0.7],
  };
}

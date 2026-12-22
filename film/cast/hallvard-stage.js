// The last shot of the war: one camera move through the fjord. Hallvard stands on a sea crag and swings a brand into the first cairn;
// the camera cranes up past his mane as the beacons answer, comes down behind him as the fourteenth takes a mountain and turns the
// fjord gold, dives at him, and ends on his face.
// Fjord coordinates are [x, y, d]: x to the right of the first view, y up, d down the fjord. The world is [x, y, -d].
import { burst, clamp, hash, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { at, march, space, stand } from "../space.js";
import * as H from "./hallvard.js";

export const START = 13.15;
const HIT = 13.375, LAST = 14.8333, DIVE = 15.125, CUT = 15.2917;
const INK = "#0b0614";
const V = ([x, y, d]) => [x, y, -d];
const H0 = 14; // the top of his crag

// ---- the fjord -----------------------------------------------------------------------------------------------------------------
// stacks: x, d, radius, height. The first twelve carry beacons 2..13; the middle of the fjord is kept low, so the mountain stands clear
const STACKS = [
  [-10, 15, 1.7, 20], [13, 32, 2.4, 13], [-21, 50, 3.6, 23], [27, 60, 4.4, 29], [-7, 80, 2.8, 13], [-40, 92, 6, 38],
  [19, 110, 3.4, 17], [52, 122, 7, 44], [-55, 150, 8, 52], [2, 170, 3.5, 19], [72, 196, 9, 56], [-55, 232, 9, 60],
  // no fire on these: they are there for depth
  [10.5, -4, 1.1, 8], [23, 86, 1.6, 9], [-14, 124, 2.2, 12], [27, 162, 2.6, 11], [-13, 228, 2.6, 13],
];
const SUMMIT = [30, 330, 152]; // x, d, height
const CAIRN = [1.72, H0 + 1.12, 1.0];
// beacons: x, y of the fire's foot, d, how far its light carries, flame height in metres
const BEACONS = [
  [...CAIRN, 6.5, 2.1],
  ...STACKS.slice(0, 12).map(([x, d, r, h]) => [x, h + 0.2, d, 11 + r * 3.4, 6 + d * 0.055]),
  [SUMMIT[0], SUMMIT[2] - 7, SUMMIT[1], 130, 104],
];
const LIT = [HIT, 13.7, 13.83, 13.95, 14.06, 14.15, 14.23, 14.31, 14.38, 14.45, 14.51, 14.57, 14.63, LAST];

const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(4)));
const vec4 = (a) => `vec4(${a.map(f).join(", ")})`;

const FJORD = glsl`
#define STEPS (240 + Z())
const vec4 ST[${STACKS.length}] = vec4[${STACKS.length}](${STACKS.map(vec4).join(", ")});
const vec4 BP[14] = vec4[14](${BEACONS.map((b) => vec4(b.slice(0, 4))).join(", ")});
const float BT[14] = float[14](${LIT.map(f).join(", ")});
const float LAST = ${f(LAST)}, H0 = ${f(H0)};
const vec3 TOP = vec3(${f(SUMMIT[0])}, ${f(SUMMIT[2])}, ${f(SUMMIT[1])});
const vec3 CAIRN = vec3(${CAIRN.map(f).join(", ")});

// world to fjord coords: d runs down the fjord, and the water is a mirror that moves
int Z() { return int(min(uK, 0.)); }
vec3 fj(vec3 p) {
  vec3 q = vec3(p.x, abs(p.y), -p.z);
  if (p.y < 0.) {
    float far = smoothstep(2., 30., -p.z);
    q.x += (noise(vec2(q.y * .9 + q.z * .13, uT * 1.6 + q.x * .09)) - .5) * (.05 + min(q.y, 14.) * .03) * (1. + far)
         + (noise(vec2(q.y * 4.5 + q.z * .4, uT * 2.6)) - .5) * .07;
  }
  return q;
}
float tri(float x) { return abs(fract(x) - .5) * 2.; }
// sheer rock: a few big buttresses that run down and broad ledges that run across, so that the faces stay clean
float rough(vec3 q) {
  float u = q.z + 9. * noise(vec2(q.y * .03, q.z * .025)) + q.x * .35;
  return (tri(u / 23. + q.y * .003) - .5) * 10. + (tri(u / 7.5 - q.y * .012 + .3) - .5) * 1.8 + (tri((q.y + 6. * noise(vec2(u * .04, 3.))) / 17.) - .5) * 1.6;
}
float wallX(float d, float s) { return 56. + .11 * clamp(d, 0., 400.) + 9. * sin(d * .019 + s * 2.1) + 13. * (noise(vec2(d * .026, s * 7.)) - .5); }
float wallH(float d, float s) { return 16. + 36. * smoothstep(.2, .8, noise(vec2(d * .027, s * 3. + 1.))) + .09 * clamp(d, 0., 260.); }
void put(inout vec2 r, float d, float m) { if (d < r.x) r = vec2(d, m); }
float stone(vec3 q, vec3 c, vec3 b, float a) { vec3 v = q - c; v.xz *= rot(a); return box(v, b, .08); }
float boulder(vec3 v, vec3 r) {
  float d = (length(v / r) - 1.) * min(r.x, min(r.y, r.z));
  return d + (tri(dot(v, vec3(1.3, .9, .5))) - .5) * .2 + (tri(dot(v, vec3(-.6, 1.1, 1.4))) - .5) * .17;
}
// his own stack: flat on top, he stands on it
float crag(vec3 q) {
  vec2 o = q.xz - vec2(.1, .55);
  float an = atan(o.x, o.y) / 6.28318, down = max(H0 - q.y, 0.);
  float rr = 2.7 + min(down * .17, 2.6) + .95 * (tri(an * 5. + .35 + q.y * .018) - .5) + .4 * (tri(an * 11. - q.y * .07) - .5) + .42 * (tri(q.y * .2 + tri(an * 3.)) - .5);
  float top = H0 + .07 * (tri(q.x * .9 + q.z * .5) - .5) - .26 * smoothstep(1.9, 2.9, length(o)) - .14 * step(.5, noise(q.xz * .8 + 3.)) * smoothstep(1.2, 1.7, length(o));
  float d = max(length(o) - rr, q.y - top);
  d = min(d, boulder(q - vec3(-1.8, H0, 1.7), vec3(.62, .46, .5)));
  d = min(d, boulder(q - vec3(-1.05, H0 - .08, 2.4), vec3(.42, .3, .36)));
  d = min(d, boulder(q - vec3(3.0, H0 - .1, .3), vec3(.4, .55, .5)));
  return d * .65;
}
// materials: 1 cliff, 2 stack, 3 summit, 4 his crag, 5 the cairn's stones, 6 iron and timber
vec2 scene(vec3 q) {
  vec2 r = vec2(1e4, 0.);
  float near = length(q.xz - vec2(.1, .55));
  if (near < 9.) {
    put(r, crag(q), 4.);
    float c = min(stone(q, vec3(CAIRN.x, H0 + .17, CAIRN.z), vec3(.42, .19, .4), .2), stone(q, vec3(CAIRN.x + .03, H0 + .5, CAIRN.z), vec3(.34, .16, .33), -.35));
    c = min(c, stone(q, vec3(CAIRN.x - .03, H0 + .79, CAIRN.z + .01), vec3(.29, .14, .27), .5));
    if (c < .3) c += (tri(dot(q, vec3(2.3, 3.1, 1.7))) - .5) * .05;
    put(r, c * .8, 5.);
    vec3 b = q - vec3(CAIRN.x, H0 + 1.0, CAIRN.z);
    float iron = min(torus(b - vec3(0, .11, 0), .3, .035), torus(b + vec3(0, .08, 0), .2, .03));
    for (int i = 0; i < 6 + Z(); i++) { float an = float(i) * 1.0472; iron = min(iron, capsule(b, vec3(cos(an) * .2, -.1, sin(an) * .2), vec3(cos(an) * .33, .16, sin(an) * .33), .024)); }
    put(r, iron, 6.);
  } else r.x = near - 7.;
  // the two walls. Past 520 m they are left out: their bound dips and jumps, and very far rays ink that as a tall sliver
  float s = q.x > 0. ? 1. : -1., ax = abs(q.x), wx = wallX(q.z, s);
  if (q.z > 520.) {
  } else if (ax > wx - 16.) {
    float hh = wallH(q.z, s) + max(ax - wx, 0.) * .55 + (tri(q.z / 31. + s * .3) - .5) * 12.;
    vec2 e = vec2(wx - ax, q.y - hh);
    float dw = length(max(e, 0.)) + min(max(e.x, e.y), 0.);
    dw = max(dw, -55. - q.z);
    dw = dw < 12. ? dw + rough(q) : dw - 7.5;
    put(r, dw * .55, 1.);
  } else r.x = min(r.x, wx - 16. - ax + 4.);
  // stacks: many-sided pillars, stepped, flat on top
  float best = 1e4; vec4 bs = ST[0];
  for (int i = 0; i < ${STACKS.length} + Z(); i++) {
    vec4 c = ST[i];
    float dd = max(length(q.xz - c.xy) - c.z * 1.5, q.y - c.w);
    if (dd < best) { best = dd; bs = c; }
  }
  if (best < 2.5) {
    vec2 o = q.xz - bs.xy;
    float R = bs.z, y = clamp(q.y / bs.w, 0., 1.), an = atan(o.x, o.y) / 6.28318 + bs.x * .137;
    float step_ = floor(q.y / (R * 2.6) + tri(an * 3.) * .7);
    float rr = R * (1.32 - .44 * y + .34 * (tri(an * 5. + step_ * .21) - .5) + .08 * (tri(an * 11. - q.y / (R * 9.)) - .5) + .18 * (hash3(vec3(step_, bs.x, bs.y)) - .5));
    float cap = bs.w - R * .9 * tri(an * 3. + .2) * step(.34 * R, length(o));
    best = max(length(o) - rr, q.y - cap) * .65;
  } else best -= 1.;
  put(r, best, 2.);
  // the summit and its two shoulders
  float dm = 1e4;
  for (int i = 0; i < 3 + Z(); i++) {
    vec3 T = i == 0 ? vec3(TOP.x, TOP.z, TOP.y) : i == 1 ? vec3(TOP.x - 74., TOP.z - 14., TOP.y * .52) : vec3(TOP.x + 82., TOP.z + 6., TOP.y * .62);
    vec2 o = q.xz - T.xy;
    float y = clamp(q.y / T.z, 0., 1.), an = atan(o.x, o.y) / 6.28318;
    float rr = T.z * .74 * pow(1. - y, 1.35) + 5.;
    if (length(o) - rr * 1.3 > 14. || q.y - T.z > 14.) { dm = min(dm, max(length(o) - rr * 1.3, q.y - T.z)); continue; }
    rr *= 1. + .36 * (tri(an * 7. + y * .9 + float(i)) - .5) + .13 * (tri(an * 17. - y * 2.3) - .5);
    dm = min(dm, max((length(o) - rr) * .55, q.y - T.z + 9. * tri(an * 4.)));
  }
  put(r, dm * .75, 3.);
  return r;
}
float map(vec3 p) { return scene(fj(p)).x; }

float hatch(float a) { return step(.62, fract((gl_FragCoord.x * cos(a) + gl_FragCoord.y * sin(a)) / 17. + .5 * noise(gl_FragCoord.xy * .022))); }
// the gold that runs from the summit when the last fire takes, and the bright edge it runs behind
float reach() { return 70. + (uT - LAST) * 1300.; }
float heat() { float h = clamp((uT - 13.6) / (LAST - 13.6), 0., 1.); return h * h * (3. - 2. * h); }
float gold(vec3 q) { float R = reach(); return uT < LAST ? 0. : smoothstep(R + 24., R - 24., length(q - TOP)); }
float front(vec3 q) { return uT < LAST || uT > LAST + .32 ? 0. : smoothstep(9., 2., abs(length(q - TOP) - reach())); }
float burn(int i) { float a = uT - BT[i]; return a < 0. ? 0. : smoothstep(0., .07, a) * (1. + 1.3 * exp(-a * 8.) + .12 * sin(uT * 31. + float(i) * 2.7) + .09 * sin(uT * 47. + float(i))); }

// space.js's shadow() with a bound the compiler cannot unroll
float shade(vec3 p, vec3 l, float far) { float t = .08; for (int i = 0; i < 40 + Z(); i++) { float d = map(p + l * t); if (d < .006) return 0.; t += max(d, .06); if (t > far) break; } return 1.; }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  bool under = p.y < 0.;
  vec3 q = fj(p), nq = vec3(n.x, under ? -n.y : n.y, -n.z);
  float m = scene(q).y, g = gold(q);
  float wob = noise(q.xz * clamp(12. / t, .06, 1.6) + q.y * clamp(9. / t, .05, 1.2)) - .5;
  float lk = dot(nq, normalize(vec3(-.62, .5, -.45))) + .2 * wob;
  vec3 lit, mid, dark;
  if (m < 1.5) { lit = vec3(.27, .25, .50); mid = vec3(.15, .14, .36); dark = vec3(.072, .062, .21); }
  else if (m < 2.5) { lit = vec3(.25, .22, .45); mid = vec3(.13, .11, .29); dark = vec3(.055, .04, .16); }
  else if (m < 3.5) { lit = vec3(.34, .31, .57); mid = vec3(.20, .18, .42); dark = vec3(.11, .095, .28); }
  else if (m < 4.5) { lit = vec3(.17, .125, .30); mid = vec3(.085, .062, .19); dark = vec3(.036, .024, .095); }
  else if (m < 5.5) { lit = vec3(.25, .21, .36); mid = vec3(.15, .115, .23); dark = vec3(.07, .05, .125); }
  else { lit = vec3(.12, .08, .12); mid = vec3(.07, .045, .08); dark = vec3(.035, .022, .045); }
  vec3 c = lk > .4 ? lit : lk > -.08 ? mid : dark;
  if (g > 0.) {
    // against the new sun everything near is a dark shape; only what looks up at it takes its gold
    vec3 toTop = normalize(TOP + vec3(0, 25, -20) - q);
    float ls = dot(nq, toTop) + .2 * wob;
    vec3 au = ls > .5 ? vec3(.56, .19, .17) : ls > .05 ? vec3(.21, .056, .165) : vec3(.095, .028, .115);
    if (m > 3.5) au = ls > .6 && nq.y > .7 ? vec3(.36, .13, .17) : lk > -.08 ? vec3(.12, .045, .13) : vec3(.065, .022, .09);
    if (m > 2.5 && m < 3.5) {
      // the mountain wears its fire: the crown molten, ribs of light running down, the feet in wine-dark shadow
      vec2 ar = normalize(q.xz - TOP.xz);
      float an = ar.x * 1.7 + ar.y * .6, hh = q.y / TOP.y + .16 * (noise(vec2(an * 11., q.y * .035)) - .5);
      float rib = dot(nq, normalize(vec3(-.8, .3, -.5))) + .2 * wob;
      au = hh > .84 ? vec3(1.5, .98, .34) : rib > .25 ? vec3(.46, .10, .16) : vec3(.20, .035, .14);
      // molten runs down from the crown, thinner as they cool
      float run = noise(vec2(an * 30. + 1.6 * noise(vec2(an * 9., q.y * .05)), q.y * .012));
      float w = mix(.74, .55, smoothstep(.3, .88, hh));
      au = mix(au, hh > .6 ? vec3(1.6, .80, .14) : vec3(1.1, .30, .07), step(w, run) * smoothstep(.06, .24, hh));
    }
    c = mix(c, au, g);
  }
  float pull = 1.;
  // the drawing on the rock: long brush pulls down the face, a few beds across it, hatching in the near shade
  if (m < 4.5) {
    float brush = noise(vec2((q.x + q.z) * (m > 3.5 ? 2.2 : .42), q.y * (m > 3.5 ? .3 : .045)));
    pull = .80 + .34 * smoothstep(.44, .56, brush);
    c *= .93 + .14 * smoothstep(.44, .56, brush);
    float bed = abs(fract(q.y * (m > 3.5 ? .55 : .17) + 1.3 * noise(q.xz * (m > 3.5 ? .6 : .07))) - .5);
    c *= 1. - .2 * smoothstep(.045, .02, bed) * step(.5, noise(q.xz * .16 + q.y * .06)) * (m > 2.5 && m < 3.5 ? 0. : 1.) * step(nq.y, .72);
    if (nq.y > .72 && m < 2.5) c = mix(c, mix(vec3(.36, .38, .62), vec3(1.0, .52, .24), g), .7);
    if (nq.y > .72 && m > 3.5) c = mix(c, mix(vec3(.20, .17, .34), vec3(.22, .08, .15), g), .6);
    if (m > 2.5 && m < 3.5 && q.y + 24. * noise(q.xz * .05) - 26. * abs(noise(q.xz * .12) - .5) > 110.) c = mix(lk > .1 ? vec3(.54, .57, .82) : vec3(.29, .29, .54), c, g);
  }
  c *= 1. - .14 * hatch(.85) * step(lk, -.08) * (1. - g) * smoothstep(90., 20., t);
  if (m > 3.5 && m < 4.5 && nq.y > .6) {
    float ck = abs(noise(q.xz * 1.15 + 7.) - .5) + abs(noise(q.xz * 3.1) - .5) * .14;
    c *= 1. - .5 * smoothstep(.04, .015, ck);
  }
  // each fire: hard light and a cast shadow on whatever is its own
  float best = 0.; vec3 bl = vec3(0, 1, 0); float bd = 1.; int bi = -1;
  vec3 sm = m < 3.5 ? normal(p, clamp(t * .012, .2, 2.6)) : n, sq = vec3(sm.x, under ? -sm.y : sm.y, -sm.z);
  for (int i = 0; i < 14 + Z(); i++) {
    float I = burn(i);
    if (I <= 0.) continue;
    vec3 L = BP[i].xyz + vec3(0, i == 0 ? .5 : i == 13 ? 24. : 3., i == 0 ? -.02 : -1.2) - q;
    float dist = length(L), R = BP[i].w;
    if (i == 0 && m > 3.5 && m < 4.5) { R *= .46; dist += 1.5 * (noise(q.xz * 1.3) - .5); }
    float a = I / (1. + pow(dist / R, 2.8)), nd = dot(sq, L / dist) + .12 * wob;
    a *= .1 * step(-.3, nd) + .9 * smoothstep(-.08, .22, nd);
    if (a > best) { best = a; bl = L / dist; bd = dist; bi = i; }
  }
  if (best > .09) {
    vec3 po = vec3(q.x, q.y, -q.z) + vec3(nq.x, nq.y, -nq.z) * max(.05, bd * .012);
    float sh = shade(po, vec3(bl.x, bl.y, -bl.z), bd - (bi == 0 ? .7 : bi == 13 ? 40. : 5.));
    best *= mix(.12, 1., sh) * (1. - .7 * g * step(float(bi), 12.5)) * (m < 1.5 ? .5 : 1.) * (bi == 13 ? 1. - g : 1.);
    vec3 hot = vec3(1.14, .60, .18), warm = vec3(.70, .24, .15), ember = vec3(.36, .10, .20);
    if (m > 3.5 && m < 4.5) { hot = vec3(.56, .23, .18); warm = vec3(.31, .11, .19); ember = vec3(.18, .06, .18); }
    if (m > 4.5) { hot = vec3(1.3, .74, .28); warm = vec3(.80, .30, .17); }
    if (m < 1.5) { warm = vec3(.42, .13, .19); ember = vec3(.24, .08, .20); }
    if (best > .6) c = hot * pull; else if (best > .34) c = warm * pull; else if (best > .18) c = mix(c, ember * pull, .8);
  }
  c *= mix(vec3(1), vec3(1.34, .88, .82), heat() * (1. - g));
  // a rim from the sky, so that shapes come apart: cold at dusk, molten after
  float rim = 1. + dot(n, rd);
  if (rim > mix(.66, .74, g) && nq.y > -.2) c = mix(c, mix(vec3(.46, .42, .78), vec3(1.55, .92, .30), g), mix(.55, .95, g) * step(mix(.66, .74, g) + .08 * wob, rim) * (m < 1.5 ? .3 : m < 5.5 ? 1. : .5));
  c = mix(c, vec3(2.0, 1.2, .40), front(q) * .4);
  // white water round every foot, so that the mirror has a surface
  float wl = max(.05, t * .0019) * (.4 + 1.3 * noise(q.xz * (m > 3.5 ? 5. : .5) + uT));
  if (abs(p.y) < wl && m < 4.5) c = mix(c, mix(vec3(.50, .52, .86), vec3(1.55, 1.05, .46), g), under ? .5 : .85);
  else if (under) {
    c = mix(c * vec3(.60, .63, .92), mix(vec3(.05, .06, .2), vec3(.55, .20, .16), g), .25 + .3 * smoothstep(0., 34., -p.y));
    float band = noise(vec2(q.x * .11 + q.z * .03, q.y * .8 - uT * 1.4));
    c = mix(c, mix(vec3(.035, .045, .16), vec3(.30, .08, .14), g), .7 * smoothstep(.63, .67, band) * step(3., t));
    c = mix(c, mix(vec3(.30, .32, .64), vec3(1.45, .88, .30), g), mix(.65, .38, g) * smoothstep(.29, .25, band) * step(3., t));
  }
  return vec4(c, mix(1., m > 2.5 && m < 3.5 ? .7 : .2, smoothstep(14., 190., t)) * (1. - front(q)));
}

vec3 skyCol(vec3 d, float g) {
  float e = max(d.y, 0.), az = atan(d.x, d.z);
  vec3 c = mix(vec3(.45, .29, .53), vec3(.19, .22, .52), smoothstep(.015, .2, e));
  c = mix(c, vec3(.06, .075, .25), smoothstep(.18, .62, e));
  c = mix(c, vec3(.56, .17, .28), heat() * .75 * smoothstep(.34, .0, e));
  c += vec3(.46, .2, .08) * (1. + 1.4 * heat()) * exp(-e * 17.) * exp(-az * az * 2.4);
  vec2 sun = vec2(az - atan(TOP.x - uEye.x, TOP.z + uEye.z), e - atan(TOP.y + 14. - uEye.y, length(vec2(TOP.x - uEye.x, TOP.z + uEye.z))));
  float sd = length(sun), a = atan(sun.y, sun.x);
  // the gold sky: three flat rings of light about the new sun, and broad rays through them
  vec3 au = sd < .11 ? vec3(1.45, 1.0, .40) : sd < .22 ? vec3(1.05, .50, .14) : sd < .38 ? vec3(.56, .14, .16) : vec3(.24, .05, .21);
  au = mix(au, vec3(.09, .035, .2), smoothstep(.42, .85, sd));
  float ray = smoothstep(.53, .57, noise(vec2(a * 9., uT * 1.4)) * .7 + noise(vec2(a * 23. + 4., uT * 2.2)) * .3);
  au += vec3(.55, .28, .05) * ray * smoothstep(.09, .2, sd) * exp(-sd * 2.2);
  c = mix(c, au, g);
  // long painted clouds, lit from whatever burns under them
  vec2 w = vec2(az * 2.6, e * 15.);
  w.x += fbm(vec2(az * 3., e * 9.)) * 1.3;
  float cl = fbm(w), band = smoothstep(.025, .09, e) * smoothstep(.62, .24, e);
  float k = smoothstep(.54, .565, cl) * band, under = clamp(k - smoothstep(.54, .565, fbm(w + vec2(0, -.55))) * band, 0., 1.);
  c = mix(c, mix(vec3(.25, .19, .44), vec3(.30, .07, .22), g), k * .85);
  c = mix(c, mix(vec3(.72, .40, .50), vec3(1.6, .92, .32), g), under * .9);
  // stars still out, high up
  vec2 sc = vec2(az, e) * 70.; vec2 ce = floor(sc);
  c += vec3(.8, .85, 1.) * step(.975, hash(ce)) * smoothstep(.16, .04, length(fract(sc) - .25 - .5 * hash2(ce))) * smoothstep(.14, .34, e) * (1. - g);
  // the ring the eruption throws into the air
  if (uT >= LAST && uT < LAST + .4) c += vec3(1.3, 1.0, .5) * smoothstep(.016, .003, abs(sd - (uT - LAST) * 1.5)) * (1. - (uT - LAST) / .4);
  // ranges past the end of the fjord
  for (int i = 0; i < 2; i++) {
    float fi = float(i), h = (i == 0 ? .075 : .032) + (i == 0 ? .11 : .07) * ridge(vec2(az * (2.3 + fi * 2.) + fi * 4.1, fi)) - .045;
    h *= .55 + .45 * smoothstep(0., .55, abs(az - .02));
    if (e < h) {
      vec3 m = i == 0 ? mix(vec3(.22, .19, .42), vec3(.58, .17, .22), g) : mix(vec3(.13, .11, .31), vec3(.31, .075, .2), g);
      if (i == 0 && h - e < .012 + .012 * noise(vec2(az * 40., 1.))) m = mix(vec3(.40, .38, .66), vec3(1.35, .80, .30), g);
      c = mix(m, c * .5 + m * .5, smoothstep(.03, 0., e) * .7);
    }
  }
  return c;
}
vec4 air(vec3 rd, float t) {
  bool sky = t >= 1e4;
  vec3 d = vec3(rd.x, rd.y, -rd.z);
  float tw = rd.y < -1e-4 ? uEye.y / -rd.y : 1e9;
  vec3 w = uEye + rd * min(tw, 3000.);
  float g = uT < LAST ? 0. : gold(vec3(w.x, 0., -w.z));
  vec3 acc = vec3(0); float keep = 1.;
  #define OVER(C, A) { float a_ = clamp(A, 0., 1.); acc = acc * (1. - a_) + (C) * a_; keep *= 1. - a_; }
  if (sky) { OVER(skyCol(vec3(d.x, abs(d.y), d.z), uT < LAST ? 0. : gold(TOP + d * ((1. - max(d.z, 0.)) * 600.))), 1.) }
  else {
    float gq = gold(vec3(uEye.x + rd.x * t, 0., -(uEye.z + rd.z * t)));
    // the further off, the paler: so that one shape stands clear of the next
    OVER(mix(mix(vec3(.28, .24, .49), vec3(.50, .22, .36), heat()), vec3(.80, .24, .17), gq), (1. - exp(-max(t - 45., 0.) / mix(560., 1000., gq))) * .9)
  }
  // mist lying on the water, in torn banks
  if (!sky || rd.y < .02) {
    float th = min(t, 700.);
    for (int i = 0; i < 3; i++) {
      float zd = 62. + 74. * float(i), s = (-zd - uEye.z) / min(rd.z, -1e-3);
      if (s > 0. && s < th) {
        vec3 h = uEye + rd * s;
        float y = abs(h.y), bank = smoothstep(.45, .7, fbm(vec2(h.x * .055 + float(i) * 9. + uT * .35, y * .3)));
        OVER(mix(mix(vec3(.36, .32, .60), vec3(.78, .34, .40), heat()), vec3(1.2, .56, .22), g), bank * exp(-y / (2.2 + float(i))) * mix(.62, .34, g))
      }
    }
  }
  if (tw < t) {
    vec2 gp = vec2(w.x, -w.z);
    // after the last fire the water is molten: bright, banded, the dark shapes standing in it
    OVER(mix(mix(vec3(.045, .065, .20), vec3(.20, .055, .15), heat()), vec3(.56, .19, .13), g), .22 * smoothstep(300., 4., tw) + .06 + .2 * g)
    float far = 1. / (1. + tw * .016);
    float st = noise(vec2(gp.x * .13 + 2.5 * noise(gp * .06), gp.y * .7 - uT * 1.1));
    OVER(mix(vec3(.34, .36, .72), vec3(1.55, .98, .34), g), smoothstep(.71, .735, st) * far * (.62 + .2 * g))
    float dk = noise(vec2(gp.x * .09 + 9., gp.y * .5 - uT * .8));
    OVER(mix(vec3(.025, .03, .12), vec3(.22, .05, .15), g), smoothstep(.66, .685, dk) * far * .75)
    // the road of light from the summit, broken into bars
    float road = smoothstep(1., .4, abs(gp.x - TOP.x * gp.y / TOP.z) / (2.5 + gp.y * .1)) * g;
    OVER(vec3(2.1, 1.55, .65), road * smoothstep(.47, .5, noise(vec2(gp.x * .25, gp.y * .55 - uT * 2.5))) * .92)
    OVER(vec3(1.9, 1.2, .42), front(vec3(w.x, 0., -w.z)) * .7)
  }
  if (uK < 1.) { OVER(mix(vec3(.12, .045, .16), vec3(.36, .11, .15), smoothstep(.3, -.2, rd.y)), (1. - uK) * .7) }
  float a = 1. - keep;
  return vec4(acc / max(a, 1e-4), a);
}`;

export function load(F) { space(F, "HALLVARD_FJORD", FJORD); }

// ---- the camera ----------------------------------------------------------------------------------------------------------------
const lerp = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const bez = (p, u) => p[0].map((_, i) => (1 - u) ** 3 * p[0][i] + 3 * u * (1 - u) ** 2 * p[1][i] + 3 * u * u * (1 - u) * p[2][i] + u ** 3 * p[3][i]);
// keys: time, eye, look, [fov, roll]
const BOOM = [
  [13.62, [1.3, H0 + 1.75, -4.2], [1.05, H0 + 1.1, 10], [50, -0.04]],
  [13.98, [2.4, H0 + 6.0, -9.0], [-7.0, 11.5, 46], [55, -0.03]],
  [14.34, [2.6, H0 + 9.5, -10.5], [17.0, 5.5, 62], [58, 0.11]],
  [14.66, [2.5, H0 + 3.6, -8.6], [7.0, 26.5, 92], [53, 0.02]],
  [14.86, [2.3, H0 + 1.75, -6.3], [8.1, 32.8, 92], [52, -0.02]],
  [DIVE, [2.2, H0 + 1.75, -5.9], [7.8, 32.4, 92], [49.5, -0.03]],
];
// a smooth curve through the keys: monotone enough for a camera
function along(keys, t, k) {
  let i = 0;
  while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
  const [a, b, c, d] = [keys[Math.max(0, i - 1)], keys[i], keys[i + 1], keys[Math.min(keys.length - 1, i + 2)]], h = c[0] - b[0], u = clamp((t - b[0]) / h), u2 = u * u, u3 = u2 * u;
  return b[k].map((v, j) => {
    const m0 = b === a ? 0 : ((c[k][j] - a[k][j]) / (c[0] - a[0])) * h, m1 = d === c ? 0 : ((d[k][j] - b[k][j]) / (d[0] - b[0])) * h;
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * c[k][j] + (u3 - u2) * m1;
  });
}
export function camera(t) {
  let eye, to, roll, fov;
  if (t < BOOM[0][0]) {
    // a slow push while he gathers, then the blow throws the camera back
    const push = ramp(START, HIT, t), back = outCubic(ramp(HIT, BOOM[0][0], t));
    eye = lerp(lerp([1.32, H0 + 1.52, -3.65], [1.14, H0 + 1.38, -3.2], push), BOOM[0][1], back);
    to = lerp(lerp([1.0, H0 + 1.04, 8], [1.08, H0 + 1.06, 8], push), BOOM[0][2], back);
    fov = t < HIT ? 48 - 3 * push : mix(54, 50, outCubic(ramp(HIT, 13.62, t)));
    roll = t < HIT ? -0.005 - 0.022 * push : mix(-0.09, -0.04, outCubic(ramp(HIT, 13.62, t)));
  } else if (t < DIVE) {
    eye = along(BOOM, t, 1);
    to = along(BOOM, t, 2);
    [fov, roll] = along(BOOM, t, 3);
  } else if (t < CUT) {
    // straight down at him
    const u = ramp(DIVE, CUT - 1 / 24, t), v = u * u, K = BOOM[BOOM.length - 1];
    eye = lerp(K[1], [0.55, H0 + 2.2, -2.0], v);
    to = lerp(K[2], [0.8, H0 + 2.0, 9], outCubic(u));
    fov = mix(K[3][0], 40, v); roll = mix(K[3][1], 0.09, v);
  } else {
    // beside his face, the mountain over his shoulder
    const u = ramp(CUT, 15.7, t);
    eye = [0.8, H0 + 2.5 - 0.1 * u, -2.2 + 0.25 * u];
    to = [eye[0] + 47, eye[1] + 20, 86];
    fov = 40 - 2 * u; roll = -0.03 - 0.012 * u;
  }
  return { eye: V(eye), to: V(to), roll, fov };
}

// ---- fire ----------------------------------------------------------------------------------------------------------------------
const ring = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const glow = (P, x, y, rx, ry, a1, col = [1, 0.46, 0.1]) => P.fill(ring(x, y, rx, ry, 24), { col, add: 1, a1, soft: Math.max(rx, ry) * 0.75 + 2, wob: 0 });
// a bonfire in three flat tones: w half its foot, h its height. Tongues are redrawn on twos; up: which way it streams
export function fire(P, x, y, w, h, t, seed, o = {}) {
  if (h < 2) return;
  const n = o.n ?? 5, lean = o.lean ?? 0, fr = Math.floor(t * 12 + 1e-6) * 31 + seed * 13, ang = o.up ?? 0, c = Math.cos(ang), s = Math.sin(ang);
  P.with((px, py) => [x + (px - x) * c - (py - y) * s, y + (px - x) * s + (py - y) * c], () => {
    const layer = (k, hk, col, col2, ink, salt) => {
      const q = o.spill
        ? [[x - w * k * 0.2, y + w * 0.1 * k], [x - w * k * 0.42, y + w * 0.6 * k, 1], [x - w * k * 0.62, y + w * 0.06 * k], [x - w * k * 1.0, y + w * 0.34 * k, 1], [x - w * k * 1.05, y - w * 0.12]]
        : [[x - w * k * 0.7, y + w * 0.22 * k], [x - w * k * 1.05, y - w * 0.12]];
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, a = hash(fr + i * 5 + salt), b = hash(fr + i * 11 + salt + 3);
        const H_ = h * hk * Math.sin(Math.PI * (0.13 + 0.74 * u)) ** 1.5 * (0.55 + 0.65 * a);
        const X = x + (u - 0.5) * 1.7 * w * k, tx = X + lean * H_ + (b - 0.5) * w * 1.1 * k;
        q.push([X - w * k * 0.27, y - H_ * 0.36], [mix(X, tx, 0.35) - w * k * 0.19, y - H_ * 0.68], [tx, y - H_, 1], [mix(X, tx, 0.6) + w * k * 0.06, y - H_ * 0.62], [X + w * k * 0.2, y - H_ * 0.28, 1]);
      }
      q.push([x + w * k * 1.05, y - w * 0.12]);
      if (o.spill) q.push([x + w * k * 0.9, y + w * 0.4 * k, 1], [x + w * k * 0.52, y + w * 0.04 * k], [x + w * k * 0.26, y + w * 0.72 * k, 1], [x, y + w * 0.08 * k]);
      else q.push([x + w * k * 0.7, y + w * 0.22 * k]);
      P.fill(q, { col, col2, grad: col2 && [x, y, x, y - h * hk * 0.7], hard: 0.3, ink, inkW: ink ? o.ink ?? 3 : 0, wob: Math.min(6, w * 0.1) });
    };
    layer(1, 1, [1.28, 0.33, 0.05], [0.86, 0.1, 0.09], o.inkCol ?? "#3a0a14", 0);
    layer(0.72, 0.72, [1.75, 0.82, 0.1], [1.35, 0.4, 0.05], undefined, 101);
    layer(0.42, 0.44, [2.4, 2.0, 0.9], [1.95, 1.15, 0.22], undefined, 202);
    // licks torn off the top
    if (o.licks !== false) for (let i = 0; i < 4; i++) {
      const u = (t * 2.1 + hash(seed + i * 9)) % 1, X = x + (hash(seed + i * 17 + Math.floor(t * 2.1 + hash(seed + i * 9))) - 0.5) * w * 1.6 + lean * h * u, Y = y - h * (0.62 + 0.75 * u), r = w * 0.2 * (1 - u);
      if (r > 1) P.fill([[X - r, Y + r], [X - r * 0.3, Y - r * 0.4], [X + r * 0.5, Y - r * 2.1, 1], [X + r * 0.6, Y - r * 0.2], [X + r * 0.1, Y + r * 1.2]], { col: u > 0.5 ? [1.2, 0.28, 0.05] : [1.75, 0.8, 0.1], wob: 1 });
    }
  });
}
// sparks as short strokes on their way up
function sparks(P, x, y, w, h, t, seed, n, size, lean = 0) {
  for (let i = 0; i < n; i++) {
    const u = (t * (0.9 + 0.9 * hash(i + seed)) + hash(seed + i * 7)) % 1, X = x + (hash(seed + i * 3) - 0.5) * w * (0.6 + 2 * u) + lean * h * u * u + Math.sin(u * 9 + i) * w * 0.14, Y = y - h * u * (0.5 + 0.9 * hash(seed + i * 5)), r = size * (1 - u * 0.7) * (0.5 + hash(i));
    P.line([[X, Y], [X - lean * r * 2 + Math.sin(u * 9 + i + 1) * r, Y + r * 4.5]], [r, 0], i % 3 ? [2.3, 1.05, 0.2] : [2.6, 2.1, 0.9], { wob: 0 });
  }
}
// the water's copy of a fire: broken strokes from the mirror of its foot down to the mirror of its tip
function mirrored(P, x, y0, y1, w, t, seed, a1 = 1) {
  const L = y1 - y0;
  if (L < 3) return;
  const n = Math.min(20, Math.max(3, Math.round(L / 10)));
  for (let j = 0; j < n; j++) {
    const u = (j + 0.5) / n, fr = Math.floor(t * 12) * 17 + seed * 5 + j, Y = y0 + L * (u * 1.12 + 0.05 * (hash(fr + 9) - 0.5)), W = w * (1.2 - 0.7 * u) * (0.45 + 1.1 * hash(fr)), jx = (hash(fr + 3) - 0.5) * w * (0.6 + 1.4 * u);
    if (j > 1 && hash(fr + 5) < 0.18) continue;
    P.line([[x - W + jx, Y], [x + jx - W * 0.2, Y + 0.8], [x + W + jx, Y - 0.4]], [0, Math.max(1.4, (L / n) * (0.4 + 0.45 * hash(fr + 1))), 0], u < 0.2 ? [2.1, 1.55, 0.55] : u < 0.62 ? [1.65, 0.66, 0.08] : [1.05, 0.22, 0.08], { a1: a1 * (1 - 0.35 * u), wob: 1.2 });
  }
}
// the moment a fire takes: a torn star
function pop(P, x, y, r, age) {
  if (age < 0 || age > 0.13) return;
  const k = 1 - age / 0.13, R = Math.min(46, r) * (0.7 + 1.5 * outCubic(age / 0.13)), f = Math.floor(age * 24);
  const star = (s, n) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.283 + 0.4 * hash(i + f), q = R * s * (i % 2 ? 0.3 : 0.7 + 1.1 * hash(i * 3 + f + n)); return [x + Math.cos(a) * q, y + Math.sin(a) * q, 1]; });
  P.fill(star(1, 8), { col: [1.7, 0.7, 0.1], a1: k, wob: 1 });
  P.fill(star(0.55, 7), { col: [2.5, 2.1, 1], a1: k, wob: 1 });
  glow(P, x, y, R * 1.3, R * 1.3, 0.55 * k, [1.2, 0.8, 0.3]);
}
// the pillar the mountain throws into the sky: torn flame, hotter inward, boiling upward
function pillar(P, x, y, w, t, g) {
  if (g <= 0) return;
  const top = mix(y, -90, g), T = twos(t, 24);
  [[1, [1.15, 0.26, 0.05], 0], [0.66, [1.8, 0.82, 0.1], 2], [0.3, [2.6, 2.15, 1.1], 5]].forEach(([k, col, s]) => {
    const side = (d) => Array.from({ length: 9 }, (_, i) => {
      const u = i / 8, Y = mix(y + 8, top, u), W = w * k * (0.62 + 0.75 * u + 0.34 * Math.sin(u * 13 - T * 26 + s + d) + 0.22 * hash(i * 3 + s + d + Math.floor(T * 12)));
      return [x + d * W + 14 * u * Math.sin(u * 6 - T * 11), Y, i % 2 ? 1 : 0];
    });
    P.fill([...side(-1), ...side(1).reverse()], { col, ink: s ? undefined : "#4a0c14", inkW: s ? 0 : 3, wob: 7 });
  });
}
// beacon i on the sheet: its reflection, its glow, the ring it sends across the water, the fire
function beacon(P, view, i, t) {
  const age = t - LIT[i];
  if (age < 0) return;
  const [x, y, d, , fh] = BEACONS[i], a = at(view, V([x, y, d]));
  if (a.z < 0.6) return;
  // the mountain's light goes by it and it leaps
  const wave = i && i < 13 && t > LAST ? Math.exp(-(((t - LAST - Math.hypot(x - SUMMIT[0], d - SUMMIT[1]) / 1350) / 0.07) ** 2)) : 0;
  const up = outCubic(age / 0.14) * (1 + (i ? 0.8 : 1.3) * Math.exp(-age * (i ? 7 : 5)) + 0.55 * wave);
  const H_ = Math.max(i === 0 ? 0 : 44 - 14 * ramp(40, 240, d), fh * a.k * (i ? 1 : 1 - 0.34 * ramp(13.7, 14.6, t))) * up, W = H_ * (i === 0 ? 0.3 : i === 13 ? 0.42 : 0.29);
  if (i === 0) {
    glow(P, a.x, a.y - H_ * 0.4, W * 2.8, H_ * 0.9, 0.16 + 0.34 * Math.exp(-age * 7));
    fire(P, a.x, a.y + H_ * 0.02, W, H_, t, 0, { n: 5, ink: Math.min(4, H_ / 40), lean: -0.16 });
    // the iron bowl in front of its foot: the fire sits in it
    const r = 0.34 * a.k, q = (u, v) => [a.x + u * r, a.y + v * r];
    P.fill([q(-1.08, -0.22), q(-0.5, 0.06), q(0.5, 0.08), q(1.08, -0.24), [...q(0.86, 0.42), 0], [...q(0.34, 0.66), 0], [...q(-0.34, 0.66), 0], q(-0.86, 0.42)], { col: "#2a1620", col2: "#0e0712", grad: [a.x, a.y, a.x, a.y + r * 0.7], ink: INK, inkW: Math.min(3.4, r * 0.09), rim: "#ff9a3c", rimW: r * 0.16, rimDir: [0, -1] });
    for (const u of [-0.66, 0, 0.66]) P.line([q(u, 0.02), q(u * 1.12, 0.5), q(u * 0.9, 0.86)], [r * 0.14, r * 0.1, r * 0.05], INK);
    sparks(P, a.x, a.y - H_ * 0.4, W * 2.4, H_ * 2.2, t, 3, 18, Math.max(1.6, H_ * 0.016), -0.2);
    pop(P, a.x, a.y - H_ * 0.45, Math.max(14, H_ * 0.34), age);
    return;
  }
  if (i < 13) {
    const foot = at(view, V([x, 0, d - STACKS[i - 1][2] * 1.4])), gk = t > LAST ? 1.5 : 1;
    if (foot.z > 0.6 && foot.y < 760) {
      mirrored(P, foot.x, foot.y + 2, foot.y + 2 + Math.max(34, H_ * 1.3) * gk, Math.max(7, W * 1.15) * gk, t, i);
      // its first light goes out across the water in one ring
      const k = age / 0.34, R = Math.max(30, 7 * foot.k) * (0.4 + 2.2 * outCubic(k));
      if (k < 1) P.line([...ring(foot.x, foot.y, R, R * 0.16, 24), [foot.x + R, foot.y]], [1, 4.5 * (1 - k), 1, 4.5 * (1 - k), 1], [2.0, 1.2, 0.4], { a1: 1 - k, wob: 0 });
    }
    glow(P, a.x, a.y - H_ * 0.4, W * 2.8, H_ * 0.95, 0.14 + 0.24 * Math.exp(-age * 7));
    fire(P, a.x, a.y + H_ * 0.03, W, H_, t, i * 7, { n: H_ > 70 ? 5 : 3, ink: Math.min(3.6, Math.max(1.4, H_ / 30)), lean: -0.16, licks: H_ > 30 && a.y < 760 });
    if (H_ > 28) sparks(P, a.x, a.y - H_ * 0.4, W * 2, H_ * 2.2, t, i * 11, Math.min(12, Math.round(H_ / 8)), Math.max(1.4, H_ * 0.018), -0.2);
  } else {
    const g = outCubic((age + 1 / 24) / 0.18);
    // the water under it, lit all the way to him
    const foot = at(view, V([x, 0, d - 96]));
    if (foot.z > 0.6) mirrored(P, foot.x, foot.y, foot.y + 200 * g, W * 1.1, t, 13);
    glow(P, a.x, a.y - H_ * 0.8, H_ * 1.5, H_ * 1.2, 0.14 + 0.36 * Math.exp(-age * 7), [1, 0.56, 0.14]);
    pillar(P, a.x, a.y - H_ * 0.2, W * 0.62, t, g);
    fire(P, a.x, a.y + H_ * 0.02, W * 0.95, H_, t, i * 7, { n: 7, ink: 3, lean: -0.1, licks: true, spill: true });
    sparks(P, a.x, a.y - H_ * 0.5, H_ * 1.4, H_ * 1.9, t, i * 11, 50, Math.max(2, H_ * 0.022), -0.1);
  }
  pop(P, a.x, a.y - H_ * 0.45, Math.max(14, H_ * 0.5), age);
}
// birds put up by the blast: the only small living things, and so the measure of the mountain
function birds(P, view, t) {
  const age = t - LAST;
  if (age < 0) return;
  const a = at(view, V([SUMMIT[0], SUMMIT[2] - 30, SUMMIT[1]]));
  for (let i = 0; i < 22; i++) {
    const s = i % 2 ? 1 : -1, v = 0.4 + hash(i + 7), x = a.x + s * (36 + 170 * hash(i + 2) + 330 * v * age), y = a.y - 40 + 150 * (hash(i + 5) - 0.4) - 120 * v * age, w = 5 + 8 * hash(i + 11), flap = Math.sin(twos(t, 24) * 22 + i * 2.1) * w * 0.55;
    P.line([[x - w, y - flap], [x - w * 0.4, y - w * 0.28], [x, y + 1], [x + w * 0.4, y - w * 0.28], [x + w, y - flap]], [0, w * 0.22, w * 0.3, w * 0.22, 0], "#2a0a1c", { wob: 0 });
  }
}

// ---- him -----------------------------------------------------------------------------------------------------------------------
// the figure's own space, 1135 from crown to soles, stood on the crag
const STOOD = { ax: 640, foot: 1240, px: 1135, m: 2.2 }, FEET = [0, H0, 0];
// sheet point back into the figure's space
function into(s, [x, y]) {
  const dx = (x - 640 - s.sx) / s.zoom, dy = (y - 360 - s.sy) / s.zoom, c = Math.cos(s.roll), n = Math.sin(s.roll);
  return [s.x + c * dx + n * dy, s.y - n * dx + c * dy];
}
function tube(pts, W) {
  const a = [], b = [];
  pts.forEach((p, i) => {
    const q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], L = Math.hypot(dx, dy) || 1, w = W[i] / 2;
    a.push([p[0] - (dy / L) * w, p[1] + (dx / L) * w]); b.push([p[0] + (dy / L) * w, p[1] - (dx / L) * w]);
  });
  return [...a, ...b.reverse()];
}
// his sword arm from the far shoulder, with the brand in the paw
function brandArm(P, sh, el, wr, ang, t, o = {}) {
  const rim = "#ffb254", s = { ink: INK, inkW: 5, rim, rimW: 18, rimDir: [0.55, -0.83], tex: 0.3 };
  const c = Math.cos(ang), sn = Math.sin(ang), along = (u, v = 0) => [wr[0] + c * u - sn * v, wr[1] + sn * u + c * v];
  // haft and pitch-bound head
  const haft = tube([along(-120), along(60), along(250)], [30, 34, 40]);
  P.fill(haft, { ...s, col: "#5a3424", col2: "#2a1418", grad: [...along(-100), ...along(250)], rimW: 10 });
  const head = tube([along(180), along(222), along(276), along(306)], [46, 82, 74, 34]);
  P.fill(head, { ...s, col: "#2a141c", rim: "#ff8a2a", rimW: 22, rimDir: [0, -1] });
  for (const u of [198, 228, 258]) P.line([along(u - 8, -38), along(u + 10, 0), along(u - 4, 38)], [5, 9, 5], "#d9a05a", { clip: head });
  const sleeve = tube([sh, lerp(sh, el, 0.5), el, lerp(el, wr, 0.55), wr], [186, 150, 116, 92, 66]);
  P.fill(sleeve, { ...s, col: "#5a4a48", col2: "#2a1e2c", grad: [...sh, ...wr], hard: 0.5, shade: "#1a1020", shadeW: 36 });
  for (const u of [0.8, 1.04]) { const p = lerp(sh, el, u); P.line([[p[0] - 46, p[1] - 22], [p[0], p[1] + 4], [p[0] + 40, p[1] - 18]], [0, 8, 0], INK, { clip: sleeve }); }
  const bracer = tube([lerp(el, wr, 0.32), lerp(el, wr, 0.66), lerp(el, wr, 0.98)], [110, 94, 76]);
  P.fill(bracer, { ...s, col: "#7a4a2e", shade: "#2a1618", shadeW: 26 });
  for (const u of [0.42, 0.66, 0.9]) { const p = lerp(el, wr, u), q = lerp(el, wr, u + 0.05), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; P.line([[p[0] - nx * 58, p[1] - ny * 58], q, [p[0] + nx * 58, p[1] + ny * 58]], [7, 12, 7], "#d9a94a", { clip: bracer }); }
  // the paw closed round the haft
  P.with((x, y) => along(x * 1.18, y * 1.18), () => {
    const q = [[-52, -34], [-24, -58], [20, -60], [52, -42], [60, -4], [48, 34], [14, 56], [-30, 52], [-56, 24, 1], [-48, 6], [-58, -12, 1]];
    P.fill(q, { ...s, col: "#b3a8a6", col2: "#5a4c66", grad: [20, -50, -20, 50], hard: 0.55, shade: "#4a3a56", shadeW: 20 });
    for (const x of [-18, 8, 32]) { P.line([[x - 6, -56], [x + 4, -26], [x - 2, 2]], [5, 4, 0], "#2a1c34", { clip: q }); P.line([[x - 14, -52], [x - 9, -62]], [7, 0], "#3a303e"); }
  });
  if (o.lit !== false) {
    const tip = along(268);
    glow(P, tip[0], tip[1], 220, 220, 0.45);
    fire(P, tip[0], tip[1] + 18, o.w ?? 82, o.h ?? 230, t, 77, { n: 4, up: o.up ?? 0, lean: o.lean ?? 0, inkCol: "#3a0a14", ink: 5 });
    sparks(P, tip[0], tip[1] - 30, 150, 320, t, 33, 16, 8, (o.lean ?? 0) * 0.6);
  }
}
// all of him from behind: flippers on the rock, the sea cloak torn out to the left by the wind, the round head turned to the fire.
// k: how hard the fire lights him. blast: how hard the mountain's wind takes the cloak
function behind(P, t, k, blast, rimCol) {
  const T = twos(t, 24), w = (i, a) => a * (Math.sin(T * 11 + i * 1.9) + 0.4 * Math.sin(T * 19 + i * 3.1)) * (1 + 0.5 * blast);
  const legs = H.SILHOUETTE[1];
  const tongue = [
    [240 - 90 * blast + w(1, 30), 1180 - 60 * blast + w(2, 24)],
    [70 - 190 * blast + w(3, 46), 935 - 120 * blast + w(4, 38)],
    [50 - 170 * blast + w(5, 52), 640 - 120 * blast + w(6, 46)],
  ];
  const cloak = [[452, 440], [640, 398], [828, 442], [884, 562], [904, 800], [942, 1030], [978, 1172, 1], [890, 1132], [846, 1204, 1], [766, 1120], [690, 1196, 1], [606, 1108], [522, 1182, 1], [462, 1076], [...tongue[0], 1], [346, 984], [...tongue[1], 1], [284, 818], [...tongue[2], 1], [296, 616], [378, 490]];
  const mantle = [[408, 470], [470, 404], [562, 378], [718, 378], [812, 404], [878, 474], [906, 548, 1], [846, 540], [838, 612, 1], [778, 566], [746, 638, 1], [694, 586], [640, 660, 1], [590, 590], [530, 634, 1], [500, 562], [430, 600, 1], [436, 540], [368, 556, 1]];
  const head = ellipse(648, 256, 158, 170, 28);
  // one line of light round the whole of him: every mass laid down fat in it first
  const edge = 5 + 4 * k, edgeCol = k < 0.5 ? rimCol : t >= LAST ? "#e8994a" : "#8a4634";
  for (const q of [legs, cloak, mantle]) P.fill(q, { col: edgeCol, ink: edgeCol, inkW: edge, inkV: 0 });
  P.fill(legs, { col: "#2a2038", ink: INK, inkW: 5, rim: rimCol, rimW: 16, rimDir: [0.6, -0.8] });
  P.fill(cloak, { col: "#1f3f58", col2: "#0e1530", grad: [700, 470, 420, 1120], hard: 0.45, ink: INK, inkW: 6, inkV: 0.6, jag: 50, tex: 0.3, rim: rimCol, rimW: 26, rimDir: [0.85, -0.5] });
  const C = { clip: cloak };
  // the madder lining where the wind turns it over
  const lining = (i, a, b) => P.fill([a, [mix(a[0], tongue[i][0], 0.55), mix(a[1], tongue[i][1], 0.55) + 26], [...tongue[i], 1], [mix(b[0], tongue[i][0], 0.4), mix(b[1], tongue[i][1], 0.4)], b], { ...C, col: "#a83c36", col2: "#4a1626", grad: [...tongue[i], ...b], ink: INK, inkW: 4 });
  lining(0, [346, 984], [480, 1070]);
  lining(1, [284, 818], [366, 990]);
  lining(2, [296, 616], [302, 830]);
  // long folds that run out into the three tails: a deep valley and a lit ridge beside it
  for (const [a, b, c, wd] of [[[560, 600], [430, 900], tongue[0], 46], [[520, 560], [330, 760], tongue[1], 54], [[480, 500], [300, 600], tongue[2], 40], [[650, 660], [620, 920], [560, 1180], 36], [[760, 640], [790, 900], [850, 1190], 34]]) {
    P.line([a, b, c], [0, wd, 0], "#070a1c", C);
    P.line([[a[0] + 30, a[1] - 10], [b[0] + 38, b[1] - 16], [mix(b[0], c[0], 0.8) + 20, mix(b[1], c[1], 0.8) - 22]], [0, wd * 0.55, 0], "#2e5a74", C);
  }
  // the fire down his right side: one shape of light with a torn edge, and its echo on the next fold
  P.fill([[806, 452], [890, 540], [930, 780], [990, 1180], [890, 1180], [870, 1010, 1], [836, 1056, 1], [826, 868, 1], [790, 912, 1], [800, 720], [766, 600]], { ...C, col: [1.25, 0.52, 0.16], col2: [0.55, 0.14, 0.16], grad: [870, 520, 800, 1100], hard: 0.55, a1: 0.35 + 0.65 * k });
  P.line([[712, 640], [742, 820], [760, 1000]], [0, 26, 0], [0.8, 0.26, 0.17], { ...C, a1: k });
  // belt and the strap across his back
  P.line([[820, 520], [670, 690], [500, 860]], [34, 40, 34], INK, C);
  P.line([[820, 520], [670, 690], [500, 860]], [22, 26, 22], "#6a4030", C);
  P.line([[420, 880], [660, 912], [920, 868]], [48, 54, 48], INK, C);
  P.line([[420, 880], [660, 912], [920, 868]], [32, 38, 32], "#5a3426", C);
  P.line([[670, 900], [920, 858]], [6, 9, 6], "#e8a850", { ...C, a1: 0.3 + 0.7 * k });
  P.fill(mantle, { col: "#4a3a42", col2: "#1c1424", grad: [800, 390, 520, 620], hard: 0.55, jag: 34, ink: INK, inkW: 5, rim: rimCol, rimW: 22, rimDir: [0.6, -0.8], tex: 0.5 });
  for (let i = 0; i < 40; i++) { const X = 420 + 450 * hash(i + 3), Y = 420 + 150 * hash(i + 9); P.line([[X, Y], [X + (X - 640) * 0.09 - 14, Y + 40 + 24 * hash(i)]], [13, 0], X > 720 && i % 2 ? [0.82, 0.4, 0.22] : "#171020", { clip: mantle }); }
  // the head and hair, drawn as the other side of him and turned over: the snout to the fire, the mane out on the wind
  P.with((x, y) => [1288 - x, y], () => {
    const muzzle = [[560, 214], [508, 232], [478, 258], [444, 266], [420, 292], [420, 336], [446, 364], [498, 374], [560, 394], [600, 360]];
    const snout = (draw) => P.with((X, Y) => [X < 540 ? 540 - (540 - X) * 0.72 : X, Y], draw);
    P.fill(head.map(([x, y]) => [1280 - x, y]), { col: edgeCol, ink: edgeCol, inkW: edge });
    const o = { ink: INK, inkW: 5, rim: rimCol, rimW: 18, rimDir: [0.45, -0.9] };
    snout(() => P.fill(muzzle, { ...o, col: "#b3a8a6", col2: "#655c66", grad: [400, 270, 540, 390], hard: 0.55 }));
    snout(() => {
      P.fill(ellipse(466, 322, 48, 42, 18), { col: "#f0e2d8", col2: "#b49ca8", grad: [440, 300, 490, 366], hard: 0.6, soft: 2 });
      P.line([[424, 340], [450, 364], [488, 366], [514, 346]], [0, 4, 4, 0], INK);
      for (let i = 0; i < 9; i++) P.fill(ellipse(446 + (i % 3) * 18 + 4 * (i > 2), 308 + Math.floor(i / 3) * 16, 4.2, 4.2, 6), { col: "#4a2c3c" });
      P.fill([[420, 294], [430, 270], [458, 266], [470, 280], [458, 296], [438, 298]], { col: "#1a1020", ink: INK, inkW: 3, rim: "#d9b4b8", rimW: 6 });
      for (const [sx, sy, ex, ey, i] of [[442, 318, 320, 296, 0], [444, 334, 308, 346, 1], [454, 346, 332, 408, 2], [480, 354, 410, 438, 3]]) { const q = [[sx, sy], [mix(sx, ex, 0.5), mix(sy, ey, 0.5) - 24], [ex + w(i, 8), ey + w(i + 2, 7)]]; P.line(q, [9, 6, 0], INK); P.line(q, [5, 3, 0], "#fff4e2"); }
    });
    const skull = ellipse(640, 256, 158, 170, 28);
    P.fill(skull, { ...o, col: "#8b8285", col2: "#4a4054", grad: [760, 120, 480, 380], hard: 0.55, tex: 0.4 });
    P.fill([[470, 286], [512, 258], [552, 262], [540, 340], [500, 368], [508, 320]], { col: "#b3a8a6", soft: 12 });
    const eye = [[482, 232, 1], [506, 222], [536, 232, 1], [508, 246]];
    P.fill(eye, { col: [0.5, 1.3, 1.6], ink: INK, inkW: 5 });
    P.fill(ellipse(504, 234, 7, 11, 8), { col: "#101428", clip: eye });
    P.fill([[662, 262], [684, 252], [694, 270], [682, 288], [668, 280]], { col: "#8b8285", col2: "#57495e", grad: [690, 254, 664, 286], ink: INK, inkW: 3.4 });
    P.line([[536, 250], [526, 268], [508, 292]], [3, 9, 2], "#dbab9f");
    // the mane, one mass with three locks that lift on the wind (to the right here, to the left once turned over)
    const b = 150 * blast, w1 = w(1, 22), w2 = w(3, 30), w3 = w(5, 26);
    const mane = [[636, 232], [716, 206], [796, 234], [900, 252], [1060 + b + w1, 238 - b * 0.3 + w1 * 0.7], [968, 326], [928, 344], [1010, 382], [1140 + b + w2, 420 - b * 0.4 + w2 * 0.6], [1010, 462], [900, 460], [968, 520], [1030 + b + w3, 596 - b * 0.3 + w3 * 0.5], [880, 570], [748, 582], [690, 540], [610, 532], [566, 440], [582, 320]];
    P.fill(mane, { col: edgeCol, ink: edgeCol, inkW: edge });
    P.fill(mane, { col: "#a89ec0", col2: "#4a3a6c", grad: [720, 220, 640, 540], hard: 0.55, jag: 20, ink: INK, inkW: 5, rim: rimCol, rimW: 18, rimDir: [0.2, -0.98], tex: 0.2 });
    const M = { clip: mane };
    for (const [a, b_, c, wd, col] of [[[640, 236], [830, 262], [1060 + b, 248], 22, "#ece4f0"], [[640, 280], [780, 330], [940, 340], 14, "#2c1f46"], [[660, 300], [880, 360], [1130 + b, 418], 26, "#d8cce2"], [[640, 350], [780, 440], [920, 470], 14, "#2c1f46"], [[650, 370], [840, 470], [1010 + b, 588], 24, "#cabed6"], [[610, 380], [680, 480], [820, 548], 14, "#2c1f46"], [[590, 340], [600, 460], [700, 532], 18, "#d4c8de"]]) P.line([a, b_, c], [0, wd, 0], col, M);
    const cap = [[476, 210], [492, 150], [546, 96], [632, 82], [718, 98], [774, 148], [794, 214], [786, 262], [720, 236], [660, 210], [590, 196], [520, 206]];
    P.fill(cap, { col: "#d8d2d4", col2: "#77728e", grad: [720, 90, 560, 230], hard: 0.55, jag: 30, clip: skull, rim: rimCol, rimW: 14, rimDir: [0.45, -0.9] });
    for (let i = 0; i < 12; i++) { const u = i / 11, a = [486 + 200 * u, 214 - 118 * Math.sin(u * 2.6)]; P.line([a, [a[0] + 70, a[1] - 26 + 40 * u], [a[0] + 150, a[1] + 30 + 60 * u]], [0, 4 + 5 * hash(i + 8), 0], i % 3 === 0 ? "#efe8de" : i % 3 === 1 ? "#454260" : INK, { clip: skull }); }
    P.line([[556, 240], [604, 204], [668, 190], [736, 202], [786, 236]], [18, 30, 34, 30, 16], INK);
    P.line([[560, 239], [604, 204], [668, 190], [736, 202], [782, 235]], [9, 18, 21, 18, 8], "#8a5638");
    P.fill([[584, 190, 1], [606, 208, 1], [590, 242, 1], [566, 222, 1]], { col: "#b8873a", shade: "#6b4a1e", shadeW: 12, rim: "#f6d98a", rimW: 7, ink: INK, inkW: 3.4 });
    for (const [a, b_, c, i] of [[[640, 96], [760, 60], [880, 120], 0], [[680, 120], [800, 130], [900, 196], 2], [[590, 110], [620, 60], [720, 50], 4]]) { const q = [a, b_, [c[0] + w(i, 20), c[1] + w(i + 1, 14)]]; P.line(q, [9, 5, 0], INK); P.line(q, [5, 3, 0], "#efe8de"); }
    const brow = [[466, 220, 1], [480, 190], [520, 178], [562, 190], [596, 222], [588, 240, 1], [552, 222], [516, 214], [492, 222]];
    P.fill(brow, { col: "#efe8de", col2: "#aca7ba", grad: [530, 184, 530, 222], hard: 0.6, jag: 14, ink: INK, inkW: 3.4, rim: rimCol, rimW: 8 });
    // one plait down his back
    const spine = (u) => [636 + 26 * Math.sin(u * 2.6) + w(2, 20) * u + 60 * blast * u * u, 236 + 420 * u - 60 * blast * u * u];
    const lay = Array.from({ length: 10 }, (_, i) => { const u = i / 9; return { p: spine(u), w: 52 - 26 * u }; });
    const rope = [...lay.map(({ p: [x, y], w: r }, i) => [x - r - (i % 2 ? 7 : -3), y]), ...lay.map(({ p: [x, y], w: r }, i) => [x + r + (i % 2 ? -3 : 7), y]).reverse()];
    P.fill(rope, { col: "#b4a8c8", col2: "#5c4e80", grad: [690, 300, 590, 420], hard: 0.55, ink: INK, inkW: 5, rim: rimCol, rimW: 10, rimDir: [-1, -0.4] });
    for (let i = 0; i < 9; i++) {
      const u = i / 9, [cx, cy] = spine(u), [nx, ny] = spine(u + 0.14), d = i % 2 ? 1 : -1, r = 52 - 26 * u;
      P.line([[cx + d * r, cy - 4], [cx + d * r * 0.35, cy + 30], [nx - d * r * 0.15, ny + 6]], [2, 11, 1], "#372856", { clip: rope });
      P.line([[cx + d * r * 0.85, cy - 14], [cx + d * r * 0.3, cy + 8], [nx - d * r * 0.2, ny - 16]], [0, 8, 0], "#e8e0f0", { clip: rope });
    }
    const [bx, by] = spine(1), tie = [[bx - 28, by], [bx + 28, by], [bx + 24, by + 28], [bx - 24, by + 28]];
    for (const d of [-1, 0, 1]) H.lock(P, [bx + d * 8, by + 26], [bx + d * 26 + w(3, 8), by + 62], [bx + d * 36 + 14 + w(5, 18), by + 118 - 18 * Math.abs(d)], 30, { col: "#a298b8", col2: "#5a4a7c", shade: "#372a58", ink: 3, rim: rimCol });
    P.fill(tie, { col: "#b8873a", ink: INK, inkW: 3.5, rim: "#f6d98a", rimW: 8 });
  });
}
const ellipse = (x, y, rx, ry, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// the sword arm, pose by pose: elbow, wrist, angle of the brand
const SH = [800, 520];
const ARM = {
  ready: { el: [985, 612], wr: [1096, 452], ang: -0.8 },
  gather: { el: [1012, 470], wr: [1020, 250], ang: -1.95 },
  carry: { el: [1014, 646], wr: [1170, 590], ang: -0.72 },
  raise: { el: [1004, 318], wr: [1010, 96], ang: -1.36 },
};
const between = (a, b, u) => ({ el: lerp(a.el, b.el, u), wr: lerp(a.wr, b.wr, u), ang: mix(a.ang, b.ang, u) });
function back(F, t, view, s) {
  if (s.z < 0.42) return;
  const c = at(view, V(CAIRN)), [tx, ty] = into(s, [c.x, c.y - 0.1 * c.k]);
  const age = t - HIT, lit = smooth(HIT - 0.01, HIT + 0.05, t);
  const gust = age < 0.04 ? 0 : 0.85 * Math.exp(-(age - 0.04) * 8) * smooth(0.04, 0.09, age);
  const blast = Math.max(gust, smooth(LAST, LAST + 0.09, t) * (1 - 0.3 * smooth(LAST + 0.15, LAST + 0.5, t)));
  const aim = Math.atan2(ty - 440, tx - 1090), shiver = age > 0 ? Math.exp(-age * 11) * Math.sin(age * 80) : 0;
  const strike = (ang) => { const wr = [tx - Math.cos(ang) * 272, ty - Math.sin(ang) * 272 + 34 * shiver]; return { el: [mix(SH[0], wr[0], 0.5) - 10, mix(SH[1], wr[1], 0.5) + 110], wr, ang }; };
  const gather = smooth(START, HIT - 0.085, t), recover = smooth(13.58, 13.84, t), raise = outCubic(ramp(14.6, 14.8, t));
  let pose, opt;
  if (age < -0.06) { pose = between(ARM.ready, ARM.gather, gather); opt = { up: -0.1 * gather, lean: -0.2, h: 290 + 40 * gather }; }
  else if (age < -0.005) { pose = between(ARM.gather, strike(aim), 0.62); pose.wr[0] += 90; pose.wr[1] -= 150; pose.ang = -0.45; opt = { up: -1.3, lean: -0.3, h: 250 }; }
  else if (t < 13.58) { pose = strike(aim); opt = { up: -0.25, lean: -0.3, h: 250, lit: age > 0.1 }; }
  else {
    pose = between(between(strike(aim), ARM.carry, recover), ARM.raise, raise);
    opt = { lean: -0.22 - 0.5 * blast, h: 240 + 90 * raise + 90 * Math.exp(-Math.max(0, t - LAST) * 6) * (t >= LAST), w: 82 + 14 * raise };
  }
  F.cels((P) => {
    // he loads back, throws his weight into the blow, stands up out of it, and reaches for the mountain
    const dip = age < -0.06 ? -0.6 * gather : outCubic((age + 0.06) / 0.08) * (1 - recover) - 0.35 * raise;
    const lean = (x, y) => { const h = clamp((1240 - y) / 1135, 0, 1.3); return [x + 96 * dip * h * h - 40 * blast * h * h, y + 56 * Math.max(0, dip) * h + 20 * Math.min(0, dip) * h]; };
    P.with(lean, () => {
      const rim = lit > 0.5 ? (t >= LAST ? "#ffd27a" : "#ffac50") : "#7d74b8";
      behind(P, t, lit * (0.75 + 0.25 * Math.exp(-Math.max(0, age) * 3)), blast, rim);
      brandArm(P, SH, pose.el, pose.wr, pose.ang, t, opt);
    });
    // the swing itself: one ribbon of flame on the brand's own path, from over his shoulder into the iron
    if (age > -0.06 && age < 0.09) {
      const a1 = 1 - ramp(0.015, 0.09, age), tail = ramp(-0.02, 0.085, age);
      const tip = (a) => [a.wr[0] + 268 * Math.cos(a.ang), a.wr[1] + 268 * Math.sin(a.ang)], from = tip(ARM.gather), end = tip(pose), up = age < -0.005 ? 210 : 470;
      const arc = [from, [from[0] + 330, from[1] - 150], [end[0] + 120, end[1] - up], end];
      const pts = Array.from({ length: 9 }, (_, i) => bez(arc, mix(tail, 1, i / 8)));
      // fire dragged off the brand: tongues that stream back along its path, a few hot streaks inside them
      for (const i of [2, 4, 6, 8]) { const [x, y] = pts[i], [px, py] = pts[i - 1], L = Math.hypot(px - x, py - y) || 1; fire(P, x, y, (22 + 8 * i) * a1, (150 + 36 * i) * a1, t, 40 + i, { up: Math.atan2((px - x) / L, -(py - y) / L), n: 3, ink: 6, licks: false, lean: -0.14 }); }
      for (const [o, w, col] of [[-34, 26, [1.3, 0.3, 0.05]], [6, 44, [1.85, 0.92, 0.12]], [6, 20, [2.7, 2.4, 1.4]], [52, 16, [1.85, 0.92, 0.12]]]) P.line(pts.map(([x, y], i) => [x + o * 0.5 * (i / 8), y - o]), [0, w * 0.2, w * 0.4, w * 0.6, w * 0.8, w, w * 1.1, w, w * 0.3], col, { a1, wob: 7 });
      for (let i = 0; i < 26; i++) { const [x, y] = pts[1 + (i % 7)], k = age + 0.06, ox = (hash(i * 7) - 0.3) * 520 * k, oy = (hash(i * 7 + 2) - 0.75) * 640 * k; P.line([[x + ox, y + oy], [x + ox * 0.82, y + oy * 0.82 + 22]], [12 * hash(i + 3) + 3, 0], i % 3 ? [2.3, 1.05, 0.2] : [2.6, 2.1, 0.9], { a1: a1, wob: 0 }); }
    }
  }, s);
}
// three quarters on, close: the fire in his face and his eyes full
function front(F, t) {
  const a = t - CUT, q = smooth(15.33, 15.52, t), z = mix(1.52, 1.74, outCubic(a / 0.42));
  const o = { t: twos(t, 24), rim: "#ffc060", expr: "calm", open: mix(0.6, 0.9, q), brow: mix(4, -11, q), glow: 0.5, fire: 0.55 * q, wind: 1.5, yaw: mix(-0.3, -0.16, outCubic(a / 0.4)), pitch: -0.03, roll: mix(0.035, -0.015, outCubic(a / 0.42)) };
  const cam = { x: 640 - 76 / z, y: 232 + 26 / z, zoom: z };
  F.cels((P) => {
    glow(P, 960, 260, 560, 560, 0.3, [1, 0.5, 0.12]);
    H.hallvard(P, o);
    P.with(H.turn(o), () => {
      glow(P, 790, 260, 150, 220, 0.2, [1, 0.46, 0.1]);
      // wet eyes: water standing on the lower lid, a second catch light, and one tear
      const wet = smooth(15.33, 15.46, t);
      for (const [x, side] of [[579, -1], [701, 1]]) {
        P.line([[x - 21, 212], [x - 5, 219], [x + 9, 218], [x + 22, 208]], [0, 7.5 * wet, 6 * wet, 0], [1.6, 1.8, 2.3], { z: 18, wob: 0 });
        P.fill(ring(x - 9, 198, 6.8 * wet + 1, 6 * wet + 1, 8), { z: 19, col: [2.4, 2.3, 2.2], wob: 0 });
        P.fill(ring(x + 9, 210, 3.8 * wet, 3.4 * wet, 6), { z: 19, col: [2.4, 1.5, 0.5], wob: 0 });
        if (side < 0) {
          const run = smooth(15.4, 15.68, t), ty = 218 + 64 * run;
          if (run > 0) {
            P.line([[x - 19, 214], [x - 28, 234], [x - 30, ty - 4]], [1.5, 3.5, 6], [1.2, 1.35, 1.7], { z: 34, a1: 0.75, wob: 0 });
            P.fill([[x - 30, ty - 12, 1], [x - 23, ty + 1], [x - 30, ty + 8], [x - 37, ty + 1]], { z: 36, col: [0.82, 0.86, 1.05], col2: [1.6, 1.05, 0.55], grad: [x - 30, ty - 6, x - 30, ty + 8], hard: 0.6, a1: 0.85, ink: "#3a2a54", inkW: 1.4, wob: 0 });
            P.fill(ring(x - 32.5, ty - 1, 2.2, 2.6, 6), { z: 37, col: [2.8, 2.7, 2.6], wob: 0 });
          }
        }
      }
    });
  }, cam);
}
// ash and embers adrift close to the lens; k: how fast they come at it
function embers(P, t, n, k) {
  for (let i = 0; i < n; i++) {
    const x = (((hash(i) * 1500 - t * (90 + 180 * hash(i + 2)) * k) % 1500) + 1500) % 1500 - 110, y = (((hash(i + 4) * 820 - t * (60 + 240 * hash(i + 6))) % 820) + 820) % 820 - 50, r = 1.2 + 4.6 * hash(i + 8) ** 3;
    P.line([[x, y], [x + r * 1.5, y + r * 2.6]], [r * 1.5, 0], i % 3 ? [2.0, 0.85, 0.18] : [2.4, 1.9, 0.9], { a1: 0.55 + 0.45 * hash(i + 6), soft: r > 3.4 ? r * 0.7 : 0, wob: 0 });
  }
}
// his own mane across the lens: the dive goes into it and the face comes out of it
function wipe(P) {
  const lock = (y0, y1, w, col, o) => P.line([[1520, y0], [860, (y0 + y1) / 2 + 170], [320, (y0 + y1) / 2 + 40], [-260, y1]], [w * 0.2, w, w * 0.7, w * 0.1], col, o);
  for (const [y0, y1, w, col] of [[30, -90, 330, "#4a3a6c"], [330, 180, 430, "#a89ec0"], [690, 520, 440, "#4a3a6c"], [520, 330, 190, "#d8cce2"]]) { lock(y0, y1, w + 18, INK, { wob: 5 }); lock(y0, y1, w, col, { wob: 5 }); }
  for (let i = 0; i < 110; i++) {
    const y = -80 + 880 * hash(i + 41), drop = 90 + 110 * hash(i + 43);
    lock(y + 50 * (hash(i + 47) - 0.5), y - drop, 3 + 17 * hash(i + 53) ** 2, ["#efe8f6", "#2c1f46", "#cabed6", "#5c4e80", "#ffd08a"][Math.floor(5 * hash(i + 59) ** 1.3)], { wob: 3 });
  }
}

const HITS = [[HIT, 34, 0.14], [LAST, 30, 0.2], [CUT, 9, 0.09]];
export function shot(F, t) {
  const view = camera(t), age = t - HIT, big = t - LAST;
  const [jx, jy] = shake(t, HITS);
  F.jolt = [F.jolt[0] + jx, F.jolt[1] + jy];
  const close = t >= CUT - 1e-6;
  const set = { t, step: 0.85, ink: 1.9, k: close ? 0.74 : 1 };
  march(F, "HALLVARD_FJORD", view, set);
  // the fires, the far ones first
  const order = BEACONS.map((b, i) => [i, at(view, V(b.slice(0, 3))).z]).filter(([i, z]) => i && z > 0.6).sort((a, b) => b[1] - a[1]);
  F.cels((P) => { for (const [i] of order) beacon(P, view, i, t); birds(P, view, t); });
  if (!close) {
    // his crag stands in front of every fire in the fjord: painted again over them
    march(F, "HALLVARD_FJORD", view, { ...set, far: Math.hypot(view.eye[0] - 0.1, view.eye[2] + 0.55) + 4 });
    const first = at(view, V(CAIRN));
    if (first.z > 0.6) F.cels((P) => beacon(P, view, 0, t));
    back(F, t, view, stand(F, view, V(FEET), STOOD));
  } else front(F, t);
  const first = at(view, V(CAIRN));
  F.cels((P) => {
    if (age >= 0 && age < 0.5 && first.z > 0.6) {
      burst(P, age, first.x, first.y - 10, 40, 900, [2.4, 1.6, 0.5], 11);
      burst(P, age, first.x, first.y - 10, 24, 620, INK, 70);
    }
    // the impact frame: lines driven in on the cairn, so that the negative has a centre
    if (age >= 0 && age < 1 / 24) for (let i = 0; i < 44; i++) {
      const an = (i / 44) * 6.283 + 0.11 * hash(i), c = Math.cos(an), n = Math.sin(an), r0 = 150 + 260 * hash(i + 5);
      P.line([[first.x + c * r0, first.y + n * r0], [first.x + c * 1500, first.y + n * 1500]], [0, 9 + 30 * hash(i + 9)], [2.6, 2.4, 2.0], { wob: 0 });
    }
    // and the mountain's: rays driven out of the summit, and what it throws
    if (big >= 0 && big < 0.3) {
      const a = at(view, V(BEACONS[13].slice(0, 3)));
      burst(P, big, a.x, a.y - 40, 60, 900, [2.4, 1.7, 0.6], 5);
      burst(P, big, a.x, a.y - 40, 26, 700, "#3a0a1c", 40);
      if (big < 2 / 24) for (let i = 0; i < 24; i++) {
        const an = (i / 24) * 6.283 + 0.18 * hash(i), c = Math.cos(an), n = Math.sin(an), r0 = 330 + 200 * hash(i + 5) + 3000 * big;
        P.line([[a.x + c * r0, a.y - 60 + n * r0], [a.x + c * 1500, a.y - 60 + n * 1500]], [0, 10 + 40 * hash(i + 9)], i % 2 ? [2.4, 1.5, 0.5] : [2.6, 2.2, 1.3], { wob: 0 });
      }
    }
    embers(P, t, t < HIT ? 14 : t < LAST ? 40 : close ? 34 : 90, t > DIVE && t < CUT ? 4 : 1);
    // the air tearing past while the camera falls
    const fall = ramp(DIVE, CUT - 1 / 24, t) * (t < CUT ? 1 : 0);
    if (fall > 0.05) for (let i = 0; i < 40; i++) {
      const fr = Math.floor(t * 24) * 7 + i * 13, x = hash(fr) * 1280, y = hash(fr + 1) * 720, dx = x - 560, dy = y - 420, L = 0.16 + 0.4 * hash(fr + 2);
      if (Math.hypot(dx, dy) > 250) P.line([[x, y], [x + dx * L * fall, y + dy * L * fall]], [0, 3 + 9 * hash(fr + 3) * fall], i % 3 ? [2.1, 0.9, 0.2] : [2.5, 2.0, 1.0], { a1: 0.85 * fall, wob: 0 });
    }
    if (t >= CUT - 1 / 24 - 1e-6 && !close) wipe(P);
  });
  const hit = age >= 0 && age < 1 / 24, gilt = big >= 0 && big < 1 / 24;
  // the breath before the mountain answers: the world dims
  const hush = t < LAST ? smooth(14.66, 14.78, t) : 0;
  const rise = Math.sin(Math.PI * ramp(13.75, 14.6, t)), dive = t < CUT ? ramp(DIVE, CUT - 1 / 24, t) : 0;
  return {
    bloom: hit ? 0 : 0.55 + 0.35 * Math.exp(-Math.max(0, age) * 9) * (age > 0) + (big >= 0 ? 0.3 * Math.exp(-big * 12) - 0.12 : 0), vig: 0.4 + 0.12 * hush, grain: 0.042, fringe: 0.006 + 0.01 * dive,
    tint: [1 - 0.24 * hush, 1 - 0.27 * hush, 1 - 0.1 * hush],
    neg: hit ? 1 : 0, flash: age > 0.02 && age < 0.06 ? 0.28 : gilt ? 0.36 : big > 0.02 && big < 0.06 ? 0.16 : 0, flashC: big >= 0 ? [1, 0.82, 0.4] : [1, 0.86, 0.55],
    zoomBlur: age >= 1 / 24 && age < 4 / 24 ? 0.022 : big >= 0 && big < 3 / 24 ? 0.022 : close ? 0.05 * (1 - ramp(CUT, CUT + 0.09, t)) : 0.01 * rise + 0.06 * dive * dive,
    zoomAt: [0.5, 0.55],
  };
}

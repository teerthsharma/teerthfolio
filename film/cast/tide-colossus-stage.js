// The charge, one move in real space: up from the seabed between the rig's legs, along the drowned colossus as its blades wake,
// out through the surface and onto its head, landing on the first frame of the beam shot. World in metres, y up, the sea's surface at SURF.
import { camera } from "../film.js";
import { act, clamp, hash, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { at, basis, march, space, stand } from "../space.js";
import { anchors, figure, foam } from "./tide-colossus-body.js";
import { rig } from "./tide-colossus-set.js";
import { HIDE, INK, circle, flipper, spots } from "./tide-colossus.js";

const SURF = 225; // the surface
const M_PX = 0.27; // metres a drawing px of the colossus

const DEEP = glsl`
#define STEPS 170
const float S = 225.;
const vec3 MOONW = vec3(.14, .66, -.74), KEY = vec3(-.28, .93, -.23), CY = vec3(.18, .95, 1.25);
void put(inout vec2 r, float d, float m) { if (d < r.x) r = vec2(d, m); }
float zc(float x) { return 8. + 15. * sin(x * .021) + 5. * sin(x * .07); } // the trench's middle
float floorH(vec2 q) {
  float h = 7. * noise(q * .022) + 2.2 * noise(q * .09) - 7. + .45 * sin(q.x * .55 + 5. * noise(q * .045) + q.y * .2);
  return h - 52. * smoothstep(44., 16., abs(q.y - zc(q.x)) + 9. * noise(q * .055)) * smoothstep(-330., -200., q.x) * smoothstep(330., 200., q.x);
}
// one great leg, collared, crusted
float leg(vec3 p, vec2 c, float r) {
  vec2 q = p.xz - c - vec2(1, 0) * max(S - p.y, 0.) * .012;
  float d = length(q) - r - .8 * step(.86, fract(p.y / 21.));
  d = min(d, length(vec2(length(q) - r, mod(p.y, 7.) - 3.5)) - .3);
  return max(d, p.y - S - 8.);
}
// a steel jacket: four splayed legs, ringed and braced on its two flanks only, so the view runs straight through it
float jacket(vec3 p, vec2 c, float hw, float r) {
  vec3 q = p - vec3(c.x, 0, c.y);
  float bb = max(max(abs(q.x), abs(q.z)) - hw - 12. - r, q.y - S - 10.);
  if (bb > 6.) return bb;
  float w = hw + max(S - q.y, 0.) * .045;
  vec2 l = abs(q.xz) - w;
  float d = length(l) - r;
  float yy = mod(q.y + 8., 52.) - 26.;
  float k = 52. / (2. * w), n = sqrt(1. + k * k);
  d = min(d, max(length(vec2(abs(q.x) - w, abs(yy) - 26.)) - r * .34, abs(q.z) - w));
  d = min(d, max(length(vec2(abs(yy) - abs(q.z) * k, abs(q.x) - w) / vec2(n, 1.)) - r * .26, abs(q.z) - w));
  d = min(d, length(vec2(length(l) - r, mod(q.y + 3., 13.) - 6.5)) - .35); // collars on the legs
  return max(d, q.y - S - 8.);
}
// old piles standing far out, row behind row
float piles(vec3 p) {
  if (p.z > -190.) return max(p.z + 190., 0.) + 8.;
  vec2 cell = floor(p.xz / 74.), f = p.xz - (cell + .5) * 74. - (hash2(cell) - .5) * 44.;
  float h = S * (.2 + 1.05 * hash(cell + 3.));
  return min(max(length(f) - 2. - 4. * hash(cell + 7.), p.y - h), 22.);
}
float link(vec3 c, vec3 ax, vec3 e1, vec3 e2, float i) {
  vec3 l = vec3(dot(c, ax), dot(c, mod(i, 2.) < .5 ? e1 : e2), dot(c, mod(i, 2.) < .5 ? e2 : e1));
  return length(vec2(length(vec2(l.x - clamp(l.x, -1.3, 1.3), l.y)) - 1.9, l.z)) - .68;
}
// the chain it drags: from the drawn tail down to the bed, and away along it
float chain_(vec3 p) {
  vec3 A = uD.xyz, B = vec3(-62., 0., 66.), d = B - A;
  float L = length(d); vec3 ax = d / L;
  float u = clamp(dot(p - A, ax) / L, 0., 1.);
  p.y += 34. * u * (1. - u); p.x -= 10. * sin(u * 9. + uT * 2.) * u * (1. - u);
  float s = clamp(dot(p - A, ax), 0., L), bd = length(p - A - ax * s) - 3.4;
  if (bd > 3.) return bd;
  vec3 e1 = normalize(cross(ax, vec3(0, 0, 1))), e2 = cross(ax, e1);
  float i0 = floor(s / 4.3), best = 1e5;
  for (int k = -1; k <= 1; k++) {
    float i = i0 + float(k);
    if (i >= 0. && (i + .5) * 4.3 < L) best = min(best, link(p - A - ax * (i + .5) * 4.3, ax, e1, e2, i));
  }
  return best * .8;
}
float rocks(vec3 p) {
  vec2 cell = floor(p.xz / 17.), f = p.xz - (cell + .5) * 17.;
  float h = hash(cell + 9.);
  if (h < .55) return 5.;
  vec3 q = vec3(f.x + (hash(cell) - .5) * 7., p.y - floorH((cell + .5) * 17.) + .3, f.y + (hash(cell + 2.) - .5) * 7.);
  float r = .7 + 3.2 * pow(hash(cell + 4.), 2.);
  float d = length(q * vec3(1, 1.5, 1.1)) - r;
  d += (noise(q.xz * .9 + q.y) - .5) * r * .5;
  return min(d * .7, 5.);
}
vec2 scene(vec3 p) {
  vec2 r = vec2(1e5, 0);
  if (p.y > S + 12.) return vec2(p.y - S - 6., 0.);
  if (uRange.y > 9000.) {
    float fl = (p.y - floorH(p.xz)) * .55;
    put(r, fl, 1.);
    if (fl < 9.) put(r, rocks(p), 5.);
  }
  put(r, jacket(p, vec2(-190., -24.), 40., 4.6), 2.);
  put(r, leg(p, vec2(-76. * uK, 150.), 3.2), 2.);
  put(r, leg(p, vec2(68. * (uK * 2.2 - 1.2), 128.), 2.7), 2.);
  put(r, jacket(p, vec2(146., -52.), 27., 3.8), 2.);
  put(r, jacket(p, vec2(232., -34.), 22., 3.2), 2.);
  put(r, jacket(p, vec2(-205., -150.), 27., 3.8), 2.);
  put(r, piles(p), 4.);
  if (uRange.y > 9000.) put(r, chain_(p), 3.);
  return r;
}
float map(vec3 p) { return scene(p).x; }

// the light of the woken blades: a bar of light from the tail blade to the newest one
vec3 bar(vec3 p) { vec3 d = uB.xyz - uA.xyz; return uA.xyz + d * clamp(dot(p - uA.xyz, d) / max(dot(d, d), 1.), 0., 1.); }

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float m = scene(p).y;
  vec3 c, hi; float ink = 1. - smoothstep(180., 700., t);
  float brush = noise(vec2(p.x * .09 + p.z * .05, p.y * .5 + p.z * .11)), fine = noise(p.xz * .5 + p.y * .3);
  if (m < 1.5) { // the bed: rippled sand going down into the trench
    float deep = smoothstep(-8., -46., p.y);
    c = mix(vec3(.005, .018, .045), vec3(.008, .032, .065), step(.52, noise(p.xz * .05) + .25 * sin(p.x * .55 + 5. * noise(p.xz * .045) + p.z * .2)));
    c = mix(c, vec3(.004, .012, .035), deep);
    hi = vec3(.08, .3, .42);
    ink *= .5;
  } else if (m < 2.5) { // steel: dark, ringed with growth and rust
    c = vec3(.012, .022, .068);
    c = mix(c, vec3(.022, .045, .11), step(.55, noise(vec2((p.x - p.z) * .55, p.y * .03))));
    c = mix(c, vec3(.06, .035, .06), step(.66, noise(vec2((p.x + p.z) * .8, p.y * .06 + 3.))) * step(.45, noise(p.xy * .3)));
    hi = vec3(.28, .75, .95);
  } else if (m < 3.5) { // chain and anchor, in the film's rust
    c = mix(vec3(.07, .028, .03), vec3(.15, .07, .055), step(.5, brush));
    hi = vec3(.55, .85, .8);
  } else if (m < 4.5) {
    c = vec3(.008, .018, .05); hi = vec3(.1, .45, .7);
  } else {
    c = mix(vec3(.008, .022, .05), vec3(.02, .05, .085), step(.55, brush)); hi = vec3(.22, .6, .75);
  }
  float amb = uD.w;
  c *= .55 + .45 * amb;
  // moonlight from above, cut into caustic nets on whatever faces up
  float up = dot(n, KEY);
  float dp = exp(-(S - p.y) / 300.);
  float moon = step(.3, up + .2 * (fine - .5)) * (m < 3.5 && m > 1.5 ? shadow(p + n * .4, KEY, 90.) : 1.);
  c += hi * moon * .16 * dp;
  float net = abs(noise(p.xz * .085 + vec2(uT * .5, 0.)) - noise(p.xz * .095 + vec2(7., -uT * .42)));
  c += hi * step(net, .045) * step(.4, n.y) * .24 * dp;
  c += vec3(.1, .4, .6) * step(.75, 1. - max(dot(n, -rd), 0.)) * step(-.2, n.y) * dp * .45;
  if (m > 1.5 && m < 2.5 && t < 90.) c += vec3(.05, .26, .42) * step(.6, 1. - max(dot(n, -rd), 0.) + .2 * (brush - .5)) * step(-.1, dot(n, uRight));
  // the woken blades: three hard steps of cyan with their cast shadows
  if (uA.w > .01) {
    vec3 l = bar(p) - p; float ld = length(l); l /= ld;
    float ill = uA.w * 15000. / (15000. + ld * ld), nl = dot(n, l) + .24 * (brush - .5);
    float sh = ill > .1 && nl > .1 ? shadow(p + n * .6, l, ld - 8.) : 0.;
    float v = ill * step(.1, nl) * (.3 + .7 * sh);
    c += CY * (step(.1, v) * .06 + step(.26, v) * .13 + step(.5, v) * .24) * (m < 1.5 ? .8 : 1.) * (.5 + .5 * smoothstep(-.1, .7, nl));
    c += CY * step(.68, 1. - max(dot(n, -rd), 0.)) * step(-.1, nl) * ill * .8;
  }
  return vec4(c, ink);
}

vec3 water(vec3 rd) {
  vec3 c = mix(vec3(.001, .006, .024), vec3(.004, .036, .11), smoothstep(-.25, .3, rd.y));
  return mix(c, vec3(.012, .1, .25), smoothstep(.2, .85, rd.y));
}
// the surface from below: the sky seen through a torn round window, a dark mirror outside it, nets of light over both
vec3 ceiling_(vec3 rd, float ts) {
  vec3 p = uEye + rd * ts; vec2 q = p.xz * .014;
  vec2 g = vec2(noise(q * 2.1 + uT * .5) - noise(q * 2.1 - uT * .4 + 7.), noise(q * 2.4 + 3. - uT * .45) - noise(q * 2.4 + 11. + uT * .55));
  g += .5 * vec2(noise(q * 6. - uT) - .5, noise(q * 6. + uT + 9.) - .5);
  float cosv = rd.y + g.x * .13 + g.y * .09;
  float md = length(normalize(rd + vec3(g.x, 0, g.y) * .16) - normalize(MOONW));
  vec3 sky = mix(vec3(.025, .2, .42), vec3(.07, .34, .6), step(.8, cosv + .1 * (noise(q * 5.) - .5)));
  sky = mix(sky, vec3(.14, .52, .8), step(md, .44 + .08 * g.x));
  sky = mix(sky, vec3(.4, .84, 1.04), step(md, .25 + .07 * g.y));
  sky = mix(sky, vec3(1.25, 1.4, 1.5), step(md, .1 + .02 * g.x));
  vec3 mir = mix(vec3(.006, .045, .13), vec3(.015, .09, .22), step(.0, g.x + g.y * .5));
  vec3 c = mix(mir, sky, smoothstep(.545, .56, cosv));
  float net = abs(noise(q * 3.3 + g * 1.4 + uT * vec2(.25, .19)) - noise(q * 3.9 - g * 1.2 - uT * vec2(.21, -.24)));
  float near = smoothstep(1000., 250., ts);
  c += (vec3(.05, .26, .45) + .5 * exp(-md * 3.) * vec3(.3, .8, 1.)) * step(net, .032 + .02 * smoothstep(.66, .9, cosv)) * near;
  c += vec3(.5, .8, .95) * smoothstep(.02, .0, abs(cosv - .55)) * step(.45, noise(q * 9. + uT)) * near * .6;
  // the two decks standing over it, black, their lamps warm
  for (int i = 0; i < 2; i++) {
    vec2 dc = i == 0 ? vec2(-190., -24.) : vec2(146., -52.);
    vec2 d = abs(p.xz + g * 14. - dc) - (i == 0 ? vec2(48., 46.) : vec2(36., 34.));
    float in_ = max(d.x, d.y);
    c = mix(c, vec3(.003, .01, .03), step(in_, 0.) * .92);
    for (int j = 0; j < 4; j++) {
      vec2 lp = dc + vec2(j < 2 ? -26. : 26., j % 2 == 0 ? -24. : 24.);
      float ld = length((p.xz + g * 20. - lp) * vec2(1., .8));
      c += vec3(1.5, .7, .22) * (step(ld, 3.4) + .35 * exp(-ld / 9.));
    }
  }
  return c;
}
vec4 air(vec3 rd, float t) {
  float ts = rd.y > .002 ? (S - uEye.y) / rd.y : 1e5, te = min(t, ts);
  vec3 w = water(rd) * mix(.95, .62, uD.w);
  // moon shafts: light let through the surface's patches, slanting down
  float j = hash(gl_FragCoord.xy), sh = 0., prev = 2.;
  float far = min(te, 620.);
  vec3 K = normalize(vec3(-.3, .9, -.32));
  for (int i = 0; i < 30; i++) {
    float u = (float(i) + j) / 30., s = 2. + u * u * far, ds = s - prev; prev = s;
    vec3 q = uEye + rd * s;
    vec2 sp = q.xz + K.xz / K.y * (S - q.y);
    float v = noise(sp * .052 + vec2(uT * .3, uT * .1)) * .65 + noise(sp * .13 - uT * .22) * .35;
    sh += smoothstep(.57, .7, v) * ds * exp(-(S - q.y) / 150.) * exp(-s / 380.);
  }
  sh /= 95.;
  vec3 shaft = vec3(.065, .3, .5) * (min(sh, 1.6) * .55 + .28 * step(.4, sh) + .2 * step(.85, sh));
  // the blades' light hanging in the water round them
  vec3 glow = vec3(0);
  if (uA.w > .01) {
    vec3 a = uA.xyz, b = uB.xyz, d = b - a, r = a - uEye;
    float dd = max(dot(d, d), 1.), bb = dot(rd, d), c0 = dot(rd, r), e = dot(d, r);
    float s = clamp((bb * c0 - e) / max(dd - bb * bb, 1e-3), 0., 1.), tt = clamp(dot(a + d * s - uEye, rd), 0., te + 40.);
    float dist = length(uEye + rd * tt - a - d * s);
    vec3 off = uEye + rd * tt - a - d * s;
    float ang = atan(dot(off, uUp), dot(off, uRight));
    float rays = step(.56, noise(vec2(ang * 11. + s * 7., uT * 2.5))) * smoothstep(4., 30., dist);
    glow = vec3(.012, .22, .42) * (exp(-dist / 34.) * .16 + exp(-dist / 130.) * .08 + rays * exp(-dist / 120.) * (.06 + .4 * uC.w)) * uA.w;
  }
  // the lit water behind it, toward uC: a soft patch and two hard steps of it, throwing rays
  vec3 hv = rd - normalize(uC.xyz - uEye);
  vec2 hp = vec2(dot(hv, uRight), dot(hv, uUp));
  float ha = length(hp * vec2(.72, 1.15)), an = atan(hp.y, hp.x), wob = noise(vec2(an * 7., uT * 1.6)) - .5;
  vec3 halo = vec3(.012, .14, .3) * exp(-ha * ha * 6.) + vec3(.014, .13, .22) * step(ha + .1 * wob, .42) + vec3(.05, .2, .28) * step(ha + .07 * wob, .24);
  halo += vec3(.028, .17, .3) * step(.57, noise(vec2(an * 13. + 4., uT * .8))) * smoothstep(.18, .42, ha) * exp(-ha * 1.5);
  halo *= uB.w * smoothstep(70., 260., min(t, ts));
  shaft += halo;
  if (ts < t) {
    vec3 c = ceiling_(rd, ts) * mix(1., .4, uD.w);
    c = mix(c, w, 1. - exp(-ts / 800.));
    return vec4(c + shaft + glow, 1.);
  }
  float f = t > 9e4 ? 1. : clamp(1. - exp(-t / 430.), .02, 1.);
  return vec4((w * f + shaft + glow) / f, f);
}`;

// the drawn colossus seen through water. uA: its distance fog, the light of its blades, sheet y of the top and foot of it
// uB: sheet x, y of the blade that woke last, the strength of its pool of light on the hide, and that pool's radius
const WFIG = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), px = vec2(1. / 1280., 1. / 720.);
  vec2 uv = vUv + vec2(sin(p.y * .045 + uT * 3.1) + .6 * sin(p.y * .11 - uT * 4.3), .5 * sin(p.x * .05 + uT * 2.3)) * px * .8;
  vec4 c = texture(uTex, uv);
  float a = c.a;
  if (a < .002 && max(c.r, max(c.g, c.b)) < .002) discard;
  float h = clamp((uA.w - p.y) / max(uA.w - uA.z, 1.), 0., 1.);
  vec3 un = c.rgb / max(a, .001);
  float emit = smoothstep(.3, .5, un.g - un.r) * step(.62, un.g);
  float warm = smoothstep(.03, .14, un.r - un.b);
  // near black, its drawing kept, so the whole of it reads as one shape; coral, rust and teeth keep their warmth
  vec3 o3 = c.rgb * mix(vec3(.09, .14, .3), vec3(.24, .36, .62), h) + vec3(.002, .005, .02) * a;
  o3 = mix(o3, c.rgb * vec3(.98, .7, .6), warm);
  // its own blades lighting its hide: two hard steps round the newest one
  float d = length((p - uB.xy) * vec2(1., 1.25)) + 60. * (noise(p * .022 + uT) - .5);
  o3 += vec3(.012, .17, .32) * a * (1. - emit) * uB.z * (step(d, uB.w) * .5 + step(d, uB.w * .56) * .65);
  // nets of light crawling over its back
  vec2 q = vec2(p.x * .013 + p.y * .004, p.y * .021);
  float net = abs(noise(q + vec2(uT * .55, 0.)) - noise(q * 1.13 + vec2(5., -uT * .47)));
  o3 += vec3(.025, .17, .27) * a * step(net, .03) * smoothstep(.3, .85, h) * smoothstep(.3, .6, noise(p * .016 + uT * .4));
  // the silhouette's edge: a thick cold rim where the surface lights it from above, a hair of light all round
  float up = texture(uTex, uv + vec2(2.5, 12.) * px).a, up2 = texture(uTex, uv + vec2(1., 3.6) * px).a;
  float side = min(min(texture(uTex, uv + vec2(2.6, 0.) * px).a, texture(uTex, uv - vec2(2.6, 0.) * px).a), texture(uTex, uv - vec2(0., 2.6) * px).a);
  o3 += vec3(.04, .34, .66) * a * (1. - up) * (.45 + .55 * h) * (1. - emit);
  o3 += vec3(.55, 1.0, 1.2) * a * (1. - up2) * (.35 + .65 * h);
  o3 += vec3(.05, .3, .52) * a * (1. - side) * (1. - emit);
  // the cold light off its own blades, spilling down the hide
  float spill = 0.;
  for (int i = 1; i <= 4; i++) { vec4 s = texture(uTex, uv + vec2(-.25, 1.) * px * float(i) * 14.); vec3 su = s.rgb / max(s.a, .001); spill += smoothstep(.3, .5, su.g - su.r) * step(.62, su.g) * s.a; }
  o3 += vec3(.015, .24, .42) * a * (1. - emit) * (.5 * step(.3, spill + .3 * noise(p * vec2(.03, .09))) + .45 * step(1.5, spill + noise(p * .05))) * uA.y;
  o3 = mix(o3, mix(c.rgb * 1.3, vec3(.9, 1.2, 1.25) * a, .2), emit);
  o3 = mix(o3, vec3(.004, .045, .12) * a, uA.x * (1. - emit * .8));
  o = vec4(o3, a);
}`;

// the part of it the sea hid: the round of the belly under the old waterline and the hind flippers hanging in the dark
function drowned(P, t) {
  const sway = (i) => 7 * Math.sin(t * 2.3 + i);
  flipper(P, 318 + sway(0), 788, Math.PI - 0.6, 0.95, { rim: "#4f9ad8" });
  const hull = [[190, 628], [262, 716], [360, 768], [486, 794], [612, 790], [728, 772], [826, 740], [892, 694], [934, 648], [884, 690], [760, 712], [520, 716], [300, 700]];
  P.fill(hull, { col: HIDE.dark, col2: HIDE.deep, grad: [520, 700, 540, 790], tex: 0.45, shade: HIDE.deep, shadeW: 26 });
  P.line(hull.slice(0, 9), [2, 5, 6, 5, 2], INK, { wob: 1 });
  for (let j = 0; j < 4; j++) {
    const q = [[928 - j * 16, 652 + j * 2], [850 - j * 34, 718 + j * 9], [700 - j * 44, 744 + j * 10], [520 - j * 40, 748 + j * 8]];
    P.line(q, [0, 7 - j, 5 - j * 0.7, 0], HIDE.bellyDark, { clip: hull, a1: 0.8 });
    P.line(q.map(([x, y]) => [x, y - 5]), [0, 3, 2, 0], HIDE.belly, { clip: hull, a1: 0.55 });
  }
  spots(P, hull, 440, 750, 200, 40, 34, 611);
  flipper(P, 470 + sway(2), 806, Math.PI - 0.35, 1.15, { rim: "#6fb8e8" });
}

// the lens coming out of the sea: under the waterline everything still swims; above it, sheets and beads of water run off
// uA: sheet y of the waterline, how wet the lens still is
const LENS = `
uniform sampler2D uTex;
// one column of the glass: a drop with a clear tail above it, sliding
vec2 runs(vec2 p, float w, float seed, out float lit, out float dim) {
  float x = p.x + 9. * sin(p.y * .021 + seed) + 5. * sin(p.y * .057);
  float i = floor(x / w), h = hash(vec2(i, seed)), fx = x - (i + .2 + .6 * hash(vec2(i, seed + 2.))) * w;
  lit = 0.; dim = 0.;
  if (h < .55) return vec2(0);
  float head = mod(uT * (420. + 520. * hash(vec2(i, seed + 4.))) + h * 2300., 1500.) - 300.;
  float r = w * (.09 + .1 * hash(vec2(i, seed + 6.))), up = head - p.y;
  float tail = r * .7 * smoothstep(130., 10., up) * step(0., up);
  float d = min(length(vec2(fx, up * .7)) - r, up > 0. ? abs(fx) - tail : 1e3);
  if (d > 0.) return vec2(0);
  lit = smoothstep(r * .7, r * .2, length(vec2(fx + r * .4, up * .7 + r * .4))) + smoothstep(-2.5, -.5, d) * step(0., -fx) * .5;
  dim = smoothstep(-3., -.5, d) * step(0., fx);
  return vec2(-fx * 2.2, up < r * 1.5 ? up * .9 : 6.);
}
void main() {
  vec2 p = sheet();
  float line = uA.x + 70. * (noise(vec2(p.x * .006, uT * 4.)) - .5) + 24. * sin(p.x * .017 + uT * 11.) + 46. * pow(noise(vec2(p.x * .02, uT * 2.)), 3.);
  float under = smoothstep(-2., 2., p.y - line);
  vec2 off = vec2(0); float hi = 0., dark = 0., l, k;
  if (uA.y > 0.) for (int i = 0; i < 2; i++) {
    vec2 o = runs(p, i == 0 ? 118. : 71., float(i) * 13. + 3., l, k);
    off += o * uA.y; hi += l * uA.y; dark += k * uA.y;
  }
  off += under * vec2(11. * sin(p.y * .045 + uT * 19.), 8. * sin(p.x * .028 + uT * 15.));
  vec2 uv = vUv + off * vec2(1, -1) / vec2(1280, 720);
  vec3 c = texture(uTex, uv).rgb;
  vec3 deep = c * vec3(.28, .55, .85) + vec3(.002, .035, .09);
  float net = abs(noise(p * .012 + vec2(uT * 2., 0.)) - noise(p * .014 - vec2(0., uT * 1.7)));
  deep += vec3(.08, .4, .55) * step(net, .03);
  c = mix(c, deep, under);
  c = mix(c, c * .4, min(dark, 1.) * .8);
  c += vec3(.55, .85, 1.1) * min(hi, 1.2);
  // the meniscus: a torn white lip with blue under it
  float d = p.y - line, ragged = noise(vec2(p.x * .09, p.y * .06 - uT * 8.));
  c = mix(c, vec3(.2, .55, .95), step(abs(d - 18.), 10. + 14. * ragged) * step(.42, ragged));
  c = mix(c, vec3(1.2, 1.35, 1.5), step(abs(d), 2. + 9. * pow(ragged, 2.)));
  o = vec4(c, 1);
}`;

// ---- out of the sea: the beam shot's own world and pose, met from close under its chin and swung round to that shot's first frame
const M = [224, 144, 0];
// [t, eye x y z, yaw (0: looking -z), pitch, roll, fov]
const UP = [
  [12.46, 256, 30, 184, -13, 37, 0.22, 52],
  [12.68, 330, 26, 250, -24, 32.5, 0.1, 48],
  [12.94, 560, 28, 414, -41, 12.5, -0.015, 40.5],
  [13.2, 640, 34, 470, -45, 9, -0.03, 40],
  [13.37, 612, 30, 430, -45, 10, -0.06, 37],
];
function upView(t) {
  const [x, y, z, yaw, pitch, roll, fov] = spline(UP, t), w = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return { eye: [x, y, z], to: [x + 100 * Math.sin(w) * Math.cos(p), y + 100 * Math.sin(p), z - 100 * Math.cos(w) * Math.cos(p)], roll, fov };
}
// the head: up out of the breach, chin tucked over the breath, then thrown back with the jaws dropped on the light in its throat
function risen(t) {
  const d = twos(t, 24), gape = t >= 13.06;
  const roll = d < 13.0 ? mix(-0.16, 0.24, smooth(12.6, 12.86, d)) : mix(0.24, -0.5, smooth(13.0, 13.09, d));
  const body = { pose: "brace", x: 640, y: 712, s: 1, headK: 0.96, expression: gape ? "shout" : "power", gape, grin: gape ? undefined : 0.05 + 0.95 * smooth(12.88, 13.05, d), charge: 1, power: 0.45 + 0.55 * smooth(12.7, 13.08, d), roll, brow: -8, eyes: 1.6 + 0.8 * smooth(12.9, 13.1, d), wind: 3, rim: [0.9, 1.5, 2], breath: 4, swing: 24 + 26 * (1 - smooth(12.5, 12.95, t)), t: twos(t), sheet: mix(1, 0.55, smooth(12.6, 13.1, t)), wet: 1 };
  const keys = [[0, 0, 0, 0], [13.2, -0.1, 0.0, -0.04], [13.36, 0.08, 0.08, 0.02]];
  const pose = act(t, { x: 640, foot: 712, top: 120, keys, snap: 4 });
  const still = act(13.2, { x: 640, foot: 712, top: 120, keys, snap: 4 });
  // the point of the drawing held on the muzzle's place in the world: where the open jaws are on the beam shot's first frame
  return { body, pose, ref: still(...anchors({ ...body, roll: -0.5, t: twos(13.2), gape: true, grin: undefined }).mouth), mouth: pose(...anchors({ ...body, gape: true, grin: undefined }).mouth) };
}
// water thrown off the breach, in drawn drops; all of it down again in two thirds of a second
function spray(P, age, x, y, n, vx, vy, seed, size) {
  if (age < 0) return;
  for (let i = 0; i < n; i++) {
    const a = age - 0.08 * hash(i + seed), life = 0.34 + 0.3 * hash(i + seed + 9); if (a < 0 || a > life) continue;
    const u = hash(i + seed + 1) * 2 - 1, up = vy * (0.3 + 0.7 * hash(i + seed + 2)), X = x + u * vx * (0.3 + a * 2), Y = y - up * a * 2.2 + up * 2.4 * a * a, r = size * (0.25 + hash(i + seed + 3) ** 2) * (1 - a / life), dx = u * vx * 2, dy = -up * 2.2 + up * 4.8 * a;
    const L = Math.hypot(dx, dy) || 1;
    P.line([[X - (dx / L) * r * 5, Y - (dy / L) * r * 5], [X, Y], [X + (dx / L) * r, Y + (dy / L) * r]], [0, r * 1.7, 0.5], i % 3 ? "#bcd4ff" : "#f4f8ff", { wob: 0 });
  }
}
// the sea pouring off jaw and blades in torn sheets that break into drops
function pour(P, t, from) {
  const k = 1 - smooth(12.72, 13.16, t);
  if (k <= 0) return;
  for (const [j, [x0, y0]] of from.entries()) {
    const h = hash(j + 3.7), L = (60 + 150 * h) * (0.7 + 0.3 * Math.sin(t * 7 + j * 2) ** 2), w = (6 + 11 * hash(j + 9)) * k, sway = (v) => 7 * Math.sin(v * 5 - t * 14 + j);
    const left = [0, 0.35, 0.7, 1].map((v) => [x0 - w * (1 - v * 0.8) + sway(v), y0 + L * v]), right = [1, 0.7, 0.35, 0].map((v) => [x0 + w * (1 - v * 0.8) + sway(v + 0.4), y0 + L * v * 0.9]);
    P.fill([...left, [x0 + sway(1.1), y0 + L * 1.18, 1], ...right], { col: "#b6dcff", col2: "#3f74d0", grad: [x0, y0, x0, y0 + L], a1: 0.34 * k, wob: 2 });
    P.line(left, [0, 3.6 * k, 2.6 * k, 0], "#f4faff", { a1: 0.95 * k, wob: 1 });
    for (let i = 0; i < 3; i++) { const q = (t * (2 + h) + h * 3 + i * 0.33) % 1, r = (2 + 5 * hash(j * 5 + i)) * k * (1 - q * 0.6); P.fill(circle(x0 + sway(1 + q) * 1.6 + (i - 1) * 9, y0 + L * 1.15 + 210 * q * q, r, r * 1.5, 8), { col: "#e4f0ff", a1: k * (1 - q), wob: 0 }); }
  }
}
// the sea torn open: tongues of water standing up round the breach and falling back
function crown(P, age, x, y, w, h, seed, col = "#3c62c4", col2 = "#0b1448", lip = "#f4faff", ink = "#060817") {
  if (age < 0 || age > 0.62) return;
  const H = h * Math.sin(Math.PI * Math.min(1, age / 0.62)) ** 0.7;
  if (H < 6) return;
  const q = [[x - w, y + 30, 1]], tips = [];
  for (let i = 0; i < 6; i++) {
    const u = -0.9 + 0.36 * i, lean = u * 0.7, tall = H * (0.35 + 0.65 * hash(i + seed)) * (0.5 + Math.abs(u) * 0.6), X = x + u * w;
    q.push([X - w * 0.1, y - tall * 0.3], [X + lean * w * 0.25 + 8, y - tall, 1], [X + w * 0.09, y - tall * 0.42], [X + w * 0.2, y - H * 0.08]);
    tips.push([X + lean * w * 0.25 + 8, y - tall, X - w * 0.04, y - tall * 0.3]);
  }
  q.push([x + w, y + 30, 1]);
  P.fill(q, { col, col2, grad: [x, y - H, x, y + 20], hard: 0.55, jag: 24, ink, inkW: 4, wob: 5, tex: 0.5 });
  for (const [X, Y, x0, y0] of tips) {
    P.line([[x0, y0], [(x0 + X) / 2 - 6, (y0 + Y) / 2], [X, Y + 6]], [2, 12, 0], lip, { clip: q, wob: 3 });
    for (let j = 1; j < 4; j++) P.fill(circle(X + (X - x0) * 0.22 * j, Y - 22 * j + 90 * age * j * 0.5, 11 - 2.6 * j, 15 - 3 * j, 7), { col: lip, ink, inkW: 1.6 });
  }
}

const silhouette = (P, col) => ({
  fill: (p, o = {}) => { if (!o.add && !o.clip && !o.soft && (o.a1 ?? 1) > 0.5) P.fill(p, { col, wob: 0 }); },
  line: () => {},
  with: (f, draw) => P.with(f, draw),
});

// the blow through the surface, two frames on ones
function breach(F, t) {
  const second = t >= 12.45, cam = { x: 640, y: 430, zoom: second ? 0.92 : 0.8, roll: second ? -0.05 : -0.09 };
  const col = risen(12.8);
  F.cels((P) => {
    P.fill([[-900, -700, 1], [2200, -700, 1], [2200, 1500, 1], [-900, 1500, 1]], { col: "#ffffff", wob: 0 });
    for (let i = 0; i < 26; i++) { const g = i * 0.2417 + 0.2 * hash(i + (second ? 30 : 0)), c = Math.cos(g), n = Math.sin(g), R = 470 + 190 * hash(i + 4); P.line([[640 + c * 1200, 500 + n * 900], [640 + c * R, 500 + n * R * 0.66]], [14 + 30 * hash(i + 8), 0], "#000000", { wob: 0 }); }
  }, {});
  F.cels((P) => {
    P.with(col.pose, () => figure(silhouette(P, "#000000"), { ...col.body, roll: -0.3, gape: false, grin: 0.9, foam: 0, wet: 0, sheet: 0 }));
    crown(P, second ? 0.2 : 0.12, 640, 730, 600, 330, 41, "#000000", "#000000", "#ffffff", "#000000");
    spray(P, second ? 0.16 : 0.1, 640, 700, 90, 520, 520, 71, 13);
    const [ex, ey] = col.pose(...anchors({ ...col.body, roll: -0.3, gape: false }).eyes[0]);
    P.fill([[ex - 40, ey - 16, 1], [ex + 30, ey + 2, 1], [ex - 6, ey + 13]], { col: "#ffffff", wob: 0 });
  }, cam);
  return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05, bars: 0.07, neg: second ? 1 : 0 };
}

function surfaced(F, t) {
  const a = t - 13.2, view = upView(t), { f, r, u, lens } = basis(view), col = risen(t);
  const light = 0.16 * smooth(12.6, 13.2, t);
  const uni = { uT: t, uA: [224, 0, 0, light], uB: [1500, 0, 0, 0], uWide: 0, uEye: view.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uJolt: F.jolt };
  const world = (mode, far = 0) => F.g.draw(F.air.TC_GULF, F.paint, { ...uni, uMode: mode, uFar: far }, mode ? "over" : null);
  const lift = 1 - outCubic(ramp(12.32, 12.6, t));
  const seal = stand(F, view, [M[0], M[1] - 120 * lift, M[2]], { ax: col.ref[0], foot: col.ref[1], px: 600, m: 290 });
  // the head held close and in the middle of the frame, let out to the beam shot's first frame at the last
  const close = 1 - smooth(12.82, 13.15, t), ox = 190 * close, oy = -4 * close + 44 * (1 - smooth(12.6, 12.84, t));
  seal.sx += ox; seal.sy += oy; seal.zoom *= 1 + 0.04 * close;
  world(0);
  const toy = stand(F, view, [372, 0, 205], { ax: 640, foot: 540, px: 668, m: 52 });
  if (toy.z > 150) F.cels((P) => {
    P.fill(circle(640, 330, 520, 420, 20), { col: [0.03, 0.12, 0.4], add: 1, soft: 250, a1: 0.7, wob: 0 });
    rig(P, { x: 640, y: 540, s: 1, t, rim: "#e4f4ff" });
    foam(P, { x: 640, y: 552, w: 270, t, n: 9, seed: 44 });
  }, toy);
  F.cels((P) => {
    P.fill(circle(col.mouth[0] - 420, col.mouth[1] + 70, 420, 300, 20), { col: [0.03, 0.09, 0.36], add: 1, soft: 210, a1: 0.85 * light, wob: 0 });
    crown(P, t - 12.44, 150, 716, 230, 330, 3);
    crown(P, t - 12.43, 760, 732, 440, 300, 91);
    P.with(col.pose, () => figure(P, col.body));
    const a = anchors(col.body), [mx, my] = col.mouth;
    pour(P, t, [[mx - 40, my + 40], [mx - 112, my + 62], [mx - 196, my + 40], ...a.crest.filter((_, i) => i % 2).map((q) => col.pose(q[0], q[1] + 40))]);
  }, seal);
  world(1, seal.z * mix(0.55, 1, smooth(12.62, 13.0, t)));
  F.cels((P) => {
    foam(P, { x: 600, y: 722 + 130 * close, w: 600, t, n: 18, seed: 5 });
    crown(P, t - 12.47, 1100, 734, 210, 250, 23);
    crown(P, t - 12.5, 90, 742, 180, 180, 57);
    spray(P, t - 12.45, 420, 700, 46, 300, 500, 101, 11);
    spray(P, t - 12.47, 900, 700, 40, 260, 430, 201, 10);
    spray(P, t - 12.5, 640, 620, 70, 520, 620, 301, 14);
  }, seal);
  // the breath drawn in to the jaws, a ball of light where they open
  const wind = smooth(12.8, 13.18, t);
  if (wind > 0.02) F.cels((P) => {
    const m = at(view, M), k = 0.45 * wind * wind, T = Math.floor(t * 24), mx = m.x + ox, my = m.y + oy;
    P.fill(circle(mx, my, 90 * k), { col: [0.3, 0.9, 2], add: 1, soft: 80 * k + 1, a1: 0.85 * wind, wob: 0 });
    P.fill(Array.from({ length: 22 }, (_, i) => { const g = (i / 22) * 6.283 + 7 * hash(T), q = i % 2 ? 0.7 : 1.1 + 0.6 * hash(i + T); return [mx + Math.cos(g) * 30 * k * q, my + Math.sin(g) * 30 * k * q, 1]; }), { col: [2.4, 2.9, 3.4], ink: "#1c5cc8", inkW: 3 * wind, wob: 1 });
    for (let i = 0; i < 34; i++) { const g = i * 0.71, q = (((a * 7 + hash(i)) % 1) + 1) % 1, R = 340 * (1 - q) + 40; P.line([1.45, 1.18, 1].map((n) => [mx + Math.cos(g) * R * n, my + Math.sin(g) * R * n]), [0, (6 * q + 1) * wind, 0], i % 3 ? [1, 2.2, 3] : "#eef6ff", { wob: 0 }); }
  }, { x: 640, y: 360 });
  F.sky("TC_RAIN", { t, k: 0.4, blend: "add" });
  return { bloom: 0.62, knee: 0.95, tint: [0.95, 0.98, 1.05], vig: 0.5, bars: 0.07, fringe: 0.012, t };
}

// ---- what lives in the water, placed in the world so that the crane sweeps past it
const cyanNear = (p, tip, light) => clamp(light * 1.3 / (1 + (Math.hypot(p[0] - tip[0], p[1] - tip[1], p[2] - tip[2]) / 70) ** 2));
// silt and plankton
function snow(P, view, t, lo, hi, tip, light) {
  for (let i = 0; i < 420; i++) {
    const p = [-240 + 340 * hash(i + 1) + 4 * Math.sin(t * 0.9 + i), 2 + 190 * hash(i + 2) + 3 * t * hash(i + 5), -60 + 240 * hash(i + 3)];
    const a = at(view, p);
    if (a.z < lo || a.z >= hi || a.x < -20 || a.x > 1300 || a.y < -20 || a.y > 740) continue;
    const r = Math.min(7, (0.16 + 0.34 * hash(i + 4) ** 3) * a.k), c = cyanNear(p, tip, light);
    if (r < 0.7) continue;
    P.fill(circle(a.x, a.y, r, r, 6), { col: c > 0.35 ? [0.55, 1.5, 1.7] : "#4a86b8", a1: r > 3.5 ? 0.35 : 0.75, soft: r > 3.5 ? r * 0.7 : 0, wob: 0 });
  }
}
// bubbles running up from the bed, and from the muzzle as it braces
function bubble(P, x, y, r, a1) {
  if (r < 1.2) return;
  P.line(Array.from({ length: 11 }, (_, i) => [x + r * Math.cos((i / 10) * 6.283), y + r * Math.sin((i / 10) * 6.283) * 0.88]), [1, Math.max(1.2, r * 0.22), 1], "#8fdcf4", { a1: 0.8 * a1, wob: 0 });
  P.fill(circle(x - r * 0.35, y - r * 0.35, r * 0.26, r * 0.2, 6), { col: "#eefcff", a1, wob: 0 });
}
function bubbles(P, view, t, lo, hi, muzzle) {
  const VENTS = [[-150, 2, 70], [-118, 1, 96], [-66, -6, 20], [-182, 2, 30], [30, -20, 8], [88, 2, -36]];
  for (const [j, v] of VENTS.entries()) for (let i = 0; i < 16; i++) {
    const f = (t * (0.2 + 0.1 * hash(i + j * 31)) + hash(i + j * 17)) % 1, p = [v[0] + 14 * (hash(i * 3 + j) - 0.5) + 8 * Math.sin(f * 17 + i) * f, v[1] + 170 * f, v[2] + 5 * Math.cos(f * 13 + i) * f], a = at(view, p);
    if (a.z >= lo && a.z < hi && a.x > -30 && a.x < 1310 && a.y > -30 && a.y < 750) bubble(P, a.x, a.y, Math.min(13, (0.35 + 0.9 * hash(i + j) ** 2) * a.k), 1 - f * 0.6);
  }
  if (muzzle && at(view, muzzle).z >= lo && at(view, muzzle).z < hi) for (let i = 0; i < 44; i++) {
    const age = t - (11.55 + 0.7 * hash(i + 401)); if (age < 0 || age > 0.7) continue;
    const a = at(view, [muzzle[0] + (6 + 30 * hash(i + 3)) * age + 3 * Math.sin(age * 14 + i), muzzle[1] + (18 + 60 * hash(i + 5)) * age, muzzle[2] + 14 * (hash(i + 7) - 0.5)]);
    bubble(P, a.x, a.y, Math.min(17, (0.5 + 2.2 * hash(i + 9) ** 3) * a.k * (0.5 + age)), 1 - age / 0.8);
  }
}
// a school of fish wheeling, thrown outward each time a blade wakes: the small things that give it its size
function fish(P, view, t, lo, hi, tip, light, centre, n, seed, spread) {
  const scare = WAKE.reduce((s, c) => s + (t > c ? 1 - Math.exp(-(t - c) * 3.5) : 0), 0);
  for (let i = 0; i < n; i++) {
    const g = hash(i + seed) * 6.283 + t * (0.45 + 0.2 * hash(i + seed + 1)), R = spread * (0.35 + 0.65 * hash(i + seed + 2)) * (1 + 0.13 * scare);
    const p = [centre[0] + Math.cos(g) * R * 1.5, centre[1] + (hash(i + seed + 3) - 0.5) * spread * 0.55 + 3 * Math.sin(g * 3 + i) + 2.4 * scare * (hash(i + seed + 4) - 0.5) * 6, centre[2] + Math.sin(g) * R * 0.7];
    const a = at(view, p), b = at(view, [p[0] + Math.sin(g) * 4.2, p[1], p[2] - Math.cos(g) * 2.2]);
    if (a.z < lo || a.z >= hi || a.x < -30 || a.x > 1310 || a.y < -30 || a.y > 740) continue;
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), w = Math.min(7, 0.85 * a.k), c = cyanNear(p, tip, light);
    if (w < 1) continue;
    const flick = Math.sin(t * 22 + i * 2.1) * w * 0.7, nx = -dy / (L || 1), ny = dx / (L || 1);
    P.line([[a.x + dx + nx * flick, a.y + dy + ny * flick], [a.x + dx * 0.55, a.y + dy * 0.55], [a.x, a.y], [a.x - dx * 0.28, a.y - dy * 0.28]], [w * 0.9, w * 0.25, w * 1.5, 0], c > 0.3 ? [0.4, 1.25, 1.5] : "#04122a", { wob: 0 });
  }
}

export function loadStage(F) {
  space(F, "TC_DEEP", DEEP);
  F.shader("TC_WFIG", WFIG);
  F.shader("TC_LENS", LENS);
  F.layer = F.g.target(F.paint.w, F.paint.h);
}

// Catmull-Rom through keys [time, value, value, ...]
function spline(K, a) {
  let i = 0;
  while (i < K.length - 2 && a > K[i + 1][0]) i++;
  const p1 = K[i], p2 = K[i + 1], p0 = K[i - 1] ?? p1, p3 = K[i + 2] ?? p2, h = p2[0] - p1[0], u = clamp((a - p1[0]) / h), u2 = u * u, u3 = u2 * u;
  return p1.slice(1).map((v, j) => {
    const k = j + 1, m1 = ((p2[k] - p0[k]) / (p2[0] - p0[0])) * h, m2 = ((p3[k] - p1[k]) / (p3[0] - p1[0])) * h;
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2;
  });
}

// ---- under the sea: the creature is placed on the sheet by hand, and the world's camera cranes behind it
const WAKE = [10.78, 11.02, 11.27, 11.51, 11.76], KICK = [225, 367, 527, 687, 807]; // when each pair of blades wakes, and where on the drawing
const charged = (t) => WAKE.reduce((s, c) => s + 0.2 * ramp(c - 0.02, c + 0.05, t), 0);
const SLAM = 11.955; // the pull back to the whole of it
// [t, sheet x, sheet y of the drawing's point (600, 450), size, roll, how far the head end is turned away]
const PUSH = [
  [10.6, 704, 406, 0.80, -0.115, 0.80],
  [10.9, 690, 414, 0.84, -0.105, 0.72],
  [11.3, 648, 450, 0.95, -0.08, 0.54],
  [11.7, 560, 534, 1.15, -0.045, 0.30],
  [11.96, 522, 566, 1.24, -0.035, 0.22],
];
const AWE = [
  [12.0, 646, 444, 0.875, 0.02, -0.14],
  [12.1, 650, 440, 0.835, 0.024, -0.12],
  [12.25, 650, 436, 0.81, 0.012, -0.08],
  [12.3, 652, 466, 0.80, 0.05, -0.04],
  [12.36, 636, 408, 0.88, -0.12, 0.02],
  [12.42, 612, 322, 0.97, -0.27, 0.1],
];
// [t, eye x y z, look at x y z, fov, roll]
const CRANE = [
  [10.6, 0, 5, 232, -4, 106, 0, 52, -0.09],
  [11.3, 4, 22, 228, 4, 118, 0, 50, -0.055],
  [11.96, 14, 60, 218, 20, 136, 0, 48, -0.02],
];
const REVEAL = [
  [12.0, -4, 14, 286, 0, 108, 0, 58, 0.03],
  [12.26, -9, 12, 306, 0, 108, 0, 58, 0.014],
  [12.34, 2, 60, 270, 6, 150, 0, 62, -0.04],
  [12.42, 20, 150, 200, 24, 220, 0, 72, -0.12],
];
// the first run of keys, then a two-frame slam into the second
function keyed(a, b, t) {
  if (t < SLAM) return spline(a, t);
  const k = outCubic(ramp(SLAM, SLAM + 0.075, t)), from = spline(a, SLAM);
  return spline(b, t).map((v, i) => mix(from[i], v, k));
}

const PX = 600, PY = 450, FOCAL = 1500;
// the sheet it is drawn on, turned so that its head end stands farther off than its tail
const turned = (a) => (x, y) => { const u = x - PX, k = FOCAL / (FOCAL + u * Math.sin(a)); return [PX + u * Math.cos(a) * k, PY + (y - PY) * k, k]; };
// it swims: a wave down the body, a kick in the spine where each pair of blades wakes, the back arched before the reveal
function swim(t) {
  const d = twos(t), arch = smooth(11.55, 11.92, d) * (1 - smooth(11.96, 12.08, d));
  return (x, y) => {
    const tail = smooth(760, 60, x);
    let Y = y + Math.sin(x * 0.0082 + d * 7) * (4 + 42 * tail * tail) - 54 * arch * Math.exp(-(((x - 470) / 250) ** 2));
    for (let i = 0; i < 5; i++) { const e = d - WAKE[i]; if (e >= 0 && e < 0.45) Y -= 48 * Math.exp(-(((x - KICK[i]) / 95) ** 2)) * Math.sin(Math.min(Math.PI, 0.5 + e * 11)) * Math.exp(-e * 5); }
    return [x, Y, 1];
  };
}

// a ring of force in the water as torn, tapered arcs
function ring(P, x, y, R, squash, w, col, a1, seed) {
  if (a1 <= 0.01 || R < 12) return;
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.6 * hash(i + seed)) / 9) * 6.283, L = 0.25 + 0.4 * hash(i + seed + 3), r = R * (0.88 + 0.24 * hash(i + seed + 5));
    P.line([0, 0.33, 0.66, 1].map((u) => [x + r * Math.cos(a + L * u), y + r * squash * Math.sin(a + L * u)]), [0, w * (0.5 + hash(i + seed + 7)), w * 0.5, 0], col, { a1, wob: 1.5 });
  }
}
// the side-on crest, tail first [x, y, angle, length, width] and the neck's stretch in the roar: copied from tide-colossus-body.js
const CREST = [[188, 484, -0.8, 84, 46], [262, 512, -0.55, 108, 60], [330, 480, -0.55, 138, 76], [404, 428, -0.5, 172, 92], [486, 384, -0.4, 202, 108], [568, 362, -0.3, 220, 116], [650, 356, -0.22, 212, 110], [724, 342, -0.34, 184, 96], [786, 284, -0.66, 146, 78], [828, 214, -0.85, 104, 58]];
const bent = (r) => (x, y) => { const up = Math.max(0, (500 - y) / 400), chest = Math.exp(-((x - 830) ** 2 + (y - 470) ** 2) / 26000), tail = Math.max(0, (300 - x) / 260), hand = Math.max(0, Math.min(1, (x - 880) / 120)) * Math.max(0, Math.min(1, (y - 420) / 160)); return [x + r * (72 * chest - 46 * up + 44 * hand), y - r * (64 * up + 120 * tail)]; };
// a blade's outline, swelled by k, in drawing coordinates
function shard([x, y, a, L, w], k, roar) {
  const dx = Math.sin(a), dy = -Math.cos(a), bend = bent(roar);
  return [[-0.12, -0.5], [0.3, -0.46], [0.5, -0.5], [0.47, -0.3], [0.74, -0.24], [1, 0.02], [0.66, 0.16], [0.58, 0.46], [0.45, 0.27], [0.2, 0.55], [-0.12, 0.5]].map(([u, v]) => { const side = v * w * k - 0.16 * L * u * u; return [...bend(x + dx * L * k * u - dy * side, y + dy * L * k * u + dx * side), 1]; });
}
// a blade's outline on the sheet, with its middle and its length there
function burn(b, k, on, roar) {
  const q = shard(b, k, roar).map(([x, y]) => on(x, y));
  return { q, cx: q.reduce((s, p) => s + p[0], 0) / q.length, cy: q.reduce((s, p) => s + p[1], 0) / q.length, L: Math.hypot(q[5][0] - q[0][0], q[5][1] - q[0][1]) };
}
// a pair of blades catching: each burns past its own edge, white at the heart, throws slivers off and a ring through the water
function flare(P, e, pair, on, roar) {
  if (e < 0 || e > 0.19) return;
  const u = e / 0.19, a1 = 1 - u * u, k = Math.floor(e * 24);
  for (const [j, b] of pair.entries()) {
    const { q, cx, cy, L } = burn(b, 1.04 + 0.34 * (1 - outCubic(e * 14)), on, roar);
    P.fill(q, { col: [0.1, 0.85, 1.5], add: 1, soft: 22, a1, wob: 0 });
    P.fill(q, { col: [0.45, 1.6, 2.0], ink: "#0a2a6a", inkW: 3.4, a1, wob: 1 });
    P.fill(burn(b, 0.7, on, roar).q, { col: [2.6, 3.0, 3.1], a1, wob: 1 });
    for (let i = 0; i < 9 * j; i++) {
      const g = -Math.PI / 2 + (i / 8 - 0.5) * 3.8 + 0.2 * (hash(i + k + 40) - 0.5), c = Math.cos(g), n = Math.sin(g), r0 = L * (0.55 + 1.3 * outCubic(e * 6)), r1 = r0 + L * (0.3 + 1.1 * hash(i + k + j)) * (1 - u);
      P.line([[cx + c * r0, cy + n * r0], [cx + c * (r0 * 0.4 + r1 * 0.6), cy + n * (r0 * 0.4 + r1 * 0.6)], [cx + c * r1, cy + n * r1]], [0, (9 - 3 * (i % 3)) * (1 - u) + 1, 0], i % 2 ? [1.0, 2.3, 2.8] : [2.5, 2.9, 3.1], { a1, wob: 0 });
    }
    if (j === 1) ring(P, cx, cy, L * (0.9 + 2.3 * outCubic(e * 5)), 0.62, 11 * a1, "#d8f6ff", a1, k);
  }
}
// the whole crest going off at once: each blade its own white heart in a cyan skin, inked apart from its neighbours
function blaze(P, g, on, roar) {
  if (g < 0 || g > 0.2) return;
  const a1 = 1 - ramp(0.02, 0.17, g), swell = 1.0 + 0.22 * (1 - outCubic(g * 10));
  for (const b of CREST) P.fill(burn(b, swell * 1.1, on, roar).q, { col: [0.05, 0.6, 1.3], add: 1, soft: 24, a1: a1 * 0.8, wob: 0 });
  for (const b of CREST) {
    P.fill(burn(b, swell, on, roar).q, { col: [0.06, 0.82, 1.35], ink: "#031038", inkW: 6, a1, wob: 1 });
    P.fill(burn(b, swell * 0.48, on, roar).q, { col: [2.4, 2.9, 3.0], a1, wob: 1 });
  }
}
// what the woken blades throw: a pool of light round each pair, and a shaft of it up to the surface
function shafts(P, tips, n, t, k) {
  for (let j = 0; 2 * j <= n; j++) {
    const [x, y] = tips[Math.min(n, 2 * j + 1)], w = 1 + 0.3 * Math.sin(t * 9 + j * 2.3), X = x + (x - 640) * 0.45 - 30;
    P.fill([[x - 16, y, 1], [X - 70 * w, -60, 1], [X + 40 * w, -60, 1], [x + 14, y, 1]], { col: [0.03, 0.26, 0.5], add: 1, soft: 14, a1: 0.55 * k, wob: 0 });
    P.fill([[x - 5, y, 1], [X - 30 * w, -60, 1], [X - 4 * w, -60, 1], [x + 5, y, 1]], { col: [0.08, 0.42, 0.62], add: 1, soft: 5, a1: 0.45 * k, wob: 0 });
    P.fill(circle(x, y - 14, 120, 110, 16), { col: [0.01, 0.14, 0.34], add: 1, soft: 105, a1: 0.6 * k, wob: 0 });
  }
}
// the rig's tug far overhead, seen from under the water: the thing that says how big the rest is
function tug(P, x, y, k, t) {
  const at = (u, v, c = 0) => [x + u * k, y + v * k, c];
  P.fill([at(22, 16, 1), at(-30, 300, 1), at(150, 270, 1)], { col: [0.25, 0.62, 0.85], add: 1, soft: 14, a1: 0.34, wob: 0 });
  // the water it parts, a bright torn line either side
  for (const [v, w] of [[-5, 5], [1, 2.5]]) P.line([at(-190, v + 3 * Math.sin(t * 9)), at(-110, v - 4), at(-40, v), at(60, v - 2), at(92, v + 1)], [0, w * k, w * k, w * k * 0.6, 0], "#d4f4ff", { a1: 0.9, wob: 2 });
  const hull = [at(-58, -2, 1), at(70, -2, 1), at(54, 14), at(30, 24), at(-4, 27), at(-38, 24, 1), at(-44, 13), at(-58, 12, 1)];
  P.fill(hull, { col: "#01030c", ink: "#9fe4ff", inkW: 2, wob: 0.3 });
  P.line([at(-36, 17), at(10, 20), at(50, 11)], [0, 2.6 * k, 0], "#2e6cb0", { wob: 0 });
  P.fill([at(-50, 12, 1), at(-44, 12, 1), at(-46, 30, 1), at(-55, 28, 1)], { col: "#01030c", ink: "#9fe4ff", inkW: 1.6, wob: 0 });
  for (const m of [-1, 1]) P.fill(circle(x - 61 * k, y + (18 + 7 * m * Math.sin(t * 40)) * k, 3.4 * k, 6 * k, 8), { col: "#7fc8f0", wob: 0 });
  for (let i = 0; i < 9; i++) { const u = (t * 1.7 + hash(i)) % 1; bubble(P, x - k * (68 + 110 * u), y + k * (16 + 22 * (hash(i + 3) - 0.5) - 12 * u), k * (3 + 4 * hash(i + 5)) * (1 - u * 0.5), 1 - u); }
  P.fill(circle(x + 22 * k, y + 16 * k, 6 * k, 5 * k, 10), { col: [2.8, 2.5, 1.7], wob: 0 });
  P.fill(circle(x + 22 * k, y + 16 * k, 20 * k, 16 * k, 10), { col: [0.9, 0.7, 0.3], add: 1, soft: 18 * k, a1: 0.7, wob: 0 });
}
// fish no longer than its teeth, wheeling across its lit flank
function shoal(P, t, cx, cy, n, rx, ry, seed, a1) {
  for (let i = 0; i < n; i++) {
    const g = hash(i + seed) * 6.283 + t * (1.0 + 0.6 * hash(i + seed + 1)), R = 0.45 + 0.55 * hash(i + seed + 2), x = cx + Math.cos(g) * rx * R, y = cy + Math.sin(g) * ry * R + 9 * Math.sin(g * 3 + i), dx = -Math.sin(g) * rx, dy = Math.cos(g) * ry, L = Math.hypot(dx, dy) || 1, l = 6 + 6 * hash(i + seed + 3), wag = Math.sin(t * 23 + i * 2.1) * l * 0.3;
    P.line([[x - (dx / L) * l - (dy / L) * wag, y - (dy / L) * l + (dx / L) * wag], [x - (dx / L) * l * 0.4, y - (dy / L) * l * 0.4], [x, y], [x + (dx / L) * l * 0.7, y + (dy / L) * l * 0.7]], [l * 0.6, 1, l * 0.52, 0], "#010715", { a1, wob: 0 });
  }
}

export function stageShot(F, t) {
  F.jolt = shake(t, [[10.78, 6], [11.02, 6], [11.27, 7], [11.51, 7], [11.76, 9], [12.0, 20, 0.14], [12.42, 34, 0.14]]).map((v, i) => v + F.jolt[i]);
  if (t >= 12.4 - 1e-6 && t < 12.48) return breach(F, t);
  if (t >= 12.48) {
    const drain = ramp(12.43, 12.55, t), wet = 1 - smooth(12.58, 12.86, t);
    if (drain >= 1 && wet <= 0) return surfaced(F, t);
    const main = F.paint;
    F.paint = F.layer;
    F.g.clear(F.paint, [0, 0, 0, 1]);
    const look = surfaced(F, t);
    F.paint = main;
    F.g.draw(F.air.TC_LENS, F.paint, { uT: t, uTex: F.layer, uCam: [0, 0, 1], uA: [-60 + 920 * drain ** 0.6, wet, 0, 0] });
    return { ...look, zoomBlur: 0.035 * (1 - smooth(12.48, 12.62, t)), fringe: 0.012 + 0.02 * wet };
  }
  const [cx, cy, size, roll, turn] = keyed(PUSH, AWE, t);
  const [ex, ey, ez, lx, ly, lz, fov, lean] = keyed(CRANE, REVEAL, t);
  const view = { eye: [ex, ey, ez], to: [lx, ly, lz], fov, roll: lean };
  const d = twos(t, 24), charge = charged(t), n = Math.min(9, Math.round(charge * 10) - 1), whole = ramp(SLAM, 12.0, t);
  let punch = 0;
  for (const c of WAKE) if (t >= c - 0.01) punch = Math.exp(-(t - c) * 9);
  // chin down and braced; the head comes up blade by blade and is thrown back, jaws wide, when the last has caught
  const nod = mix(mix(mix(0.22, -0.02, smooth(10.75, 11.3, d)), -0.22, smooth(11.4, 11.88, d)), -0.36, smooth(11.96, 12.05, d));
  const body = { pose: "profile", x: 560, y: 712, s: 1, expression: "power", dim: true, charge, power: smooth(11.1, 12.0, t), grin: 0.05 + 0.4 * smooth(11.35, 11.9, d) + 0.85 * smooth(11.96, 12.05, d), roll: nod, roar: 0.5 * smooth(11.0, 11.85, d) + 0.4 * smooth(11.96, 12.06, d), breath: 8, swing: 40, eyes: 1.4 + 1.2 * charge, brow: -7, wind: 2.4, rim: "#7fd8ff", t: d };
  const wave = swim(t), card = turned(turn), co = Math.cos(roll), sn = Math.sin(roll);
  // a point of the drawing on the sheet
  const on = (x, y) => { const [wx, wy] = wave(x, y), [X, Y] = card(wx, wy), u = (X - PX) * size, v = (Y - PY) * size; return [cx + co * u - sn * v, cy + sn * u + co * v]; };
  // and back out into the world, at the creature's distance
  const { f, r, u, lens } = basis(view), Z = (0 - ex) * f[0] + (105 - ey) * f[1] + (0 - ez) * f[2];
  const world = ([sx, sy], z = Z) => { const k = (360 * lens) / z; return [0, 1, 2].map((i) => view.eye[i] + f[i] * z + (r[i] * (sx - 640) + u[i] * (360 - sy)) / k); };
  const tips = anchors(body).crest.map(([x, y]) => on(x, y));
  const tip = tips[Math.max(0, n)];
  const light = charge > 0.01 ? 0.25 + 0.85 * charge + 0.9 * punch : 0;
  // the lit water behind it: bright for the silhouette, drawn back as the blades take over, flooding at the reveal
  const halo = mix(1.05, 0.2, smooth(10.76, 11.3, t)) + 0.16 * punch + 0.12 * whole;
  const uni = { t, k: mix(1, 1.6, whole), a: [...world(tips[0]), light * (1 + 1.3 * whole)], b: [...world(tip), halo], c: [...world([mix(cx, 640, 0.5), mix(318, 290, whole)], Z + 170), punch], d: [...world(on(90, 716), Z - 2), clamp(charge * 1.1 + 0.6 * punch)], step: 0.92 };
  march(F, "TC_DEEP", view, uni);

  const muzzle = on(...anchors({ ...body, gape: true }).mouth), sheetCam = { x: 640, y: 360 };
  const life = (lo, hi) => F.cels((P) => {
    snow(P, view, t, lo, hi, world(tip), light);
    fish(P, view, t, lo, hi, world(tip), light, [30, 168, -70], 130, 3, 52);
    bubbles(P, view, t, lo, hi, world(muzzle, Z - 3));
  }, sheetCam);
  life(Z, 1e9);
  F.cels((P) => {
    const k = smooth(10.6, 11.96, t);
    tug(P, mix(mix(508, 300, k), 448, whole), mix(mix(122, 84, k), 104, whole), mix(mix(1.05, 0.9, k), 0.66, whole), t);
    for (let i = 1; i <= n; i += 2) P.fill(circle(tips[i][0], tips[i][1], 56, 66, 12), { col: [0.015, 0.2, 0.5], add: 1, soft: 52, a1: 0.22 + 0.3 * punch + 0.1 * whole, wob: 0 });
    if (n >= 0) shafts(P, tips, n, t, 0.18 + 0.3 * punch + 0.18 * whole);
    // the pressure wave off it: broad torn strokes running out behind it
    const g = t - 12.0 + 0.001;
    if (g >= 0 && g < 0.3) {
      const R = 300 + 430 * outCubic(g * 3.2), fade = 1 - g / 0.3;
      for (let i = 0; i < 7; i++) {
        const q0 = (i + 0.5 * hash(i + 61)) * 0.9, L = 0.55 + 0.3 * hash(i + 63), rr = R * (0.94 + 0.12 * hash(i + 65)), q = [0, 0.25, 0.5, 0.75, 1].map((v) => [cx + rr * Math.cos(q0 + L * v), cy - 70 + rr * 0.62 * Math.sin(q0 + L * v)]);
        P.line(q, [0, 80 * fade, 100 * fade, 60 * fade, 0], [0.03, 0.32, 0.62], { add: 1, soft: 34, a1: fade, wob: 0 });
        P.line(q, [0, 15 * fade, 20 * fade, 9 * fade, 0], "#d8f8ff", { a1: fade, wob: 4 });
      }
    }
    // at the reveal the whole crest throws light
    if (whole > 0) for (let i = 0; i < 17; i++) { const g = -Math.PI + 0.12 + i * 0.182 + 0.05 * hash(i), R = 900, mx = 610, my = 470, w = 0.018 + 0.03 * hash(i + 5 + Math.floor(t * 12)); P.fill([[mx, my, 1], [mx + Math.cos(g - w) * R, my + Math.sin(g - w) * R, 1], [mx + Math.cos(g + w) * R, my + Math.sin(g + w) * R, 1]], { col: [0.03, 0.26, 0.5], add: 1, soft: 34, a1: whole * (0.25 + 0.6 * hash(i + 2) ** 2) * (1 + 1.2 * Math.exp(-Math.max(0, t - 12) * 9)), wob: 0 }); }
  }, sheetCam);
  // the colossus, drawn on its own sheet and seen through the water
  F.g.clear(F.layer, [0, 0, 0, 0]);
  const P = F.P;
  P.with(card, () => P.with(wave, () => {
    figure(P, { ...body, wet: 0, sheet: 0, foam: 0 }); drowned(P, t);
    for (const [x, y] of anchors({ ...body, gape: true }).eyes) {
      P.fill(circle(x, y, 56, 34, 14), { col: [0.1, 0.55, 1.1], add: 1, soft: 44, a1: 0.7, wob: 0 });
      P.fill([[x - 26, y - 9, 1], [x + 16, y + 1], [x + 28, y + 10, 1], [x - 2, y + 11]], { col: [1.6, 2.8, 3.1], wob: 0 });
      P.line([[x - 60, y - 1], [x, y + 1], [x + 60, y + 3]], [0, 5, 0], [1.2, 2.2, 2.9], { add: 1, a1: 0.8, wob: 0 });
    }
  }));
  P.flush(F.layer, camera({ x: PX, y: PY, zoom: size, roll, sx: cx - 640 + F.jolt[0], sy: cy - 360 + F.jolt[1] }));
  F.g.draw(F.air.TC_WFIG, F.paint, { uT: t, uTex: F.layer, uCam: [0, 0, 1], uA: [0.13, clamp(light), cy - 390 * size, cy + 320 * size], uB: [tip[0] + F.jolt[0], tip[1] + F.jolt[1], charge > 0.01 ? 0.55 + 0.9 * punch : 0, 230 + 160 * punch] }, "over");
  // what stands nearer than it
  march(F, "TC_DEEP", view, { ...uni, far: Z * 0.68 });
  life(1, Z);
  F.cels((P) => {
    shoal(P, t, mix(560, 690, whole), mix(600, 500, whole), 46, 250, 78, 41, smooth(10.9, 11.3, t));
    if (whole > 0) shoal(P, t, 330, 330, 34, 130, 90, 403, whole);
    for (const [i, c] of WAKE.entries()) flare(P, t - c, CREST.slice(2 * i, 2 * i + 2), on, body.roar);
    const g = t - 12.0 + 0.001;
    if (g >= 0) {
      blaze(P, g, on, body.roar);
      // the reveal: the roar leaving its jaws in bubbles
      for (let i = 0; i < 60; i++) { const e = g - 0.12 * hash(i + 601); if (e < 0 || e > 0.45) continue; const a = -0.55 + 1.0 * hash(i + 3), v = 240 + 620 * hash(i + 5); bubble(P, muzzle[0] + Math.cos(a) * v * e + 14, muzzle[1] + Math.sin(a) * v * e - 190 * e * e, 2 + 15 * hash(i + 9) ** 3, 1 - e / 0.5); }
    }
    // the drive for the surface: the water torn down past it in heavy strokes, and the boil it leaves under it
    const up = smooth(12.25, 12.33, t);
    if (up > 0) {
      for (let i = 0; i < 40; i++) {
        const side = i % 2 ? 1 : -1, x = 640 + side * (240 + 420 * hash(i + 71)), q = (hash(i + 13) + (t - 12.2) * (3.4 + 2 * hash(i))) % 1, y = q * 1100 - 300, L = 160 + 320 * hash(i + 29), lean = (x - 700) / 900;
        P.line([[x, y], [x + lean * L * 0.6, y + L * 0.6], [x + lean * L, y + L]], [0, 5 + 16 * hash(i + 8) ** 2, 0], i % 3 ? "#5fb4f4" : "#e8fbff", { a1: up * 0.9, wob: 0 });
      }
      const g2 = t - 12.3;
      for (let i = 0; i < 110; i++) {
        const e = g2 - 0.08 * hash(i + 301); if (e < 0) continue;
        const x = cx - 320 * size + 600 * size * hash(i + 302) + (hash(i + 303) - 0.5) * 1300 * e, y = cy + 170 + 300 * hash(i + 304) ** 2 + 420 * e, r = 3 + 24 * hash(i + 305) ** 5;
        if (r > 9) bubble(P, x, y, r, 1); else P.fill(circle(x, y, r, r * 1.6, 8), { col: i % 4 ? "#8fd8fa" : "#f4fdff", a1: 0.9, wob: 1 });
      }
    }
  }, sheetCam);

  const awe = t >= 12.0 ? Math.exp(-(t - 12.0) * 8) : 0;
  return { bloom: 0.7 + 0.3 * punch + 0.16 * charge + 0.18 * awe, knee: 0.82, tint: [0.94, 0.99, 1.06], vig: 0.5, bars: 0.07, fringe: 0.01 + 0.014 * punch + 0.02 * awe, sat: 1.1, flash: 0.08 * punch * (t < 11.9 ? 1 : 0) + (t >= 12.0 - 1e-6 && t < 12.04 ? 0.13 : 0), flashC: [0.55, 0.92, 1], zoomBlur: 0.014 * punch + 0.02 * awe, zoomAt: [clamp(tip[0] / 1280, 0.2, 0.8), clamp(1 - tip[1] / 720, 0.2, 0.8)] };
}

function mix(a, b, t) { return a + (b - a) * t; }

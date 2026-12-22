// The Regent's throne hall in real space, and the one move through it: past a fallen stone hand, round to the two drowned kings who
// hold the broken vault, their bow over the throne, the dive between their faces to its eyes, and the snap back as the gold ring
// takes them. World: y up, metres, the throne at 0.
import { at, march, space, stand } from "../space.js";
import * as S from "./regent.js";
import { act, clamp, hash, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const M = 16, SEAT = [0, 4, 0]; // the throne's height and foot
const high = (y) => SEAT[1] + (M * (S.FOOT - y)) / (S.FOOT - S.TOP); // the world height of a row of the Regent's drawing
const FACE = [0, high(215), 0];
const KX = 18, KZ = -14, PV = 22; // the kings: half their spread, their depth, their hips
const HS = 1.3, NECK = 5.4, NOD = -0.55; // their heads: size, height over the neck, how far the faces stay up as they bow
const HIT = 5.75;

const HALL = `
#define STEPS 250
const float KX = ${KX.toFixed(1)}, KZ = ${KZ.toFixed(1)}, PV = ${PV.toFixed(1)}, HS = ${HS.toFixed(2)}, NECK = ${NECK.toFixed(2)};
const vec3 LK = normalize(vec3(-.44, .80, .40));    // the one hard shaft, from upper left
const vec3 S0 = vec3(0., 11., 1.);                  // where the shaft lands
const vec3 GLOWP = vec3(0., 12., 9.);               // the light the Regent gives off
// uA: bow of the left and right king (radians), 0, hand-to-heart 0..1. uB: radius of the gold ring, how high it has climbed
// the kings, the shaft's strength,
// the held breath. uC.x: how much the heads nod with the bow (negative: the faces stay up),
// uC.y: how far they have bowed 0..1. uD: where the right king's head is

float ell(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return a * (a - 1.) / b; }
float capr(vec3 p, vec3 a, vec3 b, float ra, float rb) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(ra, rb, h); }
// a cut block of stone from a to b
float slab(vec3 p, vec3 a, vec3 b, float w, float h, float r) {
  vec3 d = b - a; float L = length(d); d /= L;
  vec3 s = normalize(cross(d, vec3(0., 1., .001))), u = cross(s, d), q = p - (a + b) * .5;
  return box(vec3(dot(q, s), dot(q, u), dot(q, d)), vec3(w, h, L * .5), r);
}

// a king's frames: q standing at his feet, u on his hips (bowing), h in his head (in head units)
void kingAt(vec3 p, out vec3 q, out vec3 u, out vec3 h, out float side) {
  side = p.x < 0. ? -1. : 1.;
  q = vec3(abs(p.x) - KX, p.y, p.z - KZ);
  float th = side < 0. ? uA.x : uA.y;
  u = q - vec3(0, PV, 0);
  u.xy = rot(-th * .16) * u.xy; u.xz = rot(-th * .2) * u.xz; u.yz = rot(-th) * u.yz;
  h = u - vec3(0, 18., .8);
  h.yz = rot(-uC.x * th) * h.yz;
  h.y -= NECK;
  h /= HS;
}
float headD(vec3 h, float side) {
  float bound = length(h - vec3(0, -3, 0)) - 12.5;
  if (bound > .6) return bound;
  vec3 m = vec3(abs(h.x), h.y, h.z);
  float d = ell(h, vec3(3.5, 4.3, 3.6));
  d = max(d, -(length((m - vec3(1.45, .15, 3.6)) * vec3(1, 1.5, 1)) - 1.15) * .65);
  d = smin(d, capr(m, vec3(.1, 1.15, 3.35), vec3(2.8, 1.55, 2.35), .72, .52), .4);   // brow
  d = min(d, capr(m, vec3(.7, .02, 2.85), vec3(2.2, .12, 2.5), .46, .34));           // closed lids
  d = smin(d, capr(h, vec3(0, 1.0, 3.45), vec3(0, -.95, 4.2), .34, .66), .3);         // nose
  d = smin(d, capr(m, vec3(.2, -2.1, 3.7), vec3(2.3, -3.4, 3.1), .78, .55), .25);     // moustache
  d = min(d, capr(m, vec3(2.3, -3.4, 3.1), vec3(3.0, -6.6, 2.8), .55, .16));
  // the beard: a carved fall of strands down the chest, forked at the end
  float k = clamp((-h.y - 2.5) / 10.5, 0., 1.), w = mix(3.0, 1.1, k * k), zc = mix(2.2, 4.3, smoothstep(0., .6, k));
  float b = (length(vec2(h.x / w, (h.z - zc) / 1.25)) - 1.) * 1.0;
  b += .16 * abs(sin(h.x * 3.4 + .7 * sin(h.y * .6)));
  b = max(b, max(h.y + 2.4, -h.y - 12.2 - 2. * abs(fract(h.x * .55) - .5)));
  d = min(d, b * .85);
  d = min(d, max(ell(h - vec3(0, -1.2, -1.1), vec3(4.3, 5.4, 3.5)), h.z - 1.3));      // hair behind
  // the crown: a band and eight points, one of them broken off
  vec3 c = h - vec3(0, 3.3, 0);
  float r = length(c.xz);
  d = min(d, max(abs(r - 3.2) - .5, abs(c.y) - .8));
  float a = atan(c.x, c.z), id = floor(a / .7854 + .5);
  vec3 s = c; s.xz = rot(id * .7854) * c.xz;
  float tall = id == 0. ? 4.8 : mod(id + 8., 2.) < .5 ? 3.9 : 2.5;
  if (id == (side < 0. ? 1. : -2.)) tall = 1.3;
  d = min(d, capr(s, vec3(0, .5, 3.25), vec3(0, tall, 3.55), .62, .05));
  d = min(d, length(s - vec3(0, tall + .15, 3.55)) - (tall > 2. ? .34 : .0));
  return d;
}
float torsoD(vec3 u) {
  float t = clamp(u.y / 16., 0., 1.);
  vec2 r = mix(vec2(4.6, 3.7), vec2(6.0, 4.0), t);
  float d = (length(u.xz / r) - 1.) * min(r.x, r.y);
  d = max(d, max(-u.y - 1., u.y - 15.));
  d = smin(d, ell(u - vec3(0, 14., .2), vec3(6.3, 3.5, 4.2)), 1.2);
  vec3 m = vec3(abs(u.x) - 6.5, u.y - 15.3, u.z);
  d = min(d, ell(m, vec3(3.5, 2.5, 3.7)));
  d = min(d, ell(m - vec3(.9, -2.1, 0), vec3(2.9, 1.5, 3.2)));
  d = min(d, ell(m - vec3(1.5, -3.8, 0), vec3(2.3, 1.2, 2.7)));
  d = min(d, capr(m, vec3(.6, 1.6, 0), vec3(2.6, 4.6, -.6), .9, .08));                  // a spike on each shoulder
  d = min(d, box(u - vec3(0, 1.2, 0), vec3(4.9, 1.1, 3.9), .7));                      // belt
  d = min(d, capr(u, vec3(0, 15, 0), vec3(0, 20, .4), 2.3, 2.0));                     // neck
  return d;
}
float kingD(vec3 p) {
  float bb = box(vec3(abs(p.x) - KX + 2., p.y - 34., p.z - KZ - 12.), vec3(16., 35., 23.), 0.);
  if (bb > 1.5) return bb;
  vec3 q, u, h; float side; kingAt(p, q, u, h, side);
  float d = box(q - vec3(0, 1.3, 0), vec3(8.6, 1.3, 7.6), .2);
  d = min(d, box(q - vec3(0, 3.1, 0), vec3(7.5, .6, 6.5), .15));
  // the robe: heavy upright folds
  float y = clamp((q.y - 3.6) / 19., 0., 1.);
  vec2 r = mix(vec2(8.3, 6.5), vec2(4.7, 3.8), pow(y, .7));
  float a7 = atan(q.x, q.z) * 6.5;
  float sk = (length(q.xz / r) - 1.) * min(r.x, r.y) - .95 * abs(cos(a7)) * (1. - .7 * y);
  d = min(d, max(sk * .72, max(3.6 + 1.1 * abs(sin(a7)) - q.y, q.y - 23.)));
  d = min(d, max(max(abs(q.x) - 1.5 + .3 * y, abs(q.y - 14.) - 8.4), abs(q.z - r.y - .75) - .45));
  d = min(d, box(vec3(abs(q.x) - 2.4, q.y - 4.4, q.z - 5.9), vec3(1.3, .9, 1.6), .7));
  d = smin(d, torsoD(u), .7);
  d = min(d, headD(h, side) * HS);
  // the outer arm stays up under the vault
  float th = side < 0. ? uA.x : uA.y;
  vec3 sh = vec3(6.6, 15., 0); sh.yz = rot(th) * sh.yz; sh.xz = rot(th * .2) * sh.xz; sh.xy = rot(th * .16) * sh.xy; sh.y += PV;
  vec3 hd = vec3(7.0, 54.6, .2), el = mix(sh, hd, .48) + vec3(3.6, -1.6, -.4);
  d = smin(d, capr(q, sh, el, 2.1, 1.65), .5);
  d = min(d, capr(q, el, hd, 1.8, 1.15));
  d = min(d, capr(q, mix(el, hd, .72), mix(el, hd, .9), 1.75, 1.6));
  d = min(d, ell(q - hd - vec3(-.2, 1.1, 0), vec3(1.9, 1.3, 2.0)));
  for (int i = 0; i < 4; i++) { float z = -1.45 + .97 * float(i); d = min(d, capr(q, hd + vec3(-.5, 1.4, z), hd + vec3(-2.2, 2.9, z), .48, .36)); }
  // the inner one comes to the heart as he bows
  float k = uA.w;
  vec3 s2 = vec3(-6.6, 15, 0), e2 = mix(vec3(-9.4, 7.6, .8), vec3(-8.2, 8.2, 4.4), k), h2 = mix(vec3(-8.6, -.4, 2.4), vec3(-1.6, 9.6, 6.1), k);
  d = min(d, capr(u, s2, e2, 2.1, 1.6));
  d = min(d, capr(u, e2, h2, 1.65, 1.15));
  d = min(d, ell(u - h2 - mix(vec3(0, -1.2, 0), vec3(.9, .3, .1), k), mix(vec3(1.2, 1.6, 1.0), vec3(1.8, 1.25, .9), k)));
  return d;
}

// the broken vault: two great ribs the kings hold and a third far behind
float vaultD(vec3 p) {
  if (p.y < 30.) return 31. - p.y;
  vec3 a = vec3(abs(p.x), p.y - 38., p.z - KZ);
  float ring_ = length(a.xy) - 30.;
  float d = max(max(abs(ring_) - 1.5, abs(a.z) - 1.5), max(7. + 2.5 * noise(p.yz * .5) - a.x, 8. - a.y));
  d = min(d, max(max(abs(ring_ - 2.6) - .5, abs(a.z) - 2.0), max(9. + 3. * noise(p.yz * .4 + 3.) - a.x, 8. - a.y)));
  d = min(d, max(max(abs(length(vec2(abs(p.x), p.y - 34.)) - 33.) - 1.1, abs(p.z - KZ + 18.) - 1.1), max(13. - abs(p.x), 44. - p.y)));
  return d;
}
// the nave: pointed arches marching away on both sides, piers, and a far wall of tall lancets
float naveD(vec3 p) {
  float x = abs(p.x) - 37.;
  float d = 1e5;
  if (x > -6.) {
    float z = mod(p.z + 9., 18.) - 9.;
    float o = p.y < 27. ? abs(z) - 6.6 : length(vec2(abs(z) + 4., p.y - 27.)) - 10.6;
    float wall = max(max(abs(x) - 1.6, p.y - 49. - 3. * noise(p.zz * .3)), -o);
    float pier = max(length(vec2(x + 2., abs(z) - 9.)) - 1.5, p.y - 37.);
    pier = min(pier, box(vec3(x + 2., p.y - 37.5, abs(z) - 9.), vec3(2.2, .8, 2.2), .1));
    pier = min(pier, max(length(vec2(x + 3.4, abs(abs(z) - 9.) - 1.2)) - .45, p.y - 36.));
    d = max(min(wall, pier), -p.z - 86.);
  } else d = -x - 4.;
  float bx = mod(p.x, 15.) - 7.5;
  float o = p.y < 38. ? abs(bx) - 3.6 : length(vec2(abs(bx) + 3.2, p.y - 38.)) - 6.8;
  o = max(o, 7. - p.y);
  float back = max(max(abs(p.z + 84.) - 1.8, p.y - 62. - 14. * noise(p.xx * .09 + 3.)), -o);
  back = min(back, box(vec3(abs(bx) - 7.5, p.y - 30., p.z + 81.), vec3(1.1, 32., 1.6), .1));
  return min(d, back);
}
// the throne's platform and the stair in front of it
float daisD(vec3 p) {
  float bb = box(p - vec3(0, 2.5, 2.), vec3(16., 6., 14.), 0.);
  if (bb > 1.) return bb;
  float d = box(p - vec3(0, 2., -3.), vec3(8.6, 2., 6.), .12);
  float j0 = floor((p.z - 3.) / 1.25);
  for (int k = -1; k <= 1; k++) { float j = clamp(j0 + float(k), 0., 6.), h = 4. - .55 * (j + 1.); if (h > 0.) d = min(d, box(p - vec3(0, h * .5, 3.62 + 1.25 * j), vec3(8.6 + .6 * j, h * .5, .64), .04)); }
  vec3 m = vec3(abs(p.x) - 11., p.y, p.z - 2.);
  d = min(d, box(m - vec3(0, 3.2, 0), vec3(.55, 3.2, .55), .06));
  d = min(d, box(m - vec3(0, 6.6, 0), vec3(.95, .25, .95), .05));
  d = min(d, length(m - vec3(0, 7.5, 0)) - .62);
  return d;
}
// the fallen hand: cut stone, come down wrist first and standing in its own rubble, palm open, one finger snapped off
const vec3 HANDP = vec3(22.6, -.2, 19.5);
vec3 handL(vec3 p) { vec3 c = p - HANDP; c.xz = rot(.1) * c.xz; c.xy = rot(.17) * c.xy; return c / .89; }
float handD(vec3 p) {
  vec3 c = handL(p);
  float bb = length(c - vec3(-.6, 5.5, .5)) - 8.2;
  if (bb > 1.) return bb * .89;
  float d = box(c - vec3(0, 4.5, 0), vec3(2.75, 2.15, .8), .55);
  d = smin(d, ell(c - vec3(-1.55, 3.4, .35), vec3(1.35, 1.8, 1.05)), .5);
  d = min(d, slab(c, vec3(.1, -1.2, -.1), vec3(0, 3.0, 0), 2.0, .92, .4));
  for (int i = 0; i < 4; i++) {
    float fi = float(i), n = fi - 1.5, len = i == 1 ? 1.08 : i == 2 ? 1. : i == 0 ? .9 : .84;
    vec3 a = vec3(-2.08 + 1.39 * fi, 6.3, 0.), b = a + vec3(n * .3, 2.25 * len, .2), e = b + vec3(n * .2, 1.7 * len, .8), f = e + vec3(n * .08, 1.0 * len, 1.05);
    d = min(d, slab(c, a, mix(a, b, .9), .55, .6, .24));
    if (i == 3) { d = min(d, max(box(c - b, vec3(.62, .66, .66), .2), c.y - b.y - .25 + .9 * (noise3(c * 2.4) - .5))); continue; }
    d = min(d, box(c - b, vec3(.61, .55, .66), .26));
    d = min(d, slab(c, mix(b, e, .14), mix(b, e, .9), .5, .52, .2));
    d = min(d, box(c - e, vec3(.55, .48, .58), .24));
    d = min(d, slab(c, mix(e, f, .16), f, .44, .44, .26));
  }
  d = min(d, slab(c, vec3(-2.2, 3.0, .2), vec3(-4.2, 4.8, .7), .82, .76, .32));
  d = min(d, box(c - vec3(-4.3, 4.95, .72), vec3(.82, .72, .76), .34));
  d = min(d, slab(c, vec3(-4.4, 5.25, .8), vec3(-4.75, 7.3, 1.55), .6, .56, .34));
  d += (noise3(c * 1.15) - .5) * .17 + (noise3(c * 3.1) - .5) * .05;   // chips
  return d * .89 * .92;
}
float rubbleD(vec3 p) {
  if (p.y > 6.) return p.y - 5.;
  float d = 1e5;
  for (int i = 0; i < 9; i++) {
    float fi = float(i), h = hash(vec2(fi, 21.)), h2 = hash(vec2(fi, 33.));
    vec3 c = i < 3 ? vec3(19. + 3.4 * fi, -.35, 20.5 + 2.6 * h2) : i < 5 ? vec3(12. + 17. * h, .5, 27. + 20. * h2) : vec3((fi - 6.5) * 9. - 4., .5, -6. + 22. * h2);
    if (i >= 5) c.x += sign(c.x) * 9.;
    vec3 s = p - c;
    float sz = i < 3 ? .55 + .45 * h : .6 + 1.6 * h * h2;
    if (length(s) > 6.) { d = min(d, length(s) - 4.); continue; }
    s.xz = rot(h * 6.) * s.xz; s.xy = rot(h2 - .5) * s.xy;
    d = min(d, box(s, vec3(sz * 1.3, sz * .7, sz), .12));
  }
  return d;
}
float map(vec3 p) {
  float d = min(min(kingD(p), vaultD(p)), min(naveD(p), daisD(p)));
  return max(min(min(p.y, d), min(handD(p), rubbleD(p))), length(p) - 240.);
}

float shaftAt(vec3 p) { vec3 r = p - S0; float s = dot(r, LK); return length(r - LK * s) / (5.4 + max(s, 0.) * .1); }
float lineAt(float v, float w, float pm) { return 1. - smoothstep(w - pm, w + pm, abs(v)); }

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float pm = t / (360. * uLens);
  float dK = kingD(p), dV = vaultD(p), dN = naveD(p), dD = daisD(p), dH = handD(p), dR = rubbleD(p);
  float m = min(p.y, min(min(dK, dV), min(min(dN, dD), min(dH, dR))));
  bool floor_ = p.y <= m + .02, king = !floor_ && dK <= m + .02, stone = !floor_ && !king && (dH <= m + .02 || dR <= m + .02);
  bool dais = !floor_ && !king && !stone && dD <= m + .02, vault = !floor_ && !king && !stone && !dais && dV <= m + .02;
  // where the pixel is on the sheet, for the brush hatching
  vec2 sp = vec2(dot(rd, uRight), -dot(rd, uUp)) / dot(rd, uFwd) * uLens * 360.;
  float hatch = step(.60, fract((sp.x * .7 + sp.y) / 7. + .7 * noise(sp * .022))) * (1. - smoothstep(70., 120., t));
  float sh = shaftAt(p);
  float key = dot(n, LK) > .08 ? shadow(p + n * .08, LK, 60.) : 0.;
  vec3 G = GLOWP - p; float gd = length(G); G /= gd;
  float under = dot(n, G) > 0. ? shadow(p + n * .12, G, clamp(gd - 4., 1., 40.)) : 0.;
  float wob = .08 * (noise3(p * .8) - .5);
  float nk = dot(n, LK) * key, ng = max(dot(n, G), 0.) * under * exp(-gd / 70.);
  float amb = dot(n, normalize(vec3(0., .45, .9)));
  vec3 dk, md, lt, ht; float ink = 1. - .72 * smoothstep(55., 160., t), lvl = 0.;
  if (floor_) {
    dk = vec3(.022, .009, .034); md = vec3(.085, .034, .070); lt = vec3(.30, .135, .072); ht = vec3(.86, .54, .17);
    float glow = exp(-gd / 26.);
    lvl = gd < 46. + 8. * wob ? 1. : 0.;
    if (glow + wob > .50) lvl = 2.;
    if (sh < 1. && key > .5) lvl = sh < .66 ? 3. : 2.;
  } else if (king) {
    dk = vec3(.038, .013, .064); md = vec3(.118, .040, .096); lt = vec3(.46, .185, .085); ht = vec3(.96, .60, .22);
    float nx = n.x * sign(p.x);                                    // negative: turned in toward the Regent
    if (amb + wob > .72 || nx < -.45) lvl = 1.;
    if (nk + wob > .66 || ng + wob > .42 && nx < -.62) lvl = 2.;
  } else if (stone) {
    dk = vec3(.070, .028, .098); md = vec3(.34, .165, .165); lt = vec3(.72, .43, .21); ht = vec3(1.08, .80, .42);
    if (amb + .5 * wob > .36 || n.y > .5) lvl = 1.;
    if (nk + .5 * wob > .56) lvl = 2.;
    if (nk + .5 * wob > .74 && dH <= m + .02) lvl = 3.;
  } else if (dais) {
    dk = vec3(.034, .012, .038); md = vec3(.115, .042, .062); lt = vec3(.42, .21, .08); ht = vec3(.95, .62, .22);
    lvl = ng > .12 || amb > .5 ? 1. : 0.;
    if (ng + wob > .42 || nk > .3) lvl = 2.;
    if (sh < .66 && nk > .5) lvl = 3.;
  } else if (vault) {
    dk = vec3(.026, .009, .038); md = vec3(.085, .032, .066); lt = vec3(.36, .165, .08); ht = vec3(.80, .48, .19);
    lvl = amb > .3 || nk > .05 ? 1. : 0.;
    if (nk + wob > .5 || ng > .3) lvl = 2.;
  } else {
    dk = vec3(.024, .010, .045); md = vec3(.075, .032, .100); lt = vec3(.22, .092, .135); ht = vec3(.5, .26, .1);
    lvl = amb + wob > .35 || abs(n.x) > .75 ? 1. : 0.;
    if (nk + wob > .55) lvl = 2.;
  }
  vec3 c = lvl > 2.5 ? ht : lvl > 1.5 ? lt : lvl > .5 ? md : dk;
  // brush hatching along the turn from light to shadow
  if (!floor_) {
    if (lvl == 1. && max(nk, ng) < .1) c = mix(c, dk, hatch);
    else if (lvl == 0. && amb + wob > .15) c = mix(c, md, hatch);
    else if (lvl == 2. && max(nk, ng) < .36) c = mix(c, md, hatch);
  }
  float grain = noise3(p * vec3(1.3, .28, 1.3)) - .5;
  c *= 1. + (stone ? .34 : .28) * grain * (1. - smoothstep(.1, .5, pm));
  if (stone) c *= 1. - .16 * step(.6, noise3(p * vec3(.45, 2.4, .45) + 9.));      // banded

  float line = 0.; bool face = false;
  if (king) {
    vec3 q, u, h; float side; kingAt(p, q, u, h, side);
    float hd = headD(h, side) * HS, hm = pm / HS;
    vec3 gold = (lvl > 1.5 ? vec3(1.0, .63, .12) : lvl > .5 ? vec3(.46, .22, .035) : vec3(.17, .07, .03));
    if (hd < m + .08) {
      face = true;
      float ax = abs(h.x);
      // the faces come down into the light the Regent gives off: lit from below and within, so the brows throw shadows upward
      vec3 Lf = normalize(vec3(-side * .82, -.54, .17));
      float lf = dot(n, Lf) + wob * 1.4;
      float cast_ = lf > .16 ? shadow(p + n * .12, Lf, 14.) : 0.;
      float fl = cast_ > .5 ? (lf > .72 ? 3. : 2.) : (amb > .45 ? 1. : 0.);
      vec3 fc = fl > 2.5 ? vec3(1.12, .78, .34) : fl > 1.5 ? vec3(.70, .32, .10) : fl > .5 ? md : dk;
      if (fl == 1.) fc = mix(fc, dk, hatch);
      if (fl == 2. && lf < .36) fc = mix(fc, md, hatch * .85);
      bool socket = length(vec2(ax - 1.45, (h.y - .42) * 1.55)) < 1.2, brow = h.y > 2.02 + .2 * ax - .08 * ax * ax && h.z > 1.5;
      bool hollow = ax > 2.25 + .35 * sin(h.y * 1.1 + .6) && h.y < .1;
      if (socket || brow || hollow) fc = fl > 2.5 ? vec3(.62, .27, .085) : fl > 1.5 ? vec3(.36, .14, .09) : dk;
      if (ax > 3.12 || h.z < 1.35) fc = fl > 1.5 ? mix(vec3(.30, .11, .085), md, hatch) : dk;   // the hair
      float lifted = .65 + .35 * smoothstep(.02, .55, uC.y);
      c = mix(c, fc, lifted);
      // the beard: locks of unlike tone, the outer half falling into shadow, cut apart by heavy ink
      if (h.y < -3.3 && h.z > 1.3) {
        float x = h.x * 1.05 + .28 * sin(h.y * .55 + abs(h.x) * 1.3), lock_ = floor(x + .5), v = hash(vec2(lock_, side + 3.));
        float tone = 2.3 - smoothstep(-.2, 2.2, h.x) * 1.5 - smoothstep(-6.5, -12.5, h.y) * .8 + (v - .5) * 1.1;
        vec3 bc = tone > 2.1 ? vec3(1.08, .76, .34) : tone > 1.35 ? vec3(.74, .37, .12) : tone > .55 ? vec3(.34, .13, .10) : md;
        if (abs(tone - 1.35) < .3) bc = mix(bc, md, hatch * .7);
        c = mix(c, bc, lifted);
        line = max(line, lineAt(fract(x) - .5, .085, hm * 1.05));
        line = max(line, lineAt(fract(x * 2.) - .5, .05, hm * 2.1) * .7 * step(.55, noise3(vec3(h.x * 2., h.y * .35, v * 9.))));
      }
      if (h.y > 2.5 && length(h.xz) > 2.6 && h.y < 9.) c = lf > .5 ? vec3(1.1, .72, .14) : lf > .05 || nk > .3 ? vec3(.58, .28, .04) : vec3(.20, .08, .035);
      if (h.y > 2.45 && h.y < 4.1) { line = max(line, lineAt(h.y - 2.75, .08, hm)); line = max(line, lineAt(h.y - 3.85, .07, hm)); if (length(vec2(h.x, h.y - 3.3)) < .55 && h.z > 2.5) c = vec3(.95, .17, .13); }
      if (h.z > 1.8) {
        float e = (ax - 1.45) / .95;
        if (abs(e) < 1.) line = max(line, lineAt(h.y - (-.18 + .34 * e * e), .13, hm));            // eyes shut
        if (ax > .25 && ax < 2.9) line = max(line, lineAt(h.y - 1.78 - .22 * ax + .08 * ax * ax, .10 + .16 * (1. - ax / 3.), hm)); // brows
        if (ax < 2.4 && abs(e) < 1.1) line = max(line, lineAt(h.y - (.62 - .2 * e * e), .07, hm) * .8);      // lid crease
        if (h.y > -1.0 && h.y < 1.5 && h.x * -side > 0.) line = max(line, lineAt(ax - .30 - .16 * (1.3 - h.y), .08, hm)); // nose, one side
        if (ax < .95) line = max(line, lineAt(h.y + 1.42 + .25 * ax, .15, hm));                    // under the nose
        if (ax > .15 && ax < 2.7) line = max(line, lineAt(h.y + 3.55 + .62 * ax - .05 * ax * ax, .11, hm));   // the moustache's lower edge
        if (ax > 1.9 && h.y > -2.6 && h.y < -.5) c = mix(c, md, hatch * step(.2, ax - 1.9 - .3 * (h.y + .5)) * .9);
        if (ax < 1.5) line = max(line, lineAt(h.y + 2.95 + .16 * h.x * h.x, .16, hm));             // the mouth
      }
      if (h.y < 2.2 && h.y > -6. && ax > 3.12) line = max(line, lineAt(fract(ax * 1.5 + .22 * sin(h.y * 1.2)) - .5, .09, hm * 1.5) * .85);
    } else {
      // carved bands, a gold hem and belt, rings on the shoulder plates
      if (q.y > 3.6 && q.y < 21.5 && u.y < 0.) {
        float fold = abs(cos(atan(q.x, q.z) * 6.5));
        c *= fold < .42 ? .62 : fold > .97 ? 1.18 : 1.;
        line = max(line, lineAt(fold - .42, .025, pm * .5) * .55);
        if (abs(q.x) < 1.55 && q.z > 3.) { c = abs(abs(q.x) - 1.05) < .2 ? gold : c * .8; line = max(line, lineAt(fract(q.y / 2.1) - .5, .025, pm / 2.1)); }
      }
      vec2 w = vec2(abs(u.x) - 6.5, u.y - 15.3);
      if (u.y > 9. && abs(u.z) < 4.2 && length(w) < 4.2) line = max(line, max(lineAt(u.y - 13.6 + .12 * abs(w.x), .11, pm), lineAt(u.y - 11.9 + .12 * abs(w.x), .09, pm)));
      // u turns with the bow: without the depth bound the belt saws through the legs
      if (abs(u.y - 1.2) < 1.1 && abs(u.x) < 5.2 && abs(u.z) < 4.3) { c = gold; line = max(line, lineAt(abs(u.y - 1.2) - .75, .1, pm)); if (abs(fract(u.x * .5) - .5) < .16 && abs(u.y - 1.2) < .45) c = vec3(.6, .09, .1); }
    }
    // cracks
    float cr = dot(p, vec3(.42, .27, .31)) + .55 * noise3(p * .75);
    line = max(line, lineAt(fract(cr * .5) - .5, .012, pm * .3) * step(.68, noise3(p * .24 + 7.)));
  } else if (floor_ || dais) {
    if (n.y > .7) {
      if (p.y < .1) { vec2 f = vec2(p.x / 3.4, p.z / 2.6); f.x += .5 * mod(floor(f.y), 2.); c *= .86 + .3 * hash(floor(f)); line = max(line, max(1. - smoothstep(.015, .045, .5 - abs(fract(f.x) - .5)), 1. - smoothstep(.02, .06, .5 - abs(fract(f.y) - .5))) * (1. - smoothstep(.06, .3, pm))); }
      if (abs(p.x) < 3.1 && p.z > 1.) c = c * vec3(2.2, .55, .9) + vec3(.06, .003, .018);           // the red runner
      if (abs(abs(p.x) - 3.4) < .2 && p.z > 1.) c = vec3(.46, .26, .05) * (1. + 1.2 * key);
      float r = length(vec2(p.x, p.z + 1.));
      if (p.y > 3.6 || p.y < .1) {
        float rings = min(min(abs(r - 7.), abs(r - 8.)), min(abs(r - 17.), abs(r - 18.6)));
        line = max(line, step(abs(fract(atan(p.x, p.z + 1.) * 5.7296) - .5), .05) * step(17., r) * step(r, 18.6));
        if (rings < .16 + pm) c = mix(c, vec3(.52, .30, .06), .85) * (1. + 1.0 * key);
      }
    } else if (dais && abs(n.z) > .7) { if (fract(p.y / .55) > .8) c = vec3(.55, .31, .06) * (1. + 1.1 * key); }
  } else if (stone) {
    // the creases of the palm, strata and cracks
    vec3 hc = handL(p);
    if (dH <= m + .02 && hc.z > .55) {
      line = max(line, lineAt(length((hc.xy - vec2(-2.9, 3.0)) * vec2(1, .82)) - 2.35, .035, pm * .6) * step(2.2, hc.y) * step(hc.x, .6) * .8);
      line = max(line, lineAt(hc.y - 5.45 + .12 * hc.x + .07 * hc.x * hc.x, .03, pm * .6) * step(abs(hc.x - .5), 2.0) * .8);
    }
    float st = fract(p.y * .62 + .25 * noise3(p * .5));
    line = max(line, lineAt(st - .5, .018, pm * .6) * .4 * step(.55, noise3(p * .3 + 5.)));
    float cr = dot(p, vec3(.55, .35, -.3)) + .45 * noise3(p * 1.3);
    line = max(line, lineAt(fract(cr * .6) - .5, .018, pm * .4) * step(.66, noise3(p * .4 + 2.)));
  } else if (vault) {
    float an = atan(p.y - 38., abs(p.x));
    line = max(line, lineAt(fract(an * 14.) - .5, .03, pm * .5));
  } else {
    line = max(line, lineAt(fract(p.y / 4.) - .5, .02, pm / 4.) * .8);
    vec2 cq = vec2(p.z + p.x * .7, p.y) * .09;
    cq += 1.5 * vec2(noise(cq * .7 + uT * .5), noise(cq * .7 - uT * .4 + 9.));
    float net = 1. - abs(noise(cq * 1.5 + uT * .3) - noise(cq * 1.5 + vec2(7, 3) - uT * .25));
    c += vec3(.075, .020, .055) * smoothstep(.95, .97, net) * smoothstep(17., 27., abs(p.x)) * (1. - .6 * uC.y * step(t, 40.));
  }
  // a rim where the surface turns away: the light behind on the sides toward it, coral on the far ones
  float ndv = max(dot(n, -rd), 0.), graze = 1. - ndv + .12 * (noise3(p * 1.7) - .5);
  if (king && graze > (face ? .60 : .76) && n.y > -.6) {
    bool inner = n.x * p.x < -.05 * abs(p.x);
    vec3 rim = inner ? vec3(1.18, .84, .40) : vec3(.86, .15, .25);
    if (inner || graze > .70) c = mix(c, rim, 1. - .35 * smoothstep(80., 170., t));
  } else if (stone && graze > .70 && n.y > -.3 && n.y < .5) c = mix(c, n.x < 0. ? vec3(1.02, .70, .30) : vec3(.70, .14, .28), .9);
  else if (!king && !floor_ && !dais && !stone && 1. - ndv > .74) c = mix(c, abs(p.x) > 20. ? vec3(.36, .12, .24) : vec3(.60, .28, .11), .9);
  c = mix(c, vec3(.010, .003, .018), clamp(line, 0., 1.) * ink);
  // the shadows of the two heads crossing the floor as they come down
  if (!king && p.y < 4.4 && uC.y > .01) {
    vec3 LS = normalize(vec3(0., .90, -.44));
    vec2 ctr = uD.xz - LS.xz / LS.y * (uD.y - p.y);
    float e = length((vec2(abs(p.x), p.z) - ctr) / vec2(6.8, 9.5)) + .14 * (noise3(p * .45) - .5);
    if (e < 1.) c = mix(c, vec3(.016, .005, .034), .82 * min(1., uC.y * 2.));
  }
  // the gold ring of its eyes running over everything, and the giants take its colour
  if (uB.x > 0.) {
    float r = length((p - vec3(0, 4., 0)) * vec3(1., .5, 1.)), e = r - uB.x, w = (.36 + uB.x * .016) * (king ? .85 : 1.);
    if (king) { e = p.y - uB.y + 1.4 * (noise3(p * .35) - .5); w = .75; }
    if (e >= 0. && king) c *= .55;
    if (e < 0.) {
      if (king) c = face ? c * vec3(1.12, 1.02, .84) + vec3(.035, .012, .004) : max(c, lvl > .5 ? c * vec3(1.25, 1.02, .85) + vec3(.05, .016, .004) : vec3(.15, .048, .050));
      else c = mix(c, c * 1.4 + vec3(.04, .022, 0.), exp(e / 9.));
    }
    float band = step(abs(e), w * .8) + .45 * step(abs(e + w * 4.), w * .3) + .16 * exp(-abs(e) / (w * 2.));
    c += vec3(1.5, .95, .27) * band * (king ? .6 : 1. - smoothstep(27., 35., uB.x));
  }
  c *= mix(vec3(1.), vec3(.30, .24, .42), uB.w * step(9., length(p - vec3(0, 10., 0))));
  return vec4(c, ink * .96);
}

vec4 air(vec3 rd, float t) {
  vec3 e = uEye; bool sky = t > 1e4;
  vec3 light = vec3(0), c = vec3(0); float f;
  if (sky) {
    f = 1.;
    float up = clamp(rd.y, 0., 1.);
    c = mix(vec3(.105, .046, .155), vec3(.012, .006, .036), smoothstep(.02, .62, up));
    if (rd.y > .1) { // the underside of the sea, seen through the broken vault
      float tw = (110. - e.y) / rd.y;
      vec2 q = (e.xz + rd.xz * tw) * .024;
      vec2 wq = q + 1.8 * vec2(noise(q * .7 + uT * .3), noise(q * .7 - uT * .27 + 9.));
      float nt = 1. - abs(noise(wq * 1.6 + uT * .5) - noise(wq * 1.6 + vec2(7, 3) - uT * .4));
      float aa = clamp(tw * .0006 / max(rd.y, .1), .006, .1);
      c += vec3(.30, .165, .070) * smoothstep(.95 - aa, .95 + aa, nt) * smoothstep(.1, .35, rd.y) * exp(-tw * .0048);
    }
    c *= .9 + .2 * fbm(vec2(atan(rd.x, -rd.z) * 40., rd.y * 110.));
  } else {
    f = 1. - exp(-max(t - 78., 0.) * .0085);
    vec3 p = e + rd * t;
    c = vec3(.082, .036, .112);
    float mist = exp(-max(p.y - 1., 0.) / 5.) * smoothstep(40., 100., t);
    c = mix(c, vec3(.13, .048, .10), mist * .6);
    f = clamp(f + .3 * mist, 0., .84);
  }
  // one column of the sea's light falling behind the throne, hard sided, so that everything before it is a clean shape
  if (rd.z < -.05) {
    float tp = (-32. - e.z) / rd.z;
    if (tp > 0. && (sky || t > tp)) {
      vec3 q = e + rd * tp;
      float w = 4.7 + .05 * max(q.y, 0.);
      float x = q.x / w + .22 * (noise(vec2(q.x * .55, q.y * .045 - uT * .7)) - .5);
      float fade = smoothstep(92., 38., q.y);
      float outer = smoothstep(2.1, 2.02, abs(x)) * fade, mid = smoothstep(1.22, 1.16, abs(x)) * fade, core = smoothstep(.62, .56, abs(x)) * fade;
      float streak = .84 + .32 * noise(vec2(q.x * 1.3, q.y * .035 - uT * .9));
      float dim = 1. - .62 * uB.w;
      vec3 col = mix(c, vec3(.23, .065, .12) * dim, outer * .85);
      col = mix(col, vec3(.60, .235, .085) * streak * dim, mid);
      col = mix(col, vec3(1.08, .78, .34) * streak * dim, core);
      c = mix(c * f, col, outer) ; f = max(f, outer); c /= max(f, .001);
    }
  }
  // the shaft from upper left: narrow, hard sided, stopping at whatever stands in front
  {
    vec3 w0 = e - S0; float b = dot(rd, LK), d_ = dot(rd, w0), ee = dot(LK, w0);
    float tc = clamp((b * ee - d_) / max(1. - b * b, 1e-3), 0., sky ? 400. : t);
    vec3 q = e + rd * tc - S0; float s = dot(q, LK); vec3 off = q - LK * s;
    float R = 4.4 + max(s, 0.) * .08, x = length(off) / R;
    vec3 u1 = normalize(cross(LK, vec3(0, 0, 1))), u2 = cross(LK, u1);
    float an = atan(dot(off, u1), dot(off, u2));
    float streak = .85 + .15 * smoothstep(.4, .6, noise(vec2(an * 5. + uT * .4, x * 2.5)));
    float body = (smoothstep(1.0, .95, x) * .7 + smoothstep(.46, .42, x) * .3) * streak;
    float fade = smoothstep(-6., 3., s) * smoothstep(34., 9., s) * smoothstep(5., 18., tc);
    light += vec3(.28, .18, .07) * body * fade * uB.z * (1. - .7 * uB.w);
  }
  float al = max(f, .001);
  return vec4((c * f + light) / al, al);
}`;

export const load = (F) => space(F, "REGENT_HALL", HALL);

// ---- the move: [t, eye, to, roll, fov]. Low past the hand, round to the front and tilting up, held under them while they bow,
// then between their faces to its eyes, and snapped back out as the ring goes
const KEYS = [
  [3.35, 26.0, 3.4, 40.0, 6.0, 9.2, 0, -0.07, 38],
  [3.75, 16.5, 3.2, 36.6, 2.4, 13.0, -2, -0.055, 43],
  [4.25, 7.0, 2.8, 33.5, 0.6, 19.0, -4, -0.03, 55],
  [4.66, 0.5, 2.2, 30.8, 0, 21.4, -5, -0.006, 64],
  [5.08, 0.0, 2.0, 30.0, 0, 21.8, -3, 0.022, 64],
  [5.4, -0.3, 2.2, 28.0, 0, 21.4, -2, 0.035, 63],
  [5.57, 0.0, 7.0, 22.0, 0, 17.4, 0, 0.012, 56],
  [5.708, 0.0, 14.6, 9.8, 0, high(178), 0, 0.0, 41],
  [5.75, 0.0, 15.2, 8.9, 0, high(178), 0, -0.01, 40],
  [6.0, 0.0, 15.22, 8.3, 0, high(180), 0, -0.022, 40],
  [6.03, 0.0, 15.0, 8.6, 0, high(182), 0, -0.02, 40],
  [6.16, 0.3, 4.8, 27.8, 0, 20.4, -1, 0.03, 68],
  [6.5, -0.2, 4.2, 26.6, 0, 20.2, -1, 0.012, 67],
];
// monotone cubic through the keys, so the camera never overshoots and comes to rest where it turns back
function track(t, c) {
  const n = KEYS.length, d = (i) => (KEYS[i + 1][c] - KEYS[i][c]) / (KEYS[i + 1][0] - KEYS[i][0]);
  const m = (i) => (i === 0 ? d(0) : i === n - 1 ? d(n - 2) * 0.6 : d(i - 1) * d(i) <= 0 ? 0 : 2 / (1 / d(i - 1) + 1 / d(i)));
  let i = 0; while (i < n - 2 && t > KEYS[i + 1][0]) i++;
  const h = KEYS[i + 1][0] - KEYS[i][0], u = clamp((t - KEYS[i][0]) / h), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * KEYS[i][c] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * KEYS[i + 1][c] + (u3 - u2) * h * m(i + 1);
}
const view = (t) => ({ eye: [track(t, 1), track(t, 2), track(t, 3)], to: [track(t, 4), track(t, 5), track(t, 6)], roll: track(t, 7), fov: track(t, 8) });

// a king leans back a hair, falls into the bow, goes past it and settles
const bow = (t) => -0.09 * Math.sin(Math.PI * ramp(4.26, 4.62, t)) + 1.3 * smooth(4.54, 5.1, t) ** 1.2 + 0.08 * Math.sin(Math.PI * ramp(5.06, 5.36, t));

// where a point of a king is: v on his hips' frame (kingPoint) or in his head (headPoint), as the shader turns it
const turn2 = (a, x, y) => [Math.cos(a) * x - Math.sin(a) * y, Math.sin(a) * x + Math.cos(a) * y];
function kingPoint(side, th, [x, y, z]) {
  [y, z] = turn2(th, y, z); [x, z] = turn2(th * 0.2, x, z); [x, y] = turn2(th * 0.16, x, y);
  return [side * (x + KX), y + PV, z + KZ];
}
function headPoint(side, th, [x, y, z]) {
  const [hy, hz] = turn2(NOD * th, y * HS + NECK, z * HS);
  return kingPoint(side, th, [x * HS, 18 + hy, 0.8 + hz]);
}

const held = (a, keys) => keys.findLast((k) => k[0] <= a + 1e-3) ?? keys[0];
const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i * 6.2832) / n), y + ry * Math.sin((i * 6.2832) / n)]);

// the Regent enthroned: half lidded, then eyes shut and the chin lifted while they bow, then the eyes
function regent(F, t, V, hit, bare = false) {
  const a = at(V, SEAT), natural = (a.k * M) / (S.FOOT - S.TOP);
  // the drawing is made larger or smaller so that its outline stays heavy when it is small on the sheet and fine when it is huge
  const h = clamp(1616 * clamp(natural, 0.05, 4) ** 0.34, 780, 1616);
  const cam = stand(F, V, SEAT, { ax: 640, foot: 700, px: h, m: M });
  if (a.z < 1.2) return cam;
  const d = twos(t, t > 5.6 && t < 6 ? 24 : 12), tip = at(V, [0, SEAT[1] + M * 0.55, 0]), az = Math.atan2(V.eye[0], V.eye[2]);
  if (!bare) F.cels((P) => {
    P.fill(ring(a.x, a.y, a.k * 6.6, a.k * 1.0), { col: "#08020a", a1: 0.8, soft: a.k * 1.1, step: 40, wob: 0 });
    P.fill(ring(tip.x, tip.y, tip.k * M * 0.34, tip.k * M * 0.5, 24), { col: [1.3, 0.76, 0.24], add: 1, soft: tip.k * M * 0.32, a1: 0.08 + 0.1 * hit, step: 60, wob: 0 });
  });
  const power = d >= HIT - 1e-3, open = held(d, [[0, 0.7], [3.9, 0.55], [4.6, 0.3], [4.7, 0.03], [5.708, 0.2], [HIT, 1]])[1];
  const pitch = held(d, [[0, 0.07], [3.6, 0.02], [4.25, 0.07], [4.66, 0.1], [4.75, 0.13], [4.83, -0.05], [4.916, -0.22], [5.0, -0.18], [5.2, -0.15], [5.66, 0.02], [HIT, 0.04], [5.83, -0.02], [6.0, -0.04], [6.16, -0.12]])[1];
  const gust = smooth(4.72, 4.95, t), face = power ? S.mixFace("calm", "power", 1) : {};
  const acting = act(t, { x: 640, foot: 1326, top: -290, snap: 3.6, keys: [[3.35, 0, 0.012, 0], [3.75, -0.016, -0.008, 0], [4.6, 0.006, 0.034, 0], [4.86, -0.02, -0.036, 0], [5.4, 0, 0.012, 0], [HIT, 0, -0.016, 0], [6.16, -0.014, -0.02, 0]] });
  const sq = 1 - 0.3 * (1 - Math.cos(az));
  F.cels((P) => P.with((x, y) => [640 + (x - 640) * sq, y, 1], () => S.figure(P, {
    t: d, x: 640, y: 700, h, expr: "calm", ...face, open, pitch, yaw: -az * 0.34, roll: -0.03 * az, acting,
    wind: 1.5 + 2.4 * gust * (1 - 0.8 * smooth(5.42, 5.66, t)) + 0.5 * hit, glow: power ? 1.5 + 1.4 * Math.exp(-(t - HIT) * 6) : 1.1 + 0.5 * gust, rim: power ? "#ffe6a8" : undefined,
  })), cam);
  return cam;
}

// silt pouring off the giants as they tip: drawn streams, thin and hard, with grains falling in them
function silt(F, t, V) {
  F.cels((P) => {
    for (const side of [-1, 1]) {
      const th = bow(side < 0 ? t : t - 0.055);
      [[[5.6, 1.6, 0.5], 4.66, 1.15], [[0.3, -12.4, 4.6], 4.86, 0.85]].forEach(([v, t0, w], i) => {
        const age = t - t0 - (side > 0 ? 0.04 : 0);
        if (age <= 0) return;
        if (t > 6.05) return;
        const top = headPoint(side, th, v), len = Math.min(24, 4 + 26 * age), seed = i * 17 + (side > 0 ? 71 : 0);
        const fall = (u, dx = 0) => at(V, [top[0] + dx, top[1] - len * u, top[2]]);
        const a0 = fall(0);
        if (a0.z < 3) return;
        const k = a0.k * w, sway = (u) => 0.3 * Math.sin(u * 7 - t * 13 + seed) * u;
        const at_ = (u, x) => { const q = fall(u, x * w * (0.16 + 1.7 * u) + sway(u)); return [q.x, q.y]; };
        const path = (off, to) => Array.from({ length: 9 }, (_, j) => at_((j / 8) * to, off));
        // the body of the pour: a heavy soft column, thickening as it falls, with two drawn edges
        P.line(path(0, 0.92), [k * 0.2, k * 0.85, k * 1.5, 0], "#8e4524", { a1: 0.5, soft: k * 0.5, step: 24 });
        P.line(path(0, 0.72), [k * 0.14, k * 0.55, k * 0.6, 0], "#d98a3c", { a1: 0.8, soft: k * 0.16, step: 24, wob: 4 });
        for (const [off, to] of [[-0.55, 0.6], [0.6, 0.8]]) P.line(path(off, to), [0, k * 0.1, 0], "#ffd088", { a1: 0.75, step: 24, wob: 3 });
        for (let j = 0; j < 90; j++) {
          const u = (hash(j + seed) + t * (1.2 + hash(j + seed + 3))) % 1, side_ = (hash(j + seed + 5) - 0.5) * 2.6, r = a0.k * (0.09 + 0.24 * hash(j + seed + 9) ** 3) * (1 - 0.4 * u);
          const [x, y] = at_(u, side_), long = 1.2 + 2.2 * hash(j + seed + 11) ** 2;   // short, or they read as icicles
          P.line([[x, y - r * long], [x, y]], [0, r * 1.25], j % 3 === 1 ? "#a8501f" : "#e09040", { a1: 0.9 - 0.55 * u, step: 30, wob: 0 });
        }
      });
    }
  });
}

// a school hanging between the crowns, so that the heads have a size; it scatters as they come down
function fish(F, t, V) {
  F.cels((P) => {
    const flee = outCubic(ramp(4.68, 5.5, t));
    for (let i = 0; i < 34; i++) {
      // one school, all heading the same way, or they read as bats; then it splits and runs
      const m = i % 3 ? 1 : -1, row = hash(i + 2);
      const p = (dt) => [-9 + 15 * hash(i) + (t + dt - 3.35) * 2.6 * (1 - 0.6 * flee) + flee * (m > 0 ? 9 : -5) * (0.5 + hash(i + 4)), 31 + 8 * row + 0.7 * Math.sin((t + dt) * 2.1 + row * 9 + i) + flee * flee * (6 + 9 * hash(i + 8)), -6 + 5 * hash(i + 6)];
      const a = at(V, p(0)), b = at(V, p(0.14));
      if (a.z < 4 || a.y > 320) continue;
      const l = a.k * (0.7 + 0.5 * hash(i + 3)), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, c = (b.x - a.x) / d, q = (b.y - a.y) / d, w = 0.1 * Math.sin(t * 15 + i);
      const at_ = (x, y) => [a.x + (x * c - y * q) * l, a.y + (x * q + y * c) * l, 0];
      P.fill([at_(0.85, 0), at_(0.25, -0.17), at_(-0.5, -0.05), at_(-0.95, -0.2 + w), at_(-0.78, w), at_(-0.95, 0.2 + w), at_(-0.5, 0.05), at_(0.25, 0.17)], { col: "#2a0c18", step: 20, wob: 0 });
    }
  });
}

// flecks of gold and a few bubbles hung in the water at real depths, so the move goes through them
function motes(F, t, V) {
  F.cels((P) => {
    for (let i = 0; i < 260; i++) {
      const p = [(hash(i) - 0.5) * 60, (hash(i + 3) * 40 + t * (0.6 + 1.6 * hash(i + 9))) % 40, hash(i + 7) * 62 - 8];
      const a = at(V, p); if (a.z < 2.4) continue;
      const r = Math.min(7, a.k * (0.025 + 0.09 * hash(i + 11) ** 4)); if (r < 0.9 || a.x < -40 || a.x > 1320 || a.y < -40 || a.y > 760) continue;
      const fade = 0.75 * (1 - smooth(38, 70, a.z));
      if (fade <= 0.02) continue;
      P.fill(ring(a.x, a.y, r * 0.8, r, 5), { col: i % 4 ? [1.3, 0.85, 0.3] : [1.2, 0.45, 0.35], a1: fade, step: 20, wob: 0 });
    }
  });
}

// two drawings on ones as the eyes open: the Regent itself on paper with ink lines flying in, then on black with gold ones
function impact(F, t, V, frame) {
  const paper = frame === 0, eyes = at(V, FACE);
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: paper ? "#fbf1dc" : "#0a0207", step: 80, wob: 0 });
    for (let i = 0; i < 70; i++) {
      const a = (i + hash(i + frame * 7)) * 0.0898, r = 330 + 240 * hash(i + 3), w = 0.006 + 0.022 * hash(i + 5) ** 2, c = Math.cos(a), s = Math.sin(a);
      P.fill([[eyes.x + c * r, eyes.y + s * r, 1], [eyes.x + Math.cos(a - w) * 1500, eyes.y + Math.sin(a - w) * 1500, 1], [eyes.x + Math.cos(a + w) * 1500, eyes.y + Math.sin(a + w) * 1500, 1]], { col: paper ? (i % 7 ? "#160710" : "#ee4f4c") : i % 3 ? "#d99a22" : "#ffe08a", step: 200, wob: 0 });
    }
  });
  regent(F, t, V, 1, true);
  F.cels((P) => { for (const m of [-1, 1]) S.glint(P, eyes.x + m * eyes.k * M * (67 / 1616), eyes.y - eyes.k * M * (8 / 1616), paper ? 70 : 44); });
  return { bloom: paper ? 0.15 : 0.45, vig: 0.15, grain: 0.04, fringe: 0.012, bars: 0.06, knee: 0.95 };
}

// the whole shot, 3.35 to 6.5
export function stage(F, t) {
  const V = view(t), frame = Math.floor((t - HIT) * 24 + 1e-3), after = t >= HIT - 1e-3, hit = after ? Math.exp(-(t - HIT) * 2.6) : 0;
  const [jx, jy] = shake(t, [[5.08, 9, 0.22], [HIT, 12, 0.12]]);
  F.jolt = [F.jolt[0] + jx, F.jolt[1] + jy];
  if (after && frame < 2) return impact(F, t, V, frame);
  const down = clamp(bow(t) / 1.3);
  const W = {
    t,
    a: [bow(t), bow(t - 0.055), 0, smooth(4.76, 5.42, t)],
    b: [after ? 6 + 26 * ramp(6.02, 6.4, t) : 0, mix(-6, 46, ramp(6.1, 6.46, t)), 1 - 0.65 * smooth(3.8, 4.5, t), smooth(5.5, 5.7, t) * (1 - smooth(6.0, 6.14, t))],
    c: [NOD, down, 0, 0], d: [...headPoint(1, bow(t), [0, -2, 2]), 0], ink: 2.3, step: 0.8,
  };
  march(F, "REGENT_HALL", V, W);
  const s = regent(F, t, V, hit);
  if (s.z > 12) march(F, "REGENT_HALL", V, { ...W, far: s.z - 7 });
  if (t < HIT) fish(F, t, V);
  silt(F, t, V);
  motes(F, t, V);
  const face = at(V, FACE);
  // focus lines for the dive alone
  if (t > 5.46 && !after) F.sky("SPEED", { t, a: "#ffd890", aa: 0.8 * smooth(5.46, 5.62, t), b: [face.x, face.y, 0.5, 0], blend: "over" });
  if (after && t - HIT < 0.2) F.cels((P) => { for (const m of [-1, 1]) S.glint(P, face.x + m * face.k * M * (67 / 1616), face.y - face.k * M * (8 / 1616), 56 * (1 - (t - HIT) * 4)); });
  return {
    bloom: 0.62 + 0.4 * hit, vig: 0.4, knee: 0.85, grain: 0.03, bars: 0.06,
    flash: after && frame === 2 ? 0.3 : after && frame === 3 ? 0.08 : 0, flashC: [1, 0.9, 0.66], fringe: after && t - HIT < 0.2 ? 0.009 : 0.002,
  };
}

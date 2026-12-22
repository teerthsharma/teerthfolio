// KITE's line yard in real space (space.js): one take round the warden while the two field rings go from askew to square.
// World: y up, metres, the roof deck at y 0, the warden at the origin facing +z down the street, his rail arm at -x.
import { glsl, NOISE } from "../gl.js";
import { at, basis, stand } from "../space.js";
import { act, clamp, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import * as K from "./kite.js";
import { side } from "./kite-side.js";
import { cel, flat } from "./kite-morph.js";
import { line3 } from "./kite-space.js";

const HIT = 8.45;
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k);
const norm = (a) => mul(a, 1 / Math.hypot(...a)), lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const CHEST = [0, 1.4, 0]; // the yard-wide rings' centre
const SUN = norm([0, 0.88, -0.475]); // where the crossing stands from him: up and a little behind
const REF = norm([0.31, 0.12, 0.94]);
const V1 = [1, 0, 0], V2 = cross(SUN, V1);
const SQUARE = [norm(cross(SUN, norm(add(V1, V2)))), norm(cross(SUN, norm(sub(V1, V2))))]; // two planes through SUN, at right angles
const ASKEW = [norm([0.44, -0.82, -0.36]), norm([0.74, 0.66, -0.12])]; // tilted to cut the two near masts
const TIGHT = [norm([0.55, 0.8, 0.25]), norm([-0.7, 0.62, 0.35])];
// x, z, height, half width
const MASTS = [[-4.9, -2.6, 9.2, 0.55], [4.4, -3.2, 8.4, 0.5], [-8.2, -9.5, 12.5, 0.7], [8.8, -10.5, 11, 0.65], [-7.5, 10, 13, 0.7], [7.5, 17, 13, 0.7]];

// The yard is traced exactly, not marched: a plane, boxes, a tank and the masts' lattice faces, so a frame costs little on a machine
// that paints in software. uC: ring centre, radius. uNa, uNb: the two ring normals. uLa, uLb: where each ring burns hottest.
// uS: square 0..1, blaze, dim. uRange: only what lies between these depths (the near half, over the drawing)
export const YARD = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uLens, uPx; uniform vec3 uEye, uRight, uUp, uFwd, uNa, uNb, uLa, uLb; uniform vec2 uRange, uJolt; uniform vec4 uC, uS;
${NOISE}
const vec3 SUN = normalize(vec3(0., .88, -.475));
const vec3 CY = vec3(.22, 1.55, 2.25), GD = vec3(2.3, 1.3, .18);
float gNear, gT, gE, gAA; int gM; vec3 gN;
// lanes of the yard: x, z, height, half width
const vec4 MAST[6] = vec4[6](vec4(-4.9, -2.6, 9.2, .55), vec4(4.4, -3.2, 8.4, .5), vec4(-8.2, -9.5, 12.5, .7), vec4(8.8, -10.5, 11., .65), vec4(-7.5, 10., 13., .7), vec4(7.5, 17., 13., .7));
void box_(vec3 ro, vec3 rd, vec3 c, vec3 h, int m) {
  vec3 ird = 1. / rd, a = (c - h - ro) * ird, b = (c + h - ro) * ird, mn = min(a, b), mx = max(a, b);
  float tn = max(max(mn.x, mn.y), mn.z), tf = min(min(mx.x, mx.y), mx.z);
  if (tn > tf || tn < gNear || tn >= gT) return;
  gT = tn; gM = m;
  vec3 n = step(mn.yzx, mn) * step(mn.zxy, mn); gN = -sign(rd) * n;
  vec3 e = h - abs(ro + rd * tn - c) + n * 1e3; gE = min(min(e.x, e.y), e.z);
}
void can_(vec3 ro, vec3 rd, vec2 c, float r, float y0, float y1, int m) { // an upright drum with a lid
  vec2 q = ro.xz - c, d = rd.xz; float A = dot(d, d), B = dot(q, d), D = B * B - A * (dot(q, q) - r * r);
  if (D < 0.) return;
  float t = (-B - sqrt(D)) / A, y = ro.y + rd.y * t;
  if (t > gNear && t < gT && y > y0 && y < y1) { gT = t; gM = m; gN = vec3(q + d * t, 0).xzy / r; gE = r - sqrt(max(r * r - D / A, 0.)); }
  if (rd.y < 0.) { float tc = (y1 - ro.y) / rd.y; vec2 p = q + d * tc; if (tc > gNear && tc < gT && dot(p, p) < r * r) { gT = tc; gM = m; gN = vec3(0, 1, 0); gE = r - length(p); } }
}
void cone_(vec3 ro, vec3 rd, vec3 apex, float k, float h, int m) { // a roof: radius k per metre below the apex, h metres of it
  vec3 q = ro - apex; float kk = k * k, A = dot(rd.xz, rd.xz) - kk * rd.y * rd.y, B = dot(q.xz, rd.xz) - kk * q.y * rd.y, C = dot(q.xz, q.xz) - kk * q.y * q.y, D = B * B - A * C;
  if (D < 0.) return;
  float t = (-B - sqrt(D)) / A, y = q.y + rd.y * t;
  if (t > gNear && t < gT && y < 0. && y > -h) { vec3 p = q + rd * t; gT = t; gM = m; gN = normalize(vec3(p.x, -kk * p.y, p.z)); gE = y + h; }
}
// signed distance to the steel on one face of a tapering mast, u across the face: legs at its edges, rungs, a zigzag brace
float bars(float u, float y, float w) {
  const float S = 1.15;
  float leg = abs(abs(u) - w) - .075, rung = abs(mod(y, S) - S * .5) - .036;
  float tri = w * (abs(fract(y / (2. * S)) * 2. - 1.) * 2. - 1.), brace = abs(u - tri) / sqrt(1. + 4. * w * w / (S * S)) - .032;
  return max(min(leg, min(rung, brace)), abs(u) - w - .075);
}
void mast_(vec3 ro, vec3 rd, vec4 m) {
  vec3 q = ro - vec3(m.x, 0, m.y); float H = m.z, w0 = m.w, k = -.68 * w0 / H;
  vec3 a = (vec3(-w0 - .15, 0, -w0 - .15) - q) / rd, b = (vec3(w0 + .15, H, w0 + .15) - q) / rd, mn = min(a, b), mx = max(a, b);
  float tn = max(max(mn.x, mn.y), mn.z), tf = min(min(mx.x, mx.y), mx.z);
  if (tn > tf || tf < gNear || tn > gT) return;
  for (int f = 0; f < 4; f++) {
    float s = f < 2 ? 1. : -1.; bool ax = f == 0 || f == 2;
    float n0 = ax ? q.x : q.z, nd = ax ? rd.x : rd.z, t = (w0 + k * q.y - s * n0) / (s * nd - k * rd.y);
    if (!(t > gNear && t < gT)) continue;
    float y = q.y + rd.y * t; if (y < 0. || y > H) continue;
    float d = bars(ax ? q.z + rd.z * t : q.x + rd.x * t, y, w0 + k * y);
    if (d < t * gAA * .4) { gT = t; gM = 3; gN = ax ? vec3(s, 0, 0) : vec3(0, 0, s); gE = -d; }
  }
  for (int i = 0; i < 2; i++) {
    float y = H - .35 - 1.35 * float(i);
    box_(ro, rd, vec3(m.x, y, m.y), vec3(1.25, .07, .09), 3);
    box_(ro, rd, vec3(m.x - 1.02, y - .24, m.y), vec3(.1, .17, .1), 9);
    box_(ro, rd, vec3(m.x + 1.02, y - .24, m.y), vec3(.1, .17, .1), 9);
  }
  box_(ro, rd, vec3(m.x, H + .15, m.y), vec3(.11, .15, .11), 10);
}
void yard_(vec3 ro, vec3 rd) { // what stands on the deck: it is seen, and it throws shadows
  for (int i = 0; i < 6; i++) mast_(ro, rd, MAST[i]);
  box_(ro, rd, vec3(0, .26, 6.), vec3(12., .26, .18), 2);
  box_(ro, rd, vec3(0, .555, 6.), vec3(12., .045, .27), 2);
  // the water tank
  vec2 tk = vec2(6.9, -6.4);
  can_(ro, rd, tk, 1.55, 2.15, 4.45, 4);
  cone_(ro, rd, vec3(tk.x, 5.75, tk.y), 1.45, 1.3, 4);
  for (int i = 0; i < 4; i++) box_(ro, rd, vec3(tk.x + (i < 2 ? -1.05 : 1.05), 1.07, tk.y + (i == 0 || i == 2 ? -1.05 : 1.05)), vec3(.09, 1.1, .09), 4);
  // cable drum, crates, a vent and its duct, the trays running to the parapet
  can_(ro, rd, vec2(-3.45, -.9), .56, 0., .12, 5); can_(ro, rd, vec2(-3.45, -.9), .3, .12, .8, 5); can_(ro, rd, vec2(-3.45, -.9), .56, .8, .92, 5);
  box_(ro, rd, vec3(3.9, .34, -2.3), vec3(.46, .34, .46), 11);
  box_(ro, rd, vec3(4.55, .2, -1.6), vec3(.28, .2, .34), 11);
  box_(ro, rd, vec3(-5.8, .55, -6.), vec3(.9, .55, .7), 5);
  box_(ro, rd, vec3(-8.8, .35, -6.), vec3(2.2, .22, .22), 5);
  box_(ro, rd, vec3(-2.05, .06, -4.), vec3(.09, .06, 7.2), 5);
  box_(ro, rd, vec3(2.25, .06, -4.), vec3(.09, .06, 7.2), 5);
}
bool cap_(vec3 ro, vec3 rd, vec3 a, vec3 b, float r) { // does the ray pass within r of the segment
  vec3 u = b - a, w = ro - a; float uu = dot(u, u), ur = dot(u, rd), s = clamp((dot(u, w) - ur * dot(rd, w)) / max(uu - ur * ur, 1e-5), 0., 1.);
  vec3 c = a + u * s; float t = dot(c - ro, rd); return t > 0. && length(ro + rd * t - c) < r;
}
// 1 where the light l reaches p. The warden himself only throws shadows: two legs, body, head, the raised arm
float reach_(vec3 p, vec3 l) {
  if (cap_(p, l, vec3(-.22, .02, 0), vec3(-.22, .6, 0), .24) || cap_(p, l, vec3(.22, .02, 0), vec3(.22, .6, 0), .24) || cap_(p, l, vec3(0, .55, 0), vec3(0, 1.15, 0), .54) || cap_(p, l, vec3(0, 1.7, 0), vec3(0, 1.85, 0), .46) || cap_(p, l, vec3(-.3, 1.35, 0), vec3(-.6, 2.75, .05), .13)) return 0.;
  gNear = .03; gT = 26.; gM = 0; yard_(p, l);
  return gM == 0 ? 1. : 0.;
}
vec3 sky_(vec3 rd) {
  // night, paler low down, so that roofs, masts and the warden cut out against it
  vec3 c = mix(vec3(.2, .36, .64), vec3(.016, .028, .085), smoothstep(-.04, .5, rd.y));
  if (rd.y > .16) c = mix(c, vec3(.03, .05, .13), .5);
  vec3 sd = normalize(uC.xyz + SUN * uC.w - uEye);
  float ang = acos(clamp(dot(rd, sd), -1., 1.));
  vec3 e1 = normalize(cross(sd, vec3(0, 1, 0))), e2 = cross(sd, e1);
  float th = atan(dot(rd, e2), dot(rd, e1));
  float torn = (noise(vec2(th * 5., ang * 7.)) - .5) * .1;
  if (uS.y > 0.) {
    float a = ang + torn;
    vec3 day = a < .2 ? vec3(1.3, .8, .2) : a < .4 ? vec3(.82, .34, .08) : a < .66 ? vec3(.42, .12, .17) : a < 1.05 ? vec3(.19, .07, .25) : vec3(.075, .045, .19);
    // the sunburst: broad brush rays, two tones, turning slowly, behind all the iron
    float r = noise(vec2(th * 8. + (uT - 8.45) * .9, 2.5));
    if (r > .57) day = day * 1.3 + vec3(.2, .09, .01) * smoothstep(1.3, .2, ang);
    if (r < .34) day *= .72;
    c = mix(c, day, clamp(uS.y * 1.15, 0., 1.));
  }
  // the cloud deck is a ceiling: it runs away to nothing at the horizon, its edges lit on the side toward the light
  float y = max(rd.y, 0.) + .17;
  vec2 uv = rd.xz / y, su = sd.xz / (max(sd.y, 0.) + .17);
  vec2 drift = vec2(uT * .09, 1.3), to = normalize(su - uv + 1e-4) * .11;
  float n = fbm(uv * 1.05 + drift), n2 = fbm((uv + to) * 1.05 + drift);
  n -= uS.y * smoothstep(.75, .25, ang) * .3; n2 -= uS.y * smoothstep(.75, .25, ang) * .3; // the blaze punches a hole in the deck
  vec3 lit = mix(vec3(.23, .36, .62), vec3(1.6, .86, .24), uS.y * exp(-ang * .8));
  if (rd.y > .02) {
    if (n > .49) c = mix(c, mix(vec3(.042, .062, .15), vec3(.11, .035, .14), uS.y), .92);
    if (n > .6) c = mix(vec3(.026, .036, .1), vec3(.07, .02, .1), uS.y);
    if (n > .49 && n2 < .49) c = lit;
    if (n > .6 && n2 < .6) c = mix(vec3(.06, .095, .22), lit * .6, uS.y * exp(-ang * 1.6));
  }
  float rip = (uT - 8.53) * 2.4;
  if (uS.y > 0. && rip > 0.) c += vec3(1.3, .85, .3) * step(abs(ang + torn * .6 - rip), .02 + .02 * step(.4, n)) * (1. - smoothstep(.3, 1.1, rip));
  float az = atan(rd.x, rd.z), h = .005 + .07 * pow(hash(vec2(floor(az * 55.), 4.)), 3.) + .03 * hash(vec2(floor(az * 13.), 9.));
  if (rd.y < h) {
    c = mix(vec3(.04, .065, .16), vec3(.1, .035, .13), uS.y);
    vec2 g = vec2(az * 230., rd.y * 280.), id = floor(g), r = fract(g);
    if (hash(id) > .94 && r.x > .25 && r.x < .8 && r.y > .3) c = vec3(1., .76, .28);
    if (rd.y > h - .004) c = mix(vec3(.24, .4, .68), vec3(1.4, .8, .24), uS.y);
  }
  return c * (1. - .55 * uS.z);
}
// how near the deck comes to a ring (its true circle)
float ringAt_(vec3 p, vec3 n) { vec3 q = p - uC.xyz; float h = dot(q, n); return length(vec2(length(q - n * h) - uC.w, h)); }
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.);
  float cz = dot(rd, uFwd);
  gAA = uPx / (360. * uLens);
  gNear = uRange.x / cz; gT = 400.; gM = 0; gE = 1e3; gN = vec3(0, 1, 0);
  vec3 ro = uEye;
  yard_(ro, rd);
  bool over = uRange.y < 1e4;
  if (!over) {
    // the deck, the building under it, the city, the street far down
    if (rd.y < 0.) {
      float t = -ro.y / rd.y; vec3 p = ro + rd * t;
      if (t > gNear && t < gT && abs(p.x) < 12. && p.z > -14. && p.z < 6.18) { gT = t; gM = 1; gN = vec3(0, 1, 0); gE = 1e3; }
      t = (-22. - ro.y) / rd.y; if (t > gNear && t < gT) { gT = t; gM = 8; gN = vec3(0, 1, 0); gE = 1e3; }
    }
    box_(ro, rd, vec3(0, -11.02, -3.92), vec3(12., 11., 10.1), 7);
    if (rd.z < 0.) for (int i = 0; i < 9; i++) {
      float f = float(i), h = -6. + 8. * hash(vec2(f, 3.)) + 7. * step(.82, hash(vec2(f, 8.)));
      box_(ro, rd, vec3(-34. + 8.5 * f, (h - 22.) * .5, -24. - 12. * hash(vec2(f, 5.))), vec3(3.1, (h + 22.) * .5, 3.), 6);
    }
    if (rd.z > 0.) for (int i = 0; i < 10; i++) {
      float f = float(i / 2), side = i % 2 == 0 ? -1. : 1., h = -9. + 14. * hash(vec2(f, side + 3.));
      box_(ro, rd, vec3(side * 12.5, (h - 22.) * .5, 11. + 9. * f), vec3(4., (h + 22.) * .5, 3.6), 6);
    }
  }
  if (over && (gM == 0 || gT * cz > uRange.y)) discard;
  if (gM == 0) { o = vec4(sky_(rd), 1); return; }
  float t = gT, ink = gE; vec3 n = gN; int m = gM; vec3 p = uEye + rd * t;
  float grain = noise(vec2(p.z * .8 + p.x * .5, p.y * 5.)) * .6 + noise(p.xz * 7. + p.y * 3.) * .4;
  vec3 base = vec3(.078, .11, .235); float pud = 0.;
  if (m == 1) {
    base = vec3(.082, .115, .235);
    if (noise(p.xz * 9.) > .72) base *= 1.3;
    vec2 g = abs(fract(p.xz / 1.55 + vec2(.5)) - .5) * 1.55;
    if (min(g.x, g.y) < .016 + t * gAA * .6) base *= .45;
    // sleepers across the trays
    if (abs(p.x - .1) < 2.15 && abs(p.z + 4.) < 7.2 && abs(mod(p.z, 1.3) - .65) < .07) base = vec3(.11, .1, .17);
    pud = step(.555 + .08 * clamp(uS.x, 0., 1.), fbm(p.xz * .55 + 3.));
  }
  if (m == 2) { base = p.y > .5 ? vec3(.17, .25, .46) : vec3(.085, .12, .26); if (fract(p.x / 1.7) < .02) base *= .4; }
  if (m == 4) { base = vec3(.095, .125, .27); if (p.y < 4.45 && fract(atan(p.z + 6.4, p.x - 6.9) * 4.2) < .09) base *= .45; if (abs(fract((p.y - 2.45) / .85 + .5) - .5) < .07) base = vec3(.04, .05, .11); }
  if (m == 6 || m == 7) base = vec3(.042, .064, .155);
  if (m == 8) base = vec3(.02, .032, .085);
  if (m == 9) base = vec3(.09, .3, .42);
  if (m == 11) { // crates: plank seams and a painted band
    vec2 g = abs(n.y) > .5 ? p.xz : vec2(p.x + p.z, p.y);
    base = vec3(.13, .1, .15); if (fract(g.y * 5.9) < .1) base *= .45; if (abs(fract(g.x * 1.4) - .5) < .06) base = vec3(.3, .2, .08);
  }
  float sq = clamp(uS.x, 0., 1.), a = 0., b = 0.;
  if (m != 6 && m != 7 && m != 8) {
    const vec3 LONG = normalize(vec3(0., .56, -.83)); // lower than the blaze itself, so the lined-up shadows can be seen
    vec3 La = normalize(mix(normalize(uLa - p), LONG, uS.x)), Lb = normalize(mix(normalize(uLb - p), LONG, uS.x));
    a = step(.06, dot(n, La)); b = step(.06, dot(n, Lb));
    vec3 q = p + n * .02;
    if (a > 0.) a *= reach_(q, La);
    if (sq > .99) b = a; else if (b > 0.) b *= reach_(q, Lb);
  }
  float near = smoothstep(uC.w * 1.7 + 9., uC.w * .5 + 1., length(p - uC.xyz));
  vec3 askew, square;
  if (m == 1) {
    // askew, each ring throws its own colour and its own shadow; square, one light and one shadow
    askew = a > .5 ? (b > .5 ? vec3(.33, .37, .72) : vec3(.05, .32, .55)) : (b > .5 ? vec3(.5, .26, .16) : vec3(.022, .03, .09));
    askew = mix(base * .55, askew + (base - .09) * .8, .3 + .7 * near);
    square = a > .5 ? vec3(.6, .24, .08) + (base - .09) * 2.6 : vec3(.055, .018, .11) + (base - .09) * .5;
    square = mix(base * .7, square, .3 + .7 * smoothstep(17., 5., length(p.xz)));
  } else {
    askew = base * (.7 + .6 * (a + b)) + (a * vec3(.02, .2, .36) + b * vec3(.34, .17, .0)) * near;
    square = m == 3 ? vec3(.055, .022, .08) : a > .5 ? base * 1.5 + vec3(.34, .14, .04) : base * vec3(.7, .42, .8);
  }
  vec3 c = mix(askew, square, sq);
  float face = dot(n, -rd);
  if (m != 1 && face < .34 && a + b > 0.) c = mix(c, mix(a > b ? CY * .5 : GD * .5, vec3(1.5, 1.05, .45), sq), .7 * near);
  if (m == 6 || m == 7) { // windows: the city is dark tonight, a few rooms awake
    vec2 g = vec2((abs(n.x) > .5 ? p.z : p.x) / 1.15, p.y / 1.5), id = floor(g), r = fract(g);
    if (abs(n.y) < .5 && r.x > .2 && r.x < .78 && r.y > .25 && r.y < .75) c = hash(id + n.xz) > .9 ? vec3(.95, .66, .2) : c * .5 + vec3(.01, .02, .05) * step(.6, r.x + r.y);
    if (n.y > .5) c = vec3(.09, .14, .3) + uS.y * vec3(.3, .18, .04);
  }
  if (m == 8) { if (abs(abs(p.x) - 5.) < .25 && fract(p.z / 9.) < .2) c = vec3(.5, .38, .12); if (abs(p.x) < .12 && fract(p.z / 4.) < .5) c = vec3(.3, .28, .14); }
  if (m == 10) c = vec3(2.4, .4, .25);
  if (m == 1) { // the rings' light pooled on the wet deck
    float da = ringAt_(p, uNa), db = ringAt_(p, uNb);
    c += (CY * .14 * exp(-da / (.3 + .06 * uC.w)) + GD * .1 * exp(-db / (.3 + .06 * uC.w))) * (1. - .6 * sq) * (1. - uS.z);
    if (pud > .5) {
      vec3 r = reflect(rd, n);
      c = mix(sky_(r) * .75, c, .34 + .3 * sq);
      // the rings upside down: where the mirrored ray crosses each ring's plane
      for (int i = 0; i < 2; i++) { vec3 nn = i == 0 ? uNa : uNb; float tt = dot(uC.xyz - p, nn) / dot(r, nn); if (tt > 0.) { float off = abs(length(p + r * tt - uC.xyz) - uC.w); c += (i == 0 ? CY : GD) * (step(off, .09) * .5 + exp(-off * 3.) * .14); } }
    }
  }
  c *= .9 + .2 * grain;
  float lens_ = smoothstep(16., 4., t);
  if (a + b < .5 && lens_ > 0.) { float hl = fract((p.x * .8 + p.y * 1.5 + p.z) * 3.4 + .5 * noise(p.zy * 1.7)); c *= 1. - .34 * lens_ * step(.66, hl); }
  if (m != 1 && m != 8 && ink < t * gAA * 1.7) c = mix(c, vec3(.022, .016, .05), (m == 3 ? .8 : 1.) * (1. - .6 * smoothstep(14., 50., t)));
  float haze = 1. - exp(-max(t - 9., 0.) / 40.); haze = max(haze, .45 * smoothstep(-1., -14., p.y));
  c = mix(c, mix(vec3(.14, .24, .48), vec3(.62, .24, .18), .8 * uS.y), haze);
  o = vec4(c * (1. - .55 * uS.z), 1);
}`;

// ---- the path ------------------------------------------------------------------------------------------------------------------
// monotone cubic through [t, value] keys: no overshoot, so the camera never swims (kite-space.js has the same)
function curve(keys) {
  const vec = Array.isArray(keys[0][1]), n = keys.length, dim = vec ? keys[0][1].length : 1, V = (i, d) => (vec ? keys[i][1][d] : keys[i][1]);
  const slopes = Array.from({ length: dim }, (_, d) => {
    const s = Array.from({ length: n - 1 }, (_, i) => (V(i + 1, d) - V(i, d)) / (keys[i + 1][0] - keys[i][0]));
    return Array.from({ length: n }, (_, i) => (i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i])));
  });
  return (t) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const t0 = keys[i][0], h = keys[i + 1][0] - t0, u = clamp((t - t0) / h), u2 = u * u, u3 = u2 * u;
    const out = Array.from({ length: dim }, (_, d) => (2 * u3 - 3 * u2 + 1) * V(i, d) + (u3 - 2 * u2 + u) * h * slopes[d][i] + (-2 * u3 + 3 * u2) * V(i + 1, d) + (u3 - u2) * h * slopes[d][i + 1]);
    return vec ? out : out[0];
  };
}
const path = (keys) => { const c = [1, 2, 3, 4].map((i) => curve(keys.map((k) => [k[0], k[i]]))); return (t) => ({ eye: c[0](t), to: c[1](t), fov: c[2](t), roll: c[3](t) }); };
// [t, eye, target, fov, roll]. Close under the rail; the crane round as the rings go wide; a push into his clenched face. After the
// hit: low and close under the raised claw, the crossing right over it, then drawing back and up until the whole sky is in
const CRANE = path([
  [6.8, [-0.25, 0.9, 2.25], [-0.2, 1.74, 0], 55, -0.11], [7.14, [0.1, 0.8, 2.35], [-0.2, 1.7, 0], 55, -0.07], [7.45, [0.8, 0.55, 2.7], [0.42, 1.65, -0.2], 61, -0.02],
  [7.72, [1.25, 0.28, 2.45], [0.55, 2.02, -0.3], 66, 0.02], [7.9, [1.15, 0.26, 2.4], [0.5, 1.98, -0.3], 66, 0.12], [8.08, [0.3, 0.7, 2.5], [0.2, 1.46, -0.2], 55, 0.12], [8.26, [-0.1, 1.0, 1.85], [-0.02, 1.3, 0], 49, 0.13], [8.45, [-0.2, 1.08, 1.66], [-0.03, 1.22, 0], 47, 0.15],
]);
const AWE = path([
  [8.45, [-1.3, 0.3, 2.0], [0.12, 2.06, 0], 80, 0.07], [8.64, [-1.45, 0.4, 2.45], [0.32, 2.34, 0], 76, 0.02], [8.9, [-1.1, 0.8, 2.75], [0.46, 2.22, 0], 73, -0.035],
]);
const SIDE = path([[8.89, [3.7, 1.15, 1.5], [0, 1.85, -0.5], 58, -0.05], [9.05, [3.8, 1.3, -0.6], [0, 1.85, -0.3], 58, -0.02]]);
export const TURN = 8.89, LAND = 9.04;
export const view = (t) => (t < HIT ? CRANE(t) : t < TURN ? AWE(t) : SIDE(t));

// ---- the rings -----------------------------------------------------------------------------------------------------------------
const RAD = curve([[6.8, 0.36], [7.14, 0.52], [7.26, 1.05], [7.44, 2.8], [7.62, 4.9], [7.8, 6.3], [7.95, 5.95], [8.3, 6.05], [8.45, 6.25]]);
const RAD2 = curve([[8.45, 10.0], [8.62, 8.3], [8.74, 8.8], [8.9, 8.7]]);
const spinY = ([x, y, z], a) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
export function field(t, tip = CHEST) {
  const lock = t >= HIT, grow = smooth(7.18, 7.66, t), f = Math.floor(t * 12), strain = smooth(7.55, 8.3, t);
  const n = [0, 1].map((k) => {
    if (lock) return SQUARE[k];
    const tight = spinY(TIGHT[k], (k ? -5 : 5) * (t - 6.8)), jerk = [0, 1, 2].map((i) => (hash(f * 3 + i + k * 17) - 0.5) * 0.24 * strain);
    const tumble = (k ? -1.25 : 0.85) * (t - 7.75) * smooth(7.55, 7.9, t);
    return norm(add(lerp(tight, spinY(ASKEW[k], tumble), grow), jerk));
  });
  return {
    t, n, R: lock ? RAD2(t) : RAD(t) * (1 + 0.035 * (hash(f + 5) - 0.5) * strain),
    C: lock ? [-0.95, 1.4, 0] : lerp(tip, CHEST, grow),
    r: lock ? 0.15 : mix(0.014, 0.11, grow),
    w: lock ? 0 : mix(0.5, 1, strain),
    lock: lock ? outBack(ramp(8.5, 8.82, t)) : 0,
    blaze: lock ? 1 - 0.35 * smooth(8.9, 9.04, t) : 0,
    dim: lock ? 0 : smooth(8.22, 8.44, t),
  };
}
export function ringAt(s, k, a) {
  const n = s.n[k], e1 = norm(cross(n, REF)), e2 = cross(n, e1), phi = Math.floor(s.t * 12) * 2.4 + (k ? 2.6 : 0);
  const R = s.R * (1 + s.w * (0.085 * Math.sin(3 * a + phi) + 0.05 * Math.sin(7 * a - 2 * phi))), h = s.R * s.w * 0.07 * Math.sin(5 * a + 1.7 * phi);
  return s.C.map((c, i) => c + (e1[i] * Math.cos(a) + e2[i] * Math.sin(a)) * R + n[i] * h);
}
// the two fields as brush strokes of light. Loose, each is a ragged stroke whose weight swells and starves, with a crackling second
// strand; square, a clean stroke that thickens into the crossing. A dark edge, one flat tone, a dry-brush highlight. Never over his face
const TUBE = [
  { glow: [0.12, 0.85, 1.7], edge: "#082a5c", deep: "#0f62b4", body: [0.08, 0.98, 1.8], hi: [1.3, 2.7, 2.9] },
  { glow: [1.7, 0.8, 0.04], edge: "#571f03", deep: "#d2560a", body: [2.0, 0.92, 0.03], hi: [2.9, 2.5, 1.1] },
];
const sunAng = (s, k) => { const e1 = norm(cross(s.n[k], REF)), e2 = cross(s.n[k], e1); return Math.atan2(dot(SUN, e2), dot(SUN, e1)); };
function tubes(P, v, s, z, near, a1, face) {
  const fwd = basis(v).f, N = 168, f = Math.floor(s.t * 12), locked = s.w === 0;
  for (const k of [0, 1]) {
    const c = TUBE[k], pts = [], on = [], wd = [], aS = locked ? sunAng(s, k) : 0;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * 6.283, p = ringAt(s, k, a), d = dot(sub(p, v.eye), fwd), off = Math.atan2(Math.sin(a - aS), Math.cos(a - aS));
      const q = face && d > 0.6 ? at(v, p) : null, over = q && Math.hypot(q.x - face.x, q.y - face.y) < face.r;
      pts.push(p);
      wd.push(s.r * 2 * (locked ? 0.55 + 1.15 * Math.exp(-off * off / 0.7) : 0.3 + 1.3 * Math.abs(Math.sin(2 * a + f * 1.7 + k * 2) * Math.sin(3.5 * a - f * 0.9))));
      on.push(d > 0.6 && (d < z && !over) === near && !(p[1] < 0 && Math.abs(p[0]) < 12 && p[2] > -14 && p[2] < 6.15));
    }
    // runs of the ring, each reaching one point past its own side so the two halves close up
    const runs = [];
    for (let i = 0, run = []; i <= N; i++) {
      if (on[i]) { if (!run.length && i > 0 && pts[i - 1][1] > 0) run.push(i - 1); run.push(i); }
      else if (run.length) { run.push(i); runs.push(run); run = []; }
      if (i === N && run.length > 1) runs.push(run);
    }
    for (const r of runs) {
      const q = r.map((i) => pts[i]), w = r.map((i) => wd[i]), by = (m) => w.map((x) => x * m);
      line3(P, v, q, by(3.6), c.glow, { add: 1, soft: 26, a1: 0.12 * a1, max: 150 });
      line3(P, v, q, by(locked ? 1.95 : 1.5), c.edge, { a1, max: 74, min: locked ? 11 : 2.2 });
      line3(P, v, q, w, c.body, { a1, max: 52, min: locked ? 7 : 1.4 });
      line3(P, v, q.map(([x, y, z3]) => [x, y - s.r * 0.45, z3]), by(0.34), c.deep, { a1, max: 18, min: locked ? 2.2 : 0.6 });
      // once it is true, a parallel hairline runs with it
      if (locked) line3(P, v, r.map((i) => [pts[i][0], pts[i][1] - s.r * 2.1, pts[i][2]]), by(0.13), c.body, { a1: a1 * 0.9, max: 9, min: 0.7 });
    }
    // while it is loose, short forks of current jump off it
    if (!locked) for (let j = 0; j < 9; j++) {
      const i = Math.floor(N * hash(j * 5 + f * 3 + k)), n = 9;
      if (!on[i] || !on[(i + n) % N]) continue;
      const q = Array.from({ length: n }, (_, m) => { const p = pts[(i + m) % N], o = s.r * 17 * Math.sin((Math.PI * m) / (n - 1)) * (hash(m + j * 31 + f * 7) - 0.25); return [p[0], p[1] + o, p[2]]; });
      line3(P, v, q, [s.r * 0.3, s.r * 0.8, 0], c.hi, { a1, max: 11, min: 0.8 });
    }
    // dry-brush light along the top: strokes of uneven length with gaps, running round the ring
    for (let j = 0; j < 13; j++) {
      const a0 = 6.283 * ((((j / 13 + (k ? -0.45 : 0.45) * s.t + 0.03 * hash(j + k * 9)) % 1) + 1) % 1), len = 0.16 + 0.26 * hash(j * 3 + k);
      const i0 = Math.round((a0 / 6.283) * N), n = Math.max(3, Math.round((len / 6.283) * N));
      const run = [], w = [];
      for (let m = 0; m <= n; m++) { const i = (i0 + m) % N, p = pts[i]; if (!on[i]) continue; run.push([p[0], p[1] + wd[i] * 0.2, p[2]]); w.push(wd[i] * 0.46 * Math.sin((Math.PI * (m + 0.4)) / (n + 0.8))); }
      if (run.length > 2) line3(P, v, run, w, c.hi, { a1, max: 22, min: 0.3 });
    }
  }
}
// where the rings are cutting iron or the deck
function bites(s) {
  const out = [], take = (p, k, a) => { if (!out.some((o) => Math.hypot(...sub(o.p, p)) < 0.9)) out.push({ p, k, d: norm(sub(ringAt(s, k, a + 0.03), p)) }); };
  for (const k of [0, 1]) {
    let last = ringAt(s, k, 0);
    for (let i = 1; i <= 260; i++) {
      const a = (i / 260) * 6.283, p = ringAt(s, k, a);
      for (const [x, z, H, w] of MASTS) if (Math.hypot(p[0] - x, p[2] - z) < w * 1.15 && p[1] > 0 && p[1] < H) take(p, k, a);
      if (last[1] > 0 !== p[1] > 0 && Math.abs(p[0]) < 11 && p[2] > -12 && p[2] < 5.8) take([p[0], 0.02, p[2]], k, a);
      last = p;
    }
  }
  return out;
}
// sparks torn off where they grind, streaming along the ring and falling
function sparks(P, v, t, list, z, near) {
  const fwd = basis(v).f;
  list.forEach(({ p, k, d }, j) => {
    if (dot(sub(p, v.eye), fwd) < z !== near) return;
    const way = k ? -1 : 1;
    for (let i = 0; i < 15; i++) {
      const life = 0.14 + 0.3 * hash(i + j * 41), age = ((t * 1.0 + hash(i * 7 + j) * life) % life), sp = 2.5 + 8 * hash(i + 3 + j) ** 2;
      const jit = [hash(i + j + 11) - 0.5, hash(i + j + 23) - 0.35, hash(i + j + 37) - 0.5];
      const go = (q) => p.map((c, m) => c + (d[m] * way * 0.8 + jit[m] * 1.3) * sp * q - (m === 1 ? 14 * q * q : 0));
      line3(P, v, [go(Math.max(0, age - 0.022)), go(age)], [0, 0.07 * (1 - age / life) + 0.012], i % 4 ? [2.8, 1.9, 0.35] : [2.4, 2.8, 2.9], { min: 0.6, max: 11 });
    }
    const q = at(v, p);
    if (q.z < 0.6) return;
    const r = clamp(0.42 * q.k, 12, 96) * (0.7 + 0.6 * hash(j + Math.floor(t * 24)));
    for (const [dx, dy, m] of [[1, 0.3, 1], [-0.3, 1, 0.6], [0.8, -0.7, 0.45]]) P.line([[q.x - dx * r * m, q.y - dy * r * m], [q.x, q.y], [q.x + dx * r * m, q.y + dy * r * m]], [0, r * 0.13, 0], [2.8, 2.5, 1.4], { wob: 0 });
    disc(P, q.x, q.y, r * 0.55, r * 0.55, [1.9, 1.15, 0.2], { add: 1, a1: 0.5, soft: r * 0.5 });
  });
}
const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const disc = (P, x, y, rx, ry, col, o = {}) => P.fill(oval(x, y, rx, ry), { col, wob: 0, ...o });
// a yellow strike from a to b on the sheet, re-drawn on twos
function zap(P, a, b, t, seed, w = 3, amp = 0.16) {
  const f = Math.floor(t * 12), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const q = Array.from({ length: 11 }, (_, i) => { const u = i / 10, k = (hash(seed * 31 + i * 7 + f * 13) - 0.5) * L * amp * 2 * Math.sin(u * 3.1416); return [a[0] + dx * u - (dy / L) * k, a[1] + dy * u + (dx / L) * k, 1]; });
  P.line(q, [w * 3, w * 5, w * 3], [1.4, 0.9, 0.05], { add: 1, soft: w * 2.4, a1: 0.35, wob: 0 });
  P.line(q, [w * 0.5, w * 1.4, w * 0.6], [2.6, 1.9, 0.25], { wob: 0 });
  P.line(q, [w * 0.2, w * 0.55, w * 0.25], [2.8, 2.6, 1.6], { wob: 0 });
}
// rain standing in the yard: drawn from where each drop was a moment ago, so it hangs still when time does
const rainClock = (t) => (t < HIT ? t : HIT + (t - HIT) * 0.08);
function rain(P, v, t, z, near, sun) {
  const prev = view(t - 0.022), fwd = basis(v).f, mid = v.eye.map((e, i) => e + fwd[i] * 6);
  const wrap = (x, m, s) => ((((x - m) % s) + s * 1.5) % s) - s / 2 + m;
  for (let i = 0; i < 230; i++) {
    const fall = (tt) => [wrap(hash(i + 1) * 16, mid[0], 16), wrap(hash(i + 2) * 11 - rainClock(tt) * 11, mid[1], 11), wrap(hash(i + 3) * 18, mid[2], 18)];
    const p = fall(t), a = at(v, p), b = at(prev, [p[0] + 0.06, p[1] + (rainClock(t) - rainClock(t - 0.022)) * 11 + 0.05, p[2]]);
    if (a.z < 0.8 || b.z < 0.8 || a.z < z !== near || p[1] < 0.05 || a.x < -40 || a.x > 1320 || a.y < -40 || a.y > 760) continue;
    let dx = b.x - a.x, dy = b.y - a.y; const l = Math.hypot(dx, dy) || 1;
    if (l > 120) { dx *= 120 / l; dy *= 120 / l; }
    const w = clamp(0.008 * a.k, 0.8, 5), gold = sun ? clamp(1 - Math.hypot(a.x - sun.x, a.y - sun.y) / 520) : 0;
    const col = lerp([0.62, 0.8, 1], [2.4, 1.9, 0.8], gold);
    if (l < w * 3) P.fill([[a.x, a.y - w * 2.4, 1], [a.x + w * 0.8, a.y + w * 0.3], [a.x, a.y + w * 1.1], [a.x - w * 0.8, a.y + w * 0.3]], { col, a1: 0.65, wob: 0, step: 8 });
    else P.line([[a.x, a.y], [a.x + dx, a.y + dy]], [w * 0.8, 0], col, { a1: 0.45, wob: 0, step: 16 });
  }
}
// the lines strung from mast to mast, humming while the fields are loose
function wires(P, v, t, loose) {
  const top = ([x, z, H], s, drop = 0) => [x + s * 0.95, H - 0.55 - drop, z];
  for (const [i, j, sag] of [[0, 1, 0.7], [2, 0, 0.9], [1, 3, 0.8], [2, 3, 1.2], [4, 0, 1.3], [5, 1, 1.4]]) for (const [s, drop] of [[-1, 0], [1, 1.35]]) {
    const a = top(MASTS[i], s, drop), b = top(MASTS[j], s, drop);
    const pts = Array.from({ length: 17 }, (_, k) => { const u = k / 16, m = Math.sin(u * Math.PI), p = lerp(a, b, u); return [p[0], p[1] - sag * m + loose * 0.14 * m * Math.sin(u * 19 + t * 47 + i), p[2]]; });
    line3(P, v, pts, 0.035, "#070a1c", { max: 9, min: 0.8 });
    line3(P, v, pts.map(([x, y, z]) => [x, y + 0.025, z]), 0.011, "#7ba2da", { max: 2.5, a1: 0.8 });
  }
}

// ---- the crossing --------------------------------------------------------------------------------------------------------------
const crossAt = (s) => add(s.C, mul(SUN, s.R));
// it blazes like one sun: painted, not photographed. Broad rays, two broken halo strokes, a ragged corona, a white heart
function blaze(P, v, s, t, k) {
  const c = at(v, crossAt(s));
  if (c.z < 0.5 || k <= 0.01) return;
  const age = Math.max(0, t - 8.53), pop = 1 + 0.6 * Math.exp(-age * 13), f = Math.floor(t * 12);
  const rad = (a, r) => [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 1];
  disc(P, c.x, c.y, 150 * k, 150 * k, [1.3, 0.62, 0.06], { add: 1, a1: 0.24, soft: 110 });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283 + 0.24 * (hash(i + 2) - 0.5) + age * 0.3, L = (i % 2 ? 190 + 150 * hash(i + 3 + f) : 420 + 520 * hash(i + 5)) * k * pop, w = (i % 2 ? 0.035 : 0.022) + 0.02 * hash(i + 9);
    P.fill([rad(a, 30), rad(a - w, L * 0.93), rad(a, L), rad(a + w, L * 0.86)], { col: i % 2 ? [2.2, 1.45, 0.3] : [1.9, 0.85, 0.12], a1: i % 2 ? 0.75 : 0.42, wob: 0 });
  }
  for (const [r, w, col, n, spin] of [[128, 13, [2.5, 1.7, 0.4], 3, 0.9], [196, 7, [2.1, 0.9, 0.15], 4, -0.6]]) for (let j = 0; j < n; j++) {
    const a0 = (j / n) * 6.283 + spin * age + hash(j + r), a1 = a0 + (6.283 / n) * (0.55 + 0.25 * hash(j + n));
    P.line(Array.from({ length: 9 }, (_, i) => rad(mix(a0, a1, i / 8), r * k * pop * (1 + 0.03 * Math.sin(i * 1.9 + j)))), [0, w * k, w * k * 0.6, 0], col, { wob: 0 });
  }
  const star = (n, r1, r0, seed) => Array.from({ length: n * 2 }, (_, i) => rad((i / (n * 2)) * 6.283 + age * 0.5, (i % 2 ? r0 : r1 * (0.65 + 0.7 * hash(i + seed + f * 5))) * k * pop));
  P.fill(star(13, 92, 48, 1), { col: [2.3, 1.2, 0.14], wob: 0 });
  P.fill(star(10, 62, 36, 4), { col: [2.8, 2.3, 0.75], wob: 0 });
  disc(P, c.x, c.y, 30 * k * pop, 30 * k * pop, [3.0, 2.9, 2.4]);
}
// the drops that hung in the air go up into it
function motes(P, v, t, z, near, sun) {
  const age = t - HIT;
  for (let i = 0; i < 90; i++) {
    const x = (hash(i + 61) - 0.5) * 9 - 0.4, zz = (hash(i + 67) - 0.6) * 7, sp = 2 + 5 * hash(i + 71), y = (hash(i + 73) * 5 + age * sp) % 5;
    const a = at(v, [x, y, zz]), b = at(v, [x, y - 0.1 - sp * 0.05, zz]);
    if (a.z < 1 || a.z < z !== near || a.x < -20 || a.x > 1300 || a.y > 740) continue;
    const g = clamp(1 - Math.hypot(a.x - sun.x, a.y - sun.y) / 600);
    P.line([[a.x, a.y], [b.x, b.y]], [clamp(0.02 * a.k, 1.4, 6), 0], lerp([1.6, 0.85, 0.2], [2.9, 2.6, 1.3], g), { wob: 0 });
  }
}
// water kicked off the deck by his boots as the fields drag him
function spray(P, v, t, loose) {
  if (loose <= 0.05) return;
  const f = Math.floor(t * 12);
  for (let i = 0; i < 22; i++) {
    const side = i % 2 ? 1 : -1, u = (hash(i) + t * 3.2) % 1, out = 0.35 + 1.1 * hash(i + 5 + f) * u, up = 1.5 * u * (1 - u) * (0.4 + hash(i + 9));
    const p = (q) => [side * (0.3 + out * q), up * q * (2 - q), 0.25 * (hash(i + 13) - 0.3) * q];
    line3(P, v, [p(0.55), p(0.8), p(1)], [0, 0.028 * (1 - u), 0.04 * (1 - u)], [0.85, 1.6, 2.2], { a1: loose * (1 - u), min: 0.6, max: 9 });
  }
}

// ---- the yard behind it all ------------------------------------------------------------------------------------------------------
export const load = (F) => { F.air.YARD = F.g.pass(YARD); };
// where a ring burns hottest: it runs round on twos, and every shadow in the yard jumps after it
function hot(s, k) {
  const p = ringAt(s, k, 6.283 * hash(Math.floor(s.t * 12) * 2 + k + 31));
  return [p[0], Math.max(p[1], 1.6 + 0.25 * Math.abs(p[1])), p[2]];
}
// the deck, the iron and the city; range [near, far] in depth, the near half laid over the drawing
function trace(F, v, s, range) {
  const b = basis(v);
  F.g.draw(F.air.YARD, F.paint, { uT: s.t, uLens: b.lens, uPx: 1280 / F.paint.w, uEye: v.eye, uRight: b.r, uUp: b.u, uFwd: b.f, uRange: range, uJolt: F.jolt, uC: [...s.C, s.R], uNa: s.n[0], uNb: s.n[1], uLa: hot(s, 0), uLb: hot(s, 1), uS: [s.lock, s.blaze, s.dim, 0] }, range[1] < 1e4 ? "over" : null);
}

// ---- the warden ----------------------------------------------------------------------------------------------------------------
const L = [[825, 470], [985, 590], [1010, 735]];
const ARM = {
  high: { r: [[455, 468], [318, 372], [322, 232]], l: L, fist: { x: 324, y: 196, ang: -0.14, k: 1.12 } },
  haul: { r: [[460, 470], [262, 512], [226, 352]], l: [[825, 470], [1000, 560], [960, 690]], fist: { x: 220, y: 314, ang: -0.66, k: 1.18 } },
  drag: { r: [[458, 470], [334, 656], [272, 546]], l: [[825, 470], [1014, 508], [1104, 592]], fist: { x: 262, y: 508, ang: -0.92, k: 1.18 } },
  near: { r: [[462, 470], [296, 606], [330, 462]], l: [[825, 470], [1000, 560], [960, 690]], fist: { x: 336, y: 420, ang: -0.16, k: 1.06 } },
  drive: { r: [[466, 462], [360, 306], [372, 156]], l: [[825, 470], [1014, 572], [1092, 712]], fist: { x: 376, y: 118, ang: 0.04, k: 1.22 } },
};
// the figure's anchor: its sheet point `ax, ay` stands on the world point p, and `px` sheet px of it are 2.2 m. Under the rail, where
// the lens looks steeply up, it hangs by the chest; once the deck is in view it stands on his boots, where its shadow starts
const WAIST = 373;
const body = (t) => { const w = smooth(7.2, 7.6, t); return { ax: 640, ay: mix(WAIST, 700, w), px: 600, p: [0, mix(1.2, 0, w), 0] }; };
function pose(t) {
  const d = twos(t), lock = d >= HIT - 0.02;
  let arm = ARM.high;
  if (lock) arm = K.blend(K.blend(ARM.near, ARM.drive, outBack(ramp(8.45, 8.62, d))), ARM.high, 0.3 * Math.sin(3.1416 * ramp(8.62, 8.84, d)));
  else if (d >= 7.2) {
    arm = K.blend(ARM.high, ARM.haul, outBack(ramp(7.2, 7.42, d)));
    arm = K.blend(arm, ARM.drag, outBack(ramp(7.6, 7.78, d)));
    arm = K.blend(arm, ARM.haul, outBack(ramp(7.95, 8.1, d)));
    arm = K.blend(arm, ARM.near, outBack(ramp(8.08, 8.24, d))); // hauled in beside his face, where it shakes
  }
  const strain = !lock && d >= 7.2, deep = smooth(8.05, 8.4, d), up = lock ? outBack(ramp(8.45, 8.66, d)) : 0;
  return {
    x: 640, y: 700, h: 600, t: d, pose: "raise", arm, stance: d >= 7.2 ? "brace" : "stand", lean: 0,
    crouch: lock ? 0 : 26 * smooth(7.2, 7.5, d) + 64 * deep, fling: lock ? 130 * Math.sin(3.1416 * ramp(8.45, 9.0, d)) + 40 * Math.sin(d * 19) * ramp(8.6, 8.75, d) : strain ? 34 + 50 * Math.sin(d * 13) : 0,
    expr: lock ? (d < 8.74 ? "shout" : "power") : d >= 7.15 ? "power" : "calm", clench: strain && d >= 7.9,
    yaw: lock ? -0.08 : d < 7.2 ? -0.24 : -0.3, pitch: lock ? -0.16 * up : d < 7.2 ? -0.12 : 0.05 + 0.12 * deep, roll: lock ? -0.05 * up : 0.08 * deep,
    charge: lock ? 1 : 0.55 + 0.35 * hash(Math.floor(t * 12)), wind: lock ? 2.8 : d < 7.2 ? 1.3 : 2, mane: lock ? 1 + 0.24 * up + 0.04 * Math.sin(d * 23) : 1, rim: lock ? "#ffd23a" : "#8fe8ff",
  };
}
const acting = (t) => act(t, { x: 640, foot: 700, top: 100, snap: 4, keys: [[0, 0, 0, 0], [7.2, -0.17, 0.05, -0.05], [7.62, 0.15, 0.09, 0.07], [7.98, -0.11, 0.09, -0.04], [8.12, 0.012, 0.08, 0], [8.46, -0.03, -0.07, 0], [8.7, 0.035, 0.02, 0.01], [8.82, -0.02, -0.03, 0]] });
// looking up at him: what is far from the lens narrows
const keystone = (k) => (x, y) => { const s = 1 - k * ((WAIST - y) / 600); return [640 + (x - 640) * s, y, s]; };
const lean = (v) => clamp(basis(v).f[1], 0, 0.6) * 0.24;
// a point of the standing drawing, in the world (his plane faces the lens)
function inWorld(v, [x, y], A) {
  const f = basis({ ...v, roll: 0 }), [X, Y] = keystone(lean(v))(x, y), m = 2.2 / A.px;
  return A.p.map((c, i) => c + f.r[i] * (X - A.ax) * m + f.u[i] * (A.ay - Y) * m);
}
export function railTip(t, v) {
  const o = pose(t), tp = K.tip(o.arm);
  return inWorld(v, acting(t)(...K.place(o, tp.x, tp.y)), body(t));
}
const stood = (F, v, b, p = b.p ?? [0, 0, 0]) => stand(F, v, p, { ax: b.ax, foot: b.ay, px: b.px, m: 2.2 });
// front, until the lens swings round his side
function warden(F, v, t) {
  const o = pose(t), s = stood(F, v, body(t)), lit = t >= HIT;
  F.cels((P) => {
    P.boil = Math.floor(t * 8) % 3;
    P.with(keystone(lean(v)), () => P.with(acting(t), () => {
      // the crossing's light wrapping round him: a hot edge on every side of the drawing
      if (lit) for (const [w, col] of [[15, "#1c0a2c"], [8, [2.6, 1.9, 0.5]]]) for (const [dx, dy] of [[-1, 0], [-0.7, -0.75], [0, -1], [0.7, -0.75], [1, 0]]) P.with((x, y) => [x + dx * w, y + dy * w, 1], () => flat(P, col, 1, () => K.full(P, o)));
      else for (const [dx, col] of [[-6, [0.35, 1.5, 2.2]], [6, [2.2, 1.35, 0.25]]]) P.with((x, y) => [x + dx, y - 2, 1], () => flat(P, col, 1, () => K.full(P, o)));
      K.full(P, o);
    }));
  }, s);
  return s.z;
}
// the lens swinging round him: him in profile, large, one eye on us, while the two rings are drawn down onto the rail
function profileShot(F, t) {
  const d = twos(t, 24), u = ramp(TURN, LAND, t), cam = { x: mix(790, 850, u), y: mix(392, 400, u), zoom: mix(1.2, 1.14, u), roll: -0.05, sx: F.jolt[0], sy: F.jolt[1] };
  const draw = 1 - outCubic(u);
  const loop = (P, k, part) => {
    const c = TUBE[k], tilt = k ? -0.42 : 0.3, cx = k ? 390 : 470, rx = 34 + 170 * draw, ry = 100 + 320 * draw, w = 28 + 30 * draw;
    const q = Array.from({ length: 29 }, (_, i) => { const a = (part ? 0.5 : -0.5) * Math.PI + (i / 28) * Math.PI, x = rx * Math.cos(a) * (part ? -1 : 1), y = ry * Math.sin(a); return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), 478 + x * Math.sin(tilt) + y * Math.cos(tilt)]; });
    P.line(q, [4, w, 4], c.edge, { wob: 0 }); P.line(q, [2, w * 0.66, 2], c.body, { wob: 0 }); P.line(q.slice(4, 21), [0, w * 0.26, 0], c.hi, { wob: 0 });
  };
  F.cels((P) => {
    // the yard going by: long curved strokes, the way the lens turns
    for (let i = 0; i < 22; i++) { const y = 60 + 600 * hash(i + 2), x = 1700 * ((hash(i + 5) + t * 4.5) % 1) - 260, l = 260 + 440 * hash(i + 8); P.line([[x, y + 14], [x + l * 0.5, y - 6], [x + l, y + 4]], [0, 4 + 9 * hash(i), 0], i % 3 ? [0.5, 0.9, 1.6] : [2.2, 1.4, 0.35], { a1: 0.75, wob: 0 }); }
    loop(P, 0, 0); loop(P, 1, 0);
  });
  F.cels((P) => {
    P.boil = Math.floor(t * 8) % 3;
    const o = { t: d, spin: 0, glance: t < 8.99 ? 1 : 0.55 };
    for (const [dx, dy] of [[-9, -3], [-4, -9], [5, -9], [10, -2]]) P.with((x, y) => [x + dx, y + dy, 1], () => flat(P, [2.6, 1.9, 0.5], 1, () => side(P, o)));
    side(P, o);
  }, cam);
  F.cels((P) => { loop(P, 0, 1); loop(P, 1, 1); }, cam);
}

// the rings' afterimage crossing the lens, one broad brush stroke: it carries the eye over to the held breath
function wipe(P, t) {
  const u = ramp(8.985, 9.12, t);
  if (u <= 0 || u >= 1) return;
  const x = mix(1500, -330, u);
  const band = (dx, w, col) => P.line([[x + dx + 330, -140], [x + dx + 20, 170], [x + dx - 30, 430], [x + dx + 210, 860]], [0, w, w * 0.8, 0], col, { wob: 0 });
  band(0, 190, "#3a1204"); band(-4, 158, [2.1, 1.0, 0.04]); band(-26, 80, [2.8, 2.1, 0.55]); band(-36, 24, [3.0, 2.9, 2.2]);
  band(170, 58, "#082a5c"); band(168, 38, [0.08, 1.05, 1.85]); band(160, 11, [1.4, 2.7, 2.9]);
  for (let i = 0; i < 4; i++) { const y = 110 + 150 * i + 60 * hash(i), l = 90 + 190 * hash(i + 4); P.line([[x + 160, y], [x + 160 + l, y - 22]], [7 + 8 * hash(i + 7), 0], i % 2 ? [2.6, 1.7, 0.25] : [0.6, 1.8, 2.6], { wob: 0 }); }
}
// the first drawings after the swing are the next shot's own, still lit from the slam
export function landing(F, t, end) {
  F.cels((P) => wipe(P, t));
  const warm = 1 - smooth(LAND, 9.16, t);
  return { ...end, tint: lerp(end.tint, [1.16, 1.0, 0.84], warm) };
}

// ---- the shot ------------------------------------------------------------------------------------------------------------------
const FRAME = [[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]];
function speedGround(P, paper, ink, x, y, r0, n, seed) {
  P.fill(FRAME, { col: paper, wob: 0 });
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.1 * hash(i + seed), r = r0 + 260 * hash(i + 2 + seed), w = 0.008 + 0.026 * hash(i + 5 + seed); P.fill([[x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 1], [x + Math.cos(a - w) * 1500, y + Math.sin(a - w) * 1500, 1], [x + Math.cos(a + w) * 1500, y + Math.sin(a + w) * 1500, 1]], { col: ink, wob: 0 }); }
}
// the slam, two drawings on ones: white figure on night, then ink on white
function impact(F, t) {
  const v = view(8.53), s = { ...field(8.62), R: 6.3 }, c = at(v, crossAt(s)), first = t < HIT + 0.04;
  const dark = "#070a1c", pale = "#fffbe0", paper = first ? dark : pale, ink = first ? pale : dark;
  const o = { ...pose(8.62), t: 8.6, expr: "shout" }, st = stood(F, v, body(t));
  F.cels((P) => {
    speedGround(P, paper, ink, c.x, c.y, first ? 190 : 280, 52, first ? 3 : 9);
    for (const k of [0, 1]) line3(P, v, Array.from({ length: 121 }, (_, i) => ringAt(s, k, (i / 120) * 6.283)), 0.3, ink, { max: 64, min: 20 });
    const star = (m) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283 + 0.1, r = m * (i % 2 ? 34 : 120 + 110 * hash(i + (first ? 0 : 5))); return [c.x + r * Math.cos(a), c.y + r * Math.sin(a), 1]; });
    P.fill(star(1.1), { col: ink, wob: 0 });
    P.fill(star(0.72), { col: paper, wob: 0 });
  });
  F.cels((P) => P.with(keystone(lean(v)), () => cel(P, first ? pale : dark, first ? dark : pale, () => K.full(P, o), 4.5, 0.55)), st);
  return { bars: 0.035, bloom: 0, grain: 0.05, vig: 0.2 };
}

export function yard(F, t) {
  if (t >= HIT && t < HIT + 0.08) return impact(F, t);
  // the deck shudders under the loose fields, on ones
  const loose = t < HIT ? smooth(7.15, 7.6, t) : 0, swung = t >= TURN;
  F.jolt = [F.jolt[0] + loose * 9 * (hash(Math.floor(t * 24)) - 0.5), F.jolt[1] + loose * 9 * (hash(Math.floor(t * 24) + 7) - 0.5)];
  const v = view(t), s = field(t, t < 7.7 ? railTip(t, v) : CHEST);
  trace(F, v, s, [0.05, 1e4]);
  const chest = at(v, body(t).p).z, list = loose > 0 ? bites(s) : [], sun = t >= HIT ? at(v, crossAt(s)) : null;
  const glow = 1 - 0.5 * s.dim, head = at(v, [0, 1.72, 0]), face = sun ? null : { x: head.x, y: head.y, r: 0.56 * head.k };
  if (swung) {
    profileShot(F, t);
    F.cels((P) => wipe(P, t));
  } else {
    F.cels((P) => {
      wires(P, v, t, loose);
      if (sun) blaze(P, v, s, t, s.blaze);
      tubes(P, v, s, chest, false, glow, face);
      sparks(P, v, t, list, chest, false);
      if (sun) {
        const heart = 14 * s.blaze, f24 = Math.floor(t * 24);
        P.fill(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283 + 0.25 * hash(i + f24), r = heart * (i % 2 ? 1.2 : 1.8 + 2.4 * hash(i * 3 + f24)); return [sun.x + Math.cos(a) * r, sun.y + Math.sin(a) * r, 1]; }), { col: [3.0, 2.9, 2.4], wob: 0 });
        const tip = at(v, railTip(t, v));
        zap(P, [tip.x, tip.y], [sun.x, sun.y], t, 77, 5.5, 0.09); // the rail holds it up
        motes(P, v, t, chest, false, sun);
      }
      spray(P, v, t, loose);
      rain(P, v, t, chest, false, sun);
    });
    warden(F, v, t);
    trace(F, v, s, [0.05, chest - 0.12]);
    F.cels((P) => {
      tubes(P, v, s, chest, true, glow, face);
      sparks(P, v, t, list, chest, true);
      const tip = at(v, railTip(t, v));
      if (!sun) {
        // the current leaks from the rail to whatever it can reach
        const r = 60 + 50 * loose;
        disc(P, tip.x, tip.y, r, r * 0.8, [0.2, 1.1, 1.8], { add: 1, a1: 0.3, soft: r * 0.7 });
        for (let i = 0; i < 3; i++) { const a = hash(i + 9 + Math.floor(t * 12)) * 6.283, l = 50 + 100 * hash(i + Math.floor(t * 12)); zap(P, [tip.x, tip.y], [tip.x + Math.cos(a) * l, tip.y + Math.sin(a) * l], t, i + 20, 1.6, 0.3); }
      } else {
        disc(P, tip.x, tip.y, 44, 40, [2.2, 1.6, 0.5], { add: 1, a1: 0.35, soft: 34 });
        motes(P, v, t, chest, true, sun);
      }
      if (!sun) rain(P, v, t, chest, true, sun);
      wipe(P, t);
    });
  }
  const swell = Math.exp(-((t - 7.5) ** 2) / 0.006), after = t >= HIT ? Math.exp(-(t - 8.53) * 9) : 0;
  const tip = at(v, s.C), open = t >= HIT ? mix(0.035, 0.11, smooth(8.88, 9.04, t)) : mix(0.1, 0.085, s.dim);
  return {
    bars: open, bloom: t >= HIT ? 0.62 : 0.8, knee: t >= HIT ? 1.0 : 0.76, sat: 1.12, vig: 0.4,
    fringe: 0.007 + 0.01 * after,
    zoomBlur: swung ? 0 : 0.026 * swell + 0.012 * after, zoomAt: sun ? [clamp(sun.x / 1280), clamp(1 - sun.y / 720)] : [clamp(tip.x / 1280), clamp(1 - tip.y / 720)],
  };
}

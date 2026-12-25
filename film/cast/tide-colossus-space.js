// The gulf: the beam shot in real space. A night sea that the beam splits into two walls of water, the column of light over it,
// and the drawn figures stood in it: the colossus at the head of the trench, the purple copy at its far end. World in metres, y up,
// the beam along +x from the colossus's jaws at M.
import { glsl } from "../gl.js";
import { act, clamp, hash, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { at, basis, stand } from "../space.js";
import { anchors, figure, foam, mouthFront } from "./tide-colossus-body.js";
import { ghost } from "./tide-colossus-ghost.js";
import { heli, rig } from "./tide-colossus-set.js";
import { circle } from "./tide-colossus.js";

const GULF = glsl`
uniform vec3 uEye, uRight, uUp, uFwd; uniform float uLens, uMode, uFar, uWide; uniform vec2 uJolt;
// uA: x of the beam's head, how far the walls have risen, beam radius, its light. uB: x of the copy, age of the blow, age of the blast
const vec3 M = vec3(224., 144., 0.);
#define MOON normalize(vec3(-.55, .5, -.67))
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float seg(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 e = b - a, w = p - a; float h = clamp(dot(w, e) / dot(e, e), 0., 1.); return length(w - e * h) - mix(ra, rb, h); }
float splitAt(float x) { return uA.y * smoothstep(300., 520., x) * smoothstep(uA.x + 30., uA.x - 170., x); }
float halfW(float x) { return (80. + 34. * smoothstep(400., 1400., x) + 11. * sin(x * .0137)) * (1. + .9 * uWide); }
float chop1(float q) { return 1. - abs(noise(vec2(q, 3.)) * 2. - 1.); }
float thrown() { return smoothstep(20., 80., uA.z); }
float wallH(float x, float s, float side) { return s * (1. + thrown() * (.2 + (1.1 - uWide * (side > 0. ? .9 : .3)) * pow(chop1(x * .013 - uT * 2.6 + side * 7.), 3.))) * (1. - uWide * (side > 0. ? .4 : -.25)) * (70. + 62. * noise(vec2(x * .011 + side * 31., uT * .7)) + 24. * (1. - .7 * uWide) * noise(vec2(x * .04 - uT * 2., side * 9.))); }
float chop(vec2 q) { return 1. - abs(noise(q) * 2. - 1.); }
float ringR() { return 3000. * (1. - exp(-uB.z * 1.6)); }
float seaH(vec2 q) {
  float h = 3. * sin(q.x * .029 + q.y * .016 + uT * 2.) + 2.2 * sin(q.y * .043 - q.x * .012 - uT * 1.6)
    + 8. * chop(q * .022 + vec2(uT * .3, -uT * .1)) - 5. + 3. * chop(q * .071 - vec2(uT * .9, uT * .5)) - 1.5;
  if (uB.y > 0.) { float r = length(q - vec2(uB.x, 0.)) - uB.y * 700.; h += 42. * exp(-r * r / 1600.) * exp(-uB.y); }
  if (uB.z > 0.) { float r = length(q - vec2(uB.x, 0.)) - ringR(); h += 46. * exp(-r * r / 3600.) * exp(-uB.z * .8); }
  return h;
}
// a wall of water, its crest rolled inward over the trench
float wall(vec3 p, float s) {
  float side = p.z > 0. ? 1. : -1., z = abs(p.z) - halfW(p.x);
  if (z > 220.) return z - 190.;
  if (z < -130.) return -z - 110.;
  float H = wallH(p.x, s, side), k = clamp(H, 1., 125.) / 100., y = p.y;
  if (y > H + 34.) return y - H - 24.;
  z += (4. * sin(p.x * .06 + p.y * .03 - uT * 5. + side) + 7. * noise(vec2(p.x * .05, p.y * .03 - uT * 3.)) - 3.5) * k * (1. - .5 * uWide);
  y -= (chop(vec2(p.x * .07 - uT * 3.5, side * 7.)) - .5) * (30. - 20. * uWide) * k * smoothstep(H * .6, H, y);
  vec2 q = vec2(z, y);
  float d = seg(q, vec2(62., -30.), vec2(13., H * .6), 50. * k, 16. * k);
  d = min(d, seg(q, vec2(13., H * .6), vec2(-3., H), 16. * k, 9. * k));
  d = min(d, seg(q, vec2(-3., H), vec2(-27. * k, H - 2. * k), 9. * k, 6.5 * k));
  return min(d, seg(q, vec2(-27. * k, H - 2. * k), vec2(-40. * k, H - 27. * k), 6.5 * k, .4));
}
float drops(vec3 p) {
  float C = 34., i = floor((p.x - uT * 70.) / C), x = (i + .5) * C + uT * 70., side = p.z > 0. ? 1. : -1., s = splitAt(x);
  if (s < .05) return 40.;
  vec2 r = hash2(vec2(i, side * 3.)), r2 = hash2(vec2(i + 57., side)); float H = wallH(x, s, side), k = H / 100.;
  vec3 c = vec3(x + (r.x - .5) * 8., H - 12. * k + 44. * k * r.y * r.y, side * (halfW(x) - 24. * k - 30. * r2.x * s));
  return (length((p - c) * vec3(.34, .55, 1.)) - (.3 + 2.1 * r2.y * r2.y) * s) * .8;
}
float roof() { return 200. + 120. * uWide + 160. * thrown(); }
float map(vec3 p) {
  if (p.y > roof()) return p.y - roof() + 15.;
  float s = splitAt(p.x), h = seaH(p.xz);
  if (s > 0.) h -= (58. + 30. * uWide) * s * smoothstep(halfW(p.x) + 18., halfW(p.x) - 48., abs(p.z));
  float d = (p.y - h) * .7;
  if (s > .01) { d = smin(d, wall(p, s), 9.); if (uWide < .5) d = min(d, drops(p)); }
  return d;
}
vec3 normal(vec3 p, float e) { vec2 h = vec2(1, -1) * e; return normalize(h.xyy * map(p + h.xyy) + h.yyx * map(p + h.yyx) + h.yxy * map(p + h.yxy) + h.xxx * map(p + h.xxx)); }

const vec3 HORIZON = vec3(.05, .09, .3);
vec3 skyCol(vec3 rd) {
  float y = clamp(rd.y * 1.9, 0., 1.);
  vec3 c = mix(HORIZON, vec3(.004, .005, .026), pow(y, .6));
  float md = length(rd - MOON);
  c += vec3(.10, .2, .55) * exp(-md * 5.);
  c = mix(c, vec3(.75, .86, 1.15), smoothstep(.052, .049, md));
  c = mix(c, vec3(.5, .62, .95), smoothstep(.052, .049, md) * smoothstep(.45, .6, fbm(rd.xy * 40.)));
  vec2 st = vec2(atan(rd.x, -rd.z), rd.y) * 120.; vec2 si = floor(st);
  c += vec3(.5, .6, .9) * step(.985, hash(si)) * smoothstep(.22, 0., length(st - si - .5)) * step(.02, rd.y);
  // the blast punches the cloud deck open: a ring torn in it, lit from below, a second ring of vapour outside
  float hole = 1., rim = 0., vap = 0., under = 0.;
  if (uB.z > 0. && rd.y > .004) {
    float tc = max(620. - uEye.y, 60.) / rd.y; vec2 q = uEye.xz + rd.xz * tc - vec2(uB.x, 0.);
    float r = length(q) + 260. * (fbm(q * .0035) - .5), Rh = 120. + 1000. * (1. - exp(-uB.z * 2.6));
    hole = smoothstep(Rh * .9, Rh * 1.04, r);
    rim = smoothstep(Rh * .14, 0., abs(r - Rh * 1.07));
    float r2 = length(q) + 60. * (noise(q * .01) - .5);
    vap = smoothstep(Rh * .035, 0., abs(r2 - Rh * 1.55)) * exp(-uB.z * 1.6);
    under = exp(-max(r - Rh, 0.) / 520.) * exp(-uB.z * .7);
    c = mix(c, vec3(.11, .05, .28), (1. - hole) * .8);
    st = vec2(atan(rd.x, -rd.z), rd.y) * 190.; si = floor(st);
    c += vec3(.9, .9, 1.3) * step(.95, hash(si)) * smoothstep(.3, 0., length(st - si - .5)) * (1. - hole);
  }
  vec2 cq = rd.xz / (max(rd.y, 0.) + .16);
  float lamp = exp(-md * 2.2) + .5 * uA.w * exp(-abs(rd.y - .12) * 4.);
  for (int i = 0; i < 2; i++) {
    float f = float(i);
    vec2 q = cq * (.75 + .55 * f) + vec2(uT * (.05 + .04 * f) + f * 7., f * 3.);
    vec2 w = vec2(fbm(q * 1.7), fbm(q * 1.7 + 5.));
    float n = fbm(q + 1.5 * w), body = smoothstep(.50, .53, n) * hole, lip = body * (1. - smoothstep(.54, .60, fbm(q + 1.5 * w + vec2(0., .12))));
    vec3 cl = mix(vec3(.035, .055, .19), vec3(.012, .016, .062), y) * (1. + .5 * smoothstep(.62, .56, n));
    cl = mix(cl, mix(vec3(.2, .05, .34), vec3(.75, .2, .5), step(.58, n + .1 * under)), step(.25, under) * step(uB.z, 9.) * step(.0001, uB.z));
    c = mix(c, cl, body * (.9 - .25 * f) * smoothstep(.0, .06, rd.y));
    c += mix(vec3(.14, .3, .72) * (.3 + 1.1 * lamp), vec3(1.3, .6, .75), under) * lip * smoothstep(.0, .08, rd.y);
  }
  c += vec3(1.25, .6, .8) * step(.45, rim) * exp(-uB.z * .9) * .9 + vec3(.5, .15, .5) * rim * .5;
  c += vec3(.75, .72, 1.05) * step(.4, vap);
  c += vec3(.07, .15, .4) * exp(-abs(rd.y) * 22.);
  return c;
}
vec3 blastLight(vec3 p, float up) {
  float d = length(p.xz - vec2(uB.x, 0.));
  vec3 l = vec3(.3, .03, .48) * exp(-d / 420.) * step(uB.z, 0.);
  if (uB.y > 0. && uB.z <= 0.) l += vec3(.3, .06, .55) * exp(-d / 420.) * (1. + 1.8 * smoothstep(.1, .6, uB.y));
  if (uB.z > 0.) l += vec3(.55, .14, .3) * exp(-d / 700.) * exp(-uB.z * .6);
  return l * up;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float s = splitAt(p.x), side = p.z > 0. ? 1. : -1., z = abs(p.z) - halfW(p.x);
  vec3 ax = vec3(clamp(p.x, M.x, max(M.x, uA.x)), M.y, 0.), lb = ax - p; float ld = length(lb); lb /= ld;
  float on = step(1., uA.z), bk = uA.w * on * exp(-max(ld - 60., 0.) / (240. + 420. * uWide)), nb = dot(n, lb), nm = dot(n, MOON);
  float brush = noise(vec2(p.x * .03 + p.y * .008 + p.z * .014, (p.y * .9 + p.z * .35) * .12));
  float fine = noise(vec2((p.x + p.z) * .12, p.y * .3 + p.z * .08));
  float ink = 1. - .85 * smoothstep(350., 2000., t);
  if (s > .05 && uWide < .5 && drops(p) < 1.) return vec4(mix(vec3(.16, .42, .9), vec3(1.02, 1.1, 1.22), step(-.15, nb + .5 * nm)), ink);
  vec3 c;
  float H = s > .01 ? wallH(p.x, s, side) : 0.;
  bool isWall = s > .01 && z > -46. && z < 75. && p.y > seaH(p.xz) + 3. - 55. * s * step(z, 30.);
  if (isWall) {
    float up = clamp(p.y / max(H, 1.), 0., 1.), flow = noise(vec2(p.x * .012 - uT * 2., p.y * .016 + side * 7.));
    float u = up + .34 * (flow - .5) + .2 * (noise(vec2(p.x * .045 - uT * 6., p.y * .07 + uT * 3.)) - .5) + .16 * bk * step(0., nb);
    // three big planes, dark at the foot: the light is kept for the crest and the falls
    c = vec3(.004, .011, .058);
    c = mix(c, vec3(.008, .045, .21), step(.34, u));
    c = mix(c, vec3(.01, .095, .35), step(.66, u));
    c = mix(c, vec3(.03, .24, .62), step(.92, u) * step(.3, bk));
    // long falls of water down the face: many and thin, so the wall reads as tall
    float fx = p.x * .085 + 2.2 * noise(vec2(p.x * .014, p.y * .022)) + side * 13.;
    float fall = noise(vec2(fx, p.y * .007 + uT * 2.4)), drop = noise(vec2(fx * 2.7 + 9., p.y * .016 + uT * 3.6));
    c = mix(c, vec3(.025, .17, .52), step(.66, fall) * step(.12 + .2 * flow, up));
    c = mix(c, vec3(.42, .8, 1.15), step(.74 + .05 * uWide, fall) * step(.66, drop) * step(.3, up));
    float run = chop(vec2(p.x * .014 - uT * 4.5 + .9 * noise(p.xy * .025), p.y * .085 + 2.2 * noise(vec2(p.x * .022 - uT * 2.5, side * 4.))));
    c = mix(c, vec3(.06, .32, .72), step(.9, run) * step(.14, up) * step(.4, noise(vec2(p.x * .03 - uT * 3., p.y * .05))));
    float hem = H - (7. + 26. * pow(chop(vec2(p.x * .085 - uT * 4., side * 3.)), 3.) + 9. * noise(vec2(p.x * .03 - uT * 2., side))) * (.72 - .27 * uWide) * H / 100.;
    vec3 white = mix(vec3(.2, .38, .82), vec3(.92, 1.04, 1.2), step(.25, nm + .9 * nb + .5 * (fine - .5)));
    float torn = noise(vec2(p.x * .11 - uT * 7. + p.y * .06, p.y * .2 - p.x * .025));
    c = mix(c, mix(vec3(.04, .2, .6), white, step(.4 + .25 * (H - p.y) / max(H - hem, 1.), torn)), step(hem, p.y));
    float foot = p.y + 46. * s;
    c = mix(c, vec3(.16, .42, .92), step(foot, 3. + 20. * pow(chop(vec2(p.x * .07 - uT * 5., side)), 3.)) * step(.5, noise(p.xz * .09 - vec2(uT * 4., 0.))));
    c *= mix(uWide > .5 ? (side > 0. ? .45 : 1.) : .68, 1., step(hem, p.y));
    if (uB.z > 0.) {
      float fire = dot(n, normalize(vec3(uB.x, 420., 0.) - p)) + .3 * (flow - .5), live = exp(-uB.z * .6);
      c = mix(c, vec3(.42, .07, .46), step(.12, fire) * live * .85);
      c = mix(c, vec3(1.15, .34, .55), step(.5, fire) * step(.45, up) * live);
      c = mix(c, vec3(1.55, 1.15, .95), step(.45, fire) * step(hem, p.y) * live);
    }
    ink *= .55;
  } else {
    c = mix(vec3(.003, .006, .028), vec3(.010, .022, .09), step(.5, brush + .5 * (n.y - .9)));
    vec3 h = normalize(MOON - rd);
    float fres = pow(1. - max(dot(-rd, n), 0.), 3.);
    c = mix(c, vec3(.028, .07, .23), step(.36, fres + .3 * (brush - .5)));
    c = mix(c, vec3(.06, .14, .4), step(.72, fres + .4 * (fine - .5)));
    c += vec3(.55, .7, 1.2) * step(.99, dot(n, h) + .02 * (fine - .5)) * .7;
    c += vec3(.012, .09, .32) * step(.3, nb + .25 * (brush - .5)) * bk;
    float g = noise(vec2(p.x * .022 - uT * 5., p.z * .17 + noise(p.xz * .02)));
    c += vec3(.22, .62, 1.1) * step(.62, g) * exp(-abs(p.z) / 62.) * bk * 1.2 * step(M.x, p.x) * step(p.x, uA.x + 60.);
    float churn = s * exp(-abs(z + 26.) / 18.) + .6 * uA.w * on * exp(-length(p.xz - vec2(uA.x, 0.)) / 90.);
    float tear = noise(vec2(p.x * .03 - uT * 9., p.z * .16)) * .6 + noise(vec2(p.x * .1 - uT * 14., p.z * .4)) * .4;
    float fm = step(.98, churn * .75 + tear * .95 - .1);
    c = mix(c, mix(vec3(.16, .3, .74), vec3(.85, .97, 1.18), step(.25, nb + (fine - .5))), fm);
    if (uWide < .5) c = mix(c, vec3(.2, .34, .72), step(.83, noise(p.xz * .03 + vec2(uT * .6, 0.))) * step(.58, noise(p.xz * .14)) * step(.0, p.y));
  }
  if (!isWall) c *= 1. - .66 * uWide * s * smoothstep(halfW(p.x) - 20., halfW(p.x) - 75., abs(p.z));
  c += blastLight(p, step(.1, n.y + .4 * -n.x + .2 * (brush - .5)));
  if (uB.z > 0.) {
    // the fireball lies in the water in broken bars, and the shock front runs over it as a white line
    vec3 L = normalize(vec3(uB.x, 120. + 380. * (1. - exp(-uB.z * 5.)), 0.) - p);
    float sp = dot(reflect(rd, n), L) + .05 * (fine - .5), live = exp(-uB.z * .5);
    c = mix(c, vec3(.5, .08, .4), step(.925, sp) * live * (isWall ? .5 : 1.));
    c = mix(c, vec3(1.3, .55, .55), step(.955, sp) * live);
    c = mix(c, vec3(1.5, 1.25, 1.1), step(.987, sp) * live);
    float dr = length(p.xz - vec2(uB.x, 0.)) - ringR() + 34. * (noise(p.xz * .02) - .5);
    c += vec3(.3, .07, .2) * step(dr, 0.) * exp(dr / 380.) * live;
    c = mix(c, vec3(1.05, .55, .98), smoothstep(22., 8., abs(dr + 26. * (noise(p.xz * .06) - .5))) * step(.42, noise(p.xz * .11)) * exp(-uB.z * .9));
  }
  c *= .93 + .14 * noise(vec2(p.x * .3 + p.z * .2, p.y * .3 + p.z * .12) * .6);
  return vec4(c, ink);
}

float gCut = 1e5;
vec4 over(vec4 acc, vec3 c, float a) { return vec4(c * a, a) + acc * (1. - a); }
float beamR(float s) { return uA.z * (.11 + .89 * smoothstep(0., 240., s)) * (1. + .07 * sin(s * .06 - uT * 60.)); }
// the column: a white core in cyan in a deep blue lip, torn, shock rings standing off it, and a ball at its head
vec4 beam(vec4 acc, vec3 ro, vec3 rd, float tmax, float L, float rings) {
  if (L <= 1. || uA.z < .5) return acc;
  vec3 w = ro - M;
  float b = rd.x, d0 = dot(rd, w), s = clamp((w.x - b * d0) / max(1. - b * b, 1e-4), 0., L), t = clamp(s * b - d0, 0., tmax);
  s = clamp(w.x + t * b, 0., L);
  vec3 o3 = ro + rd * t - M - vec3(s, 0, 0); float dist = length(o3), R = beamR(s), phi = atan(o3.z, o3.y);
  float n1 = fbm(vec2(s * .011 - uT * 13., phi * 2.3)) - .5, n2 = fbm(vec2(s * .032 - uT * 26., phi * 5. + 9.)) - .5;
  float q = dist / max(R, 1.), qe = q + n1 * .5 + n2 * .42, tb = t - R * sqrt(max(1. - q * q, 0.));
  vec4 front = vec4(0);
  if (rings > 0.) for (int j = 0; j < 8; j++) {
    int i = rd.x > 0. ? 7 - j : j;
    float sk = mod(uT * 800., 260.) + float(i) * 260.;
    if (sk > L - 40. || sk < 70.) continue;
    float tr = (M.x + sk - ro.x) / rd.x;
    if (tr <= 0. || tr > tmax) continue;
    vec3 pr = ro + rd * tr - M - vec3(sk, 0, 0); float r = length(pr.yz), a = atan(pr.z, pr.y), Rk = beamR(sk) * (1.55 + .25 * hash(vec2(float(i), 3.)));
    float th = Rk * (.055 + .045 * uWide) * (.35 + 1.3 * noise(vec2(a * 3. + float(i) * 5., uT * 9.))), e = (r - Rk) / max(th, .1);
    float cov = step(abs(e), 1.) * step(.4, noise(vec2(a * 2.2 + float(i) * 11., uT * 4.)));
    if (cov < .5) continue;
    vec3 col = e > .05 ? vec3(.55, 1.05, 1.35) : e > -.6 ? vec3(.14, .55, 1.1) : vec3(.015, .05, .36);
    float al = (.6 + .25 * uWide) * smoothstep(70., 200., sk);
    if (tr < tb || q > 1.) front = over(front, col, al); else acc = over(acc, col, al);
  }
  vec3 glow = vec3(.05, .24, .85) * exp(-max(dist - R, 0.) / (R * .55)) * .36 * uA.w + vec3(.02, .09, .4) * exp(-max(dist - R, 0.) / (R * 3.2)) * .5 * uA.w;
  float keep = 1. - smoothstep(gCut - 90., gCut, s);
  acc.rgb += glow * keep * smoothstep(1., 12., uA.z);
  if (qe < 1.04 && keep > 0.) {
    vec3 c = mix(vec3(.16, .68, 1.12), vec3(.035, .18, .8), step(.78, qe + n2 * .3));
    float st = chop(vec2(s * .006 - uT * 8., phi * 6. + n1 * 3.));
    c = mix(c, vec3(.08, .4, 1.05), step(.86, st) * step(qe, .8));
    c = mix(c, vec3(.55, 1.05, 1.3), step(.93, chop(vec2(s * .009 - uT * 14., phi * 11.))) * step(.55, qe) * step(qe, .82));
    c = mix(c, vec3(1.22, 1.3, 1.4), step(q + n2 * .22, .55));
    c = mix(c, vec3(.52, .98, 1.28), step(.84, st) * step(.2, q) * step(qe, .72));
    c = mix(c, vec3(.06, .3, .95), step(.95, chop(vec2(s * .004 - uT * 11., phi * 15. + n2 * 2.))) * step(.26, q));
    c = mix(c, vec3(.42, .92, 1.25), step(.88, chop(vec2(s * .007 - uT * 17., phi * 9. + n1 * 2.))) * step(.3, q) * step(qe, .72));
    c = mix(c, vec3(.008, .016, .2), step(.86, qe));
    acc = over(acc, c, smoothstep(1.04, 1.0, qe) * keep);
  }
  if (rings > 0. && L < uB.x - M.x - 8.) {
    vec3 hk = vec3(.55, 1, 1), ho = (ro - M - vec3(L, 0, 0)) * hk, hd = rd * hk; float th = clamp(-dot(ho, hd) / dot(hd, hd), 0., tmax); vec3 hp = ho + hd * th;
    float Rh = beamR(L) * .94, h = length(hp) / Rh + (fbm(vec2(atan(hp.z + hp.x, hp.y) * 4., uT * 17.)) - .5) * .45;
    acc.rgb += vec3(.1, .45, 1.) * exp(-max(h - 1., 0.) * 2.2) * .4;
    if (h < .82 || (h < 1. && (hp.x > 0. || qe > .9))) acc = over(acc, h < .6 ? vec3(1.3, 1.36, 1.45) : h < .82 ? vec3(.22, .76, 1.2) : vec3(.03, .12, .6), 1.);
  }
  return front + acc * (1. - front.a);
}

// ---- the mushroom: cap, vortex ring under it, a waisted stem and the surge at its foot, all one billowed body
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + 1.), f.x), f.y), f.z); }
float capH() { float a = uB.z; return 90. + 690. * (1. - exp(-a * 7.)) + 290. * a; }
float capR() { float a = uB.z; return 90. + 380. * (1. - exp(-a * 7.)) + 180. * a; }
float mush(vec3 p) {
  float a = uB.z, g = 1. - exp(-a * 6.), hc = capH(), rc = capR(), rs = 34. + 82. * g, rad = length(p.xz);
  vec3 q = p - vec3(0, hc, 0);
  float cap = (length(q / vec3(1., .58, 1.)) - rc) * .58;
  cap = smin(cap, length(vec2(rad - rc * .68, q.y + rc * .3)) - rc * .33, rc * .16);
  float sr = rs * (1. + 1.7 * exp(-max(p.y, 0.) / (rs * 1.5)) + .7 * smoothstep(hc - rc, hc - rc * .35, p.y));
  float stem = max(rad - sr, max(p.y - hc, -p.y - 20.));
  float base = length(vec2(rad - (80. + 430. * g + 260. * a), p.y * 1.5)) - rs * (.8 + .5 * g);
  float d = smin(min(cap, base), stem, rs * .9);
  if (d > rc * .3) return d - rc * .2;
  float an = atan(p.z, p.x);
  vec3 w = p * (3.4 / rc) - vec3(0, a * 3.4, 0);
  float bb = .68 * abs(n3(w) * 2. - 1.) + .32 * abs(n3(w * 2.6 + 7.) * 2. - 1.);
  return d - (bb - .3) * rc * .24;
}
vec3 mnormal(vec3 p, float e) { vec2 h = vec2(1, -1) * e; return normalize(h.xyy * mush(p + h.xyy) + h.yyx * mush(p + h.yyx) + h.yxy * mush(p + h.yxy) + h.xxx * mush(p + h.xxx)); }
vec4 mushroom(vec4 acc, vec3 ro, vec3 rd, float tmax, float px) {
  if (uB.z <= 0.) return acc;
  float hc = capH(), rc = capR(), top = hc + rc * .8, R = max(rc * 1.5, 600. + 330. * uB.z);
  vec3 ctr = vec3(uB.x, top * .5, 0.), oc = ro - ctr; float Rb = length(vec2(R, top * .5 + 30.));
  float B = dot(oc, rd), D = B * B - dot(oc, oc) + Rb * Rb;
  if (D <= 0.) return acc;
  float t = max(-B - sqrt(D), 0.), t1 = min(-B + sqrt(D), tmax), last = 1e9, grazed = 0.; bool hit = false;
  for (int i = 0; i < 130; i++) {
    if (t > t1) break;
    vec3 p = ro + rd * t - vec3(uB.x, 0, 0);
    float d = mush(p);
    if (d < px * t * .6) { hit = true; break; }
    if (d > last && last < 2.6 * px * t) { grazed = t; break; }
    last = d; t += max(d * .5, px * t * .5);
  }
  if (!hit && grazed == 0.) return acc;
  vec3 c = vec3(.07, .008, .16);
  if (hit) {
    vec3 p = ro + rd * t - vec3(uB.x, 0, 0), n = mnormal(p, max(px * t, .5));
    float a = uB.z, young = exp(-a * 2.4), boil = n3(p * (2.1 / rc) - vec3(0, uT * 2.2, 0)), rad = length(p.xz);
    vec3 w = p * (3.4 / capR()) - vec3(0, a * 3.4, 0);
    float crack = 1. - smoothstep(.04, .2, .68 * abs(n3(w) * 2. - 1.) + .32 * abs(n3(w * 2.6 + 7.) * 2. - 1.));
    float belly = smoothstep(hc + rc * .35, hc - rc * .65, p.y) * (.25 + .75 * smoothstep(20., hc * .5, p.y));
    float heat = .02 + .7 * young + .9 * (boil - .5) + .62 * belly + .3 * max(-n.y, 0.) + .3 * crack * (.4 + young)
      + .34 * exp(-rad / 120.) * step(p.y, hc) * (.6 + .8 * n3(vec3(p.x * .02, p.y * .006 - uT * 3., p.z * .02))) - .1 * dot(n, -rd);
    heat -= .26 * smoothstep(hc * .3, 0., p.y) * smoothstep(100., 330., rad);
    heat += .14 * step(.55, dot(n, normalize(vec3(-.7, .6, .35))));
    c = vec3(.09, .022, .22);
    c = mix(c, vec3(.3, .055, .46), step(.24, heat));
    c = mix(c, vec3(.82, .13, .52), step(.48, heat));
    c = mix(c, vec3(1.3, .5, .42), step(.72, heat));
    c = mix(c, vec3(1.45, 1.0, .56), step(.96, heat));
    c = mix(c, vec3(1.7, 1.62, 1.45), step(1.22, heat));
    float edge = smoothstep(.28, .55, 1. - dot(n, mnormal(p, 3. * px * t)));
    c = mix(c, vec3(.13, .015, .26), edge);
    // a hard rim of the fire's own light round the silhouette
    c += vec3(.5, .16, .5) * step(.72, 1. - abs(dot(n, rd)));
  }
  return over(acc, c, 1.);
}
// the first instant: a shell of light going out faster than the eye, and before it the light gathering where the copy stood
vec4 blast(vec4 acc, vec3 ro, vec3 rd, float tmax) {
  if (uB.y > 0. && uB.z <= 0.) {
    vec3 hc = vec3(uB.x - 20., M.y, 0.); float th = clamp(dot(hc - ro, rd), 0., tmax); vec3 hp = ro + rd * th - hc;
    float a = atan(dot(hp, uUp), dot(hp, uRight)), R = 60. + 150. * (1. - exp(-uB.y * 7.));
    float spike = pow(chop(vec2(a * 5.5, floor(uT * 12.))), 3.), h = length(hp) / (R * (.62 + .75 * spike)), live = exp(-uB.y * 3.);
    acc.rgb += (vec3(.4, .14, .8) * exp(-length(hp) / (R * 1.3)) + vec3(.05, .25, .7) * exp(-length(hp) / (R * 2.4))) * live;
    if (h < live * 1.1) acc = over(acc, h < live * .55 ? vec3(1.35, 1.3, 1.45) : h < live * .85 ? vec3(.82, .5, 1.3) : vec3(.2, .04, .45), 1.);
  }
  if (uB.z > 0.) {
    vec3 ctr = vec3(uB.x, 0., 0.), oc = ro - ctr; float R = 140. + 2300. * uB.z, B = dot(oc, rd), D = B * B - dot(oc, oc) + R * R, fade = 1. - smoothstep(.05, .24, uB.z);
    if (D > 0. && fade > 0.) {
      float t = -B - sqrt(D);
      if (t > 0. && t < tmax && ro.y + rd.y * t > -10.) {
        float f = 1. - abs(dot((oc + rd * t) / R, rd));
        acc = over(acc, f > .8 ? vec3(1.6, 1.45, 1.6) : f > .62 ? vec3(1.2, .55, .95) : vec3(1.4, 1.0, .9), fade * (f > .62 ? .9 : .28));
      }
    }
    float th = clamp(dot(vec3(uB.x, capH() * .6, 0.) - ro, rd), 0., 1e5), dd = length(ro + rd * th - vec3(uB.x, capH() * .6, 0.));
    acc.rgb += vec3(.5, .14, .36) * exp(-dd / (capR() * 1.15)) * .55 * exp(-uB.z * 1.1);
  }
  return acc;
}
// the shock front as a standing ring of spray racing out over the sea
vec4 shock(vec4 acc, vec3 ro, vec3 rd, float tmax) {
  if (uB.z <= 0.) return acc;
  float R = ringR(); vec2 o = ro.xz - vec2(uB.x, 0.); float A = dot(rd.xz, rd.xz), B = dot(o, rd.xz), D = B * B - A * (dot(o, o) - R * R);
  if (D <= 0.) return acc;
  for (int i = 0; i < 2; i++) {
    float t = (-B + (i == 0 ? sqrt(D) : -sqrt(D))) / A;
    if (t <= 1. || t > tmax) continue;
    vec3 p = ro + rd * t; float an = atan(p.z, p.x - uB.x);
    float H = (8. + 52. * pow(fbm(vec2(an * R / 110., uT * 3.)), 2.) * 2. + 14. * noise(vec2(an * R / 17., uT * 7.))) * exp(-uB.z * .5) * smoothstep(0., .08, uB.z);
    if (p.y < -12. || p.y > H) continue;
    float v = p.y / max(H, 1.);
    if (noise(vec2(an * R / 11., p.y * .09 - uT * 9.)) < v * .8 - .08) continue;
    acc = over(acc, v > .66 ? vec3(1.3, 1.22, 1.35) : v > .3 ? vec3(.92, .55, .95) : vec3(.3, .2, .62), .9 - .3 * v);
  }
  return acc;
}

void main() {
  vec2 sp = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (sp.x - 640.) / 360. + uUp * (360. - sp.y) / 360.), ro = uEye;
  if (uMode > 1.5) { // only the root of the beam, over the drawn jaws
    gCut = uFar;
    o = beam(vec4(0), ro, rd, 1e5, uA.x - M.x, 0.);
    return;
  }
  float cz = dot(rd, uFwd), px = 1. / 360. / uLens, far = uMode > .5 ? uFar / cz : 4200.;
  float t = 1., last = 1e9, grazed = 0., hit = 0.;
  if (ro.y > roof() - 5. && rd.y < 0.) t = (ro.y - roof() + 5.) / -rd.y;
  for (int i = 0; i < 200; i++) {
    vec3 p = ro + rd * t;
    if (rd.y > 0. && p.y > roof() - 5.) break;
    float d = map(p);
    if (d < px * t * .45) { hit = 1.; break; }
    if (d > last && last < 2. * px * t && d > px * t * 2.) { grazed = t; break; }
    last = d; t += d * .85;
    if (t > far) break;
    if (i == 199) hit = 1.;
  }
  if (t > far) hit = 0.;
  bool sky = hit == 0. && grazed == 0.;
  if (sky && uMode > .5) { o = shock(vec4(0), ro, rd, far); if (o.a <= 0.) discard; return; }
  vec3 c;
  if (sky && rd.y < -.0005 - .004 * noise(vec2(atan(rd.x, rd.z) * 140., uT * 2.)) * noise(vec2(atan(rd.x, rd.z) * 31., 3.))) {
    t = min(-ro.y / rd.y, 2e4); sky = false; vec3 p = ro + rd * t; c = vec3(.01, .022, .085);
    if (uB.z > 0.) { float dr = length(p.xz - vec2(uB.x, 0.)) - ringR(); c += vec3(.3, .07, .2) * step(dr, 0.) * exp(dr / 380.); c = mix(c, vec3(1.0, .7, 1.05), smoothstep(40., 18., abs(dr))); }
    c = mix(c, HORIZON, 1. - exp(-max(t - 500., 0.) / 2600.));
  }
  else if (sky) { c = skyCol(rd); t = 1e5; }
  else {
    if (grazed > 0.) t = grazed;
    vec3 p = ro + rd * t, n = normal(p, max(px * t * .6, .05));
    vec4 k = skin(p, n, rd, t);
    float line = grazed > 0. ? 1. : smoothstep(.16, .34, 1. - dot(n, normal(p, 2.4 * px * t)));
    c = mix(k.rgb, vec3(.008, .008, .035), line * k.a);
    c = mix(c, HORIZON, (1. - exp(-max(t - 500., 0.) / 2600.)) * (uB.z > 0. ? .4 : 1.));
  }
  vec4 acc = vec4(c, 1);
  if (uMode < .5) acc = mushroom(acc, ro, rd, t, px);
  acc = blast(acc, ro, rd, t);
  acc = shock(acc, ro, rd, t);
  acc = beam(acc, ro, rd, t, uA.x - M.x, 1.);
  o = acc;
}`;

export function loadGulf(F) { F.shader("TC_GULF", GULF); }

const M = [224, 144, 0], COPY = 1500;
const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];

function inView(view, x, y, depth) {
  const { f, r, u, lens } = basis(view), k = depth / (360 * lens);
  return add(add(add(view.eye, f, depth), r, (x - 640) * k), u, (360 - y) * k);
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
// [t - 13.2, eye x, y, z, yaw (0: looking -z, 90: down the beam), pitch, roll, fov]
// low under its chin; then, after the impact frames, beam and both giants in one view and a dive down the split sea
const CHARGE = [
  [0.0, 640, 34, 470, -45, 9, -0.03, 40],
  [0.17, 612, 30, 430, -45, 10, -0.06, 37],
  [0.32, 596, 56, 310, -30, 8, -0.02, 52],
];
const ERUPT = [
  [0.25, -150, 150, 350, 68, 1.5, -0.05, 55],
  [0.36, -105, 140, 318, 69.5, 2, -0.035, 54],
  [0.46, -58, 132, 286, 71, 2.5, -0.02, 53],
];
const TRENCH = [
  [0.46, 250, 46, 34, 90.5, 10, 0.13, 80],
  [0.66, 490, 32, 24, 91, 12, 0.07, 70],
  [0.86, 670, 28, -6, 90.5, 12.5, -0.03, 60],
  [1.02, 800, 32, -18, 89.5, 12, -0.09, 52],
  [1.2, 915, 48, 4, 90, 10, -0.03, 45],
  [1.3, 950, 52, 6, 90, 9.5, -0.01, 44],
];
// the camera is thrown back from the hit, past the seal's head, and settles looking up at what rises
const HEAD = [[0.17, 224], [0.25, 340], [0.42, 640], [0.56, 830], [0.8, 1080], [1.0, 1280], [1.2, 1500], [1.32, 1500]];
const WIDE = [
  [1.3, 560, 214, 430, 62, -4.5, 0.06, 43],
  [1.45, 40, 258, 450, 61.5, -5, 0.035, 45],
  [1.66, -150, 262, 434, 62, -4.5, 0.01, 46],
  [1.92, -188, 254, 428, 62.5, -3.6, 0.0, 47],
  [2.3, -282, 230, 450, 63, -1.0, -0.012, 50],
  [2.6, -326, 216, 464, 63.5, 0.3, -0.018, 51],
];
function viewAt(keys, a) {
  const [x, y, z, yaw, pitch, roll, fov] = spline(keys, a), w = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return { eye: [x, y, z], to: [x + 100 * Math.sin(w) * Math.cos(p), y + 100 * Math.sin(p), z - 100 * Math.cos(w) * Math.cos(p)], roll, fov };
}

function drop(P, x, y, dx, dy, r, a1, i) {
  const L = Math.hypot(dx, dy) || 1, u = dx / L, v = dy / L, tail = Math.min(r * 5, r * 1.6 + L);
  P.fill([[x - u * tail, y - v * tail, 1], [x - v * r, y + u * r], [x + u * r * 1.25, y + v * r * 1.25], [x + v * r, y - u * r]], { col: i % 3 ? "#cfe0ff" : "#f4faff", col2: "#6f92e0", grad: [x + r, y - r, x - r, y + r], ink: "#060817", inkW: r > 5 ? 2 : 0, a1, wob: 0 });
}
// particles living in the world: f(i, t) gives a point and a size in metres
function motes(P, view, t, n, f) {
  for (let i = 0; i < n; i++) {
    const m = f(i, t); if (!m) continue;
    const a = at(view, m.p), b = at(view, f(i, t - 1 / 30)?.p ?? m.p);
    if (a.z < 12 || a.x < -80 || a.x > 1360 || a.y < -80 || a.y > 800) continue;
    const r = Math.min(m.r * a.k, m.max ?? 15);
    if (r < 0.8) continue;
    (m.draw ?? drop)(P, a.x, a.y, a.x - b.x, a.y - b.y, r, m.a ?? 1, i);
  }
}
const halfW = (x, wide) => (80 + 34 * smooth(400, 1400, x) + 11 * Math.sin(x * 0.0137)) * (wide ? 2.15 : 1);

const lips = (head, walls, wide) => (i, t) => {
  const side = i % 2 ? 1 : -1, x = 420 + 1500 * hash(i + 3), f = (t * (0.9 + hash(i + 7)) + hash(i)) % 1;
  if (x > head - 40 || walls < 0.3) return null;
  const up = 30 + 190 * hash(i + 11) ** 2, y = 96 * walls * (0.8 + 0.35 * hash(i + 13)) + up * f - 90 * f * f;
  return { p: [x + 60 * f, y, side * (halfW(x, wide) - 18 - 34 * f * hash(i + 5) + 40 * hash(i + 9))], r: 0.5 + 2.6 * hash(i + 17) ** 2, a: 1 - f * f, max: 11 };
};

const boxes = (cx) => (i, t) => {
  const T = t - 14.4 - 0.35 * hash(i + 2) ** 2; if (T < 0) return null;
  const g = hash(i + 4) * 6.283, e = hash(i + 6) * 2 - 0.7, v = 190 + 620 * hash(i + 8);
  return {
    p: [cx - 40 - Math.abs(Math.cos(g)) * v * T * 0.9, 144 + e * v * T - 190 * T * T, Math.sin(g) * v * T * 0.8], r: 4 + 9 * hash(i + 10), max: 34, a: 1 - ramp(0.9, 1.3, T),
    draw: (P, x, y, dx, dy, r, a1, j) => { const q = j * 2.1 + t * (5 + 9 * hash(j)), c = Math.cos(q) * r, s = Math.sin(q) * r; P.fill([[x + c, y + s, 1], [x - s * 0.62, y + c * 0.62, 1], [x - c, y - s, 1], [x + s * 0.62, y - c * 0.62, 1]], { col: j % 4 ? "#7038b8" : "#e4ccff", col2: "#2e1260", grad: [x - r, y - r, x + r, y + r], ink: j % 3 ? "#c77dff" : "#060817", inkW: Math.min(2.4, r * 0.16), a1, wob: 0 }); },
  };
};

// the copy: it towers over its own end of the trench in a violet light; cut along the beam, its halves thrown apart and taken
function copy(F, view, t, a, cx) {
  const c = stand(F, view, [cx, 144, 0], { ax: 400, foot: 420, px: 700, m: 440 });
  if (c.z < 60 || a > 1.99) return null;
  const hit = a - 1.2, part = outBack(ramp(0.04, 0.5, hit)), erase = ramp(1.68, 1.98, a);
  F.cels((P) => {
    P.fill(circle(470, 320, 330, 380, 24), { col: [0.26, 0.03, 0.55], add: 1, soft: 250, a1: (a < 0.6 ? 1 : a < 1.3 ? 0.7 : 0.3) * (1 - erase), wob: 0 });
    const body = (e) => P.with(act(t, { x: 640, foot: 712, top: 100, keys: [[0, 0, 0, 0], [13.9, 0.05, 0.03, 0], [14.25, -0.09, 0.05, -0.03]], breath: 0, snap: 4 }), () => {
      if (a < 0.46 || (a >= 1.3 - 1e-6 && e <= 0)) ghost(flat(P, [1.05, 0.45, 1.85]), { t, x: 640, y: 712, s: 1.04 });
      ghost(P, { t, x: 640, y: 712, s: 1, erase: e, alpha: 1.3 });
    });
    if (hit < 0) return body(0);
    for (const [m, sep, lag] of [[-1, 150, 0], [1, 70, 0.12]]) {
      const e = clamp(erase * 1.25 - lag * 2); if (e >= 1) continue;
      const tilt = m * 0.13 * part, cs = Math.cos(tilt), sn = Math.sin(tilt), cut = (x) => 420 + (x - 400) * -0.06;
      const cutTo = (x, y) => { const u = x - 400, v = y - 420; return [400 + u * cs - v * sn + 30 * part, 420 + u * sn + v * cs + m * sep * part, 1]; };
      P.with((x, y) => cutTo(x, m < 0 ? Math.min(y, cut(x)) : Math.max(y, cut(x))), () => body(e));
      P.line([0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 40 + 130 * i; return cutTo(x, cut(x)); }), [0, 16, 22, 18, 22, 16, 0], [2.6, 2.4, 3], { a1: 1 - e, wob: 5 });
    }
  }, c);
  return c;
}

// it holds the breath until what it hit has gone up, then shuts its jaws on it
function colossus(t, a) {
  const wound = a < 0.14, done = a >= 2.14, d = twos(t);
  const body = { pose: "brace", x: 640, y: 712, s: 1, headK: 0.96, expression: done ? "power" : "shout", gape: !done, grin: done ? 0.7 : undefined, charge: 1 - 0.75 * ramp(2.14, 2.5, a), power: 1 - 0.6 * ramp(2.14, 2.5, a), roll: wound ? -0.5 : done ? -0.16 : 0.012 * Math.sin(t * 31), brow: -8, eyes: 2.4, wind: 3, rim: [0.9, 1.5, 2], breath: 4, swing: 24 + 30 * ramp(2.3, 2.45, a), t: d, sheet: 0.55, wet: 1 };
  const pose = act(t, { x: 640, foot: 712, top: 120, keys: [[0, 0, 0, 0], [13.2, -0.1, 0.0, -0.04], [13.36, 0.08, 0.08, 0.02], [13.8, 0.02, 0.04, 0], [14.5, -0.05, 0.0, -0.02], [15.12, 0.07, 0.07, 0.02], [15.34, -0.07, 0.05, -0.02], [15.56, -0.02, 0.02, 0]], snap: 4 });
  return { body, pose, wound, mouth: pose(...anchors({ ...body, gape: true, grin: undefined }).mouth) };
}

// an impact frame: whatever is drawn, one solid black shape on white, speed lines into the point of the blow
const flat = (P, col, a1 = 1) => ({
  fill: (p, o = {}) => { if (!o.add && !o.clip && !o.soft && (o.a1 ?? 1) > 0.5) P.fill(p, { col, a1, wob: 0 }); },
  line: () => {},
  with: (f, draw) => P.with(f, draw),
});
const solid = (P) => flat(P, "#000000");
function rays(P, x, y, seed, col = "#000000") {
  for (let i = 0; i < 30; i++) { const g = i * 0.21 + 0.18 * hash(i + seed), c = Math.cos(g), n = Math.sin(g), R = 420 + 260 * hash(i + seed + 4); P.line([[x + c * 1800, y + n * 1800], [x + c * R, y + n * R * 0.7]], [18 + 34 * hash(i + seed + 8), 0], col, { wob: 0 }); }
}
const PAGE = [[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]];
// the copy's eyes on its drawing (ghost() mirrors the figure about x 640)
const HOLLOW = () => anchors({ x: 560, y: 712, s: 1, t: 0, yaw: 0.3, expression: "calm", eyes: 1 }).eyes.map(([x, y]) => [640 - (x - 560), y]);

export function gulfShot(F, t) {
  // the shock front arriving; added here so that nothing after this shot shakes with it
  F.jolt = shake(t, [[15.56, 16, 0.2]]).map((v, i) => v + F.jolt[i]);
  const a = t - 13.2, wide = a >= 1.3 - 1e-6, view = viewAt(wide ? WIDE : a < 0.25 - 1e-6 ? CHARGE : a < 0.46 - 1e-6 ? ERUPT : TRENCH, a), { f, r, u, lens } = basis(view);
  const far = COPY, head = a < 0.17 ? 224 : spline(HEAD, a)[0];
  const walls = wide ? 1.35 - 0.92 * smooth(2.0, 2.5, a) : a < 0.46 - 1e-6 ? smooth(0.27, 0.5, a) : 1;
  const radius = 84 * outBack(ramp(0.17, 0.3, a)) * (1 + 0.04 * Math.sin(t * 47)) * (1 - ramp(1.98, 2.16, a));
  const light = a < 0.17 ? 0.16 + 1.2 * a : 1 - ramp(1.98, 2.2, a);
  const hit = a >= 1.2 ? a - 1.2 + 1 / 48 : -1, boom = a >= 1.92 - 1e-6 ? a - 1.92 + 1 / 48 : -1;
  const col = colossus(t, a);
  const uni = { uT: t, uA: [head, walls, radius, light], uB: [far, hit, boom, 0], uWide: wide ? 1 : 0, uEye: view.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uJolt: F.jolt };
  const world = (mode, far = 0) => F.g.draw(F.air.TC_GULF, F.paint, { ...uni, uMode: mode, uFar: far }, mode ? "over" : null);
  const seal = stand(F, view, M, { ax: col.mouth[0], foot: col.mouth[1], px: 600, m: 290 });
  const sheet = { x: 640, y: 360 }, mouth = at(view, M);
  const hot = boom > 0 ? 0.6 + 0.4 * smooth(0, 0.1, boom) : 0;
  const NIGHT = { bloom: 0.62 + 0.2 * hot, knee: 0.95, tint: [0.95 + 0.09 * hot, 0.98 - 0.01 * hot, 1.05 - 0.05 * hot], vig: 0.5, bars: 0.07, fringe: 0.012 };

  if (a >= 0.17 - 1e-6 && a < 0.25 - 1e-6) {
    const second = a > 0.2;
    F.cels((P) => {
      P.fill(PAGE, { col: "#ffffff", wob: 0 });
      rays(P, mouth.x, mouth.y, second ? 40 : 3);
    }, sheet);
    F.cels((P) => P.with(col.pose, () => figure(solid(P), { ...col.body, foam: 0, wet: 0, sheet: 0 })), seal);
    F.cels((P) => {
      const x = mouth.x, y = mouth.y, k = second ? 1.6 : 1;
      P.fill([[x, y - 44 * k, 1], [x + 1100, y - 300 * k, 1], [x + 1100, y + 320 * k, 1], [x, y + 44 * k, 1]], { col: "#000000", wob: 6 });
      P.fill([[x, y - 26 * k, 1], [x + 1100, y - 210 * k, 1], [x + 1100, y + 230 * k, 1], [x, y + 26 * k, 1]], { col: "#ffffff", wob: 6 });
      const eyes = anchors(col.body).eyes.map(([px, py]) => col.pose(px, py));
      P.fill(circle(x, y, 40 * k, 40 * k, 16), { col: "#ffffff", wob: 3 });
      for (const [ex, ey] of eyes) { const sx = 640 + seal.sx + seal.zoom * (ex - seal.x), sy = 360 + seal.sy + seal.zoom * (ey - seal.y); P.fill([[sx - 30, sy - 11, 1], [sx + 26, sy + 2, 1], [sx - 6, sy + 9]], { col: "#ffffff", wob: 0 }); }
    }, sheet);
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05, bars: 0.07, neg: second ? 1 : 0 };
  }
  // the hit: the whole of the copy, antlers to flippers, run through the chest
  if (a >= 1.2 - 1e-6 && a < 1.3 - 1e-6) {
    const second = a > 1.24, cam = { x: 620, y: 400, zoom: second ? 0.86 : 0.78, sx: second ? 120 : 140, sy: second ? 4 : 0, roll: 0 };
    const on = (x, y) => [640 + cam.sx + cam.zoom * (x - cam.x), 360 + cam.sy + cam.zoom * (y - cam.y)];
    const [px, py] = on(548, 468);
    F.cels((P) => { P.fill(PAGE, { col: "#ffffff", wob: 0 }); rays(P, px, py, second ? 70 : 11); }, sheet);
    F.cels((P) => ghost(solid(P), { t, x: 640, y: 712, s: 1 }), cam);
    F.cels((P) => {
      for (const [x, y] of HOLLOW()) { const [ex, ey] = on(x, y), m = x < HOLLOW()[0][0] + 1 ? 1 : -1, k = second ? 1.1 : 1; P.fill([[ex - 20 * k, ey - 11 * k * m, 1], [ex, ey - 9 * k], [ex + 20 * k, ey + 9 * k * m, 1], [ex, ey + 10 * k]], { col: "#ffffff", wob: 0 }); }
      const R = second ? 96 : 66;
      P.fill(Array.from({ length: 28 }, (_, i) => { const g = (i / 28) * 6.283 + (second ? 0.12 : 0), k = i % 2 ? 0.34 : 0.8 + 0.9 * hash(i); return [px + Math.cos(g) * R * k, py + Math.sin(g) * R * k, 1]; }), { col: "#ffffff", ink: "#000000", inkW: 8, wob: 0 });
      // the spear of it, in from the edge of the frame and out the far side
      P.fill([[-200, py - 90, 1], [px, py - (second ? 46 : 32), 1], [px, py + (second ? 46 : 32), 1], [-200, py + 250, 1]], { col: "#ffffff", ink: "#000000", inkW: 18, wob: 4 });
      for (let i = 0; i < 4; i++) P.line([[-200, py - 30 + 62 * i], [px - 30, py - 9 + 6 * i]], [20 - 3 * i, 0], "#000000", { wob: 3 });
      P.fill([[px, py - 24, 1], [1500, py - 130, 1], [1500, py - 44, 1], [px, py + 24, 1]], { col: "#ffffff", ink: "#000000", inkW: 14, wob: 4 });
    }, sheet);
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05, bars: 0.07, neg: second ? 1 : 0, zoomBlur: second ? 0.02 : 0, zoomAt: [px / 1280, 1 - py / 720] };
  }

  world(0);
  const c = copy(F, view, t, a, far);
  if (c) world(1, c.z);
  if (hit > 0 && boom < 0.3) F.cels((P) => motes(P, view, t, 110, boxes(far)), sheet);
  const spot = wide ? [1180, 0, 380] : [372, 0, 205];
  const toy = stand(F, view, spot, { ax: 640, foot: 540, px: 668, m: wide ? 110 : 52 });
  if (toy.z > 60 && toy.z < 2400 && (wide || a < 0.6)) F.cels((P) => {
    P.fill(circle(640, 330, 520, 420, 20), { col: [0.03, 0.12, 0.4], add: 1, soft: 250, a1: 0.7, wob: 0 });
    rig(P, { x: 640, y: 540, s: 1, t, rim: hot > 0 ? "#ffd0e0" : "#e4f4ff" });
    foam(P, { x: 640, y: 552, w: 270, t, n: 9, seed: 44 });
  }, toy);
  if (seal.z > 40) {
    const figureAt = { ...col.body, foam: 0, wet: 0, sheet: 0 };
    // lit by what it made: an edge down the side that faces it, violet while it gathers, hot once it has gone up
    const gather = wide && boom < 0 ? smooth(1.45, 1.82, a) : 0;
    if (gather > 0) F.cels((P) => P.with(col.pose, () => figure(flat(P, [1.2, 0.45, 2.2], gather), figureAt)), { ...seal, sx: seal.sx + 7, sy: seal.sy - 5 });
    if (hot > 0) F.cels((P) => P.with(col.pose, () => figure(flat(P, [2.3, 0.75, 1.15], hot), figureAt)), { ...seal, sx: seal.sx + 9, sy: seal.sy - 7 });
    F.cels((P) => {
      P.fill(circle(col.mouth[0] - 420, col.mouth[1] + 70, 420, 300, 20), { col: [0.03, 0.09, 0.36], add: 1, soft: 210, a1: 0.85 * light * (1 - hot), wob: 0 });
      P.with(col.pose, () => figure(P, col.body));
    }, seal);
    world(1, seal.z);
    F.cels((P) => {
      foam(P, { x: 600, y: 722, w: 600, t, n: 18, seed: 5 });
      if (a > 0.2) for (let i = 0; i < 46; i++) { const q = (t * (1.1 + hash(i)) + hash(i + 3)) % 1, X = 120 + 1050 * hash(i + 5), up = 80 + 190 * hash(i + 7) ** 2; drop(P, X, 718 - up * Math.sin(q * 3.14), 6 * hash(i), -Math.cos(q * 3.14) * 40, 2.5 + 6 * hash(i + 9) ** 2, 1 - q * 0.6, i); }
    }, seal);
    if (a > 0.2 && radius > 2) world(2, 130);
    if (a > 0.2 && col.body.gape) F.cels((P) => P.with(col.pose, () => mouthFront(P, col.body)), seal);
    if (col.wound) F.cels((P) => {
      const [mx, my] = [mouth.x, mouth.y], k = 0.45 + 4.2 * a;
      P.fill(circle(mx, my, 90 * k), { col: [0.3, 0.9, 2], add: 1, soft: 80 * k, a1: 0.85, wob: 0 });
      P.fill(Array.from({ length: 22 }, (_, i) => { const g = (i / 22) * 6.283 + 7 * hash(Math.floor(t * 24)), q = i % 2 ? 0.7 : 1.1 + 0.6 * hash(i + Math.floor(t * 24)); return [mx + Math.cos(g) * 30 * k * q, my + Math.sin(g) * 30 * k * q, 1]; }), { col: [2.4, 2.9, 3.4], ink: "#1c5cc8", inkW: 3, wob: 1 });
      for (let i = 0; i < 34; i++) { const g = i * 0.71, q = (a * 7 + hash(i)) % 1, R = 340 * (1 - q) + 40; P.line([1.45, 1.18, 1].map((m) => [mx + Math.cos(g) * R * m, my + Math.sin(g) * R * m]), [0, 6 * q + 1, 0], i % 3 ? [1, 2.2, 3] : "#eef6ff", { wob: 0 }); }
    }, sheet);
  }
  if (wide && boom < 0) {
    const w = at(view, [far - 30, 170, 0]), grow = smooth(1.34, 1.82, a), draw_ = smooth(1.83, 1.9, a), R = (40 + 190 * grow) * (1 - 0.72 * draw_) * w.k, k = Math.floor(t * 24);
    F.cels((P) => {
      P.fill(circle(w.x, w.y, R * 2.6, R * 2.6, 24), { col: [0.55, 0.1, 0.8], add: 1, soft: R * 2.2, a1: 0.8 * smooth(1.32, 1.5, a), wob: 0 });
      for (let i = 0; i < 16; i++) { const g = i * 0.3927 + 0.5 * hash(i) + a * 0.8, L = R * (1.4 + 2.6 * hash(i + k)) * grow * (1 - draw_) + R; P.line([[w.x + Math.cos(g) * R * 0.7, w.y + Math.sin(g) * R * 0.7], [w.x + Math.cos(g) * L, w.y + Math.sin(g) * L]], [6 + 8 * grow, 0], i % 3 ? [2.2, 1.0, 2.6] : [2.8, 2.5, 3], { wob: 0 }); }
      // what is round it is pulled in
      for (let i = 0; i < 30; i++) { const g = i * 0.71, q = (a * 4.5 + hash(i)) % 1, D = R + (420 - 400 * q) * w.k; P.line([1.35, 1.14, 1].map((m) => [w.x + Math.cos(g) * D * m, w.y + Math.sin(g) * D * m]), [0, 4 * q + 0.5, 0], i % 2 ? [1.6, 0.8, 2.4] : [2.6, 2.4, 3], { a1: grow, wob: 0 }); }
      // three skins of it, each boiling on its own
      for (const [m, col, seed, ink] of [[1.3, [0.5, 0.12, 1.2], 7, 0], [1.0, [1.7, 0.55, 1.9], 19, 4], [0.72, [2.3, 1.5, 2.5], 31, 0]]) P.fill(Array.from({ length: 34 }, (_, i) => { const g = (i / 34) * 6.283 + seed, q = i % 2 ? 0.82 : 1.0 + 0.34 * hash(i + k + seed); return [w.x + Math.cos(g) * R * m * q, w.y + Math.sin(g) * R * m * q, 1]; }), { col, ink: ink ? "#2a0a58" : undefined, inkW: ink, a1: m > 1 ? 0.75 : 1, wob: 3 });
      P.fill(circle(w.x, w.y, R * 0.5, R * 0.5, 20), { col: [3, 2.8, 3.2], soft: R * 0.2, wob: 0 });
      // hoops of it going round
      for (let j = 0; j < 3; j++) { const e = (a * 2.6 + j / 3) % 1, rr = R * (1.3 + 1.9 * (1 - e)); P.line(Array.from({ length: 25 }, (_, i) => { const g = (i / 24) * 5.2 + j * 2.1 + a * 5; return [w.x + Math.cos(g) * rr, w.y + Math.sin(g) * rr * 0.26]; }), [0, 7 * grow * e, 0], [1.9, 1.1, 2.5], { a1: e * (1 - draw_), wob: 0 }); }
    }, sheet);
  }
  if (wide) {
    for (const [i, p] of [[0, inView(viewAt(WIDE, 2.2), 1040, 140, 1000)], [1, inView(viewAt(WIDE, 2.2), 1160, 236, 1200)]]) {
      const blown = boom > 0 ? outCubic(ramp(0.18, 0.6, boom)) : 0;
      const h = at(view, add(p, [46 * (a - 1.3) - 130 * blown, 6 + 40 * blown * (i ? -1 : 1), 0])), aim = at(view, [far, 200, 0]);
      F.cels((P) => heli(P, { x: h.x, y: h.y, s: Math.max(0.22, Math.min(0.42, (28 * h.k) / 50)), t: t + i, aim: [aim.x, aim.y], beam: 0.5 * (1 - hot), flip: -1 }), sheet);
    }
  }
  F.cels((P) => {
    motes(P, view, t, radius > 20 ? 260 : 110, lips(head, walls, wide));
    if (!wide && a > 0.5) motes(P, view, t, 36, (i) => ({ p: [380 + 1100 * hash(i + 31), 8 + 120 * hash(i + 37) ** 2, (hash(i + 41) - 0.5) * 150], r: 0.25 + 0.8 * hash(i + 43) ** 3, a: 0.85, max: 11 }));
    if (boom > 0.08) motes(P, view, t, 90, (i, T) => {
      const q = T - 15.14; if (q < 0) return null;
      const g = hash(i) * 6.283, v = 420 + 520 * hash(i + 1), up = 300 + 900 * hash(i + 2) ** 2;
      return { p: [far + Math.cos(g) * v * q, 120 + up * q - 420 * q * q, Math.sin(g) * v * q], r: 3 + 7 * hash(i + 3) ** 2, a: 1 - ramp(0.45, 0.75, q), max: 9, draw: (P, x, y, dx, dy, r, a1, j) => { const L = Math.hypot(dx, dy) || 1, k = Math.min(9, 1.5 + L / r); P.line([[x - (dx / L) * r * k, y - (dy / L) * r * k], [x, y], [x + (dx / L) * r, y + (dy / L) * r]], [0, r * 1.2, 0.3], j % 3 ? [2.2, 1.1, 0.6] : [2.4, 2, 2.2], { a1, wob: 0 }); } };
    });
  }, sheet);
  if (boom > 0.06) {
    const o = at(view, [far, 200, 0]);
    F.cels((P) => {
      for (let i = 0; i < 16; i++) {
        const q = boom - 0.06 - 0.22 * hash(i + 90); if (q < 0 || q > 0.62) continue;
        const g = (i / 16) * 6.283 + hash(i + 91), d = 130 * q + 2100 * q * q, u = Math.cos(g), v = Math.sin(g) * 0.62 - 0.12, x = o.x + u * d, y = o.y + v * d + 420 * q * q, R = (8 + 36 * hash(i + 92)) * (0.5 + 5.5 * q), w = i * 1.7 + t * (4 + 7 * hash(i + 93));
        const chunk = Array.from({ length: 6 }, (_, j) => { const h = w + j * 1.047 + 0.6 * hash(i * 7 + j), m = R * (0.5 + 0.8 * hash(i * 5 + j)), c = Math.cos(h) * m * 1.5, n = Math.sin(h) * m * 0.62; return [x + c * u - n * v, y + c * v + n * u, 1]; });
        for (const o2 of [-0.5, 0.5]) P.line([[x - u * R * 3.6 - v * R * o2, y - v * R * 3.6 + u * R * o2], [x - v * R * o2, y + u * R * o2]], [0, R * 0.2], [1.6, 0.45, 0.8], { wob: 0 });
        P.fill(chunk, { col: "#1c0a34", ink: "#05030c", inkW: 4, rim: [2.2, 0.9, 0.5], rimW: 3 + R * 0.14, rimDir: [-u, -v], wob: 1 });
        P.fill([chunk[0], chunk[1], chunk[2], [x, y, 1]], { col: "#7a2470", wob: 0 }); P.fill([chunk[3], chunk[4], [x, y, 1]], { col: "#3c1254", wob: 0 });
        P.line([chunk[0], [x, y], chunk[3]], [1, 3 + R * 0.03, 1], "#05030c", { wob: 2 });
      }
    }, sheet);
  }
  if (boom > 0 && boom < 2 / 24) {
    for (const [dx, dy] of [[-11, 0], [11, -7], [0, -12]]) F.cels((P) => P.with(col.pose, () => figure(flat(P, "#ffffff"), { ...col.body, foam: 0, wet: 0, sheet: 0 })), { ...seal, sx: seal.sx + dx, sy: seal.sy + dy });
    F.cels((P) => P.with(col.pose, () => figure(solid(P), { ...col.body, foam: 0, wet: 0, sheet: 0 })), seal);
    F.cels((P) => { for (const [px, py] of anchors(col.body).eyes) { const [ex, ey] = col.pose(px, py), sx = 640 + seal.sx + seal.zoom * (ex - seal.x), sy = 360 + seal.sy + seal.zoom * (ey - seal.y); P.fill([[sx - 30, sy - 12, 1], [sx + 27, sy + 2, 1], [sx - 6, sy + 11]], { col: "#ffffff", wob: 0 }); } }, sheet);
  }
  if (col.wound || (wide && hot === 0)) F.sky("TC_RAIN", { t, k: 0.4, blend: "add" });
  const speed = wide ? 0 : smooth(0.46, 0.6, a) * (1 - smooth(1.12, 1.2, a));
  if (speed > 0) {
    const v = at(view, [3000, 120, 0]);
    F.sky("SPEED", { t: t * 2, a: "#cfe6ff", aa: 0.2 * speed, b: [clamp(v.x, 200, 1080), clamp(v.y, 100, 620), 0.74, 0], blend: "over" });
  }
  const burstIn = a >= 0.46 - 1e-6 ? Math.exp(-(a - 0.46) * 26) : a >= 0.25 - 1e-6 ? 0.4 * Math.exp(-(a - 0.25) * 30) : 0, slam = smooth(1.12, 1.2, a) * (wide ? 0 : 1), v = at(view, [far, 150, 0]);
  return {
    ...NIGHT,
    zoomBlur: wide ? (boom > 0 ? 0.03 * Math.exp(-boom * 20) : 0) : 0.04 * burstIn + 0.012 * speed + 0.05 * slam,
    zoomAt: [clamp(v.x / 1280, 0.3, 0.75), clamp(1 - v.y / 720, 0.3, 0.7)],
    flash: a >= 0.25 - 1e-6 && a < 0.27 ? 0.1 : boom > 0 && boom < 0.035 ? 0.65 : 0, flashC: boom > 0 ? [1, 0.9, 0.95] : [0.86, 0.96, 1],
  };
}

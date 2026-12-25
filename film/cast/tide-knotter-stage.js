// The crane-dive, 4.1 to 6.9: from high over the harbour a huge star cracks, its halves fall past the lighthouse to the two ends of a
// thirty-metre causeway, the lens drops with the aqua half, backs away before the keeper as it sprints into it, then comes round to
// its side and finds the other one running in from the far end, the sun between them.
// World: y up, metres. The causeway runs along z, the sun stands toward -z, the deck is at y = 1.
import { glsl, NOISE } from "../gl.js";
import { act, burst, clamp, hash, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { at, basis, stand } from "../space.js";
import { HAIR } from "./tide-knotter-partner.js";
import { rear, rearFist } from "./tide-knotter-rear.js";
import * as T from "./tide-knotter.js";

// Nothing is marched: the sea is a plane, the causeway, posts, lamps and lighthouse are boxes, cylinders and balls met exactly.
// uLA, uLB: the two lights (the halves of the star, then the two who take them), uPow their strength, uHalo their glow in the air.
// uFeetA/B: where each stands, w how dark its shadow. uFlat: 1 and 2, the impact frames.
const STAGE = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uLens, uBeam, uFlat, uSplit, uRowR;
uniform vec3 uSun;
uniform vec3 uEye, uRight, uUp, uFwd, uLA, uLB; uniform vec2 uRange, uJolt, uPow, uHalo; uniform vec4 uFeetA, uFeetB;
${NOISE}
const vec3 INK = vec3(.035, .012, .085);
const vec3 AQUA = vec3(.184, .902, .949), PINK = vec3(1., .247, .576);
const float DECK = 1., HALF = 1.9, ROW = 1.72, LIT = 1.87;
const vec3 LH = vec3(-9.5, 0, -8.5);

float gT = 1e9, gInk = 1e9, gId = 0.; int gM = 0; vec3 gN;
void take(float t, int m, float id, vec3 n) { if (t > 0. && t < gT) { gT = t; gM = m; gId = id; gN = n; } }
void boxH(vec3 ro, vec3 rd, vec3 c, vec3 b, int m, float id, float w) {
  vec3 im = 1. / rd, q = im * (ro - c), k = abs(im) * b, t1 = -q - k, t2 = -q + k;
  float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  if (tn <= tf && tn > 0.) { take(tn, m, id, -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz)); return; }
  float tc = dot(c - ro, rd); if (tc < 0.) return;
  k = abs(im) * (b + w * tc); t1 = -q - k; t2 = -q + k;
  tn = max(max(t1.x, t1.y), t1.z); tf = min(min(t2.x, t2.y), t2.z);
  if (tn <= tf && tn > 0.) gInk = min(gInk, tn);
}
void cylH(vec3 ro, vec3 rd, vec2 c, float r, float y0, float y1, int m, float id, float w) {
  vec2 oc = ro.xz - c; float a = dot(rd.xz, rd.xz); if (a < 1e-6) return;
  float b = dot(oc, rd.xz), tm = -b / a; if (tm < 0.) return;
  float d2 = dot(oc, oc) - b * b / a, R = r + w * tm; if (d2 > R * R) return;
  if (d2 < r * r) {
    float t = tm - sqrt((r * r - d2) / a), y = ro.y + rd.y * t;
    if (y > y0 && y < y1) { take(t, m, id, vec3((oc + rd.xz * t) / r, 0).xzy); return; }
    if (y >= y1 && rd.y < 0.) { float tc = (y1 - ro.y) / rd.y; vec2 q = oc + rd.xz * tc; if (dot(q, q) < r * r) { take(tc, m, id, vec3(0, 1, 0)); return; } }
  }
  float y = ro.y + rd.y * tm; if (y > y0 - w * tm && y < y1 + w * tm) gInk = min(gInk, tm);
}
void ballH(vec3 ro, vec3 rd, vec3 c, vec3 r, int m, float id, float w) {
  vec3 oc = (ro - c) / r, d = rd / r; float a = dot(d, d), b = dot(oc, d), h = b * b - a * (dot(oc, oc) - 1.), tm = -b / a;
  if (h > 0.) { float t = (-b - sqrt(h)) / a; take(t, m, id, normalize((oc + d * t) / r)); return; }
  if (tm > 0. && (length(oc + d * tm) - 1.) * min(r.x, min(r.y, r.z)) < w * tm) gInk = min(gInk, tm);
}
bool near(vec3 ro, vec3 rd, vec3 c, vec3 b) {
  vec3 im = 1. / rd, q = im * (ro - c), k = abs(im) * b, t1 = -q - k, t2 = -q + k;
  float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  return tn <= tf && tf > 0.;
}
vec2 lampAt(int i) { return vec2(mod(float(i), 2.) < .5 ? -LIT : LIT, -12.6 + 5.4 * float(i)); }
const vec4 ROCK[6] = vec4[6](vec4(3.9, 7.5, .9, .55), vec4(-3.6, 14., 1.1, .7), vec4(5.2, -7., 1.5, .8), vec4(-3.8, -1.5, .7, .45), vec4(4.3, 18.5, .8, .6), vec4(-5.5, 8., .6, .4));
// a row of posts is met only near where the ray crosses it
void posts(vec3 ro, vec3 rd, float w) {
  for (int k = 0; k < 2; k++) {
    if (k == 1 && uRowR < .5) continue;
    float x0 = k == 0 ? -ROW : ROW, lo = 0., hi = 16.;
    if (abs(rd.x) > 1e-4) {
      float t = (x0 - ro.x) / rd.x; if (t < 0.) continue;
      float R = .16 + w * t, z = ro.z + rd.z * t, reach = R * length(rd.xz) / abs(rd.x), y = ro.y + rd.y * t, dy = R * abs(rd.y / rd.x);
      if (y - dy > DECK + 1. + w * t || y + dy < DECK - .1) continue;
      lo = max(lo, ceil((z - reach + 14.4) / 1.8)); hi = min(hi, floor((z + reach + 14.4) / 1.8));
    } else if (abs(ro.x - x0) > .2) continue;
    for (float i = lo; i <= hi; i++) {
      vec2 c = vec2(x0, -14.4 + 1.8 * i);
      cylH(ro, rd, c, .085, DECK, DECK + .74, 2, i, w);
      ballH(ro, rd, vec3(c.x, DECK + .77, c.y), vec3(.13, .11, .13), 2, i, w);
    }
  }
}
// a crag: a stone cut by flat planes, so it has faces for the light to take
void rockH(vec3 ro, vec3 rd, vec3 c, vec3 r, float id, float w) {
  vec3 oc = ro - c; float mid = -dot(oc, rd), R = max(r.x, max(r.y, r.z)) * 1.6;
  if (dot(oc, oc) - mid * mid > R * R || mid < -R) return;
  float tn = -1e9, tf = 1e9, gn = -1e9, gf = 1e9, grow = w * max(mid, 0.); vec3 nn = vec3(0, 1, 0);
  for (int i = 0; i < 11; i++) {
    float f = float(i);
    vec3 n = i == 0 ? vec3(0, 1, 0) : normalize(vec3(sin(f * 2.4 + id * 1.7), (hash(vec2(f, id)) - .2) * 1.3, cos(f * 2.4 + id * 1.7)));
    float num = length(n * r) * (.74 + .3 * hash(vec2(id, f + 3.))) - dot(oc, n), den = dot(rd, n);
    if (abs(den) < 1e-5) { if (num < 0.) return; continue; }
    float t = num / den, g = (num + grow) / den;
    if (den < 0.) { if (t > tn) { tn = t; nn = n; } gn = max(gn, g); } else { tf = min(tf, t); gf = min(gf, g); }
  }
  if (tn <= tf && tn > 0.) take(tn, 6, id, nn);
  else if (gn <= gf && gn > 0.) gInk = min(gInk, gn);
}

void world(vec3 ro, vec3 rd, float w) {
  boxH(ro, rd, vec3(0, .2, 0), vec3(HALF, .8, 15.), 1, 0., w);
  for (int i = 0; i < 2; i++) { vec2 c = vec2(0, i == 0 ? -17. : 17.); cylH(ro, rd, c, 2.8, -.4, DECK, 1, 1. + float(i), w); }
  if (near(ro, rd, vec3(0, 2.8, 0), vec3(2.6, 2.2, 15.5))) {
    posts(ro, rd, w);
    for (int i = 0; i < 5; i++) {
      vec2 c = lampAt(i); float s = sign(c.x);
      if (s > 0. && uRowR < .5) continue;
      vec3 om = vec3(c.x - s * .3, DECK + 1.75, c.y) - ro; float am = dot(om, rd);
      if (dot(om, om) - am * am > 4.5 + w * w * am * am) continue;
      cylH(ro, rd, c, .2, DECK, DECK + .34, 2, 40., w);
      cylH(ro, rd, c, .06, DECK, DECK + 3.3, 2, 40., w);
      boxH(ro, rd, vec3(c.x - s * .28, DECK + 3.24, c.y), vec3(.34, .035, .035), 2, 41., w);
      boxH(ro, rd, vec3(c.x - s * .55, DECK + 2.86, c.y), vec3(.15, .21, .15), 4, float(i), w);
      boxH(ro, rd, vec3(c.x - s * .55, DECK + 3.11, c.y), vec3(.24, .045, .24), 2, 42., w);
      ballH(ro, rd, vec3(c.x, DECK + 3.36, c.y), vec3(.1), 2, 43., w);
    }
  }
  if (uRowR > .5 && near(ro, rd, LH + vec3(0, 7, 0), vec3(4.2, 7.6, 4.2))) {
    rockH(ro, rd, LH, vec3(3.8, 1.6, 3.3), 9., w);
    cylH(ro, rd, LH.xz, 1.35, .8, 4.2, 7, 0., w);
    cylH(ro, rd, LH.xz, 1.15, 4.2, 7.4, 7, 1., w);
    cylH(ro, rd, LH.xz, .98, 7.4, 10.2, 7, 2., w);
    cylH(ro, rd, LH.xz, 1.4, 10.2, 10.55, 9, 0., w);
    cylH(ro, rd, LH.xz, .72, 10.55, 11.9, 8, 0., w);
    ballH(ro, rd, LH + vec3(0, 11.9, 0), vec3(1., .75, 1.), 9, 1., w);
    cylH(ro, rd, LH.xz, .07, 12.4, 13.6, 9, 2., w);
  }
  for (int i = 0; i < 6; i++) rockH(ro, rd, vec3(ROCK[i].x, 0, ROCK[i].y), vec3(ROCK[i].z, ROCK[i].w, ROCK[i].z * .8), float(i), w);
}
// is the way from p to the light open: the posts and lamp poles throw the shadows that swing
float throws(vec3 p, vec3 d, vec2 c, float top, float r) {
  vec2 oc = c - p.xz; float u = dot(oc, d.xz) / max(dot(d.xz, d.xz), 1e-4);
  if (u <= 0. || u >= 1.) return 0.;
  vec2 q = oc - d.xz * u;
  return dot(q, q) < r * r && p.y + d.y * u < top ? 1. : 0.;
}
float open(vec3 p, vec3 L) {
  vec3 d = L - p;
  for (int k = 0; k < 2; k++) {
    float x0 = k == 0 ? -ROW : ROW, u = (x0 - p.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x);
    if (u <= 0. || u >= 1.) continue;
    float i = clamp(floor((p.z + d.z * u + 14.4) / 1.8 + .5), 0., 16.);
    if (throws(p, d, vec2(x0, -14.4 + 1.8 * i), DECK + .86, .12) > 0.) return 0.;
  }
  for (int i = 0; i < 6; i++) if (throws(p, d, lampAt(i), DECK + 3.3, .09) > 0.) return 0.;
  return 1.;
}

// ---- the dusk all the way round: q = (bearing from the sun, height), radians ---------------------------------------------------------
float puff(vec2 q, float x, float y, float rx, float ry) { return 1. - length(vec2((mod(q.x - x + 3.14159, 6.28319) - 3.14159) / rx, (q.y - y) / ry)); }
float heads(vec2 q) {
  float d = -1.;
  d = max(d, puff(q, -.72, .02, .36, .085)); d = max(d, puff(q, -.72, .11, .17, .11)); d = max(d, puff(q, -.6, .19, .11, .085));
  d = max(d, puff(q, -.7, .26, .13, .09)); d = max(d, puff(q, -.61, .34, .08, .056)); d = max(d, puff(q, -.44, .04, .16, .06));
  d = max(d, puff(q, .66, .03, .35, .09)); d = max(d, puff(q, .7, .15, .17, .12)); d = max(d, puff(q, .56, .1, .13, .09));
  d = max(d, puff(q, .62, .28, .12, .09)); d = max(d, puff(q, .74, .37, .12, .07)); d = max(d, puff(q, .38, .02, .2, .05));
  d = max(d, puff(q, -1.45, .09, .3, .17)); d = max(d, puff(q, -1.33, .26, .15, .12)); d = max(d, puff(q, 1.55, .1, .3, .2));
  d = max(d, puff(q, 1.68, .3, .16, .12)); d = max(d, puff(q, 2.45, .07, .4, .17)); d = max(d, puff(q, -2.45, .06, .4, .18));
  d = max(d, puff(q, -2.62, .24, .2, .15)); d = max(d, puff(q, -2.5, .4, .12, .1)); d = max(d, puff(q, 2.66, .2, .18, .13));
  d = max(d, puff(q, 3.1, .03, .5, .07)); d = max(d, puff(q, -2.02, .05, .35, .1)); d = max(d, puff(q, 2.1, .05, .3, .09));
  return d;
}
float wrap5(vec2 q, vec2 k, vec2 off) { return mix(fbm(q * k + off), fbm(vec2(q.x - sign(q.x) * 6.28319, q.y) * k + off), .5 * smoothstep(2.4, 3.14159, abs(q.x))); }
float wrap9(vec2 q, vec2 k, vec2 off) { return mix(fbm9(q * k + off), fbm9(vec2(q.x - sign(q.x) * 6.28319, q.y) * k + off), .5 * smoothstep(2.4, 3.14159, abs(q.x))); }
vec2 bearing(vec3 d) { return vec2(mod(atan(d.x, -d.z) - atan(uSun.x, -uSun.z) + 3.14159, 6.28319) - 3.14159, asin(clamp(d.y, -1., 1.))); }
vec3 skyBase(vec3 d, vec2 q) {
  float y = q.y * 1.65 + .015, away = smoothstep(.7, 2.5, abs(q.x));
  vec3 c = mix(vec3(1.25, .8, .3), vec3(1., .34, .42), smoothstep(.02, .2, y));
  c = mix(c, vec3(.68, .08, .52), smoothstep(.14, .4, y)); c = mix(c, vec3(.24, .05, .42), smoothstep(.38, .68, y)); c = mix(c, vec3(.035, .025, .18), smoothstep(.64, 1.05, y));
  // the side away from the sun is night already: the quiet backdrop
  c = mix(c, mix(vec3(.36, .07, .36), vec3(.025, .018, .13), smoothstep(.0, .42, y)), away);
  float sd = acos(clamp(dot(d, uSun), -1., 1.)), sa = atan(q.y - .085, q.x);
  c += vec3(1., .62, .25) * (.55 * exp(-sd / .13) + .2 * smoothstep(.55, .75, noise(vec2(sa * 16., uT * .4))) * exp(-sd / .45));
  return mix(c, vec3(1.75, 1.45, .82), smoothstep(.052, .049, sd));
}
vec3 skyCol(vec3 d) {
  vec2 q = bearing(d);
  vec3 c = skyBase(d, q);
  float y = q.y * 1.65, sd = acos(clamp(dot(d, uSun), -1., 1.)), away = smoothstep(.7, 2.5, abs(q.x));
  if (y > .1) {
    float wr = .5 * smoothstep(2.4, 3.14159, abs(q.x)), qx = q.x - sign(q.x) * 6.28319;
    vec2 s = vec2(q.x * 3. + uT * .014, q.y * 17. + q.x * 2.3), s1 = vec2(qx * 3. + uT * .014, q.y * 17. + qx * 2.3);
    float st = fbm9(s + vec2(fbm(s * 2.), fbm(s * 2. + 3.)));
    if (wr > 0.) st = mix(st, fbm9(s1 + vec2(fbm(s1 * 2.), fbm(s1 * 2. + 3.))), wr);
    c = mix(c, mix(vec3(1., .26, .56), vec3(.22, .05, .36), away), smoothstep(.56, .6, st) * smoothstep(.14, .42, y) * .75);
    c = mix(c, mix(vec3(1.3, .72, .32), vec3(.42, .08, .46), away), smoothstep(.66, .69, st) * smoothstep(.14, .42, y));
    vec2 g = floor(q * 90.); c += step(.965, hash(g)) * smoothstep(.45, .8, y + away * .25) * smoothstep(.0028, .0004, length(q - (g + .5) / 90.)) * 1.5;
  }
  if (heads(q) > -.62 && q.y > -.02) {
    vec2 warp = .08 * (vec2(wrap5(q, vec2(11.), vec2(uT * .02)), wrap5(q, vec2(11.), vec2(9. - uT * .015))) - .5);
    float rag = (wrap9(q + warp, vec2(21.), vec2(0)) - .5) * .85 + (wrap5(q + warp, vec2(60.), vec2(0)) - .5) * .09;
    float t = heads(q + warp) + rag;
    if (t > -.02) {
      vec2 L = normalize(vec2(-q.x, .14 - q.y));
      float nr = heads(q + warp + L * .03) + rag * .6, edge = heads(q + warp + L * .009) + rag;
      vec3 body = mix(vec3(.17, .035, .34), vec3(.42, .06, .46), smoothstep(.0, .3, y));
      body = mix(body, vec3(.3, .05, .42), smoothstep(.5, .54, wrap5(q, vec2(16.), vec2(4.))));
      vec3 litc = mix(vec3(1.25, .52, .36), vec3(.95, .2, .52), smoothstep(.1, .62, y));
      body = mix(body, vec3(.075, .022, .2), away); litc = mix(litc, vec3(.34, .07, .42), away);
      vec3 cl = mix(body, litc, smoothstep(.2, .14, nr));
      cl = mix(cl, mix(vec3(1.6, 1.05, .48), vec3(.8, .22, .62), away), smoothstep(.05, .0, edge) * (.45 + .6 * exp(-sd / .7) + away * .4));
      c = mix(c, cl, smoothstep(-.012, .006, t));
    }
  }
  if (abs(q.y - .03) < .065) {
    float bank = wrap5(q, vec2(6., 50.), vec2(-uT * .02, 0.));
    c = mix(c, mix(vec3(.36, .07, .38), vec3(.1, .025, .24), away), smoothstep(.5, .53, bank) * smoothstep(.062, .03, abs(q.y - .03)));
  }
  float a = q.x, e = q.y;
  if (e < .13 && e > -.01) {
    float land = .034 * smoothstep(.24, .46, a) * smoothstep(.98, .66, a) + .005 * noise(vec2(a * 60., 1.));
    float n = a * 75., cell = floor(n), h = hash(vec2(cell, 3.)), house = land + .006 + .013 * h, roof = house + .008 * (1. - abs(fract(n) - .5) * 2.);
    float town = step(.28, a) * step(a, .92);
    float spire = step(abs(a - .5), .011 * clamp((.125 - e) / .05, 0., 1.));
    if (e < mix(land, roof, town) || spire > 0. && e > 0.) {
      c = vec3(.155, .045, .26);
      c = mix(c, vec3(1., .4, .5), step(mix(land, roof, town) - .0035, e) * (1. - spire));
      vec2 w = vec2(n * 2., e * 210.);
      if (town > 0. && e < house && hash(floor(w)) > .9 && all(lessThan(abs(fract(w) - .5), vec2(.22, .3)))) c = vec3(2., 1.25, .45);
    }
    float i = clamp(floor((a + 2.7) / .66 + .5), 0., 8.), x = -2.7 + .66 * i + .2 * hash(vec2(i, 5)), s2 = .6 + .8 * hash(vec2(i, 8));
    vec2 b = vec2(a - x, e - .004) / s2;
    if (abs(b.x) < .026 - max(0., -b.y) && abs(b.y) < .006 || abs(b.x) < .0012 && b.y > 0. && b.y < .062 || b.y > .01 && b.y < .056 && b.x > 0. && b.x < (.056 - b.y) * .45) c = vec3(.12, .03, .22);
  }
  return c;
}
// a star's own light on the water: a wash in broken bands under it, and a long torn streak where it mirrors
vec3 onWater(vec3 c, vec3 p, vec3 r, vec3 L, vec3 col, float pw, float n) {
  if (pw <= 0.) return c;
  vec3 d = L - p; float hd = length(d.xz);
  float dAz = acos(clamp(dot(normalize(r.xz), d.xz / max(hd, .01)), -1., 1.)), dEl = r.y - normalize(d).y;
  float wash = pw * exp(-hd / (9.5 + .3 * L.y)), band = wash + (n - .5) * 1.15;
  c = mix(c, col * .42, step(.3, band) * .76);
  c = mix(c, col * .72, step(.72, band) * .8);
  float s = exp(-dAz * dAz / .009) * exp(-dEl * dEl / .12) * min(pw, 1.6);
  return mix(c, col * 1.35 + .25, step(.5, s * (.25 + 1.5 * n)));
}
vec3 seaCol(vec3 rd, float tp, float w) {
  vec3 p = uEye + rd * tp;
  float down = -rd.y, fine = exp(-tp * .02);
  vec2 wv = vec2(p.x * .62 + uT * .25, p.z * 1.15 + uT * .9);
  float n = fbm(wv), n2 = fbm(wv * vec2(2.1, 2.3) + vec2(uT * .4, 3.));
  vec3 nr = normalize(vec3((noise(wv * 2. + vec2(.18, 0)) - noise(wv * 2.)) * .9 * fine, 1., (noise(wv * 2. + vec2(0, .18)) - noise(wv * 2.)) * .9 * fine));
  vec3 r = reflect(rd, nr); r.y = abs(r.y) + .01; r = normalize(r);
  vec3 c = mix(vec3(.34, .05, .38), vec3(.036, .016, .15), smoothstep(.0, .26, down));
  c = mix(c, vec3(.018, .01, .09), smoothstep(.5, .45, n) * smoothstep(90., 6., tp));
  c = mix(c, vec3(.9, .2, .52), smoothstep(.62, .65, n) * smoothstep(.3, .02, down));
  c = mix(c, vec3(.16, .04, .34), smoothstep(.56, .6, n2) * smoothstep(.02, .3, down));
  vec2 q = bearing(r);
  c = mix(c, skyBase(r, q) * vec3(.8, .62, .85), smoothstep(.5, .53, n2 + .18 * smoothstep(.22, .02, down)) * mix(.14, .5, smoothstep(.22, .0, down)));
  float path = exp(-abs(q.x + .1 * (n - .5)) / (.07 + .18 * down));
  c = mix(c, vec3(1.45, .86, .34), smoothstep(.52, .56, n2) * smoothstep(.16, .5, path));
  c += vec3(1., .5, .3) * path * exp(-down / .05) * .45;
  if (uSplit > 0.) {
    float side = step(0., p.x + 3. * (noise(p.xz * vec2(.35, .12) + uT * .3) - .5));
    vec3 tint = mix(vec3(.9, .1, .46), vec3(.03, .56, .72), side);
    float stroke = noise(vec2(p.x * .22 + uT * .2, p.z * .9 + uT * .8)) + .35 * noise(vec2(p.x * .9, p.z * 2.6 + uT));
    float k = uSplit * smoothstep(1.7, 4.5, abs(p.x) + .04 * tp);
    c = mix(c, tint * .5, k * .6);
    c = mix(c, tint, k * step(.74, stroke) * .9);
    c = mix(c, tint * 1.5 + .25, k * step(.99, stroke) * smoothstep(140., 20., tp));
  }
  c = onWater(c, p, r, uLA, AQUA, uPow.x, n2);
  c = onWater(c, p, r, uLB, PINK, uPow.y, n2);
  if (tp < 90.) {
    vec2 d2 = abs(p.xz) - vec2(HALF, 15.); float f = length(max(d2, 0.)) + min(max(d2.x, d2.y), 0.);
    f = min(f, min(length(p.xz - vec2(0, 17)), length(p.xz - vec2(0, -17))) - 2.8);
    f = min(f, length((p.xz - LH.xz) / vec2(1., .88)) - 3.8);
    for (int i = 0; i < 6; i++) f = min(f, length((p.xz - ROCK[i].xy) / vec2(1., .8)) - ROCK[i].z);
    float lap = .07 * sin(p.x * 3. + p.z * 2. + uT * 3.1) + .24 * (n2 - .5), lw = max(.07, w * tp * 1.2);
    c = mix(c, vec3(1.3, .85, .9), step(abs(f - .14 - lap), lw) * .95);
    c = mix(c, vec3(.85, .26, .66), step(abs(f - .55 - 2. * lap), lw * .7) * .8);
    c = mix(c, c * .45, step(f, .1 + lap));
  }
  return mix(mix(vec3(.62, .14, .4), vec3(.14, .04, .24), smoothstep(.7, 2.5, abs(q.x))), c, exp(-tp * .0045));
}

// hard tones from a star's light on a surface
vec3 cel(vec3 c, vec3 p, vec3 n, vec3 L, vec3 col, float pw, bool cast_) {
  if (pw <= 0.) return c;
  vec3 d = L - p; float r2 = dot(d, d), k = pw * max(dot(n, d * inversesqrt(r2)), 0.) * 34. / (24. + r2);
  if (k < .07) return c;
  if (cast_ && open(p, L) < .5) return c * .5;
  return mix(c, col * (.55 + .5 * dot(c, vec3(1.2))), step(.07, k) * .2 + step(.3, k) * .24 + step(.9, k) * .26);
}
vec3 surface(vec3 p, vec3 n, vec3 rd, float t, float w) {
  float px = w * t * .45, sunny = step(.35, dot(n, vec3(-.3, .45, -.84)));
  vec3 c;
  if (gM == 1) {
    if (n.y > .5) {
      bool end_ = abs(p.z) > 15.;
      vec2 g = end_ ? vec2(atan(p.x, p.z - sign(p.z) * 17.) * 2.2, length(p.xz - vec2(0, sign(p.z) * 17.))) : p.xz;
      float row = floor(g.y / 1.15), off = mod(row, 2.) * .6, idn = floor((g.x + off) / 1.25);
      float j = hash(vec2(row, idn));
      c = j < .33 ? vec3(.21, .052, .28) : j < .66 ? vec3(.27, .07, .31) : vec3(.16, .04, .25);
      vec2 f = vec2(fract((g.x + off) / 1.25) * 1.25, fract(g.y / 1.15) * 1.15);
      if (f.y < .12) c = mix(c, vec3(.62, .2, .46), .8);
      if (f.x < .07) c = c * .7;
      c *= .86 + .28 * noise(p.xz * vec2(2.5, 11.));
      if (min(f.x, f.y) < max(.022, px * 1.1)) c = INK;
      float edge = end_ ? 2.8 - g.y : HALF - abs(p.x);
      if (edge < .34) {
        c = fract(p.z / .95) < max(.04, px) / .95 ? INK : vec3(.46, .13, .42) * (.9 + .2 * hash(vec2(floor(p.z / .95), 5.)));
        if (edge < .075) c = vec3(1.25, .62, .46);
        if (abs(edge - .34) < max(.025, px)) c = INK;
      }
      // wet patches: they give back the sky and the two stars
      float wet = smoothstep(.55, .57, fbm(p.xz * vec2(.9, .55) + 7.));
      vec3 r = vec3(rd.x, -rd.y, rd.z);
      r = normalize(r + vec3(noise(p.xz * 7.) - .5, 0, noise(p.xz * 7. + 4.) - .5) * .07);
      vec3 m = skyBase(r, bearing(r));
      float fr = .25 + .75 * pow(1. - clamp(r.y, 0., 1.), 5.);
      c = mix(c, m * vec3(.75, .6, .9), wet * fr);
      vec3 ga = onWater(c, p, r, uLA, AQUA, uPow.x * .5, noise(p.xz * vec2(3., 9.)));
      c = mix(c, onWater(ga, p, r, uLB, PINK, uPow.y * .5, noise(p.xz * vec2(3., 9.) + 3.)), .3 + .7 * wet);
    } else {
      float u = abs(n.x) > abs(n.z) ? p.z : p.x, row = floor((DECK - p.y) / .3), off = mod(row, 2.) * .45, j = hash(vec2(row, floor((u + off) / .9)));
      c = j < .33 ? vec3(.14, .035, .22) : j < .66 ? vec3(.19, .05, .25) : vec3(.11, .025, .19);
      vec2 f = vec2(fract((u + off) / .9) * .9, fract((DECK - p.y) / .3) * .3);
      if (f.y < .05) c += vec3(.14, .04, .1);
      if (min(f.x, f.y) < max(.018, px)) c = INK;
      c *= 1. + .5 * sunny;
      if (DECK - p.y < .09) c = vec3(1.1, .5, .46);
      c = mix(c, vec3(.04, .02, .1), step(noise(vec2(u * 7., p.y * 1.3)), .34) * step(p.y, .55));
    }
    for (int i = 0; i < 2; i++) {
      vec4 F = i == 0 ? uFeetA : uFeetB;
      if (F.w > 0. && n.y > .5 && length((p.xz - F.xz) / vec2(.6, .42)) < 1.) c = mix(c, vec3(.02, .005, .07), F.w);
    }
  } else if (gM == 2) {
    float side = dot(n.xz, vec2(-.55, -.83)), round_ = atan(n.x, n.z), h = p.y - DECK;
    c = vec3(.11, .03, .19);
    if (side > .35) c = vec3(.25, .075, .27);
    if (side > .92) c = vec3(.72, .3, .36);
    else if (side < -.75) c = vec3(.34, .08, .44);
    c *= 1. - .42 * step(.6, noise(vec2(round_ * 6. + gId * 3.1, p.y * 2.4)));
    if (n.y > .6) c = fract(length(p.xz - vec2(sign(p.x) * ROW, -14.4 + 1.8 * gId)) * 26.) < .3 ? vec3(.16, .04, .24) : vec3(.5, .2, .4);
    if (gId < 17. && h > .44 && h < .6) {
      c = mix(vec3(.3, .12, .28), vec3(.66, .38, .36), step(.3, side)) * (fract(h * 24. + round_ * 1.6) < .28 ? .45 : 1.);
      if (min(h - .44, .6 - h) < max(.008, px)) c = INK;
    }
  } else if (gM == 4) {
    vec2 i = lampAt(int(gId));
    float bar = max(step(abs(abs(p.x - i.x + sign(i.x) * .55) - .14), .018 + px), step(abs(abs(p.z - i.y) - .14), .018 + px));
    return abs(n.y) > .5 || bar > 1.5 || abs(p.y - DECK - 2.86) > .19 ? INK : mix(vec3(2.3, 1.6, .7), INK, step(abs(n.x) > .5 ? abs(p.z - i.y) : abs(p.x - i.x + sign(i.x) * .55), .014 + px * .5));
  } else if (gM == 6) {
    float side = dot(n, vec3(-.45, .55, -.7)) + .16 * (noise(p.xz * 3. + p.y * 5.) - .5);
    c = side > .55 ? vec3(.56, .17, .42) : side > .05 ? vec3(.2, .05, .29) : vec3(.085, .022, .17);
    if (noise(vec2(p.x + p.z, p.y * 4.) * 2.2) > .66) c *= .66;
    if (p.y < .22) c = vec3(.035, .015, .09);
  } else if (gM == 7) {
    float band = mod(floor((p.y - 1.) / 1.55), 2.), side = dot(n.xz, vec2(-.6, -.8)) + .12 * (noise(vec2(p.y * 7., atan(n.x, n.z) * 3.)) - .5);
    c = band < .5 ? vec3(.84, .5, .62) : vec3(.6, .09, .32);
    if (side < .1) c *= vec3(.42, .3, .72);
    if (side < -.62) c = band < .5 ? vec3(.5, .16, .48) : vec3(.3, .05, .3);
    if (abs(fract((p.y - 1.) / 1.55) - .02) < max(.02, px / 1.55)) c = INK;
    vec2 win = vec2(atan(n.x, n.z) - 2.1, mod(p.y, 3.2) - 1.5);
    if (abs(win.x) < .13 && abs(win.y) < .26) c = vec3(2., 1.25, .45);
  } else if (gM == 8) {
    float a = atan(n.x, n.z);
    c = fract(a * 1.6) < .09 || abs(p.y - 11.2) < .04 ? INK : vec3(2.2, 1.7, .8);
  } else {
    c = vec3(.085, .016, .16);
    if (sunny > .5) c = vec3(.9, .36, .4);
  }
  c = cel(c, p, n, uLA, AQUA, uPow.x, gM == 1 && n.y > .5);
  c = cel(c, p, n, uLB, PINK, uPow.y, gM == 1 && n.y > .5);
  vec2 q = bearing(normalize(vec3(rd.x, 0, rd.z)));
  return mix(mix(vec3(.62, .14, .4), vec3(.14, .04, .24), smoothstep(.7, 2.5, abs(q.x))), c, exp(-t * .0045));
}
// the lighthouse's beam hanging in the air
vec3 beam(vec3 rd, float tmax) {
  vec3 a = LH + vec3(0, 11.2, 0), sum = vec3(0);
  for (int i = 0; i < 2; i++) {
    float an = uBeam + float(i) * 3.14159;
    vec3 u = vec3(cos(an), -.04, sin(an)), w0 = uEye - a;
    float b = dot(rd, u), d = dot(rd, w0), e = dot(u, w0), den = max(1. - b * b, 1e-4);
    float s = clamp((e - b * d) / den, 0., 34.), t = max(dot(a + u * s - uEye, rd), 0.);
    if (t > tmax) continue;
    float r = length(uEye + rd * t - a - u * s), wide = .25 + s * .075;
    sum += vec3(1.3, .9, .52) * (step(r, wide) * .14 + step(r, wide * .4) * .14) * (1. - s / 34.);
  }
  return sum;
}
vec3 halo(vec3 rd, float tmax, vec3 L, vec3 col, float k) {
  if (k <= 0.) return vec3(0);
  float t = max(dot(L - uEye, rd), 0.);
  if (t > tmax + 1.) return vec3(0);
  float d = length(uEye + rd * t - L);
  return col * k * (.55 * exp(-d / .9) + .22 * exp(-d / 3.4));
}
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.);
  float w = 2.3 / (360. * uLens), tFar = uRange.y / dot(rd, uFwd);
  world(uEye, rd, w);
  float tSea = rd.y < -1e-5 ? -uEye.y / rd.y : 1e9, t = min(gT, tSea);
  bool ink = gInk < t - .04, partial = uRange.y < 1e4;
  if (partial && (ink ? gInk : t) > tFar) discard;
  if (uFlat > 0.) {
    vec3 bg = uFlat < 1.5 ? vec3(1) : INK, fg = uFlat < 1.5 ? INK : vec3(1);
    o = vec4(ink || gT < tSea ? fg : bg, 1); return;
  }
  vec3 c = vec3(0);
  if (ink) c = mix(INK, vec3(.34, .08, .3), 1. - exp(-gInk * .012));
  else if (gT < tSea) c = surface(uEye + rd * gT, gN, rd, gT, w);
  else if (tSea < 1e8) c = seaCol(rd, tSea, w);
  else c = skyCol(rd);
  if (!partial) {
    c += beam(rd, t);
    c += halo(rd, t, uLA, AQUA, uHalo.x) + halo(rd, t, uLB, PINK, uHalo.y);
  }
  o = vec4(c, 1);
}`;

export const load = (F) => { F.stage = F.g.pass(STAGE); };
function render(F, v, U, far = 1e4) {
  const { f, r, u, lens } = basis(v);
  F.g.draw(F.stage, F.paint, { ...U, uEye: v.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uRange: [0.05, far], uJolt: F.jolt }, far < 1e4 ? "over" : null);
}

// ---- the time of it -------------------------------------------------------------------------------------------------------------------
export const FROM = 4.1, TO = 6.9;
const CRACK = 104 / 24, PINK_HIT = 115 / 24, HIT = 122 / 24, SPRING = 125 / 24, SWAP = 149 / 24, DECK = 1;
const AQ = [0.184, 0.902, 0.949], PK = [1, 0.247, 0.576];
const INK = "#1a1020", TAU = 6.28319;
const frames = (t, t0, n) => { const f = Math.round(t * 24) - Math.round(t0 * 24); return f >= 0 && f < n; };
const wrap1 = (x) => ((x % 1) + 1) % 1;
// monotone-ish Hermite through rows [t, ...values]
function spline(rows, t) {
  let i = 0;
  while (i < rows.length - 2 && t >= rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  const slope = (j, n) => {
    if (j === 0 || j === rows.length - 1) { const [p, q] = j ? [rows[j - 1], rows[j]] : [rows[0], rows[1]]; return ((q[n] - p[n]) / (q[0] - p[0])) * 0.5; }
    const l = (rows[j][n] - rows[j - 1][n]) / (rows[j][0] - rows[j - 1][0]), r = (rows[j + 1][n] - rows[j][n]) / (rows[j + 1][0] - rows[j][0]);
    return l * r <= 0 ? 0 : (2 * l * r) / (l + r);
  };
  return a.slice(1).map((_, k) => { const n = k + 1; return (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * h * slope(i, n) + (3 * u2 - 2 * u3) * b[n] + (u3 - u2) * h * slope(i + 1, n); });
}
const heroZ = (t) => spline([[4.1, 12.5], [SPRING, 12.5], [5.45, 11], [6, 5.8], [6.4, 2.5], [6.95, 0.7]], t)[0];
const partnerZ = (t) => spline([[4.1, -13], [5.4, -13], [5.9, -8], [6.25, -2.4], [6.45, -1.65], [6.95, -1.25]], t)[0];
const HX = 0.15, PX = 1.3; // the lanes they start in

// the lens: t, eye, bearing (degrees from +z toward +x), pitch, bank, fov. Behind the keeper, up to see the sea take both colours, down again
const CRANE = [
  [4.1, 1.35, 1.95, 15.7, 181.5, 12.5, -0.035, 64],
  [CRACK, 1.5, 2.15, 16.05, 182, 13.5, -0.02, 62],
  [4.62, 2.2, 3.1, 16.9, 183.5, 2.5, 0.035, 64],
  [4.86, 1.9, 2.8, 16.4, 182.5, 3.5, 0.05, 62],
  [HIT, 1.3, 2.3, 16, 181, 5.5, 0.02, 58],
];
// after the hit, riding with the keeper (z counts from it): in front at knee height, then round it to the side as the other arrives
const RIDE = [
  [HIT, -0.3, 1.4, -3, 3, 10.5, -0.09, 64],
  [5.45, -0.45, 1.3, -2.75, 5, 13.5, -0.05, 61],
  [5.85, -0.3, 1.36, -2.34, 1, 17.5, 0.05, 60],
  [6.02, -0.55, 1.5, -2.45, -2, 17, 0.02, 62],
  [6.2, 1.9, 1.72, -2.4, -55, 9, -0.07, 66],
  [6.36, 3.6, 1.85, -1.9, -87, 4, 0.03, 60],
  [6.95, 3.4, 1.8, -1.05, -91, 2, 0.015, 48],
];
export function view(t) {
  const riding = t >= HIT - 1e-4;
  let [x, y, z, yaw, pitch, roll, fov] = spline(riding ? RIDE : CRANE, t);
  if (riding) z += heroZ(t);
  const a = (yaw * Math.PI) / 180, b = (pitch * Math.PI) / 180;
  return { eye: [x, y, z], to: [x + Math.sin(a) * Math.cos(b), y + Math.sin(b), z + Math.cos(a) * Math.cos(b)], roll, fov, yaw };
}
// the sun: behind the keeper's shoulders at the start, then round between the two of them as the lens comes to their side
function sunAt(t) {
  const a = (mix(203, 268, smooth(5.9, 6.35, t)) * Math.PI) / 180, e = 0.0841, c = Math.sqrt(1 - e * e);
  return [Math.sin(a) * c, e, Math.cos(a) * c];
}

// ---- the star, and its two halves falling -------------------------------------------------------------------------------------------
const STAR = [0, 17, -12];
const bez = (a, b, c) => (u) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * b[i] + u * u * c[i]);
const FALL = [
  { path: bez([2.6, 17, -12], [9, 11, 0], [HX, DECK + 1.3, 12.5]), hit: HIT, col: AQ, side: 1 },
  { path: bez([-2.6, 17, -12], [-13, 18, -20], [PX, DECK + 1.2, -13]), hit: PINK_HIT, col: PK, side: -1 },
];
const along = (t, hit) => (t < 4.54 ? 0.2 * outCubic(ramp(CRACK, 4.54, t)) : 0.2 + 0.8 * ramp(4.54, hit, t) ** 1.6);
const disc = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * TAU), y + ry * Math.sin((i / n) * TAU)]);
const CRACKLINE = [[0, -1.3], [0.06, -1], [0.12, -0.74], [0, -0.62], [-0.11, -0.4], [-0.01, -0.31], [0.09, -0.1], [-0.07, 0.04], [-0.09, 0.25], [0.05, 0.31], [0.11, 0.52], [-0.02, 0.66], [-0.07, 0.84], [0.04, 1.02], [0, 1.3]].map(([x, y]) => [x, y, 1]);
// the star: a sun of its own, hung over the harbour, torn light all round it, and the crack that runs down it
function wholeStar(P, v, t) {
  const a = at(v, STAR), d = twos(t), tense = ramp(4.16, CRACK, t), R = a.k * 11.5 * (1 + 0.035 * Math.sin(t * 19) + 0.09 * tense);
  const x = a.x + 9 * tense * (hash(Math.floor(t * 24)) * 2 - 1), y = a.y + 9 * tense * (hash(Math.floor(t * 24) + 7) * 2 - 1);
  P.fill(disc(x, y, R * 1.25, R * 1.25, 28), { col: [1.3, 0.34, 0.72], add: 0.85, soft: R * 0.9, a1: 0.5, wob: 0 });
  for (let i = 0; i < 46; i++) {
    const an = (i / 46) * TAU + d * 0.22 + 0.09 * hash(i), len = R * (1.05 + 0.85 * hash(i + 3) ** 2 + 0.16 * hash(i + Math.floor(d * 12))), w = 0.035 + 0.05 * hash(i + 9);
    const p = (ang, r) => [x + Math.cos(ang) * r, y + Math.sin(ang) * r, 1];
    P.fill([p(an - w, R * 0.7), p(an + 0.02, len), p(an + w, R * 0.7)], { col: i % 3 === 0 ? [2.3, 1.7, 0.85] : i % 3 === 1 ? [1.55, 0.3, 0.72] : [2.0, 0.8, 0.62], wob: 1.4 });
  }
  for (const [dx, dy, len, w] of [[1, 0, 3.1, 0.085], [0, 1, 1.9, 0.07]]) P.line([[x - dx * R * len, y - dy * R * len], [x, y], [x + dx * R * len, y + dy * R * len]], [0, R * w, 0], [2.2, 1.8, 1.5], { add: 0.8, soft: 3, wob: 0 });
  for (const [from, to] of [[0.3, 2.2], [3.3, 5.5]]) P.line(Array.from({ length: 14 }, (_, i) => { const an = from + d * 0.5 + (i / 13) * (to - from); return [x + Math.cos(an) * R * 1.62, y + Math.sin(an) * R * 1.62]; }), [0, R * 0.05, R * 0.03, 0], [2.4, 1.5, 1.7], { add: 0.6, soft: 4 });
  const body = disc(x, y, R * 0.84, R * 0.84, 30);
  P.fill(body, { col: [2.0, 1.35, 0.62], col2: [1.5, 0.36, 0.66], grad: [x - R * 0.2, y - R * 0.3, x + R * 0.3, y + R * 0.9], hard: 0.5, jag: R * 0.12, ink: "#8a1c68", inkW: 6, shade: [1.15, 0.2, 0.62], shadeW: R * 0.26, rim: [2.6, 2.4, 1.7], rimW: R * 0.09, rimDir: [-0.5, -0.86], tex: 0.3 });
  // its face is land and fire: veins in two tones
  for (let i = 0; i < 11; i++) {
    const an = hash(i + 41) * TAU, r = 0.2 + 0.5 * hash(i + 43), q = [0, 1, 2, 3].map((j) => [x + R * (r + 0.07 * j) * Math.cos(an + j * 0.17 * (hash(i) - 0.3)), y + R * (r + 0.07 * j) * Math.sin(an + j * 0.24)]);
    P.line(q, [0, R * 0.05, R * 0.03, 0], i % 2 ? [1.25, 0.3, 0.55] : [2.5, 2.1, 1.3], { clip: body });
  }
  P.fill(disc(x - R * 0.1, y - R * 0.12, R * 0.34), { col: [2.7, 2.5, 2.1], soft: R * 0.3, wob: 0, clip: body });
  // the crack, the two colours leaking out
  const u = ramp(4.16, CRACK - 0.02, t);
  if (u > 0) {
    const pts = CRACKLINE.map(([p, q]) => [x + p * R * 2.4, y + q * R * 1.05, 1]);
    const n = Math.max(2, Math.ceil(u * pts.length)), from = Math.floor((pts.length - n) / 2), run = pts.slice(from, from + n);
    if (run.length > 1) {
      // a hairline first, then it gapes
      const W = R * (0.1 + 0.9 * ramp(0.1, 0.9, u));
      for (const [dx, col] of [[W * 0.14, AQ], [-W * 0.14, PK]]) P.line(run.map(([p, q]) => [p + dx, q]), [0, W * 0.34, W * 0.26, W * 0.34, 0], col.map((k) => k * 1.15), { a1: 0.92, soft: W * 0.09, wob: 6 });
      P.line(run, [0, W * 0.19, W * 0.09, W * 0.24, W * 0.08, W * 0.15, 0], "#1a0830", { wob: 7 });
      P.line(run, [0, W * 0.06 * tense, W * 0.02 * tense, W * 0.08 * tense, 0], [3, 2.9, 2.8], { wob: 7 });
      // it forks out across the face
      for (const [i, dx, dy] of [[2, 0.46, -0.2], [4, -0.66, -0.06], [6, 0.64, -0.12], [8, -0.56, 0.22], [10, 0.6, 0.14], [12, -0.36, 0.24]]) {
        const [bx, by] = pts[i], L = R * ramp(0.14 + 0.03 * i, 0.82 + 0.015 * i, u);
        if (L > 1 && i >= from && i < from + n) P.line([[bx, by, 1], [bx + dx * L * 0.3, by + dy * L * 0.3 - R * 0.09, 1], [bx + dx * L * 0.62, by + dy * L * 0.62 + R * 0.04, 1], [bx + dx * L, by + dy * L, 1]], [R * 0.075, R * 0.04, R * 0.025, 0], "#1a0830", { wob: 4 });
      }
    }
  }
}
// just parted: half an orb, torn along the crack, centred on its own weight
function chunk(x, y, R, side, turn) {
  const c = Math.cos(turn), n = Math.sin(turn), m = (u, v, w) => [x + ((u - side * 0.42) * c - v * n) * R, y + ((u - side * 0.42) * n + v * c) * R, w];
  const arc = Array.from({ length: 11 }, (_, i) => { const a = -1.5708 + (i / 10) * 3.14159; return m(side * Math.cos(a), Math.sin(a), i % 10 ? 0 : 1); });
  const torn = CRACKLINE.slice(1, -1).reverse().map(([u, v]) => m(u * 1.6, v * 0.8, 1));
  return { shape: [...arc, ...torn], edge: [m(0, 1, 1), ...torn, m(0, -1, 1)] };
}
// falling: a ball of it, its own flames licking back off it
function comet(x, y, R, ang, t) {
  const c = Math.cos(ang), n = Math.sin(ang), m = (u, v, w = 0) => [x + (u * c - v * n) * R, y + (u * n + v * c) * R, w];
  const q = [-1.7, -1.15, -0.58, 0, 0.58, 1.15, 1.7].map((a) => m(Math.cos(a), Math.sin(a)));
  const f = Math.floor(t * 12);
  [0.8, 0.27, -0.27, -0.8].forEach((v, i) => {
    const L = 1.5 + (1 - Math.abs(v)) * 0.8 + 1.1 * hash(i + f), e = v * 1.5 + 0.3 * (i % 2 ? 1 : -1) * hash(i + f + 9);
    q.push(m(-0.7, v + 0.34), m(-L * 0.6, v * 1.45 + 0.22), m(-L, e, 1), m(-L * 0.62, v * 1.05 - 0.02), m(-0.55, v * 0.8 - 0.2, 1));
  });
  q.push(m(-0.15, -0.98));
  return q;
}
// the tail it has torn across the whole sky, back past the edge of the frame
function skyTail(P, v, t, f, here, w) {
  const k = smooth(CRACK + 0.04, 4.62, t), s = at(v, STAR), arc = bez(f.side > 0 ? [-260, 190] : [1540, 150], [s.x, s.y - 130], [here.x, here.y]);
  if (k <= 0) return;
  const run = Array.from({ length: 18 }, (_, i) => arc(1 - k * (1 - i / 17))), shift = (d) => run.map(([x, y], i) => [x + d * 0.3 * (i / 17), y - d * (i / 17)]);
  P.line(run, [0, w * 0.9, w * 1.7], f.col.map((c) => c * 1.5), { add: 0.85, soft: w * 0.6, a1: 0.45, wob: 0 });
  P.line(run, [0, w * 0.55, w * 1.15], f.col.map((c) => c * 0.32), { wob: 2 });
  P.line(run, [0, w * 0.4, w * 0.88], f.col.map((c) => c * 1.15), { wob: 2 });
  P.line(shift(w * 0.1), [0, w * 0.15, w * 0.4], f.col.map((c) => 0.8 + c * 1.3), { wob: 1 });
  for (const d of [-0.85, -0.62, 0.7]) P.line(shift(w * d), [0, w * 0.1, 0], f.col.map((c) => 0.5 + c * 1.2), { wob: 1.5 });
}
// one half falling: a burning head, tongues of its own colour torn off it, a long tail back up the sky
function half(P, v, t, f) {
  const u = along(t, f.hit), here = at(v, f.path(u));
  if (here.z < 1 || t >= f.hit) return null;
  const pts = [];
  for (let i = 0; i <= 22; i++) {
    const q = at(v, f.path(Math.max(0, u - 0.66 * (1 - i / 22))));
    if (q.z > 1.2) pts.push([q.x, q.y]);
  }
  // it grows as it comes, so the other half still shows beside it just after the split
  const grow = ramp(4.56, 4.95, t), R = Math.min(mix(175, 350, grow), here.k * mix(6, 7, grow)), w = Math.min(mix(115, 195, grow), here.k * mix(3.5, 4.2, grow));
  const hot = f.col.map((k) => k * 1.5), pale = f.col.map((k) => 0.8 + k * 1.3), dark = f.col.map((k) => k * 0.32);
  skyTail(P, v, t, f, here, R * 0.7);
  if (pts.length > 2 && t > CRACK + 0.04) {
    P.line(pts, [0, w * 1.2, w * 2.6], hot, { add: 0.85, soft: w * 1.1, a1: 0.45, wob: 0 });
    P.line(pts, [0, w * 0.75, w * 1.6], dark, { wob: 2 });
    P.line(pts, [0, w * 0.55, w * 1.2], f.col.map((k) => k * 1.15), { wob: 2 });
    P.line(pts.map(([x, y]) => [x - w * 0.08, y - w * 0.1]), [0, w * 0.22, w * 0.55], pale, { wob: 1 });
    // flames torn off both sides of it
    for (let i = 0; i < 16; i++) {
      const j = Math.max(1, Math.floor(pts.length * (0.25 + 0.72 * hash(i + 5)))), p = pts[Math.min(j, pts.length - 1)], q = pts[Math.min(j, pts.length - 1) - 1];
      const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, ux = (p[0] - q[0]) / l, uy = (p[1] - q[1]) / l, s = i % 2 ? 1 : -1, o = w * (0.45 + 0.5 * hash(i + Math.floor(t * 12) * 3)), L = w * (1 + 1.6 * hash(i + 17));
      P.line([[p[0] - uy * s * o * 0.5, p[1] + ux * s * o * 0.5], [p[0] - ux * L * 0.5 - uy * s * o, p[1] - uy * L * 0.5 + ux * s * o], [p[0] - ux * L - uy * s * o * 1.6, p[1] - uy * L + ux * s * o * 1.6]], [w * 0.36, w * 0.2, 0], i % 3 ? hot : pale, { wob: 1.5 });
    }
  }
  const falling = t >= 4.56, spin = f.side * (0.35 * ramp(CRACK, 4.56, t)), dir = pts.length > 2 ? Math.atan2(pts.at(-1)[1] - pts.at(-2)[1], pts.at(-1)[0] - pts.at(-2)[0]) : 1.57;
  const Rh = falling ? R * 0.78 : at(v, STAR).k * 11.5 * 0.82 * mix(1, 0.62, ramp(CRACK, 4.56, t));
  const torn = falling ? null : chunk(here.x, here.y, Rh, f.side, spin);
  const shape = (k) => (falling ? comet(here.x, here.y, Rh * k, dir, t + k) : chunk(here.x, here.y, Rh * k, f.side, spin).shape);
  P.fill(disc(here.x, here.y, Rh * 1.1), { col: hot, add: 0.9, soft: Rh * 0.9, a1: 0.45, wob: 0 });
  const q = shape(1);
  P.fill(q, { col: f.col.map((k) => k * 1.1), ink: dark, inkW: Math.max(3, Rh * 0.07), shade: f.col.map((k) => k * 0.55), shadeW: Rh * 0.34, rim: [1.9, 2.1, 2.1], rimW: Rh * 0.1, rimDir: [-0.5, -0.86], tex: 0.35, wob: 2 });
  P.fill(shape(0.64), { col: falling ? f.col.map((k) => 0.3 + k * 0.85) : pale, wob: 1.4, clip: q });
  if (falling) P.fill(shape(0.34), { col: pale, wob: 1.4, clip: q });
  if (torn) {
    // its molten inside, showing along the tear
    P.line(torn.edge, [0, Rh * 0.2, Rh * 0.2, 0], [2.7, 2.3, 1.5], { wob: 2 });
    P.line(torn.edge, [0, Rh * 0.07, Rh * 0.07, 0], "#1a0830", { wob: 2 });
    for (let i = 0; i < 4; i++) {
      const a = (f.side > 0 ? -1.2 : 1.94) + 2.4 * hash(i + 2), r = 0.25 + 0.3 * hash(i + 3);
      P.line([0, 1, 2].map((j) => [here.x + Rh * (r + 0.17 * j) * Math.cos(a + j * 0.22), here.y + Rh * (r + 0.17 * j) * Math.sin(a - j * 0.16)]), [0, Rh * 0.07, 0], dark, { clip: q });
    }
  } else {
    P.fill(disc(here.x, here.y, Rh * 0.24), { col: [2.5, 2.5, 2.4], soft: Rh * 0.14, wob: 0 });
    // the fire streams back over its face in inked tongues, so the big head is never a flat white
    const c = Math.cos(dir), n = Math.sin(dir), m = (a, b) => [here.x + (a * c - b * n) * Rh, here.y + (a * n + b * c) * Rh];
    for (let i = 0; i < 11; i++) {
      const b = (i / 10 - 0.5) * 1.25 + 0.08 * (hash(i + Math.floor(t * 12)) - 0.5), a = 0.55 - 1.3 * b * b - 0.25 * hash(i + 3), line = [m(a, b * 0.75), m(a - 0.45, b), m(a - 1.05 - 0.4 * hash(i + 7), b * 1.3)];
      P.line(line, [0, Rh * 0.085, 0], i % 2 ? dark : f.col.map((k) => k * 0.6), { clip: q, wob: 1.2 });
    }
  }
  return here.z;
}
// a ring lying flat on the deck, running out from where a half struck
function ring(P, v, c, r, w, col, a1 = 1) {
  let run = [];
  const flush = () => { if (run.length > 2) P.line(run, [0, w, w, w, 0], col, { a1, wob: 1.2 }); run = []; };
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * TAU, q = at(v, [c[0] + r * Math.cos(a) * (1 + 0.08 * hash(i)), c[1], c[2] + r * Math.sin(a) * (1 + 0.08 * hash(i))]);
    if (q.z > 0.8) run.push([q.x, q.y]); else flush();
  }
  flush();
}
function column(P, v, c, age, col) {
  if (age < 0 || age > 0.55) return;
  const a = at(v, c), b = at(v, [c[0], c[1] + 30, c[2]]), k = 1 - ramp(0.15, 0.55, age);
  if (a.z < 1) return;
  const W = a.k * 2.6 * (0.4 + 0.6 * k), line = [[a.x, a.y], [b.z > 0.5 ? b.x : a.x, b.z > 0.5 ? b.y : -200]];
  P.line(line, [W * 1.3, W * 0.8], col.map((v) => v * 1.3), { add: 0.8, soft: W * 0.5, a1: 0.7 * k, wob: 0 });
  P.line(line, [W * 0.55, W * 0.2], col.map((v) => 0.6 + v * 1.4), { soft: W * 0.08, a1: k, wob: 0 });
  P.line(line, [W * 0.2, W * 0.05], [2.8, 2.7, 2.6], { a1: k, wob: 0 });
}
// where the aqua half strikes, the sea stands up round the causeway's end: two curtains of water curling outward
function crown(P, v, t) {
  const age = t - HIT - 2 / 24;
  if (age < 0 || age > 1.3) return;
  const up = outBack(ramp(0, 0.3, age)), fall = ramp(0.5, 1.3, age), a1 = 1 - ramp(1.0, 1.3, age), d = twos(t);
  for (const [r, H, col, deep, foam, n, seed] of [[8.5, 8.5, "#123f74", "#08204e", [0.36, 0.72, 0.84], 9, 3], [6.2, 4.6, "#13708f", "#0a3a66", [0.74, 0.97, 0.96], 7, 11]]) {
    const R = r * (0.6 + 0.4 * outCubic(ramp(0, 1, age)));
    const pt = (u, h, out) => { const th = (-0.2 + 1.4 * u) * Math.PI, q = at(v, [HX + R * out * Math.cos(th), h, 13.2 + R * 0.7 * out * Math.sin(th)]); return q; };
    const top = [], base = [], tips = [];
    for (let j = 0; j < n; j++) {
      const side_ = Math.abs((j + 0.5) / n - 0.5) * 2, big = H * up * (1 - 0.8 * fall * fall) * (0.3 + 1.0 * hash(j * 3 + seed)) * (0.3 + 0.95 * side_), dir = j < n / 2 ? -1 : 1, w = 1 / n;
      // valley, the back of the wave, its lip thrown over, the hollow under the lip
      const shape = [[0.0, 0.14, 1.0, 1], [0.34, 0.5, 1.04, 0], [0.56, 0.86, 1.1, 0], [0.56 + 0.34 * dir, 1.02, 1.22, 0], [0.56 + 0.66 * dir, 0.74, 1.3, 1], [0.56 + 0.3 * dir, 0.8, 1.2, 0], [0.62, 0.52, 1.08, 0]];
      // small ones are a round swell with no lip
      const calm = big < 1.6, run = shape.map(([du, h, out, c]) => { const q = pt((j + clamp(du, -0.1, 1.1)) * w, 0.15 + big * (calm ? 0.55 * Math.sin(Math.PI * clamp(du)) + 0.2 : h), calm ? 1.05 : out); return q.z > 0.9 ? [q.x, q.y, calm ? 0 : c] : null; }).filter(Boolean);
      const b = pt((j + 0.5) * w, 0.05, 1);
      if (b.z < 0.9 || run.length < 7) continue;
      const order = dir > 0 ? run : [run[0], run[6], run[5], run[4], run[3], run[2], run[1]];
      top.push(...order);
      const b0 = pt(j * w, 0.05, 1), b1 = pt((j + 1) * w, 0.05, 1);
      base.push([b0.x, b0.y], [b.x, b.y], [b1.x, b1.y]);
      if (!calm) tips.push({ lip: run.slice(1, 5), root: [b.x, b.y], k: b.k, j });
    }
    if (top.length < 14) continue;
    const sheet = [...top, ...base.reverse()];
    P.fill(sheet, { col, ink: "#051430", inkW: 5, shade: deep, shadeW: 40, rim: foam, rimW: 13, rimDir: [0, -1], tex: 0.45, a1, wob: 3 });
    for (const { lip, root, k, j } of tips) {
      const [x, y] = lip[3];
      P.line(lip, [0, k * 0.2, k * 0.26, k * 0.05], "#06183c", { a1, wob: 3 });
      P.line(lip, [0, k * 0.14, k * 0.19, 0], foam, { a1, wob: 3 });
      // foam balled up on the lip
      for (let i = 0; i < 5; i++) { const q = lip[1 + (i % 3)], r = k * (0.07 + 0.08 * hash(i + j * 5)); P.fill(disc(q[0] + k * 0.3 * (hash(i + j) - 0.5), q[1] + k * 0.12 * hash(i + j + 4), r, r * 0.8, 9), { col: foam, shade: deep, shadeW: r * 0.7, a1 }); }
      for (let i = 0; i < 3; i++) P.line([[mix(root[0], lip[1][0], 0.2 + 0.2 * i), mix(root[1], lip[1][1], 0.15 + 0.22 * i)], [mix(root[0], lip[2][0], 0.3 + 0.2 * i), mix(root[1], lip[2][1], 0.3 + 0.2 * i)]], [0, k * 0.07, 0], i % 2 ? deep : foam, { clip: sheet, a1: a1 * 0.7 });
      P.line([root, [mix(root[0], lip[1][0], 0.7), mix(root[1], lip[1][1], 0.7)], [lip[1][0], lip[1][1] + k * 0.2]], [0, k * 0.22, 0], deep, { clip: sheet, a1 });
      P.line([[root[0] + k * 0.35, root[1]], [mix(root[0], lip[0][0], 0.6) + k * 0.4, mix(root[1], lip[0][1], 0.6)], [lip[1][0] + k * 0.1, lip[1][1] + k * 0.15]], [0, k * 0.08, 0], foam, { clip: sheet, a1: a1 * 0.8 });
      for (let i = 0; i < 3; i++) {
        const q = hash(j * 7 + i + seed), rr = k * (0.035 + 0.06 * q) * (1 - fall), X = x + k * 1.4 * (hash(i + j * 3 + seed) - 0.5) * (0.6 + age), Y = y - k * (0.1 + 0.9 * q) * (0.4 + age) + k * 2.2 * age * age + 3 * Math.sin(d * 20 + i);
        if (rr > 1.2) P.fill(disc(X, Y, rr * 0.8, rr * 1.3, 8), { col: foam, ink: "#06224a", inkW: 2, a1 });
      }
    }
  }
}

// ---- the two of them ------------------------------------------------------------------------------------------------------------------
const TALL = 2.15;
const place = T.place(640, 700, 600);
// the figure's boot, copied: it keeps it to itself
function boot(P, fx, fy, s, rim) {
  const m = (q) => q.map(([u, v, w]) => [fx + u, fy + v, w]);
  const q = m([[-58, -70, 1], [54, -78, 1], [46, 30], [s * 30 + 40, 78], [s * 66 + 20, 104, 1], [s * 40 - 60, 112, 1], [-52, 60], [-44, 10]]);
  P.fill(q, { col: "#38202c", ink: INK, inkW: 5, shade: "#1c0e18", shadeW: 34, rim, rimW: 9, rimDir: [s, -0.3] });
  P.fill(m([[-72, -88, 1], [66, -96, 1], [60, -40, 1], [-2, -24], [-62, -34, 1]]), { col: "#7d4436", ink: INK, inkW: 4, shade: "#4a2224", shadeW: 26 });
  P.line(m([[-34, 6], [s * 14, 44], [s * 34, 84]]), [0, 7, 0], "#8a566a", { clip: q });
  P.line(m([[s * 44 - 60, 98], [s * 62 + 26, 90]]), [8, 8], INK, { clip: q });
  T.braid(P, m([[-58, -58], [-4, -48], [58, -66]]), 8, "#f4e6bf", { glow: 0 });
}
// the run seen from in front, six drawings a stride: [knee, ankle, size] of the picture-left leg. Toward the lens a boot grows and lands lower
const RUN = [[[566, 1000], [556, 1196], 1.3], [[558, 1004], [572, 1192], 1.1], [[592, 988], [602, 1138], 0.86], [[604, 964], [614, 1010], 0.68], [[542, 922], [566, 1056], 0.98], [[504, 876], [520, 1104], 1.45]];
const LEG = (u) => {
  const i = Math.floor(u * 6) % 6, w = smooth(0, 1, u * 6 - Math.floor(u * 6)), a = RUN[i], b = RUN[(i + 1) % 6];
  return { knee: [mix(a[0][0], b[0][0], w), mix(a[0][1], b[0][1], w)], foot: [mix(a[1][0], b[1][0], w), mix(a[1][1], b[1][1], w)], k: mix(a[2], b[2], w) };
};
const ahead = (u) => u >= 0.62 || u < 0.17; // this leg is on the near side of the coat
function leg(P, u, side, rim) {
  const g = LEG(u), L = T.PAL.leg, mx = ([x, y]) => (side < 0 ? [x, y] : [1280 - x, y]);
  const hip = mx([590, 772]), kn = mx(g.knee), ft = mx(g.foot), K = Math.sqrt(g.k);
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
  const n1 = nrm(hip, kn), n2 = nrm(kn, ft), nm = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2], o = (p, n, w) => [p[0] + n[0] * w, p[1] + n[1] * w];
  const q = [o(hip, n1, 80), o(kn, nm, 66 * K), [...o(ft, n2, 52 * g.k), 1], [...o(ft, n2, -52 * g.k), 1], o(kn, nm, -66 * K), o(hip, n1, -80)];
  P.fill(q, { col: L.base, ink: INK, inkW: 5, shade: L.dark, shadeW: 52, rim, rimW: 10, rimDir: [side, -0.3], tex: 0.3 });
  for (const d of [-28, 22]) P.line([[kn[0] - 52, kn[1] + d], [kn[0], kn[1] + d + 30], [kn[0] + 44, kn[1] + d + 4]], [0, 7, 0], L.dark, { clip: q });
  P.line([[hip[0] - side * 20, hip[1] + 40], [kn[0] + side * 24, kn[1] - 30], [ft[0] + side * 26, ft[1] - 40]], [0, 9, 0], L.lit, { clip: q });
  P.with((x, y) => [ft[0] + (x - ft[0]) * g.k, ft[1] + (y - ft[1]) * g.k, g.k], () => boot(P, ft[0], ft[1], side, rim));
}
// the standing legs figure() draws first are left out, so that the running ones can take their place
let LEGS = 0;
function noLegs(Q) {
  if (!LEGS) T.legs({ fill: () => LEGS++, line: () => LEGS++, with: (f, d) => d() }, { pal: T.PAL, rim: "#ffffff" });
  let n = LEGS;
  return { fill: (q, o) => { if (n > 0) n--; else Q.fill(q, o); }, line: (q, w, c, o) => { if (n > 0) n--; else Q.line(q, w, c, o); }, with: (f, d) => Q.with(f, d) };
}
// what is nearest the lens swells
const bulge = (cx, cy, k, r = 130) => (x, y) => { const dx = x - cx, dy = y - cy, s = 1 + k * Math.exp(-(dx * dx + dy * dy) / (r * r)); return [cx + dx * s, cy + dy * s, s]; };
// the arms of a sprint seen from in front: f 1 pumped up before the chest, -1 thrown back and out
const pump = (i, f) => {
  const u = (f + 1) / 2, a = i ? [[842, 632], [726, 500]] : [[436, 636], [556, 506]], b = i ? [[958, 540], [1056, 668]] : [[322, 548], [224, 676]];
  return a.map((p, j) => [mix(b[j][0], p[0], u), mix(b[j][1], p[1], u)]);
};
const SPREAD = [[[356, 612], [226, 512]], [[924, 604], [1054, 502]]]; // the star taken: arms flung open
// every colour drawn through it leans toward one
const grade = (P, col, k) => ({
  fill: (q, o = {}) => P.fill(q, { ...o, col: mixc(o.col ?? "#000000", col, k), col2: o.col2 && mixc(o.col2, col, k), shade: o.shade && mixc(o.shade, col, k) }),
  line: (q, w, c, o) => P.line(q, w, mixc(c, col, k), o),
  with: (g, d) => P.with(g, d),
});
const solid = (P, col) => ({
  fill: (q, o = {}) => P.fill(q, { ...o, col, col2: undefined, shade: undefined, rim: undefined, ink: col, add: 0, a1: o.add || o.soft > 2 ? 0 : 1, tex: 0 }),
  line: (q, w, c, o = {}) => P.line(q, w, col, { ...o, add: 0, a1: o.add || o.soft > 2 ? 0 : 1 }),
  with: (g, d) => P.with(g, d),
});
// a point of the world in the coordinates of a figure's cels
function local(F, cam, v, p) {
  const a = at(v, p), dx = a.x + F.jolt[0] - 640 - cam.sx, dy = a.y + F.jolt[1] - 360 - cam.sy, c = Math.cos(cam.roll) / cam.zoom, s = Math.sin(cam.roll) / cam.zoom;
  return { p: [640 + c * dx + s * dy, 700 - s * dx + c * dy], z: a.z };
}
// a cord from a point of the drawing back through points of the world
function trail(F, P, cam, v, from, world, w, col) {
  const pts = [from];
  for (const q of world) { const l = local(F, cam, v, q); if (l.z < 0.7) break; pts.push(l.p); }
  if (pts.length > 2) { T.braid(P, pts, w, col, { glow: 0.9 }); T.tail(P, [pts[pts.length - 2], pts[pts.length - 1], [pts[pts.length - 1][0] + 40, pts[pts.length - 1][1] + 26]], w * 0.8, col); }
}
// water breaking round the boots as they strike
function splashes(P, t, side, k = 1) {
  for (let i = 0; i < 12; i++) {
    const u = (twos(t, 24) * 3.2 + hash(i + side * 3)) % 1, d = (i - 5.5) / 5.5, x = 640 + d * (70 + 150 * u) * k, y = 704 - 130 * hash(i + 3) * u * (1 - u) * k, r = (4 + 9 * hash(i)) * (1 - u) * k;
    if (r > 1.2) P.line([[x - d * r * 2.6, y + r * 1.2], [x, y]], [0, r * 1.7], i % 3 ? "#ffe4d2" : side > 0 ? [0.7, 1.9, 2.1] : [2.1, 0.8, 1.4], { wob: 0 });
  }
}
const contact = (P, x, y, rx, a1 = 0.62) => P.fill(disc(x, y, rx, rx * 0.19), { col: "#0b0420", a1, soft: 9, wob: 0 });

// one of them, seen as the lens now stands to it
function actor(F, v, t, mine) {
  const d = twos(t), side = mine ? 1 : -1, who = mine ? T.PAL : T.PARTNER;
  const riding = t >= HIT - 1e-4, swung = t >= SWAP - 1e-4;
  const feet = [mine ? HX : mix(PX, HX, smooth(5.9, 6.3, t)), DECK, mine ? heroZ(t) : partnerZ(t)];
  const cam = stand(F, v, feet, { ax: 640, foot: 700, px: 600, m: riding ? TALL : TALL * (mine ? 1.12 : 1.6) });
  if (cam.z < 0.45) return null;
  const k = T.inkFor(clamp(cam.zoom * 600, 0, 1400));
  const pos = { feet, cam, z: cam.z, mine };
  const stride = (Math.floor(t * 24 + 1e-6) - 125) / 10; // strides run since the spring, one in ten frames
  if (mine && !riding) {
    // from behind, dark against the sun, a hand going up for what is coming down
    const reach = outCubic(ramp(4.46, 4.84, d)), hand = [mix(886, 962, reach), mix(742, 236, reach)], wind = 1.3 + 2 * ramp(CRACK, 4.6, t);
    const A = act(t, { x: 640, foot: 1310, top: -100, keys: [[0, 0, 0, 0], [4.34, -0.035, 0.02, -0.01], [4.56, 0.02, 0.05, 0], [4.9, 0.03, 0.09, 0.01]], snap: 4, wind });
    pos.body = (P) => {
      contact(P, 640, 702, 150, 0.8);
      const h = place(...A(hand[0] + 30, hand[1])), l = place(...A(470, 760)), wave = (n) => 0.16 * Math.sin(t * 12 + n * 2);
      trail(F, P, cam, v, [h[0], h[1]], [[feet[0] + 0.95, DECK + 1.6 + wave(1), feet[2] + 0.3], [feet[0] + 1.5, DECK + 1.1 + wave(2), feet[2] + 0.7], [feet[0] + 2.1, DECK + 1.3 + wave(3), feet[2] + 1.2]], 8, T.ROPE.a);
      trail(F, P, cam, v, [l[0], l[1]], [[feet[0] - 0.85, DECK + 0.9 + wave(4), feet[2] + 0.3], [feet[0] - 1.5, DECK + 1.25 + wave(5), feet[2] + 0.7], [feet[0] - 2.2, DECK + 1.0 + wave(6), feet[2] + 1.2]], 8, T.ROPE.b);
      const Q = grade(P, "#190430", 0.72);
      P.with(place, () => P.with(A, () => { rear(Q, { t: d, who, hand, k, side, wind, watch: d > 4.2 && "soft", nod: mix(-0.06, -0.24, ramp(4.1, 4.36, d)), rim: t < CRACK ? "#ffd884" : "#a4fff4" }); rearFist(Q, { hand, who, k }); }));
    };
  } else if (!swung) {
    // from in front: crouched on the strike, then flung out of it at the lens
    const running = mine && t >= SPRING, u = wrap1(stride + 0.79), c = Math.cos(u * TAU), f = -Math.sign(c) * Math.abs(c) ** 0.55;
    const A = act(t, { x: 640, foot: 1310, top: -100, keys: mine && riding ? [[0, 0, 0.13, 0], [SPRING, 0, -0.04, 0], [SPRING + 0.22, 0, 0, 0], [5.88, 0.02, 0.025, 0]] : [[0, 0, 0, 0]], snap: 4.5, coil: 0.08 });
    const arms = running ? [pump(0, -f), pump(1, f)] : mine ? SPREAD : undefined;
    const bob = 8 - 46 * Math.abs(Math.sin(Math.PI * (2 * u - 1 / 3))), rock = 0.055 * Math.sin(u * TAU), rc = Math.cos(rock), rs = Math.sin(rock);
    let warp = (x, y) => [x, y, 1];
    if (running) {
      const i = f > 0 ? 1 : 0, [e, w] = arms[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), fist_ = bulge(w[0] + 40 * Math.cos(a), w[1] + 40 * Math.sin(a), 0.55 * Math.abs(f));
      warp = (x, y) => { const [X, Y, s] = fist_(x, y), dx = X - 640, dy = Y - 780, g = 1 + 0.07 * clamp((600 - Y) / 600); return [640 + (rc * dx - rs * dy) * g, 780 + rs * dx + rc * dy + bob, s]; };
    }
    const o = { t: d, pose: running || arms ? "reach" : "rest", arms, shut2: running, link: false, k, wind: running ? 3.2 : 1.6, expr: mine ? (t < 5.88 ? "grit" : "shout") : "calm", glow: mine ? 0.22 : 0, yaw: running ? 0.08 * Math.sin(u * TAU) : 0, pitch: running ? 0.07 : -0.1, roll: running ? 0.05 * c : 0, rim: mine ? "#9dfff2" : "#ff9ac4", ...(!mine && { pal: who, hair: HAIR }) };
    pos.body = (P) => {
      const fists = arms ?? [[[436, 668], [430, 846]], [[850, 662], [858, 840]]];
      // the cords stream back the way it came
      if (mine) for (let i = 0; i < 2; i++) {
        const [e, w] = fists[i], a = Math.atan2(w[1] - e[1], w[0] - e[0]), from = place(...A(...warp(w[0] + 20 * Math.cos(a), w[1] + 20 * Math.sin(a)).slice(0, 2)));
        const out = i ? -1 : 1, wave = (n) => 0.13 * Math.sin(t * 17 - n * 1.3 + i * 3);
        trail(F, P, cam, v, [from[0], from[1]], [[feet[0] + out * 0.85, DECK + 1.2 + wave(1), feet[2] + 0.5], [feet[0] + out * 1.3, DECK + 1.45 + wave(2), feet[2] + 1.6], [feet[0] + out * 1.5, DECK + 1.6 + wave(3), feet[2] + 3], [feet[0] + out * 1.7, DECK + 1.7 + wave(4), feet[2] + 4.8]], 10, who.cord);
      }
      const Q = mine ? P : grade(P, "#3a0c58", 0.2), inA = (fn) => P.with(place, () => P.with(A, fn));
      if (!running) { contact(Q, 640, 702, 160); inA(() => T.figure(Q, o)); return; }
      const legs = [[u, -1], [wrap1(u + 0.5), 1]];
      for (const [w, s] of legs) if (w < 0.46) { const g = LEG(w), x = s < 0 ? g.foot[0] : 1280 - g.foot[0], p = place(x, g.foot[1] + 118 * g.k); contact(P, p[0], p[1], 66 * g.k); }
      inA(() => { for (const [w, s] of legs) if (!ahead(w)) leg(P, w, s, o.rim); });
      inA(() => P.with(warp, () => T.figure(noLegs(P), o)));
      inA(() => { for (const [w, s] of legs) if (ahead(w)) leg(P, w, s, o.rim); });
      splashes(P, t, side);
    };
  } else {
    // from the side, running in at each other, a hand out
    const ph = stride * TAU + (mine ? 1.2 : 3.6), reach = smooth(6.3, 6.75, d), bob = -52 * Math.abs(Math.cos(ph));
    const arms = [[[372, 590], [268, 668]], [[mix(880, 926, reach), mix(590, 540, reach)], [mix(952, 1076, reach), mix(496, 500, reach)]]];
    const o = { t: d, pose: "run", dir: side, phase: ph, arms, link: false, expr: mine ? "call" : t < 6.5 ? "calm" : "call", k, wind: 3.2, rim: mine ? "#ffc966" : "#ffd9a8", ...(!mine && { pal: who, hair: HAIR }) };
    const lean = (x, y) => { const X = 640 + Math.cos(0.54) * (x - 640) - Math.sin(0.54) * (y - 770), Y = 770 + bob + Math.sin(0.54) * (x - 640) + Math.cos(0.54) * (y - 770); return [side < 0 ? 1280 - X : X, Y]; };
    pos.body = (P) => {
      contact(P, 640, 706, 140);
      const from = place(...lean(250, 680)), wave = (n) => 0.14 * Math.sin(t * 14 - n * 1.4 + side), back = side; // the keeper's trails toward +z
      trail(F, P, cam, v, [from[0], from[1]], [[feet[0] + 0.1, DECK + 1.15 + wave(1), feet[2] + back * 1.3], [feet[0], DECK + 1.45 + wave(2), feet[2] + back * 2.3], [feet[0], DECK + 1.25 + wave(3), feet[2] + back * 3.4], [feet[0], DECK + 1.5 + wave(4), feet[2] + back * 4.6]], 9, who.cord);
      P.with(place, () => T.figure(P, o));
      splashes(P, t, side, 1.3);
    };
  }
  return pos;
}

// ---- the shot -------------------------------------------------------------------------------------------------------------------------
// the strike: one drawing in solid ink, then the same in reverse
function impact(F, t, flat) {
  const fg = flat === 2 ? "#ffffff" : "#0a0410", bg = flat === 2 ? "#0a0410" : "#ffffff", cx = 640, cy = 340;
  F.cels((P) => {
    P.fill([[-600, -600, 1], [1900, -600, 1], [1900, 1400, 1], [-600, 1400, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 76; i++) {
      const a = ((i + 0.7 * hash(i)) / 76) * TAU, r = 390 + 240 * hash(i + 3), h = 0.006 + 0.018 * hash(i + 7) ** 2;
      P.fill([[cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72, 1], [cx + Math.cos(a - h) * 1700, cy + Math.sin(a - h) * 1700, 1], [cx + Math.cos(a + h) * 1700, cy + Math.sin(a + h) * 1700, 1]], { col: fg, wob: 0 });
    }
    // the sea thrown up on both sides of it, breaking outward
    for (const s of [-1, 1]) for (const [dx, k] of [[410, 1.15], [215, 0.56]]) {
      const x = cx + s * dx, m = (u, v, c) => [x + s * u * 190 * k, 750 - v * 330 * k, c];
      P.fill([m(-0.55, -0.1, 1), m(-0.12, 0.3), m(0.06, 0.78), m(0.42, 1.12), m(0.96, 1.18), m(1.42, 0.92), m(1.5, 0.48, 1), m(1.2, 0.76), m(0.86, 0.84), m(0.6, 0.66), m(0.56, 0.36), m(0.72, 0.14), m(1.05, -0.1, 1)], { col: fg, wob: 1 });
      // the sweep of its back and the lip, cut out in the other colour
      P.line([m(-0.2, 0.06), m(0.12, 0.52), m(0.46, 0.9), m(0.95, 0.99), m(1.3, 0.76)], [0, 17 * k, 13 * k, 0], bg);
      P.line([m(0.14, 0.04), m(0.3, 0.4), m(0.42, 0.62)], [0, 10 * k, 0], bg);
      for (let i = 0; i < 5; i++) { const [X, Y] = m(1.55 + 0.4 * hash(i + dx), 0.44 + 0.82 * hash(i + dx + 3)); P.fill(disc(X, Y, 8 * k * (1 - 0.12 * i), 12 * k * (1 - 0.12 * i), 8), { col: fg }); }
    }
  });
  const A = act(t, { x: 640, foot: 1310, top: -100, keys: [[0, 0, 0.1, 0]] }), at_ = T.place(cx, 716, 700);
  F.cels((P) => {
    P.with(at_, () => P.with(A, () => {
      const Q = solid(P, fg);
      T.figure(Q, { t: twos(t), pose: "reach", arms: SPREAD, expr: "shout", link: false, wind: 3.4, k: 0.9 });
      // its eyes stay open in the dark of it
      for (const s of [-1, 1]) P.fill([[640 + s * 128, 182, 1], [640 + s * 34, 232, 1], [640 + s * 54, 254], [640 + s * 112, 236]], { col: bg, wob: 0 });
    }));
  });
}

export function shot(F, t) {
  F.jolt = shake(t, [[CRACK, 13, 0.1], [PINK_HIT, 8, 0.1], [HIT + 2 / 24, 28, 0.13]]);
  const v = view(t), riding = t >= HIT - 1e-4, flat = frames(t, HIT, 1) ? 1 : frames(t, HIT + 1 / 24, 1) ? 2 : 0;
  if (flat) { impact(F, t, flat); return { vig: 0, grain: 0.02, fringe: 0, bloom: 0, sat: 1, knee: 9 }; }
  const hz = heroZ(t), pz = partnerZ(t);
  // the two lights: the whole star, its halves as they fall, then whoever took them
  const light = (f, z, x) => {
    if (t < CRACK) return { at: [STAR[0] + f.side * 3, STAR[1], STAR[2]], pow: 0.9, halo: 0.5 };
    if (t < f.hit) return { at: f.path(along(t, f.hit)), pow: 1.7 + 3.3 * ramp(f.hit - 0.3, f.hit, t) * (f.side > 0), halo: 1 };
    const age = t - f.hit;
    return { at: [x, DECK + 1.35, z], pow: 2.4 * Math.exp(-age * 5) + 0.62, halo: 0.6 * Math.exp(-age * 7) + 0.12 };
  };
  const A = light(FALL[0], hz, HX), B = light(FALL[1], pz, PX);
  const U = {
    uT: t, uBeam: 2.3 - t * 1.25, uFlat: 0, uLA: A.at, uLB: B.at, uPow: [A.pow, B.pow], uHalo: [A.halo, B.halo],
    uFeetA: [HX, DECK, hz, 0.75], uFeetB: [PX, DECK, pz, 0.75], uSun: sunAt(t),
    // the sea takes both colours as the star parts, and lets them go once they are held
    uSplit: smooth(CRACK, 4.66, t) * (1 - 0.65 * smooth(HIT, 5.4, t)) * (1 - smooth(5.9, 6.4, t)),
    uRowR: t >= SWAP - 0.03 ? 0 : 1, // the near posts stand between the lens and them once it has come round
  };
  render(F, v, U);
  const hero = actor(F, v, t, true), other = actor(F, v, t, false);
  // what is far behind: the star and its halves, the pillar where one has struck
  let depth = 1e4;
  F.cels((P) => {
    if (t < CRACK) { wholeStar(P, v, t); depth = at(v, STAR).z; }
    else {
      const s = at(v, STAR), age = t - CRACK;
      if (age < 0.4 && !riding) {
        const r = 110 + 760 * outCubic(age / 0.4), fade = 1 - age / 0.4;
        P.line(disc(s.x, s.y, r, r * 0.86, 40).concat([[s.x + r, s.y]]), [34 * fade, 34 * fade], [2.4, 1.7, 1.9], { a1: fade, soft: 5, wob: 3 });
        burst(P, age, s.x, s.y, 44, 960, [2.6, 2.3, 2.2], 5);
        burst(P, age * 1.2, s.x, s.y, 28, 760, AQ.map((k) => k * 1.8), 15);
        burst(P, age * 1.3, s.x, s.y, 28, 760, PK.map((k) => k * 1.8), 25);
      }
      column(P, v, [PX, DECK, -13], t - PINK_HIT, PK);
      if (t >= PINK_HIT && t < PINK_HIT + 0.5) ring(P, v, [PX, DECK + 0.05, -13], 1 + 22 * (t - PINK_HIT), 20 * (1 - ramp(0, 0.5, t - PINK_HIT)), PK.map((k) => k * 1.7));
      if (t < 4.62) {
        const a = at(v, FALL[0].path(along(t, HIT))), b = at(v, FALL[1].path(along(t, PINK_HIT))), k = 1 - ramp(4.5, 4.62, t), f = Math.floor(t * 24);
        for (let j = 0; j < 4; j++) {
          const q = Array.from({ length: 8 }, (_, i) => { const u = i / 7, z = (i % 7 ? 1 : 0) * (hash(i + j * 9 + f) - 0.5) * 120; return [mix(b.x, a.x, u), mix(b.y, a.y, u) + z + (j - 1.5) * 34 * Math.sin(u * 3.14159), 1]; });
          const col = j % 2 ? AQ : PK;
          P.line(q, [0, 17 * k, 9 * k, 17 * k, 0], col.map((c) => c * 0.5), { wob: 1 });
          P.line(q, [0, 9 * k, 4 * k, 9 * k, 0], col.map((c) => 0.7 + c * 1.2), { wob: 1 });
        }
      }
      for (const f of [FALL[1], FALL[0]]) { const z = half(P, v, t, f); if (z != null) depth = Math.min(depth, z); }
    }
  });
  if (depth < 1e4) render(F, v, U, depth);
  if (riding) F.cels((P) => { crown(P, v, t); });
  const cast = [hero, other].filter(Boolean).sort((a, b) => b.z - a.z);
  for (const who of cast) {
    // the light stands up off whoever holds it
    const col = who.mine ? AQ : PK, age = t - (who.mine ? HIT : PINK_HIT);
    if (age >= 0) F.cels((P) => P.fill(disc(640, 420, who.mine ? 190 : 150, who.mine ? 320 : 250, 24), { col: col.map((k) => k * 1.2), add: 0.9, soft: 160, a1: 0.11 * (0.55 + Math.exp(-age * 5)), wob: 0 }), who.cam);
    // for the two drawings at the hand-over it is pulled out sideways, one smear
    const smear = who.mine && frames(t, SWAP - 1 / 24, 2);
    F.cels(smear ? (P) => P.with((x, y) => [640 + (x - 640) * 1.3 + 90 * clamp((700 - y) / 600) ** 2 - 20, y, 1], () => who.body(P)) : who.body, who.cam);
    render(F, v, U, who.z - 0.62);
  }
  // in front of everything: the strike running out over the deck, water and light thrown, the air full of motes
  F.cels((P) => {
    const age = t - (HIT + 2 / 24);
    if (age >= 0 && age < 0.45) {
      const c = at(v, [HX, DECK + 1, hz]);
      if (age < 0.2) ring(P, v, [HX, DECK + 0.05, 12.5], 0.6 + 18 * age, 22 * (1 - age * 5), AQ.map((k) => k * 1.8), 1 - age * 5);
      burst(P, age, c.x, c.y + 120, 46, 1100, [2.4, 2.4, 2.2], 31);
      burst(P, age * 1.15, c.x, c.y + 120, 30, 900, AQ.map((k) => k * 1.6), 61);
    }
    // drops and sparks hanging in the world: the lens goes through them
    for (let i = 0; i < 170; i++) {
      const p = [-4 + 8 * hash(i + 1), DECK + 0.2 + 3.6 * ((hash(i + 2) + t * 0.12) % 1), -15 + 46 * hash(i + 3)], q = at(v, p);
      if (q.z < 1.2 || q.z > 26 || q.x < -60 || q.x > 1340 || q.y < -60 || q.y > 780) continue;
      const R = Math.min(8, 0.012 * q.k * (0.4 + hash(i + 4)));
      if (R < 0.8) continue;
      const was = at(view(Math.max(FROM, t - 0.02)), p), col = i % 3 === 0 ? [0.6, 1.9, 2] : i % 3 === 1 ? [2, 0.7, 1.3] : [2, 1.6, 1];
      // drawn as far as it has slid across the frame since the last drawing
      if (riding && was.z > 0.6 && Math.hypot(was.x - q.x, was.y - q.y) < 260) P.line([[was.x, was.y], [q.x, q.y]], [0, R * 1.5], col, { add: 0.5, wob: 0 });
      else P.fill(disc(q.x, q.y, R, R, 7), { col, add: 0.5, soft: R * 0.6, wob: 0 });
    }
  });
  const swing = Math.sin(Math.PI * ramp(6.02, 6.42, t));
  if (swing > 0) F.cels((P) => {
    // the whip round: the whole picture drawn out sideways, and across the keeper's place as one drawing hands over to the next
    for (let i = 0; i < 46; i++) {
      const y = 20 + 690 * hash(i + 3), L = 160 + 520 * hash(i + 5), x = ((hash(i + 7) * 1900 + (t - 6) * (2600 + 1800 * hash(i))) % 1900) - 300;
      P.line([[x, y], [x + L, y]], [0, (2 + 9 * hash(i + 11) ** 2) * swing, 0], i % 3 === 0 ? [1.9, 1.7, 1.8] : i % 3 === 1 ? [1.6, 0.45, 1.0] : "#2a0a4a", { a1: 0.75, wob: 0 });
    }
  });
  const fast = ramp(SPRING, SPRING + 0.15, t) * (1 - ramp(6.05, 6.2, t)), vp = at(v, [HX, DECK + 1.3, 30]);
  if (fast > 0) F.sky("SPEED", { t, a: "#bffcff", aa: 0.3 * fast, b: [clamp(vp.z > 0 ? vp.x : 640, 200, 1080), clamp(vp.z > 0 ? vp.y : 360, 150, 560), 0.78, 0], blend: "over" });
  const plunge = Math.sin(Math.PI * ramp(4.6, HIT, t)) * !riding, crack = t >= CRACK ? Math.exp(-(t - CRACK) * 10) : 0, land = riding ? Math.exp(-(t - HIT - 2 / 24) * 8) : 0;
  return {
    bloom: 0.95 - 0.6 * crack, vig: 0.42, grain: 0.028, fringe: 0.007 + 0.014 * crack + 0.01 * Math.min(1, land), sat: 1.08, knee: 0.8,
    flash: frames(t, CRACK, 1) ? 0.1 : frames(t, HIT + 2 / 24, 1) ? 0.16 : 0, flashC: riding ? [0.75, 1, 0.98] : [1, 0.93, 0.97],
    zoomBlur: 0.022 * plunge + 0.012 * crack + 0.035 * Math.min(1, land) + 0.02 * swing, zoomAt: [0.5, 0.45],
    bars: 0.075 * smooth(5.95, 6.4, t),
  };
}

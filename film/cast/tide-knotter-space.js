// The link in real space, 9.55 to 13.5: in over the keeper's shoulder as the cords fly, round the knot as it locks, down into it,
// then back as the whole sea stands up in two great waves to pull them apart, and a cut (hidden in the snap) to the keeper under one.
// World: the pull runs along x.
import { glsl, NOISE } from "../gl.js";
import { act, burst, clamp, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { at, basis, stand } from "../space.js";
import { HAIR } from "./tide-knotter-partner.js";
import { rear, rearFist } from "./tide-knotter-rear.js";
import * as T from "./tide-knotter.js";

// Nothing here is marched: the machine that paints this has no display adapter. The cords are chains of capsules, the posts are
// cylinders, the wall a box, the sea a plane and the great waves two cylinders round the pier, each met by the ray exactly.
// uP: points along the cords (w: length so far), uR: a run of them (start, count, colour, radius), uS: the ball round that run,
// uN: its plane's normal and, in w, plaits a metre. uRise: how far the sea has stood up. uHalo: a figure on the sheet (x, y, rx, ry).
const SCENE = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uK, uLens, uInk, uNR, uNP, uDrag, uFlat, uGlow, uRise, uDim, uSpin, uShade;
uniform vec3 uEye, uRight, uUp, uFwd; uniform vec2 uRange, uJolt;
uniform vec4 uP[192], uR[24], uS[24], uN[24], uPost[40], uHead[2], uHalo[2];
${NOISE}
const vec3 SUN = vec3(-.2495, .0848, -.9646), KEY = vec3(-.5026, .7036, .5026);
const float SEA = .3, SUNAT = -1.824;
const vec3 AQUA = vec3(.184, .902, .949), PINK = vec3(1., .247, .576);
// the sky and the great waves turn with the sweep, so the sun stays behind the knot
vec3 turn(vec3 v, float a) { float c = cos(a), s = sin(a); return vec3(c * v.x - s * v.z, v.y, s * v.x + c * v.z); }

float gT = 1e9, gInk = 1e9; int gKind = 0, gRope = 0, gPost = 0; vec3 gN, gA, gB; vec4 gS; vec2 gGlow = vec2(0);

// the ray against a segment: how near they pass, how far along the ray, how far along the segment
vec3 closest(vec3 ro, vec3 rd, vec3 a, vec3 b) {
  vec3 ba = b - a, oa = ro - a;
  float bb = dot(ba, ba), br = dot(ba, rd), bo = dot(ba, oa), ro_ = dot(rd, oa);
  float u = clamp((bo - br * ro_) / max(bb - br * br, 1e-7), 0., 1.), t = max(u * br - ro_, 0.);
  return vec3(length(oa + rd * t - ba * u), t, u);
}
float capsuleHit(vec3 ro, vec3 rd, vec3 pa, vec3 pb, float ra) {
  vec3 ba = pb - pa, oa = ro - pa;
  float baba = dot(ba, ba), bard = dot(ba, rd), baoa = dot(ba, oa), rdoa = dot(rd, oa), oaoa = dot(oa, oa);
  float a = baba - bard * bard, b = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - ra * ra * baba, h = b * b - a * c;
  if (h < 0.) return -1.;
  float t = (-b - sqrt(h)) / max(a, 1e-7), y = baoa + t * bard;
  if (y > 0. && y < baba) return t;
  vec3 oc = y <= 0. ? oa : ro - pb;
  b = dot(rd, oc); c = dot(oc, oc) - ra * ra; h = b * b - c;
  return h > 0. ? -b - sqrt(h) : -1.;
}
bool inBall(vec3 ro, vec3 rd, vec4 s) { vec3 oc = s.xyz - ro; float a = max(dot(oc, rd), 0.); return dot(oc, oc) - a * a < s.w * s.w; }
void cords(vec3 ro, vec3 rd, float w) {
  for (int i = 0; i < int(uNR); i++) {
    if (!inBall(ro, rd, uS[i])) continue;
    int a = int(uR[i].x), n = int(uR[i].y); float col = uR[i].z, ra = uR[i].w;
    for (int j = 0; j < n - 1; j++) {
      vec4 A = uP[a + j], B = uP[a + j + 1];
      vec3 q = closest(ro, rd, A.xyz, B.xyz);
      if (col < 2.) { float g = exp(-max(q.x - ra, 0.) * 9.); if (col < .5) gGlow.x = max(gGlow.x, g); else gGlow.y = max(gGlow.y, g); }
      float rr = ra * (.88 + .16 * sqrt(abs(sin(mix(A.w, B.w, q.z) * uN[i].w * 3.613))));
      if (q.x > rr + min(w * 2.3 * q.y, ra)) continue;
      float t = capsuleHit(ro, rd, A.xyz, B.xyz, rr);
      if (t > 0.) { if (t < gT) { gT = t; gKind = 1; gRope = i; gA = A.xyz; gB = B.xyz; gS = vec4(A.w, B.w, ra, col); } }
      else gInk = min(gInk, q.y);
    }
  }
}
// the sea wall they stand on
vec3 wallC() { return vec3(uDrag * .5, -.4, 0); }
vec3 wallB() { return vec3(5.4 + uDrag * .5, .82, .6); }
float boxHit(vec3 ro, vec3 rd, vec3 c, vec3 b, out vec3 n) {
  vec3 m = 1. / rd, q = m * (ro - c), k = abs(m) * b, t1 = -q - k, t2 = -q + k;
  float tn = max(max(t1.x, t1.y), t1.z), tf = min(min(t2.x, t2.y), t2.z);
  if (tn > tf || tn < 0.) return -1.;
  n = -sign(rd) * step(t1.yzx, t1.xyz) * step(t1.zxy, t1.xyz);
  return tn;
}
// uPost: x, z, top, radius (negative: a lantern stands on it)
void posts(vec3 ro, vec3 rd, float w) {
  float a = max(dot(rd.xz, rd.xz), 1e-5);
  for (int i = 0; i < int(uNP); i++) {
    vec4 P = uPost[i]; float r = abs(P.w);
    vec2 oc = ro.xz - P.xy; float b = dot(oc, rd.xz), tm = -b / a;
    if (tm < 0.) continue;
    vec2 near = oc + rd.xz * tm; float d2 = dot(near, near), R = r + .12 + w * tm;
    if (d2 > R * R) continue;
    float h = b * b - a * (dot(oc, oc) - r * r), d = sqrt(d2);
    if (h > 0.) {
      float t = (-b - sqrt(h)) / a, y = ro.y + rd.y * t;
      if (t > 0. && y < P.z) { if (t < gT) { gT = t; gKind = 3; gPost = i; vec2 nn = (oc + rd.xz * t) / r; gN = vec3(nn.x, 0, nn.y); } }
      else {
        float tc = (P.z - ro.y) / rd.y; vec2 q = oc + rd.xz * tc;
        if (tc > 0. && dot(q, q) < r * r && tc < gT) { gT = tc; gKind = 3; gPost = i; gN = vec3(0, 1, 0); }
      }
    } else if (d < r + w * tm && ro.y + rd.y * tm < P.z) gInk = min(gInk, tm);
    if (P.w < 0.) {
      vec3 n, c = vec3(P.x, P.z + .14, P.y); float t = boxHit(ro, rd, c, vec3(.085, .12, .085), n);
      if (t > 0.) { if (t < gT) { gT = t; gKind = 4; gPost = i; gN = n; } }
      else { float tt = boxHit(ro, rd, c, vec3(.085, .12, .085) + w * tm, n); if (tt > 0.) gInk = min(gInk, tt); }
    }
  }
}
bool shaded(vec3 p) {
  for (int i = 0; i < int(uNR); i++) {
    if (!inBall(p, KEY, uS[i])) continue;
    int a = int(uR[i].x), n = int(uR[i].y); float ra = uR[i].w;
    for (int j = 0; j < n - 1; j++) {
      vec3 A = uP[a + j].xyz, B = uP[a + j + 1].xyz, q = closest(p, KEY, A, B);
      if (q.x < ra && q.y > ra * .5) return true;
    }
  }
  return false;
}
vec2 cordsNear(vec3 ro, vec3 rd, float k) {
  vec2 g = vec2(0);
  for (int i = 0; i < int(uNR); i++) {
    if (uR[i].z > 1.5 || !inBall(ro, rd, vec4(uS[i].xyz, uS[i].w + .5))) continue;
    int a = int(uR[i].x), n = int(uR[i].y);
    for (int j = 0; j < n - 1; j += 2) {
      vec3 q = closest(ro, rd, uP[a + j].xyz, uP[a + min(j + 2, n - 1)].xyz);
      float v = exp(-max(q.x - uR[i].w, 0.) * k);
      if (uR[i].z < .5) g.x = max(g.x, v); else g.y = max(g.y, v);
    }
  }
  return g;
}

// ---- the dusk, all the way round: q = (bearing from the sun, height), in radians
float puff(vec2 q, float x, float y, float rx, float ry) { return 1. - length(vec2((mod(q.x - x + 3.14159, 6.28319) - 3.14159) / rx, (q.y - y) / ry)); }
float heads(vec2 q) {
  float d = -1.;
  d = max(d, puff(q, -.72, .02, .36, .085)); d = max(d, puff(q, -.72, .11, .17, .11)); d = max(d, puff(q, -.6, .19, .11, .085));
  d = max(d, puff(q, -.7, .26, .13, .09)); d = max(d, puff(q, -.61, .34, .08, .056)); d = max(d, puff(q, -.44, .04, .16, .06));
  d = max(d, puff(q, .66, .03, .35, .09)); d = max(d, puff(q, .7, .15, .17, .12)); d = max(d, puff(q, .56, .1, .13, .09));
  d = max(d, puff(q, .62, .28, .12, .09)); d = max(d, puff(q, .74, .37, .12, .07)); d = max(d, puff(q, .38, .02, .2, .05));
  d = max(d, puff(q, -1.45, .09, .3, .17)); d = max(d, puff(q, -1.33, .26, .15, .12)); d = max(d, puff(q, 1.55, .1, .3, .2));
  d = max(d, puff(q, 1.68, .3, .16, .12)); d = max(d, puff(q, 2.6, .05, .45, .13)); d = max(d, puff(q, -2.5, .05, .45, .15));
  return d;
}
float trail(vec2 p, vec2 a, vec2 b, float w) {
  vec2 e = b - a, d = p - a; float u = clamp(dot(d, e) / dot(e, e), 0., 1.), r = length(d - e * u);
  return smoothstep(w * u + .0007, 0., r) * u * u + .5 * exp(-r / (w * 2.5)) * u * u * u;
}
vec2 bearing(vec3 d) { return vec2(mod(atan(d.x, -d.z) - atan(SUN.x, -SUN.z) + 3.14159, 6.28319) - 3.14159, asin(clamp(d.y, -1., 1.))); }
vec3 skyBase(vec3 d, vec2 q) {
  float y = q.y * 1.65 + .015;
  vec3 c = mix(vec3(1.25, .8, .3), vec3(1., .34, .42), smoothstep(.02, .2, y));
  c = mix(c, vec3(.68, .08, .52), smoothstep(.14, .4, y)); c = mix(c, vec3(.24, .05, .42), smoothstep(.38, .68, y)); c = mix(c, vec3(.035, .025, .18), smoothstep(.64, 1.05, y));
  float sd = acos(clamp(dot(d, SUN), -1., 1.)), sa = atan(q.y - .085, q.x);
  c += vec3(1., .62, .25) * (.55 * exp(-sd / .13) + .2 * smoothstep(.55, .75, noise(vec2(sa * 16., uT * .4))) * exp(-sd / .45));
  return mix(c, vec3(1.75, 1.45, .82), smoothstep(.052, .049, sd));
}
vec3 skyCol(vec3 d) {
  d = turn(d, uSpin);
  vec2 q = bearing(d);
  vec3 c = skyBase(d, q);
  float y = q.y * 1.65, sd = acos(clamp(dot(d, SUN), -1., 1.));
  if (y > .12) {
    vec2 s = vec2(q.x * 3. + uK * .014, q.y * 17. + q.x * 2.3);
    float st = fbm9(s + vec2(fbm(s * 2.), fbm(s * 2. + 3.)));
    c = mix(c, vec3(1., .26, .56), smoothstep(.56, .6, st) * smoothstep(.16, .42, y) * .7);
    c = mix(c, vec3(1.3, .72, .32), smoothstep(.66, .69, st) * smoothstep(.16, .42, y));
    vec2 g = floor(q * 95.); c += step(.972, hash(g)) * smoothstep(.55, .9, y) * smoothstep(.0026, .0004, length(q - (g + .5) / 95.)) * 1.4;
  }
  // the star that split, still falling: two
  vec2 mid = vec2(.08, .56);
  c += vec3(.35, 2., 2.1) * (trail(q, mid, vec2(-.46, .31), .007) + exp(-length(q - vec2(-.46, .31)) / .009));
  c += vec3(2.1, .5, 1.3) * (trail(q, mid, vec2(.44, .26), .007) + exp(-length(q - vec2(.44, .26)) / .009));
  if (heads(q) > -.62 && q.y > -.02) {
    vec2 warp = .08 * (vec2(fbm(q * 11. + uK * .02), fbm(q * 11. + 9. - uK * .015)) - .5);
    float rag = (fbm9((q + warp) * 21.) - .5) * .85 + (noise((q + warp) * 95.) - .5) * .09;
    float t = heads(q + warp) + rag;
    if (t > -.02) {
      vec2 L = normalize(vec2(-q.x, .14 - q.y));
      float near = heads(q + warp + L * .03) + rag * .6, edge = heads(q + warp + L * .009) + rag;
      vec3 body = mix(vec3(.17, .035, .34), vec3(.42, .06, .46), smoothstep(.0, .3, y));
      body = mix(body, vec3(.3, .05, .42), smoothstep(.5, .54, fbm(q * 16. + 4.)));
      vec3 litc = mix(vec3(1.25, .52, .36), vec3(.95, .2, .52), smoothstep(.1, .62, y));
      vec3 cl = mix(body, litc, smoothstep(.2, .14, near));
      cl = mix(cl, vec3(1.6, 1.05, .48), smoothstep(.05, .0, edge) * (.45 + .6 * exp(-sd / .7)));
      c = mix(c, cl, smoothstep(-.012, .006, t));
    }
  }
  if (abs(q.y - .03) < .065) {
    float bank = fbm(vec2(q.x * 6. - uK * .02, q.y * 50.));
    c = mix(c, vec3(.36, .07, .38), smoothstep(.5, .53, bank) * smoothstep(.062, .03, abs(q.y - .03)));
  }
  // the harbour: the town stacked on its headland, the lighthouse, masts
  float a = q.x, e = q.y;
  if (e < .13) {
    float land = .034 * smoothstep(.24, .46, a) * smoothstep(.98, .66, a) + .005 * noise(vec2(a * 60., 1.));
    float n = a * 75., cell = floor(n), h = hash(vec2(cell, 3.)), house = land + .007 + .017 * h, roof = house + .012 * (1. - abs(fract(n) - .5) * 2.);
    float town = step(.28, a) * step(a, .92);
    float spire = step(abs(a - .5), .011 * clamp((.125 - e) / .05, 0., 1.));
    if (e < mix(land, roof, town) || spire > 0. && e > 0.) {
      c = vec3(.155, .045, .26);
      c = mix(c, vec3(1., .4, .5), step(mix(land, roof, town) - .0035, e) * (1. - spire));
      vec2 w = vec2(n * 2., e * 210.);
      if (town > 0. && e < house && hash(floor(w)) > .74 && all(lessThan(abs(fract(w) - .5), vec2(.22, .3)))) c = vec3(2., 1.25, .45);
    }
    float lx = a + .5;
    if (abs(lx) < .0105 - e * .05 && e < .086 && e > 0.) c = step(.5, fract(e * 42.)) > 0. ? vec3(.92, .55, .63) : vec3(.54, .11, .31);
    if (length(vec2(lx, e - .09)) < .0085) c = vec3(2.3, 1.8, .85);
    c += vec3(1.3, .8, .45) * .5 * exp(-abs(e - .09 - lx * .05 * sin(uT * .9)) / (.0016 + abs(lx) * .03)) * exp(-abs(lx) / .14);
    if (length(vec2(lx / 1.9, e)) < .022) c = vec3(.13, .03, .22);
    float i = clamp(floor((a + 2.7) / .66 + .5), 0., 8.), x = -2.7 + .66 * i + .2 * hash(vec2(i, 5)), s2 = .6 + .8 * hash(vec2(i, 8));
    vec2 b = vec2(a - x, e - .004) / s2;
    if (abs(b.x) < .026 - max(0., -b.y) && abs(b.y) < .006 || abs(b.x) < .0012 && b.y > 0. && b.y < .062 || b.y > .01 && b.y < .056 && b.x > 0. && b.x < (.056 - b.y) * .45) c = vec3(.12, .03, .22);
  }
  // as the sea stands up the sky goes dark round a blazing sun: everything that matters is lit from behind
  c *= mix(uShade, 1.02, exp(-sd * 2.6));
  if (uRise > 0.) {
    float sa = atan(q.y - .085, q.x), ray = smoothstep(.46, .72, noise(vec2(sa * 13., uT * 1.1))) * .8 + smoothstep(.55, .8, noise(vec2(sa * 31., uT * 1.7 + 5.))) * .5;
    c *= mix(1., mix(.5, 1.05, exp(-sd * 2.2)), uRise);
    c += vec3(1.5, .92, .42) * uRise * exp(-sd / .22) * (.14 + ray);
  }
  return c;
}
vec3 seaCol(vec3 rd, float tp) {
  vec3 p = uEye + rd * tp;
  float down = -rd.y, fine = exp(-tp * .045);
  vec2 w = vec2(p.x * .8 + uK * .3, p.z * 1.9 - uK * 1.0);
  w.y += .22 * sin(p.x * 1.1 - sign(p.x) * uK * 2.) * smoothstep(0., .6, uDrag);
  float n = fbm(w), n2 = fbm(w * vec2(2.2, 2.5) + vec2(uK * .4, 3.));
  vec3 nr = normalize(vec3((noise(w * 2. + vec2(.18, 0)) - noise(w * 2.)) * .9 * fine, 1., (noise(w * 2. + vec2(0, .18)) - noise(w * 2.)) * .9 * fine));
  vec3 r = reflect(rd, nr); r.y = abs(r.y) + .01; r = normalize(r);
  vec3 c = mix(vec3(.4, .06, .4), vec3(.045, .018, .17), smoothstep(.0, .17, down));
  c = mix(c, vec3(.022, .012, .11), smoothstep(.5, .45, n) * smoothstep(60., 6., tp));
  c = mix(c, vec3(.9, .2, .52), smoothstep(.6, .63, n) * smoothstep(.3, .02, down));
  vec3 rs = turn(r, uSpin);
  vec2 q = bearing(rs);
  c = mix(c, skyBase(rs, q) * vec3(.8, .62, .85), smoothstep(.5, .53, n2 + .18 * smoothstep(.22, .02, down)) * mix(.18, .5, smoothstep(.22, .0, down)));
  float path = exp(-abs(q.x + .1 * (n - .5)) / (.08 + .2 * down));
  c = mix(c, vec3(1.45, .86, .34), smoothstep(.52, .56, n2) * smoothstep(.16, .5, path));
  c += vec3(1., .5, .3) * path * exp(-down / .05) * .45;
  float ridge = abs(sin(length(p.xz * vec2(.7, 1.6)) * 4.2 + uK * 5. + 2.2 * n));
  c = mix(c, vec3(1.25, .8, .85), smoothstep(.14, .03, ridge) * smoothstep(.42, .62, n2) * smoothstep(14., 2., tp) * smoothstep(0., .6, uDrag));
  // the sea pulls: streaks of water torn outward and up into the waves
  if (uRise > 0.) {
    float R = length(p.xz), ang = atan(p.z, p.x);
    float streak = step(.67, noise(vec2(ang * 46., R * .2 - uT * 3.2))) * smoothstep(5., 15., R);
    c = mix(c, c * vec3(.55, .5, .8), uRise * smoothstep(7., 22., R) * (1. - .7 * path));
    c = mix(c, mix(vec3(.55, .16, .62), vec3(1.3, .55, .7), step(.8, noise(vec2(ang * 80., R * .4 - uT * 5.)))), streak * uRise * (1. - .5 * path));
    float foot = R - 23.4 - 2.2 * noise(p.xz * .7 + uT);
    c = mix(c, vec3(1.45, 1.05, 1.), step(abs(foot), .55 * noise(p.xz * 2.3 - uT * 2.)  + .1) * uRise);
  }
  // foam along the foot of the wall and round the posts
  if (tp < 30.) {
    vec3 d = abs(p - wallC()) - wallB(); float f = length(max(d.xz, 0.)) + min(max(d.x, d.z), 0.);
    for (int i = 0; i < int(uNP); i++) f = min(f, length(p.xz - uPost[i].xy) - abs(uPost[i].w));
    float lap = .05 * sin(p.x * 7. + uK * 3.1) + .09 * (n2 - .5);
    c = mix(c, vec3(1.3, .85, .85), smoothstep(.04, .02, abs(f - .07 - lap)) * .95);
    c = mix(c, vec3(1.2, .42, .72), smoothstep(.03, .01, abs(f - .24 - 2. * lap)) * .8);
    if (tp < 20.) { vec2 g = cordsNear(p, r, 6.); c += (AQUA * g.x + PINK * g.y) * .75 * (.35 + step(.47, n2)); }
  }
  // the shock runs out over the water at each of the three hits
  vec3 hits = uT - vec3(10.333, 11.8, 12.542);
  float ang = atan(p.z, p.x), R = length(p.xz * vec2(1, 1.15)) + .9 * (noise(p.xz * 1.1) - .5) + .3 * (noise(p.xz * 4.5) - .5);
  float bite = noise(vec2(ang * 13., R * .9));
  for (int i = 0; i < 3; i++) {
    float age = hits[i];
    if (age < 0. || age > 1.5 || R > 60.) continue;
    float r0 = 2. + age * 10., d = r0 - R;
    // a torn crest of foam, its wake breaking up behind it
    float band = step(abs(d), (.12 + .55 * noise(vec2(ang * 7., float(i) * 9.))) * step(.34, bite)) + step(0., d) * step(d, 2.2) * step(.74 + .1 * d, noise(vec2(ang * 26., R * 2.6)));
    c = mix(c, mix(vec3(.55, 1.6, 1.75), vec3(1.85, .5, 1.1), smoothstep(-2., 2., p.x)), min(band, 1.) * exp(-age * 1.2));
  }
  c *= mix(uShade, 1., path);
  return mix(vec3(.8, .2, .44) * (.75 + .7 * exp(-abs(q.x) * 3.)) * (1. - .45 * uRise), c, exp(-tp * .006));
}

// ---- the sea standing up: a great wave on a cylinder round the pier, one each side of the sun, curling in over them ------------
// its outline, in the units of the harbour's painted wave (v up is negative), the curl at +u
const vec2 WV[23] = vec2[23](vec2(-900, -96), vec2(-720, -60), vec2(-540, -74), vec2(-390, -132), vec2(-290, -150), vec2(-200, -262), vec2(-60, -378), vec2(90, -448), vec2(230, -438), vec2(340, -362), vec2(392, -250), vec2(372, -150), vec2(330, -236), vec2(262, -292), vec2(176, -288), vec2(118, -228), vec2(104, -140), vec2(156, -50), vec2(270, 20), vec2(420, 60), vec2(560, 110), vec2(560, 420), vec2(-900, 420));
float outline(vec2 p) {
  float d = dot(p - WV[0], p - WV[0]), s = 1.;
  for (int i = 0, j = 22; i < 23; j = i, i++) {
    vec2 e = WV[j] - WV[i], w = p - WV[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= WV[i].y, p.y < WV[j].y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  return s * sqrt(d);
}
// the foam's fingers on the lip: root, size, the way it sets off; each hooks over and thins to a point
const vec4 CLAW[9] = vec4[9](vec4(-150, -296, 34, -2.3), vec4(-72, -368, 48, -2.05), vec4(18, -424, 62, -1.85), vec4(112, -450, 74, -1.6), vec4(214, -440, 86, -1.2),
  vec4(304, -394, 80, -.8), vec4(362, -322, 66, -.4), vec4(390, -236, 50, -.05), vec4(380, -166, 34, .3));
float hook(vec2 p, vec2 root, float R, float a, float wide) {
  vec2 n = vec2(cos(a), sin(a)), C = root + R * vec2(-n.y, n.x), q = p - C;
  float a0 = atan(-n.x, n.y), sweep = 3.7, s = mod(atan(q.y, q.x) - a0, 6.28319);
  if (s < sweep) return abs(length(q) - R * (1. - .28 * s / sweep)) - wide * (1. - s / sweep);
  return length(p - root) - wide;
}
float claws(vec2 w, float seed) {
  float d = 1e4, up = smoothstep(.25, .8, uRise), tw = floor(uT * 12.) / 12.;
  if (up <= 0. || w.x < -330. || w.y > 40. || w.y < -640.) return d;
  for (int i = 0; i < 9; i++) {
    vec4 K = CLAW[i];
    float live = sin(tw * 9. + float(i) * 2.3 + seed), R = K.z * .56 * up * (1. + .13 * live), a = K.w + .14 * live;
    d = min(d, hook(w, K.xy, R, a, R * .46));
    d = min(d, hook(w, mix(K.xy, CLAW[min(i + 1, 8)].xy, .5), R * .52, a - .35 * live, R * .2));
    d = min(d, length(w - K.xy - vec2(cos(a - .2), sin(a - .2)) * R * (2.15 + .35 * fract(tw * 2. + float(i) * .37))) - R * .13);
  }
  return d;
}
// R: how far off, H: how high, gap: metres of open sky each side of the sun. Returns the colour, a: covered
vec4 greatWave(vec3 rd, float R, float H, float gap, float seed, float haze, out float t) {
  vec3 E = turn(uEye, uSpin);
  rd = turn(rd, uSpin);
  float a = dot(rd.xz, rd.xz), b = dot(E.xz, rd.xz), h = b * b - a * (dot(E.xz, E.xz) - R * R);
  t = 1e9;
  if (h < 0.) return vec4(0);
  t = (-b + sqrt(h)) / a;
  if (t < 0.) return vec4(0);
  vec3 p = E + rd * t;
  if (p.y < SEA - .2 || p.y > SEA + H * 1.3) return vec4(0);
  float du = mod(atan(p.z, p.x) - SUNAT + 3.14159, 6.28319) - 3.14159, x = abs(du) * R, S = H / 446.;
  vec2 w = vec2(392. - (x - gap) / S, -(p.y - SEA) / (S * max(uRise, .02)));
  float side = du < 0. ? 0. : 1.7;
  w.x += 20. * sin(w.y * .016 + uT * 3.1 + seed + side);
  w.y += 16. * sin(w.x * .013 - uT * 2.6 + seed + side) + 34. * (noise(vec2(w.x * .011 + seed, uT * .8 + side)) - .5);
  w.x = max(w.x, -880.);
  float d = outline(w), pix = t / (360. * uLens) / S; // a sheet pixel here, in the wave's units
  float foam = claws(w, seed);
  vec2 g = floor(w / 34.); vec2 jit = hash2(g + seed);
  float drop = length(w - (g + .2 + .6 * jit) * 34. - vec2(0, 12. * sin(uT * 6. + jit.x * 6.))) - (3. + 9. * hash(g + 3.)) * step(.76, hash(g + 7. + seed));
  bool spray = d > 0. && d < 96. && w.y < -190. && drop < 0.;
  if (d > 0. && foam > 0. && !spray) {
    if (min(d, foam) < 2.8 * pix) return vec4(.04, .012, .09, 1);
    return vec4(0);
  }
  float n = noise(w * .012 + seed), sd = acos(clamp(dot(rd, SUN), -1., 1.));
  vec3 c = mix(vec3(.018, .012, .11), vec3(.04, .07, .32), smoothstep(30., -300., w.y));
  if (d < 0.) {
    float in_ = -d;
    // the back of the wave in three steps of value up to the lip, lines of the flow running through them
    c = mix(c, vec3(.05, .14, .48), step(in_, 190. + 60. * n) * smoothstep(-40., -150., w.y));
    c = mix(c, vec3(.07, .3, .66), step(in_, 74. + 40. * n) * step(w.y, -170.));
    float f = fract(in_ / 40. + .5 * noise(w * .006 + seed) - uT * .55), dash = step(.27, noise(vec2(w.x * .013, w.y * .013) + seed * 3.));
    c = mix(c, in_ < 90. ? vec3(.42, .72, 1.2) : vec3(.12, .3, .74), step(f, .17) * step(in_, 330.) * dash);
    c = mix(c, vec3(.03, .008, .1), step(length((w - vec2(150., -175.)) / vec2(110., 120.)), 1. + .3 * n) * step(40., in_) * .85);
    // the sun comes through where the water is thin
    float thin = smoothstep(125., 12., in_) * smoothstep(-130., -300., w.y) * (.45 + .75 * exp(-sd / .55));
    c = mix(c, mix(vec3(.04, .34, .7), vec3(.3, .72, 1.12), step(in_, 46. + 30. * noise(w * .03 - uT))), clamp(thin, 0., .92));
  }
  // the foam along the lip, then the clumps
  float lipN = noise(vec2(w.x * .045, w.y * .045 + uT * 3.));
  bool white = d <= 0. && -d < 10. + 30. * lipN && w.y < -150.;
  if (white || foam < 0. || spray) {
    // two flat tones of foam and its ink: white, the underside of each finger in violet
    c = foam < 0. && claws(w + vec2(9, -13), seed) > 0. ? vec3(.62, .42, .9) : vec3(1.42, 1.2, 1.12);
    if (foam < 0. && foam > -3.4 * pix) c = vec3(.1, .03, .2);
  } else if (abs(d) < 3.4 * pix || foam > 0. && foam < 3.4 * pix) c = vec3(.04, .012, .09);
  c = mix(c, vec3(.9, .34, .56) * (.7 + .8 * exp(-sd / .4)), haze);
  // mist round its foot
  c = mix(c, vec3(.85, .3, .62), smoothstep(3.4, .2, p.y - SEA + 2. * (noise(vec2(du * R * .5, uT)) - .5)) * .65);
  return vec4(c, 1);
}
vec3 glowNear(vec3 p) { vec2 g = vec2(0); g = cordsNear(p, vec3(0, 1, 0), 3.); return AQUA * g.x + PINK * g.y; }
vec4 shade(vec3 rd, float px) {
  vec3 p = uEye + rd * gT;
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  float hatch = step(fract((s.x + s.y) / 7.), .34);
  vec3 c, n = gN;
  if (gKind == 1) {
    // a drawn rope, as the film's flat ones: one colour, one hard shade, the twists inked, no shine
    vec3 ba = gB - gA; float u = clamp(dot(p - gA, ba) / max(dot(ba, ba), 1e-7), 0., 1.);
    n = normalize(p - gA - ba * u);
    float col = gS.w, len = mix(gS.x, gS.y, u), kk = uN[gRope].w;
    vec3 d = normalize(ba), v = normalize(-rd - d * dot(-rd, d)), side = cross(d, v);
    float a = dot(n, side), f = fract(len * kk * 1.15 - abs(a) * .5);
    vec3 base = col < .5 ? vec3(.16, .93, .97) : col < 1.5 ? vec3(1.05, .22, .58) : vec3(1.4, 1.25, 1.2);
    vec3 dark = col < .5 ? vec3(.02, .36, .56) : col < 1.5 ? vec3(.52, .04, .36) : vec3(.66, .4, .7);
    float l = step(-.12, dot(n, KEY));
    c = mix(dark, base, l);
    c = mix(c, mix(base, vec3(1.25), .5), step(.34, f) * step(f, .62) * step(.12, dot(n, KEY) - .35) * step(abs(a), .62));
    c = mix(c, dark * .25, step(f, .1) * step(.08, abs(a)));
    c += base * .14 * (uGlow - 1.);
    return vec4(c, 1.);
  }
  float l = step(.12, dot(n, KEY)) * (shaded(p + n * .02) ? 0. : 1.);
  float face = 1. + dot(rd, n), rim = step(.6, face) * step(-.2, dot(n, normalize(SUN + vec3(0, .75, 0))));
  float brush = noise(vec2(dot(p, vec3(9, 2, 7)), p.y * 34. + p.x * 6.));
  if (gKind == 2) {
    float row = floor((p.y + .08) / .2), bx = p.x / .56 + mod(row, 2.) * .5, id = hash(vec2(floor(bx), row * 7.));
    vec3 tone = id < .33 ? vec3(.3, .09, .31) : id < .66 ? vec3(.25, .065, .29) : vec3(.2, .05, .27);
    bool top = n.y > .65;
    float joint = top ? step(fract(p.x / .78 + .03 * noise(p.xz * 6.)), .025) + step(abs(p.z + .03 * noise(p.xz * 4.)), .012) : step(fract(bx), .035) + step(fract((p.y + .08) / .2), .09);
    c = top ? mix(vec3(.13, .035, .2), tone, step(.66, hash(vec2(floor(p.x / .78), 3.))) * .7) : tone;
    c *= mix(.42, 1., l) * (.86 + .28 * brush);
    c = mix(c, vec3(.05, .02, .1), min(joint, 1.) * .8);
    c *= 1. - .25 * hatch * (1. - l);
    if (top) {
      vec3 rr = turn(reflect(rd, vec3(0, 1, 0)), uSpin);
      float band = fbm(vec2(p.x * 1.1, p.z * 9. - uK * .8));
      c = mix(c, skyBase(rr, bearing(rr)) * .5, smoothstep(.62, .64, band));
      c = mix(c, vec3(1.3, .8, .82), smoothstep(.01, .004, abs(band - .42)) * .6);
      c = mix(c, vec3(1.45, .72, .45), step(.56, abs(p.z + .02 * noise(p.xz * 9.))));
      rim = 0.;
    } else c = mix(c, vec3(1.45, .72, .45), step(.34, p.y) * step(p.y, .41));
  } else if (gKind == 4) {
    float cage = step(abs(fract((p.x + p.z) * 17.) - .5), .07) + step(.82, fract(p.y * 13.));
    return vec4(mix(vec3(2.4, 1.65, .72), vec3(.12, .03, .14), min(cage, 1.)), 1.);
  } else {
    vec4 P = uPost[gPost];
    float ang = atan(n.z, n.x), grain = noise(vec2(ang * 9. + P.x * 7., p.y * 2.5 + .5 * noise(p.xz * 30.))), split = noise(vec2(ang * 23. + P.y * 5., p.y * 7.));
    c = mix(vec3(.075, .02, .14), vec3(.27, .065, .31), l);
    c = mix(c, vec3(.04, .01, .085), step(.6, grain));
    c = mix(c, vec3(.56, .15, .45), step(.72, split) * (.4 + .6 * l));
    c *= 1. - .3 * hatch * (1. - l);
    if (n.y > .75) c = mix(vec3(.6, .22, .42), vec3(.2, .05, .22), step(.6, fract(length(p.xz - P.xy) * 34. + .5 * split)));
    if (abs(p.y - P.z + .2 + .012 * (split - .5)) < .085 && n.y < .5) {
      float turn = (p.y - P.z) * 34. + ang * .45, f = fract(turn);
      c = mix(vec3(.28, .09, .27), vec3(.9, .56, .46), .25 + .5 * l + .25 * step(.55, f)) * (1. - .14 * step(.8, fract(turn * .5 - ang * 2.3)));
      c = mix(c, vec3(.06, .012, .09), step(f, .22));
    }
    c = mix(c, vec3(1.55, .72, .36), rim);
  }
  c = mix(c, vec3(1.3, .55, .5), rim * .8);
  c += glowNear(p) * .3 * (.4 + .6 * step(0., n.y + .3));
  return vec4(mix(c, vec3(.9, .28, .48) * (1. - .4 * uRise), (1. - exp(-max(gT - 5., 0.) * .03)) * .85), 1.);
}
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.);
  float cz = dot(rd, uFwd), tf = uRange.y / cz, px = 1. / 360. / uLens, w = uInk * px;
  bool front = uRange.y < 1e4;
  vec3 n;
  float tb = boxHit(uEye, rd, wallC(), wallB(), n);
  if (tb > 0.) { gT = tb; gKind = 2; gN = n; }
  else { float t2 = boxHit(uEye, rd, wallC(), wallB() + w * 4., n); if (t2 > 0.) gInk = t2; }
  posts(uEye, rd, w);
  cords(uEye, rd, w);
  float tp = rd.y < -1e-4 ? (SEA - uEye.y) / rd.y : 1e9;
  if (tp < 0.) tp = 1e9;
  bool hit = gKind > 0 && gT < tp && gT < tf;
  bool inked = gInk < min(min(gT - (gKind == 1 ? .27 : .02), tp), tf); // a rope's own bends stay unlined
  if (front && !hit && !inked) discard;
  vec3 c;
  float end = min(gT, tp);
  // the great waves, behind everything that stands on the water
  vec4 sea1 = vec4(0); float tw = 1e9;
  if (!front && !hit && !inked && uRise > .02) {
    sea1 = greatWave(rd, 24., 22., 8.6, 0., 0., tw);
    if (sea1.a < .5 || tw > tp) sea1 = greatWave(rd, 37., 38., 4., 2.1, .3, tw);
    if (tw > tp) sea1 = vec4(0);
  }
  if (uFlat > .5) {
    vec3 fg = uFlat > 1.5 ? vec3(1.15, 1.1, 1.15) : vec3(.04, .015, .07);
    o = vec4(inked || hit ? fg : uFlat > 1.5 ? vec3(.02, .008, .045) : vec3(1.2, 1.18, 1.2), 1);
    return;
  }
  if (inked) c = vec3(.04, .015, .07);
  else if (hit) c = shade(rd, px).rgb;
  else if (sea1.a > .5) c = sea1.rgb;
  else if (tp < 1e8) c = seaCol(rd, tp);
  else c = skyCol(rd);
  if (!front) {
    if (!(hit && gKind == 1) && !inked) {
      // the backdrop steps down behind the figures, so their shapes read first
      float aura = 0.;
      for (int i = 0; i < 2; i++) if (uHalo[i].z > 0.) aura = max(aura, smoothstep(1.3, .35, length((s - uHalo[i].xy) / uHalo[i].zw)));
      float grey = dot(c, vec3(.3, .55, .15));
      c = mix(c, mix(vec3(grey), c, .75) * .55, aura * .75);
      if (!hit) c = mix(c, mix(vec3(grey), c, .9) * .78, uDim * smoothstep(1.5, .6, grey));
    }
    c += (AQUA * gGlow.x + PINK * gGlow.y) * .15 * uGlow * (hit && gKind == 1 ? 0. : 1.);
    for (int i = 0; i < 2; i++) {
      if (uHead[i].w <= 0.) continue;
      vec3 v = uHead[i].xyz - uEye; float along = dot(v, rd);
      if (along < 0. || along > end + .3) continue;
      float d = length(v - rd * along);
      c += vec3(1.6, 1.7, 1.8) * exp(-d * 22.) + (i == 0 ? AQUA : PINK) * exp(-d * 5.) * .8;
    }
  }
  o = vec4(c, 1);
}`;

// ---- the cords as runs of points --------------------------------------------------------------------------------------------------
const AXY = 1.65, W = [[0, 0.6428, 0.766], [0, 0.766, -0.6428]], NORM = [[0, -0.766, 0.6428], [0, 0.6428, 0.766]];
// a teardrop of half width H and length L, walked from the far side of its belly: (across, along) at length lam
function drop(H, L) {
  const r2 = 0.25, h = Math.max(L - r2 - H, 0.3), b = clamp((H - r2) / h, -0.9, 0.9), a = Math.sqrt(1 - b * b), th = Math.PI - Math.acos(b), S = H * th + a * h + r2 * Math.acos(b);
  return { P: 2 * S, at: (lam) => {
    const s = lam <= S ? lam : 2 * S - lam, side = lam <= S ? 1 : -1;
    let q;
    if (s < H * th) q = [H * Math.sin(s / H), -H * Math.cos(s / H)];
    else if (s < H * th + a * h) q = [H * a - (s - H * th) * b, H * b + (s - H * th) * a];
    else { const f = Math.acos(b) - (s - H * th - a * h) / r2; q = [r2 * Math.sin(f), h + r2 * Math.cos(f)]; }
    return [side * q[0], q[1] + H];
  } };
}
const data = new Float32Array(192 * 4), runs = new Float32Array(24 * 4), balls = new Float32Array(24 * 4), norms = new Float32Array(24 * 4), piles = new Float32Array(40 * 4);
// a cord's points [x, y, z, length] cut into short runs, each with its ball
function pack(cords) {
  let n = 0, g = 0;
  for (const { pts, col, r, normal, kk = 3.4, glow = 0.45 } of cords) {
    for (let i = 0; i < pts.length - 1 && g < 24; i += 8) {
      const run = pts.slice(i, i + 9), mid = [0, 1, 2].map((j) => run.reduce((a, p) => a + p[j], 0) / run.length);
      run.forEach((p, j) => data.set(p, (n + j) * 4));
      runs.set([n, run.length, col, r], g * 4);
      balls.set([...mid, Math.max(...run.map((p) => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]))) + r + (col < 2 ? glow : 0.03)], g * 4);
      norms.set([...normal, kk], g * 4);
      n += run.length; g++;
    }
  }
  return g;
}
// the two loops and the lines from the fists: thrown (length so far), locked, cinched
function rig(t, { half, over, radius, tremble, thrown, hands, drag }) {
  const cords = [], heads = [];
  for (const side of [0, 1]) {
    const H = half[side], L = 2.7 + over + (side ? drag * 0.45 : 0), d = drop(H, L), N = 46, sgn = side ? -1 : 1, x0 = side ? 2.7 + drag * 0.45 : -2.7;
    const world = (lam) => {
      const [w, along] = d.at(lam), k = tremble * Math.sin(lam * 5 + t * 75 + side * 2) * Math.sin((Math.PI * lam) / d.P);
      return [x0 + sgn * along + W[side][0] * w + NORM[side][0] * k, AXY + W[side][1] * w + NORM[side][1] * k, W[side][2] * w + NORM[side][2] * k, lam];
    };
    const end = Math.min(d.P, thrown), pts = [];
    for (let i = 0; i <= N; i++) { const lam = (d.P * i) / N; if (lam >= end) break; pts.push(world(lam)); }
    pts.push(world(end));
    cords.push({ pts, col: side, r: radius, normal: NORM[side], kk: Math.round(3.4 * d.P) / d.P });
    heads.push(thrown < d.P ? [...pts[pts.length - 1].slice(0, 3), 1] : [0, 0, 0, 0]);
    const h = hands[side], e = [x0, AXY, 0], len = Math.hypot(e[0] - h[0], e[1] - h[1], e[2] - h[2]), tail = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, k = Math.sin(Math.PI * u) * tremble;
      tail.push([mix3(h[0], e[0], u), mix3(h[1], e[1], u) + k * Math.sin(u * 7 - t * 68), mix3(h[2], e[2], u) + k * Math.sin(u * 11 + t * 57), (u - 1) * len]);
    }
    cords.push({ pts: tail, col: side, r: radius * 0.92, normal: NORM[side] });
  }
  return { cords, heads };
}
const mix3 = (a, b, u) => a + (b - a) * u;
// fibres torn out of the braid as it is snatched tight
function frays(t, from) {
  const age = t - SNAP;
  if (age < 0 || age > 0.5) return [];
  const open = outCubic(age / 0.25), thin = 1 - smooth(0.2, 0.5, age);
  return Array.from({ length: 6 }, (_, i) => {
    const at = from[(5 + i * 6) % (from.length - 1)], d = unit([hash(i + 3) - 0.5, hash(i + 9) - 0.4, hash(i + 15) - 0.5]), L = (0.35 + 0.65 * hash(i + 21)) * open;
    const pts = Array.from({ length: 6 }, (_, j) => { const u = j / 5; return [at[0] + d[0] * L * u + 0.09 * Math.sin(u * 7 - t * 30 + i) * u, at[1] + d[1] * L * u - 0.5 * age * age * u + 0.09 * Math.cos(u * 6 - t * 27 + i) * u, at[2] + d[2] * L * u, u]; });
    return { pts, col: i % 3 === 0 ? 2 : i % 2, r: 0.024 * thin * (0.6 + hash(i)), normal: [0, 1, 0] };
  });
}
// the mooring posts: three rows going away into the dusk, tiny under the waves. x, z, top, radius (-: a lantern)
const PILES = [[-4.4, 1.9, 0.1, 12], [-9, 2.7, 0.115, 13], [-16, 3.6, 0.13, 14]].flatMap(([z, gap, r, n], k) => Array.from({ length: n }, (_, i) => {
  const id = i - Math.floor(n / 2), h = hash(id * 3.1 + k * 17);
  const x = id * gap + (h - 0.5) * 0.5, y = z + (hash(id + k * 5 + 9) - 0.5) * 1.1, pile = [x, y, 0.6 + 1.25 * h * h, h > 0.8 ? -r : r];
  return h < 0.3 && k < 2 ? [pile, [x + 0.24, y - 0.12, 0.45 + h, r * 0.8]] : [pile];
}).flat()).slice(0, 40);
PILES.forEach((p, i) => piles.set(p, i * 4));

export const load = (F) => { F.knot = F.g.pass(SCENE); };
// the space, behind; with far, only what of it is nearer than that, over what is painted
function render(F, v, o, far = 1e4) {
  const { f, r, u, lens } = basis(v), prog = F.knot;
  F.g.draw(prog, F.paint, { ...o, uEye: v.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uRange: [0.05, far], uJolt: F.jolt, uInk: 2.3 }, far < 1e4 ? "over" : null);
}
function upload(F, cords, heads, halos) {
  const gl = F.g.gl, u = F.knot.u, g = pack(cords);
  gl.useProgram(F.knot.p);
  gl.uniform4fv(u.uP, data); gl.uniform4fv(u.uR, runs); gl.uniform4fv(u.uS, balls); gl.uniform4fv(u.uN, norms); gl.uniform4fv(u.uPost, piles); gl.uniform4fv(u.uHead, heads.flat());
  gl.uniform4fv(u.uHalo, halos.flat());
  return { uNR: g, uNP: PILES.length };
}

// ---- the take ------------------------------------------------------------------------------------------------------------------
export const FROM = 9.55, TO = 13.5;
const LOCK = 248 / 24, TAKE = 11.8, SNAP = 301 / 24;
// t, eye, what it looks at, bank, and 1 to come to rest there. Two takes, the cut between them inside the snap's impact frames:
// behind him, round to the lock, a low sweep back to his side while the drops hang, in on his eyes, yanked out as the sea stands up
const CAM = [
  [9.55, -7.6, 2.2, 1.7, -1.0, 1.05, -0.15, -0.13],
  [9.8, -6.6, 2.0, 2.7, -0.8, 1.1, -0.2, -0.08],
  [10.05, -4.6, 1.5, 4.9, -0.9, 1.45, -0.1, 0.02],
  [10.333, -2.4, 1.0, 6.25, -1.0, 1.6, 0, -0.02],
  [10.75, -3.9, 0.55, 5.4, -1.25, 1.75, 0, -0.09],
  [11.2, -5.3, 0.8, 3.5, -1.3, 1.9, -0.1, 0.03],
  [11.6, -4.95, 1.8, 1.5, -3.4, 2.02, -0.15, -0.11, 1],
  [11.79, -4.85, 1.8, 1.35, -3.4, 2.03, -0.15, -0.12, 1],
  [11.94, -5.35, 0.6, 4.25, -0.45, 2.3, -0.35, 0.04, 1],
  [12.54, -5.05, 0.48, 3.95, -0.3, 2.5, -0.4, -0.03],
];
const HERO = [
  [12.542, -3.75, 0.5, 3.5, -2.8, 1.76, 0, -0.11],
  [12.8, -4.15, 0.55, 3.35, -2.85, 1.73, 0, -0.06],
  [13.2, -4.6, 0.68, 3.1, -2.9, 1.72, 0, 0.02],
  [13.5, -4.75, 0.72, 3.0, -2.9, 1.71, 0, 0.07],
];
const FOV = [[9.55, 42], [10.05, 48], [10.333, 48], [10.75, 50], [11.2, 48], [11.6, 41], [11.79, 39], [11.94, 57], [12.54, 52]];
const FOVH = [[12.542, 57], [13.5, 50]];
const keys = (list, t) => { let i = 0; while (i < list.length - 2 && t >= list[i + 1][0]) i++; const [a, x] = list[i], [b, y] = list[i + 1]; return x + (y - x) * smooth(a, b, t); };
export function view(t) {
  const cam = t >= SNAP ? HERO : CAM;
  let i = 0;
  while (i < cam.length - 2 && t >= cam[i + 1][0]) i++;
  const a = cam[i], b = cam[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  const slope = (j, n) => { const p = cam[Math.max(0, j - 1)], q = cam[Math.min(cam.length - 1, j + 1)]; return cam[j][8] ? 0 : (q[n] - p[n]) / (q[0] - p[0]); };
  const v = [1, 2, 3, 4, 5, 6, 7].map((n) => (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * h * slope(i, n) + (3 * u2 - 2 * u3) * b[n] + (u3 - u2) * h * slope(i + 1, n));
  return { eye: v.slice(0, 3), to: v.slice(3, 6), roll: v[6], fov: keys(t >= SNAP ? FOVH : FOV, t) };
}
// the snap's two impact frames are drawn from under him
const POSTER = { eye: [-3.65, 0.42, 3.5], to: [-2.7, 1.8, 0], roll: -0.17, fov: 59 };
// the water's clock: it all but stops between the lock and the pull
const clock = (t) => { const a = 10.4, b = 11.78; return t < a ? t : t < b ? a + (t - a) * 0.14 : a + (b - a) * 0.14 + (t - b); };
const dragOf = (t) => 1.25 * outCubic(ramp(TAKE, 13.2, t)) + 0.35 * outCubic(ramp(SNAP, SNAP + 0.25, t));
// how far the sea has stood up: it gathers while the knot holds its breath, then goes up all at once
const riseOf = (t) => 0.3 * smooth(11.0, TAKE, t) + 0.7 * outBack(ramp(TAKE, 12.2, t)) + 0.06 * (t >= SNAP ? Math.exp(-(t - SNAP) * 6) : 0);
const frames = (t, t0, n) => { const f = Math.round(t * 24) - Math.round(t0 * 24); return f >= 0 && f < n; };
const unit = (v) => v.map((x) => x / Math.hypot(...v));
// the point of the world that shows at a point of the sheet, z metres deep
const back = (v, x, y, z) => { const { f, r, u, lens } = basis(v), a = ((x - 640) / 360 / lens) * z, b = ((360 - y) / 360 / lens) * z; return v.eye.map((e, i) => e + f[i] * z + r[i] * a + u[i] * b); };

// ---- the two of them -----------------------------------------------------------------------------------------------------------
const TALL = 2.12;
const bend = (t, list) => act(t, { x: 640, foot: 1310, top: -100, keys: [[0, 0, 0, 0], ...list], snap: 4.5 });
const step = (t, list) => { const d = twos(t); let v = list[0][1]; for (let i = 1; i < list.length; i++) { const [a, pose, len = 0.18] = list[i]; if (d >= a) { const u = outBack(ramp(a - 1 / 12, a + len, d)); v = v.map((x, j) => x + (pose[j] - x) * u); } } return v; };
const disc = (x, y, r, n = 9) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.2832), y + r * Math.sin((i / n) * 6.2832)]);
function actor(F, v, t, feet, { mine, behind }) {
  const who = mine ? T.PAL : T.PARTNER, cam = stand(F, v, feet, { ax: 640, foot: 700, px: 600, m: TALL });
  if (cam.z < 0.35) return null;
  const place = T.place(640, 700, 600), k = T.inkFor(clamp(cam.zoom * 600, 0, 1400)), side = mine ? 1 : -1;
  const lean = mine ? step(t, [[0, [0.02]], [TAKE, [-0.14]], [12.2, [-0.09]], [SNAP, [-0.19]], [13.05, [-0.12]]])[0] : step(t, [[0, [-0.02]], [TAKE, [0.2]], [12.25, [0.08]], [SNAP, [0.24]]])[0] * -1;
  const A = bend(t, mine ? [[9.6, 0.09, 0.02, 0.03], [LOCK, -0.07, 0.06, -0.03], [10.75, -0.02, 0.02, 0], [TAKE, 0.07, 0.01, 0.02], [11.98, -0.11, 0.07, -0.04], [SNAP, 0.06, 0.02, 0.02], [12.75, -0.12, 0.09, -0.05]] : [[LOCK, -0.06, 0.05, -0.02], [10.8, 0, 0.01, 0], [TAKE, 0.13, 0.01, 0.04], [12.2, -0.06, 0.08, -0.02], [SNAP, 0.16, 0.03, 0.05]]);
  // he turns on his heel as the lens comes round: narrow, swap the drawing, wide
  const turn = 1 - 0.65 * clamp(1 - Math.abs(t - 9.9375) / 0.11);
  const flip = mine ? (x, y) => [640 + (x - 640) * turn, y] : (x, y) => [1280 - x, y];
  const c = Math.cos(lean), s = Math.sin(lean), tilt = (x, y) => [640 + (x - 640) * c - (y - 700) * s, 700 + (x - 640) * s + (y - 700) * c];
  const inside = (P, draw) => P.with(flip, () => P.with(tilt, () => P.with(place, () => P.with(A, draw))));
  let grip, body, over;
  if (behind) {
    const hand = step(t, [[0, [1070, 520]], [9.62, [1010, 590]], [9.8, [990, 610]]]);
    grip = [hand[0] + 34, hand[1]];
    body = (P) => inside(P, () => rear(P, { t: twos(t), who, hand, k, side, wind: 2.4, watch: true, nod: -0.06 }));
    over = (P) => inside(P, () => rearFist(P, { hand, who, k }));
  } else {
    const [rx, ry] = mine
      ? step(t, [[0, [150, -150]], [LOCK, [40, -30]], [10.55, [0, 0]], [TAKE, [110, -50]], [12.0, [-60, 40]], [SNAP, [130, -90]], [12.85, [-40, 30]], [13.2, [110, -80]]])
      : step(t, [[0, [20, -40]], [LOCK, [50, -20]], [10.55, [0, 0]], [TAKE, [130, -60]], [12.1, [-20, 20]], [SNAP, [150, -40]]]);
    const arms = [[[650 + rx / 2, 668 + ry / 2], [916 + rx, 640 + ry]], [[902 + rx / 2, 548 + ry / 2], [994 + rx, 598 + ry]]];
    grip = [T.HOLD[0] + rx, T.HOLD[1] + ry];
    const expr = mine ? (t < LOCK ? "shout" : t < TAKE ? "power" : t < 12.7 ? "grit" : "shout") : t < TAKE ? "calm" : "grit";
    const face = mine ? { glow: t < TAKE ? 0.9 : 0.75, yaw: step(t, [[0, [0.2]], [10.55, [-0.12]], [TAKE, [0.2]], [12.72, [-0.22]]])[0], pitch: step(t, [[0, [-0.03]], [TAKE, [0.1]], [12.72, [-0.07]]])[0], roll: -0.07 } : {};
    body = (P) => inside(P, () => T.figure(P, { t: twos(t), pose: "haul", arms, expr, link: false, k, wind: t < LOCK ? 2.4 : t < TAKE ? 1 : 2.4, ...face, ...(!mine && { pal: who, hair: HAIR, side }) }));
    over = (P) => inside(P, () => P.with((x, y) => [x + rx, y + ry], () => T.grip(T.weigh(P, k), who.cord, who)));
  }
  // it stands in the flood: its shadow on the stone, water breaking round the boots
  const ground = (P) => {
    P.fill(Array.from({ length: 14 }, (_, i) => [640 + 150 * Math.cos(i * 0.449), 703 + 22 * Math.sin(i * 0.449)]), { col: "#12031f", a1: 0.6, soft: 14, wob: 0 });
    for (let i = 0; i < 9; i++) {
      const u = (twos(t) * 2.4 + hash(i + side * 3)) % 1, d = (i - 4) / 4, x = 640 + d * (95 + 70 * u), y = 706 - 90 * hash(i + 3) * u * (1 - u), r = (5 + 7 * hash(i)) * (1 - u);
      if (r > 1.5) P.line([[x - d * r * 2.4, y + r], [x, y]], [0, r * 1.8], "#ffe4d2", { wob: 0 });
    }
    P.line([[470, 704], [560, 722], [710, 724], [815, 700]], [0, 7, 7, 0], "#ffe4d2", { a1: 0.9 });
  };
  // under the wave: the power he holds stands up off him
  const aura = (P) => {
    P.fill(Array.from({ length: 24 }, (_, i) => [650 + 195 * Math.cos(i * 0.2618), 420 + 300 * Math.sin(i * 0.2618)]), { col: [0.3, 1.5, 1.7], add: 0.95, soft: 150, a1: 0.2, wob: 0 });
    for (let i = 0; i < 16; i++) {
      const u = (t * 1.6 + hash(i + 70)) % 1, x = 650 + (hash(i + 71) - 0.5) * 440, y = 720 - 620 * u - 60 * hash(i + 72), len = (60 + 120 * hash(i + 73)) * Math.sin(Math.PI * u);
      if (len > 14) P.line([[x, y + len], [x + 6 * Math.sin(u * 9 + i), y]], [0, 10 * (1 - u) + 2, 0], i % 3 ? [0.6, 1.9, 2.1] : [2.1, 1.9, 1.3], { add: 0.8, a1: 0.7, wob: 0 });
    }
  };
  const inner = body, outer = over, glowAt = place(...A(...grip)), power = mine && t >= 11.3;
  body = (P) => { if (power) aura(P); P.with(flip, () => ground(P)); inner(P); };
  over = (P) => { outer(P); P.with(flip, () => P.with(tilt, () => P.fill(Array.from({ length: 12 }, (_, i) => [glowAt[0] + 26 * Math.cos(i * 0.524), glowAt[1] + 26 * Math.sin(i * 0.524)]), { col: mine ? [0.4, 1.6, 1.8] : [1.8, 0.4, 1], add: 0.9, soft: 40, a1: 0.22, wob: 0 }))); };
  // the end of the cord: where the drawn fist is, a little nearer than the body
  const [gx, gy] = flip(...tilt(...place(...A(...grip)))), cz = Math.cos(cam.roll) * cam.zoom, sz = Math.sin(cam.roll) * cam.zoom;
  const sx = 640 + cam.sx - F.jolt[0] + cz * (gx - 640) - sz * (gy - 700), sy = 360 + cam.sy - F.jolt[1] + sz * (gx - 640) + cz * (gy - 700);
  // where it shows on the sheet, for the backdrop to step down behind it
  const mid = at(v, [feet[0], feet[1] + 1.25, feet[2]]);
  return { z: cam.z, cam, body, over, hand: back(v, sx, sy, cam.z - 0.06), halo: [mid.x, mid.y, mid.k * 0.95, mid.k * 1.55] };
}
// every colour drawn through it goes to one: a figure as a single shape
const solid = (P, col) => ({
  fill: (q, o = {}) => P.fill(q, { ...o, col, col2: undefined, shade: undefined, rim: undefined, ink: col, add: 0, a1: o.add || o.soft > 2 ? 0 : 1, tex: 0 }),
  line: (q, w, c, o = {}) => P.line(q, w, col, { ...o, add: 0, a1: o.add || o.soft > 2 ? 0 : 1 }),
  with: (g, d) => P.with(g, d),
});

// ---- what hangs in the air ------------------------------------------------------------------------------------------------------
const DROPS = Array.from({ length: 300 }, (_, i) => ({ p: [-9 + 18 * hash(i + 1), 4 * hash(i + 2), -3.5 + 9.5 * hash(i + 3)], r: 0.005 + 0.022 * hash(i + 4) ** 3, k: i % 5 }));
const TONE = [[0.65, 1.9, 2], [2, 0.7, 1.3], [2, 1.6, 1]];
function drops(P, v, t, lo, hi) {
  const w = clock(t);
  DROPS.forEach(({ p, r, k }, i) => {
    const y = 0.32 + ((p[1] + w * (0.1 + 0.3 * hash(i + 6))) % 4);
    const a = at(v, [p[0] + 0.12 * Math.sin(w * 1.3 + i), y, p[2] + 0.1 * Math.cos(w * 1.1 + i)]);
    // none close to the lens: a blurred blob there hides a face
    if (a.z < Math.max(lo, 1.7) || a.z >= hi || a.x < -60 || a.x > 1340 || a.y < -60 || a.y > 780) return;
    const R = Math.min(15, r * a.k), near = clamp((R - 7) / 14);
    if (R < 0.7) return;
    if (k < 3) P.fill(disc(a.x, a.y, R, 7), { col: TONE[k], add: 0.55, soft: R * (0.55 + near), a1: 0.9 - 0.4 * near, wob: 0 });
    else {
      // a bead of water: inked, the dusk caught in its foot
      P.fill(disc(a.x, a.y, R, 10), { col: "#7a2a9a", ink: "#1a0c2a", inkW: Math.min(2.4, R * 0.22), shade: "#ffd2c4", shadeW: R * 0.7, a1: 0.92 - 0.35 * near, wob: 0.3 });
      P.fill(disc(a.x - R * 0.32, a.y - R * 0.36, R * 0.26, 6), { col: [2.2, 2.1, 2], a1: 1 - 0.4 * near, wob: 0 });
    }
  });
}
// water and light thrown from a point of the world
function throwOut(P, v, age, from, n, speed, seed, size) {
  if (age < 0 || age > 1.3) return;
  for (let i = 0; i < n; i++) {
    const d = unit([hash(i + seed) - 0.5, hash(i + seed + 7) - 0.35, hash(i + seed + 13) - 0.5]), go = speed * (0.3 + hash(i + seed + 19)) * (1 - Math.exp(-age * 3)) / 3;
    const p = (g, e) => [from[0] + d[0] * g, from[1] + d[1] * g - 1.6 * e * e, from[2] + d[2] * g];
    const a = at(v, p(go, age)), b = at(v, p(go * 0.86, age - 0.03));
    if (a.z < 1.2 || b.z < 1.2) continue;
    const R = Math.min(12, size * (0.3 + hash(i + seed + 23) ** 2) * a.k * (1 - age / 1.3));
    if (R > 0.8) P.line([[b.x, b.y], [a.x, a.y]], [0, R * 2], i % 3 === 0 ? [1.7, 1.5, 1.45] : i % 3 === 1 ? [0.7, 1.8, 1.9] : [1.9, 0.6, 1.2], { wob: 0 });
  }
}
// the knot blazing: long thin rays and a hot heart, where the two loops bite
function flare(P, x, y, r, k, t) {
  if (k <= 0.01) return;
  for (let i = 0; i < 4; i++) {
    const a = i * 1.5708 + 0.5 + 0.06 * Math.sin(t * 9 + i), len = r * (i % 2 ? 0.65 : 1) * (1 + 0.08 * Math.sin(t * 31 + i * 2));
    P.line([[x, y], [x + Math.cos(a) * len, y + Math.sin(a) * len]], [13 * k, 0], [2.4, 2.1, 1.7], { add: 0.9, wob: 0, soft: 2 });
  }
  P.fill(disc(x, y, r * 0.16, 14), { col: [2.2, 1.9, 1.6], add: 0.8, soft: r * 0.3, a1: 0.7 * k, wob: 0 });
}

export function shot(F, t) {
  const v = frames(t, SNAP, 2) ? POSTER : view(t), drag = dragOf(t), flat = frames(t, LOCK, 1) || frames(t, SNAP, 1) ? 1 : frames(t, LOCK + 1 / 24, 1) || frames(t, SNAP + 1 / 24, 1) ? 2 : 0;
  const rise = riseOf(t), hero = t >= SNAP;
  const spin = (-1.824 - Math.atan2(v.to[2] - v.eye[2], v.to[0] - v.eye[0]) - (hero ? 0.46 : 0.07 + 0.15 * smooth(TAKE, 11.95, t))) * (hero ? 1 : smooth(LOCK, 11.1, t));
  const me = actor(F, v, t, [-3.9, 0.42, 0], { mine: true, behind: t < 9.93 }), you = actor(F, v, t, [3.9 + drag, 0.42, 0], { mine: false, behind: false });
  // the loops: thrown wide, locked with a kick, cinched by the sea and again
  const after = t - LOCK, kick = after > 0 ? Math.exp(-after * 4.5) * Math.sin(after * 24) : 0;
  const pulled = outBack(ramp(TAKE, TAKE + 0.22, t)), broke = outBack(ramp(SNAP, SNAP + 0.17, t)), ring = t > SNAP ? Math.exp(-(t - SNAP) * 5) : 0;
  const half = t < LOCK ? 1.55 - 0.2 * ramp(9.55, LOCK, t) : 1.14 + 0.2 * kick - 0.17 * pulled - 0.19 * broke + 0.06 * ring * Math.sin((t - SNAP) * 40);
  const over = t < LOCK ? 0.8 : 0.42 - 0.1 * kick - 0.05 * pulled - 0.05 * broke;
  const tremble = (t > TAKE ? 0.014 : 0) + 0.07 * (t > SNAP ? ring : 0) + 0.05 * (t > TAKE ? Math.exp(-(t - TAKE) * 6) : 0);
  const thrown = t < LOCK ? 1.1 + 9.4 * ramp(9.55, LOCK - 1 / 24, t) ** 0.8 : 99;
  const { cords, heads } = rig(t, { half: [half, half * (1 - 0.05 * pulled)], over, radius: 0.13 - 0.012 * pulled - 0.01 * broke, tremble, thrown, drag, hands: [me ? me.hand : [-3.2, 1.55, 0], you ? you.hand : [3.2 + drag, 1.55, 0]] });
  const counts = upload(F, [...cords, ...frays(t, cords[2].pts)], heads, [me?.halo ?? [0, 0, 0, 0], you?.halo ?? [0, 0, 0, 0]]);
  const O = { ...counts, uT: t, uK: clock(t), uDrag: drag, uFlat: flat, uSpin: spin, uRise: rise, uShade: mix3(0.98, 0.68, smooth(9.6, LOCK, t)), uDim: 0.55 * smooth(9.55, LOCK, t) + 0.45 * Math.min(1, rise), uGlow: 1 + 0.9 * (after > 0 ? Math.exp(-after * 3) : 0) + 0.6 * ring + 0.7 * Math.min(1, rise) };
  render(F, v, O);
  const fg = flat === 2 ? "#ffffff" : "#0a0410";
  const cast = [me, you].filter(Boolean).sort((a, b) => b.z - a.z);
  let last = 1e4;
  for (const who of cast) {
    if (!flat) F.cels((P) => drops(P, v, t, who.z, last), {});
    F.cels((P) => who.body(flat ? solid(P, fg) : P), who.cam);
    render(F, v, O, who.z);
    F.cels((P) => who.over(flat ? solid(P, fg) : P), who.cam);
    render(F, v, O, who.z - 0.45);
    last = who.z;
  }
  const knot = at(v, [0, 1.65, 0]);
  if (!flat) F.cels((P) => {
    drops(P, v, t, 0, last);
    const w = clock(t) - clock(LOCK);
    throwOut(P, v, w, [0, 1.65, 0], 70, 9, 3, 0.022);
    throwOut(P, v, t - TAKE, [3.6 + drag, 0.45, 0.4], 60, 8, 41, 0.035);
    throwOut(P, v, t - TAKE, [-3.6, 0.45, 0.4], 50, 7, 77, 0.03);
    if (!hero) throwOut(P, v, (t - SNAP) * 0.9, [0.5, 1.65, 0], 90, 10, 113, 0.02);
    if (knot.z > 1) {
      burst(P, after, knot.x, knot.y, 34, 620, "#ffffff", 13);
      // the link holds: it burns brightest while the sea is at its height
      flare(P, knot.x, knot.y, 170, 0.7 * (t >= TAKE && !hero ? Math.exp(-(t - TAKE) * 5) : 0), t);
    }
  }, {});
  // lines of speed while the camera is flung
  const was = view(t - 1 / 24).eye, fast = hero ? 0 : Math.hypot(...v.eye.map((e, i) => e - was[i])) * 24;
  const lines = flat ? 0.9 : clamp((fast - 6) / 9) * 0.55;
  if (lines > 0.02) F.sky("SPEED", { t, a: flat === 2 ? "#ffffff" : flat ? "#0a0410" : "#ffe0ee", aa: lines, b: [640, 350, flat ? 0.5 : 0.7, 0], blend: "over" });
  if (flat) return { vig: 0, grain: 0.02, fringe: 0, bloom: 0, sat: 1, knee: 9, bars: 0.075 };
  const hit = Math.max(after >= 0 ? Math.exp(-after * 9) : 0, t >= SNAP ? Math.exp(-(t - SNAP) * 7) : 0, t >= TAKE ? Math.exp(-(t - TAKE) * 8) : 0);
  return {
    bloom: 1.05, vig: mix3(0.15, 0.45, smooth(9.55, LOCK, t)), grain: 0.028, fringe: 0.006 + 0.012 * hit, sat: 1.07, bars: 0.075 + 0.035 * smooth(13.0, 13.45, t),
    zoomBlur: 0.045 * hit + 0.012 * clamp((fast - 9) / 8), zoomAt: [0.5, 0.5], flash: frames(t, LOCK + 2 / 24, 1) || frames(t, SNAP + 2 / 24, 1) ? 0.7 : 0, flashC: [1, 0.9, 0.94],
  };
}

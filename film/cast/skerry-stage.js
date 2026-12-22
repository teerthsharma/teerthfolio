// The severed arena, for the one take after the counter (13.93 to 16.8): the bowl as signed distances, cut by one line that is straight
// as the stillness camera (E0) sees it, so that the part above can slide off along it and show its cut faces to any other camera.
import { at, basis, march, space } from "../space.js";
import { hash, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";

export const E0 = [0, 2.6, 4], T0 = [0, 4.2, -15], FOV0 = 52;
const B = basis({ eye: E0, to: T0, fov: FOV0 }), PX = 360 * B.lens;
// the cut as E0 sees it, sheet px: nearly flat through the twenty tally lines, then up through the tiers, the rim and the storm
export const lineY = (x) => 525 - 0.163 * (x - 200) - 0.0019 * Math.max(0, x - 850) ** 2;
// a point of the arena's inner surface that E0 sees at sheet (sx, sy)
export function onCut(sx, sy = lineY(sx)) {
  const d = B.f.map((v, i) => v + (B.r[i] * (sx - 640)) / PX + (B.u[i] * (360 - sy)) / PX);
  let p = E0;
  for (let t = 6; t < 45; t += 0.2) {
    p = E0.map((v, i) => v + d[i] * t);
    const [x, y, z] = p;
    if (z < 0 && Math.hypot(x, z) >= (y < 3.45 ? 14.8 : y < 8 ? 15.8 + (y - 2.6) * 1.44 : 25)) break;
  }
  return p;
}
// how far the upper part has gone, metres: a short heavy drop, then it gathers
export const slid = (t) => (t < 14.58 ? 0 : 1.6 * outCubic((t - 14.58) / 0.08) + 4.4 * ramp(14.66, 15.1, t) ** 0.9 + 2.2 * ramp(15.1, 16.9, t) + 1.4 * outCubic(ramp(16.14, 16.3, t)));
// its travel: down along the cut, tipping up about its low end (PIVOT), so that the cleft is a wedge that widens up to the right
export const travel = (t) => { const s = slid(t); return [-0.62 * s, -0.3 * s, 0.3 * s]; };
export const tip = (t) => 0.018 * slid(t);

// the cameras: still at E0, then up and back to see it all go, then down to the sand. [t, eye, to, fov, roll], one smooth path
const KEYS = [
  [14.58, E0, T0, FOV0, 0],
  [14.86, [-0.5, 3.3, 5.8], [0.8, 4.3, -15], 56, -0.015],
  [15.16, [-2.2, 6.0, 12.4], [3.0, 4.6, -15], 60, -0.055],
  [15.62, [0.1, 1.0, 9.6], [5.0, 2.7, -15], 60, 0.015],
  [16.14, [1.0, 0.68, 8.5], [4.7, 3.5, -15], 62, 0.04],
  [16.8, [2.4, 0.4, 7.0], [4.2, 4.6, -15], 65, 0.066],
  [17.6, [2.6, 0.38, 6.9], [4.1, 4.7, -15], 65, 0.07],
];
const flat = (k) => [...k[1], ...k[2], k[3], k[4]];
export function view(t) {
  let i = KEYS.length - 2;
  while (i > 0 && KEYS[i][0] > t) i--;
  const a = KEYS[i], b = KEYS[i + 1], dt = b[0] - a[0], u = ramp(a[0], b[0], t), u2 = u * u, u3 = u2 * u;
  const slope = (j) => (j <= 0 || j >= KEYS.length - 1 ? null : flat(KEYS[j + 1]).map((v, n) => (v - flat(KEYS[j - 1])[n]) / (KEYS[j + 1][0] - KEYS[j - 1][0])));
  const ma = slope(i), mb = slope(i + 1), p = flat(a), q = flat(b);
  const v = p.map((x, n) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * dt * (ma?.[n] ?? 0) + (-2 * u3 + 3 * u2) * q[n] + (u3 - u2) * dt * (mb?.[n] ?? 0));
  return { eye: v.slice(0, 3), to: v.slice(3, 6), fov: v[6], roll: v[7] };
}
const PIVOT = onCut(800);
// where a point of the standing bowl has been carried
export function carried(p, t) {
  const c = Math.cos(tip(t)), n = Math.sin(tip(t)), x = p[0] - PIVOT[0], y = p[1] - PIVOT[1], T = travel(t);
  return [PIVOT[0] + c * x - n * y + T[0], PIVOT[1] + n * x + c * y + T[1], p[2] + T[2]];
}
// the sun hangs behind the head of the cleft, wherever the camera is
export function sunDir(t, V) {
  const a = onCut(1085), b = carried(a, t), c = a.map((v, i) => mix(v, b[i], 0.36) + (i === 1 ? 3 : 0)), d = c.map((v, i) => v - V.eye[i]), L = Math.hypot(...d);
  return d.map((v) => v / L);
}

const v3 = (a) => `vec3(${a.map((v) => v.toFixed(5)).join(", ")})`;
// uA: slide, gap, how far along (E0 sheet x) the hairline has run, its brightness. uB: sun direction, how far the sun has burst.
// uC: crater in the wall, the crowd's eruption, heat of the cut faces. uD: the blade of light on
// the sand, how far the stage is dimmed
const BODY = /* glsl */ `
#define STEPS 230
const float R0 = 15., PI = 3.14159265, PX = ${PX.toFixed(4)};
const vec3 E0 = ${v3(E0)}, FW = ${v3(B.f)}, RT = ${v3(B.r)}, UP = ${v3(B.u)}, CRATER = vec3(7., 1.7, -13.4), PIVOT = ${v3(PIVOT)};
int gM, gPart, gUp; float gId, gSx;
float wrap(float a) { return mod(a + PI, 2. * PI) - PI; }
// a point of the sliding part, back where it stood
vec3 home(vec3 p) {
  vec3 q = p - uA.x * vec3(-.62, -.3, .3) - PIVOT;
  q.xy = rot(-uA.y) * q.xy;
  return q + PIVOT;
}
float lineY(float x) { float d = max(x - 850., 0.); return 525. - .163 * (x - 200.) - .0019 * d * d; }
// sheet px above the line, as E0 sees p (positive: it belongs to the part that slides)
float linePx(vec3 p) {
  vec3 v = p - E0; float z = max(dot(v, FW), 4.), sx = 640. + PX * dot(v, RT) / z, sy = 360. - PX * dot(v, UP) / z, sl = .163 + .0038 * max(sx - 850., 0.);
  gSx = sx;
  return (lineY(sx) - sy) / sqrt(1. + sl * sl);
}
float cut(vec3 p) { return min(linePx(p) * max(dot(p - E0, FW), 4.) / PX, -3. - p.z); }
float person(vec3 p, float r, float a, float k, int half_) {
  float rc = R0 + 1.45 + 1.3 * k, h = 2.6 + .9 * k, n = floor(2. * PI * rc / .86), c = 2. * PI / n, ci = floor(a / c), x = (a - (ci + .5) * c) * r;
  vec2 id = vec2(ci, k);
  float h1 = hash(id), h2 = hash(id + 7.), h3 = hash(id + 19.), edge = .5 * c * r - abs(x) + .08;
  if (h3 < .07) return max(edge, .25);
  // nobody is cut: each rides with whichever part holds his seat
  if (half_ != 0 && (cut(vec3(sin((ci + .5) * c) * rc, h + .6, cos((ci + .5) * c) * rc)) > 0.) != (half_ == 2)) return max(edge, .3);
  float wave = uC.y * max(0., sin(uT * 9. - ci * .42 - k * .9)), up = wave * .38 + .03 * h1;
  vec3 q = vec3(x - (h2 - .5) * .3, p.y - h - up, r - rc - (h1 - .5) * .4);
  q.x -= (q.y - .2) * (h1 - .5) * .35;
  float u = clamp((q.y - .2) / (.52 + .16 * h2), 0., 1.);
  float body = (length(vec3(q.x * (.95 - .2 * u), q.y - .2 - u * (.52 + .16 * h2), q.z * 1.25)) - (.25 + .07 * h1) + .07 * u * u) * .8;
  vec3 hq = q - vec3(0, 1.04 + .2 * h2, -.02);
  float head = length(hq * vec3(1.05, .92, 1)) - (.145 + .06 * h3);
  float hat = h2 > .72 ? max(length(hq.xz) - .3, abs(hq.y - .1) - .035) : h2 < .14 ? length(hq - vec3(0, .09, .05)) - .19 : 1e5;
  float arm = 1e5;
  if (h3 > .42 || wave > .2) {
    float side = h1 > .62 ? (h3 > .7 ? q.x : -q.x) : abs(q.x), sway = .12 * sin(uT * 7. + h1 * 30.);
    arm = capsule(vec3(side, q.y, q.z), vec3(.2, .72, 0), vec3(.3 + .25 * h1 + sway, 1.3 + .4 * h2 + .15 * wave, -.04), .06);
  }
  float d = min(min(body, hat), min(head, arm));
  if (d < .06) { gPart = d == head ? 1 : d == arm ? 2 : d == hat ? 3 : 0; gId = h1 + 3. * k + ci * .013; }
  return min(d, max(edge, .17));
}
// stone, cloth and wood of the bowl: what the cut goes through
float solid(vec3 p, float r, float a) {
  if (r < R0 - 1.2) { gM = 2; return R0 - .3 - r; }
  float wall = max(max(R0 - r, r - R0 - .8), p.y - 3.15);
  wall = min(wall, max(max(R0 - .2 - r, r - R0 - .85), abs(p.y - 3.3) - .17));
  float pil = abs(wrap(a * 22.)) / 22. * r;
  wall = min(wall, max(max(R0 - .22 - r, r - R0), max(pil - .3, p.y - 3.2)) + .001);
  float ta = abs(wrap(a - PI)) * R0;
  if (ta < 8.) wall = min(wall, max(max(R0 - .3 - r, r - R0), max(ta - 5.9, p.y - 3.75)));
  if (uC.x > 0.) wall = max(wall, (uC.x * 1.75 - length((p - CRATER) * vec3(.85, 1.1, 1.)) + .9 * (noise3(p * 1.7) - .5)) * .7);
  float d = wall; gM = 2;
  if (r > R0 - .2) {
    float ti = clamp(floor((r - R0 - .8) / 1.3), 0., 6.), stair = 1e5;
    for (float k = max(ti - 1., 0.); k <= min(ti + 1., 6.); k++) stair = min(stair, max(R0 + .8 + 1.3 * k - r, p.y - (2.6 + .9 * k)));
    stair = max(stair, r - 26.);
    if (uC.x > 0.) stair = max(stair, uC.x * 1.75 - length((p - CRATER) * vec3(.85, 1.1, 1.)));
    if (stair < d) { d = stair; gM = 3; }
  }
  if (r > 22.) {
    float g = max(max(25. - r, r - 26.4), p.y - 13.4), cell = 2. * PI / 56., x = (mod(a, cell) - cell * .5) * 25.;
    float arch = min(max(abs(x) - .82, max(8.9 - p.y, p.y - 11.1)), length(vec2(x, p.y - 11.1)) - .82);
    g = max(g, -max(arch, r - 25.7));
    g = min(g, max(max(24.6 - r, r - 26.6), abs(p.y - 13.55) - .28));
    g = min(g, max(max(24.75 - r, r - 26.4), abs(p.y - 8.55) - .2));
    g = min(g, max(max(24.75 - r, r - 25.1), max(abs(abs(x) - 1.22) - .18, max(8.6 - p.y, p.y - 13.4))));
    float pc = 2. * PI / 28., pi_ = floor(a / pc), px = (a - (pi_ + .5) * pc) * r;
    g = min(g, max(length(vec2(px, r - 25.6)) - .07, abs(p.y - 14.9) - 1.5));
    if (g < d) { d = g; gM = 5; }
    float fl = px - .1, fy = p.y - 15.9, wv = .22 * sin(fl * 4. - uT * 11. + pi_);
    float flag = max(max(-fl, fl - 1.5), max(abs(fy - wv * fl) - .42 * (1. - fl / 1.6), abs(r - 25.6 - wv) - .05)) * .7;
    if (flag < d) { d = flag; gM = 9; gId = pi_; }
    float bc = 2. * PI / 16., bi = floor(a / bc), bx = (a - (bi + .5) * bc) * r - .12 * sin(p.y * 1.3 + uT * 3. + bi);
    float wave = .3 * sin(p.y * 1.7 - uT * 5. + bi * 1.7) * smoothstep(13., 8., p.y);
    float bn = max(max(abs(bx) - .9, abs(r - 24.15 - wave) - .06), max(p.y - 13.3, 6.3 + 1. * (1. - abs(bx) / .9) - p.y)) * .7;
    if (bn < d) { d = bn; gM = 6; gId = bx; }
  }
  return d;
}
float crowd(vec3 p, float r, float a, int half_) {
  if (r <= R0 - .2 || r > 25. || p.y > 10.5) return 1e5;
  float ti = clamp(floor((r - R0 - .8) / 1.3), 0., 6.), aisle = abs(wrap(a * 9. + 1.2)) / 9. * r, d = 1e5;
  for (float k = max(ti - 1., 0.); k <= ti; k++) d = min(d, max(person(p, r, a, k, half_), .8 - aisle));
  return d;
}
float map(vec3 p) {
  float d = p.y; int m = 1, part = 0, up = 0; float id = 0.;
  bool slid_ = uA.x > 0.;
  for (int h = 0; h < (slid_ ? 2 : 1); h++) {
    vec3 q = h == 1 ? home(p) : p;
    float c = slid_ ? cut(q) * (h == 1 ? -1. : 1.) : -1e5;
    float r = length(q.xz), a = atan(q.x, q.z);
    if (c < d) { float s = max(solid(q, r, a), c); if (s < d) { d = s; m = gM; id = gId; up = h; } }
    float w = crowd(q, r, a, slid_ ? h + 1 : 0); if (w < d) { d = w; m = 4; part = gPart; id = gId; up = h; }
  }
  gM = m; gPart = part; gId = id; gUp = up;
  return d;
}
float segd(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }
// the hairline: white where the cut runs, up to where it has run
vec4 hair(vec3 p, float wide) {
  float lp = linePx(p);
  if (uA.w <= 0. || gSx > uA.z || p.z > -3.) return vec4(0);
  float tip = 1. + 1.6 * exp(-(uA.z - gSx) / 60.);
  return vec4(vec3(3.2, 3.05, 2.7), uA.w * max(step(abs(lp), wide * tip), .55 * exp(-abs(lp) / (wide * 3.5 * tip))));
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p); int m = gM, part = gPart, up = gUp; float id = gId;
  vec3 pm = up == 1 ? home(p) : p, S = uB.xyz, K = normalize(vec3(-.5, .62, .55));
  float r = length(pm.xz), a = atan(pm.x, pm.z), hat = step(.6, fract((gl_FragCoord.x * .75 + gl_FragCoord.y) / 17.));
  float ink = 1. - .8 * smoothstep(26., 58., t), emit = 0., burst = uB.w;
  float lp = linePx(pm);
  bool face = uA.x > 0. && m != 1 && m != 4 && abs(cut(pm)) < .03 + t * .0012;
  vec3 c;
  if (face) {
    // the fresh face of the cut: banded masonry, two tones of it, veins still hot
    vec2 g = vec2(a * 30. + pm.y * 1.1, pm.y * 2.4 - r * .9);
    float band = noise(g);
    c = mix(vec3(.82, .5, .34), vec3(.5, .24, .28), step(.5, band));
    c = mix(c, vec3(.2, .07, .17), step(abs(fract(g.y * .9 + .4 * noise(g * 2.)) - .5), .09));
    c = mix(c, vec3(2.2, .9, .2), uC.z * step(.68, noise(g * vec2(.5, 2.1) + uT * .7)));
    emit = .6; ink = 1.;
  } else if (m == 1) {
    c = mix(vec3(.94, .66, .32), vec3(.68, .33, .17), smoothstep(3., 14., length(p.xz)));
    float rr = length(p.xz), brush = noise(vec2(atan(p.x, p.z) * 46. + noise(p.xz) * 2., rr * 1.6));
    c *= .9 + .2 * step(.52, brush);
    c = mix(c, c * 1.16, step(.63, fbm(p.xz * .45)));
    c = mix(c, vec3(.55, .13, .1), (step(abs(rr - 9.4), .22) + step(abs(rr - 10.25), .08)) * .9);
    c = mix(c, vec3(.42, .13, .13), step(.78, noise(p.xz * 5.)) * .55);
    // raked arcs round the crater, and cracks out of it
    vec2 cq = p.xz - CRATER.xz; float rq = length(cq), aq = atan(cq.x, cq.y);
    float cn = (aq + .34 * (noise(vec2(rq * 1.7, floor(aq * 3.))) - .5)) * 3.2, len = uC.x * (2.5 + 4. * hash(vec2(floor(cn), 5.)));
    c = mix(c, vec3(.22, .06, .1), step(abs(fract(cn) - .5) / 3.2 * rq, .09 * (1. - rq / max(len, .1))) * step(rq, len));
  } else if (m == 2) {
    float u = a * R0, row = floor(pm.y / .62), col = u / 1.5 + row * .5;
    c = mix(vec3(.78, .45, .25), vec3(.64, .31, .22), hash(vec2(floor(col), row)));
    c = mix(c, vec3(.28, .09, .11), max(step(fract(col), .03), step(fract(pm.y / .62), .07)) * ink);
    c = mix(c, vec3(.55, .08, .09), step(2.45, pm.y) * step(pm.y, 2.98));
    c = mix(c, vec3(1., .76, .34), step(abs(fract(u / .9) - .5) * .9 + abs(pm.y - 2.715), .22));
    c = mix(c, vec3(1., .83, .45), step(3.1, pm.y));
    float tu = -wrap(a - PI) * R0;
    if (abs(tu) < 5.9 && r < R0 - .05) {
      c = mix(vec3(.78, .68, .64), vec3(.58, .47, .56), step(.5, noise(vec2(tu * .9, pm.y * 1.4)))) * (.92 + .16 * noise(vec2(tu, pm.y) * 7.));
      c = mix(c, vec3(.3, .16, .26), step(5.6, abs(tu)) + step(pm.y, .32) + step(3.45, pm.y));
      c = mix(c, vec3(.96, .82, .62), step(3.6, pm.y));
      float best = 1e3;
      for (float i = 0.; i < 20.; i++) {
        float g = floor(i / 5.), k = i - 5. * g, x0 = -4.75 + 2.65 * g;
        best = min(best, k < 4. ? segd(vec2(tu, pm.y), vec2(x0 + .46 * k + .09 * (hash(vec2(i, 1.)) - .5), 3.05), vec2(x0 + .46 * k - .1, .72)) : segd(vec2(tu, pm.y), vec2(x0 - .35, 1.05), vec2(x0 + 1.75, 2.6)));
      }
      c = mix(c, vec3(1., .9, .76), step(best, .165) * step(.105, best));
      c = mix(c, vec3(.16, .03, .1), step(best, .115));
      c = mix(c, vec3(.9, .2, .08), step(best, .05));
      emit = step(best, .05) * .7;
    }
  } else if (m == 3) {
    c = mix(vec3(.48, .19, .15), vec3(.38, .13, .19), smoothstep(15., 25., r));
    if (n.y > .5) c = vec3(.88, .58, .32);
    else c = mix(c, vec3(.88, .6, .34), step(.78, fract((pm.y - 2.6) / .9)));
  } else if (m == 4) {
    float clump = hash(vec2(floor(a * 7. + id), floor(id / 3.))), r2 = fract(id * 57.31), r3 = fract(id * 113.7);
    vec3 cloth = clump < .28 ? vec3(.78, .23, .13) : clump < .5 ? vec3(.9, .58, .22) : clump < .68 ? vec3(.92, .77, .54) : clump < .85 ? vec3(.48, .16, .3) : vec3(.27, .15, .3);
    vec3 flesh = r2 < .4 ? vec3(.62, .46, .46) : r2 < .7 ? vec3(.84, .62, .46) : vec3(.42, .24, .26);
    float hy = pm.y - (2.6 + .9 * floor(id / 3.));
    c = part == 1 ? flesh : part == 3 ? (r3 < .5 ? vec3(.96, .78, .36) : cloth * .55) : cloth * (.85 + .3 * r3);
    if (part == 0) { c *= mix(.62, 1.08, smoothstep(.34, .4, hy)); if (r3 > .6) c = mix(c, vec3(1., .8, .36), step(abs(hy - .48 - .1 * r2), .045)); }
    if (part == 1 && n.y > .35) c = cloth * .42;
    ink *= .8;
  } else if (m == 5) {
    c = mix(vec3(.9, .55, .24), vec3(.76, .4, .19), step(.5, fract(a * 56. / 12.566)));
    float x = (mod(a, 2. * PI / 56.) - PI / 56.) * 25.;
    if (r > 25.2 && abs(x) < .84 && pm.y > 8.8 && pm.y < 12.) c = vec3(.2, .055, .11) + vec3(.5, .22, .05) * step(length(vec2(x, (pm.y - 9.9) * .8)), .42);
    c = mix(c, vec3(1., .82, .42), step(13.25, pm.y) + step(abs(pm.y - 8.6), .22));
    c = mix(c, vec3(.3, .1, .12), step(abs(pm.y - 13.05), .12) + step(abs(pm.y - 8.3), .1));
  } else if (m == 6) {
    c = vec3(.89, .26, .12);
    c = mix(c, vec3(.56, .1, .13), step(.55, noise(vec2(id * 2.4 + a * 3., pm.y * .35))));
    c = mix(c, vec3(1., .76, .3), step(.68, abs(id)) * step(abs(id), .8));
    vec2 f = vec2(id, pm.y - 10.3);
    float fish = length(f * vec2(2.3, 1.05)) - .8, tail = max(abs(f.x) - (-.62 - f.y) * .75, max(-1.2 - f.y, f.y + .62));
    c = mix(c, vec3(1., .76, .3), step(min(fish, tail), 0.));
  } else c = mod(id, 3.) < 1. ? vec3(1., .76, .3) : vec3(.88, .24, .12);

  // dusk light from the near side, before the cut; after it the sun stands behind the bowl
  float key = m == 1 || m == 2 ? lit(p, n, K) : step(.12, dot(n, K));
  vec3 shade = c * vec3(.46, .3, .6) * (1. - .2 * hat);
  vec3 col = mix(shade, c * 1.02, max(key * (1. - .78 * burst), emit));
  col = mix(col, c * vec3(1.25, 1.05, .8), step(.25, dot(n, S)) * burst * (m == 1 ? 0. : 1.) * (1. - emit));
  // the light of the cleft lies on whatever stands near the cut, in two hard steps
  float near = exp(-abs(lp) / (30. + 90. * burst)) * burst * step(pm.z, -3.) * step(1.5, float(m));
  col += (c * .75 + .12) * vec3(1., .56, .18) * (step(.22, near) * .5 + step(.55, near) * .55) * (face ? .15 : 1.);
  col += vec3(.7, .42, .1) * step(.68, 1. - abs(dot(n, rd))) * step(.0, dot(n, S)) * burst * (m == 1 ? 0. : 1.);
  if (m == 1 && uD.x > 0.) {
    // the blade: a hard wedge of sun across the sand, from the foot of the cleft to the fighter
    vec2 A = vec2(8.2, -12.6), Z = vec2(.35, 7.), e = Z - A, q = p.xz - A;
    float u = dot(q, e) / dot(e, e), v = abs(q.x * e.y - q.y * e.x) / length(e);
    v += .06 * (noise(vec2(u * 40., 3.)) - .5) * (.3 + u);
    float w = (.95 - .4 * u) * uD.x, on = step(-.02, u) * step(u, uD.x * 1.35);
    col = mix(col, col * 1.25 + vec3(.3, .12, .0), step(v, w * 1.35) * on);
    // the raked ridges either side catch it too, in broken strokes
    col = mix(col, vec3(1.0, .5, .16), step(.6, noise(vec2(v * 5.5, u * 3.))) * step(v, w * 3.2) * step(w * 1.35, v) * on * .8);
    col = mix(col, vec3(1.45, 1.18, .6) * (.93 + .14 * step(.5, noise(vec2(u * 3., v / w * 5.)))), step(v, w * .8) * on);
  }
  col *= .92 + .16 * noise3(pm * vec3(2.2, 9., 2.2));
  col *= mix(vec3(1), vec3(.62, .5, .78), uD.y * (1. - emit));
  if (!face) {
    if (up == 1) {
      // what slides stands between us and the sun: drawn again in two plums, its gallery windows full of the sky behind
      float v = dot(col, vec3(.45, .4, .15));
      vec3 plum = mix(vec3(.1, .03, .19), vec3(.27, .09, .36), step(.2, v));
      plum = mix(plum, vec3(.45, .17, .44), step(.46, v));
      col = mix(col, plum, smoothstep(0., 1.5, uA.x) * (1. - emit));
      float wx = (mod(a, 2. * PI / 56.) - PI / 56.) * 25.;
      if (m == 5 && r > 25.2 && abs(wx) < .84 && pm.y > 8.8 && pm.y < 12.) col = mix(col, vec3(1.5, .62, .12), burst);
      col = mix(col, vec3(1.35, .7, .16), step(.76, 1. - abs(dot(n, rd))) * step(float(m), 3.5) * burst);
    } else {
      col *= mix(vec3(1), vec3(1.2, .82, .62), burst * (1. - emit));
      if (m != 1) col = mix(col, c * vec3(1.3, .82, .46), step(.55, n.y) * burst * .7);
    }
  }
  // both lips of the cut burn: the part that stays and the part that goes
  if (uA.x > 0. && m != 1 && m != 4 && !face) {
    float dc = abs(cut(pm));
    col = mix(col, vec3(1.5, .62, .14), uC.z * step(dc, ((up == 1 ? .72 : .28) + .12 * noise(pm.xy * 3.)) * uC.z * uC.z));
    col = mix(col, vec3(2.9, 2.35, 1.3), min(1., uC.z * 1.5) * step(dc, (up == 1 ? .26 : .08) * uC.z * uC.z + t * .0016));
  }
  vec4 h = hair(pm, 1.9);
  col = mix(col, h.rgb, h.a);
  return vec4(col, ink * (1. - h.a));
}
// the low sun: flat rose and orange round a hard disk, slats of cloud across it, thin rays
const float SUNR = .18;
vec3 sunset(vec3 rd, vec3 c, float amt) {
  vec3 S = uB.xyz, sx = normalize(cross(S, vec3(0, 1, 0))), sy = cross(sx, S);
  float x = dot(rd, sx), y = dot(rd, sy), a = atan(y, x), d = acos(clamp(dot(rd, S), -1., 1.));
  float brush = noise(vec2(x * 7. + uT * .12, y * 38.)) - .5;
  c = mix(c, vec3(.6, .13, .32), step(d + .2 * brush, .66) * amt);
  c = mix(c, vec3(1.08, .3, .14), step(d + .1 * brush, .4) * amt);
  c += vec3(.5, .27, .05) * step(.64, noise(vec2(a * 12., uT * .6))) * smoothstep(1.05, .2, d) * amt;
  c = mix(c, vec3(1.55, .72, .14), step(d, SUNR * 1.2) * amt);
  c = mix(c, mix(vec3(1.7, 1.02, .24), vec3(2.3, 2.0, 1.05), step(-.028, y + .02 * brush)), step(d, SUNR) * amt);
  float w = y + .012 * (noise(vec2(x * 16. - uT * .25, 2.)) - .5);
  float bar = step(abs(w + .03), .009) * step(abs(x + .09), .2) + step(abs(w + .082), .016) * step(abs(x - .06), .25) + step(abs(w - .085), .006) * step(abs(x - .12), .13);
  return mix(c, vec3(.55, .1, .24), min(bar, 1.) * step(d, SUNR * 1.7) * amt);
}
// the light standing in the cleft: how far the ray runs through what the slide has left empty
vec4 cleft(vec3 rd, float t, vec4 under) {
  if (uA.x <= 0.) return under;
  float from = 7., to = min(t, 44.), dt = (to - from) / 96., sum = 0.;
  if (to <= from) return under;
  for (int i = 0; i < 96; i++) {
    vec3 p = uEye + rd * (from + dt * (float(i) + hash(gl_FragCoord.xy)));
    float r = length(p.xz);
    if (r > 14.75 && r < 25.6 && p.y > .02 && p.y < 13.6 && p.z < -3. && cut(p) > 0. && cut(home(p)) < 0.) sum += dt;
  }
  if (sum <= 0.) return under;
  float a = smoothstep(0., .8, sum);
  vec3 light = sunset(rd, vec3(.34, .09, .34), 1.);
  return vec4(mix(under.rgb * under.a, light, a) / max(a + under.a * (1. - a), .001), a + under.a * (1. - a));
}
vec4 air(vec3 rd, float t) {
  if (t < 1e4) {
    float haze = 1. - exp(-max(t - 18., 0.) / 55.);
    return cleft(rd, t, vec4(mix(vec3(.5, .24, .36), vec3(.22, .13, .34), smoothstep(.02, .3, rd.y)), haze * .75));
  }
  vec3 S = uB.xyz; float burst = uB.w;
  // the storm on a dome just behind the gallery, so that the cut goes through it too
  float b = dot(uEye, rd), far = -b + sqrt(max(b * b - dot(uEye, uEye) + 900., 0.));
  vec3 p = uEye + rd * far;
  float up = uA.x > 0. ? step(0., cut(p)) : 0., gap = up * step(cut(home(p)), 0.);
  vec3 q = up > 0. ? mix(p, home(p), 1.6) : p;
  vec2 g = vec2(atan(q.x, -q.z) * 4.2 + uT * .09, q.y * .19);
  float w = fbm(g * vec2(.8, 1.4) + vec2(uT * .05, 0.)), cl = fbm(g + vec2(w * 1.6, w));
  vec3 c = mix(vec3(.085, .045, .19), vec3(.23, .13, .42), step(.47, cl));
  c = mix(c, vec3(.46, .29, .66), step(.6, cl));
  c *= 1. - .3 * step(.6, fract((gl_FragCoord.x * .75 + gl_FragCoord.y) / 17.)) * step(cl, .47);
  float low = smoothstep(.36, .14, rd.y + .2 * (w - .5));
  c = mix(c, mix(vec3(.86, .34, .16), vec3(1.05, .68, .26), smoothstep(.2, .06, rd.y)), low);
  c *= mix(vec3(1), vec3(.62, .5, .78), burst * smoothstep(.15, .8, acos(clamp(dot(rd, S), -1., 1.))));
  c = mix(c, vec3(1.15, .66, .3), step(.6, cl) * step(.62, 1. - abs(cl - .63) * 8.) * .35 * (1. - .85 * burst));
  c = mix(c, vec3(.42, .11, .34), gap * .8);
  c = sunset(rd, c, burst);
  if (uA.x > 0. && p.z < -4.) c = mix(c, vec3(2.7, 2.2, 1.2), uA.w * step(min(abs(cut(p)), abs(cut(home(p)))), .09));
  vec4 h = hair(p, 1.9);
  c = mix(c, h.rgb, h.a);
  return cleft(rd, t, vec4(c, 1));
}`;

export const load = (F) => space(F, "TALLY", BODY);

// o: reveal (hairline, E0 sheet x), line (its brightness), burst, crater, erupt, heat, blade, dim
export function paint(F, V, t, o = {}) {
  march(F, "TALLY", V, { t, a: [slid(t), tip(t), o.reveal ?? 0, o.line ?? 0], b: [...sunDir(t, V), o.burst ?? 0], c: [o.crater ?? 0, o.erupt ?? 0, o.heat ?? 0, 0], d: [o.blade ?? 0, o.dim ?? 0, 0, 0], step: 0.75, ink: 1.8 });
}

// stone and dust shaken off the cut as it goes, in the world: born along the line, falling
export function rubble(P, V, t) {
  const age0 = t - 14.6;
  if (age0 < 0) return;
  for (let i = 0; i < 90; i++) {
    const born = 0.9 * hash(i + 3) * (i % 3 ? 1 : 0.25), age = age0 - born;
    if (age < 0 || age > 1.3) continue;
    const sx = 150 + 1100 * hash(i + 11), p0 = onCut(sx), side = (hash(i + 5) - 0.4) * 2.4;
    const p = [p0[0] + side * age - travel(14.6 + born)[0] * 0.2, p0[1] + (1.2 * hash(i + 8) - 0.2) * age - 4.6 * age * age, p0[2] + (1 + 2.5 * hash(i + 9)) * age + 0.4];
    if (p[1] < 0.1) continue;
    const a = at(V, p);
    if (a.z < 1) continue;
    const r = a.k * (0.05 + 0.2 * hash(i + 21) ** 3), th = i + age * 9 * (hash(i) - 0.5);
    if (i % 4 === 0) {
      const R = r * (2 + 5 * age);
      P.fill(Array.from({ length: 9 }, (_, j) => [a.x + R * (0.7 + 0.5 * hash(i + j)) * Math.cos((j / 9) * 6.283), a.y + R * 0.7 * (0.7 + 0.5 * hash(i + j + 9)) * Math.sin((j / 9) * 6.283)]), { col: "#d9a57c", a1: 0.5 * (1 - age / 1.3), soft: R * 0.25, wob: 8 });
    } else P.fill([0, 1.3, 2.5, 3.8, 5].map((q, j) => [a.x + r * (0.6 + 0.7 * hash(i * 5 + j)) * Math.cos(q + th), a.y + r * (0.6 + 0.7 * hash(i * 7 + j)) * Math.sin(q + th), 1]), { col: i % 3 ? "#9a6a62" : "#d6b09a", shade: "#3f1d34", shadeW: r * 0.8, ink: "#140f18", inkW: 1.4 + r * 0.05, rim: "#ffd36a", rimW: r * 0.3, wob: 0 });
  }
}


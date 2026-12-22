// The sun she kept hidden, in real space: the court's arches, columns and paving met exactly by each ray (under space.js's camera), a disc that outgrows them, the camera
// of the one take, and the grass, stones and drawing tricks that stand in it. World: y up, metres; the camera looks towards -z.
import { glsl } from "../gl.js";
import { at, basis } from "../space.js";
import { clamp, hash, ramp, smooth } from "../fx.js";
import { rgb } from "../painter.js";

export const TALL = 2.75, DAIS = 0.2;
// the empty suits: [x, z, face, seed]; two near ones frame the awe, well inside the edges when the camera comes to rest
export const MEN = [[-3.3, -1.7, 1, 2], [3.7, -2.0, -1, 7], [-5.0, -9.5, 1, 5], [5.2, -10.0, -1, 1], [-3.0, -13.0, 1, 3], [3.2, -13.0, -1, 4]];
const v2 = (q) => q.map(([x, z]) => `vec2(${x.toFixed(2)},${z.toFixed(2)})`).join(",");

// columns [x, z, radius, height]; DRUMS adds their footings, and the two steps of the dais: [x, z, r, h, broken, kind]
const COLS = [[-4.3, -3.6, 0.48, 4.7], [4.9, -4.4, 0.46, 2.9], [-5.3, 2.6, 0.5, 1.5], [6, 0.6, 0.52, 5.4], [-7, -6.6, 0.44, 3.6]];
const DRUMS = [...COLS.map((c) => [...c, 1, 4]), ...COLS.map(([x, z, r]) => [x, z, r * 1.4, 0.3, 0, 4]), [0, 0, 1.35, 0.2, 0, 5], [0, 0, 1.75, 0.1, 0, 5]];
const DRUM = `// an upright drum: a broken top that depends on where round it you look
void drum(vec3 ro, vec3 rd, vec4 D, vec2 K, inout Hit h, float px) {
  vec2 c = D.xy, o = ro.xz - c, d = rd.xz; float r = D.z, a = dot(d, d), tc = -dot(o, d) / a; if (tc < .05 || tc > h.t + r) return;
  float perp = length(o + d * tc), w = px * tc * 1.7; if (perp > r + w) return;
  float t = tc - sqrt(max(r * r - perp * perp, 0.) / a);
  vec3 p = ro + rd * t; float an = atan(p.z - c.y, p.x - c.x), H = D.w + K.x * r * (.34 * sin(an * 2. + c.x) + .2 * sin(an * 5. + c.y));
  if (t < h.t && p.y >= 0. && p.y <= H) h = Hit(t, int(K.y), 0, vec3((p.x - c.x) / r, 0, (p.z - c.y) / r), vec2(an, p.y), min(r - perp, H - p.y));
}
// the lid of a drum, seen from above
void lid(vec3 ro, vec3 rd, float r, float y, inout Hit h) {
  if (rd.y > -1e-4) return; float t = (y - ro.y) / rd.y; if (t < .05 || t > h.t) return;
  vec3 p = ro + rd * t; float R = length(p.xz);
  if (R < r) h = Hit(t, 5, 0, vec3(0, 1, 0), p.xz, r - R);
}`;
const STOOD = `// the shadow of a drawing that stands at c, h tall and w half wide
float stood(vec3 p, vec3 l, vec2 c, float h, float w) {
  vec2 lh = l.xz; float s = dot(c - p.xz, lh) / dot(lh, lh); if (s <= 0.) return 0.;
  float u = (p.y + l.y * s) / h; if (u > 1. || u < 0.) return 0.;
  float wid = w * (.3 + .7 * smoothstep(0., .22, u)) * (u < .42 ? 1. - .55 * u : u < .66 ? .62 + .25 * sin((u - .42) * 13.) : .66 * sqrt(max(0., 1. - (u - .83) * (u - .83) / .029)));
  return step(length(p.xz + lh * s - c), wid);
}
`;

// The sky is a program of its own, and the court's loops start at a number the compiler cannot know: llvmpipe takes minutes over one large unrolled shader.
export const SKY = glsl`
// uA: the disc: direction, angular radius. uB: the light that throws the shadows: direction, w how far it has risen
uniform vec4 uC, uD; uniform vec3 uEye, uRight, uUp, uFwd; uniform float uLens, uFar; uniform vec2 uJolt;
vec3 ray() { vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt; return normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.); }
float hsh(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
vec3 sky(vec3 rd) {
  vec3 S = uA.xyz; float R = uA.w, ang = acos(clamp(dot(rd, S), -1., 1.)), el = rd.y, az = atan(rd.x, -rd.z), r = ang / R, k = uB.w;
  float aS = atan(S.x, -S.z), up = clamp(el * 1.4, 0., 1.);
  vec3 e1 = normalize(cross(S, vec3(0, 1, 0))), e2 = cross(e1, S);
  float th = atan(dot(rd, e2), dot(rd, e1)), soft = .0035 / R;
  // night overhead, wine toward the land: the cool field the gold stands against
  vec3 c = mix(vec3(.3, .055, .085), vec3(.12, .03, .12), smoothstep(0., .3, up));
  c = mix(c, vec3(.045, .016, .1), smoothstep(.22, .6, up));
  c = mix(c, vec3(.016, .009, .05), smoothstep(.55, 1., up));
  // its light stays low in value, so the edge of the disc is the hardest edge in the sky; broad blades turn in it
  c = mix(c, vec3(.3, .045, .075), step(r, 1.3 + .02 * sin(th * 5. + uT)) * .65 * k);
  {
    float N = 26., x = (th + .07 * uT) / 6.2831853 * N, id = mod(floor(x), N), h = hsh(id + 57.);
    float e = (abs(fract(x) - .5) - (.05 + .2 * h)) * 6.2831853 / N * max(r, 1.) * R;
    float s = smoothstep(.0025, -.0025, e) * step(1.04, r) * (1. - smoothstep(1.35, 1.9 + h, r)) * k;
    c = mix(c, vec3(.66, .17, .045), s * .6);
  }
  // the disc: a narrow burning limb, then gold to a pale heart, one white line on its edge
  float n = fbm(vec2(th * 3., r * 3. - uT * .5));
  float disc = 1. - smoothstep(1. - soft, 1. + soft, r + .007 * (n - .5));
  float rr = r + .1 * (fbm(vec2(rd.x * 4. + uT * .08, rd.y * 17.)) - .5);
  vec3 d = vec3(1.2, .5, .012);
  d = mix(d, vec3(1.27, .86, .07), step(rr, .91));
  d = mix(d, vec3(1.3, 1.06, .3), step(rr, .66));
  d = mix(d, vec3(1.32, 1.2, .66), step(rr, .36));
  d = mix(d, vec3(1.5, 1.34, .8), smoothstep(.016 + soft, .016 - soft, abs(r - .984)));
  c = mix(c, d, disc);
  // tongues of fire standing just off the limb
  float torn = r + (fbm9(vec2(th * 8., r * 2. - uT * 2.1)) - .5) * .34;
  c = mix(c, vec3(1.25, .55, .02), smoothstep(1.075 + soft, 1.075 - soft, torn) * (1. - disc) * k);
  // long thin bars of cloud across its face, lit underneath: what gives it its size
  for (int i = 0; i < 9; i++) {
    float f = float(i), h = hsh(f * 3.1 + 2.), y = .035 + .052 * f + .022 * hsh(f + 8.);
    float x = az - aS - (mod(f, 2.) * 2. - 1.) * (.16 + .5 * h) - uT * .012 * (1. + h), len = .16 + .42 * hsh(f + 5.);
    float u = x / len; if (abs(u) >= 1.) continue;
    float w = (.0045 + .009 * hsh(f + 13.)) * (1. - u * u), dy = el - y - .006 * sin(x * 17. + f) - .005 * (noise(vec2(x * 30., f)) - .5);
    float bar = smoothstep(w + .0015, w - .0015, abs(dy));
    vec3 body = mix(vec3(.13, .025, .08), vec3(.42, .075, .03), disc);
    c = mix(c, dy < -w * .45 ? mix(vec3(.85, .28, .04), vec3(1.3, .95, .3), disc) : body, bar);
  }
  // broken towers on the rim of the world, tiny against it, two ranks
  for (int i = 0; i < 2; i++) {
    float f = float(i), x = az * (34. - 9. * f) + 7. * f;
    float h = .008 + .012 * f + .055 * pow(noise(vec2(floor(x) * .83, f * 7.)), 3.) * step(.16, fract(x)) * step(fract(x), .84) + .006 * noise(vec2(x * 7., 3.));
    if (el < h) { c = mix(vec3(.4, .1, .06), vec3(.13, .035, .07), f); c = mix(c, vec3(1.3, .8, .2), step(h - .002, el) * exp(-max(0., ang - R) * 4.)); }
  }
  return c * (.94 + .12 * fbm(vec2(az * 30., el * 160.)));
}
void main() { o = vec4(sky(ray()), 1); }`;

export const COURT = glsl`
// uK: 1 the whole court, laid over the sky; 0 only what stands up nearer than uFar, to lay over the drawings
// uA: the disc: direction, angular radius. uB: the light that throws the shadows: direction, w how far it has risen
// uC: her x, z, the radius of the ring of light running over the floor, its strength. uD: the Claimant x, z, the strike's age (<0: none), unused
uniform vec4 uC, uD; uniform vec3 uEye, uRight, uUp, uFwd; uniform float uLens, uFar; uniform vec2 uJolt;
vec3 ray() { vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt; return normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.); }
#define Z int(min(uFar, 0.))
uniform float uDim; // the stone goes down in value as the shot comes to rest on her
const float ZW = -16.;
const vec2 MEN[${MEN.length}] = vec2[${MEN.length}](${v2(MEN)});
// every drum: x, z, radius, height; then how broken its top is, and what it is (4 column, 5 plinth)
const vec4 DR[12] = vec4[12](${DRUMS.map((d) => `vec4(${d.slice(0, 4).map((x) => x.toFixed(3))})`)});
const vec2 DK[12] = vec2[12](${DRUMS.map((d) => `vec2(${d[4]}.,${d[5]}.)`)});
float hsh(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }
// outside the opening of a round headed bay: u across from its middle
float opening(float u, float y, float r, float spring) { vec2 q = vec2(abs(u), y - spring); return q.y > 0. ? length(q) - r : q.x - r; }
// the arcade behind her, face on: negative is stone
float back(vec2 q) {
  float x = q.x, y = q.y, ax = abs(x), rag = .42 + .2 * sin(x * 2.3) + .14 * sin(x * 5.7 + 1.3) + .09 * sin(x * 13.1);
  if (ax < 4.5) {
    // the great arch, its crown broken away on one side, on two capitals
    float d = max(length(vec2(x, max(y - 3.3, 0.))) - 3.95, -opening(x, y, 3.05, 3.3));
    d = max(d, 1.25 + rag * .7 - length(q - vec2(1.7, 6.75)));
    vec2 c = abs(vec2(ax - 3.5, y - 3.35)) - vec2(.68, .17);
    return min(d, max(c.x, c.y));
  }
  float W = 4.1, i = floor((ax - 4.5) / W), u = ax - 4.5 - (i + .5) * W, h = hsh(i * 3.7 + sign(x) * 11.);
  return max(y - (3.7 + 3.1 * h + rag), -opening(u, y, 1.3, 2.5));
}
float sidewall(vec2 q) {
  float W = 3.7, i = floor(q.x / W), u = q.x - (i + .5) * W, h = hsh(i * 5.3 + 2.);
  return max(q.y - (3.3 + 2.8 * h + .2 * sin(q.x * 3.1) + .12 * sin(q.x * 8.3)), -opening(u, q.y, 1.2, 2.2));
}
float prof(int k, vec2 q) { float s = k == 2 ? .5 : 1.; return k == 1 ? sidewall(q) : back(q * s + vec2(k == 2 ? 2.3 : 0., 0)) / s; }
vec2 grad(int k, vec2 q) {
  const float e = .02; float v[4];
  for (int j = Z; j < 4; j++) v[j] = prof(k, q + (j < 2 ? vec2(e, 0) : vec2(0, e)) * (j == 0 || j == 2 ? 1. : -1.));
  vec2 g = vec2(v[0] - v[1], v[2] - v[3]); return g / max(length(g), 1e-4);
}

// m: 0 sky, 1 floor, 2 a wall's face, 3 the side of an opening, 4 column, 5 plinth. k: which wall. d: metres inside its outline
struct Hit { float t; int m; int k; vec3 n; vec2 q; float d; };
// a wall is a slab: k 0 the back arcade, 1 a side wall (it faces x), 2 the far court
void slab(int k, vec3 ro, vec3 rd, inout Hit h, float px) {
  float where = k == 0 ? ZW : k == 1 ? (rd.x > 0. ? 9.6 : -9.6) : -27., half_ = k == 0 ? .5 : k == 1 ? .45 : .9;
  float dir = k == 1 ? rd.x : rd.z, from = k == 1 ? ro.x : ro.z; if (abs(dir) < 1e-4) return;
  float t0 = (where - sign(dir) * half_ - from) / dir, t1 = (where + sign(dir) * half_ - from) / dir;
  if (t0 < .05 || t0 > h.t) return;
  vec3 p = ro + rd * t0; vec2 q = k == 1 ? vec2(p.z, p.y) : p.xy;
  if (k == 1 && q.x > 4.) return;
  float d = prof(k, q), w = px * t0 * 1.7;
  if (d < w) { vec3 n = k == 1 ? vec3(-sign(dir), 0, 0) : vec3(0, 0, -sign(dir)); h = Hit(t0, 2, k, n, q, -d); return; }
  p = ro + rd * t1; if (prof(k, k == 1 ? vec2(p.z, p.y) : p.xy) >= 0.) return;
  float a = t0, b = t1;
  for (int i = Z; i < 6; i++) { float m = .5 * (a + b); p = ro + rd * m; if (prof(k, k == 1 ? vec2(p.z, p.y) : p.xy) < 0.) b = m; else a = m; }
  if (b > h.t) return;
  p = ro + rd * b; q = k == 1 ? vec2(p.z, p.y) : p.xy; vec2 g = grad(k, q);
  h = Hit(b, 3, k, k == 1 ? vec3(0, g.y, g.x) : vec3(g, 0), q, b - t0);
}
${DRUM}
Hit cast_(vec3 ro, vec3 rd, float px) {
  Hit h = Hit(1e5, 0, 0, vec3(0), vec2(0), 1.);
  if (uK > .5 && rd.y < -1e-4) { float t = -ro.y / rd.y; vec3 p = ro + rd * t; h = Hit(t, 1, 0, vec3(0, 1, 0), p.xz, 1.); }
  for (int i = Z; i < 2; i++) lid(ro, rd, i == 0 ? 1.35 : 1.75, i == 0 ? .2 : .1, h);
  for (int i = Z; i < 12; i++) drum(ro, rd, DR[i], DK[i], h, px);
  for (int k = Z; k < 3; k++) slab(k, ro, rd, h, px);
  return h;
}
// is the light seen from p: the walls and columns stand in its way
float sunAt(vec3 p, vec3 L) {
  if (L.z < -.05) for (int i = Z; i < 2; i++) { float s = (ZW + (i == 0 ? .5 : -.5) - p.z) / L.z; if (s > 0. && back(p.xy + L.xy * s) < 0.) return 0.; }
  if (abs(L.x) > .02) { float s = (sign(L.x) * 9.2 - p.x) / L.x; if (s > 0.) { vec2 q = vec2(p.z + L.z * s, p.y + L.y * s); if (q.x < 4. && sidewall(q) < 0.) return 0.; } }
  vec2 l = L.xz; float ll = dot(l, l);
  for (int i = Z; i < 5; i++) { vec4 c = DR[i]; float s = dot(c.xy - p.xz, l) / ll; if (s > c.z && length(p.xz + l * s - c.xy) < c.z && p.y + L.y * s < c.w) return 0.; }
  return 1.;
}
${STOOD}vec3 paving(vec3 p, float t, float lit) {
  vec3 L = uB.xyz, c;
  float away = smoothstep(9., 30., t);
  float f = 0.;
  for (int i = Z; i < ${MEN.length + 2}; i++) {
    vec4 m = i == 0 ? vec4(uC.xy, 2.9, .34) : i == 1 ? vec4(uD.xy, 3.1, .8) : vec4(MEN[max(i - 2, 0)], 1.3, .42);
    f = max(f, stood(p, L, m.xy, m.z, m.w));
  }
  float on = lit * (1. - f);
  bool plinth = p.y > .02;
  vec2 g = p.xz * .9 + .2 * vec2(noise(p.xz * 1.3), noise(p.xz * 1.3 + 7.));
  float row = floor(g.y); g.x += hsh(row) * 3.; vec2 cell = vec2(floor(g.x / 1.35), row);
  vec2 e = vec2(fract(g.x / 1.35) * 1.35, fract(g.y)); float joint = min(min(e.x, 1.35 - e.x), min(e.y, 1. - e.y)), h = hash(cell + 3.);
  if (plinth) { float R = length(p.xz), a = atan(p.x, p.z) * 4.5; joint = min(abs(R - 1.0), abs(fract(a) - .5) * R * .22 + step(R, 1.0)); h = hash(vec2(floor(a), step(1., R))); }
  vec3 hi = mix(vec3(.98, .47, .05), vec3(.76, .3, .042), step(.55, h));
  vec3 lo = mix(vec3(.088, .034, .085), vec3(.064, .025, .072), step(.5, h));
  c = on > .5 ? hi : lo;
  float jw = max(.022, t * .0019);
  c = mix(c, on > .5 ? vec3(.3, .085, .035) : vec3(.033, .012, .045), (1. - smoothstep(jw * .55, jw, joint)) * (1. - .7 * away));
  // the edge of each flag that faces the light
  if (!plinth) c = mix(c, on > .5 ? vec3(1.25, .8, .2) : vec3(.19, .075, .12), step(jw, joint) * step(e.y, jw * 3.5) * (1. - away));
  float moss = fbm(p.xz * .85 + 4.) + .16 * (noise(p.xz * 11.) - .5);
  if (moss > .57 && !plinth) c = on > .5 ? mix(vec3(.46, .27, .03), vec3(.27, .17, .035), step(.63, moss)) : vec3(.04, .03, .045);
  // hatched in the shade, dry brushed everywhere
  c *= 1. - .24 * step(on, .5) * step(.68, fract(dot(p.xz, vec2(6.5, 4.)) + 1.4 * noise(p.xz * 4.))) * (1. - away);
  c *= .86 + .28 * noise(p.xz * vec2(9., 2.2) + noise(p.xz * 3.));
  // the ring of light running out from her over the floor
  float R = length(p.xz - uC.xy) + .35 * (noise(p.xz * 2.2) - .5), e_ = R - uC.z;
  if (uC.w > 0.) {
    c = mix(c, vec3(1.3, .82, .24), step(e_, 0.) * smoothstep(-2.4, 0., e_) * uC.w);
    c = mix(c, vec3(1.6, 1.35, .72), step(abs(e_), .14 + .012 * uC.z) * uC.w);
    c = mix(c, vec3(.3, .1, .02), step(abs(e_ - .3 - .02 * uC.z), .04 + .004 * uC.z) * uC.w);
  }
  // the floor splits from the butt of her staff
  if (uD.z >= 0.) {
    vec2 d = p.xz - vec2(-.86, .12); float r = length(d), a = atan(d.y, d.x) + .5 * (noise(vec2(r * 2.3, 4.)) - .5);
    float N = 11., k = floor(a / 6.2831853 * N), da = abs(a - (k + .25 + .5 * hsh(k)) * 6.2831853 / N) * r;
    float reach = (1. - exp(-uD.z * 30.)) * (2.2 + 5. * hsh(k + 7.)), wd = .075 * max(0., 1. - r / reach);
    if (r < reach) { if (da < wd + .03) c = vec3(.16, .05, .01); if (da < wd * .72) c = vec3(2.2, 1.7, .6); }
    float ring = abs(r - .3 - 26. * uD.z); c = mix(c, vec3(1.9, 1.6, .85), step(ring, .1 + uD.z) * (1. - smoothstep(.04, .12, uD.z)));
  }
  // the near floor falls away into shadow, so the eye goes in to her
  return c * mix(.5, 1., smoothstep(1.5, 5., t));
}
// stone that stands: three flat tones, laid courses, moss, a hot edge against the disc and ink round it
vec3 stone(Hit h, vec3 p, vec3 rd, float px, float lit) {
  vec3 L = uB.xyz, n = h.n, c; float t = h.t, w = px * t * 1.7, away = smoothstep(14., 40., t);
  float wob = .2 * (noise(vec2(p.x + p.z * .7, p.y) * 5.) - .5), nl = dot(n, L) + wob, fill = dot(n, normalize(vec3(-.35, .55, .76))) + wob;
  float sun = nl > .08 ? lit : 0.;
  c = sun > .5 ? vec3(.56, .19, .035) : fill > .34 ? vec3(.11, .04, .095) : fill > -.15 ? vec3(.078, .028, .082) : vec3(.052, .019, .064);
  if (h.m == 3) c = nl > .3 ? vec3(.98, .46, .045) : nl > -.1 ? vec3(.38, .12, .04) : vec3(.07, .026, .062);
  vec2 g = vec2(0); float u = 0.;
  if (h.m == 2) u = h.q.x; else if (h.m == 3) u = h.k == 1 ? p.x : p.z; else u = atan(n.x, n.z) * .55;
  float size = h.k == 2 ? 2. : 1., row = floor(p.y / (.44 * size)), x = u / (.92 * size) + .5 * mod(row, 2.) + .2 * hsh(row);
  if (h.m != 5) {
    float bed = min(fract(p.y / (.44 * size)), 1. - fract(p.y / (.44 * size))) * .44 * size, head = min(fract(x), 1. - fract(x)) * .92 * size, jw = max(.018, t * .0012);
    if (h.m == 4) head = 1.;
    c *= .82 + .38 * hash(vec2(floor(x), row));
    c = mix(c, vec3(.028, .01, .04), (1. - smoothstep(jw * .6, jw, min(bed, head))) * (1. - away) * .7);
    // flutes
    if (h.m == 4) c *= 1. - .3 * step(.55, fract(h.q.x * 2.55)) * (1. - away);
  }
  float moss = noise(vec2(u, p.y) * 3.1) + .5 * noise(vec2(u, p.y) * 9.);
  if (p.y < .7 + noise(vec2(u * 2., 1.)) && moss > .78) c = vec3(.05, .035, .05);
  c *= 1. - .22 * step(.64, fract((u + p.y * 1.25) * 7.5 + 1.3 * noise(vec2(u, p.y) * 3.))) * step(sun, .5) * (1. - smoothstep(6., 18., t));
  c *= .86 + .28 * noise(vec2(u * 3., p.y * 1.1) + noise(vec2(u, p.y) * 2.));
  // the rim: along the edge that looks towards the disc
  if (h.m == 2) {
    g = grad(h.k, h.q);
    float plane = h.k == 1 ? (rd.x > 0. ? 9.6 : -9.6) : h.k == 2 ? -27. : ZW, s = h.k == 1 ? (plane - uEye.x) / uA.x : (plane - uEye.z) / uA.z;
    vec3 sp = uEye + uA.xyz * abs(s); vec2 toward = (h.k == 1 ? vec2(sp.z, sp.y) : sp.xy) - h.q;
    float facing = dot(g, normalize(toward));
    if (h.d < w * 4.2 + .05 && facing > .1) c = h.d < w * 2. + .02 && facing > .5 ? vec3(1.55, 1.1, .4) : vec3(.95, .38, .045);
  } else if (h.m == 4 && h.d < w * 4. + .03 && dot(n, uA.xyz) > -.6) c = vec3(1.1, .6, .1);
  if (h.d < w && h.m != 3) c = vec3(.045, .018, .025);
  if (h.m == 3 && h.d < w * 1.2) c = vec3(.045, .018, .025);
  return c;
}
// light standing in the dusty air, where it has come through the arches
float shafts(vec3 rd, float tmax) {
  vec3 L = uB.xyz; if (L.z > -.2) return 0.;
  float j = fract(dot(gl_FragCoord.xy, vec2(.7548, .5698))), far = min(tmax, 26.), sum = 0.;
  for (int i = Z; i < 14; i++) {
    vec3 q = uEye + rd * (.4 + far * (float(i) + j) / 14.);
    if (q.y < 0. || q.z < ZW) continue;
    vec3 h = q + L * ((ZW - q.z) / L.z);
    float through = smoothstep(-.05, .05, back(h.xy)) * mix(1., .05, smoothstep(3.9, 5.6, h.y));
    sum += through * exp(-q.y * .2) * (.2 + 2. * smoothstep(.42, .66, noise(vec2(h.x * 1.5, h.y * 1.5 + uT * .5))));
  }
  return sum / 14. * far / 26.;
}
void main() {
  vec3 rd = ray(), gold = vec3(1.3, .82, .24);
  float px = 1. / 360. / uLens, ang = acos(clamp(dot(rd, uA.xyz), -1., 1.));
  Hit h = cast_(uEye, rd, px);
  if (uFar < 1e4 && (h.m == 0 || h.t * dot(rd, uFwd) > uFar)) discard;
  float sh = clamp(shafts(rd, h.t) * (.25 + .75 * uB.w) * 1.5, 0., 1.);
  sh = mix(sh, floor(sh * 5. + .5) / 5., .5);
  // over the sky only the shafts are laid
  if (h.m == 0) { float a = sh * .3; o = vec4(gold * a, a); return; }
  vec3 p = uEye + rd * h.t, c;
  float lit = sunAt(p + h.n * .03, uB.xyz);
  if (h.m == 1 || (h.m == 5 && h.n.y > .5)) {
    c = paving(p, h.t, lit);
    // the disc's road across the stones, broken into dashes, running to her
    float off = abs(atan(rd.x, -rd.z) - atan(uA.x, -uA.z)), road = smoothstep(uA.w * .75, 0., off) * smoothstep(3., 9., h.t) * uB.w;
    float dash = step(.62 - .2 * road, noise(vec2(p.x * 1.6, p.z * 7. + uT * .4)));
    c = mix(c, vec3(1.22, .72, .1), road * dash * (.35 + .55 * lit));
  } else c = stone(h, p, rd, px, lit);
  float f = (1. - exp(-max(h.t - 13., 0.) / 34.)) * .66;
  vec3 hz = mix(vec3(.2, .04, .1), vec3(.78, .2, .035), exp(-max(0., ang - uA.w * .55) * 3.));
  // dust lying along the floor
  f = max(f, .26 * smoothstep(.7, -.1, p.y) * smoothstep(8., 24., h.t));
  o = vec4(mix(mix(c, hz, f), gold, sh * .34) * (1. - uDim * vec3(.85, 1., .7)), 1);
}`;

// ---- the take ----------------------------------------------------------------------------------------------------------------------
// monotone cubic through keys [t, ...numbers], so that nothing overshoots or stalls between them
function spline(K, t) {
  const n = K.length;
  let i = 0;
  while (i < n - 2 && t >= K[i + 1][0]) i++;
  const h = K[i + 1][0] - K[i][0], u = clamp((t - K[i][0]) / h), u2 = u * u, u3 = u2 * u;
  return K[0].slice(1).map((_, j) => {
    const V = (k) => K[k][j + 1], slope = (k) => (V(k + 1) - V(k)) / (K[k + 1][0] - K[k][0]);
    const m = (k) => { if (k === 0) return slope(0) * 0.6; if (k === n - 1) return slope(n - 2) * 0.6; const a = slope(k - 1), b = slope(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
    return (2 * u3 - 3 * u2 + 1) * V(i) + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * V(i + 1) + (u3 - u2) * h * m(i + 1);
  });
}
// [t, eye, to, fov, roll]: low in the grass, creeping in on the held breath; thrown to the floor and wide as the disc climbs; then an arc
// round her through the court, shadows wheeling, and one push up and in until she is as large as the frame, the disc a ring about her
const CAM = [
  [9.35, -0.8, 0.46, 5.9, 0.3, 1.7, 0, 41, -0.05],
  [9.6, -0.66, 0.4, 5.3, 0.24, 1.74, 0, 38, -0.035],
  [9.75, -0.45, 0.26, 5.3, 0.02, 2.1, 0, 50, -0.11],
  [10.2, -1.75, 0.28, 5.0, 0, 2.22, 0, 50, -0.1],
  [10.75, 1.7, 1.0, 5.0, 0, 2.05, 0, 47, 0.07],
  [11.3, 0.2, 0.5, 4.45, 0, 1.72, 0, 40, 0],
  [11.66, 0.08, 0.48, 4.22, 0, 1.69, 0, 39.5, 0],
  [11.875, 0.05, 0.48, 4.15, 0, 1.69, 0, 39.5, 0],
];
export function view(t) {
  const [a, b, c, d, e, f, fov, roll] = spline(CAM, t);
  return { eye: [a, b, c], to: [d, e, f], fov, roll };
}
// [t, the disc's height in radians, its radius, the light's height, how far round from the disc the light stands]
const SUN = [
  [9.35, -0.33, 0.45, 0.08, -0.95],
  [9.6, -0.29, 0.47, 0.09, -0.85],
  [9.75, -0.06, 0.54, 0.11, -0.6],
  [10.05, 0.07, 0.56, 0.125, -0.3],
  [10.45, 0.14, 0.54, 0.145, 0.05],
  [10.75, 0.15, 0.5, 0.16, 0.32],
  [11.3, 0.2, 0.425, 0.185, 0.22],
  [11.875, 0.212, 0.4, 0.2, 0.05],
];
const dirOf = (az, el) => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
// the disc stays behind her wherever the camera goes; the light that throws the shadows swings round under it
export function sun(t, v) {
  const [el, R, lel, off] = spline(SUN, t), az = Math.atan2(-v.eye[0], v.eye[2]);
  return { disc: [...dirOf(az, el), R], light: dirOf(az + off, lel), rise: smooth(9.35, 9.55, t) * 0.35 + 0.65 * smooth(9.6, 9.95, t) };
}
// the world point that lands on sheet point (x, y) at depth d
export function unview(v, d, x, y) {
  const { f, r, u, lens } = basis(v);
  return v.eye.map((e, i) => e + (f[i] * lens + r[i] * ((x - 640) / 360) + u[i] * ((360 - y) / 360)) * (d / lens));
}

// ---- drawing tricks ----------------------------------------------------------------------------------------------------------------
// backlit: everything but the rim and the glows goes down in value
export function dim(P, k, tint = [0.45, 0.34, 0.34]) {
  const T = tint.map((c) => 1 - (1 - c) * k), d = (c) => (typeof c === "string" ? rgb(c).map((x, i) => x * T[i]) : c);
  const s = (o) => ({ ...o, ...(o.col && { col: d(o.col) }), ...(o.col2 && { col2: d(o.col2) }), ...(o.shade && { shade: d(o.shade) }) });
  return { fill: (q, o = {}) => P.fill(q, s(o)), line: (q, w, c, o) => P.line(q, w, d(c), o), with: (f, g) => P.with(f, g) };
}
// a solid shape of one colour: no lines inside it, only her eyes and the pale half of its mask cut out. edge: a band round it
export function solid(P, col, cut = col, edge = null) {
  const eye = (o) => o.col === "#f7efe4" || o.col === "#f4e3c4";
  const glow = (o) => o.add || (o.soft ?? 0) > 3 || (o.a1 ?? 1) < 0.6;
  const plain = { col2: undefined, shade: undefined, rim: undefined, tex: 0, a1: 1, ink: edge ?? undefined, inkW: edge ? 13 : 0 };
  return {
    fill: (q, o = {}) => { if (eye(o)) P.fill(q, { ...o, ...plain, col: cut, ink: undefined, inkW: 0 }); else if (!glow(o) && o.z !== 14) P.fill(q, { ...o, ...plain, col }); },
    line: (q, w, c, o = {}) => { if (!glow(o) && o.z !== 14) P.line(q, w, edge ?? col, { ...o, a1: 1, ink: edge ?? undefined, inkW: edge ? 9 : 0 }); },
    with: (f, g) => P.with(f, g),
  };
}
// grass in tufts over the court, thickest where the take begins
const TUFTS = Array.from({ length: 220 }, (_, i) => {
  if (i >= 150) { const th = 6.283 * hash(i + 8), r = 1.85 + 1.9 * hash(i + 9); return { x: Math.cos(th) * r, z: Math.sin(th) * r, i, h: 0.07 + 0.09 * hash(i + 5) }; }
  const near = i < 60, side = i < 36 ? -3.6 + 3 * hash(i + 1) : 1 + 2.6 * hash(i + 1);
  const x = near ? side : -8 + 16 * hash(i + 2), z = near ? 2.4 + 3.4 * hash(i + 3) : -12 + 16 * hash(i + 4);
  return { x, z, i, h: (near ? 0.2 : 0.16) + 0.26 * hash(i + 5) ** 2 };
}).filter(({ x, z, i }) => Math.hypot(x, z) > 1.8 && !(i < 150 && x > -1.3 && x < 1.9 && z > 1.6 && z < 6));
// lo..hi: the depths to draw; wind: how hard her blast lays them over
export function grass(P, v, t, lo, hi, wind) {
  for (const g of TUFTS) {
    const base = at(v, [g.x, 0, g.z]);
    if (base.z < lo || base.z >= hi || base.z < 0.8 || base.x < -200 || base.x > 1480) continue;
    const R = Math.hypot(g.x, g.z) || 1, push = wind * ramp(0, 0.2, t - 9.62 - R / 16) * (0.6 + 0.4 * Math.sin(t * 17 + g.i));
    const far = clamp((base.z - 6) / 12);
    for (let b = 0; b < 7; b++) {
      const h = g.h * (0.55 + 0.7 * hash(g.i * 7 + b)), dx = (b - 3) * 0.035 + 0.02 * Math.sin(t * 3 + g.i + b);
      const lean = (b - 3) * 0.05 + 0.03 * Math.sin(t * 2.3 + g.i * 2 + b);
      const q = [0, 0.55, 1].map((u) => at(v, [g.x + dx + u * u * (lean + (g.x / R) * push * 0.3), h * u * (1 - 0.35 * push * u), g.z + u * u * (g.z / R) * push * 0.3]));
      if (q[2].z < 0.7) continue;
      const w = Math.min(46, 0.028 * base.k), pts = q.map((p) => [p.x, p.y]);
      P.line(pts, [w, w * 0.7, 0], far > 0.5 ? "#3c2408" : b % 2 ? "#171003" : "#2a1d05", { wob: 0.6, step: 8 });
      if (b % 2 === 0) P.line(pts.map(([x, y], k) => [x + w * 0.22 * k, y]), [0, w * 0.26, 0], far > 0.5 ? "#c98a20" : [1.25, 0.82, 0.18], { wob: 0.4, step: 8 });
    }
  }
}
// dust motes standing in the light
export function motes(P, v, t, n = 70) {
  for (let i = 0; i < n; i++) {
    const x = -5 + 10 * hash(i + 61), y = 0.2 + ((hash(i + 62) * 3.6 + 0.22 * t * (1 + hash(i))) % 3.6), z = -5 + 10.5 * hash(i + 63);
    const p = at(v, [x + 0.12 * Math.sin(t * 1.7 + i), y, z]);
    if (p.z < 0.6) continue;
    const r = Math.min(9, p.k * (0.008 + 0.012 * hash(i + 64))), a = 0.5 + 0.5 * Math.sin(t * 7 + i * 2);
    P.fill([[p.x - r, p.y, 1], [p.x, p.y - r, 1], [p.x + r, p.y, 1], [p.x, p.y + r, 1]], { col: [1.8, 1.3, 0.5], a1: a, add: 0.6, wob: 0, step: 999 });
  }
}

// light shafts standing out of the arcade's openings, away from the disc: [x, y at the wall, half width in metres]
const BAYS = [[-2.2, 4.4, 0.55], [2.6, 3.6, 0.45], [-6.55, 3.6, 0.85], [6.55, 3.6, 0.85]];
export function beams(P, v, disc, t, k) {
  const sun = at(v, v.eye.map((e, i) => e + disc[i] * 200));
  BAYS.forEach(([x, y, w], i) => {
    const o = at(v, [x, y, -15.4]);
    if (o.z < 1) return;
    const dx = o.x - sun.x, dy = o.y - sun.y + 140, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, len = 560 + 260 * hash(i + 90);
    const a = o.k * w * (0.75 + 0.25 * Math.sin(t * 2.6 + i * 1.7)), b = a * 3.4, E = (d, s) => [o.x + ux * d - uy * s, o.y + uy * d + ux * s];
    P.fill([E(0, a), E(0, -a), E(len, -b), E(len, b)], { col: [1.8, 1.2, 0.42], add: 1, a1: 0.12 * k, soft: 16, wob: 0, step: 999 });
    P.fill([E(0, a * 0.3), E(0, -a * 0.1), E(len * 0.8, -b * 0.12), E(len * 0.8, b * 0.3)], { col: [2, 1.5, 0.7], add: 1, a1: 0.14 * k, soft: 5, wob: 0, step: 999 });
  });
}

// static rubble and fallen stones round the court: [x, z, size]
const RUBBLE = Array.from({ length: 44 }, (_, i) => { const th = 6.283 * hash(i + 201), r = 2.3 + 6 * hash(i + 202) ** 1.3; return [Math.cos(th) * r, Math.sin(th) * r, 0.05 + 0.2 * hash(i + 203) ** 2, i]; })
  .filter(([x, z]) => !(x > -1.7 && x < 2 && z > 1.6 && z < 7.5));
export function rubble(P, v, lo, hi, paint) {
  for (const [x, z, size, i] of RUBBLE) {
    const p = at(v, [x, size * 0.45, z]), q = p.k * size;
    if (p.z < Math.max(lo, 1) || p.z >= hi || q < 2 || p.x < -100 || p.x > 1380) continue;
    P.fill(Array.from({ length: 12 }, (_, k) => [p.x + q * 1.5 * Math.cos(k * 0.524), p.y + q * 0.5 + q * 0.36 * Math.sin(k * 0.524)]), { col: "#12040f", a1: 0.7, soft: q * 0.2, wob: 0 });
    paint(P, p.x, p.y, q, i);
  }
}
// space.js's camera, for the court's own shaders
export function load(F) { F.shader("MAREL_SKY", SKY); F.shader("MAREL_COURT", COURT); }
export function court(F, v, { t, a, b, c, d, dim = 0, far = 1e4 }) {
  const { f, r, u, lens } = basis(v), all = far >= 1e4;
  const uni = { uT: t, uK: all ? 1 : 0, uA: a, uB: b, uC: c, uD: d, uEye: v.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uFar: far, uDim: dim, uJolt: F.jolt };
  if (all) F.g.draw(F.air.MAREL_SKY, F.paint, uni);
  F.g.draw(F.air.MAREL_COURT, F.paint, uni, "over");
}

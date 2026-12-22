// Twice round the sky, truly: the cord's ramp is the Riemann surface of the square root (y = +-H cos(a/2), two sheets crossing along
// a = pi), standing in real space round a spire at the branch point, the city below and the other sheet's city hanging over it. Here:
// its shader, the camera that rides the light round it twice, and the sparks that give the ride its speed.
import { glsl } from "../gl.js";
import { at } from "../space.js";
import { clamp, hash } from "../fx.js";

export const R = 6, H = 2.6, TAU = Math.PI * 2;
export const HIT = 11.5, BURST = HIT + 2 / 24; // the closed loop lets go after its two drawn frames
export const FLOOR = -2.8;                     // the top of the spire: what the warden stands on
// a point of the ramp, phi 0..4pi along the path: start low in front, above it after one turn, home after two
export const wp = (phi, r = R, lift = 0) => [r * Math.sin(phi), -H * Math.cos(phi / 2) + lift, r * Math.cos(phi)];
// closed, the loop rises and flies back into the sky behind him, the size of the city, and a wave of gold runs out across it
const opened = (t) => 1 - (1 - clamp((t - BURST) / 0.46)) ** 4;
export const ringR = (t) => R + 16 * opened(t);
export const ringH = (t) => H + 8.4 * opened(t);
export const ringAt = (t) => [0, 3.5 * opened(t), -30 * opened(t)]; // the shader has the same two numbers
export const wave = (t) => (t < BURST ? 0 : R + 74 * (1 - Math.exp(-(t - BURST) * 2.1)));

export const BODY = glsl`
#define STEPS 170
const float H0 = 2.6, TAU = 6.2831853, FLOOR = -2.8;
const vec3 KEY = vec3(-.549, .689, .472);
// uA: x how far the light has written (0..4pi), y which sheet's sky (0 violet, 1 persimmon), z impact mode, w the second pulse (phi)
// uB: the light's head, w how hard it burns. uC: the closing point, w gold thrown over everything at the hit
// uD: x night after the close, y the ramp's radius, z the wave's radius (0 none), w the ramp's half height
// uK: the hush while the end hangs over the start: the world goes down, the two ends do not
float fbm3(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise3(p); p = p * 2.03 + 1.7; a *= .5; } return s; }
float angle(vec3 p) { return atan(p.x, p.z); }
float slab(vec2 q) { return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
// the ramp's own middle: the axis, until the closed loop rises and flies back into the sky
vec3 own(vec3 p) { return p - vec3(0, 3.5, -30.) * (uD.y - 6.) / 16.; }
// The ramp is not a road: it is only what the light has written, a brush stroke of fire banked toward the axis and torn into tongues.
// Both sheets of the root are measured, each along its own run of phi.
// x distance, y how far across the stroke (-1..1), z how far along the path (0..4pi)
// a tongue of flame in each cell of x, leaning back, no two the same length (0 at both ends of its cell, so no step)
float tongue(float x) { float f = fract(x), k = f < .66 ? f / .66 : (1. - f) / .34; return k * k * (.25 + 1.3 * fract(sin(floor(x) * 91.7) * 437.5)); }
vec3 strand(float dr, float h, float phi) {
  float grow = uD.y - 6., big = 1. + grow * .2, age = uA.x - phi, arc = phi * 6.;
  float u = dr * .8 + h * .6, v = h * .8 - dr * .6; // banked: it shows its face from level and from above
  float w = .4 * big * mix(1.25, .8, clamp(age / 7., 0., 1.)) * (.35 + .65 * smoothstep(0., .5, age));
  float side = w * (1. + (u > 0. ? .7 * tongue(arc * .8 - uT * 2.6) : .3 * tongue(arc * 1.2 + .4 - uT * 3.4)));
  float ahead = max(0., min(-age, 4. * 3.14159265 - phi)) * 5.; // not written yet: how far back along the loop to what is
  return vec3(max(slab(vec2(abs(u) - side, abs(v) - .05 * big)), ahead), u / side, phi);
}
vec3 ramp3(vec3 p) {
  p = own(p);
  float H = uD.w, r = length(p.xz), a = angle(p), c = cos(a * .5), s = sin(a * .5), sl = 1. / sqrt(1. + .25 * H * H * s * s / max(r * r, 4.));
  float lp = a >= 0. ? a : a + 2. * TAU; // the upper sheet runs pi..3pi, the lower one the rest
  vec3 up = strand(r - uD.y, (p.y - H * c) * sl, a + TAU), lo = strand(r - uD.y, (p.y + H * c) * sl, lp);
  return up.x < lo.x ? up : lo;
}
// the spire at the branch point: a round dais, a corbel under it, a shaft with ledges running down into the cloud
float spire(vec3 p) {
  float r = length(p.xz);
  if (r > 3.) return r - 2.4;
  float dn = FLOOR - p.y, d = slab(vec2(r - 1.75, abs(dn - .15) - .15)) - .02;
  d = min(d, max(max(r - (1.5 - (dn - .3) * .85), dn - 1.5), .3 - dn) * .7);
  float rad = .5 + .028 * max(dn, 0.);
  d = min(d, max(r - rad, .3 - dn));
  float ly = mod(p.y, 3.4) - 1.7;
  return min(d, max(slab(vec2(r - rad - .34, abs(ly) - .08)), 1.6 - dn));
}
// a tower of the sky city on its floating rock, base at the origin; m: 0 wall, 1 roof, 2 rock
float tower(vec3 q, float w, float h, out float m) {
  float k = 1. - .25 * clamp(q.y / h, 0., 1.), d = box(q - vec3(0, h * .5, 0), vec3(w * k, h * .5, w * k), .06);
  m = 0.;
  float fl = w * 1.7, ly = q.y - fl * clamp(floor(q.y / fl + .5), 1., floor(h / fl));
  float led = box(vec3(q.x, ly, q.z), vec3(w * k * 1.22, w * .1, w * k * 1.22), .03);
  if (led < d) { d = led; m = 1.; }
  vec3 o = q - vec3(0, h + w * .62, 0);
  float dome = smin(length(o * vec3(1, 1.12, 1)) - w * .95, capsule(o, vec3(0, w * .3, 0), vec3(0, w * 2.3, 0), w * .08), w * .9);
  if (dome < d) { d = dome; m = 1.; }
  if (q.y < .5) {
    float u = clamp(1. + q.y / (w * 4.2), 0., 1.);
    float rk = max(length(q.xz) - w * 1.6 * sqrt(u) - w * .7 * (noise3(q * 1.6) - .5), max(q.y, -q.y - w * 4.2)) * .7;
    if (rk < d) { d = rk; m = 2.; }
  }
  return d;
}
// one ring of the city: radius Rr, n towers, their feet at base
vec3 ring(vec3 p, float Rr, float n, float base, float sd) {
  float r = length(p.xz);
  if (abs(r - Rr) > 7.) return vec3(abs(r - Rr) - 5., 0, 0);
  float cell = TAU / n, a = angle(p), i = floor(a / cell), id = mod(i, n);
  float h1 = hash3(vec3(id, sd, 1.)), h2 = hash3(vec3(id, sd, 7.)), h3 = hash3(vec3(id, sd, 13.));
  float ca = (i + .5 + (h1 - .5) * .2) * cell, rr = Rr + (h2 - .5) * 5.;
  vec3 q = p - vec3(sin(ca) * rr, base - 5. * h1, cos(ca) * rr);
  q.xz = mat2(cos(ca), sin(ca), -sin(ca), cos(ca)) * q.xz;
  float m, d = tower(q, .7 + .95 * h2, 4.5 + 13. * h3 * h3, m);
  return vec3(min(d, (.5 * cell - abs(a - (i + .5) * cell)) * r + 1.1), m, h3);
}
vec3 near3(vec3 a, vec3 b) { return a.x < b.x ? a : b; }
vec3 city(vec3 p) {
  vec3 u = vec3(p.x, -p.y, p.z);
  vec3 d = near3(ring(p, 27., 17., -13.5, 1.), ring(p, 41., 26., -13., 2.));
  d = near3(d, ring(p, 60., 36., -14., 3.));
  d = near3(d, ring(u, 31., 19., -17., 4.));       // the other sheet's city, hanging
  return near3(d, ring(u, 49., 28., -18., 5.));
}
// shards of the sky adrift round the ramp; the wave blows them outward
float shards(vec3 p) {
  float k = 1. + (uD.y - 6.) * .07;
  p.xz /= k;
  float r = length(p.xz), out_ = max(max(18. - r, r - 26.), abs(p.y) - 11.);
  if (out_ > .6) return out_;
  vec3 c = floor(p / 4.2), f = p - (c + .5) * 4.2;
  float edge = 2.1 - max(abs(f.x), max(abs(f.y), abs(f.z))) + .55;
  if (hash3(c) > .15) return edge;
  f -= (vec3(hash3(c + 3.), hash3(c + 5.), hash3(c + 9.)) - .5) * 1.4;
  f.xy = rot(c.x + uT * .9) * f.xy; f.yz = rot(c.z + uT * .6) * f.yz;
  return min((abs(f.x) * 1.5 + abs(f.y) * .6 + abs(f.z) * 1.8 - (.2 + .45 * hash3(c + 11.))) * .42, edge);
}
float map(vec3 p) { return min(min(ramp3(p).x, city(p).x), min(spire(p), shards(p))); }
const vec3 PAPER = vec3(1.02, .93, .7), BLACK = vec3(.086, .04, .19);
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 rb = ramp3(p);
  float phi = rb.z, dr = rb.x, dk = shards(p), ds = spire(p);
  vec3 cy = city(p);
  bool onRamp = dr <= cy.x && dr <= dk && dr <= ds;
  bool onSpire = !onRamp && ds <= cy.x && ds <= dk;
  if (uA.z > .5) { // an impact frame: everything one ink, the written loop the other
    bool flip = uA.z > 1.5;
    vec3 c = onRamp ? PAPER : BLACK;
    if (!onRamp && dot(n, normalize(uC.xyz - p)) > .72) c = PAPER;
    return vec4(flip ? PAPER + BLACK - c : c, 0);
  }
  float key = lit(p, n, KEY), ink = 1.;
  vec3 hv = uB.xyz - p; float hd = length(hv);
  float fr = 1. - abs(dot(n, rd));
  vec3 col, rimC = mix(vec3(1.25, .62, .34), vec3(1.4, .8, .34), uA.y);
  float radial = length(p.xz), band = uD.z > 0. ? exp(-abs(radial - uD.z) * .3) : 0., woke = step(radial, uD.z);
  if (onRamp) { // three flat tones and dry-brush streaks running with the light; the older fire is a shade lower
    float two = step(TAU, phi), age = uA.x - phi, ac = rb.y;
    float pulse = exp(-abs(phi - uA.w) * 2.2) * step(.01, uA.w) * step(uA.w, 4. * 3.14159 - .01);
    float core = abs(ac - .1 + .3 * (noise(vec2(phi * 3. - uT * 9., 1.)) - .5));
    col = core < .2 ? vec3(2.2, 1.75, .8) : core < .62 ? mix(vec3(1.7, .98, .13), vec3(1.7, .66, .1), two) : mix(vec3(1.2, .3, .05), vec3(.98, .09, .13), two);
    if (core > .2 && noise(vec2(phi * 4. - uT * 13., ac * 3.4)) > .66) col = mix(col, vec3(.42, .06, .12), .55);
    col *= 1. - .3 * smoothstep(.8, 4., age) * step(uD.y, 6.01);
    col += exp(-max(age, 0.) * 2.6) * vec3(.6, .5, .3) + pulse * vec3(1., .85, .45);
    ink = .95;
  } else if (onSpire) {
    float dn = FLOOR - p.y;
    if (n.y > .6 && dn < .1) {
      // the dais: dark stone, the sigil of the branch point let into it, and the warden's shadow on it
      col = key > .5 ? vec3(.4, .23, .6) : vec3(.24, .13, .42);
      float a = angle(p);
      float sig = step(abs(radial - 1.55), .045) + step(abs(radial - 1.22), .025) + step(abs(fract(a * 12. / TAU) - .5), .035 / max(radial, .2)) * step(1.22, radial) * step(radial, 1.55);
      col = mix(col, mix(vec3(.75, .42, .16), vec3(2.2, 1.45, .4), max(uD.x, uC.w)), clamp(sig, 0., 1.));
      vec2 q = (p.xz - vec2(.16, -.12)) / vec2(1.02, .8);
      col *= mix(.56, 1., smoothstep(.55, 1.05, length(q)));
      ink = .6;
    } else {
      col = key > .5 ? vec3(.3, .14, .42) : vec3(.12, .055, .25);
      col = mix(col, vec3(1.5, .86, .24), step(dn, .2) * step(.1, dn) + step(abs(mod(p.y, 3.4) - 1.7), .03) * step(1.6, dn));
      vec2 w = vec2(angle(p) * 10. / TAU, p.y * .9), f = fract(w) - .5;
      if (dn > 1.7 && abs(n.y) < .5 && abs(f.x) < .14 && abs(f.y) < .26 && hash3(vec3(floor(w), 4.)) > .55) { col = vec3(1.7, 1.05, .28); ink = .4; }
      col = mix(col, rimC, step(.66, fr) * step(.1, dot(n, vec3(.66, .2, -.72))));
    }
  } else if (dk < cy.x) {
    col = key > .5 ? mix(vec3(.46, .24, .62), vec3(.82, .3, .26), uA.y) : mix(vec3(.09, .045, .24), vec3(.2, .03, .14), uA.y);
    rimC = vec3(1.5, .85, .3);
  } else {
    bool up = p.y > 0.;
    float m = cy.y;
    vec3 wall = up ? (key > .5 ? vec3(.34, .075, .22) : vec3(.17, .025, .14)) : (key > .5 ? vec3(.19, .115, .42) : vec3(.08, .045, .23));
    vec3 roof = up ? (key > .5 ? vec3(.24, .13, .43) : vec3(.11, .055, .25)) : (key > .5 ? vec3(.5, .14, .32) : vec3(.24, .055, .21));
    vec3 rock = up ? (key > .5 ? vec3(.27, .06, .17) : vec3(.12, .02, .1)) : (key > .5 ? vec3(.14, .08, .29) : vec3(.05, .028, .15));
    col = m < .5 ? wall : m < 1.5 ? roof : rock;
    if (m < .5 && abs(n.y) < .5) {
      vec2 w = vec2((abs(n.x) > abs(n.z) ? p.z : p.x) * 1.9, p.y * 1.05), f = fract(w) - .5, i = floor(w);
      float arch = step(abs(f.x), .17) * step(-.24, f.y) * step(length(vec2(f.x, max(f.y - .08, 0.))), .17);
      if (arch > .5) { col = hash3(vec3(i, cy.z * 40.)) > mix(.82, .62, woke) ? mix(up ? vec3(1.5, 1., .42) : vec3(1.5, .85, .24), vec3(1.8, 1.15, .36), woke) : col * .45; ink = .5; }
    }
    // the wave: each tower it passes takes the gold on the side that faces the middle, and keeps a little of it
    float facing = step(.05, dot(n, -vec3(p.x, 0, p.z) / radial));
    col += vec3(1.05, .58, .15) * band * (.12 + .34 * facing) + vec3(.05, .022, .01) * woke * facing;
  }
  if (!onRamp) {
    col += vec3(1.05, .6, .12) * uB.w * step(.1, dot(n, hv / hd)) * (.3 * step(hd, 2.4) + .15 * step(hd, 4.2));
    col = mix(col, rimC, step(.62, fr) * step(.1, dot(n, vec3(.66, .2, -.72))) * (onSpire ? 0. : .85));
    col *= .93 + .14 * noise3(p * vec3(1.4, 5.5, 1.4));
  }
  col += vec3(.9, .5, .1) * uC.w * step(.05, dot(n, normalize(uC.xyz - p))) * smoothstep(30., 4., length(uC.xyz - p));
  if (!onRamp) col *= 1. - .42 * uK;
  return vec4(col, ink * (1. - .7 * smoothstep(24., 72., t)));
}
vec3 skyCol(vec3 rd, float full) {
  float s = uA.y;
  vec3 sun = normalize(vec3(.06, .16, -1.));
  float dd = acos(clamp(dot(rd, sun), -1., 1.)), k = smoothstep(.05, 1.6, dd);
  k = (floor(k * 8.) + smoothstep(.7, 1., fract(k * 8.))) / 8.;
  vec3 col = mix(mix(vec3(.44, .24, .64), vec3(.66, .15, .17), s), mix(vec3(.065, .03, .19), vec3(.13, .018, .13), s), k);
  float night = 1. - .66 * uD.x; // closed: the sky goes down and the loop is the light
  if (full < .5) return col * night;
  col *= night;
  // the ring of gold hung behind the loop: the warden's halo, the size of a moon, dark inside, a face reads against it
  float moon = 1. - uD.x;
  col += vec3(.34, .13, .04) * exp(-abs(dd - .3) * 11.) * moon;
  col *= mix(1., .58, step(dd, .28));
  col = mix(col, mix(vec3(2., 1.2, .32), vec3(2.4, 2., .95), step(dd, .295)), step(abs(dd - .3), .018) * moon);
  if (uD.x > .01 && rd.y > -.05) { // the night the closed loop brings has stars
    vec3 g = rd * 96.; float h = hash3(floor(g));
    col += step(.982, h) * smoothstep(.42, .08, length(fract(g) - .5)) * uD.x * mix(vec3(.9, .8, 1.3), vec3(1.6, 1.3, .8), step(.994, h));
  }
  for (int i = 0; i < 2; i++) { // cumulus: heads with one lit crest and a flat shadow
    float f = float(i);
    vec3 q = vec3(rd.x, rd.y * 2.1, rd.z) * (3.6 + 2.6 * f) + vec3(f * 9., f * 4., uT * .02);
    float band = smoothstep(.34, 0., abs(rd.y - (.0 + .36 * f))) * .2 - .07 * f;
    float n = fbm3(q) + band + .05 * noise3(q * 7.);
    if (n > .67) {
      vec3 body = i == 0 ? mix(vec3(.17, .085, .37), vec3(.33, .055, .18), s) : mix(vec3(.095, .045, .25), vec3(.2, .028, .15), s);
      if (fbm3(q + vec3(0, .2, 0)) + band < .665) body = i == 0 ? mix(vec3(.62, .32, .62), vec3(.86, .33, .22), s) : mix(vec3(.36, .16, .5), vec3(.6, .15, .24), s);
      col = mix(body * night, col, .18);
    }
  }
  if (rd.y < -.06) { // the sea of cloud far under the city
    float l = (-34. - uEye.y) / rd.y; vec2 at_ = uEye.xz + rd.xz * l, w = at_ * .03;
    float n = fbm(w + .8 * fbm(w * 1.4)), n2 = fbm(w + .8 * fbm(w * 1.4) + vec2(.07, .11));
    vec3 deck = mix(mix(vec3(.085, .045, .23), vec3(.12, .018, .13), s), mix(vec3(.21, .11, .39), vec3(.29, .055, .18), s), step(.47, n));
    deck = mix(deck, mix(vec3(.6, .32, .48), vec3(.72, .25, .22), s), step(.035, n - n2) * step(.47, n));
    deck *= night;
    if (uD.z > 0.) { // the wave crosses the whole sea
      float gap = length(at_) - uD.z;
      deck += vec3(1.7, 1., .28) * (exp(-abs(gap) * .22) * .8 + step(abs(gap), 1.1)) * (.4 + .9 * step(.47, n)) + vec3(.16, .07, .02) * step(gap, 0.);
    }
    col = mix(deck, col, clamp(smoothstep(60., 300., l) + smoothstep(-.16, -.06, rd.y), 0., 1.));
  }
  return col;
}
vec4 air(vec3 rd, float t) {
  if (uA.z > .5) {
    if (t < 1e4) return vec4(0);
    vec3 v = normalize(uC.xyz - uEye);
    vec2 q = vec2(dot(rd, uRight), dot(rd, uUp)) / dot(rd, uFwd) - vec2(dot(v, uRight), dot(v, uUp)) / dot(v, uFwd);
    float a = atan(q.y, q.x), ray = step(.57, noise(vec2(a * 19., 3.))) * step(.16 + .2 * noise(vec2(a * 41., 7.)), length(q));
    vec3 c = ray > .5 ? BLACK : PAPER;
    return vec4(uA.z > 1.5 ? PAPER + BLACK - c : c, 1);
  }
  vec3 col; float a;
  if (t >= 1e4) { col = skyCol(rd, 1.); a = 1.; }
  else {
    float f = 1. - exp(-max(t - 15., 0.) * mix(.031, .011, uD.x));
    a = (floor(f * 6.) + smoothstep(.7, 1., fract(f * 6.))) / 6. * .93; col = skyCol(rd, 0.);
    float mist = smoothstep(-9., -19., uEye.y + rd.y * t); // the towers stand in the cloud, they do not hang
    a = mix(a, .96, mist * step(30., length(uEye.xz + rd.xz * t)));
  }
  // a pool of dusk behind him, so that his outline reads against one quiet dark
  vec3 him = vec3(0, .6, 0) - uEye; float hd0 = length(him);
  col *= 1. - .48 * uK;
  float veil = smoothstep(.87, .975, dot(rd, him / hd0)) * step(hd0 + 4.5, t) * .74 * (1. - uD.x * .4);
  col = mix(col, mix(vec3(.05, .022, .14), vec3(.11, .012, .09), uA.y), veil / max(a + veil * (1. - a), 1e-4)); a += veil * (1. - a);
  // the light at the head of the line
  float l = clamp(dot(uB.xyz - uEye, rd), 0., min(t, 200.)), dd = length(uEye + rd * l - uB.xyz);
  float g = clamp(uB.w * (.55 * exp(-dd * dd * 7.) + .07 * exp(-dd * 1.5)), 0., .85);
  vec4 o_ = vec4(mix(col, vec3(2.1, 1.25, .35), g / max(a + g, 1e-4)), 1. - (1. - a) * (1. - g));
  return o_;
}`;

// ---- the ride ------------------------------------------------------------------------------------------------------------------------
// keys [t, v] joined by a monotone cubic: no corner, no overshoot
const spline = (...k) => (t) => {
  const n = k.length - 1;
  if (t <= k[0][0]) return k[0][1];
  if (t >= k[n][0]) return k[n][1];
  let i = 0;
  while (k[i + 1][0] < t) i++;
  const sl = (j) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const tan = (j) => { if (j === 0 || j === n) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const [t0, v0] = k[i], [t1, v1] = k[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return v0 * (2 * u3 - 3 * u2 + 1) + h * tan(i) * (u3 - 2 * u2 + u) + v1 * (3 * u2 - 2 * u3) + h * tan(i + 1) * (u3 - u2);
};
// how far the light has run
export const PHI = spline([9.4, 0], [9.54, 0.12], [9.8, 1.75], [10.05, 3.9], [10.33, 5.7], [10.55, TAU], [10.8, 6.38], [10.95, 6.95], [11.15, 8.85], [11.34, 11.1], [HIT, TAU * 2]);
// the camera: angle round the axis, distance, height, how far it looks at the light (0: at the seal), that look's height, bank, lens.
// It stays far enough off that he is never a speck, and either well above the ramp (the near side passes under his chin) or level
// between the two sheets (end over start). The scene lays the whole loop down behind him, so it never crosses his face.
const RIDE = {
  th: spline([9.4, -0.78], [9.54, -0.3], [9.68, 0.1], [9.85, 1.05], [10.05, 2.6], [10.3, 4.7], [10.57, 6.12], [10.82, 6.42], [10.97, 6.85], [11.15, 8.2], [11.34, 10.6], [HIT, 12.1]),
  rc: spline([9.4, 12.6], [9.54, 10.4], [9.68, 10.2], [9.85, 9.6], [10.3, 9.6], [10.57, 14], [10.82, 13.4], [11.07, 9.6], [11.34, 9.8], [HIT, 12.4]),
  y: spline([9.4, -1.6], [9.54, -1.3], [9.66, 0.2], [9.83, 7], [10.05, 7.2], [10.33, 7.4], [10.46, 5], [10.57, -1.2], [10.82, -1.4], [10.95, 1.2], [11.07, 7.4], [11.34, 7.6], [HIT, -0.6]),
  m: spline([9.4, 0.02], [10.05, 0.05], [10.57, 0], [10.82, 0], [11.15, 0.05], [HIT, 0.02]),
  ty: spline([9.4, 0.8], [9.54, 0.7], [9.85, -0.7], [10.33, -0.7], [10.57, 1], [10.82, 1], [11.07, -0.7], [HIT, 0.4]),
  roll: spline([9.4, -0.05], [9.54, -0.1], [9.8, 0.14], [10.05, 0.16], [10.33, 0.1], [10.57, 0.02], [10.82, 0], [10.95, -0.06], [11.15, 0.16], [11.34, 0.12], [HIT, -0.09]),
  fov: spline([9.4, 46], [9.54, 45], [9.85, 47], [10.33, 46], [10.57, 44], [10.82, 42], [11.07, 47], [HIT, 45]),
};
// after the hit: low and wide while the ring opens to the size of the city, then the lens falls into his face
const AFTER = {
  th: spline([HIT, TAU * 2 - 0.42], [11.9, TAU * 2 - 0.2], [12.3, TAU * 2 - 0.06]),
  rc: spline([HIT, 13], [BURST, 12.2], [11.8, 16.5], [11.9, 14], [12.04, 8.9], [12.3, 8.4]),
  y: spline([HIT, -1.4], [11.8, -2.2], [12.04, -0.5], [12.3, -0.3]),
  m: () => 0,
  ty: spline([HIT, 0.3], [11.8, 2.1], [11.9, 1.9], [12.04, 1.3], [12.3, 1.35]),
  roll: spline([HIT, -0.12], [11.8, -0.03], [12.04, 0.06], [12.3, 0.02]),
  fov: spline([HIT, 43], [11.8, 52], [12.04, 39], [12.3, 38]),
};
export function view(t) {
  const c = t < HIT ? RIDE : AFTER, th = c.th(t), r = c.rc(t), m = c.m(t), head = wp(PHI(t), R, 0.2);
  return { eye: [r * Math.sin(th), c.y(t), r * Math.cos(th)], to: [head[0] * m, c.ty(t) * (1 - m) + head[1] * m, head[2] * m], roll: c.roll(t), fov: c.fov(t), th };
}

// ---- sparks in the air: diamonds adrift, each drawn from where the camera saw it a moment ago to where it sees it now ----------------
const SPARKS = Array.from({ length: 260 }, (_, i) => ({ a: hash(i) * TAU, r: 3 + 17 * hash(i + 0.31) ** 0.85, y: -8 + 16 * hash(i + 0.62), s: 0.012 + 0.04 * hash(i + 0.93) ** 3, k: hash(i + 1.7) }));
const spot = (e, t) => { const a = e.a + t * (0.12 + 0.2 * e.k); return [e.r * Math.sin(a), ((((e.y + t * (0.5 + e.k) + 8) % 16) + 16) % 16) - 8, e.r * Math.cos(a)]; };
// split: the depth of the figure. front: the nearer ones. keep: a circle {x, y, r} of the sheet no near one may cross (his face)
export function sparks(P, t, v, split, front, col, keep) {
  const then = view(Math.max(9.4, t - 0.022 - (t >= HIT && t < HIT + 0.03 ? -0.02 : 0)));
  for (const e of SPARKS) {
    const b = at(v, spot(e, t));
    if (b.z < 0.5 || (b.z < split) !== front || b.x < -60 || b.x > 1340 || b.y < -60 || b.y > 780) continue;
    const a = at(then, spot(e, t - 0.022)), w = Math.min(13, e.s * b.k);
    if (w < 0.7 || a.z < 0.5) continue;
    let [dx, dy] = [b.x - a.x, b.y - a.y];
    const l = Math.hypot(dx, dy) || 1, L = Math.min(130, Math.max(w * 1.4, l)), [ux, uy] = l < 0.5 ? [0, -1] : [dx / l, dy / l];
    if (keep) { const u = clamp(((b.x - keep.x) * ux + (b.y - keep.y) * uy) / L); if (Math.hypot(b.x - ux * L * u - keep.x, b.y - uy * L * u - keep.y) < keep.r) continue; }
    const line = [[b.x - ux * L, b.y - uy * L, 1], [b.x - ux * w * 0.7, b.y - uy * w * 0.7, 1], [b.x + ux * w * 0.7, b.y + uy * w * 0.7, 1]];
    P.line(line, [0, w * 1.5, 0], col[Math.floor(e.k * col.length) % col.length], { wob: 0 });
  }
}

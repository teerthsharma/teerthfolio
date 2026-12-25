// Vane's hall in real space and the loose things in its air: the clock window at one end, three lancets at the other, a polished floor
// between. The glass is vane-set-2.js, the harbour and the tower are vane-set-3.js; all three take a view and a time.
import { glsl, NOISE } from "../gl.js";
import { basis, stand } from "../space.js";
import { hash, outCubic } from "../fx.js";
import { mix } from "../painter.js";

// the world: y up, metres, the seat at the origin, the clock window behind it at -z (screen right is +x when looking at it)
export const seatView = (u = 0) => ({ eye: [0, 0.8, mix(6.3, 5.75, u)], to: [0, 1.9, 0], fov: 38 });
export const chargeView = (u = 0) => ({ eye: [mix(0.5, 0.2, u), mix(1.25, 0.9, u), -1.4], to: [0, 1.25, 8], fov: 46, roll: mix(0.02, 0.09, u) });
// for F.cels: the hero's seated drawing (dais, chair and man) with its foot on the floor at p
export const SEAT = { ax: 655, foot: 694, px: 546, m: 3 };
export const seatCam = (F, view, p = [0, 0, 0]) => stand(F, view, p, SEAT);
// the seat shot's lens, pushed in: KEY A and its return share it
export const seatShot = (u) => ({ ...seatView(1.3 + 0.3 * u), to: [0, 2.2, 0], fov: 33 });

export const HEAD = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uLens; uniform vec3 uEye, uRight, uUp, uFwd; uniform vec2 uJolt; uniform vec4 uA, uB;
${NOISE}
float gK; vec2 gS; // metres a sheet pixel covers a metre away; the sheet point
vec3 ray() { gS = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt; gK = 1. / 360. / uLens; return normalize(uFwd * uLens + uRight * (gS.x - 640.) / 360. + uUp * (360. - gS.y) / 360.); }
float sg(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
// distance to the strokes of 1, 2 and 4 in a cell 1 wide, 1.5 tall, y down
float digit(vec2 p, int n) {
  if (n == 1) return min(sg(p, vec2(.14, .34), vec2(.56, 0)), sg(p, vec2(.56, 0), vec2(.56, 1.5)));
  if (n == 4) return min(sg(p, vec2(.74, 1.5), vec2(.74, 0)), min(sg(p, vec2(.74, 0), vec2(0, 1.04)), sg(p, vec2(0, 1.04), vec2(1, 1.04))));
  float d = min(sg(p, vec2(.06, .42), vec2(.24, .08)), sg(p, vec2(.24, .08), vec2(.68, .01)));
  d = min(d, min(sg(p, vec2(.68, .01), vec2(.94, .3)), sg(p, vec2(.94, .3), vec2(.85, .68))));
  return min(d, min(sg(p, vec2(.85, .68), vec2(.05, 1.5)), sg(p, vec2(.05, 1.5), vec2(1, 1.5))));
}
// 144 or 112, centred, p in digit widths, y down
float number(vec2 p, float v) {
  bool full = v > 128.;
  return min(digit(p + vec2(2.05, .75), 1), min(digit(p + vec2(.5, .75), full ? 4 : 1), digit(p + vec2(-.95, .75), full ? 4 : 2)));
}
`;

// a full-frame pass under a free camera
export function shot(F, prog, view, target, uni = {}) {
  const { f, r, u, lens } = basis(view);
  F.g.draw(prog, target, { uEye: view.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uJolt: F.jolt, ...uni });
}

const HALL = HEAD + glsl`
const vec2 WC = vec2(0., 4.2);
const float WR = 3.6, ZW = -5., ZE = 27., XS = 8.4, TOP = 10.8, CX = 4.6, CR = .34, BAY = 4.4, Z0 = -3.2, SPRING = 5.35;
float gT; int gM; vec3 gN, gQ, gH; vec2 gC;
void put(float t, int m) { if (t > .05 && t < gT) { gT = t; gM = m; } }
float cut(float c, float o2, float d) { return (c - o2) / (abs(d) < 1e-5 ? 1e-5 : d); }
void slab(vec3 ro, vec3 rd, vec3 c, vec3 h, int m) {
  vec3 inv = 1. / rd, a = (c - h - ro) * inv, b = (c + h - ro) * inv, tn = min(a, b), tf = max(a, b);
  float t0 = max(max(tn.x, tn.y), tn.z);
  if (t0 < min(min(tf.x, tf.y), tf.z) && t0 > .05 && t0 < gT) { gT = t0; gM = m; gN = -sign(rd) * step(tn.yzx, tn.xyz) * step(tn.zxy, tn.xyz); gH = h; gQ = ro + rd * t0 - c; }
}
void column(vec3 ro, vec3 rd, vec2 c, float R) {
  vec2 o2 = ro.xz - c, d = rd.xz; float a = dot(d, d), b = dot(o2, d), h = b * b - a * (dot(o2, o2) - R * R);
  if (h > 0.) {
    float t = (-b - sqrt(h)) / a, y = ro.y + rd.y * t;
    if (y > .42 && y < 4.95 && t > .05 && t < gT) { vec2 n = normalize(o2 + d * t); gT = t; gM = 1; gN = vec3(n.x, 0, n.y); gC = vec2(R - abs(o2.x * d.y - o2.y * d.x) / sqrt(a), R); gQ = vec3(c.x, y, c.y); }
  }
  slab(ro, rd, vec3(c.x, .12, c.y), vec3(R * 1.75, .12, R * 1.75), 2);
  slab(ro, rd, vec3(c.x, .33, c.y), vec3(R * 1.35, .09, R * 1.35), 2);
  slab(ro, rd, vec3(c.x, 5.04, c.y), vec3(R * 1.3, .1, R * 1.3), 2);
  slab(ro, rd, vec3(c.x, 5.24, c.y), vec3(R * 1.7, .11, R * 1.7), 2);
}
void trace(vec3 ro, vec3 rd) {
  gT = 1e4; gM = 0;
  for (float s = -1.; s < 2.; s += 2.) {
    for (int i = 0; i < 7; i++) column(ro, rd, vec2(s * CX, Z0 + BAY * float(i)), CR);
    column(ro, rd, vec2(s * 4.25, ZW + .2), .17);
    float t = cut(s * CX, ro.x, rd.x); vec3 p = ro + rd * t;
    if (p.y > SPRING && p.y < TOP && p.z > ZW && p.z < ZE && length(vec2(abs(mod(p.z - Z0, BAY) - BAY * .5) + .8, p.y - SPRING)) > 2.65) put(t, 3);
    t = cut(s * XS, ro.x, rd.x); p = ro + rd * t;
    if (p.y > 0. && p.y < TOP && p.z > ZW && p.z < ZE) put(t, 4);
  }
  float t = cut(ZW, ro.z, rd.z); if (rd.z < 0.) put(t, 5);
  t = cut(ZE, ro.z, rd.z); if (rd.z > 0.) put(t, 6);
  if (rd.y > 0.) put(cut(TOP, ro.y, rd.y), 7);
}
float lancet(vec2 p, float w, float y0, float y1) {
  float d = p.y > y1 ? length(vec2(abs(p.x) + w * .8, p.y - y1)) - w * 1.8 : abs(p.x) - w;
  return max(d, y0 - p.y);
}
float lead(float d, float w) { return smoothstep(.028 + w, .028 - w, d); }
vec3 glass(vec2 q, float w) {
  float r = length(q) / WR, a = atan(q.y, q.x), st = 6.28318 / 12., sec = floor(a / st + .5), la = a - sec * st;
  float brush = fbm(q * vec2(2.6, 1.) + 9.) * .6 + fbm(q * 3.5) * .4;
  vec3 c = mix(vec3(.088, .37, .39), vec3(.012, .125, .16), smoothstep(.05, 1.02, r));
  float ring = step(.3, r) + step(.5, r) + step(.72, r) + step(.79, r);
  c *= .78 + .34 * hash(vec2(sec + 7., ring * 3.)) + .5 * (brush - .5);
  float d = min(min(abs(r - .3), abs(r - .5)), min(abs(r - .72), abs(r - .79))) * WR;
  d = min(d, abs(r - .965) * WR);
  if (r > .5 && r < .72) d = min(d, abs(abs(la) - st * .5) * r * WR);
  if (r > .3 && r < .5) d = min(d, abs(la) * r * WR);
  d = min(d, abs(length(q - vec2(cos(sec * st), sin(sec * st)) * WR * .61) - WR * .072));
  if (r > .79) { float s2 = st * .5, l2 = a - (floor(a / s2) + .5) * s2; d = min(d, abs(abs(l2) - s2 * .5) * r * WR); }
  if (r > .83 && r < .93) c += vec3(.045, .26, .27) * smoothstep(.055 + w, .055 - w, abs(la) * r * WR);
  c = mix(c, vec3(.002, .018, .028), lead(d, w) * .94);
  c += vec3(.02, .13, .13) * lead(d - .05, w) * step(.5, noise(q * 2.3)) * (1. - lead(d, w));
  for (int i = 0; i < 2; i++) {
    float an = i == 0 ? 2.094 : 1.53, len = i == 0 ? .71 * WR : .47 * WR, wd = i == 0 ? .075 : .13;
    vec2 u = vec2(cos(an), sin(an)), v = vec2(dot(q, u), dot(q, vec2(-u.y, u.x)));
    float e = max(abs(v.y) - wd * (1. - .82 * clamp(v.x / len, 0., 1.)) - .05 * smoothstep(.16, 0., abs(v.x - len * .72)), max(-v.x - .45, v.x - len));
    c = mix(c, vec3(.001, .01, .016), smoothstep(w, -w, e));
    c = mix(c, vec3(.05, .3, .31), smoothstep(w * 2., 0., abs(e)) * step(0., v.y));
  }
  float hub = length(q) - .2;
  c = mix(c, vec3(.002, .016, .024), smoothstep(w, -w, hub));
  c = mix(c, vec3(.55, .08, .04), smoothstep(w, -w, hub + .13));
  vec2 e = vec2(q.x - 2.94, .26 - q.y) / .25;
  if (abs(e.x) < 3. && abs(e.y) < 1.6 && uA.y > 0.) {
    float n = number(e, uA.x) * .25, nw = number(e - vec2(.11, .11), uA.x) * .25, up = number(e - vec2(.13, .13), uA.x) * .25;
    c *= 1. - .3 * smoothstep(1.3, .5, length(e / vec2(2.9, 1.7)));
    // cut into the pane: a frosted groove the hall still shows through, its lip lit up and to the left, shadow down and right
    float cut = smoothstep(.052 + w, .052 - w, n);
    c = mix(c, vec3(.001, .006, .01), smoothstep(.055 + w, .055 - w, nw) * (1. - cut));
    c = mix(c, vec3(.17, .4, .42) * uA.y, cut * .62);
    c = mix(c, vec3(.75, 1.12, 1.08) * uA.y, cut * smoothstep(.03, .06, up));
    // one slant of light across the pane, brightest where it crosses a cut stroke
    float sl = e.x * .62 + e.y - .35, band = smoothstep(.22, .13, abs(sl)) + .8 * smoothstep(.08, .02, abs(sl - .46));
    c += vec3(.22, .6, .6) * uA.y * band * smoothstep(1.55, 1., abs(e.y)) * (.24 + .9 * smoothstep(.06, .02, n));
  }
  return c;
}
vec3 paint(vec3 ro, vec3 rd) {
  trace(ro, rd);
  vec3 p = ro + rd * gT; float w = gT * gK;
  float brush = fbm(vec2((p.x + p.z) * 2.4, p.y * .35)) * .6 + fbm(vec2(p.x - p.z, p.y) * 1.1) * .4;
  vec3 col = vec3(.0022, .009, .015) * (.6 + .9 * brush);
  if (gM == 1) { // fluted shaft: the lit flank turned to the window
    vec3 L = normalize(vec3(-gQ.x, 0, ZW - gQ.z - 1.2));
    float d = dot(gN, L), fl = fract(atan(gN.x, gN.z) * 2.6 + .1);
    col = vec3(.0025, .018, .026) * (.6 + .5 * step(.5, fl) + .5 * brush);
    col = mix(col, vec3(.012, .105, .125) * (.75 + .35 * step(.35, fl)), smoothstep(.3, .36, d));
    col = mix(col, vec3(.035, .24, .25), smoothstep(.83, .87, d));
    col = mix(col, vec3(.04, .24, .24), step(min(abs(p.y - .72), abs(p.y - 4.62)), .022) * step(0., d));
    col *= 1. - .7 * step(abs(p.y - 4.72), .05);
    col = mix(col, vec3(.0005, .003, .006), smoothstep(w * 2.6, w * 1.2, gC.x));
  } else if (gM == 2) {
    float top = step(.5, gN.y), face = step(.5, -gN.z) + top;
    vec3 L = normalize(vec3(-(p.x), 0, ZW - p.z));
    col = mix(vec3(.0028, .019, .027), vec3(.012, .095, .11), max(top, smoothstep(.2, .4, dot(gN, L))));
    col *= .75 + .5 * brush;
    vec3 e = gH - abs(gQ); float mid = e.x + e.y + e.z - max(e.x, max(e.y, e.z)) - min(e.x, min(e.y, e.z));
    col = mix(col, vec3(.04, .25, .26), step(mid, w * 2.2) * step(0., gQ.y));
    col = mix(col, vec3(.0005, .003, .006), step(mid, w * 1.1));
  } else if (gM == 3) {
    float zz = abs(mod(p.z - Z0, BAY) - BAY * .5), d = length(vec2(zz + .8, p.y - SPRING)) - 2.65;
    col = vec3(.003, .017, .025) * (.7 + .6 * brush);
    col = mix(col, vec3(.014, .11, .125), smoothstep(.2 + w, .2 - w, d));
    col = mix(col, vec3(.04, .25, .26), step(abs(d - .025), max(w, .022)));
    col = mix(col, vec3(.0005, .003, .006), step(abs(d - .22), max(w, .02)));
    col = mix(col, vec3(.02, .13, .14), step(abs(p.y - 8.6), max(w, .03)));
  } else if (gM == 4) {
    vec2 q = vec2(mod(p.z - Z0, BAY) - BAY * .5, p.y);
    float d = lancet(q, .62, 1.1, 4.3);
    if (d < 0.) {
      col = mix(vec3(.004, .045, .058), vec3(.002, .016, .024), smoothstep(1.2, 4.6, p.y)) * (.7 + .5 * hash(floor(q * vec2(2.4, 1.6))));
      col = mix(col, DEEPC, lead(min(abs(q.x), abs(fract(p.y / .62) - .5) * .62), w));
    }
    col = mix(col, vec3(.01, .08, .095), step(abs(d), max(w, .035)));
  } else if (gM == 5) {
    float r = length(p.xy - WC);
    if (r < WR) {
      float t2 = cut(ZW - .42, ro.z, rd.z); vec2 q = ro.xy + rd.xy * t2 - WC;
      if (length(q) < WR) return glass(q, t2 * gK);
      vec2 n = normalize(p.xy - WC);
      col = mix(vec3(.004, .03, .042), vec3(.05, .31, .32), smoothstep(-.2, -.9, n.y) + .35 * smoothstep(.55, .9, abs(n.x)));
      col = mix(col, DEEPC, step(abs(fract(atan(n.y, n.x) * 3.8197) - .5) * r / 3.8197, w) * .8);
      return mix(col, vec3(.14, .55, .55), step(r, WR) * step(WR - max(w * 1.6, .03), r));
    }
    float a = atan(p.y - WC.y, p.x);
    col += vec3(.0, .045, .056) * exp(-(r - WR) / 1.1) * (.6 + .8 * brush);
    col = mix(col, vec3(.004, .024, .034) * (.8 + .5 * brush), smoothstep(.52, .5, r - WR));
    col *= 1. - .65 * step(abs(fract(a * 3.8197) - .5) * r / 3.8197, max(w, .02)) * step(r - WR, .5);
    col = mix(col, vec3(.06, .36, .37), step(abs(r - WR - .04), max(w, .032)));
    col = mix(col, vec3(.012, .11, .125), step(min(abs(r - WR - .34), abs(r - WR - .5)), max(w, .022)));
    float d = lancet(vec2(abs(p.x) - 6.3, p.y), .75, .4, 4.6);
    col = mix(col, vec3(.001, .007, .012), step(d, 0.));
    col = mix(col, vec3(.01, .085, .1), step(min(abs(d), abs(d - .2)), max(w, .025)));
  } else if (gM == 6) {
    float k = floor(p.x / 3.4 + .5);
    vec2 q = vec2(p.x - k * 3.4, p.y);
    float d = abs(k) < 1.5 ? lancet(q, .82, 1.0, k == 0. ? 6.4 : 5.2) : 1e3;
    if (d < 0.) {
      col = mix(vec3(.05, .25, .28), vec3(.008, .07, .095), smoothstep(1., 7.5, p.y)) * (.68 + .55 * hash(floor(q * vec2(3.6, 2.2)) + k));
      col *= .85 + .3 * fbm(q * vec2(4., 1.2));
      col = mix(col, DEEPC, lead(min(min(abs(q.x), abs(abs(q.x) - .41)), abs(fract(p.y / .9) - .5) * .9), w));
    }
    col += vec3(.0, .03, .04) * exp(-max(d, 0.) / .9);
    col = mix(col, vec3(.03, .2, .22), step(abs(d - .04), max(w, .04)));
    col = mix(col, vec3(.0005, .004, .008), step(abs(d - .26), max(w, .06)));
  } else if (gM == 7) {
    float rz = abs(mod(p.z - Z0, BAY) - BAY * .5) - BAY * .5, rx = abs(abs(p.x) / CX - abs(mod(p.z - Z0, BAY) / BAY * 2. - 1.));
    col = mix(col, vec3(.006, .05, .062), step(min(abs(rz), rx * 1.6), .09));
  }
  return col;
}
vec3 floorPaint(vec3 p, float w) {
  float vein = fbm(p.xz * vec2(1.1, .28) + 2. * fbm(p.xz * .5));
  vec3 col = vec3(.0024, .011, .016) * (.55 + .9 * vein);
  col += vec3(.004, .035, .044) * smoothstep(.03, 0., abs(vein - .56)) * .7;
  float r = length(p.xz), a = atan(p.x, p.z), line = 0., faint = 0.;
  line = max(line, smoothstep(.022 + w, .022 - w, min(abs(r - 2.3), abs(r - 2.62))));
  if (r > 2.34 && r < 2.58) line = max(line, smoothstep(.035 + w, .035 - w, abs(fract(a * 1.9099 + .5) - .5) * r / 1.9099));
  faint = max(faint, smoothstep(.012 + w, .012 - w, abs(r - 3.7)));
  if (p.z > 2.62 || p.z < -2.62) line = max(line, smoothstep(.02 + w, .02 - w, abs(abs(p.x) - 1.5)) * step(2.62, r));
  faint = max(faint, smoothstep(.01 + w, .01 - w, abs(abs(p.x) - 3.05)));
  if (r > 2.62) faint = max(faint, smoothstep(.012 + w, .012 - w, abs(mod(p.z, 2.2) - 1.1)) * step(abs(p.x), CX));
  col = mix(col, vec3(.001, .004, .007), faint * .9);
  col = mix(col, vec3(.02, .15, .16) * (.7 + .6 * vein), line * .85);
  return col;
}
void main() {
  vec3 rd = ray(), ro = uEye;
  vec3 col = paint(ro, rd); float t = gT;
  float tf = rd.y < -1e-4 ? -ro.y / rd.y : 1e9;
  if (tf < t) {
    vec3 p = ro + rd * tf; t = tf;
    vec3 rr = vec3(rd.x, -rd.y, rd.z);
    rr.x += (noise(vec2(p.x * 6., p.z * .8)) - .5) * .014;
    rr.y += (noise(vec2(p.x * .9, p.z * 7.)) - .5) * .05;
    vec3 refl = paint(vec3(p.x, .002, p.z), normalize(rr));
    float k = .24 + .66 * pow(1. - abs(rd.y), 5.);
    refl *= k * (.72 + .5 * step(.47, noise(vec2(p.x * 1.6, p.z * 11.)))) * exp(-gT / 26.);
    col = floorPaint(p, tf * gK / max(abs(rd.y), .2)) + refl;
    col += vec3(.008, .075, .085) * exp(-abs(p.x) / 1.3) * smoothstep(.45, .7, fbm(vec2(p.x * 2.6, p.z * .45))) * exp(-max(p.z, 0.) / 5.);
  }
  vec3 L = normalize(vec3(0, -.38, 1));
  float end = min(t, 16.), dt = end / 22., acc = 0., j = hash(gl_FragCoord.xy);
  for (int i = 0; i < 22; i++) {
    vec3 p = ro + rd * dt * (float(i) + j);
    float s = (p.z - ZW) / L.z; vec2 q = p.xy - L.xy * s - WC; float r = length(q);
    if (s > 0. && r < WR * .95) acc += dt * exp(-s * .14) * (.25 + .75 * step(.52, fract(atan(q.y, q.x) * 1.9099))) * smoothstep(0., .6, r - .8);
  }
  col += vec3(.0012, .014, .016) * acc * uA.z;
  col += vec3(.0, .02, .028) * exp(-max(ro.y + rd.y * t, 0.) / .7) * (.4 + .9 * fbm(vec2((ro.x + rd.x * t) * .7 + uT * .08, (ro.z + rd.z * t) * .5))) * smoothstep(4., 14., t);
  col = mix(col, vec3(.003, .018, .026), 1. - exp(-max(t - 10., 0.) / 40.));
  if (rd.z > 0.) col += vec3(.004, .05, .062) * pow(max(dot(rd, normalize(vec3(-ro.x, 3.4 - ro.y, ZE - ro.z))), 0.), 14.) * smoothstep(3., 24., t) * (.7 + .6 * fbm(gS * vec2(.004, .02) + uT * .05));
  col *= .92 + .16 * fbm(gS * vec2(.5, .2));
  o = vec4(col * uA.w, 1);
}`.replaceAll("DEEPC", "vec3(.002, .014, .022)");

// softer than the man: a small disc blur on the way onto the paint, uR in sheet px
const SOFT = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; uniform float uR; in vec2 vUv; out vec4 o;
void main() {
  vec3 c = texture(uTex, vUv).rgb;
  if (uR > 0.) { for (int i = 1; i < 32; i++) { float r = sqrt(float(i) / 32.), a = float(i) * 2.39996; c += texture(uTex, vUv + vec2(cos(a), sin(a)) * r * uR * vec2(1. / 1280., 1. / 720.)).rgb; } c /= 32.; }
  o = vec4(c, 1);
}`;

export function load(F) {
  F.air.VANE_NAVE = F.g.pass(HALL);
  F.air.VANE_SOFT = F.g.pass(SOFT);
  F.vaneNave = F.g.target(1920, 1080);
}

// count: what is etched in the window; etch: how bright; soft: blur in sheet px; shaft: the window's beams; dim: the whole hall
export function hall(F, t, { view = seatView(), count = 144, etch = 1, soft = 0.7, shaft = 1, dim = 1 } = {}) {
  shot(F, F.air.VANE_NAVE, view, F.vaneNave, { uT: t, uA: [count, etch, shaft, dim] });
  F.g.draw(F.air.VANE_SOFT, F.paint, { uTex: F.vaneNave, uR: soft });
}

// a drawn figure upside down in the polish under it; draw(Q) paints it, floorY is the sheet line it stands on
export function mirrored(P, floorY, draw, a = 0.2) {
  const Q = { base: P.base ?? P, light: P.light, fill: (p, s = {}) => { if (!s.add) P.fill(p, { ...s, a1: (s.a1 ?? 1) * a, rim: undefined }); }, line: (p, w, c, s = {}) => { if (!s.add) P.line(p, w, c, { ...s, a1: (s.a1 ?? 1) * a }); }, with: (f, d) => P.with(f, d) };
  P.with((x, y) => [x + 2.5 * Math.sin(y * 0.21), 2 * floorY - y], () => draw(Q));
}

const diamond = (x, y, r, th) => Array.from({ length: 4 }, (_, i) => { const a = th + i * 1.5708, k = i % 2 ? 0.45 : 1; return [x + r * k * Math.cos(a), y + r * k * Math.sin(a), 1]; });

export function motes(P, t, { n = 70, seed = 0, k = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), big = hash(i + seed + 5) ** 4;
    const x = ((hash(i + seed + 1) * 1380 + t * (4 + 9 * h)) % 1380) - 50, y = ((hash(i + seed + 2) * 760 - t * (2 + 6 * hash(i + 9)) + 760) % 760) - 20;
    const flick = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 2.7);
    P.fill(diamond(x + 7 * Math.sin(t * 0.7 + i), y, 1.2 + 4.5 * big, i), { col: [0.3, 0.72, 0.7], a1: k * flick * (big > 0.5 ? 0.35 : 0.65), soft: big > 0.5 ? 3 : undefined, wob: 0 });
  }
}

// one thrown piece of the pane, thick, cut by the light; soft: out of focus
export function piece(P, x, y, r, th, seed, { soft, a1 = 1, flip = 1 } = {}) {
  const at = (u, v) => [x + r * (u * Math.cos(th) - v * flip * Math.sin(th)), y + r * (u * Math.sin(th) + v * flip * Math.cos(th)), 1];
  const q = [at(-1.25, 0.14 * hash(seed)), at(-0.3 + 0.6 * hash(seed + 1), -0.42 - 0.3 * hash(seed + 2)), at(1.35, -0.1 + 0.2 * hash(seed + 3)), at(-0.3 + 0.6 * hash(seed + 4), 0.3 + 0.36 * hash(seed + 5))];
  const d = Math.max(2, r * 0.07);
  if (!soft) P.fill(q.map(([px, py]) => [px - d * 0.6, py + d, 1]), { col: "#04242f", ink: "#01080c", inkW: 1.8, wob: 0 });
  P.fill(q, { col: flip > 0 ? "#2b8a93" : "#14505c", col2: "#051c27", grad: [x + r * 0.55, y - r * 0.6, x - r * 0.35, y + r * 0.35], hard: soft ? 0.3 : 0.9, a1, soft, ink: soft ? undefined : "#021016", inkW: soft ? 0 : 1.8, wob: 0 });
  if (!soft) {
    P.line([at(-0.75, 0.08), at(0.55, -0.26)], [0, r * 0.11, 0], "#e4fffb", { a1: 0.6, clip: q, wob: 0 });
    P.line([at(-0.35, 0.3), at(0.5, 0.05)], [0, r * 0.05, 0], "#7ad8d4", { a1: 0.7, clip: q, wob: 0 });
  }
  P.line([q[0], q[1], q[2]], [0.4, soft ? 6 : Math.max(1.4, r * 0.055), 0.4], [0.8, 1.5, 1.45], { wob: 0, soft: soft ? 4 : undefined, a1 });
}

// glass thrown from (x, y) out past the lens: the far ones small and sharp, the near ones big and soft
export function thrown(P, age, x, y, { n = 30, speed = 700, seed = 0, life = 1.4, r = 1 } = {}) {
  if (age < 0 || age > life) return;
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), z = hash(i + seed + 31) ** 2, a = hash(i + seed + 62) * 6.283, v = speed * (0.35 + hash(i + seed + 93));
    const grow = 1 + age * z * 3.2, d = (v * (1 - Math.exp(-3 * age))) / 2.6 + 30 * h;
    const X = x + Math.cos(a) * d * grow, Y = y + Math.sin(a) * d * grow * 0.75 + 240 * age * age * (0.4 + z);
    const R = (5 + 34 * z) * grow * r * (1 - 0.6 * Math.max(0, age / life - 0.6) / 0.4), flip = Math.cos(age * (4 + 9 * h) + i);
    if (R < 9) P.fill(diamond(X, Y, R * 1.3, a + age * 9), { col: i % 3 ? "#4aa8ac" : "#d2fbf6", a1: 0.9, wob: 0 });
    else piece(P, X, Y, R, a + age * 5 * (h - 0.5), i + seed, { soft: R > 62 ? Math.min(12, R / 9) : undefined, a1: R > 62 ? 0.6 : 1, flip: Math.abs(flip) < 0.18 ? 0.18 : flip });
  }
}

// flat dust driven out low along a floor from x, w px to each side
export function puffs(P, age, x, y, w, { col = "#6f9ca2", low = "#355860", life = 0.55, size = 1 } = {}) {
  if (age < 0 || age > life) return;
  const g = outCubic(age / (life * 0.6)), k = 1 - 0.85 * (age / life) ** 2;
  const cloud = (drop, fat) => {
    const out = [];
    for (const [u, r] of [[0, 20], [34, 30], [78, 24], [112, 17], [140, 10]]) for (let i = 0; i <= 4; i++) {
      const a = Math.PI * (1.08 + 0.84 * (i / 4));
      out.push([u + r * fat * Math.cos(a), drop - r * 0.2 + r * fat * Math.sin(a), i === 0 || i === 4 ? 1 : 0]);
    }
    return [...out, [168, 8, 1], [-18, 12, 1]];
  };
  for (const s of [-1, 1]) for (const [off, sc] of [[0, 1], [0.55, 0.6]]) {
    const at = (pts) => pts.map(([u, v, c]) => [x + s * (w * (0.35 + off) * (0.4 + 0.8 * g) + u * sc * size * (0.55 + 0.9 * g)), y + v * sc * size * 1.5 * k, c]);
    P.fill(at(cloud(0, 1)), { col, ink: "#02141a", inkW: 2.6, wob: 0.6 });
    P.fill(at(cloud(7, 0.66)), { col: low, wob: 0.6 });
  }
}

// the three impact drawings, flat, two tones: paper with ink flung from the point, its negative, then one black stroke on paper
export function impact(P, i, x = 640, y = 360) {
  const PAPER = "#d6efe9", INK = "#020a10", dark = i === 1;
  P.fill([[-40, -40, 1], [1320, -40, 1], [1320, 760, 1], [-40, 760, 1]], { col: dark ? INK : PAPER, wob: 0 });
  const col = dark ? PAPER : INK, n = [34, 16, 9][i];
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.7 * hash(j + i * 40)) / n) * 6.2832, r0 = (i === 2 ? 330 : 90) + 250 * hash(j * 3 + i), w = (0.014 + 0.05 * hash(j + 11 + i) * (dark ? 2 : 1)) * (i === 2 ? 0.6 : 1);
    const q = (r, d) => [x + r * Math.cos(a + d), y + r * Math.sin(a + d), 1];
    P.fill([q(r0, 0), q(1600, -w), q(1600, w)], { col, wob: 0 });
  }
  const star = (r, k, c) => P.fill(Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * 6.2832, q = j % 2 ? r * 0.16 : r * (0.45 + 0.75 * hash(j + k)); return [x + q * Math.cos(a), y + q * Math.sin(a), 1]; }), { col: c, wob: 0 });
  if (i < 2) { star(250, 3 + i, col); star(120, 9 + i, dark ? INK : PAPER); }
  else {
    P.line([[x - 760, y + 300], [x, y], [x + 760, y - 300]], [0, 74, 0], INK, { wob: 0 });
    P.line([[x - 520, y + 205], [x, y], [x + 520, y - 205]], [0, 10, 0], "#c4301d", { wob: 0 });
  }
}

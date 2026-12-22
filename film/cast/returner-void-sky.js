// The dark dimension in one full-frame pass: a nebula, a black hole integrated ray by ray whose shadow and lensed disk are a face,
// and the worlds adrift in front of it (analytic spheres). The face is drawn in the hole's impact plane: units of the horizon
// radius (rs), x right, y up, the shadow 2.6 across before the head is shaped.
import { glsl, NOISE } from "../gl.js";

const v4 = (a) => `vec4(${a.map((n) => n.toFixed(4)).join(",")})`;
const list = (name, rows) => `const vec4 ${name}[${rows.length}] = vec4[${rows.length}](${rows.map(v4).join(",")});\n`;

// worlds: [{ p: centre, r: radius, kind: 0 veined, 1 banded, 2 cratered, ring: 0|1 }], face: the giant's centre
export const sky = (worlds, face) => glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uPx, uLens;
uniform vec3 uEye, uRight, uUp, uFwd;
uniform vec2 uJolt;
uniform vec4 uFace;  // centre on the sheet, px of 2.598 rs, roll
uniform vec4 uE;     // eyes, mouth, anger, fear
uniform vec4 uF;     // crack, turn, fold, wake
uniform vec4 uG;     // fold centre on the sheet, dial, gaze (-1 left .. 1 right)
uniform vec4 uH;     // charge in the maw, how far its broken plates have flown, sour (the grin turned down), light left in it
uniform vec4 uHero;  // where he stands on the sheet, the radius kept calm behind him, how much
${NOISE}
#define NW ${worlds.length}
` + list("WP", worlds.map((w) => [...w.p, w.r])) + list("WK", worlds.map((w, i) => [w.kind, i * 7.31 + 1.7, w.ring, (i % 3) * 0.5 - 0.5]))
  + `const vec3 FACE = vec3(${face.map((n) => n.toFixed(3)).join(",")});\n` + glsl`
float h3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float f3(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p * 2.07 + 1.7; a *= .5; } return s / .9375; }
vec2 turn2(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
float aa = .02; // one painted pixel, in rs
float fill(float d) { return smoothstep(aa, -aa, d); }
float segd(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }
float quad(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) {
  vec2 V[4] = vec2[4](a, b, c, d); float r = dot(p - a, p - a), s = 1.;
  for (int i = 0, j = 3; i < 4; j = i, i++) {
    vec2 e = V[j] - V[i], w = p - V[i], k = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.);
    r = min(r, dot(k, k));
    bvec3 q = bvec3(p.y >= V[i].y, p.y < V[j].y, e.x * w.y > e.y * w.x);
    if (all(q) || all(not(q))) s = -s;
  }
  return s * sqrt(r);
}

// ---- the night of the dark dimension ------------------------------------------------------------------------------------------------
vec3 night(vec3 d) {
  d = normalize(d);
  vec3 q = d * vec3(3.6, 6.2, 3.6);
  vec3 w = vec3(f3(q * .8 + vec3(0, 0, uT * .025)), f3(q * .8 + 7.1), 0.);
  float n = f3(q * .9 + 2.4 * w + vec3(uT * .012, 0, 0));
  // the far layer: quiet indigo, a few close values, nothing in it as bright as anything on the giant
  vec3 c = vec3(.076, .048, .208);
  c = mix(c, vec3(.088, .054, .235), smoothstep(.450, .468, n));
  c = mix(c, vec3(.100, .058, .260), smoothstep(.535, .555, n));
  c = mix(c, vec3(.114, .061, .285), smoothstep(.615, .640, n));
  c = mix(c, vec3(.130, .064, .310), smoothstep(.695, .720, n));
  c += vec3(.09, .01, .09) * smoothstep(.007, .002, abs(n - .622)) * smoothstep(.45, .7, n3(d * 8.));
  float fil = abs(f3(d * vec3(5., 8., 5.) + 2.5 * w + 11.) - .5);
  c += vec3(.02, .24, .34) * smoothstep(.010, .003, fil) * smoothstep(.55, .8, n3(d * 3.1 + 4.)) * .40;
  c *= .91 + .18 * n3(d * vec3(30., 110., 30.));
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? 55. : 140.; vec3 g = d * s, id = floor(g); float h = h3(id + float(i) * 31.);
    if (h > .93) c += mix(vec3(.6, .85, 1.3), vec3(1.3, .8, 1.2), fract(h * 71.)) * smoothstep(.17, .04, length(g - id - .5 - (vec3(fract(h * 37.), fract(h * 61.), fract(h * 89.)) - .5) * .55)) * (i == 0 ? .50 : .24) * (.7 + .3 * sin(uT * 3. + h * 90.));
  }
  return c;
}

// ---- the head: how far the shadow reaches, by angle from the crown --------------------------------------------------------------------
float headR(vec2 f) {
  float th = atan(f.x, f.y), a = abs(th), wake = uF.w;
  float blade = pow(max(0., 1. - a / .17), 2.2) * (.34 + .12 * uE.z - .20 * uE.w)
    + pow(max(0., 1. - abs(a - .40) / .15), 2.2) * (.17 + .08 * uE.z - .12 * uE.w)
    + pow(max(0., 1. - abs(a - 1.30) / .20), 2.2) * (.15 + .08 * uE.z - .10 * uE.w);
  float chin = pow(max(0., 1. - abs(a - 3.14159) / .55), 1.5) * .07;
  float jaw = exp(-pow((a - 2.3) / .42, 2.)) * .085;
  float cheek = exp(-pow((a - 1.6) / .22, 2.)) * .05;
  float crest = exp(-pow(a / .55, 2.)) * .13 * (n3(vec3(th * 9., uT * 1.1, 2.)) - .3);
  return 1. + wake * (blade + chin - jaw + cheek + crest);
}

// ---- the disk ---------------------------------------------------------------------------------------------------------------------
const float RIN = 3.05, ROUT = 9.4;
vec4 disk(vec3 x, float r, vec3 e1, vec3 e2) {
  float phi = atan(dot(x, e2), dot(x, e1)), a = phi - uT * 1.9 / pow(r, 1.4) - log(r) * 2.6 + uF.y * 2.2;
  vec2 cs = vec2(cos(a), sin(a));
  float warp = n3(vec3(cs * 2.6, r * .8 + 3.));
  float n = n3(vec3(cs * 1.7, r * 1.15 + warp * 1.4)) * .52 + n3(vec3(cs * 4.6, r * 3.4 + warp * 2.6)) * .34 + n3(vec3(cs * 13., r * 8.5)) * .14;
  float prof = smoothstep(ROUT, 3.6, r) * .74 + .34 * smoothstep(5.0, 3.2, r);
  float heat = prof * (.08 + 1.52 * n) * smoothstep(RIN, RIN + .28, r) * (1. + .13 * uE.z - .14 * uE.w);
  heat -= .24 * smoothstep(.35, .85, sin(r * 4.4 + warp * 7.)) * step(3.6, r);
  vec3 c = vec3(.070, .020, .240); float al = smoothstep(.160, .172, heat) * .84;
  c = mix(c, vec3(.200, .045, .530), smoothstep(.300, .310, heat));
  c = mix(c, vec3(.540, .050, .500), smoothstep(.480, .490, heat));
  c = mix(c, vec3(.860, .130, .620), smoothstep(.640, .650, heat));
  c = mix(c, vec3(1.08, .360, .920), smoothstep(.840, .850, heat));
  c = mix(c, vec3(1.40, .900, 1.50), smoothstep(1.070, 1.080, heat));
  al = mix(al, .97, smoothstep(.40, .58, heat));
  float line = smoothstep(.018, .007, abs(heat - .735)) + smoothstep(.016, .006, abs(heat - .39)) + smoothstep(.014, .005, abs(heat - .56)) * .8;
  c = mix(c, c * .14, clamp(line, 0., 1.));
  c *= .80 + .40 * n3(vec3(cs * 5., r * 16.));
  c = mix(c, vec3(.075, .020, .235) * (.45 + .9 * heat), smoothstep(3.25, 5.6, r) * mix(.45, .90, uF.w));
  c = mix(c, c * vec3(1.18, .75, .80), uE.z * .7);
  c = mix(c, vec3(c.r * .30 + c.g * .2, c.r * .25 + c.g * .9 + c.b * .10, c.b * 1.20), uE.w * .60); // afraid, it runs cold
  al *= smoothstep(ROUT + .2, ROUT - 2., r + 2.4 * (n3(vec3(cs * 6., r)) - .5));
  return vec4(c, al);
}

// ---- the face in the shadow: flat planes, hard edges -------------------------------------------------------------------------------
float browY(float x) { return mix(mix(1.00, .80, uE.z), 1.36, uE.w) + x * mix(mix(.17, .36, uE.z), -.20, uE.w); }

// one light, from its upper right (our right): LIT is the way to it
const vec2 LIT = vec2(.87, .50);
vec3 faceSkin(vec2 f, float R) {
  float wake = uF.w, edge = length(f) / (2.598 * R);
  vec3 c = vec3(.014, .004, .042);
  if (wake <= 0.) return vec3(.004, 0, .012);
  vec2 m = vec2(abs(f.x), f.y);
  float wob = n3(vec3(f * 2.6, uT * .35)) - .5;
  float right = smoothstep(-.04, .04, f.x), lit = smoothstep(-.2, .8, dot(normalize(f + vec2(0, 1e-4)), LIT));
  vec3 K = mix(vec3(.020, .006, .058), vec3(.064, .019, .160), right); // the plane colour: the turned side, the lit side
  // the light of its ring round the skull, on the lit side only
  c = mix(c, vec3(.080, .022, .190), fill((.86 + .08 * wob - edge) * 2.6) * lit);
  c = mix(c, vec3(.170, .040, .370), fill((.955 + .03 * wob - edge) * 2.6) * lit);
  float by = browY(m.x), ym = m.y - by;
  // forehead: two great plates split down the middle
  float fore = quad(m, vec2(.06, browY(0.) + .50), vec2(1.45, browY(1.45) + .50), vec2(.98, 2.34), vec2(.06, 2.62));
  c = mix(c, K, fill(fore));
  c = mix(c, vec3(.150, .040, .320), fill(segd(m, vec2(.075, browY(0.) + .55), vec2(.075, 2.45)) - .016) * right);
  // temple plate
  float temple = quad(m, vec2(1.70, browY(1.7) + .34), vec2(2.42, browY(2.2) + .30), vec2(2.10, 1.95), vec2(1.32, 2.20));
  c = mix(c, K * 1.15, fill(temple));
  // cheekbone, cut hard under the eye and lit from the maw
  float cheek = quad(m, vec2(2.34, .34), vec2(.74, -.30), vec2(1.20, -.86), vec2(2.20, -.52));
  c = mix(c, K * 1.20, fill(cheek));
  c = mix(c, K * .50, fill(max(cheek, -(m.y - mix(-.62, -.06, (m.x - .8) / 1.5)) )));
  c = mix(c, mix(vec3(.085, .026, .200), vec3(.330, .070, .500), right), fill(segd(m, vec2(.76, -.30), vec2(2.30, .33)) - .022));
  c = mix(c, vec3(.56, .095, .54), fill(segd(m, vec2(.76, -.33), vec2(1.19, -.84)) - .030) * (.30 + .70 * uE.y));
  // nose: a bridge and two slit nostrils
  float nose = quad(m, vec2(.0, .66), vec2(.17, .60), vec2(.40, -.40), vec2(.0, -.62));
  c = mix(c, K * 1.25, fill(nose));
  c = mix(c, K * .45, fill(max(nose, f.x + .02)));
  c = mix(c, vec3(.34, .075, .52), fill(segd(f, vec2(.175, .58), vec2(.40, -.40)) - .018));
  c = mix(c, vec3(.36, .060, .42), fill(segd(m, vec2(.13, -.52), vec2(.33, -.40)) - .030));
  // chin
  float chin = quad(m, vec2(.0, -2.16), vec2(.80, -1.98), vec2(.36, -2.62), vec2(.0, -2.86));
  c = mix(c, K * 1.15, fill(chin));
  c = mix(c, vec3(.44, .085, .52), fill(segd(m, vec2(.0, -2.14), vec2(.78, -1.99)) - .026) * (.45 + .55 * uE.y) * (.35 + .65 * right));
  // lava under the skin, seen when it is angry
  float vn = abs(n3(vec3(f * 2.1 + 1.3 * vec2(n3(vec3(f * 3., 1.)), n3(vec3(f * 3., 5.))), 7. + uT * .06)) - .5);
  c += vec3(.42, .03, .34) * smoothstep(.026, .008, vn) * smoothstep(.52, .72, n3(vec3(f * .85, 2.))) * (.08 + .62 * uE.z) * smoothstep(1.0, .7, edge);
  // the brow: a heavy ridge, its underside black, its top caught by the light on one side, its lower edge by the eyes
  float brow = max(max(-ym, ym - (.50 - .14 * m.x)), max(.10 - m.x, m.x - 2.30 - .2 * ym));
  c = mix(c, mix(vec3(.040, .012, .110), vec3(.150, .044, .340), right), fill(brow));
  c = mix(c, K * .90, fill(max(brow, ym - (.34 - .10 * m.x))));
  c = mix(c, vec3(.004, .000, .016), fill(max(brow, ym - (.17 - .04 * m.x))));
  c = mix(c, mix(vec3(.120, .035, .270), vec3(1.30, .55, 1.60), right), fill(max(abs(ym - (.50 - .14 * m.x)) - mix(.012, .030, right), max(.2 - m.x, m.x - 2.1))));
  c = mix(c, vec3(.66, .14, .84), fill(max(abs(ym) - .022, max(.12 - m.x, m.x - 2.24))));
  // the sockets
  c = mix(c, vec3(.002, .000, .008), fill(max((length((m - vec2(1.06, .52)) * vec2(1., 1.55)) - .92) * .7, ym)));
  return mix(vec3(.004, 0, .012), c, wake);
}

// two great horns off the temples, black, burning along their edges
void horns(inout vec3 col, vec2 f) {
  if (uF.w <= 0.) return;
  vec2 m = vec2(abs(f.x), f.y);
  if (m.x < 1.0 || m.x > 5.6 || m.y < .7 || m.y > 5.6) return;
  vec2 b0 = vec2(1.62, 1.90), b1 = vec2(4.50, 1.55), b2 = vec2(4.05 + .16 * uE.w, 4.05 + .42 * uE.z - .95 * uE.w), a = b0;
  float d = 1e3, at = 0., sd = 0.; vec2 nv = vec2(0, 1);
  for (int i = 1; i <= 12; i++) {
    float u = float(i) / 12.; vec2 b = mix(mix(b0, b1, u), mix(b1, b2, u), u), e = b - a, w = m - a;
    float h = clamp(dot(w, e) / dot(e, e), 0., 1.), u0 = (float(i - 1) + h) / 12.;
    float dd = length(w - e * h) - .50 * pow(1. - u0, .8) - .012;
    if (dd < d) { d = dd; at = u0; sd = sign(e.x * w.y - e.y * w.x); nv = w - e * h; }
    a = b;
  }
  float wake = uF.w, root = smoothstep(.02, .20, at);
  nv = normalize(nv + vec2(1e-5)); nv.x *= f.x < 0. ? -1. : 1.; // back from the mirrored side
  float lit = smoothstep(-.15, .55, dot(nv, LIT)) * (f.x < 0. ? .22 : 1.);
  col += vec3(.50, .09, 1.0) * exp(-max(d, 0.) * 6.5) * .34 * lit * wake * smoothstep(-.02, .06, d) * root;
  float in_ = fill(d) * wake * smoothstep(.0, .10, at);
  if (in_ <= 0. && d > .1) return;
  vec3 c = sd > 0. ? vec3(.016, .004, .048) : vec3(.050, .015, .130);
  c = mix(c, vec3(.006, .001, .022), step(fract(at * 7.5 - .2 * sd), .13) * step(at, .82));
  col = mix(col, c, in_);
  col = mix(col, vec3(.21, .085, .46), fill(abs(d) - .022) * wake * root * (1. - lit));
  // the rim: broad, just inside the edge, and only where the light reaches
  col = mix(col, vec3(1.45, .72, 1.85), fill(abs(d + .048) - .062) * wake * root * lit);
}

void eyeFire(inout vec3 col, vec2 f) {
  float wake = uF.w, eyes = uE.x, anger = uE.z, fear = uE.w, side = f.x < 0. ? -1. : 1.;
  if (wake <= 0.) return;
  vec2 m = vec2(abs(f.x), f.y);
  vec2 e = turn2(m - vec2(1.05, .50 + .06 * fear), -(.34 + .14 * anger - .46 * fear));
  float w = .74 - .06 * fear, u = clamp(e.x / w, -1., 1.), lid = 1. - u * u;
  float ht = (.32 + .24 * fear - .02 * anger) * eyes, hb = (.17 + .27 * fear) * eyes;
  float top = ht * pow(lid, .7), bot = -hb * pow(lid, .85);
  top = min(top, mix(1., (.12 + .34 * e.x) * eyes + .015, anger)); // the lid comes down hard at the inner corner
  float d = max(max(e.y - top, bot - e.y), abs(e.x) - w);
  float flick = .92 + .08 * sin(uT * 17. + side);
  // shut: a hot seam in the socket
  col = mix(col, vec3(.85, .30, 1.35), fill(max(abs(e.y) - .016, abs(e.x) - w * .92)) * (1. - smoothstep(.02, .12, eyes)) * wake);
  if (eyes <= .02) return;
  col += vec3(.34, .10, 1.05) * exp(-max(d, 0.) * 5.2) * smoothstep(.0, .5, eyes) * wake * flick * (1. - .3 * fear);
  // fire off the outer corner, upward
  float up = e.y - top * .6, s = e.x - .22 - up * .75;
  if (up > -.05 && up < 1.3) {
    float n = n3(vec3(s * 10. + sin(up * 6. - uT * 4.) * .7, up * 2.6 - uT * 4.2, side * 3. + 1.));
    float body = n * 1.55 - up / (.95 + .6 * anger - .5 * fear) - abs(s) * 2.3 - .02;
    float a = step(0., up) * fill(-body * .35) * smoothstep(.3, .8, eyes) * wake;
    col = mix(col, vec3(.62, .14, 1.55), a * .92);
    col = mix(col, vec3(1.25, .62, 2.1), a * fill(-(body - .26) * .35));
    col = mix(col, vec3(2.1, 1.8, 2.7), a * fill(-(body - .66) * .35));
  }
  col = mix(col, vec3(.006, 0, .022), fill(abs(d) - .060) * wake);
  float inside = fill(d) * wake;
  vec3 ec = vec3(.92, .22, 1.95);
  ec = mix(ec, vec3(1.65, 1.05, 2.45), fill(d + .055));
  ec = mix(ec, vec3(2.75, 2.55, 3.05), fill(d + .125));
  col = mix(col, ec * flick, inside);
  float sure = 1. - smoothstep(.18, .34, fear);
  if (sure > 0.) { // a slit of the dark it came from, on him
    vec2 pc = vec2(-.02 + uG.w * .15 * side, 0.);
    float sl = length((e - pc) * vec2(3.6, 1.)) - .175;
    col = mix(col, vec3(.50, .08, 1.15), fill(sl - .030) * fill(d + .045) * sure);
    col = mix(col, vec3(.025, 0, .085), fill(sl) * fill(d + .045) * sure);
  }
  // fear shows a pupil, small and unsteady, looking at him
  if (sure < 1.) {
    float tw = floor(uT * 12.);
    vec2 pc = vec2(-.02 + uG.w * .13 * side, -.01) + .028 * fear * (vec2(h3(vec3(tw, side, 1.)), h3(vec3(tw, side, 7.))) - .5);
    float pr = length((e - pc) * vec2(1.1, 1.)) - (.150 - .060 * fear) * (1. - sure);
    col = mix(col, vec3(.55, .12, 1.2), fill(pr - .045) * inside);
    col = mix(col, vec3(.010, 0, .040), fill(pr) * inside);
    col = mix(col, vec3(2.8, 2.7, 3.0), fill(length(e - pc - vec2(.035, .035)) - .022) * inside * step(sure, .5));
  }
}

// the mouth tears open through whatever is there, disk and all
void maw(inout vec3 col, vec2 f) {
  float wake = uF.w, o = uE.y, anger = uE.z, fear = uE.w;
  if (wake <= 0.) return;
  vec2 p = f - vec2(0, -1.34);
  float W = mix(1.72 + .14 * anger, .66, fear), u = p.x / W;
  if (abs(u) > 1.35 || p.y > 1.3 || p.y < -1.7) return;
  float k = max(1. - u * u, 0.), calm = 1. - fear;
  float lift = mix(.46 * anger + .06, -.46, uH.z) * calm, corner = lift * u * u;
  float zig = abs(fract(p.x * 1.9 + .25) * 2. - 1.) - .5;
  float jag = ((n3(vec3(p.x * 4.5, uT * .9, 3.)) - .5) * .09 + zig * .075) * calm;
  float yu = corner + jag + o * mix(.30 * pow(k, .55), .34 * sqrt(k), fear) - .08 * o * calm * smoothstep(.35, 0., abs(u));
  float yl = corner + jag - o * mix(1.00 * pow(k, .72), .52 * sqrt(k), fear);
  if (fear > 0.) { float q = .022 * fear * sin(p.x * 26. + uT * 31.); yu += q; yl += q; }
  float d = max(max(p.y - yu, yl - p.y), abs(p.x) - W);
  float ends = smoothstep(1.3, .85, abs(u));
  col += vec3(.60, .10, .95) * exp(-max(d, 0.) * 5.) * (.12 + .55 * o) * ends * wake;
  if (o < .06) {
    float grin = mix(.30 * u * u - .06, -.10 * u * u + .06, uH.z) * calm, seam = corner + grin + jag * 1.9;
    float s = abs(p.y - seam) - .050 * pow(k, .35) - .006;
    float fang = max(seam - p.y - .24 * max(0., 1. - abs(abs(u) - .52) / .11), max(p.y - seam, abs(abs(u) - .52) - .11));
    s = min(s, fang);
    col = mix(col, vec3(.008, 0, .03), fill(s - .065) * step(abs(u), 1.) * wake);
    col += vec3(.55, .10, .90) * exp(-max(s, 0.) * 8.) * .5 * wake * step(abs(u), 1.);
    col = mix(col, vec3(1.8, .75, 1.95), fill(s) * step(abs(u), 1.) * wake);
    col = mix(col, vec3(2.4, 2.1, 2.9), fill(s + .030) * step(abs(u), 1.) * wake);
    return;
  }
  col = mix(col, vec3(.006, 0, .024), fill(d - .10) * ends * wake);
  float inside = fill(d) * wake;
  if (inside > 0.) {
    vec2 c = vec2(p.x / W, (p.y - (corner - o * .30)) / (o * .66 + .02));
    float rho = length(c), ang = atan(c.y, c.x);
    float st = n3(vec3(cos(ang) * 5., sin(ang) * 5., rho * 3.2 - uT * 2.6)) - .5;
    float ch = uH.x;
    vec3 g = vec3(.085, .008, .190);
    g = mix(g, vec3(.30, .024, .42), fill((rho - mix(.80, 1.15, ch) + .5 * st) * .5));
    g = mix(g, vec3(.86, .085, .78), fill((rho - mix(.46, .86, ch) + .5 * st) * .5));
    g = mix(g, vec3(1.45, .80, 1.95), fill((rho - mix(.18, .60, ch) + .4 * st) * .5));
    g = mix(g, vec3(2.6, 2.35, 3.1), fill((rho - mix(-.2, .38, ch) + .3 * st) * .5));
    // fangs: black against the fire, each with one lit side
    float P = .37, cu = floor(p.x / P + .5), au = p.x / P - cu, tu = 1. - abs(au) * 2.;
    float lu = o * (.20 + .15 * h3(vec3(cu, 1., 2.)) + .34 * step(abs(abs(cu) - 3.), .5)) * calm;
    float cl = floor(p.x / P), al = p.x / P - cl - .5, tl = 1. - abs(al) * 2.;
    float ll = o * (.17 + .14 * h3(vec3(cl, 4., 2.)) + .26 * step(abs(abs(cl + .5) - 2.5), .1)) * calm;
    float up = p.y - (yu - lu * pow(max(tu, 0.), 1.25)), lo = (yl + ll * pow(max(tl, 0.), 1.25)) - p.y;
    float tooth = max(up, lo);
    vec3 tc = mix(vec3(.028, .004, .075), vec3(.130, .030, .300), step(0., up > lo ? au : al));
    g = mix(g, vec3(1.55, .55, 1.75), fill(-tooth - .030) * step(.02, o));
    g = mix(g, tc, fill(-tooth));
    col = mix(col, g, inside);
  }
  // the lips: the torn edges of the disk, burning, and the tear runs on into it
  for (int s = -1; s <= 1; s += 2) {
    vec2 a0 = vec2(float(s) * W * .96, lift), b0 = vec2(float(s) * 3.25, a0.y + .34);
    vec2 e = b0 - a0; float h = clamp(dot(p - a0, e) / dot(e, e), 0., 1.);
    float td = length(p - a0 - e * h) - .055 * (1. - h) - .004 + .05 * (n3(vec3(h * 14., uT, float(s))) - .5) * h;
    col += vec3(.55, .10, .80) * exp(-max(td, 0.) * 11.) * (1. - h) * .3 * wake * calm;
    col = mix(col, mix(vec3(1.9, 1.15, 2.2), vec3(.62, .16, .90), smoothstep(.0, .55, h)), fill(td) * wake * calm);
  }
  float lip = min(abs(p.y - yu), abs(p.y - yl));
  col = mix(col, vec3(1.55, .48, 1.55), fill(max(lip - .034, abs(p.x) - W)) * wake);
  col = mix(col, vec3(2.4, 2.0, 2.8), fill(max(lip - .012, abs(p.x) - W * .7)) * wake);
}

// the plates the giant breaks into: Voronoi cells of its picture. cellOf: which one holds p, and how far p is from its edge
const float CELL = 1.62, LIMIT = 4.6;
vec2 seed(vec2 id) { return (id + .14 + .72 * vec2(h3(vec3(id, 3.)), h3(vec3(id, 9.)))) * CELL; }
void cellOf(vec2 p, out vec2 id, out float e) {
  p += .10 * (vec2(n3(vec3(p * 2.6, 1.)), n3(vec3(p * 2.6, 5.))) - .5);
  vec2 b = floor(p / CELL); float a = 1e9; vec2 A = vec2(0); id = b;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec2 c = seed(b + vec2(x, y)); float d = dot(p - c, p - c); if (d < a) { a = d; A = c; id = b + vec2(x, y); } }
  e = 1e9;
  for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) { vec2 c = seed(b + vec2(x, y)), n = c - A; if (dot(n, n) > 1e-4) e = min(e, dot(.5 * (A + c) - p, normalize(n))); }
}
// ---- the hole: rays bent in its field, composed with the face -----------------------------------------------------------------------
vec3 hole(vec2 s, vec3 rd) {
  if (uFace.z <= 0.) return night(rd);
  vec2 right = vec2(cos(uFace.w), sin(uFace.w)), upv = vec2(right.y, -right.x), ds = s - uFace.xy;
  vec2 q = vec2(dot(ds, right), dot(ds, upv)) * 2.598 / uFace.z;
  aa = 1.2 * uPx * 2.598 / uFace.z;
  float tw = floor(uT * 12.);
  q += uE.w * .030 * (vec2(h3(vec3(tw, 2., 3.)), h3(vec3(tw, 5., 9.))) - .5); // trembling
  // cracked: the picture breaks into plates that shift, light in the gaps
  float crackL = 0., crackG = 0.;
  if (uF.x > 0.) {
    float k = uF.x, rq = length(q);
    vec2 g = q * .50 + .40 * (vec2(n3(vec3(q * 1.5, 1.)), n3(vec3(q * 1.5, 4.))) - .5), i = floor(g), fr = fract(g);
    float a = 8., b = 8.; vec2 id = vec2(0);
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
      vec2 c = vec2(x, y), r = c + vec2(h3(vec3(i + c, 3.)), h3(vec3(i + c, 9.))) - fr; float dd = dot(r, r);
      if (dd < a) { b = a; a = dd; id = i + c; } else if (dd < b) b = dd;
    }
    float e = sqrt(b) - sqrt(a), reach = smoothstep(k * 7.6, k * 7.6 - 1.4, length(q - vec2(.3, 1.3)) + 1.2 * (n3(vec3(q * 1.4, 7.)) - .5));
    float fis = abs(q.x - .16 - .09 * q.y - .5 * (n3(vec3(q.y * 1.9, 3., 1.)) - .5) - .16 * (n3(vec3(q.y * 7., 1., 2.)) - .5));
    float fw = .042 * k * smoothstep(3.9, 1.0, abs(q.y)) * smoothstep(.0, .25, k);
    float held = smoothstep(4.4, 2.6, rq), lines = fill(e - .017 * k * held) * reach * step(.05, held * k);
    crackL = max(lines * .5, fill(fis - fw) * step(.01, fw) * mix(.7, 1., step(.85, k)));
    crackG = max(exp(-e * 13.) * reach * held * .55, exp(-max(fis - fw, 0.) * 8.) * .6 * smoothstep(3.9, 1.5, abs(q.y))) * k;
    q += k * k * reach * smoothstep(7., 3., rq) * (vec2(h3(vec3(id, 21.)), h3(vec3(id, 33.))) - .5) * .42 + sign(q.x - .16 - .09 * q.y) * vec2(.16, -.05) * k * k * smoothstep(6., 2., rq);
  }
  // broken for good: great plates of it fly apart, light and then the night in the gaps
  float plate = 0., rimD = 1e3;
  if (uH.y > 0.) {
    float s = uH.y; vec2 at = q, id0; float d0; bool got = false;
    cellOf(at, id0, d0);
    vec2 base = floor(at / (1. + .42 * s) / CELL);
    float best = 0.;
    for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) {
      vec2 id = base + vec2(x, y), c = seed(id); float r = length(c), h = h3(vec3(id, 41.));
      if (r > LIMIT) continue;
      vec2 c2 = c + c / max(r, .2) * s * (.34 * r + .75 * h) + (vec2(h3(vec3(id, 43.)), h3(vec3(id, 47.))) - .5) * s * 1.1;
      vec2 l = turn2(at - c2, (h - .5) * 1.5 * s) / (1. - .10 * s * h) + c, own; float e;
      cellOf(l, own, e);
      if (own == id && e > best) { best = e; q = l; got = true; plate = .72 + .56 * h; rimD = e; }
    }
    if (!got && length(seed(id0)) <= LIMIT) return mix(vec3(2.3, 1.9, 2.9), night(rd) * .75 + vec3(.022, .005, .075), smoothstep(.05, .42, s));
    if (!got) rimD = 1e3;
  }
  vec2 f = turn2(q, clamp(uF.y, -3., 3.) * .09);
  float R = headR(f), rr = length(q);
  vec2 qw = q * mix(1., 1. / R, smoothstep(6.6, 3.5, rr));
  // the march: an observer far off, so the rays come in side by side
  vec3 p = vec3(qw, 14.), v = vec3(0, 0, -1);
  float h2 = dot(qw, qw);
  float tip = uF.y * .55 + .035 * sin(uT * .5), inc = .315 + .018 * sin(uT * .37) + .03 * uE.z;
  vec3 N = vec3(sin(tip) * cos(inc), cos(tip) * cos(inc), sin(inc));
  vec3 e1 = normalize(cross(N, vec3(0, 0, 1))), e2 = cross(N, e1);
  vec3 acc = vec3(0); float alpha = 0.; bool caught = false;
  float amp = .045 + .050 * uE.z;
  if (h2 < 12.5 * 12.5) {
    float side = dot(p, N) - amp * max(length(p) - 3.4, 0.) * sin(dot(p, e1) * .95 + uT * .8) * sin(dot(p, e2) * .7 - uT * .55 + 1.);
    for (int i = 0; i < 220; i++) {
      float r2 = dot(p, p), r = sqrt(r2), dt = clamp(.105 * (r - .9), .035, 1.5);
      v -= .75 * h2 * p / (r2 * r2 * r) * dt;
      vec3 pp = p; p += v * dt; r2 = dot(p, p); r = sqrt(r2);
      v -= .75 * h2 * p / (r2 * r2 * r) * dt;
      float sd = dot(p, N) - amp * max(r - 3.4, 0.) * sin(dot(p, e1) * .95 + uT * .8) * sin(dot(p, e2) * .7 - uT * .55 + 1.);
      if (sd * side < 0.) {
        vec3 x = mix(pp, p, side / (side - sd)); float rx = length(x);
        if (rx > RIN && rx < ROUT + 1.) { vec4 dk = disk(x, rx, e1, e2); dk.rgb *= mix(.62, 1., smoothstep(-2., 1., x.z)); acc += (1. - alpha) * dk.a * dk.rgb; alpha += (1. - alpha) * dk.a; if (alpha > .985) break; }
      }
      side = sd;
      if (r < 1.02) { caught = true; break; }
      if (r > 14.3 && dot(p, v) > 0.) break;
      if (i == 219) caught = true;
    }
  }
  float hr = length(f) / (2.598 * R);
  // the disk: dim where it crosses the face, so the head stays one mass, and dim far out
  float shy = mix(1., mix(.34, 1., smoothstep(.82, 1.28, hr)) * mix(1., .34, smoothstep(.6, 2.6, q.y)), uF.w);
  acc *= shy; alpha *= shy;
  acc = mix(acc, acc * vec3(.24, .20, .42), smoothstep(1.12, mix(3.6, 2.5, uF.w), hr));
  vec3 behind;
  if (caught) behind = faceSkin(f, R);
  else {
    vec3 n = normalize(v);
    vec2 bend = right * n.x + upv * n.y; // back to the sheet's axes (y down)
    float m = h2 < 12.5 * 12.5 ? 1. : 0.;
    behind = night(rd + m * (uRight * bend.x - uUp * bend.y) * .9);
    // one slow gradient of lighter air behind it, wide enough for the horns: the head stands dark against it
    float air = smoothstep(8.8, 2.4, length((q - vec2(.3, .9)) * vec2(.80, 1.)));
    behind = mix(behind, behind * .40 + vec3(.176, .094, .405), air);
    // its corona, faint
    float th = atan(f.x, f.y), ray = n3(vec3(th * 11., uT * .22, 1.)) * .65 + n3(vec3(th * 31., uT * .35, 4.)) * .35;
    float g = exp(-max(hr - 1., 0.) * 1.45);
    behind = mix(behind, vec3(.230, .080, .470), smoothstep(.0, .012, ray * g - .44) * .45);
  }
  vec3 col = acc + (1. - alpha) * behind;
  // behind him it stays calm and dark
  col *= 1. - .48 * uHero.w * smoothstep(1.05, .30, length(s - uHero.xy) / uHero.z);
  float h = sqrt(h2);
  // the light that went all the way round: the outline of the head
  float lit = smoothstep(-.30, .70, dot(normalize(f + vec2(0, 1e-4)), LIT)), rim = mix(1., lit, uF.w);
  col += vec3(1.45, .95, 1.90) * smoothstep(.090 + .050 * lit * uF.w, .050, abs(h - 2.66 + .040 * lit * uF.w)) * (1. - alpha * .45) * rim;
  col += vec3(.17, .07, .38) * smoothstep(.040, .018, abs(h - 2.66)) * (1. - alpha) * (1. - rim);
  col += vec3(1.1, .12, .95) * smoothstep(.050, .022, abs(h - 2.93 - .02 * sin(uT * 2.))) * (1. - alpha) * (1. - uF.w);
  col += (vec3(.85, .22, 1.3) * exp(-abs(h - 2.70) * 4.2) * mix(1., .45 * lit, uF.w) + vec3(.20, .02, .42) * exp(-max(h - 2.7, 0.) * .75) * (1. - .85 * uF.w)) * step(2.62, h) * (1. - alpha * .55);
  // the crown of fire off the skull
  float th = atan(f.x, f.y), a = abs(th), sun = smoothstep(-.4, .9, sin(th + 1.05));
  if (uF.w > 0. && a < 1.9 && hr > .99 && hr < 2.3) {
    float len = (.05 + .32 * n3(vec3(th * 4.5, uT * .55, 5.)) + .26 * uE.z - .15 * uE.w) * smoothstep(1.9, .55, a);
    float up = (hr - 1.02) / max(len, .02);
    float n = n3(vec3(th * 17. + sin(hr * 7. - uT * 2.6) * .7, hr * 6.5 - uT * 2.3, 1.));
    float body = n * 1.65 - up - .24;
    float soft = aa * 1.5 / max(len, .1) / 2.6 + .01;
    float fl = smoothstep(-soft, soft, body) * uF.w * smoothstep(.99, 1.02, hr);
    col = mix(col, vec3(.040, .010, .115), fl * .92);
    col = mix(col, vec3(.090, .022, .230), fl * smoothstep(-soft, soft, body - .44) * .9);
    col = mix(col, vec3(.80, .22, 1.15), fl * smoothstep(-soft, soft, body - .92) * sun);
  }
  horns(col, f);
  maw(col, f);
  eyeFire(col, f);
  // the dial of the clock it is wound by
  if (uG.z > 0.) {
    float ang = atan(q.x, q.y) - uF.y, u = ang / 6.2831853 * 60.;
    float major = step(abs(mod(floor(u + .5), 5.)), .5), dd = abs(fract(u + .5) - .5) * .10472 * rr;
    float tk = fill(max(dd - mix(.030, .085, major), abs(rr - mix(4.92, 4.72, major)) - mix(.18, .40, major)));
    float ring = max(fill(abs(rr - 5.22) - .034), fill(abs(rr - 4.22) - .016));
    float hand = 0.;
    for (int i = 0; i < 2; i++) {
      float ha = uF.y * (i == 0 ? 1. : 4.) + float(i) * 2.1 + .6; vec2 dir = vec2(sin(ha), cos(ha));
      float along = dot(q, dir), len = i == 0 ? 4.3 : 5.6, dist = abs(q.x * dir.y - q.y * dir.x) - .150 * (1. - clamp((along - 2.9) / (len - 2.9), 0., 1.)) - .008;
      hand = max(hand, fill(max(dist, max(2.9 - along, along - len))));
    }
    col = mix(col, vec3(.010, 0, .045), max(fill(abs(rr - 4.72) - .56) * .55, 0.) * uG.z);
    col = mix(col, vec3(1.75, 1.30, 2.35), max(tk, max(ring, hand)) * uG.z);
    col += vec3(.45, .12, .9) * exp(-abs(rr - 5.22) * 4.) * .5 * uG.z;
  }
  if (plate > 0.) { // a thickness to each plate: dark, then the light behind it along the edge
    col = mix(vec3(.05, .014, .16), col * uH.w * plate, smoothstep(.0, .03, rimD - .10));
    col = mix(col, mix(vec3(2.2, 1.6, 2.9), vec3(1.0, .30, 1.3), clamp(uH.y * 1.4, 0., 1.)), smoothstep(.055, .035, rimD));
  }
  col += vec3(.42, .18, 1.0) * crackG * .7 * (1. - .5 * step(5., rr));
  col = mix(col, mix(vec3(1.25, .55, 2.1), vec3(2.5, 2.25, 3.2), step(.75, crackL)), smoothstep(0., .45, crackL));
  return col;
}

// ---- the worlds ---------------------------------------------------------------------------------------------------------------------
void worlds(inout vec3 col, vec3 rd) {
  float pxa = uPx / (360. * uLens);
  // the nearest two that this ray touches, far one painted first
  float t1 = 1e9, t2 = 1e9; int i1 = -1, i2 = -1; float a1 = 0., a2 = 0.;
  for (int i = 0; i < NW; i++) {
    vec3 oc = uEye - WP[i].xyz; float r = WP[i].w, b = dot(oc, rd), tc = -b;
    if (tc < r * .2) continue;
    float miss = sqrt(max(dot(oc, oc) - b * b, 0.));
    float a = clamp((r - miss) / (tc * pxa) + .5, 0., 1.);
    if (WK[i].z > .5 && miss < r * 2.5) a = max(a, .001);
    if (a <= 0.) continue;
    if (tc < t1) { t2 = t1; i2 = i1; a2 = a1; t1 = tc; i1 = i; a1 = a; } else if (tc < t2) { t2 = tc; i2 = i; a2 = a; }
  }
  for (int pass = 0; pass < 2; pass++) {
    int i = pass == 0 ? i2 : i1; if (i < 0) continue;
    float a = pass == 0 ? a2 : a1;
    vec3 C = WP[i].xyz, oc = uEye - C; float r = WP[i].w, b = dot(oc, rd), h = b * b - dot(oc, oc) + r * r;
    float miss = sqrt(max(dot(oc, oc) - b * b, 0.)), t = -b - sqrt(max(h, 0.)), wpx = miss > 0. ? -b * pxa : 1.;
    vec3 nrm = normalize(uEye + rd * t - C), toF = normalize(FACE - C);
    vec3 side = normalize(toF - rd * dot(toF, rd) + vec3(1e-4));
    vec3 Lc = normalize(side - rd * .28);                    // the crescent on the side that faces the giant
    vec3 Lk = normalize(vec3(-.55, .75, .38));               // a cold fill from above
    vec3 ob = nrm; ob.xz = turn2(ob.xz, uT * .035 + WK[i].y);
    float kind = WK[i].x, seed = WK[i].y;
    float nz = f3(ob * 2.3 + seed);
    float lit = dot(nrm, Lc) + .20 * (nz - .5), fil = dot(nrm, Lk) + .25 * (nz - .5);
    vec3 base = vec3(.036, .022, .105), mid = vec3(.056, .034, .160), hi = vec3(.086, .050, .220), hot = vec3(.150, .072, .320);
    vec3 c = mix(base, mid, smoothstep(-.012, .012, fil - .30));
    c = mix(c, hi, smoothstep(-.012, .012, lit - .42));
    c = mix(c, hot, smoothstep(-.012, .012, lit - .84));
    if (kind < .5) {
      float land = f3(ob * 3.4 + seed * 2.);
      c *= mix(1., .55, smoothstep(.49, .505, land));
      float vein = abs(f3(ob * 4.2 + 1.6 * vec3(n3(ob * 3.), n3(ob * 3. + 5.), 0.) + seed) - .5);
      float glow = smoothstep(.018, .006, vein) * smoothstep(.3, .6, n3(ob * 2. + seed));
      c = mix(c, vec3(.04, .27, .45) * (.75 + .25 * sin(uT * 2.2 + ob.y * 9.)), glow * .85);
    } else if (kind < 1.5) {
      float lat = ob.y * 8.5 + 2.4 * f3(ob * 2. + seed) + seed;
      c *= mix(1., .48, smoothstep(.1, .2, sin(lat))) * mix(1., 1.35, smoothstep(.75, .82, sin(lat * 2.3 + 1.)));
      vec3 st = ob - normalize(vec3(.5, -.25, .8));
      c = mix(c, c * 1.4 + vec3(.02, .0, .04), smoothstep(.245, .235, length(st * vec3(1., 2., 1.))));
    } else {
      float cr = n3(ob * 4.6 + seed), cr2 = n3(ob * 11. + seed);
      c *= mix(1., .45, smoothstep(.62, .632, cr));
      c += hi * .5 * smoothstep(.012, .0, abs(cr - .612)) * smoothstep(-.1, .4, lit);
      c *= mix(1., .65, smoothstep(.66, .67, cr2));
    }
    c *= .88 + .24 * n3(ob * vec3(18., 60., 18.) + seed);
    float edge = r - miss;
    c = mix(c, vec3(.24, .13, .50), step(edge, max(r * .010, wpx * 1.2)) * smoothstep(.05, .35, dot(nrm, side)));
    c = mix(c, vec3(.010, .002, .038), step(edge, wpx * 1.7) * (1. - smoothstep(.0, .3, dot(nrm, side))));
    float fog = 1. - exp(-t / 700.);
    c = mix(c, vec3(.095, .052, .250), fog);
    // ring: behind the ball first, then the ball, then the near half
    vec4 ring = vec4(0); float tr = 1e9;
    if (WK[i].z > .5) {
      vec3 nr = normalize(vec3(.22 + .2 * WK[i].w, 1., .30));
      tr = dot(C - uEye, nr) / dot(rd, nr);
      if (tr > 0.) {
        float rr = length(uEye + rd * tr - C) / r;
        if (rr > 1.38 && rr < 2.35) {
          float band = n3(vec3(rr * 17., seed, 0.));
          float al = smoothstep(1.38, 1.42, rr) * smoothstep(2.35, 2.28, rr) * (.35 + .65 * step(.45, band)) * step(.03, abs(rr - 1.86));
          vec3 rc = mix(vec3(.075, .036, .200), vec3(.160, .070, .340), step(.62, band));
          rc = mix(rc, vec3(.26, .14, .52), step(2.26, rr));
          ring = vec4(mix(rc, vec3(.095, .052, .250), 1. - exp(-tr / 700.)), al);
        }
      }
    }
    bool front = tr < t;
    if (!front) col = mix(col, ring.rgb, ring.a);
    col = mix(col, c, a);
    if (front) col = mix(col, ring.rgb, ring.a);
    // thin air round the veined ones
    if (kind < .5 && h <= 0.) col += vec3(.04, .24, .50) * exp(-(miss - r) / (r * .09)) * .16 * smoothstep(-.2, .5, dot(normalize(uEye + rd * (-b) - C), side));
  }
}

// what is left when the dark dimension has been wound away: a warm quiet
vec3 quiet(vec2 s) {
  vec2 d = s - uG.xy;
  float g = smoothstep(80., 700., s.y);
  vec3 c = mix(vec3(.030, .016, .108), vec3(.170, .056, .185), g);
  float n = f3(vec3(s * .004, uT * .03));
  c = mix(c, c * 1.35 + vec3(.012, .0, .02), smoothstep(.54, .55, n));
  c += vec3(.72, .36, .14) * exp(-dot(d, d) / 58000.) * .62 + vec3(.40, .13, .20) * exp(-dot(d, d) / 250000.) * .42;
  vec2 cell = floor(s / 90.), h = hash2(cell);
  if (h.x > .55) c += vec3(1.0, .62, .42) * smoothstep(3.2, 1.0, length(s - (cell + .2 + .6 * h) * 90. + vec2(0, 14. * sin(uT * .7 + h.y * 6.)))) * (.35 + .35 * sin(uT * 1.7 + h.y * 20.));
  return c;
}

void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  float fold = uF.z, ring = -1e4, Rf = 0.; vec2 sf = s;
  if (fold > 0.) {
    vec2 d = s - uG.xy; float r = length(d), k = mix(1., .055, smoothstep(0., 1., fold));
    Rf = mix(1650., 50., pow(fold, .55));
    sf = uG.xy + turn2(d, fold * fold * 8.5 * (.35 + exp(-r / max(Rf, 80.)))) / k;
    ring = r - Rf;
  }
  if (ring > 3.) {
    vec3 c = quiet(s);
    c += vec3(.85, .30, 1.35) * exp(-ring / 16.) * smoothstep(.02, .2, fold);
    o = vec4(c, 1); return;
  }
  vec3 rd = normalize(uFwd * uLens + uRight * (sf.x - 640.) / 360. + uUp * (360. - sf.y) / 360.);
  vec3 col = hole(sf, rd);
  worlds(col, rd);
  if (fold > 0.) {
    float r = length(s - uG.xy) / Rf;
    col = mix(col, col * .45 + vec3(.04, .01, .12), smoothstep(.72, 1., r) * fold);
    col = mix(col, vec3(1.7, 1.2, 2.3), smoothstep(5., 2.5, abs(ring + 3.)) * smoothstep(.02, .15, fold));
  }
  o = vec4(col, 1);
}`;

// ---- one eye of it, filling the frame. uB: the pupil's half width, how far it is open, where it looks (sheet x, y); uA.a: how many of
// his lights it sees, 0..1; uK: fear -------------------------------------------------------------------------------------------------
export const EYE = glsl`
float lidTop(float x) { float u = clamp((x - 640.) / 700., -1., 1.); return 344. - uB.y * (262. * pow(1. - u * u, .62)) * mix(1. - .34 * smoothstep(.35, -1., u), 1.08, uK) + 26. * u * (1. - uK); }
float lidLow(float x) { float u = clamp((x - 640.) / 700., -1., 1.); return 356. + uB.y * (236. * pow(1. - u * u, .74)) * mix(.86, 1.10, uK) + 26. * u * (1. - uK); }
void main() {
  vec2 p = sheet(); float tw = floor(uT * 12.);
  vec2 c = uB.zw + 3. * uK * (hash2(vec2(tw, 3.)) - .5), d = p - c;
  float a = atan(d.y, d.x), r = length(d * vec2(1., .92));
  // the iris is a disk of fire falling into the pupil
  float slit = length(d * vec2(1. / uB.x, 1. / mix(236., uB.x * 1.05, smoothstep(.4, 1., uK))));
  float q = log(max(r, 8.)) * 2.6, wind = a + q * .55 - uT * .9;
  float n = noise(vec2(cos(wind), sin(wind)) * 5. + vec2(q * 1.7, 0.)) * .55 + noise(vec2(cos(wind), sin(wind)) * 17. + vec2(q * 4., 3.)) * .45;
  float fil = noise(vec2(a * 34. + 2. * sin(q * 3.), q * .7 - uT * .8));
  float h = 1.28 - r / 330. + .52 * (n - .5) + .26 * (fil - .5);
  vec3 col = vec3(.050, .014, .165);
  col = mix(col, vec3(.120, .030, .360), smoothstep(.02, .04, h));
  col = mix(col, vec3(.270, .062, .700), smoothstep(.24, .26, h));
  col = mix(col, vec3(.560, .120, 1.05), smoothstep(.47, .49, h));
  col = mix(col, vec3(1.10, .46, 1.65), smoothstep(.70, .72, h));
  col = mix(col, vec3(2.0, 1.65, 2.6), smoothstep(.90, .92, h));
  col *= 1. - .75 * max(smoothstep(.014, .004, abs(h - .25)), smoothstep(.014, .004, abs(h - .71)));
  col += vec3(1.3, .75, 1.9) * smoothstep(.80, .86, fil) * smoothstep(.1, .5, h) * .5;
  // the hole in it: black, a burning lip, stars far down
  float e = (slit - 1.) * min(uB.x, 200.);
  col = mix(col, vec3(2.5, 2.2, 3.0), smoothstep(17., 13., e));
  col = mix(col, vec3(.70, .10, 1.2), smoothstep(8., 5., e));
  vec3 deep = vec3(.006, .001, .024);
  vec2 g = floor(p / 21.), hh = hash2(g); if (hh.x < .10) deep += vec3(.5, .6, 1.) * smoothstep(1.9, .5, length(p - (g + .5 + (hh - .5) * .7) * 21.));
  col = mix(col, deep, smoothstep(2., -1., e));
  // the lid's shade on the ball, then the lids: flat black planes with one burning edge
  float top = lidTop(p.x) + 5. * (noise(vec2(p.x * .03, 2.)) - .5), low = lidLow(p.x), in_ = min(p.y - top, low - p.y);
  col *= mix(.20, 1., smoothstep(20., 74., p.y - top + 14. * (n - .5)));
  vec3 skin = vec3(.010, .003, .036);
  float crease = top - 62. - 34. * sin((p.x - 80.) * .0026);
  skin = mix(skin, vec3(.038, .012, .125), smoothstep(-1., 1., crease - p.y));
  skin = mix(skin, vec3(.070, .022, .210), smoothstep(-1., 1., crease - 58. + .05 * p.x - p.y));
  skin = mix(skin, vec3(.030, .009, .100), smoothstep(-1., 1., p.y - low - 48. + 26. * sin(p.x * .004)));
  skin = mix(skin, vec3(.36, .07, .62), smoothstep(2.6, 1.2, abs(crease - p.y)));
  float vein = abs(noise(p * vec2(.006, .012) + 1.4 * vec2(noise(p * .012), noise(p * .012 + 9.))) - .5);
  skin += vec3(.42, .06, .55) * smoothstep(.016, .005, vein) * (.25 + .6 * uK) * smoothstep(20., 90., -in_);
  col = mix(skin, col, smoothstep(-1., 1., in_));
  col = mix(col, vec3(1.35, .50, 1.75), smoothstep(6.5, 4.5, abs(in_ + 3.)));
  col = mix(col, vec3(.004, 0., .016), smoothstep(5., 4., abs(in_ + 13.)));
  o = vec4(col, 1);
}`;

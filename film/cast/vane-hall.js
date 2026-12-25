// Vane's world seen from below: a black pillared hall and a round window of cold teal glass, all painted on one pane that is breaking.
import { glsl } from "../gl.js";
import { hash } from "./seal-head.js";

// on the line of the shard he holds, past its point
export const IMPACT = [176, 54];

const WORLD = glsl`
float band(float d, float w) { return smoothstep(w + 1.4, w - 1.4, abs(d)); }
float fill(float d) { return smoothstep(1.2, -1.2, d); }
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float arch(vec2 p, float x, float w, float spring) { vec2 q = vec2(abs(p.x - x), p.y - spring); return q.y > 0. ? q.x - w : length(q + vec2(w * .7, 0.)) - w * 1.7; }
// a fluted column with its capital and plinth: two values, the lit one toward the window
vec3 column(vec3 col, vec2 p, float x, float w, float top, float foot, vec3 body, vec3 lit) {
  float u = (p.x - x) / w * sign(742. - x);
  float d = box(p - vec2(x, (top + foot) * .5), vec2(w, (foot - top) * .5));
  d = min(d, min(box(p - vec2(x, top - 6.), vec2(w * 1.6, 7.)), box(p - vec2(x, top + 9.), vec2(w * 1.28, 8.))));
  d = min(d, min(box(p - vec2(x, foot + 4.), vec2(w * 1.3, 9.)), box(p - vec2(x, foot + 20.), vec2(w * 1.6, 8.))));
  vec3 c = mix(body * (.6 + .4 * step(.5, fract(u * 1.7 + .2))), lit, smoothstep(.34, .42, u));
  c = mix(c, lit * 1.25, band(p.y - (top - 11.), 1.6) + band(p.y - (foot + 13.), 1.4));
  c *= 1. - .6 * band(p.y - (top + 2.), 2.);
  return mix(col, c, fill(d));
}
vec3 hall(vec2 p) {
  vec2 C = vec2(742, 232); const float R = 312., TAU = 6.28318;
  vec2 d = p - C; float r = length(d), a = atan(d.y, d.x);
  float brush = fbm(vec2(p.x * .03, p.y * .006)) * .6 + fbm(p * .018) * .4;
  vec3 col = vec3(.003, .012, .019) * (.6 + .9 * brush);
  col += vec3(.0, .055, .068) * exp(-max(r - R - 30., 0.) / 150.) * (.7 + .6 * brush);
  // everything upright leans in as it rises
  vec2 up = vec2(742. + (p.x - 742.) * (1. + (360. - p.y) * .00044), p.y);
  for (int i = 0; i < 4; i++) {
    float x = i == 0 ? 120. : i == 1 ? 290. : i == 2 ? 1148. : 1300.;
    float ad = max(arch(up, x, 44., 230.), p.y - 600.);
    col = mix(col, mix(vec3(.004, .048, .06), vec3(.001, .008, .013), smoothstep(150., 480., p.y)), fill(ad));
    col += vec3(.003, .065, .074) * (band(ad, 1.6) + .5 * band(ad - 9., .8));
  }
  // the glass, held down well under the value of his face
  float g = smoothstep(1.2, .05, length(d) / R);
  vec3 glass = mix(vec3(.014, .14, .175), vec3(.085, .37, .385), g * g);
  float st = TAU / 12., sec = floor(a / st + .5), la = a - sec * st, st2 = TAU / 24., la2 = a - (floor(a / st2) + .5) * st2;
  float ring = step(R * .5, r) + step(R * .72, r);
  glass *= .8 + .34 * hash(vec2(sec + 7., ring * 3.)) + .34 * (fbm(p * .012 + 3.) - .5);
  glass *= .9 + .2 * fbm(p * vec2(.05, .013) + 9.);
  float lead = band(r - R * .5, 4.) + band(r - R * .72, 4.5) + band(r - R * .79, 2.) + band(r - R * .965, 2.5);
  lead += band((abs(la) - st * .5) * r, 3.6) * step(R * .5, r) * step(r, R * .72);
  vec2 oc = vec2(cos(sec * st), sin(sec * st)) * R * .61;
  lead += band(length(d - oc) - R * .075, 2.8);
  lead += band((abs(la2) - st2 * .5) * r, 3.) * step(R * .79, r);
  // the hours cut into the outer ring
  float hr = (fract(a / st + .5) - .5) * st * r;
  glass += vec3(.04, .25, .25) * band(hr, 4.) * step(R * .82, r) * step(r, R * .93);
  glass = mix(glass, vec3(.002, .022, .032), clamp(lead, 0., 1.) * .94);
  col = mix(col, glass, smoothstep(R + 1.5, R - 1.5, r));
  float fr = smoothstep(R - 1., R + 1., r) * smoothstep(R + 36., R + 34., r);
  col = mix(col, vec3(.004, .022, .031) * (.8 + .5 * brush), fr);
  col *= 1. - .6 * fr * band((abs(fract(a / (TAU / 24.)) - .5) * (TAU / 24.)) * r, 1.3);
  col += vec3(.05, .34, .35) * band(r - R - 3., 2.4) + vec3(.008, .1, .115) * band(r - R - 24., 1.7) + vec3(.005, .055, .068) * band(r - R - 35., 1.3);
  // the floor, low under us
  float fl = smoothstep(598., 601., p.y);
  col = mix(col, vec3(.002, .012, .018) + vec3(.012, .11, .12) * exp(-abs(p.x - 742.) / 300.) * smoothstep(.45, .75, fbm(vec2(p.x * .016, p.y * .2))), fl);
  col += vec3(.012, .13, .14) * band(p.y - 599., .9);
  col = column(col, up, 452., 17., 120., 570., vec3(.005, .038, .05), vec3(.016, .15, .17));
  col = column(col, up, 1062., 17., 120., 570., vec3(.004, .034, .046), vec3(.014, .13, .15));
  col = column(col, up, 350., 32., 62., 590., vec3(.006, .034, .046), vec3(.02, .16, .18));
  col = column(col, up, 1166., 32., 62., 590., vec3(.005, .028, .038), vec3(.013, .11, .13));
  col = column(col, up, 38., 46., -40., 660., vec3(.001, .007, .011), vec3(.012, .11, .13));
  col = column(col, up, 1264., 46., -40., 660., vec3(.001, .006, .01), vec3(.008, .07, .085));
  col += vec3(.0, .05, .062) * exp(-abs(p.y - 570.) / 60.) * (.3 + 1.2 * fbm(p * vec2(.006, .028) + 4.));
  vec2 cell = floor(p / 36.), h = hash2(cell);
  col += vec3(.2, .55, .55) * smoothstep(1.7, .4, length(p - (cell + .2 + .6 * h) * 36.)) * step(.87, hash(cell + 5.)) * .45;
  return col;
}

// fractures: piecewise straight, so they kink as glass does
float jag(float x, float s) { float i = floor(x), f = fract(x); return mix(hash(vec2(i, s)), hash(vec2(i + 1., s)), f) - .5; }
const int N = 13;
const float AXIS = .887; // the line of the held shard, seen from the blow
float wrap(int k) { return float(k - N * int(floor(float(k) / float(N)))); }
float ang(int k, float r) {
  float m = wrap(k), turns = floor(float(k) / float(N)) * 6.28318;
  if (m == 8.) return turns + AXIS + jag(r / 70., 5.) * 5. / max(r, 90.);
  if (m == 2.) return turns + AXIS - 3.14159 + jag(r / 50., 9.) * 6. / max(r, 90.);
  return -3.14159 + (float(k) + .62 * (hash(vec2(m, 1.7)) - .5)) * 6.28318 / float(N) + (jag(r / 57. + m * 7., m) * 15. + jag(r / 14., m + 30.) * 3.5) / max(r, 90.);
}
float reach(int k) { float m = wrap(k), h = hash(vec2(m, 8.3)); return m == 8. ? 1400. : 140. + 900. * h * h; }
// thick at the blow, a hair at the far end
float wide(int k, float r) { float m = wrap(k), h = hash(vec2(m, 4.1)), w = m == 8. ? 4.6 : .8 + 2.4 * h * h; return w * mix(1.9, .06, pow(clamp(r / min(reach(k), 900.), 0., 1.), .6)); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0., 1.)); }
// one more great crack from the blow, across behind his head to the far side; x runs down the list
const vec2 MC[13] = vec2[13](vec2(1300, 190), vec2(1182, 214), vec2(1070, 180), vec2(968, 196), vec2(880, 144), vec2(770, 156), vec2(690, 110), vec2(590, 122), vec2(500, 82), vec2(404, 108), vec2(322, 70), vec2(256, 84), vec2(176, 54));

`;

export const HALL = WORLD + glsl`
void main() {
  vec2 p = sheet(), I = uB.xy, q = p - I; float r = length(q), a = atan(q.y, q.x);
  int k = int(floor((a + 3.14159) / (6.28318 / float(N))));
  if (a < ang(k, r)) k--; else if (a >= ang(k + 1, r)) k++;
  int lo = k, hi = k + 1;
  if (r > reach(lo)) lo--;
  if (r > reach(hi)) hi++;
  float a0 = ang(lo, r), a1 = ang(hi, r), mid = (ang(lo, 300.) + ang(hi, 300.)) * .5, sec = wrap(lo);
  float d0 = r * (a - a0), d1 = r * (a1 - a), dRay = min(d0, d1), wRay = wide(d0 < d1 ? lo : hi, r);
  float ring = 0., dRing = 1e4, wRing = 0.;
  float base[5] = float[5](42., 92., 170., 300., 470.);
  for (int j = 0; j < 5; j++) {
    float fj = float(j);
    vec2 h = hash2(vec2(sec * 3.1 + fj * 17., fj + 2.));
    if (h.x < .46 + .1 * fj) continue;
    float th = mid + (hash(vec2(sec, fj + 9.)) - .5) * 1.1;
    vec2 dr = vec2(cos(th), sin(th));
    float s = dot(q, dr) + jag(dot(q, vec2(-dr.y, dr.x)) / 21., sec + fj) * 7. - base[j] * (.7 + .65 * h.y);
    if (s > 0.) ring += 1.;
    if (abs(s) < dRing) { dRing = abs(s); wRing = (.3 + 1.1 * h.y * h.y) * smoothstep(620., 60., r); }
  }
  vec2 id = vec2(sec, ring);
  float h = hash(id + .37), h2 = hash(id + 11.1), near = smoothstep(440., 60., r);
  vec2 off = (hash2(id + 4.) - .5) * mix(10., 46., near);
  float th = (hash(id + 8.) - .5) * mix(.02, .12, near);
  vec2 pc = I + vec2(cos(mid), sin(mid)) * (40. + ring * 110.);
  vec2 sp = pc + mat2(cos(th), sin(th), -sin(th), cos(th)) * (p - pc) + off;
  float md = 1e4, mu = 0., my = -1e4;
  vec2 pj = p + vec2(0., jag(p.x / 15., 3.) * 6.);
  for (int i = 0; i < 12; i++) {
    float dd = seg(pj, MC[i], MC[i + 1]);
    if (dd < md) { md = dd; mu = (float(i) + .5) / 12.; }
    if (p.x <= MC[i].x && p.x >= MC[i + 1].x) my = mix(MC[i + 1].y, MC[i].y, (p.x - MC[i + 1].x) / (MC[i].x - MC[i + 1].x));
  }
  float under = step(-1e3, my) * step(my, pj.y);
  sp += under * vec2(12., 9.);
  vec3 col = hall(sp) * mix(.9 + .2 * h, .65 + .75 * h, near);
  col *= 1. + .08 * under;
  float grad = clamp(dot(p - pc, vec2(-.6, -.8)) / 140. + .5, 0., 1.);
  col += vec3(.01, .065, .075) * step(.74, h) * grad * (.35 + .65 * near);
  col = mix(col, vec3(.001, .003, .006), step(.82, h2) * step(r, 190.) * .9);
  float far = .42 + .58 * smoothstep(720., 80., r);
  float lit = .3 + .7 * smoothstep(.36, .62, jag(r / 46., sec) + .5);
  float line = max(smoothstep(wRay + .6, wRay - .6, dRay) * step(.12, wRay), smoothstep(wRing + .6, wRing - .6, dRing) * step(.12, wRing) * .8);
  col *= 1. - .55 * max(smoothstep(3.6, 1.4, abs(dRay - wRay - 2.6)) * step(.5, wRay), smoothstep(3., 1.2, abs(dRing - wRing - 2.2)) * .8 * step(.3, wRing)) * far;
  col = mix(col, vec3(.3, .72, .72), line * far * lit);
  float mw = mix(.25, 3.8, mu * mu);
  col *= 1. - .6 * smoothstep(4.5, 1.5, abs(md - mw - 3.5)) * under;
  col = mix(col, vec3(.4, .82, .82), smoothstep(mw + .7, mw - .7, md) * (.3 + .6 * mu));
  float sd = min(min(seg(pj, MC[5], vec2(798, 102)), seg(pj, vec2(798, 102), vec2(846, 70))), min(seg(pj, MC[8], vec2(482, 34)), seg(pj, vec2(482, 34), vec2(500, -10))));
  sd = min(sd, min(seg(pj, MC[3], vec2(1004, 272)), seg(pj, vec2(1004, 272), vec2(1070, 316))));
  col = mix(col, vec3(.2, .52, .53), smoothstep(1.4, .4, sd));
  // the flare where it was struck, at half the strength of his eyes
  col += vec3(.5, .95, .95) * .4 * (exp(-r / 9.) * 1.3 + exp(-r / 40.) * .14 + exp(-abs(q.y - q.x * .12) / 1.2) * exp(-abs(q.x) / 80.) + exp(-abs(q.x + q.y * .12) / 1.2) * exp(-abs(q.y) / 60.));
  col *= .93 + .14 * fbm(p * vec2(.5, .2));
  o = vec4(col, 1);
}`;

// what has left the pane, thrown outward from the blow in three depths: [x, y, half length, turn off the throw]
const FAR = Array.from({ length: 30 }, (_, i) => {
  const a = -0.1 + 1.35 * hash(i + 2), d = 70 + 520 * hash(i + 40), side = i % 3 === 0;
  return [side ? 930 + 330 * hash(i + 6) : IMPACT[0] + d * Math.cos(a), side ? 40 + 400 * hash(i + 8) : IMPACT[1] + d * Math.sin(a) * 0.8, 4 + 7 * hash(i + 77), 1.4 * (hash(i + 5) - 0.5)];
});
const MID = [[318, 58, 24, 0.2], [446, 102, 17, -0.5], [522, 36, 30, 0.35], [118, 232, 27, -0.3], [96, 140, 13, 0.6], [1052, 318, 22, -0.4], [1108, 150, 34, 0.3], [996, 72, 16, -0.2], [178, 356, 15, 0.4]];
const NEAR = [[1196, 672, 126, -0.55], [1226, 66, 84, 0.7], [62, 566, 102, 0.35]];
export function shards(P, t = 0, depth = 0) {
  [FAR, MID, NEAR][depth].forEach(([x0, y0, r, lean], i) => {
    const a = Math.atan2(y0 - IMPACT[1], x0 - IMPACT[0]), x = x0 + 6 * depth * t * Math.cos(a), y = y0 + 6 * depth * t * Math.sin(a), th = a + lean + 0.2 * t;
    const at = (p, q, dx = 0, dy = 0) => [x + dx + r * (p * Math.cos(th) - q * Math.sin(th)), y + dy + r * (p * Math.sin(th) + q * Math.cos(th)), 1];
    const k = i + 17 * depth, q = [at(-1.4, -0.08), at(-0.2 + 0.6 * hash(k), -0.42 - 0.2 * hash(k + 9)), at(1.3, 0.06), ...(k % 3 ? [at(-0.5 + 0.8 * hash(k + 3), 0.3 + 0.25 * hash(k + 11))] : [])];
    const soft = [undefined, undefined, 11][depth], a1 = [0.55, 0.96, 0.6][depth];
    if (depth === 1) P.fill(q.map(([px, py]) => [px - r * 0.14, py + r * 0.2, 1]), { col: "#03141c", ink: "#01090c", inkW: 1.8, wob: 0 });
    P.fill(q, { col: depth ? "#b4f0ea" : "#4aa8a8", col2: depth ? "#0b414e" : "#0c3a44", grad: [x + r * 0.5, y - r * 0.5, x - r * 0.3, y + r * 0.3], hard: depth === 2 ? 0.3 : 0.8, a1, soft, wob: 0 });
    P.line([q[0], q[1], q[2]], [0.3, [1, 2.6, 7][depth], 0.3], [[0.5, 0.95, 0.95], [1.2, 1.7, 1.65], [0.45, 0.95, 0.95]][depth], { wob: 0, soft: depth === 2 ? 5 : undefined, a1: depth === 2 ? 0.6 : 1 });
    if (depth === 1) P.line([at(-0.7, 0.04), at(0.5, -0.16)], [0, r * 0.12, 0], "#eafffc", { a1: 0.7, wob: 0 });
  });
}

// ---- the two full-length pictures: the same hall under other cameras. uB: window centre on the sheet, hall px per sheet px
const VIEW = WORLD + glsl`
vec2 world(vec2 p) { return vec2(742., 232.) + (p - uB.xy) * uB.z; }`;

export const SHATTER = VIEW + glsl`
const vec2 I = vec2(664., 292.);
const float M = 15., STEP = 6.28318 / 15.;
float ray(float k, float r) { float m = mod(k, M); return -3.14159 + (k + .6 * (hash(vec2(m, 3.3)) - .5)) * STEP + (jag(r / 63. + m * 5., m + 40.) * 20. + jag(r / 17., m + 60.) * 4.) / max(r, 80.); }
float edge(float m, float j) { return (j < 0. ? 0. : 112. * pow(j + 1., .93) * (.72 + .56 * hash(vec2(m * 3.1 + j, j + 5.)))); }
float gone(float m, float j) { m = mod(m, M); return step(hash(vec2(m + .5, j * 7. + 2.)), j >= 1. && j <= 4. ? .3 : .08); }
void main() {
  vec2 p = sheet(), q = p - I; float r = length(q), a = atan(q.y, q.x);
  float k = floor((a + 3.14159) / STEP);
  if (a < ray(k, r)) k--; else if (a >= ray(k + 1., r)) k++;
  float sec = mod(k, M), mid = (ray(k, 320.) + ray(k + 1., 320.)) * .5;
  vec2 dr = vec2(cos(mid), sin(mid)), tg = vec2(-sin(a), cos(a));
  float s = dot(q, dr) + jag(dot(q, vec2(-dr.y, dr.x)) / 27., sec) * 11.;
  float j = 0.;
  for (int i = 0; i < 6; i++) if (s > edge(sec, j)) j++;
  float din = j > 0. ? s - edge(sec, j - 1.) : 1e4, dout = edge(sec, j) - s;
  float d0 = r * (a - ray(k, r)), d1 = r * (ray(k + 1., r) - a);
  float d = d0; vec2 n = -tg; float nb = gone(sec - 1., j);
  if (d1 < d) { d = d1; n = tg; nb = gone(sec + 1., j); }
  if (din < d) { d = din; n = -dr; nb = gone(sec, j - 1.); }
  if (dout < d) { d = dout; n = dr; nb = gone(sec, j + 1.); }
  vec2 id = vec2(sec, j);
  float near = smoothstep(560., 120., r), lit = dot(n, vec2(.55, -.83));
  vec3 col;
  if (gone(sec, j) > .5) {
    col = vec3(.001, .004, .008) + vec3(.003, .022, .032) * smoothstep(.5, .85, fbm(p * vec2(.014, .004)));
    vec2 cell = floor(p / 27.), h = hash2(cell);
    col += vec3(.2, .6, .62) * smoothstep(1.5, .3, length(p - (cell + .2 + .6 * h) * 27.)) * step(.9, hash(cell + 3.)) * .5;
    if (nb < .5) {
      float thick = 5. + 7. * hash(id + 6.);
      if (d < thick) col = mix(vec3(.003, .045, .062), vec3(.05, .33, .38), step(.05, lit) * (.55 + .45 * d / thick));
      col = mix(col, vec3(.5, .96, .95), smoothstep(1.9, .8, d) * step(-.25, lit));
      col = mix(col, vec3(.0, .012, .018), smoothstep(1.6, .6, abs(d - thick)));
    }
  } else {
    vec2 off = dr * (hash(id + 4.) - .35) * mix(8., 36., near) + vec2(0., (hash(id + 9.) - .5) * 16.);
    float th = (hash(id + 8.) - .5) * mix(.03, .17, near);
    vec2 pc = I + dr * (edge(sec, j - 1.) + edge(sec, j)) * .5;
    vec2 sp = pc + mat2(cos(th), sin(th), -sin(th), cos(th)) * (p - pc) - off;
    col = hall(world(sp)) * (.62 + .85 * hash(id + 2.));
    float g = clamp(dot(p - pc, vec2(-.6, -.8)) / 110. + .45, 0., 1.);
    col += vec3(.012, .075, .085) * step(.62, hash(id + 3.)) * step(.5, g + .25 * (hash(id) - .5));
    float w = .6 + 1.5 * hash(id + 12.) * near, far = .35 + .65 * smoothstep(800., 150., r);
    col *= 1. - .55 * smoothstep(4.6, 2., abs(d - w - 2.8)) * far;
    col = mix(col, vec3(.2, .56, .6), smoothstep(w + .7, w - .7, d) * far * (.35 + .65 * smoothstep(-.2, .5, lit)));
  }
  col *= .9 - .34 * smoothstep(220., 640., abs(q.x));
  col += vec3(.014, .105, .125) * exp(-length(q * vec2(1.25, .55)) / 150.);
  col *= .93 + .14 * fbm(p * vec2(.5, .2));
  o = vec4(col, 1);
}`;

export const CALM = VIEW + glsl`
void main() {
  vec2 p = sheet(); float yf = uB.y + (598. - 232.) / uB.z;
  vec3 col = hall(world(p));
  if (p.y > yf) {
    float d = p.y - yf;
    vec2 m = vec2(p.x + (fbm(vec2(p.x * .012, p.y * .2)) - .5) * (5. + d * .22), yf - d * 1.7);
    vec3 refl = hall(world(m)) * .75 * exp(-d / 150.);
    col = vec3(.002, .009, .013) + refl * (.5 + .5 * step(.45, noise(vec2(p.x * .005, p.y * .42))));
    col += vec3(.02, .16, .17) * smoothstep(2.2, .4, d);
    col += vec3(.012, .09, .1) * exp(-abs(p.x - uB.x) / 260.) * smoothstep(.6, .9, fbm(vec2(p.x * .006, p.y * .16))) * smoothstep(0., 30., d);
  }
  col *= .93 + .14 * fbm(p * vec2(.5, .2));
  o = vec4(col, 1);
}`;

function piece(P, x, y, r, th, k, o = {}) {
  const at = (u, v) => [x + r * (u * Math.cos(th) - v * Math.sin(th)), y + r * (u * Math.sin(th) + v * Math.cos(th)), 1];
  const q = [at(-1.45, 0.12 * hash(k)), at(-0.25 + 0.55 * hash(k + 1), -0.4 - 0.22 * hash(k + 2)), at(1.45, -0.1 + 0.2 * hash(k + 3)), at(-0.3 + 0.6 * hash(k + 4), 0.3 + 0.3 * hash(k + 5))];
  const t = Math.max(2, r * 0.065), soft = o.soft, a1 = o.a1 ?? 1;
  if (!soft) P.fill(q.map(([px, py]) => [px - t * 0.7, py + t, 1]), { col: "#06303c", ink: "#010a0e", inkW: 1.8, wob: 0 });
  P.fill(q, { col: "#2c8c94", col2: "#06222e", grad: [x + r * 0.55, y - r * 0.6, x - r * 0.35, y + r * 0.35], hard: soft ? 0.3 : 0.86, a1, soft, ink: soft ? undefined : "#021016", inkW: soft ? 0 : 1.8, wob: 0 });
  if (!soft) {
    const arc = (rad, w, col) => P.line([0, 1, 2, 3].map((i) => at(-1.2 + rad * Math.cos(1.9 - i * 0.5), 1.35 - rad * Math.sin(1.9 - i * 0.5))), [w, w, w], col, { clip: q, wob: 0 });
    arc(1.75, Math.max(1.4, r * 0.09), "#02141c"); arc(1.45, Math.max(1, r * 0.04), "#02141c"); arc(1.9, Math.max(0.8, r * 0.025), "#7ad8d4");
    P.line([at(-0.6, 0.1), at(0.45, -0.3)], [0, r * 0.1, 0], "#e4fffb", { a1: 0.55, clip: q, wob: 0 });
  }
  P.line([q[0], q[1], q[2]], [0.4, soft ? 6 : Math.max(1.4, r * 0.05), 0.4], [0.8, 1.5, 1.45], { wob: 0, soft: soft ? 4 : undefined, a1 });
}
const BEHIND = [[318, 132, 52, -0.5], [246, 352, 70, 1.05], [1002, 112, 58, 0.45], [1092, 292, 76, -1.15], [952, 512, 27, 0.2], [368, 548, 30, -1.3], [868, 58, 20, 1.2], [152, 208, 19, 0.3], [430, 78, 15, -1], [1188, 188, 22, 1.5], [256, 624, 16, 0.6], [1054, 626, 20, -0.4], [440, 330, 12, 1.1], [904, 286, 14, -0.2]];
const FRONT = [[108, 640, 122, 0.5], [1214, 640, 92, -0.7], [1238, 48, 70, 0.9], [44, 62, 46, -0.3]];
// front: how many of the near ones, out of focus
export function flying(P, front = 0) {
  if (front) return FRONT.slice(0, front).forEach(([x, y, r, th], i) => piece(P, x, y, r, th, i + 60, { soft: 8, a1: 0.62 }));
  BEHIND.forEach(([x, y, r, th], i) => piece(P, x, y, r, th, i + 20));
  for (let i = 0; i < 70; i++) { // splinters
    const a = hash(i + 5) * 6.283, d = 150 + 520 * hash(i + 9), x = 664 + d * Math.cos(a) * 1.25, y = 292 + d * Math.sin(a) * 0.85, s = 2 + 7 * hash(i + 13) ** 2, th = a + 3 * hash(i + 21);
    P.fill([[x + s * 1.8 * Math.cos(th), y + s * 1.8 * Math.sin(th), 1], [x + s * Math.cos(th + 2.3), y + s * Math.sin(th + 2.3), 1], [x + s * 0.7 * Math.cos(th + 4.2), y + s * 0.7 * Math.sin(th + 4.2), 1]], { col: i % 4 ? "#3f9a9e" : "#c8f6f0", a1: 0.85, wob: 0 });
  }
}

// ---- what he sits on: two low steps and a severe high-backed chair ------------------------------------------------------------------
const WOOD = { face: "#07151b", top: "#123139", edge: "#3f9a96", ink: "#01060a" };
const slab = (P, q, col, o = {}) => P.fill(q.map(([x, y]) => [x, y, 1]), { col, ink: WOOD.ink, inkW: 2.2, wob: 0.3, tex: 0.25, ...o });
export function dais(P) {
  for (const [x0, x1, y, h, in_] of [[316, 1012, 664, 30, 24], [372, 952, 636, 28, 22]]) {
    slab(P, [[x0 + in_, y - 14], [x1 - in_, y - 14], [x1, y], [x0, y]], WOOD.top, { col2: WOOD.face, grad: [800, y - 14, 420, y] });
    slab(P, [[x0, y], [x1, y], [x1, y + h], [x0, y + h]], WOOD.face, { col2: "#02090d", grad: [664, y, 664, y + h] });
    P.line([[x0, y + 1], [x1, y + 1]], [1.6, 2.4, 1.6], WOOD.edge);
    P.line([[x0 + 30, y + h - 7], [x1 - 30, y + h - 7]], [1.2, 1.2], "#1f5b63");
  }
  [[402, 684, 13], [462, 700, 7], [884, 690, 16], [948, 704, 8], [284, 706, 10], [1052, 682, 12], [348, 652, 6], [930, 650, 7], [1130, 708, 9], [216, 672, 7]].forEach(([x, y, r], i) => {
    const q = [[x - r, y, 1], [x - r * 0.1, y - r * (0.5 + 0.3 * hash(i)), 1], [x + r * 1.2, y + 1, 1], [x + r * 0.2, y + r * 0.35, 1]];
    P.fill(q, { col: "#8fe0dc", col2: "#0a3a46", grad: [x + r * 0.4, y - r * 0.5, x - r * 0.4, y + r * 0.2], hard: 0.8, ink: "#01090c", inkW: 1.4, wob: 0 });
  });
}
export function chair(P) {
  P.fill([[520, 500], [540, 200], [664, 90], [800, 200], [820, 500]], { col: [0.025, 0.27, 0.28], add: 1, soft: 120, a1: 0.9, wob: 0 });
  slab(P, [[560, 168], [794, 164], [802, 478], [554, 478]], WOOD.face, { col2: "#030b10", grad: [760, 190, 620, 460] });
  slab(P, [[584, 192], [772, 189], [778, 460], [578, 460]], "#050f14");
  // carved tracery: a pointed arch on two lancets, a dial for a rose between them
  slab(P, [[604, 454], [606, 250], [676, 196], [748, 248], [752, 454]], "#0a2128", { col2: "#030b10", grad: [740, 230, 620, 440] });
  const carve = (q, w = 4) => { P.line(q.map(([x, y, c]) => [x + 2, y + 2, c]), [w * 1.3, w * 1.3], WOOD.ink, { wob: 0.2 }); P.line(q, [w, w], "#2a7077", { wob: 0.2 }); };
  carve([[612, 452], [612, 262], [622, 236], [676, 208, 1], [730, 236], [742, 262], [744, 452]], 5);
  for (const x of [618, 682]) {
    carve([[x, 448], [x, 340], [x + 8, 316], [x + 29, 296, 1], [x + 50, 316], [x + 58, 340], [x + 58, 448]]);
    carve([[x + 8, 346], [x + 18, 332], [x + 29, 338, 1], [x + 40, 332], [x + 50, 346]], 2.6);
    carve([[x + 29, 340], [x + 29, 446]], 2.4);
  }
  const rose = (r, n = 24) => Array.from({ length: n + 1 }, (_, i) => [676 + r * Math.cos((i / n) * 6.283), 262 + r * Math.sin((i / n) * 6.283)]);
  carve(rose(34), 4.4);
  carve(rose(12, 16), 3);
  for (let i = 0; i < 8; i++) carve([[676 + 12 * Math.cos(i * 0.785), 262 + 12 * Math.sin(i * 0.785)], [676 + 34 * Math.cos(i * 0.785), 262 + 34 * Math.sin(i * 0.785)]], 2.4);
  carve([[640, 240], [630, 222], [648, 216]], 2.6);
  carve([[712, 240], [722, 222], [704, 216]], 2.6);
  // the back stands off the window: its outline catches the light
  P.line([[554, 478, 1], [560, 168, 1], [676, 162, 1], [794, 164, 1], [802, 478, 1]], [1.4, 3.4, 3, 3.4, 1.4], [0.3, 0.85, 0.82], { wob: 0 });
  for (const [x, lit] of [[524, false], [800, true]]) {
    slab(P, [[x, 138], [x + 34, 138], [x + 34, 640], [x, 640]], lit ? WOOD.top : WOOD.face);
    slab(P, [[x + 9, 166], [x + 25, 166], [x + 25, 388], [x + 9, 388]], "#050f14");
    slab(P, [[x - 5, 126], [x + 39, 126], [x + 39, 144], [x - 5, 144]], WOOD.top);
    slab(P, [[x + 1, 126], [x + 17, 72], [x + 33, 126]], lit ? "#1f5b63" : WOOD.top);
    P.line([[x + 17, 78], [x + 30, 122]], [1.6, 1.6], lit ? [0.45, 1.0, 0.95] : WOOD.edge);
    P.line([[x + (lit ? 30 : 4), 150], [x + (lit ? 30 : 4), 630]], [1.6, 3, 1.6], lit ? [0.45, 1.0, 0.95] : [0.25, 0.7, 0.68]);
  }
  P.line([[564, 170], [794, 166]], [1.4, 2.6, 1.4], WOOD.edge);
  for (const x of [470, 852]) slab(P, [[x, 500], [x + 24, 500], [x + 20, 640], [x + 4, 640]], WOOD.face);
  slab(P, [[486, 462], [858, 458], [878, 488], [464, 492]], WOOD.top, { col2: WOOD.face, grad: [820, 460, 520, 490] });
  slab(P, [[464, 492], [878, 488], [874, 522], [468, 526]], WOOD.face, { col2: "#02090d", grad: [664, 492, 664, 526] });
  P.line([[464, 493], [878, 489]], [1.6, 2.8, 1.6], WOOD.edge);
  for (const [x0, x1, px] of [[448, 560, 458], [790, 900, 864]]) {
    slab(P, [[px, 418], [px + 20, 418], [px + 20, 494], [px, 494]], WOOD.face);
    slab(P, [[x0 + 8, 400], [x1 - 6, 398], [x1, 416], [x0, 420]], WOOD.top, { col2: "#1f5b63", grad: [x0, 420, x1, 398] });
    slab(P, [[x0, 420], [x1, 416], [x1 - 2, 430], [x0 + 2, 434]], WOOD.face);
    P.line([[x0, 420], [x1, 416]], [1.4, 2.4, 1.4], WOOD.edge);
  }
}

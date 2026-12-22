// The fall of the board, as real things: the gold king, an ivory army and an ebony army of pieces tall as houses toppling like
// dominoes toward the examiner, a black knight that goes over the lens, and the colossal king he stops between the jaws of his calliper.
// y up, metres, the run goes +z. The camera looks +z, so +x is the left of the screen.
import { glsl } from "../gl.js";

export const Z0 = 5.5, S = 4.8, NP = 5;
export const SEAL = [0, 0, 52], SEAL_M = 8.6;
export const LAND = 12.375; // the great king stops

const fract = (x) => x - Math.floor(x);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ROW_X = 6.6;
export const rowZ = (j, s) => Z0 + S * j + (s > 0 ? 2.2 : 0) + 0.8 * Math.sin(j * 2.4 + s);
export const heightOf = (j, s) => 6.4 + fract(j * 0.618 + (s > 0 ? 0.37 : 0)) * 1.9;
export const fallDir = (s, j) => { const lean = j < NP - 1 ? 0.22 : -0.3, k = Math.hypot(1, lean); return [(-s * lean) / k, 1 / k]; };
export const tiltOf = (d) => (d <= 0 ? 0 : 1.24 * Math.min(1, d / 11) ** 1.35);
export const GOLD_KING = { base: [-4.4, 0, 0], dir: [-0.68, 0.733], H: 8.4 };

// the great king: its underside rests on CONTACT when it has tipped to STOP
export const CONTACT = [-5, 9.9, 55];
export const GREAT_H = 21;
const DIR = [-1, -0.05];
// (the piece turns about the edge of its foot, PIV out from its middle)
const PIV = 0.28 * GREAT_H, HEAD = 0.82 * GREAT_H, RIM = 0.2 * GREAT_H;
const REST = (() => { let a = 0.1, b = 1.45; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (HEAD * Math.cos(m) + (PIV - RIM) * Math.sin(m) > CONTACT[1]) a = m; else b = m; } return a; })();
const REACH = PIV + (RIM - PIV) * Math.cos(REST) + HEAD * Math.sin(REST);
export const GREAT = [CONTACT[0] - DIR[0] * REACH, CONTACT[2] - DIR[1] * REACH, DIR[0], DIR[1]]; // base x, base z, the way it falls
// a point h up its axis at tilt th
export const greatAt = (h, th) => { const u = PIV * (1 - Math.cos(th)) + h * Math.sin(th); return [GREAT[0] + GREAT[2] * u, PIV * Math.sin(th) + h * Math.cos(th), GREAT[1] + GREAT[3] * u]; };

// monotone cubic through [t, value] keys: it never overshoots and never stalls between them
function spline(keys, t) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const slope = (i) => (keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]);
  const m = (i) => { if (i === 0) return slope(0); if (i === n - 1) return slope(n - 2) * 0.3; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (t > keys[i + 1][0]) i++;
  const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m(i + 1);
}

// how far down the hall the fall has run
const WAVE = [[10.76, 2], [11.0, 9], [11.2, 17], [11.45, 25], [11.7, 34], [11.95, 43], [12.3, 56]];
export const wave = (t) => spline(WAVE, t);
export const reached = (z) => { let a = 10.7, b = 12.5; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; if (wave(m) < z) a = m; else b = m; } return a; };

export const goldTilt = (t) => 1.36 * clamp((t - 10.6) / 0.42) ** 1.9;
export const knightTilt = (t) => 0.98 * clamp((t - 11.0) / 0.6) ** 1.3;
// it comes down faster and faster and stops dead: one shiver, no bounce through the mark
export const greatTilt = (t) => { const a = t - LAND; return a < 0 ? REST * clamp((t - 11.7) / (LAND - 11.7)) ** 1.4 : REST - 0.035 * Math.abs(Math.sin(a * 24)) * Math.exp(-a * 11); };

//             t,    eye x, y, z,          looking at x, y, z,   fov, roll
const CAMERA = [
  [10.625, -0.7, 0.5, -8.6, -2.6, 4.6, 4, 52, 0.02],
  [10.83, 0.9, 0.75, -6.2, -1.2, 4.3, 14, 55, -0.09],
  [11.04, 1.7, 1.9, -0.8, -0.8, 4.0, 24, 62, -0.13],
  [11.28, 0.4, 3.0, 6.5, 0.0, 4.0, 34, 70, 0.07],
  [11.52, -1.8, 1.6, 14.0, 1.4, 5.8, 30, 72, 0.15],
  [11.74, -1.4, 1.2, 24.0, -0.2, 5.8, 46, 66, -0.11],
  [11.96, 0.1, 4.6, 31.0, -0.3, 3.4, 52, 60, 0.08],
  [12.14, 0.9, 2.3, 33.4, -0.8, 5.2, 52, 58, 0.01],
  [12.375, 0.5, 1.1, 34.6, -0.9, 7.25, 52, 57, -0.06],
  [12.7, 0.2, 1.15, 35.9, -0.9, 6.95, 52, 55, -0.03],
];
const CH = Array.from({ length: 8 }, (_, c) => CAMERA.map((k) => [k[0], k[c + 1]]));
export const CARD_VIEW = { eye: [0.5, 1.1, 34.6], to: [-0.9, 8.2, 52], fov: 61, roll: -0.06 };
export const view = (t) => { const [a, b, c, d, e, f, fov, roll] = CH.map((k) => spline(k, t)); return { eye: [a, b, c], to: [d, e, f], fov, roll }; };

// uA: the fall's front (z), the gold king's tilt, the great king's, the knight's. uB: card (0, 1 ivory, 2 oxblood), shock radius,
// the card's centre on the sheet. uC: a light where things strike (xyz, strength). uD: the great king's base x, z and the way it falls
export const HALL = glsl`
#define STEPS 200
const float Z0 = 5.5, S = 4.8, NP = 5., WALL = 30., END = 104., SZ = 52.;
const vec3 KEY = vec3(.853, .421, -.311), RIMD = vec3(-.36, .34, .87), FILL = vec3(-.62, .2, -.76);
bool gShadow = false;

float box2(vec2 q, vec2 c, vec2 b) { vec2 d = abs(q - c) - b + .016; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .016; }
float stem(vec2 q, float y0, float y1, float r0, float r1) { float h = clamp((q.y - y0) / (y1 - y0), 0., 1.); return max((q.x - mix(r0, r1, h * (2. - h))) * .75, abs(q.y - (y0 + y1) * .5) - (y1 - y0) * .5); }
float horse(vec2 p) {
  const vec2 v[17] = vec2[17](vec2(-.2,.12), vec2(.2,.12), vec2(.25,.34), vec2(.27,.55), vec2(.22,.74), vec2(.13,.89), vec2(.07,.93), vec2(.05,1.07), vec2(-.04,.95), vec2(-.15,.89), vec2(-.29,.75), vec2(-.42,.62), vec2(-.39,.51), vec2(-.3,.49), vec2(-.18,.57), vec2(-.05,.56), vec2(-.2,.31));
  float d = dot(p - v[0], p - v[0]), s = 1.;
  for (int i = 0, j = 16; i < 17; j = i, i++) {
    vec2 e = v[j] - v[i], w = p - v[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  return s * sqrt(d);
}
// a turned piece of height 1 standing on the origin: 1 bishop, 2 knight, 3 rook, 4 queen, 5 king, 0 pawn. Truly round
float shape(vec3 p, float kind) {
  float r = length(p.xz), a = atan(p.z, p.x);
  vec2 q = vec2(r, p.y);
  float d = min(box2(q, vec2(0, .04), vec2(.29, .04)), box2(q, vec2(0, .112), vec2(.215, .032)));
  if (kind < .5) {
    d = min(d, stem(q, .13, .5, .19, .085));
    d = min(d, box2(q, vec2(0, .52), vec2(.215, .03)));
    d = min(d, length(q - vec2(0, .725)) - .185);
  } else if (kind < 1.5) {
    d = min(d, stem(q, .13, .52, .19, .075));
    d = min(d, box2(q, vec2(0, .54), vec2(.21, .028)));
    float m = min(length(vec2(q.x, (q.y - .745) * .8)) - .175, length(q - vec2(0, .985)) - .058);
    d = min(d, max(m, -(abs((p.y - .8) - p.x * .9) - .028)));
  } else if (kind < 2.5) {
    float th = .12 - .045 * smoothstep(.55, 1., p.y);
    vec2 w = vec2(horse(p.xy), abs(p.z) - th) + .03;
    float h = min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .034;
    h = max(h, .04 - length(vec3(p.x + .15, p.y - .77, abs(p.z) - th - .01)));
    d = min(d, h);
  } else if (kind < 3.5) {
    d = min(d, stem(q, .13, .68, .24, .17));
    d = min(d, box2(q, vec2(0, .69), vec2(.27, .03)));
    float top = max(box2(q, vec2(0, .825), vec2(.285, .12)), -box2(q, vec2(0, .945), vec2(.185, .1)));
    d = min(d, max(top, -max(.855 - p.y, (abs(fract(a * .9549) - .5) - .19) * r * .8)));
  } else if (kind < 4.5) {
    d = min(d, stem(q, .13, .62, .2, .085));
    d = min(d, box2(q, vec2(0, .64), vec2(.2, .027)));
    float c = stem(q, .66, .94, .095, .27);
    c = max(c, -max((.82 + .18 * min(1., r * 4.)) - .08 - p.y, (abs(fract(a * 1.2732) - .5) - .2) * r * .8));
    d = min(d, c);
    d = min(d, length(q - vec2(0, .93)) - .08);
    d = min(d, length(q - vec2(0, 1.03)) - .04);
  } else {
    d = min(d, stem(q, .13, .58, .2, .095));
    d = min(d, box2(q, vec2(0, .6), vec2(.215, .027)));
    d = min(d, box2(q, vec2(0, .655), vec2(.13, .022)));
    d = min(d, stem(q, .67, .84, .095, .2));
    d = min(d, box2(q, vec2(0, .84), vec2(.21, .022)));
    d = min(d, stem(q, .85, .92, .14, .055));
    d = min(d, min(box(p - vec3(0, 1.01, 0), vec3(.042, .12, .042), .014), box(p - vec3(0, 1.03, 0), vec3(.13, .04, .042), .014)));
  }
  return d;
}
// w: from the middle of its base. It tips toward dir by th about the edge of its foot. loc: the point in its own frame
float fallen(vec3 w, vec2 dir, float th, float H, float kind, out vec3 loc) {
  float u = dot(w.xz, dir), v = dot(w.xz, vec2(-dir.y, dir.x)), piv = .28 * H, c = cos(th), s = sin(th);
  loc = vec3(v, (u - piv) * s + w.y * c, piv + (u - piv) * c - w.y * s) / H;
  float bound = max(length(loc.xz) - .45, max(loc.y - 1.18, -loc.y - .02));
  return bound > .07 ? bound * H : shape(loc, kind) * H;
}
float tiltOf(float d) { return d <= 0. ? 0. : 1.24 * pow(min(1., d / 11.), 1.35); }
// materials: 1 ivory, 2 ebony, 3 gold, 4 floor, 5 side wall, 6 end wall, 7 the great king, 8 the far ranks
void put(inout vec2 r, inout vec4 id, float d, float m, vec3 loc, float kind) { if (d < r.x) { r = vec2(d, m); id = vec4(loc, kind); } }
vec2 scene(vec3 p, out vec4 id) {
  vec2 r = vec2(1e5, 0); id = vec4(0); vec3 l;
  if (!gShadow) {
    r = vec2(p.y * 1.25, 4.);
    float side = max(WALL - abs(p.x), p.y - 30.); if (side < r.x) r = vec2(side, 5.);
    float end_ = max(END - p.z, p.y - 44.); if (end_ < r.x) r = vec2(end_, 6.);
  }
  const float KR[7] = float[7](3., 1., 4., 3., 1., 4., 3.), KL[7] = float[7](1., 3., 5., 4., 3., 1., 5.);
  float zEnd = Z0 + S * (NP - 1.);
  for (float s = -1.; s <= 1.; s += 2.) {
    float dx = abs(p.x - s * 6.6);
    float out_ = max(dx - 7., max(p.y - 10., max(Z0 - 4. - p.z, p.z - zEnd - 12.)));
    if (out_ > .5) { r.x = min(r.x, out_); continue; }
    float off = s > 0. ? 2.2 : 0., i = floor((p.z - Z0 - off) / S + .5);
    for (float k = -2.; k <= 1.; k++) {
      float j = clamp(i + k, 0., NP - 1.), z = Z0 + S * j + off + .8 * sin(j * 2.4 + s);
      float kind = s < 0. ? KR[int(j)] : KL[int(j)], H = 6.4 + fract(j * .618 + (s > 0. ? .37 : 0.)) * 1.9;
      float d = fallen(p - vec3(s * 6.6, 0, z), normalize(vec2(j < NP - 1. ? -s * .22 : s * .3, 1.)), tiltOf(uA.x - z), H, kind, l);
      put(r, id, d, s < 0. ? 1. : 2., l, kind);
    }
    r.x = min(r.x, 4.);
  }
  { float d = fallen(p - vec3(-4.4, 0, 0), vec2(-.68, .733), uA.y, 8.4, 5., l); put(r, id, d, 3., l, 5.); }
  { float d = fallen(p - vec3(uD.x, 0, uD.y), uD.zw, uA.z, 21., 5., l); put(r, id, d, 7., l, 5.); }
  { // the knight: its profile faces the lens, and it goes over toward the right of the screen
    vec3 q = p - vec3(9, 0, 25); float H = 11., u = -q.x, piv = .28 * H, c = cos(uA.w), s = sin(uA.w);
    float y = (u - piv) * s + q.y * c, w = piv + (u - piv) * c - q.y * s;
    l = vec3(-w, y, q.z) / H;
    float bound = max(length(l.xz) - .46, max(l.y - 1.14, -l.y - .02));
    put(r, id, bound > .07 ? bound * H : shape(l, 2.) * H, 1., l, 2.);
  }
  // the far ranks, standing, both sides, to the end of the hall
  float ax = abs(p.x), dx = abs(ax - 18.);
  float out_ = max(dx - 3., p.y - 6.5);
  if (out_ > .5) r.x = min(r.x, out_);
  else {
    float i = floor(p.z / 7. + .5);
    for (float k = -1.; k <= 0.; k++) {
      float j = i + k, z = 7. * j; if (z < -30. || z > 95. || (p.x > 0. && (abs(z - 25.) < 8. || abs(z - uD.y) < 11.))) continue;
      float kind = mod(j, 3.) < .5 ? 1. : mod(j, 3.) < 1.5 ? 0. : 3.;
      put(r, id, fallen(p - vec3(sign(p.x) * 18., 0, z), vec2(0, 1), 0., 5.2, kind, l), 8., l, kind);
    }
    r.x = min(r.x, 3.);
  }
  return r;
}
float map(vec3 p) { vec4 id; return scene(p, id).x; }

float window(float z, float y) { float c = mod(z + 5.5, 11.) - 5.5; return step(abs(c), 3.1) * step(3.5, y) * (y < 19. ? 1. : step(length(vec2(c, y - 19.)), 3.1)); }
float hatch(float a, float w) { return step(w, fract((gl_FragCoord.x * cos(a) + gl_FragCoord.y * sin(a)) / 11. + .4 * noise(gl_FragCoord.xy * .03))); }
// the card's field and its wedges, about uB.zw on the sheet
vec3 field() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uB.zw;
  float a = atan(s.y, s.x) * 3.3, ray = step(abs(fract(a + noise(vec2(floor(a) * 7., uB.x))) - .5), .09 + .1 * hash(vec2(floor(a), uB.x))) * step(250. + 170. * hash(vec2(floor(a), 3.)), length(s));
  return uB.x < 1.5 ? mix(vec3(.985, .937, .824), vec3(.478, .078, .133), ray) : mix(vec3(.353, .059, .102), vec3(.985, .937, .824), ray);
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec4 id; vec2 r = scene(p, id); float m = r.y;
  if (uB.x > .5) {
    vec3 black = vec3(.047, .008, .028), ivory = vec3(.985, .937, .824);
    if (m > 6.5 && m < 7.5) return uB.x < 1.5 ? vec4(black, 0) : vec4(ivory, 1);
    if (m > 3.5 && m < 4.5) { vec2 g = floor((p.xz + vec2(2.4, 1.)) / 4.8); return vec4(mod(g.x + g.y, 2.) < .5 && length(p.xz - vec2(0, SZ)) < 26. ? (uB.x < 1.5 ? black : ivory) : field(), 0); }
    return vec4(field(), 0);
  }
  float camd = length(p - uEye);
  vec3 c; float ink = 0.;
  if (m > 4.5 && m < 5.5) { // the side wall: tall arched windows, the sunset in them
    float z = mod(p.z + 5.5, 11.) - 5.5;
    if (window(p.z, p.y) > .5) {
      c = mix(vec3(1.02, .5, .14), vec3(.62, .1, .16), smoothstep(5., 21., p.y + 3. * noise(vec2(p.z * .2, p.y * .2))));
      float bar = step(abs(z), .17) + step(abs(p.y - 9.), .15) + step(abs(p.y - 14.), .15) + step(abs(p.y - 19.), .2) + step(abs(abs(z) - 1.55), .09);
      c = mix(c, vec3(.1, .025, .11), min(1., bar));
    } else {
      c = vec3(.075, .02, .1);
      c = mix(c, vec3(.17, .05, .15), step(3.3, abs(z)) * step(abs(z), 3.9) * step(3., p.y) * step(p.y, 23.));
      c = mix(c, vec3(.04, .01, .065), step(4.7, abs(z)));
      c = mix(c, vec3(.55, .2, .1), step(abs(p.y - 25.), .35) + step(abs(p.y - 2.6), .25));
      c *= .85 + .3 * noise(vec2(p.z * .7, p.y * 2.2));
    }
  } else if (m > 5.5 && m < 6.5) { // the far end: one great window, the measured sun in it
    float y = p.y, x = p.x;
    bool in_ = y < 26. ? abs(x) < 26. : length(vec2(x, y - 26.)) < 26.;
    if (in_) {
      vec2 s = vec2(x, y - 17.); float R = length(s), a = atan(s.y, s.x);
      c = R < 14. ? vec3(1.3, .78, .28) : R < 23. ? vec3(1.08, .46, .11) : vec3(.74, .17, .12);
      c = mix(c, vec3(.38, .06, .17), smoothstep(32., 40., y));
      float cl = fbm9(vec2(x * .035 + uT * .1, y * .22));
      c = mix(c, vec3(.62, .13, .12), smoothstep(.55, .57, cl) * smoothstep(6., 16., y) * step(9., R));
      c = mix(c, c + vec3(.35, .24, .08), step(abs(fract(a * 3.8197 + uT * .12) - .5), .13) * step(8.5, R) * step(R, 30.));
      c = mix(c, vec3(1.75, 1.45, .85), step(R, 7.));
      for (int k = 0; k < 3; k++) {
        float q = 9. + float(k) * 6., spin = uT * (k == 1 ? -.3 : .22), tick = fract((a + spin) * (7.6 + 3.8 * float(k))) - .5;
        c = mix(c, vec3(1.9, 1.3, .5), step(abs(R - q), .2) + step(abs(tick), .09) * step(q, R) * step(R, q + 1.1));
      }
      float bar = step(abs(abs(x) - 9.), .32) + step(abs(abs(x) - 18.), .32) + step(abs(y - 26.), .32) + step(abs(length(vec2(x, y - 26.)) - 25.4), .7);
      c = mix(c, vec3(.2, .035, .1), min(1., bar));
    } else {
      c = vec3(.1, .025, .12);
      c = mix(c, vec3(.55, .13, .14), window(x, y * 1.05) * step(30., abs(x)));
      c = mix(c, vec3(.95, .45, .13), step(abs(y - 33.), .4));
    }
  } else if (m > 3.5 && m < 4.5) { // the floor: chequered, violet in shade, gold where the low sun lies across it
    vec2 g = floor((p.xz + vec2(2.4, 1.)) / 4.8); float ck = mod(g.x + g.y, 2.);
    float s = (WALL - p.x) / KEY.x; vec3 h = p + KEY * s;
    float sun = window(h.z, h.y);
    gShadow = true; float sh = camd < 70. ? shadow(p + vec3(0, .06, 0), KEY, 24.) : 1.; float near_ = camd < 70. ? map(p + vec3(0, .75, 0)) : 9.; gShadow = false;
    c = ck > .5 ? vec3(.4, .15, .2) : vec3(.075, .025, .15);
    c = mix(c, ck > .5 ? vec3(.93, .53, .23) : vec3(.27, .075, .17), sun * sh);
    // the sun's road down the middle of the floor, in two flat strengths
    float road = abs(p.x + .9 * noise(vec2(p.z * .9, p.x * .2)) - .45) / (2.2 + .05 * max(p.z, 0.)), streak = noise(vec2(p.x * 2.1, p.z * .13));
    c += (ck > .5 ? vec3(.46, .25, .08) : vec3(.2, .07, .06)) * step(road, 1.) * (.6 + .4 * step(.45, streak));
    c += vec3(.22, .11, .03) * step(road, .42) * step(.5, streak);
    c = mix(c, c * vec3(.42, .3, .66), 1. - sh);
    c *= near_ < .55 ? .42 : near_ < 1.1 ? .68 : 1.;
    vec2 f = abs(fract((p.xz + vec2(2.4, 1.)) / 4.8) - .5) * 4.8;
    c = mix(c, vec3(1., .62, .25), step(2.4 - .04 - camd * .0004, max(f.x, f.y)) * .7 * (1. - smoothstep(30., 90., camd)));
    c *= .88 + .24 * fbm(p.xz * vec2(1.7, .5));
    // the examiner stands on a dial of light
    vec2 o = p.xz - vec2(0, SZ); float pool = length(o) / 5.6;
    c = mix(c, c * 1.3 + vec3(.6, .36, .1), step(pool, 1.) * .8);
    float tick = step(abs(fract(atan(o.y, o.x) * 7.639 + uT * .6) - .5), .08) * step(1.08, pool) * step(pool, 1.24);
    c = mix(c, vec3(1.7, 1.2, .45), max(tick, step(abs(pool - 1.), .03) + step(abs(pool - 1.28), .02)));
    // the force of the great king, stopped: a ring runs out and the floor breaks in spokes
    if (uB.y > 0.) {
      float R = length(o) + 1.4 * noise(p.xz * .5), ang = atan(o.y, o.x) + .12 * noise(p.xz * .9) + .05 * noise(p.xz * 3.);
      float spoke = step(abs(fract(ang * 1.75) - .5) * R * .57, .24 * max(0., 1. - R / 19.)) * step(5.4, R) * step(R, uB.y) * step(R, 19.);
      c = mix(c, vec3(.03, .008, .05), spoke);
      c = mix(c, vec3(2.4, 1.75, .75), step(abs(R - uB.y), .35 + uB.y * .025) * (1. - smoothstep(20., 34., uB.y)));
    }
  } else {
    float lk = dot(n, KEY), graze = 1. + dot(n, rd), az0 = atan(id.x, id.z);
    float dry = noise(vec2(az0 * 5., id.y * 26.)) - .5, brush = noise(vec2(az0 * 13., id.y * 3.)) - .5 + .6 * dry;
    gShadow = true; float sh = lk > 0. && camd < 70. ? shadow(p + n * .08, KEY, 24.) : 1.; gShadow = false;
    float v = lk + .28 * brush;
    vec3 hi, mid, lo, rim, fill;
    if (m < 1.5) { hi = vec3(1.04, .94, .72); mid = vec3(.9, .6, .42); lo = vec3(.45, .22, .44); rim = vec3(1.35, .85, .34); fill = vec3(.6, .36, .66); }
    else if (m < 2.5) { hi = vec3(.3, .085, .24); mid = vec3(.135, .034, .19); lo = vec3(.05, .013, .1); rim = vec3(1.55, .6, .15); fill = vec3(.2, .11, .42); }
    else if (m < 3.5) { hi = vec3(1.2, .86, .24); mid = vec3(.86, .47, .08); lo = vec3(.42, .13, .13); rim = vec3(1.8, 1.4, .6); fill = vec3(.72, .25, .2); }
    else if (m < 7.5) { hi = vec3(.24, .06, .2); mid = vec3(.1, .022, .155); lo = vec3(.035, .006, .08); rim = vec3(1.8, .72, .14); fill = vec3(.17, .08, .36); }
    else { hi = vec3(.36, .12, .26); mid = vec3(.2, .06, .22); lo = vec3(.12, .035, .17); rim = vec3(.95, .38, .18); fill = mid; }
    c = v > .45 && sh > .5 ? hi : v > -.02 ? mid : lo;
    if (dot(n, FILL) + .3 * brush > .66 && v <= -.02) c = fill;
    c = mix(c, lo * .7, hatch(.85, .6) * step(v, .14) * (1. - smoothstep(22., 55., camd)) * step(m, 7.5) * .75);
    c = mix(c, mix(c, hi, .6), step(.34, brush) * step(-.02, v) * step(v, .45));
    // turned grooves, a brass collar, and a long stroke of light down the stem
    float y = id.y, line = step(abs(y - .075), .006) + step(abs(y - .146), .005) + step(abs(y - .565), .006);
    c = mix(c, lo * .5, min(1., line));
    bool brass = false;
    if (m < 2.5) brass = abs(y - .112) < .013 && id.w != 2.;
    else if (m > 6.5 && m < 7.5) brass = abs(y - .112) < .014 || abs(y - .6) < .012 || abs(y - .84) < .013 || y > .93 || (y > .69 && y < .83 && abs(fract(az0 * 1.2732) - .5) < .055);
    if (brass) c = v > .25 ? vec3(1.4, .92, .3) : v > -.2 ? vec3(.95, .5, .1) : vec3(.5, .18, .06);
    if (m < 7.5 && id.w > 1.5 && id.w < 2.5 && y > .3) { // the knight's mane, eye and mouth, in brush strokes
      vec2 q = vec2(-id.x, y);
            float back = step(.02, id.x - (.07 - .5 * (y - .72) * (y - .72))) * step(.35, y) * step(y, .93);
      c = mix(c, lo, back);
      c = mix(c, hi, back * step(fract((y - id.x * 1.3) * 8. + noise(id.xy * 14.) * .4), .14));
      vec2 e = mat2(.83, -.56, .56, .83) * vec2(id.x + .15, y - .775); // a slanted, angry eye with a heavy brow
      float eye = length(e * vec2(1., 1.9 + 14. * max(0., e.y)));
      if (eye < .085) c = length(e + vec2(.02, .006)) < .024 ? vec3(2.2, 1.6, .5) : vec3(.07, .012, .1);
      if (abs(e.y - .052 - .9 * e.x * e.x) < .018 && abs(e.x) < .12) c = vec3(.07, .012, .1);
      float jaw = abs(length(vec2(id.x + .02, y - .69)) - .15);
      if (jaw < .009 && y < .67 + (id.x + .02) * .5) c = lo * .6;
      vec2 b0 = vec2(-.24, .56), b1 = vec2(-.33, .72), ear = vec2(.04, .9), pq = vec2(id.x, y);
      float band = min(length(pq - b0 - (b1 - b0) * clamp(dot(pq - b0, b1 - b0) / dot(b1 - b0, b1 - b0), 0., 1.)),
                       length(pq - b1 - (ear - b1) * clamp(dot(pq - b1, ear - b1) / dot(ear - b1, ear - b1), 0., 1.)) + .006);
      band = min(band, abs(length(pq - vec2(-.295, .63)) - .001) < .03 ? 0. : 1.);
      if (band < .024) c = band < .014 ? vec3(1.3, .72, .14) : vec3(.12, .02, .1);
      float stroke = step(abs(fract((id.x * 1.6 + y) * 17. + noise(id.xy * 31.)) - .5), .09) * step(length(vec2(id.x - .08, y - .55)), .2) * step(.5, noise(id.xy * 19.));
      c = mix(c, lo, stroke * .7);
      vec2 nose = vec2(id.x + .355, y - .585);
      if (length(nose * vec2(1.6, 1.)) < .034) c = vec3(.07, .012, .1);
      if (abs(y - .535 - (id.x + .3) * .3) < .009 && id.x < -.16) c = vec3(.07, .012, .1);
    }
    float az = atan(dot(n, normalize(cross(vec3(0, 1, 0), rd))), -dot(n, rd));
    bool sole = y < .004 && m < 7.5; // the felt under a piece, shown as it goes over
    if (sole) { float R = length(id.xz), an = atan(id.x, id.z); c = R < .2 ? vec3(.16, .02, .14) : R < .245 ? mid : vec3(.27, .045, .17); c = mix(c, hi * .9, step(abs(R - .11), .007) + step(abs(R - .215), .006)); c = mix(c, vec3(.42, .08, .2), step(abs(R - .16 - .012 * sin(an * 2.)), .008) * step(.2, sin(an + 1.))); if (R > .262) c = lo; }
    if (!sole && y > .15 && y < .56 && abs(az + .52 + .2 * dry) < .085 && m < 3.5 && m != 2. && id.w != 2.) c = mix(c, hi * 1.1, .8);
    if (!sole && graze + .3 * brush > (m > 6.5 ? .6 : .52) && dot(n, RIMD) > -.2) c = mix(c, rim, m > 7.5 ? .6 : .95);
    vec3 lv = uC.xyz - p; float ld = length(lv);
    if (uC.w > 0.) c += vec3(.75, .36, .08) * uC.w * step(.45, dot(n, lv / ld) + .3 * brush) * (ld < 6. ? .7 : ld < 11. ? .3 : 0.);
    c *= .9 + .2 * fbm(vec2(az0 * 6., id.y * 30.));
    ink = m > 7.5 ? .55 : 1. - .7 * smoothstep(34., 100., camd) * step(m, 6.5);
  }
  return vec4(c, ink);
}
vec4 air(vec3 rd, float t) {
  if (uB.x > .5) return t > 1e4 ? vec4(field(), 1) : vec4(0);
  float toward = pow(max(0., rd.z), 8.);
  vec3 haze = mix(vec3(.17, .05, .2), vec3(.9, .36, .14), toward);
  vec3 c; float a;
  if (t > 1e4) { // above the walls: dusk, gold to magenta to indigo
    float el = rd.y / max(length(rd.xz), .05);
    c = mix(vec3(.95, .34, .12), vec3(.46, .065, .22), smoothstep(.12, .5, el));
    c = mix(c, vec3(.065, .025, .17), smoothstep(.45, 1.1, el));
    float cl = fbm9(vec2(atan(rd.x, rd.z) * 2.5 + uT * .05, el * 7.));
    c = mix(c, vec3(1.05, .5, .2), smoothstep(.56, .58, cl) * (1. - smoothstep(.2, .8, el)));
    a = 1.;
  } else {
    a = min(.6, 1. - exp(-max(t - 32., 0.) / 130.));
    c = haze;
  }
  // bars of low sun through the dust, two flat strengths
  float acc = 0., far = min(t, 70.);
  for (int i = 0; i < 10; i++) {
    float s = (float(i) + .5) / 10. * far; vec3 q = uEye + rd * s;
    if (q.y < 0.) continue;
    vec3 h = q + KEY * ((WALL - q.x) / KEY.x);
    acc += window(h.z + 1.2 * noise(vec2(h.y * .3, uT * 2.)), h.y) * far / 10.;
  }
  float beam = smoothstep(9., 11., acc) * .05 + smoothstep(20., 24., acc) * .045;
  vec3 lightc = vec3(1.1, .6, .22);
  float A = 1. - (1. - a) * (1. - beam);
  return vec4((c * a * (1. - beam) + lightc * beam) / max(A, 1e-4), A);
}
`;

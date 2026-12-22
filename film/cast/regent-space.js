// The drowned gothic city under the cusp: a street of towers climbing to the throne, the sea's light folding into one great curve whose
// point hangs over the Regent's head, and the one camera move from its finger down the aisle, under the curve, and back to its feet.
import { at, march, space, stand } from "../space.js";
import * as S from "./regent.js";
import { act, clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";

const HIT_T = 256 / 24;
const M = 17; // the throne's height in metres
const SEAT = [0, 6, 0];
const AP = [0, 45, -3]; // the point of the cusp
const world = (x, y) => [((x - 640) * M) / (S.FOOT - S.TOP), SEAT[1] + ((S.FOOT - y) * M) / (S.FOOT - S.TOP), 0];

// The rays are the normals of a parabolic wavefront, u^3 + 2 Y u - 2 X = 0; where two of them meet they pile up on the semicubical
// parabola |X| = sqrt(8/27) (-Y)^(3/2), which is the cusp curve. A sheet is one such bundle standing in the water at a depth z.
// uT time. uA: how far the curve is drawn (from its feet up), how hard it burns, the held breath, impact frame (1 paper, 2 black).
// uB: strength of the loose rays, radius in metres of the wave the hit sends out (0: none), how low the rays have poured (in sheet units).
const CITY = `
#define STEPS 240
#define SC 8.
const vec3 AP = vec3(${AP.map((v) => v.toFixed(2)).join(",")});

float pyr(vec3 p, float w, float h) { vec2 q = vec2(max(abs(p.x), abs(p.z)) - w, p.y); return max(dot(q, normalize(vec2(h, w))), -p.y); }
float cone(vec3 p, float r, float h) { vec2 q = vec2(length(p.xz) - r, p.y); return max(dot(q, normalize(vec2(h, r))), -p.y); }

// one plot of the city: q from its tower's foot, w half its width, H its eaves, h two dice
void lot(vec3 p, out vec3 q, out float w, out float H, out vec2 h) {
  float side = p.x < 0. ? 31. : 7., qx = abs(p.x), ix = floor((qx - 16.) / 12.), iz = floor(p.z / 13.);
  q = vec3(qx - 22. - 12. * ix, p.y, p.z - 13. * iz - 6.5);
  h = hash2(vec2(ix + side, iz));
  w = 1.9 + 1.7 * h.x; H = 7. + 21. * h.y * h.y + 4. * min(ix, 6.);
}
float towers(vec3 p) {
  if (p.y > 74.) return p.y - 70.;
  if (abs(p.x) < 16.) return 16.6 - abs(p.x);
  vec3 q; float w, H; vec2 h; lot(p, q, w, H, h);
  float kind = fract(h.x * 7.3);
  float d = box(q - vec3(0, H * .5, 0), vec3(w, H * .5, w), .05);
  vec3 c = vec3(abs(q.x) - w, q.y, abs(q.z) - w); // stepped buttresses, each ending in a needle
  d = min(d, box(c - vec3(0, H * .3, 0), vec3(.58, H * .3, .58), .04));
  d = min(d, box(c - vec3(0, H * .7, 0), vec3(.36, H * .22, .36), .03));
  d = min(d, pyr(c - vec3(0, H * .92, 0), .42, 2.4));
  d = min(d, box(q - vec3(0, H, 0), vec3(w + .36, .3, w + .36), .04));
  d = min(d, pyr(vec3(c.x, q.y - H - .3, c.z), .36, 4.2));
  if (kind < .46) { float Hr = 10. + 10. * fract(h.y * 5.1); d = min(d, pyr(q - vec3(0, H + .3, 0), w * .8, Hr)); d = min(d, capsule(q, vec3(0, H + Hr - 1.2, 0), vec3(0, H + Hr + 2.4, 0), .12)); }
  else if (kind < .72) { d = min(d, cyl(q - vec3(0, H + 2.2, 0), w * .7, 2.2)); d = min(d, cone(q - vec3(0, H + 4.4, 0), w * .9, 9.)); d = min(d, length(q - vec3(0, H + 13.8, 0)) - .32); }
  else { d = min(d, box(q - vec3(0, H + 3.2, 0), vec3(w * .56, 3.2, w * .56), .04)); d = min(d, pyr(q - vec3(0, H + 6.4, 0), w * .66, 12.)); d = min(d, pyr(vec3(abs(q.x) - w * .56, q.y - H - 6.4, abs(q.z) - w * .56), .22, 3.2)); }
  float wall = min(6. - abs(q.x), 6.5 - abs(q.z));
  return min(d, max(wall, 0.) + .65);
}

// two pointed gates across the street, a lamp post every eight metres, a rail between them
float street(vec3 p) {
  float zc = 22. + 24. * clamp(floor((p.z - 10.) / 24.), 0., 1.);
  vec3 a = vec3(abs(p.x), p.y, p.z - zc);
  float d2 = a.y > 14. ? length(vec2(a.x + 9., a.y - 14.)) - 27. : a.x - 18.;
  float d = max(abs(d2 - .7) - .7, abs(a.z) - .55);
  d = min(d, max(abs(d2 - .16) - .16, abs(a.z) - .85));
  if (a.y < 13.) d = max(d, a.x - 22.);
  d = min(d, box(a - vec3(20.4, 8., 0.), vec3(1.4, 8., 1.4), .06));
  d = min(d, pyr(a - vec3(20.4, 16., 0.), 1.45, 11.));
  float zl = clamp(floor(p.z / 8.), 2., 24.) * 8. + 4.;
  vec3 m = vec3(abs(p.x) - 9.4, p.y, p.z - zl);
  d = min(d, capsule(m, vec3(0), vec3(0, 3.9, 0), .2));
  d = min(d, box(m - vec3(0, .45, 0), vec3(.42, .45, .42), .08));
  d = min(d, length(m - vec3(0, 4.1, 0)) - .3);
  d = min(d, pyr(m - vec3(0, 4.28, 0), .36, .8));
  if (p.z > 17.) {
    float zz = mod(p.z, 2.) - 1.;
    d = min(d, box(vec3(abs(p.x) - 11., p.y - 1.25, max(17. - p.z, 0.)), vec3(.26, .14, .1), .03));
    d = min(d, box(vec3(abs(p.x) - 11., p.y - .6, zz), vec3(.17, .6, .17), .04));
  }
  return d;
}

// the stair and the platform the throne stands on, and two lantern pylons
float dais(vec3 p) {
  float d = box(p - vec3(0, 3., -4.), vec3(8.2, 3., 6.6), .1);
  float j0 = floor((p.z - 2.6) / 1.3);
  for (int k = -1; k <= 1; k++) { float j = clamp(j0 + float(k), 0., 10.); float h = 5.5 - .5 * j; d = min(d, box(p - vec3(0, h * .5, 3.25 + 1.3 * j), vec3(6.2 + .42 * j, h * .5, .7), .03)); }
  vec3 m = vec3(abs(p.x) - 12., p.y, p.z - 1.);
  d = min(d, box(m - vec3(0, 5.6, 0), vec3(.6, 5.6, .6), .06));
  d = min(d, box(m - vec3(0, 11.2, 0), vec3(1.0, .24, 1.0), .05));
  d = min(d, length(m - vec3(0, 12.1, 0)) - .42);
  d = min(d, pyr(m - vec3(0, 12.9, 0), .75, 3.4));
  return d;
}

float cathedral(vec3 p) {
  vec3 a = vec3(abs(p.x), p.y, p.z + 82.);
  float d = box(a - vec3(0, 17., 0), vec3(15., 17., 2.), .2);
  d = min(d, max(dot(vec2(a.x - 15.5, a.y - 34.), normalize(vec2(17., 15.5))), max(34. - a.y, abs(a.z) - 1.6)));
  d = min(d, box(a - vec3(19., 24., 0), vec3(4., 24., 4.), .2));
  d = min(d, box(a - vec3(19., 48., 0), vec3(4.6, .6, 4.6), .1));
  d = min(d, pyr(a - vec3(19., 48., 0), 4., 26.));
  d = min(d, pyr(vec3(abs(a.x - 19.) - 3.8, a.y - 48., abs(a.z) - 3.8), 1., 9.));
  d = min(d, pyr(a - vec3(0, 49., 0), 1.4, 14.));
  d = min(d, box(vec3(abs(a.x - 7.5) - 3.8, a.y - 11., a.z - 2.), vec3(.55, 11., 1.), .1));
  return d;
}

float map(vec3 p) {
  float d = min(min(towers(p), street(p)), min(dais(p), cathedral(p)));
  return min(p.y, d);
}

float cbrt(float x) { return sign(x) * pow(abs(x), 1. / 3.); }
// one sheet of rays at q metres from its point, sc metres a unit, pm metres a pixel: rgb the light, a the cover of the curve itself
vec4 sheet(vec2 q, float sc, float pm, float seed, float raysK, float curveK, float fillK) {
  float X = q.x / sc, Y = q.y / sc, burn = uA.y;
  if (abs(X) > 9. || Y < -7. || Y > 3.8) return vec4(0);
  // moving water bends the rays a little; they pull straight as the curve takes the light
  X += .075 * (1. - .9 * min(burn, 1.)) * smoothstep(0., 1.2, abs(Y)) * (noise(vec2(Y * 2.3 + seed, uT * 1.7)) - .5);
  float roots[3]; int num = 1;
  float b = 2. * Y / 3., D = X * X + b * b * b;
  if (D > 0.) { float sq = sqrt(D); roots[0] = cbrt(X + sq) + cbrt(X - sq); }
  else { float m = 2. * sqrt(-2. * Y / 3.), th = acos(clamp(-1.5 * X / Y * sqrt(-1.5 / Y), -1., 1.)) / 3.; num = 3; for (int k = 0; k < 3; k++) roots[k] = m * cos(th - 2.0944 * float(k)); }
  float lines = 0.;
  for (int k = 0; k < 3; k++) {
    if (k >= num) break;
    float u = roots[k], J = abs(Y + 1.5 * u * u), win = exp(-pow(abs(u) / 1.75, 8.));
    float ph = u * 9. + seed, id = floor(ph), dph = 9. * pm / (sc * max(J, .07)), hw = max(.06, dph * .9);
    float cov = 1. - smoothstep(hw - dph * .7, hw + dph * .7, abs(fract(ph) - .5));
    cov = mix(cov, hw, smoothstep(.22, .5, dph));
    float h = hash(vec2(id, seed + 2.)); // a few strong rays among many faint ones, with pulses running down them
    float flow = .35 + .65 * smoothstep(-.3, 1., sin(Y * 5. + uT * 9. + id * 2.4));
    lines += win * cov * (.12 + 2.6 * h * h * h) * flow * min(1. / (J + .4), 1.7);
  }
  float reach = exp(-max(length(vec2(X * .55, Y * .8)) - .4, 0.) * .42), poured = smoothstep(uB.z - .5, uB.z + .15, Y);
  vec3 c = vec3(1.3, .74, .2) * lines * 1.35 * raysK * reach * poured;
  c += vec3(2.2, 1.6, .7) * lines * raysK * reach * exp(-abs(Y - uB.z) / .22) * 1.3; // the head of the pour
  float mY = max(-Y, 0.), bx = .5443 * mY * sqrt(mY);
  float front = mix(5., 0., clamp(uA.x, 0., 1.)), done = step(.985, uA.x);
  float grown = Y < 0. ? smoothstep(front - .05, front + .05, mY) : done;
  grown *= 1. - smoothstep(6., 6.8, mY);
  // inside the curve three rays cross everywhere: a wedge of light, brightest against its own edge
  float depth = (bx - abs(X)) * sc, inside = smoothstep(-pm, pm, depth) * step(Y, 0.);
  c += vec3(.46, .21, .038) * inside * (.13 + .85 * exp(-depth / 3.4)) * grown * curveK * fillK * smoothstep(5.2, .4, mY) * (.35 + .65 * min(burn, 1.));
  float dl = Y < 0. ? abs(abs(X) - bx) / sqrt(1. + .667 * mY) : length(vec2(X, Y)), dm = dl * sc;
  float w = max(.17 + .06 * min(burn, 1.), 1.7 * pm) * (uA.w > .5 ? 2.4 : 1.);
  float core = 1. - smoothstep(w - pm, w + pm, dm), sheath = 1. - smoothstep(w * 2.6 - pm, w * 2.6 + pm, dm), halo = exp(-dm / (.8 + 1.2 * min(burn, 1.6)));
  vec3 thin = vec3(1.7, 1.1, .34) * core + vec3(.40, .21, .05) * halo;
  vec3 hot = vec3(2.8, 2.4, 1.6) * core + vec3(1.2, .66, .11) * (sheath - core) + vec3(.42, .2, .04) * halo;
  c += mix(thin, hot, smoothstep(.2, 1., burn)) * (1. + .5 * max(burn - 1., 0.)) * grown * curveK;
  // the two ends of light racing up to meet
  if (uA.x > 0. && done < .5) { float df = length((vec2(abs(X), Y) - vec2(.5443 * front * sqrt(front), -front)) * sc); c += (vec3(2.6, 2.1, 1.2) * exp(-df / .45) + vec3(1.0, .55, .14) * exp(-df / 2.2)) * curveK; }
  // the point throws a star
  float ax = abs(X * sc), ay = abs(Y * sc), Ln = .6 + 4.2 * min(burn, 1.7);
  float star = exp(-ax / (w * 1.3)) * exp(-ay / Ln) + exp(-ay / (w * 1.3)) * exp(-ax / (Ln * 1.8)) + exp(-length(vec2(ax, ay)) / (Ln * .3));
  c += vec3(1.6, 1.25, .66) * star * done * (.3 + .7 * min(burn, 1.)) * curveK;
  if (uB.y > 0.) { float r = abs(length(q) - uB.y); c += vec3(1.0, .6, .22) * exp(-r / (.6 + uB.y * .11)) * exp(-uB.y / 36.) * .55 * curveK; }
  return vec4(c, max(sheath * grown, done * smoothstep(.45, .65, star)) * step(.3, curveK));
}

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  float burn = uA.y, pm = t / (360. * uLens);
  float dT = towers(p), dS = street(p), dD = dais(p), dC = cathedral(p);
  float m = min(p.y, min(min(dT, dS), min(dD, dC)));
  vec3 L = AP - p; float away = length(L); L /= away; // everything is lit from the point of the cusp
  float lam = lit(p, n, L);
  float ndv = max(dot(n, -rd), 0.);
  float power = (.8 + 1.0 * min(burn, 1.5)) * exp(-away / 72.);
  vec3 dk, md, gd; vec3 emit = vec3(0); float emis = 0.;
  bool ground = p.y < m + .02;
  if (ground) { dk = vec3(.018, .005, .014); md = vec3(.100, .032, .046); gd = vec3(.24, .11, .040); }
  else if (dT <= m + .02) {
    dk = vec3(.025, .007, .042); md = vec3(.150, .050, .062); gd = vec3(.62, .30, .070);
    vec3 q; float w, H; vec2 h; lot(p, q, w, H, h);
    if (p.y > H + .45) { dk = vec3(.038, .009, .027); md = vec3(.185, .046, .062); gd = vec3(.60, .25, .068); }
    else if (abs(n.z) > .7) { // files of small lancets on the faces that look down the street
      float x = abs(abs(q.x) - w * .46) , y = mod(p.y, 3.6) - 1.7;
      float shape = y > .45 ? length(vec2(x + .17, y - .45)) - .36 : max(x - .19, -y - .8);
      float win = (1. - smoothstep(-pm, pm, shape)) * step(p.y, H - 1.4) * step(2., p.y) * (1. - smoothstep(.2, .5, pm));
      dk = mix(dk, vec3(.006, .002, .012), win); md = mix(md, vec3(.022, .007, .018), win);
      emit = vec3(1.25, .74, .25) * (1. - .6 * uA.z); emis = win * step(hash(vec2(floor(p.y / 3.6) + 7. * step(0., q.x), h.x * 90.)), .3);
    }
  } else if (dS <= m + .02) {
    dk = vec3(.022, .006, .017); md = vec3(.110, .040, .055); gd = vec3(.40, .19, .058);
    float zl = clamp(floor(p.z / 8.), 2., 24.) * 8. + 4.;
    if (length(vec3(abs(p.x) - 9.4, p.y - 4.1, p.z - zl)) < .34 && p.y < 4.29) { emit = vec3(1.6, .72, .22); emis = 1.; }
  } else if (dD <= m + .02) {
    dk = vec3(.028, .008, .020); md = vec3(.110, .036, .055); gd = vec3(.30, .13, .045);
    vec3 lq = vec3(abs(p.x) - 12., p.y - 12.1, p.z - 1.);
    if (length(lq) < .56) { float cage = step(.045, abs(lq.y)) * step(.04, abs(lq.x)); emit = mix(vec3(.05, .015, .02), vec3(1.7, 1.15, .45), cage); emis = 1.; }
    float nose = step(.5, n.z) * step(abs(mod(p.y + .06, .5) - .0), .08) * step(2.4, p.z);
    float climb = pow(.5 + .5 * sin(p.y * 1.5 - uT * 13.), 5.) * smoothstep(8.8, 9.4, uT);
    emit = mix(emit, vec3(.8, .52, .15) + vec3(1.9, 1.25, .45) * climb, nose); emis = max(emis, nose);
    float run = step(abs(p.x), 2.1) * step(1.5, p.z);
    dk = mix(dk, vec3(.165, .020, .055), run); md = mix(md, vec3(.55, .09, .12), run); gd = mix(gd, vec3(.90, .25, .14), run);
    float edge = step(abs(abs(p.x) - 2.3), .12) * step(1.5, p.z); md = mix(md, vec3(.80, .54, .14), edge); dk = mix(dk, vec3(.36, .2, .05), edge);
  } else {
    dk = vec3(.024, .008, .021); md = vec3(.085, .032, .050); gd = vec3(.24, .11, .045);
    vec2 g = vec2(p.x / 3., p.y / 9.); vec2 f = (fract(g) - .5) * vec2(3., 9.);
    emit = vec3(1.2, .78, .3); emis = step(abs(f.x), .3) * step(abs(f.y), 2.6) * step(p.y, 27.) * step(hash(floor(g) + 40.), .35) * step(abs(p.x), 14.) * .8;
  }
  vec3 c = mix(dk, md * (.75 + .6 * min(power, 1.)), lam);
  c = mix(c, gd, smoothstep(.9, 1.25, power) * lam);
  if (dD <= m + .02 && p.y > 5.9 && n.y > .7) { // the seal of rings the throne stands on
    vec2 q = vec2(p.x, p.z + 1.); float r = length(q), an = atan(q.y, q.x) * 3.8197;
    float rings = min(min(abs(r - 3.4), abs(r - 3.9)), min(abs(r - 6.2), abs(r - 8.)));
    float spoke = step(abs(fract(an) - .5), .045) * step(3.9, r) * step(r, 6.2);
    float line = max(1. - smoothstep(.06, .06 + pm * 1.5, rings), spoke) * (1. - smoothstep(.1, .25, pm));
    c = mix(c, mix(vec3(.34, .20, .045), vec3(1.3, .9, .28), min(burn, 1.)), line);
  }
  float grain = noise3(p * vec3(1.6, .34, 1.6)) - .5;
  c *= 1. + .26 * grain * (1. - smoothstep(.1, .5, pm));
  if (ground || (dD <= m + .02 && n.y > .7)) {
    if (ground) {
      vec2 f = vec2(p.x / 2.2, p.z / 1.6); f.x += .5 * mod(floor(f.y), 2.);
      float joint = max(1. - smoothstep(.02, .05, .5 - abs(fract(f.x) - .5)), 1. - smoothstep(.03, .07, .5 - abs(fract(f.y) - .5)));
      c = mix(c, vec3(.010, .002, .009), joint * (1. - smoothstep(.04, .2, pm)) * .8);
      float inlay = step(abs(abs(p.x) - 3.4), .14 + pm);
      c = mix(c, mix(vec3(.30, .17, .04), vec3(1.25, .85, .26), min(burn, 1.)), inlay);
      float run = step(abs(p.x), 2.1); c = mix(c, c * vec3(2.6, .8, 1.) + vec3(.13, .008, .022), run);
    }
    // the curve lies in the wet stone
    vec3 r = vec3(rd.x + .05 * (noise(p.xz * .9 + uT) - .5), -rd.y, rd.z);
    float ts = r.z < -.01 ? (AP.z - p.z) / r.z : -1.;
    if (ts > 0.) { vec3 q = p + r * ts; c += sheet(q.xy - AP.xy, SC, pm * 3., 1., .5, 1., 1.).rgb * (.22 + .7 * pow(1. - ndv, 3.)) * (1. - .7 * uA.z); }
  }
  // carved edges that catch the light from the point
  float edge = smoothstep(.02, .10, 1. - dot(n, normal(p, max(.16, pm * 2.2))));
  c = mix(c, mix(vec3(.42, .19, .05), vec3(1.45, .95, .34), smoothstep(.1, 1.2, burn)) * (.45 + .55 * min(power, 1.)), edge * smoothstep(-.08, .3, dot(n, L)) * (.45 + .55 * lam));
  float rim = smoothstep(.66, .72, 1. - ndv) * step(n.y, .8);
  c = mix(c, vec3(1.0, .62, .2) * (.5 + .5 * min(burn, 1.)), rim * lam * .8);
  // the wave of the hit running out over the roofs
  if (uB.y > 0.) c += vec3(1.3, .82, .28) * exp(-abs(away - uB.y) / 1.8) * exp(-uB.y / 90.) * (.3 + .7 * lam);
  c *= 1. - .6 * uA.z;
  c = mix(c, emit, emis);
  float ink = 1. - smoothstep(70., 210., t);
  if (uA.w > .5) { c = uA.w < 1.5 ? vec3(.035, .008, .02) : vec3(.20, .025, .06) * (.25 + .75 * lam); if (emis > .5 && uA.w < 1.5) c = vec3(.98, .93, .84); ink *= uA.w < 1.5 ? 0. : 1.; }
  return vec4(c, ink * .95);
}

vec4 air(vec3 rd, float t) {
  vec3 e = uEye;
  bool sky = t > 1e4;
  vec3 light = vec3(0); float cover = 0.;
  float burn = uA.y;
  vec3 dA = normalize(AP - e), bx = normalize(cross(dA, vec3(0, 1, 0))), by = cross(bx, dA);
  float ang = acos(clamp(dot(rd, dA), -1., 1.));
  if (rd.z < -1e-4) {
    float ts = (AP.z - e.z) / rd.z;
    float thru = ts < t ? 1. : .8 * smoothstep(.5, .75, t / ts); // the gates stay in front of it
    if (ts > 0. && thru > 0.) { vec3 q = e + rd * ts; if (q.y > 0.) { float open = step(ts, t); vec4 s = sheet(q.xy - AP.xy, SC, ts / (360. * uLens), 1., uB.x * (1. - .4 * uA.z) * open, thru, open); light += s.rgb * smoothstep(1.5, 10., ts); cover = s.a; } }
  }
  if (uA.w > .5) { // two drawings of the hit: ink on paper, then fire on black
    float a = atan(dot(rd, bx), dot(rd, by)), sp = step(.55, noise(vec2(a * 34., 3.))) * smoothstep(.12, .45, ang);
    if (uA.w < 1.5) {
      vec3 paper = vec3(.985, .945, .86) - .10 * step(.6, fbm(rd.xy * 30.));
      vec3 curve = mix(vec3(.93, .24, .22), sky ? vec3(.04, .005, .02) : paper, step(.6, cover));
      if (sky) return vec4(mix(mix(paper, vec3(.05, .01, .03), sp * .9), curve, step(.15, cover)), 1);
      return vec4(curve, step(.15, cover));
    }
    vec3 bg = vec3(.03, .004, .016) + vec3(.55, .06, .12) * sp * .5;
    vec3 curve = mix(vec3(.93, .20, .20), vec3(1.7, 1.5, 1.15), step(.6, cover));
    if (sky) return vec4(mix(bg, curve, step(.15, cover)), 1);
    return vec4(curve, step(.15, cover));
  }
  vec3 c = vec3(0); float f;
  float glow = max(.35 + .65 * min(burn, 1.), .25 + .6 * uA.x), towards = exp(-ang * 2.2);
  // the sunburst behind the point
  float a = atan(dot(rd, bx), dot(rd, by));
  float burst = (.65 * smoothstep(.5, .82, noise(vec2(a * 9., uT * .5))) + .35 * smoothstep(.55, .85, noise(vec2(a * 27., 9. - uT * .4)))) * exp(-ang * 2.6) * smoothstep(.01, .12, ang);
  if (sky) {
    f = 1.;
    float up = clamp(rd.y, 0., 1.);
    c = mix(vec3(.37, .128, .066), vec3(.034, .016, .11), smoothstep(.02, .72, up));
    c += (vec3(.55, .28, .062) * exp(-ang * 3.6) + vec3(.24, .105, .030) * exp(-ang * 1.3)) * (.25 + .75 * glow);
    c += vec3(.36, .19, .045) * burst * (.35 + 1.3 * smoothstep(.6, 1.4, burn));
    // ranks of spires past the last tower, paler the farther they stand
    float az = atan(rd.x, -rd.z);
    for (int r = 2; r >= 0; r--) {
      float fr = float(r), n = 31. + 23. * fr, x = az * n + 17. * fr, id = floor(x), h = hash(vec2(id, fr + 3.)), g = hash(vec2(id, fr + 11.));
      float u = fract(x) - .5 + .22 * (g - .5);
      float top = .036 + .026 * fr + (g > .55 ? (.07 - .012 * fr) * h - abs(u) * .2 : (.035 - .006 * fr) * h + .012 * step(abs(u), .12 + .2 * g));
      if (rd.y < top && abs(u) < .49) c = mix(vec3(.028, .008, .019), vec3(.105, .040, .030), fr * .5) * (1. + 1.2 * towards * glow);
    }
    if (rd.y > .12) { // the underside of the sea
      float tw = (84. - e.y) / rd.y;
      vec2 q = (e.xz + rd.xz * tw) * .026;
      vec2 wq = q + 1.8 * vec2(noise(q * .7 + uT * .3), noise(q * .7 - uT * .27 + 9.));
      float nt = 1. - abs(noise(wq * 1.6 + uT * .5) - noise(wq * 1.6 + vec2(7, 3) - uT * .4));
      float aa = clamp(tw * .0007 / max(rd.y, .1), .006, .1);
      c += vec3(.34, .19, .048) * smoothstep(.95 - aa, .95 + aa, nt) * smoothstep(.12, .35, rd.y) * exp(-tw * .006) * (1. - .8 * uA.z);
    }
    c *= 1. - .6 * uA.z;
    c *= .92 + .16 * fbm(vec2(az * 40., rd.y * 130.));
  } else {
    f = 1. - exp(-max(t - 24., 0.) * .012);
    vec3 p = e + rd * t;
    c = mix(vec3(.082, .025, .052), vec3(.31, .125, .048), towards * glow) + vec3(.02, .006, .006);
    float mist = exp(-max(p.y - 1., 0.) / 6.) * smoothstep(52., 140., t);
    c = mix(c, vec3(.20, .08, .03), mist * .7);
    f = clamp(f + .4 * mist, 0., .93);
    c *= 1. - .6 * uA.z;
  }
  // golden light pooled in the water around the throne
  vec3 tc = vec3(0, 12., -3.) - e; float along = clamp(dot(tc, rd), 0., sky ? 600. : t), miss = length(tc - rd * along);
  light += vec3(.17, .09, .022) * exp(-miss / 7.) * (.2 + .4 * min(burn, 1.2)) * (1. - .6 * uA.z) * smoothstep(8., 40., length(tc));
  float al = max(f, .001);
  return vec4((c * f + light) / al, al);
}`;

export const load = (F) => space(F, "CUSP_CITY", CITY);

export const HIT = HIT_T;
// ---- the move: [t, eye, to, roll, fov]. It drops to the aisle and looks up as the light gathers, so the curve towers over the throne
const KEYS = [
  [8.2, -4.7, 13.6, 24.2, -1.44, 16.7, 0, 0.07, 31],
  [8.68, -3.5, 13.9, 22, -1.3, 17.1, 0, 0.03, 29.5],
  [9.05, -5.2, 9.0, 28.5, -0.7, 16.6, 0, -0.08, 43],
  [9.5, -7.4, 3.6, 34.5, -0.2, 19.6, 0, -0.1, 55],
  [10.0, -3.6, 2.8, 40, 0, 23.0, 0, -0.045, 59],
  [10.4, -0.5, 3.0, 43, 0, 24.6, 0, -0.005, 58],
  [HIT_T, 0, 3.1, 43.4, 0, 24.8, 0, 0, 57],
  [HIT_T + 0.125, 0, 3.0, 47, 0, 25.4, 0, 0, 65],
  [11.08, 0.6, 4.4, 41.5, 0, 24.2, 0, 0.025, 59],
  [11.42, 0.1, 6.6, 38.5, -0.1, 22.6, 0, -0.02, 53],
  [11.8, -1.2, 8.6, 35, -0.3, 21.4, 0, -0.055, 49],
];
// monotone cubic through the keys, so the camera never overshoots and comes to rest where it turns back
function track(t, c) {
  const n = KEYS.length, d = (i) => (KEYS[i + 1][c] - KEYS[i][c]) / (KEYS[i + 1][0] - KEYS[i][0]);
  const m = (i) => (i === 0 ? d(0) * 0.4 : i === n - 1 ? d(n - 2) * 0.7 : d(i - 1) * d(i) <= 0 ? 0 : 2 / (1 / d(i - 1) + 1 / d(i)));
  let i = 0; while (i < n - 2 && t > KEYS[i + 1][0]) i++;
  const h = KEYS[i + 1][0] - KEYS[i][0], u = clamp((t - KEYS[i][0]) / h), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * KEYS[i][c] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * KEYS[i + 1][c] + (u3 - u2) * h * m(i + 1);
}
export const view = (t) => ({ eye: [track(t, 1), track(t, 2), track(t, 3)], to: [track(t, 4), track(t, 5), track(t, 6)], roll: track(t, 7), fov: track(t, 8) });

const FIG = { x: 640, y: 700, h: 660 };
const held = (a, keys) => keys.findLast((k) => k[0] <= a + 1e-3) ?? keys[0];
const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i * 6.2832) / n), y + ry * Math.sin((i * 6.2832) / n)]);

// the Regent on its throne, standing in the city: the finger, the light that comes down to it, and the line it draws
function regent(F, t, V, impact) {
  const s = stand(F, V, SEAT, { ax: 640, foot: 700, px: 660, m: M });
  if (s.z < 1) return s;
  if (impact) {
    F.cels((P) => P.with(S.at(FIG), () => { for (const q of S.SEATED_SILHOUETTE) P.fill(q, { col: impact === 1 ? "#0a0207" : "#fff3d0", ink: impact === 1 ? "#ee4f4c" : "#ff9a80", inkW: 14, step: 20, wob: 0 }); }), s);
    return s;
  }
  const d = twos(t), awake = t >= HIT;
  const foot = at(V, SEAT), mid = at(V, [0, SEAT[1] + M * 0.55, 0]), tip = at(V, world(...S.TIP)), ap = at(V, AP);
  const wide = smooth(9.0, 9.7, t);
  F.cels((P) => {
    // its shadow on the stone, and the light it sits against, so that it stands out of the city and stands on something
    P.fill(ring(foot.x, foot.y, foot.k * 6.4, foot.k * 0.9), { col: "#0a0207", a1: 0.75, soft: foot.k * 1.4, step: 40, wob: 0 });
    P.fill(ring(mid.x, mid.y, mid.k * M * 0.5, mid.k * M * 0.66, 24), { col: [1.3, 0.76, 0.24], add: 1, soft: mid.k * M * 0.55, a1: 0.05 + 0.13 * wide + (awake ? 0.1 : 0), step: 60, wob: 0 });
    // the light of the sea bends down into the lifted finger: short comets travelling in from above, so the face stays clear
    const k = smooth(8.42, 8.6, t) * (1 - smooth(8.95, 9.18, t));
    if (k > 0.01) for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1, an = -1.5708 + side * (0.12 + 1.3 * hash(i + 6)), R = tip.k * (8 + 4 * hash(i + 4));
      const head = 1 - ((t * (1.9 + 0.7 * hash(i + 2)) + hash(i + 9)) % 1); // 1 far off, 0 at the finger
      const from = (u) => { const v = Math.min(1, u), bend = an + side * 0.55 * v; return [tip.x + Math.cos(bend) * R * v, tip.y + Math.sin(bend) * R * v]; };
      const pts = Array.from({ length: 8 }, (_, j) => from(head + 0.34 * (1 - j / 7)));
      P.line(pts, [0, 2 + 2.5 * hash(i + 3), 4], S.GLOW, { add: 0.6, soft: 7, a1: 0.8 * k, wob: 0, step: 12 });
      P.line(pts, [0, 1.3, 2.4], S.WHITE, { a1: k, wob: 0, step: 12 });
    }
    // rings of light drawing in on the fingertip
    for (let i = 0; i < 3; i++) {
      const u = (t - 8.45 - i * 0.13) / 0.34;
      if (u > 0 && u < 1) { const r = tip.k * 5.5 * (1 - outCubic(u)) + 6; P.line(ring(tip.x, tip.y, r, r, 32).concat([[tip.x + r, tip.y]]), [1 + 4 * u, 1 + 4 * u], S.GLOW, { add: 0.7, soft: 4, a1: 0.7 * Math.sin(u * 3.14), wob: 0, step: 10 }); }
    }
  });
  const [, lift] = held(d - 8.2, [[0, 0.3], [0.083, 0.2], [0.167, 0.62], [0.25, 1.15], [0.333, 1.07], [0.417, 1]]);
  const [, swing, drawn, dsm] = held(d, [[11.33, 0.1, 0], [11.41, -0.05, 0], [11.49, 0.55, 0.35], [11.58, 1.13, 1, 0.74], [11.66, 1.03, 1]]);
  const drawing = t >= 11.35 - 1e-3;
  const pose = drawing ? { pose: "draw", draw: drawn, swing, smear: dsm, smirk: drawn > 0.5 } : { pose: "finger", lift };
  const acting = act(t, { x: 640, foot: 1326, top: -290, snap: 4, keys: [[8.2, 0, 0, 0], [8.33, 0.014, 0.028, 0], [8.5, -0.018, -0.016, 0], [9.0, 0, 0, 0], [10.4, 0, 0.035, 0], [HIT, -0.022, -0.03, 0], [11.3, 0.012, 0.028, 0], [11.52, -0.034, -0.016, 0]] });
  F.cels((P) => S.figure(P, { t: d, ...FIG, ...pose, expr: awake ? "power" : "calm", glow: 1.1 + (awake ? 0.7 : 0), wind: 1 + 1.6 * smooth(8.8, 9.3, t) * (1 - smooth(10.3, 10.5, t)) + 1.8 * (awake ? 1 : 0), acting, rim: t > 9.3 ? "#fff0c4" : undefined, pitch: t > 9.05 && t < HIT ? -0.05 : 0.02 }), s);
  F.cels((P) => {
    if (drawing) return;
    // and goes up from the finger to the point of the curve
    const up = smooth(8.62, 9.3, t);
    const end = [tip.x + (ap.x - tip.x) * up, tip.y + (ap.y - tip.y) * up];
    const w = Math.min(tip.k * 0.3, awake ? 4.2 : 3.2 + 1.1 * Math.sin(t * 23));
    if (up > 0) S.beam(P, [[tip.x, tip.y], [(tip.x + end[0]) / 2, (tip.y + end[1]) / 2], end], w, { k: awake ? 0.9 : 0.85 });
    if (lift > 0.9) S.glint(P, tip.x, tip.y - 2, Math.min(tip.k * 0.55, 9 + 12 * outCubic(ramp(8.45, 8.75, t))));
  });
  return s;
}

// drowned bubbles and flakes of gold, hung in the water at real depths so the move goes through them
function motes(F, t, V, impact) {
  if (impact) return;
  F.cels((P) => {
    for (let i = 0; i < 420; i++) {
      const p = [(hash(i) - 0.5) * 46, (hash(i + 3) * 34 + t * (0.5 + 1.4 * hash(i + 9))) % 34, hash(i + 7) * 60 + 1];
      const a = at(V, p); if (a.z < 1.6) continue;
      const r = Math.min(20, a.k * (0.022 + 0.1 * hash(i + 11) ** 4)); if (r < 0.9 || a.x < -40 || a.x > 1320 || a.y < -40 || a.y > 760) continue;
      const fade = 0.8 * (1 - smooth(35, 60, a.z));
      if (fade <= 0.02) continue;
      if (r > 5) {
        P.line(ring(a.x, a.y, r, r, 9).concat([[a.x + r, a.y]]), [1.4 + r * 0.05, 1.4 + r * 0.05], "#ffe08a", { a1: 0.5 * fade, step: 20 });
        P.fill([[a.x - r * 0.55, a.y - r * 0.15], [a.x - r * 0.22, a.y - r * 0.58], [a.x - r * 0.08, a.y - r * 0.2]], { col: "#fff7e6", a1: fade, step: 20 });
      } else P.fill(ring(a.x, a.y, r, r, 5), { col: i % 4 ? [1.3, 0.85, 0.3] : [1.2, 0.45, 0.35], a1: fade, step: 20, wob: 0 });
    }
  });
}

// the whole shot, 8.2 to 11.8
export function shot(F, t) {
  const V = view(t), a = t - HIT, frame = Math.floor(a * 24 + 1e-3), impact = a >= -1e-3 && frame < 2 ? frame + 1 : 0, lit = a >= -1e-3;
  const prog = lit ? 1 : 0.94 * smooth(9.1, 10.66, t) ** 1.3;
  const burn = lit ? 1 + 0.9 * Math.exp(-a / 0.2) : 0.12 + 0.18 * smooth(10.2, 10.6, t);
  const dim = lit ? 0 : 0.85 * smooth(10.4, 10.62, t);
  const rays = lit ? 0.8 + 0.6 * Math.exp(-a / 0.3) : 0.1 + 1.0 * smooth(8.75, 9.7, t);
  const wave = lit ? 3 + 120 * ramp(0.08, 1.3, a) ** 0.75 : 0;
  const pour = 3.6 - 8.4 * smooth(8.75, 9.85, t);
  const W = { t, a: [prog, burn, dim, impact], b: [rays, wave, pour, 0], ink: 2.1, step: 0.86 };
  march(F, "CUSP_CITY", V, W);
  const s = regent(F, t, V, impact);
  if (s.z > 2) march(F, "CUSP_CITY", V, { ...W, far: s.z - 1.2 });
  motes(F, t, V, impact);
  const speed = Math.hypot(...view(t + 1 / 48).eye.map((v, i) => v - view(t - 1 / 48).eye[i])) * 24, to = at(V, AP);
  return {
    bloom: impact === 1 ? 0 : impact === 2 ? 0.35 : 0.66 + 0.34 * Math.exp(-Math.max(0, a) / 0.3) * lit, vig: impact ? 0.2 : 0.4 + 0.2 * dim, knee: 0.8, grain: 0.035,
    zoomBlur: impact ? 0 : clamp((speed - 30) / 3000, 0, 0.01) + (lit ? 0.03 * Math.exp(-Math.max(0, a - 0.083) / 0.07) : 0), zoomAt: [clamp(to.x / 1280), clamp(1 - to.y / 720)],
    flash: frame === 2 ? 0.24 : frame === 3 ? 0.05 : 0, flashC: [1, 0.93, 0.76], fringe: impact ? 0.003 : lit && a < 0.25 ? 0.009 : 0.003, bars: 0.06,
  };
}

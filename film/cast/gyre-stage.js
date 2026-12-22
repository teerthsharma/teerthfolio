// The first turn, staged in real space: a stone bridge that runs at the world's axis, the floating city round it over a sea of cloud,
// one crane move from behind the warden's shoulder, and the path the gold line takes: out to the left, behind the axis, home from the right.
// y up, metres; the warden stands at the origin and faces -z, so the sheet's right is +x. p-monodromy only.
import * as C from "./gyre.js";
import { fist } from "./gyre-gear.js";
import { glsl } from "../gl.js";

export const LOOSE = 135 / 24, OUT = 167 / 24; // the line leaves the fork; it bursts out past the far side of the axis
export const AXIS = [30, 0, -112], AXIS_R = 24;
export const KNOT = [2.3, 3.8, -3.6];             // where the line began: it stays there

// keys [t, v] joined by a monotone cubic: no corner, no overshoot
const spline = (...k) => (t) => {
  const n = k.length - 1;
  if (t <= k[0][0]) return k[0][1];
  if (t >= k[n][0]) return k[n][1];
  let i = 0;
  while (k[i + 1][0] < t) i++;
  const sl = (j) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const tan = (j) => { if (j === 0 || j === n) return sl(j ? n - 1 : 0) * 0.5; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const [t0, v0] = k[i], [t1, v1] = k[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return v0 * (2 * u3 - 3 * u2 + 1) + h * tan(i) * (u3 - 2 * u2 + u) + v1 * (3 * u2 - 2 * u3) + h * tan(i + 1) * (u3 - u2);
};

// ---- the crane: low behind his shoulder, a creep in while he gathers, then back and up off the hit, and down to his shoulder again ----
//            t,     eye x, y, z,        looking at x, y, z,    roll, fov. Solved from the composition wanted at each key: where he
// stands on the sheet, how tall he is, where the axis is. The horizon stays low, so he stays big and the tower soars.
const CRANE = [
  [4.958, 2.24, 0.55, 5.95, 1.53, 3.19, -1.57, -0.06, 50],
  [5.5, 2.18, 0.5, 5.64, 1.53, 3.12, -1.9, -0.09, 49],
  [LOOSE, 2.18, 0.5, 5.64, 1.53, 3.12, -1.9, -0.095, 49],
  [LOOSE + 3 / 24, 2.35, 0.75, 5.11, 1.82, 3.47, -2.39, -0.065, 57],
  [6.2, 2.35, 1.55, 4.19, 2.3, 3.24, -3.63, -0.03, 68],
  // the held breath is a dolly zoom: he keeps his size while the axis swells behind him, then the lens snaps wide on the burst
  [6.45, 2.35, 1.6, 4.68, 2.04, 2.85, -3.21, -0.005, 58],
  [6.68, 1.92, 1.6, 5.71, 2.04, 2.59, -2.22, 0.02, 48],
  [6.92, 1.54, 1.55, 6.8, 1.98, 2.46, -1.14, 0.04, 41],
  [7.14, 2.35, 0.7, 4.87, 1.74, 4.02, -2.38, -0.04, 68],
  [7.38, 2.35, 0.75, 4.43, 2.24, 3.57, -3.05, -0.085, 63],
  [7.64, 2.32, 0.8, 4.26, 1.78, 3.22, -3.34, -0.06, 59],
  [8.0, 2.06, 0.8, 4.26, 1.35, 2.99, -3.41, -0.044, 56],
];
const CH = Array.from({ length: 8 }, (_, c) => spline(...CRANE.map((k) => [k[0], k[c + 1]])));
export const view = (t) => { const [a, b, c, d, e, f, roll, fov] = CH.map((s) => s(t)); return { eye: [a, b, c], to: [d, e, f], roll, fov }; };

// ---- the line -------------------------------------------------------------------------------------------------------------------------
const PATH = [KNOT, [-17, 11, -25], [-52, 37, -76], [-24, 58, -138], [30, 50, -158], [74, 40, -126], [50, 27, -64], [22, 12, -20], [4.6, 5.2, -2.2], [-3.5, 5.4, -2], [-13, 6.8, 5]];
export function linePt(u) {
  const n = PATH.length - 1, i = Math.max(0, Math.min(n - 1, Math.floor(u))), f = u - i;
  const [a, b, c, d] = [PATH[Math.max(0, i - 1)], PATH[i], PATH[i + 1], PATH[Math.min(n, i + 2)]], f2 = f * f, f3 = f2 * f;
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f3));
}
// how far along it the head is: fast away, a long slow passage behind the stone, then home in a rush and past
export const headU = spline([LOOSE, 0], [5.8, 1.1], [6.0, 2.1], [6.17, 3.0], [6.5, 3.75], [6.82, 4.35], [OUT, 4.95], [7.12, 5.8], [7.34, 6.75], [7.58, 7.55], [7.78, 8.0], [8.0, 8.4]);
// whether the axis stands between the eye and a point
export function hidden(eye, p) {
  const dx = p[0] - eye[0], dz = p[2] - eye[2], ox = eye[0] - AXIS[0], oz = eye[2] - AXIS[2], r = AXIS_R + 0.6;
  const a = dx * dx + dz * dz, b = 2 * (ox * dx + oz * dz), c = ox * ox + oz * oz - r * r, q = b * b - 4 * a * c;
  if (q <= 0 || a < 1e-6) return false;
  const s = (-b - Math.sqrt(q)) / (2 * a);
  return s > 0 && s < 1;
}

// ---- him, from behind -----------------------------------------------------------------------------------------------------------------
// gyre.js's back view with two things added from outside: the head (mane and skull) tips about the neck by `lift`, and the staff is
// drawn here so that the fork can be swung toward the lens (grow > 0 swells it the further it is from the fist)
function tipped(P, lift) {
  const c = Math.cos(lift), s = Math.sin(lift), turn = (x, y) => [640 + (x - 640) * c - (y - 470) * s, 470 + (x - 640) * s + (y - 470) * c];
  const Q = {
    fill: (q, o) => P.fill(q, o), line: (q, w, col, o) => P.line(q, w, col, o),
    // the mane's and the skull's own transforms are the two that take (640, 300) to these heights
    with: (fn, draw) => { const y = fn(640, 300)[1]; if (Math.abs(y - 376) < 0.5 || Math.abs(y - 358) < 0.5) P.with((x, yy) => { const a = fn(x, yy); return [...turn(a[0], a[1]), ...a.slice(2)]; }, draw); else P.with(fn, draw); },
  };
  return Q;
}
export function warden(P, o) {
  const { hold, swing = 0, lift = 0, grow = 0, t, glow = 1.3, rim = "#ffc457" } = o;
  boots(P, rim);
  C.back(tipped(P, lift), { ...o, hold, swing, staff: false, rim });
  acting(P, lift, o);
  const ang = hold.angle + swing, v = [Math.cos(ang), Math.sin(ang)], H = hold.hand;
  const lens = (x, y) => { const u = (x - H[0]) * v[0] + (y - H[1]) * v[1], w = -(x - H[0]) * v[1] + (y - H[1]) * v[0], k = Math.min(1.1, Math.max(0, u / 500)) * grow, s = 1 + 1.15 * k, U = u * (1 + 0.3 * k); return [H[0] + v[0] * U - v[1] * w * s, H[1] + v[1] * U + v[0] * w * s, s]; };
  P.with(lens, () => C.staff(P, H, ang, { t, glow, rim }));
  fist(P, H, ang, { rim });
}
// two planted boots, wide apart, so the ragged hem does not end in the air
function boots(P, rim) {
  for (const [x, d] of [[540, -1], [760, 1]]) {
    P.fill([[x - 46, 960, 1], [x + 46, 960, 1], [x + 40 + 26 * d, 1150], [x + 52 + 34 * d, 1198], [x + 44 + 92 * d, 1210], [x + 44 * d + 70 * d, 1232, 1], [x - 58 + 20 * d, 1232, 1], [x - 40 + 22 * d, 1140]], { col: "#2a1d66", col2: "#120c30", grad: [x, 1000, x, 1200], ink: "#0b0822", inkW: 4, rim, rimW: 8 });
    P.line([[x - 40 + 24 * d, 1150], [x + 44 + 30 * d, 1158]], [9, 9], "#a9adbb");
  }
}
// drawn on the turned head, in its own coordinates (gyre.js back: 1.2 wide, 58 down, then the tip about the neck)
function acting(P, lift, { mouth = null, squint = 0 }) {
  const c = Math.cos(lift), s = Math.sin(lift);
  P.with((x, y) => { const X = 640 + (x - 640) * 1.2, Y = 358 + (y - 300) * 1.06; return [640 + (X - 640) * c - (Y - 470) * s, 470 + (X - 640) * s + (Y - 470) * c, 1.15]; }, () => {
    if (squint > 0) {
      const d = 176 + 56 * squint; // the lid comes down on a slant
      P.fill([[690, 150, 1], [806, 160, 1], [800, d + 14], [748, d + 2], [694, d - 14]], { col: "#8884a2", ink: "#0b0822", inkW: 1 });
      P.line([[692, d - 14], [748, d + 2], [800, d + 14]], [4, 12, 5], "#0b0822");
      P.fill([[688, 140, 1], [756, 156], [822, 196 + 26 * squint, 1], [764, 180 + 20 * squint], [696, 164]], { col: "#c2351f", col2: "#6e1420", grad: [750, 150, 750, 220], ink: "#0b0822", inkW: 3 });
    }
    if (mouth === "shout" || mouth === "grin") {
      const h = mouth === "shout" ? 1 : 0.6;
      const q = [[792, 326, 1], [830, 338], [868, 334], [906, 316, 1], [894, 340 + 30 * h], [860, 350 + 48 * h], [824, 346 + 42 * h], [800, 336 + 18 * h]];
      P.fill(q, { col: "#3a0a1c", col2: "#160410", grad: [850, 330, 850, 400], ink: "#0b0822", inkW: 5 });
      P.fill([[812, 356 + 26 * h], [840, 340 + 26 * h], [876, 350 + 24 * h], [868, 396], [830, 396]], { clip: q, col: "#c8435e" });
      P.fill([[806, 330, 1], [820, 334, 1], [814, 352, 1]], { col: "#fbf4ee", ink: "#0b0822", inkW: 2 });
      P.fill([[872, 333, 1], [888, 328, 1], [881, 348, 1]], { col: "#fbf4ee", ink: "#0b0822", inkW: 2 });
    } else if (mouth === "awe") {
      const q = Array.from({ length: 14 }, (_, i) => [832 + 17 * Math.cos(i / 2.23), 352 + 21 * Math.sin(i / 2.23)]);
      P.fill(q, { col: "#3a0a1c", ink: "#0b0822", inkW: 5 });
      P.fill([[818, 366], [834, 356], [852, 366], [836, 380]], { clip: q, col: "#c8435e" });
    }
    if (mouth === "awe" || mouth === "grin") for (const [x, y, r] of [[736, 208, 10], [766, 250, 5]]) P.fill(Array.from({ length: 10 }, (_, i) => [x + r * Math.cos(i / 1.59), y + r * Math.sin(i / 1.59)]), { col: [2.2, 2.1, 2.2], wob: 0 });
  });
}
// where the fork's point is in the same drawing
export const forkAt = (hold, swing = 0, grow = 0) => { const a = hold.angle + swing, L = 470 * (1 + 0.3 * grow); return [hold.hand[0] + L * Math.cos(a), hold.hand[1] + L * Math.sin(a)]; };

// ---- the world ------------------------------------------------------------------------------------------------------------------------
// uA: x the sunset's front (an azimuth: persimmon to the right of it), y impact mode, z the sigil burning, w the head's light
// uB: the head of the line. uC: the knot it left, w its light. uD: the fork, w its light. uK: the held breath before the loose
export const BODY = glsl`
#define STEPS 190
const float TAU = 6.2831853;
const vec3 AXIS = vec3(30., 0., -112.), KEY = vec3(.66, .66, .36);
float fbm3(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise3(p); p = p * 2.03 + 1.7; a *= .5; } return s; }
// the bridge at the axis: deck, arches and piers into the cloud, pierced parapets, lamp posts, two gates. m: 0 deck, 1 stone, 2 lamp
float bridge(vec3 p, out float m) {
  m = 1.;
  float ax = abs(p.x), bound = max(max(ax - 6.5, p.y - 14.), max(p.z - 30., -92. - p.z));
  if (bound > 3.) return bound - 1.;
  float zc = mod(p.z + 7., 14.) - 7.;
  float d = box(vec3(p.x, p.y + .35, p.z + 34.), vec3(3.3, .35, 56.), .06);
  if (d < 1e3) m = 0.;
  float under = max(box(vec3(p.x, p.y + 3.5, p.z + 34.), vec3(2.7, 2.9, 56.), .05), 5.7 - length(vec2(p.y + 7.4, zc)));
  under = min(under, box(vec3(p.x, p.y + 32., abs(zc) - 7.), vec3(2.9, 30., 1.25), .1));
  if (under < d) { d = under; m = 1.; }
  float par = box(vec3(ax - 3.05, p.y - .36, p.z + 34.), vec3(.14, .36, 56.), .03);
  par = max(par, .2 - length(vec2(mod(p.z, .9) - .45, max(abs(p.y - .34) - .1, 0.))));
  par = min(par, box(vec3(ax - 3.05, p.y - .8, p.z + 34.), vec3(.26, .09, 56.), .03));
  par = max(par, p.z - 1.6);
  if (par < d) { d = par; m = 1.; }
  vec3 q = vec3(ax - 3.05, p.y, mod(p.z + 2.5, 5.) - 2.5);
  float post = box(q - vec3(0, .62, 0), vec3(.29, .64, .29), .05);
  post = min(post, box(q - vec3(0, 1.3, 0), vec3(.37, .07, .37), .02));
  post = min(post, box(q - vec3(0, 1.86, 0), vec3(.28, .06, .28), .02));
  post = min(post, capsule(q, vec3(0, 1.9, 0), vec3(0, 2.18, 0), .05));
  post = max(post, p.z - 1.6);
  if (post < d) { d = post; m = 1.; }
  float lamp = box(q - vec3(0, 1.58, 0), vec3(.17, .21, .17), .05);
  lamp = max(lamp, p.z - 1.6);
  if (lamp < d) { d = lamp; m = 2.; }
  for (int i = 0; i < 2; i++) {
    vec3 g = vec3(ax, p.y, p.z - (i == 0 ? -34. : -70.));
    float legs = box(g - vec3(4.1, 3.2, 0), vec3(.85, 5.6, .85), .1);
    float lintel = max(box(g - vec3(0, 9.1, 0), vec3(5.3, 1.5, .7), .1), 3.9 - length(vec2(g.x, (g.y - 6.3) * 1.15)));
    float cap = min(box(g - vec3(0, 10.8, 0), vec3(5.9, .25, 1.), .05), box(g - vec3(4.1, 11.9, 0), vec3(.55, 1., .55), .08));
    cap = min(cap, capsule(g, vec3(4.1, 13., 0), vec3(4.1, 14.6, 0), .12));
    float gate = min(min(legs, lintel), cap);
    if (gate < d) { d = gate; m = 1.; }
  }
  return d;
}
// the world's axis: a tower with no top, ribbed, ledged, a walk that winds round it, its foot a keel of rock in the cloud
// m: 0 wall, 1 ledge, 2 walk, 3 rib, 4 rock
float axis_(vec3 p, out float m) {
  vec3 q = p - AXIS; float r = length(q.xz);
  m = 0.;
  if (r > 36.) return r - 33.;
  float a = atan(q.x, q.z), R = ${AXIS_R}. - .012 * clamp(q.y, 0., 300.);
  if (q.y < -12.) { m = 4.; return (r - (R + 3. - (-12. - q.y) * .42 - 9. * noise3(q * .11))) * .6; }
  float d = r - R;
  float cell = TAU / 16., ar = mod(a, cell) - cell * .5;
  float rib = max(abs(sin(ar) * r) - 1.25, cos(ar) * r - R - 1.7);
  if (rib < d) { d = rib; m = 3.; }
  float ly = mod(q.y + 6., 17.) - 8.5;
  float led = max(r - R - 2.8, abs(ly) - .6);
  led = min(led, max(r - R - 1.9, abs(ly + 1.3) - .35));
  if (led < d) { d = led; m = 1.; }
  float hy = mod(q.y - a / TAU * 46. + 9., 46.) - 23.;
  float walk = max(abs(r - R - 3.8) - 1.6, abs(hy) - .55) * .8;
  if (walk < d) { d = walk; m = 2.; }
  return d;
}
// a tower of the city on its floating rock, base at the origin; m: 0 wall, 1 roof, 2 rock. kind > .5: a needle spire
float tower(vec3 q, float w, float h, float kind, out float m) {
  float k = 1. - .25 * clamp(q.y / h, 0., 1.), d = box(q - vec3(0, h * .5, 0), vec3(w * k, h * .5, w * k), w * .06);
  m = 0.;
  float fl = w * 2.6, ly = q.y - fl * clamp(floor(q.y / fl + .5), 1., max(1., floor(h / fl)));
  float led = box(vec3(q.x, ly, q.z), vec3(w * k * 1.24, w * .12, w * k * 1.24), .03);
  if (led < d) { d = led; m = 1.; }
  vec3 o = q - vec3(0, h, 0);
  float top;
  if (kind > .5) {
    top = max(length(o.xz) - w * 1.08 * (1. - clamp(o.y / (w * 4.2), 0., 1.)), max(-o.y, o.y - w * 4.2)) * .8;
    top = min(top, capsule(o, vec3(0, w * 3.6, 0), vec3(0, w * 5.2, 0), w * .07));
  } else {
    o.y -= w * .62;
    top = smin(length(o * vec3(1, 1.12, 1)) - w * .95, capsule(o, vec3(0, w * .3, 0), vec3(0, w * 2.3, 0), w * .08), w * .9);
  }
  if (top < d) { d = top; m = 1.; }
  if (q.y < .5) {
    float u = clamp(1. + q.y / (w * 4.6), 0., 1.);
    float rk = max(length(q.xz) - w * 1.85 * sqrt(u) - w * 1.1 * (noise3(q * (2.4 / w)) - .5), max(q.y, -q.y - w * 4.6)) * .6;
    if (rk < d) { d = rk; m = 2.; }
  }
  if (d < 1.) d += (noise3(q * 1.3) - .5) * .09; // a hand's wobble in every edge
  return d;
}
// one ring of the city round the axis: radius Rr, n towers, feet about base, size sz. Nothing stands on the bridge's line
vec3 ring(vec3 p, float Rr, float n, float base, float sd, float sz) {
  vec3 o = p - AXIS; float r = length(o.xz);
  if (abs(r - Rr) > 12. * sz) return vec3(abs(r - Rr) - 10. * sz, 0, 0);
  float cell = TAU / n, a = atan(o.x, o.z), i = floor(a / cell), id = mod(i, n);
  float h1 = hash3(vec3(id, sd, 1.)), h2 = hash3(vec3(id, sd, 7.)), h3 = hash3(vec3(id, sd, 13.));
  float ca = (i + .5 + (h1 - .5) * .3) * cell, rr = Rr + (h2 - .5) * 9. * sz;
  vec3 c = AXIS + vec3(sin(ca) * rr, base + 24. * (h1 - .5) * sz + .5 * sin(uT * 1.3 + id * 2.), cos(ca) * rr);
  float edge = (.5 * cell - abs(a - (i + .5) * cell)) * r + 1. + Rr * .012;
  if (abs(c.x) < 17. && c.z > -100.) return vec3(max(edge, 1.), 0, h3);
  vec3 q = p - c;
  q.xz = mat2(cos(ca), sin(ca), -sin(ca), cos(ca)) * q.xz;
  float m, d = tower(q, sz * (1. + 1.5 * h2), sz * (5. + 21. * h3 * h3), hash3(vec3(id, sd, 29.)), m);
  return vec3(min(d, edge), m, h3);
}
vec3 near3(vec3 a, vec3 b) { return a.x < b.x ? a : b; }
vec3 one(vec3 p, vec3 c, float w, float h, float id, float kind) {
  vec3 q = p - c - vec3(0, .35 * sin(uT * 1.6 + id * 3.), 0);
  float b = length(q - vec3(0, h * .3, 0)) - (h * .9 + w * 5.5);
  if (b > 1.) return vec3(b, 0, id);
  q.xz = rot(id * 2.4) * q.xz;
  float m, d = tower(q, w, h, kind, m);
  return vec3(d, m, id);
}
vec3 city(vec3 p) {
  vec3 d = near3(ring(p, 56., 7., -16., 1., 1.15), ring(p, 104., 9., -18., 2., 1.8));
  d = near3(d, ring(p, 190., 13., -20., 3., 2.9));
  // the near ones, set by hand: big shapes at three depths, never a row
  d = near3(d, one(p, vec3(-25., -9., -30.), 2.6, 15., .31, 0.));
  d = near3(d, one(p, vec3(-25., 15., -64.), 2.3, 12., .77, 1.));
  return near3(d, one(p, vec3(-50., -4., -44.), 3.6, 24., .11, 0.));
}
float map(vec3 p) { float m; return min(min(bridge(p, m), axis_(p, m)), city(p).x); }
const vec3 PAPER = vec3(1.03, .93, .72), BLACK = vec3(.07, .035, .17);
// how far the persimmon has been dragged: everything right of the front, on the sheet
float sunAt(vec3 rd) { return step(uA.x + .08 * (noise(vec2(rd.y * 7., 3.)) - .5) - .25 * rd.y, atan(rd.x, -rd.z)); }
float front(vec3 rd) { float d = atan(rd.x, -rd.z) - (uA.x + .08 * (noise(vec2(rd.y * 7., 3.)) - .5) - .25 * rd.y); float torn = d + .022 * noise(vec2(rd.y * 9. - uT * 7., 5.)) - .011; return (.55 * step(abs(torn), .006) + .42 * step(0., torn) * step(torn, .05) + .4 * exp(-max(d, 0.) * 6.) * step(0., d)) * step(abs(uA.x), 1.2); }
// him, for the shadows only: 0 when the way from p to the light passes through him
float cast_(vec3 p, vec3 l) { float s = .08, m; for (int i = 0; i < 56; i++) { float d = bridge(p + l * s, m); if (d < .006) return 0.; s += max(d, .05); if (s > 80.) break; } return 1.; }
float him(vec3 p, vec3 l) { float s = max(0., -dot(p.xz, l.xz) / max(dot(l.xz, l.xz), 1e-4)), y = p.y + l.y * s; return s > .05 && y < 2.9 && length(p.xz + l.xz * s) < .65 + .35 * step(y, 1.5) - .3 * step(2.3, y) ? 0. : 1.; }
vec3 gild(vec3 p, vec3 n, float t, vec3 at, float power, float reach, float solid_) {
  vec3 v = at - p; float d = length(v); vec3 l = v / d;
  if (power <= 0. || dot(n, l) < .16) return vec3(0);
  float f = d < reach ? 1. : d < reach * 2.6 ? .5 : .2;
  if (solid_ > .5 && t < 40.) f *= him(p, l);
  return vec3(.75, .4, .07) * power * f;
}
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  if (uA.y > .5) { // an impact frame: two inks
    if (uA.y > 2.5) return vec4(dot(n, normalize(uB.xyz - p)) > .35 ? vec3(1.02, .5, .08) : vec3(.2, .022, .13), 0);
    bool flip = uA.y > 1.5;
    vec3 c = dot(n, normalize(uD.xyz - p)) > .7 && t < 60. ? PAPER : BLACK;
    return vec4(flip ? PAPER + BLACK - c : c, 0);
  }
  float mb, ma, db = bridge(p, mb), da = axis_(p, ma); vec3 cy = city(p);
  float s = sunAt(rd), key = step(.14, dot(n, KEY)), ink = 1.;
  if (key > .5 && t < 60.) key *= shadow(p + n * .04, KEY, 24.);
  float fr = 1. - abs(dot(n, rd));
  vec3 col, rimC = mix(vec3(.62, .36, .9), vec3(1.5, .82, .28), s);
  if (db <= da && db <= cy.x) {
    if (mb < .5 && n.y > .6 && p.y > -.1) { // the deck: flagstones in courses, the sigil of the loop let into it where he stands
      vec2 g = vec2(p.x / .95 + .5 * mod(floor(p.z / .7), 2.), p.z / .7), f = fract(g) - .5;
      float h = hash3(vec3(floor(g), 3.));
      col = mix(mix(vec3(.155, .085, .31), vec3(.3, .07, .17), s), mix(vec3(.33, .2, .52), vec3(.75, .27, .2), s), key);
      col *= .86 + .28 * h;
      float joint = step(.5 - .03 / .95, abs(f.x)) + step(.5 - .03 / .7, abs(f.y));
      col = mix(col, vec3(.055, .025, .14), min(1., joint) * (1. - smoothstep(18., 60., t)));
      col = mix(col, col * 1.4, step(.5 - .1, f.y) * step(f.y, .47) * step(.4, h));
      float R = length(p.xz), a = atan(p.x, p.z);
      float sig = step(abs(R - 1.72), .05) + step(abs(R - 1.34), .025) + step(abs(fract(a * 14. / TAU) - .5), .04 / max(R, .2)) * step(1.34, R) * step(R, 1.72) + step(abs(R - 1.0 - .28 * fract(a / TAU + .25)), .028);
      col = mix(col, mix(vec3(.62, .36, .16), vec3(2.3, 1.45, .38), uA.z), min(1., sig));
      col += vec3(.5, .28, .07) * uA.z * step(R, 2.3) * step(1.9, R);
      col *= mix(.42, 1., smoothstep(.45, 1.05, length(p.xz / vec2(1., .72))));
      ink = .5;
    } else if (mb > 1.5) { col = vec3(1.85, 1.15, .34); ink = .8; if (abs(fract(p.y * 7.) - .5) > .42) col = vec3(.5, .2, .1); }
    else {
      col = mix(mix(vec3(.12, .06, .27), vec3(.2, .035, .14), s), mix(vec3(.37, .22, .55), vec3(.68, .21, .19), s), key);
      col = mix(col, vec3(.05, .022, .13), step(abs(mod(p.y + .02, .42) - .21), .014) * (1. - smoothstep(14., 50., t)));
      col = mix(col, vec3(1.0, .62, .2), step(abs(p.y - .72), .025) + step(abs(p.y - 1.23), .022) + step(abs(p.y - 10.55), .08));
      col *= .9 + .2 * noise3(p * vec3(2.6, 7., 2.6));
    }
  } else if (da <= cy.x) {
    vec3 q = p - AXIS; float a = atan(q.x, q.z);
    vec3 lo = mix(vec3(.085, .04, .22), vec3(.17, .025, .14), s), hi = mix(vec3(.27, .13, .46), vec3(.66, .15, .17), s);
    col = key > .5 ? hi : lo;
    if (ma > 3.5) { col *= .72 + .45 * step(.5, noise3(q * vec3(.5, .09, .5))); }
    else if (ma > 2.5) col *= 1.22;
    else if (ma > 1.5) col = key > .5 ? mix(vec3(.56, .24, .45), vec3(1.05, .46, .2), s) : mix(vec3(.2, .08, .24), vec3(.34, .07, .15), s);
    else if (ma > .5) col = mix(col * 1.3, vec3(1.0, .62, .2), step(abs(mod(q.y + 6., 17.) - 8.5), .16));
    else if (abs(n.y) < .5) { // tall arched windows, floor over floor
      vec2 w = vec2(a * 16. / TAU * 3., (q.y + 6.) / 5.667), f = fract(w) - .5, i = floor(w);
      float arch = step(abs(f.x), .2) * step(-.3, f.y) * step(length(vec2(f.x * .9, max(f.y - .1, 0.))), .18);
      if (arch > .5) { float on = step(.7, hash3(vec3(i, 9.))); col = on > .5 ? mix(vec3(1.7, 1.05, .28), vec3(1.6, 1.2, .5), s) : col * .4; ink = .4; }
      col *= 1. - .18 * step(abs(f.y + .42), .03);
    }
    col *= .9 + .2 * step(.5, noise3(vec3(a * 26., q.y * .16, 2.)));
    col = mix(col, rimC, step(.7, fr) * .85);
  } else {
    float m = cy.y;
    vec3 wall = key > .5 ? mix(vec3(.24, .14, .47), vec3(.5, .11, .21), s) : mix(vec3(.085, .045, .23), vec3(.17, .025, .14), s);
    vec3 roof = key > .5 ? mix(vec3(.6, .17, .35), vec3(.34, .15, .46), s) : mix(vec3(.25, .058, .22), vec3(.12, .055, .26), s);
    vec3 rock = key > .5 ? mix(vec3(.19, .1, .35), vec3(.36, .08, .17), s) : mix(vec3(.052, .028, .155), vec3(.12, .02, .1), s);
    col = m < .5 ? wall : m < 1.5 ? roof : rock;
    if (m < .5 && abs(n.y) < .5) {
      vec2 w = vec2((abs(n.x) > abs(n.z) ? p.z : p.x) * 1.1, p.y * .62), f = fract(w) - .5, i = floor(w);
      float arch = step(abs(f.x), .17) * step(-.24, f.y) * step(length(vec2(f.x, max(f.y - .08, 0.))), .17);
      if (arch > .5 && hash3(vec3(i, cy.z * 40.)) > .66) { col = vec3(1.6, .96, .28); ink = .4; }
    }
    if (m > 1.5) col *= .75 + .4 * step(.5, noise3(p * vec3(.9, .22, .9)));
    col = mix(col, rimC, step(.72, fr) * step(.0, dot(n, vec3(.66, .2, -.72)) + .2) * .8);
  }
  // the brush: long dry strokes along every face, hatching in what is turned from the light
  float nearK = 1. - smoothstep(20., 80., t);
  float br = noise3(p * (abs(n.y) > .6 ? vec3(4., 4., .5) : vec3(4., .45, 4.)) + 2.2 * noise3(p * 1.1));
  col *= 1. + (step(.6, br) * .16 - step(br, .34) * .13) * nearK;
  if (key < .5) col *= 1. - .36 * step(.66, fract(dot(p, vec3(.8, 2.1, .55)) * 2.4)) * step(.45, noise3(p * 1.7)) * (1. - smoothstep(10., 40., t));
  // the gold: the head of the line wherever it is, the knot it left, the fork before it lets go
  col += gild(p, n, t, uB.xyz, uA.w * (1. - .65 * step(.09, uB.w)), 26., 1.) + gild(p, n, t, uC.xyz, uC.w * .7, 7., 1.) + gild(p, n, t, uD.xyz, uD.w, 3.6, 1.);
  float ha = acos(clamp(dot(rd, normalize(uB.xyz - uEye)), -1., 1.));
  col = mix(col, vec3(2.3, 1.3, .3), step(.68, fr + .12 * noise(p.xy * 1.7)) * min(1., uA.w) * smoothstep(uB.w * 2.6, uB.w * .9, ha));
  // while it is behind the axis it is the only sun there is: broad shadows of the posts and of him, turning like the hands of a clock
  if (t < 60. && uB.w > .09 && p.y > -.3 && p.y < 1.2) {
    float az = clamp((uB.x - 27.) * .03, -1.3, 1.3);
    vec2 away = vec2(-sin(az), cos(az)); // drawn far wider than it is
    float xw = away.x < 0. ? 3.05 : -3.05, sw = (xw - p.x) / (-away.x + (away.x < 0. ? 1e-3 : -1e-3)); // toward the light, to the parapet
    float zh = p.z - away.y * abs(sw);
    float dark = max(step(abs(sw), 1.5), step(abs(sw), 11.) * step(abs(mod(zh + 2.5, 5.) - 2.5), .85));
    float along = dot(p.xz, away), side = abs(p.x * away.y - p.z * away.x);
    float him_ = step(0., along) * step(along, 6.) * step(side, .75 + .1 * along);
    vec2 hd = p.xz - away * 6.6; float ang = atan(hd.y, hd.x);
    him_ = max(him_, step(length(hd), 1.5 + .7 * step(.55, fract(ang * 1.4)))); // the shadow has his mane
    dark = max(dark, him_);
    col = mix(col, mix(col * 1.05 + vec3(.5, .24, .02), col * vec3(.24, .17, .4), dark), min(1., uA.w));
  }
  // the axis itself turns black against the light behind it, with a hot edge
  if (uB.w > .09 && da <= cy.x && db > da) col = mix(col, mix(col * vec3(.5, .4, .7) + step(1.2, col.r) * vec3(1., .6, .1), vec3(2.2, 1.2, .25), step(.66, fr)), smoothstep(.09, .2, uB.w) * .8);
  return vec4(col, ink * (1. - .88 * smoothstep(25., 150., t)));
}
const vec3 SUN = vec3(.47, .035, -.88);
vec3 deckCol(vec3 rd, float s) { // the sea of cloud far under the city: big slow shapes, two tones and a lit lip
  float l = (-42. - uEye.y) / min(rd.y, -.02); vec2 at_ = uEye.xz + rd.xz * l, w = at_ * .011 + vec2(uT * .02, 0.);
  float n = fbm(w + .6 * fbm(w * 1.3)), n2 = fbm(w + .6 * fbm(w * 1.3) + vec2(.06, .1));
  vec3 c = mix(mix(vec3(.09, .045, .24), vec3(.2, .022, .12), s), mix(vec3(.17, .09, .35), vec3(.42, .06, .13), s), step(.48, n));
  c = mix(c, mix(vec3(.5, .26, .47), vec3(1.25, .42, .09), s), step(.035, n - n2) * step(.48, n));
  float gap = length(at_ - uB.xz); // the line's light runs on the cloud under it
  c += vec3(.3, .17, .04) * uA.w * step(gap + 14. * n, 46.);
  return c;
}
// far towers on their rocks as flat shapes: no ink, no windows. az round, y up; 1 inside
float skyline(float az, float y, float n, float sd, float tall) {
  float c = az * n, i = floor(c), x = fract(c) - .5; vec2 h = hash2(vec2(i, sd)), g = hash2(vec2(i + 9., sd));
  float base = -.045 + .035 * (h.x - .5), top = base + tall * (.35 + .65 * g.y * g.y), w = .1 + .14 * h.y;
  float body = step(abs(x), w * (1. - .25 * clamp((y - base) / tall, 0., 1.))) * step(base, y) * step(y, top);
  float roof = step(abs(x), w * 1.25 * (1. - (y - top) * n / .9)) * step(top, y) * step(y, top + .9 / n);
  float keel = step(abs(x), w * 1.5 * (1. - (base - y) * n / .55)) * step(y, base) * step(base - .55 / n, y);
  return max(body, max(roof, keel)) * step(.22, g.x);
}
vec3 skyCol(vec3 rd, float full) {
  float s = sunAt(rd), k = smoothstep(.0, .75, rd.y), sa = acos(clamp(dot(rd, normalize(SUN)), -1., 1.));
  k = (floor(k * 5.) + smoothstep(.75, 1., fract(k * 5.))) / 5.;
  vec3 col = mix(mix(vec3(.36, .17, .52), vec3(1.25, .42, .06), s), mix(vec3(.028, .012, .1), vec3(.13, .012, .13), s), k);
  col *= mix(1., .55, s * smoothstep(.5, 1.25, sa)); // away from the sun the persimmon deepens to wine: his hair stands off it
  if (full > .5) {
    vec3 g = rd * 120.; float h = hash3(floor(g));
    col += step(.99, h) * smoothstep(.4, .08, length(fract(g) - .5)) * smoothstep(.12, .4, rd.y) * (1. - s) * vec3(.9, .8, 1.4);
    float bt = uT - ${(167 / 24).toFixed(5)};
    if (s > .5 && bt > 0.) { // the sun it dragged up: flat rays over the whole sky, a disc in two rings
      float grow = smoothstep(0., .22, bt);
      vec3 r_ = normalize(cross(SUN, vec3(0, 1, 0))), u_ = normalize(cross(r_, SUN));
      float a = atan(dot(rd, u_), dot(rd, r_));
      float ray_ = step(.5, fract(a * 17. / TAU + .08 * sin(a * 5.) - bt * .25));
      col = mix(col, col * vec3(1.55, 1.5, 1.1) + vec3(.2, .09, 0.), ray_ * grow * smoothstep(1.3, .2, sa));
      float R = .19 * grow * (1. + .5 * exp(-bt * 5.));
      col = mix(col, vec3(1.45, .6, .04), step(sa, R * 1.9) * .75);
      col = mix(col, vec3(1.75, .95, .12), step(sa, R * 1.38));
      vec3 disc_ = vec3(2.1, 1.65, .6) - vec3(0, .35, .3) * step(.5, fract(rd.y * 46.)) * step(rd.y, SUN.y); // cut in bars below its middle
      col = mix(col, disc_, step(sa, R));
    }
    for (int i = 0; i < 2; i++) { // banks of cumulus one behind another: a flat shadow, one lit crest
      float f = float(i);
      vec3 q = vec3(rd.x, rd.y * 2.6, rd.z) * (2.4 + 2.2 * f) + vec3(f * 9., f * 4., uT * .025);
      float band = smoothstep(.26, 0., abs(rd.y - (.02 + .2 * f * f))) * .22 - .08 * f;
      float n = fbm3(q) + band + .05 * noise3(q * 7.);
      if (n > .68) {
        vec3 body = i == 0 ? mix(vec3(.19, .09, .38), vec3(.34, .035, .13), s) : mix(vec3(.11, .05, .27), vec3(.2, .02, .14), s);
        if (fbm3(q + vec3(0, .2, 0)) + band < .675) body = i == 0 ? mix(vec3(.62, .3, .6), vec3(1.7, .66, .08), s) : mix(vec3(.34, .16, .48), vec3(.9, .17, .1), s);
        col = mix(body, col, .08);
      }
    }
    float az = atan(rd.x, -rd.z);
    if (abs(rd.y + .02) < .2) {
      col = mix(col, mix(vec3(.25, .12, .43), vec3(.72, .15, .1), s), skyline(az, rd.y, 21., 4., .12));
    }
  }
  if (rd.y < -.05) col = mix(deckCol(rd, s), col, smoothstep(-.13, -.05, rd.y));
  float fr_ = front(rd);
  col = mix(col, mix(vec3(2.0, 1.1, .2), vec3(2.4, 2.0, .9), step(.9, fr_)), min(1., fr_));
  return col;
}
vec4 air(vec3 rd, float t) {
  if (uA.y > .5) {
    if (t < 1e4) return vec4(0);
    vec3 v = normalize((uA.y > 2.5 ? uB.xyz : uD.xyz) - uEye);
    vec2 q = vec2(dot(rd, uRight), dot(rd, uUp)) / dot(rd, uFwd) - vec2(dot(v, uRight), dot(v, uUp)) / dot(v, uFwd);
    float a = atan(q.y, q.x), ray = step(.57, noise(vec2(a * 19., 3.))) * step(.1 + .24 * noise(vec2(a * 41., 7.)), length(q));
    vec3 c = ray > .5 ? BLACK : PAPER;
    if (uA.y > 2.5) return vec4(ray > .5 ? vec3(.2, .022, .13) : mix(vec3(1.5, 1.15, .42), vec3(1.02, .42, .07), step(.3, length(q))), 1);
    return vec4(uA.y > 1.5 ? PAPER + BLACK - c : c, 1);
  }
  vec3 col; float a;
  if (t >= 1e4) { col = skyCol(rd, 1.); a = 1.; }
  else {
    float f = 1. - exp(-max(t - 34., 0.) * .0075);
    a = (floor(f * 7.) + smoothstep(.72, 1., fract(f * 7.))) / 7. * .94; col = skyCol(rd, 0.);
    float mist = smoothstep(-14., -34., uEye.y + rd.y * t + 3. * noise(vec2(atan(rd.x, rd.z) * 40., uT * .3))) * step(18., t);
    col = mix(col, deckCol(rd, sunAt(rd)), mist * (1. - smoothstep(-.06, -.02, rd.y))); a = mix(a, .97, mist);
  }
  // the held breath: the world goes down
  col *= 1. - .5 * uK;
  vec3 him_ = vec3(0, 1.9, 0) - uEye; float hl = length(him_);
  float pool = smoothstep(.86, .985, dot(rd, him_ / hl)) * step(hl + 5., t) * mix(.55, .72, smoothstep(.09, .2, uB.w));
  vec3 behind_ = mix(mix(vec3(.04, .016, .12), vec3(.13, .018, .1), sunAt(rd)), vec3(.95, .45, .3), smoothstep(.09, .2, uB.w)); // behind the axis his side of the world glows, and he is the dark shape on it
  col = mix(col, behind_, pool / max(a + pool * (1. - a), 1e-4)); a += pool * (1. - a);
  float veil = .42 * uK * step(9., t);
  col = mix(col, vec3(.02, .008, .07), veil / max(a + veil * (1. - a), 1e-4)); a += veil * (1. - a);
  // the light at the head of the line: what stands in front of it hides it, so behind the axis only its glow comes round the stone
  vec3 hv = uB.xyz - uEye; float hd = length(hv), ang = acos(clamp(dot(rd, hv / hd), -1., 1.)), R = uB.w;
  float ragged = ang * (1. + .28 * (noise(vec2(atan(rd.y - hv.y / hd, rd.x - hv.x / hd) * 7., uT * 5.)) - .5));
  float wide = step(.09, R);
  float g = uA.w * step(hd * .92, t) * (wide * (.5 * step(ragged, R * .74) + .34 * step(ragged, R) + .22 * step(ragged, R * 1.4)) + .55 * exp(-ang * ang / (R * R * .12)) + .3 * exp(-ang / (R * .9)));
  // shafts off the hidden head, over the far city: they wheel as it goes round behind the stone
  float phi = atan(rd.y - hv.y / hd, rd.x - hv.x / hd);
  float ray_ = step(.56, noise(vec2(cos(phi), sin(phi)) * 7. + vec2(uB.x * .11, uB.z * .07)));
  g += uA.w * smoothstep(.11, .25, R) * step(46., t) * ray_ * .24 * exp(-ang * 2.2) * smoothstep(R * .9, R * 1.9, ang);
  g = clamp(g, 0., .92);
  return vec4(mix(col, mix(vec3(1.7, .72, .12), vec3(2.4, 1.8, .7), step(.62, g)), g / max(a + g, 1e-4)), 1. - (1. - a) * (1. - g));
}`;

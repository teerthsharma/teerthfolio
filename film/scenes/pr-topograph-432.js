// The Sexton, keeper of the cathedral's doors. A cathedral as big as a city with every door open and things coming through;
// one strike of the ring, and 145 bolts shoot home in a wave towards the lens until only the needed door stays open.
import * as S from "../cast/sexton.js";
import { sealHead } from "../cast/seal-head.js";
import { beast, thing, claw } from "../cast/sexton-dark.js";
import { city, elevation } from "../cast/sexton-city.js";
import { BRASS, INK, key, staff } from "../cast/sexton-keys.js";
import * as N from "../cast/sexton-set.js";
import * as G from "../cast/sexton-stage.js";
import { HIT, PALACE, SLAM, state, view } from "../cast/sexton-space.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { at, march, space, stand as inSpace } from "../space.js";
import { strike as blown } from "../strike.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [643, 606]; // the pup in the plates
// plates 00-02 were taken before the world's camera had settled
const plate = (F, t) => F.plates[3 + (Math.floor(t * 8) % (F.plates.length - 3))];
const STRIKE = 9.0, BACK = 15.6;
const HITS = [[2.45, 16], [STRIKE, 38, 0.3], [9.75, 20, 0.2], [11.3, 5], [11.56, 6], [11.82, 7], [12.08, 9], [HIT, 22], [SLAM, 34, 0.25], [BACK, 10]];
// the butt on the floor (after its own drawn frames, so the shock only), and the last gate home
const BLOWS = [
  { t: STRIKE + 2 / 24, x: 663, y: 668, k: 1.25, col: "#ffe09a", ink: "#08040f", flat: 0, chips: 22 },
  { t: SLAM, x: 905, y: 365, k: 0.5, col: "#ffe09a", ink: "#08040f", cut: 0.37, chips: 10, lines: 0 },
];

const AIR = `
// the nave's air: dark vault overhead, brass morning at the vanishing point uB.xy, slow shafts; uB.z dims the lot
void main() {
  vec2 p = sheet(), c = p - uB.xy; float n = fbm9(p * .004 + vec2(uT * .02, 0.)), d = length(c * vec2(1., 1.25));
  vec3 col = mix(vec3(.045, .022, .09), vec3(.2, .13, .32), smoothstep(-420., 80., c.y + 160. * (n - .5)));
  col += vec3(1.05, .68, .3) * exp(-d / 210.) * .75 * uK;
  float a = atan(c.x, c.y + 40.), ray = smoothstep(.48, .78, noise(vec2(a * 11., uT * .3)));
  col += vec3(.75, .5, .45) * ray * .2 * smoothstep(900., 60., d) * uK;
  col *= .82 + .34 * n;
  o = vec4(col * (1. - uB.z), 1);
}`;

const DUST = `
// brass motes hanging in the shafts
void main() {
  vec2 p = sheet(); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float s = 70. + 66. * float(L); vec2 q = p + vec2(18. * sin(uT * .5 + float(L)), uT * (9. + 12. * float(L)));
    vec2 i = floor(q / s), h = hash2(i + float(L) * 31.); if (h.x > .4) continue;
    float d = length((q / s - i - .5 - (h - .5) * .7) * s), z = 1. + 1.7 * hash(i + 4.) * (1. + float(L) * .6);
    c += (smoothstep(z, z * .3, d) * vec3(1.9, 1.3, .6) + vec3(.5, .3, .1) * exp(-d / (z * 3.))) * (.55 + .45 * sin(uT * 5. + h.y * 40.));
  }
  o = vec4(c * uK, 0);
}`;

const HAZE = `
// low violet smoke: uB.z is its height on the sheet, uB.w how fast it thickens downward
void main() {
  vec2 p = sheet(), q = p * vec2(.004, .009) + vec2(uT * .09, 0.);
  float n = fbm9(q + 1.7 * vec2(fbm(q * 2. - uT * .12), fbm(q * 2. + 4.)));
  float a = smoothstep(.4, .8, n + uB.w * (p.y - uB.z) / 360.) * uA.a;
  o = vec4(uA.rgb * a * (.6 + .9 * smoothstep(.55, .9, n)), a);
}`;

const GLOOM = `
// darkness with one flame in it at uB.xy; uB.z is its reach
void main() {
  vec2 p = sheet(), c = p - uB.xy; float d = length(c * vec2(1., 1.15)) * (.92 + .16 * fbm(p * .012 + uT * .2));
  float a = smoothstep(uB.z * .35, uB.z * 1.5, d) * uK;
  vec3 warm = vec3(.5, .22, .05) * exp(-d / (uB.z * .42)) * .5;
  o = vec4(vec3(.018, .008, .038) * a + warm, a);
}`;

const NIGHT = `
// the day closing round one spot: violet dark over the plate, clear within uB.z of uB.xy
void main() {
  vec2 p = sheet(), c = p - uB.xy; float d = length(c * vec2(1., 1.25)) * (.86 + .28 * fbm(p * .009 + uT * .35));
  float a = smoothstep(uB.z, uB.z * 2.2, d) * uA.a;
  o = vec4(uA.rgb * (.55 + .6 * fbm(p * .004 - uT * .1)) * a, a);
}`;

const place = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 700) * k, k];
const quad = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const air = (F, t, cam, vp, dim = 0, k = 1) => F.sky("AIR", { t, k, b: [vp[0], vp[1], dim, 0], ...cam });
const dust = (F, t, k = 1) => F.sky("DUST", { t, k, blend: "add" });
const haze = (F, t, y, a = 0.8, col = "#4b2378", cam = {}) => F.sky("HAZE", { t, a: col, aa: a, b: [0, 0, y, 1.1], blend: "over", ...cam });
// a sharp spindle of light
const glint = (P, x, y, L, ang, w, a = 1) => { const c = Math.cos(ang), s = Math.sin(ang); P.line([[x - c * L, y - s * L], [x, y], [x + c * L, y + s * L]], [0, w, 0], [2.6, 2.1, 1.2], { add: 1, soft: w, a1: a, wob: 0 }); };
function cracks(P, x, y, g, n = 11, squash = 0.3, col = [2.2, 1.6, 0.7]) {
  if (g <= 0) return;
  for (let i = 0; i < n; i++) {
    let a = (i / n) * 6.283 + 0.4 * hash(i), X = x, Y = y;
    const q = [[X, Y, 1]];
    for (let k = 0; k < 6; k++) { const L = (70 + 70 * hash(i * 7 + k)) * g; a += (hash(i * 13 + k) - 0.5) * 0.9; X += Math.cos(a) * L; Y += Math.sin(a) * L * squash; q.push([X, Y, 1]); }
    P.line(q, [11, 6, 0], INK, { wob: 0 });
    P.line(q, [5, 2.6, 0], col, { wob: 0 });
  }
}

// ---- things in the doorways of a nave: which doors, how far out
const out = (d) => d.i < 13 && hash(d.n + 5) > 0.12;
// pull(d) 0..1 drags what stands in a door back through it, squeezed toward the doorway. On twos each one crawls and lunges
// walk(d) 0..1 brings it out into the aisle, toward the lens; near: no one closer to the lens than this; no crawlers where one
// would lie behind the keeper as a ribbon
const come = (P, p, t, t0, size = 1, pull = () => 0, splay = 0, { walk = () => 0, near = 250, crawl = true } = {}) => (d) => {
  if (!out(d)) return;
  const q = twos(t), h = (k) => hash(d.n * 7 + k), back = pull(d), e = outCubic(ramp(t0 + 0.6 * h(1), t0 + 0.9 + 0.6 * h(1), q)) * (1 - 0.55 * back);
  const march = walk(d), z = d.z + N.DW * (0.25 + 0.4 * h(2)) - 260 * march, sway = Math.sin(q * (2 + 2 * h(3)) + d.n);
  if (e <= 0.02 || back >= 0.97 || p.depth(d.s * N.W, z) <= near) return;
  const g = [0, 0, 1, 1, 0.8, 0.35][Math.floor(q * 12 + 6 * h(9)) % 6];
  const rim = ["#8a5bd0", "#c08cf0", "#6a4ab8"][d.n % 3], detail = z - p.cz < 1900 ? 1 : 0;
  const [wx, wy] = N.jamb(d, splay).at(p, N.DW / 2, 120);
  const X = d.s * (N.W - 150 * march);
  P.with((x, y) => [wx + (x - wx) * (1 - 0.88 * back), wy + (y - wy) * (1 - 0.45 * back)], () => {
    if (h(4) < 0.16) { // only an arm so far, groping out along the wall
      const [x, y] = p(d.s * (N.W - 40 - 170 * e - 70 * g), 130 + 200 * h(5) + 14 * sway, z);
      claw(P, { x, y, ang: -d.s * (1.45 + 0.35 * g), s: 0.95 * p.k(z, d.s * N.W), curl: 0.65 - 0.55 * g, t: q, seed: d.n, arm: 230, rim, flip: -d.s });
      return;
    }
    const cast = (d.n * 3 + (d.n >> 2)) % 5, kind = !crawl && cast === 1 ? 2 : cast, big = size * (0.66 + 0.55 * h(5));
    if (kind === 4) { // on the wall above its door
      const [x, y] = p(d.s * (N.W - 30 - 60 * g), 170 + 90 * h(6) + 30 * g, z);
      beast(P, { kind, x, y, s: 0.9 * big * p.k(z, d.s * N.W) * e, t: q, seed: d.n + 2, g, face: -d.s, rim, detail });
      return;
    }
    const [x, y] = p(X + d.s * (30 - (150 + 100 * h(6)) * e - 160 * g) + 10 * sway, 0, z - 120 * g), k = big * p.k(z, d.s * N.W) * (0.5 + 0.5 * e);
    P.fill(Array.from({ length: 14 }, (_, i) => [x + 190 * k * Math.cos(i / 2.23), y + 4 + 34 * k * Math.sin(i / 2.23)]), { col: "#05020a", a1: 0.7, soft: 14 * k + 2 });
    if (kind === 0) thing(P, { x, y, s: k, t: q, seed: d.n + 2, reach: e * (0.15 + 0.85 * g), face: -d.s, rim, detail });
    else beast(P, { kind, x, y, s: k * (kind === 2 ? 0.9 : 1), t: q, seed: d.n + 2, g, face: -d.s, rim, detail });
  });
};
const halo = (P, x, y, rx, ry, col = [1.5, 0.9, 0.36], add = 1, a = 1) => P.fill(Array.from({ length: 14 }, (_, i) => [x + rx * Math.cos(i / 2.23), y + ry * Math.sin(i / 2.23)]), { col, add, soft: rx * 0.8, a1: 0.55 * a });
// acting in full()'s coordinates: hem 700, centre 640
const acting = (t, keys, o = {}) => act(t, { x: 640, foot: 700, top: 70, keys, snap: 4, wind: 0.5, ...o });
// the ring's path, left hanging for a frame or two where it swung: from [x, y] through a control point to [x1, y1]
function smear(P, [x0, y0], [cx, cy], [x1, y1], r, a = 1) {
  const at = (u, k) => [mix(mix(x0, cx, u), mix(cx, x1, u), u), mix(mix(y0, cy, u), mix(cy, y1, u), u) + k];
  for (const [k, w, al] of [[-0.8, 0.3, 0.8], [-0.3, 0.55, 0.9], [0.25, 0.4, 0.75], [0.75, 0.22, 0.65]]) P.line(Array.from({ length: 9 }, (_, i) => at(i / 8, k * r)), [0, r * w * 0.5, r * w], [2.4, 1.8, 0.8], { a1: al * a, wob: 0 });
  for (const u of [0.35, 0.7]) { const [x, y] = at(u, 0); P.line(Array.from({ length: 25 }, (_, i) => [x + r * Math.cos((i / 24) * 6.283), y + r * Math.sin((i / 24) * 6.283)]), [7, 7], [1.8, 1.3, 0.55], { a1: u * a, wob: 0 }); }
}
// the seal in the nave, feet on the floor
const stand = (P, p, t, X, Z, o = {}) => {
  const [x, y] = p(X, 0, Z), k = (p.k(Z, X) * 290 * (o.size ?? 1)) / 630;
  P.fill(Array.from({ length: 14 }, (_, i) => [x + 250 * k * Math.cos(i / 2.23), y + 6 + 42 * k * Math.sin(i / 2.23)]), { col: "#0a0414", a1: 0.75, soft: 8 });
  P.with(place(x, y, k), () => P.with(acting(t, o.keys), () => S.full(P, { t: twos(t), rim: "#ffd27a", ...o })));
};

// ---- the doors locking: far to near, a pair at a time, each leaf swings shut and its five bolts shoot. The near pairs take their time
// the near leaves stand flung back along the wall, out of the sightline, and sweep right across to shut
const SPLAY = 0.95, SWUNG = 1.9, LOCK0 = 10.65;
const BEATS = [11.3, 11.56, 11.82, 12.08, 12.34]; // when the near pairs strike home
const shutAt = (d) => (d.i >= 5 ? LOCK0 + (14 - d.i) * 0.06 : 11.3 + (4 - d.i) * 0.26) + (d.s > 0 ? 0.03 : 0);
const locking = (t) => (d) => {
  const near = d.i <= 4, a = t - shutAt(d), u = ramp(near ? -0.29 : -0.21, 0, a);
  return { splay: SPLAY, dim: ramp(0.2, 0.55, a), theta: a < 0 ? (near ? (SPLAY + Math.PI) * (1 - u ** 1.6) : SWUNG * (1 - u * u)) : 0.09 * Math.exp(-a * 14) * Math.abs(Math.sin(a * 30)), bolts: ramp(0.01, 0.2, a), lit: a < 0 ? 0 : Math.exp(-Math.max(0, a - 0.1) * 9) };
};
// each bolt strikes its keeper: a short spray of sparks at the head of it
function sparks(P, p, d, age) {
  const J = N.jamb(d, SPLAY), k = p.k(d.z, d.s * N.W);
  for (let i = 0; i < N.BOLTS; i++) {
    const a = age - 0.04 - 0.038 * i;
    if (a < 0 || a > 0.14) continue;
    const [x, y] = J.at(p, -28, N.boltY(i)), f = 1 - a / 0.14;
    for (let j = 0; j < 6; j++) {
      const g = (j / 6) * 6.283 + hash(d.n * 9 + i * 5 + j), r0 = (10 + 70 * a * 7) * k, r1 = r0 + (14 + 30 * hash(j + i)) * k * f;
      P.line([[x + r0 * Math.cos(g), y + r0 * Math.sin(g)], [x + r1 * Math.cos(g), y + r1 * Math.sin(g)]], [0, 5 * k * f + 1, 0], [2.6, 2.1, 1.1], { wob: 0 });
    }
    P.fill([[x, y - 16 * k * f, 1], [x + 4 * k, y - 4 * k], [x + 16 * k * f, y, 1], [x + 4 * k, y + 4 * k], [x, y + 16 * k * f, 1], [x - 4 * k, y + 4 * k], [x - 16 * k * f, y, 1], [x - 4 * k, y - 4 * k]], { col: [2.8, 2.4, 1.5], wob: 0 });
  }
}

// ---- the keeper's arm, driven: grip and elbow in full()'s coordinates, the ring following
const arm = (gx, gy, ex, ey, ang, { above = 150, R = 126, below = 310, hand = [398, 292] } = {}) => ({ grip: [gx, gy], elbow: [ex, ey], ang, above, below, R, hand, ring: [gx + Math.sin(ang) * (above + R * 0.92), gy - Math.cos(ang) * (above + R * 0.92)], butt: [gx - Math.sin(ang) * below, gy + Math.cos(ang) * below] });

// the standing pose with the staff held out, so the ring and its keys stay clear of the face
const OUT = 46;
const held = (lift) => { const p = S.pose(lift); return { ...p, grip: [p.grip[0] + OUT, p.grip[1]], ring: [p.ring[0] + OUT, p.ring[1]] }; };

// the keeper beats the time: the ring drawn up before each strike and jabbed down on it; c 0..1 closes the free hand
const jab = (u, d, c = 1) => arm(858 + 16 * d - 6 * u, 402 - 96 * u + 34 * d, 780, 390 - 46 * u + 16 * d, 0.15 - 0.06 * u + 0.44 * d, { above: 178 - 40 * u, R: 104, hand: [mix(392, 548, c), mix(250, 340, c)] });
const beating = (q, beats) => [beats.reduce((v, b) => Math.max(v, smooth(b - 0.2, b - 0.09, q) * (1 - ramp(b - 0.06, b, q))), 0), beats.reduce((v, b) => (q >= b - 1e-3 ? Math.exp(-(q - b) * 7) : v), 0)];

// ---- the change, one thing at a time: m 0 the pup's face, then the body stretches up, hem, crown, ring, colour
const PUPFORM = [[606, 632], [576, 650], [556, 668], [522, 678], [500, 700], [548, 704], [586, 712], [694, 712], [732, 704], [780, 704], [774, 664], [730, 678], [706, 650], [674, 632]];
const ROBEFORM = [[610, 218], [562, 248], [546, 320], [530, 460], [496, 600], [462, 696], [560, 708], [720, 708], [818, 696], [784, 600], [750, 460], [734, 320], [718, 248], [670, 218]];
const stretch = (m) => outBack(ramp(0.2, 0.6, m));
const headAt = (m, feet, s) => feet - 538 * s * mix(0.17, 1, stretch(m));
function body(P, m, cx, feet, s) {
  const u = stretch(m), lit = clamp(ramp(0.14, 0.45, m)), k = clamp((u - 0.45) / 0.5);
  P.with((x, y) => [cx + (x - 640) * s, feet + (y - 700) * s, s], () => {
    const q = PUPFORM.map(([x, y], i) => [mix(x, ROBEFORM[i][0], u), mix(y, ROBEFORM[i][1], u)]);
    const oval = (x, y, rx, ry) => Array.from({ length: 12 }, (_, i) => [x + rx * Math.cos(i * 0.524), y + ry * Math.sin(i * 0.524)]);
    P.fill(q, { col: [0.9, 0.55, 1.6], add: 1, soft: 22, a1: 0.6 * lit, wob: 4 });
    P.fill(q, { col: "#e9eef8", col2: "#9fb0d0", grad: [610, mix(640, 300, u), 680, 710], hard: 0.6, ink: "#2a2040", inkW: 3, wob: 3 });
    if (lit > 0) P.fill(q, { col: [1.5, 1.1, 0.62], col2: [0.5, 0.28, 0.75], grad: [640, 200, 640, 700], a1: lit, ink: "#fff0c0", inkW: 3, wob: 4 });
    if (k <= 0) { // still the pup: belly and fore flippers
      P.fill(oval(640, 682, 46, 24), { col: "#fbf3df", a1: 1 - lit });
      for (const d of [-1, 1]) P.fill([[640 + d * 52, 668, 1], [640 + d * 120, 700], [640 + d * 92, 712], [640 + d * 40, 692]], { col: "#7f9bcc", a1: 1 - 0.6 * lit, ink: "#2a2040", inkW: 3 });
      return;
    }
    for (const d of [-1, 1]) for (const f of [[[616, 392], [606, 540], [590, 696]], [[580, 420], [540, 550], [502, 690]]]) P.line(f.map(([x, y]) => [640 + d * (x - 640), y]), [1, 9, 3], [0.32, 0.16, 0.55], { wob: 0, a1: k });
    for (const y of [454, 528, 604]) S.clasp(P, 640, y, 16 * k + 0.1);
  });
}
// the fore flippers, flung wide as the body stands up, grow cloth and become the two bell sleeves, then fold to the chest
function arms(P, t, m, cx, feet, s) {
  const grow = ramp(0.2, 0.42, m), fold = smooth(0.74, 0.92, m), fling = outBack(ramp(0.22, 0.52, m));
  if (grow <= 0 || m > 0.9) return;
  P.with((x, y) => [cx + (x - 640) * s, feet + (y - 700) * s, s], () => {
    for (const d of [-1, 1]) {
      const S0 = [640 + d * 78, mix(660, 286, stretch(m))], H = [640 + d * mix(mix(110, 262, fling), 70, fold), mix(mix(700, 236, fling), 430, fold)];
      const E = [640 + d * mix(mix(100, 172, fling), 168, fold), mix(mix(690, 350, fling), 420, fold)];
      const b = S.sleeve(P, S0, E, H, { w: mix(14, 34, grow), flare: mix(30, 108, grow), droop: 70 * grow, open: 0.2, rim: "#ffe09a", t });
      // the wrist sits inside the bell and the near lip is drawn over it
      S.palm(P, [b.mouth[0] + b.d[0] * 8, b.mouth[1] + b.d[1] * 8], Math.atan2(b.d[0], -b.d[1]), mix(0.7, 0.95, grow), d);
      b.front();
    }
    // the capelet, over both shoulder joints
    const y = mix(660, 286, stretch(m)), k = mix(0.3, 1, grow);
    const cape = [[0, -46], [62, -34], [118, 2], [142, 58, 1], [98, 40], [62, 72, 1], [28, 44], [0, 52, 1], [-28, 44], [-62, 72, 1], [-98, 40], [-142, 58, 1], [-118, 2], [-62, -34]].map(([x, v, c]) => [640 + x * k, y + v * k, c]);
    P.fill(cape, { col: "#5f4a76", col2: "#9d84b3", grad: [720, y + 60, 570, y - 40], hard: 0.8, ink: INK, inkW: 3.4, rim: "#ffe09a", rimW: 7, rimDir: [0.85, -0.5] });
    P.line(cape.slice(3, 12).map(([x, v]) => [x, v - 7]), [2, 5, 5, 5, 2], BRASS.base);
  });
}
// a violet collar with a brass edge, so the head sits in the robe and does not float over it
function collar(P, cx, y, k) {
  const q = [[cx - 74 * k, y - 34 * k, 1], [cx - 24 * k, y + 2 * k], [cx, y + 8 * k], [cx + 24 * k, y + 2 * k], [cx + 74 * k, y - 34 * k, 1], [cx + 112 * k, y + 38 * k], [cx + 46 * k, y + 70 * k], [cx, y + 92 * k, 1], [cx - 46 * k, y + 70 * k], [cx - 112 * k, y + 38 * k]];
  P.fill(q, { col: "#5f4a76", col2: "#37274d", grad: [cx - 80 * k, y, cx + 80 * k, y + 60 * k], hard: 0.8, ink: INK, inkW: 3 });
  P.line([q[9], q[8], q[7], q[6], q[5]], [3, 6 * k + 1, 6 * k + 1, 3], BRASS.base);
  S.clasp(P, cx, y + 40 * k, 17 * k);
}
function morph(P, t, m, cx, feet, s, glare = 0.55) {
  const sy = mix(0.17, 1, stretch(m)), sx = mix(1.25, 1, ramp(0.2, 0.6, m));
  const shape = (x, y) => [cx + (x - 640) * s * sx, feet + (y - 700) * s * sy, s];
  const hy = headAt(m, feet, s), hk = s * S.HK, head = (x, y) => [cx + (x - 640) * hk, hy + (y - 232) * hk, hk];
  const gold = (i, a = 1) => P.with((x, y) => shape(x + (i < 3 ? 0 : OUT), y), () => (i < 3 ? (d) => d() : (d) => S.rigid(P, [832, 402], d))(() => { const q = S.SILHOUETTE[i]; P.fill(q, { col: [1.3, 0.75, 1.9], add: 1, soft: 22, a1: 0.6 * a, wob: 5 }); P.fill(q, { col: [1.5, 1.1, 0.62], col2: [0.5, 0.28, 0.75], grad: [640, 200, 640, 700], a1: a, ink: "#fff0c0", inkW: 3, wob: 4 }); }));
  halo(P, cx, mix(hy, feet - 320 * s * sy, ramp(0.2, 0.6, m)), 90 + 200 * s * ramp(0.2, 0.6, m), 90 + 300 * s * ramp(0.2, 0.6, m), [0.9, 0.6, 1.6], 1, glare * ramp(0, 0.1, m));
  body(P, m, cx, feet, s);
  arms(P, twos(t), m, cx, feet, s);
  if (m > 0.55) { gold(1); P.with(shape, () => P.line([[462, 694], [512, 704], [566, 708], [640, 700], [714, 708], [768, 704], [818, 694]], [3, 9, 3], [2.6, 2.2, 1.3], { wob: 0 })); }
  if (m < 0.66) P.with(head, () => sealHead(P, { t: twos(t), pal: S.PAL, open: 0, low: 0, four: false, grin: 0, rim: "#ffe09a" }));
  else P.with(head, () => S.face(P, { t: twos(t), expression: "calm", rim: "#ffe09a" }));
  if (m > 0.34 && m <= 0.9) collar(P, cx, hy + 150 * hk, s * ramp(0.34, 0.5, m) * 1.25);
  if (m > 0.78) { gold(3); gold(4); }
  if (m > 0.66 && m < 0.78) glint(P, cx, hy - 150 * hk, 190 * s * (1 - ramp(0.66, 0.78, m)) + 20, 0, 6);
  if (m > 0.9) { const u = ramp(0.9, 1, m); P.with((x, y) => [cx + (x - 640) * s, feet + (y - 700) * s, s], () => S.full(P, { t: twos(t), lift: 0, pose: held(0), burst: 0.3 * u, wind: 2.5, rim: "#ffe09a" })); }
}

// ---- the swing lands: a drawing of its own, in two inks
const BLACK = "#08040f", WHITE = "#f6f1ff";
// whatever draw() paints comes out black or white by how dark it was; glows and soft shadows are left out
function twoTone(P, draw, flip = false) {
  const from = P.queue.length;
  draw();
  const ink = (c) => (0.3 * rgb(c)[0] + 0.55 * rgb(c)[1] + 0.15 * rgb(c)[2] < 0.45 !== flip ? BLACK : WHITE);
  for (const q of P.queue.slice(from)) Object.assign(q, { a1: q.soft > 2 || q.add || q.a1 < 1 ? 0 : 1, col: ink(q.col ?? BLACK), col2: undefined, ink: BLACK, shade: undefined, rim: undefined, add: 0, tex: 0 });
}
function ground(P, hx, hy) {
  P.fill(quad(-300, -300, 1580, 1020), { col: WHITE, wob: 0 });
  for (let i = 0; i < 30; i++) {
    const g = (i / 30) * 6.283 + 0.15 * hash(i), r = 300 + 170 * hash(i + 4), w = 7 + 20 * hash(i + 8);
    P.line([[hx + r * Math.cos(g), hy + r * Math.sin(g)], [hx + 1100 * Math.cos(g), hy + 1100 * Math.sin(g)]], [0, w], BLACK, { wob: 0 });
  }
}
function star(P, hx, hy, k = 1) {
  const s = (q, col, o) => P.fill(Array.from({ length: 24 }, (_, i) => { const g = (i / 24) * 6.283, r = k * q * (i % 2 ? 38 : 100 + 95 * hash(i + 3)); return [hx + r * Math.cos(g), hy + r * Math.sin(g), 1]; }), { col, wob: 0, ...o });
  s(1, WHITE, { ink: BLACK, inkW: 9 });
  s(0.4, BLACK);
  s(0.22, WHITE);
}
const PLAIN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
function impact(P, keeper) {
  const [hx, hy] = [812, 372]; // where the ring meets it
  ground(P, hx, hy);
  twoTone(P, () => beast(P, { kind: 2, x: 905, y: 575, s: 0.85, t: 9.75, seed: 21, g: 0.1, face: -1 }));
  // the way the ring came: up from behind his head, over, and down into it
  const way = [[330, 190], [500, 40], [700, 90], [800, 250], [hx, hy]];
  P.line(way, [0, 20, 52, 74, 20], BLACK, { wob: 0 });
  P.line(way.map(([x, y]) => [x + 4, y - 12]), [0, 3, 9, 12, 0], WHITE, { wob: 0 });
  twoTone(P, () => keeper(P));
  star(P, hx, hy);
}

// what the release lifts off the floor: loose pages and keys flung up and out, side 0 behind him and 1 in front
function lifted(P, a, x, y, side) {
  for (let i = side; i < 30; i += 2) {
    const h = (k) => hash(i * 11 + k), d = i % 4 < 2 ? -1 : 1, u = outCubic((a - 0.02) * (1.7 + h(1)));
    const X = x + d * (250 + 520 * h(2)) * (0.5 + 0.5 * u), Y = y + 40 * side - (60 + 520 * h(3)) * u, g = d * (h(4) * 2 + a * (3 + 5 * h(5))), s = (side ? 1.05 : 0.8) * (0.7 + 0.6 * h(6));
    if (side && Math.abs(X - 520) < 170 && Y < 500) continue; // never across his face
    if (i % 6 < 2) { key(P, [X, Y], g, 120 * s, { tip: i % 4 ? "bit" : "bow", base: true, w: 13 * s, r: 24 * s, rim: "#ffe09a", mat: BRASS }); continue; }
    const w = 44 * s * (0.25 + 0.75 * Math.abs(Math.cos(a * 11 + i))), v = 30 * s, c = Math.cos(g), n = Math.sin(g);
    const at2 = (px, py, sharp = 1) => [X + px * c - py * n, Y + px * n + py * c, sharp];
    P.fill([at2(-w, -v), at2(0, -v * 0.72, 0), at2(w, -v), at2(w, v), at2(0, v * 1.25, 0), at2(-w, v)], { col: "#fff2d0", col2: "#c9a070", grad: [X, Y - v, X, Y + v], ink: INK, inkW: 2.6, wob: 0 });
    for (const py of [-0.35, 0.05, 0.45]) P.line([[...at2(-w * 0.66, v * py)], [...at2(w * 0.6, v * py)]], [2.4 * s, 2.4 * s], "#6a4a58", { wob: 0 });
  }
}
// the four frames before the blow: his eyes, filling the sheet, the morning off the floor coming up his face
function eyes(F, t, a) {
  const k = 4.7 + 2.2 * (a + 0.22);
  F.cels((P) => {
    P.fill(quad(-300, -300, 1580, 1020), { col: "#14062e", wob: 0 });
    for (let i = 0; i < 46; i++) { const x = hash(i) * 1400 - 60, y = 900 - ((hash(i + 7) + (a + 0.3) * 5) % 1) * 1100; P.line([[x, y], [x, y - 90 - 220 * hash(i + 3)]], [0, 3 + 9 * hash(i + 5)], i % 3 ? [0.75, 0.32, 1.7] : [1.8, 1.15, 0.45], { add: 1, a1: 0.8, wob: 0 }); }
    P.with(place(640, 320 + 545 * k, k), () => S.full(P, { t: twos(t), pose: held(1), lift: 1, free: 1, clench: true, expression: "power", pitch: -0.08, wind: 2.4, rim: "#ffd27a" }));
  }, { x: 640, y: 360, zoom: 1, roll: 0.055 });
  return { bloom: 0.9, vig: 0.5 };
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its dock. The diamond on the post opens like a keyhole, a brass seal writes itself under the pup, the day closes
  [0, (F, t) => {
    const k = smooth(0.35, 1.3, t), dark = smooth(0.5, 1.3, t), z = mix(1, 1.75, inCubic(ramp(0.2, 1.5, t)) * 0.4 + 0.6 * k);
    const cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 90, k), zoom: z };
    F.sky("PLATE", { t, tex: plate(F, t), aa: 0, ...cam });
    F.sky("NIGHT", { t, a: "#24095a", aa: 0.93 * dark, b: [PUP[0], PUP[1], 88, 0], blend: "over", ...cam });
    F.cels((P) => {
      const g = outBack(ramp(0.55, 1.15, t));
      N.seal(P, PUP[0], 650, 190 * g, { rot: t * 0.9, squash: 0.3, a: ramp(0.55, 0.8, t), w: 0.8 });
      const e = ramp(0.7, 1.1, t);
      if (e > 0) { glint(P, 640, 266, 130 * e, 1.571, 9 * e); glint(P, 640, 266, 90 * e, 0, 6 * e); }
    }, cam);
    dust(F, t, dark);
    return { bloom: 0.3 + 0.6 * dark, vig: 0.45 * dark, grain: 0.035 * dark, fringe: 0.012 * dark, sat: mix(1, 1.05, dark), knee: mix(1.05, 0.72, dark) };
  }],
  // keys come wheeling out of the seal; the pup is a shape of light that stands up into the keeper
  [1.3, (F, t) => {
    const a = t - 1.3, g = outBack(ramp(0.15, 0.95, a)), cam = { x: 643, y: mix(516, 430, smooth(0.0, 0.42, a)), zoom: mix(1.75, 1.3, smooth(0.0, 0.5, a)), roll: -0.04 * a };
    F.sky("PLATE", { t, tex: plate(F, t), aa: 0, ...cam });
    F.sky("NIGHT", { t, a: "#1c0748", aa: 0.93 + 0.05 * smooth(0.2, 0.8, a), b: [PUP[0], PUP[1], Math.max(1, 88 * (1 - smooth(0.0, 0.28, a))), 0], blend: "over", ...cam });
    F.cels((P) => {
      N.seal(P, PUP[0], 660, 200 + 60 * a, { rot: 1.2 + t * 1.6, squash: 0.3 });
      P.fill(quad(PUP[0] - 120 * g - 20, -300, PUP[0] + 120 * g + 20, 660), { col: [0.9, 0.55, 1.6], add: 1, soft: 90, a1: 0.4 });
      const home = smooth(0.62, 1.05, a);
      const face = [PUP[0], headAt(ramp(0.14, 1.08, a), mix(642, 668, ramp(0.14, 1.08, a)), mix(0.76, 0.6, ramp(0.14, 1.08, a))), 115];
      N.orbit(P, PUP[0], mix(640 - 250 * smooth(0, 1, a), 525, home), t, { n: 9, R: mix(230, 185, home), len: 66, spin: -4.2, a: ramp(0, 0.3, a), mask: a > 0.62 ? face : null });
      if (a < 0.14) return;
      const m = ramp(0.14, 1.08, a);
      // he curls down, then unfurls
      P.with(act(t, { x: PUP[0], foot: mix(642, 668, m), top: 345, snap: 4, keys: [[1.3, 0, 0, 0], [1.52, 0, 0.1, 0], [1.86, -0.07, -0.05, -0.02], [2.18, 0.04, 0.02, 0.02]] }), () => morph(P, t, m, PUP[0], mix(642, 668, m), mix(0.76, 0.6, m)));
      for (let i = 0; i < 22; i++) { const h = hash(i), u = (a * (0.7 + h) + h) % 1; const x = (hash(i + 40) - 0.5) * 420; if (a < 0.8 || Math.abs(x) > 75) glint(P, PUP[0] + x, 680 - 520 * u, 30 + 50 * h, 1.571, 3.5, 1 - u); }
    }, cam);
    F.cels((P) => N.orbit(P, PUP[0], mix(640 - 250 * smooth(0, 1, a), 545, smooth(0.62, 1.05, a)), t + 0.75, { n: 6, R: mix(270, 215, smooth(0.62, 1.05, a)), len: 96, spin: -4.2, a: ramp(0.1, 0.4, a), mask: [PUP[0], headAt(ramp(0.14, 1.08, a), mix(642, 668, ramp(0.14, 1.08, a)), mix(0.76, 0.6, ramp(0.14, 1.08, a))), 130] }), cam);
    dust(F, t);
    return { bloom: 0.9, zoomBlur: 0.16 * inCubic(ramp(1.0, 1.15, a)), flash: a > 1.1 ? 1 : 0, flashC: [1, 0.93, 0.8] };
  }],
  // the cathedral, from the height of its sixth gallery: tiers of doors, bridges over the drop, the keeper a speck of brass
  [2.45, (F, t) => {
    const u = ramp(2.45, 4.35, t), e = outCubic(u), cam = { x: 640, y: 360, zoom: mix(1.14, 1.02, e), roll: -0.07 + 0.035 * u };
    const p = N.view({ cx: -340, cy: mix(2450, 1950, e), cz: mix(-1150, -650, u), f: 620, vx: 520, vy: mix(130, 190, e), yaw: 0.2 });
    air(F, t, cam, [p.vx + 126, p.vy + 40], 0, 1.15);
    F.cels((P) => {
      city(P, p, twos(t), 900);
      const [x, y] = p(40, 0, 1900), k = p.k(1900, 40);
      P.fill(Array.from({ length: 18 }, (_, i) => [x + 560 * k * Math.cos(i / 2.87), y + 190 * k * Math.sin(i / 2.87)]), { col: [2.2, 1.55, 0.6], add: 1, soft: 130 * k, a1: 0.9 });
      P.fill([[x - 70 * k, -100, 1], [x + 70 * k, -100, 1], [x + 250 * k, y, 1], [x - 250 * k, y, 1]], { col: [1.3, 0.85, 0.35], add: 1, soft: 30, a1: 0.3 });
      N.seal(P, x, y, 330 * k, { squash: 0.32, rot: t, w: 0.45 });
      stand(P, p, t, 40, 1900, { lift: smooth(2.95, 3.25, twos(t)) * (1 - 0.7 * smooth(3.7, 4.0, twos(t))), size: 2.4, keys: [[2.45, 0, 0, 0], [2.8, -0.08, 0.1, 0], [3.2, 0.1, -0.05, 0], [3.8, -0.02, 0.03, 0]] });
    }, cam);
    haze(F, t, 690, 0.5, "#2c1250", cam);
    dust(F, t);
    return { bloom: 1, vig: 0.55 };
  }],
  // one of them, huge, out of its door and over the lens; the keeper small and still past it
  [4.35, (F, t) => {
    const a = t - 4.35, d = twos(t), cam = { x: 640, y: 350, zoom: 1.02 + 0.04 * a, roll: 0.11 };
    const p = N.view({ cx: -250, cy: 190, cz: 80 + 60 * a, f: 620, vx: 900, vy: 400 });
    air(F, t, cam, [p.vx, p.vy - 40]);
    F.cels((P) => { N.nave(P, p, t, (dd) => ({ theta: dd.i <= 1 ? 3.1 : N.OPEN }), come(P, p, t, 3.3, 1, () => 0, 0, { crawl: false, near: 600 })); const [hx, hy] = p(-150, 130, 760); halo(P, hx, hy, 130, 170); stand(P, p, t, -150, 760, { lift: 0.6 * smooth(4.7, 4.9, twos(t)), keys: [[4.35, 0, 0, 0], [4.75, -0.14, 0.09, -0.02], [5.15, 0.05, 0.04, 0]] }); }, cam);
    haze(F, t, 640, 0.8, "#3a1a64", cam);
    F.cels((P) => {
      const s = outCubic(ramp(0, 0.9, a)), x = 130 + 120 * s, y = 850 - 50 * s;
      // its body from the left door, then the arm across and the whole hand open at the lens
      // it rears back with the hand cocked, then throws the whole of itself at him
      const back = smooth(4.45, 4.72, d), hit = outCubic(ramp(4.74, 4.9, d));
      const cx = mix(mix(350, 230, back), 500, hit), cy = mix(mix(560, 470, back), 545, hit);
      P.with(act(t, { x, foot: y, top: y - 420 * 1.6, snap: 4, keys: [[4.35, -0.02, 0, 0], [4.6, -0.14, 0.08, -0.02], [4.83, 0.2, -0.02, 0.03], [5.3, 0.13, 0.02, 0.02]] }), () => thing(P, { x, y, s: 1.45 + 0.35 * s, t: d, seed: 7, reach: 0.1 + 0.8 * hit, face: 1, rim: "#c08cf0", glow: 1.2 }));
      const f = Math.round((d - 4.75) * 12);
      if (f === 0 || f === 1) for (const [dy, w] of [[-130, 26], [-60, 44], [20, 50], [100, 30]]) P.line([[230 - 60 * f, 440 + dy * 0.6], [380, 450 + dy], [cx - 40, cy + dy * 0.7]], [0, w * 0.5, w], "#2a1048", { a1: 0.85 - 0.3 * f, wob: 0 });
      claw(P, { x: cx, y: cy, ang: mix(mix(1.05, 0.25, back), 1.0, hit), s: mix(mix(1.0, 0.82, back), 1.5, hit), curl: mix(mix(0.45, 0.85, back), 0.04, hit), t: d, seed: 4, arm: 420, rim: "#d6a8ff" });
    }, cam);
    dust(F, t);
    return { bloom: 1, zoomBlur: 0.05 * outCubic(ramp(0.8, 1.2, a)), zoomAt: [0.6, 0.5], bars: 0.07 };
  }],
  // one unbroken shot on the causeway, from the keys at his ring to the lock that answers it
  [5.55, (F, t) => causeway(F, t)],
  // the ring goes up and hangs there, comes down in two smears, and the butt meets the floor once
  [STRIKE - 0.36, (F, t) => {
    const a = t - STRIKE, after = Math.max(0, a), hit = a >= -0.001, f = Math.round((t - STRIKE) * 24);
    if (f >= -5 && f <= -2) return eyes(F, t, a);
    const cam = { x: hit ? 640 : 560, y: hit ? 360 : f === -1 ? 350 : 392, zoom: hit ? mix(1.09, 1.0, outCubic(after * 3)) : f === -1 ? 1.15 : 1.3 + 0.05 * ramp(-0.36, 0, a), roll: 0.055 };
    const K = 0.76, at = (x, y) => [500 + (x - 640) * K, 656 + (y - 700) * K, K];
    const rise = ramp(-9, -3, f), hold = (gx, gy, ex, ey, ang, o) => ({ ...arm(gx, gy, ex, ey, ang, { ...o, hand: [430, f >= 0 ? 418 : mix(352, 290, rise)] }), elbow1: [488, f >= 0 ? 338 : 350], flare: 92, droop: 46 });
    const pose = f >= 0 ? hold(866, 440, 786, 372, 0.045, { below: 260 }) : f === -1 ? hold(862, 318, 822, 368, 0.08) : hold(850, mix(384, 248, rise), 818, mix(392, 308, rise), 0.13, { R: 104, above: 110, below: 250 });
    const [sx, sy] = f >= 0 ? [[1.22, 0.74], [1.22, 0.74], [1.21, 0.75], [1.12, 0.86], [0.95, 1.06], [1.02, 0.98]][f] ?? [1, 1] : f === -1 ? [1, 1.02] : [mix(1.03, 0.92, rise), mix(0.95, 1.11, rise)];
    const body = (x, y) => at(640 + (x - 640) * sx, 700 + (y - 700) * sy);
    const { above, R, ang } = pose, gy = pose.grip[1];
    const fx = at(pose.grip[0] - Math.sin(ang) * 310, 700)[0], fy = 654;
    const keeper = (P) => P.with(body, () => P.with(acting(t, [[STRIKE - 0.36, -0.07, -0.04, 0], [STRIKE - 0.05, 0.11, 0.09, 0.02], [STRIKE + 0.3, 0.03, 0.03, 0]], { snap: 5 }), () => S.full(P, { t: twos(t), pose, lift: 1, pitch: hit ? 0.1 * Math.exp(-after * 4) : -0.08, free: 1, expression: hit ? "shout" : "power", clench: true, burst: hit ? 0.45 * Math.exp(-after * 5) : 0, wind: hit ? 2.4 : 1.2, rim: "#ffd27a" })));
    if (hit && a < 0.08) { // the butt meets the floor: a drawing in two inks
      F.cels((P) => {
        ground(P, fx, 420);
        P.line([[-200, fy + 4], [fx, fy], [1480, fy + 4]], [2, 16, 2], BLACK, { wob: 0 });
        twoTone(P, () => { cracks(P, fx, fy, 0.8, 11, 0.16); keeper(P); });
        star(P, fx, fy, 0.7);
      }, cam);
      return PLAIN;
    }
    F.cels((P) => elevation(P, twos(t), hit ? -outCubic(after * 6) : ramp(-0.36, 0, a)), cam);
    F.sky("GLOOM", { t, k: 0.6, b: [500, 300, 400, 0], blend: "over", ...cam });
    F.cels((P) => {
      halo(P, 500, 300, 190, 270, [1.3, 0.72, 0.34], 1, 0.8);
      P.fill(Array.from({ length: 16 }, (_, i) => [520 + 250 * Math.cos(i / 2.55), 654 + 26 * Math.sin(i / 2.55)]), { col: "#08030f", a1: 0.8, soft: 12 });
      if (hit) cracks(P, fx, fy, outCubic((after + 0.02) / 0.12), 11, 0.16);
      if (hit) {
        for (let i = 0; i < 4; i++) { const g = after - 0.07 * i; if (g > 0) N.seal(P, fx, fy, (1750 - 340 * i) * outCubic(g * 2.6), { squash: 0.25, rot: i + g, a: 1 - ramp(0.3, 0.65, g), w: 1.7 - 0.3 * i, teeth: 16 }); }
        P.fill(quad(fx - 46 * (1 - after), -100, fx + 46 * (1 - after), fy), { col: [2, 1.4, 0.6], add: 1, soft: 40, a1: 0.7 * (1 - ramp(0, 0.4, a)) });
      }
      if (hit) lifted(P, after, fx, fy, 0);
      keeper(P);
      if (hit) lifted(P, after, fx, fy, 1);
      if (f === -1 || f === 0) { // the smears: where the ring was a frame ago, still hanging in the air
        const top = at(866, 140 - above - R * 0.92)[1], low = at(866, gy - above - R * 0.92)[1], cx = at(866, 0)[0] + 3, r = R * K, fade = f === 0 ? 0.7 : 1;
        for (const [u, al] of [[0, 0.4], [0.5, 0.65]]) { const y = mix(top, low, u); P.line(Array.from({ length: 25 }, (_, i) => [cx + r * Math.cos((i / 24) * 6.283), y + r * Math.sin((i / 24) * 6.283)]), [7, 7], [1.8, 1.3, 0.55], { a1: al * fade, wob: 0 }); }
        for (const [dx, len] of [[-1, 0.9], [-0.62, 1.6], [-0.2, 1.1], [0.28, 1.8], [0.7, 1.2], [1, 0.8]]) { const x = cx + dx * r, y = low - r * Math.sqrt(1 - dx * dx * 0.96); P.line([[x, y - 120 * len * fade], [x, y - 50 * len * fade], [x, y + 8]], [0, 9, 2], [2.4, 1.9, 0.9], { a1: 0.9 * fade, wob: 0 }); }
      }
      if (hit) { burst(P, after, fx, fy, 34, 520, "#c9b4d8", 5); burst(P, after, fx, fy, 22, 720, "#ffd98a", 40); }
    }, cam);
    dust(F, t, 1.3);
    return { zoomBlur: a > 0.08 ? 0.06 * Math.exp(-(a - 0.08) * 12) : 0, zoomAt: [0.55, 0.9], bloom: 1.15 };
  }],
  // he swings the ring back over his head, drives it at them, and seals of brass light open along its way; each one that
  // passes a thing flings it back with a brass clamp shut round it
  [9.5, (F, t) => {
    const a = t - 9.5, d = twos(t) - 9.5, cam = { x: 640, y: 360, zoom: mix(1.1, 1.02, outCubic(a)), roll: mix(0.1, 0.06, a) };
    const p = N.view({ cx: 420, cy: 2600 - 60 * a, cz: -350, f: 640, vx: 800, vy: 60, yaw: -0.2 });
    const born = (j) => 0.22 + 0.11 * j;
    // cocked high and back, one smear over the top, then driven out to the length of the arm
    const cocked = arm(884, 250, 800, 330, -0.36, { above: 130, R: 112, below: 250, hand: [525, 262] });
    const rec = [0, 1, 2, 3, 4].reduce((v, j) => v + (a > born(j) ? Math.exp(-(a - born(j)) * 9) : 0), 0);
    const thrust = arm(930 - 12 * rec, 284, 812 - 8 * rec, 342, 1.14, { above: 130, R: 112, below: 250, hand: [520, 306] });
    const swung = [[9.5, -0.04, 0.02, 0], [9.52, -0.13, 0.05, -0.03], [9.66, 0.2, 0.1, 0.04], [10.15, 0.11, 0.06, 0.02]];
    const pose = d < 0.15 ? cocked : thrust, base = (x, y) => [232 + (x - 640) * 0.82, 696 + (y - 700) * 0.82, 0.82];
    const keeper = (P) => P.with(base, () => P.with(acting(t, swung, { snap: 5 }), () => S.full(P, { t: twos(t), pose, expression: d >= 0.15 && d < 0.55 ? "shout" : "power", lift: 0.8, free: 1, pitch: d < 0.15 ? -0.1 : 0.08, yaw: 0.14, burst: d < 0.15 ? 0 : 0.45 * Math.exp(-(d - 0.15) * 4), wind: 2.6, rim: "#ffe09a" })));
    if (a >= 0.249 && a < 0.332) { // two drawings of impact: him, what is struck, the arc and the star, on bare white
      F.cels((P) => impact(P, keeper), cam);
      return PLAIN;
    }
    air(F, t, cam, [p.vx - 120, p.vy + 60], 0.1, 1.1);
    F.cels((P) => city(P, p, twos(t), 1100), cam);
    haze(F, t, 640, 0.75, "#3a1a64", cam);
    F.sky("NIGHT", { t, a: "#14062e", aa: 0.6, b: [700, 340, 280, 0], blend: "over", ...cam });
    F.cels((P) => [[860, 570, 0.72, 0], [1040, 500, 0.5, 1], [1150, 430, 0.36, 2]].forEach(([x, y, size, j]) => {
      const hit = born(j) + 0.03, u = d - hit, fly = outCubic(ramp(0, 0.9, u)), rush = 1 - ramp(0, hit, d);
      const X = x + 90 * size * rush + 300 * size * fly, Y = y + 120 * size * fly - 190 * size * Math.sin(Math.PI * fly), spin = 1.5 * fly, c = Math.cos(spin), n = Math.sin(spin), cy = Y - 170 * size;
      // the frame it is struck it is drawn out long, the way it is about to go
      const sx = u >= 0 && u < 0.09 ? 1.55 : 1, sy = sx > 1 ? 0.68 : 1;
      P.with((px, py) => { const qx = (px - X) * sx, qy = (py - cy) * sy; return [X + qx * c - qy * n, cy + qx * n + qy * c]; }, () => {
        beast(P, { kind: 1 + ((j + 1) % 3), x: X, y: Y, s: size * (1 - 0.3 * fly), t: twos(t), seed: j + 21, g: u < 0 ? 1 - rush * 0.5 : 0.1, face: -1, rim: u >= 0 && u < 0.17 ? "#ffd98a" : "#d9a6ff" });
        const shut = outCubic(ramp(0.05, 0.2, u)), R = 150 * size * (1.5 - 0.5 * shut);
        if (u > 0.04) for (const m of [-1, 1]) {
          const jaw = Array.from({ length: 13 }, (_, i) => { const g = 1.571 + m * (i / 12) * 3.1416 * shut; return [X + R * Math.cos(g), cy + R * 0.72 * Math.sin(g)]; });
          P.line(jaw, [34 * size, 34 * size], INK, { wob: 0 });
          P.line(jaw, [22 * size, 22 * size], BRASS.base, { wob: 0 });
          P.line(jaw.map(([px, py]) => [px, py - 6 * size]), [1, 6 * size, 1], BRASS.lit, { wob: 0 });
        }
        if (shut > 0.95) {
          const ly = cy + R * 0.72;
          P.fill(quad(X - 38 * size, ly - 28 * size, X + 38 * size, ly + 48 * size), { col: BRASS.base, col2: BRASS.dark, grad: [X, ly - 28 * size, X, ly + 48 * size], hard: 0.6, ink: INK, inkW: 3 });
          P.fill([[X - 9 * size, ly - 4 * size], [X, ly - 14 * size], [X + 9 * size, ly - 4 * size], [X + 4 * size, ly + 2 * size, 1], [X + 9 * size, ly + 28 * size, 1], [X - 9 * size, ly + 28 * size, 1], [X - 4 * size, ly + 2 * size, 1]], { col: INK });
        }
      });
      if (u >= 0 && u < 0.25) {
        const hx = x + 20 * size, hy = y - 170 * size, r = 270 * size * (0.6 + 1.6 * u), k = 1 - u / 0.25;
        P.fill(Array.from({ length: 22 }, (_, i) => { const g = (i / 22) * 6.283 + j, q = r * (i % 2 ? 0.24 : 0.7 + 0.5 * hash(i + j * 7)) * (i % 2 ? 1 : k); return [hx + q * Math.cos(g), hy + q * Math.sin(g), 1]; }), { col: [2.6, 2.2, 1.3], ink: "#7a4a10", inkW: 3, a1: k });
        burst(P, u, hx, hy, 20, 620 * size, "#c9b4d8", j * 31);
      }
    }), cam);
    F.cels((P) => {
      // the parapet he stands on, over the drop
      P.fill([[-100, 632, 1], [430, 660, 1], [560, 710, 1], [560, 900, 1], [-100, 900, 1]], { col: "#8d76a2", col2: "#2c1e47", grad: [200, 650, 200, 820], hard: 0.6, jag: 20, ink: INK, inkW: 5, tex: 0.7, rim: "#eab762", rimW: 12, rimDir: [0.3, -1] });
      for (let x = -60; x < 520; x += 120) P.line([[x, 660 + x * 0.05], [x + 20, 820]], [5, 5], INK);
      [[725, 355, 205, 1.35, 1], [915, 290, 146, 0.9, 0.85], [1030, 255, 100, 0.65, 0.7], [1115, 232, 70, 0.5, 0.6], [1180, 216, 48, 0.45, 0.5]].map((q, j) => [...q, j]).reverse().forEach(([x, y, r, w, al, j]) => {
        const age = a - born(j), g = outBack(ramp(0, 0.35, age));
        if (g <= 0) return;
        P.with((X, Y) => [x + (X - x) * 0.62, Y + (X - x) * 0.09], () => N.seal(P, x, y, r * g, { rot: (j % 2 ? -1 : 1) * (a * 1.3 + j), a: al * clamp(g), w, teeth: 14 - j }));
        if (age < 0.4) burst(P, age, x, y, 14, r * 2.6, "#ffd98a", j * 11);
      });
    }, cam);
    F.cels((P) => {
      P.fill(Array.from({ length: 14 }, (_, i) => [245 + 180 * Math.cos(i / 2.23), 692 + 24 * Math.sin(i / 2.23)]), { col: "#0a0414", a1: 0.75, soft: 10 });
      keeper(P);
      P.with(base, () => {
        if (d >= 0.12 && d < 0.3) P.with(acting(t, swung, { snap: 5 }), () => S.rigid(P, pose.grip, () => smear(P, cocked.ring, [1180, -20], [thrust.ring[0] + 60, thrust.ring[1] + 40], 86, d < 0.2 ? 1 : 0.5)));
      });
    }, cam);
    F.cels((P) => N.orbit(P, 250, 500, t, { n: 9, R: 215, len: 40, spin: 3.4, rise: 80, a: ramp(0.1, 0.5, a) }), cam);
    dust(F, t, 1.2);
    return { bloom: 1.05 };
  }],
  // the doors: far to near, 29 of them, five bolts each. Every locked bay goes out; the far door is what is left
  [10.55, (F, t) => {
    const u = smooth(10.55, 13.05, t), push = smooth(12.45, 13.05, t), cam = { x: 640, y: mix(360, 320, push), zoom: mix(1.0, 1.04, u) + 0.48 * push, roll: -0.02 };
    const p = N.view({ cx: 0, cy: mix(235, 220, u), cz: mix(-380, -470, u), f: 700, vx: 640, vy: 350 });
    const state = locking(t), gone = ramp(11, 12.75, t);
    const dims = (i, s) => { const d = N.DOORS.find((q) => q.i === i && q.s === s); return d ? state(d).dim : i > 0 ? state(N.DOORS[0]).dim : state(N.DOORS.at(-1)).dim; };
    air(F, t, cam, [p.vx, p.vy - 40], 0.1 + 0.4 * gone, 0.6);
    F.cels((P) => {
      const stuck = come(P, p, t, 6.2, 0.62, (d) => inCubic(ramp(-0.38, -0.03, t - shutAt(d))) * 1.05, SPLAY, { walk: (d) => ramp(10.45, shutAt(d) - 0.36, twos(t)) });
      N.nave(P, p, t, state, (dd) => { if (dd.s > 0 || dd.i > 7) stuck(dd); if (p.depth(dd.s * N.W, dd.z) > 150) sparks(P, p, dd, t - shutAt(dd)); }, dims, { need: smooth(10.9, 12.4, t), size: 1.6 });
      // the one door left: its morning lies down the floor to the lens
      const [ex, ey] = p(0, 500, N.END);
      halo(P, ex, ey, 40 + 30 * gone, 70 + 50 * gone, [1.6, 1.05, 0.45], 1, 0.05 + 0.25 * gone);
      P.fill([p(-280, 2, N.END, 1), p(280, 2, N.END, 1), p(180, 2, 0, 1), p(-180, 2, 0, 1)], { col: [1.1, 0.72, 0.3], add: 1, soft: 20, a1: 0.3 * gone });
      // the keeper beats the time: the ring is drawn up before each near pair and jabbed down as it locks
      const shut = N.DOORS.filter((dd) => t > shutAt(dd)).length / N.DOORS.length, c = twos(shut, 8), q = twos(t);
      const [up, down] = beating(q, BEATS);
      const pose = jab(up, down, c);
      const [x, y] = p(-232, 0, 430), k = (p.k(430, -232) * 530) / 630;
      P.fill(Array.from({ length: 16 }, (_, i) => [x + 190 * Math.cos(i / 2.55), y - 320 * k + 260 * Math.sin(i / 2.55)]), { col: "#0b0418", a1: 0.62, soft: 90 });
      halo(P, x, y - 300 * k, 130, 210, [1.8, 1.1, 0.42], 1, 0.75 + 0.25 * down);
      P.fill(Array.from({ length: 14 }, (_, i) => [x + 250 * k * Math.cos(i / 2.23), y + 6 + 42 * k * Math.sin(i / 2.23)]), { col: "#0a0414", a1: 0.75, soft: 8 });
      const keys = [[10.55, 0, 0, 0], [10.66, -0.07, 0.01, -0.02], [10.95, 0.07, 0.05, 0.02], ...BEATS.flatMap((b) => [[b - 0.14, -0.06, -0.02, -0.01], [b - 0.01, b === 12.34 ? 0.14 : 0.08, b === 12.34 ? 0.12 : 0.07, 0.02]]), [12.75, 0.01, 0.01, 0]];
      P.with(place(x, y, k), () => {
        for (const b of BEATS) if (q >= b - 1e-3 && q < b + 0.08) P.with(acting(t, keys, { snap: 5 }), () => S.rigid(P, pose.grip, () => smear(P, jab(1, 0, c).ring, [1070, 110], pose.ring, 66, 0.85))); // under the ring, its trail
        P.with(acting(t, keys, { snap: 5 }), () => S.full(P, { t: q, pose, expression: down > 0.55 ? "shout" : t > 12.1 ? "power" : "calm", lift: 0, free: 1, clench: shut > 0.62, pitch: 0.12 * down - 0.1 * up, yaw: 0.12, burst: 0.32 * down, wind: 1 + down, rim: "#ffd27a" }));
      });
    }, cam);
    haze(F, t, 700, 0.4, "#2c1250", cam);
    dust(F, t);
    return { bloom: 0.85, zoomBlur: 0.035 * Math.exp(-Math.max(0, t - 12.34) * 12) * (t > 12.34) };
  }],
  // the cathedral folds: one fall through it to the one still platform, where the last doors lock
  [11.3, (F, t) => palace(F, t)],
  // silence. One candle
  [14.3, (F, t) => {
    const a = t - 14.3, d = twos(t), cam = { x: 640, y: 360, zoom: mix(1.0, 1.06, a / 1.3) };
    const fx = 330 + 1.5 * Math.sin(t * 7), fy = 246;
    F.cels((P) => shutDoor(P), cam);
    F.sky("GLOOM", { t, k: 0.62, b: [fx + 260, fy + 40, 520, 0], blend: "over", ...cam });
    F.cels((P) => {
      staff(P, { grip: [1150, 500], ang: 0.05, above: 190, below: 400, R: 92, n: 9, t, swing: 0.5, rim: "#ffc468" });
      const bow = smooth(0.55, 0.95, d - 14.3);
      P.with((x, y) => [850 + (x - 640) * 0.86, 108 + y * 0.86, 0.86], () => P.with(act(t, { x: 640, foot: 920, top: 0, snap: 2.6, wind: 0.2, breath: 1.6, keys: [[14.3, 0, -0.012, 0], [14.5, -0.02, 0.028, 0], [14.95, -0.05, 0.04, 0]] }), () => S.bust(P, { t: d, flame: mix(0.42, 0.05, bow), glow: 0.8, wind: 0.25, yaw: -0.34 * smooth(0, 0.6, d - 14.3), pitch: 0.04 + 0.08 * bow, roll: -0.05 * bow, rim: "#ffc468" })));
    }, cam);
    F.sky("GLOOM", { t, k: 0.6, b: [fx + 200, fy + 60, 560, 0], blend: "over", ...cam });
    F.cels((P) => candle(P, t, fx, fy), cam);
    dust(F, t, 0.35);
    return { bloom: 1.15, bars: 0.11, fade: smooth(1.18, 1.3, a) };
  }],
  // daylight. The keeper's shape burns down into the pup, his keys ring down to nothing, and the world is the world
  [BACK, (F, t) => {
    const a = t - BACK, m = smooth(0.35, 1.05, a), cam = { x: mix(PUP[0], 640, m), y: mix(PUP[1] - 130, 360, m), zoom: mix(1.5, 1, m) };
    F.sky("PLATE", { t, tex: plate(F, Math.max(0, a - 0.3)), aa: 0, ...cam });
    if (a < 0.86) F.cels((P) => {
      N.seal(P, PUP[0], 660, 250 * (0.4 + 0.6 * (1 - ramp(0.08, 0.74, a))), { rot: -a * 3, squash: 0.3, a: 1 - ramp(0.55, 0.85, a) });
      const q = twos(t) - BACK;
      if (q < 0.29) { // the keeper himself, gathering down
        const k = 0.61;
        P.with((x, y) => [PUP[0] + (x - 640) * k, 668 + (y - 700) * k, k], () => P.with(acting(t, [[BACK - 0.2, 0, -0.02, 0], [BACK + 0.02, -0.04, -0.05, 0], [BACK + 0.14, 0.02, 0.17, 0]], { snap: 5 }), () => S.full(P, { t: twos(t), lift: 0.7 * (1 - ramp(0, 0.2, q)), pose: held(0.7 * (1 - ramp(0, 0.2, q))), burst: 0.4 * ramp(0.1, 0.28, q), wind: 2, pitch: 0.2 * ramp(0.08, 0.25, q), rim: "#ffe09a" })));
      } else if (q < 0.62) { // his shape in light folds down into the pup's own, and is gone before the pup shows
        const v = ramp(0.29, 0.62, q), u = outCubic(v), al = 1 - ramp(0.55, 0.95, v), k = 0.61;
        const q1 = ROBEFORM.map(([x, y], i) => { const g = -1.571 - (i + 0.5) * 0.4488; return [mix(PUP[0] + (x - 640) * k, 662 + 38 * Math.cos(g), u), mix(668 + (y - 700) * k, 603 + 31 * Math.sin(g), u)]; });
        const hx = mix(PUP[0], 653, u), hy = mix(342, 580, u), r = mix(40, 43, u);
        halo(P, PUP[0], mix(500, 610, u), mix(150, 80, u), mix(230, 70, u), [1.5, 1.05, 0.5], 1, al);
        const light = { col: [1.9, 1.65, 1.05], col2: [1.6, 1.15, 0.5], grad: [PUP[0], 340, PUP[0], 668], a1: al, ink: "#e8b860", inkW: 3, wob: 4 };
        P.fill(q1, light);
        P.fill(Array.from({ length: 12 }, (_, i) => [hx + r * Math.cos(i * 0.524), hy + r * Math.sin(i * 0.524)]), light);
      } else if (q < 0.76) glint(P, PUP[0], 662, 120 * (1 - ramp(0.6, 0.76, q)), 0, 6);
    }, cam);
    if (a < 1.05) F.cels((P) => {
      const gone = 1 - ramp(0.55, 1.05, a);
      N.orbit(P, PUP[0], mix(520, 640, smooth(0.1, 0.9, a)), t, { n: 11, R: 170 + 230 * outCubic(a), len: 58, spin: 3, a: gone, mask: [PUP[0], a < 0.3 ? 365 : 612, a < 0.3 ? 125 : 90] });
      for (let i = 0; i < 24; i++) { const h = hash(i), an = hash(i + 5) * 6.283, r = 60 + 300 * h * outCubic(a), x = Math.cos(an) * r, y = 520 + Math.sin(an) * r * 0.7 + 150 * a * a; if (a > 0.3 || Math.hypot(x, y - 360) > 100) glint(P, PUP[0] + x, y, 16 * gone, 1.571, 3 * gone); }
    }, cam);
    return { flash: 1 - smooth(0, 0.16, a), flashC: [1, 0.94, 0.82], bloom: 0.9 * (1 - smooth(0.2, 0.9, a)), vig: 0, grain: 0.03 * (1 - smooth(0.4, 1.0, a)), fringe: 0, sat: 1, knee: 1.05 };
  }],
];

// ---- the fold: a real space (cast/sexton-space.js), with the keeper and the last thing drawn standing in it
const STRIKES = [11.56, 11.82, 12.08, HIT, SLAM];
// after the last door he lifts the ring high and out, clear of the morning, and closes his fist
const RAISED = arm(874, 318, 808, 356, 0.5, { above: 128, R: 110, hand: [548, 340] });
function keeper(P, t) {
  const q = twos(t), [up, down] = beating(q, STRIKES), held = smooth(12.1, 12.22, q) * (q < HIT ? 1 : 0), raise = smooth(13.6, 13.82, q);
  const struck = jab(Math.max(up, held), down);
  const to = (a, b) => mix(a, b, raise);
  const pose = raise > 0 ? arm(to(struck.grip[0], RAISED.grip[0]), to(struck.grip[1], RAISED.grip[1]), to(struck.elbow[0], RAISED.elbow[0]), to(struck.elbow[1], RAISED.elbow[1]), to(struck.ang, RAISED.ang), { above: to(struck.above, RAISED.above), R: RAISED.R, hand: RAISED.hand }) : struck;
  const keys = [[11.3, 0, 0, 0], ...STRIKES.flatMap((b) => [[b - 0.14, -0.05, -0.02, -0.01], [b - 0.01, b === HIT ? 0.13 : 0.07, b === HIT ? 0.11 : 0.05, 0.02]]), [13.66, -0.05, 0.05, 0], [13.84, 0.03, -0.05, 0], [14.3, 0, 0, 0]].sort((x, y) => x[0] - y[0]);
  P.with(acting(t, keys, { snap: 5 }), () => S.full(P, { t: q, pose, expression: down > 0.55 ? "shout" : q < 13.0 || q > 13.3 ? "power" : "calm", lift: 0, free: 1, clench: true, pitch: 0.12 * down - 0.1 * Math.max(up, held, raise), yaw: 0.08, burst: 0.34 * down + 0.16 * raise * (1 - ramp(13.82, 14.2, q)), wind: q < HIT ? 2.4 : 1.4 + down, rim: "#ffd27a" }));
}
// the strike as a drawing: the keeper the whole height of the sheet, in two inks, on bare paper
function strike(F, two) {
  const flip = two > 1, paper = flip ? BLACK : WHITE, pose = jab(0, 1), at0 = place(590, 706, 0.98), [hx, hy] = at0(...pose.ring);
  F.cels((P) => {
    P.fill(quad(-300, -300, 1580, 1020), { col: paper, wob: 0 });
    for (let i = 0; i < 64; i++) {
      const g = (i / 64) * 6.283 + 0.09 * hash(i), r = 380 + 260 * hash(i + 4);
      P.line([[600 + r * Math.cos(g), 390 + r * Math.sin(g)], [600 + 1300 * Math.cos(g), 390 + 1300 * Math.sin(g)]], [0, 5 + 28 * hash(i + 8)], flip ? WHITE : BLACK, { wob: 0 });
    }
    twoTone(P, () => P.with(at0, () => S.full(P, { t: HIT, pose, expression: "shout", lift: 0, free: 1, clench: true, pitch: 0.12, yaw: 0.08, burst: 0.3, wind: 2, rim: "#ffd27a" })), flip);
    star(P, hx, hy, 0.8);
  }, { x: 640, y: 360, zoom: flip ? 1.07 : 1 });
  return PLAIN;
}
function palace(F, t) {
  if (t >= HIT && t < HIT + 0.08) return strike(F, t < HIT + 0.04 ? 1 : 2);
  const v = view(t), s = state(t);
  march(F, "PALACE", v, s);
  // what still comes through the last open door, between its dark and its leaf
  const d = inSpace(F, v, [-5.35, 0.65, 3.95], { ax: 640, foot: 600, px: 400, m: 4.1 });
  if (t < SLAM - 0.06) F.cels((P) => thing(P, { x: 640, y: 600, s: 1, t: twos(t), seed: 12, reach: (0.2 + 0.6 * ramp(12.6, 13.05, twos(t))) * (1 - ramp(13.26, 13.38, t)), face: 1, detail: 1, glow: 1.4, rim: "#c08cf0" }), d);
  march(F, "PALACE", v, { ...s, far: d.z - 0.25 });
  // the keeper; cheated large while the lens is still far off
  const tall = mix(5.4, 3.4, smooth(11.45, 12.1, t));
  const k = inSpace(F, v, [0, 0, 0], { ax: 640, foot: 700, px: 630, m: tall });
  const feet = at(v, [0, 0, 0]), heart = at(v, [0, tall * 0.55, 0]), h = tall * feet.k;
  const g = t - HIT - 0.08;
  F.cels((P) => {
    halo(P, heart.x, heart.y, h * 0.36, h * 0.55, [1.2, 0.72, 0.34], 1, 0.55 - 0.35 * smooth(11.9, 12.3, t));
    if (g > 0 && g < 0.4) N.seal(P, feet.x, feet.y, 900 * outCubic(g * 2.2), { squash: 0.16, rot: g * 3, a: 0.55 * (1 - ramp(0.04, 0.24, g)), w: 0.7, teeth: 16 });
    const q = t - SLAM - 0.04;
    if (q > 0 && q < 0.35) N.seal(P, feet.x, feet.y, 620 * outCubic(q * 2.4), { squash: 0.16, rot: q * 3, a: 0.7 * (1 - ramp(0.1, 0.35, q)), w: 0.8, teeth: 16 });
  });
  F.cels((P) => keeper(P, t), k);
  march(F, "PALACE", v, { ...s, far: k.z - 1.5 });
  // one great hand gets out, for the ring, and is snatched back before the leaf comes round
  const lunge = outCubic(ramp(12.94, 13.18, t)) * (1 - ramp(13.27, 13.37, t));
  if (lunge > 0.02) {
    const hand = inSpace(F, v, [-5.15 + 1.7 * lunge, 2.65 + 0.65 * lunge, 3.6 - 2.5 * lunge], { ax: 640, foot: 360, px: 200, m: 1.3 + 0.8 * lunge });
    F.cels((P) => {
      const o = { x: 640, y: 360, ang: -1.5 + 0.06 * Math.sin(t * 31), s: 1, curl: 0.5 - 0.46 * lunge, t: twos(t), seed: 9, arm: 190 + 190 * lunge };
      halo(P, 560, 360, 170, 120, [0.7, 0.25, 1.5], 1, 0.7 * lunge);
      claw(P, { ...o, x: 655, y: 378, rim: "#5a2fa0" });
      claw(P, { ...o, rim: "#e6c4ff" });
      // the violet of its own door along the top of the arm, so that it is round and not a paper shape
      const along = (u, v) => [640 + u * Math.cos(o.ang) - v * Math.sin(o.ang), 360 + u * Math.sin(o.ang) + v * Math.cos(o.ang)];
      for (const [du, w, col] of [[-22, 17, "#4c2290"], [-30, 5, "#c9a0ff"], [16, 6, "#3a1870"]]) P.line([along(du * 0.3, o.arm * 0.94), along(du - 16, o.arm * 0.55), along(du + 5, o.arm * 0.22), along(du * 0.7, -30)], [0, w, w * 0.8, 0], col, { wob: 0 });
    }, hand);
  }
  F.cels((P) => {
    if (g > 0) burst(P, g, feet.x, feet.y, 30, 860, "#ffd98a", 7);
    const door = at(v, [-5.35, 2.25, 3.4]);
    if (t < SLAM + 0.3) burst(P, t - SLAM - 0.04, door.x, door.y, 22, 520, "#ffd98a", 71);
    const lift = t - 13.82;
    if (lift > 0 && lift < 0.45) {
      const e = Math.sin(Math.PI * ramp(0, 0.45, lift)), x = feet.x + (RAISED.ring[0] + 34 - 640) * (h / 630), y = feet.y + (RAISED.ring[1] - 26 - 700) * (h / 630);
      glint(P, x, y, 120 * e, 0, 6 * e); glint(P, x, y, 100 * e, 1.571, 5 * e);
    }
  });
  dust(F, t, 0.55);
  const after = t - SLAM;
  return {
    bloom: 0.8, vig: 0.55, sat: 1.1, zoomAt: [heart.x / 1280, 1 - heart.y / 720],
    zoomBlur: g > 0 ? 0.06 * Math.exp(-g * 16) : 0,
    flash: (g > 0 ? 0.2 * Math.exp(-g * 22) : 0) + (after > 0 ? 0.22 * Math.exp(-after * 20) : 0), flashC: [1, 0.88, 0.62],
    bars: 0.07 * smooth(13.7, 14.0, t),
  };
}

// ---- the causeway (cast/sexton-stage.js): the keys at his ring, then back and down as he strides at us, something coming up out of
// the drop for him; he turns his key and the wheels grind round, until at G.HIT0 his ring stands over the great lock and it answers
// his ring arm: each wheel is a turn of his own wrist and a punch of the other fist
function turning(t, lift) {
  const p = S.pose(lift), turn = G.GRIND.reduce((v, g) => { const u = ramp(g.from - 0.08, g.to, t); return v + (u > 0 && u < 1 ? Math.sign(g.off) * Math.sin(u * Math.PI) : 0); }, 0);
  const punch = G.GRIND.reduce((v, g) => Math.max(v, smooth(g.from - 0.1, g.from + 0.06, t) * (1 - smooth(g.to, g.to + 0.1, t))), 0);
  // it starts low, inside the close frame, and rises as the lens goes back
  const ang = p.ang + 0.3 * turn, L = p.above + p.R * 0.92, grip = [p.grip[0], p.grip[1] + 92 * (1 - smooth(6.0, 6.55, t))];
  return { ...p, grip, ang, ring: [grip[0] + Math.sin(ang) * L, grip[1] - Math.cos(ang) * L], hand: [p.hand[0] - 120 * punch, p.hand[1] + 46 * punch - 40 * turn] };
}
function causeway(F, t) {
  const v = G.shot(t), set = G.state(t), q = twos(t), a = t - G.HIT0;
  const jolt = shake(t, G.JOLTS);
  F.jolt = [F.jolt[0] + jolt[0], F.jolt[1] + jolt[1]];
  march(F, "CAUSEWAY", v, set);
  const beast = G.creature(F, v, t);
  if (beast && a < -0.001) {
    F.cels((P) => G.aura(P, () => beast.draw(P), "#8c4fe0", 1.5, [6, -4]), beast.cam);
    F.cels(beast.draw, beast.cam);
    march(F, "CAUSEWAY", v, { ...set, c: [set.c[0], set.c[1], 2, 0], far: Math.max(1, beast.cam.z - 1) });
  }
  const down = smooth(8.4, 8.62, t);
  if (down > 0) F.sky("GLOOM", { t, k: 0.6 * down, b: [500, 300, 400, 0], blend: "over" });
  const s = inSpace(F, v, G.feet(t), { ax: 640, foot: 700, px: 630, m: G.TALL });
  // the ring: drawn up beside his head, carried low as he strides, raised into the match, then gathered and thrust high
  const lift = 0.55 - 0.25 * smooth(5.95, 6.5, t) + 0.7 * smooth(6.95, 7.8, t);
  const dip = smooth(8.14, 8.3, t) * (1 - smooth(8.3, 8.44, t)), up = outCubic(ramp(8.3, 8.5, t)), b = S.pose(1);
  const pose = up + dip > 0.01 ? arm(mix(b.grip[0], 812, up) + 20 * dip, mix(b.grip[1], 208, up) + 70 * dip, mix(772, 796, up) + 30 * dip, mix(354, 236, up) + 80 * dip, mix(b.ang, -0.05, up) + 0.16 * dip, { above: mix(b.above, 156, up), R: mix(b.R, 120, up), hand: [mix(398, 440, up) + 90 * dip, mix(292, 330, up) + 90 * dip] }) : turning(t, lift);
  const gait = [[5.55, 0, 0, 0], [6.12, 0.06, 0.07, 0.03], [6.56, -0.06, 0.07, -0.03], [7.0, 0.055, 0.075, 0.025], [7.44, -0.045, 0.06, -0.015], [7.7, 0, 0.09, 0], [7.84, 0, -0.025, 0], [8.14, 0.012, 0.08, 0], [8.34, -0.02, -0.045, 0]];
  const flare = smooth(5.6, 5.72, t) * (1 - 0.6 * smooth(5.95, 6.4, t));
  const land = G.landing(t), squash = (x, y) => [640 + (x - 640) * (1 + 0.05 * land), 700 + (y - 700) * (1 - 0.08 * land), 1];
  const acted = (P, draw) => P.with(squash, () => P.with(acting(t, gait, { snap: 4.5 }), draw));
  const body = (P) => S.full(P, { t: q, pose, lift: Math.min(1, lift), free: mix(0.25, 1, clamp(lift)), clench: true, expression: a >= 0 && a < 0.4 ? "shout" : "power", flame: 0.9 + 0.5 * flare + (a >= 0 ? 0.2 : 0), glow: 1.5 + 1.2 * flare, pitch: 0.14 * dip - 0.1 * up - (a >= 0 ? 0.05 : 0), burst: (a >= 0 ? 0.3 * Math.exp(-a * 5) : 0) + 0.14 * up + 0.12 * land, wind: 1.8 + (a >= 0 ? 1.2 : 0), rim: "#ffd27a" });
  const whole = (P) => { acted(P, () => { G.cloak(P, t, "#ffd27a"); body(P); }); };
  const lk = G.lockOnSheet(v), lock = [lk[0] + F.jolt[0], lk[1] + F.jolt[1]], R = lk[2];
  // the hit: a drawing in two inks on white paper, then the same on black
  if (a >= -0.001 && a < 0.08) {
    const flip = a >= 0.04, paper = flip ? BLACK : WHITE, mark = flip ? WHITE : BLACK;
    F.cels((P) => {
      P.fill(quad(-300, -300, 1580, 1020), { col: paper, wob: 0 });
      for (let i = 0; i < 72; i++) {
        const g = (i / 72) * 6.283 + 0.08 * hash(i + (flip ? 9 : 0)), r = R * 2.45 + 190 * hash(i + 4);
        P.line([[lock[0] + r * Math.cos(g), lock[1] + r * Math.sin(g)], [lock[0] + 1400 * Math.cos(g), lock[1] + 1400 * Math.sin(g)]], [0, 4 + 22 * hash(i + 8)], mark, { wob: 0 });
      }
      G.lockDrawing(P, lock, R, mark, paper);
    });
    if (beast) F.cels((P) => twoTone(P, () => beast.draw(P), flip), beast.cam);
    F.cels((P) => { G.aura(P, () => whole(P), paper, 9); twoTone(P, () => whole(P), flip); }, s);
    return PLAIN;
  }
  if (beast && a >= 0) F.cels((P) => G.against(P, () => beast.draw(P), 0.7), beast.cam);
  F.cels((P) => {
    G.clunks(P, v, t);
    G.footrings(P, v, t);
  });
  F.cels((P) => {
    // the line of light about him; broad and white once the door burns behind him
    const thin = 1 / Math.max(1, s.zoom * s.zoom * 0.6), reach = (a < 0 ? 4 : 7 - 4 * down) * thin;
    G.aura(P, () => whole(P), a < 0 ? "#f0a95a" : [2.4, 1.75, 0.7], 0.8 * thin, [reach, -0.7 * reach]);
    if (flare > 0.05) halo(P, 640, 150, 130, 120, [0.9, 0.35, 2.0], 1, 0.7 * flare);
    if (a < 0) whole(P); else G.against(P, () => whole(P), 0.5 * (1 - 0.8 * down));
    // they match: his own violet runs round the small ring as it closes on the great one
    const match = smooth(7.66, 7.84, t);
    if (a < 0 && match > 0) acted(P, () => S.rigid(P, pose.grip, () => {
      const [x, y] = pose.ring, r = pose.R * 0.93, round = Array.from({ length: 33 }, (_, i) => { const g = -1.571 + (i / 32) * 6.283 * match; return [x + r * Math.cos(g), y + r * Math.sin(g)]; });
      P.line(round, [30, 30], [0.75, 0.3, 1.9], { add: 1, soft: 16, a1: 0.8, wob: 0 });
      P.line(round, [9, 9], [2.6, 2.0, 3.2], { wob: 0 });
    }));
    // his eyes catch: a hard streak out of each
    if (flare > 0.05 && t < 5.95) for (const [x, d] of [[612, -1], [668, 1]]) { // a violet tongue off the outer corner of each eye
      const z = Math.max(1, s.zoom), at = (u, v) => [x + (d * u) / z, 150 - v / z];
      P.line([at(20, 0), at(90 * flare, 26 + 7 * Math.sin(q * 30 + d)), at(175 * flare, 34)], [0, (15 * flare) / z, 0], [1.3, 0.45, 2.5], { add: 1, soft: 3 / z, wob: 0 });
    }
    if (up > 0.02) acted(P, () => S.rigid(P, pose.grip, () => { glint(P, ...pose.ring, 180 * up * (1 - 0.6 * ramp(8.45, 8.62, t)), 0.12, 5, up); glint(P, ...pose.ring, 100 * up * (1 - 0.5 * down), 1.69, 4, up); }));
    if (q >= 8.33 && q < 8.5) smear(P, S.pose(0.9).ring, [760, -30], pose.ring, 66, q < 8.41 ? 1 : 0.55);
  }, s);
  march(F, "CAUSEWAY", v, { ...set, c: [set.c[0], set.c[1], 1, 0], far: s.z - 0.6 });
  F.cels((P) => G.dustfall(P, v, t));
  G.nearKeys(F, v, t);
  dust(F, t, 0.8);
  const hush = a < 0 ? smooth(7.72, 7.84, t) : 0;
  return { tint: [1 - 0.22 * hush, 1 - 0.26 * hush, 1 - 0.12 * hush], bloom: a >= 0 ? 0.6 : 0.8, vig: 0.55, sat: 1.1, bars: 0.07 * (1 - smooth(7.7, 7.875, t)), flash: a >= 0 ? 0.05 * Math.exp(-(a - 0.083) * 30) : 0, flashC: [1, 0.9, 0.62], zoomBlur: a >= 0 ? 0.018 * Math.exp(-(a - 0.08) * 16) : 0, zoomAt: [lock[0] / 1280, 1 - lock[1] / 720] };
}

// one candle on an iron dish, his ring's smallest key hung under it
function candle(P, t, x, y) {
  const lean = 7 * Math.sin(t * 2.3) + 3 * Math.sin(t * 7.1), h = 1 + 0.06 * Math.sin(t * 11);
  const iron = [[x - 4, y + 316, 1], [x - 22, y + 350], [x - 72, y + 356], [x - 170, y + 322, 1]];
  P.fill(quad(x - 204, y + 262, x - 160, y + 388), { col: "#5a4a70", col2: "#1c1228", grad: [x - 204, y, x - 160, y], hard: 0.8, ink: INK, inkW: 6, rim: "#ffd27a", rimW: 8, rimDir: [1, -0.3] });
  P.line(iron, [26, 24, 22, 22], INK); P.line(iron, [15, 14, 12, 12], "#5a4a70");
  P.line([[x - 168, y + 378], [x - 110, y + 372], [x - 72, y + 356]], [6, 12, 10], INK);
  for (const by of [y + 278, y + 374]) P.fill(quad(x - 188, by - 6, x - 176, by + 6), { col: BRASS.lit, ink: INK, inkW: 2 });
  P.fill([[x - 50, y + 62, 1], [x - 22, y + 52], [x + 6, y + 68], [x + 28, y + 50], [x + 52, y + 62, 1], [x + 50, y + 258, 1], [x - 50, y + 258, 1]], { col: "#f4ddb0", col2: "#7a5474", grad: [x - 30, y + 80, x + 40, y + 250], hard: 0.6, jag: 14, ink: INK, inkW: 7, tex: 0.3, rim: "#fff2c8", rimW: 12, rimDir: [0, -1] });
  for (const [dx, len] of [[-36, 120], [-6, 60], [32, 160]]) P.fill([[x + dx - 10, y + 58, 1], [x + dx + 10, y + 58, 1], [x + dx + 7, y + 58 + len * 0.8], [x + dx + 11, y + 58 + len], [x + dx - 9, y + 58 + len * 1.04]], { col: "#fbeac2", col2: "#a5788a", grad: [x, y + 60, x, y + 230], ink: INK, inkW: 4.4 });
  P.fill([[x - 160, y + 246, 1], [x + 160, y + 246, 1], [x + 104, y + 298], [x - 104, y + 298]], { col: "#8a6e66", col2: "#1c1228", grad: [x, y + 246, x, y + 298], ink: INK, inkW: 7, rim: "#ffd27a", rimW: 12, rimDir: [0, -1] });
  P.fill([[x - 22, y + 296, 1], [x + 22, y + 296, 1], [x + 34, y + 318, 1], [x - 34, y + 318, 1]], { col: "#4a3a48", ink: INK, inkW: 6 });
  key(P, [x + 124, y + 292], Math.PI + 0.06 * Math.sin(t * 2), 76, { tip: "bit", base: true, w: 9, r: 16, rim: "#ffd27a" });
  P.line([[x, y + 56], [x + lean * 0.2, y + 34]], [8, 4], INK);
  const flame = (k, col, o) => P.fill([[x + lean, y - 92 * k * h, 1], [x - 24 * k + lean * 0.3, y - 30 * k], [x - 22 * k, y + 22 - 2 * k], [x, y + 36], [x + 22 * k, y + 22 - 2 * k], [x + 24 * k + lean * 0.3, y - 30 * k]], { col, wob: 1.4, ...o });
  flame(1.7, [1.2, 0.5, 0.12], { add: 1, soft: 46, a1: 0.55 });
  flame(1.0, [1.9, 0.86, 0.2], { ink: "#7a2c10", inkW: 4 });
  flame(0.66, [2.4, 1.8, 0.6]);
  flame(0.3, [2.6, 2.5, 2.1]);
}

// a great double door, shut and bolted, in its coursed wall
function shutDoor(P) {
  P.fill(quad(-200, -200, 1480, 900), { col: "#4a3868", col2: "#1c102e", grad: [700, 100, -100, 700], ink: INK, inkW: 3, tex: 0.7 });
  for (let y = -40; y < 800; y += 92) { P.line([[-200, y], [1480, y]], [4, 4], "#150b26"); for (let x = -200 + ((y / 92) & 1) * 100; x < 1480; x += 205) P.line([[x, y], [x, y + 92]], [3, 3], "#150b26"); }
  const C = 860, arch = (g) => [[C - 350 - g, 800, 1], [C - 350 - g, 330], [C - 240 - g * 0.8, 130 - g * 0.6], [C, 30 - g, 1], [C + 240 + g * 0.8, 130 - g * 0.6], [C + 350 + g, 330], [C + 350 + g, 800, 1]];
  P.fill(arch(72), { col: "#9a83ab", col2: "#3f2e5c", grad: [C, 0, C, 700], hard: 0.5, jag: 16, ink: INK, inkW: 6, tex: 0.6, rim: "#eab762", rimW: 14, rimDir: [-1, -0.3] });
  P.fill(arch(32), { col: "#3c2b55", ink: INK, inkW: 4 });
  const leaf = arch(0);
  P.fill(leaf, { col: "#6d4a63", col2: "#24142f", grad: [C - 300, 100, C + 300, 700], hard: 0.6, jag: 24, ink: INK, inkW: 6, tex: 0.75, rim: "#e6b25c", rimW: 12, rimDir: [-1, -0.2] });
  for (let x = C - 280; x < C + 300; x += 70) P.line([[x, 0], [x, 800]], [5, 5], "#170c22", { clip: leaf });
  P.line([[C, 30], [C, 800]], [13, 13], "#06030c");
  for (let i = 0; i < 5; i++) {
    const y = 190 + 112 * i;
    P.fill(quad(C - 130, y - 18, C + 130, y + 18), { col: "#d3a04c", col2: BRASS.dark, grad: [C, y - 18, C, y + 18], hard: 0.6, ink: INK, inkW: 4.4, rim: "#fff0c0", rimW: 6, rimDir: [0, -1], clip: leaf });
    for (const x of [C - 100, C - 40, C + 100]) P.fill(quad(x - 15, y - 29, x + 15, y + 29), { col: "#5a4a70", col2: "#1e1430", grad: [x - 15, y, x + 15, y], hard: 0.8, ink: INK, inkW: 4, rim: "#e6b25c", rimDir: [-1, -0.3] });
  }
}

export async function load(F) {
  F.shader("AIR", AIR); F.shader("DUST", DUST); F.shader("HAZE", HAZE); F.shader("GLOOM", GLOOM); F.shader("NIGHT", NIGHT);
  space(F, "PALACE", PALACE);
  space(F, "CAUSEWAY", G.CAUSEWAY);
  await F.loadPlates("pr-topograph-432");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16.0 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t), ...blown(F, t, BLOWS) });
}

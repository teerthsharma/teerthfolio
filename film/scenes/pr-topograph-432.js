// The Sexton, keeper of the cathedral's doors. A cathedral as big as a city with every door open and things coming through;
// one strike of the ring, and 145 bolts shoot home in a wave towards the lens until only the needed door stays open.
import * as S from "../cast/sexton.js";
import { sealHead } from "../cast/seal-head.js";
import { beast, thing, claw } from "../cast/sexton-dark.js";
import { city, elevation } from "../cast/sexton-city.js";
import { BRASS, INK, key, staff } from "../cast/sexton-keys.js";
import * as N from "../cast/sexton-set.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [643, 606]; // the pup in the plates
const STRIKE = 9.0, SLAM = 13.5, BACK = 15.6;
const HITS = [[2.45, 16], [STRIKE, 38, 0.3], [9.55, 8], [11.73, 5], [11.96, 6], [12.19, 7], [12.42, 9], [12.65, 18], [SLAM, 34, 0.25], [BACK, 10]];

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
const come = (P, p, t, t0, size = 1, pull = () => 0, splay = 0) => (d) => {
  if (!out(d)) return;
  const q = twos(t), h = (k) => hash(d.n * 7 + k), back = pull(d), e = outCubic(ramp(t0 + 0.6 * h(1), t0 + 0.9 + 0.6 * h(1), q)) * (1 - 0.55 * back);
  const z = d.z + N.DW * (0.25 + 0.4 * h(2)), sway = Math.sin(q * (2 + 2 * h(3)) + d.n);
  if (e <= 0.02 || back >= 0.97 || p.depth(d.s * N.W, z) <= 250) return;
  const g = [0, 0, 1, 1, 0.8, 0.35][Math.floor(q * 12 + 6 * h(9)) % 6];
  const rim = ["#8a5bd0", "#c08cf0", "#6a4ab8"][d.n % 3], detail = z - p.cz < 1900 ? 1 : 0;
  const [wx, wy] = N.jamb(d, splay).at(p, N.DW / 2, 120);
  P.with((x, y) => [wx + (x - wx) * (1 - 0.88 * back), wy + (y - wy) * (1 - 0.45 * back)], () => {
    if (h(4) < 0.16) { // only an arm so far, groping out along the wall
      const [x, y] = p(d.s * (N.W - 40 - 170 * e - 70 * g), 130 + 200 * h(5) + 14 * sway, z);
      claw(P, { x, y, ang: -d.s * (1.45 + 0.35 * g), s: 0.95 * p.k(z, d.s * N.W), curl: 0.65 - 0.55 * g, t: q, seed: d.n, arm: 230, rim, flip: -d.s });
      return;
    }
    const kind = (d.n * 3 + (d.n >> 2)) % 5, big = size * (0.66 + 0.55 * h(5));
    if (kind === 4) { // on the wall above its door
      const [x, y] = p(d.s * (N.W - 30 - 60 * g), 170 + 90 * h(6) + 30 * g, z);
      beast(P, { kind, x, y, s: 0.9 * big * p.k(z, d.s * N.W) * e, t: q, seed: d.n + 2, g, face: -d.s, rim, detail });
      return;
    }
    const [x, y] = p(d.s * (N.W + 30 - (150 + 100 * h(6)) * e - 160 * g) + 10 * sway, 0, z - 120 * g), k = big * p.k(z, d.s * N.W) * (0.5 + 0.5 * e);
    if (kind === 0) thing(P, { x, y, s: k, t: q, seed: d.n + 2, reach: e * (0.15 + 0.85 * g), face: -d.s, rim, detail });
    else beast(P, { kind, x, y, s: k * (kind === 2 ? 0.9 : 1), t: q, seed: d.n + 2, g, face: -d.s, rim, detail });
  });
};
const halo = (P, x, y, rx, ry, col = [1.5, 0.9, 0.36], add = 1, a = 1) => P.fill(Array.from({ length: 14 }, (_, i) => [x + rx * Math.cos(i / 2.23), y + ry * Math.sin(i / 2.23)]), { col, add, soft: rx * 0.8, a1: 0.55 * a });
// the seal in the nave, feet on the floor
const stand = (P, p, t, X, Z, o = {}) => {
  const [x, y] = p(X, 0, Z), k = (p.k(Z, X) * 290 * (o.size ?? 1)) / 630;
  P.fill(Array.from({ length: 14 }, (_, i) => [x + 250 * k * Math.cos(i / 2.23), y + 6 + 42 * k * Math.sin(i / 2.23)]), { col: "#0a0414", a1: 0.75, soft: 8 });
  P.with(place(x, y, k), () => S.full(P, { t: twos(t), rim: "#ffd27a", ...o }));
};

// ---- the doors locking: far to near, a pair at a time, each leaf swings shut and its five bolts shoot. The near pairs take their time
const SPLAY = 0.95, SWUNG = 1.9, LOCK0 = 10.75;
const shutAt = (d) => (d.i >= 5 ? LOCK0 + (14 - d.i) * 0.085 : 11.73 + (4 - d.i) * 0.23) + (d.s > 0 ? 0.03 : 0);
const locking = (t) => (d) => {
  const a = t - shutAt(d), u = ramp(-0.21, 0, a);
  return { splay: SPLAY, dim: ramp(0.2, 0.55, a), theta: a < 0 ? SWUNG * (1 - u * u) : 0.09 * Math.exp(-a * 14) * Math.abs(Math.sin(a * 30)), bolts: ramp(0.01, 0.2, a), lit: a < 0 ? 0 : Math.exp(-Math.max(0, a - 0.1) * 9) };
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

// ---- the change, one thing at a time: m 0 the pup's face, then the body stretches up, hem, crown, ring, colour
function morph(P, t, m, cx, feet, s) {
  const sy = mix(0.17, 1, outBack(ramp(0.2, 0.6, m))), sx = mix(1.25, 1, ramp(0.2, 0.6, m));
  const shape = (x, y) => [cx + (x - 640) * s * sx, feet + (y - 700) * s * sy, s];
  const hy = feet - 538 * s * sy, hk = s * S.HK, head = (x, y) => [cx + (x - 640) * hk, hy + (y - 232) * hk, hk];
  const gold = (i, a = 1) => P.with(shape, () => { const q = S.SILHOUETTE[i]; P.fill(q, { col: [1.3, 0.75, 1.9], add: 1, soft: 22, a1: 0.6 * a, wob: 5 }); P.fill(q, { col: [1.5, 1.1, 0.62], col2: [0.5, 0.28, 0.75], grad: [640, 200, 640, 700], a1: a, ink: "#fff0c0", inkW: 3, wob: 4 }); });
  halo(P, cx, mix(hy, feet - 320 * s * sy, ramp(0.2, 0.6, m)), 90 + 200 * s * ramp(0.2, 0.6, m), 90 + 300 * s * ramp(0.2, 0.6, m), [0.9, 0.6, 1.6], 1, 0.9 * ramp(0, 0.1, m));
  if (m > 0.2) gold(0);
  if (m > 0.55) { gold(1); P.with(shape, () => P.line([[462, 694], [512, 704], [566, 708], [640, 700], [714, 708], [768, 704], [818, 694]], [3, 9, 3], [2.6, 2.2, 1.3], { wob: 0 })); }
  if (m < 0.66) P.with(head, () => sealHead(P, { t: twos(t), pal: S.PAL, open: 0, low: 0, four: false, grin: 0, rim: "#ffe09a" }));
  else P.with(head, () => S.face(P, { t: twos(t), expression: "calm", rim: "#ffe09a" }));
  if (m > 0.78) { gold(3); gold(4); }
  if (m > 0.66 && m < 0.78) glint(P, cx, hy - 150 * hk, 190 * s * (1 - ramp(0.66, 0.78, m)) + 20, 0, 6);
  if (m > 0.9) { const u = ramp(0.9, 1, m); P.with((x, y) => [cx + (x - 640) * s, feet + (y - 700) * s, s], () => S.full(P, { t: twos(t), lift: 0, burst: 0.3 * u, wind: 2.5, rim: "#ffe09a" })); }
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its dock. The diamond on the post opens like a keyhole, a brass seal writes itself under the pup, the day closes
  [0, (F, t) => {
    const k = smooth(0.35, 1.3, t), dark = smooth(0.5, 1.3, t), z = mix(1, 1.75, inCubic(ramp(0.2, 1.5, t)) * 0.4 + 0.6 * k);
    const cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 90, k), zoom: z };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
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
    const a = t - 1.3, g = outBack(ramp(0.15, 0.95, a)), cam = { x: 643, y: mix(516, 420, smooth(0.1, 1.0, a)), zoom: mix(1.75, 1.3, smooth(0.1, 1.05, a)), roll: -0.04 * a };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
    F.sky("NIGHT", { t, a: "#1c0748", aa: 0.93 + 0.05 * smooth(0.2, 0.8, a), b: [PUP[0], PUP[1], Math.max(1, 88 * (1 - smooth(0.15, 0.6, a))), 0], blend: "over", ...cam });
    F.cels((P) => {
      N.seal(P, PUP[0], 660, 200 + 60 * a, { rot: 1.2 + t * 1.6, squash: 0.3 });
      P.fill(quad(PUP[0] - 120 * g - 20, -300, PUP[0] + 120 * g + 20, 660), { col: [0.9, 0.55, 1.6], add: 1, soft: 90, a1: 0.4 });
      N.orbit(P, PUP[0], 640 - 250 * smooth(0, 1, a), t, { n: 9, R: 230, len: 66, spin: -4.2, a: ramp(0, 0.3, a) });
      if (a < 0.2) return;
      morph(P, t, ramp(0.2, 1.08, a), PUP[0], 668, 0.6);
      for (let i = 0; i < 22; i++) { const h = hash(i), u = (a * (0.7 + h) + h) % 1; glint(P, PUP[0] + (hash(i + 40) - 0.5) * 420, 680 - 520 * u, 30 + 50 * h, 1.571, 3.5, 1 - u); }
    }, cam);
    F.cels((P) => N.orbit(P, PUP[0], 640 - 250 * smooth(0, 1, a), t + 0.75, { n: 6, R: 270, len: 96, spin: -4.2, a: ramp(0.1, 0.4, a) }), cam);
    dust(F, t);
    return { bloom: mix(1.25, 0.9, smooth(0.6, 0.9, a)), zoomBlur: 0.16 * inCubic(ramp(1.0, 1.15, a)), flash: a > 1.1 ? 1 : 0, flashC: [1, 0.93, 0.8] };
  }],
  // the cathedral, from the height of its sixth gallery: tiers of doors, bridges over the drop, the keeper a speck of brass
  [2.45, (F, t) => {
    const u = ramp(2.45, 4.35, t), e = outCubic(u), cam = { x: 640, y: 360, zoom: mix(1.14, 1.02, e), roll: -0.07 + 0.035 * u };
    const p = N.view({ cx: -340, cy: mix(2450, 1950, e), cz: mix(-1150, -650, u), f: 620, vx: 520, vy: mix(130, 190, e), yaw: 0.2 });
    air(F, t, cam, [p.vx + 126, p.vy + 40], 0, 1.15);
    F.cels((P) => {
      city(P, p, twos(t));
      const [x, y] = p(40, 0, 1900), k = p.k(1900, 40);
      P.fill(Array.from({ length: 18 }, (_, i) => [x + 560 * k * Math.cos(i / 2.87), y + 190 * k * Math.sin(i / 2.87)]), { col: [2.2, 1.55, 0.6], add: 1, soft: 130 * k, a1: 0.9 });
      P.fill([[x - 70 * k, -100, 1], [x + 70 * k, -100, 1], [x + 250 * k, y, 1], [x - 250 * k, y, 1]], { col: [1.3, 0.85, 0.35], add: 1, soft: 30, a1: 0.3 });
      N.seal(P, x, y, 330 * k, { squash: 0.32, rot: t, w: 0.45 });
      stand(P, p, t, 40, 1900, { lift: 0, size: 1.5 });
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
    F.cels((P) => { N.nave(P, p, t, (dd) => ({ theta: dd.i <= 1 ? 3.1 : N.OPEN }), come(P, p, t, 3.3)); const [hx, hy] = p(-150, 130, 760); halo(P, hx, hy, 130, 170); stand(P, p, t, -150, 760, { lift: 0 }); }, cam);
    haze(F, t, 640, 0.8, "#3a1a64", cam);
    F.cels((P) => {
      const s = outCubic(ramp(0, 0.9, a)), x = 130 + 120 * s, y = 850 - 50 * s;
      // its body from the left door, then the arm across and the whole hand open at the lens
      thing(P, { x, y, s: 1.45 + 0.35 * s, t: d, seed: 7, reach: 0.1, face: 1, rim: "#c08cf0", glow: 1.2 });
      claw(P, { x: 330 + 250 * s, y: 560 - 40 * s, ang: 1.05 - 0.12 * s, s: 0.95 + 0.6 * s, curl: 0.55 - 0.45 * s, t: d, seed: 4, arm: 420, rim: "#d6a8ff" });
    }, cam);
    dust(F, t);
    return { bloom: 1, zoomBlur: 0.05 * outCubic(ramp(0.8, 1.2, a)), zoomAt: [0.6, 0.5], bars: 0.07 };
  }],
  // the eyes: low flames, then they stand up
  [5.55, (F, t) => {
    const a = t - 5.55, d = twos(t), up = outBack(ramp(0.45, 0.65, a)), cam = { x: 640 + 6 * a, y: 208 - 6 * a, zoom: mix(4.3, 5.1, outCubic(a / 1.15)), roll: -0.07 };
    air(F, t, { x: 640, y: 330, zoom: 2 }, [640, 360], 0.35);
    F.cels((P) => {
      S.head(P, { t: d, flame: mix(0.32, 1, up), glow: 0.9 + 1.1 * up, grin: 0.25 * up, wind: 0.6 + 1.6 * up, rim: "#ffd27a" });
      for (const x of [576, 704]) if (a > 0.45) { glint(P, x, 204, 62 * (1 - ramp(0.45, 1.0, a)), 0, 2.4); glint(P, x, 204, 20 * (1 - ramp(0.45, 1.0, a)), 1.571, 1.8); }
    }, cam);
    dust(F, t, 0.6);
    return { bloom: 1.05, bars: 0.13, zoomBlur: 0.06 * Math.exp(-Math.max(0, a - 0.47) * 12) * (a > 0.47) };
  }],
  // the hand on the staff; the ring comes up and every key on it swings
  [6.7, (F, t) => {
    const a = t - 6.7, d = twos(t), lift = smooth(0.2, 1.0, d - 6.7), cam = { x: mix(925, 945, lift), y: mix(322, 262, lift), zoom: mix(1.72, 1.55, outCubic(a)), roll: mix(-0.2, -0.09, smooth(0, 1.1, a)) };
    air(F, t, { x: 640, y: 360, zoom: 1.4 }, [760, 250]);
    F.cels((P) => S.bust(P, { t: d, expression: "power", staff: true, lift, wind: 1 + 1.2 * lift, burst: 0.3 * Math.sin(Math.PI * ramp(0.2, 1.1, a)), rim: "#ffd27a" }), cam);
    F.cels((P) => { const g = ramp(0.55, 1.1, a); if (g > 0) N.seal(P, 1032, 120, 90 + 130 * outCubic(g), { rot: a * 2, a: 0.5 * Math.sin(Math.PI * g), w: 0.6 }); }, cam);
    dust(F, t);
    return { bloom: 1.05 };
  }],
  // low and close to the floor: the whole of him, the ring at its height. Everything stops
  [7.85, (F, t) => {
    const a = t - 7.85, hold = Math.min(t, 8.45), d = twos(hold), cam = { x: 640, y: 350 - 14 * a, zoom: mix(1.02, 1.1, smooth(0, 1.15, a)), roll: -0.13 };
    const p = N.view({ cx: 80, cy: 70, cz: 0, f: 560, vx: 560, vy: 560 });
    const still = smooth(8.4, 8.75, t);
    air(F, hold, cam, [440, 300], 0.45 * still, 1.25);
    F.cels((P) => N.nave(P, p, hold, () => ({ theta: N.OPEN }), come(P, p, hold, 6.2)), cam);
    haze(F, hold, 700, 0.7, "#35165e", cam);
    F.sky("GLOOM", { t: hold, k: 0.5 + 0.4 * still, b: [500, 300, 420, 0], blend: "over" });
    F.cels((P) => {
      P.fill(Array.from({ length: 16 }, (_, i) => [520 + 300 * Math.cos(i / 2.55), 700 + 34 * Math.sin(i / 2.55)]), { col: "#08030f", a1: 0.8, soft: 14 });
      // wider at the hem than at the crown: the lens is at his feet. The ring lifts, dips as he gathers, then goes up
      const kt = twos(t), lift = mix(0.55, 1, outBack(ramp(7.85, 8.2, kt))), dip = smooth(8.22, 8.4, t) * (1 - smooth(8.42, 8.56, t)), up = outCubic(ramp(8.42, 8.62, t));
      const b = S.pose(1), pose = up + dip > 0.01 ? arm(mix(b.grip[0], 815, up) + 20 * dip, mix(b.grip[1], 232, up) + 70 * dip, mix(772, 790, up) + 30 * dip, mix(354, 225, up) + 80 * dip, mix(b.ang, 0.1, up) + 0.16 * dip, { above: mix(b.above, 140, up), R: mix(b.R, 120, up), hand: [mix(398, 430, up) + 90 * dip, mix(292, 250, up) + 90 * dip] }) : S.pose(lift);
      const sy = 1 - 0.09 * dip + 0.05 * up, sx = 1 + 0.07 * dip - 0.03 * up;
      const under = (x, y) => { const k = 0.84 * (0.8 + 0.3 * clamp(y / 700)); return [500 + (x - 640) * k * sx, 706 + (y - 700) * 0.87 * sy, k]; };
      P.with(under, () => S.full(P, { t: kt, expression: "power", pose, lift: Math.min(1, lift), free: 1, burst: 0.18 * (1 - ramp(8.1, 8.6, d)), rim: "#ffd27a" }));
      const g = ramp(8.3, 8.6, t);
      if (g > 0) { const [X, Y] = under(...pose.ring); glint(P, X, Y, 260 * g, 0.12, 5, g); glint(P, X, Y, 150 * g, 1.69, 4, g); }
    }, cam);
    dust(F, hold, 1 - 0.5 * still);
    return { bloom: 1 + 0.4 * still, bars: 0.06 + 0.07 * still };
  }],
  // the ring goes up and hangs there, comes down in two smears, and the butt meets the floor once
  [STRIKE - 0.36, (F, t) => {
    const a = t - STRIKE, after = Math.max(0, a), hit = a >= -0.001, f = Math.round((t - STRIKE) * 24);
    const cam = { x: 640, y: 360, zoom: hit ? mix(1.09, 1.0, outCubic(after * 3)) : 1.02 + 0.02 * ramp(-0.36, 0, a), roll: 0.055 };
    const K = 0.64, at = (x, y) => [500 + (x - 640) * K, 656 + (y - 700) * K, K];
    const rise = ramp(-9, -5, f), pose = f >= 0 ? arm(845, 485, 776, 424, 0.035, { below: 215, hand: [430, 430] }) : f === -1 ? arm(848, 320, 822, 345, 0.06, { hand: [380, 350] }) : arm(815, mix(235, 180, rise), 790, mix(255, 215, rise), 0.11, { R: 114, above: 140, hand: [430, 250] });
    const [sx, sy] = f >= 0 ? [[1.18, 0.8], [1.17, 0.81], [1.14, 0.83], [1.08, 0.9], [0.95, 1.06], [1.02, 0.98]][f] ?? [1, 1] : f === -1 ? [1, 1] : [mix(1, 0.94, rise), mix(1, 1.07, rise)];
    const body = (x, y) => at(640 + (x - 640) * sx, 700 + (y - 700) * sy);
    const { above, R, ang } = pose, gy = pose.grip[1];
    const fx = at(850 - Math.sin(ang) * 310, 700)[0], fy = 652;
    F.cels((P) => elevation(P, twos(t), hit ? -outCubic(after * 6) : ramp(-0.36, 0, a)), cam);
    if (!hit || a >= 0.08) F.sky("GLOOM", { t, k: 0.6, b: [500, 300, 400, 0], blend: "over", ...cam });
    F.cels((P) => {
      if (!hit || a >= 0.08) halo(P, 500, 300, 190, 270, [1.3, 0.72, 0.34], 1, 0.8);
      P.fill(Array.from({ length: 16 }, (_, i) => [520 + 250 * Math.cos(i / 2.55), 654 + 26 * Math.sin(i / 2.55)]), { col: "#08030f", a1: 0.8, soft: 12 });
      if (hit) cracks(P, fx, fy, outCubic((after + 0.02) / 0.12), 11, 0.16);
      if (a >= 0.08) {
        for (let i = 0; i < 4; i++) { const g = after - 0.09 * i; if (g > 0) N.seal(P, fx, fy, 900 * outCubic(g * 1.6), { squash: 0.17, rot: i + g, a: 1 - ramp(0.25, 0.55, g), w: 1.6 - 0.3 * i, teeth: 16 }); }
        P.fill(quad(fx - 46 * (1 - after), -100, fx + 46 * (1 - after), fy), { col: [2, 1.4, 0.6], add: 1, soft: 40, a1: 0.7 * (1 - ramp(0, 0.4, a)) });
      }
      P.with(body, () => S.full(P, { t: twos(t), pose, lift: 1, free: 1, expression: hit ? "shout" : "power", burst: hit ? 0.45 * Math.exp(-after * 5) : 0, wind: hit ? 2.4 : 1.2, rim: "#ffd27a" }));
      if (f === -1 || f === 0) { // the smears: where the ring was a frame ago, still hanging in the air
        const top = at(850, 140 - above - R * 0.92)[1], low = at(850, gy - above - R * 0.92)[1], cx = at(850, 0)[0] + 3, r = R * K, fade = f === 0 ? 0.7 : 1;
        for (const [u, al] of [[0, 0.4], [0.5, 0.65]]) { const y = mix(top, low, u); P.line(Array.from({ length: 25 }, (_, i) => [cx + r * Math.cos((i / 24) * 6.283), y + r * Math.sin((i / 24) * 6.283)]), [7, 7], [1.8, 1.3, 0.55], { a1: al * fade, wob: 0 }); }
        for (const [dx, len] of [[-1, 0.9], [-0.62, 1.6], [-0.2, 1.1], [0.28, 1.8], [0.7, 1.2], [1, 0.8]]) { const x = cx + dx * r, y = low - r * Math.sqrt(1 - dx * dx * 0.96); P.line([[x, y - 120 * len * fade], [x, y - 50 * len * fade], [x, y + 8]], [0, 9, 2], [2.4, 1.9, 0.9], { a1: 0.9 * fade, wob: 0 }); }
      }
      if (hit && a < 0.08) for (let i = 0; i < 26; i++) { const g = (i / 26) * 6.283 + hash(i) * 0.2, r = 330 + 300 * hash(i + 7); glint(P, fx + Math.cos(g) * r, fy + Math.sin(g) * r * 0.6, 110 + 150 * hash(i + 3), Math.atan2(Math.sin(g) * 0.6, Math.cos(g)), 3 + 7 * hash(i + 9)); }
      if (hit) { burst(P, after, fx, fy, 34, 520, "#c9b4d8", 5); burst(P, after, fx, fy, 22, 720, "#ffd98a", 40); }
    }, cam);
    dust(F, t, 1.3);
    return { neg: hit && a < 0.08 ? 1 : 0, zoomBlur: a > 0.08 ? 0.06 * Math.exp(-(a - 0.08) * 12) : 0, zoomAt: [0.55, 0.9], bloom: 1.15 };
  }],
  // seals of brass light open over the drop, one behind another, stepping away from his ring; each throws back what it passes
  [9.5, (F, t) => {
    const a = t - 9.5, cam = { x: 640, y: 360, zoom: mix(1.1, 1.02, outCubic(a)), roll: mix(0.1, 0.06, a) };
    const p = N.view({ cx: 420, cy: 2600 - 60 * a, cz: -350, f: 640, vx: 800, vy: 60, yaw: -0.2 });
    const born = (j) => 0.04 + 0.12 * j;
    air(F, t, cam, [p.vx - 120, p.vy + 60], 0.1, 1.1);
    F.cels((P) => city(P, p, twos(t)), cam);
    haze(F, t, 640, 0.75, "#3a1a64", cam);
    F.sky("NIGHT", { t, a: "#14062e", aa: 0.45, b: [700, 320, 260, 0], blend: "over", ...cam });
    F.cels((P) => [[700, 560, 0.66, 0], [905, 500, 0.44, 1], [1040, 420, 0.3, 2]].forEach(([x, y, size, j]) => {
      const fly = outCubic(ramp(born(j) + 0.06, born(j) + 0.55, a)), X = x + 560 * size * fly, Y = y + 120 * size * fly - 170 * size * Math.sin(Math.PI * fly), spin = 1.3 * fly, c = Math.cos(spin), n = Math.sin(spin), cy = Y - 180 * size;
      P.with((px, py) => [X + (px - X) * c - (py - cy) * n, cy + (px - X) * n + (py - cy) * c], () => beast(P, { kind: 1 + ((j + 1) % 3), x: X, y: Y, s: size * (1 - 0.35 * fly), t: twos(t), seed: j + 21, g: 1 - fly, face: -1, rim: "#d9a6ff" }));
    }), cam);
    F.cels((P) => {
      // the parapet he stands on, over the drop
      P.fill([[-100, 612, 1], [430, 640, 1], [560, 690, 1], [560, 900, 1], [-100, 900, 1]], { col: "#8d76a2", col2: "#2c1e47", grad: [200, 630, 200, 800], hard: 0.6, jag: 20, ink: INK, inkW: 5, tex: 0.7, rim: "#eab762", rimW: 12, rimDir: [0.3, -1] });
      for (let x = -60; x < 520; x += 120) P.line([[x, 640 + x * 0.05], [x + 20, 800]], [5, 5], INK);
      [[555, 320, 225, 1.35, 1], [800, 270, 150, 0.9, 0.8], [940, 240, 100, 0.65, 0.65], [1032, 222, 68, 0.5, 0.55], [1095, 212, 46, 0.45, 0.5]].map((q, j) => [...q, j]).reverse().forEach(([x, y, r, w, al, j]) => {
        const age = a - born(j), g = outBack(ramp(0, 0.4, age));
        if (g <= 0) return;
        P.with((X, Y) => [x + (X - x) * 0.62, Y + (X - x) * 0.09], () => N.seal(P, x, y, r * g, { rot: (j % 2 ? -1 : 1) * (a * 1.3 + j), a: al * clamp(g), w, teeth: 14 - j }));
        if (age < 0.4) burst(P, age, x, y, 14, r * 2.6, "#ffd98a", j * 11);
      });
    }, cam);
    F.cels((P) => {
      // the ring thrust out at them, the other flipper drawn back
      const u = outBack(ramp(0, 0.22, a)), pose = arm(mix(815, 905, u), mix(150, 318, u), mix(790, 822, u), mix(196, 318, u), mix(0.1, 1.08, u), { above: 130, R: 112, below: 250, hand: [mix(430, 468, u), mix(250, 318, u)] });
      P.fill(Array.from({ length: 14 }, (_, i) => [250 + 150 * Math.cos(i / 2.23), 664 + 22 * Math.sin(i / 2.23)]), { col: "#0a0414", a1: 0.75, soft: 10 });
      P.with(place(250, 668, 0.68), () => S.full(P, { t: twos(t), pose, expression: "power", lift: 0.8, free: 1, burst: 0.3 * Math.exp(-a * 1.4), wind: 2.4, rim: "#ffe09a" }));
    }, cam);
    F.cels((P) => N.orbit(P, 250, 490, t, { n: 9, R: 200, len: 40, spin: 3.4, rise: 80, a: ramp(0.1, 0.5, a) }), cam);
    dust(F, t, 1.2);
    return { bloom: 1.05 };
  }],
  // the doors: far to near, 29 of them, five bolts each. Every locked bay goes out; the far door is what is left
  [10.55, (F, t) => {
    const u = smooth(10.55, 13.05, t), push = smooth(12.7, 13.05, t), cam = { x: 640, y: mix(360, 320, push), zoom: mix(1.0, 1.04, u) + 0.48 * push, roll: -0.02 };
    const p = N.view({ cx: 0, cy: mix(235, 220, u), cz: mix(-380, -470, u), f: 700, vx: 640, vy: 350 });
    const state = locking(t), gone = ramp(11, 12.75, t);
    const dims = (i, s) => { const d = N.DOORS.find((q) => q.i === i && q.s === s); return d ? state(d).dim : i > 0 ? state(N.DOORS[0]).dim : state(N.DOORS.at(-1)).dim; };
    air(F, t, cam, [p.vx, p.vy - 40], 0.1 + 0.4 * gone, 0.6);
    F.cels((P) => {
      const stuck = come(P, p, t, 6.2, 0.62, (d) => inCubic(ramp(-0.38, -0.03, t - shutAt(d))) * 1.05, SPLAY);
      N.nave(P, p, t, state, (dd) => { stuck(dd); if (p.depth(dd.s * N.W, dd.z) > 150) sparks(P, p, dd, t - shutAt(dd)); }, dims, { need: smooth(11.2, 12.8, t), size: 1.35 });
      // the one door left: its morning lies down the floor to the lens
      const [ex, ey] = p(0, 500, N.END);
      halo(P, ex, ey, 40 + 30 * gone, 70 + 50 * gone, [1.6, 1.05, 0.45], 1, 0.05 + 0.25 * gone);
      P.fill([p(-280, 2, N.END, 1), p(280, 2, N.END, 1), p(180, 2, 0, 1), p(-180, 2, 0, 1)], { col: [1.1, 0.72, 0.3], add: 1, soft: 20, a1: 0.3 * gone });
      // the keeper, the flipper closing pair by pair
      const shut = N.DOORS.filter((dd) => t > shutAt(dd)).length / N.DOORS.length, c = twos(shut, 8);
      const pose = arm(832, 402, 770, 390, 0.015, { above: 178, R: 104, hand: [mix(392, 548, c), mix(250, 340, c)] });
      const [x, y] = p(-232, 0, 650), k = (p.k(650, -232) * 300) / 630;
      halo(P, x, y - 300 * k, 70, 110);
      P.fill(Array.from({ length: 14 }, (_, i) => [x + 250 * k * Math.cos(i / 2.23), y + 6 + 42 * k * Math.sin(i / 2.23)]), { col: "#0a0414", a1: 0.75, soft: 8 });
      P.with(place(x, y, k), () => S.full(P, { t: twos(t), pose, expression: t > 12.4 ? "power" : "calm", lift: 0, free: 1, clench: shut > 0.62, rim: "#ffe09a" }));
    }, cam);
    haze(F, t, 700, 0.4, "#2c1250", cam);
    dust(F, t);
    return { bloom: 0.85, zoomBlur: 0.035 * Math.exp(-Math.max(0, t - 12.65) * 12) * (t > 12.65) };
  }],
  // the last door, and the last claw in it
  [13.05, (F, t) => {
    const a = t - SLAM, d = twos(t, 24), cam = { x: 580, y: 360, zoom: a < 0 ? mix(1.0, 1.08, ramp(13.05, SLAM, t)) : mix(1.14, 1.06, outCubic(a * 2)), roll: -0.1 };
    air(F, t, cam, [1150, 200], 0.3);
    F.cels((P) => lastDoor(P, t, d), cam);
    haze(F, t, 690, 0.6, "#2c1250", cam);
    dust(F, t);
    return { neg: a >= 0 && a < 0.08 ? 1 : 0, bloom: 1.05, zoomBlur: a > 0.08 ? 0.09 * Math.exp(-(a - 0.08) * 10) : 0, zoomAt: [0.4, 0.55], bars: 0.07 };
  }],
  // silence. One candle
  [14.3, (F, t) => {
    const a = t - 14.3, d = twos(t), cam = { x: 640, y: 360, zoom: mix(1.0, 1.06, a / 1.3) };
    const fx = 330 + 1.5 * Math.sin(t * 7), fy = 262;
    F.cels((P) => shutDoor(P), cam);
    F.sky("GLOOM", { t, k: 0.62, b: [fx + 260, fy + 40, 520, 0], blend: "over", ...cam });
    F.cels((P) => {
      staff(P, { grip: [1168, 500], ang: 0.05, above: 190, below: 400, R: 92, n: 9, t, swing: 0.5, rim: "#ffc468" });
      P.with((x, y) => [850 + (x - 640) * 0.86, 108 + y * 0.86, 0.86], () => S.bust(P, { t: d, flame: mix(0.42, 0.16, smooth(0.6, 1.1, a)), glow: 0.8, wind: 0.25, yaw: -0.3 * smooth(0, 0.7, d - 14.3), pitch: 0.06, rim: "#ffc468" }));
    }, cam);
    F.sky("GLOOM", { t, k: 0.6, b: [fx + 200, fy + 60, 560, 0], blend: "over", ...cam });
    F.cels((P) => candle(P, t, fx, fy), cam);
    dust(F, t, 0.35);
    return { bloom: 1.15, bars: 0.11, fade: smooth(1.18, 1.3, a) };
  }],
  // daylight. The keeper's shape burns down into the pup, his keys ring down to nothing, and the world is the world
  [BACK, (F, t) => {
    const a = t - BACK, m = smooth(0.35, 1.05, a), cam = { x: mix(PUP[0], 640, m), y: mix(PUP[1] - 130, 360, m), zoom: mix(1.5, 1, m) };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, a - 0.3)), aa: 0, ...cam });
    if (a < 0.86) F.cels((P) => {
      const m = 1 - ramp(0.08, 0.74, a);
      N.seal(P, PUP[0], 660, 250 * (0.4 + 0.6 * m), { rot: -a * 3, squash: 0.3, a: 1 - ramp(0.55, 0.85, a) });
      if (a < 0.8) morph(P, t, m, PUP[0], mix(650, 672, m), mix(0.56, 0.66, m));
    }, cam);
    if (a < 1.05) F.cels((P) => {
      const gone = 1 - ramp(0.55, 1.05, a);
      N.orbit(P, PUP[0], mix(470, 640, smooth(0.1, 0.9, a)), t, { n: 11, R: 120 + 260 * outCubic(a), len: 58, spin: 3, a: gone });
      for (let i = 0; i < 24; i++) { const h = hash(i), an = hash(i + 5) * 6.283, r = 60 + 300 * h * outCubic(a); glint(P, PUP[0] + Math.cos(an) * r, 520 + Math.sin(an) * r * 0.7 + 150 * a * a, 16 * gone, 1.571, 3 * gone); }
    }, cam);
    return { flash: 1 - smooth(0, 0.16, a), flashC: [1, 0.94, 0.82], bloom: 0.9 * (1 - smooth(0.2, 0.9, a)), vig: 0, grain: 0.03 * (1 - smooth(0.4, 1.0, a)), fringe: 0, sat: 1, knee: 1.05 };
  }],
];

// the doorway the whole frame is about: jamb on the left, the leaf sweeping in from the right until it meets it
const JAMB = 232;
function lastDoor(P, t, d) {
  const a = t - SLAM, u = ramp(13.05, SLAM, t), edge = a < 0 ? mix(1060, JAMB, inCubic(u) * 0.7 + u * 0.3) : JAMB + 26 * Math.exp(-a * 14) * Math.abs(Math.sin(a * 34));
  const arch = [[JAMB - 18, 800], [JAMB - 18, 250], [JAMB + 120, 40], [JAMB + 420, -130]];
  P.fill([[JAMB - 60, 800, 1], [JAMB - 60, -150, 1], [1400, -150, 1], [1400, 800, 1]], { col: "#08030f", col2: "#2c1250", grad: [400, 100, 400, 720] });
  if (a < 0) thing(P, { x: 420, y: 860, s: 1.2, t: d, seed: 12, reach: 0.1, face: 1, detail: 0, glow: 1 - smooth(-0.12, 0, a) });
  // the stone round the opening
  P.fill([[-200, -200, 1], [JAMB + 520, -200, 1], [JAMB + 420, -130, 1], [JAMB + 120, 40], [JAMB - 18, 250], [JAMB - 14, 820, 1], [-200, 820, 1]], { col: "#8d76a2", col2: "#3d2e58", grad: [JAMB, 100, -60, 700], hard: 0.6, jag: 26, ink: INK, inkW: 5, tex: 0.7, rim: "#eab762", rimW: 16, rimDir: [1, -0.2] });
  P.line(arch, [52, 52], "#6a5488");
  P.line(arch.map(([x, y]) => [x + 26, y + 8]), [6, 6], "#eab762");
  for (let i = 0; i < 6; i++) P.line([[-200, 40 + 140 * i], [JAMB - 46, 30 + 140 * i]], [7, 7], INK, { a1: 0.8 });
  for (let i = 0; i < 6; i++) P.line([[JAMB - 130 - (i % 2) * 80, 40 + 140 * i], [JAMB - 130 - (i % 2) * 80, 170 + 140 * i]], [5, 5], INK, { a1: 0.8 });
  const reach = outCubic(ramp(13.05, 13.34, t)), pinned = a >= 0, limp = smooth(0.3, 0.75, a);
  const hand = (x, y, s, clip) => claw(P, { x, y, ang: 1.66 + 0.24 * limp + (pinned ? 0.1 * Math.exp(-a * 7) * Math.sin(a * 55) : 0), s, curl: pinned ? mix(0.05, 0.7, smooth(0.04, 0.3, a)) : 0.12, t: pinned ? 0 : d, seed: 9, arm: 0, rim: "#d6a8ff", clip });
  const wx = Math.min(mix(330, 690, reach), edge - 70), wy = mix(330, 450, reach), ws = mix(0.6, 1.55, reach);
  if (!pinned) {
    // the arm: thin and far back in the dark, thick at the wrist as it comes at the lens
    const root = [JAMB + 90, 250], mid = [mix(root[0], wx, 0.35), wy + 90], w = 70 * ws;
    P.fill([[root[0], root[1] - 14], [mid[0] + 20, mid[1] - w * 0.75], [wx + 10, wy - w * 0.55], [wx + 16, wy + w * 0.55], [mid[0] - 10, mid[1] + w * 0.45], [root[0] - 30, root[1] + 16]], { col: "#241040", col2: "#0d0616", grad: [wx, wy, root[0], root[1]], ink: "#04020a", inkW: 4, rim: "#8a5bd0", rimW: 8, rimDir: [0.3, -1], tex: 0.5 });
    P.fill([[root[0] - 90, 120, 1], [root[0] + 90, 120, 1], [root[0] + 90, 380, 1], [root[0] - 90, 380, 1]], { col: "#0b0418", soft: 70, a1: 0.85 });
    hand(wx, wy, ws);
  }
  // the leaf
  const leaf = [[edge, 820, 1], [edge, 250], [edge + 138, 40], [edge + 438, -130, 1], [1420, -200, 1], [1420, 900, 1]];
  P.fill(leaf.map(([x, y, c]) => [x - 34, y, c]), { col: "#05020a", a1: 0.6, soft: 26 });
  P.fill(leaf, { col: "#7a536c", col2: "#2c1a38", grad: [edge, 200, edge + 800, 400], hard: 0.55, jag: 30, ink: INK, inkW: 6, tex: 0.75, rim: "#f2bd66", rimW: 20, rimDir: [-1, -0.1] });
  for (let i = 1; i < 7; i++) { const x = edge + i * 150; P.line([[x, -200], [x, 900]], [9, 9], "#1b0f25", { clip: leaf }); P.line([[x + 14, -200], [x + 14, 900]], [4, 4], "#a5758c", { clip: leaf, a1: 0.7 }); }
  // two iron straps in from the hinges, studded
  for (const y of [143, 569]) {
    P.fill([[edge + 420, y - 4, 1], [edge + 480, y - 30], [1420, y - 34, 1], [1420, y + 34, 1], [edge + 480, y + 30]], { col: "#55466c", col2: "#1b1029", grad: [0, y - 34, 0, y + 34], hard: 0.7, ink: INK, inkW: 4, rim: "#e6b25c", rimW: 6, rimDir: [0, -1], clip: leaf });
    for (let x = edge + 500; x < 1400; x += 90) P.fill(quad(x - 8, y - 8, x + 8, y + 8), { col: BRASS.lit, ink: INK, inkW: 3, clip: leaf });
  }
  // five bolts, each home into its keeper on the jamb
  for (let i = 0; i < N.BOLTS; i++) {
    const y = 72 + 142 * i, g = outCubic(ramp(0.1 + 0.07 * i, 0.19 + 0.07 * i, a)), x0 = mix(edge + 90, JAMB - 100, g), x1 = edge + 330;
    P.fill(quad(x0, y - 26, x1, y + 26), { col: "#f0c064", col2: BRASS.dark, grad: [x0, y - 26, x0, y + 26], hard: 0.6, jag: 5, ink: INK, inkW: 4.4, tex: 0.3, rim: "#fff0c0", rimW: 7, rimDir: [-0.4, -1] });
    P.line([[x0 + 16, y - 13], [x1 - 20, y - 13]], [0, 6, 6, 0], "#fff6d8");
    for (const bx of [edge + 60, edge + 240]) P.fill(quad(bx - 22, y - 40, bx + 22, y + 40), { col: "#4a3a5e", col2: "#1e1430", grad: [bx - 22, y, bx + 22, y], hard: 0.8, ink: INK, inkW: 4, rim: "#e6b25c", rimDir: [-1, -0.3] });
    for (const bx of [edge + 60, edge + 240]) for (const by of [y - 30, y + 30]) P.fill(quad(bx - 5, by - 5, bx + 5, by + 5), { col: BRASS.lit, ink: INK, inkW: 2 });
    P.fill(quad(JAMB - 112, y - 46, JAMB - 46, y + 46), { col: "#6a5a80", col2: "#1e1430", grad: [JAMB - 112, y, JAMB - 46, y], hard: 0.8, ink: INK, inkW: 5, rim: "#f2bd66", rimW: 8, rimDir: [1, -0.4] });
    for (const by of [y - 34, y + 34]) P.fill(quad(JAMB - 85, by - 6, JAMB - 73, by + 6), { col: BRASS.lit, ink: INK, inkW: 2 });
    const age = a - (0.19 + 0.07 * i);
    if (age > 0 && age < 0.3) { glint(P, JAMB - 60, y, 190 * (1 - age / 0.3), 0, 9); burst(P, age, JAMB - 60, y, 9, 380, "#ffe2a0", i * 17); }
  }
  // the seam, and the ends of the claw that did not get back through it
  if (pinned) P.line([[edge - 5, 250], [edge - 5, 800]], [12, 12], "#030108");
  // fingers hooked round the edge of the leaf; once it is home, the knuckles stay in the seam
  if (edge < 900) hand(Math.min(wx, edge - 70), wy + 26 * limp, ws, [[edge - 4, 180, 1], [edge + 430, 180, 1], [edge + 430, 760, 1], [edge - 4, 760, 1]]);
  if (pinned) for (const [y, r] of [[388, 24], [436, 31], [492, 29], [542, 22]]) {
    P.fill([[edge - 12, y - r], [edge + r * 0.7, y - r * 0.8], [edge + r * 1.3, y + 4], [edge + r * 0.6, y + r * 0.85], [edge - 12, y + r * 0.9]], { col: "#1c0c30", col2: "#0d0616", grad: [edge, y - r, edge, y + r], ink: "#04020a", inkW: 4, rim: "#d6a8ff", rimW: 7, rimDir: [0.2, -1] });
  }
  if (pinned) {
    // what it was leaves as smoke: tapering wisps, inked, curling up off the fingers
    for (let i = 0; i < 7; i++) {
      const g = ramp(0.16 + 0.06 * i, 0.74 + 0.06 * i, a);
      if (g <= 0 || g >= 1) continue;
      const x = edge + 40 + 190 * hash(i), y = 380 + 90 * hash(i + 3) - 170 * g, h = 90 + 220 * g, w = (8 + 18 * hash(i + 5)) * (1 - g), m = i % 2 ? 1 : -1;
      const q = [[x, y + 40], [x + m * 22 + 14 * g, y - h * 0.3], [x - m * (16 + 30 * g), y - h * 0.66], [x + m * 6, y - h], [x + m * 34, y - h * 0.95]];
      P.line(q, [0, w + 3, w * 0.6 + 2, w * 0.3 + 1, 0], "#0c0416", { a1: 0.85 * (1 - g) });
      P.line(q.map(([px, py]) => [px - 2, py]), [0, w * 0.55, w * 0.34, w * 0.16, 0], "#8a5bd0", { a1: 0.75 * (1 - g) });
    }
    glint(P, edge, 430, 500 * Math.exp(-a * 7), 1.571, 16 * Math.exp(-a * 7));
    burst(P, a, edge, 430, 30, 600, "#ffd98a", 90);
  }
}

// one candle on an iron dish, his ring's smallest key hung under it
function candle(P, t, x, y) {
  const lean = 7 * Math.sin(t * 2.3) + 3 * Math.sin(t * 7.1), h = 1 + 0.06 * Math.sin(t * 11);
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
  await F.loadPlates("pr-topograph-432");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16.0 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}

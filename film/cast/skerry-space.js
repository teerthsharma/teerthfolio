// The clash in real space: the ringed arena as signed distances (film/space.js), the camera that runs round the point of impact,
// and the loose things hanging in the air between (stones, sand, frozen lightning), projected from the same world.
import { at } from "../space.js";
import { clamp, hash, outCubic, ramp, smooth } from "../fx.js";
import { bolt } from "./skerry-god.js";

const INK = "#140f18";
export const HIT = 11.36, SNAP = 12.78;
// the fighters stand along x, the pup on the left of the first view; the two fists meet at CLASH
export const PUP3 = [-1.75, 0, 0], GOD3 = [2.75, 0, 0], CLASH = [0.35, 2.12, 0];
export const PUPH = 4.7, GODH = 5.7;

// world time: after the hit it all but stops, at the snap it runs again
export const warp = (t) => (t < HIT ? t : t < SNAP ? HIT + (t - HIT) * 0.05 : HIT + (SNAP - HIT) * 0.05 + (t - SNAP));

// ---- the cameras. The clash is cut as set-ups, and each has its own move: [from, to, at the start, at the end, hardness of the ease].
// a set-up: azimuth round the clash (deg), distance, eye height, aim x, aim y, lens (deg), bank (deg)
export const SKY_AT = HIT + 2 / 24, RISE = 11.96, HAND = 12.25, LUNGE = 12.55, THRU = SNAP + 8 / 24, CHASE = 13.28;
const CAMS = [
  [10.5, 10.78, [-22, 10.4, 1.1, 0.35, 2.9, 46, -6], [-8, 8.2, 1.0, 0.35, 2.8, 42, -8]],
  [10.78, 11.01, [38, 8.2, 0.8, 0.4, 2.7, 48, 9], [24, 6.8, 0.8, 0.4, 2.7, 44, 6]],
  [11.01, 11.2, [-42, 8.2, 0.7, 0.3, 2.9, 48, -10], [-28, 6.8, 0.7, 0.3, 2.9, 44, -7]],
  [11.2, SKY_AT, [-7, 7, 1.3, 0.35, 2.6, 42, -12], [6, 5.8, 1.3, 0.35, 2.6, 37, -9]],
  // the crane: thrown back and down to the sand, then round, looking up at what the two fists have done to the sky
  [SKY_AT, RISE, [-30, 6.0, 1.5, 0.35, 2.4, 52, -9], [34, 11.4, 0.45, 0.35, 6.2, 76, 4], 4],
  [RISE, HAND, [40, 7.6, 0.6, 2.0, 4.0, 62, 11], [14, 6.0, 0.35, 2.3, 7.8, 70, 4]],
  [HAND, LUNGE, [-52, 7.6, 1.7, -1.0, 3.0, 44, -7], [-12, 5.8, 1.7, -1.0, 3.0, 37, -2]],
  [LUNGE, SNAP, [-30, 10.5, 1.2, 0.3, 2.8, 50, -10], [-8, 5.0, 1.6, 0.5, 2.4, 44, -7]],
  [THRU, CHASE, [8, 8.5, 0.9, 0.8, 3.4, 66, -11], [34, 12.5, 0.8, 1.2, 4.2, 72, -3]],
  [CHASE, 13.45, [-46, 11, 1.0, 1.5, 3.4, 62, 9], [2, 7.4, 0.9, 1.5, 3.0, 52, 3]],
];
export function view(t) {
  const [t0, t1, p, q, hard = 2.2] = CAMS.findLast((c) => t >= c[0]) ?? CAMS[0];
  const u = ramp(t0, t1, t), k = 0.82 * (1 - (1 - u) ** hard) + 0.18 * u; // away fast, and never quite still
  // the swing round is steadier than the throw, so the camera is still travelling when the shot is cut
  const [a, D, h, x, y, fov, roll] = p.map((v, i) => v + (q[i] - v) * (i ? k : 0.3 * k + 0.7 * u)), th = (a * Math.PI) / 180;
  return { eye: [x + D * Math.sin(th), h, D * Math.cos(th)], to: [x, y, 0], fov, roll: (roll * Math.PI) / 180, az: a };
}

// the hole the blow tears in the storm: its radius on the cloud deck, metres
export const rent = (t) => (t < HIT ? 0 : t < SNAP ? 24 * outCubic((t - HIT) / 0.34) + 4 * (t - HIT) - 7 * smooth(12.4, SNAP, t) : Math.min(110, 22 + 190 * outCubic((t - SNAP) / 0.5)));
// the pillar of light standing on the two fists
export const column = (t) => (t < HIT ? 0 : t < SNAP ? outCubic((t - HIT) / 0.22) * (1 - 0.45 * smooth(12.35, SNAP, t)) : 1 + 1.1 * Math.exp(-(t - SNAP) * 5));

// the shock: a wall of sand on the floor and a shell of air, both all but still until the snap
export const shockR = (t) => (t < HIT ? 0 : t < SNAP ? 1.2 + 1.5 * outCubic((t - HIT) / 0.2) + 0.35 * (t - HIT) : Math.min(14.4, 3.2 + 25 * (t - SNAP) - 6 * (t - SNAP) ** 2));
export const shellR = (t) => (t < HIT ? 0 : t < SNAP ? 0.45 + 0.75 * outCubic((t - HIT) / 0.25) + 0.12 * (t - HIT) - 0.55 * smooth(12.25, 12.74, t) : 0.6 + 20 * (t - SNAP));

// ---- the loose things
const centre = [CLASH[0], 0, 0];
const clear = (p) => p[1] > 5.2 || (Math.hypot(p[0] - PUP3[0], p[2] - PUP3[2]) > 3 && Math.hypot(p[0] - GOD3[0], p[2] - GOD3[2]) > 2.6);
// stones: where each hangs, how big, how it turns. The camera's own circle (4 .. 8 out, low) is kept clear
const STONES = [];
for (let i = 0; STONES.length < 130 && i < 1400; i++) {
  const a = hash(i + 1) * 6.283, rho = 1.4 + 12 * hash(i + 2) ** 1.2, y = 0.2 + 7.5 * hash(i + 3) ** 1.5, p = [centre[0] + rho * Math.sin(a), y, rho * Math.cos(a)];
  if (!clear(p) || (rho > 3.8 && rho < 8.6 && y < 3.6)) continue;
  const big = hash(i + 4);
  STONES.push({ p, r: big > 0.93 ? 0.3 + 0.18 * hash(i) : big > 0.7 ? 0.14 + 0.1 * hash(i) : 0.045 + 0.07 * hash(i), i });
}
// great blocks put where the camera sweeps past them: az is when, out how far from the clash
for (const [az, out, y, r, i] of [[-24, 3.0, -0.25, 0.55, 901], [17, 3.1, -0.35, 0.55, 902], [4, 2.6, 6.1, 0.55, 903], [44, 2.4, 5.6, 0.36, 904]]) {
  const th = (az * Math.PI) / 180;
  STONES.push({ p: [centre[0] + out * Math.sin(th), y, out * Math.cos(th)], r, i, hero: true });
}
// a stone at time t: rises out of the floor at the hit, hangs, is torn away at the snap
function stoneAt(s, t) {
  const up = outCubic((t - HIT) / 0.24), tw = warp(t), from = [centre[0] + (s.p[0] - centre[0]) * 0.3, 0, s.p[2] * 0.3];
  const p = from.map((v, k) => v + (s.p[k] - v) * up);
  p[1] += 0.05 * Math.sin(t * 2 + s.i) * up;
  const d = Math.max(0, t - SNAP);
  if (d > 0) {
    const dir = [s.p[0] - CLASH[0], (s.p[1] - 1) * 0.5, s.p[2]], L = Math.hypot(...dir) || 1, v = 11 + 16 * hash(s.i + 8);
    for (let k = 0; k < 3; k++) p[k] += (dir[k] / L) * v * d * (1 - 0.3 * d);
    p[1] += 1.5 * d - 5 * d * d;
  }
  return { p, spin: s.i * 1.7 + tw * 4 + t * 0.35 };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const SUN = unit([-0.55, 0.65, -0.45]);
// an icosahedron, each corner pushed in or out: a broken stone
const PHI = 1.618;
const CORNERS = [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]].map((v) => v.map((x) => x / 1.902));
const FACES = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
function hull(pts) {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (q) => q.reduce((h, p) => { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); return h; }, []);
  return [...half(s).slice(0, -1), ...half(s.reverse()).slice(0, -1)];
}
// one stone as eight flat faces: three tones from the sun, and gold on whatever looks at the clash
function stone(P, cam, s, t, light) {
  const { p, spin } = stoneAt(s, t), c = at(cam, p);
  if (c.z < 0.5 || c.k * s.r < 0.8 || c.x < -500 || c.x > 1780 || c.y < -500 || c.y > 1220) return;
  const cs = Math.cos(spin), sn = Math.sin(spin), tilt = hash(s.i + 5) * 6.283, ct = Math.cos(tilt), st = Math.sin(tilt);
  const squash = [0.8 + 0.9 * hash(s.i + 1), 0.45 + 0.45 * hash(s.i + 2), 0.55 + 0.7 * hash(s.i + 12)];
  const V = CORNERS.map((v, k) => {
    const r = s.r * (0.42 + 1.0 * hash(s.i * 7 + k)), q = v.map((x, j) => x * r * squash[j]);
    const a = [q[0] * ct - q[1] * st, q[0] * st + q[1] * ct, q[2]];
    return [p[0] + a[0] * cs - a[2] * sn, p[1] + a[1], p[2] + a[0] * sn + a[2] * cs];
  });
  const S = V.map((v) => { const a = at(cam, v); return [a.x, a.y]; });
  const ink = clamp(c.k * s.r * 0.045, 0.9, 4.5), far = smooth(9, 20, c.z);
  P.fill(hull(S).map((q) => [...q, 1]), { col: far > 0.5 ? "#7a3a48" : "#8a4a3a", ink: INK, inkW: ink * 1.6, wob: 0.6 });
  for (const f of FACES) {
    const [a, b, d] = f.map((k) => V[k]), m = [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3];
    let n = unit(cross(sub(b, a), sub(d, a)));
    if (dot(n, sub(m, p)) < 0) n = n.map((v) => -v);
    if (dot(n, sub(cam.eye, m)) <= 0) continue;
    const toHit = dot(n, unit(sub(CLASH, m))), sun = dot(n, SUN);
    const own = hash(s.i * 3 + f[0] * 17 + f[1] * 5 + f[2]) > 0.55 ? 1 : 0;
    const col = light > 0.2 && toHit > 0.8 ? ["#ffd074", "#f0a450"][own] : sun > 0.45 ? ["#f0b070", "#d89058"][own] : sun > -0.05 ? ["#b4663c", "#944e38"][own] : ["#52243c", "#3a1632"][own];
    P.fill(f.map((k) => [...S[k], 1]), { col, ink: INK, inkW: ink * 0.3, inkA: 0.55, wob: 0.6, tex: 0.7 });
  }
  const size = c.k * s.r;
  if (size > 26) for (let j = 0; j < 7; j++) { // cracks and chips, drawn on
    const h = (n) => hash(s.i * 31 + j * 7 + n) - 0.5, x = c.x + size * 1.1 * h(1), y = c.y + size * 0.8 * h(2), dx = size * 0.45 * h(3), dy = size * 0.45 * h(4);
    P.line([[x - dx, y - dy, 1], [x + dy * 0.3, y - dx * 0.3, 1], [x + dx, y + dy, 1]], [0, Math.min(6, size * 0.035), 0], j % 3 ? "#2a0e24" : "#ffd9a0", { clip: hull(S).map((q) => [...q, 1]), wob: 1.4 });
  }
}
// all stones whose depth lies in [near, far), the farthest first
export function stones(P, cam, t, near, far, light = 1) {
  if (t < HIT) return;
  const list = STONES.map((s) => [s, at(cam, stoneAt(s, t).p).z]).filter(([, z]) => z >= near && z < far).sort((a, b) => b[1] - a[1]);
  for (const [s] of list) {
    if (t > SNAP + 0.04) { // torn away: each drags its own streak
      const a = at(cam, stoneAt(s, t - 0.045).p), b = at(cam, stoneAt(s, t).p);
      if (a.z > 0.5 && b.z > 0.5) P.line([[a.x, a.y], [b.x, b.y]], [0, Math.min(90, b.k * s.r * 1.1)], "#ffd9a0", { a1: 0.55, wob: 0 });
    }
    stone(P, cam, s, t, light);
  }
}

// sand: grains lifted in a low dome, caught in the air, then flung flat past the lens
const GRAINS = Array.from({ length: 520 }, (_, i) => {
  const a = hash(i + 301) * 6.283, rho = 0.5 + 6.5 * hash(i + 302) ** 1.1, y = 0.05 + (2.8 - rho * 0.25) * hash(i + 303) ** 2.2;
  return { p: [centre[0] + rho * Math.sin(a), Math.max(0.04, y), rho * Math.cos(a)], i };
});
function grainAt(g, t) {
  const up = outCubic((t - HIT) / 0.2), d = Math.max(0, t - SNAP), dir = [g.p[0] - centre[0], 0, g.p[2]], L = Math.hypot(...dir) || 1, v = (9 + 22 * hash(g.i + 4)) * d;
  return [centre[0] + dir[0] * (0.35 + 0.65 * up) + (dir[0] / L) * v, g.p[1] * up + d * (3 * hash(g.i + 6) - 0.5), dir[2] * (0.35 + 0.65 * up) + (dir[2] / L) * v];
}
export function sand(P, cam, t, near, far) {
  if (t < HIT) return;
  for (const g of GRAINS) {
    const p = grainAt(g, t), a = at(cam, p);
    if (a.z < Math.max(0.7, near) || a.z >= far || a.x < -60 || a.x > 1340 || a.y < -60 || a.y > 780) continue;
    const r = clamp(a.k * (0.008 + 0.022 * hash(g.i + 9) ** 2), 0.7, 11), col = g.i % 4 === 0 ? "#fff0c4" : g.i % 4 === 1 ? "#a85030" : "#ffc878";
    if (t > SNAP + 0.04) {
      const b = at(cam, grainAt(g, t - 0.04));
      if (b.z > 0.6) { P.line([[b.x, b.y], [a.x, a.y]], [0, r * 1.5], col, { wob: 0 }); continue; }
    }
    const th = g.i + warp(t) * 9;
    P.fill([[a.x + r * 1.4 * Math.cos(th), a.y + r * 1.4 * Math.sin(th), 1], [a.x - r * Math.sin(th), a.y + r * Math.cos(th), 1], [a.x - r * 1.4 * Math.cos(th), a.y - r * 1.4 * Math.sin(th), 1], [a.x + r * 0.7 * Math.sin(th), a.y - r * 0.7 * Math.cos(th), 1]], { col, ink: INK, inkW: r > 4 ? 1.6 : 0, wob: 0 });
  }
}

// the storm caught mid-strike: great bolts from the cloud to the sand and the tiers, standing still while the camera goes round them
const STRIKES = [[-40, 13, 3], [152, 14, 0], [205, 12, 0], [250, 14.5, 4], [112, 13, 2], [305, 15, 6], [178, 22, 8]];
export function lightning(P, cam, t) {
  if (t < HIT - 0.01) return;
  const age = Math.max(0, t - SNAP), a1 = 1 - ramp(0.05, 0.3, age);
  if (a1 <= 0) return;
  STRIKES.forEach(([az, out, floor], i) => {
    const th = (az * Math.PI) / 180, pts = [];
    for (let k = 0; k <= 6; k++) {
      const u = k / 6, j = (s) => (hash(i * 31 + k * 7 + s) - 0.5) * (k % 6 ? 2.6 : 0.4);
      pts.push([centre[0] + (out + 3 * u) * Math.sin(th) + j(1), 19 - (19 - floor) * u, (out + 3 * u) * Math.cos(th) + j(2)]);
    }
    const q = pts.map((p) => at(cam, p));
    for (let k = 0; k < 6; k++) if (q[k].z > 1 && q[k + 1].z > 1) {
      const w = clamp(q[k + 1].k * 0.085, 1.4, 7) * a1;
      bolt(P, [q[k].x, q[k].y], [q[k + 1].x, q[k + 1].y], i * 17 + k, w, 4);
      if (k === 2 || k === 4) bolt(P, [q[k].x, q[k].y], [q[k].x + (hash(i + k) - 0.5) * q[k].k * 5, q[k].y + q[k].k * 2.4], i * 41 + k, w * 0.45, 5);
    }
  });
}

// ---- the arena. uA: world time, tally lines cut, age of the newest, radius of the sand wall. uB: the clash point, its light.
// uC: the crowd's eruption, how far the floor has broken, radius of the shell of air, the hole in the storm. uD: pup x, god x, god z, how far the stage is
// dimmed behind the drawings. uK: the pillar of light
export const ARENA = /* glsl */ `
#define STEPS 190
const float R0 = 15.;
int gM, gPart; float gId;
float wrap(float a) { return mod(a + 3.14159265, 6.2831853) - 3.14159265; }
float person(vec3 p, float r, float a, float k) {
  float rc = R0 + 1.45 + 1.3 * k, h = 2.6 + .9 * k, n = floor(6.2831853 * rc / .86), c = 6.2831853 / n, ci = floor(a / c), x = (a - (ci + .5) * c) * r;
  vec2 id = vec2(ci, k);
  float h1 = hash(id), h2 = hash(id + 7.), h3 = hash(id + 19.), edge = .5 * c * r - abs(x) + .08;
  if (h3 < .07) return max(edge, .25);
  float wave = uC.x * max(0., sin(uA.x * 9. - ci * .42 - k * .9)), up = wave * .38 + .03 * h1;
  vec3 q = vec3(x - (h2 - .5) * .3, p.y - h - up, r - rc - (h1 - .5) * .4);
  q.x -= (q.y - .2) * (h1 - .5) * .35; // nobody sits straight
  // shoulders wider than the seat, a head of its own size, brims and hoods, arms up in ones and twos
  float u = clamp((q.y - .2) / (.52 + .16 * h2), 0., 1.);
  float body = (length(vec3(q.x * (.95 - .2 * u), q.y - .2 - u * (.52 + .16 * h2), q.z * 1.25)) - (.25 + .07 * h1) + .07 * u * u) * .8;
  vec3 hq = q - vec3(0, 1.04 + .2 * h2, -.02);
  float head = length(hq * vec3(1.05, .92, 1)) - (.145 + .06 * h3);
  float hat = h2 > .72 ? max(length(hq.xz) - .3, abs(hq.y - .1) - .035) : h2 < .14 ? length(hq - vec3(0, .09, .05)) - .19 : 1e5;
  float arm = 1e5;
  if (h3 > .42 || wave > .2) {
    float side = h1 > .62 ? (h3 > .7 ? q.x : -q.x) : abs(q.x), sway = .12 * sin(uA.x * 7. + h1 * 30.);
    arm = capsule(vec3(side, q.y, q.z), vec3(.2, .72, 0), vec3(.3 + .25 * h1 + sway, 1.3 + .4 * h2 + .15 * wave, -.04), .06);
  }
  float d = min(min(body, hat), min(head, arm));
  if (d < .06) { gPart = d == head ? 1 : d == arm ? 2 : d == hat ? 3 : 0; gId = h1 + 3. * k + ci * .013; }
  return min(d, max(edge, .09));
}
float map(vec3 p) {
  float tw = uA.x, r = length(p.xz), d = p.y; gM = 1;
  if (r < R0 - 1.2) d = min(d, R0 - .2 - r);
  else {
    float a = atan(p.x, p.z);
    float wall = max(max(R0 - r, r - R0 - .8), p.y - 3.15);
    wall = min(wall, max(max(R0 - .2 - r, r - R0 - .85), abs(p.y - 3.3) - .17));
    float pil = abs(wrap(a * 22.)) / 22. * r;
    wall = min(wall, max(max(R0 - .22 - r, r - R0), max(pil - .3, p.y - 3.2)) + .001);
    float ta = abs(wrap(a - 3.49)) * R0;
    if (ta < 6.2) wall = min(wall, max(max(R0 - .3 - r, r - R0), max(ta - 5.9, p.y - 3.75)));
    if (wall < d) { d = wall; gM = 2; }
    if (r > R0 - .2) {
      float ti = clamp(floor((r - R0 - .8) / 1.3), 0., 6.), stair = 1e5;
      for (float k = max(ti - 1., 0.); k <= min(ti + 1., 6.); k++) stair = min(stair, max(R0 + .8 + 1.3 * k - r, p.y - (2.6 + .9 * k)));
      float aisle = abs(wrap(a * 9. + 1.2)) / 9. * r;
      if (stair < d) { d = stair; gM = 3; }
      if (r < 25. && p.y < 10.5) for (float k = max(ti - 1., 0.); k <= ti; k++) { float c = max(person(p, r, a, k), .8 - aisle); if (c < d) { d = c; gM = 4; } }
    }
    if (r > 22.) {
      float g = max(max(25. - r, r - 26.4), p.y - 13.4), cell = 6.2831853 / 56., x = (mod(a, cell) - cell * .5) * 25.;
      float arch = min(max(abs(x) - .82, max(8.9 - p.y, p.y - 11.1)), length(vec2(x, p.y - 11.1)) - .82);
      g = max(g, -max(arch, r - 25.7));
      g = min(g, max(max(24.6 - r, r - 26.6), abs(p.y - 13.55) - .28));
      g = min(g, max(max(24.75 - r, r - 26.4), abs(p.y - 8.55) - .2));
      g = min(g, max(max(24.75 - r, r - 25.1), max(abs(abs(x) - 1.22) - .18, max(8.6 - p.y, p.y - 13.4))));
      float pc = 6.2831853 / 28., pi = floor(a / pc), px = (a - (pi + .5) * pc) * r;
      g = min(g, max(length(vec2(px, r - 25.6)) - .07, abs(p.y - 14.9) - 1.5));
      if (g < d) { d = g; gM = 5; }
      float fl = px - .1, fy = p.y - 15.9, wv = .22 * sin(fl * 4. - tw * 11. + pi);
      float flag = max(max(-fl, fl - 1.5), max(abs(fy - wv * fl) - .42 * (1. - fl / 1.6), abs(r - 25.6 - wv) - .05)) * .7;
      if (flag < d) { d = flag; gM = 9; gId = pi; }
      float bc = 6.2831853 / 16., bi = floor(a / bc), bx = (a - (bi + .5) * bc) * r - .12 * sin(p.y * 1.3 + tw * 3. + bi);
      float wave = .3 * sin(p.y * 1.7 - tw * 5. + bi * 1.7) * smoothstep(13., 8., p.y);
      float bn = max(max(abs(bx) - .9, abs(r - 24.15 - wave) - .06), max(p.y - 13.3, 6.3 + 1. * (1. - abs(bx) / .9) - p.y)) * .7;
      if (bn < d) { d = bn; gM = 6; gId = bx; }
    }
  }
  vec2 q = p.xz - uB.xz; float rq = length(q);
  if (uC.y > 0. && rq < 4.5 && p.y < 2.) {
    float c = 6.2831853 / 15., aq = atan(q.x, q.y), i = floor(aq / c), h = hash(vec2(i, 3.)), rr = 1.3 + 1.3 * h + max(uA.w - 3.2, 0.) * .5, sz = uC.y * (.09 + .2 * hash(vec2(i, 9.)));
    vec3 s = vec3((aq - (i + .5) * c) * rq, p.y, rq - rr);
    s.yz = rot(-(.45 + .55 * h)) * (s.yz - vec2(sz * .25, 0));
    float sl = max(box(s, vec3(sz * 1.3, sz * .7, sz * .28), .02), dot(s, normalize(vec3(h - .5, 1., .4))) - sz * .7) + .16 * (noise3(p * 6.) - .5) + .07 * (noise3(p * 15.) - .5);
    sl = min(sl * .6, max(c * rq * .5 - abs(s.x), .1) + max(sl, 0.));
    if (sl < d) { d = sl; gM = 7; }
  }
  if (uA.w > 0. && uA.w < 17. && p.y < 4.) {
    float S = uA.w, aq = atan(q.x, q.y), n1 = noise(vec2(aq * 9., 2.)), n2 = noise(vec2(aq * 19., 7.));
    float hh = (.12 + 1.9 * n1 * n2 + .5 * n2 * n2) * (.22 + 1.1 * smoothstep(3.3, 6., S)) * (1. - .55 * smoothstep(7., 11., S) + 1.1 * smoothstep(11., 14.4, S));
    float land = smoothstep(9., 13.5, S), cl = aq * 52. / 6.2831853, f = fract(cl) - .5;
    hh = mix(hh, (.35 + .75 * hash(vec2(floor(cl), 4.))) * (.55 + .75 * sqrt(max(0., 1. - 4. * f * f))), land);
    hh *= 1. - .7 * smoothstep(.2, .7, uA.x - ${(HIT + (SNAP - HIT) * 0.05).toFixed(3)});
    float lean = rq - S - p.y * .55 * (1. - land) + .28 * (noise(vec2(aq * 23., p.y * 3.)) - .5);
    float sw = max(abs(lean) - mix(.16, .5, land) * (1. - clamp(p.y / max(hh, .01), 0., .9)), p.y - hh) * .55;
    if (sw < d) { d = sw; gM = 8; gId = p.y / max(hh, .01); }
  }
  return d;
}
float segd(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p); int m = gM, part = gPart; float id = gId;
  vec3 L = normalize(vec3(-.55, .65, -.45));
  float r = length(p.xz), a = atan(p.x, p.z), hat = step(.6, fract((gl_FragCoord.x * .75 + gl_FragCoord.y) / 17.));
  float ink = 1. - smoothstep(20., 48., t), emit = 0.;
  vec2 q = p.xz - uB.xz; float rq = length(q), aq = atan(q.x, q.y);
  vec3 c;
  if (m == 1) {
    c = mix(vec3(1., .76, .36), vec3(.82, .42, .17), smoothstep(3., 14., r));
    float brush = noise(vec2(a * 46. + noise(p.xz) * 2., r * 1.6));
    c *= .9 + .2 * step(.52, brush);
    c = mix(c, c * 1.16, step(.63, fbm(p.xz * .45)));
    c = mix(c, vec3(.62, .16, .1), (step(abs(r - 9.4), .22) + step(abs(r - 10.25), .08)) * .9);
    c = mix(c, vec3(.45, .14, .12), step(.78, noise(p.xz * 5.)) * .55);
    float ca = aq + .34 * (noise(vec2(rq * 1.7, floor(aq * 3.))) - .5), cn = ca * 2.7, ci = floor(cn);
    float len = uC.y * (3. + 8. * hash(vec2(ci, 5.))), w = .11 * (1. - rq / max(len, .1));
    float crack = step(abs(fract(cn) - .5) / 2.7 * rq, w) * step(rq, len) * step(.4, rq);
    crack = max(crack, step(abs(rq - 2.1 - .5 * noise(vec2(aq * 6., 1.))), .05) * uC.y * step(.45, noise(vec2(aq * 4., 8.))));
    c = mix(c, vec3(.24, .06, .1), crack);
    emit = crack * uB.w * smoothstep(6., 1., rq) * .9;
    c = mix(c, vec3(1., .93, .7), step(abs(rq - uA.w + .35), .3) * step(.01, uA.w) * step(.45, noise(vec2(aq * 40., rq * 3.))) * .7);
    float s1 = length((p.xz - vec2(uD.x, 0.)) * vec2(1., 1.5)), s2 = length((p.xz - vec2(uD.y, uD.z)) * vec2(1., 1.4));
    c *= mix(vec3(1), vec3(.45, .28, .5), max(step(s1, 1.15), step(s2, 1.5)));
  } else if (m == 2) {
    float u = a * R0, row = floor(p.y / .62), col = u / 1.5 + row * .5;
    c = mix(vec3(.8, .46, .23), vec3(.66, .32, .2), hash(vec2(floor(col), row)));
    c = mix(c, vec3(.28, .09, .11), max(step(fract(col), .03), step(fract(p.y / .62), .07)) * ink);
    c = mix(c, vec3(.55, .08, .09), step(2.45, p.y) * step(p.y, 2.98));
    c = mix(c, vec3(1., .76, .34), step(abs(fract(u / .9) - .5) * .9 + abs(p.y - 2.715), .22));
    c = mix(c, vec3(1., .83, .45), step(3.1, p.y));
    float ta = wrap(a - 3.49), tu = -ta * R0;
    if (abs(tu) < 5.9 && r < R0 - .05) {
      c = mix(vec3(.73, .63, .6), vec3(.52, .42, .52), step(.5, noise(vec2(tu * .9, p.y * 1.4)))) * (.92 + .16 * noise(vec2(tu, p.y) * 7.));
      c = mix(c, vec3(.3, .16, .26), step(5.6, abs(tu)) + step(p.y, .32) + step(3.45, p.y));
      c = mix(c, vec3(.96, .82, .62), step(3.6, p.y));
      float lines = uA.y, best = 1e3, newest = 1e3;
      for (float i = 0.; i < 20.; i++) {
        if (i >= lines) break;
        float g = floor(i / 5.), k = i - 5. * g, x0 = -4.75 + 2.65 * g;
        float dd = k < 4. ? segd(vec2(tu, p.y), vec2(x0 + .46 * k + .09 * (hash(vec2(i, 1.)) - .5), 3.05), vec2(x0 + .46 * k - .1, .72)) : segd(vec2(tu, p.y), vec2(x0 - .35, 1.05), vec2(x0 + 1.75, 2.6));
        best = min(best, dd); if (i == lines - 1.) newest = dd;
      }
      float hot = 1. - clamp(uA.z / .3, 0., 1.);
      c = mix(c, vec3(.17, .05, .13), step(best, .12));
      c = mix(c, vec3(.82, .2, .1), step(best, .055));
      if (newest < .1) { c = mix(c, vec3(1.6, 1.1, .45), hot); emit = hot; }
      c += vec3(1.2, .7, .2) * hot * exp(-newest * 6.) * .7;
    }
  } else if (m == 3) {
    c = mix(vec3(.5, .2, .14), vec3(.4, .14, .17), smoothstep(15., 25., r));
    if (n.y > .5) c = vec3(.92, .64, .33);
    else c = mix(c, vec3(.92, .66, .33), step(.78, fract((p.y - 2.6) / .9)));
  } else if (m == 4) {
    float clump = hash(vec2(floor(a * 7. + id), floor(id / 3.))), r2 = fract(id * 57.31), r3 = fract(id * 113.7);
    vec3 cloth = clump < .28 ? vec3(.78, .23, .13) : clump < .5 ? vec3(.9, .58, .22) : clump < .68 ? vec3(.92, .77, .54) : clump < .85 ? vec3(.48, .16, .3) : vec3(.27, .15, .3);
    vec3 flesh = r2 < .4 ? vec3(.62, .46, .46) : r2 < .7 ? vec3(.84, .62, .46) : vec3(.42, .24, .26);
    float kh = 2.6 + .9 * floor(id / 3.), hy = p.y - kh;
    c = part == 1 ? flesh : part == 3 ? (r3 < .5 ? vec3(.96, .78, .36) : cloth * .55) : cloth * (.85 + .3 * r3);
    if (part == 0) { c *= mix(.62, 1.08, smoothstep(.34, .4, hy)); if (r3 > .6) c = mix(c, vec3(1., .8, .36), step(abs(hy - .48 - .1 * r2), .045)); }
    if (part == 1 && n.y > .35) c = cloth * .42;
    ink *= .8;
  } else if (m == 5) {
    c = mix(vec3(.93, .57, .22), vec3(.8, .42, .17), step(.5, fract(a * 56. / 12.566)));
    float x = (mod(a, 6.2831853 / 56.) - 3.14159265 / 56.) * 25.;
    if (r > 25.2 && abs(x) < .84 && p.y > 8.8 && p.y < 12.) c = vec3(.2, .055, .11) + vec3(.5, .22, .05) * step(length(vec2(x, (p.y - 9.9) * .8)), .42);
    c = mix(c, vec3(1., .82, .42), step(13.25, p.y) + step(abs(p.y - 8.6), .22));
    c = mix(c, vec3(.3, .1, .12), step(abs(p.y - 13.05), .12) + step(abs(p.y - 8.3), .1));
  } else if (m == 6) {
    c = vec3(.89, .26, .12);
    c = mix(c, vec3(.56, .1, .13), step(.55, noise(vec2(id * 2.4 + a * 3., p.y * .35))));
    c = mix(c, vec3(1., .76, .3), step(.68, abs(id)) * step(abs(id), .8));
    vec2 f = vec2(id, p.y - 10.3);
    float fish = length(f * vec2(2.3, 1.05)) - .8;
    float tail = max(abs(f.x) - (-.62 - f.y) * .75, max(-1.2 - f.y, f.y + .62));
    c = mix(c, vec3(1., .76, .3), step(min(fish, tail), 0.));
    c = mix(c, vec3(.35, .08, .1), step(length(f - vec2(.1, .42)), .08));
  } else if (m == 7) {
    c = mix(vec3(.88, .6, .35), vec3(.66, .36, .26), step(.5, noise3(p * 7.)));
    c = mix(c, vec3(.3, .1, .14), step(abs(noise3(p * 9.) - .5), .035));
  } else if (m == 8) {
    float grain = noise(vec2(aq * 90., p.y * 14.));
    c = mix(vec3(.62, .28, .19), vec3(.9, .58, .32), step(.45, id + .3 * noise(vec2(aq * 22., p.y * 2.5))));
    c = mix(c, vec3(1., .86, .55), step(.86, id + .2 * grain));
    c *= .82 + .36 * step(.5, grain);
  } else {
    c = mod(id, 3.) < 1. ? vec3(1., .76, .3) : vec3(.88, .24, .12);
  }
  float sun = dot(n, L), lf = m == 1 || m == 2 || m == 7 ? lit(p, n, L) : step(.12, sun);
  if (m == 4 || m == 9 || m == 6) lf = step(-.1, sun);
  vec3 col = mix(c * vec3(.56, .36, .66) * (1. - .2 * hat), c * 1.06, max(lf, emit));
  // a hot rim where the low sun behind catches an edge
  col += vec3(.55, .32, .08) * step(.62, 1. - abs(dot(n, rd))) * step(.1, sun) * (m == 1 ? 0. : 1.);
  // the clash lights everything that looks at it, in two hard steps
  vec3 lp = uB.xyz - p; float dl = length(lp), nl = dot(n, lp / dl), fall = uB.w * 40. / (40. + dl * dl);
  float band = step(.12, nl) * .55 + step(.55, nl) * .45;
  col += (c * .7 + .25) * vec3(1., .62, .22) * band * fall * (m == 1 ? .55 * smoothstep(9., 1.5, dl) + .1 : 1.);
  col *= .92 + .16 * noise3(p * vec3(2.2, 9., 2.2));
  col *= mix(vec3(1), vec3(.56, .42, .68), uD.w);
  return vec4(col, ink);
}
vec4 air(vec3 rd, float t) {
  float tw = uA.x;
  vec3 c; float a;
  if (t >= 1e4) {
    float el = rd.y, az = atan(rd.x, rd.z);
    vec3 gold = mix(vec3(1., .88, .5), vec3(.92, .36, .12), smoothstep(.2, .46, el));
    vec2 cq = vec2(az * 2.6 + tw * .06, el * 11.);
    float cn = fbm(cq);
    gold = mix(gold, vec3(1., .96, .72), step(.6, cn));
    gold = mix(gold, vec3(.99, .64, .26), step(.64, cn - .4 * (noise(cq * 2.3) - .5)));
    vec3 S = normalize(vec3(-.75, .33, -.6));
    float sd = acos(clamp(dot(rd, S), -1., 1.));
    vec3 sx = normalize(cross(S, vec3(0, 1, 0))), sy = cross(sx, S);
    float sa = atan(dot(rd, sy), dot(rd, sx));
    gold += vec3(.42, .3, .08) * step(.55, noise(vec2(sa * 13., tw * .35))) * exp(-sd * 2.2);
    gold = mix(gold, vec3(1.35, 1.24, .88), step(sd, .085));
    // the storm is a deck 24 m up, so that the hole and the rings pushed out of it lie in true perspective
    vec2 cp = (uEye + rd * ((24. - uEye.y) / max(rd.y, .05))).xz - uB.xz;
    float rr = length(cp), ca = atan(cp.x, cp.y), R = uC.w, open = step(.5, R);
    vec2 sq = rot(rr * .035 - tw * .35) * (cp - normalize(cp + 1e-4) * min(R, rr) * .6) * .075;
    float sw = fbm(sq * 1.6 + vec2(tw * .1, 0.));
    vec3 sc = mix(vec3(.085, .045, .19), vec3(.24, .14, .45), step(.47, sw));
    sc = mix(sc, vec3(.5, .34, .76), step(.62, sw));
    sc = mix(sc, vec3(.82, .58, .88), step(.73, sw));
    sc *= 1. - .35 * step(.6, fract((gl_FragCoord.x * .75 + gl_FragCoord.y) / 17.)) * step(sw, .47);
    float vein = 1. - abs(noise(sq * 5. + sw * 3.) * 2. - 1.);
    sc += vec3(1.5, 1.3, .8) * smoothstep(.93, .985, vein) * step(.55, noise(sq * 1.4 + 3.)) * (1. - open * .5);
    float storm = smoothstep(.215, .245, el + .12 * (fbm(vec2(az * 4., el * 3.) + tw * .05) - .5));
    float edge = rr - R + 9. * (fbm(vec2(ca * 4.5, rr * .07)) - .5) + 3. * (noise(vec2(ca * 17., 2.)) - .5);
    // ridges of cloud heaped up by the blow, ring behind ring
    float heap = max(edge, 0.), wave = fract(heap * .11 - .15);
    sc = mix(sc, vec3(.93, .66, .9), open * step(wave, .34) * exp(-heap * .055));
    sc = mix(sc, vec3(.13, .06, .25), open * step(.34, wave) * step(wave, .55) * exp(-heap * .045));
    // and beyond it, the clear sky: white at the heart, gold, then a deep blue with stars under the lip
    float u = rr / max(R, 1.);
    vec3 beyond = mix(vec3(1.5, 1.34, .9), vec3(1., .62, .22), smoothstep(.04, .34, u));
    beyond = mix(beyond, vec3(.2, .5, .86), smoothstep(.34, .6, u));
    beyond = mix(beyond, vec3(.04, .08, .3), smoothstep(.62, .95, u));
    beyond += vec3(.6, .42, .16) * step(.58, noise(vec2(ca * 30., tw * 2.))) * (1. - smoothstep(.1, .85, u));
    vec2 star = floor(cp * 1.7);
    beyond += vec3(1.6, 1.6, 1.8) * step(.978, hash(star)) * step(length(fract(cp * 1.7) - .5), .2) * step(.55, u);
    float inside = open * (1. - smoothstep(-.35, .35, edge));
    float lip = open * (step(abs(edge - .7), 1.1) + .5 * exp(-abs(edge) * .45));
    c = mix(gold, mix(sc, beyond, inside) + vec3(1.55, 1.12, .5) * lip * (1. - inside * .6), max(storm, inside * smoothstep(.1, .2, el)));
    a = 1.;
  } else {
    float haze = 1. - exp(-max(t - 15., 0.) / 42.);
    c = mix(vec3(.93, .55, .32), vec3(.44, .22, .46), smoothstep(.02, .3, rd.y));
    a = haze * .8;
  }
  // the clash: a white heart, hard rays, and the shell of pressed air round it
  vec3 oc = uB.xyz - uEye; float tc = dot(oc, rd);
  vec3 cp = uEye + rd * max(tc, 0.) - uB.xyz; float dp = length(cp), ang = atan(dot(cp, uUp), dot(cp, uRight));
  float infront = smoothstep(-.6, .6, t - tc), I = uB.w;
  float rays = smoothstep(.62, .72, noise(vec2(ang * 11., floor(tw * 14.) * 3.)) * .65 + noise(vec2(ang * 29., 5.)) * .35) * smoothstep(.5, 1.3, dp) * exp(-dp * .26);
  float glow = I * (exp(-dp * dp * 2.6) * .85 + exp(-dp * .9) * .28 + rays * .5) * infront;
  vec3 gc = mix(vec3(1., .62, .2), vec3(1.6, 1.45, 1.05), exp(-dp * dp * 3.));
  float ga = clamp(glow, 0., 1.);
  float R = uC.z;
  if (R > 0.) {
    float wob = .045 * R * (noise(vec2(ang * 7., R)) - .5);
    float e1 = smoothstep(.03 + .007 * R, .004, abs(dp - R + wob));
    float e2 = smoothstep(.02 + .004 * R, .002, abs(dp - R * 1.34 + wob * 2.)) * step(.42, noise(vec2(ang * 5., 3.)));
    float inner = smoothstep(R * .55, R, dp) * step(dp, R);
    float fade = smoothstep(9., 2., R) * step(.001, I);
    float ea = clamp((e1 + .7 * e2 + .2 * inner) * fade, 0., 1.) * infront;
    vec3 ec = mix(vec3(.66, .5, 1.), vec3(1.5, 1.4, 1.2), e1);
    gc = mix(gc, ec, ea / max(ea + ga * (1. - ea), .001));
    ga = ea + ga * (1. - ea);
  }
  float cov = ga + a * (1. - ga);
  vec3 sum = gc * ga + c * a * (1. - ga);
  if (t >= 1e4 || uD.w > 0.) sum *= mix(vec3(1), vec3(.6, .46, .72), uD.w * (1. - ga));
  // the pillar: the nearest the ray comes to the upright line over the fists
  if (uK > 0.) {
    vec3 w0 = uEye - uB.xyz; float b = rd.y;
    float s = clamp((w0.y - b * dot(rd, w0)) / max(1. - b * b, .002), 0., 70. * min(uK * 1.3, 1.));
    vec3 q = uB.xyz + vec3(0, s, 0) - uEye; float tq = max(dot(q, rd), 0.);
    vec3 off = rd * tq - q;
    float wide = (.3 + .02 * s) * (.6 + .4 * uK);
    float jag = (noise(vec2(s * .9 - tw * 40., 3.)) - .5) * 1.3 + (noise(vec2(s * 3.7 - tw * 90., 9.)) - .5) * .45;
    float x = abs(dot(off, uRight) + jag * wide * 1.3);
    float see = smoothstep(-1.6, .6, t - tq) * step(.0, s + .01);
    float core = smoothstep(wide * .62, wide * .4, x), sheath = smoothstep(wide * 1.5, wide * 1.15, x), halo = exp(-x * x / (wide * wide * 14.));
    // two arcs that wind round it
    float wind = s * 1.15 - tw * 30., arc = smoothstep(.1, .03, abs(dot(off, uRight) - sin(wind) * wide * 2.6)) + smoothstep(.1, .03, abs(dot(off, uRight) + sin(wind * .73 + 2.) * wide * 3.3));
    float lum = clamp(uK, 0., 1.) * see;
    sum = mix(sum, vec3(.95, .42, .5), halo * .6 * lum); cov = mix(cov, 1., halo * .6 * lum);
    sum = mix(sum, vec3(1.45, .86, .22), sheath * lum); cov = mix(cov, 1., sheath * lum);
    sum = mix(sum, vec3(2.2, 2.05, 1.7), core * lum); cov = mix(cov, 1., core * lum);
    float aa = clamp(arc, 0., 1.) * lum * step(.6, s);
    sum = mix(sum, vec3(1.5, 1.35, 2.), aa); cov = mix(cov, 1., aa);
  }
  return vec4(sum / max(cov, .001), cov);
}`;

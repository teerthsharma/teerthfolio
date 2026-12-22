// The Horizon King's grand move, 11.2 to 13.85 s, as one camera through real space: knee high down the aisle the cut opened, between the
// sheared shields, to the one whole shield; he turns under it, it takes the sun, his blade rings its rim and the sun on its face blazes
// through. The sand and sky are a shader; every shield is a flat cel placed in the world and drawn in perspective. Only pr-highway-3244.
import { act, hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, mixc, rgb } from "../painter.js";
import { at, basis, march, stand } from "../space.js";
import { POSES, cloak, figure, legs, swordOutline, torso } from "./orsk-body.js";
import { CRIMSON, HORNS, INK, MANE, big, maneBack, wide } from "./orsk.js";

const START = 11.2, HIT = 310 / 24;
const KING = [0, 0, 0], TALL = 3.0, ZS = 7; // his soles; his height in metres (940 of the drawing's px); the whole shield's depth

// ---- sand and sky. uA: eclipse 0..1, age of the hit (< 0 before), reach of the light over the sand (m), eclipse of the ground.
// uB: the whole shield's foot (x, z), 0, 0. uD: the whole shield on the sheet (x, y, radius), the sun's size in shield radii
export const AISLE = glsl`
#define STEPS 2
const float PI = 3.14159265;
float map(vec3 p) { return 1e5; }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) { return vec4(0); }
vec4 air(vec3 rd, float t) {
  float cz = max(dot(rd, uFwd), 1e-3);
  vec2 s = vec2(640. + dot(rd, uRight) / cz * uLens * 360., 360. - dot(rd, uUp) / cz * uLens * 360.);
  vec2 d = s - uD.xy; float r = length(d) / uD.z, an = atan(d.x, -d.y);
  float E = uA.x, hit = uA.y, az = atan(rd.x, rd.z), el = rd.y / max(length(rd.xz), 1e-3);
  vec3 c;
  if (el > 0.) {
    float up = clamp(el * 1.7, 0., 1.);
    c = mix(vec3(1.34, 1.08, .66), vec3(1.14, .6, .17), smoothstep(.0, .14, up));
    c = mix(c, vec3(.86, .17, .07), smoothstep(.12, .46, up));
    c = mix(c, vec3(.34, .018, .09), smoothstep(.44, .96, up));
    float w = fbm(vec2(az * 2. + uT * .06, el * 6.));
    float cl = fbm(vec2(az * 1.3 + uT * .05, el * 9.) + .9 * w);
    float band = smoothstep(.55, .565, cl) * smoothstep(.04, .14, el), lip = band * smoothstep(.61, .57, cl);
    c = mix(c, mix(vec3(.98, .34, .1), vec3(.4, .02, .09), smoothstep(.08, .45, el)), band);
    c = mix(c, mix(vec3(1.45, 1.05, .55), vec3(1.05, .34, .1), smoothstep(.05, .4, el)), lip);
    vec3 night = mix(vec3(.66, .075, .035), vec3(.24, .006, .055), smoothstep(.0, .2, el));
    night = mix(night, vec3(.045, .0, .028), smoothstep(.2, .75, el));
    night = mix(night, night * .55, band);
    night = mix(night, vec3(.62, .07, .03), lip * .8);
    c = mix(c, night, E);
    // flat-topped buttes on the rim of the world
    float x = az * 9., h = smoothstep(.55, .6, noise(vec2(x, 3.))) * .03 + .004 * noise(vec2(x * 7., 5.)) + .006;
    if (el < h) c = mix(el > h - .004 ? vec3(1.3, .72, .34) : vec3(.66, .17, .12), el > h - .003 ? vec3(.6, .09, .04) : vec3(.11, .004, .04), E);
  } else {
    float tg = uEye.y / max(-rd.y, 1e-4);
    vec2 g = uEye.xz + rd.xz * tg;
    float far = smoothstep(6., 70., tg), near = 1. - smoothstep(14., 45., tg);
    c = mix(vec3(.98, .42, .12), vec3(1.14, .62, .2), smoothstep(.0, .35, far));
    c = mix(c, vec3(1.36, 1.02, .56), smoothstep(.4, 1., far));
    // long dry-brush ripples, two tones
    float w = fract(g.y * .3 + 1.3 * noise(g * .2) + g.x * .05);
    c = mix(c, c * vec3(.84, .66, .7), step(.68, w) * near);
    c = mix(c, c * vec3(1.14, 1.2, 1.3), step(w, .09) * near);
    c = mix(c, vec3(.52, .09, .08), smoothstep(.93, .97, ridge(g * .42 + fbm(g * .3))) * near * .8);
    // the glare down the aisle, under the sun
    float gl = 1. - smoothstep(1.1, 1.5, abs(g.x - uB.x * .5) + 1.4 * (noise(vec2(g.x * 1.6, g.y * .18)) - .5));
    c = mix(c, vec3(1.45, 1.1, .55), gl * step(.52, noise(vec2(g.x * 2.2, g.y * .55 - uT * 1.5))) * .75);
    vec3 night = mix(vec3(.11, .003, .036), vec3(.36, .025, .045), far);
    night = mix(night, night * .66, step(.68, w) * near);
    c = mix(c, night, uA.w);
    if (hit >= 0.) { // the sun on the shield blazes through: its spokes laid across the sand
      vec2 q = g - uB.xy; float phi = atan(q.x, -q.y), x = phi * 13. / PI + uT * .25;
      float beam = smoothstep(.2, .17, abs(fract(x) - .5) + .03 * (noise(vec2(phi * 36., length(q) * .8 - uT * 7.)) - .5));
      float reach = smoothstep(uA.z, uA.z - 3., length(q));
      vec3 hot = mix(vec3(2.1, 1.25, .36), vec3(1.25, .42, .07), smoothstep(3., 22., length(q)));
      c = mix(c, hot, beam * reach);
      c += vec3(1.3, .8, .25) * exp(-length(q) * .22) * reach * .5;
      c += vec3(2.4, 1.7, .7) * (1. - smoothstep(.12, .3, abs(length(q) - uA.z) / (1. + uA.z * .12))) * (1. - smoothstep(.3, .7, hit));
    }
    c = mix(c, mix(vec3(1.34, 1.08, .66), vec3(.66, .075, .035), uA.w), smoothstep(40., 260., tg));
  }
  // the sun behind the shield: by day a pale disc wider than it, then it draws in behind the rim and only the corona is left
  float sun = uD.w, disc = 1. - smoothstep(sun - .006, sun + .006, r);
  vec3 dayc = c + vec3(.9, .55, .18) * exp(-max(r - sun, 0.) * 3.2) * .55 * (1. - disc);
  dayc += vec3(.5, .3, .1) * smoothstep(.55, .66, noise(vec2(an * 8., uT * .7)) * .6 + noise(vec2(an * 21., -uT)) * .4) * exp(-max(r - sun, 0.) * 1.6) * (1. - disc) * step(0., el);
  dayc = mix(dayc, vec3(1.5, 1.16, .6), disc * step(0., el));
  dayc += vec3(1.3, .9, .42) * (1. - smoothstep(.012, .022, abs(r - sun - .09))) * .8 * step(0., el);
  c = mix(dayc, c, E);
  if (E > 0.) c += E * vec3(1.1, .2, .02) * exp(-max(r - 1., 0.) * 2.2) * .5;
  if (hit >= 0. && el > 0.) { // and its spokes stand in the sky
    float x = an * 9. / PI + uT * .25, k = floor(x + .5);
    float wid = .16 + .13 * hash(vec2(mod(k, 18.), 3.));
    float beam = smoothstep(wid, wid - .025, abs(fract(x + .5) - .5));
    float front = 1. + hit * 14.;
    vec3 col = mix(vec3(1.5, .34, .03), vec3(2.9, 2.0, .8), exp(-max(r - 1., 0.) * 1.5));
    c = mix(c, col, beam * smoothstep(front, front - .4, r) * step(1.05, r) * .92);
  }
  return vec4(c, 1);
}
`;

// ---- the camera: [time, eye, to, fov, roll], eased through the keys; the hit is a change of lens
const BEFORE = [
  [11.2, [-1.5, 0.7, -14.4], [0.4, 3.2, 6], 48, -0.075],
  [11.55, [0.0, 0.62, -11.5], [0.2, 3.0, 6], 50, 0.035],
  [11.92, [0.75, 0.8, -8.6], [0.2, 2.6, 4], 46, 0.04],
  [12.22, [0.35, 0.8, -7.1], [0.15, 2.35, 2], 44, -0.02],
  [12.48, [0.45, 0.4, -5.4], [0.1, 2.55, 1.5], 50, -0.04],
  [12.66, [0.4, 0.33, -5.25], [0.1, 2.55, 1.5], 54, -0.012],
  [12.92, [0.4, 0.33, -5.05], [0.1, 2.55, 1.5], 53, 0.004],
];
const AFTER = [
  [HIT, [0.3, 1.0, -6.3], [0.05, 2.6, 2], 50, 0.045],
  [13.2, [0.18, 1.2, -5.7], [0.0, 2.6, 2], 48, 0.018],
  [13.85, [0.0, 1.55, -4.6], [0.0, 2.55, 2], 46, -0.012],
];
// the last beat is a crash in on the roar: a snap, then a slow press
const CRASH = 13.42, CLOSE = [
  [CRASH, [0.1, 1.85, -4.45], [0.06, 2.12, 2], 41, -0.07],
  [13.52, [0.08, 1.85, -4.3], [0.06, 2.1, 2], 39.5, -0.048],
  [13.85, [0.02, 1.85, -4.1], [0.04, 2.1, 2], 38.5, -0.022],
];
function spline(K, t, get) {
  const n = K.length, T = K.map((k) => k[0]), V = K.map(get);
  const slope = (i) => (V[i + 1] - V[i]) / (T[i + 1] - T[i]);
  const m = (i) => { if (i === 0) return slope(0) * 0.8; if (i === n - 1) return slope(n - 2) * 0.45; const a = slope(i - 1), b = slope(i); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  let i = 0;
  while (i < n - 2 && t >= T[i + 1]) i++;
  const h = T[i + 1] - T[i], u = Math.min(1, Math.max(0, (t - T[i]) / h)), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m(i + 1);
}
function camera(t) {
  const K = t >= CRASH - 1e-6 ? CLOSE : t >= HIT - 1e-6 ? AFTER : BEFORE;
  return { eye: [0, 1, 2].map((j) => spline(K, t, (k) => k[1][j])), to: [0, 1, 2].map((j) => spline(K, t, (k) => k[2][j])), fov: spline(K, t, (k) => k[3]), roll: spline(K, t, (k) => k[4]) };
}

// ---- his poses
POSES.aPlant = { l: [[388, 488], [296, 606], [262, 700]], r: [[900, 488], [1076, 586], [1156, 682]], blade: 2.1, k: 0.92 };
POSES.aClaim = { l: [[388, 488], [182, 540], [152, 362]], r: [[900, 488], [1130, 556], [1270, 566]], blade: 1.42, k: 1.02 };
POSES.aWind = { l: [[388, 488], [262, 590], [300, 690]], r: [[900, 488], [1050, 650], [1090, 770]], blade: 2.6, k: 0.95 };
POSES.aRing = { l: [[388, 488], [222, 544], [118, 640]], r: [[898, 480], [1108, 416], [1152, 266]], blade: 0.08, k: 0.97 };
POSES.aRoar = { l: [[388, 488], [206, 522], [88, 458]], r: [[900, 488], [1124, 468], [1182, 342]], blade: 0.5, k: 1.0 };
const lerpPt = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
function pose(a, b, k) {
  const A = POSES[a], B = POSES[b];
  POSES.stage = { l: A.l.map((p, i) => lerpPt(p, B.l[i], k)), r: A.r.map((p, i) => lerpPt(p, B.r[i], k)), blade: mix(A.blade, B.blade, k), k: mix(A.k, B.k, k) };
  return "stage";
}
// his body through the turn, the gathering, the swing and the roar
const bodyAct = (t) => act(t, { x: 640, foot: 910, top: 90, snap: 3.6, keys: [[0, 0, 0, 0], [11.86, 0.02, 0.07, 0], [12.02, 0.02, 0.09, -0.02], [12.18, -0.07, -0.05, 0.03], [12.56, 0.04, 0.1, -0.03], [12.76, -0.06, -0.05, 0.03], [13.0, 0.03, 0.08, 0], [13.1, -0.06, -0.04, -0.02], [13.5, -0.03, -0.01, -0.01]] });

// ---- the whole shield, placed so that in the held frame the raised blade's tip lies on its rim
const UNIT = TALL / 940; // metres a px of the drawing
const TIP = swordOutline(POSES.aRing.r[2], POSES.aRing.blade, POSES.aRing.k).f(540, 0.00046 * 470 ** 2 + 8);
// a point of the drawing, on the sheet
function onSheet(view, [x, y]) {
  const a = at(view, KING), k = a.k * UNIT, c = Math.cos(view.roll), s = Math.sin(view.roll), u = (x - 640) * k, v = (y - 910) * k;
  return [a.x + c * u - s * v, a.y + s * u + c * v];
}
// the point of the plane at depth z that lies under a sheet point
function under(view, [x, y], z) {
  const { f, r, u, lens } = basis(view), d = f.map((v, i) => v * lens + (r[i] * (x - 640)) / 360 + (u[i] * (360 - y)) / 360), s = (z - view.eye[2]) / d[2];
  return view.eye.map((v, i) => v + d[i] * s);
}
const SHIELD = (() => {
  const view = camera(HIT - 1 / 24), tip = onSheet(view, bodyAct(HIT - 1 / 24)(TIP[0], TIP[1]));
  const C = [700, 340], R = Math.hypot(tip[0] - C[0], tip[1] - C[1]);
  const c = under(view, C, ZS), q = under(view, [C[0] + R, C[1]], ZS);
  return [c[0], c[1], ZS, Math.hypot(q[0] - c[0], q[1] - c[1])];
})();
const MIDDLE = SHIELD.slice(0, 3);

// ---- shields as cels in the world. A shield's own frame is a disc of radius 100, x right, y down, its cut a chord at y = CHORD
const CHORD = -10;
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// local -> sheet, for a disc with middle C, across U, turned by phi in its own plane, radius R metres; what would go under the sand lies on it
function lens_(view, C, U, R, phi = 0, mid = 0) {
  const c = Math.cos(phi), s = Math.sin(phi), m = R / 100;
  return (x, y, h) => {
    const v = y - mid, X = (x * c - v * s) * m, Y = -(x * s + v * c) * m;
    const q = near(view, [C[0] + U[0] * X, Math.max(0.02, C[1] + Y), C[2] + U[2] * X]);
    return [q.x, q.y, h];
  };
}
// at(), with whatever is at the lens or behind it pushed out to 0.8 m, so no outline ever explodes across the frame
function near(view, p) {
  const q = at(view, p);
  if (q.z >= 0.8) return q;
  const { f } = basis(view);
  return at(view, p.map((v, i) => v + f[i] * (0.8 - q.z)));
}
const arc = (r, a0, a1, n) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / (n - 1)) * (a1 - a0); return [r * Math.cos(a), r * Math.sin(a)]; });
// part -1: below the cut, 1: above it
function half(r, part, n = 14) {
  const th = Math.asin(CHORD / r), q = part < 0 ? arc(r, th, Math.PI - th, n) : arc(r, Math.PI - th, 2 * Math.PI + th, n);
  q[0] = [...q[0], 1]; q[n - 1] = [...q[n - 1], 1];
  return q;
}
const disc = (r, n = 30) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * 6.283), r * Math.sin((i / n) * 6.283)]);
const LINE = [0.13, 0.008, 0.055];
// one sheared half. lit: the light has reached it; E: the eclipse; haze: the distance
function halfShield(P, view, C, N, R, part, { phi = 0, mid = 0, E = 0, haze = 0, lit = 0, k = 60, flip = 1 } = {}) {
  const U = [-N[2], 0, N[0]], on = lens_(view, C, U, R, phi, mid), back = lens_(view, add3(C, N, -0.11 * R), U, R, phi, mid);
  const M = (pts, f = on) => pts.map(([x, y, h]) => f(x, y, h));
  const tone = (day, dark) => mixc(mixc(mixc(day, dark, E), [1.18, 0.56, 0.2], haze), lit ? [1.5, 0.7, 0.14] : day, lit * 0.2);
  const ink = { ink: mixc(LINE, [0.55, 0.2, 0.08], haze), inkW: Math.min(5.5, Math.max(0.8, k * 0.04)), wob: 0.4 };
  const a = on(-90, -40), b = on(90, 80);
  P.fill(M(half(100, part), back), { ...ink, col: tone([0.14, 0.02, 0.05], [0.035, 0.0, 0.018]) });
  P.fill(M(half(100, part)), { ...ink, col: tone([0.46, 0.17, 0.09], [0.11, 0.008, 0.032]), col2: tone([0.22, 0.04, 0.07], [0.05, 0.002, 0.022]), grad: [a[0], a[1], b[0], b[1]], hard: 0.9, rim: tone([1.8, 1.12, 0.4], lit ? [3.0, 2.0, 0.7] : [0.95, 0.2, 0.03]), rimW: Math.min(9, k * 0.075), rimDir: [0.5 * flip, -0.86] });
  P.fill(M(half(77, part)), { ...ink, col: tone([0.46, 0.022, 0.08], [0.095, 0.002, 0.03]), col2: tone([0.2, 0.004, 0.065], [0.04, 0.0, 0.022]), grad: [a[0], a[1], b[0], b[1]], hard: 0.92 });
  if (k < 14) return;
  const gl = part < 0 ? [[-66, 6, 1], [-52, 6, 1], [-16, 62, 1], [-28, 66, 1]] : [[-58, -22, 1], [-20, -68, 1], [-6, -70, 1], [-46, -20, 1]];
  P.fill(M(gl), { col: tone([0.95, 0.4, 0.14], [0.2, 0.012, 0.035]), a1: 0.55, wob: 0.4 });
  P.fill(M(half(29, part, 9)), { ...ink, col: tone([0.8, 0.42, 0.15], [0.2, 0.02, 0.035]), col2: tone([0.34, 0.11, 0.08], [0.07, 0.004, 0.025]), grad: [a[0], a[1], b[0], b[1]], hard: 0.85, rim: tone([1.9, 1.2, 0.45], lit ? [2.6, 1.7, 0.6] : [0.7, 0.14, 0.03]), rimW: Math.min(6, k * 0.04), rimDir: [0.5 * flip, -0.86] });
  for (let j = 0; j < 14; j++) {
    const an = (j / 14) * 6.283 + 0.2, x = 88 * Math.cos(an), y = 88 * Math.sin(an);
    if (part < 0 ? y < CHORD + 12 : y > CHORD - 12) continue;
    P.fill(M(disc(4.4, 6).map(([u, v]) => [x + u, y + v])), { col: tone([1.15, 0.7, 0.26], lit ? [2.2, 1.4, 0.45] : [0.34, 0.05, 0.03]), ink: ink.ink, inkW: ink.inkW * 0.4, wob: 0 });
  }
  // the fresh cut: the metal's thickness, pale over a dark core
  const w = Math.sqrt(100 * 100 - CHORD * CHORD), t = -part * 6.5;
  const strip = [[-w, CHORD, 1], [w, CHORD, 1], [w - 7, CHORD - t, 1], [-w + 7, CHORD - t, 1]];
  P.fill(M(strip), { ...ink, inkW: ink.inkW * 0.7, col: lit ? [3.0, 2.3, 0.95] : mixc(mixc([1.22, 0.86, 0.38], [0.55, 0.09, 0.03], E), [1.3, 0.8, 0.4], haze) });
}
// the whole shield on its standard. day 0..1 by the eclipse E; blaze: age of the hit
function colossus(P, view, t, E, blaze) {
  const [sx, sy, sz, R] = SHIELD, U = [1, 0, 0], on = lens_(view, [sx, sy, sz], U, R), back = lens_(view, [sx, sy, sz + 0.09 * R], U, R);
  const M = (pts, f = on) => pts.map(([x, y, h]) => f(x, y, h));
  const k = at(view, [sx, sy, sz]).k, m = (R / 100) * k; // sheet px a unit of the shield
  const hot = blaze >= 0, tone = (day, dark) => mixc(day, dark, E);
  const ink = { ink: LINE, inkW: Math.max(2.4, m * 1.1), wob: 0.4 };
  const rim = hot ? [2.8, 2.0, 0.8] : tone([1.9, 1.35, 0.55], [2.4, 0.85, 0.1]);
  // the standard: haft, crossbar, spearhead, two long pennants
  const haft = (a, b, w, col) => { P.line([a, b], [w + 5, w + 5], LINE, { wob: 0 }); P.line([a, b], [w, w], col, { wob: 0 }); };
  const bar = sy + R * 0.34, post = tone([0.42, 0.16, 0.1], [0.09, 0.006, 0.03]);
  const pt = (x, y, z = sz + 0.6) => { const q = at(view, [x, y, z]); return [q.x, q.y, 1]; };
  haft(pt(sx, 0), pt(sx, sy + R * 1.22), 4.6 * m, post);
  haft(pt(sx - R * 1.3, bar), pt(sx + R * 1.3, bar), 2.6 * m, post);
  P.fill(M([[0, -158, 1], [9, -136], [3, -118, 1], [-3, -118, 1], [-9, -136]], back), { ...ink, col: tone([1.5, 1.05, 0.55], [1.4, 0.4, 0.05]) });
  for (const s of [-1, 1]) {
    const x = s * 122, wave = (y) => (8 * Math.sin(y * 0.055 - t * 8 + s) + s * (y + 34) * 0.2) * Math.min(1, (y + 34) / 60);
    const q = [[x - 11, -34, 1], [x + 11, -34, 1], [x + 9 + wave(10), 10], [x + 8 + wave(48), 48], [x + 11 + wave(96), 96, 1], [x + wave(66), 66, 1], [x - 10 + wave(84), 84, 1], [x - 8 + wave(48), 48], [x - 9 + wave(10), 10]];
    P.fill(M(q), { ...ink, col: tone([0.72, 0.06, 0.09], [0.2, 0.006, 0.04]), col2: tone([0.42, 0.015, 0.09], [0.07, 0.0, 0.03]), grad: [...on(x - 14, 0).slice(0, 2), ...on(x + 14, 0).slice(0, 2)], hard: 0.9, rim, rimW: m * 1.6, rimDir: [-s, -0.3] });
    P.fill(M(disc(8, 12).map(([u, v]) => [x + u + wave(6), 6 + v])), { col: tone([1.4, 0.92, 0.32], [0.62, 0.12, 0.03]), wob: 0 });
  }
  if (E > 0.02) { // the eclipse: a red bloom, torn flames that lick, and a white-hot ring hard on the rim
    const step_ = Math.floor(t * 12);
    const torn = (r, L, seed) => Array.from({ length: 72 }, (_, i) => { const u = (i / 72) * 6.283, out = i % 2 ? 0 : L * hash(i + seed + step_ * 5) ** 2.2; return [(r + out) * Math.cos(u), (r + out) * Math.sin(u), 1]; });
    P.fill(M(disc(118, 48)), { col: [1.3, 0.2, 0.02], add: 1, soft: m * 24, a1: 0.85 * E, wob: 0 });
    P.fill(M(torn(106, 36, 1)), { col: [1.5, 0.32, 0.02], a1: E, wob: 0.8 });
    P.fill(M(torn(104, 18, 31)), { col: [2.5, 1.15, 0.16], a1: E, wob: 0.6 });
    P.fill(M(disc(105.5, 48)), { col: [3.6, 2.9, 1.7], a1: E, wob: 0 });
  }
  // the disc: thickness, bronze band, the field (dark above, the sand's light in it below), rings, rivets
  P.fill(M(disc(100), back), { ...ink, col: tone([0.3, 0.09, 0.06], [0.06, 0.0, 0.022]) });
  P.fill(M(disc(100)), { ...ink, col: tone([1.02, 0.6, 0.22], [0.2, 0.018, 0.04]), col2: tone([0.5, 0.2, 0.11], [0.09, 0.004, 0.03]), grad: [...on(-50, -60).slice(0, 2), ...on(40, 70).slice(0, 2)], hard: 0.9, rim, rimW: m * 3.4, rimDir: [-0.2, -1] });
  const top = on(0, -70), low = on(0, 62);
  P.fill(M(disc(82)), { ...ink, col: tone([0.44, 0.015, 0.09], [0.075, 0.0, 0.03]), col2: tone([1.14, 0.4, 0.09], [0.3, 0.012, 0.035]), grad: [top[0], top[1], low[0], low[1]], hard: 0.35, rim: tone([0.3, 0.008, 0.08], [0.03, 0.0, 0.02]), rimW: m * 6, rimDir: [-0.2, -1] });
  for (let i = 0; i < 16; i++) { // brush wedges laid into the field
    const a = (i / 16) * 6.283 + 0.12, w = 0.07 + 0.05 * hash(i + 7);
    P.fill(M([[30 * Math.cos(a), 30 * Math.sin(a), 1], [80 * Math.cos(a - w), 80 * Math.sin(a - w), 1], [80 * Math.cos(a + w), 80 * Math.sin(a + w), 1]]), { col: tone([0.3, 0.008, 0.08], [0.03, 0.0, 0.02]), a1: 0.3, wob: 0.6 });
  }
  const ring = (r, w, col) => P.line(M(disc(r, 36).concat([[r, 0]])), [w * m, w * m], col, { wob: 0 });
  ring(82, 3.2, LINE); ring(66, 2.8, tone([1.25, 0.76, 0.28], [0.44, 0.05, 0.03])); ring(63.6, 1.2, LINE); ring(96, 1.2, LINE);
  for (let j = 0; j < 20; j++) {
    const a = (j / 20) * 6.283 + 0.157, x = 90 * Math.cos(a), y = 90 * Math.sin(a);
    P.fill(M(disc(3.6, 8).map(([u, v]) => [x + u, y + v])), { col: tone([1.7, 1.2, 0.5], [0.8, 0.18, 0.04]), ink: LINE, inkW: Math.max(1, m * 0.6), wob: 0 });
  }
  // one hard reflection across the face
  if (E < 0.5) P.fill(M([[-78, -4, 1], [-4, -78, 1], [12, -76, 1], [-76, 12, 1]]), { col: [1.5, 0.75, 0.3], a1: 0.3 * (1 - 2 * E), wob: 0 });
  emblem(P, M, m, hot ? [3.2, 2.7, 1.6] : tone([1.75, 1.32, 0.55], [0.46, 0.05, 0.03]), hot ? [0.55, 0.04, 0.03] : LINE);
}
// the sunburst: a half sun with its rays over the horizon bar and a second, shorter one
function emblem(P, M, m, col, ink) {
  const rays = [];
  for (let i = 0; i <= 16; i++) { const a = -1.5708 + (i / 16) * 3.14159, r = i % 2 ? 27 : i % 4 ? 42 : 56; rays.push([r * Math.sin(a), -r * Math.cos(a) + 2, 1]); }
  const o = { col, ink, inkW: Math.max(2, m * 1.2), wob: 0 };
  P.fill(M(rays), o);
  P.line(M(arc(20, 3.14159, 6.283, 12).map(([u, v]) => [u, v + 2])), [m * 3, m * 3], ink, { wob: 0 });
  for (const [w, y0, y1] of [[52, 8, 16], [34, 22, 29]]) P.fill(M([[-w, y0, 1], [w, y0, 1], [w - 5, y1, 1], [-w + 5, y1, 1]]), o);
}

// ---- the aisle: two ranks of posts, each with its half standing and its top coming down
const RS = 2.3, HC = 2.35, GAP = 6.3, N_RANK = 13;
const rank = (s, i) => {
  const h = hash(i * 2 + (s > 0 ? 1 : 0) + 40), z = -9.8 + i * GAP + (s > 0 ? 2.6 : 0);
  const n = [-s * 0.3, 0, -0.954];
  return { s, i, h, C: [s * (6.0 + (h - 0.5) * 0.6), HC + (hash(i + s * 9) - 0.5) * 0.3, z], N: n, land: (s < 0 ? [11.24, 11.46, 11.7, 11.9, 12.02] : [11.3, 11.58, 11.8, 11.96, 12.08])[i] ?? 11.0 };
};
const RANKS = [-1, 1].flatMap((s) => Array.from({ length: N_RANK }, (_, i) => rank(s, i)));
// where a top half is at time t: it slides off the cut, turns over and stabs into the sand on the aisle side
function topAt({ s, h, C, land }, t) {
  const u = ramp(land - 0.5, land, t), phi1 = -s * (Math.PI * (0.82 + 0.3 * h));
  const mid = -55, P0 = [C[0], C[1] - (mid * RS) / 100, C[2]];
  const low = Math.min(...half(100, 1).map(([x, y]) => -(x * Math.sin(phi1) + (y - mid) * Math.cos(phi1)) * (RS / 100)));
  const P1 = [s * (3.6 + 0.5 * h), -low - 0.38, C[2] - 1.5 - h * 0.8];
  const slide = outCubic(ramp(land - 0.6, land - 0.34, t)) * 0.6, fall = u * u;
  return { C: [mix(P0[0] - s * slide, P1[0], u), mix(P0[1], P1[1], fall) + 2.3 * Math.sin(Math.PI * u), mix(P0[2], P1[2], u)], phi: phi1 * u ** 1.3, mid, down: u >= 1 };
}
// a falling top drags strokes of air behind it
function smear(P, view, q, t, E) {
  const u = ramp(q.land - 0.22, q.land, t);
  if (u <= 0 || u >= 1) return;
  for (const off of [-1.2, 1.3]) {
    const pts = [0.13, 0.09, 0.05, 0.015].map((back) => { const T = topAt(q, t - back), p = near(view, [T.C[0] + off, T.C[1] + 0.5 - Math.abs(off) * 0.2, T.C[2]]); return [p.x, p.y]; });
    const k = near(view, topAt(q, t).C).k;
    P.line(pts, [0, k * 0.04, k * 0.11, 0], mixc([1.5, 0.8, 0.28], [0.6, 0.1, 0.03], E), { a1: 0.7, wob: 0 });
  }
}
// sand thrown up where one stabs in: round billows, the upper edge of a row of balls, two tones
function puff(P, view, x, z, age, E, seed) {
  if (age < 0 || age > 0.36) return;
  const q = at(view, [x, 0, z]);
  if (q.z < 4) return;
  const g = outCubic(age / 0.22), a1 = 1 - smooth(0.18, 0.36, age), W = q.k * (0.6 + 0.9 * g);
  const cloud = (cx, cy, w, tall) => {
    const balls = Array.from({ length: 5 }, (_, j) => { const u = (j + 0.5) / 5, arch = Math.sin(Math.PI * u); return [cx - w + 2 * w * u, cy - w * tall * 0.3 * arch * g, w * (0.2 + 0.12 * hash(seed + j) + 0.14 * arch)]; });
    const top = Array.from({ length: 49 }, (_, i) => {
      const px = cx - w * 1.3 + (2.6 * w * i) / 48;
      let py = cy;
      for (const [bx, by, r] of balls) if (Math.abs(px - bx) < r) py = Math.min(py, by - Math.sqrt(r * r - (px - bx) ** 2) * tall);
      return [px, py, 1];
    });
    return [...top, [cx, cy + w * 0.08, 1]];
  };
  P.fill(cloud(q.x, q.y, W, 0.75), { col: mixc([0.78, 0.24, 0.08], [0.14, 0.008, 0.035], E), ink: mixc([0.3, 0.03, 0.05], [0.04, 0, 0.02], E), inkW: Math.min(2.6, q.k * 0.022), a1 });
  P.fill(cloud(q.x - W * 0.08, q.y - W * 0.08, W * 0.7, 0.6), { col: mixc([1.15, 0.5, 0.15], [0.36, 0.035, 0.035], E), a1 });
}
// long shadows raking toward the lens: an outline dropped onto the sand along the sun's rays
const SUN = [0.1, 0.34, 0.935];
function shadowOf(P, view, C, U, R, pts, phi, mid, col, a1) {
  const c = Math.cos(phi), s = Math.sin(phi), m = R / 100, front = view.eye[2] + 1.6;
  const q = pts.map(([x, y, h]) => {
    const v = y - mid, X = (x * c - v * s) * m, Y = Math.max(0, C[1] - (x * s + v * c) * m), d = Y / SUN[1];
    const z = C[2] + U[2] * X - SUN[2] * d;
    const p = at(view, [C[0] + U[0] * X - SUN[0] * d, 0.01, Math.max(front, z)]);
    return [p.x, p.y, h];
  });
  P.fill(q, { col, a1, wob: 1 });
}
// everything in the aisle but the king, sorted far to near. layer(far): those behind him, or in front
function aisle(view, t, E, front) {
  const { f } = basis(view), depth = (p) => (p[0] - view.eye[0]) * f[0] + (p[1] - view.eye[1]) * f[1] + (p[2] - view.eye[2]) * f[2];
  const items = [], shadows = [];
  for (const q of RANKS) {
    const U = [-q.N[2], 0, q.N[0]], top = topAt(q, t);
    const reach = front >= 0 && Math.hypot(q.C[0] - SHIELD[0], q.C[2] - ZS) < front ? 1 : 0;
    for (const part of [-1, 1]) {
      const C = part < 0 ? q.C : top.C, z = depth(C);
      if (z < (front >= 0 ? 4.8 : 2.4)) continue;
      const k = at(view, C).k, haze = Math.min(0.85, Math.max(0, z - 22) / 55);
      const o = { E, haze, lit: reach || (part > 0 && !top.down && t > q.land - 0.5), k, flip: q.s < 0 ? 1 : -1, ...(part > 0 ? { phi: top.phi, mid: top.mid } : {}) };
      items.push([z, (P) => {
        if (part < 0) { // the post it stood on, cut with it
          const a = at(view, [C[0], 0, C[2] + 0.2]), b = at(view, [C[0], 0.5, C[2] + 0.2]);
          P.line([[a.x, a.y], [b.x, b.y]], [k * 0.32, k * 0.28], LINE, { wob: 0 });
        }
        if (part > 0 && !top.down) smear(P, view, q, t, E);
        halfShield(P, view, C, q.N, RS, part, o);
        if (part > 0 && top.down) puff(P, view, C[0], C[2] - 0.3, t - q.land, E, q.i * 13 + q.s);
      }]);
      if (z < 40) shadows.push((P, col, a1) => shadowOf(P, view, C, U, RS, half(100, part, 10), o.phi ?? 0, o.mid ?? 0, col, a1));
    }
  }
  items.sort((a, b) => b[0] - a[0]);
  return { shadows, items, depth };
}

// ---- the drawings
const rect = [[-200, -200, 1], [1500, -200, 1], [1500, 920, 1], [-200, 920, 1]];
const oval = (x, y, rx, ry = rx, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const star = (P, X, Y, R, col, turn = 0) => {
  const pt = (a, r) => [X + r * Math.cos(a + turn), Y + r * Math.sin(a + turn), 1];
  P.fill(Array.from({ length: 8 }, (_, i) => pt((i * Math.PI) / 4, i % 2 ? R * 0.11 : i % 4 ? R * 0.66 : R)), { col, wob: 0 });
};
// everything `draw` queues, in one flat colour
function flat(P, col, draw, line = col) {
  const n = P.queue.length;
  draw();
  for (const d of P.queue.slice(n)) { d.col = col; d.ink = line; d.col2 = d.shade = d.rim = undefined; d.add = 0; d.soft = 0; d.a1 = 1; }
}
// a heavy outline round a whole figure, w px on the sheet: draw this, then the figure over it
function contour(P, col, w, zoom, draw) {
  const n = P.queue.length;
  flat(P, col, draw);
  for (const d of P.queue.slice(n)) { if (d.line) continue; d.inkW = (2 * w) / zoom; d.inkV = 0; }
}
// what the eclipse leaves of a painted colour: three dark tones; anything that glows stays alight
function dusk(c) {
  const [r, g, b] = rgb(c);
  if (Math.max(r, g, b) > 1.3) return [r, g, b];
  if (r > 0.9 && g > 0.5 && g < 0.75 && b < 0.2) return [2.6, 1.6, 0.25];
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  if (b > r * 1.25) return [0.02 + 0.03 * l, 0.006 + 0.03 * l, 0.06 + 0.22 * b]; // the mane stays blue
  return l > 0.6 ? [0.2, 0.035, 0.085] : [0.02 + 0.16 * r, 0.003 + 0.03 * g, 0.022 + 0.07 * b];
}
function night(P, E, draw, coal = 0) {
  const n = P.queue.length;
  draw();
  if (E <= 0) return;
  for (const d of P.queue.slice(n)) {
    if (d.add) continue;
    for (const key of ["col", "col2", "shade"]) if (d[key]) d[key] = mixc(mixc(d[key], dusk(d[key]), E), [0.012, 0.001, 0.012], coal * 0.86);
    if (coal >= 1) { d.ink = [0.012, 0.001, 0.012]; d.rim = undefined; continue; }
    d.ink = mixc(d.ink ?? INK, [0.015, 0, 0.012], E);
    if (d.rim) { d.rim = mixc(d.rim, [2.5, 0.95, 0.12], E); d.rimW = (d.rimW ?? 4) * (1 + 0.7 * E); d.rimDir = [0.3, -0.95]; }
  }
}
// him from behind, the sun on the far side of him
function back(P, t, wind) {
  const o = { t, wind, rim: "#ffdc92" };
  P.with((x, y) => [1280 - x, y], () => {
    legs(P, o);
    torso(P, { ...o, pose: "aPlant" });
    cloak(P, o);
    maneBack(P, o);
    P.with(big, () => P.with(wide, () => {
      for (const h of HORNS) P.fill(h, { col: "#e8b872", col2: "#7a4024", grad: [640, 80, 640, 300], hard: 0.7, ink: INK, inkW: 5, rim: "#fff0c4", rimW: 12 });
      P.fill([[512, 160], [552, 108], [640, 86], [728, 108], [768, 160], [800, 250], [900, 300, 1], [810, 330], [880, 450, 1], [760, 400], [736, 500, 1], [690, 410], [646, 540, 1], [606, 420], [540, 510, 1], [530, 390], [408, 468, 1], [474, 340], [396, 318, 1], [490, 260]], { col: MANE.dark, col2: MANE.deep, grad: [640, 100, 640, 440], hard: 0.6, ink: INK, inkW: 5, rim: "#ffdc92", rimW: 14, rimDir: [-0.2, -1] });
      for (const [a, b, c] of [[[590, 110], [556, 250], [520, 420]], [[640, 100], [640, 270], [620, 420]], [[690, 110], [724, 250], [770, 410]]]) { P.line([a, b, c], [0, 18, 0], MANE.mid); P.line([a, [b[0] - 14, b[1]], c], [0, 6, 0], MANE.hi); }
    }));
  });
}
// a tapered sweep about c, from angle a0 (the tail) to a1 (the edge), squashed by sy
function sweep(P, c, r, a0, a1, w, cols, sy = 1) {
  const u = Array.from({ length: 14 }, (_, i) => i / 13);
  const pt = (v, rr) => [c[0] + rr * Math.cos(mix(a0, a1, v)), c[1] + rr * sy * Math.sin(mix(a0, a1, v))];
  cols.forEach((col, n) => { const k = 1 - 0.3 * n; P.fill([...u.map((v) => pt(v, r)), [...pt(1.05, r - w * k * 0.45), 1], ...[...u].reverse().map((v) => pt(v, r - w * k * v ** 1.4))], { col, wob: 0 }); });
}
const TURN = 11.94, FRONT = TURN + 0.085;
function lord(P, t) {
  // drawings on twos, on ones through the swing and the hit
  const ones = t >= 12.74 && t < 13.12, d = Math.floor(t * (ones ? 24 : 12) + 1e-6) / (ones ? 24 : 12);
  const body = bodyAct(t), wind = 1.3 + 2.2 * smooth(11.86, 12.04, t) - 2.5 * smooth(12.16, 12.45, t) + 0.2 * smooth(12.45, 12.7, t) + 3 * smooth(HIT, HIT + 0.12, t);
  if (d < TURN) return P.with(body, () => back(P, d, wind));
  P.with(body, () => {
    if (d < FRONT) { // the turn: the cloak and the mane whip round and hide the change
      sweep(P, [640, 390], 470, 0.45, -3.0, 220, [MANE.deep, MANE.mid, MANE.lit], 0.62);
      P.with((x, y) => [640 + (x - 640) * 0.76, y], () => figure(P, { t: d, pose: "aPlant", x: 640, y: 910, k: 1, wind: 4, rim: "#ffdc92", expression: "calm", open: 0.56, yaw: 1 }));
      sweep(P, [640, 700], 500, 3.4, 0.1, 150, ["#6f0a1f", "#b21620", "#ee3f34"], 0.34);
      return;
    }
    const turning = d < FRONT + 0.08;
    const gather = smooth(12.6, 12.72, d), swing = outBack(ramp(12.74, 12.875, d)), a = d - HIT, roar = a > 2 / 24, beat = roar ? Math.floor(a * 12) % 4 : 0;
    const out = outBack(ramp(HIT + 2 / 24, HIT + 0.22, d));
    const claim = outBack(ramp(12.14, 12.34, d));
    const held = roar ? pose("aRing", "aRoar", out) : d >= 12.875 - 1e-6 ? "aRing" : d >= 12.74 ? pose("aWind", "aRing", swing) : d >= 12.6 ? pose("aClaim", "aWind", gather) : d >= 12.14 ? pose("aPlant", "aClaim", claim) : "aPlant";
    const o = {
      t: d, pose: held, x: 640, y: 910, k: 1, wind, rim: "#ffdc92", glow: d < 12.4 ? 1 : 1.5 + Math.exp(-Math.max(0, a) * 4) * (a >= 0),
      expression: roar ? "shout" : d < 12.42 ? "calm" : "power", jaw: [1.3, 1.08, 1.22, 1.02][beat], open: roar ? 0.76 : d < 12.42 ? 0.56 : 1,
      pitch: roar ? [-0.18, -0.12, -0.16, -0.11][beat] : d >= 12.6 && d < 12.76 ? 0.1 : turning ? 0.04 : -0.04, yaw: turning ? 0.5 : roar ? [-0.04, 0.03, -0.02, 0.04][beat] : 0, roll: roar ? [-0.055, -0.02, -0.045, -0.01][beat] : turning ? -0.05 : 0,
    };
    P.with(turning ? (x, y) => [640 + (x - 640) * 0.8, y] : (x, y) => [x, y], () => figure(P, o));
    if (turning) sweep(P, [640, 720], 520, 2.9, 0.1, 150, ["#6f0a1f", "#b21620", "#ee3f34"], 0.34);
  });
}
const EYES = (m) => [[m(520), 126, 1], [m(566), 138], [m(602), 170, 1], [m(562), 176], [m(532), 160]];
// the burning eyes, over the dark
function eyes(P, t, k) {
  P.with(bodyAct(t), () => { for (const m of [(x) => x, (x) => 1280 - x]) {
    P.fill(EYES(m), { col: [1.8, 0.55, 0.05], add: 1, soft: 24, a1: 0.8 * k, wob: 0 });
    P.fill(EYES(m), { col: [3.2, 2.3, 0.6], a1: k, wob: 0 });
  } });
}
// scraps of crimson and gold leaf, flying at the lens out of a point, never across his face
function scraps(P, t, n, seed, cx, cy, rate, k = 1) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), u = (hash(i + seed + 3) + t * rate * (0.5 + h)) % 1, a = hash(i + seed + 11) * 6.283, d = 260 + 700 * u * u;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.62, r = k * (1.5 + 12 * u * u * (0.4 + h)), th = t * 9 * (h - 0.5) + i;
    P.line([[x - Math.cos(a) * r * 4, y - Math.sin(a) * r * 2.5], [x, y]], [0, r * 0.5], h > 0.55 ? [2.0, 1.3, 0.5] : CRIMSON.deep, { a1: 0.75, wob: 0 });
    P.fill([[x + r * Math.cos(th), y + r * Math.sin(th) * 0.6, 1], [x + r * 0.5 * Math.cos(th + 2), y + r * 0.5 * Math.sin(th + 2), 1], [x + r * Math.cos(th + 3.3), y + r * 0.7 * Math.sin(th + 3.3), 1]], { col: h > 0.55 ? [2.2, 1.5, 0.6] : h > 0.3 ? CRIMSON.base : "#5a0c1c", wob: 0 });
  }
}
// the two drawings on the hit: the king and his shield in ink, then the negative; only the sun, his eyes and the edge of the blade alight
function struck(F, n, view, cam, tip) {
  const paper = n === 0 ? "#fff3d8" : "#14030c";
  const [sx, sy, sz, R] = SHIELD, on = lens_(view, [sx, sy, sz], [1, 0, 0], R), M = (pts) => pts.map(([x, y, h]) => on(x, y, h));
  const q = at(view, MIDDLE), m = (R / 100) * q.k;
  F.cels((P) => {
    P.fill(rect, { col: paper });
    for (let i = 0; i < 44; i++) {
      const an = (i / 44) * 6.283 + 0.09 * hash(i), w = 0.008 + 0.028 * hash(i + 9), r0 = q.k * R * (1.1 + 0.25 * hash(i + 3));
      const to = (a, r) => [q.x + r * Math.cos(a), q.y + r * Math.sin(a), 1];
      P.fill([to(an, r0), to(an - w, 1600), to(an + w, 1600)], { col: n === 0 ? "#14030c" : "#c8140c", wob: 0 });
    }
    P.fill(M(disc(106, 48)), { col: n === 0 ? "#e0180c" : [2.4, 1.5, 0.45], wob: 0 });
    P.fill(M(disc(96, 48)), { col: n === 0 ? "#14030c" : "#8a1020", wob: 0 });
    P.fill(M(disc(86, 48)), { col: n === 0 ? "#fff3d8" : "#14030c", wob: 0 });
    emblem(P, M, m, n === 0 ? "#e0180c" : [3, 2.4, 1.1], n === 0 ? "#14030c" : "#e0180c");
  }, {});
  const him = (P) => P.with(bodyAct(HIT), () => figure(P, { t: HIT, pose: "aRing", x: 640, y: 910, k: 1, wind: 0.5, expression: "power" }));
  F.cels((P) => contour(P, n === 0 ? "#fff3d8" : "#ffb02e", 9, cam.zoom, () => him(P)), cam);
  F.cels((P) => contour(P, "#14030c", 2.5, cam.zoom, () => him(P)), cam);
  F.cels((P) => flat(P, "#14030c", () => him(P)), cam);
  // inside the black: the horns' curl and the sword, so the shape parses at a glance
  F.cels((P) => P.with(bodyAct(HIT), () => {
    P.with(big, () => P.with(wide, () => { for (const h of HORNS) P.fill(h, { col: "#14030c", ink: n === 0 ? "#fff3d8" : "#ffb02e", inkW: 4 / cam.zoom }); }));
    const p = POSES.aRing, edge = n === 0 ? "#fff3d8" : "#ffb02e", h = p.r[2], dx = Math.sin(p.blade), dy = -Math.cos(p.blade);
    P.line(p.r, [120, 100, 84], edge, { wob: 0 });
    P.line(p.r, [96, 76, 60], "#14030c", { wob: 0 });
    const broad = swordOutline(h, p.blade, p.k).pts.map(([x, y, c]) => { const along = (x - h[0]) * dx + (y - h[1]) * dy; return [h[0] + along * dx + (x - h[0] - along * dx) * 2.1, h[1] + along * dy + (y - h[1] - along * dy) * 2.1, c]; });
    P.fill(broad, { col: n === 0 ? "#e0180c" : [3, 2.7, 2.0], ink: "#14030c", inkW: 8 / cam.zoom, wob: 0 });
  }), cam);
  F.cels((P) => eyes(P, HIT, 1), cam);
  F.cels((P) => { star(P, tip[0], tip[1], n === 0 ? 120 : 170, n === 0 ? "#14030c" : [3, 2.8, 2.2], n * 0.4); star(P, tip[0], tip[1], n === 0 ? 70 : 96, n === 0 ? "#e0180c" : [3, 2.9, 2.5], 0.8 + n * 0.4); }, {});
  return { bloom: n ? 0.5 : 0, grain: 0.04, vig: 0.15, bars: 0.075, fringe: 0.012 };
}

export function grand(F, t) {
  const view = camera(t), a = t - HIT, hit = a >= -1e-6;
  const E = smooth(12.36, 12.64, t); // the eclipse
  const cam = stand(F, view, KING, { ax: 640, foot: 910, px: 940, m: TALL });
  const tip = onSheet(view, bodyAct(t)(TIP[0], TIP[1]));
  const sh = at(view, MIDDLE), shR = sh.k * SHIELD[3];
  const f = Math.floor(a * 24 + 0.05);
  if (f === 0 || f === 1) return struck(F, f, view, cam, tip);
  const reach = hit ? 2 + 60 * outCubic(ramp(0, 0.75, a)) : -1;
  // by day the sun stands wider than the shield; it draws in behind it, a little high, and is gone
  const set = { t, a: [E, hit ? Math.max(0, a) : -1, Math.max(0, reach), E * (hit ? 0.93 : 1)], b: [SHIELD[0], ZS, 0, 0], d: [sh.x, sh.y - shR * 0.16 * (1 - E), shR, mix(1.09, 0.9, smooth(12.2, 12.6, t))] };
  march(F, "ORSK_AISLE", view, set);

  const { shadows, items, depth } = aisle(view, t, hit ? 0.88 : E, reach), zk = depth(KING);
  if (E < 0.95 && !hit) F.cels((P) => { for (const s of shadows) s(P, mixc([0.56, 0.1, 0.09], [0.06, 0.0, 0.02], E), 1); });
  F.cels((P) => {
    let shield = false;
    for (const [z, draw] of items) {
      if (z <= zk) break;
      if (!shield && z < depth(SHIELD)) { colossus(P, view, t, E, hit ? a : -1); shield = true; }
      draw(P);
    }
    if (!shield) colossus(P, view, t, E, hit ? a : -1);
  });
  if (hit) F.cels((P) => { // the emblem blazes through: spokes of light off it, over its own shield
    const grow = outCubic(ramp(0.05, 0.3, a)), r0 = shR * 0.3, r1 = mix(shR * 0.5, shR * 1.15, grow);
    for (let i = 0; i < 18; i++) {
      const an = ((i + 0.5) / 18) * 6.283 + a * 0.16, w = 0.035 + 0.04 * hash(i + 5);
      const to = (u, r) => [sh.x + r * Math.cos(u), sh.y + r * Math.sin(u), 1];
      P.fill([to(an - w * 0.5, r0), to(an - w, r1), to(an + w, r1), to(an + w * 0.5, r0)], { col: [2.2, 1.35, 0.42], add: 0.6, a1: 0.3, soft: 3, wob: 0 });
    }
    P.fill(oval(sh.x, sh.y - shR * 0.1, shR * 0.5), { col: [2.4, 1.6, 0.6], add: 1, soft: shR * 0.45, a1: 0.3 + 0.35 * Math.exp(-a * 5), wob: 0 });
  });
  if (hit) F.cels((P) => {
    for (let i = 0; i < 2; i++) { // it rings: two waves of light off the point of contact
      const b = a - 0.04 - i * 0.12;
      if (b <= 0 || b >= 0.36) continue;
      const r = 40 + 620 * outCubic(b / 0.36), k = 1 - b / 0.36;
      for (let q = 0; q < 4; q++) {
        const a0 = i * 0.85 + q * 1.5708 + hash(i * 7 + q) * 0.5, span = 0.7 + 0.4 * hash(i * 11 + q + 3);
        P.line(Array.from({ length: 9 }, (_, j) => { const an = a0 + (span * j) / 8; return [tip[0] + r * Math.cos(an), tip[1] + r * Math.sin(an)]; }), [1, 24 * k + 2, 10 * k + 1, 0], [2.8, 2.1, 0.9], { a1: k, wob: 0.6 });
      }
    }
    for (let i = 0; i < 28; i++) { // sparks struck off the rim
      const h = hash(i + 300), an = hash(i + 340) * 6.283, v = 260 + 700 * h, d = v * outCubic(a * 1.4), x = tip[0] + Math.cos(an) * d, y = tip[1] + Math.sin(an) * d * 0.8 + 420 * a * a, L = 46 * Math.exp(-a * 3) * (0.4 + h);
      if (a < 0.7) P.line([[x - Math.cos(an) * L, y - Math.sin(an) * L], [x, y]], [0, 5 * (1 - a)], [3, 2.2, 0.8], { wob: 0 });
    }
  });
  // the sand under him and his shadow, thrown down the aisle toward the lens
  F.cels((P) => {
    const far = Math.max(-3.8, view.eye[2] + 1.4), g = (x, z) => { const q = at(view, [KING[0] + x, 0.02, z]); return [q.x, q.y, 1]; };
    if (!hit) P.fill([g(-0.62, 0), g(0.62, 0), g(0.8, far * 0.55), g(0.34, far), g(0, far * 0.7), g(-0.36, far), g(-0.84, far * 0.6)], { col: mixc([0.46, 0.06, 0.09], [0.04, 0.0, 0.018], E), wob: 1 });
    const q = at(view, KING);
    P.fill(oval(q.x, q.y + q.k * 0.02, q.k * 1.15, q.k * 0.13), { col: "#2a0410", a1: 0.85, soft: q.k * 0.05, wob: 0 });
  });
  const him = (P) => lord(P, t), frontT = t >= FRONT;
  // what his shape reads against: by day the light off the sand behind him, in the eclipse the last blood-red of it
  F.cels((P) => {
    const [x, y] = onSheet(view, [640, 470]), R = 520 * cam.zoom;
    if (!hit && E < 0.99) P.fill(oval(x, y + R * 0.2, R * 0.9, R * 0.75), { col: [1.55, 0.9, 0.36], a1: 0.7 * (1 - E), soft: R * 0.55, wob: 0 });
    if (!hit && E > 0.02) {
      const tick = Math.floor(t * 12) * 7;
      const flame = (grow, seed) => Array.from({ length: 56 }, (_, i) => {
        const u = (i / 56) * 6.283 - 1.5708, up = Math.max(0, -Math.sin(u)), o = i % 2 ? grow : grow * (1.06 + (0.12 + 0.3 * up) * hash(seed + i + tick));
        return [...onSheet(view, [640 + 505 * o * Math.cos(u), 540 + 505 * o * Math.sin(u)]), i % 2 ? 0 : 1];
      });
      P.fill(flame(1.08, 3), { col: [0.8, 0.035, 0.03], a1: E, wob: 1 });
      P.fill(flame(0.92, 19), { col: [1.75, 0.34, 0.025], a1: E, wob: 1 });
    }
    if (E > 0.02) {
      const k = hit ? 1 - smooth(0, 0.4, a) * 0.45 : E;
      P.fill(oval(x, y - R * 0.1, R * 1.05, R * 0.92), { col: hit ? [1.9, 1.05, 0.3] : [1.35, 0.22, 0.03], a1: 0.9 * k, soft: R * 0.6, wob: 0 });
    }
  });
  if (!hit) {
    F.cels((P) => contour(P, E > 0.5 ? [2.6, 1.1, 0.14] : frontT ? [0.2, 0.015, 0.06] : [1.9, 1.2, 0.46], E > 0.5 ? 5 : 4, cam.zoom, () => him(P)), cam);
    // from behind he is in his own shadow
    F.cels((P) => night(P, Math.max(E * 0.97, frontT ? 0 : 0.3), () => him(P), smooth(0.45, 0.85, E)), cam);
  } else {
    F.cels((P) => contour(P, "#14030c", 6, cam.zoom, () => him(P)), cam);
    F.cels((P) => contour(P, [2.8, 2.0, 0.7], 3, cam.zoom, () => him(P)), cam);
    F.cels((P) => night(P, mix(0.7, 0, smooth(2 / 24, 0.24, a)), () => him(P)), cam);
  }
  if (E > 0.3 && a < 0.25) F.cels((P) => eyes(P, t, smooth(0.3, 0.8, E) * (a < 0 ? 1 : 1 - smooth(0.1, 0.25, a))), cam);
  F.cels((P) => { for (const [z, draw] of items) if (z <= zk) draw(P); });
  F.cels((P) => {
    // the swing is one trail of light up to the rim
    if (t >= 12.775 && a < -0.02) {
      const w = at(view, KING).k * 0.3, on = bodyAct(t), arc = Array.from({ length: 16 }, (_, i) => { const an = mix(0.85, -0.93, i / 15); return onSheet(view, on(760 + 610 * Math.cos(an), 500 + 610 * Math.sin(an))); });
      P.line(arc, [0, w * 0.35, w, 0], [2.6, 1.3, 0.3], { a1: 0.9, wob: 0 });
      P.line(arc.slice(4), [0, w * 0.4, 0], [3.4, 3.0, 2.2], { wob: 0 });
    }
    // the edge of the blade finds the light as it goes up, and rings the rim
    if (t >= 12.6 && a < 0) star(P, tip[0], tip[1], 24 + 44 * Math.sin(Math.PI * ramp(12.62, 12.9, t)), [3, 2.6, 1.6], t * 5);
    if (hit) {
      const g = Math.exp(-a * 4.5);
      if (a < 0.5) { star(P, tip[0], tip[1], 40 + 190 * g, [3, 2.7, 1.9], 0.2 + a * 1.2); star(P, tip[0], tip[1], 26 + 80 * g, [3, 2.9, 2.4], 1.0 - a); }
    }
    // leaf on the wind, out past him
    if (t < 12.4) scraps(P, t, 22, 41, sh.x, sh.y, 1.5, 0.9);
    else if (hit) scraps(P, t, 30, 97, sh.x, sh.y + 40, 0.9, 1.1);
    else scraps(P, 12.4 + (t - 12.4) * 0.12, 10, 41, sh.x, sh.y + 100, 1.0, 0.7);
  });
  const rush = smooth(11.24, 11.4, t) * (1 - smooth(11.7, 11.94, t));
  if (rush > 0.02) F.sky("SPEED", { t, a: "#fff1c8", aa: 0.4 * rush, b: [sh.x, sh.y + shR * 0.7, 0.72, 0], blend: "over" });
  return {
    bloom: hit ? mix(0.62, 0.52, smooth(0.1, 0.6, a)) : mix(0.5, 0.7, E), knee: 0.99, vig: 0.3 + 0.14 * E, sat: 1.12, grain: 0.02, bars: 0.075,
    zoomBlur: t >= CRASH - 1e-6 ? 0.03 * Math.exp(-(t - CRASH) * 22) : hit ? 0.02 * Math.exp(-(a - 2 / 24) * 14) : 0.014 * rush, zoomAt: t >= CRASH - 1e-6 ? [0.5, 0.6] : hit ? [sh.x / 1280, 1 - sh.y / 720] : [cam.sx / 1280 + 0.5, 0.3],
    flash: f === 2 ? 0.08 : t < START + 1 / 24 ? 0.14 : 0, flashC: [1, 0.9, 0.62],
  };
}

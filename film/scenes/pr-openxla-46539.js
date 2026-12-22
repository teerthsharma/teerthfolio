// Beacon and the two-faced wreck. The pup lights up and stands as the lighthouse hero; one wreck throws two different answers
// over the harbour; one punch drives them into one, the storm opens into a column of sun, and the pup is back on its spot.
import * as B from "../cast/beacon.js";
import { back } from "../cast/beacon-back.js";
import { city, roof, shallows } from "../cast/beacon-city.js";
import { ring } from "../cast/beacon-head.js";
import { AIR, BEAM, BREAK, CORE, CRACK, HARBOUR, LAND, LAUNCH, TEAR, WRECK, debris, harbour as sea, hulk, lance, pier, rig, shock, spikes, star } from "../cast/beacon-stage.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { at, stand } from "../space.js";

export const dur = 18;
export const fps = 24;
const PUP = [690, 572]; // the pup in the plates
const FACE = [690, 556]; // and the middle of its body, which the first in-between has to cover
const SOLE = 650;
const RIM = "#cfe6ff", PINK = "#ff2f8e", LIME = "#9cff2a", GOLD = "#ffb020";
const HITS = [[2.29, 16], [3.95, 9], [4.02, 9], [5.15, 16], [11.58, 34, 0.16], [11.79, 40, 0.28], [12.5, 28, 0.35], [12.67, 20], [12.79, 24]];

// ---- the air ---------------------------------------------------------------------------------------------------------------------
const SKY = `
void main() { // banked storm cloud in hard tones; uK opens a column of daylight at uB.x and winds the cloud round it; uB.z lightning
  vec2 p = sheet(), eye = vec2(uB.x, uB.y), d = p - eye; float r = length(d * vec2(1., .8));
  float sw = 2.4 * uK * exp(-r / 430.); vec2 q = (eye + mat2(cos(sw), -sin(sw), sin(sw), cos(sw)) * d) * vec2(.0027, .0055) + vec2(uT * .07, 0.);
  float n = fbm9(q + 1.5 * vec2(fbm(q * 2. + uT * .11), fbm(q * 2. + 7.)));
  float m = fbm9(q * 1.04 + vec2(.0, .09) + 1.5 * vec2(fbm(q * 2. + uT * .11), fbm(q * 2. + 7.)));
  vec3 c = vec3(.012, .018, .065);
  c = mix(c, vec3(.045, .075, .22), smoothstep(.40, .43, n));
  c = mix(c, vec3(.11, .18, .43), smoothstep(.55, .57, n));
  c = mix(c, vec3(.35, .48, .86), smoothstep(.55, .57, n) * smoothstep(.56, .53, m) * .85);
  c += uB.z * (vec3(.1, .14, .3) + vec3(.5, .6, .9) * smoothstep(.55, .57, n));
  float bx = uB.x - 330. + 110. * (fbm(vec2(p.y * .018, 3.)) - .5) + 30. * (noise(vec2(p.y * .09, 1.)) - .5);
  c += vec3(1.6, 1.8, 2.4) * uB.z * smoothstep(5., 1., abs(p.x - bx) - max(0., 3. - p.y * .006)) * step(p.y, 470.);
  c += uA.rgb * uA.a * exp(-length(d * vec2(1., 1.25)) / 270.);
  if (uK > 0.) {
    float e = abs(d.x) + (n - .5) * 300. - max(0., -d.y) * .22, w = 640. * uK;
    float a = atan(d.x, max(40., p.y + 360.));
    vec3 day = mix(vec3(.16, .46, .93), vec3(.66, .87, 1.), smoothstep(0., 560., p.y));
    day = mix(day, vec3(1.45, 1.22, .55), exp(-abs(d.x) / (60. + 130. * uK)));
    day += vec3(.5, .4, .12) * smoothstep(.52, .56, noise(vec2(a * 26., uT * .9))) * exp(-r / 620.);
    day += vec3(1.6, 1.4, .9) * exp(-abs(d.x) / 34.);
    float puff = fbm9(p * vec2(.006, .011) + vec2(uT * .1, 0.));
    day = mix(day, vec3(1.1, 1.02, .9), smoothstep(.6, .62, puff) * smoothstep(60., 260., abs(d.x)));
    vec2 qs = q - normalize(d + vec2(.01)) * 30. * vec2(.0027, .0055);
    float ns = fbm9(qs + 1.5 * vec2(fbm(q * 2. + uT * .11), fbm(q * 2. + 7.)));
    float lip = smoothstep(.54, .56, n) * (1. - smoothstep(.53, .55, ns)) * smoothstep(w + 200., w + 40., e);
    c = mix(c, vec3(1.5, 1.2, .62), max(.65 * lip, smoothstep(w + 20., w + 14., e)) * smoothstep(.0, .15, uK));
    c = mix(c, day, smoothstep(w + 4., w - 4., e));
  }
  vec2 g = mat2(.707, -.707, .707, .707) * p / 12.; float k = .5 * smoothstep(300., 820., length(p - vec2(640., 300.))) * (1. - .7 * uK);
  c = mix(c, vec3(.004, .006, .025), smoothstep(.1, -.05, length(fract(g) - .5) - k) * step(.02, k));
  o = vec4(c, 1);
}`;
const RAIN = `
void main() {
  vec2 p = sheet(); float a = 0.;
  for (int L = 0; L < 3; L++) {
    float f = float(L); vec2 s = vec2(21. + 13. * f, 190. + 90. * f), w = vec2(p.x + p.y * .34 + f * 57., p.y - uT * (1250. + 520. * f));
    vec2 cell = floor(w / s); float h = hash(cell + f * 9.);
    a += step(.72, h) * smoothstep(.9 + f * .5, .2, abs(fract(w.x / s.x) - .5) * s.x) * smoothstep(0., .45, fract(w.y / s.y + h)) * step(fract(w.y / s.y + h), .45) * (.3 + .17 * f);
  }
  a *= uA.a * uK; o = vec4(uA.rgb * a, a);
}`;
const SPIRAL = `
void main() { // the pressure of one punch: inked arms wound out from uB.xy, a shock ring at their front; uB.z is its age
  float age = uB.z; if (age < 0.) discard;
  vec2 p = sheet() - uB.xy; float r = length(p * vec2(1., 1.18)), a = atan(p.y, p.x);
  float R = 1250. * (1. - exp(-age * 2.4));
  float s = fract(a / 6.28318 * 7. - log(r + 40.) * 2.1 + age * 2.6 + .22 * fbm(p * .011)) - .5;
  float wide = .05 + .1 * smoothstep(R * .25, R, r);
  float body = smoothstep(wide + .006, wide, abs(s)), line = smoothstep(wide + .048, wide + .042, abs(s));
  float band = smoothstep(R + 3., R - 3., r) * smoothstep(R * .3, R * .62, r + 150. * (fbm(vec2(a * 9., 2.)) - .5));
  float ringd = abs(r - R - 40. * (fbm(vec2(a * 7., age * 4.)) - .5)), ringw = 30. * exp(-age * 1.3) + 5.;
  float ring = smoothstep(ringw, ringw - 3., ringd), edge = smoothstep(ringw + 10., ringw + 7., ringd);
  vec3 ink = vec3(.02, .025, .09), c = ink; float al = line * band;
  c = mix(c, mix(vec3(1.3, .92, .1), vec3(1.7, 1.65, 1.35), smoothstep(wide * .5, wide * .4, abs(s))), body);
  c = mix(c, ink, edge * (1. - ring)); al = max(al, edge);
  c = mix(c, vec3(1.8, 1.75, 1.5), ring);
  al *= uA.a * (1. - smoothstep(.55, 1.35, age)); o = vec4(c * al, al);
}`;
export async function load(F) {
  F.shader("BEACON_SKY", SKY); F.shader("BEACON_RAIN", RAIN); F.shader("BEACON_SPIRAL", SPIRAL);
  F.air.BEACON_HARBOUR = F.g.pass(HARBOUR);
  await F.loadPlates("pr-openxla-46539");
}

const sky = (F, t, cam = {}, { open = 0, eye = [640, 300], bolt = 0, a = "#3050c0", aa = 0 } = {}) => F.sky("BEACON_SKY", { t, a, aa, b: [...eye, bolt, 0], k: open, ...cam });
const rain = (F, t, k = 1, cam = {}) => F.sky("BEACON_RAIN", { t, a: "#9db8ff", aa: 0.75, k, ...cam, blend: "over" });
const spiral = (F, t, at, age, cam = {}, k = 1) => F.sky("BEACON_SPIRAL", { t, aa: k, b: [...at, age, 0], ...cam, blend: "over" });
const speed = (F, t, at, k, col = "#ffffff", inner = 0.35) => F.sky("SPEED", { t, a: col, aa: k, b: [...at, inner, 0], blend: "over" });
const bolts = (t, at) => at.reduce((s, t0) => s + (t >= t0 && t < t0 + 0.34 ? (t < t0 + 0.09 ? 1 : t < t0 + 0.13 ? 0.2 : 0.7 * (1 - ramp(t0 + 0.13, t0 + 0.34, t))) : 0), 0);

// a long cape to the ground behind a painted standing figure: the pup under him must not show between his boots
function skirt(P, x, y, h) {
  const to = B.place(x, y, h), at = (u, v) => to(...B.stout(u, v).slice(0, 2)), q = [[430, 620], [850, 620], [960, 1180], [1010, 1500, 1], [820, 1450], [640, 1544, 1], [470, 1460], [280, 1505, 1], [330, 1170]];
  P.fill(q.map(([u, v, c]) => [...at(u, v).slice(0, 2), c]), { col: B.NAVY.dark, col2: B.NAVY.deep, grad: [x, y - h, x, y], ink: B.INK, inkW: 3 });
}
function sparks(P, x, y, age, n, rad, col, seed = 0) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, u = (age * (0.6 + hash(i + seed + 1)) + hash(i + seed + 2)) % 1, d = rad * (0.25 + u);
    B.glint(P, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 - 40 * u, (4 + 10 * hash(i + seed + 3)) * Math.sin(u * 3.14), col);
  }
}

// the drawing current at t: [[from, value], ...], held until the next one
const held = (t, list) => list.reduce((v, [t0, x]) => (t >= t0 - 1e-6 ? x : v), list[0][1]);
// his shadow on the island, so that he stands on it
const shadow = (P, x, y, r, k = 1) => P.fill(ring(x, y + 4, r * 1.35, r * 0.24, 24), { col: "#3a1c50", a1: 0.5 * k, soft: 14, wob: 0 });

// ---- the shots ---------------------------------------------------------------------------------------------------------------------
// the island, then the island goes dark; a light in the pup's chest; the light stands up and is him
function turning(F, t) {
  const k = smooth(1.0, 1.75, t), z = mix(1, 2.1, k) - 0.2 * outCubic(ramp(2.3, 3.0, t)), cam = { x: mix(640, PUP[0], k), y: mix(360, 508, k), zoom: z };
  F.sky("PLATE", { t, tex: F.plate(t), a: "#2a44b0", aa: 1.2 * smooth(1.0, 1.9, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
  if (t > 1.3) rain(F, t, smooth(1.3, 2.0, t), cam);
  const d = twos(t);
  F.cels((P) => {
    if (t > 1.3 && t < 2.29) {
      const g = smooth(1.3, 1.75, t), white = [1.3, 1.26, 1.12];
      if (t > 1.7) for (const [w, a1] of [[1, 0.35], [0.45, 0.6]]) P.fill([[PUP[0] - 110 * w, -100, 1], [PUP[0] + 110 * w, -100, 1], [PUP[0] + 74 * w, SOLE, 1], [PUP[0] - 74 * w, SOLE, 1]], { col: [1.3, 0.95, 0.25], a1: a1 * smooth(1.7, 1.95, t), add: 0.8, soft: 20 });
      P.fill(ring(PUP[0], PUP[1] + 6, 30 + 70 * g), { col: [1.6, 1.1, 0.3], a1: 0.75 * g, add: 0.7, soft: 30 + 30 * g, wob: 0 });
      if (t < 1.75) B.lamp(P, { x: PUP[0], y: PUP[1] + 22, r: 5 + 13 * outBack(g), glow: 1.4, spin: Math.sin(t * 9), t });
      // on twos: the pup itself, stretching; hat and cape growing out of nubs
      else P.with(act(t, { x: PUP[0], foot: SOLE, top: SOLE - 252, snap: 4, keys: [[1.72, 0, 0, 0], [1.83, -0.03, 0.09, 0], [2.08, 0.02, -0.05, 0]] }), () => B.morph(P, { pup: FACE, x: PUP[0], y: SOLE, h: 252, u: smooth(1.72, 2.25, d), col: white, rim: [2.2, 1.5, 0.3], rimW: 8 }));
      sparks(P, PUP[0], PUP[1] - 40, t * 1.6, 22, 120, [2.4, 1.9, 0.6], 5);
    }
    if (t >= 2.29) {
      const a = t - 2.29;
      for (let i = 0; i < 9; i++) B.beam(P, PUP[0], 525, i * 0.698 + a * 0.5, { len: 380, spread: 0.11, k: 1.3 * (1 - 0.6 * ramp(0, 0.6, a)) });
      burst(P, a, PUP[0], 560, 30, 280, "#fff3b0", 3);
      shadow(P, PUP[0], SOLE, 120);
      // he lands heavy, springs up out of it and looks
      P.with(act(t, { x: PUP[0], foot: SOLE, top: SOLE - 252, snap: 4, keys: [[2.29, 0, 0.1, 0], [2.42, -0.04, -0.06, -0.02], [2.7, 0.06, 0.03, 0.03]] }), () => {
        skirt(P, PUP[0], SOLE, 252);
        B.figure(P, { t: d, x: PUP[0], y: SOLE, h: 252, pose: a < 0.42 ? "hips" : "up", up: held(t, [[2.71, 0.55], [2.79, 1.1], [2.87, 1]]), expr: a < 0.3 ? "calm" : "power", open: a < 0.3 ? 0.05 : 1, flare: 0.4 + 1.1 * outBack(ramp(0, 0.45, twos(t))), wind: 1.6, glow: 1.5, rim: "#ffe9a0" });
      });
    }
  }, cam);
  return { flash: t >= 2.27 && t < 2.33 ? 0.95 : 0, flashC: [1, 0.95, 0.75], vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, bloom: 0.9 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.75, k), bars: 0.08 * k };
}

// the harbour, wide: it stands in the water and throws one answer left and another right
const WIDE = { x: 815, y: 322, k: 0.56 };
function harbour(F, t) {
  const u = ramp(3.0, 4.6, t), cam = { x: mix(610, 660, u), y: mix(330, 345, u), zoom: mix(1.02, 1.13, u), roll: 0.025 };
  sky(F, t, { ...cam, zoom: 1 }, { eye: [815, 250], bolt: bolts(t, [3.06, 4.1]), a: "#5a2a90", aa: 0.3 });
  const fly = ramp(3.45, 3.98, t), d = twos(t);
  // the two heads heave up on their necks, rear back, gape and spit, then snap
  const rise = held(d, [[3.0, 230], [3.08, 90], [3.16, -26], [3.25, 0]]);
  const head = (side) => ({
    dy: rise + held(d, [[3.0, 0], [3.33, -44], [3.41, 26], [3.5, 14], [3.75, -22], [4.0, 10], [4.16, 0]]),
    dx: side * held(d, [[3.0, 0], [3.33, -26], [3.41, 40], [3.66, 14], [3.91, 26]]),
    rot: side * held(d, [[3.0, 0.14], [3.16, -0.04], [3.33, 0.13], [3.41, -0.14], [3.58, -0.06], [3.75, 0.08], [4.0, -0.08], [4.25, 0]]),
    jaw: held(d, [[3.0, 0], [3.16, 0.2], [3.25, 0.5], [3.33, 0.75], [3.41, 1.05], [3.66, 0.8], [3.83, 0.2], [3.91, 0.7], [4.16, 0.45]]),
    act: act(t, { x: side < 0 ? 410 : 868, foot: 800, top: 60, snap: 4, keys: [[3.0, 0, 0, 0], [3.3, side * 0.07, -0.02, 0], [3.42, -side * 0.09, 0.05, -side * 0.02], [3.95, side * 0.03, 0, 0]] }),
  });
  const heads = { a: head(-1), b: head(1) };
  const A = B.wreckPoint(B.mouthOf("a", heads.a), WIDE), C = B.wreckPoint(B.mouthOf("b", heads.b), WIDE);
  const arc = (p, q, v) => [mix(p[0], q[0], v), mix(p[1], q[1], v) - 190 * Math.sin(Math.PI * v)];
  F.cels((P) => {
    city(P, { t: twos(t), y: 440 });
    B.wreck(P, { t: twos(t), ...WIDE, y: WIDE.y + 30 * (1 - outCubic(u * 2)), glow: 1 + 0.6 * ramp(3.2, 3.45, t), ...heads });
    shallows(P, { t: twos(t), y: 522 });
    for (const [from, to, kind] of [[A, [545, 250], "a"], [C, [1165, 415], "b"]]) {
      if (t < 3.2) continue;
      if (fly > 0 && fly < 1) for (let i = 5; i > 0; i--) { const [x, y] = arc(from, to, Math.max(0, fly - i * 0.055)); P.fill(ring(x, y, 30 - i * 4), { col: B.ANSWERS[kind].col, a1: 0.8 - i * 0.12, soft: 4 }); }
      const [x, y] = arc(from, to, fly);
      B.answer(P, { x, y, r: fly > 0 ? 34 : 30 * outBack(ramp(3.2, 3.45, t)), kind, t: twos(t) });
      burst(P, t - 3.98, to[0], to[1], 22, 210, B.ANSWERS[kind].col, kind === "a" ? 1 : 9);
    }
    roof(P, { y: 588, x1: 450 });
    // he starts back from them, then drops his weight and leans into it, fist coming up
    P.with(act(t, { x: 285, foot: 592, top: 162, snap: 3.5, keys: [[3.0, 0.02, 0, 0], [3.2, -0.11, 0.06, -0.03], [3.62, -0.03, 0.01, 0], [3.98, 0.13, 0.07, 0.04], [4.34, 0.08, 0.02, 0.02]] }), () =>
      B.figure(P, { t: d, x: 285, y: 592, h: 430, pose: "wind", coil: held(d, [[3.0, 0.02], [3.75, -0.12], [3.91, 0.3], [4.0, 0.52], [4.16, 0.4]]), expr: t < 3.45 ? "power" : "fierce", glow: 1.2, rim: RIM, wind: 1.8, yaw: held(d, [[3.0, 0.1], [3.16, 0.34], [3.5, 0.2], [3.91, 0.34]]) }));
  }, cam);
  rain(F, t, 1, cam);
  return { bars: 0.08, bloom: 1 };
}

// close under it: two faces charge two answers, and both come at us
function faces(F, t) {
  const u = ramp(4.6, 5.8, t), cam = { x: 640, y: mix(372, 345, u), zoom: mix(1.02, 1.14, u), roll: -0.085 };
  const thrown = outCubic(ramp(5.16, 5.54, t)), charge = smooth(4.78, 5.14, t), W = { x: 640, y: 338, k: 0.86 }, d = twos(t, 24);
  sky(F, t, { ...cam, zoom: 0.8 }, { eye: [640, 200], bolt: bolts(t, [4.66]), a: "#70208a", aa: 0.35 });
  // up out of the water, one a beat after the other; rear back with the answer in the maw; drive it at us
  const head = (side, late) => ({
    dy: held(d - late, [[4.0, 300], [4.66, 130], [4.74, -10], [4.83, -46], [4.91, -14], [5.08, -52], [5.16, 34], [5.29, 14], [5.5, 22]]),
    dx: side * held(d - late, [[4.0, 0], [5.08, 34], [5.16, -30], [5.29, -16]]),
    rot: side * held(d - late, [[4.0, 0.3], [4.66, 0.2], [4.74, 0.04], [4.83, -0.07], [4.91, 0.03], [5.08, 0.16], [5.16, -0.12], [5.29, -0.05]]),
    s: held(d, [[4.0, 1], [5.08, 0.95], [5.16, 1.14], [5.29, 1.09]]),
    jaw: held(d - late, [[4.0, 0], [4.83, 0.3], [4.91, 0.6], [5.0, 0.85], [5.08, 1], [5.16, 1.15], [5.41, 0.9], [5.58, 0.55]]),
    act: act(t, { x: side < 0 ? 410 : 868, foot: 800, top: 60, snap: 4, keys: [[4.6, 0, 0, 0], [4.98, side * 0.05, -0.02, side * 0.02], [5.16, -side * 0.08, 0.04, -side * 0.02]] }),
  });
  const heads = { a: head(-1, 0), b: head(1, 0.08) };
  F.cels((P) => {
    city(P, { t: twos(t), y: 600 });
    B.wreck(P, { t: twos(t), ...W, glow: 1 + 0.8 * charge, ...heads });
    shallows(P, { t: twos(t), y: 628 });
    burst(P, t - 4.72, 440, 610, 26, 330, "#cfe6ff", 5); burst(P, t - 4.8, 840, 610, 26, 330, "#cfe6ff", 40);
  }, cam);
  rain(F, t, 0.8, cam);
  F.cels((P) => {
    for (const [m, to, kind] of [["a", [200, 500], "a"], ["b", [1090, 490], "b"]]) {
      const from = B.wreckPoint(B.mouthOf(m, heads[m]), W), x = mix(from[0], to[0], thrown), y = mix(from[1], to[1], thrown), r = 46 * charge + 104 * thrown;
      if (thrown > 0 && thrown < 0.95) for (let i = 1; i < 6; i++) P.fill(ring(mix(x, from[0], i / 7), mix(y, from[1], i / 7), r * (1 - i / 8)), { col: B.ANSWERS[kind].col, a1: 0.5 - i * 0.07, soft: 10 });
      if (charge > 0.01) B.answer(P, { x, y, r: r * (1 + 0.04 * Math.sin(t * 40 + x)), kind, t: twos(t) });
    }
  }, cam);
  if (t >= 5.16) speed(F, t, [640, 370], 0.8 * (1 - ramp(5.28, 5.75, t)), "#e8d8ff", 0.5);
  return { bars: 0.1, bloom: 1.1, zoomBlur: t >= 5.16 ? 0.09 * Math.exp(-(t - 5.16) * 9) : 0 };
}

// the lamp on his chest wakes and turns
function lantern(F, t) {
  const u = ramp(5.8, 6.65, t), cam = { x: 640 - 14 * u, y: 560, zoom: mix(1.9, 2.32, outCubic(u)), roll: 0.13 - 0.05 * u };
  const spin = mix(-1, 1, smooth(5.95, 6.5, t)), glow = 0.15 + 1.75 * smooth(5.86, 6.3, t);
  sky(F, t, {}, { a: GOLD, aa: 0.25 * glow });
  const breath = act(t, { x: 640, foot: 1000, top: -40, snap: 3, keys: [[5.8, 0, 0.035, 0], [6.08, -0.02, -0.035, 0], [6.45, 0.02, 0.01, 0]] });
  F.cels((P) => P.with(breath, () => { B.bust(P, { t: twos(t), pose: "hips", expr: "power", glow: 0.9, spin, rim: RIM });
    // the lamp is the only light: the rest of him sinks into the night, then warms as it wakes
    for (const [r, a1] of [[118, 0.6], [196, 0.62]]) P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 1400, 1], [-200, 1400, 1]], { col: "#060a2a", a1: a1 * (1 - 0.4 * smooth(6.1, 6.5, t)), cut: ring(640, 574, r), wob: 0 });
    B.lamp(P, { x: 640, y: 574, r: 90, glow, spin, t: twos(t) }); }), cam);
  F.cels((P) => { if (t > 6.05) { const k = smooth(6.05, 6.3, t); for (const [a, s] of [[0, 1], [3.14159, 1], [-0.5, 0.45], [2.64, 0.45]]) B.beam(P, 640, 574, a + spin * 0.55, { len: 900, spread: 0.06 * s, k: 0.55 * k }); B.glint(P, 640 + spin * 36, 574, 130 * k * (1 - 0.5 * ramp(6.3, 6.65, t)), [2.6, 2.3, 1.4]); } }, cam);
  rain(F, t, 0.55);
  return { bars: 0.1, bloom: 1.2 };
}

// from behind him, over the roofs: the beam sweeps the storm and finds it
const FAR = { x: 955, y: 372, k: 0.6 };
function found(F, t) {
  const u = ramp(6.65, 7.6, t), cam = { x: mix(600, 680, smooth(6.65, 7.5, t)), y: 372, zoom: 1.04 + 0.07 * u, roll: -0.085 };
  const sweep = smooth(6.7, 7.15, t), hit = smooth(7.1, 7.22, t), ang = mix(-1.2, -0.37, sweep);
  sky(F, t, { ...cam, zoom: 1 }, { eye: [955, 300], a: hit > 0 ? "#ffb020" : "#3a2a90", aa: 0.3 * hit + 0.15, bolt: bolts(t, [6.7]) });
  F.cels((P) => {
    city(P, { t: twos(t), y: 535 });
    B.wreck(P, { t: twos(t), ...FAR, glow: 1 + hit });
    shallows(P, { t: twos(t), y: 590 });
    B.beam(P, 360, 590, ang, { len: 1350, spread: 0.075, k: 1.5 });
    if (hit > 0) { P.fill(ring(955, 360, 250), { col: [1.2, 0.95, 0.35], a1: 0.3 * hit, add: 0.8, soft: 130, wob: 0 }); for (const [x, y, k] of [[790, 312, "a"], [1136, 306, "b"]]) B.answer(P, { x, y, r: 30 * outBack(hit), kind: k, t: twos(t) }); }
    P.fill(ring(340, 500, 270), { col: [1.3, 0.9, 0.25], a1: 0.3, add: 1, soft: 160, wob: 0 });
    const look = held(twos(t), [[6.65, 0], [7.0, 0.4], [7.08, 0.72], [7.16, 1.18], [7.25, 1]]);
    P.with((x, y) => [335 + (x - 640) * 0.8, 424 + (y - 420) * 0.8, 0.8], () => P.with(act(t, { x: 640, foot: 1180, top: 116, body: 0.12, snap: 3.5, keys: [[6.65, -0.08, 0.02, 0], [6.85, 0.01, -0.01, 0], [7.16, 0.13, 0.08, 0.04], [7.42, 0.08, 0.03, 0.01]] }), () => back(P, { t: twos(t), turn: look })));
  }, cam);
  rain(F, t, 1, cam);
  return { bars: 0.08, bloom: 1.05 };
}

// the eyes, with both answers in them
function eyes(F, t) {
  const u = ramp(7.6, 8.35, t), cam = { x: 640, y: 212, zoom: mix(4.15, 4.6, outCubic(u)) }, f = smooth(7.85, 8.05, twos(t));
  sky(F, t, {}, { a: GOLD, aa: 0.3 });
  F.cels((P) => {
    P.with(act(t, { x: 640, foot: 460, top: 60, snap: 3.5, keys: [[7.6, 0, 0.01, 0], [7.78, -0.02, 0.06, 0], [7.98, 0.035, -0.025, 0], [8.2, 0.02, 0, 0]] }), () =>
      B.head(P, { t: twos(t), expr: "power", fierce: 0.45 * f, open: held(twos(t, 24), [[7.6, 0.55], [7.72, 0.06], [7.83, 0.7], [7.9, 1]]), glow: 1 + 0.9 * f, rim: "#ffd45a", wind: 1.8, reflect: true }));
  }, cam);
  rain(F, t, 0.5);
  return { bars: 0.14, bloom: 1.1 };
}

// he stands to his full size and speaks
function declare(F, t) {
  const u = ramp(8.35, 9.8, t), d = twos(t), rise = outBack(ramp(8.35, 8.75, d)), cam = { x: mix(540, 525, u), y: mix(345, 320, rise), zoom: mix(0.93, 1.01, u), roll: -0.075 };
  sky(F, t, { ...cam, zoom: 0.95, roll: 0 }, { eye: [690, 330], a: GOLD, aa: 0.45, bolt: 0.45 * bolts(t, [8.4]) });
  F.cels((P) => { city(P, { t: d, y: 610 }); for (const a of [-2.75, -2.25, -0.85, -0.3, 0.18]) B.beam(P, 690, 520, a + 0.06 * Math.sin(t * 1.3), { len: 1100, spread: 0.09, k: 0.8 }); }, cam);
  // he gathers low, throws a mitt at the sky to say it, and brings the weight down on the last word
  const v = twos(t, 24), up = held(v, [[8.35, 0], [8.5, 0.62], [8.58, 1.14], [8.66, 0.96], [8.75, 1], [9.33, 0.86], [9.42, 1.08], [9.5, 1]]);
  F.cels((P) => {
    const tuck = 120;
    P.with(act(t, { x: 640, foot: 900, top: -40, snap: 3.5, keys: [[8.35, 0.02, 0.07, 0], [8.56, -0.08, -0.06, -0.03], [9.0, -0.04, 0.01, 0], [9.42, 0.06, 0.04, 0.02]] }), () =>
      B.bust(P, { t: d, pose: "up", up, tuck, expr: held(d, [[8.35, "power"], [8.5, "cheer"], [9.08, "warm"]]), open: d < 8.5 ? 0.08 : undefined, yaw: held(d, [[8.35, -0.05], [8.5, -0.34], [9.33, 0.14]]), pitch: held(d, [[8.35, 0.14], [8.5, -0.14], [9.33, 0.04]]), roll: held(d, [[8.35, 0], [8.5, -0.07], [9.33, 0.05]]), flare: 1.3, wind: 2.2, glow: 1.5, dy: 26 * (1 - rise), rim: "#ffe08a" }));
    if (t >= 8.6) B.glint(P, 1030, 76, 90 * outBack(ramp(8.6, 8.75, t)) * (1 - ramp(8.85, 9.2, t)), [2.8, 2.6, 1.8]);
  }, cam);
  rain(F, t, 0.8, cam);
  if (t < 8.8) speed(F, t, [700, 300], 0.7 * (1 - ramp(8.5, 8.8, t)), "#fff3b0", 0.5);
  return { bars: 0.07, bloom: 1.1 };
}

// the arm winds back behind his head and keeps loading up to the blow
function windup(F, t) {
  const hold = Math.min(t, 11.2), d = twos(hold), u = ramp(9.8, 11.2, t), still = t >= 11.2;
  // drawn as keys: a breath in with the mitt low, a dip, one smear, past the mark and back; then he is dragged further out
  // and the mitt shakes on ones
  const coil = held(d, [[9.8, 0], [9.91, -0.17], [10.0, 0.52], [10.08, 1.16], [10.16, 0.93], [10.25, 1]]), pull = smooth(10.4, 11.2, hold), strain = still ? 0 : ramp(10.3, 11.0, t), f = Math.floor(t * 24 + 1e-6);
  const jit = [(hash(f) - 0.5) * 20 * strain, (hash(f + 40) - 0.5) * 20 * strain];
  const cam = { x: 640 - 34 * u, y: 372 - 12 * u, zoom: mix(0.9, 1.02, inCubic(ramp(9.8, 11.3, t)) * 0.6 + 0.4 * u), roll: -0.06 };
  // where the cocked mitt is: the light and the lines go there
  let fx = mix(505, 290, coil) - 136 * pull, fy = mix(668, 340, coil) - 66 * pull;
  const lean = (x, y) => { const a = -0.11 * pull, c = Math.cos(a), s = Math.sin(a); return [700 + (x - 700) * c - (y - 900) * s, 900 + (x - 700) * s + (y - 900) * c + 22 * pull]; };
  const body = act(t, { x: 640, foot: 900, top: -40, lag: 0.05, body: 0.34, snap: 3.5, keys: [[9.8, 0.02, 0.02, 0], [9.91, 0.08, 0.1, 0.03], [10.06, -0.12, -0.04, -0.04], [10.42, -0.08, 0.04, -0.02], [10.92, -0.15, 0.08, -0.05]] });
  [fx, fy] = body(fx, fy);
  sky(F, hold, { ...cam, zoom: 0.9, roll: 0 }, { eye: [150, 300], a: GOLD, aa: 0.25 + 0.5 * u });
  F.cels((P) => city(P, { t: d, y: 612 }), cam);
  F.cels((P) => {
    // the storm's own light is pulled into the fist; drawn behind him so it never scratches the face
    const k = smooth(9.95, 10.3, t);
    for (let i = 0; i < 46; i++) { const a = hash(i) * 6.283, v = still ? hash(i + 8) : (hash(i + 8) + hold * (1.4 + hash(i + 2))) % 1, r = 150 + 520 * (1 - v), L = 40 + 110 * v; if (k > 0) P.line([[fx + Math.cos(a) * (r + L), fy + Math.sin(a) * (r + L)], [fx + Math.cos(a) * r, fy + Math.sin(a) * r]], [0, (3 + 5 * hash(i + 4)) * k * v], i % 3 ? [2.2, 1.7, 0.5] : [2.4, 2.4, 2.2], { add: 0.4 }); }
    P.fill(ring(fx, fy, 150 + 60 * u), { col: [1.4, 1.0, 0.25], a1: 0.45 * k, add: 1, soft: 90, wob: 0 });
    P.with(lean, () => P.with(body, () => B.bust(P, { t: d, pose: "wind", coil, jit, pull, expr: d < 10.0 ? "power" : d < 10.2 ? "shout" : "fierce", open: d < 9.9 ? 0.07 : undefined, yaw: held(d, [[9.8, -0.12], [9.91, -0.24], [10.0, 0.05], [10.08, 0.42], [10.25, 0.3]]), pitch: held(d, [[9.8, 0.06], [9.91, 0.18], [10.0, 0.02], [10.08, -0.08], [10.25, 0.12], [10.66, 0.16]]), roll: held(d, [[9.8, 0.03], [9.91, 0.09], [10.08, -0.11], [10.25, -0.05]]) - 0.04 * pull, dx: 26 * coil, dy: 16 * coil + 10 * pull, wind: 1.2 + 1.8 * u, flare: held(d, [[9.8, 0.8], [9.91, 0.6], [10.0, 1.1], [10.08, 1.5], [10.25, 1.2]]) + 0.3 * pull, glow: 1 + 0.9 * u + 0.6 * pull, rim: "#ffe08a" })));
    // the swing: the mitt's own path, from in front of his chest up beside the hat
    if (d >= 10.0 - 1e-6 && d < 10.16) {
      const q = [[560, 720], [330, 700], [150, 560], d < 10.08 ? [190, 440] : [230, 330]].map(([x, y]) => body(x, y).slice(0, 2)), thin = d < 10.08 ? 1 : 0.55;
      P.line(q, [0, 44, 120, 80].map((v) => v * thin), B.INK); P.line(q, [0, 28, 96, 60].map((v) => v * thin), "#eeebf2"); P.line(q.map(([x, y]) => [x + 40, y - 34]), [0, 8, 20, 0], "#fff3b0"); P.line(q.map(([x, y]) => [x - 62, y + 24]), [0, 6, 14, 0], "#fff3b0");
    }
    if (still) B.glint(P, fx + 30, fy - 90, 120 * outBack(ramp(11.19, 11.27, t)), [2.8, 2.6, 1.8]);
  }, cam);
  rain(F, hold, 0.9, cam);
  return { bars: 0.08 + 0.06 * smooth(11.15, 11.27, t), bloom: 1 + 0.4 * u, sat: still ? 0.82 : 1.05, vig: still ? 0.7 : 0.45 };
}

// ---- the punch ---------------------------------------------------------------------------------------------------------------------
// one punch, left to right: the smear, the hit, the two answers driven into each other, then one sun he drives on to the wreck
const HIT = [1055, 420], MERGED = 11.79, TALL = 1010; // TALL: the hero's height in this close shot
const SHAKES = [[LAUNCH, 30, 0.13], [MERGED, 30, 0.2], [12.167, 22, 0.14], [BEAM, 22, 0.2], [CRACK, 40, 0.19], [BREAK, 20], [12.792, 24], [LAND, 16, 0.1], [13.5, 9, 0.1]];
// one of the two answers flattened against the knuckles
function squashed(P, x, y, r, kind, t, sx) { P.with((px, py) => [x + (px - x) * sx, y + (py - y) / sx ** 0.5], () => B.answer(P, { x, y, r, kind, t })); }
// half pink, half green, wound round each other into gold
function merging(P, x, y, r, turnBy, gold) {
  const at = (a, q) => [x + Math.cos(a) * q, y + Math.sin(a) * q];
  P.fill(ring(x, y, r * 2.2), { col: [1.8, 1.3, 0.5], a1: 0.25 + 0.3 * gold, add: 1, soft: r, wob: 0 });
  P.fill(Array.from({ length: 36 }, (_, i) => [...at(turnBy + (i / 36) * 6.283, r * (i % 2 ? 1.45 : 1.05)), i % 2]), { col: "#10122a", ink: B.INK, inkW: 5 });
  for (const [kind, a0] of [["a", 0], ["b", Math.PI]]) {
    P.fill(Array.from({ length: 18 }, (_, i) => [...at(turnBy + a0 + (i / 36) * 6.283, r * (i % 2 ? 1.36 : 1)), i % 2]).concat([[x, y, 1]]), { col: B.ANSWERS[kind].col, ink: B.INK, inkW: 4 });
    const arm = Array.from({ length: 9 }, (_, i) => at(turnBy * 1.6 + a0 + i * 0.42, r * 0.95 * (1 - i / 10)));
    P.line(arm, [r * 0.55, r * 0.3, 0], B.ANSWERS[kind].col); P.line(arm, [r * 0.18, r * 0.1, 0], "#ffffff");
  }
  P.fill(ring(x, y, r * (0.16 + 0.55 * gold), r * (0.16 + 0.55 * gold), 24), { col: [2.6, 2.1, 0.8], ink: B.INK, inkW: 4 });
}
// the row of keys [t, ...values] at t, eased from each to the next
function keyed(t, keys) {
  let i = keys.length - 1;
  while (i > 0 && t < keys[i][0]) i--;
  const a = keys[i], b = keys[i + 1];
  return b ? a.map((v, j) => mix(v, b[j], smooth(a[0], b[0], t))) : a;
}
// him from the birth of the sun to the full reach: it pushes him back, then the arm drives. t, x, mitt x, y, its size, lean, blow, sun
const DRIVE = [
  [LAUNCH, 290, 805, 440, 1.22, 0, 0.2, 130],
  [11.792, 300, 884, 436, 1.26, 0.035, 0.2, 140],
  [11.875, 312, 846, 446, 1.16, -0.01, 0.4, 178],
  [12.0, 318, 728, 478, 1.02, -0.09, 0.6, 208],
  [12.083, 316, 668, 494, 0.96, -0.12, 0.7, 222],
  [12.125, 320, 676, 492, 0.98, -0.115, 0.7, 232],
  [12.167, 420, 920, 420, 1.45, 0.06, 0.7, 262],
  [12.208, 458, 1040, 398, 1.7, 0.12, 0.7, 292],
  [12.292, 448, 978, 420, 1.52, 0.085, 0.8, 318],
  [12.375, 436, 948, 446, 1.46, 0.11, 0.9, 308],
  [12.458, 420, 922, 452, 1.34, 0.13, 1, 334],
];
// and the lens on it: t, x, y, zoom, roll
const LENS = [
  [LAUNCH, 652, 360, 1.1, 0.05],
  [11.792, 674, 362, 1.12, 0.055],
  [11.917, 668, 358, 0.97, 0.085],
  [12.083, 556, 350, 1.44, -0.005],
  [12.125, 558, 350, 1.46, -0.015],
  [12.208, 668, 362, 0.98, -0.11],
  [12.292, 704, 374, 1.12, -0.07],
  [12.375, 724, 384, 1.1, 0.02],
  [12.458, 706, 364, 0.92, 0.09],
];
const DRIVEN = [[11.625, -0.04, 0.02, 0], [11.875, 0.02, 0.035, 0], [12.0, -0.07, 0.05, -0.02], [12.167, 0.1, -0.02, 0.03], [12.375, 0.04, 0.02, 0], [12.458, 0.09, 0, 0.02]];
function driver(P, t, o) {
  const body = act(t, { x: 330, foot: 1055, top: 45, lag: 0.15, snap: 4, keys: DRIVEN });
  // the act moves the hand with the rest of him, so it is asked for where it has to land
  const before = (x, y) => { const [X, Y] = body(x, y); return [2 * x - X, 2 * y - Y]; };
  P.with(body, () => B.lunge(P, { x: o.x, y: 1055, h: TALL, t: twos(t), lean: o.lean, rim: "#ffe08a", expr: o.expr, blow: o.blow, fistAt: before(o.fx, o.fy), elbowAt: o.elbow, s: o.s / (TALL / 1776), stretch: o.stretch ?? 1 }));
}
const SHEET = [[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]];
// the two frames of first contact: the drawing alone on flat ground, in negative and then on gold
function contact(F, t, n) {
  const at = [1052, 436];
  F.cels((P) => P.fill(SHEET, { col: n ? "#ffbe1e" : "#0b0e26", wob: 0 }));
  speed(F, t, at, 1, n ? "#141d4c" : "#ffffff", 0.3);
  F.cels((P) => {
    spikes(P, at[0], at[1], 170, n ? 340 : 400, 14, n ? "#fffbe0" : "#ffffff", 0.2 + n * 0.2, 5 + n, { ink: B.INK, inkW: 10 });
    squashed(P, at[0] + 14, at[1] - 100, 108, "b", t, n ? 0.62 : 0.78); squashed(P, at[0] + 20, at[1] + 106, 108, "a", t, n ? 0.62 : 0.78);
    driver(P, t, { x: 290, fx: 805 + 14 * n, fy: 440, s: 1.22 + 0.06 * n, lean: 0, blow: 0.2, expr: "shout" });
  }, { x: 652, y: 360, zoom: 1.08 + 0.03 * n, roll: 0.05 });
  return { neg: n ? 0 : 1, bloom: n ? 0.5 : 0, vig: 0.15, knee: 1.1, grain: 0.02, bars: 0.09, zoomBlur: n ? 0.025 : 0, zoomAt: [0.8, 0.4] };
}
function punch(F, t) {
  const a = t - 11.58, f = Math.floor(t * 24 + 1e-6), burstA = t - MERGED;
  if (a < 0) { // cocked, up and the smear, the two answers flying in
    const smearing = a >= -0.084 && a < -0.001, rising = !smearing && t >= 11.41, cocked = t < 11.41;
    const cam = { x: 640, y: 360, zoom: 1.0, roll: 0.05 };
    sky(F, t, { ...cam, zoom: 1.2 }, { eye: HIT, a: "#8a30a0", aa: 0.45 });
    speed(F, t, HIT, 0.9, "#fff6d0", 0.4);
    F.cels((P) => {
      const close = inCubic(ramp(11.3, 11.58, t));
      B.answer(P, { x: mix(1180, HIT[0] - 20, close), y: mix(530, HIT[1] + 56, close), r: 96, kind: "a", t: twos(t, 24) });
      B.answer(P, { x: mix(940, HIT[0] + 10, close), y: mix(190, HIT[1] - 56, close), r: 96, kind: "b", t: twos(t, 24) });
      // where the mitt and its elbow are in each drawing before the blow
      const fx = smearing ? (a < -0.05 ? 720 : 790) : rising ? 660 : mix(600, 578, ramp(11.3, 11.4, t));
      const fy = smearing ? 455 : rising ? 205 : mix(380, 362, ramp(11.3, 11.4, t));
      const body = act(t, { x: 330, foot: 1055, top: 45, lag: 0.15, snap: 4, keys: [[11.3, -0.04, 0.02, 0], [11.4, -0.08, 0.04, -0.02], [11.53, 0.08, -0.01, 0.03], [11.72, 0.02, 0.035, 0], [12.0, 0.07, 0, 0.02]] });
      const before = (x, y) => { const [X, Y] = body(x, y); return [2 * x - X, 2 * y - Y]; };
      if (smearing) { const q = [[590, 190], [700, 118], [800, 210], [fx - 20, fy - 40]]; P.line(q, [0, 40, 100, 130], B.INK); P.line(q, [0, 24, 76, 104], "#ffcf12"); P.line(q.map(([x, y]) => [x + 16, y - 44]), [0, 10, 22, 8], "#fff6d0"); }
      P.with(body, () => B.lunge(P, { x: cocked ? 262 : rising ? 278 : 290, y: 1055, h: TALL, t: twos(t), lean: cocked ? -0.1 : rising ? -0.04 : 0, rim: "#ffe08a", expr: cocked || rising ? "fierce" : "shout", blow: 0, fistAt: before(fx, fy), elbowAt: cocked ? [540, 590] : rising ? [540, 420] : undefined, s: (cocked || rising ? 0.92 : 1.1) / (TALL / 1776), stretch: smearing ? 1.8 : 1 }));
    }, cam);
    return { bars: 0.09, bloom: 1.15, zoomBlur: 0.03, zoomAt: [HIT[0] / 1280, 1 - HIT[1] / 720] };
  }
  F.jolt = shake(t, SHAKES);
  const n = f - Math.round(LAUNCH * 24);
  if (n < 2) return contact(F, t, n);

  const v = twos(t, 24), strain = v >= 11.958 && v < 12.15, jit = (k) => (strain ? (hash(f + k) - 0.5) * 16 : 0);
  const [, x, mx, my, s, lean, blow, r] = keyed(v, DRIVE), [, cx, cy, zoom, roll] = keyed(v, LENS);
  const fx = mx + jit(1), fy = my + jit(2);
  // the sun rides on the knuckles
  const sun = burstA < 0 ? [HIT[0] + 10, HIT[1] + 8] : [Math.min(1160, fx + 108 * s + 24), fy - 22];
  const cam = { x: cx, y: cy, zoom, roll };
  sky(F, t, { ...cam, zoom: 1.2 }, { eye: sun, a: "#ffb020", aa: 0.9 });
  if (burstA >= 0) spiral(F, t, sun, burstA * 0.95 + 0.14, cam, 0.8);
  speed(F, t, sun, strain ? 1 : burstA < 0.08 ? 0.5 : 0.75, "#fff6d0", strain ? 0.5 : 0.4);
  F.cels((P) => {
    // the orbs are behind the knuckles that drive them
    if (burstA < 0) {
      if (n === 2) { squashed(P, sun[0] + 16, sun[1] - 74, 112, "b", t, 0.66); squashed(P, sun[0] - 6, sun[1] + 70, 108, "a", t, 0.66); }
      else merging(P, sun[0], sun[1], n === 3 ? 138 : 152, -0.6 + (n - 3) * 1.5, n === 3 ? 0 : 0.6);
    } else {
      const m = outCubic(ramp(0, 0.3, burstA));
      for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) { const an = i * 3.14159 + j * 0.34 + burstA * 9, rr = 130 + 170 * m + j * 9; if (m < 0.9) P.fill(ring(sun[0] + Math.cos(an) * rr, sun[1] + Math.sin(an) * rr * 0.8, 40 * (1 - j / 9) * (1 - m)), { col: B.ANSWERS[i ? "b" : "a"].col, ink: B.INK, inkW: 3 }); }
      burst(P, burstA, sun[0], sun[1], 34, 640, PINK, 21); burst(P, burstA, sun[0], sun[1], 34, 640, LIME, 77);
      B.answer(P, { x: sun[0], y: sun[1], r: r * (1 + 0.16 * (1 - ramp(0.02, 0.2, burstA))), kind: "sun", t: t * 0.7 });
    }
    // the shock of the blow, and of the drive, out to the edges: behind him, never across his face
    const w = ramp(0, 0.34, t - MERGED), w2 = ramp(12.167, 12.45, t);
    if (burstA >= 0 && w < 1) shock(P, sun[0], sun[1], 260 + 1000 * outCubic(w), 17 * (1 - w) + 3, "#fff6d0", 9);
    if (w2 > 0 && w2 < 1) shock(P, fx, fy, 300 + 950 * outCubic(w2), 20 * (1 - w2) + 3, "#ffffff", 13);
    // the drive: what the mitt leaves behind it
    if (v >= 12.167 - 1e-6 && v < 12.25) for (let i = 0; i < 9; i++) { const o = (i - 4) * 30 * s, L = 300 + 260 * hash(i + f); P.line([[fx - 120 - L, fy + o * 1.1 + 70], [fx - 60, fy + o * 0.7]], [0, 10 + 14 * hash(i)], i % 3 ? "#fff6d0" : B.INK); }
    driver(P, t, { x, fx, fy, s, lean, blow, expr: strain ? "fierce" : "shout", stretch: v >= 12.167 - 1e-6 && v < 12.2 ? 1.45 : 1 });
    // the sun pushes back: light splits against the knuckles
    if (strain) { const kx = fx + 118 * s, ky = fy - 10; spikes(P, kx, ky, 18, 150, 9, [2.8, 2.7, 2.1], f * 1.7, f, { ink: B.INK, inkW: 6 }); sparks(P, kx, ky, t * 2, 16, 260, [2.6, 2.3, 1.2], 7); }
    if (burstA >= 0) sparks(P, sun[0], sun[1], burstA, 24, 330, [2.6, 2.3, 1.2], 40);
  }, cam);
  const kick = t >= 12.167 ? Math.exp(-(t - 12.167) * 11) : 0;
  return { bars: 0.09, bloom: 0.8, knee: 0.9, zoomBlur: 0.006 + 0.028 * (burstA > 0 ? Math.exp(-burstA * 11) : 0) + 0.012 * kick, zoomAt: [sun[0] / 1280, 1 - sun[1] / 720] };
}

// ---- behind him now: the blow into the wreck, the sky torn open, and morning -------------------------------------------------------
// paint only inside a box of the sheet
function within(F, [x0, y0, x1, y1], draw) {
  const { gl } = F.g, k = F.paint.w / 1280, X = Math.max(0, Math.floor(x0 * k)), Y = Math.max(0, Math.floor((720 - y1) * k));
  gl.enable(gl.SCISSOR_TEST); gl.scissor(X, Y, Math.max(0, Math.ceil(x1 * k) - X), Math.max(0, Math.ceil((720 - y0) * k) - Y));
  draw();
  gl.disable(gl.SCISSOR_TEST);
}
// a point of the wreck's own sheet, on this sheet
const onWreck = (W, [px, py]) => { const c = Math.cos(W.roll) * W.zoom, s = Math.sin(W.roll) * W.zoom; return [640 + W.sx + c * (px - W.x) - s * (py - W.y), 360 + W.sy + s * (px - W.x) + c * (py - W.y)]; };
// the two heads before the light reaches them
const braced = (t, side) => { const v = twos(t, 24); return { jaw: held(v, [[BEAM, 0.9], [12.542, 1.15], [12.583, 1.25]]), rot: side * held(v, [[BEAM, 0.08], [12.542, 0.18]]), dy: held(v, [[BEAM, -24], [12.542, -52]]), dx: side * 22, glow: 2.2 }; };
// struck one after the other, then sagging apart
function beaten(t, side) {
  const k = twos(t, 24) - (side < 0 ? BREAK : 12.792); // time since the light reached this one
  return {
    dx: side * (held(k, [[-9, -8], [0, 66], [0.042, 96], [0.125, 70], [0.208, 80]]) + 60 * ramp(0.2, 0.9, k)),
    dy: held(k, [[-9, -30], [0, -44], [0.042, -70], [0.125, -36], [0.208, -24]]) + 110 * smooth(0.18, 0.9, k),
    rot: side * (held(k, [[-9, -0.06], [0, 0.24], [0.042, 0.38], [0.125, 0.26]]) + 0.14 * smooth(0.1, 0.6, k)),
    jaw: held(k, [[-9, 1.1], [0, 1.3], [0.125, 0.95], [0.25, 0.7]]), glow: k < 0 ? 2.2 : 0, dead: k >= 0.083,
    hole: 92 * outBack(ramp(0, 0.12, k)), hot: k < 0 ? 0 : 1 - ramp(0.05, 0.6, k),
  };
}
// plate and timber torn off a head and flung at the lens, growing as it comes
function plates(P, age, x, y, col, seed, dir) {
  if (age < 0 || age > 0.55) return;
  for (let i = 0; i < 8; i++) {
    const h = (n) => hash(i * 7 + seed + n), an = -2.9 + 2.7 * h(1), v = 420 + 700 * h(2), th = h(3) * 6 + age * (h(4) - 0.5) * 14, r = (10 + 24 * h(5) ** 2) * (1 + age * 4.5);
    const X = x + Math.cos(an) * v * age * 1.5 + 260 * dir * age, Y = y + Math.sin(an) * v * age * 1.1 + 700 * age * age;
    const q = [[-1, -0.6], [0.5, -0.8], [1.1, 0.1], [0.3, 0.75], [-0.7, 0.5]].map(([a, b]) => [X + r * (a * Math.cos(th) - b * Math.sin(th)), Y + r * (a * Math.sin(th) + b * Math.cos(th)), 1]);
    P.fill(q, { col, ink: B.INK, inkW: 5, rim: "#ffd45a", rimW: 11, rimDir: [-0.7, -0.6] });
  }
}
// the harbour as it stands at t, the wreck in it and the water in front of the wreck. The sky tears from over the wreck, faster and
// faster, and the morning runs out under it. Returns where the wreck is on the sheet
function world(F, t, view, sun) {
  const after = Math.max(0, t - BREAK), hit = t >= CRACK;
  const hole = t < TEAR ? 0 : Math.min(700, 2.6 * Math.expm1(7.2 * (t - TEAR)));
  const air = { t, a: [hit ? 4 + 62 * (1 - Math.exp(-after * 2.6)) + 9 * after : 0, hole, smooth(TEAR + 0.08, 13.3, t), 5 + 1.15 * hole], c: [0, 8, -72, hit ? 0 : 1], beam: -0.6 + 2.6 * (t - 11.3), sun };
  sea(F, view, air);
  const sink = smooth(12.875, 13.3, t), W = stand(F, view, WRECK, { ax: 640, foot: 640, px: 900, m: 39 });
  if (W.z > 6 && sink < 1) {
    F.cels((P) => B.wreck(P, { t: twos(t), y: 360 + 520 * sink, glow: hit ? 0 : 1.7, dead: t >= 12.792, split: hit ? 1.4 * outCubic(ramp(12.75, 13.2, t)) : 0, a: hit ? beaten(t, -1) : braced(t, -1), b: hit ? beaten(t, 1) : braced(t, 1) }), W);
    // only the water and stone in front of it: traced again inside its own box
    within(F, [W.sx + 640 - 760 * W.zoom, W.sy + 360 - 760 * W.zoom, W.sx + 640 + 760 * W.zoom, 720], () => sea(F, view, air, W.z));
  }
  return W;
}
// the two frames of the blow into the wreck: its two faces and the crack of light in them, black and white and then gold on navy
function struck(F, t, m) {
  const at = [862, 318];
  F.cels((P) => P.fill(SHEET, { col: m ? "#101640" : "#10122c", wob: 0 }));
  speed(F, t, at, 1, m ? "#ffd21f" : "#ffffff", 0.36);
  F.cels((P) => {
    if (m) { spikes(P, at[0], at[1], 250, 500, 18, "#ff8a10", 0.1, 7); spikes(P, at[0], at[1], 190, 380, 16, "#ffd21f", 0.4, 11, { ink: B.INK, inkW: 8 }); }
    hulk(P, at[0], at[1] + 70, 1.12 + 0.04 * m, m ? "#0b0e26" : "#ffffff", { maw: m ? "#fff3b0" : "#10122c" });
    spikes(P, at[0], at[1], 62, 270, 8, m ? [2.6, 2.4, 1.8] : "#10122c", 0.39, 2, m ? { ink: B.INK, inkW: 5 } : {});
    B.lunge(P, { x: 214, y: 900, h: 720, t: twos(t), lean: 0.1, rim: "#ffe08a", expr: "shout", blow: 1, fistAt: [574, 424], s: 2.3, glow: 1.6 });
  }, { x: 640, y: 360, zoom: 1 + 0.035 * m, roll: -0.04 });
  return { neg: m ? 0 : 1, bloom: m ? 0.6 : 0, vig: 0.2, knee: 1.05, grain: 0.02, bars: 0.085, zoomBlur: m ? 0.012 : 0, zoomAt: [at[0] / 1280, 1 - at[1] / 720] };
}
// the beam down the harbour into the wreck; the sky torn over it; he is flung back through the morning onto the pier, and the mitt
// goes up to the sun
function morning(F, t) {
  F.jolt = shake(t, SHAKES);
  const f = Math.floor(t * 24 + 1e-6), m = f - Math.round(CRACK * 24);
  if (m === 0 || m === 1) return struck(F, t, m);
  const view = rig(t), v = twos(t, 24), d = twos(t), core = at(view, CORE), c = [core.x, core.y];
  const rise = smooth(12.875, 13.5, t), sun = [mix(c[0], 912, rise), mix(c[1] - 30, 112, rise)];
  const W = world(F, t, view, sun);
  F.cels((P) => {
    for (const [k, side, seed] of [["a", -1, 3], ["b", 1, 60]]) {
      const age = v - (side < 0 ? BREAK : 12.792);
      if (age < 0 || age > 0.55) continue;
      const mouth = onWreck(W, B.mouthOf(k, beaten(t, side)));
      burst(P, age, mouth[0], mouth[1], 30, 520, side < 0 ? PINK : LIME, seed + 9);
      spikes(P, mouth[0], mouth[1], 24 * (1 - ramp(0, 0.2, age)), 130 * (1 - ramp(0, 0.2, age)), 8, [3, 2.8, 2.2], age * 4, seed);
      plates(P, age, mouth[0], mouth[1], side < 0 ? "#3a3e6e" : "#4a3050", seed, side);
    }
    debris(P, view, t);
    if (rise > 0) { B.answer(P, { x: sun[0], y: sun[1], r: mix(54, 40, rise), kind: "sun", t: t * 0.8 }); sparks(P, sun[0], sun[1], t * 0.5, 22, 330, [2.4, 2.1, 1.0], 80); }
  });
  // him
  const push = held(v, [[BEAM, 0], [12.708, -40], [12.792, -22], [12.833, 6], [12.875, -10]]);
  const from = [488 + push * 0.6, 474 - push * 0.3];
  const down = v >= LAND - 1e-6, air = v >= AIR - 1e-6 && !down, k = ramp(AIR, LAND, v), settle = outCubic(ramp(LAND, 14.0, t));
  const cam = { x: 640 - 14 * settle, y: 360 + 4 * settle, zoom: 1 + 0.05 * settle };
  if (v < AIR - 1e-6) {
    const fade = 1 - smooth(12.83, 12.93, t), thin = fade < 0.45 ? 0 : fade;
    F.cels((P) => {
      if (thin > 0) {
        const k0 = ramp(BEAM - 0.04, 12.6, t);
        lance(P, from, c, 180 * thin, 62 * thin, t, k0);
        if (v < CRACK) B.answer(P, { x: mix(from[0], c[0], k0), y: mix(from[1], c[1], k0), r: mix(110, 66, k0), kind: "sun", t: t * 3 });
        else { spikes(P, c[0], c[1], 34 * thin, 130 * thin, 11, "#ffd21f", t * 3, f, { ink: B.INK, inkW: 5 }); spikes(P, c[0], c[1], 18 * thin, 66 * thin, 9, [2.6, 2.4, 1.7], -t * 4, f + 3); }
      }
      // the shock of it, a ring out to the edges
      const w = ramp(BREAK, 12.96, t);
      if (w > 0 && w < 1) shock(P, c[0], c[1], 300 + 950 * outCubic(w), 14 * (1 - w) + 3, "#fff6d0", 11);
    });
    // close to us: the recoil throws him back, he drives into it again
    F.cels((P) => P.with(act(t, { x: 270, foot: 690, top: 200, snap: 4, keys: [[BEAM, 0.08, 0.02, 0], [12.708, -0.08, 0.05, -0.02], [12.833, 0.06, 0.02, 0.03]] }), () =>
      B.lunge(P, { x: 270 + push, y: 690, h: 500, t: twos(t), lean: push * 0.0022 + 0.02, rim: "#fff3b0", expr: "shout", blow: 0.8, fistAt: [from[0] - 16, from[1]], s: 2.7, glow: 1.6 })));
    if (thin > 0) F.cels((P) => spikes(P, from[0] + 52, from[1], 12, 70 * thin, 9, [2.6, 2.4, 1.6], t * 7, f));
  } else {
    F.cels((P) => {
      pier(P, { x: 508, y: 652 + 360 * (1 - outCubic(ramp(12.96, LAND, t))) });
      if (down) { P.fill(ring(508, 654, 206 + 70 * (1 - ramp(LAND, 13.5, t)), 18, 24), { col: "#3a1030", a1: 0.6, soft: 8, wob: 0 }); burst(P, t - LAND, 508, 648, 26, 460, "#fff3b0", 8); }
      // one throw: he lands with the near mitt cocked out low, gathers, then it goes up past the mark and settles
      const up = held(v, [[AIR, 0.62], [LAND, 0.36], [13.333, 0], [13.458, 0.38], [13.5, 1.48], [13.583, 1.2], [13.667, 1.3], [13.75, 1.24]]);
      // from where he stood to fire, up and over, back and down
      const x = down ? 508 : mix(268, 508, k), y = down ? 652 : mix(700, 652, k) - 60 * Math.sin(Math.PI * k), h = down ? 548 : mix(505, 548, k);
      const draw = () => B.figure(P, { t: d, x, y, h, pose: "up", up, expr: held(d, [[AIR, "shout"], [LAND, "fierce"], [13.5, "cheer"], [13.917, "warm"]]), yaw: held(d, [[AIR, 0.28], [LAND, 0.02], [13.5, -0.12], [13.833, -0.02]]), pitch: held(d, [[AIR, 0.1], [LAND, 0.24], [13.5, -0.18], [13.833, -0.08]]), wind: air ? 1.6 : 2.2, flare: air ? 0.2 : 1.1, blow: air ? 1 : 0.15, glow: 1.6, rim: "#fff3b0", halo: "#fff3b0", legs: true });
      if (air) { // a leap, not a tumble: long on the way up, tucked at the top, long again into the landing; its path drawn behind him
        const tip = -0.24 * Math.cos(k * 2.2), cs = Math.cos(tip), sn = Math.sin(tip), mid = y - h * 0.5;
        const was = (u, off) => [mix(268, 508, u) + off, mix(700, 652, u) - 60 * Math.sin(Math.PI * u) - h * 0.42 + off * 0.5];
        if (k > 0.1) for (const [off, w] of [[-120, 16], [-40, 26], [50, 12]]) P.line([was(Math.max(0, k - 0.45), off), was(k - 0.2, off), was(k, off)], [0, w * (1 - k), 0], "#fff6d0", { wob: 1 });
        P.with(act(t, { x, foot: y, top: y - h, snap: 4, body: 0.5, keys: [[AIR, 0.08, -0.13, 0.03], [13.083, -0.02, 0.1, 0], [13.208, -0.05, -0.12, -0.02]] }), () =>
          P.with((px, py) => [x + (px - x) * cs - (py - mid) * sn, mid + (px - x) * sn + (py - mid) * cs], draw));
      // body: the raised mitt stays one drawing, not a far part that lags behind the arm
      } else P.with(act(t, { x, foot: y + 6, top: y - h, snap: 3.5, body: 0.5, keys: [[LAND, 0.05, 0.19, 0.03], [13.25, -0.02, 0.06, 0], [13.375, 0.1, 0.24, 0.05], [13.5, -0.1, -0.13, -0.04], [13.667, -0.01, 0.05, 0], [13.833, -0.025, -0.01, -0.01]] }), draw);
      // the top of the throw
      const g = outBack(ramp(13.5, 13.625, t)) * (1 - 0.6 * ramp(13.75, 13.958, t));
      if (t >= 13.5) {
        star(P, 734, 92, 96 * g);
        // the path the mitt took, beside the arm
        if (t < 13.6) for (const [dx, w] of [[0, 11], [34, 7]]) P.line([[742 + dx, 380], [778 + dx, 290], [766 + dx, 196]], [0, w, 0], "#ffffff");
      }
    }, cam);
  }
  const day = smooth(TEAR + 0.08, 13.3, t);
  return { bars: mix(0.085, 0.045, day), bloom: 0.9, vig: 0.4 - 0.14 * day, knee: mix(0.8, 0.95, day), zoomBlur: (t < BREAK ? 0.006 : 0.028 * Math.exp(-(t - BREAK) * 9)) + (air ? 0.012 * (1 - k) : 0), zoomAt: [c[0] / 1280, 1 - c[1] / 720] };
}

// the raised fist against the column of sun
function fistUp(F, t) {
  const d = twos(t), up = outBack(ramp(14.0, 14.4, d)), u = ramp(14.0, 15.45, t), cam = { x: 640, y: mix(392, 350, outCubic(u)), zoom: mix(1.14, 1.0, outCubic(u)), roll: -0.06 };
  // one pump of the fist, down hard and back
  const pump = held(d, [[14.0, 0], [14.5, -0.12], [14.58, 0.7], [14.66, 1], [14.83, 0.4], [14.91, -0.1], [15.0, 0], [15.16, 0.55], [15.25, 0]]);
  sky(F, t * 2.5, { ...cam, zoom: 1.05, roll: 0 }, { open: 0.6 + 0.36 * outCubic(u), eye: [900, 90] });
  F.cels((P) => {
    city(P, { t: d, day: 0.35, y: 640 });
    for (let i = 0; i < 9; i++) B.beam(P, 904, 40, i * 0.698 + t * 0.3, { len: 1200, spread: 0.075, k: 0.45 });
    P.with(act(t, { x: 600, foot: 900, top: 90, body: 0.16, snap: 3.5, keys: [[14.0, 0, 0.1, 0], [14.2, -0.06, -0.05, -0.03], [14.55, 0.06, 0.07, 0.03], [14.86, -0.07, -0.05, -0.02], [15.14, 0.03, 0.03, 0.01]] }), () => B.raise(P, { d, drop: 110 * (1 - up), pump }));
    B.glint(P, 1010, 170 + 70 * pump, 80 * outBack(ramp(14.35, 14.52, t)) * (1 - ramp(14.55, 14.9, t)), [2.8, 2.6, 1.8]);
    B.glint(P, 928, 280, 120 * outBack(ramp(14.72, 14.84, t)) * (1 - ramp(14.9, 15.2, t)), [2.8, 2.6, 1.8]);
    sparks(P, 900, 140, t * 0.6, 30, 420, [2.4, 2.1, 1.0], 120);
  }, cam);
  return { bloom: 1.15, vig: 0.35, bars: 0.04 };
}

// daylight on the island: he grins, turns to light, and the light folds down into the pup
function home(F, t) {
  const a = t - 15.45, s = smooth(0.85, 1.6, a), cam = { x: mix(PUP[0], 640, s), y: mix(505, 360, s), zoom: mix(1.9, 1, s) };
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  const k = smooth(0.66, 1.2, twos(t, 24) - 15.45), d = twos(t), clean = t >= 17.2 - 1e-6;
  if (!clean) F.cels((P) => {
    if (a < 0.66) {
      for (let i = 0; i < 7; i++) B.beam(P, PUP[0], 520, -1.5708 + (i - 3) * 0.34, { len: 420, spread: 0.08, k: 0.5 * (1 - ramp(0, 0.6, a)) });
      shadow(P, PUP[0], SOLE, 138);
      // one laugh from the belly, and a last nod
      P.with(act(t, { x: PUP[0], foot: SOLE, top: SOLE - 290, snap: 4, keys: [[15.45, 0, 0.05, 0], [15.58, -0.05, -0.04, -0.02], [15.79, 0.02, 0.07, 0.02], [15.96, -0.01, 0, 0]] }), () => {
        skirt(P, PUP[0], SOLE, 290);
        B.figure(P, { t: d, x: PUP[0], y: SOLE, h: 290, pose: "hips", expr: a < 0.22 ? "cheer" : "calm", open: a < 0.22 ? 1 : 0.05, pitch: held(d, [[15.45, 0], [15.58, -0.1], [15.83, 0.14]]), grin: 1, wind: 1.1 - 0.6 * a, flare: 1.2 - 0.5 * a, glow: 0.9 - 0.6 * ramp(0.3, 0.66, a), rim: "#fff3b0" });
      });
      sparks(P, PUP[0], 470, a * 0.6, 14, 170, [2.4, 2.1, 1.0], 200);
    } else if (a < 1.5) {
      shadow(P, PUP[0], SOLE, 138, 1 - k);
      // the same drawings backwards, down to the pup
      P.fill(ring(PUP[0], mix(510, PUP[1], k), mix(190, 70, k)), { col: [1.5, 1.15, 0.35], a1: 0.7, add: 0.7, soft: 60, wob: 0 });
      if (k < 1) B.morph(P, { pup: FACE, x: PUP[0], y: SOLE, h: 290, u: 1 - k, col: [2.2, 2.0, 1.3], rim: "#ffcf12", rimW: 8, solid: true });
      // the core of the light closes over the pup, then thins away off it
      const core = smooth(0.4, 0.9, k), off = 1 - smooth(1.22, 1.5, a), R = mix(70, 52, ramp(1.0, 1.5, a));
      if (core > 0) P.fill(ring(PUP[0], PUP[1] - 14, R, R * 1.05, 28), { col: [2.2, 2.0, 1.35], a1: core * off, soft: 14 + 24 * (1 - off), wob: 0 });
    }
    if (a >= 1.2) P.fill(ring(PUP[0], PUP[1], 70 + 90 * ramp(1.2, 1.55, a)), { col: [1.8, 1.5, 0.7], a1: 1 - smooth(1.2, 1.5, a), add: 0.5, soft: 44, wob: 0 });
    if (a > 0.66 && a < 1.7) { burst(P, a - 1.18, PUP[0], PUP[1], 22, 190, "#fff3b0", 31); sparks(P, PUP[0], PUP[1] - 20, a, 16, 110, [2.6, 2.3, 1.1], 300); }
  }, cam);
  const fx = 1 - smooth(0.9, 1.65, a);
  return { bloom: 0.9 * fx, vig: 0.2 * fx, grain: 0.03 * fx, fringe: 0.01 * fx, sat: 1, knee: mix(1.05, 0.8, fx) };
}

const SHOTS = [[0, turning], [3.0, harbour], [4.6, faces], [5.8, lantern], [6.65, found], [7.6, eyes], [8.35, declare], [9.8, windup], [11.3, punch], [BEAM, morning], [14.0, fistUp], [15.45, home]];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.4 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}

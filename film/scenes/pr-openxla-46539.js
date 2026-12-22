// Beacon and the two-faced wreck. The pup lights up and stands as the lighthouse hero; one wreck throws two different answers
// over the harbour; one punch drives them into one, the storm opens into a column of sun, and the pup is back on its spot.
import * as B from "../cast/beacon.js";
import { back } from "../cast/beacon-back.js";
import { city, roof, shallows } from "../cast/beacon-city.js";
import { ring } from "../cast/beacon-head.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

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

// one punch, left to right: the smear, the hit, the two answers driven into each other, then one sun
const HIT = [1055, 420], MERGED = 11.79, TALL = 1010; // TALL: the hero's height in this close shot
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
function punch(F, t) {
  const a = t - 11.58, after = Math.max(0, a), f = Math.floor(t * 24 + 1e-6), d = f / 24 - 11.58, burstA = t - MERGED;
  // after the two become one he keeps driving: the fist goes on through, the sun swells, the hat is blown back
  const drive = smooth(0.24, 0.9, after);
  const cam = { x: 640 + 24 * outCubic(after), y: 360, zoom: a < 0 ? 1.0 : 1.1 - 0.06 * outCubic(after * 1.5), roll: 0.05 };
  sky(F, t, { ...cam, zoom: 1.2 }, { eye: HIT, a: a < 0 ? "#8a30a0" : "#ffb020", aa: a < 0 ? 0.45 : 0.9 });
  if (burstA >= 0) spiral(F, t, HIT, burstA * 0.95 + 0.08, cam);
  speed(F, t, HIT, a < 0 ? 0.9 : 0.6 * (1 - ramp(0.3, 0.8, a)) + 0.4 * drive, "#fff6d0", 0.4);
  F.cels((P) => {
    const smearing = a >= -0.084 && a < -0.001, rising = !smearing && a < 0 && t >= 11.41, cocked = a < 0 && t < 11.41;
    if (a < 0) {
      const close = inCubic(ramp(11.3, 11.58, t));
      B.answer(P, { x: mix(1180, HIT[0] - 20, close), y: mix(530, HIT[1] + 56, close), r: 96, kind: "a", t: twos(t, 24) });
      B.answer(P, { x: mix(940, HIT[0] + 10, close), y: mix(190, HIT[1] - 56, close), r: 96, kind: "b", t: twos(t, 24) });
    }
    // the orbs are behind the knuckles that drive them
    if (a >= 0 && burstA < 0) {
      const step = f - Math.floor(11.58 * 24 + 1e-6), [x, y] = HIT;
      if (step <= 0) { squashed(P, x + 8, y - 72, 106, "b", t, 0.78); squashed(P, x + 14, y + 88, 106, "a", t, 0.78); }
      else if (step === 1) { squashed(P, x + 12, y - 28, 112, "b", t, 0.66); squashed(P, x + 8, y + 44, 112, "a", t, 0.66); }
      else merging(P, x + 14, y + 8, step === 2 ? 138 : 150, -0.6 + (step - 2) * 1.5, step === 2 ? 0 : 0.6);
    }
    if (burstA >= 0) {
      const m = outCubic(ramp(0, 0.3, burstA));
      for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) { const an = i * 3.14159 + j * 0.34 + burstA * 9, rr = 130 + 170 * m + j * 9; if (m < 0.9) P.fill(ring(HIT[0] + Math.cos(an) * rr, HIT[1] + Math.sin(an) * rr * 0.8, 40 * (1 - j / 9) * (1 - m)), { col: B.ANSWERS[i ? "b" : "a"].col, ink: B.INK, inkW: 3 }); }
      burst(P, burstA, HIT[0], HIT[1], 34, 640, PINK, 21); burst(P, burstA, HIT[0], HIT[1], 34, 640, LIME, 77);
      B.answer(P, { x: HIT[0] + 20, y: HIT[1], r: 130 + 46 * outBack(ramp(0, 0.3, twos(t, 24) - MERGED)) + 300 * inCubic(ramp(0.25, 0.92, d)), kind: "sun", t: t * 0.7 });
    }
    // where the mitt and its elbow are in each drawing before the blow
    const fx = a < 0 ? (smearing ? (a < -0.05 ? 720 : 790) : rising ? 660 : mix(600, 578, ramp(11.3, 11.4, t))) : 850 - 45 * Math.exp(-a * 14) + 300 * drive;
    const fy = a < 0 ? (smearing ? 455 : rising ? 205 : mix(380, 362, ramp(11.3, 11.4, t))) : 440 - 10 * drive;
    const body = act(t, { x: 330, foot: 1055, top: 45, lag: 0.15, snap: 4, keys: [[11.3, -0.04, 0.02, 0], [11.4, -0.08, 0.04, -0.02], [11.53, 0.08, -0.01, 0.03], [11.72, 0.02, 0.035, 0], [12.0, 0.07, 0, 0.02]] });
    // the act moves the hand with the rest of him, so it is asked for where it has to land
    const before = (x, y) => { const [X, Y] = body(x, y); return [2 * x - X, 2 * y - Y]; };
    if (smearing) { const q = [[590, 190], [700, 118], [800, 210], [fx - 20, fy - 40]]; P.line(q, [0, 40, 100, 130], B.INK); P.line(q, [0, 24, 76, 104], "#ffcf12"); P.line(q.map(([x, y]) => [x + 16, y - 44]), [0, 10, 22, 8], "#fff6d0"); }
    P.with(body, () => B.lunge(P, { x: (cocked ? 262 : rising ? 278 : 290) + 90 * drive, y: 1055, h: TALL, t: twos(t), lean: (cocked ? -0.1 : rising ? -0.04 : 0) + 0.05 * drive, rim: "#ffe08a", expr: cocked || rising ? "fierce" : "shout", blow: smooth(0.2, 0.55, twos(t) - 11.58), fistAt: before(fx, fy), elbowAt: cocked ? [540, 590] : rising ? [540, 420] : undefined, s: (cocked || rising ? 0.92 : smearing || a < 0 ? 1.1 : 1.22) / (TALL / 1776), stretch: smearing ? 1.8 : 1 }));
    if (burstA >= 0) sparks(P, HIT[0], HIT[1], burstA, 26, 330, [2.6, 2.3, 1.2], 40);
    // the shock of the blow, a ring out to the edges
    const w = ramp(0, 0.42, d);
    if (d >= 0 && w < 1) { const R = 130 + 1300 * outCubic(w), q = ring(HIT[0], HIT[1], R, R * 0.86, 40); P.line([...q, q[0]], [1, 1].map(() => 46 * (1 - w) + 6), B.INK); P.line([...q, q[0]], [1, 1].map(() => 28 * (1 - w) + 2), "#fff6d0"); }
  }, cam);
  // two frames of negative on contact, one of white as the sun comes out of the two
  const neg = f === 278 || f === 279 ? 1 : 0;
  return { neg, flash: t >= MERGED + 0.035 && t < MERGED + 0.077 ? 0.75 : 0, flashC: [1, 0.96, 0.8], bars: 0.09, bloom: a >= 0 && burstA < 0 ? 0.75 : 1.15, zoomBlur: a < 0 ? 0.03 : burstA > 0 ? 0.14 * Math.exp(-burstA * 8) : 0.012, zoomAt: [HIT[0] / 1280, 1 - HIT[1] / 720] };
}

// wide: the blow goes out over the whole harbour, the wreck comes apart and the sky opens
const EYE = [920, 250];
const STRUCK = { ...WIDE, x: WIDE.x + 195 }; // stood clear of the hero's face and fist
function opened(F, t) {
  const a = t - 12.5;
  return a < 0.667 ? torn(F, t, a) : cleared(F, t, a);
}

// close on the wreck: the one light comes in from his side and goes through both heads, one after the other
function torn(F, t, a) {
  const v = twos(t, 24) - 12.5, W = { x: 850, y: 352, k: 0.76 }, u = ramp(0.08, 0.667, a);
  const cam = { x: mix(515, 550, u), y: 352, zoom: mix(0.99, 0.93, outCubic(u)), roll: 0.05 };
  sky(F, t, { ...cam, zoom: 1 }, { open: 0.55 * smooth(0.33, 0.8, a), eye: [700, 300], a: "#ffb020", aa: 0.6 });
  const nose = mix(250, 1500, ramp(0.083, 0.42, a)), Y = 334;
  const head = (side, hit) => {
    const k = v - hit; // time since the light reached this one
    return {
      dx: held(k, [[-9, -side * 10], [0, 62], [0.08, 90], [0.17, 66], [0.25, 78]]) + side * 46 * smooth(0.1, 0.35, k) + side * 60 * ramp(0.25, 0.6, k) + (k > 0 ? (hash(Math.floor(t * 24) + side) - 0.5) * 14 : 0),
      dy: held(k, [[-9, 0], [0, -34], [0.08, -54], [0.17, -30], [0.25, -20]]) + 60 * smooth(0.18, 0.45, k) + 80 * inCubic(ramp(0.2, 0.55, k)),
      rot: held(k, [[-9, -side * 0.08], [0, 0.2], [0.08, 0.34], [0.17, 0.22], [0.25, 0.27]]) * (side < 0 ? 1 : 0.9) + side * 0.12 * smooth(0.1, 0.35, k),
      jaw: held(k, [[-9, 0.55], [0, 1.25], [0.17, 0.9], [0.29, 0.6]]),
      s: held(k, [[-9, 1], [0, 1.08], [0.08, 0.97], [0.17, 1]]),
      glow: k < 0 ? 1.6 : 2.6, dead: k >= 0.14,
      hole: 92 * outBack(ramp(0, 0.14, k)), hot: k < 0 ? 0 : 1 - ramp(0.04, 0.22, k),
      act: act(t, { x: side < 0 ? 410 : 868, foot: 800, top: 60, snap: 4, keys: [[12.5, -0.03, 0, 0], [12.5 + hit, 0.11, -0.03, 0.03], [12.62 + hit, 0.04, 0.05, 0]] }),
    };
  };
  const heads = { a: head(-1, 0.167), b: head(1, 0.292) };
  F.cels((P) => {
    city(P, { t: twos(t), day: 0.6 * smooth(0.3, 0.8, a), y: 560 });
    B.wreck(P, { t: twos(t), ...W, ...heads });
    shallows(P, { t: twos(t), day: 0.6 * smooth(0.3, 0.8, a), y: 628 });
  }, cam);
  // the beam leaves his fist: a thick core inside a ragged, flickering edge, tapered at the hand
  const from = [508 + 26 * outCubic(ramp(0.083, 0.3, a)), 452 - 8 * ramp(0.083, 0.667, a)], end = [Math.min(nose, 1600), Y], f = Math.floor(t * 24 + 1e-6);
  const ray = (w, jag, seed) => {
    const up = [], down = [];
    for (let i = 0; i <= 14; i++) {
      const s = i / 14, x = mix(from[0], end[0], s), y = mix(from[1], end[1], Math.min(1, s * 2.6)), h = w * (0.28 + 0.72 * Math.min(1, s * 3)) * 0.5;
      up.push([x, y - h - jag * hash(i * 3 + f + seed), 1]); down.push([x, y + h + jag * hash(i * 5 + f + seed), 1]);
    }
    return [...up, ...down.reverse()];
  };
  F.cels((P) => {
    const thin = 1 - 0.3 * smooth(0.45, 0.66, a);
    if (nose > from[0] + 40) {
      P.fill(ray(174 * thin, 40, 1), { col: "#ff8a10", a1: 0.45, soft: 34, wob: 0 });
      P.fill(ray(100 * thin, 26, 9), { col: "#ffd21f", ink: B.INK, inkW: 6 });
      P.fill(ray(54 * thin, 12, 17), { col: [2.6, 2.3, 1.4] });
      for (let i = 0; i < 9; i++) { const s = (hash(i) + a * 3.2) % 1, x = mix(from[0], end[0], s), y = mix(from[1], end[1], Math.min(1, s * 2.6)) + (i % 2 ? 1 : -1) * (70 + 30 * hash(i + 2)); P.line([[x - 90, y], [x + 40 * hash(i + 4), y]], [0, 7], "#fff3b0"); }
    }
    if (nose < 1500) B.answer(P, { x: Math.max(nose, from[0] + 150), y: Y, r: 96, kind: "sun", t: t * 3 });
    for (const [hit, x, side, seed] of [[0.167, 675, -1, 3], [0.292, 1025, 1, 60]]) {
      const age = v - hit;
      if (age < 0) continue;
      plates(P, age, x, Y - 20, side < 0 ? "#3a3e6e" : "#4a3050", seed);
      burst(P, age, x, Y, 30, 520, side < 0 ? PINK : LIME, seed + 9);
      if (age < 0.09) B.glint(P, x, Y, 210, [3, 2.8, 2.2]);
    }
    sparks(P, 850, Y, a * 1.4, 26, 460, [2.6, 2.3, 1.2], 33);
    // the follow-through, close to us: the recoil throws him back, he drives into it again
    const push = held(twos(t, 24), [[12.5, 0], [12.66, -34], [12.75, -18], [12.83, 14], [12.91, 4], [13.0, 22], [13.08, 16]]);
    P.with(act(t, { x: 176, foot: 850, top: 260, snap: 4, keys: [[12.5, 0.08, 0.02, 0], [12.66, -0.08, 0.05, -0.02], [12.83, 0.07, 0.02, 0.03], [13.0, 0.11, 0.05, 0.02]] }), () =>
      B.lunge(P, { x: 150 + push, y: 850, h: 640, t: twos(t), lean: 0.04, rim: "#ffe08a", expr: "shout", blow: 1, fistAt: [from[0] - 26, from[1]], s: 1.9 }));
  }, cam);
  return { bars: 0.09, bloom: 1.05, zoomBlur: 0.04 * Math.exp(-Math.max(0, a - 0.167) * 9), zoomAt: [0.35, 0.56] };
}
// plate and timber torn off a head and thrown on down the beam's way, turning over as it goes
function plates(P, age, x, y, col, seed) {
  for (let i = 0; i < 11; i++) {
    const h = (n) => hash(i * 7 + seed + n), an = -2.3 + 2.6 * h(1), v = 320 + 520 * h(2), go = outCubic(age * 1.3), th = h(3) * 6 + age * (h(4) - 0.5) * 16, r = 24 + 38 * h(5);
    const X = x + Math.cos(an) * v * go + 230 * age, Yy = y + Math.sin(an) * v * go + 620 * age * age;
    const q = [[-1, -0.6], [0.5, -0.8], [1.1, 0.1], [0.3, 0.75], [-0.7, 0.5]].map(([a, b]) => [X + r * (a * Math.cos(th) - b * Math.sin(th)), Yy + r * (a * Math.sin(th) + b * Math.cos(th)), 1]);
    P.fill(q, { col, ink: B.INK, inkW: 5, rim: "#ffd45a", rimW: 12, rimDir: [-0.9, 0.2] });
  }
}

// wide: the two heads hang holed and go under, the sky opens, and he comes up out of his own blow
function cleared(F, t, a) {
  const open = outCubic(ramp(0.2, 1.3, a)), day = smooth(0.5, 1.35, a), u = ramp(13.17, 14.0, t), cam = { x: 640 + 20 * u, y: mix(346, 330, u), zoom: mix(1.1, 1.0, outCubic(u)) };
  sky(F, t, { ...cam, zoom: 1 }, { open, eye: EYE, a: "#ffb020", aa: 0.5 * (1 - open) });
  const split = outCubic(ramp(0.5, 1.4, a)), gone = smooth(0.8, 1.6, a), d = twos(t);
  const beat = Math.floor(t * 8 + 1e-6);
  F.cels((P) => {
    city(P, { t: d, day, y: 440 });
    const sag = smooth(0.667, 1.0, a), head = (side) => ({ dead: true, glow: 0, hole: 92, jaw: 0.6 + 0.4 * sag, rot: side * (0.22 + 0.2 * sag), dx: side * 30, dy: 30 * sag, act: act(t, { x: side < 0 ? 410 : 868, foot: 800, top: 60, keys: [[13.17, side * 0.02, 0, 0], [13.4, side * 0.09, 0.08, 0]] }) });
    if (gone < 1) B.wreck(P, { t: d, x: STRUCK.x, y: STRUCK.y + 330 * inCubic(gone), k: STRUCK.k * (1 - 0.15 * gone), split: split * 0.65, glow: 0, dead: true, a: head(-1), b: head(1) });
    shallows(P, { t: d, day, y: 520 });
  }, cam);
  F.cels((P) => {
    burst(P, a - 0.7, STRUCK.x, 340, 46, 720, "#1b1d3c", 11); burst(P, a - 0.75, STRUCK.x, 340, 30, 560, "#38243c", 61);
    B.answer(P, { x: EYE[0], y: 128 - 34 * outCubic(ramp(0.6, 1.5, a)), r: mix(70, 40, smooth(0.6, 1.3, a)), kind: "sun", t });
    roof(P, { day, y: 624, x1: 650 });
    // knocked back on his heels, up again, and a laugh
    P.with(act(t, { x: 430, foot: 632, top: 64, snap: 3.5, keys: [[13.17, -0.14, 0.1, -0.03], [13.3, 0.06, -0.04, 0.03], [13.62, -0.02, 0.05, 0], [13.82, 0.02, -0.02, 0]] }), () =>
      B.figure(P, { t: d, x: 430, y: 632, h: 565, halo: day > 0.3 ? "#fff3b0" : "#cfe6ff", pose: "hips", expr: held(d, [[13.17, "shout"], [13.33, "cheer"], [13.75, "warm"]]), yaw: held(d, [[13.17, 0.3], [13.5, -0.1]]), pitch: held(d, [[13.17, 0.1], [13.33, -0.12], [13.75, 0]]), wind: 2.8, flare: [0.8, 1.2, 1.55][beat % 3], blow: beat % 2 ? 0.3 : 0.05, glow: 1.5, rim: day > 0.3 ? "#fff3b0" : RIM }));
    sparks(P, EYE[0], 300, a * 0.5, 30, 420, [2.4, 2.1, 1.0], 80);
  }, cam);
  return { bars: 0.07 * (1 - day), bloom: 1.1, vig: 0.45 - 0.25 * day };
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

const SHOTS = [[0, turning], [3.0, harbour], [4.6, faces], [5.8, lantern], [6.65, found], [7.6, eyes], [8.35, declare], [9.8, windup], [11.3, punch], [12.5, opened], [14.0, fistUp], [15.45, home]];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.4 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}

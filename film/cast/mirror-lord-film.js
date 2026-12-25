// Bound seal Aizen's shots, in film time: the chair, the one eye, the blade that stops, the man who was never there, the straps, and the
// black coffin. The swordsman, the breaking glass, the harbour and the tower come from cast/vane-*, turned to this film's violet.
import { hash, inCubic, outBack, outCubic, ramp, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { lowkey } from "./hoard-aura.js";
import * as A from "./mirror-lord-seal.js";
import { gi, head, placed } from "./vane-foe-close-2.js";
import * as Foe from "./vane-foe-close.js";
import * as Pane from "./vane-glass-close.js";
import * as Place from "./vane-glass-close-2.js";
import * as Glass from "./vane-set-2.js";
import * as Hall from "./vane-set.js";

const LOOK = { bloom: 0.55, knee: 0.95, vig: 0.52, grain: 0.035, fringe: 0.005, bars: 0.085 };
const INK = "#050409", LIGHT = [1.3, 1, 1.7];
const oval = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const nth = (t, t0) => Math.floor((t - t0) * 12 + 1e-3);

// pale fire with violet edges, climbing. uB: half width left dark in the middle, floor line, height lost at the start
const FIRE = glsl`
void main() {
  vec2 p = sheet(), q = p * vec2(.0052, .0023) + vec2(0, uT * 1.1);
  vec2 bend = vec2(fbm(q * 1.4 + 3.), fbm(q * 1.4 + vec2(9., uT * .3))) - .5;
  float f = fbm(q + bend * 1.6), hole = uB.x < 2. ? 0. : smoothstep(uB.x, uB.x * .35, abs(p.x - 640.));
  f = f + .07 * smoothstep(200., 760., p.y) - .26 * hole - uB.z * smoothstep(700., 0., p.y);
  vec3 c = mix(vec3(.022, .012, .045), vec3(.11, .05, .2), smoothstep(.3, .44, f));
  c = mix(c, vec3(.36, .18, .62), smoothstep(.485, .495, f));
  c = mix(c, vec3(.72, .52, 1.05), smoothstep(.535, .545, f));
  c = mix(c, vec3(1.1, .94, 1.42), smoothstep(.632, .64, f + .09 * (fbm(vec2(p.x * .03 + bend.x * 8., p.y * .005 + uT * 2.)) - .5)));
  if (p.y > uB.y) { float d = p.y - uB.y; c = mix(c * .35, vec3(.02, .012, .04), smoothstep(0., 260., d)) + vec3(.3, .16, .5) * exp(-d / 26.); }
  o = vec4(c * uK * (.86 + .28 * fbm(p * vec2(.3, .05))), 1);
}`;
// the picture's teal turned to violet; skin, steel and embers keep their colour
const TINT = glsl`
uniform sampler2D uTex;
void main() { vec3 c = texture(uTex, vUv).rgb; float k = max(0., min(c.g, c.b) - c.r); c += k * vec3(.62, -.62, .42); o = vec4(c, 1); }`;
// a black box standing on a plain under a turning sky. uB: how far it has risen, how far it is shut, its light, how far it is broken
const COFFIN = glsl`
float face(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d, out vec2 st) {
  float u = (p.y - mix(a.y, b.y, .5)) / (mix(d.y, c.y, .5) - mix(a.y, b.y, .5));
  float l = mix(a.x, d.x, u), r = mix(b.x, c.x, u); st = vec2((p.x - l) / (r - l), u);
  return min(min(p.x - l, r - p.x), min(p.y - mix(d.y, c.y, st.x), mix(a.y, b.y, st.x) - p.y));
}
void main() {
  vec2 p = sheet(), m = (p - vec2(650, 120)) * vec2(.7, 1.5); float r = length(m), a = 2.6 * log(r + 60.) - uT * 1.6;
  vec2 v = mat2(cos(a), sin(a), -sin(a), cos(a)) * m / (r * .35 + 60.);
  float w = fbm(v * vec2(1.1, 2.4) + 4.);
  vec3 c = mix(vec3(.02, .012, .05), vec3(.13, .06, .26), smoothstep(.36, .5, w));
  c = mix(c, vec3(.34, .18, .6), smoothstep(.56, .57, w)); c = mix(c, vec3(.75, .55, 1.1), smoothstep(.64, .648, w));
  float gy = 560. + 8. * fbm(vec2(p.x * .01, 1.));
  if (p.y > gy) { float d = p.y - gy; c = vec3(.03, .018, .055) + vec3(.2, .1, .36) * exp(-d / 30.) + vec3(.09, .05, .15) * smoothstep(.55, .6, fbm(vec2(p.x * .006, d * .03))); c += vec3(.4, .2, .7) * uB.z * exp(-abs(p.x - 660.) / 260.) * exp(-d / 90.); }
  float top = mix(640., -60., uB.x); vec2 s, q; 
  float f = face(p, vec2(470, 640), vec2(740, 650), vec2(724, top), vec2(492, top + 8.), s), g = face(p, vec2(740, 650), vec2(880, 606), vec2(846, top + 26.), vec2(724, top), q);
  float out_ = max(f, g); c += vec3(.55, .3, .95) * uB.z * exp(-max(0., -out_) / 60.) * (.7 + .5 * w);
  if (uB.x > .01 && out_ > 0.) {
    bool side = g > f; vec2 z = side ? q : s; float e = side ? g : f;
    float n = ridge(vec2(z.x * 1.4 + (side ? 7. : 0.), z.y * 3.4 + uT * .5));
    vec3 b = mix(vec3(.006, .004, .014), vec3(.05, .025, .1), smoothstep(.4, .7, n)); b += vec3(.5, .24, .95) * smoothstep(.8, .83, n) * (.5 + uB.z);
    b *= side ? .55 : 1.; b = mix(b, vec3(1.1, .8, 1.6), smoothstep(5., 2.5, e));
    if (uB.w > 0.) { float k = noise(z * vec2(9, 16) + 3.); b = mix(b, vec3(1.8, 1.4, 2.4), smoothstep(uB.w + .06, uB.w, k)); }
    c = mix(b, c, side ? 0. : (1. - uB.y) * step(.06, z.x) * step(z.x, .94) * step(z.y, .93));
  }
  o = vec4(c, 1);
}`;
export function load(F) { F.shader("ML_FIRE", FIRE); F.shader("ML_TINT", TINT); F.shader("ML_COFFIN", COFFIN); }

const fire = (F, t, hole, { floor = 2000, zoom = 1, k = 1, lost = 0 } = {}) => F.sky("ML_FIRE", { t, b: [hole, floor, lost, 0], zoom, k });
export function violet(F, look) { F.sky("ML_TINT", { tex: Glass.keep(F, "tint") }); return look; }
function sparks(F, t, n = 70, col = LIGHT) {
  F.cels((P) => { for (let i = 0; i < n; i++) { const u = (hash(i + 2) + t * (0.12 + 0.24 * hash(i + 7))) % 1, x = 1280 * hash(i + 31) + 30 * Math.sin(t * 2 + i), y = 760 - 800 * u, r = 1.5 + 5 * hash(i + 51) ** 3; P.fill([[x - r, y], [x, y - r * 1.6], [x + r, y], [x, y + r * 1.6]], { col, wob: 0, a1: 0.9 }); } });
}

// ---- on the back of the pup's face: his one eye, and it opens ------------------------------------------------------------------------
export function eyeSide(F, t, far = 1) {
  const z = 2.5 / far;
  fire(F, t, 520, { zoom: 1.6 / far });
  F.cels((P) => { A.suit(P); A.boundHead(P, { t: twos(t), open: [0.04, 0.04, 0.3, 0.8, 0.62][Math.min(4, Math.max(0, nth(t, 1.6)))], glow: 1.8 }); }, { x: 640, y: 214 + 20 / z, zoom: z });
}
// ---- 2.20 the chair ------------------------------------------------------------------------------------------------------------------------
export function chair(F, t, { u = ramp(2.2, 3.35, t), empty = false, open = 0.5, lost = 0 } = {}) {
  fire(F, t, 150 + 90 * u, { floor: 640, lost, zoom: 1 + 0.25 * u });
  F.cels((P) => { A.throne(P, "bound"); if (!empty) A.seated(P, "bound", { t: twos(t), pitch: 0.08, dy: 14, open }); }, { x: 640, y: mix(480, 330, u), zoom: mix(0.5, 1, u) });
  sparks(F, t);
  return { ...LOOK, bloom: 0.6 };
}
// ---- 3.35 his face, then the eye, and in the eye a man running at him with a sword ---------------------------------------------------------
const RUNNER = [[[-13, -34], [13, -36], [10, 3], [-9, 4]], [[-9, -2], [-27, 16], [-25, 40], [-38, 45, 1], [-13, 47, 1], [-12, 22], [7, 11]], [[1, -4], [21, 14], [40, 15], [50, 34, 1], [39, 39, 1], [33, 27], [10, 26], [-5, 10]], [[-9, -36], [8, -38], [11, -54], [0, -62], [-10, -53]], [[8, -32], [26, -52], [34, -78], [27, -80], [17, -56], [2, -40]], [[28, -76], [66, -128, 1], [34, -72]]];
export function eye(F, t) {
  const near = t >= 4.1 - 1e-6, d = twos(t), n = nth(t, 4.1), open = near ? [0.92, 0.92, 0.92, 0.9, 0.84, 0.7, 0.58, 0.54, 0.54][Math.min(8, n)] : 0.62, z = near ? 8.4 : 1.75 + 0.2 * ramp(3.35, 4.1, t);
  fire(F, t, 520, { zoom: near ? 3 : 1.5 });
  F.cels((P) => {
    A.suit(P); A.boundHead(P, { t: d, pitch: near ? 0 : 0.03, open, glow: near ? 1.2 : 1.8 });
    if (!near) return;
    // small and black in the brown of it, larger every second drawing
    const k = 0.05 + 0.012 * n, bob = n % 2 ? 0.5 : 0;
    const lid = oval(704, 206, 12.4, 12.6 * Math.min(1, open + 0.1), 24);
    P.fill(oval(704, 207, 9.4, 10.4 * open), { z: 14.5, clip: lid, col: [1.05, 0.6, 0.28], soft: 3, wob: 0 });
    for (const q of RUNNER) P.fill(q.map(([x, y, c]) => [704 + (n % 2 ? -x : x) * k, 209 + y * k + bob, c]), { z: 14.6, clip: lid, col: "#0a0408", wob: 0 });
  }, near ? { x: 712, y: 207, zoom: z + 0.05 * n } : { x: 652, y: 238, zoom: z });
  sparks(F, t, near ? 24 : 60);
  return { ...LOOK, bars: near ? 0.14 : 0.085 };
}
// ---- 4.90 the charge; twice it is cut by the one eye, which does not move ---------------------------------------------------------------------
export function charge(F, t) {
  const f = Math.floor((t - 4.9) * 24 + 1e-6);
  if ((f >= 16 && f < 22) || (f >= 36 && f < 42)) {
    fire(F, t, 520, { zoom: 2 });
    F.cels((P) => { A.suit(P); A.boundHead(P, { t: 4.9, open: 0.54, glow: 1.6 }); }, { x: 700, y: 212, zoom: f < 30 ? 3.6 : 5 });
    return { ...LOOK, bars: 0.14 };
  }
  return { ...violet(F, Foe.charge(F, t)), bars: 0.085 };
}
// ---- 6.72 the point stops at his collar --------------------------------------------------------------------------------------------------------
function him(F, t, cam) { F.cels((P) => { A.suit(P); A.boundHead(P, { t, yaw: -0.34, pitch: 0.1, dx: -6, open: 0.5, look: [-5, 2], wind: 0.6 }); }, cam); }
const STAND = { x: 211, y: 230, zoom: 0.95 };
const closer = (c, k) => ({ x: c.x + ((896 - 640) / c.zoom) * (1 - 1 / k), y: c.y + ((540 - 360) / c.zoom) * (1 - 1 / k), zoom: c.zoom * k });
export function hit(F, t) {
  const i = nth(t, 6.72);
  if (i === 2) { F.cels((P) => Hall.impact(P, 2, ...Foe.TIP)); return { bloom: 0, vig: 0, grain: 0.05, fringe: 0.012 }; }
  const k = i === 1 ? 1.35 : 1;
  if (i) fire(F, t, 1, { zoom: 1.2, k: 0.7 }); else F.cels((P) => P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: "#000000", wob: 0 }));
  him(F, i > 2 ? twos(t) : 6.72, closer(STAND, k));
  const c = { x: 640 + 256 * (1 - 1 / k), y: 360 + 180 * (1 - 1 / k), zoom: k };
  Foe.foeHit(F, i ? t : 6.72, { tip: Foe.TIP, cam: c });
  if (i < 2) { F.sky("VANE_STAMP", { tex: Glass.keep(F, "stamp"), a: i ? "#07040d" : "#efe6ff", b: i ? "#efe6ff" : "#07040d", k: i ? 0.3 : 0.16 }); return { bloom: 0, vig: 0, grain: 0.05, fringe: 0.012, bars: 0.085 }; }
  sparks(F, t, 50);
  return LOOK;
}
// ---- 7.30 he falls out of the picture in pieces, and the chair is empty ---------------------------------------------------------------------------
export function breaking(F, t) {
  const l = Pane.pane(F, t, { front: (G) => { hit(G, 7.25); }, behind: (G) => { chair(G, t, { u: 0.95 - 0.8 * outCubic(ramp(7.4, 8.75, t)), empty: true }); } });
  return { ...violet(F, l), bars: t >= Pane.EYE - 1e-6 ? 0.14 : 0.085 };
}
// ---- 8.93 behind you ----------------------------------------------------------------------------------------------------------------------------------
export function behind(F, t) {
  fire(F, t, 1, { zoom: 1.4, k: 0.55 });
  const u = ramp(8.93, 9.65, t);
  F.cels((P) => { const D = lowkey(P, [0.46, 0.36, 0.6], [0.72, 0.58, 0.9]); A.suit(D); A.boundHead(D, { t: twos(t), yaw: -0.2, roll: 0.05, pitch: 0.12, dy: 6, open: [0.05, 0.05, 0.5, 0.7][Math.min(3, nth(t, 8.93))], glow: 4, look: [-5, 3] }); }, { x: 456 + 10 * u, y: 330 - 40 * u, zoom: 1.28 + 0.4 * u });
  Foe.foeBehind(F, t, { x: 340, y: 440, k: 1.1, t0: 8.93 });
  sparks(F, t, 50);
  return LOOK;
}
// ---- 9.65 the straps ---------------------------------------------------------------------------------------------------------------------------------------
export function snap(F, t) {
  const n = nth(t, 9.65), u = outCubic(ramp(9.8, 10.05, t)), k = 0.25 + 0.95 * outCubic(ramp(9.8, 10.25, t));
  fire(F, t, mix(420, 240, u), { zoom: 1.3, k: 0.8 + 0.4 * u });
  F.cels((P) => {
    A.suit(P, { snap: 2.6 * u }); A.boundHead(P, { t: twos(t), yaw: 0.16, pitch: -0.1 * u, dy: 4, open: 0.6, glow: 2, wind: 1 + 3 * u });
    if (n < 2) return;
    P.with((x, y) => [640 + (x - 640) * k * 1.3, 560 + (y - 590) * k * 1.4], () => A.shreds(P, t, 30));
    for (let i = 0; i < 46; i++) { const a = (i + hash(i + n)) / 46 * 6.283, r = 330 + 260 * hash(i + n * 3); P.line([[640 + r * Math.cos(a), 560 + r * Math.sin(a)], [640 + 1500 * Math.cos(a), 560 + 1500 * Math.sin(a)]], [0, 20 * hash(i + 3)], LIGHT, { wob: 0, z: -40 }); }
  }, { x: 646, y: 380, zoom: 0.82 + 0.06 * u, roll: 0.04 });
  sparks(F, t * 2, 120);
  return { ...LOOK, bloom: 0.7, flash: n === 2 ? 0.5 : 0, flashC: [0.9, 0.75, 1] };
}
// ---- 10.25 the sky, 12.17 the tower: the old pictures in the new light. Between them, his face over what he has done ------------------------------------------
export const harbour = (F, t) => ({ ...violet(F, Place.harbour(F, t)), bars: 0.07 });
export const tower = (F, t) => ({ ...violet(F, Place.tower(F, t)), bars: 0.07 });
export function face(F, t) {
  const u = ramp(11.583, 12.167, t);
  fire(F, t, 360, { zoom: 1.2, k: 1.1 });
  F.cels((P) => { A.suit(P, { snap: 2.6 }); A.boundHead(P, { t: twos(t), yaw: -0.2 + 0.08 * u, pitch: -0.1, roll: -0.03, dy: 6, open: 0.56, glow: 2.4, wind: 2.6 }); }, { x: 628, y: 256 - 30 * u, zoom: 1.12 + 0.55 * u, roll: -0.07 + 0.05 * u });
  sparks(F, t, 110);
  return { ...LOOK, bloom: 0.65 };
}
// ---- 13.417 the black coffin: walls rise round the man, shut over his eyes, and spears go through ---------------------------------------------------------------
const SPEARS = Array.from({ length: 18 }, (_, i) => ({ a: -0.5 + 4.1 * ((i * 0.618) % 1), y: 90 + 470 * hash(i + 3), x: 500 + 330 * hash(i + 8), t0: 14.25 + 0.014 * i }));
function spears(P, t) {
  for (const { a, x, y, t0 } of SPEARS) {
    const u = outBack(ramp(t0, t0 + 0.07, t)); if (t < t0) continue;
    const c = Math.cos(a), s = -Math.abs(Math.sin(a)) * 0.8, r = mix(900, 0, u), L = 520, X = x + c * r, Y = y + s * r, nx = -s, ny = c;
    P.fill([[X, Y, 1], [X + c * 90 + nx * 17, Y + s * 90 + ny * 17], [X + c * L + nx * 9, Y + s * L + ny * 9, 1], [X + c * L - nx * 9, Y + s * L - ny * 9, 1], [X + c * 90 - nx * 17, Y + s * 90 - ny * 17]], { col: "#0c0716", col2: "#2c1650", grad: [X - 20, Y - 20, X + 20, Y + 20], hard: 0.8, ink: [1.1, 0.8, 1.7], inkW: 3.4, wob: 0 });
    if (u >= 1) for (let i = 0; i < 5; i++) { const b = a + 2 * (hash(i + x) - 0.5); P.line([[X, Y], [X + 90 * Math.cos(b), Y - 90 * Math.abs(Math.sin(b))]], [7, 0], LIGHT, { wob: 0 }); }
  }
}
export function coffin(F, t) {
  const d = twos(t, 24);
  if (t >= 13.8 && t < 14.2) {
    // inside: the dark comes from both sides until only the eyes are left, then not those
    const n = Math.min(4, nth(t, 13.8)), w = [330, 250, 170, 90, 0][n];
    F.cels((P) => P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: "#2a1650", col2: "#0a0616", grad: [640, 0, 640, 720], wob: 0 }));
    F.cels((P) => {
      placed(P, { x: 640, y: 330, k: 1.9 }, (Q) => { gi(Q); head(Q, { t: d, open: 1.22, anger: 0.7, look: [n % 2 ? 4 : -4, -6], iris: 0.6 }); });
      for (const m of [-1, 1]) {
        const e = [-80, 60, 200, 340, 480, 620, 800].map((y, i) => [640 + m * (w * (1 + 0.5 * (hash(i + n * 7) - 0.5)) + (w ? 30 : -30)), y, 1]);
        P.fill([...e, [640 + m * 800, 800, 1], [640 + m * 800, -80, 1]], { col: "#06030d", ink: LIGHT, inkW: w ? 6 : 0, wob: 0 });
      }
    });
    return { ...LOOK, bars: 0.12, bloom: 0.6 };
  }
  const rise = outCubic(ramp(13.417, 13.8, t)), shut = t >= 14.2 ? 1 : 0, gone = inCubic(ramp(14.72, 14.917, t)), n = nth(t, 14.5);
  if (n === 0 || n === 1) {
    // two flat drawings as the last spear goes in
    const [bg, fg] = n ? ["#f0e8ff", "#08040f"] : ["#08040f", "#f0e8ff"];
    F.cels((P) => { P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: bg, wob: 0 }); for (let i = 0; i < 70; i++) { const a = (i + hash(i + n)) / 70 * 6.283, r = 330 + 220 * hash(i + 5); P.line([[660 + r * Math.cos(a), 330 + r * Math.sin(a)], [660 + 1500 * Math.cos(a), 330 + 1500 * Math.sin(a)]], [0, 40 * hash(i + 2)], fg, { wob: 0 }); } P.fill([[470, 640, 1], [740, 650, 1], [880, 606, 1], [846, -60, 1], [492, -60, 1]], { col: fg, wob: 0 }); P.line([[740, 650], [724, -60]], [8, 8], bg, { wob: 0 }); });
    F.cels((P) => spears({ ...P, line: P.line.bind(P), fill: (q, o) => P.fill(q, { ...o, col: n ? "#7a3cff" : "#b48cff", col2: undefined }) }, 15));
    return { bloom: 0, vig: 0, grain: 0.05, bars: 0 };
  }
  const cam = shut ? { x: 640, y: 360, zoom: 1 + 0.05 * ramp(14.2, 14.9, t) } : { x: 650, y: 400, zoom: 1.12 - 0.12 * rise };
  F.sky("ML_COFFIN", { t, b: [rise, shut, shut ? 0.9 : 0.35 + 0.5 * rise, gone], ...cam });
  F.cels((P) => {
    if (!shut) {
      // the man, small and black, his sword up, the walls already over his head
      const k = 1.5; P.fill(oval(612, 646, 90, 10), { col: "#05030a", a1: 0.7, soft: 8, wob: 0 });
      for (const q of RUNNER) P.fill(q.map(([x, y, c]) => [606 + x * k, 576 + y * k, c]), { col: "#07040c", rim: LIGHT, rimW: 3, rimDir: [0.7, -0.6], wob: 0.4 });
    } else spears(P, t);
    // stones lifted off the plain
    for (let i = 0; i < 40; i++) { const u = (hash(i + 4) + t * (0.3 + 0.5 * hash(i))) % 1, x = 660 + 1500 * (hash(i + 9) - 0.5), y = 640 - 620 * u * (0.3 + hash(i + 2)), r = 3 + 13 * hash(i + 6) ** 2; if (x > 440 && x < 900 && shut) continue; P.fill([[x - r, y], [x - r * 0.2, y - r, 1], [x + r, y - r * 0.3, 1], [x + r * 0.4, y + r * 0.8, 1]], { col: "#140c22", rim: LIGHT, rimW: 2, rimDir: [x < 660 ? 0.9 : -0.9, -0.2], wob: 0 }); }
    if (gone > 0) for (let i = 0; i < 80; i++) { const a = hash(i) * 6.283, r = 620 * gone * (0.3 + hash(i + 3)), x = 660 + 130 * (hash(i + 5) - 0.5) + r * Math.cos(a), y = 330 + 480 * (hash(i + 7) - 0.5) + r * Math.sin(a), s = 8 + 26 * hash(i + 11); P.fill([[x - s, y, 1], [x + s * 0.3, y - s, 1], [x + s, y + s * 0.7, 1]], { col: "#120822", ink: LIGHT, inkW: 3, wob: 0 }); }
  }, cam);
  return { ...LOOK, bloom: 0.7, bars: 0.07, flash: gone > 0.6 ? 0.5 * gone : 0, flashC: [0.8, 0.6, 1] };
}

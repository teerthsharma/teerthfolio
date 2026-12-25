// The horizon film: the king of conquerors. Masked killers ring him in the dark, comparing one by one; he laughs, the walls blow away and there is a
// desert with every man who ever followed him. Shields down, blades up, one charge. Air, props and shots, in film time.
import { burst, hash, outBack, outCubic, ramp, slash, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as H from "./hero-film.js";
import { flat, LOOK, maw, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import { INK } from "./instinct-seal.js";
import { word } from "./last-smash-seal.js";
import { MORE } from "./parody-heads-2.js";
import { host } from "./two-meteors-seal.js";

const PUP = [629, 597], K = H.wear(MORE.iskandar), SUN = [2.2, 1.4, 0.4], { kick } = H;
// uB: horizon, sun x, sun y, how fast the ground runs at us; uA: a light on it
const SAND = glsl`
void main() {
  vec2 p = sheet(); float hz = uB.x, y = p.y / hz, d = length(p - uB.yz); vec3 c;
  if (p.y < hz) { c = mix(vec3(.02, .22, .85), vec3(.35, .72, 1.2), smoothstep(.1, .7, y)); c = mix(c, vec3(1.5, .95, .42), smoothstep(.62, 1., y)); vec2 q = p * vec2(.0016, .008) + vec2(uT * .03, 0); float cl = fbm(q + 1.3 * fbm(q * 2. + 3.)); c = mix(c, vec3(1.35, 1.2, 1.), smoothstep(.56, .66, cl) * .75 * (1. - .5 * y)); c += vec3(1.1, .62, .15) * exp(-max(d - 70., 0.) / 60.); c = mix(c, vec3(2.2, 1.9, 1.1), smoothstep(72., 69., d)); }
  float r = hz - 26. - 44. * noise(vec2(p.x * .004, 2.)) - 8. * noise(vec2(p.x * .02, 7.)); if (p.y > r && p.y < hz) c = mix(vec3(.78, .34, .2), vec3(1.25, .72, .34), smoothstep(r, hz, p.y));
  if (p.y >= hz) { float e = (p.y - hz) / (720. - hz), z = 1. / (e + .05); vec2 g = vec2((p.x - 640.) * z * .0035, z * 1.2 + uT * uB.w); float n = fbm(g * 1.6), w = sin(g.y * 9. + 5. * n + g.x * 2.); c = mix(vec3(1.35, .78, .3), vec3(.95, .42, .12), e); c *= .76 + .34 * n + .13 * w * smoothstep(0., .3, e); c = mix(c, vec3(.5, .16, .16), smoothstep(.55, .75, fbm(g * .7 + 4.)) * .55); c += vec3(1., .6, .2) * exp(-abs(p.x - uB.y) / 260.) * (1. - e) * .5; }
  c += uA.rgb * uA.a * .4; o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
const COURT = glsl`
void main() { vec2 p = sheet(); float n = fbm(p * .004 + vec2(uT * .02, 0.)), d = length((p - vec2(640., 300.)) / vec2(700., 420.)); vec3 c = mix(vec3(.12, .2, .62), vec3(.03, .03, .16), smoothstep(.1, 1., d)) * (.6 + .8 * n); float h = 520. - 60. * step(.5, fract(p.x / 210.)) - 90. * step(.8, fract(p.x / 840. + .3)); if (p.y > h) { vec2 g = vec2(p.x / 60. + .5 * mod(floor(p.y / 30.), 2.), p.y / 30.), f = fract(g); c = vec3(.09, .1, .3) * (.7 + .5 * hash(floor(g))) * (.6 + .4 * step(.06, f.x) * step(.1, f.y)); } c += uA.rgb * uA.a * .4; o = vec4(c, 1); }`;
export function air(F) { F.shader("HZ_SAND", SAND); F.shader("HZ_COURT", COURT); }
const sand = (F, t, o = {}) => F.sky("HZ_SAND", { t, a: o.a ?? [1, 1, 1], aa: o.aa ?? 0, b: [o.hz ?? 430, o.x ?? 640, o.y ?? 210, o.run ?? 0], ...o.cam });
const say = (o) => ({ ...LOOK, ...o });

// a killer's mask of bone in the dark; cut slides its two halves apart
function mask(P, x, y, k, cut = 0, look = 0) {
  const half = (s) => { const d = cut * 60 * s * k, at = (a, b, c) => [x + a * k + d + 0.25 * d, y + b * k + d * 0.9, ...(c ? [c] : [])]; if (!cut && s > 0) return;
    const all = [at(0, -70), at(-44, -56), at(-56, -10), at(-40, 36), at(-16, 66), at(0, 72, 1), at(16, 66), at(40, 36), at(56, -10), at(44, -56)], up = [at(0, -70), at(-44, -56), at(-56, -10), at(-48, 22, 1), at(54, -26, 1), at(44, -56)], lo = [at(-48, 22, 1), at(-40, 36), at(-16, 66), at(0, 72, 1), at(16, 66), at(40, 36), at(56, -10), at(54, -26, 1)];
    P.fill(cut ? (s < 0 ? up : lo) : all, { col: "#fff4e4", col2: "#9a8ea4", grad: [...at(-40, -60), ...at(40, 60)], hard: 0.6, ink: INK, inkW: Math.max(2, 6 * k), wob: 0 }); if (!cut || s < 0) for (const q of [-1, 1]) { P.fill([at(q * 8, -4), at(q * 24, -22), at(q * 44, -14), at(q * 30, 4)], { col: "#0a0610", wob: 0 }); P.fill(oval(...at(q * 27 + look * 6, -8), 5 * k, 5 * k, 8), { col: [2.2, 0.4, 0.3], wob: 0 }); } if (!cut || s > 0) for (let i = -2; i < 3; i++) P.line([at(i * 9, 34), at(i * 8, 50)], [3.4 * k, 3.4 * k], "#0a0610", { wob: 0 }); };
  if (!cut) P.fill([[x, y - 96 * k], [x - 72 * k, y - 60 * k], [x - 84 * k, y + 30 * k], [x - 150 * k, y + 130 * k], [x + 150 * k, y + 130 * k], [x + 84 * k, y + 30 * k], [x + 72 * k, y - 60 * k]], { col: "#2a2858", col2: "#07060f", grad: [x - 50 * k, y - 80 * k, x + 60 * k, y + 80 * k], hard: 0.5, ink: INK, inkW: Math.max(2, 5 * k), wob: 0 }); half(-1); half(1);
}
const MASKS = Array.from({ length: 46 }, (_, i) => { const r = Math.floor(i / 9), d = r / 4; return [70 + 142 * (i % 9) + (r % 2) * 70 + 26 * (hash(i) - 0.5), 150 + 112 * r + 24 * hash(i + 7), 0.46 + 0.4 * d, i]; });
// one of his men: helm with its red crest, round shield, spear
function man(P, t, s, { up = 0 } = {}) {
  const br = ["#ffc46a", "#8a4414"], o = { ink: INK, inkW: 7, rim: "#fff4c0", rimW: 8, rimDir: [0.3, -0.9] }, sx = 930;
  P.line([[sx, 900], [sx, -260 - 60 * up]], [22, 20], INK, { wob: 0 }); P.line([[sx, 900], [sx, -260 - 60 * up]], [14, 12], "#a8642c", { wob: 0 }); P.fill([[sx, -420 - 60 * up, 1], [sx - 30, -300 - 60 * up], [sx, -240 - 60 * up], [sx + 30, -300 - 60 * up]], { col: "#ffffff", col2: "#8b95b4", grad: [sx - 20, -300, sx + 24, -290], hard: 0.9, ...o });
  P.fill([[540, 400], [400, 440], [290, 540], [260, 800], [1020, 800], [990, 540], [880, 440], [740, 400]], { col: "#e0341e", col2: "#7a0c12", grad: [420, 420, 860, 760], hard: 0.6, ...o });
  P.fill([[640, -60], [560, -20], [540, 90], [640, 60], [740, 90], [720, -20]], { col: "#ff4a2a", col2: "#8c1014", grad: [560, -50, 720, 80], hard: 0.6, jag: 10, ...o }); for (let i = -3; i < 4; i++) P.line([[640 + 22 * i, -34 + 5 * Math.abs(i)], [640 + 24 * i, 56]], [0, 4, 4], "#5c0a10", { wob: 0 });
  P.fill([[640, 40], [540, 62], [486, 150], [484, 280], [510, 400], [566, 440], [606, 420, 1], [600, 270, 1], [640, 230], [680, 270, 1], [674, 420, 1], [714, 440], [770, 400], [796, 280], [794, 150], [740, 62]], { col: br[0], col2: br[1], grad: [530, 70, 760, 400], hard: 0.6, jag: 8, ...o });
  P.fill([[602, 280], [640, 236], [678, 280], [674, 430], [640, 444], [606, 430]], { col: "#4a1c12", ink: INK, inkW: 5 }); for (const q of [-1, 1]) { P.fill([[640 + 26 * q, 240, 1], [640 + 60 * q, 204], [640 + 118 * q, 210], [640 + 130 * q, 238, 1], [640 + 84 * q, 256]], { col: "#1a080a", ink: INK, inkW: 5 }); P.fill(oval(640 + 78 * q, 232, 13, 13), { col: [2.8, 2.0, 0.7], wob: 0 }); } P.line([[640, 44], [640, 232]], [8, 12], br[1], { wob: 0 });
  P.fill(oval(470, 640, 250, 250, 40), { col: "#ff8a2a", col2: "#8c2410", grad: [320, 460, 620, 820], hard: 0.6, ...o, inkW: 9 }); P.line(oval(470, 640, 214, 214, 40).concat([[684, 640]]), [16, 16], "#ffd97a", { wob: 0 }); P.fill(oval(470, 640, 62, 62), { col: "#ffe08a", col2: "#a8641a", grad: [430, 600, 510, 690], ...o }); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; P.fill([[470 + 78 * Math.cos(a - 0.2), 640 + 78 * Math.sin(a - 0.2), 1], [470 + 170 * Math.cos(a), 640 + 170 * Math.sin(a), 1], [470 + 78 * Math.cos(a + 0.2), 640 + 78 * Math.sin(a + 0.2), 1]], { col: "#ffe08a", ink: INK, inkW: 4, wob: 0 }); }
}
// a divine bull, head down at us, lightning off its horns
function bull(P, x, y, k, t, s) {
  const at = (a, b, c) => [x + a * k, y + b * k, ...(c ? [c] : [])], o = { ink: INK, inkW: 7 * k, rim: "#ffe9a0", rimW: 9 * k, rimDir: [0, -1] }, H2 = [at(0, -150), at(-90, -140), at(-150, -90), at(-120, 0), at(-86, 90), at(-70, 170), at(0, 200), at(70, 170), at(86, 90), at(120, 0), at(150, -90), at(90, -140)];
  P.fill([at(-150, -120), at(-280, 0), at(-300, 260), at(300, 260), at(280, 0), at(150, -120)], { col: "#6a3a30", col2: "#1e0c10", grad: [...at(-200, -80), ...at(200, 200)], hard: 0.6, jag: 20, ...o });
  for (const q of [-1, 1]) { P.fill([at(q * 90, -130), at(q * 190, -150), at(q * 300, -210), at(q * 330, -350, 1), at(q * 250, -270), at(q * 180, -230), at(q * 110, -190)], { col: "#fff0c8", col2: "#a8703a", grad: [...at(q * 120, -200), ...at(q * 310, -260)], hard: 0.6, ...o }); P.fill([at(q * 140, -90), at(q * 236, -70), at(q * 210, -20), at(q * 136, -40)], { col: "#7a4438", col2: "#2a1014", grad: [...at(q * 150, -80), ...at(q * 220, -20)], ...o }); }
  P.fill(H2, { col: "#8a4e3c", col2: "#2a1012", grad: [...at(-100, -130), ...at(110, 160)], hard: 0.6, jag: 14, tex: 0.2, ...o }); P.fill([at(0, 70), at(-74, 96), at(-76, 160), at(0, 206), at(76, 160), at(74, 96)], { col: "#c08a72", col2: "#5a2c28", grad: [...at(-50, 80), ...at(60, 190)], hard: 0.7, ...o });
  for (const q of [-1, 1]) { P.fill([at(q * 34, -30, 1), at(q * 66, -62), at(q * 112, -56, 1), at(q * 80, -24)], { col: [2.8, 1.8, 0.4], ink: INK, inkW: 5 * k, wob: 0 }); P.fill(oval(...at(q * 36, 130), 17 * k, 12 * k), { col: "#12060a", wob: 0 }); const v = (t * 1.6 + s * 0.3) % 1; P.fill(oval(...at(q * (60 + 120 * v), 150 + 70 * v), (24 + 60 * v) * k, (18 + 40 * v) * k), { col: "#ffffff", soft: 24 * k, a1: 0.7 * (1 - v), wob: 0 }); } P.line([at(-40, 172), at(0, 196), at(40, 172)], [12 * k, 14 * k, 12 * k], "#ffd05a", { wob: 0 });
}
const bolts = (P, t, n, w = 9) => { for (let i = 0; i < n; i++) { const s = Math.floor(t * 14) * 9 + i, x = 1280 * hash(s), d = 300 * (hash(s + 4) - 0.5), q = Array.from({ length: 7 }, (_, j) => [x + (d * j) / 6 + 80 * (hash(s * 7 + j) - 0.5), -40 + 120 * j, 1]); P.line(q, [w * 3, w * 2], [0.9, 0.5, 1.9], { add: 1, soft: w * 2, a1: 0.7, wob: 0 }); P.line(q, [w, w * 0.6, 2], [2.8, 2.6, 3], { wob: 0 }); } };
const dust = (P, t, n, y = 600) => { for (let i = 0; i < n; i++) { const v = (hash(i) + t * 0.8) % 1, x = 1280 * hash(i + 4) + 160 * (hash(i + 8) - 0.5) * v; P.fill(oval(x, y + 90 * hash(i + 2) - 70 * v, 70 + 130 * v, 40 + 70 * v), { col: "#ffcf8a", soft: 40, a1: 0.55 * (1 - v), wob: 0 }); } };

const dock = (F, t) => H.open(F, t, { pup: PUP, tint: [0.4, 0.14, 0.04], beam: [1.9, 1.1, 0.4], mark: (P, g, Y) => { for (let r = 0; r < 5; r++) P.line(Array.from({ length: 26 }, (_, i) => { const a = i * 0.21 + r * 1.3 + t * (3 - r * 0.2), q = 60 + 34 * r + 2 * i; return [PUP[0] + q * Math.cos(a), Y + q * 0.36 * Math.sin(a) - 8 * r]; }), [0, 9, 0], r % 2 ? "#ffb04a" : "#ff6a2a", { a1: g }); for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28 + t * 3, q = 60 + 170 * hash(i + 3); P.fill(oval(PUP[0] + q * Math.cos(a), Y + q * 0.36 * Math.sin(a) - 110 * hash(i + 5) * g, 4, 4, 6), { col: "#ffe0a0", a1: g, wob: 0 }); } } });
const rise = (F, t) => H.rise(F, t, { hero: K, bg: "#ff8a12", fg: "#fff0a0", eye: [2.6, 0.5, 0.2] });
function reveal(F, t) { const u = ramp(2.5, 3.7, t); F.sky("HZ_COURT", { t }); F.cels((P) => { K.body(P); K.head(lowkey(P, [0.86, 0.84, 1]), { t: twos(t), yaw: 0.1, pitch: 0.02, dy: 3 }); }, { x: 640, y: mix(336, 312, u), zoom: mix(0.84, 0.96, outCubic(u)), roll: -0.02 }); return say({ zoomBlur: kick(t, 2.5, 0.1, 12) }); }
function masks(F, t) {
  const u = ramp(3.7, 5.0, t), n = Math.floor(ramp(3.75, 4.6, t) * 46); F.sky("HZ_COURT", { t });
  F.cels((P) => MASKS.forEach(([x, y, k, i]) => { if (hash(i + 3) * 46 < n) mask(P, x, y + 40 * (1 - outBack(ramp(3.7 + 0.9 * hash(i + 3), 3.9 + 0.9 * hash(i + 3), t))), k, 0, Math.sign(640 - x) * 0.6); }), { zoom: 1 + 0.1 * u, y: 380 }); return say({ bloom: 0.4, vig: 0.4 });
}
function gale(F, t) {
  const u = ramp(5.0, 6.1, t), w = outCubic(ramp(5.35, 5.95, t)); sand(F, t, { hz: 560, x: 900, y: 170 });
  // the night tears off to the left, a jagged edge of it still flying
  if (w < 1) F.cels((P) => { const X = 1300 * (1 - w); P.fill([[-60, -60, 1], [X, -60, 1], ...Array.from({ length: 15 }, (_, i) => [X + (i % 2 ? 90 : -40) * (0.6 + hash(i + nth(t, 5))), 60 * i - 40, 1]), [X, 780, 1], [-60, 780, 1]], { col: "#16205e", col2: "#080820", grad: [0, 0, X, 700], ink: INK, inkW: 8, wob: 0 }); for (let i = 0; i < 22; i++) { const x = X + 700 * hash(i) * w, y = 720 * hash(i + 4), a = t * 8 + i; P.fill([0, 1.7, 3.2, 4.6].map((b) => [x + (18 + 30 * hash(i)) * Math.cos(a + b), y + (18 + 30 * hash(i)) * Math.sin(a + b), 1]), { col: "#24327e", ink: INK, inkW: 4, wob: 0 }); } });
  F.cels((P) => { K.body(P); K.head(P, { t: t * 2, pitch: -0.1, dy: 4 - 6 * Math.abs(Math.sin(t * 16)), open: 1, wind: 6, over: (D) => maw(D, 0.9 + 0.2 * Math.sin(t * 32), ["#f8e0ca", "#c09a86"]) }); }, { x: 640, y: 300, zoom: mix(0.92, 1.06, u) }); F.cels((P) => { for (let i = 0; i < 26; i++) { const v = (hash(i) + t * 2.6) % 1, y = 720 * hash(i + 3); P.line([[1400 - 1700 * v, y], [1640 - 1700 * v, y - 12]], [0, 5 + 6 * hash(i), 0], "#ffe0a0", { a1: 0.7 }); } });
  return say({ zoomBlur: 0.02, flash: kick(t, 5.0, 0.4) });
}
function horizon(F, t) {
  const u = ramp(6.1, 7.6, t); sand(F, t, { hz: 380, x: 640, y: 236, cam: { zoom: 1 + 0.06 * u } });
  F.cels((P) => { const up = smooth(6.5, 7.2, t); P.with((x, y) => [x, y + 160 * (1 - up)], () => host(P, t, { run: 0, y0: 376, col: ["#d8542a", "#5a1418"], glint: "#fff0b0" })); for (let i = 0; i < 54; i++) { const x = 1280 * hash(i), y = 420 + 250 * hash(i + 3) ** 1.4, l = (90 + 150 * (y - 400) / 260) * up; P.line([[x, y], [x + 6, y - l]], [4, 3], "#4a1a10", { wob: 0 }); P.fill([[x + 6, y - l - 26, 1], [x - 1, y - l], [x + 13, y - l]], { col: "#fff6d8", ink: INK, inkW: 2, wob: 0 }); } dust(P, t, 10, 560); }, { zoom: 1 + 0.06 * u });
  F.cels((P) => { const D = flat(P, "#2a0a10"); K.body(D); K.head(D, { t: twos(t), wind: 5 }); }, { x: 640, y: -40 + 20 * u, zoom: 0.52 }); return say({ bloom: 0.45, flash: kick(t, 6.1, 0.5) });
}
function men(F, t) { const u = ramp(7.6, 8.6, t), b = 14 * Math.max(0, Math.sin((t - 7.6) * 12.6)); sand(F, t, { hz: 420, x: 200, y: 170 }); F.cels((P) => { for (const [x, k, s] of [[150, 0.44, 3], [430, 0.5, 4], [890, 0.5, 5], [1160, 0.44, 6], [250, 0.7, 1], [1010, 0.7, 2], [630, 0.94, 0]]) P.with((p, q) => [x + (p - 640) * k, 380 + (q - 330) * k + (1 - k) * 10 - b * (s % 2), k], () => man(k < 0.6 ? lowkey(P, [0.86, 0.74, 0.78]) : P, t, s, { up: s % 2 })); }, { x: 640 + 40 * u, zoom: 1.02 }); return say({ bloom: 0.35 }); }
function cry(F, t) {
  const u = ramp(8.6, 9.8, t), h = 0.5 + 0.5 * Math.sin(t * 40); F.cels((P) => { P.fill(SHEET, { col: "#ff7a10", wob: 0 }); rays(P, 640, 330, 64, 330, nth(t, 8.6) % 4 < 2 ? "#ffe45a" : "#e02a12", nth(t, 8.6) * 7, 0.024); });
  F.cels((P) => { P.with((x, y) => [x + 8 * (h - 0.5), y + 60], () => { K.body(P); K.head(P, { t: t * 2, pitch: -0.12, dy: 4 - 7 * h, open: 1.1, wind: 5, over: (D) => maw(D, 1 + 0.2 * h, ["#f8e0ca", "#c09a86"]) }); }); }, { x: 640, y: 330, zoom: mix(0.9, 1.06, u) }); F.cels((P) => { const n = Math.min(3, 1 + Math.floor((t - 8.6) / 0.3)); ["ALALA", "LALA", "LAI!"].slice(0, n).forEach((s, i) => word(P, s, [262, 1010, 640][i], [140, 210, 560][i], [92, 104, 150][i] * outBack(ramp(8.6 + 0.3 * i, 8.75 + 0.3 * i, t)) + 1, { rot: [-0.14, 0.12, -0.04][i], grow: 0.12 })); }); return say({ bloom: 0.35, zoomBlur: 0.03 * h });
}
function charge(F, t) {
  const u = ramp(9.8, 11.0, t); sand(F, t, { hz: 300, x: 640, y: 160, run: 7 });
  F.cels((P) => { host(P, t, { run: 1.4, y0: 300, col: ["#d8542a", "#5a1418"], glint: "#fff0b0" }); dust(P, t * 1.6, 22, 640); }, { zoom: 1 + 0.14 * u, y: 380 }); F.cels((P) => { for (const [x, k, s] of [[90, 0.7, 1], [1190, 0.7, 2]]) P.with((p, q) => [x + (p - 640) * k, 430 + (q - 330) * k + 22 * Math.sin(t * 22 + s), k], () => man(P, t, s)); }); return say({ bloom: 0.35, zoomBlur: 0.07 });
}
function cut(F, t) {
  const f = Math.floor((t - 11) * 24 + 0.01), k = outCubic(ramp(11.2, 12.2, t)), inv = f < 5;
  if (inv) H.cards(F, f % 2 ? INK : "#ffffff", f % 2 ? "#ffb02a" : INK, f * 9, 200); else F.cels((P) => { P.fill(SHEET, { col: "#e8420e", wob: 0 }); rays(P, 640, 330, 70, 200, "#ffb42a", nth(t, 11) * 9, 0.02); });
  F.cels((P) => { const D = inv ? flat(P, f % 2 ? "#ffffff" : INK) : P; MASKS.forEach(([x, y, q, i]) => mask(D, x + (x - 640) * 0.5 * k, y + (y - 380) * 0.4 * k + 60 * k * k * hash(i), q * 1.1, 0.12 + k)); }); F.cels((P) => { slash(P, t - 11, -100, 520, 1400, 120, 60, "#ffffff"); if (!inv) burst(P, t - 11.2, 640, 330, 90, 1300, "#fff0b0", 3); }); return say({ bloom: inv ? 0.1 : 0.45, flash: kick(t, 11.21, 0.6) });
}
function wheel(F, t) {
  const u = ramp(12.3, 13.7, t), b = 16 * Math.abs(Math.sin(t * 17)); sand(F, t, { hz: 300, x: 640, y: 130, run: 9, a: [0.6, 0.3, 1.6], aa: 0.2 }); F.cels((P) => bolts(P, t, 4));
  F.cels((P) => { P.with((x, y) => [640 + (x - 640) * 0.5, 176 + (y - 300) * 0.5 - b * 0.5, 0.5], () => { K.body(P); K.head(P, { t: t * 2, open: 1, wind: 7 }); }); P.fill([[390, 280], [640, 330], [890, 280], [860, 520], [420, 520]], { col: "#ffc24a", col2: "#8a3c10", grad: [380, 340, 880, 560], hard: 0.6, ink: INK, inkW: 9 }); for (const s of [-1, 1]) { P.fill(oval(640 + 372 * s, 520, 74, 150, 24), { col: "#e0481e", col2: "#5a1010", grad: [640 + 330 * s, 400, 640 + 420 * s, 640], ink: INK, inkW: 9 }); for (let i = 0; i < 6; i++) { const a = t * 14 + i * 1.047; P.line([[640 + 372 * s, 520], [640 + 372 * s + 64 * Math.cos(a), 520 + 136 * Math.sin(a)]], [9, 7], "#ffd05a", { wob: 0 }); } } bull(P, 424, 470 - b, 0.78, t, 0); bull(P, 856, 456 + b, 0.78, t, 1); dust(P, t * 1.8, 16, 660); }, { zoom: mix(0.94, 1.08, u), y: 350 }); F.cels((P) => bolts(P, t + 0.5, 2, 6)); return say({ bloom: 0.5, zoomBlur: 0.06, flash: Math.max(kick(t, 12.3, 0.6), 0.9 * smooth(13.55, 13.7, t)) });
}
function after(F, t) { const u = ramp(13.7, 14.9, t); sand(F, t, { hz: 540, x: 860, y: 330 }); F.cels((P) => { for (let i = 0; i < 26; i++) { const x = 1280 * hash(i), y = 560 + 130 * hash(i + 3), k = 0.24 + 0.3 * (y - 560) / 130; mask(P, x, y, k, 0.35); } P.with((x, y) => [330 + (x - 640) * 0.44, 400 + (y - 330) * 0.44, 0.44], () => { const D = flat(P, "#2a0a10"); K.body(D); K.head(D, { t: twos(t), wind: 6 }); }); }, { x: 640 - 30 * u, zoom: 1.04 }); motes(F, t, SUN, 60); return say({ bloom: 0.5, flash: kick(t, 13.7, 0.8, 5) }); }
const still = (F, t) => { sand(F, t, { hz: 600, x: 250, y: 200 }); return H.still(F, t, { hero: K, z: 1.0, y: 280, mote: SUN, o: { grin: 1.05 } }); };
const home = (F, t) => H.home(F, t, { hero: K, pup: PUP, tint: [0.4, 0.14, 0.04], light: [1.5, 0.9, 0.4], glow: [1.2, 0.5, 0.1], spark: "#ffd97a" });

export const SHOTS = [[0, dock], [1.95, rise], [2.5, reveal], [3.7, masks], [5, gale], [6.1, horizon], [7.6, men], [8.6, cry], [9.8, charge], [11, cut], [12.3, wheel], [13.7, after], [14.9, still], [16, home]];
export const HITS = [[1.95, 16], [2.5, 14, 0.2], [5, 26, 0.9], [6.1, 16, 0.5], [7.6, 10, 0.9], [8.6, 26, 1], [9.8, 16, 1.1], [11, 50, 0.4], [12.3, 24, 1.3]];

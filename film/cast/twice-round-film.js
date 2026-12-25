// The twice round film: the king of the seven seas and the djinn of lightning. A black giant rises out of the sea; he laughs, takes the djinn on, and
// sends a dragon of lightning round the sky. Its road is a circle that shifts by half a turn, r = 1 + a cos(theta / 2): once round it misses its own
// tail, twice round it closes. Then it falls. Air, props and shots, in film time.
import { burst, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as H from "./hero-film.js";
import { flat, LOOK, maw, nth, oval } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import { INK } from "./instinct-seal.js";
import { MORE } from "./parody-heads-2.js";
import { sides } from "./parody-heads.js";
import { arc } from "./railgun-film.js";

const PUP = [638, 604], K = H.wear(MORE.sinbad), VOLT = [0.7, 1.6, 3], SUN = [2.6, 1.7, 0.4], VIO = [1.5, 0.7, 2.6], { kick } = H;
// uB: horizon, storm (0 a golden sea, 1 night storm), the eye turning overhead, a flash; uA: a light
const SEA = glsl`
void main() {
  vec2 p = sheet(); float hz = uB.x, y = p.y / hz, S = uB.y; vec3 c; vec2 e = (p - vec2(640., hz * .46)) / vec2(1., .42); float r = length(e), a = atan(e.y, e.x); vec2 q = mix(p * vec2(.0018, .0055) + vec2(uT * .03, 0), vec2(a * 1.9 + 2.6 * log(r + 40.) - uT * .7, r * .004), uB.z); float cl = fbm(q + 1.5 * fbm(q * 2. + 3.));
  if (uB.z > .5) { vec2 g = vec2(cos(a + 2.6 * log(r + 40.) * .5 - uT * .5), sin(a + 2.6 * log(r + 40.) * .5 - uT * .5)) * (1. + r * .003); cl = fbm(g * 2.2 + fbm(g * 4.)); }
  c = mix(mix(vec3(.08, .3, 1.), vec3(1.7, .8, .3), y), mix(vec3(.03, .02, .17), vec3(.3, .16, .62), y), S); c = mix(c, mix(vec3(1.7, 1.15, .75), vec3(.36, .22, .78), S), smoothstep(.46, .6, cl) * .85); c = mix(c, mix(vec3(1.2, .45, .4), vec3(.04, .03, .2), S), smoothstep(.62, .7, cl) * .7); c += vec3(.4, .7, 1.7) * uB.w * (.3 + cl); if (uB.z > .5) c += vec3(.35, .55, 1.3) * exp(-r / 130.);
  float d = length(p - vec2(980., hz - 50.)); if (S < .9) { c += vec3(1.2, .55, .12) * exp(-d / 190.) * (1. - S); c = mix(c, vec3(2.4, 1.9, 1.), smoothstep(74., 71., d) * (1. - S)); }
  if (p.y > hz) { float v = (p.y - hz) / (720. - hz), z = 1. / (v + .06); vec2 g = vec2((p.x - 640.) * z * .007, z * 1.8 - uT * .8); float n = fbm(g + .8 * fbm(g * 1.7 + uT * .3)); c = mix(mix(vec3(.1, .5, .9), vec3(.02, .2, .62), v), mix(vec3(.16, .14, .58), vec3(.02, .02, .18), v), S); c = mix(c, c * 1.9 + vec3(.05, .1, .2), smoothstep(.5, .6, n)); c = mix(c, mix(vec3(1.8, 1.5, 1.2), vec3(.6, .7, 1.5), S), smoothstep(.66, .7, n) * (1. - .4 * v)); c += (1. - S) * vec3(1.6, .8, .2) * exp(-abs(p.x - 980.) / (70. + 260. * v)) * step(.5, noise(g * vec2(1.4, 5.))) * .8; c += vec3(.4, .7, 1.6) * uB.w * .5; }
  c += uA.rgb * uA.a * .5; o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// the waterline cut open: calm air above, the deep below. uB.x: where the water starts, uB.y: the light under it
const DEEP = glsl`
void main() {
  vec2 p = sheet(); float s = uB.x + 10. * sin(p.x * .012 + uT * 1.6) + 7. * sin(p.x * .027 - uT * 2.1), y = p.y; vec3 c; vec2 q = p * vec2(.0018, .006) + vec2(uT * .02, 0); float cl = fbm(q + 1.4 * fbm(q * 2.)); if (y < s) { c = mix(vec3(.1, .14, .55), vec3(1.5, .75, .6), y / s); c = mix(c, vec3(1.7, 1.1, 1.), smoothstep(.5, .62, cl) * .8); }
  else { float d = (y - s) / (720. - s); c = mix(vec3(.08, .62, .95), vec3(.01, .06, .32), pow(d, .7)); float ray = fbm(vec2((p.x + d * 160.) * .009, uT * .25)); c += vec3(.25, .6, .7) * smoothstep(.45, .75, ray) * (1. - d) * .8; c += vec3(.3, .8, 1.2) * uB.y * exp(-length((p - vec2(640., 560.)) / vec2(1., .5)) / 260.); c += vec3(.1, .3, .4) * smoothstep(.56, .66, fbm(p * vec2(.008, .02) + vec2(uT * .1, uT * .3))) * (1. - d); }
  c = mix(c, vec3(1.9), smoothstep(7., 2., abs(y - s))); o = vec4(c * (.94 + .12 * fbm(p * vec2(.06, .3))), 1);
}`;
export function air(F) { F.shader("TR_SEA", SEA); F.shader("TR_DEEP", DEEP); }
const sea = (F, t, o = {}) => F.sky("TR_SEA", { t, a: o.a ?? [1, 1, 1], aa: o.aa ?? 0, b: [o.hz ?? 450, o.storm ?? 0, o.eye ?? 0, o.flash ?? 0], ...o.cam });
const say = (o) => ({ ...LOOK, ...o });
const loop = (q) => q.concat([q[0]]);

// Solomon's star: two squares and a ring
function star(P, x, y, r, rot, { sq = 1, w = 5, a = 1, col = SUN } = {}) { const at = (b, k) => [x + r * k * Math.cos(b), y + r * k * sq * Math.sin(b), 1], o = { a1: a, wob: 0 }; for (const k of [1, 0.9]) P.line(loop(oval(x, y, r * k, r * k * sq, 48)), [w, w], col, o); for (const h of [0, 0.785]) P.line(loop([0, 1, 2, 3].map((i) => at(rot + h + i * 1.571, 0.9))), [w, w], col, o); for (let i = 0; i < 8; i++) P.line([at(rot + i * 0.785, 0.34), at(rot + i * 0.785, 0.62)], [w, w], col, o); P.line(loop(oval(x, y, r * 0.34, r * 0.34 * sq, 24)), [w, w], col, o); }
// a ship of his, gold prow, purple sail; low in the water
function ship(P, x, y, k, t, s) {
  const b = 8 * Math.sin(t * 2 + s), at = (u, v, c) => [x + u * k, y + (v + b) * k, ...(c ? [c] : [])], o = { ink: INK, inkW: 7 * k, wob: 0, rim: "#ffe0a0", rimW: 8 * k, rimDir: [0.8, -0.4] }; P.line([at(0, 0), at(0, -380)], [14 * k, 10 * k], "#5a3018", { wob: 0 });
  P.fill([at(-16, -360), at(150, -330), at(190, -210), at(150, -70), at(-16, -50), at(60, -200)], { col: "#a45cff", col2: "#3a1470", grad: [...at(-10, -340), ...at(170, -80)], hard: 0.6, ...o }); star(P, ...at(104, -200), 40 * k, 0.4, { w: 4 * k, col: "#ffd86a" }); P.fill([at(-250, -70, 1), at(-190, -10), at(200, -10), at(290, -110, 1), at(250, 40), at(190, 84), at(-170, 84)], { col: "#c87a34", col2: "#4a1c14", grad: [...at(-200, -40), ...at(200, 80)], hard: 0.6, ...o }); P.line([at(-226, -26), at(-180, 14), at(200, 14), at(270, -50)], [8 * k, 10 * k, 10 * k, 6 * k], "#ffd86a", { wob: 0 }); P.fill([at(-160, 78), at(200, 78), at(260, 96), at(-220, 96)], { col: "#ffffff", a1: 0.9, wob: 0 });
}
// what comes up from below: a black robe the size of a hill, a cracked white mask, hands of tar. c cracks it
function giant(P, t, { c = 0, reach = 0 } = {}) {
  const o = { ink: INK, inkW: 8, rim: "#a88aff", rimW: 10, rimDir: [0, -1] }, sw = 10 * Math.sin(t * 1.4); P.fill([[640, 30], [520, 60], [430, 190], [330, 330], [160, 560], [60, 860], [1220, 860], [1120, 560], [950, 330], [850, 190], [760, 60]], { col: "#2c1f52", col2: "#07040f", grad: [500, 60, 800, 620], hard: 0.6, jag: 22, tex: 0.3, ...o });
  for (const m of sides) for (let i = 0; i < 5; i++) P.line(m([[560 - 50 * i, 300 + 40 * i], [520 - 70 * i, 480 + 20 * i], [500 - 80 * i, 760]]), [0, 12, 4], "#0a0618");
  P.fill([[640, 80], [560, 100], [522, 190], [540, 300], [600, 370], [640, 386, 1], [680, 370], [740, 300], [758, 190], [720, 100]], { col: "#fff6ec", col2: "#8c7ea8", grad: [540, 110, 740, 340], hard: 0.6, ...o }); P.fill([[470, 110], [560, 40], [640, 10], [720, 40], [810, 110], [900, 150], [640, 124], [380, 150]], { col: "#3a2a68", col2: "#0c0818", grad: [480, 30, 780, 150], hard: 0.6, ...o });
  for (const m of sides) { P.fill(m([[616, 214, 1], [580, 186], [542, 200, 1], [566, 238]]), { col: "#0c0616", ink: INK, inkW: 5, wob: 0 }); P.fill(oval(...m([[582, 212]])[0], 10, 10, 10), { col: [2.6, 0.5, 2.2], wob: 0 }); P.line(m([[566, 244], [560, 290], [570, 330]]), [7, 5, 0], "#5a1a6a", { wob: 0 }); } P.fill([[570, 306], [640, 326], [710, 306], [690, 340], [640, 354], [590, 340]], { col: "#0c0616", ink: INK, inkW: 5 }); for (let i = 0; i < 8; i++) P.line([[584 + 16 * i, 312 + 10 * Math.sin((i / 7) * 3.14)], [586 + 16 * i, 334 + 10 * Math.sin((i / 7) * 3.14)]], [9, 4], "#fff6ec", { wob: 0 });
  if (c) [[[640, 80], [624, 160], [660, 220], [630, 300], [650, 380]], [[626, 160], [570, 180], [530, 250]], [[658, 220], [720, 230], [752, 200]]].forEach((q) => P.line(q.map((a) => [...a, 1]), [4, 12 * c, 8 * c, 0], [2.6, 2.4, 3], { wob: 0 }));
  for (const m of sides) { const x = 250 - 60 * reach, y = 470 - 150 * reach + sw; P.line(m([[380, 420], [270, 520], [x + 10, y + 60]]), [90, 74, 60], "#160e2c"); P.fill(m([[x - 60, y + 30], [x - 30, y - 30], [x + 50, y - 34], [x + 80, y + 34], [x + 40, y + 90], [x - 30, y + 90]]), { col: "#2c1f52", col2: "#0a0618", grad: [x - 40, y - 30, x + 60, y + 80], ...o }); for (let i = 0; i < 4; i++) P.fill(m([[x - 58 + 34 * i, y + 10, 1], [x - 80 + 40 * i, y - 60], [x - 84 + 46 * i + 10 * Math.sin(t * 4 + i), y - 150, 1], [x - 42 + 40 * i, y - 60], [x - 26 + 34 * i, y + 6, 1]]), { col: "#2c1f52", col2: "#0a0618", grad: [x - 60, y - 140, x + 40, y], ...o, inkW: 6 }); }
}
// the djinn on him: a dragon's horns, scales at the cheek, the third eye. k grows it
function djinn(D, k) {
  for (const m of sides) { D.fill(m([[566, 96], [520, 60], [470 - 20 * k, 20 - 10 * k], [470 - 70 * k, 20 - 130 * k, 1], [500 - 20 * k, 10 - 60 * k], [560, 40], [606, 78]]), { z: 30, col: "#8ac8ff", col2: "#1c2a90", grad: [420, -80, 580, 90], hard: 0.6, jag: 8, ink: INK, inkW: 5, rim: "#ffffff", rimW: 6, rimDir: [-0.5, -0.8] }); for (let i = 0; i < 3; i++) D.line(m([[500 - 20 * i, 48 - 30 * i], [530 - 24 * i, 24 - 34 * i]]), [0, 5, 0], "#0c1450", { z: 31 }); for (let i = 0; i < 9 * k; i++) { const x = 520 + 11 * (i % 3) + 5 * Math.floor(i / 3), y = 262 + 17 * Math.floor(i / 3); D.fill(m([[x - 9, y - 5], [x + 9, y - 5], [x + 8, y + 5], [x, y + 13, 1], [x - 8, y + 5]]), { z: 14, col: "#6ab4ff", col2: "#1a3ab0", grad: [x - 6, y - 6, x + 6, y + 10], ink: INK, inkW: 2.6, wob: 0 }); } }
  D.fill([[640, 132, 1], [616, 158], [640, 186, 1], [664, 158]], { z: 30, col: "#ffffff", ink: INK, inkW: 5, wob: 0 }); D.fill(oval(640, 159, 10, 15, 14), { z: 31, col: VOLT, ink: INK, inkW: 3, wob: 0 });
}
const equip = (k = 1) => ({ over: (D) => djinn(D, k) });

// the dragon's road over the sea and the dragon itself, its head at angle th
const road = (th, cx = 620, cy = 268) => { const r = 1 + 0.27 * Math.cos(th / 2); return [cx + 400 * r * Math.cos(th), cy + 142 * r * Math.sin(th)]; };
function dragon(P, th, t, len = 99) {
  const n = 96, a0 = Math.max(0, th - len), q = Array.from({ length: n }, (_, i) => { const a = mix(a0, th, i / (n - 1)), [x, y] = road(a), w = 9 * Math.sin(a * 9 - t * 16); return [x, y + w]; }); const T = (k) => [k * 0.5, k, k, k * 0.9];
  P.line(q, T(74), [0.12, 0.4, 1.6], { add: 1, soft: 36, a1: 0.7, wob: 0 }); P.line(q, T(40), INK, { wob: 0 }); P.line(q, T(30), "#3a78ff", { wob: 0 }); P.line(q.map(([x, y]) => [x, y - 6]), T(13), [1.6, 2.3, 3], { wob: 0 }); for (let i = 6; i < n; i += 4) { const [x, y] = q[i], [u, v] = q[i - 1], l = Math.hypot(x - u, y - v) || 1, nx = (y - v) / l, ny = -(x - u) / l; P.fill([[u, v], [x + nx * 34 - (x - u) * 2, y + ny * 34 - (y - v) * 2, 1], [x, y]], { col: [1.4, 2.1, 3], ink: INK, inkW: 3, wob: 0 }); }
  const [x, y] = q[n - 1], [u, v] = q[n - 6], g = Math.atan2(y - v, x - u), s = Math.cos(g) < 0 ? -1 : 1, C = Math.cos(g), S = Math.sin(g), at = (a, b, c) => [x + a * C - b * s * S, y + a * S + b * s * C, ...(c ? [c] : [])], o = { col: "#5a9aff", col2: "#1a2a9a", grad: [...at(0, -30), ...at(40, 30)], hard: 0.6, ink: INK, inkW: 6, rim: "#ffffff", rimW: 5, rimDir: [0, -1], wob: 0 };
  P.fill([at(-10, -26), at(-70, -62), at(-130, -70, 1), at(-70, -40), at(-14, -12)], { ...o, col: "#ffe9a0", col2: "#c8802a" }); P.fill([at(-20, 20), at(30, 18), at(96, 34), at(108, 44, 1), at(60, 56), at(-10, 44)], o); P.fill([at(-30, -28), at(20, -44), at(60, -22), at(120, -14), at(136, 2), at(118, 14), at(40, 18), at(-30, 24)], o); for (let i = 0; i < 4; i++) P.fill([at(48 + 20 * i, 14, 1), at(58 + 20 * i, 32, 1), at(64 + 20 * i, 14, 1)], { col: "#ffffff", ink: INK, inkW: 2.5, wob: 0 }); P.fill([at(24, -18, 1), at(44, -26), at(62, -12, 1), at(42, -8)], { col: SUN, ink: INK, inkW: 3, wob: 0 }); for (const k of [-1, 1]) P.line([at(118, 0), at(100, 40 * k), at(20, 74 * k + 10 * Math.sin(t * 9)), at(-60, 60 * k)], [6, 7, 5, 0], "#dff0ff", { wob: 0 });
}
const mark = (P, x, y, k, col = SUN) => { P.fill([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * 0.785 + 0.39, r = (i % 2 ? 0.36 : 1) * 34 * k; return [x + r * Math.cos(a), y + r * Math.sin(a), 1]; }), { col, ink: INK, inkW: 4, wob: 0 }); };

const dock = (F, t) => H.open(F, t, { pup: PUP, tint: [0.22, 0.08, 0.4], beam: [1.5, 1, 0.5], mark: (P, g, Y) => { star(P, PUP[0], Y, 170 * outBack(ramp(0.45, 0.9, t)) + 1, t * 0.9, { sq: 0.36, w: 4.5, a: g }); for (let i = 0; i < 7; i++) { const a = i * 0.898 + t * 1.6; P.fill(oval(PUP[0] + 210 * Math.cos(a), Y + 76 * Math.sin(a) - 20 * g, 11 * g + 0.1, 11 * g + 0.1, 14), { col: i % 2 ? VOLT : SUN, ink: INK, inkW: 3, wob: 0 }); } } });
const rise = (F, t) => H.rise(F, t, { hero: K, bg: "#7a2ae0", fg: "#ffd86a", eye: [2.6, 2, 0.6] });
function reveal(F, t) { const u = ramp(2.5, 3.8, t); sea(F, t, { hz: 520 }); F.cels((P) => { ship(P, 190, 500, 0.62, t, 1); ship(P, 1130, 480, 0.46, t, 3); }); F.cels((P) => { K.body(P); K.head(P, { t: twos(t), yaw: 0.1, pitch: 0.02, dy: 3, wind: 5, grin: 0.9 }); }, { x: 640, y: mix(320, 290, u), zoom: mix(0.86, 0.98, outCubic(u)), roll: -0.02 }); return say({ zoomBlur: kick(t, 2.5, 0.1, 12) }); }
function rises(F, t) { const u = ramp(3.8, 5.3, t), up = outCubic(ramp(3.9, 4.9, t)); sea(F, t, { hz: 470, storm: 1, flash: 0.35 * (nth(t, 0) % 5 === 0) }); F.cels((P) => { P.with((x, y) => [x, y + 520 * (1 - up)], () => giant(P, t, { reach: up })); P.fill([[-80, 600], [200, 580], [420, 604], [700, 584], [960, 604], [1360, 580], [1360, 820], [-80, 820]], { col: "#2a2a90", col2: "#0a0830", grad: [600, 580, 640, 740], ink: INK, inkW: 7 }); for (let i = 0; i < 26; i++) { const v = (t * 1.2 + hash(i)) % 1; P.fill(oval(80 + 1120 * hash(i + 3), 610 - 190 * v * (1 - v) * 4 * hash(i + 5), 10 + 18 * hash(i), 9 + 14 * hash(i)), { col: "#dfe8ff", ink: INK, inkW: 3, a1: 1 - v * 0.5, wob: 0 }); } ship(P, 640, 610, 0.42, t, 2); }, { zoom: 1 + 0.06 * u, y: 380 }); return say({ bloom: 0.45, flash: kick(t, 3.8, 0.4) }); }
function laugh(F, t) { const u = ramp(5.3, 6.4, t), b = Math.abs(Math.sin(t * 16)); sea(F, t, { hz: 600, storm: 1, flash: 0.3 * (nth(t, 0) % 4 === 0) }); F.cels((P) => { K.body(P); K.head(P, { t: t * 2, pitch: -0.1, dy: 4 - 6 * b, open: 0.9, wind: 7, over: (D) => maw(D, 0.86 + 0.18 * b, ["#f8e6d2", "#c0a08c"]) }); }, { x: 640, y: 290, zoom: mix(0.96, 1.08, u) }); return say({ bloom: 0.4, flash: kick(t, 5.3, 0.3) }); }
const look = (F, t) => H.eye(F, t, { t0: 6.4, t1: 7.0, hero: K, bg: "#1c0c5a", fg: "#ffd86a", o: { wind: 6 } });
function wear(F, t) {
  const f = Math.floor((t - 7) * 24 + 0.01), hit = f < 6, k = outBack(ramp(7.25, 7.6, t)), u = ramp(7.25, 8.5, t), n = nth(t, 0); if (hit) H.cards(F, f % 2 ? "#0c1450" : "#ffffff", f % 2 ? "#8ac8ff" : "#0c1450", f * 9, 80); else sea(F, t, { hz: 600, storm: 1, eye: 1, flash: 0.35 + 0.3 * (n % 2) });
  F.cels((P) => { if (!hit) star(P, 640, 260, 380, t * 0.7, { w: 6, col: VOLT }); const D = hit ? flat(P, f % 2 ? "#ffffff" : "#0c1450") : P; K.body(D); K.head(D, { t: twos(t), pitch: 0.05, wind: 8, ...equip(hit ? 0.4 : k) }); }, { x: 640, y: 282, zoom: 0.9 + 0.1 * u }); if (!hit) F.cels((P) => { for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; arc(P, [640 + s * (220 + 60 * hash(n + i)), 560 * hash(n + i + 3)], [640 + s * 700, 640 * hash(n + i + 6)], 7, n * 9 + i * 5, 90); } }); return say({ bloom: hit ? 0.1 : 0.45, flash: kick(t, 7.25, 0.6) });
}
// a road drawn round the sky: turn one, then turn two. The camera holds, so the miss and the meeting are at the same place
function round(F, t) {
  const two = t >= 10.3, th = two ? mix(6.283, 12.566, smooth(10.3, 11.5, t)) : 6.283 * smooth(8.5, 9.8, t), shut = two && t >= 11.5; sea(F, t, { hz: 560, storm: 1, eye: 1, flash: shut ? 0.8 : 0.12, cam: { y: 372 } });
  F.cels((P) => { P.fill([[-80, 640], [1360, 640], [1360, 800], [-80, 800]], { col: "#0a0830", wob: 0 }); dragon(P, Math.max(0.05, th), t); const a = road(0), b = road(6.283); mark(P, ...a, 1 + 0.2 * Math.sin(t * 9)); if (t > 9.75 && !shut) { mark(P, ...b, 0.9, VIO); for (let i = 1; i < 7; i++) P.fill(oval(mix(a[0], b[0], i / 7), mix(a[1], b[1], i / 7), 5, 5, 8), { col: SUN, wob: 0 }); } if (shut) { for (let i = 0; i < 3; i++) { const v = ((t - 11.5) * 2 + i / 3) % 1; P.line(loop(oval(...a, 40 + 420 * v, 30 + 260 * v, 36)), [14 * (1 - v), 14 * (1 - v)], [2.6, 2.4, 2], { wob: 0 }); } burst(P, t - 11.5, ...a, 40, 1000, "#fff0b0", 4); }
    P.with((x, y) => [640 + (x - 640) * 0.44, 600 + (y - 330) * 0.44, 0.44], () => { const D = flat(P, "#0a0830"); K.body(D); K.head(D, { t: twos(t), wind: 7, ...equip() }); }); }, { zoom: 1.0, y: 366 });
  return say({ bloom: 0.45, flash: Math.max(kick(t, 8.5, 0.4), kick(t, 10.3, 0.25), kick(t, 11.5, 0.7)) });
}
function strike(F, t) {
  const f = Math.floor((t - 11.9) * 24 + 0.01), hit = f < 5, u = ramp(12.1, 13.0, t), n = nth(t, 0); if (hit) H.cards(F, f % 2 ? "#ffffff" : INK, f % 2 ? INK : "#8ac8ff", f * 9, 100, 640, 240); else sea(F, t, { hz: 520, storm: 1, eye: 1, flash: 0.6 + 0.3 * (n % 2), a: VOLT, aa: 0.2 });
  F.cels((P) => { const D = hit ? flat(P, f % 2 ? INK : "#ffffff") : lowkey(P, [0.9, 1, 1.4]); P.with((x, y) => [x + (hit ? 0 : 7 * Math.sin(t * 90)), y + 150 * u * u], () => giant(D, t * 2, { c: 1 + u, reach: 1 })); if (!hit) { P.fill([[560, -60], [720, -60], [800, 700], [480, 700]], { col: [0.4, 1.1, 2.6], add: 1, soft: 90, a1: 0.8 * (1 - 0.5 * u), wob: 0 }); arc(P, [640, -60], [640, 420], 30 * (1 - 0.6 * u), n * 9, 90); for (let i = 0; i < 6; i++) arc(P, [640, 80 + 40 * i], [640 + (i % 2 ? 1 : -1) * (320 + 300 * hash(n + i)), 200 + 80 * i], 10 * (1 - 0.6 * u), n * 5 + i * 7, 110); burst(P, t - 12.1, 640, 260, 50, 1100, "#dff0ff", 5); } }, { zoom: 1.06 + 0.06 * u, y: 340 }); return say({ bloom: hit ? 0.1 : 0.4, zoomBlur: hit ? 0 : 0.03, flash: Math.max(kick(t, 12.1, 0.7), smooth(12.9, 13, t)) });
}
// above the water the ring is broken; under it, it closed
function below(F, t) {
  const u = ramp(13.0, 14.9, t), k = smooth(13.2, 14.3, t); F.sky("TR_DEEP", { t, b: [330, k, 0, 0], y: 360 + 20 * u });
  F.cels((P) => { const top = Array.from({ length: 30 }, (_, i) => { const a = 3.3 + (i / 29) * 2.1; return [640 + 300 * Math.cos(a), 330 + 210 * Math.sin(a)]; }); P.line(top, [0, 12, 12, 0], "#fff0c0", { a1: 1 - 0.4 * k, wob: 0 }); for (let i = 0; i < 10; i++) P.fill(oval(900 + 34 * i * 0.6, 300 - 40 * hash(i) + 60 * k * hash(i + 3), 6, 6, 8), { col: "#fff0c0", ink: INK, inkW: 2, a1: 1 - k, wob: 0 });
    const n = 72, ring = Array.from({ length: n + 1 }, (_, i) => { const a = -1.57 + (i / n) * 6.2832; return [640 + 380 * Math.cos(a), 530 + 116 * Math.sin(a)]; }).slice(0, 2 + Math.floor((n - 1) * k)); P.line(ring, [40, 40], [0.1, 0.5, 1.6], { add: 1, soft: 24, a1: 0.8, wob: 0 }); P.line(ring, [18, 18], INK, { wob: 0 }); P.line(ring, [11, 11], [1.4, 2.4, 2.8], { wob: 0 }); if (k >= 1) mark(P, 640, 414, 1.3 * outBack(ramp(14.3, 14.5, t)));
    const y = 330 + 200 * u; P.with((a, b) => [640 + (a - 640) * 0.3 * Math.cos(0.3) - (b - 230) * 0.3 * Math.sin(0.3), y + (a - 640) * 0.3 * Math.sin(0.3) + (b - 230) * 0.3 * Math.cos(0.3), 0.3], () => { P.fill([[640, 80], [560, 100], [522, 190], [540, 300], [600, 370], [640, 386, 1], [680, 370], [740, 300], [758, 190], [720, 100]], { col: "#fff6ec", col2: "#8c7ea8", grad: [540, 110, 740, 340], ink: INK, inkW: 14, wob: 0 }); for (const m of sides) P.fill(m([[616, 214, 1], [580, 186], [542, 200, 1], [566, 238]]), { col: "#0c0616", wob: 0 }); P.line([[640, 80, 1], [624, 160, 1], [660, 220, 1], [630, 300, 1], [650, 380, 1]], [10, 16, 10], INK, { wob: 0 }); }); for (let i = 0; i < 16; i++) { const v = (t * 0.5 + hash(i)) % 1; P.line(loop(oval(600 + 90 * hash(i + 2), y - 260 * v + 30, 4 + 8 * hash(i), 4 + 8 * hash(i), 12)), [3, 3], "#dff8ff", { a1: 1 - v, wob: 0 }); } }, { y: 360 + 20 * u }); return say({ bloom: 0.4, flash: kick(t, 13, 0.7, 5) });
}
const still = (F, t) => { sea(F, t, { hz: 560 }); F.cels((P) => { ship(P, 1110, 540, 0.6, t, 1); ship(P, 170, 530, 0.44, t, 3); }); return H.still(F, t, { hero: K, z: 1.02, mote: SUN, o: { wind: 5, grin: 0.8 } }); };
const home = (F, t) => H.home(F, t, { hero: K, pup: PUP, tint: [0.22, 0.08, 0.4], light: [1.3, 1, 0.8], glow: [0.9, 0.5, 1.2], spark: "#ffd97a" });

export const SHOTS = [[0, dock], [1.95, rise], [2.5, reveal], [3.8, rises], [5.3, laugh], [6.4, look], [7, wear], [8.5, round], [11.9, strike], [13, below], [14.9, still], [16, home]];
export const HITS = [[1.95, 16], [2.5, 12, 0.2], [3.9, 22, 0.8], [5.3, 14, 0.8], [6.4, 10], [7, 40, 0.3], [7.25, 34, 0.7], [8.5, 14, 0.4], [10.3, 14, 0.4], [11.5, 34, 0.3], [11.9, 60, 0.7]];

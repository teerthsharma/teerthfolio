// The last-door film: the overlord of the great tomb. Every door of it stands open and raiders pour through; he crushes a heart, lets the clock run
// out, raises the rings, and the doors slam shut in one wave until a single one is left. Air, props and shots, in film time.
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as H from "./hero-film.js";
import { flat, knife, LOOK, motes, nth, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import { INK } from "./instinct-seal.js";
import { MORE } from "./parody-heads-2.js";

const PUP = [643, 610], A = H.wear(MORE.ainz), VIO = [1.1, 0.4, 2.2], SEA = [0.3, 1.2, 2.6];
// uB.x walk down the hall, uB.y how lit; the throne hall of the tomb
const HALL = glsl`
void main() {
  vec2 p = (sheet() - vec2(640., 330.)) / 330.; float z0 = uB.x; vec3 c = vec3(.02, .01, .06); float best = 1e9;
  vec3 d = normalize(vec3(p, 1.25)); float tw = 1.55 / max(abs(d.x), 1e-3), tf = (d.y > 0. ? .85 : 2.4) / max(abs(d.y), 1e-3), t = min(tw, tf); vec3 q = d * t; float z = q.z + z0, fog = exp(-t * .13);
  if (tf < tw) { if (d.y > 0.) { float m = smoothstep(.36, .33, abs(q.x)); c = mix(vec3(.09, .05, .2) * (.6 + .8 * step(.5, fract(z * .5)) * step(.0, 1.)), vec3(.62, .03, .1), m); c += vec3(1.1, .7, .2) * smoothstep(.02, .0, abs(abs(q.x) - .345)); c += vec3(.5, .3, .9) * pow(noise(vec2(q.x * 3., z * 2.)), 3.) * .3; } else c = vec3(.05, .03, .14) * (.6 + .6 * noise(vec2(q.x * 2., z))); }
  else { float u = fract(z / 1.6), i = floor(z / 1.6), col = smoothstep(.36, .3, abs(u - .5)), y = q.y; c = mix(vec3(.05, .025, .14), vec3(.26, .17, .5), col * (1. - .7 * smoothstep(-.1, .34, u - .5))); c *= .75 + .4 * noise(vec2(z * 6., y * 4.)); float b = step(abs(u - .02) , .16) * step(-1.7, y) * step(y, .1 + .12 * cos((u - .02) * 9.)); c = mix(c, vec3(.42, .06, .5) * (.7 + .5 * sin(u * 60.) * .3), b); c += b * vec3(1.1, .75, .25) * smoothstep(.03, .01, abs(length(vec2(u - .02, (y + .8) * .6)) - .09)); c += vec3(1., .7, .25) * smoothstep(.04, .0, abs(y + 1.72)) * .7; }
  c = mix(vec3(.16, .06, .42), c, fog); for (int k = 0; k < 6; k++) { float zz = (float(k) + .5) * 1.6 - mod(z0, 1.6); if (zz < .25) continue; vec2 s = vec2(0., -1.35) / zz * 1.25; float r = length((p - s) * vec2(1., 1.6)) * zz; c += vec3(1.5, 1., .45) * exp(-r * 5.) * .8; }
  o = vec4(c * uB.y * (.93 + .14 * fbm(sheet() * vec2(.06, .3))), 1);
}`;
const WALL = glsl`
void main() { vec2 p = sheet(), g = vec2(p.x / 92. + .5 * mod(floor(p.y / 46.), 2.), p.y / 46.), f = fract(g); float h = hash(floor(g)); vec3 c = mix(vec3(.16, .1, .36), vec3(.05, .03, .16), p.y / 720.) * (.75 + .5 * h) * (.7 + .5 * fbm(p * .02)); c *= .55 + .45 * smoothstep(0., .06, f.x) * smoothstep(0., .1, f.y); c += uA.rgb * uA.a * .3; o = vec4(c, 1); }`;
export function air(F) { F.shader("LD_HALL", HALL); F.shader("LD_WALL", WALL); }
const hall = (F, t, o = {}) => F.sky("LD_HALL", { t, b: [o.z ?? t * 0.25, o.lit ?? 1, 0, 0], ...o.cam });

// a circle of his magic: rings, ticks, a star. sq squashes it flat on the ground
export function circle(P, x, y, r, rot, col, { sq = 1, w = 5, n = 7, a = 1 } = {}) {
  const at = (q, k) => [x + r * k * Math.cos(q), y + r * k * sq * Math.sin(q)], L = (q, ww) => P.line(q, [ww, ww], col, { wob: 0, a1: a });
  for (const [k, ww] of [[1, w], [0.9, w * 0.5], [0.62, w * 0.7], [0.3, w * 0.5]]) L(Array.from({ length: 49 }, (_, i) => at(i * 0.1309, k)), ww);
  L(Array.from({ length: n * 2 + 1 }, (_, i) => [...at(rot + (i * 6.2832 * 3) / n, 0.62), 1]).slice(0, n + 1), w * 0.6);
  for (let i = 0; i < 28; i++) { const q = -rot * 0.7 + i * 0.2244, h = hash(i); L([[...at(q, 0.68), 1], [...at(q + 0.05 * (h - 0.5), 0.76), 1], [...at(q + 0.09 * h, 0.84), 1]], w * 0.6); if (h > 0.4) L([[...at(q - 0.05, 0.76), 1], [...at(q + 0.07, 0.77), 1]], w * 0.5); }
}
// one arched door of the wall. open 1 to 0
function door(P, x, y, k, open, i, t) {
  const at = (a, b, c) => [x + a * k, y + b * k, ...(c ? [1] : [])], arch = (w, h) => [at(-w, 0, 1), at(-w, -h * 0.6), at(-w * 0.7, -h * 0.88), at(0, -h), at(w * 0.7, -h * 0.88), at(w, -h * 0.6), at(w, 0, 1)];
  P.fill(arch(66, 178), { col: "#7a66b4", col2: "#2a1c54", grad: [...at(-60, -170), ...at(50, 0)], hard: 0.7, ink: INK, inkW: 5 * k, wob: 0 });
  P.fill(arch(50, 158), { col: open > 0.02 ? [1.9, 1.05, 0.35] : "#1a0f34", col2: open > 0.02 ? [1.1, 0.32, 0.1] : "#1a0f34", grad: [...at(0, -150), ...at(0, 0)], ink: INK, inkW: 4 * k, wob: 0 });
  if (open > 0.3 && hash(i + 3) > 0.25) { const s = 6 * Math.sin(t * 7 + i), q = hash(i) > 0.5 ? 1 : -1; P.fill([at(-20, 0), at(-24, -52), at(-14, -76 + s * 0.4), at(-10, -98 + s * 0.4), at(10, -98 + s * 0.4), at(14, -76 + s * 0.4), at(24, -52), at(20, 0)], { col: "#1a0a18", wob: 0 }); P.line([at(18 * q, -62), at(38 * q, -92 + s)], [7 * k, 4 * k], "#1a0a18", { wob: 0 }); P.fill([at(38 * q - 7, -92 + s), at(38 * q, -122 + s, 1), at(38 * q + 7, -92 + s)], { col: [2.6, 1.6, 0.5], wob: 0 }); }
  const w = 50 * (1 - open); if (w > 2) for (const s of [-1, 1]) { P.fill([at(s * 50, 0, 1), at(s * 50, -98), at(s * mix(50, 30, 1 - open), -mix(100, 140, 1 - open)), at(s * (50 - w), -mix(98, 158, 1 - open), 1), at(s * (50 - w), 0, 1)], { col: "#8a4a1e", col2: "#3a180a", grad: [...at(-50, -140), ...at(50, 0)], hard: 0.8, ink: INK, inkW: 4 * k, wob: 0 }); for (const b of [-24, -70, -116]) P.fill(oval(...at(s * (50 - w * 0.5), b), 5 * k * (w / 50), 5 * k, 8), { col: "#ffcf5a", wob: 0 }); }
}
const DOORS = Array.from({ length: 27 }, (_, i) => [80 + 140 * (i % 9), 236 + 214 * Math.floor(i / 9), i]);
const wall = (F, t, open, cam) => { F.sky("LD_WALL", { t, a: [2, 0.8, 0.3], aa: 0.4 * open(13), ...cam }); F.cels((P) => DOORS.forEach(([x, y, i]) => door(P, x, y, 1.02, open(i), i, t)), cam); };
// his hand of bone, palm to us, closing round what it holds
function bones(P, x, y, k, c) {
  const at = (a, b) => [x + a * k, y + b * k], B = (a, b, w) => { P.line([a, b], [w * k * 2.4 + 9, w * k * 1.7 + 9, w * k * 2.2 + 9], INK, { wob: 0 }); P.line([a, b], [w * k * 2.4, w * k * 1.7, w * k * 2.2], "#f4ead0", { wob: 0 }); for (const q of [a, b]) P.fill(oval(...q, w * k * 1.35, w * k * 1.35, 10), { col: "#f4ead0", col2: "#a8987c", grad: [q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8], ink: INK, inkW: 3, wob: 0 }); };
  P.fill([at(-90, 330), at(90, 330), at(190, 760), at(-190, 760)], { col: "#3c2c5c", col2: "#120a20", grad: [...at(-90, 340), ...at(100, 500)], hard: 0.6, ink: INK, inkW: 8 }); P.line([at(-104, 336), at(104, 336)], [26, 26], "#ffcf5a"); for (const s of [-24, 24]) B(at(s * 0.8, 340), at(s, 200), 17);
  for (let i = 0; i < 4; i++) { const u = -96 + 64 * i, a = at(u * 0.5, 196), b = at(u, 60), q = at(mix(u * 1.25, u * 1.05, c), mix(-50, -46, c)), r = at(mix(u * 1.4, u * 0.66, c), mix(-140, -84, c)), e = at(mix(u * 1.5, u * 0.34, c), mix(-214, -36, c)); B(a, b, 14); B(b, q, 13); B(q, r, 11); B(r, e, 9); }
  const T = [at(-60, 190), at(-150, 110), at(mix(-196, -150, c), 30), at(mix(-206, -60, c), mix(-40, 16, c))]; for (let i = 0; i < 3; i++) B(T[i], T[i + 1], 14 - i * 2);
}
const heart = (P, x, y, k, glow) => { P.fill(oval(x, y, 150 * k, 140 * k), { col: [2, 0.1, 0.16], add: 1, soft: 90 * k, a1: 0.7 * glow, wob: 0 }); P.fill([[x, y - 46 * k], [x - 40 * k, y - 80 * k], [x - 84 * k, y - 50 * k], [x - 78 * k, y + 14 * k], [x - 20 * k, y + 86 * k, 1], [x + 56 * k, y + 40 * k], [x + 86 * k, y - 30 * k], [x + 50 * k, y - 76 * k]], { col: [2.0, 0.16, 0.22], col2: "#7a0418", grad: [x - 60 * k, y - 70 * k, x + 50 * k, y + 60 * k], hard: 0.5, ink: INK, inkW: 7 }); for (const [a, b, c, d] of [[-10, -50, -20, -128], [22, -56, 40, -118], [-40, -60, -76, -110]]) { P.line([[x + a * k, y + b * k], [x + c * k, y + d * k]], [32 * k, 24 * k], INK, { wob: 0 }); P.line([[x + a * k, y + b * k], [x + c * k, y + d * k]], [22 * k, 15 * k], "#d0283c", { wob: 0 }); } P.line([[x - 60 * k, y - 30 * k], [x - 20 * k, y + 6 * k], [x - 24 * k, y + 50 * k]], [0, 7 * k, 0], "#5a0010", { wob: 0 }); P.line([[x - 58 * k, y - 48 * k], [x - 34 * k, y - 60 * k]], [0, 10 * k, 0], "#ffd0d0", { wob: 0 }); };
// the clock behind him; h its hour, 0 to 12
function clock(P, x, y, r, h) {
  P.fill(oval(x, y, r, r, 40), { col: "#2a1650", col2: "#0a0418", grad: [x, y - r, x, y + r], ink: INK, inkW: 10, wob: 0 }); const ring = (k, w, c) => P.line(Array.from({ length: 61 }, (_, i) => [x + r * k * Math.cos(i * 0.10472), y + r * k * Math.sin(i * 0.10472)]), [w, w], c, { wob: 0 });
  ring(0.98, 20, "#ffcf5a"); ring(0.94, 5, "#8a5410"); ring(0.72, 5, "#ffcf5a"); ring(0.2, 5, "#ffcf5a");
  for (let i = 0; i < 12; i++) { const a = (i + 1) * 0.5236 - 1.5708, on = h >= i + 1, c = on ? [2.4, 0.4, 0.3] : "#e8d9a0"; const n = [1, 2, 3, 2, 1, 2, 3, 4, 2, 1, 2, 3][i]; for (let j = 0; j < n; j++) { const b = a + (j - (n - 1) / 2) * 0.075; P.line([[x + r * 0.77 * Math.cos(b), y + r * 0.77 * Math.sin(b)], [x + r * 0.89 * Math.cos(b), y + r * 0.89 * Math.sin(b)]], [9, 9], c, { wob: 0 }); } }
  for (const [a, l, w] of [[h * 0.5236 - 1.5708, 0.5, 20], [h * 6.2832 - 1.5708, 0.8, 13]]) { const c = Math.cos(a), s = Math.sin(a), q = [[x - 40 * c, y - 40 * s, 1], [x + r * l * 0.6 * c - w * s, y + r * l * 0.6 * s + w * c], [x + r * l * c, y + r * l * s, 1], [x + r * l * 0.6 * c + w * s, y + r * l * 0.6 * s - w * c]]; P.fill(q, { col: "#fff0b0", col2: "#c4851a", grad: [x, y, x + r * c, y + r * s], ink: INK, inkW: 5, wob: 0 }); } P.fill(oval(x, y, 16, 16), { col: "#ffcf5a", ink: INK, inkW: 4 });
}
// a raider at the threshold: hood, a drawn knife, a lantern under the chin
function raider(P, t, s) {
  P.fill([[640, 380], [470, 430], [330, 520], [280, 800], [1000, 800], [950, 520], [810, 430]], { col: "#6a4a3a", col2: "#1c100e", grad: [480, 440, 860, 700], hard: 0.6, ink: INK, inkW: 7, rim: "#ffb05a", rimW: 9, rimDir: [0, 1] });
  P.fill([[640, 40], [530, 80], [470, 190], [470, 330], [540, 430], [740, 430], [810, 330], [810, 190], [750, 80]], { col: "#7a5644", col2: "#241410", grad: [520, 90, 780, 380], hard: 0.6, ink: INK, inkW: 7 }); P.fill([[640, 120], [560, 150], [530, 230], [548, 330], [640, 390], [732, 330], [750, 230], [720, 150]], { col: "#1a0c0e", ink: INK, inkW: 5 });
  for (const q of [-1, 1]) { const x = 640 + 48 * q; P.fill([[x - 30, 236], [x, 214], [x + 30, 236], [x, 256]], { col: "#fff4e0", ink: INK, inkW: 4, wob: 0 }); P.fill(oval(x + 5 * Math.sin(t * 2 + s), 236, 9, 12), { col: "#2a1408", wob: 0 }); } for (const q of [-1, 1]) P.line([[640 + 14 * q, 226], [640 + 92 * q, 196]], [6, 12], "#1a0c0e", { wob: 0 }); P.fill([[588, 308, 1], [640, 322], [692, 308, 1], [676, 344], [640, 354], [604, 344]], { col: "#fff4e0", ink: INK, inkW: 4, wob: 0 }); for (let i = 1; i < 6; i++) P.line([[588 + 17 * i, 312], [590 + 17 * i, 350]], [3, 3], INK, { wob: 0 }); knife(P, 850, 300, -1.9, 250); P.fill(oval(640, 500, 260, 160), { col: [1.4, 0.6, 0.2], add: 1, soft: 120, a1: 0.35, wob: 0 });
}
const say = (o) => ({ ...LOOK, ...o });

const dock = (F, t) => H.open(F, t, { pup: PUP, tint: [0.16, 0.04, 0.34], beam: [1.1, 0.5, 1.9], mark: (P, g, Y) => circle(P, PUP[0], Y, 170 * outBack(ramp(0.45, 0.85, t)) + 1, t * 1.4, VIO, { sq: 0.36, w: 4, a: g }) });
const rise = (F, t) => H.rise(F, t, { hero: A, bg: "#6a1ed0", fg: "#e0b0ff", eyes: false });
function reveal(F, t) {
  const u = ramp(2.5, 3.8, t); hall(F, t, { z: 0.6 * u });
  F.cels((P) => circle(P, 640, 210, 300, t * 0.4, VIO, { w: 5, a: 0.8 * smooth(2.6, 3, t) }));
  F.cels((P) => { A.body(P); A.head(P, { t: twos(t), pitch: 0.03, dy: 3 }); }, { x: 640, y: mix(330, 308, u), zoom: mix(0.86, 1.0, outCubic(u)) });
  motes(F, t, VIO, 50); return say({ zoomBlur: kick(t, 2.5, 0.1, 12) });
}
const kick = H.kick;
const pour = (F, t) => { const u = ramp(3.8, 5, t); wall(F, t, () => 1, { x: 640, y: 360, zoom: mix(1.5, 1.0, outCubic(u)) }); return say({ bloom: 0.45 }); };
function raiders(F, t) { const u = ramp(5, 5.9, t); F.sky("LD_WALL", { t, a: [2, 0.8, 0.3], aa: 0.6 }); F.cels((P) => { for (const [x, k, s] of [[250, 0.62, 1], [1030, 0.62, 2], [640, 0.92, 0]]) P.with((a, b) => [x + (a - 640) * k, 360 + (b - 330) * k + (1 - k) * 30 + 8 * Math.sin(t * 8 + s), k], () => raider(s ? lowkey(P, [0.72, 0.6, 0.7]) : P, t, s)); }, { zoom: 1 + 0.08 * u }); return say({ bloom: 0.4 }); }
const look = (F, t) => H.eye(F, t, { t0: 5.9, t1: 6.7, hero: A, bg: "#2a0a5a", fg: "#a05aff", x: 640, y: 216, o: { yaw: 0, open: mix(0.2, 1.2, outBack(ramp(5.95, 6.25, t))) } });
function grasp(F, t) {
  const c = outBack(ramp(7.35, 7.5, t)), f = Math.floor((t - 7.5) * 24 + 0.01), beat = 1 + 0.12 * Math.max(0, Math.sin(t * 16)) * (1 - c), hit = f >= 0 && f < 5;
  if (hit) H.cards(F, f % 2 ? "#ffffff" : "#d0061e", f % 2 ? INK : "#ffffff", f * 9, 170); else { F.cels((P) => { P.fill(SHEET, { col: "#1c0830", wob: 0 }); rays(P, 640, 300, 60, 330, t > 7.5 ? "#e01030" : "#6a1ed0", nth(t, 6.7) * 7, 0.02); }); }
  F.cels((P) => { const D = hit ? flat(P, f % 2 ? "#12041a" : "#2a0008") : P; if (c < 0.6) heart(D, 640, 262, 1.05 * beat, 1); bones(D, 640, 330, 1.02, c); if (t >= 7.5) burst(P, t - 7.5, 640, 270, 70, 1000, "#ff2a4a", 5); }, { zoom: 1.02 + 0.1 * ramp(6.7, 7.5, t) + 0.1 * c, y: 350 });
  return say({ bloom: hit ? 0.1 : 0.5, flash: kick(t, 7.7, 0.4), grain: 0.04 });
}
function hour(F, t) {
  const u = ramp(8.2, 10, t), h = 12 * inCubic(ramp(8.2, 9.8, t)); hall(F, t, { z: 3, lit: 0.75 });
  F.cels((P) => { circle(P, 640, 250, 470, -t * 0.5, VIO, { w: 5, a: 0.7 }); clock(P, 640, 250, 330, h); }); F.cels((P) => { A.body(P); A.head(lowkey(P, [0.86, 0.8, 1]), { t: twos(t), pitch: 0.02, dy: 3 }); }, { x: 640, y: 120, zoom: mix(0.72, 0.78, u) });
  return say({ bloom: 0.5, flash: Math.max(smooth(9.9, 10, t), kick(t, 8.2, 0.4)), vig: 0.5 });
}
function rings(F, t) {
  const u = ramp(10, 11.4, t); hall(F, t, { z: 5, lit: 0.6 });
  const R = (P, front) => { for (let i = 0; i < 7; i++) { const k = outBack(ramp(10 + 0.09 * i, 10.35 + 0.09 * i, t)), y = 640 - 96 * i; if (k > 0) P.line(Array.from({ length: 25 }, (_, j) => { const a = (front ? 0 : 3.1416) + j * 0.1309; return [640 + k * 560 * Math.sqrt(1 - (i / 7.6) ** 2) * Math.cos(a), y + k * 90 * Math.sin(a)]; }), [7, 7], SEA, { wob: 0 }); if (k > 0) for (let j = 0; j < 22; j++) { const a = (front ? 0 : 3.1416) + ((j / 22 + t * 0.12 * (i % 2 ? 1 : -1) + 9) % 1) * 3.1416, r = 560 * Math.sqrt(1 - (i / 7.6) ** 2) * k, x = 640 + r * Math.cos(a), yy = y + 90 * k * Math.sin(a), g = hash(i * 31 + j); P.line([[x - 10, yy - 34, 1], [x + 12 * g, yy - 50, 1], [x + 10, yy - 26, 1], [x - 8 * g, yy - 16, 1]], [4, 4], [0.5, 1.6, 2.8], { wob: 0 }); } } };
  F.cels((P) => R(P, false)); F.cels((P) => { A.body(P); A.head(P, { t: twos(t), pitch: -0.06, dy: 2 }); }, { x: 640, y: 236, zoom: 0.8 }); F.cels((P) => R(P, true)); motes(F, t, SEA, 90);
  return say({ bloom: 0.65, zoomBlur: 0.03 * u, flash: Math.max(kick(t, 10, 0.7), smooth(11.3, 11.4, t)) });
}
// the wave of doors, from the edges in to the one in the middle
const REACH = DOORS.map(([x, y]) => 1 - Math.hypot((x - 640) / 640, (y - 360) / 420) / 1.45);
function slam(F, t) { const v = ramp(11.4, 13.0, t); wall(F, t, (i) => (i === 13 ? 1 : 1 - inCubic(ramp(REACH[i] - 0.08, REACH[i] + 0.04, v * 1.05))), { x: 640, y: mix(360, 330, v), zoom: mix(1.0, 1.32, inCubic(v)) }); return say({ bloom: 0.4, zoomBlur: 0.02 * v }); }
function one(F, t) {
  const u = ramp(13, 14.9, t); F.sky("LD_WALL", { t, a: [1, 0.5, 0.2], aa: 0.1 });
  F.cels((P) => { door(P, 640, 640, 3.4, 1, 0, 0); P.fill([[470, 640], [810, 640], [1180, 760], [100, 760]], { col: [1.7, 0.9, 0.3], add: 1, soft: 40, a1: 0.7, wob: 0 }); });
  F.cels((P) => { const D = flat(P, "#0c0418"); A.body(D); A.head(D, { t: twos(t) }); for (const s of [-1, 1]) P.fill(oval(640 + 73 * s, 215, 9, 9), { col: [3, 0.4, 0.3], wob: 0 }); }, { x: 640, y: 210 + 20 * u, zoom: 0.72 }); motes(F, t, [2, 1.2, 0.4], 60);
  return say({ bloom: 0.55, vig: 0.5, flash: kick(t, 13, 0.4) });
}
function still(F, t) { hall(F, t, { z: 8 }); F.cels((P) => P.fill(oval(640, 300, 420, 330), { col: [0.1, 1.2, 0.5], add: 1, soft: 160, a1: 0.4 * smooth(15.1, 15.4, t), wob: 0 })); return H.still(F, t, { hero: A, z: 1.02, mote: [0.3, 1.8, 0.8], o: { yaw: -0.1 } }); }
const home = (F, t) => H.home(F, t, { hero: A, pup: PUP, tint: [0.16, 0.04, 0.34], light: [1.0, 0.7, 1.5], glow: [0.6, 0.2, 1.2], spark: "#d8a0ff" });

export const SHOTS = [[0, dock], [1.95, rise], [2.5, reveal], [3.8, pour], [5, raiders], [5.9, look], [6.7, grasp], [8.2, hour], [10, rings], [11.4, slam], [13, one], [14.9, still], [16, home]];
export const HITS = [[1.95, 16], [2.5, 14, 0.2], [5, 10], [5.95, 12], [7.5, 44, 0.4], [8.2, 12, 0.3], [10, 26, 0.5], [11.4, 14, 1.4], [13, 40, 0.4]];

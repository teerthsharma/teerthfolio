// The six wings film: the one-way boy by day, in the glass city, against the number two and his six white wings. One feather gets through what he had
// assumed; so he looks again, finds how the field really runs, and turns all of it round. Air, props and shots, in film time.
import { burst, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import * as H from "./hero-film.js";
import { flat, LOOK, nth, oval, palm, rays, SHEET } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { arrow, RED } from "./one-way-seal.js";
import { HEROES } from "./parody-heads.js";
import { MORE } from "./parody-heads-2.js";

const PUP = [640, 582], A = H.wear(HEROES.accelerator), T = H.wear(MORE.teitoku), BLUE = [0.3, 0.9, 2.6], { kick } = H, FUR = { col: "#f2eef2", col2: "#a29cb0" };
// the front of a glass tower, seen close. uB: pan, storm, flash; uA: a light
const GLASS = glsl`
void main() {
  vec2 p = sheet(); float k = 1. + (p.x - 640.) * .00035, X = p.x * 1.05 + uB.x, Y = (p.y - 250.) / k + 900.; float r = fract(Y / 150.), fl = floor(Y / 150.); vec3 c;
  if (r < .4) { c = mix(vec3(.34, .4, .62), vec3(.2, .24, .44), r / .4) * (.92 + .1 * step(.02, fract(X / 240.))); c = mix(c, vec3(.7, .85, 1.1), smoothstep(.03, .0, r)); c *= 1. - .5 * smoothstep(.34, .4, r); }
  else { float u = fract(X / 80.), i = floor(X / 80.); vec2 q = vec2(X * .0035 + .3 * hash(vec2(i, fl)), Y * .009) + vec2(uT * .04, 0.); float cl = fbm(q + 1.3 * fbm(q * 2.)); c = mix(vec3(.02, .2, .46), vec3(.08, .56, .86), (r - .4) / .6 + .25 * hash(vec2(i, fl + 3.)) - .1); c = mix(c, vec3(1.15, 1.25, 1.35), smoothstep(.52, .62, cl) * .7); c += vec3(.9, .55, .25) * smoothstep(.86, .9, hash(vec2(i + 7., fl))) * .5; c = mix(c, vec3(.06, .08, .2), step(u, .06)); c *= .55 + .45 * smoothstep(.4, .5, r); }
  c = mix(c, c * vec3(.42, .4, .8), uB.y); c += vec3(.8, .9, 1.2) * uB.z * .4 + uA.rgb * uA.a * .5; o = vec4(c * (.93 + .14 * fbm(p * vec2(.06, .3))), 1);
}`;
// straight up between the towers. uB: vanishing point x, y, storm, turn
const ABOVE = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d), a = atan(d.y, d.x) + uB.w + 3.1416; vec2 q = p * vec2(.002, .0034) + vec2(uT * .04, 0); float cl = fbm(q + 1.5 * fbm(q * 2.)); vec3 c = mix(vec3(.12, .55, 1.4), vec3(.02, .2, .95), smoothstep(0., 700., r)); c = mix(c, vec3(1.7, 1.6, 1.55), smoothstep(.54, .64, cl) * .8); c += vec3(.5, .5, .4) * exp(-r / 150.);
  float w = 6.2832 / 13., i = floor(a / w), u = fract(a / w), R = 300. + 240. * hash(vec2(i, 2.)); if (r > R && hash(vec2(i, 5.)) > .12) { float L = log(r) * 11.; vec2 g = vec2(u * 7., L), e = fract(g); float f = step(.62, u); c = mix(vec3(.06, .4, .72), vec3(.1, .16, .42), f); c += (vec3(.3, .5, .55) + .3 * hash(floor(g) + i)) * step(.14, e.x) * step(.3, e.y) * (.75 - .5 * f); c = mix(c, vec3(1.5, 1.4, 1.2), smoothstep(9., 5., r - R)); }
  c = mix(c, c * vec3(.4, .36, .8), uB.z); c += uA.rgb * uA.a * .5; o = vec4(c * (.94 + .12 * fbm(p * vec2(.06, .3))), 1);
}`;
// the street between them. uB: horizon, storm, flash
const STREET = glsl`
void main() {
  vec2 p = sheet(); float hz = uB.x, y = p.y / hz, S = uB.y; vec2 q = p * vec2(.0018, .0056) + vec2(uT * (.03 + .2 * S), 0); float cl = fbm(q + 1.5 * fbm(q * 2. + 3.)); vec3 c = mix(mix(vec3(.06, .36, 1.15), vec3(.75, 1.1, 1.4), y), mix(vec3(.05, .05, .24), vec3(.5, .4, .95), y), S); c = mix(c, mix(vec3(1.7, 1.55, 1.5), vec3(.2, .16, .5), S), smoothstep(.48, .6, cl) * .9);
  float x = p.x - 640., s = sign(x), z = abs(x) / 640.; for (int i = 4; i >= 0; i--) { float f = float(i), x0 = 110. + 128. * f + 40. * hash(vec2(f, s)), h = (150. + 105. * f) * (.8 + .6 * hash(vec2(f + 3., s))); if (abs(x) > x0 && p.y > hz - h - (abs(x) - x0) * .5 && p.y < hz + 90. * z) { float lx = (abs(x) - x0), v = (hz - p.y) / (.35 + z); vec2 g = vec2(lx / (13. + 5. * f), v / 30.), e = fract(g); vec3 d = mix(vec3(.12, .5, .82), vec3(.07, .15, .42), f / 5.); d += (.12 + .45 * step(.7, hash(floor(g) + f + s))) * step(.18, e.x) * step(.35, e.y) * vec3(.6, .9, 1.); if (s > 0.) d *= .72; d = mix(d, vec3(1.3, 1.3, 1.2), smoothstep(5., 2., lx)); c = mix(d, d * vec3(.42, .36, .85), S); break; } }
  if (p.y > hz) { float e = (p.y - hz) / (720. - hz), Z = 1. / (e + .05), X = x * Z; vec3 g = mix(vec3(.45, .5, .72), vec3(.16, .17, .36), e) * (.85 + .3 * fbm(vec2(X * .01, Z * 3.))); g = mix(g, vec3(1.3, 1.3, 1.2), step(abs(X), 22.) * step(.5, fract(Z * .8))); g = mix(g, vec3(.55, .6, .8), step(1000., abs(X))); if (abs(X) < 1000. || p.y > hz + 90. * z) c = mix(g, g * vec3(.5, .4, .9), S); }
  c += vec3(.7, .8, 1.4) * uB.z * .4 + uA.rgb * uA.a * .5; o = vec4(c * (.94 + .12 * fbm(p * vec2(.06, .3))), 1);
}`;
// two whirlwinds, premultiplied. uB: x of each, grown, how far they lean in
const TWIST = glsl`
vec4 funnel(vec2 p, float cx, float s) {
  float h = 1. - p.y / 650., g = uB.z, w = (30. + 300. * pow(max(h, 0.), 1.25)) * g, x = cx + s * uB.w * h * 170. + 34. * sin(h * 6. + uT * 5. + s) * (.3 + h), v = (p.x - x) / max(w, 1.), rag = .22 * (fbm(vec2(h * 16. - uT * 6., s * 3.)) - .5), al = smoothstep(1., .97, abs(v) + rag) * smoothstep(-.03, .0, h) * step(.02, g);
  float a = asin(clamp(v, -1., 1.)), b = fract(h * 7. + a * .34 * s - uT * 1.6 + .5 * fbm(vec2(a * 1.6 + uT * 5. * s, h * 5.))); vec3 c = mix(vec3(.12, .2, .72), vec3(.3, .62, 1.35), smoothstep(.3, .36, b)); c = mix(c, vec3(1.5, 1.65, 1.8), smoothstep(.7, .74, b) * smoothstep(1., .93, b)); c = mix(c, c * vec3(.35, .32, .6), smoothstep(.1, .2, v * s * -1. - .15)); c = mix(c, vec3(.03, .02, .12), smoothstep(.93, .97, abs(v) + rag)); return vec4(c * al, al); }
void main() { vec2 p = sheet(); vec4 a = funnel(p, uB.x, 1.), b = funnel(p, uB.y, -1.); o = a + b * (1. - a.a); }`;
export function air(F) { F.shader("SW_GLASS", GLASS); F.shader("SW_ABOVE", ABOVE); F.shader("SW_STREET", STREET); F.shader("SW_TWIST", TWIST); }
const sky = (F, name, t, b, o = {}) => F.sky(name, { t, a: o.a ?? [1, 1, 1], aa: o.aa ?? 0, b: [...b, 0, 0, 0].slice(0, 4), ...o.cam });
const say = (o) => ({ ...LOOK, bloom: 0.35, ...o });
const at = (P, x, y, k, draw, r = 0) => P.with((a, b) => { const u = (a - 640) * k, v = (b - 330) * k; return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r), k]; }, draw);

// a feather, quill at (x, y), its point L away along ang
function feather(P, x, y, ang, L, o = {}) {
  const c = Math.cos(ang) * L, s = Math.sin(ang) * L, q = (u, v, k) => [x + c * u - s * v, y + s * u + c * v, ...(k ? [k] : [])], w = o.w ?? 0.1;
  P.fill([q(0, -0.02), q(0.2, -w), q(0.65, -w * 1.1), q(1, 0, 1), q(0.7, w), q(0.24, w * 0.9), q(0, 0.02)], { col: [1.25, 1.25, 1.2], col2: "#b4c4f4", grad: [...q(0.3, -w * 0.4), ...q(0.4, w * 1.6)], hard: 0.6, ink: INK, inkW: Math.max(2, L * 0.016), wob: 0, ...o }); if (L > 60) P.line([q(0.04, 0), q(0.9, 0)], [L * 0.014, 0], "#5c74c0", { wob: 0 });
}
// six wings from his back; k opens them, gone lifts the feathers off
function wings(P, t, k = 1, gone = 0) {
  for (const s of [-1, 1]) for (let w = 0; w < 3; w++) { const base = [-0.98, -0.42, 0.16][w] + 0.05 * Math.sin(t * 2.4 + w), len = [860, 900, 660][w] * k; for (let i = 13; i >= 0; i--) { const u = i / 13, r = len * (0.12 + 0.62 * u), a = base - 0.16 * Math.sin(u * 3.1), f = gone * (300 + 600 * hash(i + w * 20 + s)), fa = a + 6 * (hash(i * 3 + w) - 0.5) * gone, X = 640 + s * (30 + r * Math.cos(a) + f * Math.cos(fa)), Y = 400 + r * Math.sin(a) + f * Math.sin(fa) + 200 * gone * gone, tip = a + 0.95 - 0.8 * u + gone * 5 * hash(i), L = len * (0.26 + 0.2 * Math.sin(u * 2.6 + 0.3)); feather(P, X, Y, s > 0 ? tip : 3.1416 - tip, L, { w: 0.085 }); }
    if (gone < 0.05) P.line(Array.from({ length: 8 }, (_, i) => { const u = i / 7, r = len * 0.76 * u, a = base - 0.16 * Math.sin(u * 3.1); return [640 + s * (30 + r * Math.cos(a)), 400 + r * Math.sin(a)]; }), [30 * k, 26 * k, 10 * k], "#ffffff", { ink: INK, wob: 0 }); }
}
const scratch = (D) => { D.line([[706, 268], [742, 252], [772, 244]], [0, 9, 0], [1.7, 0.08, 0.1], { z: 24, wob: 0 }); D.line([[736, 256], [738, 286]], [5, 2], [1.7, 0.08, 0.1], { z: 24, wob: 0 }); };
// how the field runs at (x, y): round him, tightening. returns its angle and strength
const field = (x, y) => { const u = x - 640, v = (y - 330) * 1.35, r = Math.hypot(u, v) + 1; return [Math.atan2(u / 1.35, -v) - 0.24, Math.min(1, 230 / r)]; };

const dock = (F, t) => H.open(F, t, { pup: PUP, tint: [0.1, 0.12, 0.34], beam: [1.5, 1.5, 1.8], mark: (P, g, Y) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 9 + 5 * r; i++) { const a = (i / (9 + 5 * r)) * 6.2832 + (r ? -1 : 1) * t * 0.8, R = 96 + 76 * r, k = outBack(ramp(0.4 + 0.03 * i, 0.75 + 0.03 * i, t)); if (k > 0) P.with((x, y) => [PUP[0] + x, Y + y * 0.4], () => arrow(P, R * Math.cos(a), R * Math.sin(a), a + (r ? -1.6 : 1.6), 60 * k, 7, r ? BLUE : RED, { a1: g })); } } });
const rise = (F, t) => H.rise(F, t, { hero: A, bg: "#2a8ae8", fg: "#ffffff", eye: [2.4, 0.2, 0.2] });
function reveal(F, t) { const u = ramp(2.5, 3.8, t); sky(F, "SW_GLASS", t, [40 * u], { cam: { zoom: 1.05 + 0.05 * u } }); F.cels((P) => { A.body(P); A.head(P, { t: twos(t), yaw: 0.16, pitch: -0.12, roll: 0.1, dy: 0, open: 1.15, wind: 3 }); }, { x: 640, y: mix(306, 284, u), zoom: mix(0.96, 1.1, outCubic(u)), roll: -0.06 }); return say({ zoomBlur: kick(t, 2.5, 0.1, 12) }); }
function second(F, t) { const u = ramp(3.8, 5.2, t), k = outBack(ramp(3.85, 4.3, t)); sky(F, "SW_ABOVE", t, [640, 250, 0, 0.03 * t]); F.cels((P) => { P.fill(oval(640, 300, 420, 300), { col: [0.5, 0.8, 1.4], add: 1, soft: 170, a1: 0.4, wob: 0 }); for (let i = 0; i < 9; i++) feather(P, 1280 * hash(i) + 40 * Math.sin(t * 2 + i), ((hash(i + 4) + t * 0.2) % 1) * 760 - 40, 1 + Math.sin(t * 2 + i), 60 + 50 * hash(i + 8)); at(P, 640, mix(350, 396, outCubic(u)), 0.82, () => { wings(P, t, k); T.body(P); T.head(P, { t: twos(t), pitch: 0.14, dy: 4, open: 0.78, wind: 5 }); }); }, { zoom: 1 + 0.05 * u }); return say({ flash: kick(t, 3.8, 0.5) }); }
// the volley, and the one that gets through
function storm(F, t) {
  const f = Math.floor((t - 5.85) * 24 + 0.01); if (t < 5.85) { F.cels((P) => { P.fill(SHEET, { col: "#1450d8", wob: 0 }); rays(P, 640, 260, 80, 130, "#ffffff", nth(t, 5.2) * 9, 0.014); for (let i = 0; i < 34; i++) { const v = (hash(i) + (t - 5.2) * 1.9) % 1, a = i * 2.4, r = 30 + 900 * v ** 2.1; feather(P, 640 + r * Math.cos(a), 260 + r * 0.7 * Math.sin(a), a + 0.12, 40 + 420 * v ** 2); } }); return say({ zoomBlur: 0.12 }); }
  if (f < 5) { H.cards(F, f % 2 ? INK : "#ffffff", f % 2 ? "#ff2a3a" : INK, f * 9, 260, 760, 260); F.cels((P) => { A.head(flat(P, f % 2 ? "#ffffff" : INK), { t, roll: 0.24, yaw: -0.2, wind: 8 }); feather(P, 1300 - 60 * f, 120, 2.88, 640, { col: "#ff2a3a", col2: "#ff2a3a" }); }, { x: 640, y: 262, zoom: 1.5 }); return say({ bloom: 0.1 }); }
  const u = ramp(6.05, 6.9, t); sky(F, "SW_GLASS", t, [120], { cam: { zoom: 1.2 } }); F.cels((P) => { A.body(P); A.head(P, { t: twos(t), yaw: -0.2, pitch: 0.12, roll: 0.16, dy: 3, open: 0.7, grin: 0, wind: 4, over: scratch }); }, { x: 650, y: 262, zoom: 1.34 + 0.08 * u, roll: 0.05 }); return say({ flash: kick(t, 6.06, 0.4) });
}
const look = (F, t) => { const r = H.eye(F, t, { t0: 6.9, t1: 7.6, hero: A, bg: "#0c2a8a", fg: "#4ac8ff", x: 700, y: 212, o: { open: 1.2, wind: 4 } }); F.cels((P) => { for (let i = 0; i < 12; i++) { const v = (hash(i) + t * 1.7) % 1, y = 80 + 560 * hash(i + 4); arrow(P, -220 + 1600 * v, y + 70 * Math.sin(v * 6 + i), 0.35 * Math.cos(v * 6 + i), 150, 7, i % 2 ? RED : BLUE); } }); return r; };
// guesses, then the field itself
function found(F, t) {
  const u = ramp(7.6, 9.6, t), n = nth(t, 0); F.cels((P) => { P.fill(SHEET, { col: "#0a1450", wob: 0 }); P.fill(oval(640, 330, 640, 420), { col: [0.1, 0.5, 1.7], add: 1, soft: 300, a1: 0.7, wob: 0 }); });
  F.cels((P) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 15; i++) { const x = 40 + 86 * i + (j % 2) * 43, y = 20 + 84 * j, [a, m] = field(x, y), d = Math.hypot(x - 640, y - 330), k = smooth(0, 1, ramp(8.0 + d / 1500, 8.35 + d / 1500, t)), g = a + (1 - k) * (6.28 * hash(i + j * 17) - 3.14 + 0.5 * Math.sin(n * 1.7 + i)), L = 34 + 58 * m * k; arrow(P, x - (L / 2) * Math.cos(g), y - (L / 2) * Math.sin(g), g, L, 5 + 6 * m * k, k > 0.5 ? [mix(0.25, 2.6, m ** 1.4), mix(1.1, 0.3, m), mix(2.7, 0.35, m)] : "#b8d4ff"); }
    for (let r = 0; r < 4; r++) { const g = outCubic(ramp(8.5 + 0.12 * r, 9.0 + 0.12 * r, t)), R = 180 + 120 * r; if (g > 0) P.line(Array.from({ length: 50 }, (_, i) => { const a = (i / 49) * 6.2832 * g + t * 0.7 + r; return [640 + R * 1.1 * Math.cos(a), 330 + R * 0.78 * Math.sin(a)]; }), [2, 6, 0], [1.6, 1.9, 2.6], { a1: 0.6, wob: 0 }); }
    const D = flat(P, "#050824"); A.body(D); A.head(D, { t: twos(t), wind: 6 }); if (t > 8.5) for (const s of [-1, 1]) P.fill([[640 + s * 34, 214, 1], [640 + s * 62, 194], [640 + s * 96, 190, 1], [640 + s * 72, 212]], { col: [2.6, 0.2, 0.2], wob: 0 }); }, { x: 640, y: 330, zoom: 0.92 + 0.08 * u }); return say({ bloom: 0.4, flash: Math.max(kick(t, 7.6, 0.4), kick(t, 8.5, 0.3)) });
}
// the hand goes out and they stop in front of it
function stop(F, t) { const u = ramp(9.6, 10.6, t), s = outCubic(ramp(9.6, 9.85, t)), n = nth(t, 0); sky(F, "SW_GLASS", t, [200], { a: [1, 0.2, 0.2], aa: 0.3 * u }); F.cels((P) => { at(P, 800, 300, 0.98, () => { A.body(P); A.head(P, { t: twos(t), yaw: -0.22, pitch: 0.08, roll: 0.08, open: 1.15, wind: 6, over: scratch }); }); P.with((x, y) => [490 + (x - 640) * 1.16 * s, 330 + (y - 500) * 1.16 * s, 1.16 * s], () => palm(P, { side: -1, sleeve: ["#f4f6ff", "#8c94b4"], paw: FUR, rim: "#ffffff" })); for (let i = 0; i < 11; i++) { const a = 2.0 + 2.5 * (i / 10), R = 236 + 700 * (1 - s) + 24 * hash(i) + 2 * Math.sin(n * 9 + i), x = 490 + R * Math.cos(a), y = 290 + R * 0.86 * Math.sin(a), g = outBack(ramp(9.95 + 0.03 * i, 10.15 + 0.03 * i, t)); feather(P, x + 190 * Math.cos(a), y + 190 * Math.sin(a), a + 3.1416, 190); if (g > 0) arrow(P, x + 20 * Math.cos(a + 1.57), y + 20 * Math.sin(a + 1.57), a, 130 * g, 11, RED); } }, { zoom: 1 + 0.05 * u }); return say({ flash: Math.max(kick(t, 9.85, 0.4), smooth(10.5, 10.6, t)) }); }
function back(F, t) {
  const f = Math.floor((t - 10.6) * 24 + 0.01), u = ramp(10.6, 11.5, t), inv = f < 4; F.cels((P) => { P.fill(SHEET, { col: inv ? "#ffffff" : "#d8102a", wob: 0 }); rays(P, 640, 300, 80, 280, inv ? INK : "#ffffff", nth(t, 10.6) * 9, 0.018); }); F.cels((P) => { const D = inv ? flat(P, INK) : P; A.body(D); A.head(D, { t: t * 2, pitch: -0.05, roll: -0.08, open: 1.25, grin: 1, wind: 8, ...(!inv && { over: scratch }) }); }, { x: 640, y: 300, zoom: 1.08 + 0.1 * u });
  F.cels((P) => { for (let i = 0; i < 26; i++) { const v = (hash(i) + (t - 10.6) * 1.6) % 1, a = i * 2.4, r = 420 + 800 * v; P.line([[640 + (r - 90 - 160 * v) * Math.cos(a), 330 + (r - 90 - 160 * v) * 0.8 * Math.sin(a)], [640 + r * Math.cos(a), 330 + r * 0.8 * Math.sin(a)]], [0, 16], RED, { wob: 0 }); feather(P, 640 + r * Math.cos(a), 330 + r * 0.8 * Math.sin(a), a, 150 + 160 * v, inv ? { col: INK, col2: INK } : {}); } }); return say({ bloom: 0.25, zoomBlur: 0.05 });
}
function twist(F, t) { const u = ramp(11.5, 12.7, t), k = outCubic(ramp(11.5, 12.0, t)); sky(F, "SW_STREET", t, [500, smooth(11.4, 11.8, t), 0.4 * (nth(t, 0) % 5 === 0)], { cam: { zoom: 1 + 0.05 * u } }); F.cels((P) => at(P, 640, 236 + 14 * Math.sin(t * 9), 0.46, () => { wings(P, t * 3, 1, 0.35 * u * u); T.body(P); T.head(P, { t: t * 2, open: 1.3, grin: 0, wind: 9 }); }, 0.5 * u * Math.sin(t * 6))); sky(F, "SW_TWIST", t, [mix(240, 400, u), mix(1040, 880, u), k, u], { cam: { blend: "over" } });
  F.cels((P) => { for (let i = 0; i < 30; i++) { const v = (hash(i) + t * 0.8) % 1, s = i % 2 ? 1 : -1, c = s < 0 ? 340 : 940, R = 60 + 260 * v, a = t * 8 + i, x = c + R * Math.cos(a), y = 640 - 600 * v + 30 * Math.sin(a); if (i % 3) P.fill([0, 1.7, 3.2, 4.6].map((b, j) => [x + 26 * (0.6 + hash(i + j)) * Math.cos(b + a), y + 26 * (0.6 + hash(i + j)) * Math.sin(b + a), 1]), { col: "#5ab0e8", col2: "#1a2a6a", grad: [x - 20, y - 20, x + 20, y + 20], ink: INK, inkW: 4, wob: 0 }); else feather(P, x, y, a, 90); } at(P, 640, 590, 0.62, () => { const D = flat(P, "#08081e"); A.body(D); A.head(D, { t: twos(t), wind: 9 }); }); }); return say({ bloom: 0.4, flash: Math.max(kick(t, 11.5, 0.5), smooth(12.6, 12.7, t)) }); }
function fall(F, t) {
  const f = Math.floor((t - 12.7) * 24 + 0.01), u = ramp(12.7, 13.6, t), hit = f < 5; if (hit) H.cards(F, f % 2 ? "#ffffff" : INK, f % 2 ? INK : "#4ac8ff", f * 9, 180); else sky(F, "SW_ABOVE", t, [640, 300, 0.6, 0.5 * t]); F.cels((P) => { const D = hit ? flat(P, f % 2 ? INK : "#ffffff") : P; wings(D, t, 0.95, hit ? 0.02 : outCubic(u) * 0.9); at(P, 640, 330 + 60 * u * u, 0.86 - 0.12 * u, () => { T.body(D); T.head(D, { t: t * 2, open: 1.4, grin: 0, wind: 9, ...(!hit && { over: (G) => { G.fill([[604, 306], [640, 294], [676, 306], [666, 344], [640, 354], [614, 344]], { z: 18, col: "#5a0c1c", col2: "#1c060c", grad: [640, 300, 640, 350], ink: INK, inkW: 5 }); } }) }); }, 0.25 * u); if (!hit) burst(P, t - 12.9, 640, 330, 46, 1100, "#ffffff", 5); }); return say({ bloom: hit ? 0.1 : 0.3, flash: Math.max(kick(t, 12.92, 0.6), smooth(13.5, 13.6, t)) });
}
function snow(F, t) { const u = ramp(13.6, 14.9, t); sky(F, "SW_STREET", t, [470, 0], { cam: { zoom: 1.04 + 0.05 * u, y: 350 } }); F.cels((P) => { at(P, 640, 560 - 20 * u, 0.62 - 0.05 * u, () => { const D = flat(P, "#141636"); A.body(D); A.head(D, { t: twos(t), wind: 3 }); }); for (let i = 0; i < 40; i++) { const v = (hash(i) + t * (0.1 + 0.08 * hash(i + 9))) % 1, k = 0.4 + 1.1 * hash(i + 6) ** 2; feather(P, 1340 * hash(i + 2) - 30 + 50 * Math.sin(t * 1.6 + i), 800 * v - 60, 0.6 + 0.9 * Math.sin(t * 1.4 + i * 2), 70 * k); } }, { zoom: 1 + 0.04 * u }); return say({ bloom: 0.3, flash: kick(t, 13.6, 0.7, 5) }); }
const still = (F, t) => { sky(F, "SW_GLASS", t, [60]); return H.still(F, t, { hero: A, mote: [1.8, 1.9, 2.2], o: { open: 0.92, grin: 0.8, roll: -0.05, over: scratch } }); };
const home = (F, t) => H.home(F, t, { hero: A, pup: PUP, tint: [0.1, 0.12, 0.34], light: [1.2, 1.2, 1.35], glow: [0.5, 0.8, 1.5], spark: "#ffffff" });

export const SHOTS = [[0, dock], [1.95, rise], [2.5, reveal], [3.8, second], [5.2, storm], [6.9, look], [7.6, found], [9.6, stop], [10.6, back], [11.5, twist], [12.7, fall], [13.6, snow], [14.9, still], [16, home]];
export const HITS = [[1.95, 16], [2.5, 12, 0.2], [3.85, 18, 0.5], [5.2, 12, 0.6], [5.85, 60, 0.3], [6.9, 10], [8.5, 14, 0.3], [9.85, 26, 0.2], [10.6, 54, 0.6], [11.5, 20, 1.1], [12.7, 70, 0.5]];

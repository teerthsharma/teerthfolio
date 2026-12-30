// What the striker's shots share: the clock, the palette, the hidden landscape (one set of hollows for the shader and the drawings),
// the night, the blue fire, the window and the puzzle pieces of light. Colours over the plates: navy #040718, electric blue #1565f0.
import { glsl } from "../gl.js";
import { hash } from "../fx.js";
import { oval } from "./hero-kit.js";

export const START = [0, 2.7, 4.3, 6.05, 7.8, 10.3, 11.35, 13.45, 16.5];
export const PUP = [646, 532]; // where the pup sits in the plates
export const ROLLED = [714, 564, 25]; // the ball against it: x, y, r
export const LOOK = { bloom: 0.5, knee: 0.97, vig: 0.4, grain: 0.026, fringe: 0.003, bars: 0.075 };
export const WINDOW = [200, 90, 1080, 560]; // the hidden window, in the landscape's own units
export const LEVEL = 0.3;
export const HOLLOWS = [[340, 210, 78], [860, 165, 62], [450, 440, 84], [905, 420, 74], [650, 290, 112], [60, 150, 66], [1190, 320, 84], [90, 540, 72], [1160, 620, 56], [610, 660, 58], [700, -40, 70], [-160, 330, 80], [1420, 80, 80]];
export const ORDER = [1, 0, 3, 2, 4];
export const BLUES = ["#4fc8ff", "#86f4ff", "#2a86ff", "#7f8cff", "#e2fbff"];

export function ring(i, k = 1, n = 40) {
  const [x, y, r] = HOLLOWS[i], s = i * 1.7 + 1;
  return Array.from({ length: n }, (_, j) => { const a = (j / n) * 6.2832, q = r * k * (1 + 0.16 * Math.sin(2 * a + s) + 0.09 * Math.sin(3 * a + 2.3 * s)); return [x + q * Math.cos(a), y + q * Math.sin(a)]; });
}
export const loop = (P, q, w, col, o = {}) => P.line([...q, q[0]], [w, w], col, { wob: 0, ...o });

const f = (v) => v.toFixed(1);
// the heights are painted once into a map (2680 x 1900 landscape units from (-700, -600)); every frame only reads it
const HEIGHT = glsl`
void main() {
  vec2 g = vUv * vec2(2680, 1900) - vec2(700, 600);
  vec2 w = g + 46. * vec2(noise(g * .009), noise(g * .009 + 31.));
  float n = noise(w * .0056) * .72 + noise(w * .0125 + 7.) * .28, h = .36 + .86 * pow(n, 1.6);
${HOLLOWS.map(([x, y, r], i) => `  { vec2 q = g - vec2(${f(x)}, ${f(y)}); float a = atan(q.y, q.x), d = length(q) / (${f(r)} * (1. + .16 * sin(2. * a + ${f(i * 1.7 + 1)}) + .09 * sin(3. * a + ${f(2.3 * (i * 1.7 + 1))}))); h = mix(h, ${LEVEL} + (d - 1.) * .36, smoothstep(1.85, 1., d)); }`).join("\n")}
  o = vec4(h, 0, 0, 1);
}`;
const FIELD = glsl`
uniform sampler2D uTex;
float val(vec2 g) { return texture(uTex, (g + vec2(700, 600)) / vec2(2680, 1900)).r; }
vec2 ground(vec2 q) { return uB.xy + q / uB.z / max(.25, 1. + uB.w * q.y); }
float edge(vec2 g) { vec2 q = abs(g - vec2(${(WINDOW[0] + WINDOW[2]) / 2}, ${(WINDOW[1] + WINDOW[3]) / 2})) - vec2(${(WINDOW[2] - WINDOW[0]) / 2}, ${(WINDOW[3] - WINDOW[1]) / 2}); return max(q.x, q.y); }
void main() {
  vec2 p = sheet(), q = p - vec2(640, 360), g = ground(q);
  float lift = uA.z;
  if (lift > 0.) {
    float n = ceil(lift / 4.) + 6., was = 0.;
    for (float i = n; i >= 0.; i--) {
      float z = lift * i / n, over = max(val(ground(q + vec2(0, z))), uA.x) * lift - z;
      if (over >= 0.) { g = ground(q + vec2(0, z - lift / n * over / min(-1e-3, was - over) )); break; }
      was = over;
    }
  }
  float h = val(g), e = 2.5;
  vec2 dh = vec2(val(g + vec2(e, 0)) - h, val(g + vec2(0, e)) - h) / e;
  float steps = uA.y > .5 ? 14. : 11., band = abs(fract(h * steps) - .5), wd = length(dh) * steps / uB.z, line = 1. - smoothstep(wd * .7, wd * 1.8 + .02, band);
  vec3 c;
  if (uA.y > .5) {
    float d = edge(g), in_ = step(d, 0.), far = uA.w * 260.;
    float seen = in_ > 0. ? smoothstep(far, far * .6, -d) * step(.001, uA.w) : 1.;
    c = vec3(.002, .003, .012) + vec3(.008, .03, .1) * smoothstep(.45, .9, fbm(p * .006 + uT * .06)) * (1. - in_);
    c += mix(vec3(.02, .2, .75), vec3(.3, .95, 1.4), in_) * line * seen * (.55 + .45 * smoothstep(-.6, .9, sin(h * 30. - uT * 7.)));
  } else {
    float lit = dot(normalize(vec3(-dh * 210., 1.)), normalize(vec3(-.6, -.55, .55)));
    float high = smoothstep(.34, .84, h);
    c = mix(vec3(.004, .008, .036), vec3(.012, .032, .12), high);
    c = mix(c, mix(vec3(.012, .042, .17), vec3(.045, .15, .46), high), smoothstep(.34, .4, lit));
    c = mix(c, mix(vec3(.03, .12, .38), vec3(.24, .52, .95), high), smoothstep(.74, .8, lit));
    c += vec3(.06, .34, .9) * line * (.12 + .3 * high);
    float wet = smoothstep(uA.x + .004, uA.x - .004, h), deep = smoothstep(0., .34, uA.x - h);
    vec3 w = mix(vec3(.02, .19, .62), vec3(.004, .025, .13), deep);
    float glint = noise(vec2(g.x * .014 + uT * .35, g.y * .13 - uT * .5));
    w += vec3(.4, .85, 1.2) * smoothstep(.8, .84, glint) * (1. - deep * .5) * .45;
    w += vec3(.5, .8, 1.) * exp(-length((g - vec2(470, 190)) * vec2(.4, 1.)) * .03) * step(.4, glint);
    c = mix(c, w, wet);
    c += vec3(.3, .85, 1.2) * exp(-abs(h - uA.x - .004) * 130.);
    c *= .75 + .4 * smoothstep(.3, .65, noise(g * .0024 + vec2(uT * .09, 0)));
    c = mix(c, vec3(.03, .08, .22), smoothstep(-80., -520., q.y / max(.25, 1. + uB.w * q.y)) * step(.0001, uB.w));
  }
  o = vec4(c * uK, 1);
}`;

// blue fire in separate tongues, laid over what is painted. uB: its middle, scale; uK: how much
const FIRE = glsl`
void main() {
  vec2 p = sheet(), q = (p - uB.xy) / uB.z;
  float up = clamp(-q.y / 380., 0., 1.), px = q.x + 640., py = q.y + 330.;
  float wx = q.x + 70. * (fbm(vec2(px * .006, py * .006 + uT * 1.3)) - .5) * (1. + up);
  float tongue = fbm(vec2(wx * .021, py * .0036 + uT * 1.7 - abs(wx) * .004));
  float lick = 1. - abs(noise(vec2(wx * .034, py * .006 + uT * 2.6)) * 2. - 1.);
  float f = 1. - length(vec2(wx / (500. - 170. * up), q.y / (q.y < 0. ? 390. : 300.))) + (tongue - .5) * (.7 + .9 * up) + (lick * lick - .35) * (.15 + .55 * up);
  float side = smoothstep(170., 500., abs(q.x));
  float split = noise(vec2(wx * .024 + sign(q.x) * (py * .009 + uT * 1.1), py * .002 + uT * .4));
  f -= side * (.1 + 1.3 * smoothstep(.62, .3, split));
  f -= (1. - uK);
  vec3 c = vec3(.015, .09, .42);
  c = mix(c, vec3(.03, .27, .93), smoothstep(.2, .222, f));
  c = mix(c, vec3(.12, .66, 1.05), smoothstep(.43, .452, f));
  c = mix(c, vec3(.62, .95, 1.1), smoothstep(.7, .73, f));
  float a = smoothstep(.02, .045, f), glow = exp(-length(q * vec2(1., 1.1)) * .0055) * .7 * uK;
  o = vec4(c * a + vec3(.02, .14, .5) * glow, a);
}`;

const NIGHT = glsl`
void main() {
  vec2 p = sheet(); float hz = uA.x;
  vec3 c = mix(vec3(.02, .05, .16), vec3(.004, .006, .022), smoothstep(hz, hz - 340., p.y));
  vec2 q = p - vec2(236, -10); float a = atan(q.y, q.x), r = length(q);
  c += vec3(.04, .1, .24) * step(abs(a - .62), .26) * exp(-r / 800.) * (.8 + .4 * fbm(vec2(a * 30., r * .004 - uT * .3)));
  float ry = hz - 30. - (fbm(vec2(p.x * .006, 2.)) - .4) * 130.;
  if (p.y > ry) c = vec3(.012, .026, .085) + vec3(.03, .2, .55) * exp(-(p.y - ry) * .18);
  if (p.y > hz) {
    float z = 260. / (p.y - hz + 34.);
    vec2 g = vec2((p.x - 640.) * z / 260., z);
    float rip = noise(vec2(g.x * 9., g.y * 38. - uT * .8));
    c = mix(vec3(.02, .08, .24), mix(vec3(.004, .012, .05), vec3(.2, .6, 1.) * .6, smoothstep(.68, .9, rip)), exp(-z * .13));
  }
  o = vec4(c, 1);
}`;

// a jagged slanted panel of what was kept, at the top of the frame. uB.x: how far it has slid out to the right
const PANEL = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  float x = p.x - uB.x, zig = abs(fract(x / 190.) - .5) * 44.;
  float d = max(max(62. - p.y + (x - 900.) * .03 + zig, p.y - 282. - (x - 900.) * .09 - zig), (560. - x) + (p.y - 62.) * .7);
  float a = step(d, 0.), edge = 1. - smoothstep(3., 6., abs(d));
  vec3 c = texture(uTex, vUv).rgb * a;
  o = vec4(mix(c, vec3(.35, 1.3, 2.1), edge), max(a, edge));
}`;

export function load(F) {
  F.shader("WJ_PANEL", PANEL);
  F.shader("WJ_HEIGHT", HEIGHT); F.land = F.g.target(2048, 1452); F.g.draw(F.air.WJ_HEIGHT, F.land);
  F.shader("WJ_FIELD", FIELD); F.shader("WJ_FIRE", FIRE); F.shader("WJ_NIGHT", NIGHT); }
export const field = (F, t, { level = LEVEL, mode = 0, lift = 0, reach = 0, gx = 640, gy = 325, s = 1, persp = 0, k = 1 } = {}, cam) => F.sky("WJ_FIELD", { t, tex: F.land, a: [level, mode, lift], aa: reach, b: [gx, gy, s, persp], k, ...cam });
export const night = (F, t, hz = 430, cam) => F.sky("WJ_NIGHT", { t, a: [hz, 0, 0], ...cam });
export const fire = (F, t, x = 640, y = 330, s = 1, k = 1, cam) => F.sky("WJ_FIRE", { t, b: [x, y, s, 0], k, blend: "over", ...cam });
export const project = (x, y, z = 0, { gx = 640, gy = 325, s = 1, persp = 0, lift = 0 } = {}) => { const qy = ((y - gy) * s) / (1 - persp * (y - gy) * s); return [640 + (x - gx) * s * (1 + persp * qy), 360 + qy - z * lift]; };

export function piece(P, x, y, s, r, { tabs = [1, -1, 1, -1], a1 = 1, soft = 0, lit = 1, col, edge = 0 } = {}) {
  const c = Math.cos(r), n = Math.sin(r), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], q = [];
  C.forEach(([ax, ay], e) => {
    const [bx, by] = C[(e + 1) % 4], k = tabs[e], nx = (by - ay) / 2, ny = -(bx - ax) / 2;
    const pt = (u, v, corner = 0) => { const X = (ax + (bx - ax) * u + nx * v * 2 * k) * s, Y = (ay + (by - ay) * u + ny * v * 2 * k) * s; q.push([x + X * c - Y * n, y + X * n + Y * c, corner]); };
    pt(0, 0, 1); pt(0.37, 0, 1); pt(0.41, 0.07); pt(0.33, 0.19); pt(0.5, 0.29); pt(0.67, 0.19); pt(0.59, 0.07); pt(0.63, 0, 1);
  });
  P.fill(q, { col: [0.05, 0.3 * lit, 0.9 * lit], add: 1, soft: s * 0.8, a1: 0.45 * a1, wob: 0 });
  P.fill(q, { col: col ?? [0.55 * lit, 1.25 * lit, 1.6 * lit], col2: [0.03, 0.22, 0.85], grad: [x - s, y - s, x + s, y + s], hard: 0.35, a1: 0.93 * a1, soft, wob: 0, ...(soft ? {} : { ink: "#e6fbff", inkW: Math.max(2, s * 0.09), inkV: 0.2 }) });
  if (edge) P.line([...q, q[0]], Array(q.length + 1).fill(edge), [2.2, 2.5, 2.8], { wob: 0 });
}
export const pieces = (P, list, t, seed = 0, o = {}) => list.forEach(([x, y, s, r], i) => piece(P, x, y + 7 * Math.sin(t * 1.3 + (i + seed) * 2.2), s, r + 0.18 * Math.sin(t * 0.7 + i), { tabs: [1, hash(i + seed) > 0.5 ? 1 : -1, -1, hash(i + seed + 4) > 0.5 ? 1 : -1], ...o }));

// a ragged sod torn off the pitch: dark earth, short blades along its torn top, crumbs trailing behind the way (dx, dy) it came
export function sod(P, x, y, r, spin, seed, [dx, dy] = [0, 1]) {
  const c = Math.cos(spin), n = Math.sin(spin), at = (u, v, k = 1) => [x + (u * c - v * n) * r, y + (u * n + v * c) * r, k];
  for (let i = 1; i < 5; i++) { const d = r * (0.9 + 0.45 * i), j = (hash(seed + i * 7) - 0.5) * r * 1.5, q = r * (0.3 - 0.045 * i) * (0.6 + hash(seed + i)), X = x - dx * d + dy * j, Y = y - dy * d - dx * j, a = 6.28 * hash(seed + i * 3); P.fill([0, 2.3, 4].map((b) => [X + q * Math.cos(a + b), Y + q * Math.sin(a + b), 1]), { col: i % 2 ? "#22357c" : "#3a62b4", wob: 0 }); }
  const earth = [[-1.15, -0.2], [-0.62, -0.42], [-0.1, -0.3], [0.5, -0.46], [1.12, -0.16], [0.86, 0.18], [1.0, 0.4], [0.52, 0.44], [0.34, 0.9], [0.02, 0.5], [-0.32, 0.74], [-0.56, 0.34], [-0.98, 0.36]].map(([u, v], i) => at(u + 0.16 * (hash(seed + i) - 0.5), v + 0.14 * (hash(seed + i + 40) - 0.5)));
  const thin = Math.min(1, r / 40);
  P.fill(earth, { col: "#34478e", col2: "#080c22", grad: [...at(0, -0.4).slice(0, 2), ...at(0, 0.8).slice(0, 2)], hard: 0.5, ink: "#02030c", inkW: 5 * thin, rim: "#8fdcff", rimW: 7 * thin, rimDir: [-0.4, -0.9], wob: 3 * thin });
  const turf = [at(-1.16, -0.16)];
  for (let i = 0; i < 7; i++) { const u = -1.0 + 0.31 * i + 0.14 * (hash(seed + i + 21) - 0.5), lean = 0.7 * (hash(seed + i + 9) - 0.45); turf.push(at(u - 0.1, -0.3), at(u + lean, -0.5 - 0.55 * hash(seed + i + 3) ** 2), at(u + 0.13, -0.3), at(u + 0.22, -0.24 - 0.14 * hash(seed + i + 5))); }
  turf.push(at(1.16, -0.1), at(0.5, -0.14), at(-0.1, -0.04), at(-0.66, -0.12));
  P.fill(turf, { col: "#a8e8ff", col2: "#1e66e0", grad: [...at(0, -0.8).slice(0, 2), ...at(0, -0.1).slice(0, 2)], hard: 0.5, ink: "#04081e", inkW: 1.2 * thin, wob: 0 });
}
export function pane(P, q, { a1 = 1, fill = 1, glow = 1 } = {}) {
  const c = q.map(([x, y]) => [x, y, 1]);
  if (fill) P.fill(c, { col: "#010108", a1: fill, wob: 0 });
  P.line([...c, c[0]], [30, 30], [0.03 * glow, 0.2 * glow, 0.75 * glow], { add: 1, soft: 24, a1, wob: 0 });
  P.line([...c, c[0]], [7, 7], [0.5, 1.5, 2.4], { a1, wob: 0 });
}
export const corners = ([x0, y0, x1, y1] = WINDOW) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const ripple = (P, x, y, age, r = 120, col = [0.5, 1.4, 2.2]) => { for (let i = 0; i < 3; i++) { const u = (age - i * 0.14) / 0.7; if (u > 0 && u < 1) loop(P, oval(x, y, 20 + r * u, (20 + r * u) * 0.32, 28), 3.5 * (1 - u), col, { a1: 1 - u }); } };

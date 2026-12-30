// What the shots of crossing-up share: the plates at both ends, black glass, the magic circles, the cracks that are light.
import { glsl } from "../gl.js";
import { smooth } from "../fx.js";
import { loadKit as heroKit, keep } from "./hero-kit.js";
import { hash } from "./seal-head.js";
import * as H from "./demon-king-seal.js";

export const LOOK = H.LOOK;
export const PUP = [650, 472]; // the pup's head in the plates of crossing-up
export const HALL = [655, 425]; // the pup in the plates of crossing-hall
export const SHEET = [[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]];

// black air with one violet light in it. uB: the light's x, y, reach
const VOID = glsl`
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d * vec2(1, 1.3)) / uB.z;
  float n = fbm(p * vec2(.004, .007) + vec2(uT * .08, -uT * .05) + 1.4 * fbm(p * .006));
  vec3 c = vec3(.004, .001, .01) + uA.rgb * uA.a * (exp(-r * r * 2.) * (.55 + .8 * n) + .12 * smoothstep(.45, .75, n));
  o = vec4(c, 1);
}`;
// black glass closing over the plate, layer on layer, round uB.xy; uB.z: seconds into the shot
const GLASS = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), uv = p / vec2(1280, 720); uv.y = 1. - uv.y; vec3 c = texture(uTex, uv).rgb;
  float t = uB.z;
  c *= 1. - .92 * smoothstep(.55, 1.15, t) * smoothstep(520., 60., p.y);          // the light above goes out
  for (int i = 0; i < 3; i++) {
    float f = float(i), s = .28 + .3 * f, k = clamp((t - s) / .14, 0., 1.); if (k <= 0.) continue;
    float R = mix(1100., f < .5 ? 330. : f < 1.5 ? 215. : 128., k * k * k) - 26. * smoothstep(s + .14, 1.5, t);
    float a = f * .42 - .2, d = -1e4; vec2 q = p - uB.xy;
    for (int j = 0; j < 6; j++) { float b = a + float(j) * 1.0472; d = max(d, dot(q, vec2(cos(b), sin(b))) * (.9 + .22 * hash(vec2(j, i)))); }
    float e = d - R;
    if (e > 0.) {
      float band = (q.x + q.y * .6) * .004 + f * .37;
      vec3 g = c * (.16 - .03 * f) + vec3(.012, .004, .035) + vec3(.09, .06, .2) * smoothstep(.12, .07, abs(fract(band) - .5));
      c = g + (vec3(1.9, 1.3, 2.8) * exp(-e / 2.6) + vec3(.5, .2, 1.3) * exp(-e / 24.)) * (.55 + .45 * k);
    } else c *= 1. - .3 * k * exp(e / 40.);
  }
  float in_ = smoothstep(.95, 1.22, t);
  c *= mix(vec3(1), vec3(.16, .07, .36), in_);
  o = vec4(c, 1);
}`;
// every wall at once is cracks, and the cracks are light. uB: x, y of the look, how far the cracks have run, how far the pieces have parted
const CRACKS = glsl`
uniform sampler2D uTex;
vec3 cell(vec2 q) { // distance to the nearest edge of a jittered tiling, and the tile's own number
  vec2 n = floor(q), f = fract(q), mg = vec2(0), mr = vec2(0); float md = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + hash2(n + g) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
  float e = 8.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(x, y), r = g + hash2(n + g) - f; if (dot(mr - r, mr - r) > 1e-4) e = min(e, dot(.5 * (mr + r), normalize(r - mr))); }
  return vec3(e, hash2(n + mg + 7.));
}
void main() {
  vec2 p = sheet(), d = p - uB.xy; float r = length(d);
  vec2 q = d / (58. + r * .2) + .12 * (vec2(noise(p * .03), noise(p * .03 + 9.)) - .5);
  vec3 a = cell(q), b = cell(q * 2.7 + 31.);
  float run = uB.z * 1100., on = smoothstep(run, run - 90., r + 70. * noise(p * .02)), part = uB.w;
  vec2 fall = (a.yz - .5) * 70. * part + vec2(0, 60. * part * part * (a.y + .3)) + normalize(d + .01) * 50. * part;
  vec2 uv = (p - fall * on) / vec2(1280, 720); uv.y = 1. - uv.y; vec3 c = texture(uTex, uv).rgb * (1. + .5 * on * (a.z - .5));
  float e = a.x * (58. + r * .2), e2 = b.x * (58. + r * .2) / 2.7, w = 2. + 30. * part * part;
  float n = fbm(p * .007 - vec2(0, uT * .4));
  vec3 behind = mix(vec3(.05, .008, .11), vec3(.75, .07, .12), smoothstep(560., 40., p.y + 260. * (n - .5))) * (.55 + n) + vec3(.55, .25, 1.3) * exp(-r / 150.);
  float gap = smoothstep(w + 1.5, w - 1.5, e);
  float ew = max(e - w, 0.);
  float lit = exp(-ew / 2.4) * 1.3 * (e < w - 1.5 ? exp((e - w + 1.5) / 3.) : 1.) + .16 * exp(-ew / 11.) + exp(-e2 / 1.1) * .55 * (1. - part) * smoothstep(420., 0., r - 200.);
  float rays = pow(noise(vec2(atan(d.y, d.x) * 14., uT * 3.)), 5.) * smoothstep(60., 420., r);
  c = mix(c, behind, gap * on);
  c *= 1. - .35 * on * (1. - part) * (1. - gap);
  c += (vec3(1.3, .85, 2.5) * lit + vec3(.7, .35, 1.8) * rays * (1. - part)) * on;
  c += vec3(2.2, 1.9, 3.) * exp(-r * r / 3000.) * (1. - part) * on;
  o = vec4(c, 1);
}`;
// the red cloud opening above, violet night below it. uB: the opening's x, y, how wide
const CLOUD = glsl`
void main() {
  vec2 p = sheet(), d = (p - uB.xy) * vec2(1, 1.7); float r = length(d), a = atan(d.y, d.x);
  float n = fbm(p * vec2(.006, .009) + vec2(0, uT * .25) + 1.8 * fbm(p * .008 - uT * .1)), m = fbm(vec2(a * 3., r * .008 - uT * .5));
  float body = smoothstep(.34, .72, n * .7 + m * .4 + .25 * smoothstep(560., 120., p.y) - .1);
  float hole = smoothstep(uB.z * 1.4, uB.z * .4, r + 140. * (n - .5));
  vec3 c = mix(vec3(.02, .006, .055), vec3(.12, .03, .25), n);
  vec3 red = mix(vec3(.24, .012, .07), vec3(.92, .09, .13), smoothstep(.45, .75, n)) + vec3(.9, .35, .2) * exp(-abs(r - uB.z) / 46.) * m;
  c = mix(c, red, body * smoothstep(650., 250., p.y));
  c = mix(c, vec3(1.5, .72, .58), hole * .92) + vec3(.55, .1, .12) * exp(-r / 300.);
  c += vec3(.5, .08, .1) * smoothstep(.62, .9, noise(vec2(a * 22., uT * .8))) * smoothstep(uB.z * .5, uB.z * 2.4, r) * exp(-r / 520.);
  o = vec4(c, 1);
}`;

export async function load(F) {
  H.loadPlace(F); heroKit(F);
  F.shader("DK_VOID", VOID); F.shader("DK_GLASS", GLASS); F.shader("DK_CRACKS", CRACKS); F.shader("DK_CLOUD", CLOUD);
  await F.loadPlates("crossing-up"); F.up = F.plates;
  await F.loadPlates("crossing-hall"); F.hall = F.plates;
}
export const voidAir = (F, t, x, y, reach, k = 1, col = "#4a14a0") => F.sky("DK_VOID", { t, a: col, aa: k, b: [x, y, reach, 0] });
export const glass = (F, t, at, cam) => F.sky("DK_GLASS", { t, tex: F.up[Math.floor(t * 8) % F.up.length], b: [at[0], at[1], t, 0], ...cam });
export const cracks = (F, t, x, y, run, part) => F.sky("DK_CRACKS", { t, tex: keep(F), b: [x, y, run, part] });
export const cloud = (F, t, x, y, wide, cam) => F.sky("DK_CLOUD", { t, b: [x, y, wide, 0], ...cam });

// a drawing placed small or large with its ink scaled to match: its point (ax, ay) lands on (x, y)
export function scaled(P, [x, y], k, [ax, ay], draw) {
  const fill = P.fill, K = Math.max(0.45, Math.min(1, k));
  P.fill = (q, o = {}) => fill.call(P, q, { ...o, inkW: (o.inkW ?? 0) * K, rimW: (o.rimW ?? 4) * K, shadeW: (o.shadeW ?? 10) * K, soft: (o.soft ?? 0) * k });
  try { P.with((u, v) => [x + (u - ax) * k, y + (v - ay) * k, k], draw); } finally { P.fill = fill; }
}
// one magic circle of invented marks, k 0..1 how far it has opened
export function circle(P, x, y, R, spin, k = 1, col = [1.25, 0.5, 2.5]) {
  if (k <= 0) return;
  const r = R * (0.72 + 0.28 * smooth(0, 1, k) + 0.08 * Math.sin(Math.PI * Math.min(1, k))), w = Math.max(1.2, R * 0.008), q = { add: 1, a1: 0.85 * Math.min(1, k * 2), wob: 0, step: 2 };
  const rim = (s) => Array.from({ length: 73 }, (_, i) => [x + s * Math.cos(i * 0.08727), y + s * Math.sin(i * 0.08727)]);
  P.line(rim(r), [w * 5, w * 5], col, { ...q, soft: w * 5, a1: q.a1 * 0.3 });
  P.line(rim(r), [w, w], col, q); P.line(rim(r * 0.84), [w * 0.6, w * 0.6], col, q); P.line(rim(r * 1.05), [w * 0.4, w * 0.4], col, q);
  const n = 30, h = r * 0.1;
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * 6.2832, at = (u, v) => [x + (r * 0.87 + v * h) * Math.cos(a + (u * h) / r), y + (r * 0.87 + v * h) * Math.sin(a + (u * h) / r)];
    const m = [[at(-0.4, 0), at(0.4, 0.3), at(-0.3, 1)], [at(-0.4, 0.1), at(0.4, 0.1), at(0, 0.9), at(-0.4, 0.1)], [at(0, 0), at(0, 1), at(0.5, 0.6)], [at(-0.45, 1), at(0, 0.2), at(0.45, 1)], [at(-0.4, 0.5), at(0.4, 0.5)]][Math.floor(hash(i * 7 + R) * 5)];
    P.line(m, [w * 0.8, w * 0.8], col, q);
  }
}

// Real space for a shot: a scene of signed distances, ray marched under a camera that can move anywhere, drawn as a cel: hard light, ink on
// silhouettes and creases. Drawn figures stand in it (stand) and it can pass in front of them and behind them (near, far).
// World: y up, metres. A view: { eye: [x, y, z], to: [x, y, z], roll: 0, fov: 40 (degrees, over the 720 px of the sheet's height) }.
import { glsl, NOISE } from "./gl.js";

const HEAD = glsl`#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uK, uLens, uInk, uStep; uniform vec4 uA, uB, uC, uD; uniform vec3 uEye, uRight, uUp, uFwd; uniform vec2 uRange, uJolt;
${NOISE}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float cyl(vec3 p, float r, float h) { vec2 q = vec2(length(p.xz) - r, abs(p.y) - h); return min(max(q.x, q.y), 0.) + length(max(q, 0.)); }
float torus(vec3 p, float R, float r) { return length(vec2(length(p.xz) - R, p.y)) - r; }
float capsule(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
float hash3(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  #define H(a, b, c) hash3(i + vec3(a, b, c))
  return mix(mix(mix(H(0,0,0), H(1,0,0), f.x), mix(H(0,1,0), H(1,1,0), f.x), f.y), mix(mix(H(0,0,1), H(1,0,1), f.x), mix(H(0,1,1), H(1,1,1), f.x), f.y), f.z); }
float map(vec3 p); vec3 normal(vec3 p, float e); float shadow(vec3 p, vec3 l, float far); float lit(vec3 p, vec3 n, vec3 l);
`;

// what a scene writes, between HEAD and MAIN:
//   #define STEPS 160                                (optional; 160)
//   float map(vec3 p)                                distance to the nearest surface; uT, uK, uA..uD are the scene's own numbers
//   vec4 skin(vec3 p, vec3 n, vec3 rd, float t)      the surface's painted colour, and in a how strongly its ink is drawn (0..1)
//   vec4 air(vec3 rd, float t)                       what lies between the eye and t (t >= 1e4: the sky): colour, and in a how much it covers
// For skin: lit(p, n, l) is 0 or 1, a hard terminator and a hard cast shadow. Keep two or three flat tones, not a smooth gradient.
const DECL = glsl`
#ifndef STEPS
#define STEPS 160
#endif
vec3 normal(vec3 p, float e) { vec2 h = vec2(1, -1) * e; return normalize(h.xyy * map(p + h.xyy) + h.yyx * map(p + h.yyx) + h.yxy * map(p + h.yxy) + h.xxx * map(p + h.xxx)); }
float shadow(vec3 p, vec3 l, float far) { float t = .06; for (int i = 0; i < 48; i++) { float d = map(p + l * t); if (d < .004) return 0.; t += max(d, .02); if (t > far) break; } return 1.; }
float lit(vec3 p, vec3 n, vec3 l) { return step(.12, dot(n, l)) * shadow(p + n * .03, l, 40.); }
`;
const MAIN = glsl`
void main() {
  vec2 s = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt;
  vec3 rd = normalize(uFwd * uLens + uRight * (s.x - 640.) / 360. + uUp * (360. - s.y) / 360.);
  float cz = dot(rd, uFwd), t = uRange.x / cz, far = uRange.y / cz, px = 1. / 360. / uLens, last = 1e9, grazed = 0.; // px: a sheet pixel, a metre away
  bool hit = false;
  for (int i = 0; i < STEPS; i++) {
    float d = map(uEye + rd * t);
    if (d < px * t * .35) { hit = true; break; }
    if (d > last && last < uInk * px * t) { grazed = t; break; } // passed a surface by less than the width of a line: its outline
    last = d; t += d * uStep;
    if (t > far) break;
  }
  if (t > far) hit = false;
  bool sky = !hit && grazed == 0.;
  if (sky && uRange.y < 1e4) discard;
  vec3 c = vec3(0);
  if (!sky) {
    vec3 p = uEye + rd * t, n = normal(p, max(px * t * .5, .0008));
    vec4 k = skin(p, n, rd, t);
    float line = grazed > 0. ? 1. : smoothstep(.10, .22, 1. - dot(n, normal(p, uInk * px * t)));
    c = mix(k.rgb, vec3(.03, .02, .05), line * k.a);
  } else t = 1e5;
  vec4 a = air(rd, t);
  o = vec4(mix(c, a.rgb, clamp(a.a, 0., 1.)), 1);
}`;

const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = (a) => a.map((v) => v / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function basis({ eye, to, roll = 0, fov = 40 }) {
  const f = unit(sub(to, eye)), r0 = unit(cross(f, Math.abs(f[1]) > 0.999 ? [0, 0, -Math.sign(f[1])] : [0, 1, 0])), u0 = cross(r0, f), c = Math.cos(roll), s = Math.sin(roll);
  return { f, r: r0.map((v, i) => c * v + s * u0[i]), u: u0.map((v, i) => c * v - s * r0[i]), lens: 1 / Math.tan((fov * Math.PI) / 360) };
}
// where a point of the world is on the sheet: x, y in sheet px, k sheet px a metre there, z its depth (negative: behind the camera)
export function at(view, p) {
  const { f, r, u, lens } = basis(view), q = sub(p, view.eye), z = dot(q, f), k = (360 * lens) / z;
  return { x: 640 + dot(q, r) * k, y: 360 - dot(q, u) * k, k, z };
}
// the camera for F.cels that stands a drawn figure at a point of the world: its sheet point [ax, foot] on p, `px` sheet px of it `m` metres tall
export function stand(F, view, p, { ax = 640, foot = 700, px = 600, m = 2 } = {}) {
  const a = at(view, p);
  return { x: ax, y: foot, zoom: (a.k * m) / px, roll: view.roll ?? 0, sx: a.x - 640 + F.jolt[0], sy: a.y - 360 + F.jolt[1], z: a.z };
}
// load: once per scene, in its load(F). body: map, skin, air (above)
export function space(F, name, body) { F.air[name] = F.g.pass(HEAD + body + DECL + MAIN); }
// near, far: only what lies between these depths. The far half, then a figure at depth z, then the near half: far = z over it.
export function march(F, name, view, { t = 0, k = 1, a = [0, 0, 0, 0], b = [0, 0, 0, 0], c = [0, 0, 0, 0], d = [0, 0, 0, 0], near = 0.05, far = 1e4, ink = 2.2, step = 1 } = {}) {
  const { f, r, u, lens } = basis(view);
  F.g.draw(F.air[name], F.paint, { uT: t, uK: k, uA: a, uB: b, uC: c, uD: d, uEye: view.eye, uRight: r, uUp: u, uFwd: f, uLens: lens, uRange: [near, far], uJolt: F.jolt, uInk: ink, uStep: step }, far < 1e4 ? "over" : null);
}

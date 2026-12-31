// The pup's surf: two breaking waves off its flanks and the wake that crusts over behind it, one mesh and one shader.
// The path is kept here by age; the shader bends a flat grid along it.

import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import { ORIGIN } from "../../../lib/world/below";

const DEEP = -0.98;
const WAVE = 16, WAVE_T = 0.62; // points along a wave, and how old its tail is (s)
const WAKE = 32, WAKE_T = 3.2;
const STEP = 0.03, KEPT = Math.ceil(WAKE_T / STEP) + 8;

const vertexShader = /* glsl */ `
uniform vec4 uWave[${WAVE}], uWake[${WAKE}];
uniform float uFast, uTime;
varying vec3 vAt;
varying vec2 vLies;
varying float vOn;
vec4 along(float a, bool wake) {
  float f = a * (wake ? ${WAKE - 1}.0 : ${WAVE - 1}.0);
  int i = int(min(f, wake ? ${WAKE - 2}.0 : ${WAVE - 2}.0));
  return wake ? mix(uWake[i], uWake[i + 1], f - float(i)) : mix(uWave[i], uWave[i + 1], f - float(i));
}
void main() {
  float a = position.x, v = position.y, side = position.z;
  bool wake = side == 0.0;
  vec4 p = along(a, wake);
  float on = length(p.zw);
  vec2 dir = p.zw / max(on, 1e-3), out2 = vec2(-dir.y, dir.x);
  vec3 at = vec3(p.x, ${(DEEP + 0.05).toFixed(2)}, p.y);
  if (wake) at.xz += out2 * v * (0.42 + 0.72 * smoothstep(0.0, 0.14, a) + 0.3 * a);
  else {
    // the profile leaves the lava leaning out, climbs, and turns over: less so as it ages
    float high = uFast * on * sin(3.1416 * pow(mix(0.09, 1.0, a), 0.6));
    float r = high * 2.15 * (1.0 + 0.09 * sin(a * 10.0 - uTime * 7.0 + side) + 0.05 * sin(a * 23.0 - uTime * 13.0));
    float turn = v * mix(2.5, 1.7, a);
    float over = cos(0.2) - cos(0.2 + turn), up = sin(0.2 + turn) - sin(0.2);
    at.xz += out2 * side * (0.62 + 1.9 * a + over * r * 0.66) - dir * v * v * r * 0.75;
    at.y += up * r - 0.1;
  }
  vAt = vec3(a, v, side);
  vLies = at.xz;
  vOn = on;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
}`;

const fragmentShader = /* glsl */ `
uniform float uTime, uRun, uSpeed;
varying vec3 vAt;
varying vec2 vLies;
varying float vOn;
float hash(vec2 c) {
  vec3 q = fract(vec3(c.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// how far from the seam between two crust plates
float seam(vec2 p) {
  vec2 i = floor(p);
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i + vec2(x, y);
    float d = length(c + 0.15 + 0.7 * vec2(hash(c), hash(c + 17.0)) - p);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return b - a;
}
float cut(float x, float at) { float w = fwidth(x) * 0.7 + 1e-4; return smoothstep(at - w, at + w, x); }
vec3 molten(float heat) {
  vec3 c = mix(vec3(0.03, 0.004, 0.012), vec3(0.22, 0.008, 0.016), cut(heat, 0.08));
  c = mix(c, vec3(0.8, 0.045, 0.008), cut(heat, 0.24));
  c = mix(c, vec3(1.15, 0.22, 0.015), cut(heat, 0.42));
  c = mix(c, vec3(1.35, 0.55, 0.04), cut(heat, 0.6));
  return mix(c, vec3(1.6, 1.15, 0.42), cut(heat, 0.78));
}
void main() {
  float a = vAt.x, v = vAt.y;
  float heat;
  if (vAt.z == 0.0) {
    float age = a * ${WAKE_T.toFixed(1)};
    vec2 q = vLies * 0.85;
    float n = noise(q * 1.7) * 0.6 + noise(q * 4.3) * 0.4, rim = abs(v);
    if (vOn < 0.15 + 0.8 * n || rim > 0.7 + 0.3 * n || n < (age - 2.2) * 1.05) discard;
    heat = 1.0 - age * 0.46 - rim * 0.5 + (n - 0.5) * 0.5;
    float gap = seam(q * vec2(1.1, 1.3));
    heat = max(heat, (1.0 - smoothstep(0.05, 0.11, gap)) * (1.0 - smoothstep(1.5, 2.6, age)) * 0.7 * smoothstep(0.5, 0.9, age));
  } else {
    // the streaks climb the wave and are swept back by the ride
    float run = 0.5 * (uRun - a * uSpeed * ${WAVE_T.toFixed(2)});
    float n = noise(vec2(run * 1.5 + v * 1.1, v * 2.4 - uTime * 3.2)) * 0.6 + noise(vec2(run * 3.6 + v * 2.0, v * 4.5 - uTime * 5.0)) * 0.4;
    float finger = noise(vec2(run * 2.3 + 40.0 * vAt.z, uTime * 0.8)) * 0.65 + noise(vec2(run * 6.0, uTime * 1.7)) * 0.35;
    float edge = 1.0 - 0.5 * smoothstep(0.38, 0.72, finger) * (0.35 + a) - 0.12 * a;
    if (vOn < 0.4 || v > edge || n < (a - 0.55) * 2.1) discard;
    float lip = v / edge;
    heat = 0.3 + 0.3 * v + (n - 0.5) * 0.5 + 0.16 * (1.0 - a);
    heat += 0.3 * smoothstep(0.62, 0.7, noise(vec2(run * 7.0 + v * 3.5, v * 1.6 - uTime * 3.6)));
    if (!gl_FrontFacing == (vAt.z > 0.0)) heat -= 0.14;
    heat = max(max(heat, 0.27), cut(lip, 0.86) * (1.05 - 0.4 * a));
  }
  gl_FragColor = vec4(molten(heat), 1.0);
  #include <colorspace_fragment>
}`;

// position holds (age 0..1, across, side): side -1 and 1 are the waves, 0 the wake
function grid() {
  const at = [], index = [];
  for (const [side, n, m, from] of [[-1, 40, 12, 0], [1, 40, 12, 0], [0, 64, 2, -1]]) {
    const first = at.length / 3;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) at.push(i / n, from + ((1 - from) * j) / m, side);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const k = first + i * (m + 1) + j;
      index.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3));
  g.setIndex(index);
  return g;
}

export class Surf {
  constructor() {
    const vecs = (n) => ({ value: Array.from({ length: n }, () => new Vector4()) });
    this.u = { uWave: vecs(WAVE), uWake: vecs(WAKE), uFast: { value: 0 }, uTime: { value: 0 }, uRun: { value: 0 }, uSpeed: { value: 0 } };
    this.mesh = new Mesh(grid(), new ShaderMaterial({ uniforms: this.u, vertexShader, fragmentShader, side: DoubleSide, toneMapped: false }));
    this.mesh.position.set(ORIGIN.x, 0, ORIGIN.z);
    this.mesh.frustumCulled = false;
    this.path = Array.from({ length: KEPT }, () => ({ x: 0, z: 0, dx: 0, dz: 0, born: -99 })); // newest first
    this.lit = -99;
  }

  // fast: 0..1, how hard it throws; on: the pup is out on the lava and moving
  step(t, dt, seal, fast, on) {
    const { path, u } = this, v = seal.speed || 1, was = path[0];
    const now = { x: seal.x, z: seal.z, dx: on ? seal.vx / v : 0, dz: on ? seal.vz / v : 0, born: t };
    if (Math.hypot(now.x - was.x, now.z - was.z) > 6) for (const p of path) Object.assign(p, now, { dx: 0, dz: 0, born: -99 }); // set down elsewhere
    if (t - was.born >= STEP) path.unshift(Object.assign(path.pop(), now));
    if (!on && this.lit === this.at) path.slice(0, 5).forEach((p, k) => { p.dx *= k / 5; p.dz *= k / 5; }); // the wake frays where it ends
    this.at = t;
    if (on) this.lit = t;
    this.mesh.visible = t - this.lit < WAKE_T + 0.1;
    if (!this.mesh.visible) return;
    u.uFast.value = fast;
    u.uTime.value = t % 1000;
    u.uSpeed.value = seal.speed;
    u.uRun.value = (u.uRun.value + seal.speed * dt) % 4000;
    for (const [list, span] of [[u.uWave.value, WAVE_T], [u.uWake.value, WAKE_T]]) {
      let i = -1, a = now, b = path[0];
      list.forEach((to, k) => {
        const born = t - (k / (list.length - 1)) * span;
        while (b.born > born && i < path.length - 2) { a = b; i++; b = path[i + 1]; }
        const f = a.born - b.born > 1e-4 ? Math.min(1, Math.max(0, (a.born - born) / (a.born - b.born))) : 0;
        const m = (p, q) => p + (q - p) * f;
        if (b.born < 0) to.set(a.x - ORIGIN.x, a.z - ORIGIN.z, 0, 0);
        else to.set(m(a.x, b.x) - ORIGIN.x, m(a.z, b.z) - ORIGIN.z, m(a.dx, b.dx), m(a.dz, b.dz));
      });
    }
  }
}

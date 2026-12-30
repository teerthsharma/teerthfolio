"use client";

// The black glass. One plane that follows the pup; the view ray is carried down through it to ice, bubbles, caustics,
// aurora, stars and a galaxy, each at its own depth. Everything is periodic in PERIOD, so the torus closes, and so what stands
// still (galaxy, frost, where the cracks run) is painted once into tiles, and the noise comes from one small atlas.

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  Camera, Color, DataTexture, HalfFloatType, LinearFilter, Mesh, PlaneGeometry, RedFormat, RepeatWrapping, RGFormat, ShaderMaterial,
  UniformsLib, UniformsUtils, UnsignedByteType, Vector2, Vector4, WebGLRenderTarget,
} from "three";
import { BELOW_BY_ID, ORIGIN, PERIOD } from "../../../lib/world/below";
import { live } from "../../../lib/world/store";
import { SEAL, T } from "./kit";

const PROGRAMMES = ["u-sameworld", "u-alcyone", "u-weddell", "u-baikal", "u-leopard"];
const POOLS = ["u-lab", ...PROGRAMMES, "u-collapse", "u-latent"];
const POOL_POWER = { "u-lab": 0.85, "u-weddell": 1.15 };
const RINGS = 6;
const STEP = 1.7;

const home = (id) => new Vector2(BELOW_BY_ID[id].home.x - ORIGIN.x, BELOW_BY_ID[id].home.z - ORIGIN.z);
const num = (v) => v.toFixed(1);

// Value noise as a picture: for every lattice size n a block of (n + 1)^2 texels, its first row and column repeated at the end so
// that the sampler's own blend closes the period. HASH is the shader's hash().
const LATTICES = [396, 220, 132, 120, 90, 88, 57, 40, 36, 33, 24, 23, 18, 12, 11, 9, 7, 5];
const CELLS = [16, 29]; // of the two crack webs
const fract = (v) => v - Math.floor(v);
const HASH = (x, y) => {
  const a = fract(x * 0.1031), b = fract(y * 0.1031), d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
  return fract((a + b + 2 * d) * (a + d));
};
const at = {};
const [AW, AH] = (() => {
  let x = 0, y = 0, row = 0;
  for (const n of LATTICES) {
    if (x + n + 1 > 640) { x = 0; y += row; row = 0; }
    at[n] = [x, y];
    x += n + 1;
    row = Math.max(row, n + 1);
  }
  return [640, y + row];
})();
function atlas() {
  const data = new Uint8Array(AW * AH);
  for (const n of LATTICES) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) data[(at[n][1] + j) * AW + at[n][0] + i] = HASH(i % n, j % n) * 255;
  const t = new DataTexture(data, AW, AH, RedFormat);
  t.minFilter = t.magFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}
function seeds() {
  const w = CELLS[0] + CELLS[1], data = new Uint8Array(w * CELLS[1] * 2);
  CELLS.forEach((n, k) => { for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) data.set([HASH(i, j) * 255, HASH(i + 19.19, j + 19.19) * 255], (j * w + i + k * CELLS[0]) * 2); });
  const t = new DataTexture(data, w, CELLS[1], RGFormat);
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

const NOISE = /* glsl */ `
uniform sampler2D uNoise;
const float P = ${num(PERIOD)};
const float TAU = 6.2831853;
${LATTICES.map((n) => `const vec3 N${n} = vec3(${num(n)}, ${num(at[n][0])}, ${num(at[n][1])});`).join("\n")}
float noise(vec2 x, vec3 n) {
  x *= n.x / P;
  vec2 i = floor(x), f = fract(x);
  return texture2D(uNoise, (n.yz + mod(i + 0.5, n.x) + f * f * (3.0 - 2.0 * f)) / vec2(${num(AW)}, ${num(AH)})).r;
}`;

const SKY = /* glsl */ `
  float s = (p.x + 2.0 * p.y) / P + 0.07 * sin(p.x * TAU / P * 3.0);
  float band = exp(-pow((fract(s) - 0.5) * 4.6, 2.0));
  float cloud = noise(p, N24) * 0.6 + noise(p, N57) * 0.4;
  float lane = smoothstep(0.35, 0.65, noise(p + 40.0, N36));
  vec3 milk = mix(vec3(0.16, 0.05, 0.3), vec3(0.05, 0.2, 0.34), noise(p, N12));
  milk = mix(milk, vec3(0.55, 0.28, 0.34), smoothstep(0.62, 0.95, cloud) * band);
  gl_FragColor = vec4(milk * band * (0.12 + 1.15 * cloud * cloud) * (0.35 + 0.65 * lane), band);`;
// r: frost, g: which web of cracks, b: where the upper one shows, a: where the caustics do
const GROUND = /* glsl */ `
  vec2 bend = vec2(noise(p, N88), noise(p + 31.0, N88)) - 0.5;
  gl_FragColor = vec4(smoothstep(0.62, 0.92, noise(p + bend * 3.0, N33) * 0.65 + noise(p, N120) * 0.35), smoothstep(0.42, 0.62, noise(p, N11)),
    smoothstep(0.45, 0.8, noise(p + 70.0, N23)), smoothstep(0.3, 0.8, noise(p, N18)));`;

function tile(gl, size, type, body, uNoise) {
  const target = new WebGLRenderTarget(size, size, { type, wrapS: RepeatWrapping, wrapT: RepeatWrapping, depthBuffer: false });
  const quad = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { uNoise },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `varying vec2 vUv;${NOISE}\nvoid main() { vec2 p = vUv * P;${body}\n}`,
    depthTest: false, depthWrite: false,
  }));
  quad.frustumCulled = false;
  const draw = () => {
    const before = gl.getRenderTarget();
    gl.setRenderTarget(target);
    gl.render(quad, new Camera());
    gl.setRenderTarget(before);
    quad.geometry.dispose();
    quad.material.dispose();
  };
  draw();
  gl.domElement.addEventListener("webglcontextrestored", draw); // a target comes back empty; three's own handler has run by now
  return { value: target.texture };
}
let painted = null; // once a page: a second visit finds it ready
function paint(gl) {
  if (painted?.gl === gl) return painted.maps;
  const uNoise = { value: atlas() };
  painted = { gl, maps: { uNoise, uSeeds: { value: seeds() }, uSky: tile(gl, 1024, HalfFloatType, SKY, uNoise), uGround: tile(gl, 1024, UnsignedByteType, GROUND, uNoise) } };
  return painted.maps;
}

const vertexShader = /* glsl */ `
varying vec3 vWorld;
#include <fog_pars_vertex>
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const fragmentShader = /* glsl */ `
uniform float uTime;
uniform vec2 uOrigin, uSeal;
uniform vec4 uRing[${RINGS}];
uniform vec2 uPool[${POOLS.length}], uVein[${PROGRAMMES.length}];
uniform vec3 uPoolColor[${POOLS.length}], uVeinColor[${PROGRAMMES.length}];
uniform vec2 uPoolShape[${POOLS.length}];
varying vec3 vWorld;
#include <fog_pars_fragment>
uniform sampler2D uSky, uGround;
uniform highp sampler2D uSeeds;
${NOISE}

float hash(vec2 c) {
  vec3 q = fract(vec3(c.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec2 hash2(vec2 c) { return vec2(hash(c), hash(c + 19.19)); }
vec2 wrapP(vec2 d) { return d - P * floor(d / P + 0.5); }

float cracks(vec2 x, float n, int from) {
  x *= n / P;
  vec2 i = floor(x), f = fract(x);
  float a = 8.0, b = 8.0;
  for (int k = 0; k < 9; k++) {
    vec2 g = vec2(float(k % 3) - 1.0, float(k / 3) - 1.0);
    vec2 r = g + texelFetch(uSeeds, ivec2(mod(i + g + 0.5, n)) + ivec2(from, 0), 0).rg - f;
    float d = dot(r, r);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return sqrt(b) - sqrt(a);
}

vec3 stars(vec2 q, float n, float keep, float rad, float soft) {
  vec2 x = q * n / P, i = mod(floor(x), n), f = fract(x);
  float h = hash(i + n);
  if (h < keep) return vec3(0.0);
  float m = (h - keep) / (1.0 - keep);
  vec2 d = f - 0.2 - 0.6 * hash2(i);
  float aa = max(length(fwidth(x)) * 0.6, 0.001);
  float r = rad * (0.45 + 0.75 * m);
  float l = length(d);
  float core = smoothstep(r + aa, r * 0.2, l) * min(1.0, r / aa);
  // the halo dies inside its own cell, or it would be cut square
  float halo = soft * exp(-l * l / (r * r * 7.0)) * smoothstep(0.2, 0.06, l);
  float tw = 0.7 + 0.3 * sin(uTime * (0.6 + 2.0 * m) + h * 90.0);
  vec3 tint = mix(vec3(0.55, 0.75, 1.0), vec3(1.0, 0.82, 0.55), step(0.72, hash(i + 7.0)));
  tint = mix(tint, vec3(0.9, 0.6, 1.0), step(0.88, hash(i + 3.0)));
  return tint * (core * (0.35 + 1.5 * m * m) + halo * m) * tw;
}

float bubbles(vec2 q, float n, float keep) {
  vec2 x = q * n / P, i = mod(floor(x), n), f = fract(x);
  float h = hash(i + 3.3);
  if (h < keep) return 0.0;
  vec2 d = f - 0.25 - 0.5 * hash2(i + 5.0);
  float r = 0.05 + 0.13 * hash(i + 9.0);
  float l = length(d), aa = length(fwidth(x)) + 0.01;
  float rim = smoothstep(aa, 0.0, abs(l - r) - 0.012);
  float glint = smoothstep(r * 0.35, 0.0, length(d + vec2(r * 0.4, r * 0.4)));
  float body = smoothstep(r, r * 0.2, l) * 0.12;
  return rim * 0.6 + glint + body;
}

vec3 curtain(vec2 p, vec2 slope, float z0, float k, float speed, vec3 low, vec3 high) {
  float w = TAU / P;
  float x = p.x + slope.x * 5.0;
  float z = z0 + 7.0 * sin(x * w * k + uTime * speed) + 3.0 * sin(x * w * (k + 3.0) - uTime * speed * 1.6);
  float turn = mod(p.y - z, P * 0.5);
  float h = turn / max(-slope.y, 0.3);
  float rays = noise(vec2(x + uTime * speed * 2.0, z0), N220);
  rays = 0.25 + rays * rays * 1.5 + 0.35 * noise(vec2(x - uTime * speed * 4.0, z0 + 9.0), N90);
  float hem = 2.2 + 1.6 * sin(x * w * 7.0 + uTime * 0.21) + noise(vec2(x, 3.0), N40) * 2.0;
  float fall = smoothstep(hem - 0.5, hem + 0.5, h) * exp(-max(h - hem, 0.0) / 6.5);
  float edge = exp(-pow((h - hem - 0.4) * 1.5, 2.0));
  float patchy = smoothstep(0.2, 0.75, noise(vec2(x + uTime * 1.3, z0 * 3.0), N18));
  vec3 c = mix(low, high, smoothstep(hem, hem + 8.0, h));
  return (c * fall * rays + low * edge * 0.8) * patchy * smoothstep(P * 0.5, P * 0.32, turn);
}

void main() {
  vec3 ray = vWorld - cameraPosition;
  float dist = length(ray);
  vec3 v = ray / dist;
  vec2 p = vWorld.xz - uOrigin;
  vec2 slope = v.xz / max(-v.y, 0.14);
  float graze = smoothstep(0.62, 0.14, -v.y);

  vec3 col = mix(vec3(0.0045, 0.008, 0.036), vec3(0.028, 0.012, 0.085), graze);
  float wash = noise(p + slope * 30.0 + uTime * 0.5, N7), wash2 = noise(p + slope * 50.0 - uTime * 0.35, N5);
  col += vec3(0.0, 0.035, 0.055) * smoothstep(0.35, 0.95, wash) + vec3(0.04, 0.005, 0.07) * smoothstep(0.4, 0.95, wash2);

  vec2 g = p + slope * 70.0;
  vec4 sky = texture2D(uSky, g / P);
  col += sky.rgb;
  col += stars(g, 190.0, 0.93 - 0.3 * sky.a, 0.07, 0.0) * 0.6;
  col += stars(p + slope * 34.0, 100.0, 0.86, 0.075, 0.1) * 0.9;
  col += stars(p + slope * 13.0, 46.0, 0.86, 0.06, 0.45) * 1.3;

  col += curtain(p, slope, 4.0, 2.0, 0.11, vec3(0.02, 0.5, 0.3), vec3(0.16, 0.04, 0.4)) * 0.3;
  col += curtain(p, slope, 37.0, 3.0, -0.08, vec3(0.03, 0.3, 0.5), vec3(0.4, 0.03, 0.26)) * 0.27;

  vec4 ground = texture2D(uGround, p / P);
  vec2 cw = (p + slope * 2.4) * (TAU / P);
  cw += vec2(sin(cw.y * 23.0 + uTime * 0.5), sin(cw.x * 19.0 - uTime * 0.4)) * 0.035;
  float web = abs(sin(cw.x * 31.0 + sin(cw.y * 17.0 + uTime * 0.7)) + sin(cw.y * 29.0 + sin(cw.x * 21.0 - uTime * 0.6)));
  web = pow(clamp(1.0 - web * 0.75, 0.0, 1.0), 3.0);
  col += vec3(0.01, 0.09, 0.11) * web * ground.a * (1.0 - graze * 0.7);

  vec2 sd = vWorld.xz - uSeal;
  float l2 = dot(sd, sd);
  float near = 1.0 - smoothstep(26.0, 55.0, dist);
  // each web is searched only where it shows; the pixel's own size stands in for fwidth, which a branch has no right to
  float px = length(fwidth(p)) / P;
  vec2 bend = vec2(noise(p, N88), noise(p + 31.0, N88)) - 0.5;
  float where = ground.g, thin = (1.0 - where) * ground.b, line = 0.0;
  if (where * near > 0.0) {
    float deep = cracks(p + slope * 1.3 + bend * 1.4, 16.0, 0);
    col += vec3(0.05, 0.16, 0.3) * (smoothstep((px * 16.0 + 0.004) * 1.6, 0.0, deep - 0.006) * 0.5 + exp(-deep * 14.0) * 0.12) * where * near;
  }
  if (thin * near > 0.0 || l2 < 200.0) {
    float top = cracks(p + slope * 0.12 + bend * 0.9, 29.0, 16);
    line = smoothstep(0.012, 0.0, top - 0.003);
    col += vec3(0.16, 0.34, 0.5) * smoothstep((px * 29.0 + 0.003) * 1.3, 0.0, top - 0.003) * thin * 0.42 * near;
  }
  col += vec3(0.25, 0.55, 0.8) * bubbles(p + slope * 0.7, 150.0, 0.8) * 0.3 * near;
  col += vec3(0.2, 0.4, 0.65) * bubbles(p + slope * 1.8, 90.0, 0.75) * 0.2 * near;
  col = mix(col, vec3(0.09, 0.14, 0.27), ground.r * 0.4);

  col *= 0.84;

  for (int i = 0; i < ${PROGRAMMES.length}; i++) {
    vec2 b = uVein[i];
    vec2 q = wrapP(p - b * 0.5) + b * 0.5;
    float len = length(b);
    float t = clamp(dot(q, b) / (len * len), 0.0, 1.0);
    float along = t * len;
    float fade = smoothstep(5.0, 8.0, along) * smoothstep(len - 3.0, len - 7.0, along);
    vec2 side = vec2(-b.y, b.x) / len;
    float off = dot(q - b * t, side);
    if (fade <= 0.0 || abs(off) > 5.0) continue;
    float wob = sin(along * 0.45 + float(i) * 2.0) * 0.9 + sin(along * 1.27 + float(i)) * 0.3 + (noise(vec2(along * 3.0, float(i) * 17.0), N132) - 0.5) * 0.7;
    float d = abs(off - wob * smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.85, t));
    d = max(d, length(q - b * t) - abs(wob) - 0.5);
    float head = fract(along / 17.0 - uTime * 0.16 + float(i) * 0.2);
    float pulse = pow(head, 9.0) * smoothstep(1.0, 0.985, head);
    col += uVeinColor[i] * fade * (exp(-d * d * 90.0) * (0.16 + 2.2 * pulse) + exp(-d * d * 1.6) * (0.012 + 0.2 * pulse));
  }

  float ripple = noise(vec2(p.x * 3.0, p.y * 14.0 + uTime * 3.0), N396);
  for (int i = 0; i < ${POOLS.length}; i++) {
    vec2 d = wrapP(p - uPool[i]);
    float r = uPoolShape[i].x;
    if (abs(d.x) > 3.0 * r || d.y < -3.0 * r || d.y > 9.0 * r) continue;
    float l = length(d) / r;
    col += uPoolColor[i] * exp(-l * l * 0.8) * (0.12 + 0.025 * sin(uTime * 0.8 + float(i) * 2.1)) * uPoolShape[i].y;
    float mirror = exp(-d.x * d.x / (r * r * 0.22)) * smoothstep(0.0, r * 0.7, d.y) * exp(-d.y / (r * 1.7));
    col += uPoolColor[i] * mirror * (0.04 + 0.2 * ripple * ripple) * uPoolShape[i].y;
  }

  col *= 1.0 - 0.25 * exp(-l2 / 2.2);
  col += vec3(0.07, 0.2, 0.27) * exp(-l2 / 9.0) + vec3(0.2, 0.17, 0.13) * exp(-pow((sqrt(l2) - 1.35) * 1.3, 2.0)) * 0.35;
  col += vec3(0.1, 0.22, 0.3) * exp(-l2 / 40.0) * line * near;
  for (int i = 0; i < ${RINGS}; i++) {
    float age = uTime - uRing[i].z;
    if (age < 0.0 || age > 2.4) continue;
    float d = length(wrapP(vWorld.xz - uRing[i].xy)) - 0.7 - age * 2.3;
    float ring = exp(-d * d * 45.0) + 0.45 * exp(-pow((d + 0.55) * 7.0, 2.0));
    col += vec3(0.18, 0.55, 0.62) * ring * exp(-age * 1.7) * uRing[i].w;
  }

  float far = smoothstep(27.0, 60.0, dist);
  if (far > 0.0) {
    vec3 haze = mix(vec3(0.05, 0.03, 0.17), vec3(0.015, 0.13, 0.19), noise(vec2(vWorld.x + uTime * 1.5, uTime), N9));
    haze += vec3(0.16, 0.05, 0.2) * pow(noise(vec2(vWorld.x * 2.0 - uTime, 5.0), N24), 2.0);
    col = mix(col, haze, far * 0.85);
  }

  gl_FragColor = vec4(col, 1.0);
  #include <fog_fragment>
}`;

export default function Floor() {
  const ref = useRef();
  const gl = useThree((s) => s.gl);
  const geometry = useMemo(() => new PlaneGeometry(150, 110).rotateX(-Math.PI / 2), []);
  const material = useMemo(() => new ShaderMaterial({
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      ...paint(gl),
      uTime: T,
      uSeal: SEAL,
      uOrigin: { value: new Vector2(ORIGIN.x, ORIGIN.z) },
      uRing: { value: Array.from({ length: RINGS }, () => new Vector4(0, 0, -100, 0)) },
      uPool: { value: POOLS.map(home) },
      uPoolColor: { value: POOLS.map((id) => new Color(BELOW_BY_ID[id].color)) },
      uPoolShape: { value: POOLS.map((id) => new Vector2(BELOW_BY_ID[id].radius + 1.6, POOL_POWER[id] ?? 1)) },
      uVein: { value: PROGRAMMES.map(home) },
      uVeinColor: { value: PROGRAMMES.map((id) => new Color(BELOW_BY_ID[id].color)) },
    },
    vertexShader, fragmentShader, fog: true, depthWrite: false,
  }), [gl]);
  const step = useMemo(() => ({ x: null, z: null, next: 0 }), []);

  useFrame(() => {
    const { x, z, speed } = live.seal;
    ref.current.position.set(x, 0, z - 30);
    const moved = step.x === null ? Infinity : Math.hypot(x - step.x, z - step.z);
    if (moved < STEP) return;
    if (speed > 0.6 && moved < 4 * STEP) {
      material.uniforms.uRing.value[step.next].set(x, z, T.value, Math.min(1, 0.45 + speed / 14));
      step.next = (step.next + 1) % RINGS;
    }
    step.x = x;
    step.z = z;
  });

  return <mesh ref={ref} geometry={geometry} material={material} renderOrder={-20} frustumCulled={false} />;
}

// The Underside's shared kit: painted merged shapes, the self-lit solid, the glowing quads, the glass and the torus seat.

import {
  AdditiveBlending, BufferAttribute, Color, DoubleSide, Euler, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4,
  MeshBasicMaterial, MeshStandardMaterial, Quaternion, ShaderMaterial, Sphere, SphereGeometry, UniformsLib, UniformsUtils, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TINT, patch } from "../../../lib/world/shading";
import { live } from "../../../lib/world/store";

export const T = { value: 0 };
export const SEAL = { value: new Vector2() };
export const FAR = 45;

const m4 = new Matrix4(), quat = new Quaternion(), eul = new Euler(), at = new Vector3(), size = new Vector3();

// One painted piece, scaled, turned, then moved. k above 1 makes a glowing piece burn brighter.
export function part(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, k = 1 } = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute("uv");
  m4.compose(at.fromArray(p), quat.setFromEuler(eul.set(...r)), Array.isArray(s) ? size.fromArray(s) : size.setScalar(s));
  g.applyMatrix4(m4);
  const c = new Color(color).multiplyScalar(k);
  const col = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < col.length; i += 3) col.set([c.r, c.g, c.b], i);
  g.setAttribute("color", new BufferAttribute(col, 3));
  return g;
}
export const merge = (parts) => mergeGeometries(parts);

function selfLit(shader) {
  Object.assign(shader.uniforms, TINT);
  shader.fragmentShader = patch(shader.fragmentShader, [["#include <emissivemap_fragment>", "totalEmissiveRadiance *= vColor;"]]);
}
function solid(flat, roughness, metalness, glow) {
  const m = new MeshStandardMaterial({ vertexColors: true, flatShading: flat, roughness, metalness, emissive: "#ffffff", emissiveIntensity: glow });
  m.onBeforeCompile = selfLit;
  m.customProgramCacheKey = () => "below-solid";
  return m;
}
export const SOLID = solid(true, 0.85, 0, 0.16);
export const SOFT = solid(false, 0.6, 0, 0.16);
export const GEM = solid(true, 0.12, 0.05, 0.4);
export const LIT = new MeshBasicMaterial({ vertexColors: true });
export const BEAM = new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });

const TORUS = /* glsl */ `
vec3 torusAt(float u, float v, float which, float t, float lift, out vec3 n) {
  float R = 2.15 + 0.22 * sin(u * 3.0 + t * 0.9 + which * 2.0) + 0.1 * sin(u * 5.0 - t * 1.7);
  float r = 0.46 * (1.0 + 0.38 * sin(u * 2.0 - t * 1.4 + which * 3.0) + 0.16 * sin(u * 7.0 + t * 2.3)) * lift;
  vec3 radial = vec3(cos(u), sin(u), 0.0), side = vec3(0.0, 0.0, 1.0);
  n = radial * cos(v) + side * sin(v);
  vec3 p = radial * R + side * 0.24 * sin(u * 2.0 + t * 0.7 + which) + n * r;
  if (which > 0.5) {
    float a = -1.22 + 0.22 * sin(t * 0.4);
    mat3 tip = mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a));
    p = tip * p; n = tip * n;
  }
  p.x += which > 0.5 ? 1.1 : -1.1;
  float y = 0.4 + 0.35 * sin(t * 0.23);
  mat3 turn = mat3(cos(y), 0.0, -sin(y), 0.0, 1.0, 0.0, sin(y), 0.0, cos(y));
  n = turn * n;
  return turn * p + vec3(0.0, 3.35, 0.0);
}`;

const fogged = (extra) => ({ ...UniformsUtils.clone(UniformsLib.fog), uTime: T, ...extra });

// GLOWING QUADS. move = (speed, span, phase, mode): 0 faces the lens, 1 lies on the glass, 2 streams round the tori,
export const GLOW = new ShaderMaterial({
  uniforms: fogged({ uSeal: SEAL }),
  vertexShader: /* glsl */ `
uniform float uTime;
uniform vec2 uSeal;
attribute vec3 aAt;
attribute vec2 aSize;
attribute vec4 aColor, aMove;
varying vec2 vUv;
varying vec4 vColor;
varying float vMode;
#include <fog_pars_vertex>
${TORUS}
void main() {
  vUv = position.xy;
  vColor = aColor;
  vMode = aMove.w;
  vec3 c = aAt;
  if (aMove.w > 1.5 && aMove.w < 2.5) {
    vec3 n;
    c = torusAt(aAt.x + uTime * aMove.x, aAt.y + uTime * aMove.y, aAt.z, uTime, 1.35 + aMove.z, n);
  } else if (aMove.x != 0.0) {
    float k = fract((uTime * aMove.x) / aMove.y + aMove.z);
    c.y += k * aMove.y;
    vColor.a *= smoothstep(0.0, 0.12, k) * smoothstep(1.0, 0.75, k);
  } else {
    vColor.a *= 0.86 + 0.14 * sin(uTime * 1.3 + aMove.z * 6.283);
  }
  vec4 w = modelMatrix * vec4(c, 1.0);
  if (aMove.w > 2.5 && aMove.w < 3.5) {
    w.xz = uSeal + mod(c.xz + vec2(sin(uTime * 0.3 + aMove.z * 9.0), cos(uTime * 0.23 + aMove.z * 7.0)) - uSeal + vec2(20.0, 36.0), vec2(40.0, 48.0)) - vec2(20.0, 36.0);
  }
  vec4 mvPosition;
  if (aMove.w > 0.5 && aMove.w < 1.5) {
    w.xz += position.xy * aSize;
    mvPosition = viewMatrix * w;
  } else if (aMove.w > 3.5) {
    w.x += position.x * aSize.x;
    w.y += (position.y * 0.5 + 0.5) * aSize.y;
    mvPosition = viewMatrix * w;
  } else {
    mvPosition = viewMatrix * w;
    mvPosition.xy += position.xy * aSize;
  }
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
  fragmentShader: /* glsl */ `
varying vec2 vUv;
varying vec4 vColor;
varying float vMode;
#include <fog_pars_fragment>
void main() {
  float a;
  if (vMode > 3.5) {
    float h = vUv.y * 0.5 + 0.5;
    a = (exp(-vUv.x * vUv.x * 3.0) - 0.05) * pow(1.0 - h, 0.9) * smoothstep(0.0, 0.05, h);
    a = max(a, 0.0) * (0.85 + 0.15 * sin(vUv.x * 17.0 + vMode));
  } else {
    float d = dot(vUv, vUv);
    a = max(0.0, exp(-d * 4.0) - 0.0183);
  }
  #ifdef USE_FOG
    a *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  gl_FragColor = vec4(vColor.rgb, a * vColor.a);
}`,
  transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, fog: true,
});

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0]);

// list: { p, s (number or [w, h]), c, a, mode, speed, span, phase }
export function quads(list, reach = 14) {
  const g = new InstancedBufferGeometry();
  g.setAttribute("position", new BufferAttribute(QUAD, 3));
  const n = list.length, where = new Float32Array(n * 3), sz = new Float32Array(n * 2), col = new Float32Array(n * 4), move = new Float32Array(n * 4);
  const c = new Color();
  list.forEach((q, i) => {
    where.set(q.p, i * 3);
    sz.set(Array.isArray(q.s) ? q.s : [q.s, q.s], i * 2);
    c.set(q.c);
    col.set([c.r, c.g, c.b, q.a ?? 1], i * 4);
    move.set([q.speed ?? 0, q.span ?? 1, q.phase ?? (i * 0.618) % 1, q.mode ?? 0], i * 4);
  });
  g.setAttribute("aAt", new InstancedBufferAttribute(where, 3));
  g.setAttribute("aSize", new InstancedBufferAttribute(sz, 2));
  g.setAttribute("aColor", new InstancedBufferAttribute(col, 4));
  g.setAttribute("aMove", new InstancedBufferAttribute(move, 4));
  g.instanceCount = n;
  g.boundingSphere = new Sphere(new Vector3(0, 3, 0), reach);
  return g;
}

// GLASS. color per vertex; glass = (face alpha, rim alpha, which torus + 1 or 0).
export const GLASS = new ShaderMaterial({
  uniforms: fogged({}),
  vertexShader: /* glsl */ `
uniform float uTime;
attribute vec3 color, glass;
varying vec3 vColor, vN, vW, vLocal;
varying vec2 vGlass;
#include <fog_pars_vertex>
${TORUS}
void main() {
  vec3 p = position, n = normal;
  if (glass.z > 0.5) p = torusAt(position.x, position.y, glass.z - 1.0, uTime, 1.0, n);
  vColor = color;
  vGlass = glass.xy;
  vLocal = p;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vW = w.xyz;
  vN = mat3(modelMatrix) * n;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
  fragmentShader: /* glsl */ `
uniform float uTime;
varying vec3 vColor, vN, vW, vLocal;
varying vec2 vGlass;
#include <fog_pars_fragment>
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float facing = dot(n, v);
  float rim = pow(1.0 - min(abs(facing), 1.0), 2.4);
  vec3 h = normalize(v + normalize(vec3(-0.45, 0.8, 0.4)));
  float spark = pow(max(dot(n, h), 0.0), 90.0) + 0.5 * pow(max(dot(n, normalize(v + vec3(0.5, 0.35, 0.3))), 0.0), 220.0);
  vec3 c = vColor * (0.8 + 1.4 * rim) + vec3(spark);
  c += vColor * 0.35 * pow(0.5 + 0.5 * sin(vLocal.y * 3.0 + vLocal.x * 1.7 - uTime * 0.8), 12.0);
  float a = clamp(vGlass.x + vGlass.y * rim + spark, 0.0, 1.0) * (facing < 0.0 ? 0.6 : 1.0);
  gl_FragColor = vec4(c, a);
  #include <fog_fragment>
}`,
  transparent: true, depthWrite: false, side: DoubleSide, fog: true,
});

export function glaze(geo, color, face, rim, torus = 0) {
  const g = part(geo, color);
  const n = g.attributes.position.count, v = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) v.set([face, rim, torus], i * 3);
  g.setAttribute("glass", new BufferAttribute(v, 3));
  return g;
}

export function tiny(coat = "#eef1ff", dark = "#2a2f55") {
  const ball = new SphereGeometry(1, 8, 6);
  const g = merge([
    part(ball, coat, { p: [0, 0.2, -0.05], s: [0.24, 0.21, 0.36] }),
    part(ball, coat, { p: [0, 0.45, 0.2], s: 0.2 }),
    part(ball, coat, { p: [0, 0.4, 0.37], s: [0.11, 0.085, 0.09] }),
    part(ball, coat, { p: [-0.12, 0.09, -0.43], s: [0.13, 0.04, 0.11] }),
    part(ball, coat, { p: [0.12, 0.09, -0.43], s: [0.13, 0.04, 0.11] }),
    part(ball, dark, { p: [-0.08, 0.49, 0.37], s: 0.033 }),
    part(ball, dark, { p: [0.08, 0.49, 0.37], s: 0.033 }),
    part(ball, dark, { p: [0, 0.43, 0.46], s: 0.035 }),
  ]);
  ball.dispose();
  return g;
}

export function seat(group, p, far = FAR) {
  if (!group) return false;
  group.position.set(p.x, 0, p.z);
  group.visible = Math.hypot(p.x - live.seal.x, p.z - live.seal.z) < far;
  return group.visible;
}

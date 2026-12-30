"use client";

// The domain's ground: blocks of rock with seas of lava one block lower. One plane that follows the pup and lights itself; which
// cell is what comes from lib/world/hell.js, and over lava the view ray is walked down to the wall or the surface it meets.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, PlaneGeometry, RepeatWrapping, ShaderMaterial, UniformsLib, UniformsUtils, Vector2, Vector4 } from "three";
import { BELOW_BY_ID, ORIGIN, PERIOD } from "../../../lib/world/below";
import { MAP, ROADS, hash } from "../../../lib/world/hell";
import { live } from "../../../lib/world/store";
import { SEAL, T } from "./kit";

const POOLS = Object.keys(BELOW_BY_ID);
const RINGS = 6;
const STEP = 1.7;
const ROCKS = [
  "#5f1226", "#7f1b2d", "#9d2835", "#bd3b3c", // crimson
  "#2a2136", "#382c46", "#473957", "#5b4a6b", // basalt
  "#0c454e", "#125d62", "#1a7876", "#2c988c", // fungus floor
  "#45292a", "#583534", "#6b4240", "#80524d", // soul sand
];

function cells() {
  const t = new DataTexture(MAP, PERIOD, PERIOD);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.needsUpdate = true;
  return t;
}
// 29 m of clouds (r, g) and of cracked plates (b: distance to the nearest crack); eight of them make one period
const TILE = PERIOD / 8;
function clouds(n = 128) {
  const data = new Uint8Array(n * n * 4), soft = (f) => f * f * (3 - 2 * f), web = 11;
  const value = (x, y, k, seed) => {
    const i = Math.floor(x * k), j = Math.floor(y * k), u = soft(x * k - i), v = soft(y * k - j);
    const h = (a, b) => hash(((i + a) % k) + seed, ((j + b) % k) + seed);
    return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v;
  };
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x / n, v = y / n, ci = Math.floor(u * web), cj = Math.floor(v * web);
      let a = 9, b = 9;
      for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) {
        const i = (ci + r + web) % web, j = (cj + q + web) % web;
        const d = Math.hypot(ci + r + 0.15 + 0.7 * hash(i, j) - u * web, cj + q + 0.15 + 0.7 * hash(i + 19, j + 19) - v * web);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      const fbm = (s) => value(u, v, 4, s) * 0.5 + value(u, v, 9, s) * 0.3 + value(u, v, 21, s) * 0.2;
      data.set([fbm(3) * 255, fbm(57) * 255, Math.min(1, b - a) * 255, 255], (y * n + x) * 4);
    }
  }
  const t = new DataTexture(data, n, n);
  Object.assign(t, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, needsUpdate: true });
  return t;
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
const float P = ${PERIOD.toFixed(1)}, DEEP = 1.0;
uniform float uTime;
uniform vec2 uOrigin, uSeal;
uniform vec3 uRock[16];
uniform vec4 uRing[${RINGS}];
uniform vec2 uPool[${POOLS.length}], uRoad[${ROADS.length}];
uniform vec3 uPoolColor[${POOLS.length}], uRoadColor[${ROADS.length}];
uniform float uPoolSize[${POOLS.length}];
uniform sampler2D uMap, uClouds;
varying vec3 vWorld;
#include <fog_pars_fragment>

vec4 cell(vec2 c) { return texelFetch(uMap, ivec2(mod(c, P)), 0); }
vec3 cloud(vec2 q) { return texture2D(uClouds, q / ${TILE.toFixed(1)}).rgb; }
vec2 wrapP(vec2 d) { return d - P * floor(d / P + 0.5); }
float hash(vec2 c) {
  vec3 q = fract(vec3(c.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
vec3 rock(vec4 c, float level) { return uRock[int(c.g * 3.0 + 0.5) * 4 + int(clamp(level, 0.0, 3.0) + 0.5)]; }

vec3 lava(vec2 q, float shore) {
  vec2 run = vec2(0.32, 0.2) * uTime;
  vec3 a = cloud(q + run), b = cloud(q * 2.0 - run.yx * 1.4 + a.rg * 5.0);
  float heat = a.r * 0.62 + b.g * 0.5;
  float plate = cloud(q + run * 0.45 + (a.gr - 0.5) * 2.4).b;
  float crust = smoothstep(0.52, 0.535, heat) * smoothstep(0.07, 0.13, plate) * smoothstep(0.2, 0.6, shore);
  vec3 c = mix(vec3(1.0, 0.17, 0.012), vec3(1.25, 0.46, 0.045), smoothstep(0.51, 0.495, heat));
  c = mix(c, vec3(1.4, 0.68, 0.1), smoothstep(0.445, 0.43, heat));
  c = mix(c, vec3(1.6, 1.0, 0.3), smoothstep(0.375, 0.36, heat));
  c = mix(c, vec3(0.42, 0.024, 0.018), crust * 0.9);
  c = mix(c, vec3(0.2, 0.012, 0.022), crust * smoothstep(0.24, 0.3, plate) * 0.75);
  float pop = hash(floor(q * 0.7) + floor(uTime * 0.7 + hash(floor(q * 0.7)) * 9.0));
  vec2 f = fract(q * 0.7) - 0.5;
  float age = fract(uTime * 0.7 + hash(floor(q * 0.7)) * 9.0);
  return c + vec3(1.0, 0.6, 0.15) * step(0.93, pop) * smoothstep(0.05, 0.0, abs(length(f) - age * 0.42)) * (1.0 - age);
}

void main() {
  vec3 ray = vWorld - cameraPosition;
  float dist = length(ray);
  vec3 v = ray / dist;
  vec2 p = vWorld.xz - uOrigin, slope = v.xz / max(-v.y, 0.2);
  float px = length(fwidth(p));
  float near = 1.0 - smoothstep(26.0, 56.0, dist);
  vec4 c = cell(floor(p));
  vec3 fog3 = cloud(p * 0.25);
  vec3 col;
  float hot = 0.0;
  if (c.r < 0.5) {
    vec2 f = fract(p);
    float grain = hash(mod(floor(p * 4.0), P * 4.0));
    col = rock(c, c.b * 1.9 + (grain - 0.5) * 0.95 * near + (fog3.r - 0.35) * 3.0);
    float edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));
    col *= 1.0 - 0.42 * smoothstep(0.05 + px, 0.015, edge) * near;
    col *= 1.0 + 0.32 * smoothstep(0.17, 0.09, f.y) * smoothstep(0.03, 0.06, f.y) * near;
    float light = 1.0 - c.a;
    col = mix(col, vec3(0.95, 0.2, 0.022) * (0.55 + 1.6 * dot(col, vec3(0.6, 1.0, 1.0))), light * light * (0.62 + 0.08 * sin(uTime * 0.9 + p.x * 0.4)));
    // an ember block now and then, its cracks alight
    float ember = step(0.965, c.b) * step(abs(c.g - 0.667), 1.0) * step(0.1, abs(c.g - 0.667));
    col = mix(col, vec3(1.3, 0.38, 0.04), ember * smoothstep(0.62, 0.7, hash(floor(p * 5.0))) * (0.75 + 0.25 * sin(uTime * 1.5 + c.b * 900.0)));
  } else {
    vec2 g = floor(p), way = vec2(slope.x < 0.0 ? -1.0 : 1.0, slope.y < 0.0 ? -1.0 : 1.0);
    vec2 s = way * max(abs(slope), vec2(1e-3));
    float h = 0.0;
    vec4 w = c;
    for (int i = 0; i < 4; i++) {
      vec2 t = (g + max(way, 0.0) - p) / s;
      if (t.x < t.y) { h = t.x; g.x += way.x; } else { h = t.y; g.y += way.y; }
      if (h > DEEP) break;
      w = cell(g);
      if (w.r < 0.5) break;
    }
    if (h < DEEP && w.r < 0.5) {
      vec2 hit = p + s * h;
      float up = h / DEEP, along = abs(fract(hit.x) - 0.5) > abs(fract(hit.y) - 0.5) ? hit.y : hit.x;
      col = rock(w, 0.3 + (hash(floor(vec2(along * 4.0, h * 4.0)) + g * 4.0) - 0.4) * 1.6) * 0.62;
      col += vec3(1.1, 0.26, 0.03) * up * up * 0.95;
    } else {
      vec2 q = p + s * DEEP;
      col = lava(q, cell(floor(q)).a);
      hot = 1.0;
    }
  }
  col *= mix(0.62 + 0.85 * fog3.g, 1.0, hot * 0.75);

  for (int i = 0; i < ${ROADS.length}; i++) {
    vec2 b = uRoad[i], q = wrapP(p - b * 0.5) + b * 0.5;
    float len = length(b), t = clamp(dot(q, b) / (len * len), 0.0, 1.0), along = t * len;
    float d = length(q - b * t);
    float fade = smoothstep(6.0, 9.0, along) * smoothstep(len - 4.0, len - 8.0, along);
    if (fade <= 0.0 || d > 4.0) continue;
    float head = fract(along / 19.0 - uTime * 0.16 + float(i) * 0.2), pulse = pow(head, 9.0) * smoothstep(1.0, 0.985, head);
    // a lamp let into the stones every three metres, left and right in turn
    float side = (q.x * b.y - q.y * b.x) / len, n = floor(along / 3.0), a = (fract(along / 3.0) - 0.5) * 3.0, c2 = side - (mod(n, 2.0) < 0.5 ? 1.15 : -1.15);
    float inlay = smoothstep(0.17 + px, 0.13, max(abs(a), abs(c2))), spill = exp(-(a * a + c2 * c2) * 1.7);
    col += uRoadColor[i] * fade * (inlay * (0.9 + 1.9 * pulse) + spill * (0.13 + 0.4 * pulse) + exp(-d * d * 0.6) * 0.16 * pulse) * (1.0 - hot);
  }
  for (int i = 0; i < ${POOLS.length}; i++) {
    vec2 d = wrapP(p - uPool[i]);
    float l = length(d) / uPoolSize[i];
    if (l < 2.6) col += uPoolColor[i] * exp(-l * l * 0.9) * (0.2 + 0.03 * sin(uTime * 0.8 + float(i) * 2.1)) * (1.0 - 0.7 * hot);
  }

  vec2 sd = vWorld.xz - uSeal;
  float l2 = dot(sd, sd);
  col *= 1.0 - (0.42 - 0.3 * hot) * exp(-l2 / 1.6);
  col += col * vec3(1.1, 0.7, 0.55) * exp(-l2 / 30.0) * (1.0 - hot);
  for (int i = 0; i < ${RINGS}; i++) {
    float age = uTime - uRing[i].z;
    if (age < 0.0 || age > 2.4) continue;
    float d = length(wrapP(vWorld.xz - uRing[i].xy)) - 0.7 - age * 2.3;
    col += mix(vec3(0.5, 0.1, 0.02), vec3(1.0, 0.75, 0.3), hot) * (exp(-d * d * 45.0) + 0.45 * exp(-pow((d + 0.55) * 7.0, 2.0))) * exp(-age * 1.7) * uRing[i].w;
  }

  float far = smoothstep(26.0, 62.0, dist);
  vec3 haze = mix(vec3(0.2, 0.018, 0.045), vec3(0.42, 0.075, 0.03), cloud(vec2(vWorld.x * 0.3 + uTime * 0.8, uTime * 0.2)).r);
  col = mix(col, haze + col * 0.12, far * 0.82);
  gl_FragColor = vec4(col, 1.0);
  #include <fog_fragment>
}`;

export default function Floor() {
  const ref = useRef();
  const geometry = useMemo(() => new PlaneGeometry(150, 110).rotateX(-Math.PI / 2), []);
  const material = useMemo(() => {
    const home = (id) => new Vector2(BELOW_BY_ID[id].home.x - ORIGIN.x, BELOW_BY_ID[id].home.z - ORIGIN.z);
    const owner = ([x, z]) => new Color(Object.values(BELOW_BY_ID).find((p) => p.home.x - ORIGIN.x === x && p.home.z - ORIGIN.z === z)?.color ?? "#ffb14a");
    return new ShaderMaterial({
      uniforms: {
        ...UniformsUtils.clone(UniformsLib.fog),
        uTime: T,
        uSeal: SEAL,
        uMap: { value: cells() },
        uClouds: { value: clouds() },
        uRock: { value: ROCKS.map((c) => new Color(c)) },
        uOrigin: { value: new Vector2(ORIGIN.x, ORIGIN.z) },
        uRing: { value: Array.from({ length: RINGS }, () => new Vector4(0, 0, -100, 0)) },
        uPool: { value: POOLS.map(home) },
        uPoolColor: { value: POOLS.map((id) => new Color(BELOW_BY_ID[id].color)) },
        uPoolSize: { value: POOLS.map((id) => BELOW_BY_ID[id].radius + 1.6) },
        uRoad: { value: ROADS.map(([x, z]) => new Vector2(x, z)) },
        uRoadColor: { value: ROADS.map(owner) },
      },
      vertexShader, fragmentShader, fog: true, depthWrite: false,
    });
  }, []);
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

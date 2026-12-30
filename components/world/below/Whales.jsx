"use client";

// Three great whales of starlight and one long shoal, swimming deep under the glass. One mesh: soft bodies, stars and
// constellation lines, bent by their swimming in the vertex shader. Additive, drawn right after the floor.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, ShaderMaterial, Sphere, UniformsLib, UniformsUtils, Vector3, Vector4 } from "three";
import { ORIGIN, wrap } from "../../../lib/world/below";
import { live } from "../../../lib/world/store";
import { mulberry32 } from "../life/spawn";
import { SEAL, T } from "./kit";

// length m, depth m, speed m/s, heading, where it is when the clock starts (metres from the torus centre, as seen through the glass)
const WHALES = [
  { len: 25, depth: 7.5, speed: 2.3, heading: -0.5, at: [-13, 12], color: "#ff9a3a" },
  { len: 17, depth: 5.5, speed: 3.1, heading: 2.75, at: [30, -16], color: "#ff4a6a" },
  { len: 31, depth: 12, speed: 1.8, heading: -2.35, at: [34, 44], color: "#ffc24d" },
];
const SHOAL = { depth: 4, speed: 3.6, heading: 0.25, at: [-30, 2] };
const PARALLAX = 2.3; // m north on screen per metre of depth, at the follow camera's pitch
const FISH = 420;
const STARS = 620;

// half-width along the body, nose (0) to the flukes' root (1), in body lengths
const BODY = [[0, 0.012], [0.03, 0.055], [0.1, 0.1], [0.2, 0.128], [0.32, 0.13], [0.45, 0.112], [0.6, 0.078], [0.74, 0.042], [0.86, 0.022]];
const FINS = [
  [[0.27, 0.115], [0.34, 0.2], [0.46, 0.31], [0.58, 0.385], [0.56, 0.345], [0.47, 0.245], [0.4, 0.115]],
  [[0.83, 0.018], [0.9, 0.09], [0.95, 0.185], [1.04, 0.215], [0.99, 0.14], [0.955, 0.06], [0.965, 0]],
];

function halfWidth(s) {
  for (let i = 1; i < BODY.length; i++) {
    if (s <= BODY[i][0]) {
      const [a, wa] = BODY[i - 1], [b, wb] = BODY[i];
      return wa + ((wb - wa) * (s - a)) / (b - a);
    }
  }
  return BODY[BODY.length - 1][1];
}

function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function build() {
  const rand = mulberry32(31);
  const pos = [], uv = [], color = [], data = [];
  // one vertex: (along, side, up) in body lengths, a corner, a linear colour, (kind, who, glow, size)
  const v = (s, l, y, u, w, c, kind, who, glow, size = 0) => {
    pos.push(s, l, y);
    uv.push(u, w);
    color.push(c.r * glow, c.g * glow, c.b * glow);
    data.push(kind, who, size, rand());
  };
  const quad = (s, l, y, c, kind, who, glow, size) => {
    const seed = rand();
    for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      pos.push(s, l, y);
      uv.push(u, w);
      color.push(c.r * glow, c.g * glow, c.b * glow);
      data.push(kind, who, size, seed);
    }
  };
  WHALES.forEach((whale, who) => {
    const c = new Color(whale.color), pale = c.clone().lerp(new Color("#ffffff"), 0.55), gold = new Color("#ffe2a0");
    const spine = 40;
    for (let i = 0; i < spine; i++) {
      const a = (i / spine) * 0.86, b = ((i + 1) / spine) * 0.86;
      for (const side of [-1, 1]) {
        const wa = halfWidth(a) * side, wb = halfWidth(b) * side;
        v(a, 0, 0, 0, 0, c, 0, who, 0.1); v(a, wa, 0, 1, 0, c, 0, who, 0.6); v(b, wb, 0, 1, 0, c, 0, who, 0.6);
        v(a, 0, 0, 0, 0, c, 0, who, 0.1); v(b, wb, 0, 1, 0, c, 0, who, 0.6); v(b, 0, 0, 0, 0, c, 0, who, 0.1);
        v(a, wa, 0, 0, 0, pale, 0, who, 0.8); v(a, wa * 1.2 + side * 0.008, 0, 1, 0, pale, 0, who, 0); v(b, wb * 1.2 + side * 0.008, 0, 1, 0, pale, 0, who, 0);
        v(a, wa, 0, 0, 0, pale, 0, who, 0.8); v(b, wb * 1.2 + side * 0.008, 0, 1, 0, pale, 0, who, 0); v(b, wb, 0, 0, 0, pale, 0, who, 0.8);
      }
    }
    for (const fin of FINS) {
      for (const side of [-1, 1]) {
        const mid = fin.reduce((m, q) => [m[0] + q[0] / fin.length, m[1] + q[1] / fin.length], [0, 0]);
        fin.forEach(([x, y], i) => {
          const [x2, y2] = fin[(i + 1) % fin.length];
          v(mid[0], mid[1] * side, 0, 0, 0, c, 0, who, 0.16); v(x, y * side, 0, 1, 0, c, 0, who, 0.62); v(x2, y2 * side, 0, 1, 0, c, 0, who, 0.62);
        });
      }
    }
    for (let n = 0; n < STARS;) {
      const s = rand() * 1.04, l = (rand() * 2 - 1) * 0.4;
      const body = s < 0.86 && Math.abs(l) < halfWidth(s);
      if (!body && !FINS.some((f) => inside(f, s, Math.abs(l)))) continue;
      n++;
      const bright = rand();
      quad(s, l, (rand() - 0.5) * 0.02, bright > 0.93 ? gold : pale, 1, who, 0.45 + bright ** 3 * 1.3, 0.05 + bright ** 4 * 0.17);
    }
    for (let i = 0; i < 150; i++) {
      const s = (i / 150) * 0.86;
      for (const side of [-1, 1]) quad(s, halfWidth(s) * side, 0, pale, 1, who, 0.75, 0.085);
    }
    for (const fin of FINS) {
      for (const side of [-1, 1]) {
        fin.forEach(([x, y], i) => {
          const [x2, y2] = fin[(i + 1) % fin.length];
          for (let k = 0; k < 6; k++) quad(x + ((x2 - x) * k) / 6, (y + ((y2 - y) * k) / 6) * side, 0, pale, 1, who, 0.75, 0.085);
        });
      }
    }
    const chain = Array.from({ length: 9 }, (_, i) => [0.07 + i * 0.095, Math.sin(i * 2.4 + who * 2) * halfWidth(0.07 + i * 0.095) * 0.55]);
    const links = chain.slice(1).map((q, i) => [chain[i], q]);
    for (const i of [2, 4, 6]) links.push([chain[i], [chain[i][0] + 0.05, -chain[i][1] * 1.3 - 0.03]]);
    for (const [a, b] of links) {
      const dx = b[0] - a[0], dy = b[1] - a[1], k = 0.0022 / Math.hypot(dx, dy);
      const e = [-dy * k, dx * k];
      const at = (q, side) => v(q[0] + e[0] * side, q[1] + e[1] * side, 0.01, side, 0, gold, 2, who, 0.55);
      at(a, -1); at(a, 1); at(b, 1); at(a, -1); at(b, 1); at(b, -1);
      quad(a[0], a[1], 0.012, gold, 1, who, 1.6, 0.34);
      quad(b[0], b[1], 0.012, gold, 1, who, 1.6, 0.3);
    }
  });
  const silver = new Color("#ffcf7a"), rose = new Color("#ff6a4a");
  for (let i = 0; i < FISH; i++) {
    const s = rand();
    const spread = Math.sin(Math.PI * Math.min(1, s * 1.1 + 0.05)) * 2.6;
    quad(s, (rand() - 0.5) * 2 * spread, (rand() - 0.5) * 1.6, rand() > 0.82 ? rose : silver, 3, 3, 0.5 + rand() * 0.8, 0.09 + rand() * 0.09);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute("color", new BufferAttribute(new Float32Array(color), 3));
  g.setAttribute("data", new BufferAttribute(new Float32Array(data), 4));
  g.boundingSphere = new Sphere(new Vector3(), 1e5);
  return g;
}

const vertexShader = /* glsl */ `
uniform float uTime;
uniform vec4 uSwim[4];
uniform float uLen[3];
uniform vec2 uSeal;
attribute vec3 color;
attribute vec4 data;
varying vec2 vUv;
varying vec3 vColor;
varying float vKind;
#include <fog_pars_vertex>
void main() {
  int who = int(data.y + 0.5);
  vec4 swim = uSwim[who];
  vec2 ahead = vec2(cos(swim.z), sin(swim.z)), side = vec2(-ahead.y, ahead.x);
  float kind = data.x, s = position.x, l = position.y, up = position.z;
  float glow = 1.0;
  vec3 w;
  if (kind > 2.5) {
    float along = -s * 46.0;
    float wig = sin(along * 0.17 + uTime * 0.9) * 3.4 + sin(along * 0.41 - uTime * 1.7) * 0.8;
    float school = sin(uTime * 3.0 + data.w * 40.0);
    vec2 xz = swim.xy + ahead * (along + school * 0.35) + side * (l + wig + school * 0.18);
    w = vec3(xz.x, -swim.w + up, xz.y);
    glow = 0.65 + 0.35 * sin(uTime * 5.0 + data.w * 90.0);
  } else {
    float len = uLen[who];
    float beat = uTime * 1.25 + float(who) * 2.0;
    float wave = sin(beat - s * 4.2) * s * s;
    float flap = sin(beat * 0.55) * max(abs(l) - 0.13, 0.0);
    vec2 xz = swim.xy + ahead * (0.5 - s) * len + side * (l + wave * 0.075) * len;
    w = vec3(xz.x, -swim.w + (up + wave * 0.05 + flap * 0.4) * len, xz.y);
    if (kind > 0.5 && kind < 1.5) glow = 0.72 + 0.28 * sin(uTime * (0.8 + data.w * 2.0) + data.w * 90.0);
  }
  vUv = uv;
  vKind = kind;
  // dimmed where the glass shows them behind the pup, which must always read
  glow *= mix(0.3, 1.0, smoothstep(1.0, 5.0, length(w.xz + vec2(0.0, -w.y * ${PARALLAX.toFixed(1)}) - uSeal)));
  vColor = color * glow * (0.5 - swim.w * 0.018);
  vec4 mvPosition = viewMatrix * vec4(w, 1.0);
  if ((kind > 0.5 && kind < 1.5) || kind > 2.5) mvPosition.xy += uv * data.z * 1.5;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const fragmentShader = /* glsl */ `
varying vec2 vUv;
varying vec3 vColor;
varying float vKind;
#include <fog_pars_fragment>
void main() {
  float a;
  if (vKind < 0.5) a = 0.42;
  else if (vKind < 1.5 || vKind > 2.5) {
    float d = dot(vUv, vUv);
    if (d > 1.0) discard;
    a = exp(-d * 7.0) + 0.25 * (1.0 - d);
  } else a = (1.0 - abs(vUv.x)) * 0.8;
  #ifdef USE_FOG
    a *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  gl_FragColor = vec4(vColor, a);
}`;

export default function Whales() {
  const geometry = useMemo(build, []);
  const material = useMemo(() => new ShaderMaterial({
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.fog),
      uTime: T,
      uSeal: SEAL,
      uSwim: { value: Array.from({ length: 4 }, () => new Vector4()) },
      uLen: { value: WHALES.map((w) => w.len) },
    },
    vertexShader, fragmentShader, fog: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, side: DoubleSide,
  }), []);

  useFrame(() => {
    const { x, z } = live.seal;
    const swim = material.uniforms.uSwim.value;
    [...WHALES, SHOAL].forEach((whale, i) => {
      // the image of the swimmer nearest the middle of the frame, as the glass shows it
      const run = whale.speed * T.value;
      const wx = ORIGIN.x + whale.at[0] + Math.cos(whale.heading) * run;
      const wz = ORIGIN.z + whale.at[1] + Math.sin(whale.heading) * run + Math.sin(run * 0.05 + i) * 6;
      const sx = x + wrap(wx - x), sz = z - 8 + wrap(wz - z + 8);
      swim[i].set(sx, sz - whale.depth * PARALLAX, whale.heading + 0.22 * Math.sin(run * 0.06 + i * 2), whale.depth);
    });
  });

  return <mesh geometry={geometry} material={material} renderOrder={-19} frustumCulled={false} />;
}

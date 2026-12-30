"use client";

// W-JEPA: hills under steady rain on a round table. The basins fill with luminous water that meets at the passes and
// becomes one lake. A frosted pane hides one window of it, showing the prediction, and lifts onto the same water.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, IcosahedronGeometry, PlaneGeometry, ShaderMaterial, TorusGeometry, UniformsLib, UniformsUtils } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { GEM, GLOW, SOLID, T, merge, part, quads, seat } from "./kit";

const R = 5;
const BASE = 1.35;
// bumps (x, z, height, spread): four basins, the hills between, the passes left low
const BUMPS = [
  [-2.1, -1.6, -1.15, 1.35], [2.0, -1.9, -0.95, 1.2], [-1.7, 1.9, -1.0, 1.25], [2.0, 1.6, -1.2, 1.4],
  [0, 0, 1.5, 0.9], [-3.6, 0.3, 1.45, 1.05], [3.7, -0.2, 1.2, 1.0], [0.2, -3.4, 2.0, 1.15], [0.1, 3.6, 0.45, 1.0],
  [-1.7, -3.4, 0.8, 0.8], [3.0, -3.0, 0.75, 0.9],
];
const height = (x, z) => BUMPS.reduce((h, [bx, bz, a, s]) => h + a * Math.exp(-((x - bx) ** 2 + (z - bz) ** 2) / (s * s)), BASE);

function terrain() {
  const rings = 26, seg = 72, pos = [], col = [];
  const c = new Color();
  const bands = [[0.55, "#101a52"], [0.9, "#1b2f7c"], [1.3, "#3550a8"], [1.7, "#6a5fc4"], [2.15, "#9d86de"], [2.6, "#d2c4f6"], [9, "#ffffff"]];
  const at = (i, j) => {
    const r = (i / rings) * R, a = (j / seg) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    return [x, height(x, z), z];
  };
  const tri = (a, b, d) => {
    const y = (a[1] + b[1] + d[1]) / 3;
    c.set(bands.find(([top]) => y < top)[1]);
    for (const v of [a, b, d]) {
      pos.push(...v);
      col.push(c.r, c.g, c.b);
    }
  };
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < seg; j++) {
      const a = at(i, j), b = at(i, j + 1), d = at(i + 1, j), e = at(i + 1, j + 1);
      tri(a, b, d);
      tri(b, e, d);
    }
  }
  for (let j = 0; j < seg; j++) {
    const a = at(rings, j), b = at(rings, j + 1), a0 = [a[0], 0.4, a[2]], b0 = [b[0], 0.4, b[2]];
    for (const v of [a, b, a0, b, b0, a0]) {
      pos.push(...v);
      c.set("#3a2f78");
      col.push(c.r, c.g, c.b);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

const glsl = (v) => v.toFixed(3);
const HEIGHT = `float height(vec2 p) {
  float h = ${glsl(BASE)};
  ${BUMPS.map(([x, z, a, s]) => `h += ${glsl(a)} * exp(-dot(p - vec2(${glsl(x)}, ${glsl(z)}), p - vec2(${glsl(x)}, ${glsl(z)})) / ${glsl(s * s)});`).join("\n  ")}
  return h;
}`;

// The lake, drawn twice: as water on the land, and frosted on the pane as what was predicted for it.
function water(pane) {
  return new ShaderMaterial({
    defines: pane ? { PANE: 1 } : {},
    uniforms: { ...UniformsUtils.clone(UniformsLib.fog), uTime: T, uLevel: { value: BASE } },
    vertexShader: /* glsl */ `
varying vec2 vAt;
varying vec2 vUv;
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  #ifdef PANE
    vAt = vec2(mix(0.4, 3.6, uv.x), mix(3.1, 0.1, uv.y));
  #else
    vAt = position.xz;
  #endif
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: /* glsl */ `
uniform float uTime, uLevel;
varying vec2 vAt;
varying vec2 vUv;
#include <fog_pars_fragment>
${HEIGHT}
void main() {
  float d = uLevel - height(vAt);
  float shore = exp(-max(d, 0.0) * 13.0);
  float lines = smoothstep(0.16, 0.0, abs(fract(d * 4.0 - uTime * 0.25) - 0.5) - 0.34);
  vec3 lake = mix(vec3(0.0, 0.42, 0.55), vec3(0.0, 0.09, 0.28), smoothstep(0.0, 0.6, d));
#ifdef PANE
  float grain = 0.05 * sin(vAt.x * 23.0) * sin(vAt.y * 31.0);
  float contour = smoothstep(0.09, 0.0, abs(fract(height(vAt) * 2.4) - 0.5));
  vec3 c = d > 0.0 ? mix(vec3(0.18, 0.75, 0.9), vec3(0.08, 0.2, 0.75), smoothstep(0.0, 0.6, d)) : vec3(0.3, 0.36, 0.68) + contour * 0.3;
  c += grain + smoothstep(0.07, 0.0, abs(d)) * 0.9;
  float edge = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5));
  c = mix(c, vec3(0.9, 0.95, 1.0), smoothstep(0.42, 0.5, edge));
  gl_FragColor = vec4(c, 0.93);
#else
  if (d < 0.0 || length(vAt) > ${glsl(R - 0.05)}) discard;
  float drop = 0.0;
  for (int i = 0; i < 7; i++) {
    float k = fract(uTime * 0.85 + float(i) * 0.37);
    float n = floor(uTime * 0.85 + float(i) * 0.37) + float(i) * 7.0;
    vec2 at = (fract(sin(vec2(n * 12.9, n * 78.2)) * 437.5) - 0.5) * 8.0;
    drop += exp(-pow((length(vAt - at) - k * 0.8) * 14.0, 2.0)) * (1.0 - k);
  }
  vec3 c = lake + vec3(0.55, 0.95, 1.0) * (shore + lines * 0.12 + drop * 0.6);
  gl_FragColor = vec4(c, 0.9);
#endif
  #include <fog_fragment>
}`,
    transparent: true, depthWrite: false, fog: true, side: DoubleSide,
  });
}

function build() {
  const solid = [];
  solid.push(part(new CylinderGeometry(5.35, 5.6, 0.45, 36), "#2a2766", { p: [0, 0.22, 0] }));
  solid.push(part(new TorusGeometry(5.12, 0.17, 6, 48), "#c9d4ff", { p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0] }));
  const puff = new IcosahedronGeometry(1, 1);
  for (const [cx, cy, cz] of [[-2.2, 4.3, -1.8], [2.4, 4.75, -2.6]]) {
    for (const [dx, dy, dz, r] of [[0, 0, 0, 0.75], [-0.75, -0.12, 0.15, 0.52], [0.72, -0.08, 0.1, 0.58], [0.2, 0.35, -0.2, 0.55], [1.3, -0.22, 0, 0.36]]) {
      solid.push(part(puff, "#7482c4", { p: [cx + dx, cy + dy, cz + dz], s: [r, r * 0.72, r] }));
    }
  }
  const rain = Array.from({ length: 150 }, (_, i) => {
    const cloud = i < 90 ? (i % 2 ? [-2.2, 4.0, -1.8] : [2.4, 4.4, -2.6]) : null;
    const a = i * 2.4, r = Math.sqrt((i + 0.5) % 45 / 45) * (cloud ? 1.3 : 4.6);
    const [x, y, z] = cloud ?? [0, 3.6, 0.6];
    return { p: [x + Math.cos(a) * r, 0.9, z + Math.sin(a) * r], s: [0.028, 0.24], c: "#a8e4ff", a: 0.8, speed: -(3 + (i % 5) * 0.3), span: y - 0.9, phase: (i * 0.618) % 1 };
  });
  const glows = [...rain, { p: [0, 1.4, 0], s: 5.5, c: "#3f74ff", a: 0.2 }, { p: [0, 0.05, 0], s: 8, c: "#4a7dff", a: 0.35, mode: 1 }];
  const posts = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    posts.push(part(new CylinderGeometry(0.12, 0.2, 0.7, 5), "#8fa4ff", { p: [Math.cos(a) * 5.35, 0.75, Math.sin(a) * 5.35] }));
    posts.push(part(new IcosahedronGeometry(0.19, 0), "#a9f4ff", { p: [Math.cos(a) * 5.35, 1.3, Math.sin(a) * 5.35], k: 1.6 }));
  }
  puff.dispose();
  const rail = (w, d, x, z) => part(new BoxGeometry(w, 0.14, d), "#ffd58f", { p: [x, 0, z] });
  return {
    land: terrain(), solid: merge(solid), posts: merge(posts), glows: quads(glows),
    lake: new CircleGeometry(R, 48).rotateX(-Math.PI / 2),
    pane: new PlaneGeometry(3.2, 3).rotateX(-Math.PI / 2).translate(0, 0, 1.5),
    frame: merge([rail(3.34, 0.14, 0, 0), rail(3.34, 0.14, 0, 3), rail(0.14, 3, -1.6, 1.5), rail(0.14, 3, 1.6, 1.5)]),
    water: water(false), ghost: water(true),
  };
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function Alcyone() {
  const ref = useRef(), lake = useRef(), hinge = useRef();
  const g = useMemo(build, []);
  const place = BELOW_BY_ID["u-alcyone"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value % 18;
    const level = 0.5 + 1.2 * smooth(0, 12, t) * (1 - smooth(15, 18, t));
    lake.current.position.y = level;
    g.water.uniforms.uLevel.value = level;
    g.ghost.uniforms.uLevel.value = level;
    const open = smooth(0.55, 0.72, (T.value % 9) / 9) * (1 - smooth(0.86, 0.97, (T.value % 9) / 9));
    hinge.current.rotation.x = 0.16 - open * 1.55;
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.land} material={SOLID} />
      <mesh geometry={g.solid} material={SOLID} />
      <mesh geometry={g.posts} material={GEM} />
      <mesh ref={lake} geometry={g.lake} material={g.water} renderOrder={1} />
      <group ref={hinge} position={[2.0, 2.75, 0.1]}>
        <mesh geometry={g.pane} material={g.ghost} renderOrder={6} />
        <mesh geometry={g.frame} material={GEM} />
      </group>
      <mesh geometry={g.glows} material={GLOW} renderOrder={3} />
    </group>
  );
}

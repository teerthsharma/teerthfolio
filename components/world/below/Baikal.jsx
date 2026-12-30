"use client";

// Baikal: a crystal lakebed in the dark, read by a sweeping sonar ring as contour light. Between two sweeps one mound
// turns to a hollow or back, and the next sweep finds it and marks it in gold. A small yellow survey sub hovers above.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BufferAttribute, AdditiveBlending, BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, MeshBasicMaterial, ShaderMaterial, SphereGeometry, TorusGeometry, UniformsLib, UniformsUtils } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { GEM, GLOW, LIT, SOLID, T, merge, part, quads, seat } from "./kit";

const R = 4.9;
const PERIOD = 4.6;
const SPEED = 1.7;
const CHANGE = [1.5, 1.1];

function bed() {
  const rings = 46, seg = 90, pos = [], index = [];
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j <= seg; j++) {
      const r = (i / rings) * R, a = (j / seg) * Math.PI * 2;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + seg + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(index);
  return g;
}

const f = (v) => v.toFixed(2);
const bedMaterial = () => new ShaderMaterial({
  uniforms: { ...UniformsUtils.clone(UniformsLib.fog), uTime: T, uMound: { value: 1 } },
  vertexShader: /* glsl */ `
uniform float uMound;
varying vec3 vAt, vW;
#include <fog_pars_vertex>
float bump(vec2 p, vec2 c, float s) { return exp(-dot(p - c, p - c) / (s * s)); }
void main() {
  vec2 p = position.xz;
  float r = length(p) / ${f(R)};
  float h = 0.1 + 1.1 * r * r * r + 0.95 * bump(p, vec2(-1.9, -0.8), 1.1) + 0.7 * bump(p, vec2(0.6, -2.4), 0.8) + 0.45 * bump(p, vec2(-1.0, 2.0), 0.9);
  h += 0.13 * sin(p.x * 3.1 + 1.0) * sin(p.y * 2.7) + 0.07 * sin(p.x * 6.3) * sin(p.y * 5.1 + 2.0);
  h += uMound * 0.95 * bump(p, vec2(${f(CHANGE[0])}, ${f(CHANGE[1])}), 0.85);
  h = max(h, 0.04);
  vAt = vec3(p.x, h, p.y);
  vec4 w = modelMatrix * vec4(vAt, 1.0);
  vW = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
  fragmentShader: /* glsl */ `
uniform float uTime, uMound;
varying vec3 vAt, vW;
#include <fog_pars_fragment>
void main() {
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
  float facet = max(dot(n, normalize(vec3(-0.5, 0.8, 0.4))), 0.0);
  float r = length(vAt.xz);
  float age = mod(uTime - r / ${f(SPEED)}, ${f(PERIOD)});
  float lit = exp(-age * 0.85);
  float front = exp(-age * age * 60.0);
  float level = vAt.y * 6.0;
  float line = smoothstep(fwidth(level) * 1.6, 0.0, abs(fract(level) - 0.5) - 0.02);
  float changed = exp(-dot(vAt.xz - vec2(${f(CHANGE[0])}, ${f(CHANGE[1])}), vAt.xz - vec2(${f(CHANGE[0])}, ${f(CHANGE[1])})) / 1.1);
  vec3 ink = mix(vec3(0.03, 0.75, 0.55), vec3(0.1, 0.45, 1.0), clamp(1.0 - vAt.y, 0.0, 1.0));
  ink = mix(ink, vec3(1.0, 0.55, 0.08), smoothstep(0.15, 0.5, changed));
  vec3 c = mix(vec3(0.004, 0.012, 0.04), vec3(0.03, 0.09, 0.2), facet * facet);
  c += ink * (line * (0.1 + 1.5 * lit) + 0.12 * lit + changed * lit * 0.5) + vec3(0.55, 1.0, 0.9) * front * 0.9;
  gl_FragColor = vec4(c, 1.0);
  #include <fog_fragment>
}`,
  fog: true,
});

function build() {
  const solid = [], crystal = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, back = Math.max(0, -Math.sin(a));
    const h = 0.55 + 2.8 * back * back * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3))) + (i % 3) * 0.18;
    const w = 0.24 + h * 0.07, x = Math.cos(a) * 5.3, z = Math.sin(a) * 5.3;
    const lean = 0.14 + (i % 4) * 0.05;
    const spike = merge([
      part(new CylinderGeometry(w * 0.82, w, h, 6), i % 2 ? "#1f6f82" : "#2a4f9a", { p: [0, h / 2, 0] }),
      part(new ConeGeometry(w * 0.82, w * 2.6, 6), i % 2 ? "#63f0d6" : "#86c8ff", { p: [0, h + w * 1.3, 0], k: 1.2 }),
    ]);
    spike.rotateZ(-Math.cos(a) * lean).rotateX(Math.sin(a) * lean).translate(x, 0, z);
    crystal.push(spike);
  }
  solid.push(part(new TorusGeometry(5.15, 0.34, 6, 40), "#24306e", { p: [0, 0.12, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.7] }));
  return { bed: bed(), solid: merge(solid), crystal: merge(crystal) };
}

function sub() {
  const ball = new SphereGeometry(1, 14, 10);
  const solid = [
    part(ball, "#ffc53d", { s: [0.95, 0.5, 0.55] }),
    part(ball, "#ffc53d", { p: [-0.1, 0.46, 0], s: [0.36, 0.3, 0.3] }),
    part(new CylinderGeometry(0.04, 0.04, 0.45, 5), "#e9eeff", { p: [-0.3, 0.86, 0] }),
    part(new TorusGeometry(0.25, 0.07, 5, 10), "#e8844a", { p: [-1.02, 0, 0], r: [0, Math.PI / 2, 0] }),
    part(ball, "#e8844a", { p: [-0.6, 0.02, 0.5], r: [0.4, 0, 0], s: [0.3, 0.06, 0.2] }),
    part(ball, "#e8844a", { p: [-0.6, 0.02, -0.5], r: [-0.4, 0, 0], s: [0.3, 0.06, 0.2] }),
    part(new TorusGeometry(0.27, 0.06, 5, 14), "#7a5530", { p: [0.55, 0.06, 0.45], r: [0, 0.35, 0] }),
  ];
  const lit = [
    part(ball, "#aef6ff", { p: [0.55, 0.06, 0.4], s: [0.24, 0.24, 0.16], k: 1.3 }),
    part(ball, "#ff6a5e", { p: [-0.3, 1.12, 0], s: 0.08, k: 1.8 }),
    part(new CylinderGeometry(0.2, 0.3, 0.16, 10), "#c8fff0", { p: [0.05, -0.52, 0], k: 1.6 }),
  ];
  ball.dispose();
  return { solid: merge(solid), lit: merge(lit) };
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function Baikal() {
  const ref = useRef(), ship = useRef(), ping = useRef();
  const g = useMemo(build, []);
  const s = useMemo(sub, []);
  const water = useMemo(bedMaterial, []);
  const ringMat = useMemo(() => new MeshBasicMaterial({ color: "#5affd8", transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }), []);
  const ringGeo = useMemo(() => new TorusGeometry(1, 0.012, 4, 64).rotateX(Math.PI / 2), []);
  const glows = useMemo(() => quads([
    { p: [0, 3.1, 0], s: 1.6, c: "#ffd35a", a: 0.25 },
    { p: [0, 0.3, 0], s: [0.8, 2.7], c: "#7dffe0", a: 0.3, mode: 4 },
    { p: [0, 0.05, 0], s: 7, c: "#1fb890", a: 0.16, mode: 1 },
  ]), []);
  const place = BELOW_BY_ID["u-baikal"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value;
    const sweep = Math.floor(t / PERIOD), since = t - sweep * PERIOD;
    // the change happens after the ring has left the bowl, unseen until the next one
    const to = sweep % 2 ? 1 : -0.55, from = sweep % 2 ? -0.55 : 1;
    water.uniforms.uMound.value = from + (to - from) * smooth(PERIOD - 1.4, PERIOD - 0.5, since);
    const r = since * SPEED;
    ping.current.visible = r < R;
    ping.current.scale.setScalar(Math.max(0.05, r));
    ping.current.position.y = 0.5 + 1.1 * (r / R) ** 3;
    ringMat.opacity = 1 - (r / R) ** 2;
    ship.current.position.set(Math.sin(t * 0.4) * 0.3, 3.2 + Math.sin(t * 1.3) * 0.14, Math.cos(t * 0.33) * 0.2);
    ship.current.rotation.set(Math.sin(t * 0.9) * 0.05, 0.5 * Math.sin(t * 0.27) - 0.25, 0);
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.bed} material={water} />
      <mesh geometry={g.solid} material={SOLID} />
      <mesh geometry={g.crystal} material={GEM} />
      <mesh ref={ping} geometry={ringGeo} material={ringMat} renderOrder={2} />
      <group ref={ship}>
        <mesh geometry={s.solid} material={SOLID} />
        <mesh geometry={s.lit} material={LIT} />
      </group>
      <mesh geometry={glows} material={GLOW} renderOrder={3} />
    </group>
  );
}

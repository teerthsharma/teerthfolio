"use client";

// Answer collapse: pale little seal ghosts in a ring, each sending its own coloured thread straight up. One after
// another the threads lean, take the same red and knot into one ringed red moon; then it lets go and they are many.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, MeshBasicMaterial, Object3D, RingGeometry, TorusGeometry } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { GLOW, LIT, SOLID, T, merge, part, quads, seat, tiny } from "./kit";

const N = 34;
const SEG = 20;
const RING = 4.1;
const MOON = [0, 4.35, 0];
const CYCLE = 15;
const RED = new Color("#ff1030");

const GHOSTS = Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2;
  const r = RING + (i % 2 ? 0.28 : -0.2);
  return { x: Math.cos(a) * r, z: Math.sin(a) * r, a, hue: new Color().setHSL((i * 0.618) % 1, 0.95, 0.56), turn: -Math.cos(a) * 0.7 };
});

function threads() {
  const pos = new Float32Array(N * (SEG + 1) * 2 * 3), col = new Float32Array(pos.length), index = [];
  for (let i = 0; i < N; i++) {
    for (let s = 0; s < SEG; s++) {
      const a = i * (SEG + 1) * 2 + s * 2;
      index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage));
  g.setAttribute("color", new BufferAttribute(col, 3).setUsage(DynamicDrawUsage));
  g.setIndex(index);
  return g;
}

function build() {
  const solid = [];
  solid.push(part(new TorusGeometry(RING, 0.62, 5, 48), "#2b2456", { p: [0, 0, 0], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.22] }));
  solid.push(part(new CylinderGeometry(1.9, 2.1, 0.12, 40), "#3a1c52", { p: [0, 0.06, 0] }));
  const lit = [
    part(new TorusGeometry(1.95, 0.05, 5, 48), "#ff4d6a", { p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0], k: 1.3 }),
    part(new TorusGeometry(RING + 0.78, 0.04, 4, 64), "#8a5ad8", { p: [0, 0.06, 0], r: [Math.PI / 2, 0, 0] }),
  ];
  const moon = [];
  const flat = (geo, color, z, k = 1) => moon.push(part(geo, color, { p: [0, 0, z], k }));
  flat(new CircleGeometry(1.3, 44), "#c40f2e", 0, 1.1);
  [[1.3, 1.22, "#ff8a7a"], [1.03, 0.95, "#4d0418"], [0.72, 0.64, "#4d0418"], [0.41, 0.34, "#4d0418"]].forEach(([a, b, c], i) => flat(new RingGeometry(b, a, 48), c, 0.01 + i * 0.002));
  flat(new CircleGeometry(0.16, 20), "#1c0010", 0.03);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const drop = merge([part(new CircleGeometry(0.12, 14), "#1c0010"), part(new CircleGeometry(0.075, 3), "#1c0010", { p: [-0.11, 0.06, 0], r: [0, 0, 2.4] })]);
    drop.rotateZ(a + Math.PI / 2).translate(Math.cos(a) * 0.84, Math.sin(a) * 0.84, 0.035);
    moon.push(drop);
  }
  const glows = [
    ...GHOSTS.map((g) => ({ p: [g.x, 0.5, g.z], s: 0.62, c: "#c9d2ff", a: 0.22 })),
    { p: MOON, s: 3.4, c: "#ff1a3c", a: 0 },
    { p: [0, 0.16, 0], s: 3.6, c: "#ff2a48", a: 0, mode: 1 },
  ];
  return { solid: merge(solid), lit: merge(lit), moon: merge(moon), ghost: tiny("#dfe6ff", "#4a5290"), threads: threads(), glows: quads(glows) };
}

const dummy = new Object3D();
const mix = new Color();
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);
const point = [0, 0, 0], ahead = [0, 0, 0];

function along(out, g, k, u, t) {
  const v = 1 - u;
  const cx = g.x * (1 - 0.12 * k), cz = g.z * (1 - 0.12 * k), cy = 3.4 + 1.2 * k;
  const ex = g.x * (1 - k), ez = g.z * (1 - k), ey = 4.5 + (MOON[1] - 4.5) * k;
  const wave = Math.sin(u * 7 - t * 2.2 + g.a * 5) * 0.11 * u * (1 - u * k);
  out[0] = v * v * g.x + 2 * v * u * cx + u * u * ex + wave;
  out[1] = v * v * 0.75 + 2 * v * u * cy + u * u * ey;
  out[2] = v * v * g.z + 2 * v * u * cz + u * u * ez + wave;
  // wound round the moon as they reach it
  const wind = k * Math.max(0, u - 0.6) / 0.4;
  out[0] += Math.cos(g.a * 3 + u * 9 + t) * 0.42 * wind * (1.15 - u);
  out[1] += Math.sin(g.a * 3 + u * 9 + t) * 0.42 * wind * (1.15 - u);
  return out;
}

export default function Collapse() {
  const ref = useRef(), ghosts = useRef(), moon = useRef();
  const g = useMemo(build, []);
  const silk = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }), []);
  const ghostly = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.82 }), []);
  const place = BELOW_BY_ID["u-collapse"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value;
    const c = t % CYCLE;
    const let_go = 1 - ease(clamp01((c - 11.5) / 1.6));
    const pos = g.threads.attributes.position, col = g.threads.attributes.color;
    let knot = 0, v = 0;
    for (let i = 0; i < N; i++) {
      const ghost = GHOSTS[i];
      const k = ease(clamp01((c - 3 - i * 0.11) / 1.8)) * let_go;
      knot += k / N;
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG;
        along(point, ghost, k, u, t);
        along(ahead, ghost, k, Math.min(1, u + 0.04) === u ? u - 0.04 : u + 0.04, t);
        const dx = ahead[0] - point[0], dy = ahead[1] - point[1];
        const l = Math.hypot(dx, dy) || 1;
        const w = (0.042 + 0.02 * Math.sin(u * 12 - t * 5 + i)) * (1 - 0.5 * u * u);
        const ox = (-dy / l) * w, oy = (dx / l) * w;
        pos.array[v] = point[0] + ox; pos.array[v + 1] = point[1] + oy; pos.array[v + 2] = point[2];
        pos.array[v + 3] = point[0] - ox; pos.array[v + 4] = point[1] - oy; pos.array[v + 5] = point[2];
        mix.copy(ghost.hue).lerp(RED, clamp01(k * 1.6 - (1 - u) * 0.6));
        const bright = (0.3 + 0.7 * u) * (s === SEG ? 1 - k : 1) * (0.8 + 0.6 * Math.max(0, Math.sin(u * 9 - t * 4 + i * 2)) ** 6);
        for (let e = 0; e < 6; e += 3) {
          col.array[v + e] = mix.r * bright; col.array[v + e + 1] = mix.g * bright; col.array[v + e + 2] = mix.b * bright;
        }
        v += 6;
      }
      dummy.position.set(ghost.x, 0.2 + Math.sin(t * 1.4 + i * 1.3) * 0.11 + 0.1 * k, ghost.z);
      dummy.rotation.set(-0.3 * k, ghost.turn, Math.sin(t * 0.9 + i) * 0.1);
      dummy.scale.setScalar(1.15);
      dummy.updateMatrix();
      ghosts.current.setMatrixAt(i, dummy.matrix);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    ghosts.current.instanceMatrix.needsUpdate = true;
    const full = ease(clamp01((knot - 0.15) / 0.85));
    moon.current.scale.setScalar(Math.max(0.001, full) * (1 + 0.03 * Math.sin(t * 3)));
    moon.current.visible = full > 0.01;
    moon.current.rotation.set(-0.32, 0, t * 0.35);
    const alpha = g.glows.attributes.aColor;
    alpha.setW(N, 0.65 * full);
    alpha.setW(N + 1, 0.55 * full);
    alpha.needsUpdate = true;
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.solid} material={SOLID} />
      <mesh geometry={g.lit} material={LIT} />
      <instancedMesh ref={ghosts} args={[g.ghost, ghostly, N]} frustumCulled={false} />
      <mesh ref={moon} geometry={g.moon} material={LIT} position={MOON} />
      <mesh geometry={g.threads} material={silk} frustumCulled={false} renderOrder={4} />
      <mesh geometry={g.glows} material={GLOW} renderOrder={3} />
    </group>
  );
}


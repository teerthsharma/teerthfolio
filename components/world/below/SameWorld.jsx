"use client";

// SameWorld: a snow globe holding a tiny island. Every few seconds one tiny pine blinks out, two merge, or one splits;
// a ring of light finds the spot and it is put right.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BoxGeometry, ConeGeometry, CylinderGeometry, IcosahedronGeometry, MeshBasicMaterial, Object3D, SphereGeometry, TorusGeometry } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { GLASS, GLOW, LIT, SOLID, T, glaze, merge, part, quads, seat } from "./kit";

const TOP = 2.55;
const TREES = [[-1.4, 0.45], [-0.75, 1.35], [1.0, 1.25], [1.45, 0.1], [0.35, -0.15], [0.9, -1.05]];
const CYCLE = 4.2;
const EVENTS = [["vanish", 2], ["merge", 0, 1], ["split", 3], ["vanish", 4], ["merge", 2, 3], ["split", 1]];

function build() {
  const solid = [], lit = [];
  const cyl = (a, b, h, n = 24) => new CylinderGeometry(a, b, h, n);
  solid.push(part(cyl(2.75, 3.25, 0.5), "#7a3f56", { p: [0, 0.25, 0] }), part(cyl(2.35, 2.75, 0.75), "#a8584e", { p: [0, 0.85, 0] }));
  solid.push(part(new TorusGeometry(2.36, 0.17, 6, 32), "#ffc46b", { p: [0, 1.25, 0], r: [Math.PI / 2, 0, 0] }), part(new TorusGeometry(2.8, 0.12, 6, 32), "#ffc46b", { p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    lit.push(part(new IcosahedronGeometry(0.15, 0), "#ffd58a", { p: [Math.sin(a) * 2.58, 0.86, Math.cos(a) * 2.58], k: 1.5 }));
  }
  solid.push(part(cyl(2.05, 0.5, 1.1, 10), "#4d5aa8", { p: [0, TOP - 0.75, 0] }));
  lit.push(part(cyl(2.3, 2.3, 0.08, 28), "#1fb8c9", { p: [0, TOP - 0.24, 0] }));
  solid.push(part(cyl(2.0, 2.1, 0.22, 11), "#eef2ff", { p: [0, TOP - 0.1, 0] }));
  for (let i = 0; i < 4; i++) solid.push(part(cyl(0.3 - i * 0.033, 0.335 - i * 0.033, 0.34, 8), i % 2 ? "#fff6ee" : "#e8504e", { p: [-0.75, TOP + 0.17 + i * 0.34, -0.7] }));
  lit.push(part(cyl(0.19, 0.19, 0.26, 8), "#ffe08a", { p: [-0.75, TOP + 1.49, -0.7], k: 1.8 }));
  solid.push(part(new ConeGeometry(0.3, 0.28, 8), "#e8504e", { p: [-0.75, TOP + 1.76, -0.7] }));
  const dome = new SphereGeometry(0.55, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  solid.push(part(dome, "#9cc4ff", { p: [0.1, TOP, 0.75] }), part(cyl(0.24, 0.24, 0.4, 8), "#dcebff", { p: [0.1, TOP + 0.05, 1.24], r: [Math.PI / 2, 0, 0] }));
  lit.push(part(new BoxGeometry(0.22, 0.24, 0.05), "#ffb347", { p: [0.1, TOP + 0.11, 1.45], k: 1.4 }));
  const pine = merge([
    part(cyl(0.07, 0.09, 0.18, 5), "#8a5a3c", { p: [0, 0.09, 0] }),
    part(new ConeGeometry(0.34, 0.45, 7), "#1f8f7d", { p: [0, 0.38, 0] }),
    part(new ConeGeometry(0.26, 0.4, 7), "#2bb294", { p: [0, 0.6, 0] }),
    part(new ConeGeometry(0.17, 0.32, 7), "#d9fbef", { p: [0, 0.8, 0] }),
  ]);
  const snow = Array.from({ length: 70 }, (_, i) => {
    const a = i * 2.4, r = 2.3 * Math.sqrt((i + 0.5) / 70);
    return { p: [Math.cos(a) * r, TOP + 0.05, Math.sin(a) * r], s: 0.05 + (i % 3) * 0.014, c: "#ffffff", a: 0.95, speed: -(0.22 + (i % 5) * 0.05), span: 2.4, phase: (i * 0.618) % 1 };
  });
  const glows = [
    ...snow,
    { p: [0, TOP + 0.9, 0], s: 2.9, c: "#ff9e4d", a: 0.3 },
    { p: [-0.75, TOP + 1.5, -0.7], s: 0.9, c: "#ffd27a", a: 0.8 },
    { p: [0, 0.05, 0], s: 5.5, c: "#ffab5e", a: 0.35, mode: 1 },
  ];
  return {
    solid: merge(solid), lit: merge(lit), pine, glows: quads(glows),
    glass: glaze(new SphereGeometry(2.75, 40, 28), "#ffc79a", 0.05, 0.6),
    ring: new TorusGeometry(0.52, 0.055, 6, 28).rotateX(Math.PI / 2),
  };
}

const dummy = new Object3D();
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function SameWorld() {
  const ref = useRef(), trees = useRef(), ring = useRef();
  const g = useMemo(build, []);
  const ringMat = useMemo(() => new MeshBasicMaterial({ color: "#ffffff" }), []);
  const place = BELOW_BY_ID["u-sameworld"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value;
    const [kind, a, b] = EVENTS[Math.floor(t / CYCLE) % EVENTS.length];
    const u = (t % CYCLE) / CYCLE;
    const broke = smooth(0.12, 0.28, u) * (1 - smooth(0.74, 0.84, u));
    const put = (i, x, z, s, lift = 0) => {
      dummy.position.set(x, TOP + lift, z);
      dummy.rotation.set(0, i * 1.7, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      trees.current.setMatrixAt(i, dummy.matrix);
    };
    let spotX = TREES[a][0], spotZ = TREES[a][1];
    TREES.forEach(([x, z], i) => put(i, x, z, 1));
    put(TREES.length, 0, 0, 0);
    if (kind === "vanish") {
      const flicker = broke > 0.5 ? 0 : broke > 0 && Math.sin(t * 60) > 0 ? 0 : 1;
      put(a, spotX, spotZ, flicker);
    } else if (kind === "merge") {
      const mx = (TREES[a][0] + TREES[b][0]) / 2, mz = (TREES[a][1] + TREES[b][1]) / 2;
      for (const i of [a, b]) put(i, TREES[i][0] + (mx - TREES[i][0]) * broke, TREES[i][1] + (mz - TREES[i][1]) * broke, 1 + 0.55 * broke);
      spotX = mx;
      spotZ = mz;
    } else {
      put(a, spotX - 0.34 * broke, spotZ, 1 - 0.1 * broke);
      put(TREES.length, spotX + 0.34 * broke, spotZ, broke > 0.02 ? 0.9 : 0);
    }
    trees.current.instanceMatrix.needsUpdate = true;
    const seek = smooth(0.3, 0.55, u), gone = smooth(0.86, 1, u);
    ring.current.visible = u > 0.3 && u < 0.99;
    ring.current.position.set(spotX * seek, TOP + 0.45 + 0.5 * (1 - seek) + 0.06 * Math.sin(t * 9), spotZ * seek);
    ring.current.scale.setScalar((2.6 - 1.6 * seek) * (1 + 0.7 * gone) * (1 - gone * gone));
    ringMat.color.set(u < 0.76 ? "#ff5a7a" : "#5dffb4");
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.solid} material={SOLID} />
      <mesh geometry={g.lit} material={LIT} />
      <instancedMesh ref={trees} args={[g.pine, SOLID, TREES.length + 1]} frustumCulled={false} />
      <mesh ref={ring} geometry={g.ring} material={ringMat} />
      <mesh geometry={g.glows} material={GLOW} renderOrder={3} />
      <mesh geometry={g.glass} material={GLASS} position={[0, 3.5, 0]} renderOrder={5} />
    </group>
  );
}

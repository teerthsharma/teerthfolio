"use client";

// Sealvin Labs: a glass dome with a seal's profile, nose lifted, ribbed like a whale. Warm light and small working seals
// inside, and five beacons that flash as their pulses leave along the veins to the five programmes.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, IcosahedronGeometry, Object3D, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { BELOW_BY_ID, ORIGIN, wrap } from "../../../lib/world/below";
import { mat } from "../palette";
import { GLASS, GLOW, LIT, SOFT, T, glaze, merge, part, quads, seat, tiny } from "./kit";

const SPINE = [
  [-6.0, 0.2, 0.18, 2], [-5.0, 0.55, 0.6, 1.8], [-3.4, 1.15, 1.3, 1.6], [-1.4, 1.6, 1.85, 1.45], [0.6, 1.7, 1.9, 1.4],
  [2.2, 2.2, 1.55, 1.3], [3.1, 3.3, 1.25, 1.15], [3.5, 4.35, 1.5, 1.05], [4.4, 4.9, 1.15, 0.95], [5.3, 5.6, 0.62, 0.9], [5.7, 6.0, 0.3, 0.9],
];
const curve = new CatmullRomCurve3(SPINE.map(([x, y, r]) => new Vector3(x, y, r)), false, "centripetal");
const widthAt = (u) => {
  const i = Math.min(SPINE.length - 2, Math.floor(u * (SPINE.length - 1)));
  return SPINE[i][3] + (SPINE[i + 1][3] - SPINE[i][3]) * (u * (SPINE.length - 1) - i);
};
// a point of the hull: u along the spine, a round the cross-section (0 the top of the profile, pi / 2 the south side)
function hull(u, a, lift = 0) {
  const c = curve.getPoint(u), t = curve.getTangent(u);
  const l = Math.hypot(t.x, t.y) || 1, nx = -t.y / l, ny = t.x / l;
  const r = c.z + lift;
  return new Vector3(c.x + nx * Math.cos(a) * r, Math.max(0.04, c.y + ny * Math.cos(a) * r), Math.sin(a) * r * widthAt(u));
}

function shell() {
  const N = 64, M = 30, pos = [], index = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) pos.push(...hull(i / N, (j / M) * Math.PI * 2).toArray());
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j, b = a + M + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const out = glaze(g, "#ffffff", 0.2, 0.75);
  const p = out.attributes.position, c = out.attributes.color, v = out.attributes.glass;
  const warm = new Color("#ff9a58"), cool = new Color("#8fd4ff"), mix = new Color();
  for (let i = 0; i < p.count; i++) {
    const k = Math.min(1, p.getY(i) / 4.2);
    mix.copy(warm).lerp(cool, Math.min(1, k * 1.5));
    c.setXYZ(i, mix.r, mix.g, mix.b);
    v.setX(i, 0.16 + 0.26 * k);
  }
  return out;
}

const tube = (points, r, color, k = 1) => part(new TubeGeometry(new CatmullRomCurve3(points), Math.max(8, points.length * 3), r, 5), color, { k });

const BEACONS = ["u-sameworld", "u-alcyone", "u-weddell", "u-baikal", "u-leopard"].map((id) => {
  const p = BELOW_BY_ID[id];
  const x = wrap(p.home.x - ORIGIN.x), z = wrap(p.home.z - ORIGIN.z), l = Math.hypot(x, z);
  return { x: (x / l) * 6.9, z: (z / l) * 6.9, color: p.color };
});

const DESKS = [[-3.6, 0.5], [-1.9, 1.3], [0.2, 1.5], [1.9, 0.9], [-0.8, -0.9]];
const SCALE = 0.82; // so the lifted nose stays in the follow frame

function build() {
  const ball = new SphereGeometry(1, 14, 10);
  const solid = [], lit = [];
  const line = (a, from, to, n) => Array.from({ length: n }, (_, i) => hull(from + ((to - from) * i) / (n - 1), a, 0.03));
  solid.push(tube(line(0, 0, 1, 44), 0.15, "#f1efff"), tube(line(Math.PI, 0.5, 1, 24), 0.12, "#f1efff"));
  for (const u of [0.12, 0.22, 0.32, 0.42, 0.52, 0.62, 0.74]) solid.push(tube(Array.from({ length: 19 }, (_, i) => hull(u, -Math.PI / 2 + (Math.PI * i) / 18, 0.02)), 0.085, "#dcd6ff"));
  const at = (u, a, lift) => hull(u, a, lift).toArray();
  solid.push(part(ball, "#161a38", { p: at(0.735, 1.05, 0.02), s: [0.3, 0.34, 0.18] }), part(ball, "#161a38", { p: at(1, 0, 0.06), s: [0.34, 0.27, 0.3] }));
  lit.push(part(ball, "#ffffff", { p: hull(0.735, 1.05, 0.2).add(new Vector3(-0.08, 0.12, 0.05)).toArray(), s: 0.085 }));
  lit.push(part(ball, "#ff86ac", { p: at(0.76, 1.6, 0.03), s: [0.27, 0.15, 0.08] }));
  for (const [dy, a] of [[0.2, 1.3], [0, 1.55], [-0.2, 1.8]]) {
    const root = hull(0.89, a, 0.04);
    lit.push(tube([root, root.clone().add(new Vector3(0.65, dy * 0.6, 0.45)), root.clone().add(new Vector3(1.2, dy * 1.6 - 0.2, 0.6))], 0.028, "#e9f4ff"));
  }
  for (const side of [-1, 1]) {
    solid.push(part(ball, "#b9c4f2", { p: [-6.35, 0.72, side * 0.62], r: [side * 0.25, side * 0.55, -0.55], s: [0.95, 0.14, 0.45] }));
    solid.push(part(ball, "#b9c4f2", { p: [1.9, 0.28, side * 2.75], r: [side * 0.18, side * -0.7, -0.1], s: [1.35, 0.17, 0.55] }));
  }
  solid.push(part(new CylinderGeometry(1, 1.04, 0.22, 40), "#2b3a86", { p: [-0.4, 0.11, 0], s: [6.3, 1, 3.2] }));
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    lit.push(part(new BoxGeometry(0.3, 0.09, 0.06), "#ffc56e", { p: [-0.4 + Math.cos(a) * 6.33, 0.11, Math.sin(a) * 3.26], r: [0, Math.atan2(-Math.cos(a) * 6.3, -Math.sin(a) * 3.2) + Math.PI, 0], k: 1.3 }));
  }
  for (const [x, z] of DESKS) {
    solid.push(part(new BoxGeometry(0.85, 0.34, 0.5), "#c58a63", { p: [x, 0.39, z - 0.45] }));
    lit.push(part(new BoxGeometry(0.55, 0.4, 0.06), "#8ff4ff", { p: [x, 0.78, z - 0.55], r: [-0.12, 0, 0], k: 1.3 }));
  }
  solid.push(part(new CylinderGeometry(0.12, 0.6, 0.7, 6), "#7a5ab8", { p: [-0.6, 0.55, -0.2] }));
  lit.push(part(new IcosahedronGeometry(0.46, 1), "#ffdf9a", { p: [-0.6, 1.9, -0.2], k: 1.8 }));
  for (const b of BEACONS) {
    solid.push(part(new CylinderGeometry(0.34, 0.52, 0.3, 6), "#38458f", { p: [b.x, 0.15, b.z] }));
    solid.push(part(new CylinderGeometry(0.14, 0.22, 0.55, 6), "#dfe3ff", { p: [b.x, 0.55, b.z] }));
    solid.push(part(new CylinderGeometry(0.3, 0.3, 0.1, 6), "#38458f", { p: [b.x, 0.86, b.z] }));
    lit.push(part(new IcosahedronGeometry(0.27, 0), b.color, { p: [b.x, 1.18, b.z], s: [1, 1.35, 1], k: 1.5 }));
  }
  ball.dispose();
  const glows = [
    { p: [-0.6, 1.9, -0.2], s: 3.2, c: "#ffb254", a: 0.6 },
    { p: [-0.8, 0.26, 0], s: [6, 3], c: "#ff9b45", a: 0.8, mode: 1 },
    { p: [-2.6, 1.3, 0], s: 2.4, c: "#ffb060", a: 0.35 },
    { p: [1.2, 1.5, 0], s: 2.4, c: "#ffb060", a: 0.35 },
    { p: hull(0.7, 0).toArray(), s: 1.6, c: "#9fe4ff", a: 0.18 },
    ...BEACONS.map((b) => ({ p: [b.x, 1.2, b.z], s: 1.3, c: b.color, a: 0.5 })),
    ...BEACONS.map((b) => ({ p: [b.x, 0.05, b.z], s: 2, c: b.color, a: 0.35, mode: 1 })),
  ];
  const orbit = merge([
    part(new TorusGeometry(0.85, 0.035, 5, 40), "#ffe6b0", { k: 1.5 }),
    part(new TorusGeometry(1.15, 0.028, 5, 48), "#9fe8ff", { r: [1.2, 0.5, 0], k: 1.4 }),
    part(new IcosahedronGeometry(0.09, 0), "#ffffff", { p: [0.85, 0, 0], k: 1.8 }),
  ]);
  return { solid: merge(solid), lit: merge(lit), shell: shell(), glows: quads(glows), seal: tiny(), orbit };
}

const dummy = new Object3D();
const pale = mat("#f4f2ff", { flat: false, roughness: 0.6, emissive: "#5a4a52" });

export default function Lab() {
  const ref = useRef(), seals = useRef(), orbit = useRef();
  const g = useMemo(build, []);
  const place = BELOW_BY_ID["u-lab"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value;
    orbit.current.rotation.set(t * 0.5, t * 0.8, 0);
    DESKS.forEach(([x, z], i) => {
      dummy.position.set(x, 0.22 + Math.abs(Math.sin(t * 3 + i * 2)) * 0.05, z);
      dummy.rotation.set(Math.sin(t * 6 + i) * 0.07, Math.PI + Math.sin(t * 0.7 + i * 3) * 0.25, 0);
      dummy.scale.setScalar(1.45);
      dummy.updateMatrix();
      seals.current.setMatrixAt(i, dummy.matrix);
    });
    for (let i = 0; i < 2; i++) {
      const a = t * 0.45 + i * Math.PI;
      dummy.position.set(-0.6 + Math.cos(a) * 2.6, 0.24 + Math.abs(Math.sin(t * 7 + i)) * 0.14, -0.2 + Math.sin(a) * 1.25);
      dummy.rotation.set(0, Math.atan2(-Math.sin(a) * 2.6, Math.cos(a) * 1.25), 0);
      dummy.updateMatrix();
      seals.current.setMatrixAt(DESKS.length + i, dummy.matrix);
    }
    seals.current.instanceMatrix.needsUpdate = true;
    const size = g.glows.attributes.aSize;
    for (let i = 0; i < BEACONS.length; i++) {
      // the same clock as the vein's pulse in Floor.jsx
      const head = ((((6.9 * SCALE) / 17 - t * 0.16 + i * 0.2) % 1) + 1) % 1;
      const s = 1.1 + 1.7 * head ** 9;
      size.setXY(5 + i, s, s);
    }
    size.needsUpdate = true;
  });

  return (
    <group ref={ref} scale={SCALE}>
      <mesh ref={orbit} geometry={g.orbit} material={LIT} position={[-0.6, 1.9, -0.2]} />
      <mesh geometry={g.solid} material={SOFT} />
      <mesh geometry={g.lit} material={LIT} />
      <instancedMesh ref={seals} args={[g.seal, pale, DESKS.length + 2]} frustumCulled={false} />
      <mesh geometry={g.glows} material={GLOW} renderOrder={3} />
      <mesh geometry={g.shell} material={GLASS} renderOrder={5} />
    </group>
  );
}


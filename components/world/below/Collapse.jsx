"use client";

// Answer collapse: little seals asleep in a ring, a picture over each head. One after another the pictures turn into
// the same gold star, then are many again, while a brass magnifying glass hung over them walks its light round the ring.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, BatchedMesh, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, ExtrudeGeometry, MeshBasicMaterial, Object3D, RingGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { BELOW_BY_ID } from "../../../lib/world/below";
import { GLOW, LIT, SOFT, SOLID, T, merge, part, quads, seat, tiny } from "./kit";

const N = 20;
const SEG = 8;
const RING = 4.1;
const LENS = [-0.35, 4.4, 0];
const CYCLE = 15;
const HOP = 2;
const GOLD = new Color("#ffce3a");
const LAMP = new Color("#fff0cc").multiplyScalar(1.4);
const DUSK = new Color("#c2cbf2");

// each picture's height, set so none touches another on screen; the middle back ones float low, under the glass
const TOP = [2.5, 1.7, 2.35, 1.05, 1.6, 2.25, 1.6, 2.1, 2.8, 2.55, 2.9, 1.05, 2.9, 2.05, 1.05, 1.05, 1.05, 1.1, 1.1, 2.9];

const GHOSTS = Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2;
  const r = RING + (i % 2 ? 0.28 : -0.2);
  const z = Math.sin(a) * r;
  return { x: Math.cos(a) * r, z, a, size: Math.abs(Math.cos(a)) > 0.75 ? 0.19 : 0.23, top: TOP[i], hue: new Color().setHSL((i * 0.618) % 1, 0.9, 0.66), turn: -Math.cos(a) * 0.7 };
});

const around = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2, i));
const STAR = around(10, (a, i) => [Math.sin(a) * (i % 2 ? 0.55 : 1.15), Math.cos(a) * (i % 2 ? 0.55 : 1.15)]);
const PICTURES = [
  around(20, (a) => [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]),
  [[1, 0], [0.6, 0.5], [0, 0.6], [-0.45, 0.2], [-1, 0.65], [-0.8, 0], [-1, -0.65], [-0.45, -0.2], [0, -0.6], [0.6, -0.5]],
  around(18, (a) => [0.95 * Math.sin(a) * Math.sin(a / 2), Math.cos(a)]),
  [[0, 1], [-0.95, -0.7], [0.95, -0.7]],
  [[0, 1.1], [-0.7, 0], [0, -1.1], [0.7, 0]],
  around(30, (a) => [Math.sin(a) * (0.75 + 0.3 * Math.cos(5 * a)), Math.cos(a) * (0.75 + 0.3 * Math.cos(5 * a))]),
  [[0.15, 1.1], [-0.65, -0.1], [-0.05, -0.1], [-0.25, -1.1], [0.65, 0.2], [0.05, 0.2], [0.45, 1.1]],
];

// one picture as a chunky bevelled token: white face, darker sides, tinted per seal
function token(points) {
  const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
  const g = part(new ExtrudeGeometry(shape, { depth: 0.3, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 1 }), "#ffffff");
  const n = g.attributes.normal, c = g.attributes.color;
  for (let i = 0; i < c.count; i++) if (n.getZ(i) < 0.9) c.setXYZ(i, 0.55, 0.55, 0.62);
  return g;
}

function pictures() {
  const tokens = [STAR, ...PICTURES].map(token);
  const mesh = new BatchedMesh(N, tokens.reduce((s, g) => s + g.attributes.position.count, 0), 0, new MeshBasicMaterial({ vertexColors: true, transparent: true }));
  const ids = tokens.map((g) => mesh.addGeometry(g));
  GHOSTS.forEach((ghost, i) => mesh.setColorAt(mesh.addInstance(ids[1 + (i % PICTURES.length)]), ghost.hue));
  mesh.frustumCulled = mesh.perObjectFrustumCulled = false;
  return { mesh, ids };
}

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

function glass() {
  const flat = (r, x) => [r * Math.cos(x), r * Math.sin(x), 0];
  const grip = -Math.PI / 6, lie = [0, 0, grip - Math.PI / 2];
  const gilt = part(new TorusGeometry(1.45, 0.19, 10, 44), "#ffffff");
  const up = gilt.attributes.position, gold = gilt.attributes.color, high = new Color("#ffd873"), low = new Color("#c9822e"), tone = new Color();
  for (let i = 0; i < gold.count; i++) {
    tone.copy(low).lerp(high, clamp01(up.getY(i) / 3.2 + 0.5));
    gold.setXYZ(i, tone.r, tone.g, tone.b);
  }
  const brass = merge([
    gilt,
    part(new TorusGeometry(1.5, 0.04, 6, 44), "#fff0b8", { p: [0, 0, 0.18] }),
    part(new TorusGeometry(1.29, 0.07, 6, 44), "#9a601e", { p: [0, 0, 0.1] }),
    part(new CylinderGeometry(0.2, 0.26, 0.42, 10), "#d9963c", { p: flat(1.78, grip), r: lie }),
    part(new CylinderGeometry(0.23, 0.18, 1.2, 10), "#6e4326", { p: flat(2.55, grip), r: lie }),
    part(new CylinderGeometry(0.25, 0.25, 0.12, 10), "#d9963c", { p: flat(3.18, grip), r: lie }),
    part(new SphereGeometry(0.22, 10, 7), "#d9963c", { p: flat(3.38, grip) }),
  ]);
  const pane = part(new RingGeometry(0.001, 1.32, 44, 6), "#ffffff");
  const at = pane.attributes.position, c = pane.attributes.color;
  const core = new Color("#ffe3a0"), mid = new Color("#f3b45a"), edge = new Color("#7fa6c8"), mix = new Color();
  for (let i = 0; i < c.count; i++) {
    const d = Math.hypot(at.getX(i), at.getY(i)) / 1.32;
    if (d < 0.75) mix.copy(core).lerp(mid, d / 0.75); else mix.copy(mid).lerp(edge, (d - 0.75) / 0.25);
    c.setXYZ(i, mix.r, mix.g, mix.b);
  }
  const glint = (r, w, from, span) => part(new RingGeometry(r - w, r, 16, 1, from, span), "#d8ecff", { p: [0, 0, 0.03] });
  return { brass, lens: merge([pane, glint(1.12, 0.16, 1.75, 0.95), glint(1.05, 0.08, 5.2, 0.5)]) };
}

function shaft() {
  const g = part(new CylinderGeometry(1.15, 0.95, 1, 28, 4, true), "#ffffff", { p: [0, 0.5, 0] });
  const at = g.attributes.position, c = g.attributes.color, warm = new Color("#ffab3d");
  const up = [0.02, 0.035, 0.051, 0.067, 0]; // bottom to lens: nothing where it meets the glass
  for (let i = 0; i < c.count; i++) {
    // dark at its two flanks, so the shaft has no hard edge
    const k = up[Math.round(at.getY(i) * 4)] * (at.getZ(i) / Math.hypot(at.getX(i), at.getZ(i))) ** 2;
    c.setXYZ(i, warm.r * k, warm.g * k, warm.b * k);
  }
  return g;
}

// the round light of the glass on the ring: even across three fifths, gone at the edge
function disc() {
  const g = part(new RingGeometry(0.001, 1.4, 40, 5), "#ffffff", { r: [-Math.PI / 2, 0, 0] });
  const at = g.attributes.position, c = new BufferAttribute(new Float32Array(at.count * 4), 4), warm = new Color("#ffd58a");
  for (let i = 0; i < c.count; i++) c.setXYZW(i, warm.r, warm.g, warm.b, 0.6 * clamp01((1 - Math.hypot(at.getX(i), at.getZ(i)) / 1.4) / 0.4));
  return g.setAttribute("color", c);
}

function build() {
  const solid = [
    part(new TorusGeometry(RING, 0.62, 5, 48), "#2b2a62", { r: [Math.PI / 2, 0, 0], s: [1, 1, 0.22] }),
    part(new CylinderGeometry(1.9, 2.1, 0.12, 40), "#232a6a", { p: [0, 0.06, 0] }),
  ];
  const lit = [
    part(new TorusGeometry(1.95, 0.05, 5, 48), "#c98a3c", { p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0] }),
    part(new TorusGeometry(RING + 0.78, 0.04, 4, 64), "#6f86e0", { p: [0, 0.06, 0], r: [Math.PI / 2, 0, 0] }),
  ];
  const glows = [
    { p: [0, 0.23, 0], s: 2.7, c: "#ffc765", a: 0.35, mode: 1 },
    { p: LENS, s: 2.9, c: "#ffc765", a: 0.15 },
    ...GHOSTS.map((g) => ({ p: [g.x, 0.5, g.z], s: 0.62, c: "#c9d2ff", a: 0.16 })),
  ];
  return { solid: merge(solid), lit: merge(lit), ghost: tiny("#dfe6ff", "#4a5290"), pictures: pictures(), threads: threads(), ...glass(), shaft: shaft(), disc: disc(), glows: quads(glows) };
}

const dummy = new Object3D();
const mix = new Color();
const spot = new Vector3(), up = new Vector3(0, 1, 0), dir = new Vector3();
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => x * x * (3 - 2 * x);

export default function Collapse() {
  const ref = useRef(), ghosts = useRef(), lens = useRef(), beam = useRef(), pool = useRef();
  const g = useMemo(build, []);
  const silk = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, forceSinglePass: true }), []);
  const ghostly = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.96 }), []);
  // the lens and its pool of light cover what is behind them, where added light burnt the pale ice through
  const honey = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false }), []);
  const wash = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }), []);
  // drawn in order: the light, then the seals and their pictures, then the glass and its brass
  const brass = useMemo(() => Object.assign(SOFT.clone(), { transparent: true, emissiveIntensity: 0.36, onBeforeCompile: SOFT.onBeforeCompile, customProgramCacheKey: SOFT.customProgramCacheKey }), []);
  const place = BELOW_BY_ID["u-collapse"];

  useFrame(() => {
    if (!seat(ref.current, place)) return;
    const t = T.value;
    const c = t % CYCLE;
    const step = t / HOP;
    const a = ((Math.floor(step) + ease(clamp01((step % 1) * 2 - 1))) / N) * Math.PI * 2;
    spot.set(Math.cos(a) * RING, 0.2, Math.sin(a) * RING);

    const pos = g.threads.attributes.position, col = g.threads.attributes.color;
    let v = 0;
    for (let i = 0; i < N; i++) {
      const ghost = GHOSTS[i];
      const k = ease(clamp01((c - 3 - i * 0.16) / 0.9)) * (1 - ease(clamp01((c - 11.5 - i * 0.07) / 0.9)));
      const under = ease(clamp01(1.3 - Math.hypot(ghost.x - spot.x, ghost.z - spot.z)));
      const y = 0.2 + Math.sin(t * 1.4 + i * 1.3) * 0.08;
      const top = ghost.top + Math.sin(t * 1.1 + i * 2.1) * 0.1;
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG;
        const x = ghost.x + Math.sin(u * 6 - t * 2 + ghost.a * 5) * 0.09 * Math.sin(u * Math.PI);
        const py = y + 0.6 + u * (top - y - 0.6);
        pos.array[v] = x + 0.022; pos.array[v + 1] = py; pos.array[v + 2] = ghost.z;
        pos.array[v + 3] = x - 0.022; pos.array[v + 4] = py; pos.array[v + 5] = ghost.z;
        mix.copy(ghost.hue).lerp(GOLD, k).multiplyScalar(0.6 * (0.12 + 0.52 * u + 0.24 * under));
        for (let e = 0; e < 6; e += 3) {
          col.array[v + e] = mix.r; col.array[v + e + 1] = mix.g; col.array[v + e + 2] = mix.b;
        }
        v += 6;
      }
      const size = ghost.size * (1 + 0.4 * under);
      dummy.position.set(ghost.x, top + 0.2, ghost.z);
      dummy.rotation.set(-0.5, Math.sin(t * 0.8 + i) * 0.35, 0);
      // the picture flips like a card: its own answer on one side, the gold star on the other
      const star = k > 0.5;
      g.pictures.mesh.setGeometryIdAt(i, g.pictures.ids[star ? 0 : 1 + (i % PICTURES.length)]);
      g.pictures.mesh.setColorAt(i, star ? GOLD : ghost.hue);
      dummy.scale.set(size * Math.max(0.05, Math.abs(1 - 2 * k)), size, size);
      dummy.updateMatrix();
      g.pictures.mesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(ghost.x, y, ghost.z);
      dummy.rotation.set(-0.3 * under, ghost.turn, Math.sin(t * 0.9 + i) * 0.1);
      dummy.scale.setScalar(1.15 + 0.12 * under);
      dummy.updateMatrix();
      ghosts.current.setMatrixAt(i, dummy.matrix);
      ghosts.current.setColorAt(i, mix.copy(DUSK).lerp(LAMP, under));
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    ghosts.current.instanceMatrix.needsUpdate = true;
    ghosts.current.instanceColor.needsUpdate = true;

    lens.current.position.set(LENS[0], LENS[1] + Math.sin(t * 0.9) * 0.08, LENS[2]);
    lens.current.rotation.set(-0.6 + Math.sin(a) * 0.12, Math.cos(a) * 0.24, 0.1 + Math.sin(t * 0.5) * 0.04);
    dir.copy(lens.current.position).sub(spot);
    pool.current.position.set(spot.x, 0.24, spot.z);
    beam.current.position.copy(spot);
    beam.current.scale.set(1, dir.length(), 1);
    beam.current.quaternion.setFromUnitVectors(up, dir.normalize());
    const at = g.glows.attributes.aAt;
    at.setXY(0, spot.x, 0.23); at.setZ(0, spot.z);
    at.needsUpdate = true;
  });

  return (
    <group ref={ref}>
      <mesh geometry={g.solid} material={SOLID} />
      <mesh geometry={g.lit} material={LIT} />
      <instancedMesh ref={ghosts} args={[g.ghost, ghostly, N]} frustumCulled={false} renderOrder={6} />
      <primitive object={g.pictures.mesh} renderOrder={6} />
      <group ref={lens}>
        <mesh geometry={g.brass} material={brass} renderOrder={8} />
        <mesh geometry={g.lens} material={honey} renderOrder={7} />
      </group>
      <mesh ref={pool} geometry={g.disc} material={wash} frustumCulled={false} renderOrder={2} />
      <mesh ref={beam} geometry={g.shaft} material={silk} frustumCulled={false} renderOrder={5} />
      <mesh geometry={g.threads} material={silk} frustumCulled={false} renderOrder={4} />
      <mesh geometry={g.glows} material={GLOW} frustumCulled={false} renderOrder={3} />
    </group>
  );
}

"use client";

// What grows out of the glass, upside down: ice pillars, crystal clusters, kelp of light, lone lanterns, snow drifts and
// half-sunk islands whose pines stand on their tips. Each has a home on the torus and is drawn at its image nearest the pup.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, IcosahedronGeometry, MeshBasicMaterial, Object3D, PlaneGeometry, SphereGeometry, TorusGeometry } from "three";
import { ARRIVE, BELOW_PLACES, ORIGIN, PERIOD, WAY_BACK, wrap } from "../../../lib/world/below";
import { live } from "../../../lib/world/store";
import { mulberry32 } from "../life/spawn";
import { GEM, GLOW, LIT, SOLID, T, merge, part, quads } from "./kit";

let rand;
const HOMES = BELOW_PLACES.map((p) => [p.home.x - ORIGIN.x, p.home.z - ORIGIN.z, p === WAY_BACK ? p.radius + 4 : p.radius + 3]);

function laneGap(x, z) {
  let best = Infinity;
  for (const [px, pz] of HOMES) {
    const bx = wrap(px - ARRIVE.x), bz = wrap(pz - ARRIVE.z);
    const qx = wrap(x - ARRIVE.x - bx / 2) + bx / 2, qz = wrap(z - ARRIVE.z - bz / 2) + bz / 2;
    const t = Math.min(1, Math.max(0, (qx * bx + qz * bz) / (bx * bx + bz * bz)));
    best = Math.min(best, Math.hypot(qx - bx * t, qz - bz * t));
  }
  return best;
}

let taken;
function sow(n, lane, space) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 60; tries++) {
    const x = (rand() - 0.5) * PERIOD, z = (rand() - 0.5) * PERIOD;
    if (HOMES.some(([px, pz, r]) => Math.hypot(wrap(x - px), wrap(z - pz)) < r)) continue;
    if (HOMES.some(([px, pz, r]) => Math.hypot(wrap(x - px), wrap(z - pz - r)) < 3.5)) continue;
    if (Math.hypot(wrap(x - ARRIVE.x), wrap(z - ARRIVE.z)) < 4.5) continue;
    if (laneGap(x, z) < lane) continue;
    if (taken.some(([ax, az, s]) => Math.hypot(wrap(x - ax), wrap(z - az)) < Math.max(s, space))) continue;
    if (space) taken.push([x, z, space]);
    out.push({ x, z, turn: rand() * Math.PI * 2, s: 0.7 + rand() * 0.65 });
  }
  return out;
}

const hex = (r0, r1, h) => new CylinderGeometry(r0, r1, h, 6).translate(0, h / 2, 0);
const tip = (r, h) => new ConeGeometry(r, h, 6).translate(0, h / 2, 0);

function pillar() {
  const parts = [];
  const spike = (x, z, r, h, lean) => {
    parts.push(part(hex(r * 0.55, r, h * 0.62), "#2d4a9e", { p: [x, 0, z], r: [0, 0, lean] }));
    parts.push(part(tip(r * 0.55, h * 0.38), "#7fdcff", { p: [x - Math.sin(lean) * h * 0.62, Math.cos(lean) * h * 0.62, z], r: [0, 0, lean], k: 1.4 }));
    parts.push(part(new CylinderGeometry(r * 0.57, r * 0.57, 0.09, 6), "#d8f6ff", { p: [x - Math.sin(lean) * h * 0.62, Math.cos(lean) * h * 0.62, z], r: [0, 0, lean], k: 1.6 }));
  };
  spike(0, 0, 0.55, 3.4, 0);
  spike(0.62, 0.15, 0.34, 1.9, -0.28);
  spike(-0.55, 0.3, 0.3, 1.4, 0.34);
  spike(0.1, -0.55, 0.26, 2.2, 0.1);
  parts.push(part(new IcosahedronGeometry(1, 0), "#b9cdf5", { s: [1.15, 0.22, 1] }));
  return merge(parts);
}

function crystals() {
  const parts = [];
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4, r = i ? 0.3 + (i % 3) * 0.12 : 0, h = i ? 0.4 + (i % 4) * 0.16 : 1.1, lean = i ? 0.35 + (i % 3) * 0.15 : 0.05;
    const gem = merge([part(hex(0.13, 0.1, h), "#8a8a8a"), part(tip(0.13, 0.28), "#ffffff", { p: [0, h, 0], k: 1.25 })]);
    gem.rotateX(Math.cos(a) * lean).rotateZ(Math.sin(a) * lean).translate(-Math.sin(a) * r, 0, Math.cos(a) * r);
    parts.push(gem);
  }
  return merge(parts);
}

function kelp() {
  const blades = [];
  for (let i = 0; i < 5; i++) {
    const h = 0.9 + ((i * 0.37) % 1) * 1.1;
    const g = new PlaneGeometry(0.16, h, 1, 8).translate(0, h / 2, 0).toNonIndexed();
    const p = g.attributes.position;
    for (let v = 0; v < p.count; v++) p.setX(v, p.getX(v) * (1 - 0.85 * (p.getY(v) / h)) + Math.sin(p.getY(v) * 3 + i) * 0.07);
    const blade = part(g, "#ffffff", { p: [Math.cos(i * 2.4) * 0.3, 0, Math.sin(i * 2.4) * 0.3], r: [0, (i - 2) * 0.35, (i - 2) * 0.12] });
    const c = blade.attributes.color, q = blade.attributes.position;
    for (let v = 0; v < c.count; v++) {
      const k = 0.08 + 0.75 * Math.min(1, q.getY(v) / 2) ** 1.4;
      c.setXYZ(v, k, k, k);
    }
    blades.push(blade, part(new IcosahedronGeometry(0.055, 0), "#ffffff", { p: [q.getX(q.count - 1), q.getY(q.count - 1), q.getZ(q.count - 1)], k: 1.5 }));
  }
  return merge(blades);
}

function lantern() {
  const ring = new TorusGeometry(0.34, 0.05, 5, 6).rotateX(Math.PI / 2);
  return merge([
    part(hex(0.26, 0.42, 0.22), "#39406e"),
    part(hex(0.07, 0.1, 1.15), "#4b5388", { p: [0, 0.2, 0] }),
    part(ring, "#6d76b8", { p: [0, 1.35, 0] }),
    part(hex(0.27, 0.2, 0.46), "#ffc56b", { p: [0, 1.37, 0], k: 1.5 }),
    part(tip(0.42, 0.34), "#39406e", { p: [0, 1.83, 0] }),
    part(new IcosahedronGeometry(0.08, 0), "#ffe2a8", { p: [0, 2.22, 0], k: 1.6 }),
    part(ring, "#6d76b8", { p: [0, 1.83, 0] }),
  ]);
}

function island() {
  const mound = () => new SphereGeometry(1, 11, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  const parts = [
    part(mound(), "#7f95dd", { s: [2.1, 0.5, 1.7] }),
    part(mound(), "#c4d4ff", { p: [-0.2, 0.08, -0.1], s: [1.55, 0.55, 1.2] }),
  ];
  const pine = (x, z, k, lean) => {
    const bits = [];
    [[0.15, 0.5, 0.85], [0.75, 0.72, 0.9], [1.4, 0.95, 0.95]].forEach(([y, r, h], i) => {
      bits.push(part(new ConeGeometry(r, h, 7), ["#2fb39a", "#1f8f8c", "#176c7e"][i], { p: [0, y + h / 2, 0], r: [Math.PI, i * 0.45, 0] }));
      bits.push(part(new TorusGeometry(r * 0.95, 0.045, 4, 7), "#e6f2ff", { p: [0, y + h, 0], r: [Math.PI / 2, 0, -i * 0.45] }));
    });
    bits.push(part(hex(0.2, 0.15, 0.55), "#9a5f7c", { p: [0, 2.3, 0] }));
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047, lean2 = 0.7 + (i % 2) * 0.4, len = 0.75 + (i % 3) * 0.2;
      bits.push(part(tip(0.09, len), "#c27f99", { p: [0, 2.75, 0], r: [Math.sin(a) * lean2, 0, Math.cos(a) * lean2] }));
      bits.push(part(new IcosahedronGeometry(0.05, 0), "#ffc4e0", { p: [-Math.sin(Math.cos(a) * lean2) * len, 2.75 + Math.cos(lean2) * len, Math.sin(Math.sin(a) * lean2) * len], k: 1.9 }));
    }
    const tree = merge(bits);
    tree.scale(k, k, k).rotateZ(lean).translate(x, 0.15, z);
    return tree;
  };
  parts.push(pine(-0.55, 0, 1, 0.1), pine(0.95, 0.45, 0.68, -0.2), pine(0.5, -0.8, 0.52, -0.06));
  return merge(parts);
}

function drift() {
  const W = 14, D = 7, pos = [], col = [];
  const c = new Color(), low = new Color("#1d3a86"), lit = new Color("#d6ecff"), lee = new Color("#3f68b8");
  const at = (i, j) => {
    const u = (i / W) * 2 - 1, v = (j / D) * 2 - 1;
    const half = Math.sqrt(Math.max(0, 1 - u * u)), crest = -0.4 + 0.3 * u * u;
    const z = v * half * (1.05 + 0.18 * Math.sin(u * 7)) + 0.45 * u * u;
    const t = v < crest ? (v + 1) / (crest + 1) : (1 - v) / (1 - crest);
    const h = 0.17 * half * Math.max(0, v < crest ? t ** 0.7 : t ** 1.3);
    return [u * 1.7, h, z * 0.7, v < crest, h / 0.17];
  };
  const tri = (a, b, d) => {
    for (const q of [a, b, d]) {
      c.copy(low).lerp(q[3] ? lee : lit, Math.min(1, q[4] * 1.1));
      pos.push(q[0], q[1] + 0.015, q[2]);
      col.push(c.r, c.g, c.b);
    }
  };
  for (let i = 0; i < W; i++) {
    for (let j = 0; j < D; j++) {
      tri(at(i, j), at(i, j + 1), at(i + 1, j));
      tri(at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  // three wedges run together, so no drift reads as a smooth oval
  return merge([[0, 0, 1, 1], [1.5, 0.5, 0.62, 0.8], [-1.3, -0.35, 0.5, 1.2]].map(([x, z, k, h]) => g.clone().scale(k, h * k, k).translate(x, 0, z)));
}

const TINTS = ["#46e6ff", "#a67bff", "#4dffc0", "#ff7fd0"];
const KELP = ["#5ff4ff", "#8fffd8", "#b7a0ff"];

function swaying() {
  const m = new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = T;
    shader.vertexShader = `uniform float uTime;\n${shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
  float ph = uTime * 1.1 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5;
  transformed.x += (sin(ph + position.y * 1.8) * 0.16 + sin(ph * 2.3 + position.y * 4.0) * 0.03) * position.y;
  transformed.z += cos(ph * 0.8 + position.y * 1.5) * 0.09 * position.y;`)}`;
  };
  m.customProgramCacheKey = () => "below-kelp";
  return m;
}

const spot = new Object3D();
const tint = new Color();

// the same garden on every visit, and the one u-collapse's film was shot in
function plant() {
  rand = mulberry32(1116977593);
  taken = [];
  const make = (geo, material, items, colors, halo) => ({ geo, material, items, colors, halo });
  const islands = sow(17, 6, 7);
  const lanterns = sow(30, 4.5, 4);
  const pillars = sow(58, 5.5, 4);
  return [
    make(island(), SOLID, islands),
    make(lantern(), LIT, lanterns, null, { y: 1.6, s: 1.5, c: "#ffae4d", a: 0.5 }),
    make(pillar(), GEM, pillars, null, { y: 2.6, s: 1.1, c: "#4fb8ff", a: 0.22 }),
    make(crystals(), GEM, sow(110, 3, 2), TINTS, { y: 0.45, s: 1.2, c: TINTS, a: 0.28 }),
    make(kelp(), swaying(), sow(90, 2.2, 1.5), KELP),
    make(drift(), LIT, sow(60, 1.2, 0)),
  ];
}

export default function Scatter() {
  const kinds = useMemo(plant, []);
  const halos = useMemo(() => kinds.map((k) => k.halo && quads(
    k.items.flatMap((it, i) => {
      const c = Array.isArray(k.halo.c) ? k.halo.c[i % k.halo.c.length] : k.halo.c;
      return [{ p: [0, k.halo.y * it.s, 0], s: k.halo.s * it.s, c, a: k.halo.a }, { p: [0, 0.04, 0], s: k.halo.s * it.s * 1.9, c, a: k.halo.a * 0.8, mode: 1 }];
    }),
  )), [kinds]);
  const tints = useMemo(() => halos.map((g) => g && { size: g.attributes.aSize.array.slice(), color: g.attributes.aColor.array.slice(), at: g.attributes.aAt.array.slice() }), [halos]);
  const refs = useRef([]);
  const last = useMemo(() => ({ x: NaN, z: NaN }), []);

  useLayoutEffect(() => {
    const c = new Color();
    last.x = NaN;
    kinds.forEach((kind, n) => {
      const mesh = refs.current[n];
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      if (kind.colors) kind.items.forEach((_, i) => mesh.setColorAt(i, c.set(kind.colors[i % kind.colors.length])));
    });
  }, [kinds, last]);

  // only what the camera can see is drawn: rebuilt each time the pup has moved a couple of metres
  useFrame(() => {
    const { x: sx, z: sz } = live.seal;
    if (Math.abs(sx - last.x) < 2 && Math.abs(sz - last.z) < 2) return;
    last.x = sx;
    last.z = sz;
    const wide = Math.max(1, live.zoom);
    for (let n = 0; n < kinds.length; n++) {
      const kind = kinds[n], mesh = refs.current[n], halo = halos[n], was = tints[n];
      let count = 0;
      for (let i = 0; i < kind.items.length; i++) {
        const it = kind.items[i];
        const dx = wrap(ORIGIN.x + it.x - sx), dz = wrap(ORIGIN.z + it.z - sz + 12) - 12;
        if (Math.abs(dx) > 34 * wide || dz < -52 * wide || dz > 14 * wide) continue;
        spot.position.set(sx + dx, 0, sz + dz);
        spot.rotation.y = n === 5 ? 0.3 * Math.sin(it.turn) : n < 2 ? 0.4 * Math.sin(it.turn) : it.turn;
        spot.scale.setScalar(it.s);
        spot.updateMatrix();
        mesh.setMatrixAt(count, spot.matrix);
        if (kind.colors) mesh.setColorAt(count, tint.set(kind.colors[i % kind.colors.length]));
        if (halo) {
          const { aAt, aSize, aColor } = halo.attributes;
          for (let k = 0; k < 2; k++) {
            const from = i * 2 + k, to = count * 2 + k;
            // the quads are kept round the origin of the torus, not the world's
            aAt.setXYZ(to, sx + dx - ORIGIN.x, was.at[from * 3 + 1], sz + dz - ORIGIN.z);
            aSize.setXY(to, was.size[from * 2], was.size[from * 2 + 1]);
            aColor.setXYZW(to, was.color[from * 4], was.color[from * 4 + 1], was.color[from * 4 + 2], was.color[from * 4 + 3]);
          }
        }
        count++;
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      if (kind.colors) mesh.instanceColor.needsUpdate = true;
      if (halo) {
        halo.instanceCount = count * 2;
        halo.attributes.aAt.needsUpdate = halo.attributes.aSize.needsUpdate = halo.attributes.aColor.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      {kinds.map((kind, n) => (
        <instancedMesh key={n} ref={(m) => { refs.current[n] = m; }} args={[kind.geo, kind.material, kind.items.length]} frustumCulled={false} />
      ))}
      {halos.map((g, n) => g && <mesh key={n} geometry={g} material={GLOW} position={[ORIGIN.x, 0, ORIGIN.z]} frustumCulled={false} renderOrder={3} />)}
    </group>
  );
}

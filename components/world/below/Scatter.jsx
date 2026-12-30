"use client";

// What grows and burns in the domain: fungus trees, braziers, basalt columns, amber clusters, fire, rubble, old ribs, and lava
// falling out of the dark. Each has a home on the torus and is drawn at its image nearest the pup.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BoxGeometry, Color, DoubleSide, DynamicDrawUsage, IcosahedronGeometry, MeshBasicMaterial, Object3D, PlaneGeometry, TorusGeometry } from "three";
import { ARRIVE, BELOW_PLACES, ORIGIN, PERIOD, WAY_BACK, wrap } from "../../../lib/world/below";
import { REACH, ROCK, off, sownGround } from "../../../lib/world/hell";
import { keepClear } from "../../../lib/world/maze";
import { live } from "../../../lib/world/store";
import { VENTS } from "../../../lib/world/vents";
import { mulberry32 } from "../life/spawn";
import { GEM, GLOW, LIT, SOLID, T, merge, part, quads } from "./kit";

let rand;
const HOMES = BELOW_PLACES.map((p) => [p.home.x - ORIGIN.x, p.home.z - ORIGIN.z, p === WAY_BACK ? p.radius + 4 : p.radius + 3]);

// the way from where the pup comes up to every place stays open
const laneGap = (x, z) => Math.min(...HOMES.map(([px, pz]) => off(x - ARRIVE.x, z - ARRIVE.z, [wrap(px - ARRIVE.x), wrap(pz - ARRIVE.z)])));

let taken;
// `on`: what the ground must be there
function sow(n, lane, space, on = (g) => !g.lava && g.shore > 0.5) {
  const out = [];
  for (let tries = 0; out.length < n && tries < n * 90; tries++) {
    const x = (rand() - 0.5) * PERIOD, z = (rand() - 0.5) * PERIOD;
    if (!on(sownGround(x, z))) continue;
    if (HOMES.some(([px, pz, r]) => Math.hypot(wrap(x - px), wrap(z - pz)) < r)) continue;
    if (HOMES.some(([px, pz, r]) => Math.hypot(wrap(x - px), wrap(z - pz - r)) < 3.5)) continue;
    if (Math.hypot(wrap(x - ARRIVE.x), wrap(z - ARRIVE.z)) < 4.5) continue;
    if (laneGap(x, z) < lane) continue;
    if (taken.some(([ax, az, s]) => Math.hypot(wrap(x - ax), wrap(z - az)) < Math.max(s, space))) continue;
    if (space) taken.push([x, z, space]);
    out.push({ x, z, turn: rand() * Math.PI * 2, s: 0.75 + rand() * 0.6 });
  }
  // cleared after the sowing, so the rest of the garden stands where it always has (u-collapse's film was shot in it)
  return out.filter((p) => !keepClear(ORIGIN.x + p.x, p.z) && VENTS.every((v) => [[v.home.x, v.home.z], ...v.landings].every(([x, z], i) => Math.hypot(wrap(p.x + ORIGIN.x - x), wrap(p.z - z)) > (i ? 3 : 4.2))));
}

const cube = new BoxGeometry(1, 1, 1);
// a block w x h x d standing on y
const block = (color, w, h, d, x, y, z, k = 1) => part(cube, color, { p: [x, y + h / 2, z], s: [w, h, d], k });

function fungus([stem, cap, lip, lamp]) {
  const parts = [];
  const tree = (x, z, h, r) => {
    parts.push(block(stem, 0.5, h, 0.5, x, 0, z), block(stem, 0.8, 0.3, 0.8, x, 0, z));
    parts.push(block(lip, r * 2, 0.45, r * 2, x, h - 0.75, z), block(cap, r * 2 + 0.3, 0.55, r * 2 + 0.3, x, h - 0.3, z), block(cap, r * 1.5, 0.5, r * 1.5, x, h + 0.25, z), block(lip, r * 0.8, 0.35, r * 0.8, x, h + 0.75, z));
    [[-1, -0.55], [0.6, -1], [1, 0.35], [-0.3, 1]].forEach(([u, v], i) => parts.push(block(lamp, 0.4, 0.4, 0.4, x + u * r, h - 1.05 - (i % 2) * 0.3, z + v * r, 1.7)));
  };
  tree(0, 0, 3.0, 1.25);
  tree(1.75, 0.85, 1.9, 0.75);
  parts.push(block(cap, 0.55, 0.3, 0.55, -1.25, 0.4, 0.9), block(stem, 0.2, 0.4, 0.2, -1.25, 0, 0.9));
  return merge(parts);
}

function brazier(fire, heart) {
  return merge([
    block("#2b2236", 0.9, 0.25, 0.9, 0, 0, 0), block("#3d3150", 0.45, 1.15, 0.45, 0, 0.25, 0), block("#52446a", 0.95, 0.3, 0.95, 0, 1.4, 0),
    ...[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z]) => block("#2b2236", 0.16, 0.42, 0.16, x, 1.6, z)),
    block(fire, 0.5, 0.42, 0.5, 0, 1.68, 0, 1.3), block(heart, 0.3, 0.34, 0.3, 0.02, 2.05, 0, 1.5), block(heart, 0.14, 0.24, 0.14, -0.06, 2.4, 0.04, 1.6),
  ]);
}

function columns() {
  const parts = [];
  [[0, 0, 3.1], [0.85, 0.1, 2.1], [-0.8, 0.25, 2.4], [0.15, -0.85, 2.7], [0.05, 0.85, 1.7], [-0.9, -0.65, 2.0], [0.95, -0.75, 1.3], [0.9, 0.95, 0.8], [-0.75, 1.1, 1.0]].forEach(([x, z, h], i) => {
    parts.push(block(["#2c2338", "#382c47", "#443658"][i % 3], 0.82, h, 0.82, x, 0, z), block("#66547c", 0.86, 0.12, 0.86, x, h, z));
    if (i % 3 === 0) parts.push(block("#ff7a2a", 0.4, 0.05, 0.4, x, h + 0.12, z, 1.5));
  });
  return merge(parts);
}

const amber = () => merge([[0, 0, 0.95, 0.8], [0.6, 0.2, 0.55, 0.45], [-0.5, 0.3, 0.6, 0.55], [0.1, -0.5, 0.5, 0.95], [-0.15, 0.7, 0.35, 0.3]].flatMap(([x, z, w, h], i) => [
  block(i % 2 ? "#ffffff" : "#c9c9c9", w, h, w, x, 0, z), block("#ffffff", w * 0.5, 0.08, w * 0.5, x, h, z, 1.5)]));

function flames() {
  const blades = [];
  for (let i = 0; i < 6; i++) {
    const h = 0.8 + ((i * 0.37) % 1) * 1.2;
    const g = new PlaneGeometry(0.5, h, 1, 7).translate(0, h / 2, 0).toNonIndexed(), p = g.attributes.position;
    for (let v = 0; v < p.count; v++) p.setX(v, p.getX(v) * Math.sin(Math.PI * Math.min(1, 0.22 + 0.78 * (p.getY(v) / h))) + Math.sin(p.getY(v) * 3 + i) * 0.06);
    const blade = part(g, "#ffffff", { p: [Math.cos(i * 2.4) * 0.35, 0, Math.sin(i * 2.4) * 0.35], r: [0, (i - 2.5) * 0.4, (i - 2.5) * 0.09] });
    const c = blade.attributes.color, q = blade.attributes.position;
    for (let v = 0; v < c.count; v++) { const k = 0.95 * (1 - Math.min(1, q.getY(v) / 2.1)) ** 1.3; c.setXYZ(v, k, k, k); }
    blades.push(blade);
  }
  return merge(blades);
}

const rubble = () => merge([[0, 0, 1.5, 0.7], [1.0, 0.45, 0.9, 0.42], [-0.95, 0.3, 1.0, 0.55], [0.2, -0.3, 0.8, 1.2], [-0.3, 0.95, 0.6, 0.3]].flatMap(([x, z, w, h], i) => [
  block(["#7a1c2f", "#94283a", "#64152a"][i % 3], w, h, w, x, 0, z), block("#c04a48", w * 0.92, 0.07, w * 0.92, x, h, z)]));

// the ribs of something far larger than a seal
function ribs() {
  const parts = [], bone = "#ffe6c2", shade = "#e8b98c";
  for (let i = 0; i < 5; i++) {
    const r = [1.7, 2.3, 2.5, 2.2, 1.6][i], z = (i - 2) * 1.5;
    for (const side of [-1, 1]) for (let k = 0; k < 6; k++) {
      const a = 0.12 + k * 0.29, u = side * Math.cos(a) * r, y = Math.sin(a) * r * 1.35 - 0.2;
      parts.push(part(cube, k % 2 ? bone : shade, { p: [u, y, z], r: [0, 0, side * (a + 0.12)], s: [0.34 - k * 0.012, r * 0.42, 0.36] }));
    }
    parts.push(block(i % 2 ? bone : shade, 0.62, 0.55, 1.2, 0, r * 1.35 - 0.35, z), block(bone, 0.24, 0.42, 0.34, 0, r * 1.35 + 0.15, z));
  }
  return merge(parts);
}

const AMBER = ["#ffc25a", "#ff9a3d", "#ffd98a"];
const FIRE = ["#ff8a2a", "#ffb347", "#ff5a2a", "#48e6ff"];

function swaying() {
  const m = new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = T;
    shader.vertexShader = `uniform float uTime;\n${shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
  float ph = uTime * 5.5 + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5;
  transformed.x += (sin(ph - position.y * 4.0) * 0.09 + sin(ph * 2.3 - position.y * 7.0) * 0.04) * position.y;
  transformed.y *= 0.88 + 0.12 * sin(ph * 1.7 + position.x * 5.0);`)}`;
  };
  m.customProgramCacheKey = () => "below-flame";
  return m;
}

// a curtain of lava out of the dark overhead: bright ropes running down, gone before the top edge
const FALL = 13;
function falling() {
  const m = new MeshBasicMaterial({ transparent: true, side: DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = T;
    shader.vertexShader = `varying vec3 vAt;\n${shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vAt = vec3(position.x + position.z, position.y, instanceMatrix[3].x);")}`;
    shader.fragmentShader = `uniform float uTime;\nvarying vec3 vAt;\n${shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
  float run = vAt.y * 0.55 + uTime * 1.5;
  float rope = sin(vAt.x * 5.0 + sin(run) * 0.7) * 0.5 + sin(vAt.x * 11.0 - run * 1.3 + sin(run * 2.1)) * 0.3 + sin(run * 2.7 + vAt.x * 2.0) * 0.35;
  vec3 c = mix(vec3(0.75, 0.07, 0.01), vec3(1.15, 0.3, 0.025), smoothstep(-0.35, -0.25, rope));
  c = mix(c, vec3(1.5, 0.85, 0.2), smoothstep(0.42, 0.52, rope));
  diffuseColor = vec4(c, smoothstep(${FALL.toFixed(1)}, 5.0, vAt.y));`)}`;
  };
  m.customProgramCacheKey = () => "below-fall";
  return m;
}
const fall = () => merge([[0, 0, 2.4, 0.7], [1.45, 0.25, 0.7, 0.5], [-1.5, 0.15, 0.6, 0.45]].map(([x, z, w, d]) => part(new BoxGeometry(w, FALL, d, 1, 8, 1), "#ffffff", { p: [x, FALL / 2 - 0.6, z] })));

const spot = new Object3D();
const tint = new Color();

// the same garden on every visit, and the one the films were shot in
function plant() {
  rand = mulberry32(1116977593);
  taken = [];
  const make = (geo, material, items, colors, halo, turn = 0.35) => ({ geo, material, items, colors, halo, turn });
  const dry = (kinds) => (g) => !g.lava && g.shore > 0.8 && kinds.includes(g.kind);
  const { crimson, basalt, fungus: floor, soul } = ROCK;
  return [
    make(fall(), falling(), [{ x: -21, z: -7, turn: 0.4, s: 1 }, { x: 25, z: -14, turn: 5.6, s: 1.15 }, ...sow(16, 5, 12, (g) => g.lava && g.shore >= REACH - 0.1)], null, { y: 0.4, s: 4.2, c: "#ff7a22", a: 0.5 }, 0.12),
    make(ribs(), GEM, sow(9, 6, 16, dry([soul, crimson])), null, null, 0.7),
    make(fungus(["#5a2440", "#c21f34", "#7d1428", "#ffb84a"]), SOLID, sow(54, 4.5, 5, dry([crimson])), null, { y: 2.4, s: 2.2, c: "#ff8a3a", a: 0.28 }),
    make(fungus(["#3a2a4a", "#17a39a", "#0d5f66", "#ffd07a"]), SOLID, sow(48, 4.5, 4.5, dry([floor])), null, { y: 2.4, s: 2.2, c: "#3fe0cf", a: 0.26 }),
    make(columns(), SOLID, sow(70, 4.5, 4, dry([basalt, crimson, soul])), null, { y: 0.4, s: 1.6, c: "#ff6a2a", a: 0.2 }, 0.8),
    make(brazier("#ff8a2a", "#ffe08a"), LIT, sow(46, 3.6, 5, dry([crimson, basalt])), null, { y: 2, s: 2, c: "#ff9a3d", a: 0.5 }),
    make(brazier("#25c4e6", "#c4fbff"), LIT, sow(26, 3.6, 5, dry([soul, floor])), null, { y: 2, s: 2, c: "#39d5f0", a: 0.45 }),
    make(amber(), GEM, sow(90, 3, 3), AMBER, { y: 0.5, s: 1.5, c: AMBER, a: 0.36 }, 3),
    make(rubble(), SOLID, sow(150, 2.6, 2.2, dry([crimson])), null, null, 3),
    make(flames(), swaying(), sow(120, 2.4, 1.6, (g) => !g.lava && g.shore < 2.5), FIRE, { y: 0.6, s: 1.3, c: FIRE, a: 0.3 }, 3),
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
        spot.rotation.y = kind.turn > 1 ? Math.round(it.turn / (Math.PI / 2)) * (Math.PI / 2) + 0.2 * Math.sin(it.turn * 7) : kind.turn * Math.sin(it.turn);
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

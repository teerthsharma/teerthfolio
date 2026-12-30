"use client";

// THE WARP FLATS (NVIDIA/warp #2421): hexagonal salt tiles over turquoise brine that colour themselves, no two neighbours alike.
// The wave is lib/world/saltflat.js colouring(); it restarts from the tile the pup stands on. Tiles press down under the pup and ring.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, CircleGeometry, Color, CylinderGeometry, IcosahedronGeometry, MeshBasicMaterial, Object3D, OctahedronGeometry, RingGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { featuresForTier } from "../../../lib/quality/modes";
import { litTint } from "../../../lib/world/litTint";
import { CELLS, COLOURS, NEAR, SIDE, SITE, cellAt, colouring } from "../../../lib/world/saltflat";
import { live, useUi } from "../../../lib/world/store";
import { smoothstep } from "../life/util";
import { mat } from "../palette";

const R = SIDE * 0.91;
const SALT = new Color("#fbf6ee");
const PAINT = COLOURS.map((c) => new Color(c));
const RING_S = 0.34;
const HOLD = 4.2;
const DRAIN = 1.6;
const REST = 1.2;
const CENTRE = cellAt(SITE.x, SITE.z);

const seeded = (i, k) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const LIFT = CELLS.map((c, i) => c.y + 0.14 + seeded(i, 1) * 0.07);
const GLINTS = CELLS.flatMap((c, i) => (seeded(i, 2) < 0.55 ? [[c.x, c.y + 0.1, c.z + SIDE, seeded(i, 3) * 6.3]] : []));

const tileGeo = () => mergeGeometries([
  new CylinderGeometry(R * 0.86, R, 0.07, 6).translate(0, -0.035, 0),
  new CylinderGeometry(R, R, 0.2, 6, 1, true).translate(0, -0.17, 0),
]);
const rimGeo = () => new RingGeometry(R * 0.66, R * 0.84, 6, 1, Math.PI / 6).rotateX(-Math.PI / 2);
const glintGeo = () => mergeGeometries([
  new OctahedronGeometry(1, 0).scale(0.3, 0.02, 0.045),
  new OctahedronGeometry(1, 0).scale(0.045, 0.02, 0.3),
]);
// brine under every tile, so the flat's outline is the crystal's own; crumbs of dry salt along its shore
const brineGeo = () => new CircleGeometry(SIDE * 1.12, 6, Math.PI / 6).rotateX(-Math.PI / 2);
const SHORE = CELLS.flatMap((c, i) => (NEAR[i].length === 6 ? [] : [0, 1, 2].map((k) => {
  const a = Math.atan2(c.z - SITE.z, c.x - SITE.x) + (seeded(i, 5 + k) - 0.5) * 0.3;
  const d = Math.hypot(c.x - SITE.x, c.z - SITE.z) + SIDE * (1.15 + seeded(i, 8 + k) * 0.7);
  return [SITE.x + Math.cos(a) * d, c.y + 0.03, SITE.z + Math.sin(a) * d, 0.12 + seeded(i, 11 + k) * 0.3];
})));
const additive = () => new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false });

export default function SaltFlat() {
  const tier = useUi((s) => s.tier);
  const mirror = featuresForTier(tier).shaders;
  const geo = useMemo(() => ({ brine: brineGeo(), crumb: new IcosahedronGeometry(1, 0).scale(1, 0.42, 1), tile: tileGeo(), rim: rimGeo(), glint: glintGeo() }), []);
  const light = useMemo(() => additive(), []);
  // ground, not wall: the camera's cutaway must not open the flat in front of the pup
  const ground = useMemo(() => ({
    salt: litTint(mat("#ffffff", { roughness: mirror ? 0.42 : 0.92 }).clone(), { cut: false }),
    brine: litTint(mat("#3fb4cf", { roughness: mirror ? 0.1 : 0.7, metalness: 0.05 }).clone(), { cut: false }),
  }), [mirror]);
  const tiles = useRef(null);
  const rims = useRef(null);
  const glints = useRef(null);
  const brine = useRef(null);
  const crumbs = useRef(null);
  const st = useRef(null);
  if (!st.current) st.current = { wave: colouring(CENTRE), t: 0, now: 0, on: -1, at: { x: 0, z: 0, t: -10 }, o: new Object3D(), c: new Color(), g: new Color() };

  const draw = (dt) => {
    const a = st.current;
    const s = live.seal;
    const { colour, ring } = a.wave;
    const painted = a.wave.rings * RING_S + 0.6;
    a.now += dt;
    a.t += dt;
    const on = cellAt(s.x, s.z);
    if (on >= 0 && on !== a.on) Object.assign(a.at, { x: s.x, z: s.z, t: a.now });
    a.on = on;
    if (a.t > painted + HOLD + DRAIN + REST) {
      colouring(on >= 0 ? on : CENTRE, a.wave);
      a.t = 0;
    }
    const since = a.now - a.at.t;
    for (let i = 0; i < CELLS.length; i++) {
      const c = CELLS[i];
      const age = a.t - ring[i] * RING_S - seeded(i, 4) * 0.1;
      const gone = smoothstep(0, 0.9, a.t - painted - HOLD - (a.wave.rings - ring[i]) * 0.09);
      const k = smoothstep(0, 0.18, age) * (1 - gone);
      const pop = age > 0 && age < 0.55 ? Math.sin((age / 0.55) * Math.PI) : 0;
      let y = LIFT[i] + pop * 0.34;
      const under = Math.hypot(c.x - s.x, c.z - s.z);
      if (under < 1.7) y -= 0.11 * (1 - under / 1.7);
      const far = Math.hypot(c.x - a.at.x, c.z - a.at.z);
      const ripple = since - far * 0.1;
      const wave = ripple > 0 && ripple < 0.5 ? Math.sin((ripple / 0.5) * Math.PI * 2) / (1 + far * 0.35) : 0;
      y -= wave * 0.13;
      a.o.position.set(c.x, y, c.z);
      a.o.scale.setScalar(1 + pop * 0.04);
      a.o.updateMatrix();
      tiles.current.setMatrixAt(i, a.o.matrix);
      tiles.current.setColorAt(i, a.c.copy(SALT).lerp(PAINT[colour[i]], k));
      const hold = k * Math.max(0, Math.sin(a.t * 2.6 - ring[i] * 0.8)) * smoothstep(painted - 0.4, painted + 0.4, a.t);
      const lit = k * (Math.max(0, 1 - Math.abs(age - 0.2) * 2.2) + 0.22 + hold * 0.7) + Math.max(0, wave) * 0.7;
      a.o.position.y = y + 0.012;
      a.o.updateMatrix();
      rims.current.setMatrixAt(i, a.o.matrix);
      rims.current.setColorAt(i, a.g.copy(PAINT[colour[i]]).multiplyScalar(lit));
    }
    for (let i = 0; i < GLINTS.length; i++) {
      const [x, y, z, phase] = GLINTS[i];
      a.o.position.set(x, y, z);
      a.o.scale.setScalar(Math.max(0, Math.sin(a.now * 1.9 + phase)) ** 10);
      a.o.updateMatrix();
      glints.current.setMatrixAt(i, a.o.matrix);
    }
    for (const m of [tiles.current, rims.current, glints.current]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  };

  useLayoutEffect(() => {
    const o = st.current.o;
    CELLS.forEach((c, i) => {
      o.position.set(c.x, c.y + 0.035, c.z);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(1);
      o.updateMatrix();
      brine.current.setMatrixAt(i, o.matrix);
    });
    SHORE.forEach(([x, y, z, r], i) => {
      o.position.set(x, y, z);
      o.rotation.set(0, seeded(i, 20) * 6.3, 0);
      o.scale.setScalar(r);
      o.updateMatrix();
      crumbs.current.setMatrixAt(i, o.matrix);
    });
    o.rotation.set(0, 0, 0);
    for (const m of [brine.current, crumbs.current]) {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    }
    draw(0);
    for (const m of [tiles.current, rims.current, glints.current]) m.computeBoundingSphere();
  });
  useFrame((_, dt) => {
    if (Math.hypot(live.seal.x - SITE.x, live.seal.z - SITE.z) < 60) draw(Math.min(dt, 0.05));
  });

  return (
    <group>
      <instancedMesh ref={brine} args={[geo.brine, ground.brine, CELLS.length]} receiveShadow />
      <instancedMesh ref={crumbs} args={[geo.crumb, mat("#fbf6ee"), SHORE.length]} />
      <instancedMesh ref={tiles} args={[geo.tile, ground.salt, CELLS.length]} receiveShadow />
      <instancedMesh ref={rims} args={[geo.rim, light, CELLS.length]} />
      <instancedMesh ref={glints} args={[geo.glint, light, GLINTS.length]} />
    </group>
  );
}

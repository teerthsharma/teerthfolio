"use client";

// WARP #2421: floes on the moat that colour themselves (lib/world/moat-floes.js colouring()), restarting from the floe the pup is on.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, InstancedBufferAttribute, MeshBasicMaterial, MeshStandardMaterial, Object3D, OctahedronGeometry, RingGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { featuresForTier } from "../../../lib/quality/modes";
import { litTint } from "../../../lib/world/litTint";
import { CELLS, COLOURS, SIDE, SITE, cellAt, colouring } from "../../../lib/world/moat-floes";
import { PLACE_BY_ID, dockPoint } from "../../../lib/world/places";
import { MOAT, waterGap } from "../../../lib/world/river";
import { live, useUi } from "../../../lib/world/store";
import { WATER_Y } from "../../../lib/world/terrain";
import { smoothstep } from "../life/util";
import { mat } from "../palette";

const R = SIDE * 0.81;
const TOP = WATER_Y + 0.3;
const PALE = new Color("#e4f6ff");
const FROST = new Color("#f6fdff");
const PAINT = COLOURS.map((c) => new Color(c));
// lightened on screen values: the same step in linear light greys the orange over blue water
const GLOW = PAINT.map((c) => c.clone().convertLinearToSRGB().lerp(new Color(1, 1, 1), 0.35).convertSRGBToLinear());
const RING_S = 0.34;
const HOLD = 4.2;
const DRAIN = 1.6;
const REST = 1.2;
const HALO = CELLS.map((c) => (Math.hypot(c.x - MOAT.ring.x, c.z - MOAT.ring.z) > 14 ? 0.86 : 1));
const SIZE = CELLS.map((c) => (waterGap(c.x, c.z) > -1.6 ? 0.8 : 1));
const DOCK = dockPoint(PLACE_BY_ID["pr-warp-2421"]);
const fromDock = (c) => Math.hypot(c.x - DOCK.x, c.z - DOCK.z);
const SEED = CELLS.reduce((best, c, i) => (fromDock(c) < fromDock(CELLS[best]) ? i : best), 0);

const seeded = (i, k) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const GLINTS = CELLS.flatMap((_, i) => (seeded(i, 2) < 0.45 ? [[i, seeded(i, 3) * 6.3]] : []));

// vertex colours multiply the instance's: `pick(x, y, z)` returns a colour per vertex
function shade(geo, pick) {
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) pick(p.getX(i), p.getY(i), p.getZ(i)).toArray(col, i * 3);
  geo.setAttribute("color", new Float32BufferAttribute(col, 3));
  return geo;
}
const tint = new Color();
const ICE_TOP = new Color("#cfeafc");
const DEEP = new Color("#3f7fc0");
const flat = () => tint.setScalar(1);
// five rings of vertices, so the heart's fade can end part way out
const floeGeo = () => shade(new RingGeometry(0, R * 0.82, 6, 5, Math.PI / 6).rotateX(-Math.PI / 2), flat);
const frostGeo = () => mergeGeometries([
  shade(new CylinderGeometry(R * 0.82, R, 0.12, 6, 1, true).translate(0, -0.06, 0), flat),
  shade(new CylinderGeometry(R, R * 0.86, 0.46, 6, 1, true).translate(0, -0.35, 0), (x, y) => tint.copy(ICE_TOP).lerp(DEEP, smoothstep(-0.12, -0.5, y))),
]);
// the top is the floe's colour with a pale heart, as if lit from inside; an uncoloured floe stays plain ice
function lantern(ice) {
  const m = ice.clone();
  m.onBeforeCompile = function (shader) {
    MeshStandardMaterial.prototype.onBeforeCompile.call(this, shader);
    shader.vertexShader = shader.vertexShader.replace("#include <color_vertex>", `#include <color_vertex>
vColor.rgb = mix(mix(vec3(${PALE.toArray().map((v) => v.toFixed(3))}), vColor.rgb, 0.35), vColor.rgb, smoothstep(0.0, 0.6, length(position.xz) / ${(R * 0.82).toFixed(3)}));`);
  };
  return m;
}
const rimGeo = () => shade(new RingGeometry(R * 0.56, R * 0.72, 6, 1, Math.PI / 6).rotateX(-Math.PI / 2), flat);
// solid as far as the floe's edge, gone at 1.35 of it; `glow` is each floe's brightness
function haloGeo() {
  const g = new RingGeometry(R * 0.86, R * 1.35, 6, 7, Math.PI / 6).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  const col = Array.from({ length: p.count }, (_, i) => [1, 1, 1, Math.min(1, (R * 1.35 - Math.hypot(p.getX(i), p.getZ(i))) / (R * 0.35))]);
  g.setAttribute("color", new Float32BufferAttribute(col.flat(), 4));
  g.setAttribute("glow", new InstancedBufferAttribute(new Float32Array(CELLS.length), 1));
  return g;
}
const glintGeo = () => shade(mergeGeometries([
  new OctahedronGeometry(1, 0).scale(0.3, 0.02, 0.045),
  new OctahedronGeometry(1, 0).scale(0.045, 0.02, 0.3),
]), flat);

function nightGeo() {
  const { x: KX, z: KZ } = MOAT.ring;
  const radii = [[8.6, 0], [9.8, 1], [12, 1], [13.6, 1], [15, 0]];
  const turns = [[122, 0], [136, 1], [142, 1], [156, 1], [170, 1], [184, 1], [194, 0.8], [204, 0.3], [212, 0]];
  const pos = [], col = [], index = [];
  turns.forEach(([deg, a]) => radii.forEach(([r, b]) => {
    const t = (deg * Math.PI) / 180;
    pos.push(KX + Math.cos(t) * r, WATER_Y + 0.008, KZ + Math.sin(t) * r);
    col.push(1, 1, 1, a * b);
  }));
  for (let i = 0; i < turns.length - 1; i++) {
    for (let j = 0; j < radii.length - 1; j++) {
      const k = i * radii.length + j, n = k + radii.length;
      index.push(k, n, k + 1, n, n + 1, k + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 4));
  g.setIndex(index);
  return g;
}

const additive = () => new MeshBasicMaterial({ vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
// opacity under 0.75: the light bake leaves see-through things out
function water() {
  const m = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.74, depthWrite: false, toneMapped: false });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\nvColor.a *= glow;").replace("#include <common>", "#include <common>\nattribute float glow;");
  };
  return m;
}
const dark = () => new MeshBasicMaterial({ color: "#123a7a", vertexColors: true, transparent: true, opacity: 0.74, depthWrite: false });

export default function MoatFloes() {
  const tier = useUi((s) => s.tier);
  const mirror = featuresForTier(tier).shaders;
  const geo = useMemo(() => ({ night: nightGeo(), halo: haloGeo(), floe: floeGeo(), frost: frostGeo(), rim: rimGeo(), glint: glintGeo() }), []);
  const paint = useMemo(() => ({ light: additive(), solid: new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), water: water(), night: dark() }), []);
  // ground, not wall: the camera's cutaway must not open the floes in front of the pup
  const ice = useMemo(() => litTint(mat("#ffffff", { vertexColors: true, roughness: mirror ? 0.36 : 0.85 }).clone(), { cut: false }), [mirror]);
  const top = useMemo(() => lantern(ice), [ice]);
  const floes = useRef(null);
  const frosts = useRef(null);
  const rims = useRef(null);
  const halos = useRef(null);
  const glints = useRef(null);
  const st = useRef(null);
  if (!st.current) st.current = { wave: colouring(SEED), t: 0, now: 0, on: -1, at: { x: 0, z: 0, t: -10 }, o: new Object3D(), c: new Color(), g: new Color(), x: new Float32Array(CELLS.length), y: new Float32Array(CELLS.length), z: new Float32Array(CELLS.length) };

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
      colouring(on >= 0 ? on : SEED, a.wave);
      a.t = 0;
    }
    const since = a.now - a.at.t;
    for (let i = 0; i < CELLS.length; i++) {
      const c = CELLS[i];
      const phase = seeded(i, 1) * 6.3;
      const age = a.t - ring[i] * RING_S - seeded(i, 4) * 0.1;
      const gone = smoothstep(0, 0.9, a.t - painted - HOLD - (a.wave.rings - ring[i]) * 0.09);
      const k = smoothstep(0, 0.18, age) * (1 - gone);
      const pop = age > 0 && age < 0.55 ? Math.sin((age / 0.55) * Math.PI) : 0;
      let y = TOP + Math.sin(a.now * 1.2 + phase) * 0.05 + seeded(i, 5) * 0.08 + pop * 0.3;
      const under = Math.hypot(c.x - s.x, c.z - s.z);
      const press = Math.max(0, 1 - under / (1.7 + 0.7 * smoothstep(-0.5, 0.5, c.z - s.z)));
      const ux = under > 0 ? ((c.x - s.x) / under) * press : 0;
      const uz = under > 0 ? ((c.z - s.z) / under) * press : 0;
      y -= 0.6 * press;
      const far = Math.hypot(c.x - a.at.x, c.z - a.at.z);
      const ripple = since - far * 0.1;
      const wave = ripple > 0 && ripple < 0.5 ? Math.sin((ripple / 0.5) * Math.PI * 2) / (1 + far * 0.35) : 0;
      y -= wave * 0.12;
      a.x[i] = c.x + ux * 0.9;
      a.y[i] = y;
      a.z[i] = c.z + uz * 0.9;
      a.o.position.set(a.x[i], y, a.z[i]);
      a.o.rotation.set(Math.sin(a.now * 0.8 + phase) * 0.035 + uz * 0.15, 0, Math.cos(a.now * 0.7 + phase) * 0.035 - ux * 0.15);
      a.o.scale.setScalar((0.9 + seeded(i, 6) * 0.18 + pop * 0.04) * SIZE[i] * (1 - 0.4 * press));
      a.o.updateMatrix();
      floes.current.setMatrixAt(i, a.o.matrix);
      floes.current.setColorAt(i, a.c.copy(PALE).lerp(PAINT[colour[i]], k * 0.9));
      frosts.current.setMatrixAt(i, a.o.matrix);
      frosts.current.setColorAt(i, FROST);
      const hold = k * Math.max(0, Math.sin(a.t * 2.6 - ring[i] * 0.8)) * smoothstep(painted - 0.4, painted + 0.4, a.t);
      const lit = k * (Math.max(0, 1 - Math.abs(age - 0.2) * 2.2) + 0.2 + hold * 0.6) + Math.max(0, wave) * 0.7;
      const size = a.o.scale.x;
      a.o.position.y = y + 0.012;
      a.o.scale.setScalar(size * k * (1 - smoothstep(0.35, 0.6, press)));
      a.o.updateMatrix();
      rims.current.setMatrixAt(i, a.o.matrix);
      rims.current.setColorAt(i, a.g.copy(PAINT[colour[i]]).multiplyScalar(0.85 + lit * 0.5));
      a.o.scale.setScalar(size);
      a.o.position.y = WATER_Y + 0.03;
      a.o.rotation.set(0, 0, 0);
      a.o.scale.multiplyScalar(HALO[i]);
      a.o.updateMatrix();
      halos.current.setMatrixAt(i, a.o.matrix);
      halos.current.setColorAt(i, GLOW[colour[i]]);
      geo.halo.attributes.glow.array[i] = k + lit * 0.25;
    }
    geo.halo.attributes.glow.needsUpdate = true;
    GLINTS.forEach(([i, phase], n) => {
      a.o.position.set(a.x[i] + R * 0.3, a.y[i] + 0.06, a.z[i] + R * 0.3);
      a.o.scale.setScalar(Math.max(0, Math.sin(a.now * 1.9 + phase)) ** 10 * 0.8);
      a.o.updateMatrix();
      glints.current.setMatrixAt(n, a.o.matrix);
    });
    for (const m of [floes.current, frosts.current, rims.current, halos.current, glints.current]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  };

  useLayoutEffect(() => {
    draw(0);
    for (const m of [floes.current, frosts.current, rims.current, halos.current, glints.current]) m.computeBoundingSphere();
  });
  useFrame((_, dt) => {
    if (Math.hypot(live.seal.x - SITE.x, live.seal.z - SITE.z) < 60) draw(Math.min(dt, 0.05));
  });

  return (
    <group name="moat-floes">
      <mesh geometry={geo.night} material={paint.night} renderOrder={-1} />
      <instancedMesh ref={halos} args={[geo.halo, paint.water, CELLS.length]} />
      <instancedMesh ref={floes} args={[geo.floe, top, CELLS.length]} receiveShadow />
      <instancedMesh ref={frosts} args={[geo.frost, ice, CELLS.length]} castShadow receiveShadow />
      <instancedMesh ref={rims} args={[geo.rim, paint.solid, CELLS.length]} />
      <instancedMesh ref={glints} args={[geo.glint, paint.light, GLINTS.length]} />
    </group>
  );
}

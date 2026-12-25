"use client";

// The island's fresh water: the river, the lake behind the ice dam and the
// NVIDIA moat, one sheet sitting in the terrain's basins (sea/build.js), with
// a crisp foam line lapping at every bank, and the current drawn as white
// streaks that ride lib/world/river.js's flow field: quick and tight in the
// channel and the spill, lazy in the lake, round and round the moat, and
// tumbling down the rapids where the river meets the sea.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry } from "three";
import { riverAt } from "../../../lib/world/river";
import { TINT, patch } from "../../../lib/world/shading";
import { live } from "../../../lib/world/store";
import { coastRadius } from "../../../lib/world/terrain";
import { mat, SURFACE } from "../palette";
import { buildLoopRibbon, buildWaterSurface, streakSpawn, surfaceY } from "./build";

const STREAKS = 130;
const DRIFT = 2.3; // streaks travel a touch faster than a rider (motion.js MOTION.ride 2.1): at 0.8 the riding seal overtook the water 2.5 times over and the river read as slow

function waterMaterial(time) {
  const m = new MeshStandardMaterial({ vertexColors: true, ...SURFACE.water });
  m.defines.WHOLE = ""; // no cutaway
  m.userData.essential = true; // boot.js
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, TINT, { uTime: time });
    shader.vertexShader = patch(shader.vertexShader, [
      ["#include <common>", "#include <common>\nattribute float aDepth;\nvarying float vDepth;\nvarying vec2 vXZ;"],
      ["#include <begin_vertex>", "#include <begin_vertex>\nvDepth = aDepth;\nvXZ = position.xz;"],
    ]);
    // Two foam lines, crisp: the white lip where the water meets the bank,
    // lapping in and out, and a thinner line just offshore that breathes.
    shader.fragmentShader = patch(shader.fragmentShader, [
      ["#include <common>", "#include <common>\nuniform float uTime;\nvarying float vDepth;\nvarying vec2 vXZ;"],
      ["#include <color_fragment>", `#include <color_fragment>
        float wob = sin(uTime * 1.5 + vXZ.x * 0.63 + vXZ.y * 0.81) * 0.5 + sin(uTime * 0.9 - vXZ.x * 1.37 + vXZ.y * 0.52) * 0.5;
        float lip = 0.21 + 0.05 * wob;
        float aa = fwidth(vDepth) * 1.1 + 1e-4;
        float foam = 1.0 - smoothstep(lip - aa, lip + aa, vDepth);
        float ring = 0.34 + 0.07 * sin(uTime * 1.1 + vXZ.x * 0.21 - vXZ.y * 0.17);
        foam = max(foam, 0.75 * (1.0 - smoothstep(0.022 - aa, 0.022 + aa, abs(vDepth - ring))));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 1.0), foam);`],
    ]);
  };
  return m;
}

export default function River() {
  const geometry = useMemo(buildWaterSurface, []);
  const time = useMemo(() => ({ value: 0 }), []);
  const material = useMemo(() => waterMaterial(time), [time]);

  // THE ANOMALY: the loop-the-loop, always on, by the spill (build.js's LOOP)
  const loop = useMemo(() => buildLoopRibbon(), []);
  const glint = useRef(0);
  const loopMat = useMemo(() => mat("#ffffff", { vertexColors: true }), []);

  // the streaks: flat dashes riding the flow, each growing in and shrinking
  // out over its short life
  const streakGeo = useMemo(() => new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), []);
  const streakMat = useMemo(() => new MeshBasicMaterial({ color: "#effcff" }), []);
  const state = useMemo(() => {
    const s = { x: new Float32Array(STREAKS), z: new Float32Array(STREAKS), age: new Float32Array(STREAKS), life: new Float32Array(STREAKS), len: new Float32Array(STREAKS) };
    const p = {};
    for (let i = 0; i < STREAKS; i++) {
      streakSpawn(p);
      s.x[i] = p.x;
      s.z[i] = p.z;
      s.life[i] = 1.6 + Math.random() * 2.2;
      s.age[i] = Math.random() * s.life[i];
      s.len[i] = 1.2 + Math.random() * 1.6;
    }
    return s;
  }, []);
  const streaks = useRef();
  const dummy = useMemo(() => new Object3D(), []);
  const here = useMemo(() => ({}), []);
  const spawnAt = useMemo(() => ({}), []);

  useFrame(({ clock }, delta) => {
    time.value = clock.elapsedTime;
    // the loop's hidden cue: the ribbon glints brighter, and pulses, with each clean loop in a row
    const seal = live.seal;
    glint.current += (seal.loopStreak - glint.current) * Math.min(1, delta * 3);
    loopMat.color.setScalar(1 + glint.current * (0.35 + 0.15 * Math.sin(clock.elapsedTime * 6)));
    const mesh = streaks.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    for (let i = 0; i < STREAKS; i++) {
      riverAt(state.x[i], state.z[i], here);
      state.age[i] += dt;
      const r = Math.hypot(state.x[i], state.z[i]);
      if (state.age[i] > state.life[i] || here.depth < 0.08 || r > coastRadius(Math.atan2(state.z[i], state.x[i])) + 0.5) {
        streakSpawn(spawnAt);
        state.x[i] = spawnAt.x;
        state.z[i] = spawnAt.z;
        state.age[i] = 0;
        state.life[i] = 1.6 + Math.random() * 2.2;
        riverAt(state.x[i], state.z[i], here);
      }
      state.x[i] += here.flowX * DRIFT * dt;
      state.z[i] += here.flowZ * DRIFT * dt;
      const speed = Math.hypot(here.flowX, here.flowZ);
      const grow = Math.sin((state.age[i] / state.life[i]) * Math.PI);
      // longer where the water is quick, a short fleck where it idles
      const len = state.len[i] * (0.45 + Math.min(1, speed / 10)) * grow;
      dummy.position.set(state.x[i], surfaceY(state.x[i], state.z[i]) + 0.018, state.z[i]);
      dummy.rotation.set(0, Math.atan2(-here.flowZ, here.flowX), 0);
      dummy.scale.set(Math.max(0.001, len), 1, 0.2 * (0.4 + 0.6 * grow));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <mesh geometry={geometry} material={material} receiveShadow />
      <mesh geometry={loop.geometry} material={loopMat} />
      <instancedMesh ref={streaks} args={[streakGeo, streakMat, STREAKS]} frustumCulled={false} />
    </>
  );
}

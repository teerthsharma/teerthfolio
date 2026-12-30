"use client";

// SIGMOID'S ANOMALY: near the observatory the snow ahead of the pup already holds the dents it is about to make.
// The line is its velocity and turn rate rolled forward, so it bends the way the pup is bending.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CircleGeometry, Color, Float32BufferAttribute, MeshBasicMaterial, Object3D, RingGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { live } from "../../../../lib/world/store";
import { heightAt } from "../../../../lib/world/terrain";
import { damp, smoothstep, wrapAngle } from "../util";

const N = 12;
const GAP = 0.72;
const dummy = new Object3D();

function paint(g, hex) {
  const c = new Color(hex);
  const n = g.attributes.position.count;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new Float32BufferAttribute(out, 3));
  return g;
}

const dent = () => mergeGeometries([
  paint(new CircleGeometry(0.78, 14), "#d9ab69"),
  paint(new CircleGeometry(0.5, 12).translate(0, 0.12, 0.001), "#c08d4f"),
  paint(new RingGeometry(0.78, 1, 14, 1, Math.PI * 1.1, Math.PI * 0.8), "#fff0cc"),
]).rotateX(-Math.PI / 2).scale(0.8, 1, 1.15);

export default function FootAhead({ place }) {
  const mesh = useRef(null);
  const geo = useMemo(dent, []);
  const material = useMemo(() => new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false }), []);
  const st = useRef({ way: null, turn: 0, strength: 0, clock: 0 });
  useFrame((_, dt) => {
    const a = st.current;
    const s = live.seal;
    const near = Math.hypot(s.x - place.x, s.z - place.z);
    const k = smoothstep(19, 8, near);
    const speed = Math.hypot(s.vx, s.vz);
    a.strength += ((speed > 0.6 ? k : 0) - a.strength) * damp(speed > 0.6 ? 7 : 1.6, dt);
    if (a.strength < 0.01) {
      mesh.current.visible = false;
      a.way = null;
      return;
    }
    mesh.current.visible = true;
    a.clock += Math.min(dt, 0.05);
    if (speed > 0.6) {
      const way = Math.atan2(s.vx, s.vz);
      if (a.way !== null && dt > 0) a.turn += (Math.max(-1.4, Math.min(1.4, wrapAngle(way - a.way) / dt)) - a.turn) * damp(5, dt);
      a.way = way;
    }
    let x = s.x;
    let z = s.z;
    let way = a.way ?? s.heading;
    const bend = (a.turn * GAP) / Math.max(speed, 3);
    for (let i = -1; i < N; i++) {
      const step = i < 0 ? 1 : GAP;
      way += bend;
      x += Math.sin(way) * step;
      z += Math.cos(way) * step;
      if (i < 0) continue;
      const side = i % 2 ? 0.26 : -0.26;
      const px = x + Math.cos(way) * side;
      const pz = z - Math.sin(way) * side;
      const beat = 1 + 0.18 * Math.max(0, Math.sin(a.clock * 7 - i * 0.8));
      dummy.position.set(px - place.x, heightAt(px, pz) + 0.05, pz - place.z);
      dummy.rotation.set(0, way, 0);
      dummy.scale.setScalar(0.34 * (1 - (i / N) * 0.6) * beat * Math.min(1, Math.max(0, a.strength * N - i * 0.6)));
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geo, material, N]} frustumCulled={false} visible={false} />;
}

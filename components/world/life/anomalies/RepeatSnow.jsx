"use client";

// ASMODEUS'S ANOMALY: snow round the pavilion that falls, stops dead in the air, and falls again exactly the same way.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { BoxGeometry, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { live } from "../../../../lib/world/store";
import { mat } from "../../palette";
import { mulberry32 } from "../spawn";
import { smoothstep } from "../util";

const N = 56;
const FALL = 1.7;
const STILL = 1.1;
const dummy = new Object3D();

const flake = () => mergeGeometries([0, 1, 2].map((i) => new BoxGeometry(2, 0.3, 0.14).rotateZ((i * Math.PI) / 3))).rotateX(-0.47);

export default function RepeatSnow({ place }) {
  const mesh = useRef(null);
  const geo = useMemo(flake, []);
  const seeds = useMemo(() => {
    const rand = mulberry32(20261230);
    return Array.from({ length: N }, () => {
      const a = rand() * Math.PI * 2;
      const r = 5.2 + rand() * 3.4;
      return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: 1.5 + rand() * 2.6, drop: 1 + rand() * 1.1, sway: rand() * 6.3, spin: rand() * 6.3, size: 0.085 + rand() * 0.085 };
    });
  }, []);
  const clock = useRef(0);
  useFrame((_, dt) => {
    const near = Math.hypot(live.seal.x - place.x, live.seal.z - place.z);
    if (near > 60) return;
    clock.current = (clock.current + Math.min(dt, 0.05)) % (FALL + STILL);
    const k = smoothstep(20, 7, near);
    const u = Math.min(1, clock.current / FALL);
    const shown = Math.round(N * (0.3 + 0.7 * k));
    const pop = smoothstep(0, 0.14, clock.current) * (1 - smoothstep(FALL + STILL - 0.1, FALL + STILL, clock.current));
    for (let i = 0; i < N; i++) {
      const s = seeds[i];
      dummy.position.set(s.x + Math.sin(u * 5 + s.sway) * 0.35, Math.max(0.12, s.y - u * s.drop), s.z);
      dummy.rotation.set(0, 0, s.spin + u * 3);
      dummy.scale.setScalar(i < shown ? s.size * (0.6 + 0.6 * k) * pop : 0);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geo, mat("#62b4f0", { emissive: "#2a74d0", emissiveIntensity: 0.4 }), N]} frustumCulled={false} />;
}

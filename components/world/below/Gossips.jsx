"use client";

// The two who speak at every place (lib/world/banter.js), turned to each other: small seals in the Underside, penguins on
// the island. The speaker hops once; under reduced motion all of them hold still.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MeshStandardMaterial, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { gossipAt, quirk, spotsFor } from "../../../lib/world/banter";
import { BELOW_PLACES } from "../../../lib/world/below";
import { packVisible } from "../../../lib/world/cull";
import { plinthLift } from "../../../lib/world/plinth";
import { live } from "../../../lib/world/store";
import { heightAt } from "../../../lib/world/terrain";
import { buildBody, buildFlipper, buildFoot } from "../Penguins";
import { SOFT, tiny } from "./kit";

const dummy = new Object3D();
dummy.rotation.order = "ZYX"; // the lean comes last, across the picture
const ISLAND = spotsFor({ below: false, caught: [], speed: 0 }).map((s) => s.at);

function penguin() {
  const limbs = [-1, 1].flatMap((side) => [buildFlipper().toNonIndexed().translate(0.32 * side, 0.62, 0), buildFoot().toNonIndexed().translate(0.12 * side, 0.03, 0.08)]);
  return mergeGeometries([buildBody(), ...limbs], false);
}

function Pairs({ places, make, material, scale, jump, idle = 0, ground, ...mesh }) {
  const ref = useRef();
  const geometry = useMemo(make, [make]);
  const stands = useMemo(() => places.flatMap((p) => [0, 1].map((side) => {
    const { x, z } = gossipAt(p, side);
    return { id: p.id, side, x, z, y: ground ? ground(x, z) : 0, size: scale * (1 + 0.22 * quirk(p.id, 11 + 6 * side)), yaw: (side ? -0.6 : 0.6) + 0.5 * (quirk(p.id, 5 + 8 * side) - 0.5) };
  })), [places, ground, scale]);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useEffect(() => packVisible(ref.current), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, said = live.banter, u = (t - said.at) / 0.4;
    stands.forEach(({ id, side, x, y, z, size, yaw }, i) => {
      const speaks = said.spot === id && said.side === side && said.voice !== "pup";
      const lift = still ? 0 : speaks && u < 1 ? Math.sin(Math.PI * u) * jump : Math.abs(Math.sin(t * 1.3 + i)) * idle;
      dummy.position.set(x, y + lift, z);
      // turned to each other, faces to the lens; who listens leans in while the line is up
      const listens = said.spot === id && !speaks && !still ? Math.min(1, (t - said.at) * 5, Math.max(0, said.at + said.up - t) * 5) : 0;
      dummy.rotation.set(0, yaw, (side ? 0.12 : -0.12) * Math.max(0, listens));
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geometry, material, stands.length]} frustumCulled={false} raycast={() => null} {...mesh} />;
}

const stand = (x, z) => heightAt(x, z) + plinthLift(x, z);
let coat;

export function IslandGossips() {
  coat ??= new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }); // as the flock's
  return <Pairs places={ISLAND} make={penguin} material={coat} scale={1.15} jump={0.25} idle={0.03} ground={stand} castShadow receiveShadow />;
}

export default function Gossips() {
  return <Pairs places={BELOW_PLACES} make={tiny} material={SOFT} scale={1.5} jump={0.35} idle={0.04} />;
}

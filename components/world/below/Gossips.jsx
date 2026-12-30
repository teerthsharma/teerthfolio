"use client";

// The two who speak at every place (lib/world/banter.js), turned to each other: small seals in the Underside, penguins on
// the island. The speaker hops once; under reduced motion all of them hold still.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MeshStandardMaterial, Object3D } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { gossipAt, spotsFor } from "../../../lib/world/banter";
import { BELOW_PLACES } from "../../../lib/world/below";
import { packVisible } from "../../../lib/world/cull";
import { plinthLift } from "../../../lib/world/plinth";
import { live } from "../../../lib/world/store";
import { heightAt } from "../../../lib/world/terrain";
import { buildBody, buildFlipper, buildFoot } from "../Penguins";
import { SOFT, tiny } from "./kit";

const dummy = new Object3D();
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
    return { id: p.id, side, x, z, y: ground ? ground(x, z) : 0 };
  })), [places, ground]);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  useEffect(() => packVisible(ref.current), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, said = live.banter, u = (t - said.at) / 0.4;
    stands.forEach(({ id, side, x, y, z }, i) => {
      const speaks = said.spot === id && said.side === side && said.voice !== "pup";
      const lift = still ? 0 : speaks && u < 1 ? Math.sin(Math.PI * u) * jump : Math.abs(Math.sin(t * 1.3 + i)) * idle;
      dummy.position.set(x, y + lift, z);
      dummy.rotation.set(0, side ? -0.6 : 0.6, 0); // turned to each other, faces to the lens
      dummy.scale.setScalar(scale);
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
  return <Pairs places={ISLAND} make={penguin} material={coat} scale={1.15} jump={0.25} ground={stand} castShadow receiveShadow />;
}

export default function Gossips() {
  return <Pairs places={BELOW_PLACES} make={tiny} material={SOFT} scale={1.5} jump={0.35} idle={0.04} />;
}

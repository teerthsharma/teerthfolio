"use client";

// The small seals of each place in the Underside, two to a place: they are who speaks down here (lib/world/banter.js).

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Object3D } from "three";
import { gossipAt } from "../../../lib/world/banter";
import { BELOW_PLACES } from "../../../lib/world/below";
import { live } from "../../../lib/world/store";
import { SOFT, tiny } from "./kit";

const dummy = new Object3D();

export default function Gossips() {
  const ref = useRef();
  const geometry = useMemo(() => tiny(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime, said = live.banter, u = (t - said.at) / 0.4;
    BELOW_PLACES.forEach((p, i) => {
      for (let side = 0; side < 2; side++) {
        const { x, z } = gossipAt(p, side), speaks = said.spot === p.id && said.side === side && said.voice !== "pup";
        dummy.position.set(x, speaks && u < 1 ? Math.sin(Math.PI * u) * 0.35 : Math.abs(Math.sin(t * 1.3 + i * 2 + side)) * 0.04, z);
        dummy.rotation.set(0, side ? -0.6 : 0.6, 0); // turned to each other, faces to the lens
        dummy.scale.setScalar(1.5);
        dummy.updateMatrix();
        ref.current.setMatrixAt(i * 2 + side, dummy.matrix);
      }
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geometry, SOFT, BELOW_PLACES.length * 2]} frustumCulled={false} raycast={() => null} />;
}

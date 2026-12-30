"use client";

// The Underside's mount (components/world/below/): mounted when the seal first comes near the red cloud, or at once on an address
// that starts down there, then built and compiled out of sight, so the iris opens on a finished world. Labels and clicks included.
// Its code ships with the world's: a chunk of its own that failed to arrive took the whole page down, and is never fetched again.

import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import { BELOW_PLACES } from "../../lib/world/below";
import { HIDEOUT } from "../../lib/world/hideout";
import { getUi, live, useUi } from "../../lib/world/store";
import { doorOpen } from "../../lib/world/story";
import { walkTo } from "../../lib/world/travel";
import PlaceLabel from "./PlaceLabel";
import { goTo } from "./goto";
import Underside from "./below/Underside";

function Place({ place }) {
  const ref = useRef(null);
  useFrame(() => ref.current.position.set(place.x, 0, place.z));
  return (
    <group ref={ref} onClick={goTo(place)}>
      <mesh visible={false} position={[0, 3, 0]}>
        <cylinderGeometry args={[place.radius, place.radius, 6, 12]} />
      </mesh>
      <PlaceLabel place={place} y={place.id === "u-collapse" ? 0.2 : undefined} />
    </group>
  );
}

function Built({ group }) {
  const { gl, camera, scene } = useThree();
  useEffect(() => {
    let on = true;
    const done = () => on && (live.belowReady = true);
    gl.compileAsync(group.current, camera, scene).then(done, done);
    const late = setTimeout(done, 15000); // three's promise never settles when a material is disposed while it compiles
    return () => { on = false; clearTimeout(late); };
  }, [gl, camera, scene, group]);
  return null;
}

export default function Below() {
  const below = useUi((s) => s.below);
  const [want, setWant] = useState(below);
  const group = useRef(null);
  const floor = useRef(null);
  useFrame(() => {
    if (!want && (getUi().below || (doorOpen() && Math.hypot(live.seal.x - HIDEOUT.hall.x, live.seal.z - HIDEOUT.hall.z) < 30))) setWant(true);
    if (floor.current) floor.current.position.set(live.seal.x, 0, live.seal.z);
  });
  const walk = (e) => {
    if (e.delta <= 8) walkTo(live, e.point);
  };
  return (
    <group ref={group} visible={below}>
      {want && (
        <Suspense fallback={null}>
          <Underside />
          <Built group={group} />
        </Suspense>
      )}
      {below && BELOW_PLACES.map((p) => <Place key={p.id} place={p} />)}
      {below && (
        <mesh ref={floor} visible={false} rotation={[-Math.PI / 2, 0, 0]} onClick={walk}>
          <planeGeometry args={[120, 120]} />
        </mesh>
      )}
    </group>
  );
}

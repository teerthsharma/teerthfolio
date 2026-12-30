"use client";

// The Underside: the other side of the ice. This file only composes; the crossing, camera, labels and walls are outside.

import { useFrame } from "@react-three/fiber";
import { live } from "../../../lib/world/store";
import Air from "./Air";
import Alcyone from "./Alcyone";
import Baikal from "./Baikal";
import Collapse from "./Collapse";
import Floor from "./Floor";
import Gossips from "./Gossips";
import Hell from "./Hell";
import Lab from "./Lab";
import Latent from "./Latent";
import Leopard from "./Leopard";
import Maze from "./Maze";
import SameWorld from "./SameWorld";
import Scatter from "./Scatter";
import Weddell from "./Weddell";
import Whales from "./Whales";
import { SEAL, T } from "./kit";

export default function Underside() {
  useFrame(({ clock }) => {
    T.value = clock.elapsedTime;
    SEAL.value.set(live.seal.x, live.seal.z);
  }, -1);
  return (
    <group>
      <Floor />
      <Whales />
      <Scatter />
      <Lab />
      <SameWorld />
      <Alcyone />
      <Baikal />
      <Weddell />
      <Leopard />
      <Collapse />
      <Latent />
      <Maze />
      <Gossips />
      <Hell />
      <Air />
    </group>
  );
}

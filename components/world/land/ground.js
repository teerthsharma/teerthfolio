"use client";

// The ground's geometry, built in a worker while the main thread mounts the world and the driver links its programs.
import { use, useEffect } from "react";
import { BufferAttribute, BufferGeometry } from "three";
import { groundData } from "./ground-start";

function unpack({ index, attributes }) {
  const g = new BufferGeometry();
  for (const [k, a] of Object.entries(attributes)) g.setAttribute(k, new BufferAttribute(...a));
  if (index) g.setIndex(new BufferAttribute(...index));
  g.computeBoundingSphere();
  return g;
}

const BUILD = {
  terrain: () => import("./parts/terrain-build").then((m) => m.buildTerrain()),
  stone: () => import("./parts/mujorush-build").then((m) => m.buildStone()),
};
const each = (v) => (Array.isArray(v) ? v.map(unpack) : v.attributes ? unpack(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, each(x)])));

const pending = new Set(["terrain", "stone"]);
const got = {};
// No worker (blocked, or it threw): the main thread builds it, as slow as before but never missing.
const get = (name) => (got[name] ??= groundData(name).then(each, BUILD[name]));

export const groundPending = () => pending.size > 0;
export function useGround(name) {
  const g = use(get(name));
  useEffect(() => { pending.delete(name); }, [name]); // on screen, not only built: the boot compiles what it finds in the scene
  return g;
}

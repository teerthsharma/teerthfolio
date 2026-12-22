/* global console, performance */
// node lib/world/occluders.check.mjs: castWorld() returns the hits three's brute-force cast returns, and is faster.
import assert from "node:assert/strict";
import { BoxGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, Raycaster, Scene, SphereGeometry, TorusKnotGeometry, Vector3 } from "three";
import { castWorld, tickOccluders } from "./occluders.js";

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const at = (s) => (rnd() - 0.5) * s;
const mat = new MeshBasicMaterial();
const scene = new Scene();
for (let i = 0; i < 120; i++) {
  const m = new Mesh([new SphereGeometry(2, 24, 16), new BoxGeometry(3, 5, 2), new TorusKnotGeometry(2, 0.5, 80, 10)][i % 3], mat);
  const g = new Group();
  g.position.set(at(50), at(20), at(50)); m.rotation.set(at(6), at(6), 0); m.scale.set(1 + rnd(), 1, 1 + rnd());
  g.add(m); scene.add(g);
}
const inst = new InstancedMesh(new SphereGeometry(1, 16, 12), mat, 2000), M = new Matrix4();
for (let i = 0; i < 2000; i++) inst.setMatrixAt(i, M.makeTranslation(at(50), at(20), at(50)));
scene.add(inst);
scene.updateMatrixWorld(true);
tickOccluders(scene);

const rays = Array.from({ length: 300 }, () => {
  const r = new Raycaster(new Vector3(at(50), at(30), at(50)), new Vector3(at(1), at(0.4), at(1)).normalize());
  r.near = 0.2; r.far = 10 + rnd() * 90;
  return r;
});
const key = (h) => `${h.object.id}:${h.instanceId ?? ""}:${h.distance.toFixed(3)}`;
const run = (f) => { const t = performance.now(); const out = rays.map(f); return [out, performance.now() - t]; };
run((r) => castWorld(r, scene, [])); // trees built
const [fast, tf] = run((r) => castWorld(r, scene, []));
for (const o of scene.children) o.traverse((n) => { if (n.geometry) n.geometry.boundsTree = undefined; });
const [slow, ts] = run((r) => r.intersectObject(scene, true, []));
let hits = 0;
fast.forEach((h, i) => { hits += h.length; assert.deepEqual(h.map(key).sort(), slow[i].map(key).sort(), `ray ${i}`); });
assert.ok(hits > 300, "the rays hit something");
assert.ok(tf * 2 < ts, `at least 2x faster (${ts.toFixed(1)} -> ${tf.toFixed(1)} ms)`);
console.log(`occluders.check: OK 300 rays, ${hits} identical hits, ${ts.toFixed(1)} ms -> ${tf.toFixed(1)} ms`);

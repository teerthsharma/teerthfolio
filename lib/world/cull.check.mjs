/* global console */
// node lib/world/cull.check.mjs: packVisible() keeps each drawn matrix with its own colour and drops only what is off screen.
import assert from "node:assert/strict";
import { BoxGeometry, Color, InstancedMesh, Matrix4, MeshBasicMaterial, PerspectiveCamera, Scene, Sphere, Frustum, Vector3 } from "three";
import { cull, packVisible } from "./cull.js";

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const N = 400, M = new Matrix4(), C = new Color(), P = new Vector3();
const scene = new Scene(), camera = new PerspectiveCamera(40, 16 / 9, 0.5, 100);
const mesh = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), N);
scene.add(mesh);
const at = [];
// the piece's id travels in its colour; it sits at at[id], and every seventh slot is switched off (scale 0)
const write = (i) => {
  at[i] = new Vector3((rnd() - 0.5) * 80, (rnd() - 0.5) * 10, (rnd() - 0.5) * 80);
  mesh.setMatrixAt(i, M.makeScale(1, 1, 1).multiplyScalar(i % 7 ? 1 : 0).setPosition(at[i]));
};
for (let i = 0; i < N; i++) { write(i); if (i < N / 2) mesh.setColorAt(i, C.setRGB(i, 0, 0)); }
packVisible(mesh);
for (let i = N / 2; i < N; i++) mesh.setColorAt(i, C.setRGB(i, 0, 0)); // colours set after packing land too

const radius = Math.sqrt(3) / 2;
function render() {
  scene.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  scene.onBeforeRender(null, scene, camera, null);
  const f = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const drawn = [];
  for (let k = 0; k < mesh.count; k++) {
    mesh.getMatrixAt(k, M);
    mesh.getColorAt(k, C);
    assert.ok(P.setFromMatrixPosition(M).distanceTo(at[C.r]) < 1e-4, `slot ${k} wears piece ${C.r}'s colour but not its place`);
    drawn.push(C.r);
  }
  const want = at.map((p, i) => i).filter((i) => (cull.hold() || (i % 7 && f.intersectsSphere(new Sphere(at[i], radius)))));
  assert.deepEqual(drawn, want);
  return drawn.length;
}

const seen = [];
for (let turn = 0; turn < 8; turn++) {
  camera.position.set(0, 12, 0);
  camera.lookAt(Math.sin(turn * Math.PI / 4) * 30, 0, Math.cos(turn * Math.PI / 4) * 30);
  seen.push(render());
  for (let i = turn; i < N; i += 3) write(i); // a writer that rewrites only some slots
  render();
}
assert.ok(seen.every((n) => n > 0 && n < N / 2), `drawn per view: ${seen}`);
const idle = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), 3);
scene.add(idle);
packVisible(idle);
idle.setMatrixAt(1, M.makeTranslation(0, 0, 1));
camera.lookAt(0, 0, 0); // at the origin, where the two slots nobody placed are
render();
assert.equal(idle.count, 1, "a slot never placed is not drawn");
cull.hold = () => true;
assert.equal(render(), N);
console.log(`cull: ok, ${seen.join(" ")} of ${N} drawn over a full turn, ${N} when held`);

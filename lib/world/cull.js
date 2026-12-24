// Instanced movers draw only what the camera sees. Before each render the pieces inside the frustum move to the front of the
// instance buffers and mesh.count says how many; setMatrixAt and setColorAt keep the writer's indices, in a full copy.
import { Frustum, InstancedMesh, Matrix4, Sphere } from "three";

const frustum = new Frustum(), view = new Matrix4(), piece = new Matrix4(), ball = new Sphere(), UNPLACED = new Matrix4();
const packs = new Map(); // mesh -> { total, radius, m, c }
const hooked = new WeakSet();
export const cull = { hold: () => false }; // true draws every piece in its own place (MoverShadow.jsx: a cutscene counts them)

function pack(mesh, all) {
  const every = cull.hold(), out = mesh.instanceMatrix.array, tint = mesh.instanceColor?.array;
  let n = 0;
  for (let i = 0; i < all.total; i++) {
    if (!every) {
      // three starts every slot at the identity: one still there was never placed, and would be drawn at the origin for nothing
      if (piece.fromArray(all.m, i * 16).equals(UNPLACED)) continue;
      piece.premultiply(mesh.matrixWorld);
      const s = piece.getMaxScaleOnAxis(); // 0: a slot that is switched off
      ball.center.setFromMatrixPosition(piece);
      ball.radius = all.radius * s;
      if (!s || !frustum.intersectsSphere(ball)) continue;
    }
    for (let k = 0; k < 16; k++) out[n * 16 + k] = all.m[i * 16 + k];
    if (all.c) for (let k = 0; k < 3; k++) tint[n * 3 + k] = all.c[i * 3 + k];
    n++;
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  if (all.c) mesh.instanceColor.needsUpdate = true;
}

function hook(scene) {
  if (hooked.has(scene)) return;
  hooked.add(scene);
  const before = scene.onBeforeRender;
  scene.onBeforeRender = function (renderer, drawn, camera, target) { // after the matrices, before the instance buffers upload
    before.call(this, renderer, drawn, camera, target);
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const [mesh, all] of packs) pack(mesh, all);
  };
}

function reach(geometry) {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return geometry.boundingSphere.center.length() + geometry.boundingSphere.radius;
}

// radius: how far a piece reaches from its instance's origin, before the instance's scale
export function packVisible(mesh, radius) {
  let scene = mesh;
  while (scene.parent) scene = scene.parent;
  if (packs.has(mesh) || !scene.isScene) return;
  const all = { total: mesh.count, radius: radius ?? reach(mesh.geometry), m: mesh.instanceMatrix.array.slice(), c: mesh.instanceColor?.array.slice() };
  packs.set(mesh, all);
  mesh.addEventListener("dispose", () => packs.delete(mesh));
  mesh.setMatrixAt = (i, matrix) => matrix.toArray(all.m, i * 16);
  mesh.setColorAt = (i, color) => {
    if (!mesh.instanceColor) InstancedMesh.prototype.setColorAt.call(mesh, i, color); // three makes the attribute
    color.toArray((all.c ??= mesh.instanceColor.array.slice()), i * 3);
  };
  hook(scene);
}

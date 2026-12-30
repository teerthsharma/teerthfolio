
import { BatchedMesh, Color, MeshStandardMaterial, Object3D, Vector3 } from "three";
import { litTint } from "../../../lib/world/litTint";

const dummy = new Object3D(), tint = new Color(), dir = new Vector3(), Z = new Vector3(0, 0, 1), Y = new Vector3(0, 1, 0);

export const bare = (g) => {
  const out = g.index ? g.toNonIndexed() : g;
  out.deleteAttribute("uv");
  return out;
};

export function batch(shapes) {
  const list = Object.entries(shapes);
  const material = litTint(new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), { cut: false });
  material.userData.essential = true; // the boot's stand-in cannot place batched pieces (components/world/boot.js)
  const mesh = new BatchedMesh(list.reduce((n, [, [, count]]) => n + count, 0), list.reduce((n, [, [g]]) => n + g.attributes.position.count, 0), 0, material);
  const ids = {};
  for (const [name, [geometry, count]] of list) {
    const g = mesh.addGeometry(geometry);
    ids[name] = Array.from({ length: count }, () => mesh.addInstance(g));
    geometry.dispose();
  }
  mesh.frustumCulled = false;
  mesh.sortObjects = false;
  mesh.raycast = () => {};
  mesh.geometry.userData.bvhMoving = true;
  return { mesh, ids };
}

export function put(mesh, id, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) {
  dummy.position.set(x, y, z);
  dummy.rotation.set(rx, ry, rz, "YXZ");
  dummy.scale.set(sx, sy, sz);
  dummy.updateMatrix();
  mesh.setMatrixAt(id, dummy.matrix);
}
export function span(mesh, id, ax, ay, az, bx, by, bz, thick, axis = "z") {
  dir.set(bx - ax, by - ay, bz - az);
  const len = dir.length() || 1e-3;
  dummy.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  dummy.quaternion.setFromUnitVectors(axis === "z" ? Z : Y, dir.divideScalar(len));
  dummy.scale.set(thick, axis === "z" ? thick : len, axis === "z" ? len : thick);
  dummy.updateMatrix();
  mesh.setMatrixAt(id, dummy.matrix);
}
export const dye = (mesh, id, hex) => mesh.setColorAt(id, tint.set(hex));

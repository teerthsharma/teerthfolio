// The world's ray index: what stands between the lens and the pup, asked several times a frame (cutscene/FrameGuard.jsx).
// Two levels in front of three's own test: world spheres per mesh and per instance (flat arrays, refreshed a slice a frame),
// then a BVH per geometry. castWorld() returns the mesh hits Raycaster.intersectObject(scene, true) would, nearest first.
import { Matrix4, Mesh, Sphere } from "three";
import { MeshBVH, acceleratedRaycast } from "three-mesh-bvh";

const BVH_MIN = 64; // triangles: below this three's loop is as fast
const REWALK = 30; // calls to tickOccluders between walks of the scene graph
const SLICE = 40; // meshes whose spheres are refreshed per call
const PAD = 1.05;

Mesh.prototype.raycast = acceleratedRaycast; // plain three until a geometry carries a boundsTree; pointer picking gains from it too

const recs = new Map(); // mesh -> { mesh, n, s: Float32Array(4 n), x, y, z, r }
let list = [], cursor = 0, calls = 0, walked = null, building = false;
const sph = new Sphere(), mat = new Matrix4(), proxy = new Mesh(), tmp = [];

const triangles = (g) => (g.index ? g.index.count : g.attributes.position?.count ?? 0) / 3;

function tree(mesh) {
  const g = mesh.geometry, pos = g.attributes.position;
  if (mesh.isSkinnedMesh || !pos || g.morphAttributes.position || pos.isInterleavedBufferAttribute) return;
  if (g.boundsTree && g.userData.bvhVersion === pos.version) return;
  if (triangles(g) < BVH_MIN) return;
  if (g.boundsTree) { g.boundsTree = null; g.userData.bvhMoving = true; } // a geometry written on the CPU is not worth rebuilding
  if (g.userData.bvhMoving) return;
  g.boundsTree = new MeshBVH(g, { indirect: true }); // indirect: the index buffer the GPU draws is left alone
  g.userData.bvhVersion = pos.version;
}

function measure(rec) {
  const { mesh } = rec, g = mesh.geometry;
  if (!g?.attributes.position) return void (rec.r = -1);
  if (!g.boundingSphere) g.computeBoundingSphere();
  const n = mesh.isInstancedMesh ? mesh.count : 1;
  if (rec.n !== n) { rec.n = n; rec.s = new Float32Array(n * 4); }
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    if (mesh.isInstancedMesh) { mesh.getMatrixAt(i, mat); mat.premultiply(mesh.matrixWorld); } else mat.copy(mesh.matrixWorld);
    sph.copy(g.boundingSphere).applyMatrix4(mat);
    const { x, y, z } = sph.center, r = sph.radius * PAD;
    rec.s[i * 4] = x; rec.s[i * 4 + 1] = y; rec.s[i * 4 + 2] = z; rec.s[i * 4 + 3] = r;
    x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); z0 = Math.min(z0, z - r);
    x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); z1 = Math.max(z1, z + r);
  }
  rec.x = (x0 + x1) / 2; rec.y = (y0 + y1) / 2; rec.z = (z0 + z1) / 2;
  rec.r = n ? Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 : -1;
}

function walk(scene) {
  walked = scene;
  const next = [];
  scene.traverse((o) => {
    if (!o.isMesh) return;
    let rec = recs.get(o);
    if (!rec) { rec = { mesh: o, n: -1, s: null, x: 0, y: 0, z: 0, r: -1 }; measure(rec); }
    next.push(rec);
  });
  recs.clear();
  for (const r of next) recs.set(r.mesh, r);
  list = next;
}

// once a frame, before the rays
export function tickOccluders(scene) {
  if (walked !== scene || calls++ % REWALK === 0) walk(scene);
  for (let i = 0; i < Math.min(SLICE, list.length); i++) measure(list[cursor = (cursor + 1) % list.length]);
}

// Build every BVH in the scene, one geometry per step. Until the last one, castWorld() passes over the meshes still without a tree: a ray
// must not pay for one in the middle of a frame.
export function* buildOccluders(scene) {
  scene.updateMatrixWorld(true);
  walk(scene);
  building = true;
  try {
    for (const r of list) if (!r.mesh.geometry.boundsTree && triangles(r.mesh.geometry) >= BVH_MIN) { tree(r.mesh); yield; }
  } finally { building = false; }
}

// does the ray's [near, far] stretch come within r of the point?
function near(ray, x, y, z, r) {
  const { origin: o, direction: d } = ray.ray;
  const vx = x - o.x, vy = y - o.y, vz = z - o.z;
  const t = Math.min(ray.far, Math.max(ray.near, vx * d.x + vy * d.y + vz * d.z));
  const ex = vx - d.x * t, ey = vy - d.y * t, ez = vz - d.z * t;
  return ex * ex + ey * ey + ez * ez <= r * r;
}

export function castWorld(ray, scene, hits) {
  if (walked !== scene) walk(scene);
  for (const rec of list) {
    if (rec.r < 0 || !near(ray, rec.x, rec.y, rec.z, rec.r)) continue;
    const m = rec.mesh;
    if (building && !m.geometry.boundsTree && triangles(m.geometry) >= BVH_MIN) continue;
    if (!m.isInstancedMesh) { tree(m); m.raycast(ray, hits); continue; }
    if (Object.hasOwn(m, "raycast")) continue; // opted out of rays
    tree(m);
    proxy.geometry = m.geometry; proxy.material = m.material;
    for (let i = 0; i < rec.n; i++) {
      const s = rec.s, k = i * 4;
      if (!near(ray, s[k], s[k + 1], s[k + 2], s[k + 3])) continue;
      m.getMatrixAt(i, mat);
      proxy.matrixWorld.multiplyMatrices(m.matrixWorld, mat);
      proxy.raycast(ray, tmp);
      for (const h of tmp) { h.object = m; h.instanceId = i; hits.push(h); }
      tmp.length = 0;
    }
  }
  hits.sort((a, b) => a.distance - b.distance);
  return hits;
}

// What the hunt's two painters share: immediate-mode instancing (reset, append what shows, flush), a particle pool,
// ribbons rebuilt in place, and the small geometry helpers.

import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, MeshBasicMaterial, Object3D, DoubleSide } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const dummy = new Object3D();
const tint = new Color();

export function inst(geometry, material, max, { colors = false, order = 0 } = {}) {
  const m = new InstancedMesh(geometry, material, max);
  m.instanceMatrix.setUsage(DynamicDrawUsage);
  if (colors) m.instanceColor = new InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
  m.frustumCulled = false;
  m.renderOrder = order;
  m.count = 0;
  return m;
}
export function put(mesh, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0, order = "YXZ") {
  const i = mesh.count;
  if (i >= mesh.instanceMatrix.count) return -1;
  dummy.position.set(x, y, z);
  dummy.rotation.set(rx, ry, rz, order);
  dummy.scale.set(sx, sy, sz);
  dummy.updateMatrix();
  mesh.setMatrixAt(i, dummy.matrix);
  mesh.count = i + 1;
  return i;
}
export const dye = (mesh, i, hex) => i >= 0 && mesh.setColorAt(i, tint.set(hex));
export function flush(mesh) {
  if (!mesh.count) return;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

// a geometry painted one colour (or by fn(x, y, z, nx, ny, nz, out)), with only position, normal and colour: ready to merge
export function paint(g, color) {
  const out = g.index ? g.toNonIndexed() : g;
  out.deleteAttribute("uv");
  const p = out.attributes.position, n = out.attributes.normal, col = new Float32Array(p.count * 3), c = new Color();
  for (let i = 0; i < p.count; i++) {
    if (typeof color === "function") color(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), c);
    else c.set(color);
    col.set([c.r, c.g, c.b], i * 3);
  }
  out.setAttribute("color", new BufferAttribute(col, 3));
  return out;
}
export const merge = (parts) => mergeGeometries(parts, false);

// Specks under gravity: snow, powder, glints. Fixed size, oldest overwritten.
export class Pool {
  constructor(geometry, material, max, colors = false) {
    this.mesh = inst(geometry, material, max, { colors });
    this.max = max;
    this.next = 0;
    this.d = new Float32Array(max * 10);
    this.hex = new Array(max);
  }
  emit(x, y, z, vx, vy, vz, size, life, g = 14, hex = null) {
    const i = this.next;
    this.next = (i + 1) % this.max;
    const d = this.d, k = i * 10;
    d[k] = x; d[k + 1] = y; d[k + 2] = z; d[k + 3] = vx; d[k + 4] = vy; d[k + 5] = vz; d[k + 6] = size; d[k + 7] = life; d[k + 8] = 0; d[k + 9] = g;
    this.hex[i] = hex;
  }
  burst(n, x, y, z, out, up, size, life, g, hexes = null, spread = 0.3) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + Math.random() * 0.6, v = out * (0.5 + Math.random() * 0.7);
      this.emit(x + Math.cos(a) * spread, y, z + Math.sin(a) * spread, Math.cos(a) * v, up * (0.4 + Math.random() * 0.9), Math.sin(a) * v, size * (0.6 + Math.random() * 0.8), life * (0.7 + Math.random() * 0.6), g, hexes && hexes[i % hexes.length]);
    }
  }
  step(dt, t, keep) {
    const d = this.d, m = this.mesh;
    m.count = 0;
    for (let i = 0; i < this.max; i++) {
      const k = i * 10;
      if (d[k + 8] >= d[k + 7]) continue;
      d[k + 8] += dt;
      d[k + 4] -= d[k + 9] * dt;
      d[k] += d[k + 3] * dt; d[k + 1] += d[k + 4] * dt; d[k + 2] += d[k + 5] * dt;
      const floor = this.floor ?? 0.03;
      if (d[k + 1] < floor && d[k + 9] > 0) { d[k + 1] = floor; d[k + 3] *= 0.8; d[k + 5] *= 0.8; d[k + 4] = 0; }
      const left = 1 - d[k + 8] / d[k + 7];
      if (left <= 0) continue;
      const at = put(m, d[k], d[k + 1], d[k + 2], d[k + 6] * Math.min(1, left * 2.5) * (keep ? keep(d[k], d[k + 1], d[k + 2], d[k + 6]) : 1), undefined, undefined, i + t * 3, i * 2 + t * 4);
      if (this.hex[i]) dye(m, at, this.hex[i]);
    }
    flush(m);
  }
}

export class Ribbon {
  constructor(strips, points, order = 5) {
    this.n = points;
    const g = new BufferGeometry(), index = [];
    this.pos = new BufferAttribute(new Float32Array(strips * points * 6), 3).setUsage(DynamicDrawUsage);
    this.col = new BufferAttribute(new Float32Array(strips * points * 8), 4).setUsage(DynamicDrawUsage);
    for (let s = 0; s < strips; s++) for (let k = 0; k < points - 1; k++) {
      const a = (s * points + k) * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setAttribute("position", this.pos);
    g.setAttribute("color", this.col);
    g.setIndex(index);
    this.mesh = new InstancedMesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: DoubleSide }), 1);
    this.mesh.setMatrixAt(0, dummy.matrix.identity());
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = order;
  }
  clear() {
    this.col.array.fill(0);
    this.pos.array.fill(0);
    this.live = false;
  }
  // point k of strip s: (tx, ty, tz) the way it runs, `off` metres to the side; `eye` the camera, or null to lie flat
  set(s, k, x, y, z, tx, ty, tz, width, color, alpha, eye, off = 0) {
    let ex = 0, ey = 1, ez = 0;
    if (eye) { ex = eye.x - x; ey = eye.y - y; ez = eye.z - z; }
    let sx = ty * ez - tz * ey, sy = tz * ex - tx * ez, sz = tx * ey - ty * ex;
    const l = Math.hypot(sx, sy, sz) || 1;
    sx /= l; sy /= l; sz /= l;
    const i = (s * this.n + k) * 2, p = this.pos.array, c = this.col.array, h = width / 2;
    for (let side = 0; side < 2; side++) {
      const w = off + (side ? h : -h), j = (i + side) * 3;
      p[j] = x + sx * w; p[j + 1] = y + sy * w; p[j + 2] = z + sz * w;
      c.set([color.r, color.g, color.b, alpha], (i + side) * 4);
    }
    this.live = true;
  }
  flush() {
    this.mesh.count = this.live ? 1 : 0;
    this.pos.needsUpdate = this.col.needsUpdate = this.live;
  }
}

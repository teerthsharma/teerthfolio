// The hideout's geometry kit: every piece is painted and tagged alike (seat, glow, gloss, how it wakes) so it merges into one draw,
// and the Akatsuki cloud as one circle list that the shaders and the carved shapes both read.

import { BufferAttribute, BufferGeometry, Color, Shape } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// how a vertex behaves as its seat wakes (shaders.js)
export const KIND = { still: 0, openEye: 1, shutEye: 2, twelfth: 3, plate: 4 };

const tmp = new Color();
const fill = (n, size, values) => {
  const a = new Float32Array(n * size);
  for (let i = 0; i < n; i++) a.set(values, i * size);
  return new BufferAttribute(a, size);
};

// g in place of `color` (hex, Color, or fn(x, y, z, baked, out)), non-indexed, carrying the shared attribute set
export function part(g, color, { seat = -1, glow = 0, gloss = 0, kind = KIND.still, pivot = [0, 0, 0] } = {}) {
  const geo = g.index ? g.toNonIndexed() : g.clone();
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const p = geo.attributes.position;
  const baked = geo.attributes.color;
  const col = new Float32Array(p.count * 3);
  const was = new Color();
  if (typeof color !== "function") tmp.set(color);
  for (let i = 0; i < p.count; i++) {
    if (typeof color === "function") color(p.getX(i), p.getY(i), p.getZ(i), baked ? was.fromBufferAttribute(baked, i) : was, tmp);
    col.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute("color", new BufferAttribute(col, 3));
  geo.setAttribute("aSeat", fill(p.count, 1, [seat]));
  geo.setAttribute("aFx", fill(p.count, 2, [glow, gloss]));
  geo.setAttribute("aEye", fill(p.count, 4, [...pivot, kind]));
  if (!geo.attributes.uv) geo.setAttribute("uv", new BufferAttribute(new Float32Array(p.count * 2), 2));
  return geo;
}

export const join = (parts) => {
  const g = mergeGeometries(parts);
  if (!g) throw new Error("hideout: parts did not merge");
  return g;
};

// apply one transform to a list of parts, pivots included
export function move(parts, m) {
  const e = m.elements;
  for (const g of parts) {
    g.applyMatrix4(m);
    const a = g.attributes.aEye;
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
      a.setXYZ(i, e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    }
  }
  return parts;
}

// drop the triangles whose centre fails `keep`
export function carve(g, keep) {
  const src = g.index ? g.toNonIndexed() : g;
  const p = src.attributes.position.array;
  const n = src.attributes.normal.array;
  const pos = [], nor = [];
  for (let t = 0; t < p.length; t += 9) {
    if (!keep((p[t] + p[t + 3] + p[t + 6]) / 3, (p[t + 1] + p[t + 4] + p[t + 7]) / 3, (p[t + 2] + p[t + 5] + p[t + 8]) / 3)) continue;
    for (let k = 0; k < 9; k++) {
      pos.push(p[t + k]);
      nor.push(n[t + k]);
    }
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  out.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  return out;
}

export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// the cloud, about 1.9 wide and 1.1 tall: a union of circles [x, y, r]
const CIRCLES = [[0, 0.1, 0.44], [-0.47, -0.02, 0.31], [0.49, 0, 0.33], [-0.76, -0.19, 0.2], [0.79, -0.18, 0.19], [-0.22, -0.2, 0.31], [0.26, -0.21, 0.31]];
export const cloudSd = (x, y) => CIRCLES.reduce((d, [cx, cy, r]) => Math.min(d, Math.hypot(x - cx, y - cy) - r), 9);
export const CLOUD_GLSL = /* glsl */ `
float cloudSd(vec2 p) {
  float d = 9.0;
  ${CIRCLES.map(([x, y, r]) => `d = min(d, length(p - vec2(${x.toFixed(3)}, ${y.toFixed(3)})) - ${r.toFixed(3)});`).join("\n  ")}
  return d;
}`;

// the outline `out` past the edge, as a Shape: marched from the centre, which sees the whole boundary
export function cloudShape(size = 1, out = 0, n = 96) {
  const shape = new Shape();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    let lo = 0, hi = 2;
    for (let k = 0; k < 18; k++) {
      const m = (lo + hi) / 2;
      if (cloudSd(Math.cos(a) * m, Math.sin(a) * m) < out) lo = m;
      else hi = m;
    }
    shape[i ? "lineTo" : "moveTo"](Math.cos(a) * lo * size, Math.sin(a) * lo * size);
  }
  return shape;
}

// mirrored in x, winding kept outward
export function mirrorX(src) {
  const g = src.index ? src.toNonIndexed() : src.clone();
  g.scale(-1, 1, 1);
  for (const a of Object.values(g.attributes)) {
    const s = a.itemSize, v = a.array;
    for (let t = 0; t < a.count; t += 3) {
      for (let k = 0; k < s; k++) {
        const i = (t + 1) * s + k, j = (t + 2) * s + k, keep = v[i];
        v[i] = v[j];
        v[j] = keep;
      }
    }
  }
  return g;
}

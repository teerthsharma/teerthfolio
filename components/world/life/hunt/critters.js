// The things that happen on the island, built once from simple solids: the orca and its fin, the star, the gull and
// its mail, the snowball, the cracking ice. All vertex-painted, so each is one draw.

import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, PlaneGeometry, RingGeometry, Shape, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { merge, paint } from "./fx";

const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) => new SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);
const box = (w, h, d, x, y, z, rz = 0, rx = 0) => new BoxGeometry(w, h, d).rotateZ(rz).rotateX(rx).translate(x, y, z);
const cone = (r, h, x, y, z, rx = 0, rz = 0, seg = 6) => new ConeGeometry(r, h, seg).rotateX(rx).rotateZ(rz).translate(x, y, z);
const slab = (points, depth, bevel = 0.04) => {
  const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
  return new ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -depth / 2);
};
const curve = (stops, y) => {
  let i = 0;
  while (i < stops.length - 2 && y > stops[i + 1][0]) i++;
  const [a, ra] = stops[i], [b, rb] = stops[i + 1], k = Math.min(1, Math.max(0, (y - a) / (b - a)));
  return ra + (rb - ra) * k * k * (3 - 2 * k);
};
function limb(y0, y1, radius, front = 1, back = 1, seg = 40) {
  const g = new SphereGeometry(1, seg, seg);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const qx = p.getX(i), qy = p.getY(i), qz = p.getZ(i), ring = Math.hypot(qx, qz) || 1, y = y0 + (1 - Math.acos(Math.max(-1, Math.min(1, qy))) / Math.PI) * (y1 - y0);
    const r = radius(y), end = Math.min(1, Math.hypot(qx, qz) * 6);
    p.setXYZ(i, (qx / ring) * r * end, y, (qz / ring) * r * end * (qz > 0 ? front : back));
  }
  g.computeVertexNormals();
  return g;
}

export const HINGE = 3.7; // where the lower jaw turns
const BLACK = "#121624", WHITE = "#f6f8ff", GUM = "#d8344f", SADDLE = "#5b6784";
const paintOrca = (x, y, z, nx, ny, nz, c) => c.set(z < -0.4 && y > 0.2 && y < 1.4 && Math.abs(x) > 0.35 ? SADDLE : BLACK);
const bulk = (y) => curve([[-4.6, 0.15], [-3, 0.85], [-0.5, 1.6], [1.8, 1.6], [3.1, 1.32], [4.1, 0.95]], y);
// the white front: its own skin just proud of the black one, so its edge is a clean line
function belly() {
  const g = new PlaneGeometry(1, 1, 24, 48);
  const p = g.attributes.position;
  const half = (y) => curve([[-4.3, 0.1], [0, 0.62], [1.8, 0.3], [2.8, 0.45], [3.7, 0.95], [4.05, 0.9]], y); // rad either side of the front
  for (let i = 0; i < p.count; i++) {
    const y = -4.3 + (p.getY(i) + 0.5) * 8.35, a = p.getX(i) * 2 * half(y), r = bulk(y) * 1.025 + 0.012;
    p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r * 0.95);
  }
  g.computeVertexNormals();
  return paint(g, WHITE);
}
const teeth = (dir) => Array.from({ length: 14 }, (_, i) => {
  const s = i % 2 ? 1 : -1, t = Math.floor(i / 2) / 7;
  const r = 1.02 * (1 - t ** 2.4);
  return paint(cone(0.11, 0.42, s * r * 0.86, 0.3 + t * 1.75, dir * 0.24, dir * Math.PI / 2, 0, 5), WHITE);
});
export function orcaGeometry() {
  const body = paint(limb(-4.6, HINGE + 0.35, bulk, 0.95, 1, 32), paintOrca);
  const skull = paint(limb(HINGE - 0.3, HINGE + 2.35, (y) => 1.22 * Math.max(0.02, 1 - ((y - HINGE + 0.3) / 2.66) ** 2.2), 0.16, 0.95, 24), (x, y, z, nx, ny, nz, c) => c.set(z > 0.02 && nz > 0.3 && Math.abs(x) < 0.82 * (1 - (y - HINGE) / 2.6) ? GUM : BLACK));
  const eyes = [1, -1].flatMap((s) => [
    paint(ball(1, 0, 0, 0, 0.34, 0.66, 0.2, 18).rotateZ(-s * 0.55).rotateY(s * 0.75).translate(s * 0.93, 2.55, 0.9), WHITE),
    paint(ball(0.23, s * 1.02, 3.42, 0.86), WHITE),
    paint(ball(0.13, s * 0.99, 3.45, 1.04), BLACK),
    paint(ball(0.05, s * 0.95, 3.52, 1.16), WHITE),
    paint(box(0.62, 0.13, 0.16, s * 0.98, 3.74, 0.98, s * 0.38), BLACK),
  ]);
  const fins = [1, -1].flatMap((s) => [
    paint(ball(1, 0, 0, 0, 0.42, 1.15, 0.16, 14).rotateZ(s * 2.25).translate(s * 2.0, 0.85, 0.25), BLACK),
  ]);
  const dorsal = paint(slab([[0, -0.9], [1.9, 0.2], [2.1, 1.3], [0.3, 0.9]], 0.24).rotateY(Math.PI / 2).translate(0, 0.3, -1.35), BLACK);
  const gullet = paint(ball(0.95, 0, HINGE - 0.05, 0.12, 1, 0.55, 0.62, 16), "#5c0f22");
  return merge([body, belly(), skull, gullet, ...teeth(1).map((g) => g.translate(0, HINGE, 0)), ...eyes, ...fins, dorsal]);
}
// in the hinge's own frame
export function jawGeometry() {
  const chin = paint(limb(-0.25, 2.1, (y) => 1.16 * Math.max(0.02, 1 - ((y + 0.25) / 2.36) ** 2.2), 0.72, 0.14, 24), (x, y, z, nx, ny, nz, c) => c.set(z < 0.05 && nz < -0.3 ? (Math.abs(x) < 0.85 * (1 - y / 2.3) ? GUM : BLACK) : y < 1.2 + 0.5 * (1 - Math.abs(x)) ? WHITE : BLACK));
  const tongue = paint(ball(1, 0, 0.9, -0.14, 0.5, 0.95, 0.17, 14), "#ff7d95");
  return merge([chin, tongue, ...teeth(-1)]);
}
export function finGeometry() {
  const fin = paint(slab([[-1.0, -0.3], [1.0, -0.3], [0.55, 0.75], [-0.25, 1.9], [-0.95, 2.45], [-0.62, 1.4], [-0.66, 0.55]], 0.22, 0.09), (x, y, z, nx, ny, nz, c) => c.set("#10141f"));
  const lip = paint(ball(1, 0, 0, 0, 1.35, 0.17, 0.5, 14), "#e9f4ff");
  return merge([fin, lip]);
}

export function crackGeometry() {
  const pos = [], col = [], c = new Color(), N = 40;
  const jag = (k, a, b) => a + ((Math.sin(k * 127.1) * 43758.5453) % 1 + 1) % 1 * b;
  const bands = [[(k) => jag(k, 0.74, 0.1), "#dcfbff"], [(k) => jag(k + 3, 0.88, 0.07), "#18c8f0"], [(k) => jag(k + 7, 1.02, 0.08) + (k % 5 ? 0 : 0.38), "#0a1f70"]];
  const at = (b, k) => { const a = (k / N) * Math.PI * 2 + (b % 2) * 0.06, r = bands[b][0](k % N); return [Math.cos(a) * r, b * 0.004, Math.sin(a) * r]; };
  const push = (p, hex) => { pos.push(...p); c.set(hex); col.push(c.r, c.g, c.b); };
  for (let k = 0; k < N; k++) for (let b = 0; b < 2; b++) {
    for (const [bb, kk] of [[b, k], [b + 1, k], [b, k + 1], [b, k + 1], [b + 1, k], [b + 1, k + 1]]) push(at(bb, kk), bands[bb][1]);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  return g;
}
export function discGeometry() {
  const g = new RingGeometry(0.001, 1, 36, 5).rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) col.set([1, 1, 1, Math.min(1, (1 - Math.hypot(p.getX(i), p.getZ(i))) * 2.5)], i * 4);
  g.setAttribute("color", new BufferAttribute(col, 4));
  return g;
}

export function starGeometry() {
  const points = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.42 : 0.88; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const body = paint(slab(points, 0.24, 0.12), "#ffc21a");
  const eyes = [1, -1].flatMap((s) => [1, -1].map((f) => paint(ball(0.085, s * 0.19, 0.04, f * 0.25, 1, 1.5, 0.6), "#43220a")));
  const cheeks = [1, -1].flatMap((s) => [1, -1].map((f) => paint(ball(0.09, s * 0.34, -0.14, f * 0.23, 1, 0.65, 0.4), "#ff6b6b")));
  return merge([body, ...eyes, ...cheeks]);
}

export function gullGeometry() {
  const parts = [
    paint(ball(0.55, 0, 0, -0.1, 0.95, 0.9, 1.3, 18), WHITE),
    paint(ball(0.4, 0, 0.55, 0.38, 1, 1, 1, 18), WHITE),
    paint(cone(0.17, 0.55, 0, 0.46, 0.93, Math.PI / 2), "#ffa011"),
    paint(ball(0.06, 0, 0.4, 1.06), "#e5384d"),
    paint(cone(0.34, 0.62, 0, 0.1, -0.92, -Math.PI / 2 - 0.2), "#8e9bb3"),
    paint(ball(0.4, 0, 0.88, 0.34, 1.12, 0.5, 1.1, 16), "#2b3f8f"),
    paint(box(0.56, 0.07, 0.3, 0, 0.83, 0.74, 0, 0.12), "#1d2b66"),
    paint(ball(0.07, 0, 1.08, 0.34), "#e5384d"),
    paint(box(0.3, 0.46, 0.56, 0.62, -0.2, 0.02), "#a8642c"),
    paint(box(0.34, 0.2, 0.6, 0.62, 0.04, 0.02), "#7d4519"),
    paint(box(0.06, 0.1, 0.14, 0.8, -0.04, 0.02), "#ffd23f"),
    paint(new TorusGeometry(0.56, 0.045, 6, 24).rotateY(Math.PI / 2).rotateZ(-0.6).translate(0.02, 0.02, 0.05), "#7d4519"),
    paint(box(0.46, 0.34, 0.06, 0.55, -0.2, 0.33), "#fff3d6"),
  ];
  for (const s of [1, -1]) {
    parts.push(paint(ball(0.11, s * 0.2, 0.62, 0.72, 1, 1, 0.7), WHITE), paint(ball(0.062, s * 0.2, 0.6, 0.8), BLACK));
    parts.push(paint(box(0.27, 0.085, 0.13, s * 0.2, 0.69, 0.79, -s * 0.12), "#c9d0dd"));
    parts.push(paint(box(0.1, 0.3, 0.1, s * 0.2, -0.56, 0), "#ffa011"), paint(ball(0.16, s * 0.2, -0.72, 0.1, 1, 0.3, 1.4), "#ffa011"));
  }
  return merge(parts);
}
export function wingGeometry() {
  const at = (points, hex, d = 0.09) => paint(slab(points, d, 0.035).rotateX(Math.PI / 2), hex);
  return merge([
    at([[0, -0.3], [0.75, -0.36], [1.25, -0.24], [1.2, 0.14], [0.6, 0.34], [0, 0.3]], "#a7b4c9", 0.11),
    at([[1.2, -0.24], [1.72, -0.12], [1.9, 0.04], [1.6, 0.04], [1.66, 0.18], [1.2, 0.14]], "#232b3d"),
  ]);
}
export function scrollGeometry() {
  return merge([
    paint(new CylinderGeometry(0.19, 0.19, 0.85, 12).rotateZ(Math.PI / 2), "#fff0c9"),
    paint(new CylinderGeometry(0.205, 0.205, 0.16, 12).rotateZ(Math.PI / 2), "#e5384d"),
    ...[1, -1].map((s) => paint(new CylinderGeometry(0.09, 0.09, 0.06, 10).rotateZ(Math.PI / 2).translate(s * 0.44, 0, 0), "#d9b676")),
  ]);
}
export function envelopeGeometry() {
  const face = [
    paint(slab([[-1.14, 0.76], [1.14, 0.76], [0.1, -0.1], [-0.1, -0.1]], 0.05, 0.015).translate(0, 0, 0.11), "#f5d79a"),
    ...[1, -1].map((s) => paint(box(1.3, 0.045, 0.04, s * 0.62, -0.36, 0.1, s * 0.66), "#c08a45")),
    ...[1, -1].map((s) => paint(box(1.37, 0.055, 0.04, s * 0.57, 0.33, 0.16, s * 0.72), "#a86b2c")),
    paint(new CylinderGeometry(0.34, 0.36, 0.1, 20).rotateX(Math.PI / 2).translate(0, -0.08, 0.18), "#f0a500"),
    ...Array.from({ length: 9 }, (_, i) => paint(ball(0.1 + (i % 3) * 0.015, Math.cos(i * 0.7) * 0.33, -0.08 + Math.sin(i * 0.7) * 0.33, 0.17, 1, 1, 0.5, 8), "#f0a500")),
    paint(new TorusGeometry(0.2, 0.035, 8, 20).translate(0, -0.08, 0.24), "#ffd45c"),
    paint(ball(0.1, 0, -0.08, 0.24, 1.2, 0.8, 0.6), "#ffd45c"),
  ];
  return merge([
    paint(new BoxGeometry(2.3, 1.55, 0.16), "#fff2cf"),
    paint(new BoxGeometry(2.44, 1.69, 0.1), "#9c3f24"),
    ...face,
    ...face.map((g) => g.clone().rotateY(Math.PI)),
  ]);
}
export function beamGeometry() {
  return merge([0, 1].map((k) => {
    const g = new PlaneGeometry(k ? 0.8 : 1.9, 6, 4, 6).toNonIndexed().translate(0, 3, -0.35 - k * 0.02);
    const p = g.attributes.position, col = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / (k ? 0.4 : 0.95), y = p.getY(i) / 6;
      col.set([1, k ? 0.6 : 0.33, k ? 0.04 : 0, Math.min(1, (1 - y) * 1.4) * Math.max(0, 1 - x * x) * (k ? 1 : 0.85)], i * 4);
    }
    g.setAttribute("color", new BufferAttribute(col, 4));
    g.deleteAttribute("uv");
    return g;
  }));
}

export function snowballGeometry() {
  const g = new IcosahedronGeometry(1.9, 4);
  const p = g.attributes.position;
  const lump = (x, y, z) => Math.sin(x * 3.1 + y * 1.3) * Math.sin(y * 2.7 + z * 1.9) * Math.sin(z * 3.3 + x * 1.1);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + lump(x, y, z) * 0.07;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  const snow = paint(g, (x, y, z, nx, ny, nz, c) => c.set("#f4f8ff").lerp(new Color("#8fb4e8"), Math.min(1, Math.max(0, 0.5 - lump(x * 1.4, y * 1.4, z * 1.4) * 2.2))));
  const out = [
    paint(ball(0.55, 0, 0, 0, 1, 1, 0.9, 14), "#2c2f3d"),
    paint(ball(0.4, 0, -0.12, 0.3, 0.9, 0.85, 0.6, 12), WHITE),
    ...[1, -1].flatMap((s) => [
      paint(box(0.18, 0.18, 0.6, s * 0.3, 0.05, 0.5), "#ff9a14"),
      paint(ball(0.3, s * 0.42, 0.14, 0.86, 0.9, 1.35, 0.35, 12).rotateZ(-s * 0.2), "#ffab24"),
    ]),
  ].map((part) => part.rotateX(-0.45).rotateY(0.5).translate(0.95, 0.9, 1.5));
  return merge([snow, ...out]);
}

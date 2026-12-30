// The way in, seen from the snow: a stone arch in a pile of snow-capped boulders, the carved cloud over it, two seal
// guardians, banners and lantern posts. Metres about the mouth; the face looks south (+z).

import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Matrix4, Shape, TorusGeometry, Vector3,
} from "three";
import { PIVOT, skullPoint } from "../../seal/variants/D-parts";
import { cloudShape, hash, join, mirrorX, move, part } from "./parts";
import { paper } from "./room";
import { shutEyes } from "./statues";

function boulder(x, y, z, sx, sy, sz, seed, color, snow = true) {
  const g = new IcosahedronGeometry(1, 1).toNonIndexed();
  const p = g.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(0.82 + 0.36 * hash(Math.round(v.x * 9) * 3 + Math.round(v.y * 9) * 17 + Math.round(v.z * 9) * 29 + seed));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.scale(sx, sy, sz).rotateY(seed * 1.7).translate(x, y, z);
  g.computeVertexNormals();
  const n = g.attributes.normal, base = new Color(color), cap = new Color("#eef1fb");
  let k = -1;
  return part(g, (px, py, pz, was, out) => {
    k++;
    out.copy(snow && n.getY(k) > 0.62 ? cap : base).multiplyScalar(0.9 + 0.2 * hash(Math.floor(k / 3) + seed));
  });
}

const block = (w, h, d, x, y, z, rz, color, seed) => {
  const g = new BoxGeometry(w, h, d, 2, 2, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i);
    const edge = (Math.abs(a) > w * 0.49) + (Math.abs(b) > h * 0.49) + (Math.abs(c) > d * 0.49);
    const k = edge > 1 ? 0.9 : 1.02;
    p.setXYZ(i, a * k, b * k, c * k);
  }
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return part(flat.rotateZ(rz).translate(x, y, z), new Color(color).multiplyScalar(0.92 + 0.16 * hash(seed)));
};

function arch() {
  const out = [];
  const wall = new Shape();
  [[-4.0, 0], [-1.75, 0], [-1.75, 2.6], [-1.2, 3.4], [0, 3.7], [1.2, 3.4], [1.75, 2.6], [1.75, 0], [4.0, 0], [3.6, 3.6], [2.2, 5.6], [0, 6.2], [-2.4, 5.4], [-3.8, 3.4]].forEach(([x, y], i) => wall[i ? "lineTo" : "moveTo"](x, y));
  out.push(part(new ExtrudeGeometry(wall, { depth: 0.45, bevelEnabled: false }).translate(0, 0, -1.25), "#463748"));
  for (const s of [1, -1]) {
    for (let k = 0; k < 4; k++) out.push(block(0.78 - (k % 2) * 0.12, 0.64, 1.0, s * (2.0 + (k % 2) * 0.05), 0.33 + k * 0.67, -0.62, 0, "#b3a3ad", k + s * 7));
    for (const [k, [x, y, size, c, cap]] of [[2.95, 0.75, 1.0, "#6d5866"], [3.55, 2.1, 1.05, "#7c6672"], [2.85, 3.35, 0.95, "#6a5462"], [3.2, 4.7, 1.0, "#75606e"], [1.75, 5.35, 0.95, "#6d5866"], [3.9, 0.55, 0.7, "#584556", false]].entries()) {
      out.push(boulder(s * x, y, -0.95, size, size * 0.95, size * 0.7, k * 11 + (s > 0 ? 3 : 70), c, cap !== false));
    }
  }
  out.push(boulder(0, 5.75, -1.05, 1.5, 0.85, 0.8, 41, "#7c6672"));
  for (let k = 0; k <= 8; k++) {
    const a = (k / 8) * Math.PI;
    out.push(block(0.7, 0.62, 1.04, -Math.cos(a) * 1.98, 2.66 + Math.sin(a) * 1.02, -0.6, Math.PI / 2 - a, k === 4 ? "#d5c4c0" : "#bcacb4", k + 90));
  }
  const cloud = (size, grow, depth, z, color, extra) => part(new ExtrudeGeometry(cloudShape(size, grow, 48), { depth, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 1 }).translate(0, 4.4, z), color, extra);
  out.push(cloud(1.34, 0.115, 0.22, -0.22, "#f8f4f6"), cloud(1.34, -0.01, 0.06, 0.04, "#e3a53a"), cloud(1.34, -0.045, 0.1, 0.07, "#c4132c"));
  return out;
}

function banners() {
  const out = [];
  for (const s of [1, -1]) {
    const x = s * 3.3, z = 0.05;
    out.push(part(new CylinderGeometry(0.08, 0.1, 4.2, 7).translate(x + s * 0.55, 2.1, z), "#5b3a30"));
    out.push(part(new CylinderGeometry(0.055, 0.055, 1.25, 6).rotateZ(Math.PI / 2).translate(x, 3.95, z), "#5b3a30"));
    out.push(part(new BoxGeometry(0.9, 2.35, 0.07).translate(x, 2.72, z), "#1d1740"));
    out.push(part(new BoxGeometry(0.98, 0.1, 0.1).translate(x, 1.55, z), "#c4132c"));
    const flat = (grow, color, dz) => part(new ExtrudeGeometry(cloudShape(0.37, grow, 28), { depth: 0.03, bevelEnabled: false }).translate(x, 2.85, z + dz), color);
    out.push(flat(0.1, "#f4eff2", 0.025), flat(-0.02, "#c4132c", 0.05));
  }
  return out;
}

export const POSTS = [[-4, 1.7], [4, 1.7], [-3.7, 4.4], [3.7, 4.4]];

function walk() {
  const out = [];
  for (const [x, z] of POSTS) {
    out.push(part(new CylinderGeometry(0.26, 0.32, 0.22, 7).translate(x, 0.11, z), "#8f7f8c"));
    out.push(part(new CylinderGeometry(0.06, 0.09, 1.45, 6).translate(x, 0.9, z), "#5b3a30"));
    out.push(part(new CylinderGeometry(0.17, 0.17, 0.09, 10).translate(x, 1.66, z), "#2c1c24"));
    out.push(part(new CylinderGeometry(0.06, 0.24, 0.2, 10).translate(x, 2.38, z), "#2c1c24"));
  }
  for (const [k, [x, z, r]] of [[-0.35, 0.7, 0.55], [0.45, 1.7, 0.5], [-0.25, 2.8, 0.6], [0.3, 3.95, 0.52], [-0.4, 5.0, 0.46]].entries()) {
    out.push(part(new CylinderGeometry(r, r * 1.05, 0.07, 7).rotateY(k).translate(x, 0.155, z), k % 2 ? "#b3a5b4" : "#a697aa"));
  }
  return out;
}

export function bulbs() {
  return join(POSTS.map(([x, z]) => part(paper().translate(x, 2.0, z), "#ff5a3c")));
}

const STONE_LO = new Color("#2b2532"), STONE_HI = new Color("#948aa3");
const carved = (x, y, z, was, out) => {
  out.copy(STONE_LO).lerp(STONE_HI, Math.min(1, (was.r * 0.21 + was.g * 0.72 + was.b * 0.07) / 0.78));
};

function guardians(D) {
  const out = [];
  for (const s of [1, -1]) {
    const lift = 0.3;
    const rise = new Matrix4().makeRotationX(-0.98).setPosition(0, lift, -0.1);
    const onBody = (geo) => geo.applyMatrix4(rise);
    const head = new Vector3(PIVOT.head[0], PIVOT.head[1] - PIVOT.rear[1], PIVOT.head[2] - PIVOT.rear[2]).applyMatrix4(rise);
    const onHead = (geo) => geo.translate(head.x, head.y, head.z);
    const flipper = part(D.flipper.clone().rotateY(-Math.PI / 2 + 0.35).rotateX(0.75).translate(-0.34, 0.66, 0.42), carved);
    const set = [
      part(onBody(D.body.clone()), carved),
      part(onHead(D.head.clone()), carved),
      part(onHead(shutEyes()), "#14101a"),
      part(D.tail.clone().translate(0, 0.16, -0.55), carved),
      flipper, mirrorX(flipper),
      part(new TorusGeometry(0.43, 0.11, 6, 22).rotateX(Math.PI / 2 - 0.2).translate(head.x, head.y - 0.52, head.z), "#c4132c"),
    ];
    for (const side of [1, -1]) {
      const b = skullPoint(new Vector3(side * 0.46, 0.14, 0.86).normalize(), new Vector3()).addScaledVector(new Vector3(side * 0.46, 0.14, 0.86).normalize(), 0.035);
      set.push(part(onHead(new BoxGeometry(0.24, 0.065, 0.06).rotateZ(side * 0.34).translate(b.x, b.y, b.z)), "#1d1824"));
    }
    move(set, new Matrix4().makeRotationY(-s * 0.3).scale(new Vector3(0.88, 0.88, 0.88)).setPosition(s * 2.55, 0.42, 0.2));
    out.push(...set, block(1.15, 0.45, 1.15, s * 2.55, 0.22, 0.2, 0, "#94828f", 120 + s), block(1.3, 0.12, 1.3, s * 2.55, 0.47, 0.2, 0, "#c3b4bd", 130 + s));
  }
  return out;
}

export function face(D) {
  return join([...arch(), ...banners(), ...walk(), ...guardians(D)]);
}

// red breath out of the dark: a sheet in the doorway and a wash on the snow, both fading to nothing at their edges
export function breath() {
  const pos = [], col = [];
  const red = new Color("#ff1830");
  const quad = (pts, alphas) => {
    for (const k of [0, 1, 2, 0, 2, 3]) {
      pos.push(...pts[k]);
      col.push(red.r, red.g, red.b, alphas[k]);
    }
  };
  const xs = [-1.7, -0.8, 0.8, 1.7], side = [0, 1, 1, 0];
  for (let i = 0; i < 3; i++) {
    quad([[xs[i], 0.05, -1.0], [xs[i + 1], 0.05, -1.0], [xs[i + 1], 2.6, -1.0], [xs[i], 2.6, -1.0]], [0.8 * side[i], 0.8 * side[i + 1], 0, 0]);
    quad([[xs[i] * 1.25, 0.17, 1.9], [xs[i + 1] * 1.25, 0.17, 1.9], [xs[i + 1], 0.17, -0.9], [xs[i], 0.17, -0.9]], [0, 0, 0.6 * side[i + 1], 0.6 * side[i]]);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 4));
  return g;
}

// The eleven: the pup's own head, flippers and face (D-parts.js) carved in stone over one Akatsuki cloak each, with the
// one trait that tells each member apart by silhouette. Statue-local metres: origin on the plinth, +z the way it faces.

import {
  BoxGeometry, BufferAttribute, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry,
  Matrix4, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { buildSealD, skullPoint } from "../../seal/variants/D-parts";
import { KIND, carve, join, move, part } from "./parts";
import { SEATS } from "./seats";

export const BASE = 0.24; // plinth height
const HEAD_Y = 1.6;
const STONE_LO = new Color("#231c28"), STONE_HI = new Color("#d6ccd4"), ROSE = new Color("#8d5368"), BLACK = "#0a080d";

// the pup's baked coat, read as carved stone: its values survive, so the face still reads
const stone = (x, y, z, was, out) => {
  const lum = was.r * 0.21 + was.g * 0.72 + was.b * 0.07;
  out.copy(STONE_LO).lerp(STONE_HI, Math.min(1, lum / 0.78));
  if (was.r > was.g * 1.6 && was.r > 0.2) out.lerp(ROSE, 0.55);
};

const tube = (points, r, taper = 0.9, seg = 14, radial = 7) => {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  const g = new TubeGeometry(curve, seg, r, radial);
  const p = g.attributes.position;
  const c = new Vector3(), v = new Vector3();
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c);
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j;
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(1 - taper * (i / seg) ** 2).add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  return g;
};
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, w = r < 0.1 ? 5 : 10, h = r < 0.1 ? 3 : 7) => new SphereGeometry(r, w, h).scale(sx, sy, sz).translate(x, y, z);
const box = (w, h, d, x, y, z, rz = 0, rx = 0) => new BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z);
const extrude = (pts, depth, bevel = 0.02) => {
  const s = new Shape();
  pts.forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, y));
  return new ExtrudeGeometry(s, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2);
};
const hair = (grow, keep) => carve(new SphereGeometry(1, 18, 12).scale(0.52 + grow, 0.47 + grow, 0.5 + grow), keep);
const onSkull = (x, y, z, out = 0.02) => {
  const d = new Vector3(x, y, z).normalize();
  return skullPoint(d, new Vector3()).addScaledVector(d, out);
};

// the pup's sleeping eyes, drawn with a tenth of D-parts' triangles
export const shutEyes = () => join([1, -1].map((s) => {
  const at = [[0.34, -0.06], [0.5, -0.15], [0.66, -0.07]].map(([x, y]) => onSkull(s * x, y, 0.86, 0.012).toArray());
  return tube(at, 0.024, 0, 6, 4).toNonIndexed();
}));

// Everything on a head is built about the skull centre, then carried to the neck.
function headParts(i, D, seat) {
  const o = { seat };
  const eyeO = { seat, kind: KIND.openEye, pivot: D.eyePivot };
  const out = [part(D.head, i === 10 ? (x, y, z, was, c) => stone(x, y, z, was, c.set(0, 0, 0)) || c.lerp(new Color("#d9d3e0"), 0.45) : stone, o)];
  if (i === 9) out[0] = part(D.head, (x, y, z, was, c) => { stone(x, y, z, was, c); if (x < -0.02) c.multiplyScalar(0.2); }, o);

  const hidden = i === 4 ? 1 : i === 8 ? -1 : 0; // the side a fringe or mask takes
  const side = (g) => (hidden ? carve(g, (x) => x * hidden < 0) : g);
  if (i !== 8) out.push(part(side(shutEyes()), BLACK, { seat, kind: KIND.shutEye, pivot: D.eyePivot }));
  const forward = i === 8 ? 0.13 : 0;
  const lens = D.lenses.clone().translate(D.eyePivot[0], D.eyePivot[1], D.eyePivot[2] + forward);
  const glint = D.glints.clone().translate(D.eyePivot[0], D.eyePivot[1], D.eyePivot[2] + forward + 0.012);
  out.push(part(side(lens), SEATS[i].glow, { ...eyeO, glow: 1.5 }));
  out.push(part(side(glint), "#ffffff", { ...eyeO, glow: 2 }));
  for (const s of [1, -1]) {
    if (hidden === s) continue;
    const e = onSkull(s * 0.5, -0.1, 0.86, 0.045 + forward);
    out.push(part(ball(0.03, e.x, e.y, e.z + 0.01, 0.75, 2.1, 0.5), BLACK, eyeO));
    if (i !== 8) {
      const b = onSkull(s * 0.46, 0.14, 0.86, 0.035);
      out.push(part(new CapsuleGeometry(0.034, 0.17, 3, 6).rotateZ(Math.PI / 2 + s * 0.34).translate(b.x, b.y, b.z), "#141019", o));
    }
  }

  if (i !== 8) out.push(...protector(seat, i !== 11));
  out.push(...TRAITS[i](seat));
  return out;
}

export function protector(seat, scratched = true, opts = {}) {
  const o = { seat, ...opts };
  const out = [
    part(new CylinderGeometry(0.4, 0.5, 0.15, 28, 1, true).scale(1, 1, 0.97).translate(0, 0.255, -0.005), "#232a44", o),
    part(box(0.46, 0.15, 0.05, 0, 0.26, 0.47, 0, -0.42), "#8d97ab", { ...o, gloss: 0.8 }),
  ];
  for (const s of [1, -1]) out.push(part(ball(0.017, s * 0.19, 0.265, 0.497), "#59616e", o));
  if (scratched) out.push(part(box(0.36, 0.022, 0.02, 0, 0.262, 0.502, 0.13, -0.42), "#1a1520", o));
  return out;
}

const HAIR = (c) => c;
const TRAITS = [
  function pain(seat) {
    const c = HAIR("#d96a2c"), o = { seat };
    const out = [part(hair(0.035, (x, y, z) => y > 0.24 || (z < -0.05 && y > -0.1)), c, o)];
    for (const [x, y, z, len] of [[0, 1, 0.1, 0.42], [0.55, 0.85, 0.05, 0.46], [-0.55, 0.85, 0.05, 0.46], [0.9, 0.45, -0.1, 0.44], [-0.9, 0.45, -0.1, 0.44], [0.3, 0.9, -0.45, 0.4], [-0.3, 0.9, -0.45, 0.4], [1, 0.05, -0.3, 0.36], [-1, 0.05, -0.3, 0.36], [0, 0.6, -0.8, 0.4]]) {
      const d = new Vector3(x, y, z).normalize();
      const g = new ConeGeometry(0.14, len, 5).translate(0, len / 2, 0);
      g.applyMatrix4(new Matrix4().lookAt(new Vector3(), d, new Vector3(0, 0, 1)).multiply(new Matrix4().makeRotationX(-Math.PI / 2)));
      out.push(part(g.translate(d.x * 0.45, d.y * 0.42, d.z * 0.44), c, o));
    }
    const stud = { seat, gloss: 1, glow: 0.08 };
    for (const s of [1, -1]) {
      for (const [x, y, z] of [[0.1, -0.06, 0.95], [0.11, 0.02, 0.95], [0.55, -0.45, 0.68], [0.13, -0.66, 0.74], [0.95, -0.15, 0.25], [0.93, 0.02, 0.3]]) {
        const p = onSkull(s * x, y, z, 0.03);
        out.push(part(ball(0.028, p.x, p.y, p.z), "#e8edf5", stud));
      }
    }
    return out;
  },
  function konan(seat) {
    const o = { seat };
    const out = [part(hair(0.045, (x, y, z) => y > 0.2 || (z < 0.18 && y > -0.32)), "#4357a8", o), part(ball(0.24, -0.06, 0.34, -0.42), "#3c4f9c", o)];
    for (const [n, r, tilt, c] of [[6, 0.34, 0.25, "#dfe6ff"], [5, 0.22, 0.55, "#b9c6ff"]]) {
      for (let k = 0; k < n; k++) {
        const g = new OctahedronGeometry(1).scale(r * 0.55, r * 0.14, r * 0.34).translate(r * 0.55, 0, 0);
        g.computeVertexNormals();
        g.rotateZ(tilt).rotateY((k / n) * Math.PI * 2 + n).rotateX(0.85).rotateZ(-0.45);
        out.push(part(g.translate(0.4, 0.42, 0.17), c, { seat, glow: 0.12 }));
      }
    }
    out.push(part(ball(0.075, 0.4, 0.45, 0.22), "#ffc86a", { seat, glow: 0.3 }));
    return out;
  },
  function itachi(seat) {
    const c = "#2c2a44", o = { seat, gloss: 0.5 };
    const out = [part(hair(0.04, (x, y, z) => y > 0.3 - Math.abs(x) * 0.12 || (z < 0.05 && y > -0.3)), c, o)];
    for (const s of [1, -1]) {
      out.push(part(tube([[s * 0.06, 0.5, 0.3], [s * 0.36, 0.34, 0.44], [s * 0.55, 0.02, 0.34], [s * 0.58, -0.36, 0.3], [s * 0.5, -0.64, 0.36]], 0.11, 0.92), c, o));
      const a = onSkull(s * 0.27, -0.25, 0.93, 0.02), b = onSkull(s * 0.5, -0.5, 0.7, 0.02);
      out.push(part(tube([[a.x, a.y, a.z], [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 + 0.03], [b.x, b.y, b.z]], 0.018, 0.5, 6, 4), BLACK, { seat }));
    }
    out.push(part(tube([[0, 0.05, -0.48], [0.3, -0.12, -0.68], [0.66, -0.48, -0.42], [0.76, -0.92, -0.1]], 0.17, 0.88), c, o));
    return out;
  },
  function kisame(seat) {
    const o = { seat };
    const fin = extrude([[-0.34, 0], [-0.2, 0.34], [0.08, 0.62], [0.36, 0.72], [0.22, 0.44], [0.24, 0.16], [0.36, 0]], 0.11, 0.035).rotateY(Math.PI / 2 - 0.85).translate(0, 0.39, -0.02);
    const out = [part(fin, "#4d7fb8", o)];
    for (const s of [1, -1]) {
      for (let k = 0; k < 3; k++) {
        const p = onSkull(s * (0.82 - k * 0.04), -0.2 - k * 0.14, 0.52, 0.012);
        out.push(part(box(0.13, 0.022, 0.03, p.x, p.y, p.z, s * 0.35), BLACK, o));
      }
    }
    const tilt = new Matrix4().makeRotationZ(-0.42).setPosition(0.62, -0.05, -0.42);
    const sword = [part(box(0.46, 1.9, 0.2, 0, 0.35, 0), "#d6c8a6", o), part(box(0.34, 0.2, 0.2, 0, 1.38, 0), "#d6c8a6", o), part(new CylinderGeometry(0.07, 0.07, 0.42, 8).translate(0, -0.8, 0), "#3a2c3e", o)];
    for (let k = 0; k < 9; k++) sword.push(part(box(0.5, 0.055, 0.23, 0, -0.45 + k * 0.21, 0, k % 2 ? 0.2 : -0.2), "#8d8068", o));
    sword.push(part(new ConeGeometry(0.11, 0.24, 6).translate(0, 1.6, 0), "#d6c8a6", o));
    return out.concat(move(sword, tilt));
  },
  function deidara(seat) {
    const c = "#e8b93a", o = { seat };
    return [
      part(hair(0.04, (x, y, z) => y > 0.26 || (z < 0.05 && y > -0.3)), c, o),
      part(tube([[0, 0.42, -0.05], [-0.04, 0.82, -0.04], [-0.3, 0.98, -0.02], [-0.62, 0.78, 0.02], [-0.74, 0.44, 0.06]], 0.19, 0.93), c, o),
      part(new TorusGeometry(0.15, 0.045, 6, 14).rotateX(Math.PI / 2).translate(-0.01, 0.53, -0.05), "#8c2a3a", o),
      part(tube([[0.02, 0.48, 0.2], [0.24, 0.3, 0.52], [0.36, 0.02, 0.57], [0.44, -0.3, 0.52], [0.54, -0.52, 0.36]], 0.2, 0.93), c, o),
      part(tube([[0.12, 0.46, 0.15], [0.42, 0.24, 0.42], [0.55, -0.06, 0.36], [0.6, -0.44, 0.22]], 0.14, 0.9), c, o),
    ];
  },
  function sasori(seat) {
    const o = { seat };
    const out = [part(hair(0.035, (x, y, z) => y > 0.3 || (z < -0.1 && y > -0.2)), "#a8432c", o), part(carve(new SphereGeometry(1, 16, 12).scale(0.55, 0.5, 0.6), (x, y, z) => y < -0.17 && z > 0.12), "#6d5c48", { seat, gloss: 0.4 })];
    for (let k = -3; k <= 3; k++) out.push(part(box(0.022, 0.2, 0.03, k * 0.085, -0.31, 0.55 - Math.abs(k) * 0.035, 0, 0.3), BLACK, o));
    return out;
  },
  function hidan(seat) {
    const c = "#cfd4e6", o = { seat, gloss: 0.8 };
    const out = [part(hair(0.03, (x, y, z) => y > 0.3 || (z < -0.05 && y > -0.2)), c, o)];
    for (const x of [-0.26, -0.09, 0.09, 0.26]) out.push(part(tube([[x, 0.4, 0.28], [x * 1.1, 0.56, -0.06], [x * 1.3, 0.34, -0.48], [x * 1.6, 0.02, -0.72]], 0.085, 0.9, 10, 6), c, o));
    return out;
  },
  function kakuzu(seat) {
    const o = { seat };
    const out = [
      part(hair(0.09, (x, y, z) => !(z > 0.16 && y < 0.3 && Math.abs(x) < 0.5) && y > -0.42), "#5d5570", o),
      part(carve(new SphereGeometry(1, 18, 12).scale(0.57, 0.53, 0.63), (x, y, z) => y < -0.14 && z > 0.05), "#2b2238", o),
      part(new TorusGeometry(0.47, 0.045, 6, 30, Math.PI * 1.45).rotateZ(-Math.PI * 0.225).translate(0, -0.04, 0.33), "#5d5570", o),
    ];
    for (const s of [1, -1]) {
      for (let k = 0; k < 3; k++) out.push(part(box(0.02, 0.11, 0.02, s * (0.1 + k * 0.11), -0.3 + k * 0.02, 0.625 - k * 0.04, s * 0.2), "#a99fb8", o));
    }
    return out;
  },
  function tobi(seat) {
    const o = { seat };
    const cap = new SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, 1.3).rotateX(Math.PI / 2).scale(0.57, 0.54, 0.62).translate(0, -0.02, 0);
    const hole = onSkull(-0.5, -0.1, 0.86, 0);
    const a = new Color("#f08a1c"), b = new Color("#a8450f");
    const spiral = (x, y, z, was, out) => {
      const dx = x - hole.x, dy = y - hole.y;
      out.copy(Math.sin(Math.hypot(dx, dy) * 34 - Math.atan2(dy, dx)) > 0.3 ? b : a);
    };
    return [
      part(cap, spiral, o),
      part(ball(0.15, hole.x * 1.04, hole.y, hole.z + 0.085, 1, 1, 0.3), BLACK, o),
      part(hair(0.05, (x, y, z) => (y > 0.36 || z < 0) && y > -0.3), "#211c2c", o),
      ...[[-0.3, 0.5], [0.05, 0.58], [0.34, 0.47]].map(([x, y], k) => part(new ConeGeometry(0.15, 0.4, 5).rotateZ(-x * 1.6).translate(x, y, -0.06 - k * 0.02), "#211c2c", o)),
    ];
  },
  function zetsu(seat) {
    const o = { seat, glow: 0.04 };
    const pts = [[0, -0.75]];
    for (let k = 0; k <= 8; k++) {
      const a = -1.25 + (k / 8) * 2.5;
      const at = (r, t) => [Math.cos(t) * r * 0.62, Math.sin(t) * r * 0.95];
      pts.push(at(1, a), at(1.2, a + 0.05), at(1, a + 0.2));
    }
    pts.push([0.05, 1.22]);
    const out = [];
    for (const s of [1, -1]) {
      const leaf = extrude(pts.map(([x, y]) => [x * s, y]), 0.12, 0.035);
      const green = part(leaf, (x, y, z, was, c) => c.set(z > 0.02 && Math.hypot(x - s * 0.22, y * 0.6) < 0.27 ? "#8e3048" : "#3f6e34"), o);
      const rib = part(tube([[0, -0.7, 0.11], [s * 0.3, -0.1, 0.12], [s * 0.28, 0.5, 0.11], [s * 0.05, 1.15, 0.08]], 0.035, 0.8, 10, 5), "#a9c95a", o);
      out.push(...move([green, rib], new Matrix4().makeRotationY(s * 0.16).scale(new Vector3(0.74, 0.74, 1)).setPosition(s * 0.46, 0.06, -0.18)));
    }
    return out;
  },
  function orochimaru(seat) {
    const c = "#221c30", o = { seat, gloss: 0.6 };
    const out = [part(hair(0.04, (x, y, z) => y > 0.3 - x * x * 0.4 || (z < 0.1 && y > -0.35)), c, o)];
    for (const s of [1, -1]) {
      out.push(part(tube([[s * 0.1, 0.5, 0.18], [s * 0.48, 0.28, 0.24], [s * 0.6, -0.2, 0.14], [s * 0.66, -0.7, 0.14], [s * 0.6, -1.2, 0.34]], 0.17, 0.85), c, o));
      const a = onSkull(s * 0.3, -0.02, 0.95, 0.015), b = onSkull(s * 0.22, -0.3, 0.93, 0.015);
      out.push(part(tube([[a.x, a.y, a.z], [a.x * 0.8, (a.y + b.y) / 2, a.z + 0.02], [b.x, b.y, b.z]], 0.026, 0.7, 6, 4), "#8a3fc0", { seat, glow: 0.3 }));
    }
    return out;
  },
];

function bodyParts(i, seat) {
  const o = { seat };
  if (i === 3 || i === 0) return [];
  if (i === 5) {
    const out = [part(ball(0.82, 0, 0.98, -0.34, 1.18, 0.92, 0.8, 16, 10), "#7a5a3c", o)];
    for (const [x, y] of [[-0.7, 1.45], [0.7, 1.45], [-0.95, 0.95], [0.95, 0.95], [-0.4, 1.68], [0.4, 1.68]]) out.push(part(new ConeGeometry(0.13, 0.36, 5).rotateZ(-x * 0.9).translate(x, y, -0.45), "#cbb896", o));
    const path = [[0.2, 1.1, -0.95], [0.75, 1.9, -0.95], [0.9, 2.6, -0.55], [0.72, 2.95, -0.05], [0.5, 2.78, 0.3]].map((p) => new Vector3(...p));
    const curve = new CatmullRomCurve3(path);
    for (let k = 0; k < 9; k++) {
      const p = curve.getPointAt(k / 9);
      out.push(part(ball(0.19 - k * 0.011, p.x, p.y, p.z), "#8a6844", { seat, gloss: 0.5 }));
    }
    out.push(part(new ConeGeometry(0.1, 0.42, 6).rotateX(Math.PI * 0.82).translate(0.46, 2.56, 0.44), "#d7deea", { seat, gloss: 1 }));
    return out;
  }
  if (i === 6) {
    const out = [part(new CylinderGeometry(0.05, 0.05, 2.7, 7).translate(0.98, 1.35, 0.2), "#4a3440", o)];
    const blade = [[0, 0.09], [0.35, 0.2], [0.72, 0.1], [0.98, -0.3], [0.62, -0.02], [0.32, 0.02], [0, -0.07]];
    for (const [k, y] of [2.66, 2.22, 1.78].entries()) {
      out.push(part(extrude(blade, 0.07, 0.015).scale(1 - k * 0.12, 1 - k * 0.12, 1).translate(0.98, y, 0.2), "#d8253c", { seat, gloss: 1, glow: 0.12 }));
      out.push(part(ball(0.085, 0.98, y, 0.2), "#b9c0cc", { seat, gloss: 1 }));
    }
    return out;
  }
  if (i === 10) {
    const coil = [[-0.62, 0.55, 0.35], [0.05, 0.62, 0.72], [0.66, 0.78, 0.2], [0.3, 0.98, -0.55], [-0.5, 1.06, -0.2], [-0.52, 1.14, 0.38], [-0.82, 1.45, 0.42], [-0.84, 1.82, 0.5]];
    return [
      part(tube(coil, 0.11, 0, 30, 6), (x, y, z, was, c) => c.set(Math.sin((x + y * 2 + z) * 16) > 0.55 ? "#7d6a9c" : "#d8d2c0"), o),
      part(ball(0.17, -0.83, 1.9, 0.58, 0.9, 0.7, 1.25), "#d8d2c0", o),
      part(ball(0.035, -0.92, 1.95, 0.72), "#ffd83a", { seat, glow: 1.4 }),
      part(ball(0.035, -0.74, 1.95, 0.72), "#ffd83a", { seat, glow: 1.4 }),
      part(tube([[-0.83, 1.86, 0.78], [-0.83, 1.82, 0.93], [-0.78, 1.8, 1.02]], 0.022, 0.6, 5, 4), "#e0445c", { seat, glow: 0.3 }),
    ];
  }
  return [];
}

export function statue(i, D) {
  const seat = i;
  const head = headParts(i, D, seat);
  const low = i === 5; // the puppet hunches
  move(head, new Matrix4().makeRotationX(low ? 0.16 : 0.04).setPosition(0, HEAD_Y - (low ? 0.14 : 0), low ? 0.2 : 0.05));
  const flippers = [1, -1].map((s) => part(D.flipper.clone().scale(0.95, 1.25, 1.1).rotateY(-Math.PI / 2 + s * 0.5).translate(s * 0.34, 0.07, 0.58), stone, { seat }));
  return head.concat(flippers, bodyParts(i, seat));
}

// The cloak: hem to high collar, in its own unwrapped metres (angle round, length up) so the clouds never stretch.
const PROFILE = [[0.02, 0.86], [0.2, 0.83], [0.46, 0.72], [0.74, 0.62], [0.98, 0.54], [1.12, 0.46], [1.2, 0.46]];
export function cloak(i) {
  const AROUND = 30;
  const rows = PROFILE.length + 4;
  const pos = [], uv = [], rad = [], edge = [];
  for (let c = 0; c <= AROUND; c++) {
    const th = -Math.PI + (c / AROUND) * Math.PI * 2;
    const front = (1 - Math.cos(th)) / 2;
    const top = 1.34 + 0.36 * front - 0.13 * Math.max(0, 1 - Math.abs(th) / 0.34);
    const sleeve = Math.exp(-(((Math.abs(th) - 1.45) / 0.34) ** 2));
    let len = 0, prev = null;
    for (let k = 0; k < rows; k++) {
      let y, r;
      if (k < PROFILE.length) {
        [y, r] = PROFILE[k];
        const low = Math.max(0, 1 - y / 0.9);
        r *= 1 + 0.045 * Math.sin(th * 9 + i) * low;
        r += 0.11 * sleeve * Math.max(0, 1 - Math.abs(y - 0.62) / 0.5);
        if (i === 5) r *= 1.08;
      } else {
        const t = (k - PROFILE.length + 1) / 4;
        y = 1.2 + (top - 1.2) * t;
        r = 0.46 + 0.17 * Math.pow(t, 0.8);
      }
      if (prev) len += Math.hypot(y - prev[0], r - prev[1]);
      prev = [y, r];
      pos.push(Math.sin(th) * r, y, Math.cos(th) * r);
      uv.push(th, len);
      rad.push(r);
      edge.push(k / (rows - 1));
    }
  }
  const index = [];
  for (let c = 0; c < AROUND; c++) {
    for (let k = 0; k < rows - 1; k++) {
      const a = c * rows + k, b = a + rows;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute("aR", new BufferAttribute(new Float32Array(rad), 1));
  g.setAttribute("aEdge", new BufferAttribute(new Float32Array(edge), 1));
  return clothPart(g, SEATS[i].glow, i);
}

export function clothPart(g, color, seat) {
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) col.set([color.r, color.g, color.b], k * 3);
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.setAttribute("aSeat", new BufferAttribute(new Float32Array(n).fill(seat), 1));
  return g;
}

export function statues() {
  const D = buildSealD(0.4);
  const solid = [], cloth = [];
  SEATS.forEach(({ x, z, face, s }, i) => {
    const m = new Matrix4().makeRotationY(face).scale(new Vector3(s, s, s)).setPosition(x, BASE, z);
    solid.push(...move(statue(i, D), m));
    cloth.push(cloak(i).applyMatrix4(m));
  });
  return { solid, cloth, D };
}

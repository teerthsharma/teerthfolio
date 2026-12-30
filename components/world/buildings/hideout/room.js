// The cavern round the ring: a rock wall leaning in over the north, its ribs, banners and paper lanterns, the plinths, and
// behind the head of the ring the twelfth seat. All in hall-local metres; the south side stays open for the camera.

import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, IcosahedronGeometry,
  LatheGeometry, Matrix4, PlaneGeometry, RingGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { PIVOT } from "../../seal/variants/D-parts";
import { KIND, hash, join, mirrorX, move, part } from "./parts";
import { LAMPS, NORTH, SEATS, polar } from "./seats";
import { BASE, clothPart, protector } from "./statues";

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const SPAN = 2.78; // rad each side of north
const height = (d) => 6.6 - 5.6 * smooth(1.35, 2.75, d);
const radius = (d, v) => 5.55 - 0.32 * v * v;

function wall() {
  const A = 46, H = 9;
  const pts = [];
  for (let i = 0; i <= A; i++) {
    const off = -SPAN + (i / A) * SPAN * 2;
    const d = Math.abs(off), col = [];
    for (let k = 0; k <= H + 1; k++) {
      const v = Math.min(1, k / H);
      const bump = k === 0 || i === 0 || i === A ? 0 : (hash(i * 13 + k * 71) - 0.5) * 0.5;
      const [x, z] = polar(NORTH + off, radius(d, v) + bump + (k > H ? 0.8 : 0));
      col.push([x, v * height(d) * (k > 0 && k < H ? 1 + (hash(i * 7 + k * 31) - 0.5) * 0.1 : 1), z]);
    }
    pts.push(col);
  }
  const pos = [];
  for (let i = 0; i < A; i++) {
    for (let k = 0; k <= H; k++) {
      const a = pts[i][k], b = pts[i + 1][k], c = pts[i + 1][k + 1], e = pts[i][k + 1];
      pos.push(...a, ...e, ...b, ...b, ...e, ...c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  // the camera is inside: the faces must look at the middle
  const n = g.attributes.normal, p = g.attributes.position;
  if (n.getX(24) * p.getX(24) + n.getZ(24) * p.getZ(24) > 0) {
    for (let t = 0; t < pos.length; t += 9) for (let k = 0; k < 3; k++) [pos[t + 3 + k], pos[t + 6 + k]] = [pos[t + 6 + k], pos[t + 3 + k]];
    p.array.set(pos);
    g.computeVertexNormals();
  }
  const bands = ["#382236", "#4c2b36", "#2e1f38", "#412638", "#291c34"].map((c) => new Color(c));
  const MOONLIT = new Color("#7d7aa8");
  let face = -1;
  return part(g, (x, y, z, was, out) => {
    const t = Math.floor(++face / 3);
    out.copy(bands[Math.abs(Math.floor(y * 1.15 + Math.sin(Math.atan2(z, x) * 3) * 0.8)) % bands.length]);
    // moonlight lies on the rock at head height, so every head has something lighter behind it
    out.lerp(MOONLIT, 0.75 * smooth(0.2, 1.4, y) * (1 - smooth(2.4, 4.2, y)) * (1 - smooth(0, 2.6, z))).multiplyScalar((0.82 + 0.36 * hash(t)) * (1 - 0.45 * smooth(2.8, 6.2, y)));
  });
}

const curveTube = (points, r, seg, radial) => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), seg, r, radial);

function ribs() {
  const out = [];
  for (let k = 0; k < 5; k++) {
    for (const s of [1, -1]) {
      const d = k * 0.5 + 0.25, off = s * d, h = height(d);
      const at = (r, y) => { const [x, z] = polar(NORTH + off, r); return [x, y, z]; };
      const reach = d > 2 ? 0.55 : 0; // low ribs stay against the wall
      const path = [at(5.3, 0), at(5.12, h * 0.34), at(4.95 + reach * 0.4, h * 0.68), at(4.55 + reach, h * 0.92), at(3.9 + reach * 2, h + 0.1)];
      out.push(part(curveTube(path, 0.2, 12, 5), "#54384a"));
      const [x, z] = polar(NORTH + off, 5.22);
      out.push(part(new CylinderGeometry(0.3, 0.42, 0.34, 6).translate(x, 0.17, z), "#664a5c"));
    }
  }
  for (let k = 0; k < 22; k++) {
    const off = -SPAN + 0.1 + (k / 21) * (SPAN * 2 - 0.2);
    const [x, z] = polar(NORTH + off, 5.2 + hash(k) * 0.2);
    const r = 0.22 + hash(k + 40) * 0.3;
    out.push(part(new IcosahedronGeometry(r, 0).scale(1, 0.7 + hash(k + 9) * 0.9, 1).rotateY(k * 2.1).translate(x, r * 0.35, z), k % 3 ? "#3c2a44" : "#543a4a"));
  }
  return out;
}

function plinths() {
  const out = [];
  SEATS.forEach(({ x, z, face }, i) => {
    const m = new Matrix4().makeRotationY(face).setPosition(x, 0, z);
    const set = [
      part(new CylinderGeometry(0.9, 0.99, BASE, 12).translate(0, BASE / 2, 0), "#5b4a6a", { seat: i }),
      part(new TorusGeometry(0.93, 0.028, 3, 20).rotateX(Math.PI / 2).translate(0, BASE - 0.02, 0), SEATS[i].glow, { seat: i, glow: 0.7 }),
      part(new PlaneGeometry(1.06, 0.29).rotateX(-0.62).translate(0, 0.19, 1.03), "#6d5a3c", { gloss: 0.6 }),
    ];
    const plate = new PlaneGeometry(1, 0.23);
    const uv = plate.attributes.uv;
    for (let n = 0; n < uv.count; n++) uv.setY(n, 1 - (i + 1 - uv.getY(n)) / SEATS.length);
    set.push(part(plate.rotateX(-0.62).translate(0, 0.198, 1.042), "#b4aa9c", { kind: KIND.plate }));
    out.push(...move(set, m));
  });
  return out;
}

const paperProfile = [[0.1, -0.32], [0.22, -0.26], [0.29, -0.13], [0.31, 0], [0.29, 0.13], [0.22, 0.26], [0.1, 0.32]].map(([r, y]) => new Vector2(r, y));
export const paper = () => new LatheGeometry(paperProfile, 10);

function lanterns() {
  const out = [];
  LAMPS.forEach(({ x, y, z, stands }, i) => {
    const o = { seat: i };
    const set = [
      part(paper(), (px, py, pz, was, c) => c.set(Math.abs(py) > 0.29 || Math.abs(Math.abs(py) - 0.13) < 0.02 || Math.abs(py) < 0.02 ? "#c23612" : "#ff8a3c"), { ...o, glow: 1.25, gloss: -1 }),
      part(new CylinderGeometry(0.14, 0.14, 0.09, 8).translate(0, 0.35, 0), "#24161e", o),
      part(new CylinderGeometry(0.13, 0.13, 0.08, 8).translate(0, -0.35, 0), "#24161e", o),
      stands
        ? part(new CylinderGeometry(0.22, 0.28, 0.24, 8).translate(0, -0.5, 0), "#5b4464", o)
        : part(new ConeGeometry(0.07, 0.34, 7).translate(0, -0.56, 0), "#c4182c", { ...o, glow: 0.25 }),
      ...(stands ? [] : [part(new CylinderGeometry(0.014, 0.014, 3.4, 4).translate(0, 2.08, 0), "#3b2a30", o)]),
    ];
    out.push(...move(set, new Matrix4().makeTranslation(x, y, z)));
  });
  return out;
}

export const SHRINE = { y: 3.42, z: -5.05 };

// a point of the cushion from a unit box: a square pillow, thin at its seams, corners pulled out, dented where a seal would sit
function pillow(u, v, w) {
  const puff = 0.25 + 0.75 * Math.sqrt((1 - u ** 4) * (1 - w ** 4)), dent = 1 - 0.65 * Math.exp(-3.5 * (u * u + w * w));
  return [u * 0.88 * (1 - 0.13 * (1 - w * w)), v * puff * (v > 0 ? 0.32 * dent : 0.15), w * 0.68 * (1 - 0.15 * (1 - u * u))];
}
function cushion(y, z) {
  const g = new BoxGeometry(2, 2, 2, 10, 1, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...pillow(p.getX(i), p.getY(i), p.getZ(i)));
  g.computeVertexNormals();
  const deep = new Color("#5c0a18"), top = new Color("#d92f3d");
  const seam = [];
  for (let k = 0; k < 32; k++) {
    const a = ((k % 8) / 8) * 2 - 1;
    seam.push(new Vector3(...pillow(...[[a, 0, -1], [1, 0, a], [-a, 0, 1], [-1, 0, -a]][k >> 3])));
  }
  const gold = { gloss: 1 };
  const out = [
    part(g, (px, py, pz, was, c) => c.copy(deep).lerp(top, smooth(0.15, 0.75, Math.hypot(px / 0.88, pz / 0.68))), { glow: 0.12 }),
    part(new TubeGeometry(new CatmullRomCurve3(seam, true), 64, 0.036, 5, true), "#f0b63e", gold),
    part(new SphereGeometry(0.11, 10, 6).scale(1, 0.6, 1).translate(...pillow(0, 1, 0)), "#ffc64a", gold), // the button that holds the dent
  ];
  for (const s of [1, -1]) {
    for (const t of [1, -1]) {
      out.push(part(new SphereGeometry(0.1, 8, 6).translate(s * 0.88, 0, t * 0.68), "#f0b63e", gold), part(new ConeGeometry(0.14, 0.36, 8).translate(s * 0.91, -0.23, t * 0.68), "#ffc64a", gold));
    }
  }
  // tipped toward the lens, which would otherwise see it edge on
  return move(out, new Matrix4().makeRotationX(0.5).setPosition(0, y, z));
}

function shrine(D) {
  const { y, z } = SHRINE;
  const out = [
    part(new CircleGeometry(1.08, 32).translate(0, y + 0.72, z - 0.22), "#120d22"),
    part(new TorusGeometry(1.14, 0.15, 6, 34).translate(0, y + 0.72, z - 0.15), "#8d6c7e"),
    part(new CylinderGeometry(0.95, 0.72, 0.26, 18).translate(0, y - 0.28, z), "#b08fa0"),
    part(new TorusGeometry(0.95, 0.04, 5, 36).rotateX(Math.PI / 2).translate(0, y - 0.15, z), "#f0b63e", { gloss: 1 }),
    part(new ConeGeometry(0.66, 0.6, 9).rotateX(Math.PI).translate(0, y - 0.71, z - 0.1), "#5b4464"),
    ...cushion(y + 0.04, z + 0.12),
    part(new TorusGeometry(0.9, 0.034, 4, 36).translate(0, y + 0.72, z - 0.12), "#ffc64a", { glow: 0.25 }),
  ];

  // the twelfth: the pup itself, gold, its protector unscratched
  const o = { seat: 11, kind: KIND.twelfth, pivot: [0, y + 0.2, z + 0.15] };
  const GOLD = "#f4b63a";
  const gold = (px, py, pz, was, c) => c.set(GOLD).multiplyScalar(0.55 + 0.55 * (was.r * 0.21 + was.g * 0.72 + was.b * 0.07));
  const g = (geo, color = gold, extra = {}) => part(geo, color, { ...o, gloss: 1, ...extra });
  const head = (geo) => geo.clone().translate(...PIVOT.head);
  const eyes = (geo) => geo.clone().translate(PIVOT.head[0], PIVOT.head[1] + D.eyePivot[1], PIVOT.head[2] + D.eyePivot[2]);
  const flipper = D.flipper.clone().rotateZ(-0.3).rotateY(-0.5).translate(...PIVOT.shoulder);
  const pup = [
    g(D.body.clone().translate(...PIVOT.rear)),
    g(head(D.head)),
    g(flipper),
    g(D.tail.clone().translate(...PIVOT.tail)),
    part(eyes(D.lenses), "#14101c", { ...o }),
    part(eyes(D.glints), "#ffffff", { ...o, glow: 1.6 }),
    ...protector(11, false, o).map((p) => p.translate(...PIVOT.head)),
  ];
  pup.push(mirrorX(pup[2]));
  move(pup, new Matrix4().makeRotationY(0.22).scale(new Vector3(0.8, 0.8, 0.8)).setPosition(-0.08, y + 0.17, z + 0.1));
  return out.concat(pup);
}

const BANNER_AT = [0.5, 1, 1.5, 2];
export function banners() {
  const cloth = [], rods = [];
  for (const d of BANNER_AT) {
    for (const s of [1, -1]) {
      const top = Math.min(4.5, height(d) - 0.35), len = Math.min(1.8, top - 1.55);
      const [x, z] = polar(NORTH + s * d, 5.02);
      const m = new Matrix4().makeRotationY(Math.atan2(-x, -z)).setPosition(x, top - len / 2, z);
      const g = new PlaneGeometry(0.82, len, 2, 6);
      const uv = g.attributes.uv;
      for (let n = 0; n < uv.count; n++) uv.setXY(n, (uv.getX(n) - 0.5) * 0.82, (uv.getY(n) - 0.5) * len);
      g.setAttribute("aR", new BufferAttribute(new Float32Array(uv.count).fill(-1), 1));
      g.setAttribute("aEdge", new BufferAttribute(new Float32Array(uv.count), 1));
      cloth.push(clothPart(g, new Color(0, 0, 0), -1).applyMatrix4(m).toNonIndexed());
      for (const y of [len / 2, -len / 2]) rods.push(part(new CylinderGeometry(0.045, 0.045, 0.98, 6).rotateZ(Math.PI / 2).translate(0, y, 0.02), "#2a1a24").applyMatrix4(m));
    }
  }
  return { cloth, rods };
}

export function room(D) {
  return [wall(), ...ribs(), ...plinths(), ...lanterns(), ...shrine(D), ...banners().rods];
}

export function floor() {
  const disc = new RingGeometry(0.001, 5.62, 64, 11).rotateX(-Math.PI / 2).translate(0, 0.035, 0);
  const way = new PlaneGeometry(3.1, 2.2, 4, 6).rotateX(-Math.PI / 2).translate(0, 0.028, 6);
  return join([disc, way]);
}

// every mote in one draw: [type, seat, phase, size] and a colour (shaders.js moves them)
export function motes() {
  const pos = [], data = [], col = [];
  const add = (p, type, seat, phase, size, color) => {
    pos.push(...p);
    data.push(type, seat, phase, size);
    col.push(color.r, color.g, color.b);
  };
  LAMPS.forEach(({ x, y, z }, i) => add([x, y, z], 0, i, hash(i), 1.7, new Color("#ff7a35").lerp(SEATS[i].glow, 0.3)));
  SEATS.forEach(({ x, z, glow }, i) => {
    for (let k = 0; k < 16; k++) add([x + (hash(i * 31 + k) - 0.5) * 1.3, 0.3 + hash(k + i) * 0.5, z + (hash(i * 17 + k * 3) - 0.3) * 0.9], 1, i, hash(i * 50 + k * 7), 0.07 + hash(k * 9 + i) * 0.07, glow);
  });
  const dust = new Color("#ffcf9a");
  for (let k = 0; k < 150; k++) {
    const [x, z] = polar(hash(k) * 6.283, Math.sqrt(hash(k + 500)) * 4.6);
    add([x, 0.3 + hash(k + 900) * 3.8, z], 2, 0, hash(k + 77), 0.035 + hash(k + 3) * 0.045, dust);
  }
  const gold = new Color("#ffc84e");
  for (let k = 0; k < 28; k++) add([0, SHRINE.y + 0.72, SHRINE.z - 0.05], 3, 11, k / 28, k % 4 ? 0.1 : 0.22, gold);
  add([0, SHRINE.y + 0.72, SHRINE.z - 0.1], 0, 11, 0.3, 3.2, gold);
  const night = new Color("#7fb6ff"), pink = new Color("#ff5a70");
  for (let k = 0; k < 50; k++) {
    const [x, z] = polar(hash(k + 40) * 6.283, Math.sqrt(hash(k + 41)));
    add([x * 1.2, 0.05, z * 0.9], 4, 0, hash(k + 42), 0.05 + hash(k + 43) * 0.08, k % 3 ? night : pink);
  }
  add([0, SHRINE.y + 0.3, SHRINE.z + 0.4], 5, 11, 0, 1.15, new Color("#ff9a48"));
  const flake = new Color("#ffe4ee");
  for (let k = 0; k < 25; k++) {
    const [x, z] = polar(hash(k + 70) * 6.283, 1.6 + hash(k + 71) * 2.2);
    add([x, 1.2 + hash(k + 72) * 1.8, z], 6, k, k / 25, 0.1 + hash(k + 73) * 0.05, flake);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("aData", new BufferAttribute(new Float32Array(data), 4));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  return g;
}


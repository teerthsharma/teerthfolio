// The palm coast's shapes, all vertex-coloured: one mesh of everything that stands still, one of the lit windows,
// and the few pieces that are instanced or move. Plain three, so scripts/check-world.mjs can count the triangles.
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, OctahedronGeometry, Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PIER, VILLAS } from "../../../../lib/world/coast.js";
import { BALL, CABANAS, CHAIR, HEDGES, LOUNGERS, PALMS, SHELLS, TOWEL, UMBRELLAS } from "../../../../lib/world/coast-props.js";
import { heightAt } from "../../../../lib/world/terrain.js";

export const TINT = ["#ff7f70", "#5fd6b0", "#ffd54a"];
const WHITE = "#fff8ee", CREAM = "#ffedcb", PINK = "#ffb3ab", TERRA = "#cf5f3c", TERRA_HI = "#f08c5c";
const WOOD = "#c89060", WOOD_DARK = "#8f603f", GLASS = "#3f7486", DARK = "#2a2c42", REVEAL = "#9c4a2e";
const PANE = 0.31; // half-width of the lit window inside its reveal
export const TRUNK_BEND = 1.2, TRUNK_TOP = 5;

function painted(geo, hex, hex2) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const p = g.attributes.position, a = new Color(hex), col = new Float32Array(p.count * 3);
  if (hex2) g.computeBoundingBox();
  const b = hex2 && new Color(hex2), c = new Color();
  for (let i = 0; i < p.count; i++) {
    c.copy(a);
    if (b) c.lerp(b, (p.getY(i) - g.boundingBox.min.y) / (g.boundingBox.max.y - g.boundingBox.min.y || 1));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}
const merged = (parts) => {
  for (const p of parts) p.deleteAttribute("normal");
  const g = mergeGeometries(parts);
  g.computeVertexNormals();
  return g;
};
const box = (w, h, d, x, y, z, hex, hex2) => painted(new BoxGeometry(w, h, d).translate(x, y, z), hex, hex2);
const soft = (w, h, d, x, y, z, hex, hex2, r = 0.14) => painted(new RoundedBoxGeometry(w, h, d, 1, r).translate(x, y, z), hex, hex2);
const post = (r0, r1, h, x, y, z, hex, sides = 6) => painted(new CylinderGeometry(r1, r0, h, sides).translate(x, y + h / 2, z), hex);
const tris = (list, hex) => {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(list.flat(2), 3));
  return painted(g, hex);
};
const both = (a, b, c) => [[a, b, c], [a, c, b]];
const stand = (parts, x, z, yaw = 0) => merged(parts).rotateY(yaw).translate(x, heightAt(x, z), z);

function arch(w, h, x, z, hex) {
  const s = new Shape().moveTo(-w, 0).lineTo(w, 0).lineTo(w, h).absarc(0, h, w, 0, Math.PI, false).lineTo(-w, 0);
  return painted(new ShapeGeometry(s, 5).translate(x, 0.22, z), hex);
}
const archTrim = (w, h, x, z, hex, t = 0.09) => [
  painted(new TorusGeometry(w + t * 0.8, t, 4, 8, Math.PI).translate(x, 0.22 + h, z), hex),
  box(t * 1.6, h, t * 2, x - w - t * 0.8, 0.22 + h / 2, z, hex),
  box(t * 1.6, h, t * 2, x + w + t * 0.8, 0.22 + h / 2, z, hex),
];
const hipRoof = (w, d, h, x, y, z) => painted(new ConeGeometry(Math.SQRT2, h, 4).rotateY(Math.PI / 4).scale(w / 2, 1, d / 2).translate(x, y + h / 2, z), TERRA, TERRA_HI);

// A low villa facing the camera: three arches on a plinth, a terracotta hip roof, a little tower on one side.
const VILLA = [{ wall: PINK, trim: CREAM, lit: 0, side: 1 }, { wall: CREAM, trim: PINK, lit: 2, side: -1 }, { wall: PINK, trim: WHITE, lit: 2, side: 1 }];
const ARCH_X = [-1.25, 0, 1.25];
function villa(v) {
  const { wall, trim, lit, side } = VILLA[v];
  const parts = [
    soft(4.6, 0.24, 3.1, 0, 0.12, 0, CREAM),
    soft(4.3, 2.3, 2.7, 0, 1.35, 0, wall, undefined, 0.18),
    soft(4.6, 0.2, 3, 0, 2.55, 0, trim, undefined, 0.08),
    hipRoof(4.9, 3.3, 1.05, 0, 2.63, 0),
    box(2.4, 0.1, 0.14, 0, 3.68, 0, TERRA),
    soft(1.3, 1.5, 1.3, side * 1.35, 3.3, -0.45, wall),
    soft(1.5, 0.16, 1.5, side * 1.35, 4.1, -0.45, trim, undefined, 0.06),
    hipRoof(1.75, 1.75, 0.75, side * 1.35, 4.18, -0.45),
    painted(new IcosahedronGeometry(0.13, 0).translate(side * 1.35, 5.05, -0.45), "#ffd54a"),
    box(0.34, 0.62, 0.05, side * 1.35, 3.45, 0.22, GLASS),
    box(0.3, 0.55, 0.3, -side * 1.3, 3.35, -0.5, trim),
  ];
  ARCH_X.forEach((x, i) => {
    if (i !== lit) parts.push(arch(0.36, i === 1 ? 1.1 : 0.85, x, 1.37, i === 1 ? WOOD_DARK : GLASS));
    parts.push(...archTrim(i === lit ? 0.4 : 0.36, i === 1 ? 1.1 : 0.85, x, 1.39, trim));
  });
  // the lit window's dark reveal and its cross bar
  const x = ARCH_X[lit];
  parts.push(...archTrim(PANE - 0.01, 0.85, x, 1.39, REVEAL, 0.045), box(0.035, 1.14, 0.03, x, 0.79, 1.4, REVEAL), box(2 * PANE, 0.035, 0.03, x, 0.93, 1.4, REVEAL));
  for (const x of [-1.9, 1.9]) {
    parts.push(post(0.16, 0.24, 0.34, x, 0.24, 1.62, TERRA), painted(new IcosahedronGeometry(0.26, 0).translate(x, 0.74, 1.62), "#3fa06a", "#8ad27c"));
    parts.push(painted(new IcosahedronGeometry(0.09, 0).translate(x + 0.1, 0.94, 1.76), "#ff5f9e"));
  }
  parts.push(box(1.1, 0.1, 0.55, 0, 0.05, 1.75, WHITE));
  return parts;
}

function cabana(hex) {
  const parts = [soft(2.2, 0.16, 2, 0, 0.08, 0, WOOD, undefined, 0.05), soft(1.3, 0.3, 0.55, 0, 0.3, -0.35, WHITE, undefined, 0.08), box(0.45, 0.04, 0.58, 0.25, 0.47, -0.35, hex)];
  for (let i = 0; i < 8; i++) parts.push(box(0.24, 1.7, 0.1, -0.84 + i * 0.24, 1.01, -0.74, i % 2 ? WHITE : hex));
  for (let i = 0; i < 6; i++) for (const s of [-0.95, 0.95]) parts.push(box(0.1, 1.7, 0.25, s, 1.01, -0.66 + i * 0.25, i % 2 ? WHITE : hex));
  for (const s of [-1, 1]) {
    parts.push(tris(both([s * 0.95, 1.86, 0.74], [s * 0.2, 1.86, 0.74], [s * 0.82, 0.8, 0.76]), s < 0 ? hex : WHITE));
    parts.push(tris(both([s * 0.95, 1.86, 0.74], [s * 0.82, 0.8, 0.76], [s * 0.98, 0.16, 0.74]), s < 0 ? WHITE : hex));
  }
  const apex = [0, 2.85, 0];
  const rim = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [Math.cos(a) * 1.5, 1.86, Math.sin(a) * 1.3]; });
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % 8], shade = i % 2 ? WHITE : hex;
    parts.push(tris([[apex, q, p]], shade), tris(both(p, q, [(p[0] + q[0]) / 2, 1.62, (p[2] + q[2]) / 2]), shade));
  });
  parts.push(post(0.03, 0.03, 0.55, 0, 2.8, 0, WOOD_DARK, 4), tris(both([0, 3.35, 0], [0, 3.05, 0], [0.55, 3.2, 0]), hex));
  return parts;
}

const BACK = 0.82;
function lounger(hex) {
  const back = (w, t, len, lift, hex) => painted(new BoxGeometry(w, t, len).translate(0, lift, -len / 2).rotateX(BACK).translate(0, 0.42, -0.35), hex);
  const parts = [soft(0.86, 0.12, 1.45, 0, 0.36, 0.36, WHITE, undefined, 0.05), back(0.86, 0.12, 1.05, 0, WHITE)];
  for (const x of [-0.36, 0.36]) for (const z of [-0.25, 0.98]) parts.push(box(0.09, 0.32, 0.09, x, 0.16, z, WOOD_DARK));
  [hex, WHITE, hex].forEach((c, i) => parts.push(box(0.22, 0.04, 1.4, (i - 1) * 0.22, 0.44, 0.36, c), back(0.22, 0.04, 1, 0.08, c)));
  return parts;
}

// the penguin takes it easy: the island's own body (Penguins.jsx), leaning back in shades
function bather({ body, flipper }, rim) {
  const b = body.clone();
  b.deleteAttribute("uv");
  b.deleteAttribute("normal");
  const p = b.attributes.position, col = b.attributes.color, dark = new Color(DARK);
  for (let i = 0; col && i < p.count; i++) if (p.getY(i) > 0.77 || Math.abs(p.getX(i)) > 0.2) col.setXYZ(i, dark.r, dark.g, dark.b);
  const parts = [b];
  for (const s of [-1, 1]) {
    const f = flipper.clone().rotateZ(s * 0.55).translate(s * 0.3, 0.62, 0);
    f.deleteAttribute("uv");
    f.deleteAttribute("normal");
    parts.push(f.index ? f.toNonIndexed() : f);
    parts.push(painted(new CylinderGeometry(0.1, 0.1, 0.03, 10).rotateX(Math.PI / 2).translate(s * 0.115, 0.81, 0.3), DARK));
    parts.push(painted(new TorusGeometry(0.103, 0.022, 4, 10).translate(s * 0.115, 0.81, 0.31), rim));
  }
  parts.push(box(0.05, 0.025, 0.02, 0, 0.83, 0.32, rim));
  const g = merged(parts).scale(1.25, 1.2, 1.25).rotateX(-(Math.PI / 2 - BACK)).translate(0, 0.46, -0.22);
  const feet = [-0.15, 0.15].map((x) => painted(new IcosahedronGeometry(0.1, 0).scale(1, 0.55, 1.5).translate(x, 0.5, 0.18), "#ffb23e"));
  return [g, ...feet];
}

// a clipped run on a darker foot, flowers in threes along its top edge, a topiary ball at its outer end
function hedge(len, end, i) {
  const parts = [soft(len + 0.08, 0.16, 0.9, 0, 0.08, 0, "#23704a", undefined, 0.04), soft(len, 0.52, 0.76, 0, 0.36, 0, "#2f8a58", "#86d07a", 0.1)];
  const n = Math.max(2, Math.floor(len / 0.75));
  for (let k = 0; k < n; k++) {
    const x = ((k + 0.5) / n - 0.5) * (len - 0.3) - end * 0.2, hex = [TINT[0], WHITE, TINT[2]][(k + i) % 3];
    for (const [dx, dz] of [[-0.075, 0.28], [0.075, 0.3], [0, 0.18]]) parts.push(painted(new OctahedronGeometry(0.085, 0).translate(x + dx, 0.63, dz), hex));
  }
  parts.push(painted(new IcosahedronGeometry(0.36, 1).translate(end * (len / 2 - 0.22), 0.88, 0), "#2f8a58", "#86d07a"));
  return parts;
}

// a striped towel flat on the sand
const towel = () => [-0.3, 0, 0.3].map((z, i) => box(1.5, 0.04, 0.3, 0, 0.03, z, i === 1 ? WHITE : TINT[1]));

function chair() {
  const parts = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.push(painted(new BoxGeometry(0.1, 1.75, 0.1).translate(0, 0.85, 0).rotateZ(x * 0.16).rotateX(-z * 0.16).translate(x * 0.68, 0, z * 0.62), WHITE));
  parts.push(soft(1.3, 0.14, 1.2, 0, 1.68, 0, TINT[0], undefined, 0.05), box(1.2, 0.75, 0.1, 0, 2.12, -0.52, WHITE), box(1.2, 0.18, 0.12, 0, 2.3, -0.52, TINT[0]));
  for (const x of [-0.56, 0.56]) parts.push(post(0.04, 0.04, 1.25, x, 1.7, -0.5, WHITE, 4));
  parts.push(painted(new ConeGeometry(1.1, 0.45, 8).translate(0, 3.15, -0.3), TINT[0]), painted(new ConeGeometry(0.55, 0.3, 8).translate(0, 3.35, -0.3), WHITE));
  for (let i = 0; i < 4; i++) parts.push(box(0.55, 0.07, 0.09, 0, 0.3 + i * 0.36, 0.92 - i * 0.09, WHITE));
  parts.push(painted(new TorusGeometry(0.26, 0.08, 5, 12).translate(0.45, 1.2, 0.68), TINT[0]));
  return parts;
}

function beachBall() {
  const g = painted(new SphereGeometry(0.45, 12, 8), WHITE); // two columns of faces a panel, so the stripes run straight
  const p = g.attributes.position, col = g.attributes.color, hues = [TINT[0], WHITE, TINT[2], WHITE, "#3b9dff", WHITE].map((h) => new Color(h));
  for (let t = 0; t < p.count; t += 3) {
    const a = Math.atan2(p.getZ(t) + p.getZ(t + 1) + p.getZ(t + 2), p.getX(t) + p.getX(t + 1) + p.getX(t + 2));
    const c = hues[Math.floor(((a + Math.PI) / (2 * Math.PI)) * 6) % 6];
    for (let k = 0; k < 3; k++) col.setXYZ(t + k, c.r, c.g, c.b);
  }
  return g.rotateX(0.4).translate(0, 0.45, 0); // a pole, where the stripes meet, faces the camera
}

function pier() {
  const [ax, az] = PIER.from, [bx, bz] = PIER.to, len = Math.hypot(bx - ax, bz - az), W = PIER.width;
  const parts = [];
  for (let s = 0.25, i = 0; s < len; s += 0.52, i++) parts.push(box(0.46, 0.1, W, s, 0.1, 0, i % 3 ? "#d9a676" : "#c48c5e"));
  for (const z of [-W / 2 + 0.12, W / 2 - 0.12]) parts.push(box(len, 0.16, 0.14, len / 2, 0.0, z, WOOD_DARK));
  for (let s = 0.3; s <= len; s += (len - 0.6) / 6) for (const z of [-W / 2, W / 2]) {
    parts.push(post(0.14, 0.12, 2.6, s, -2, z, WOOD_DARK), post(0.15, 0.15, 0.12, s, 0.6, z, WHITE));
  }
  return merged(parts).rotateY(-Math.atan2(bz - az, bx - ax)).translate(ax, 0, az);
}

export function solids(penguin) {
  const out = [...VILLAS.map(([x, z], i) => stand(villa(i), x, z)), ...CABANAS.map(([x, z, t]) => stand(cabana(TINT[t]), x, z))];
  LOUNGERS.forEach(([x, z, t, sat]) => out.push(stand([...lounger(TINT[t]), ...(sat ? bather(penguin, TINT[(t + 2) % 3]) : [])], x, z)));
  HEDGES.forEach(([x, z, yaw, len, end], i) => out.push(stand(hedge(len, end, i), x, z, yaw)));
  SHELLS.forEach(([x, z, yaw, t]) => out.push(stand([painted(new ConeGeometry(0.2, 0.1, 7, 1, false, -Math.PI / 2, Math.PI).translate(0, 0.05, 0), ["#ff9d8f", "#ffd9b0", "#f4a6d0"][t])], x, z, yaw)));
  out.push(stand(chair(), ...CHAIR), stand([beachBall()], ...BALL), stand(towel(), ...TOWEL, 0.3), pier());
  return merged(out);
}

// the lit panes, vertex-coloured for an unlit material: pale yellow in the middle falling to amber at the arch's edge
function pane(x0) {
  const h = 0.85, mid = h * 0.62, z = 1.38;
  const rim = [[-PANE, 0], [PANE, 0], ...Array.from({ length: 7 }, (_, i) => [Math.cos((i * Math.PI) / 6) * PANE, h + Math.sin((i * Math.PI) / 6) * PANE])];
  const inner = rim.map(([x, y]) => [x * 0.55, mid + (y - mid) * 0.62]);
  const hex = ["#fff8d0", "#fff1b8", "#ffc45a"].map((c) => new Color(c)), pos = [], col = [];
  const put = (p, c) => { pos.push(x0 + p[0], 0.22 + p[1], z); col.push(hex[c].r, hex[c].g, hex[c].b); };
  rim.forEach((a, i) => {
    const j = (i + 1) % rim.length, b = rim[j];
    put([0, mid], 0); put(inner[i], 1); put(inner[j], 1);
    put(inner[i], 1); put(a, 2); put(b, 2);
    put(inner[i], 1); put(b, 2); put(inner[j], 1);
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}
export function windows() {
  return merged(VILLAS.map(([x, z], v) => stand([pane(ARCH_X[VILLA[v].lit])], x, z)));
}

export function palmTrunk() {
  const g = new CylinderGeometry(0.14, 0.27, TRUNK_TOP, 6, 9, true).translate(0, TRUNK_TOP / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / TRUNK_TOP, ring = Math.round(t * 9) % 2 ? 1.16 : 0.94;
    p.setXYZ(i, p.getX(i) * ring + TRUNK_BEND * t * t, p.getY(i), p.getZ(i) * ring);
  }
  return merged([painted(g, "#a9774f", "#e0b886"), painted(new ConeGeometry(0.42, 0.4, 6, 1, true).translate(0, 0.2, 0), "#a9774f")]);
}

// [t along the frond, width]: whole near the heart, three notches cut into the outer half
const EDGE = [[0, 0.35], [0.14, 1], [0.5, 1], [0.64, 1.2], [0.65, 0.3], [0.77, 1.3], [0.78, 0.3], [0.89, 1.35], [0.9, 0.3], [1, 0]];

const SHADE_EDGE = [[0, 0.35], [0.14, 1], [0.78, 1.2], [1, 0]]; // flat on the sand, the notches are not seen

// eight drooping fronds, folded along the midrib, and three coconuts; the origin is the top of the trunk
export function palmCrown(edge = EDGE, nuts = 3) {
  const parts = [], c = new Color();
  for (let f = 0; f < 8; f++) {
    const a = (f / 8) * Math.PI * 2 + (f % 2) * 0.2, L = f % 2 ? 2.5 : 2.1, lift = f % 2 ? 0.75 : 1.15;
    const cx = Math.cos(a), cz = Math.sin(a), yellow = f === 1 || f === 6;
    const heart = new Color(yellow ? "#5ea568" : "#3f9f74"), tip = new Color(yellow ? "#cfe27e" : "#a8dd83");
    const at = ([t, k], side) => {
      const w = side * (t === 1 ? 0.02 : (0.5 * (1 - t) ** 0.55 + 0.05) * k);
      return [cx * L * t - cz * w, lift * Math.sin(t * 2.3) - 1.1 * t * t - (side ? 0.16 * Math.min(1, t * 5) : 0), cz * L * t + cx * w];
    };
    const pos = [], col = [];
    for (let i = 1; i < edge.length; i++) {
      const u = edge[i - 1], v = edge[i];
      for (const s of [-1, 1]) {
        const q = [at(u, 0), at(v, 0), at(v, s), at(u, s)], t = [u[0], v[0], v[0], u[0]];
        for (const k of s < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) {
          pos.push(...q[k]);
          c.copy(heart).lerp(tip, t[k]);
          col.push(c.r, c.g, c.b);
        }
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new Float32BufferAttribute(col, 3));
    parts.push(g);
  }
  for (let k = 0; k < nuts; k++) parts.push(painted(new OctahedronGeometry(0.21, 0).translate(Math.cos(k * 2.1) * 0.22, -0.16, Math.sin(k * 2.1) * 0.22), "#a87343"));
  return merged(parts);
}
export const palmShade = () => palmCrown(SHADE_EDGE, 0);

export function umbrella(hex) {
  const parts = [post(0.05, 0.05, 2.35, 0, 0, 0, WHITE, 5), painted(new IcosahedronGeometry(0.1, 0).translate(0, 2.55, 0), hex)];
  const apex = [0, 2.5, 0];
  for (let i = 0; i < 10; i++) {
    const ring = (k, r, y) => [Math.cos((k * Math.PI) / 5) * r, y, Math.sin((k * Math.PI) / 5) * r];
    const p = ring(i, 1.45, 2.02), q = ring(i + 1, 1.45, 2.02), m = ring(i + 0.5, 1.34, 1.86);
    parts.push(tris([[apex, m, p], [apex, q, m]], i % 2 ? WHITE : hex));
  }
  return merged(parts);
}

export function flamingo() {
  const pink = "#ff86ac", deep = "#f2598d";
  const neck = new CatmullRomCurve3([[0, 0.15, 0.55], [0, 0.65, 0.92], [0, 1.15, 0.66], [0, 1.45, 0.82]].map((v) => new Vector3(...v)));
  const parts = [
    painted(new TorusGeometry(0.66, 0.27, 6, 14).rotateX(Math.PI / 2).translate(0, 0.14, 0), pink, "#ffb1c8"),
    painted(new TubeGeometry(neck, 10, 0.13, 6), pink),
    painted(new IcosahedronGeometry(0.23, 1).translate(0, 1.5, 0.86), pink),
    painted(new CylinderGeometry(0.07, 0.12, 0.26, 6).rotateX(1.95).translate(0, 1.45, 1.12), "#ffd9a0"),
    painted(new ConeGeometry(0.075, 0.18, 6).rotateX(2.5).translate(0, 1.34, 1.26), DARK),
    painted(new ConeGeometry(0.24, 0.55, 5).rotateX(-1).translate(0, 0.4, -0.82), deep),
  ];
  for (const s of [-1, 1]) {
    parts.push(painted(new IcosahedronGeometry(0.36, 1).scale(0.35, 0.65, 1.35).rotateX(-0.25).translate(s * 0.82, 0.36, -0.08), deep));
    parts.push(painted(new IcosahedronGeometry(0.045, 0).translate(s * 0.19, 1.56, 0.96), DARK));
  }
  return merged(parts).scale(1.25, 1.25, 1.25);
}

export function boat() {
  const hull = new BoxGeometry(2.8, 0.55, 1.2, 4, 2, 1).translate(0, 0.12, 0);
  const p = hull.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), fore = Math.max(0, x / 1.4), low = y < 0.3 ? 1 : 0;
    p.setXYZ(i, x * (low ? 0.82 : 1), y, p.getZ(i) * (1 - fore * fore) * (low ? 0.65 : 1));
  }
  return merged([
    painted(hull, "#ff7f70", WHITE),
    box(1.9, 0.08, 0.8, -0.25, 0.41, 0, WOOD),
    post(0.05, 0.04, 2.7, 0.1, 0.4, 0, WOOD_DARK, 5),
    tris(both([0.02, 3, 0], [0.02, 0.8, 0], [-1.35, 0.8, 0.12]), WHITE),
    tris(both([0.02, 2.2, 0], [0.02, 1.45, 0], [-0.82, 1.45, 0.08]), "#ffd54a"),
    tris(both([0.18, 2.75, 0], [1.35, 0.55, 0], [0.18, 0.75, -0.08]), "#5fd6b0"),
    tris(both([0.1, 3.3, 0], [0.1, 3.05, 0], [-0.35, 3.18, 0]), "#ff7f70"),
  ]);
}

// draws and triangles of everything Props.jsx mounts; the check runs without Penguins.jsx, so two shapes of its weight stand in
export function coastBudget(penguin = { body: painted(new IcosahedronGeometry(0.36, 5), WHITE), flipper: painted(new IcosahedronGeometry(0.1, 2), DARK) }) {
  const count = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
  const draws = 1 + 1 + 3 + TINT.length + 1 + 1;
  const still = [solids(penguin), windows(), flamingo(), boat()].reduce((sum, g) => sum + count(g), 0);
  return { draws, tris: still + PALMS.length * (count(palmTrunk()) + count(palmCrown()) + count(palmShade())) + UMBRELLAS.length * count(umbrella(WHITE)) };
}

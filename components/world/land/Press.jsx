"use client";

// THE ZSTANDARD PRESS (meta/zstd #4724): two coral-stone jaws, set with shells and brass, squeeze a leaning stack of coloured strata.
// Each squeeze throws out the one cracked grey slab, down a ramp of its own rubble; every bright stratum stays.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DodecahedronGeometry, ExtrudeGeometry, Float32BufferAttribute, IcosahedronGeometry, Object3D, Shape } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { PLACE_BY_ID } from "../../../lib/world/places";
import { live } from "../../../lib/world/store";
import { heightAt } from "../../../lib/world/terrain";
import { clamp, easeOutBack, smoothstep } from "../life/util";
import { mat } from "../palette";

const DOCK = PLACE_BY_ID["pr-zstd-4724"];
const SITE = { x: DOCK.x, z: DOCK.z - 6 }; // the press stands behind its reading point, wherever places.js puts it
const STRATA = ["#f4605f", "#ff9a3d", "#ffd23f", null, "#3fcf94", "#35aef0", "#8a76f2", "#f573b8"];
const BAD = 3;
const BRASS = "#e2a63c";
const COPING = "#ffe0a6";
// red above 1: the back wall is only ever seen in blue shade, where #ff alone lands as dusty rose
const WALL = ["#ffb482", "#ffbe8e"].map((hex) => new Color(hex).multiply(new Color(1.65, 1, 1)));
const SHELLS = ["#fffaf2", "#ffe2b8", "#ffdeda"];
const SLAB = { w: 4.2, h: 0.43, d: 2.5 };
const JAW_X = 4.6;
const CYCLE = 9;
const SLAM = 3.85;
const CRUMBLE = 5.95;
// the thrown slab's way out, [time, x, y, z] from the stack's foot
const PATH = [[4.25, 0, 0, 0], [4.85, 0.7, 1.05, 2.05], [5.35, 2.3, 0.95, 2.75], [CRUMBLE, 4.3, 0.3, 3.5]];

const rand = (i, k) => {
  const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
  return s - Math.floor(s);
};

function paint(source, hex) {
  const g = source.index ? source.toNonIndexed() : source;
  g.deleteAttribute("uv");
  const p = g.attributes.position;
  const c = new Color();
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    c.set(typeof hex === "function" ? hex(p.getY(i)) : hex);
    out.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new Float32BufferAttribute(out, 3));
  return g;
}

// shoves every vertex by a hash of where it is, so shared corners stay shut
function rough(g, amount) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const k = Math.round(x * 13) * 7 + Math.round(y * 13) * 31 + Math.round(z * 13) * 101;
    p.setXYZ(i, x + (rand(k, 1) - 0.5) * amount, y + (rand(k, 2) - 0.5) * amount * 0.5, z + (rand(k, 3) - 0.5) * amount);
  }
  g.computeVertexNormals();
  return g;
}

const lump = (x, y, z, sx, sy, sz, hex, seed) => {
  const g = new DodecahedronGeometry(1, 0).rotateY(rand(seed, 4) * 6).rotateZ(rand(seed, 5)).scale(sx, sy, sz).translate(x, y, z);
  return paint(g, hex);
};

const brass = (g) => paint(g, BRASS);
const rivet = (x, y, z, r = 0.09) => paint(new IcosahedronGeometry(r, 0).translate(x, y, z), "#ffe08a");

// a scallop, hinge low, facing +z; its ribs take two tones
function shell(r, hex) {
  const hinge = [0, -r * 0.5, r * 0.34];
  const rim = (i) => {
    const a = Math.PI * (-0.04 + (1.08 * i) / 12);
    const k = i % 2 ? 1 : 0.93;
    return [Math.cos(a) * r * k, Math.sin(a) * r * k - r * 0.3, i % 2 ? r * 0.2 : r * 0.12];
  };
  const fan = [];
  for (let i = 0; i < 12; i++) fan.push(...hinge, ...rim(i), ...rim(i + 1));
  for (const side of [-1, 1]) {
    const ear = [[side * r * 0.5, -r * 0.62, r * 0.1], [0, -r * 0.3, r * 0.3], [0, -r * 0.66, r * 0.3]];
    fan.push(...(side > 0 ? [ear[2], ear[0], ear[1]] : [ear[2], ear[1], ear[0]]).flat());
  }
  const g = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(fan, 3));
  g.computeVertexNormals();
  paint(g, hex);
  const c = g.attributes.color;
  for (let i = 0; i < 36; i++) if (Math.floor(i / 3) % 2) c.setXYZ(i, c.getX(i) * 0.93, c.getY(i) * 0.8, c.getZ(i) * 0.76);
  return g;
}

// a fossil hole in the coral stone
const pit = (x, y, z, r) => paint(new IcosahedronGeometry(r, 0).scale(1.3, 0.7, 0.25).translate(x, y, z), "#e08d7d");

function slabGeo() {
  const g = new BoxGeometry(1, 1, 1, 6, 2, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const round = 1 - 0.13 * (Math.abs(2 * x) ** 6) * (Math.abs(2 * z) ** 6) - 0.07 * (Math.abs(2 * y) ** 4);
    p.setXYZ(i, x * round, y, z * round);
  }
  return rough(g.toNonIndexed(), 0.045);
}

// The left jaw; its inner side is +x. A blunt brow overhangs a recessed throat, so closing it bears down on the stack.
const PROFILE = [[-2.6, -1.9], [1, -1.9], [0.7, 1], [0.95, 1.9], [1.7, 2.75], [2.6, 3.35], [2.85, 4], [2.4, 4.7], [0.6, 5.3], [-1.6, 5], [-2.7, 3.3]];
function jawGeo() {
  const shape = new Shape();
  PROFILE.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  const body = new ExtrudeGeometry(shape, { depth: 2.8, bevelThickness: 0.25, bevelSize: 0.18, bevelSegments: 1 }).translate(0, 0, -1.4);
  const parts = [paint(body, (y) => (y < 1.4 ? "#ee9482" : y < 2.8 ? "#f6b09a" : "#fdd2bd"))];
  [[-1.45, 0.6, 1.25], [-0.35, 1.8, 1.5], [-0.7, 3.05, 2.1]].forEach(([x, y, w], i) => {
    const tilt = 0.05 - i * 0.04;
    const on = (g) => g.rotateZ(tilt).translate(x, y, 0);
    parts.push(paint(rough(on(new BoxGeometry(w * 1.7, 0.62, 0.6, 5, 2, 2)).translate(0, 0, 1.55).toNonIndexed(), 0.1), ["#f3a28e", "#f8b8a3", "#fcc9b5"][i]));
    parts.push(brass(on(new BoxGeometry(w * 1.74, 0.2, 0.72).translate(0, 0.36, 1.6))));
    parts.push(paint(on(new BoxGeometry(w * 1.74, 0.06, 0.74).translate(0, 0.48, 1.6)), "#ffe391"));
    for (let k = 0; k < 4; k++) parts.push(rivet(x + (k / 3 - 0.5) * w * 1.4, y + 0.36 + Math.sin(tilt) * (k / 3 - 0.5) * w * 1.4, 1.98));
  });
  [[0.35, 0.8], [1.35, 2.55], [1.6, 3.8], [-1.6, 4.25]].forEach(([x, y], i) =>
    parts.push(shell(i === 1 ? 0.75 : 0.45, SHELLS[i % 3]).rotateZ((rand(i, 3) - 0.5) * 0.7).translate(x, y, 1.68)));
  [[-2.1, 1.2], [-1.85, 2.5], [-2.3, 3.7], [-0.4, 4.45], [0.6, 3.85], [0.55, 2.45], [-0.9, 1.15], [-1.7, -0.05], [0.1, -0.1], [2.25, 4.15], [1.1, 4.55], [-0.2, 2.45]].forEach(([x, y], i) =>
    parts.push(pit(x, y, 1.66, 0.05 + rand(i, 4) * 0.07)));
  [[2.3, 4.75], [1.2, 5.15], [0, 5.35], [-1.2, 5.15], [-2.2, 4.5]].forEach(([x, y], i) => {
    parts.push(lump(x, y, rand(i, 6) * 0.6, 0.9, 0.42, 1.75, COPING, i + 9));
    parts.push(rivet(x, y + 0.45, 1.1, 0.16));
    if (i % 2) parts.push(shell(0.48, SHELLS[i - 1]).translate(x, y + 0.5, 0.9));
  });
  return mergeGeometries(parts);
}

// brass drops under the brow, which jingle when the jaws shut
function chimeGeo() {
  return mergeGeometries(Array.from({ length: 12 }, (_, i) => {
    const u = rand(i, 7);
    const len = 0.28 + rand(i, 8) * 0.55;
    const [x, top, z] = [1.75 + u * 0.85, 2.82 + u * 0.55, -1.3 + (i / 11) * 3];
    return [brass(new CylinderGeometry(0.025, 0.025, len, 5).translate(x, top - len / 2, z)), brass(new CylinderGeometry(0.08, 0.2, 0.26, 7).translate(x, top - len, z))];
  }).flat());
}

// Everything that never moves: the coral-rose back wall the bright stack reads against, the coral towers, talus and the rubble ramp.
function standingGeo() {
  const parts = [];
  for (let i = 0; i < 11; i++) {
    const x = -5 + i;
    const h = 2.3 + rand(i, 10) * 1.3;
    const z = -2.5 - rand(i, 11) * 0.6;
    parts.push(paint(rough(new BoxGeometry(1.25, h, 1.3, 2, 3, 2).translate(x, h / 2 - 0.1, z).toNonIndexed(), 0.16), WALL[i % 2]));
    parts.push(lump(x, h - 0.05, -2.6, 0.75, 0.3, 0.8, COPING, i + 20));
  }
  for (const side of [-1, 1]) {
    [[6.4, -0.9, 8.6, 1.5], [7.7, 0.4, 5.6, 1.15], [5.3, -2.7, 7, 1.25], [7.9, -2.4, 6.2, 1.3]].forEach(([x, z, h, r], i) => {
      const seed = i + (side > 0 ? 40 : 50);
      const turn = rand(seed, 12) - 0.5;
      const on = (g) => g.rotateY(turn).translate(side * x, 0, z);
      const rows = Math.round(h / 1.25);
      parts.push(paint(on(new BoxGeometry(r * 1.55, h - 0.4, r * 1.35).translate(0, h / 2 - 0.2, 0)), "#d98476"));
      for (let k = 0; k < rows; k++) {
        const tall = h / rows;
        const block = on(new BoxGeometry(r * (1.62 + rand(seed + k, 2) * 0.16), tall - 0.08, r * (1.42 + rand(seed + k, 3) * 0.16), 3, 2, 3)).translate(0, (k + 0.5) * tall - 0.2, 0);
        parts.push(paint(rough(block.toNonIndexed(), 0.13), ["#ee9482", "#f3a28e", "#f7ab90", "#fbb999"][Math.min(3, Math.floor((k / rows) * 3) + (k % 2))]));
        parts.push(on(pit((rand(seed + k, 4) - 0.5) * r * 1.2, (k + 0.3 + rand(seed + k, 5) * 0.4) * tall, r * 0.8, 0.06 + rand(seed + k, 9) * 0.07)));
      }
      parts.push(brass(on(new BoxGeometry(r * 1.92, 0.34, r * 1.72).translate(0, h * 0.66, 0))));
      parts.push(paint(on(new BoxGeometry(r * 2, 0.34, r * 1.8).translate(0, h - 0.12, 0)), COPING));
      parts.push(brass(new CylinderGeometry(0.14, 0.3, 0.45, 8).translate(side * x, h + 0.26, z)));
      parts.push(rivet(side * x, h + 0.75, z, 0.34));
      for (let k = -1; k < 2; k++) parts.push(on(rivet(k * r * 0.55, h * 0.66, r * 0.88, 0.11)));
      parts.push(on(shell(0.55 + rand(seed + 1, 6) * 0.2, SHELLS[i === 1 ? 0 : (i + 1) % 3]).rotateZ((rand(seed + 1, 7) - 0.5) * 0.7).translate((rand(seed + 1, 8) - 0.5) * r * 0.7, h * 0.83, r * 0.8 + 0.08)));
    });
    for (let i = 0; i < 7; i++) {
      const x = side * (4.4 + rand(i, 13 + side) * 4);
      const z = 1.7 + rand(i, 15 + side) * 0.9;
      if (i % 2) parts.push(lump(x, 0.12, z, 0.3 + rand(i, 16) * 0.4, 0.26, 0.35, "#f5ad92", i + 60));
      else parts.push(shell(0.36, SHELLS[i % 3]).rotateX(-1.2).rotateY((rand(i, 17) - 0.5) * 2).translate(x, 0.2, z));
    }
  }
  for (let i = 0; i < 40; i++) {
    const u = i < 9 ? i / 8 : rand(i, 18);
    const across = i < 9 ? 0 : i % 2 ? 1 : -1;
    const r = i < 9 ? 0.66 - u * 0.34 : 0.14 + rand(i, 17) * 0.22;
    const y = i < 9 ? (1 - u) * 0.42 : 0.08 + (1 - u) * 0.2;
    parts.push(lump(1.2 + u * 3.3 - across * 0.35, y, 1.55 + u * 1.85 + across * (0.55 + rand(i, 20) * 0.35), r, r * (i < 9 ? 0.55 : 0.75), r * 0.9, ["#7d7894", "#a7a2ba", "#8f8aa4"][i % 3], i + 70));
  }
  return mergeGeometries(parts);
}

// The thrown slab at its true size, so its cracks keep their angles.
function crackedGeo() {
  const parts = [paint(slabGeo().scale(SLAB.w * 0.98, SLAB.h, SLAB.d * 1.04), "#85808f")];
  const crack = (points, lift) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const bar = new BoxGeometry(len + 0.04, 0.055, 0.055).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
      parts.push(paint(lift === "top" ? bar.rotateX(-Math.PI / 2).translate(0, SLAB.h / 2 + 0.02, 0) : bar.translate(0, 0, lift), "#2c2838"));
    }
  };
  const face = SLAB.d * 0.54;
  crack([[-1.3, 0.22], [-1, 0.02], [-1.15, -0.08], [-0.85, -0.22]], face);
  crack([[0.55, 0.22], [0.75, 0.04], [0.6, -0.05], [0.9, -0.22]], face);
  crack([[-1, 0.02], [-0.55, 0.06], [-0.3, -0.06]], face);
  crack([[-1.2, -1], [-0.6, -0.35], [-0.75, 0.2], [-0.1, 0.55], [-0.3, 1]], "top");
  crack([[0.9, -1], [0.55, -0.3], [1.05, 0.25], [0.7, 1]], "top");
  return mergeGeometries(parts);
}

const ease = (a, b, t) => smoothstep(a, b, t);

function shut(t) {
  if (t < 2.6) return 0;
  if (t < 3.4) return -0.17 * ease(2.6, 3.4, t);
  if (t < SLAM) return -0.17 + 1.17 * ((t - 3.4) / (SLAM - 3.4)) ** 3;
  if (t < 6.4) return 1 - 0.07 * Math.exp(-(t - SLAM) * 6) * Math.sin((t - SLAM) * 26);
  return 1 - ease(6.4, 7.6, t);
}

const PUFFS = 44;
const dummy = new Object3D();
const tint = new Color();

export default function Press() {
  const geo = useMemo(() => ({ jaw: jawGeo(), chime: chimeGeo(), standing: standingGeo(), slab: slabGeo(), bad: crackedGeo(), puff: new IcosahedronGeometry(1, 0) }), []);
  const ground = useMemo(() => heightAt(SITE.x, SITE.z), []);
  const stone = mat("#ffffff", { vertexColors: true, roughness: 0.55 });
  const strata = mat("#ffffff", { roughness: 0.75 });
  const sand = mat("#fff1d8", { roughness: 0.9, opacity: 0.7 });
  const jaws = useRef([]);
  const chimes = useRef([]);
  const slabs = useRef(null);
  const lips = useRef(null);
  const bad = useRef(null);
  const puffs = useRef(null);
  const clock = useRef(0);

  const draw = (t) => {
    const s = shut(t);
    const k = clamp(s, 0, 1);
    jaws.current.forEach((jaw, n) => {
      const side = n ? 1 : -1;
      jaw.position.set(side * (JAW_X - 0.45 * s), -1.45 * s, -0.95);
      jaw.rotation.z = side * 0.05 * s;
    });
    const shake = t > SLAM ? Math.exp(-(t - SLAM) * 2.6) : 0;
    chimes.current.forEach((c, n) => c.position.set(Math.sin(t * 61 + n) * 0.05 * shake, Math.sin(t * 47 + n * 2) * 0.09 * shake, 0));

    const spring = t > 6.4 ? Math.exp(-(t - 6.4) * 2.4) * Math.sin((t - 6.4) * 11) * 0.11 : 0;
    const flat = 1 - 0.5 * k + spring - (s < 0 ? s * 0.25 : 0);
    const gap = t < 4.5 ? 1 : t < 7.2 ? 1 - ease(4.5, 5.1, t) : easeOutBack((t - 7.2) / 0.9);
    let y = 0;
    let slot = 0;
    STRATA.forEach((hex, i) => {
      const w = SLAB.w * (1 + (rand(i, 30) - 0.5) * 0.16);
      const x = (i - 3.5) * 0.13 * (1 - k * 0.6) + (rand(i, 31) - 0.5) * 0.26;
      const h = SLAB.h * flat * (i === BAD ? gap : 1);
      if (i === BAD) slot = y + h / 2;
      else {
        dummy.position.set(x, y + h / 2, 0);
        dummy.rotation.set(0, (rand(i, 32) - 0.5) * 0.12, Math.sin(t * 40 + i) * 0.015 * shake);
        dummy.scale.set(w * (1 - k * 0.04), h * 0.94, SLAB.d * (1 + k * 0.17));
        dummy.updateMatrix();
        slabs.current.setMatrixAt(i, dummy.matrix);
        const cap = i === STRATA.length - 1 ? 0.3 : 0.065;
        dummy.position.y = y + h * 0.94 + (cap === 0.3 ? 0.09 : -0.01);
        dummy.scale.x *= 1.005;
        dummy.scale.z *= 1.015;
        dummy.scale.y = cap * (1 - k * 0.3);
        dummy.updateMatrix();
        lips.current.setMatrixAt(i, dummy.matrix);
      }
      y += h;
    });

    const b = bad.current;
    const out = t >= PATH[0][0] && t < 7.2;
    b.visible = !out || t < CRUMBLE + 0.3;
    if (!out) {
      const grow = t >= 7.2 ? clamp(easeOutBack((t - 7.2) / 0.9), 0.001, 1.1) : 1;
      b.position.set((BAD - 3.5) * 0.13, slot, k * 0.2);
      b.rotation.set(0, 0, 0);
      b.scale.set(grow, flat * grow, 1 + k * 0.17);
    } else {
      let n = 1;
      while (n < PATH.length - 1 && t > PATH[n][0]) n++;
      const [t0, x0, y0, z0] = PATH[n - 1];
      const [t1, x1, y1, z1] = PATH[n];
      const u = clamp((t - t0) / (t1 - t0), 0, 1);
      const e = n === 1 ? u * u * (3 - 2 * u) : u * u * 0.6 + u * 0.4;
      const from = n === 1 ? 0.72 : y0;
      b.position.set(x0 + (x1 - x0) * e, from + (y1 - from) * e, z0 + (z1 - z0) * e);
      const gone = ease(CRUMBLE, CRUMBLE + 0.3, t);
      const lean = ease(4.6, 5.3, t);
      b.rotation.set(0.24 * lean, -0.42 * ease(4.25, 5.9, t), -0.34 * lean);
      const size = (1 - 0.45 * ease(4.6, CRUMBLE, t)) * (1 - gone);
      b.scale.set(size, size * (0.75 + 0.25 * ease(4.25, 4.85, t)) * 1.25, size);
    }

    for (let i = 0; i < PUFFS; i++) {
      const wave = i % 4;
      const born = wave === 3 ? CRUMBLE : SLAM + rand(i, 33) * 0.12;
      const age = (t - born) / (0.8 + rand(i, 34) * 0.7);
      const size = age > 0 && age < 1 ? Math.sin(Math.PI * Math.sqrt(age)) * (0.16 + rand(i, 35) * 0.24) : 0;
      const side = wave === 1 ? 1 : -1;
      const drift = 1 - (1 - clamp(age, 0, 1)) ** 2;
      if (wave === 3) dummy.position.set(4.3 + (rand(i, 36) - 0.5) * 2.4 * drift, 0.3 + rand(i, 37) * drift, 3.5 + (rand(i, 38) - 0.5) * 1.6 * drift);
      else if (wave === 2) dummy.position.set((i & 4 ? 1 : -1) * (2.3 + rand(i, 36) * 0.9 + drift * 0.8), 0.15, 1.3 + drift * 0.6); // past the stack's two ends
      else dummy.position.set(side * (1.3 + drift * rand(i, 36) * 1.6), 1.6 + (rand(i, 37) - 0.3) * 1.8 * drift, 0.9 + rand(i, 38) * 1.4 * drift);
      dummy.rotation.set(i, i * 2, 0);
      dummy.scale.setScalar(size * 0.67);
      dummy.updateMatrix();
      puffs.current.setMatrixAt(i, dummy.matrix);
    }
    for (const m of [slabs.current, lips.current, puffs.current]) m.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    STRATA.forEach((hex, i) => {
      slabs.current.setColorAt(i, tint.set(hex ?? "#000000"));
      lips.current.setColorAt(i, tint.set("#fff3e0"));
    });
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (const m of [slabs.current, lips.current]) m.setMatrixAt(BAD, dummy.matrix);
    draw(0);
    for (const m of [slabs.current, lips.current, puffs.current]) m.frustumCulled = false;
  });
  useFrame((_, dt) => {
    if (Math.hypot(live.seal.x - SITE.x, live.seal.z - SITE.z) > 60) return;
    clock.current = (clock.current + Math.min(dt, 0.05)) % CYCLE;
    draw(clock.current);
  });

  return (
    <group position={[SITE.x, ground, SITE.z]}>
      <mesh geometry={geo.standing} material={stone} receiveShadow />
      {[0, 1].map((n) => (
        <group key={n} ref={(g) => { jaws.current[n] = g; }} scale={[n ? -1 : 1, 1, 1]}>
          <mesh geometry={geo.jaw} material={stone} receiveShadow />
          <mesh ref={(m) => { chimes.current[n] = m; }} geometry={geo.chime} material={stone} />
        </group>
      ))}
      <instancedMesh ref={slabs} args={[geo.slab, strata, STRATA.length]} receiveShadow />
      <instancedMesh ref={lips} args={[geo.slab, strata, STRATA.length]} />
      <mesh ref={bad} geometry={geo.bad} material={stone} />
      <instancedMesh ref={puffs} args={[geo.puff, sand, PUFFS]} />
    </group>
  );
}

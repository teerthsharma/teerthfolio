"use client";

// ASMODEUS: a carousel of eras, four snow-globe alcoves with their own weather, under a horned crown, a small calm demon seal at the hub.
// When the weather over it turns, the carousel does not build a new alcove: it swings back to the one it has, overshoots and clunks.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, MeshBasicMaterial, Object3D, OctahedronGeometry, SphereGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { live } from "../../../lib/world/store";
import { clamp, easeOutBack, smoothstep, wrapAngle } from "../life/util";
import { mat } from "../palette";

const TAU = Math.PI * 2;
const RING = 1.98; // m (local; the scene scales monuments 1.7): hub to alcove centre
const GLOBE = 0.8;
const FLOOR = 0.44;
const QUARTER = TAU / 4;
const WEATHER = [
  { floor: "#d8f1ff", flake: "#ffffff", fall: 0.32, sway: 0.1 },
  { floor: "#ff9fc4", flake: "#ff4f93", fall: 0.26, sway: 0.2 },
  { floor: "#3a2230", flake: "#ff8a1f", fall: -0.55, sway: 0.07 },
  { floor: "#1f5fa8", flake: "#39a0ff", fall: 1.5, sway: 0 },
];
const ORDER = [0, 1, 0, 2, 1, 3, 0, 2];
const SPELL = 4.6;
const FLAKES = 18;
const SKY = 56;

const rand = (i, k) => {
  const s = Math.sin(i * 57.3 + k * 219.1) * 43758.5453;
  return s - Math.floor(s);
};

function paint(source, hex) {
  const g = source.index ? source.toNonIndexed() : source;
  g.deleteAttribute("uv");
  const c = new Color(hex);
  const n = g.attributes.position.count;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new Float32BufferAttribute(out, 3));
  return g;
}

const cyl = (top, bottom, h, x, y, z, hex, seg = 12) => paint(new CylinderGeometry(top, bottom, h, seg).translate(x, y + h / 2, z), hex);
const ball = (r, x, y, z, hex, s = [1, 1, 1], detail = 1) => paint(new IcosahedronGeometry(r, detail).scale(...s).translate(x, y, z), hex);
const smooth = (r, x, y, z, hex, s = [1, 1, 1]) => paint(new SphereGeometry(r, 14, 10).scale(...s).translate(x, y, z), hex);

function horn(side, root, out, rise, z, r, hex, tip) {
  return Array.from({ length: 9 }, (_, i) => {
    const u = i / 8;
    const x = side * (root[0] + out * Math.sin(u * 2.1));
    const y = root[1] + rise * (1 - Math.cos(u * 1.9)) * 0.75;
    return ball(r * (1 - u * 0.8), x, y, z, u > 0.7 ? tip : hex);
  });
}

function pavilionGeo() {
  const parts = [
    cyl(2.82, 2.9, 0.12, 0, 0, 0, "#3d2f6b", 24),
    cyl(2.6, 2.66, 0.08, 0, 0.12, 0, "#5b4795", 24),
    cyl(0.7, 0.82, 0.2, 0, 0.2, 0, "#e8b650"),
    cyl(0.6, 0.66, 0.62, 0, 0.4, 0, "#4b3784"),
    cyl(0.76, 0.66, 0.14, 0, 1.02, 0, "#e8b650"),
    cyl(0.58, 0.62, 0.1, 0, 1.16, 0, "#c8313f"),
  ];
  const Y = 1.26;
  parts.push(
    smooth(0.4, 0, Y + 0.3, -0.04, "#8d67c9", [1, 0.95, 0.95]),
    smooth(0.29, 0, Y + 0.26, 0.17, "#ffe9cf", [0.95, 1, 0.8]),
    smooth(0.36, 0, Y + 0.72, 0.06, "#9a74d4"),
    smooth(0.17, 0, Y + 0.64, 0.33, "#ffe9cf", [1.15, 0.78, 0.8]),
    smooth(0.05, 0, Y + 0.7, 0.47, "#2a1c3c", [1.3, 0.9, 1]),
  );
  for (const side of [-1, 1]) {
    parts.push(paint(new TorusGeometry(0.07, 0.018, 4, 8, Math.PI).rotateZ(Math.PI).translate(side * 0.15, Y + 0.79, 0.4), "#2a1c3c"));
    parts.push(smooth(0.06, side * 0.24, Y + 0.66, 0.34, "#ff8fae", [1, 0.6, 0.4]));
    parts.push(paint(new ConeGeometry(0.085, 0.34, 6).translate(0, 0.17, 0).rotateZ(-side * 0.55).translate(side * 0.19, Y + 0.98, 0.02), "#ff5a52"));
    parts.push(smooth(0.17, side * 0.36, Y + 0.12, 0.2, "#7b57b8", [1.1, 0.4, 0.8]));
    parts.push(cyl(0.06, 0.08, 1.45, side * 0.66, 1.1, -0.42, "#e8b650", 6));
  }
  parts.push(
    cyl(1.02, 1.02, 0.12, 0, 2.52, -0.2, "#e8b650", 16),
    paint(new ConeGeometry(1, 0.55, 16).translate(0, 2.915, -0.2), "#5a2f8f"),
    cyl(0.14, 0.18, 0.12, 0, 3.12, -0.2, "#e8b650", 8),
    ball(0.13, 0, 3.36, -0.2, "#ff5a52"),
    ...horn(-1, [0.86, 2.72], 0.66, 0.78, -0.2, 0.2, "#c8313f", "#ffd9a0"),
    ...horn(1, [0.86, 2.72], 0.66, 0.78, -0.2, 0.2, "#c8313f", "#ffd9a0"),
  );
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    parts.push(paint(new ConeGeometry(0.11, 0.3, 4).translate(Math.sin(a), 2.79, -0.2 + Math.cos(a)), "#ffd36a"));
  }
  return mergeGeometries(parts);
}

// What stands in each globe, in the globe's own frame (floor at y = 0): [lit parts, glowing parts].
function era(i) {
  const lit = [
    cyl(GLOBE * 1.02, GLOBE * 1.1, FLOOR - 0.26, 0, -FLOOR + 0.2, 0, "#2f2456"),
    cyl(GLOBE, GLOBE, 0.08, 0, -0.08, 0, WEATHER[i].floor, 18),
    paint(new TorusGeometry(GLOBE, 0.055, 6, 24).rotateX(Math.PI / 2), "#f2c35c"),
    paint(new TorusGeometry(GLOBE, 0.028, 4, 20, Math.PI), "#f2c35c"),
    ball(0.085, 0, GLOBE + 0.02, 0, "#f2c35c"),
  ];
  const glowing = [];
  if (i === 0) {
    [[0, 0, 0.62, 0.17], [-0.32, 0.12, 0.4, 0.12], [0.34, -0.06, 0.46, 0.13], [0.1, 0.36, 0.26, 0.09], [-0.2, -0.3, 0.34, 0.1]].forEach(([x, z, h, r], k) =>
      lit.push(paint(new ConeGeometry(r, h, 6).translate(x, h / 2, z), k % 2 ? "#6fd0f5" : "#3f9fe6")));
    lit.push(smooth(0.2, 0.4, 0.1, 0.32, "#ffffff"), smooth(0.13, 0.4, 0.35, 0.32, "#ffffff"), smooth(0.03, 0.4, 0.37, 0.45, "#ff8a3d"));
  } else if (i === 1) {
    lit.push(cyl(0.06, 0.11, 0.42, -0.05, 0, -0.05, "#7a4a35", 6));
    [[0, 0.55, 0, 0.3], [-0.28, 0.42, 0.05, 0.2], [0.24, 0.44, -0.08, 0.22], [0.05, 0.42, 0.22, 0.18]].forEach(([x, y, z, r], k) =>
      lit.push(ball(r, x, y, z, k % 2 ? "#ffb3d1" : "#ff6ea6")));
    for (let k = 0; k < 12; k++) lit.push(ball(0.05, (rand(k, 1) - 0.5) * 1.1, 0.02, (rand(k, 2) - 0.5) * 1.1, k % 3 ? "#ffffff" : "#e8407f", [1, 0.4, 1], 0));
  } else if (i === 2) {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU;
      lit.push(ball(0.13 + rand(k, 3) * 0.07, Math.sin(a) * 0.4, 0.07, Math.cos(a) * 0.4, "#1c1420", [1, 0.75, 1], 0));
    }
    for (let k = 0; k < 9; k++) glowing.push(ball(0.08, (rand(k, 4) - 0.5) * 0.5, 0.05, (rand(k, 5) - 0.5) * 0.5, k % 2 ? "#ff5a1f" : "#ffb52e", [1, 0.7, 1], 0));
    [[0, 0, 0.52, 0.17, "#ff6a1f"], [-0.15, 0.08, 0.34, 0.11, "#ffb52e"], [0.16, -0.05, 0.3, 0.1, "#ffd23f"]].forEach(([x, z, h, r, hex]) =>
      glowing.push(paint(new ConeGeometry(r, h, 5).translate(x, h / 2 + 0.04, z), hex)));
  } else {
    lit.push(cyl(0.55, 0.55, 0.02, 0.05, 0, 0.1, "#5ac0ff", 16));
    for (let k = 0; k < 7; k++) lit.push(cyl(0.018, 0.03, 0.28 + rand(k, 6) * 0.22, -0.45 + rand(k, 7) * 0.22, 0, -0.15 + rand(k, 8) * 0.4, "#4fb884", 5));
    [[0, 0.6, 0, 0.22], [-0.22, 0.56, 0.03, 0.17], [0.23, 0.57, -0.02, 0.18]].forEach(([x, y, z, r]) => lit.push(ball(r, x, y, z, "#6d7ba6", [1, 0.7, 1])));
    lit.push(smooth(0.13, 0.28, 0.07, 0.3, "#3fbf6a", [1, 0.7, 1]), smooth(0.04, 0.24, 0.17, 0.38, "#ffffff"), smooth(0.04, 0.34, 0.17, 0.38, "#ffffff"));
  }
  const place = (g) => g.translate(Math.sin(i * QUARTER) * RING, FLOOR, Math.cos(i * QUARTER) * RING);
  return [lit.map(place), glowing.map(place)];
}

function carouselGeo() {
  const eras = [0, 1, 2, 3].map(era);
  const arms = [0, 1, 2, 3].map((i) => paint(new BoxGeometry(0.16, 0.1, RING - 0.6).translate(0, 0.27, (RING + 0.6) / 2).rotateY(i * QUARTER), "#e8b650"));
  const domes = [0, 1, 2, 3].map((i) =>
    new SphereGeometry(GLOBE, 16, 8, 0, TAU, 0, Math.PI / 2).translate(Math.sin(i * QUARTER) * RING, FLOOR, Math.cos(i * QUARTER) * RING));
  return {
    lit: mergeGeometries([...eras.flatMap((e) => e[0]), ...arms]),
    glowing: mergeGeometries(eras.flatMap((e) => e[1])),
    domes: mergeGeometries(domes),
  };
}

const dummy = new Object3D();
const tint = new Color();

export default function Asmodeus({ place }) {
  const geo = useMemo(() => ({ pavilion: pavilionGeo(), ...carouselGeo(), flake: new IcosahedronGeometry(1, 0), petal: new OctahedronGeometry(1, 0).scale(1, 0.32, 0.62) }), []);
  const flakeMat = useMemo(() => new MeshBasicMaterial(), []);
  const glowMat = useMemo(() => new MeshBasicMaterial({ vertexColors: true }), []);
  const body = mat("#ffffff", { vertexColors: true, roughness: 0.55 });
  const glass = mat("#bfe6ff", { opacity: 0.2, roughness: 0.08, metalness: 0.05, side: DoubleSide, flat: false });
  const wheel = useRef(null);
  const flakes = useRef(null);
  const sky = useRef(null);
  const st = useRef({ t: SPELL * 0.6, step: 0, from: 0, to: 0, at: -10, now: 0 });

  const draw = (dt) => {
    const a = st.current;
    a.t += dt;
    a.now += dt;
    const step = Math.floor(a.t / SPELL) % ORDER.length;
    const era0 = ORDER[step];
    const since = a.t % SPELL;
    if (step !== a.step && since > 0.8) {
      a.step = step;
      a.from = wheel.current.rotation.y;
      a.to = a.from + wrapAngle(-era0 * QUARTER - a.from);
      a.at = a.now;
    }
    const swing = a.now - a.at;
    wheel.current.rotation.y = swing < 1.1 ? a.from + (a.to - a.from) * easeOutBack(swing / 1.1) : a.to + (swing - 1.1) * 0.05;
    const clunk = swing > 0.85 ? Math.exp(-(swing - 0.85) * 7) * Math.sin((swing - 0.85) * 30) : 0;
    wheel.current.position.y = -clunk * 0.07;
    wheel.current.rotation.z = clunk * 0.012;

    const t = a.now;
    for (let i = 0; i < 4 * FLAKES; i++) {
      const e = Math.floor(i / FLAKES);
      const w = WEATHER[e];
      const u = (((rand(i, 9) - t * w.fall * (0.7 + rand(i, 10) * 0.6)) % 1) + 1) % 1;
      const ang = rand(i, 11) * TAU;
      const h = 0.08 + u * 0.66;
      const r = Math.sqrt(rand(i, 12)) * Math.sqrt(Math.max(0, GLOBE * GLOBE - h * h)) * 0.88;
      dummy.position.set(Math.sin(e * QUARTER) * RING + Math.sin(ang) * r + Math.sin(t * 2 + i) * w.sway, FLOOR + h, Math.cos(e * QUARTER) * RING + Math.cos(ang) * r);
      dummy.rotation.set(0, 0, 0);
      if (e === 3) dummy.scale.set(0.012, 0.075, 0.012);
      else dummy.scale.setScalar(e === 2 ? 0.026 : 0.034);
      dummy.updateMatrix();
      flakes.current.setMatrixAt(i, dummy.matrix);
    }
    flakes.current.instanceMatrix.needsUpdate = true;

    // the weather over the roof: it turns first, then the carousel answers
    const now = WEATHER[ORDER[Math.floor(a.t / SPELL) % ORDER.length]];
    const turn = smoothstep(0, 0.6, since);
    for (let i = 0; i < SKY; i++) {
      const u = (((rand(i, 13) - t * now.fall * 0.35) % 1) + 1) % 1;
      const ang = rand(i, 14) * TAU + t * 0.25;
      const r = 1.45 + rand(i, 15) * 1.5;
      const fade = clamp(Math.min(u, 1 - u) * 6, 0, 1) * turn;
      dummy.position.set(Math.sin(ang) * r + Math.sin(t * 2 + i) * now.sway, 1.7 + u * 1.9, Math.cos(ang) * r * 0.6 - 0.75);
      dummy.rotation.set(now.fall > 1 ? 0 : t * 1.7 + i, i, now.fall > 1 ? 0 : t + i * 2);
      if (now.fall > 1) dummy.scale.set(0.035 * fade, 0.3 * fade, 0.035 * fade);
      else dummy.scale.setScalar((0.08 + rand(i, 16) * 0.09) * fade);
      dummy.updateMatrix();
      sky.current.setMatrixAt(i, dummy.matrix);
      sky.current.setColorAt(i, tint.set(now.floor === "#d8f1ff" ? "#58b8f0" : now.flake));
    }
    sky.current.instanceMatrix.needsUpdate = true;
    sky.current.instanceColor.needsUpdate = true;
  };

  useLayoutEffect(() => {
    for (let i = 0; i < 4 * FLAKES; i++) flakes.current.setColorAt(i, tint.set(WEATHER[Math.floor(i / FLAKES)].flake));
    for (let i = 0; i < SKY; i++) sky.current.setColorAt(i, tint.set("#ffffff"));
    draw(0);
    flakes.current.frustumCulled = sky.current.frustumCulled = false;
  });
  useFrame((_, dt) => {
    if (Math.hypot(live.seal.x - place.x, live.seal.z - place.z) < 60) draw(Math.min(dt, 0.05));
  });

  return (
    <group>
      <mesh geometry={geo.pavilion} material={body} castShadow receiveShadow />
      <group ref={wheel}>
        <mesh geometry={geo.lit} material={body} castShadow receiveShadow />
        <mesh geometry={geo.glowing} material={glowMat} />
        <instancedMesh ref={flakes} args={[geo.flake, flakeMat, 4 * FLAKES]} />
        <mesh geometry={geo.domes} material={glass} />
      </group>
      <instancedMesh ref={sky} args={[geo.petal, flakeMat, SKY]} />
    </group>
  );
}

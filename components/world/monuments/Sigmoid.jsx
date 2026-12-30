"use client";

// SIGMOID: a small observatory with an S-curved spine over its dome and a brass orrery on the roof, on a round coral terrace.
// The orrery's ghost moves first and the solid follows into the same pose; now and then the ghost trembles, dissolves and waits.

import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { BoxGeometry, CatmullRomCurve3, Color, CylinderGeometry, Float32BufferAttribute, IcosahedronGeometry, MeshBasicMaterial, Object3D, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { live } from "../../../lib/world/store";
import { clamp, easeOutBack, smoothstep } from "../life/util";
import { mat, lamp } from "../palette";

const TAU = Math.PI * 2;
const DOME = 1.3; // m (local; the scene scales monuments 1.7)
const BASE = 0.62;
const HUB = 2.38;
const ARMS = [
  { r: 0.82, size: 0.17, hex: "#ff5d73", from: 0.4, step: 2.3 },
  { r: 1.36, size: 0.23, hex: "#ffc43d", from: 2.6, step: 1.55 },
  { r: 1.9, size: 0.2, hex: "#8b6cff", from: 4.6, step: 1.05 },
];
const PACE = 2.4;
const DOUBT = 5;
const STEP = 0.12; // one of the terrace's three steps
const LIFT = 3 * STEP - 0.12; // the observatory's floor stood at 0.12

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

const cyl = (top, bottom, h, x, y, z, hex, seg = 14) => paint(new CylinderGeometry(top, bottom, h, seg).translate(x, y + h / 2, z), hex);

function spineAt(u, lift = 1.03) {
  const s = 1 / (1 + Math.exp(-u * 6));
  const up = 0.04 + s * 1.3;
  const x = u * 1.08;
  const r = DOME * lift;
  const flat = r * Math.cos(up);
  const xx = clamp(x, -flat * 0.96, flat * 0.96);
  return new Vector3(xx, BASE + r * Math.sin(up), Math.sqrt(Math.max(0, flat * flat - xx * xx)));
}
const SPINE = new CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => spineAt(i / 10 - 1)));

// Three coral steps and a balustrade with its gap at the door (+z), in the ground's frame.
function terraceGeo() {
  const top = 3 * STEP;
  const R = 2.22;
  const GAP = 0.46; // rad either side of the door
  const parts = [["#e2735f", 2.72], ["#ec8a72", 2.53], ["#f6a68c", 2.34]].map(([hex, r], i) => cyl(r, r, STEP, 0, i * STEP, 0, hex, 32));
  parts.push(cyl(1.86, 1.86, 0.012, 0, top, 0, "#fde0cd", 32));
  const rail = new TorusGeometry(R, 0.065, 6, 48, TAU - 2 * GAP).rotateZ(Math.PI / 2 + GAP).rotateX(Math.PI / 2);
  parts.push(paint(rail.translate(0, top + 0.27, 0), "#d9604f"));
  for (let i = 0; i <= 24; i++) {
    const a = GAP + (i / 24) * (TAU - 2 * GAP);
    const [x, z] = [Math.sin(a) * R, Math.cos(a) * R];
    if (i === 0 || i === 24) parts.push(cyl(0.085, 0.1, 0.36, x, top, z, "#d9604f", 8), paint(new IcosahedronGeometry(0.1, 1).translate(x, top + 0.43, z), "#e8b04a"));
    else parts.push(cyl(0.045, 0.075, 0.13, x, top, z, "#fff0e2", 8), cyl(0.075, 0.045, 0.12, x, top + 0.13, z, "#fff0e2", 8));
  }
  return mergeGeometries(parts);
}

function houseGeo() {
  const parts = [
    cyl(1.34, 1.46, 0.5, 0, 0.12, 0, "#fbeedb"),
    cyl(1.42, 1.42, 0.1, 0, BASE - 0.05, 0, "#e8b04a"),
    paint(new SphereGeometry(DOME, 18, 9, 0, TAU, 0, Math.PI / 2).translate(0, BASE, 0), "#1d7896"),
    ...[0, 1, 2, 3, 4, 5].map((i) => paint(new TorusGeometry(DOME, 0.028, 4, 20, Math.PI).rotateY((i / 6) * Math.PI + 0.26).translate(0, BASE, 0), "#155a74")),
    paint(new TubeGeometry(SPINE, 48, 0.1, 7), "#ffbe3d"),
    paint(new SphereGeometry(0.17, 10, 8).translate(...spineAt(-1).toArray()), "#ffbe3d"),
    paint(new SphereGeometry(0.17, 10, 8).translate(...spineAt(1).toArray()), "#ffbe3d"),
    cyl(0.2, 0.3, 0.16, 0, BASE + DOME - 0.08, 0, "#e8b04a", 10),
    cyl(0.06, 0.08, HUB - BASE - DOME, 0, BASE + DOME, 0, "#e8b04a", 8),
    paint(new BoxGeometry(0.52, 0.42, 0.2).translate(0, 0.32, 1.38), "#17465c"),
  ];
  for (const a of ARMS) parts.push(paint(new TorusGeometry(a.r, 0.022, 4, 48).rotateX(Math.PI / 2).translate(0, HUB - 0.06, 0), "#d99a35"));
  parts.push(terraceGeo().translate(0, -LIFT, 0));
  return mergeGeometries(parts);
}

function glowGeo() {
  const parts = [
    paint(new BoxGeometry(0.36, 0.3, 0.06).translate(0, 0.29, 1.47), "#ffc46b"),
    paint(new IcosahedronGeometry(0.26, 1).translate(0, HUB, 0), "#ffd36a"),
  ];
  for (const a of [-1.15, -0.6, 0.6, 1.15, 2.2, -2.2]) parts.push(paint(new BoxGeometry(0.22, 0.24, 0.06).translate(0, 0.37, 1.41).rotateY(a), "#ffc46b"));
  return mergeGeometries(parts);
}

const dummy = new Object3D();
const tint = new Color();

const pose = (j, n) => ARMS[j].from + n * ARMS[j].step;

function setArms(rod, planet, angles, size, jitter, t) {
  for (let j = 0; j < ARMS.length; j++) {
    const { r } = ARMS[j];
    const a = angles[j] + Math.sin(t * 53 + j * 2) * jitter;
    const y = HUB + Math.sin(t * 61 + j) * jitter * 0.5;
    dummy.rotation.set(0, a, 0);
    dummy.position.set(0, y - 0.03 * j, 0);
    dummy.scale.set(r, size, size);
    dummy.updateMatrix();
    rod.setMatrixAt(j, dummy.matrix);
    dummy.position.set(Math.cos(a) * r, y - 0.03 * j, -Math.sin(a) * r);
    dummy.scale.setScalar(ARMS[j].size * size);
    dummy.updateMatrix();
    planet.setMatrixAt(j, dummy.matrix);
  }
  rod.instanceMatrix.needsUpdate = planet.instanceMatrix.needsUpdate = true;
}

export default function Sigmoid({ place }) {
  const geo = useMemo(() => ({
    house: houseGeo(),
    glow: glowGeo(),
    rod: new BoxGeometry(1, 0.045, 0.06).translate(0.5, 0, 0),
    planet: new IcosahedronGeometry(1, 1),
  }), []);
  const ghostMat = useMemo(() => new MeshBasicMaterial({ color: "#19e3ff", transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), []);
  const glowMat = useMemo(() => new MeshBasicMaterial({ vertexColors: true }), []);
  const rods = useRef(null);
  const planets = useRef(null);
  const ghostRods = useRef(null);
  const ghostPlanets = useRef(null);
  const bead = useRef(null);
  const st = useRef({ t: 0, solid: [0, 0, 0], ghost: [0, 0, 0] });

  const draw = (dt) => {
    const a = st.current;
    a.t += dt;
    const n = Math.floor(a.t / PACE);
    const s = a.t - n * PACE;
    const look = easeOutBack(s / 0.45); // the ghost goes first
    const follow = smoothstep(1.15, 1.85, s);
    for (let j = 0; j < ARMS.length; j++) {
      a.ghost[j] = pose(j, n) + ARMS[j].step * look;
      a.solid[j] = pose(j, n) + ARMS[j].step * follow;
    }
    const doubting = n % DOUBT === DOUBT - 1;
    const shiver = doubting ? smoothstep(0.55, 0.85, s) : 0;
    const gone = doubting ? smoothstep(0.95, 1.4, s) : 0;
    // caught up, the ghost sits inside the solid and is not worth drawing
    const size = 1.22 * (1 - gone) * (doubting || n === 0 ? 1 : 1 - smoothstep(1.7, 1.9, s) * 0.96);
    ghostMat.opacity = 0.62 * (1 - gone) * (shiver > 0 ? 0.6 + 0.4 * Math.sin(a.t * 40) : 1);
    setArms(rods.current, planets.current, a.solid, 1, 0, a.t);
    setArms(ghostRods.current, ghostPlanets.current, a.ghost, size, shiver * 0.11, a.t);
    bead.current.position.copy(spineAt(((s / PACE) * 2.4 - 1.2), 1.11));
    bead.current.scale.setScalar(doubting && s > 0.95 ? 0.001 : 0.13);
  };

  useLayoutEffect(() => {
    ARMS.forEach((arm, j) => {
      planets.current.setColorAt(j, tint.set(arm.hex));
      rods.current.setColorAt(j, tint.set("#e8b04a"));
    });
    draw(0);
    for (const m of [rods, planets, ghostRods, ghostPlanets]) m.current.frustumCulled = false;
  });
  useFrame((_, dt) => {
    if (Math.hypot(live.seal.x - place.x, live.seal.z - place.z) < 60) draw(Math.min(dt, 0.05));
  });

  const brass = mat("#ffffff", { roughness: 0.4 });
  return (
    <group position-y={LIFT}>
      <mesh geometry={geo.house} material={mat("#ffffff", { vertexColors: true, roughness: 0.5 })} castShadow receiveShadow />
      <mesh geometry={geo.glow} material={glowMat} />
      <instancedMesh ref={rods} args={[geo.rod, brass, ARMS.length]} />
      <instancedMesh ref={planets} args={[geo.planet, brass, ARMS.length]} castShadow />
      <instancedMesh ref={ghostRods} args={[geo.rod, ghostMat, ARMS.length]} />
      <instancedMesh ref={ghostPlanets} args={[geo.planet, ghostMat, ARMS.length]} />
      <mesh ref={bead} geometry={geo.planet} material={lamp("#19e3ff", 1.4)} />
    </group>
  );
}

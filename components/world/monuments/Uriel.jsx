"use client";

// URIEL: the palm coast's lighthouse. A flame in the lantern holds a small graph; one window of the shaft is lit, and it
// changes slowly; the beam goes there and back along the beach, stops on one thing at a time and never washes all of it.

import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, BackSide, BoxGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, LatheGeometry, MeshBasicMaterial, Object3D, RingGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { beamTour, SITES } from "../../../lib/world/coast";
import { dockPoint, PLACE_BY_ID } from "../../../lib/world/places";
import { live } from "../../../lib/world/store";
import { smoothstep } from "../life/util";
import { mat } from "../palette";

const TAU = Math.PI * 2;
const S = 1.7; // the scene's LAB_SCALE: beam targets are read in world metres
const FOOT = 0.45;
const DECK = 5.4;
const FLAME = DECK + 0.2;
const HEART = FLAME + 0.62;
const shaftR = (y) => 1.04 - ((y - FOOT) / (DECK - FOOT)) * 0.42;
const WINDOWS = [[-0.5, 1.7], [0.45, 2.35], [-0.15, 3.0], [0.62, 3.55], [-0.55, 4.1], [0.1, 4.65]];
const ORDER = [2, 4, 1, 5, 0, 3];
// [angle from the camera side, reach in world metres] of each thing the beam stops on: the dock first, where the pup may be
const polar = (x, z) => [Math.atan2(x - SITES["p-uriel"][0], z - SITES["p-uriel"][1]), Math.hypot(x - SITES["p-uriel"][0], z - SITES["p-uriel"][1])];
const dock = dockPoint(PLACE_BY_ID["p-uriel"]);
const STOPS = beamTour([dock.x, dock.z]).map(([x, z]) => polar(x, z));
const POOL = 2.2;
const DWELL = 2.6;
const TURN = 2.8;
const NODES = [[0, 0.02, 0], [-0.27, -0.2, 0.08], [0.25, -0.24, -0.08], [0.3, 0.1, 0.12], [-0.28, 0.14, -0.1], [0.06, 0.4, 0.02], [-0.04, -0.4, -0.12], [0.02, 0.18, 0.28], [0, -0.1, -0.3]];
const EDGES = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 6], [2, 6], [3, 5], [4, 5], [1, 4], [2, 3], [0, 7], [5, 7], [0, 8], [6, 8]];

function paint(source, hex, top) {
  const g = source.index ? source.toNonIndexed() : source;
  g.deleteAttribute("uv");
  const a = new Color(hex), b = new Color(top ?? hex), c = new Color();
  const at = g.attributes.position;
  const out = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) {
    c.lerpColors(a, b, top ? Math.min(1, Math.max(0, (at.getY(i) - FOOT) / (DECK - FOOT))) : 0);
    out.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new Float32BufferAttribute(out, 3));
  return g;
}
const lathe = (profile, hex, seg = 14, top) => paint(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), seg), hex, top);
const cyl = (top, bottom, h, x, y, z, hex, seg = 12) => paint(new CylinderGeometry(top, bottom, h, seg).translate(x, y + h / 2, z), hex);
const ball = (r, x, y, z, hex, sy = 1) => paint(new IcosahedronGeometry(r, 1).scale(1, sy, 1).translate(x, y, z), hex);

function arch(w, h, a, y, out, hex) {
  const r = shaftR(y) + out;
  return [
    paint(new BoxGeometry(w, h, 0.08), hex),
    paint(new CylinderGeometry(w / 2, w / 2, 0.08, 10, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, h / 2, 0), hex),
  ].map((g) => g.translate(0, y, r).rotateY(a));
}

function bodyGeo() {
  const shaft = lathe([[shaftR(FOOT), FOOT], [shaftR(2), 2], [shaftR(3.5), 3.5], [shaftR(5), 5], [shaftR(DECK), DECK]], "#fdeed3", 14, "#fffaec");
  // past their hex: the warm light eats a plain cream
  shaft.attributes.color.array.forEach((v, i, a) => (a[i] = v * [1.2, 1.3, 1.5][i % 3]));
  const parts = [
    lathe([[2.75, 0], [2.78, 0.14], [2.66, 0.24], [2.5, 0.25]], "#f2907c", 24),
    lathe([[2.5, 0.25], [1.62, 0.26], [1.6, 0.4], [1.48, FOOT], [0, FOOT]], "#fbe7cc", 20),
    lathe([[1.22, FOOT], [1.2, 0.68], [1.08, 0.76], [1.0, 0.78]], "#e2735c"),
    shaft,
    ...[1.95, 3.7].map((y) => cyl(shaftR(y + 0.24) + 0.035, shaftR(y) + 0.035, 0.24, 0, y, 0, "#f08a72", 14)),
    lathe([[shaftR(DECK - 0.5), DECK - 0.5], [0.78, DECK - 0.22], [1.08, DECK - 0.04], [1.14, DECK + 0.06], [1.08, DECK + 0.14], [0, DECK + 0.14]], "#f08a72"),
    paint(new TorusGeometry(1.06, 0.035, 5, 28).rotateX(Math.PI / 2).translate(0, DECK + 0.5, 0), "#7d4f5c"),
    cyl(0.56, 0.62, 0.12, 0, DECK + 0.12, 0, "#e8b04a", 8),
    paint(new TorusGeometry(0.7, 0.06, 5, 24).rotateX(Math.PI / 2).translate(0, DECK + 1.6, 0), "#e8b04a"),
    lathe([[0, DECK + 1.6], [0.98, DECK + 1.58], [1.0, DECK + 1.68], [0.74, DECK + 1.9], [0.52, DECK + 2.3], [0.2, DECK + 2.58], [0, DECK + 2.62]], "#e2684f", 16),
    cyl(0.06, 0.09, 0.3, 0, DECK + 2.55, 0, "#e8b04a", 8),
    ball(0.15, 0, DECK + 2.95, 0, "#ffc453"),
  ];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    parts.push(cyl(0.03, 0.03, 0.38, Math.sin(a) * 1.06, DECK + 0.14, Math.cos(a) * 1.06, "#7d4f5c", 5));
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 12;
    parts.push(cyl(0.028, 0.028, 1.38, Math.sin(a) * 0.68, DECK + 0.22, Math.cos(a) * 0.68, "#7d4f5c", 5));
  }
  for (const [a, y] of WINDOWS) parts.push(...arch(0.36, 0.42, a, y, -0.035, "#e8896c"), ...arch(0.24, 0.34, a, y - 0.02, 0.005, "#453a5c"));
  parts.push(...arch(0.56, 0.66, 0.05, 1.08, -0.02, "#fbe7cc"), ...arch(0.4, 0.56, 0.05, 1.04, 0.02, "#a9594a"));
  for (const [x, z, r] of [[-2.1, -0.9, 0.44], [-1.6, -1.6, 0.3], [2.0, -1.1, 0.5], [1.4, -1.75, 0.28], [2.3, -0.2, 0.26]]) parts.push(ball(r, x, 0.25 + r * 0.4, z, "#d9b49a", 0.7));
  for (const [x, z, r] of [[-1.75, 0.95, 0.34], [-2.2, 0.35, 0.26], [1.75, 0.95, 0.34], [2.2, 0.35, 0.26]]) {
    parts.push(ball(r, x, 0.22 + r * 0.75, z, "#5cbf8c", 0.85), ball(0.07, x + 0.1, 0.22 + r * 1.55, z + 0.1, "#ff8fa8"), ball(0.06, x - 0.14, 0.22 + r * 1.35, z + 0.18, "#ffd36a"));
  }
  return mergeGeometries(parts);
}

function fade(source, alpha, tint = () => [1, 1, 1]) {
  const g = source.index ? source.toNonIndexed() : source;
  g.deleteAttribute("uv");
  const at = g.attributes.position;
  const out = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i++) out.set([...tint(at.getX(i), at.getY(i), at.getZ(i)), alpha(at.getX(i), at.getY(i), at.getZ(i))], i * 4);
  g.setAttribute("color", new Float32BufferAttribute(out, 4));
  return g;
}

function parts() {
  const flame = lathe([[0, 0], [0.32, 0.06], [0.5, 0.24], [0.58, 0.46], [0.53, 0.68], [0.41, 0.84], [0.27, 1.0], [0.13, 1.2], [0, 1.44]], "#ff8a1f", 14);
  const at = flame.attributes.position, col = flame.attributes.color, c = new Color();
  const foot = new Color("#ffb52e"), mid = new Color("#ff8a1f"), tip = new Color("#ff5a14"), heart = new Color("#fff6b8");
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i);
    if (y < 0.62) c.lerpColors(foot, mid, y / 0.62); else c.lerpColors(mid, tip, (y - 0.62) / 0.82);
    const hot = Math.max(0, 1 - Math.abs(y - 0.35) / 0.4) * Math.max(0, 1 - Math.abs(at.getX(i)) / 0.55);
    col.setXYZ(i, ...c.lerp(heart, Math.min(1, 1.4 * hot) / 2).toArray());
    at.setX(i, at.getX(i) + 0.12 * (y / 1.44) ** 2);
  }
  flame.scale(1, 0.85, 1);
  const up = new Vector3(0, 1, 0), dir = new Vector3(), o = new Object3D();
  const threads = mergeGeometries(EDGES.map(([i, j]) => {
    const a = new Vector3(...NODES[i]), b = new Vector3(...NODES[j]);
    o.quaternion.setFromUnitVectors(up, dir.subVectors(b, a).normalize());
    return new CylinderGeometry(0.019, 0.019, a.distanceTo(b), 4).applyQuaternion(o.quaternion).translate(...a.add(b).multiplyScalar(0.5).toArray());
  }));
  const core = new Color("#fff6d0"), rim = new Color("#ffc24a");
  return {
    body: bodyGeo(),
    pane: mergeGeometries(arch(0.24, 0.34, 0, 0, 0, "#ffd45e").map((g) => g.translate(0, 0, -shaftR(0)))),
    flame,
    threads,
    node: new IcosahedronGeometry(1, 1),
    beam: fade(new CylinderGeometry(0.12, 1, 1, 20, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2), (x, y, z) => (z > 0.5 ? 0.4 : 0.85)),
    pool: fade(new RingGeometry(0, 1, 32, 9).rotateX(-Math.PI / 2), (x, y, z) => Math.min(1, (1 - Math.hypot(x, z)) / 0.45), (x, y, z) => c.lerpColors(core, rim, Math.hypot(x, z)).toArray()),
    halo: fade(new RingGeometry(0, 1.5, 32, 3), (x, y) => [1, 1, 0.45, 0][Math.round(Math.hypot(x, y) * 2)]),
  };
}

const dummy = new Object3D();
const aim = new Vector3();
const glass = (color, extra) => new MeshBasicMaterial({ color, toneMapped: false, transparent: true, depthWrite: false, ...extra });

export default function Uriel({ place }) {
  const geo = useMemo(parts, []);
  const look = useMemo(() => ({
    pane: new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: DoubleSide }),
    flame: glass("#ffffff", { vertexColors: true, side: BackSide }),
    threads: new MeshBasicMaterial({ color: "#fffbe6", toneMapped: false }),
    node: new MeshBasicMaterial({ color: "#fffbe6", toneMapped: false }),
    beam: glass("#ffc94a", { vertexColors: true, opacity: 0.72 }),
    pool: glass("#ffffff", { vertexColors: true, opacity: 0.85 }),
    halo: glass("#ffb060", { vertexColors: true, opacity: 0.4, blending: AdditiveBlending }), // laid over blue, orange goes grey
  }), []);
  const pane = useRef(null), flame = useRef(null), graph = useRef(null), nodes = useRef(null), beam = useRef(null), pool = useRef(null), halo = useRef(null);
  const time = useRef(0), pup = useRef({ lap: -1 });

  const draw = (dt, camera) => {
    const t = (time.current += dt);
    const k = Math.floor(t / 9), s = t - k * 9;
    const [a, y] = WINDOWS[ORDER[k % ORDER.length]];
    const on = smoothstep(0, 0.8, s) * (1 - smoothstep(8.2, 9, s)) * (1 + 0.03 * Math.sin(t * 7));
    const r = shaftR(y) + 0.035;
    pane.current.position.set(Math.sin(a) * r, y - 0.02, Math.cos(a) * r);
    pane.current.rotation.y = a;
    pane.current.scale.setScalar(Math.max(0.001, on));

    flame.current.scale.set(1 + 0.05 * Math.sin(t * 9.1), 1 + 0.07 * Math.sin(t * 7.3 + 1), 1 + 0.05 * Math.sin(t * 8.2 + 2));
    graph.current.rotation.y = t * 0.3;
    const recalled = Math.floor(t / 1.1) % NODES.length;
    NODES.forEach((p, i) => {
      dummy.position.set(...p);
      dummy.scale.setScalar(i === recalled ? 0.095 : i ? 0.052 : 0.075);
      dummy.updateMatrix();
      nodes.current.setMatrixAt(i, dummy.matrix);
    });
    nodes.current.instanceMatrix.needsUpdate = true;

    const stop = Math.floor(t / (DWELL + TURN)), u = smoothstep(DWELL, DWELL + TURN, t - stop * (DWELL + TURN));
    // the pup's spot is read once, as the beam turns back to the dock, and held until it leaves
    const lap = Math.floor((t + TURN) / (STOPS.length * (DWELL + TURN)));
    if (lap !== pup.current.lap) {
      const dx = live.seal.x - place.x, dz = live.seal.z - place.z, d = Math.hypot(dx, dz);
      pup.current = { lap, at: d < 11 ? [Math.atan2(dx, dz), d] : STOPS[0] };
    }
    const where = (n) => (n % STOPS.length ? STOPS[n % STOPS.length] : pup.current.at);
    halo.current.quaternion.copy(camera.quaternion);
    const [a0, d0] = where(stop), [a1, d1] = where(stop + 1);
    const angle = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * u, reach = (d0 + (d1 - d0) * u) / S;
    pool.current.position.set(Math.sin(angle) * reach, 0.06, Math.cos(angle) * reach);
    pool.current.scale.setScalar(POOL / S);
    beam.current.position.set(Math.sin(angle) * 0.15, HEART, Math.cos(angle) * 0.15);
    const length = beam.current.position.distanceTo(pool.current.position);
    beam.current.lookAt(beam.current.parent.localToWorld(aim.copy(pool.current.position)));
    beam.current.scale.set(POOL / S, POOL / S, length);
    beam.current.material.opacity = 0.72 * (1 - 0.3 * Math.max(0, Math.cos(angle))); // dim in front of the dark windows
  };

  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    draw(0, camera);
  });
  useFrame((state, dt) => draw(Math.min(dt, 0.05), state.camera));

  return (
    <group>
      <mesh geometry={geo.body} material={mat("#ffffff", { vertexColors: true, roughness: 0.55 })} castShadow receiveShadow />
      <mesh ref={pane} geometry={geo.pane} material={look.pane} />
      <mesh ref={flame} position={[0, FLAME, 0]} geometry={geo.flame} material={look.flame} />
      <group ref={graph} position={[0, HEART + 0.02, 0]} scale={0.8}>
        <mesh geometry={geo.threads} material={look.threads} />
        <instancedMesh ref={nodes} args={[geo.node, look.node, NODES.length]} />
      </group>
      <mesh ref={beam} geometry={geo.beam} material={look.beam} />
      <mesh ref={pool} geometry={geo.pool} material={look.pool} />
      <mesh ref={halo} position={[0, HEART, 0]} geometry={geo.halo} material={look.halo} renderOrder={-1} />
    </group>
  );
}

"use client";

// THE AKATSUKI HIDEOUT (place p-epsilon-hollow): the hall the seal walks into (lib/world/hideout.js holds it in; this draws).
// Eleven stone seals in cloaks sit round a red cloud; each wakes when its echo is caught (lib/world/story.js), the cloud
// opens with live.door, and the twelfth seat in the north wall fills when all are caught. Pieces live in ./hideout/.
// Local origin: the place centre [48, 68] on the snow.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, CylinderGeometry, MeshBasicMaterial, PlaneGeometry, Vector3 } from "three";
import { HIDEOUT, STATUES } from "../../../lib/world/hideout";
import { getUi, live } from "../../../lib/world/store";
import { complete, lit } from "../../../lib/world/story";
import { cancelTravel } from "../../../lib/world/travel";
import { mat } from "../palette";
import { breath, bulbs, face } from "./hideout/face";
import { KIND, join, part } from "./hideout/parts";
import { plates } from "./hideout/plates";
import { banners, floor, motes, room } from "./hideout/room";
import { LAMPS, SEATS } from "./hideout/seats";
import { clothMaterial, floorMaterial, moteMaterial, stoneMaterial, uniforms } from "./hideout/shaders";
import { statues } from "./hideout/statues";

const ASK_RED = new Color("#ff0a12").multiplyScalar(3.2);
const HEAD = [0.3, 3].map((y) => new Vector3(STATUES[0][0], y, STATUES[0][1])); // the head statue, foot to crown
const O = [48, 68]; // the place centre: everything below is drawn relative to it
const rel = (x, z) => [x - O[0], 0, z - O[1]];

// The eleven: the maths EPSILON-HOLLOW itself runs on (github.com/teerthsharma/Epsilon-Hollow at 36b1400; aether-core =
// kernel/epsilon/epsilon/crates/aether-core/src), ranked by how central each is to the kernel and its README.
// [member, idea, formula]. 1 takes Pain's place.
export const THEOREMS = [
  ["Pain", "Certified β₀", "β₀ = n − #{hₖ < t}, hₖ ∉ [s/√r, s√r]"], // aether-core/certified_betti.rs certified_beta0; ManifoldFS fs/encoder.rs
  ["Konan", "Loop score of a loss curve", "ℓ = min(1, c(κε*)/m), c = E − V + β₀"], // aether-core/trajectory_shape.rs fold_score; ml_engine/stratum.rs
  ["Itachi", "Spherical Voronoi cells", "cell(x) = argminᵢ d(x, cᵢ) on S²"], // aether-core/tss.rs SphericalVoronoiIndex; scheduler, fs, firewall
  ["Kisame", "Certified attention top-k", "min_T(ŝᵢ − rᵢ) > max_¬T(ŝⱼ + rⱼ)"], // aether-core/attention.rs certified_top_k
  ["Deidara", "Free-face collapse eviction", "evict leaf ⇔ ref = 0, no live child"], // ml_engine/foliation.rs pick_victim
  ["Sasori", "Certified nearest centroid", "d(q, c*) ≤ d(q, ∂block), else scan"], // aether-core/tss.rs SphericalGridHashIndex::locate
  ["Hidan", "Governor gain margin", "α + β/Δt < 1 ⇒ ρ ∈ (0, 1)"], // aether-verified/aether_agcr.rs gain_margin_stable; governor.rs adapt
  ["Kakuzu", "Spectral contraction", "T(S) = (1−α)S + αP, Lip = 1−α"], // aether-core/scm.rs; scheduler, manifold_fs, topo_ram
  ["Tobi", "Participation ratio", "PR = 3/(3 + 4ρ₁² + 2ρ₂²) ∈ [⅓, 1]"], // aether-core/trajectory_shape.rs participation_ratio
  ["Zetsu", "Bytes to points on S²", "p = G·h(block) / ‖G·h(block)‖"], // fs/encoder.rs encode_data
  ["Orochimaru", "Hyperbolic capacity", "δ_euc/δ_hyp ≥ c·ln b·D(D−1)/2"], // aether-core/hyperbolic_capacity.rs separation_ratio; topo_ram
];

const READ_AT = 1.95; // m from a statue's centre: the pup is standing at it
const rowUv = (g, base, i) => {
  const uv = g.attributes.uv;
  for (let n = 0; n < uv.count; n++) uv.setY(n, 1 - (i + 1 - base[n]) / THEOREMS.length);
  uv.needsUpdate = true;
};

function build() {
  const map = plates(THEOREMS);
  const shared = uniforms(map);
  const { solid, cloth, D } = statues();
  const read = part(new PlaneGeometry(4.3, 0.94), "#ffffff", { kind: KIND.plate, glow: 0.2 });
  const readBase = Array.from({ length: read.attributes.uv.count }, (_, n) => read.attributes.uv.getY(n));
  return {
    shared,
    lamp: LAMPS.map((_, i) => new Color("#ff7426").lerp(SEATS[i].glow, 0.22).multiplyScalar(2.3)),
    stone: stoneMaterial(shared),
    // the lifted plate is read over whatever lantern hangs in the way
    plateMat: stoneMaterial(shared, { depthTest: false, depthWrite: false, transparent: true }),
    cloth: clothMaterial(shared),
    floorMat: floorMaterial(shared),
    moteMat: moteMaterial(shared),
    hall: join([...solid, ...room(D)]),
    cloaks: join([...cloth.map((g) => g.toNonIndexed()), ...banners().cloth].map(strip)),
    floor: floor(),
    motes: motes(),
    read,
    readBase,
    face: face(D),
    faceMat: mat("#ffffff", { vertexColors: true, roughness: 0.9 }).clone(),
    bulbs: bulbs(),
    bulbMat: mat("#ff5230", { emissive: "#ff3a1c", emissiveIntensity: 1.6, roughness: 0.6 }).clone(),
    breath: breath(),
    breathMat: new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    terrace: new CylinderGeometry(2.4, 2.6, 0.12, 9).translate(0, 0.06, 0),
  };
}
function strip(g) {
  for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color", "aSeat", "aR", "aEdge"].includes(name)) g.deleteAttribute(name);
  return g;
}

const step = (from, to, by) => from + Math.min(by, Math.max(-by, to - from));
const size = new Vector3(), red = new Vector3();

export default function Hideout() {
  const { mouth, hall } = HIDEOUT;
  const k = useMemo(build, []);
  const read = useRef(null);
  const outer = useRef(null);
  const at = useRef({ wake: null, seat: -1, up: 0, fade: 1 });

  useFrame((state, delta) => {
    const s = live.seal;
    const far = Math.hypot(s.x - hall.x, s.z - hall.z);
    if (far > 60) return;
    const dt = Math.min(delta, 0.1);
    const u = k.shared;
    u.uTime.value = state.clock.elapsedTime;
    u.uDoor.value = live.door ?? 0;
    u.uSink.value = live.sink ?? 0;
    // the cloud leans a little toward a pup in the hall, more with every echo home
    let home = 0;
    for (let i = 0; i < 11; i++) home += lit(i) ? 1 : 0;
    u.uHome.value = home;
    const reach = far < hall.r ? (Math.min(1, far) * (0.36 + 0.04 * home)) / (far || 1) : 0, ease = Math.min(1, dt * 1.5);
    u.uLean.value.x += ((s.x - hall.x) * reach - u.uLean.value.x) * ease;
    u.uLean.value.y += ((s.z - hall.z) * reach - u.uLean.value.y) * ease;
    u.uScale.value = state.gl.getDrawingBufferSize(size).y * 0.5 * state.camera.projectionMatrix.elements[5];

    // a seat wakes over a second if the pup is there to see it; otherwise it is simply found awake
    const first = at.current.wake === null;
    const wake = (at.current.wake ??= new Float32Array(12));
    const watching = !first && far < hall.r + 9;
    for (let i = 0; i < 12; i++) {
      const to = (i < 11 ? lit(i) : complete()) ? 1 : 0;
      wake[i] = watching ? step(wake[i], to, dt) : to;
    }
    u.uWake.value.set(wake);
    for (let i = 0; i < 11; i++) {
      const c = k.lamp[i];
      u.uLampCol.value[i].set(c.r, c.g, c.b).multiplyScalar(wake[i]);
    }
    // the head statue asking: red eyes, and its lantern's light turns red behind it
    const ask = (u.uAsk.value = step(u.uAsk.value, getUi().ask || getUi().word ? 1 : 0, dt * 3));
    u.uLampCol.value[0].lerp(red.set(ASK_RED.r, ASK_RED.g, ASK_RED.b), ask);

    // indoors the whole face goes, so the follow camera sees the pup
    const inside = far < hall.r + 0.5 || (Math.abs(s.x - mouth.x) < HIDEOUT.door + 0.2 && s.z < mouth.z + 0.4 && s.z > hall.z);
    const fade = (at.current.fade = step(at.current.fade, inside ? 0 : 1, dt * 4));
    outer.current.visible = fade > 0.01;
    const breathe = 0.6 + 0.4 * Math.sin(state.clock.elapsedTime * 1.6);
    k.faceMat.opacity = k.bulbMat.opacity = fade;
    k.faceMat.transparent = k.bulbMat.transparent = fade < 0.99;
    k.breathMat.opacity = fade * breathe;

    // the plate of the statue the pup stands at lifts and turns to be read
    let near = -1, best = READ_AT;
    for (let i = 0; i < 11; i++) {
      const d = Math.hypot(s.x - hall.x - SEATS[i].x, s.z - hall.z - SEATS[i].z);
      if (d < best) [near, best] = [i, d];
    }
    const a = at.current;
    if (near === 0 && getUi().ask) near = -1; // the head statue asks with its face clear
    if (near >= 0 && near !== a.seat && a.up < 0.05) {
      a.seat = near;
      rowUv(k.read, k.readBase, near);
    }
    a.up = step(a.up, near >= 0 && near === a.seat ? 1 : 0, dt * 4);
    const plate = read.current;
    plate.visible = a.up > 0.01;
    if (plate.visible) {
      const seat = SEATS[a.seat];
      const e = a.up * a.up * (3 - 2 * a.up);
      plate.position.set(seat.x, 0.3 + 2.85 * e, seat.z + 0.95 - 0.2 * e);
      plate.scale.setScalar(0.3 + 0.7 * e);
    }
  });

  // a tap on the head statue, from inside, opens the password's field: a tablet shows its keyboard only within a tap
  const tap = (e) => {
    const ui = getUi();
    if (e.delta > 8 || at.current.fade > 0.5 || ui.open || ui.cutscene || ui.crossing || e.ray.distanceSqToSegment(HEAD[0], HEAD[1]) > 1.5) return;
    e.stopPropagation();
    cancelTravel(live); // the ground in front may have taken the same tap, and a trip under way would close the field
    document.getElementById("password")?.focus({ preventScroll: true });
  };

  return (
    <group name="hideout" onClick={tap}>
      <mesh geometry={k.terrace} material={mat(HIDEOUT.edge, { roughness: 0.9 })} />
      <group position={rel(hall.x, hall.z)}>
        <mesh geometry={k.hall} material={k.stone} />
        <mesh geometry={k.cloaks} material={k.cloth} />
        <mesh geometry={k.floor} material={k.floorMat} />
        <points geometry={k.motes} material={k.moteMat} frustumCulled={false} raycast={() => null} />
        <mesh ref={read} geometry={k.read} material={k.plateMat} renderOrder={10} rotation={[-0.47, 0, 0]} visible={false} frustumCulled={false} raycast={() => null} />
      </group>
      <group ref={outer} position={rel(mouth.x, mouth.z)}>
        <mesh geometry={k.face} material={k.faceMat} />
        <mesh geometry={k.bulbs} material={k.bulbMat} />
        <mesh geometry={k.breath} material={k.breathMat} raycast={() => null} />
      </group>
    </group>
  );
}

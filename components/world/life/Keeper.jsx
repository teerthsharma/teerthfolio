"use client";

// PENGUIN KEEPER, drawn: goal, net, lines, ball, keeper, penguins and the fish score (rules: lib/world/keeper.js). Two draw calls:
// the beams are instanced, the rest batched (Firefox has no WEBGL_multi_draw, so it draws a batch piece by piece).

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BoxGeometry, Color, CylinderGeometry, DynamicDrawUsage, Float32BufferAttribute, IcosahedronGeometry, InstancedMesh, Matrix4, Object3D, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BALL_R, CROWD, FISH, KEEPERS, PITCH, makeKeeper, tickKeeper } from "../../../lib/world/keeper";
import { live } from "../../../lib/world/store";
import { heightAt } from "../../../lib/world/terrain";
import { WORLD } from "../Controller";
import { buildBody, buildFlipper, buildFoot } from "../Penguins";
import { buildFish } from "../Props";
import { paint } from "./hunt/fx";
import { bare, batch, dye, put, span } from "./batch";
import { damp, easeOutBack, smoothstep } from "./util";

const H = 2.1, BACK = 1.6, POLE = 3.7;
const { x: CX, half: HALF, goalZ: GZ, netZ: NZ, spotZ: SZ, lineZ: LZ } = PITCH;
const WOOD = "#b98b66", PALE = "#d9b58c", CORD = "#5d7cb5", LINE = "#58aae8";
const SCARVES = ["#ff5a7a", "#ffb52e", "#2fc4a4", "#8b6cf0", "#38a7ff", "#ff8a3a", "#ff5a7a"];
const ground = (x, z) => heightAt(x, z);
const smooth = (v) => smoothstep(0, 1, v);

function log() {
  const g = paint(new CylinderGeometry(0.5, 0.56, 1, 7, 6), (x, y, z, nx, ny, nz, c) => c.set(Math.abs(Math.sin(y * 19 + Math.atan2(x, z) * 2)) > 0.86 ? "#c9b39b" : "#ffffff"));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = 1 + 0.12 * Math.sin(y * 23);
    p.setXYZ(i, p.getX(i) * k + 0.14 * Math.sin(y * 7), y, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
// s: which side the thumb is on. Two shapes: a mirrored instance would be drawn inside out
function mitten(s) {
  const ball = (r, x, y, z, sx, sy, sz, c) => paint(new SphereGeometry(r, 12, 10).scale(sx, sy, sz).translate(x, y, z), c);
  const cuff = paint(new CylinderGeometry(0.15, 0.16, 0.1, 12).translate(0, -0.21, 0), "#fff4e6");
  return mergeGeometries([ball(0.26, 0, 0.03, 0, 0.95, 1.1, 0.7, "#ff4d6d"), ball(0.11, s * 0.21, -0.05, 0.04, 1, 1.25, 0.9, "#ff4d6d"), ball(0.07, 0, 0.1, 0.17, 1.6, 0.6, 0.5, "#ffd1da"), cuff]);
}
function ball() {
  const g = bare(new IcosahedronGeometry(BALL_R, 3));
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new Color(), v = new Vector3(), a = new Vector3(), b = new Vector3();
  const t = (1 + Math.sqrt(5)) / 2;
  const spots = [-1, 1].flatMap((i) => [-t, t].flatMap((j) => [new Vector3(0, i, j), new Vector3(i, j, 0), new Vector3(j, 0, i)])).map((s) => s.normalize());
  for (let i = 0; i < p.count; i += 3) {
    v.fromBufferAttribute(p, i).add(a.fromBufferAttribute(p, i + 1)).add(b.fromBufferAttribute(p, i + 2)).normalize();
    c.set(spots.some((s) => s.dot(v) > 0.925) ? "#2b3566" : "#ff6b81");
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  g.setAttribute("color", new Float32BufferAttribute(col, 3));
  return g;
}

const NET = [];
function cords(from, to, n, pieces) {
  for (let i = 0; i <= n; i++) for (let j = 0; j < pieces; j++) NET.push([from(i / n, j / pieces), to ? to(i / n, j / pieces) : from(i / n, (j + 1) / pieces)]);
}
const back = (u, v) => [CX - HALF + 2 * HALF * u, BACK * v, NZ];
cords((u, v) => back(u, v), null, 14, 4);
cords((v, u) => back(u, v), (v, u) => back(u + 1 / 8, v), 4, 8);
const BULGES = NET.length;
cords((u, v) => [CX - HALF + 2 * HALF * u, H + (BACK - H) * v, GZ + (NZ - GZ) * v], null, 14, 1);
for (const s of [-1, 1]) {
  const side = (u, v) => [CX + s * HALF, (H + (BACK - H) * u) * v, GZ + (NZ - GZ) * u];
  cords(side, null, 3, 1);
  cords((v, u) => side(u, v), (v) => side(1, v), 4, 1);
}

const LINES = [
  [CX - HALF, GZ, CX + HALF, GZ],
  [CX - HALF + 0.2, GZ, CX - HALF + 0.2, GZ + 2.4], [CX + HALF - 0.2, GZ, CX + HALF - 0.2, GZ + 2.4], [CX - HALF + 0.2, GZ + 2.4, CX + HALF - 0.2, GZ + 2.4],
  [CX - HALF - 1.7, GZ, CX - HALF - 1.7, SZ + 1.5], [CX + HALF + 1.7, GZ, CX + HALF + 1.7, SZ + 1.5], [CX - HALF - 1.7, SZ + 1.5, CX + HALF + 1.7, SZ + 1.5],
];
const LOGS = [
  ...[-1, 1].flatMap((s) => [
    [CX + s * HALF, -0.1, GZ, CX + s * HALF, H + 0.1, GZ, 0.34, WOOD],
    [CX + s * HALF, H - 0.1, GZ, CX + s * (HALF + 0.15), POLE, GZ, 0.2, PALE],
    [CX + s * HALF, -0.1, NZ, CX + s * HALF, BACK + 0.1, NZ, 0.2, PALE],
  ]),
  [CX - HALF - 0.3, H, GZ, CX + HALF + 0.3, H, GZ, 0.26, WOOD],
  [CX - HALF, BACK, NZ, CX + HALF, BACK, NZ, 0.14, PALE],
];
const sag = (x) => POLE - 0.1 - 0.22 * (1 - ((x - CX) / HALF) ** 2);
const ROPE = 10;

function build() {
  const penguins = CROWD.length + 1;
  const { mesh, ids } = batch({
    body: [bare(buildBody()), penguins],
    flipper: [bare(buildFlipper()), penguins * 2],
    foot: [bare(buildFoot()), penguins * 2],
    scarf: [paint(new TorusGeometry(0.245, 0.055, 6, 18).rotateX(Math.PI / 2), "#ffffff"), penguins],
    left: [mitten(-1), 1],
    right: [mitten(1), 1],
    log: [log(), LOGS.length],
    disc: [paint(new CylinderGeometry(1, 1, 0.02, 20), "#ffffff"), penguins + 2],
    ball: [ball(), 1],
    fish: [bare(buildFish(1)), FISH],
  });
  const beams = new InstancedMesh(paint(new BoxGeometry(1, 1, 1), "#ffffff"), mesh.material.clone(), NET.length + LINES.length * 8 + ROPE);
  beams.material.userData.essential = false; // the boot's stand-in can place instances
  beams.instanceMatrix.setUsage(DynamicDrawUsage);
  beams.frustumCulled = false;
  beams.raycast = () => {};
  mesh.add(beams); // hidden with the rest
  let n = 0;
  NET.forEach(([a, b]) => {
    span(beams, n, ...a, ...b, 0.035);
    dye(beams, n++, CORD);
  });
  for (const [ax, az, bx, bz] of LINES) for (let i = 0; i < 8; i++) {
    const x0 = ax + ((bx - ax) * i) / 8, z0 = az + ((bz - az) * i) / 8, x1 = ax + ((bx - ax) * (i + 1)) / 8, z1 = az + ((bz - az) * (i + 1)) / 8;
    span(beams, n, x0, ground(x0, z0) + 0.025, z0, x1, ground(x1, z1) + 0.025, z1, 0.11);
    beams.getMatrixAt(n, M);
    beams.setMatrixAt(n, M.multiply(FLAT));
    dye(beams, n++, LINE);
  }
  for (let i = 0; i < ROPE; i++) {
    const a = CX - HALF - 0.15 + ((2 * HALF + 0.3) * i) / ROPE, b = a + (2 * HALF + 0.3) / ROPE;
    span(beams, n, a, sag(a), GZ, b, sag(b), GZ, 0.06);
    dye(beams, n++, "#7a5238");
  }
  LOGS.forEach(([ax, ay, az, bx, by, bz, thick, hex], i) => {
    span(mesh, ids.log[i], ax, ay, az, bx, by, bz, thick, "y");
    dye(mesh, ids.log[i], hex);
  });
  put(mesh, ids.disc[0], CX, ground(CX, SZ) + 0.02, SZ, 0.62, 1, 0.62);
  dye(mesh, ids.disc[0], LINE);
  put(mesh, ids.disc[1], CX, ground(CX, SZ) + 0.032, SZ, 0.46, 1, 0.46);
  dye(mesh, ids.disc[1], "#f4f2fb");
  SCARVES.forEach((hex, i) => dye(mesh, ids.scarf[i], hex));
  for (let i = 2; i < ids.disc.length; i++) dye(mesh, ids.disc[i], "#c3c8ee");
  return { mesh, ids, beams };
}

const M = new Matrix4(), FLAT = new Matrix4().makeScale(1, 0.12, 1);
const rig = new Object3D(), limb = new Object3D(), out = new Matrix4();
rig.add(limb);
const roll = new Quaternion(), axis = new Vector3();

function part(mesh, id, x, y, z, rx = 0, rz = 0, s = 1) {
  limb.position.set(x, y, z);
  limb.rotation.set(rx, 0, rz);
  limb.scale.setScalar(s);
  limb.updateMatrix();
  mesh.setMatrixAt(id, out.multiplyMatrices(rig.matrix, limb.matrix));
}
// i: which penguin. arm: how high its flippers are (0 down, 1 up). flat: on its back with its feet in the air.
function penguin(fx, i, x, y, z, size, yaw, arm, pitch, lean, flat = 0, wave = 0) {
  const { mesh, ids } = fx;
  rig.position.set(x, y + flat * 0.34 * size, z);
  rig.rotation.set(pitch - flat * 1.5, yaw, lean, "YXZ");
  rig.scale.setScalar(size);
  rig.updateMatrix();
  part(mesh, ids.body[i], 0, 0, 0);
  part(mesh, ids.scarf[i], 0, 0.62, 0, 0, 0, 1.08);
  for (let k = 0; k < 2; k++) {
    const s = k ? 1 : -1;
    part(mesh, ids.flipper[i * 2 + k], s * 0.3, 0.6, 0, 0, s * (0.35 + arm * 2.1));
    part(mesh, ids.foot[i * 2 + k], s * (0.14 + flat * 0.06), 0.04 + flat * 0.02, 0.08 + flat * (0.34 + 0.05 * Math.sin(wave + k * 3)), -flat * 1.2, 0, 1 + flat * 0.5);
  }
  const shade = ids.disc[2 + i];
  put(mesh, shade, x, ground(x, z) + 0.015, z - flat * 0.4 * size, size * 0.36, 1, size * (0.3 + flat * 0.3));
}

export default function Keeper() {
  const K = useMemo(makeKeeper, []);
  const fx = useMemo(build, []);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const pose = useMemo(() => ({ lean: 0, gather: 0, net: true, fish: 0, hung: -9, x: CX }), []);

  useEffect(() => {
    live.props.push(K.ball);
    if (/[?&]debug\b/.test(window.location.search)) window.__keeper = K;
    return () => {
      const i = live.props.indexOf(K.ball);
      if (i !== -1) live.props.splice(i, 1);
      fx.mesh.dispose();
      for (const o of [fx.beams, fx.beams.geometry, fx.beams.material]) o.dispose();
    };
  }, [K, fx]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1), seal = live.seal;
    tickKeeper(K, dt, WORLD, live);
    const { mesh, ids } = fx;
    mesh.visible = Math.hypot(seal.x - CX, seal.z - PITCH.z) < 55;
    if (!mesh.visible) return;
    const t = K.now, scored = t - K.netAt, party = scored < 2.4, lifting = K.lift > 0 || t - K.liftAt < 1.2;
    const k = +K.big, spec = KEEPERS[k], calm = still ? 0 : 1;

    const moved = (K.x - pose.x) / Math.max(dt, 1e-3);
    pose.x = K.x;
    const reach = K.mode === "ready" ? K.dive : 0;
    pose.lean += ((reach ? -reach * 0.85 : 0) - pose.lean) * damp(14, dt);
    const flat = K.mode === "goal" ? smooth(scored / 0.25) * (1 - smooth((scored - 1.9) / 0.35)) : 0;
    const drop = K.big && t - K.swapAt < 0.9 ? (1 - easeOutBack(Math.min(1, (t - K.swapAt) / 0.9))) * 7 : 0;
    const bob = Math.abs(Math.sin(t * (Math.abs(moved) > 0.3 ? 11 : 2.4))) * (Math.abs(moved) > 0.3 ? 0.09 : 0.025) * calm;
    const size = spec.size, y = ground(K.x, LZ) + bob + drop + Math.abs(pose.lean) * 0.25 * size;
    const sway = Math.abs(moved) > 0.3 ? Math.sin(t * 11) * 0.12 * calm : 0;
    penguin(fx, 0, K.x, y, LZ, size, (K.ball.x - K.x) * 0.07 * (1 - flat) + flat * (K.x < CX ? -1.25 : 1.25), 0.15, 0.06 * (1 - flat), pose.lean + sway, flat, t * 14 * calm);
    const held = K.mode === "held";
    for (let h = 0; h < 2; h++) {
      const s = h ? 1 : -1, stretch = reach === s ? 1 : 0;
      limb.position.set(s * (held ? 0.24 : 0.5 + 0.12 * stretch + 0.1 * flat), held ? 0.36 : 0.46 + 0.22 * stretch + flat * 0.3, held ? 0.34 : 0.24 - 0.2 * flat);
      limb.rotation.set(0, held ? -s * 0.9 : 0, -s * (0.45 + stretch * 0.4 + flat));
      limb.scale.setScalar(k ? 0.95 : 1.05);
      limb.updateMatrix();
      mesh.setMatrixAt((h ? ids.right : ids.left)[0], out.multiplyMatrices(rig.matrix, limb.matrix));
    }

    pose.gather += ((lifting ? 1 : 0) - pose.gather) * damp(5, dt);
    CROWD.forEach((c, i) => {
      const g = pose.gather, a = Math.PI * (0.9 + (1.2 * i) / (CROWD.length - 1));
      const x = c.x + (seal.x + Math.cos(a) * 2.1 - c.x) * g, z = c.z + (seal.z + Math.sin(a) * 1.7 - c.z) * g;
      const jump = (party || lifting) && calm ? Math.abs(Math.sin(t * 8 + i * 1.3)) * 0.65 : 0;
      const yaw = Math.PI / 2 - 0.75 + g * (Math.atan2(seal.x - x, seal.z - z) - Math.PI / 2 + 0.75);
      penguin(fx, i + 1, x, ground(x, z) + jump + (still ? 0 : Math.abs(Math.sin(t * 1.4 + i)) * 0.03), z, 1.05 + 0.12 * (i % 3 === 1), yaw, party || lifting ? 1 : 0, 0, Math.sin(t * 1.1 + i * 2) * 0.05 * calm);
    });

    const b = K.ball, v = Math.hypot(b.vx, b.vz);
    if (v > 0.05) roll.premultiply(Q.setFromAxisAngle(axis.set(b.vz / v, 0, -b.vx / v), (v * dt) / BALL_R));
    rig.position.set(b.x, ground(b.x, b.z) + BALL_R + b.y, b.z);
    rig.quaternion.copy(roll);
    rig.scale.setScalar(1);
    rig.updateMatrix();
    mesh.setMatrixAt(ids.ball[0], rig.matrix);

    const bulge = scored < 2 ? Math.exp(-2.2 * scored) * Math.cos(9 * scored * calm) * 0.95 : 0;
    if (scored < 2.2 || pose.net) {
      pose.net = scored < 2.2;
      for (let i = 0; i < BULGES; i++) {
        const [a, c] = NET[i];
        span(fx.beams, i, a[0], a[1], a[2] - dent(a, K.netX) * bulge, c[0], c[1], c[2] - dent(c, K.netX) * bulge, 0.035);
      }
      fx.beams.instanceMatrix.needsUpdate = true;
    }

    if (K.fish > pose.fish) pose.hung = t;
    pose.fish = K.fish;
    for (let i = 0; i < FISH; i++) {
      const x = CX - HALF + 0.35 + (i * (2 * HALF - 0.7)) / (FISH - 1), on = i < K.fish;
      const s = on ? 1.35 * (i === K.fish - 1 ? easeOutBack(Math.min(1, (t - pose.hung) / 0.5)) : 1) : 0;
      put(mesh, ids.fish[i], x, sag(x) - 0.42 * s, GZ, s, s, s, Math.sin(t * 1.7 + i) * 0.5 * calm, Math.PI / 2, Math.sin(t * 2.3 + i * 2) * 0.12 * calm);
    }
  });

  return <primitive object={fx.mesh} />;
}

const Q = new Quaternion();
const dent = (p, hx) => (p[1] > 0.05 && p[1] < BACK - 0.05 ? Math.exp(-((p[0] - CX - hx) ** 2) / 0.9) * Math.sin((Math.PI * p[1]) / BACK) : 0);

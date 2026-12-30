"use client";

// WHAT HAPPENS WHILE YOU WALK, drawn: lib/world/events.js decides, this only shows it. A falling star, a fish run, the
// orca under the ice, a penguin stampede, time running backwards, the news gull and the letter it leaves.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { Color, DoubleSide, Group, IcosahedronGeometry, Matrix4, MeshBasicMaterial, Object3D, OctahedronGeometry, Vector3 } from "three";
import { step } from "../../../lib/world/echoes";
import { BREACH, FALL, GULL, LIE, PROWL, RUNNERS, SHOAL, TELL, REWIND, ev } from "../../../lib/world/events";
import { LETTER } from "../../../lib/world/places";
import { live } from "../../../lib/world/store";
import { story } from "../../../lib/world/story";
import { heightAt } from "../../../lib/world/terrain";
import { mat } from "../palette";
import { litTint } from "../../../lib/world/litTint";
import { buildBody, buildFlipper, buildFoot } from "../Penguins";
import { buildFish } from "../Props";
import { Pool, Ribbon, dye, flush, inst, put } from "./hunt/fx";
import { HINGE, beamGeometry, crackGeometry, discGeometry, envelopeGeometry, finGeometry, gullGeometry, jawGeometry, orcaGeometry, scrollGeometry, snowballGeometry, starGeometry, wingGeometry } from "./hunt/critters";
import { ghostFlock } from "./hunt/ghost";
import { standY } from "../../../lib/world/bridges";

const GHOSTS = 8;
const WAKE = 30;
const HOLE = 2.7; // m, the radius events.js calls a hit
const RAINBOW = ["#ff3d5a", "#ff8a00", "#ffd000", "#2ecc71", "#1e9bff", "#8b45f0"].map((h) => new Color(h));
const WATER = new Color("#0a2c5c"), FOAM = new Color("#3fa4dc"), PULSE = new Color("#7a35f0");
const SNOWS = ["#ffffff", "#e2f0ff", "#a8d0f4"];
const GLINTS = ["#ffc400", "#ff5a7a", "#1e9bff", "#8b45f0", "#2ecc71"];
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (k) => k * k * (3 - 2 * k);
const back = (k) => { const x = clamp(k) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
const mix = (a, b, k) => a + (b - a) * k;
const turn = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const a3 = new Vector3(), b3 = new Vector3(), m4 = new Matrix4(), hinge = new Matrix4(), b4 = new Matrix4();

function build() {
  // never cut away: these come between the eye and the pup on purpose
  const paint = (extra) => litTint(mat("#ffffff", { vertexColors: true, flat: false, roughness: 0.45, ...extra }).clone(), { cut: false });
  const basic = (extra) => new MeshBasicMaterial({ toneMapped: false, ...extra });
  const decalMat = basic({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = {
    decal: inst(discGeometry(), decalMat, 8, { colors: true, order: 1 }),
    crack: inst(crackGeometry(), basic({ vertexColors: true, side: DoubleSide }), 2, { colors: true }),
    star: inst(starGeometry(), paint({ emissive: "#ff9500", emissiveIntensity: 0.3, flat: true }), 1, { colors: true }),
    fish: inst(buildFish(1), paint({ roughness: 0.25, metalness: 0.2 }), SHOAL),
    fin: inst(finGeometry(), paint(), 1),
    orca: inst(orcaGeometry(), paint({ roughness: 0.3 }), 1),
    jaw: inst(jawGeometry(), paint({ roughness: 0.4 }), 1),
    body: inst(buildBody(), paint(), RUNNERS),
    flip: inst(buildFlipper(), paint(), RUNNERS * 2),
    foot: inst(buildFoot(), paint(), RUNNERS * 2),
    ball: inst(snowballGeometry(), paint({ flat: true, roughness: 0.8 }), 1),
    gull: inst(gullGeometry(), paint({ roughness: 0.6 }), 1),
    wing: inst(wingGeometry(), paint({ side: DoubleSide, roughness: 0.6 }), 2),
    scroll: inst(scrollGeometry(), paint(), 1),
    mail: inst(envelopeGeometry(), paint({ emissive: "#5a4320", emissiveIntensity: 0.35, flat: true }), 1),
    beam: inst(beamGeometry(), basic({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide }), 1, { order: 6 }),
  };
  const chunks = new Pool(new IcosahedronGeometry(0.5, 0), paint({ roughness: 0.7, vertexColors: false, flat: true }), 420, true);
  const sparks = new Pool(new OctahedronGeometry(0.5, 0), basic(), 200, true);
  const ribbon = new Ribbon(6, WAKE);
  const ghosts = ghostFlock(GHOSTS, { worn: false, share: 0.3 });
  const group = new Group();
  group.add(...Object.values(m), chunks.mesh, sparks.mesh, ribbon.mesh, ...ghosts.meshes);

  const rig = new Object3D(), parts = [-1, 1, -1, 1].map(() => new Object3D());
  parts.forEach((o) => rig.add(o));
  return {
    group, m, chunks, sparks, ribbon, ghosts, rig, parts,
    id: null, u: 0, yaw: 0, px: 0, pz: 0,
    wake: new Float32Array(WAKE * 2), woke: 0,
    fishUp: new Array(SHOAL).fill(false),
    scar: { x: 0, z: 0, at: -9 },
    popAt: null,
  };
}

const blocks = (fx, n, x, y, z, out, up, size, life, spread) => fx.chunks.burst(n, x, y, z, out, up, size, life, 20, SNOWS, spread);
const decal = (fx, x, z, hex, sx, sz = sx, ry = 0, lift = 0.05) => dye(fx.m.decal, put(fx.m.decal, x, heightAt(x, z) + lift, z, sx, 1, sz, ry), hex);
const crack = (fx, x, z, r, ry, hex = "#ffffff", lift = 0.09) => dye(fx.m.crack, put(fx.m.crack, x, heightAt(x, z) + lift, z, r, 1, r, ry), hex);

function starPath(k, out) {
  const j = 1 - clamp(k);
  return out.set(ev.x - ev.dir * 7.5 * j, heightAt(ev.x, ev.z) + 0.95 + 9 * j ** 1.25, ev.z - 9 * j);
}

const DRAW = {
  star(fx, u, t, dt, seal, eye, crossed) {
    const h = heightAt(ev.x, ev.z);
    if (u < FALL + 0.5) {
      for (let k = 0; k < WAKE; k++) {
        const age = k / (WAKE - 1), v = Math.min(1, u / FALL - age * 0.42);
        starPath(v, a3);
        starPath(v + 0.02, b3).sub(a3);
        if (b3.lengthSq() < 1e-6) b3.set(ev.dir, -1, 1);
        const fade = v <= 0 || (u > FALL && v >= 1) ? 0 : (1 - age) * clamp((FALL + 0.5 - u) * 2);
        for (let s = 0; s < 6; s++) fx.ribbon.set(s, k, a3.x, a3.y, a3.z, b3.x, b3.y, b3.z, 0.25 * (1 - age * 0.5), RAINBOW[s], fade, eye, (s - 2.5) * 0.23 * (1 - age * 0.4));
      }
      if (u < FALL && Math.random() < dt * 30) { starPath(u / FALL, a3); fx.sparks.emit(a3.x, a3.y, a3.z, Math.random() - 0.5, Math.random(), Math.random() - 0.5, 0.35, 0.8, 3, GLINTS[Math.floor(Math.random() * 5)]); }
    }
    if (crossed(FALL)) {
      blocks(fx, 46, ev.x, h + 0.2, ev.z, 5.5, 7, 0.42, 1.1, 0.8);
      fx.sparks.burst(30, ev.x, h + 0.8, ev.z, 7, 8, 0.42, 1, 12, GLINTS);
    }
    if (u < FALL) {
      starPath(u / FALL, a3);
      put(fx.m.star, a3.x, a3.y, a3.z, 1.2, 1.2, 1.2, 0, -0.45, -u * 7 * ev.dir);
      decal(fx, ev.x, ev.z, "#b06a00", 0.4 + (u / FALL) * 1.3);
      return;
    }
    const v = u - FALL, lie = v < LIE, spent = v - LIE;
    const on = v < LIE * 0.45 || ((v + (7 * v * v * v) / (3 * LIE * LIE)) * 1.7) % 1 < 0.62;
    if (lie) {
      const land = back(v / 0.35), y = h + 0.95 + Math.sin(t * 3) * 0.1, s = 1.2 * land * (on ? 1 : 0.82);
      dye(fx.m.star, put(fx.m.star, ev.x, y, ev.z, s, s, s, Math.sin(t * 2.2) * 0.75, -0.5, Math.sin(t * 1.4) * 0.12), on ? "#ffffff" : "#ff8a3a");
      decal(fx, ev.x, ev.z, on ? "#ffab00" : "#e0602a", on ? 2.3 : 1.6);
      decal(fx, ev.x, ev.z, "#ff6a00", (on ? 1.25 : 0.9) + Math.sin(t * 4) * 0.08, undefined, 0, 0.09);
      if (Math.random() < dt * 9) { const a = Math.random() * 6.28; fx.sparks.emit(ev.x + Math.cos(a) * 1.3, h + 0.3, ev.z + Math.sin(a) * 1.3, 0, 1.8, 0, 0.26, 0.9, -0.5, GLINTS[Math.floor(Math.random() * 5)]); }
      for (let i = 0; i < 14 && v < 0.6; i++) {
        const a = (i / 14) * 6.283, k = v / 0.6, r = 0.9 + 2.2 * Math.sqrt(k), tall = Math.sin(Math.PI * k) * (i % 2 ? 1.5 : 2.3);
        const at = put(fx.chunks.mesh, ev.x + Math.cos(a) * r, h + tall * 0.35, ev.z + Math.sin(a) * r, 1.05 * (1 - k), tall, 1.05 * (1 - k), -a, 0, -0.35);
        dye(fx.chunks.mesh, at, SNOWS[i % 3]);
      }
    } else if (ev.won) {
      const k = clamp(spent / 1.2);
      for (let i = 0; i < 18; i++) {
        const q = clamp(k * 1.5 - (i % 6) * 0.08), r = (1 - q) * 3.2, a = i * 2.4 + q * 9;
        const at = put(fx.sparks.mesh, seal.x + Math.cos(a) * r, 0.8 + Math.sin(q * Math.PI) * 1.6 + (i % 3) * 0.2, seal.z + Math.sin(a) * r, 0.5 * Math.sin(Math.PI * Math.min(0.98, q)), undefined, undefined, a);
        dye(fx.sparks.mesh, at, GLINTS[i % 5]);
      }
      if (k < 0.3) put(fx.m.star, mix(ev.x, seal.x, k / 0.3), 1 + Math.sin((k / 0.3) * Math.PI), mix(ev.z, seal.z, k / 0.3), 1.2 * (1 - k / 0.3), undefined, undefined, t * 9, -0.45);
    } else {
      const s = 1.2 * (1 - clamp(spent / 1.2));
      dye(fx.m.star, put(fx.m.star, ev.x, h + 0.7, ev.z, s, s, s, t * 6, -0.5), "#ff8a3a");
    }
  },

  shoal(fx, u, t, dt, seal, eye, crossed, born) {
    for (let i = 0; i < ev.shoal.length; i++) {
      const f = ev.shoal[i], h = heightAt(f.x, f.z);
      if (f.on) {
        const q = (u * 4.2 + f.a) % (Math.PI * 2), up = f.y > 0.03;
        if (born) fx.fishUp[i] = up;
        if (up !== fx.fishUp[i]) blocks(fx, 9, f.x, h + 0.1, f.z, 2.4, 4.2, 0.27, 0.6, 0.25);
        fx.fishUp[i] = up;
        if (up) {
          put(fx.m.fish, f.x, h + f.y + 0.15, f.z, 2.6, 2.6, 2.4, (ev.dir * Math.PI) / 2, -Math.cos(q) * 0.85, ev.dir * 0.65);
          decal(fx, f.x, f.z, "#2b5f96", 0.75, 0.3);
        } else if (Math.random() < dt * 12) fx.chunks.emit(f.x, h + 0.1, f.z, 0, 1.4, (Math.random() - 0.5) * 1.6, 0.22, 0.4, 14, "#a8d0f4");
      } else {
        const k = (t - f.at) / 0.55;
        if (k >= 1 || k < 0) continue;
        const mx = seal.x + Math.sin(seal.heading) * 0.8, mz = seal.z + Math.cos(seal.heading) * 0.8, s = 2.6 * (1 - k * k * k);
        put(fx.m.fish, mix(f.x, mx, k), mix(f.y + 0.3, 0.9, k) + Math.sin(k * Math.PI) * 2.1, mix(f.z, mz, k), s, s, s, (ev.dir * Math.PI) / 2, k * 9, 0.6);
        if (k + dt / 0.55 >= 1) fx.sparks.burst(9, mx, 0.9, mz, 2.6, 3.5, 0.3, 0.5, 10, ["#1e9bff", "#7fd8ff", "#ffffff"]);
      }
    }
  },

  fin(fx, u, t, dt, seal, eye, crossed, born) {
    const h = heightAt(ev.x, ev.z);
    if (u < PROWL) {
      if (born) {
        fx.px = ev.x - 0.01;
        fx.pz = ev.z;
        for (let k = 0; k < WAKE; k++) fx.wake.set([ev.x, ev.z], k * 2);
      }
      const vx = ev.x - fx.px, vz = ev.z - fx.pz;
      if (Math.hypot(vx, vz) > 0.005) fx.yaw = Math.atan2(-vz, vx);
      fx.px = ev.x;
      fx.pz = ev.z;
      const rise = back(u / 0.7) - ease(clamp((u - PROWL + 0.3) / 0.3));
      put(fx.m.fin, ev.x, h - 2.6 * (1 - rise) + Math.sin(t * 7) * 0.07, ev.z, 1.15, 1.15, 1.15, fx.yaw, 0, Math.sin(t * 5) * 0.05);
      decal(fx, ev.x, ev.z, "#0a2c5c", 2.5, 1.15, fx.yaw, 0.06);
      if (t >= fx.woke) {
        fx.woke = t + 1 / 30;
        fx.wake.copyWithin(2, 0, (WAKE - 1) * 2);
        fx.wake.set([ev.x, ev.z], 0);
      }
      let lx = ev.x + vx, lz = ev.z + vz;
      for (let k = 0; k < WAKE; k++) {
        const x = fx.wake[k * 2], z = fx.wake[k * 2 + 1], age = k / (WAKE - 1), y = heightAt(x, z) + 0.08;
        const dx = lx - x || 0.001, dz = lz - z;
        fx.ribbon.set(0, k, x, y, z, dx, 0, dz, 0.95 * (1 - age * 0.55), WATER, 0.9 * (1 - age), null);
        fx.ribbon.set(1, k, x, y + 0.01, z, dx, 0, dz, 0.3 * (1 - age * 0.5), FOAM, 1 - age, null, 0.55 + age * 1.3);
        fx.ribbon.set(2, k, x, y + 0.01, z, dx, 0, dz, 0.3 * (1 - age * 0.5), FOAM, 1 - age, null, -0.55 - age * 1.3);
        lx = x;
        lz = z;
      }
      if (Math.random() < dt * 30) fx.chunks.emit(ev.x, h + 0.2, ev.z, (Math.random() - 0.5) * 4, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 4, 0.24, 0.5, 18, SNOWS[Math.floor(Math.random() * 3)]);
      return;
    }
    const k = clamp((u - PROWL) / TELL), b = (u - PROWL - TELL) / BREACH;
    if (b < 0) {
      const beat = 1 + Math.sin(u * (18 + 26 * k)) * 0.06 * (0.3 + k);
      decal(fx, ev.x, ev.z, "#06224e", HOLE * 1.25 * back(k * 1.6), undefined, 0, 0.06);
      crack(fx, ev.x, ev.z, (HOLE + 2.6 * (1 - ease(clamp(k * 1.5)))) * beat, u * 0.5);
      crack(fx, ev.x, ev.z, HOLE * (0.95 - 0.68 * ease(k)) * (2 - beat), -u * 2.4, "#ffffff", 0.12);
      if (Math.random() < dt * 50) { const a = Math.random() * 6.28; fx.chunks.emit(ev.x + Math.cos(a) * HOLE, h + 0.1, ev.z + Math.sin(a) * HOLE, 0, 2 + 4 * k, 0, 0.28, 0.45, 20, SNOWS[Math.floor(Math.random() * 3)]); }
      return;
    }
    Object.assign(fx.scar, { x: ev.x, z: ev.z, at: t + (1 - b) * BREACH });
    decal(fx, ev.x, ev.z, "#06224e", HOLE * 1.3, undefined, 0, 0.06);
    crack(fx, ev.x, ev.z, HOLE * (1.12 + 0.12 * clamp(b * 6)), 0.4);
    if (crossed(PROWL + TELL)) {
      blocks(fx, 70, ev.x, h + 0.3, ev.z, 7, 12, 0.62, 1.5, HOLE * 0.8);
      fx.sparks.burst(26, ev.x, h + 0.4, ev.z, 6, 11, 0.36, 1, 22, ["#1e9bff", "#7fd8ff"]);
    }
    if (crossed(PROWL + TELL + BREACH * 0.8)) {
      blocks(fx, 90, ev.x, h + 0.3, ev.z, 11, 8, 0.66, 1.4, HOLE);
      fx.sparks.burst(40, ev.x, h + 0.3, ev.z, 9, 8, 0.4, 0.9, 22, ["#1e9bff", "#7fd8ff", "#ffffff"]);
    }
    const up = back(b / 0.24), down = clamp((b - 0.64) / 0.32), hang = Math.sin(Math.PI * clamp((b - 0.24) / 0.4));
    const y = h + mix(-7, 0.45, up) + hang * 0.45 - down * down * 7.6;
    const lean = ev.dir * (Math.sin(t * 9) * 0.03 * hang + down * down * 1.05);
    const open = 1.45 * clamp(b / 0.18) * (1 - clamp((b - 0.56) / 0.07)) + hang * Math.sin(t * 16) * 0.07;
    if (b < 0.97) {
      put(fx.m.orca, ev.x, y, ev.z, 0.92, 0.92, 0.92, -ev.dir * 0.22 * (1 - down), -0.06, -lean);
      fx.m.orca.getMatrixAt(0, m4);
      fx.m.jaw.setMatrixAt(0, m4.multiply(hinge.makeRotationX(open).setPosition(0, HINGE, 0.06)));
      fx.m.jaw.count = 1;
    }
  },

  stampede(fx, u, t, dt) {
    const sink = clamp((u - 5.1) / 0.5) * 1.6;
    const { rig, parts } = fx;
    for (let i = 0; i < ev.run.length; i++) {
      const f = ev.run[i];
      let x = f.x, z = f.z, y = Math.abs(Math.sin(t * 13 + i * 1.7)) * 0.22, pitch = 0.22, roll = Math.sin(t * 13 + i * 1.7) * 0.2;
      let yaw = ev.dir * (Math.PI / 2 - 0.55), arms = 2.15 + Math.sin(t * 24 + i) * 0.55;
      if (!f.on) {
        const a = Math.max(0, t - f.at), air = Math.min(a, 0.62), side = (i % 3 === 0 ? -1 : 1) * 2.2;
        x += ev.dir * air * 5.5;
        z += side * air;
        y = Math.max(0.2, 7.5 * a - 12 * a * a);
        pitch = a < 0.62 ? -a * 12.6 : -1.45;
        yaw += a < 0.62 ? a * 6 : 3.7;
        arms = 1.6 + Math.sin(t * 17 + i) * (a < 1.6 ? 0.9 : 0.25);
      } else if (i % 5 === 2) {
        const c = (u * 1.05 + i * 0.41) % 1.5;
        if (c < 0.45) { const k = Math.sin((c / 0.45) * Math.PI); pitch = 0.22 + 1.25 * k; y = 0.12 * k; arms = 2.8; }
      }
      rig.position.set(x, standY(heightAt(x, z), x, z) + y - sink, z);
      rig.rotation.set(pitch, yaw, roll, "YXZ");
      rig.scale.setScalar(1.4);
      const paddle = Math.sin(t * 16 + i);
      parts.forEach((o, k) => {
        const s = k % 2 ? 1 : -1;
        if (k < 2) { o.position.set(s * 0.3, 0.6, 0); o.rotation.set(0, 0, s * arms); }
        else { o.position.set(s * 0.14, 0.05 + Math.max(0, paddle * s) * 0.12, 0.06 + paddle * s * 0.17); o.rotation.set(0, 0, 0); }
      });
      rig.updateMatrixWorld(true);
      fx.m.body.setMatrixAt(i, rig.matrixWorld);
      for (let k = 0; k < 2; k++) {
        fx.m.flip.setMatrixAt(i * 2 + k, parts[k].matrixWorld);
        fx.m.foot.setMatrixAt(i * 2 + k, parts[k + 2].matrixWorld);
      }
      if (f.on && Math.random() < dt * 7) fx.chunks.emit(x - ev.dir * 0.3, 0.1, z, -ev.dir * 2, 1.5 + Math.random(), Math.random() - 0.5, 0.2, 0.45, 12, SNOWS[i % 3]);
    }
    fx.m.body.count = ev.run.length;
    fx.m.flip.count = fx.m.foot.count = ev.run.length * 2;
    const b = ev.ball, h = standY(heightAt(b.x, b.z), b.x, b.z);
    put(fx.m.ball, b.x, h + 1.82 - sink * 2 + Math.abs(Math.sin(b.roll * 2)) * 0.12, b.z, 1, 1, 1, 0, 0, -ev.dir * b.roll, "XYZ");
    decal(fx, b.x, b.z + 0.25, "#3a63b0", 2.5, 1.9);
    for (let n = dt * 70; n > Math.random(); n--) {
      const side = (Math.random() - 0.5) * 2.8;
      fx.chunks.emit(b.x - ev.dir * 1.2, h + 0.3, b.z + side, -ev.dir * (1 + Math.random() * 5), 2 + Math.random() * 6, side, 0.45, 0.8, 18, SNOWS[Math.floor(Math.random() * 3)]);
    }
  },

  stutter(fx, u, t, dt, seal) {
    const { ghosts } = fx;
    const fade = 1 - clamp((u - REWIND) / 0.6);
    for (let k = 0; k < GHOSTS; k++) {
      const n = 4 + k * 11, [x, z] = step(n), [ox, oz] = step(n + 4);
      if (Math.hypot(x - seal.x, z - seal.z) < 0.9) continue;
      const i = ghosts.fill.count, heading = Math.hypot(x - ox, z - oz) > 0.05 ? Math.atan2(x - ox, z - oz) : seal.heading;
      ghosts.pose.setXYZW(i, n * 0.35 - u * 9, 0, 0, k);
      ghosts.mood.setXY(i, 0.8, (0.85 - k * 0.07) * fade * (Math.sin(t * 30 + k * 2) > -0.7 ? 1 : 0.4));
      const y = heightAt(x, z) + Math.abs(Math.sin(n * 0.35 - u * 9)) * 0.14;
      for (const m of ghosts.meshes) put(m, x, y, z, 1.05, 1.05, 1.05, heading);
    }
    if (u < REWIND) {
      for (let n = dt * 110; n > Math.random(); n--) {
        const a = Math.random() * 6.28, r = 1 + Math.random() * 7;
        fx.chunks.emit(seal.x + Math.cos(a) * r, 0.05, seal.z + Math.sin(a) * r - 2, 0, 2.5 + Math.random() * 3, 0, 0.32, 0.9, -3, n % 2 > 1 ? "#a98bff" : "#8fc4f5");
      }
    } else {
      const k = clamp((u - REWIND) / 0.6);
      for (let i = 0; i < WAKE; i++) {
        const a = (i / (WAKE - 1)) * Math.PI * 2;
        for (let s = 0; s < 2; s++) {
          const r = 0.6 + 6.5 * ease(k) * (s ? 0.62 : 1);
          fx.ribbon.set(s, i, seal.x + Math.cos(a) * r, 0.14, seal.z + Math.sin(a) * r, -Math.sin(a), 0, Math.cos(a), (s ? 0.3 : 0.75) * (1 - k * 0.6), PULSE, 1 - k, null);
        }
      }
    }
  },

  gull(fx, u, t, dt, seal, eye, crossed, born) {
    const h = heightAt(ev.x, ev.z);
    // in from the edge, once round the spot, a salute beside the letter facing the visitor, and away
    const side = -ev.dir * 3.1;
    const where = (v, out) => {
      if (v < 1.4) { const k = ease(clamp(v / 1.4)); return out.set(mix(ev.x - ev.dir * 12, ev.x, k), h + mix(5.5, 3, k), mix(ev.z - 1, ev.z + 2.2, k)); }
      if (v < 2.9) { const a = Math.PI / 2 - ev.dir * ((v - 1.4) / 1.5) * Math.PI * 2; return out.set(ev.x + Math.cos(a) * 2.4, h + 3, ev.z + Math.sin(a) * 2.2); }
      if (v < 4.1) { const k = ease(clamp((v - 2.9) / 0.4)); return out.set(ev.x + side * k, h + 3 + Math.sin(v * 9) * 0.1, ev.z + mix(2.2, 0.8, k)); }
      const k = ease(clamp((v - 4.1) / 1.1));
      return out.set(ev.x + side * (1 + 3.5 * k), h + 3 + 4.5 * k, ev.z + 0.8 - 5 * k);
    };
    where(u, a3);
    where(u + 0.06, b3).sub(a3);
    const salute = ease(clamp((u - 2.9) / 0.25)) * (1 - ease(clamp((u - 3.95) / 0.2)));
    const want = u > 2.9 && u < 4.1 ? 0 : Math.atan2(b3.x, b3.z);
    fx.yaw = born ? want : turn(fx.yaw, want, Math.min(1, 12 * dt));
    put(fx.m.gull, a3.x, a3.y, a3.z, 1.45, 1.45, 1.45, fx.yaw, -0.12, salute * -0.1);
    fx.m.gull.getMatrixAt(0, m4);
    const flap = Math.sin(t * (salute > 0.5 ? 16 : 10)) * 0.65;
    for (let s = 0; s < 2; s++) {
      const up = mix(flap, s ? -1.25 : 2.05, salute), bent = mix(1, s ? 0.7 : 0.56, salute);
      hinge.makeRotationY(s ? Math.PI : salute * 0.75).multiply(b4.makeRotationZ(up)).multiply(b4.makeScale(bent, 1, 1)).setPosition(s ? -0.42 : 0.42, 0.12, 0.05);
      fx.m.wing.setMatrixAt(s, b4.copy(m4).multiply(hinge));
    }
    fx.m.wing.count = 2;
    decal(fx, a3.x, a3.z, "#3a63b0", 1.3, 0.9);
    const k = (u - GULL.drop) / 0.55;
    if (k >= 0 && k < 1) {
      where(GULL.drop, b3);
      put(fx.m.scroll, mix(b3.x, ev.x, k), mix(b3.y - 0.6, h + 0.3, k * k), mix(b3.z, ev.z, k), 1.5, 1.5, 1.5, k * 5, 0, k * 8);
    }
  },
};

export default function Events() {
  const fx = useMemo(build, []);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05), t = live.now || 0, seal = live.seal;
    const { m, chunks, sparks, ribbon, ghosts, scar } = fx;
    for (const k in m) m[k].count = 0;
    for (const g of ghosts.meshes) g.count = 0;
    ribbon.clear();
    ghosts.time.value = t;
    // specks first: the pools rewrite their counts, and what is drawn by hand is appended after
    chunks.step(dt, t);
    sparks.step(dt, t);

    const born = ev.id !== fx.id;
    if (born) { fx.id = ev.id; fx.u = -1; }
    if (ev.id) {
      const u = t - ev.at, was = fx.u;
      DRAW[ev.id](fx, u, t, dt, seal, camera.position, (at) => was < at && u >= at, born);
      fx.u = u;
    }
    const gone = (t - scar.at) / 0.9;
    if (ev.id !== "fin" && gone >= 0 && gone < 1) {
      decal(fx, scar.x, scar.z, "#06224e", HOLE * 1.3 * (1 - ease(gone)), undefined, 0, 0.06);
      crack(fx, scar.x, scar.z, HOLE * 1.24 * (1 - ease(gone)), 0.4);
    }

    if (!LETTER.down || story.letter) fx.popAt = null;
    else if (Math.hypot(seal.x - LETTER.x, seal.z - LETTER.z) < 60) {
      fx.popAt ??= t + (ev.id === "gull" ? 0.55 : 0);
      const k = (t - fx.popAt) / 0.5;
      if (k > 0) {
        const s = back(k), h = heightAt(LETTER.x, LETTER.z);
        put(m.mail, LETTER.x, h + 1.75 + Math.sin(t * 2.1) * 0.17, LETTER.z, s * 1.18, s * 1.18, s * 1.18, Math.sin(t * 0.9) * 0.55, -0.3, Math.sin(t * 1.4) * 0.07);
        put(m.beam, LETTER.x, h, LETTER.z, 1, s, 1);
        decal(fx, LETTER.x, LETTER.z, "#ffab00", 2.4 + Math.sin(t * 3) * 0.2);
        decal(fx, LETTER.x, LETTER.z, "#6b3a12", 1.1 * s, 0.6 * s, 0, 0.08);
        if (k - dt / 0.5 <= 0) { blocks(fx, 18, LETTER.x, h + 0.2, LETTER.z, 3, 4, 0.3, 0.7, 0.6); sparks.burst(20, LETTER.x, h + 1.4, LETTER.z, 4, 5, 0.34, 0.8, 8, ["#ffc400", "#ffab00", "#ff7a00"]); }
        if (Math.random() < dt * 8) sparks.emit(LETTER.x + (Math.random() - 0.5) * 2.4, h + 0.6 + Math.random() * 2, LETTER.z + 0.3, 0, 0.9, 0, 0.3, 0.9, -0.3, "#ffb300");
      }
    }

    for (const k in m) flush(m[k]);
    flush(chunks.mesh);
    flush(sparks.mesh);
    for (const g of ghosts.meshes) flush(g);
    ghosts.pose.needsUpdate = ghosts.mood.needsUpdate = true;
    ribbon.flush();
  });
  return <primitive object={fx.group} />;
}

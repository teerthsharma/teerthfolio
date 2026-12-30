"use client";

// RIVER RINGS, drawn: seven rings of half-clear ice over the glacier river, and on the banks by the last one the seals and
// penguins who wait to cheer, with the spray and fish it bursts into. Two draw calls, none when the pup is far. Rules: lib/world/rings.js.

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { BufferAttribute, Color, DoubleSide, IcosahedronGeometry, InstancedMesh, MeshBasicMaterial, Object3D, OctahedronGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BANK, makeRings, sway, tickRings } from "../../../lib/world/rings";
import { live } from "../../../lib/world/store";
import { WATER_Y, heightAt } from "../../../lib/world/terrain";
import { WORLD } from "../Controller";
import { tiny } from "../below/kit";
import { buildBody, buildFlipper, buildFoot } from "../Penguins";
import { buildFish } from "../Props";
import { paint } from "./hunt/fx";
import { bare, batch, dye, put } from "./batch";
import { damp, easeOutBack } from "./util";

const R = 1.5, DROPS = 90, FISH = 14, SEEN = 40;
const REST = new Color("#4f9fe8"), AWAKE = new Color("#2fd0f2"), LIT = new Color("#ffa51f"), NEXT = new Color("#8a7bff");

function glass(g, white, alpha) {
  const out = g.index ? g.toNonIndexed() : g;
  out.deleteAttribute("uv");
  const n = out.attributes.position.count, c = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) c.set([white, white, white, alpha], i * 4);
  out.setAttribute("color", new BufferAttribute(c, 4));
  return out;
}
function ring() {
  const parts = [glass(new TorusGeometry(R, 0.17, 8, 40), 1, 0.42), glass(new TorusGeometry(R + 0.17, 0.055, 6, 48), 1, 1), glass(new TorusGeometry(R - 0.15, 0.025, 5, 48), 2.6, 0.85)];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, s = i % 3 ? 0.13 : 0.2;
    parts.push(glass(new OctahedronGeometry(s).scale(0.8, 1.7, 0.8).rotateZ(a - Math.PI / 2).translate(Math.cos(a) * (R + 0.26), Math.sin(a) * (R + 0.26), 0), 1.8, 0.75));
  }
  return mergeGeometries(parts);
}

function build() {
  const rings = new InstancedMesh(ring(), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }), 7);
  rings.frustumCulled = false;
  rings.raycast = () => {};
  rings.renderOrder = 3;
  for (let i = 0; i < 7; i++) rings.setColorAt(i, REST);

  const seals = BANK.filter((b) => b.side < 0), penguins = BANK.filter((b) => b.side > 0);
  const bird = mergeGeometries([bare(buildBody()), ...[-1, 1].flatMap((s) => [bare(buildFlipper()).rotateZ(s * 2.3).translate(0.3 * s, 0.6, 0), bare(buildFoot()).translate(0.14 * s, 0.04, 0.08)])]);
  const { mesh, ids } = batch({
    seal: [tiny("#f4f1ea", "#2a2f55"), seals.length],
    bird: [bird, penguins.length],
    drop: [paint(new IcosahedronGeometry(0.5, 0), "#ffffff"), DROPS],
    fish: [bare(buildFish(1)), FISH],
  });
  ids.drop.forEach((id, i) => dye(mesh, id, ["#ffffff", "#8fdcff", "#4fb6ff"][i % 3]));
  const flying = [...ids.drop, ...ids.fish];
  flying.forEach((id) => mesh.setVisibleAt(id, false));
  return { rings, mesh, ids, seals, penguins, flying, bits: new Float32Array(flying.length * 6) };
}

const dummy = new Object3D(), tint = new Color();

export default function Rings() {
  const state = useMemo(makeRings, []);
  const fx = useMemo(build, []);
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const pose = useMemo(() => ({ grow: 0, burst: -9 }), []);

  useEffect(() => {
    if (/[?&]debug\b/.test(window.location.search)) window.__rings = state;
    return () => { fx.rings.geometry.dispose(); fx.rings.material.dispose(); fx.mesh.dispose(); };
  }, [state, fx]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1), seal = live.seal;
    tickRings(state, dt, WORLD, live);
    const { rings, mesh, ids, flying, bits } = fx, t = state.now, calm = still ? 0 : 1;
    let near = Infinity;
    for (const r of state.rings) near = Math.min(near, Math.hypot(seal.x - r.x, seal.z - r.z));
    rings.visible = mesh.visible = near < SEEN;
    pose.grow += ((state.on || state.lit ? 1 : 0) - pose.grow) * damp(5, dt);
    if (!rings.visible) return;

    const burst = t - state.burstAt;
    state.rings.forEach((r, i) => {
      const lit = i < state.lit, o = r.off + sway(i, t) * calm;
      const pop = lit && i === state.lit - 1 ? Math.max(0, 1 - (t - state.passAt) * 3) * 0.35 : 0;
      const gone = i === 6 && burst < 2.6 ? Math.min(1, burst * 5) * (1 - Math.max(0, (burst - 2.1) * 2)) : 0;
      const s = (0.58 + 0.42 * easeOutBack(Math.min(1, pose.grow)) + pop) * (1 + gone * 0.9);
      dummy.position.set(r.x - r.uz * o, WATER_Y + 0.2 + Math.sin(t * 1.7 + i) * 0.08 * calm, r.z + r.ux * o);
      dummy.rotation.set(0, Math.atan2(r.ux, r.uz), Math.sin(t * 1.1 + i * 2) * 0.16 * calm);
      dummy.scale.setScalar(s * (1 - (gone > 0.6 ? (gone - 0.6) * 2.5 : 0)));
      dummy.updateMatrix();
      rings.setMatrixAt(i, dummy.matrix);
      tint.copy(lit ? LIT : REST);
      if (!lit) tint.lerp(state.lit && i === state.lit ? NEXT : AWAKE, state.lit && i === state.lit ? 0.6 + 0.4 * Math.sin(t * 8) * calm : pose.grow);
      rings.setColorAt(i, tint);
    });
    rings.instanceMatrix.needsUpdate = true;
    rings.instanceColor.needsUpdate = true;

    const cheer = burst < 2.8 ? calm : 0;
    for (const [list, key, size] of [[fx.seals, "seal", 2.1], [fx.penguins, "bird", 1.2]]) {
      list.forEach((b, i) => {
        const jump = cheer * Math.abs(Math.sin(t * 8 + i * 1.7)) * 0.8 + calm * Math.abs(Math.sin(t * 1.5 + i)) * 0.04;
        put(mesh, ids[key][i], b.x, heightAt(b.x, b.z) + jump, b.z, size, size, size, -b.side * 1.05 + Math.sin(t * 0.8 + i * 3) * 0.12 * calm, -cheer * 0.25);
      });
    }

    const last = state.rings[6];
    if (state.burstAt !== pose.burst) {
      pose.burst = state.burstAt;
      for (let i = 0; i < flying.length; i++) {
        const a = i * 2.4, out = 1.5 + (i % 7) * 0.7, k = i * 6;
        bits[k] = last.x + Math.cos(a) * 0.8; bits[k + 1] = 0.3 + (i % 5) * 0.3; bits[k + 2] = last.z + Math.sin(a) * 0.8;
        bits[k + 3] = Math.cos(a) * out; bits[k + 4] = 4 + (i % 9) * 0.9; bits[k + 5] = Math.sin(a) * out - 2;
      }
    }
    for (let i = 0; i < flying.length; i++) {
      const k = i * 6, fish = i >= DROPS, on = burst < 2.4 && (still ? i % 3 === 0 : true);
      mesh.setVisibleAt(flying[i], on);
      if (!on) continue;
      bits[k + 4] -= 11 * dt;
      for (let j = 0; j < 3; j++) bits[k + j] += bits[k + 3 + j] * dt;
      const fade = Math.min(1, (2.4 - burst) * 2), s = fish ? 1.6 * fade : (0.12 + (i % 4) * 0.07) * fade;
      put(mesh, flying[i], bits[k], bits[k + 1], bits[k + 2], s, s, s, i, fish ? -Math.atan2(bits[k + 4], 4) : i, fish ? burst * 6 + i : 0);
    }
  });

  return (
    <>
      <primitive object={fx.rings} />
      <primitive object={fx.mesh} />
    </>
  );
}

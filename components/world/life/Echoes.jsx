"use client";

// THE ECHOES, drawn: each loose earlier self of the pup (lib/world/echoes.js) in cold light, with its ring on the snow,
// its ribbon and a tall shimmer to be found by; and the comet a caught one leaves as, toward the hideout.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { BoxGeometry, BufferAttribute, Color, Group, MeshBasicMaterial, OctahedronGeometry, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from "three";
import { echoes } from "../../../lib/world/echoes";
import { HIDEOUT } from "../../../lib/world/hideout";
import { live } from "../../../lib/world/store";
import { heightAt } from "../../../lib/world/terrain";
import { Pool, Ribbon, flush, inst, merge, put } from "./hunt/fx";
import { ghostFlock } from "./hunt/ghost";

const N = echoes.length;
const AFTER = 6;
const TRAIL = 18, EVERY = 1 / 18;
const COMET = 44;
const SIZE = 1.12;
const violet = new Color("#7a35f0"), cyan = new Color("#22b8ee"), white = new Color("#e8fdff"), tmp = new Color();
const at = new Vector3(), was = new Vector3(), stand = new Vector3();

// the ring on the snow (kind 0) and the shimmer standing over it (kind 1), one draw
function auraMaterial(time) {
  const m = new ShaderMaterial({
    fog: true, transparent: true, depthWrite: false,
    uniforms: UniformsUtils.merge([UniformsLib.fog, { uDark: { value: new Color("#4a17c9") }, uCyan: { value: new Color("#19c8f2") } }]),
    vertexShader: /* glsl */ `
      attribute float aKind;
      varying vec2 vUv; varying float vKind; varying float vSeat;
      #include <fog_pars_vertex>
      void main() {
        vUv = uv; vKind = aKind; vSeat = instanceMatrix[3].x;
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uDark; uniform vec3 uCyan;
      varying vec2 vUv; varying float vKind; varying float vSeat;
      #include <fog_pars_fragment>
      void main() {
        vec3 col; float a;
        if (vKind < 0.5) {
          vec2 q = vUv - 0.5; float r = length(q) * 2.0, turn = atan(q.y, q.x);
          float ring = smoothstep(0.09, 0.02, abs(r - 0.7)) * (0.65 + 0.35 * step(0.0, sin(turn * 5.0 + uTime * 2.6)));
          float out_ = fract(uTime * 0.6 + vSeat * 0.1);
          float pulse = smoothstep(0.06, 0.0, abs(r - 0.35 - out_ * 0.62)) * (1.0 - out_);
          col = mix(uDark, uCyan, smoothstep(0.72, 0.62, r));
          a = max(ring, pulse) * 0.95 + (1.0 - smoothstep(0.1, 0.95, r)) * 0.3;
        } else {
          float x = vUv.x - 0.5, y = vUv.y;
          float s = sin(y * 11.0 - uTime * 3.0 + vSeat) * 0.22 * (0.4 + y);
          float strand = smoothstep(0.075, 0.015, abs(x - s)) + smoothstep(0.06, 0.01, abs(x + s)) * 0.7;
          vec2 m = vec2(x * 3.0, fract(y * 3.0 - uTime * 0.8) - 0.5);
          float mote = smoothstep(0.24, 0.1, abs(m.x - sin(floor(y * 3.0 - uTime * 0.8) * 2.4) * 0.6) + abs(m.y));
          col = mix(uDark, uCyan, smoothstep(0.05, 0.0, abs(x - s)) * 0.8 + mote * 0.3);
          a = (min(strand, 1.0) * 0.85 + mote + exp(-x * x * 40.0) * 0.28) * smoothstep(1.0, 0.45, y) * smoothstep(0.0, 0.2, y);
        }
        gl_FragColor = vec4(col, min(a, 0.95));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  m.uniforms.uTime = time;
  return m;
}

function auraGeometry() {
  const tag = (g, k) => { const x = g.toNonIndexed(); x.setAttribute("aKind", new BufferAttribute(new Float32Array(x.attributes.position.count).fill(k), 1)); return x; };
  return merge([
    tag(new PlaneGeometry(3.6, 3.6).rotateX(-Math.PI / 2).translate(0, 0.07, 0), 0),
    tag(new PlaneGeometry(1.5, 4.4).translate(0, 3.6, -0.1), 1),
  ]);
}

function zed() {
  return merge([
    new BoxGeometry(0.5, 0.11, 0.1).translate(0, 0.22, 0),
    new BoxGeometry(0.5, 0.11, 0.1).translate(0, -0.22, 0),
    new BoxGeometry(0.6, 0.11, 0.1).rotateZ(0.76).translate(0, 0, 0),
  ]);
}

function build() {
  const flock = ghostFlock(N, { double: AFTER });
  const aura = inst(auraGeometry(), auraMaterial(flock.time), N, { order: 1 });
  const zs = inst(zed(), new MeshBasicMaterial({ color: "#3b2bb8" }), N * 3);
  const ribbon = new Ribbon(N + 2, COMET);
  const sparks = new Pool(new OctahedronGeometry(0.5, 0), new MeshBasicMaterial({ toneMapped: false }), 160, true);
  const group = new Group();
  group.add(...flock.meshes, aura, zs, ribbon.mesh, sparks.mesh);
  return {
    group, flock, aura, zs, ribbon, sparks,
    seats: echoes.map(() => ({ gait: 0, x: 0, z: 0, seen: false, trail: new Float32Array(TRAIL * 2), next: 0, blink: 0, slip: 0, sleep: 0 })),
    after: Array.from({ length: AFTER }, () => ({ at: -9, x: 0, z: 0, heading: 0, seat: 0 })),
    nextAfter: 0,
    comet: { n: live.echo.n, at: -9, a: 0, seat: 0, x: 0, z: 0, fx: 0, fz: 0, left: false },
  };
}

// the comet's place u seconds after the catch: once round the pup, then up and away to the hideout
function path(c, u, seal, out) {
  const v = Math.max(0, Math.min(1, u / 1.05)), turn = c.a + v * v * 3 * 2.9 - v * v * v * 2 * 2.9 + v * 3.6, r = 2.4 - 1.1 * v;
  const sx = c.left ? c.fx : seal.x, sz = c.left ? c.fz : seal.z;
  out.set(sx + Math.cos(turn) * r, 0.35 + 2.1 * v, sz + Math.sin(turn) * r);
  if (u <= 1.05) return out;
  const k = Math.min(1, (u - 1.05) / 2.7), s = k * k * (1.6 - 0.6 * k);
  const tx = HIDEOUT.mouth.x, tz = HIDEOUT.mouth.z, dx = tx - out.x, dz = tz - out.z, d = Math.hypot(dx, dz) || 1;
  const bow = Math.sin(Math.PI * s) * Math.min(9, d * 0.22);
  out.set(out.x + dx * s - (dz / d) * bow, out.y + (3 - out.y) * s + Math.sin(Math.PI * Math.min(1, s * 1.6)) * 2.6, out.z + dz * s + (dx / d) * bow);
  return out;
}

function ghostAt(fx, i, x, y, z, heading, gait, move, sleep, tired, seat, there, pitch = 0, size = SIZE) {
  fx.flock.pose.setXYZW(i, gait, sleep, tired, seat);
  fx.flock.mood.setXY(i, move, there);
  const dz = -0.62 * (Math.cos(pitch) - 1) * size, dy = -0.62 * Math.sin(pitch) * size;
  return stand.set(x - Math.sin(heading) * dz, y + dy, z - Math.cos(heading) * dz);
}

export default function Echoes() {
  const fx = useMemo(build, []);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05), t = live.now || 0, seal = live.seal, eye = camera.position;
    const { flock, aura, zs, ribbon, sparks, seats, after, comet } = fx;
    flock.time.value = t;
    for (const m of flock.meshes) m.count = 0;
    aura.count = zs.count = 0;
    ribbon.clear();

    for (const e of echoes) {
      const s = seats[e.seat], wide = Math.max(1, live.zoom), ahead = seal.z - e.z;
      const far = Math.abs(e.x - seal.x) > 22 * wide || ahead > 34 * wide || ahead < -12 * wide;
      if (!e.on || far) { s.seen = false; continue; }
      const h = heightAt(e.x, e.z);
      if (!s.seen) {
        Object.assign(s, { seen: true, x: e.x, z: e.z, blink: e.blinkAt, slip: e.slipAt, sleep: e.asleep ? 1 : 0 });
        for (let k = 0; k < TRAIL; k++) s.trail.set([e.x, e.z], k * 2);
      }
      const jumped = e.blinkAt !== s.blink;
      if (jumped || e.slipAt !== s.slip) {
        Object.assign(after[fx.nextAfter++ % AFTER], { at: t, x: s.x, z: s.z, heading: e.heading, seat: e.seat });
        sparks.burst(18, s.x, h + 0.7, s.z, 4.5, 4, 0.3, 0.6, 9, ["#7a35f0", "#22b8ee", "#e8fdff"]);
        if (jumped) {
          for (let k = 0; k < TRAIL; k++) s.trail.set([e.x, e.z], k * 2);
          sparks.burst(10, e.x, h + 0.7, e.z, 2.5, 3, 0.24, 0.5, 9, ["#7a35f0", "#22b8ee"]);
        }
        s.blink = e.blinkAt;
        s.slip = e.slipAt;
      }
      s.x = e.x;
      s.z = e.z;

      const move = Math.min(1, e.speed / 4), sleep = (s.sleep += ((e.asleep ? 1 : 0) - s.sleep) * Math.min(1, 5 * dt));
      s.gait += dt * (move > 0.05 ? 5 + Math.min(e.speed, 14) * 0.75 : 2);
      const hop = Math.abs(Math.sin(s.gait)) * 0.3 * move;
      const pitch = -Math.cos(s.gait * 2) * 0.13 * move;
      const flick = e.tired ? (Math.sin(t * 23) * Math.sin(t * 7.3) > 0.25 ? 0.35 : 1) : 1;
      const i = flock.fill.count;
      const q = ghostAt(fx, i, e.x, h + hop + 0.02, e.z, e.heading, s.gait, move, sleep, e.tired ? 1 : 0, e.seat, flick, pitch);
      const squash = 1 + Math.sin(s.gait * 2) * 0.07 * move + (e.tired ? Math.sin(t * 9) * 0.04 : 0);
      for (const m of flock.meshes) put(m, q.x, q.y, q.z, SIZE, SIZE * squash, SIZE, e.heading, pitch, sleep * 0.22);
      put(aura, e.x, h, e.z, 1, e.asleep ? 0.75 : 1, 1);
      if (sleep > 0.6) for (let k = 0; k < 3; k++) {
        const p = (t * 0.32 + k / 3) % 1, big = Math.sin(Math.PI * Math.min(1, p * 1.15)) * (0.55 + p * 0.75);
        put(zs, e.x + 0.3 + p * 1.1 + Math.sin(p * 9) * 0.2, h + 1.4 + p * 2, e.z, big, big, big, 0, -0.45, Math.sin(p * 7 + k) * 0.25);
      }

      if (t >= s.next) {
        s.next = t + EVERY;
        s.trail.copyWithin(2, 0, (TRAIL - 1) * 2);
        s.trail.set([e.x, e.z], 0);
      }
      let lx = e.x, lz = e.z;
      for (let k = 0; k < TRAIL; k++) {
        const x = k ? s.trail[k * 2] : e.x, z = k ? s.trail[k * 2 + 1] : e.z, age = k / (TRAIL - 1);
        const nx = k < TRAIL - 1 ? s.trail[k * 2 + 2] : x, nz = k < TRAIL - 1 ? s.trail[k * 2 + 3] : z;
        const len = Math.hypot(lx - nx, lz - nz);
        ribbon.set(e.seat, k, x, h + 0.42 + Math.sin(age * 9 - t * 6) * 0.12, z, lx - nx, 0, lz - nz, len > 0.02 ? 0.95 * (1 - age) : 0, tmp.copy(cyan).lerp(violet, Math.min(1, age * 1.8)), 0.85 * (1 - age), eye);
        lx = x;
        lz = z;
      }
    }

    let j = flock.fill.count;
    for (const a of after) {
      const k = (t - a.at) / 0.8;
      if (k < 0 || k >= 1) continue;
      ghostAt(fx, j++, 0, 0, 0, a.heading, 0, 0, 0, 0, a.seat, (1 - k) * 2.6);
      put(flock.echo, a.x, heightAt(a.x, a.z) + k * 0.7, a.z, SIZE * (1 + k * 0.45), SIZE * (1 + k * 0.6), SIZE * (1 + k * 0.45), a.heading);
    }

    sparks.step(dt, t); // the pool rewrites its count: the comet's head is appended after
    const got = live.echo;
    if (got.n !== comet.n) {
      Object.assign(comet, { n: got.n, at: t, a: Math.atan2(got.z - seal.z, got.x - seal.x), x: got.x, z: got.z, seat: got.seat, left: false });
      sparks.burst(44, got.x, 0.8, got.z, 7, 7, 0.4, 0.9, 12, ["#7a35f0", "#22b8ee", "#e8fdff", "#ffd23f"]);
    }
    const u = t - comet.at;
    if (u >= 0 && u < 4.2) {
      if (!comet.left && u >= 1.05) Object.assign(comet, { left: true, fx: seal.x, fz: seal.z });
      const fade = Math.min(1, (4.2 - u) / 0.5);
      for (let k = 0; k < COMET; k++) {
        const v = Math.max(0, u - k * 0.017), age = k / (COMET - 1);
        path(comet, v, seal, at);
        path(comet, v + 0.015, seal, was);
        was.sub(at);
        const w = (k ? 1 - age : 0.3) * fade;
        ribbon.set(N, k, at.x, at.y, at.z, was.x, was.y, was.z, 1.5 * w, tmp.copy(cyan).lerp(violet, Math.min(1, age * 2)), 0.92 * (1 - age * 0.7), eye);
        ribbon.set(N + 1, k, at.x, at.y, at.z, was.x, was.y, was.z, 0.55 * w, white, 1 - age, eye);
      }
      path(comet, u, seal, at);
      for (let k = 0; k < 4; k++) {
        const long = (k > 1 ? 0.8 : 1.9) * fade, thin = (k > 1 ? 0.42 : 0.3) * fade;
        const i = put(sparks.mesh, at.x, at.y, at.z, long, thin, thin, 0, 0, t * 5 + (k % 2) * Math.PI / 2 + (k > 1 ? 0.785 : 0));
        sparks.mesh.setColorAt(i, k > 1 ? white : violet);
      }
      if (Math.random() < dt * 40) sparks.emit(at.x, at.y, at.z, (Math.random() - 0.5) * 3, Math.random() * 2, (Math.random() - 0.5) * 3, 0.3, 0.7, 5, Math.random() < 0.5 ? "#22b8ee" : "#7a35f0");
    }

    ribbon.flush();
    for (const m of [...flock.meshes, aura, zs, sparks.mesh]) flush(m);
    flock.pose.needsUpdate = flock.mood.needsUpdate = true;
  });
  return <primitive object={fx.group} />;
}

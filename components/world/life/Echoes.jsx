"use client";

// THE ECHOES, drawn: each loose earlier self of the pup (lib/world/echoes.js) as a pale ghost of it, with its ring on the snow,
// its ribbon and a few rising motes to be found by; and the comet a caught one leaves as, toward the hideout.

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { BoxGeometry, BufferAttribute, CircleGeometry, Color, CylinderGeometry, Group, MeshBasicMaterial, OctahedronGeometry, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from "three";
import { echoes, way } from "../../../lib/world/echoes";
import { HIDEOUT } from "../../../lib/world/hideout";
import { live } from "../../../lib/world/store";
import { story } from "../../../lib/world/story";
import { heightAt } from "../../../lib/world/terrain";
import { paper } from "../buildings/hideout/room";
import { Pool, Ribbon, dye, flush, inst, merge, paint, put } from "./hunt/fx";
import { TINTS, ghostFlock } from "./hunt/ghost";
import { standY } from "../../../lib/world/bridges";

const N = echoes.length;
const AFTER = 6;
const TRAIL = 18, EVERY = 1 / 18;
const COMET = 44;
const SIZE = 1.12;
const white = new Color("#ffffff"), tmp = new Color();
const tints = TINTS.map((hex) => new Color(hex));
const soft = tints.map((c) => `#${c.clone().lerp(white, 0.35).getHexString()}`);
const at = new Vector3(), was = new Vector3(), stand = new Vector3();
const lens = new Vector3(), line = new Vector3(), off = new Vector3();
let pupDist = 1;

// 0 where a thing `wide` across would stand between the camera and the pup, 1 clear of it
function clear(x, y, z, wide = 0) {
  const u = off.set(x, y, z).sub(lens).dot(line);
  if (u > pupDist + 0.3) return 1;
  const d = off.addScaledVector(line, -u).length();
  return Math.max(0, Math.min(1, (d - (1.35 + wide / 2) * (u / pupDist)) / 0.45));
}

// the ring on the snow (kind 0) and the motes rising over it (kind 1), one draw, in the seat's colour
function auraMaterial(time) {
  const m = new ShaderMaterial({
    fog: true, transparent: true, depthWrite: false,
    uniforms: UniformsUtils.merge([UniformsLib.fog]),
    vertexShader: /* glsl */ `
      attribute float aKind;
      varying vec2 vUv; varying float vKind; varying float vSeat; varying float vKeep; varying vec3 vC;
      #include <fog_pars_vertex>
      void main() {
        vUv = uv; vKind = aKind; vSeat = instanceMatrix[3].x; vKeep = instanceMatrix[1].y; vC = instanceColor; // the y scale carries how much shows
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position.x, position.y / vKeep, position.z, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv; varying float vKind; varying float vSeat; varying float vKeep; varying vec3 vC;
      #include <fog_pars_fragment>
      void main() {
        float a;
        if (vKind < 0.5) {
          float r = length(vUv - 0.5) * 2.0, out_ = fract(uTime * 0.45 + vSeat * 0.1);
          float ring = smoothstep(0.12, 0.02, abs(r - 0.7));
          float pulse = smoothstep(0.07, 0.0, abs(r - 0.4 - out_ * 0.55)) * (1.0 - out_);
          a = ring * 0.6 + pulse * 0.6 + (1.0 - smoothstep(0.1, 0.95, r)) * 0.22;
        } else {
          float x = (vUv.x - 0.5) * 1.5, y = vUv.y * 4.4;
          a = exp(-x * x * 22.0) * 0.3 * smoothstep(4.4, 1.0, y);
          for (int k = 0; k < 4; k++) {
            float p = fract(uTime * 0.22 + float(k) * 0.25 + vSeat * 0.13);
            float d = length(vec2(x - sin(p * 6.0 + float(k) * 2.4) * 0.36, y - p * 4.0 - 0.2));
            a += smoothstep(0.27 - p * 0.1, 0.05, d) * sin(p * 3.1416) * 0.95;
          }
          a *= smoothstep(0.0, 0.5, y) * vKeep;
        }
        gl_FragColor = vec4(mix(vC, vec3(1.0), vKind * 0.08), min(a, 0.85));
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

// a paper lantern on its post, warm at the heart and its seat's colour at top and bottom; and the soft pool of its light
const WARM = new Color("#fff1c9");
function lantern(tint) {
  return merge([
    paint(new CylinderGeometry(0.05, 0.08, 0.7, 6).translate(0, 0.35, 0), "#2a2036"),
    paint(paper().translate(0, 0.98, 0), (x, y, z, nx, ny, nz, c) => c.copy(tint).lerp(WARM, 0.6 * Math.max(0, 1 - ((y - 0.98) / 0.3) ** 2))),
    paint(new CylinderGeometry(0.12, 0.16, 0.09, 8).translate(0, 1.32, 0), "#2a2036"),
    paint(new CylinderGeometry(0.14, 0.1, 0.08, 8).translate(0, 0.66, 0), "#2a2036"),
  ]);
}
function pool() {
  const g = new CircleGeometry(1, 20).rotateX(-Math.PI / 2); // the first vertex is the centre
  g.setAttribute("color", new BufferAttribute(Float32Array.from({ length: g.attributes.position.count * 4 }, (_, i) => (i % 4 < 3 || i < 4 ? 1 : 0)), 4));
  return g;
}
const LAMPS = 48, TAIL = 14, LONG = 6, SEEN = 70;
const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function build() {
  const flock = ghostFlock(N, { extra: AFTER });
  const lamps = inst(lantern(tints[0]), new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), LAMPS);
  const pools = inst(pool(), new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false }), LAMPS, { colors: true, order: 1 });
  const aura = inst(auraGeometry(), auraMaterial(flock.time), N, { colors: true, order: 1 });
  const zs = inst(zed(), new MeshBasicMaterial({ color: "#7f8fd8" }), N * 3);
  const ribbon = new Ribbon(N + 3, COMET); // one an echo, two of the comet, the first one's light on the snow
  const sparks = new Pool(new OctahedronGeometry(0.5, 0), new MeshBasicMaterial({ toneMapped: false }), 160, true);
  const group = new Group();
  group.add(...flock.meshes, aura, zs, ribbon.mesh, sparks.mesh, lamps, pools);
  return {
    group, flock, aura, zs, ribbon, sparks, lamps, pools,
    home: { run: false, gait: 0, seat: 0 },
    seats: echoes.map(() => ({ glow: 0, gait: 0, x: 0, z: 0, seen: false, trail: new Float32Array(TRAIL * 2), next: 0, blink: 0, slip: 0, sleep: 0 })),
    after: Array.from({ length: AFTER }, () => ({ at: -9, x: 0, z: 0, heading: 0, seat: 0 })),
    nextAfter: 0,
    comet: { n: live.echo.n, at: -9, a: 0, seat: 0, x: 0, z: 0, fx: 0, fz: 0, left: false },
  };
}

// the comet's place u seconds after the catch: once round the pup, then up and away to the hideout
function path(c, u, seal, out) {
  const v = Math.max(0, Math.min(1, u / 1.05)), turn = c.a + v * v * 3 * 2.9 - v * v * v * 2 * 2.9 + v * 3.6, r = 2.4 - 0.7 * v;
  const sx = c.left ? c.fx : seal.x, sz = c.left ? c.fz : seal.z;
  out.set(sx + Math.cos(turn) * r, 0.8 + 2.8 * v * (2 - v), sz + Math.sin(turn) * r);
  if (u <= 1.05) return out;
  const k = Math.min(1, (u - 1.05) / 2.7), s = k * k * (1.6 - 0.6 * k);
  const tx = HIDEOUT.mouth.x, tz = HIDEOUT.mouth.z, dx = tx - out.x, dz = tz - out.z, d = Math.hypot(dx, dz) || 1;
  const bow = Math.sin(Math.PI * s) * Math.min(9, d * 0.22);
  out.set(out.x + dx * s - (dz / d) * bow, out.y + (3 - out.y) * s + Math.sin(Math.PI * Math.min(1, s * 1.6)) * 2.6, out.z + dz * s + (dx / d) * bow);
  return out;
}

function ghostAt(fx, i, x, y, z, heading, gait, move, sleep, tired, seat, there, pitch = 0, size = SIZE, bright = 0) {
  fx.flock.pose.setXYZW(i, gait, sleep, tired, seat);
  fx.flock.mood.setXYZ(i, move, there, bright);
  const dz = -0.62 * (Math.cos(pitch) - 1) * size, dy = -0.62 * Math.sin(pitch) * size;
  return stand.set(x - Math.sin(heading) * dz, y + dy, z - Math.cos(heading) * dz);
}

export default function Echoes() {
  const fx = useMemo(build, []);
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05), t = live.now || 0, seal = live.seal, eye = camera.position;
    const { flock, aura, zs, ribbon, sparks, seats, after, comet } = fx;
    flock.time.value = t;
    lens.copy(eye);
    pupDist = line.set(seal.x, heightAt(seal.x, seal.z) + 0.8, seal.z).sub(lens).length();
    line.divideScalar(pupDist);
    for (const m of flock.meshes) m.count = 0;
    aura.count = zs.count = fx.lamps.count = fx.pools.count = 0;
    ribbon.clear();

    for (const e of echoes) {
      const s = seats[e.seat], wide = Math.max(1, live.zoom), ahead = seal.z - e.z;
      const far = Math.abs(e.x - seal.x) > 22 * wide || ahead > 34 * wide || ahead < -12 * wide;
      if (!e.on || far) { s.seen = false; continue; }
      const h = standY(heightAt(e.x, e.z), e.x, e.z);
      if (!s.seen) {
        Object.assign(s, { seen: true, x: e.x, z: e.z, blink: e.blinkAt, slip: e.slipAt, sleep: e.asleep ? 1 : 0 });
        for (let k = 0; k < TRAIL; k++) s.trail.set([e.x, e.z], k * 2);
        if (e.phase === "run") sparks.burst(16, e.x, h + 0.7, e.z, 3, 3, 0.24, 0.7, 6, [soft[e.seat], "#ffffff"]);
      }
      const jumped = e.blinkAt !== s.blink;
      if (jumped || e.slipAt !== s.slip) {
        Object.assign(after[fx.nextAfter++ % AFTER], { at: t, x: s.x, z: s.z, heading: e.heading, seat: e.seat });
        sparks.burst(18, s.x, h + 0.7, s.z, 4.5, 4, 0.24, 0.6, 9, [soft[e.seat], "#ffffff"]);
        if (jumped) {
          for (let k = 0; k < TRAIL; k++) s.trail.set([e.x, e.z], k * 2);
          sparks.burst(10, e.x, h + 0.7, e.z, 2.5, 3, 0.2, 0.5, 9, [soft[e.seat]]);
        }
        s.blink = e.blinkAt;
        s.slip = e.slipAt;
      }
      s.x = e.x;
      s.z = e.z;

      const move = Math.min(1, e.speed / 4), sleep = (s.sleep += ((e.asleep ? 1 : 0) - s.sleep) * Math.min(1, 5 * dt));
      s.gait += dt * (move > 0.05 ? 5 + Math.min(e.speed, 14) * 0.75 : 2);
      const u1 = (t - (e.hopAt || -9)) / 0.45; // the one hop of its hello
      const hop = Math.abs(Math.sin(s.gait)) * 0.3 * move + (!reduced && u1 > 0 && u1 < 1 ? Math.sin(Math.PI * u1) * 0.9 : 0);
      const first = e.seat === 0 && !story.caught.length ? 1 : 0; // easy to see until the first catch
      const pitch = -Math.cos(s.gait * 2) * 0.13 * move;
      const flick = e.tired ? 0.8 + 0.2 * Math.sin(t * 4) : 1;
      const i = flock.fill.count;
      const q = ghostAt(fx, i, e.x, h + hop + 0.02, e.z, e.heading, s.gait, move, sleep, e.tired ? 1 : 0, e.seat, flick, pitch, SIZE, first);
      const squash = 1 + Math.sin(s.gait * 2) * 0.07 * move + (e.tired ? Math.sin(t * 9) * 0.04 : 0);
      for (const m of flock.meshes) put(m, q.x, q.y, q.z, SIZE, SIZE * squash, SIZE, e.heading, pitch, sleep * 0.22);
      const beacon = (e.asleep ? 0.75 : 1) * Math.min(clear(e.x, h + 2.2, e.z, 1), clear(e.x, h + 4, e.z, 1)); // gone rather than across the pup
      dye(aura, put(aura, e.x, h, e.z, 1, Math.max(0.001, beacon), 1), TINTS[e.seat]);
      if (sleep > 0.6) for (let k = 0; k < 3; k++) {
        const p = (t * 0.32 + k / 3) % 1, big = Math.sin(Math.PI * Math.min(1, p * 1.15)) * (0.55 + p * 0.75);
        put(zs, e.x + 0.3 + p * 1.1 + Math.sin(p * 9) * 0.2, h + 1.4 + p * 2, e.z, big, big, big, 0, -0.45, Math.sin(p * 7 + k) * 0.25);
      }

      if (t >= s.next) {
        s.next = t + EVERY;
        s.trail.copyWithin(2, 0, (TRAIL - 1) * 2);
        s.trail.set([e.x, e.z], 0);
      }
      // its tail of light lies where it has run, and is gone half a second after it stands still
      s.glow = e.speed > 1 ? 1 : Math.max(0, s.glow - 2 * dt);
      if (first && !reduced) for (let k = 0, run = 0, px = e.x, pz = e.z; k < TAIL; k++) {
        const x = k ? s.trail[k * 2] : e.x, z = k ? s.trail[k * 2 + 1] : e.z;
        run += Math.hypot(x - px, z - pz);
        const left = k < TAIL - 1 ? Math.max(0, 1 - (run / LONG) ** 2) * s.glow : 0;
        ribbon.set(N + 2, k, x, heightAt(x, z) + 0.09, z, px - s.trail[k * 2 + 2], 0, pz - s.trail[k * 2 + 3], left && 2.1 * (1 - 0.8 * Math.min(1, run / LONG)), tmp.copy(tints[0]).lerp(white, 0.3 * left), left, null);
        px = x;
        pz = z;
      }
      let lx = e.x, lz = e.z;
      for (let k = 0; k < TRAIL; k++) {
        const x = k ? s.trail[k * 2] : e.x, z = k ? s.trail[k * 2 + 1] : e.z, age = k / (TRAIL - 1);
        const nx = k < TRAIL - 1 ? s.trail[k * 2 + 2] : x, nz = k < TRAIL - 1 ? s.trail[k * 2 + 3] : z;
        const len = Math.hypot(lx - nx, lz - nz);
        const y = h + 0.42 + Math.sin(age * 9 - t * 6) * 0.12, wide = len > 0.02 ? 0.7 * (1 - age) : 0;
        ribbon.set(e.seat, k, x, y, z, lx - nx, 0, lz - nz, wide, tmp.copy(tints[e.seat]).lerp(white, 0.3), 0.5 * (1 - age) * clear(x, y, z, wide), eye);
        lx = x;
        lz = z;
      }
    }

    // the caught one running home, and the lanterns it lights on the way
    const home = fx.home;
    if (way.on) {
      const tint = tints[way.seat];
      if (home.seat !== way.seat) { // one way is lit at a time, so its lanterns are painted once
        fx.lamps.geometry.dispose();
        fx.lamps.geometry = lantern(tints[(home.seat = way.seat)]);
      }
      if (way.run) {
        home.gait += dt * (5 + way.speed * 0.75);
        const i = flock.fill.count, y = standY(heightAt(way.x, way.z), way.x, way.z) + Math.abs(Math.sin(home.gait)) * 0.3;
        const q = ghostAt(fx, i, way.x, y, way.z, way.heading, home.gait, 1, 0, 0, way.seat, 1, 0, SIZE, 1);
        for (const m of flock.meshes) put(m, q.x, q.y, q.z, SIZE, SIZE, SIZE, way.heading);
        if (Math.random() < dt * 30) sparks.emit(way.x, y + 0.4, way.z, (Math.random() - 0.5) * 2, Math.random() * 1.5, (Math.random() - 0.5) * 2, 0.22, 0.7, 3, soft[way.seat]);
      } else if (home.run) sparks.burst(30, way.x, 1.2, way.z, 4, 5, 0.26, 0.8, 9, [soft[way.seat], "#ffffff"]); // into its seat
      for (const l of way.lamps) {
        if (l.lit === null || Math.abs(l.x - seal.x) > SEEN || Math.abs(l.z - seal.z) > SEEN) continue;
        const k = Math.max(0, Math.min(1, (t - l.lit) / 0.5)), pop = reduced ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
        const y = standY(heightAt(l.x, l.z), l.x, l.z), sway = 1 + Math.sin(t * 3 + l.q) * 0.05;
        const size = pop * clear(l.x, y + 1, l.z, 0.6);
        put(fx.lamps, l.x, y, l.z, size, size * sway, size);
        fx.pools.setColorAt(put(fx.pools, l.x, y + 0.09, l.z, 1.6 * pop * sway, 1, 1.6 * pop * sway), tint);
      }
    }
    home.run = way.run;

    let j = flock.fill.count;
    for (const a of after) {
      const k = (t - a.at) / 0.8;
      if (k < 0 || k >= 1) continue;
      ghostAt(fx, j++, 0, 0, 0, a.heading, 0, 0, 0, 0, a.seat, (1 - k) * 0.6);
      put(flock.fill, a.x, standY(heightAt(a.x, a.z), a.x, a.z) + k * 0.7, a.z, SIZE * (1 + k * 0.45), SIZE * (1 + k * 0.6), SIZE * (1 + k * 0.45), a.heading);
    }

    sparks.step(dt, t, clear); // the pool rewrites its count: the comet's head is appended after
    const got = live.echo;
    if (got.n !== comet.n) {
      Object.assign(comet, { n: got.n, at: t, a: Math.atan2(got.z - seal.z, got.x - seal.x), x: got.x, z: got.z, seat: got.seat, left: false });
      sparks.burst(40, got.x, 0.8, got.z, 7, 7, 0.3, 0.9, 12, [soft[got.seat], "#ffb3cf", "#ffffff", "#ffe08a"]);
    }
    const u = t - comet.at;
    if (u >= 0 && u < 4.2 && !(way.run && way.seat === comet.seat)) { // the first one runs home itself
      if (!comet.left && u >= 1.05) Object.assign(comet, { left: true, fx: seal.x, fz: seal.z });
      const fade = Math.min(1, (4.2 - u) / 0.5);
      for (let k = 0; k < COMET; k++) {
        const v = Math.max(0, u - k * 0.017), age = k / (COMET - 1);
        path(comet, v, seal, at);
        path(comet, v + 0.015, seal, was);
        was.sub(at);
        const w = (k ? 1 - age : 0.3) * fade, keep = clear(at.x, at.y, at.z, 0.9 * w);
        ribbon.set(N, k, at.x, at.y, at.z, was.x, was.y, was.z, 0.9 * w, tmp.copy(tints[comet.seat]).lerp(white, 0.25), 0.55 * (1 - age * 0.7) * keep, eye);
        ribbon.set(N + 1, k, at.x, at.y, at.z, was.x, was.y, was.z, 0.3 * w, white, 0.85 * (1 - age) * keep, eye);
      }
      path(comet, u, seal, at);
      const shown = fade * clear(at.x, at.y, at.z, 1.3);
      for (let k = 0; k < 4; k++) {
        const long = (k > 1 ? 0.6 : 1.3) * shown, thin = (k > 1 ? 0.34 : 0.22) * shown;
        const i = put(sparks.mesh, at.x, at.y, at.z, long, thin, thin, 0, 0, t * 5 + (k % 2) * Math.PI / 2 + (k > 1 ? 0.785 : 0));
        sparks.mesh.setColorAt(i, k > 1 ? white : tmp.copy(tints[comet.seat]).lerp(white, 0.3));
      }
      if (Math.random() < dt * 40) sparks.emit(at.x, at.y, at.z, (Math.random() - 0.5) * 3, Math.random() * 2, (Math.random() - 0.5) * 3, 0.24, 0.7, 5, Math.random() < 0.5 ? soft[comet.seat] : "#ffffff");
    }

    ribbon.flush();
    for (const m of [...flock.meshes, aura, zs, sparks.mesh, fx.lamps, fx.pools]) flush(m);
    flock.pose.needsUpdate = flock.mood.needsUpdate = true;
  });
  return <primitive object={fx.group} />;
}

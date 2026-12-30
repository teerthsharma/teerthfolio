"use client";

// THE FINALE: when the ring of eleven is whole, all eleven earlier returns come back to the pup at once, fold into it, and leave
// their colours behind it as a short trail that stays for good. When it may play is lib/world/story.js stepFinale.

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { Color, Group, MeshBasicMaterial, OctahedronGeometry, Vector3 } from "three";
import { ev } from "../../../lib/world/events";
import { getUi, live } from "../../../lib/world/store";
import { SEATS, complete, stepFinale, story } from "../../../lib/world/story";
import { WATER_Y, heightAt } from "../../../lib/world/terrain";
import { Pool, Ribbon, flush, inst, put } from "./hunt/fx";
import { TINTS, ghostFlock } from "./hunt/ghost";

const BEAT = 1.2;
const STAY = 5.3;
const SIZE = 0.9;
const RING = 89, TRAIL = 24, PULSE = SEATS, WAVE = SEATS * 2;
const FIRST = 1.1, GAP = 0.36, SPAN = FIRST + GAP * SEATS + 1;
const white = new Color("#ffffff"), tmp = new Color();
const tints = TINTS.map((hex) => new Color(hex));
const soft = tints.map((c) => c.clone().lerp(white, 0.18));
const at = new Vector3(), was = new Vector3(), pup = new Vector3(), seen = new Vector3();

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => clamp(v) * clamp(v) * (3 - 2 * clamp(v));
const mix = (a, b, k) => a + (b - a) * k;
const groundAt = (x, z) => Math.max(heightAt(x, z), WATER_Y);
const pupY = (s) => (s.ride ? s.rideY : Math.max(groundAt(s.x, s.z), s.climb || 0) + (s.air || 0) * (s.airHeight || 3.2));

function path(i, u, s, base, R, out) {
  const come = ease((u - 0.25 - i * 0.05) / 1.9), rise = ease((u - 3.15) / 0.85);
  const a = (i / SEATS) * Math.PI * 2 + 0.55 * u - (1 - come) * 2.7 + rise * rise * 1.3;
  const r = mix(mix(14, R, come), R * 0.55, rise);
  const x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r;
  const floor = Math.max(base, Math.min(groundAt(x, z), base + 1.5));
  return out.set(x, floor + (1 - come) * 1.6 + rise * 2.9 + Math.abs(Math.sin(u * 5 + i)) * 0.18 * (1 - rise), z);
}

// 0 where a thing at (x, y, z) would be drawn over the pup, 1 clear of it (`pup` is its place on the screen)
function clear(x, y, z, camera) {
  seen.set(x, y, z).project(camera);
  return seen.z > pup.z ? 1 : clamp((Math.hypot((seen.x - pup.x) * camera.aspect, seen.y - pup.y) - 0.2) / 0.25);
}

function buildShow() {
  const flock = ghostFlock(SEATS);
  const ribbon = new Ribbon(SEATS * 2 + 1, RING, 1);
  ribbon.mesh.material.forceSinglePass = true; // double-sided and see-through would draw twice
  const confetti = new Pool(new OctahedronGeometry(0.5, 0), new MeshBasicMaterial({ toneMapped: false }), 110, true);
  return { flock, ribbon, confetti, meshes: [...flock.meshes, ribbon.mesh, confetti.mesh] };
}

function circle(ribbon, strip, x, z, r, width, alpha, colour) {
  for (let k = 0; k < RING; k++) {
    const a = (k / (RING - 1)) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    ribbon.set(strip, k, px, groundAt(px, pz) + 0.12, pz, -Math.sin(a), 0, Math.cos(a), width, colour(k), alpha, null);
  }
}

export default function Finale() {
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const gl = useThree((t) => t.gl);
  const fx = useMemo(() => {
    const motes = inst(new OctahedronGeometry(0.5, 0), new MeshBasicMaterial({ toneMapped: false }), SEATS, { colors: true });
    soft.forEach((c, i) => motes.setColorAt(i, c));
    const group = new Group();
    group.add(motes);
    return { group, motes, show: null, path: [], moved: { x: 0, z: 0 }, kept: 0, prev: 0, until: 0, shade: null };
  }, []);

  useEffect(() => {
    fx.shade = gl.domElement.closest("body").querySelector(".world-shade");
    if (/[?&]debug\b/.test(window.location.search)) window.__finale = { get t() { return live.finale; }, get done() { return story.finale; }, group: fx.group };
    return () => { live.finale = null; fx.shade?.style.removeProperty("--hush"); };
  }, [fx, gl]);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05), t = live.now || 0, s = live.seal, ui = getUi();
    const scene = !ui.started || !ui.ready || ui.below || Boolean(ui.cutscene || ui.open || ui.list || ui.crossing || live.travelTo || live.arrival.id || live.film);
    const free = !scene && (live.finale !== null || (!s.ride && !s.water && !(s.flight > 0) && !ev.id && t - live.echo.at > BEAT));
    if (complete() || live.finale !== null) live.finale = stepFinale(live.finale, dt, free, reduced);
    const u = scene ? null : live.finale, prev = fx.prev;
    fx.prev = u ?? 0;

    // what stays: eleven motes lying along the way the pup came
    const { path: way, motes } = fx;
    const dx = live.moved.x - fx.moved.x, dz = live.moved.z - fx.moved.z;
    Object.assign(fx.moved, live.moved);
    if (dx || dz) way.length = 0;
    const y = pupY(s);
    const gone = way.length ? Math.hypot(s.x - way[0][0], s.z - way[0][2]) : Infinity;
    if (gone > 8) {
      way.length = 0;
      // no way walked yet: curl behind rather than hang in a line
      for (let k = 0, x = s.x, z = s.z; k <= SPAN * 8; k++) {
        way.push([x, y, z]);
        const a = s.heading + Math.PI + Math.min(1.8, k * 0.05);
        x += Math.sin(a) * 0.125;
        z += Math.cos(a) * 0.125;
      }
    } else if (gone > 0.12) {
      way.unshift([s.x, y, s.z]);
      if (way.length > SPAN * 9) way.pop();
    }
    const stays = complete() && story.finale && !scene && (live.finale === null || live.finale > STAY);
    fx.kept = stays ? Math.min(1, fx.kept + dt / 0.9) : 0;
    motes.count = 0;
    if (fx.kept) {
      let k = 0, far = 0, from = [s.x, y, s.z];
      for (let i = 0; i < SEATS; i++) {
        const want = FIRST + GAP * i;
        let step = Math.hypot(way[k][0] - from[0], way[k][2] - from[2]);
        while (far + step < want && k < way.length - 1) { far += step; from = way[k++]; step = Math.hypot(way[k][0] - from[0], way[k][2] - from[2]); }
        const f = step ? clamp((want - far) / step) : 0, big = 0.27 * ease(fx.kept * 2.2 - i * 0.09) * (1 - i * 0.025);
        const bob = reduced ? 0 : Math.sin(t * 2.4 - i * 0.7) * 0.09;
        put(motes, mix(from[0], way[k][0], f), mix(from[1], way[k][1], f) + 0.42 + bob, mix(from[2], way[k][2], f), big, big * 1.3, big, reduced ? i : t * 1.3 + i);
      }
      flush(motes);
    }

    if (u !== null && !fx.show) { fx.show = buildShow(); fx.group.add(...fx.show.meshes); }
    const show = fx.show;
    fx.shade?.style.setProperty("--hush", u === null ? "0" : (ease(u / 0.6) * (1 - ease((u - STAY) / 0.9))).toFixed(3));
    if (u !== null) fx.until = t + 2;
    if (!show || t > fx.until) return;
    const { flock, ribbon, confetti } = show;
    flock.time.value = t;
    for (const m of flock.meshes) m.count = 0;
    ribbon.clear();
    confetti.step(dt, t);
    if (u !== null) {
      const eye = camera.position, R = camera.aspect < 1 ? 3 : 3.7, base = y;
      if (prev < 0.3 && u >= 0.3) live.squeak += 1;
      if (prev < STAY && u >= STAY) {
        confetti.burst(90, s.x, base + 0.5, s.z, 3.5, 6.5, 0.26, 1.2, 10, TINTS, 2.8);
        Object.assign(live.cheer, { n: live.cheer.n + 1, x: s.x, z: s.z - 6 });
      }
      pup.set(s.x, base + 0.7, s.z).project(camera);
      for (let i = 0; i < SEATS; i++) {
        const fold = clamp((u - 3.95 - i * 0.1) / 0.4);
        if (fold < 1) {
          path(i, u, s, base, R, at);
          path(i, u + 0.04, s, base, R, was);
          const inward = Math.atan2(s.x - at.x, s.z - at.z), going = Math.atan2(was.x - at.x, was.z - at.z);
          const turn = ease((u - 1.8 - i * 0.05) / 0.6), off = Math.atan2(Math.sin(inward - going), Math.cos(inward - going));
          const heading = going + off * turn, f = fold * fold, size = SIZE * ease((u - 0.25 - i * 0.05) * 3) * (1 - 0.85 * f);
          const n = flock.fill.count;
          flock.pose.setXYZW(n, u * 9 + i, 0, 0, i);
          const x = mix(at.x, s.x, f), gy = mix(at.y, base + 0.6, f), z = mix(at.z, s.z, f);
          flock.mood.setXY(n, 1 - turn * 0.6, 0.92 * (1 - 0.75 * f) * (0.14 + 0.86 * clear(x, gy + 0.6, z, camera)));
          for (const m of flock.meshes) put(m, x, gy, z, size, size, size, heading);
        }
        for (let k = 0; k < TRAIL && fold === 0; k++) {
          const v = u - k * 0.035, age = k / (TRAIL - 1);
          path(i, v, s, base, R, at);
          path(i, v + 0.035, s, base, R, was);
          was.sub(at);
          ribbon.set(i, k, at.x, at.y + 0.45, at.z, was.x, was.y, was.z, 0.55 * (1 - age), soft[i], 0.55 * (1 - age) * ease((u - 0.3 - i * 0.05) * 2) * clear(at.x, at.y + 0.45, at.z, camera), eye);
        }
        const p = (u - 4.35 - i * 0.1) / 0.6;
        if (p >= 0 && p < 1) circle(ribbon, PULSE + i, s.x, s.z, 1 + 2.6 * ease(p), 0.5 * (1 - p) + 0.08, 0.9 * (1 - p), () => tints[i]);
      }
      const w = (u - STAY) / 1.1;
      if (w >= 0 && w < 1) circle(ribbon, WAVE, s.x, s.z, 1.5 + 27 * w * (2 - w), 0.9 + 1.5 * w, 0.95 * (1 - w * w), (k) => tmp.copy(tints[Math.floor(k / 8) % SEATS]));
    }
    ribbon.flush();
    for (const m of flock.meshes) flush(m);
    flock.pose.needsUpdate = flock.mood.needsUpdate = true;
  });
  return <primitive object={fx.group} />;
}

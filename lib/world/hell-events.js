// Hell's director: one event at a time, never in a scene, a panel, a crossing or a talk, never one twice running. Pure.

import { BELOW_PLACES } from "./below.js";
import { inLava } from "./hell.js";
import { HALF, inMaze, uOf, vOf } from "./maze.js";
import { VENTS } from "./vents.js";

export const IDS = ["comet", "imps", "claw"];
export const FIRST = 20;
export const EVERY = [24, 45];
export const COMET = { fall: 2.2, lie: 11, out: 1.2 };
export const IMPS = { n: 14, dur: 5.8 };
export const CLAW = { ring: 1, shut: 2.1, slap: 3, sink: 3.6, end: 4.5, reach: 2.7 };

const flock = (n) => Array.from({ length: n }, () => ({ x: 0, z: 0, a: 0, on: false, at: 0 }));
// `won`: the comet touched, or the claw dodged; `hit`: the pup was bowled or caught
export const hev = { id: null, at: 0, u: 0, x: 0, z: 0, dir: 1, won: false, hit: false, set: false, run: flock(IMPS.n), ball: { x: 0, z: 0, roll: 0 } };

let next = null;
let last = null;
let walked = 0;
const hyp = Math.hypot;

export const openFor = (x, z, room) => BELOW_PLACES.every((p) => hyp(x - p.x, z - p.z) > p.radius + room);
export const inTheMaze = (s) => inMaze(s.x, s.z, 16 - HALF);

function spot(seal, rand, wide) {
  let wet = null;
  for (let i = 0; i < 40; i++) {
    const x = seal.x + (rand() - 0.5) * wide, z = seal.z - 4 - rand() * 7;
    if (!openFor(x, z, 1.5) || inMaze(x, z, 2)) continue;
    if (!inLava(x, z)) return [x, z];
    wet = [x, z];
  }
  return wet;
}

export function startHell(id, t, seal, rand, wide = 14) {
  const dir = rand() < 0.5 ? 1 : -1;
  let at = [seal.x, seal.z];
  if (id === "comet") at = spot(seal, rand, wide);
  if (id === "imps" && Math.abs(vOf(seal.z)) < HALF + 2 && Math.abs(uOf(seal.x)) < HALF + 40) at = null; // the run would cross the maze
  else if (id === "imps" && ![-14, -7, 0, 7, 14].every((k) => openFor(seal.x + k, seal.z, 2))) at = null;
  if (id === "claw" && !openFor(seal.x, seal.z, 4)) at = null;
  if (!at) return false;
  Object.assign(hev, { id, at: t, u: 0, x: at[0], z: at[1], dir, won: false, hit: false, set: false });
  if (id === "imps") {
    hev.run.forEach((f, i) => Object.assign(f, { on: true, x: at[0] - dir * (13 + Math.floor(i / 3) * 1.5), z: at[1] + ((i % 3) - 1) * 1.3 + (i % 2) * 0.35, a: i, at: 0 }));
    Object.assign(hev.ball, { x: at[0] - dir * 27, z: at[1], roll: 0 });
  }
  return true;
}

const none = { boost: 0, shove: null, squeak: 0, ring: false, slam: false };
const out = { ...none };

const STEP = {
  comet(u, t, dt, s) {
    if (u > COMET.fall && !hev.won && hyp(s.x - hev.x, s.z - hev.z) < 1.9) {
      hev.won = true;
      hev.at = t - COMET.fall - COMET.lie;
      out.boost = 6;
      out.ring = true;
    }
    return u > COMET.fall + COMET.lie + COMET.out;
  },
  imps(u, t, dt, s) {
    for (const f of hev.run) {
      if (!f.on) continue;
      f.x += hev.dir * (9.6 + Math.sin(f.a * 5 + t * 3) * 0.5) * dt;
      if (hyp(s.x - f.x, s.z - f.z) < 1.3) { f.on = false; f.at = t; out.squeak += 1; }
    }
    const b = hev.ball;
    b.x += hev.dir * 11 * dt;
    b.roll += (11 / 1.8) * dt;
    const dx = s.x - b.x, dz = s.z - b.z, d = hyp(dx, dz) || 1;
    if (d < 2.6 && !hev.hit) { hev.hit = true; out.shove = [hev.dir * 14 + (dx / d) * 3, (dz / d || 0.5) * 8]; }
    return u > IMPS.dur;
  },
  claw(u, t, dt, s) {
    if (u < CLAW.ring) {
      hev.x = s.x;
      hev.z = s.z;
    } else if (!hev.set) {
      hev.set = true;
      const lead = CLAW.shut - CLAW.ring, far = Math.min(1, 12 / (hyp(s.vx, s.vz) * lead || 1));
      hev.x = s.x + s.vx * lead * far;
      hev.z = s.z + s.vz * lead * far;
    } else if (u >= CLAW.shut && !hev.hit && !hev.won) {
      const dx = s.x - hev.x, dz = s.z - hev.z, d = hyp(dx, dz);
      if (d < CLAW.reach) {
        hev.hit = true;
        out.shove = d > 0.3 ? [(dx / d) * 15, (dz / d) * 15] : [Math.sin(s.heading) * 15, Math.cos(s.heading) * 15];
      } else hev.won = true;
    }
    if (hev.won && !hev.slammed && u >= CLAW.slap) { hev.slammed = true; out.slam = true; }
    return u >= CLAW.end;
  },
};

// busy: nothing starts. paused: something is over the world, so a running event holds its phase.
export function stepHell(t, dt, seal, { busy, paused, wide }, rand = Math.random) {
  Object.assign(out, none);
  if (hev.id) {
    if (paused) hev.at = t - hev.u;
    else {
      if (STEP[hev.id](t - hev.at, t, dt, seal)) hev.id = null;
      hev.u = t - hev.at;
    }
    return out;
  }
  if (busy || inTheMaze(seal)) return out;
  walked += seal.speed > 1 ? dt : dt * 0.3;
  next ??= FIRST;
  if (walked < next) return out;
  const bag = IDS.filter((id) => id !== last);
  const id = bag[Math.floor(rand() * bag.length)];
  hev.slammed = false;
  if (!startHell(id, t, seal, rand, wide)) { next = walked + 2; return out; }
  last = id;
  next = walked + EVERY[0] + rand() * (EVERY[1] - EVERY[0]);
  return out;
}
export const resetHell = () => { hev.id = next = last = null; hev.set = false; walked = 0; };

export const HOP = 0.55;
export const bowl = (seal, t) => { seal.hopAt = seal.tumbleAt = t; };

// Writes seal.heave (m: sunk in lava, bob, leap, vent mound) and seal.wag (rad) from seal.surf; `hops` counts the leaps.
export function stepRide(seal, t, reduced) {
  const surf = seal.surf ?? 0, flying = seal.flight > 0, lava = !flying && inLava(seal.x, seal.z);
  if (seal.wasLava && !lava && !flying && surf > 0.55 && seal.speed > 4 && t - (seal.hopAt ?? -9) > HOP) {
    seal.hopAt = t;
    seal.hops = (seal.hops ?? 0) + 1;
  }
  seal.wasLava = lava;
  const k = (t - (seal.hopAt ?? -9)) / HOP, hop = k >= 0 && k < 1 ? Math.sin(Math.PI * k) * (reduced ? 0.4 : 1.3) : 0;
  const bob = reduced ? 0 : Math.sin(t * 3.4) * 0.12 * surf * Math.max(0, 1 - seal.speed / 6);
  let mound = 0;
  if (!flying) for (const v of VENTS) mound = Math.max(mound, Math.min(1, (3 - hyp(seal.x - v.x, seal.z - v.z)) / 0.8) * 0.45);
  seal.heave = -0.85 * surf + bob + hop + mound;
  const shake = k >= 1 && k < 2 ? Math.sin(t * 38) * 0.25 * (2 - k) : 0;
  const roll = (t - (seal.tumbleAt ?? -9)) / 0.7;
  seal.wag = reduced ? 0 : roll >= 0 && roll < 1 ? roll * (2 - roll) * Math.PI * 2 : shake;
}

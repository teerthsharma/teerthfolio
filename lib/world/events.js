// WHAT HAPPENS WHILE YOU WALK: one director, one event at a time, never during a scene and never the same twice running. Pure: it
// writes `ev` and touches the pup only through what stepEvents returns; Events.jsx draws `ev`, Hunt.jsx carries out what it asks.

import { openAt, step, walkable } from "./echoes.js";
import { waterGap } from "./river.js";

export const FALL = 2.4; // s a star takes to come down
export const LIE = 10; // s it can still be picked up
export const SHOAL = 14;
export const RUNNERS = 16;
export const PROWL = 5.5; // s the fin circles
export const TELL = 1.05; // s the ice cracks before it comes through
export const BREACH = 1.5;
export const REWIND = 1.0;
export const GULL = { drop: 2.3, dur: 5.2 }; // s

const FIRST = 30; // s of walking before the first
const EVERY = [38, 70]; // s between them

const flock = (n) => Array.from({ length: n }, () => ({ x: 0, z: 0, y: 0, a: 0, on: false, at: 0 }));
// id: null, "star", "shoal", "fin", "stampede", "stutter", "gull". (x, z): where; `dir`: which way it goes, 1 east, -1 west; `won`: caught or dodged
export const ev = { id: null, at: 0, u: 0, x: 0, z: 0, dir: 1, a: 0, won: false, hit: false, shoal: flock(SHOAL), run: flock(RUNNERS), ball: { x: 0, z: 0, roll: 0 } };

let next = null;
let last = null;
const walked = { t: 0 };
const hyp = Math.hypot;

// nothing solid and no river on the straight way there, sampled every half metre
function straight(seal, x, z) {
  const n = Math.ceil(hyp(x - seal.x, z - seal.z) * 2);
  for (let k = 1; k < n; k++) {
    const px = seal.x + ((x - seal.x) * k) / n, pz = seal.z + ((z - seal.z) * k) / n;
    if (!walkable(px, pz, 0.85) || waterGap(px, pz) <= 0) return false;
  }
  return true;
}
// a clear spot in the picture, up the screen from the pup and inside its sides, that the pup can swim straight to
function spot(seal, rand, room = 2.5) {
  for (let i = 0; i < 40; i++) {
    const x = seal.x + (rand() - 0.5) * 16, z = seal.z - 5 - rand() * 9;
    if (openAt(x, z, room) && straight(seal, x, z)) return [x, z];
  }
  return null;
}
const clearRun = (seal, dir, z) => [-14, -7, 0, 7, 14].every((k) => openAt(seal.x + dir * k, z, 0.5));

export function start(id, t, seal, rand) {
  const dir = rand() < 0.5 ? 1 : -1;
  let at = [seal.x, seal.z];
  if (id === "star" || id === "gull") at = spot(seal, rand);
  if (id === "shoal" || id === "stampede") at = [6, 4, 8].map((k) => [seal.x, seal.z - k]).find(([, z]) => clearRun(seal, dir, z)) ?? null;
  if (id === "stutter" && seal.speed < 5) at = null;
  if (id === "fin" && !openAt(seal.x, seal.z, 5)) at = null;
  if (!at) return false;
  Object.assign(ev, { id, at: t, u: 0, x: at[0], z: at[1], dir, a: rand() * 6.28, won: false, hit: false, set: false });
  if (id === "shoal") ev.shoal.forEach((f, i) => Object.assign(f, { on: true, x: at[0] - dir * (15 + i * 1.5), z: at[1] + ((i * 7) % 5) * 0.75 - 1.5, a: i * 0.9, y: 0 }));
  if (id === "stampede") {
    ev.run.forEach((f, i) => Object.assign(f, { on: true, x: at[0] - dir * (13 + Math.floor(i / 3) * 1.5), z: at[1] + ((i % 3) - 1) * 1.3 + (i % 2) * 0.35, a: i, y: 0, at: 0 }));
    Object.assign(ev.ball, { x: at[0] - dir * 27, z: at[1], roll: 0 });
  }
  return true;
}

const none = { boost: 0, shove: null, fish: 0, squeak: 0, cheer: null, rewind: null, letter: null, done: null };
const out = { ...none };

const STEP = {
  star(u, t, dt, s) {
    if (u > FALL && !ev.won && hyp(s.x - ev.x, s.z - ev.z) < 2) { ev.won = true; ev.at = t - FALL - LIE; out.boost = 5; out.cheer = ev; }
    return u > FALL + LIE + 1.2;
  },
  shoal(u, t, dt, s) {
    for (const f of ev.shoal) {
      if (!f.on) continue;
      f.x += ev.dir * 8.5 * dt;
      f.y = Math.max(0, Math.sin(u * 4.2 + f.a)) * 1.5;
      if (f.y < 1.1 && hyp(s.x - f.x, s.z - f.z) < 1.5) { f.on = false; f.at = t; out.fish += 1; out.boost = 2.5; }
    }
    return u > 6.5;
  },
  fin(u, t, dt, s) {
    if (u < PROWL) {
      const k = u / PROWL, r = 10 - 5.5 * k;
      ev.a += ((6 + 5 * k) / r) * dt;
      ev.x = s.x + Math.cos(ev.a) * r;
      ev.z = s.z + Math.sin(ev.a) * r;
    } else if (!ev.set) {
      ev.set = true; // it comes up where the pup is going to be
      ev.x = s.x + s.vx * 0.55;
      ev.z = s.z + s.vz * 0.55;
    } else if (u > PROWL + TELL && !ev.hit && !ev.won) {
      const still = s.x === ev.x && s.z === ev.z, dx = still ? ev.dir : s.x - ev.x, dz = s.z - ev.z, d = hyp(dx, dz);
      if (d < 2.7) { ev.hit = true; out.shove = [(dx / d) * 13, (dz / d) * 13]; } else { ev.won = true; out.cheer = d < 9 ? ev : null; }
    }
    if (u < PROWL + TELL + BREACH) return false;
    ev.set = false;
    return true;
  },
  stampede(u, t, dt, s) {
    for (const f of ev.run) {
      if (!f.on) { f.y = Math.max(0, f.y); continue; }
      f.x += ev.dir * (9.6 + Math.sin(f.a * 5 + t * 3) * 0.5) * dt;
      if (hyp(s.x - f.x, s.z - f.z) < 1.35) { f.on = false; f.at = t; out.squeak += 1; }
    }
    const b = ev.ball;
    b.x += ev.dir * 11 * dt;
    b.roll += (11 / 1.9) * dt;
    const dx = s.x - b.x, dz = s.z - b.z, d = hyp(dx, dz) || 1;
    if (d < 2.8 && !ev.hit) { ev.hit = true; out.shove = [ev.dir * 13 + (dx / d) * 3, (dz / d) * 8]; }
    return u > 5.6;
  },
  stutter(u) {
    if (u < REWIND) { const k = u / REWIND; out.rewind = step(Math.round(2 * 40 * k * k * (3 - 2 * k))); return false; }
    if (!ev.won) { ev.won = true; out.done = "stutter"; }
    return u > REWIND + 0.6;
  },
  gull(u) {
    if (u > GULL.drop && !ev.won) { ev.won = true; out.letter = ev; }
    return u > GULL.dur;
  },
};

// busy: a scene, a panel, a ride, the water, the crossing: nothing starts. paused: a panel, a film or the crossing is over
// the world, so a running event holds its phase: nothing shoves the pup unseen. letter: still to be delivered.
export function stepEvents(t, dt, seal, { busy, paused, letter, reduced }, rand = Math.random) {
  Object.assign(out, none);
  if (ev.id) {
    if (paused) ev.at = t - ev.u;
    else {
      if (STEP[ev.id](t - ev.at, t, dt, seal)) ev.id = null;
      ev.u = t - ev.at;
    }
    return out;
  }
  if (busy) return out;
  walked.t += seal.speed > 1 ? dt : dt * 0.3;
  next ??= FIRST;
  if (walked.t < next) return out;
  const bag = letter ? ["gull"] : ["star", "star", "shoal", "fin", "stampede", ...(reduced ? [] : ["stutter"])].filter((id) => id !== last);
  const id = bag[Math.floor(rand() * bag.length)];
  if (!start(id, t, seal, rand)) { next = walked.t + 2; return out; } // no room here: soon, somewhere else
  last = id;
  next = walked.t + EVERY[0] + rand() * (EVERY[1] - EVERY[0]);
  return out;
}
export const resetEvents = () => { ev.id = next = last = null; ev.set = false; walked.t = 0; };
export const rewinding = (t) => ev.id === "stutter" && t - ev.at < REWIND;

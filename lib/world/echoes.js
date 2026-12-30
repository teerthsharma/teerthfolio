// THE ECHOES: eleven earlier returns of the pup, loose on the island, each with its own way of getting away and so its own way of
// being caught. Pure: stepEchoes moves them and says which one was touched; Echoes.jsx draws `echoes`; story.js keeps who is home.

import { HIDEOUT, HIDEOUT_WORLD } from "./hideout.js";
import { MOTION, rimAt } from "./motion.js";
import { ISLAND_RADIUS, NORTH_RIM, PLACES, PLACE_BY_ID } from "./places.js";
import { waterGap } from "./river.js";
import { PHYSICS_COLLIDERS } from "./wild.js";

const REACH = 1.9; // m between the two for a catch
const AWARE = 45; // m: farther than this from the pup an echo stands still
const RIM = 98;
const SOLID = [...PLACES, ...PHYSICS_COLLIDERS];
const IGLOO = PLACE_BY_ID.home;
const { hall, mouth } = HIDEOUT;

// way: how it gets away. say: what it says once caught.
export const ECHOES = [
  { way: "run", home: [10, 26], say: "You took your time." }, // tires
  { way: "orbit", home: [-34, 14], say: "Round and round. I know." }, // never turns round: stand in its way
  { way: "blink", home: [-22, 70], say: "Now you see me." }, // three jumps, then it must breathe
  { way: "mirror", home: [22, 83], say: "So we meet in the middle." }, // always opposite: walk to the middle
  { way: "far", home: [IGLOO.x, IGLOO.z], say: "Always the other side." }, // keeps the igloo between you: be faster round it
  { way: "sleep", home: [-84, 34], say: "Five more minutes." }, // wakes at a dash: come slowly
  { way: "shy", home: [-88, -12], say: "You stopped. So I came." }, // runs from a chase, comes to a pup that sits still
  { way: "spiral", home: [88, 23], say: "It all runs down to here." }, // its circles close on their centre
  { way: "replay", home: [0, 62], say: "I walked where you walked." }, // follows the pup's own steps: turn round
  { way: "thrice", home: [-52, 60], say: "Third time is yours." }, // slips away twice
  { way: "lead", home: [41, 82], say: "After you." }, // the last one, when the rest are home: it runs to its seat
];

export const echoes = ECHOES.map((e, seat) => ({ seat, way: e.way, hx: e.home[0], hz: e.home[1], x: e.home[0], z: e.home[1], heading: Math.PI, speed: 0, k: 0, n: 0, until: 0, dash: 0, asleep: e.way === "sleep", tired: false, on: false }));

const trail = { x: new Float32Array(240), z: new Float32Array(240), n: 0, at: 0 }; // the pup's last 6 s, 40 a second
export function footsteps(t, x, z) {
  if (t - trail.at < 0.025) return;
  trail.at = t;
  trail.x[trail.n % 240] = x;
  trail.z[trail.n % 240] = z;
  trail.n += 1;
}
// where the pup was `ago` steps back
export const step = (ago) => { const i = (trail.n - 1 - Math.min(ago, 239, trail.n - 1) + 240 * 9) % 240; return [trail.x[i], trail.z[i]]; };

const hyp = Math.hypot;
const SHORE = { radius: ISLAND_RADIUS, northRim: NORTH_RIM };
// where motion.js lets the pup be: inside the shore, off the hideout's hill and `room` clear of every building
export const walkable = (x, z, room = MOTION.sealRadius) => hyp(x, z) < rimAt(SHORE, x, z) - MOTION.sealRadius && !HIDEOUT_WORLD.blocked(x, z) && SOLID.every((c) => hyp(x - c.x, z - c.z) > c.radius + room);
export const openAt = (x, z, room = 0.8) => hyp(x, z) < RIM && z < 96 && waterGap(x, z) > 1 && walkable(x, z, room);

function face(e, dx, dz, k) {
  const to = Math.atan2(dx, dz) - e.heading;
  e.heading += Math.atan2(Math.sin(to), Math.cos(to)) * Math.min(1, k);
}
function move(e, vx, vz, dt, walls = true) {
  let x = e.x + vx * dt, z = e.z + vz * dt;
  if (walls) {
    for (const c of SOLID) {
      const dx = x - c.x, dz = z - c.z, d = hyp(dx, dz), r = c.radius + 0.8;
      if (d < r && d > 1e-3) { x = c.x + (dx / d) * r; z = c.z + (dz / d) * r; }
    }
    const r = hyp(x, z);
    if (r > RIM) { x *= RIM / r; z *= RIM / r; }
  }
  const dx = x - e.x, dz = z - e.z, s = hyp(dx, dz) / Math.max(dt, 1e-4);
  e.speed += (s - e.speed) * Math.min(1, 10 * dt);
  if (s > 0.4) face(e, dx, dz, 12 * dt);
  e.x = x;
  e.z = z;
}
const toward = (e, x, z, speed, dt, walls) => {
  const dx = x - e.x, dz = z - e.z, d = hyp(dx, dz) || 1, v = Math.min(speed, d / Math.max(dt, 1e-4));
  move(e, (dx / d) * v, (dz / d) * v, dt, walls);
};
// away from the pup, bent back toward home so that it stays on its own ground
function flee(e, seal, speed, dt) {
  const dx = e.x - seal.x, dz = e.z - seal.z, d = hyp(dx, dz) || 1;
  const hx = e.hx - e.x, hz = e.hz - e.z, h = hyp(hx, hz) || 1, pull = Math.max(0, (h - 9) / 9);
  let vx = dx / d + (hx / h) * pull + (-dz / d) * 0.35 * pull, vz = dz / d + (hz / h) * pull + (dx / d) * 0.35 * pull;
  const v = hyp(vx, vz) || 1;
  vx /= v;
  vz /= v;
  move(e, vx * speed, vz * speed, dt);
}

const WAYS = {
  run(e, s, d, t, dt) {
    if (e.dash > 0) { e.dash -= dt; return move(e, 13, -1.5, dt); }
    e.k = d < 11 ? e.k + dt : Math.max(0, e.k - 2 * dt);
    e.tired = e.k > 4;
    if (e.k > 7.5) e.k = 0;
    if (d < 11) flee(e, s, e.tired ? 4 : 10.5, dt);
    else toward(e, e.hx, e.hz, 5, dt);
  },
  orbit(e, s, d, t, dt) {
    const a = Math.atan2(e.z - e.hz, e.x - e.hx), b = Math.atan2(s.z - e.hz, s.x - e.hx);
    e.n ||= Math.sin(a - b) >= 0 ? 1 : -1; // it never turns round
    const g = a + e.n * 0.35;
    toward(e, e.hx + Math.cos(g) * 9, e.hz + Math.sin(g) * 9, d < 16 ? 12 : 5, dt);
  },
  blink(e, s, d, t, dt) {
    e.tired = e.n >= 3;
    if (e.tired && t > e.until) { e.n = 0; e.tired = false; }
    if (!e.tired && d < 5) {
      const a = Math.atan2(e.z - s.z, e.x - s.x);
      for (let i = 0; i < 12; i++) {
        const b = a + (i % 2 ? 1 : -1) * i * 0.4, x = e.hx + (e.x - e.hx) * 0.3 + Math.cos(b) * 9, z = e.hz + (e.z - e.hz) * 0.3 + Math.sin(b) * 9;
        if (openAt(x, z) && hyp(x - s.x, z - s.z) > 7) { Object.assign(e, { x, z, n: e.n + 1, until: t + 6, blinkAt: t }); break; }
      }
    }
    move(e, 0, 0, dt);
  },
  mirror(e, s, d, t, dt) {
    const near = hyp(s.x - e.hx, s.z - e.hz) < 15;
    if (near) toward(e, 2 * e.hx - s.x, 2 * e.hz - s.z, 22, dt, false);
    else toward(e, e.hx, e.hz + 6, 5, dt);
  },
  far(e, s, d, t, dt) {
    const r = IGLOO.radius + 2.6, a = Math.atan2(e.z - e.hz, e.x - e.hx), want = Math.atan2(s.z - e.hz, s.x - e.hx) + Math.PI;
    const near = hyp(s.x - e.hx, s.z - e.hz) < 20, gap = near ? Math.atan2(Math.sin(want - a), Math.cos(want - a)) : 0;
    const b = a + Math.sign(gap) * Math.min(Math.abs(gap), (8.5 / r) * dt);
    move(e, (e.hx + Math.cos(b) * r - e.x) / dt, (e.hz + Math.sin(b) * r - e.z) / dt, dt, false);
  },
  sleep(e, s, d, t, dt) {
    if (e.asleep && d < 9 && s.speed > 6.5) { e.asleep = false; e.until = t + 6; }
    if (!e.asleep && t < e.until) return flee(e, s, 14.5, dt);
    toward(e, e.hx, e.hz, 6, dt);
    if (!e.asleep && d > 14 && hyp(e.x - e.hx, e.z - e.hz) < 0.3) e.asleep = true;
  },
  shy(e, s, d, t, dt) {
    e.k = s.speed < 0.8 ? e.k + dt : 0;
    if (e.k > 0.8 && d < 26) toward(e, s.x, s.z, 4.5, dt);
    else if (d < 13 && s.speed >= 0.8) flee(e, s, 14, dt);
    else if (d >= 20) toward(e, e.hx, e.hz, 4, dt);
    else move(e, 0, 0, dt);
  },
  spiral(e, s, d, t, dt) {
    e.k ||= 14;
    const chased = d < 15 && e.k > 0.5;
    if (chased) e.k -= 1.1 * dt;
    e.tired = e.k <= 0.5;
    if (e.tired && !e.until) e.until = t + 6;
    if (e.tired && t > e.until) { e.k = 14; e.until = 0; }
    const a = Math.atan2(e.z - e.hz, e.x - e.hx) + 0.5;
    if (e.tired) toward(e, e.hx, e.hz, 6, dt);
    else toward(e, e.hx + Math.cos(a) * e.k, e.hz + Math.sin(a) * e.k, chased ? 13 : 4, dt);
  },
  replay(e, s, d, t, dt) {
    if (!e.n && d < 16) e.n = trail.n; // from here on it walks the pup's own steps, 2.6 s behind
    if (e.n && hyp(s.x - e.hx, s.z - e.hz) > 70) e.n = 0;
    if (!e.n) return toward(e, e.hx, e.hz, 6, dt);
    const [x, z] = step(104), wait = s.speed < 1 && d < 5;
    toward(e, wait ? e.x : x, wait ? e.z : z, 16, dt, false);
  },
  thrice(e, s, d, t, dt) {
    if (t < e.until) return flee(e, s, 15, dt);
    if (d < 9) flee(e, s, 8 - 2 * e.n, dt); // each slip costs it
    else toward(e, e.hx, e.hz, 5, dt);
  },
  lead(e, s, d, t, dt) {
    const legs = [[mouth.x, mouth.z + 4], [mouth.x, mouth.z - 3], [hall.x, hall.z + 1.4]];
    if (e.n > 2) { e.tired = true; return move(e, 0, 0, dt); }
    const [x, z] = legs[e.n];
    if (d < 11) toward(e, x, z, 13, dt, false);
    else move(e, 0, 0, dt);
    if (hyp(e.x - x, e.z - z) < 0.3) e.n += 1;
  },
};

// Moves every echo still loose. `lit(seat)`: who is home. Returns the seat of one just caught, or -1.
export function stepEchoes(t, dt, seal, lit) {
  if (!(dt > 0)) return -1;
  let caught = -1, home = 0;
  for (const e of echoes) home += lit(e.seat) ? 1 : 0;
  for (const e of echoes) {
    e.on = !lit(e.seat) && (e.way !== "lead" || home >= echoes.length - 1);
    if (!e.on) continue;
    const d = hyp(seal.x - e.x, seal.z - e.z);
    if (d > AWARE) { e.speed = 0; continue; }
    WAYS[e.way](e, seal, d, t, dt);
    if (e.speed < 0.5 && !e.asleep) face(e, seal.x - e.x, seal.z - e.z, 5 * dt); // one that waits looks at the pup
    if (hyp(seal.x - e.x, seal.z - e.z) > REACH || e.dash > 0 || t < (e.until > t && e.way === "thrice" ? e.until - 0.6 : 0)) continue;
    if (e.way === "thrice" && e.n < 2) { e.n += 1; e.until = t + 1.5; e.slipAt = t; continue; }
    caught = e.seat;
  }
  return caught;
}

// The first one crosses in front of a pup that has met none.
export function crossPath(seal) {
  const e = echoes[0];
  Object.assign(e, { x: seal.x - 11, z: seal.z - 5, dash: 1.8, heading: Math.PI / 2 });
}

export function nearestEcho(seal) {
  let best = null, bestD = Infinity;
  for (const e of echoes) {
    const d = hyp(seal.x - e.x, seal.z - e.z);
    if (e.on && d < bestD) { best = e; bestD = d; }
  }
  return best;
}

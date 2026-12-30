// THE ECHOES: eleven earlier returns of the pup, loose on the island, each with its own way of getting away and so its own way of
// being caught. Pure: stepEchoes moves them and says which one was touched; Echoes.jsx draws `echoes`; story.js keeps who is home.

import { HIDEOUT, HIDEOUT_WORLD, STATUES } from "./hideout.js";
import { MOTION, rimAt } from "./motion.js";
import { planPath } from "./path.js";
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

export const echoes = ECHOES.map((e, seat) => ({ seat, way: e.way, hx: e.home[0], hz: e.home[1], x: e.home[0], z: e.home[1], heading: Math.PI, speed: 0, k: 0, n: 0, until: 0, phase: null, calls: 0, asleep: e.way === "sleep", tired: false, on: false, greeted: false }));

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

// THE FIRST ONE COMES TO THE VISITOR (docs/design/2026-12-30-eight-films-design.md, task 18): it runs across the picture ahead
// of the pup, looks, hops and calls, then twice lets the pup come near and bolts; after that it gets away in its own way.
const RUN_S = 1, LOOK_S = 1.2, HOP_S = 0.45, NEAR = 7, WAITS = 6, BOLT = 12, BOLT_V = 16;
const BLIND = [...SOLID, { x: HIDEOUT.hill.x, z: HIDEOUT.hill.z, radius: HIDEOUT.hill.r }];
// does the lens, south of the pup, see the snow at (x, z) past every building?
export function seen(x, z, pup) {
  const ex = pup.x - x, ez = pup.z + 16 - z, l2 = ex * ex + ez * ez || 1;
  return BLIND.every((c) => {
    const k = Math.max(0, Math.min(1, ((c.x - x) * ex + (c.z - z) * ez) / l2));
    return hyp(x + ex * k - c.x, z + ez * k - c.z) > c.radius + 0.6;
  });
}
// where it stops to look, from the pup: north of it, the hideout's side first; `wide` m either side is what the screen holds.
// A building filling the view ahead leaves the open snow on the camera's side; nowhere in sight, it does not come yet.
function spot(pup, wide) {
  const ok = (x, z) => Math.abs(x) <= wide && openAt(pup.x + x, pup.z + z, 1.2) && seen(pup.x + x, pup.z + z, pup);
  for (const r of [12, 11, 13, 10.5, 13.8]) for (const a of [0.4, -0.4, 0.62, -0.62, 0.2, -0.2, 0.85, -0.85, 1.1, -1.1]) {
    const x = Math.sin(a) * r, z = -Math.cos(a) * r;
    if (ok(x, z)) return [x, z];
  }
  const k = Math.min(1, wide / 7); // closer in on a phone: at the pup's feet the lens holds less than `wide`
  for (const z of [4, 5]) for (const x of [3, -3, 3.8, -3.8]) if (ok(x * k, z)) return [x * k, z];
  return null;
}
export function greet(t, pup, wide = 12) {
  const at = spot(pup, wide);
  if (!at) return false;
  const [ox, oz] = at, tx = pup.x + ox, tz = pup.z + oz;
  // across the picture from the side whose path shows, the far side of the pup if both do
  const far = -10 * (Math.sign(ox) || 1), shows = (from) => [1, 0.75, 0.5, 0.25].filter((k) => openAt(tx + from * k, tz) && seen(tx + from * k, tz, pup)).length;
  const from = shows(-far) > shows(far) ? -far : far;
  Object.assign(echoes[0], { greeted: true, phase: "run", t0: t, ox, oz, tx, tz, from, bolts: 0, hopAt: 0, x: tx + from, z: tz, heading: from < 0 ? Math.PI / 2 : -Math.PI / 2 });
  return true;
}
function away(e, s) {
  const base = Math.atan2(e.z - s.z, e.x - s.x);
  for (const room of [2, 1, 0]) for (let i = 0; i < 18; i++) {
    const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.35, x = e.x + Math.cos(a) * BOLT, z = e.z + Math.sin(a) * BOLT;
    if (openAt(x, z, 1) && (room < 1 || seen(x, z, s)) && (room < 2 || z < s.z + 2)) return [x, z];
  }
  return [e.x, e.z];
}
function hello(e, s, d, t, dt) {
  const u = t - e.t0, to = (phase) => Object.assign(e, { phase, t0: t });
  if (e.phase === "run") {
    const k = Math.min(1, u / RUN_S);
    if (openAt(s.x + e.ox, s.z + e.oz)) [e.tx, e.tz] = [s.x + e.ox, s.z + e.oz]; // it keeps its place ahead of a moving pup
    move(e, (e.tx + e.from * (1 - k * k * (3 - 2 * k)) - e.x) / dt, (e.tz - e.z) / dt, dt, false);
    if (k >= 1) to("look");
  } else if (e.phase === "bolt") {
    toward(e, e.tx, e.tz, BOLT_V, dt, false);
    if (hyp(e.x - e.tx, e.z - e.tz) > 0.05) return;
    if (++e.bolts < 2) to("wait");
    else Object.assign(e, { phase: null, hx: e.x, hz: e.z, k: 0 });
  } else {
    move(e, 0, 0, dt);
    face(e, s.x - e.x, s.z - e.z, 9 * dt);
    if (e.phase === "look") {
      if (u < LOOK_S) return;
      e.hopAt = t;
      e.calls += 1;
      to("wait");
    } else if (u > HOP_S && (d <= NEAR || u >= WAITS)) {
      [e.tx, e.tz] = away(e, s);
      to("bolt");
    }
  }
}

// THE LIT WAY: after the first catch its echo runs home to its seat by the trail, and lanterns light behind it, one after
// another. They stay until the pup has stood in the hall.
const TRAIL = { colliders: SOLID, radius: ISLAND_RADIUS, northRim: NORTH_RIM, hideout: HIDEOUT_WORLD };
const EVERY = 5; // m between lanterns
export const way = { on: false, run: false, seat: 0, x: 0, z: 0, heading: 0, speed: 0, s: 0, long: 0, pts: [], lamps: [] };
function along(q) {
  let i = 1;
  while (i < way.pts.length - 1 && way.pts[i].s < q) i++;
  const a = way.pts[i - 1], b = way.pts[i], k = Math.max(0, Math.min(1, (q - a.s) / (b.s - a.s || 1)));
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, heading: Math.atan2(b.x - a.x, b.z - a.z) };
}
// `lit`: a visit that begins with the way already run finds every lantern burning
export function layWay(seat, from, lit = false) {
  const door = { x: mouth.x, z: mouth.z + 4 }, [sx, sz] = STATUES[seat];
  let s = 0, prev = from;
  way.pts = [from, ...planPath(TRAIL, from, door), { x: mouth.x, z: mouth.z - 3 }, { x: hall.x, z: hall.z + 1.4 }, { x: sx, z: sz }].map(({ x, z }) => {
    s += hyp(x - prev.x, z - prev.z);
    prev = { x, z };
    return { x, z, s };
  });
  way.lamps = [];
  const end = way.pts.at(-4).s; // the door: none indoors
  for (let q = 3, side = 1; q < end && way.lamps.length < 48; q += EVERY, side = -side) {
    const p = along(q), at = [side, -side, 0].map((k) => ({ x: p.x + Math.cos(p.heading) * k, z: p.z - Math.sin(p.heading) * k })).find((a) => walkable(a.x, a.z, 0.3));
    if (at) way.lamps.push({ ...at, q, lit: lit ? -9 : null });
  }
  Object.assign(way, { on: true, run: !lit, seat, x: from.x, z: from.z, s: lit ? s : 0, long: s, speed: 0 });
}
// Returns true the once the pup arrives: the lanterns have done their work.
export function stepWay(t, dt, pup) {
  if (!way.on) return false;
  if (way.run) {
    const v = hyp(pup.x - way.x, pup.z - way.z) < 14 ? 13 : 4.5; // it waits for the pup, but never stands
    way.s = Math.min(way.long, way.s + v * dt);
    Object.assign(way, along(way.s), { speed: v });
    way.run = way.s < way.long;
    for (const l of way.lamps) if (l.lit === null && (way.s >= l.q + 1 || !way.run)) l.lit = t;
  }
  if (hyp(pup.x - hall.x, pup.z - hall.z) >= hall.r) return false;
  way.on = way.run = false;
  return true;
}

// Moves every echo still loose. `lit(seat)`: who is home. `alone`: only the first is about, and with none home it is nowhere until
// it has said hello. Returns the seat of one just caught, or -1.
export function stepEchoes(t, dt, seal, lit, alone = false) {
  if (!(dt > 0)) return -1;
  let caught = -1, home = 0;
  for (const e of echoes) home += lit(e.seat) ? 1 : 0;
  for (const e of echoes) {
    e.on = !lit(e.seat) && (!alone || e.seat === 0) && (e.seat !== 0 || e.greeted || home > 0) && (e.way !== "lead" || home >= echoes.length - 1);
    if (!e.on) continue;
    const d = hyp(seal.x - e.x, seal.z - e.z);
    if (e.phase) { hello(e, seal, d, t, dt); continue; }
    if (d > AWARE) { e.speed = 0; continue; }
    WAYS[e.way](e, seal, d, t, dt);
    if (e.speed < 0.5 && !e.asleep) face(e, seal.x - e.x, seal.z - e.z, 5 * dt); // one that waits looks at the pup
    if (hyp(seal.x - e.x, seal.z - e.z) > REACH || t < (e.until > t && e.way === "thrice" ? e.until - 0.6 : 0)) continue;
    if (e.way === "thrice" && e.n < 2) { e.n += 1; e.until = t + 1.5; e.slipAt = t; continue; }
    caught = e.seat;
  }
  return caught;
}

export function nearestEcho(seal) {
  let best = null, bestD = Infinity;
  for (const e of echoes) {
    const d = hyp(seal.x - e.x, seal.z - e.z);
    if (e.on && d < bestD) { best = e; bestD = d; }
  }
  return best;
}

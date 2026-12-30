// The twelfth seat's rules (lib/world/story.js) and the Underside's torus (lib/world/below.js).
import assert from "node:assert/strict";
import { ARRIVE, BELOW_PLACES, BELOW_WORLD, HOLD, ORIGIN, PERIOD, follow, setBack, wrap } from "../lib/world/below.js";
import { MOTION, createSeal, nearestPlace, stepSeal } from "../lib/world/motion.js";
import { OPEN_AT, SEATS, complete, doorOpen, light, parse, story } from "../lib/world/story.js";

assert.deepEqual(parse("{oops"), { caught: [], below: false, letter: false });
assert.deepEqual(parse('{"caught":[2,2,99,-1,"x",0],"below":1}').caught, [2, 0]);
for (let i = 0; i < SEATS; i++) {
  assert.equal(doorOpen(), i >= OPEN_AT);
  assert.ok(light(i) && !light(i), "a seat lights once");
}
assert.ok(complete() && !light(SEATS) && story.caught.length === SEATS);

// no two places touch, on the torus rather than on the plane, and the seal comes up clear of them all
for (const a of BELOW_PLACES) {
  for (const b of BELOW_PLACES) if (a !== b) assert.ok(Math.hypot(wrap(a.x - b.x), wrap(a.z - b.z)) > a.radius + b.radius + 6, `${a.id} and ${b.id} touch`);
  assert.ok(Math.hypot(a.x - ORIGIN.x - ARRIVE.x, a.z - ORIGIN.z - ARRIVE.z) > a.radius + 4, `the seal arrives inside ${a.id}`);
}

// a seal that never turns comes back to where it began, meeting the places on the way, and nothing it can see ever jumps
for (const input of [{ x: 1, z: 0 }, { x: 0, z: -1 }, { x: 1, z: 0.6 }]) {
  const seal = createSeal(ORIGIN.x + 13, ORIGIN.z + 17);
  let went = 0;
  const met = new Set();
  for (let i = 0; i < 120 * 60; i++) {
    follow(seal.x, seal.z);
    const [x, z] = [seal.x, seal.z];
    stepSeal(seal, { input, target: null, boost: false }, 1 / 120, BELOW_WORLD);
    const step = Math.hypot(seal.x - x, seal.z - z);
    assert.ok(step < 0.6, `the seal jumped ${step} m`);
    went += step;
    const at = nearestPlace(seal, BELOW_PLACES);
    if (at) met.add(at.id);
    for (const p of BELOW_PLACES) assert.ok(Math.abs(p.x - seal.x) <= PERIOD / 2 + 1 && Math.abs(p.z - seal.z) <= PERIOD / 2 + 1, `${p.id} is not at its nearest image`);
    for (const c of BELOW_WORLD.colliders) assert.ok(Math.hypot(seal.x - c.x, seal.z - c.z) >= c.radius + MOTION.sealRadius - 0.6, `the seal is inside ${c.id}`);
  }
  assert.ok(went > PERIOD * 3, `only ${went.toFixed(0)} m: something holds the seal`);
}
assert.equal(setBack(HOLD - 1), 0);
for (const d of [HOLD + 5, -HOLD - 70]) assert.ok(Math.abs(setBack(d) % PERIOD) < 1e-9 && Math.abs(d + setBack(d)) <= PERIOD / 2);
follow(ORIGIN.x, ORIGIN.z);
console.log("story check: ok");

// every echo stands on open ground, gets away from a pup that only runs at it slowly, and is caught by the one that has understood it
{
  const { echoes, footsteps, openAt, stepEchoes } = await import("../lib/world/echoes.js");
  const { ev, start, stepEvents } = await import("../lib/world/events.js");
  const { ISLAND_RADIUS, NORTH_RIM } = await import("../lib/world/places.js");
  const world = { colliders: [], radius: ISLAND_RADIUS, northRim: NORTH_RIM, props: [], places: null, time: 0 };
  const go = (s, e) => ({ x: (e.x - s.x) / Math.hypot(e.x - s.x, e.z - s.z), z: (e.z - s.z) / Math.hypot(e.x - s.x, e.z - s.z) });
  const PLAN = {
    mirror: (s, e) => (Math.hypot(e.hx - s.x, e.hz - s.z) < 0.4 ? null : go(s, { x: e.hx, z: e.hz })),
    sleep: (s, e) => (s.speed < 5 ? go(s, e) : null),
    shy: () => null,
    orbit: (s, e) => {
      const d = Math.hypot(s.x - e.hx, s.z - e.hz) || 1, on = { x: e.hx + ((s.x - e.hx) / d) * 9, z: e.hz + ((s.z - e.hz) / d) * 9 };
      return Math.hypot(on.x - s.x, on.z - s.z) < 0.8 || (s.speed > 4 && Math.hypot(on.x - s.x, on.z - s.z) < 4) ? null : go(s, on);
    },
    replay: (s, e, t) => (t < 6 ? { x: 0.6, z: 0.8 } : go(s, e)),
  };
  // a frame of no length catches nobody and moves nobody off the map
  const far = echoes.find((e) => e.way === "far");
  assert.equal(stepEchoes(0, 0, createSeal(far.hx + 14, far.hz), () => false), -1, "a frozen clock catches an echo");
  assert.ok(echoes.every((e) => Number.isFinite(e.x + e.z)), "a frozen clock loses an echo");
  // one that waits looks at who came
  const wait = echoes.find((e) => e.way === "shy"), guest = createSeal(wait.hx + 16, wait.hz);
  for (let i = 0; i < 90; i++) stepEchoes(i / 60, 1 / 60, Object.assign(guest, { speed: 1 }), () => false);
  assert.ok(Math.cos(wait.heading - Math.PI / 2) > 0.9, "a waiting echo shows the pup its back");
  let t = 0;
  const home = new Set();
  for (const e of echoes) {
    if (e.way !== "far") assert.ok(openAt(e.hx, e.hz, 3), `${e.way}'s home (${e.hx}, ${e.hz}) is not open ground`);
    if (e.way === "far") e.x += 12;
    const s = createSeal(e.x + 7, e.z + 7);
    const t0 = t;
    let got = -1;
    for (; t - t0 < 60 && got < 0; t += 1 / 60) {
      footsteps(t, s.x, s.z);
      const input = (PLAN[e.way] ?? go)(s, e, t - t0);
      for (let i = 0; i < 2; i++) stepSeal(s, { input, target: null, boost: !["sleep", "mirror"].includes(e.way) }, 1 / 120, world);
      got = stepEchoes(t, 1 / 60, s, (n) => (e.way === "lead" ? n !== e.seat : home.has(n) || n !== e.seat));
      assert.ok(Number.isFinite(e.x + e.z) && Math.hypot(e.x, e.z) < 110, `${e.way} ran off the island`);
    }
    assert.equal(got, e.seat, `nobody can catch "${e.way}"`);
    assert.ok(t - t0 > 0.5, `"${e.way}" is caught before it has done anything (${(t - t0).toFixed(1)} s)`);
    home.add(e.seat);
  }
  // the director runs each event to its end, alone, and never while something else is going on
  const seeded = (() => { let n = 7; return () => ((n = (n * 16807) % 2147483647) / 2147483647); })();
  const s = Object.assign(createSeal(10, 40), { vx: 8, speed: 8 });
  const saw = new Set();
  for (let u = 0; u < 60 * 60; u += 1 / 30) {
    const before = ev.id;
    const r = stepEvents(u, 1 / 30, s, { busy: u % 100 < 20, letter: !saw.has("gull") }, seeded);
    if (!before && ev.id) { assert.ok(u % 100 >= 20, "an event started during a scene"); saw.add(ev.id); }
    if (r.shove) assert.ok(r.shove.every(Number.isFinite));
  }
  assert.deepEqual([...saw].sort(), ["fin", "gull", "shoal", "stampede", "star", "stutter"], "an event never came up");
  assert.ok(start("star", 0, s, seeded));
  // the orca throws a pup that never moved
  const sat = createSeal(10, 26);
  let thrown = null;
  assert.ok(start("fin", 0, sat, seeded));
  for (let u = 0; ev.id; u += 1 / 30) thrown = stepEvents(u, 1 / 30, sat, { busy: false }, seeded).shove ?? thrown;
  assert.ok(thrown && Math.hypot(...thrown) > 10, "the orca lands on a still pup and does not throw it");
  console.log("echoes and events: ok");
}

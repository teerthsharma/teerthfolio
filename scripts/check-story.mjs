// The twelfth seat's rules (lib/world/story.js) and the Underside's torus (lib/world/below.js).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ARRIVE, BELOW_PLACES, BELOW_WORLD, HOLD, ORIGIN, PERIOD, WAY_BACK, follow, sameSide, setBack, wrap } from "../lib/world/below.js";
import { MOTION, createSeal, nearestPlace, stepSeal } from "../lib/world/motion.js";
import { PLACES } from "../lib/world/places.js";
import { FINALE, OPEN_AT, SEATS, complete, doorOpen, light, parse, stepFinale, story } from "../lib/world/story.js";

assert.deepEqual(parse("{oops"), { caught: [], below: false, letter: false, finale: false });
assert.deepEqual(parse('{"caught":[2,2,99,-1,"x",0],"below":1}').caught, [2, 0]);
for (let i = 0; i < SEATS; i++) {
  assert.equal(doorOpen(), i >= OPEN_AT);
  assert.ok(light(i) && !light(i), "a seat lights once");
}
assert.ok(complete() && !light(SEATS) && story.caught.length === SEATS);

// the finale: not before the ring is whole, not while the pup is busy, held through a scene, once, and still once after a reload
story.caught.pop();
assert.equal(stepFinale(null, 0.1, true), null, "the finale plays with ten");
assert.ok(light(SEATS - 1));
assert.ok(stepFinale(null, 0.1, false) === null && !story.finale, "the finale starts during a scene");
assert.equal(stepFinale(null, 0.1, true), 0);
assert.equal(stepFinale(1, 0.1, false), 1, "the finale runs on through a scene");
let end = 0;
for (let i = 0; end !== null; i++) { assert.ok(i < FINALE * 10 + 2, "the finale never ends"); end = stepFinale(end, 0.1, true); }
assert.equal(stepFinale(null, 0.1, true), null, "the finale plays twice");
assert.equal(parse(JSON.stringify(story)).finale, true, "a reload forgets the finale was played");
story.finale = false; // reduced motion goes straight to what stays
assert.ok(stepFinale(null, 0.1, true, true) === null && story.finale);

// the red cloud takes no pup down off the island while the ring's finale is due or playing; the way up always works
const { crossTo, crossing, stepCrossing } = await import("../lib/world/crossing.js");
const { getUi, live, setUi } = await import("../lib/world/store.js");
const { HIDEOUT } = await import("../lib/world/hideout.js");
let clock = 0;
const run = (s) => { for (let i = 0; i < s * 10; i++) stepCrossing((clock += 0.1), 0.1); };
const sitOn = (at) => { Object.assign(live.seal, { x: at.x + 3, z: at.z, speed: 0 }); run(0.5); Object.assign(live.seal, { x: at.x, z: at.z }); run(4); };
setUi({ started: true });
live.belowReady = true;
story.finale = false;
sitOn(HIDEOUT.hall);
assert.ok(!crossing() && !getUi().below, "the cloud takes the pup down while the finale is due");
Object.assign(live, { finale: 2 });
story.finale = true;
sitOn(HIDEOUT.hall);
assert.ok(!crossing() && !getUi().below, "the cloud takes the pup down while the finale plays");
live.finale = null;
sitOn(HIDEOUT.hall);
assert.ok(getUi().below, "the cloud no longer works after the finale");
run(2);
story.finale = false; // due, and the pup below: the finale cannot play there, so the way up must work
follow(ORIGIN.x, ORIGIN.z);
sitOn(WAY_BACK);
assert.ok(!getUi().below, "a due finale holds the pup below");
run(2);
story.finale = true;

// a click made as the iris closes belongs to the side being left: the pup does not swim to it on the other side
crossTo(true, null, clock);
Object.assign(live, { target: { x: 30, z: 60 }, travelTo: "rimuru" });
run(2);
assert.ok(getUi().below && live.target === null && live.travelTo === null, "a click made as the iris closed survives the crossing");
crossTo(false, null, clock);
run(3);
assert.ok(!getUi().below && !crossing());

// a tap on the ground, above or below, ends a trip picked from the list (lib/world/travel.js): a left-over one blocks the way up
const { walkTo } = await import("../lib/world/travel.js");
Object.assign(live, { travelTo: "rimuru", pendingOpen: "rimuru" });
walkTo?.(live, { x: 3, y: 9, z: 4 });
assert.deepEqual([live.target, live.travelTo, live.pendingOpen], [{ x: 3, z: 4 }, null, null], "a tap on the ground keeps a list trip");
for (const file of ["components/world/Below.jsx", "components/world/land/Terrain.jsx"]) assert.match(readFileSync(file, "utf8"), /walkTo\(live, /, `${file} walks without ending the trip`);
live.target = null;

// a capture's shortcut (?echoes=n) is never written over the visitor's own progress
const kept = Object.getOwnPropertyDescriptor(globalThis, "localStorage"), stored = [];
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: () => '{"caught":[1]}', setItem: (k, v) => stored.push(v) } });
globalThis.window = { location: { search: "?echoes=11" } };
const quick = await import("../lib/world/story.js?shortcut");
quick.mark({ below: true });
assert.deepEqual([quick.story.caught.length, quick.story.below, stored.length], [11, true, 0], "the ?echoes shortcut is saved over real progress");
delete globalThis.window;
Object.defineProperty(globalThis, "localStorage", kept);

// a visit that starts below (/projects/u-*) has reached the Underside: after the way up the cloud stays open
setUi({ below: true });
story.below = false;
crossTo(false, null, clock);
run(3);
assert.ok(story.below, "a direct visit below leaves the cloud shut on the island");

// a list pick made mid loop ride crosses over: the ride does not come with it
Object.assign(live.seal, { ride: 1, rideY: 6, ridePitch: 3, fnFlight: true });
crossTo(true, null, clock);
run(3);
assert.deepEqual([live.seal.ride, live.seal.rideY, live.seal.ridePitch, live.seal.fnFlight], [0, 0, 0, false], "a ride survives the crossing");
crossTo(false, null, clock);
run(3);

// the Underside ships with the world: a script that fails to arrive later cannot take the page down (Below.jsx)
assert.match(readFileSync("components/world/Below.jsx", "utf8"), /^import Underside from "\.\/below\/Underside";$/m, "the Underside is a second download again");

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

// the camera keeps no dock from the other side of the ice: an island dock is forgotten below, the breathing hole's up above
const pupUp = createSeal(44.5, 59.2), pupDown = createSeal(ORIGIN.x, ORIGIN.z + 17);
for (const p of PLACES) assert.ok(sameSide(p.look, pupUp) && !sameSide(p.look, pupDown), `${p.id} is on the wrong side`);
for (const p of BELOW_PLACES) assert.ok(sameSide(p.look, pupDown) && !sameSide(p.look, pupUp), `${p.id} is on the wrong side`);
assert.match(readFileSync("components/world/CameraRig.jsx", "utf8"), /!sameSide\(lookRef\.current, seal\)\) \{ lookRef\.current = null; lookK\.current = 0;/);
console.log("story check: ok");

// the island talks (lib/world/banter.js): who is heard, when, for how long, and where the bubble may stand
{
  const { EARSHOT, GAP, PUP_LINES, WAIT, createBanter, drop, gossipAt, hushed, layBubble, spotsFor, stepBanter, upFor, voiceOf } = await import("../lib/world/banter.js");
  assert.deepEqual([WAIT, GAP, EARSHOT], [3, 25, 14]);
  assert.equal(upFor("Hi."), 1.4);
  assert.equal(upFor("x".repeat(50)), 3);
  const spot = { id: "here", at: { x: 0, z: 0 }, reach: 10, lines: [["one", "two", "three"], ["four"]] };
  const pup = { x: 3, z: 0 }, away = { x: 40, z: 0 };
  let b = createBanter(), t = 0;
  const step = (busy = false, where = pup, laid = true, ready = true, at = spot) => stepBanter(b, (t += 0.1), where, [at], busy, laid, () => ready);
  const listen = (seconds, busy, where, laid, ready, at) => {
    const said = [];
    for (let i = 0; i < seconds * 10; i++) {
      const k = step(busy, where, laid, ready, at), text = k?.lines[k.i];
      if (text && said.at(-1)?.text !== text) said.push({ text, from: t, to: t, who: voiceOf(k) });
      else if (text) said.at(-1).to = t;
    }
    return said;
  };
  const words = (...a) => listen(...a).map((l) => l.text);
  assert.deepEqual(listen(WAIT - 0.2), [], "a place talks before the pup has been near it for 3 s");
  assert.deepEqual(listen(5, true), [], "a place talks during a film, a panel, a crossing or a chase");
  assert.deepEqual(listen(WAIT - 0.2), [], "time spent busy counts as time near");
  const first = listen(8);
  assert.deepEqual(first.map((l) => [l.text, l.who]), [["one", "a"], ["two", "b"], ["three", "a"]], "three lines are A, B, A");
  for (const l of first) assert.ok(Math.abs(l.to - l.from - 1.4) < 0.25, `"${l.text}" was up ${(l.to - l.from).toFixed(1)} s`);
  const again = listen(GAP + 3);
  assert.deepEqual(again.map((l) => l.text), ["four"], "a place with something unsaid does not say it after the gap");
  assert.ok(again[0].from - first.at(-1).to >= GAP - 0.2, "the next exchange comes before 25 s");
  assert.deepEqual(words(GAP * 3), [], "a place that has said everything goes on to a pup that never left");
  listen(1, false, away);
  assert.equal(words(WAIT + 2)[0], "one", "the exchanges do not come round again to a pup that went and came back");

  const once = { id: "once", at: { x: 0, z: 0 }, reach: 10, lines: [["five"]] };
  [b, t] = [createBanter(), 0];
  assert.deepEqual(words(GAP * 3, false, pup, true, true, once), ["five"], "a single exchange loops beside a pup that sits");
  [b, t] = [createBanter(), 0];
  listen(WAIT + 2, false, pup, true, true, once);
  listen(1, false, away, true, true, once);
  assert.deepEqual(words(GAP - 5, false, pup, true, true, once), [], "leaving and coming back beats the 25 s gap");
  assert.deepEqual(words(8, false, pup, true, true, once), ["five"], "a place is silent for good");

  // the clock of a line starts when its bubble is on screen
  [b, t] = [createBanter(), 0];
  listen(WAIT + 0.1, false, pup, false);
  listen(0.6, false, pup, false);
  const laid = t;
  while (step()?.i === 0) assert.ok(t - laid < 3, "a line laid late never ends");
  assert.ok(t - laid >= 1.4, `a line laid 0.6 s late is up only ${(t - laid).toFixed(1)} s`);
  // no room for 2 s: dropped, and not counted as said
  [b, t] = [createBanter(), 0];
  listen(WAIT + 1, false, pup, false);
  assert.ok(b.talk && !b.talk.heard);
  assert.equal(listen(1.5, false, pup, false).at(-1)?.text, "one");
  assert.equal(b.talk, null, "a line with no room is waited on for ever");
  assert.equal(words(WAIT + 2)[0], "one", "a line nobody saw counts as said");
  drop(b, t);
  assert.equal(b.talk, null);
  assert.deepEqual(words(GAP - 1), [], "a dropped exchange that was seen comes straight back");
  assert.equal(words(5)[0], "one", "a dropped exchange counts as said");
  // a place whose speakers are out of the picture waits for them
  [b, t] = [createBanter(), 0];
  assert.deepEqual(words(WAIT + 5, false, pup, true, false), [], "a speaker out of the picture talks");
  assert.equal(words(0.5)[0], "one", "a place that waited for its speakers starts its wait again");

  [b, t] = [createBanter(), 0];
  listen(WAIT + 0.5);
  assert.equal(step(true), null, "a film does not shut a bubble");
  [b, t] = [createBanter(), 0];
  listen(WAIT + 0.5);
  assert.ok(b.talk && step(false, { x: 60, z: 0 }) === null, "a bubble follows a pup that has gone");
  assert.deepEqual(listen(9, false, away), [], "a far place talks");

  const calm = { started: true, ready: true, cutscene: null, beat: null, open: null, list: false, settings: false, crossing: false };
  const still = { film: null, arrival: { id: null }, travelTo: null, pendingOpen: null, finale: null };
  assert.equal(hushed(calm, still, false), false, "the island is hushed with nothing going on");
  const HUSH = {
    film: [{}, { film: {} }], cutscene: [{ cutscene: "x" }], "open panel": [{ open: "home" }], list: [{ list: true }], settings: [{ settings: true }],
    crossing: [{ crossing: true }], beat: [{ beat: "x" }], "a place about to open": [{}, { pendingOpen: "x" }], arrival: [{}, { arrival: { id: "x" } }], travel: [{}, { travelTo: "x" }], finale: [{}, { finale: 0 }],
  };
  for (const [name, [ui, now]] of Object.entries(HUSH)) assert.equal(hushed({ ...calm, ...ui }, { ...still, ...now }, false), true, `the island talks over: ${name}`);
  assert.equal(hushed(calm, still, true), true, "the island talks over: a chase");

  assert.equal(voiceOf({ lines: ["Oh? You're approaching me?", "I can't get the fish without coming closer."], i: 1 }), "pup");
  const written = JSON.parse(readFileSync("data/banter.json", "utf8"));
  for (const line of PUP_LINES) assert.ok(Object.values(written.lines).flat().some((x) => x.at(-1) === line), `"${line}" ends no exchange`);

  const island = spotsFor({ below: false, caught: [], speed: 0 }), under = spotsFor({ below: true, caught: [], speed: 0 });
  assert.ok(island.some((s) => s.id === "home") && island.some((s) => s.id === "spawn-seal") && !island.some((s) => s.id.startsWith("u-")));
  assert.ok(under.length === 8 && under.every((s) => s.id.startsWith("u-")), "the Underside's places are silent");

  // every island pair stands on dry, clear ground outside its place, off the road, the signposts and the loose things
  const { walkable } = await import("../lib/world/echoes.js");
  const { waterGap } = await import("../lib/world/river.js");
  const { SIGNPOSTS, onHighway } = await import("../lib/world/land.js");
  const { buildGroups } = await import("../components/world/life/props-seed.js");
  const { buildToys, solidProps } = await import("../components/world/life/toys-seed.js");
  const things = [...SIGNPOSTS.map((p) => ({ ...p, radius: 0.4 })), ...Object.values(buildGroups()).flat(), ...solidProps(buildToys())];
  for (const s of island) {
    const pair = [0, 1].map((side) => gossipAt(s.at, side));
    assert.ok(Math.hypot(pair[0].x - pair[1].x, pair[0].z - pair[1].z) > 0.9, `${s.id}: its two stand in each other`);
    for (const { x, z } of pair) {
      const where = `${s.id} (${x.toFixed(1)}, ${z.toFixed(1)})`, off = Math.hypot(x - s.at.x, z - s.at.z);
      assert.ok(off > s.at.radius && off <= EARSHOT, `${where}: inside its place, or out of its earshot`);
      assert.ok(waterGap(x, z) > 0.6 && !onHighway(x, z), `${where}: in the water or on the road`);
      assert.ok(walkable(x, z, 0.4), `${where}: inside a wall`);
      for (const p of things) assert.ok(Math.hypot(x - p.x, z - p.z) > p.radius + 0.4, `${where}: in a ${p.kind ?? "post"} at (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
    }
  }
  const statues = (caught, speed) => spotsFor({ below: false, caught, speed }).filter((s) => s.statue !== undefined);
  assert.equal(statues([0, 1], 0).length, 0, "a statue mutters before the third catch");
  assert.equal(statues([0, 1, 2], 4).length, 0, "a statue mutters to a pup running past");
  assert.deepEqual(statues([0, 4, 7], 0).map((s) => s.statue), [0, 4, 7]);
  assert.equal(statues([0, 4, 7], 0)[1].lines[0].length, 1, "a statue says more than one line");
  assert.ok(statues([0, 4, 7], 0).every((s) => s.wait === undefined), "a statue talks sooner than the rest");

  const over = (a, r) => a.left < r.right && a.left + 200 > r.left && a.top < r.bottom && a.top + 40 > r.top;
  const free = layBubble(640, 360, 200, 40, 1280, 720, []);
  assert.ok(free.left === 540 && free.top + 40 < 360 && free.tail === 100);
  const pupBox = { left: 600, right: 680, top: 300, bottom: 420 };
  const aside = layBubble(640, 360, 200, 40, 1280, 720, [pupBox]);
  assert.ok(aside && !over(aside, pupBox), "a bubble lies on the pup");
  const bar = { left: 0, right: 1280, top: 0, bottom: 80 };
  assert.equal(layBubble(640, 100, 200, 40, 1280, 720, [bar]), null, "a bubble stands under the top bar");
  assert.ok(layBubble(5, 360, 200, 40, 390, 844, []).left >= 8, "a bubble leaves a phone's screen");

  const film = (await import("../lib/film/p-aether-lang.js")).default.bubbles;
  assert.deepEqual(film.slice(0, 2).map((x) => x.text), written.lines["p-aether-lang"][0], "the film does not ask who is the strongest");
  film.forEach((x, i) => assert.ok(x.t[1] - x.t[0] >= 0.049 * x.text.length && x.t[0] >= (film[i - 1]?.t[1] ?? 0.25), `"${x.text}" is hurried, or over the line before it`));
  console.log("banter: ok");
}

// every echo stands on open ground, gets away from a pup that only runs at it slowly, and is caught by the one that has understood it
{
  const { crossPath, echoes, footsteps, openAt, stepEchoes } = await import("../lib/world/echoes.js");
  const { PROWL, ev, resetEvents, rewinding, start, stepEvents } = await import("../lib/world/events.js");
  const { ISLAND_RADIUS, LETTER, NORTH_RIM, SPAWN, dockPoint } = await import("../lib/world/places.js");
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
  const fresh = echoes.map((e) => ({ ...e }));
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
  // under a panel, a film or a crossing a running event holds its phase: the pup is not thrown, and it resumes where it was
  assert.ok(start("fin", 0, sat, seeded));
  let at = 0;
  const step30 = (seconds, paused) => { for (let i = 0; i < seconds * 30; i++) if (stepEvents((at += 1 / 30), 1 / 30, sat, { busy: paused, paused }, seeded).shove) return true; return false; };
  step30(2, false);
  assert.ok(!step30(20, true) && ev.id === "fin" && Math.abs(at - ev.at - 2) < 0.1, "an event runs on under a panel");
  assert.ok(step30(10, false), "a held event never comes back");
  while (ev.id) step30(1, false);
  // a fin cut off mid-surfacing (the pup went below) leaves the next orca as sharp as the first
  assert.ok(start("fin", at, sat, seeded));
  step30(PROWL + 0.3, false);
  ev.id = null;
  Object.assign(sat, { x: 30, z: 40 });
  assert.ok(start("fin", at, sat, seeded) && step30(10, false), "the orca misses a still pup after an aborted fin");
  console.log("echoes and events: ok");

  // THE WANDERER: when things happen to a visitor who only walks about. PACE_SEEDS=200 prints the whole report.
  const { pathFollower } = await import("../lib/world/path.js");
  const { PHYSICS_COLLIDERS } = await import("../lib/world/wild.js");
  const { PEAK_WORLD } = await import("../lib/world/peak.js");
  const { HIDEOUT_WORLD } = await import("../lib/world/hideout.js");
  const { FOUNTAIN_TRAVEL, GEYSER } = await import("../lib/world/land.js");
  const { WHIRLPOOL, waterGap } = await import("../lib/world/river.js");
  const colliders = [...PLACES.map(({ x, z, radius }) => ({ x, z, radius })), ...PHYSICS_COLLIDERS];
  const island = { colliders, radius: ISLAND_RADIUS, northRim: NORTH_RIM, props: [], whirlpool: WHIRLPOOL, geyser: GEYSER, fountain: FOUNTAIN_TRAVEL, fountainSeen: false, peak: PEAK_WORLD, hideout: HIDEOUT_WORLD, places: PLACES, time: 0 };
  const follow = pathFollower(island);
  const mulberry = (a) => () => {
    let t = (a = (a + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // one visit of 15 minutes, in the order Controller.jsx and Hunt.jsx run a frame; every time is seconds since the first step
  function wander(seed) {
    echoes.forEach((e, i) => Object.assign(e, fresh[i]));
    resetEvents();
    LETTER.down = false;
    const rand = mulberry(seed), luck = mulberry(seed + 1e6);
    const s = createSeal(SPAWN.x, SPAWN.z, SPAWN.heading);
    const got = new Set(), kinds = new Set(), bored = new Set();
    const r = { echo: Infinity, event: Infinity, first: Infinity, third: Infinity, gap: 0, kinds: 0 };
    let goal = null, target = null, trip = 0, rest = null, chase = null, letter = false, reading = 0;
    let played = 0, hello = false, dry = 0, last = null;
    const travel = (u) => {
      const others = PLACES.filter((p) => p !== goal);
      goal = others[Math.floor(rand() * others.length)];
      target = dockPoint(goal);
      trip = u;
      rest = null;
    };
    travel(0);
    for (let i = 1; i <= 900 * 30; i++) {
      const u = i / 30, t = seed * 1e4 + u, dt = 1 / 30;
      const busy = u < reading || Boolean(rest && u >= rest.from && u < rest.to);
      const near = (e, m) => e.on && Math.hypot(e.x - s.x, e.z - s.z) <= m;
      if (chase && (got.has(chase.e.seat) || u > chase.until)) {
        bored.add(chase.e);
        chase = null;
        target = dockPoint(goal);
        trip = u;
      }
      for (const e of bored) if (!near(e, 14)) bored.delete(e);
      if (!chase && !busy) {
        const e = echoes.find((o) => !bored.has(o) && near(o, 14) && o.z - s.z < 5); // ahead of a camera that looks north
        if (e) {
          chase = { e, until: u + 12 };
          if (rest) travel(u);
        }
      }
      if (!chase && rest && u >= rest.until) travel(u);
      let input = null, to = null;
      if (chase) {
        const d = Math.hypot(chase.e.x - s.x, chase.e.z - s.z) || 1;
        input = { x: (chase.e.x - s.x) / d, z: (chase.e.z - s.z) / d };
      } else if (!rest && !busy) {
        to = follow(s, target, u);
        if (nearestPlace(s, [goal])) {
          const stay = 6 + rand() * 9, from = u + 1 + rand() * 2;
          rest = { until: u + stay, from, to: from + rand() * (u + stay - from) };
          to = null;
        } else if (!to || u - trip > 60) travel(u);
      }
      island.time = u;
      for (let k = 0; k < 4; k++) stepSeal(s, { input: busy ? null : input, target: busy ? null : to, boost: Boolean(chase) }, 1 / 120, island);

      if (!rewinding(t)) footsteps(t, s.x, s.z);
      if (!busy) {
        played += dt;
        if (!hello && played > 9) {
          hello = true;
          if (!got.size && !s.ride && !s.water) crossPath(s);
        }
        const seat = stepEchoes(t, dt, s, (n) => got.has(n));
        if (seat >= 0) {
          got.add(seat);
          if (got.size === 1) r.first = u;
          if (got.size === OPEN_AT) r.third = u;
        }
      }
      const before = ev.id;
      const halted = busy || s.ride || s.flight > 0 || s.water > 0;
      const did = stepEvents(t, dt, s, { busy: halted, paused: u < reading, letter: !letter && !LETTER.down, reduced: false }, luck);
      if (before && ev.id) assert.equal(ev.id, before, `seed ${seed}: two events at once`);
      if (!before && ev.id) {
        assert.ok(!halted, `seed ${seed}: "${ev.id}" started while the visitor was busy`);
        assert.notEqual(ev.id, last, `seed ${seed}: "${ev.id}" twice running`);
        last = ev.id;
        kinds.add(ev.id);
        r.event = Math.min(r.event, u);
      }
      if (did.boost) {
        const v = Math.hypot(s.vx, s.vz), [x, z] = v > 0.5 ? [s.vx / v, s.vz / v] : [Math.sin(s.heading), Math.cos(s.heading)], fast = Math.min(MOTION.maxSpeed * 1.9, v + did.boost);
        [s.vx, s.vz] = [x * fast, z * fast];
      }
      if (did.shove) [s.vx, s.vz] = did.shove;
      if (did.rewind) {
        [s.x, s.z] = did.rewind;
        s.vx = s.vz = s.speed = 0;
      }
      if (did.letter) Object.assign(LETTER, { x: ev.x, z: ev.z, down: true });
      if (LETTER.down && !letter && !busy && Math.hypot(s.x - LETTER.x, s.z - LETTER.z) < 1.8) {
        letter = true;
        reading = u + 20; // the letter's film and panel
      }

      const company = echoes.some((e) => near(e, 14));
      if (company) r.echo = Math.min(r.echo, u);
      if (company || ev.id) dry = 0;
      else if (s.speed > 1) r.gap = Math.max(r.gap, (dry += dt));
    }
    r.kinds = kinds.size;
    return r;
  }

  // the visits are shared out over threads, each of which runs this file again and answers for its own seeds
  const { Worker, isMainThread, parentPort, workerData } = await import("node:worker_threads");
  if (!isMainThread) parentPort.postMessage(workerData.map(wander));
  else {
    // openAt names only places the pup can be: not past the north shore, not in the hideout's hill
    assert.ok(!openAt(0, -83.5) && !openAt(38, 54), "openAt counts a place the pup cannot be");
    // the gull's letter lands where the pup can swim to it: drops from a sample of standing pups, swum with the real walls
    const drop = mulberry(9);
    let stood = 0, drops = 0, stranded = 0;
    while (stood < 600) {
      const x = (drop() - 0.5) * 232, z = (drop() - 0.5) * 232, s = createSeal(x, z);
      stepSeal(s, { input: null, target: null, boost: false }, 1 / 120, island);
      if (Math.hypot(s.x - x, s.z - z) > 0.01 || waterGap(x, z) < 0) continue; // nothing starts while the pup is in the river
      stood++;
      if (!start("gull", 0, s, drop)) continue;
      drops++;
      const near = () => Math.hypot(s.x - ev.x, s.z - ev.z) < 1.8;
      for (let i = 0; i < 600 && !near(); i++) stepSeal(s, { input: null, target: { x: ev.x, z: ev.z }, boost: false }, 1 / 60, island);
      if (!near()) stranded++;
    }
    assert.equal(stranded, 0, `${stranded} of ${drops} letters land where the pup cannot swim to them`);
    assert.ok(drops > stood * 0.8, `the gull finds room for only ${drops} of ${stood} drops`);

    const seeds = Number(process.env.PACE_SEEDS) || 32;
    const threads = Math.min(8, (await import("node:os")).availableParallelism());
    const share = (k) => Array.from({ length: seeds }, (_, i) => i + 1).filter((n) => n % threads === k);
    const answer = (k) => new Promise((done, failed) => new Worker(new URL(import.meta.url), { workerData: share(k), stdout: true, stderr: true }).once("message", done).once("error", failed));
    const runs = (await Promise.all(Array.from({ length: threads }, (_, k) => answer(k)))).flat();
    // [what, value per run, does a run pass, share of runs that must]
    const BARS = [
      ["first echo within 14 m, s", "echo", (v) => v <= 25, 0.9],
      ["first event, s", "event", (v) => v <= 60, 0.95],
      ["first catch, s", "first", (v) => v <= 180, 0.6],
      ["third catch, s", "third", (v) => v <= 600, 0.6],
      ["longest walk with nothing, s", "gap", (v) => v < 120, 0.9],
      ["event kinds in 15 min", "kinds", (v) => v >= 5, 0.8],
    ];
    const table = BARS.map(([name, key, ok, need]) => {
      const all = runs.map((r) => r[key]).sort((a, b) => a - b);
      const at = (q) => { const v = all[Math.round(q * (all.length - 1))]; return Number.isFinite(v) ? Math.round(v) : "never"; };
      const share = all.filter(ok).length / all.length;
      return { name, median: at(0.5), p10: at(0.1), p90: at(0.9), pass: share, need };
    });
    if (process.env.PACE_SEEDS) console.table(table);
    for (const b of table) assert.ok(b.pass >= b.need, `${b.name}: only ${(b.pass * 100).toFixed(0)}% of ${seeds} visitors, the bar is ${b.need * 100}%`);
    console.log(`pacing: ok (${seeds} visitors)`);
  }
}

// The twelfth seat's rules (lib/world/story.js) and the Underside's torus (lib/world/below.js).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ARRIVE, BELOW_PLACES, BELOW_WORLD, HOLD, ORIGIN, PERIOD, WAY_BACK, follow, sameSide, setBack, wrap } from "../lib/world/below.js";
import { MOTION, createSeal, nearestPlace, stepSeal } from "../lib/world/motion.js";
import { PLACES } from "../lib/world/places.js";
import { FINALE, SEATS, complete, light, parse, stepFinale, story } from "../lib/world/story.js";

assert.deepEqual(parse("{oops"), { caught: [], below: false, up: false, letter: false, finale: false, hall: false, maze: 0 });
assert.deepEqual(parse('{"caught":[2,2,99,-1,"x",0],"below":1}').caught, [2, 0]);
for (let i = 0; i < SEATS; i++) {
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

// THE STATUE ASKS (lib/world/crossing.js): the head statue asks the pup in front of it, on any story, and only Yes takes it down
const { answerSoul, crossTo, crossing, spell, stepCrossing } = await import("../lib/world/crossing.js");
const { getUi, live, setUi } = await import("../lib/world/store.js");
const { HIDEOUT, STATUES } = await import("../lib/world/hideout.js");
let clock = 0;
const run = (s) => { for (let i = 0; i < s * 10; i++) stepCrossing((clock += 0.1), 0.1); };
const sitOn = (at) => { Object.assign(live.seal, { x: at.x + 3, z: at.z, speed: 0 }); run(0.5); Object.assign(live.seal, { x: at.x, z: at.z }); run(4); };
const put = (x, z, speed = 0) => { Object.assign(live.seal, { x, z, speed }); run(0.2); return getUi().ask; };
const [head] = STATUES, { x: hx, z: hz } = HIDEOUT.hall;
const out = () => put(hx, hz + 8), cloud = () => put(hx, hz);
const kept0 = { caught: story.caught, finale: story.finale };
Object.assign(story, { caught: [], finale: false }); // a fresh visitor: nothing caught, nothing found
setUi({ started: true, engineFail: { crossing: true, "crossing-up": true } }); // the films have their own block below
live.belowReady = true;
assert.equal(put(head[0], head[1] + 4.8), null, "asked from beyond 4.6 m of the statue");
assert.equal(put(head[0], head[1] + 4.5, 9), "ask", "a sliding pup is not asked");
out();
sitOn(HIDEOUT.hall);
assert.ok(getUi().ask === "ask" && !crossing() && !getUi().below, "sitting on the cloud takes the pup down unasked");
answerSoul(false, clock);
assert.equal(getUi().ask, "no");
run(1.5);
assert.equal(getUi().ask, "no", "the statue's answer is cut short");
run(1);
assert.equal(getUi().ask, null, "the statue's answer stays up");
run(5);
assert.equal(getUi().ask, null, "told No, it asks again with the pup still there");
put(hx, hz + 6.5);
assert.equal(cloud(), null, "told No, it asks again without the pup leaving the hall");
out();
assert.equal(cloud(), "ask", "it does not ask again after the pup left and came back");
assert.equal(put(hx, hz + 2), null, "walking away leaves the question up");
assert.equal(cloud(), "ask", "walked away without an answer, it is not asked again");
for (const [on, off] of [[{ open: "home" }, { open: null }], [{ list: true }, { list: false }], [{ started: false }, { started: true }]]) {
  setUi(on); assert.equal(cloud(), null, `asked over ${JSON.stringify(on)}`);
  setUi(off); assert.equal(cloud(), "ask");
}
for (const [on, off] of [[() => (live.arrival.id = "home"), () => (live.arrival.id = null)], [() => (live.filmUp = true), () => (live.filmUp = false)], [() => (live.travelTo = "rimuru"), () => (live.travelTo = null)], [() => (live.finale = 2), () => (live.finale = null)]]) {
  on(); assert.equal(cloud(), null, "asked over a film, a trip or the finale");
  off(); assert.equal(cloud(), "ask");
}
Object.assign(story, { caught: Array.from({ length: SEATS }, (_, i) => i), finale: false });
assert.equal(cloud(), null, "asked while the finale is due");
story.finale = true;
assert.equal(cloud(), "ask");
story.caught = [];
answerSoul(true, clock);
assert.equal(getUi().ask, null);
run(2);
assert.ok(getUi().below && !crossing(), "Yes does not take the pup down");
follow(ORIGIN.x, ORIGIN.z);
sitOn(WAY_BACK);
assert.ok(!getUi().below, "the way up no longer works");
run(3);
assert.equal(getUi().ask, null, "asked as it comes up");
put(hx, hz + 3);
assert.equal(cloud(), "ask", "it is not asked after stepping away and back");
// SEAL typed at the hideout goes down with nothing caught and nothing asked; anywhere else it is four letters
const type = (word) => [...word].forEach((k) => spell(k, clock));
put(hx, hz + 60);
type("seal");
assert.ok(!crossing(), "SEAL works far from the hideout");
put(hx, hz + 12);
type("sel"); type("sea"); live.arrival.id = "home"; type("l"); live.arrival.id = null;
assert.ok(!crossing(), "a wrong word, or a word ended over a film, takes the pup down");
setUi({ open: "p-epsilon-hollow" }); // its E opened the panel on the way
type("wsSEAL");
assert.ok(crossing() && getUi().open === null, "SEAL does not take the pup down");
run(3);
assert.ok(getUi().below && !crossing());
type("seal");
assert.ok(!crossing(), "SEAL typed below does something");
crossTo(false, null, clock);
run(3);
assert.ok(!getUi().below && !crossing());
// S and E of a typed SEAL answer the question, and its A and L come as the film begins: they do not skip it
{
  const { freshInput } = await import("../lib/world/travel.js");
  const film = (id) => ({ id, start: 10, keys: new Set(), skip: false });
  const a = film("crossing");
  assert.ok(!freshInput(a, new Set(["KeyA"]), 10.4) && !freshInput(a, new Set(["KeyA"]), 11.5), "the rest of SEAL skips the film");
  assert.ok(!freshInput(a, new Set(), 11.6) && freshInput(a, new Set(["KeyA"]), 11.8), "a key pressed later no longer skips it");
  assert.ok(freshInput(film("crossing-up"), new Set(["KeyA"]), 10.4), "other films lost their skip");
  assert.ok(freshInput({ ...film("crossing"), skip: true }, new Set(), 10.1), "Skip waits");
}
// a tap on the head statue opens the field (ui.word, components/world/ui/Soul.jsx): the question makes way for it
out();
assert.equal(cloud(), "ask");
setUi({ word: true, ask: null }); run(1);
assert.ok(getUi().word && getUi().ask === null, "the question lies under the password");
live.filmUp = true; run(1); assert.ok(getUi().word, "a film's card shuts the field"); live.filmUp = false;
assert.equal(put(hx, hz + 9), null);
assert.equal(getUi().word, false, "the password stays up behind a pup that left");
cloud(); setUi({ word: true, ask: null });
spell("s", clock); spell("seal", clock); // a field hands over all it holds, not a letter
assert.ok(crossing() && !getUi().word, "SEAL in the field does not take the pup down");
run(3); crossTo(false, null, clock); run(3);
crossTo(true, BELOW_PLACES[0], clock); // a pick from the Projects list: no question
run(3);
assert.ok(getUi().below && getUi().ask === null && sameSide(BELOW_PLACES[0], live.seal));
crossTo(false, null, clock);
run(3);
assert.ok(!getUi().below && !crossing());
Object.assign(story, kept0);
out();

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

// the domain is as large as the island, its ground is one map, and lava never lies under a place, a causeway, the arrival or a prop
{
  const { ISLAND_RADIUS } = await import("../lib/world/places.js");
  const { HOMES, ROADS, MAP, groundOf, inLava } = await import("../lib/world/hell.js");
  assert.equal(PERIOD, 2 * ISLAND_RADIUS, "the domain is not as wide as the island");
  assert.ok(!inLava(ORIGIN.x + ARRIVE.x, ORIGIN.z + ARRIVE.z), "the seal arrives in lava");
  for (const [x, z, r] of HOMES) for (let a = 0; a < 6.3; a += 0.2) assert.ok(!groundOf(x + Math.cos(a) * (r + 2), z + Math.sin(a) * (r + 2)).lava, `lava at the foot of the place at ${x}, ${z}`);
  for (const [x, z] of ROADS) for (let t = 0; t <= 1; t += 0.01) assert.ok(!groundOf(x * t, z * t).lava, `lava over the causeway to ${x}, ${z}`);
  for (const [x, z] of [[3, -40], [-90, 77], [115, 115]]) assert.deepEqual(groundOf(x, z), groundOf(x + PERIOD, z - PERIOD), "the ground does not close");
  let wet = 0;
  for (let i = 0; i < MAP.length; i += 4) wet += MAP[i] ? 4 / MAP.length : 0;
  assert.ok(wet > 0.2 && wet < 0.45, `${(wet * 100).toFixed(0)} % of the domain is lava`);
}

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
  for (let i = 0; i < 120 * 80; i++) {
    follow(seal.x, seal.z);
    const [x, z] = [seal.x, seal.z];
    stepSeal(seal, { input, target: null, boost: false }, 1 / 120, { ...BELOW_WORLD, maze: null }); // the maze is a wall: checked further down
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
// THE CROSSING FILMS, with the player stood in for: whatever happens to the film, the pup crosses once, under cover, and ends where ui.below says
{
  const { FILMS } = await import("../lib/film/films.js");
  const { arrivalLength } = await import("../lib/world/cutscene/timeline.js");
  const { arrivalClock } = await import("../components/world/replay.js");
  const { isBelow } = await import("../lib/world/below.js");
  for (const id of ["crossing", "crossing-up"]) assert.ok(FILMS[id].world > 0.25 && FILMS[id].world < FILMS[id].home, `${id} names no second at which it covers both worlds`);
  const cross = (name, down, { skipAt, failAt, readyAt = 0, hiddenAt, still, stall } = {}) => {
    const id = down ? "crossing" : "crossing-up", { home, dur } = FILMS[id], from = down ? HIDEOUT.hall : WAY_BACK, a = live.arrival;
    Object.assign(story, { below: !down, up: false });
    setUi({ below: !down, crossing: null, cutscene: null, engineFail: {} });
    Object.assign(live, { film: null, engineCover: false, belowReady: false });
    Object.assign(live.seal, { x: from.x, z: from.z, speed: 0 });
    Object.assign(a, { id: null, len: null });
    arrivalClock.t = clock;
    crossTo(down, null, clock);
    assert.ok(a.id === id && !getUi().crossing, `${name}: the first crossing is not the film`);
    let ft = -1, flips = 0, was = !down, crossedAt = 99;
    for (let s = 0; s < 40 && (crossing() || a.id); s += 0.1) {
      arrivalClock.t = (clock += 0.1);
      if (hiddenAt !== undefined && s >= hiddenAt && s < hiddenAt + 20) continue; // a hidden tab draws no frame
      live.belowReady = s >= readyAt;
      if (a.id && clock - a.start >= (a.len ?? arrivalLength(a.id))) { a.id = null; a.len = null; }
      const gone = failAt !== undefined && s >= failAt;
      if (gone && !getUi().engineFail[id]) { setUi({ engineFail: { [id]: true } }); if (a.id === id) Object.assign(a, { len: null, start: clock }); }
      if (a.id === id && !gone) {
        a.len = Infinity;
        ft = ft < 0 || stall ? Math.max(0, ft) : skipAt !== undefined && s >= skipAt && ft < home ? home : ft + 0.1;
        live.engineCover = ft >= 0.25 && ft <= home;
        live.film = still ? null : { id, t: ft };
        if (ft >= dur - 0.02) Object.assign(a, { len: 0 }), Object.assign(live, { film: null, engineCover: false });
      } else Object.assign(live, { film: null, engineCover: false });
      stepCrossing(clock, 0.1);
      const below = getUi().below;
      assert.equal(isBelow(live.seal.x), below, `${name}: the pup is left between the worlds`);
      if (below !== was) { flips++; crossedAt = s; assert.ok(live.engineCover || getUi().crossing, `${name}: the world changes in plain sight`); }
      if (below && down && !live.belowReady && s < 11) assert.ok(live.engineCover || getUi().crossing, `${name}: the Underside shows before it is built`);
      was = below;
    }
    assert.ok(crossedAt < 30, `${name}: not across within 30 s`);
    assert.deepEqual([flips, getUi().below, crossing(), getUi().crossing, a.id], [1, down, false, null, null], `${name}: not across once and done`);
  };
  for (const down of [true, false]) {
    const way = down ? "down" : "up";
    cross(`${way}, the whole film`, down);
    cross(`${way}, skipped at 0.3 s`, down, { skipAt: 0.3 });
    cross(`${way}, a film that fails`, down, { failAt: 0.5 });
    cross(`${way}, the tab hidden 20 s`, down, { hiddenAt: 1 });
    cross(`${way}, reduced motion's still`, down, { still: true });
    cross(`${way}, a picture that stalls`, down, { stall: true });
  }
  cross("down, skipped before the Underside is built", true, { skipAt: 0.3, readyAt: 4 });
  // the second time each way is the iris
  Object.assign(story, { below: true, up: true });
  setUi({ below: false, engineFail: {}, crossing: null });
  crossTo(true, null, clock);
  assert.ok(getUi().crossing === "down" && !live.arrival.id, "a later way down plays the film again");
  run(3);
  crossTo(false, null, clock);
  assert.equal(getUi().crossing, "up", "a later way up plays the film again");
  run(3);
}
// PAC-SEAL (lib/world/maze.js): the small maze can be eaten empty by a pup that walks it, and its walls hold
{
  const M = await import("../lib/world/maze.js");
  const { groundOf, sownGround } = await import("../lib/world/hell.js");
  const { mulberry32 } = await import("../components/world/life/spawn.js");
  const { EMBERS, FLAMES, FREE, HALF, LAYOUT, MAZE, N, OUTSIDE, at, cellU, cellV, collide, createMaze, gap, inMaze, isWall, MAZE_WORLD, stepMaze, uOf, vOf, way } = M;
  const world = (u, v) => ({ x: ORIGIN.x + MAZE.x + u, z: MAZE.z + v });
  const counts = () => ({ eat: 0, caught: 0, flame: 0, bonk: 0, win: 0 });
  assert.ok(N <= 27 && EMBERS.length >= 40 && EMBERS.length <= 60 && FLAMES.length === 4, `${N} m, ${EMBERS.length} embers`);
  for (let u = -HALF - 2; u <= HALF + 2; u += 0.5) for (let v = -HALF - 2; v <= HALF + 2; v += 0.5) assert.ok(!groundOf(MAZE.x + u, MAZE.z + v).lava, `lava under the maze at ${u}, ${v}`);
  // the floor's garden is sown by the ground as it was before the maze was paved
  let sown = 0;
  for (let u = -15; u < 15; u++) for (let v = -15; v < 15; v++) sown += sownGround(MAZE.x + u, MAZE.z + v).lava && !groundOf(MAZE.x + u, MAZE.z + v).lava;
  assert.ok(sown === 167 && LAYOUT.every((r) => r.length === N), `${sown} of 900 cells are lava as sown and dry as paved`);
  // corridors: every floor tile lies in a clear 3 x 3, so none is narrower than 3 m
  for (let j = 1; j < N - 1; j++) for (let i = 0; i < N; i++) {
    if (isWall(i, j)) continue;
    let wide = false;
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) wide ||= [-1, 0, 1].every((b) => [-1, 0, 1].every((a) => !isWall(i + x + a, j + y + b)));
    assert.ok(wide, `a corridor narrower than 3 m at ${i}, ${j}`);
  }
  // every ember and flame is within the pup's bite of somewhere it can walk to from the gate
  const W = N + 4, seen = new Set(), todo = [M.nearestFree(OUTSIDE.u, OUTSIDE.v)];
  while (todo.length) {
    const k = todo.pop();
    if (seen.has(k) || !FREE[k]) continue;
    seen.add(k);
    todo.push(k + 1, k - 1, k + W, k - W);
  }
  for (const e of [...EMBERS, ...FLAMES]) assert.ok([...seen].some((k) => Math.hypot(at((k % W) - 2) - e.u, at(Math.floor(k / W) - 2) - e.v) < 1), `an ember out of reach at ${e.u}, ${e.v}`);
  // the walls close on every image of the torus, and a pup set down inside one is moved out
  for (const k of [0, 1, -2]) {
    const s = createSeal(world(-6, -10).x + k * PERIOD, world(-6, -10).z - k * PERIOD);
    for (let i = 0; i < 360; i++) stepSeal(s, { input: { x: -1, z: 0 }, target: null, boost: true }, 1 / 120, BELOW_WORLD);
    assert.ok(Math.abs(uOf(s.x) - (-HALF + 1 + MOTION.sealRadius)) < 0.05, `the west wall lets the pup to u ${uOf(s.x)}`);
  }
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) {
    const s = createSeal(world(at(i) + 0.3, at(j) - 0.2).x, world(at(i) + 0.3, at(j) - 0.2).z);
    collide(s, MOTION.sealRadius);
    assert.ok(gap(uOf(s.x), vOf(s.z)) > MOTION.sealRadius - 0.06, `a pup set down at tile ${i}, ${j} stays in the wall`);
    assert.ok(!isWall(i, j) || Math.max(Math.abs(uOf(s.x)), Math.abs(vOf(s.z))) < HALF, `a pup set down in the wall at tile ${i}, ${j} is put outside the maze`);
  }
  // no imp enters a wall in 60 s, chasing or blue (the pup is held in the air, out of their reach)
  {
    const m = createMaze(), rand = mulberry32(3), s = createSeal(world(0, 4).x, world(0, 4).z), fx = counts();
    for (let i = 0; i < 60 * 60; i++) {
      s.flight = 1;
      if (i % 900 === 450) m.fright = 6;
      stepMaze(m, s, 1 / 60, rand, fx);
      for (const imp of m.imps) assert.ok(gap(imp.u, imp.v) >= 1.4, `an imp in a wall at ${imp.u}, ${imp.v}`);
    }
  }
  // thrown out when caught; a soul flame turns them blue and a touch sends one home
  {
    const m = createMaze(), s = createSeal(world(cellU(14), cellV(14)).x, world(cellU(14), cellV(14)).z), fx = counts(), rand = mulberry32(1);
    m.imps[0].wait = 0;
    stepMaze(m, s, 1 / 60, rand, fx);
    Object.assign(s, world(m.imps[0].u, m.imps[0].v));
    stepMaze(m, s, 1 / 60, rand, fx);
    assert.equal(fx.caught, 1);
    for (let i = 0; i < 180; i++) stepSeal(s, { input: null, target: null, boost: false }, 1 / 120, BELOW_WORLD);
    assert.ok(Math.abs(uOf(s.x) - OUTSIDE.u) < 0.2 && Math.abs(vOf(s.z) - OUTSIDE.v) < 0.2 && !inMaze(s.x, s.z), `thrown to ${uOf(s.x)}, ${vOf(s.z)}`);
    Object.assign(s, world(FLAMES[0].u, FLAMES[0].v));
    stepMaze(m, s, 1 / 60, rand, fx);
    m.imps[0].wait = 0;
    stepMaze(m, s, 1 / 60, rand, fx);
    Object.assign(s, world(m.imps[0].u, m.imps[0].v));
    stepMaze(m, s, 1 / 60, rand, fx);
    assert.deepEqual([fx.flame, fx.bonk, fx.caught], [1, 1, 1]);
  }
  // the ember tour: a pup that walks to the nearest ember, the imps held at home, clears it; it fills again once the pup is gone
  {
    const m = createMaze(), rand = mulberry32(7), fx = counts(), s = createSeal(world(OUTSIDE.u, OUTSIDE.v).x, world(OUTSIDE.u, OUTSIDE.v).z);
    const ctl = { input: null, target: null, boost: false }, goal = { x: 0, z: 0 };
    let t = 0, aim = null;
    for (const imp of m.imps) imp.wait = Infinity;
    for (; t < 240 && !m.won; t += 1 / 60) {
      if (aim === null || m.eaten[aim]) {
        let d = Infinity;
        EMBERS.forEach((e, i) => { const k = Math.hypot(e.u - uOf(s.x), e.v - vOf(s.z)); if (!m.eaten[i] && k < d) { d = k; aim = i; } });
      }
      Object.assign(goal, world(EMBERS[aim].u, EMBERS[aim].v));
      ctl.target = way(s, goal);
      for (let k = 0; k < 2; k++) stepSeal(s, ctl, 1 / 120, BELOW_WORLD);
      assert.ok(s.flight > 0 || gap(uOf(s.x), vOf(s.z)) > MOTION.sealRadius - 0.06, "the walking pup is in a wall");
      stepMaze(m, s, 1 / 60, rand, fx);
    }
    assert.ok(m.won && fx.win === 1 && story.maze === 1, `not cleared: ${m.left} embers left after ${t.toFixed(0)} s, caught ${fx.caught}`);
    console.log(`maze: the ember tour takes ${t.toFixed(0)} s`);
    Object.assign(s, world(-40, 0));
    stepMaze(m, s, 1 / 60, rand, fx);
    assert.ok(!m.won && m.left === EMBERS.length, "the maze does not fill again");
    story.maze = 0;
  }
  // the lens looks north and down over the walls: a pup stands further back from the one in front of it, so it is seen
  {
    const s = createSeal(world(9, 10.9).x, world(9, 10.9).z);
    MAZE_WORLD.collide(s, MOTION.sealRadius);
    assert.ok(11.5 - vOf(s.z) >= 1.3, `the south wall hides the pup: ${(11.5 - vOf(s.z)).toFixed(2)} m behind it`);
  }
  // a click across the maze from outside goes round it instead of pinning the pup on the wall, whichever side it starts from
  for (const [from, to] of [[[-14, 4], [15, 2]], [[0, -15], [0, 15]], [[15, 0], [-10, -6]], [[0, 15], [1, -15]]]) {
    const s = createSeal(world(...from).x, world(...from).z), goal = world(...to), ctl = { input: null, target: null, boost: false };
    for (let i = 0; i < 120 * 30; i++) {
      ctl.target = way(s, goal);
      stepSeal(s, ctl, 1 / 120, BELOW_WORLD);
    }
    assert.ok(Math.hypot(s.x - goal.x, s.z - goal.z) < 1, `a trip from ${from} to ${to} stops at ${uOf(s.x).toFixed(1)}, ${vOf(s.z).toFixed(1)}`);
  }
}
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
  assert.deepEqual(listen(WAIT - 0.2), [], "the wait does not start again after a film");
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
  assert.equal(voiceOf({ lines: ["a", "b", PUP_LINES[0]], i: 2 }), "pup", "the pup's word is said by a bystander");
  const written = JSON.parse(readFileSync("data/banter.json", "utf8"));
  for (const line of PUP_LINES) assert.ok(Object.values(written.lines).flat().some((x) => x.at(-1) === line), `"${line}" ends no exchange`);

  const island = spotsFor({ below: false, caught: [], speed: 0 }), under = spotsFor({ below: true, caught: [], speed: 0 });
  assert.ok(island.some((s) => s.id === "home") && island.some((s) => s.id === "spawn-seal") && !island.some((s) => s.id.startsWith("u-")));
  assert.ok(under.length === 8 && under.every((s) => s.id.startsWith("u-")), "a place of the domain is missing, or an island place is listed below");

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
  [b, t] = [createBanter(), 0];
  const mutter = statues([0, 4, 7], 0)[0], beside = { x: mutter.at.x + 1, z: mutter.at.z };
  assert.deepEqual(words(WAIT - 0.2, false, beside, true, true, mutter), [], "a statue talks sooner than the rest");
  assert.deepEqual(words(4, false, beside, true, true, mutter), mutter.lines[0], "a statue does not say its line");
  // two places in reach: the nearer one's pair is out of the picture, so the farther one talks
  [b, t] = [createBanter(), 0];
  const farther = { ...spot, id: "farther", at: { x: 9, z: 0 }, lines: [["there"]] };
  let heardAt = null;
  while (t < WAIT + 5 && !heardAt) if (stepBanter(b, (t += 0.1), pup, [spot, farther], false, true, (s) => s === farther)) heardAt = t;
  assert.ok(heardAt && heardAt < WAIT + 0.3, "a place that cannot be heard silences the next one");

  const over = (a, r) => a.left < r.right && a.left + 200 > r.left && a.top < r.bottom && a.top + 40 > r.top;
  const free = layBubble(640, 360, 200, 40, 1280, 720, []);
  assert.ok(free.left === 540 && free.top + 40 < 360 && free.tail === 100);
  const pupBox = { left: 600, right: 680, top: 300, bottom: 420 };
  const aside = layBubble(640, 360, 200, 40, 1280, 720, [pupBox]);
  assert.ok(aside && !over(aside, pupBox), "a bubble lies on the pup");
  assert.deepEqual(layBubble(640, 360, 200, 40, 1280, 720, [], aside.n).left, aside.left, "a bubble jumps between places while its line is up");
  const bar = { left: 0, right: 1280, top: 0, bottom: 80 };
  assert.equal(layBubble(640, 100, 200, 40, 1280, 720, [bar]), null, "a bubble stands under the top bar");
  assert.ok(layBubble(5, 360, 200, 40, 390, 844, []).left >= 8, "a bubble leaves a phone's screen");
  // the first pair on a phone: the pup stands in the way of every place beside its head, so the bubble goes over the pup
  for (const h of [40, 58, 76]) { const at = layBubble(257, 496, 250, h, 390, 844, [{ left: 170, right: 236, top: 385, bottom: 470 }]); assert.ok(at && at.top + h <= 385 && at.top > 8, `a phone's bubble ${h} px high has no room`); }

  const film = (await import("../lib/film/p-aether-lang.js")).default.bubbles;
  assert.deepEqual(film.slice(0, 2).map((x) => x.text), written.lines["p-aether-lang"][0], "the film does not ask who is the strongest");
  film.forEach((x, i) => assert.ok(x.t[1] - x.t[0] >= 0.049 * x.text.length && x.t[0] >= (film[i - 1]?.t[1] ?? 0.25), `"${x.text}" is hurried, or over the line before it`));
  console.log("banter: ok");
}

// every echo stands on open ground, gets away from a pup that only runs at it slowly, and is caught by the one that has understood it
{
  const { echoes, footsteps, greet, openAt, stepEchoes } = await import("../lib/world/echoes.js");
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
    let played = 0, moved = null, hello = false, dry = 0, last = null;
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
        if (moved === null && s.speed > 0.5) moved = played;
        if (!hello && !got.size && moved !== null && played - moved >= 3 && !s.ride && !s.water) hello = greet(t, s);
        const seat = stepEchoes(t, dt, s, (n) => got.has(n), !got.size && (!hello || Boolean(echoes[0].phase)));
        if (seat >= 0) {
          got.add(seat);
          if (got.size === 1) r.first = u;
          if (got.size === 3) r.third = u;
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

// THE FIRST MINUTE: the first echo comes to the visitor, the way home is lit, and no film starts beside the bed
if ((await import("node:worker_threads")).isMainThread) {
  const { echoes, greet, layWay, openAt, seen, stepEchoes, stepWay, walkable, way } = await import("../lib/world/echoes.js");
  const { HIDEOUT, STATUES } = await import("../lib/world/hideout.js");
  const { ISLAND_RADIUS, NORTH_RIM, PLACES, SPAWN } = await import("../lib/world/places.js");
  const { PHYSICS_COLLIDERS } = await import("../lib/world/wild.js");
  const { besideEcho, filmsHeld } = await import("../lib/world/travel.js");
  const world = { colliders: [...PLACES, ...PHYSICS_COLLIDERS], radius: ISLAND_RADIUS, northRim: NORTH_RIM, props: [], places: null, time: 0 };
  const e = echoes[0], fresh = { ...e };
  let n = 11;
  const rand = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  let walks = 0;
  while (walks < 200) {
    const x = (rand() - 0.5) * 120, z = (rand() - 0.5) * 120;
    if (!openAt(x, z, 2)) continue;
    const seed = ++walks, s = createSeal(x, z);
    Object.assign(e, fresh);
    let input = null, met = false, t = 0, last = null, since = 0, from = null;
    const log = [];
    for (let i = 0; i < 60 * 60 && !(met && !e.phase); i++) {
      t += 1 / 60;
      if (i % 90 === 0) { const a = rand() * Math.PI * 2; input = rand() < 0.2 ? null : { x: Math.cos(a), z: Math.sin(a) }; }
      for (let k = 0; k < 2; k++) stepSeal(s, { input, target: null, boost: false }, 1 / 120, world);
      if (!met && t >= 3) met = greet(t, s);
      if (!met) continue;
      const got = stepEchoes(t, 1 / 60, s, () => false, true);
      assert.equal(got, -1, `walk ${seed}: caught while it is still saying hello`);
      assert.ok(Number.isFinite(e.x + e.z) && echoes.slice(1).every((o) => !o.on), `walk ${seed}: not alone, or nowhere`);
      if (e.phase === last) continue;
      const d = Math.hypot(e.x - s.x, e.z - s.z), was = t - since;
      if (last === "run") {
        assert.ok(was > 0.7 && was < 1.3, `walk ${seed}: the run across takes ${was.toFixed(1)} s`);
        assert.ok(Math.hypot(e.x - e.tx, e.z - e.tz) < 0.5 && openAt(e.x, e.z, 0.8), `walk ${seed}: it stops on no ground`);
      }
      if (last === "look") {
        assert.ok(Math.abs(was - 1.2) < 0.05 && e.calls === fresh.calls + 1 && e.hopAt > 0, `walk ${seed}: looked ${was.toFixed(2)} s, ${e.calls} calls`);
        assert.ok(d < 3 || s.speed > 11 || ((s.x - e.x) * Math.sin(e.heading) + (s.z - e.z) * Math.cos(e.heading)) / (d || 1) > 0.9, `walk ${seed}: it looks away`);
      }
      if (last === "wait") { assert.ok((d <= 7.3 && was > 0.4 && was <= 6.1) || (was >= 5.98 && was <= 6.1), `walk ${seed}: bolted after ${was.toFixed(1)} s at ${d.toFixed(1)} m`); from = [e.x, e.z]; }
      if (last === "bolt") {
        const run = Math.hypot(e.x - from[0], e.z - from[1]);
        assert.ok(run > 11 && run < 13 && openAt(e.x, e.z, 0.8), `walk ${seed}: a bolt of ${run.toFixed(1)} m`);
      }
      log.push(e.phase);
      [last, since] = [e.phase, t];
    }
    assert.deepEqual(log, ["run", "look", "wait", "bolt", "wait", "bolt", null], `walk ${seed}: ${log.join(" ")}`);
    assert.ok(e.hx === e.x && e.hz === e.z, `walk ${seed}: its own way does not take over where it stands`);
  }
  // beside the pup that just held W it is 10 to 14 m ahead, on screen and not behind the igloo
  Object.assign(e, fresh);
  const w = createSeal(SPAWN.x, SPAWN.z, SPAWN.heading);
  for (let i = 0; i < 360; i++) stepSeal(w, { input: { x: 0, z: -1 }, target: null, boost: false }, 1 / 120, world);
  assert.ok(greet(3, w), "nobody comes to the pup at the igloo");
  for (let i = 1; i <= 70; i++) stepEchoes(3 + i / 60, 1 / 60, w, () => false, true);
  const ahead = Math.hypot(e.x - w.x, e.z - w.z);
  assert.ok(ahead >= 10 && ahead <= 14 && e.z < w.z - 4 && seen(e.x, e.z, w), `it stands ${ahead.toFixed(1)} m off at (${e.x.toFixed(1)}, ${e.z.toFixed(1)})`);
  Object.assign(e, fresh);

  // a phone is narrow and the igloo fills it: the echo takes the open snow on the camera's side, and runs where it shows
  const inView = () => [1, 0.75, 0.5, 0.25].filter((k) => openAt(e.tx + e.from * k, e.tz) && seen(e.tx + e.from * k, e.tz, w)).length;
  greet(3, w);
  assert.ok(inView() >= 3, `the run across shows at ${inView()} of 4 points`);
  Object.assign(e, fresh);
  assert.ok(greet(3, w, 4.6), "nobody comes to a phone at the igloo's door");
  const off = Math.hypot(e.tx - w.x, e.tz - w.z);
  assert.ok(Math.abs(e.tx - w.x) <= 2.6 && seen(e.tx, e.tz, w) && off >= 4 && off <= 6.5, `it stops ${off.toFixed(1)} m off at (${e.tx.toFixed(1)}, ${e.tz.toFixed(1)})`);
  assert.ok(inView() >= 3, `on a phone the run across shows at ${inView()} of 4 points`);
  Object.assign(e, fresh);
  const open = createSeal(-20, 30);
  assert.ok(greet(3, open, 4.6) && Math.abs(e.tx - open.x) <= 4.6 && seen(e.tx, e.tz, open), "no echo on a phone's open snow");
  Object.assign(e, fresh);

  // out of the world until it says hello: a pup that goes straight to its home first finds nothing to catch
  const early = createSeal(SPAWN.x, SPAWN.z, SPAWN.heading);
  for (let i = 1; i <= 180; i++) {
    const dx = e.hx - early.x, dz = e.hz - early.z, far = Math.hypot(dx, dz);
    for (let k = 0; k < 2; k++) stepSeal(early, { input: far > 0.5 ? { x: dx / far, z: dz / far } : null, target: null, boost: true }, 1 / 120, world);
    assert.equal(stepEchoes(i / 60, 1 / 60, early, () => false, true), -1, "caught before it has said hello");
    assert.ok(!e.on && !e.phase, "it is out before its hello");
  }
  assert.ok(Math.hypot(early.x - e.hx, early.z - e.hz) < 3, "the pup never got there");
  assert.ok(greet(3, early), "no hello at its own home");
  stepEchoes(3.02, 1 / 60, early, () => false, true);
  assert.ok(e.on && e.phase === "run", `the first it is ever seen doing is ${e.phase}`);
  Object.assign(e, fresh);

  // the lit way: from the catch to its own seat, lanterns lighting one after another behind it, out once the pup is in the hall
  layWay(3, { x: 8, z: -30 });
  assert.ok(way.on && way.run && way.lamps.length > 8 && way.lamps.every((l) => l.lit === null && walkable(l.x, l.z, 0.2)), `${way.lamps.length} lanterns`);
  const pup = { x: 8, z: -28 };
  let clock = 0, order = 0;
  while (way.run) {
    assert.ok(!stepWay((clock += 0.1), 0.1, pup) && clock < 60, "the runner never gets home");
    const up = way.lamps.filter((l) => l.lit !== null).length;
    assert.ok(up >= order && way.lamps.slice(0, up).every((l) => l.lit !== null), "the lanterns light out of order");
    order = up;
  }
  assert.equal(order, way.lamps.length);
  assert.ok(Math.hypot(way.x - STATUES[3][0], way.z - STATUES[3][1]) < 0.1 && way.on, "the runner is not in its seat, or the lanterns went out");
  assert.ok(stepWay(clock, 0.1, { x: HIDEOUT.hall.x, z: HIDEOUT.hall.z + 2 }) && !way.on, "the lanterns do not go out when the pup reaches the hall");

  // no film until the pup has once been 20 m from where it woke
  const bed = {};
  assert.ok(filmsHeld(bed, { x: 0, z: 9 }) && filmsHeld(bed, { x: 0, z: -10 }), "a film starts beside the bed");
  assert.ok(!filmsHeld(bed, { x: 0, z: -11.5 }) && !filmsHeld(bed, { x: 0, z: 9 }), "the hold comes back");
  const near = { on: true, x: 8, z: -20 };
  assert.ok(filmsHeld(bed, { x: 0, z: -18 }, near), "a film cuts into the first chase");
  assert.ok(!filmsHeld(bed, { x: 0, z: 20 }, near) && !filmsHeld(bed, { x: 0, z: -18 }, { ...near, on: false }) && !filmsHeld(bed, { x: 0, z: -18 }, null), "films stay held far from it, or once it is home");
  const controller = readFileSync("components/world/Controller.jsx", "utf8");
  assert.match(controller, /filmsHeld\(/, "the controller does not hold the films");
  // nor does the statue's own play cut into the chase (it asks nothing of the 20 m rule)
  assert.ok(besideEcho({ x: 0, z: -18 }, near) && !besideEcho({ x: 0, z: 20 }, near) && !besideEcho({ x: 0, z: -18 }, null), "beside the echo");
  assert.match(controller, /awayFromSpawn && homeGap < 4 && !first && !chasing/, "the statue's play starts before the first catch, or in the middle of the chase");
  assert.match(controller, /first && approach === "home"/, "the igloo's own film starts before the first catch");
  // no place title across the hello or the lit way, and none over the igloo before the hello
  const hud = readFileSync("components/world/Hud.jsx", "utf8");
  assert.match(hud, /\(echoes\[0\]\.phase \|\| way\.on\) && nextId !== LOW/, "a title covers the hello or the lit way");
  assert.match(hud, /nextId === "home" && !getUi\(\)\.met && !story\.caught\.length/, "the igloo's title opens before the hello");
  console.log("first minute: ok");
}

// hell: the pup surfs the lava, five vents throw it where they say, and the director's three events keep the island's rules
{
  const { VENT, VENTS, dryDisc, followVents } = await import("../lib/world/vents.js");
  const { HALF, MAZE, inMaze, isWall, uOf, vOf } = await import("../lib/world/maze.js");
  const { groundOf, inLava } = await import("../lib/world/hell.js");
  const { CLAW, COMET, FIRST, IDS, hev, resetHell, startHell, stepHell, stepRide } = await import("../lib/world/hell-events.js");
  const run = (s, seconds, input) => { for (let i = 0; i < seconds * 120; i++) stepSeal(s, { input, target: null, boost: false }, 1 / 120, BELOW_WORLD); return s; };

  const rock = run(createSeal(ORIGIN.x + ARRIVE.x, ORIGIN.z + ARRIVE.z), 1, { x: 0, z: -1 });
  assert.equal(rock.surf, 0, "the pup surfs on rock");
  const sea = createSeal(ORIGIN.x - 22, ORIGIN.z - 9);
  run(sea, 1.4, { x: 0, z: 1 });
  assert.ok(inLava(sea.x, sea.z) && sea.surf > 0.9, `the lava does not take the pup (${sea.surf.toFixed(2)})`);
  assert.ok(sea.speed > MOTION.maxSpeed * 1.15 && sea.speed <= MOTION.maxSpeed * 1.41, `surfing at ${sea.speed.toFixed(1)} m/s`);
  const from = sea.z, v0 = sea.speed;
  run(sea, 1.2, null);
  assert.ok((sea.z - from) / v0 > 1.35 / MOTION.brake, `no longer glide on lava (${(sea.z - from).toFixed(1)} m from ${v0.toFixed(1)} m/s)`);

  assert.equal(VENTS.length, VENT.count, "not five vents");
  const local = (x, z) => [wrap(x - ORIGIN.x), wrap(z - ORIGIN.z)];
  const open = (x, z, pad) => BELOW_PLACES.every((p) => Math.hypot(wrap(x - p.x), wrap(z - p.z)) > p.radius + pad);
  const maze = (u, w) => Math.abs(wrap(u - MAZE.x)) < 31 && Math.abs(wrap(w - MAZE.z)) < 31; // the vents keep 31 m from the maze's middle
  for (const v of VENTS) {
    const [u, w] = local(v.x, v.z);
    assert.ok(dryDisc(u, w, VENT.rim) && open(v.x, v.z, 4) && !maze(u, w), `a vent stands badly at ${u}, ${w}`);
    assert.ok(VENTS.every((o) => o === v || Math.hypot(wrap(o.x - v.x), wrap(o.z - v.z)) >= VENT.apart), "two vents crowd each other");
    assert.ok(v.landings.length, `the vent at ${u}, ${w} throws nowhere`);
    for (const [lx, lz] of v.landings) {
      assert.ok(dryDisc(...local(lx, lz), 3) && open(lx, lz, 1.5) && !maze(...local(lx, lz)), `a landing is not clear at ${local(lx, lz)}`);
      // the pup on the side toward a landing, as the vent goes off, comes down there
      followVents(v.x, v.z);
      const d = Math.hypot(lx - v.x, lz - v.z), s = createSeal(v.x + ((lx - v.x) / d) * 1.2, v.z + ((lz - v.z) / d) * 1.2);
      let up = 0;
      for (let i = 0; i < 120 * (v.period + 4); i++) {
        BELOW_WORLD.time = v.phase + 1 + i / 120;
        stepSeal(s, { input: null, target: null, boost: false }, 1 / 120, BELOW_WORLD);
        if (s.flight > 0) up = i;
        else if (up && i - up > 180) break;
        else if (!up) assert.ok(i < 120 * v.period, "the vent never throws");
      }
      assert.ok(Math.hypot(s.x - lx, s.z - lz) < 4 && !inLava(s.x, s.z) && open(s.x, s.z, 0), `thrown for ${local(lx, lz)}, came to rest at ${local(s.x, s.z)}`);
    }
  }
  BELOW_WORLD.time = 0;
  assert.deepEqual(VENTS.map((v) => local(v.home.x, v.home.z)), [[-32, 14], [-48, 44], [-82, 45], [-113, 31], [105, 0]], "a vent has moved");
  assert.ok(new Set(VENTS.map((v) => v.phase)).size === VENTS.length, "the vents go off together");

  // the director
  let n = 11;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const at = (x, z) => Object.assign(createSeal(ORIGIN.x + x, ORIGIN.z + z), { surf: 0 });
  resetHell();
  const s = Object.assign(at(0, 50), { speed: 8 });
  const seen = [];
  let first = null;
  for (let t = 0; t < 600; t += 1 / 30) {
    const before = hev.id, busy = t % 90 < 15;
    stepHell(t, 1 / 30, s, { busy, wide: 14 }, rand);
    if (before && hev.id) assert.equal(hev.id, before, "two events at once");
    if (!before && hev.id) { assert.ok(!busy, "an event started during a scene"); seen.push(hev.id); first ??= t; }
  }
  assert.ok(first >= FIRST && first < FIRST + 25, `the first came at ${first?.toFixed(0)} s`);
  assert.ok(seen.every((id, i) => id !== seen[i - 1]), "the same one twice running");
  assert.deepEqual([...new Set(seen)].sort(), [...IDS].sort(), "an event never came up");
  // beside the maze the imps stay away and the director goes on to the others
  resetHell();
  const beside = Object.assign(at(0, 22), { speed: 8 }), near = [];
  for (let t = 0; t < 600; t += 1 / 30) {
    const before = hev.id;
    stepHell(t, 1 / 30, beside, { busy: false, wide: 14 }, rand);
    if (!before && hev.id) near.push(hev.id);
  }
  assert.ok(near.length > 8 && !near.includes("imps") && near.includes("claw") && near.includes("comet"), `beside the maze: ${near}`);
  const play = (id, pup, moving) => {
    resetHell();
    assert.ok(startHell(id, 0, pup, rand), `${id} does not start on open ground`);
    const got = { shove: null, boost: 0 };
    for (let t = 1 / 60; hev.id; t += 1 / 60) {
      moving?.(pup, t);
      const r = stepHell(t, 1 / 60, pup, { busy: false }, rand);
      got.shove = r.shove ?? got.shove;
      got.boost += r.boost;
    }
    return got;
  };
  assert.ok(play("claw", at(0, 22)).shove && hev.hit, "the claw misses a pup that never moved");
  const swerve = play("claw", Object.assign(at(0, 22), { vx: 8 }), (p, t) => { if (t < CLAW.ring + 0.1) p.x += 8 / 60; else p.z += 8 / 60; });
  assert.ok(!swerve.shove && hev.won, "the claw catches a pup that swerved");
  assert.ok(play("imps", at(0, 50)).shove, "the magma ball rolls past a still pup");
  const touch = play("comet", at(0, 22), (p, t) => { if (t > COMET.fall) Object.assign(p, { x: hev.x, z: hev.z }); });
  assert.ok(touch.boost > 0 && !groundOf(hev.x - ORIGIN.x, hev.z - ORIGIN.z).lava, "the comet gives nothing");
  resetHell();
  const held = at(0, 22);
  startHell("claw", 0, held, rand);
  for (let i = 1; i < 600; i++) assert.ok(!stepHell(i / 60, 1 / 60, held, { busy: true, paused: true }, rand).shove, "it strikes under a panel");
  assert.ok(hev.id === "claw" && hev.u === 0, "an event runs on under a panel");
  resetHell();

  // no event lands on the maze: a comet from south of it falls elsewhere, and imps that would run through it stay away
  for (let i = 0; i < 2000; i++) {
    const pup = at(MAZE.x + rand() * 20 - 10, MAZE.z + 17 + rand() * 4);
    resetHell();
    if (startHell("comet", 0, pup, rand)) assert.ok(!inMaze(hev.x, hev.z), `a comet lands in the maze at ${uOf(hev.x).toFixed(1)}, ${vOf(hev.z).toFixed(1)}`);
  }
  for (let d = 17; d <= 48; d++) for (const side of [-1, 1]) for (const dz of [-9, -4, 0, 4, 9]) for (const r of [0.2, 0.8]) {
    const pup = at(MAZE.x + side * d, MAZE.z + dz);
    resetHell();
    if (!startHell("imps", 0, pup, () => r)) continue;
    for (let t = 1 / 60; hev.id; t += 1 / 60) {
      stepHell(t, 1 / 60, pup, { busy: false }, rand);
      const u = uOf(hev.ball.x), w = vOf(hev.ball.z);
      assert.ok(!isWall(Math.floor(u + HALF), Math.floor(w + HALF)), `from ${side * d}, ${dz} of the maze the magma ball rolls through a wall at ${u.toFixed(1)}, ${w.toFixed(1)}`);
    }
  }
  resetHell();

  // the leap out of the lava
  const leaper = Object.assign(at(-22, 3), { surf: 1, speed: 12 });
  assert.ok(inLava(leaper.x, leaper.z));
  stepRide(leaper, 1);
  assert.ok(leaper.heave < -0.5, "the pup does not sit in the lava");
  Object.assign(leaper, { x: ORIGIN.x, z: ORIGIN.z + 17, surf: 0.7 });
  stepRide(leaper, 1.02);
  stepRide(leaper, 1.3);
  assert.ok(leaper.hops === 1 && leaper.heave > 0, "no leap at the shore");
  console.log("hell: ok");
}

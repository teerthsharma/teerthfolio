"use client";

// Input -> motion -> "which building is the seal at". Owns no visuals.

import { beatT, sceneT } from "../../lib/world/cutscene/clock";
import { useFrame } from "@react-three/fiber";
import { MOTION, stepSeal, nearestPlace } from "../../lib/world/motion";
import { PEAK_WORLD } from "../../lib/world/peak";
import { HIDEOUT_WORLD } from "../../lib/world/hideout";
import { FOUNTAIN_TRAVEL, GEYSER } from "../../lib/world/land";
import { PHYSICS_COLLIDERS } from "../../lib/world/wild";
import { arrivalHold, arrivalLength, beatAt, cutFor, cutsceneMode } from "../../lib/world/cutscene/timeline";
import { BELOW_PLACES, BELOW_WORLD, follow as followBelow } from "../../lib/world/below";
import { carry, crossing, stepCrossing } from "../../lib/world/crossing";
import { way as mazeWay } from "../../lib/world/maze";
import { ISLAND_RADIUS, LETTER, NORTH_RIM, PLACES, PLACE_BY_ID, SOLID_PLACES, SPAWN, SPAWN_PLAY, districtAt, dockPoint } from "../../lib/world/places";
import { AWAKENING, mustFinish } from "../../lib/world/loop";
import { engineActive } from "../../lib/anime/live";
import { awakeBeat, awakeMode } from "../../lib/world/awakening";
import { WHIRLPOOL } from "../../lib/world/river";
import { getUi, live, setUi } from "../../lib/world/store";
import { pathFollower } from "../../lib/world/path";
import { besideEcho, cancelTravel, filmsHeld, freshInput, gateApproach } from "../../lib/world/travel";
import { echoes, way } from "../../lib/world/echoes";
import { story } from "../../lib/world/story";
import { warmTick } from "./cutscene/prewarm";
import { GROUP, arrivalClock, playsAs, replayArrival, saveSeen, seeAll } from "./replay";

const COLLIDERS = [...SOLID_PLACES.map(({ x, z, radius }) => ({ x, z, radius })), ...PHYSICS_COLLIDERS];
// live.props is created once and never reassigned (store.js), so the world
// object can be built once too instead of every frame.
export const WORLD = { colliders: COLLIDERS, radius: ISLAND_RADIUS, northRim: NORTH_RIM, props: live.props, whirlpool: WHIRLPOOL, geyser: GEYSER, fountain: FOUNTAIN_TRAVEL, peak: PEAK_WORLD, hideout: HIDEOUT_WORLD, fountainSeen: false, places: PLACES, time: 0 };
let seenBursts = 0;
let lastWarm = 0;
let seenWins = 0;
// THE LOOP's hidden win (lib/world/loop.js AWAKENING): once per session, and
// never on a still (?play, ?spawn, ?hud=off), so a capture never ends up inside it.
const WIN_KEY = "seal:loopwin";
function loopWinAllowed() {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("play") || q.has("spawn") || document.documentElement.dataset.hud === "off") return false;
    return !sessionStorage.getItem(WIN_KEY);
  } catch {
    return true; // no storage: once per page load (seenWins only moves forward)
  }
}
// m of open snow between the seal and a place at which its arrival fires
// (nearestPlace's dock reach is 3.2): the cutscene starts on the approach.
const APPROACH_REACH = 7;
let awayFromSpawn = false; // the seal has walked off the plinth (the statue play waits for its return)
const bed = {}; // where the pup woke (travel.js filmsHeld)

// The nearest place within APPROACH_REACH whose arrival has not played yet: a
// seen neighbour must not mask the next one. No allocation (runs every frame).
function nearestUnseen(seal, places) {
  let best = null;
  let bestGap = APPROACH_REACH;
  for (const place of places) {
    if (live.seen.has(place.id)) continue;
    const gap = Math.hypot(seal.x - place.x, seal.z - place.z) - place.radius - MOTION.sealRadius;
    if (gap < bestGap) {
      bestGap = gap;
      best = place;
    }
  }
  return best;
}

// Reused across every frame and substep so Controller allocates nothing in
// useFrame: keyInput writes into KEY_INPUT, and stepSeal reads CONTROLS.
const KEY_INPUT = { x: 0, z: 0 };
const CONTROLS = { input: null, target: null, boost: false };
// live.target stays where the visitor clicked (the ring, the prewarm); stepSeal gets the next corner of the way there.
const follow = pathFollower(WORLD);

function keyInput(keys) {
  let x = 0;
  let z = 0;
  if (keys.has("KeyW") || keys.has("ArrowUp")) z -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) z += 1;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
  if (!x && !z) return null;
  KEY_INPUT.x = x;
  KEY_INPUT.z = z;
  return KEY_INPUT;
}

export default function Controller() {
  // Priority -1.5: physics steps before CameraRig and Seal, which subscribe
  // at 0 and -1. -1 alone left the order dependent on subscribe order (Seal
  // only ran after Controller because its Suspense boundary delayed mount);
  // -1.5 wins outright.
  useFrame((state, delta) => {
    const ui = getUi();
    const t = (arrivalClock.t = state.clock.elapsedTime);
    // THE ARRIVAL (lib/world/cutscene/): for its first `hold` seconds the
    // seal takes no input and no click target, so it stops for the scene.
    const arrival = live.arrival;
    // the shared prewarm (cutscene/prewarm.js): build and compile the docks the seal is walking up to
    if (t - lastWarm > 0.1) {
      lastWarm = t;
      warmTick(state.gl, state.camera);
    }
    if (arrival.id && (t - arrival.start >= (arrival.len ?? arrivalLength(arrival.id)) || ui.open || freshInput(arrival, live.keys, t))) {
      arrival.id = null;
      arrival.len = null;
      live.lastArrivalEnd = t;
      live.arrivalPos = { x: live.seal.x, z: live.seal.z };
      setUi({ cutscene: null, beat: 0 });
    }
    if (arrival.id) {
      // the cutscene's beat (timeline.js); a skip above clears it in the same frame
      const beat = cutsceneMode(arrival.id) ? beatAt(cutFor(arrival.id)?.tl, beatT(arrival.id, t - arrival.start)) : awakeMode(arrival.id) ? awakeBeat(sceneT(arrival.id, t - arrival.start)) : 0;
      if (beat !== ui.beat) setUi({ beat });
    }
    const holding = arrival.id && t - arrival.start < (arrival.len ? arrival.len - 0.4 : arrivalHold(arrival.id));
    stepCrossing(t, Math.min(delta, 0.1));
    const { below } = getUi();
    const places = below ? BELOW_PLACES : PLACES;
    if (below) followBelow(live.seal.x, live.seal.z);
    const input = ui.open || ui.list || holding || crossing() ? null : keyInput(live.keys) || live.stick;
    if (input) cancelTravel(live);

    // THE AWAKENING: the pup coasts to a stop at the loop's exit and stays
    // there while the scene plays round it.
    if (arrival.id === AWAKENING.id) {
      const k = Math.exp(-5 * Math.min(delta, 0.1));
      live.seal.vx *= k;
      live.seal.vz *= k;
      // under the film he is set on the spot its first and last pictures show
      if (engineActive(AWAKENING.id, ui.engineFail)) {
        const { x, z } = AWAKENING.at, a = live.engineCover ? 1 : 1 - k;
        Object.assign(live.seal, { x: live.seal.x + (x - live.seal.x) * a, z: live.seal.z + (z - live.seal.z) * a, heading: Math.PI });
      }
    }

    // the letter is read at the statue, wherever the gull let it fall: its film opens and closes there
    if (arrival.id === LETTER.id && live.engineCover) {
      const { x, z } = dockPoint(PLACE_BY_ID[SPAWN_PLAY]);
      carry(x, z);
      Object.assign(live.seal, { vx: 0, vz: 0, speed: 0, heading: Math.PI });
      awayFromSpawn = false;
    }

    CONTROLS.input = input;
    CONTROLS.target = holding ? null : below ? mazeWay(live.seal, live.target) : follow(live.seal, live.target, t);
    if (!below && live.target && !holding && !CONTROLS.target) cancelTravel(live); // the route was given up
    CONTROLS.boost = live.boost;

    WORLD.time = BELOW_WORLD.time = t; // the domain's vents keep the same clock
    WORLD.places = live.travelTo ? null : PLACES; // a list trip does not slow past other docks
    WORLD.fountainSeen = live.seen.has(FOUNTAIN_TRAVEL.seenId); // the fountain's fast travel is armed once its arrival has played
    WORLD.hold = Boolean(holding); // an arrival hold: penguin bumps and bites wait (snack.js)
    WORLD.arriving = Boolean(arrival.id); // the whole arrival: TNT fuses wait (lib/world/toys.js)
    // While a cutscene holds the seal it stays put: no river current or
    // leftover momentum carrying it away from the scene staged around it
    // (the owner: the awakening's aura drifted off the seal in the river).
    if (holding) {
      live.seal.vx = 0;
      live.seal.vz = 0;
      live.seal.speed = 0;
    }
    // Fixed small steps so a slow frame cannot tunnel the seal through a wall.
    // Nothing is drawn until the programs are linked, so nothing moves and the boot keeps the main thread.
    let remaining = holding || !ui.linked ? 0 : Math.min(delta, 0.1);
    while (remaining > 0) {
      const dt = Math.min(remaining, 1 / 120);
      stepSeal(live.seal, CONTROLS, dt, below ? BELOW_WORLD : WORLD);
      remaining -= dt;
    }

    const seal = live.seal;
    if (seal.bursts !== seenBursts) {
      seenBursts = seal.bursts;
      if (!below) live.geyser.burstAt = t; // the geyser erupts as it throws the seal; a vent is not the geyser
    }
    if (live.target && Math.hypot(live.target.x - seal.x, live.target.z - seal.z) < 0.3 && seal.speed < 0.3) {
      live.target = null;
    }

    // The radiation clock: which area the seal is in and when it crossed.
    // Spawning straight into one (?spawn=, the first second) mutates
    // without the show.
    const district = districtAt(seal.x, seal.z);
    const radId = district?.radiation ? district.id : null; // the igloo is neutral
    if (radId !== live.rad.id) {
      live.rad.id = radId;
      if (district) live.rad.color = district.radiation;
      live.rad.start = t < 1.5 ? -100 : t;
    }

    // THE LOOP's win: held back while an arrival plays or a panel is open, then raised.
    if (seal.wins !== seenWins && ui.started && !ui.open && !ui.list && !arrival.id && !mustFinish(seal)) {
      seenWins = seal.wins;
      if (loopWinAllowed()) {
        try {
          sessionStorage.setItem(WIN_KEY, "1");
        } catch {
          /* no storage */
        }
        live.loopWin.at = t;
        arrival.id = AWAKENING.id;
        arrival.start = t;
        arrival.keys = new Set(live.keys);
        arrival.target = live.target;
        arrival.stick = live.stick;
        arrival.skip = false;
        setUi({ cutscene: AWAKENING.id });
      }
    }

    const near = nearestPlace(seal, places)?.id ?? null;
    if (near !== ui.near) setUi({ near });
    // The arrival is a proximity event: it fires as the seal comes within
    // APPROACH_REACH of a place, before the dock and before a tapped
    // building's panel opens. The place the seal spawns beside (the first
    // 1.5 s, ?spawn= stills) is marked seen without playing; after that a
    // place only counts as seen once its arrival has actually started, so an
    // open panel or another arrival never burns it. With no cutscene to play
    // (?hud=off, for captures) nothing fires and nothing is burnt.
    // On a list trip (live.travelTo) only the chosen place's scene may fire,
    // seen or not; every other approach is skipped and left unseen.
    const tp = live.travelTo ? PLACE_BY_ID[live.travelTo] : null;
    if (live.travelTo && !tp) live.travelTo = null;
    const inReach = tp ? Math.hypot(seal.x - tp.x, seal.z - tp.z) - tp.radius - MOTION.sealRadius < APPROACH_REACH : false;
    const near0 = gateApproach(live.travelTo, playsAs(nearestUnseen(seal, places)?.id ?? null), inReach, playsAs);
    const approach = near0 && cutsceneMode(near0) ? near0 : null;
    if (live.travelTo && inReach && !approach) live.travelTo = null; // no scene to play: the trip ends
    // films also wait while the first echo says hello and while it leads the way home; the igloo's own two, until the first catch
    const first = story.caught.length ? null : echoes[0], chasing = Boolean(echoes[0].phase) || way.run || besideEcho(seal, first);
    const held = ui.started && !below && (filmsHeld(bed, seal, first) || chasing || Boolean(first && approach === "home"));
    if (held) Object.assign(live.arrivalPos, { x: seal.x, z: seal.z });
    if (approach && ui.started && !live.seen.has(approach) && t <= 1.5) {
      seeAll(approach);
      saveSeen();
    } else if (approach && ui.started && (live.travelTo || (!held && !live.seen.has(approach))) && !ui.open && !crossing() && !arrival.id && !mustFinish(seal) && t - live.lastArrivalEnd > 6 && Math.hypot(seal.x - live.arrivalPos.x, seal.z - live.arrivalPos.z) >= 12) {
      if (live.travelTo) {
        for (const g of GROUP.get(approach) ?? [approach]) live.seen.delete(g);
        live.travelTo = null;
      }
      seeAll(approach);
      saveSeen();
      arrival.id = approach;
      arrival.start = t;
      arrival.keys = new Set(live.keys);
      arrival.target = live.target;
      arrival.stick = live.stick;
      arrival.skip = false;
      setUi({ cutscene: approach });
    }

    // The seal's own play (the Tensura card, on the SEAL SEAL statue): it fires once a session, when the seal comes home to the plinth after a walk.
    const homeGap = Math.hypot(seal.x - SPAWN.x, seal.z - SPAWN.z);
    if (homeGap > 16) awayFromSpawn = true;
    if (awayFromSpawn && homeGap < 4 && !first && !chasing && cutsceneMode(SPAWN_PLAY) && ui.started && !live.travelTo && !live.seen.has(SPAWN_PLAY) && !ui.open && !crossing() && !arrival.id && !mustFinish(seal) && t - live.lastArrivalEnd > 4) {
      awayFromSpawn = false;
      seeAll(SPAWN_PLAY);
      saveSeen();
      arrival.id = SPAWN_PLAY;
      arrival.start = t;
      arrival.keys = new Set(live.keys);
      arrival.target = live.target;
      arrival.stick = live.stick;
      arrival.skip = false;
      setUi({ cutscene: SPAWN_PLAY });
    }

    // A building that was clicked opens itself once the seal has arrived,
    // after its arrival has played.
    if (live.pendingOpen && !crossing() && !arrival.id && near === live.pendingOpen && seal.speed < 1.2) {
      setUi({ open: near });
      live.pendingOpen = null;
      live.travelTo = null;
    }
  }, -1.5);
  return null;
}

// ?debug: scripts/cutscene-smoke.mjs drives every arrival through this.
if (typeof window !== "undefined" && /[?&]debug\b/.test(window.location.search)) window.__replay = replayArrival;

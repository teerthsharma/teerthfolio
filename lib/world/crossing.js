// Between the island and the Underside. The way down is a Yes to the head statue in the hideout, which asks any pup that comes
// near, or SEAL typed at the hideout; the way up is Weddell's breathing hole, for a seal that sits still on it. The first walk
// each way is a baked film, later ones the iris (ui.crossing, app/globals.css); under either the seal is set down on the other side.

import { replayArrival } from "../../components/world/replay.js";
import { engineActive } from "../anime/live.js";
import { FILMS } from "../film/films.js";
import { ARRIVE, ORIGIN, WAY_BACK, setBack } from "./below.js";
import { HIDEOUT, STATUES } from "./hideout.js";
import { dockPoint } from "./places.js";
import { getUi, live, setUi } from "./store.js";
import { complete, mark, story } from "./story.js";

const STILL = 1.1; // s on the spot before it goes
const SHUT = 0.75; // s, the iris closing
const WAIT = 12; // s at most for the Underside to be built
const NEAR = 1.5; // m from the centre of the hole
const ASK = 4.6; // m from the head statue: it asks
const GONE = 7; // m from the hall's centre: told No, it asks again only after this
const REPLY = 2; // s the statue's answer to a No stays up
const WORD = "seal", HEARD = 30; // typed within this many m of the hall, the word goes down unasked
const { hall } = HIDEOUT;

let still = 0;
let armed = true; // set down on a way through, the seal must step off it before it works again
let cross = null; // { down, place, start, over, film, age }
let quiet = null; // the statue holds its question until the pup has "stepped" off it, or, told No, has left the hall ("gone")
let until = 0;

export function carry(x, z) {
  const s = live.seal;
  live.moved.x += x - s.x;
  live.moved.z += z - s.z;
  s.x = x;
  s.z = z;
}

// `place`: where on the other side; without one, the way through itself.
export function crossTo(down, place, t) {
  if (cross) return;
  cross = { down, place, start: t, over: false, film: null, age: 0 };
  Object.assign(live, { target: null, travelTo: null, pendingOpen: null, stick: null }); // a click made on the side being left
  const id = down ? "crossing" : "crossing-up"; // a list pick comes out somewhere else than the film ends, so it takes the iris
  if (!place && !(down ? story.below : story.up) && engineActive(id, getUi().engineFail) && replayArrival(id)) cross.film = id;
  setUi({ crossing: cross.film ? null : down ? "down" : "up", open: null, list: false, started: true, near: null, ask: null, word: false });
}
export const crossing = () => cross !== null;

function over() {
  const { down, place } = cross;
  const at = place ? dockPoint(place) : down ? { x: ORIGIN.x + ARRIVE.x, z: ORIGIN.z + ARRIVE.z } : hall;
  carry(at.x, at.z);
  Object.assign(live.seal, { vx: 0, vz: 0, speed: 0, heading: place || down ? Math.PI : 0, water: 0, climb: 0, flight: 0, air: 0, ride: 0, rideY: 0, ridePitch: 0, fnFlight: false });
  armed = false;
  Object.assign(live, { target: null, travelTo: null, pendingOpen: place?.id ?? null }); // a click as the iris closed was the old side's
  if (!story.below) mark({ below: true }); // every way down or up: a visit that began below counts too
  if (!down && !story.up) mark({ up: true });
  if (!down) quiet = "step"; // come up onto the cloud: not asked until it has stepped away and back
  setUi({ below: down });
  cross.over = true;
}

// the film gives up its hold on the pup, and the iris takes over from where the crossing is
function toIris(t, way) {
  if (live.arrival.id === cross.film) live.arrival.len = 0;
  Object.assign(cross, { film: null, start: t });
  setUi({ crossing: way });
}

// the world changes under the film while it covers the screen; a film that cannot get it there hands over to the iris
function stepFilm(t, dt) {
  const { film: id, down } = cross, { home, dur, world } = FILMS[id];
  const playing = live.arrival.id === id, at = live.film?.id === id ? live.film.t : null; // a still writes no clock
  cross.age += dt;
  if (!cross.over) {
    if (playing && live.engineCover && (at === null || at >= world)) over();
    else if (!playing || getUi().engineFail?.[id] || cross.age > dur + 5) toIris(t, down ? "down" : "up");
    if (!cross.over) return;
  }
  live.sink = 0;
  // skipped, or thinning, over an Underside not yet built: the iris shuts at once
  if (down && !live.belowReady && (!playing || !live.engineCover || at >= home)) toIris(t, "shut");
  else if (!playing) cross = null;
}

export function answerSoul(yes, t) {
  if (getUi().ask !== "ask") return;
  if (yes) return crossTo(true, null, t);
  quiet = "gone";
  until = t + REPLY;
  setUi({ ask: "no" });
}

let typed = "";
export function spell(text, t) {
  typed = (typed + text.toLowerCase()).slice(-WORD.length);
  const s = live.seal, ui = getUi();
  if (typed !== WORD || !ui.started || ui.below || live.arrival.id || live.finale !== null || Math.hypot(s.x - hall.x, s.z - hall.z) > HEARD) return;
  typed = "";
  crossTo(true, null, t);
}

// ui.ask: null, "ask" while the statue's question is up, "no" while it answers a refusal
function stepAsk(t, ui) {
  const s = live.seal, far = Math.hypot(s.x - STATUES[0][0], s.z - STATUES[0][1]), off = Math.hypot(s.x - hall.x, s.z - hall.z);
  if ((quiet === "step" && far > ASK) || (quiet === "gone" && off > GONE)) quiet = null;
  const busy = !ui.started || ui.below || ui.open || ui.list || ui.settings || cross || live.arrival.id || live.travelTo || live.pendingOpen
    || live.finale !== null || (complete() && !story.finale); // the finale cannot play below, so it comes first
  const word = ui.word && !busy && off <= GONE;
  let ask = null;
  if (!busy && ui.ask === "no") ask = t < until ? "no" : null;
  else if (!busy && !live.filmUp && !quiet && !word && far <= (ui.ask ? ASK + 0.4 : ASK)) ask = "ask";
  if (ask !== ui.ask || word !== ui.word) setUi({ ask, word });
}

export function stepCrossing(t, dt) {
  const s = live.seal, ui = getUi();
  const to = ui.below ? WAY_BACK : hall;
  const d = Math.hypot(s.x - to.x, s.z - to.z);
  live.door += ((!ui.below && d < 11 ? 1 : 0) - live.door) * (1 - Math.exp(-1.6 * dt));
  stepAsk(t, ui);
  if (cross?.film) { still = 0; stepFilm(t, dt); return; }
  if (cross) {
    live.sink = Math.min(1, 0.4 + (0.6 * (t - cross.start)) / SHUT);
    if (!cross.over) { if (t - cross.start >= SHUT) over(); return; }
    if (cross.down && !live.belowReady && t - cross.start < WAIT) return;
    cross = null;
    still = 0;
    setUi({ crossing: null });
    return;
  }
  if (ui.below) {
    const dx = setBack(s.x - ORIGIN.x), dz = setBack(s.z - ORIGIN.z);
    if (dx || dz) {
      if (live.target) live.target = { x: live.target.x + dx, z: live.target.z + dz };
      carry(s.x + dx, s.z + dz);
    }
  }
  if (d > NEAR + 0.6) armed = true;
  const sitting = ui.below && armed && ui.started && d < NEAR && s.speed < 0.5 && !ui.open && !ui.list && !live.arrival.id && !live.travelTo;
  still = sitting ? still + dt : Math.max(0, still - 2 * dt);
  live.sink = (0.4 * Math.min(still, STILL)) / STILL;
  if (still >= STILL) crossTo(false, null, t);
}

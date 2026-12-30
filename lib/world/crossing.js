// Between the island and the Underside. The way down is the red cloud in the hideout, once it is open (story.js); the way up is
// Weddell's breathing hole. A seal that sits still on either goes through: the iris shuts (ui.crossing, app/globals.css), the seal
// is set down on the other side, and the iris opens when that side can be drawn.

import { ARRIVE, ORIGIN, WAY_BACK, setBack } from "./below.js";
import { HIDEOUT } from "./hideout.js";
import { dockPoint } from "./places.js";
import { getUi, live, setUi } from "./store.js";
import { complete, doorOpen, mark, story } from "./story.js";

const STILL = 1.1; // s on the spot before it goes
const SHUT = 0.75; // s, the iris closing
const WAIT = 12; // s at most for the Underside to be built
const NEAR = 1.5; // m from the centre of the cloud or the hole
const { hall } = HIDEOUT;

let still = 0;
let armed = true; // set down on a way through, the seal must step off it before it works again
let cross = null; // { down, place, start, over }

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
  cross = { down, place, start: t, over: false };
  Object.assign(live, { target: null, travelTo: null, pendingOpen: null, stick: null });
  setUi({ crossing: down ? "down" : "up", open: null, list: false, started: true, near: null });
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
  setUi({ below: down });
  cross.over = true;
}

export function stepCrossing(t, dt) {
  const s = live.seal, ui = getUi();
  const to = ui.below ? WAY_BACK : hall;
  const d = Math.hypot(s.x - to.x, s.z - to.z);
  const open = ui.below || doorOpen();
  live.door += ((!ui.below && open && d < 11 ? 1 : 0) - live.door) * (1 - Math.exp(-1.6 * dt));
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
  // on the island the cloud waits for the ring's finale (story.js stepFinale), which cannot play below
  const finale = !ui.below && (live.finale !== null || (complete() && !story.finale));
  const sitting = armed && open && ui.started && !finale && d < NEAR && s.speed < 0.5 && !ui.open && !ui.list && !live.arrival.id && !live.travelTo && (ui.below || live.door > 0.7);
  still = sitting ? still + dt : Math.max(0, still - 2 * dt);
  live.sink = (0.4 * Math.min(still, STILL)) / STILL;
  if (still >= STILL) crossTo(!ui.below, null, t);
}

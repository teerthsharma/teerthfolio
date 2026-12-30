// A trip picked from the Projects list: the seal is immune to every dock's
// arrival on the way, and only the chosen project's cutscene plays at the end.
// live.travelTo is that project's id; null means normal play.

// Which arrival may start this frame. Normal play: the proximity one. On a
// trip: nothing until the target is in reach, then the target's scene.
export const gateApproach = (travelTo, approach, targetInReach, playsAs) => (travelTo ? (targetInReach ? playsAs(travelTo) : null) : approach);

// No proximity film until the pup has once been WAKE_M from where it woke: the first key press never opens one. Nor
// within CHASE_M of `first`, the echo a visitor is still to catch.
// `bed` is the visit's own, empty at first. Films asked for (a trip, the statue's play, the letter) do not ask here.
const WAKE_M = 20, CHASE_M = 14;
export const besideEcho = (seal, first) => Boolean(first?.on) && Math.hypot(first.x - seal.x, first.z - seal.z) < CHASE_M;
export function filmsHeld(bed, seal, first = null) {
  bed.x ??= seal.x;
  bed.z ??= seal.z;
  bed.left ||= Math.hypot(seal.x - bed.x, seal.z - bed.z) >= WAKE_M;
  return !bed.left || besideEcho(seal, first);
}

// A key pressed after the showcase began (not one still held from before it),
// or the HUD's Skip chip, skips it. A key let go leaves the snapshot, so
// pressing it again counts. Taps and drags on the world do not: on a touch
// screen they are how the visitor walks, so they would end every arrival a
// moment after it began.
export function freshInput(arrival, keys, t) {
  if (arrival.id === "crossing" && t - arrival.start < 1) for (const k of keys) arrival.keys.add(k); // the rest of a typed SEAL
  for (const k of arrival.keys) if (!keys.has(k)) arrival.keys.delete(k);
  for (const k of keys) if (!arrival.keys.has(k)) return true;
  return arrival.skip;
}

// Fresh key, stick or tap: the visitor takes the wheel.
export function cancelTravel(live) {
  live.travelTo = null;
  live.target = null;
  live.pendingOpen = null;
}

// A click or tap on the ground, on either side of the ice: the seal swims there.
export function walkTo(live, point) {
  cancelTravel(live);
  live.target = { x: point.x, z: point.z };
}

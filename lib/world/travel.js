// A trip picked from the Projects list: the seal is immune to every dock's
// arrival on the way, and only the chosen project's cutscene plays at the end.
// live.travelTo is that project's id; null means normal play.

// Which arrival may start this frame. Normal play: the proximity one. On a
// trip: nothing until the target is in reach, then the target's scene.
export const gateApproach = (travelTo, approach, targetInReach, playsAs) => (travelTo ? (targetInReach ? playsAs(travelTo) : null) : approach);

// A key pressed after the showcase began (not one still held from before it),
// or the HUD's Skip chip, skips it. A key let go leaves the snapshot, so
// pressing it again counts. Taps and drags on the world do not: on a touch
// screen they are how the visitor walks, so they would end every arrival a
// moment after it began.
export function freshInput(arrival, keys) {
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

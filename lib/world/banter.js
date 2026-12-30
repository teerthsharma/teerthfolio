// BANTER: what bystanders say as the pup goes by (data/banter.json, said as written), and a word from a woken statue in the
// hideout. Pure: stepBanter holds the rules, layBubble finds the bubble room; components/world/life/Banter.jsx draws and sounds them.

import data from "../../data/banter.json" with { type: "json" };
import { ECHOES } from "./echoes.js";
import { STATUES } from "./hideout.js";
import { PLACE_BY_ID } from "./places.js";
import { OPEN_AT } from "./story.js";

export const WAIT = 3; // s near a place before its first exchange
export const GAP = 25; // s before its next
export const EARSHOT = 14; // m from a place: its two speakers stand within this
export const PUP_LINES = data.pup;
const NEAR = 7; // m past a place's edge that the pup still hears it
const LEFT = 6; // m past that, an exchange is dropped
const ROOM = 2; // s a line waits for room for its bubble

export const upFor = (text) => Math.max(1.4, 0.06 * text.length);
export const voiceOf = ({ lines, i }) => (i === lines.length - 1 && PUP_LINES.includes(lines[i]) ? "pup" : i % 2 ? "b" : "a");

const PLACES = Object.entries(data.lines).flatMap(([id, lines]) => (PLACE_BY_ID[id] ? [{ id, at: PLACE_BY_ID[id], reach: PLACE_BY_ID[id].radius + NEAR, lines }] : []));
const MUTTERS = STATUES.map(([x, z], seat) => ({ id: `statue-${seat}`, statue: seat, at: { x, z }, reach: 2.8, lines: [[ECHOES[seat].say]] }));
export function spotsFor({ below, caught, speed }) { // three catches wake the statues' tongues, for a pup that sits
  const places = PLACES.filter((s) => (s.at.section === "below") === below);
  return !below && caught.length >= OPEN_AT && speed < 0.8 ? [...places, ...caught.map((seat) => MUTTERS[seat])] : places;
}

export const createBanter = () => ({ near: null, since: 0, talk: null, had: {}, quiet: {}, spent: {} });

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const hushed = (ui, live, chased) => Boolean(!ui.started || !ui.ready || ui.cutscene || ui.beat || ui.open || ui.list || ui.settings || ui.crossing || live.film || live.arrival.id || live.travelTo || live.pendingOpen || live.finale !== null || chased);

export function drop(b, t) { // off without being counted; a place nobody saw speak only waits its few seconds again
  const k = b.talk;
  if (!k) return;
  b.had[k.spot.id] -= 1;
  if (k.heard) b.quiet[k.spot.id] = t + GAP;
  else b.since = t;
  b.talk = null;
}

// The exchange being said, { spot, lines, i, until }, or null. `laid`: its line's bubble is on screen, which starts its clock.
export function stepBanter(b, t, pup, spots, busy, laid = false, ready = () => true) {
  let spot = null, deep = 1;
  if (!busy) for (const s of spots) if (far(pup, s.at) / s.reach < deep) [spot, deep] = [s, far(pup, s.at) / s.reach];
  if (b.near !== (spot?.id ?? null)) Object.assign(b, { near: spot?.id ?? null, since: t });
  for (const [id, s] of Object.entries(b.spent)) if (far(pup, s.at) >= s.reach) delete b.spent[id];
  const k = b.talk;
  if (k) {
    if (laid && k.until === null) Object.assign(k, { until: t + upFor(k.lines[k.i]), heard: true });
    const heard = !busy && far(pup, k.spot.at) < k.spot.reach + LEFT;
    if (heard && (k.until === null ? t - k.from < ROOM : t < k.until)) return k;
    if (heard && k.until !== null && k.i + 1 < k.lines.length) return Object.assign(k, { i: k.i + 1, until: null, from: t });
    if (!k.heard || (heard && k.until === null)) drop(b, t);
    else {
      if (!(b.had[k.spot.id] % k.spot.lines.length)) b.spent[k.spot.id] = k.spot; // all said: not again until the pup has been away
      b.quiet[k.spot.id] = t + GAP;
      b.talk = null;
    }
  }
  if (!spot || t - b.since < WAIT || t < (b.quiet[spot.id] ?? 0) || b.spent[spot.id] || !ready(spot)) return null;
  const n = b.had[spot.id] ?? 0; // in turn, so none comes again before the rest have been said
  b.had[spot.id] = n + 1;
  return (b.talk = { spot, lines: spot.lines[n % spot.lines.length], i: 0, until: null, from: t, heard: false });
}

// The two who speak at a place, either side of the way in, [dx, dz past its radius]. A lab's lamps, sign and bench flank its door.
const APART = {
  "spawn-seal": [[3.4, -2.8], [4.4, -3.6]], // beside the plinth, right of the pup: in the first picture on a phone too
  "pr-highway-3244": [[-2.4, 6.8], [3.1, 5.5]], // its dock is on the roundabout's road: they stand on the snow south of it
  "pr-tensorflow-124410": [[-0.9, 0.7], [2.9, 0.7]], // east of the dock: a signpost stands before the west side
};
export function gossipAt(at, side) {
  const [dx, dz] = APART[at.id]?.[side] ?? (at.section === "lab" ? [side ? 1.5 : -1.5, 1.5] : [side ? 1.9 : -1.9, 0.7]);
  return { x: at.x + dx, z: at.z + at.radius + dz };
}

// A bubble w by h for a head at (x, y) on a vw by vh screen: over it, else higher or aside, never on `avoid`; null: no room.
export function layBubble(x, y, w, h, vw, vh, avoid) {
  for (const [dx, dy] of [[0, 0], [0, -h], [18 - w / 2, 0], [w / 2 - 18, 0], [-0.9 * w, 0], [0.9 * w, 0]]) {
    const left = Math.max(8, Math.min(vw - w - 8, x - w / 2 + dx)), top = y - h - 12 + dy;
    if (top < 8 || top + h > vh - 8) continue;
    if (avoid.some((r) => left < r.right && left + w > r.left && top < r.bottom && top + h > r.top)) continue;
    return { left, top, tail: Math.max(16, Math.min(w - 16, x - left)) };
  }
  return null;
}

// BANTER: what bystanders say as the pup goes by (data/banter.json, said as written), and a word from a woken statue in the
// hideout. Pure: stepBanter holds the rules, layBubble finds the bubble room; components/world/life/Banter.jsx draws and sounds them.

import data from "../../data/banter.json" with { type: "json" };
import { TROLL_BRIDGE } from "./bridges.js";
import { ECHOES } from "./echoes.js";
import { STATUES } from "./hideout.js";
import { PLACE_BY_ID } from "./places.js";

export const WAIT = 3; // s near a place before its first exchange
export const GAP = 25; // s before its next
export const EARSHOT = 14; // m from a place: its two speakers stand within this
export const PUP_LINES = data.pup;
const NEAR = 7; // m past a place's edge that the pup still hears it
const LEFT = 6; // m past that, an exchange is dropped
const TONGUES = 3; // echoes home before the statues speak
const ROOM = 2; // s a line waits for room for its bubble

export const upFor = (text) => Math.max(1.4, 0.06 * text.length);
export const voiceOf = ({ lines, i }) => (i === lines.length - 1 && PUP_LINES.includes(lines[i]) ? "pup" : i % 2 ? "b" : "a");

const PLACES = Object.entries(data.lines).flatMap(([id, lines]) => (PLACE_BY_ID[id] ? [{ id, at: PLACE_BY_ID[id], reach: PLACE_BY_ID[id].radius + NEAR, lines }] : []));
export const TROLL_SPOT = { id: "troll", troll: true, at: { x: TROLL_BRIDGE.x, z: TROLL_BRIDGE.z }, reach: 16, wait: 0, lines: data.troll };
const MUTTERS = STATUES.map(([x, z], seat) => ({ id: `statue-${seat}`, statue: seat, at: { x, z }, reach: 2.8, lines: [[ECHOES[seat].say]] }));
export function spotsFor({ below, caught, speed }) { // three catches wake the statues' tongues, for a pup that sits
  const places = PLACES.filter((s) => (s.at.section === "below") === below);
  return !below && caught.length >= TONGUES && speed < 0.8 ? [...places, ...caught.map((seat) => MUTTERS[seat])] : places;
}

export const createBanter = () => ({ near: {}, talk: null, had: {}, quiet: {}, spent: {} }); // near: since when, by place

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const hushed = (ui, live, chased) => Boolean(!ui.started || !ui.ready || ui.cutscene || ui.beat || ui.open || ui.list || ui.settings || ui.crossing || ui.ask || live.film || live.arrival.id || live.travelTo || live.pendingOpen || live.finale !== null || chased);

export function drop(b, t) { // off without being counted; a place nobody saw speak only waits its few seconds again
  const k = b.talk;
  if (!k) return;
  b.had[k.spot.id] -= 1;
  if (k.heard) b.quiet[k.spot.id] = t + GAP;
  else b.near[k.spot.id] = t;
  b.talk = null;
}

// The exchange being said, { spot, lines, i, until }, or null. `laid`: its line's bubble is on screen, which starts its clock.
export function stepBanter(b, t, pup, spots, busy, laid = false, ready = () => true) {
  const about = busy ? [] : spots.filter((s) => far(pup, s.at) < s.reach);
  b.near = Object.fromEntries(about.map((s) => [s.id, b.near[s.id] ?? t]));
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
      Object.assign(b, { talk: null, near: {} });
    }
  }
  // the nearest of those that can talk now
  const spot = about.filter((s) => t - (b.near[s.id] ?? t) >= (s.wait ?? WAIT) && t >= (b.quiet[s.id] ?? 0) && !b.spent[s.id] && ready(s)).sort((p, q) => far(pup, p.at) / p.reach - far(pup, q.at) / q.reach)[0];
  if (!spot) return null;
  const n = b.had[spot.id] ?? 0; // in turn, so none comes again before the rest have been said
  b.had[spot.id] = n + 1;
  return (b.talk = { spot, lines: spot.lines[n % spot.lines.length], i: 0, until: null, from: t, heard: false });
}

// The two who speak at a place, either side of the way in, [dx, dz past its radius]. A lab's lamps, sign and bench flank its door.
const APART = {
  "spawn-seal": [[1.6, 0.6], [2.6, 0.25]], // on the snow before the plinth: whole in the first picture on a phone too
  "pr-highway-3244": [[3.1, 5.5], [4.9, 6.2]], // its dock is on the roundabout's road: they stand on the snow east of it
  "pr-tensorflow-124410": [[-0.9, 0.7], [2.9, 0.7]], // east of the dock: a signpost stands before the west side
};
// a number of its own for each place, so no two pairs stand alike
export const quirk = (id, k = 1) => (([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) * k) % 997) / 997;
export function gossipAt(at, side) {
  const near = side ? 0.6 * quirk(at.id) : 0, fore = side ? 0.4 * quirk(at.id, 7) : 0;
  const [dx, dz] = APART[at.id]?.[side] ?? (at.section === "lab" ? [side ? 1.5 - near : -1.5, 1.5 + fore] : [side ? 1.9 - near : -1.9, 0.7 + fore]);
  return { x: at.x + dx, z: at.z + at.radius + dz };
}

// A bubble w by h for a head at (x, y) on a vw by vh screen: over it, else higher or aside, else over what is in the way, never on
// `avoid`; null: no room.
// `last`: the spot it had a frame ago, tried first.
export function layBubble(x, y, w, h, vw, vh, avoid, last = 0) {
  const spots = [[0, 0], [0, -h], [18 - w / 2, 0], [w / 2 - 18, 0], [-0.9 * w, 0], [0.9 * w, 0]];
  for (const n of [last, 0, 1, 2, 3, 4, 5, 6]) {
    const [dx, dy] = spots[n] ?? spots[0];
    const left = Math.max(8, Math.min(vw - w - 8, x - w / 2 + dx)), inWay = () => avoid.find((r) => left < r.right && left + w > r.left && top < r.bottom && top + h > r.top);
    let top = y - h - 12 + dy;
    if (n === 6) for (let r; top >= 8 && (r = inWay()); ) top = r.top - h - 6;
    if (top < 8 || top + h > vh - 8 || inWay()) continue;
    return { n, left, top, tail: Math.max(16, Math.min(w - 16, x - left)) };
  }
  return null;
}

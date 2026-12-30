// BANTER: what bystanders say as the pup goes by (data/banter.json, said as written), and a word from a woken statue in the
// hideout. Pure: stepBanter holds the rules, layBubble finds the bubble room; components/world/life/Banter.jsx draws and sounds them.

import data from "../../data/banter.json" with { type: "json" };
import { ECHOES } from "./echoes.js";
import { STATUES } from "./hideout.js";
import { PLACE_BY_ID } from "./places.js";
import { OPEN_AT } from "./story.js";

export const WAIT = 3; // s near a place before its first exchange
export const GAP = 25; // s before its next
export const EARSHOT = 14; // m from a place: a penguin this near speaks for it
export const PUP_LINES = data.pup;
const NEAR = 7; // m past a place's edge that the pup still hears it
const LEFT = 6; // m past that, an exchange is dropped

export const upFor = (text) => Math.max(1.4, 0.06 * text.length);
export const voiceOf = ({ lines, i }) => (i === lines.length - 1 && PUP_LINES.includes(lines[i]) ? "pup" : i % 2 ? "b" : "a");

const PLACES = Object.entries(data.lines).flatMap(([id, lines]) => (PLACE_BY_ID[id] ? [{ id, at: PLACE_BY_ID[id], reach: PLACE_BY_ID[id].radius + NEAR, lines }] : []));
const MUTTERS = STATUES.map(([x, z], seat) => ({ id: `statue-${seat}`, statue: seat, at: { x, z }, reach: 2.8, wait: 2, lines: [[ECHOES[seat].say]] }));
export function spotsFor({ below, caught, speed }) { // three catches wake the statues' tongues, for a pup that sits
  const places = PLACES.filter((s) => (s.at.section === "below") === below);
  return !below && caught.length >= OPEN_AT && speed < 0.8 ? [...places, ...caught.map((seat) => MUTTERS[seat])] : places;
}

export const createBanter = () => ({ near: null, since: 0, talk: null, had: {}, quiet: {} });

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function stepBanter(b, t, pup, spots, busy) { // the exchange being said, { spot, lines, i, until }, or null
  let spot = null, deep = 1;
  if (!busy) for (const s of spots) if (far(pup, s.at) / s.reach < deep) [spot, deep] = [s, far(pup, s.at) / s.reach];
  if (b.near !== (spot?.id ?? null)) Object.assign(b, { near: spot?.id ?? null, since: t });
  const k = b.talk;
  if (k) {
    const heard = !busy && far(pup, k.spot.at) < k.spot.reach + LEFT;
    if (heard && t < k.until) return k;
    if (heard && k.i + 1 < k.lines.length) {
      k.until = t + upFor(k.lines[++k.i]);
      return k;
    }
    b.quiet[k.spot.id] = t + GAP;
    b.talk = null;
  }
  if (!spot || t - b.since < (spot.wait ?? WAIT) || t < (b.quiet[spot.id] ?? 0)) return null;
  const n = b.had[spot.id] ?? 0; // in turn, so none comes again before the rest have been said
  b.had[spot.id] = n + 1;
  const lines = spot.lines[n % spot.lines.length];
  return (b.talk = { spot, lines, i: 0, until: t + upFor(lines[0]) });
}

export const gossipAt = (at, side) => ({ x: at.x + (side ? 1.9 : -1.9), z: at.z + at.radius + 0.7 }); // an Underside place's two small seals, either side of the way in

export const voices = (at, penguins) => penguins.filter((p) => !p.gone && !p.edible && far(p, at) < EARSHOT).sort((a, b) => far(a, at) - far(b, at));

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

// THE TWELFTH SEAT (docs/design/2026-12-30-the-twelfth-seat-design.md): the eleven stone seals in the hideout are the pup's earlier
// returns, each with an echo loose on the island. A caught echo lights its seat; OPEN_AT of them open the red cloud, all SEATS
// of them fill the gap in the ring. Pure but for the one key it keeps in localStorage.

export const SEATS = 11;
export const OPEN_AT = 3;
const KEY = "seal:story";

export const FINALE = 6.4; // s the whole ring's finale runs (components/world/life/Finale.jsx)

export const story = { caught: [], below: false, up: false, letter: false, finale: false, hall: false, maze: 0 }; // seats in the order lit; Underside reached; come back up; letter opened; finale played; the pup has stood in the hall; mazes cleared (maze.js)

export const lit = (seat) => story.caught.includes(seat);
export const doorOpen = () => story.below || story.caught.length >= OPEN_AT;
export const complete = () => story.caught.length === SEATS;

// what a stored string means, whatever is in it
export function parse(text) {
  let raw = null;
  try { raw = JSON.parse(text ?? "null"); } catch { /* not ours: start again */ }
  const caught = Array.isArray(raw?.caught) ? [...new Set(raw.caught)].filter((n) => Number.isInteger(n) && n >= 0 && n < SEATS) : [];
  return { caught, below: raw?.below === true, up: raw?.up === true, letter: raw?.letter === true, finale: raw?.finale === true, hall: raw?.hall === true, maze: Number.isInteger(raw?.maze) && raw.maze > 0 ? raw.maze : 0 };
}

let shortcut = false; // ?echoes=n: this page's story is made up, so it is never written
export function mark(patch) {
  Object.assign(story, patch);
  if (shortcut) return;
  try { localStorage.setItem(KEY, JSON.stringify(story)); } catch { /* no storage: the story lasts the page */ }
}
export function light(seat) {
  if (seat < 0 || seat >= SEATS || lit(seat)) return false;
  mark({ caught: [...story.caught, seat] });
  return true;
}

// One frame of the finale: `t` is the seconds of it that have played, null while it does not. It waits for a free pup, holds
// while the pup is not, and is written down as it starts so it plays once. Reduced motion skips to what stays.
export function stepFinale(t, dt, free, reduced = false) {
  if (!free) return t;
  if (t !== null) return t + dt < FINALE ? t + dt : null;
  if (!complete() || story.finale) return null;
  mark({ finale: true });
  return reduced ? null : 0;
}

if (typeof window !== "undefined") {
  try {
    Object.assign(story, parse(localStorage.getItem(KEY)));
    // ?echoes=11: a capture's shortcut to a later chapter, never stored
    const n = Number(new URLSearchParams(window.location.search).get("echoes") ?? NaN);
    shortcut = n >= 0;
    if (shortcut) Object.assign(story, { caught: Array.from({ length: Math.min(SEATS, n) }, (_, i) => i), finale: n >= SEATS, hall: true });
  } catch { /* no storage */ }
}

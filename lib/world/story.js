// THE TWELFTH SEAT (docs/design/2026-12-30-the-twelfth-seat-design.md): the eleven stone seals in the hideout are the pup's earlier
// returns, each with an echo loose on the island. A caught echo lights its seat; OPEN_AT of them open the red cloud, all SEATS
// of them fill the gap in the ring. Pure but for the one key it keeps in localStorage.

export const SEATS = 11;
export const OPEN_AT = 3;
const KEY = "seal:story";

export const story = { caught: [], below: false, letter: false }; // seats in the order they were lit; the Underside was reached; the letter was opened

export const lit = (seat) => story.caught.includes(seat);
export const doorOpen = () => story.below || story.caught.length >= OPEN_AT;
export const complete = () => story.caught.length === SEATS;

// what a stored string means, whatever is in it
export function parse(text) {
  let raw = null;
  try { raw = JSON.parse(text ?? "null"); } catch { /* not ours: start again */ }
  const caught = Array.isArray(raw?.caught) ? [...new Set(raw.caught)].filter((n) => Number.isInteger(n) && n >= 0 && n < SEATS) : [];
  return { caught, below: raw?.below === true, letter: raw?.letter === true };
}

export function mark(patch) {
  Object.assign(story, patch);
  try { localStorage.setItem(KEY, JSON.stringify(story)); } catch { /* no storage: the story lasts the page */ }
}
export function light(seat) {
  if (seat < 0 || seat >= SEATS || lit(seat)) return false;
  mark({ caught: [...story.caught, seat] });
  return true;
}

if (typeof window !== "undefined") {
  try {
    Object.assign(story, parse(localStorage.getItem(KEY)));
    // ?echoes=11: a capture's shortcut to a later chapter, never stored
    const n = Number(new URLSearchParams(window.location.search).get("echoes") ?? NaN);
    if (n >= 0) Object.assign(story, { caught: Array.from({ length: Math.min(SEATS, n) }, (_, i) => i) });
  } catch { /* no storage */ }
}

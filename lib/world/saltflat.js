// The salt flat (E12, Uyuni) on the open west, and Warp's graph colouring played on it: hexagonal salt tiles over a brine bed.
// CELLS are the tiles and NEAR their adjacency; colouring() is the greedy wave.
import { heightAt } from "./terrain.js";

export const SITE = { x: -74, z: 6, r: 11 };
export const SIDE = 1.25;
export const COLOURS = ["#12c9b6", "#ff9f1c", "#f4437c", "#5a5cf0"];
const W = Math.sqrt(3) * SIDE;
const STEPS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];

const index = new Map();
export const CELLS = [];
for (let r = -8; r <= 8; r++) {
  for (let q = -12; q <= 12; q++) {
    const x = SITE.x + W * (q + r / 2);
    const z = SITE.z + 1.5 * SIDE * r;
    if (Math.hypot(x - SITE.x, z - SITE.z) > SITE.r - SIDE * 0.75) continue;
    index.set(`${q},${r}`, CELLS.length);
    CELLS.push({ q, r, x, z, y: heightAt(x, z) });
  }
}
export const NEAR = CELLS.map(({ q, r }) => STEPS.map(([a, b]) => index.get(`${q + a},${r + b}`)).filter((i) => i !== undefined));

export function cellAt(x, z) {
  const r = (z - SITE.z) / (1.5 * SIDE);
  const q = (x - SITE.x) / W - r / 2;
  let a = Math.round(q);
  let b = Math.round(r);
  const c = Math.round(-q - r);
  const da = Math.abs(a - q);
  const db = Math.abs(b - r);
  const dc = Math.abs(c + q + r);
  if (da > db && da > dc) a = -b - c;
  else if (db > dc) b = -a - c;
  return index.get(`${a},${b}`) ?? -1;
}

// Breadth-first from the seed, each cell taking the lowest colour no neighbour holds. Fills `out` so a new wave allocates nothing.
export function colouring(seed = 0, out = { colour: new Int8Array(CELLS.length), ring: new Int16Array(CELLS.length), order: new Int16Array(CELLS.length), rings: 0 }) {
  const { colour, ring, order } = out;
  colour.fill(-1);
  ring.fill(-1);
  order[0] = seed;
  ring[seed] = 0;
  for (let head = 0, tail = 1; head < tail; head++) {
    const i = order[head];
    let used = 0;
    for (const j of NEAR[i]) {
      if (colour[j] >= 0) used |= 1 << colour[j];
      if (ring[j] < 0) {
        ring[j] = ring[i] + 1;
        order[tail++] = j;
      }
    }
    let c = 0;
    while (used & (1 << c)) c++;
    colour[i] = c;
    out.rings = ring[i];
  }
  return out;
}

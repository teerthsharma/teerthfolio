// Warp's graph colouring played on the NVIDIA moat: hexagonal ice floes afloat on the ring's west to south-west stretch.
// CELLS are the floes and NEAR their adjacency; colouring() is the greedy wave.
import { LAND_COLLIDERS } from "./land.js";
import { MOAT } from "./river.js";

const { x: KX, z: KZ } = MOAT.ring;
export const SITE = { x: KX - 11.5, z: KZ + 4 }; // the lattice's origin, mid-field
export const SIDE = 0.95;
export const COLOURS = ["#12c9b6", "#ff9f1c", "#f4437c", "#5a5cf0"];
const W = Math.sqrt(3) * SIDE;
const STEPS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
const ICE = LAND_COLLIDERS.filter((c) => c.land === "moat");

function afloat(x, z) {
  const r = Math.hypot(x - KX, z - KZ);
  const turn = ((Math.atan2(z - KZ, x - KX) * 180) / Math.PI + 360) % 360; // 90 south, 180 west
  return x > KX - 14.5 && r > 9.1 && r < 14.9 && turn > 127 && turn < 203 && ICE.every((c) => Math.hypot(x - c.x, z - c.z) > c.radius + SIDE + 0.2);
}

const index = new Map();
export const CELLS = [];
for (let r = -9; r <= 9; r++) {
  for (let q = -12; q <= 12; q++) {
    const x = SITE.x + W * (q + r / 2);
    const z = SITE.z + 1.5 * SIDE * r;
    if (!afloat(x, z)) continue;
    index.set(`${q},${r}`, CELLS.length);
    CELLS.push({ q, r, x, z });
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

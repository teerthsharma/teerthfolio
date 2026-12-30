// The domain's ground: one cell per square metre, read alike by the floor's shader, the props, the map and the checks.

import { ARRIVE, BELOW_PLACES, BELOW_WORLD, ORIGIN, PERIOD, WAY_BACK, wrap } from "./below.js";
import { HALF, MAZE } from "./maze.js";

export const ROCK = { crimson: 0, basalt: 1, fungus: 2, soul: 3 };
export const REACH = 4; // m from the shore that a cell still knows it
const W = (2 * Math.PI) / PERIOD;
const fract = (v) => v - Math.floor(v);
export const hash = (x, y) => {
  const a = fract(x * 0.1031), b = fract(y * 0.1031), d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
  return fract((a + b + 2 * d) * (a + d));
};

const at = (p) => [wrap(p.home.x - ORIGIN.x), wrap(p.home.z - ORIGIN.z), p.radius];
export const HOMES = BELOW_PLACES.map(at);
export const ROADS = BELOW_PLACES.filter((p) => !["u-lab", "u-collapse", "u-latent"].includes(p.id)).map(at); // from the lab to its programmes
export const off = (x, z, [bx, bz]) => {
  const qx = wrap(x - bx / 2) + bx / 2, qz = wrap(z - bz / 2) + bz / 2;
  const t = Math.min(1, Math.max(0, (qx * bx + qz * bz) / (bx * bx + bz * bz)));
  return Math.hypot(qx - bx * t, qz - bz * t);
};

const sea = (x, z) => Math.sin(W * (2 * x + z) + 1.3) + Math.sin(W * (3 * z - x) + 0.4 + 0.9 * Math.sin(W * (3 * x + z))) + 0.7 * Math.sin(W * (6 * x - 4 * z) + 2) + 0.5 * Math.sin(W * (9 * x + 11 * z) + 0.7);
const wide = (x, z) => Math.sin(W * (x + 2 * z) + 0.5) + Math.sin(W * (2 * x - z) + 2.2) + 0.5 * Math.sin(W * (5 * x + 4 * z));
// the two lakes the pup comes up between: x, z, half-width, half-depth
const LAKES = [[-22, 3, 10, 15], [23, -5, 10, 14]];
const lake = (x, z) => LAKES.some(([u, v, a, b]) => Math.hypot(wrap(x - u) / a, wrap(z - v) / b) + 0.14 * Math.sin(x * 0.7 + z * 0.4) + 0.08 * Math.sin(z * 1.3 - x) < 1);
const paved = (x, z) => Math.abs(wrap(x - MAZE.x)) < HALF + 2.5 && Math.abs(wrap(z - MAZE.z)) < HALF + 2.5; // the maze stands on dry rock
const wet = (x, z) => (sea(x, z) < -0.55 || lake(x, z)) && HOMES.every(([hx, hz, r]) => Math.hypot(wrap(x - hx), wrap(z - hz)) > r + 4.5) && Math.hypot(wrap(x - ARRIVE.x), wrap(z - ARRIVE.z)) > 7 && ROADS.every((b) => off(x, z, b) > 2.4);

// four bytes a cell: lava, kind of rock, its tone, metres to the shore (0 at it, 255 at REACH and past it)
function bake(dry) {
  const n = PERIOD, lava = new Uint8Array(n * n), out = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) lava[j * n + i] = wet(i + 0.5, j + 0.5) && !dry(i + 0.5, j + 0.5) ? 1 : 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i, own = lava[k], b = wide(i, j) + (hash(i, j) - 0.5) * 0.5;
      let d = REACH;
      for (let v = -REACH; v <= REACH; v++) for (let u = -REACH; u <= REACH; u++) if (lava[((j + v + n) % n) * n + ((i + u + n) % n)] !== own) d = Math.min(d, Math.hypot(u, v) - 1);
      const kind = ROADS.some((r) => off(i + 0.5, j + 0.5, r) < 1.7) || b < -1.05 ? ROCK.basalt : b > 1.1 && Math.hypot(wrap(i), wrap(j)) > 46 ? ROCK.fungus : Math.sin(W * (3 * i - j) + 4) > 0.9 ? ROCK.soul : ROCK.crimson;
      out.set([own * 255, kind * 85, hash(i + 7, j + 3) * 255, (d / REACH) * 255], k * 4);
    }
  }
  return out;
}
export const MAP = bake(paved);

// x and z from the domain's origin
export function groundOf(x, z, map = MAP) {
  const n = PERIOD, i = ((Math.floor(x) % n) + n) % n, j = ((Math.floor(z) % n) + n) % n, k = (j * n + i) * 4;
  return { lava: map[k] > 0, kind: map[k + 1] / 85, shore: (map[k + 3] / 255) * REACH };
}
// the ground as it was before the maze was paved: Scatter.jsx sows by it, so its garden (and the plates shot in it) stays put
let unpaved;
export const sownGround = (x, z) => groundOf(x, z, (unpaved ??= bake(() => false)));
export const inLava = (x, z) => groundOf(x - ORIGIN.x, z - ORIGIN.z).lava;
// how hard the pup surfs at (x, z): 0 on rock, part at the shore, 1 from about a metre out
export const lavaAt = (x, z) => {
  const { lava, shore } = groundOf(x - ORIGIN.x, z - ORIGIN.z);
  return lava ? Math.min(1, 0.45 + shore / 2) : 0;
};
BELOW_WORLD.lava = lavaAt;
export { WAY_BACK };

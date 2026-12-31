// Five basalt vents on dry rock at the edge of lava lakes: found by code, each on its own beat, each with the spots it throws to.

import { ARRIVE, BELOW_PLACES, BELOW_WORLD, ORIGIN, PERIOD, wrap } from "./below.js";
import { HOMES, ROADS, groundOf, off } from "./hell.js";
import { MAZE } from "./maze.js";

const MAZE_CLEAR = 31; // m from the maze's middle, each way: nothing of ours stands in that square
export const VENT = { count: 5, reach: 2.4, rim: 2.4, period: 9, tell: 1, flight: 1.9, height: 9, apart: 34 };

const nearMaze = (x, z, pad) => Math.abs(wrap(x - MAZE.x)) < MAZE_CLEAR + pad && Math.abs(wrap(z - MAZE.z)) < MAZE_CLEAR + pad;
const gap = (ax, az, bx, bz) => Math.hypot(wrap(ax - bx), wrap(az - bz));
export function dryDisc(x, z, r) {
  for (let v = -r; v <= r; v += 0.5) for (let u = -r; u <= r; u += 0.5) if (u * u + v * v <= r * r && groundOf(x + u, z + v).lava) return false;
  return true;
}
const clearOfPlaces = (x, z, pad) => HOMES.every(([hx, hz, r]) => gap(x, z, hx, hz) > r + pad);
const lakeShare = (x, z) => {
  let wet = 0;
  for (let r = 4; r <= 9; r++) for (let k = 0; k < 16; k++) if (groundOf(x + Math.cos(k * 0.3927) * r, z + Math.sin(k * 0.3927) * r).lava) wet++;
  return wet / 96;
};

function sites() {
  const found = [];
  for (let z = -PERIOD / 2; z < PERIOD / 2; z++) {
    for (let x = -PERIOD / 2; x < PERIOD / 2; x++) {
      if (nearMaze(x, z, VENT.rim + 1) || !clearOfPlaces(x, z, 8) || ROADS.some((r) => off(x, z, r) < 5) || gap(x, z, ARRIVE.x, ARRIVE.z) < 10) continue;
      if (groundOf(x, z).lava || lakeShare(x, z) < 0.3 || !dryDisc(x, z, VENT.rim + 0.5)) continue;
      found.push([x, z]);
    }
  }
  const out = [];
  let from = [ARRIVE.x, ARRIVE.z];
  while (out.length < VENT.count) {
    let best = null, d = Infinity;
    for (const [x, z] of found) {
      const g = gap(x, z, from[0], from[1]);
      if (g < d && out.every((v) => gap(x, z, v[0], v[1]) >= VENT.apart)) { d = g; best = [x, z]; }
    }
    if (!best) break;
    out.push((from = best));
  }
  return out;
}

const landable = (x, z, all) => !nearMaze(x, z, 3) && clearOfPlaces(x, z, 2) && dryDisc(x, z, 3.5) && all.every(([vx, vz]) => gap(x, z, vx, vz) > VENT.reach + 2.5);
function spotBy(cx, cz, fx, fz, near, all) {
  const a0 = Math.atan2(wrap(fz - cz), wrap(fx - cx));
  for (let r = near; r < near + 8; r += 0.5) {
    for (let k = 0; k < 24; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.26, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (landable(x, z, all)) return [x, z];
    }
  }
  return null;
}

export const VENTS = (() => {
  const at = sites();
  return at.map(([x, z], i) => {
    const [nx, nz] = at[i + 1 < at.length ? i + 1 : i - 1];
    const [px, pz, pr] = HOMES.reduce((a, b) => (gap(x, z, b[0], b[1]) < gap(x, z, a[0], a[1]) ? b : a));
    const spots = [spotBy(nx, nz, x, z, 5.5, at), spotBy(px, pz, x, z, pr + 3.5, at)].filter((s) => s && gap(x, z, s[0], s[1]) < 48);
    const hx = ORIGIN.x + x, hz = ORIGIN.z + z;
    return {
      x: hx, z: hz, home: { x: hx, z: hz }, reach: VENT.reach, hold: Infinity, period: VENT.period, phase: (i * VENT.period) / VENT.count,
      flight: VENT.flight, height: VENT.height,
      landings: spots.map(([lx, lz]) => [hx + wrap(lx - x), hz + wrap(lz - z)]),
    };
  });
})();
BELOW_WORLD.geyser = VENTS;

export function followVents(x, z) {
  for (const v of VENTS) {
    const nx = x + wrap(v.home.x - x), nz = z + wrap(v.home.z - z);
    if (nx === v.x && nz === v.z) continue;
    for (const l of v.landings) { l[0] += nx - v.x; l[1] += nz - v.z; }
    v.x = nx;
    v.z = nz;
  }
}

export const sinceBlow = (v, t) => (((t - v.phase) % v.period) + v.period) % v.period;
export const swellOf = (v, t) => Math.max(0, (sinceBlow(v, t) - (v.period - VENT.tell)) / VENT.tell);

// Click-to-move routing. stepSeal heads straight for its target and only bends round circles, so a trip
// pinned on the hideout or a dam, or was carried off by the river. A* on a 1 m grid picks the way; the
// follower hands stepSeal one corner at a time. Pure, so scripts/check-world.mjs drives the same code.

import { atRail } from "./bridges.js";
import { FUTURE_Z } from "./land.js";
import { MOTION, onBridge } from "./motion.js";
import { riverAt, waterGap } from "./river.js";

const HALF = 118; // m: past the island's rim (ISLAND_RADIUS) on every side
const N = HALF * 2 + 1;
const WALL = 1000; // a price, not a ban: a goal or a seal inside a footprint still gets a route
const TRAP = 40; // the whirlpool, the geyser and the fountain's basins: entered only when clicked
const WET = 8; // the current out-runs the seal, so the bridges win
const NEAR = 2; // beside a wall or a bank: momentum carries the seal wide of a corner

const WATER = {};
function cellCost(world, x, z) {
  const r = Math.hypot(x, z);
  const rim = z < -0.6 * r ? (world.northRim ?? world.radius) : world.radius;
  const h = world.hideout;
  // the hideout's thin walls get the same margin as the circles: a seal sliding along one all but stops
  if (r > rim - MOTION.sealRadius || z > FUTURE_Z || (h && (h.blocked(x, z) || h.blocked(x - 0.8, z) || h.blocked(x + 0.8, z) || h.blocked(x, z - 0.8) || h.blocked(x, z + 0.8)))) return WALL;
  const w = world.whirlpool;
  if (w && Math.hypot(x - w.x, z - w.z) < w.radius + 1) return TRAP;
  if (world.geyser && Math.hypot(x - world.geyser.x, z - world.geyser.z) < world.geyser.reach + 1) return TRAP;
  for (const n of world.fountain?.nodes ?? []) if (Math.hypot(x - n.x, z - n.z) < n.reach + 1) return TRAP;
  if (atRail(x, z)) return WALL; // the arches are crossed end to end (lib/world/bridges.js)
  const gap = waterGap(x, z);
  if (gap < 0 && !onBridge(x, z, riverAt(x, z, WATER))) return WET;
  return gap < 1.5 ? NEAR : 1;
}

// The colliders are stamped into the grid once; the rest is filled as cells are first looked at, so no load
// and no click pays for the whole map.
const grids = new WeakMap();
function gridOf(world) {
  let grid = grids.get(world);
  if (grid) return grid;
  grid = { walls: new Uint16Array(N * N), cost: new Uint16Array(N * N), cars: new Set() };
  for (const c of world.colliders) {
    const wall = c.radius + MOTION.sealRadius + 0.5; // the margin covers a line cutting a cell's corner
    const reach = Math.ceil(wall + 1);
    for (let z = Math.round(c.z) - reach; z <= Math.round(c.z) + reach; z++) {
      for (let x = Math.round(c.x) - reach; x <= Math.round(c.x) + reach; x++) {
        const gap = Math.hypot(x - c.x, z - c.z) - wall;
        if (gap >= 1 || Math.abs(x) > HALF || Math.abs(z) > HALF) continue;
        const i = (z + HALF) * N + x + HALF;
        grid.walls[i] = Math.max(grid.walls[i], gap < 0 ? WALL : NEAR);
      }
    }
  }
  grids.set(world, grid);
  return grid;
}
// The highway's cars push the seal and never give way: those near it are walls where they stand as the route is planned.
function stampCars(world, grid, from) {
  grid.cars.clear();
  for (const p of world.props ?? []) {
    if (!p.carried || Math.hypot(p.x - from.x, p.z - from.z) > 20) continue;
    const wall = p.radius + MOTION.sealRadius + 0.3;
    for (let z = Math.ceil(p.z - wall); z <= p.z + wall; z++) {
      for (let x = Math.ceil(p.x - wall); x <= p.x + wall; x++) if (Math.hypot(x - p.x, z - p.z) < wall) grid.cars.add((z + HALF) * N + x + HALF);
    }
  }
}
function costAt(world, grid, i) {
  if (grid.cars.has(i)) return WALL;
  return grid.cost[i] || (grid.cost[i] = Math.max(grid.walls[i], cellCost(world, (i % N) - HALF, Math.floor(i / N) - HALF)));
}
const cellOf = (x, z) => (Math.min(N - 2, Math.max(1, Math.round(z) + HALF)) * N) + Math.min(N - 2, Math.max(1, Math.round(x) + HALF));

// The open cell nearest `i`: a click on a mountain routes to its foot instead of pricing the whole map first.
function openNear(world, grid, i) {
  for (let ring = 0; ring < 30; ring++) {
    for (let dz = -ring; dz <= ring; dz++) {
      for (let dx = -ring; dx <= ring; dx += Math.abs(dz) === ring ? 1 : 2 * ring) {
        const j = i + dz * N + dx;
        if (j >= 0 && j < N * N && costAt(world, grid, j) < WALL) return j;
      }
    }
  }
  return i;
}

// Is the straight line from a to b no dearer than `limit` all the way?
function clear(world, grid, a, b, limit) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 2);
  for (let i = 1; i < steps; i++) {
    const k = i / steps;
    if (costAt(world, grid, cellOf(a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k)) > limit) return false;
  }
  return true;
}
const limitFor = (world, grid, a, b) => Math.min(WET, Math.max(costAt(world, grid, cellOf(a.x, a.z)), costAt(world, grid, cellOf(b.x, b.z))));

const STEPS = [1, -1, N, -N, N + 1, N - 1, -N + 1, -N - 1].map((d, i) => [d, i < 4 ? 1 : Math.SQRT2]);

// The corners from `from` to `goal`, the goal last. A goal inside a wall ends at the open cell beside it:
// aimed at the point itself, the seal pushed at the wall for ever.
export function planPath(world, from, goal) {
  const grid = gridOf(world);
  stampCars(world, grid, from);
  const cell = cellOf(goal.x, goal.z);
  const end = openNear(world, grid, cell);
  const stop = end === cell ? goal : { x: (end % N) - HALF, z: Math.floor(end / N) - HALF };
  if (stop === goal && clear(world, grid, from, goal, 1)) return [goal];
  const start = cellOf(from.x, from.z);
  const ex = end % N;
  const ez = Math.floor(end / N);
  const left = (i) => {
    const dx = Math.abs((i % N) - ex);
    const dz = Math.abs(Math.floor(i / N) - ez);
    return Math.max(dx, dz) + (Math.SQRT2 - 1) * Math.min(dx, dz);
  };
  const g = new Float64Array(N * N).fill(Infinity);
  const back = new Int32Array(N * N);
  const heap = [[left(start), start]]; // a binary heap on the estimated total
  const push = (f, i) => {
    let k = heap.length;
    heap.push(null);
    for (let up = (k - 1) >> 1; k && heap[up][0] > f; up = (k - 1) >> 1) {
      heap[k] = heap[up];
      k = up;
    }
    heap[k] = [f, i];
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    let k = 0;
    for (let c = 1; c < heap.length; c = 2 * k + 1) {
      if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
      if (heap[c][0] >= last[0]) break;
      heap[k] = heap[c];
      k = c;
    }
    if (heap.length) heap[k] = last;
    return top;
  };
  g[start] = 0;
  while (heap.length) {
    const [f, i] = pop();
    if (i === end) break;
    if (f > g[i] + left(i) + 1e-9) continue; // a stale entry
    for (const [d, len] of STEPS) {
      const j = i + d;
      if (j < 0 || j >= N * N) continue;
      const next = g[i] + len * costAt(world, grid, j);
      if (next < g[j]) {
        g[j] = next;
        back[j] = i;
        push(next + left(j), j);
      }
    }
  }
  const cells = [];
  for (let i = end; i !== start; i = back[i]) cells.push({ x: (i % N) - HALF, z: Math.floor(i / N) - HALF });
  cells.reverse().pop();
  cells.push(stop);
  // pull the string: keep only the cells where the straight line has to bend
  const path = [];
  let at = from;
  for (let i = 0; i < cells.length - 1; i++) {
    if (!clear(world, grid, at, cells[i + 1], limitFor(world, grid, at, cells[i + 1]))) path.push((at = cells[i]));
  }
  path.push(stop);
  return path;
}

const REACH = 2; // m: a corner this close is turned
const REPLAN = 0.4; // s: the soonest a route is thought again
const GIVE_UP = 6; // s of the seal's own clock (it stands still in a scene hold) with the way no shorter

// (seal, target, t) -> what stepSeal should head for this frame. A new target object plans a new route;
// a wall in the way of the next corner (a slide, a throw) or a second without getting closer re-plans it.
// null: nowhere to head, or the point cannot be had (against the current, in a throw's loop).
export function pathFollower(world) {
  const via = { x: 0, z: 0, via: true };
  let goal = null;
  let path = null;
  let planned = 0;
  let best = 0;
  let since = 0;
  let shortest = 0; // the least route left so far on this trip, and when
  let gained = 0;
  const plan = (seal, t) => {
    path = planPath(world, seal, goal);
    planned = since = t;
    best = Infinity;
  };
  return (seal, target, t) => {
    if (!target) return null;
    if (target !== goal) {
      goal = target;
      plan(seal, t);
      shortest = Infinity;
    } else if (seal.flight === 0 && t - planned > REPLAN) {
      const grid = gridOf(world);
      if (t - since > 1 || !clear(world, grid, seal, path[0], WET)) plan(seal, t);
    }
    const grid = gridOf(world);
    while (path.length > 1 && (Math.hypot(path[0].x - seal.x, path[0].z - seal.z) < REACH && clear(world, grid, seal, path[1], WET))) {
      path.shift();
      best = Infinity;
    }
    const d = Math.hypot(path[0].x - seal.x, path[0].z - seal.z);
    if (d < best - 0.5) {
      best = d;
      since = t;
    }
    let left = d;
    for (let i = 1; i < path.length; i++) left += Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z);
    if (left < shortest - 0.5) {
      shortest = left;
      gained = seal.clock;
    } else if (seal.clock - gained > GIVE_UP) return null;
    if (path.length === 1) return path[0];
    via.x = path[0].x;
    via.z = path[0].z;
    return via;
  };
}

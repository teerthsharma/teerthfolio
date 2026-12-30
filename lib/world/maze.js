// PAC-SEAL, the small walled maze in the domain: the rules (components/world/below/Maze.jsx draws them). The maze's own frame is
// (u east, v south) in metres from its centre, one tile a square metre; it stands once in every period of the torus.

import { BELOW_WORLD, ORIGIN, wrap } from "./below.js";
import { mark, story } from "./story.js";

export const MAZE = { x: 30, z: 27 };
export const LAYOUT = [
  "#########################",
  "#...........#...........#",
  "#.S.o...o...#...o...o.S.#",
  "#...........#...........#",
  "#.o.#####.o.#.o.#####.o.#",
  "....#...............#...#",
  "..o.#...o.o.o.o.o...#.o.#",
  "....#...............#...#",
  "#.o.#.o.#########.o.#.o.#",
  "#...#...............#...#",
  "#...#.o.o.......o.o.#...#",
  "#...#...............#...#",
  "#.o.#.o.#...H...#.o.#.o.#",
  "#.......#.......#.......#",
  "#.o.o...#.......#...o.o.#",
  "#.......#.......#.......#",
  "#.o.#####.o.#.o.#####.o.#",
  "#...........#...........#",
  "#.o.o...o.o.#.o.o...o.o.#",
  "#...........#...........#",
  "#.o.#####.o.#.o.#####.o.#",
  "#.......................#",
  "#.S.o...o.o.o.o.o...o.S.#",
  "#.......................#",
  "#########################",
];
export const N = LAYOUT.length, HALF = N / 2;
export const GATE = { u: -HALF, v: -6 };
export const OUTSIDE = { u: -HALF - 3, v: GATE.v };
export const at = (i) => i - HALF + 0.5;
export const uOf = (x) => wrap(x - ORIGIN.x - MAZE.x);
export const vOf = (z) => wrap(z - ORIGIN.z - MAZE.z);
export const inMaze = (x, z, room = 0) => Math.abs(uOf(x)) < HALF + room && Math.abs(vOf(z)) < HALF + room;
export const isWall = (i, j) => LAYOUT[j]?.[i] === "#";

const marks = (ch) => LAYOUT.flatMap((row, j) => [...row].flatMap((c, i) => (c === ch ? [{ u: at(i), v: at(j) }] : [])));
export const EMBERS = marks("o");
export const FLAMES = marks("S");
export const CRUMBS = [[-27, -10], [-24.4, -9.8], [-21.8, -9.2], [-19.2, -8.2], [-16.7, -6.9], [-14.2, -6.1]].map(([u, v]) => ({ u, v }));

export const keepClear = (x, z) => inMaze(x, z, 3) || [OUTSIDE, ...CRUMBS].some((c) => Math.hypot(wrap(uOf(x) - c.u), wrap(vOf(z) - c.v)) < 3);

export function gap(u, v) {
  const ci = Math.floor(u + HALF), cj = Math.floor(v + HALF);
  let best = 2;
  for (let j = cj - 2; j <= cj + 2; j++) for (let i = ci - 2; i <= ci + 2; i++) {
    if (isWall(i, j)) best = Math.min(best, Math.hypot(Math.max(Math.abs(u - at(i)) - 0.5, 0), Math.max(Math.abs(v - at(j)) - 0.5, 0)));
  }
  return best;
}

// THE WAY: the tiles, two metres round included, whose 3 x 3 is free of wall: the corridors' middle lines
const M = 2, W = N + 2 * M;
export const FREE = new Uint8Array(W * W);
for (let k = 0; k < W * W; k++) {
  const i = (k % W) - M, j = Math.floor(k / W) - M;
  let free = 1;
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (isWall(i + x, j + y)) free = 0;
  FREE[k] = free;
}
const uk = (k) => at((k % W) - M);
const vk = (k) => at(Math.floor(k / W) - M);
export function nearestFree(u, v) {
  let best = 0, d = Infinity;
  for (let k = 0; k < W * W; k++) {
    if (!FREE[k]) continue;
    const e = (uk(k) - u) ** 2 + (vk(k) - v) ** 2;
    if (e < d) { d = e; best = k; }
  }
  return best;
}
const STEPS = [1, -1, W, -W];
const dist = new Int16Array(W * W), queue = new Int16Array(W * W);
let goal = -1;
// the free tile one step s from k, or -1: a step east or west never wraps onto the next row
const next = (k, s) => (FREE[k + s] && (Math.abs(s) !== 1 || Math.floor((k + s) / W) === Math.floor(k / W)) ? k + s : -1);
function flood(to) {
  if (to === goal) return;
  goal = to;
  dist.fill(-1);
  dist[to] = 0;
  queue[0] = to;
  for (let head = 0, tail = 1; head < tail; head++) {
    const k = queue[head];
    for (const s of STEPS) {
      const n = next(k, s);
      if (n < 0 || dist[n] >= 0) continue;
      dist[n] = dist[k] + 1;
      queue[tail++] = n;
    }
  }
}
function clear(u0, v0, u1, v1) {
  const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 4);
  for (let i = 2; i <= n; i++) if (gap(u0 + ((u1 - u0) * i) / n, v0 + ((v1 - v0) * i) / n) < 0.86) return false;
  return true;
}

// Click-to-walk and trips: what stepSeal should head for, so the walls are gone round. A target in a wall is moved beside it.
const via = { x: 0, z: 0, via: true };
const EDGE = HALF + M;
const hold = (d) => Math.max(1 - EDGE, Math.min(EDGE - 1, d));
export function way(seal, target) {
  if (!target) return target;
  const u = uOf(seal.x), v = vOf(seal.z);
  if (Math.max(Math.abs(u), Math.abs(v)) > EDGE) return target;
  let tu = u + (target.x - seal.x), tv = v + (target.z - seal.z);
  if (gap(tu, tv) < 0.9) {
    const k = nearestFree(tu, tv);
    target.x += uk(k) - tu;
    target.z += vk(k) - tv;
    tu = uk(k);
    tv = vk(k);
  }
  if (clear(u, v, tu, tv)) return target;
  flood(nearestFree(hold(tu), hold(tv)));
  let k = nearestFree(u, v), aim = k;
  for (let i = 0; i < 14 && dist[k] > 0; i++) {
    for (const s of STEPS) if (next(k, s) >= 0 && dist[k + s] === dist[k] - 1) { k += s; break; }
    if (i > 0 && !clear(u, v, uk(k), vk(k))) break;
    aim = k;
  }
  via.x = seal.x + uk(aim) - u;
  via.z = seal.z + vk(aim) - v;
  return via;
}

// Walls are solid. The lens looks north over them, so a pup stands LENS further back from the one in front of it.
const LENS = 0.45;
export function collide(seal, radius) {
  let u = uOf(seal.x), v = vOf(seal.z);
  if (Math.abs(u) > HALF + radius + LENS || Math.abs(v) > HALF + radius + LENS) return;
  if (isWall(Math.floor(u + HALF), Math.floor(v + HALF))) {
    const deep = (d) => Math.max(2 - HALF, Math.min(HALF - 2, d)); // a corridor inside, never the ring round the maze
    const k = nearestFree(deep(u), deep(v));
    seal.x += uk(k) - u;
    seal.z += vk(k) - v;
    seal.vx = seal.vz = 0;
    return;
  }
  for (let pass = 0; pass < 3; pass++) {
    let push = 1e-4, nx = 0, nz = 0;
    const ci = Math.floor(u + HALF), cj = Math.floor(v + HALF);
    for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
      if (!isWall(i, j)) continue;
      const dx = u - Math.max(at(i) - 0.5, Math.min(at(i) + 0.5, u)), dz = v - Math.max(at(j) - 0.5, Math.min(at(j) + 0.5, v));
      const d = Math.hypot(dx, dz), deep = radius + LENS * Math.max(0, -dz / d) - d;
      if (deep > push) { push = deep; nx = dx / d; nz = dz / d; }
    }
    if (!nx && !nz) return;
    seal.x += nx * push;
    seal.z += nz * push;
    u += nx * push;
    v += nz * push;
    const into = seal.vx * nx + seal.vz * nz;
    if (into < 0) {
      seal.vx -= into * nx;
      seal.vz -= into * nz;
      if (-into > 4) seal.impact = Math.max(seal.impact, Math.min(0.5, -into / 20));
    }
  }
}

export const MAZE_WORLD = { inside: (x, z) => inMaze(x, z), collide, top: 0.7, grip: 2.6 };
BELOW_WORLD.maze = MAZE_WORLD;

// THE IMPS walk from cell centre to cell centre: 6 x 6 cells of 4 m
const CELLS = 6;
export const cellU = (n) => at(4 * (n % CELLS) + 2);
export const cellV = (n) => at(4 * Math.floor(n / CELLS) + 2);
export const NEXT = Array.from({ length: CELLS * CELLS }, (_, n) => {
  const i = 4 * (n % CELLS) + 2, j = 4 * Math.floor(n / CELLS) + 2;
  return [[1, 0, 1], [-1, 0, -1], [0, 1, CELLS], [0, -1, -CELLS]].filter(([x, y]) => !isWall(i + 2 * x, j + 2 * y) && i + 4 * x > 0 && i + 4 * x < N && j + 4 * y > 0 && j + 4 * y < N).map((d) => n + d[2]);
});
export const HOMES = [14, 15, 20];
export const IMP_SPEED = 10 * MAZE_WORLD.top * 0.55;
export const FRIGHT = 6;
const TOUCH = 1.3;
const EAT = 1.15;
const LEAVE = HALF + 14;
const out = (i) => 2 + 3.5 * i;

const rest = (imp, i, wait) => Object.assign(imp, { from: HOMES[i], to: HOMES[i], p: 0, wait, u: cellU(HOMES[i]), v: cellV(HOMES[i]), du: 0, dv: 1 });
export function createMaze() {
  const m = { eaten: new Uint8Array(EMBERS.length), crumbs: new Uint8Array(CRUMBS.length), flames: new Uint8Array(FLAMES.length), imps: [{}, {}, {}], left: EMBERS.length, fright: 0, won: false, wonFor: 0 };
  refill(m);
  return m;
}
export function refill(m) {
  m.eaten.fill(0);
  m.crumbs.fill(0);
  m.flames.fill(0);
  Object.assign(m, { left: EMBERS.length, fright: 0, won: false, wonFor: 0 });
  m.imps.forEach((imp, i) => rest(imp, i, out(i)));
}

function choose(m, i, seal, u, v, rand) {
  const imp = m.imps[i], here = imp.to, all = NEXT[here];
  const flee = m.fright > 0, lead = i === 1 ? 7 : 0;
  const tu = u + Math.sin(seal.heading) * lead, tv = v + Math.cos(seal.heading) * lead;
  let best = all[0], score = Infinity;
  for (const n of all) {
    if (n === imp.from && all.length > 1) continue;
    const d = Math.hypot(cellU(n) - tu, cellV(n) - tv);
    const s = flee ? -d + rand() * 2 : i === 2 ? rand() : d + rand() * 2;
    if (s < score) { score = s; best = n; }
  }
  return best;
}

export function throwOut(seal, calm) {
  const x = seal.x + OUTSIDE.u - uOf(seal.x), z = seal.z + OUTSIDE.v - vOf(seal.z);
  if (calm) return void Object.assign(seal, { x, z, vx: 0, vz: 0, speed: 0 });
  const flight = 1.1;
  Object.assign(seal, { vx: (x - seal.x) / flight, vz: (z - seal.z) / flight, flight, flightTime: flight, airHeight: 4.5, fnFlight: true, climb0: 0, climb1: 0 });
}

export function stepMaze(m, seal, dt, rand, fx, calm = false) {
  const u = uOf(seal.x), v = vOf(seal.z);
  if (Math.max(Math.abs(u), Math.abs(v)) > LEAVE) {
    if (m.won || m.left < EMBERS.length || m.flames.some(Boolean) || m.crumbs.some(Boolean)) refill(m);
    return;
  }
  if (m.won) return void (m.wonFor += dt);
  const inside = Math.abs(u) < HALF && Math.abs(v) < HALF, grounded = !(seal.flight > 0);
  m.fright = Math.max(0, m.fright - dt);
  if (grounded) {
    CRUMBS.forEach((c, i) => {
      if (m.crumbs[i] || Math.hypot(u - c.u, v - c.v) > EAT) return;
      m.crumbs[i] = 1;
      fx.eat++;
    });
    for (let i = 0; i < EMBERS.length; i++) {
      if (m.eaten[i] || Math.hypot(u - EMBERS[i].u, v - EMBERS[i].v) > EAT) continue;
      m.eaten[i] = 1;
      m.left--;
      fx.eat++;
    }
    for (let i = 0; i < FLAMES.length; i++) {
      if (m.flames[i] || Math.hypot(u - FLAMES[i].u, v - FLAMES[i].v) > 1.3) continue;
      m.flames[i] = 1;
      m.fright = FRIGHT;
      fx.flame++;
      for (const imp of m.imps) if (imp.from !== imp.to) Object.assign(imp, { from: imp.to, to: imp.from, p: 1 - imp.p });
    }
    if (!m.left) {
      Object.assign(m, { won: true, wonFor: 0, fright: 0 });
      mark({ maze: story.maze + 1 });
      fx.win++;
      return;
    }
  }
  for (let i = 0; i < m.imps.length; i++) {
    const imp = m.imps[i];
    if (imp.wait > 0) {
      if (inside) imp.wait -= dt;
      continue;
    }
    imp.p += (IMP_SPEED * (m.fright > 0 ? 0.6 : 1) * dt) / 4;
    while (imp.p >= 1 || imp.from === imp.to) {
      const next = choose(m, i, seal, u, v, rand);
      imp.p = imp.from === imp.to ? 0 : imp.p - 1;
      imp.from = imp.to;
      imp.to = next;
    }
    imp.du = cellU(imp.to) - cellU(imp.from);
    imp.dv = cellV(imp.to) - cellV(imp.from);
    imp.u = cellU(imp.from) + imp.du * imp.p;
    imp.v = cellV(imp.from) + imp.dv * imp.p;
    if (!grounded || !inside || Math.hypot(u - imp.u, v - imp.v) > TOUCH) continue;
    if (m.fright > 0) {
      fx.bonk++;
      fx.bonkU = imp.u;
      fx.bonkV = imp.v;
      rest(imp, i, 3);
    } else {
      fx.caught++;
      fx.caughtU = u;
      fx.caughtV = v;
      throwOut(seal, calm);
      m.imps.forEach((o, k) => rest(o, k, out(k)));
      return;
    }
  }
}

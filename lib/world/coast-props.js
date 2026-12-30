// Where the palm coast's furniture stands, and its colliders: drawn by components/world/land/coast/Props.jsx.
import { LAGOON, PIER, PROMENADE, SITES, VILLAS, lagoonAt, sandAt } from "./coast.js";
import { ISLAND_RADIUS, LAB_RADIUS, dockPoint } from "./places.js";

export const SITE_R = { "p-uriel": LAB_RADIUS, "p-sigmoid": LAB_RADIUS, "p-asmodeus": LAB_RADIUS, "pr-zstd-4724": 3 };
export const DOCKS = Object.entries(SITES).map(([id, [x, z]]) => {
  const d = dockPoint({ x, z, radius: SITE_R[id] });
  return [d.x, d.z];
});

const hash = (i) => { const h = Math.sin(i * 12.9898) * 43758.5453; return h - Math.floor(h); };

export function toLine(line, x, z) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i];
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), z - az - t * (bz - az)));
  }
  return best;
}

// TRAILS repeats the trails of land.js PATHS that cross the sand (the toolkit's, its ford, Monodromy's way in): land.js imports this file.
const TRAILS = [
  [[-14, 80], [-28, 76], [-40.5, 69.6]],
  [[-40.5, 69.6], [-47.5, 72], [-50.5, 77], [-54.35, 84.7], [-55, 95.5]],
  [[-14, 80], [-13, 93], [-14.5, 102], [-19, 106]],
];

function free(x, z, r) {
  return lagoonAt(x, z) === 0 && sandAt(x, z) > 0.6 && Math.hypot(x, z) <= ISLAND_RADIUS + 0.4 // past that the beach is under the sea
    && Object.entries(SITES).every(([id, [sx, sz]]) => Math.hypot(x - sx, z - sz) >= SITE_R[id] + r + 0.6)
    && DOCKS.every(([dx, dz]) => Math.hypot(x - dx, z - dz) >= r + 2.4)
    && VILLAS.every(([vx, vz, vr]) => Math.hypot(x - vx, z - vz) >= vr + r + 0.3)
    && toLine(PROMENADE.line, x, z) >= PROMENADE.width / 2 + r + 0.2
    && TRAILS.every((t) => toLine(t, x, z) >= r + 1.6)
    && toLine([PIER.from, PIER.to], x, z) >= PIER.width / 2 + r;
}

export const blinds = (x, z, from, to, wide) => DOCKS.some(([dx, dz]) => Math.abs(x - dx) < wide && z - dz > from && z - dz < to);

function along(line, step, off, start) {
  const out = [];
  let next = start;
  for (let i = 1, gone = 0; i < line.length; i++) {
    const [ax, az, aw = 0] = line[i - 1], [bx, bz, bw = 0] = line[i];
    const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
    for (; next <= gone + len; next += step) {
      const t = next - gone, o = typeof off === "function" ? off(aw + ((bw - aw) * t) / len) : off;
      out.push([ax + ux * t + uz * o, az + uz * t - ux * o, Math.atan2(-uz, ux)]);
    }
    gone += len;
  }
  return out;
}

// Lists are [x, z, tint], a lounger's fourth value seats a penguin; blinds() is what the north-looking camera sees past.
export const CROWN_HIDES = [4, 18, 6.5];
export const FLAMINGO = [-33, 80.6];

// a run of clipped hedge each side of every door [x, z, yaw, length, outer side], cut short where the walk or a trail comes close
export const HEDGES = VILLAS.flatMap(([x, z]) => [-1, 1].map((s) => {
  let out = 3.55;
  const crowds = (at) => toLine(PROMENADE.line, at, z + 3) < PROMENADE.width / 2 + 0.65 || TRAILS.some((t) => toLine(t, at, z + 3) < 2.05);
  while (crowds(x + s * (out - 0.45))) out -= 0.1;
  return [x + (s * (0.75 + out)) / 2, z + 3, 0, out - 0.75, s];
}));
const inHedge = (x, z) => HEDGES.some(([hx, hz]) => Math.abs(x - hx) <= 1.7 && Math.abs(z - hz) <= 0.85);

// the direction from a palm to the nearest point of the line its row leans over, as the yaw that bends its trunk there
function toward(line, x, z) {
  let best = Infinity, yaw = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i];
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    const dx = ax + t * (bx - ax) - x, dz = az + t * (bz - az) - z;
    if (Math.hypot(dx, dz) < best) { best = Math.hypot(dx, dz); yaw = Math.atan2(-dz, dx); }
  }
  return yaw;
}
// the rows: north of the walk, the south windows between the docks, both banks and ends of the lagoon, then the backdrop
const palmRows = [
  ...along(PROMENADE.line, 6, 2.9, 5.5).map(([x, z]) => (Math.abs(x + 30.4) < 0.5 ? [-27.3, 101.7, PROMENADE.line] : [x, z, PROMENADE.line])), // one stands east, off the villa's face
  ...[[-68, 88.2], [-52.8, 100], [-47.8, 102.1], [-34, 106.3], [-29, 107.6]].map(([x, z]) => [x, z, PROMENADE.line]),
  ...along(LAGOON, 6, (w) => w + 1.3, 1.5).map(([x, z]) => [x, z, LAGOON]),
  ...[[-44, 73], [-34, 76], [-23, 80]].map(([x, z]) => [x, z, LAGOON]),
  ...along(LAGOON, 6, (w) => -w - 1.2, 4).map(([x, z]) => [x, z, LAGOON]),
  ...[[-57.5, 74.5], [-55.9, 70.4], [-20.6, 81.2], [-20.5, 85.8], [-24, 88], [-47.5, 81.8]].map(([x, z]) => [x, z, LAGOON]),
  ...[[-59, 66], [-54, 68], [-64, 68], [-28, 89.5], [-70.5, 71.5], [-68.5, 68], [-81.5, 69.5], [-84, 73.5]].map(([x, z]) => [x, z, null]), // one lean, the north row's
];
export const PALMS = [];
for (const [x, z, line] of palmRows) {
  if (!free(x, z, 0.4) || blinds(x, z, ...CROWN_HIDES) || blinds(x, z, 0, 5, 4) || inHedge(x, z) || (z > FLAMINGO[1] && Math.hypot(x - FLAMINGO[0], z - FLAMINGO[1]) < 8) || PALMS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.6)) continue;
  const i = PALMS.length;
  PALMS.push([x, z, 0.95 + 0.13 * hash(i), (line ? toward(line, x, z) : -1.9) + (hash(i + 40) - 0.5) * 0.5]);
}

export const UMBRELLAS = [[-46, 84.5, 0], [-30.4, 86.8, 2], [-41, 73, 0], [-22.5, 85.6, 1], [-70, 68.6, 1]];
export const LOUNGERS = [[-46.7, 83.8, 0, true], [-47.9, 84, 0, false], [-31.7, 87.5, 2, false], [-29.1, 87.5, 2, false], [-54.3, 70.2, 2, false], [-71.5, 69.2, 1, false], [-22, 86.6, 1, true]];
export const CABANAS = [[-61, 70.4, 0], [-57.6, 69.2, 1], [-56, 76, 2], [-64, 76, 0], [-18, 85, 1], [-18, 114.2, 0]];
export const CHAIR = [-88, 72];
export const BALL = [-39.6, 107.2];
export const TOWEL = [-25.6, 87.2];
export const BOAT = [-88.4, 81.6]; // afloat north-west of the pier, as far out as the camera still sees it

export const SHELLS = Array.from({ length: 90 }, (_, i) => [-68 + 50 * hash(i + 3), 84 + 30 * hash(i + 91), hash(i + 7) * Math.PI * 2, i % 3])
  .filter(([x, z]) => free(x, z, 0.25)).slice(0, 26)
  .concat([[-24.5, 87.4, 0.4, 0], [-23.4, 86.9, 2.1, 1], [-24.4, 86.7, 4, 2]]); // three by Uriel's towel

const solid = (x, z, radius) => ({ x, z, radius, land: "coast" });
export const COAST_COLLIDERS = [
  ...VILLAS.map(([x, z, r]) => solid(x, z, r - 0.1)),
  ...PALMS.map(([x, z]) => solid(x, z, 0.35)),
  ...UMBRELLAS.map(([x, z]) => solid(x, z, 0.25)),
  ...LOUNGERS.map(([x, z]) => solid(x, z, 0.65)),
  ...CABANAS.map(([x, z]) => solid(x, z, 1.25)),
  ...HEDGES.flatMap(([x, z, , len]) => [-1, 0, 1].map((k) => solid(x + k * (len / 2 - 0.45), z, 0.45))),
  solid(CHAIR[0], CHAIR[1], 0.8),
  solid(BALL[0], BALL[1], 0.45),
  solid(FLAMINGO[0], FLAMINGO[1], 1),
];

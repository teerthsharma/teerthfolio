// WHAT STANDS ON THE PALM COAST (lib/world/coast.js): where every palm, parasol, lounger, cabana and hedge is, and its
// collider. components/world/land/coast/Props.jsx draws them; scripts/check-world.mjs holds them off docks and walks.
import { LAGOON, PIER, PROMENADE, SITES, VILLAS, lagoonAt, sandAt } from "./coast.js";

export const SITE_R = { "p-uriel": 5, "p-sigmoid": 5, "p-asmodeus": 5, "pr-zstd-4724": 3 }; // places.js LAB_RADIUS and the press's own
export const DOCKS = Object.entries(SITES).map(([id, [x, z]]) => [x, z + SITE_R[id] + 1.6]);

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

// the trail to the toolkit (land.js PATHS) where it crosses the sand; repeated here because land.js imports this file
const TRAIL = [[-14, 80], [-28, 76], [-40.5, 69.6]];

function free(x, z, r) {
  return lagoonAt(x, z) === 0 && sandAt(x, z) > 0.6
    && Object.entries(SITES).every(([id, [sx, sz]]) => Math.hypot(x - sx, z - sz) >= SITE_R[id] + r + 0.6)
    && DOCKS.every(([dx, dz]) => Math.hypot(x - dx, z - dz) >= r + 2.4)
    && VILLAS.every(([vx, vz, vr]) => Math.hypot(x - vx, z - vz) >= vr + r + 0.3)
    && toLine(PROMENADE.line, x, z) >= PROMENADE.width / 2 + r + 0.2
    && toLine(TRAIL, x, z) >= r + 1.6
    && toLine([PIER.from, PIER.to], x, z) >= PIER.width / 2 + r;
}

// The follow camera looks north from 9.5 m up and 19 m back: a crown this far south of a dock would hide the pup.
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

// [x, z, tint] below, a lounger's fourth value seats a penguin; CROWN_HIDES is blinds() for a palm, in metres
export const CROWN_HIDES = [4, 18, 6.5];
export const FLAMINGO = [-33, 80.6];

const palmRows = [
  ...along(PROMENADE.line, 6, 2.9, 2),
  ...along(PROMENADE.line, 9, -3.2, 5),
  ...along(LAGOON, 5, (w) => w + 1.3, 1.5),
  ...along(LAGOON, 9, (w) => -w - 1.2, 4),
  [-64, 68], [-24, 88], [-18.6, 108.5], [-64.5, 101], [-47, 112], [-19.5, 114], [-37.5, 84.6], [-47.5, 81.8],
  [-54, 83.5], [-28, 89.5], [-27.5, 93.5], [-55.5, 80.5], [-67, 72], [-73, 87.5], [-20.5, 85.8], [-36, 95.5], [-46, 93], [-30.5, 97], [-38.5, 112], [-57, 110],
  [-70.5, 71.5], [-68.5, 68], [-81.5, 69.5], [-84, 73.5], [-77, 80.5], [-72.5, 80.5], [-62, 104], [-22, 108.8],
];
export const PALMS = [];
for (const [x, z] of palmRows) {
  if (!free(x, z, 0.4) || blinds(x, z, ...CROWN_HIDES) || (z > FLAMINGO[1] && Math.hypot(x - FLAMINGO[0], z - FLAMINGO[1]) < 8) || PALMS.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.6)) continue;
  const i = PALMS.length;
  PALMS.push([x, z, 0.82 + 0.34 * hash(i), (i % 2 ? Math.PI : 0) + (hash(i + 40) - 0.5) * 1.1]);
}

export const UMBRELLAS = [[-45.6, 83.2, 0], [-36.4, 85.6, 1], [-56.2, 71.8, 2], [-26.5, 109.4, 2], [-50, 104.6, 0], [-22.5, 85.6, 1], [-70, 68.6, 1]];
export const LOUNGERS = [[-46.7, 83.8, 0, true], [-44.5, 83.8, 0, false], [-35, 85.9, 1, true], [-27.8, 110.2, 2, false], [-25.2, 110.2, 2, false], [-54.3, 70.2, 2, false], [-71.5, 69.2, 1, false]];
export const CABANAS = [[-61, 70.4, 0], [-57.6, 69.2, 1], [-35.4, 107.6, 2], [-31.6, 108.4, 0], [-60.5, 101.2, 1], [-57, 103.6, 2], [-53.4, 105.4, 0]];
export const CHAIR = [-45.6, 107];
export const BALL = [-39.6, 107.2];
export const BOAT = [-87.4, 80.6];

export const HEDGES = [
  ...along(PROMENADE.line, 4.2, 2.85, 5),
  ...VILLAS.flatMap(([x, z]) => [[x - 2.7, z + 3.4, 0], [x + 2.7, z + 3.4, 0]]),
].filter(([x, z]) => free(x, z, 0.8));

export const SHELLS = Array.from({ length: 90 }, (_, i) => [-68 + 50 * hash(i + 3), 84 + 30 * hash(i + 91), hash(i + 7) * Math.PI * 2, i % 3])
  .filter(([x, z]) => free(x, z, 0.25)).slice(0, 26);

const solid = (x, z, radius) => ({ x, z, radius, land: "coast" });
export const COAST_COLLIDERS = [
  ...VILLAS.map(([x, z, r]) => solid(x, z, r - 0.1)),
  ...PALMS.map(([x, z]) => solid(x, z, 0.35)),
  ...UMBRELLAS.map(([x, z]) => solid(x, z, 0.25)),
  ...LOUNGERS.map(([x, z]) => solid(x, z, 0.65)),
  ...CABANAS.map(([x, z]) => solid(x, z, 1.25)),
  ...HEDGES.flatMap(([x, z, yaw]) => [-0.7, 0, 0.7].map((s) => solid(x + s * Math.cos(yaw), z - s * Math.sin(yaw), 0.45))),
  solid(CHAIR[0], CHAIR[1], 0.8),
  solid(BALL[0], BALL[1], 0.45),
  solid(FLAMINGO[0], FLAMINGO[1], 1), // afloat in the lagoon: the one solid thing that is not on the sand
];

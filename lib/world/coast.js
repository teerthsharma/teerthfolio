// The palm coast (the owner: "a new coast which looks like Palm Beach"): the one warm shore of a cold island, a strip of
// sand between a wading lagoon and the sea. The numbers every builder of it shares; it imports nothing.
export const SITES = { "p-uriel": [-22, 94], "p-sigmoid": [-41, 90], "p-asmodeus": [-60, 82], "pr-zstd-4724": [-76, 66] };

// where the sand lies, clockwise from its north-west corner; its last three points are out at sea
export const SAND = [[-100, 62], [-84, 60], [-70, 61], [-54, 67], [-40, 72], [-26, 74.5], [-17, 82], [-16.5, 96], [-17, 130], [-80, 130], [-125, 90]];
// the lagoon's middle line [x, z, half-width]; the pup wades it, so its floor is never deeper than DEPTH
export const LAGOON = [[-52, 74.5, 4], [-40.5, 78.5, 4.4], [-26, 82.5, 4]];
export const DEPTH = 0.28;
export const LEVEL = -0.06; // its surface
export const PROMENADE = { width: 3.6, line: [[-80, 72.5], [-68, 84], [-60, 93], [-50, 98], [-41, 101], [-30, 104], [-19, 106]] };
export const VILLAS = [[-31.5, 92.5, 3], [-50.5, 86.5, 3], [-69, 75, 3]]; // [x, z, footprint radius], between the four places
// what Uriel's beam rests on after the pup at its dock, along the beach: the promenade, sigmoid's front, a villa, the lagoon
export const BEAM_STOPS = [PROMENADE.line[5], [SITES["p-sigmoid"][0], SITES["p-sigmoid"][1] + 7], VILLAS[0], LAGOON[2]];
// there and back by the short way, so the beam never swings round the tower
export const beamTour = (dock) => [dock, ...BEAM_STOPS, ...BEAM_STOPS.slice(0, -1).reverse()];
export const PIER = { from: [-79, 77], to: [-93, 91], width: 2.4 };
export const CAUSEWAY = [[-47.2, 71.5], [-51.7, 79]]; // the ford over the lagoon's west end: a sandbar with stepping stones
export const SHORE = { from: 1.72, to: 2.55 }; // rad, atan2(z, x): between these the snow bank and the ice cliff give way to a beach
// the stepping-stone lines, from a dock to the promenade's kerb; `gap`: metres from `from` to the first stone
const dock = (id, out = 6.6) => [SITES[id][0], SITES[id][1] + out];
export const SPURS = [
  { from: dock("p-sigmoid"), to: [-41, 101] },
  { from: dock("p-asmodeus"), to: [-60, 93] },
  { from: dock("pr-zstd-4724", 4.6), to: [-77.5, 74.9] },
  { from: dock("p-uriel"), to: [-23, 105.2] },
  { from: [-40.5, 69.6], bends: [...CAUSEWAY, [-54.35, 84.7]], to: [-55, 95.5] }, // from the toolkit over the ford
  { from: [0, 78.6], bends: [[-14, 80], [-13, 93], [-14.5, 102]], to: [-19, 106], gap: 2.8 }, // from Monodromy
];

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const near = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return [Math.hypot(x - ax - t * dx, z - az - t * dz), t];
};

// metres inside the sand's outline, negative outside
export function sandDepth(x, z) {
  let d = Infinity, inside = false;
  for (let i = 0, j = SAND.length - 1; i < SAND.length; j = i++) {
    const [ax, az] = SAND[i], [bx, bz] = SAND[j];
    d = Math.min(d, near(x, z, ax, az, bx, bz)[0]);
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
  }
  return inside ? d : -d;
}
// the sand's wandering edge, in metres inside it
export const sandEdge = (x, z) => (x > -10 || z < 54 ? -99 : sandDepth(x, z) + 0.9 * Math.sin(x * 0.55 + 1.3) * Math.sin(z * 0.47));
// 0 snow, 1 sand, over 3 m
export const sandAt = (x, z) => smooth(-1.5, 1.5, sandEdge(x, z));
export const fordAt = (x, z) => smooth(2, 1, near(x, z, ...CAUSEWAY[0], ...CAUSEWAY[1])[0]);
// metres inside the lagoon's edge, 0 or less outside it
export function lagoonDepth(x, z) {
  if (x > -20 || x < -58 || z < 68 || z > 88) return 0;
  let best = 0;
  for (let i = 1; i < LAGOON.length; i++) {
    const [ax, az, aw] = LAGOON[i - 1], [bx, bz, bw] = LAGOON[i], [d, t] = near(x, z, ax, az, bx, bz), w = aw + (bw - aw) * t;
    best = Math.max(best, w - d + 0.4 * Math.sin(x * 0.9) * Math.cos(z * 0.7));
  }
  return best;
}
// 0 dry, 1 the lagoon's middle
export const lagoonAt = (x, z) => smooth(0, 2.2, lagoonDepth(x, z));
